import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFootstepAcousticProfile,
  createCoalescedAudioDispatcher,
  type ResumableAudioLike,
} from './greatHallAudio';
import {
  applyGreatHallScrollThrust,
  createGreatHallNavigationState,
  stepGreatHallState,
} from './greatHallMath';
import {
  applyChamberScrollThrust,
  createSubjectChamberNavigationState,
  stepSubjectChamberState,
} from './subjectChamberMath';

test('createCoalescedAudioDispatcher fires footsteps synchronously when AudioContext is running', () => {
  let clockMs = 1000;
  const dispatcher = createCoalescedAudioDispatcher(() => clockMs, 240);
  const events: string[] = [];

  const runningCtx: ResumableAudioLike = {
    state: 'running',
    resume: async () => {
      throw new Error('resume() should not be called when already running');
    },
  };

  dispatcher.dispatch(runningCtx, () => events.push('left'));
  assert.deepEqual(events, ['left']);
});

test('createCoalescedAudioDispatcher rescues the first takeoff footstep across async ctx.resume() and coalesces duplicates', async () => {
  let clockMs = 2000;
  const dispatcher = createCoalescedAudioDispatcher(() => clockMs, 240);
  const events: string[] = [];

  let resolveResume: (() => void) | null = null;
  let resumeCalls = 0;
  const mockCtx: { state: string; resume: () => Promise<void> } = {
    state: 'suspended',
    resume: () => {
      resumeCalls += 1;
      return new Promise<void>((resolve) => {
        resolveResume = () => {
          mockCtx.state = 'running';
          resolve();
        };
      });
    },
  };

  // Two rapid steps arrive while hardware AudioContext is waking up (45ms resume latency)
  dispatcher.dispatch(mockCtx, () => events.push('left-1'));
  clockMs += 20;
  dispatcher.dispatch(mockCtx, () => events.push('right-2'));
  assert.equal(resumeCalls, 1, 'only one resume() call should be in flight');
  assert.deepEqual(events, [], 'nothing plays before AudioContext transitions to running');

  clockMs += 25;
  resolveResume!();
  await Promise.resolve();
  await Promise.resolve();

  assert.deepEqual(events, ['right-2'], 'latest takeoff footstep is rescued without double-firing');
});

test('createCoalescedAudioDispatcher discards stale footsteps if AudioContext stays locked past freshness window', async () => {
  let clockMs = 5000;
  const dispatcher = createCoalescedAudioDispatcher(() => clockMs, 240);
  const events: string[] = [];

  let resolveResume: (() => void) | null = null;
  const mockCtx: { state: string; resume: () => Promise<void> } = {
    state: 'interrupted', // iOS Safari post-video state
    resume: () =>
      new Promise<void>((resolve) => {
        resolveResume = () => {
          mockCtx.state = 'running';
          resolve();
        };
      }),
  };

  dispatcher.dispatch(mockCtx, () => events.push('stale-step'));
  clockMs += 450; // Exceeds 240ms freshness window
  resolveResume!();
  await Promise.resolve();
  await Promise.resolve();

  assert.deepEqual(events, [], 'stale footsteps (>240ms old) must not fire late out of sync');
});

