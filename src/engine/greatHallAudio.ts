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
    dryBusGain: 0.95 - out * 0.31,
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
   * Soft, muffled, completely echo-free woven wool rug footstep inside Brook Cottage:
   * gentle cushioned low sole thump + warm wool-weave brush (ZERO heel click, ZERO cathedral echo!).
   */
  public playSoftRugFootstep(
    side: 'left' | 'right',
    speedNorm01: number,
    muted: boolean
  ): void {
    if (muted || !this.isUnlocked()) return;
    const ctx = getCtx(false);
    if (!ctx) return;
    this.footstepDispatcher.dispatch(ctx, () => {
      const now = ctx.currentTime + 0.004;
      const vel = Math.max(0.42, Math.min(1.0, 0.35 + speedNorm01 * 0.6));
      const jitter = 0.96 + Math.random() * 0.08;
      const pink = getPinkNoise(ctx);

      const dryBus = ctx.createGain();
      dryBus.gain.setValueAtTime(0.46, now);
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(side === 'left' ? -0.10 : 0.10, now);
        dryBus.connect(panner);
        panner.connect(ctx.destination);
      } else {
        dryBus.connect(ctx.destination);
      }

      // Layer 1: Soft muffled wool-cushioned sole thump (`86 -> 36 Hz`, low-passed <= 175 Hz)
      const thud = ctx.createOscillator();
      thud.type = 'sine';
      thud.frequency.setValueAtTime((side === 'left' ? 84 : 90) * jitter, now);
      thud.frequency.exponentialRampToValueAtTime(36, now + 0.105);
      const thudLp = ctx.createBiquadFilter();
      thudLp.type = 'lowpass';
      thudLp.frequency.value = 175;
      const thudEnv = ctx.createGain();
      thudEnv.gain.setValueAtTime(0.0001, now);
      thudEnv.gain.linearRampToValueAtTime(0.20 * vel, now + 0.012);
      thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.115);
      thud.connect(thudLp);
      thudLp.connect(thudEnv);
      thudEnv.connect(dryBus);
      thud.start(now);
      thud.stop(now + 0.13);

      // Layer 2: Subtle woven wool fabric brush (`380 -> 190 Hz`, broad Q = 0.9)
      const brush = ctx.createBufferSource();
      brush.buffer = pink;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime((side === 'left' ? 370 : 410) * jitter, now + 0.004);
      bp.frequency.exponentialRampToValueAtTime(180, now + 0.095);
      const bEnv = ctx.createGain();
      bEnv.gain.setValueAtTime(0.0001, now + 0.004);
      bEnv.gain.linearRampToValueAtTime(0.09 * vel, now + 0.018);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
      brush.connect(bp);
      bp.connect(bEnv);
      bEnv.connect(dryBus);
      brush.start(now + 0.004, side === 'left' ? 0.3 : 1.1, 0.12);
      brush.stop(now + 0.125);
    });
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

/**
 * Celebratory 3.4-second Cathedral Discovery Fanfare synced precisely to Odysseus's `AcceptKey` presentation:
 *   • 0.00s – 0.68s: Shimmering ascending celesta/harp D-major9 arpeggio + warm vaulted string fifth pad
 *   • 0.68s – 2.35s (`accept` hand grasp at 0.70s): Heroic low-passed brass horn swell + cathedral chime bloom
 *   • 2.42s – 3.35s (`stow` belt keeper at 2.45s): Crisp chased-brass keeper latch click + resolving golden shimmer
 *
 * Returns a smooth cancel/fade handle so clicking Skip fades gracefully in ~85ms.
 */
