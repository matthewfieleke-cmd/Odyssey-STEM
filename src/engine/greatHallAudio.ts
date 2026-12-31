/**
 * Cinema-Matched Soundscape & Vaulted Cathedral Stone Footsteps for Odyssey:
 *   • Gentle orchestral hall background score (`/assets/odyssey_hall_score_loop.mp3` extracted &
 *     cross-faded from `Odyssey-Intro-55s.mp4`) — ZERO low oscillator drone or distracting buzz!
 *   • Prominent, realistic echoing stone footsteps (`ConvolverNode` 2.15s stereo vaulted limestone
 *     cathedral impulse response + 3-layer leather heel click, sole weight, and stone grit) sitting
 *     cleanly on top of the gentle background music
 *   • Central floor sigil card-conjuring harmonic swell when Odysseus waves his sun-staff
 *   • 4.0-second film-matched `Odysseus -> Golden-Teal Vortex -> Odie` transformation score
 */

import { registerManagedAudioContext } from './mediaLifecycle';

let hallAudioCtx: AudioContext | null = null;
let sharedPinkNoise: AudioBuffer | null = null;
let sharedCathedralIr: AudioBuffer | null = null;
let sharedConvolver: ConvolverNode | null = null;
let hasSessionAudioUnlock = false;
let gestureHealerAttached = false;

export interface ResumableAudioLike {
  readonly state: string;
  resume: () => Promise<void>;
}

/**
 * Pure, deterministic dispatcher that runs `playFn` synchronously when the AudioContext
 * is already `'running'`, or—when the context is `'suspended'`/`'interrupted'` right as
 * Odysseus takes off—awaits `ctx.resume()` and fires the latest pending footstep as soon
 * as hardware playback opens (within `maxFreshnessMs`), coalescing duplicates and
 * dropping stale events so footsteps neither vanish nor burst out of sync.
 */
export function createCoalescedAudioDispatcher(
  nowMs: () => number = () =>
    typeof performance !== 'undefined' ? performance.now() : Date.now(),
  maxFreshnessMs = 240
) {
  let pendingPlay: (() => void) | null = null;
  let pendingQueuedAtMs = 0;
  let resumeInFlight = false;

  return {
    dispatch(ctx: ResumableAudioLike, playFn: () => void): void {
      if (ctx.state === 'running') {
        pendingPlay = null;
        playFn();
        return;
      }

      pendingPlay = playFn;
      pendingQueuedAtMs = nowMs();

      if (resumeInFlight) return;
      resumeInFlight = true;

      let resumePromise: Promise<void>;
      try {
        resumePromise = Promise.resolve(ctx.resume());
      } catch {
        resumeInFlight = false;
        pendingPlay = null;
        return;
      }

      void resumePromise
        .then(() => {
          resumeInFlight = false;
          const fn = pendingPlay;
          const ageMs = nowMs() - pendingQueuedAtMs;
          pendingPlay = null;
          if (fn && ctx.state === 'running' && ageMs <= maxFreshnessMs) {
            fn();
          }
        })
        .catch(() => {
          resumeInFlight = false;
          pendingPlay = null;
        });
    },
    clear(): void {
      pendingPlay = null;
    },
  };
}

function playSilentUnlockPulse(ctx: AudioContext): void {
  try {
    const silentBuf = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = silentBuf;
    const zeroGain = ctx.createGain();
    zeroGain.gain.value = 0;
    src.connect(zeroGain);
    zeroGain.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore restricted context errors prior to activation
  }
}

function ensureGlobalGestureAudioHealer(): void {
  if (gestureHealerAttached || typeof window === 'undefined') return;
  gestureHealerAttached = true;

  const healOnGesture = () => {
    hasSessionAudioUnlock = true;
    const ctx = hallAudioCtx ?? getCtx(true);
    if (!ctx) return;
    getCathedralConvolver(ctx);
    getPinkNoise(ctx);
    if (ctx.state !== 'running') {
      playSilentUnlockPulse(ctx);
      void ctx.resume().catch(() => {});
    }
  };

  const opts: AddEventListenerOptions = { capture: true, passive: true };
  window.addEventListener('pointerdown', healOnGesture, opts);
  window.addEventListener('pointerup', healOnGesture, opts);
  window.addEventListener('touchend', healOnGesture, opts);
  window.addEventListener('keydown', healOnGesture, opts);
  window.addEventListener('click', healOnGesture, opts);
}

function getCtx(fromUserGesture = false): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!fromUserGesture && !hasSessionAudioUnlock) {
    if (typeof navigator !== 'undefined' && 'userActivation' in navigator) {
      const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
        .userActivation;
      if (ua && ua.hasBeenActive === false) {
        return null;
      }
    }
  }
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!hallAudioCtx || hallAudioCtx.state === 'closed') {
    hallAudioCtx = new Ctor();
    registerManagedAudioContext(hallAudioCtx);
    sharedPinkNoise = null;
    sharedCathedralIr = null;
    sharedConvolver = null;
  }
  return hallAudioCtx;
}

function getPinkNoise(ctx: AudioContext): AudioBuffer {
  if (sharedPinkNoise && sharedPinkNoise.sampleRate === ctx.sampleRate) {
    return sharedPinkNoise;
  }
  const len = Math.floor(ctx.sampleRate * 2.0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const out = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    out[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.1848) * 0.16));
  }
  sharedPinkNoise = buf;
  return buf;
}

/**
 * Builds and caches a 2.15-second stereo Vaulted Limestone Cathedral Impulse Response
 * with discrete early stone pier/vault slapback reflections + warm air-damped reverb tail.
 */
