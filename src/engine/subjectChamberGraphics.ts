/**
 * High-Craft 3D Subject Chamber Architecture, Seamless Zenith Sky-Dome Painter,
 * 3D Ribbed Observatory Vault & Celestial Oculus, Arena Parapet Balustrade,
 * Shared-Geometry Multi-Part Subject Monuments, and Great Hall Portal Vista Art.
 *
 * Designed to eliminate:
 *   • Empty dark/brown dome zenith caps & harsh horizon-to-ceiling transitions
 *   • Horizontal Rorschach mirror seams directly ahead of spawn (`sampleSeamlessPanoramaPanels`)
 *   • Crude 2D equirectangular polylines (stick-figure lightning, thick sine stripes, blurry 2D cyan grids)
 *   • Low-poly untextured perimeter rock lumps & single-primitive placeholder room props
 */

import * as THREE from 'three';
import type { SubjectId } from '../types/curriculum';
import {
  OBSERVATORY_VAULT_CENTER_Z_M,
  OBSERVATORY_VAULT_OCULUS_RADIUS_M,
  OBSERVATORY_VAULT_PIER_RADIUS_M,
  OBSERVATORY_VAULT_SPRING_HEIGHT_M,
  OBSERVATORY_VAULT_ZENITH_HEIGHT_M,
  generateFractalLightningBolt,
  getObservatoryVaultRibAnglesDeg,
  projectSkyTangentOffsetToEquirectUv,
  sampleObservatoryVaultRibPoint,
} from './subjectChamberGraphicsMath';
import {
  CHAMBER_MONUMENT_ANGLES_DEG,
  CHAMBER_MONUMENT_INNER_RING_M,
  CHAMBER_MONUMENT_OUTER_STEP_M,
} from './subjectChamberMath';
import {
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  createOrnateGothicPierCapitalGeometry,
  createSculptedGothicFleuronFinialGeometry,
} from './greatHallCathedralGeometry';

export interface SubjectDomePaletteSpec {
  skyHex: number;
  zenithHex: number;
  fogHex: number;
  floorTintHex: number;
  accentHex: number;
  secondaryHex: number;
}

export interface DisposableTracker {
  geos: THREE.BufferGeometry[];
  mats: THREE.Material[];
  texs: THREE.Texture[];
}

const _instDummy = new THREE.Object3D();

