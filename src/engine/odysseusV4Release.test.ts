import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH,
  APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
  APPROVED_ODYSSEUS_FIRE_TV_LITE_SHA256,
  APPROVED_ODYSSEUS_V4_BYTE_LENGTH,
  APPROVED_ODYSSEUS_V4_FILE_NAME,
  APPROVED_ODYSSEUS_V4_SHA256,
  APPROVED_ODYSSEUS_V5_BYTE_LENGTH,
  APPROVED_ODYSSEUS_V5_FILE_NAME,
  APPROVED_ODYSSEUS_V5_SHA256,
  BundledGlbTimeoutError,
  ODYSSEUS_FIRE_TV_LITE_REL_PATH,
  ODYSSEUS_V4_ASSET_REL_PATH,
  ODYSSEUS_V5_ASSET_REL_PATH,
  createSingleFlightAssetController,
  isTransientGlbLoadError,
  runWithSingleSilentRetry,
  validateBundledGlbFetchPayload,
  verifyServedOdysseusReleasePayload,
  withTimeout,
} from './odysseusV4Release';
import {
  ODYSSEUS_EXPLORER_V3_MORPH_NAMES,
} from './odysseusExplorerV3';
import {
  ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES,
} from './odysseusExplorerV4';
import { evaluateHallWalkGlbContract } from './greatHallGlbWalkTest';
import { loadBundledOdysseusWithFallback } from './greatHallGlbCharacterRuntime';

function encodeUtf8Buffer(text: string): ArrayBuffer {
  const bytes = new TextEncoder().encode(text);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

function buildMinimalValidGlbBuffer(jsonObj: Record<string, unknown>): ArrayBuffer {
  const jsonText = JSON.stringify(jsonObj);
  const jsonBytesRaw = new TextEncoder().encode(jsonText);
  const paddedJsonLen = Math.ceil(jsonBytesRaw.byteLength / 4) * 4;
  const jsonChunk = new Uint8Array(paddedJsonLen);
  jsonChunk.fill(0x20); // space padding per glTF 2.0 spec
  jsonChunk.set(jsonBytesRaw, 0);

  const binChunkLen = 4;
  const totalLen = 12 + 8 + paddedJsonLen + 8 + binChunkLen;
  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);

  // Header: 'glTF', version 2, totalLength
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLen, true);

  // JSON chunk: length, 'JSON' (0x4E4F534A)
  view.setUint32(12, paddedJsonLen, true);
  view.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(buf, 20, paddedJsonLen).set(jsonChunk);

  // BIN chunk: length, 'BIN\0' (0x004E4942)
  const binOffset = 20 + paddedJsonLen;
  view.setUint32(binOffset, binChunkLen, true);
  view.setUint32(binOffset + 4, 0x004e4942, true);

  return buf;
}

test('approved Odysseus v4 release constants match exact contract', () => {
  assert.equal(ODYSSEUS_V4_ASSET_REL_PATH, 'assets/models/Odysseus-Explorer-v4.glb');
  assert.equal(APPROVED_ODYSSEUS_V4_FILE_NAME, 'Odysseus-Explorer-v4.glb');
  assert.equal(APPROVED_ODYSSEUS_V4_BYTE_LENGTH, 14_375_112);
  assert.equal(
    APPROVED_ODYSSEUS_V4_SHA256,
    '37e2b8fedf60f8a62934fc1767a3ca52f871b4369201d63caf1c322fb216ed6c'
  );
});

test('validateBundledGlbFetchPayload rejects HTTP error status codes and empty payloads', () => {
  const validGlb = buildMinimalValidGlbBuffer({ asset: { version: '2.0' } });

  const notFound = validateBundledGlbFetchPayload(validGlb, {
    status: 404,
    ok: false,
    url: './assets/models/Odysseus-Explorer-v4.glb',
  });
  assert.equal(notFound.ok, false);
  if (!notFound.ok) {
    assert.equal(notFound.reason, 'http-error');
    assert.match(notFound.message, /HTTP 404/);
  }

  const empty = validateBundledGlbFetchPayload(new ArrayBuffer(0), {
    status: 200,
    ok: true,
  });
  assert.equal(empty.ok, false);
  if (!empty.ok) {
    assert.equal(empty.reason, 'empty-body');
  }
});

