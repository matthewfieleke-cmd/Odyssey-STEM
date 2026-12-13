/**
 * 8 Custom Subject-Themed 3D Volumetric VR Room Environments +
 * Glowing Golden 3D Catmull-Rom Journey Ribbon Canvas Renderer.
 *
 * Projects every 3D room landmark, spatial floor grid, depth mote, and
 * the golden journey ribbon through the EXACT same `CameraViewBasis` and
 * `projectWorldPoint` pipeline as the floating CSS-3D glass cards so
 * foreground DOM windows and background 3D space move in pixel-perfect lockstep.
 */

import type { SubjectId } from '../types/curriculum';
import {
  clamp,
  projectWorldPoint,
  type CameraViewBasis,
  type SpatialArcLayout,
  type Vec3,
} from './spatialRoomMath';

export interface SubjectRoomTheme {
  id: SubjectId;
  roomLabel: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  nebulaPrimary: string;
  nebulaSecondary: string;
  accentHex: string;
  secondaryHex: string;
  gridRgba: string;
  moteColors: readonly [string, string, string];
  /** Warm parchment tint used for the final portal cross-dissolve into a Lesson. */
  portalDissolveHex: string;
}

export const SUBJECT_ROOM_THEMES: Record<SubjectId, SubjectRoomTheme> = {
  math: {
    id: 'math',
    roomLabel: 'Geodesic & Calculus Scriptorium',
    skyTop: '#080C18',
    skyMid: '#121B2E',
    skyBottom: '#080D1A',
    nebulaPrimary: 'rgba(243, 201, 121, 0.20)',
    nebulaSecondary: 'rgba(56, 189, 248, 0.12)',
    accentHex: '#F3C979',
    secondaryHex: '#38BDF8',
    gridRgba: 'rgba(243, 201, 121, 0.16)',
    moteColors: ['#FDE68A', '#BAE6FD', '#F3C979'],
    portalDissolveHex: '#F4ECE0',
  },
  cs: {
    id: 'cs',
    roomLabel: 'Cryptographic Loom & Archive',
    skyTop: '#051015',
    skyMid: '#0A2229',
    skyBottom: '#050C10',
    nebulaPrimary: 'rgba(45, 212, 191, 0.20)',
    nebulaSecondary: 'rgba(243, 201, 121, 0.14)',
    accentHex: '#2DD4BF',
    secondaryHex: '#F3C979',
    gridRgba: 'rgba(45, 212, 191, 0.16)',
    moteColors: ['#99F6E4', '#FDE68A', '#F3C979'],
    portalDissolveHex: '#F4ECE0',
  },
  ce: {
    id: 'ce',
    roomLabel: 'Clockwork-to-Silicon Foundry',
    skyTop: '#090A1D',
    skyMid: '#151A3B',
    skyBottom: '#070916',
    nebulaPrimary: 'rgba(129, 140, 248, 0.24)',
    nebulaSecondary: 'rgba(245, 158, 11, 0.16)',
    accentHex: '#818CF8',
    secondaryHex: '#F59E0B',
    gridRgba: 'rgba(129, 140, 248, 0.16)',
    moteColors: ['#C7D2FE', '#FBBF24', '#5EEAD4'],
    portalDissolveHex: '#F4ECE0',
  },
  ee: {
    id: 'ee',
    roomLabel: 'Faraday Coil & Resonance Vault',
    skyTop: '#0A0D16',
    skyMid: '#171E2E',
    skyBottom: '#070A12',
    nebulaPrimary: 'rgba(245, 158, 11, 0.20)',
    nebulaSecondary: 'rgba(45, 212, 191, 0.14)',
    accentHex: '#F59E0B',
    secondaryHex: '#2DD4BF',
    gridRgba: 'rgba(245, 158, 11, 0.15)',
    moteColors: ['#FDE68A', '#5EEAD4', '#FDBA74'],
    portalDissolveHex: '#F4ECE0',
  },
  physics: {
    id: 'physics',
    roomLabel: 'Pendulum & Optics Observatory',
    skyTop: '#080A16',
    skyMid: '#14192E',
    skyBottom: '#070914',
    nebulaPrimary: 'rgba(243, 201, 121, 0.20)',
    nebulaSecondary: 'rgba(147, 197, 253, 0.13)',
    accentHex: '#F3C979',
    secondaryHex: '#93C5FD',
    gridRgba: 'rgba(243, 201, 121, 0.16)',
    moteColors: ['#FDE68A', '#BAE6FD', '#F3C979'],
    portalDissolveHex: '#F4ECE0',
  },
  chemistry: {
    id: 'chemistry',
    roomLabel: 'Alchemical Glass Conservatory',
    skyTop: '#041211',
    skyMid: '#0B2523',
    skyBottom: '#040E0E',
    nebulaPrimary: 'rgba(52, 211, 153, 0.20)',
    nebulaSecondary: 'rgba(243, 201, 121, 0.14)',
    accentHex: '#34D399',
    secondaryHex: '#F3C979',
    gridRgba: 'rgba(52, 211, 153, 0.15)',
    moteColors: ['#A7F3D0', '#FDE68A', '#F3C979'],
    portalDissolveHex: '#F4ECE0',
  },
  biology: {
    id: 'biology',
    roomLabel: 'Gothic Botanical Glasshouse',
    skyTop: '#061313',
    skyMid: '#0F2524',
    skyBottom: '#050F10',
    nebulaPrimary: 'rgba(52, 211, 153, 0.19)',
    nebulaSecondary: 'rgba(253, 230, 138, 0.13)',
    accentHex: '#34D399',
    secondaryHex: '#F3C979',
    gridRgba: 'rgba(52, 211, 153, 0.15)',
    moteColors: ['#A7F3D0', '#FDE68A', '#F3C979'],
    portalDissolveHex: '#F4ECE0',
  },
  bighistory: {
    id: 'bighistory',
    roomLabel: 'Deep-Time Cosmic Reliquary',
    skyTop: '#0B0913',
    skyMid: '#1A1424',
    skyBottom: '#08070F',
    nebulaPrimary: 'rgba(251, 146, 60, 0.20)',
    nebulaSecondary: 'rgba(243, 201, 121, 0.16)',
    accentHex: '#FB923C',
    secondaryHex: '#F3C979',
    gridRgba: 'rgba(243, 201, 121, 0.15)',
    moteColors: ['#FED7AA', '#FDE68A', '#BAE6FD'],
    portalDissolveHex: '#F4ECE0',
  },
};

