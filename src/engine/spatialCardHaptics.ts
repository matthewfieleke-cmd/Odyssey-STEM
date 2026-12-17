/**
 * Cross-Platform Tactile Haptics & Hydrostatic "Stone Sphere on Water" Audio Engine
 * for Odyssey's 3D Subtopic & Lesson Monolith Cards.
 *
 * Delivers genuine physical resistance when manipulating, pumping, and braking heavy
 * spinning monoliths:
 *   1. Web Vibration API (`navigator.vibrate`) textured shear pulse trains on Android/mobile
 *   2. iOS 17.4+ Safari hidden `<input type="checkbox" switch>` native Taptic Engine fallback
 *      during active touch gestures (strictly `inert` + `aria-hidden="true"` offscreen)
 *   3. Procedural Web Audio hydrostatic water-film glide, sub-bass stone-shear resistance,
 *      overdrive crystalline harmonics & Odie's delighted avian chirp (strictly gated by `muted`)
 */

import { registerManagedAudioContext } from './mediaLifecycle';

let spinAudioCtx: AudioContext | null = null;
let spinNoiseBuffer: AudioBuffer | null = null;

interface ContinuousHydrostaticRig {
  ctx: AudioContext;
  glideGain: GainNode;
  glideFilter: BiquadFilterNode;
  shearGain: GainNode;
  shearOsc: OscillatorNode;
  shearNoiseGain: GainNode;
  shearFilter: BiquadFilterNode;
  sources: AudioScheduledSourceNode[];
}

let activeHydroRig: ContinuousHydrostaticRig | null = null;
let iosSwitchLabel: HTMLLabelElement | null = null;

function supportsNavigatorVibrate(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.vibrate === 'function'
  );
}

function isIosTouchDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /\b(iPhone|iPad|iPod)\b/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

function triggerIosTapticFallback(): void {
  if (typeof document === 'undefined' || !isIosTouchDevice()) return;
  try {
    if (!iosSwitchLabel) {
      const host = document.createElement('div');
      host.setAttribute('aria-hidden', 'true');
      host.setAttribute('inert', '');
      host.style.position = 'fixed';
      host.style.left = '-9999px';
      host.style.top = '-9999px';
      host.style.width = '1px';
      host.style.height = '1px';
      host.style.opacity = '0';
      host.style.pointerEvents = 'none';

      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.tabIndex = -1;
      input.setAttribute('switch', '');
      label.appendChild(input);
      host.appendChild(label);
      document.body.appendChild(host);
      iosSwitchLabel = label;
    }
    iosSwitchLabel.click();
  } catch {
    // Ignore in environments without DOM or switch support
  }
}

function pulseHaptic(pattern: number | number[], allowIosSwitch = false): void {
  if (supportsNavigatorVibrate()) {
    try {
      navigator.vibrate(pattern);
      return;
    } catch {
      // Fall through cleanly
    }
  }
  if (allowIosSwitch) {
    triggerIosTapticFallback();
  }
}

function getSpinAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!spinAudioCtx || spinAudioCtx.state === 'closed') {
    spinAudioCtx = new Ctor();
    registerManagedAudioContext(spinAudioCtx);
    spinNoiseBuffer = null;
    activeHydroRig = null;
  }
  return spinAudioCtx;
}

function getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (spinNoiseBuffer && spinNoiseBuffer.sampleRate === ctx.sampleRate) {
    return spinNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 2.0);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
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
  spinNoiseBuffer = buffer;
  return buffer;
}

function ensureHydrostaticRig(): ContinuousHydrostaticRig | null {
  const ctx = getSpinAudioContext();
  if (!ctx) return null;
  if (activeHydroRig && activeHydroRig.ctx === ctx) {
    return activeHydroRig;
  }

  const noise = getPinkNoiseBuffer(ctx);
  const now = ctx.currentTime;

  // 1. Laminar water-bearing stone glide (warm low-mid bandpassed pink noise)
  const glideSrc = ctx.createBufferSource();
  glideSrc.buffer = noise;
  glideSrc.loop = true;

  const glideFilter = ctx.createBiquadFilter();
  glideFilter.type = 'bandpass';
  glideFilter.frequency.setValueAtTime(140, now);
  glideFilter.Q.value = 1.25;

  const glideGain = ctx.createGain();
  glideGain.gain.setValueAtTime(0.00001, now);

  glideSrc.connect(glideFilter);
  glideFilter.connect(glideGain);
  glideGain.connect(ctx.destination);
  glideSrc.start(now);

  // 2. Heavy stone-on-water momentum-clash shear (sub-bass resonance + textured shear noise)
  const shearOsc = ctx.createOscillator();
  shearOsc.type = 'triangle';
  shearOsc.frequency.setValueAtTime(72, now);

  const shearOscLP = ctx.createBiquadFilter();
  shearOscLP.type = 'lowpass';
  shearOscLP.frequency.setValueAtTime(165, now);

  const shearGain = ctx.createGain();
  shearGain.gain.setValueAtTime(0.00001, now);

  shearOsc.connect(shearOscLP);
  shearOscLP.connect(shearGain);
  shearGain.connect(ctx.destination);
  shearOsc.start(now);

  const shearNoiseSrc = ctx.createBufferSource();
  shearNoiseSrc.buffer = noise;
  shearNoiseSrc.loop = true;

  const shearFilter = ctx.createBiquadFilter();
  shearFilter.type = 'bandpass';
  shearFilter.frequency.setValueAtTime(210, now);
  shearFilter.Q.value = 2.2;

  const shearNoiseGain = ctx.createGain();
  shearNoiseGain.gain.setValueAtTime(0.00001, now);

  shearNoiseSrc.connect(shearFilter);
  shearFilter.connect(shearNoiseGain);
  shearNoiseGain.connect(ctx.destination);
  shearNoiseSrc.start(now, 0.45);

  activeHydroRig = {
    ctx,
    glideGain,
    glideFilter,
    shearGain,
    shearOsc,
    shearNoiseGain,
    shearFilter,
    sources: [glideSrc, shearOsc, shearNoiseSrc],
  };
  return activeHydroRig;
}

