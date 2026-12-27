import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIVE_3D_HALL_RETURN_DURATION_SEC,
  ODIE_RETURN_CYCLE_LENGTH,
  PENDING_HALL_RETURN_MAX_AGE_MS,
  RETURN_AUTO_WALK_CRUISE_PACE_MPS,
  RETURN_AUTO_WALK_RAMP_SEC,
  RETURN_AUTO_WALK_START_PACE_MPS,
  RETURN_VIDEO_CINEMA_BACKDROP,
  RETURN_VIDEO_DISSOLVE_START_SEC,
  RETURN_VIDEO_PREFRAME_BACKDROP,
  RETURN_VIDEO_WALK_START_SEC,
  clearPendingHallReturn,
  consumePendingHallReturn,
  evaluateReturnVideoHandoff,
  hasEnteredWorldInSession,
  isWingGagReturnTrip,
  markEnteredWorldInSession,
  resolveNextOdieReturnMode,
  resolveReturnVideoBackdropStyle,
  sampleLive3DGreatHallReturnTimeline,
  sampleReturnAutoWalkPaceMps,
  savePendingHallReturn,
} from './odieReturnToHall';
import { HALL_START_Z, type GreatHallCameraPose } from './greatHallMath';
import {
  RETURN_HALL_SWAP_T,
  perchAnchorPoint,
  sampleReturnHallFlightFrame,
} from './birdFlightMath';

test('1-in-5 wing gag triggers on 1st return trip and every 5th thereafter (1, 6, 11, 16)', () => {
  assert.equal(ODIE_RETURN_CYCLE_LENGTH, 5);
  assert.equal(isWingGagReturnTrip(0), false);
  assert.equal(isWingGagReturnTrip(-1), false);

  const expectedWingTrips = new Set([1, 6, 11, 16, 21]);
  for (let trip = 1; trip <= 22; trip++) {
    assert.equal(
      isWingGagReturnTrip(trip),
      expectedWingTrips.has(trip),
      `Trip #${trip} wing-gag flag mismatch`
    );
  }
});

test('resolveNextOdieReturnMode cycles 1 wing-gag-video followed by 4 live-3d-vortex trips', () => {
  let count = 0;
  const modes: string[] = [];
  for (let i = 0; i < 11; i++) {
    const res = resolveNextOdieReturnMode(count);
    count = res.nextCount;
    modes.push(res.mode);
  }
  assert.equal(count, 11);
  assert.deepEqual(modes, [
    'wing-gag-video', // Trip 1
    'live-3d-vortex', // Trip 2
    'live-3d-vortex', // Trip 3
    'live-3d-vortex', // Trip 4
    'live-3d-vortex', // Trip 5
    'wing-gag-video', // Trip 6
    'live-3d-vortex', // Trip 7
    'live-3d-vortex', // Trip 8
    'live-3d-vortex', // Trip 9
    'live-3d-vortex', // Trip 10
    'wing-gag-video', // Trip 11
  ]);
});

test('evaluateReturnVideoHandoff starts 3D walk before cross-dissolve so Odysseus is already walking', () => {
  assert.ok(RETURN_VIDEO_WALK_START_SEC < RETURN_VIDEO_DISSOLVE_START_SEC);

  const early = evaluateReturnVideoHandoff(12.0, 20.542);
  assert.equal(early.shouldStart3DWalk, false);
  assert.equal(early.shouldStartDissolve, false);
  assert.equal(early.shouldComplete, false);

  const walkPhase = evaluateReturnVideoHandoff(18.4, 20.542);
  assert.equal(walkPhase.shouldStart3DWalk, true);
  assert.equal(walkPhase.shouldStartDissolve, false);

  const dissolvePhase = evaluateReturnVideoHandoff(18.8, 20.542);
  assert.equal(dissolvePhase.shouldStart3DWalk, true);
  assert.equal(dissolvePhase.shouldStartDissolve, true);
  assert.equal(dissolvePhase.shouldComplete, false);

  const finished = evaluateReturnVideoHandoff(20.5, 20.542);
  assert.equal(finished.shouldComplete, true);
});

