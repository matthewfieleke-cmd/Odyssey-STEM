import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OBSERVATORY_VAULT_OCULUS_RADIUS_M,
  OBSERVATORY_VAULT_PIER_RADIUS_M,
  OBSERVATORY_VAULT_SPRING_HEIGHT_M,
  OBSERVATORY_VAULT_ZENITH_HEIGHT_M,
  directionToEquirectUv,
  generateFractalLightningBolt,
  getObservatoryVaultRibAnglesDeg,
  projectSkyTangentOffsetToEquirectUv,
  sampleObservatoryVaultRibPoint,
  sampleSeamlessPanoramaPanels,
} from './subjectChamberGraphicsMath';

test('sampleSeamlessPanoramaPanels keeps 100% un-mirrored forward plateau and sums weights to 1 across 360 deg', () => {
  // Forward view (-Z, domeU = 0.5) must be 100% single un-mirrored panel centered at sourceU = 0.5
  const center = sampleSeamlessPanoramaPanels(0.5);
  assert.equal(center.forward.weight, 1);
  assert.equal(center.rear.weight, 0);
  assert.ok(Math.abs(center.forward.sourceU - 0.5) < 1e-9);

  // Source U increases monotonically left-to-right across the entire forward vista (zero mirror reversal!)
  const leftFwd = sampleSeamlessPanoramaPanels(0.36);
  const rightFwd = sampleSeamlessPanoramaPanels(0.64);
  assert.equal(leftFwd.forward.weight, 1);
  assert.equal(rightFwd.forward.weight, 1);
  assert.ok(leftFwd.forward.sourceU < center.forward.sourceU);
  assert.ok(center.forward.sourceU < rightFwd.forward.sourceU);

  // Rear view (+Z, domeU = 0.0 / 1.0) must also be 100% un-mirrored and continuous across the 0/1 wrap seam
  const rearA = sampleSeamlessPanoramaPanels(0.999);
  const rearB = sampleSeamlessPanoramaPanels(0.001);
  assert.equal(rearA.rear.weight, 1);
  assert.equal(rearB.rear.weight, 1);
  assert.ok(Math.abs(rearA.rear.sourceU - rearB.rear.sourceU) < 0.01);

  // Partition of unity everywhere around the sphere
  for (let i = 0; i <= 200; i++) {
    const s = sampleSeamlessPanoramaPanels(i / 200);
    assert.ok(Math.abs(s.forward.weight + s.rear.weight - 1) < 1e-9);
    assert.ok(s.forward.sourceU >= 0 && s.forward.sourceU <= 1);
    assert.ok(s.rear.sourceU >= 0 && s.rear.sourceU <= 1);
  }
});

test('projectSkyTangentOffsetToEquirectUv maps zenith and near-zenith points without NaN or polar collapse', () => {
  const zenith = directionToEquirectUv(0, 1, 0);
  assert.equal(zenith.v, 0);
  assert.equal(zenith.sinTheta, 0);

  const horizon = directionToEquirectUv(1, 0, 0);
  assert.ok(Math.abs(horizon.v - 0.5) < 1e-9);
  assert.ok(Math.abs(horizon.sinTheta - 1) < 1e-9);

  // Circle of 8 points on a tangent plane right around the zenith pole stays at constant angular radius!
  const radiusRad = 0.12;
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    const pt = projectSkyTangentOffsetToEquirectUv(
      0,
      0,
      Math.cos(a) * radiusRad,
      Math.sin(a) * radiusRad
    );
    assert.ok(Number.isFinite(pt.u) && Number.isFinite(pt.v));
    const expectedV = Math.atan(radiusRad) / Math.PI;
    assert.ok(Math.abs(pt.v - expectedV) < 1e-6);
  }
});

test('Observatory Vault ribs clear forward (-Z) and rear (+Z) portals and converge cleanly to zenith oculus', () => {
  const angles = getObservatoryVaultRibAnglesDeg();
  assert.equal(angles.length, 8);

  for (const deg of angles) {
    // Must maintain >= 22.5 deg angular clearance from both 0 deg (shrine centerline) and +/-180 deg (return portal)
    assert.ok(Math.abs(deg) >= 22.4);
    assert.ok(Math.abs(Math.abs(deg) - 180) >= 22.4);

    const base = sampleObservatoryVaultRibPoint(deg, 0);
    const mid = sampleObservatoryVaultRibPoint(deg, 0.5);
    const crown = sampleObservatoryVaultRibPoint(deg, 1);

    assert.ok(Math.abs(base.y - OBSERVATORY_VAULT_SPRING_HEIGHT_M) < 1e-6);
    assert.ok(Math.abs(crown.y - OBSERVATORY_VAULT_ZENITH_HEIGHT_M) < 1e-6);
    assert.ok(mid.y > base.y && mid.y < crown.y);

    const baseRad = Math.hypot(base.x, base.z + 0.8);
    const crownRad = Math.hypot(crown.x, crown.z + 0.8);
    assert.ok(Math.abs(baseRad - OBSERVATORY_VAULT_PIER_RADIUS_M) < 1e-6);
    assert.ok(Math.abs(crownRad - OBSERVATORY_VAULT_OCULUS_RADIUS_M) < 1e-6);
  }
});

test('generateFractalLightningBolt produces multi-generation branching segments deterministically', () => {
  const boltA = generateFractalLightningBolt(90210, 0.2, 0.08, 0.28, 0.42, 4);
  const boltB = generateFractalLightningBolt(90210, 0.2, 0.08, 0.28, 0.42, 4);
  assert.deepEqual(boltA, boltB);
  assert.ok(boltA.length >= 20, `expected rich multi-segment bolt, got ${boltA.length}`);
  assert.ok(boltA.some((s) => s.generation === 0));
  assert.ok(boltA.some((s) => s.generation >= 1));
});