function getCathedralConvolver(ctx: AudioContext): ConvolverNode {
  if (sharedConvolver && sharedCathedralIr && sharedCathedralIr.sampleRate === ctx.sampleRate) {
    return sharedConvolver;
  }

  const durationSec = 2.15;
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * durationSec);
  const ir = ctx.createBuffer(2, len, sr);
  const left = ir.getChannelData(0);
  const right = ir.getChannelData(1);

  // Discrete early limestone reflections off nearby clustered Gothic piers & quadripartite vault ribs
  const earlyTaps: Array<{ ms: number; ampL: number; ampR: number }> = [
    { ms: 23, ampL: 0.52, ampR: 0.24 },
    { ms: 47, ampL: 0.26, ampR: 0.48 },
    { ms: 79, ampL: 0.36, ampR: 0.20 },
    { ms: 114, ampL: 0.19, ampR: 0.33 },
    { ms: 158, ampL: 0.24, ampR: 0.22 },
    { ms: 212, ampL: 0.16, ampR: 0.18 },
  ];

  let seed = 424242;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };

  for (const tap of earlyTaps) {
    const idx = Math.floor((tap.ms / 1000) * sr);
    const burstSamples = Math.floor(0.008 * sr);
    for (let k = 0; k < burstSamples && idx + k < len; k++) {
      const w = 1 - k / burstSamples;
      left[idx + k] += rand() * tap.ampL * w;
      right[idx + k] += rand() * tap.ampR * w;
    }
  }

  // Smooth air-absorbed diffuse cathedral reverb tail (low-passed progressively over time)
  let lpL = 0;
  let lpR = 0;
  for (let i = Math.floor(0.025 * sr); i < len; i++) {
    const t = i / sr;
    const env = Math.exp(-2.45 * t) * Math.min(1, (t - 0.025) / 0.045);
    // Progressive high-frequency stone & air damping
    const alpha = Math.max(0.08, 0.42 - t * 0.15);
    lpL += alpha * (rand() - lpL);
    lpR += alpha * (rand() - lpR);
    left[i] += lpL * env * 0.36;
    right[i] += lpR * env * 0.36;
  }

  const conv = ctx.createConvolver();
  conv.buffer = ir;
  conv.connect(ctx.destination);
  sharedCathedralIr = ir;
  sharedConvolver = conv;
  return conv;
}

export interface FootstepAcousticProfile {
  /** Cathedral convolver send gain (`0` outdoors -> completely dry open-air footsteps, zero echo!). */
  readonly reverbSendGain: number;
  /** Direct dry boot-strike bus gain. */
  readonly dryBusGain: number;
  /** Heel-click frequency multiplier (softer, warmer weathered stone outdoors vs ringing hall marble). */
  readonly heelFreqScale: number;
  /** Heel-click peak gain multiplier (attenuated outdoors so steps aren't sharp/staccato). */
  readonly heelGainScale: number;
  /** Heel-click attack time in seconds (gentler onset outdoors). */
  readonly heelAttackSec: number;
  /** Heel-click decay duration in seconds (less abrupt outdoors). */
  readonly heelDecaySec: number;
  /** Heel bandpass Q (broader natural leather/stone brush outdoors). */
  readonly heelQ: number;
  /** Boot-sole body attack time in seconds. */
  readonly thudAttackSec: number;
  /** Boot-sole body decay duration in seconds (rounder, unhurried outdoor weight). */
  readonly thudDecaySec: number;
  /** Boot-sole body gain multiplier. */
  readonly thudGainScale: number;
  /** Heel-to-toe sole-roll scuff duration in seconds (longer smooth brush outdoors eliminates staccato ticks). */
  readonly gritDecaySec: number;
  /** Heel-to-toe sole-roll peak swell time in seconds. */
  readonly gritAttackSec: number;
  /** Heel-to-toe sole-roll gain multiplier. */
  readonly gritGainScale: number;
  /** Heel-to-toe bandpass Q (broad organic surface texture outdoors). */
  readonly gritQ: number;
}

/**
 * Pure acoustic cross-fade between the vaulted Gothic Great Hall (`outdoorFactor01 = 0`) and the
 * open-air Abbey Courtyard (`outdoorFactor01 = 1`, zero cathedral echo with a warm, grounded boot thump).
 */
export function computeFootstepAcousticProfile(
  outdoorFactor01: number,
  sprintBlend01 = 0
): FootstepAcousticProfile {
  const out = Math.max(0, Math.min(1, Number.isFinite(outdoorFactor01) ? outdoorFactor01 : 0));
  const sprint = Math.max(0, Math.min(1, Number.isFinite(sprintBlend01) ? sprintBlend01 : 0));
  // Taper cathedral echo smoothly across the open doorway threshold and cut cleanly to 0 outside (`out >= 0.72`)
  const indoorEcho01 = out >= 0.72 ? 0 : Math.pow(1 - out / 0.72, 1.35);
  return {
    reverbSendGain: indoorEcho01 > 0.005 ? (0.74 + sprint * 0.08) * indoorEcho01 : 0,
    dryBusGain: 0.95 - out * 0.04,
    heelFreqScale: 1 - out * 0.50,
    heelGainScale: 1 - out * 0.65,
    heelAttackSec: 0.003 + out * 0.003,
    heelDecaySec: 0.032 + out * 0.012,
    heelQ: 2.4 - out * 1.25,
    thudAttackSec: 0.008 - out * 0.002,
    thudDecaySec: 0.095 + out * 0.022,
    thudGainScale: 1 + out * 0.52,
    gritAttackSec: 0.014 - out * 0.002,
    gritDecaySec: 0.135 - out * 0.048,
    gritGainScale: 1 - out * 0.58,
    gritQ: 1.4 - out * 0.35,
  };
}

export class GreatHallSoundscapeController {
  private running = false;
  private userUnlocked = hasSessionAudioUnlock;
  private readonly footstepDispatcher = createCoalescedAudioDispatcher();

  private isUnlocked(): boolean {
    return this.userUnlocked || hasSessionAudioUnlock || hallAudioCtx?.state === 'running';
  }

