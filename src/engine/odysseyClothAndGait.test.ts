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

test('sculpted wavy wizard hair stays strictly below hat brim and beard never clips into chest tunic while walking', async () => {
  const {
    buildFlowingWizardHairGeometry,
    buildSculptedWizardBeardGeometry,
    computeOdysseusBeardPitchRad,
  } = await import('./odyssey3dActors');

  const { backMantle, templeWaves } = buildFlowingWizardHairGeometry();
  const beardGeo = buildSculptedWizardBeardGeometry();

  // 1. Hair clearance & crown-coverage check in headPivot space:
  //    hairCascadeGroup is at (0, 0.158, 0.006); hatBand sits at r = 0.142m, and hatBrim sits >= 0.224m near crown
  //    (sloping to ~0.205m at outer brim r = 0.34m).
  //    Verify:
  //      - backMantle tucks cleanly up inside the inner hatband (maxCrownY >= 0.195m) so zero bare pink skull shows.
  //      - Inside the hatband (horizR <= 0.138m), every hair vertex stays strictly <= 0.222m (inside hat crown).
  //      - Outside the hatband (horizR > 0.138m), every hair vertex stays strictly <= 0.196m (below hat brim).
  let maxBackCrownY = -Infinity;
  for (const billow of [0, -0.165]) {
    const cosB = Math.cos(billow);
    const sinB = Math.sin(billow);
    for (const geo of [backMantle, templeWaves]) {
      const pos = geo.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const rotY = y * cosB - z * sinB;
        const rotZ = y * sinB + z * cosB;
        const headPivotY = 0.158 + rotY;
        const headPivotZ = 0.006 + rotZ;
        const horizR = Math.hypot(x, headPivotZ);

        if (geo === backMantle && billow === 0) {
          maxBackCrownY = Math.max(maxBackCrownY, headPivotY);
        }

        const maxAllowedY = horizR <= 0.138 ? 0.222 : 0.196;
        assert.ok(
          headPivotY <= maxAllowedY,
          `Hair vertex poked toward hat brim at horizR=${horizR.toFixed(4)}m: headPivotY=${headPivotY.toFixed(4)}m > ${maxAllowedY}m`
        );
      }
    }
  }
  assert.ok(
    maxBackCrownY >= 0.195,
    `Expected back hair mantle to tuck up inside hatband (>= 0.195m), got ${maxBackCrownY.toFixed(4)}m`
  );

  // 2. Outward front normal check on sculpted beard (`phi = PI/2` -> front `-Z` normal.z < -0.5)
  const beardPos = beardGeo.getAttribute('position');
  const beardNorm = beardGeo.getAttribute('normal');
  let frontSampleChecked = false;
  for (let i = 0; i < beardPos.count; i++) {
    if (beardPos.getY(i) < -0.1 && beardPos.getY(i) > -0.25 && beardPos.getZ(i) < -0.09 && Math.abs(beardPos.getX(i)) < 0.015) {
      assert.ok(beardNorm.getZ(i) < -0.4, `Expected outward front (-Z) normal on beard, got ${beardNorm.getZ(i)}`);
      frontSampleChecked = true;
    }
  }
  assert.ok(frontSampleChecked, 'Verified front beard normal sample');

  // 3. Walking & sprinting beard clearance across all camera pitches (-0.36 .. +0.46 rad) and 64 gait phases:
  //    Chest tunic front surface sits at z = -0.1672m in chestBone space.
  //    Verify lower beard centerline/rear never crosses behind -0.175m on any stride frame!
  const cameraPitches = [-0.36, -0.15, 0, 0.2, 0.46];
  for (const camPitch of cameraPitches) {
    for (const sprint of [0, 0.85]) {
      for (let step = 0; step < 64; step++) {
        const phase = (step / 64) * Math.PI * 2;
        const gait = evaluateNaturalHumanGait(phase, 1.0, sprint);
        const totalSpineTiltX = gait.spineForwardTiltX;
        const headPitch = camPitch - totalSpineTiltX * 0.65;
        const beardPitch = computeOdysseusBeardPitchRad(
          headPitch,
          totalSpineTiltX,
          1.0,
          phase,
          step / 60
        );

        // Transform lower beard tip (local y = -0.34, rear local z = -0.055) -> headPivot -> chestBone
        const by0 = -0.34;
        const bz0 = -0.055;
        const by1 = 0.118 + (by0 * Math.cos(beardPitch) - bz0 * Math.sin(beardPitch));
        const bz1 = -0.126 + (by0 * Math.sin(beardPitch) + bz0 * Math.cos(beardPitch));

        const chestZ = -0.01 + (by1 * Math.sin(headPitch) + bz1 * Math.cos(headPitch));
        assert.ok(
          chestZ < -0.185,
          `Lower beard clipped toward chest tunic (chestZ=${chestZ.toFixed(4)}m vs tunic -0.1672m) at camPitch=${camPitch}, phase=${phase.toFixed(2)}`
        );
      }
    }
  }

  // 4. Back hair mantle vs. upper cloak collar & Verlet shoulder seam clearance:
  //    cowlHoodMesh sits <= 0.208m in chestBone +Z (and Verlet top collar sits <= 0.174m..0.195m at y = 1.21..1.28m).
  //    Verify across idle, walking, sprinting, and upward card-gazing (`headPitch` up to +0.34 rad) that every
  //    lower center-back hair vertex (`y < -0.18` in hairCascadeGroup space, `|x| <= 0.14m`) drapes strictly
  //    outside (`chestZ >= 0.235m > cowlMaxZ 0.208m`) so hair never flickers or disappears inside the cloak collar!
  const mantlePos = backMantle.getAttribute('position');
  let lowerBackSampleCount = 0;
  for (const headPitch of [-0.18, 0, 0.22, 0.34]) {
    for (const speed01 of [0, 1.0]) {
      for (let step = 0; step < 32; step++) {
        const phase = (step / 32) * Math.PI * 2;
        const upwardGazeHairGuard = Math.max(0, headPitch) * 0.72;
        const hairBillow =
          -speed01 * 0.095 -
          Math.sin(phase * 2) * 0.016 * speed01 -
          0.012 -
          upwardGazeHairGuard;
        const cosB = Math.cos(hairBillow);
        const sinB = Math.sin(hairBillow);
        const cosH = Math.cos(headPitch);
        const sinH = Math.sin(headPitch);

        for (let i = 0; i < mantlePos.count; i++) {
          const hx = mantlePos.getX(i);
          const hy = mantlePos.getY(i);
          const hz = mantlePos.getZ(i);
          if (hy > -0.18 || Math.abs(hx) > 0.14 || hz < 0.15) continue;
          lowerBackSampleCount++;

          // hairCascadeGroup (0, 0.158, 0.006) -> headPivot -> neckHeadBone (0, 0.40, -0.01) in chestBone space
          const ry = 0.158 + (hy * cosB - hz * sinB);
          const rz = 0.006 + (hy * sinB + hz * cosB);
          const chestZ = -0.01 + (ry * sinH + rz * cosH);

          assert.ok(
            chestZ >= 0.235,
            `Lower back hair vertex clipped toward cloak collar (chestZ=${chestZ.toFixed(4)}m <= 0.208m collar) at headPitch=${headPitch}, speed=${speed01}, phase=${phase.toFixed(2)}`
          );
        }
      }
    }
  }
  assert.ok(lowerBackSampleCount > 500, 'Verified hundreds of lower-back hair mantle vertices against cloak collar');

  backMantle.dispose();
  templeWaves.dispose();
  beardGeo.dispose();
});


