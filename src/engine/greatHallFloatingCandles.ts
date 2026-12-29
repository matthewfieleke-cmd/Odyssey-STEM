/**
 * Museum-Grade Close-Up Sculpted Floating Beeswax Candles for the Grand Stairwells
 * of "The Great Hall of Odysseus".
 *
 * Crafted so Odysseus can walk right up beside every cluster and inspect the craftsmanship
 * up close without ever walking through them:
 *   • Hand-dipped organic beeswax pillar (`LatheGeometry`) with scalloped asymmetric melted crown
 *     and a true sunken concave molten wax crater
 *   • Three distinct sculpted 3D wax-drip variants (`5–7` curved drip trails + frozen teardrop beads)
 *   • Translucent glowing honey-amber subsurface beeswax PBR maps (`color`, `roughness`, `bump`, `emissive`)
 *   • Glossy concave molten amber wax pool glowing beneath the flame
 *   • Curved 3D braided charred cotton wick with an incandescent red-orange ember tip
 *   • Dual-layer living sculpted flame: inner cobalt-blue combustion core hugging the wick +
 *     luminous outer golden-white teardrop flame with multi-harmonic organic dance & draft sway
 *   • Soft warm additive candlelight halo + rising golden ember dust motes
 *
 * Rendered in only 10 batched GPU draw calls (`InstancedMesh` + `Points`) with zero per-frame allocations.
 */

import * as THREE from 'three';
import { mergeStaticGeometries } from './greatHallCathedralGeometry';
import type { StairwellFloatingCandleSpec } from './greatHallMath';

export interface StairwellFloatingCandlesOptions {
  maxAniso: number;
  isFireTv?: boolean;
  isMobileGpu?: boolean;
  isSoftwareVisuals?: boolean;
}

export interface StairwellFloatingCandlesHandle {
  group: THREE.Group;
  candleCount: number;
  update: (timeSec: number, reducedMotion: boolean, camYawRad?: number) => void;
  dispose: () => void;
}

/** Reference world height-to-radius aspect (`~0.28m / 0.04m = 7.0`) for isotropic drip sculpting. */
const CANDLE_REF_ASPECT = 7.0;

/** Normalized local crater pool height (`y` in `[0..1]`). */
const CRATER_POOL_Y_NORM = 0.935;

interface WaxDripSeed {
  angleRad: number;
  lengthNorm: number;
  widthNorm: number;
  wanderRad: number;
  beadScale: number;
}

const WAX_DRIP_VARIANTS: readonly (readonly WaxDripSeed[])[] = [
  [
    { angleRad: 0.25, lengthNorm: 0.62, widthNorm: 0.125, wanderRad: 0.11, beadScale: 1.32 },
    { angleRad: 1.32, lengthNorm: 0.34, widthNorm: 0.105, wanderRad: -0.08, beadScale: 1.18 },
    { angleRad: 2.28, lengthNorm: 0.51, widthNorm: 0.118, wanderRad: 0.09, beadScale: 1.26 },
    { angleRad: 3.45, lengthNorm: 0.26, widthNorm: 0.098, wanderRad: -0.07, beadScale: 1.12 },
    { angleRad: 4.52, lengthNorm: 0.68, widthNorm: 0.130, wanderRad: 0.12, beadScale: 1.38 },
    { angleRad: 5.54, lengthNorm: 0.40, widthNorm: 0.110, wanderRad: -0.09, beadScale: 1.20 },
  ],
  [
    { angleRad: 0.68, lengthNorm: 0.48, widthNorm: 0.120, wanderRad: -0.10, beadScale: 1.28 },
    { angleRad: 1.78, lengthNorm: 0.70, widthNorm: 0.132, wanderRad: 0.13, beadScale: 1.40 },
    { angleRad: 2.90, lengthNorm: 0.31, widthNorm: 0.102, wanderRad: -0.08, beadScale: 1.15 },
    { angleRad: 3.92, lengthNorm: 0.56, widthNorm: 0.122, wanderRad: 0.09, beadScale: 1.30 },
    { angleRad: 5.05, lengthNorm: 0.24, widthNorm: 0.096, wanderRad: -0.06, beadScale: 1.10 },
    { angleRad: 5.95, lengthNorm: 0.44, widthNorm: 0.112, wanderRad: 0.08, beadScale: 1.22 },
  ],
  [
    { angleRad: 0.10, lengthNorm: 0.38, widthNorm: 0.110, wanderRad: 0.08, beadScale: 1.20 },
    { angleRad: 1.05, lengthNorm: 0.58, widthNorm: 0.126, wanderRad: -0.11, beadScale: 1.34 },
    { angleRad: 2.15, lengthNorm: 0.28, widthNorm: 0.100, wanderRad: 0.07, beadScale: 1.14 },
    { angleRad: 3.12, lengthNorm: 0.66, widthNorm: 0.130, wanderRad: -0.12, beadScale: 1.36 },
    { angleRad: 4.18, lengthNorm: 0.46, widthNorm: 0.116, wanderRad: 0.10, beadScale: 1.24 },
    { angleRad: 5.26, lengthNorm: 0.33, widthNorm: 0.104, wanderRad: -0.08, beadScale: 1.18 },
  ],
];

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes the organic scalloped top-rim height modulation at angle `theta` for a given variant.
 */