export interface GoldenRibbonSpinPulse {
  /** Originating card index [0 .. cards.length - 1]. */
  cardIndex: number;
  /** Room `timeSec` when emitted. */
  emittedAtSec: number;
  /** Normalized pulse strength [0..1]. */
  intensity: number;
  /** Spin direction sign (+1 or -1) biasing wave travel along the spline. */
  direction: 1 | -1;
}

export interface RoomRenderOptions {
  timeSec: number;
  activeCardIndex: number;
  completedIndices?: ReadonlySet<number>;
  reducedMotion?: boolean;
  /** Progress [0..1] of camera emergence; drives warm golden-teal tunnel beacon fade. */
  emergeProgress?: number;
  /** True while actively flying down the dark vortex tunnel toward this 3D room. */
  isWarping?: boolean;
  /** Smooth C2 world-illumination factor [0..1] (0 deep inside dark tunnel, rises gradually on exit). */
  worldReveal?: number;
  /** Preloaded bespoke museum-grade painted 3D panorama for this subject world (canvas fallback). */
  worldImage?: HTMLImageElement | null;
  /** True when the painted 3D world panorama is rendered in a GPU-composited <img> layer behind the canvas. */
  externalWorldLayer?: boolean;
  /** Per-card normalized spin kinetic energy [0..1] illuminating ribbon anchor beads. */
  cardSpinEnergies?: ReadonlyArray<number>;
  /** Traveling luminous energy waves injected into the golden 3D ribbon by spinning cards. */
  ribbonSpinPulses?: ReadonlyArray<GoldenRibbonSpinPulse>;
}