export function playSouthGateKeyFanfare(muted: boolean): () => void {
  if (muted) return () => {};
  const ctx = getCtx(true);
  if (!ctx) return () => {};
  if (ctx.state !== 'running') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.015;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.86, now);
  master.connect(ctx.destination);

  const reverbSend = ctx.createGain();
  reverbSend.gain.setValueAtTime(0.46, now);
  reverbSend.connect(getCathedralConvolver(ctx));

  const nodes: AudioScheduledSourceNode[] = [];
  const pink = getPinkNoise(ctx);

  // Act I (0.00s..0.36s): Brisk shimmering celesta/harp Dmaj9 flourish leading straight into the key reveal
  for (const [hz, peak] of [
    [146.83, 0.042],
    [220.0, 0.032],
    [293.66, 0.022],
  ] as const) {
    const pad = ctx.createOscillator();
    pad.type = 'triangle';
    pad.frequency.setValueAtTime(hz, now);
    const padLp = ctx.createBiquadFilter();
    padLp.type = 'lowpass';
    padLp.frequency.setValueAtTime(460, now);
    padLp.frequency.exponentialRampToValueAtTime(860, now + 0.42);
    padLp.frequency.exponentialRampToValueAtTime(520, now + 2.35);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.36);
    env.gain.setValueAtTime(peak * 0.92, now + 1.15);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.65);

    pad.connect(padLp);
    padLp.connect(env);
    env.connect(master);
    env.connect(reverbSend);
    pad.start(now);
    pad.stop(now + 2.75);
    nodes.push(pad);
  }

  // Shimmering ascending harp/celesta prelude leading right into accelerated `accept` (`t = 0.38s`)
  const preludeNotes = [293.66, 369.99, 440.0, 554.37, 587.33, 659.25, 739.99];
  preludeNotes.forEach((hz, idx) => {
    const t = now + 0.015 + idx * 0.048;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, t);
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(hz * 2.0, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.034 + idx * 0.0025, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.82);

    const ovEnv = ctx.createGain();
    ovEnv.gain.setValueAtTime(0.0001, t);
    ovEnv.gain.linearRampToValueAtTime(0.009, t + 0.010);
    ovEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);

    osc.connect(env);
    overtone.connect(ovEnv);
    env.connect(master);
    env.connect(reverbSend);
    ovEnv.connect(master);
    ovEnv.connect(reverbSend);
    osc.start(t);
    osc.stop(t + 0.86);
    overtone.start(t);
    overtone.stop(t + 0.36);
    nodes.push(osc, overtone);
  });

  // Act II (`t = 0.36s`, synced to accelerated `accept` grasp at ~0.38s): Noble French-horn motif (`D4 -> A4 -> D5`) + cathedral chime bloom
  const hornMotif: Array<{ start: number; dur: number; hz: number; gain: number }> = [
    { start: 0.36, dur: 0.34, hz: 293.66, gain: 0.052 },
    { start: 0.66, dur: 0.36, hz: 440.0, gain: 0.058 },
    { start: 0.96, dur: 1.38, hz: 587.33, gain: 0.068 },
  ];
  for (const note of hornMotif) {
    const t = now + note.start;
    // Dual gently detuned sawtooth/triangle horn blend strictly low-passed <= 980 Hz for warm velvety brass!
    for (const [type, detuneCents, gScale] of [
      ['sawtooth', -4.5, 0.52],
      ['triangle', +4.5, 0.62],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(note.hz, t);
      osc.detune.setValueAtTime(detuneCents, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 0.95;
      lp.frequency.setValueAtTime(540, t);
      lp.frequency.exponentialRampToValueAtTime(980, t + Math.min(0.18, note.dur * 0.45));
      lp.frequency.exponentialRampToValueAtTime(620, t + note.dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(note.gain * gScale, t + 0.065);
      env.gain.setValueAtTime(note.gain * gScale * 0.86, t + note.dur * 0.62);
      env.gain.exponentialRampToValueAtTime(0.0001, t + note.dur + 0.14);

      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      env.connect(reverbSend);
      osc.start(t);
      osc.stop(t + note.dur + 0.18);
      nodes.push(osc);
    }
  }

  // Radiant golden bell chord burst right at `t = 0.38s` (key grasp) & soaring resolution at `t = 0.96s`
  const bellHits: Array<{ t: number; hz: number; gain: number; dur: number }> = [
    { t: 0.38, hz: 587.33, gain: 0.044, dur: 1.45 },
    { t: 0.40, hz: 880.0, gain: 0.036, dur: 1.35 },
    { t: 0.43, hz: 1174.66, gain: 0.026, dur: 1.25 },
    { t: 0.96, hz: 739.99, gain: 0.034, dur: 1.45 },
    { t: 0.99, hz: 880.0, gain: 0.032, dur: 1.45 },
    { t: 1.02, hz: 1174.66, gain: 0.034, dur: 1.60 },
    { t: 1.07, hz: 1479.98, gain: 0.020, dur: 1.40 },
  ];
  for (const hit of bellHits) {
    const t = now + hit.t;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hit.hz, t);
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(hit.hz * 2.003, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(hit.gain, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t + hit.dur);

    const shEnv = ctx.createGain();
    shEnv.gain.setValueAtTime(0.0001, t);
    shEnv.gain.linearRampToValueAtTime(hit.gain * 0.24, t + 0.01);
    shEnv.gain.exponentialRampToValueAtTime(0.0001, t + hit.dur * 0.48);

    osc.connect(env);
    shimmer.connect(shEnv);
    env.connect(master);
    env.connect(reverbSend);
    shEnv.connect(master);
    shEnv.connect(reverbSend);
    osc.start(t);
    osc.stop(t + hit.dur + 0.05);
    shimmer.start(t);
    shimmer.stop(t + hit.dur * 0.52);
    nodes.push(osc, shimmer);
  }

  // Soft airy golden shimmer swell right at grasp (`t = 0.34s..1.25s`)
  {
    const shimmerNoise = ctx.createBufferSource();
    shimmerNoise.buffer = pink;
    shimmerNoise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(1400, now + 0.34);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 0.80);
    bp.frequency.exponentialRampToValueAtTime(1600, now + 1.25);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 0.34);
    env.gain.linearRampToValueAtTime(0.024, now + 0.48);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.28);

    shimmerNoise.connect(bp);
    bp.connect(env);
    env.connect(master);
    env.connect(reverbSend);
    shimmerNoise.start(now + 0.34);
    shimmerNoise.stop(now + 1.32);
    nodes.push(shimmerNoise);
  }

  // Act III (`t = 2.13s`, synced to `stow` into belt keeper after accelerated reach-in): Subtle antique brass clasp click + resolving twinkle
  {
    const stowT = now + 2.12;
    const clasp = ctx.createOscillator();
    clasp.type = 'sine';
    clasp.frequency.setValueAtTime(420, stowT);
    clasp.frequency.exponentialRampToValueAtTime(210, stowT + 0.055);
    const claspEnv = ctx.createGain();
    claspEnv.gain.setValueAtTime(0.0001, stowT);
    claspEnv.gain.linearRampToValueAtTime(0.055, stowT + 0.006);
    claspEnv.gain.exponentialRampToValueAtTime(0.0001, stowT + 0.075);
    clasp.connect(claspEnv);
    claspEnv.connect(master);
    clasp.start(stowT);
    clasp.stop(stowT + 0.09);
    nodes.push(clasp);

    for (const [dt, hz, peak] of [
      [0.02, 880.0, 0.022],
      [0.10, 1174.66, 0.026],
    ] as const) {
      const t = stowT + dt;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(hz, t);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(env);
      env.connect(master);
      env.connect(reverbSend);
      osc.start(t);
      osc.stop(t + 0.90);
      nodes.push(osc);
    }
  }

  return () => {
    const t = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      reverbSend.gain.cancelScheduledValues(t);
      reverbSend.gain.setValueAtTime(Math.max(0.0001, reverbSend.gain.value), t);
      reverbSend.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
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
    }, 115);
  };
}