test('validateBundledGlbFetchPayload catches deceptive HTTP 200 SPA HTML fallback and Git LFS pointers', () => {
  const htmlFallback = encodeUtf8Buffer(
    '<!DOCTYPE html><html lang="en"><head><title>Odyssey</title></head><body><div id="root"></div></body></html>'
  );
  const htmlRes = validateBundledGlbFetchPayload(htmlFallback, {
    status: 200,
    ok: true,
    contentType: 'text/html; charset=utf-8',
    url: './assets/models/Odysseus-Explorer-v4.glb',
  });
  assert.equal(htmlRes.ok, false);
  if (!htmlRes.ok) {
    assert.equal(htmlRes.reason, 'html-fallback');
    assert.match(htmlRes.message, /HTML page/);
  }

  const lfsPointer = encodeUtf8Buffer(
    `version https://git-lfs.github.com/spec/v1\noid sha256:${APPROVED_ODYSSEUS_V4_SHA256}\nsize ${APPROVED_ODYSSEUS_V4_BYTE_LENGTH}\n`
  );
  const lfsRes = validateBundledGlbFetchPayload(lfsPointer, {
    status: 200,
    ok: true,
    contentType: 'application/octet-stream',
  });
  assert.equal(lfsRes.ok, false);
  if (!lfsRes.ok) {
    assert.equal(lfsRes.reason, 'git-lfs-pointer');
    assert.match(lfsRes.message, /Git LFS/);
  }
});

test('validateBundledGlbFetchPayload accepts self-contained binary glTF 2.0 and rejects external buffer URIs', () => {
  const validBuf = buildMinimalValidGlbBuffer({
    asset: { version: '2.0' },
    buffers: [{ byteLength: 4 }],
  });
  const okRes = validateBundledGlbFetchPayload(validBuf, {
    status: 200,
    ok: true,
    contentType: 'model/gltf-binary',
  });
  assert.equal(okRes.ok, true);

  const externalUriBuf = buildMinimalValidGlbBuffer({
    asset: { version: '2.0' },
    buffers: [{ uri: 'https://evil.example.com/mesh.bin', byteLength: 4 }],
  });
  const badRes = validateBundledGlbFetchPayload(externalUriBuf, {
    status: 200,
    ok: true,
    contentType: 'model/gltf-binary',
  });
  assert.equal(badRes.ok, false);
  if (!badRes.ok) {
    assert.equal(badRes.reason, 'invalid-glb');
  }
});

