import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as THREE from 'three';
import {
  ABBEY_LAWN_GROUND_REPEAT_M,
  COURTYARD_LAWN_PATCH_Y,
  COURTYARD_LAWN_SLAB_Y,
  CourtyardLawnContactField,
  LAWN_CONTACT_MAX_DIR,
  buildCourtyardLawnContactPads,
  decodeContactDirByte,
  encodeContactDirByte,
  getAbbeyLawnQualityConfig,
  isPointOnAbbeyValleyMeadowLawn,
  isPointOnInteriorCourtyardLawn,
  scatterAbbeyValleyMeadowLawnPatches,
  scatterInteriorCourtyardLawnPatches,
  type LawnContactPad,
} from './courtyardLawnContactMath';
import { createGreatHallCourtyardStageAssembly } from './greatHallCourtyardGeometry';
import { COURTYARD_FOUNTAIN, COURTYARD_TREES } from './greatHallCourtyardMath';
import {
  createCourtyardRabbits,
  createCourtyardSongbirds,
  createCourtyardSquirrels,
  createInitialPeacockState,
} from './greatHallWildlifeMath';

function parseGlbJson(relPath: string): Record<string, unknown> {
  const abs = path.resolve(process.cwd(), relPath);
  const buf = fs.readFileSync(abs);
  assert.equal(buf.toString('utf8', 0, 4), 'glTF', `${relPath} must be valid binary glTF`);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.toString('utf8', 20, 20 + jsonLen)) as Record<string, unknown>;
}

