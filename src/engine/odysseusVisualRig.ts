/**
 * Photorealistic Cinema Renderer for Odysseus (Wizard Form of Odie) — Full-Body Third-Person View.
 *
 * Uses the 12-pose 1080p Odysseus sprite atlas (`/assets/odysseus_55s_atlas.png`,
 * 2160x1120, 6x2 grid of 360x560 normalized full-body poses) extracted directly from
 * `Odyssey-Intro-55s.mp4` (`0:13.6 - 0:54.85`):
 *   • Frame 0 (`idle_055`): Exact `0:54.85` centered Great Hall resting stance
 *   • Frames 1..8 (`walk_0` .. `walk_7`): Full 8-phase dignified walking stride (`0:15 - 0:23`)
 *   • Frame 9 (`turn_right`): Looking/gesturing toward right-side portals (`0:13.95`)
 *   • Frame 10 (`turn_left`): Looking/gesturing toward left-side portals (`0:28.15`)
 *   • Frame 11 (`conjure_wave`): Wide staff-invocation wave conjuring 3D Subtopic cards (`0:16.95`)
 *
 * Includes live golden solar corona shimmer on his 12-point sun-star, grounded contact shadow +
 * long `~225°` bottom-left directional cloak & staff floor shadow matching `0:55`, and bottom-up
 * dissolve clipping during the 4.0-second transfiguration into Odie.
 */

export interface OdysseusRenderOptions {
  /** Bottom-center foot anchor X in target canvas coordinates. */
  footX: number;
  /** Bottom-center foot anchor Y in target canvas coordinates. */
  footY: number;
  /** Total figure height from boot soles to pointed hat tip (pixels). */
  heightPx: number;
  /** Overall opacity [0..1]. */
  alpha?: number;
  /** Elapsed time (seconds) for subtle breathing and solar corona shimmer. */
  timeSec?: number;
  /** Continuous stride cycle phase (radians) for natural 8-frame film walk cadence. */
  stridePhaseRad?: number;
  /** Normalized walking stride intensity [0..1]. */
  strideAmplitude01?: number;
  /** Right-hand golden sun-staff raise [0 = walking/resting, 1 = wide conjuring wave]. */
  staffRaise01?: number;
  /** Cloak wind billow [0 = natural drape, 1 = billowing wide into vortex]. */
  cloakBillow01?: number;
  /** Bottom-up dissolve progress [0 = intact wizard, 1 = completely dissolved into vortex]. */
  dissolve01?: number;
  /** Head/shoulder yaw turn [-1 = looking left, +1 = looking right]. */
  turnBias?: number;
  /** Whether to draw the grounded contact & directional `0:55` floor shadow under the boots. */
  drawContactShadow?: boolean;
}

export interface OdysseusStaffLightAnchor {
  /** Canvas X of the blazing 12-point golden sun-star core. */
  x: number;
  /** Canvas Y of the blazing 12-point golden sun-star core. */
  y: number;
}

const ATLAS_URL = '/assets/odysseus_55s_atlas.png';
const ATLAS_COLS = 6;
const ATLAS_FRAME_W = 360;
const ATLAS_FRAME_H = 560;
const ATLAS_FOOT_X = 172;
const ATLAS_FOOT_Y = 528;
const ATLAS_FIGURE_H = 492; // y = 36 (hat tip) .. 528 (boot sole)

const ATLAS_FRAMES: ReadonlyArray<{ orbX: number; orbY: number }> = [
  { orbX: 303, orbY: 103 }, // 0: idle_055
  { orbX: 285, orbY: 118 }, // 1: walk_0
  { orbX: 325, orbY: 157 }, // 2: walk_1
  { orbX: 304, orbY: 129 }, // 3: walk_2
  { orbX: 248, orbY: 128 }, // 4: walk_3
  { orbX: 287, orbY: 126 }, // 5: walk_4
  { orbX: 255, orbY: 138 }, // 6: walk_5
  { orbX: 305, orbY: 146 }, // 7: walk_6
  { orbX: 312, orbY: 153 }, // 8: walk_7
  { orbX: 351, orbY: 135 }, // 9: turn_right
  { orbX: 274, orbY: 156 }, // 10: turn_left
  { orbX: 347, orbY: 117 }, // 11: conjure_wave
];