test('createSingleFlightAssetController deduplicates concurrent loads, caches across room transitions, and retries cleanly after failure', async () => {
  let fetchCalls = 0;
  let shouldFail = true;
  const forceReloadFlags: boolean[] = [];

  const controller = createSingleFlightAssetController<{ id: string }>(
    async (url, { forceReload }) => {
      fetchCalls += 1;
      forceReloadFlags.push(forceReload);
      await new Promise((r) => setTimeout(r, 10));
      if (shouldFail) {
        throw new Error(`Missing ${url} (HTTP 404)`);
      }
      return { id: `parsed:${url}:${fetchCalls}` };
    }
  );

  assert.equal(controller.getState().status, 'idle');
  assert.equal(controller.getReadyValueSync(), null);

  // 1. Concurrent preload + Great Hall mount while failing -> 1 single network attempt, surfaces error
  const [failA, failB] = await Promise.allSettled([
    controller.ensureLoaded('./assets/models/Odysseus-Explorer-v4.glb'),
    controller.ensureLoaded('./assets/models/Odysseus-Explorer-v4.glb'),
  ]);
  assert.equal(failA.status, 'rejected');
  assert.equal(failB.status, 'rejected');
  assert.equal(fetchCalls, 1);
  assert.deepEqual(forceReloadFlags, [false]);
  assert.equal(controller.getState().status, 'error');
  assert.match(controller.getState().errorMessage ?? '', /HTTP 404/);
  assert.equal(controller.getReadyValueSync(), null);

  // 2. Clicking Retry (`retry()`) sets forceReload=true and succeeds
  shouldFail = false;
  const resolved = await controller.retry('./assets/models/Odysseus-Explorer-v4.glb');
  assert.equal(resolved.id, 'parsed:./assets/models/Odysseus-Explorer-v4.glb:2');
  assert.equal(fetchCalls, 2);
  assert.deepEqual(forceReloadFlags, [false, true]);
  assert.equal(controller.getState().status, 'ready');
  assert.equal(controller.getReadyValueSync(), resolved);

  // 3. Subsequent Subject Chamber transitions return cached template with ZERO extra network calls
  const chamberA = await controller.ensureLoaded('./assets/models/Odysseus-Explorer-v4.glb');
  const chamberB = await controller.ensureLoaded('./assets/models/Odysseus-Explorer-v4.glb');
  assert.equal(chamberA, resolved);
  assert.equal(chamberB, resolved);
  assert.equal(fetchCalls, 2);
});

test('bundled public/assets/models/Odysseus-Explorer-v4.glb is 14,375,112 bytes with SHA-256 match and all 9 clips', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const crypto = await import('node:crypto');

  const modelPath = path.resolve(process.cwd(), 'public', ODYSSEUS_V4_ASSET_REL_PATH);
  assert.equal(fs.existsSync(modelPath), true, 'Expected Odysseus-Explorer-v4.glb on disk');

  const buf = fs.readFileSync(modelPath);
  assert.equal(buf.byteLength, APPROVED_ODYSSEUS_V4_BYTE_LENGTH);

  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  assert.equal(sha256, APPROVED_ODYSSEUS_V4_SHA256);

  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const validation = validateBundledGlbFetchPayload(ab, {
    status: 200,
    ok: true,
    contentType: 'model/gltf-binary',
  });
  assert.equal(validation.ok, true);
  if (validation.ok) {
    assert.equal(validation.preflight.declaredAnimationCount, 9);
    assert.equal(validation.preflight.declaredSkinCount, 1);
    const jsonChunkLen = buf.readUInt32LE(12);
    const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonChunkLen)) as {
      animations?: Array<{ name?: string }>;
      nodes?: Array<{ name?: string; extras?: { gestureRevision?: number } }>;
      skins?: Array<{ joints?: number[] }>;
    };
    const clipNames = (gltf.animations ?? []).map((a) => a.name);
    assert.deepEqual(clipNames, [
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
    const odysseusNode = (gltf.nodes ?? []).find((n) => n.name === 'Odysseus');
    assert.equal(odysseusNode?.extras?.gestureRevision, 4);
    assert.equal(gltf.skins?.[0]?.joints?.length, 61);
  }
});

test('withTimeout resolves fast promises and aborts stalled promises cleanly', async () => {
  const fast = await withTimeout(Promise.resolve('ok'), 200, 'should not fire');
  assert.equal(fast, 'ok');

  let aborted = false;
  await assert.rejects(
    () =>
      withTimeout(
        new Promise<string>(() => {
          // Intentionally never resolves (simulates hung mobile fetch stream)
        }),
        25,
        'Connection timed out',
        () => {
          aborted = true;
        }
      ),
    (err: unknown) => {
      assert.ok(err instanceof BundledGlbTimeoutError);
      assert.match(err.message, /Connection timed out/);
      return true;
    }
  );
  assert.equal(aborted, true);
});

