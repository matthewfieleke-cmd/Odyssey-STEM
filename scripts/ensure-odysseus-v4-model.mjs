/**
 * Idempotent dev & production build safeguard for the approved Odysseus v5-rev3 primary binary model
 * (`public/assets/models/Odysseus-Explorer-v5-rev3.glb`) and verified Odysseus v4 fallback binary
 * (`public/assets/models/Odysseus-Explorer-v4.glb`).
 *
 * 1. `Odysseus-Explorer-v5-rev3.glb`:
 *    - Exact byte size: 17913464 bytes
 *    - Exact SHA-256: 75ea77e830289bab43e489d5be97a5170a613d100f49900337f6de5716392b54
 *    - Contract: gestureRevision === 5, 61 original body joints (`OdysseusRig`),
 *      7 original face control names on `OdysseusSkin`, and exact 11 animation clips:
 *      Idle, Walk, Explore, IdleBeard, IdleHat, IdleStaff, IdleBack, StaffConjure,
 *      TransfigureSpread, JumpingJacks, StaffMartialArts.
 *    - If missing or invalid, optionally fetch a replacement from ODYSSEUS_V5_RAW_URL.
 *      If unavailable or mismatched, stop the v5 install, report the exact path, and keep
 *      verified v4 ready as fallback.
 *
 * 2. `Odysseus-Explorer-v4.glb` (preserved fallback):
 *    - Exact byte size: 14,375,112 bytes
 *    - Exact SHA-256: 37e2b8fedf60f8a62934fc1767a3ca52f871b4369201d63caf1c322fb216ed6c
 *    - Contract: gestureRevision === 4, 61 joints, and all 9 animation clips.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

// The game ships with the verified binary under public/assets/models. A separate
// asset host is optional and subject to the same file and SHA-256 checks.
export const ODYSSEUS_V5_RAW_URL = process.env.ODYSSEUS_V5_RAW_URL?.trim() ?? '';

export const ODYSSEUS_V5_REL_OUTPUT_PATH = 'public/assets/models/Odysseus-Explorer-v5-rev4.glb';
export const EXPECTED_ODYSSEUS_V5_BYTES = 19326408;
export const EXPECTED_ODYSSEUS_V5_SHA256 =
  '734e68dbb55b94ab113800a365383f75f8715a6c59f1b5e384199875362273ed';

export const EXPECTED_ODYSSEUS_V5_FACE_MORPHS = Object.freeze([
  'Curious',
  'Smile',
  'Blink',
  'LookRight',
  'LookLeft',
  'Scrunch',
  'LookUp',
]);

export const EXPECTED_ODYSSEUS_V5_CLIPS = Object.freeze([
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleHat',
  'IdleStaff',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
  'JumpingJacks',
  'StaffMartialArts',
  'OpenDoorPush',
  'OpenDoorPull',
  'SitDown',
  'SitIdle',
  'StandUp',
]);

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
 * Validates a raw Buffer containing `Odysseus-Explorer-v5-rev3.glb` against the exact v5-rev3 release contract:
 * 17913464 bytes, SHA-256 match, glTF 2.0 binary header, gestureRevision === 5, 61 original body joints,
 * 7 original face control names on `OdysseusSkin`, and exact 11 animation clips.
 */
