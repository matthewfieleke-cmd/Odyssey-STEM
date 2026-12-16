import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCameraPresetPose,
  computeScrubPercent,
  evaluateTestFileContract,
  inspectGlbArrayBuffer,
  isAllowedLocalGltfResourceUrl,
  ODYSSEUS_EXPECTED_CLIPS,
} from './glbPreviewUtils';

/** Builds a minimal valid GLB 2.0 binary container wrapping a given glTF JSON object. */
function makeMinimalGlb(jsonObj: Record<string, unknown>, binByteLength = 0): ArrayBuffer {
  const rawJson = new TextEncoder().encode(JSON.stringify(jsonObj));
  const jsonPaddedLen = Math.ceil(rawJson.byteLength / 4) * 4;
  const binPaddedLen = binByteLength > 0 ? Math.ceil(binByteLength / 4) * 4 : 0;
  const totalLen = 12 + 8 + jsonPaddedLen + (binPaddedLen > 0 ? 8 + binPaddedLen : 0);

  const buf = new ArrayBuffer(totalLen);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // Header: magic ('glTF'), version (2), total byte length
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, totalLen, true);

  // Chunk 0: JSON
  view.setUint32(12, jsonPaddedLen, true);
  view.setUint32(16, 0x4e4f534a, true);
  bytes.set(rawJson, 20);
  for (let i = rawJson.byteLength; i < jsonPaddedLen; i++) {
    bytes[20 + i] = 0x20; // JSON chunk padding must be ASCII space
  }

  // Optional Chunk 1: BIN
  if (binPaddedLen > 0) {
    const binOffset = 20 + jsonPaddedLen;
    view.setUint32(binOffset, binPaddedLen, true);
    view.setUint32(binOffset + 4, 0x004e4942, true);
  }

  return buf;
}

test('inspectGlbArrayBuffer accepts self-contained GLB 2.0 with embedded buffers and data URIs', () => {
  const glb = makeMinimalGlb(
    {
      asset: { version: '2.0', generator: 'Blender 4.2' },
      buffers: [{ byteLength: 16 }],
      images: [{ uri: 'data:image/png;base64,iVBORw0KGgo=' }],
      skins: [{ joints: [0] }],
      animations: [{ name: 'Idle', channels: [], samplers: [] }],
    },
    16
  );

  const res = inspectGlbArrayBuffer(glb);
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.generator, 'Blender 4.2');
    assert.equal(res.declaredSkinCount, 1);
    assert.equal(res.declaredAnimationCount, 1);
  }
});

test('inspectGlbArrayBuffer rejects external buffer/texture URIs and plain .gltf text files', () => {
  const externalTexGlb = makeMinimalGlb({
    asset: { version: '2.0' },
    buffers: [{ uri: 'odysseus.bin', byteLength: 64 }],
    images: [{ uri: 'https://example.com/albedo.png' }],
  });
  const extRes = inspectGlbArrayBuffer(externalTexGlb);
  assert.equal(extRes.ok, false);
  if (!extRes.ok) {
    assert.equal(extRes.code, 'external-dependency');
    assert.ok(extRes.details && extRes.details.length === 2);
  }

  const plainGltfText = new TextEncoder().encode('{"asset":{"version":"2.0"}}').buffer;
  const textRes = inspectGlbArrayBuffer(plainGltfText);
  assert.equal(textRes.ok, false);
  if (!textRes.ok) {
    assert.equal(textRes.code, 'not-glb');
  }
});

test('inspectGlbArrayBuffer reports clear errors for unsupported Draco, Meshopt, and BasisU compression', () => {
  for (const ext of [
    'KHR_draco_mesh_compression',
    'EXT_meshopt_compression',
    'KHR_texture_basisu',
  ]) {
    const glb = makeMinimalGlb({
      asset: { version: '2.0' },
      extensionsUsed: [ext],
      extensionsRequired: [ext],
    });
    const res = inspectGlbArrayBuffer(glb);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, 'unsupported-compression');
      assert.ok(res.message.includes(ext));
    }
  }
});

test('isAllowedLocalGltfResourceUrl permits only local blob/data URLs and rejects external URLs', () => {
  assert.equal(isAllowedLocalGltfResourceUrl(''), true);
  assert.equal(isAllowedLocalGltfResourceUrl('blob:http://localhost:3000/abc-123'), true);
  assert.equal(isAllowedLocalGltfResourceUrl('data:image/png;base64,AAA'), true);
  assert.equal(isAllowedLocalGltfResourceUrl('https://cdn.example.com/tex.png'), false);
  assert.equal(isAllowedLocalGltfResourceUrl('textures/robe.png'), false);
  assert.equal(isAllowedLocalGltfResourceUrl('/assets/model.bin'), false);
});

test('computeCameraPresetPose starts Front camera on negative Z looking toward the face for -Z forward models', () => {
  // Matches odysseus-test.glb: height ~1.98m, soles at y=0, centered around X=0, Z=0
  const bounds = {
    min: { x: -0.45, y: 0, z: -0.32 },
    max: { x: 0.45, y: 1.98, z: 0.36 },
    size: { x: 0.9, y: 1.98, z: 0.68 },
    center: { x: 0, y: 0.99, z: 0.02 },
    isEmpty: false,
  };

  const front = computeCameraPresetPose(bounds, 'front', 45, 16 / 9, -1);
  const rear = computeCameraPresetPose(bounds, 'rear', 45, 16 / 9, -1);
  const side = computeCameraPresetPose(bounds, 'side', 45, 16 / 9, -1);

  // Front camera MUST be on negative Z side looking toward +Z (face)
  assert.ok(front.position.z < bounds.center.z - 2.0, `Expected front cam on -Z, got ${front.position.z}`);
  assert.equal(front.target.y, 0.99);

  // Rear camera MUST be on positive Z side looking toward -Z (back)
  assert.ok(rear.position.z > bounds.center.z + 2.0, `Expected rear cam on +Z, got ${rear.position.z}`);

  // Side camera on +X looking toward center
  assert.ok(side.position.x > bounds.center.x + 2.0, `Expected side cam on +X, got ${side.position.x}`);
});

test('evaluateTestFileContract checks 14 joints and 6 clips for odysseus-test.glb only, and allows static models', () => {
  const clips = ODYSSEUS_EXPECTED_CLIPS.map((name, index) => ({
    index,
    name,
    durationSec: 1.2,
    trackCount: 14,
  }));
  const skins = [
    {
      skinIndex: 0,
      jointCount: 14,
      meshNames: ['OdysseusMesh'],
      jointNames: Array.from({ length: 14 }, (_, i) => `Bone_${i}`),
    },
  ];

  const passReport = evaluateTestFileContract('odysseus-test.glb', skins, clips, true);
  assert.equal(passReport.isOdysseusTestFile, true);
  assert.equal(passReport.jointsMatch, true);
  assert.equal(passReport.clipsMatch, true);
  assert.equal(passReport.rightHandSocketPresent, true);

  const staticOtherReport = evaluateTestFileContract('statue.glb', [], [], false);
  assert.equal(staticOtherReport.isOdysseusTestFile, false);
  assert.equal(computeScrubPercent(0.6, 1.2), 50);
  assert.equal(computeScrubPercent(0, 0), 0);
});
