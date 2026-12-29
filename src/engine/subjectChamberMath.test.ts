import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  TOTK_JOG_MPS,
  TOTK_SPRINT_MPS,
} from './greatHallMath';
import {
  CHAMBER_CARD_ARC_CENTER_Z,
  CHAMBER_CARD_ARC_RADIUS_M,
  CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M,
  CHAMBER_ODYSSEUS_ROBE_CLEARANCE_M,
  CHAMBER_RETURN_ARCH_Z,
  CHAMBER_SIGIL_X,
  CHAMBER_SIGIL_Z,
  CHAMBER_SPAWN_Z,
  CHAMBER_VAULT_CENTER_Z,
  CHAMBER_WALKABLE_RADIUS_M,
  IN_WORLD_3D_DIVE_DURATION_SEC,
  IN_WORLD_3D_RETURN_DURATION_SEC,
  applyChamberLookDelta,
  applyChamberScrollThrust,
  applyChamberStickMove,
  buildChamberCardArcLayout,
  computeChamberCardPerspectiveScale,
  computeCloseCardUpwardGaze,
  computeGlimmerScreenWidthFraction,
  createSubjectChamberNavigationState,
  didCrossPortalDoorway,
  getSubjectPerimeterMonumentObstacles,
  getSubjectVaultPierObstacles,
  resolveChamberObstacleCollisions,
  sampleInWorld3DDiveTimeline,
  sampleInWorld3DReturnTimeline,
  setChamberCardInteractionLock,
  setChamberCursorSteer,
  stepSubjectChamberState,
} from './subjectChamberMath';
import { OBSERVATORY_VAULT_CENTER_Z_M } from './subjectChamberGraphicsMath';

test('Subject Chamber places card shrine ~19.2m ahead at ~1/10th screen size', () => {
  const st = createSubjectChamberNavigationState();
  const res = stepSubjectChamberState(st, 0.016);

  assert.equal(st.conjureState, 'glimmer');
  assert.ok(
    res.distanceToCardShrineM >= 18.5 && res.distanceToCardShrineM <= 21.0,
    `expected card shrine 18.5-21.0m ahead, got ${res.distanceToCardShrineM}`
  );

  const camDist = res.camera.camZ - (CHAMBER_CARD_ARC_CENTER_Z - CHAMBER_CARD_ARC_RADIUS_M);
  const screenWidthFrac = computeGlimmerScreenWidthFraction(camDist, 53, 1440 / 900);
  assert.ok(
    screenWidthFrac >= 0.085 && screenWidthFrac <= 0.12,
    `expected distant glimmer to occupy ~1/10th of screen (8.5%-12%), got ${(screenWidthFrac * 100).toFixed(1)}%`
  );
});

test('Brisk jog forward onto the Central Floor Sigil triggers Odysseus staff-wave card conjuring', () => {
  assert.equal(CHAMBER_SIGIL_X, 0, 'Central Floor Sigil must stay centered at arena X = 0');
  assert.equal(CHAMBER_SIGIL_Z, 0, 'Central Floor Sigil must stay centered at arena Z = 0 inside concentric brass rings');
  const st = createSubjectChamberNavigationState();
  let triggered = false;
  let peakStaffRaise = 0;

  for (let i = 0; i < 120; i++) {
    if (i % 7 === 0 && st.wizardZ > CHAMBER_SIGIL_Z) {
      applyChamberScrollThrust(st, 1.6);
    }
    const res = stepSubjectChamberState(st, 0.05);
    if (res.justTriggeredConjure) triggered = true;
    if (res.staffRaise01 > peakStaffRaise) peakStaffRaise = res.staffRaise01;
  }

  assert.equal(triggered, true, 'stepping onto Central Floor Sigil should trigger conjuring');
  assert.ok(peakStaffRaise > 0.75, `Odysseus should wave his sun-staff high during conjuring, got ${peakStaffRaise}`);
  assert.equal(st.conjureState, 'conjured', 'conjuring should complete cleanly into conjured state');
});