  /**
   * Call synchronously inside a user click/tap/key/gamepad handler (such as "Begin Odyssey",
   * "Skip Intro", or movement controls) to immediately instantiate, hardware-unlock (via a
   * silent 1-sample buffer + `resume()`), and pre-warm the 2.15s cathedral convolver & pink
   * noise buffer—so footsteps play on frame 1 when the 55-second intro film finishes even if
   * the player's very first post-film input is a mouse-wheel scroll!
   */
  public markUserUnlocked(fromUserGesture = true): void {
    this.userUnlocked = true;
    hasSessionAudioUnlock = true;
    ensureGlobalGestureAudioHealer();
    if (!fromUserGesture) return;
    const ctx = getCtx(true);
    if (!ctx) return;
    getCathedralConvolver(ctx);
    getPinkNoise(ctx);
    if (ctx.state !== 'running') {
      playSilentUnlockPulse(ctx);
      void ctx.resume().catch(() => {});
    }
  }

  /**
   * Unlocks and warms the Web Audio cathedral acoustic bus without playing any looping background
   * music after the 55-second intro film—letting leather-on-limestone echoing footsteps and
   * subtle portal, sigil-conjure, and Odie chimes define the quiet vaulted space.
   */
  public startAmbient(muted: boolean, fromUserGesture = true): void {
    if (fromUserGesture) {
      this.userUnlocked = true;
      hasSessionAudioUnlock = true;
      ensureGlobalGestureAudioHealer();
    }
    if (muted || !this.isUnlocked()) return;
    const ctx = getCtx(fromUserGesture);
    if (!ctx) return;
    // Pre-build the 2.15s vaulted cathedral convolver & 2.0s pink noise buffer so first footstep & Odie vortex run hitch-free
    getCathedralConvolver(ctx);
    getPinkNoise(ctx);
    if (ctx.state !== 'running') {
      if (fromUserGesture) {
        playSilentUnlockPulse(ctx);
      }
      void ctx.resume().catch(() => {});
    }
    this.running = true;
  }

  public syncMute(muted: boolean): void {
    if (muted) {
      this.stopAmbient();
    } else if (!this.running && this.isUnlocked()) {
      this.startAmbient(false, false);
    }
  }

  public stopAmbient(): void {
    this.running = false;
    this.footstepDispatcher.clear();
  }

  /**
   * Plays a crisp, dignified leather-boot footstep on polished limestone flagstones with
   * authentic 2.15-second vaulted cathedral stone reverberation indoors, transitioning smoothly
   * to soft, grounded open-air footsteps outside in the Abbey Courtyard (`outdoorFactor01 -> 1`).
   */
  public playStoneFootstep(
    side: 'left' | 'right',
    speedNorm01: number,
    muted: boolean,
    sprintBlend01 = 0,
    outdoorFactor01 = 0
  ): void {
    if (muted || !this.isUnlocked()) return;
    const ctx = getCtx(false);
    if (!ctx) return;

    this.footstepDispatcher.dispatch(ctx, () => {
      this.synthesizeStoneFootstep(ctx, side, speedNorm01, sprintBlend01, outdoorFactor01);
    });
  }

  private synthesizeStoneFootstep(
    ctx: AudioContext,
    side: 'left' | 'right',
    speedNorm01: number,
    sprintBlend01: number,
    outdoorFactor01: number
  ): void {
    const now = ctx.currentTime + 0.004;
    const sprint = Math.max(0, Math.min(1, sprintBlend01));
    const acoustics = computeFootstepAcousticProfile(outdoorFactor01, sprint);
    const vel = Math.max(0.48, Math.min(1.12, 0.38 + speedNorm01 * 0.62 + sprint * 0.14));
    const jitter = 0.96 + Math.random() * 0.08;

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(acoustics.dryBusGain, now);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(side === 'left' ? -0.14 : 0.14, now);
      dryBus.connect(panner);
      panner.connect(ctx.destination);
    } else {
      dryBus.connect(ctx.destination);
    }

    // Only feed the 2.15s vaulted cathedral convolver when indoors (ZERO echo in open-air courtyard!)
    let reverbSend: GainNode | null = null;
    if (acoustics.reverbSendGain > 0.005) {
      reverbSend = ctx.createGain();
      reverbSend.gain.setValueAtTime(acoustics.reverbSendGain, now);
      reverbSend.connect(getCathedralConvolver(ctx));
    }

    const pink = getPinkNoise(ctx);

    // Layer 1: Boot heel contact (crisp click on hall flagstones / gentler, rounder leather-on-stone outdoors)
    {
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = pink;
      const clickBp = ctx.createBiquadFilter();
      clickBp.type = 'bandpass';
      clickBp.Q.value = acoustics.heelQ;
      clickBp.frequency.setValueAtTime(
        ((side === 'left' ? 1760 : 1940) + sprint * 180) * acoustics.heelFreqScale * jitter,
        now
      );

      const clickEnv = ctx.createGain();
      clickEnv.gain.setValueAtTime(0.0001, now);
      clickEnv.gain.linearRampToValueAtTime(
        0.24 * acoustics.heelGainScale * vel,
        now + acoustics.heelAttackSec
      );
      clickEnv.gain.exponentialRampToValueAtTime(0.0001, now + acoustics.heelDecaySec);

      clickSrc.connect(clickBp);
      clickBp.connect(clickEnv);
      clickEnv.connect(dryBus);
      if (reverbSend) clickEnv.connect(reverbSend);
      clickSrc.start(now, side === 'left' ? 0.15 : 0.85, acoustics.heelDecaySec + 0.012);
      clickSrc.stop(now + acoustics.heelDecaySec + 0.014);
    }

