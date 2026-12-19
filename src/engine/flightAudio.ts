/**
 * Procedural Web Audio synthesizer for Odyssey's 2-second bird flight transition:
 * - Soft folded-paper wingbeats on takeoff & dive
 * - Airy band-passed tunnel wind whoosh during the swirling POV vortex
 * - Delicate crystalline two-note chime when the tern settles into the top-right perch
 *
 * 100% procedural (zero external audio downloads, works offline in installed PWAs).
 */

import { registerManagedAudioContext } from './mediaLifecycle';

const MUTE_STORAGE_KEY = 'odyssey_flight_sound_muted';

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

export function loadFlightSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveFlightSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore private-mode storage quota errors
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new Ctor();
    registerManagedAudioContext(sharedAudioCtx);
    cachedNoiseBuffer = null;
  }
  return sharedAudioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 2.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  // Warm pink-tinted noise for organic paper & wind texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.1848) * 0.16));
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Must be called synchronously inside a user tap/click event handler so iOS Safari
 * unlocks Web Audio cleanly before the flight sound schedule begins.
 */
export function unlockFlightAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state !== 'running') {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Schedules the prolonged 5.4-second procedural first-person POV flight audio timeline.
 * Returns a cancel function that fades out immediately if navigation aborts.
 */
export function playFlightAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const durSec = durationMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // 1. Phase 1 (0.00 - 0.21): Deliberate sculptural wingbeats on lift-off & dive toward card
  const flutterFractions = [0.02, 0.09, 0.165];
  flutterFractions.forEach((frac, idx) => {
    const start = now + durSec * frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.85;
    filter.frequency.setValueAtTime(980 - idx * 110, start);
    filter.frequency.exponentialRampToValueAtTime(320, start + 0.28);

    const env = ctx.createGain();
    const peak = idx === 1 ? 0.12 : 0.092;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.24, 0.32);
    src.stop(start + 0.32);
    activeNodes.push(src);
  });

  // 2. Phase 2 -> 4 (0.19 - 0.83): Portal-entry swell, fluid ±22 deg wind glide & prolonged sunlit mist bloom
  {
    const portalStart = now + durSec * 0.19;
    const portalBurst = now + durSec * 0.37;
    const glidePeak = now + durSec * 0.53;
    const mistBloom = now + durSec * 0.70;
    const whooshEnd = now + durSec * 0.83;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.15;
    filter.frequency.setValueAtTime(185, portalStart);
    filter.frequency.exponentialRampToValueAtTime(480, portalBurst);
    filter.frequency.exponentialRampToValueAtTime(780, glidePeak);
    filter.frequency.exponentialRampToValueAtTime(390, mistBloom);
    filter.frequency.exponentialRampToValueAtTime(200, whooshEnd);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, portalStart);
    env.gain.linearRampToValueAtTime(0.072, portalBurst);
    env.gain.linearRampToValueAtTime(0.108, glidePeak);
    env.gain.linearRampToValueAtTime(0.052, mistBloom);
    env.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(portalStart, 0.1);
    src.stop(whooshEnd + 0.06);
    activeNodes.push(src);

    // Warm resonant portal harmonic (D4 -> F#4 -> A4 -> E4 soft sunlit release)
    const padOsc = ctx.createOscillator();
    padOsc.type = 'sine';
    padOsc.frequency.setValueAtTime(293.66, portalStart); // D4
    padOsc.frequency.exponentialRampToValueAtTime(369.99, portalBurst); // F#4
    padOsc.frequency.exponentialRampToValueAtTime(440.0, glidePeak); // A4
    padOsc.frequency.exponentialRampToValueAtTime(329.63, whooshEnd); // E4

    const padEnv = ctx.createGain();
    padEnv.gain.setValueAtTime(0.0001, portalStart);
    padEnv.gain.linearRampToValueAtTime(0.014, portalBurst);
    padEnv.gain.linearRampToValueAtTime(0.019, glidePeak);
    padEnv.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    padOsc.connect(padEnv);
    padEnv.connect(master);
    padOsc.start(portalStart);
    padOsc.stop(whooshEnd + 0.06);
    activeNodes.push(padOsc);

    // Prolonged warm upper fifth shimmer across sunlit-mist emergence
    const bloomOsc = ctx.createOscillator();
    bloomOsc.type = 'sine';
    bloomOsc.frequency.setValueAtTime(587.33, portalBurst); // D5
    bloomOsc.frequency.exponentialRampToValueAtTime(659.25, mistBloom); // E5

    const bloomEnv = ctx.createGain();
    bloomEnv.gain.setValueAtTime(0.0001, portalBurst);
    bloomEnv.gain.linearRampToValueAtTime(0.009, glidePeak);
    bloomEnv.gain.linearRampToValueAtTime(0.014, mistBloom);
    bloomEnv.gain.exponentialRampToValueAtTime(0.0001, whooshEnd);

    bloomOsc.connect(bloomEnv);
    bloomEnv.connect(master);
    bloomOsc.start(portalBurst);
    bloomOsc.stop(whooshEnd + 0.06);
    activeNodes.push(bloomOsc);
  }

  // 2.5. Phase 5 (0.855 & 0.90): Two soft forward-cupped aerodynamic braking beats before touchdown
  [0.855, 0.90].forEach((frac, idx) => {
    const start = now + durSec * frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.0;
    filter.frequency.setValueAtTime(760 - idx * 90, start);
    filter.frequency.exponentialRampToValueAtTime(280, start + 0.18);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.068 - idx * 0.014, start + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, 0.4 + idx * 0.2, 0.21);
    src.stop(start + 0.21);
    activeNodes.push(src);
  });

  // 3. Phase 5 (0.91 & 0.955): Delicate crystalline two-note landing chime as Odie settles on perch
  const chimeNotes = [
    { offset: durSec * 0.91, freq: 880.0, gain: 0.048 }, // A5
    { offset: durSec * 0.955, freq: 1318.51, gain: 0.06 }, // E6
  ];
  chimeNotes.forEach(({ offset, freq, gain }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.54);

    const overEnv = ctx.createGain();
    overEnv.gain.setValueAtTime(0.0001, start);
    overEnv.gain.linearRampToValueAtTime(gain * 0.22, start + 0.008);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);

    osc.connect(env);
    env.connect(master);
    overtone.connect(overEnv);
    overEnv.connect(master);

    osc.start(start);
    osc.stop(start + 0.58);
    overtone.start(start);
    overtone.stop(start + 0.32);
    activeNodes.push(osc, overtone);
  });

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.06);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 80);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Schedules a light, graceful ~1.05s procedural swoop audio sequence for Back, Home,
 * and Lesson transitions (push-off flutter, soft gliding breeze, braking beats, gentle perch note).
 */