test('runWithSingleSilentRetry retries once on transient timeout/network error and skips retry on deterministic errors', async () => {
  const attempts: Array<{ attemptIndex: number; isRetry: boolean }> = [];
  const recovered = await runWithSingleSilentRetry(async (att) => {
    attempts.push(att);
    if (att.attemptIndex === 0) {
      throw new BundledGlbTimeoutError('Timed out on 5G handoff');
    }
    return 'loaded-on-retry';
  });
  assert.equal(recovered, 'loaded-on-retry');
  assert.deepEqual(attempts, [
    { attemptIndex: 0, isRetry: false },
    { attemptIndex: 1, isRetry: true },
  ]);

  // Deterministic 404 / HTML fallback error must NOT trigger a redundant retry
  let deterministicCalls = 0;
  await assert.rejects(
    () =>
      runWithSingleSilentRetry(async () => {
        deterministicCalls += 1;
        throw new Error('Could not download Odysseus-Explorer-v4.glb (HTTP 404).');
      }),
    /HTTP 404/
  );
  assert.equal(deterministicCalls, 1);
  assert.equal(isTransientGlbLoadError(new BundledGlbTimeoutError('x')), true);
  assert.equal(isTransientGlbLoadError(new Error('HTTP 404')), false);
});

test('public/sw.js refreshes cache key for v16 Microsoft Store release and bypasses Service Worker stream interception for .glb models, .mp4 videos, and Range requests', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const swSource = fs.readFileSync(path.resolve(process.cwd(), 'public', 'sw.js'), 'utf8');
  assert.match(swSource, /odyssey-pwa-v16-msstore/);
  assert.match(swSource, /STREAM_BYPASS_EXT_RE/);
  assert.match(swSource, /glb/);
  assert.match(swSource, /mp4/);
  assert.match(swSource, /request\.headers\.has\(['"]range['"]\)/i);
  assert.doesNotMatch(swSource, /isValidBinaryGlbResponse/);
});

test('approved Odysseus v5-rev3 release constants and public/assets/models/Odysseus-Explorer-v5-rev3.glb match exact 17913464 bytes, SHA-256, multi-layer skins, and 11 clips', async () => {
  assert.equal(ODYSSEUS_V5_ASSET_REL_PATH, 'assets/models/Odysseus-Explorer-v5-rev3.glb');
  assert.equal(APPROVED_ODYSSEUS_V5_FILE_NAME, 'Odysseus-Explorer-v5-rev3.glb');
  assert.equal(APPROVED_ODYSSEUS_V5_BYTE_LENGTH, 17913464);
  assert.equal(
    APPROVED_ODYSSEUS_V5_SHA256,
    '75ea77e830289bab43e489d5be97a5170a613d100f49900337f6de5716392b54'
  );

  const fs = await import('node:fs');
  const path = await import('node:path');
  const modelPath = path.resolve(process.cwd(), 'public', ODYSSEUS_V5_ASSET_REL_PATH);
  assert.equal(fs.existsSync(modelPath), true, 'Expected Odysseus-Explorer-v5-rev3.glb on disk');

  const buf = fs.readFileSync(modelPath);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

  const verified = await verifyServedOdysseusReleasePayload(
    ab,
    {
      status: 200,
      ok: true,
      contentType: 'model/gltf-binary',
      url: `./${ODYSSEUS_V5_ASSET_REL_PATH}`,
      fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
    },
    {
      fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
      byteLength: APPROVED_ODYSSEUS_V5_BYTE_LENGTH,
      sha256: APPROVED_ODYSSEUS_V5_SHA256,
    }
  );
  assert.equal(verified.ok, true);
  if (verified.ok) {
    assert.equal(verified.byteLength, 17913464);
    assert.equal(
      verified.sha256,
      '75ea77e830289bab43e489d5be97a5170a613d100f49900337f6de5716392b54'
    );
    assert.equal(verified.preflight.declaredAnimationCount, 11);
    assert.equal(verified.preflight.declaredSkinCount, 2);
  }

  const jsonChunkLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonChunkLen)) as {
    animations?: Array<{ name?: string }>;
    nodes?: Array<{ name?: string; extras?: { gestureRevision?: number } }>;
    skins?: Array<{ name?: string; joints?: number[] }>;
    meshes?: Array<{ name?: string; extras?: { targetNames?: string[] } }>;
  };
  assert.deepEqual(
    (gltf.animations ?? []).map((a) => a.name),
    [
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
    ]
  );
  const odysseusNode = (gltf.nodes ?? []).find((n) => n.name === 'Odysseus');
  assert.equal(odysseusNode?.extras?.gestureRevision, 5);

  const bodySkin = (gltf.skins ?? []).find((s) => s.name === 'OdysseusRig');
  const tunicSkin = (gltf.skins ?? []).find((s) => s.name === 'OdysseusTailoring');
  assert.equal(bodySkin?.joints?.length, 61);
  assert.equal(tunicSkin?.joints?.length, 49);
  const robe = gltf.meshes?.find((m) => m.name === 'OdysseusOuterTunic');
  for (const name of ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES) {
    assert.ok(robe?.extras?.targetNames?.includes(name), `Missing robe correction ${name}`);
  }

  const nodeNames = new Set((gltf.nodes ?? []).map((n) => n.name));
  for (const requiredNode of [
    'OdysseusSkin',
    'OdysseusOuterTunic',
    'TunicFoldPivot',
    'TunicGroundProp',
    'SunStaff',
    'SunCore',
    'RightHandSocket',
    'Head',
  ]) {
    assert.equal(nodeNames.has(requiredNode), true, `Missing required v5 node ${requiredNode}`);
  }
});

