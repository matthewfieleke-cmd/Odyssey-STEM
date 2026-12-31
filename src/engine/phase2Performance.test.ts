import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import {
  computeInteriorDetailVisible,
  createZoneStreamingState,
  stepZoneStreamingState,
} from './greatHallZoneStreaming';
import {
  computeRequiredHandoffFrames,
  notifyWebglStageDisposed,
  resetWebglStageHandoffForTests,
} from './webglStageHandoff';
import { computeWildlifeAnimLodMode } from './greatHallWildlifeRuntime';
import { applyGlbTextureBudget } from './glbTextureBudget';
import { inspectGlbArrayBuffer } from './glbPreviewUtils';
import {
  APPROVED_ODYSSEUS_MOBILE_V5_BYTE_LENGTH,
  APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
  APPROVED_ODYSSEUS_MOBILE_V5_SHA256,
  ODYSSEUS_MOBILE_V5_REL_PATH,
  createSingleFlightAssetController,
  verifyServedOdysseusReleasePayload,
} from './odysseusV4Release';

test('computeInteriorDetailVisible hides interior props outside with closed doors and restores immediately when door cracks', () => {
  assert.equal(computeInteriorDetailVisible(-10, 0, 0), true);
  assert.equal(computeInteriorDetailVisible(4.5, 0, 0.95), true);
  assert.equal(computeInteriorDetailVisible(12.0, 0.05, 1.0), true);
  assert.equal(computeInteriorDetailVisible(12.0, 0, 0.85), true);
  assert.equal(computeInteriorDetailVisible(12.0, 0, 1.0), false);
});

test('stepZoneStreamingState evicts inactive zone GLBs on constrained tiers while keeping Peacock safe inside Great Hall', () => {
  const state = createZoneStreamingState(true);

  // Opening door loads courtyard foliage & wildlife
  const openStep = stepZoneStreamingState(state, {
    enableEviction: true,
    dtSec: 0.1,
    wizardZ: 2.0,
    entranceDoorOpen01: 0.8,
    outdoorBlend01: 0.4,
    showExteriorWorld: true,
    peacockInsideHall: false,
  });
  assert.equal(openStep.loadCourtyardFoliage, true);
  assert.equal(openStep.loadCourtyardWildlife, true);
  assert.equal(openStep.unloadInterior, false);

  // Walk deep into courtyard with doors closed for > 4s -> evicts interior statues/portraits
  let unloadedInterior = false;
  for (let i = 0; i < 25; i++) {
    const step = stepZoneStreamingState(state, {
      enableEviction: true,
      dtSec: 0.2,
      wizardZ: 15.0,
      entranceDoorOpen01: 0,
      outdoorBlend01: 1.0,
      showExteriorWorld: true,
      peacockInsideHall: false,
    });
    if (step.unloadInterior) unloadedInterior = true;
  }
  assert.equal(unloadedInterior, true);
  assert.equal(state.interiorAssetsLoaded, false);

  // Walk back toward porch (z < 9.5) -> immediately reloads interior GLBs
  const returnStep = stepZoneStreamingState(state, {
    enableEviction: true,
    dtSec: 0.1,
    wizardZ: 8.8,
    entranceDoorOpen01: 0,
    outdoorBlend01: 1.0,
    showExteriorWorld: true,
    peacockInsideHall: false,
  });
  assert.equal(returnStep.loadInterior, true);
  assert.equal(state.interiorAssetsLoaded, true);

  // Walk deep inside Great Hall with Peacock visiting inside -> evicts foliage after 8s, keeps wildlife alive!
  let unloadedFoliage = false;
  let unloadedWildlife = false;
  for (let i = 0; i < 50; i++) {
    const step = stepZoneStreamingState(state, {
      enableEviction: true,
      dtSec: 0.2,
      wizardZ: -15.0,
      entranceDoorOpen01: 0,
      outdoorBlend01: 0,
      showExteriorWorld: false,
      peacockInsideHall: true,
    });
    if (step.unloadCourtyardFoliage) unloadedFoliage = true;
    if (step.unloadCourtyardWildlife) unloadedWildlife = true;
  }
  assert.equal(unloadedFoliage, true);
  assert.equal(unloadedWildlife, false);

  // Once Peacock exits the Great Hall, wildlife unloads cleanly too
  const postPeacockStep = stepZoneStreamingState(state, {
    enableEviction: true,
    dtSec: 0.2,
    wizardZ: -15.0,
    entranceDoorOpen01: 0,
    outdoorBlend01: 0,
    showExteriorWorld: false,
    peacockInsideHall: false,
  });
  assert.equal(postPeacockStep.unloadCourtyardWildlife, true);
});