test('Great Hall takeoff emits first stone footstep promptly within ~0.35m of standstill with zero idle or micro-nudge spam', () => {
  const state = createGreatHallNavigationState();

  // 1. Standing completely still after film ends emits zero phantom footsteps
  for (let i = 0; i < 60; i++) {
    const idleRes = stepGreatHallState(state, 0.033);
    assert.equal(idleRes.footstepSide, null, 'idle Odysseus must never emit phantom footsteps');
  }

  // 2. Takeoff from standstill emits first left boot strike within <= 0.38m of travel (instead of lagging 1.18m)
  const startZ = state.wizardZ;
  applyGreatHallScrollThrust(state, 1.4, null);
  let firstStepDistM: number | null = null;
  let firstStepSide: 'left' | 'right' | null = null;
  let secondStepDistM: number | null = null;

  for (let i = 0; i < 60; i++) {
    if (i % 6 === 0) applyGreatHallScrollThrust(state, 1.4, null);
    const res = stepGreatHallState(state, 0.016);
    if (res.footstepSide) {
      const dist = Math.abs(state.wizardZ - startZ);
      if (firstStepDistM === null) {
        firstStepDistM = dist;
        firstStepSide = res.footstepSide;
      } else if (secondStepDistM === null) {
        secondStepDistM = dist;
        assert.equal(res.footstepSide, 'right', 'second step alternates cleanly to right boot');
        break;
      }
    }
  }

  assert.equal(firstStepSide, 'left');
  assert.ok(
    firstStepDistM !== null && firstStepDistM <= 0.42,
    `Expected prompt first takeoff step <= 0.42m, got ${firstStepDistM}`
  );
  assert.ok(
    secondStepDistM !== null && secondStepDistM - firstStepDistM! >= 1.05,
    `Subsequent continuous stride should keep full ~1.18m spacing, got ${secondStepDistM! - firstStepDistM!}`
  );

  // 3. Coming to a full stop re-primes the next takeoff without spamming on tiny micro-nudges
  state.targetWizardX = state.wizardX;
  state.targetWizardZ = state.wizardZ;
  state.walkSpeedMps = 0;
  stepGreatHallState(state, 0.05);

  const stopZ = state.wizardZ;
  // Tiny 0.05m nudge (< ~0.31m threshold) must NOT emit a step
  state.targetWizardZ = stopZ - 0.05;
  let microStepFired = false;
  for (let i = 0; i < 20; i++) {
    const r = stepGreatHallState(state, 0.02);
    if (r.footstepSide) microStepFired = true;
  }
  assert.equal(microStepFired, false, 'tiny 5cm micro-nudge must not spam a footstep');

  // Resuming a real takeoff walk emits the next step promptly within <= 0.42m from stopZ
  applyGreatHallScrollThrust(state, 1.4, null);
  let relaunchDistM: number | null = null;
  for (let i = 0; i < 40; i++) {
    const r = stepGreatHallState(state, 0.016);
    if (r.footstepSide) {
      relaunchDistM = Math.abs(state.wizardZ - stopZ);
      break;
    }
  }
  assert.ok(
    relaunchDistM !== null && relaunchDistM <= 0.42,
    `Expected prompt relaunch step <= 0.42m from stopZ, got ${relaunchDistM}`
  );
});

test('Subject Chamber takeoff also emits first stone footstep promptly within ~0.35m from standstill', () => {
  const st = createSubjectChamberNavigationState();
  const startZ = st.wizardZ;
  applyChamberScrollThrust(st, 1.5);

  let firstDist: number | null = null;
  for (let i = 0; i < 45; i++) {
    const r = stepSubjectChamberState(st, 0.016);
    if (r.footstepSide) {
      firstDist = Math.abs(st.wizardZ - startZ);
      break;
    }
  }
  assert.ok(
    firstDist !== null && firstDist <= 0.42,
    `Expected prompt Subject Chamber takeoff step <= 0.42m, got ${firstDist}`
  );
});

test('computeFootstepAcousticProfile keeps rich vaulted echo indoors, tapers across doorway, and eliminates echo completely outdoors', () => {
  const indoor = computeFootstepAcousticProfile(0, 0);
  assert.ok(indoor.reverbSendGain >= 0.7, `Indoor Great Hall footsteps should carry vaulted reverb, got ${indoor.reverbSendGain}`);

  const doorway = computeFootstepAcousticProfile(0.35, 0);
  assert.ok(
    doorway.reverbSendGain > 0 && doorway.reverbSendGain < indoor.reverbSendGain,
    `Doorway threshold should taper reverb smoothly (${doorway.reverbSendGain} vs ${indoor.reverbSendGain})`
  );

  const porch = computeFootstepAcousticProfile(0.75, 0.5);
  assert.equal(porch.reverbSendGain, 0, 'Stepping outside onto the porch must eliminate cathedral echo');

  const courtyard = computeFootstepAcousticProfile(1, 1);
  assert.equal(courtyard.reverbSendGain, 0, 'Outdoor courtyard footsteps must have strictly zero cathedral echo');
  assert.ok(
    courtyard.dryBusGain <= 0.7 && courtyard.dryBusGain >= 0.55 && courtyard.dryBusGain < indoor.dryBusGain,
    `Outdoor footsteps should be gently softer than indoor hall footsteps (${courtyard.dryBusGain} vs ${indoor.dryBusGain})`
  );
  assert.ok(courtyard.thudGainScale >= 1.4, 'Outdoor footsteps should emphasize a warm grounded boot thump');
  assert.ok(courtyard.thudDecaySec > indoor.thudDecaySec, 'Outdoor thump should have rounded body');
  assert.ok(courtyard.heelGainScale <= 0.4 && courtyard.heelFreqScale <= 0.55, 'Outdoor heel click should stay subtle and low-mid');
  assert.ok(courtyard.gritGainScale <= 0.5, 'Outdoor noise grit should stay restrained so the boot thump leads cleanly');
});

