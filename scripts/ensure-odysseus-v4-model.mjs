/**
 * Idempotent dev & production build safeguard for the approved Odysseus v4 binary model.
 *
 * 1. If `public/assets/models/Odysseus-Explorer-v4.glb` is already present on disk with the exact
 *    approved byte length (14,375,112 bytes), SHA-256 checksum, gestureRevision === 4, 61 joints,
 *    and all 9 animation clips, exits immediately with zero network traffic.
 * 2. If the binary is missing or incomplete (e.g. in a fresh container or CI checkout where large
 *    binaries were not retained), automatically downloads the pinned `.glb.gz` archive using
 *    `fetch` + `arrayBuffer()` (or reads a local `.glb.gz` copy if present), decompresses via
 *    `zlib.gunzipSync`, verifies size + SHA-256 + all 9 animation clips, and writes atomically to
 *    `public/assets/models/Odysseus-Explorer-v4.glb`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

export const ODYSSEUS_V4_GZ_URL =
  'https://raw.githubusercontent.com/matthewfieleke-cmd/Odyssey-STEM/98b4df0c35ea9d3b6fa878ca781fb2d22eb247f9/public/assets/models/Odysseus-Explorer-v4.glb.gz';

export const ODYSSEUS_V4_REL_OUTPUT_PATH = 'public/assets/models/Odysseus-Explorer-v4.glb';
export const ODYSSEUS_V4_REL_LOCAL_GZ_PATH = 'public/assets/models/Odysseus-Explorer-v4.glb.gz';
export const EXPECTED_ODYSSEUS_V4_BYTES = 14_375_112;
export const EXPECTED_ODYSSEUS_V4_SHA256 =
  '37e2b8fedf60f8a62934fc1767a3ca52f871b4369201d63caf1c322fb216ed6c';

export const EXPECTED_ODYSSEUS_V4_CLIPS = Object.freeze([
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleHat',
  'IdleStaff',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
]);

const GLB_MAGIC_ASCII = 'glTF';
const GLB_JSON_CHUNK_TYPE = 0x4e4f534a; // 'JSON'

/**
 * Validates a raw Buffer containing `Odysseus-Explorer-v4.glb` against the exact release contract:
 * 14,375,112 bytes, SHA-256 match, glTF 2.0 binary header, gestureRevision === 4, 61 skin joints,
 * and all 9 required animation clips.
 */
export function verifyOdysseusV4GlbBuffer(glbBuf) {
  if (!Buffer.isBuffer(glbBuf)) {
    return { ok: false, reason: 'Input is not a Buffer.' };
  }
  if (glbBuf.byteLength !== EXPECTED_ODYSSEUS_V4_BYTES) {
    return {
      ok: false,
      reason: `Expected ${EXPECTED_ODYSSEUS_V4_BYTES} bytes, got ${glbBuf.byteLength} bytes.`,
    };
  }
  if (glbBuf.toString('ascii', 0, 4) !== GLB_MAGIC_ASCII) {
    return { ok: false, reason: 'Missing binary glTF magic header.' };
  }
  const version = glbBuf.readUInt32LE(4);
  const declaredLen = glbBuf.readUInt32LE(8);
  if (version !== 2 || declaredLen !== EXPECTED_ODYSSEUS_V4_BYTES) {
    return {
      ok: false,
      reason: `Unexpected GLB header (version=${version}, length=${declaredLen}).`,
    };
  }

  const sha256 = crypto.createHash('sha256').update(glbBuf).digest('hex');
  if (sha256 !== EXPECTED_ODYSSEUS_V4_SHA256) {
    return {
      ok: false,
      reason: `SHA-256 mismatch (expected ${EXPECTED_ODYSSEUS_V4_SHA256}, got ${sha256}).`,
    };
  }

  const jsonChunkLen = glbBuf.readUInt32LE(12);
  const jsonChunkType = glbBuf.readUInt32LE(16);
  if (jsonChunkType !== GLB_JSON_CHUNK_TYPE || 20 + jsonChunkLen > glbBuf.byteLength) {
    return { ok: false, reason: 'Malformed GLB JSON chunk header.' };
  }

  let gltf;
  try {
    gltf = JSON.parse(glbBuf.toString('utf8', 20, 20 + jsonChunkLen));
  } catch (err) {
    return { ok: false, reason: `Failed to parse GLB JSON chunk: ${String(err)}` };
  }

  const clips = Array.isArray(gltf.animations) ? gltf.animations.map((a) => a?.name) : [];
  for (const requiredClip of EXPECTED_ODYSSEUS_V4_CLIPS) {
    if (!clips.includes(requiredClip)) {
      return {
        ok: false,
        reason: `Missing required animation clip "${requiredClip}" (found: ${clips.join(', ')}).`,
      };
    }
  }
  if (clips.length !== EXPECTED_ODYSSEUS_V4_CLIPS.length) {
    return {
      ok: false,
      reason: `Expected ${EXPECTED_ODYSSEUS_V4_CLIPS.length} animation clips, found ${clips.length}.`,
    };
  }

  const odysseusNode = Array.isArray(gltf.nodes)
    ? gltf.nodes.find((n) => n?.name === 'Odysseus')
    : null;
  const gestureRevision = odysseusNode?.extras?.gestureRevision ?? null;
  if (gestureRevision !== 4) {
    return {
      ok: false,
      reason: `Expected Odysseus extras.gestureRevision === 4, got ${String(gestureRevision)}.`,
    };
  }

  const jointsCount = Array.isArray(gltf.skins?.[0]?.joints) ? gltf.skins[0].joints.length : 0;
  if (jointsCount !== 61) {
    return {
      ok: false,
      reason: `Expected 61 skin joints, found ${jointsCount}.`,
    };
  }

  return {
    ok: true,
    byteLength: glbBuf.byteLength,
    sha256,
    gestureRevision,
    jointsCount,
    animations: clips,
  };
}