function sampleScallopedRimOffset(theta: number, variant: 0 | 1 | 2): number {
  const p = variant * 1.93;
  return (
    Math.sin(theta * 2 + p) * 0.026 +
    Math.cos(theta * 3 - p * 0.7) * 0.016 +
    Math.sin(theta + p * 1.4) * 0.014
  );
}

/**
 * Builds one normalized sculpted beeswax pillar (`radius = 1`, `height = 1`, base at `y = 0`)
 * complete with hand-dipped waist undulation, scalloped asymmetric melted lip, sunken concave crater,
 * and fused 3D melted wax drip trails terminating in frozen teardrop beads.
 *
 * Pure Three.js BufferGeometry (100% DOM-free so unit tests can inspect vertex bounds & counts).
 */
export function createSculptedBeeswaxCandleBodyGeometry(
  variant: 0 | 1 | 2,
  lowPoly = false
): THREE.BufferGeometry {
  const radialSegs = lowPoly ? 12 : 22;

  // Hand-dipped organic pillar profile from rounded bottom -> subtly undulating waist ->
  // thickened melted rim -> concave sunken wax crater well down to `y = 0.915` at center!
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.76, 0.0),
    new THREE.Vector2(0.95, 0.018),
    new THREE.Vector2(1.03, 0.055),
    new THREE.Vector2(1.01, 0.18),
    new THREE.Vector2(0.97, 0.36),
    new THREE.Vector2(1.015, 0.56),
    new THREE.Vector2(0.985, 0.76),
    new THREE.Vector2(1.035, 0.925),
    new THREE.Vector2(1.055, 0.978),
    new THREE.Vector2(0.985, 1.008),
    new THREE.Vector2(0.86, 0.992),
    new THREE.Vector2(0.76, 0.952),
    new THREE.Vector2(0.46, 0.926),
    new THREE.Vector2(0.001, 0.916),
  ];

  const pillar = new THREE.LatheGeometry(profile, radialSegs);
  const pos = pillar.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const r = Math.hypot(vx, vz);
    const theta = Math.atan2(vz, vx);

    // Subtle organic hand-dipped cross-section wobble (not a sterile CAD cylinder)
    const wobble =
      1 +
      Math.sin(theta * 3 + vy * 5.2 + variant * 1.7) * 0.022 +
      Math.cos(theta * 2 - vy * 3.4 + variant * 0.9) * 0.016;
    const rimBlend = smoothstep01(0.68, 0.98, vy) * smoothstep01(0.35, 0.85, r);
    const scallopedY = vy + sampleScallopedRimOffset(theta, variant) * rimBlend;

    pos.setXYZ(i, vx * wobble, Math.max(0, scallopedY), vz * wobble);
  }
  pos.needsUpdate = true;
  pillar.computeVertexNormals();

  const parts: THREE.BufferGeometry[] = [pillar];
  const dripList = WAX_DRIP_VARIANTS[variant];
  const dripStep = lowPoly ? 2 : 1;

  for (let di = 0; di < dripList.length; di += dripStep) {
    const drip = dripList[di];
    const startY = 0.978 + sampleScallopedRimOffset(drip.angleRad, variant);
    const endY = Math.max(0.16, startY - drip.lengthNorm);
    const spanY = Math.max(0.12, startY - endY);
    const steps = lowPoly ? 5 : 9;
    const tubePts: THREE.Vector3[] = [];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const y = startY - t * spanY;
      const ang =
        drip.angleRad +
        Math.sin(t * Math.PI * 1.45) * drip.wanderRad +
        t * drip.wanderRad * 0.45;
      // Gently hug the undulating outer wax surface & bulge slightly near the bottom teardrop
      const baseR = 1.015 + Math.sin(t * Math.PI) * 0.025 + t * 0.028;
      tubePts.push(new THREE.Vector3(Math.cos(ang) * baseR, y, Math.sin(ang) * baseR));
    }

    const curve = new THREE.CatmullRomCurve3(tubePts);
    const tubeGeo = new THREE.TubeGeometry(
      curve,
      lowPoly ? 6 : 12,
      drip.widthNorm,
      lowPoly ? 5 : 7,
      false
    );
    // Keep cross-sections crisp in world-meter proportions when scaled by (radiusM, heightM, radiusM)
    const tPos = tubeGeo.attributes.position;
    for (let vi = 0; vi < tPos.count; vi++) {
      const px = tPos.getX(vi);
      const py = tPos.getY(vi);
      const pz = tPos.getZ(vi);
      // Taper drip slightly wider toward the rim & lower droplet bead
      const normT = Math.max(0, Math.min(1, (startY - py) / spanY));
      const rLen = Math.hypot(px, pz);
      if (rLen > 1e-4) {
        const extraBulge = 1 + (0.04 * (1 - normT) + 0.03 * Math.pow(normT, 3));
        tPos.setXYZ(vi, px * extraBulge, py, pz * extraBulge);
      }
    }
    tPos.needsUpdate = true;
    tubeGeo.computeVertexNormals();
    parts.push(tubeGeo);

    // Glistening frozen wax teardrop bead at the bottom tip of each drip!
    const tip = tubePts[tubePts.length - 1];
    const bead = new THREE.SphereGeometry(
      drip.widthNorm * drip.beadScale,
      lowPoly ? 6 : 10,
      lowPoly ? 5 : 8
    );
    // Compensate for `CANDLE_REF_ASPECT` so the bead is a realistic ~1.5:1 vertical teardrop in world meters
    bead.scale(1.0, 1.55 / CANDLE_REF_ASPECT, 1.0);
    bead.translate(tip.x * 1.01, tip.y - (drip.widthNorm * 0.42) / CANDLE_REF_ASPECT, tip.z * 1.01);
    parts.push(bead);
  }

  const merged = mergeStaticGeometries(parts);
  for (const p of parts) p.dispose();

  // Unified cylindrical height-matched UV projection across pillar + drips + beads so
  // the subsurface glow (`emissiveMap`) & hand-dipped wax runs flow seamlessly with zero seams!
  const mPos = merged.attributes.position;
  const mUv = merged.attributes.uv;
  for (let i = 0; i < mPos.count; i++) {
    const x = mPos.getX(i);
    const y = mPos.getY(i);
    const z = mPos.getZ(i);
    const u = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
    const v = Math.max(0, Math.min(1, y));
    mUv.setXY(i, u, v);
  }
  mUv.needsUpdate = true;
  return merged;
}