    // Layer 2: Weighted boot sole & ground thump (`108 Hz -> 48 Hz` hall / warm grounded `118 Hz -> 42 Hz` thump outdoors)
    {
      const thud = ctx.createOscillator();
      thud.type = 'triangle';
      const isDryOutdoor = acoustics.reverbSendGain <= 0.005;
      const baseHz = ((side === 'left' ? 106 : 114) + (isDryOutdoor ? 8 : 0) + sprint * 8) * jitter;
      thud.frequency.setValueAtTime(baseHz, now + 0.003);
      thud.frequency.exponentialRampToValueAtTime(
        isDryOutdoor ? 42 : 48,
        now + acoustics.thudDecaySec * 0.9
      );

      const thudLp = ctx.createBiquadFilter();
      thudLp.type = 'lowpass';
      thudLp.frequency.setValueAtTime(isDryOutdoor ? 245 : 295, now);

      const thudEnv = ctx.createGain();
      thudEnv.gain.setValueAtTime(0.0001, now + 0.002);
      thudEnv.gain.linearRampToValueAtTime(
        0.18 * acoustics.thudGainScale * vel,
        now + 0.002 + acoustics.thudAttackSec
      );
      thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + acoustics.thudDecaySec);

      thud.connect(thudLp);
      thudLp.connect(thudEnv);
      thudEnv.connect(dryBus);
      if (reverbSend) thudEnv.connect(reverbSend);
      thud.start(now + 0.002);
      thud.stop(now + acoustics.thudDecaySec + 0.01);
    }

    // Layer 3: Subtle stone sole settle (prominent indoors / restrained warm low-mid settle outdoors so thump leads cleanly!)
    {
      const gritSrc = ctx.createBufferSource();
      gritSrc.buffer = pink;
      const gritBp = ctx.createBiquadFilter();
      gritBp.type = 'bandpass';
      gritBp.Q.value = acoustics.gritQ;
      const isDryOutdoor = acoustics.reverbSendGain <= 0.005;
      const gritStartHz = (side === 'left' ? 680 : 750) * (isDryOutdoor ? 0.56 : 1) * jitter;
      const gritEndHz = (isDryOutdoor ? 185 : 380) + sprint * 90;
      gritBp.frequency.setValueAtTime(gritStartHz, now + 0.008);
      gritBp.frequency.exponentialRampToValueAtTime(gritEndHz, now + acoustics.gritDecaySec);

      const gritEnv = ctx.createGain();
      gritEnv.gain.setValueAtTime(0.0001, now + 0.008);
      gritEnv.gain.linearRampToValueAtTime(
        (0.12 + sprint * 0.045) * acoustics.gritGainScale * vel,
        now + 0.008 + acoustics.gritAttackSec
      );
      gritEnv.gain.exponentialRampToValueAtTime(0.0001, now + acoustics.gritDecaySec);

      gritSrc.connect(gritBp);
      gritBp.connect(gritEnv);
      gritEnv.connect(dryBus);
      if (reverbSend) gritEnv.connect(reverbSend);
      gritSrc.start(now + 0.008, side === 'left' ? 0.42 : 1.18, acoustics.gritDecaySec + 0.015);
      gritSrc.stop(now + acoustics.gritDecaySec + 0.02);
    }
  }

  /**
   * Warm arcane doorway resonance when stepping through an open Gothic subject portal.
   */
  public playArchwayThresholdChime(muted: boolean): void {
    if (muted) return;
    const ctx = getCtx(false);
    if (!ctx) return;
    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + 0.01;
    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(0.45, now);
    reverbSend.connect(getCathedralConvolver(ctx));

    const notes = [293.66, 440.0, 587.33];
    notes.forEach((hz, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.032 - idx * 0.006, t + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      osc.connect(env);
      env.connect(ctx.destination);
      env.connect(reverbSend);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  /**
   * Radiant sun-staff invocation chord when Odysseus steps onto the Central Floor Sigil
   * to conjure the floating curved 3D arc of Subtopic cards!
   */
  public playCardConjureChime(muted: boolean): void {
    if (muted || !this.isUnlocked()) return;
    const ctx = getCtx(false);
    if (!ctx) return;
    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + 0.01;
    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(0.55, now);
    reverbSend.connect(getCathedralConvolver(ctx));

    const notes = [293.66, 369.99, 440.0, 587.33, 880.0];
    notes.forEach((hz, idx) => {
      const t = now + idx * 0.085;
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz, t);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(idx === 0 ? 0.038 : 0.024, t + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(env);
      env.connect(ctx.destination);
      env.connect(reverbSend);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }
}

interface WingFlapOptions {
  gain: number;
  pitchScale: number;
  durationSec: number;
  noiseOffsetSec: number;
}

/**
 * Synthesizes one realistic feathered wingbeat with two layered acoustic components:
 *   1. Warm aerodynamic downstroke air-displacement thump (380 Hz -> 135 Hz)
 *   2. Crisp feathered primary-tip whoosh (+16ms offset, 1140 Hz -> 360 Hz)
 * Both feed the dry bus and the vaulted cathedral convolver so wingbeats breathe naturally in the chamber.
 */
function scheduleRealisticWingFlap(
  ctx: AudioContext,
  pink: AudioBuffer,
  master: GainNode,
  reverbSend: GainNode,
  startSec: number,
  opts: WingFlapOptions,
  nodes: AudioScheduledSourceNode[]
): void {
  const { gain, pitchScale, durationSec, noiseOffsetSec } = opts;
  const bufLen = pink.duration;

  // Layer 1: Aerodynamic downstroke air-displacement body thump
  const body = ctx.createBufferSource();
  body.buffer = pink;
  const bodyBp = ctx.createBiquadFilter();
  bodyBp.type = 'bandpass';
  bodyBp.Q.value = 1.45;
  bodyBp.frequency.setValueAtTime(380 * pitchScale, startSec);
  bodyBp.frequency.exponentialRampToValueAtTime(135 * pitchScale, startSec + durationSec * 0.88);

  const bodyEnv = ctx.createGain();
  bodyEnv.gain.setValueAtTime(0.0001, startSec);
  bodyEnv.gain.linearRampToValueAtTime(gain * 0.92, startSec + 0.036);
  bodyEnv.gain.exponentialRampToValueAtTime(0.0001, startSec + durationSec);

  body.connect(bodyBp);
  bodyBp.connect(bodyEnv);
  bodyEnv.connect(master);
  bodyEnv.connect(reverbSend);
  const bodyOffset = ((noiseOffsetSec % bufLen) + bufLen) % Math.max(0.1, bufLen - durationSec - 0.05);
  body.start(startSec, bodyOffset, durationSec + 0.02);
  body.stop(startSec + durationSec + 0.03);
  nodes.push(body);

  // Layer 2: Feathered primary-tip whoosh slightly trailing the downstroke crest
  const whooshStart = startSec + 0.016;
  const whooshDur = durationSec * 0.84;
  const whoosh = ctx.createBufferSource();
  whoosh.buffer = pink;
  const whooshBp = ctx.createBiquadFilter();
  whooshBp.type = 'bandpass';
  whooshBp.Q.value = 2.1;
  whooshBp.frequency.setValueAtTime(1140 * pitchScale, whooshStart);
  whooshBp.frequency.exponentialRampToValueAtTime(360 * pitchScale, whooshStart + whooshDur * 0.86);

  const whooshEnv = ctx.createGain();
  whooshEnv.gain.setValueAtTime(0.0001, whooshStart);
  whooshEnv.gain.linearRampToValueAtTime(gain * 0.68, whooshStart + 0.028);
  whooshEnv.gain.exponentialRampToValueAtTime(0.0001, whooshStart + whooshDur);

  whoosh.connect(whooshBp);
  whooshBp.connect(whooshEnv);
  whooshEnv.connect(master);
  whooshEnv.connect(reverbSend);
  const whooshOffset = (((noiseOffsetSec + 0.63) % bufLen) + bufLen) % Math.max(0.1, bufLen - whooshDur - 0.05);
  whoosh.start(whooshStart, whooshOffset, whooshDur + 0.02);
  whoosh.stop(whooshStart + whooshDur + 0.03);
  nodes.push(whoosh);
}

/**
 * Schedules the ~2.95-second film-matched in-world 3D `Odysseus -> Golden-Teal Vortex -> Odie Card Dive` score:
 *   • 0.0s - 0.8s: Sun-staff invocation & warm D-major9 chord swell
 *   • 0.25s - 2.1s: Helical golden-teal plasma & feather vortex shimmer
 *   • 1.2s - 2.9s: Crystalline emergence chime + Odie's soaring wingbeats into the card
 */
export function playWizardToTernAudioSequence(muted: boolean): () => void {
  if (muted) return () => {};
  const ctx = getCtx(false);
  if (!ctx) return () => {};
  if (ctx.state !== 'running') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);
  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.32, now);
  reverbSend.connect(getCathedralConvolver(ctx));
  const nodes: AudioScheduledSourceNode[] = [];
  const pink = getPinkNoise(ctx);

  const chord = [146.83, 220.0, 293.66, 369.99, 440.0];
  chord.forEach((hz, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, now + 0.03);
    osc.frequency.exponentialRampToValueAtTime(hz * 1.008, now + 1.9);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 0.03);
    env.gain.linearRampToValueAtTime(i === 0 ? 0.032 : 0.015, now + 0.28 + i * 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);

    osc.connect(env);
    env.connect(master);
    osc.start(now + 0.03);
    osc.stop(now + 2.4);
    nodes.push(osc);
  });

  {
    const swirl = ctx.createBufferSource();
    swirl.buffer = pink;
    swirl.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.1;
    bp.frequency.setValueAtTime(280, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(1380, now + 1.65);
    bp.frequency.exponentialRampToValueAtTime(540, now + 2.6);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 0.22);
    env.gain.linearRampToValueAtTime(0.085, now + 1.25);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.65);

    swirl.connect(bp);
    bp.connect(env);
    env.connect(master);
    swirl.start(now + 0.22);
    swirl.stop(now + 2.7);
    nodes.push(swirl);
  }

  const sparkleNotes = [587.33, 739.99, 880.0, 1174.66];
  sparkleNotes.forEach((hz, idx) => {
    const t = now + 1.18 + idx * 0.065;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.025, t + 0.022);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + 0.76);
    nodes.push(osc);
  });

  // 4 layered feathered wingbeats as Odie launches out of the vortex and dives into the card
  [
    { sec: 1.26, gain: 0.135, pitch: 1.06, dur: 0.25 },
    { sec: 1.62, gain: 0.145, pitch: 1.00, dur: 0.26 },
    { sec: 1.98, gain: 0.135, pitch: 0.94, dur: 0.25 },
    { sec: 2.34, gain: 0.110, pitch: 0.89, dur: 0.23 },
  ].forEach((beat, idx) => {
    scheduleRealisticWingFlap(
      ctx,
      pink,
      master,
      reverbSend,
      now + beat.sec,
      {
        gain: beat.gain,
        pitchScale: beat.pitch,
        durationSec: beat.dur,
        noiseOffsetSec: idx * 0.31,
      },
      nodes
    );
  });

  return () => {
    const t = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      reverbSend.gain.cancelScheduledValues(t);
      reverbSend.gain.setValueAtTime(Math.max(0.0001, reverbSend.gain.value), t);
      reverbSend.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // Ignore
        }
      });
      try {
        master.disconnect();
        reverbSend.disconnect();
      } catch {
        // Ignore
      }
    }, 110);
  };
}