export function playSwoopAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.008;
  const durSec = durationMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.92, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // 1. Push-off wingbeat & two rapid braking beats before touchdown
  [
    { frac: 0.05, freqStart: 920, freqEnd: 340, peak: 0.095, len: 0.2 },
    { frac: 0.68, freqStart: 780, freqEnd: 290, peak: 0.072, len: 0.16 },
    { frac: 0.79, freqStart: 690, freqEnd: 250, peak: 0.056, len: 0.14 },
  ].forEach((beat, idx) => {
    const start = now + durSec * beat.frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.9;
    filter.frequency.setValueAtTime(beat.freqStart, start);
    filter.frequency.exponentialRampToValueAtTime(beat.freqEnd, start + beat.len);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(beat.peak, start + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, start + beat.len);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.28, beat.len + 0.02);
    src.stop(start + beat.len + 0.02);
    activeNodes.push(src);
  });

  // 2. Soft airy glide breeze across mid-swoop
  {
    const start = now + durSec * 0.12;
    const mid = now + durSec * 0.44;
    const end = now + durSec * 0.8;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.3;
    filter.frequency.setValueAtTime(320, start);
    filter.frequency.exponentialRampToValueAtTime(640, mid);
    filter.frequency.exponentialRampToValueAtTime(260, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.055, mid);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, 0.15, end - start + 0.04);
    src.stop(end + 0.04);
    activeNodes.push(src);
  }

  // 3. Delicate perch settle bell note
  {
    const start = now + durSec * 0.88;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, start); // C6

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.042, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + 0.4);
    activeNodes.push(osc);
  }

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.05);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 70);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Plays a warm, playful two-note tern greeting chirp when Odie flutters on the Home perch.
 */