/**
 * Builds a realistic curved braided cotton candle wick (`~3.3cm` tall in real world meters,
 * curling gently toward one side just like a real burning beeswax candle wick).
 */
export function createCurvedBraidedWickGeometry(lowPoly = false): {
  wickGeo: THREE.BufferGeometry;
  emberLocalPos: THREE.Vector3;
} {
  const tip = new THREE.Vector3(0.0064, 0.0325, 0.0018);
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, -0.004, 0),
    new THREE.Vector3(0.0008, 0.011, 0.0004),
    new THREE.Vector3(0.0028, 0.024, 0.0012),
    tip
  );
  const wickGeo = new THREE.TubeGeometry(curve, lowPoly ? 5 : 10, 0.0026, lowPoly ? 4 : 6, false);
  wickGeo.computeVertexNormals();
  return { wickGeo, emberLocalPos: tip };
}

/**
 * Builds a high-craft sculpted 3D teardrop flame (`LatheGeometry`, base at `y = 0`)
 * with smooth vertical `v` UV `[0..1]` for both the outer golden flame and inner blue combustion core.
 */
function createLayeredTeardropFlameGeometry(
  heightM: number,
  maxRadiusM: number,
  radialSegs: number
): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005, 0.0),
    new THREE.Vector2(maxRadiusM * 0.52, heightM * 0.07),
    new THREE.Vector2(maxRadiusM * 0.92, heightM * 0.19),
    new THREE.Vector2(maxRadiusM * 1.0, heightM * 0.33),
    new THREE.Vector2(maxRadiusM * 0.86, heightM * 0.50),
    new THREE.Vector2(maxRadiusM * 0.62, heightM * 0.67),
    new THREE.Vector2(maxRadiusM * 0.34, heightM * 0.82),
    new THREE.Vector2(maxRadiusM * 0.12, heightM * 0.94),
    new THREE.Vector2(0.0005, heightM),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const v = Math.max(0, Math.min(1, pos.getY(i) / Math.max(1e-4, heightM)));
    uv.setY(i, v);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function disposeCanvasTexture(tex: THREE.Texture | null | undefined): void {
  if (!tex) return;
  const img = tex.image as HTMLCanvasElement | undefined;
  if (img && typeof img.width === 'number' && typeof img.height === 'number' && 'getContext' in img) {
    img.width = 0;
    img.height = 0;
  }
  tex.dispose();
}