/**
 * Fires a single short, dry physical metal-on-metal transient built purely from resonant filtered
 * noise (zero pitch-sweeping Game Boy oscillators!).
 */
function triggerIronFoleyTransient(
  ctx: AudioContext,
  pink: AudioBuffer,
  dest: AudioNode,
  startSec: number,
  centerHz: number,
  q: number,
  durSec: number,
  peakGain: number,
  noiseOffsetSec: number,
  endHz?: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = pink;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = q;
  bp.frequency.setValueAtTime(centerHz, startSec);
  if (typeof endHz === 'number' && Math.abs(endHz - centerHz) > 1) {
    bp.frequency.exponentialRampToValueAtTime(Math.max(40, endHz), startSec + durSec);
  }
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startSec);
  env.gain.linearRampToValueAtTime(peakGain, startSec + Math.min(0.005, durSec * 0.25));
  env.gain.exponentialRampToValueAtTime(0.0001, startSec + durSec);
  src.connect(bp);
  bp.connect(env);
  env.connect(dest);
  const safeOffset = ((noiseOffsetSec % pink.duration) + pink.duration) % Math.max(0.08, pink.duration - durSec - 0.03);
  src.start(startSec, safeOffset, durSec + 0.015);
  src.stop(startSec + durSec + 0.02);
}

/**
 * Authentic physical wrought-iron & brass lock foley synced to exact South Gate unlock markers
 * (100% noise-excited mechanical iron resonances — ZERO tonal sine/triangle Game Boy bleeps!):
 *   • `'insert'`: Dry brass key sliding past iron keyhole wards + crisp metal seating tick
 *   • `'deadbolt'`: Mechanical tumbler click-clack + solid heavy iron deadbolt bolt-throw clunk
 *   • `'dropBolt'`: Gritty stone-and-iron vertical cane-bolt lift + dry iron socket clink
 */
export function playSouthGateLockSound(
  kind: 'insert' | 'deadbolt' | 'dropBolt',
  muted: boolean
): void {
  if (muted) return;
  const ctx = getCtx(true);
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime + 0.005;
  const pink = getPinkNoise(ctx);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.55, now);
  master.connect(ctx.destination);

  if (kind === 'insert') {
    // 1. Dry brass-against-iron keyhole scrape (`t = 0.00..0.06s`)
    triggerIronFoleyTransient(ctx, pink, master, now, 2150, 2.4, 0.058, 0.095, 0.17, 1720);
    // 2. First internal lock ward nick (`t = 0.032s`)
    triggerIronFoleyTransient(ctx, pink, master, now + 0.032, 3350, 8.5, 0.018, 0.12, 0.44);
    // 3. Key shoulder seating crisp metallic stop-tick (`t = 0.076s`) + dry iron escutcheon knock
    triggerIronFoleyTransient(ctx, pink, master, now + 0.076, 2520, 9.0, 0.024, 0.16, 0.71);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.076, 4120, 11.0, 0.016, 0.09, 0.93);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.078, 690, 3.2, 0.022, 0.11, 1.18);
    return;
  }

  if (kind === 'deadbolt') {
    // 1. Antique iron tumbler catch & release double-click (`t = 0.00s` & `0.034s`)
    triggerIronFoleyTransient(ctx, pink, master, now, 1980, 7.5, 0.020, 0.16, 0.25);
    triggerIronFoleyTransient(ctx, pink, master, now, 3420, 9.5, 0.015, 0.09, 0.51);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.034, 2340, 8.0, 0.022, 0.18, 0.88);
    // 2. Heavy forged-iron deadbolt sliding dry & slamming into unlocked stop (`t = 0.050s`)
    triggerIronFoleyTransient(ctx, pink, master, now + 0.048, 720, 2.2, 0.068, 0.18, 1.14, 410);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.058, 138, 1.9, 0.065, 0.34, 0.37, 92);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.062, 1380, 6.5, 0.032, 0.15, 1.42);
    triggerIronFoleyTransient(ctx, pink, master, now + 0.092, 1760, 7.8, 0.020, 0.10, 0.63);
    return;
  }

  // `'dropBolt'`: Forged-iron cane bolt grinding cleanly upward out of the limestone threshold socket
  triggerIronFoleyTransient(ctx, pink, master, now, 620, 2.4, 0.115, 0.15, 1.05, 1080);
  triggerIronFoleyTransient(ctx, pink, master, now + 0.015, 1480, 3.0, 0.088, 0.09, 0.31, 1890);
  // Crisp iron collar clink as the bolt clears the stone sill + quiet handle rattle
  triggerIronFoleyTransient(ctx, pink, master, now + 0.088, 1680, 9.5, 0.038, 0.16, 0.77);
  triggerIronFoleyTransient(ctx, pink, master, now + 0.088, 2860, 11.0, 0.028, 0.11, 1.29);
  triggerIronFoleyTransient(ctx, pink, master, now + 0.128, 920, 5.5, 0.026, 0.10, 0.49);
}