test('verifyServedOdysseusReleasePayload rejects byte-length and SHA-256 mismatches, and loadBundledOdysseusWithFallback stops v5 install, reports exact path, and falls back to verified v4', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const v5Disk = fs.readFileSync(path.resolve(process.cwd(), 'public', ODYSSEUS_V5_ASSET_REL_PATH));
  const v5Ab = v5Disk.buffer.slice(v5Disk.byteOffset, v5Disk.byteOffset + v5Disk.byteLength);

  const v4Disk = fs.readFileSync(path.resolve(process.cwd(), 'public', ODYSSEUS_V4_ASSET_REL_PATH));
  const v4Ab = v4Disk.buffer.slice(v4Disk.byteOffset, v4Disk.byteOffset + v4Disk.byteLength);

  // 1. Wrong SHA-256 on same byte length is rejected
  const corruptedV5 = v5Ab.slice(0);
  const corruptBytes = new Uint8Array(corruptedV5);
  corruptBytes[corruptBytes.length - 1] ^= 0xff;
  const badHashCheck = await verifyServedOdysseusReleasePayload(
    corruptedV5,
    { status: 200, ok: true, contentType: 'model/gltf-binary', url: '/bad-hash.glb' },
    {
      fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
      byteLength: APPROVED_ODYSSEUS_V5_BYTE_LENGTH,
      sha256: APPROVED_ODYSSEUS_V5_SHA256,
    }
  );
  assert.equal(badHashCheck.ok, false);
  if (!badHashCheck.ok) {
    assert.equal(badHashCheck.reason, 'sha256-mismatch');
  }

  // 2. Happy path: valid served v5-rev3 installs v5 directly without fetching v4
  const fetchedUrlsGood: string[] = [];
  const okLoad = await loadBundledOdysseusWithFallback({
    v5Url: './assets/models/Odysseus-Explorer-v5-rev3.glb',
    v4FallbackUrl: './assets/models/Odysseus-Explorer-v4.glb',
    forceReload: false,
    fetcher: async (url) => {
      fetchedUrlsGood.push(url);
      return {
        buffer: v5Ab,
        status: 200,
        ok: true,
        contentType: 'model/gltf-binary',
      };
    },
    parser: async (fileName, _buf, rev) => ({ fileName, rev }),
  });
  assert.deepEqual(fetchedUrlsGood, ['./assets/models/Odysseus-Explorer-v5-rev3.glb']);
  assert.equal(okLoad.report.activeRelease, 'v5-rev3');
  assert.equal(okLoad.report.servedByteLength, APPROVED_ODYSSEUS_V5_BYTE_LENGTH);
  assert.equal(okLoad.report.servedSha256, APPROVED_ODYSSEUS_V5_SHA256);
  assert.equal(okLoad.report.v5StoppedPath, null);
  assert.deepEqual(okLoad.template, {
    fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
    rev: 5,
  });

  // 3. Corrupted / missing v5 response STOPS v5 install, reports exact path, and loads verified v4 fallback
  const stoppedReports: Array<{ path: string; reason: string }> = [];
  const fallbackLoad = await loadBundledOdysseusWithFallback({
    v5Url: './assets/models/Odysseus-Explorer-v5-rev3.glb',
    v4FallbackUrl: './assets/models/Odysseus-Explorer-v4.glb',
    forceReload: false,
    fetcher: async (url) => {
      if (url.includes('v5-rev3')) {
        return {
          buffer: corruptedV5,
          status: 200,
          ok: true,
          contentType: 'model/gltf-binary',
        };
      }
      return {
        buffer: v4Ab,
        status: 200,
        ok: true,
        contentType: 'model/gltf-binary',
      };
    },
    parser: async (fileName, _buf, rev) => ({ fileName, rev }),
    onReportPathStopped: (stoppedPath, reason) => {
      stoppedReports.push({ path: stoppedPath, reason });
    },
  });
  assert.equal(stoppedReports.length, 1);
  assert.equal(stoppedReports[0].path, './assets/models/Odysseus-Explorer-v5-rev3.glb');
  assert.match(stoppedReports[0].reason, /SHA-256 mismatch/);
  assert.equal(fallbackLoad.report.activeRelease, 'v4-fallback');
  assert.equal(fallbackLoad.report.v5StoppedPath, './assets/models/Odysseus-Explorer-v5-rev3.glb');
  assert.equal(fallbackLoad.report.activeFileName, APPROVED_ODYSSEUS_V4_FILE_NAME);
  assert.equal(fallbackLoad.report.servedByteLength, APPROVED_ODYSSEUS_V4_BYTE_LENGTH);
  assert.equal(fallbackLoad.report.servedSha256, APPROVED_ODYSSEUS_V4_SHA256);
  assert.deepEqual(fallbackLoad.template, {
    fileName: APPROVED_ODYSSEUS_V4_FILE_NAME,
    rev: 4,
  });
});

