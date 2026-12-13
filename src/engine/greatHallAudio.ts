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

let hallAudioCtx: AudioContext | null = null;
let sharedPinkNoise: AudioBuffer | null = null;
let sharedCathedralIr: AudioBuffer | null = null;
let sharedConvolver: ConvolverNode | null = null;
let sharedScoreBuffer: AudioBuffer | null = null;
let scoreLoadPromise: Promise<AudioBuffer | null> | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && 'userActivation' in navigator) {
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } })
      .userActivation;
    if (ua && ua.hasBeenActive === false) {
      return null;
    }
  }
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!hallAudioCtx || hallAudioCtx.state === 'closed') {
    hallAudioCtx = new Ctor();
    sharedPinkNoise = null;
    sharedCathedralIr = null;
    sharedConvolver = null;
    sharedScoreBuffer = null;
    scoreLoadPromise = null;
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

function loadHallScoreBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (sharedScoreBuffer) return Promise.resolve(sharedScoreBuffer);
  if (scoreLoadPromise) return scoreLoadPromise;

  scoreLoadPromise = fetch('/assets/odyssey_hall_score_loop.mp3')
    .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('score fetch failed'))))
    .then((arr) => ctx.decodeAudioData(arr))
    .then((decoded) => {
      sharedScoreBuffer = decoded;
      return decoded;
    })
    .catch(() => null);

  return scoreLoadPromise;
}

export class GreatHallSoundscapeController {
  private ambientMaster: GainNode | null = null;
  private scoreSource: AudioBufferSourceNode | null = null;
  private running = false;
  private userUnlocked = false;
  private sessionToken = 0;

  public markUserUnlocked(): void {
    this.userUnlocked = true;
  }

  public startAmbient(muted: boolean, fromUserGesture = true): void {
    if (fromUserGesture) {
      this.userUnlocked = true;
    }
    if (muted || this.running || !this.userUnlocked) return;
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    this.running = true;
    const token = ++this.sessionToken;

    const now = ctx.currentTime + 0.01;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    // Gentle orchestral background balance (`0.105`) so echoing stone footsteps ring clearly on top!
    master.gain.linearRampToValueAtTime(0.105, now + 1.4);
    master.connect(ctx.destination);
    this.ambientMaster = master;

    void loadHallScoreBuffer(ctx).then((buf) => {
      if (!buf || !this.running || this.sessionToken !== token || !this.ambientMaster) {
        return;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      // Gentle high-pass (`115 Hz`) + warm shelf so the background score never muddies low stone boot thuds
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 115;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowpass';
      warmth.frequency.value = 4600;

      src.connect(hp);
      hp.connect(warmth);
      warmth.connect(this.ambientMaster);
      src.start(ctx.currentTime + 0.02);
      this.scoreSource = src;
    });
  }

  public syncMute(muted: boolean): void {
    if (muted) {
      this.stopAmbient();
    } else if (!this.running && this.userUnlocked) {
      this.startAmbient(false, false);
    }
  }

  public stopAmbient(): void {
    this.running = false;
    this.sessionToken++;
    const ctx = hallAudioCtx;
    const master = this.ambientMaster;
    const src = this.scoreSource;
    this.ambientMaster = null;
    this.scoreSource = null;

    if (ctx && master) {
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      } catch {
        // Ignore
      }
      window.setTimeout(() => {
        try {
          src?.stop();
        } catch {
          // Ignore
        }
        try {
          master.disconnect();
        } catch {
          // Ignore
        }
      }, 280);
    }
  }