/**
 * Generates an aperiodic physical stick-slip excitation AudioBuffer modeling a dry rusted wrought-iron
 * pintle catching, slipping, and creaking in irregular bursts across `durSec` (ZERO periodic LFO vibrato!).
 */
function buildStickSlipIronCreakBuffer(
  ctx: AudioContext,
  durSec: number,
  side: 'left' | 'right'
): AudioBuffer {
  const sr = ctx.sampleRate;
  const totalSamples = Math.max(1, Math.ceil((durSec + 0.12) * sr));
  const buf = ctx.createBuffer(1, totalSamples, sr);
  const data = buf.getChannelData(0);

  // Deterministic PRNG per leaf so left & right gates have distinct organic stick-slip phrasing
  let seed = side === 'left' ? 0x2c1b3c6d : 0x517cc1b7;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Distinct organic creak phrases separated by brief quiet iron-glide beats (real gates don't drone continuously!)
  const phrases: ReadonlyArray<readonly [number, number, number, number, number]> =
    side === 'left'
      ? [
          // [startFrac, endFrac, rateStartHz, rateEndHz, amplitude]
          [0.03, 0.19, 44, 72, 0.72], // Heavy breakaway groan
          [0.24, 0.56, 86, 48, 1.0],  // Primary drawn-out rusty hinge creak
          [0.64, 0.87, 52, 23, 0.68], // Decelerating slow stick-slip creak -> discrete ticks
        ]
      : [
          [0.04, 0.22, 38, 64, 0.76], // Deeper right-leaf breakaway
          [0.28, 0.61, 78, 42, 0.96], // Main heavy wrought-iron hinge groan
          [0.70, 0.90, 46, 20, 0.64], // Slow trailing dry iron ticks before rest
        ];

  const impulseDecaySamples = Math.max(8, Math.round(sr * 0.0022));

  for (let pi = 0; pi < phrases.length; pi++) {
    const [f0, f1, r0, r1, amp] = phrases[pi];
    const tStart = f0 * durSec;
    const tEnd = f1 * durSec;
    const span = Math.max(0.08, tEnd - tStart);

    let t = tStart;
    while (t < tEnd) {
      const u = Math.max(0, Math.min(1, (t - tStart) / span));
      // Smooth attack & natural tapering tail per creak phrase
      const phraseEnv =
        Math.min(1, u / 0.14) * Math.min(1, (1 - u) / 0.22) * (0.82 + 0.18 * rand());
      // Non-linear drift in stick-slip click rate (gives authentic rising-then-falling hinge creak inflection!)
      const rateCurve = r0 + (r1 - r0) * (u * u * (3 - 2 * u));
      // Organic stochastic friction roughness (`±18%`) prevents ANY robotic motor periodicity
      const instRate = Math.max(14, rateCurve * (0.82 + 0.36 * rand()));
      const slipPeriodSec = 1 / instRate;

      const idx0 = Math.floor(t * sr);
      const impulseAmp = amp * phraseEnv * (0.7 + 0.55 * rand());
      // Inject sharp asymmetric stick-slip impulse + micro-grit burst into buffer
      for (let k = 0; k < impulseDecaySamples; k++) {
        const sIdx = idx0 + k;
        if (sIdx >= totalSamples) break;
        const decay = Math.exp(-k / (impulseDecaySamples * 0.28));
        const grit = (rand() * 2 - 1) * 0.28;
        data[sIdx] += impulseAmp * decay * (1.0 - (k / impulseDecaySamples) * 0.45 + grit);
      }

      t += slipPeriodSec;
    }
  }

  // Subtle continuous dry rust friction grain strictly inside active creak phrases (never a noisy motor!)
  for (let pi = 0; pi < phrases.length; pi++) {
    const [f0, f1, , , amp] = phrases[pi];
    const iStart = Math.max(0, Math.floor(f0 * durSec * sr));
    const iEnd = Math.min(totalSamples - 1, Math.floor(f1 * durSec * sr));
    const len = Math.max(1, iEnd - iStart);
    for (let i = iStart; i <= iEnd; i++) {
      const u = (i - iStart) / len;
      const env = Math.sin(u * Math.PI);
      data[i] += (rand() * 2 - 1) * 0.055 * amp * env;
    }
  }

  return buf;
}

/**
 * Synthesizes an authentic physical stick-slip wrought-iron gate hinge creak timed to a heavy
 * South Gate leaf swing (`~2.65 s` breakaway -> organic stick-slip creak phrases -> quiet iron settle).
 *
 * Driven by an aperiodic stick-slip impulse buffer exciting fixed forged-iron structural modes
 * (`315 Hz`, `690 Hz`, `1240 Hz`, `1820 Hz`) — ZERO periodic LFO wobble and ZERO continuous motor whir!
 */
export function playSouthGateIronCreak(
  side: 'left' | 'right',
  durationSec = 2.65,
  muted = false
): () => void {
  if (muted) return () => {};
  const ctx = getCtx(true);
  if (!ctx || ctx.state !== 'running') return () => {};

  const now = ctx.currentTime + 0.008;
  const dur = Math.max(1.2, Math.min(4.0, durationSec));
  const pink = getPinkNoise(ctx);
  const nodes: AudioScheduledSourceNode[] = [];

  // Slightly deeper structural pitch on the heavier right iron wing
  const pitchOffset = side === 'left' ? 1.0 : 0.86;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.48, now);

  // Clean natural air-damped iron ceiling (`2150 Hz`) preserving metallic creak bite without harsh screech
  const ceiling = ctx.createBiquadFilter();
  ceiling.type = 'lowpass';
  ceiling.Q.value = 0.7;
  ceiling.frequency.setValueAtTime(2150, now);

  const highpass = ctx.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.setValueAtTime(85, now);

  master.connect(highpass);
  highpass.connect(ceiling);
  if (typeof ctx.createStereoPanner === 'function') {
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(side === 'left' ? -0.24 : 0.24, now);
    ceiling.connect(pan);
    pan.connect(ctx.destination);
  } else {
    ceiling.connect(ctx.destination);
  }

  // 1. Initial dry palm-push static-friction iron breakaway knock (`t = 0.00..0.09s`, pure filtered noise!)
  triggerIronFoleyTransient(ctx, pink, master, now, 155 * pitchOffset, 2.2, 0.075, 0.24, 0.14, 95 * pitchOffset);
  triggerIronFoleyTransient(ctx, pink, master, now + 0.012, 820 * pitchOffset, 4.5, 0.042, 0.09, 0.62);

  // 2. Physical stick-slip impulse train exciting 4 fixed forged-iron structural body modes
  const slipBuffer = buildStickSlipIronCreakBuffer(ctx, dur, side);
  const slipSrc = ctx.createBufferSource();
  slipSrc.buffer = slipBuffer;

  const ironModes: ReadonlyArray<readonly [number, number, number]> = [
    // [centerHz, Q, gain] — inharmonic wrought-iron gate & pintle resonances
    [325 * pitchOffset, 9.5, 0.42],
    [685 * pitchOffset, 13.0, 0.34],
    [1210 * pitchOffset, 14.5, 0.20],
    [1760 * pitchOffset, 12.0, 0.095],
  ];
  for (let i = 0; i < ironModes.length; i++) {
    const [hz, q, g] = ironModes[i];
    const res = ctx.createBiquadFilter();
    res.type = 'bandpass';
    res.frequency.setValueAtTime(hz, now);
    res.Q.value = q;
    const gNode = ctx.createGain();
    gNode.gain.setValueAtTime(g, now);
    slipSrc.connect(res);
    res.connect(gNode);
    gNode.connect(master);
  }

  // Subtle uncolored dry iron grit direct blend so individual slow stick-slip ticks stay crisp & physical
  const gritBp = ctx.createBiquadFilter();
  gritBp.type = 'bandpass';
  gritBp.frequency.setValueAtTime(1480 * pitchOffset, now);
  gritBp.Q.value = 1.8;
  const gritGain = ctx.createGain();
  gritGain.gain.setValueAtTime(0.085, now);
  slipSrc.connect(gritBp);
  gritBp.connect(gritGain);
  gritGain.connect(master);

  slipSrc.start(now);
  slipSrc.stop(now + dur + 0.1);
  nodes.push(slipSrc);

  // 3. Quiet heavy-iron stop settle (`t = 0.94 * dur`) as the wrought-iron wing comes to rest at 75°
  const stopT = now + dur * 0.94;
  triggerIronFoleyTransient(ctx, pink, master, stopT, 118 * pitchOffset, 2.1, 0.095, 0.20, 0.81, 72 * pitchOffset);
  triggerIronFoleyTransient(ctx, pink, master, stopT + 0.008, 640 * pitchOffset, 6.0, 0.045, 0.075, 1.33);

  return () => {
    const t = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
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
        highpass.disconnect();
        ceiling.disconnect();
      } catch {
        // Ignore
      }
    }, 105);
  };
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
  hearthBus: GainNode;
  hearthRumbleGain: GainNode;
  masterGain: GainNode;
  splashTimer: number | null;
  hearthTimer: number | null;
  currentOutdoor: number;
  currentProx: number;
  currentHearth: number;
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

  // Synthesize 1–2 purely organic filtered-noise water splashlets hitting the stone basin or brook pebbles
  // (ZERO sine oscillators — pure broad-band water-on-water splash bursts so it NEVER beeps!).
  const burstCount = Math.random() < 0.45 ? 2 : 1;
  for (let b = 0; b < burstCount; b++) {
    const startT = now + b * (0.03 + Math.random() * 0.055);
    const dur = 0.026 + Math.random() * 0.044;
    const src = ctx.createBufferSource();
    src.buffer = noise;

    // Gentle randomized bandpass in the natural stone-fountain/brook splash register (`580..1850 Hz`, low Q = zero pitch/beep!)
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

  // Organic varied cadence (~75..190ms) for continuous gentle water lapping
  const delayMs = Math.round((75 + Math.random() * 115) / (0.72 + 0.45 * intensity));
  nodes.splashTimer = window.setTimeout(scheduleNextFountainSplashlet, delayMs);
}