function createBeeswaxCandleTextures(
  size: number,
  maxAniso: number
): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
} | null {
  if (typeof document === 'undefined') return null;

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return c;
  };

  const cCol = makeCanvas();
  const cRough = makeCanvas();
  const cBump = makeCanvas();
  const cEm = makeCanvas();
  const ctxCol = cCol.getContext('2d');
  const ctxRough = cRough.getContext('2d');
  const ctxBump = cBump.getContext('2d');
  const ctxEm = cEm.getContext('2d');
  if (!ctxCol || !ctxRough || !ctxBump || !ctxEm) return null;

  // 1. Albedo: rich warm hand-dipped ivory-cream beeswax warming into honey-amber near top crater (`v -> 1`, canvas `y -> 0`)
  const colGrad = ctxCol.createLinearGradient(0, 0, 0, size);
  colGrad.addColorStop(0.0, '#ffd485');
  colGrad.addColorStop(0.14, '#fae3b4');
  colGrad.addColorStop(0.32, '#f2e0bd');
  colGrad.addColorStop(0.75, '#e8d5b0');
  colGrad.addColorStop(1.0, '#d8c096');
  ctxCol.fillStyle = colGrad;
  ctxCol.fillRect(0, 0, size, size);

  // Subtle horizontal hand-dipping wax bands + organic vertical wax runs
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * size;
    ctxCol.fillStyle = i % 2 === 0 ? 'rgba(255,248,232,0.06)' : 'rgba(155,115,62,0.05)';
    ctxCol.fillRect(0, y, size, Math.max(1, size / 64));
  }
  for (let i = 0; i < 24; i++) {
    const x = ((i * 53 + 17) % 100) * 0.01 * size;
    const h = (0.22 + ((i * 31) % 55) * 0.01) * size;
    const w = Math.max(2, size * (0.012 + (i % 3) * 0.006));
    const g = ctxCol.createLinearGradient(x, 0, x, h);
    g.addColorStop(0, 'rgba(255,232,175,0.28)');
    g.addColorStop(0.7, 'rgba(248,236,205,0.16)');
    g.addColorStop(1, 'rgba(220,192,142,0)');
    ctxCol.fillStyle = g;
    ctxCol.fillRect(x - w * 0.5, 0, w, h);
  }

  // 2. Roughness: glossy molten satin near top rim (`0.22`), warm beeswax satin along shaft (`0.48..0.62`)
  const roughGrad = ctxRough.createLinearGradient(0, 0, 0, size);
  roughGrad.addColorStop(0.0, 'rgb(52,52,52)');
  roughGrad.addColorStop(0.18, 'rgb(96,96,96)');
  roughGrad.addColorStop(0.50, 'rgb(132,132,132)');
  roughGrad.addColorStop(1.0, 'rgb(154,154,154)');
  ctxRough.fillStyle = roughGrad;
  ctxRough.fillRect(0, 0, size, size);

  // 3. Bump: subtle vertical drip channels & gentle beeswax grain
  ctxBump.fillStyle = 'rgb(128,128,128)';
  ctxBump.fillRect(0, 0, size, size);
  for (let i = 0; i < 28; i++) {
    const x = ((i * 41 + 9) % 100) * 0.01 * size;
    const h = (0.18 + ((i * 29) % 62) * 0.01) * size;
    const w = Math.max(2, size * 0.018);
    ctxBump.fillStyle = i % 2 === 0 ? 'rgba(182,182,182,0.34)' : 'rgba(92,92,92,0.22)';
    ctxBump.fillRect(x, 0, w, h);
  }

  // 4. Subsurface-Scattering Emissive Map: warm translucent honey-amber glow ONLY in top 32% beneath flame!
  const emGrad = ctxEm.createLinearGradient(0, 0, 0, size);
  emGrad.addColorStop(0.0, '#ffae38');
  emGrad.addColorStop(0.09, '#f58c24');
  emGrad.addColorStop(0.20, '#96490d');
  emGrad.addColorStop(0.34, '#240e02');
  emGrad.addColorStop(0.46, '#000000');
  emGrad.addColorStop(1.0, '#000000');
  ctxEm.fillStyle = emGrad;
  ctxEm.fillRect(0, 0, size, size);

  const finishTex = (c: HTMLCanvasElement, srgb: boolean): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  };

  return {
    colorMap: finishTex(cCol, true),
    roughnessMap: finishTex(cRough, false),
    bumpMap: finishTex(cBump, false),
    emissiveMap: finishTex(cEm, true),
  };
}

function createOuterFlameTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Canvas `y = 0` maps to UV `v = 1` (flame tip), `y = 128` maps to UV `v = 0` (flame base)!
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, 'rgba(255, 130, 24, 0.0)');
  grad.addColorStop(0.10, 'rgba(255, 162, 42, 0.78)');
  grad.addColorStop(0.32, 'rgba(255, 224, 118, 0.96)');
  grad.addColorStop(0.58, 'rgba(255, 250, 210, 1.0)');
  grad.addColorStop(0.78, 'rgba(255, 212, 112, 0.92)');
  grad.addColorStop(0.92, 'rgba(235, 132, 34, 0.56)');
  grad.addColorStop(1.0, 'rgba(120, 95, 210, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createInnerBlueFlameCoreTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Canvas `y = 0` = tip (`v = 1` white-hot yellow), `y = 64` = base (`v = 0` cobalt-sapphire blue collar)
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0.0, 'rgba(255, 252, 224, 0.0)');
  grad.addColorStop(0.16, 'rgba(255, 250, 214, 0.96)');
  grad.addColorStop(0.42, 'rgba(125, 211, 252, 0.98)');
  grad.addColorStop(0.72, 'rgba(59, 130, 246, 1.0)');
  grad.addColorStop(0.92, 'rgba(37, 99, 235, 0.85)');
  grad.addColorStop(1.0, 'rgba(30, 58, 138, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createSoftWarmGlowSpriteTexture(size = 96): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 244, 200, 0.96)');
  grad.addColorStop(0.22, 'rgba(255, 198, 96, 0.58)');
  grad.addColorStop(0.55, 'rgba(245, 140, 38, 0.20)');
  grad.addColorStop(1.0, 'rgba(210, 96, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Instantiates the complete animated stairwell floating beeswax candle cluster system.
 */
export function createStairwellFloatingCandlesSystem(
  specs: readonly StairwellFloatingCandleSpec[],
  opts: StairwellFloatingCandlesOptions
): StairwellFloatingCandlesHandle {
  const group = new THREE.Group();
  group.name = 'GreatHallStairwellFloatingCandles';

  const lowPoly = Boolean(opts.isFireTv);
  const count = specs.length;
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTexs: THREE.Texture[] = [];

  if (count === 0) {
    return {
      group,
      candleCount: 0,
      update: () => {},
      dispose: () => {},
    };
  }

  // 1. Procedural hand-dipped beeswax PBR texture bundle
  const waxTexSize = opts.isFireTv ? 128 : 256;
  const waxPbr = createBeeswaxCandleTextures(waxTexSize, opts.maxAniso);
  if (waxPbr) {
    ownedTexs.push(waxPbr.colorMap, waxPbr.roughnessMap, waxPbr.bumpMap, waxPbr.emissiveMap);
  }

  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xf6ebd4,
    map: waxPbr?.colorMap ?? null,
    roughnessMap: opts.isFireTv ? null : waxPbr?.roughnessMap ?? null,
    bumpMap: opts.isFireTv || opts.isSoftwareVisuals ? null : waxPbr?.bumpMap ?? null,
    bumpScale: 0.014,
    emissive: 0xffa834,
    emissiveMap: waxPbr?.emissiveMap ?? null,
    emissiveIntensity: opts.isFireTv ? 1.10 : 1.38,
    roughness: 0.88,
    metalness: 0.02,
  });
  ownedMats.push(waxMat);

  // 2. Three distinct sculpted candle-body variants (`InstancedMesh` bucketed by `spec.variant`)
  const variantIndices: number[][] = [[], [], []];
  for (let i = 0; i < count; i++) {
    variantIndices[specs[i].variant].push(i);
  }

  const variantMeshes: Array<{ mesh: THREE.InstancedMesh; indices: number[] }> = [];
  for (let v = 0; v < 3; v++) {
    const idxs = variantIndices[v];
    if (idxs.length === 0) continue;
    const bodyGeo = createSculptedBeeswaxCandleBodyGeometry(v as 0 | 1 | 2, lowPoly);
    ownedGeos.push(bodyGeo);
    const inst = new THREE.InstancedMesh(bodyGeo, waxMat, idxs.length);
    inst.name = `FloatingBeeswaxBodies_V${v}`;
    inst.castShadow = false;
    inst.receiveShadow = !opts.isSoftwareVisuals;
    inst.frustumCulled = false;
    group.add(inst);
    variantMeshes.push({ mesh: inst, indices: idxs });
  }

  // 3. Glossy concave molten amber wax crater pool
  const poolGeo = new THREE.CircleGeometry(0.78, lowPoly ? 10 : 16);
  poolGeo.rotateX(-Math.PI * 0.5);
  ownedGeos.push(poolGeo);
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0xffd682,
    emissive: 0xff9d2a,
    emissiveIntensity: 1.35,
    roughness: 0.12,
    metalness: 0.04,
  });
  ownedMats.push(poolMat);
  const poolMesh = new THREE.InstancedMesh(poolGeo, poolMat, count);
  poolMesh.name = 'FloatingCandleMoltenPools';
  poolMesh.frustumCulled = false;
  group.add(poolMesh);

  // 4. Curved braided charred cotton wick + glowing red-orange ember tip
  const { wickGeo, emberLocalPos } = createCurvedBraidedWickGeometry(lowPoly);
  ownedGeos.push(wickGeo);
  const wickMat = new THREE.MeshStandardMaterial({
    color: 0x1d1612,
    roughness: 0.92,
    metalness: 0.02,
  });
  ownedMats.push(wickMat);
  const wickMesh = new THREE.InstancedMesh(wickGeo, wickMat, count);
  wickMesh.name = 'FloatingCandleCurvedWicks';
  wickMesh.frustumCulled = false;
  group.add(wickMesh);

  const emberGeo = new THREE.SphereGeometry(0.0040, lowPoly ? 5 : 8, lowPoly ? 4 : 6);
  ownedGeos.push(emberGeo);
  const emberMat = new THREE.MeshBasicMaterial({
    color: 0xff5a18,
    toneMapped: false,
  });
  ownedMats.push(emberMat);
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, count);
  emberMesh.name = 'FloatingCandleWickEmbers';
  emberMesh.frustumCulled = false;
  group.add(emberMesh);

  // 5. Multi-layered living flames (inner cobalt-blue combustion core + outer sculpted golden teardrop)
  const innerBlueGeo = createLayeredTeardropFlameGeometry(0.068, 0.0175, lowPoly ? 7 : 12);
  const outerFlameGeo = createLayeredTeardropFlameGeometry(0.152, 0.030, lowPoly ? 8 : 14);
  ownedGeos.push(innerBlueGeo, outerFlameGeo);

  const innerBlueTex = createInnerBlueFlameCoreTexture();
  const outerFlameTex = createOuterFlameTexture();
  const glowSpriteTex = createSoftWarmGlowSpriteTexture(lowPoly ? 64 : 96);
  if (innerBlueTex) ownedTexs.push(innerBlueTex);
  if (outerFlameTex) ownedTexs.push(outerFlameTex);
  if (glowSpriteTex) ownedTexs.push(glowSpriteTex);

  const innerBlueMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: innerBlueTex,
    transparent: true,
    opacity: 0.98,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const outerFlameMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    map: outerFlameTex,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  ownedMats.push(innerBlueMat, outerFlameMat);

  const innerBlueMesh = new THREE.InstancedMesh(innerBlueGeo, innerBlueMat, count);
  innerBlueMesh.name = 'FloatingCandleBlueFlameCores';
  innerBlueMesh.renderOrder = 5;
  innerBlueMesh.frustumCulled = false;

  const outerFlameMesh = new THREE.InstancedMesh(outerFlameGeo, outerFlameMat, count);
  outerFlameMesh.name = 'FloatingCandleOuterFlames';
  outerFlameMesh.renderOrder = 6;
  outerFlameMesh.frustumCulled = false;
  group.add(innerBlueMesh, outerFlameMesh);

  // 6. Soft feathered warm golden halo sprites around each live flame
  const haloGeo = new THREE.PlaneGeometry(0.50, 0.50);
  ownedGeos.push(haloGeo);
  const haloMat = new THREE.MeshBasicMaterial({
    map: glowSpriteTex,
    color: 0xffd28a,
    transparent: true,
    opacity: opts.isFireTv ? 0.36 : 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  ownedMats.push(haloMat);
  const haloMesh = new THREE.InstancedMesh(haloGeo, haloMat, count);
  haloMesh.name = 'FloatingCandleGlowHalos';
  haloMesh.renderOrder = 4;
  haloMesh.frustumCulled = false;
  group.add(haloMesh);

  // 7. Gentle rising golden ember / candlelight dust motes around each floating cluster (skipped on Fire TV)
  const motesPerCandle = opts.isFireTv ? 0 : 2;
  const totalMotes = count * motesPerCandle;
  let motePoints: THREE.Points | null = null;
  let motePosAttr: THREE.BufferAttribute | null = null;
  const motePositions = totalMotes > 0 ? new Float32Array(totalMotes * 3) : null;

  if (totalMotes > 0 && motePositions) {
    const moteGeo = new THREE.BufferGeometry();
    motePosAttr = new THREE.BufferAttribute(motePositions, 3);
    moteGeo.setAttribute('position', motePosAttr);
    ownedGeos.push(moteGeo);

    const moteMat = new THREE.PointsMaterial({
      map: glowSpriteTex,
      color: 0xffdc92,
      size: opts.isMobileGpu ? 0.044 : 0.038,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    ownedMats.push(moteMat);

    motePoints = new THREE.Points(moteGeo, moteMat);
    motePoints.name = 'FloatingCandleEmberMotes';
    motePoints.renderOrder = 7;
    motePoints.frustumCulled = false;
    group.add(motePoints);
  }

  // Reusable scratch transforms (strictly ZERO per-frame allocations!)
  const dummy = new THREE.Object3D();
  const topOffset = new THREE.Vector3();
  const wickTipWorld = new THREE.Vector3();
  const tiltQuat = new THREE.Quaternion();
  const tiltEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  // Precomputed per-candle current base/top world positions for the 3 variant buckets
  const candleBaseY = new Float32Array(count);
  const candleTiltX = new Float32Array(count);
  const candleTiltZ = new Float32Array(count);
  const candleYaw = new Float32Array(count);

  const update = (timeSec: number, reducedMotion: boolean, camYawRad = 0) => {
    const t = reducedMotion ? 0 : timeSec;

    for (let i = 0; i < count; i++) {
      const s = specs[i];
      const ph = s.phase;

      // Dual-harmonic levitation bob + subtle micro-sway tilt
      const bob = reducedMotion
        ? 0
        : Math.sin(t * 1.18 + ph) * s.bobAmpM +
          Math.sin(t * 2.05 + ph * 1.63) * (s.bobAmpM * 0.24);
      const tx = reducedMotion ? 0 : Math.sin(t * 0.86 + ph * 1.2) * 0.022;
      const tz = reducedMotion ? 0 : Math.cos(t * 0.94 + ph * 0.85) * 0.022;
      const yaw = ph * 1.37 + (reducedMotion ? 0 : Math.sin(t * 0.35 + ph) * 0.06);

      const baseY = s.y - s.heightM * 0.5 + bob;
      candleBaseY[i] = baseY;
      candleTiltX[i] = tx;
      candleTiltZ[i] = tz;
      candleYaw[i] = yaw;

      tiltEuler.set(tx, yaw, tz);
      tiltQuat.setFromEuler(tiltEuler);

      // Compute transformed crater center in world space
      topOffset.set(0, s.heightM * CRATER_POOL_Y_NORM, 0).applyQuaternion(tiltQuat);
      const topX = s.x + topOffset.x;
      const topY = baseY + topOffset.y;
      const topZ = s.z + topOffset.z;

      // Molten amber wax pool nestled inside the concave crater
      dummy.position.set(topX, topY, topZ);
      dummy.quaternion.copy(tiltQuat);
      dummy.scale.set(s.radiusM, 1, s.radiusM);
      dummy.updateMatrix();
      poolMesh.setMatrixAt(i, dummy.matrix);

      // Curved braided charred cotton wick emerging from the molten pool
      dummy.position.set(topX, topY, topZ);
      dummy.quaternion.copy(tiltQuat);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wickMesh.setMatrixAt(i, dummy.matrix);

      // Glowing red-orange ember bead locked to the curved wick tip
      wickTipWorld.copy(emberLocalPos).applyQuaternion(tiltQuat);
      const emberPulse = reducedMotion ? 1 : 0.92 + Math.sin(t * 12.6 + ph * 2.9) * 0.14;
      dummy.position.set(topX + wickTipWorld.x, topY + wickTipWorld.y, topZ + wickTipWorld.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(emberPulse);
      dummy.updateMatrix();
      emberMesh.setMatrixAt(i, dummy.matrix);

      // Multi-frequency organic candle flame dance & gentle cathedral draft sway
      const flickerA = reducedMotion ? 0 : Math.sin(t * 7.8 + ph * 2.4);
      const flickerB = reducedMotion ? 0 : Math.sin(t * 15.1 + ph * 4.1);
      const flickerC = reducedMotion ? 0 : Math.cos(t * 22.3 + ph * 1.7);
      const fWave = flickerA * 0.56 + flickerB * 0.30 + flickerC * 0.14;

      const flameScaleY = 0.98 + fWave * 0.17;
      const flameScaleXZ = 1.02 - fWave * 0.08;
      const draftX = reducedMotion
        ? 0
        : Math.cos(t * 4.9 + ph * 1.1) * 0.085 + Math.sin(t * 11.4 + ph * 2.2) * 0.035;
      const draftZ = reducedMotion
        ? 0
        : Math.sin(t * 5.6 + ph * 1.5) * 0.095 + Math.cos(t * 12.8 + ph * 0.9) * 0.038;

      const flameBaseX = topX + wickTipWorld.x * 0.45;
      const flameBaseY = topY + 0.011;
      const flameBaseZ = topZ + wickTipWorld.z * 0.45;

      // Inner cobalt-blue combustion core (hugging the wick & glowing ember tip)
      dummy.position.set(flameBaseX, flameBaseY, flameBaseZ);
      dummy.rotation.set(draftX * 0.55, 0, draftZ * 0.55);
      dummy.scale.set(
        flameScaleXZ * 0.98,
        0.96 + fWave * 0.10,
        flameScaleXZ * 0.98
      );
      dummy.updateMatrix();
      innerBlueMesh.setMatrixAt(i, dummy.matrix);

      // Outer luminous golden-white sculpted teardrop flame
      dummy.position.set(flameBaseX, flameBaseY + 0.004, flameBaseZ);
      dummy.rotation.set(draftX, 0, draftZ);
      dummy.scale.set(flameScaleXZ, flameScaleY, flameScaleXZ);
      dummy.updateMatrix();
      outerFlameMesh.setMatrixAt(i, dummy.matrix);

      // Synchronized warm feathered candlelight halo
      const haloPulse = 0.94 + fWave * 0.13;
      dummy.position.set(flameBaseX, flameBaseY + 0.072, flameBaseZ);
      dummy.rotation.set(0, camYawRad, 0);
      dummy.scale.set(haloPulse, haloPulse, 1);
      dummy.updateMatrix();
      haloMesh.setMatrixAt(i, dummy.matrix);

      // Rising warm golden ember dust motes around the candle
      if (motePositions && motesPerCandle > 0) {
        for (let m = 0; m < motesPerCandle; m++) {
          const mi = (i * motesPerCandle + m) * 3;
          const mSeed = ph * 1.7 + m * 3.14;
          const cycle = reducedMotion ? (m * 0.45 + 0.22) : ((t * 0.24 + mSeed * 0.19) % 1 + 1) % 1;
          const swirlR = 0.045 + Math.sin(cycle * Math.PI) * 0.065;
          const swirlAng = mSeed + cycle * Math.PI * 2.4;
          motePositions[mi] = flameBaseX + Math.cos(swirlAng) * swirlR;
          motePositions[mi + 1] = flameBaseY + 0.06 + cycle * 0.44;
          motePositions[mi + 2] = flameBaseZ + Math.sin(swirlAng) * swirlR;
        }
      }
    }

    // Update the 3 variant body instanced meshes
    for (let v = 0; v < variantMeshes.length; v++) {
      const bucket = variantMeshes[v];
      for (let k = 0; k < bucket.indices.length; k++) {
        const i = bucket.indices[k];
        const s = specs[i];
        dummy.position.set(s.x, candleBaseY[i], s.z);
        dummy.rotation.set(candleTiltX[i], candleYaw[i], candleTiltZ[i], 'YXZ');
        dummy.scale.set(s.radiusM, s.heightM, s.radiusM);
        dummy.updateMatrix();
        bucket.mesh.setMatrixAt(k, dummy.matrix);
      }
      bucket.mesh.instanceMatrix.needsUpdate = true;
    }

    poolMesh.instanceMatrix.needsUpdate = true;
    wickMesh.instanceMatrix.needsUpdate = true;
    emberMesh.instanceMatrix.needsUpdate = true;
    innerBlueMesh.instanceMatrix.needsUpdate = true;
    outerFlameMesh.instanceMatrix.needsUpdate = true;
    haloMesh.instanceMatrix.needsUpdate = true;
    if (motePosAttr) {
      motePosAttr.needsUpdate = true;
    }
  };

  // Seed initial pose immediately at `t = 0` so frame 0 renders crisp floating candles
  update(0, false, 0);

  const dispose = () => {
    for (const g of ownedGeos) g.dispose();
    for (const m of ownedMats) m.dispose();
    for (const t of ownedTexs) disposeCanvasTexture(t);
    ownedGeos.length = 0;
    ownedMats.length = 0;
    ownedTexs.length = 0;
    if (motePoints && motePoints.parent) {
      motePoints.parent.remove(motePoints);
    }
  };

  return {
    group,
    candleCount: count,
    update,
    dispose,
  };
}