export class SpatialCardTactileController {
  private lastSlipPulseMs = 0;
  private lastGrabPulseMs = 0;
  private lastWheelTickMs = 0;

  /** Unlocks audio inside a synchronous pointerdown gesture when unmuted. */
  public unlock(muted: boolean): void {
    if (muted) return;
    const ctx = getSpinAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  /** Tactile confirmation when thumb catches or touches the mobile Virtual Haptic Scroll Wheel. */
  public onWheelGrab(caughtFastSpin: boolean, muted: boolean): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastGrabPulseMs > 45) {
      this.lastGrabPulseMs = nowMs;
      pulseHaptic(caughtFastSpin ? [11, 16, 6] : 4, true);
    }

    if (muted) return;
    const ctx = getSpinAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const t = ctx.currentTime + 0.003;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(caughtFastSpin ? 155 : 210, t);
    osc.frequency.exponentialRampToValueAtTime(caughtFastSpin ? 72 : 112, t + 0.036);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(caughtFastSpin ? 0.028 : 0.012, t + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  /** Crisp machined detent click as the Virtual Haptic Scroll Wheel crosses angular notches. */
  public onWheelDetentTick(speedNorm01: number, muted: boolean): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastWheelTickMs < 24) return;
    this.lastWheelTickMs = nowMs;

    const clampedSpeed = Math.max(0, Math.min(1, speedNorm01));
    const vibMs = clampedSpeed > 0.65 ? 3 : 5;
    // Trigger iOS Taptic switch fallback at comfortable cadence so rapid flicks never queue-flood Safari
    const allowIosSwitch = nowMs - this.lastGrabPulseMs > 52;
    if (allowIosSwitch) {
      this.lastGrabPulseMs = nowMs;
    }
    pulseHaptic(vibMs, allowIosSwitch);

    if (muted) return;
    const ctx = getSpinAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const t = ctx.currentTime + 0.002;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const baseFreq = 420 + clampedSpeed * 260;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(165, t + 0.022);