test('sampleLive3DGreatHallReturnTimeline swoops Odie right-to-left into center-aisle vortex and walks out', () => {
  assert.ok(LIVE_3D_HALL_RETURN_DURATION_SEC > 1.0 && LIVE_3D_HALL_RETURN_DURATION_SEC < 2.5);
  const endCam: GreatHallCameraPose = {
    camX: 0,
    camY: 1.72,
    camZ: -1.85,
    lookX: 0,
    lookY: 2.35,
    lookZ: -17.7,
    fovDeg: 52,
  };

  const s0 = sampleLive3DGreatHallReturnTimeline(0, endCam);
  assert.equal(s0.odie01, 1);
  assert.equal(s0.wizardSpread01, 1);
  assert.equal(s0.portalVeilAlpha, 1);
  assert.ok(s0.odiePos.x > 2.0, 'Odie enters from upper-right');
  assert.equal(s0.shouldTriggerMomentumWalk, false);

  const sMid = sampleLive3DGreatHallReturnTimeline(0.56, endCam);
  assert.equal(sMid.vortexActive, true);
  assert.ok(sMid.vortexIntensity01 > 0.5, 'Vortex blazes during transfiguration');
  assert.ok(sMid.odie01 > 0 && sMid.odie01 < 1, 'Odie is actively dissolving in vortex');
  assert.ok(
    sMid.wizardSpread01 > 0 && sMid.wizardSpread01 < 1,
    'Odysseus is actively reforming in vortex'
  );
  assert.ok(sMid.odiePos.x < s0.odiePos.x, 'Odie swoops right-to-left');

  const sWalk = sampleLive3DGreatHallReturnTimeline(0.88, endCam);
  assert.equal(sWalk.odie01, 0);
  assert.equal(sWalk.wizardSpread01, 0);
  assert.equal(sWalk.shouldTriggerMomentumWalk, true);

  const sEnd = sampleLive3DGreatHallReturnTimeline(1, endCam);
  assert.equal(sEnd.portalVeilAlpha, 0);
  assert.equal(sEnd.vortexActive, false);
  assert.equal(sEnd.odie01, 0);
  assert.equal(sEnd.wizardSpread01, 0);
  assert.ok(Math.abs(sEnd.odiePos.x - 0) < 1e-6);
  assert.ok(Math.abs(sEnd.odiePos.z - HALL_START_Z) < 1e-6);
  assert.ok(Math.abs(sEnd.camera.camX - endCam.camX) < 1e-6);
  assert.ok(Math.abs(sEnd.camera.camY - endCam.camY) < 1e-6);
  assert.ok(Math.abs(sEnd.camera.camZ - endCam.camZ) < 1e-6);
});

test('sampleReturnHallFlightFrame launches from exact top-right ring anchor and swoops left into golden portal', () => {
  const viewport = { width: 1440, height: 900 };
  const topRightPerch = { left: 1384, top: 14, width: 40, height: 40 };
  const anchor = perchAnchorPoint(topRightPerch, 'upper');

  const f0 = sampleReturnHallFlightFrame(0, viewport, topRightPerch, 'upper');
  assert.ok(Math.abs(f0.birdPos.x - anchor.bodyCenter.x) < 0.5);
  assert.ok(Math.abs(f0.birdPos.y - anchor.bodyCenter.y) < 0.5);
  assert.equal(f0.sourcePerchEmpty, true);
  assert.equal(f0.destPerchEmpty, true);
  assert.equal(f0.shouldCommitRoute, false);

  const fMid = sampleReturnHallFlightFrame(0.48, viewport, topRightPerch, 'upper');
  assert.ok(fMid.birdPos.x < f0.birdPos.x - 250, 'Odie swoops decisively left off top-right ring');
  assert.ok(fMid.cardMorph && fMid.cardMorph.alpha > 0.25, 'Golden portal ring opens ahead of Odie');

  const fSwap = sampleReturnHallFlightFrame(RETURN_HALL_SWAP_T + 0.01, viewport, topRightPerch, 'upper');
  assert.equal(fSwap.shouldCommitRoute, true);
  assert.equal(fSwap.birdOpacity, 0);
  assert.equal(fSwap.sunlitMistAlpha, 1, 'Golden-cream wash stays fully opaque across swap boundary');

  const fEnd = sampleReturnHallFlightFrame(1, viewport, topRightPerch, 'upper');
  assert.equal(fEnd.shouldCommitRoute, true);
  assert.equal(fEnd.birdOpacity, 0);
  assert.equal(fEnd.sunlitMistAlpha, 0);
});

