import * as THREE from 'three';

export interface FloorMedallionPbrTextures {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

interface PaintSurfaceStyle {
  color: string;
  roughness: number; // 0..1
  metalness: number; // 0..1
  bump: number; // 0..1 (0.5 = neutral, <0.5 recessed joint, >0.5 raised inlay)
}

function grayByte(v01: number): string {
  const b = Math.max(0, Math.min(255, Math.round(v01 * 255)));
  return `rgb(${b},${b},${b})`;
}

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Generates pixel-aligned PBR textures (`color`, `roughness`, `metalness`, `bump`) for the Great Hall's
 * flush circular Celestial Compass Rose & Gothic Scrollwork stone floor medallion (`Option 1`):
 *   1. Outer honed charcoal-slate voussoir border ring (36 cut stone blocks + inlaid brass fillet)
 *   2. Warm cream travertine statuary ring (24 radial ashlar slabs + twin brass pinlines)
 *   3. Grand dark-slate 12-fold Gothic tracery & botanical scrollwork ring (cusped pointed arches,
 *      quatrefoil rosettes, mirrored acanthus volutes, and radial brass alignment ribs)
 *   4. Inner travertine astrolabe degree collar (72 fine 5° brass ticks + 12 station diamonds)
 *   5. Central 16-point 3D-faceted antique-brass & ivory celestial compass rose with astrolabe sun hub
 *
 * All four maps share identical mathematical paths so metallic specular highlights land strictly on
 * antique-brass inlays, satin-honed shading lands on slate/travertine, and mortar grooves carry crisp relief.
 */
export function createCelestialCompassMedallionTextures(
  size: number,
  anisotropy: number,
  detailSize?: number
): FloorMedallionPbrTextures | null {
  if (typeof document === 'undefined') return null;

  const res = Math.max(512, Math.min(2048, Math.round(size)));
  const detailRes = Math.max(256, Math.min(res, Math.round(detailSize ?? res)));
  const detailScale = detailRes / res;

  const makeLayer = (
    dim: number,
    scale: number
  ): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null => {
    const canvas = document.createElement('canvas');
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (scale !== 1) {
      ctx.scale(scale, scale);
    }
    return { canvas, ctx };
  };

  const colorLayer = makeLayer(res, 1);
  const roughLayer = makeLayer(detailRes, detailScale);
  const metalLayer = makeLayer(detailRes, detailScale);
  const bumpLayer = makeLayer(detailRes, detailScale);
  if (!colorLayer || !roughLayer || !metalLayer || !bumpLayer) return null;

  const cCtx = colorLayer.ctx;
  const rCtx = roughLayer.ctx;
  const mCtx = metalLayer.ctx;
  const bCtx = bumpLayer.ctx;
  const allCtx = [cCtx, rCtx, mCtx, bCtx] as const;

  const cx = res * 0.5;
  const cy = res * 0.5;
  const R = res * 0.496;
  const rng = makeSeededRng(0x0d155e05);

  // Material palette tuned to harmonize with the Great Hall's warm antique limestone, gold portal trim,
  // and luminous Carrara white-marble scholar monuments.
  const SLATE_DARK: PaintSurfaceStyle = {
    color: '#25282c',
    roughness: 0.55,
    metalness: 0.0,
    bump: 0.50,
  };
  const SLATE_MID: PaintSurfaceStyle = {
    color: '#2e3136',
    roughness: 0.57,
    metalness: 0.0,
    bump: 0.52,
  };
  const TRAVERTINE_CREAM: PaintSurfaceStyle = {
    color: '#d4c6ab',
    roughness: 0.64,
    metalness: 0.0,
    bump: 0.56,
  };
  const TRAVERTINE_WARM: PaintSurfaceStyle = {
    color: '#c7b799',
    roughness: 0.67,
    metalness: 0.0,
    bump: 0.54,
  };
  const MORTAR_SEAM: PaintSurfaceStyle = {
    color: '#17191c',
    roughness: 0.90,
    metalness: 0.0,
    bump: 0.16,
  };
  const BRASS_MAIN: PaintSurfaceStyle = {
    color: '#c89c46',
    roughness: 0.26,
    metalness: 0.88,
    bump: 0.82,
  };
  const BRASS_BRIGHT: PaintSurfaceStyle = {
    color: '#e5c16c',
    roughness: 0.22,
    metalness: 0.92,
    bump: 0.90,
  };
  const BRASS_SHADOW: PaintSurfaceStyle = {
    color: '#8f6926',
    roughness: 0.34,
    metalness: 0.84,
    bump: 0.72,
  };

  const applyFill = (style: PaintSurfaceStyle) => {
    cCtx.fillStyle = style.color;
    rCtx.fillStyle = grayByte(style.roughness);
    mCtx.fillStyle = grayByte(style.metalness);
    bCtx.fillStyle = grayByte(style.bump);
  };

  const applyStroke = (style: PaintSurfaceStyle, lineWidthPx: number) => {
    cCtx.strokeStyle = style.color;
    rCtx.strokeStyle = grayByte(style.roughness);
    mCtx.strokeStyle = grayByte(style.metalness);
    bCtx.strokeStyle = grayByte(style.bump);
    for (const ctx of allCtx) {
      ctx.lineWidth = lineWidthPx;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  };

  const fillDisc = (radiusNorm: number, style: PaintSurfaceStyle) => {
    applyFill(style);
    const rad = radiusNorm * R;
    for (const ctx of allCtx) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const strokeCircle = (radiusNorm: number, widthNorm: number, style: PaintSurfaceStyle) => {
    applyStroke(style, Math.max(1.0, widthNorm * R));
    const rad = radiusNorm * R;
    for (const ctx of allCtx) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const fillRadialBlocks = (
    rInnerNorm: number,
    rOuterNorm: number,
    count: number,
    baseHexRgb: readonly [number, number, number],
    roughBase: number,
    bumpBase: number,
    jitterRgb: number,
    angleOffsetRad = 0
  ) => {
    const rIn = rInnerNorm * R;
    const rOut = rOuterNorm * R;
    const step = (Math.PI * 2) / count;
    for (let i = 0; i < count; i++) {
      const a0 = angleOffsetRad + i * step;
      const a1 = a0 + step;
      const tone = (rng() - 0.5) * 2 * jitterRgb;
      const warmShift = (rng() - 0.5) * jitterRgb * 0.45;
      const rr = Math.max(14, Math.min(245, Math.round(baseHexRgb[0] + tone + warmShift)));
      const gg = Math.max(14, Math.min(245, Math.round(baseHexRgb[1] + tone)));
      const bb = Math.max(14, Math.min(245, Math.round(baseHexRgb[2] + tone - warmShift * 0.6)));
      const rough = Math.max(0.25, Math.min(0.92, roughBase + (rng() - 0.5) * 0.08));
      const bump = Math.max(0.35, Math.min(0.75, bumpBase + (rng() - 0.5) * 0.05));

      cCtx.fillStyle = `rgb(${rr},${gg},${bb})`;
      rCtx.fillStyle = grayByte(rough);
      mCtx.fillStyle = grayByte(0);
      bCtx.fillStyle = grayByte(bump);

      for (const ctx of allCtx) {
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, a0, a1);
        ctx.arc(cx, cy, rIn, a1, a0, true);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Recessed carved radial stone joints
    applyStroke(MORTAR_SEAM, Math.max(1.2, 0.0028 * R));
    for (let i = 0; i < count; i++) {
      const a = angleOffsetRad + i * step;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      for (const ctx of allCtx) {
        ctx.beginPath();
        ctx.moveTo(cx + cosA * rIn, cy + sinA * rIn);
        ctx.lineTo(cx + cosA * rOut, cy + sinA * rOut);
        ctx.stroke();
      }
    }
  };

  // Paint organic natural stone veining & fine mineral grain onto a radial ring band (non-metallic only)
  const paintStoneTextureInRing = (
    rInnerNorm: number,
    rOuterNorm: number,
    veinColor: string,
    speckleLight: string,
    speckleDark: string,
    veinCount: number,
    speckleCount: number
  ) => {
    const rIn = rInnerNorm * R;
    const rOut = rOuterNorm * R;
    cCtx.save();
    bCtx.save();
    rCtx.save();

    const clipRing = (ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
      if (rIn > 1) {
        ctx.arc(cx, cy, rIn, 0, Math.PI * 2, true);
      }
      ctx.clip();
    };
    clipRing(cCtx);
    clipRing(bCtx);
    clipRing(rCtx);

    // Subtle organic marble/slate veins
    cCtx.strokeStyle = veinColor;
    bCtx.strokeStyle = 'rgba(90,90,90,0.16)';
    for (let i = 0; i < veinCount; i++) {
      const a = rng() * Math.PI * 2;
      const rad = rIn + rng() * (rOut - rIn);
      let px = cx + Math.cos(a) * rad;
      let py = cy + Math.sin(a) * rad;
      const dir = a + (rng() - 0.5) * 2.2;
      const lw = (0.0012 + rng() * 0.0028) * R;
      cCtx.lineWidth = lw;
      bCtx.lineWidth = lw;
      cCtx.beginPath();
      bCtx.beginPath();
      cCtx.moveTo(px, py);
      bCtx.moveTo(px, py);
      for (let s = 0; s < 4; s++) {
        const stepLen = (0.025 + rng() * 0.045) * R;
        const bend = dir + (rng() - 0.5) * 1.1;
        px += Math.cos(bend) * stepLen;
        py += Math.sin(bend) * stepLen;
        cCtx.lineTo(px, py);
        bCtx.lineTo(px, py);
      }
      cCtx.stroke();
      bCtx.stroke();
    }

    // Honed mineral micro-mottling
    for (let i = 0; i < speckleCount; i++) {
      const a = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng() * (rOut * rOut - rIn * rIn) + rIn * rIn);
      const sx = cx + Math.cos(a) * rad;
      const sy = cy + Math.sin(a) * rad;
      const sr = (0.0015 + rng() * 0.0055) * R;
      const isLight = rng() > 0.5;
      cCtx.fillStyle = isLight ? speckleLight : speckleDark;
      cCtx.beginPath();
      cCtx.arc(sx, sy, sr, 0, Math.PI * 2);
      cCtx.fill();

      rCtx.fillStyle = isLight ? 'rgba(130,130,130,0.12)' : 'rgba(205,205,205,0.12)';
      rCtx.beginPath();
      rCtx.arc(sx, sy, sr * 1.2, 0, Math.PI * 2);
      rCtx.fill();

      bCtx.fillStyle = isLight ? 'rgba(150,150,150,0.12)' : 'rgba(105,105,105,0.14)';
      bCtx.beginPath();
      bCtx.arc(sx, sy, sr, 0, Math.PI * 2);
      bCtx.fill();
    }

    cCtx.restore();
    bCtx.restore();
    rCtx.restore();
  };

  // Base fill across entire square canvas (clean dark slate kerf beyond circular rim)
  applyFill(MORTAR_SEAM);
  for (const ctx of allCtx) {
    ctx.fillRect(0, 0, res, res);
  }

  // ── 1. Outer Honed Charcoal Slate Border Ring (`r = 0.870 .. 0.992`, 36 cut voussoirs) ──
  fillDisc(0.994, MORTAR_SEAM);
  fillRadialBlocks(0.870, 0.990, 36, [44, 47, 52], 0.56, 0.52, 9, Math.PI / 36);
  paintStoneTextureInRing(
    0.870,
    0.990,
    'rgba(145,148,154,0.09)',
    'rgba(180,182,188,0.05)',
    'rgba(16,18,22,0.09)',
    48,
    520
  );

  // ── 2. Warm Cream Travertine Statuary Band (`r = 0.690 .. 0.870`, 24 radial stone slabs) ──
  fillRadialBlocks(0.690, 0.870, 24, [208, 194, 168], 0.65, 0.56, 11, Math.PI / 24);
  paintStoneTextureInRing(
    0.690,
    0.870,
    'rgba(128,112,88,0.14)',
    'rgba(248,240,224,0.09)',
    'rgba(116,100,78,0.08)',
    64,
    680
  );

  // Subtle dark-slate inner & outer double framing fillets inside the cream travertine band
  strokeCircle(0.854, 0.0085, SLATE_DARK);
  strokeCircle(0.706, 0.0085, SLATE_DARK);

  // ── 3. Grand Dark Slate Gothic Tracery & Scrollwork Ring (`r = 0.422 .. 0.690`) ──
  fillRadialBlocks(0.422, 0.690, 24, [37, 40, 44], 0.55, 0.50, 7, 0);
  paintStoneTextureInRing(
    0.422,
    0.690,
    'rgba(155,152,144,0.08)',
    'rgba(185,182,176,0.045)',
    'rgba(12,14,17,0.10)',
    70,
    620
  );

  // 12-fold Gothic cusped arcade + quatrefoil medallions + mirrored botanical volute scrollwork
  // Oriented with station axes every 30° (aligning cleanly with the 3 monuments at 120° and future 6-statue rings!)
  const SECTORS = 12;
  const sectorStep = (Math.PI * 2) / SECTORS;

  const drawAcrossAllCtx = (drawPath: (ctx: CanvasRenderingContext2D) => void) => {
    for (const ctx of allCtx) {
      ctx.save();
      ctx.translate(cx, cy);
      drawPath(ctx);
      ctx.restore();
    }
  };

  for (let i = 0; i < SECTORS; i++) {
    const aMid = i * sectorStep;
    const half = sectorStep * 0.5;
    const rLow = 0.436 * R;
    const rMid = 0.565 * R;
    const rHigh = 0.674 * R;

    // 3a. Carved cream-travertine Gothic pointed arch ribbon & outer spandrel frame
    const drawGothicArchRibbon = (
      style: PaintSurfaceStyle,
      widthPx: number,
      insetNorm = 0
    ) => {
      applyStroke(style, widthPx);
      const rL = (0.436 + insetNorm) * R;
      const rH = (0.672 - insetNorm) * R;
      const rShoulder = (0.585 - insetNorm * 0.4) * R;
      drawAcrossAllCtx((ctx) => {
        ctx.rotate(aMid);
        // Pointed Gothic arch rising from both sector edges (`±half`) to pointed apex at `a = 0`
        for (const sgn of [-1, 1] as const) {
          const aEdge = sgn * (half * 0.94);
          const x0 = Math.cos(aEdge) * rL;
          const y0 = Math.sin(aEdge) * rL;
          const xc1 = Math.cos(aEdge * 0.88) * rShoulder;
          const yc1 = Math.sin(aEdge * 0.88) * rShoulder;
          const xc2 = Math.cos(aEdge * 0.28) * (rH * 0.985);
          const yc2 = Math.sin(aEdge * 0.28) * (rH * 0.985);
          const x1 = rH;
          const y1 = 0;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.bezierCurveTo(xc1, yc1, xc2, yc2, x1, y1);
          ctx.stroke();
        }
      });
    };

    // Dark recessed outline groove -> warm travertine main arch rib -> slender inner brass highlight
    drawGothicArchRibbon(MORTAR_SEAM, Math.max(2.0, 0.023 * R), 0);
    drawGothicArchRibbon(TRAVERTINE_CREAM, Math.max(1.8, 0.017 * R), 0);
    drawGothicArchRibbon(BRASS_MAIN, Math.max(1.0, 0.0046 * R), 0);

    // 3b. Mirrored Gothic S-curve botanical scrollwork volutes inside each arch bay
    const drawBayScrolls = (style: PaintSurfaceStyle, widthPx: number) => {
      applyStroke(style, widthPx);
      drawAcrossAllCtx((ctx) => {
        ctx.rotate(aMid);
        for (const sgn of [-1, 1] as const) {
          // Primary lower-to-mid swirling acanthus S-volute
          ctx.beginPath();
          ctx.moveTo(0.450 * R, sgn * 0.018 * R);
          ctx.bezierCurveTo(
            0.478 * R,
            sgn * 0.095 * R,
            0.558 * R,
            sgn * 0.118 * R,
            0.592 * R,
            sgn * 0.068 * R
          );
          ctx.bezierCurveTo(
            0.614 * R,
            sgn * 0.036 * R,
            0.580 * R,
            sgn * 0.014 * R,
            0.560 * R,
            sgn * 0.036 * R
          );
          ctx.stroke();

          // Outer upper spandrel curling scroll branching toward the sector pier
          ctx.beginPath();
          ctx.moveTo(0.562 * R, sgn * 0.128 * R);
          ctx.bezierCurveTo(
            0.608 * R,
            sgn * 0.158 * R,
            0.654 * R,
            sgn * 0.122 * R,
            0.656 * R,
            sgn * 0.078 * R
          );
          ctx.bezierCurveTo(
            0.658 * R,
            sgn * 0.048 * R,
            0.630 * R,
            sgn * 0.046 * R,
            0.624 * R,
            sgn * 0.068 * R
          );
          ctx.stroke();

          // Inner lower trefoil cusp curl near the astrolabe ring
          ctx.beginPath();
          ctx.moveTo(0.448 * R, sgn * 0.072 * R);
          ctx.quadraticCurveTo(0.495 * R, sgn * 0.056 * R, 0.514 * R, sgn * 0.018 * R);
          ctx.stroke();
        }
      });
    };

    drawBayScrolls(MORTAR_SEAM, Math.max(1.8, 0.0155 * R));
    drawBayScrolls(TRAVERTINE_WARM, Math.max(1.4, 0.0108 * R));
    drawBayScrolls(BRASS_MAIN, Math.max(0.9, 0.0036 * R));

    // 3c. Carved Quatrefoil / Trefoil Rosette medallion centered in the upper arch head (`r = 0.618`)
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(aMid);
      const qx = 0.616 * R;
      const qr = 0.025 * R;
      // Dark stone recess
      ctx.fillStyle = ctx === cCtx ? MORTAR_SEAM.color : ctx === rCtx ? grayByte(MORTAR_SEAM.roughness) : ctx === mCtx ? grayByte(0) : grayByte(MORTAR_SEAM.bump);
      ctx.beginPath();
      ctx.arc(qx, 0, qr * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // 4 cream-travertine quatrefoil lobes
      ctx.fillStyle = ctx === cCtx ? TRAVERTINE_CREAM.color : ctx === rCtx ? grayByte(TRAVERTINE_CREAM.roughness) : ctx === mCtx ? grayByte(0) : grayByte(TRAVERTINE_CREAM.bump);
      for (let k = 0; k < 4; k++) {
        const la = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(qx + Math.cos(la) * qr * 0.54, Math.sin(la) * qr * 0.54, qr * 0.56, 0, Math.PI * 2);
        ctx.fill();
      }

      // Antique-brass center stud
      ctx.fillStyle = ctx === cCtx ? BRASS_BRIGHT.color : ctx === rCtx ? grayByte(BRASS_BRIGHT.roughness) : ctx === mCtx ? grayByte(BRASS_BRIGHT.metalness) : grayByte(BRASS_BRIGHT.bump);
      ctx.beginPath();
      ctx.arc(qx, 0, qr * 0.34, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3d. Lower central Gothic fleur-de-lis diamond boss (`r = 0.494`)
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(aMid);
      const bx = 0.492 * R;
      const bh = 0.028 * R;
      const bw = 0.015 * R;
      ctx.fillStyle = ctx === cCtx ? BRASS_MAIN.color : ctx === rCtx ? grayByte(BRASS_MAIN.roughness) : ctx === mCtx ? grayByte(BRASS_MAIN.metalness) : grayByte(BRASS_MAIN.bump);
      ctx.beginPath();
      ctx.moveTo(bx + bh, 0);
      ctx.lineTo(bx, bw);
      ctx.lineTo(bx - bh * 0.85, 0);
      ctx.lineTo(bx, -bw);
      ctx.closePath();
      ctx.fill();
    });

    // 3e. Radial dividing brass & travertine alignment spoke at sector boundary (`aMid + half`)
    const aBound = aMid + half;
    applyStroke(MORTAR_SEAM, Math.max(1.6, 0.014 * R));
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(aBound);
      ctx.beginPath();
      ctx.moveTo(rLow - 0.008 * R, 0);
      ctx.lineTo(rHigh + 0.008 * R, 0);
      ctx.stroke();
    });
    applyStroke(BRASS_MAIN, Math.max(1.2, 0.0062 * R));
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(aBound);
      ctx.beginPath();
      ctx.moveTo(rLow - 0.006 * R, 0);
      ctx.lineTo(rHigh + 0.006 * R, 0);
      ctx.stroke();
    });

    // Small circular brass bezel rivet at mid-spoke (`rMid`)
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(aBound);
      ctx.fillStyle = ctx === cCtx ? BRASS_BRIGHT.color : ctx === rCtx ? grayByte(BRASS_BRIGHT.roughness) : ctx === mCtx ? grayByte(BRASS_BRIGHT.metalness) : grayByte(BRASS_BRIGHT.bump);
      ctx.beginPath();
      ctx.arc(rMid, 0, 0.0095 * R, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ── 4. Inner Warm Travertine Astrolabe Collar Ring (`r = 0.346 .. 0.422`) ──
  fillRadialBlocks(0.346, 0.422, 24, [212, 198, 172], 0.62, 0.56, 8, 0);
  paintStoneTextureInRing(
    0.346,
    0.422,
    'rgba(124,108,82,0.12)',
    'rgba(250,242,226,0.08)',
    'rgba(110,96,74,0.08)',
    32,
    240
  );

  // 72 crisp 5-degree inlaid antique-brass astrolabe ticks + 12 brass diamond station pips
  for (let degIdx = 0; degIdx < 72; degIdx++) {
    const a = (degIdx * Math.PI * 2) / 72;
    const isMajor = degIdx % 6 === 0; // every 30°
    const isMid = degIdx % 3 === 0; // every 15°
    const r0 = (isMajor ? 0.354 : isMid ? 0.362 : 0.370) * R;
    const r1 = (isMajor ? 0.414 : isMid ? 0.408 : 0.400) * R;
    const w = (isMajor ? 0.0052 : isMid ? 0.0036 : 0.0024) * R;
    applyStroke(isMajor ? BRASS_BRIGHT : BRASS_MAIN, Math.max(1.0, w));
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    for (const ctx of allCtx) {
      ctx.beginPath();
      ctx.moveTo(cx + cosA * r0, cy + sinA * r0);
      ctx.lineTo(cx + cosA * r1, cy + sinA * r1);
      ctx.stroke();
    }

    if (isMajor) {
      drawAcrossAllCtx((ctx) => {
        ctx.rotate(a);
        const px = 0.384 * R;
        const pr = 0.0115 * R;
        ctx.fillStyle = ctx === cCtx ? BRASS_BRIGHT.color : ctx === rCtx ? grayByte(BRASS_BRIGHT.roughness) : ctx === mCtx ? grayByte(BRASS_BRIGHT.metalness) : grayByte(BRASS_BRIGHT.bump);
        ctx.beginPath();
        ctx.moveTo(px + pr, 0);
        ctx.lineTo(px, pr * 0.65);
        ctx.lineTo(px - pr, 0);
        ctx.lineTo(px, -pr * 0.65);
        ctx.closePath();
        ctx.fill();
      });
    }
  }

  // ── 5. Central Deep Honed Slate Compass Field (`r = 0.000 .. 0.346`) ──
  fillDisc(0.346, SLATE_DARK);
  fillRadialBlocks(0.085, 0.344, 16, [36, 39, 44], 0.54, 0.50, 6, Math.PI / 16);
  paintStoneTextureInRing(
    0.0,
    0.344,
    'rgba(155,158,164,0.08)',
    'rgba(182,185,192,0.05)',
    'rgba(12,14,18,0.09)',
    40,
    360
  );

  // Concentric inlaid brass astrolabe latitude circles & inner cream-stone ring
  strokeCircle(0.286, 0.0042, BRASS_SHADOW);
  strokeCircle(0.246, 0.0145, MORTAR_SEAM);
  strokeCircle(0.246, 0.0098, TRAVERTINE_CREAM);
  strokeCircle(0.246, 0.0032, BRASS_MAIN);
  strokeCircle(0.168, 0.0040, BRASS_MAIN);

  // 16-Point Faceted 3D-Beveled Celestial Compass Rose!
  const drawFacetedStarSet = (
    count: number,
    angleOffsetRad: number,
    tipRadiusNorm: number,
    baseRadiusNorm: number,
    halfAngleRad: number,
    withCreamBacking: boolean
  ) => {
    const rTip = tipRadiusNorm * R;
    const rBase = baseRadiusNorm * R;
    const step = (Math.PI * 2) / count;

    for (let i = 0; i < count; i++) {
      const a = angleOffsetRad + i * step;

      if (withCreamBacking) {
        // Subtle cream travertine shadow frame behind primary blades for crisp silhouette contrast
        drawAcrossAllCtx((ctx) => {
          ctx.rotate(a);
          ctx.fillStyle =
            ctx === cCtx
              ? TRAVERTINE_CREAM.color
              : ctx === rCtx
                ? grayByte(TRAVERTINE_CREAM.roughness)
                : ctx === mCtx
                  ? grayByte(0)
                  : grayByte(TRAVERTINE_CREAM.bump);
          ctx.beginPath();
          ctx.moveTo(rTip * 1.045, 0);
          ctx.lineTo(Math.cos(halfAngleRad * 1.15) * rBase * 1.06, Math.sin(halfAngleRad * 1.15) * rBase * 1.06);
          ctx.lineTo(0, 0);
          ctx.lineTo(Math.cos(-halfAngleRad * 1.15) * rBase * 1.06, Math.sin(-halfAngleRad * 1.15) * rBase * 1.06);
          ctx.closePath();
          ctx.fill();
        });
      }

      // Lit right/upper metallic brass facet
      drawAcrossAllCtx((ctx) => {
        ctx.rotate(a);
        ctx.fillStyle =
          ctx === cCtx
            ? BRASS_BRIGHT.color
            : ctx === rCtx
              ? grayByte(BRASS_BRIGHT.roughness)
              : ctx === mCtx
                ? grayByte(BRASS_BRIGHT.metalness)
                : grayByte(BRASS_BRIGHT.bump);
        ctx.beginPath();
        ctx.moveTo(rTip, 0);
        ctx.lineTo(Math.cos(halfAngleRad) * rBase, Math.sin(halfAngleRad) * rBase);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
      });

      // Shaded left/lower metallic antique-bronze facet
      drawAcrossAllCtx((ctx) => {
        ctx.rotate(a);
        ctx.fillStyle =
          ctx === cCtx
            ? BRASS_SHADOW.color
            : ctx === rCtx
              ? grayByte(BRASS_SHADOW.roughness)
              : ctx === mCtx
                ? grayByte(BRASS_SHADOW.metalness)
                : grayByte(BRASS_SHADOW.bump);
        ctx.beginPath();
        ctx.moveTo(rTip, 0);
        ctx.lineTo(0, 0);
        ctx.lineTo(Math.cos(-halfAngleRad) * rBase, Math.sin(-halfAngleRad) * rBase);
        ctx.closePath();
        ctx.fill();
      });
    }
  };

  // 8 fine tertiary compass needle rays (`22.5°, 67.5°, ...`)
  drawFacetedStarSet(8, Math.PI / 8, 0.242, 0.088, 0.145, false);
  // 4 intercardinal faceted blades (`45°, 135°, 225°, 315°`)
  drawFacetedStarSet(4, Math.PI / 4, 0.296, 0.108, 0.23, true);
  // 4 grand cardinal blades (`0°, 90°, 180°, 270°` — pointing directly along ±X portals and ±Z nave!)
  drawFacetedStarSet(4, 0, 0.340, 0.122, 0.275, true);

  // Central Gilded Astrolabe Sun Hub (`r = 0.000 .. 0.082`)
  fillDisc(0.084, MORTAR_SEAM);
  fillDisc(0.076, BRASS_MAIN);
  fillDisc(0.058, SLATE_MID);
  strokeCircle(0.058, 0.005, BRASS_BRIGHT);
  // 8-petal inner compass rosette
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    drawAcrossAllCtx((ctx) => {
      ctx.rotate(a);
      ctx.fillStyle =
        ctx === cCtx
          ? TRAVERTINE_CREAM.color
          : ctx === rCtx
            ? grayByte(TRAVERTINE_CREAM.roughness)
            : ctx === mCtx
              ? grayByte(0)
              : grayByte(TRAVERTINE_CREAM.bump);
      ctx.beginPath();
      ctx.ellipse(0.032 * R, 0, 0.017 * R, 0.0085 * R, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  fillDisc(0.022, BRASS_BRIGHT);
  strokeCircle(0.022, 0.0035, BRASS_SHADOW);

  // ── 6. Crisp Master Concentric Inlaid Antique-Brass Ring Dividers (Unifying every zone!) ──
  const brassRings: Array<[number, number, PaintSurfaceStyle]> = [
    [0.990, 0.0068, MORTAR_SEAM],
    [0.986, 0.0044, BRASS_MAIN],
    [0.870, 0.0110, MORTAR_SEAM],
    [0.870, 0.0062, BRASS_BRIGHT],
    [0.690, 0.0110, MORTAR_SEAM],
    [0.690, 0.0064, BRASS_BRIGHT],
    [0.422, 0.0100, MORTAR_SEAM],
    [0.422, 0.0062, BRASS_BRIGHT],
    [0.346, 0.0100, MORTAR_SEAM],
    [0.346, 0.0062, BRASS_BRIGHT],
  ];
  for (const [rn, wn, st] of brassRings) {
    strokeCircle(rn, wn, st);
  }

  // Final crisp stone-flagstone integration border at outer perimeter
  strokeCircle(0.996, 0.008, MORTAR_SEAM);

  const finalizeTexture = (canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = anisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    colorMap: finalizeTexture(colorLayer.canvas, true),
    roughnessMap: finalizeTexture(roughLayer.canvas, false),
    metalnessMap: finalizeTexture(metalLayer.canvas, false),
    bumpMap: finalizeTexture(bumpLayer.canvas, false),
  };
}
