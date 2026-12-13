/**
 * Galactic Threshold Light Burst State Machine & Additive 2D Canvas Renderer.
 *
 * Fires a crisp, astronomical Starlight Warp & Golden-Accent Light Burst whenever
 * the explorer crosses INTO a spiral galaxy from interstellar space ('enter') or
 * crosses OUT OF a galaxy back into open interstellar space ('exit').
 *
 * Pure state transitions are decoupled from HTML5 Canvas rendering so the burst
 * envelope, attack/decay curve, and enter/exit kinematics are deterministically
 * unit-tested via `node:test`.
 */

import { clamp } from './spatialRoomMath';

export type GalaxyLightBurstKind = 'enter' | 'exit';

export interface GalaxyLightBurstState {
  active: boolean;
  kind: GalaxyLightBurstKind;
  galaxyId: string | null;
  elapsedSec: number;
  durationSec: number;
  accentHex: string;
  secondaryHex: string;
  /** Normalized screen origin [0..1] of the threshold crossing. */
  originNx: number;
  originNy: number;
  /** Current overall luminance envelope [0..1]. */
  intensity01: number;
  /** Monotonic progress [0..1] across the burst duration for shockwave & streak kinematics. */
  progress01: number;
  /** Monotonic counter incremented on each triggered burst (useful for telemetry/tests). */
  triggerCount: number;
}

export const GALAXY_LIGHT_BURST_DURATION_SEC = 0.76;

export function createGalaxyLightBurstState(): GalaxyLightBurstState {
  return {
    active: false,
    kind: 'enter',
    galaxyId: null,
    elapsedSec: 0,
    durationSec: GALAXY_LIGHT_BURST_DURATION_SEC,
    accentHex: '#F3C979',
    secondaryHex: '#38BDF8',
    originNx: 0.5,
    originNy: 0.5,
    intensity01: 0,
    progress01: 0,
    triggerCount: 0,
  };
}

export function triggerGalaxyLightBurst(
  state: GalaxyLightBurstState,
  options: {
    kind: GalaxyLightBurstKind;
    galaxyId?: string | null;
    accentHex?: string;
    secondaryHex?: string;
    originNx?: number;
    originNy?: number;
    durationSec?: number;
  }
): void {
  state.active = true;
  state.kind = options.kind;
  state.galaxyId = options.galaxyId ?? null;
  state.elapsedSec = 0;
  state.durationSec = clamp(
    options.durationSec ?? GALAXY_LIGHT_BURST_DURATION_SEC,
    0.35,
    1.5
  );
  state.accentHex = options.accentHex || '#F3C979';
  state.secondaryHex = options.secondaryHex || '#38BDF8';
  state.originNx = clamp(options.originNx ?? 0.5, 0.2, 0.8);
  state.originNy = clamp(options.originNy ?? 0.5, 0.2, 0.8);
  state.progress01 = 0;
  // Immediate crisp initial spark on frame 0 so fast threshold crossings register right away
  state.intensity01 = 0.28;
  state.triggerCount += 1;
}

/**
 * Advances the galactic threshold burst envelope by `dtSec`.
 * Uses a fast 115ms starlight attack to peak `1.0` followed by a silky exponential decay.
 */
export function stepGalaxyLightBurst(
  state: GalaxyLightBurstState,
  dtSec: number
): number {
  if (!state.active) {
    state.intensity01 = 0;
    return 0;
  }

  const dt = clamp(dtSec, 0.001, 0.12);
  state.elapsedSec += dt;
  const p = clamp(state.elapsedSec / Math.max(0.1, state.durationSec), 0, 1);
  state.progress01 = p;

  if (p >= 1) {
    state.active = false;
    state.intensity01 = 0;
    state.progress01 = 1;
    return 0;
  }

  const attackEnd = 0.16;
  if (p <= attackEnd) {
    const t = p / attackEnd;
    // Smooth cubic ease-out up to 1.0 peak
    state.intensity01 = 0.24 + 0.76 * (1 - Math.pow(1 - t, 3));
  } else {
    const decayT = (p - attackEnd) / (1 - attackEnd);
    state.intensity01 = Math.pow(1 - decayT, 2.25);
  }

  return state.intensity01;
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 243;
    const g = parseInt(clean[1] + clean[1], 16) || 201;
    const b = parseInt(clean[2] + clean[2], 16) || 121;
    return [r, g, b];
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16) || 243;
    const g = parseInt(clean.slice(2, 4), 16) || 201;
    const b = parseInt(clean.slice(4, 6), 16) || 121;
    return [r, g, b];
  }
  return [243, 201, 121];
}