test('approved Odysseus Fire TV Lite release constants and public/assets/models/Odysseus-FireTV-Lite.glb match exact byte length, SHA-256, zero GPU morph targets, and 9 essential clips', async () => {
  assert.equal(ODYSSEUS_FIRE_TV_LITE_REL_PATH, 'assets/models/Odysseus-FireTV-Lite.glb');
  assert.equal(APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME, 'Odysseus-FireTV-Lite.glb');

  const fs = await import('node:fs');
  const path = await import('node:path');
  const modelPath = path.resolve(process.cwd(), 'public', ODYSSEUS_FIRE_TV_LITE_REL_PATH);
  assert.equal(fs.existsSync(modelPath), true, 'Expected Odysseus-FireTV-Lite.glb on disk');

  const buf = fs.readFileSync(modelPath);
  assert.equal(buf.byteLength, APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH);
  assert.ok(buf.byteLength < 6 * 1024 * 1024, 'Fire TV Lite GLB must stay under 6 MiB');

  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const verified = await verifyServedOdysseusReleasePayload(
    ab,
    {
      status: 200,
      ok: true,
      contentType: 'model/gltf-binary',
      url: `./${ODYSSEUS_FIRE_TV_LITE_REL_PATH}`,
      fileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
    },
    {
      fileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
      byteLength: APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH,
      sha256: APPROVED_ODYSSEUS_FIRE_TV_LITE_SHA256,
    }
  );
  assert.equal(verified.ok, true);

  const jsonChunkLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString('utf8', 20, 20 + jsonChunkLen)) as {
    animations?: Array<{ name?: string }>;
    meshes?: Array<{ name?: string; primitives?: Array<{ targets?: unknown[] }> }>;
    skins?: Array<{ name?: string; joints?: number[] }>;
  };
  const clipNames = (gltf.animations ?? []).map((a) => a.name ?? '');
  assert.equal(clipNames.length, 9);
  for (const m of gltf.meshes ?? []) {
    for (const prim of m.primitives ?? []) {
      assert.equal(prim.targets, undefined, `Expected 0 GPU morph targets on ${m.name}`);
    }
  }

  const skins = (gltf.skins ?? []).map((s, idx) => ({
    skinIndex: idx,
    jointCount: s.joints?.length ?? 0,
    meshNames: s.name === 'OdysseusRig' ? ['OdysseusSkin'] : ['OdysseusOuterTunic'],
    jointNames: (s.joints ?? []).map((j) => `joint_${j}`),
  }));
  assert.deepEqual(
    skins.map((s) => s.jointCount),
    [61, 49]
  );

  const contract = evaluateHallWalkGlbContract(
    {
      min: { x: -0.4, y: 0, z: -0.3 },
      max: { x: 0.4, y: 1.903, z: 0.3 },
      size: { x: 0.8, y: 1.903, z: 0.6 },
      center: { x: 0, y: 0.95, z: 0 },
      isEmpty: false,
    },
    skins,
    [
      { name: 'OdysseusSkin', jointCount: 61, vertexCount: 15000, triangleCount: 12000 },
      { name: 'OdysseusOuterTunic', jointCount: 49, vertexCount: 7400, triangleCount: 6900 },
    ],
    clipNames.map((name, index) => ({
      index,
      name,
      durationSec: name === 'Idle' ? 4.35 : name === 'Walk' ? 1.4 : 0.9,
      trackCount: 40,
    })),
    {
      present: true,
      nodeName: 'RightHandSocket',
      parentName: 'RightHand',
      worldPosition: { x: 0.3, y: 1.0, z: 0.1 },
    },
    {
      fileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
      explorerV3: {
        gestureRevision: 4,
        gestureRevisionNodeName: 'Odysseus',
        odysseusNodePresent: true,
        odysseusSkinPresent: true,
        odysseusOuterTunicPresent: true,
        bodySkinJointCount: 61,
        headNodePresent: true,
        sunStaffPresent: true,
        sunStaffParentName: 'Odysseus',
        sunCorePresent: true,
        sunCoreEmissive: true,
        morphTargetNames: [...ODYSSEUS_EXPLORER_V3_MORPH_NAMES],
        missingMorphTargetNames: [],
        gestureClipsMissingFacialTracks: [],
        interactionClipsMissingFacialTracks: [],
      },
    }
  );
  assert.equal(contract.compatible, true, contract.blockingError ?? '');
  assert.equal(contract.isExplorerV4, true);
  assert.equal(contract.isExplorerV5, false);
  assert.equal(contract.jointsMatchExpected, true);
  assert.equal(contract.skinnedMeshCountMatchesExpected, true);

  const liteLoad = await loadBundledOdysseusWithFallback({
    v5Url: `./${ODYSSEUS_FIRE_TV_LITE_REL_PATH}`,
    v4FallbackUrl: `./${ODYSSEUS_V4_ASSET_REL_PATH}`,
    forceReload: false,
    fetcher: async () => ({
      buffer: ab,
      status: 200,
      ok: true,
      contentType: 'model/gltf-binary',
    }),
    parser: async (fileName, _b, rev) => ({ fileName, rev }),
  });
  assert.equal(liteLoad.report.activeRelease, 'fire-tv-lite');
  assert.equal(liteLoad.report.activeFileName, APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME);
  assert.equal(liteLoad.report.v5StoppedPath, null);
});
