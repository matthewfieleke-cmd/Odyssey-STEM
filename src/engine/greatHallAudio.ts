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

  // Act I (0.00s..0.68s): Warm low string fifth pad (`D3` + `A3`) rising under a celesta/harp Dmaj9 flourish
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
    padLp.frequency.setValueAtTime(420, now);
    padLp.frequency.exponentialRampToValueAtTime(860, now + 0.75);
    padLp.frequency.exponentialRampToValueAtTime(520, now + 2.65);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.68);
    env.gain.setValueAtTime(peak * 0.92, now + 1.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);

    pad.connect(padLp);
    padLp.connect(env);
    env.connect(master);
    env.connect(reverbSend);
    pad.start(now);
    pad.stop(now + 3.05);
    nodes.push(pad);
  }

  // Shimmering ascending harp/celesta prelude leading right into `accept` (`t = 0.70s`)
  const preludeNotes = [293.66, 369.99, 440.0, 554.37, 587.33, 659.25, 739.99];
  preludeNotes.forEach((hz, idx) => {
    const t = now + 0.03 + idx * 0.088;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, t);
    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(hz * 2.0, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.034 + idx * 0.0025, t + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);

    const ovEnv = ctx.createGain();
    ovEnv.gain.setValueAtTime(0.0001, t);
    ovEnv.gain.linearRampToValueAtTime(0.009, t + 0.012);
    ovEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);

    osc.connect(env);
    overtone.connect(ovEnv);
    env.connect(master);
    env.connect(reverbSend);
    ovEnv.connect(master);
    ovEnv.connect(reverbSend);
    osc.start(t);
    osc.stop(t + 0.96);
    overtone.start(t);
    overtone.stop(t + 0.40);
    nodes.push(osc, overtone);
  });

  // Act II (`t = 0.68s`, synced to `accept` grasp at 0.70s): Noble French-horn motif (`D4 -> A4 -> D5`) + cathedral chime bloom
  const hornMotif: Array<{ start: number; dur: number; hz: number; gain: number }> = [
    { start: 0.68, dur: 0.34, hz: 293.66, gain: 0.052 },
    { start: 0.98, dur: 0.36, hz: 440.0, gain: 0.058 },
    { start: 1.28, dur: 1.38, hz: 587.33, gain: 0.068 },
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

  // Radiant golden bell chord burst right at `t = 0.70s` (key grasp) & soaring resolution at `t = 1.28s`
  const bellHits: Array<{ t: number; hz: number; gain: number; dur: number }> = [
    { t: 0.70, hz: 587.33, gain: 0.044, dur: 1.45 },
    { t: 0.72, hz: 880.0, gain: 0.036, dur: 1.35 },
    { t: 0.75, hz: 1174.66, gain: 0.026, dur: 1.25 },
    { t: 1.28, hz: 739.99, gain: 0.034, dur: 1.45 },
    { t: 1.31, hz: 880.0, gain: 0.032, dur: 1.45 },
    { t: 1.34, hz: 1174.66, gain: 0.034, dur: 1.60 },
    { t: 1.39, hz: 1479.98, gain: 0.020, dur: 1.40 },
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

  // Soft airy golden shimmer swell right at grasp (`t = 0.66s..1.45s`)
  {
    const shimmerNoise = ctx.createBufferSource();
    shimmerNoise.buffer = pink;
    shimmerNoise.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(1400, now + 0.64);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 1.12);
    bp.frequency.exponentialRampToValueAtTime(1600, now + 1.55);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now + 0.64);
    env.gain.linearRampToValueAtTime(0.024, now + 0.80);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.58);

    shimmerNoise.connect(bp);
    bp.connect(env);
    env.connect(master);
    env.connect(reverbSend);
    shimmerNoise.start(now + 0.64);
    shimmerNoise.stop(now + 1.62);
    nodes.push(shimmerNoise);
  }

  // Act III (`t = 2.45s`, synced to `stow` into belt keeper): Subtle antique brass clasp click + resolving twinkle
  {
    const stowT = now + 2.44;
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
 * Crisp, grounded open-air mechanical lock sounds synced to exact South Gate unlock contact markers:
 *   • `'insert'`: Brass key sliding softly into the wrought-iron lock escutcheon (`UseKeyUnlock` `insert`)
 *   • `'deadbolt'`: Heavy brass tumbler turn & iron deadbolt bolt-throw clunk (`UseKeyUnlock` `deadboltFree`)
 *   • `'dropBolt'`: Forged-iron drop bolt lifting cleanly free of the limestone sill (`LiftSouthGateDropBolt` `dropBoltFree`)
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
  master.gain.setValueAtTime(0.42, now);
  master.connect(ctx.destination);

  if (kind === 'insert') {
    // Gentle brass-on-iron slide scrape + soft key seating click
    const slide = ctx.createBufferSource();
    slide.buffer = pink;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 3.2;
    bp.frequency.setValueAtTime(860, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.11);
    const sEnv = ctx.createGain();
    sEnv.gain.setValueAtTime(0.0001, now);
    sEnv.gain.linearRampToValueAtTime(0.11, now + 0.015);
    sEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    slide.connect(bp);
    bp.connect(sEnv);
    sEnv.connect(master);
    slide.start(now, 0.22, 0.14);

    const seat = ctx.createOscillator();
    seat.type = 'triangle';
    seat.frequency.setValueAtTime(460, now + 0.085);
    seat.frequency.exponentialRampToValueAtTime(240, now + 0.145);
    const seatEnv = ctx.createGain();
    seatEnv.gain.setValueAtTime(0.0001, now + 0.085);
    seatEnv.gain.linearRampToValueAtTime(0.14, now + 0.092);
    seatEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    seat.connect(seatEnv);
    seatEnv.connect(master);
    seat.start(now + 0.085);
    seat.stop(now + 0.18);
    return;
  }

  if (kind === 'deadbolt') {
    // Heavy antique tumbler engagement + solid wrought-iron bolt retraction clunk
    for (const [dt, f0, f1, peak, dur] of [
      [0.0, 390, 175, 0.18, 0.075],
      [0.045, 148, 66, 0.34, 0.165],
      [0.05, 510, 310, 0.10, 0.13],
    ] as const) {
      const t = now + dt;
      const osc = ctx.createOscillator();
      osc.type = dt === 0.045 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    const clunkNoise = ctx.createBufferSource();
    clunkNoise.buffer = pink;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.9;
    bp.frequency.setValueAtTime(420, now + 0.04);
    bp.frequency.exponentialRampToValueAtTime(190, now + 0.17);
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.0001, now + 0.04);
    nEnv.gain.linearRampToValueAtTime(0.18, now + 0.05);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    clunkNoise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(master);
    clunkNoise.start(now + 0.04, 0.65, 0.17);
    return;
  }

  // `'dropBolt'`: Forged-iron cane bolt lifting smoothly out of the limestone threshold socket
  {
    const scrape = ctx.createBufferSource();
    scrape.buffer = pink;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(290, now);
    bp.frequency.exponentialRampToValueAtTime(580, now + 0.14);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.16, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    scrape.connect(bp);
    bp.connect(env);
    env.connect(master);
    scrape.start(now, 1.05, 0.18);

    // Subtle damped forged-iron ring as the cane bolt clears the socket
    for (const [hz, peak, dur] of [
      [255, 0.15, 0.24],
      [392, 0.085, 0.19],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(hz, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.94, now + 0.055 + dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 920;
      const rEnv = ctx.createGain();
      rEnv.gain.setValueAtTime(0.0001, now + 0.055);
      rEnv.gain.linearRampToValueAtTime(peak, now + 0.068);
      rEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.055 + dur);
      osc.connect(lp);
      lp.connect(rEnv);
      rEnv.connect(master);
      osc.start(now + 0.055);
      osc.stop(now + 0.08 + dur);
    }
  }
}

/**
 * Synthesizes an authentic, warm, weighty wrought-iron hinge creak timed to a heavy South Gate leaf swing
 * (`~2.65 s` inertia breakaway -> steady arc -> soft iron stop settle).
 *
 * Strictly shaped in the warm low-mid physical iron register (`90 – 1180 Hz`, ZERO shrill screech or
 * robotic sine beep!), using velocity-matched resonant stick-slip pink-noise formants, a deep forged-iron
 * pintle groan, subtle stereo wing placement (`left: -0.24`, `right: +0.24`), and a soft stop rest thump.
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

  // Slightly distinct natural forged-hinge resonance between the left & right wings
  const pitchOffset = side === 'left' ? 1.0 : 0.87;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.46, now);

  // Master warm low-pass ceiling (`1180 Hz`) guarantees zero harsh/grating high-frequency screech!
  const warmCeiling = ctx.createBiquadFilter();
  warmCeiling.type = 'lowpass';
  warmCeiling.Q.value = 0.65;
  warmCeiling.frequency.setValueAtTime(1180, now);

  master.connect(warmCeiling);
  if (typeof ctx.createStereoPanner === 'function') {
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(side === 'left' ? -0.24 : 0.24, now);
    warmCeiling.connect(pan);
    pan.connect(ctx.destination);
  } else {
    warmCeiling.connect(ctx.destination);
  }

  // 1. Initial palm push contact & wrought-iron static-friction breakaway (`t = 0.00..0.22s`)
  {
    const pushBody = ctx.createOscillator();
    pushBody.type = 'triangle';
    pushBody.frequency.setValueAtTime(124 * pitchOffset, now);
    pushBody.frequency.exponentialRampToValueAtTime(64 * pitchOffset, now + 0.20);
    const pushLp = ctx.createBiquadFilter();
    pushLp.type = 'lowpass';
    pushLp.frequency.value = 280;
    const pushEnv = ctx.createGain();
    pushEnv.gain.setValueAtTime(0.0001, now);
    pushEnv.gain.linearRampToValueAtTime(0.24, now + 0.022);
    pushEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    pushBody.connect(pushLp);
    pushLp.connect(pushEnv);
    pushEnv.connect(master);
    pushBody.start(now);
    pushBody.stop(now + 0.25);
    nodes.push(pushBody);
  }

  // 2. Primary warm wrought-iron pintle creak body (resonated pink-noise stick-slip formants, `t = 0.08 .. 0.88*dur`)
  //    Shaped strictly to the heavy-gate angular velocity curve (peaks near `0.38*dur`, eases slowly to rest!)
  {
    const creakStart = now + 0.08;
    const creakEnd = now + dur * 0.90;
    const creakSpan = Math.max(0.6, creakEnd - creakStart);

    const src = ctx.createBufferSource();
    src.buffer = pink;
    src.loop = true;

    // Two harmonic wrought-iron strap formant resonances (`~235 Hz` fundamental & `~475 Hz` warm iron body)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 6.2;
    f1.frequency.setValueAtTime(190 * pitchOffset, creakStart);
    f1.frequency.exponentialRampToValueAtTime(275 * pitchOffset, creakStart + creakSpan * 0.34);
    f1.frequency.exponentialRampToValueAtTime(235 * pitchOffset, creakStart + creakSpan * 0.66);
    f1.frequency.exponentialRampToValueAtTime(155 * pitchOffset, creakEnd);

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 7.4;
    f2.frequency.setValueAtTime(385 * pitchOffset, creakStart);
    f2.frequency.exponentialRampToValueAtTime(545 * pitchOffset, creakStart + creakSpan * 0.36);
    f2.frequency.exponentialRampToValueAtTime(440 * pitchOffset, creakStart + creakSpan * 0.68);
    f2.frequency.exponentialRampToValueAtTime(300 * pitchOffset, creakEnd);

    // Subtle organic stick-slip pitch ripple (`5.8 Hz -> 2.4 Hz` slowing down as the gate decelerates!)
    const slipLfo = ctx.createOscillator();
    slipLfo.type = 'sine';
    slipLfo.frequency.setValueAtTime(6.2, creakStart);
    slipLfo.frequency.exponentialRampToValueAtTime(2.3, creakEnd);

    const slipDepth1 = ctx.createGain();
    slipDepth1.gain.setValueAtTime(18 * pitchOffset, creakStart);
    slipDepth1.gain.linearRampToValueAtTime(26 * pitchOffset, creakStart + creakSpan * 0.35);
    slipDepth1.gain.linearRampToValueAtTime(9 * pitchOffset, creakEnd);

    const slipDepth2 = ctx.createGain();
    slipDepth2.gain.setValueAtTime(34 * pitchOffset, creakStart);
    slipDepth2.gain.linearRampToValueAtTime(46 * pitchOffset, creakStart + creakSpan * 0.35);
    slipDepth2.gain.linearRampToValueAtTime(14 * pitchOffset, creakEnd);

    slipLfo.connect(slipDepth1);
    slipDepth1.connect(f1.frequency);
    slipLfo.connect(slipDepth2);
    slipDepth2.connect(f2.frequency);

    // Gentle amplitude flutter synchronized to stick-slip friction bursts (keeps it alive & organic!)
    const flutterBus = ctx.createGain();
    flutterBus.gain.setValueAtTime(0.78, creakStart);
    const flutterDepth = ctx.createGain();
    flutterDepth.gain.setValueAtTime(0.22, creakStart);
    slipLfo.connect(flutterDepth);
    flutterDepth.connect(flutterBus.gain);

    // Main angular-velocity envelope: soft breakaway -> resonant mid-swing -> sighing decay
    const env1 = ctx.createGain();
    env1.gain.setValueAtTime(0.0001, creakStart);
    env1.gain.linearRampToValueAtTime(0.32, creakStart + creakSpan * 0.22);
    env1.gain.linearRampToValueAtTime(0.38, creakStart + creakSpan * 0.42);
    env1.gain.linearRampToValueAtTime(0.20, creakStart + creakSpan * 0.72);
    env1.gain.exponentialRampToValueAtTime(0.0001, creakEnd);

    const env2 = ctx.createGain();
    env2.gain.setValueAtTime(0.0001, creakStart);
    env2.gain.linearRampToValueAtTime(0.16, creakStart + creakSpan * 0.25);
    env2.gain.linearRampToValueAtTime(0.21, creakStart + creakSpan * 0.44);
    env2.gain.linearRampToValueAtTime(0.09, creakStart + creakSpan * 0.74);
    env2.gain.exponentialRampToValueAtTime(0.0001, creakEnd);

    src.connect(f1);
    f1.connect(env1);
    env1.connect(flutterBus);

    src.connect(f2);
    f2.connect(env2);
    env2.connect(flutterBus);

    flutterBus.connect(master);

    src.start(creakStart, side === 'left' ? 0.12 : 0.78);
    src.stop(creakEnd + 0.05);
    slipLfo.start(creakStart);
    slipLfo.stop(creakEnd + 0.05);
    nodes.push(src, slipLfo);
  }

  // 3. Deep forged-iron pintle resonance groan (`108 -> 136 -> 84 Hz`, quiet & velvety low-mid weight)
  {
    const groanStart = now + 0.12;
    const groanEnd = now + dur * 0.86;
    const groanSpan = Math.max(0.5, groanEnd - groanStart);

    const groan = ctx.createOscillator();
    groan.type = 'triangle';
    groan.frequency.setValueAtTime(102 * pitchOffset, groanStart);
    groan.frequency.exponentialRampToValueAtTime(134 * pitchOffset, groanStart + groanSpan * 0.36);
    groan.frequency.exponentialRampToValueAtTime(112 * pitchOffset, groanStart + groanSpan * 0.68);
    groan.frequency.exponentialRampToValueAtTime(80 * pitchOffset, groanEnd);

    // Tiny FM stick-slip warmth on the pintle groan
    const fm = ctx.createOscillator();
    fm.type = 'sine';
    fm.frequency.setValueAtTime(5.4, groanStart);
    fm.frequency.exponentialRampToValueAtTime(2.1, groanEnd);
    const fmGain = ctx.createGain();
    fmGain.gain.setValueAtTime(5.5 * pitchOffset, groanStart);
    fmGain.gain.linearRampToValueAtTime(2.2 * pitchOffset, groanEnd);
    fm.connect(fmGain);
    fmGain.connect(groan.frequency);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260 * pitchOffset, groanStart);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, groanStart);
    env.gain.linearRampToValueAtTime(0.11, groanStart + groanSpan * 0.24);
    env.gain.linearRampToValueAtTime(0.13, groanStart + groanSpan * 0.46);
    env.gain.linearRampToValueAtTime(0.06, groanStart + groanSpan * 0.76);
    env.gain.exponentialRampToValueAtTime(0.0001, groanEnd);

    groan.connect(lp);
    lp.connect(env);
    env.connect(master);
    groan.start(groanStart);
    groan.stop(groanEnd + 0.04);
    fm.start(groanStart);
    fm.stop(groanEnd + 0.04);
    nodes.push(groan, fm);
  }

  // 4. Gentle heavy-iron arrival settle (`t = 0.94 * dur`) as the massive wing comes to rest at 75°
  {
    const stopT = now + dur * 0.94;
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(92 * pitchOffset, stopT);
    thump.frequency.exponentialRampToValueAtTime(48 * pitchOffset, stopT + 0.16);
    const thumpEnv = ctx.createGain();
    thumpEnv.gain.setValueAtTime(0.0001, stopT);
    thumpEnv.gain.linearRampToValueAtTime(0.14, stopT + 0.015);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, stopT + 0.18);
    thump.connect(thumpEnv);
    thumpEnv.connect(master);
    thump.start(stopT);
    thump.stop(stopT + 0.20);
    nodes.push(thump);
  }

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
        warmCeiling.disconnect();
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

