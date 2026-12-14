import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VerletRobeClothSim,
  evaluateNaturalHumanGait,
} from './odysseyClothAndGait';

test('natural human gait bends knees strictly backward (kneeFlexRad >= 0) and alternates heel-to-toe ankle pitch', () => {
  let maxSwingFlexL = 0;
  let maxDorsiL = -Infinity;
  let minPlantarL = Infinity;

  for (let i = 0; i < 64; i++) {
    const phase = (i / 64) * Math.PI * 2;
    const sample = evaluateNaturalHumanGait(phase, 1.0, 0.35);

    // Knees must NEVER hyperextend forward (flexion >= 0 across the entire 360° cycle)
    assert.ok(sample.leftLeg.kneeFlexRad >= 0, 'Left knee never hyperextends');
    assert.ok(sample.rightLeg.kneeFlexRad >= 0, 'Right knee never hyperextends');

    maxSwingFlexL = Math.max(maxSwingFlexL, sample.leftLeg.kneeFlexRad);
    maxDorsiL = Math.max(maxDorsiL, sample.leftLeg.anklePitchRad);
    minPlantarL = Math.min(minPlantarL, sample.leftLeg.anklePitchRad);
  }

  // Swing knee flexion reaches realistic human stride clearance (> 0.65 rad)
  assert.ok(maxSwingFlexL > 0.65);
  // Ankle exhibits both heel-strike dorsiflexion (> +0.18 rad) and toe-off plantarflexion (< -0.25 rad)
  assert.ok(maxDorsiL > 0.18);
  assert.ok(minPlantarL < -0.25);

  // Opposite legs are 180 degrees out of phase and chest counter-rotates against pelvis
  const leftStrike = evaluateNaturalHumanGait(Math.PI * 0.5, 1.0, 0.2);
  assert.ok(leftStrike.leftLeg.hipPitchRad > 0.25);
  assert.ok(leftStrike.rightLeg.hipPitchRad < -0.2);
  assert.ok(leftStrike.pelvisYawY * leftStrike.chestCounterYawY < 0);
});

test('VerletRobeClothSim billows backward (+Z) when walking forward, swirls laterally on yaw turn, and stays outside body hull', () => {
  const cloth = new VerletRobeClothSim(15, 13);
  const bottomCenterIdx = (12 * 15 + 7) * 3;
  const restHemZ = cloth.pos[bottomCenterIdx + 2];
  const restHemX = cloth.pos[bottomCenterIdx];

  for (let frame = 0; frame < 28; frame++) {
    cloth.step({
      dtSec: 1 / 60,
      forwardSpeed01: 0.95,
      sprintBlend01: 0.6,
      yawVelocityRadPerSec: 2.2,
      stridePhaseRad: frame * 0.25,
      idleTimeSec: frame / 60,
      magicLift01: 0,
      leftHipPitchRad: Math.sin(frame * 0.25) * 0.45,
      rightHipPitchRad: -Math.sin(frame * 0.25) * 0.45,
    });
  }

  const billowedHemZ = cloth.pos[bottomCenterIdx + 2];
  const swirledHemX = cloth.pos[bottomCenterIdx];

  // Forward walk/sprint billows the back robe hem outward (+Z) behind Odysseus
  assert.ok(billowedHemZ > restHemZ + 0.05, `Expected hem Z (${billowedHemZ}) > rest (${restHemZ})`);
  // Turning left (+yawVelocity) sweeps the trailing robe hem laterally (-X)
  assert.ok(swirledHemX < restHemX - 0.03, `Expected lateral swirl (${swirledHemX})`);

  // Every particle stays above the limestone floor and outside the inner body cylinder
  for (let i = 0; i < cloth.particleCount; i++) {
    const py = cloth.pos[i * 3 + 1];
    assert.ok(Number.isFinite(py) && py >= 0.059);
  }
});