/**
 * Schedules the ~2.85-second return flight audio sequence (`Odie card emergence -> soaring wingbeats -> Odysseus reformation`):
 *   • 0.08s - 1.75s: 5 rhythmic feathered flapping wingbeats + airy glide slipstream echoing in the chamber
 *   • 1.08s - 2.52s: Reverse golden-turquoise reformation vortex swirl
 *   • 1.34s - 2.78s: Warm descending D-major9 reformation chord as Odysseus materializes
 */
export function playTernToWizardAudioSequence(muted: boolean): () => void {
  if (muted) return () => {};
  const ctx = getCtx(false);
  if (!ctx) return () => {};
  if (ctx.state !== 'running') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);
  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.36, now);
  reverbSend.connect(getCathedralConvolver(ctx));
  const nodes: AudioScheduledSourceNode[] = [];
  const pink = getPinkNoise(ctx);

  // 1. Five distinct rhythmic flapping wingbeats across Odie's emergence & extended swoop
  //    (brisk emergence flaps -> strong soaring strokes -> broad braking flare into the vortex)
  [
    { sec: 0.08, gain: 0.145, pitch: 1.08, dur: 0.24 },
    { sec: 0.42, gain: 0.160, pitch: 1.02, dur: 0.26 },
    { sec: 0.78, gain: 0.165, pitch: 0.97, dur: 0.27 },
    { sec: 1.14, gain: 0.155, pitch: 0.92, dur: 0.27 },
    { sec: 1.50, gain: 0.135, pitch: 0.85, dur: 0.29 },
  ].forEach((beat, idx) => {
    scheduleRealisticWingFlap(
      ctx,
      pink,
      master,
      reverbSend,
      now + beat.sec,
      {
        gain: beat.gain,
        pitchScale: beat.pitch,
        durationSec: beat.dur,
        noiseOffsetSec: 0.15 + idx * 0.29,
      },
      nodes
    );
  });

  // 2. Soft airy glide slipstream underneath the soaring arc (0.12s .. 1.68s)
  {
    const breeze = ctx.createBufferSource();
    breeze.buffer = pink;
    breeze.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(520, now + 0.12);
    bp.frequency.exponentialRampToValueAtTime(780, now + 0.78);
    bp.frequency.exponentialRampToValueAtTime(380, now + 1.66);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 0.12);
    env.gain.linearRampToValueAtTime(0.034, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.68);

    breeze.connect(bp);
    bp.connect(env);
    env.connect(master);
    env.connect(reverbSend);
    breeze.start(now + 0.12);
    breeze.stop(now + 1.72);
    nodes.push(breeze);
  }

  // 3. Reverse golden-turquoise reformation vortex swirl (1.08s .. 2.52s)
  {
    const swirl = ctx.createBufferSource();
    swirl.buffer = pink;
    swirl.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.0;
    bp.frequency.setValueAtTime(1260, now + 1.08);
    bp.frequency.exponentialRampToValueAtTime(620, now + 1.82);
    bp.frequency.exponentialRampToValueAtTime(310, now + 2.50);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 1.08);
    env.gain.linearRampToValueAtTime(0.072, now + 1.58);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.52);

    swirl.connect(bp);
    bp.connect(env);
    env.connect(master);
    swirl.start(now + 1.08);
    swirl.stop(now + 2.56);
    nodes.push(swirl);
  }

  // 4. Warm descending reformation chord as Odysseus materializes from the vortex
  [880.0, 739.99, 587.33, 293.66, 220.0].forEach((hz, idx) => {
    const t = now + 1.34 + idx * 0.13;
    const osc = ctx.createOscillator();
    osc.type = idx >= 3 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(idx >= 3 ? 0.024 : 0.017, t + 0.032);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.82);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + 0.86);
    nodes.push(osc);
  });

  return () => {
    const t = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      reverbSend.gain.cancelScheduledValues(t);
      reverbSend.gain.setValueAtTime(Math.max(0.0001, reverbSend.gain.value), t);
      reverbSend.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    } catch {
      // Ignore
    }
    window.setTimeout(() => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // Ignore
        }
      });
      try {
        master.disconnect();
        reverbSend.disconnect();
      } catch {
        // Ignore
      }
    }, 110);
  };
}