function scheduleNextHearthCrackle(): void {
  const nodes = courtyardAmbienceNodes;
  if (!nodes || !hallAudioCtx || hallAudioCtx.state !== 'running') {
    if (nodes) nodes.hearthTimer = null;
    return;
  }
  if (nodes.currentHearth <= 0.04) {
    nodes.hearthTimer = null;
    return;
  }

  const ctx = hallAudioCtx;
  const noise = getPinkNoise(ctx);
  if (!noise) {
    nodes.hearthTimer = null;
    return;
  }

  const now = ctx.currentTime;
  const level = Math.max(0.15, Math.min(1, nodes.currentHearth));
  // 1–2 tiny dry-oak ember crackles (very brief warm filtered snaps, strictly gentle & cozy!)
  const pops = Math.random() < 0.35 ? 2 : 1;
  for (let p = 0; p < pops; p++) {
    const t = now + p * (0.04 + Math.random() * 0.09);
    const dur = 0.008 + Math.random() * 0.016;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150 + Math.random() * 1200, t);
    bp.Q.value = 1.8;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime((0.026 + Math.random() * 0.028) * level, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(bp);
    bp.connect(env);
    env.connect(nodes.hearthBus);
    const maxOff = Math.max(0.05, noise.duration - dur - 0.05);
    src.start(t, Math.random() * maxOff, dur + 0.012);
  }

  const delayMs = Math.round(180 + Math.random() * 480);
  nodes.hearthTimer = window.setTimeout(scheduleNextHearthCrackle, delayMs);
}