    const env = ctx.createGain();
    const peak = 0.009 + clampedSpeed * 0.008;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.032);
  }

  /** Tactile confirmation on touching a heavy monolith (stronger cushioned thud if catching a fast spin). */
  public onCardGrab(caughtFastSpin: boolean, initialSpeed: number, muted: boolean): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastGrabPulseMs > 60) {
      this.lastGrabPulseMs = nowMs;
      pulseHaptic(caughtFastSpin ? [14, 22, 8] : 6, true);
    }

    if (muted) return;
    const ctx = getSpinAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const t = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startFreq = caughtFastSpin ? 108 : 138;
    const endFreq = caughtFastSpin ? 48 : 74;
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + (caughtFastSpin ? 0.11 : 0.055));

    const env = ctx.createGain();
    const peak = caughtFastSpin
      ? Math.min(0.075, 0.032 + initialSpeed * 0.0025)
      : 0.018;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t + (caughtFastSpin ? 0.12 : 0.06));

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  /**
   * Rate-limited frictional resistance haptic ticks while fighting/braking an active spin.
   * Faster/harder clashes pulse crisply so the user physically feels the stone slab's momentum!
   */
  public onMomentumSlipFrame(slipIntensity: number, nowMs: number): void {
    if (slipIntensity < 0.22) return;
    const intervalMs = Math.round(108 - slipIntensity * 48); // 60ms..108ms
    if (nowMs - this.lastSlipPulseMs < intervalMs) return;
    this.lastSlipPulseMs = nowMs;

    const durMs = Math.round(6 + slipIntensity * 9);
    pulseHaptic(durMs, false);
  }

  /** Solid inflection thud at the exact moment opposing push bleeds spin velocity across 0 and reverses. */
  public onMomentumTurnaround(muted: boolean): void {
    pulseHaptic([16, 18, 7], true);
    if (muted) return;

    const ctx = getSpinAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.005;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(126, t);
    osc.frequency.exponentialRampToValueAtTime(62, t + 0.095);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, t);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.052, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.105);

    osc.connect(lp);
    lp.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  /** Celebratory prismatic shimmer chime + soft happy Odie chirp when pumping a card into overdrive. */
  public onEnterOverdrive(muted: boolean): void {
    pulseHaptic([8, 24, 12], true);
    if (muted) return;

    const ctx = getSpinAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.01;

    // 1. Warm prismatic glass-stone harmonic triad (D5 + A5 + F#6)
    const notes = [
      { freq: 587.33, gain: 0.022, len: 0.42, delay: 0 },
      { freq: 880.0, gain: 0.018, len: 0.46, delay: 0.035 },
      { freq: 1479.98, gain: 0.014, len: 0.52, delay: 0.07 },
    ];
    for (const n of notes) {
      const start = t + n.delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(n.gain, start + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, start + n.len);

      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + n.len + 0.03);
    }

    // 2. Cheerful soft Arctic-tern two-note curiosity trill from Odie's perch
    const chirps = [
      { start: t + 0.09, f0: 1760, f1: 2240, dur: 0.075, peak: 0.014 },
      { start: t + 0.19, f0: 1980, f1: 2560, dur: 0.095, peak: 0.016 },
    ];
    for (const ch of chirps) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(ch.f0, ch.start);
      osc.frequency.exponentialRampToValueAtTime(ch.f1, ch.start + ch.dur * 0.65);
      osc.frequency.exponentialRampToValueAtTime(ch.f0 * 1.08, ch.start + ch.dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, ch.start);
      env.gain.linearRampToValueAtTime(ch.peak, ch.start + 0.014);
      env.gain.exponentialRampToValueAtTime(0.0001, ch.start + ch.dur);

      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(ch.start);
      osc.stop(ch.start + ch.dur + 0.02);
    }
  }

  /** Delicate magnetic alignment detent when a spun monolith glides smoothly to upright rest. */
  public onSettleDetent(muted: boolean): void {
    pulseHaptic(4, false);
    if (muted) return;

    const ctx = getSpinAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.005;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.exponentialRampToValueAtTime(392.0, t + 0.055);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.012, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(env);
    env.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.075);
  }

  private smoothGlideVol = 0;
  private smoothShearVol = 0;
  private smoothShearNoiseVol = 0;

  /**
   * Updates continuous 60fps hydrostatic water-glide & stone-shear audio modulation
   * using zero-allocation JS exponential smoothing (never flooding WebAudio AudioParamTimeline).
   */
  public syncContinuousHydrostaticAudio(
    maxAngularSpeed: number,
    maxSlipIntensity: number,
    muted: boolean
  ): void {
    const isIdle = muted || (maxAngularSpeed < 0.25 && maxSlipIntensity < 0.05);
    if (isIdle) {
      if (activeHydroRig && activeHydroRig.ctx.state === 'running') {
        this.smoothGlideVol *= 0.78;
        this.smoothShearVol *= 0.75;
        this.smoothShearNoiseVol *= 0.75;
        activeHydroRig.glideGain.gain.value = this.smoothGlideVol < 0.0001 ? 0 : this.smoothGlideVol;
        activeHydroRig.shearGain.gain.value = this.smoothShearVol < 0.0001 ? 0 : this.smoothShearVol;
        activeHydroRig.shearNoiseGain.gain.value =
          this.smoothShearNoiseVol < 0.0001 ? 0 : this.smoothShearNoiseVol;
      }
      return;
    }

    const ctx = getSpinAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const rig = ensureHydrostaticRig();
    if (!rig) return;

    const normSpeed = Math.min(1, maxAngularSpeed / 18);
    const targetGlideVol = Math.pow(normSpeed, 1.25) * 0.038;
    const glideFreq = 115 + normSpeed * 265;

    this.smoothGlideVol += (targetGlideVol - this.smoothGlideVol) * 0.28;
    rig.glideFilter.frequency.value = glideFreq;
    rig.glideGain.gain.value = this.smoothGlideVol;

    const shear = Math.max(0, Math.min(1, maxSlipIntensity));
    const targetShearVol = shear > 0.08 ? Math.pow(shear, 1.15) * 0.046 : 0;
    const targetShearNoiseVol = shear > 0.08 ? shear * 0.028 : 0;

    this.smoothShearVol += (targetShearVol - this.smoothShearVol) * 0.34;
    this.smoothShearNoiseVol += (targetShearNoiseVol - this.smoothShearNoiseVol) * 0.34;

    rig.shearOsc.frequency.value = 64 + shear * 54 + normSpeed * 18;
    rig.shearFilter.frequency.value = 175 + shear * 190;
    rig.shearGain.gain.value = this.smoothShearVol;
    rig.shearNoiseGain.gain.value = this.smoothShearNoiseVol;
  }

  public silenceAll(): void {
    this.smoothGlideVol = 0;
    this.smoothShearVol = 0;
    this.smoothShearNoiseVol = 0;
    if (activeHydroRig && activeHydroRig.ctx.state === 'running') {
      activeHydroRig.glideGain.gain.value = 0;
      activeHydroRig.shearGain.gain.value = 0;
      activeHydroRig.shearNoiseGain.gain.value = 0;
    }
  }
}