interface RoomMote {
  x: number;
  y: number;
  z: number;
  size: number;
  colorIdx: 0 | 1 | 2;
  phase: number;
  speed: number;
}

// Deterministic seeded PRNG for consistent starfields & 3D architectural motes
function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SUBJECT_SEEDS: Record<SubjectId, number> = {
  math: 101,
  cs: 202,
  ce: 303,
  ee: 404,
  physics: 505,
  chemistry: 606,
  biology: 707,
  bighistory: 808,
};

/** Subtle per-subject color-grade wash so shared architectural worlds look distinctly tuned per discipline. */
const SUBJECT_WORLD_TINTS: Record<
  SubjectId,
  { wash: string; shaftA: string; shaftB: string; contrastDarken: number }
> = {
  physics: {
    wash: 'rgba(18, 22, 56, 0.24)',
    shaftA: 'rgba(243, 201, 121, 0.16)',
    shaftB: 'rgba(139, 124, 248, 0.14)',
    contrastDarken: 0.28,
  },
  math: {
    wash: 'rgba(10, 26, 54, 0.22)',
    shaftA: 'rgba(243, 201, 121, 0.17)',
    shaftB: 'rgba(56, 189, 248, 0.14)',
    contrastDarken: 0.26,
  },
  cs: {
    wash: 'rgba(6, 38, 42, 0.30)',
    shaftA: 'rgba(45, 212, 191, 0.18)',
    shaftB: 'rgba(243, 201, 121, 0.14)',
    contrastDarken: 0.30,
  },
  ce: {
    wash: 'rgba(18, 20, 62, 0.30)',
    shaftA: 'rgba(129, 140, 248, 0.17)',
    shaftB: 'rgba(245, 158, 11, 0.14)',
    contrastDarken: 0.28,
  },
  ee: {
    wash: 'rgba(24, 20, 32, 0.24)',
    shaftA: 'rgba(245, 158, 11, 0.18)',
    shaftB: 'rgba(45, 212, 191, 0.14)',
    contrastDarken: 0.28,
  },
  chemistry: {
    wash: 'rgba(6, 36, 34, 0.26)',
    shaftA: 'rgba(52, 211, 153, 0.18)',
    shaftB: 'rgba(243, 201, 121, 0.15)',
    contrastDarken: 0.28,
  },
  biology: {
    wash: 'rgba(28, 18, 30, 0.26)',
    shaftA: 'rgba(251, 113, 133, 0.15)',
    shaftB: 'rgba(52, 211, 153, 0.17)',
    contrastDarken: 0.28,
  },
  bighistory: {
    wash: 'rgba(24, 16, 26, 0.24)',
    shaftA: 'rgba(251, 146, 60, 0.17)',
    shaftB: 'rgba(243, 201, 121, 0.16)',
    contrastDarken: 0.28,
  },
};

const moteCache = new Map<SubjectId, RoomMote[]>();

function getRoomMotes(subjectId: SubjectId): RoomMote[] {
  const existing = moteCache.get(subjectId);
  if (existing) return existing;

  const rand = createSeededRandom(SUBJECT_SEEDS[subjectId] * 9973);
  const motes: RoomMote[] = [];
  const count = 88;

  for (let i = 0; i < count; i++) {
    const theta = (rand() - 0.5) * Math.PI * 1.9;
    const phi = (rand() - 0.5) * Math.PI * 0.68;
    const dist = 360 + rand() * 1400;

    motes.push({
      x: Math.sin(theta) * Math.cos(phi) * dist,
      y: Math.sin(phi) * dist * 0.78,
      z: Math.cos(theta) * Math.cos(phi) * dist + 240,
      size: 0.9 + rand() * 2.2,
      colorIdx: (i % 3) as 0 | 1 | 2,
      phase: rand() * Math.PI * 2,
      speed: 0.4 + rand() * 0.85,
    });
  }

  moteCache.set(subjectId, motes);
  return motes;
}

/**
 * Draws the bespoke painted 3D world panorama locked to camera yaw, pitch, zoom,
 * and warp-dive banking so the entire architectural hall breathes in genuine 3D parallax.
 */