test('Brisk Tears of the Kingdom jog (4.4 m/s) and Sprint Boost (7.2 m/s) emit alternating stone footsteps', () => {
  const st = createSubjectChamberNavigationState();
  applyChamberScrollThrust(st, 3.0);

  const steps: Array<'left' | 'right'> = [];
  let peakJog = 0;
  for (let i = 0; i < 45; i++) {
    const prevX = st.wizardX;
    const prevZ = st.wizardZ;
    const res = stepSubjectChamberState(st, 0.05);
    const instSpeed = Math.hypot(st.wizardX - prevX, st.wizardZ - prevZ) / 0.05;
    if (instSpeed > peakJog) peakJog = instSpeed;
    assert.ok(
      instSpeed <= TOTK_JOG_MPS + 1e-3,
      `jog speed ${instSpeed} exceeded TOTK_JOG_MPS ${TOTK_JOG_MPS}`
    );
    if (res.footstepSide) steps.push(res.footstepSide);
  }

  assert.ok(peakJog > 3.2, `Expected brisk jog speed > 3.2 m/s, got ${peakJog}`);
  assert.ok(steps.length >= 4, 'jogging should emit multiple stone footsteps');
  for (let i = 1; i < steps.length; i++) {
    assert.notEqual(steps[i], steps[i - 1], 'stone footsteps must alternate left and right');
  }

  // Rapid consecutive scroll rolls / Shift sprint boost
  let peakSprint = 0;
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0) applyChamberScrollThrust(st, 2.4, { sprintHeld: true });
    const prevX = st.wizardX;
    const prevZ = st.wizardZ;
    stepSubjectChamberState(st, 0.04);
    const instSpeed = Math.hypot(st.wizardX - prevX, st.wizardZ - prevZ) / 0.04;
    if (instSpeed > peakSprint) peakSprint = instSpeed;
    assert.ok(instSpeed <= TOTK_SPRINT_MPS + 1e-3);
  }
  assert.ok(peakSprint > TOTK_JOG_MPS + 0.8, `Expected sprint speed > ${TOTK_JOG_MPS + 0.8}, got ${peakSprint}`);
});

test('Unbounded 360° orbit, decoupled idle body facing, full sky-dome vertical pitch, and close-card hover turn-lock work seamlessly', () => {
  const st = createSubjectChamberNavigationState({ initiallyConjured: true });

  // 1. Orbit 180° around idle Odysseus -> wizardBodyYaw remains 0 while camera orbits in front of him
  applyChamberLookDelta(st, Math.PI, 0);
  for (let i = 0; i < 35; i++) {
    stepSubjectChamberState(st, 0.04);
  }
  assert.ok(st.headingYaw > 3.05);
  assert.equal(st.wizardBodyYaw, 0, 'Idle 3D Odysseus keeps independent facing during 360° camera orbit');

  // 2. Pitch steeply up (+72°) into the 3D biome sky dome and down (-58°) onto floor flagstones
  applyChamberLookDelta(st, 0, CAMERA_MAX_PITCH_RAD);
  let upRes = stepSubjectChamberState(st, 0.04);
  for (let i = 0; i < 30; i++) {
    upRes = stepSubjectChamberState(st, 0.04);
  }
  assert.ok(upRes.camera.camY >= 0.36, 'Sky-dome upward look stays floor-safe');
  assert.ok(upRes.camera.lookY > 14.0, 'Sky-dome upward look aims overhead into the 3D hemispherical dome');

  applyChamberLookDelta(st, 0, CAMERA_MIN_PITCH_RAD - CAMERA_MAX_PITCH_RAD);
  let downRes = stepSubjectChamberState(st, 0.04);
  for (let i = 0; i < 30; i++) {
    downRes = stepSubjectChamberState(st, 0.04);
  }
  assert.ok(downRes.camera.camY > 4.1, 'Downward floor look orbits smoothly overhead');

  // 3. Continuous 360° cursor steering + close-card hover pause
  setChamberCursorSteer(st, -0.85, 0);
  for (let i = 0; i < 120; i++) {
    stepSubjectChamberState(st, 0.05);
  }
  assert.ok(
    st.headingYaw > Math.PI * 2,
    `cursor should turn continuously past full 360° (2π = 6.283), got ${st.headingYaw}`
  );

  setChamberCardInteractionLock(st, true);
  const lockedHeading = st.headingYaw;
  for (let i = 0; i < 20; i++) {
    stepSubjectChamberState(st, 0.05);
  }
  assert.ok(
    Math.abs(st.headingYaw - lockedHeading) < 1e-4,
    'hovering a close card must pause cursor room-turning so pointer drag spins the 3D card'
  );
});