test('stepZoneStreamingState never evicts either zone when enableEviction is false (Desktop Ultra / High)', () => {
  const state = createZoneStreamingState(true);
  stepZoneStreamingState(state, {
    enableEviction: false,
    dtSec: 0.2,
    wizardZ: 18.0,
    entranceDoorOpen01: 0,
    outdoorBlend01: 1,
    showExteriorWorld: true,
    peacockInsideHall: false,
  });
  for (let i = 0; i < 40; i++) {
    const step = stepZoneStreamingState(state, {
      enableEviction: false,
      dtSec: 0.2,
      wizardZ: 18.0,
      entranceDoorOpen01: 0,
      outdoorBlend01: 1,
      showExteriorWorld: true,
      peacockInsideHall: false,
    });
    assert.equal(step.unloadInterior, false);
    assert.equal(step.unloadCourtyardFoliage, false);
    assert.equal(step.unloadCourtyardWildlife, false);
  }
});

test('stepZoneStreamingState preloads courtyard assets before opening doors and keeps Great Hall lit for indoor-touring robins', () => {
  const state = createZoneStreamingState(true);
  // Preload fires BEFORE doors crack open (`showExteriorWorld = false`, `entranceDoorOpen01 = 0`)!
  const preloadStep = stepZoneStreamingState(state, {
    enableEviction: false,
    dtSec: 0.05,
    wizardZ: -5.6,
    entranceDoorOpen01: 0,
    outdoorBlend01: 0,
    showExteriorWorld: false,
    peacockInsideHall: false,
    preloadCourtyard: true,
  });
  assert.equal(preloadStep.loadCourtyardFoliage, true, 'Courtyard trees & flora must preload before doors open');
  assert.equal(preloadStep.loadCourtyardWildlife, true, 'Peacock & courtyard wildlife must preload before doors open');

  // When riding a Robin inside the cathedral while Odysseus stays outside (`wizardZ = 18`), interior stays lit & loaded!
  const indoorBirdCamStep = stepZoneStreamingState(state, {
    enableEviction: true,
    dtSec: 0.2,
    wizardZ: 18.0,
    entranceDoorOpen01: 0,
    outdoorBlend01: 1,
    showExteriorWorld: true,
    peacockInsideHall: false,
    birdInsideHall: true,
    cameraInsideHall: true,
  });
  assert.equal(indoorBirdCamStep.interiorDetailVisible, true, 'Great Hall interior lights & statues must stay visible while following a Robin inside');
  assert.equal(indoorBirdCamStep.unloadInterior, false);

  // Even on constrained mobile tiers deep inside the hall, wildlife is NOT evicted while a Robin tours inside!
  for (let i = 0; i < 45; i++) {
    const keepStep = stepZoneStreamingState(state, {
      enableEviction: true,
      dtSec: 0.25,
      wizardZ: -18.0,
      entranceDoorOpen01: 0,
      outdoorBlend01: 0,
      showExteriorWorld: false,
      peacockInsideHall: false,
      birdInsideHall: true,
      preloadCourtyard: false,
    });
    assert.equal(keepStep.unloadCourtyardWildlife, false, 'Must not evict wildlife while a Robin is touring inside the cathedral');
  }
});