test('sampleReturnAutoWalkPaceMps starts unhurried and ramps monotonically to steady slow stroll', () => {
  const p0 = sampleReturnAutoWalkPaceMps(0);
  const pNeg = sampleReturnAutoWalkPaceMps(-1);
  const pEarly = sampleReturnAutoWalkPaceMps(0.5);
  const pMid = sampleReturnAutoWalkPaceMps(RETURN_AUTO_WALK_RAMP_SEC * 0.5);
  const pCruise = sampleReturnAutoWalkPaceMps(RETURN_AUTO_WALK_RAMP_SEC);
  const pLater = sampleReturnAutoWalkPaceMps(25);

  assert.equal(p0, RETURN_AUTO_WALK_START_PACE_MPS);
  assert.equal(pNeg, RETURN_AUTO_WALK_START_PACE_MPS);
  assert.ok(p0 < pEarly && pEarly < pMid && pMid < pCruise);
  assert.equal(pCruise, RETURN_AUTO_WALK_CRUISE_PACE_MPS);
  assert.equal(pLater, RETURN_AUTO_WALK_CRUISE_PACE_MPS);
  assert.ok(pCruise < 1.25, 'Steady post-return stroll stays calm and unhurried');
});

test('resolveReturnVideoBackdropStyle stays opaque dark cinema matte once frame 0 renders (never transparent on portrait mobile)', () => {
  assert.equal(
    resolveReturnVideoBackdropStyle('playing', false),
    RETURN_VIDEO_PREFRAME_BACKDROP
  );
  const playingBackdrop = resolveReturnVideoBackdropStyle('playing', true);
  assert.equal(playingBackdrop, RETURN_VIDEO_CINEMA_BACKDROP);
  assert.notEqual(playingBackdrop, 'transparent');

  const dissolvingBackdrop = resolveReturnVideoBackdropStyle('dissolving', true);
  assert.equal(dissolvingBackdrop, RETURN_VIDEO_CINEMA_BACKDROP);
  assert.notEqual(dissolvingBackdrop, 'transparent');
});

test('session persistence and pending hall return recovery survive mid-return tab reload without resetting to Begin Odyssey', () => {
  const map = new Map<string, string>();
  const fakeStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };

  assert.equal(hasEnteredWorldInSession(fakeStorage), false);
  assert.equal(consumePendingHallReturn(1000, fakeStorage), null);

  // Starting an Odie return marks the session entered and saves a short-lived pending recovery marker
  savePendingHallReturn('wing-gag-video', 5000, fakeStorage);
  assert.equal(hasEnteredWorldInSession(fakeStorage), true);

  // Simulated tab reload 2 seconds later recovers cleanly into lightweight live-3d-vortex (one-shot)
  assert.equal(consumePendingHallReturn(7000, fakeStorage), 'live-3d-vortex');
  assert.equal(consumePendingHallReturn(7100, fakeStorage), null);

  // Expired pending return markers (> max age) do not falsely trigger recovery
  savePendingHallReturn('live-3d-vortex', 10_000, fakeStorage);
  assert.equal(
    consumePendingHallReturn(10_000 + PENDING_HALL_RETURN_MAX_AGE_MS + 1, fakeStorage),
    null
  );

  // Explicit clear removes pending return while preserving session-entered flag
  savePendingHallReturn('live-3d-vortex', 20_000, fakeStorage);
  clearPendingHallReturn(fakeStorage);
  assert.equal(consumePendingHallReturn(20_500, fakeStorage), null);
  assert.equal(hasEnteredWorldInSession(fakeStorage), true);

  // Fresh storage still marks entered cleanly via markEnteredWorldInSession
  const freshMap = new Map<string, string>();
  const freshStorage = {
    getItem: (k: string) => freshMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      freshMap.set(k, v);
    },
  };
  assert.equal(hasEnteredWorldInSession(freshStorage), false);
  markEnteredWorldInSession(freshStorage);
  assert.equal(hasEnteredWorldInSession(freshStorage), true);
});
