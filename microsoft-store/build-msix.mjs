#!/usr/bin/env node
/**
 * Builds Microsoft Store submission packages (Odyssey.msixbundle + Odyssey.classic.appxbundle)
 * using Microsoft's official PWABuilder Windows MSIX Packaging API.
 *
 * Microsoft Partner Center automatically code-signs uploaded MSIX packages with Microsoft's
 * trusted store certificate — no self-managed .pfx certificate or keystore is required.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const PWABUILDER_ENDPOINTS = [
  'https://pwabuilder-windows-docker.azurewebsites.net/msix/generatezip',
];

function normalizeFourPartStoreVersion(rawVersion, fallback = '1.0.1.0') {
  const cleaned = String(rawVersion || fallback)
    .trim()
    .replace(/^v/i, '');
  const nums = cleaned
    .split('.')
    .slice(0, 4)
    .map((part) => {
      const n = Number.parseInt(part, 10);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    });
  while (nums.length < 4) nums.push(0);
  // Microsoft Partner Center requires the 4th segment (revision) to be 0 for Store submissions
  nums[3] = 0;
  if (nums[0] === 0 && nums[1] === 0 && nums[2] === 0) {
    return [1, 0, 1, 0];
  }
  return nums;
}

function deriveModernAndClassicVersions(rawVersion) {
  const parts = normalizeFourPartStoreVersion(rawVersion, '1.0.1.0');
  // Partner Center requires modern .msixbundle version > classic .appxbundle version
  if (parts[0] === 1 && parts[1] === 0 && parts[2] === 0) {
    return {
      modernVersion: '1.0.1.0',
      classicVersion: '1.0.0.0',
    };
  }
  const classicParts = [...parts];
  if (classicParts[2] > 0) {
    classicParts[2] -= 1;
  } else if (classicParts[1] > 0) {
    classicParts[1] -= 1;
  } else {
    classicParts[2] = 0;
    parts[2] = 1;
  }
  return {
    modernVersion: parts.join('.'),
    classicVersion: classicParts.join('.'),
  };
}

function normalizePublisherCommonName(rawPublisherId) {
  const trimmed = String(rawPublisherId || '').trim();
  if (!trimmed) {
    throw new Error(
      'Missing PACKAGE_PUBLISHER_ID (e.g. CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX from Partner Center -> Product management -> Product Identity).'
    );
  }
  return /^CN=/i.test(trimmed) ? `CN=${trimmed.slice(3).trim()}` : `CN=${trimmed}`;
}

async function fetchWithWarmupRetry(url, payload, maxAttempts = 4) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      console.log(`[Attempt ${attempt}/${maxAttempts}] Requesting MSIX bundle from ${url} ...`);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Odyssey-MSStore-Packager/1.0',
        },
        body: JSON.stringify(payload),
      });

      const warmingUp = response.headers.get('x-appinit-warmingup');
      if (response.status === 202 || warmingUp === '1' || response.status === 502 || response.status === 503) {
        const waitMs = attempt * 4000;
        console.warn(
          `PWABuilder Windows container is warming up (HTTP ${response.status}). Retrying in ${waitMs / 1000}s...`
        );
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      const buf = Buffer.from(await response.arrayBuffer());
      if (!response.ok) {
        throw new Error(
          `PWABuilder returned HTTP ${response.status}: ${buf.toString('utf8').slice(0, 1000)}`
        );
      }

      if (buf.byteLength < 1024 || buf[0] !== 0x50 || buf[1] !== 0x4b) {
        throw new Error(
          `Unexpected non-ZIP payload (${buf.byteLength} bytes): ${buf.toString('utf8').slice(0, 400)}`
        );
      }

      return buf;
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        const waitMs = attempt * 3000;
        console.warn(`Attempt ${attempt} failed (${err.message}). Retrying in ${waitMs / 1000}s...`);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastError || new Error('Failed to generate MSIX package.');
}

async function main() {
  const appUrlRaw = process.env.ODYSSEY_APP_URL || 'https://matthewfieleke-cmd.github.io/Odyssey-STEM/';
  const appUrl = appUrlRaw.endsWith('/') ? appUrlRaw : `${appUrlRaw}/`;

  const packageId = (process.env.MS_PACKAGE_ID || '').trim();
  if (!packageId) {
    throw new Error(
      'Missing MS_PACKAGE_ID (copy Package/Identity/Name from Microsoft Partner Center -> Product management -> Product Identity).'
    );
  }

  const publisherCommonName = normalizePublisherCommonName(process.env.MS_PUBLISHER_ID);
  const publisherDisplayName = (process.env.MS_PUBLISHER_DISPLAY_NAME || '').trim();
  if (!publisherDisplayName) {
    throw new Error(
      'Missing MS_PUBLISHER_DISPLAY_NAME (copy Package/Properties/PublisherDisplayName from Microsoft Partner Center -> Product management -> Product Identity).'
    );
  }

  const appDisplayName = (process.env.MS_APP_DISPLAY_NAME || 'Odyssey').trim();
  const { modernVersion, classicVersion } = deriveModernAndClassicVersions(
    process.env.MS_APP_VERSION || '1.0.1.0'
  );

  const manifestPath = path.join(REPO_ROOT, 'public', 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  const payload = {
    name: appDisplayName,
    packageId,
    url: appUrl,
    version: modernVersion,
    allowSigning: true,
    classicPackage: {
      generate: true,
      version: classicVersion,
      url: appUrl,
    },
    edgeHtmlPackage: {
      generate: false,
    },
    manifestUrl: new URL('manifest.webmanifest', appUrl).href,
    manifest,
    images: {
      baseImage: new URL('pwa-512x512.png', appUrl).href,
      backgroundColor: '#F4ECE0',
      padding: 0.05,
    },
    publisher: {
      displayName: publisherDisplayName,
      commonName: publisherCommonName,
    },
    resourceLanguage: 'en-US',
    targetDeviceFamilies: ['Desktop'],
  };

  console.log('Packaging Odyssey for Microsoft Store (Windows 10/11 Desktop Best Graphics):');
  console.log(`  App URL               : ${appUrl}`);
  console.log(`  Display Name          : ${appDisplayName}`);
  console.log(`  Package/Identity/Name : ${packageId}`);
  console.log(`  Identity/Publisher    : ${publisherCommonName}`);
  console.log(`  PublisherDisplayName  : ${publisherDisplayName}`);
  console.log(`  Modern MSIX Version   : ${modernVersion}`);
  console.log(`  Classic AppX Version  : ${classicVersion}`);

  const outDir = path.join(__dirname, 'output');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const zipBuffer = await fetchWithWarmupRetry(PWABUILDER_ENDPOINTS[0], payload);
  const zipPath = path.join(outDir, 'Odyssey-MicrosoftStore-Packages.zip');
  fs.writeFileSync(zipPath, zipBuffer);
  console.log(`Saved raw PWABuilder archive (${(zipBuffer.byteLength / (1024 * 1024)).toFixed(2)} MB) -> ${zipPath}`);

  try {
    execFileSync('unzip', ['-o', zipPath, '-d', outDir], { stdio: 'inherit' });
    // Keep output folder clean: remove the duplicate raw zip after extraction if .msixbundle extracted cleanly
    const extracted = fs.readdirSync(outDir);
    const hasMsixBundle = extracted.some((f) => f.endsWith('.msixbundle') || f.endsWith('.msix'));
    if (hasMsixBundle) {
      fs.unlinkSync(zipPath);
    }
    console.log('\nExtracted Microsoft Store submission files:');
    for (const file of fs.readdirSync(outDir)) {
      const full = path.join(outDir, file);
      const stat = fs.statSync(full);
      if (stat.isFile()) {
        console.log(`  - ${file} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
      }
    }
  } catch (unzipErr) {
    console.warn(`unzip utility not available (${unzipErr.message}); keeping ${zipPath} intact.`);
  }
}

main().catch((err) => {
  console.error('\nMicrosoft Store MSIX packaging failed:', err.message || err);
  process.exit(1);
});