test('WebGL stage handoff barrier yields 2 frames only on constrained tiers right after disposal', () => {
  resetWebglStageHandoffForTests();
  assert.equal(computeRequiredHandoffFrames({ isConstrainedVram: true, nowMs: 1000 }), 0);

  notifyWebglStageDisposed(1000);
  assert.equal(computeRequiredHandoffFrames({ isConstrainedVram: false, nowMs: 1010 }), 0);
  assert.equal(computeRequiredHandoffFrames({ isConstrainedVram: true, nowMs: 1010 }), 2);
  assert.equal(computeRequiredHandoffFrames({ isConstrainedVram: true, nowMs: 1500 }), 0);
  resetWebglStageHandoffForTests();
});

test('computeWildlifeAnimLodMode throttles distant & off-camera wildlife while keeping close & hero actors smooth', () => {
  assert.equal(computeWildlifeAnimLodMode(8, 0.9, false), 'full');
  assert.equal(computeWildlifeAnimLodMode(24, 0.8, false), 'half');
  assert.equal(computeWildlifeAnimLodMode(40, 0.9, false), 'paused');
  assert.equal(computeWildlifeAnimLodMode(14, -0.5, false), 'paused');
  // Peacock hero retains full rate out to 24m
  assert.equal(computeWildlifeAnimLodMode(22, 0.7, true), 'full');
});

test('applyGlbTextureBudget preserves GPU-compressed KTX2 CompressedTexture while honoring anisotropy and Lite stripping', () => {
  const albedo = new THREE.CompressedTexture(
    [{ data: new Uint8Array(16), width: 4, height: 4 }],
    4,
    4
  );
  albedo.anisotropy = 16;
  const normal = new THREE.CompressedTexture(
    [{ data: new Uint8Array(16), width: 4, height: 4 }],
    4,
    4
  );
  const mat = new THREE.MeshStandardMaterial({ map: albedo, normalMap: normal });

  applyGlbTextureBudget(mat, {
    maxColorSize: 1024,
    maxDetailSize: 512,
    maxAnisotropy: 4,
    disableMipmaps: false,
  });
  assert.equal(mat.map, albedo);
  assert.equal(mat.normalMap, normal);
  assert.equal(albedo.anisotropy, 4);

  // Lite mode (`maxDetailSize: 0`) strips secondary normalMap while keeping primary CompressedTexture
  applyGlbTextureBudget(mat, {
    maxColorSize: 512,
    maxDetailSize: 0,
    maxAnisotropy: 1,
    disableMipmaps: true,
  });
  assert.equal(mat.map, albedo);
  assert.equal(mat.normalMap, null);
  assert.equal(albedo.anisotropy, 1);
  mat.dispose();
  albedo.dispose();
});

test('createSingleFlightAssetController reloads and disposes previous template when active model URL changes', async () => {
  const disposedUrls: string[] = [];
  let loadCalls = 0;
  const ctrl = createSingleFlightAssetController<{ url: string }>(
    async (url) => {
      loadCalls += 1;
      return { url };
    },
    (val) => disposedUrls.push(val.url)
  );

  const a1 = await ctrl.ensureLoaded('./Odysseus-Mobile-v5-rev4.glb');
  const a2 = await ctrl.ensureLoaded('./Odysseus-Mobile-v5-rev4.glb');
  assert.equal(a1, a2);
  assert.equal(loadCalls, 1);

  const b = await ctrl.ensureLoaded('./Odysseus-Explorer-v5-rev4.glb');
  assert.equal(b.url, './Odysseus-Explorer-v5-rev4.glb');
  assert.equal(loadCalls, 2);
  assert.deepEqual(disposedUrls, ['./Odysseus-Mobile-v5-rev4.glb']);
});

