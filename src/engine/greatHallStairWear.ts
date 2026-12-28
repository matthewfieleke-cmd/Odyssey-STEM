import * as THREE from 'three';

export interface WornStairPbrTextures {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface LandingWearOverlayTexture {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Fast deterministic 2D lattice value noise in [0, 1] using integer bit hashing (zero trig overhead).
 */
function hash2i(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 0x100000000;
}

function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2i(ix, iy, seed);
  const b = hash2i(ix + 1, iy, seed);
  const c = hash2i(ix, iy + 1, seed);
  const d = hash2i(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * 4-octave isotropic limestone fBm in [0, 1] with zero horizontal wood-grain artifacts.
 */
function limestoneFbm(x: number, y: number, seed: number): number {
  return (
    valueNoise2D(x, y, seed) * 0.50 +
    valueNoise2D(x * 2.07 + 13.4, y * 2.07 + 7.1, seed + 17) * 0.27 +
    valueNoise2D(x * 4.21 + 29.8, y * 4.21 + 19.3, seed + 37) * 0.15 +
    valueNoise2D(x * 8.63 + 51.2, y * 8.63 + 43.7, seed + 71) * 0.08
  );
}

/**
 * Generates pixel-aligned PBR textures (`color`, `roughness`, `bump`) for the Great Hall's
 * centuries-worn medieval Cotswold limestone staircase treads.
 *
 * The canvas contains 4 stacked distinct hand-dressed limestone step slabs (`v` bands of `0.25` each)
 * matched to the cool-warm Cotswold limestone palette of the Great Hall flagstones and balustrades:
 *   • Isotropic multi-octave limestone fBm mottling, crystalline mineral pores, weathered pitting,
 *     and subtle masonry slab butt-joints near the outer flanks — ZERO horizontal plank/wood look!
 *   • Outer unworn stone flanks (`|u - 0.5| > 0.34`): pale, chalky, rough-chiseled limestone
 *     (`roughness ~0.88–0.93`, strong pitted stone bump) with dusty dark shadow along the back riser seam
 *     and wall/balustrade corners.
 *   • Center generational foot-wear trough (`|u - 0.5| < 0.30`): organic, stone-grain-modulated
 *     cool-umber/slate foot patina with twin subtle left/right stride lobes, a gleaming pale-rubbed
 *     front bullnose crest where thousands of soles rounded the nose, and a satin foot-polished
 *     roughness drop (`roughness ~0.22`) that catches sunlit stairwell windows and candlelight!
 */
export function createWornStairLimestoneTextures(
  size: number,
  anisotropy: number
): WornStairPbrTextures | null {
  if (typeof document === 'undefined') return null;

  const res = Math.max(512, Math.min(1024, Math.round(size)));
  const makeLayer = () => {
    const canvas = document.createElement('canvas');
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext('2d');
    return ctx ? { canvas, ctx } : null;
  };

  const cLayer = makeLayer();
  const rLayer = makeLayer();
  const bLayer = makeLayer();
  if (!cLayer || !rLayer || !bLayer) return null;

  const cCtx = cLayer.ctx;
  const rCtx = rLayer.ctx;
  const bCtx = bLayer.ctx;

  const cImg = cCtx.createImageData(res, res);
  const rImg = rCtx.createImageData(res, res);
  const bImg = bCtx.createImageData(res, res);
  const cd = cImg.data;
  const rd = rImg.data;
  const bd = bImg.data;

  const BANDS = 4;
  const bandH = res / BANDS;

  // Per-band stone slab variations (subtle cool/warm Cotswold block tone + slight organic wear shift)
  const bandConfigs = [
    { baseR: 184, baseG: 176, baseB: 162, wearShiftU: -0.012, jointU: 0.19, seed: 101 },
    { baseR: 178, baseG: 171, baseB: 158, wearShiftU: 0.015, jointU: 0.81, seed: 233 },
    { baseR: 188, baseG: 180, baseB: 165, wearShiftU: -0.008, jointU: 0.84, seed: 359 },
    { baseR: 180, baseG: 172, baseB: 157, wearShiftU: 0.011, jointU: 0.16, seed: 487 },
  ];

  // Aspect-true world coordinates per step band: width ≈ 1.98m, tread depth ≈ 0.34m
  const STEP_WORLD_W = 1.98;
  const STEP_WORLD_D = 0.34;

  for (let band = 0; band < BANDS; band++) {
    const cfg = bandConfigs[band];
    const yStart = Math.floor(band * bandH);
    const yEnd = Math.floor((band + 1) * bandH);
    const hBand = Math.max(1, yEnd - yStart);

    for (let py = yStart; py < yEnd; py++) {
      // `vLocal = 0` is back of tread (against riser); `vLocal = 1` is front bullnose edge!
      const vLocal = (py - yStart + 0.5) / hBand;
      const wy = vLocal * STEP_WORLD_D;

      // Vertical depth profile of foot wear: strongest across mid-to-front tread (`vLocal ≈ 0.30..0.90`)
      const wearDepthProfile =
        smoothstep(0.05, 0.36, vLocal) * (1 - 0.18 * smoothstep(0.88, 1.0, vLocal));

      // Pale rubbed abrasion crest right along the rounded front bullnose (`vLocal ≈ 0.78..0.94`)
      const bullnoseCrest = Math.exp(-Math.pow((vLocal - 0.87) / 0.068, 2));
      // Deep shadow tucked beneath the very front lip overhang (`vLocal > 0.94`)
      const lipUnderShadow = smoothstep(0.92, 1.0, vLocal);
      // Ambient occlusion & settled masonry dust tucked along the back tread-to-riser corner (`vLocal < 0.18`)
      const rearCreaseAo = 1 - smoothstep(0.0, 0.19, vLocal);

      for (let px = 0; px < res; px++) {
        const u = (px + 0.5) / res;
        const wx = u * STEP_WORLD_W;

        // 1. Isotropic multi-scale limestone mineral grain (world-meter coordinates so zero horizontal stretch!)
        const coarseMottle = limestoneFbm(wx * 2.4 + band * 5.7, wy * 2.4 + band * 3.1, cfg.seed);
        const mediumGrain = limestoneFbm(wx * 11.5 + 4.2, wy * 11.5 + 9.6, cfg.seed + 19);
        const finePore = valueNoise2D(wx * 44.0, wy * 44.0, cfg.seed + 53);
        const microSpeckle = hash2i(px, py, cfg.seed + 97);

        // Organic jagged edge perturbation for the generational foot-wear boundary (prevents artificial oval!)
        const edgeNoise = (coarseMottle - 0.5) * 0.085 + (mediumGrain - 0.5) * 0.035;

        // 2. Generational center foot-wear field (broad center basin + twin left/right stride impressions)
        const duCenter = u - (0.5 + cfg.wearShiftU) + edgeNoise * 0.45;
        const mainLane = Math.exp(-Math.pow(duCenter / 0.255, 2) * 1.45);
        const leftFoot = Math.exp(
          -(Math.pow((u - (0.405 + cfg.wearShiftU) + edgeNoise * 0.35) / 0.105, 2) +
            Math.pow((vLocal - 0.58) / 0.28, 2))
        );
        const rightFoot = Math.exp(
          -(Math.pow((u - (0.595 + cfg.wearShiftU) + edgeNoise * 0.35) / 0.105, 2) +
            Math.pow((vLocal - 0.62) / 0.28, 2))
        );
        const footWear = clamp01((mainLane * 0.76 + (leftFoot + rightFoot) * 0.34) * wearDepthProfile);

        // Unworn raw outer edges (`edgeRaw = 1` near walls/balustrades, `0` inside worn center)
        const edgeRaw = clamp01(1 - footWear * 1.25);

        // 3. Natural Cotswold limestone stone-block variation (subtle mineral pitting & pale chalky flecks)
        const stoneShade = (coarseMottle - 0.5) * 34 + (mediumGrain - 0.5) * 24 + (finePore - 0.5) * 14;
        // Occasional natural dark limestone mineral pit (stronger on rough unworn outer stone!)
        const pitRaw = finePore < 0.22 ? (0.22 - finePore) * 4.5 : 0;
        const pitDarken = pitRaw * (10 + 18 * edgeRaw);
        // Subtle pale fossil/calcite flecks
        const calciteFlecks = microSpeckle > 0.965 ? (microSpeckle - 0.965) * 420 * (0.45 + 0.55 * edgeRaw) : 0;

        // Subtle dressed-stone vertical butt-joint near one outer end (`cfg.jointU`), showing real masonry slabs!
        const jointWobble = (mediumGrain - 0.5) * 0.0045;
        const distJoint = Math.abs(u - cfg.jointU + jointWobble);
        const jointGroove = 1 - smoothstep(0.0012, 0.0052, distJoint);
        const jointBevel = (1 - smoothstep(0.004, 0.011, distJoint)) * (1 - jointGroove);

        // Subtle chiseled mason's tooling ripples on the rough outer 20% flanks
        const chiselWave =
          edgeRaw *
          smoothstep(0.24, 0.44, Math.abs(u - 0.5)) *
          Math.sin((wx * 38 + wy * 16 + mediumGrain * 3.5) * Math.PI);

        // Base weathered cool-warm limestone color
        let r = cfg.baseR + stoneShade * 1.02 - pitDarken + calciteFlecks + chiselWave * 4.5;
        let g = cfg.baseG + stoneShade * 0.98 - pitDarken * 0.98 + calciteFlecks * 0.96 + chiselWave * 4.2;
        let b = cfg.baseB + stoneShade * 0.92 - pitDarken * 0.90 + calciteFlecks * 0.90 + chiselWave * 3.8;

        // Slight cool-chalky lightening along the rough unworn outer margins (`|u - 0.5| > 0.34`)
        const outerChalk = smoothstep(0.30, 0.46, Math.abs(u - 0.5)) * (0.65 + 0.35 * coarseMottle);
        r += outerChalk * 11;
        g += outerChalk * 11;
        b += outerChalk * 12;

        // 4. Centuries-Worn Center Foot-Path Patina!
        // Real stone stairs darken into a rich, cool-umber/slate weathered burnish in the worn trough,
        // modulated by underlying stone grain so it looks 100% mineral rather than painted!
        const patinaGrainMod = 0.78 + 0.44 * (1 - mediumGrain);
        const wearDarken = footWear * patinaGrainMod;
        // Blend toward deep aged limestone patina rgb(88, 79, 67)
        const patinaMix = clamp01(wearDarken * 0.58);
        r = r * (1 - patinaMix) + 88 * patinaMix;
        g = g * (1 - patinaMix) + 79 * patinaMix;
        b = b * (1 - patinaMix) + 67 * patinaMix;

        // 5. Pale rubbed smooth highlight along the worn center front bullnose edge!
        // Thousands of shoe heels & toes polish the front lip smooth and pale ivory-limestone.
        const noseRub = bullnoseCrest * clamp01(mainLane * 1.15) * (0.72 + 0.28 * coarseMottle);
        r += noseRub * 30;
        g += noseRub * 28;
        b += noseRub * 24;

        // 6. Subtle wall-corner & rear-riser stone dust / ambient occlusion + outer slab joint groove
        const sideWallAo =
          (1 - smoothstep(0.0, 0.085, u)) + (1 - smoothstep(0.0, 0.085, 1 - u));
        const creviceDark = clamp01(rearCreaseAo * 0.38 + sideWallAo * 0.26 + lipUnderShadow * 0.28);
        r *= 1 - creviceDark;
        g *= 1 - creviceDark * 1.02;
        b *= 1 - creviceDark * 1.04;

        // Apply subtle recessed stone butt-joint groove near outer end
        r = r * (1 - jointGroove * 0.42) + jointBevel * 8;
        g = g * (1 - jointGroove * 0.42) + jointBevel * 8;
        b = b * (1 - jointGroove * 0.42) + jointBevel * 7;

        // 7. Synchronized PBR Roughness (satin leather-polished ~0.22 center vs chalky matte ~0.91 edges!)
        let rough01 =
          0.90 -
          footWear * 0.62 -
          noseRub * 0.20 +
          (mediumGrain - 0.5) * 0.12 * edgeRaw +
          pitRaw * 0.14 +
          jointGroove * 0.18 +
          rearCreaseAo * 0.08;
        rough01 = Math.max(0.19, Math.min(0.96, rough01));

        // 8. Synchronized Bump Height (coarse pitted stone & mason chisel marks on outer edges; buffed smooth center!)
        const edgeRelief =
          ((coarseMottle - 0.5) * 28 + (mediumGrain - 0.5) * 34 + (finePore - 0.5) * 24 + chiselWave * 10) *
          (0.28 + 0.72 * edgeRaw);
        let bumpVal =
          148 +
          edgeRelief -
          footWear * 26 -
          pitRaw * (16 + 24 * edgeRaw) -
          jointGroove * 68 +
          jointBevel * 12;
        bumpVal = clampByte(bumpVal);

        const idx = (py * res + px) * 4;
        cd[idx] = clampByte(r);
        cd[idx + 1] = clampByte(g);
        cd[idx + 2] = clampByte(b);
        cd[idx + 3] = 255;

        const rByte = clampByte(rough01 * 255);
        rd[idx] = rByte;
        rd[idx + 1] = rByte;
        rd[idx + 2] = rByte;
        rd[idx + 3] = 255;

        bd[idx] = bumpVal;
        bd[idx + 1] = bumpVal;
        bd[idx + 2] = bumpVal;
        bd[idx + 3] = 255;
      }
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Subtle hand-trodden front-to-back micro-scuffs & natural medieval hairline stone fissures overlaid per band
  const rng = makeSeededRng(0x57a109e5);
  for (let band = 0; band < BANDS; band++) {
    const y0 = band * bandH;
    const cfg = bandConfigs[band];
    for (const ctx of [cCtx, bCtx]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, y0, res, bandH);
      ctx.clip();
    }

    // Fine front-to-back boot scuff streaks confined strictly to the worn center walking lane
    for (let sc = 0; sc < 52; sc++) {
      const su = 0.5 + cfg.wearShiftU + (rng() - 0.5) * 0.44;
      const sv0 = 0.24 + rng() * 0.50;
      const sv1 = Math.min(0.95, sv0 + 0.08 + rng() * 0.22);
      const sx = su * res;
      const isPaleScuff = rng() > 0.48;
      cCtx.strokeStyle = isPaleScuff ? 'rgba(218,210,196,0.12)' : 'rgba(56,48,40,0.13)';
      cCtx.lineWidth = (0.8 + rng() * 1.6) * (res / 1024);
      cCtx.beginPath();
      cCtx.moveTo(sx, y0 + sv0 * bandH);
      cCtx.lineTo(sx + (rng() - 0.5) * 7 * (res / 1024), y0 + sv1 * bandH);
      cCtx.stroke();
    }

    // 1-2 authentic medieval hairline stone fractures per slab
    for (let cr = 0; cr < 2; cr++) {
      let cx = (0.16 + rng() * 0.68) * res;
      let cy = y0 + (0.06 + rng() * 0.22) * bandH;
      cCtx.strokeStyle = 'rgba(54,48,40,0.28)';
      bCtx.strokeStyle = 'rgba(38,38,38,0.58)';
      cCtx.lineWidth = Math.max(0.8, 1.0 * (res / 1024));
      bCtx.lineWidth = Math.max(1.0, 1.4 * (res / 1024));
      for (const ctx of [cCtx, bCtx]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
      }
      for (let st = 0; st < 5; st++) {
        cx += (rng() - 0.5) * 26 * (res / 1024);
        cy += (0.10 + rng() * 0.14) * bandH;
        for (const ctx of [cCtx, bCtx]) {
          ctx.lineTo(cx, cy);
        }
      }
      cCtx.stroke();
      bCtx.stroke();
    }

    for (const ctx of [cCtx, bCtx]) {
      ctx.restore();
    }
  }

  const finalize = (canvas: HTMLCanvasElement, isColor: boolean): THREE.CanvasTexture => {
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
    colorMap: finalize(cLayer.canvas, true),
    roughnessMap: finalize(rLayer.canvas, false),
    bumpMap: finalize(bLayer.canvas, false),
  };
}

/**
 * Generates a transparent generational foot-wear U-turn patina overlay for the sunlit
 * Stairwell Mid-Landing (`y = 4.20m`), visibly linking the worn center path of Flight 1 (`u = 8.63m`)
 * curving 180° around onto the worn center path of Flight 2 (`u = 10.85m`).
 */
export function createMidLandingWearOverlayTexture(
  size: number,
  anisotropy: number
): LandingWearOverlayTexture | null {
  if (typeof document === 'undefined') return null;

  const res = Math.max(256, Math.min(512, Math.round(size)));
  const cCanvas = document.createElement('canvas');
  cCanvas.width = res;
  cCanvas.height = res;
  const cCtx = cCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = res;
  rCanvas.height = res;
  const rCtx = rCanvas.getContext('2d');
  if (!cCtx || !rCtx) return null;

  const cImg = cCtx.createImageData(res, res);
  const rImg = rCtx.createImageData(res, res);
  const cd = cImg.data;
  const rd = rImg.data;

  // Mid-landing spans 4.24m wide (X) × 1.88m deep (Z):
  //   • `u ≈ 0.24` connects to Flight 1 center (`8.63m`), `u ≈ 0.76` connects to Flight 2 center (`10.85m`).
  //   • `v = 0` at Z_END (+1.75m, step edge), `v = 1` at rear wall (+3.63m).
  const arcPts: Array<[number, number]> = [];
  const samples = 44;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const ang = Math.PI * (1 - t); // PI -> 0
    const au = 0.50 + Math.cos(ang) * 0.26;
    const av = 0.04 + Math.sin(ang) * 0.58;
    arcPts.push([au, av]);
  }

  for (let py = 0; py < res; py++) {
    const v = (py + 0.5) / res;
    for (let px = 0; px < res; px++) {
      const u = (px + 0.5) / res;
      let minD2 = Infinity;
      for (let i = 0; i < arcPts.length; i++) {
        const du = (u - arcPts[i][0]) * 1.45;
        const dv = v - arcPts[i][1];
        const d2 = du * du + dv * dv;
        if (d2 < minD2) minD2 = d2;
      }
      const dist = Math.sqrt(minD2);
      const n = limestoneFbm(u * 14.0, v * 9.0, 911);
      const lane = Math.exp(-Math.pow((dist + (n - 0.5) * 0.06) / 0.23, 2) * 1.65);
      // Soft feather near left/right/back walls
      const edgeKeep =
        smoothstep(0.02, 0.14, u) * smoothstep(0.02, 0.14, 1 - u) * smoothstep(0.02, 0.18, 1 - v);
      const wear = clamp01(lane * edgeKeep);

      const alpha = clampByte(wear * (0.48 + 0.24 * (1 - n)) * 255);
      const idx = (py * res + px) * 4;
      cd[idx] = 74;
      cd[idx + 1] = 66;
      cd[idx + 2] = 56;
      cd[idx + 3] = alpha;

      const rByte = clampByte((0.88 - wear * 0.64) * 255);
      rd[idx] = rByte;
      rd[idx + 1] = rByte;
      rd[idx + 2] = rByte;
      rd[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = anisotropy;
  colorMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = anisotropy;
  roughnessMap.needsUpdate = true;

  return { colorMap, roughnessMap };
}