export function playOdieChirp(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.005;
  const notes = [
    { offset: 0, f0: 1320, f1: 1640, dur: 0.085, peak: 0.038 },
    { offset: 0.095, f0: 1560, f1: 1980, dur: 0.11, peak: 0.042 },
  ];

  notes.forEach(({ offset, f0, f1, dur, peak }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, start);
    osc.frequency.exponentialRampToValueAtTime(f1, start + dur * 0.72);
    osc.frequency.exponentialRampToValueAtTime(f1 * 0.94, start + dur);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

/**
 * Schedules a serene, airy ~5.8s procedural audio arc for Odie's Home scouting flight:
 * bright greeting chirp on liftoff, 3 broad unhurried wingbeats, quiet open-wing glide breeze,
 * one soft forward-cupped braking beat, and a gentle perch-settle note.
 */
export function playScoutAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const durSec = durationMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.9, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // Cheerful soft liftoff trill
  playOdieChirp(false);

  // Broad, unhurried sculptural wingbeats + final soft braking beat
  [
    { frac: 0.04, freqStart: 880, freqEnd: 310, peak: 0.085, len: 0.26 },
    { frac: 0.15, freqStart: 820, freqEnd: 290, peak: 0.08, len: 0.25 },
    { frac: 0.27, freqStart: 760, freqEnd: 270, peak: 0.068, len: 0.24 },
    { frac: 0.59, freqStart: 780, freqEnd: 290, peak: 0.065, len: 0.22 },
    { frac: 0.78, freqStart: 720, freqEnd: 250, peak: 0.072, len: 0.2 },
  ].forEach((beat, idx) => {
    const start = now + durSec * beat.frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.85;
    filter.frequency.setValueAtTime(beat.freqStart, start);
    filter.frequency.exponentialRampToValueAtTime(beat.freqEnd, start + beat.len);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(beat.peak, start + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, start + beat.len);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, (idx * 0.22) % 1.4, beat.len + 0.03);
    src.stop(start + beat.len + 0.03);
    activeNodes.push(src);
  });

  // Airy gliding breeze during the sweeping open-wing turn
  {
    const start = now + durSec * 0.22;
    const mid = now + durSec * 0.48;
    const end = now + durSec * 0.80;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.25;
    filter.frequency.setValueAtTime(280, start);
    filter.frequency.exponentialRampToValueAtTime(520, mid);
    filter.frequency.exponentialRampToValueAtTime(240, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.044, mid);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, 0.12);
    src.stop(end + 0.05);
    activeNodes.push(src);
  }

  // Gentle crystalline perch touchdown note as wings fold
  {
    const start = now + durSec * 0.87;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, start); // D6

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.036, start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + 0.46);
    activeNodes.push(osc);
  }

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.06);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 80);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Schedules an unhurried ~2.65s procedural audio arc for Odie's aerodynamic Dive-In into a 2D Lesson:
 * two broad push-off beats, sleek descending plunge slipstream, soft warm glass-entry shimmer,
 * gentle cupped braking beat, and a delicate perch-settle chime as the 2D lesson unblurs into focus.
 */