let atlasImg: HTMLImageElement | null = null;
let atlasLoaded = false;
const atlasListeners = new Set<() => void>();

function ensureOdysseusAtlas(): HTMLImageElement | null {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return null;
  if (atlasImg) {
    return atlasLoaded ? atlasImg : null;
  }
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    if (img.naturalWidth > 0) {
      atlasLoaded = true;
      atlasListeners.forEach((cb) => {
        try {
          cb();
        } catch {
          // Ignore listener error
        }
      });
    }
  };
  img.src = ATLAS_URL;
  atlasImg = img;
  if (img.complete && img.naturalWidth > 0) {
    atlasLoaded = true;
    return img;
  }
  return null;
}

if (typeof window !== 'undefined') {
  ensureOdysseusAtlas();
}

/**
 * Registers a callback invoked once `/assets/odysseus_55s_atlas.png` finishes decoding
 * (or immediately on a microtask if already decoded). Returns an unsubscribe function.
 */
export function onOdysseusAtlasReady(listener: () => void): () => void {
  ensureOdysseusAtlas();
  if (atlasLoaded) {
    queueMicrotask(listener);
    return () => {};
  }
  atlasListeners.add(listener);
  return () => {
    atlasListeners.delete(listener);
  };
}

export function isOdysseusAtlasLoaded(): boolean {
  ensureOdysseusAtlas();
  return atlasLoaded;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function selectOdysseusAtlasFrameIndex(
  stridePhaseRad: number,
  strideAmplitude01: number,
  staffRaise01: number,
  turnBias = 0
): number {
  if (staffRaise01 >= 0.35) {
    return 11; // Wide conjuring wave pose
  }
  if (strideAmplitude01 >= 0.08) {
    const twoPi = Math.PI * 2;
    const wrapped = ((stridePhaseRad % twoPi) + twoPi) % twoPi;
    const slot = Math.floor((wrapped / twoPi) * 8) % 8;
    return 1 + slot; // 1..8 full 8-frame film stride
  }
  if (turnBias > 0.38) {
    return 9; // Looking right
  }
  if (turnBias < -0.38) {
    return 10; // Looking left
  }
  return 0; // Exact 0:54.85 centered Great Hall stance
}

/**
 * Renders the photorealistic 12-pose Odysseus extracted directly from `Odyssey-Intro-55s.mp4`
 * and returns the exact canvas coordinates of his blazing 12-point golden sun-star core.
 */
export function renderOdysseusOverShoulder(
  ctx: CanvasRenderingContext2D,
  opts: OdysseusRenderOptions
): OdysseusStaffLightAnchor {
  const alpha = clamp01(opts.alpha ?? 1);
  const dissolve = clamp01(opts.dissolve01 ?? 0);
  const H = Math.max(64, opts.heightPx);
  const t = opts.timeSec ?? 0;
  const strideAmp = clamp01(opts.strideAmplitude01 ?? 0);
  const stridePhase = opts.stridePhaseRad ?? 0;
  const staffRaise = clamp01(opts.staffRaise01 ?? 0);
  const billow = clamp01(opts.cloakBillow01 ?? 0);
  const turn = Math.max(-1, Math.min(1, opts.turnBias ?? 0));

  // Dignified subtle stride bob & lateral weight transfer (Frames 1..8 already carry real film leg/cloak motion)
  const walkBobY = -Math.abs(Math.sin(stridePhase)) * H * 0.0085 * strideAmp;
  const walkSwayX = Math.cos(stridePhase) * H * 0.0055 * strideAmp;
  const breatheY = Math.sin(t * 1.55) * H * 0.0028;

  const baseX = opts.footX + walkSwayX;
  const baseY = opts.footY + walkBobY + breatheY;

  const realImg = ensureOdysseusAtlas();
  if (realImg) {
    const fi = selectOdysseusAtlasFrameIndex(stridePhase, strideAmp, staffRaise, turn);
    const meta = ATLAS_FRAMES[fi];
    const scale = H / ATLAS_FIGURE_H;
    const scaleX = scale * (1 + billow * 0.075) * (1 - Math.abs(turn) * 0.024);
    const scaleY = scale * (1 + staffRaise * 0.018);
    const skewX = turn * 0.026;

    const localOrbX = meta.orbX - ATLAS_FOOT_X;
    const localOrbY = meta.orbY - ATLAS_FOOT_Y;
    const staffOrbX = baseX + localOrbX * scaleX + localOrbY * skewX * scaleY;
    const staffOrbY = baseY + localOrbY * scaleY;

    if (alpha <= 0.004 || dissolve >= 0.995) {
      return { x: staffOrbX, y: staffOrbY };
    }

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Bottom-up dissolve clip region during transfiguration into Odie
    if (dissolve > 0.002) {
      const topLimit = baseY - H * 1.22;
      const dissolveCutY = lerp(baseY + H * 0.08, baseY - H * 1.05, dissolve);
      ctx.beginPath();
      ctx.rect(baseX - H * 0.95, topLimit, H * 1.9, Math.max(0, dissolveCutY - topLimit));
      ctx.clip();
    }

    // 2. Grounded contact shadow + dramatic 0:55 bottom-left (~225 deg) cloak & staff directional shadow
    if (opts.drawContactShadow !== false && dissolve < 0.28) {
      const shAlpha = (1 - dissolve * 3.5) * 0.52;

      // Long diagonal cloak & staff shadow cast toward bottom-left from upper-right clerestory sun + staff light
      ctx.save();
      ctx.translate(baseX, baseY - H * 0.01);
      const diagGrad = ctx.createLinearGradient(0, 0, -H * 0.48, H * 0.22);
      diagGrad.addColorStop(0, `rgba(10, 8, 6, ${(shAlpha * 0.85).toFixed(3)})`);
      diagGrad.addColorStop(0.55, `rgba(10, 8, 6, ${(shAlpha * 0.42).toFixed(3)})`);
      diagGrad.addColorStop(1, 'rgba(10, 8, 6, 0)');
      ctx.fillStyle = diagGrad;
      ctx.beginPath();
      ctx.moveTo(-H * 0.16, -H * 0.01);
      ctx.lineTo(H * 0.14, 0);
      ctx.lineTo(-H * 0.34, H * 0.22);
      ctx.lineTo(-H * 0.54, H * 0.17);
      ctx.closePath();
      ctx.fill();

      // Thin crisp staff shadow line offset to the right
      ctx.beginPath();
      ctx.moveTo(H * 0.18, 0);
      ctx.lineTo(H * 0.21, 0);
      ctx.lineTo(H * 0.02, H * 0.21);
      ctx.lineTo(-H * 0.02, H * 0.21);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const shRx = H * (0.23 + billow * 0.05);
      const shRy = H * 0.044;
      ctx.save();
      ctx.translate(baseX, baseY - H * 0.006);
      ctx.scale(1, shRy / shRx);
      const shGrad = ctx.createRadialGradient(0, 0, shRx * 0.1, 0, 0, shRx);
      shGrad.addColorStop(0, `rgba(10, 8, 6, ${shAlpha.toFixed(3)})`);
      shGrad.addColorStop(0.6, `rgba(10, 8, 6, ${(shAlpha * 0.46).toFixed(3)})`);
      shGrad.addColorStop(1, 'rgba(10, 8, 6, 0)');
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.arc(0, 0, shRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Draw the actual 1080p photorealistic Odysseus frame from the 6x2 atlas (inset 4px to prevent cell-edge bleed)
    const col = fi % ATLAS_COLS;
    const row = Math.floor(fi / ATLAS_COLS);
    const inset = 4;
    const sx = col * ATLAS_FRAME_W + inset;
    const sy = row * ATLAS_FRAME_H + inset;
    const sw = ATLAS_FRAME_W - inset * 2;
    const sh = ATLAS_FRAME_H - inset * 2;

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.transform(scaleX, 0, skewX * scaleY, scaleY, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      realImg,
      sx,
      sy,
      sw,
      sh,
      -ATLAS_FOOT_X + inset,
      -ATLAS_FOOT_Y + inset,
      sw,
      sh
    );
    ctx.restore();

    // 4. Breathing warm molten-gold solar corona around the 12-point sun-star staff head
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 1 + Math.sin(t * 3.6) * 0.075 + staffRaise * 0.28;
    const coronaR = H * (0.135 + staffRaise * 0.08) * pulse;
    const bloom = ctx.createRadialGradient(
      staffOrbX,
      staffOrbY,
      H * 0.018,
      staffOrbX,
      staffOrbY,
      coronaR
    );
    bloom.addColorStop(0, `rgba(255, 246, 204, ${(0.22 + staffRaise * 0.24).toFixed(3)})`);
    bloom.addColorStop(0.34, `rgba(255, 204, 96, ${(0.18 + staffRaise * 0.18).toFixed(3)})`);
    bloom.addColorStop(0.7, 'rgba(245, 158, 46, 0.07)');
    bloom.addColorStop(1, 'rgba(245, 158, 46, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(staffOrbX, staffOrbY, coronaR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Luminous golden & emerald-teal unravel frontier during transfiguration dissolve
    if (dissolve > 0.015 && dissolve < 0.98) {
      const frontierY = lerp(baseY + H * 0.02, baseY - H * 1.02, dissolve);
      const hemHalfW = H * (0.25 + billow * 0.09);
      const frontierGlow = ctx.createLinearGradient(
        baseX,
        frontierY - H * 0.075,
        baseX,
        frontierY + H * 0.02
      );
      frontierGlow.addColorStop(0, 'rgba(255, 248, 220, 0)');
      frontierGlow.addColorStop(0.62, 'rgba(45, 212, 191, 0.42)');
      frontierGlow.addColorStop(1, 'rgba(255, 242, 194, 0.90)');
      ctx.fillStyle = frontierGlow;
      ctx.fillRect(baseX - hemHalfW * 1.15, frontierY - H * 0.075, hemHalfW * 2.3, H * 0.095);
    }

    ctx.restore();
    return { x: staffOrbX, y: staffOrbY };
  }

  // Fallback procedural silhouette strictly prior to image decode or in Node unit tests
  const staffHandX = baseX + H * (0.20 + billow * 0.03 + turn * 0.025);
  const staffOrbX = staffHandX + H * (0.045 - staffRaise * 0.02);
  const staffOrbY = baseY - H * (0.82 + staffRaise * 0.11);

  if (alpha <= 0.004 || dissolve >= 0.995) {
    return { x: staffOrbX, y: staffOrbY };
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  const shoulderY = baseY - H * 0.665;
  const shoulderHalfW = H * 0.175;
  const hemHalfW = H * (0.228 + billow * 0.1);
  const hemY = baseY - H * 0.018;

  ctx.fillStyle = '#0D3840';
  ctx.beginPath();
  ctx.moveTo(baseX - shoulderHalfW, shoulderY);
  ctx.lineTo(baseX - hemHalfW, hemY);
  ctx.lineTo(baseX + hemHalfW, hemY);
  ctx.lineTo(baseX + shoulderHalfW, shoulderY);
  ctx.closePath();
  ctx.fill();

  const brimY = baseY - H * 0.742;
  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.ellipse(baseX, brimY + H * 0.08, H * 0.075, H * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0B2C34';
  ctx.beginPath();
  ctx.ellipse(baseX, brimY, H * 0.13, H * 0.025, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(baseX - H * 0.068, brimY);
  ctx.lineTo(baseX - H * 0.01, baseY - H * 0.985);
  ctx.lineTo(baseX + H * 0.068, brimY);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  return { x: staffOrbX, y: staffOrbY };
}
