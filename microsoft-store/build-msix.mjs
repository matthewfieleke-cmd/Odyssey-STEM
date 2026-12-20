#!/usr/bin/env node
/**
 * Builds Microsoft Store submission packages (Odyssey.msixbundle + Odyssey.classic.appxbundle)
 * using Microsoft's official PWABuilder Windows MSIX Packaging API, with polite Azure
 * container warm-up polling (HTTP 202 / 409 / X-AppInit-WarmingUp) and cookie affinity.
 *
 * When PWABuilder's hosted Azure container remains unavailable past the readiness window,
 * this script exits with code 2 so CI can automatically fall back to building the official
 * Microsoft Edge Hosted App MSIX package locally via Windows SDK (makeappx.exe + makepri.exe).
 *
 * Microsoft Partner Center automatically code-signs uploaded MSIX packages with Microsoft's
 * trusted store certificate — no self-managed .pfx certificate or keystore is required.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

export const PWABUILDER_BASE_URL = 'https://pwabuilder-windows-docker.azurewebsites.net';
export const PWABUILDER_GENERATE_URL = `${PWABUILDER_BASE_URL}/msix/generatezip`;
export const PWABUILDER_UNAVAILABLE_EXIT_CODE = 2;

const TRANSIENT_STATUS_CODES = new Set([202, 408, 409, 429, 500, 502, 503, 504]);

export class ServiceUnavailableError extends Error {
  constructor(message, { lastStatus = null, warmingUp = false } = {}) {
    super(message);
    this.name = 'ServiceUnavailableError';
    this.lastStatus = lastStatus;
    this.warmingUp = warmingUp;
  }
}

export function normalizeFourPartStoreVersion(rawVersion, fallback = '1.0.1.0') {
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

export function deriveModernAndClassicVersions(rawVersion) {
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

export function normalizePublisherCommonName(rawPublisherId) {
  const trimmed = String(rawPublisherId || '').trim();
  if (!trimmed) {
    throw new Error(
      'Missing MS_PUBLISHER_ID (e.g. CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX from Partner Center -> Product management -> Product Identity).'
    );
  }
  return /^CN=/i.test(trimmed) ? `CN=${trimmed.slice(3).trim()}` : `CN=${trimmed}`;
}

export function computeEdgePwaAppId(manifestIdUrl) {
  const normalized = String(manifestIdUrl || '').trim();
  if (!normalized) {
    throw new Error('Cannot compute Edge PWA app ID from an empty URL.');
  }
  // Chromium web_app::GenerateAppId uses SHA-256 first 16 bytes mapped hex (0-f) -> (a-p)
  const digestHex = crypto
    .createHash('sha256')
    .update(normalized, 'utf8')
    .digest('hex')
    .slice(0, 32);
  let appId = '';
  for (const ch of digestHex) {
    const nibble = Number.parseInt(ch, 16);
    appId += String.fromCharCode('a'.charCodeAt(0) + nibble);
  }
  return appId;
}

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildFallbackAppxManifestXml({
  packageId,
  publisherCommonName,
  publisherDisplayName,
  appDisplayName,
  shortName = 'Odyssey',
  description = 'Explore Big History and seven STEM disciplines inside a real-time 3D cathedral of interactive simulations and scroll-free lessons.',
  version,
  appUrl,
  manifestId = './',
  backgroundColor = '#F4ECE0',
  displayMode = 'standalone',
  language = 'en-US',
}) {
  const normalizedStartUrl = appUrl.endsWith('/') ? appUrl : `${appUrl}/`;
  const resolvedManifestIdUrl = new URL(manifestId, normalizedStartUrl).href;
  const appId = computeEdgePwaAppId(resolvedManifestIdUrl);
  const edgeParams = [
    `--app-id=${appId}`,
    '--ip-edge-aumid=Microsoft.MicrosoftEdge.Stable_8wekyb3d8bbwe!MSEDGE',
    `--app-fallback-url=${normalizedStartUrl}`,
    `--display-mode=${displayMode}`,
    '--windows-store-app',
  ].join(' ');

  return `<?xml version="1.0" encoding="utf-8"?>
<Package
  xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:mp="http://schemas.microsoft.com/appx/2014/phone/manifest"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:uap10="http://schemas.microsoft.com/appx/manifest/uap/windows10/10"
  xmlns:rescap="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
  IgnorableNamespaces="uap uap10 rescap mp">

  <Identity
    Name="${escapeXml(packageId)}"
    Publisher="${escapeXml(publisherCommonName)}"
    Version="${escapeXml(version)}"
    ProcessorArchitecture="neutral" />

  <Properties>
    <DisplayName>${escapeXml(appDisplayName)}</DisplayName>
    <PublisherDisplayName>${escapeXml(publisherDisplayName)}</PublisherDisplayName>
    <Logo>Images\\StoreLogo.png</Logo>
  </Properties>

  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.26100.0" />
    <uap10:HostRuntimeDependency
      Name="Microsoft.MicrosoftEdge.Stable"
      Publisher="CN=Microsoft Corporation, O=Microsoft Corporation, L=Redmond, S=Washington, C=US"
      MinVersion="1.0.0.0" />
  </Dependencies>

  <Resources>
    <Resource Language="${escapeXml(language)}" />
  </Resources>

  <Applications>
    <Application
      Id="App"
      uap10:HostId="PWA"
      uap10:Parameters="${escapeXml(edgeParams)}">
      <uap:VisualElements
        DisplayName="${escapeXml(appDisplayName)}"
        Description="${escapeXml(description)}"
        BackgroundColor="${escapeXml(backgroundColor)}"
        Square150x150Logo="Images\\Square150x150Logo.png"
        Square44x44Logo="Images\\Square44x44Logo.png">
        <uap:DefaultTile
          ShortName="${escapeXml(shortName)}"
          Wide310x150Logo="Images\\Wide310x150Logo.png"
          Square71x71Logo="Images\\SmallTile.png"
          Square310x310Logo="Images\\LargeTile.png">
          <uap:ShowNameOnTiles>
            <uap:ShowOn Tile="square150x150Logo" />
            <uap:ShowOn Tile="wide310x150Logo" />
            <uap:ShowOn Tile="square310x310Logo" />
          </uap:ShowNameOnTiles>
        </uap:DefaultTile>
        <uap:SplashScreen Image="Images\\SplashScreen.png" BackgroundColor="${escapeXml(backgroundColor)}" />
      </uap:VisualElements>
    </Application>
  </Applications>

  <Capabilities>
    <Capability Name="internetClient" />
  </Capabilities>
</Package>
`;
}

export function buildMsixPayload({
  appDisplayName,
  packageId,
  appUrl,
  modernVersion,
  classicVersion,
  publisherDisplayName,
  publisherCommonName,
  manifest,
}) {
  return {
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
}

export function isWarmupOrTransientStatus(status, headers) {
  const warmingUpHeader = headers?.get?.('x-appinit-warmingup') || '';
  if (warmingUpHeader.trim() === '1') {
    return true;
  }
  return TRANSIENT_STATUS_CODES.has(status);
}

/**
 * @param {string | null | undefined} retryAfterHeader
 * @param {number} [nowMs]
 */