test('Odysseus walks freely around and behind the freestanding Return Portal without accidental exit, and exits only through the doorway opening', () => {
  assert.equal(CHAMBER_WALKABLE_RADIUS_M, 34.8);
  assert.equal(didCrossPortalDoorway(3.8, 7.6, 3.8, 17.5), false);
  assert.equal(didCrossPortalDoorway(0.2, 12.6, 0.2, 13.6), true);
  assert.equal(didCrossPortalDoorway(-0.3, 14.5, -0.3, 12.6), true);

  // 1. Walk around the right side of the freestanding portal (`x > +3.4m`) deep into `z > +18.2m` behind the portal!
  const exploreSt = createSubjectChamberNavigationState();
  for (let i = 0; i < 40; i++) {
    applyChamberStickMove(exploreSt, 1.0, 0, 0.05, false);
    stepSubjectChamberState(exploreSt, 0.05);
  }
  assert.ok(exploreSt.wizardX > 3.4, `expected Odysseus to sidestep past portal jamb, got x=${exploreSt.wizardX}`);

  for (let i = 0; i < 85; i++) {
    applyChamberStickMove(exploreSt, 0, -1.0, 0.05, true);
    stepSubjectChamberState(exploreSt, 0.05);
  }
  assert.ok(
    exploreSt.wizardZ > CHAMBER_RETURN_ARCH_Z + 5.0,
    `expected Odysseus to explore >5m behind the freestanding portal (z>${CHAMBER_RETURN_ARCH_Z + 5}), got z=${exploreSt.wizardZ}`
  );
  assert.equal(
    exploreSt.shouldExitToHall,
    false,
    'exploring behind the freestanding Return Portal must NOT trigger exit to Great Hall'
  );

  // 2. Walk straight backward through the open doorway (`x = 0`, crossing `z = +13.2m`) -> triggers exit!
  const exitSt = createSubjectChamberNavigationState();
  assert.equal(exitSt.wizardZ, CHAMBER_SPAWN_Z);
  for (let i = 0; i < 65; i++) {
    if (i % 5 === 0) applyChamberScrollThrust(exitSt, -1.8);
    stepSubjectChamberState(exitSt, 0.05);
  }
  assert.ok(exitSt.wizardZ >= CHAMBER_RETURN_ARCH_Z);
  assert.equal(exitSt.shouldExitToHall, true);
});

test('Odysseus walks between, around, and deep behind the conjured 3D Subtopic monolith card arc', () => {
  const nodes = buildChamberCardArcLayout(8);
  const centerZ = CHAMBER_CARD_ARC_CENTER_Z - CHAMBER_CARD_ARC_RADIUS_M; // -11.6m
  const st = createSubjectChamberNavigationState({ initiallyConjured: true });

  // Center of the wide gap between cards 3 and 4 so Odysseus walks cleanly between their plinths into z < -16m
  const gapX = (nodes[3].worldX + nodes[4].worldX) * 0.5;
  st.wizardX = gapX;
  st.targetWizardX = gapX;

  for (let i = 0; i < 80; i++) {
    applyChamberStickMove(st, 0, 1.0, 0.05, true);
    stepSubjectChamberState(st, 0.05, { cardNodes: nodes });
  }

  assert.ok(
    st.wizardZ < centerZ - 4.5,
    `expected Odysseus to walk >4.5m behind the 3D Subtopic card arc (${centerZ}), got z=${st.wizardZ}`
  );
});