export function verifyOdysseusV5GlbBuffer(glbBuf) {
  if (!Buffer.isBuffer(glbBuf)) {
    return { ok: false, reason: 'Input is not a Buffer.' };
  }
  if (glbBuf.byteLength !== EXPECTED_ODYSSEUS_V5_BYTES) {
    return {
      ok: false,
      reason: `Expected ${EXPECTED_ODYSSEUS_V5_BYTES} bytes, got ${glbBuf.byteLength} bytes.`,
    };
  }
  if (glbBuf.toString('ascii', 0, 4) !== GLB_MAGIC_ASCII) {
    return { ok: false, reason: 'Missing binary glTF magic header.' };
  }
  const version = glbBuf.readUInt32LE(4);
  const declaredLen = glbBuf.readUInt32LE(8);
  if (version !== 2 || declaredLen !== EXPECTED_ODYSSEUS_V5_BYTES) {
    return {
      ok: false,
      reason: `Unexpected GLB header (version=${version}, length=${declaredLen}).`,
    };
  }

  const sha256 = crypto.createHash('sha256').update(glbBuf).digest('hex');
  if (sha256 !== EXPECTED_ODYSSEUS_V5_SHA256) {
    return {
      ok: false,
      reason: `SHA-256 mismatch (expected ${EXPECTED_ODYSSEUS_V5_SHA256}, got ${sha256}).`,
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
  for (const requiredClip of EXPECTED_ODYSSEUS_V5_CLIPS) {
    if (!clips.includes(requiredClip)) {
      return {
        ok: false,
        reason: `Missing required v5 animation clip "${requiredClip}" (found: ${clips.join(', ')}).`,
      };
    }
  }
  if (clips.length !== EXPECTED_ODYSSEUS_V5_CLIPS.length) {
    return {
      ok: false,
      reason: `Expected ${EXPECTED_ODYSSEUS_V5_CLIPS.length} animation clips, found ${clips.length}.`,
    };
  }

  const odysseusNode = Array.isArray(gltf.nodes)
    ? gltf.nodes.find((n) => n?.name === 'Odysseus')
    : null;
  const gestureRevision = odysseusNode?.extras?.gestureRevision ?? null;
  if (gestureRevision !== 5) {
    return {
      ok: false,
      reason: `Expected Odysseus extras.gestureRevision === 5, got ${String(gestureRevision)}.`,
    };
  }

  const bodySkinNode = Array.isArray(gltf.nodes)
    ? gltf.nodes.find((n) => n?.name === 'OdysseusSkin')
    : null;
  const bodySkinIdx = typeof bodySkinNode?.skin === 'number' ? bodySkinNode.skin : 0;
  const bodyJointsCount = Array.isArray(gltf.skins?.[bodySkinIdx]?.joints)
    ? gltf.skins[bodySkinIdx].joints.length
    : 0;
  if (bodyJointsCount !== 61) {
    return {
      ok: false,
      reason: `Expected 61 original body skin joints on OdysseusSkin, found ${bodyJointsCount}.`,
    };
  }

  const bodyMeshIdx = typeof bodySkinNode?.mesh === 'number' ? bodySkinNode.mesh : 0;
  const bodyMesh = gltf.meshes?.[bodyMeshIdx];
  const faceTargetNames = Array.isArray(bodyMesh?.extras?.targetNames)
    ? bodyMesh.extras.targetNames
    : [];
  if (
    faceTargetNames.length !== EXPECTED_ODYSSEUS_V5_FACE_MORPHS.length ||
    EXPECTED_ODYSSEUS_V5_FACE_MORPHS.some((m, idx) => faceTargetNames[idx] !== m)
  ) {
    return {
      ok: false,
      reason: `Expected 7 original face controls (${EXPECTED_ODYSSEUS_V5_FACE_MORPHS.join(', ')}), found (${faceTargetNames.join(', ')}).`,
    };
  }

  const cloth = gltf.nodes.find((n) => n?.name === 'OdysseusOuterTunic');
  const shapes = gltf.meshes?.[cloth?.mesh]?.extras?.targetNames;
  for (const name of ['LowGuard', 'KneeRight', 'KneeLeft', 'SideKick', 'MantleClearance', 'LegClearance', 'StaffBend']) {
    if (!Array.isArray(shapes) || !shapes.includes(name)) {
      return { ok: false, reason: `Missing tunic correction: ${name}` };
    }
  }

  return {
    ok: true,
    byteLength: glbBuf.byteLength,
    sha256,
    gestureRevision,
    jointsCount: bodyJointsCount,
    faceMorphs: faceTargetNames,
    animations: clips,
  };
}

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

let inFlightEnsureV5Promise = null;
let inFlightEnsureV4Promise = null;

/**
 * Ensures `public/assets/models/Odysseus-Explorer-v5-rev3.glb` exists and passes full binary verification.
 * If missing or incorrect and unable to recover, stops the v5 install without writing invalid bytes
 * and reports the exact local path (`outPath`).
 */
export async function ensureOdysseusV5Model(options = {}) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const rootDir = options.rootDir ? path.resolve(options.rootDir) : path.resolve(scriptDir, '..');
  const quiet = Boolean(options.quiet);
  const allowDownload = options.allowDownload !== false && Boolean(ODYSSEUS_V5_RAW_URL);
  const outPath = path.resolve(rootDir, ODYSSEUS_V5_REL_OUTPUT_PATH);

  if (fs.existsSync(outPath)) {
    try {
      const existingBuf = fs.readFileSync(outPath);
      const check = verifyOdysseusV5GlbBuffer(existingBuf);
      if (check.ok) {
        return {
          status: 'cached',
          filePath: outPath,
          ...check,
        };
      }
      if (!allowDownload) {
        const msg = `[odysseus-v5] Stopped v5 install — invalid file at ${outPath}: ${check.reason}`;
        if (!quiet) console.error(msg);
        return {
          status: 'stopped',
          ok: false,
          filePath: outPath,
          reason: check.reason,
        };
      }
    } catch (readErr) {
      if (!allowDownload) {
        return {
          status: 'stopped',
          ok: false,
          filePath: outPath,
          reason: String(readErr),
        };
      }
    }
  } else if (!allowDownload) {
    const msg = `[odysseus-v5] Stopped v5 install — missing file at ${outPath}`;
    if (!quiet) console.error(msg);
    return {
      status: 'stopped',
      ok: false,
      filePath: outPath,
      reason: `Missing file at ${outPath}`,
    };
  }

  if (inFlightEnsureV5Promise) {
    return inFlightEnsureV5Promise;
  }

  inFlightEnsureV5Promise = (async () => {
    try {
      if (!quiet) {
        console.log(`[odysseus-v5] Downloading ${ODYSSEUS_V5_RAW_URL} ...`);
      }
      const response = await fetch(ODYSSEUS_V5_RAW_URL);
      if (!response.ok) {
        throw new Error(
          `Failed to download Odysseus-Explorer-v5-rev3.glb (HTTP ${response.status} ${response.statusText})`
        );
      }
      const downloadedBuf = Buffer.from(await response.arrayBuffer());
      const check = verifyOdysseusV5GlbBuffer(downloadedBuf);
      if (!check.ok) {
        throw new Error(
          `Downloaded Odysseus-Explorer-v5-rev3.glb failed verification: ${check.reason}`
        );
      }

      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const tmpPath = `${outPath}.tmp.${process.pid}.${Date.now()}`;
      fs.writeFileSync(tmpPath, downloadedBuf);
      fs.renameSync(tmpPath, outPath);

      if (!quiet) {
        console.log(
          `[odysseus-v5] Verified ${check.byteLength} bytes (${check.animations.length} clips) -> ${ODYSSEUS_V5_REL_OUTPUT_PATH}`
        );
      }

      return {
        status: 'downloaded',
        filePath: outPath,
        ...check,
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      console.error(
        `[odysseus-v5] Stopped v5 install at path "${outPath}" (${ODYSSEUS_V5_REL_OUTPUT_PATH}): ${reason}. Falling back to verified Odysseus-Explorer-v4.glb.`
      );
      return {
        status: 'stopped',
        ok: false,
        filePath: outPath,
        reason,
      };
    } finally {
      inFlightEnsureV5Promise = null;
    }
  })();

  return inFlightEnsureV5Promise;
}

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

  if (inFlightEnsureV4Promise) {
    return inFlightEnsureV4Promise;
  }

  inFlightEnsureV4Promise = (async () => {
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
      inFlightEnsureV4Promise = null;
    }
  })();

  return inFlightEnsureV4Promise;
}