function deterministicRaySeed(index: number, salt: number): number {
  const x = Math.sin(index * 91.7 + salt * 217.3) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Renders the Galactic Entry / Exit Starlight Burst onto a full-bleed 2D overlay `<canvas>`.
 * Automatically clears and exits in O(1) when inactive (`intensity01 <= 0.004`).
 */
export class GalaxyLightBurstCanvasRenderer {
  private wasDrawing = false;

  render(
    canvas: HTMLCanvasElement,
    viewportW: number,
    viewportH: number,
    state: GalaxyLightBurstState,
    reducedMotion: boolean
  ): void {
    const dpr =
      typeof window !== 'undefined'
        ? Math.min(window.devicePixelRatio || 1, 2)
        : 1;
    const targetW = Math.max(1, Math.round(viewportW * dpr));
    const targetH = Math.max(1, Math.round(viewportH * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const activeNow = state.active && state.intensity01 > 0.004;
    const activeAttr = activeNow ? 'true' : 'false';
    if (canvas.dataset.burstActive !== activeAttr) {
      canvas.dataset.burstActive = activeAttr;
    }
    if (state.triggerCount > 0) {
      const kindAttr = state.kind;
      if (canvas.dataset.lastBurstKind !== kindAttr) {
        canvas.dataset.lastBurstKind = kindAttr;
      }
      const countStr = String(state.triggerCount);
      if (canvas.dataset.burstCount !== countStr) {
        canvas.dataset.burstCount = countStr;
      }
    }

    if (!activeNow) {
      if (this.wasDrawing) {
        const ctx = canvas.getContext('2d');
        ctx?.clearRect(0, 0, targetW, targetH);
        this.wasDrawing = false;
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.wasDrawing = true;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportW, viewportH);
    ctx.globalCompositeOperation = 'lighter';

    const cx = state.originNx * viewportW;
    const cy = state.originNy * viewportH;
    const diag = Math.hypot(viewportW, viewportH);
    const intensity = clamp(state.intensity01, 0, 1);
    const p = clamp(state.progress01, 0, 1);
    const isEnter = state.kind === 'enter';

    const [ar, ag, ab] = hexToRgbTuple(state.accentHex);
    const [sr, sg, sb] = hexToRgbTuple(state.secondaryHex);

    // 1. Warm JWST Champagne-Gold + Discipline-Accent Core Starlight Flash
    const coreRadius = diag * (isEnter ? 0.44 + p * 0.24 : 0.52 + p * 0.16);
    const corePeakAlpha = (isEnter ? 0.48 : 0.42) * intensity;
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius);
    coreGrad.addColorStop(0, `rgba(255, 249, 232, ${(corePeakAlpha * 1.05).toFixed(3)})`);
    coreGrad.addColorStop(
      0.22,
      `rgba(245, 206, 128, ${(corePeakAlpha * 0.72).toFixed(3)})`
    );
    coreGrad.addColorStop(
      0.52,
      `rgba(${ar}, ${ag}, ${ab}, ${(corePeakAlpha * 0.34).toFixed(3)})`
    );
    coreGrad.addColorStop(1, 'rgba(3, 6, 15, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(0, 0, viewportW, viewportH);

    // 2. Perimeter Atmospheric Horizon Wash (signals crossing between interstellar space & galactic sanctuary)
    const rimGrad = ctx.createRadialGradient(
      cx,
      cy,
      diag * 0.18,
      cx,
      cy,
      diag * 0.72
    );
    rimGrad.addColorStop(0, 'rgba(3, 6, 15, 0)');
    rimGrad.addColorStop(
      0.72,
      `rgba(${sr}, ${sg}, ${sb}, ${(intensity * (isEnter ? 0.16 : 0.2)).toFixed(3)})`
    );
    rimGrad.addColorStop(
      1,
      `rgba(${ar}, ${ag}, ${ab}, ${(intensity * 0.24).toFixed(3)})`
    );
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, viewportW, viewportH);

    if (!reducedMotion) {
      // 3. Expanding / Releasing Luminous Galactic Threshold Halo Ring
      const easedRing = 1 - Math.pow(1 - p, 2.4);
      const ringRadius = isEnter
        ? diag * (0.06 + easedRing * 0.62)
        : diag * (0.14 + easedRing * 0.52);
      const ringThickness = Math.max(18, diag * (0.045 * (1 - p * 0.45)));
      const rInner = Math.max(1, ringRadius - ringThickness);
      const rOuter = ringRadius + ringThickness;
      const ringAlpha = intensity * (isEnter ? 0.44 : 0.38);

      const ringGrad = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      ringGrad.addColorStop(0, 'rgba(3, 6, 15, 0)');
      ringGrad.addColorStop(
        0.42,
        `rgba(${ar}, ${ag}, ${ab}, ${(ringAlpha * 0.55).toFixed(3)})`
      );
      ringGrad.addColorStop(
        0.55,
        `rgba(255, 244, 214, ${ringAlpha.toFixed(3)})`
      );
      ringGrad.addColorStop(
        0.74,
        `rgba(${sr}, ${sg}, ${sb}, ${(ringAlpha * 0.35).toFixed(3)})`
      );
      ringGrad.addColorStop(1, 'rgba(3, 6, 15, 0)');

      ctx.beginPath();
      ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
      ctx.fillStyle = ringGrad;
      ctx.fill();

      // 4. 44 Tapered Radial Starlight Warp Streaks Streaming Past Periphery
      // Leaves central sanctuary clear so Lesson 01 (on entry) or surrounding cluster (on exit) stays crisp!
      const streakCount = 44;
      for (let i = 0; i < streakCount; i++) {
        const seedA = deterministicRaySeed(i, 1);
        const seedB = deterministicRaySeed(i, 2);
        const seedC = deterministicRaySeed(i, 3);
        const angle = (i / streakCount) * Math.PI * 2 + (seedA - 0.5) * 0.11;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        const travel = isEnter
          ? easedRing * (0.65 + seedB * 0.45)
          : (1 - easedRing * 0.55) * (0.55 + seedB * 0.35);

        const innerR = diag * (0.085 + travel * 0.32 + seedC * 0.05);
        const streakLen =
          diag * (0.09 + seedB * 0.16) * (0.45 + 0.75 * intensity);
        const outerR = innerR + streakLen;

        const x0 = cx + cosA * innerR;
        const y0 = cy + sinA * innerR;
        const x1 = cx + cosA * outerR;
        const y1 = cy + sinA * outerR;

        const useGold = i % 3 === 0;
        const useAccent = i % 3 === 1;
        const rr = useGold ? 255 : useAccent ? ar : sr;
        const rg = useGold ? 238 : useAccent ? ag : sg;
        const rb = useGold ? 196 : useAccent ? ab : sb;
        const rayAlpha = intensity * (0.24 + seedC * 0.34);

        const rayGrad = ctx.createLinearGradient(x0, y0, x1, y1);
        rayGrad.addColorStop(0, `rgba(${rr}, ${rg}, ${rb}, 0)`);
        rayGrad.addColorStop(
          isEnter ? 0.35 : 0.65,
          `rgba(255, 248, 228, ${rayAlpha.toFixed(3)})`
        );
        rayGrad.addColorStop(
          isEnter ? 0.75 : 0.3,
          `rgba(${rr}, ${rg}, ${rb}, ${(rayAlpha * 0.7).toFixed(3)})`
        );
        rayGrad.addColorStop(1, `rgba(${rr}, ${rg}, ${rb}, 0)`);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.strokeStyle = rayGrad;
        ctx.lineWidth = 1.15 + seedA * 1.65;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}