test('Single-stage in-world 3D Odysseus <-> Odie volumetric transformation guarantees STRICT ZERO POP-BACK and smooth 3D card flight', () => {
  assert.equal(IN_WORLD_3D_DIVE_DURATION_SEC, 2.95);
  assert.equal(IN_WORLD_3D_RETURN_DURATION_SEC, 2.85);

  const arc = buildChamberCardArcLayout(5);
  const targetCard = arc[3];
  const st = createSubjectChamberNavigationState({ initiallyConjured: true });
  const baseStep = stepSubjectChamberState(st, 0.016);

  const s0 = sampleInWorld3DDiveTimeline(
    0,
    {
      wizardX: st.wizardX,
      wizardZ: st.wizardZ,
      wizardBodyYaw: st.wizardBodyYaw,
      startCamera: baseStep.camera,
    },
    targetCard
  );
  assert.equal(s0.wizardVisible, true);
  assert.equal(s0.wizardDissolve01, 0);
  assert.equal(s0.odieVisible, false);

  const sMid = sampleInWorld3DDiveTimeline(
    0.35,
    {
      wizardX: st.wizardX,
      wizardZ: st.wizardZ,
      wizardBodyYaw: st.wizardBodyYaw,
      startCamera: baseStep.camera,
    },
    targetCard
  );
  assert.equal(sMid.vortexActive, true, '3D helical ribbon vortex is active mid-morph');
  assert.ok(sMid.vortexIntensity01 > 0.85);
  assert.equal(sMid.odieVisible, true, '3D Odie materializes inside the vortex before Odysseus finishes dissolving');

  // STRICT ZERO POP-BACK INVARIANT across every frame from t01 = 0.47 through 1.00!
  for (let i = 47; i <= 100; i++) {
    const sample = sampleInWorld3DDiveTimeline(
      i / 100,
      {
        wizardX: st.wizardX,
        wizardZ: st.wizardZ,
        wizardBodyYaw: st.wizardBodyYaw,
        startCamera: baseStep.camera,
      },
      targetCard
    );
    assert.equal(
      sample.wizardVisible,
      false,
      `Odysseus must NEVER pop back up once dissolved into Odie (failed at t01=${i / 100})`
    );
    assert.equal(sample.wizardDissolve01, 1);
    assert.equal(sample.odieVisible, true);
  }

  const sEnd = sampleInWorld3DDiveTimeline(
    1,
    {
      wizardX: st.wizardX,
      wizardZ: st.wizardZ,
      wizardBodyYaw: st.wizardBodyYaw,
      startCamera: baseStep.camera,
    },
    targetCard
  );
  assert.ok(Math.abs(sEnd.odiePos.x - targetCard.worldX) < 1e-4, '3D Odie arrives directly at target card X');
  assert.ok(Math.abs(sEnd.odiePos.y - targetCard.worldY) < 1e-4, '3D Odie arrives directly at target card Y');
  assert.ok(Math.abs(sEnd.odiePos.z - targetCard.worldZ) < 1e-4, '3D Odie arrives directly at target card Z');
  assert.equal(sEnd.portalVeilAlpha, 1);

  const r0 = sampleInWorld3DReturnTimeline(0, targetCard, {
    wizardX: st.wizardX,
    wizardZ: st.wizardZ,
    wizardBodyYaw: st.wizardBodyYaw,
    endCamera: baseStep.camera,
  });
  assert.equal(r0.odieVisible, true);
  assert.equal(r0.wizardVisible, false);

  const rSoar = sampleInWorld3DReturnTimeline(0.45, targetCard, {
    wizardX: st.wizardX,
    wizardZ: st.wizardZ,
    wizardBodyYaw: st.wizardBodyYaw,
    endCamera: baseStep.camera,
  });
  assert.equal(rSoar.odieVisible, true, '3D Odie stays fully visible across the extended return swoop');
  assert.equal(rSoar.odieDissolve01, 0, '3D Odie has not begun dissolving before t=0.46');
  assert.equal(rSoar.wizardVisible, false, 'Odysseus does not materialize prematurely during Odie return flight');
  assert.ok(rSoar.odieFlapAmp01 >= 0.95, 'Odie maintains full flapping wingbeats during return swoop');

  const rVortex = sampleInWorld3DReturnTimeline(0.55, targetCard, {
    wizardX: st.wizardX,
    wizardZ: st.wizardZ,
    wizardBodyYaw: st.wizardBodyYaw,
    endCamera: baseStep.camera,
  });
  assert.equal(rVortex.vortexActive, true);
  assert.equal(rVortex.wizardVisible, true);
  assert.ok(rVortex.wizardDissolve01 > 0.1 && rVortex.wizardDissolve01 < 0.9);

  const rEnd = sampleInWorld3DReturnTimeline(1, targetCard, {
    wizardX: st.wizardX,
    wizardZ: st.wizardZ,
    wizardBodyYaw: st.wizardBodyYaw,
    endCamera: baseStep.camera,
  });
  assert.equal(rEnd.odieVisible, false, '3D Odie has completely transformed back into 3D Odysseus');
  assert.equal(rEnd.wizardVisible, true);
  assert.equal(rEnd.wizardDissolve01, 0);
  assert.equal(rEnd.portalVeilAlpha, 0);
});

