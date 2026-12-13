import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACT1_END,
  ACT2_END,
  ACT3_END,
  ACT4_END,
  FLIGHT_DURATION_MS,
  LAND_HANDOFF_T,
  LESSON_DIVE_DURATION_MS,
  LESSON_DIVE_HANDOFF_T,
  LESSON_DIVE_SWAP_T,
  ROUTE_SWAP_T,
  SCOUT_DURATION_MS,
  SCOUT_LAND_HANDOFF_T,
  SWOOP_DURATION_MS,
  SWOOP_LAND_HANDOFF_T,
  SWOOP_ROUTE_SWAP_T,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  VORTEX_STREAKS,
  perchAnchorPoint,
  projectMascotTern,
  sampleFlightFrame,
  sampleLessonDiveFlightFrame,
  sampleScoutFlightFrame,
  sampleSwoopFlightFrame,
  type RectBox,
} from './birdFlightMath';
import { computeWorldReveal } from './subjectRoomThemes';
import {
  getSpatialWarpState,
  isSpatialWarpActiveForVariant,
  resetSpatialWarpState,
  setSpatialWarpState,
} from './spatialWarpBridge';
import {
  HOVER_RESETTLE_DURATION_MS,
  ICON_RING_GEOMETRY,
  MAX_LIVELY_ACTION_MS,
  MAX_QUIET_ACTION_MS,
  MIN_LIVELY_ACTION_MS,
  MIN_QUIET_ACTION_MS,
  PERCH_RING_ANCHORS,
  PERCH_TURN_DURATION_MS,
  RING_HOP_DURATION_MS,
  WING_FLUTTER_DURATION_MS,
  createCuriosityState,
  sampleRingArcPoint,
  stepCuriosityState,
  triggerCuriousPerk,
  triggerHoverResettle,
  triggerPerchTurn,
  triggerRingHop,
  triggerWingFlutter,
} from './odieCuriosity';
import { projectNaturalisticTern } from './odieTernRig';

const VIEWPORT = { width: 430, height: 932 };
const FROM_PERCH: RectBox = { left: 195, top: 10, width: 40, height: 40 };
const TARGET_CARD: RectBox = { left: 220, top: 520, width: 190, height: 180 };
const TO_PERCH: RectBox = { left: 374, top: 12, width: 40, height: 40 };

test('flight timeline is prolonged to 5.4s and 5-phase boundaries are strictly monotonic', () => {
  assert.equal(FLIGHT_DURATION_MS, 5400);
  assert.ok(ACT1_END > 0 && ACT1_END < ACT2_END);
  assert.ok(ACT2_END < ROUTE_SWAP_T && ROUTE_SWAP_T < ACT3_END);
  assert.ok(ACT3_END < ACT4_END && ACT4_END < LAND_HANDOFF_T);
  assert.ok(LAND_HANDOFF_T < 1);
  // Prolonged emergence phase spans at least 1.0 second
  assert.ok((ACT4_END - ACT3_END) * FLIGHT_DURATION_MS >= 1000);
});