function renderPaintedWorldPanorama(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  subjectId: SubjectId,
  basis: CameraViewBasis,
  worldImage: HTMLImageElement,
  timeSec: number,
  emergeProgress: number,
  isWarping: boolean
): void {
  const imgW = worldImage.naturalWidth || 1024;
  const imgH = worldImage.naturalHeight || 768;
  const imgAspect = imgW / imgH;
  const viewAspect = width / Math.max(1, height);

  // Overscan by 1.34x so free thumb pan, pitch, phone tilt, and banking never reveal raw edges!
  const warpZoom = isWarping ? 0.92 + emergeProgress * 0.10 : 1.02;
  const dollyZoom = clamp(1 + basis.eye.z / 2800, 0.92, 1.14);
  const overscan = 1.32 * warpZoom * dollyZoom;

  let drawW: number;
  let drawH: number;
  if (viewAspect > imgAspect) {
    drawW = width * overscan;
    drawH = drawW / imgAspect;
  } else {
    drawH = height * overscan;
    drawW = drawH * imgAspect;
  }

  const maxShiftX = Math.max(0, (drawW - width) * 0.46);
  const maxShiftY = Math.max(0, (drawH - height) * 0.44);
  const panX = clamp(-basis.yaw * width * 0.42, -maxShiftX, maxShiftX);
  const panY = clamp(-basis.pitch * height * 0.36, -maxShiftY, maxShiftY);

  ctx.save();
  ctx.translate(width * 0.5 + panX, height * 0.5 + panY);
  if (Math.abs(basis.roll) > 1e-4) {
    ctx.rotate(basis.roll * 0.65);
  }
  ctx.drawImage(worldImage, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  ctx.restore();

  // Discipline-specific atmospheric color grade + legibility contrast balance
  const tint = SUBJECT_WORLD_TINTS[subjectId];
  ctx.fillStyle = tint.wash;
  ctx.fillRect(0, 0, width, height);

  // Subtle top/bottom atmospheric depth gradient so HUD & cards float crisply inside the hall
  const depthGrad = ctx.createLinearGradient(0, 0, 0, height);
  depthGrad.addColorStop(0, `rgba(4, 9, 20, ${(tint.contrastDarken + 0.14).toFixed(2)})`);
  depthGrad.addColorStop(0.28, `rgba(4, 9, 20, ${(tint.contrastDarken * 0.55).toFixed(2)})`);
  depthGrad.addColorStop(0.72, `rgba(4, 9, 20, ${(tint.contrastDarken * 0.62).toFixed(2)})`);
  depthGrad.addColorStop(1, `rgba(3, 7, 16, ${(tint.contrastDarken + 0.20).toFixed(2)})`);
  ctx.fillStyle = depthGrad;
  ctx.fillRect(0, 0, width, height);

  // Live drifting volumetric light shafts slanting across the painted room architecture
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const shaftDrift = Math.sin(timeSec * 0.28) * width * 0.045;
  const shaft1X = width * 0.26 + panX * 0.55 + shaftDrift;
  const shaft1 = ctx.createLinearGradient(shaft1X, 0, shaft1X + width * 0.34, height * 0.88);
  shaft1.addColorStop(0, tint.shaftA);
  shaft1.addColorStop(0.55, 'rgba(243, 201, 121, 0.04)');
  shaft1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shaft1;
  ctx.beginPath();
  ctx.moveTo(shaft1X - width * 0.16, 0);
  ctx.lineTo(shaft1X + width * 0.20, 0);
  ctx.lineTo(shaft1X + width * 0.52, height);
  ctx.lineTo(shaft1X - width * 0.06, height);
  ctx.closePath();
  ctx.fill();

  const shaft2X = width * 0.78 + panX * 0.45 - shaftDrift * 0.8;
  const shaft2 = ctx.createLinearGradient(shaft2X, 0, shaft2X - width * 0.28, height * 0.86);
  shaft2.addColorStop(0, tint.shaftB);
  shaft2.addColorStop(0.55, 'rgba(45, 212, 191, 0.03)');
  shaft2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = shaft2;
  ctx.beginPath();
  ctx.moveTo(shaft2X - width * 0.14, 0);
  ctx.lineTo(shaft2X + width * 0.22, 0);
  ctx.lineTo(shaft2X + width * 0.04, height);
  ctx.lineTo(shaft2X - width * 0.44, height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the signature **Glowing Golden 3D Journey Ribbon** weaving sequentially
 * behind and between all floating cards in exact perspective registration.
 */
function renderGoldenJourneyRibbon(
  ctx: CanvasRenderingContext2D,
  basis: CameraViewBasis,
  layout: SpatialArcLayout,
  options: RoomRenderOptions
): void {
  const { ribbonPoints } = layout;
  if (ribbonPoints.length < 2) return;

  const t = options.reducedMotion ? 0 : options.timeSec;

  const projected = ribbonPoints.map((pt) => projectWorldPoint(pt, basis, 55));

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Soft outer warm-gold atmosphere ribbon
  ctx.beginPath();
  let pen = false;
  for (let i = 0; i < projected.length; i++) {
    const p = projected[i];
    if (!p.visible) {
      pen = false;
      continue;
    }
    if (!pen) {
      ctx.moveTo(p.sx, p.sy);
      pen = true;
    } else {
      ctx.lineTo(p.sx, p.sy);
    }
  }
  ctx.strokeStyle = 'rgba(243, 201, 121, 0.18)';
  ctx.lineWidth = 11;
  ctx.stroke();

  // Pass 2: Luminous brushed-gold ribbon body
  ctx.strokeStyle = 'rgba(243, 201, 121, 0.48)';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Pass 3: Crisp warm-ivory specular core filament
  ctx.strokeStyle = 'rgba(255, 248, 224, 0.78)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Pass 4: Traveling golden light comets gliding smoothly along the spline
  const cometCount = 3;
  for (let c = 0; c < cometCount; c++) {
    const u = ((t * 0.13 + c / cometCount) % 1 + 1) % 1;
    const idxFloat = u * (projected.length - 1);
    const idx = Math.floor(idxFloat);
    const frac = idxFloat - idx;
    const pA = projected[idx];
    const pB = projected[Math.min(projected.length - 1, idx + 1)];
    if (!pA?.visible || !pB?.visible) continue;

    const sx = pA.sx + (pB.sx - pA.sx) * frac;
    const sy = pA.sy + (pB.sy - pA.sy) * frac;
    const sc = pA.scale + (pB.scale - pA.scale) * frac;
    const glowR = clamp(15 * sc, 5, 19);

    const cometGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
    cometGrad.addColorStop(0, 'rgba(255, 250, 232, 0.94)');
    cometGrad.addColorStop(0.42, 'rgba(243, 201, 121, 0.48)');
    cometGrad.addColorStop(1, 'rgba(243, 201, 121, 0)');
    ctx.fillStyle = cometGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pass 4B: Spin-injected luminous energy waves rippling outward along the golden journey path!
  const pulses = options.ribbonSpinPulses;
  if (pulses && pulses.length > 0 && !options.reducedMotion && projected.length > 2) {
    const cardDenom = Math.max(1, layout.cards.length - 1);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let pIdx = 0; pIdx < pulses.length; pIdx++) {
      const pulse = pulses[pIdx];
      const age = options.timeSec - pulse.emittedAtSec;
      const lifeDur = 1.85;
      if (age < 0 || age > lifeDur || pulse.intensity <= 0.02) continue;

      const lifeT = age / lifeDur;
      const fade = Math.sin(Math.min(1, lifeT * 4.5) * Math.PI * 0.5) * Math.pow(1 - lifeT, 1.35);
      const alpha = clamp(fade * pulse.intensity, 0, 1);
      if (alpha <= 0.015) continue;

      const uOrigin = clamp(pulse.cardIndex / cardDenom, 0, 1);
      const crests = [
        { u: uOrigin + pulse.direction * age * 0.44, weight: 1.0 },
        { u: uOrigin - pulse.direction * age * 0.30, weight: 0.68 },
      ];

      for (const crest of crests) {
        if (crest.u < -0.06 || crest.u > 1.06) continue;
        const clampedU = clamp(crest.u, 0, 1);
        const centerIdxF = clampedU * (projected.length - 1);
        const halfSpan = Math.max(2, Math.round(projected.length * 0.085));
        const startI = Math.max(0, Math.floor(centerIdxF) - halfSpan);
        const endI = Math.min(projected.length - 1, Math.ceil(centerIdxF) + halfSpan);

        // Glowing golden-ivory spline wave segment
        ctx.beginPath();
        let started = false;
        for (let s = startI; s <= endI; s++) {
          const pt = projected[s];
          if (!pt?.visible) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(pt.sx, pt.sy);
            started = true;
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
        const segAlpha = alpha * crest.weight;
        ctx.strokeStyle = `rgba(255, 246, 208, ${(segAlpha * 0.62).toFixed(3)})`;
        ctx.lineWidth = 7.5;
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 253, 244, ${(segAlpha * 0.88).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        // Warm traveling wave-crest corona
        const cIdx = Math.floor(centerIdxF);
        const cFrac = centerIdxF - cIdx;
        const pA = projected[cIdx];
        const pB = projected[Math.min(projected.length - 1, cIdx + 1)];
        if (pA?.visible && pB?.visible) {
          const wx = pA.sx + (pB.sx - pA.sx) * cFrac;
          const wy = pA.sy + (pB.sy - pA.sy) * cFrac;
          const wScale = pA.scale + (pB.scale - pA.scale) * cFrac;
          const wRad = clamp(24 * wScale * (0.75 + pulse.intensity * 0.55), 8, 34);
          const wGrad = ctx.createRadialGradient(wx, wy, 0, wx, wy, wRad);
          wGrad.addColorStop(0, `rgba(255, 252, 236, ${(segAlpha * 0.92).toFixed(3)})`);
          wGrad.addColorStop(0.38, `rgba(243, 201, 121, ${(segAlpha * 0.56).toFixed(3)})`);
          wGrad.addColorStop(0.74, `rgba(45, 212, 191, ${(segAlpha * 0.24).toFixed(3)})`);
          wGrad.addColorStop(1, 'rgba(243, 201, 121, 0)');
          ctx.fillStyle = wGrad;
          ctx.beginPath();
          ctx.arc(wx, wy, wRad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // Pass 5: Subtle glowing anchor beads behind each floating card (amplified by live card spin energy!)
  const spinEnergies = options.cardSpinEnergies;
  for (let i = 0; i < layout.cards.length; i++) {
    const card = layout.cards[i];
    const rCard = Math.hypot(card.x, card.z);
    const anchor: Vec3 = {
      x: Math.sin(card.arcAngle) * (rCard + 38),
      y: card.y + 6,
      z: Math.cos(card.arcAngle) * (rCard + 38),
    };
    const p = projectWorldPoint(anchor, basis, 60);
    if (!p.visible) continue;

    const isCompleted = options.completedIndices?.has(i) ?? false;
    const isActive = i === options.activeCardIndex;
    const spinBoost = clamp(spinEnergies?.[i] ?? 0, 0, 1);
    const r = clamp((isActive ? 6.5 : 4.2) * p.scale * (1 + spinBoost * 0.65), 2.2, 13);

    const haloR = r * (2.5 + spinBoost * 1.6);
    const beadGrad = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, haloR);
    if (spinBoost > 0.08) {
      beadGrad.addColorStop(0, `rgba(255, 253, 240, ${(0.88 + spinBoost * 0.12).toFixed(3)})`);
      beadGrad.addColorStop(0.38, `rgba(243, 201, 121, ${(0.58 + spinBoost * 0.34).toFixed(3)})`);
      beadGrad.addColorStop(0.72, `rgba(45, 212, 191, ${(0.24 + spinBoost * 0.36).toFixed(3)})`);
      beadGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    } else if (isActive) {
      beadGrad.addColorStop(0, 'rgba(255, 245, 224, 0.92)');
      beadGrad.addColorStop(0.45, 'rgba(240, 113, 67, 0.58)');
      beadGrad.addColorStop(1, 'rgba(240, 113, 67, 0)');
    } else if (isCompleted) {
      beadGrad.addColorStop(0, 'rgba(224, 255, 248, 0.90)');
      beadGrad.addColorStop(0.45, 'rgba(45, 212, 191, 0.52)');
      beadGrad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    } else {
      beadGrad.addColorStop(0, 'rgba(255, 248, 224, 0.80)');
      beadGrad.addColorStop(0.45, 'rgba(243, 201, 121, 0.40)');
      beadGrad.addColorStop(1, 'rgba(243, 201, 121, 0)');
    }
    ctx.fillStyle = beadGrad;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, haloR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function computeWorldReveal(emergeProgress: number, isWarping: boolean): number {
  if (!isWarping) {
    const p = clamp(emergeProgress, 0, 1);
    return p * p * (3 - 2 * p);
  }
  const x = clamp((emergeProgress - 0.48) / 0.52, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Full-frame museum-grade painted 3D room renderer called once per rAF inside `SpatialRoomStage`.
 */
export function renderSpatialRoomCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  subjectId: SubjectId,
  basis: CameraViewBasis,
  layout: SpatialArcLayout,
  options: RoomRenderOptions
): void {
  const theme = SUBJECT_ROOM_THEMES[subjectId];
  const t = options.reducedMotion ? 0 : options.timeSec;
  const emergeP = clamp(options.emergeProgress ?? 1, 0, 1);
  const isWarping = Boolean(options.isWarping);
  const worldReveal =
    options.worldReveal !== undefined
      ? clamp(options.worldReveal, 0, 1)
      : computeWorldReveal(emergeP, isWarping);

  // 1. Background: either transparent overlay over GPU-composited painted <img> world, or full canvas fill
  if (options.externalWorldLayer) {
    ctx.clearRect(0, 0, width, height);
    // Animated volumetric light shafts bloom gently ONLY as the painted world illuminates on tunnel exit
    if (worldReveal > 0.01) {
      const tint = SUBJECT_WORLD_TINTS[subjectId];
      const shaftShiftX = clamp(-basis.yaw * width * 0.28, -width * 0.3, width * 0.3);
      const beamDriftA = Math.sin(t * 0.34) * width * 0.05 + shaftShiftX * 0.55;
      const beamDriftB = Math.cos(t * 0.28 + 1.4) * width * 0.05 + shaftShiftX * 0.35;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = worldReveal;
      const shaft1 = ctx.createLinearGradient(
        width * 0.14 + beamDriftA,
        0,
        width * 0.44 + beamDriftA,
        height * 0.88
      );
      shaft1.addColorStop(0, tint.shaftA);
      shaft1.addColorStop(0.55, 'rgba(255, 248, 224, 0.04)');
      shaft1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shaft1;
      ctx.beginPath();
      ctx.moveTo(width * 0.02 + beamDriftA, 0);
      ctx.lineTo(width * 0.34 + beamDriftA, 0);
      ctx.lineTo(width * 0.62 + beamDriftA, height);
      ctx.lineTo(width * 0.16 + beamDriftA, height);
      ctx.closePath();
      ctx.fill();

      const shaft2 = ctx.createLinearGradient(
        width * 0.84 + beamDriftB,
        0,
        width * 0.56 + beamDriftB,
        height * 0.82
      );
      shaft2.addColorStop(0, tint.shaftB);
      shaft2.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
      shaft2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shaft2;
      ctx.beginPath();
      ctx.moveTo(width * 0.70 + beamDriftB, 0);
      ctx.lineTo(width * 0.98 + beamDriftB, 0);
      ctx.lineTo(width * 0.78 + beamDriftB, height);
      ctx.lineTo(width * 0.42 + beamDriftB, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.52, theme.skyMid);
    sky.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const img = options.worldImage;
    if (img && img.complete && img.naturalWidth > 0 && worldReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = worldReveal;
      renderPaintedWorldPanorama(
        ctx,
        width,
        height,
        subjectId,
        basis,
        img,
        t,
        emergeP,
        isWarping
      );
      ctx.restore();
    } else if (worldReveal > 0.01) {
      const nebShiftX = clamp(-basis.yaw * width * 0.24, -width * 0.35, width * 0.35);
      const nebShiftY = clamp(-basis.pitch * height * 0.22, -height * 0.25, height * 0.25);
      const neb1X = width * 0.72 + nebShiftX;
      const neb1Y = height * 0.28 + nebShiftY;
      ctx.save();
      ctx.globalAlpha = worldReveal;
      const neb1 = ctx.createRadialGradient(neb1X, neb1Y, 0, neb1X, neb1Y, Math.max(width, height) * 0.62);
      neb1.addColorStop(0, theme.nebulaPrimary);
      neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  // 3. Warm golden-teal luminous tunnel-exit halo radiating BEHIND the tiny approaching cards!
  //    Makes the distant card constellation shine unmistakably as the light at the end of the dark tunnel.
  const beaconStrength = isWarping
    ? clamp(1 - Math.pow(emergeP, 1.35), 0, 1)
    : clamp((1 - emergeP) * 0.45, 0, 0.45);
  if (beaconStrength > 0.01) {
    const centerWorld: Vec3 = { x: 0, y: 0, z: layout.radius };
    const centerProj = projectWorldPoint(centerWorld, basis, 55);
    const bx = centerProj.visible ? centerProj.sx : width * 0.5;
    const by = centerProj.visible ? centerProj.sy : height * 0.49;
    const haloRadius = Math.min(width, height) * (0.26 + emergeP * 0.46);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const beacon = ctx.createRadialGradient(bx, by, 0, bx, by, haloRadius);
    beacon.addColorStop(0, `rgba(255, 245, 214, ${(0.68 * beaconStrength).toFixed(3)})`);
    beacon.addColorStop(0.28, `rgba(243, 201, 121, ${(0.46 * beaconStrength).toFixed(3)})`);
    beacon.addColorStop(0.62, `rgba(45, 212, 191, ${(0.24 * beaconStrength).toFixed(3)})`);
    beacon.addColorStop(1, 'rgba(4, 9, 20, 0)');
    ctx.fillStyle = beacon;
    ctx.beginPath();
    ctx.arc(bx, by, haloRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Floating 3D starlight & atmospheric dust motes bloom smoothly with world illumination
  if (worldReveal > 0.02) {
    const motes = getRoomMotes(subjectId);
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const driftY = Math.sin(t * m.speed + m.phase) * 14;
      const p = projectWorldPoint({ x: m.x, y: m.y + driftY, z: m.z }, basis, 60);
      if (!p.visible || p.sx < -16 || p.sx > width + 16 || p.sy < -16 || p.sy > height + 16) {
        continue;
      }
      const r = clamp(m.size * p.scale * 1.35, 0.65, 3.4);
      const twinkle = 0.45 + 0.45 * Math.sin(t * (1.2 + m.speed) + m.phase);
      const depthFade = clamp(1.25 - p.cz / 2100, 0.2, 0.92);
      ctx.globalAlpha = twinkle * depthFade * worldReveal;
      ctx.fillStyle = theme.moteColors[m.colorIdx];
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 5. Glowing Golden 3D Journey Ribbon weaving behind the floating constellation
  const ribbonReveal = isWarping ? clamp((emergeP - 0.18) / 0.48, 0, 1) : 1;
  if (ribbonReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = ribbonReveal * ribbonReveal * (3 - 2 * ribbonReveal);
    renderGoldenJourneyRibbon(ctx, basis, layout, options);
    ctx.restore();
  }

  // 6. Gentle peripheral vignette framing the painted 3D world and thick dark-glass cards
  if (worldReveal > 0.02) {
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.48,
      Math.min(width, height) * 0.36,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.84
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(2, 6, 14, ${(0.42 * worldReveal).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }
}
