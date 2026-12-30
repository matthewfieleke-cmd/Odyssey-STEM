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
  CHAMBER_MONUMENT_UNIFORM_SCALE,
} from './subjectChamberMath';
import {
  applyCardinalBoxStoneUvs,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  createOrnateGothicPierCapitalGeometry,
  createRoundedGothicArchCurve3,
  createSculptedGothicFleuronFinialGeometry,
  traceRoundedGothicArchPath,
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
 * Appends a tapered cylindrical strut connecting exact 3D endpoints `pA -> pB` into a static merge list,
 * using positive-determinant orientation (zero negative scale) and antiparallel fallback.
 */
function pushStrutPart(
  parts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }>,
  pA: THREE.Vector3,
  pB: THREE.Vector3,
  rTop: number,
  rBot = rTop,
  radialSegments = 8
): void {
  const delta = new THREE.Vector3().subVectors(pB, pA);
  const len = delta.length();
  if (len < 1e-4) return;
  const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
  const dir = delta.multiplyScalar(1 / len);
  const quat = new THREE.Quaternion();
  if (dir.y < -0.9999) {
    quat.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
  } else {
    quat.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }
  const matrix = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  parts.push({ geo: new THREE.CylinderGeometry(rTop, rBot, len, radialSegments), matrix });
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
  const sampleLocalRibTangent = (t: number) => {
    const pA = sampleLocalRib(Math.max(0, t - 0.01));
    const pB = sampleLocalRib(Math.min(1, t + 0.01));
    return pB.sub(pA).normalize();
  };
  const sampleLocalRibNormalIn = (t: number) => {
    const tang = sampleLocalRibTangent(t);
    // In YZ plane (`x = 0`), rotating tangent `(0, ty, tz)` (+Y up, +Z inward) by +90° around X gives `(0, -tz, +ty)` -> strictly inward/downward!
    return new THREE.Vector3(0, -tang.z, tang.y).normalize();
  };

  // Sleek, deeply sculpted High-Gothic compound limestone & antique-brass dome vault ribs (`~0.50m` wide):
  // Zero bulky box trusses, X-braces, or repetitive soffit rings — preserves sweeping open views of the 360° dome!
  const ribSampleCount = 28;
  const ribOutPts: THREE.Vector3[] = [];
  const ribKeelPts: THREE.Vector3[] = [];
  const ribSpineBrassPts: THREE.Vector3[] = [];
  const ribLeftBrassPts: THREE.Vector3[] = [];
  const ribRightBrassPts: THREE.Vector3[] = [];

  for (let s = 0; s <= ribSampleCount; s++) {
    const t = s / ribSampleCount;
    const pOut = sampleLocalRib(t);
    const nIn = sampleLocalRibNormalIn(t);
    const pKeel = pOut.clone().addScaledVector(nIn, 0.23);
    const pSpine = pKeel.clone().addScaledVector(nIn, 0.125);
    const pCheek = pOut.clone().addScaledVector(nIn, 0.12);

    ribOutPts.push(pOut);
    ribKeelPts.push(pKeel);
    ribSpineBrassPts.push(pSpine);
    ribLeftBrassPts.push(new THREE.Vector3(-0.22, pCheek.y, pCheek.z));
    ribRightBrassPts.push(new THREE.Vector3(0.22, pCheek.y, pCheek.z));
  }

  const ribTubeSegs = isSoftwareGl ? 24 : 40;
  const sculptedRibStoneGeo = trackGeo(
    mergeSimpleStaticGeometries([
      {
        geo: applyMetricTubeUvs(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribOutPts), ribTubeSegs, 0.22, 10, false),
          44,
          0.22
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: applyMetricTubeUvs(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribKeelPts), ribTubeSegs, 0.135, 8, false),
          43,
          0.135
        ),
        matrix: new THREE.Matrix4(),
      },
    ])
  );
  const sculptedRibBrassGeo = trackGeo(
    mergeSimpleStaticGeometries([
      {
        geo: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(ribSpineBrassPts),
          ribTubeSegs,
          0.044,
          6,
          false
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(ribLeftBrassPts),
          ribTubeSegs,
          0.048,
          6,
          false
        ),
        matrix: new THREE.Matrix4(),
      },
      {
        geo: new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(ribRightBrassPts),
          ribTubeSegs,
          0.048,
          6,
          false
        ),
        matrix: new THREE.Matrix4(),
      },
    ])
  );

  // Sleek Pointed High-Gothic Tierceron Cathedral Arcade Arches (`t = 0.015 .. 0.454`, ±22.5°)
  // Springs strictly VERTICALLY from each clustered pier capital and meets cleanly beneath the lower purlin ring
  // with a single sculpted stone & brass keystone boss (ZERO spandrel medallions blocking the horizon vista!).
  const evalTierceronGothicPoint = (side: -1 | 1, u: number): { azDeg: number; tVal: number } => {
    const inv = 1 - u;
    const inv2 = inv * inv;
    const u2 = u * u;
    const azAbs = 3 * inv * u2 * 11.5 + u2 * u * 22.5;
    const tVal =
      inv2 * inv * 0.015 + 3 * inv2 * u * 0.265 + 3 * inv * u2 * 0.398 + u2 * u * 0.454;
    return { azDeg: side * azAbs, tVal };
  };

  const tierceronStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const tierceronBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  for (const side of [-1, 1] as const) {
    const tStonePts: THREE.Vector3[] = [];
    const tBrassPts: THREE.Vector3[] = [];
    const steps = 20;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const { azDeg, tVal } = evalTierceronGothicPoint(side, u);
      const pt = sampleObservatoryVaultRibPoint(azDeg, tVal);
      const localP = new THREE.Vector3(pt.x, pt.y, pt.z - OBSERVATORY_VAULT_CENTER_Z_M);
      const radialDir = new THREE.Vector3(-localP.x, 0, -localP.z).normalize();
      const stoneP = localP.clone().addScaledVector(radialDir, 0.16);
      const brassP = stoneP.clone().addScaledVector(radialDir, 0.17).add(new THREE.Vector3(0, -0.06, 0));
      tStonePts.push(stoneP);
      tBrassPts.push(brassP);
    }
    tierceronStoneParts.push({
      geo: applyMetricTubeUvs(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(tStonePts),
          isSoftwareGl ? 16 : 26,
          0.185,
          8,
          false
        ),
        24,
        0.185
      ),
      matrix: new THREE.Matrix4(),
    });
    tierceronBrassParts.push({
      geo: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(tBrassPts),
        isSoftwareGl ? 16 : 26,
        0.052,
        6,
        false
      ),
      matrix: new THREE.Matrix4(),
    });
  }
  // Refined sculpted Gothic pendant keystone & antique-brass rosette at each `+22.5°` bay apex (8 total)
  const bayApexPt = sampleObservatoryVaultRibPoint(22.5, 0.454);
  const bayApexLocal = new THREE.Vector3(bayApexPt.x, bayApexPt.y, bayApexPt.z - OBSERVATORY_VAULT_CENTER_Z_M);
  const apexInDir = new THREE.Vector3(-bayApexLocal.x, 0, -bayApexLocal.z).normalize();
  const apexKeyPos = bayApexLocal.clone().addScaledVector(apexInDir, 0.22);
  const apexStoneKey = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.36, 0.28, 0.48, 8));
  tierceronStoneParts.push({
    geo: apexStoneKey,
    matrix: new THREE.Matrix4().makeTranslation(apexKeyPos.x, apexKeyPos.y, apexKeyPos.z),
  });
  const apexBrassRosette = new THREE.TorusGeometry(0.38, 0.062, 8, 16);
  apexBrassRosette.rotateX(Math.PI * 0.5);
  tierceronBrassParts.push({
    geo: apexBrassRosette,
    matrix: new THREE.Matrix4().makeTranslation(apexKeyPos.x, apexKeyPos.y - 0.16, apexKeyPos.z),
  });
  const tierceronStoneGeo = trackGeo(mergeSimpleStaticGeometries(tierceronStoneParts));
  const tierceronBrassGeo = trackGeo(mergeSimpleStaticGeometries(tierceronBrassParts));

  // Refined Clustered High-Gothic Buttress Pier Geometries (`r <= 1.50m`, gracefully paired with sleek ribs!)
  const pierStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const pierTrimParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  const pierBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

  // 3-Tier Stepped Octagonal Carved Stone Plinth (`y = 0 .. 1.18m`)
  for (const [rTop, rBot, h, yMid, toTrim] of [
    [1.36, 1.50, 0.42, 0.21, false],
    [1.18, 1.32, 0.40, 0.62, true],
    [1.02, 1.12, 0.36, 1.00, false],
  ] as const) {
    const cyl = applyMetricCylinderUvs(new THREE.CylinderGeometry(rTop, rBot, h, 8));
    (toTrim ? pierTrimParts : pierStoneParts).push({
      geo: cyl,
      matrix: new THREE.Matrix4()
        .makeTranslation(0, yMid, 0)
        .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
    });
  }
  const plinthBrassRing = new THREE.TorusGeometry(1.04, 0.052, 8, 24);
  plinthBrassRing.rotateX(Math.PI * 0.5);
  pierBrassParts.push({
    geo: plinthBrassRing,
    matrix: new THREE.Matrix4().makeTranslation(0, 1.18, 0),
  });

  // Bundled 9-Part Clustered Cathedral Pier Shaft (`y = 1.18 .. 5.52m`)
  const shaftH = 4.34;
  const shaftMidY = 1.18 + shaftH * 0.5;
  const pierCoreShaft = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(0.64, 0.72, shaftH, 8)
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
      new THREE.CylinderGeometry(0.21, 0.23, shaftH, 10)
    );
    pierTrimParts.push({
      geo: majorCol,
      matrix: new THREE.Matrix4().makeTranslation(Math.cos(ca) * 0.64, shaftMidY, Math.sin(ca) * 0.64),
    });

    const diagA = ca + Math.PI * 0.25;
    const nookCol = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.125, 0.135, shaftH, 8)
    );
    pierTrimParts.push({
      geo: nookCol,
      matrix: new THREE.Matrix4().makeTranslation(Math.cos(diagA) * 0.56, shaftMidY, Math.sin(diagA) * 0.56),
    });
  }
  // 2 Continuous 360° Molded Brass Shaft-Band Annulet Rings unifying ALL 9 clustered shafts
  for (const bandY of [2.68, 4.24]) {
    const band = new THREE.TorusGeometry(0.87, 0.056, 8, 24);
    band.rotateX(Math.PI * 0.5);
    pierBrassParts.push({
      geo: band,
      matrix: new THREE.Matrix4().makeTranslation(0, bandY, 0),
    });
  }
  // Clean High-Gothic Octagonal Abacus + Sculpted Cotswold-Limestone Tas-de-Charge Springing Crown
  // (`y = 6.64 .. 7.46m`) from which the main dome rib & both pointed tierceron arches emerge organically
  // (zero off-center chess-pawn pinnacle behind the capital!).
  const abacusBed = applyMetricCylinderUvs(new THREE.CylinderGeometry(1.18, 1.00, 0.24, 8));
  pierTrimParts.push({
    geo: abacusBed,
    matrix: new THREE.Matrix4()
      .makeTranslation(0, 6.76, 0)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
  });
  const abacusBrassRing = new THREE.TorusGeometry(1.16, 0.048, 8, 24);
  abacusBrassRing.rotateX(Math.PI * 0.5);
  pierBrassParts.push({
    geo: abacusBrassRing,
    matrix: new THREE.Matrix4().makeTranslation(0, 6.89, 0),
  });

  // Compact stepped octagonal tas-de-charge springing block hugging the exact converging rib bundle (`z = +0.06..+0.10m`)
  const tasDeChargeLower = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.84, 0.96, 0.26, 8));
  pierStoneParts.push({
    geo: tasDeChargeLower,
    matrix: new THREE.Matrix4()
      .makeTranslation(0, 7.01, 0.06)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
  });
  const tasDeChargeBrass = new THREE.TorusGeometry(0.82, 0.042, 8, 24);
  tasDeChargeBrass.rotateX(Math.PI * 0.5);
  pierBrassParts.push({
    geo: tasDeChargeBrass,
    matrix: new THREE.Matrix4().makeTranslation(0, 7.15, 0.08),
  });
  const tasDeChargeUpper = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.56, 0.80, 0.34, 8));
  pierTrimParts.push({
    geo: tasDeChargeUpper,
    matrix: new THREE.Matrix4()
      .makeTranslation(0, 7.29, 0.10)
      .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
  });

  const clusteredPierStoneGeo = trackGeo(mergeSimpleStaticGeometries(pierStoneParts));
  const clusteredPierTrimGeo = trackGeo(mergeSimpleStaticGeometries(pierTrimParts));
  const clusteredPierBrassGeo = trackGeo(mergeSimpleStaticGeometries(pierBrassParts));

  // Real Great Hall Ornate Gothic Foliate Pier Capital crowning each clustered perimeter pier
  const vaultPierCapitalGeo = trackGeo(createOrnateGothicPierCapitalGeometry(isSoftwareGl));

  // Tangent-Aligned Sculpted Gothic Cathedral Roof Bosses (`local XY` tangent to dome, `+Z` facing inward!)
  // Replaces flat skewed pucks & harsh dark collars with carved Cotswold octagonal clasps + 8-petal brass starbursts.
  const bossOctShape = new THREE.Shape();
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2 + Math.PI / 8;
    const vx = Math.cos(a) * 0.52;
    const vy = Math.sin(a) * 0.52;
    if (s === 0) bossOctShape.moveTo(vx, vy);
    else bossOctShape.lineTo(vx, vy);
  }
  bossOctShape.closePath();

  const bossMainStone = applyCardinalBoxStoneUvs(
    new THREE.ExtrudeGeometry(bossOctShape, {
      depth: 0.24,
      bevelEnabled: !isSoftwareGl,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 2,
    })
  );
  bossMainStone.translate(0, 0, -0.14);

  const bossInnerCushion = applyMetricCylinderUvs(
    new THREE.CylinderGeometry(0.41, 0.46, 0.08, 16)
  );
  bossInnerCushion.rotateX(Math.PI * 0.5);

  const crossingStoneBossGeo = trackGeo(
    mergeSimpleStaticGeometries([
      { geo: bossMainStone, matrix: new THREE.Matrix4() },
      { geo: bossInnerCushion, matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.135) },
    ])
  );

  const crossingBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
  crossingBrassParts.push({
    geo: new THREE.TorusGeometry(0.46, 0.044, 8, 24),
    matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.165),
  });
  crossingBrassParts.push({
    geo: new THREE.TorusGeometry(0.185, 0.036, 8, 20),
    matrix: new THREE.Matrix4().makeTranslation(0, 0, 0.21),
  });
  // 8 Sculpted Gothic Starburst Petals clasping all 4 incoming rib/purlin axes + 4 diagonal foliate cusps
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const isCardinal = p % 2 === 0;
    const rEnd = isCardinal ? 0.47 : 0.40;
    pushStrutPart(
      crossingBrassParts,
      new THREE.Vector3(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.195),
      new THREE.Vector3(Math.cos(a) * rEnd, Math.sin(a) * rEnd, 0.18),
      isCardinal ? 0.022 : 0.016,
      isCardinal ? 0.044 : 0.034,
      6
    );
    if (isCardinal) {
      crossingBrassParts.push({
        geo: new THREE.SphereGeometry(0.042, 8, 6),
        matrix: new THREE.Matrix4().makeTranslation(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.175),
      });
    }
  }
  const crossingBrassRosetteGeo = trackGeo(mergeSimpleStaticGeometries(crossingBrassParts));

  const crossingJewelGeo = trackGeo(
    new THREE.SphereGeometry(0.175, isSoftwareGl ? 10 : 16, isSoftwareGl ? 8 : 12)
  );
  crossingJewelGeo.scale(1, 1, 0.56);
  crossingJewelGeo.translate(0, 0, 0.21);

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
  const pierShadowGeo = trackGeo(new THREE.CircleGeometry(2.35, 20));
  const bossAxisX = new THREE.Vector3(1, 0, 0);
  const bossBasisMat = new THREE.Matrix4();

  for (let idx = 0; idx < ribAngles.length; idx++) {
    const deg = ribAngles[idx];
    const rad = (deg * Math.PI) / 180;
    const bay = new THREE.Group();
    bay.rotation.y = -rad;

    // 1. Sleek Sculpted Gothic Moulded Stone & Brass Dome Rib + Clean Pointed Tierceron Arcade Arch
    bay.add(
      new THREE.Mesh(sculptedRibStoneGeo, upperVaultStoneMat),
      new THREE.Mesh(sculptedRibBrassGeo, gildedBrassVaultMat),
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
    foliateCap.position.set(0, 5.40, 0);
    foliateCap.scale.set(1.36, 1.24, 1.14);
    pierGroup.add(foliateCap);

    // 3. Tangent-Aligned Sculpted Cathedral Roof Bosses at `t = 0.46` & `t = 0.76`
    //    Local basis `(X = purlin tangent, Y = ascending rib tangent, Z = inward dome normal)` seats every boss flush!
    for (const [tBoss, jewelMat] of [
      [0.46, gildedBrassVaultMat],
      [0.76, accentCelestialMat],
    ] as const) {
      const bOut = sampleLocalRib(tBoss);
      const tang = sampleLocalRibTangent(tBoss);
      const nIn = sampleLocalRibNormalIn(tBoss);
      bossBasisMat.makeBasis(bossAxisX, tang, nIn);
      const bossWrap = new THREE.Group();
      bossWrap.position.copy(bOut).addScaledVector(nIn, 0.23);
      bossWrap.quaternion.setFromRotationMatrix(bossBasisMat);
      bossWrap.add(
        new THREE.Mesh(crossingStoneBossGeo, upperVaultStoneMat),
        new THREE.Mesh(crossingBrassRosetteGeo, gildedBrassVaultMat),
        new THREE.Mesh(crossingJewelGeo, jewelMat)
      );
      bay.add(bossWrap);
    }

    bay.add(shadow, pierGroup);
    vaultGroup.add(bay);
  }

  // ============================================================================
  // C. TWO ULTRA-SLENDER SCULPTED GOTHIC PURLIN MOULDING RINGS (`t = 0.46` & `t = 0.76`)
  //    Single refined carved Cotswold-limestone ring edged tightly with twin antique-brass
  //    astragal fillets — zero wide ladders, zero repetitive circles, zero sky obstruction!
  // ============================================================================
  for (const tRing of [0.46, 0.76] as const) {
    const nInRing = sampleLocalRibNormalIn(tRing);
    const tangRing = sampleLocalRibTangent(tRing);
    const centerPt = sampleLocalRib(tRing).addScaledVector(nInRing, 0.14);
    const ringR = Math.abs(centerPt.z);
    const ringY = centerPt.y;

    const stoneMouldingRing = new THREE.Mesh(
      trackGeo(
        applyMetricTubeUvs(
          new THREE.TorusGeometry(ringR, 0.185, 10, 72),
          2 * Math.PI * ringR,
          0.185
        )
      ),
      upperVaultStoneMat
    );
    stoneMouldingRing.rotation.x = Math.PI * 0.5;
    stoneMouldingRing.position.y = ringY;
    vaultGroup.add(stoneMouldingRing);

    // Twin delicate burnished antique-brass astragal fillets hugging the upper & lower bevels of the stone ring
    for (const sgn of [-1, 1] as const) {
      const filletPt = centerPt
        .clone()
        .addScaledVector(tangRing, sgn * 0.175)
        .addScaledVector(nInRing, 0.085);
      const filletR = Math.abs(filletPt.z);
      const brassFillet = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(filletR, 0.046, 6, 72)),
        gildedBrassVaultMat
      );
      brassFillet.rotation.x = Math.PI * 0.5;
      brassFillet.position.y = filletPt.y;
      vaultGroup.add(brassFillet);
    }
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
  const corbelStoneGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.92, 0.62, 0.78)));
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
  cathedralMaterials?: CathedralVaultMaterialOverrides;
}): THREE.Group {
  const {
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    isSoftwareGl,
    cathedralMaterials,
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
  // Prefer authentic Great Hall Cotswold limestone suite when provided so monuments unify with the vault piers!
  const carvedLimestoneMat: THREE.Material =
    cathedralMaterials?.ashlarMat ??
    trackMat(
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
  const trimLimestoneMat: THREE.Material =
    cathedralMaterials?.trimStoneMat ?? carvedLimestoneMat;
  const foliateCapitalMat: THREE.Material =
    cathedralMaterials?.foliateCapMat ?? trimLimestoneMat;
  const finialLimestoneMat: THREE.Material =
    cathedralMaterials?.finialMat ?? trimLimestoneMat;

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
  // Metric-UV variant for Cotswold ashlar (`repeat = (1, 1)`) so Physics & Math plinths show crisp stonework
  const moldedLimestonePlinthGeo = trackGeo(applyCardinalBoxStoneUvs(moldedPlinthGeo.clone()));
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
    trimLimestoneMat,
    foliateCapitalMat,
    finialLimestoneMat,
    accentGlowMat,
    secondaryGlowMat,
    detailMappedMat,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    moldedPlinthGeo,
    moldedLimestonePlinthGeo,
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
    landmark.position.set(lx, 0, lz);
    landmark.rotation.y = -rad;
    landmark.scale.setScalar(CHAMBER_MONUMENT_UNIFORM_SCALE);
    container.add(landmark);
  }

  return container;
}

/**
 * Generates high-craft `1024×256` engraved Renaissance antique-brass astronomical scale albedo & bump
 * textures (Roman numerals `I`–`XII`, 5°/15°/30° graduation ticks, double engraved border rules,
 * astrolabe glyphs, and subtle brushed-brass patina) for the Physics Armillary Horizon & Ecliptic bands.
 */
function createPhysicsBrassScaleTextureSet(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 256;
  const rand = createSeededRng(418207);

  const ac = document.createElement('canvas');
  ac.width = w;
  ac.height = h;
  const aCtx = ac.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = w;
  bc.height = h;
  const bCtx = bc.getContext('2d');

  if (aCtx && bCtx) {
    // Warm brushed antique-brass metallic gradient with subtly burnished darkened bevel borders
    const bg = aCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0.0, '#7a5920');
    bg.addColorStop(0.11, '#d9b15f');
    bg.addColorStop(0.28, '#ecc878');
    bg.addColorStop(0.50, '#d8af5a');
    bg.addColorStop(0.72, '#e6c06f');
    bg.addColorStop(0.89, '#c49642');
    bg.addColorStop(1.0, '#6e4e1a');
    aCtx.fillStyle = bg;
    aCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#a8a8a8';
    bCtx.fillRect(0, 0, w, h);

    // Fine directional brushed-brass micro-grain
    for (let i = 0; i < 420; i++) {
      const y = rand() * h;
      const alpha = 0.04 + rand() * 0.06;
      aCtx.strokeStyle = rand() > 0.5 ? `rgba(255,244,208,${alpha})` : `rgba(88,58,14,${alpha})`;
      aCtx.lineWidth = 0.8 + rand() * 1.2;
      aCtx.beginPath();
      aCtx.moveTo(0, y);
      aCtx.lineTo(w, y);
      aCtx.stroke();
    }

    // Dual engraved border pinstripe rules (top & bottom)
    for (const yLine of [22, 34, h - 34, h - 22]) {
      aCtx.strokeStyle = '#3b2508';
      aCtx.lineWidth = yLine === 22 || yLine === h - 22 ? 4 : 2;
      aCtx.beginPath();
      aCtx.moveTo(0, yLine);
      aCtx.lineTo(w, yLine);
      aCtx.stroke();

      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = yLine === 22 || yLine === h - 22 ? 4 : 2;
      bCtx.beginPath();
      bCtx.moveTo(0, yLine);
      bCtx.lineTo(w, yLine);
      bCtx.stroke();
    }

    // 72 Precision Degree Graduation Ticks (`5°` minor, `15°` medium, `30°` major zodiac divisions)
    for (let t = 0; t < 72; t++) {
      const x = (t / 72) * w;
      const isMajor = t % 6 === 0;
      const isMid = t % 3 === 0;
      const len = isMajor ? 52 : isMid ? 34 : 20;
      const lw = isMajor ? 3.5 : isMid ? 2.2 : 1.4;

      for (const ctx of [aCtx, bCtx]) {
        ctx.strokeStyle = ctx === aCtx ? '#342006' : '#282828';
        ctx.lineWidth = lw;
        ctx.beginPath();
        // Top graduation scale
        ctx.moveTo(x, 34);
        ctx.lineTo(x, 34 + len);
        // Bottom graduation scale
        ctx.moveTo(x, h - 34);
        ctx.lineTo(x, h - 34 - len);
        ctx.stroke();
      }

      // Full vertical division rule & embossed brass rivets at every 30° zodiac house
      if (isMajor) {
        aCtx.strokeStyle = '#422a0a';
        aCtx.lineWidth = 2.6;
        aCtx.beginPath();
        aCtx.moveTo(x, 34);
        aCtx.lineTo(x, h - 34);
        aCtx.stroke();

        bCtx.strokeStyle = '#242424';
        bCtx.lineWidth = 2.6;
        bCtx.beginPath();
        bCtx.moveTo(x, 34);
        bCtx.lineTo(x, h - 34);
        bCtx.stroke();

        // Embossed raised brass rivet dots at top/bottom divider junctions
        for (const ry of [12, h - 12]) {
          aCtx.fillStyle = '#fae2a0';
          aCtx.beginPath();
          aCtx.arc(x, ry, 4.5, 0, Math.PI * 2);
          aCtx.fill();
          bCtx.fillStyle = '#f4f4f4';
          bCtx.beginPath();
          bCtx.arc(x, ry, 4.5, 0, Math.PI * 2);
          bCtx.fill();
        }
      }
    }

    // 12 Engraved Classical Roman Numerals (`I`–`XII`) + Delicate Star Rosettes
    const numerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    aCtx.font = 'bold 58px Georgia, "Times New Roman", serif';
    aCtx.textAlign = 'center';
    aCtx.textBaseline = 'middle';
    bCtx.font = 'bold 58px Georgia, "Times New Roman", serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';

    for (let i = 0; i < 12; i++) {
      const cx = ((i + 0.5) / 12) * w;
      const cy = h * 0.5 + 2;
      // Subtle specular chamfer highlight behind engraved numeral
      aCtx.fillStyle = 'rgba(255, 240, 195, 0.55)';
      aCtx.fillText(numerals[i], cx + 1.5, cy + 1.5);
      // Deep darkened chased engraving
      aCtx.fillStyle = '#2f1c05';
      aCtx.fillText(numerals[i], cx, cy);

      bCtx.fillStyle = '#222222';
      bCtx.fillText(numerals[i], cx, cy);

      // Flanking tiny engraved compass diamond accents inside each 30° cell
      for (const sgn of [-1, 1] as const) {
        const dx = cx + sgn * 28;
        aCtx.fillStyle = '#472c08';
        aCtx.beginPath();
        aCtx.moveTo(dx, cy - 6);
        aCtx.lineTo(dx + 5, cy);
        aCtx.lineTo(dx, cy + 6);
        aCtx.lineTo(dx - 5, cy);
        aCtx.closePath();
        aCtx.fill();
      }
    }
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAnisotropy;

  return { albedo, bump };
}

/**
 * Generates a museum-grade `1024×512` Illuminated Antique Celestial Star-Atlas Globe texture set
 * (deep cosmic obsidian-indigo glass enamel, luminous Milky Way violet-gold nebula cloud band,
 * etched golden Right Ascension / Declination coordinates, bold Ecliptic sine curve, and bright
 * engraved constellation asterisms) replacing the flat lavender plastic sphere!
 */
function createPhysicsCelestialGlobeTextureSet(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const rand = createSeededRng(733901);

  const ac = document.createElement('canvas');
  ac.width = w;
  ac.height = h;
  const aCtx = ac.getContext('2d');

  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const eCtx = ec.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = w;
  bc.height = h;
  const bCtx = bc.getContext('2d');

  if (aCtx && eCtx && bCtx) {
    // 1. Deep royal cosmic indigo-violet glass-enamel backdrop
    const baseGrad = aCtx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0.0, '#120d2e');
    baseGrad.addColorStop(0.25, '#1d1546');
    baseGrad.addColorStop(0.50, '#2a1c5e');
    baseGrad.addColorStop(0.75, '#1d1546');
    baseGrad.addColorStop(1.0, '#120d2e');
    aCtx.fillStyle = baseGrad;
    aCtx.fillRect(0, 0, w, h);

    eCtx.fillStyle = '#070514';
    eCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    // 2. Oblique Swirling Luminous Milky Way Nebula Ribbon wrapping seamlessly around 360°
    for (let i = 0; i < 64; i++) {
      const u = i / 64;
      const nx = u * w;
      const ny = h * 0.5 + Math.sin(u * Math.PI * 2 + 0.6) * h * 0.24 + (rand() - 0.5) * 34;
      const rad = 42 + rand() * 58;
      const warm = i % 3 === 0;
      const gradA = aCtx.createRadialGradient(nx, ny, 0, nx, ny, rad);
      gradA.addColorStop(0.0, warm ? 'rgba(196, 152, 255, 0.34)' : 'rgba(124, 98, 232, 0.30)');
      gradA.addColorStop(0.45, warm ? 'rgba(139, 92, 246, 0.16)' : 'rgba(91, 68, 198, 0.14)');
      gradA.addColorStop(1.0, 'rgba(20, 14, 52, 0)');
      aCtx.fillStyle = gradA;
      aCtx.beginPath();
      aCtx.arc(nx, ny, rad, 0, Math.PI * 2);
      aCtx.fill();

      const gradE = eCtx.createRadialGradient(nx, ny, 0, nx, ny, rad * 0.9);
      gradE.addColorStop(0.0, warm ? 'rgba(175, 130, 255, 0.42)' : 'rgba(110, 96, 235, 0.34)');
      gradE.addColorStop(0.55, 'rgba(72, 46, 165, 0.14)');
      gradE.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      eCtx.fillStyle = gradE;
      eCtx.beginPath();
      eCtx.arc(nx, ny, rad * 0.9, 0, Math.PI * 2);
      eCtx.fill();
    }

    // 3. Fine Etched Antique-Gold Celestial Coordinate Grid (RA Meridians & Declination Parallels)
    for (let m = 0; m < 24; m++) {
      const mx = (m / 24) * w;
      const isColure = m % 6 === 0;
      aCtx.strokeStyle = isColure ? 'rgba(244, 206, 118, 0.68)' : 'rgba(218, 178, 96, 0.32)';
      aCtx.lineWidth = isColure ? 2.2 : 1.0;
      aCtx.beginPath();
      aCtx.moveTo(mx, 0);
      aCtx.lineTo(mx, h);
      aCtx.stroke();

      eCtx.strokeStyle = isColure ? 'rgba(232, 184, 86, 0.42)' : 'rgba(180, 138, 66, 0.16)';
      eCtx.lineWidth = isColure ? 1.8 : 0.8;
      eCtx.beginPath();
      eCtx.moveTo(mx, 0);
      eCtx.lineTo(mx, h);
      eCtx.stroke();

      bCtx.strokeStyle = '#505050';
      bCtx.lineWidth = isColure ? 2.2 : 1.0;
      bCtx.beginPath();
      bCtx.moveTo(mx, 0);
      bCtx.lineTo(mx, h);
      bCtx.stroke();
    }

    for (let p = 1; p < 12; p++) {
      const py = (p / 12) * h;
      const isEq = p === 6;
      const isTropic = p === 4 || p === 8;
      aCtx.strokeStyle = isEq
        ? 'rgba(252, 222, 140, 0.82)'
        : isTropic
          ? 'rgba(232, 192, 108, 0.52)'
          : 'rgba(210, 172, 92, 0.28)';
      aCtx.lineWidth = isEq ? 2.8 : isTropic ? 1.6 : 1.0;
      aCtx.beginPath();
      aCtx.moveTo(0, py);
      aCtx.lineTo(w, py);
      aCtx.stroke();

      eCtx.strokeStyle = isEq ? 'rgba(248, 206, 112, 0.58)' : 'rgba(195, 152, 74, 0.20)';
      eCtx.lineWidth = isEq ? 2.2 : 1.0;
      eCtx.beginPath();
      eCtx.moveTo(0, py);
      eCtx.lineTo(w, py);
      eCtx.stroke();
    }

    // 4. Bold Engraved Golden Ecliptic Sine Curve (23.5° obliquity)
    for (const ctx of [aCtx, eCtx]) {
      ctx.strokeStyle = ctx === aCtx ? 'rgba(255, 228, 148, 0.92)' : 'rgba(255, 210, 108, 0.72)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const u = x / w;
        const y = h * 0.5 - Math.sin(u * Math.PI * 2) * (h * (23.5 / 180));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 5. Crisp Engraved Gold Constellation Asterism Chains + Luminous Star Points
    const constellations: Array<Array<[number, number]>> = [
      // Orion-inspired belt & shoulders
      [[0.12, 0.36], [0.18, 0.38], [0.16, 0.50], [0.14, 0.51], [0.12, 0.52], [0.10, 0.64], [0.19, 0.63], [0.16, 0.50]],
      // Ursa Major / Dipper
      [[0.29, 0.24], [0.34, 0.25], [0.38, 0.29], [0.42, 0.32], [0.47, 0.30], [0.48, 0.37], [0.42, 0.38], [0.42, 0.32]],
      // Cygnus Cross
      [[0.58, 0.28], [0.62, 0.38], [0.66, 0.48], [0.62, 0.38], [0.55, 0.42], [0.69, 0.34]],
      // Cassiopeia W
      [[0.74, 0.26], [0.78, 0.33], [0.82, 0.28], [0.86, 0.35], [0.90, 0.27]],
      // Scorpius sweeping arc
      [[0.72, 0.62], [0.76, 0.60], [0.80, 0.64], [0.83, 0.70], [0.88, 0.73], [0.92, 0.69], [0.91, 0.65]],
      // Leo sickle & tail
      [[0.36, 0.58], [0.40, 0.54], [0.44, 0.57], [0.42, 0.64], [0.50, 0.63], [0.54, 0.60], [0.44, 0.57]],
    ];

    for (const chain of constellations) {
      for (const ctx of [aCtx, eCtx]) {
        ctx.strokeStyle = ctx === aCtx ? 'rgba(255, 226, 146, 0.85)' : 'rgba(248, 206, 114, 0.68)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < chain.length; k++) {
          const sx = chain[k][0] * w;
          const sy = chain[k][1] * h;
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (const [ux, uy] of chain) {
        const sx = ux * w;
        const sy = uy * h;
        // Star halo + bright diamond core
        for (const ctx of [aCtx, eCtx]) {
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 9);
          halo.addColorStop(0.0, 'rgba(255, 250, 225, 0.98)');
          halo.addColorStop(0.38, 'rgba(232, 198, 255, 0.55)');
          halo.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, 9, 0, Math.PI * 2);
          ctx.fill();
        }
        bCtx.fillStyle = '#e8e8e8';
        bCtx.beginPath();
        bCtx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        bCtx.fill();
      }
    }

    // 6. Crisp Fine Background Starfield
    for (let s = 0; s < 320; s++) {
      const sx = rand() * w;
      const sy = 20 + rand() * (h - 40);
      const r = 0.7 + rand() * 1.8;
      const col = rand() > 0.35 ? '#fff8e2' : '#d8b4fe';
      aCtx.fillStyle = col;
      aCtx.beginPath();
      aCtx.arc(sx, sy, r, 0, Math.PI * 2);
      aCtx.fill();

      eCtx.fillStyle = col;
      eCtx.beginPath();
      eCtx.arc(sx, sy, r * 0.95, 0, Math.PI * 2);
      eCtx.fill();
    }
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(ec);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.ClampToEdgeWrapping;
  emissive.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAnisotropy;

  return { albedo, emissive, bump };
}

/**
 * Generates a delicate radial translucent Saturnian planetary ring texture (`512×64`, radial U = 0..1)
 * with gossamer inner C-ring, luminous golden B-ring, crisp dark Cassini Division, striated A-ring,
 * and fine Encke gap — replacing the chunky tubular yellow donut!
 */
function createPhysicsPlanetaryRingTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      const t = x / (w - 1); // 0 = inner edge, 1 = outer edge
      let alpha = 0;
      let r = 244;
      let g = 212;
      let b = 136;

      if (t > 0.03 && t < 0.22) {
        // Gossamer inner C-ring (soft violet-gold)
        const f = Math.sin(((t - 0.03) / 0.19) * Math.PI);
        alpha = 0.22 * f;
        r = 198;
        g = 178;
        b = 242;
      } else if (t >= 0.22 && t < 0.59) {
        // Dense luminous golden-champagne B-ring with concentric ringlets
        const ringlet = 0.78 + 0.22 * Math.sin(t * 145) * Math.cos(t * 53);
        alpha = 0.74 * ringlet;
        r = 246;
        g = 215;
        b = 148;
      } else if (t >= 0.59 && t < 0.675) {
        // Crisp dark Cassini Division gap
        alpha = 0.06;
        r = 140;
        g = 120;
        b = 190;
      } else if (t >= 0.675 && t < 0.96) {
        // Striated lavender-gold outer A-ring with crisp Encke gap at t ≈ 0.87
        const encke = Math.abs(t - 0.875) < 0.014 ? 0.12 : 1.0;
        const fadeOut = t > 0.90 ? (0.96 - t) / 0.06 : 1.0;
        const ringlet = 0.80 + 0.20 * Math.sin(t * 190);
        alpha = 0.58 * ringlet * encke * fadeOut;
        r = 228;
        g = 198;
        b = 246;
      }

      ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
      ctx.fillRect(x, 0, 1, h);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates museum-grade `512×1024` carved warm honey-sandstone & gilded-inlay obelisk face
 * textures (`albedo`, `bump`, `emissive`) depicting the 8 Thresholds of Big History inside a
 * deeply recessed Mesopotamian/Egyptian architectural cartouche frame — replacing the flat
 * smooth light-gray polka-dot prism!
 */
function createBigHistoryObeliskTextureSet(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 1024;
  const rand = createSeededRng(619847);

  const ac = document.createElement('canvas');
  ac.width = w;
  ac.height = h;
  const aCtx = ac.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = w;
  bc.height = h;
  const bCtx = bc.getContext('2d');

  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const eCtx = ec.getContext('2d');

  if (aCtx && bCtx && eCtx) {
    // 1. Warm weathered honey-ochre & rose-sandstone stone slab base (harmonizes with Giza pyramids + Cotswold masonry!)
    const stoneGrad = aCtx.createLinearGradient(0, 0, w, h);
    stoneGrad.addColorStop(0.0, '#d8c39f');
    stoneGrad.addColorStop(0.35, '#ccb289');
    stoneGrad.addColorStop(0.70, '#c0a175');
    stoneGrad.addColorStop(1.0, '#ae8d60');
    aCtx.fillStyle = stoneGrad;
    aCtx.fillRect(0, 0, w, h);

    bCtx.fillStyle = '#929292';
    bCtx.fillRect(0, 0, w, h);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, w, h);

    // Fine natural sandstone sedimentary strata & mineral speckle
    for (let i = 0; i < 650; i++) {
      const sy = rand() * h;
      const sx = rand() * w;
      const sw = 18 + rand() * 88;
      const sh = 1.5 + rand() * 3.5;
      const light = rand() > 0.48;
      aCtx.fillStyle = light
        ? `rgba(244, 230, 198, ${(0.04 + rand() * 0.08).toFixed(3)})`
        : `rgba(104, 74, 40, ${(0.05 + rand() * 0.09).toFixed(3)})`;
      aCtx.fillRect(sx, sy, sw, sh);

      bCtx.fillStyle = light ? 'rgba(185,185,185,0.14)' : 'rgba(95,95,95,0.16)';
      bCtx.fillRect(sx, sy, sw, sh);
    }

    // Subtle weathered horizontal monolithic ashlar course joints
    for (let c = 1; c < 8; c++) {
      const jy = Math.round((c / 8) * h);
      aCtx.strokeStyle = 'rgba(84, 58, 28, 0.24)';
      aCtx.lineWidth = 2;
      aCtx.beginPath();
      aCtx.moveTo(0, jy);
      aCtx.lineTo(w, jy);
      aCtx.stroke();
    }

    // 2. Deeply Recessed Outer Beveled Architectural Border & Vertical Stele Cartouche Channel
    const padX = 56;
    const padY = 44;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    // Slight recessed darker warm sandstone interior well
    aCtx.fillStyle = 'rgba(92, 64, 34, 0.17)';
    aCtx.fillRect(padX, padY, innerW, innerH);
    bCtx.fillStyle = '#747474';
    bCtx.fillRect(padX, padY, innerW, innerH);

    // Chiseled outer frame bevel shadow + sunlit highlight + inlaid gold-leaf border fillet
    aCtx.strokeStyle = '#5a3d1c';
    aCtx.lineWidth = 8;
    aCtx.strokeRect(padX, padY, innerW, innerH);
    bCtx.strokeStyle = '#2a2a2a';
    bCtx.lineWidth = 8;
    bCtx.strokeRect(padX, padY, innerW, innerH);

    aCtx.strokeStyle = '#e8c474';
    aCtx.lineWidth = 3;
    aCtx.strokeRect(padX + 12, padY + 12, innerW - 24, innerH - 24);
    eCtx.strokeStyle = 'rgba(218, 160, 56, 0.24)';
    eCtx.lineWidth = 2.5;
    eCtx.strokeRect(padX + 12, padY + 12, innerW - 24, innerH - 24);

    // 3. Eight Chronological Big History Threshold Carved Relief Registers (Top = Present, Bottom = Big Bang)
    const cx = w * 0.5;
    const regCount = 8;
    const regTop = padY + 26;
    const regH = (innerH - 52) / regCount;

    const strokeChiseled = (
      drawPath: (ctx: CanvasRenderingContext2D) => void,
      lineW: number,
      goldInlay = true
    ) => {
      // Deep carved shadow groove
      aCtx.save();
      aCtx.strokeStyle = '#4e3316';
      aCtx.lineWidth = lineW + 3.5;
      aCtx.lineCap = 'round';
      aCtx.lineJoin = 'round';
      drawPath(aCtx);
      aCtx.stroke();
      aCtx.restore();

      // Bump recess
      bCtx.save();
      bCtx.strokeStyle = '#262626';
      bCtx.lineWidth = lineW + 3;
      bCtx.lineCap = 'round';
      bCtx.lineJoin = 'round';
      drawPath(bCtx);
      bCtx.stroke();
      bCtx.restore();

      if (goldInlay) {
        // Warm chased antique-gold leaf inlay catching the sunset light
        aCtx.save();
        aCtx.strokeStyle = '#eac672';
        aCtx.lineWidth = lineW;
        aCtx.lineCap = 'round';
        aCtx.lineJoin = 'round';
        drawPath(aCtx);
        aCtx.stroke();
        aCtx.restore();

        eCtx.save();
        eCtx.strokeStyle = 'rgba(242, 184, 72, 0.34)';
        eCtx.lineWidth = lineW * 0.85;
        eCtx.lineCap = 'round';
        drawPath(eCtx);
        eCtx.stroke();
        eCtx.restore();
      }
    };

    for (let r = 0; r < regCount; r++) {
      const y0 = regTop + r * regH;
      const cy = y0 + regH * 0.5;

      // Divider rule between threshold registers + flanking cuneiform hash marks
      if (r > 0) {
        strokeChiseled((ctx) => {
          ctx.beginPath();
          ctx.moveTo(padX + 24, y0);
          ctx.lineTo(w - padX - 24, y0);
        }, 2.0, true);
      }

      // Flanking incised Sumerian wedge/cuneiform side columns (`left` & `right` of central emblem)
      for (const sgn of [-1, 1] as const) {
        const bx = cx + sgn * 124;
        for (let k = -1; k <= 1; k++) {
          const wy = cy + k * 24;
          strokeChiseled((ctx) => {
            ctx.beginPath();
            ctx.moveTo(bx - 16, wy);
            ctx.lineTo(bx + 16, wy);
            ctx.moveTo(bx + (k === 0 ? -6 : 6), wy - 7);
            ctx.lineTo(bx + (k === 0 ? -6 : 6), wy + 7);
          }, 1.8, false);
        }
      }

      // Recessed cartouche medallion ring framing each Deep-Time Threshold emblem
      strokeChiseled((ctx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 36, 0, Math.PI * 2);
      }, 2.6, true);

      // Unique chiseled symbol per Threshold (`r = 0` top modern cosmos down to `r = 7` bottom Big Bang)
      if (r === 0) {
        // Threshold 8: Modern Compass Rose / Cosmic Horizon
        strokeChiseled((ctx) => {
          ctx.beginPath();
          for (let a = 0; a < 8; a++) {
            const rad = (a / 8) * Math.PI * 2;
            const len = a % 2 === 0 ? 28 : 16;
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
          }
        }, 2.4, true);
      } else if (r === 1) {
        // Threshold 7: Agriculture & Stepped Temple Ziggurat
        strokeChiseled((ctx) => {
          ctx.beginPath();
          ctx.moveTo(cx - 26, cy + 20);
          ctx.lineTo(cx + 26, cy + 20);
          ctx.moveTo(cx - 20, cy + 8);
          ctx.lineTo(cx + 20, cy + 8);
          ctx.moveTo(cx - 12, cy - 4);
          ctx.lineTo(cx + 12, cy - 4);
          ctx.moveTo(cx, cy - 22);
          ctx.lineTo(cx - 12, cy - 4);
          ctx.moveTo(cx, cy - 22);
          ctx.lineTo(cx + 12, cy - 4);
        }, 2.4, true);
      } else if (r === 2) {
        // Threshold 6: Collective Learning / Twin Tablets & Flame
        strokeChiseled((ctx) => {
          ctx.beginPath();
          ctx.moveTo(cx - 18, cy + 16);
          ctx.lineTo(cx - 18, cy - 12);
          ctx.lineTo(cx, cy - 18);
          ctx.lineTo(cx + 18, cy - 12);
          ctx.lineTo(cx + 18, cy + 16);
          ctx.lineTo(cx, cy + 10);
          ctx.closePath();
          ctx.moveTo(cx, cy - 18);
          ctx.lineTo(cx, cy + 10);
        }, 2.2, true);
      } else if (r === 3) {
        // Threshold 5: Life on Earth / Tree of Life & Helix
        strokeChiseled((ctx) => {
          ctx.beginPath();
          ctx.moveTo(cx, cy + 24);
          ctx.lineTo(cx, cy - 22);
          ctx.moveTo(cx, cy + 4);
          ctx.quadraticCurveTo(cx - 20, cy - 4, cx - 18, cy - 16);
          ctx.moveTo(cx, cy + 4);
          ctx.quadraticCurveTo(cx + 20, cy - 4, cx + 18, cy - 16);
          ctx.moveTo(cx, cy - 6);
          ctx.quadraticCurveTo(cx - 14, cy - 16, cx - 8, cy - 24);
          ctx.moveTo(cx, cy - 6);
          ctx.quadraticCurveTo(cx + 14, cy - 16, cx + 8, cy - 24);
        }, 2.3, true);
      } else if (r === 4) {
        // Threshold 4: Earth & Solar System Concentric Orbits
        strokeChiseled((ctx) => {
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.moveTo(cx + 22, cy);
          ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        }, 2.2, true);
      } else if (r === 5) {
        // Threshold 3: New Chemical Elements / Atomic Tri-Orbit
        strokeChiseled((ctx) => {
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const rot = (k / 3) * Math.PI;
            for (let s = 0; s <= 24; s++) {
              const t = (s / 24) * Math.PI * 2;
              const ex = Math.cos(t) * 26;
              const ey = Math.sin(t) * 10;
              const px = cx + ex * Math.cos(rot) - ey * Math.sin(rot);
              const py = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
          }
        }, 1.9, true);
      } else if (r === 6) {
        // Threshold 2: Stars Light Up / Spiral Galaxy
        strokeChiseled((ctx) => {
          ctx.beginPath();
          for (const arm of [0, Math.PI]) {
            for (let s = 0; s <= 20; s++) {
              const u = s / 20;
              const ang = arm + u * Math.PI * 2.2;
              const rad = 3 + u * 24;
              const px = cx + Math.cos(ang) * rad;
              const py = cy + Math.sin(ang) * rad;
              if (s === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
          }
        }, 2.2, true);
      } else {
        // Threshold 1: The Big Bang / 12-Ray Primordial Starburst
        strokeChiseled((ctx) => {
          ctx.beginPath();
          for (let a = 0; a < 12; a++) {
            const rad = (a / 12) * Math.PI * 2;
            const len = a % 2 === 0 ? 28 : 18;
            ctx.moveTo(cx + Math.cos(rad) * 5, cy + Math.sin(rad) * 5);
            ctx.lineTo(cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
          }
        }, 2.4, true);
      }
    }
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.ClampToEdgeWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.ClampToEdgeWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(ec);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.ClampToEdgeWrapping;
  emissive.wrapT = THREE.ClampToEdgeWrapping;
  emissive.anisotropy = maxAnisotropy;

  return { albedo, bump, emissive };
}

/**
 * Generates a luminous `512×256` hammered solar-amber & chased antique-gold solar core texture
 * (warm glowing granulation, concentric golden celestial meridians, and solar flares) for the
 * Big History Shamash Sunburst Orrery core — replacing the plain yellow plastic sphere & octahedron!
 */
function createBigHistorySolarCoreTextureSet(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 256;
  const rand = createSeededRng(842159);

  const ac = document.createElement('canvas');
  ac.width = w;
  ac.height = h;
  const aCtx = ac.getContext('2d');

  const ec = document.createElement('canvas');
  ec.width = w;
  ec.height = h;
  const eCtx = ec.getContext('2d');

  if (aCtx && eCtx) {
    const grad = aCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#b45309');
    grad.addColorStop(0.25, '#ea8c14');
    grad.addColorStop(0.50, '#fbbf24');
    grad.addColorStop(0.75, '#ea8c14');
    grad.addColorStop(1.0, '#b45309');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, w, h);

    const eGrad = eCtx.createLinearGradient(0, 0, 0, h);
    eGrad.addColorStop(0.0, '#78350f');
    eGrad.addColorStop(0.50, '#f59e0b');
    eGrad.addColorStop(1.0, '#78350f');
    eCtx.fillStyle = eGrad;
    eCtx.fillRect(0, 0, w, h);

    // Rich solar plasma convection mottling & glowing amber filigree
    for (let i = 0; i < 140; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 10 + rand() * 34;
      const bright = rand() > 0.35;
      const gA = aCtx.createRadialGradient(x, y, 0, x, y, r);
      gA.addColorStop(0.0, bright ? 'rgba(255, 246, 200, 0.55)' : 'rgba(146, 64, 14, 0.42)');
      gA.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
      aCtx.fillStyle = gA;
      aCtx.beginPath();
      aCtx.arc(x, y, r, 0, Math.PI * 2);
      aCtx.fill();

      const gE = eCtx.createRadialGradient(x, y, 0, x, y, r);
      gE.addColorStop(0.0, bright ? 'rgba(255, 232, 148, 0.68)' : 'rgba(90, 32, 4, 0.32)');
      gE.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
      eCtx.fillStyle = gE;
      eCtx.beginPath();
      eCtx.arc(x, y, r, 0, Math.PI * 2);
      eCtx.fill();
    }

    // Subtle chased golden equator & meridian filigree rings etched across the solar orb
    aCtx.strokeStyle = 'rgba(255, 242, 194, 0.62)';
    aCtx.lineWidth = 2.2;
    aCtx.beginPath();
    aCtx.moveTo(0, h * 0.5);
    aCtx.lineTo(w, h * 0.5);
    for (let m = 0; m < 8; m++) {
      const mx = (m / 8) * w;
      aCtx.moveTo(mx, 0);
      aCtx.lineTo(mx, h);
    }
    aCtx.stroke();
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(ec);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.ClampToEdgeWrapping;
  emissive.anisotropy = maxAnisotropy;

  return { albedo, emissive };
}

export interface BigHistoryBrazierFireBinding {
  flameTimeUniform: { value: number };
  emberMat: THREE.MeshStandardMaterial;
  halos: Array<{
    sprite: THREE.Sprite;
    baseScale: number;
    baseOpacity: number;
    phase: number;
  }>;
  sparksMesh: THREE.InstancedMesh | null;
  sparkSeeds: Array<{
    baseX: number;
    baseY: number;
    baseZ: number;
    speed: number;
    phase: number;
    swirlRadius: number;
    swirlFreq: number;
    riseHeight: number;
    baseSize: number;
  }>;
}

const _bhBrazierSparkDummy = new THREE.Object3D();

/**
 * Updates all Big History temple brazier fire shaders, pulsing charcoal ember beds,
 * breathing warm firelight halos, and gently drifting rising ember sparks each frame.
 * Holds a graceful organic mid-flicker pose when `reducedMotion` is enabled.
 */
export function updateBigHistoryBrazierFireBindings(
  bindings: BigHistoryBrazierFireBinding[],
  timeSec: number,
  reducedMotion: boolean
): void {
  if (bindings.length === 0) return;

  const shaderTime = reducedMotion ? 2.4 : timeSec;
  const emberPulse = reducedMotion
    ? 1.28
    : 1.18 + 0.28 * Math.sin(timeSec * 6.4) + 0.14 * Math.sin(timeSec * 14.3);

  for (let b = 0; b < bindings.length; b++) {
    const binding = bindings[b];
    binding.flameTimeUniform.value = shaderTime;
    binding.emberMat.emissiveIntensity = emberPulse;

    for (let h = 0; h < binding.halos.length; h++) {
      const halo = binding.halos[h];
      if (reducedMotion) {
        halo.sprite.scale.set(halo.baseScale, halo.baseScale, 1);
        halo.sprite.material.opacity = halo.baseOpacity;
      } else {
        const wave =
          Math.sin(timeSec * 7.1 + halo.phase) * 0.56 +
          Math.sin(timeSec * 14.7 + halo.phase * 1.8) * 0.29 +
          Math.cos(timeSec * 22.9 + halo.phase * 2.5) * 0.15;
        const sc = halo.baseScale * (1.0 + wave * 0.13);
        halo.sprite.scale.set(sc, sc * (1.0 + wave * 0.06), 1);
        halo.sprite.material.opacity = Math.max(
          0.08,
          Math.min(0.85, halo.baseOpacity * (0.88 + wave * 0.20))
        );
      }
    }

    if (binding.sparksMesh && binding.sparkSeeds.length > 0) {
      for (let i = 0; i < binding.sparkSeeds.length; i++) {
        const s = binding.sparkSeeds[i];
        if (reducedMotion) {
          _bhBrazierSparkDummy.position.set(s.baseX, s.baseY, s.baseZ);
          _bhBrazierSparkDummy.scale.setScalar(0.0001);
          _bhBrazierSparkDummy.updateMatrix();
          binding.sparksMesh.setMatrixAt(i, _bhBrazierSparkDummy.matrix);
          continue;
        }
        const rawLife = timeSec * s.speed + s.phase;
        const life = rawLife - Math.floor(rawLife);
        const ang = life * s.swirlFreq + s.phase * 6.28318;
        const rad = s.swirlRadius * (0.28 + life * 1.18);
        const px = s.baseX + Math.cos(ang) * rad;
        const py = s.baseY + life * s.riseHeight;
        const pz = s.baseZ + Math.sin(ang) * rad;
        const env = Math.sin(life * Math.PI) * (1.0 - life * 0.32);
        const sc = Math.max(0.0001, s.baseSize * env);
        _bhBrazierSparkDummy.position.set(px, py, pz);
        _bhBrazierSparkDummy.rotation.set(timeSec * 2.4 + s.phase, timeSec * 1.9, 0);
        _bhBrazierSparkDummy.scale.set(sc, sc * 1.45, sc);
        _bhBrazierSparkDummy.updateMatrix();
        binding.sparksMesh.setMatrixAt(i, _bhBrazierSparkDummy.matrix);
      }
      binding.sparksMesh.instanceMatrix.needsUpdate = true;
    }
  }
}

/**
 * Generates a `256×256` glowing temple charcoal coal & molten ember fissure texture pair
 * for the Big History hammered-bronze fire cauldrons.
 */
function createBigHistoryEmberBedTextureSet(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
} {
  const size = 256;
  const rand = createSeededRng(735109);

  const ac = document.createElement('canvas');
  ac.width = size;
  ac.height = size;
  const aCtx = ac.getContext('2d');

  const ec = document.createElement('canvas');
  ec.width = size;
  ec.height = size;
  const eCtx = ec.getContext('2d');

  if (aCtx && eCtx) {
    // Molten orange-crimson glowing ember bed background (visible through coal fissures)
    const baseA = aCtx.createRadialGradient(128, 128, 12, 128, 128, 128);
    baseA.addColorStop(0.0, '#ffae24');
    baseA.addColorStop(0.45, '#e84d0a');
    baseA.addColorStop(0.82, '#7c1d08');
    baseA.addColorStop(1.0, '#2a0e06');
    aCtx.fillStyle = baseA;
    aCtx.fillRect(0, 0, size, size);

    const baseE = eCtx.createRadialGradient(128, 128, 10, 128, 128, 128);
    baseE.addColorStop(0.0, '#fff0a6');
    baseE.addColorStop(0.42, '#ff7714');
    baseE.addColorStop(0.78, '#b82504');
    baseE.addColorStop(1.0, '#1e0601');
    eCtx.fillStyle = baseE;
    eCtx.fillRect(0, 0, size, size);

    // Scatter irregular charred coal chunks leaving blazing hot ember cracks between them
    for (let i = 0; i < 95; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rx = 10 + rand() * 18;
      const ry = 8 + rand() * 15;
      const rot = rand() * Math.PI;
      const heatNearCenter = Math.max(0, 1 - Math.hypot(cx - 128, cy - 128) / 138);

      aCtx.save();
      aCtx.translate(cx, cy);
      aCtx.rotate(rot);
      aCtx.fillStyle = rand() > 0.35 ? '#26140e' : '#3a1a10';
      aCtx.beginPath();
      aCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      aCtx.fill();
      aCtx.restore();

      eCtx.save();
      eCtx.translate(cx, cy);
      eCtx.rotate(rot);
      // Cool charred top on outer coals; subtle smoldering crimson-orange crust on hot center coals
      eCtx.fillStyle = heatNearCenter > 0.48 ? 'rgba(90, 18, 2, 0.72)' : 'rgba(12, 4, 1, 0.90)';
      eCtx.beginPath();
      eCtx.ellipse(0, 0, rx * 0.86, ry * 0.86, 0, 0, Math.PI * 2);
      eCtx.fill();
      eCtx.restore();
    }
  }

  const albedo = new THREE.CanvasTexture(ac);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = maxAnisotropy;

  const emissive = new THREE.CanvasTexture(ec);
  emissive.colorSpace = THREE.SRGBColorSpace;
  emissive.wrapS = THREE.RepeatWrapping;
  emissive.wrapT = THREE.RepeatWrapping;
  emissive.anisotropy = maxAnisotropy;

  return { albedo, emissive };
}

/**
 * Generates a soft warm additive firelight glow aura sprite texture for temple fire braziers.
 */
function createBigHistoryFireHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 228, 146, 0.84)');
    g.addColorStop(0.26, 'rgba(255, 148, 36, 0.44)');
    g.addColorStop(0.62, 'rgba(232, 68, 10, 0.14)');
    g.addColorStop(1.0, 'rgba(200, 38, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a WebGL1/WebGL2-compatible self-luminous live flickering temple fire `ShaderMaterial`.
 * Uses per-vertex `aAnchor` (local brazier coal-bed origin) and `aSeed` (tongue phase) plus
 * world-position desynchronization so every brazier and every tongue dances independently
 * in 1 shared GPU draw call per layer with rich blackbody fire gradients and soft Fresnel edges.
 */
function createBigHistoryTempleFlameShaderMaterial(
  sharedTimeUniform: { value: number },
  isInnerCore: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedTimeUniform,
      uIsInner: { value: isInnerCore ? 1.0 : 0.0 },
    },
    vertexShader: `
      attribute float aSeed;
      attribute vec3 aAnchor;
      uniform float uTime;
      uniform float uIsInner;
      varying vec2 vUv;
      varying float vSeed;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 worldAnchor = modelMatrix * vec4(aAnchor, 1.0);
        float phase = aSeed + dot(worldAnchor.xz, vec2(0.41, 0.67));
        vSeed = phase;

        vec3 rel = position - aAnchor;
        float h = clamp(uv.y, 0.0, 1.0);
        float flex = pow(h, 1.38);

        // Volume-conserving organic multi-harmonic flame flicker & height crackle
        float stretch = 1.0
          + 0.15 * sin(uTime * 7.4 + phase)
          + 0.085 * sin(uTime * 13.9 + phase * 1.73)
          + 0.045 * cos(uTime * 21.6 + phase * 2.41);
        rel.y *= mix(1.0, stretch, smoothstep(0.0, 0.18, h));

        float radialPulse = 1.0 - (stretch - 1.0) * 0.40 + 0.065 * sin(uTime * 10.5 - h * 4.5 + phase);
        rel.xz *= radialPulse;

        // Traveling upward S-curve desert-breeze flame whip (base stays pinned in charcoal coals)
        float whipScale = uIsInner > 0.5 ? 0.58 : 1.0;
        float whipX = (sin(uTime * 6.2 - h * 5.8 + phase) * 0.074
                     + cos(uTime * 12.1 - h * 9.2 + phase * 1.6) * 0.028) * flex * whipScale;
        float whipZ = (cos(uTime * 5.4 - h * 5.3 + phase * 1.25) * 0.066
                     + sin(uTime * 10.8 - h * 8.6 + phase * 2.1) * 0.025) * flex * whipScale;
        rel.x += whipX;
        rel.z += whipZ;

        vec3 animatedPos = aAnchor + rel;
        vec4 mvPos = modelViewMatrix * vec4(animatedPos, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIsInner;
      varying vec2 vUv;
      varying float vSeed;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        v += 0.56 * vnoise(p);
        v += 0.29 * vnoise(p * 2.03 + vec2(3.7, 1.9));
        v += 0.15 * vnoise(p * 4.11 + vec2(8.1, 5.3));
        return v;
      }

      void main() {
        float h = clamp(vUv.y, 0.0, 1.0);
        float ang = vUv.x * 6.2831853;

        // Seam-free periodic cylindrical UV wrap with rising upward fire turbulence
        vec2 np = vec2(
          cos(ang) * 1.35 + sin(ang) * 0.85 + vSeed * 2.7,
          h * 3.1 - uTime * 2.55 + vSeed * 1.3
        );
        float n = fbm(np);
        float nDetail = vnoise(vec2(
          sin(ang) * 2.35 - vSeed * 2.1,
          h * 5.6 - uTime * 4.25
        ));
        float turb = n * 0.72 + nDetail * 0.28;

        // Organic licking flame silhouette erosion + smooth base & tip feathering
        float bodyPresence = turb + (1.0 - h) * 0.62;
        float flameMask = smoothstep(h * 0.94 - 0.10, h * 0.94 + 0.26, bodyPresence);
        float baseFade = smoothstep(0.0, 0.11, h);
        float tipFade = 1.0 - smoothstep(0.68, 1.0, h);
        float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));

        float heat = clamp((1.0 - h) * 0.68 + turb * 0.34 + ndv * 0.26 - 0.14, 0.0, 1.0);
        float crackle = 0.92 + 0.12 * sin(uTime * 11.4 + vSeed * 2.9 + h * 4.0);

        if (uIsInner > 0.5) {
          vec3 coreCol = mix(vec3(1.0, 0.54, 0.06), vec3(1.0, 0.97, 0.80), smoothstep(0.24, 0.80, heat));
          float coreAlpha = clamp(flameMask * baseFade * tipFade * pow(ndv, 0.82) * 0.74, 0.0, 0.78);
          if (coreAlpha < 0.015) discard;
          gl_FragColor = vec4(coreCol * crackle, coreAlpha);
        } else {
          vec3 cDeepRed = vec3(0.84, 0.14, 0.01);
          vec3 cBlazeOrg = vec3(1.00, 0.40, 0.03);
          vec3 cGoldAmber = vec3(1.00, 0.76, 0.16);
          vec3 cWhiteHot = vec3(1.00, 0.96, 0.78);

          vec3 col = mix(cDeepRed, cBlazeOrg, smoothstep(0.08, 0.38, heat));
          col = mix(col, cGoldAmber, smoothstep(0.36, 0.68, heat));
          col = mix(col, cWhiteHot, smoothstep(0.70, 0.96, heat));

          float softEdge = pow(ndv, 0.48);
          float alpha = clamp(flameMask * baseFade * tipFade * (0.18 + 0.82 * softEdge) * 0.95, 0.0, 0.95);
          if (alpha < 0.015) discard;
          gl_FragColor = vec4(col * crackle, alpha);
        }
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: isInnerCore ? THREE.AdditiveBlending : THREE.NormalBlending,
    side: THREE.DoubleSide,
  });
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
  carvedLimestoneMat: THREE.Material;
  trimLimestoneMat: THREE.Material;
  foliateCapitalMat: THREE.Material;
  finialLimestoneMat: THREE.Material;
  accentGlowMat: THREE.MeshStandardMaterial;
  secondaryGlowMat: THREE.MeshStandardMaterial;
  detailMappedMat: THREE.MeshStandardMaterial;
  stoneAlbedoMap: THREE.Texture;
  stoneBumpMap: THREE.Texture | null;
  maxAnisotropy: number;
  moldedPlinthGeo: THREE.BufferGeometry;
  moldedLimestonePlinthGeo: THREE.BufferGeometry;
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
    trimLimestoneMat,
    foliateCapitalMat,
    finialLimestoneMat,
    accentGlowMat,
    secondaryGlowMat,
    detailMappedMat,
    stoneAlbedoMap,
    stoneBumpMap,
    maxAnisotropy,
    moldedPlinthGeo,
    moldedLimestonePlinthGeo,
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
      useLightStone ? moldedLimestonePlinthGeo : moldedPlinthGeo,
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
      const dieCoreGeo = trackGeo(new THREE.OctahedronGeometry(0.54, 0));
      const gyroRingOuterGeo = trackGeo(new THREE.TorusGeometry(1.16, 0.052, 10, 36));
      const gyroRingInnerGeo = trackGeo(new THREE.TorusGeometry(0.94, 0.044, 10, 32));
      const gyroRingCoreGeo = trackGeo(new THREE.TorusGeometry(0.76, 0.036, 8, 28));

      // Grounded Brushed-Gold Meridian U-Cradle + Vertical Clock Axis Spindle (`y = 5.82 .. 8.80m`)
      // Raises dieCenterY to `7.22m` so outer gimbal clears `crown` (`5.85m`) by 21cm with zero clipping!
      const ceDieCenterY = 7.22;
      const ceCradleParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      ceCradleParts.push({
        geo: new THREE.CylinderGeometry(0.24, 0.36, 0.20, 12),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.92, 0),
      });
      const ceArc = new THREE.TorusGeometry(1.28, 0.056, 10, 32, Math.PI);
      ceArc.rotateZ(Math.PI);
      ceCradleParts.push({
        geo: ceArc,
        matrix: new THREE.Matrix4().makeTranslation(0, ceDieCenterY, 0),
      });
      ceCradleParts.push({
        geo: new THREE.CylinderGeometry(0.036, 0.044, 2.74, 8),
        matrix: new THREE.Matrix4().makeTranslation(0, 7.21, 0),
      });
      ceCradleParts.push({
        geo: new THREE.ConeGeometry(0.082, 0.24, 6),
        matrix: new THREE.Matrix4().makeTranslation(0, 8.68, 0),
      });
      const ceCradleGeo = trackGeo(mergeSimpleStaticGeometries(ceCradleParts));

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

        // Stepped Processor Crown + Grounded Triple-Gimbal Quantum Clock Die (ZERO crown clipping!)
        const crown = new THREE.Mesh(crownCapGeo, brushedGoldMat);
        crown.position.y = 5.68;
        crown.rotation.y = Math.PI / 8;

        const ceCradle = new THREE.Mesh(ceCradleGeo, brushedGoldMat);
        ceCradle.rotation.y = index * 0.45;

        const dieCore = new THREE.Mesh(dieCoreGeo, secondaryGlowMat);
        dieCore.position.y = ceDieCenterY;
        dieCore.rotation.y = index * 0.5;

        const ringA = new THREE.Mesh(gyroRingOuterGeo, brushedGoldMat);
        ringA.position.y = ceDieCenterY;
        ringA.rotation.set(0.62, index * 0.45, 0.28);

        const ringB = new THREE.Mesh(gyroRingInnerGeo, secondaryGlowMat);
        ringB.position.y = ceDieCenterY;
        ringB.rotation.set(-0.55, -index * 0.35, 0.45);

        const ringC = new THREE.Mesh(gyroRingCoreGeo, brushedGoldMat);
        ringC.position.y = ceDieCenterY;
        ringC.rotation.set(1.12, index * 0.25, -0.35);

        g.add(crown, ceCradle, dieCore, ringA, ringB, ringC);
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
      const innerOctaGeo = trackGeo(new THREE.OctahedronGeometry(0.58, 0));
      const gimbalLargeGeo = trackGeo(new THREE.TorusGeometry(1.38, 0.052, 10, 40));
      const gimbalMidGeo = trackGeo(new THREE.TorusGeometry(1.14, 0.044, 10, 36));
      const gimbalInnerGeo = trackGeo(new THREE.TorusGeometry(0.88, 0.036, 8, 30));
      const orbitalNodeGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));

      // Grounded Astrolabe U-Cradle & Central Vertical Axis Spindle seated squarely on `capital` (`y = 5.46m`)
      const csCoreY = 7.08;
      const csCradleParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      csCradleParts.push({
        geo: new THREE.CylinderGeometry(0.26, 0.40, 0.22, 12),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.55, 0),
      });
      const csArc = new THREE.TorusGeometry(1.50, 0.060, 10, 36, Math.PI);
      csArc.rotateZ(Math.PI);
      csCradleParts.push({
        geo: csArc,
        matrix: new THREE.Matrix4().makeTranslation(0, csCoreY, 0),
      });
      csCradleParts.push({
        geo: new THREE.CylinderGeometry(0.038, 0.046, 3.18, 8),
        matrix: new THREE.Matrix4().makeTranslation(0, 7.05, 0),
      });
      csCradleParts.push({
        geo: new THREE.ConeGeometry(0.085, 0.26, 6),
        matrix: new THREE.Matrix4().makeTranslation(0, 8.76, 0),
      });
      const csCradleGeo = trackGeo(mergeSimpleStaticGeometries(csCradleParts));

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

        // Grounded Astrolabe Cradle + Nested Polyhedral Quantum Core + 4 Solid Gimbal Rings
        const csCradle = new THREE.Mesh(csCradleGeo, brushedGoldMat);
        csCradle.rotation.y = index * 0.5;

        const innerCore = new THREE.Mesh(innerOctaGeo, accentGlowMat);
        innerCore.position.y = csCoreY;
        innerCore.rotation.y = index * 0.6;

        const gimA = new THREE.Mesh(gimbalLargeGeo, brushedGoldMat);
        gimA.position.y = csCoreY;
        gimA.rotation.set(0.45, index * 0.5, 0.2);

        const gimB = new THREE.Mesh(gimbalMidGeo, accentGlowMat);
        gimB.position.y = csCoreY;
        gimB.rotation.set(-0.72, -index * 0.35, 0.48);

        const gimC = new THREE.Mesh(gimbalLargeGeo, secondaryGlowMat);
        gimC.position.y = csCoreY;
        gimC.rotation.set(1.38, index * 0.25, -0.32);

        const gimInner = new THREE.Mesh(gimbalInnerGeo, brushedGoldMat);
        gimInner.position.y = csCoreY;
        gimInner.rotation.set(0.95, -index * 0.4, -0.52);

        // Anchor all 3 orbiting data nodes directly ON their gimbal tracks (ZERO floating disconnected orbs!)
        const csRingNodes: Array<[THREE.Euler, number, number, THREE.Material]> = [
          [gimA.rotation, 1.38, index * 0.7 + 0.4, secondaryGlowMat],
          [gimB.rotation, 1.14, index * 0.7 + 2.5, accentGlowMat],
          [gimC.rotation, 1.38, index * 0.7 + 4.4, secondaryGlowMat],
        ];
        for (const [euler, r, phi, mat] of csRingNodes) {
          const sat = new THREE.Mesh(orbitalNodeGeo, mat);
          const p = new THREE.Vector3(Math.cos(phi) * r, Math.sin(phi) * r, 0).applyEuler(euler);
          sat.position.set(p.x, csCoreY + p.y, p.z);
          g.add(sat);
        }

        g.add(csCradle, innerCore, gimA, gimB, gimC, gimInner);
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
      // MUSEUM-GRADE HIGH-GOTHIC BOTANICAL CONSERVATORY DNA ARCH & BIOLUMINESCENT SANCTUARY
      // Unified Great Hall Cotswold limestone stonework, real foliate capitals & sculpted fleuron finial,
      // monolithic beveled pointed arch (ZERO V-notch crack!), physically anchored brass botanical medallion
      // with smooth emerald cabochon lens, pointed-arch waterfall veil, and mathematically exact 3D DNA rungs.
      const waterPoolMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          roughness: 0.14,
          metalness: 0.18,
          emissive: new THREE.Color(0x059669),
          emissiveIntensity: 0.52,
          transparent: true,
          opacity: 0.86,
        })
      );
      const waterfallVeilMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x6ee7b7,
          roughness: 0.12,
          metalness: 0.1,
          emissive: new THREE.Color(0x10b981),
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.44,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const emeraldLensMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          roughness: 0.08,
          metalness: 0.14,
          emissive: new THREE.Color(0x059669),
          emissiveIntensity: 0.68,
          transparent: true,
          opacity: 0.92,
        })
      );

      // 1. Stepped Cotswold-Limestone Circular Basin Rim + Gilded Brass Water Lip
      const rawBasinRimGeo = new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.0, 0.0),
          new THREE.Vector2(2.74, 0.0),
          new THREE.Vector2(2.72, 0.24),
          new THREE.Vector2(2.58, 0.36),
          new THREE.Vector2(2.52, 0.52),
          new THREE.Vector2(2.26, 0.54),
          new THREE.Vector2(2.22, 0.20),
          new THREE.Vector2(0.0, 0.20),
        ],
        isSoftwareGl ? 18 : 28
      );
      const basinRimGeo = trackGeo(applyCardinalBoxStoneUvs(rawBasinRimGeo));
      const poolDiscGeo = trackGeo(new THREE.CircleGeometry(2.28, isSoftwareGl ? 18 : 28));

      // 2. Shared Fluted Cotswold-Limestone Column Geometry (`x = ±1.55m`, `y = 0.34 .. 5.06m`)
      const colStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const colBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.56, 0.66, 0.30, 8)),
        matrix: new THREE.Matrix4()
          .makeTranslation(0, 0.49, 0)
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
      });
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.48, 0.56, 0.24, 8)),
        matrix: new THREE.Matrix4()
          .makeTranslation(0, 0.76, 0)
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
      });
      // Main shaft + 8 classical vertical engaged flutes (`y = 0.88 .. 4.18m`)
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.42, 0.44, 3.30, 16)),
        matrix: new THREE.Matrix4().makeTranslation(0, 2.53, 0),
      });
      const fluteCount = isSoftwareGl ? 6 : 8;
      for (let f = 0; f < fluteCount; f++) {
        const fa = (f / fluteCount) * Math.PI * 2;
        colStoneParts.push({
          geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.082, 0.088, 3.24, 6)),
          matrix: new THREE.Matrix4().makeTranslation(
            Math.cos(fa) * 0.405,
            2.52,
            Math.sin(fa) * 0.405
          ),
        });
      }
      // Molded stone abacus block atop the Great Hall foliate bell capital (`y = 4.88 .. 5.06m`)
      colStoneParts.push({
        geo: applyMetricBoxUvs(new THREE.BoxGeometry(1.16, 0.18, 1.04)),
        matrix: new THREE.Matrix4().makeTranslation(0, 4.97, 0),
      });
      // Molded brass base torus, twin mid-shaft annulet bands, and abacus astragal molding
      for (const [ry, rad, tube] of [
        [0.88, 0.52, 0.042],
        [2.00, 0.495, 0.036],
        [3.12, 0.49, 0.036],
      ] as const) {
        const band = new THREE.TorusGeometry(rad, tube, 8, 22);
        band.rotateX(Math.PI * 0.5);
        colBrassParts.push({
          geo: band,
          matrix: new THREE.Matrix4().makeTranslation(0, ry, 0),
        });
      }
      colBrassParts.push({
        geo: new THREE.BoxGeometry(1.22, 0.052, 1.10),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.065, 0),
      });

      const bioColumnStoneGeo = trackGeo(mergeSimpleStaticGeometries(colStoneParts));
      const bioColumnBrassGeo = trackGeo(mergeSimpleStaticGeometries(colBrassParts));
      const bioCapitalGeo = trackGeo(createOrnateGothicPierCapitalGeometry(isSoftwareGl));
      const bioFinialGeo = trackGeo(createSculptedGothicFleuronFinialGeometry(isSoftwareGl));

      // 3. Single Monolithic Beveled Pointed Gothic Arch (`ExtrudeGeometry`, ZERO V-notch crack!)
      const springY = 5.05;
      const hwIn = 1.24;
      const apexIn = 6.82;
      const hwOut = 1.86;
      const apexOut = 7.42;
      const archSegs = isSoftwareGl ? 12 : 22;

      const cInR = createRoundedGothicArchCurve3(1, hwIn, springY, apexIn, 0);
      const cInL = createRoundedGothicArchCurve3(-1, hwIn, springY, apexIn, 0);
      const cOutR = createRoundedGothicArchCurve3(1, hwOut, springY, apexOut, 0);
      const cOutL = createRoundedGothicArchCurve3(-1, hwOut, springY, apexOut, 0);

      const archShape = new THREE.Shape();
      archShape.moveTo(-hwOut, springY);
      archShape.lineTo(-hwIn, springY);
      for (let i = 1; i <= archSegs; i++) {
        const p = cInL.getPoint(i / archSegs);
        archShape.lineTo(p.x, p.y);
      }
      for (let i = archSegs - 1; i >= 0; i--) {
        const p = cInR.getPoint(i / archSegs);
        archShape.lineTo(p.x, p.y);
      }
      archShape.lineTo(hwOut, springY);
      for (let i = 1; i <= archSegs; i++) {
        const p = cOutR.getPoint(i / archSegs);
        archShape.lineTo(p.x, p.y);
      }
      for (let i = archSegs - 1; i >= 0; i--) {
        const p = cOutL.getPoint(i / archSegs);
        archShape.lineTo(p.x, p.y);
      }
      archShape.closePath();

      const monolithArchGeo = applyCardinalBoxStoneUvs(
        new THREE.ExtrudeGeometry(archShape, {
          depth: 0.54,
          bevelEnabled: !isSoftwareGl,
          bevelThickness: 0.032,
          bevelSize: 0.032,
          bevelSegments: 2,
          steps: 1,
          curveSegments: isSoftwareGl ? 6 : 12,
        })
      );
      monolithArchGeo.translate(0, 0, -0.27);

      // Sleek carved limestone keystone clasp + tapered octagonal finial pedestal (`y = 6.91 .. 7.54m`)
      // Preserves the razor-sharp pointed Gothic arch silhouette cleanly up to the fleuron finial!
      const keystoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [
        { geo: monolithArchGeo, matrix: new THREE.Matrix4() },
        {
          geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.28, 0.42, 0.64)),
          matrix: new THREE.Matrix4().makeTranslation(0, 7.12, 0),
        },
        {
          geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.20, 0.28, 0.24, 8)),
          matrix: new THREE.Matrix4()
            .makeTranslation(0, 7.42, 0)
            .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
        },
      ];
      const bioArchStoneGeo = trackGeo(mergeSimpleStaticGeometries(keystoneParts));

      // 4. Merged Antique-Brass Arch Mouldings, Basin Lip, DNA Sockets, & Physically Anchored Medallion Tracery
      const archBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      // Basin inner water lip + outer base fillet
      const basinLipRing = new THREE.TorusGeometry(2.28, 0.048, 8, isSoftwareGl ? 24 : 36);
      basinLipRing.rotateX(Math.PI * 0.5);
      archBrassParts.push({
        geo: basinLipRing,
        matrix: new THREE.Matrix4().makeTranslation(0, 0.52, 0),
      });
      const basinBaseRing = new THREE.TorusGeometry(2.74, 0.045, 8, isSoftwareGl ? 24 : 36);
      basinBaseRing.rotateX(Math.PI * 0.5);
      archBrassParts.push({
        geo: basinBaseRing,
        matrix: new THREE.Matrix4().makeTranslation(0, 0.14, 0),
      });

      // Swept inner soffit & outer hood-moulding antique-brass fillets on both faces (`z = ±0.25m`)
      const trimTubeSegs = isSoftwareGl ? 12 : 22;
      for (const zSign of [-1, 1] as const) {
        const zOff = zSign * 0.255;
        for (const side of [-1, 1] as const) {
          archBrassParts.push({
            geo: new THREE.TubeGeometry(
              createRoundedGothicArchCurve3(side, hwIn - 0.015, springY, apexIn - 0.015, zOff),
              trimTubeSegs,
              0.032,
              6,
              false
            ),
            matrix: new THREE.Matrix4(),
          });
          archBrassParts.push({
            geo: new THREE.TubeGeometry(
              createRoundedGothicArchCurve3(side, hwOut + 0.01, springY, apexOut + 0.01, zOff),
              trimTubeSegs,
              0.028,
              6,
              false
            ),
            matrix: new THREE.Matrix4(),
          });
        }
      }
      // Sculpted octagonal antique-brass collar ring crowning the finial pedestal (`y = 7.52m`)
      const finialCollarRing = new THREE.TorusGeometry(0.22, 0.032, 8, 16);
      finialCollarRing.rotateX(Math.PI * 0.5);
      archBrassParts.push({
        geo: finialCollarRing,
        matrix: new THREE.Matrix4().makeTranslation(0, 7.51, 0),
      });

      // Bottom Stepped Brass DNA Water-Pedestal Socket (`y = 0.34..0.58m`)
      archBrassParts.push({
        geo: new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.34),
            new THREE.Vector2(0.62, 0.34),
            new THREE.Vector2(0.56, 0.46),
            new THREE.Vector2(0.48, 0.56),
            new THREE.Vector2(0.0, 0.56),
          ],
          18
        ),
        matrix: new THREE.Matrix4(),
      });
      const botHelixRing = new THREE.TorusGeometry(0.46, 0.04, 8, 24);
      botHelixRing.rotateX(Math.PI * 0.5);
      archBrassParts.push({
        geo: botHelixRing,
        matrix: new THREE.Matrix4().makeTranslation(0, 0.55, 0),
      });

      // Openwork 4-Rib Gothic Brass Crown Canopy catching the upper DNA helix tips (`y = 5.08 .. 5.42m`)
      const topHelixRing = new THREE.TorusGeometry(0.46, 0.042, 8, 28);
      topHelixRing.rotateX(Math.PI * 0.5);
      archBrassParts.push({
        geo: topHelixRing,
        matrix: new THREE.Matrix4().makeTranslation(0, 5.08, 0),
      });
      for (let c = 0; c < 4; c++) {
        const ca = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
        const cx = Math.cos(ca);
        const cz = Math.sin(ca);
        const crownCurve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(cx * 0.46, 5.08, cz * 0.46),
          new THREE.Vector3(cx * 0.32, 5.30, cz * 0.32),
          new THREE.Vector3(0, 5.40, 0)
        );
        archBrassParts.push({
          geo: new THREE.TubeGeometry(crownCurve, 8, 0.024, 6, false),
          matrix: new THREE.Matrix4(),
        });
      }
      archBrassParts.push({
        geo: new THREE.CylinderGeometry(0.075, 0.12, 0.14, 10),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.40, 0),
      });

      // Physically Anchored Gothic Brass Botanical Medallion (`y = 5.96m`, ZERO floating / ZERO clipping!)
      const medY = 5.96;
      archBrassParts.push({
        geo: new THREE.TorusGeometry(0.38, 0.042, 10, 28),
        matrix: new THREE.Matrix4().makeTranslation(0, medY, 0),
      });
      archBrassParts.push({
        geo: new THREE.TorusGeometry(0.265, 0.026, 8, 24),
        matrix: new THREE.Matrix4().makeTranslation(0, medY, 0),
      });
      // 8 delicate radial Gothic petal cusps framing the emerald cabochon bezel
      for (let p = 0; p < 8; p++) {
        const pa = (p / 8) * Math.PI * 2;
        pushStrutPart(
          archBrassParts,
          new THREE.Vector3(Math.cos(pa) * 0.265, medY + Math.sin(pa) * 0.265, 0),
          new THREE.Vector3(Math.cos(pa) * 0.38, medY + Math.sin(pa) * 0.38, 0),
          0.018,
          0.026,
          6
        );
      }
      // 4 Solid Structural Brass Stay Rods anchoring the medallion squarely to keystone, haunches & helix canopy hub
      pushStrutPart(
        archBrassParts,
        new THREE.Vector3(0, medY + 0.38, 0),
        new THREE.Vector3(0, apexIn + 0.04, 0),
        0.028,
        0.028,
        8
      );
      pushStrutPart(
        archBrassParts,
        new THREE.Vector3(0, medY - 0.38, 0),
        new THREE.Vector3(0, 5.42, 0),
        0.028,
        0.028,
        8
      );
      const haunchL = cInL.getPoint(0.46);
      const haunchR = cInR.getPoint(0.46);
      pushStrutPart(
        archBrassParts,
        new THREE.Vector3(-0.37, medY, 0),
        new THREE.Vector3(haunchL.x - 0.04, haunchL.y, 0),
        0.024,
        0.024,
        8
      );
      pushStrutPart(
        archBrassParts,
        new THREE.Vector3(0.37, medY, 0),
        new THREE.Vector3(haunchR.x + 0.04, haunchR.y, 0),
        0.024,
        0.024,
        8
      );

      const bioArchBrassGeo = trackGeo(mergeSimpleStaticGeometries(archBrassParts));

      // Smooth Translucent Emerald Cabochon Lens bezel-set inside the medallion (`y = 5.96m`)
      const emeraldLensGeo = trackGeo(
        new THREE.SphereGeometry(0.26, isSoftwareGl ? 12 : 20, isSoftwareGl ? 10 : 14)
      );
      emeraldLensGeo.scale(1, 1, 0.42);
      emeraldLensGeo.translate(0, medY, 0);

      // 5. Pointed-Arch Bioluminescent Waterfall Veil matching the exact Gothic arch silhouette!
      const veilShape = new THREE.Shape();
      traceRoundedGothicArchPath(veilShape, hwIn - 0.02, springY - 0.36, apexIn - 0.38);
      const cascadeVeilGeo = trackGeo(new THREE.ShapeGeometry(veilShape, isSoftwareGl ? 10 : 18));
      cascadeVeilGeo.translate(0, 0.36, -0.06);

      // 6. Mathematically Exact Circular-Projection 3D DNA Double Helix (`y = 0.54 .. 5.08m`)
      //    Strictly circular radius (`r = 0.46m`) so EVERY complementary base-pair rung connects
      //    strand-to-strand with zero gap or rotational drift from any 360° camera angle!
      const helixR = 0.46;
      const helixY0 = 0.54;
      const helixH = 4.54;
      const helixTurnsRad = Math.PI * 5.0; // 2.5 full graceful turns
      const helixSamples = isSoftwareGl ? 28 : 44;
      const helixPtsA: THREE.Vector3[] = [];
      const helixPtsB: THREE.Vector3[] = [];
      for (let s = 0; s <= helixSamples; s++) {
        const u = s / helixSamples;
        const ang = u * helixTurnsRad;
        const y = helixY0 + u * helixH;
        helixPtsA.push(new THREE.Vector3(Math.cos(ang) * helixR, y, Math.sin(ang) * helixR));
        helixPtsB.push(
          new THREE.Vector3(Math.cos(ang + Math.PI) * helixR, y, Math.sin(ang + Math.PI) * helixR)
        );
      }
      const helixGeoA = trackGeo(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(helixPtsA),
          isSoftwareGl ? 28 : 48,
          0.046,
          8,
          false
        )
      );
      const helixGeoB = trackGeo(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(helixPtsB),
          isSoftwareGl ? 28 : 48,
          0.046,
          8,
          false
        )
      );

      // 12 Exact Strand-to-Strand Dual-Colored Complementary Base-Pair Rungs + Central H-Bond Nodes
      const rungGoldParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const rungEmeraldParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const rungCount = 12;
      for (let r = 1; r <= rungCount; r++) {
        const u = r / (rungCount + 1);
        const ang = u * helixTurnsRad;
        const y = helixY0 + u * helixH;
        const pA = new THREE.Vector3(Math.cos(ang) * helixR, y, Math.sin(ang) * helixR);
        const pB = new THREE.Vector3(-pA.x, y, -pA.z);
        const pMid = new THREE.Vector3(0, y, 0);
        // Alternate complementary base-pair polarity (A-T / G-C visual rhythm)
        const goldFirst = r % 2 === 0;
        pushStrutPart(goldFirst ? rungGoldParts : rungEmeraldParts, pA, pMid, 0.022, 0.022, 6);
        pushStrutPart(goldFirst ? rungEmeraldParts : rungGoldParts, pMid, pB, 0.022, 0.022, 6);
        rungGoldParts.push({
          geo: new THREE.SphereGeometry(0.036, 8, 6),
          matrix: new THREE.Matrix4().makeTranslation(0, y, 0),
        });
      }
      const helixRungGoldGeo = trackGeo(mergeSimpleStaticGeometries(rungGoldParts));
      const helixRungEmeraldGeo = trackGeo(mergeSimpleStaticGeometries(rungEmeraldParts));

      return (index: number) => {
        const g = new THREE.Group();
        const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
        shadow.rotation.x = -Math.PI * 0.5;
        shadow.position.y = 0.018;

        const basin = new THREE.Mesh(basinRimGeo, carvedLimestoneMat);
        const pool = new THREE.Mesh(poolDiscGeo, waterPoolMat);
        pool.rotation.x = -Math.PI * 0.5;
        pool.position.y = 0.36;

        // Twin Fluted Cotswold-Limestone Columns + Real Great Hall Foliate Capitals
        for (const xSign of [-1, 1] as const) {
          const cx = xSign * 1.55;
          const colStone = new THREE.Mesh(bioColumnStoneGeo, trimLimestoneMat);
          colStone.position.x = cx;
          const colBrass = new THREE.Mesh(bioColumnBrassGeo, brushedGoldMat);
          colBrass.position.x = cx;
          const cap = new THREE.Mesh(bioCapitalGeo, foliateCapitalMat);
          cap.position.set(cx, 4.14, 0);
          cap.scale.set(0.74, 0.72, 0.70);
          g.add(colStone, colBrass, cap);
        }

        // Monolithic Pointed Gothic Arch + Carved Keystone + Real Great Hall Sculpted Fleuron Finial
        const archStone = new THREE.Mesh(bioArchStoneGeo, trimLimestoneMat);
        const archBrass = new THREE.Mesh(bioArchBrassGeo, brushedGoldMat);
        const apexFinial = new THREE.Mesh(bioFinialGeo, finialLimestoneMat);
        apexFinial.position.set(0, 7.50, 0);
        apexFinial.scale.setScalar(0.72);

        const emeraldLens = new THREE.Mesh(emeraldLensGeo, emeraldLensMat);
        const cascade = new THREE.Mesh(cascadeVeilGeo, waterfallVeilMat);

        // Self-contained 3D DNA Double Helix rotated gracefully per shrine inside its circular brass sockets
        const dnaGroup = new THREE.Group();
        dnaGroup.rotation.y = index * 0.62;
        dnaGroup.add(
          new THREE.Mesh(helixGeoA, accentGlowMat),
          new THREE.Mesh(helixGeoB, brushedGoldMat),
          new THREE.Mesh(helixRungGoldGeo, brushedGoldMat),
          new THREE.Mesh(helixRungEmeraldGeo, secondaryGlowMat)
        );

        g.add(shadow, basin, pool, archStone, archBrass, apexFinial, emeraldLens, cascade, dnaGroup);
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
      // MUSEUM-GRADE GRAND RENAISSANCE BRASS ARMILLARY SPHERE & BACKLIT CELESTIAL ORRERY
      // Replaces the smooth white column, featureless lilac ball & fat tubular hoops with:
      //  • Unified Great Hall Cotswold-limestone plinth, fluted observatory column & real foliate bell capital
      //  • 4 sweeping antique-brass Renaissance quadrant scroll brackets cradling a flat engraved Horizon Ring
      //  • Machined flat-beveled Meridian Circle + wide tilted 23.5° Engraved Zodiac Ecliptic Band (Roman I–XII & 5° ticks)
      //  • Anatomically exact Equator, Colures, Tropics of Cancer/Capricorn & Polar Circles + astrolabe spindle finial
      //  • Backlit deep-indigo & gold Engraved Star-Atlas Globe + translucent Cassini-division ring disc + 3 beveled worlds
      const brassScaleTex = createPhysicsBrassScaleTextureSet(maxAnisotropy);
      trackTex(brassScaleTex.albedo);
      trackTex(brassScaleTex.bump);

      const globeTex = createPhysicsCelestialGlobeTextureSet(maxAnisotropy);
      trackTex(globeTex.albedo);
      trackTex(globeTex.emissive);
      trackTex(globeTex.bump);

      const ringDiscTex = trackTex(createPhysicsPlanetaryRingTexture(maxAnisotropy));

      const engravedBrassMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: brassScaleTex.albedo,
          bumpMap: isSoftwareGl ? null : brassScaleTex.bump,
          bumpScale: 0.024,
          roughness: 0.28,
          metalness: 0.84,
          emissive: new THREE.Color(0x6e4a12),
          emissiveIntensity: 0.26,
          side: THREE.DoubleSide,
        })
      );
      const antiqueBrassMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe6be68,
          roughness: 0.25,
          metalness: 0.88,
          emissive: new THREE.Color(0x744b0e),
          emissiveIntensity: 0.28,
        })
      );
      const silverPewterMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe4dfd3,
          roughness: 0.24,
          metalness: 0.82,
          emissive: new THREE.Color(0x3a3730),
          emissiveIntensity: 0.26,
        })
      );
      const celestialGlobeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: globeTex.albedo,
          emissiveMap: globeTex.emissive,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.92,
          bumpMap: isSoftwareGl ? null : globeTex.bump,
          bumpScale: 0.015,
          roughness: 0.16,
          metalness: 0.18,
        })
      );
      const planetaryRingMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: ringDiscTex,
          emissiveMap: ringDiscTex,
          emissive: new THREE.Color(0xf6d896),
          emissiveIntensity: 0.45,
          roughness: 0.24,
          metalness: 0.12,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const solarOrbMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          roughness: 0.16,
          metalness: 0.55,
          emissive: new THREE.Color(0xd97706),
          emissiveIntensity: 0.72,
        })
      );
      const azureWorldMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.18,
          metalness: 0.32,
          emissive: new THREE.Color(0x1d4ed8),
          emissiveIntensity: 0.58,
        })
      );
      const pearlMoonMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xf1f5f9,
          roughness: 0.24,
          metalness: 0.36,
          emissive: new THREE.Color(0x94a3b8),
          emissiveIntensity: 0.42,
        })
      );

      // Seam-free polar-UV annular ring builder (`radialIsU = true` for planetary ring disc, `false` for engraved horizon scale)
      const buildPolarAnnulusGeo = (
        rIn: number,
        rOut: number,
        segs: number,
        radialIsU: boolean
      ): THREE.BufferGeometry => {
        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        for (let s = 0; s < segs; s++) {
          const u0 = s / segs;
          const u1 = (s + 1) / segs;
          const a0 = u0 * Math.PI * 2;
          const a1 = u1 * Math.PI * 2;
          const c0 = Math.cos(a0);
          const s0 = Math.sin(a0);
          const c1 = Math.cos(a1);
          const s1 = Math.sin(a1);

          const p00 = [c0 * rIn, 0, s0 * rIn];
          const p10 = [c0 * rOut, 0, s0 * rOut];
          const p11 = [c1 * rOut, 0, s1 * rOut];
          const p01 = [c1 * rIn, 0, s1 * rIn];

          const uv00 = radialIsU ? [0, u0] : [u0, 0];
          const uv10 = radialIsU ? [1, u0] : [u0, 1];
          const uv11 = radialIsU ? [1, u1] : [u1, 1];
          const uv01 = radialIsU ? [0, u1] : [u1, 0];

          // Two CCW triangles facing +Y
          for (const [p, uv] of [
            [p00, uv00],
            [p01, uv01],
            [p11, uv11],
            [p00, uv00],
            [p11, uv11],
            [p10, uv10],
          ] as const) {
            positions.push(p[0], p[1], p[2]);
            normals.push(0, 1, 0);
            uvs.push(uv[0], uv[1]);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.computeBoundingSphere();
        return geo;
      };

      // 1. Unified Cotswold-Limestone Fluted Observatory Column & Sculpted Octagonal Abacus (`y = 1.12 .. 3.58m`)
      const colStoneParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.66, 0.86, 0.30, 8)),
        matrix: new THREE.Matrix4()
          .makeTranslation(0, 1.27, 0)
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
      });
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.50, 0.54, 1.32, 16)),
        matrix: new THREE.Matrix4().makeTranslation(0, 2.08, 0),
      });
      const fluteCount = isSoftwareGl ? 6 : 10;
      for (let f = 0; f < fluteCount; f++) {
        const fa = (f / fluteCount) * Math.PI * 2;
        colStoneParts.push({
          geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.082, 0.088, 1.26, 6)),
          matrix: new THREE.Matrix4().makeTranslation(
            Math.cos(fa) * 0.49,
            2.08,
            Math.sin(fa) * 0.49
          ),
        });
      }
      // Molded octagonal abacus table crowning the Great Hall foliate bell capital (`y = 3.36 .. 3.58m`)
      colStoneParts.push({
        geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(1.06, 0.88, 0.22, 8)),
        matrix: new THREE.Matrix4()
          .makeTranslation(0, 3.47, 0)
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
      });
      const physColStoneGeo = trackGeo(mergeSimpleStaticGeometries(colStoneParts));
      const physCapitalGeo = trackGeo(createOrnateGothicPierCapitalGeometry(isSoftwareGl));

      // 2. Refined Brass Base Fillets, Abacus Cornice, 4 Sweeping Quadrant Scroll Brackets & Outer Meridian Frame (`centerY = 5.62m`)
      const centerY = 5.62;
      const horizonY = 5.56;
      const standBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

      // Refined twin plinth fillets (replaces chunky fat yellow pool-noodle collar!) + shaft band + abacus cornice rim
      for (const [ry, rad, tube] of [
        [0.96, 1.66, 0.036],
        [1.13, 1.50, 0.032],
        [1.42, 0.68, 0.032],
        [2.08, 0.59, 0.032],
        [3.58, 1.06, 0.038],
      ] as const) {
        const ring = new THREE.TorusGeometry(rad, tube, 8, 28);
        ring.rotateX(Math.PI * 0.5);
        standBrassParts.push({
          geo: ring,
          matrix: new THREE.Matrix4().makeTranslation(0, ry, 0),
        });
      }

      // Turned brass meridian pedestal cup supporting the bottom of the outer Meridian Circle (`y = 3.56 .. 3.74m`)
      standBrassParts.push({
        geo: new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 3.56),
            new THREE.Vector2(0.38, 3.56),
            new THREE.Vector2(0.30, 3.65),
            new THREE.Vector2(0.22, 3.74),
            new THREE.Vector2(0.0, 3.74),
          ],
          14
        ),
        matrix: new THREE.Matrix4(),
      });

      // 4 Sweeping Antique-Brass Renaissance Quadrant Scroll Brackets cradling the Horizon Ring (`r = 0.86 -> 2.11m`)
      // Clean, open silhouette (removed mid-height tie ring & inner wire loops so the lower sphere breathes freely!)
      const bracketSegs = isSoftwareGl ? 14 : 22;
      for (let b = 0; b < 4; b++) {
        const ba = b * Math.PI * 0.5;
        const cosA = Math.cos(ba);
        const sinA = Math.sin(ba);
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cosA * 0.86, 3.56, sinA * 0.86),
          new THREE.Vector3(cosA * 1.32, 3.92, sinA * 1.32),
          new THREE.Vector3(cosA * 1.84, 4.56, sinA * 1.84),
          new THREE.Vector3(cosA * 2.11, horizonY - 0.04, sinA * 2.11),
        ]);
        standBrassParts.push({
          geo: new THREE.TubeGeometry(armCurve, bracketSegs, 0.048, 8, false),
          matrix: new THREE.Matrix4(),
        });
        // Riveted cast-brass anchor foot & horizon clasp bracket
        standBrassParts.push({
          geo: new THREE.CylinderGeometry(0.085, 0.11, 0.08, 8),
          matrix: new THREE.Matrix4().makeTranslation(cosA * 0.86, 3.59, sinA * 0.86),
        });
        standBrassParts.push({
          geo: new THREE.BoxGeometry(0.16, 0.13, 0.16),
          matrix: new THREE.Matrix4()
            .makeTranslation(cosA * 2.11, horizonY - 0.05, sinA * 2.11)
            .multiply(new THREE.Matrix4().makeRotationY(-ba)),
        });
      }

      // Horizon Ring raised double inner & outer brass edge beads framing the flat engraved compass scale
      for (const [hr, hy] of [
        [1.98, horizonY + 0.052],
        [2.24, horizonY + 0.052],
        [1.98, horizonY - 0.052],
        [2.24, horizonY - 0.052],
      ] as const) {
        const bead = new THREE.TorusGeometry(hr, 0.021, 6, isSoftwareGl ? 36 : 56);
        bead.rotateX(Math.PI * 0.5);
        standBrassParts.push({
          geo: bead,
          matrix: new THREE.Matrix4().makeTranslation(0, hy, 0),
        });
      }

      // Machined Flat-Beveled Outer Meridian Circle (`rIn = 1.88, rOut = 1.97`, flat rectangular brass section!)
      const meridianShape = new THREE.Shape();
      meridianShape.absarc(0, 0, 1.97, 0, Math.PI * 2, false);
      const meridianHole = new THREE.Path();
      meridianHole.absarc(0, 0, 1.88, 0, Math.PI * 2, true);
      meridianShape.holes.push(meridianHole);
      const meridianRingGeo = new THREE.ExtrudeGeometry(meridianShape, {
        depth: 0.048,
        bevelEnabled: !isSoftwareGl,
        bevelThickness: 0.011,
        bevelSize: 0.011,
        bevelSegments: 1,
        curveSegments: isSoftwareGl ? 28 : 48,
      });
      meridianRingGeo.translate(0, 0, -0.024);
      standBrassParts.push({
        geo: meridianRingGeo,
        matrix: new THREE.Matrix4().makeTranslation(0, centerY, 0),
      });

      // 12 Subtle Riveted Brass Degree Index Studs around the Outer Meridian Circle + Zenith Observatory Finial
      for (let d = 0; d < 12; d++) {
        const da = (d / 12) * Math.PI * 2;
        standBrassParts.push({
          geo: new THREE.SphereGeometry(0.036, 8, 6),
          matrix: new THREE.Matrix4().makeTranslation(
            Math.cos(da) * 1.97,
            centerY + Math.sin(da) * 1.97,
            0
          ),
        });
      }
      standBrassParts.push({
        geo: new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.14, 0.0),
            new THREE.Vector2(0.12, 0.07),
            new THREE.Vector2(0.055, 0.14),
            new THREE.Vector2(0.095, 0.22),
            new THREE.Vector2(0.04, 0.32),
            new THREE.Vector2(0.0, 0.48),
          ],
          12
        ),
        matrix: new THREE.Matrix4().makeTranslation(0, centerY + 1.96, 0),
      });

      const physStandBrassGeo = trackGeo(mergeSimpleStaticGeometries(standBrassParts));

      // Flat Engraved Antique-Brass Horizon Scale Ring (top, bottom & vertical outer skirt)
      const horizonSegs = isSoftwareGl ? 36 : 64;
      const horizonTop = buildPolarAnnulusGeo(1.98, 2.24, horizonSegs, false);
      const horizonBot = buildPolarAnnulusGeo(1.98, 2.24, horizonSegs, false);
      horizonBot.rotateX(Math.PI);
      const physHorizonEngravedGeo = trackGeo(
        mergeSimpleStaticGeometries([
          { geo: horizonTop, matrix: new THREE.Matrix4().makeTranslation(0, horizonY + 0.052, 0) },
          { geo: horizonBot, matrix: new THREE.Matrix4().makeTranslation(0, horizonY - 0.052, 0) },
          {
            geo: new THREE.CylinderGeometry(2.24, 2.24, 0.104, horizonSegs, 1, true),
            matrix: new THREE.Matrix4().makeTranslation(0, horizonY, 0),
          },
          {
            geo: new THREE.CylinderGeometry(1.98, 1.98, 0.104, horizonSegs, 1, true),
            matrix: new THREE.Matrix4().makeTranslation(0, horizonY, 0),
          },
        ])
      );

      // 3. Streamlined Inner Tilted 23.5° Armillary Frame (Local origin = sphere center `(0, centerY, 0)`)
      //    Retains ONLY the turned polar axis spindle, wide engraved Zodiac Ecliptic Band, and ONE slender
      //    orthogonal silvered-pewter Colure circle so the backlit Star-Atlas Globe shines completely unobstructed!
      const cageR = 1.66;
      const cageBrassParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const cageSilverParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

      // Sleek Turned Polar Axis Spindle spanning South Pole (-1.92) -> Globe -> North Astrolabe Arrow (+2.58)
      cageBrassParts.push({
        geo: new THREE.CylinderGeometry(0.026, 0.030, 4.26, 10),
        matrix: new THREE.Matrix4().makeTranslation(0, 0.21, 0),
      });
      // Astrolabe sighting arrow tip at North Celestial Pole
      cageBrassParts.push({
        geo: new THREE.ConeGeometry(0.092, 0.30, 4),
        matrix: new THREE.Matrix4().makeTranslation(0, 2.46, 0),
      });
      // Turned brass polar locking collars at Meridian sockets (`±1.88`), Colure poles (`±1.66`), and Globe poles (`±0.80`)
      for (const py of [-1.88, -1.66, -0.80, 0.80, 1.66, 1.88, 2.18]) {
        cageBrassParts.push({
          geo: new THREE.SphereGeometry(Math.abs(py) < 1.0 ? 0.092 : 0.068, 10, 8),
          matrix: new THREE.Matrix4().makeTranslation(0, py, 0),
        });
      }
      // Teardrop brass plumb-bob finial beneath the South Celestial Pole
      cageBrassParts.push({
        geo: new THREE.ConeGeometry(0.065, 0.22, 8),
        matrix: new THREE.Matrix4()
          .makeTranslation(0, -2.08, 0)
          .multiply(new THREE.Matrix4().makeRotationX(Math.PI)),
      });

      // Ecliptic Band raised top & bottom burnished-gold bead rims
      const eclipticTiltMat = new THREE.Matrix4().makeRotationX(0.41);
      for (const ey of [-0.125, 0.125] as const) {
        const rim = new THREE.TorusGeometry(cageR + 0.008, 0.022, 6, isSoftwareGl ? 32 : 48);
        rim.rotateX(Math.PI * 0.5);
        rim.translate(0, ey, 0);
        cageBrassParts.push({ geo: rim, matrix: eclipticTiltMat.clone() });
      }

      // Single Slender Orthogonal Satin Silvered-Pewter Colure Circle anchoring the Ecliptic Band to both poles
      const colureRing = new THREE.TorusGeometry(cageR - 0.01, 0.026, 8, isSoftwareGl ? 32 : 48);
      colureRing.rotateY(Math.PI * 0.5);
      cageSilverParts.push({ geo: colureRing, matrix: new THREE.Matrix4() });

      const physCageBrassGeo = trackGeo(mergeSimpleStaticGeometries(cageBrassParts));
      const physCageSilverGeo = trackGeo(mergeSimpleStaticGeometries(cageSilverParts));

      // Wide Tilted 23.5° Engraved Zodiac Ecliptic Band (`r = 1.668m`, height `0.25m`, crisp Roman numerals I–XII!)
      const physEclipticBandGeo = trackGeo(
        new THREE.CylinderGeometry(cageR + 0.008, cageR + 0.008, 0.25, isSoftwareGl ? 36 : 56, 1, true)
      );
      physEclipticBandGeo.rotateX(0.41);

      // Illuminated Celestial Star-Atlas Globe + Translucent Cassini-Division Planetary Ring Disc
      const celestialGlobeGeo = trackGeo(
        new THREE.SphereGeometry(0.80, isSoftwareGl ? 20 : 36, isSoftwareGl ? 14 : 24)
      );
      const planetaryRingGeo = trackGeo(
        buildPolarAnnulusGeo(0.98, 1.42, isSoftwareGl ? 36 : 64, true)
      );

      // Detailed Beveled Orrery Planets + Miniature Brass Mounting Collars
      const solarOrbGeo = trackGeo(new THREE.SphereGeometry(0.145, 16, 12));
      const azureOrbGeo = trackGeo(new THREE.SphereGeometry(0.125, 16, 12));
      const pearlOrbGeo = trackGeo(new THREE.SphereGeometry(0.108, 14, 10));
      const orbBezelGeo = trackGeo(new THREE.TorusGeometry(0.155, 0.018, 6, 20));

      return (index: number) => {
        const g = new THREE.Group();

        // Grounded Contact Shadow + Stepped Cotswold-Limestone Plinth (ZERO fat yellow collar!)
        const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
        shadow.rotation.x = -Math.PI * 0.5;
        shadow.position.y = 0.018;
        const plinth = new THREE.Mesh(moldedLimestonePlinthGeo, carvedLimestoneMat);
        plinth.rotation.y = Math.PI / 8;

        // Fluted Cotswold-Limestone Observatory Column + Real Great Hall Foliate Bell Capital
        const colStone = new THREE.Mesh(physColStoneGeo, trimLimestoneMat);
        const cap = new THREE.Mesh(physCapitalGeo, foliateCapitalMat);
        cap.position.set(0, 2.66, 0);
        cap.scale.set(0.86, 0.72, 0.82);

        // Sweeping Renaissance Brass Stand + Horizon Ring + Outer Meridian Circle
        const standGroup = new THREE.Group();
        standGroup.rotation.y = index * Math.PI * 0.5;
        standGroup.add(
          new THREE.Mesh(physStandBrassGeo, antiqueBrassMat),
          new THREE.Mesh(physHorizonEngravedGeo, engravedBrassMat)
        );

        // Tilted 23.5° Armillary Sphere Frame, Engraved Zodiac Band, Star-Atlas Globe & Ring-Locked Worlds
        const cageGroup = new THREE.Group();
        cageGroup.position.y = centerY;
        cageGroup.rotation.z = -0.41;

        const globe = new THREE.Mesh(celestialGlobeGeo, celestialGlobeMat);
        globe.rotation.y = index * 1.15;

        const saturnDisc = new THREE.Mesh(planetaryRingGeo, planetaryRingMat);
        saturnDisc.rotation.set(0.14, index * 0.6, 0.08);

        // 3 Beveled Orrery Planets seated mathematically ON the Engraved Zodiac Band & single silvered Colure!
        const xAxis = new THREE.Vector3(1, 0, 0);
        // 1. Solar Gold Orb on outer edge of the Wide Engraved Zodiac Ecliptic Band
        const sunPhi = 0.68 + index * 1.1;
        const sunPos = new THREE.Vector3(
          Math.cos(sunPhi) * (cageR + 0.02),
          0,
          Math.sin(sunPhi) * (cageR + 0.02)
        ).applyAxisAngle(xAxis, 0.41);
        const sunWrap = new THREE.Group();
        sunWrap.position.copy(sunPos);
        sunWrap.add(
          new THREE.Mesh(solarOrbGeo, solarOrbMat),
          new THREE.Mesh(orbBezelGeo, antiqueBrassMat)
        );

        // 2. Sapphire-Azure World on the opposite arc of the Wide Engraved Zodiac Ecliptic Band
        const azPhi = sunPhi + Math.PI - 0.35;
        const azPos = new THREE.Vector3(
          Math.cos(azPhi) * (cageR + 0.02),
          0,
          Math.sin(azPhi) * (cageR + 0.02)
        ).applyAxisAngle(xAxis, 0.41);
        const azWrap = new THREE.Group();
        azWrap.position.copy(azPos);
        const azBezel = new THREE.Mesh(orbBezelGeo, silverPewterMat);
        azBezel.scale.setScalar(0.86);
        azBezel.rotation.x = Math.PI * 0.5;
        azWrap.add(new THREE.Mesh(azureOrbGeo, azureWorldMat), azBezel);

        // 3. Silver-Pearl Moon mounted directly ON the single orthogonal silvered Colure ring (local YZ plane)
        const moonTheta = 0.78 + index * 0.55;
        const colureR = cageR - 0.01;
        const moonWrap = new THREE.Group();
        moonWrap.position.set(0, Math.sin(moonTheta) * colureR, Math.cos(moonTheta) * colureR);
        const moonBezel = new THREE.Mesh(orbBezelGeo, antiqueBrassMat);
        moonBezel.scale.setScalar(0.76);
        moonBezel.rotation.y = Math.PI * 0.5;
        moonWrap.add(new THREE.Mesh(pearlOrbGeo, pearlMoonMat), moonBezel);

        cageGroup.add(
          new THREE.Mesh(physCageBrassGeo, antiqueBrassMat),
          new THREE.Mesh(physCageSilverGeo, silverPewterMat),
          new THREE.Mesh(physEclipticBandGeo, engravedBrassMat),
          globe,
          saturnDisc,
          sunWrap,
          azWrap,
          moonWrap
        );
        standGroup.add(cageGroup);

        g.add(shadow, plinth, colStone, cap, standGroup);
        return g;
      };
    }

    case 'bighistory': {
      // MUSEUM-GRADE DEEP-TIME THRESHOLD ZIGGURAT, ENGRAVED SANDSTONE OBELISK,
      // HAMMERED-BRONZE TRIPOD FIRE BRAZIERS & BABYLONIAN SHAMASH SUNBURST SUNDIAL CROWN
      const obeliskTex = createBigHistoryObeliskTextureSet(maxAnisotropy);
      trackTex(obeliskTex.albedo);
      trackTex(obeliskTex.bump);
      trackTex(obeliskTex.emissive);

      const solarTex = createBigHistorySolarCoreTextureSet(maxAnisotropy);
      trackTex(solarTex.albedo);
      trackTex(solarTex.emissive);

      const sundialScaleTex = createPhysicsBrassScaleTextureSet(maxAnisotropy);
      trackTex(sundialScaleTex.albedo);
      trackTex(sundialScaleTex.bump);

      const obeliskStoneMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: obeliskTex.albedo,
          bumpMap: isSoftwareGl ? null : obeliskTex.bump,
          bumpScale: 0.042,
          emissiveMap: obeliskTex.emissive,
          emissive: new THREE.Color(0xffe09a),
          emissiveIntensity: 0.65,
          roughness: 0.62,
          metalness: 0.08,
        })
      );
      const antiqueBronzeMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x5c462c,
          roughness: 0.36,
          metalness: 0.84,
          emissive: new THREE.Color(0x281b0b),
          emissiveIntensity: 0.24,
        })
      );
      const electrumGoldMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe9c46e,
          roughness: 0.24,
          metalness: 0.88,
          emissive: new THREE.Color(0x7c5010),
          emissiveIntensity: 0.30,
        })
      );
      const engravedSundialMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: sundialScaleTex.albedo,
          bumpMap: isSoftwareGl ? null : sundialScaleTex.bump,
          bumpScale: 0.022,
          roughness: 0.28,
          metalness: 0.84,
          emissive: new THREE.Color(0x6e4a12),
          emissiveIntensity: 0.26,
          side: THREE.DoubleSide,
        })
      );
      const solarCoreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: solarTex.albedo,
          emissiveMap: solarTex.emissive,
          emissive: new THREE.Color(0xfff0c4),
          emissiveIntensity: 0.88,
          roughness: 0.20,
          metalness: 0.25,
        })
      );
      const emberTex = createBigHistoryEmberBedTextureSet(maxAnisotropy);
      trackTex(emberTex.albedo);
      trackTex(emberTex.emissive);
      const fireHaloTex = trackTex(createBigHistoryFireHaloTexture());

      const emberBedMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: emberTex.albedo,
          emissiveMap: emberTex.emissive,
          emissive: new THREE.Color(0xff922b),
          emissiveIntensity: 1.28,
          roughness: 0.78,
          metalness: 0.04,
        })
      );
      const sharedFlameTimeUniform = { value: 2.4 };
      const outerFlameMat = trackMat(
        createBigHistoryTempleFlameShaderMaterial(sharedFlameTimeUniform, false)
      );
      const innerFlameMat = trackMat(
        createBigHistoryTempleFlameShaderMaterial(sharedFlameTimeUniform, true)
      );
      const brazierSparkGeo = trackGeo(new THREE.OctahedronGeometry(0.017, 0));
      const brazierSparkMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffbc42,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        })
      );
      const oceanEarthMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.20,
          metalness: 0.28,
          emissive: new THREE.Color(0x1e40af),
          emissiveIntensity: 0.52,
        })
      );
      const moltenEpochMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfb923c,
          roughness: 0.34,
          metalness: 0.22,
          emissive: new THREE.Color(0xc2410c),
          emissiveIntensity: 0.72,
        })
      );
      const silverEpochMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.24,
          metalness: 0.45,
          emissive: new THREE.Color(0x64748b),
          emissiveIntensity: 0.35,
        })
      );

      // 1. Authentic Buttressed Sumerian Stepped Ziggurat (`y = 0 .. 2.02m`, footprint ≤ 4.90m matching collision math!)
      const zigAshlarParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const zigTrimParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const zigGoldParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

      const tierSpecs = [
        { w: 4.82, h: 0.62, y0: 0.0, pilasters: 5 },
        { w: 3.74, h: 0.60, y0: 0.70, pilasters: 4 },
        { w: 2.68, h: 0.58, y0: 1.37, pilasters: 3 },
      ] as const;

      for (const ts of tierSpecs) {
        const yMid = ts.y0 + ts.h * 0.5;
        // Main ashlar limestone tier core
        zigAshlarParts.push({
          geo: applyMetricBoxUvs(new THREE.BoxGeometry(ts.w, ts.h, ts.w)),
          matrix: new THREE.Matrix4().makeTranslation(0, yMid, 0),
        });
        // Overhanging beveled Cotswold-limestone coping ledge crowning each tier
        zigTrimParts.push({
          geo: applyMetricBoxUvs(new THREE.BoxGeometry(ts.w + 0.10, 0.08, ts.w + 0.10)),
          matrix: new THREE.Matrix4().makeTranslation(0, ts.y0 + ts.h + 0.04, 0),
        });
        // Slim inlaid antique-gold architectural frieze band tucked right under the coping overhang
        zigGoldParts.push({
          geo: new THREE.BoxGeometry(ts.w + 0.06, 0.032, ts.w + 0.06),
          matrix: new THREE.Matrix4().makeTranslation(0, ts.y0 + ts.h - 0.015, 0),
        });

        // Rhythmic Mesopotamian vertical wall pilasters along all 4 sides of each tier (clear of front stair!)
        const half = ts.w * 0.5;
        for (let p = 0; p < ts.pilasters; p++) {
          const offset = ((p / (ts.pilasters - 1)) - 0.5) * (ts.w - 0.56);
          // Left (-X) & Right (+X) sides
          for (const xSign of [-1, 1] as const) {
            zigTrimParts.push({
              geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.08, ts.h - 0.04, 0.22)),
              matrix: new THREE.Matrix4().makeTranslation(xSign * (half + 0.03), yMid, offset),
            });
          }
          // Rear (-Z) side
          zigTrimParts.push({
            geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.22, ts.h - 0.04, 0.08)),
            matrix: new THREE.Matrix4().makeTranslation(offset, yMid, -(half + 0.03)),
          });
          // Front (+Z) side outside the central processional stairway (`|offset| > 0.78m`)
          if (Math.abs(offset) > 0.78) {
            zigTrimParts.push({
              geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.22, ts.h - 0.04, 0.08)),
              matrix: new THREE.Matrix4().makeTranslation(offset, yMid, half + 0.03),
            });
          }
        }
      }

      // 9 Solid Carved Cotswold-Limestone Processional Steps + Solid Stepped Stone Parapet Cheek Walls
      const stepCount = 9;
      for (let k = 0; k < stepCount; k++) {
        const topY = ((stepCount - k) / stepCount) * 2.00;
        const zFront = 1.36 + (k + 1) * 0.142;
        zigTrimParts.push({
          geo: applyMetricBoxUvs(new THREE.BoxGeometry(1.12, topY, 0.18)),
          matrix: new THREE.Matrix4().makeTranslation(0, topY * 0.5, zFront - 0.09),
        });
        zigGoldParts.push({
          geo: new THREE.BoxGeometry(1.13, 0.028, 0.038),
          matrix: new THREE.Matrix4().makeTranslation(0, topY - 0.012, zFront - 0.012),
        });
      }
      // Solid 3-tier stepped Cotswold-limestone stair parapet walls & entrance newel piers (ZERO bare floating poles!)
      const parapetSteps = [
        { z0: 1.34, z1: 1.80, h: 2.10 },
        { z0: 1.80, z1: 2.24, h: 1.44 },
        { z0: 2.24, z1: 2.66, h: 0.78 },
      ] as const;
      for (const xSign of [-1, 1] as const) {
        const px = xSign * 0.67;
        for (const ps of parapetSteps) {
          const d = ps.z1 - ps.z0;
          const zMid = (ps.z0 + ps.z1) * 0.5;
          zigAshlarParts.push({
            geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.20, ps.h, d)),
            matrix: new THREE.Matrix4().makeTranslation(px, ps.h * 0.5, zMid),
          });
          zigTrimParts.push({
            geo: applyMetricBoxUvs(new THREE.BoxGeometry(0.26, 0.075, d + 0.05)),
            matrix: new THREE.Matrix4().makeTranslation(px, ps.h + 0.038, zMid),
          });
          zigGoldParts.push({
            geo: new THREE.BoxGeometry(0.18, 0.026, d + 0.02),
            matrix: new THREE.Matrix4().makeTranslation(px, ps.h + 0.088, zMid),
          });
        }
        // Entrance newel finial pyramidion cap at the foot of each stone stair cheek (`z = 2.58m`)
        const newelCap = new THREE.ConeGeometry(0.12, 0.16, 4);
        newelCap.rotateY(Math.PI * 0.25);
        zigGoldParts.push({
          geo: newelCap,
          matrix: new THREE.Matrix4().makeTranslation(px, 0.94, 2.56),
        });
      }

      // Carved Cotswold-Limestone Obelisk Die Plinth (`y = 2.02 .. 2.28m`) + Cavetto Cornice (`y = 5.28 .. 5.66m`)
      zigTrimParts.push({
        geo: applyMetricBoxUvs(new THREE.BoxGeometry(1.54, 0.26, 1.54)),
        matrix: new THREE.Matrix4().makeTranslation(0, 2.15, 0),
      });
      zigGoldParts.push({
        geo: new THREE.BoxGeometry(1.36, 0.065, 1.36),
        matrix: new THREE.Matrix4().makeTranslation(0, 2.30, 0),
      });

      // Authentic Concave Flared Egyptian Cavetto Cornice (`LatheGeometry`, 4 sides rotated 45°)
      const rawCavettoGeo = new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.58, 0.0),
          new THREE.Vector2(0.61, 0.08),
          new THREE.Vector2(0.66, 0.18),
          new THREE.Vector2(0.75, 0.27),
          new THREE.Vector2(0.80, 0.32),
          new THREE.Vector2(0.0, 0.32),
        ],
        4
      );
      const cavettoStoneGeo = applyCardinalBoxStoneUvs(rawCavettoGeo);
      zigTrimParts.push({
        geo: cavettoStoneGeo,
        matrix: new THREE.Matrix4()
          .makeTranslation(0, 5.30, 0)
          .multiply(new THREE.Matrix4().makeRotationY(Math.PI * 0.25)),
      });
      // Lower gilded Egyptian torus-roll collar + upper pyramidion seat frieze (`y = 5.26m` & `5.66m`)
      zigGoldParts.push({
        geo: new THREE.BoxGeometry(0.92, 0.085, 0.92),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.27, 0),
      });
      zigGoldParts.push({
        geo: new THREE.BoxGeometry(1.12, 0.065, 1.12),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.64, 0),
      });
      zigGoldParts.push({
        geo: new THREE.BoxGeometry(0.88, 0.075, 0.88),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.70, 0),
      });

      // 4 Slender Burnished Antique-Gold Corner Arris Mouldings framing the Tapered Obelisk Shaft (`y = 2.30 .. 5.26m`)
      const shaftBotHalf = 0.61;
      const shaftTopHalf = 0.42;
      for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ] as const) {
        pushStrutPart(
          zigGoldParts,
          new THREE.Vector3(sx * shaftBotHalf, 2.30, sz * shaftBotHalf),
          new THREE.Vector3(sx * shaftTopHalf, 5.26, sz * shaftTopHalf),
          0.025,
          0.030,
          6
        );
      }

      // Chiseled Electrum-Gold Pyramidion (`y = 5.73 .. 6.57m`) with 4 Raised Corner Ribs & Embossed Solar Medallions
      const pyraGeo = new THREE.ConeGeometry(0.61, 0.84, 4);
      pyraGeo.rotateY(Math.PI * 0.25);
      zigGoldParts.push({
        geo: pyraGeo,
        matrix: new THREE.Matrix4().makeTranslation(0, 6.15, 0),
      });
      for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ] as const) {
        pushStrutPart(
          zigGoldParts,
          new THREE.Vector3(sx * 0.43, 5.73, sz * 0.43),
          new THREE.Vector3(0, 6.57, 0),
          0.018,
          0.028,
          6
        );
      }
      // 4 Embossed Golden Solar-Disc Medallions mounted flush onto the 4 triangular pyramidion faces
      const pyraSlopeAngle = Math.atan2(0.43, 0.84);
      for (let f = 0; f < 4; f++) {
        const fa = f * Math.PI * 0.5;
        const disc = new THREE.CylinderGeometry(0.115, 0.125, 0.035, 14);
        disc.rotateX(Math.PI * 0.5 - pyraSlopeAngle);
        const m = new THREE.Matrix4()
          .makeRotationY(fa)
          .multiply(new THREE.Matrix4().makeTranslation(0, 6.08, 0.25));
        zigGoldParts.push({ geo: disc, matrix: m });
      }
      // Turned Lotus Calyx Pedestal seated atop the pyramidion apex (`y = 6.50 .. 6.84m`)
      zigGoldParts.push({
        geo: new THREE.LatheGeometry(
          [
            new THREE.Vector2(0.0, 6.50),
            new THREE.Vector2(0.16, 6.50),
            new THREE.Vector2(0.10, 6.60),
            new THREE.Vector2(0.19, 6.74),
            new THREE.Vector2(0.14, 6.84),
            new THREE.Vector2(0.0, 6.84),
          ],
          14
        ),
        matrix: new THREE.Matrix4(),
      });

      // 4 Stepped Octagonal Limestone Brazier Pedestals seated squarely on Tier 2 corners (`y = 1.37 .. 1.51m`)
      const brazierCorners: ReadonlyArray<[number, number]> = [
        [-1.58, -1.58],
        [1.58, -1.58],
        [-1.58, 1.58],
        [1.58, 1.58],
      ];
      for (const [cx, cz] of brazierCorners) {
        zigTrimParts.push({
          geo: applyMetricCylinderUvs(new THREE.CylinderGeometry(0.25, 0.30, 0.14, 8)),
          matrix: new THREE.Matrix4()
            .makeTranslation(cx, 1.44, cz)
            .multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)),
        });
      }

      const zigguratAshlarGeo = trackGeo(mergeSimpleStaticGeometries(zigAshlarParts));
      const zigguratTrimGeo = trackGeo(mergeSimpleStaticGeometries(zigTrimParts));
      const zigguratGoldGeo = trackGeo(mergeSimpleStaticGeometries(zigGoldParts));

      // 2. Explicit 4-Face Tapered Carved Sandstone Obelisk Shaft (`y = 2.28 .. 5.26m`) with Exact 1-to-1 `[0..1]` Face UVs!
      const buildTaperedObeliskGeo = (
        yBot: number,
        yTop: number,
        hBot: number,
        hTop: number
      ): THREE.BufferGeometry => {
        const positions: number[] = [];
        const normals: number[] = [];
        const uvs: number[] = [];
        const faces: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [
          // +Z front
          [
            new THREE.Vector3(-hBot, yBot, hBot),
            new THREE.Vector3(hBot, yBot, hBot),
            new THREE.Vector3(hTop, yTop, hTop),
            new THREE.Vector3(-hTop, yTop, hTop),
          ],
          // +X right
          [
            new THREE.Vector3(hBot, yBot, hBot),
            new THREE.Vector3(hBot, yBot, -hBot),
            new THREE.Vector3(hTop, yTop, -hTop),
            new THREE.Vector3(hTop, yTop, hTop),
          ],
          // -Z back
          [
            new THREE.Vector3(hBot, yBot, -hBot),
            new THREE.Vector3(-hBot, yBot, -hBot),
            new THREE.Vector3(-hTop, yTop, -hTop),
            new THREE.Vector3(hTop, yTop, -hTop),
          ],
          // -X left
          [
            new THREE.Vector3(-hBot, yBot, -hBot),
            new THREE.Vector3(-hBot, yBot, hBot),
            new THREE.Vector3(-hTop, yTop, hTop),
            new THREE.Vector3(-hTop, yTop, -hTop),
          ],
        ];
        for (const [bl, br, tr, tl] of faces) {
          const e1 = new THREE.Vector3().subVectors(br, bl);
          const e2 = new THREE.Vector3().subVectors(tl, bl);
          const n = new THREE.Vector3().crossVectors(e1, e2).normalize();
          for (const [v, uv] of [
            [bl, [0, 0]],
            [br, [1, 0]],
            [tr, [1, 1]],
            [bl, [0, 0]],
            [tr, [1, 1]],
            [tl, [0, 1]],
          ] as const) {
            positions.push(v.x, v.y, v.z);
            normals.push(n.x, n.y, n.z);
            uvs.push(uv[0], uv[1]);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.computeBoundingSphere();
        return geo;
      };
      const obeliskShaftGeo = trackGeo(buildTaperedObeliskGeo(2.28, 5.26, shaftBotHalf, shaftTopHalf));

      // 3. Hammered Antique-Bronze Tripod Temple Fire Braziers + Living Flickering Multi-Tongued Fire
      const brazierBronzeParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const brazierGoldParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      const brazierEmberParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

      interface TempleFlamePart {
        geo: THREE.BufferGeometry;
        matrix: THREE.Matrix4;
        seed: number;
        anchor: [number, number, number];
      }
      const brazierOuterFlameParts: TempleFlamePart[] = [];
      const brazierInnerFlameParts: TempleFlamePart[] = [];

      // Sleek 14-ring sinuous temple-fire tongue (height = 1.0m, maxR = 0.21m) for smooth GPU vertex S-curve whipping
      const flameProfilePts: THREE.Vector2[] = [
        new THREE.Vector2(0.012, 0.0),
        new THREE.Vector2(0.135, 0.06),
        new THREE.Vector2(0.195, 0.14),
        new THREE.Vector2(0.210, 0.23),
        new THREE.Vector2(0.196, 0.33),
        new THREE.Vector2(0.172, 0.43),
        new THREE.Vector2(0.144, 0.53),
        new THREE.Vector2(0.114, 0.63),
        new THREE.Vector2(0.086, 0.72),
        new THREE.Vector2(0.060, 0.80),
        new THREE.Vector2(0.038, 0.87),
        new THREE.Vector2(0.020, 0.93),
        new THREE.Vector2(0.008, 0.97),
        new THREE.Vector2(0.001, 1.0),
      ];
      const baseFlameTongue = new THREE.LatheGeometry(flameProfilePts, isSoftwareGl ? 8 : 12);
      baseFlameTongue.computeVertexNormals();

      const mergeTempleFlameTongues = (parts: TempleFlamePart[]): THREE.BufferGeometry => {
        const expanded = parts.map(({ geo, matrix, seed, anchor }) => {
          const nonIdx = geo.index ? geo.toNonIndexed() : geo;
          return { nonIdx, ownsNonIdx: nonIdx !== geo, srcGeo: geo, matrix, seed, anchor };
        });
        let totalVerts = 0;
        for (const e of expanded) totalVerts += e.nonIdx.attributes.position.count;

        const positions = new Float32Array(totalVerts * 3);
        const normals = new Float32Array(totalVerts * 3);
        const uvs = new Float32Array(totalVerts * 2);
        const seeds = new Float32Array(totalVerts);
        const anchors = new Float32Array(totalVerts * 3);
        const normalMat = new THREE.Matrix3();
        const v = new THREE.Vector3();

        let offset = 0;
        for (const { nonIdx, ownsNonIdx, srcGeo, matrix, seed, anchor } of expanded) {
          normalMat.getNormalMatrix(matrix);
          const posAttr = nonIdx.attributes.position;
          const normAttr = nonIdx.attributes.normal;
          const uvAttr = nonIdx.attributes.uv;
          const count = posAttr.count;
          for (let i = 0; i < count; i++) {
            const idx = offset + i;
            const d3 = idx * 3;
            const d2 = idx * 2;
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
            seeds[idx] = seed;
            anchors[d3] = anchor[0];
            anchors[d3 + 1] = anchor[1];
            anchors[d3 + 2] = anchor[2];
          }
          offset += count;
          if (ownsNonIdx) nonIdx.dispose();
          srcGeo.dispose();
        }

        const merged = new THREE.BufferGeometry();
        merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
        merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        merged.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
        merged.setAttribute('aAnchor', new THREE.BufferAttribute(anchors, 3));
        merged.computeBoundingSphere();
        if (merged.boundingSphere) {
          merged.boundingSphere.radius += 0.35;
        }
        return merged;
      };

      for (let cornerIdx = 0; cornerIdx < brazierCorners.length; cornerIdx++) {
        const [cx, cz] = brazierCorners[cornerIdx];
        const yBase = 1.50;
        // 3 Curved Cast-Bronze Tripod Legs rising from the stone pedestal up to clasp the temple cauldron
        for (let leg = 0; leg < 3; leg++) {
          const la = (leg / 3) * Math.PI * 2 + Math.PI * 0.25;
          const cosL = Math.cos(la);
          const sinL = Math.sin(la);
          const legCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(cx + cosL * 0.20, yBase, cz + sinL * 0.20),
            new THREE.Vector3(cx + cosL * 0.13, yBase + 0.16, cz + sinL * 0.13),
            new THREE.Vector3(cx + cosL * 0.24, yBase + 0.34, cz + sinL * 0.24),
          ]);
          brazierBronzeParts.push({
            geo: new THREE.TubeGeometry(legCurve, 10, 0.028, 6, false),
            matrix: new THREE.Matrix4(),
          });
        }
        // Central bronze tripod collar ring
        const triRing = new THREE.TorusGeometry(0.135, 0.022, 6, 16);
        triRing.rotateX(Math.PI * 0.5);
        brazierBronzeParts.push({
          geo: triRing,
          matrix: new THREE.Matrix4().makeTranslation(cx, yBase + 0.16, cz),
        });
        // Deep Fluted Hammered-Bronze Temple Fire Cauldron (`y = 1.72 .. 1.96m`)
        brazierBronzeParts.push({
          geo: new THREE.LatheGeometry(
            [
              new THREE.Vector2(0.0, 0.0),
              new THREE.Vector2(0.16, 0.03),
              new THREE.Vector2(0.25, 0.11),
              new THREE.Vector2(0.29, 0.21),
              new THREE.Vector2(0.27, 0.24),
              new THREE.Vector2(0.22, 0.23),
              new THREE.Vector2(0.0, 0.14),
            ],
            14
          ),
          matrix: new THREE.Matrix4().makeTranslation(cx, yBase + 0.22, cz),
        });
        // Burnished-gold cauldron lip rim & 4 cast relief studs
        const rimRing = new THREE.TorusGeometry(0.285, 0.022, 8, 22);
        rimRing.rotateX(Math.PI * 0.5);
        brazierGoldParts.push({
          geo: rimRing,
          matrix: new THREE.Matrix4().makeTranslation(cx, yBase + 0.45, cz),
        });
        for (let b = 0; b < 4; b++) {
          const ba = b * Math.PI * 0.5;
          brazierGoldParts.push({
            geo: new THREE.SphereGeometry(0.028, 6, 6),
            matrix: new THREE.Matrix4().makeTranslation(
              cx + Math.cos(ba) * 0.275,
              yBase + 0.36,
              cz + Math.sin(ba) * 0.275
            ),
          });
        }
        // Textured glowing temple charcoal coal mound (`y = 1.92..2.02m`)
        const emberDome = new THREE.SphereGeometry(0.225, 12, 8);
        emberDome.scale(1, 0.44, 1);
        brazierEmberParts.push({
          geo: emberDome,
          matrix: new THREE.Matrix4().makeTranslation(cx, yBase + 0.42, cz),
        });

        // Multi-Tongued Living Flickering Temple Fire (1 tall central + 5 asymmetric outer licks + 3 bright inner furnace tongues)
        const flameBaseY = yBase + 0.41;
        const anchor: [number, number, number] = [cx, flameBaseY, cz];
        const cornerSeed = cornerIdx * 4.31;

        brazierOuterFlameParts.push({
          geo: baseFlameTongue.clone(),
          matrix: new THREE.Matrix4()
            .makeTranslation(cx, flameBaseY, cz)
            .multiply(new THREE.Matrix4().makeRotationZ(0.045))
            .multiply(new THREE.Matrix4().makeScale(0.66, 0.74, 0.66)),
          seed: cornerSeed + 0.35,
          anchor,
        });

        const outerLickSpecs: Array<{
          ang: number;
          rad: number;
          sx: number;
          sy: number;
          lean: number;
          yOff: number;
        }> = [
          { ang: 0.25, rad: 0.088, sx: 0.46, sy: 0.56, lean: -0.20, yOff: -0.01 },
          { ang: 1.52, rad: 0.095, sx: 0.40, sy: 0.45, lean: -0.25, yOff: -0.015 },
          { ang: 2.74, rad: 0.082, sx: 0.48, sy: 0.60, lean: -0.17, yOff: -0.008 },
          { ang: 3.98, rad: 0.098, sx: 0.38, sy: 0.42, lean: -0.24, yOff: -0.016 },
          { ang: 5.22, rad: 0.085, sx: 0.44, sy: 0.51, lean: -0.21, yOff: -0.012 },
        ];
        for (let fl = 0; fl < outerLickSpecs.length; fl++) {
          const sp = outerLickSpecs[fl];
          const fa = sp.ang + cornerIdx * 0.68;
          const m = new THREE.Matrix4()
            .makeTranslation(cx + Math.cos(fa) * sp.rad, flameBaseY + sp.yOff, cz + Math.sin(fa) * sp.rad)
            .multiply(new THREE.Matrix4().makeRotationY(-fa))
            .multiply(new THREE.Matrix4().makeRotationZ(sp.lean))
            .multiply(new THREE.Matrix4().makeScale(sp.sx, sp.sy, sp.sx));
          brazierOuterFlameParts.push({
            geo: baseFlameTongue.clone(),
            matrix: m,
            seed: cornerSeed + 1.45 + fl * 1.67,
            anchor,
          });
        }

        // Incandescent white-gold furnace core (central heart + 2 intertwined inner tongues)
        brazierInnerFlameParts.push({
          geo: baseFlameTongue.clone(),
          matrix: new THREE.Matrix4()
            .makeTranslation(cx, flameBaseY + 0.015, cz)
            .multiply(new THREE.Matrix4().makeScale(0.42, 0.48, 0.42)),
          seed: cornerSeed + 0.92,
          anchor,
        });
        for (let ic = 0; ic < 2; ic++) {
          const ia = ic * Math.PI + 0.7 + cornerIdx * 0.9;
          const im = new THREE.Matrix4()
            .makeTranslation(cx + Math.cos(ia) * 0.048, flameBaseY + 0.01, cz + Math.sin(ia) * 0.048)
            .multiply(new THREE.Matrix4().makeRotationY(-ia))
            .multiply(new THREE.Matrix4().makeRotationZ(-0.14))
            .multiply(new THREE.Matrix4().makeScale(0.30, ic === 0 ? 0.36 : 0.30, 0.30));
          brazierInnerFlameParts.push({
            geo: baseFlameTongue.clone(),
            matrix: im,
            seed: cornerSeed + 3.1 + ic * 2.05,
            anchor,
          });
        }
      }
      baseFlameTongue.dispose();

      const bhBrazierBronzeGeo = trackGeo(mergeSimpleStaticGeometries(brazierBronzeParts));
      const bhBrazierGoldGeo = trackGeo(mergeSimpleStaticGeometries(brazierGoldParts));
      const bhBrazierEmberGeo = trackGeo(mergeSimpleStaticGeometries(brazierEmberParts));
      const bhBrazierOuterFlameGeo = trackGeo(mergeTempleFlameTongues(brazierOuterFlameParts));
      const bhBrazierInnerFlameGeo = trackGeo(mergeTempleFlameTongues(brazierInnerFlameParts));

      // 4. Regal Babylonian Shamash 12-Ray Gold Sunburst & Flat Engraved Brass Sundial Crown (`crownY = 7.66m`)
      //    Replaces the chunky yellow octahedron-ball & bright neon-cyan plastic hoop!
      const crownY = 7.66;
      const crownGoldParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];

      // Flat beveled antique-brass upward-cupping meridian crescent cradle (`ExtrudeGeometry` half-ring, `r = 0.84..0.92m`)
      const crescentShape = new THREE.Shape();
      const cSegs = isSoftwareGl ? 16 : 28;
      for (let s = 0; s <= cSegs; s++) {
        const a = Math.PI + (s / cSegs) * Math.PI;
        const x = Math.cos(a) * 0.92;
        const y = Math.sin(a) * 0.92;
        if (s === 0) crescentShape.moveTo(x, y);
        else crescentShape.lineTo(x, y);
      }
      for (let s = cSegs; s >= 0; s--) {
        const a = Math.PI + (s / cSegs) * Math.PI;
        crescentShape.lineTo(Math.cos(a) * 0.84, Math.sin(a) * 0.84);
      }
      crescentShape.closePath();
      const crescentGeo = new THREE.ExtrudeGeometry(crescentShape, {
        depth: 0.044,
        bevelEnabled: !isSoftwareGl,
        bevelThickness: 0.010,
        bevelSize: 0.010,
        bevelSegments: 1,
      });
      crescentGeo.translate(0, 0, -0.022);
      crownGoldParts.push({ geo: crescentGeo, matrix: new THREE.Matrix4() });

      // Sleek vertical gilded gnomon spire piercing cradle base -> solar orb -> upper star finial (`y = -0.90 .. +1.22m`)
      crownGoldParts.push({
        geo: new THREE.CylinderGeometry(0.024, 0.032, 1.98, 8),
        matrix: new THREE.Matrix4().makeTranslation(0, 0.09, 0),
      });
      crownGoldParts.push({
        geo: new THREE.SphereGeometry(0.068, 8, 8),
        matrix: new THREE.Matrix4().makeTranslation(0, 1.04, 0),
      });
      crownGoldParts.push({
        geo: new THREE.ConeGeometry(0.068, 0.24, 4),
        matrix: new THREE.Matrix4().makeTranslation(0, 1.18, 0),
      });

      // Embossed Golden Equatorial Bezel & 12-Ray Babylonian Shamash Sunburst Halo radiating around the Solar Core!
      crownGoldParts.push({
        geo: new THREE.TorusGeometry(0.38, 0.028, 8, 28),
        matrix: new THREE.Matrix4(),
      });
      for (let ray = 0; ray < 12; ray++) {
        const ra = (ray / 12) * Math.PI * 2;
        const isMajor = ray % 2 === 0;
        const rTip = isMajor ? 0.74 : 0.56;
        pushStrutPart(
          crownGoldParts,
          new THREE.Vector3(Math.cos(ra) * 0.36, Math.sin(ra) * 0.36, 0),
          new THREE.Vector3(Math.cos(ra) * rTip, Math.sin(ra) * rTip, 0),
          0.008,
          isMajor ? 0.038 : 0.026,
          4
        );
      }

      // Slim raised gold edge rims framing the tilted Flat Engraved Equatorial Sundial Band (`r = 1.18m`, `h = 0.14m`)
      const eqTiltEuler = new THREE.Euler(0.24, 0, 0.12);
      const eqTiltMat = new THREE.Matrix4().makeRotationFromEuler(eqTiltEuler);
      for (const ey of [-0.072, 0.072] as const) {
        const bead = new THREE.TorusGeometry(1.18, 0.018, 6, isSoftwareGl ? 28 : 44);
        bead.rotateX(Math.PI * 0.5);
        bead.translate(0, ey, 0);
        crownGoldParts.push({ geo: bead, matrix: eqTiltMat.clone() });
      }
      const bhCrownGoldGeo = trackGeo(mergeSimpleStaticGeometries(crownGoldParts));

      // Flat Engraved Antique-Brass Equatorial Sundial Ring (crisp Roman numerals I–XII & degree ticks!)
      const bhSundialBandGeo = trackGeo(
        new THREE.CylinderGeometry(1.18, 1.18, 0.144, isSoftwareGl ? 28 : 48, 1, true)
      );
      bhSundialBandGeo.applyMatrix4(eqTiltMat);

      // Single Slender Warm Satin-Bronze Ecliptic Pointer Ring (`r = 0.90m`, NO garish neon cyan!)
      const bhSecondaryRingGeo = trackGeo(
        new THREE.TorusGeometry(0.90, 0.024, 8, isSoftwareGl ? 28 : 40)
      );
      const solarCoreGeo = trackGeo(
        new THREE.SphereGeometry(0.33, isSoftwareGl ? 16 : 26, isSoftwareGl ? 12 : 18)
      );
      const epochWorldGeo = trackGeo(new THREE.SphereGeometry(0.105, 14, 10));
      const epochBezelGeo = trackGeo(new THREE.TorusGeometry(0.125, 0.015, 6, 18));

      return (index: number) => {
        const g = new THREE.Group();
        const shadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
        shadow.rotation.x = -Math.PI * 0.5;
        shadow.position.y = 0.018;

        const outerFlameMesh = new THREE.Mesh(bhBrazierOuterFlameGeo, outerFlameMat);
        outerFlameMesh.renderOrder = 2;
        outerFlameMesh.userData.dynamic = true;

        const innerFlameMesh = new THREE.Mesh(bhBrazierInnerFlameGeo, innerFlameMat);
        innerFlameMesh.renderOrder = 3;
        innerFlameMesh.userData.dynamic = true;

        // Buttressed Sumerian Ziggurat + Stepped Stone Processional Stairway + Cavetto Cornice + Pyramidion
        g.add(
          shadow,
          new THREE.Mesh(zigguratAshlarGeo, carvedLimestoneMat),
          new THREE.Mesh(zigguratTrimGeo, trimLimestoneMat),
          new THREE.Mesh(zigguratGoldGeo, electrumGoldMat),
          new THREE.Mesh(obeliskShaftGeo, obeliskStoneMat),
          new THREE.Mesh(bhBrazierBronzeGeo, antiqueBronzeMat),
          new THREE.Mesh(bhBrazierGoldGeo, electrumGoldMat),
          new THREE.Mesh(bhBrazierEmberGeo, emberBedMat),
          outerFlameMesh,
          innerFlameMesh
        );

        // Breathing warm firelight halo sprites + rising glowing ember sparks over all 4 bronze cauldrons
        const halos: BigHistoryBrazierFireBinding['halos'] = [];
        const sparkSeeds: BigHistoryBrazierFireBinding['sparkSeeds'] = [];
        const sparkRng = createSeededRng(910421 + index * 131);

        for (let ci = 0; ci < brazierCorners.length; ci++) {
          const [cx, cz] = brazierCorners[ci];
          const haloMat = trackMat(
            new THREE.SpriteMaterial({
              map: fireHaloTex,
              transparent: true,
              opacity: 0.48,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              toneMapped: false,
            })
          );
          const haloSprite = new THREE.Sprite(haloMat);
          haloSprite.position.set(cx, 2.16, cz);
          haloSprite.scale.set(1.04, 1.04, 1);
          haloSprite.renderOrder = 3;
          haloSprite.userData.dynamic = true;
          g.add(haloSprite);

          halos.push({
            sprite: haloSprite,
            baseScale: 1.04,
            baseOpacity: 0.48,
            phase: index * 3.17 + ci * 1.93,
          });

          if (!isSoftwareGl) {
            for (let sp = 0; sp < 5; sp++) {
              sparkSeeds.push({
                baseX: cx + (sparkRng() - 0.5) * 0.14,
                baseY: 2.04 + sparkRng() * 0.12,
                baseZ: cz + (sparkRng() - 0.5) * 0.14,
                speed: 0.34 + sparkRng() * 0.32,
                phase: sparkRng(),
                swirlRadius: 0.055 + sparkRng() * 0.095,
                swirlFreq: 3.4 + sparkRng() * 3.2,
                riseHeight: 0.78 + sparkRng() * 0.58,
                baseSize: 0.65 + sparkRng() * 0.65,
              });
            }
          }
        }

        let sparksMesh: THREE.InstancedMesh | null = null;
        if (!isSoftwareGl && sparkSeeds.length > 0) {
          sparksMesh = new THREE.InstancedMesh(
            brazierSparkGeo,
            brazierSparkMat,
            sparkSeeds.length
          );
          sparksMesh.frustumCulled = false;
          sparksMesh.renderOrder = 4;
          sparksMesh.userData.dynamic = true;
          g.add(sparksMesh);
        }

        const fireBinding: BigHistoryBrazierFireBinding = {
          flameTimeUniform: sharedFlameTimeUniform,
          emberMat: emberBedMat,
          halos,
          sparksMesh,
          sparkSeeds,
        };
        updateBigHistoryBrazierFireBindings([fireBinding], 2.4, false);
        g.userData.bigHistoryFireSystem = fireBinding;

        // Regal Shamash Sunburst & Engraved Brass Sundial Orrery Crown (`y = 7.66m`)
        const crownGroup = new THREE.Group();
        crownGroup.position.y = crownY;
        crownGroup.rotation.y = index * 0.65;

        const solarCore = new THREE.Mesh(solarCoreGeo, solarCoreMat);
        solarCore.rotation.y = index * 0.9;

        const secondaryRing = new THREE.Mesh(bhSecondaryRingGeo, antiqueBronzeMat);
        secondaryRing.rotation.set(Math.PI * 0.5 - 0.42, 0.22, -0.26);

        crownGroup.add(
          new THREE.Mesh(bhCrownGoldGeo, electrumGoldMat),
          new THREE.Mesh(bhSundialBandGeo, engravedSundialMat),
          secondaryRing,
          solarCore
        );

        // 3 Miniature Beveled Epoch Worlds anchored mathematically ON the sundial & ecliptic rings!
        const w1Phi = 0.42 + index * 0.7;
        const w1Pos = new THREE.Vector3(Math.cos(w1Phi) * 1.19, 0, Math.sin(w1Phi) * 1.19).applyEuler(
          eqTiltEuler
        );
        const w1Wrap = new THREE.Group();
        w1Wrap.position.copy(w1Pos);
        w1Wrap.add(
          new THREE.Mesh(epochWorldGeo, oceanEarthMat),
          new THREE.Mesh(epochBezelGeo, electrumGoldMat)
        );

        const w2Phi = w1Phi + Math.PI - 0.3;
        const w2Pos = new THREE.Vector3(Math.cos(w2Phi) * 1.19, 0, Math.sin(w2Phi) * 1.19).applyEuler(
          eqTiltEuler
        );
        const w2Wrap = new THREE.Group();
        w2Wrap.position.copy(w2Pos);
        w2Wrap.add(
          new THREE.Mesh(epochWorldGeo, moltenEpochMat),
          new THREE.Mesh(epochBezelGeo, electrumGoldMat)
        );

        const w3Phi = 1.25 + index * 0.5;
        const w3Pos = new THREE.Vector3(Math.cos(w3Phi) * 0.90, Math.sin(w3Phi) * 0.90, 0).applyEuler(
          secondaryRing.rotation
        );
        const w3Wrap = new THREE.Group();
        w3Wrap.position.copy(w3Pos);
        const w3Orb = new THREE.Mesh(epochWorldGeo, silverEpochMat);
        w3Orb.scale.setScalar(0.84);
        w3Wrap.add(w3Orb, new THREE.Mesh(epochBezelGeo, antiqueBronzeMat));

        crownGroup.add(w1Wrap, w2Wrap, w3Wrap);
        g.add(crownGroup);
        return g;
      };
    }

    case 'math':
    default: {
      // SACRED GEOMETRY HARMONIC ASTROLABE & TORUS MANIFOLD SHRINE (Grounded U-Cradle & Solid Rings — ZERO air gap or 1px wireframe!)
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
      const torusKnotGeo = trackGeo(new THREE.TorusKnotGeometry(0.64, 0.17, 64, 12, 2, 3));
      const icosaSolidGeo = trackGeo(new THREE.IcosahedronGeometry(0.74, 0));
      const astrolabeRingAGeo = trackGeo(new THREE.TorusGeometry(1.54, 0.054, 10, 40));
      const astrolabeRingBGeo = trackGeo(new THREE.TorusGeometry(1.34, 0.044, 10, 36));
      const astrolabeRingCGeo = trackGeo(new THREE.TorusGeometry(1.12, 0.038, 10, 32));
      const scrollBracketGeo = trackGeo(
        new THREE.TorusGeometry(0.42, 0.055, 8, 18, Math.PI * 0.75)
      );

      // Grounded Brushed-Gold Meridian U-Cradle & Central Vertical Harmonic Axis Spindle seated squarely on column cap (`y = 3.94m`)!
      const mathCrownY = 5.65;
      const mathCradleParts: Array<{ geo: THREE.BufferGeometry; matrix: THREE.Matrix4 }> = [];
      mathCradleParts.push({
        geo: new THREE.CylinderGeometry(0.26, 0.42, 0.24, 14),
        matrix: new THREE.Matrix4().makeTranslation(0, 4.04, 0),
      });
      const mathArc = new THREE.TorusGeometry(1.66, 0.064, 10, 36, Math.PI);
      mathArc.rotateZ(Math.PI);
      mathCradleParts.push({
        geo: mathArc,
        matrix: new THREE.Matrix4().makeTranslation(0, mathCrownY, 0),
      });
      mathCradleParts.push({
        geo: new THREE.CylinderGeometry(0.038, 0.046, 3.44, 8),
        matrix: new THREE.Matrix4().makeTranslation(0, 5.72, 0),
      });
      mathCradleParts.push({
        geo: new THREE.ConeGeometry(0.082, 0.24, 6),
        matrix: new THREE.Matrix4().makeTranslation(0, 7.56, 0),
      });
      const mathCradleGeo = trackGeo(mergeSimpleStaticGeometries(mathCradleParts));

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

        const mathCradle = new THREE.Mesh(mathCradleGeo, brushedGoldMat);
        mathCradle.rotation.y = index * 0.4;

        const innerManifold = new THREE.Mesh(
          index % 2 === 0 ? torusKnotGeo : icosaSolidGeo,
          brushedGoldMat
        );
        innerManifold.position.y = mathCrownY;
        innerManifold.rotation.set(0.35, index * 0.5, 0.2);

        const ringA = new THREE.Mesh(astrolabeRingAGeo, brushedGoldMat);
        ringA.position.y = mathCrownY;
        ringA.rotation.set(0.55, index * 0.45, 0.32);

        const ringB = new THREE.Mesh(astrolabeRingBGeo, accentGlowMat);
        ringB.position.y = mathCrownY;
        ringB.rotation.set(-0.68, -index * 0.35, 0.48);

        const ringC = new THREE.Mesh(astrolabeRingCGeo, secondaryGlowMat);
        ringC.position.y = mathCrownY;
        ringC.rotation.set(1.18, index * 0.35, -0.42);

        g.add(mathCradle, innerManifold, ringA, ringB, ringC);
        return g;
      };
    }
  }
}