  /**
   * Plays a crisp, dignified leather-boot footstep on polished limestone flagstones with
   * authentic 2.15-second vaulted cathedral stone reverberation clearly audible above the gentle score.
   */
  public playStoneFootstep(
    side: 'left' | 'right',
    speedNorm01: number,
    muted: boolean,
    sprintBlend01 = 0
  ): void {
    if (muted || !this.userUnlocked) return;
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime + 0.004;
    const sprint = Math.max(0, Math.min(1, sprintBlend01));
    const vel = Math.max(0.48, Math.min(1.12, 0.38 + speedNorm01 * 0.62 + sprint * 0.14));
    const jitter = 0.96 + Math.random() * 0.08;

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.95, now);

    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(side === 'left' ? -0.14 : 0.14, now);
      dryBus.connect(panner);
      panner.connect(ctx.destination);
    } else {
      dryBus.connect(ctx.destination);
    }

    const reverbSend = ctx.createGain();
    reverbSend.gain.setValueAtTime(0.74 + sprint * 0.08, now);
    reverbSend.connect(getCathedralConvolver(ctx));

    const pink = getPinkNoise(ctx);

    // Layer 1: Crisp hard-leather boot heel click on dressed limestone (`1.65 - 2.35 kHz`, 26ms)
    {
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = pink;
      const clickBp = ctx.createBiquadFilter();
      clickBp.type = 'bandpass';
      clickBp.Q.value = 2.4;
      clickBp.frequency.setValueAtTime(
        ((side === 'left' ? 1760 : 1940) + sprint * 180) * jitter,
        now
      );

      const clickEnv = ctx.createGain();
      clickEnv.gain.setValueAtTime(0.0001, now);
      clickEnv.gain.linearRampToValueAtTime(0.24 * vel, now + 0.003);
      clickEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

      clickSrc.connect(clickBp);
      clickBp.connect(clickEnv);
      clickEnv.connect(dryBus);
      clickEnv.connect(reverbSend);
      clickSrc.start(now, side === 'left' ? 0.15 : 0.85, 0.04);
      clickSrc.stop(now + 0.04);
    }

    // Layer 2: Weighted boot sole & flagstone body (`108 Hz -> 52 Hz`, 92ms)
    {
      const thud = ctx.createOscillator();
      thud.type = 'triangle';
      const baseHz = ((side === 'left' ? 106 : 114) + sprint * 8) * jitter;
      thud.frequency.setValueAtTime(baseHz, now + 0.005);
      thud.frequency.exponentialRampToValueAtTime(48, now + 0.086);

      const thudLp = ctx.createBiquadFilter();
      thudLp.type = 'lowpass';
      thudLp.frequency.setValueAtTime(295, now);

      const thudEnv = ctx.createGain();
      thudEnv.gain.setValueAtTime(0.0001, now + 0.004);
      thudEnv.gain.linearRampToValueAtTime(0.18 * vel, now + 0.012);
      thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

      thud.connect(thudLp);
      thudLp.connect(thudEnv);
      thudEnv.connect(dryBus);
      thudEnv.connect(reverbSend);
      thud.start(now + 0.004);
      thud.stop(now + 0.102);
    }

    // Layer 3: Subtle stone sole roll + flowing velvet cloak rustle on brisk jog/sprint
    {
      const gritSrc = ctx.createBufferSource();
      gritSrc.buffer = pink;
      const gritBp = ctx.createBiquadFilter();
      gritBp.type = 'bandpass';
      gritBp.Q.value = 1.4;
      gritBp.frequency.setValueAtTime((side === 'left' ? 680 : 750) * jitter, now + 0.014);
      gritBp.frequency.exponentialRampToValueAtTime(380 + sprint * 120, now + 0.13);

      const gritEnv = ctx.createGain();
      gritEnv.gain.setValueAtTime(0.0001, now + 0.012);
      gritEnv.gain.linearRampToValueAtTime((0.12 + sprint * 0.045) * vel, now + 0.026);
      gritEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.135);

      gritSrc.connect(gritBp);
      gritBp.connect(gritEnv);
      gritEnv.connect(dryBus);
      gritEnv.connect(reverbSend);
      gritSrc.start(now + 0.012, side === 'left' ? 0.42 : 1.18, 0.14);
      gritSrc.stop(now + 0.15);
    }
  }

  /**
   * Warm arcane doorway resonance when stepping through an open Gothic subject portal.
   */
  public playArchwayThresholdChime(muted: boolean): void {
    if (muted) return;
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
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
    if (muted || !this.userUnlocked) return;
    const ctx = getCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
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

/**
 * Schedules the ~3.0-second film-matched in-world 3D `Odysseus -> Golden-Teal Vortex -> Odie Card Dive` score:
 *   • 0.0s - 0.8s: Sun-staff invocation & warm D-major9 chord swell
 *   • 0.25s - 2.1s: Helical golden-teal plasma & feather vortex shimmer
 *   • 1.2s - 2.9s: Crystalline emergence chime + Odie's soaring Arctic tern wingbeats into the card
 */
export function playWizardToTernAudioSequence(muted: boolean): () => void {
  if (muted) return () => {};
  const ctx = getCtx();
  if (!ctx) return () => {};
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + 0.01;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);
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

  [1.45, 1.88, 2.32].forEach((sec, idx) => {
    const t = now + sec;
    const flap = ctx.createBufferSource();
    flap.buffer = pink;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.9;
    bp.frequency.setValueAtTime(940 - idx * 80, t);
    bp.frequency.exponentialRampToValueAtTime(320, t + 0.22);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.095, t + 0.032);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    flap.connect(bp);
    bp.connect(env);
    env.connect(master);
    flap.start(t, idx * 0.3, 0.26);
    flap.stop(t + 0.26);
    nodes.push(flap);
  });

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
      } catch {
        // Ignore
      }
    }, 110);
  };
}

export function playTernToWizardAudioSequence(muted: boolean): () => void {
  if (muted) return () => {};
  const ctx = getCtx();
  if (!ctx) return () => {};
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
  const now = ctx.currentTime + 0.01;
  const master = ctx.createGain();
  master.gain.setValueAtTime(1.0, now);
  master.connect(ctx.destination);
  const nodes: AudioScheduledSourceNode[] = [];

  [880.0, 739.99, 587.33, 220.0].forEach((hz, idx) => {
    const t = now + 0.18 + idx * 0.14;
    const osc = ctx.createOscillator();
    osc.type = idx === 3 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(hz, t);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(idx === 3 ? 0.025 : 0.017, t + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    osc.connect(env);
    env.connect(master);
    osc.start(t);
    osc.stop(t + 0.75);
    nodes.push(osc);
  });

  return () => {
    try {
      master.disconnect();
    } catch {
      // Ignore
    }
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        // Ignore
      }
    });
  };
}