function createSeededRng(seedInput: number): () => number {
  let seed = (seedInput >>> 0) || 731941;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Merges multiple transformed static BufferGeometries (`position`, `normal`, `uv`) into one
 * non-indexed BufferGeometry so multi-part instanced props (like anchored brass post lanterns)
 * render in a single instanced draw call.
 */
function mergeSimpleStaticGeometries(
  parts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }>
): THREE.BufferGeometry {
  const expanded = parts.map(({ geo, matrix }) => {
    const nonIdx = geo.index ? geo.toNonIndexed() : geo;
    return { nonIdx, ownsNonIdx: nonIdx !== geo, srcGeo: geo, matrix };
  });

  let totalVerts = 0;
  for (const e of expanded) {
    totalVerts += e.nonIdx.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const normalMat = new THREE.Matrix3();
  const v = new THREE.Vector3();

  let offset = 0;
  for (const { nonIdx, ownsNonIdx, srcGeo, matrix } of expanded) {
    normalMat.getNormalMatrix(matrix);
    const posAttr = nonIdx.attributes.position;
    const normAttr = nonIdx.attributes.normal;
    const uvAttr = nonIdx.attributes.uv;
    const count = posAttr.count;
    for (let i = 0; i < count; i++) {
      const d3 = (offset + i) * 3;
      const d2 = (offset + i) * 2;
      v.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      positions[d3] = v.x;
      positions[d3 + 1] = v.y;
      positions[d3 + 2] = v.z;

      if (normAttr) {
        v.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      } else {
        v.set(0, 1, 0);
      }
      normals[d3] = v.x;
      normals[d3 + 1] = v.y;
      normals[d3 + 2] = v.z;

      uvs[d2] = uvAttr ? uvAttr.getX(i) : 0;
      uvs[d2 + 1] = uvAttr ? uvAttr.getY(i) : 0;
    }
    offset += count;
    if (ownsNonIdx) nonIdx.dispose();
    srcGeo.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Builds razor-sharp, angular multi-branch 3D fractal lightning discharge meshes (incandescent
 * white-hot core + wider electric plasma corona halo) from `generateFractalLightningBolt`
 * segments with deterministic 3D depth zig-zags — replacing smooth plastic "bug antennae" tubes!
 */
function createFractalLightning3DGeometries(opts: {
  seed: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  subdivisions?: number;
  zSpread?: number;
}): { coreGeo: THREE.BufferGeometry; haloGeo: THREE.BufferGeometry } {
  const { seed, startX, startY, endX, endY, subdivisions = 4, zSpread = 0.28 } = opts;
  const segments = generateFractalLightningBolt(seed, startX, startY, endX, endY, subdivisions);

  // Deterministic Z displacement keyed cleanly by quantized `(x, y)` so branching forks share exact 3D joints!
  const zCache = new Map<string, number>();
  const zRand = createSeededRng(seed ^ 0x5f3759df);
  const startKey = `${Math.round(startX * 1000)}:${Math.round(startY * 1000)}`;
  zCache.set(startKey, 0);
  const getZ = (x: number, y: number): number => {
    const k = `${Math.round(x * 1000)}:${Math.round(y * 1000)}`;
    const existing = zCache.get(k);
    if (existing !== undefined) return existing;
    const distFromOrigin = Math.hypot(x - startX, y - startY);
    const totalLen = Math.max(0.01, Math.hypot(endX - startX, endY - startY));
    const amp = Math.min(1, distFromOrigin / totalLen) * zSpread;
    const val = (zRand() - 0.5) * 2 * amp;
    zCache.set(k, val);
    return val;
  };

  const buildShell = (coreRadiusMul: number): THREE.BufferGeometry => {
    const sides = 5;
    const positions: number[] = [];
    const normals: number[] = [];
    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const uAxis = new THREE.Vector3();
    const vAxis = new THREE.Vector3();
    const fallback = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const d = new THREE.Vector3();
    const n0 = new THREE.Vector3();
    const n1 = new THREE.Vector3();

    for (const seg of segments) {
      p0.set(seg.x0, seg.y0, getZ(seg.x0, seg.y0));
      p1.set(seg.x1, seg.y1, getZ(seg.x1, seg.y1));
      dir.subVectors(p1, p0);
      const len = dir.length();
      if (len < 1e-4) continue;
      dir.divideScalar(len);

      const baseR =
        seg.generation === 0 ? 0.016 : seg.generation === 1 ? 0.0095 : 0.0055;
      const r0 = baseR * coreRadiusMul;
      const r1 = r0 * 0.88;
      // Extend endpoints slightly along `dir` so sharp kink joints overlap watertight with zero gaps
      p0.addScaledVector(dir, -r0 * 0.45);
      p1.addScaledVector(dir, r1 * 0.45);

      fallback.set(Math.abs(dir.y) > 0.9 ? 1 : 0, Math.abs(dir.y) > 0.9 ? 0 : 1, 0);
      uAxis.crossVectors(dir, fallback).normalize();
      vAxis.crossVectors(dir, uAxis).normalize();

      for (let s = 0; s < sides; s++) {
        const t0 = (s / sides) * Math.PI * 2;
        const t1 = ((s + 1) / sides) * Math.PI * 2;
        const c0 = Math.cos(t0);
        const s0 = Math.sin(t0);
        const c1 = Math.cos(t1);
        const s1 = Math.sin(t1);

        n0.set(0, 0, 0).addScaledVector(uAxis, c0).addScaledVector(vAxis, s0);
        n1.set(0, 0, 0).addScaledVector(uAxis, c1).addScaledVector(vAxis, s1);

        a.copy(p0).addScaledVector(n0, r0);
        b.copy(p0).addScaledVector(n1, r0);
        c.copy(p1).addScaledVector(n1, r1);
        d.copy(p1).addScaledVector(n0, r1);

        positions.push(
          a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
          a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z
        );
        normals.push(
          n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n1.x, n1.y, n1.z,
          n0.x, n0.y, n0.z, n1.x, n1.y, n1.z, n0.x, n0.y, n0.z
        );
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.computeBoundingSphere();
    return geo;
  };

  return {
    coreGeo: buildShell(1.0),
    haloGeo: buildShell(3.1),
  };
}

/**
 * Paints cinematic, high-depth domain artwork onto the Computer Science (`cs`) and Mathematics (`math`)
 * portal vista canvases in the Great Hall (replacing the flat 2D cyan wireframe spiderweb grid!).
 */
export function paintHighCraftPortalVistaOverlay(
  ctx: CanvasRenderingContext2D,
  subjectId: SubjectId,
  w: number,
  h: number
): void {
  if (subjectId !== 'cs' && subjectId !== 'math') return;

  const rand = createSeededRng(subjectId === 'cs' ? 518293 : 892341);

  if (subjectId === 'cs') {
    ctx.save();

    // 1. Translucent sapphire-indigo cosmic nebula wash (preserves underlying starry vista texture)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0.0, 'rgba(5, 14, 38, 0.24)');
    skyGrad.addColorStop(0.45, 'rgba(10, 38, 82, 0.28)');
    skyGrad.addColorStop(0.68, 'rgba(18, 88, 136, 0.44)');
    skyGrad.addColorStop(0.78, 'rgba(12, 42, 78, 0.78)');
    skyGrad.addColorStop(1.0, 'rgba(4, 14, 32, 0.94)');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft sapphire, violet & warm-gold nebula clouds drifting across the upper sky
    const nebulaSpecs = [
      { x: 0.34, y: 0.28, r: 0.34, col: '56, 189, 248', a: 0.24 },
      { x: 0.66, y: 0.25, r: 0.32, col: '129, 140, 248', a: 0.22 },
      { x: 0.5, y: 0.44, r: 0.38, col: '243, 201, 121', a: 0.26 },
      { x: 0.5, y: 0.66, r: 0.44, col: '56, 189, 248', a: 0.32 },
    ];
    for (const nb of nebulaSpecs) {
      const ng = ctx.createRadialGradient(
        w * nb.x,
        h * nb.y,
        w * 0.01,
        w * nb.x,
        h * nb.y,
        w * nb.r
      );
      ng.addColorStop(0, `rgba(${nb.col}, ${nb.a})`);
      ng.addColorStop(0.55, `rgba(${nb.col}, ${(nb.a * 0.42).toFixed(3)})`);
      ng.addColorStop(1, 'rgba(6, 20, 48, 0)');
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Suspended Golden-Ratio Celestial Astrolabe & Luminous Algorithmic Constellation Graph
    const astroX = w * 0.5;
    const astroY = h * 0.36;
    for (const [rFrac, col, alpha, startA, endA] of [
      [0.14, '243, 201, 121', 0.48, 0, Math.PI * 2],
      [0.22, '125, 211, 252', 0.38, Math.PI * 0.92, Math.PI * 2.08],
      [0.31, '243, 201, 121', 0.28, Math.PI * 1.04, Math.PI * 1.96],
    ] as const) {
      ctx.strokeStyle = `rgba(${col}, ${alpha})`;
      ctx.lineWidth = Math.max(1.1, w / 720);
      ctx.beginPath();
      ctx.arc(astroX, astroY, w * rFrac, startA, endA);
      ctx.stroke();
    }

    // Fine degree tick marks around outer astrolabe arc
    ctx.strokeStyle = 'rgba(243, 201, 121, 0.34)';
    ctx.lineWidth = Math.max(0.9, w / 960);
    for (let t = 0; t <= 24; t++) {
      const ang = Math.PI * (1.06 + (t / 24) * 0.88);
      const r0 = w * 0.298;
      const r1 = w * (t % 4 === 0 ? 0.324 : 0.312);
      ctx.beginPath();
      ctx.moveTo(astroX + Math.cos(ang) * r0, astroY + Math.sin(ang) * r0);
      ctx.lineTo(astroX + Math.cos(ang) * r1, astroY + Math.sin(ang) * r1);
      ctx.stroke();
    }

    // Luminous star-graph constellation nodes in the upper astral vault
    const nodes: Array<{ x: number; y: number; r: number; gold: boolean }> = [];
    for (let i = 0; i < 32; i++) {
      const nx = w * (0.12 + rand() * 0.76);
      const ny = h * (0.08 + rand() * 0.46);
      nodes.push({
        x: nx,
        y: ny,
        r: Math.max(1.1, (w / 680) * (1.1 + rand() * 1.9)),
        gold: i % 3 === 0,
      });
    }
    ctx.lineWidth = Math.max(0.75, w / 980);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < w * 0.145) {
          const alpha = (1 - dist / (w * 0.145)) * 0.28;
          ctx.strokeStyle = `rgba(147, 197, 253, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    for (const nd of nodes) {
      const ng = ctx.createRadialGradient(nd.x, nd.y, 0.3, nd.x, nd.y, nd.r * 4.0);
      ng.addColorStop(
        0,
        nd.gold ? 'rgba(254, 243, 199, 0.96)' : 'rgba(224, 242, 254, 0.94)'
      );
      ng.addColorStop(
        0.4,
        nd.gold ? 'rgba(245, 158, 11, 0.38)' : 'rgba(56, 189, 248, 0.36)'
      );
      ng.addColorStop(1, 'rgba(6, 20, 48, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, nd.r * 4.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Layered atmospheric twilight fjord ridges framing a serene reflective astral mirror lake
    const horizonY = h * 0.72;
    for (let layer = 0; layer < 3; layer++) {
      const baseY = h * (0.63 + layer * 0.045);
      ctx.beginPath();
      ctx.moveTo(0, horizonY + h * 0.04);
      for (let s = 0; s <= 48; s++) {
        const u = s / 48;
        const valley = Math.pow(Math.abs(u - 0.5) * 2, 1.45);
        const ridge =
          Math.sin(u * Math.PI * 6 + layer * 1.7) * 0.026 +
          Math.cos(u * Math.PI * 13 - layer * 1.1) * 0.013;
        const py = baseY - valley * h * (0.17 - layer * 0.038) - ridge * h;
        ctx.lineTo(u * w, py);
      }
      ctx.lineTo(w, horizonY + h * 0.04);
      ctx.closePath();
      ctx.fillStyle =
        layer === 0
          ? 'rgba(12, 38, 76, 0.68)'
          : layer === 1
            ? 'rgba(8, 26, 56, 0.84)'
            : 'rgba(5, 16, 38, 0.94)';
      ctx.fill();
    }

    // 4. Calm dark-sapphire mirror lake (`y = 0.72h .. 1.0h`) with shimmering golden & cyan starlight ripples
    const lakeGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    lakeGrad.addColorStop(0.0, 'rgba(14, 58, 98, 0.85)');
    lakeGrad.addColorStop(0.35, 'rgba(8, 30, 62, 0.92)');
    lakeGrad.addColorStop(1.0, 'rgba(4, 13, 30, 0.97)');
    ctx.fillStyle = lakeGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Horizon mist glow along water's edge
    const mistGrad = ctx.createLinearGradient(0, horizonY - h * 0.04, 0, horizonY + h * 0.06);
    mistGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
    mistGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.34)');
    mistGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - h * 0.04, w, h * 0.1);

    // Horizontal water-shimmer reflections of the central celestial astrolabe & horizon stars
    for (let r = 0; r < 42; r++) {
      const t = r / 41;
      const ry = horizonY + h * 0.012 + Math.pow(t, 1.25) * (h - horizonY - h * 0.02);
      const spread = w * (0.07 + t * 0.26);
      const rw = w * (0.04 + rand() * 0.11) * (0.55 + t * 0.75);
      const rx = w * 0.5 + (rand() - 0.5) * spread;
      const isGold = r % 3 === 0;
      const alpha = (1 - t * 0.55) * (0.16 + rand() * 0.22);
      ctx.fillStyle = isGold
        ? `rgba(243, 201, 121, ${alpha.toFixed(3)})`
        : `rgba(103, 232, 249, ${alpha.toFixed(3)})`;
      ctx.fillRect(rx - rw * 0.5, ry, rw, Math.max(1.1, h * (0.0022 + t * 0.0025)));
    }

    ctx.restore();
  } else if (subjectId === 'math') {
    ctx.save();

    // Rich celestial aurora & golden-ratio harmonic astrolabe observatory reflection (replaces crude 2D grid)
    const skyTint = ctx.createLinearGradient(0, 0, 0, h);
    skyTint.addColorStop(0.0, 'rgba(6, 20, 48, 0.26)');
    skyTint.addColorStop(0.55, 'rgba(12, 74, 110, 0.18)');
    skyTint.addColorStop(1.0, 'rgba(5, 22, 46, 0.48)');
    ctx.fillStyle = skyTint;
    ctx.fillRect(0, 0, w, h);

    // Shimmering vertical aurora curtains in the upper sky
    for (let i = 0; i < 18; i++) {
      const ax = w * (0.06 + (i / 17) * 0.88) + (rand() - 0.5) * w * 0.04;
      const aw = w * (0.045 + rand() * 0.05);
      const ag = ctx.createLinearGradient(0, h * 0.06, 0, h * 0.52);
      const isGold = i % 5 === 0;
      ag.addColorStop(0, 'rgba(0, 0, 0, 0)');
      ag.addColorStop(
        0.45,
        isGold ? 'rgba(243, 201, 121, 0.18)' : 'rgba(45, 212, 191, 0.20)'
      );
      ag.addColorStop(
        0.75,
        isGold ? 'rgba(253, 230, 138, 0.12)' : 'rgba(103, 232, 249, 0.16)'
      );
      ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ag;
      ctx.fillRect(ax - aw * 0.5, h * 0.06, aw, h * 0.46);
    }

    // Delicate golden-ratio celestial astrolabe rings gleaming softly above the aurora fjord horizon
    const cx = w * 0.5;
    const cy = h * 0.42;
    for (const [rFrac, col, alpha] of [
      [0.16, '243, 201, 121', 0.44],
      [0.26, '103, 232, 249', 0.34],
      [0.37, '243, 201, 121', 0.24],
    ] as const) {
      ctx.strokeStyle = `rgba(${col}, ${alpha})`;
      ctx.lineWidth = Math.max(1.0, w / 760);
      ctx.beginPath();
      ctx.arc(cx, cy, w * rFrac, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
    }

    ctx.restore();
  }
}

/**
 * Paints the unified full-sphere (`360° x 180°`) equirectangular Subject World environment dome.
 *
 * Key visual upgrades:
 *   1. ZERO Rorschach mirror seam ahead (`sampleSeamlessPanoramaPanels` renders pure un-mirrored
 *      forward panorama centered at `-Z` with raised-cosine flank crossfades).
 *   2. Rich, continuous upper-hemisphere & `+90°` zenith sky art (galactic cores, dense multi-magnitude
 *      starfields right through the zenith pole, volumetric internally-lit storm clouds + multi-branch
 *      fractal lightning for `ee`, faceted bioluminescent crystal cavern ceiling for `chemistry`,
 *      overarching sunlit rainforest canopy for `biology`, and luminous quantum citadels for `cs`).
 *   3. Zero ugly 2D equirectangular sine stripes, stick-figure zigzags, or blurry 2D wireframe grids.
 */
export function paintHighCraftSeamless360SubjectDome(
  canvas: HTMLCanvasElement,
  subjectId: SubjectId,
  palette: SubjectDomePaletteSpec,
  vistaImg: HTMLImageElement | null
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;

  const cZenith = new THREE.Color(palette.zenithHex);
  const cSky = new THREE.Color(palette.skyHex);
  const cFog = new THREE.Color(palette.fogHex);
  const cAccent = new THREE.Color(palette.accentHex);
  const cSecondary = new THREE.Color(palette.secondaryHex);

  // Richer luminous zenith base (never dead muddy brown-black!)
  const richZenith = cZenith.clone().lerp(cSky, 0.52);

  // 1. Continuous zenith-to-nadir atmospheric base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0.0, `#${richZenith.getHexString()}`);
  baseGrad.addColorStop(0.2, `#${cSky.getHexString()}`);
  baseGrad.addColorStop(0.5, `#${cFog.getHexString()}`);
  baseGrad.addColorStop(0.76, `#${cFog.getHexString()}`);
  baseGrad.addColorStop(1.0, `#${cZenith.getHexString()}`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Un-mirrored 360° Seamless Horizon-to-Upper-Dome Panorama
  //    Continuous 2-panel raised-cosine composite (ZERO vertical strips, ZERO dark-sky alpha bleed, 100% opaque!).
  //    Biology waterfalls & sunlit cliff mist extend cleanly up to `0.035h` (`+83.7°` elevation) with ZERO green haze overlay!
  const bandTop = subjectId === 'biology' ? Math.round(h * 0.035) : Math.round(h * 0.07);
  const bandH = subjectId === 'biology' ? Math.round(h * 0.685) : Math.round(h * 0.65);
  if (vistaImg && vistaImg.naturalWidth > 0) {
    const srcW = vistaImg.naturalWidth;
    const srcH = vistaImg.naturalHeight;
    const panelSpan = 0.64;
    const fadeHalf = 0.14;
    const panelW = Math.round(w * panelSpan);
    const fadeFrac = fadeHalf / panelSpan; // 0.21875 raised-cosine crossfade width at each edge

    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) {
      ctx.imageSmoothingQuality = 'high';
    }

    // 2a. Rear panoramic panel (centered on the 0 / w seam) drawn 100% opaque in two exact wrapped halves
    const rearRightStartX = Math.round(w - panelW * 0.5);
    const rearLeftStartX = rearRightStartX - w;
    ctx.globalAlpha = 1;
    ctx.drawImage(vistaImg, 0, 0, srcW, srcH, rearRightStartX, bandTop, panelW, bandH);
    ctx.drawImage(vistaImg, 0, 0, srcW, srcH, rearLeftStartX, bandTop, panelW, bandH);

    // 2b. Forward panoramic panel (centered at 0.5w) masked with a smooth continuous raised-cosine alpha feather
    //     on an offscreen canvas and composited ONCE over the opaque rear panel (`alpha_fwd * C_fwd + (1 - alpha_fwd) * C_rear`)
    const scratch = document.createElement('canvas');
    scratch.width = panelW;
    scratch.height = bandH;
    const sCtx = scratch.getContext('2d');
    if (sCtx) {
      sCtx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in sCtx) {
        sCtx.imageSmoothingQuality = 'high';
      }
      sCtx.drawImage(vistaImg, 0, 0, srcW, srcH, 0, 0, panelW, bandH);

      const maskGrad = sCtx.createLinearGradient(0, 0, panelW, 0);
      const fadeSteps = 16;
      for (let i = 0; i <= fadeSteps; i++) {
        const t = i / fadeSteps;
        const alpha = 0.5 - 0.5 * Math.cos(t * Math.PI);
        maskGrad.addColorStop(t * fadeFrac, `rgba(255,255,255,${alpha.toFixed(4)})`);
      }
      for (let i = 0; i <= fadeSteps; i++) {
        const t = i / fadeSteps;
        const alpha = 0.5 + 0.5 * Math.cos(t * Math.PI);
        maskGrad.addColorStop(1 - fadeFrac + t * fadeFrac, `rgba(255,255,255,${alpha.toFixed(4)})`);
      }
      sCtx.globalCompositeOperation = 'destination-in';
      sCtx.fillStyle = maskGrad;
      sCtx.fillRect(0, 0, panelW, bandH);

      const fwdStartX = Math.round(w * 0.5 - panelW * 0.5);
      ctx.globalAlpha = 1;
      ctx.drawImage(scratch, fwdStartX, bandTop);
    }
    ctx.globalAlpha = 1;
  }

  // 3. Soft, short upper-sky transition feather:
  //    For Biology, blend into warm sunlit ivory-celadon daylight strictly inside the high zenith oculus (`y = 0 .. 0.10h`),
  //    keeping 100% of the waterfalls, cliffs, and mid-dome completely crystal-clear and free of green haze!
  if (subjectId === 'biology') {
    const bioFeatherEnd = Math.round(h * 0.105);
    const bioSeamGrad = ctx.createLinearGradient(0, 0, 0, bioFeatherEnd);
    bioSeamGrad.addColorStop(0.0, '#D4E9DC');
    bioSeamGrad.addColorStop(0.38, 'rgba(222, 240, 228, 0.88)');
    bioSeamGrad.addColorStop(0.72, 'rgba(238, 246, 232, 0.34)');
    bioSeamGrad.addColorStop(1.0, 'rgba(238, 246, 232, 0)');
    ctx.fillStyle = bioSeamGrad;
    ctx.fillRect(0, 0, w, bioFeatherEnd);
  } else {
    const skyR = Math.round(cSky.r * 255);
    const skyG = Math.round(cSky.g * 255);
    const skyB = Math.round(cSky.b * 255);
    const featherEnd = Math.round(h * 0.19);
    const bandStop = Math.min(0.42, (bandTop + 2) / featherEnd);
    const upperSeamGrad = ctx.createLinearGradient(0, 0, 0, featherEnd);
    upperSeamGrad.addColorStop(0.0, `#${richZenith.getHexString()}`);
    upperSeamGrad.addColorStop(bandStop, `rgba(${skyR}, ${skyG}, ${skyB}, 0.94)`);
    upperSeamGrad.addColorStop(
      bandStop + (1 - bandStop) * 0.48,
      `rgba(${skyR}, ${skyG}, ${skyB}, 0.38)`
    );
    upperSeamGrad.addColorStop(1.0, `rgba(${skyR}, ${skyG}, ${skyB}, 0)`);
    ctx.fillStyle = upperSeamGrad;
    ctx.fillRect(0, 0, w, featherEnd);
  }

  // Smooth lower-skirt blend below the `39.5m` stone floor (`y >= 0.61h` is strictly below the horizon floor)
  const lowerSeamGrad = ctx.createLinearGradient(0, Math.round(h * 0.61), 0, Math.round(h * 0.77));
  lowerSeamGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
  lowerSeamGrad.addColorStop(1.0, `#${cFog.getHexString()}`);
  ctx.fillStyle = lowerSeamGrad;
  ctx.fillRect(0, Math.round(h * 0.61), w, Math.round(h * 0.39));

  // 4. Domain-Specific Full-Zenith Ceiling & Upper-Hemisphere Masterwork
  const rand = createSeededRng(731941 + subjectId.charCodeAt(0) * 317 + subjectId.length * 113);
  const ar = Math.round(cAccent.r * 255);
  const ag = Math.round(cAccent.g * 255);
  const ab = Math.round(cAccent.b * 255);
  const sr = Math.round(cSecondary.r * 255);
  const sg = Math.round(cSecondary.g * 255);
  const sb = Math.round(cSecondary.b * 255);

  // Fast pole-safe horizontal wrapping cloud painter (uses `fillRect` at fixed `64px` local gradient scale — zero path arc tessellation!)
  const drawWrappedPolarCloud = (
    cx: number,
    cy: number,
    baseRadiusPx: number,
    rCol: number,
    gCol: number,
    bCol: number,
    alpha: number,
    aspect = 1.2
  ) => {
    const poleSafe = Math.min(1, Math.max(0, (cy - h * 0.032) / (h * 0.058)));
    const effAlpha = alpha * poleSafe;
    if (effAlpha <= 0.004) return;

    const sinPolar = Math.max(0.2, Math.sin((Math.max(2, cy) / h) * Math.PI));
    const ry = Math.max(2, baseRadiusPx);
    const rx = Math.min(w * 0.46, (ry * aspect) / sinPolar);
    for (const shiftX of [-w, 0, w]) {
      const px = cx + shiftX;
      if (px + rx < 0 || px - rx > w) continue;
      ctx.save();
      ctx.translate(px, cy);
      ctx.scale(rx / 64, ry / 64);
      const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 64);
      g.addColorStop(0.0, `rgba(${rCol}, ${gCol}, ${bCol}, ${effAlpha.toFixed(3)})`);
      g.addColorStop(0.5, `rgba(${rCol}, ${gCol}, ${bCol}, ${(effAlpha * 0.46).toFixed(3)})`);
      g.addColorStop(1.0, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-64, -64, 128, 128);
      ctx.restore();
    }
  };

  // Horizontally-uniform zenith cap glow — 100% seamless across `u = 0/1` at the pole!
  const crownHeight = subjectId === 'biology' ? Math.round(h * 0.12) : Math.round(h * 0.22);
  const zenithCrown = ctx.createLinearGradient(0, 0, 0, crownHeight);
  if (subjectId === 'biology') {
    // Warm sunlit golden-ivory & sky-celadon daylight inside the zenith oculus (zero murky green haze!)
    zenithCrown.addColorStop(0.0, 'rgba(254, 249, 224, 0.58)');
    zenithCrown.addColorStop(0.55, 'rgba(214, 241, 228, 0.26)');
    zenithCrown.addColorStop(1.0, 'rgba(214, 241, 228, 0)');
  } else if (subjectId === 'chemistry') {
    zenithCrown.addColorStop(0.0, 'rgba(45, 212, 191, 0.36)');
    zenithCrown.addColorStop(0.52, 'rgba(15, 118, 110, 0.24)');
    zenithCrown.addColorStop(1.0, 'rgba(7, 30, 38, 0)');
  } else if (subjectId === 'ee') {
    zenithCrown.addColorStop(0.0, 'rgba(76, 58, 156, 0.44)');
    zenithCrown.addColorStop(0.52, 'rgba(55, 48, 128, 0.28)');
    zenithCrown.addColorStop(1.0, 'rgba(19, 16, 46, 0)');
  } else if (subjectId === 'physics') {
    zenithCrown.addColorStop(0.0, 'rgba(168, 118, 224, 0.42)');
    zenithCrown.addColorStop(0.52, 'rgba(124, 58, 196, 0.26)');
    zenithCrown.addColorStop(1.0, 'rgba(18, 13, 40, 0)');
  } else if (subjectId === 'bighistory') {
    zenithCrown.addColorStop(0.0, 'rgba(192, 132, 252, 0.36)');
    zenithCrown.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
    zenithCrown.addColorStop(1.0, 'rgba(26, 16, 38, 0)');
  } else if (subjectId === 'ce') {
    zenithCrown.addColorStop(0.0, 'rgba(56, 189, 248, 0.28)');
    zenithCrown.addColorStop(0.55, 'rgba(245, 158, 11, 0.18)');
    zenithCrown.addColorStop(1.0, 'rgba(23, 19, 13, 0)');
  } else {
    // cs & math
    zenithCrown.addColorStop(0.0, 'rgba(96, 165, 250, 0.36)');
    zenithCrown.addColorStop(0.55, 'rgba(37, 99, 235, 0.22)');
    zenithCrown.addColorStop(1.0, 'rgba(7, 24, 48, 0)');
  }
  ctx.fillStyle = zenithCrown;
  ctx.fillRect(0, 0, w, crownHeight);

  if (subjectId === 'biology') {
    // Pure Warm Golden Daylight Sunbeams & High-Altitude Sun-Mist strictly near the zenith oculus (`y = 0.02h .. 0.17h`)
    // — ZERO green cloud/haze bands over the waterfalls or lower/mid dome!
    for (let beam = 0; beam < 10; beam++) {
      const bx = (beam / 10) * w + (rand() - 0.5) * (w / 16);
      const bw = w * (0.032 + rand() * 0.03);
      const bg = ctx.createLinearGradient(0, h * 0.015, 0, h * 0.17);
      bg.addColorStop(0.0, 'rgba(255, 251, 230, 0)');
      bg.addColorStop(0.3, 'rgba(255, 248, 214, 0.22)');
      bg.addColorStop(1.0, 'rgba(255, 248, 214, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(bx - bw * 0.5, h * 0.015, bw, h * 0.155);
    }
    for (let c = 0; c < 18; c++) {
      const cy = h * (0.04 + rand() * 0.075);
      const cx = rand() * w;
      const ry = h * (0.022 + rand() * 0.028);
      drawWrappedPolarCloud(cx, cy, ry, 248, 246, 228, 0.22, 1.5);
    }
  } else if (subjectId === 'chemistry') {
    // Deep Bioluminescent Emerald, Aquamarine & Amethyst Crystalline Cavern Caustic Mist
    for (let i = 0; i < 46; i++) {
      const cy = h * (0.04 + rand() * 0.30);
      const cx = rand() * w;
      const ry = h * (0.038 + rand() * 0.068);
      const isAmethyst = i % 5 === 0;
      const isGoldVein = i % 8 === 0;
      const isDeepRib = i % 3 === 1;
      drawWrappedPolarCloud(
        cx,
        cy,
        ry,
        isGoldVein ? 251 : isAmethyst ? 139 : isDeepRib ? 11 : 45,
        isGoldVein ? 191 : isAmethyst ? 92 : isDeepRib ? 56 : 212,
        isGoldVein ? 36 : isAmethyst ? 246 : isDeepRib ? 66 : 191,
        isDeepRib ? 0.36 : 0.20 + rand() * 0.14,
        1.35
      );
    }
  } else if (subjectId === 'ee') {
    // Volumetric Stratospheric Bruised-Violet/Indigo Storm-Anvil Clouds + Multi-Branch Fractal Lightning
    for (let i = 0; i < 44; i++) {
      const cy = h * (0.04 + rand() * 0.32);
      const cx = rand() * w;
      const ry = h * (0.044 + rand() * 0.072);
      const isLitHeart = i % 5 === 0;
      const isDarkAnvil = i % 3 === 1;
      drawWrappedPolarCloud(
        cx,
        cy,
        ry,
        isLitHeart ? 167 : isDarkAnvil ? 18 : 88,
        isLitHeart ? 139 : isDarkAnvil ? 14 : 62,
        isLitHeart ? 250 : isDarkAnvil ? 48 : 186,
        isLitHeart ? 0.30 : isDarkAnvil ? 0.46 : 0.28,
        1.45
      );
    }

    // 12 Multi-Generation Fractal Lightning Discharges projected cleanly on sky tangent planes
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let b = 0; b < 12; b++) {
      const centerTheta = 0.22 + rand() * 0.52;
      const centerPhi = (b / 12) * Math.PI * 2 + (rand() - 0.5) * 0.32;
      const spanX = (rand() - 0.5) * 0.22;
      const spanY = 0.17 + rand() * 0.15;

      const originUv = projectSkyTangentOffsetToEquirectUv(centerTheta, centerPhi, 0, -spanY * 0.4);
      drawWrappedPolarCloud(
        originUv.u * w,
        originUv.v * h,
        h * 0.046,
        196,
        181,
        253,
        0.34,
        1.2
      );

      const segments = generateFractalLightningBolt(
        8100 + b * 491,
        -spanX * 0.4,
        -spanY * 0.5,
        spanX * 0.6,
        spanY * 0.5,
        4
      );

      const passes = [
        { widthMul: 5.0, col: 'rgba(167, 139, 250, 0.22)' },
        { widthMul: 2.3, col: 'rgba(147, 197, 253, 0.52)' },
        { widthMul: 0.95, col: 'rgba(248, 250, 252, 0.94)' },
      ];
      for (const pass of passes) {
        for (const seg of segments) {
          const p0 = projectSkyTangentOffsetToEquirectUv(centerTheta, centerPhi, seg.x0, seg.y0);
          const p1 = projectSkyTangentOffsetToEquirectUv(centerTheta, centerPhi, seg.x1, seg.y1);
          if (
            Math.abs(p0.u - p1.u) > 0.35 ||
            p0.v < 0.035 ||
            p1.v < 0.035
          ) {
            continue;
          }
          const genScale = seg.generation === 0 ? 1.0 : seg.generation === 1 ? 0.62 : 0.38;
          ctx.strokeStyle = pass.col;
          ctx.lineWidth = Math.max(0.75, (w / 2048) * pass.widthMul * genScale);
          ctx.beginPath();
          ctx.moveTo(p0.u * w, p0.v * h);
          ctx.lineTo(p1.u * w, p1.v * h);
          ctx.stroke();
        }
      }
    }
  } else {
    // `physics`, `bighistory`, `cs`, `math`, `ce`:
    // Rich Luminous Overhead Milky Way Galactic Core & Nebula Dust Stream sweeping seamlessly from
    // the horizon vista all the way across the upper dome!
    const isGalacticWarm = subjectId === 'physics' || subjectId === 'bighistory';
    const bandTilt = subjectId === 'physics' ? 0.36 : subjectId === 'cs' ? 0.32 : 0.38;
    const cloudCount = isGalacticWarm ? 78 : 56;

    for (let n = 0; n < cloudCount; n++) {
      const along = (n / cloudCount) * Math.PI * 2;
      const gx = Math.cos(along);
      const gy = Math.abs(Math.cos(along * 0.5)) * 0.84 + 0.14;
      const gz = Math.sin(along) * Math.cos(bandTilt);
      const len = Math.hypot(gx, gy, gz);
      const theta = Math.acos(Math.min(1, gy / len));
      const phi = Math.atan2(gz / len, gx / len);

      const jitterT = Math.max(0.04, theta + (rand() - 0.5) * 0.28);
      const jitterP = phi + (rand() - 0.5) * 0.42;
      const cy = (jitterT / Math.PI) * h;
      const cx = (((jitterP / (Math.PI * 2)) + 1) % 1) * w;
      const ry = h * (0.038 + rand() * 0.072);

      let rCol: number;
      let gCol: number;
      let bCol: number;
      let alpha: number;
      if (isGalacticWarm) {
        // Match the warm rose-gold, violet-magenta & starlight-cream hues of the lower Milky Way panorama!
        const pick = n % 4;
        rCol = pick === 0 ? 192 : pick === 1 ? 244 : pick === 2 ? 139 : 248;
        gCol = pick === 0 ? 132 : pick === 1 ? 178 : pick === 2 ? 92 : 236;
        bCol = pick === 0 ? 252 : pick === 1 ? 142 : pick === 2 ? 246 : 228;
        alpha = 0.16 + rand() * 0.15;
      } else {
        const pick = n % 3;
        rCol = pick === 0 ? ar : pick === 1 ? sr : 191;
        gCol = pick === 0 ? ag : pick === 1 ? sg : 219;
        bCol = pick === 0 ? ab : pick === 1 ? sb : 254;
        alpha = 0.13 + rand() * 0.13;
      }
      drawWrappedPolarCloud(cx, cy, ry, rCol, gCol, bCol, alpha, 1.45);
    }

    // Dense Milky Way star-dust micro-cluster concentration along the overhead galactic arc
    const galacticDustStars = isGalacticWarm ? 1100 : 520;
    for (let gs = 0; gs < galacticDustStars; gs++) {
      const along = rand() * Math.PI * 2;
      const gx = Math.cos(along);
      const gy = Math.abs(Math.cos(along * 0.5)) * 0.84 + 0.14;
      const gz = Math.sin(along) * Math.cos(bandTilt);
      const len = Math.hypot(gx, gy, gz);
      const theta = Math.max(0.035, Math.acos(Math.min(1, gy / len)) + (rand() - 0.5) * 0.24);
      const phi = Math.atan2(gz / len, gx / len) + (rand() - 0.5) * 0.36;

      const sy = (theta / Math.PI) * h;
      if (sy > h * 0.38) continue;
      const sx = (((phi / (Math.PI * 2)) + 1) % 1) * w;
      const sinTheta = Math.max(0.09, Math.sin(theta));
      const srPx = Math.max(0.65, (w / 4096) * (0.7 + rand() * 1.35));
      const rxPx = Math.min(w * 0.035, srPx / sinTheta);
      const a = 0.38 + rand() * 0.54;
      ctx.fillStyle =
        gs % 3 === 0
          ? `rgba(254, 235, 200, ${a.toFixed(3)})`
          : gs % 4 === 0
            ? `rgba(216, 180, 254, ${a.toFixed(3)})`
            : `rgba(248, 250, 252, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rxPx, srPx, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // For CS & Math: delicate tangent-projected astronomical constellations in the upper sky (zero 2D grid lines!)
    if (subjectId === 'cs' || subjectId === 'math') {
      for (let cluster = 0; cluster < 9; cluster++) {
        const cTheta = 0.18 + (cluster % 3) * 0.19 + rand() * 0.07;
        const cPhi = (cluster / 9) * Math.PI * 2 + rand() * 0.25;
        const pts: Array<{ u: number; v: number }> = [];
        for (let k = 0; k < 6; k++) {
          const ox = (rand() - 0.5) * 0.20;
          const oy = (rand() - 0.5) * 0.16;
          const uv = projectSkyTangentOffsetToEquirectUv(cTheta, cPhi, ox, oy);
          pts.push({ u: uv.u, v: uv.v });
        }
        ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.22)`;
        ctx.lineWidth = Math.max(0.8, w / 2400);
        for (let k = 0; k < pts.length - 1; k++) {
          if (Math.abs(pts[k].u - pts[k + 1].u) > 0.3 || pts[k].v < 0.04 || pts[k + 1].v < 0.04) {
            continue;
          }
          ctx.beginPath();
          ctx.moveTo(pts[k].u * w, pts[k].v * h);
          ctx.lineTo(pts[k + 1].u * w, pts[k + 1].v * h);
          ctx.stroke();
        }
      }
    }
  }

  // 5. Full-Zenith Multi-Magnitude Celestial Starfield / Bioluminescent Spores (`cosTheta` up to `0.996`)
  const starTotal =
    subjectId === 'biology' ? 320 : subjectId === 'chemistry' ? 520 : 1550;
  for (let s = 0; s < starTotal; s++) {
    const cosTheta = 0.12 + rand() * 0.876;
    const theta = Math.acos(cosTheta);
    const sy = (theta / Math.PI) * h;
    const sinTheta = Math.max(0.09, Math.sin(theta));
    const sx = rand() * w;
    const isBeacon = s < 36 && subjectId !== 'biology';
    const srPx = Math.max(
      0.7,
      (w / 4096) * (isBeacon ? 2.4 + rand() * 1.4 : 0.85 + rand() * 1.45)
    );
    const rxPx = Math.min(w * 0.035, srPx / sinTheta);
    const horizonFade = Math.min(1, Math.max(0, (0.45 * h - sy) / (0.14 * h)));
    const alpha = (isBeacon ? 0.94 : 0.36 + rand() * 0.58) * horizonFade;
    if (alpha <= 0.02) continue;

    if (isBeacon) {
      drawWrappedPolarCloud(sx, sy, srPx * 4.5, ar, ag, ab, alpha * 0.36, 1.0);
    }

    ctx.fillStyle =
      s % 4 === 0
        ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
        : s % 5 === 0
          ? `rgba(${ar}, ${ag}, ${ab}, ${alpha.toFixed(3)})`
          : `rgba(248, 250, 252, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rxPx, srPx, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function createRadialContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(4, 8, 16, 0.62)');
  g.addColorStop(0.55, 'rgba(4, 8, 16, 0.26)');
  g.addColorStop(1, 'rgba(4, 8, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates high-resolution (`512x512`) procedural albedo + emissive detail `CanvasTexture`s
 * for intricate architectural/scientific surfaces (CE silicon IC lithography wafer, CS sapphire
 * binary/DAG matrix, Big History carved star-glyph obelisk, EE wound copper secondary resonator).
 */
function createSubjectDetailTextureSet(
  subjectId: SubjectId,
  maxAnisotropy: number
): {
  albedo: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture | null;
} {
  const size = 512;
  const ac = document.createElement('canvas');
  ac.width = size;
  ac.height = size;
  const aCtx = ac.getContext('2d')!;

  const ec = document.createElement('canvas');
  ec.width = size;
  ec.height = size;
  const eCtx = ec.getContext('2d')!;
  let hasEmissive = false;

  const rand = createSeededRng(10923 + subjectId.charCodeAt(0) * 71);

  if (subjectId === 'ce') {
    hasEmissive = true;
    // Obsidian-graphite silicon die substrate with fine gold lithography bus traces, cache SRAM arrays & logic pads
    aCtx.fillStyle = '#14171F';
    aCtx.fillRect(0, 0, size, size);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);

    // Micro-grid SRAM cache blocks
    for (let bx = 0; bx < 4; bx++) {
      for (let by = 0; by < 6; by++) {
        const x0 = 28 + bx * 118;
        const y0 = 24 + by * 82;
        aCtx.fillStyle = '#1D2330';
        aCtx.fillRect(x0, y0, 92, 58);
        aCtx.strokeStyle = '#C99A45';
        aCtx.lineWidth = 2;
        aCtx.strokeRect(x0, y0, 92, 58);

        // Internal sub-cell transistor rows
        for (let r = 1; r <= 5; r++) {
          const ry = y0 + r * 9.5;
          aCtx.strokeStyle = r % 2 === 0 ? '#E8BF70' : '#38BDF8';
          aCtx.lineWidth = 1.2;
          aCtx.beginPath();
          aCtx.moveTo(x0 + 8, ry);
          aCtx.lineTo(x0 + 84, ry);
          aCtx.stroke();

          eCtx.strokeStyle = r % 3 === 0 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(245, 158, 11, 0.72)';
          eCtx.lineWidth = 1.4;
          eCtx.beginPath();
          eCtx.moveTo(x0 + 10, ry);
          eCtx.lineTo(x0 + 82, ry);
          eCtx.stroke();
        }
      }
    }

    // Vertical & 45-degree routed gold highway data buses + glowing solder via pins
    for (let lane = 0; lane < 16; lane++) {
      const lx = 16 + lane * 31;
      const isCyan = lane % 5 === 0;
      aCtx.strokeStyle = isCyan ? '#38BDF8' : '#F3C979';
      aCtx.lineWidth = lane % 4 === 0 ? 3.2 : 1.6;
      aCtx.beginPath();
      aCtx.moveTo(lx, 0);
      aCtx.lineTo(lx, size);
      aCtx.stroke();

      eCtx.strokeStyle = isCyan ? 'rgba(56, 189, 248, 0.85)' : 'rgba(245, 158, 11, 0.85)';
      eCtx.lineWidth = lane % 4 === 0 ? 2.6 : 1.2;
      eCtx.beginPath();
      eCtx.moveTo(lx, 0);
      eCtx.lineTo(lx, size);
      eCtx.stroke();

      for (let v = 0; v < 7; v++) {
        const vy = ((v * 73 + lane * 29) % (size - 24)) + 12;
        aCtx.fillStyle = '#FEF08A';
        aCtx.beginPath();
        aCtx.arc(lx, vy, 3.2, 0, Math.PI * 2);
        aCtx.fill();

        eCtx.fillStyle = isCyan ? '#7DD3FC' : '#FDE68A';
        eCtx.beginPath();
        eCtx.arc(lx, vy, 3.0, 0, Math.PI * 2);
        eCtx.fill();
      }
    }
  } else if (subjectId === 'cs') {
    hasEmissive = true;
    // Deep sapphire crystal matrix with engraved brass framing & glowing cyan algorithmic graph circuits
    const bg = aCtx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#082042');
    bg.addColorStop(0.5, '#0B2E5E');
    bg.addColorStop(1, '#061836');
    aCtx.fillStyle = bg;
    aCtx.fillRect(0, 0, size, size);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);

    // 6 vertical faceted panel bays with brushed-gold architectural dividers
    const cols = 6;
    const colW = size / cols;
    for (let c = 0; c < cols; c++) {
      const x0 = c * colW;
      aCtx.strokeStyle = '#E8BF70';
      aCtx.lineWidth = 3;
      aCtx.beginPath();
      aCtx.moveTo(x0, 0);
      aCtx.lineTo(x0, size);
      aCtx.stroke();

      // Binary search tree / directed graph trace inside each sapphire facet
      const cx = x0 + colW * 0.5;
      for (let tier = 0; tier < 7; tier++) {
        const ty = 36 + tier * 68;
        const leftX = cx - colW * 0.24;
        const rightX = cx + colW * 0.24;

        aCtx.strokeStyle = '#38BDF8';
        aCtx.lineWidth = 2;
        aCtx.beginPath();
        aCtx.moveTo(cx, ty);
        aCtx.lineTo(leftX, ty + 32);
        aCtx.moveTo(cx, ty);
        aCtx.lineTo(rightX, ty + 32);
        aCtx.stroke();

        eCtx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        eCtx.lineWidth = 2;
        eCtx.beginPath();
        eCtx.moveTo(cx, ty);
        eCtx.lineTo(leftX, ty + 32);
        eCtx.moveTo(cx, ty);
        eCtx.lineTo(rightX, ty + 32);
        eCtx.stroke();

        for (const [nx, ny, gold] of [
          [cx, ty, tier % 2 === 0],
          [leftX, ty + 32, false],
          [rightX, ty + 32, tier % 3 === 0],
        ] as const) {
          aCtx.fillStyle = gold ? '#FDE68A' : '#BAE6FD';
          aCtx.beginPath();
          aCtx.arc(nx, ny, 4.2, 0, Math.PI * 2);
          aCtx.fill();

          eCtx.fillStyle = gold ? '#F59E0B' : '#38BDF8';
          eCtx.beginPath();
          eCtx.arc(nx, ny, 4.0, 0, Math.PI * 2);
          eCtx.fill();
        }
      }
    }
  } else if (subjectId === 'ee') {
    // Precision helically-wound enameled copper secondary resonator coil texture
    aCtx.fillStyle = '#8C411E';
    aCtx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      const sheen = 0.5 + 0.5 * Math.sin((y / 4) * Math.PI);
      const r = Math.round(165 + sheen * 78);
      const g = Math.round(84 + sheen * 64);
      const b = Math.round(38 + sheen * 36);
      aCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      aCtx.fillRect(0, y, size, 3);
    }
    // Brass tap-collar bands
    for (const bandY of [84, 254, 424]) {
      aCtx.fillStyle = '#E8BF70';
      aCtx.fillRect(0, bandY - 8, size, 16);
    }
  } else {
    // Carved Cotswold limestone & gilded celestial inscription relief (`bighistory`, `physics`, `math`, `biology`, `chemistry`)
    hasEmissive = true;
    aCtx.fillStyle = '#C6B89E';
    aCtx.fillRect(0, 0, size, size);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);

    // Ashlar masonry courses + inlaid gold astronomical medallions
    for (let row = 0; row < 8; row++) {
      const y0 = row * 64;
      aCtx.strokeStyle = 'rgba(72, 58, 40, 0.45)';
      aCtx.lineWidth = 2;
      aCtx.strokeRect(2, y0 + 2, size - 4, 60);

      if (row % 2 === 1) {
        for (let m = 0; m < 4; m++) {
          const mx = 64 + m * 128;
          const my = y0 + 32;
          aCtx.strokeStyle = '#D9A84E';
          aCtx.lineWidth = 2.4;
          aCtx.beginPath();
          aCtx.arc(mx, my, 18, 0, Math.PI * 2);
          aCtx.stroke();

          eCtx.strokeStyle = 'rgba(245, 158, 11, 0.42)';
          eCtx.lineWidth = 2.0;
          eCtx.beginPath();
          eCtx.arc(mx, my, 18, 0, Math.PI * 2);
          eCtx.stroke();
          if ((row + m) % 2 === 0) {
            const dotCol =
              subjectId === 'biology'
                ? '#34D399'
                : subjectId === 'chemistry'
                  ? '#2DD4BF'
                  : subjectId === 'physics'
                    ? '#A78BFA'
                    : '#38BDF8';
            aCtx.fillStyle = dotCol;
            eCtx.fillStyle = dotCol;
            aCtx.beginPath();
            aCtx.arc(mx, my, 4.5, 0, Math.PI * 2);
            aCtx.fill();
            eCtx.beginPath();
            eCtx.arc(mx, my, 4.5, 0, Math.PI * 2);
            eCtx.fill();
          }
        }
      }
    }
    void rand;
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  let emissive: THREE.CanvasTexture | null = null;
  if (hasEmissive) {
    emissive = new THREE.CanvasTexture(ec);
    emissive.colorSpace = THREE.SRGBColorSpace;
    emissive.wrapS = THREE.RepeatWrapping;
    emissive.wrapT = THREE.RepeatWrapping;
    emissive.anisotropy = maxAnisotropy;
  }

  return { albedo, emissive };
}

export interface CathedralVaultMaterialOverrides {
  ashlarMat?: THREE.Material;
  trimStoneMat?: THREE.Material;
  foliateCapMat?: THREE.Material;
  finialMat?: THREE.Material;
  vaultRibStoneMat?: THREE.Material;
  darkBronzeMat?: THREE.Material;
}

/**
 * Builds the True 3D Architectural Observatory Ribbed Dome Vault, Celestial Astrolabe Oculus Crown,
 * and Circular Stone Arena Parapet Balustrade & Beacon Colonnade.
 *
 * Completely eliminates any "empty ceiling" or abrupt floor-edge cutoff, giving dramatic 3D parallax
 * when tilting the camera upward while keeping ~82% of the upper sky open to view the rich zenith world!
 */
export function buildSubjectObservatoryVaultAndParapet3D(options: {
  subjectId: SubjectId;
  palette: SubjectDomePaletteSpec;
  disposables: DisposableTracker;
  stoneAlbedoMap: THREE.Texture;
  stoneBumpMap: THREE.Texture | null;
  isSoftwareGl: boolean;
  cathedralMaterials?: CathedralVaultMaterialOverrides;
}): THREE.Group {
  const {
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap,
    stoneBumpMap,
    isSoftwareGl,
    cathedralMaterials,
  } = options;
  void subjectId;
  const root = new THREE.Group();

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.mats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.texs.push(t);
    return t;
  };

  // Shared PBR architectural materials — prefer the authentic Great Hall Cotswold limestone
  // suite (`hall_gothic_ashlar_stone`, `gothic_fluted_capital_stone`, carved finial stone) when provided!
  const carvedLimestoneMat: THREE.Material =
    cathedralMaterials?.ashlarMat ??
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe2d6c1,
        map: stoneAlbedoMap,
        bumpMap: stoneBumpMap,
        bumpScale: 0.026,
        roughness: 0.62,
        metalness: 0.08,
        emissive: new THREE.Color(0x544736),
        emissiveIntensity: 0.36,
      })
    );
  const trimLimestoneMat: THREE.Material =
    cathedralMaterials?.trimStoneMat ?? carvedLimestoneMat;
  const foliateCapitalMat: THREE.Material =
    cathedralMaterials?.foliateCapMat ?? trimLimestoneMat;
  const finialLimestoneMat: THREE.Material =
    cathedralMaterials?.finialMat ?? trimLimestoneMat;
  const upperVaultStoneMat: THREE.Material =
    cathedralMaterials?.vaultRibStoneMat ??
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xeee4d2,
        map: stoneAlbedoMap,
        roughness: 0.56,
        metalness: 0.08,
        emissive: new THREE.Color(0x8a7a62),
        emissiveIntensity: 0.56,
        fog: false,
      })
    );
  const darkBronzeVaultMat: THREE.Material =
    cathedralMaterials?.darkBronzeMat ??
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x352f28,
        roughness: 0.42,
        metalness: 0.82,
        emissive: new THREE.Color(0x1f1912),
        emissiveIntensity: 0.28,
        fog: false,
      })
    );
  const gildedBrassVaultMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4d284,
      roughness: 0.24,
      metalness: 0.86,
      emissive: new THREE.Color(0xc28628),
      emissiveIntensity: 0.48,
      fog: false,
    })
  );
  const accentCelestialMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.accentHex,
      roughness: 0.18,
      metalness: 0.24,
      emissive: new THREE.Color(palette.accentHex),
      emissiveIntensity: 0.78,
      fog: false,
    })
  );
  const secondaryCelestialMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.secondaryHex,
      roughness: 0.2,
      metalness: 0.26,
      emissive: new THREE.Color(palette.secondaryHex),
      emissiveIntensity: 0.68,
      fog: false,
    })
  );
  const warmBeaconMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.16,
      metalness: 0.12,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.9,
    })
  );

  // ============================================================================
  // A. CIRCULAR ARENA PARAPET CURB & 32 CARVED BALUSTRADE BOLLARDS (`r = 35.8..36.6m`)
  //    Replaces the old PS1-style low-poly `DodecahedronGeometry(1.6, 0)` lumps!
  // ============================================================================
  const curbLowerRing = new THREE.Mesh(
    trackGeo(applyMetricCylinderUvs(new THREE.CylinderGeometry(36.6, 37.3, 0.38, 72, 1, true))),
    carvedLimestoneMat
  );
  curbLowerRing.position.y = 0.19;
  root.add(curbLowerRing);

  const curbCopingTorus = new THREE.Mesh(
    trackGeo(applyMetricTubeUvs(new THREE.TorusGeometry(36.35, 0.34, 10, 84), 2 * Math.PI * 36.35, 0.34)),
    trimLimestoneMat
  );
  curbCopingTorus.rotation.x = Math.PI * 0.5;
  curbCopingTorus.position.y = 0.42;
  root.add(curbCopingTorus);

  const curbBrassTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(36.02, 0.065, 8, 84)),
    gildedBrassVaultMat
  );
  curbBrassTrim.rotation.x = Math.PI * 0.5;
  curbBrassTrim.position.y = 0.54;
  root.add(curbBrassTrim);

  // 32 Instanced Carved Classical Observatory Balustrade Bollards around `r = 36.15m`
  const bollardProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.44, 0.22),
    new THREE.Vector2(0.31, 0.34),
    new THREE.Vector2(0.26, 0.92),
    new THREE.Vector2(0.38, 1.08),
    new THREE.Vector2(0.36, 1.24),
    new THREE.Vector2(0.0, 1.24),
  ];
  const bollardGeo = trackGeo(new THREE.LatheGeometry(bollardProfile, 14));
  const bollardUv = bollardGeo.attributes.uv;
  if (bollardUv) {
    for (let i = 0; i < bollardUv.count; i++) {
      bollardUv.setXY(i, bollardUv.getX(i) * 0.65, bollardUv.getY(i) * 0.45);
    }
    bollardUv.needsUpdate = true;
  }
  const bollardCount = 32;
  const bollardInst = new THREE.InstancedMesh(bollardGeo, trimLimestoneMat, bollardCount);

  // 16 Anchored Antique-Brass Observatory Post Lanterns seated squarely on alternating bollard caps (`y = 1.56m`, ZERO floating gap!)
  const lanternParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const lanternBaseCup = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.02),
      new THREE.Vector2(0.26, -0.02),
      new THREE.Vector2(0.24, 0.05),
      new THREE.Vector2(0.14, 0.11),
      new THREE.Vector2(0.16, 0.17),
      new THREE.Vector2(0.23, 0.22),
      new THREE.Vector2(0.18, 0.24),
      new THREE.Vector2(0.0, 0.24),
    ],
    12
  );
  lanternParts.push({ geo: lanternBaseCup, matrix: new THREE.Matrix4() });

  const lanternHood = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.21, 0.56),
      new THREE.Vector2(0.26, 0.59),
      new THREE.Vector2(0.22, 0.66),
      new THREE.Vector2(0.11, 0.74),
      new THREE.Vector2(0.045, 0.78),
      new THREE.Vector2(0.065, 0.82),
      new THREE.Vector2(0.0, 0.9),
    ],
    8
  );
  lanternParts.push({ geo: lanternHood, matrix: new THREE.Matrix4() });

  // 4 slender cast-brass corner mullions framing the amber lantern glass
  for (let m = 0; m < 4; m++) {
    const ma = (m / 4) * Math.PI * 2 + Math.PI * 0.25;
    const barGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.36, 6);
    const barMat = new THREE.Matrix4().makeTranslation(
      Math.cos(ma) * 0.175,
      0.4,
      Math.sin(ma) * 0.175
    );
    lanternParts.push({ geo: barGeo, matrix: barMat });
  }
  const lanternFrameGeo = trackGeo(mergeSimpleStaticGeometries(lanternParts));
  const lanternGlassGeo = trackGeo(new THREE.CylinderGeometry(0.155, 0.125, 0.33, 6));
  lanternGlassGeo.translate(0, 0.4, 0);

  const lanternCount = 16;
  const lanternFrameInst = new THREE.InstancedMesh(
    lanternFrameGeo,
    gildedBrassVaultMat,
    lanternCount
  );
  const lanternGlassInst = new THREE.InstancedMesh(lanternGlassGeo, warmBeaconMat, lanternCount);

  let lanternIdx = 0;
  for (let i = 0; i < bollardCount; i++) {
    const a = (i / bollardCount) * Math.PI * 2;
    const bx = Math.sin(a) * 36.15;
    const bz = -Math.cos(a) * 36.15;
    _instDummy.position.set(bx, 0.32, bz);
    _instDummy.rotation.set(0, -a, 0);
    _instDummy.scale.setScalar(1);
    _instDummy.updateMatrix();
    bollardInst.setMatrixAt(i, _instDummy.matrix);

    if (i % 2 === 0 && lanternIdx < lanternCount) {
      // Bollard top cap sits at `y = 0.32 + 1.24 = 1.56m`; seating lantern base at `1.56m` embeds `-0.02m` flush!
      _instDummy.position.set(bx, 1.56, bz);
      _instDummy.rotation.set(0, -a, 0);
      _instDummy.updateMatrix();
      lanternFrameInst.setMatrixAt(lanternIdx, _instDummy.matrix);
      lanternGlassInst.setMatrixAt(lanternIdx, _instDummy.matrix);
      lanternIdx++;
    }
  }
  bollardInst.computeBoundingSphere();
  lanternFrameInst.computeBoundingSphere();
  lanternGlassInst.computeBoundingSphere();
  root.add(bollardInst, lanternFrameInst, lanternGlassInst);

  // ============================================================================
  // B. 8 CLUSTERED HIGH-GOTHIC BUTTRESS PIERS, DEEP OPENWORK GOTHIC LATTICE ARCH
  //    RIB TRUSSES, & SOARING POINTED TIERCERON FAN-VAULT CATHEDRAL ARCADE BAYS
  // ============================================================================
  const ribAngles = getObservatoryVaultRibAnglesDeg();

  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(0, 0, OBSERVATORY_VAULT_CENTER_Z_M);
  root.add(vaultGroup);

  // Helper: evaluate outer rib curve + exact perpendicular inward dome normal in local bay YZ plane (`x = 0`)
  const sampleLocalRib = (t: number) => {
    const pt = sampleObservatoryVaultRibPoint(0, t);
    return new THREE.Vector3(0, pt.y, pt.z - OBSERVATORY_VAULT_CENTER_Z_M);
  };
  const sampleLocalRibNormalIn = (t: number) => {
    const pA = sampleLocalRib(Math.max(0, t - 0.01));
    const pB = sampleLocalRib(Math.min(1, t + 0.01));
    const tang = pB.sub(pA).normalize();
    // In YZ plane (`x = 0`), rotating tangent `(0, ty, tz)` (+Y up, +Z inward) by +90° around X gives `(0, -tz, +ty)` -> strictly inward/downward!
    return new THREE.Vector3(0, -tang.z, tang.y).normalize();
  };
  const ribTrussDepthAt = (t: number) => 0.88 + 0.48 * Math.sin(t * Math.PI);

  const ribSampleCount = 28;
  const ribOutPts: THREE.Vector3[] = [];
  const ribInPts: THREE.Vector3[] = [];
  const ribSpinePts: THREE.Vector3[] = [];
  const ribLeftFlankStonePts: THREE.Vector3[] = [];
  const ribRightFlankStonePts: THREE.Vector3[] = [];
  const ribLeftBrassEdgePts: THREE.Vector3[] = [];
  const ribRightBrassEdgePts: THREE.Vector3[] = [];

  for (let s = 0; s <= ribSampleCount; s++) {
    const t = s / ribSampleCount;
    const pOut = sampleLocalRib(t);
    const nIn = sampleLocalRibNormalIn(t);
    const depth = ribTrussDepthAt(t);
    const pMid = pOut.clone().addScaledVector(nIn, depth * 0.44);
    const pIn = pOut.clone().addScaledVector(nIn, depth);
    const pSpine = pIn.clone().addScaledVector(nIn, 0.20);

    ribOutPts.push(pOut);
    ribInPts.push(pIn);
    ribSpinePts.push(pSpine);
    // Wide sculpted Cotswold limestone flanking haunch ribs (`x = ±0.50m`) visible cleanly from below!
    ribLeftFlankStonePts.push(new THREE.Vector3(-0.50, pMid.y, pMid.z));
    ribRightFlankStonePts.push(new THREE.Vector3(0.50, pMid.y, pMid.z));
    ribLeftBrassEdgePts.push(new THREE.Vector3(-0.52, pMid.y + nIn.y * 0.21, pMid.z + nIn.z * 0.21));
    ribRightBrassEdgePts.push(new THREE.Vector3(0.52, pMid.y + nIn.y * 0.21, pMid.z + nIn.z * 0.21));
  }

  const ribTubeSegs = isSoftwareGl ? 24 : 38;
  const outerStoneChordGeo = trackGeo(
    mergeSimpleStaticGeometries([
      {
        geo: applyMetricTubeUvs(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribOutPts), ribTubeSegs, 0.34, 10, false),
          44,
          0.34
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: applyMetricTubeUvs(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(ribLeftFlankStonePts),
            ribTubeSegs,
            0.22,
            8,
            false
          ),
          43,
          0.22
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: applyMetricTubeUvs(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(ribRightFlankStonePts),
            ribTubeSegs,
            0.22,
            8,
            false
          ),
          43,
          0.22
        ),
        matrix: new THREE.Matrix4(),
      },
    ])
  );
  const innerStoneChordGeo = trackGeo(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribInPts), ribTubeSegs, 0.22, 8, false),
      42,
      0.22
    )
  );
  const innerBrassSpineGeo = trackGeo(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribSpinePts), ribTubeSegs, 0.105, 8, false)
  );
  const ribCheekBrassGeo = trackGeo(
    mergeSimpleStaticGeometries([
      {
        geo: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(ribLeftBrassEdgePts),
          ribTubeSegs,
          0.088,
          6,
          false
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(ribRightBrassEdgePts),
          ribTubeSegs,
          0.088,
          6,
          false
        ),
        matrix: new THREE.Matrix4(),
      },
    ])
  );

  // Dual-Plane Openwork Gothic Rib Tracery:
  //   1) Radial profile X-lattice + gilded oculus rings (reads dramatically from side/3-4 angles!)
  //   2) Tangent underside carved-limestone transverse ribs + pierced Gothic soffit rings & bosses
  //      lying FLAT tangent to the dome (`x = -0.50 .. +0.50m`) so looking straight UP reveals rich Gothic lacework!
  const webStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const webBronzeParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const webBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const _xRight = new THREE.Vector3(1, 0, 0);
  const _yUp = new THREE.Vector3(0, 1, 0);
  const _strutDir = new THREE.Vector3();
  const _strutMid = new THREE.Vector3();
  const _strutQuat = new THREE.Quaternion();
  const _strutScale = new THREE.Vector3(1, 1, 1);

  const pushStrut = (
    bucket: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }>,
    pA: THREE.Vector3,
    pB: THREE.Vector3,
    rad: number
  ) => {
    _strutDir.subVectors(pB, pA);
    const len = _strutDir.length();
    if (len < 0.05) return;
    _strutDir.divideScalar(len);
    _strutMid.addVectors(pA, pB).multiplyScalar(0.5);
    _strutQuat.setFromUnitVectors(_yUp, _strutDir);
    const mat = new THREE.Matrix4().compose(_strutMid, _strutQuat, _strutScale);
    bucket.push({ geo: new THREE.CylinderGeometry(rad, rad, len, 6), matrix: mat });
  };

  const latticeBays = isSoftwareGl ? 10 : 14;
  for (let k = 0; k < latticeBays; k++) {
    const t0 = 0.03 + (k / latticeBays) * 0.93;
    const t1 = 0.03 + ((k + 1) / latticeBays) * 0.93;
    const tMid = (t0 + t1) * 0.5;
    const o0 = sampleLocalRib(t0);
    const o1 = sampleLocalRib(t1);
    const n0 = sampleLocalRibNormalIn(t0);
    const n1 = sampleLocalRibNormalIn(t1);
    const nMid = sampleLocalRibNormalIn(tMid);
    const i0 = o0.clone().addScaledVector(n0, ribTrussDepthAt(t0));
    const i1 = o1.clone().addScaledVector(n1, ribTrussDepthAt(t1));

    // A. Radial Profile Openwork Gothic Truss Webbing (`x = 0`)
    pushStrut(webStoneParts, o0, i0, 0.088);
    if (k === latticeBays - 1) pushStrut(webStoneParts, o1, i1, 0.088);
    pushStrut(webBronzeParts, o0, i1, 0.052);
    pushStrut(webBronzeParts, i0, o1, 0.052);

    const bayCenter = o0.clone().add(o1).add(i0).add(i1).multiplyScalar(0.25);
    const bayRad = Math.min(ribTrussDepthAt(tMid) * 0.34, o0.distanceTo(o1) * 0.34);
    const radialRingGeo = new THREE.TorusGeometry(bayRad, 0.054, 6, isSoftwareGl ? 12 : 16);
    radialRingGeo.rotateY(Math.PI * 0.5);
    webBrassParts.push({
      geo: radialRingGeo,
      matrix: new THREE.Matrix4().makeTranslation(bayCenter.x, bayCenter.y, bayCenter.z),
    });

    // B. Tangent Underside Carved-Limestone Transverse Ribs & Pierced Gothic Soffit Medallions!
    //    Faces STRAIGHT DOWNWARD/INWARD (`normal = nMid`) so looking up from the arena floor shows ornate Gothic lacework!
    const m0 = o0.clone().addScaledVector(n0, ribTrussDepthAt(t0) * 0.44);
    const m1 = o1.clone().addScaledVector(n1, ribTrussDepthAt(t1) * 0.44);
    const mCenter = m0.clone().add(m1).multiplyScalar(0.5);
    const tangMid = o1.clone().sub(o0).normalize();
    const tangentBasis = new THREE.Matrix4().makeBasis(_xRight, tangMid, nMid);

    // Transverse carved stone bar spanning left <-> right flank chords at each bay seam
    const transBar = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.11, 0.11, 1.06, 6));
    transBar.rotateZ(Math.PI * 0.5);
    webStoneParts.push({
      geo: transBar,
      matrix: new THREE.Matrix4().makeTranslation(m0.x, m0.y, m0.z),
    });

    // Crossed Gothic soffit tracery bars + pierced gilded quatrefoil ring lying flat in the tangent channel!
    const m0L = new THREE.Vector3(-0.48, m0.y, m0.z);
    const m0R = new THREE.Vector3(0.48, m0.y, m0.z);
    const m1L = new THREE.Vector3(-0.48, m1.y, m1.z);
    const m1R = new THREE.Vector3(0.48, m1.y, m1.z);
    pushStrut(webStoneParts, m0L, m1R, 0.058);
    pushStrut(webStoneParts, m0R, m1L, 0.058);

    const soffitRingMat = new THREE.Matrix4()
      .makeTranslation(mCenter.x, mCenter.y, mCenter.z)
      .multiply(tangentBasis);
    const soffitRingGeo = new THREE.TorusGeometry(0.39, 0.052, 6, isSoftwareGl ? 12 : 16);
    webBrassParts.push({ geo: soffitRingGeo, matrix: soffitRingMat });

    // Sculpted carved-stone & gilded rosette boss centered on the inner soffit keel every other bay!
    if (k % 2 === 1) {
      const keelPos = sampleLocalRib(tMid).addScaledVector(nMid, ribTrussDepthAt(tMid) + 0.12);
      const bossMat = new THREE.Matrix4()
        .makeTranslation(keelPos.x, keelPos.y, keelPos.z)
        .multiply(tangentBasis);
      const bossRingGeo = new THREE.TorusGeometry(0.24, 0.058, 6, 12);
      webBrassParts.push({ geo: bossRingGeo, matrix: bossMat });
    }
  }
  const ribWebStoneGeo = trackGeo(mergeSimpleStaticGeometries(webStoneParts));
  const ribWebBronzeGeo = trackGeo(mergeSimpleStaticGeometries(webBronzeParts));
  const ribWebBrassGeo = trackGeo(mergeSimpleStaticGeometries(webBrassParts));

  // Soaring True Pointed High-Gothic Tierceron Fan-Vault Cathedral Arcade Arches (`t = 0.015 .. 0.422`, ±22.5°)
  // Uses a true Cubic-Bezier Gothic ogive (`P0=(0,0.015) -> P1=(0,0.25) -> P2=(11.5,0.37) -> P3=(22.5,0.422)`):
  // rockets strictly VERTICALLY out of every clustered pier capital and crowns at a crisp ~116° cathedral point!
  const evalTierceronGothicPoint = (side: -1 | 1, u: number): { azDeg: number; tVal: number } => {
    const inv = 1 - u;
    const inv2 = inv * inv;
    const u2 = u * u;
    // Cubic Bezier: P0=(0, 0.015), P1=(0, 0.255), P2=(11.5, 0.372), P3=(22.5, 0.422)
    const azAbs = 3 * inv * u2 * 11.5 + u2 * u * 22.5;
    const tVal =
      inv2 * inv * 0.015 + 3 * inv2 * u * 0.255 + 3 * inv * u2 * 0.372 + u2 * u * 0.422;
    return { azDeg: side * azAbs, tVal };
  };

  const tierceronStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const tierceronBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  for (const side of [-1, 1] as const) {
    const tStonePts: THREE.Vector3[] = [];
    const tInnerStonePts: THREE.Vector3[] = [];
    const tBrassPts: THREE.Vector3[] = [];
    const steps = 20;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const { azDeg, tVal } = evalTierceronGothicPoint(side, u);
      const pt = sampleObservatoryVaultRibPoint(azDeg, tVal);
      const localP = new THREE.Vector3(pt.x, pt.y, pt.z - OBSERVATORY_VAULT_CENTER_Z_M);
      const radialDir = new THREE.Vector3(-localP.x, 0, -localP.z).normalize();
      const stoneP = localP.clone().addScaledVector(radialDir, 0.32);
      const innerP = stoneP.clone().addScaledVector(radialDir, 0.28);
      const brassP = innerP.clone().addScaledVector(radialDir, 0.14).add(new THREE.Vector3(0, -0.08, 0));
      tStonePts.push(stoneP);
      tInnerStonePts.push(innerP);
      tBrassPts.push(brassP);
    }
    tierceronStoneParts.push({
      geo: applyMetricTubeUvs(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tStonePts), isSoftwareGl ? 16 : 26, 0.30, 8, false),
        24,
        0.30
      ),
      matrix: new THREE.Matrix4(),
    });
    tierceronStoneParts.push({
      geo: applyMetricTubeUvs(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(tInnerStonePts),
          isSoftwareGl ? 16 : 26,
          0.17,
          8,
          false
        ),
        24,
        0.17
      ),
      matrix: new THREE.Matrix4(),
    });
    tierceronBrassParts.push({
      geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tBrassPts), isSoftwareGl ? 16 : 26, 0.095, 6, false),
      matrix: new THREE.Matrix4(),
    });

    // Pierced Gothic Spandrel Quatrefoil Medallion PHYSICALLY ANCHORED by carved limestone tracery bars
    // into the main pier rib, lower purlin ring, and curved pointed tierceron arch (ZERO floating rings!)
    const spPt = sampleObservatoryVaultRibPoint(side * 6.4, 0.386);
    const spLocal = new THREE.Vector3(spPt.x, spPt.y, spPt.z - OBSERVATORY_VAULT_CENTER_Z_M);
    const spRadDir = new THREE.Vector3(-spLocal.x, 0, -spLocal.z).normalize();
    const spPos = spLocal.clone().addScaledVector(spRadDir, 0.42);
    const spAzRad = (side * 6.4 * Math.PI) / 180;
    const spFrame = new THREE.Matrix4()
      .makeTranslation(spPos.x, spPos.y, spPos.z)
      .multiply(new THREE.Matrix4().makeRotationY(-spAzRad))
      .multiply(new THREE.Matrix4().makeRotationX(0.48));

    const spRingR = 1.06;
    tierceronStoneParts.push({
      geo: applyMetricTubeUvs(new THREE.TorusGeometry(spRingR, 0.145, 8, 20), 6.7, 0.145),
      matrix: spFrame,
    });
    tierceronBrassParts.push({
      geo: new THREE.TorusGeometry(spRingR * 0.80, 0.075, 6, 18),
      matrix: spFrame,
    });
    for (let q = 0; q < 4; q++) {
      const qa = (q / 4) * Math.PI * 2 + Math.PI * 0.25;
      const lobeMat = spFrame
        .clone()
        .multiply(
          new THREE.Matrix4().makeTranslation(
            Math.cos(qa) * spRingR * 0.39,
            Math.sin(qa) * spRingR * 0.39,
            0
          )
        );
      tierceronBrassParts.push({
        geo: new THREE.TorusGeometry(spRingR * 0.28, 0.056, 6, 12),
        matrix: lobeMat,
      });
    }

    // 3 carved limestone Gothic tracery struts tying the spandrel ring solidly to all 3 bounding arches!
    const anchorRibPt = sampleLocalRib(0.386).addScaledVector(
      sampleLocalRibNormalIn(0.386),
      ribTrussDepthAt(0.386) * 0.44
    );
    const anchorPurlinRaw = sampleObservatoryVaultRibPoint(side * 6.4, 0.440);
    const anchorPurlinPt = new THREE.Vector3(
      anchorPurlinRaw.x,
      anchorPurlinRaw.y,
      anchorPurlinRaw.z - OBSERVATORY_VAULT_CENTER_Z_M
    ).addScaledVector(spRadDir, 0.42);
    const { azDeg: archAnchorAz, tVal: archAnchorT } = evalTierceronGothicPoint(side, 0.62);
    const anchorArchRaw = sampleObservatoryVaultRibPoint(archAnchorAz, archAnchorT);
    const anchorArchLocal = new THREE.Vector3(
      anchorArchRaw.x,
      anchorArchRaw.y,
      anchorArchRaw.z - OBSERVATORY_VAULT_CENTER_Z_M
    );
    const anchorArchPt = anchorArchLocal
      .clone()
      .addScaledVector(new THREE.Vector3(-anchorArchLocal.x, 0, -anchorArchLocal.z).normalize(), 0.38);

    for (const anchorTarget of [anchorRibPt, anchorPurlinPt, anchorArchPt]) {
      const toTarget = anchorTarget.clone().sub(spPos);
      const dist = toTarget.length();
      if (dist > spRingR + 0.08) {
        const rimStart = spPos.clone().addScaledVector(toTarget.normalize(), spRingR - 0.06);
        pushStrut(tierceronStoneParts, rimStart, anchorTarget, 0.145);
      }
    }
  }
  // Carved Gothic pendant keystone & spandrel filigree rosette at the `+22.5°` bay apex (once per bay = 8 total!)
  const bayApexPt = sampleObservatoryVaultRibPoint(22.5, 0.422);
  const bayApexLocal = new THREE.Vector3(bayApexPt.x, bayApexPt.y, bayApexPt.z - OBSERVATORY_VAULT_CENTER_Z_M);
  const apexInDir = new THREE.Vector3(-bayApexLocal.x, 0, -bayApexLocal.z).normalize();
  const apexKeyPos = bayApexLocal.clone().addScaledVector(apexInDir, 0.46);
  const apexStoneKey = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.50, 0.38, 0.72, 8));
  tierceronStoneParts.push({
    geo: apexStoneKey,
    matrix: new THREE.Matrix4().makeTranslation(apexKeyPos.x, apexKeyPos.y, apexKeyPos.z),
  });
  const apexBrassRosette = new THREE.TorusGeometry(0.58, 0.09, 8, 18);
  apexBrassRosette.rotateX(Math.PI * 0.5);
  tierceronBrassParts.push({
    geo: apexBrassRosette,
    matrix: new THREE.Matrix4().makeTranslation(apexKeyPos.x, apexKeyPos.y - 0.24, apexKeyPos.z),
  });
  const tierceronStoneGeo = trackGeo(mergeSimpleStaticGeometries(tierceronStoneParts));
  const tierceronBrassGeo = trackGeo(mergeSimpleStaticGeometries(tierceronBrassParts));

  // Clustered High-Gothic Buttress Pier Geometries (`r <= 1.62m` matching obstacle collision 1-to-1!)
  const pierStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const pierTrimParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const pierBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

  // 3-Tier Stepped Octagonal Carved Stone Plinth (`y = 0 .. 1.24m`)
  for (const [rTop, rBot, h, yMid, toTrim] of [
    [1.48, 1.62, 0.44, 0.22, false],
    [1.3, 1.44, 0.42, 0.65, true],
    [1.14, 1.24, 0.38, 1.05, false],
  ] as const) {
    const cyl = applyMetricCylinderUvs(new THREE.CylinderGeometry(rTop, rBot, h, 8));
    (toTrim ? pierTrimParts : pierStoneParts).push({
      geo: cyl,
      matrix: new THREE.Matrix4()
        .makeTranslation(0, yMid, 0)
        .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
    });
  }
  const plinthBrassRing = new THREE.TorusGeometry(1.16, 0.06, 8, 24);
  plinthBrassRing.rotateX(Math.PI * 0.5);
  pierBrassParts.push({
    geo: plinthBrassRing,
    matrix: new THREE.Matrix4().makeTranslation(0, 1.24, 0),
  });

  // Bundled 9-Part Clustered Cathedral Pier Shaft (`y = 1.24 .. 5.58m`)
  const shaftH = 4.36;
  const shaftMidY = 1.24 + shaftH * 0.5;
  const pierCoreShaft = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(0.72, 0.8, shaftH, 8)
  );
  pierStoneParts.push({
    geo: pierCoreShaft,
    matrix: new THREE.Matrix4()
      .makeTranslation(0, shaftMidY, 0)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
  });
  for (let c = 0; c < 4; c++) {
    const ca = (c / 4) * Math.PI * 2;
    const majorCol = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.24, 0.26, shaftH, 10)
    );
    pierTrimParts.push({
      geo: majorCol,
      matrix: new THREE.Matrix4().makeTranslation(Math.cos(ca) * 0.72, shaftMidY, Math.sin(ca) * 0.72),
    });

    const diagA = ca + Math.PI * 0.25;
    const nookCol = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.14, 0.15, shaftH, 8)
    );
    pierTrimParts.push({
      geo: nookCol,
      matrix: new THREE.Matrix4().makeTranslation(Math.cos(diagA) * 0.64, shaftMidY, Math.sin(diagA) * 0.64),
    });
  }
  // 2 Tiers of Continuous 360° Molded Brass Shaft-Band Annulet Rings unifying ALL 9 clustered shafts
  for (const bandY of [2.75, 4.35]) {
    const band = new THREE.TorusGeometry(0.98, 0.064, 8, 24);
    band.rotateX(Math.PI * 0.5);
    pierBrassParts.push({
      geo: band,
      matrix: new THREE.Matrix4().makeTranslation(0, bandY, 0),
    });
  }
  // Stepped Carved Abacus Cornice Crown atop the Foliate Capital (`y = 6.72 .. 6.96m`)
  const abacusBlock = applyMetricBoxUvs(new THREE.BoxGeometry(2.02, 0.24, 2.02));
  pierTrimParts.push({
    geo: abacusBlock,
    matrix: new THREE.Matrix4().makeTranslation(0, 6.84, 0),
  });
  const abacusBrass = new THREE.BoxGeometry(2.14, 0.08, 2.14);
  pierBrassParts.push({
    geo: abacusBrass,
    matrix: new THREE.Matrix4().makeTranslation(0, 6.98, 0),
  });

  // Soaring Gothic Buttress Pinnacle Tabernacle rising behind the rib spring (`z = -0.62`, `y = 6.98 .. 10.6m`)
  const tabBase = applyMetricBoxUvs(new THREE.BoxGeometry(1.12, 1.38, 1.12));
  pierStoneParts.push({
    geo: tabBase,
    matrix: new THREE.Matrix4().makeTranslation(0, 7.66, -0.62),
  });
  const tabCornice = applyMetricBoxUvs(new THREE.BoxGeometry(1.3, 0.18, 1.3));
  pierTrimParts.push({
    geo: tabCornice,
    matrix: new THREE.Matrix4().makeTranslation(0, 8.4, -0.62),
  });
  const tabBrassBand = new THREE.BoxGeometry(1.36, 0.075, 1.36);
  pierBrassParts.push({
    geo: tabBrassBand,
    matrix: new THREE.Matrix4().makeTranslation(0, 8.52, -0.62),
  });
  const tabSpire = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.12, 0.56, 2.15, 8));
  pierTrimParts.push({
    geo: tabSpire,
    matrix: new THREE.Matrix4()
      .makeTranslation(0, 9.62, -0.62)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
  });

  const clusteredPierStoneGeo = trackGeo(mergeSimpleStaticGeometries(pierStoneParts));
  const clusteredPierTrimGeo = trackGeo(mergeSimpleStaticGeometries(pierTrimParts));
  const clusteredPierBrassGeo = trackGeo(mergeSimpleStaticGeometries(pierBrassParts));

  // Real Great Hall Ornate Gothic Foliate Pier Capital + Sculpted Gothic Fleuron Finial!
  const vaultPierCapitalGeo = trackGeo(createOrnateGothicPierCapitalGeometry(isSoftwareGl));
  const vaultPierFinialGeo = trackGeo(createSculptedGothicFleuronFinialGeometry(isSoftwareGl));

  // Ornate Multi-Layered Sculpted Rib–Purlin Crossing Boss Geometries (replaces bare octahedron!)
  const crossingStoneBossGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.76, 0.88, 0.44, 8))
  );
  const crossingBrassRosetteGeo = trackGeo(new THREE.TorusGeometry(0.68, 0.11, 8, 20));
  crossingBrassRosetteGeo.rotateX(Math.PI * 0.5);
  const crossingJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));

  const shadowTex = trackTex(createRadialContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const pierShadowGeo = trackGeo(new THREE.CircleGeometry(2.5, 20));

  for (let idx = 0; idx < ribAngles.length; idx++) {
    const deg = ribAngles[idx];
    const rad = (deg * Math.PI) / 180;
    const bay = new THREE.Group();
    bay.rotation.y = -rad;

    // 1. Wide Sculpted Compound Gothic Lattice Arch Rib Truss + True Pointed Tierceron Cathedral Arcade Arches
    bay.add(
      new THREE.Mesh(outerStoneChordGeo, upperVaultStoneMat),
      new THREE.Mesh(innerStoneChordGeo, upperVaultStoneMat),
      new THREE.Mesh(innerBrassSpineGeo, gildedBrassVaultMat),
      new THREE.Mesh(ribCheekBrassGeo, gildedBrassVaultMat),
      new THREE.Mesh(ribWebStoneGeo, upperVaultStoneMat),
      new THREE.Mesh(ribWebBronzeGeo, darkBronzeVaultMat),
      new THREE.Mesh(ribWebBrassGeo, gildedBrassVaultMat),
      new THREE.Mesh(tierceronStoneGeo, upperVaultStoneMat),
      new THREE.Mesh(tierceronBrassGeo, gildedBrassVaultMat)
    );

    // 2. Grounded Clustered High-Gothic Cathedral Buttress Pier at `(0, 0, -OBSERVATORY_VAULT_PIER_RADIUS_M)`
    const pz = -OBSERVATORY_VAULT_PIER_RADIUS_M;
    const shadow = new THREE.Mesh(pierShadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI * 0.5;
    shadow.position.set(0, 0.02, pz);

    const pierGroup = new THREE.Group();
    pierGroup.position.set(0, 0, pz);
    pierGroup.add(
      new THREE.Mesh(clusteredPierStoneGeo, carvedLimestoneMat),
      new THREE.Mesh(clusteredPierTrimGeo, trimLimestoneMat),
      new THREE.Mesh(clusteredPierBrassGeo, gildedBrassVaultMat)
    );

    const foliateCap = new THREE.Mesh(vaultPierCapitalGeo, foliateCapitalMat);
    foliateCap.position.set(0, 5.42, 0);
    foliateCap.scale.set(1.52, 1.32, 1.24);
    pierGroup.add(foliateCap);

    // Real Great Hall Sculpted Gothic Fleuron Finial crowning the buttress pinnacle spire (`y = 10.64m`)
    const finial = new THREE.Mesh(vaultPierFinialGeo, finialLimestoneMat);
    finial.position.set(0, 10.64, -0.62);
    finial.scale.setScalar(1.38);
    pierGroup.add(finial);

    // 3. Ornate Multi-Layered Rib–Purlin Crossing Bosses at `t = 0.46` & `t = 0.76`
    for (const [tBoss, jewelMat] of [
      [0.46, gildedBrassVaultMat],
      [0.76, accentCelestialMat],
    ] as const) {
      const bOut = sampleLocalRib(tBoss);
      const bIn = bOut.clone().addScaledVector(sampleLocalRibNormalIn(tBoss), ribTrussDepthAt(tBoss) * 0.85);
      const bossWrap = new THREE.Group();
      bossWrap.position.copy(bIn);
      const stoneK = new THREE.Mesh(crossingStoneBossGeo, upperVaultStoneMat);
      stoneK.rotation.y = Math.PI / 8;
      const brassR = new THREE.Mesh(crossingBrassRosetteGeo, gildedBrassVaultMat);
      brassR.position.y = -0.18;
      const jewel = new THREE.Mesh(crossingJewelGeo, jewelMat);
      jewel.position.y = -0.26;
      bossWrap.add(stoneK, brassR, jewel);
      bay.add(bossWrap);
    }

    bay.add(shadow, pierGroup);
    vaultGroup.add(bay);
  }

  // ============================================================================
  // C. MONUMENTAL COMPOUND OPENWORK GOTHIC QUATREFOIL PURLIN RING TRUSSES (`t = 0.46` & `t = 0.76`)
  //    Carved Cotswold limestone chords, paired stone mullions, & 4-lobe gilded Gothic quatrefoil tracery!
  // ============================================================================
  for (const [tRing, dtRing, segCount] of [
    [0.46, 0.025, isSoftwareGl ? 32 : 48],
    [0.76, 0.026, isSoftwareGl ? 24 : 32],
  ] as const) {
    const nInRing = sampleLocalRibNormalIn(tRing);
    const insetM = ribTrussDepthAt(tRing) * 0.42;
    const vLo = sampleLocalRib(tRing - dtRing).addScaledVector(nInRing, insetM);
    const vHi = sampleLocalRib(tRing + dtRing).addScaledVector(nInRing, insetM);
    const rLo = Math.abs(vLo.z);
    const rHi = Math.abs(vHi.z);
    const yLo = vLo.y;
    const yHi = vHi.y;

    // Upper & Lower Carved-Limestone Ring Chords + Burnished Antique-Brass Edge Bead Fillets
    for (const [ringR, ringY, stoneTube, brassTube, brassYOff] of [
      [rLo, yLo, 0.25, 0.11, -0.24],
      [rHi, yHi, 0.25, 0.11, 0.24],
    ] as const) {
      const stoneChord = new THREE.Mesh(
        trackGeo(
          applyMetricTubeUvs(
            new THREE.TorusGeometry(ringR, stoneTube, 10, 72),
            2 * Math.PI * ringR,
            stoneTube
          )
        ),
        upperVaultStoneMat
      );
      stoneChord.rotation.x = Math.PI * 0.5;
      stoneChord.position.y = ringY;

      const brassBead = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(ringR - 0.16, brassTube, 8, 72)),
        gildedBrassVaultMat
      );
      brassBead.rotation.x = Math.PI * 0.5;
      brassBead.position.y = ringY + brassYOff;

      vaultGroup.add(stoneChord, brassBead);
    }

    // Instanced 360° Carved Stone Mullions + Pierced 4-Lobe Gilded Gothic Quatrefoil Tracery!
    const spanLen = Math.hypot(rLo - rHi, yHi - yLo);
    const midR = (rLo + rHi) * 0.5;
    const midY = (yLo + yHi) * 0.5;
    const tiltRad = Math.atan2(rLo - rHi, yHi - yLo);
    const medallionR = Math.min(spanLen * 0.37, ((Math.PI * midR) / segCount) * 0.64);

    const stoneTraceryParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
    const brassQuatrefoilParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
    const mullionSepX = medallionR * 1.18;
    for (const sx of [-mullionSepX, mullionSepX]) {
      const bar = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.088, 0.088, spanLen, 6));
      stoneTraceryParts.push({ geo: bar, matrix: new THREE.Matrix4().makeTranslation(sx, 0, 0) });
    }
    // Carved Cotswold limestone outer oculus ring framing each Gothic quatrefoil bay
    stoneTraceryParts.push({
      geo: applyMetricTubeUvs(
        new THREE.TorusGeometry(medallionR, 0.095, 6, isSoftwareGl ? 12 : 16),
        2 * Math.PI * medallionR,
        0.095
      ),
      matrix: new THREE.Matrix4(),
    });

    // Inner 4-Lobe Gilded Gothic Quatrefoil Cusps + Central Rosette Boss!
    brassQuatrefoilParts.push({
      geo: new THREE.TorusGeometry(medallionR * 0.86, 0.055, 6, isSoftwareGl ? 12 : 16),
      matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.04),
    });
    if (!isSoftwareGl) {
      for (let q = 0; q < 4; q++) {
        const qa = (q / 4) * Math.PI * 2 + Math.PI * 0.25;
        brassQuatrefoilParts.push({
          geo: new THREE.TorusGeometry(medallionR * 0.34, 0.046, 5, 10),
          matrix: new THREE.Matrix4().makeTranslation(
            Math.cos(qa) * medallionR * 0.42,
            Math.sin(qa) * medallionR * 0.42,
            0.05
          ),
        });
      }
    }
    const centerBoss = new THREE.SphereGeometry(medallionR * 0.16, 8, 6);
    brassQuatrefoilParts.push({
      geo: centerBoss,
      matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.05),
    });

    const ringStoneUnitGeo = trackGeo(mergeSimpleStaticGeometries(stoneTraceryParts));
    const ringBrassUnitGeo = trackGeo(mergeSimpleStaticGeometries(brassQuatrefoilParts));

    const stoneTraceryInst = new THREE.InstancedMesh(ringStoneUnitGeo, upperVaultStoneMat, segCount);
    const brassQuatrefoilInst = new THREE.InstancedMesh(
      ringBrassUnitGeo,
      gildedBrassVaultMat,
      segCount
    );
    const ringDummy = new THREE.Object3D();
    for (let s = 0; s < segCount; s++) {
      const a = ((s + 0.5) / segCount) * Math.PI * 2;
      ringDummy.position.set(Math.sin(a) * midR, midY, -Math.cos(a) * midR);
      ringDummy.rotation.set(0, -a, 0);
      ringDummy.rotateX(tiltRad);
      ringDummy.scale.setScalar(1);
      ringDummy.updateMatrix();
      stoneTraceryInst.setMatrixAt(s, ringDummy.matrix);
      brassQuatrefoilInst.setMatrixAt(s, ringDummy.matrix);
    }
    stoneTraceryInst.instanceMatrix.needsUpdate = true;
    brassQuatrefoilInst.instanceMatrix.needsUpdate = true;
    stoneTraceryInst.computeBoundingSphere();
    brassQuatrefoilInst.computeBoundingSphere();
    vaultGroup.add(stoneTraceryInst, brassQuatrefoilInst);
  }

  // ============================================================================
  // D. GRAND GOTHIC-RENAISSANCE CELESTIAL ASTROLABE & ROSE-WINDOW OCULUS CROWN
  //    Architectural climax at `y = OBSERVATORY_VAULT_ZENITH_HEIGHT_M` (`33.4m`, `r = 6.8m`)
  // ============================================================================
  const oculusGroup = new THREE.Group();
  oculusGroup.position.y = OBSERVATORY_VAULT_ZENITH_HEIGHT_M;
  vaultGroup.add(oculusGroup);

  const ocR = OBSERVATORY_VAULT_OCULUS_RADIUS_M; // 6.8m

  // 1. Multi-Tiered Stepped Stone & Gilded Cornice Drum
  const outerOculusStone = new THREE.Mesh(
    trackGeo(
      applyMetricTubeUvs(new THREE.TorusGeometry(ocR, 0.54, 14, 72), 2 * Math.PI * ocR, 0.54)
    ),
    upperVaultStoneMat
  );
  outerOculusStone.rotation.x = Math.PI * 0.5;

  const upperLanternCollar = new THREE.Mesh(
    trackGeo(
      applyMetricTubeUvs(
        new THREE.TorusGeometry(ocR - 0.16, 0.34, 12, 64),
        2 * Math.PI * (ocR - 0.16),
        0.34
      )
    ),
    upperVaultStoneMat
  );
  upperLanternCollar.rotation.x = Math.PI * 0.5;
  upperLanternCollar.position.y = 0.56;

  const innerStoneSoffit = new THREE.Mesh(
    trackGeo(
      applyMetricTubeUvs(
        new THREE.TorusGeometry(ocR - 0.44, 0.24, 12, 64),
        2 * Math.PI * (ocR - 0.44),
        0.24
      )
    ),
    carvedLimestoneMat
  );
  innerStoneSoffit.rotation.x = Math.PI * 0.5;
  innerStoneSoffit.position.y = 0.24;

  const outerOculusGold = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(ocR - 0.54, 0.19, 12, 64)),
    gildedBrassVaultMat
  );
  outerOculusGold.rotation.x = Math.PI * 0.5;
  outerOculusGold.position.y = -0.32;

  const lowerAstragalBead = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(ocR - 0.30, 0.105, 10, 64)),
    gildedBrassVaultMat
  );
  lowerAstragalBead.rotation.x = Math.PI * 0.5;
  lowerAstragalBead.position.y = -0.50;

  oculusGroup.add(
    outerOculusStone,
    upperLanternCollar,
    innerStoneSoffit,
    outerOculusGold,
    lowerAstragalBead
  );

  // Reusable temp matrix & quaternion for high-craft instanced architectural ornaments
  const instDummy = new THREE.Object3D();

  // 8 Sculpted Keystone Corbels where the 8 main vault ribs land + 16 Instanced Gilded Rosette Bosses
  const corbelStoneGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.62, 0.78));
  const corbelInst = new THREE.InstancedMesh(corbelStoneGeo, carvedLimestoneMat, 8);
  const corbelCapGeo = trackGeo(new THREE.BoxGeometry(1.06, 0.18, 0.90));
  const corbelCapInst = new THREE.InstancedMesh(corbelCapGeo, gildedBrassVaultMat, 8);
  for (let s = 0; s < 8; s++) {
    const a = ((s + 0.5) / 8) * Math.PI * 2;
    const cr = ocR - 0.18;
    instDummy.position.set(Math.cos(a) * cr, -0.26, Math.sin(a) * cr);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.setScalar(1);
    instDummy.updateMatrix();
    corbelInst.setMatrixAt(s, instDummy.matrix);

    instDummy.position.set(Math.cos(a) * (cr - 0.04), -0.58, Math.sin(a) * (cr - 0.04));
    instDummy.updateMatrix();
    corbelCapInst.setMatrixAt(s, instDummy.matrix);
  }
  corbelInst.instanceMatrix.needsUpdate = true;
  corbelCapInst.instanceMatrix.needsUpdate = true;
  corbelInst.computeBoundingSphere();
  corbelCapInst.computeBoundingSphere();
  oculusGroup.add(corbelInst, corbelCapInst);

  const rosetteGeo = trackGeo(new THREE.OctahedronGeometry(0.24, 0));
  const rosetteInst = new THREE.InstancedMesh(rosetteGeo, gildedBrassVaultMat, 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rr = ocR - 0.54;
    instDummy.position.set(Math.cos(a) * rr, -0.44, Math.sin(a) * rr);
    instDummy.rotation.set(0, -a, Math.PI * 0.25);
    instDummy.scale.set(1.0, 0.65, 1.0);
    instDummy.updateMatrix();
    rosetteInst.setMatrixAt(i, instDummy.matrix);
  }
  rosetteInst.instanceMatrix.needsUpdate = true;
  rosetteInst.computeBoundingSphere();
  oculusGroup.add(rosetteInst);

  // 2. Pierced Gothic Cusped Rose-Window Tracery Ring (`r = 4.26 .. 6.18m`)
  //    16 pointed Gothic tracery lancet arches + 16 spandrel filigree medallion rings & glowing cabochons!
  const archSpanRad = (Math.PI * 2) / 16;
  const rInnerTracery = 4.28;
  const rOuterTracery = ocR - 0.60; // 6.20m
  const traceryPts: THREE.Vector3[] = [];
  const halfSteps = 8;
  for (let i = 0; i <= halfSteps * 2; i++) {
    const u = i / (halfSteps * 2); // 0 .. 1
    const theta = (u - 0.5) * archSpanRad;
    // Pointed Gothic ogee peak at u = 0.5 reaching outward to the cornice rim
    const archPeak = 1 - Math.abs(u * 2 - 1);
    const pointedEase = Math.pow(archPeak, 0.72);
    const r = rInnerTracery + (rOuterTracery - rInnerTracery) * pointedEase;
    const y = 0.16 - 0.30 * pointedEase;
    traceryPts.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
  }
  const traceryArchGeo = trackGeo(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(traceryPts), 20, 0.082, 8, false)
  );
  const traceryArchInst = new THREE.InstancedMesh(traceryArchGeo, gildedBrassVaultMat, 16);

  const spandrelRingGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.068, 8, 22));
  spandrelRingGeo.rotateX(Math.PI * 0.5);
  const spandrelRingInst = new THREE.InstancedMesh(spandrelRingGeo, gildedBrassVaultMat, 16);

  const spandrelJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.165, 0));
  const spandrelJewelInst = new THREE.InstancedMesh(spandrelJewelGeo, secondaryCelestialMat, 16);

  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2;
    instDummy.position.set(0, 0, 0);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.setScalar(1);
    instDummy.updateMatrix();
    traceryArchInst.setMatrixAt(i, instDummy.matrix);

    // Nest pierced filigree medallion cleanly inside each pointed arch crown
    const mr = 5.26;
    instDummy.position.set(Math.cos(a) * mr, 0.02, Math.sin(a) * mr);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.setScalar(1);
    instDummy.updateMatrix();
    spandrelRingInst.setMatrixAt(i, instDummy.matrix);

    instDummy.position.set(Math.cos(a) * mr, -0.02, Math.sin(a) * mr);
    instDummy.scale.set(1, 0.72, 1);
    instDummy.updateMatrix();
    spandrelJewelInst.setMatrixAt(i, instDummy.matrix);
  }
  traceryArchInst.instanceMatrix.needsUpdate = true;
  spandrelRingInst.instanceMatrix.needsUpdate = true;
  spandrelJewelInst.instanceMatrix.needsUpdate = true;
  traceryArchInst.computeBoundingSphere();
  spandrelRingInst.computeBoundingSphere();
  spandrelJewelInst.computeBoundingSphere();
  oculusGroup.add(traceryArchInst, spandrelRingInst, spandrelJewelInst);

  // 3. Graduated Celestial Meridian & Compass Degree Bezel (`r = 3.94 .. 4.34m`)
  //    + Procedural Stained-Glass Celestial Astrolabe Rose Texture
  const outerBezelRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(4.32, 0.14, 12, 64)),
    gildedBrassVaultMat
  );
  outerBezelRing.rotation.x = Math.PI * 0.5;
  outerBezelRing.position.y = 0.16;

  const innerBezelRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.94, 0.115, 10, 56)),
    gildedBrassVaultMat
  );
  innerBezelRing.rotation.x = Math.PI * 0.5;
  innerBezelRing.position.y = 0.24;

  // 32 Instanced Engraved Compass Degree Index Ticks bridging the twin brass bezel rings
  const degreeTickGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.06, 0.068));
  const degreeTickInst = new THREE.InstancedMesh(degreeTickGeo, gildedBrassVaultMat, 32);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const tr = 4.13;
    const isMajor = i % 4 === 0;
    instDummy.position.set(Math.cos(a) * tr, 0.20, Math.sin(a) * tr);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.set(isMajor ? 1.15 : 0.85, 1, isMajor ? 1.55 : 0.85);
    instDummy.updateMatrix();
    degreeTickInst.setMatrixAt(i, instDummy.matrix);
  }
  degreeTickInst.instanceMatrix.needsUpdate = true;
  degreeTickInst.computeBoundingSphere();

  // Procedural 512x512 translucent Stained-Glass Celestial Astrolabe Rose texture
  const roseCanvas = document.createElement('canvas');
  roseCanvas.width = 512;
  roseCanvas.height = 512;
  const rCtx = roseCanvas.getContext('2d');
  if (rCtx) {
    const cx = 256;
    const cy = 256;
    const cAcc = new THREE.Color(palette.accentHex);
    const cSec = new THREE.Color(palette.secondaryHex);
    const accRgb = `${Math.round(cAcc.r * 255)},${Math.round(cAcc.g * 255)},${Math.round(cAcc.b * 255)}`;
    const secRgb = `${Math.round(cSec.r * 255)},${Math.round(cSec.g * 255)},${Math.round(cSec.b * 255)}`;

    // Soft radial stained-glass wash mapped to RingGeometry(2.38, 4.30) -> rPx = 142 .. 256
    const wash = rCtx.createRadialGradient(cx, cy, 140, cx, cy, 254);
    wash.addColorStop(0.0, `rgba(${accRgb}, 0.14)`);
    wash.addColorStop(0.32, `rgba(${accRgb}, 0.24)`);
    wash.addColorStop(0.68, `rgba(${secRgb}, 0.18)`);
    wash.addColorStop(0.92, `rgba(${accRgb}, 0.26)`);
    wash.addColorStop(1.0, `rgba(${accRgb}, 0.0)`);
    rCtx.fillStyle = wash;
    rCtx.beginPath();
    rCtx.arc(cx, cy, 254, 0, Math.PI * 2);
    rCtx.fill();

    // 16 Luminous Stained-Glass Rose Petals + delicate gold leading spanning rPx = 146 .. 244
    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI * 2;
      const aMid = ((i + 0.5) / 16) * Math.PI * 2;
      const a1 = ((i + 1) / 16) * Math.PI * 2;
      rCtx.beginPath();
      rCtx.moveTo(cx + Math.cos(a0) * 146, cy + Math.sin(a0) * 146);
      rCtx.quadraticCurveTo(
        cx + Math.cos(aMid) * 246,
        cy + Math.sin(aMid) * 246,
        cx + Math.cos(a1) * 146,
        cy + Math.sin(a1) * 146
      );
      rCtx.closePath();
      rCtx.fillStyle = i % 2 === 0 ? `rgba(${accRgb}, 0.20)` : `rgba(${secRgb}, 0.15)`;
      rCtx.fill();
      rCtx.strokeStyle = 'rgba(246, 212, 128, 0.62)';
      rCtx.lineWidth = 2.2;
      rCtx.stroke();
    }

    // Concentric engraved astrolabe meridian circles & 64 celestial tick marks
    rCtx.strokeStyle = 'rgba(248, 220, 142, 0.56)';
    for (const radPx of [150, 180, 212, 240]) {
      rCtx.lineWidth = radPx === 240 ? 3.2 : 1.7;
      rCtx.beginPath();
      rCtx.arc(cx, cy, radPx, 0, Math.PI * 2);
      rCtx.stroke();
    }
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r0 = i % 8 === 0 ? 150 : i % 4 === 0 ? 196 : 218;
      const r1 = 240;
      rCtx.lineWidth = i % 8 === 0 ? 2.5 : 1.25;
      rCtx.strokeStyle = i % 8 === 0 ? 'rgba(255, 230, 158, 0.76)' : 'rgba(244, 210, 124, 0.40)';
      rCtx.beginPath();
      rCtx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      rCtx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      rCtx.stroke();
    }
  }
  const astralRoseTex = trackTex(new THREE.CanvasTexture(roseCanvas));
  astralRoseTex.colorSpace = THREE.SRGBColorSpace;
  const astralRoseGlassMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: astralRoseTex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const astralRoseDisc = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.38, 4.30, 64)),
    astralRoseGlassMat
  );
  astralRoseDisc.rotation.x = Math.PI * 0.5;
  astralRoseDisc.position.y = 0.28;

  oculusGroup.add(outerBezelRing, innerBezelRing, degreeTickInst, astralRoseDisc);

  // 8 Sculpted Cardinal/Ordinal Astrolabe Truss Struts + Bezel Jewels + Inward Compass Pointer Finials
  const outerStrutLen = ocR - 0.56 - 2.38; // spans cleanly from inner lantern ring (2.38m) to cornice (6.24m)
  const strutGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.14, outerStrutLen, 8));
  strutGeo.rotateZ(Math.PI * 0.5);
  const oculusJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.32, 0));
  const compassPointerGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.58, 4));
  compassPointerGeo.rotateZ(Math.PI * 0.5); // tip points toward -X; rotated inward toward center!

  for (let s = 0; s < 8; s++) {
    const a = ((s + 0.5) / 8) * Math.PI * 2; // aligns 1-to-1 with the 8 incoming vault arch ribs!
    const strutMidR = 2.38 + outerStrutLen * 0.5;
    const spoke = new THREE.Mesh(strutGeo, gildedBrassVaultMat);
    spoke.position.set(Math.cos(a) * strutMidR, 0.14, Math.sin(a) * strutMidR);
    spoke.rotation.y = -a;

    const jewel = new THREE.Mesh(
      oculusJewelGeo,
      s % 2 === 0 ? accentCelestialMat : secondaryCelestialMat
    );
    const jr = 4.13;
    jewel.position.set(Math.cos(a) * jr, 0.18, Math.sin(a) * jr);

    const pointer = new THREE.Mesh(compassPointerGeo, gildedBrassVaultMat);
    const pr = 3.58;
    pointer.position.set(Math.cos(a) * pr, 0.22, Math.sin(a) * pr);
    pointer.rotation.y = -a;

    oculusGroup.add(spoke, jewel, pointer);
  }

  // 4. Intricate Multi-Axis Suspended Celestial Armillary & 16-Ray Sunburst Lantern Core (`r = 0 .. 2.38m`)
  const innerLanternBrass = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.38, 0.15, 12, 52)),
    gildedBrassVaultMat
  );
  innerLanternBrass.rotation.x = Math.PI * 0.5;
  innerLanternBrass.position.y = 0.34;

  const innerSunRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.18, 0.085, 10, 48)),
    accentCelestialMat
  );
  innerSunRing.rotation.x = Math.PI * 0.5;
  innerSunRing.position.y = 0.36;
  oculusGroup.add(innerLanternBrass, innerSunRing);

  // 8 Curved Scrolled S-Suspension Struts sweeping downward from inner lantern ring to cradle the Armillary Sphere
  const scrollPts = [
    new THREE.Vector3(2.36, 0.34, 0),
    new THREE.Vector3(2.26, 0.02, 0),
    new THREE.Vector3(2.08, -0.26, 0),
    new THREE.Vector3(1.94, -0.26, 0),
  ];
  const scrollStrutGeo = trackGeo(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scrollPts), 14, 0.068, 8, false)
  );
  const scrollStrutInst = new THREE.InstancedMesh(scrollStrutGeo, gildedBrassVaultMat, 8);
  for (let s = 0; s < 8; s++) {
    const a = ((s + 0.5) / 8) * Math.PI * 2;
    instDummy.position.set(0, 0, 0);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.setScalar(1);
    instDummy.updateMatrix();
    scrollStrutInst.setMatrixAt(s, instDummy.matrix);
  }
  scrollStrutInst.instanceMatrix.needsUpdate = true;
  scrollStrutInst.computeBoundingSphere();
  oculusGroup.add(scrollStrutInst);

  // Precision 4-Ring Tilted Armillary Sphere & Sunburst Crystal Lantern Core centered at `y = -0.26m`
  const armillaryCenterY = -0.26;
  const armillaryGroup = new THREE.Group();
  armillaryGroup.position.y = armillaryCenterY;
  oculusGroup.add(armillaryGroup);

  const meridianOuterRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.94, 0.082, 10, 48)),
    gildedBrassVaultMat
  );
  meridianOuterRing.rotation.x = Math.PI * 0.5;

  const colureRingA = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.56, 0.068, 10, 40)),
    gildedBrassVaultMat
  );
  colureRingA.rotation.set(0.42, 0.35, 0.22);

  const colureRingB = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.56, 0.068, 10, 40)),
    gildedBrassVaultMat
  );
  colureRingB.rotation.set(-0.42, -0.52, 0.68);

  // Tilted 23.4° Broad Ecliptic Zodiac Band + 12 Instanced Orbital Jewel Nodes
  const eclipticGroup = new THREE.Group();
  eclipticGroup.rotation.set(0.408, 0.24, 0.14); // 23.4° axial obliquity!
  const eclipticBandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6bf65,
      emissive: 0x5c3e0d,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.86,
      side: THREE.DoubleSide,
    })
  );
  const eclipticBand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.74, 1.74, 0.28, 44, 1, true)),
    eclipticBandMat
  );
  eclipticGroup.add(eclipticBand);

  const eclipticRimTop = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.74, 0.036, 8, 44)),
    gildedBrassVaultMat
  );
  eclipticRimTop.rotation.x = Math.PI * 0.5;
  eclipticRimTop.position.y = 0.14;
  const eclipticRimBot = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.74, 0.036, 8, 44)),
    gildedBrassVaultMat
  );
  eclipticRimBot.rotation.x = Math.PI * 0.5;
  eclipticRimBot.position.y = -0.14;
  eclipticGroup.add(eclipticRimTop, eclipticRimBot);

  const orbitalJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.115, 0));
  const orbitalJewelInst = new THREE.InstancedMesh(orbitalJewelGeo, secondaryCelestialMat, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    instDummy.position.set(Math.cos(a) * 1.76, 0, Math.sin(a) * 1.76);
    instDummy.rotation.set(0, -a, Math.PI * 0.25);
    instDummy.scale.setScalar(i % 3 === 0 ? 1.25 : 0.9);
    instDummy.updateMatrix();
    orbitalJewelInst.setMatrixAt(i, instDummy.matrix);
  }
  orbitalJewelInst.instanceMatrix.needsUpdate = true;
  orbitalJewelInst.computeBoundingSphere();
  eclipticGroup.add(orbitalJewelInst);

  // Faceted Luminous Crystal Lantern Core + Gilded Filigree Clasp + 16-Ray Gilded Sunburst Crown
  const zenithCore = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(0.68, 1)),
    accentCelestialMat
  );
  const coreClaspEq = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.80, 0.052, 8, 32)),
    gildedBrassVaultMat
  );
  coreClaspEq.rotation.x = Math.PI * 0.5;

  const coreClaspMeridian = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.80, 0.044, 8, 28)),
    gildedBrassVaultMat
  );

  // 16 Alternating Long & Short Sculpted Gilded Sunburst Rays echoing Odysseus's iconic Sun-Staff!
  const sunRayGeo = trackGeo(new THREE.ConeGeometry(0.105, 0.74, 6));
  sunRayGeo.rotateZ(-Math.PI * 0.5); // point radially outward along +X
  const sunRayInst = new THREE.InstancedMesh(sunRayGeo, gildedBrassVaultMat, 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const isLong = i % 2 === 0;
    const scaleLen = isLong ? 1.18 : 0.72;
    const rayR = 0.80 + 0.37 * scaleLen;
    instDummy.position.set(Math.cos(a) * rayR, 0, Math.sin(a) * rayR);
    instDummy.rotation.set(0, -a, 0);
    instDummy.scale.set(scaleLen, isLong ? 1.0 : 0.78, isLong ? 1.0 : 0.78);
    instDummy.updateMatrix();
    sunRayInst.setMatrixAt(i, instDummy.matrix);
  }
  sunRayInst.instanceMatrix.needsUpdate = true;
  sunRayInst.computeBoundingSphere();

  // Soft additive celestial lantern halo (subtle cathedral luminescence without washout)
  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hCtx = haloCanvas.getContext('2d');
  if (hCtx) {
    const cAcc = new THREE.Color(palette.accentHex);
    const r = Math.round(cAcc.r * 255);
    const g = Math.round(cAcc.g * 255);
    const b = Math.round(cAcc.b * 255);
    const hGrad = hCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    hGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.85)');
    hGrad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.42)`);
    hGrad.addColorStop(0.68, `rgba(${r}, ${g}, ${b}, 0.12)`);
    hGrad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
    hCtx.fillStyle = hGrad;
    hCtx.fillRect(0, 0, 128, 128);
  }
  const zenithHaloTex = trackTex(new THREE.CanvasTexture(haloCanvas));
  zenithHaloTex.colorSpace = THREE.SRGBColorSpace;
  const zenithHaloMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: zenithHaloTex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const zenithHaloDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.35, 32)), zenithHaloMat);
  zenithHaloDisc.rotation.x = Math.PI * 0.5;
  zenithHaloDisc.position.y = 0.06;

  armillaryGroup.add(
    meridianOuterRing,
    colureRingA,
    colureRingB,
    eclipticGroup,
    zenithCore,
    coreClaspEq,
    coreClaspMeridian,
    sunRayInst,
    zenithHaloDisc
  );

  return root;
}