/**
 * Plays a warm, weighty cathedral oak entrance door sound:
 *   • Subtle muted antique-brass sanctuary ring latch click (zero harsh metallic chirp)
 *   • Velvety low-pass filtered seasoned timber & stone hall resonance swell (zero grating noise!)
 */
export function playEntranceDoorSound(opening: boolean, muted: boolean): void {
  if (muted) return;
  const ctx = getCtx(true);
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32, now);
  master.connect(ctx.destination);

  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.28, now);
  const conv = getCathedralConvolver(ctx);
  if (conv) {
    master.connect(reverbSend);
    reverbSend.connect(conv);
  }

  // 1. Soft antique-brass sanctuary latch click (`t = 0.00s` on palm grasp, or `t = 0.85s` latch catch on closing)
  const latchT = opening ? now + 0.01 : now + 0.88;
  const latchOsc = ctx.createOscillator();
  latchOsc.type = 'sine';
  latchOsc.frequency.setValueAtTime(opening ? 320 : 240, latchT);
  latchOsc.frequency.exponentialRampToValueAtTime(opening ? 145 : 105, latchT + 0.075);
  const latchEnv = ctx.createGain();
  latchEnv.gain.setValueAtTime(0.0001, latchT);
  latchEnv.gain.linearRampToValueAtTime(0.12, latchT + 0.008);
  latchEnv.gain.exponentialRampToValueAtTime(0.0001, latchT + 0.095);
  latchOsc.connect(latchEnv);
  latchEnv.connect(master);
  latchOsc.start(latchT);
  latchOsc.stop(latchT + 0.11);

  // 2. Silky low-pass filtered air & massive timber glide (LPF 145 Hz, Q = 0.7 -> warm whoosh, ZERO grating!)
  const noise = getPinkNoise(ctx);
  if (noise) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(opening ? 145 : 125, now + 0.04);
    lp.frequency.exponentialRampToValueAtTime(opening ? 95 : 80, now + 1.05);
    const airEnv = ctx.createGain();
    airEnv.gain.setValueAtTime(0.0001, now + 0.04);
    airEnv.gain.linearRampToValueAtTime(0.075, now + 0.30);
    airEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.10);
    src.connect(lp);
    lp.connect(airEnv);
    airEnv.connect(master);
    src.start(now + 0.04);
    src.stop(now + 1.15);
  }

  // 3. Deep warm seasoned-oak cathedral chest resonance (`62 Hz` + soft fifth `93 Hz`, stately & mellow)
  const swellT = opening ? now + 0.03 : now + 0.86;
  for (const [freqStart, freqEnd, peakGain, dur] of [
    [opening ? 76 : 84, opening ? 46 : 42, opening ? 0.15 : 0.22, opening ? 0.65 : 0.34],
    [opening ? 114 : 126, opening ? 72 : 64, opening ? 0.06 : 0.08, opening ? 0.48 : 0.24],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqStart, swellT);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, swellT + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, swellT);
    env.gain.linearRampToValueAtTime(peakGain, swellT + (opening ? 0.09 : 0.018));
    env.gain.exponentialRampToValueAtTime(0.0001, swellT + dur);
    osc.connect(env);
    env.connect(master);
    osc.start(swellT);
    osc.stop(swellT + dur + 0.03);
  }
}