test('AbbeyLawnGrass.glb and seamless ground PBR textures satisfy Three.js r187 contract', () => {
  const glbPath = 'public/assets/models/courtyard/AbbeyLawnGrass.glb';
  const stat = fs.statSync(path.resolve(process.cwd(), glbPath));
  assert.ok(stat.size > 100_000 && stat.size <= 600_000, `Expected compact Draco GLB <= 600 KB, got ${stat.size}`);

  const gltf = parseGlbJson(glbPath) as {
    extensionsUsed?: string[];
    materials?: Array<{ name?: string; alphaMode?: string; doubleSided?: boolean }>;
    meshes?: Array<{ name?: string; primitives?: Array<{ attributes?: Record<string, number> }> }>;
  };
  assert.ok(gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'), 'AbbeyLawnGrass.glb must use Draco');
  assert.equal(gltf.materials?.length, 1, 'All 3 tiers must share 1 opaque material');
  assert.equal(gltf.materials?.[0]?.name, 'AbbeyMownGrass');
  assert.equal(gltf.materials?.[0]?.alphaMode, 'OPAQUE');
  assert.equal(gltf.materials?.[0]?.doubleSided, true);

  const requiredMeshes = ['LawnPatchHero', 'LawnPatchMid', 'LawnPatchFar'];
  const requiredAttrs = ['POSITION', 'NORMAL', 'COLOR_0', 'TEXCOORD_0', 'TEXCOORD_1', 'TEXCOORD_2'];
  const byName = new Map((gltf.meshes ?? []).map((m) => [m.name, m]));
  for (const name of requiredMeshes) {
    const mesh = byName.get(name);
    assert.ok(mesh, `AbbeyLawnGrass.glb must include mesh ${name}`);
    const attrs = mesh.primitives?.[0]?.attributes ?? {};
    for (const a of requiredAttrs) {
      assert.ok(a in attrs, `${name} must expose ${a}`);
    }
  }

  for (const texRel of [
    'public/assets/textures/courtyard/abbey_lawn_albedo.jpg',
    'public/assets/textures/courtyard/abbey_lawn_normal.png',
    'public/assets/textures/courtyard/abbey_lawn_orm.jpg',
  ]) {
    const s = fs.statSync(path.resolve(process.cwd(), texRel));
    assert.ok(s.size > 50_000, `${texRel} must exist and be non-empty`);
  }

  // Root seating invariant: local root (-0.003 m) sits strictly below topsoil slab (-0.018 m)
  assert.ok(COURTYARD_LAWN_PATCH_Y - 0.003 < COURTYARD_LAWN_SLAB_Y);
  assert.equal(ABBEY_LAWN_GROUND_REPEAT_M, 1.2);
});

test('Interior courtyard lawn scatter spans all 4 sides while staying strictly off stone, beds, and tree pits', () => {
  const ultra = getAbbeyLawnQualityConfig('ultra');
  for (const spec of ultra.tiers) {
    const patches = scatterInteriorCourtyardLawnPatches(spec.spacingM, spec.edgeMarginM, spec.seed);
    assert.ok(patches.length > 200, `${spec.meshName} should cover all courtyard lawn zones`);

    let hasSouthFlank = false;
    let hasWestBay = false;
    let hasEastBay = false;
    let hasNorthApse = false;

    for (const p of patches) {
      assert.ok(
        isPointOnInteriorCourtyardLawn(p.x, p.z, spec.edgeMarginM),
        `${spec.meshName} patch (${p.x}, ${p.z}) must respect edge margin ${spec.edgeMarginM}`
      );
      // Strictly off Fountain Plaza
      assert.ok(
        Math.hypot(p.x - COURTYARD_FOUNTAIN.x, p.z - COURTYARD_FOUNTAIN.z) > 7.25 + spec.edgeMarginM - 1e-6
      );
      // Strictly off circular stone tree pits
      for (const tree of COURTYARD_TREES) {
        const minR = (tree.kind === 'oak' ? 1.08 : 0.68) + 0.08 + spec.edgeMarginM;
        assert.ok(Math.hypot(p.x - tree.x, p.z - tree.z) >= minR - 1e-6);
      }
      if (Math.abs(p.x) > 6.5 && Math.abs(p.x) < 12.0 && p.z > 6.0 && p.z < 8.8) hasSouthFlank = true;
      if (p.x < -12.6 && p.x > -14.4 && p.z < 0 && p.z > -30) hasWestBay = true;
      if (p.x > 12.6 && p.x < 14.4 && p.z < 0 && p.z > -30) hasEastBay = true;
      if (p.z < -43.8 && p.z > -46.2) hasNorthApse = true;
    }

    assert.ok(hasSouthFlank, `${spec.meshName} must cover South belfry flanking lawns`);
    assert.ok(hasWestBay, `${spec.meshName} must cover West cathedral flank meadow`);
    assert.ok(hasEastBay, `${spec.meshName} must cover East cathedral flank meadow`);
    assert.ok(hasNorthApse, `${spec.meshName} must cover North Apse orchard lawn`);
  }
});

test('CourtyardLawnContactField matches GrassContact.mjs press/recovery curves, outward gradients, RGBA8 exact-zero packing, and crisp sliding recenter', () => {
  // 1. Exact-zero RGBA8 packing check (zero drift at rest!)
  assert.equal(encodeContactDirByte(0), 127);
  assert.ok(Math.abs(decodeContactDirByte(127)) < 1e-9);
  assert.ok(Math.abs(decodeContactDirByte(encodeContactDirByte(LAWN_CONTACT_MAX_DIR)) - LAWN_CONTACT_MAX_DIR) < 1e-6);
  assert.ok(Math.abs(decodeContactDirByte(encodeContactDirByte(-LAWN_CONTACT_MAX_DIR)) + LAWN_CONTACT_MAX_DIR) < 1e-6);

  const field = new CourtyardLawnContactField(128, 3.2); // 2.5 cm/texel
  const pad: LawnContactPad = {
    x: 10.0,
    z: 7.0,
    rx: 0.12,
    rz: 0.12,
    yaw: 0,
    strength: 1.0,
    shadow: 0.8,
  };

  // 2. Press for ~0.075 s (~3 * 0.023 s -> >= 94% compression)
  for (let i = 0; i < 5; i++) {
    field.step(10.0, 7.0, [pad], 0.015);
  }
  const center = field.sampleWorld(10.0, 7.0);
  assert.ok(center.pressure >= 0.94, `Expected >= 0.94 press after 0.075s, got ${center.pressure}`);
  assert.ok(center.shadow >= 0.74, `Expected strong belly shadow under pad, got ${center.shadow}`);

  // 3. Outward gradient check on all 4 sides around pad center
  const east = field.sampleWorld(10.08, 7.0);
  const west = field.sampleWorld(9.92, 7.0);
  const south = field.sampleWorld(10.0, 7.08);
  const north = field.sampleWorld(10.0, 6.92);
  assert.ok(east.dx > 0.5 && Math.abs(east.dz) < 0.25, `East rim should push +X: ${JSON.stringify(east)}`);
  assert.ok(west.dx < -0.5 && Math.abs(west.dz) < 0.25, `West rim should push -X: ${JSON.stringify(west)}`);
  assert.ok(south.dz > 0.5 && Math.abs(south.dx) < 0.25, `South rim should push +Z: ${JSON.stringify(south)}`);
  assert.ok(north.dz < -0.5 && Math.abs(north.dx) < 0.25, `North rim should push -Z: ${JSON.stringify(north)}`);

  // 4. Sliding recenter shifts active cells in exact texel steps without smearing/losing pressure
  field.recenter(10.35, 7.25);
  const shiftedCenter = field.sampleWorld(10.0, 7.0);
  assert.ok(
    Math.abs(shiftedCenter.pressure - center.pressure) < 1e-6,
    `World-snapped shift must preserve exact pressure at (10.0, 7.0): ${shiftedCenter.pressure} vs ${center.pressure}`
  );

  // 5. Release: grass springs back gently over ~0.54 s and settles cleanly back to exact 0 & byte 127
  for (let i = 0; i < 36; i++) {
    field.step(10.35, 7.25, [], 0.016);
  }
  const midRelease = field.sampleWorld(10.0, 7.0);
  assert.ok(midRelease.pressure < 0.08, `After ~0.57s release pressure should drop below 0.08, got ${midRelease.pressure}`);

  for (let i = 0; i < 90; i++) {
    field.step(10.35, 7.25, [], 0.02);
  }
  assert.equal(field.activeCellCount, 0, 'All cells must settle cleanly back to inactive zero');
  const settled = field.sampleWorld(10.0, 7.0);
  assert.equal(settled.pressure, 0);
  assert.equal(settled.dx, 0);
  assert.equal(settled.dz, 0);
  for (let i = 0; i < field.rgba.length; i += 4) {
    assert.equal(field.rgba[i], 0);
    assert.equal(field.rgba[i + 1], 127);
    assert.equal(field.rgba[i + 2], 127);
    assert.equal(field.rgba[i + 3], 0);
  }
});

test('buildCourtyardLawnContactPads reflects rabbit poses, elevated squirrels/birds, peacock train, and walking Odysseus', () => {
  const rabbits = createCourtyardRabbits(2);
  rabbits[0].state = 'loaf-rest';
  rabbits[1].state = 'stand-alert';

  const squirrels = createCourtyardSquirrels(2);
  squirrels[0].y = 0;
  squirrels[1].y = 2.4; // High up in oak branch — must NOT press ground lawn!

  const birds = createCourtyardSongbirds(2);
  birds[0].y = 0;
  birds[0].isInsideCathedral = false;
  birds[1].y = 5.0; // Flying — must NOT press ground lawn!

  const peacock = createInitialPeacockState();
  peacock.x = 0;
  peacock.y = 0;
  peacock.z = 12.2;
  peacock.state = 'walk';

  const pads = buildCourtyardLawnContactPads({
    rabbits,
    squirrels,
    peacock,
    songbirds: birds,
    odysseus: {
      x: 8.5,
      y: 0,
      z: 7.5,
      yawRad: 0.4,
      isMoving: true,
      isSeated: false,
      walkPhaseSec: 1.2,
    },
  });

  // 1 loafing pad + 2 stand-alert hind paws + 1 grounded squirrel + 3 peacock (2 feet + train) + 1 grounded robin + 2 boots = 10 pads
  assert.equal(pads.length, 10, `Expected exactly 10 grounded contact pads, got ${pads.length}`);
  assert.ok(pads.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z) && p.rx > 0 && p.rz > 0));

  // Seated Odysseus emits zero boot prints
  const seatedPads = buildCourtyardLawnContactPads({
    odysseus: {
      x: 8.5,
      y: 0,
      z: 7.5,
      yawRad: 0,
      isMoving: false,
      isSeated: true,
      walkPhaseSec: 0,
    },
  });
  assert.equal(seatedPads.length, 0);
});