test('Phase 2 self-hosted Basis transcoder, Mobile Odysseus v5, and all 14 KTX2 GLBs pass binary integrity checks', async () => {
  assert.ok(fs.existsSync(path.resolve('public/basis/basis_transcoder.js')));
  assert.ok(fs.existsSync(path.resolve('public/basis/basis_transcoder.wasm')));

  // Verify Odysseus-Mobile-v5-rev4.glb release contract
  const mobileOdysseusPath = path.resolve('public', ODYSSEUS_MOBILE_V5_REL_PATH);
  const mobileBuf = fs.readFileSync(mobileOdysseusPath);
  const mobileAb = mobileBuf.buffer.slice(
    mobileBuf.byteOffset,
    mobileBuf.byteOffset + mobileBuf.byteLength
  );
  const verification = await verifyServedOdysseusReleasePayload(
    mobileAb,
    { ok: true, status: 200, url: mobileOdysseusPath },
    {
      fileName: APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
      byteLength: APPROVED_ODYSSEUS_MOBILE_V5_BYTE_LENGTH,
      sha256: APPROVED_ODYSSEUS_MOBILE_V5_SHA256,
    }
  );
  assert.equal(verification.ok, true, verification.ok ? '' : verification.message);
  assert.ok(verification.ok && verification.preflight.extensionsUsed.includes('KHR_texture_basisu'));

  // Assert full Explorer v5-rev4 rig contract inside Odysseus-Mobile-v5-rev4.glb (including RightHandSocket!)
  const jsonLen = mobileBuf.readUInt32LE(12);
  const mobileGltf = JSON.parse(mobileBuf.subarray(20, 20 + jsonLen).toString('utf8')) as {
    nodes?: Array<{ name?: string; extras?: { gestureRevision?: number } }>;
    animations?: Array<{ name?: string }>;
    meshes?: Array<{ primitives?: Array<{ targets?: unknown[] }> }>;
  };
  const mobileNodeNames = new Set((mobileGltf.nodes ?? []).map((n) => n.name));
  for (const reqNode of [
    'Odysseus',
    'OdysseusSkin',
    'OdysseusOuterTunic',
    'RightHandSocket',
    'SunStaff',
    'SunCore',
    'Head',
  ]) {
    assert.ok(mobileNodeNames.has(reqNode), `Odysseus-Mobile-v5-rev4.glb missing rig node ${reqNode}`);
  }
  assert.equal(mobileGltf.animations?.length, 16);
  const totalMorphTargets = (mobileGltf.meshes ?? []).reduce(
    (sum, m) => sum + (m.primitives ?? []).reduce((ps, p) => ps + (p.targets?.length ?? 0), 0),
    0
  );
  assert.equal(totalMorphTargets, 0);

  // Verify all 14 KTX2 environment/wildlife/statue/portrait GLBs
  const ktx2Glbs = [
    'public/assets/models/courtyard/AbbeyShrubs.glb',
    'public/assets/models/courtyard/BoxwoodHedge.glb',
    'public/assets/models/courtyard/EnglishFlowers.glb',
    'public/assets/models/courtyard/GothicPinnacle.glb',
    'public/assets/models/courtyard/WallIvy.glb',
    'public/assets/models/trees/CypressTree.glb',
    'public/assets/models/trees/OakTree.glb',
    'public/assets/models/wildlife/Peacock.ktx2.glb',
    'public/assets/models/wildlife/Squirrel.ktx2.glb',
    'public/assets/models/wildlife/Songbird.ktx2.glb',
    'public/assets/models/statues/Al-Khwarizmi-Marble.ktx2.glb',
    'public/assets/models/statues/Euclid-Marble-Compass.ktx2.glb',
    'public/assets/models/statues/Mendel-Marble.ktx2.glb',
    'public/assets/models/portraits/Portraits_Lite.ktx2.glb',
  ];

  for (const rel of ktx2Glbs) {
    const abs = path.resolve(rel);
    assert.ok(fs.existsSync(abs), `Missing KTX2 GLB: ${rel}`);
    const b = fs.readFileSync(abs);
    const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
    const res = inspectGlbArrayBuffer(ab, { allowDraco: true, allowKtx2: true });
    assert.equal(res.ok, true, `${rel}: ${res.ok ? '' : res.message}`);
    assert.ok(
      res.ok && res.extensionsUsed.includes('KHR_texture_basisu'),
      `${rel} should declare KHR_texture_basisu`
    );
  }
});