test('Elevated downward-tilted 3D Subtopic monolith arc, close-range upward gaze assist, and tilted-normal Odie dive align cleanly', () => {
  const arc = buildChamberCardArcLayout(7);
  assert.equal(arc.length, 7);
  assert.ok(arc[0].worldX < -6.5, 'leftmost card should sweep wide to the left');
  assert.ok(arc[6].worldX > 6.5, 'rightmost card should sweep wide to the right');
  assert.ok(arc[3].worldZ < arc[0].worldZ, 'center card should curve deeper along the 3D arc');

  for (let i = 0; i < arc.length; i++) {
    assert.ok(
      arc[i].worldY >= 3.50,
      `card ${i} center Y (${arc[i].worldY}) must sit >= 3.50m so the 2.54m monolith bottom (>= 2.23m) floats cleanly above Odysseus's hat & Sun-Staff`
    );
    assert.ok(
      arc[i].cantRotXDeg > 10 && arc[i].cantRotXDeg < 15,
      `card ${i} must tilt subtly downward toward Odysseus (+11.5° local X cant), got ${arc[i].cantRotXDeg}`
    );
    if (i > 0) {
      const gapM = Math.hypot(arc[i].worldX - arc[i - 1].worldX, arc[i].worldZ - arc[i - 1].worldZ);
      assert.ok(gapM > 3.2, `adjacent enlarged 1.96m cards must maintain walkable >3.2m center spacing, got ${gapM}`);
    }
  }

  // Close-range upward gaze assist: standing ~3.4m in front of card 3 looking toward it tilts Odysseus's head & gaze upward
  const centerCard = arc[3];
  const centerFaceNx = Math.sin(centerCard.facingYawRad);
  const centerFaceNz = Math.cos(centerCard.facingYawRad);
  const closeGaze = computeCloseCardUpwardGaze(
    centerCard.worldX + centerFaceNx * 3.4,
    centerCard.worldZ + centerFaceNz * 3.4,
    centerCard.facingYawRad,
    'conjured',
    arc
  );
  assert.ok(
    closeGaze.headUpPitchRad > 0.14,
    `expected Odysseus to tilt his head upward (>0.14 rad) when standing 3.4m in front of elevated card, got ${closeGaze.headUpPitchRad}`
  );
  assert.ok(
    closeGaze.cameraUpAssistRad > 0.09,
    `expected gentle camera upward gaze assist (>0.09 rad) up close, got ${closeGaze.cameraUpAssistRad}`
  );
  const farGaze = computeCloseCardUpwardGaze(0, CHAMBER_SPAWN_Z, 0, 'conjured', arc);
  assert.equal(farGaze.headUpPitchRad, 0, 'no upward gaze override when far from card arc');
  const glimmerGaze = computeCloseCardUpwardGaze(
    centerCard.worldX + centerFaceNx * 3.4,
    centerCard.worldZ + centerFaceNz * 3.4,
    centerCard.facingYawRad,
    'glimmer',
    arc
  );
  assert.equal(glimmerGaze.headUpPitchRad, 0, 'no upward gaze override before cards are conjured');

  // Verify Odie's dive when Odysseus stands close (~3.2m) in front of card 0
  const target = arc[0];
  const faceNx = Math.sin(target.facingYawRad);
  const faceNz = Math.cos(target.facingYawRad);
  const closeSt = createSubjectChamberNavigationState({ initiallyConjured: true });
  closeSt.wizardX = target.worldX + faceNx * 3.2;
  closeSt.wizardZ = target.worldZ + faceNz * 3.2;
  closeSt.targetWizardX = closeSt.wizardX;
  closeSt.targetWizardZ = closeSt.wizardZ;
  closeSt.wizardBodyYaw = target.facingYawRad + Math.PI;
  const closeCam = stepSubjectChamberState(closeSt, 0.016, { cardNodes: arc }).camera;

  const preHit = sampleInWorld3DDiveTimeline(
    0.94,
    {
      wizardX: closeSt.wizardX,
      wizardZ: closeSt.wizardZ,
      wizardBodyYaw: closeSt.wizardBodyYaw,
      startCamera: closeCam,
    },
    target
  );
  const hit = sampleInWorld3DDiveTimeline(
    1.0,
    {
      wizardX: closeSt.wizardX,
      wizardZ: closeSt.wizardZ,
      wizardBodyYaw: closeSt.wizardBodyYaw,
      startCamera: closeCam,
    },
    target
  );
  assert.ok(preHit.odiePos.y > 3.25, `Odie should swoop upward to the elevated card center height, got y=${preHit.odiePos.y}`);
  const vx = hit.odiePos.x - preHit.odiePos.x;
  const vy = hit.odiePos.y - preHit.odiePos.y;
  const vz = hit.odiePos.z - preHit.odiePos.z;
  const vLen = Math.hypot(vx, vy, vz);
  assert.ok(vLen > 1e-4);

  // Inward normal of the +11.5° downward-tilted front face points inward and upward:
  // (-faceNx * cosTilt, +sinTilt, -faceNz * cosTilt)
  const tiltRad = (target.cantRotXDeg * Math.PI) / 180;
  const inwardNx = -faceNx * Math.cos(tiltRad);
  const inwardNy = Math.sin(tiltRad);
  const inwardNz = -faceNz * Math.cos(tiltRad);
  const normalAlignmentDot = (vx * inwardNx + vy * inwardNy + vz * inwardNz) / vLen;
  assert.ok(
    normalAlignmentDot > 0.90,
    `Odie should dive squarely perpendicular into the downward-tilted card face (dot > 0.90), got ${normalAlignmentDot}`
  );

  const farScale = computeChamberCardPerspectiveScale(22.5);
  const closeScale = computeChamberCardPerspectiveScale(4.6);
  assert.ok(farScale < 0.30);
  assert.ok(closeScale > 0.90);
});

