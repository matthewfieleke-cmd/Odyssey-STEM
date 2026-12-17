import test from 'node:test';
import assert from 'node:assert/strict';
import {
  APPROVED_ODYSSEUS_V4_BYTE_LENGTH,
  APPROVED_ODYSSEUS_V4_FILE_NAME,
  APPROVED_ODYSSEUS_V4_SHA256,
  BundledGlbTimeoutError,
  ODYSSEUS_V4_ASSET_REL_PATH,
  createSingleFlightAssetController,
  isTransientGlbLoadError,
  runWithSingleSilentRetry,
  validateBundledGlbFetchPayload,
  withTimeout,
} from './odysseusV4Release';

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

test('public/sw.js bypasses Service Worker stream interception for .glb models, .mp4 videos, and Range requests', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const swSource = fs.readFileSync(path.resolve(process.cwd(), 'public', 'sw.js'), 'utf8');
  assert.match(swSource, /STREAM_BYPASS_EXT_RE/);
  assert.match(swSource, /glb/);
  assert.match(swSource, /mp4/);
  assert.match(swSource, /request\.headers\.has\(['"]range['"]\)/i);
  assert.doesNotMatch(swSource, /isValidBinaryGlbResponse/);
});