export function playLessonDiveAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.008;
  const durSec = durationMs / 1000;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.92, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // 1. Two unhurried liftoff wingbeats + soft cupped braking beat before 2D lesson perch touchdown
  [
    { frac: 0.03, freqStart: 940, freqEnd: 330, peak: 0.09, len: 0.24 },
    { frac: 0.16, freqStart: 860, freqEnd: 300, peak: 0.075, len: 0.22 },
    { frac: 0.74, freqStart: 740, freqEnd: 270, peak: 0.065, len: 0.20 },
  ].forEach((beat, idx) => {
    const start = now + durSec * beat.frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.9;
    filter.frequency.setValueAtTime(beat.freqStart, start);
    filter.frequency.exponentialRampToValueAtTime(beat.freqEnd, start + beat.len);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(beat.peak, start + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, start + beat.len);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.25, beat.len + 0.02);
    src.stop(start + beat.len + 0.02);
    activeNodes.push(src);
  });

  // 2. Aerodynamic downward plunge slipstream peaking right at card entry (t=0.47)
  {
    const start = now + durSec * 0.14;
    const peak = now + durSec * 0.47;
    const end = now + durSec * 0.72;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.35;
    filter.frequency.setValueAtTime(380, start);
    filter.frequency.exponentialRampToValueAtTime(860, peak);
    filter.frequency.exponentialRampToValueAtTime(250, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.068, peak);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, 0.18);
    src.stop(end + 0.05);
    activeNodes.push(src);
  }

  // 3. Soft crystalline two-note bloom as the 2D Lesson clears into focus and Odie settles
  [
    { offset: durSec * 0.51, freq: 659.25, gain: 0.032, len: 0.44 }, // E5 entry shimmer
    { offset: durSec * 0.89, freq: 1046.5, gain: 0.044, len: 0.46 }, // C6 perch settle
  ].forEach(({ offset, freq, gain, len }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gain, start + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0001, start + len);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + len + 0.04);
    activeNodes.push(osc);
  });

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.05);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 70);
    } catch {
      // Ignore cleanup errors
    }
  };
}

/**
 * Schedules an airy, ethereal ~1.5s procedural audio glide when riding a gossamer light strand
 * or soaring between galaxy clusters in Interdisciplinary Connections mode:
 * soft Arctic tern push-off wingbeat, warm aurora harmonic shimmer, and gentle arrival chime.
 */
export function playCosmicStrandGlideAudio(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.008;
  const durSec = Math.max(0.8, durationMs / 1000);
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.82, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // 1. Two soft Arctic tern wingbeats on launch & banking into the strand
  [
    { frac: 0.03, f0: 840, f1: 310, peak: 0.068, len: 0.22 },
    { frac: 0.22, f0: 760, f1: 280, peak: 0.052, len: 0.20 },
    { frac: 0.80, f0: 680, f1: 250, peak: 0.048, len: 0.18 },
  ].forEach((beat, idx) => {
    const start = now + durSec * beat.frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.85;
    filter.frequency.setValueAtTime(beat.f0, start);
    filter.frequency.exponentialRampToValueAtTime(beat.f1, start + beat.len);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(beat.peak, start + 0.028);
    env.gain.exponentialRampToValueAtTime(0.0001, start + beat.len);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.24, beat.len + 0.02);
    src.stop(start + beat.len + 0.02);
    activeNodes.push(src);
  });

  // 2. Warm ethereal gossamer harmonic swell (D5 -> A5 fifth shimmer)
  [
    { fStart: 587.33, fEnd: 659.25, peak: 0.018 },
    { fStart: 880.0, fEnd: 987.77, peak: 0.012 },
  ].forEach(({ fStart, fEnd, peak }) => {
    const start = now + durSec * 0.08;
    const mid = now + durSec * 0.52;
    const end = now + durSec * 0.94;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(fStart, start);
    osc.frequency.exponentialRampToValueAtTime(fEnd, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, mid);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(end + 0.04);
    activeNodes.push(osc);
  });

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.05);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 70);
    } catch {
      // Ignore
    }
  };
}

/**
 * Plays a delicate, crystalline harmonic fifth resonance chime when pulling a beckoning
 * cousin star card side-by-side or illuminating a cross-disciplinary bridge.
 */