/**
 * Builds all 10 Subject Perimeter Hero Monuments around the full 360° arena using SHARED
 * high-detail `BufferGeometry`, PBR `Material`, and `512x512` procedural `CanvasTexture` assets.
 *
 * Replaces the simplistic 4-6 primitive monuments (`IMG_2415` CE box, `IMG_2414` CS cone) with
 * 14–22 part architectural & scientific sculptures grounded on radial contact shadows.
 */
export function buildSubjectPerimeterLandmarksGroup(options: {
  subjectId: SubjectId;
  palette: SubjectDomePaletteSpec;
  disposables: DisposableTracker;
  stoneAlbedoMap: THREE.Texture;
  stoneBumpMap: THREE.Texture | null;
  maxAnisotropy: number;
  isSoftwareGl: boolean;
}): THREE.Group {
  const {
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    isSoftwareGl,
  } = options;

  const container = new THREE.Group();
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.mats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.texs.push(t);
    return t;
  };

  // Shared texture detail maps & contact shadow
  const detailMaps = createSubjectDetailTextureSet(subjectId, maxAnisotropy);
  trackTex(detailMaps.albedo);
  if (detailMaps.emissive) trackTex(detailMaps.emissive);

  const shadowTex = trackTex(createRadialContactShadowTexture());
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const contactShadowGeo = trackGeo(new THREE.CircleGeometry(3.5, 24));

  // Shared PBR Materials across all 10 perimeter monuments with warm uplight fill
  const brushedGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4cf7b,
      roughness: 0.24,
      metalness: 0.86,
      emissive: new THREE.Color(0x9a6412),
      emissiveIntensity: 0.36,
    })
  );
  const darkGraniteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x454e61,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.028,
      roughness: 0.72,
      metalness: 0.16,
      emissive: new THREE.Color(0x1c2230),
      emissiveIntensity: 0.28,
    })
  );
  const carvedLimestoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6dbc7,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.024,
      roughness: 0.54,
      metalness: 0.06,
      emissive: new THREE.Color(0x4c4030),
      emissiveIntensity: 0.3,
    })
  );
  const accentGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.accentHex,
      roughness: 0.16,
      metalness: 0.22,
      emissive: new THREE.Color(palette.accentHex),
      emissiveIntensity: 0.82,
    })
  );
  const secondaryGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: palette.secondaryHex,
      roughness: 0.2,
      metalness: 0.3,
      emissive: new THREE.Color(palette.secondaryHex),
      emissiveIntensity: 0.68,
    })
  );
  const detailMappedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: detailMaps.albedo,
      emissiveMap: detailMaps.emissive,
      emissive: new THREE.Color(detailMaps.emissive ? 0xffffff : 0x261d14),
      emissiveIntensity: detailMaps.emissive ? 0.84 : 0.22,
      bumpMap: stoneBumpMap,
      bumpScale: 0.014,
      roughness: subjectId === 'cs' || subjectId === 'ce' ? 0.22 : 0.42,
      metalness: subjectId === 'ee' ? 0.82 : subjectId === 'ce' ? 0.45 : 0.22,
    })
  );

  // Shared Molded Octagonal Observatory Plinth (`LatheGeometry`, `y = 0 .. 1.12m`)
  const moldedPlinthGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(2.38, 0.0),
        new THREE.Vector2(2.32, 0.28),
        new THREE.Vector2(1.98, 0.42),
        new THREE.Vector2(1.9, 0.78),
        new THREE.Vector2(1.58, 0.96),
        new THREE.Vector2(1.5, 1.12),
        new THREE.Vector2(0.0, 1.12),
      ],
      8
    )
  );
  const plinthBrassCollarGeo = trackGeo(new THREE.TorusGeometry(1.68, 0.08, 10, 32));

  // Pre-build subject-specific shared geometries ONCE before the 10-instance loop!
  const buildMonumentTemplate = buildSubjectMonumentBuilder({
    subjectId,
    trackGeo,
    trackMat,
    trackTex,
    brushedGoldMat,
    darkGraniteMat,
    carvedLimestoneMat,
    accentGlowMat,
    secondaryGlowMat,
    detailMappedMat,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    moldedPlinthGeo,
    plinthBrassCollarGeo,
    contactShadowGeo,
    contactShadowMat,
    isSoftwareGl,
  });

  for (let i = 0; i < CHAMBER_MONUMENT_ANGLES_DEG.length; i++) {
    const rad = (CHAMBER_MONUMENT_ANGLES_DEG[i] * Math.PI) / 180;
    const dist = CHAMBER_MONUMENT_INNER_RING_M + (i % 2) * CHAMBER_MONUMENT_OUTER_STEP_M;
    const lx = Math.sin(rad) * dist;
    const lz = -Math.cos(rad) * dist;

    const landmark = buildMonumentTemplate(i);
    const scaleJitter = 1.14 + ((i * 37) % 12) * 0.012;
    landmark.position.set(lx, 0, lz);
    landmark.rotation.y = -rad;
    landmark.scale.setScalar(scaleJitter);
    container.add(landmark);
  }

  return container;
}