export function parseRetryAfterMs(retryAfterHeader, nowMs = Date.now()) {
  if (!retryAfterHeader) return null;
  const trimmed = String(retryAfterHeader).trim();
  if (!trimmed) return null;
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(Math.max(Math.round(seconds * 1000), 1000), 60_000);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const delta = dateMs - nowMs;
    if (delta > 0) {
      return Math.min(Math.max(delta, 1000), 60_000);
    }
  }
  return null;
}

/**
 * @param {number} attempt
 * @param {string | null | undefined} [retryAfterHeader]
 */
export function computeWarmupDelayMs(attempt, retryAfterHeader = null) {
  const serverDelay = parseRetryAfterMs(retryAfterHeader);
  if (serverDelay !== null) return serverDelay;
  const schedule = [5_000, 8_000, 12_000, 15_000];
  return schedule[Math.min(Math.max(attempt - 1, 0), schedule.length - 1)];
}

export function extractCookies(headers, jar = new Map()) {
  const getSetCookie = headers?.getSetCookie?.bind(headers);
  const rawCookies = getSetCookie
    ? getSetCookie()
    : headers?.get?.('set-cookie')
      ? [headers.get('set-cookie')]
      : [];
  for (const cookieStr of rawCookies) {
    const firstPart = String(cookieStr || '').split(';')[0];
    const eqIndex = firstPart.indexOf('=');
    if (eqIndex > 0) {
      const name = firstPart.slice(0, eqIndex).trim();
      const val = firstPart.slice(eqIndex + 1).trim();
      if (name) jar.set(name, val);
    }
  }
  return jar;
}