let courtyardAmbienceNodes: {
  source: AudioBufferSourceNode;
  lfoBasin: OscillatorNode;
  lfoRibbon: OscillatorNode;
  ribbonSource: AudioBufferSourceNode;
  fountainBasinGain: GainNode;
  fountainRibbonGain: GainNode;
  splashBus: GainNode;
  breezeGain: GainNode;
  masterGain: GainNode;
  splashTimer: number | null;
  currentOutdoor: number;
  currentProx: number;
} | null = null;

function scheduleNextFountainSplashlet(): void {
  const nodes = courtyardAmbienceNodes;
  if (!nodes || !hallAudioCtx || hallAudioCtx.state !== 'running') {
    if (nodes) nodes.splashTimer = null;
    return;
  }
  const activeLevel = nodes.currentOutdoor * nodes.currentProx;
  if (activeLevel <= 0.04) {
    nodes.splashTimer = null;
    return;
  }

  const ctx = hallAudioCtx;
  const noise = getPinkNoise(ctx);
  if (!noise) {
    nodes.splashTimer = null;
    return;
  }

  const now = ctx.currentTime;
  const intensity = Math.max(0.18, Math.min(1, activeLevel));

  // Synthesize 1–2 purely organic filtered-noise water splashlets hitting the stone basin pool
  // (ZERO sine oscillators — pure broad-band water-on-water splash bursts so it NEVER beeps!).
  const burstCount = Math.random() < 0.45 ? 2 : 1;
  for (let b = 0; b < burstCount; b++) {
    const startT = now + b * (0.03 + Math.random() * 0.055);
    const dur = 0.026 + Math.random() * 0.044;
    const src = ctx.createBufferSource();
    src.buffer = noise;

    // Gentle randomized bandpass in the natural stone-fountain splash register (`580..1850 Hz`, low Q = zero pitch/beep!)
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    const centerHz = 580 + Math.random() * 1250;
    bp.frequency.setValueAtTime(centerHz, startT);
    bp.frequency.exponentialRampToValueAtTime(
      Math.max(420, centerHz * (0.78 + Math.random() * 0.28)),
      startT + dur
    );
    bp.Q.value = 1.65 + Math.random() * 1.35;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2850;

    const env = ctx.createGain();
    const peak = (0.020 + Math.random() * 0.022) * intensity;
    env.gain.setValueAtTime(0.0001, startT);
    env.gain.linearRampToValueAtTime(peak, startT + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, startT + dur);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime((Math.random() - 0.5) * 0.52, startT);
      env.connect(pan);
      pan.connect(nodes.splashBus);
    } else {
      env.connect(nodes.splashBus);
    }
    const maxOffset = Math.max(0.05, noise.duration - dur - 0.08);
    src.start(startT, Math.random() * maxOffset, dur + 0.02);
  }

  // Organic varied cadence (~75..190ms) for continuous gentle fountain water lapping
  const delayMs = Math.round((75 + Math.random() * 115) / (0.72 + 0.45 * intensity));
  nodes.splashTimer = window.setTimeout(scheduleNextFountainSplashlet, delayMs);
}

/**
 * Smoothly modulates peaceful outdoor courtyard ambience:
 *   • Authentic tiered stone garden fountain (uncorrelated dual-band filtered pink-noise trickle +
 *     organic broad-band water splashlets — ZERO waterfall roar and ZERO electronic/sine beeps!)
 *   • Whisper-soft late-afternoon Cotswold garden breeze
 */