let inFlightEnsurePromise = null;

/**
 * Ensures `public/assets/models/Odysseus-Explorer-v4.glb` exists and passes full binary verification.
 */
export async function ensureOdysseusV4Model(options = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const rootDir = options.rootDir ? path.resolve(options.rootDir) : path.resolve(scriptDir, '..');
  const quiet = Boolean(options.quiet);
  const outPath = path.resolve(rootDir, ODYSSEUS_V4_REL_OUTPUT_PATH);
  const localGzPath = path.resolve(rootDir, ODYSSEUS_V4_REL_LOCAL_GZ_PATH);

  // Fast synchronous check if the verified 14,375,112-byte binary is already on disk
  if (fs.existsSync(outPath)) {
    try {
      const st = fs.statSync(outPath);
      if (st.size === EXPECTED_ODYSSEUS_V4_BYTES) {
        const existingBuf = fs.readFileSync(outPath);
        const check = verifyOdysseusV4GlbBuffer(existingBuf);
        if (check.ok) {
          return {
            status: 'cached',
            filePath: outPath,
            ...check,
          };
        }
      }
    } catch {
      // Fall through to re-extract / re-download
    }
  }

  if (inFlightEnsurePromise) {
    return inFlightEnsurePromise;
  }

  inFlightEnsurePromise = (async () => {
    try {
      let gzBuf = null;
      let sourceLabel = ODYSSEUS_V4_GZ_URL;

      if (fs.existsSync(localGzPath)) {
        try {
          const candidateGz = fs.readFileSync(localGzPath);
          const candidateGlb = zlib.gunzipSync(candidateGz);
          if (verifyOdysseusV4GlbBuffer(candidateGlb).ok) {
            gzBuf = candidateGz;
            sourceLabel = localGzPath;
          }
        } catch {
          gzBuf = null;
        }
      }

      if (!gzBuf) {
        if (!quiet) {
          console.log(`[odysseus-v4] Downloading ${ODYSSEUS_V4_GZ_URL} ...`);
        }
        const response = await fetch(ODYSSEUS_V4_GZ_URL);
        if (!response.ok) {
          throw new Error(
            `Failed to download Odysseus-Explorer-v4.glb.gz (HTTP ${response.status} ${response.statusText})`
          );
        }
        gzBuf = Buffer.from(await response.arrayBuffer());
      }

      const extractedBuf = zlib.gunzipSync(gzBuf);
      const check = verifyOdysseusV4GlbBuffer(extractedBuf);
      if (!check.ok) {
        throw new Error(`Extracted Odysseus-Explorer-v4.glb failed verification: ${check.reason}`);
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const tmpPath = `${outPath}.tmp.${process.pid}.${Date.now()}`;
      fs.writeFileSync(tmpPath, extractedBuf);
      fs.renameSync(tmpPath, outPath);

      if (!quiet) {
        console.log(
          `[odysseus-v4] Verified ${check.byteLength} bytes (${check.animations.length} clips) from ${sourceLabel} -> ${ODYSSEUS_V4_REL_OUTPUT_PATH}`
        );
      }

      return {
        status: 'extracted',
        filePath: outPath,
        ...check,
      };
    } finally {
      inFlightEnsurePromise = null;
    }
  })();

  return inFlightEnsurePromise;
}

const invokedDirectly =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (invokedDirectly) {
  ensureOdysseusV4Model()
    .then((res) => {
      if (res.status === 'cached') {
        console.log(
          `[odysseus-v4] Ready (${res.byteLength} bytes, ${res.animations.length} clips, sha256=${res.sha256.slice(0, 12)}…)`
        );
      }
    })
    .catch((err) => {
      console.error('[odysseus-v4] Fatal model preparation error:', err);
      process.exit(1);
    });
}