/**
 * Smoothly modulates peaceful outdoor courtyard/valley ambience & cozy Brook Cottage fireplace:
 *   • Authentic tiered stone garden fountain & meandering Cotswold pebble brook trickle
 *     (uncorrelated dual-band filtered pink-noise + organic splashlets — ZERO waterfall roar or beeps!)
 *   • Whisper-soft late-afternoon Cotswold garden breeze
 *   • Warm, quiet stone hearth crackle when standing inside Brook Cottage
 */
export function setCourtyardAmbienceLevel(
  outdoorBlend01: number,
  distToFountainM: number,
  muted: boolean,
  distToBrookM = 99,
  insideCottageHearth01 = 0
): void {
  const clampedOut = muted ? 0 : Math.max(0, Math.min(1, outdoorBlend01));
  const clampedHearth = muted ? 0 : Math.max(0, Math.min(1, insideCottageHearth01));
  const activeOverall = Math.max(clampedOut, clampedHearth);
  if (activeOverall <= 0.01) {
    if (courtyardAmbienceNodes && hallAudioCtx) {
      courtyardAmbienceNodes.currentOutdoor = 0;
      courtyardAmbienceNodes.currentProx = 0;
      courtyardAmbienceNodes.currentHearth = 0;
      if (courtyardAmbienceNodes.splashTimer !== null) {
        window.clearTimeout(courtyardAmbienceNodes.splashTimer);
        courtyardAmbienceNodes.splashTimer = null;
      }
      if (courtyardAmbienceNodes.hearthTimer !== null) {
        window.clearTimeout(courtyardAmbienceNodes.hearthTimer);
        courtyardAmbienceNodes.hearthTimer = null;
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

    // Source 1: Warm stone-basin & brook water body (strictly high-passed > 360 Hz to remove waterfall rumble!)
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

    // Cozy Brook Cottage stone hearth warmth (gentle muffled ember bed rumble + sparse dry-oak crackles)
    const hearthLp = ctx.createBiquadFilter();
    hearthLp.type = 'lowpass';
    hearthLp.frequency.value = 175;
    const hearthRumbleGain = ctx.createGain();
    hearthRumbleGain.gain.value = 0.0001;
    const hearthBus = ctx.createGain();
    hearthBus.gain.value = 0.0001;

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

    ribbonSource.connect(hearthLp);
    hearthLp.connect(hearthRumbleGain);
    hearthRumbleGain.connect(masterGain);
    hearthBus.connect(masterGain);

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
      hearthBus,
      hearthRumbleGain,
      masterGain,
      splashTimer: null,
      hearthTimer: null,
      currentOutdoor: 0,
      currentProx: 0,
      currentHearth: 0,
    };
  }

  const now = ctx.currentTime;
  const linearFountain = Math.max(0, Math.min(1, 1 - Math.max(0, distToFountainM - 4.0) / 18.0));
  const fountainProx = linearFountain * linearFountain;
  const linearBrook = Math.max(0, Math.min(1, 1 - Math.max(0, distToBrookM - 2.8) / 12.5));
  const brookProx = linearBrook * linearBrook * (1 - clampedHearth * 0.85);
  const waterProx = Math.max(fountainProx, brookProx * 0.78);

  courtyardAmbienceNodes.currentOutdoor = clampedOut * (1 - clampedHearth * 0.75);
  courtyardAmbienceNodes.currentProx = waterProx;
  courtyardAmbienceNodes.currentHearth = clampedHearth;

  courtyardAmbienceNodes.fountainBasinGain.gain.setTargetAtTime(0.0115 * waterProx, now, 0.18);
  courtyardAmbienceNodes.fountainRibbonGain.gain.setTargetAtTime(0.0082 * waterProx, now, 0.18);
  courtyardAmbienceNodes.splashBus.gain.setTargetAtTime(0.46 * waterProx, now, 0.16);
  courtyardAmbienceNodes.breezeGain.gain.setTargetAtTime(0.0075 * (1 - clampedHearth * 0.85), now, 0.28);
  courtyardAmbienceNodes.hearthRumbleGain.gain.setTargetAtTime(0.018 * clampedHearth, now, 0.25);
  courtyardAmbienceNodes.hearthBus.gain.setTargetAtTime(0.75 * clampedHearth, now, 0.22);
  courtyardAmbienceNodes.masterGain.gain.setTargetAtTime(activeOverall, now, 0.22);

  if (courtyardAmbienceNodes.currentOutdoor * waterProx > 0.04 && courtyardAmbienceNodes.splashTimer === null) {
    scheduleNextFountainSplashlet();
  }
  if (clampedHearth > 0.04 && courtyardAmbienceNodes.hearthTimer === null) {
    scheduleNextHearthCrackle();
  }
}

export function stopCourtyardAmbience(): void {
  if (!courtyardAmbienceNodes) return;
  try {
    if (courtyardAmbienceNodes.splashTimer !== null) {
      window.clearTimeout(courtyardAmbienceNodes.splashTimer);
    }
    if (courtyardAmbienceNodes.hearthTimer !== null) {
      window.clearTimeout(courtyardAmbienceNodes.hearthTimer);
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

/**
 * Soft cushioned leather & oak armchair settle SFX fired at `ChairSitDown` frame 57 (`t = 1.9 s`)
 * as Odysseus eases into The Sun & Owl's fireside reading chair.
 */
export function playLeatherCushionSettle(muted: boolean): void {
  if (muted) return;
  const ctx = getCtx(true);
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const pink = getPinkNoise(ctx);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.24, now);
  master.connect(ctx.destination);

  // Layer 1: Warm padded wool/leather cushion air compression whoosh
  const puff = ctx.createBufferSource();
  puff.buffer = pink;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.25;
  bp.frequency.setValueAtTime(280, now);
  bp.frequency.exponentialRampToValueAtTime(135, now + 0.34);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.32, now + 0.065);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
  puff.connect(bp);
  bp.connect(env);
  env.connect(master);
  puff.start(now, 0.23, 0.38);
  puff.stop(now + 0.39);

  // Layer 2: Subtle antique oak frame settle creak
  const creak = ctx.createOscillator();
  creak.type = 'sine';
  creak.frequency.setValueAtTime(144, now + 0.04);
  creak.frequency.exponentialRampToValueAtTime(108, now + 0.28);
  const creakLp = ctx.createBiquadFilter();
  creakLp.type = 'lowpass';
  creakLp.frequency.setValueAtTime(260, now);
  const creakEnv = ctx.createGain();
  creakEnv.gain.setValueAtTime(0.0001, now + 0.04);
  creakEnv.gain.linearRampToValueAtTime(0.085, now + 0.11);
  creakEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.29);
  creak.connect(creakLp);
  creakLp.connect(creakEnv);
  creakEnv.connect(master);
  creak.start(now + 0.04);
  creak.stop(now + 0.30);
}

/**
 * Warm, relaxed fireside sigh & soft cushion release SFX fired ONCE on the first loop of
 * `ChairSitRelaxIdle` at frame 46 (`t = 1.533 s`) as Odysseus's shoulders drop and he smiles.
 */
export function playOdysseusContentedSigh(muted: boolean): void {
  if (muted) return;
  const ctx = getCtx(true);
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const pink = getPinkNoise(ctx);

  // Warm, clearly audible fireside volume on both Ultra speakers and mobile phone speakers
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.26, now);
  master.connect(ctx.destination);

  // Layer 1: Harmonically rich voiced baritone sigh ("mmm-ahhh") through warm vocal-tract formants
  // (350–1200 Hz harmonic content translates cleanly on tiny mobile speakers instead of vanishing below 150 Hz!)
  const glottalSaw = ctx.createOscillator();
  glottalSaw.type = 'sawtooth';
  glottalSaw.frequency.setValueAtTime(126, now + 0.05);
  glottalSaw.frequency.linearRampToValueAtTime(131, now + 0.24);
  glottalSaw.frequency.exponentialRampToValueAtTime(92, now + 1.34);

  const glottalTri = ctx.createOscillator();
  glottalTri.type = 'triangle';
  glottalTri.frequency.setValueAtTime(126.8, now + 0.05);
  glottalTri.frequency.linearRampToValueAtTime(131.7, now + 0.24);
  glottalTri.frequency.exponentialRampToValueAtTime(92.6, now + 1.34);

  const glottalMix = ctx.createGain();
  glottalMix.gain.setValueAtTime(0.42, now);
  const triGain = ctx.createGain();
  triGain.gain.setValueAtTime(0.55, now);

  // Soften harsh upper sawtooth buzz before the vocal-tract formants
  const glottalTilt = ctx.createBiquadFilter();
  glottalTilt.type = 'lowpass';
  glottalTilt.frequency.setValueAtTime(1450, now);
  glottalTilt.Q.value = 0.7;

  // Formant 1 ("ah" -> relaxed "uh/mm") carries warm human voice presence on phone & desktop speakers
  const vF1 = ctx.createBiquadFilter();
  vF1.type = 'bandpass';
  vF1.Q.value = 3.2;
  vF1.frequency.setValueAtTime(540, now + 0.05);
  vF1.frequency.exponentialRampToValueAtTime(385, now + 1.34);

  // Formant 2 adds natural throat/mouth warmth
  const vF2 = ctx.createBiquadFilter();
  vF2.type = 'bandpass';
  vF2.Q.value = 4.0;
  vF2.frequency.setValueAtTime(1040, now + 0.05);
  vF2.frequency.exponentialRampToValueAtTime(780, now + 1.34);

  // Warm chest body lowpass for full-range desktop/Ultra richness
  const vChest = ctx.createBiquadFilter();
  vChest.type = 'lowpass';
  vChest.frequency.setValueAtTime(250, now);

  const vF1Gain = ctx.createGain();
  vF1Gain.gain.setValueAtTime(0.95, now);
  const vF2Gain = ctx.createGain();
  vF2Gain.gain.setValueAtTime(0.32, now);
  const vChestGain = ctx.createGain();
  vChestGain.gain.setValueAtTime(0.48, now);

  const voiceEnv = ctx.createGain();
  voiceEnv.gain.setValueAtTime(0.0001, now + 0.04);
  voiceEnv.gain.linearRampToValueAtTime(0.58, now + 0.34);
  voiceEnv.gain.linearRampToValueAtTime(0.46, now + 0.72);
  voiceEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.40);

  glottalSaw.connect(glottalMix);
  glottalTri.connect(triGain);
  triGain.connect(glottalMix);
  glottalMix.connect(glottalTilt);
  glottalTilt.connect(vF1);
  glottalTilt.connect(vF2);
  glottalTilt.connect(vChest);
  vF1.connect(vF1Gain);
  vF2.connect(vF2Gain);
  vChest.connect(vChestGain);
  vF1Gain.connect(voiceEnv);
  vF2Gain.connect(voiceEnv);
  vChestGain.connect(voiceEnv);
  voiceEnv.connect(master);

  glottalSaw.start(now + 0.04);
  glottalTri.start(now + 0.04);
  glottalSaw.stop(now + 1.44);
  glottalTri.stop(now + 1.44);

  // Layer 2: Soft, silky vocal-tract breath underpinning the voiced sigh (kept gentle so mobile never hears a harsh hiss!)
  const breath = ctx.createBufferSource();
  breath.buffer = pink;
  const bF1 = ctx.createBiquadFilter();
  bF1.type = 'bandpass';
  bF1.Q.value = 3.6;
  bF1.frequency.setValueAtTime(490, now);
  bF1.frequency.exponentialRampToValueAtTime(340, now + 1.38);

  const bF2 = ctx.createBiquadFilter();
  bF2.type = 'bandpass';
  bF2.Q.value = 4.2;
  bF2.frequency.setValueAtTime(960, now);
  bF2.frequency.exponentialRampToValueAtTime(680, now + 1.38);

  const bF1Gain = ctx.createGain();
  bF1Gain.gain.setValueAtTime(0.11, now);
  const bF2Gain = ctx.createGain();
  bF2Gain.gain.setValueAtTime(0.03, now);

  const breathEnv = ctx.createGain();
  breathEnv.gain.setValueAtTime(0.0001, now);
  breathEnv.gain.linearRampToValueAtTime(0.42, now + 0.32);
  breathEnv.gain.exponentialRampToValueAtTime(0.18, now + 0.90);
  breathEnv.gain.exponentialRampToValueAtTime(0.0001, now + 1.48);

  breath.connect(bF1);
  breath.connect(bF2);
  bF1.connect(bF1Gain);
  bF2.connect(bF2Gain);
  bF1Gain.connect(breathEnv);
  bF2Gain.connect(breathEnv);
  breathEnv.connect(master);
  breath.start(now, 0.61, 1.50);
  breath.stop(now + 1.51);

  // Layer 3: Soft leather cushion release creak as shoulders drop into the wingback
  const creak = ctx.createBufferSource();
  creak.buffer = pink;
  const creakBp = ctx.createBiquadFilter();
  creakBp.type = 'bandpass';
  creakBp.Q.value = 1.9;
  creakBp.frequency.setValueAtTime(330, now + 0.08);
  creakBp.frequency.exponentialRampToValueAtTime(185, now + 0.38);
  const creakEnv = ctx.createGain();
  creakEnv.gain.setValueAtTime(0.0001, now + 0.08);
  creakEnv.gain.linearRampToValueAtTime(0.09, now + 0.14);
  creakEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.40);
  creak.connect(creakBp);
  creakBp.connect(creakEnv);
  creakEnv.connect(master);
  creak.start(now + 0.08, 0.91, 0.35);
  creak.stop(now + 0.42);
}