test('Phase 1 -> 2 boundary is continuous with zero bird position, scale, or wing jumps', () => {
  const eps = 1e-4;
  const before = sampleFlightFrame(ACT1_END - eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  const after = sampleFlightFrame(ACT1_END + eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);

  assert.ok(
    Math.hypot(after.birdPos.x - before.birdPos.x, after.birdPos.y - before.birdPos.y) < 2,
    'bird position continuous across Phase 1 -> 2'
  );
  assert.ok(
    Math.abs(after.birdScale - before.birdScale) < 2,
    'bird scale continuous across Phase 1 -> 2'
  );
  assert.ok(
    Math.abs(after.pose.yaw - before.pose.yaw) < 0.03 &&
      Math.abs(after.pose.pitch - before.pose.pitch) < 0.03 &&
      Math.abs(after.pose.roll - before.pose.roll) < 0.03 &&
      Math.abs(after.pose.flapAngle - before.pose.flapAngle) < 0.03,
    'pose & wingbeat continuous across Phase 1 -> 2'
  );
});

test('vortex, sunlit mist, banking, and peripheral shoulder wings evolve continuously across boundaries', () => {
  const eps = 1e-4;
  for (const boundary of [ACT1_END, ACT2_END, ACT3_END, ACT4_END]) {
    const before = sampleFlightFrame(boundary - eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    const after = sampleFlightFrame(boundary + eps, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);

    assert.ok(Math.abs(after.vortexAlpha - before.vortexAlpha) < 0.02);
    assert.ok(Math.abs(after.sunlitMistAlpha - before.sunlitMistAlpha) < 0.02);
    assert.ok(Math.abs(after.vortexBankRad - before.vortexBankRad) < 0.02);
    assert.ok(Math.abs(after.fpWings.alpha - before.fpWings.alpha) < 0.02);
    assert.ok(
      Math.hypot(
        after.vanishingPoint.x - before.vanishingPoint.x,
        after.vanishingPoint.y - before.vanishingPoint.y
      ) < 2
    );
  }
});

test('Phase 2 uses subtle card zoom (<= 1.25x), quick fade, and clip-free soft portal bloom', () => {
  const f0 = sampleFlightFrame(0, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(f0.phase, 'departing');
  assert.equal(f0.vortexAlpha, 0);
  assert.equal(f0.stage.mode, 'depart');
  assert.equal(f0.stage.scale, 1);

  let maxDepartScale = 1;
  for (let t = 0; t <= 1; t += 0.005) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
    assert.equal(f.portalClipActive, false, `clip-free portal bloom at t=${t.toFixed(3)}`);
    if (f.stage.mode === 'depart') {
      maxDepartScale = Math.max(maxDepartScale, f.stage.scale);
    }
  }
  assert.ok(
    maxDepartScale > 1.15 && maxDepartScale <= 1.25,
    `subtle short card zoom stays in 1.15x..1.25x (got ${maxDepartScale.toFixed(3)}x)`
  );

  // Soft glowing portal core blooms from tapped card center during Phase 2
  const fBloomMid = sampleFlightFrame(0.21, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(fBloomMid.phase, 'portal');
  assert.ok(fBloomMid.vortexLayers.bloomScale > 0.3 && fBloomMid.vortexLayers.bloomScale < 0.85);
  assert.ok(fBloomMid.vortexLayers.bloomHaloAlpha > 0.85);

  // Gentle card fade finishes cleanly BEFORE route swap & warp aperture opening
  const fCardGone = sampleFlightFrame(0.28, VIEWPORT, FROM_PERCH, TARGET_CARD, null);
  assert.equal(fCardGone.stage.mode, 'hidden', 'surrounding cards gone cleanly by t=0.28');
  assert.equal(fCardGone.vortexAlpha, 1, 'pre-baked GPU tunnel wall 100% opaque by t=0.28');
  assert.ok(
    fCardGone.vortexLayers.bloomHaloAlpha > 0.95,
    'luminous portal core seals the hollow center pinhole ahead of route swap'
  );

  // Silent route swap happens behind the opaque portal core at ROUTE_SWAP_T = 0.31
  const fSwap = sampleFlightFrame(ROUTE_SWAP_T, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fSwap.phase, 'tunnel');
  assert.equal(fSwap.vortexAlpha, 1);
  assert.equal(fSwap.stage.mode, 'hidden');
  assert.ok(fSwap.vortexLayers.bloomHaloAlpha > 0.95, 'portal core completely shields route swap');
  assert.equal(fSwap.birdOpacity, 0, '3D diving bird dissolved before route swap');
  assert.equal(fSwap.shouldCommitRoute, true);
  assert.equal(fSwap.destPerchEmpty, true);

  // Right after swap (t=0.35), central glow parts while miniature destination cards appear at
  // the end of the hollow tunnel and shoulder wings begin gliding smoothly up from below
  const fWingEntryStart = sampleFlightFrame(0.35, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fWingEntryStart.stage.mode, 'emerge', 'destination cards now visible at tunnel end');
  assert.ok(
    fWingEntryStart.stage.scale >= 0.14 && fWingEntryStart.stage.scale < 0.2,
    `miniature cards start near 0.14x (got ${fWingEntryStart.stage.scale.toFixed(3)}x)`
  );
  assert.equal(fWingEntryStart.birdOpacity, 0, '3D diving bird dissolved before wings enter');
  assert.ok(fWingEntryStart.fpWings.alpha > 0 && fWingEntryStart.fpWings.alpha < 0.2);
  assert.ok(fWingEntryStart.fpWings.pullForward > 0.85, 'shoulder wings glide smoothly up from below');
});

test('Phase 3 warps forward toward gleaming destination cards through 3 hollow GPU sleeves & ±22 deg banking', () => {
  const fMid = sampleFlightFrame(0.50, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fMid.phase, 'tunnel');
  assert.equal(fMid.vortexAlpha, 1);
  assert.equal(fMid.stage.mode, 'emerge', 'destination cards continuously warp closer during tunnel flight');
  assert.ok(fMid.stage.opacity > 0.99, 'destination cards fully illuminated at the end of the tunnel');
  assert.equal(fMid.vortexLayers.bloomHaloAlpha, 0, 'central glow has parted to reveal destination cards');
  assert.equal(fMid.fpWings.pullForward, 0, 'shoulder wings fully risen in mid-tunnel');
  assert.ok(fMid.fpWings.alpha > 0.95);
  assert.ok(fMid.speedStreakAlpha > 0.85);
  assert.equal(fMid.vortexLayers.sleeves.length, 3);

  const sleeveAlphaSum = fMid.vortexLayers.sleeves.reduce((sum, s) => sum + s.alpha, 0);
  assert.ok(
    sleeveAlphaSum > 0.7,
    `3 staggered hollow warp sleeves maintain continuous forward tunnel rush (sum=${sleeveAlphaSum.toFixed(2)})`
  );
  for (const s of fMid.vortexLayers.sleeves) {
    assert.ok(Number.isFinite(s.scale) && s.scale > 0.15);
    assert.ok(Number.isFinite(s.rotateRad));
  }

  // Destination scale & hollow tunnel wall aperture expand monotonically together across warp approach
  let prevScale = 0;
  let prevWallScale = 0;
  let maxAbsBank = 0;
  for (let t = 0.34; t <= 0.76; t += 0.01) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.ok(
      f.stage.scale >= prevScale - 1e-6,
      `destination scale grows monotonically at t=${t.toFixed(2)}`
    );
    assert.ok(
      f.vortexLayers.wallScale >= prevWallScale - 1e-6,
      `hollow tunnel aperture widens in lockstep at t=${t.toFixed(2)}`
    );
    prevScale = f.stage.scale;
    prevWallScale = f.vortexLayers.wallScale;
    maxAbsBank = Math.max(maxAbsBank, Math.abs(f.vortexBankRad));
  }
  assert.ok(
    prevWallScale > 5.0,
    `hollow tunnel wall sweeps wide past all 4 corners (got ${prevWallScale.toFixed(2)}x)`
  );
  // Fluid wide ~22 deg banking (~0.385 rad)
  assert.ok(
    maxAbsBank >= 0.32 && maxAbsBank <= 0.43,
    `fluid ~22 deg banking achieved (got ${((maxAbsBank * 180) / Math.PI).toFixed(1)} deg)`
  );
});

test('Phase 4 clears hollow tunnel walls & sunlit rim strictly BEFORE destination settles and lands cleanly on upper sage ring', () => {
  const fEmergeMid = sampleFlightFrame(0.75, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fEmergeMid.phase, 'emerging');
  assert.equal(fEmergeMid.stage.mode, 'emerge');
  assert.ok(fEmergeMid.vortexAlpha < 0.2, 'outer tunnel wall nearly swept away by t=0.75');
  assert.ok(fEmergeMid.sunlitMistAlpha > 0.4, 'hollow sunlit rim atmosphere softens tunnel exit');
  assert.ok(fEmergeMid.stage.scale > 0.75 && fEmergeMid.stage.scale < 0.99);

  // Strictly zero tunnel wall AND zero sunlit rim for every single instant once stage settles!
  for (let t = 0.845; t <= 1.0; t += 0.005) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.equal(f.stage.mode, 'settled');
    assert.equal(f.vortexAlpha, 0, `zero tunnel flash on settled screen at t=${t.toFixed(3)}`);
    assert.equal(f.sunlitMistAlpha, 0, `zero rim residue on settled screen at t=${t.toFixed(3)}`);
  }

  // Zero 4-wing overlap between outward shoulder wings and 3D landing bird across entire flight
  for (let i = 0; i <= 100; i++) {
    const f = sampleFlightFrame(i / 100, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    assert.ok(
      !(f.fpWings.alpha > 0.2 && f.birdOpacity > 0.2),
      `no simultaneous shoulder + 3D wings at t=${(i / 100).toFixed(2)}`
    );
  }

  const fRelease = sampleFlightFrame(0.88, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fRelease.phase, 'arriving');
  assert.ok(fRelease.birdOpacity > 0.8);
  assert.equal(fRelease.fpWings.alpha, 0);

  const expectedAnchor = perchAnchorPoint(TO_PERCH, 'upper');
  const fLand = sampleFlightFrame(1, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  assert.equal(fLand.stage.mode, 'settled');
  assert.equal(fLand.destPerchEmpty, false);
  assert.equal(fLand.birdOpacity, 0);
  assert.ok(
    Math.abs(fLand.birdPos.x - expectedAnchor.bodyCenter.x) < 0.75,
    `landing X matches upper ring anchor (${fLand.birdPos.x.toFixed(2)} vs ${expectedAnchor.bodyCenter.x.toFixed(2)})`
  );
  assert.ok(
    Math.abs(fLand.birdPos.y - expectedAnchor.bodyCenter.y) < 0.75,
    `landing Y matches upper ring anchor (${fLand.birdPos.y.toFixed(2)} vs ${expectedAnchor.bodyCenter.y.toFixed(2)})`
  );
  assert.ok((fLand.pose.wingFold ?? 0) > 0.95, 'wings fold cleanly before perch handoff');
  assert.ok((fLand.pose.legExtension ?? 0) > 0.95, 'legs extend cleanly onto upper sage ring');
});

test('smooth curved app-icon Arctic tern projects all 7 anatomical parts with painter depth ordering', () => {
  const expectedIds = new Set([
    'tailNavy',
    'bodyCream',
    'bellyRim',
    'leftWingTeal',
    'rightWingNavy',
    'dorsalNavy',
    'beakTerracotta',
  ]);

  for (let i = 0; i <= 25; i++) {
    const t = i / 25;
    const frame = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    const { parts, leftWingTip, rightWingTip } = projectMascotTern(frame);
    assert.equal(parts.length, 7);
    assert.ok(Number.isFinite(leftWingTip.x) && Number.isFinite(leftWingTip.y));
    assert.ok(Number.isFinite(rightWingTip.x) && Number.isFinite(rightWingTip.y));

    const seen = new Set(parts.map((p) => p.id));
    for (const id of expectedIds) {
      assert.ok(seen.has(id as never), `missing mascot part ${id}`);
    }

    for (let j = 0; j < parts.length; j++) {
      const part = parts[j];
      assert.ok(Number.isFinite(part.depth));
      assert.ok(part.points.length >= 4);
      if (j > 0) {
        assert.ok(parts[j - 1].depth >= part.depth);
      }
    }
  }
});

test('unified naturalistic 3D-shaded tern rig projects cleanly across open, half-folded, and perched states', () => {
  const open = projectNaturalisticTern({
    birdPos: { x: 200, y: 200 },
    birdScale: 44,
    pose: {
      yaw: 0.7,
      pitch: -0.1,
      roll: 0.35,
      flapAngle: 0.28,
      midAngle: 0.14,
      tipAngle: 0.08,
      tailSpread: 0.4,
      wingFold: 0,
      legExtension: 0,
      headYaw: 0.12,
      headPitch: -0.05,
      headRoll: 0.04,
      blink: 0,
      breathe: 0.2,
    },
  });
  assert.ok(open.parts.length >= 8);
  assert.equal(
    open.parts.some((p) => p.id === 'leftLeg' || p.id === 'rightLeg'),
    false,
    'tucked legs hidden while airborne'
  );

  const perched = projectNaturalisticTern({
    birdPos: { x: 200, y: 200 },
    birdScale: 26,
    pose: {
      yaw: -1.18,
      pitch: -0.26,
      roll: 0.02,
      flapAngle: 0,
      midAngle: 0,
      tipAngle: 0,
      tailSpread: 0.1,
      wingFold: 1,
      legExtension: 1,
      headYaw: 0.25,
      headPitch: -0.08,
      headRoll: 0.12,
      blink: 0.4,
      breathe: -0.2,
    },
  });
  assert.equal(
    perched.parts.some((p) => p.id === 'leftLeg') &&
      perched.parts.some((p) => p.id === 'rightLeg'),
    true,
    'coral perch legs visible when standing on ring'
  );
  assert.ok(perched.eye !== null, 'expressive eye projects in three-quarter perched profile');

  for (let j = 1; j < perched.parts.length; j++) {
    assert.ok(perched.parts[j - 1].depth >= perched.parts[j].depth, 'painter depth strictly sorted');
    for (const pt of perched.parts[j].points) {
      assert.ok(Number.isFinite(pt.x) && Number.isFinite(pt.y));
    }
  }
});

test('vortex ribbon, mote, and speed-streak catalogs remain finite and palette-matched', () => {
  assert.equal(VORTEX_RIBBONS.length, 22);
  assert.equal(VORTEX_MOTES.length, 56);
  assert.equal(VORTEX_STREAKS.length, 28);
  for (const r of VORTEX_RIBBONS) {
    assert.ok(r.angularWidth > 0 && r.twist > 0);
    assert.match(r.color, /^#[0-9A-Fa-f]{6}$/);
  }
  for (const m of VORTEX_MOTES) {
    assert.ok(m.radius > 0 && m.speed > 0);
    assert.match(m.color, /^#[0-9A-Fa-f]{6}$/);
  }
  for (const s of VORTEX_STREAKS) {
    assert.ok(s.speed > 0 && s.lengthFactor > 0 && s.width > 0);
    assert.match(s.color, /^#[0-9A-Fa-f]{6}$/);
  }
});

test('Odie executes push-off unfold on launch and upright (-pitch) aerodynamic braking flare on perch approach', () => {
  // Takeoff starts directly at the perch anchor with folded wings & extended legs, then unfurls smoothly
  const startAnchor = perchAnchorPoint(FROM_PERCH, 'upper');
  const fStart = sampleFlightFrame(0, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.ok(Math.hypot(fStart.birdPos.x - startAnchor.bodyCenter.x, fStart.birdPos.y - startAnchor.bodyCenter.y) < 0.75);
  assert.ok((fStart.pose.wingFold ?? 0) > 0.95);
  assert.ok((fStart.pose.legExtension ?? 0) > 0.95);

  const fCrouch = sampleFlightFrame(0.012, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.ok(
    fCrouch.birdPos.y > startAnchor.bodyCenter.y + 0.5,
    `expected subtle push-off crouch dip below perch anchor (got ${fCrouch.birdPos.y.toFixed(2)} vs ${startAnchor.bodyCenter.y.toFixed(2)})`
  );

  // Phase 5 aerodynamic braking deceleration: final approach speed is dramatically slower than early approach
  const earlyA = sampleFlightFrame(0.82, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  const earlyB = sampleFlightFrame(0.86, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  const lateA = sampleFlightFrame(0.93, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
  const lateB = sampleFlightFrame(0.97, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);

  const earlyDist = Math.hypot(
    earlyB.birdPos.x - earlyA.birdPos.x,
    earlyB.birdPos.y - earlyA.birdPos.y
  );
  const lateDist = Math.hypot(
    lateB.birdPos.x - lateA.birdPos.x,
    lateB.birdPos.y - lateA.birdPos.y
  );
  assert.ok(
    lateDist < earlyDist * 0.25,
    `expected steep braking deceleration right before perch (late=${lateDist.toFixed(1)}px vs early=${earlyDist.toFixed(1)}px)`
  );

  // Upright braking flare tilts beak/chest UP (pitch < -0.50 rad) and fans swallowtail wide (> 0.72)
  let minFlarePitch = Infinity;
  let maxFlareTail = 0;
  for (let t = 0.85; t <= 0.98; t += 0.005) {
    const f = sampleFlightFrame(t, VIEWPORT, FROM_PERCH, TARGET_CARD, TO_PERCH);
    minFlarePitch = Math.min(minFlarePitch, f.pose.pitch);
    maxFlareTail = Math.max(maxFlareTail, f.pose.tailSpread);
  }
  assert.ok(
    minFlarePitch < -0.50,
    `expected upright braking pitch flare < -0.50 rad (got ${minFlarePitch.toFixed(3)})`
  );
  assert.ok(
    maxFlareTail > 0.72,
    `expected wide fanned swallowtail airbrake > 0.72 (got ${maxFlareTail.toFixed(3)})`
  );
});

test('quick graceful swoop mode flies cleanly without any vortex tunnel, flares upright, and folds wings onto perch', () => {
  assert.ok(SWOOP_DURATION_MS >= 1300 && SWOOP_DURATION_MS <= 1800);
  assert.ok(SWOOP_ROUTE_SWAP_T > 0.2 && SWOOP_ROUTE_SWAP_T < 0.5);
  assert.ok(SWOOP_LAND_HANDOFF_T > 0.88 && SWOOP_LAND_HANDOFF_T < 0.99);

  const homePerch: RectBox = { left: 195, top: 10, width: 40, height: 40 };
  const innerPerch: RectBox = { left: 374, top: 12, width: 40, height: 40 };

  let minFlarePitch = Infinity;
  let maxFlareTail = 0;
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const f = sampleSwoopFlightFrame(t, VIEWPORT, innerPerch, homePerch, 'center', 'upper');
    assert.equal(f.vortexAlpha, 0, `no warp tunnel during swoop at t=${t.toFixed(2)}`);
    assert.equal(f.sunlitMistAlpha, 0, `no tunnel mist during swoop at t=${t.toFixed(2)}`);
    assert.equal(f.fpWings.alpha, 0, `no first-person peripheral wings during swoop at t=${t.toFixed(2)}`);
    assert.equal(f.portalRimAlpha, 0, `no portal bloom during swoop at t=${t.toFixed(2)}`);
    if (t >= 0.55 && t <= 0.96) {
      minFlarePitch = Math.min(minFlarePitch, f.pose.pitch);
      maxFlareTail = Math.max(maxFlareTail, f.pose.tailSpread);
    }
  }

  assert.ok(minFlarePitch < -0.45, `swoop braking flare pitches chest upright (got ${minFlarePitch.toFixed(3)})`);
  assert.ok(maxFlareTail > 0.70, `swoop braking flare fans tail wide (got ${maxFlareTail.toFixed(3)})`);

  // Deceleration check on quick swoop
  const midA = sampleSwoopFlightFrame(0.30, VIEWPORT, innerPerch, homePerch, 'center');
  const midB = sampleSwoopFlightFrame(0.40, VIEWPORT, innerPerch, homePerch, 'center');
  const endA = sampleSwoopFlightFrame(0.84, VIEWPORT, innerPerch, homePerch, 'center');
  const endB = sampleSwoopFlightFrame(0.94, VIEWPORT, innerPerch, homePerch, 'center');
  const midDist = Math.hypot(midB.birdPos.x - midA.birdPos.x, midB.birdPos.y - midA.birdPos.y);
  const endDist = Math.hypot(endB.birdPos.x - endA.birdPos.x, endB.birdPos.y - endA.birdPos.y);
  assert.ok(
    endDist < midDist * 0.45,
    `expected steep deceleration right before perch on swoop (end=${endDist.toFixed(1)}px vs mid=${midDist.toFixed(1)}px)`
  );

  // Route commit & perch handover timing
  const fBeforeSwap = sampleSwoopFlightFrame(SWOOP_ROUTE_SWAP_T - 0.02, VIEWPORT, innerPerch, homePerch, 'center');
  const fAfterSwap = sampleSwoopFlightFrame(SWOOP_ROUTE_SWAP_T + 0.01, VIEWPORT, innerPerch, homePerch, 'center');
  assert.equal(fBeforeSwap.shouldCommitRoute, false);
  assert.equal(fAfterSwap.shouldCommitRoute, true);

  const expectedAnchor = perchAnchorPoint(homePerch, 'upper');
  const fLand = sampleSwoopFlightFrame(1, VIEWPORT, innerPerch, homePerch, 'center');
  assert.equal(fLand.destPerchEmpty, false);
  assert.equal(fLand.birdOpacity, 0);
  assert.equal(fLand.stage.mode, 'settled');
  assert.ok(Math.abs(fLand.birdPos.x - expectedAnchor.bodyCenter.x) < 0.75);
  assert.ok(Math.abs(fLand.birdPos.y - expectedAnchor.bodyCenter.y) < 0.75);
  assert.ok((fLand.pose.wingFold ?? 0) > 0.95);
});

test('Home scouting loop glides smoothly over subject cards with soft shadow and continuous unfold -> fold return', () => {
  assert.equal(SCOUT_DURATION_MS, 5800);
  assert.ok(SCOUT_LAND_HANDOFF_T > 0.96 && SCOUT_LAND_HANDOFF_T < 1);

  const homePerch: RectBox = { left: 108, top: 20, width: 44, height: 44 };
  const startAnchor = perchAnchorPoint(homePerch, 'lower');
  const endAnchor = perchAnchorPoint(homePerch, 'upper');

  const f0 = sampleScoutFlightFrame(0, VIEWPORT, homePerch, 'lower');
  assert.ok(Math.hypot(f0.birdPos.x - startAnchor.bodyCenter.x, f0.birdPos.y - startAnchor.bodyCenter.y) < 0.75);
  assert.ok((f0.pose.wingFold ?? 0) > 0.95, 'starts folded on current ring spot');
  assert.ok((f0.pose.legExtension ?? 0) > 0.95);

  let maxShadow = 0;
  let maxY = 0;
  let minWingFold = 1;
  let minFlarePitch = Infinity;
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const f = sampleScoutFlightFrame(t, VIEWPORT, homePerch, 'lower');
    assert.equal(f.vortexAlpha, 0, 'scouting loop never opens warp tunnel');
    assert.equal(f.shouldCommitRoute, false, 'scouting loop stays on Home');
    assert.equal(f.stage.mode, 'settled', 'Home UI remains calm and settled');
    maxShadow = Math.max(maxShadow, f.shadowAlpha);
    maxY = Math.max(maxY, f.birdPos.y);
    minWingFold = Math.min(minWingFold, f.pose.wingFold ?? 0);
    if (t >= 0.80 && t <= 0.97) {
      minFlarePitch = Math.min(minFlarePitch, f.pose.pitch);
    }
  }

  assert.ok(minWingFold < 0.05, 'wings open fully during mid-loop soaring');
  assert.ok(maxShadow > 0.12, `soft ground shadow tracks over subject cards (got ${maxShadow.toFixed(3)})`);
  assert.ok(maxY > VIEWPORT.height * 0.45, `sweeps generously over the lower subject cards (maxY=${maxY.toFixed(0)})`);
  assert.ok(minFlarePitch < -0.50, `flares upright right before landing (minPitch=${minFlarePitch.toFixed(3)})`);

  // Deceleration before perch
  const cruiseA = sampleScoutFlightFrame(0.45, VIEWPORT, homePerch, 'upper');
  const cruiseB = sampleScoutFlightFrame(0.50, VIEWPORT, homePerch, 'upper');
  const brakeA = sampleScoutFlightFrame(0.92, VIEWPORT, homePerch, 'upper');
  const brakeB = sampleScoutFlightFrame(0.97, VIEWPORT, homePerch, 'upper');
  const cruiseDist = Math.hypot(cruiseB.birdPos.x - cruiseA.birdPos.x, cruiseB.birdPos.y - cruiseA.birdPos.y);
  const brakeDist = Math.hypot(brakeB.birdPos.x - brakeA.birdPos.x, brakeB.birdPos.y - brakeA.birdPos.y);
  assert.ok(
    brakeDist < cruiseDist * 0.35,
    `smooth deceleration before perch landing (brake=${brakeDist.toFixed(1)}px vs cruise=${cruiseDist.toFixed(1)}px)`
  );

  const fEnd = sampleScoutFlightFrame(1, VIEWPORT, homePerch, 'lower');
  assert.equal(fEnd.destPerchEmpty, false);
  assert.equal(fEnd.birdOpacity, 0);
  assert.ok(Math.abs(fEnd.birdPos.x - endAnchor.bodyCenter.x) < 0.75);
  assert.ok(Math.abs(fEnd.birdPos.y - endAnchor.bodyCenter.y) < 0.75);
  assert.ok((fEnd.pose.wingFold ?? 0) > 0.95);
});

test('icon-matched tilted ring geometry samples smooth footholds across both upper and lower arcs', () => {
  assert.equal(ICON_RING_GEOMETRY.rotationDeg, 24);

  const upperLeft = sampleRingArcPoint('upper', -0.8);
  const upperMid = sampleRingArcPoint('upper', 0);
  const upperRight = sampleRingArcPoint('upper', 0.8);
  const lowerLeft = sampleRingArcPoint('lower', -0.8);
  const lowerMid = sampleRingArcPoint('lower', 0);
  const lowerRight = sampleRingArcPoint('lower', 0.8);

  // Horizontal progression left -> right along both arcs
  assert.ok(upperLeft.nx < upperMid.nx && upperMid.nx < upperRight.nx);
  assert.ok(lowerLeft.nx < lowerMid.nx && lowerMid.nx < lowerRight.nx);

  // Upper crest sits near top-right of the +24° italic oval; lower cradle near bottom-left
  assert.ok(upperMid.nx > 0.52 && upperMid.ny < 0.30, `upper crest tilted right (${upperMid.nx.toFixed(2)}, ${upperMid.ny.toFixed(2)})`);
  assert.ok(lowerMid.nx < 0.49 && lowerMid.ny > 0.72, `lower cradle tilted left (${lowerMid.nx.toFixed(2)}, ${lowerMid.ny.toFixed(2)})`);

  for (const pt of [upperLeft, upperMid, upperRight, lowerLeft, lowerMid, lowerRight]) {
    assert.ok(Number.isFinite(pt.nx) && Number.isFinite(pt.ny));
    assert.ok(pt.nx > 0.15 && pt.nx < 0.88 && pt.ny > 0.12 && pt.ny < 0.88);
  }
});

test('lively perched repertoire supports flutter, turn, free arc hops facing either way, and hover-resettle', () => {
  const fixedRng = () => 0.5;
  const state = createCuriosityState('upper', false, fixedRng);
  assert.equal(state.spot, 'upper');
  assert.equal(state.facing, 1);

  // 1. Curious hover perk gives immediate head motion & wing shrug
  triggerCuriousPerk(state, fixedRng);
  assert.equal(state.headMoveElapsedMs, 0);
  assert.ok(state.shrugAmp > 0.1);
  const perkPose = stepCuriosityState(state, 90, { rng: fixedRng });
  assert.ok(perkPose.wingFold < 1, 'wing shoulder lifts subtly during curious perk');

  const readActionKind = () => state.action?.kind;

  // 2. Spontaneous in-place wing flutter opens wings and resettles cleanly
  triggerWingFlutter(state, false, fixedRng);
  assert.equal(readActionKind(), 'flutter');
  let minFlutterFold = 1;
  let sawFlutterState = false;
  for (let elapsed = 0; elapsed <= WING_FLUTTER_DURATION_MS + 160; elapsed += 40) {
    const p = stepCuriosityState(state, 40, { rng: fixedRng });
    if (p.visualState === 'flutter') sawFlutterState = true;
    minFlutterFold = Math.min(minFlutterFold, p.wingFold);
  }
  assert.equal(sawFlutterState, true);
  assert.ok(minFlutterFold < 0.5, `flutter opens wings noticeably (minFold=${minFlutterFold.toFixed(2)})`);
  assert.equal(state.action, null);

  // 3. Nimble in-place turn switches facing direction (+1 -> -1)
  triggerPerchTurn(state, false, fixedRng);
  assert.equal(readActionKind(), 'turn');
  let sawTurningState = false;
  for (let elapsed = 0; elapsed <= PERCH_TURN_DURATION_MS + 80; elapsed += 40) {
    const p = stepCuriosityState(state, 40, { rng: fixedRng });
    if (p.visualState === 'turning') sawTurningState = true;
  }
  assert.equal(sawTurningState, true);
  assert.equal(state.action, null);
  assert.equal(state.facing, -1, 'perch turn flips facing direction cleanly');

  // 4. Ring hop supports arbitrary arc positions & facing (e.g. lower right-side facing right!)
  triggerRingHop(state, false, fixedRng, { spot: 'lower', arcU: 0.65, facing: 1 });
  assert.equal(readActionKind(), 'hop');
  let minHopWingFold = 1;
  let hopEndPose = perkPose;
  for (let elapsed = 0; elapsed <= RING_HOP_DURATION_MS + 80; elapsed += 40) {
    hopEndPose = stepCuriosityState(state, 40, { rng: fixedRng });
    minHopWingFold = Math.min(minHopWingFold, hopEndPose.wingFold);
  }
  assert.equal(state.action, null);
  assert.equal(state.spot, 'lower');
  assert.equal(state.facing, 1, 'can perch on lower arc facing right');
  const expectedLowerTarget = sampleRingArcPoint('lower', 0.65);
  assert.ok(minHopWingFold < 0.65, 'mid-hop opens wings for buoyant balance');
  assert.ok(Math.abs(hopEndPose.anchorNx - expectedLowerTarget.nx) < 0.01);
  assert.ok(Math.abs(hopEndPose.anchorNy - expectedLowerTarget.ny) < 0.01);

  // 5. Small buoyant hover-and-resettle lifts above the ring crest, opens wings, flares upright, and folds cleanly
  triggerHoverResettle(state, false, fixedRng, { spot: 'upper', arcU: -0.55, facing: -1 });
  assert.equal(readActionKind(), 'hoverResettle');
  let minHoverY = 1;
  let minHoverFold = 1;
  let minHoverPitch = Infinity;
  let maxHoverAlt = 0;
  let hoverEndPose = hopEndPose;
  for (let elapsed = 0; elapsed <= HOVER_RESETTLE_DURATION_MS + 160; elapsed += 40) {
    hoverEndPose = stepCuriosityState(state, 40, { rng: fixedRng });
    minHoverY = Math.min(minHoverY, hoverEndPose.anchorNy);
    minHoverFold = Math.min(minHoverFold, hoverEndPose.wingFold);
    minHoverPitch = Math.min(minHoverPitch, hoverEndPose.pitch);
    maxHoverAlt = Math.max(maxHoverAlt, hoverEndPose.airAltitude);
  }
  assert.equal(state.action, null);
  assert.equal(state.spot, 'upper');
  assert.equal(state.facing, -1, 'can perch on upper arc facing left');
  assert.ok(
    minHoverY < PERCH_RING_ANCHORS.upper.ny - 0.15,
    `hover-resettle lifts clearly above upper ring crest (minY=${minHoverY.toFixed(2)})`
  );
  assert.ok(minHoverFold < 0.15, `hover-resettle opens wings smoothly (minFold=${minHoverFold.toFixed(2)})`);
  assert.ok(minHoverPitch < -0.45, `hover-resettle flares upright before touchdown (minPitch=${minHoverPitch.toFixed(2)})`);
  assert.ok(maxHoverAlt > 0.85, 'hover-resettle reports full altitude for dynamic ground shadow');
  const expectedUpperTarget = sampleRingArcPoint('upper', -0.55);
  assert.ok(Math.abs(hoverEndPose.anchorNx - expectedUpperTarget.nx) < 0.01);
  assert.ok(Math.abs(hoverEndPose.anchorNy - expectedUpperTarget.ny) < 0.01);
  assert.ok(hoverEndPose.wingFold > 0.95);
});

test('autonomous cadence is lively on Home/grids and calmer inside lessons', () => {
  const fixedRng = () => 0.5;
  const livelyState = createCuriosityState('upper', false, fixedRng);
  const quietState = createCuriosityState('upper', true, fixedRng);

  assert.ok(livelyState.nextActionMs < MAX_LIVELY_ACTION_MS);
  assert.ok(
    quietState.nextActionMs >= MIN_QUIET_ACTION_MS && quietState.nextActionMs <= MAX_QUIET_ACTION_MS,
    `quiet lesson cadence stays calm (${quietState.nextActionMs}ms)`
  );

  // Lively state fires an autonomous action well within MAX_LIVELY_ACTION_MS
  let livelyTriggered = false;
  for (let elapsed = 0; elapsed < MAX_LIVELY_ACTION_MS; elapsed += 80) {
    stepCuriosityState(livelyState, 80, { quiet: false, rng: fixedRng });
    if (livelyState.action) {
      livelyTriggered = true;
      break;
    }
  }
  assert.equal(livelyTriggered, true, 'lively state triggers spontaneous action within home window');
  assert.ok(
    livelyState.nextActionMs >= MIN_LIVELY_ACTION_MS && livelyState.nextActionMs <= MAX_LIVELY_ACTION_MS
  );

  // Quiet state stays calmly observing for at least MIN_QUIET_ACTION_MS - 100
  let quietTriggeredEarly = false;
  for (let elapsed = 0; elapsed < MIN_QUIET_ACTION_MS - 200; elapsed += 80) {
    stepCuriosityState(quietState, 80, { quiet: true, rng: fixedRng });
    if (quietState.action) {
      quietTriggeredEarly = true;
      break;
    }
  }
  assert.equal(quietTriggeredEarly, false, 'quiet lesson perch remains calm without premature movement');
});

test('perchAnchorPoint and flight takeoff honor exact PerchOriginSnapshot from any arc position and facing', () => {
  const customPt = sampleRingArcPoint('lower', 0.72);
  const originSnapshot = {
    spot: 'lower' as const,
    nx: customPt.nx,
    ny: customPt.ny,
    facing: 1 as const,
  };
  const customAnchor = perchAnchorPoint(FROM_PERCH, 'lower', originSnapshot);
  assert.ok(customAnchor.defaultYaw > 0, 'right-facing snapshot maps to positive default yaw');

  const f0 = sampleScoutFlightFrame(0, VIEWPORT, FROM_PERCH, 'lower', originSnapshot);
  assert.ok(
    Math.hypot(f0.birdPos.x - customAnchor.bodyCenter.x, f0.birdPos.y - customAnchor.bodyCenter.y) < 0.75,
    'scouting flight lifts off seamlessly from exact custom ring arc position'
  );
  assert.ok(f0.pose.yaw > 0, 'scouting flight preserves exact right-facing yaw at takeoff');
});

test('computeWorldReveal stays strictly 0 inside dark vortex tunnel and illuminates smoothly on exit', () => {
  for (const p of [0, 0.1, 0.25, 0.40, 0.48]) {
    assert.equal(computeWorldReveal(p, true), 0, `world stays veiled in darkness at warp progress ${p}`);
  }
  let prev = 0;
  for (let p = 0.50; p <= 1.001; p += 0.05) {
    const r = computeWorldReveal(Math.min(1, p), true);
    assert.ok(r >= prev - 1e-9, `worldReveal rises monotonically at p=${p.toFixed(2)}`);
    prev = r;
  }
  assert.equal(computeWorldReveal(1, true), 1);
  assert.ok(computeWorldReveal(0.60, true) < 0.25, 'gradual slow illumination right after tunnel midpoint');
});

test('Subtopics -> Lessons warp seals outgoing spatial room before swap and morphs tapped card into portal', () => {
  const fMorph = sampleFlightFrame(0.18, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper', undefined, {
    destIsSpatialRoom: true,
    sourceIsSpatialRoom: true,
  });
  assert.ok(fMorph.cardMorph && fMorph.cardMorph.alpha > 0.5, 'tapped Subtopic card morph ring illuminates');
  assert.ok(
    fMorph.cardMorph.width > TARGET_CARD.width,
    'tapped Subtopic card morph expands smoothly into circular portal'
  );

  const fSealed = sampleFlightFrame(0.26, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper', undefined, {
    destIsSpatialRoom: true,
    sourceIsSpatialRoom: true,
  });
  assert.equal(fSealed.stage.mode, 'hidden', 'outgoing Subtopics world completely sealed before t=0.26');
  assert.equal(fSealed.stage.opacity, 0);
  assert.equal(fSealed.vortexAlpha, 1, 'fresh cosmic vortex fully encloses screen');
});

test('Lesson Dive-In plunges Odie into tapped card, blurs and cross-fades cleanly into 2D Lesson, and perches Odie', () => {
  assert.ok(LESSON_DIVE_DURATION_MS >= 2200 && LESSON_DIVE_DURATION_MS <= 3100);
  const startAnchor = perchAnchorPoint(TO_PERCH, 'upper');
  const cardCenterX = TARGET_CARD.left + TARGET_CARD.width * 0.5;
  const cardCenterY = TARGET_CARD.top + TARGET_CARD.height * 0.5;

  const fStart = sampleLessonDiveFlightFrame(0, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.ok(Math.hypot(fStart.birdPos.x - startAnchor.bodyCenter.x, fStart.birdPos.y - startAnchor.bodyCenter.y) < 1);
  assert.equal(fStart.stage.blurPx ?? 0, 0);
  assert.equal(fStart.vortexAlpha, 0);

  let minDistToCard = Infinity;
  let maxDepartBlur = 0;
  let minPlungePitch = Infinity;
  let maxMist = 0;
  for (let t = 0; t < LESSON_DIVE_SWAP_T; t += 0.02) {
    const f = sampleLessonDiveFlightFrame(t, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper');
    assert.equal(f.vortexAlpha, 0, 'lesson dive never opens dark vortex tunnel');
    assert.equal(f.shouldCommitRoute, false);
    const d = Math.hypot(f.birdPos.x - cardCenterX, f.birdPos.y - cardCenterY);
    minDistToCard = Math.min(minDistToCard, d);
    maxDepartBlur = Math.max(maxDepartBlur, f.stage.blurPx ?? 0);
    minPlungePitch = Math.min(minPlungePitch, f.pose.pitch);
    maxMist = Math.max(maxMist, f.sunlitMistAlpha);
  }

  assert.ok(minDistToCard < 8, `Odie plunges straight into tapped card center (minDist=${minDistToCard.toFixed(1)}px)`);
  assert.ok(maxDepartBlur >= 6.5, `outgoing 3D room smoothly blurs before swap (maxBlur=${maxDepartBlur.toFixed(1)}px)`);
  assert.ok(minPlungePitch < -0.7, `Odie angles into aerodynamic dive (minPitch=${minPlungePitch.toFixed(2)})`);
  assert.ok(maxMist > 0.75, `warm parchment mist bridges dark room to 2D lesson (maxMist=${maxMist.toFixed(2)})`);

  // Route commits cleanly at LESSON_DIVE_SWAP_T and 2D lesson unblurs smoothly back to 0px
  const fSwap = sampleLessonDiveFlightFrame(LESSON_DIVE_SWAP_T + 0.01, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.equal(fSwap.shouldCommitRoute, true);
  assert.ok((fSwap.stage.blurPx ?? 0) > 2.5, 'incoming 2D lesson starts softly blurred then clears');

  const fSettled = sampleLessonDiveFlightFrame(0.92, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.equal(fSettled.stage.mode, 'settled');
  assert.equal(fSettled.stage.blurPx ?? 0, 0, '2D lesson completely unblurred before end');
  assert.equal(fSettled.sunlitMistAlpha, 0);

  const fEnd = sampleLessonDiveFlightFrame(1, VIEWPORT, TO_PERCH, TARGET_CARD, TO_PERCH, 'upper');
  assert.equal(fEnd.destPerchEmpty, false);
  assert.equal(fEnd.birdOpacity, 0);
  assert.ok(LESSON_DIVE_HANDOFF_T > 0.9 && LESSON_DIVE_HANDOFF_T < 1);
  assert.ok(Math.hypot(fEnd.birdPos.x - startAnchor.bodyCenter.x, fEnd.birdPos.y - startAnchor.bodyCenter.y) < 1);
});

test('spatialWarpBridge scopes tunnel approach strictly to destination variant so outgoing Subtopics cards never shrink into tunnel', () => {
  resetSpatialWarpState();
  assert.equal(isSpatialWarpActiveForVariant(getSpatialWarpState(), 'subtopics'), false);
  assert.equal(isSpatialWarpActiveForVariant(getSpatialWarpState(), 'lessons'), false);

  setSpatialWarpState(true, 0.05, 0, 0, 0, 'lessons');
  assert.equal(
    isSpatialWarpActiveForVariant(getSpatialWarpState(), 'subtopics'),
    false,
    'outgoing subtopics room stays full-sized & unaffected during lessons warp'
  );
  assert.equal(
    isSpatialWarpActiveForVariant(getSpatialWarpState(), 'lessons'),
    true,
    'incoming lessons room immediately enters distant warp emergence'
  );

  setSpatialWarpState(true, 0.12, 0, 0, 0, 'subtopics');
  assert.equal(isSpatialWarpActiveForVariant(getSpatialWarpState(), 'subtopics'), true);
  assert.equal(isSpatialWarpActiveForVariant(getSpatialWarpState(), 'lessons'), false);

  resetSpatialWarpState();
  assert.equal(getSpatialWarpState().targetVariant, null);
});