function formatCookieHeader(jar) {
  if (!jar || jar.size === 0) return '';
  return Array.from(jar.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function waitForPwabuilderReady({
  probeUrl = `${PWABUILDER_BASE_URL}/`,
  maxWaitMs = 240_000,
  probeTimeoutMs = 25_000,
  fetchImpl = fetch,
  sleepImpl = defaultSleep,
  nowImpl = Date.now,
  cookieJar = new Map(),
  log = console.log,
} = {}) {
  const deadline = nowImpl() + maxWaitMs;
  let attempt = 0;
  let lastStatus = null;
  let lastWarmingUp = false;

  while (nowImpl() < deadline) {
    attempt += 1;
    let retryAfterHeader = null;
    try {
      const headers = { 'User-Agent': 'Odyssey-MSStore-Packager/1.1' };
      const cookieHeader = formatCookieHeader(cookieJar);
      if (cookieHeader) headers.Cookie = cookieHeader;

      const response = await fetchImpl(probeUrl, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(probeTimeoutMs),
      });
      extractCookies(response.headers, cookieJar);
      lastStatus = response.status;
      lastWarmingUp = (response.headers?.get?.('x-appinit-warmingup') || '').trim() === '1';
      retryAfterHeader = response.headers?.get?.('retry-after') || null;

      // Consume/cancel body quietly so sockets are freed cleanly
      await response.arrayBuffer().catch(() => {});

      // Any non-warming response (even 404 on root) means the app container is booted and past IIS AppInit
      if (!lastWarmingUp && !isWarmupOrTransientStatus(response.status, response.headers)) {
        log(`PWABuilder container is responsive (probe #${attempt}, HTTP ${response.status}).`);
        return { ready: true, lastStatus, attempts: attempt };
      }

      log(
        `[Warm-up probe #${attempt}] PWABuilder container not ready yet (HTTP ${response.status}` +
          `${lastWarmingUp ? ', X-AppInit-WarmingUp: 1' : ''}).`
      );
    } catch (err) {
      log(`[Warm-up probe #${attempt}] Probe failed (${err.message || err}).`);
    }

    const remainingMs = deadline - nowImpl();
    if (remainingMs <= 0) break;
    const waitMs = Math.min(computeWarmupDelayMs(attempt, retryAfterHeader), remainingMs);
    log(`Waiting ${(waitMs / 1000).toFixed(0)}s for PWABuilder warm-up (${Math.ceil(remainingMs / 1000)}s left)...`);
    await sleepImpl(waitMs);
  }

  return { ready: false, lastStatus, warmingUp: lastWarmingUp, attempts: attempt };
}

export async function fetchWithWarmupRetry(
  url,
  payload,
  {
    maxWaitMs = 240_000,
    requestTimeoutMs = 90_000,
    probeUrl = `${PWABUILDER_BASE_URL}/`,
    skipProbe = false,
    fetchImpl = fetch,
    sleepImpl = defaultSleep,
    nowImpl = Date.now,
    log = console.log,
  } = {}
) {
  const startTime = nowImpl();
  const deadline = startTime + maxWaitMs;
  const cookieJar = new Map();
  let lastStatus = null;
  let lastWarmingUp = false;
  let lastError = null;

  if (!skipProbe && probeUrl) {
    const remainingForProbe = Math.max(Math.min(maxWaitMs * 0.6, maxWaitMs - 30_000), 15_000);
    const probeResult = await waitForPwabuilderReady({
      probeUrl,
      maxWaitMs: remainingForProbe,
      fetchImpl,
      sleepImpl,
      nowImpl,
      cookieJar,
      log,
    });
    lastStatus = probeResult.lastStatus;
    lastWarmingUp = Boolean(probeResult.warmingUp);
    if (!probeResult.ready) {
      const elapsedSec = Math.round((nowImpl() - startTime) / 1000);
      throw new ServiceUnavailableError(
        `PWABuilder Windows container remained stuck warming up for ${elapsedSec}s ` +
          `(last HTTP ${lastStatus ?? 'timeout'}${lastWarmingUp ? ', X-AppInit-WarmingUp: 1' : ''}).`,
        { lastStatus, warmingUp: lastWarmingUp }
      );
    }
  }

  let attempt = 0;
  while (nowImpl() < deadline) {
    attempt += 1;
    let retryAfterHeader = null;
    try {
      log(`[POST attempt #${attempt}] Requesting MSIX bundle from ${url} ...`);
      const headers = {
        'Content-Type': 'application/json',
        'User-Agent': 'Odyssey-MSStore-Packager/1.1',
      };
      const cookieHeader = formatCookieHeader(cookieJar);
      if (cookieHeader) headers.Cookie = cookieHeader;

      const response = await fetchImpl(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
      extractCookies(response.headers, cookieJar);
      lastStatus = response.status;
      lastWarmingUp = (response.headers?.get?.('x-appinit-warmingup') || '').trim() === '1';
      retryAfterHeader = response.headers?.get?.('retry-after') || null;

      if (isWarmupOrTransientStatus(response.status, response.headers)) {
        await response.arrayBuffer().catch(() => {});
        const remainingMs = deadline - nowImpl();
        lastError = new ServiceUnavailableError(
          `PWABuilder returned HTTP ${response.status}` +
            `${lastWarmingUp ? ' (X-AppInit-WarmingUp: 1)' : ''} while container was warming up.`,
          { lastStatus, warmingUp: lastWarmingUp }
        );
        if (remainingMs <= 0) break;
        const waitMs = Math.min(computeWarmupDelayMs(attempt, retryAfterHeader), remainingMs);
        log(`${lastError.message} Retrying in ${(waitMs / 1000).toFixed(0)}s...`);
        await sleepImpl(waitMs);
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
      if (err instanceof Error && err.message.startsWith('PWABuilder returned HTTP 4')) {
        throw err;
      }
      lastError = err;
      const remainingMs = deadline - nowImpl();
      if (remainingMs <= 0) break;
      const waitMs = Math.min(computeWarmupDelayMs(attempt, retryAfterHeader), remainingMs);
      log(`Attempt #${attempt} failed (${err.message || err}). Retrying in ${(waitMs / 1000).toFixed(0)}s...`);
      await sleepImpl(waitMs);
    }
  }

  const elapsedSec = Math.round((nowImpl() - startTime) / 1000);
  if (lastError instanceof ServiceUnavailableError) {
    throw lastError;
  }
  throw new ServiceUnavailableError(
    `Failed to generate MSIX package from PWABuilder after ${elapsedSec}s ` +
      `(last HTTP ${lastStatus ?? 'none'}${lastWarmingUp ? ', X-AppInit-WarmingUp: 1' : ''}): ` +
      `${lastError?.message || 'service unavailable'}.`,
    { lastStatus, warmingUp: lastWarmingUp }
  );
}

function getRequiredConfig() {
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

  return {
    appUrl,
    packageId,
    publisherCommonName,
    publisherDisplayName,
    appDisplayName,
    modernVersion,
    classicVersion,
    manifest,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const config = getRequiredConfig();

  // CLI helper used by microsoft-store/build-msix-local.ps1 so XML generation stays single-source-of-truth
  const emitManifestIdx = args.indexOf('--emit-manifest');
  if (emitManifestIdx !== -1) {
    const targetPath = args[emitManifestIdx + 1];
    if (!targetPath) {
      throw new Error('--emit-manifest requires an output file path.');
    }
    const xml = buildFallbackAppxManifestXml({
      packageId: config.packageId,
      publisherCommonName: config.publisherCommonName,
      publisherDisplayName: config.publisherDisplayName,
      appDisplayName: config.appDisplayName,
      shortName: config.manifest.short_name || config.appDisplayName,
      description: config.manifest.description,
      version: config.modernVersion,
      appUrl: config.appUrl,
      manifestId: config.manifest.id || './',
      backgroundColor: config.manifest.background_color || '#F4ECE0',
      displayMode: config.manifest.display || 'standalone',
      language: config.manifest.lang || 'en-US',
    });
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, xml, 'utf8');
    console.log(`Generated Microsoft Store AppxManifest.xml -> ${targetPath}`);
    return;
  }

  const maxWaitSecRaw = Number.parseInt(process.env.PWABUILDER_MAX_WAIT_SECONDS || '240', 10);
  const maxWaitMs = (Number.isFinite(maxWaitSecRaw) && maxWaitSecRaw >= 30 ? maxWaitSecRaw : 240) * 1000;

  const payload = buildMsixPayload(config);

  console.log('Packaging Odyssey for Microsoft Store (Windows 10/11 Desktop Best Graphics):');
  console.log(`  App URL               : ${config.appUrl}`);
  console.log(`  Display Name          : ${config.appDisplayName}`);
  console.log(`  Package/Identity/Name : ${config.packageId}`);
  console.log(`  Identity/Publisher    : ${config.publisherCommonName}`);
  console.log(`  PublisherDisplayName  : ${config.publisherDisplayName}`);
  console.log(`  Modern MSIX Version   : ${config.modernVersion}`);
  console.log(`  Classic AppX Version  : ${config.classicVersion}`);
  console.log(`  PWABuilder Wait Limit : ${Math.round(maxWaitMs / 1000)}s`);

  const outDir = path.join(__dirname, 'output');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const zipBuffer = await fetchWithWarmupRetry(PWABUILDER_GENERATE_URL, payload, { maxWaitMs });
  const zipPath = path.join(outDir, 'Odyssey-MicrosoftStore-Packages.zip');
  fs.writeFileSync(zipPath, zipBuffer);
  console.log(`Saved raw PWABuilder archive (${(zipBuffer.byteLength / (1024 * 1024)).toFixed(2)} MB) -> ${zipPath}`);

  try {
    execFileSync('unzip', ['-o', zipPath, '-d', outDir], { stdio: 'inherit' });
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

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  main().catch((err) => {
    if (err instanceof ServiceUnavailableError) {
      console.error('\nPWABuilder service unavailable:', err.message);
      console.error(
        'Triggering fallback path: GitHub Actions can build Odyssey.msixbundle directly with Microsoft Windows SDK (makeappx.exe + makepri.exe).'
      );
      process.exit(PWABUILDER_UNAVAILABLE_EXIT_CODE);
    }
    console.error('\nMicrosoft Store MSIX packaging failed:', err.message || err);
    process.exit(1);
  });
}