test('Redrawn subject room walkable boundaries prevent robe clipping into Biology basins, Big History ziggurats, vault piers, and sculpted card lecterns while keeping terrace open', () => {
  const subjects = ['biology', 'bighistory', 'physics', 'computer_engineering'];

  for (const subjectId of subjects) {
    const monuments = getSubjectPerimeterMonumentObstacles(subjectId);
    assert.equal(monuments.length, 4, `${subjectId} must define all 4 curated bay-centered perimeter monument obstacles`);

    for (const m of monuments) {
      // Every monument footprint must sit cleanly outside the 23.45m inlaid brass floor ring
      const innerEdgeFromOrigin = Math.hypot(m.worldX, m.worldZ) - m.footprintRadiusM;
      assert.ok(
        innerEdgeFromOrigin > 23.5,
        `${subjectId} monument at (${m.worldX.toFixed(2)}, ${m.worldZ.toFixed(2)}) overlaps 23.45m brass ring (innerEdge=${innerEdgeFromOrigin.toFixed(2)}m)`
      );

      if (subjectId === 'biology') {
        assert.ok(
          m.collisionRadiusM >= 2.72 * m.scale + CHAMBER_ODYSSEUS_ROBE_CLEARANCE_M - 1e-6,
          'Biology conservatory basin must enforce full stone-rim + robe clearance'
        );
      }
      if (subjectId === 'bighistory') {
        assert.ok(
          m.collisionRadiusM >= 3.05 * m.scale + CHAMBER_ODYSSEUS_ROBE_CLEARANCE_M - 1e-6,
          'Big History stepped ziggurat must enforce full corner + robe clearance'
        );
      }

      // Pushing directly into the monument center pushes Odysseus strictly outside collisionRadiusM
      const pushed = resolveChamberObstacleCollisions(m.worldX + 0.05, m.worldZ - 0.05, undefined, subjectId);
      const dist = Math.hypot(pushed.x - m.worldX, pushed.z - m.worldZ);
      assert.ok(
        dist >= m.collisionRadiusM - 1e-3,
        `${subjectId} monument collision failed: dist=${dist.toFixed(3)} < ${m.collisionRadiusM.toFixed(3)}`
      );
    }
  }

  // Simulate walking straight toward a Biology DNA conservatory monument in stepSubjectChamberState
  const bioMonuments = getSubjectPerimeterMonumentObstacles('biology');
  const frontLeftBio = bioMonuments[1]!; // -45 deg monument
  const st = createSubjectChamberNavigationState({ initiallyConjured: true });
  const dirAngle = Math.atan2(-frontLeftBio.worldX, -frontLeftBio.worldZ);
  st.headingYaw = dirAngle;
  st.targetHeadingYaw = dirAngle;
  st.wizardBodyYaw = dirAngle;

  for (let i = 0; i < 160; i++) {
    applyChamberStickMove(st, 0, 1.0, 0.05, true);
    stepSubjectChamberState(st, 0.05, { subjectId: 'biology' });
    const d = Math.hypot(st.wizardX - frontLeftBio.worldX, st.wizardZ - frontLeftBio.worldZ);
    assert.ok(
      d >= frontLeftBio.collisionRadiusM - 1e-3,
      `Odysseus clipped inside Biology monument at step ${i}: d=${d.toFixed(3)} < ${frontLeftBio.collisionRadiusM.toFixed(3)}`
    );
  }

  // Vault piers MUST align 1-to-1 with 3D rendering center (`OBSERVATORY_VAULT_CENTER_Z_M = -0.8`)
  // and enforce BOTH outer terrace clamp AND pier collision exclusion simultaneously!
  assert.equal(
    CHAMBER_VAULT_CENTER_Z,
    OBSERVATORY_VAULT_CENTER_Z_M,
    'Vault pier colliders must share exact Z center with 3D Observatory Vault rendering'
  );
  const piers = getSubjectVaultPierObstacles();
  assert.equal(piers.length, 8);
  for (const p of piers) {
    for (const [ox, oz] of [
      [0, 0],
      [0.4, 0.3],
      [-0.5, 0.2],
      [0.1, -0.6],
    ] as const) {
      const resolved = resolveChamberObstacleCollisions(p.worldX + ox, p.worldZ + oz, undefined, 'chemistry');
      const dPier = Math.hypot(resolved.x - p.worldX, resolved.z - p.worldZ);
      const dCenter = Math.hypot(resolved.x, resolved.z);
      assert.ok(
        dCenter <= CHAMBER_WALKABLE_RADIUS_M + 1e-4,
        `Walkable outer terrace clamp must hold (dCenter=${dCenter.toFixed(3)} > ${CHAMBER_WALKABLE_RADIUS_M})`
      );
      assert.ok(
        dPier >= p.collisionRadiusM - 1e-3,
        `Odysseus clipped into Observatory Vault Pier at (${p.worldX.toFixed(2)}, ${p.worldZ.toFixed(2)}): dPier=${dPier.toFixed(3)} < ${p.collisionRadiusM}`
      );
    }
  }

  // Sculpted 0.76m card lectern base collision (1.12m radius) prevents robe overlap EVEN in 'glimmer' state!
  const cards = buildChamberCardArcLayout(6);
  assert.equal(CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M, 1.12);
  for (const c of cards) {
    const resolved = resolveChamberObstacleCollisions(c.worldX + 0.04, c.worldZ + 0.08, cards, 'biology');
    const dc = Math.hypot(resolved.x - c.worldX, resolved.z - c.worldZ);
    assert.ok(dc >= CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M - 1e-3);
  }
  const glimmerSt = createSubjectChamberNavigationState({ initiallyConjured: false });
  assert.equal(glimmerSt.conjureState, 'glimmer');
  glimmerSt.wizardX = cards[2]!.worldX + 0.05;
  glimmerSt.wizardZ = cards[2]!.worldZ + 0.05;
  glimmerSt.targetWizardX = glimmerSt.wizardX;
  glimmerSt.targetWizardZ = glimmerSt.wizardZ;
  stepSubjectChamberState(glimmerSt, 0.016, { cardNodes: cards, subjectId: 'biology' });
  const glimmerCardDist = Math.hypot(glimmerSt.wizardX - cards[2]!.worldX, glimmerSt.wizardZ - cards[2]!.worldZ);
  assert.ok(
    glimmerCardDist >= CHAMBER_CARD_PLINTH_COLLISION_RADIUS_M - 1e-3,
    `Odysseus must collide with sculpted card lecterns even in glimmer state (dist=${glimmerCardDist.toFixed(3)})`
  );
});