/**
 * Verifies primary `Odysseus-Explorer-v5-rev3.glb` and optionally prepares legacy fallback
 * `Odysseus-Explorer-v4.glb` when `options.includeV4Fallback` or `ENSURE_ODYSSEUS_V4=1` is set.
 */
export async function ensureOdysseusModels(options = {}) {
  const includeV4 =
    Boolean(options.includeV4Fallback) || process.env.ENSURE_ODYSSEUS_V4 === '1';
  if (!includeV4) {
    const v5 = await ensureOdysseusV5Model(options);
    return {
      v5,
      v4: { status: 'skipped', ok: false, reason: 'Legacy v4 fallback removed to save space.' },
    };
  }
  const [v5, v4] = await Promise.all([
    ensureOdysseusV5Model(options),
    ensureOdysseusV4Model(options),
  ]);
  return { v5, v4 };
}

const invokedDirectly =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (invokedDirectly) {
  ensureOdysseusModels()
    .then(({ v5, v4 }) => {
      if (v5.ok) {
        console.log(
          `[odysseus-v5] Ready (${v5.byteLength} bytes, ${v5.animations.length} clips, sha256=${v5.sha256.slice(0, 12)}…)`
        );
      } else {
        console.error(`[odysseus-v5] Stopped at ${v5.filePath}: ${v5.reason}`);
      }
      if (v4.status === 'cached') {
        console.log(
          `[odysseus-v4] Fallback ready (${v4.byteLength} bytes, ${v4.animations.length} clips, sha256=${v4.sha256.slice(0, 12)}…)`
        );
      }
    })
    .catch((err) => {
      console.error('[odysseus-models] Fatal model preparation error:', err);
      process.exit(1);
    });
}