test('Graphics quality configs scale cleanly across Ultra/High/Balanced/Lite and courtyard assembly swaps ground textures safely', () => {
  const ultra = getAbbeyLawnQualityConfig('ultra');
  const high = getAbbeyLawnQualityConfig('high');
  const balanced = getAbbeyLawnQualityConfig('balanced');
  const lite = getAbbeyLawnQualityConfig('lite');

  assert.equal(ultra.enable3DBlades, true);
  assert.equal(high.enable3DBlades, true);
  assert.equal(balanced.enable3DBlades, true);
  assert.equal(lite.enable3DBlades, false);
  assert.equal(lite.groundAlbedoCap, 512);
  assert.equal(lite.groundDetailCap, 0);
  assert.ok(ultra.tiers[0].spacingM < high.tiers[0].spacingM);
  assert.ok(high.tiers[0].spacingM < balanced.tiers[0].spacingM);
  assert.ok(ultra.contactGridSize > high.contactGridSize);
  assert.ok(high.contactGridSize > balanced.contactGridSize);

  const sharedMat = new THREE.MeshStandardMaterial();
  const assembly = createGreatHallCourtyardStageAssembly(
    {
      pierStoneMat: sharedMat,
      trimStoneMat: sharedMat,
      flagstoneMat: sharedMat,
      englishOakMat: sharedMat,
      englishOakTrimMat: sharedMat,
      forgedIronMat: sharedMat,
      antiqueBrassMat: sharedMat,
    },
    { lowPoly: false, isMobile: false, maxAnisotropy: 4 }
  );
  const dummyTex = new THREE.DataTexture(new Uint8Array([90, 120, 50, 255]), 1, 1);
  assembly.applyAbbeyLawnGroundTextures({
    map: dummyTex,
    normalMap: null,
    ormMap: null,
    contactFieldTexture: null,
    contactFieldRect: new THREE.Vector4(0, 0, 1, 1),
  });
  assembly.applyAbbeyLawnGroundTextures(null);
  assembly.setProceduralInteriorLawnVisible(false);
  assembly.disposeProceduralInteriorLawn();
  assembly.dispose();
  dummyTex.dispose();
  sharedMat.dispose();
});