export function setCourtyardAmbienceLevel(
  outdoorBlend01: number,
  distToFountainM: number,
  muted: boolean
): void {
  const clampedOut = muted ? 0 : Math.max(0, Math.min(1, outdoorBlend01));
  if (clampedOut <= 0.01) {
    if (courtyardAmbienceNodes && hallAudioCtx) {
      courtyardAmbienceNodes.currentOutdoor = 0;
      courtyardAmbienceNodes.currentProx = 0;
      if (courtyardAmbienceNodes.splashTimer !== null) {
        window.clearTimeout(courtyardAmbienceNodes.splashTimer);
        courtyardAmbienceNodes.splashTimer = null;
      }
      const now = hallAudioCtx.currentTime;
      courtyardAmbienceNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }
    return;
  }

  const ctx = getCtx(false);
  if (!ctx || ctx.state !== 'running') return;

  if (!courtyardAmbienceNodes) {
    const noise = getPinkNoise(ctx);
    if (!noise) return;

    // Source 1: Warm stone-basin water body (strictly high-passed > 360 Hz to remove waterfall rumble!)
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;

    const basinHp = ctx.createBiquadFilter();
    basinHp.type = 'highpass';
    basinHp.frequency.value = 360;
    const basinBp = ctx.createBiquadFilter();
    basinBp.type = 'bandpass';
    basinBp.frequency.value = 860;
    basinBp.Q.value = 0.72;
    const basinLp = ctx.createBiquadFilter();
    basinLp.type = 'lowpass';
    basinLp.frequency.value = 2350;

    // Gentle slow breathing modulation on the basin water filter & level
    const lfoBasin = ctx.createOscillator();
    lfoBasin.type = 'sine';
    lfoBasin.frequency.value = 0.37;
    const lfoBasinFreqDepth = ctx.createGain();
    lfoBasinFreqDepth.gain.value = 115;
    lfoBasin.connect(lfoBasinFreqDepth);
    lfoBasinFreqDepth.connect(basinBp.frequency);

    const fountainBasinGain = ctx.createGain();
    fountainBasinGain.gain.value = 0.0001;

    // Source 2: Uncorrelated upper-bowl water ribbon shimmer (offset halfway into noise loop)
    const ribbonSource = ctx.createBufferSource();
    ribbonSource.buffer = noise;
    ribbonSource.loop = true;

    const ribbonHp = ctx.createBiquadFilter();
    ribbonHp.type = 'highpass';
    ribbonHp.frequency.value = 1220;
    const ribbonBp = ctx.createBiquadFilter();
    ribbonBp.type = 'bandpass';
    ribbonBp.frequency.value = 2180;
    ribbonBp.Q.value = 1.05;
    const ribbonLp = ctx.createBiquadFilter();
    ribbonLp.type = 'lowpass';
    ribbonLp.frequency.value = 3600;

    const lfoRibbon = ctx.createOscillator();
    lfoRibbon.type = 'sine';
    lfoRibbon.frequency.value = 0.59;
    const lfoRibbonFreqDepth = ctx.createGain();
    lfoRibbonFreqDepth.gain.value = 240;
    lfoRibbon.connect(lfoRibbonFreqDepth);
    lfoRibbonFreqDepth.connect(ribbonBp.frequency);

    const fountainRibbonGain = ctx.createGain();
    fountainRibbonGain.gain.value = 0.0001;

    const splashBus = ctx.createGain();
    splashBus.gain.value = 1.0;

    // Subtle open-air breeze whisper (very quiet and warm so it never reads as rushing water)
    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'lowpass';
    breezeFilter.frequency.value = 290;
    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.0001;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    source.connect(basinHp);
    basinHp.connect(basinBp);
    basinBp.connect(basinLp);
    basinLp.connect(fountainBasinGain);
    fountainBasinGain.connect(masterGain);

    ribbonSource.connect(ribbonHp);
    ribbonHp.connect(ribbonBp);
    ribbonBp.connect(ribbonLp);
    ribbonLp.connect(fountainRibbonGain);
    fountainRibbonGain.connect(masterGain);

    splashBus.connect(masterGain);

    source.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(masterGain);

    masterGain.connect(ctx.destination);
    source.start(0, 0);
    ribbonSource.start(0, noise.duration * 0.47);
    lfoBasin.start();
    lfoRibbon.start();

    courtyardAmbienceNodes = {
      source,
      lfoBasin,
      lfoRibbon,
      ribbonSource,
      fountainBasinGain,
      fountainRibbonGain,
      splashBus,
      breezeGain,
      masterGain,
      splashTimer: null,
      currentOutdoor: 0,
      currentProx: 0,
    };
  }

  const now = ctx.currentTime;
  // Gentle, natural courtyard fountain rolloff: calm & pleasant up close at the stone rim, fades across the gardens
  const linearProx = Math.max(0, Math.min(1, 1 - Math.max(0, distToFountainM - 4.0) / 18.0));
  const fountainProx = linearProx * linearProx;
  courtyardAmbienceNodes.currentOutdoor = clampedOut;
  courtyardAmbienceNodes.currentProx = fountainProx;
  courtyardAmbienceNodes.fountainBasinGain.gain.setTargetAtTime(0.0115 * fountainProx, now, 0.18);
  courtyardAmbienceNodes.fountainRibbonGain.gain.setTargetAtTime(0.0082 * fountainProx, now, 0.18);
  courtyardAmbienceNodes.splashBus.gain.setTargetAtTime(0.46 * fountainProx, now, 0.16);
  courtyardAmbienceNodes.breezeGain.gain.setTargetAtTime(0.0075, now, 0.28);
  courtyardAmbienceNodes.masterGain.gain.setTargetAtTime(clampedOut, now, 0.22);

  if (clampedOut * fountainProx > 0.04 && courtyardAmbienceNodes.splashTimer === null) {
    scheduleNextFountainSplashlet();
  }
}

export function stopCourtyardAmbience(): void {
  if (!courtyardAmbienceNodes) return;
  try {
    if (courtyardAmbienceNodes.splashTimer !== null) {
      window.clearTimeout(courtyardAmbienceNodes.splashTimer);
    }
    courtyardAmbienceNodes.source.stop();
    courtyardAmbienceNodes.ribbonSource.stop();
    courtyardAmbienceNodes.lfoBasin.stop();
    courtyardAmbienceNodes.lfoRibbon.stop();
    courtyardAmbienceNodes.masterGain.disconnect();
  } catch {
    // Ignore
  }
  courtyardAmbienceNodes = null;
}