export function playCousinResonanceChime(muted: boolean): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.005;
  [
    { offset: 0, freq: 783.99, peak: 0.026, dur: 0.36 }, // G5
    { offset: 0.065, freq: 1174.66, peak: 0.032, dur: 0.44 }, // D6
  ].forEach(({ offset, freq, peak, dur }) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
}

/**
 * Schedules a crisp ~1.02s procedural audio arc when tapping Odie on the top-right ring
 * to swoop right-to-left into the golden Great Hall return portal:
 * playful liftoff chirp, 3 rhythmic wingbeats, airy banking whoosh, and a warm golden D-major fifth portal swell.
 */
export function playReturnHallFlightAudioSequence(
  durationMs: number,
  muted: boolean
): () => void {
  if (muted) return () => {};
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.008;
  const durSec = Math.max(0.6, durationMs / 1000);
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.92, now);
  master.connect(ctx.destination);

  const activeNodes: AudioScheduledSourceNode[] = [];
  const noiseBuf = getNoiseBuffer(ctx);

  // Liftoff greeting chirp as Odie springs off the top-right ring
  playOdieChirp(false);

  // Three brisk wingbeats across the right-to-left banking arc
  [
    { frac: 0.05, freqStart: 940, freqEnd: 340, peak: 0.095, len: 0.19 },
    { frac: 0.26, freqStart: 850, freqEnd: 300, peak: 0.082, len: 0.18 },
    { frac: 0.49, freqStart: 770, freqEnd: 270, peak: 0.072, len: 0.17 },
  ].forEach((beat, idx) => {
    const start = now + durSec * beat.frac;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.9;
    filter.frequency.setValueAtTime(beat.freqStart, start);
    filter.frequency.exponentialRampToValueAtTime(beat.freqEnd, start + beat.len);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(beat.peak, start + 0.024);
    env.gain.exponentialRampToValueAtTime(0.0001, start + beat.len);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, idx * 0.26, beat.len + 0.02);
    src.stop(start + beat.len + 0.02);
    activeNodes.push(src);
  });

  // Airy right-to-left portal slipstream whoosh
  {
    const start = now + durSec * 0.16;
    const peak = now + durSec * 0.68;
    const end = now + durSec * 0.96;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.35;
    filter.frequency.setValueAtTime(340, start);
    filter.frequency.exponentialRampToValueAtTime(780, peak);
    filter.frequency.exponentialRampToValueAtTime(250, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(0.064, peak);
    env.gain.exponentialRampToValueAtTime(0.0001, end);

    src.connect(filter);
    filter.connect(env);
    env.connect(master);

    src.start(start, 0.2, end - start + 0.04);
    src.stop(end + 0.04);
    activeNodes.push(src);
  }

  // Warm golden D-major fifth portal swell (D4 + A4 -> F#5 shimmer)
  [
    { offsetFrac: 0.28, f0: 293.66, f1: 369.99, peak: 0.022, dur: 0.62 },
    { offsetFrac: 0.34, f0: 440.0, f1: 587.33, peak: 0.018, dur: 0.58 },
    { offsetFrac: 0.62, f0: 739.99, f1: 739.99, peak: 0.024, dur: 0.42 },
  ].forEach(({ offsetFrac, f0, f1, peak, dur }) => {
    const start = now + durSec * offsetFrac;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, start);
    if (Math.abs(f1 - f0) > 1) {
      osc.frequency.exponentialRampToValueAtTime(f1, start + dur * 0.8);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peak, start + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(env);
    env.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.04);
    activeNodes.push(osc);
  });

  return () => {
    try {
      const cancelAt = ctx.currentTime;
      master.gain.cancelScheduledValues(cancelAt);
      master.gain.setValueAtTime(master.gain.value, cancelAt);
      master.gain.linearRampToValueAtTime(0.0001, cancelAt + 0.05);
      window.setTimeout(() => {
        activeNodes.forEach((node) => {
          try {
            node.stop();
          } catch {
            // Already stopped
          }
        });
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 70);
    } catch {
      // Ignore cleanup errors
    }
  };
}