test('Abbey Valley 3D meadow lawn mask excludes roads, cottage, brook, bridge & props while scattering sloped tufts across valley meadows', () => {
  // Open grassy meadows (cottage brookside lawn, south meadow, roadside pasture) MUST accept grass
  assert.equal(isPointOnAbbeyValleyMeadowLawn(-14.5, 68.5, 0.2), true, 'Brook Cottage brookside garden lawn must receive 3D grass');
  assert.equal(isPointOnAbbeyValleyMeadowLawn(-6.0, 58.0, 0.2), true, 'West pasture meadow must receive 3D grass');
  assert.equal(isPointOnAbbeyValleyMeadowLawn(15.0, 96.0, 0.2), true, 'South-East meadow overlooking valley must receive 3D grass');

  // Gravel lane, brook channel, Brook Cottage interior, Stone Bridge, well, and fingerpost MUST stay grass-free
  assert.equal(isPointOnAbbeyValleyMeadowLawn(0.0, 46.0, 0.1), false, 'South Gravel Lane must stay grass-free');
  assert.equal(isPointOnAbbeyValleyMeadowLawn(-20.5, 62.0, 0.1), false, 'Brook Cottage interior must stay grass-free');
  assert.equal(isPointOnAbbeyValleyMeadowLawn(-15.55, 64.55, 0.1), false, 'Cottage Stone Well must stay grass-free');
  assert.equal(isPointOnAbbeyValleyMeadowLawn(-2.35, 44.65, 0.1), false, 'Fork Fingerpost plinth must stay grass-free');

  const valleyPatches = scatterAbbeyValleyMeadowLawnPatches(0.75, 0.35, 1827);
  assert.ok(valleyPatches.length > 500, `Expected lush valley meadow grass scatter (>500 patches, got ${valleyPatches.length})`);
  for (const p of valleyPatches) {
    assert.equal(isPointOnAbbeyValleyMeadowLawn(p.x, p.z, 0.35), true);
    assert.ok(typeof p.y === 'number' && Number.isFinite(p.y));
    assert.ok(typeof p.nx === 'number' && typeof p.ny === 'number' && typeof p.nz === 'number');
    const nLen = Math.hypot(p.nx!, p.ny!, p.nz!);
    assert.ok(Math.abs(nLen - 1) < 1e-4 && p.ny! > 0.7, 'Valley grass patch terrain normal must be unit upward vector');
  }
});