interface CrystalMineralColorProfile {
  rootHex: number;
  midHex: number;
  shoulderHex: number;
  tipHex: number;
}

/**
 * Generates procedural mineral growth-striation bump, roughness, and internal phantom-vein
 * maps for the Chemistry faceted crystal spires (`512x512` tiled cleanly around prism faces).
 */
function createChemistryCrystalTextureSet(maxAnisotropy: number): {
  veins: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 512;
  const rand = createSeededRng(914273);

  // 1. Horizontal quartz/beryl crystal growth-striation bump map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Fine horizontal c-axis growth step bands
  for (let i = 0; i < 240; i++) {
    const y = rand() * size;
    const h = 0.8 + rand() * 3.2;
    const lum = Math.round(92 + rand() * 88);
    bCtx.fillStyle = `rgba(${lum}, ${lum}, ${lum}, ${(0.18 + rand() * 0.34).toFixed(3)})`;
    bCtx.fillRect(0, y, size, h);
    // Crisp dark shadow groove right beneath thicker crystal growth steps
    if (h > 2.2) {
      bCtx.fillStyle = `rgba(48, 48, 48, ${(0.16 + rand() * 0.22).toFixed(3)})`;
      bCtx.fillRect(0, y + h, size, 1.0);
    }
  }
  // Subtle diagonal internal cleavage fractures
  for (let i = 0; i < 26; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const dx = (rand() - 0.5) * 160;
    const dy = (rand() - 0.5) * 180;
    bCtx.strokeStyle = `rgba(${rand() > 0.5 ? 205 : 68}, ${rand() > 0.5 ? 205 : 68}, ${rand() > 0.5 ? 205 : 68}, 0.22)`;
    bCtx.lineWidth = 0.9 + rand() * 1.4;
    bCtx.beginPath();
    bCtx.moveTo(x0, y0);
    bCtx.lineTo(x0 + dx, y0 + dy);
    bCtx.stroke();
  }

  // 2. Roughness map: glassy clear crystal body broken by frosty growth bands & rougher mineral root
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rGrad = rCtx.createLinearGradient(0, 0, 0, size);
  // Canvas y=0 -> UV v=1 (crystal apex, mirror-glassy); y=size -> UV v=0 (mineral root, frosty)
  rGrad.addColorStop(0.0, '#181818');
  rGrad.addColorStop(0.58, '#262626');
  rGrad.addColorStop(0.84, '#444444');
  rGrad.addColorStop(1.0, '#969696');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 140; i++) {
    const y = rand() * size;
    const h = 1.0 + rand() * 3.8;
    const shade = Math.round(34 + rand() * 58);
    rCtx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${(0.18 + rand() * 0.26).toFixed(3)})`;
    rCtx.fillRect(0, y, size, h);
  }

  // 3. Neutral mineral veil & internal phantom-growth albedo modulation map
  const veinCanvas = document.createElement('canvas');
  veinCanvas.width = size;
  veinCanvas.height = size;
  const vCtx = veinCanvas.getContext('2d')!;
  const vGrad = vCtx.createLinearGradient(0, 0, 0, size);
  vGrad.addColorStop(0.0, '#ffffff');
  vGrad.addColorStop(0.65, '#eaeaea');
  vGrad.addColorStop(0.88, '#c8c8c8');
  vGrad.addColorStop(1.0, '#8e8e8e');
  vCtx.fillStyle = vGrad;
  vCtx.fillRect(0, 0, size, size);

  // Delicate cloudy mineral phantoms & sparkling inclusion streaks
  for (let i = 0; i < 65; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const radX = 18 + rand() * 68;
    const radY = 8 + rand() * 28;
    const g = vCtx.createRadialGradient(cx, cy, 2, cx, cy, radX);
    const bright = rand() > 0.35;
    g.addColorStop(0, bright ? 'rgba(255,255,255,0.22)' : 'rgba(130,130,130,0.22)');
    g.addColorStop(1, 'rgba(220,220,220,0)');
    vCtx.save();
    vCtx.translate(cx, cy);
    vCtx.scale(1, radY / radX);
    vCtx.translate(-cx, -cy);
    vCtx.fillStyle = g;
    vCtx.fillRect(cx - radX, cy - radX, radX * 2, radX * 2);
    vCtx.restore();
  }
  for (let i = 0; i < 110; i++) {
    const y = rand() * size;
    vCtx.fillStyle =
      rand() > 0.45 ? 'rgba(255,255,255,0.14)' : 'rgba(110,110,110,0.14)';
    vCtx.fillRect(0, y, size, 1.0 + rand() * 2.0);
  }

  const configureTex = (canvas: HTMLCanvasElement, isSrgb: boolean): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = maxAnisotropy;
    if (isSrgb) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  };

  return {
    veins: configureTex(veinCanvas, true),
    bump: configureTex(bumpCanvas, false),
    roughness: configureTex(roughCanvas, false),
  };
}

/**
 * Builds an explicit non-indexed, flat-faceted natural hexagonal crystal prism with:
 * - Organic asymmetric prism face widths (no uniform lathe cylinder!)
 * - Crisp micro-beveled vertical corner ridges & shoulder chamfer facets that catch gem highlights
 * - Staggered natural rhombohedral shoulder heights converging to an asymmetric crystal apex
 * - Base-to-tip linear vertex color gradient + subtle per-facet tonal separation
 */
function createNaturalFacetedCrystalGeometry(opts: {
  rad: number;
  shaftH: number;
  tipH: number;
  seed: number;
  profile: CrystalMineralColorProfile;
  radialScale?: number;
  yOffset?: number;
  bevelFrac?: number;
}): THREE.BufferGeometry {
  const {
    rad,
    shaftH,
    tipH,
    seed,
    profile,
    radialScale = 1,
    yOffset = 0,
    bevelFrac = 0.088,
  } = opts;
  const rand = createSeededRng(seed);

  // 6 organic hexagonal corners (consistent for outer shell & scaled inner core when sharing `seed`)
  const cornerXZ: Array<[number, number]> = [];
  const cornerShoulderY: number[] = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3 + (rand() - 0.5) * 0.14;
    const r = rad * (0.88 + rand() * 0.22) * radialScale;
    cornerXZ.push([Math.cos(ang) * r, -Math.sin(ang) * r]);
    cornerShoulderY.push(shaftH * (0.91 + rand() * 0.16));
  }
  const apexX = (rand() - 0.5) * rad * 0.22 * radialScale;
  const apexZ = (rand() - 0.5) * rad * 0.22 * radialScale;
  const totalH = shaftH + tipH;

  // Split each corner into a crisp micro-bevel pair -> 12 ring vertices:
  // Even indices `2*i -> 2*i+1` = wide flat crystal face; odd `2*i+1 -> 2*i+2` = narrow beveled ridge!
  const ringXZ: Array<[number, number]> = [];
  const ringShoulderY: number[] = [];
  const ringU: number[] = [];
  for (let i = 0; i < 6; i++) {
    const curr = cornerXZ[i];
    const next = cornerXZ[(i + 1) % 6];
    // Corner exit (start of main face i)
    const rx = curr[0] + (next[0] - curr[0]) * bevelFrac;
    const rz = curr[1] + (next[1] - curr[1]) * bevelFrac;
    // Next corner approach (end of main face i)
    const lx = next[0] + (curr[0] - next[0]) * bevelFrac;
    const lz = next[1] + (curr[1] - next[1]) * bevelFrac;
    ringXZ.push([rx, rz], [lx, lz]);
    ringShoulderY.push(cornerShoulderY[i], cornerShoulderY[(i + 1) % 6]);
    ringU.push((i + bevelFrac) / 3, (i + 1 - bevelFrac) / 3);
  }

  const chamferH = Math.min(0.055, tipH * 0.085);
  const segCount = ringXZ.length; // 12

  // 4 vertical rings + apex: Root(0), Mid-Shaft(1), Staggered Shoulder(2), Micro-Chamfer(3)
  const makeRing = (
    scaleR: number,
    yFn: (idx: number) => number
  ): Array<{ p: THREE.Vector3; v: number }> =>
    ringXZ.map(([x, z], idx) => {
      const y = yFn(idx);
      return {
        p: new THREE.Vector3(x * scaleR, y + yOffset, z * scaleR),
        v: Math.max(0, Math.min(1, y / totalH)),
      };
    });

  const ring0 = makeRing(0.95, () => 0);
  const ring1 = makeRing(1.015, () => shaftH * 0.5);
  const ring2 = makeRing(1.0, (idx) => ringShoulderY[idx]);
  const ring3 = makeRing(0.942, (idx) => ringShoulderY[idx] + chamferH);
  const apexPt = new THREE.Vector3(apexX, totalH + yOffset, apexZ);

  const rootCol = new THREE.Color(profile.rootHex);
  const midCol = new THREE.Color(profile.midHex);
  const shoulderCol = new THREE.Color(profile.shoulderHex);
  const tipCol = new THREE.Color(profile.tipHex);
  const tmpCol = new THREE.Color();

  const sampleHeightColor = (v: number, faceTint: number, isBevel: boolean): [number, number, number] => {
    if (v < 0.32) {
      tmpCol.copy(rootCol).lerp(midCol, v / 0.32);
    } else if (v < 0.76) {
      tmpCol.copy(midCol).lerp(shoulderCol, (v - 0.32) / 0.44);
    } else {
      tmpCol.copy(shoulderCol).lerp(tipCol, (v - 0.76) / 0.24);
    }
    if (isBevel) {
      tmpCol.lerp(tipCol, 0.26);
    }
    tmpCol.multiplyScalar(faceTint);
    return [tmpCol.r, tmpCol.g, tmpCol.b];
  };

  // Precompute crisp deterministic face tonal separation so adjacent crystal facets gleam distinctly
  const faceTints: number[] = [];
  for (let i = 0; i < segCount; i++) {
    faceTints.push(0.84 + rand() * 0.32);
  }

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const faceN = new THREE.Vector3();

  const pushTri = (
    a: THREE.Vector3,
    b: THREE.Vector3,
    c: THREE.Vector3,
    ua: number,
    va: number,
    ub: number,
    vb: number,
    uc: number,
    vc: number,
    ca: [number, number, number],
    cb: [number, number, number],
    cc: [number, number, number]
  ) => {
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    faceN.crossVectors(ab, ac).normalize();
    if (faceN.lengthSq() < 1e-8) return;

    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(
      faceN.x, faceN.y, faceN.z,
      faceN.x, faceN.y, faceN.z,
      faceN.x, faceN.y, faceN.z
    );
    uvs.push(ua, va, ub, vb, uc, vc);
    colors.push(
      ca[0], ca[1], ca[2],
      cb[0], cb[1], cb[2],
      cc[0], cc[1], cc[2]
    );
  };

  const pushBand = (
    lower: Array<{ p: THREE.Vector3; v: number }>,
    upper: Array<{ p: THREE.Vector3; v: number }>,
    bandTintBoost: number,
    forceBevelHighlight: boolean
  ) => {
    for (let i = 0; i < segCount; i++) {
      const next = (i + 1) % segCount;
      const isBevel = forceBevelHighlight || i % 2 === 1;
      const tint = faceTints[i] * bandTintBoost;
      const u0 = ringU[i];
      const u1 = next === 0 ? 2.0 + bevelFrac / 3 : ringU[next];
      const cA = sampleHeightColor(lower[i].v, tint, isBevel);
      const cB = sampleHeightColor(lower[next].v, tint, isBevel);
      const cC = sampleHeightColor(upper[next].v, tint, isBevel);
      const cD = sampleHeightColor(upper[i].v, tint, isBevel);
      pushTri(lower[i].p, lower[next].p, upper[next].p, u0, lower[i].v, u1, lower[next].v, u1, upper[next].v, cA, cB, cC);
      pushTri(lower[i].p, upper[next].p, upper[i].p, u0, lower[i].v, u1, upper[next].v, u0, upper[i].v, cA, cC, cD);
    }
  };

  pushBand(ring0, ring1, 1.0, false);
  pushBand(ring1, ring2, 1.03, false);
  pushBand(ring2, ring3, 1.18, true);

  // Asymmetric faceted pyramidal termination meeting at apexPt
  for (let i = 0; i < segCount; i++) {
    const next = (i + 1) % segCount;
    const isBevel = i % 2 === 1;
    const tint = faceTints[i] * (isBevel ? 1.2 : 1.08);
    const u0 = ringU[i];
    const u1 = next === 0 ? 2.0 + bevelFrac / 3 : ringU[next];
    const uMid = (u0 + u1) * 0.5;
    const cA = sampleHeightColor(ring3[i].v, tint, isBevel);
    const cB = sampleHeightColor(ring3[next].v, tint, isBevel);
    const cApex = sampleHeightColor(1.0, tint * 1.08, isBevel);
    pushTri(ring3[i].p, ring3[next].p, apexPt, u0, ring3[i].v, u1, ring3[next].v, uMid, 1.0, cA, cB, cApex);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Merges pre-transformed non-indexed crystal BufferGeometries (position/normal/uv/color) into
 * one shared BufferGeometry so dense druzy base needle clusters render in a single draw call.
 */
function mergeTransformedCrystalGeometries(
  entries: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }>
): THREE.BufferGeometry {
  let totalVerts = 0;
  for (const e of entries) {
    totalVerts += e.geo.attributes.position.count;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);
  const normalMat = new THREE.Matrix3();
  const v = new THREE.Vector3();

  let offset = 0;
  for (const { geo, matrix } of entries) {
    normalMat.getNormalMatrix(matrix);
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;
    const colAttr = geo.attributes.color;
    const count = posAttr.count;
    for (let i = 0; i < count; i++) {
      const dst3 = (offset + i) * 3;
      const dst2 = (offset + i) * 2;
      v.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
      positions[dst3] = v.x;
      positions[dst3 + 1] = v.y;
      positions[dst3 + 2] = v.z;

      v.fromBufferAttribute(normAttr, i).applyMatrix3(normalMat).normalize();
      normals[dst3] = v.x;
      normals[dst3 + 1] = v.y;
      normals[dst3 + 2] = v.z;

      uvs[dst2] = uvAttr.getX(i);
      uvs[dst2 + 1] = uvAttr.getY(i);

      colors[dst3] = colAttr.getX(i);
      colors[dst3 + 1] = colAttr.getY(i);
      colors[dst3 + 2] = colAttr.getZ(i);
    }
    offset += count;
    geo.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Builds a high-detail fractured volcanic basalt geode rock bed tucked cleanly INSIDE the
 * octagonal antique-brass specimen bezel (`r <= 1.46m` at `y = 1.04m`, rising in craggy mineral
 * strata to `y = 2.02m`) so there is zero rim clipping and rich rocky material contrast.
 */
function createBasaltGeodeMatrixGeometry(seed: number): THREE.BufferGeometry {
  const rand = createSeededRng(seed);
  const segs = 24;
  const ringDefs = [
    { y: 1.04, r: 1.42, jitterR: 0.03, jitterY: 0.01 },
    { y: 1.24, r: 1.4, jitterR: 0.06, jitterY: 0.04 },
    { y: 1.44, r: 1.32, jitterR: 0.08, jitterY: 0.06 },
    { y: 1.62, r: 1.18, jitterR: 0.09, jitterY: 0.075 },
    { y: 1.78, r: 0.94, jitterR: 0.085, jitterY: 0.07 },
    { y: 1.91, r: 0.62, jitterR: 0.065, jitterY: 0.055 },
    { y: 1.99, r: 0.3, jitterR: 0.04, jitterY: 0.035 },
  ];

  const rings: THREE.Vector3[][] = ringDefs.map((rd, rIdx) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2 + (rIdx % 2) * (Math.PI / segs) * 0.42;
      const ridge =
        Math.sin(ang * 4 + 0.5) * 0.04 +
        Math.cos(ang * 7 - 0.8) * 0.032 +
        (rand() - 0.5) * 2 * rd.jitterR;
      const rad = rIdx === 0 ? Math.min(1.46, rd.r + ridge * 0.45) : rd.r + ridge;
      const y = rd.y + (rand() - 0.5) * 2 * rd.jitterY;
      pts.push(new THREE.Vector3(Math.cos(ang) * rad, y, -Math.sin(ang) * rad));
    }
    return pts;
  });
  const apex = new THREE.Vector3(0, 2.02, 0);

  const basaltShadow = new THREE.Color(0x1f2833);
  const basaltRidge = new THREE.Color(0x3a4758);
  const mineralPatina = new THREE.Color(0x154a42);
  const tmpCol = new THREE.Color();

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const faceN = new THREE.Vector3();

  const pushRockTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    faceN.crossVectors(ab, ac).normalize();
    if (faceN.lengthSq() < 1e-8) return;

    // Rich mineral-slate tonal variation across fractured basalt cliff facets
    const upward = Math.max(0, faceN.y);
    const avgY = (a.y + b.y + c.y) / 3;
    const heightFrac = Math.max(0, Math.min(1, (avgY - 1.04) / 0.98));
    const shade = 0.78 + rand() * 0.4;
    tmpCol.copy(basaltShadow).lerp(basaltRidge, upward * 0.65 + heightFrac * 0.25);
    if (upward > 0.36 && heightFrac > 0.35 && rand() > 0.34) {
      tmpCol.lerp(mineralPatina, 0.42);
    }
    tmpCol.multiplyScalar(shade);

    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    normals.push(
      faceN.x, faceN.y, faceN.z,
      faceN.x, faceN.y, faceN.z,
      faceN.x, faceN.y, faceN.z
    );
    uvs.push(
      a.x * 0.62 + 0.5, a.y * 0.72 + a.z * 0.28,
      b.x * 0.62 + 0.5, b.y * 0.72 + b.z * 0.28,
      c.x * 0.62 + 0.5, c.y * 0.72 + c.z * 0.28
    );
    colors.push(
      tmpCol.r, tmpCol.g, tmpCol.b,
      tmpCol.r, tmpCol.g, tmpCol.b,
      tmpCol.r, tmpCol.g, tmpCol.b
    );
  };

  for (let r = 0; r < rings.length - 1; r++) {
    const lo = rings[r];
    const hi = rings[r + 1];
    for (let i = 0; i < segs; i++) {
      const next = (i + 1) % segs;
      pushRockTri(lo[i], lo[next], hi[next]);
      pushRockTri(lo[i], hi[next], hi[i]);
    }
  }
  const topRing = rings[rings.length - 1];
  for (let i = 0; i < segs; i++) {
    const next = (i + 1) % segs;
    pushRockTri(topRing[i], topRing[next], apex);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeBoundingSphere();
  return geo;
}

function buildSubjectMonumentBuilder(ctx: {
  subjectId: SubjectId;
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  brushedGoldMat: THREE.MeshStandardMaterial;
  darkGraniteMat: THREE.MeshStandardMaterial;
  carvedLimestoneMat: THREE.MeshStandardMaterial;
  accentGlowMat: THREE.MeshStandardMaterial;
  secondaryGlowMat: THREE.MeshStandardMaterial;
  detailMappedMat: THREE.MeshStandardMaterial;
  stoneAlbedoMap: THREE.Texture;
  stoneBumpMap: THREE.Texture | null;
  maxAnisotropy: number;
  moldedPlinthGeo: THREE.BufferGeometry;
  plinthBrassCollarGeo: THREE.BufferGeometry;
  contactShadowGeo: THREE.BufferGeometry;
  contactShadowMat: THREE.Material;
  isSoftwareGl: boolean;
}): (index: number) => THREE.Group {
  const {
    subjectId,
    trackGeo,
    trackMat,
    trackTex,
    brushedGoldMat,
    darkGraniteMat,
    carvedLimestoneMat,
    accentGlowMat,
    secondaryGlowMat,
    detailMappedMat,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    moldedPlinthGeo,
    plinthBrassCollarGeo,
    contactShadowGeo,
    contactShadowMat,
    isSoftwareGl,
  } = ctx;

  // Helper: adds the grounded contact shadow + molded stepped stone-and-brass plinth (`y = 0..1.12m`)
  const addGroundedBase = (group: THREE.Group, useLightStone = false) => {
    const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    shadow.rotation.x = -Math.PI * 0.5;
    shadow.position.y = 0.018;

    const plinth = new THREE.Mesh(
      moldedPlinthGeo,
      useLightStone ? carvedLimestoneMat : darkGraniteMat
    );
    plinth.rotation.y = Math.PI / 8;

    const collar = new THREE.Mesh(plinthBrassCollarGeo, brushedGoldMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.98;

    group.add(shadow, plinth, collar);
  };

  switch (subjectId) {
    case 'ce': {
      // SILICON WAFER & QUANTUM PROCESSOR SPIRE (18 parts — directly replaces the plain box in IMG_2415!)
      const coreShape = new THREE.Shape();
      const s = 0.86;
      const c = 0.22;
      coreShape.moveTo(-s + c, -s);
      coreShape.lineTo(s - c, -s);
      coreShape.lineTo(s, -s + c);
      coreShape.lineTo(s, s - c);
      coreShape.lineTo(s - c, s);
      coreShape.lineTo(-s + c, s);
      coreShape.lineTo(-s, s - c);
      coreShape.lineTo(-s, -s + c);
      coreShape.closePath();

      const waferTowerGeo = trackGeo(
        new THREE.BoxGeometry(1.56, 4.45, 1.56)
      );
      const cornerRibGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.105, 4.55, 8));
      const louverCollarGeo = trackGeo(
        new THREE.ExtrudeGeometry(coreShape, {
          depth: 0.1,
          bevelEnabled: true,
          bevelThickness: 0.03,
          bevelSize: 0.03,
          bevelSegments: 2,
        })
      );
      louverCollarGeo.rotateX(Math.PI * 0.5);

      const conduitCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.55, 0.85, 0),
        new THREE.Vector3(1.42, 2.1, 0),
        new THREE.Vector3(1.02, 3.4, 0),
        new THREE.Vector3(0.88, 5.3, 0),
      ]);
      const conduitGeo = trackGeo(new THREE.TubeGeometry(conduitCurve, 18, 0.055, 8, false));
      const terminalPylonGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.85, 6));
      const terminalOrbGeo = trackGeo(new THREE.OctahedronGeometry(0.16, 0));
      const crownCapGeo = trackGeo(new THREE.CylinderGeometry(0.95, 1.18, 0.34, 8));
      const dieCoreGeo = trackGeo(new THREE.OctahedronGeometry(0.56, 0));
      const dieCageGeo = trackGeo(new THREE.IcosahedronGeometry(0.82, 0));
      const cageWireMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf3c979,
          roughness: 0.2,
          metalness: 0.88,
          wireframe: true,
        })
      );
      const gyroRingOuterGeo = trackGeo(new THREE.TorusGeometry(1.28, 0.055, 10, 36));
      const gyroRingInnerGeo = trackGeo(new THREE.TorusGeometry(0.98, 0.045, 10, 32));

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, false);

        // Microprocessor IC lithography tower (`detailMappedMat` carries gold/cyan silicon wafer circuits!)
        const tower = new THREE.Mesh(waferTowerGeo, detailMappedMat);
        tower.position.y = 3.32;
        g.add(tower);

        // 4 Brushed-Gold Structural Corner Bus Columns
        for (const [cx, cz] of [
          [-0.78, -0.78],
          [0.78, -0.78],
          [-0.78, 0.78],
          [0.78, 0.78],
        ]) {
          const rib = new THREE.Mesh(cornerRibGeo, brushedGoldMat);
          rib.position.set(cx, 3.34, cz);
          g.add(rib);
        }

        // 4 Tiered Anodized Gold Heat-Dissipation Cooling Fin Collars
        for (const ly of [1.85, 2.82, 3.78, 4.74]) {
          const fin = new THREE.Mesh(louverCollarGeo, brushedGoldMat);
          fin.position.y = ly;
          g.add(fin);
        }

        // 4 Sweeping 3D Optical Data Conduits + Base Bus Terminal Pylons
        for (let q = 0; q < 4; q++) {
          const arm = new THREE.Group();
          arm.rotation.y = q * Math.PI * 0.5;
          const conduit = new THREE.Mesh(
            conduitGeo,
            q % 2 === 0 ? accentGlowMat : secondaryGlowMat
          );
          const pylon = new THREE.Mesh(terminalPylonGeo, darkGraniteMat);
          pylon.position.set(1.58, 0.56, 0);
          const orb = new THREE.Mesh(
            terminalOrbGeo,
            q % 2 === 0 ? secondaryGlowMat : accentGlowMat
          );
          orb.position.set(1.58, 1.08, 0);
          arm.add(conduit, pylon, orb);
          g.add(arm);
        }

        // Stepped Processor Crown + Levitating Dual-Gimbal Quantum Clock Die
        const crown = new THREE.Mesh(crownCapGeo, brushedGoldMat);
        crown.position.y = 5.68;
        crown.rotation.y = Math.PI / 8;

        const dieCore = new THREE.Mesh(dieCoreGeo, secondaryGlowMat);
        dieCore.position.y = 6.72;
        dieCore.rotation.y = index * 0.5;

        const dieCage = new THREE.Mesh(dieCageGeo, cageWireMat);
        dieCage.position.y = 6.72;
        dieCage.rotation.set(0.3, index * 0.4, 0.2);

        const ringA = new THREE.Mesh(gyroRingOuterGeo, brushedGoldMat);
        ringA.position.y = 6.72;
        ringA.rotation.set(0.62, index * 0.45, 0.28);

        const ringB = new THREE.Mesh(gyroRingInnerGeo, secondaryGlowMat);
        ringB.position.y = 6.72;
        ringB.rotation.set(-0.55, -index * 0.35, 0.45);

        g.add(crown, dieCore, dieCage, ringA, ringB);
        return g;
      };
    }

    case 'cs': {
      // ALGORITHMIC ASTROLABE & SAPPHIRE DATA RELIQUARY (17 parts — directly replaces the plain blue cone in IMG_2414!)
      const reliquaryShaftGeo = trackGeo(new THREE.CylinderGeometry(0.64, 0.88, 3.85, 6));
      const buttressShape = new THREE.Shape();
      buttressShape.moveTo(0, 0);
      buttressShape.lineTo(0.82, 0);
      buttressShape.quadraticCurveTo(0.45, 1.25, 0.16, 2.65);
      buttressShape.lineTo(0, 2.85);
      buttressShape.closePath();
      const buttressFinGeo = trackGeo(
        new THREE.ExtrudeGeometry(buttressShape, {
          depth: 0.12,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.025,
          bevelSegments: 2,
        })
      );
      buttressFinGeo.translate(0, 0, -0.06);

      const capitalCrownGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.66, 0),
            new THREE.Vector2(1.06, 0.36),
            new THREE.Vector2(1.14, 0.54),
            new THREE.Vector2(0, 0.54),
          ],
          6
        )
      );
      const innerOctaGeo = trackGeo(new THREE.OctahedronGeometry(0.62, 0));
      const outerPolyWireMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf3c979,
          roughness: 0.22,
          metalness: 0.88,
          wireframe: true,
        })
      );
      const outerDodecaGeo = trackGeo(new THREE.DodecahedronGeometry(0.96, 0));
      const gimbalLargeGeo = trackGeo(new THREE.TorusGeometry(1.48, 0.055, 10, 40));
      const gimbalMidGeo = trackGeo(new THREE.TorusGeometry(1.22, 0.045, 10, 36));
      const orbitalNodeGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, false);

        // Engraved Sapphire & Binary-Graph Circuit Column (`detailMappedMat`)
        const shaft = new THREE.Mesh(reliquaryShaftGeo, detailMappedMat);
        shaft.position.y = 3.02;
        shaft.castShadow = !isSoftwareGl;
        g.add(shaft);

        // 4 Beveled Brushed-Gold Gothic Flying Buttress Fins + Glowing Cyan Node Jewels
        for (let b = 0; b < 4; b++) {
          const finWrap = new THREE.Group();
          finWrap.rotation.y = b * Math.PI * 0.5 + Math.PI * 0.25;
          const fin = new THREE.Mesh(buttressFinGeo, brushedGoldMat);
          fin.position.set(0.68, 1.08, 0);
          const nodeOrb = new THREE.Mesh(orbitalNodeGeo, accentGlowMat);
          nodeOrb.position.set(1.42, 1.32, 0);
          finWrap.add(fin, nodeOrb);
          g.add(finWrap);
        }

        // Hexagonal Flared Astrolabe Capital
        const capital = new THREE.Mesh(capitalCrownGeo, brushedGoldMat);
        capital.position.y = 4.92;
        g.add(capital);

        // Nested Polyhedral Quantum Core + 3 Intersecting Gimbal Rings + Orbiting Data Nodes
        const coreY = 6.65;
        const innerCore = new THREE.Mesh(innerOctaGeo, accentGlowMat);
        innerCore.position.y = coreY;
        innerCore.rotation.y = index * 0.6;

        const outerCage = new THREE.Mesh(outerDodecaGeo, outerPolyWireMat);
        outerCage.position.y = coreY;
        outerCage.rotation.set(0.25, index * 0.4, 0.35);

        const gimA = new THREE.Mesh(gimbalLargeGeo, brushedGoldMat);
        gimA.position.y = coreY;
        gimA.rotation.set(0.45, index * 0.5, 0.2);

        const gimB = new THREE.Mesh(gimbalMidGeo, accentGlowMat);
        gimB.position.y = coreY;
        gimB.rotation.set(-0.72, -index * 0.35, 0.48);

        const gimC = new THREE.Mesh(gimbalLargeGeo, secondaryGlowMat);
        gimC.position.y = coreY;
        gimC.rotation.set(1.38, index * 0.25, -0.32);

        for (let n = 0; n < 3; n++) {
          const na = (n / 3) * Math.PI * 2 + index;
          const sat = new THREE.Mesh(
            orbitalNodeGeo,
            n % 2 === 0 ? secondaryGlowMat : accentGlowMat
          );
          sat.position.set(
            Math.cos(na) * 1.48,
            coreY + Math.sin(na * 1.5) * 0.38,
            Math.sin(na) * 1.48
          );
          g.add(sat);
        }

        g.add(innerCore, outerCage, gimA, gimB, gimC);
        return g;
      };
    }

    case 'ee': {
      // MUSEUM-GRADE WARDENCLYFFE HIGH-VOLTAGE TESLA RESONATOR & FORKED PLASMA DISCHARGE TOWER
      const glazedPorcelainMat = trackMat(
        isSoftwareGl
          ? new THREE.MeshStandardMaterial({
              color: 0xd8e4ef,
              roughness: 0.18,
              metalness: 0.1,
            })
          : new THREE.MeshPhysicalMaterial({
              color: 0xdce7f2,
              roughness: 0.16,
              metalness: 0.04,
              clearcoat: 1.0,
              clearcoatRoughness: 0.06,
              ior: 1.54,
            })
      );
      const eboniteMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x1e2430,
          roughness: 0.42,
          metalness: 0.22,
        })
      );
      const copperMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xdc7a42,
          roughness: 0.2,
          metalness: 0.9,
          emissive: new THREE.Color(0x522108),
          emissiveIntensity: 0.22,
        })
      );
      const chromeToroidMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe6edf5,
          roughness: 0.12,
          metalness: 0.94,
          emissive: new THREE.Color(0x1f2b42),
          emissiveIntensity: 0.18,
        })
      );
      const lightningCoreMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf8fafc,
          toneMapped: false,
        })
      );
      const lightningHaloMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x7c8cf8,
          transparent: true,
          opacity: 0.44,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        })
      );
      const coronaTipGlowMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xc4b5fd,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        })
      );

      // 1. Octagonal Ebonite Capacitor Deck seated cleanly inside the plinth brass collar (`y = 1.12m`)
      const capDeckGeo = trackGeo(new THREE.CylinderGeometry(1.54, 1.58, 0.12, 8));

      // 2. Smooth Curved Multi-Bell Glazed Ceramic High-Voltage Porcelain Stand-Off Insulator
      //    True rounded petticoat skirts (replaces jagged low-poly white sawtooth zigzag!)
      const shedPts: THREE.Vector2[] = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.18, 0.0),
        new THREE.Vector2(0.15, 0.06),
      ];
      const shedCount = 5;
      for (let s = 0; s < shedCount; s++) {
        const y0 = 0.06 + s * 0.31;
        shedPts.push(
          new THREE.Vector2(0.13, y0 + 0.03),
          new THREE.Vector2(0.18, y0 + 0.08),
          new THREE.Vector2(0.245, y0 + 0.13),
          new THREE.Vector2(0.255, y0 + 0.17),
          new THREE.Vector2(0.21, y0 + 0.22),
          new THREE.Vector2(0.13, y0 + 0.26)
        );
      }
      shedPts.push(new THREE.Vector2(0.14, 1.66), new THREE.Vector2(0.0, 1.66));
      const bushingGeo = trackGeo(new THREE.LatheGeometry(shedPts, 24));
      const bushingBaseFlangeGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.12, 12));
      const bushingTopCapGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.16, 0.0),
            new THREE.Vector2(0.17, 0.08),
            new THREE.Vector2(0.11, 0.14),
            new THREE.Vector2(0.13, 0.21),
            new THREE.Vector2(0.0, 0.23),
          ],
          14
        )
      );

      // 3. True 4-Turn Conical Helical Brushed-Copper Primary Induction Coil + 4 Insulated Standoff Posts
      const primaryHelixPts: THREE.Vector3[] = [];
      const primaryTurns = 3.75;
      const helixSamples = 72;
      for (let i = 0; i <= helixSamples; i++) {
        const t = i / helixSamples;
        const ang = t * primaryTurns * Math.PI * 2;
        const r = 1.42 - t * 0.36;
        const y = 1.24 + t * 0.78;
        primaryHelixPts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
      }
      const primaryHelixGeo = trackGeo(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(primaryHelixPts), 84, 0.046, 8, false)
      );
      const primaryPostGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.058, 0.96, 8));
      const primaryPostCapGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.07, 8));

      // 4. Helically-Wound Copper Secondary Resonator Column + 3D Machined Brass Tap Collars
      const resonatorCoilGeo = trackGeo(new THREE.CylinderGeometry(0.5, 0.6, 3.68, 24));
      const tapCollarGeo = trackGeo(new THREE.TorusGeometry(0.57, 0.052, 10, 28));
      const topTapCollarGeo = trackGeo(new THREE.TorusGeometry(0.53, 0.052, 10, 28));

      // Heavy copper feeder busbar anchored cleanly from the brass bushing terminal cap (`r=1.30, y=2.92`)
      // straight into the upper resonator brass tap collar (`r=0.54, y=4.34`)!
      const busbarCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.3, 2.94, 0),
        new THREE.Vector3(1.26, 3.45, 0),
        new THREE.Vector3(0.95, 4.02, 0),
        new THREE.Vector3(0.53, 4.34, 0),
      ]);
      const busbarGeo = trackGeo(new THREE.TubeGeometry(busbarCurve, 18, 0.036, 8, false));
      const busbarLugGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 8));

      // 5. Sculpted Wardenclyffe Dual-Toroid Discharge Crown + Neck Struts + Breakout Electrodes + Spire Rod
      const neckFlangeGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.56, 0.0),
            new THREE.Vector2(0.42, 0.24),
            new THREE.Vector2(0.36, 0.56),
            new THREE.Vector2(0.58, 0.72),
            new THREE.Vector2(0.0, 0.72),
          ],
          18
        )
      );
      const lowerToroidGeo = trackGeo(new THREE.TorusGeometry(1.04, 0.22, 16, 40));
      const upperToroidGeo = trackGeo(new THREE.TorusGeometry(1.32, 0.3, 18, 44));
      const toroidStrutGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.044, 0.62, 8));
      const crownCupolaGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.74, 0.0),
            new THREE.Vector2(0.68, 0.22),
            new THREE.Vector2(0.52, 0.44),
            new THREE.Vector2(0.24, 0.58),
            new THREE.Vector2(0.08, 0.66),
            new THREE.Vector2(0.045, 1.38),
            new THREE.Vector2(0.0, 1.54),
          ],
          18
        )
      );
      const coronaOrbGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 10));
      const electrodeConeGeo = trackGeo(new THREE.ConeGeometry(0.075, 0.34, 10));
      electrodeConeGeo.rotateZ(-Math.PI * 0.5);
      const electrodeGlowGeo = trackGeo(new THREE.SphereGeometry(0.09, 10, 8));

      // 6. 3 Distinct Multi-Branch Jagged 3D Fractal Lightning Discharge Variants (ZERO smooth bug antennae!)
      //    Two erupt dramatically upward/outward from machined side breakout electrodes (`r=1.68, y=5.86`);
      //    one erupts jaggedly upward from the vertical Wardenclyffe corona finial rod (`r=0, y=7.25`)!
      const boltVariants = [
        createFractalLightning3DGeometries({
          seed: 44109,
          startX: 1.66,
          startY: 5.86,
          endX: 2.32,
          endY: 7.45,
          subdivisions: 4,
          zSpread: 0.34,
        }),
        createFractalLightning3DGeometries({
          seed: 78231,
          startX: 1.66,
          startY: 5.86,
          endX: 2.18,
          endY: 7.62,
          subdivisions: 4,
          zSpread: 0.36,
        }),
        createFractalLightning3DGeometries({
          seed: 91367,
          startX: 0.0,
          startY: 7.22,
          endX: 0.68,
          endY: 8.68,
          subdivisions: 4,
          zSpread: 0.32,
        }),
      ].map((b) => ({
        coreGeo: trackGeo(b.coreGeo),
        haloGeo: trackGeo(b.haloGeo),
      }));

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, false);

        // Octagonal ebonite capacitor deck plate atop plinth
        const capDeck = new THREE.Mesh(capDeckGeo, eboniteMat);
        capDeck.position.y = 1.12;
        capDeck.rotation.y = Math.PI / 8;
        g.add(capDeck);

        // 4-Turn Helical Copper Primary Coil + 4 Insulated Vertical Standoff Supports
        const primaryHelix = new THREE.Mesh(primaryHelixGeo, copperMat);
        g.add(primaryHelix);
        for (let p = 0; p < 4; p++) {
          const pa = p * Math.PI * 0.5 + Math.PI * 0.25;
          const post = new THREE.Mesh(primaryPostGeo, eboniteMat);
          post.position.set(Math.cos(pa) * 1.24, 1.62, Math.sin(pa) * 1.24);
          const pCap = new THREE.Mesh(primaryPostCapGeo, brushedGoldMat);
          pCap.position.set(Math.cos(pa) * 1.24, 2.1, Math.sin(pa) * 1.24);
          g.add(post, pCap);
        }

        // Helically-Wound Copper Secondary Resonator Column + 3D Protruding Brass Tap Collars
        const resonator = new THREE.Mesh(resonatorCoilGeo, detailMappedMat);
        resonator.position.y = 3.04;
        g.add(resonator);

        for (const [cy, collarGeo] of [
          [1.36, tapCollarGeo],
          [3.04, tapCollarGeo],
          [4.34, topTapCollarGeo],
        ] as const) {
          const cRing = new THREE.Mesh(collarGeo, brushedGoldMat);
          cRing.rotation.x = Math.PI * 0.5;
          cRing.position.y = cy;
          g.add(cRing);
        }

        // 3 Smooth Glazed-Ceramic Bell-Shed Porcelain Bushings seated cleanly inside the plinth rim (`r=1.30m`)
        // with cast-brass base flanges, machined HV terminal caps, and flanged copper feeder busbars
        for (let b = 0; b < 3; b++) {
          const arm = new THREE.Group();
          arm.rotation.y = (b / 3) * Math.PI * 2 + index * 0.35;

          const baseFlange = new THREE.Mesh(bushingBaseFlangeGeo, brushedGoldMat);
          baseFlange.position.set(1.3, 1.18, 0);

          const bushing = new THREE.Mesh(bushingGeo, glazedPorcelainMat);
          bushing.position.set(1.3, 1.22, 0);

          const topCap = new THREE.Mesh(bushingTopCapGeo, brushedGoldMat);
          topCap.position.set(1.3, 2.86, 0);

          const busbar = new THREE.Mesh(busbarGeo, copperMat);

          const tapLug = new THREE.Mesh(busbarLugGeo, brushedGoldMat);
          tapLug.position.set(0.54, 4.34, 0);

          arm.add(baseFlange, bushing, topCap, busbar, tapLug);
          g.add(arm);
        }

        // Sculpted Wardenclyffe Neck, Dual Discharge Toroids, Structural Struts & Vertical Corona Spire
        const neck = new THREE.Mesh(neckFlangeGeo, brushedGoldMat);
        neck.position.y = 4.78;

        const lowToroid = new THREE.Mesh(lowerToroidGeo, brushedGoldMat);
        lowToroid.rotation.x = Math.PI * 0.5;
        lowToroid.position.y = 5.22;

        const hiToroid = new THREE.Mesh(upperToroidGeo, chromeToroidMat);
        hiToroid.rotation.x = Math.PI * 0.5;
        hiToroid.position.y = 5.84;

        for (let s = 0; s < 6; s++) {
          const sa = (s / 6) * Math.PI * 2;
          const strut = new THREE.Mesh(toroidStrutGeo, brushedGoldMat);
          strut.position.set(Math.cos(sa) * 0.92, 5.52, Math.sin(sa) * 0.92);
          strut.rotation.z = -Math.cos(sa) * 0.24;
          strut.rotation.x = Math.sin(sa) * 0.24;
          g.add(strut);
        }

        const cupola = new THREE.Mesh(crownCupolaGeo, brushedGoldMat);
        cupola.position.y = 5.76;

        const topCoronaOrb = new THREE.Mesh(coronaOrbGeo, coronaTipGlowMat);
        topCoronaOrb.position.y = 7.26;

        g.add(neck, lowToroid, hiToroid, cupola, topCoronaOrb);

        // 3 Machined Brass Breakout Electrodes + Sharp Multi-Branch 3D Fractal Lightning Discharges
        for (let e = 0; e < 3; e++) {
          const yaw = (e / 3) * Math.PI * 2 + index * 0.78;
          const electrodeMount = new THREE.Group();
          electrodeMount.rotation.y = yaw;
          const spike = new THREE.Mesh(electrodeConeGeo, brushedGoldMat);
          spike.position.set(1.56, 5.86, 0);
          const sparkGlow = new THREE.Mesh(electrodeGlowGeo, coronaTipGlowMat);
          sparkGlow.position.set(1.7, 5.86, 0);
          electrodeMount.add(spike, sparkGlow);
          g.add(electrodeMount);
        }

        // Attach 3 sharp jagged multi-branch fractal 3D lightning discharges (2 lateral + 1 zenith spire)
        for (let a = 0; a < 3; a++) {
          const baseYaw =
            a < 2 ? (a / 3) * Math.PI * 2 + index * 0.78 : index * 1.15 + 0.4;
          const arcWrap = new THREE.Group();
          arcWrap.rotation.y = baseYaw;
          arcWrap.userData.eeLightningArc = {
            phase: index * 1.73 + a * 2.41,
            baseYaw,
            slot: a,
          };
          const variant = boltVariants[a];
          arcWrap.add(
            new THREE.Mesh(variant.coreGeo, lightningCoreMat),
            new THREE.Mesh(variant.haloGeo, lightningHaloMat)
          );
          g.add(arcWrap);
        }

        return g;
      };
    }

    case 'biology': {
      // BOTANICAL CONSERVATORY DOUBLE-HELIX ARCH & BIOLUMINESCENT CASCADE SHRINE (18 parts)
      const waterPoolMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          roughness: 0.16,
          metalness: 0.18,
          emissive: new THREE.Color(0x059669),
          emissiveIntensity: 0.48,
          transparent: true,
          opacity: 0.84,
        })
      );

      const basinRimGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(2.65, 0.0),
            new THREE.Vector2(2.72, 0.38),
            new THREE.Vector2(2.38, 0.54),
            new THREE.Vector2(2.26, 0.18),
            new THREE.Vector2(0.0, 0.18),
          ],
          20
        )
      );
      const poolDiscGeo = trackGeo(new THREE.CircleGeometry(2.34, 20));
      const flutedPillarGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.68, 0),
            new THREE.Vector2(0.54, 0.45),
            new THREE.Vector2(0.46, 4.35),
            new THREE.Vector2(0.66, 4.78),
            new THREE.Vector2(0, 4.78),
          ],
          12
        )
      );

      // Pointed Gothic Conservatory Arch Crown (`TubeGeometry`)
      const leftArchCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-1.55, 5.05, 0),
        new THREE.Vector3(-1.32, 6.45, 0),
        new THREE.Vector3(0, 7.05, 0)
      );
      const rightArchCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(1.55, 5.05, 0),
        new THREE.Vector3(1.32, 6.45, 0),
        new THREE.Vector3(0, 7.05, 0)
      );
      const leftArchGeo = trackGeo(new THREE.TubeGeometry(leftArchCurve, 16, 0.28, 8, false));
      const rightArchGeo = trackGeo(new THREE.TubeGeometry(rightArchCurve, 16, 0.28, 8, false));

      // 3D DNA Double-Helix Vine wrapping vertically inside the waterfall sanctuary!
      const helixPtsA: THREE.Vector3[] = [];
      const helixPtsB: THREE.Vector3[] = [];
      for (let s = 0; s <= 28; s++) {
        const u = s / 28;
        const ang = u * Math.PI * 3.5;
        const y = 0.55 + u * 4.85;
        helixPtsA.push(new THREE.Vector3(Math.cos(ang) * 0.62, y, Math.sin(ang) * 0.36));
        helixPtsB.push(
          new THREE.Vector3(Math.cos(ang + Math.PI) * 0.62, y, Math.sin(ang + Math.PI) * 0.36)
        );
      }
      const helixGeoA = trackGeo(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsA), 32, 0.055, 8, false)
      );
      const helixGeoB = trackGeo(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPtsB), 32, 0.055, 8, false)
      );
      const rungGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 1.2, 6));
      rungGeo.rotateZ(Math.PI * 0.5);

      const cascadeVeilGeo = trackGeo(new THREE.BoxGeometry(2.05, 4.85, 0.12));
      const seedSphereGeo = trackGeo(new THREE.OctahedronGeometry(0.38, 1));
      const haloRingGeo = trackGeo(new THREE.TorusGeometry(0.76, 0.055, 10, 28));

      return (index: number) => {
        const g = new THREE.Group();
        const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
        shadow.rotation.x = -Math.PI * 0.5;
        shadow.position.y = 0.018;

        const basin = new THREE.Mesh(basinRimGeo, carvedLimestoneMat);
        const pool = new THREE.Mesh(poolDiscGeo, waterPoolMat);
        pool.rotation.x = -Math.PI * 0.5;
        pool.position.y = 0.36;

        const lPillar = new THREE.Mesh(flutedPillarGeo, detailMappedMat);
        lPillar.position.set(-1.55, 0.32, 0);
        const rPillar = new THREE.Mesh(flutedPillarGeo, detailMappedMat);
        rPillar.position.set(1.55, 0.32, 0);

        const lArch = new THREE.Mesh(leftArchGeo, carvedLimestoneMat);
        const rArch = new THREE.Mesh(rightArchGeo, carvedLimestoneMat);

        const cascade = new THREE.Mesh(cascadeVeilGeo, waterPoolMat);
        cascade.position.set(0, 2.78, -0.08);

        // 3D DNA Double Helix + Base-Pair Rungs
        const strandA = new THREE.Mesh(helixGeoA, accentGlowMat);
        const strandB = new THREE.Mesh(helixGeoB, brushedGoldMat);
        g.add(shadow, basin, pool, lPillar, rPillar, lArch, rArch, cascade, strandA, strandB);

        for (let r = 1; r <= 7; r++) {
          const u = r / 8;
          const ang = u * Math.PI * 3.5;
          const rung = new THREE.Mesh(rungGeo, brushedGoldMat);
          rung.position.set(0, 0.55 + u * 4.85, 0);
          rung.rotation.y = -ang * 0.6;
          g.add(rung);
        }

        const apexSeed = new THREE.Mesh(seedSphereGeo, accentGlowMat);
        apexSeed.position.set(0, 6.05, 0);
        apexSeed.rotation.y = index * 0.5;

        const apexHalo = new THREE.Mesh(haloRingGeo, brushedGoldMat);
        apexHalo.position.set(0, 6.05, 0);
        apexHalo.rotation.y = index * 0.3;

        g.add(apexSeed, apexHalo);
        return g;
      };
    }

    case 'chemistry': {
      // MUSEUM-GRADE ALCHEMICAL GEODE & FACETED MINERAL CLUSTER SHRINE
      type MineralKind = 'emerald' | 'aqua' | 'amethyst';

      const crystalTex = createChemistryCrystalTextureSet(maxAnisotropy);
      trackTex(crystalTex.veins);
      trackTex(crystalTex.bump);
      trackTex(crystalTex.roughness);

      const shellProfiles: Record<MineralKind, CrystalMineralColorProfile> = {
        emerald: {
          rootHex: 0x021711,
          midHex: 0x03543a,
          shoulderHex: 0x058f5e,
          tipHex: 0x2de09c,
        },
        aqua: {
          rootHex: 0x031824,
          midHex: 0x06566e,
          shoulderHex: 0x0898b0,
          tipHex: 0x45e3f7,
        },
        amethyst: {
          rootHex: 0x120424,
          midHex: 0x431282,
          shoulderHex: 0x7328e0,
          tipHex: 0xc084fc,
        },
      };

      const coreProfiles: Record<MineralKind, CrystalMineralColorProfile> = {
        emerald: {
          rootHex: 0x011f16,
          midHex: 0x059669,
          shoulderHex: 0x10cf8a,
          tipHex: 0x5ef5bd,
        },
        aqua: {
          rootHex: 0x022430,
          midHex: 0x0891b2,
          shoulderHex: 0x22d3ee,
          tipHex: 0x7ceefb,
        },
        amethyst: {
          rootHex: 0x1e073d,
          midHex: 0x7e22ce,
          shoulderHex: 0xa855f7,
          tipHex: 0xd8b4fe,
        },
      };

      const makeCrystalShellMat = (
        emissiveHex: number,
        sheenHex: number,
        opacity: number,
        opaqueDruzy: boolean
      ) =>
        trackMat(
          isSoftwareGl
            ? new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                map: crystalTex.veins,
                roughness: opaqueDruzy ? 0.16 : 0.14,
                metalness: 0.12,
                emissive: new THREE.Color(emissiveHex),
                emissiveIntensity: opaqueDruzy ? 0.32 : 0.26,
                transparent: !opaqueDruzy,
                opacity: opaqueDruzy ? 1.0 : Math.min(0.88, opacity + 0.04),
                depthWrite: opaqueDruzy,
              })
            : new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                vertexColors: true,
                map: crystalTex.veins,
                bumpMap: crystalTex.bump,
                bumpScale: 0.034,
                roughnessMap: crystalTex.roughness,
                roughness: opaqueDruzy ? 0.16 : 0.12,
                metalness: 0.05,
                clearcoat: 1.0,
                clearcoatRoughness: 0.03,
                ior: 1.58,
                reflectivity: 1.0,
                sheen: 0.48,
                sheenRoughness: 0.18,
                sheenColor: new THREE.Color(sheenHex),
                emissive: new THREE.Color(emissiveHex),
                emissiveIntensity: opaqueDruzy ? 0.3 : 0.24,
                transparent: !opaqueDruzy,
                opacity: opaqueDruzy ? 1.0 : opacity,
                depthWrite: opaqueDruzy,
                side: THREE.FrontSide,
              })
        );

      const makeCrystalCoreMat = (emissiveHex: number, emissiveIntensity: number) =>
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            roughness: 0.22,
            metalness: 0.04,
            emissive: new THREE.Color(emissiveHex),
            emissiveIntensity,
          })
        );

      const shellMats: Record<MineralKind, THREE.Material> = {
        emerald: makeCrystalShellMat(0x044c36, 0x34d399, 0.82, false),
        aqua: makeCrystalShellMat(0x085266, 0x67e8f9, 0.82, false),
        amethyst: makeCrystalShellMat(0x3b0f7a, 0xc084fc, 0.84, false),
      };
      const druzyMats: Record<MineralKind, THREE.Material> = {
        emerald: makeCrystalShellMat(0x044c36, 0x34d399, 1.0, true),
        aqua: makeCrystalShellMat(0x085266, 0x67e8f9, 1.0, true),
        amethyst: makeCrystalShellMat(0x3b0f7a, 0xc084fc, 1.0, true),
      };
      const coreMats: Record<MineralKind, THREE.Material> = {
        emerald: makeCrystalCoreMat(0x059669, 0.82),
        aqua: makeCrystalCoreMat(0x0ea5c6, 0.78),
        amethyst: makeCrystalCoreMat(0x9333ea, 0.78),
      };
      const makeNodeJewelMat = (colorHex: number, emissiveHex: number) =>
        trackMat(
          new THREE.MeshStandardMaterial({
            color: colorHex,
            roughness: 0.12,
            metalness: 0.14,
            flatShading: true,
            emissive: new THREE.Color(emissiveHex),
            emissiveIntensity: 0.88,
          })
        );
      const nodeJewelMats: Record<MineralKind, THREE.Material> = {
        emerald: makeNodeJewelMat(0x10b981, 0x059669),
        aqua: makeNodeJewelMat(0x22d3ee, 0x0891b2),
        amethyst: makeNodeJewelMat(0xa855f7, 0x7e22ce),
      };

      const basaltMatrixMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: true,
          map: stoneAlbedoMap,
          bumpMap: stoneBumpMap,
          bumpScale: 0.062,
          roughness: 0.84,
          metalness: 0.08,
          emissive: new THREE.Color(0x112126),
          emissiveIntensity: 0.3,
        })
      );

      // 1. Fractured Volcanic Basalt Geode Matrix Bed + Full-Perimeter Octagonal Brass Specimen Bezel
      //    Bezel inscribed radius (`1.64 * cos(PI/8) = 1.515m`) cleanly encloses the basalt base (`<= 1.46m`)!
      const basaltMatrixGeo = trackGeo(createBasaltGeodeMatrixGeometry(73419));
      const plinthBezelGeo = trackGeo(new THREE.CylinderGeometry(1.64, 1.7, 0.13, 8));

      // 2. 8 Dual-Layer Hero & Secondary Faceted Natural Crystal Spires
      //    Every spire's outer surface stays <= 1.52m radially at orbital height (y >= 3.65m),
      //    leaving >= 0.38m clean air gap inside the horizontal R=2.04..2.16m astrolabe orbital ring!
      const heroSpireDefs: Array<{
        rad: number;
        shaftH: number;
        tipH: number;
        x: number;
        y: number;
        z: number;
        rx: number;
        ry: number;
        rz: number;
        kind: MineralKind;
        seed: number;
      }> = [
        // Hero central emerald monolith
        { rad: 0.45, shaftH: 3.92, tipH: 1.38, x: 0.0, y: 1.18, z: 0.0, rx: 0.03, ry: 0.18, rz: -0.025, kind: 'emerald', seed: 1011 },
        // Tall flanking emerald spire (back-right)
        { rad: 0.34, shaftH: 3.08, tipH: 1.12, x: 0.56, y: 1.14, z: -0.26, rx: -0.085, ry: 0.84, rz: -0.135, kind: 'emerald', seed: 2023 },
        // Tall flanking aquamarine spire (front-left)
        { rad: 0.32, shaftH: 2.82, tipH: 1.04, x: -0.54, y: 1.14, z: 0.3, rx: 0.105, ry: 1.62, rz: 0.135, kind: 'aqua', seed: 3037 },
        // Mid royal amethyst accent spire (front-right)
        { rad: 0.29, shaftH: 2.38, tipH: 0.9, x: 0.32, y: 1.12, z: 0.58, rx: 0.16, ry: 2.38, rz: -0.08, kind: 'amethyst', seed: 4051 },
        // Mid emerald spire (back-left)
        { rad: 0.27, shaftH: 2.14, tipH: 0.82, x: -0.38, y: 1.12, z: -0.54, rx: -0.155, ry: 3.15, rz: 0.095, kind: 'emerald', seed: 5063 },
        // Lower flanking aquamarine spire (right)
        { rad: 0.22, shaftH: 1.58, tipH: 0.64, x: 0.72, y: 1.08, z: 0.28, rx: 0.11, ry: 4.02, rz: -0.22, kind: 'aqua', seed: 6079 },
        // Lower royal amethyst spire (left)
        { rad: 0.21, shaftH: 1.5, tipH: 0.6, x: -0.7, y: 1.08, z: -0.28, rx: -0.1, ry: 4.88, rz: 0.22, kind: 'amethyst', seed: 7093 },
        // Front center-left emerald spire
        { rad: 0.21, shaftH: 1.44, tipH: 0.56, x: -0.14, y: 1.1, z: 0.68, rx: 0.21, ry: 5.54, rz: 0.04, kind: 'emerald', seed: 8111 },
      ];

      const heroSpireMeshes = heroSpireDefs.map((sp) => ({
        ...sp,
        shellGeo: trackGeo(
          createNaturalFacetedCrystalGeometry({
            rad: sp.rad,
            shaftH: sp.shaftH,
            tipH: sp.tipH,
            seed: sp.seed,
            profile: shellProfiles[sp.kind],
          })
        ),
        coreGeo: trackGeo(
          createNaturalFacetedCrystalGeometry({
            rad: sp.rad,
            shaftH: sp.shaftH * 0.86,
            tipH: sp.tipH * 0.82,
            seed: sp.seed,
            profile: coreProfiles[sp.kind],
            radialScale: 0.62,
            yOffset: 0.14,
            bevelFrac: 0.06,
          })
        ),
      }));

      // 3. 18 Multi-Scale Base Druzy Crystal Needles erupting organically out of the basalt matrix
      //    Merged per mineral kind (just 3 draw calls total!) for rich silhouette density at low GPU cost.
      const druzyBuckets: Record<
        MineralKind,
        Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }>
      > = {
        emerald: [],
        aqua: [],
        amethyst: [],
      };
      const druzyRand = createSeededRng(428917);
      const druzyKinds: MineralKind[] = ['emerald', 'emerald', 'aqua', 'emerald', 'amethyst', 'aqua'];
      const druzyObj = new THREE.Object3D();
      for (let d = 0; d < 18; d++) {
        const ang = (d / 18) * Math.PI * 2 + (druzyRand() - 0.5) * 0.2;
        const ringR = 0.72 + (d % 3) * 0.15 + druzyRand() * 0.12;
        const px = Math.cos(ang) * ringR;
        const pz = -Math.sin(ang) * ringR;
        const py = 1.24 + (1.12 - ringR) * 0.45;
        const rad = 0.09 + druzyRand() * 0.085;
        const shaftH = 0.42 + druzyRand() * 0.64;
        const tipH = 0.24 + druzyRand() * 0.34;
        const kind = druzyKinds[d % druzyKinds.length];
        const geo = createNaturalFacetedCrystalGeometry({
          rad,
          shaftH,
          tipH,
          seed: 9400 + d * 131,
          profile: shellProfiles[kind],
          bevelFrac: 0.095,
        });
        // Tilt radially outward from geode center (`up` -> outward angle `0.28..0.58 rad`)
        const lean = 0.28 + druzyRand() * 0.3;
        druzyObj.position.set(px, py, pz);
        druzyObj.rotation.set(0, ang, 0);
        druzyObj.rotateZ(-lean);
        druzyObj.rotateY(druzyRand() * Math.PI * 2);
        druzyObj.updateMatrix();
        druzyBuckets[kind].push({ geo, matrix: druzyObj.matrix.clone() });
      }
      const mergedDruzyGeos: Record<MineralKind, THREE.BufferGeometry> = {
        emerald: trackGeo(mergeTransformedCrystalGeometries(druzyBuckets.emerald)),
        aqua: trackGeo(mergeTransformedCrystalGeometries(druzyBuckets.aqua)),
        amethyst: trackGeo(mergeTransformedCrystalGeometries(druzyBuckets.amethyst)),
      };

      // 4. 4 Anchored Gothic-Alchemical Brass Geode Cradle Clasps (ZERO floating severed pipe ends!)
      //    Each taut arch rises from a riveted base shoe on the plinth collar (`r=1.64, y=0.98`),
      //    hugs the basalt rock ridge tightly via a beveled clamp plate (`r=1.20, y=1.60`), and
      //    seats cleanly deep inside solid basalt rock (`r=0.92, y=1.40`).
      const claspCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.64, 0.98, 0),
        new THREE.Vector3(1.66, 1.24, 0),
        new THREE.Vector3(1.44, 1.54, 0),
        new THREE.Vector3(1.2, 1.6, 0),
        new THREE.Vector3(0.92, 1.4, 0),
      ]);
      const claspArchGeo = trackGeo(new THREE.TubeGeometry(claspCurve, 18, 0.05, 8, false));
      const claspShoeGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.14, 0.2));
      const claspClawGeo = trackGeo(new THREE.OctahedronGeometry(0.105, 0));
      const claspRivetGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 6));

      // 5. Enlarged, Horizontally Oriented Dual-Band Molecular Astrolabe Orbital Ring
      //    `TorusGeometry` is rotated flat into XZ (`rotateX(Math.PI * 0.5)`) so the ring orbits
      //    cleanly AROUND the crystal cluster (zero vertical crystal slicing!) and all 3 jeweled
      //    valence bezel nodes lock 100% onto the ring circumference!
      const orbitOuterR = 2.16;
      const orbitInnerR = 2.04;
      const orbitalOuterGeo = trackGeo(new THREE.TorusGeometry(orbitOuterR, 0.038, 12, 56));
      orbitalOuterGeo.rotateX(Math.PI * 0.5);
      const orbitalInnerGeo = trackGeo(new THREE.TorusGeometry(orbitInnerR, 0.015, 8, 48));
      orbitalInnerGeo.rotateX(Math.PI * 0.5);
      const orbitalPinGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, orbitOuterR - orbitInnerR, 6));
      orbitalPinGeo.rotateZ(Math.PI * 0.5);
      const nodeBezelGeo = trackGeo(new THREE.TorusGeometry(0.145, 0.022, 8, 22));
      const nodeJewelGeo = trackGeo(new THREE.OctahedronGeometry(0.105, 0));
      const nodeKinds: MineralKind[] = ['emerald', 'aqua', 'amethyst'];

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, false);

        // Full-perimeter beveled octagonal antique-brass specimen bezel framing the basalt bed
        const bezel = new THREE.Mesh(plinthBezelGeo, brushedGoldMat);
        bezel.position.y = 1.07;
        bezel.rotation.y = Math.PI / 8;
        g.add(bezel);

        // Fractured volcanic basalt geode rock bed
        const rockBed = new THREE.Mesh(basaltMatrixGeo, basaltMatrixMat);
        rockBed.rotation.y = index * 0.72;
        g.add(rockBed);

        // Cluster root rotated subtly per monument so all 10 perimeter shrines look distinct
        const clusterRoot = new THREE.Group();
        clusterRoot.rotation.y = index * 0.68;

        // Dense base druzy crystal needle collar (opaque clearcoat faceted shards)
        for (const kind of ['emerald', 'aqua', 'amethyst'] as const) {
          const druzyMesh = new THREE.Mesh(mergedDruzyGeos[kind], druzyMats[kind]);
          druzyMesh.renderOrder = 0;
          clusterRoot.add(druzyMesh);
        }

        // 8 Dual-Layer Translucent Hero & Secondary Crystal Spires (opaque inner core + glassy outer shell)
        for (const sp of heroSpireMeshes) {
          const spireGroup = new THREE.Group();
          spireGroup.position.set(sp.x, sp.y, sp.z);
          spireGroup.rotation.set(sp.rx, sp.ry, sp.rz);

          const innerCore = new THREE.Mesh(sp.coreGeo, coreMats[sp.kind]);
          innerCore.renderOrder = 0;
          const outerShell = new THREE.Mesh(sp.shellGeo, shellMats[sp.kind]);
          outerShell.renderOrder = 2;

          spireGroup.add(innerCore, outerShell);
          clusterRoot.add(spireGroup);
        }
        g.add(clusterRoot);

        // 4 Anchored Gothic-Alchemical Brass Geode Cradle Clasps gripping the basalt matrix
        for (let q = 0; q < 4; q++) {
          const arm = new THREE.Group();
          arm.rotation.y = q * Math.PI * 0.5 + Math.PI * 0.25;

          const shoe = new THREE.Mesh(claspShoeGeo, brushedGoldMat);
          shoe.position.set(1.64, 1.0, 0);

          const arch = new THREE.Mesh(claspArchGeo, brushedGoldMat);

          const claw = new THREE.Mesh(claspClawGeo, brushedGoldMat);
          claw.position.set(1.22, 1.59, 0);
          claw.scale.set(1.2, 0.68, 1.05);

          const rivet = new THREE.Mesh(claspRivetGeo, brushedGoldMat);
          rivet.position.set(1.65, 1.24, 0);

          arm.add(shoe, arch, claw, rivet);
          g.add(arm);
        }

        // Elevated Dual-Band Molecular Astrolabe Orbital Ring + 3 Bezel-Mounted Jewel Electron Nodes
        const orbitWrap = new THREE.Group();
        orbitWrap.position.y = 4.38;
        orbitWrap.rotation.set(0.28, index * 0.55, -0.18);

        orbitWrap.add(
          new THREE.Mesh(orbitalOuterGeo, brushedGoldMat),
          new THREE.Mesh(orbitalInnerGeo, brushedGoldMat)
        );

        const pinMidR = (orbitOuterR + orbitInnerR) * 0.5;
        for (let p = 0; p < 12; p++) {
          const pa = (p / 12) * Math.PI * 2;
          const pin = new THREE.Mesh(orbitalPinGeo, brushedGoldMat);
          pin.position.set(Math.cos(pa) * pinMidR, 0, Math.sin(pa) * pinMidR);
          pin.rotation.y = -pa;
          orbitWrap.add(pin);
        }

        for (let a = 0; a < 3; a++) {
          const ang = (a / 3) * Math.PI * 2;
          const nx = Math.cos(ang) * orbitOuterR;
          const nz = Math.sin(ang) * orbitOuterR;
          const kind = nodeKinds[(a + index) % nodeKinds.length];

          const nodeWrap = new THREE.Group();
          nodeWrap.position.set(nx, 0, nz);
          nodeWrap.rotation.y = -ang;

          const bezelRing = new THREE.Mesh(nodeBezelGeo, brushedGoldMat);
          const jewel = new THREE.Mesh(nodeJewelGeo, nodeJewelMats[kind]);
          jewel.rotation.set(0.35, 0.6, 0.2);

          nodeWrap.add(bezelRing, jewel);
          orbitWrap.add(nodeWrap);
        }
        g.add(orbitWrap);

        return g;
      };
    }

    case 'physics': {
      // GRAND CELESTIAL ORRERY & MULTI-AXIS ARMILLARY SPHERE (17 parts)
      const flutedColumnGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.88, 0),
            new THREE.Vector2(0.56, 0.35),
            new THREE.Vector2(0.42, 1.85),
            new THREE.Vector2(0.76, 2.22),
            new THREE.Vector2(0, 2.22),
          ],
          16
        )
      );
      const cradleArcGeo = trackGeo(
        new THREE.TorusGeometry(2.15, 0.085, 10, 36, Math.PI)
      );
      const planetCoreGeo = trackGeo(new THREE.SphereGeometry(0.96, 24, 18));
      const planetBandGeo = trackGeo(new THREE.TorusGeometry(1.36, 0.09, 8, 36));
      const meridianRingGeo = trackGeo(new THREE.TorusGeometry(1.78, 0.055, 10, 40));
      const eclipticRingGeo = trackGeo(new THREE.TorusGeometry(2.04, 0.065, 10, 44));
      const moonGeo = trackGeo(new THREE.SphereGeometry(0.2, 14, 12));

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, true);

        const col = new THREE.Mesh(flutedColumnGeo, detailMappedMat);
        col.position.y = 1.08;
        g.add(col);

        const centerY = 5.15;

        // U-shaped Meridian Brass Cradle & Polar Axis Spindle
        const cradle = new THREE.Mesh(cradleArcGeo, brushedGoldMat);
        cradle.position.y = centerY;
        cradle.rotation.z = Math.PI;

        const planet = new THREE.Mesh(planetCoreGeo, accentGlowMat);
        planet.position.y = centerY;

        const saturnBand = new THREE.Mesh(planetBandGeo, secondaryGlowMat);
        saturnBand.position.y = centerY;
        saturnBand.rotation.set(1.18, index * 0.3, 0.28);

        const meridianA = new THREE.Mesh(meridianRingGeo, brushedGoldMat);
        meridianA.position.y = centerY;
        meridianA.rotation.set(0.35, index * 0.45, 0.72);

        const meridianB = new THREE.Mesh(meridianRingGeo, carvedLimestoneMat);
        meridianB.position.y = centerY;
        meridianB.rotation.set(-0.62, -index * 0.35, -0.44);

        const ecliptic = new THREE.Mesh(eclipticRingGeo, brushedGoldMat);
        ecliptic.position.y = centerY;
        ecliptic.rotation.set(1.32, index * 0.2, -0.18);

        for (let m = 0; m < 3; m++) {
          const ma = (m / 3) * Math.PI * 2 + index * 0.8;
          const r = 1.68 + m * 0.24;
          const moon = new THREE.Mesh(
            moonGeo,
            m === 1 ? accentGlowMat : brushedGoldMat
          );
          moon.position.set(
            Math.cos(ma) * r,
            centerY + Math.sin(ma * 1.3) * 0.45,
            Math.sin(ma) * r
          );
          g.add(moon);
        }

        g.add(cradle, planet, saturnBand, meridianA, meridianB, ecliptic);
        return g;
      };
    }

    case 'bighistory': {
      // COSMIC THRESHOLD ZIGGURAT OBELISK, CAVETTO CORNICE, FLUSH PYRAMIDION & CELESTIAL ARMILLARY ORRERY CROWN (22 parts)
      const tierGeos = [
        { geo: trackGeo(new THREE.BoxGeometry(4.9, 0.68, 4.9)), y: 0.34 },
        { geo: trackGeo(new THREE.BoxGeometry(3.8, 0.66, 3.8)), y: 1.01 },
        { geo: trackGeo(new THREE.BoxGeometry(2.75, 0.64, 2.75)), y: 1.66 },
      ];
      const stairGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.95, 2.85));
      const cornerBrazierGeo = trackGeo(new THREE.OctahedronGeometry(0.22, 0));

      // Tapered 4-sided inscribed obelisk shaft (`y = 1.98 .. 5.20m`, top radius `0.58` -> `0.82m` square side)
      const obeliskShaftGeo = trackGeo(new THREE.CylinderGeometry(0.58, 0.9, 3.22, 4));
      // Classical molded Egyptian cavetto cornice & gilded astragal collar (`y = 5.20 .. 5.60m`)
      const astragalCollarGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.12, 0.92));
      const cavettoCorniceGeo = trackGeo(new THREE.CylinderGeometry(0.75, 0.62, 0.2, 4));
      const pyramidionSeatGeo = trackGeo(new THREE.BoxGeometry(0.82, 0.08, 0.82));
      // Flush-mated burnished-gold pyramidion (`radius 0.58 -> 0.82m` square base, `y = 5.60 .. 6.38m` — zero overhang!)
      const pyramidionGeo = trackGeo(new THREE.ConeGeometry(0.58, 0.78, 4));

      // Gilded brass pedestal finial & upward-cupping meridian cradle arc mounted cleanly ABOVE the pyramidion apex (`y = 6.38 .. 7.30m`)
      const apexFinialPostGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.135, 0.32, 8));
      const meridianCradleGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.055, 10, 28, Math.PI));

      // Regal Horizontal Celestial Sundial-Orrery & Radiant Supernova Core (`y = 7.30m`)
      const supernovaSphereGeo = trackGeo(new THREE.SphereGeometry(0.36, 18, 14));
      const supernovaStarGeo = trackGeo(new THREE.OctahedronGeometry(0.48, 0));
      const zodiacHorizonRingGeo = trackGeo(new THREE.TorusGeometry(1.18, 0.055, 10, 40));
      const eclipticOrbitBandGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.036, 10, 32));
      const epochPlanetGeo = trackGeo(new THREE.SphereGeometry(0.105, 10, 8));

      return (index: number) => {
        const g = new THREE.Group();
        const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
        shadow.rotation.x = -Math.PI * 0.5;
        shadow.position.y = 0.018;
        g.add(shadow);

        for (const t of tierGeos) {
          const tier = new THREE.Mesh(t.geo, carvedLimestoneMat);
          tier.position.y = t.y;
          g.add(tier);
        }

        // Ceremonial Gilded Processional Stairway Ramp + 4 Corner Star-Braziers
        const stair = new THREE.Mesh(stairGeo, brushedGoldMat);
        stair.position.set(0, 0.98, 1.25);
        g.add(stair);

        for (const [cx, cz] of [
          [-1.65, -1.65],
          [1.65, -1.65],
          [-1.65, 1.65],
          [1.65, 1.65],
        ]) {
          const brazier = new THREE.Mesh(cornerBrazierGeo, accentGlowMat);
          brazier.position.set(cx, 1.56, cz);
          g.add(brazier);
        }

        // Star-Glyph Engraved Obelisk Shaft (`detailMappedMat`)
        const obelisk = new THREE.Mesh(obeliskShaftGeo, detailMappedMat);
        obelisk.position.y = 3.59;
        obelisk.rotation.y = Math.PI * 0.25;

        // Molded Cavetto Cornice & Flush-Mated Burnished-Gold Pyramidion
        const astragal = new THREE.Mesh(astragalCollarGeo, brushedGoldMat);
        astragal.position.y = 5.26;

        const cavetto = new THREE.Mesh(cavettoCorniceGeo, carvedLimestoneMat);
        cavetto.position.y = 5.42;
        cavetto.rotation.y = Math.PI * 0.25;

        const seat = new THREE.Mesh(pyramidionSeatGeo, brushedGoldMat);
        seat.position.y = 5.56;

        const pyramidion = new THREE.Mesh(pyramidionGeo, brushedGoldMat);
        pyramidion.position.y = 5.99;
        pyramidion.rotation.y = Math.PI * 0.25;

        const finialPost = new THREE.Mesh(apexFinialPostGeo, brushedGoldMat);
        finialPost.position.y = 6.32;

        // Upward-cupping Gilded Meridian U-Cradle supporting the Horizontal Celestial Orrery Crown
        const crownGroup = new THREE.Group();
        crownGroup.position.y = 7.3;
        crownGroup.rotation.y = index * 0.38;

        const cradle = new THREE.Mesh(meridianCradleGeo, brushedGoldMat);
        cradle.rotation.z = Math.PI;
        crownGroup.add(cradle);

        const supernovaSphere = new THREE.Mesh(supernovaSphereGeo, accentGlowMat);
        const supernovaStar = new THREE.Mesh(supernovaStarGeo, brushedGoldMat);
        supernovaStar.rotation.set(0.35, 0.45, 0.2);
        crownGroup.add(supernovaSphere, supernovaStar);

        // Wide horizontal/equatorial engraved brass zodiac ring (reads as a regal celestial horizon disc, NEVER vertical bunny ears!)
        const zodiacRing = new THREE.Mesh(zodiacHorizonRingGeo, brushedGoldMat);
        zodiacRing.rotation.set(Math.PI * 0.5 + 0.17, 0, 0.11);
        crownGroup.add(zodiacRing);

        // Gently-cantilevered luminous cyan ecliptic ring
        const eclipticBand = new THREE.Mesh(eclipticOrbitBandGeo, secondaryGlowMat);
        eclipticBand.rotation.set(Math.PI * 0.5 - 0.32, 0.24, -0.22);
        crownGroup.add(eclipticBand);

        // 4 Orbiting Epoch Planetesimals perched along the horizontal zodiac & ecliptic rings
        const planetOffsets: [number, number, number, boolean][] = [
          [1.18, 0.04, 0.12, true],
          [-1.16, -0.05, -0.18, false],
          [0.14, 0.22, 0.86, false],
          [-0.18, -0.21, -0.85, true],
        ];
        for (const [px, py, pz, useGold] of planetOffsets) {
          const planet = new THREE.Mesh(
            epochPlanetGeo,
            useGold ? brushedGoldMat : secondaryGlowMat
          );
          planet.position.set(px, py, pz);
          crownGroup.add(planet);
        }

        g.add(obelisk, astragal, cavetto, seat, pyramidion, finialPost, crownGroup);
        return g;
      };
    }

    case 'math':
    default: {
      // SACRED GEOMETRY GEODESIC PAVILION & HARMONIC TORUS SHRINE (16 parts)
      const classicalColGeo = trackGeo(
        new THREE.LatheGeometry(
          [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.95, 0),
            new THREE.Vector2(0.84, 0.24),
            new THREE.Vector2(0.62, 0.42),
            new THREE.Vector2(0.54, 2.35),
            new THREE.Vector2(0.88, 2.68),
            new THREE.Vector2(0.96, 2.86),
            new THREE.Vector2(0, 2.86),
          ],
          18
        )
      );
      const torusKnotGeo = trackGeo(new THREE.TorusKnotGeometry(0.66, 0.18, 64, 12, 2, 3));
      const icosaSolidGeo = trackGeo(new THREE.IcosahedronGeometry(0.76, 0));
      const geodesicWireMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          roughness: 0.18,
          metalness: 0.45,
          emissive: new THREE.Color(0x0891b2),
          emissiveIntensity: 0.55,
          wireframe: true,
        })
      );
      const geodesicCageGeo = trackGeo(new THREE.IcosahedronGeometry(1.18, 1));
      const astrolabeRingAGeo = trackGeo(new THREE.TorusGeometry(1.56, 0.055, 10, 40));
      const astrolabeRingBGeo = trackGeo(new THREE.TorusGeometry(1.36, 0.045, 10, 36));
      const scrollBracketGeo = trackGeo(
        new THREE.TorusGeometry(0.42, 0.055, 8, 18, Math.PI * 0.75)
      );

      return (index: number) => {
        const g = new THREE.Group();
        addGroundedBase(g, true);

        const col = new THREE.Mesh(classicalColGeo, detailMappedMat);
        col.position.y = 1.08;
        g.add(col);

        for (let b = 0; b < 4; b++) {
          const br = new THREE.Mesh(scrollBracketGeo, brushedGoldMat);
          const ang = b * Math.PI * 0.5;
          br.position.set(Math.cos(ang) * 0.78, 3.65, Math.sin(ang) * 0.78);
          br.rotation.y = -ang;
          g.add(br);
        }

        const crownY = 5.65;
        const innerManifold = new THREE.Mesh(
          index % 2 === 0 ? torusKnotGeo : icosaSolidGeo,
          brushedGoldMat
        );
        innerManifold.position.y = crownY;
        innerManifold.rotation.set(0.35, index * 0.5, 0.2);

        const geodesicShell = new THREE.Mesh(geodesicCageGeo, geodesicWireMat);
        geodesicShell.position.y = crownY;
        geodesicShell.rotation.y = index * 0.35;

        const ringA = new THREE.Mesh(astrolabeRingAGeo, brushedGoldMat);
        ringA.position.y = crownY;
        ringA.rotation.set(0.55, index * 0.45, 0.32);

        const ringB = new THREE.Mesh(astrolabeRingBGeo, accentGlowMat);
        ringB.position.y = crownY;
        ringB.rotation.set(-0.68, -index * 0.35, 0.48);

        g.add(innerManifold, geodesicShell, ringA, ringB);
        return g;
      };
    }
  }
}
