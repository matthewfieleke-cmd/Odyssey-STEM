/**
 * Museum-Grade Walled Botanical Courtyard, Carved Stone Fountain (animated GLSL water & arcs),
 * Six Exact-Spec Limestone & Weathered Oak Benches (`seatY = 0.480m`), Instanced Swaying Botanical
 * Gardens, Sculpted Gnarled Oaks & Tuscan Cypresses, Wrought-Iron Vista Gate, and Late-Afternoon
 * Golden-Hour Atmospheric Sky Dome for the Great Hall of Odysseus.
 *
 * Performance & Device Scaling:
 *   • Desktop: Full flora density (~1,350 swaying botanical flower/grass/ivy tufts + rich tree canopies)
 *   • Mobile/iPad: Balanced (~65% flora density)
 *   • Fire Stick (`lowPoly`): Lean (~35% flora density, simplified canopies, zero shadow overhead)
 *   • All static stone, wood, iron, brass, and foliage instances are strictly batched to keep draw calls minimal!
 */

import * as THREE from 'three';
import {
  ABBEY_LAWN_GROUND_REPEAT_M,
  COURTYARD_LAWN_SLAB_Y,
} from './courtyardLawnContactMath';
import { disposeTextureAndImage } from './glbTextureBudget';
import {
  STONE_TILES_PER_METER,
  applyCardinalBoxStoneUvs,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  mergeStaticGeometries,
} from './greatHallCathedralGeometry';
import type { AbbeyLawnGroundTextureSet } from './greatHallCourtyardLawnRuntime';
import {
  CATHEDRAL_PIER_Z_LINES,
  COURTYARD_BENCHES,
  COURTYARD_BENCH_SEAT_DEPTH_M,
  COURTYARD_BENCH_SEAT_Y,
  COURTYARD_BENCH_WIDTH_M,
  COURTYARD_FOUNTAIN,
  COURTYARD_NORTH_WALL_Z,
  COURTYARD_PARTERRE_BEDS,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_TREES,
  COURTYARD_WALL_HALF_X,
  type CourtyardBenchSpec,
  type CourtyardTreeSpec,
} from './greatHallCourtyardMath';
import { createOdysseyBirdGeometry } from './odysseyBirdGeometry';
import { SOUTH_GATE_SPEC } from './southGateKeyMath';
import {
  ABBEY_VALLEY_BRIDGE,
  ABBEY_VALLEY_FORK,
  COTTAGE_FOOTPATH_WAYPOINTS,
  getAbbeyBridgeInnerHalfWidthZ,
  getOuterCountrysideY,
  getOuterMeadowBrookZ,
  getSouthLaneCenterX,
  isInsideBrookCottageFootprint,
  isNearCottageFootpath,
  sampleAbbeyValleySurface,
  sampleCotswoldBrookWaterY,
  worldToAbbeyBridgeLocal,
} from './abbeyValleyMath';
import {
  getAbbeyfordVillagePlazaKerbPolylines,
  sampleAbbeyfordVillagePlazaSdf,
} from './abbeyfordVillageMath';

export { getOuterCountrysideY, getOuterMeadowBrookZ, getSouthLaneCenterX };

/** Shared late-afternoon sun direction (West-Southwest low golden sun illuminating South facade & courtyard!). */
export const LATE_AFTERNOON_SUN_DIR = new THREE.Vector3(-0.62, 0.34, 0.71).normalize();

export interface CourtyardSharedMaterials {
  pierStoneMat: THREE.Material;
  trimStoneMat: THREE.Material;
  flagstoneMat: THREE.Material;
  englishOakMat: THREE.Material;
  englishOakTrimMat: THREE.Material;
  forgedIronMat: THREE.Material;
  antiqueBrassMat: THREE.Material;
}

export interface SouthGateRigState {
  deadboltRetract01?: number;
  dropBoltLift01?: number;
  leftOpen01?: number;
  rightOpen01?: number;
}

export interface GreatHallCourtyardStageAssembly {
  rootGroup: THREE.Group;
  skyDomeMesh: THREE.Mesh;
  southGateLeftGroup: THREE.Group;
  southGateRightGroup: THREE.Group;
  setSouthGateState: (state: SouthGateRigState) => void;
  /** Hides the procedural road strip directly beneath `WalkableCotswoldBridge.glb` once the hero bridge loads. */
  setHeroBridgeLoaded: (loaded: boolean) => void;
  setProceduralTreesVisible: (visible: boolean) => void;
  setProceduralHedgesVisible: (visible: boolean) => void;
  setProceduralFlowersVisible: (visible: boolean) => void;
  setProceduralIvyVisible: (visible: boolean) => void;
  setProceduralShrubsVisible: (visible: boolean) => void;
  setProceduralInteriorLawnVisible: (visible: boolean) => void;
  applyAbbeyLawnGroundTextures: (textures: AbbeyLawnGroundTextureSet | null) => void;
  disposeProceduralTrees: () => void;
  disposeProceduralHedges: () => void;
  disposeProceduralFlowers: () => void;
  disposeProceduralIvy: () => void;
  disposeProceduralShrubs: () => void;
  disposeProceduralInteriorLawn: () => void;
  disposeProceduralValleyPathKerbs: () => void;
  update: (timeSec: number, cameraWorldPos: THREE.Vector3, reducedMotion: boolean) => void;
  dispose: () => void;
}

function seededRand(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function pushBox(
  target: THREE.BufferGeometry[],
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  uvScale = STONE_TILES_PER_METER
): void {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 1e-4 || h <= 1e-4 || d <= 1e-4) return;
  const g = applyMetricBoxUvs(new THREE.BoxGeometry(w, h, d), uvScale);
  g.translate((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  target.push(g);
}

// ── 1. High-Craft Procedural Canvas Textures (Safe in Headless Node!) ────────────────────────
function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return { canvas, ctx };
}

function wrapRepeatTexture(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, maxAnisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

/** Creates a weathered cathedral blue-grey roof slate tile PBR texture for the exterior nave & aisle roofs. */
export function createWeatheredSlateRoofTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(4021);

  ctx.fillStyle = '#2d343d';
  ctx.fillRect(0, 0, size, size);

  const rows = 12;
  const cols = 8;
  const rowH = size / rows;
  const colW = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const y = r * rowH;
      const shade = 44 + Math.floor(rand() * 24);
      const blueTint = 8 + Math.floor(rand() * 14);
      const warmTint = rand() > 0.78 ? 10 : 0;
      ctx.fillStyle = `rgb(${shade + warmTint}, ${shade + 4 + Math.floor(warmTint * 0.7)}, ${shade + blueTint})`;
      ctx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 2.5);

      // Subtle overlapping lower slate shadow & faint sun-bleached top bevel
      ctx.fillStyle = 'rgba(12, 16, 22, 0.55)';
      ctx.fillRect(x, y + rowH - 3, colW, 3);
      ctx.fillStyle = 'rgba(180, 194, 210, 0.10)';
      ctx.fillRect(x + 2, y + 2, colW - 4, 2);

      // Occasional warm mossy/lichen patina flecks on centuries-old cathedral roof slates
      if (rand() > 0.84) {
        ctx.fillStyle = 'rgba(118, 126, 86, 0.18)';
        ctx.beginPath();
        ctx.arc(x + rand() * colW, y + rand() * rowH, 4 + rand() * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

function createEnglishMeadowLawnTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(7109);

  // Lush sunlit Cotswold abbey lawn base (warm natural meadow green, matching 3D blade roots!)
  ctx.fillStyle = '#435e2d';
  ctx.fillRect(0, 0, size, size);

  // Broad organic sunlit-vs-shaded meadow color sweeps (wrapped seamlessly across tile edges)
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 16 + rand() * 48;
    const tone = rand();
    const fill =
      tone < 0.42
        ? 'rgba(116, 142, 62, 0.22)'
        : tone < 0.76
          ? 'rgba(46, 72, 32, 0.22)'
          : 'rgba(84, 114, 48, 0.20)';
    ctx.fillStyle = fill;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox + rad < 0 || x + ox - rad > size || y + oy + rad < 0 || y + oy - rad > size) continue;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Dense multi-layered crisp fine curved meadow grass blades (sunlit tips + deep root crevices)
  const bladeCount = size >= 512 ? 9500 : 3800;
  for (let i = 0; i < bladeCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 5 + rand() * 13;
    const ang = (rand() - 0.5) * 2.2 - Math.PI * 0.5;
    const g = 88 + Math.floor(rand() * 72);
    const warm = rand() > 0.68 ? 22 : 0;
    const r = Math.min(212, Math.floor(g * (0.64 + rand() * 0.22)) + warm);
    const b = Math.floor(g * (0.31 + rand() * 0.11));
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.74)`;
    ctx.lineWidth = 0.85 + rand() * 0.65;
    const cx = x + Math.cos(ang + 0.25) * (len * 0.55);
    const cy = y + Math.sin(ang + 0.25) * (len * 0.55);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx, cy, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Subtle fine clover leaves & rare tiny white English lawn daisies
  const cloverCount = size >= 512 ? 95 : 40;
  for (let i = 0; i < cloverCount; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    if (rand() > 0.18) {
      ctx.fillStyle = 'rgba(78, 114, 48, 0.44)';
      for (let l = 0; l < 3; l++) {
        const a = (l / 3) * Math.PI * 2 + rand();
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 2.0, cy + Math.sin(a) * 2.0, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(246, 240, 214, 0.54)';
      ctx.beginPath();
      ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

/**
 * Crisp Hand-Raked Cotswold Abbey Pea Gravel — generates synced `map` (SRGB), `bumpMap` (Linear),
 * and `roughnessMap` (Linear) of multi-tone honey limestone, pale Bath buff, warm flint, and
 * cool slate pebbles with deep shadow crevices & sunlit micro-facets!
 */
function createCotswoldGravelTextures(
  size = 512,
  maxAnisotropy = 8
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null {
  const cMap = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const cRough = makeCanvas(size, size);
  if (!cMap || !cBump || !cRough) return null;

  const { canvas: mapCanvas, ctx: mCtx } = cMap;
  const { canvas: bumpCanvas, ctx: bCtx } = cBump;
  const { canvas: roughCanvas, ctx: rCtx } = cRough;
  const rand = seededRand(8831);

  // Deep earthy compacted-grit bed underneath the loose pebbles so crevices read with rich tactile depth!
  mCtx.fillStyle = '#5a4e3c';
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#262626';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f0f0f0';
  rCtx.fillRect(0, 0, size, size);

  // Authentic Cotswold limestone & river-flint pea-gravel palette
  const pebblePalette: Array<[number, number, number]> = [
    [198, 178, 138], // Sunlit honey Cotswold oolite
    [176, 156, 122], // Warm weathered buff limestone
    [216, 202, 170], // Pale Bath cream chip
    [144, 132, 114], // Aged taupe-grey flint
    [164, 140, 106], // Golden ochre stone
    [122, 116, 106], // Cool shadow slate chip
    [186, 172, 146], // Dry sandy limestone
  ];

  // Subtle fine grit base pass (`1.0–2.4px`) before hero angular pebbles
  const fineCount = size >= 512 ? 4200 : 1800;
  for (let i = 0; i < fineCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.9 + rand() * 1.6;
    const p = pebblePalette[Math.floor(rand() * pebblePalette.length)];
    const d = 0.72 + rand() * 0.25;
    mCtx.fillStyle = `rgb(${Math.round(p[0] * d)}, ${Math.round(p[1] * d)}, ${Math.round(p[2] * d)})`;
    mCtx.fillRect(x, y, r, r);
    const bh = 85 + Math.floor(rand() * 55);
    bCtx.fillStyle = `rgb(${bh}, ${bh}, ${bh})`;
    bCtx.fillRect(x, y, r, r);
  }

  // Two layered passes of individual tactile angular pebbles with micro-AO shadows & sunlit top facets (wrap-safe!)
  const pebbleCount = size >= 512 ? 3600 : 1400;
  const drawChip = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rot: number,
    fill: string
  ) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  };

  for (let i = 0; i < pebbleCount; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = (1.6 + rand() * 3.1) * (size / 512);
    const ry = rx * (0.58 + rand() * 0.36);
    const rot = rand() * Math.PI;
    const base = pebblePalette[Math.floor(rand() * pebblePalette.length)];
    const shift = Math.floor((rand() - 0.5) * 26);
    const pr = Math.min(238, Math.max(76, base[0] + shift));
    const pg = Math.min(230, Math.max(70, base[1] + shift));
    const pb = Math.min(212, Math.max(60, base[2] + shift));
    const bumpVal = 152 + Math.floor(rand() * 92);
    const roughVal = 166 + Math.floor(rand() * 68);

    // Tile-wrap pebbles straddling edges so seams stay 100% invisible!
    const offsetsX = x < 8 ? [0, size] : x > size - 8 ? [0, -size] : [0];
    const offsetsY = y < 8 ? [0, size] : y > size - 8 ? [0, -size] : [0];
    for (const ox of offsetsX) {
      for (const oy of offsetsY) {
        const px = x + ox;
        const py = y + oy;
        // Soft crevice shadow tucked beneath each pebble
        drawChip(mCtx, px + rx * 0.24, py + ry * 0.28, rx * 1.06, ry * 1.04, rot, 'rgba(34, 28, 20, 0.44)');
        // Main mineral stone body
        drawChip(mCtx, px, py, rx, ry, rot, `rgb(${pr}, ${pg}, ${pb})`);
        // Subtle sunlit upper bevel facet
        drawChip(
          mCtx,
          px - rx * 0.20,
          py - ry * 0.22,
          rx * 0.56,
          ry * 0.48,
          rot,
          `rgba(${Math.min(252, pr + 26)}, ${Math.min(246, pg + 24)}, ${Math.min(228, pb + 20)}, 0.46)`
        );
        drawChip(bCtx, px, py, rx, ry, rot, `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`);
        drawChip(rCtx, px, py, rx, ry, rot, `rgb(${roughVal}, ${roughVal}, ${roughVal})`);
      }
    }
  }

  const map = wrapRepeatTexture(mapCanvas, 1, 1, maxAnisotropy);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(8, maxAnisotropy);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = Math.min(8, maxAnisotropy);
  roughnessMap.needsUpdate = true;

  return { map, bumpMap, roughnessMap };
}

/** Rich dark composted English garden loam & cedar-bark mulch texture for parterre flowerbeds! */
function createGardenSoilTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(4729);

  // Deep rich damp woodland compost earth
  ctx.fillStyle = '#332418';
  ctx.fillRect(0, 0, size, size);

  // Organic damp earth mottling
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 10 + rand() * 28;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(68, 46, 28, 0.28)' : 'rgba(28, 18, 12, 0.32)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine cedar-bark mulch shreds, dark humus crumbs & occasional pale tiny limestone pebbles
  const chips = size >= 512 ? 3200 : 1400;
  for (let i = 0; i < chips; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1.8 + rand() * 6.5;
    const h = 1.0 + rand() * 2.4;
    const tone = rand();
    if (tone < 0.58) {
      const b = 34 + Math.floor(rand() * 36);
      ctx.fillStyle = `rgb(${b + 20}, ${b + 7}, ${Math.max(12, b - 4)})`;
    } else if (tone < 0.90) {
      const b = 20 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${b + 10}, ${b + 3}, ${b})`;
    } else {
      const p = 115 + Math.floor(rand() * 45);
      ctx.fillStyle = `rgba(${p}, ${p - 8}, ${p - 22}, 0.55)`;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

/** Dappled clipped English boxwood foliage texture so hedge cores read as dense leaves, never flat plastic! */
function createBoxwoodHedgeTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(8123);

  // Deep shaded interior foliage bed
  ctx.fillStyle = '#182b15';
  ctx.fillRect(0, 0, size, size);

  // Three depth passes of overlapping oval clipped boxwood leaves (deep shade -> mid emerald -> sunlit golden tips)
  const totalLeaves = size >= 512 ? 3200 : 1400;
  for (let i = 0; i < totalLeaves; i++) {
    const pass = i / totalLeaves;
    const x = rand() * size;
    const y = rand() * size;
    const rx = (3.4 + rand() * 5.2) * (size / 512);
    const ry = rx * (0.58 + rand() * 0.24);
    const ang = rand() * Math.PI;
    let r: number;
    let g: number;
    let b: number;
    if (pass < 0.38) {
      r = 24 + Math.floor(rand() * 20);
      g = 48 + Math.floor(rand() * 26);
      b = 20 + Math.floor(rand() * 14);
    } else if (pass < 0.78) {
      r = 38 + Math.floor(rand() * 28);
      g = 72 + Math.floor(rand() * 34);
      b = 26 + Math.floor(rand() * 16);
    } else {
      r = 68 + Math.floor(rand() * 38);
      g = 104 + Math.floor(rand() * 36);
      b = 34 + Math.floor(rand() * 20);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (pass > 0.72) {
      ctx.strokeStyle = 'rgba(186, 212, 118, 0.26)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.65, 0);
      ctx.lineTo(rx * 0.65, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

/**
 * Centuries-Old Hand-Dressed Cotswold Abbey Cloister Flagstones — generates synced
 * `map` (SRGB), `bumpMap` (Linear), and `roughnessMap` (Linear) from irregular historic
 * abbey ashlar stone courses with chipped bevels, rich multi-tone limestone patina,
 * weathered hairline stone fissures, and moss creeping into dark mortar joints!
 */
function createCourtyardFlagstoneTextures(
  size = 512,
  maxAnisotropy = 8
): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} | null {
  const cMap = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const cRough = makeCanvas(size, size);
  if (!cMap || !cBump || !cRough) return null;

  const { canvas: mapCanvas, ctx: mCtx } = cMap;
  const { canvas: bumpCanvas, ctx: bCtx } = cBump;
  const { canvas: roughCanvas, ctx: rCtx } = cRough;
  const rand = seededRand(6427);
  const pxScale = size / 512;

  // 1. Aged earthy-sandy abbey mortar bed (soft organic soil/lime grout with fine mossy crevice speckles)
  mCtx.fillStyle = '#5e5646';
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#323232';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#f2f2f2';
  rCtx.fillRect(0, 0, size, size);

  const groutGrains = size >= 512 ? 1800 : 600;
  for (let i = 0; i < groutGrains; i++) {
    const mx = rand() * size;
    const my = rand() * size;
    const mr = (0.7 + rand() * 1.9) * pxScale;
    const pick = rand();
    mCtx.fillStyle =
      pick < 0.38
        ? 'rgba(68, 88, 40, 0.46)'
        : pick < 0.72
          ? 'rgba(46, 40, 30, 0.42)'
          : 'rgba(134, 122, 100, 0.36)';
    mCtx.fillRect(mx, my, mr, mr);
  }

  // 2. Irregular historic abbey limestone courses (varied row heights & widths wrapping seamlessly!)
  const rowWeights = [0.165, 0.195, 0.145, 0.185, 0.150, 0.160];
  const slabPatterns: number[][] = [
    [0.24, 0.31, 0.21, 0.24],
    [0.18, 0.28, 0.32, 0.22],
    [0.30, 0.22, 0.26, 0.22],
    [0.21, 0.25, 0.19, 0.35],
    [0.27, 0.33, 0.20, 0.20],
    [0.19, 0.24, 0.31, 0.26],
  ];
  const rowOffsets = [0.0, 0.41, 0.17, 0.62, 0.29, 0.74];

  // Authentic centuries-weathered Cotswold & Yorkstone abbey stone tones (harmonized aged stone, never stark new tile!)
  const stonePalette: Array<[number, number, number]> = [
    [172, 158, 132], // Aged Cotswold honey-buff
    [160, 146, 122], // Weathered amber-taupe
    [146, 140, 126], // Silvered abbey grey-limestone
    [178, 168, 144], // Sun-bleached warm limestone
    [156, 140, 118], // Aged russet-sandstone patina
    [150, 148, 130], // Damp sage-weathered Cotswold stone
  ];

  const joint = Math.max(2.4, size * 0.0092);

  // Hand-hewn irregular slab contour with organic mid-edge undulations & worn chipped corners
  const traceHandHewnSlabPath = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    corners: number[],
    edgeJitter: number[]
  ) => {
    const c0 = corners[0];
    const c1 = corners[1];
    const c2 = corners[2];
    const c3 = corners[3];
    ctx.beginPath();
    ctx.moveTo(x + c0, y + edgeJitter[0]);
    ctx.lineTo(x + w * 0.33, y + edgeJitter[1]);
    ctx.lineTo(x + w * 0.67, y + edgeJitter[2]);
    ctx.lineTo(x + w - c1, y + edgeJitter[3]);
    ctx.lineTo(x + w + edgeJitter[4], y + c1);
    ctx.lineTo(x + w + edgeJitter[5], y + h * 0.5);
    ctx.lineTo(x + w + edgeJitter[6], y + h - c2);
    ctx.lineTo(x + w - c2, y + h + edgeJitter[7]);
    ctx.lineTo(x + w * 0.66, y + h + edgeJitter[8]);
    ctx.lineTo(x + w * 0.34, y + h + edgeJitter[9]);
    ctx.lineTo(x + c3, y + h + edgeJitter[10]);
    ctx.lineTo(x + edgeJitter[11], y + h - c3);
    ctx.lineTo(x + edgeJitter[12], y + h * 0.5);
    ctx.lineTo(x + edgeJitter[13], y + c0);
    ctx.closePath();
  };

  let curY = 0;
  for (let r = 0; r < rowWeights.length; r++) {
    const rowH = rowWeights[r] * size;
    const widths = slabPatterns[r];
    const startX = -rowOffsets[r] * size;

    let cursorX = startX;
    let guard = 0;
    while (cursorX < size + 2 && guard < 24) {
      const colIdx = guard % widths.length;
      const colW = widths[colIdx] * size;
      const sx = cursorX + joint * 0.5;
      const sy = curY + joint * 0.5;
      const sw = colW - joint;
      const sh = rowH - joint;

      // Deterministic per-tile seed so wrapped slab halves on left/right edges match identically!
      const wrappedX = ((Math.round(cursorX) % size) + size) % size;
      const sRand = seededRand((r + 1) * 919 + Math.round(wrappedX * 0.5) * 37 + colIdx * 131);

      const baseCol = stonePalette[Math.floor(sRand() * stonePalette.length)];
      const lumShift = Math.floor((sRand() - 0.5) * 20);
      const sr = Math.min(208, Math.max(108, baseCol[0] + lumShift));
      const sg = Math.min(198, Math.max(102, baseCol[1] + lumShift));
      const sb = Math.min(176, Math.max(88, baseCol[2] + lumShift));

      const corners = [
        (3.2 + sRand() * 4.4) * pxScale,
        (3.2 + sRand() * 4.4) * pxScale,
        (3.2 + sRand() * 4.4) * pxScale,
        (3.2 + sRand() * 4.4) * pxScale,
      ];
      const edgeJitter = Array.from({ length: 14 }, () => (sRand() - 0.5) * 3.8 * pxScale);

      // A. Albedo: foot-worn center sheen fading into dampened weathered outer perimeter!
      mCtx.save();
      traceHandHewnSlabPath(mCtx, sx, sy, sw, sh, corners, edgeJitter);
      const cx = sx + sw * (0.45 + sRand() * 0.10);
      const cy = sy + sh * (0.45 + sRand() * 0.10);
      const rad = Math.hypot(sw, sh) * 0.58;
      const wearGrad = mCtx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
      wearGrad.addColorStop(
        0,
        `rgb(${Math.min(218, sr + 14)}, ${Math.min(208, sg + 13)}, ${Math.min(186, sb + 10)})`
      );
      wearGrad.addColorStop(0.58, `rgb(${sr}, ${sg}, ${sb})`);
      wearGrad.addColorStop(
        1,
        `rgb(${Math.max(84, sr - 20)}, ${Math.max(78, sg - 18)}, ${Math.max(66, sb - 16)})`
      );
      mCtx.fillStyle = wearGrad;
      mCtx.fill();
      mCtx.clip();

      // Natural oblique sedimentary stone strata & uneven water-stain washes across each weathered slab
      for (let b = 0; b < 6; b++) {
        const by = sy + sRand() * sh;
        const bh = (2.5 + sRand() * 10) * pxScale;
        mCtx.fillStyle =
          b % 2 === 0 ? 'rgba(84, 72, 54, 0.09)' : 'rgba(232, 222, 196, 0.08)';
        mCtx.fillRect(sx - 4, by, sw + 8, bh);
      }

      // Organic weathered mineral clouds (multi-layered soft irregular dabs simulating centuries of rain & moss-stain)
      const stainCount = size >= 512 ? 9 : 4;
      for (let st = 0; st < stainCount; st++) {
        const stx = sx + sRand() * sw;
        const sty = sy + sRand() * sh;
        const stRx = (5 + sRand() * 14) * pxScale;
        const stRy = (3 + sRand() * 9) * pxScale;
        const pick = sRand();
        mCtx.fillStyle =
          pick < 0.42
            ? 'rgba(72, 64, 50, 0.11)' // damp dark limestone patina
            : pick < 0.72
              ? 'rgba(92, 104, 64, 0.08)' // aged olive/sage weather film
              : 'rgba(218, 206, 174, 0.09)'; // sun-scoured mineral patch
        mCtx.beginPath();
        mCtx.ellipse(stx, sty, stRx, stRy, sRand() * Math.PI, 0, Math.PI * 2);
        mCtx.fill();
      }

      // Fine chiseled limestone pitting, fossil grains & micro-lichen stipple clusters (`0.7–2.0px`, ZERO polka dots!)
      const grains = size >= 512 ? 150 : 54;
      for (let p = 0; p < grains; p++) {
        const px = sx + sRand() * sw;
        const py = sy + sRand() * sh;
        const pw = (0.7 + sRand() * 1.8) * pxScale;
        const ph = (0.7 + sRand() * 1.6) * pxScale;
        const gPick = sRand();
        mCtx.fillStyle =
          gPick < 0.45
            ? 'rgba(62, 52, 40, 0.22)'
            : gPick < 0.80
              ? 'rgba(238, 230, 208, 0.19)'
              : 'rgba(136, 146, 98, 0.20)'; // fine natural lichen flecks
        mCtx.fillRect(px, py, pw, ph);
      }

      // Weathered dark bevel rim + soft sunlit chipped arris along the top-left face
      mCtx.strokeStyle = 'rgba(42, 36, 26, 0.34)';
      mCtx.lineWidth = 3.6 * pxScale;
      traceHandHewnSlabPath(mCtx, sx, sy, sw, sh, corners, edgeJitter);
      mCtx.stroke();

      mCtx.strokeStyle = 'rgba(242, 234, 210, 0.22)';
      mCtx.lineWidth = 1.6 * pxScale;
      mCtx.beginPath();
      mCtx.moveTo(sx + corners[3], sy + sh - corners[3]);
      mCtx.lineTo(sx + 1.8 * pxScale, sy + corners[0]);
      mCtx.lineTo(sx + sw - corners[1], sy + 1.8 * pxScale);
      mCtx.stroke();
      mCtx.restore();

      // Delicate fine-stippled abbey moss creeping organically along weathered joint crevices
      if (sRand() > 0.32) {
        const alongHorizontal = sRand() > 0.45;
        const segLen = (alongHorizontal ? sw : sh) * (0.28 + sRand() * 0.48);
        const startOffset = (alongHorizontal ? sw : sh) * (0.06 + sRand() * 0.42);
        const edgeSide = sRand() > 0.5 ? 0 : 1;
        const mossDots = size >= 512 ? 48 : 20;
        for (let m = 0; m < mossDots; m++) {
          const t = m / mossDots + (sRand() - 0.5) * 0.06;
          const spread = (sRand() - 0.5) * (joint * 1.9);
          const mx = alongHorizontal
            ? sx + startOffset + t * segLen
            : edgeSide === 0
              ? sx - joint * 0.2 + spread
              : sx + sw + joint * 0.2 + spread;
          const my = alongHorizontal
            ? edgeSide === 0
              ? sy - joint * 0.2 + spread
              : sy + sh + joint * 0.2 + spread
            : sy + startOffset + t * segLen;
          const sz = (0.8 + sRand() * 1.6) * pxScale;
          const shade = sRand();
          mCtx.fillStyle =
            shade < 0.36
              ? 'rgba(62, 86, 36, 0.58)'
              : shade < 0.72
                ? 'rgba(84, 110, 48, 0.48)'
                : 'rgba(46, 64, 26, 0.54)';
          mCtx.fillRect(mx, my, sz, sz);
        }
      }

      // B. Synced Bump Map (uneven hand-dressed slab height + deep worn bevels + natural stone pitting!)
      const slabHeight = 164 + Math.floor(sRand() * 52);
      bCtx.save();
      traceHandHewnSlabPath(bCtx, sx, sy, sw, sh, corners, edgeJitter);
      bCtx.fillStyle = `rgb(${slabHeight}, ${slabHeight}, ${slabHeight})`;
      bCtx.fill();
      bCtx.clip();
      bCtx.strokeStyle = 'rgba(56, 56, 56, 0.72)';
      bCtx.lineWidth = 4.6 * pxScale;
      traceHandHewnSlabPath(bCtx, sx, sy, sw, sh, corners, edgeJitter);
      bCtx.stroke();
      for (let p = 0; p < (size >= 512 ? 75 : 30); p++) {
        const px = sx + sRand() * sw;
        const py = sy + sRand() * sh;
        const ps = (1.0 + sRand() * 2.6) * pxScale;
        bCtx.fillStyle = sRand() > 0.46 ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.10)';
        bCtx.fillRect(px, py, ps, ps);
      }
      bCtx.restore();

      // C. Synced Roughness Map (foot-polished center crowns catch subtle warm afternoon sheen; weathered edges stay matte!)
      const slabRough = 172 + Math.floor(sRand() * 38);
      rCtx.save();
      traceHandHewnSlabPath(rCtx, sx, sy, sw, sh, corners, edgeJitter);
      const rGrad = rCtx.createRadialGradient(cx, cy, rad * 0.10, cx, cy, rad);
      rGrad.addColorStop(0, `rgb(${Math.max(138, slabRough - 24)}, ${Math.max(138, slabRough - 24)}, ${Math.max(138, slabRough - 24)})`);
      rGrad.addColorStop(0.65, `rgb(${slabRough}, ${slabRough}, ${slabRough})`);
      rGrad.addColorStop(1, `rgb(${Math.min(238, slabRough + 28)}, ${Math.min(238, slabRough + 28)}, ${Math.min(238, slabRough + 28)})`);
      rCtx.fillStyle = rGrad;
      rCtx.fill();
      rCtx.strokeStyle = 'rgba(244, 244, 244, 0.86)';
      rCtx.lineWidth = 4.0 * pxScale;
      rCtx.stroke();
      rCtx.restore();

      cursorX += colW;
      guard++;
    }
    curY += rowH;
  }

  const map = wrapRepeatTexture(mapCanvas, 1, 1, maxAnisotropy);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(8, maxAnisotropy);
  bumpMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = Math.min(8, maxAnisotropy);
  roughnessMap.needsUpdate = true;

  return { map, bumpMap, roughnessMap };
}

function createAgedOakBarkTexture(size = 256, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(5153);

  ctx.fillStyle = '#473a2e';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1.8 + rand() * 5.2;
    const h = 28 + rand() * 82;
    const tone = rand();
    ctx.fillStyle =
      tone < 0.48
        ? 'rgba(30, 22, 16, 0.54)'
        : tone < 0.84
          ? 'rgba(116, 102, 86, 0.26)'
          : 'rgba(88, 98, 62, 0.20)'; // subtle moss-lichen bark streaks
    ctx.fillRect(x, y, w, h);
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

type BotanicalCardKind =
  | 'oak'
  | 'cypress'
  | 'boxwood'
  | 'lavender'
  | 'rose'
  | 'foxglove'
  | 'fern'
  | 'grass'
  | 'lawnGrass'
  | 'ivyClimb'
  | 'ivyDrape';

/** Draws a crisp authentic 3- or 5-lobed pointed English ivy leaf with pale cream veins! */
function drawEnglishIvyLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number,
  shade: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const r = Math.round(24 + shade * 46);
  const g = Math.round(52 + shade * 68);
  const b = Math.round(22 + shade * 24);
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;

  // Authentic pointed 5-lobed Hedera helix (English Ivy) silhouette
  ctx.beginPath();
  ctx.moveTo(0, -14); // central pointed apex
  ctx.quadraticCurveTo(5, -7, 13, -6); // upper right pointed lobe
  ctx.quadraticCurveTo(8, -1, 11, 6); // lower right lobe
  ctx.quadraticCurveTo(4, 9, 0, 5); // heart notch at petiole
  ctx.quadraticCurveTo(-4, 9, -11, 6); // lower left lobe
  ctx.quadraticCurveTo(-8, -1, -13, -6); // upper left pointed lobe
  ctx.quadraticCurveTo(-5, -7, 0, -14);
  ctx.closePath();
  ctx.fill();

  // Subtle dark leaf rim for crisp botanical separation
  ctx.strokeStyle = `rgba(14, 28, 12, 0.55)`;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Pale cream-green radiating palmate veins characteristic of English ivy
  ctx.strokeStyle = `rgba(${Math.min(240, r + 90)}, ${Math.min(248, g + 86)}, ${Math.min(205, b + 70)}, 0.62)`;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -11.5);
  ctx.moveTo(0, 2);
  ctx.lineTo(9.5, -4.5);
  ctx.moveTo(0, 2);
  ctx.lineTo(-9.5, -4.5);
  ctx.moveTo(0, 3.5);
  ctx.lineTo(7.5, 4.5);
  ctx.moveTo(0, 3.5);
  ctx.lineTo(-7.5, 4.5);
  ctx.stroke();
  ctx.restore();
}

function createBotanicalCardTexture(kind: BotanicalCardKind, size = 256): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(kind.charCodeAt(0) * 107 + kind.charCodeAt(kind.length - 1) * 43 + kind.length * 19);
  const sc = size / 256;
  ctx.clearRect(0, 0, size, size);

  if (kind === 'oak' || kind === 'boxwood') {
    const leafCount = kind === 'oak' ? 68 : 96;
    for (let i = 0; i < leafCount; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * (size * 0.37);
      const cx = size * 0.5 + Math.cos(ang) * dist;
      const cy = size * 0.5 + Math.sin(ang) * dist;
      const rx = (kind === 'oak' ? 14 : 8.5) * sc * (0.7 + rand() * 0.65);
      const ry = rx * (kind === 'oak' ? 0.56 : 0.72);
      const sunTip = 1 - Math.min(1, dist / (size * 0.42));
      const r = kind === 'oak' ? 50 + Math.floor(rand() * 48 + sunTip * 26) : 34 + Math.floor(rand() * 34 + sunTip * 20);
      const g = kind === 'oak' ? 86 + Math.floor(rand() * 48 + sunTip * 28) : 68 + Math.floor(rand() * 38 + sunTip * 22);
      const b = kind === 'oak' ? 32 + Math.floor(rand() * 20) : 28 + Math.floor(rand() * 18);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${Math.min(255, r + 32)}, ${Math.min(255, g + 34)}, ${Math.min(255, b + 16)}, 0.48)`;
      ctx.lineWidth = 1.1 * sc;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.7, 0);
      ctx.lineTo(rx * 0.7, 0);
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'cypress') {
    for (let i = 0; i < 76; i++) {
      const cx = size * (0.24 + rand() * 0.52);
      const cy = size * (0.10 + rand() * 0.80);
      const len = (18 + rand() * 28) * sc;
      const g = 56 + Math.floor(rand() * 38);
      ctx.strokeStyle = `rgb(${Math.floor(g * 0.56)}, ${g}, ${Math.floor(g * 0.50)})`;
      ctx.lineWidth = (4.2 + rand() * 2.8) * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy + len * 0.45);
      ctx.lineTo(cx + (rand() - 0.5) * 14 * sc, cy - len * 0.55);
      ctx.stroke();
    }
  } else if (kind === 'ivyClimb' || kind === 'ivyDrape') {
    // Grounded climbing English ivy (`y = size -> top`) OR coping-draped trailing curtain (`y = 0 -> bottom`)
    const climbing = kind === 'ivyClimb';
    const stemCount = 5;
    interface LeafPlacement {
      x: number;
      y: number;
      scale: number;
      rot: number;
      shade: number;
    }
    const leaves: LeafPlacement[] = [];

    for (let s = 0; s < stemCount; s++) {
      const rootX = size * (0.18 + (s / (stemCount - 1)) * 0.64 + (rand() - 0.5) * 0.08);
      const rootY = climbing ? size + 4 * sc : -4 * sc;
      const reach = size * (0.52 + rand() * 0.40);
      const segs = 14;
      let px = rootX;
      let py = rootY;
      let drift = (rand() - 0.5) * 20 * sc;

      // Draw gnarled dark woody English ivy stem first
      ctx.strokeStyle = '#362b1f';
      ctx.lineCap = 'round';
      for (let k = 1; k <= segs; k++) {
        const frac = k / segs;
        drift += (rand() - 0.5) * 16 * sc;
        const nx = Math.max(size * 0.08, Math.min(size * 0.92, rootX + drift * frac));
        const ny = climbing ? rootY - reach * frac : rootY + reach * frac;
        ctx.lineWidth = Math.max(1.2 * sc, (4.2 * (1 - frac * 0.72)) * sc);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Cluster authentic 5-lobed pointed ivy leaves generously along every node (fuller near base/top anchor!)
        const leavesHere = frac < 0.65 ? 4 : 2;
        for (let l = 0; l < leavesHere; l++) {
          const side = (l % 2 === 0 ? -1 : 1) * (0.5 + rand() * 1.0);
          const lx = (px + nx) * 0.5 + side * (11 + rand() * 18) * sc * (1.15 - frac * 0.45);
          const ly = (py + ny) * 0.5 + (rand() - 0.5) * 16 * sc;
          const leafSc = (0.72 + rand() * 0.78) * (1.12 - frac * 0.42) * sc;
          const rot = climbing
            ? side * (0.35 + rand() * 0.75) + (rand() - 0.5) * 0.3
            : Math.PI + side * (0.35 + rand() * 0.75) + (rand() - 0.5) * 0.3;
          const shade = Math.min(1, Math.max(0.08, 0.22 + frac * 0.52 + rand() * 0.32));
          leaves.push({ x: lx, y: ly, scale: leafSc, rot, shade });
        }
        px = nx;
        py = ny;
      }
    }
    // Paint darker deeper leaves first, then bright sunlit golden-olive tip leaves on top for lush depth!
    leaves.sort((a, b) => a.shade - b.shade);
    for (const lf of leaves) {
      drawEnglishIvyLeaf(ctx, lf.x, lf.y, lf.scale, lf.rot, lf.shade);
    }
  } else if (kind === 'lawnGrass') {
    // Ultra-crisp, lush low-cut English courtyard meadow grass carpet tuft (bottom-anchored cleanly at `y = size`)
    const blades = 54;
    for (let i = 0; i < blades; i++) {
      const bx = size * (0.08 + rand() * 0.84);
      const lean = (rand() - 0.5) * 62 * sc;
      const tipY = size * (0.14 + rand() * 0.56);
      const ctrlX = bx + lean * 0.42;
      const ctrlY = size * 0.68 + (tipY - size * 0.68) * 0.35;
      const tipX = bx + lean;
      const g = 74 + Math.floor(rand() * 68);
      const warmTip = rand() > 0.65 ? 24 : 0;
      const r = Math.min(206, Math.floor(g * (0.58 + rand() * 0.22)) + warmTip);
      const b = Math.floor(g * (0.30 + rand() * 0.14));

      // Tapered graceful grass blade polygon (wider at soil root, razor-fine pointed tip!)
      const halfBase = (2.6 + rand() * 2.2) * sc;
      const grad = ctx.createLinearGradient(bx, size, tipX, tipY);
      grad.addColorStop(0, `rgb(${Math.floor(r * 0.48)}, ${Math.floor(g * 0.56)}, ${Math.floor(b * 0.52)})`);
      grad.addColorStop(0.55, `rgb(${r}, ${g}, ${b})`);
      grad.addColorStop(1, `rgb(${Math.min(232, r + 36)}, ${Math.min(228, g + 34)}, ${Math.min(148, b + 16)})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - halfBase, size);
      ctx.quadraticCurveTo(ctrlX - halfBase * 0.4, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + halfBase * 0.4, ctrlY, bx + halfBase, size);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'fern') {
    // Lush English woodland fern & lady's mantle understory fronds carpeting the dark garden loam!
    const fronds = 13;
    for (let f = 0; f < fronds; f++) {
      const bx = size * (0.34 + rand() * 0.32);
      const archX = size * (0.06 + (f / (fronds - 1)) * 0.88);
      const archY = size * (0.24 + rand() * 0.36);
      const cx = (bx + archX) * 0.5 + (archX - bx) * 0.18;
      const cy = size * (0.48 + rand() * 0.18);
      const g = 74 + Math.floor(rand() * 48);
      const r = Math.floor(g * 0.62);
      const b = Math.floor(g * 0.36);
      ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.lineWidth = 2.6 * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, size);
      ctx.quadraticCurveTo(cx, cy, archX, archY);
      ctx.stroke();

      // Paired fern pinnae leaflets radiating along each arching frond
      const pairs = 10;
      for (let p = 1; p <= pairs; p++) {
        const t = p / (pairs + 1);
        const omt = 1 - t;
        const px = omt * omt * bx + 2 * omt * t * cx + t * t * archX;
        const py = omt * omt * size + 2 * omt * t * cy + t * t * archY;
        const dx = 2 * omt * (cx - bx) + 2 * t * (archX - cx);
        const dy = 2 * omt * (cy - size) + 2 * t * (archY - cy);
        const ang = Math.atan2(dy, dx);
        const leafLen = (15 * Math.sin(t * Math.PI) + 4) * sc;
        for (const sgn of [-1, 1] as const) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(ang + sgn * 1.08);
          ctx.fillStyle = `rgb(${Math.min(185, r + Math.floor(t * 28))}, ${Math.min(205, g + Math.floor(t * 32))}, ${b})`;
          ctx.beginPath();
          ctx.ellipse(leafLen * 0.5, 0, leafLen * 0.55, 3.2 * sc, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
  } else {
    // High-Craft English Botanical Flowers & Ornamental Grasses (grounded cleanly at `y = size`)
    const stalks = kind === 'grass' ? 32 : kind === 'lavender' ? 24 : kind === 'rose' ? 14 : 13;

    // 1. Lush leafy basal rosette & stems first so blooms nestle organically inside real foliage
    if (kind === 'rose' || kind === 'foxglove') {
      for (let l = 0; l < 24; l++) {
        const lx = size * (0.14 + rand() * 0.72);
        const ly = size * (0.48 + rand() * 0.46);
        const rx = (12 + rand() * 14) * sc;
        const ry = rx * 0.52;
        const shade = rand();
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate((rand() - 0.5) * 1.6);
        ctx.fillStyle = `rgb(${Math.floor(30 + shade * 30)}, ${Math.floor(64 + shade * 46)}, ${Math.floor(24 + shade * 18)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(138, 178, 92, 0.35)';
        ctx.lineWidth = 1.0 * sc;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.7, 0);
        ctx.lineTo(rx * 0.7, 0);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (let i = 0; i < stalks; i++) {
      const bx = size * (0.24 + rand() * 0.52);
      const tx = size * (0.10 + rand() * 0.80);
      const ty = kind === 'rose' ? size * (0.14 + rand() * 0.38) : size * (0.06 + rand() * 0.32);
      const ctrlX = (bx + tx) * 0.5 + (rand() - 0.5) * 28 * sc;
      const ctrlY = size * (0.54 + rand() * 0.16);
      const g = 74 + Math.floor(rand() * 44);
      ctx.strokeStyle =
        kind === 'lavender'
          ? `rgb(${Math.floor(g * 0.68)}, ${Math.min(180, Math.floor(g * 1.04))}, ${Math.floor(g * 0.78)})` // silvery-sage lavender stems
          : `rgb(${Math.floor(g * 0.58)}, ${g}, ${Math.floor(g * 0.36)})`;
      ctx.lineWidth = (kind === 'grass' ? 2.8 : 3.2) * sc;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, size);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tx, ty);
      ctx.stroke();

      // Blossoms crowning each stalk
      if (kind === 'lavender') {
        // Delicate painterly English Munstead lavender spires (slender botanical florets in deep royal heather & soft lilac)
        const spikeCount = 11;
        for (let f = 0; f < spikeCount; f++) {
          const frac = f / spikeCount;
          const fx = tx + (ctrlX - tx) * frac * 0.40;
          const fy = ty + frac * 54 * sc;
          const taper = Math.sin(Math.pow(frac, 0.8) * Math.PI);
          const budW = (3.4 + taper * 2.1) * sc;
          const budH = (2.6 + rand() * 1.1) * sc;
          const palette = ['#483578', '#624b99', '#7d65b8', '#a18bd4'];
          ctx.fillStyle = palette[(f + i) % palette.length];
          for (const side of [-1, 1] as const) {
            ctx.beginPath();
            ctx.ellipse(fx + side * 2.6 * sc, fy + (rand() - 0.5) * 2.2 * sc, budW, budH, side * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (kind === 'rose') {
        // Cupped David Austin English Garden Roses (layered spiral petals, rich blush/ivory/apricot shading + sepal leaves!)
        const rosePalettes: Array<[string, string, string]> = [
          ['#cf6a64', '#f2a498', '#fde4d8'], // Classic English blush rose
          ['#d68359', '#f4bb8d', '#fff0d8'], // Golden apricot David Austin rose
          ['#d9bf9d', '#f5e4cb', '#fffaf0'], // Antique ivory cream rose
          ['#b84d5e', '#df8092', '#f7c2cc'], // Heritage damask pink rose
        ];
        const [deep, mid, light] = rosePalettes[i % rosePalettes.length];
        const bloomR = (14.5 + rand() * 6.5) * sc;

        // Flanking glossy green rose leaflets right under the bloom
        for (const sgn of [-1, 1] as const) {
          ctx.save();
          ctx.translate(tx + sgn * bloomR * 0.85, ty + bloomR * 0.55);
          ctx.rotate(sgn * 0.55);
          ctx.fillStyle = '#2f5c28';
          ctx.beginPath();
          ctx.ellipse(0, 0, bloomR * 0.65, bloomR * 0.36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Outer soft sunlit petals
        for (let p = 0; p < 7; p++) {
          const a = (p / 7) * Math.PI * 2 + rand() * 0.3;
          ctx.fillStyle = light;
          ctx.beginPath();
          ctx.ellipse(
            tx + Math.cos(a) * bloomR * 0.52,
            ty + Math.sin(a) * bloomR * 0.48,
            bloomR * 0.54,
            bloomR * 0.44,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        // Mid cupped petals
        for (let p = 0; p < 6; p++) {
          const a = (p / 6) * Math.PI * 2 + 0.45;
          ctx.fillStyle = mid;
          ctx.beginPath();
          ctx.ellipse(
            tx + Math.cos(a) * bloomR * 0.30,
            ty + Math.sin(a) * bloomR * 0.28,
            bloomR * 0.40,
            bloomR * 0.33,
            a,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        // Deep rosy heart + warm golden stamen glow
        ctx.fillStyle = deep;
        ctx.beginPath();
        ctx.arc(tx, ty, bloomR * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2c16b';
        ctx.beginPath();
        ctx.arc(tx, ty, bloomR * 0.12, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'foxglove') {
        // Alternate majestic English Digitalis (speckled rose/cream bells) & royal sapphire Delphinium spires!
        const isDelphinium = i % 3 === 0;
        const bells = isDelphinium ? 9 : 7;
        for (let f = 0; f < bells; f++) {
          const frac = f / bells;
          const fy = ty + frac * 116 * sc;
          const fx = tx + (ctrlX - tx) * frac * 0.35 + (f % 2 === 0 ? -7.5 : 7.5) * sc;
          const bScale = (0.72 + frac * 0.42) * sc;
          if (isDelphinium) {
            // Five-petalled royal English sapphire-blue delphinium floret with white bee center
            for (let p = 0; p < 5; p++) {
              const a = (p / 5) * Math.PI * 2;
              ctx.fillStyle = p % 2 === 0 ? '#4d6fd6' : '#6c90f0';
              ctx.beginPath();
              ctx.ellipse(fx + Math.cos(a) * 5 * bScale, fy + Math.sin(a) * 5 * bScale, 5.2 * bScale, 4.0 * bScale, a, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = '#f4f0e4';
            ctx.beginPath();
            ctx.arc(fx, fy, 2.2 * bScale, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Drooping tubular English foxglove bell with dark burgundy throat freckles
            ctx.fillStyle = f % 2 === 0 ? '#f6e7d4' : '#e4a6be';
            ctx.beginPath();
            ctx.ellipse(fx, fy, 6.8 * bScale, 10.5 * bScale, f % 2 === 0 ? -0.38 : 0.38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(130, 48, 76, 0.55)';
            ctx.beginPath();
            ctx.arc(fx, fy + 2.5 * bScale, 1.8 * bScale, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ── 2. Late-Afternoon Golden-Hour Atmospheric Sky Dome (Camera-Tracked Infinity Skybox) ──────
function createLateAfternoonSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: { uTime: { value: number }; uSunDir: { value: THREE.Vector3 } };
} {
  const uniforms = {
    uTime: { value: 0 },
    uSunDir: { value: LATE_AFTERNOON_SUN_DIR.clone() },
  };
  const geo = new THREE.SphereGeometry(380, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = p * 2.04 + vec2(13.7, 9.2);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.2, 1.0);
        float h = clamp(elev, 0.0, 1.0);

        // Serene late-afternoon English cathedral sky gradient
        vec3 zenithCol = vec3(0.18, 0.36, 0.64);
        vec3 midSkyCol = vec3(0.46, 0.64, 0.80);
        vec3 horizonCol = vec3(0.95, 0.77, 0.56);
        vec3 groundCol = vec3(0.68, 0.74, 0.74);

        vec3 sky = mix(horizonCol, midSkyCol, smoothstep(0.0, 0.26, h));
        sky = mix(sky, zenithCol, smoothstep(0.22, 0.85, h));

        // Warm golden-apricot Mie solar aureole & luminous late-afternoon sun disk
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        sky += vec3(1.0, 0.68, 0.36) * pow(sunDot, 5.0) * 0.48;
        sky += vec3(1.0, 0.86, 0.58) * pow(sunDot, 42.0) * 0.85;
        sky += vec3(1.0, 0.97, 0.88) * smoothstep(0.9982, 0.9994, sunDot) * 2.2;

        // Soft drifting late-afternoon sunlit clouds above the horizon
        if (elev > 0.025) {
          vec2 cloudUv = dir.xz / (elev + 0.18) * 1.15 + vec2(uTime * 0.0045, -uTime * 0.0022);
          float c = fbm(cloudUv * 1.35);
          float cloudMask = smoothstep(0.48, 0.76, c) * smoothstep(0.03, 0.22, elev) * smoothstep(0.94, 0.45, elev);
          vec3 cloudLit = mix(vec3(0.98, 0.86, 0.72), vec3(1.0, 0.94, 0.82), pow(sunDot, 2.0));
          vec3 cloudShade = vec3(0.68, 0.67, 0.74);
          vec3 cloudCol = mix(cloudShade, cloudLit, smoothstep(0.42, 0.78, c + sunDot * 0.22));
          sky = mix(sky, cloudCol, cloudMask * 0.68);
        }

        // Below horizon smoothly blends into soft hazy pale Cotswold valley mist (seamless even from 42 m Eagle altitude!)
        vec3 col = mix(groundCol, sky, smoothstep(-0.14, 0.03, elev));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'GreatHallLateAfternoonSkyDome';
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** Builds a smoothly tapering tubular mesh along any 3D curve with flow-aligned UVs (`u = along`, `v = around`). */
function createTaperedTubeGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments: number,
  swapUvForVerticalBark = false,
  uvScale = 1.0
): THREE.BufferGeometry {
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const pts = curve.getSpacedPoints(tubularSegments);
  const curveLen = Math.max(0.01, curve.getLength());
  const avgR = (radiusStart + radiusEnd) * 0.5;
  const circ = Math.PI * 2 * avgR;

  const vertCount = (tubularSegments + 1) * (radialSegments + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let vi = 0;
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const r = radiusStart + (radiusEnd - radiusStart) * t;
    const p = pts[i];
    const N = frames.normals[i];
    const B = frames.binormals[i];

    for (let j = 0; j <= radialSegments; j++) {
      const vFrac = j / radialSegments;
      const theta = vFrac * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      const nx = ct * N.x + st * B.x;
      const ny = ct * N.y + st * B.y;
      const nz = ct * N.z + st * B.z;

      positions[vi * 3] = p.x + nx * r;
      positions[vi * 3 + 1] = p.y + ny * r;
      positions[vi * 3 + 2] = p.z + nz * r;

      normals[vi * 3] = nx;
      normals[vi * 3 + 1] = ny;
      normals[vi * 3 + 2] = nz;

      if (swapUvForVerticalBark) {
        uvs[vi * 2] = vFrac * circ * uvScale;
        uvs[vi * 2 + 1] = t * curveLen * uvScale;
      } else {
        uvs[vi * 2] = t;
        uvs[vi * 2 + 1] = vFrac;
      }
      vi++;
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/** Builds a cleanly subdivided octagonal or circular flat water mesh in XZ for smooth up-close GLSL vertex ripples! */
function createSubdividedWaterSurfaceGeometry(
  maxRadius: number,
  radialSegs: number,
  ringSegs: number,
  octagonal: boolean
): THREE.BufferGeometry {
  const positions: number[] = [0, 0, 0];
  const normals: number[] = [0, 1, 0];
  const uvs: number[] = [0.5, 0.5];
  const indices: number[] = [];

  for (let r = 1; r <= ringSegs; r++) {
    const frac = r / ringSegs;
    for (let s = 0; s <= radialSegs; s++) {
      const theta = (s / radialSegs) * Math.PI * 2;
      let edgeR = maxRadius;
      if (octagonal) {
        const sector =
          ((((theta + Math.PI / 8) % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4)) - Math.PI / 8;
        edgeR = (maxRadius * Math.cos(Math.PI / 8)) / Math.cos(sector);
      }
      const rad = edgeR * frac;
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;
      positions.push(x, 0, z);
      normals.push(0, 1, 0);
      uvs.push(0.5 + (x / (maxRadius * 2)), 0.5 + (z / (maxRadius * 2)));
    }
  }

  const ringStride = radialSegs + 1;
  // Center fan (ring 1)
  for (let s = 0; s < radialSegs; s++) {
    indices.push(0, 1 + s + 1, 1 + s);
  }
  // Outer concentric rings
  for (let r = 1; r < ringSegs; r++) {
    const row0 = 1 + (r - 1) * ringStride;
    const row1 = 1 + r * ringStride;
    for (let s = 0; s < radialSegs; s++) {
      const a = row0 + s;
      const b = row1 + s;
      const c = row1 + s + 1;
      const d = row0 + s + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

// ── 3. Photorealistic GLSL Living Fountain Water, Underwater Caustics, Crown Plume & Droplet Mist ──
function createFountainWaterRig(
  lowPoly: boolean,
  isMobile: boolean
): {
  group: THREE.Group;
  uniforms: { uTime: { value: number } };
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = 'CourtyardFountainWaterRig';
  const sharedTimeUniform = { value: 0 };
  const uniforms = { uTime: sharedTimeUniform };
  const disposables: Array<{ dispose: () => void }> = [];

  const createTierWaterMat = (
    poolRadius: number,
    splashRingR: number,
    pedestalR: number
  ): THREE.ShaderMaterial => {
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: sharedTimeUniform,
        uSunDir: { value: LATE_AFTERNOON_SUN_DIR.clone() },
        uPoolRadius: { value: poolRadius },
        uSplashRingR: { value: splashRingR },
        uPedestalR: { value: pedestalR },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uPoolRadius;
        varying vec2 vLocalXZ;
        varying vec3 vWorldPos;
        void main() {
          vLocalXZ = position.xz;
          vec3 p = position;
          float r = length(p.xz);
          float edgeDamp = smoothstep(uPoolRadius, uPoolRadius * 0.45, r);
          float w1 = sin(dot(p.xz, vec2(4.6, 2.9)) - uTime * 3.1) * 0.0055;
          float w2 = sin(dot(p.xz, vec2(-3.8, 5.1)) + uTime * 2.7) * 0.0042;
          float w3 = sin(r * 13.5 - uTime * 4.4) * 0.0045;
          p.y += (w1 + w2 + w3) * edgeDamp;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform float uPoolRadius;
        uniform float uSplashRingR;
        uniform float uPedestalR;
        varying vec2 vLocalXZ;
        varying vec3 vWorldPos;

        float hash21(vec2 p) {
          p = fract(p * vec2(127.1, 311.7));
          p += dot(p, p + 34.5);
          return fract(p.x * p.y);
        }
        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
            mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = mat2(0.8, 0.6, -0.6, 0.8) * p * 2.05 + vec2(7.3, 11.1);
            a *= 0.5;
          }
          return v;
        }

        // Isotropic dual-scrolling organic ripple height (zero parallel banding at high-angle close-ups!)
        float waterHeight(vec2 p, float t) {
          // Subtle domain warp so surface wavelets feel truly liquid & natural from every viewing angle
          vec2 warp = vec2(
            fbm(p * 1.45 + vec2(t * 0.24, -t * 0.19)),
            fbm(p * 1.45 + vec2(-t * 0.21, t * 0.27) + vec2(5.2, 1.3))
          ) - 0.5;
          vec2 pw = p + warp * 0.26;
          // Two counter-drifting multi-octave capillary wavelet layers
          float wA = fbm(pw * 3.1 + vec2(t * 0.58, -t * 0.44)) - 0.5;
          float wB = fbm(mat2(0.73, -0.68, 0.68, 0.73) * pw * 4.7 + vec2(-t * 0.52, t * 0.64)) - 0.5;
          // Fine sparkling micro-chop
          float wMicro = vnoise(p * 9.5 + vec2(t * 1.15, t * 0.85)) - 0.5;
          float h = wA * 0.044 + wB * 0.032 + wMicro * 0.011;
          // Soft concentric capillary waves radiating from the 8 live water-jet splash sites
          for (int i = 0; i < 8; i++) {
            float ja = float(i) * 0.78539816;
            vec2 jp = vec2(cos(ja), sin(ja)) * uSplashRingR;
            float d = length(p - jp);
            float warpPhase = (wA + wB) * 3.4;
            h += exp(-d * 3.8) * sin(d * 21.0 - t * 8.4 + float(i) * 1.3 + warpPhase) * 0.022;
          }
          return h;
        }

        // Shimmering underwater caustic light filaments dancing across the wet carved limestone basin!
        float causticPattern(vec2 uv, float t) {
          vec2 p1 = uv * 2.9 + vec2(t * 0.30, -t * 0.24);
          vec2 p2 = mat2(0.76, -0.65, 0.65, 0.76) * uv * 3.7 + vec2(-t * 0.26, t * 0.33);
          float n1 = abs(vnoise(p1 + vec2(vnoise(p2 * 0.8) * 0.35)) * 2.0 - 1.0);
          float n2 = abs(vnoise(p2 + vec2(vnoise(p1 * 0.8) * 0.35)) * 2.0 - 1.0);
          float web1 = pow(clamp(1.0 - n1, 0.0, 1.0), 4.8);
          float web2 = pow(clamp(1.0 - n2, 0.0, 1.0), 4.8);
          return clamp(web1 * 0.70 + web2 * 0.70 + web1 * web2 * 1.65, 0.0, 1.35);
        }

        void main() {
          float r = length(vLocalXZ);
          float eps = 0.032;
          float hC = waterHeight(vLocalXZ, uTime);
          float hX = waterHeight(vLocalXZ + vec2(eps, 0.0), uTime);
          float hZ = waterHeight(vLocalXZ + vec2(0.0, eps), uTime);
          vec3 N = normalize(vec3((hC - hX) / eps * 0.62, 1.0, (hC - hZ) / eps * 0.62));

          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 L = normalize(uSunDir);
          vec3 H = normalize(L + V);
          vec3 R = reflect(-V, N);

          // 1. Submerged warm limestone basin floor seen through refracted turquoise-emerald water + live caustics!
          float depth01 = clamp(smoothstep(uPoolRadius * 0.98, uPedestalR * 1.15, r), 0.12, 1.0);
          vec2 refrUv = vLocalXZ + N.xz * 0.24;
          float stoneMottle = 0.82 + 0.28 * fbm(refrUv * 2.6);
          vec3 wetLimestone = vec3(0.45, 0.43, 0.35) * stoneMottle;
          float caustics = causticPattern(refrUv, uTime);
          vec3 refractedFloor = wetLimestone + vec3(0.98, 0.86, 0.56) * caustics * (0.56 - 0.18 * depth01);

          // Natural Beer-Lambert absorption: crystal aqua-jade at shallow edges -> deep rich cathedral teal
          vec3 shallowTint = vec3(0.20, 0.56, 0.54);
          vec3 deepTint = vec3(0.06, 0.22, 0.28);
          vec3 waterBody = mix(shallowTint, deepTint, depth01);
          vec3 underWater = mix(refractedFloor, waterBody, 0.38 + depth01 * 0.40);

          // 2. Late-afternoon sky & warm golden cathedral reflection via physical Schlick Fresnel!
          float NdotV = max(dot(N, V), 0.0);
          float fresnel = clamp(0.04 + 0.96 * pow(1.0 - NdotV, 4.2), 0.04, 0.95);
          float reflElev = clamp(R.y, 0.0, 1.0);
          vec3 skyHorizon = vec3(0.96, 0.78, 0.55);
          vec3 skyZenith = vec3(0.26, 0.48, 0.72);
          vec3 reflCol = mix(skyHorizon, skyZenith, smoothstep(0.0, 0.65, reflElev));
          // Subtle warm sandstone cathedral bounce reflection along the North hemisphere
          float cathedralHint = smoothstep(0.15, 0.75, -R.z) * smoothstep(0.55, 0.08, reflElev);
          reflCol = mix(reflCol, vec3(0.68, 0.56, 0.42), cathedralHint * 0.45);

          vec3 col = mix(underWater, reflCol, fresnel * 0.78);

          // 3. Razor-sharp golden-hour sunlight glints sparkling on live capillary wavelets!
          float specTight = pow(max(dot(N, H), 0.0), 190.0);
          float specBroad = pow(max(dot(N, H), 0.0), 28.0);
          col += vec3(1.0, 0.94, 0.76) * (specTight * 2.4 + specBroad * 0.32);

          // 4. Organic churning bubbly white foam strictly at jet impacts + subtle rim/pedestal meniscus!
          float foamNoise = fbm(vLocalXZ * 7.5 + vec2(uTime * 1.1, -uTime * 0.9));
          float splashFoam = 0.0;
          for (int i = 0; i < 8; i++) {
            float ja = float(i) * 0.78539816;
            vec2 jp = vec2(cos(ja), sin(ja)) * uSplashRingR;
            float d = length(vLocalXZ - jp);
            float core = exp(-d * 11.0);
            float ring = exp(-abs(d - 0.14 - 0.05 * sin(uTime * 5.0 + float(i))) * 14.0);
            splashFoam += (core * 1.05 + ring * 0.65) * smoothstep(0.28, 0.74, foamNoise + core * 0.45);
          }
          // Delicate meniscus foam lapping gently against stone wall & central stone pedestal
          float wallEdge = smoothstep(uPoolRadius * 0.89, uPoolRadius * 0.99, r) * smoothstep(0.45, 0.78, foamNoise);
          float pedEdge = smoothstep(uPedestalR * 1.28, uPedestalR * 0.95, r) * smoothstep(0.42, 0.78, foamNoise);
          float totalFoam = clamp(splashFoam * 0.72 + wallEdge * 0.24 + pedEdge * 0.32, 0.0, 0.92);

          vec3 foamCol = vec3(0.97, 0.96, 0.91);
          col = mix(col, foamCol, totalFoam);

          float alpha = clamp(0.74 + fresnel * 0.20 + totalFoam * 0.22 + specTight * 0.25, 0.70, 0.97);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    disposables.push(mat);
    return mat;
  };

  // 1. Main octagonal basin water surface (`y = 0.56m`, cleanly subdivided!) + upper scalloped bowl water disks!
  const mainWaterMat = createTierWaterMat(COURTYARD_FOUNTAIN.basinInnerRadiusM + 0.05, 1.62, 0.72);
  const mainPoolGeo = createSubdividedWaterSurfaceGeometry(
    COURTYARD_FOUNTAIN.basinInnerRadiusM + 0.05,
    lowPoly ? 16 : 48,
    lowPoly ? 4 : 14,
    true
  );
  const mainPool = new THREE.Mesh(mainPoolGeo, mainWaterMat);
  mainPool.position.set(COURTYARD_FOUNTAIN.x, COURTYARD_FOUNTAIN.waterSurfaceY, COURTYARD_FOUNTAIN.z);
  group.add(mainPool);
  disposables.push(mainPoolGeo);

  for (const [ry, rr, splashR, pedR] of [
    [1.69, 1.14, 0.96, 0.34],
    [2.56, 0.62, 0.42, 0.20],
  ] as const) {
    const bowlMat = createTierWaterMat(rr, splashR, pedR);
    const bowlWaterGeo = createSubdividedWaterSurfaceGeometry(rr, lowPoly ? 16 : 32, lowPoly ? 3 : 8, false);
    const bowlWater = new THREE.Mesh(bowlWaterGeo, bowlMat);
    bowlWater.position.set(COURTYARD_FOUNTAIN.x, ry, COURTYARD_FOUNTAIN.z);
    group.add(bowlWater);
    disposables.push(bowlWaterGeo);
  }

  // 2. Gravity-Tapered Crystal Translucent Water Ribbons + Central Vertical Crown Plume!
  const streamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: sharedTimeUniform,
      uSunDir: { value: LATE_AFTERNOON_SUN_DIR.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec2 vUv;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPos;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
          mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec3 N = normalize(vWorldNormal);
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);

        // Rapidly rushing crystal water streaks + aerated mist filaments breaking along gravity arc
        float s1 = vnoise(vec2(vUv.x * 16.0 - uTime * 7.8, vUv.y * 5.0));
        float s2 = vnoise(vec2(vUv.x * 30.0 - uTime * 11.5, vUv.y * 10.0 + 3.1));
        float streak = smoothstep(0.24, 0.86, s1 * 0.62 + s2 * 0.38);

        float fresnel = pow(1.0 - abs(dot(N, V)), 1.75);
        float sunGlint = pow(max(dot(N, H), 0.0), 42.0);

        vec3 aquaGlass = vec3(0.76, 0.90, 0.94);
        vec3 goldenFoam = vec3(1.0, 0.96, 0.86);
        vec3 col = mix(aquaGlass, goldenFoam, clamp(streak * 0.55 + fresnel * 0.45 + sunGlint * 0.65, 0.0, 1.0));

        float endsFade = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        float alpha = (0.24 + 0.38 * streak + 0.32 * fresnel + 0.25 * sunGlint) * endsFade;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.86));
      }
    `,
  });
  disposables.push(streamMat);

  const arcParts: THREE.BufferGeometry[] = [];
  const fx = COURTYARD_FOUNTAIN.x;
  const fz = COURTYARD_FOUNTAIN.z;

  // A. Central Vertical Brass-Nozzle Crown Plume rising from `y = 3.44 -> 4.02m` + 6 graceful arching crown jets!
  const corePlumeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fx, 3.44, fz),
    new THREE.Vector3(fx, 3.74, fz),
    new THREE.Vector3(fx, 4.00, fz),
  ]);
  arcParts.push(createTaperedTubeGeometry(corePlumeCurve, lowPoly ? 5 : 8, 0.030, 0.014, lowPoly ? 5 : 7));

  const crownJets = lowPoly ? 4 : 6;
  for (let i = 0; i < crownJets; i++) {
    const a = (i / crownJets) * Math.PI * 2 + 0.25;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const crownCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fx + ca * 0.02, 3.46, fz + sa * 0.02),
      new THREE.Vector3(fx + ca * 0.16, 4.10, fz + sa * 0.16),
      new THREE.Vector3(fx + ca * 0.42, 2.55, fz + sa * 0.42)
    );
    arcParts.push(createTaperedTubeGeometry(crownCurve, lowPoly ? 7 : 12, 0.018, 0.009, lowPoly ? 4 : 6));
  }

  // B. Eight Slender Gravity-Tapered Upper & Lower Tier Cascades
  const jets = lowPoly ? 4 : 8;
  for (let i = 0; i < jets; i++) {
    const a = (i / jets) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Upper tier cascade (`r = 0.60 -> 0.96`, `y = 2.56 -> 1.68`)
    const upperCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fx + ca * 0.60, 2.56, fz + sa * 0.60),
      new THREE.Vector3(fx + ca * 0.90, 2.42, fz + sa * 0.90),
      new THREE.Vector3(fx + ca * 0.96, 1.68, fz + sa * 0.96)
    );
    arcParts.push(createTaperedTubeGeometry(upperCurve, lowPoly ? 7 : 14, 0.024, 0.012, lowPoly ? 5 : 7));

    // Lower tier parabolic cascade (`r = 1.14 -> 1.62`, `y = 1.69 -> 0.55`)
    const lowerCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fx + ca * 1.14, 1.69, fz + sa * 1.14),
      new THREE.Vector3(fx + ca * 1.54, 1.52, fz + sa * 1.54),
      new THREE.Vector3(fx + ca * 1.62, 0.55, fz + sa * 1.62)
    );
    arcParts.push(createTaperedTubeGeometry(lowerCurve, lowPoly ? 8 : 16, 0.030, 0.015, lowPoly ? 5 : 7));
  }

  const mergedArcs = mergeStaticGeometries(arcParts);
  for (const p of arcParts) p.dispose();
  disposables.push(mergedArcs);
  const streamMesh = new THREE.Mesh(mergedArcs, streamMat);
  streamMesh.renderOrder = 2;
  group.add(streamMesh);

  // 3. GPU-Animated Sparkling Falling Water Droplets & Rising Golden-Lit Splash Mist (`THREE.Points`)!
  const dropCount = lowPoly ? 90 : isMobile ? 210 : 340;
  const dropOrigin = new Float32Array(dropCount * 3);
  const dropVel = new Float32Array(dropCount * 3);
  const dropMeta = new Float32Array(dropCount * 3); // (phase01, lifetimeSec, pointSize)
  const randDrop = seededRand(5821);

  for (let i = 0; i < dropCount; i++) {
    const role = i / dropCount;
    if (role < 0.34) {
      // Top brass nozzle crown plume droplets sparkling upward and fanning into the upper bowl
      const a = randDrop() * Math.PI * 2;
      const spd = 0.24 + randDrop() * 0.48;
      dropOrigin[i * 3] = fx + Math.cos(a) * 0.03;
      dropOrigin[i * 3 + 1] = 3.46;
      dropOrigin[i * 3 + 2] = fz + Math.sin(a) * 0.03;
      dropVel[i * 3] = Math.cos(a) * spd;
      dropVel[i * 3 + 1] = 1.65 + randDrop() * 0.95;
      dropVel[i * 3 + 2] = Math.sin(a) * spd;
      dropMeta[i * 3] = randDrop();
      dropMeta[i * 3 + 1] = 0.72 + randDrop() * 0.36;
      dropMeta[i * 3 + 2] = 2.6 + randDrop() * 3.0;
    } else if (role < 0.68) {
      // Sparkling droplets leaping & falling off the 8 upper & lower cascading arcs
      const jetIdx = i % jets;
      const a = (jetIdx / jets) * Math.PI * 2 + (randDrop() - 0.5) * 0.12;
      const isLower = randDrop() > 0.42;
      const startR = isLower ? 1.16 : 0.62;
      const startY = isLower ? 1.69 : 2.56;
      const outSpd = isLower ? 0.68 + randDrop() * 0.26 : 0.52 + randDrop() * 0.20;
      dropOrigin[i * 3] = fx + Math.cos(a) * startR;
      dropOrigin[i * 3 + 1] = startY;
      dropOrigin[i * 3 + 2] = fz + Math.sin(a) * startR;
      dropVel[i * 3] = Math.cos(a) * outSpd + (randDrop() - 0.5) * 0.18;
      dropVel[i * 3 + 1] = 0.25 + randDrop() * 0.35;
      dropVel[i * 3 + 2] = Math.sin(a) * outSpd + (randDrop() - 0.5) * 0.18;
      dropMeta[i * 3] = randDrop();
      dropMeta[i * 3 + 1] = isLower ? 0.62 + randDrop() * 0.24 : 0.50 + randDrop() * 0.22;
      dropMeta[i * 3 + 2] = 2.4 + randDrop() * 2.8;
    } else {
      // Frothy backlit splash spray & rising fine mist around all 8 main-basin impact rings!
      const jetIdx = i % jets;
      const a = (jetIdx / jets) * Math.PI * 2;
      const burstAng = randDrop() * Math.PI * 2;
      const burstSpd = 0.14 + randDrop() * 0.42;
      dropOrigin[i * 3] = fx + Math.cos(a) * 1.62 + (randDrop() - 0.5) * 0.14;
      dropOrigin[i * 3 + 1] = COURTYARD_FOUNTAIN.waterSurfaceY + 0.02;
      dropOrigin[i * 3 + 2] = fz + Math.sin(a) * 1.62 + (randDrop() - 0.5) * 0.14;
      dropVel[i * 3] = Math.cos(burstAng) * burstSpd;
      dropVel[i * 3 + 1] = 0.85 + randDrop() * 0.90;
      dropVel[i * 3 + 2] = Math.sin(burstAng) * burstSpd;
      dropMeta[i * 3] = randDrop();
      dropMeta[i * 3 + 1] = 0.48 + randDrop() * 0.32;
      dropMeta[i * 3 + 2] = 3.2 + randDrop() * 4.4;
    }
  }

  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropOrigin, 3));
  dropGeo.setAttribute('aVel', new THREE.BufferAttribute(dropVel, 3));
  dropGeo.setAttribute('aMeta', new THREE.BufferAttribute(dropMeta, 3));
  disposables.push(dropGeo);

  const dropMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: { uTime: sharedTimeUniform },
    vertexShader: /* glsl */ `
      attribute vec3 aVel;
      attribute vec3 aMeta;
      uniform float uTime;
      varying float vLife;
      void main() {
        float phase = aMeta.x;
        float lifeDur = aMeta.y;
        float age01 = fract(uTime / lifeDur + phase);
        float t = age01 * lifeDur;
        vec3 p = position + aVel * t + vec3(0.0, -3.6 * t * t, 0.0);
        p.y = max(0.55, p.y);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((aMeta.z * 11.5) / max(0.85, -mv.z), 1.6, 11.0);
        vLife = age01;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLife;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        float soft = smoothstep(0.5, 0.06, d);
        float fade = smoothstep(0.0, 0.12, vLife) * smoothstep(1.0, 0.72, vLife);
        vec3 col = mix(vec3(0.92, 0.96, 0.98), vec3(1.0, 0.95, 0.82), 0.45);
        gl_FragColor = vec4(col, soft * fade * 0.74);
      }
    `,
  });
  disposables.push(dropMat);
  const dropPoints = new THREE.Points(dropGeo, dropMat);
  dropPoints.renderOrder = 3;
  dropPoints.frustumCulled = false;
  group.add(dropPoints);

  return {
    group,
    uniforms,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}

// ── 4. Exact-Spec Carved Limestone & Weathered Oak Bench Builder (`seatY = 0.480m`) ──────────
function pushCarvedGardenBenchParts(
  bench: CourtyardBenchSpec,
  trimParts: THREE.BufferGeometry[],
  oakParts: THREE.BufferGeometry[],
  ironParts: THREE.BufferGeometry[],
  brassParts: THREE.BufferGeometry[]
): void {
  const halfW = COURTYARD_BENCH_WIDTH_M * 0.5; // 1.08m
  const halfD = COURTYARD_BENCH_SEAT_DEPTH_M * 0.5; // 0.24m
  const seatTopY = COURTYARD_BENCH_SEAT_Y; // 0.480m EXACT!
  const plankThick = 0.056;
  const matRot = new THREE.Matrix4()
    .makeTranslation(bench.x, 0, bench.z)
    .multiply(new THREE.Matrix4().makeRotationY(bench.facingYawRad));

  const addTransformed = (target: THREE.BufferGeometry[], g: THREE.BufferGeometry) => {
    g.applyMatrix4(matRot);
    target.push(g);
  };

  // A. Pair of Sculpted Stepped Gothic Limestone End Standards (`localX = ±0.86m`, supporting the oak seat)
  for (const sx of [-1, 1] as const) {
    const lx = sx * (halfW - 0.22);
    // Broad stepped stone foot plinth
    const foot = applyMetricBoxUvs(new THREE.BoxGeometry(0.22, 0.10, halfD * 2 + 0.12), STONE_TILES_PER_METER);
    foot.translate(lx, 0.05, 0);
    addTransformed(trimParts, foot);
    // Carved vertical pedestal legs with recessed Gothic notch
    const leg = applyMetricBoxUvs(new THREE.BoxGeometry(0.15, seatTopY - plankThick - 0.10, halfD * 2 - 0.02), STONE_TILES_PER_METER);
    leg.translate(lx, 0.10 + (seatTopY - plankThick - 0.10) * 0.5, 0);
    addTransformed(trimParts, leg);
    // Moulded stone seat-bearing bolster
    const bolster = applyMetricBoxUvs(new THREE.BoxGeometry(0.20, 0.055, halfD * 2 + 0.06), STONE_TILES_PER_METER);
    bolster.translate(lx, seatTopY - plankThick - 0.025, 0);
    addTransformed(trimParts, bolster);

    // Heavy forged wrought-iron under-seat tie-bar bolted cleanly atop each stone bolster (`z = -0.22..+0.28`)
    const underStrap = new THREE.BoxGeometry(0.052, 0.024, halfD * 2 + 0.08);
    underStrap.translate(lx, seatTopY - plankThick - 0.008, 0.02);
    addTransformed(ironParts, underStrap);

    // Gently backward-raked forged wrought-iron backrest stanchion (`+0.16 rad` tilts top BACK toward `+Z`!)
    // Starts cleanly inside the under-seat tie-bar (`y = 0.42, z = +0.268`) and climbs flush behind both oak rails!
    const rake = 0.16;
    const stLen = 0.56;
    const stMidT = 0.25;
    const stanchion = new THREE.BoxGeometry(0.050, stLen, 0.036);
    stanchion.rotateX(rake);
    stanchion.translate(lx, 0.42 + stMidT * Math.cos(rake), halfD + 0.028 + stMidT * Math.sin(rake));
    addTransformed(ironParts, stanchion);

    // Graceful forged wrought-iron side armrests uniting front of stone bolster to the backrest stanchion
    const armFrontPost = new THREE.BoxGeometry(0.040, 0.25, 0.040);
    armFrontPost.translate(lx, seatTopY + 0.10, -halfD + 0.05);
    addTransformed(ironParts, armFrontPost);
    const armRail = new THREE.BoxGeometry(0.052, 0.034, halfD * 2 + 0.08);
    armRail.translate(lx, seatTopY + 0.22, 0.04);
    addTransformed(ironParts, armRail);
  }

  // Center forged wrought-iron backrest spine & diagonal brace tying seat cleanly to both backrest rails
  {
    const rake = 0.16;
    const centerStrap = new THREE.BoxGeometry(0.040, 0.50, 0.026);
    centerStrap.rotateX(rake);
    centerStrap.translate(0, 0.43 + 0.23 * Math.cos(rake), halfD + 0.032 + 0.23 * Math.sin(rake));
    addTransformed(ironParts, centerStrap);
    const centerFoot = new THREE.BoxGeometry(0.042, 0.024, 0.26);
    centerFoot.translate(0, seatTopY - plankThick - 0.006, 0.15);
    addTransformed(ironParts, centerFoot);
  }

  // B. Three Chamfered Weathered English Oak Seat Planks (`top surface STRICTLY Y = 0.480m!`)
  const slatZOffsets = [-0.162, 0.0, 0.162] as const;
  const slatDepth = 0.145;
  for (const sz of slatZOffsets) {
    const slat = applyMetricBoxUvs(
      new THREE.BoxGeometry(COURTYARD_BENCH_WIDTH_M, plankThick, slatDepth),
      0.46
    );
    slat.translate(0, seatTopY - plankThick * 0.5, sz);
    addTransformed(oakParts, slat);
    // Antique brass carriage bolt heads on both stone standards
    for (const sx of [-1, 1] as const) {
      const bolt = new THREE.SphereGeometry(0.011, 6, 5);
      bolt.scale(1, 0.45, 1);
      bolt.translate(sx * (halfW - 0.22), seatTopY + 0.002, sz);
      addTransformed(brassParts, bolt);
    }
  }

  // C. Two Gently Backward-Raked Weathered Oak Backrest Rails seated FLUSH against the `+0.16 rad` iron stanchions!
  //    Front face stays strictly at `localZ >= +0.24m` -> zero seated robe clipping!
  const rake = 0.16;
  for (const tRail of [0.25, 0.45] as const) {
    const by = 0.42 + tRail * Math.cos(rake);
    const bz = halfD + 0.028 + tRail * Math.sin(rake) - 0.032; // Seated directly on the front face of the iron stanchion
    const backRail = applyMetricBoxUvs(
      new THREE.BoxGeometry(COURTYARD_BENCH_WIDTH_M - 0.06, 0.135, 0.044),
      0.46
    );
    backRail.rotateX(rake);
    backRail.translate(0, by, bz);
    addTransformed(oakParts, backRail);
    // Matching antique brass carriage bolts securing each oak backrest rail to the 3 iron stanchions
    for (const bx of [-(halfW - 0.22), 0, halfW - 0.22] as const) {
      const bHead = new THREE.SphereGeometry(0.011, 6, 5);
      bHead.scale(1, 1, 0.45);
      bHead.translate(bx, by, bz - 0.023);
      addTransformed(brassParts, bHead);
    }
  }
}

/** Applies clean seamless cylindrical arc-length stone UVs onto a LatheGeometry bowl (zero radial stretching!). */
function applyLatheStoneUvs(geo: THREE.BufferGeometry, uvScale: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!pos || !uv) return geo;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const theta = Math.atan2(z, x);
    // Circumferential distance scaled cleanly in meters; V follows height + radial flare
    uv.setXY(i, (theta / (Math.PI * 2)) * Math.max(0.8, Math.PI * 2 * r) * uvScale, (y + r * 0.75) * uvScale);
  }
  uv.needsUpdate = true;
  return geo;
}

/** Builds a single continuous smoothly-flared gnarled oak trunk with vertical bark UVs (zero collar seam!). */
function createFlaredOakTrunkGeometry(
  baseX: number,
  baseZ: number,
  trunkTopY: number,
  rBase: number,
  leanX: number,
  leanZ: number,
  lowPoly: boolean
): THREE.BufferGeometry {
  const rings = lowPoly ? 6 : 11;
  const radialSegs = lowPoly ? 7 : 11;
  const vertCount = (rings + 1) * (radialSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  let vi = 0;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const y = t * trunkTopY;
    // Gentle organic S-curve lean + smooth exponential root buttress flare at ground level (`t = 0`)
    const cx = baseX + Math.sin(t * Math.PI * 0.85) * leanX;
    const cz = baseZ + Math.sin(t * Math.PI * 0.75) * leanZ;
    const rootFlare = Math.pow(1 - t, 3.6) * rBase * 0.58;
    const baseR = rBase * (0.94 - t * 0.24) + rootFlare;
    const circ = Math.PI * 2 * baseR;

    for (let j = 0; j <= radialSegs; j++) {
      const vFrac = j / radialSegs;
      const theta = vFrac * Math.PI * 2;
      // Organic fluted oak root ribs fading cleanly upward into the round trunk
      const rootFlute = 1.0 + Math.pow(1 - t, 2.8) * 0.16 * Math.cos(theta * 5.0 + baseX);
      const r = baseR * rootFlute;
      positions[vi * 3] = cx + Math.cos(theta) * r;
      positions[vi * 3 + 1] = y;
      positions[vi * 3 + 2] = cz + Math.sin(theta) * r;
      // Strictly vertical bark furrows (`u = around`, `v = upward height`)
      uvs[vi * 2] = vFrac * circ * 0.45;
      uvs[vi * 2 + 1] = y * 0.45;
      vi++;
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward CCW winding for Y-up ring sweep (`theta` increases CW looking from +Y -> (d-a) x (b-a) points OUT!)
      indices.push(a, d, b, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ── 5. Sculpted Courtyard Trees (Flared Vertical-Bark Trunks + Backlit Leaf Cluster Cards!) ───
function pushSculptedTree(
  tree: CourtyardTreeSpec,
  barkParts: THREE.BufferGeometry[],
  oakCardMatrices: THREE.Matrix4[],
  cypressCardMatrices: THREE.Matrix4[],
  lowPoly: boolean
): void {
  const rand = seededRand(tree.seed * 131 + 17);
  const dummy = new THREE.Object3D();

  if (tree.kind === 'oak') {
    const h = tree.heightM;
    const rBase = 0.42;
    const trunkTopY = h * 0.44;
    const leanX = (rand() - 0.5) * 0.34;
    const leanZ = (rand() - 0.5) * 0.34;

    // Single seamless flared oak trunk with vertical bark furrows (zero sharp root collar!)
    barkParts.push(createFlaredOakTrunkGeometry(tree.x, tree.z, trunkTopY, rBase, leanX, leanZ, lowPoly));

    const forkX = tree.x + Math.sin(0.85 * Math.PI) * leanX;
    const forkZ = tree.z + Math.sin(0.75 * Math.PI) * leanZ;
    const branchCount = lowPoly ? 4 : 6;
    const crownTips: THREE.Vector3[] = [new THREE.Vector3(forkX, h * 0.86, forkZ)];
    for (let bi = 0; bi < branchCount; bi++) {
      const a = (bi / branchCount) * Math.PI * 2 + (rand() - 0.5) * 0.42;
      const spread = tree.crownRadiusM * (0.62 + rand() * 0.30);
      const tipY = h * (0.64 + rand() * 0.24);
      const startFrac = 0.72 + rand() * 0.26;
      const startPt = new THREE.Vector3(
        tree.x + Math.sin(startFrac * Math.PI * 0.85) * leanX,
        trunkTopY * startFrac,
        tree.z + Math.sin(startFrac * Math.PI * 0.75) * leanZ
      );
      const midPt = new THREE.Vector3(
        forkX + Math.cos(a) * spread * 0.55,
        (startPt.y + tipY) * 0.54,
        forkZ + Math.sin(a) * spread * 0.55
      );
      const tipPt = new THREE.Vector3(
        forkX + Math.cos(a) * spread,
        tipY,
        forkZ + Math.sin(a) * spread
      );
      const bCurve = new THREE.CatmullRomCurve3([startPt, midPt, tipPt]);
      barkParts.push(
        createTaperedTubeGeometry(bCurve, lowPoly ? 4 : 8, 0.19, 0.08, lowPoly ? 5 : 7, true, 0.52)
      );
      crownTips.push(midPt.clone().add(new THREE.Vector3(0, 0.65, 0)), tipPt);
    }

    // Populate overlapping crossed botanical leaf cluster cards around every bough tip!
    const cardsPerCluster = lowPoly ? 5 : 9;
    for (const tip of crownTips) {
      for (let ci = 0; ci < cardsPerCluster; ci++) {
        const ox = (rand() - 0.5) * 2.25;
        const oy = (rand() - 0.35) * 1.65;
        const oz = (rand() - 0.5) * 2.25;
        const sc = 1.68 + rand() * 1.15;
        dummy.position.set(tip.x + ox, tip.y + oy, tip.z + oz);
        dummy.rotation.set(
          (rand() - 0.5) * 0.85,
          rand() * Math.PI * 2,
          (rand() - 0.5) * 0.75
        );
        dummy.scale.set(sc, sc * (0.85 + rand() * 0.28), sc);
        dummy.updateMatrix();
        oakCardMatrices.push(dummy.matrix.clone());
      }
    }
  } else {
    // Slender tapering Tuscan Cypress (`heightM ~ 8m`, layered emerald needle fronds!)
    const h = tree.heightM;
    const trunk = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(0.08, 0.24, h * 0.82, 6),
      0.5
    );
    trunk.translate(tree.x, h * 0.41, tree.z);
    barkParts.push(trunk);

    const layers = lowPoly ? 9 : 16;
    for (let li = 0; li < layers; li++) {
      const frac = li / (layers - 1);
      const ly = 1.05 + frac * (h - 1.35);
      // Classic flame-cypress silhouette: fullest around 35% height, tapering to crisp spire point
      const env = Math.sin(Math.pow(frac, 0.72) * Math.PI) * tree.crownRadiusM;
      const fronds = lowPoly ? 2 : 3;
      for (let fi = 0; fi < fronds; fi++) {
        const a = (fi / fronds) * Math.PI + li * 0.7 + rand() * 0.3;
        dummy.position.set(
          tree.x + (rand() - 0.5) * env * 0.38,
          ly,
          tree.z + (rand() - 0.5) * env * 0.38
        );
        dummy.rotation.set((rand() - 0.5) * 0.18, a, (rand() - 0.5) * 0.18);
        const w = Math.max(0.45, env * 1.65);
        dummy.scale.set(w, 1.45 + rand() * 0.55, w);
        dummy.updateMatrix();
        cypressCardMatrices.push(dummy.matrix.clone());
      }
    }
  }
}

/**
 * Helper: creates a crossed two-plane botanical tuft geometry (`X` shape) so instanced flower,
 * grass, and foliage cards look full and lush from all 360° camera angles!
 */
function createCrossedCardGeometry(width = 1, height = 1, anchorBottom = true): THREE.BufferGeometry {
  const yOff = anchorBottom ? height * 0.5 : 0;
  const p1 = new THREE.PlaneGeometry(width, height);
  p1.translate(0, yOff, 0);
  const p2 = new THREE.PlaneGeometry(width, height);
  p2.rotateY(Math.PI * 0.5);
  p2.translate(0, yOff, 0);
  const merged = mergeStaticGeometries([p1, p2]);
  p1.dispose();
  p2.dispose();
  return merged;
}

/**
 * High-realism 3D English meadow lawn clump (ZERO crossed alpha-card X-stars!):
 * Scatters slender 5–9 mm, 3-segment gracefully arching grass blades with layered fine-turf,
 * tall meadow fescue, subtle golden-straw dry thatch, velvety upward-blended normals, and
 * occasional miniature wild white lawn daisies — all merged into ONE single instanced geometry!
 */
function createSculpted3DGrassClumpGeometry(
  bladeCount = 42,
  patchRadiusM = 0.29,
  includeDaisies = true
): THREE.BufferGeometry {
  const rand = seededRand(8419);
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const goldenAngle = 2.39996323;
  let vBase = 0;

  for (let i = 0; i < bladeCount; i++) {
    // Organic cluster distribution (denser core tapering softly into overlapping neighbor clumps)
    const r = Math.sqrt((i + 0.35) / bladeCount) * patchRadiusM;
    const theta = i * goldenAngle + (rand() - 0.5) * 0.58;
    const bx = Math.cos(theta) * r;
    const bz = Math.sin(theta) * r;

    const leanYaw = rand() * Math.PI * 2;
    const lx = Math.cos(leanYaw);
    const lz = Math.sin(leanYaw);
    const px = -lz;
    const pz = lx;
    // Slight natural lateral S-twist so adjacent blades never look mechanically flat
    const twistDir = (rand() - 0.5) * 0.016;

    const kindRoll = rand();
    const isDryThatch = kindRoll > 0.90;
    const isTallFescue = !isDryThatch && kindRoll > 0.62;

    // Slender botanical widths (5.0–9.2 mm base tapering to needle tip!)
    const h = isDryThatch
      ? 0.045 + rand() * 0.055
      : isTallFescue
        ? 0.095 + rand() * 0.068
        : 0.048 + rand() * 0.052;
    const halfW = isTallFescue
      ? 0.0029 + rand() * 0.0017
      : 0.0024 + rand() * 0.0016;
    const arch = h * (0.28 + rand() * 0.42);

    // 3-segment smooth parabolic droop (t = 0.0, 0.36, 0.72, 1.0 -> 7 verts, 5 tris)
    const y1 = h * 0.38;
    const y2 = h * 0.74;
    const y3 = h * (0.94 - Math.min(0.14, (arch / Math.max(0.04, h)) * 0.16));
    const o1 = arch * 0.16;
    const o2 = arch * 0.54;
    const o3 = arch;
    const w1 = halfW * 0.78;
    const w2 = halfW * 0.44;

    // 7 vertices: (0,1)=base, (2,3)=seg1, (4,5)=seg2, 6=sharp tip
    positions.push(
      bx - px * halfW, 0.0, bz - pz * halfW,
      bx + px * halfW, 0.0, bz + pz * halfW,
      bx + lx * o1 - px * w1 + px * twistDir * 0.35, y1, bz + lz * o1 - pz * w1 + pz * twistDir * 0.35,
      bx + lx * o1 + px * w1 + px * twistDir * 0.35, y1, bz + lz * o1 + pz * w1 + pz * twistDir * 0.35,
      bx + lx * o2 - px * w2 + px * twistDir * 0.8, y2, bz + lz * o2 - pz * w2 + pz * twistDir * 0.8,
      bx + lx * o2 + px * w2 + px * twistDir * 0.8, y2, bz + lz * o2 + pz * w2 + pz * twistDir * 0.8,
      bx + lx * o3 + px * twistDir, y3, bz + lz * o3 + pz * twistDir
    );

    // Velvety upward-blended normals eliminate harsh dark double-sided shadow facets up close!
    const pushNorm = (tilt: number) => {
      const nx = lx * tilt;
      const ny = 0.92;
      const nz = lz * tilt;
      const inv = 1 / Math.hypot(nx, ny, nz);
      normals.push(nx * inv, ny * inv, nz * inv);
    };
    pushNorm(0.10);
    pushNorm(0.10);
    pushNorm(0.22);
    pushNorm(0.22);
    pushNorm(0.36);
    pushNorm(0.36);
    pushNorm(0.46);

    uvs.push(0, 0, 1, 0, 0, 0.38, 1, 0.38, 0, 0.74, 1, 0.74, 0.5, 1.0);

    // Authentic Cotswold meadow palette: shaded mossy root -> rich olive-emerald mid -> sunlit tip + dry thatch
    const tone = (rand() - 0.5) * 0.055;
    let r0: number, g0: number, b0: number;
    let r1: number, g1: number, b1: number;
    let r2: number, g2: number, b2: number;
    let r3: number, g3: number, b3: number;
    if (isDryThatch) {
      r0 = 0.14 + tone * 0.4; g0 = 0.12 + tone * 0.3; b0 = 0.045;
      r1 = 0.28 + tone * 0.6; g1 = 0.23 + tone * 0.5; b1 = 0.075;
      r2 = 0.42 + tone * 0.8; g2 = 0.34 + tone * 0.6; b2 = 0.105;
      r3 = 0.50 + tone * 0.8; g3 = 0.41 + tone * 0.6; b3 = 0.13;
    } else {
      const lush = isTallFescue ? 0.025 : 0.0;
      r0 = Math.max(0.03, 0.068 + tone * 0.35);
      g0 = Math.max(0.06, 0.138 + tone * 0.55);
      b0 = Math.max(0.015, 0.036 + tone * 0.2);

      r1 = Math.max(0.05, 0.125 + tone * 0.75 + lush * 0.4);
      g1 = Math.max(0.10, 0.255 + tone * 0.95 + lush);
      b1 = Math.max(0.025, 0.058 + tone * 0.35);

      r2 = Math.max(0.08, 0.215 + tone * 1.05 + lush * 0.8);
      g2 = Math.max(0.16, 0.365 + tone * 1.1 + lush);
      b2 = Math.max(0.035, 0.076 + tone * 0.4);

      r3 = Math.min(0.62, 0.31 + tone * 1.3 + lush);
      g3 = Math.min(0.70, 0.455 + tone * 1.15 + lush);
      b3 = Math.max(0.04, 0.095 + tone * 0.45);
    }

    colors.push(
      r0, g0, b0,
      r0, g0, b0,
      r1, g1, b1,
      r1, g1, b1,
      r2, g2, b2,
      r2, g2, b2,
      r3, g3, b3
    );

    indices.push(
      vBase, vBase + 1, vBase + 3,
      vBase, vBase + 3, vBase + 2,
      vBase + 2, vBase + 3, vBase + 5,
      vBase + 2, vBase + 5, vBase + 4,
      vBase + 4, vBase + 5, vBase + 6
    );
    vBase += 7;
  }

  // Tuck 1 subtle miniature English lawn daisy (cream-white 5-petal star + golden disc) into the clump for close-up magic!
  if (includeDaisies) {
    const dx = (rand() - 0.5) * patchRadiusM * 0.72;
    const dz = (rand() - 0.5) * patchRadiusM * 0.72;
    const dy = 0.068 + rand() * 0.032;
    const petalR = 0.0082;
    const centerIdx = vBase;
    // Golden daisy center
    positions.push(dx, dy + 0.0018, dz);
    normals.push(0, 1, 0);
    uvs.push(0.5, 0.9);
    colors.push(0.78, 0.60, 0.08);
    vBase += 1;

    const petals = 6;
    for (let p = 0; p < petals; p++) {
      const a0 = (p / petals) * Math.PI * 2;
      const a1 = ((p + 0.45) / petals) * Math.PI * 2;
      const a2 = ((p + 0.90) / petals) * Math.PI * 2;
      const pIdx = vBase;
      positions.push(
        dx + Math.cos(a0) * petalR * 0.35, dy, dz + Math.sin(a0) * petalR * 0.35,
        dx + Math.cos(a1) * petalR, dy + 0.001, dz + Math.sin(a1) * petalR,
        dx + Math.cos(a2) * petalR * 0.35, dy, dz + Math.sin(a2) * petalR * 0.35
      );
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
      uvs.push(0.5, 0.95, 0.5, 1.0, 0.5, 0.95);
      // Warm cream-white daisy petals
      colors.push(0.86, 0.84, 0.76, 0.95, 0.93, 0.88, 0.86, 0.84, 0.76);
      indices.push(centerIdx, pIdx, pIdx + 1, centerIdx, pIdx + 1, pIdx + 2);
      vBase += 3;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}

/**
 * Builds a single continuous hollow octagonal stone ring (ZERO overlapping mitered box corners,
 * ZERO Z-fighting!) aligned with `CylinderGeometry(..., 8)` rotated by `Math.PI / 8`.
 */
function createHollowOctagonalRingGeometry(
  outerRadius: number,
  innerRadius: number,
  height: number,
  tilesPerMeter: number
): THREE.BufferGeometry {
  const outerShape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * outerRadius;
    const y = Math.sin(a) * outerRadius;
    if (i === 0) outerShape.moveTo(x, y);
    else outerShape.lineTo(x, y);
  }
  outerShape.closePath();

  const innerHole = new THREE.Path();
  for (let i = 0; i < 8; i++) {
    const a = ((7 - i) / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * innerRadius;
    const y = Math.sin(a) * innerRadius;
    if (i === 0) innerHole.moveTo(x, y);
    else innerHole.lineTo(x, y);
  }
  innerHole.closePath();
  outerShape.holes.push(innerHole);

  const raw = new THREE.ExtrudeGeometry(outerShape, {
    depth: height,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 1,
  });
  // ExtrudeGeometry builds in XY extruding along +Z; rotate -PI/2 around X so ring stands upright along +Y (`y = 0..height`)
  raw.rotateX(-Math.PI * 0.5);
  const g = raw.index ? raw.toNonIndexed() : raw;
  if (g !== raw) raw.dispose();
  g.computeVertexNormals();
  const pos = g.getAttribute('position');
  const norm = g.getAttribute('normal');
  const uvArr = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));
    if (ny >= nx && ny >= nz) {
      uvArr[i * 2] = vx * tilesPerMeter;
      uvArr[i * 2 + 1] = vz * tilesPerMeter;
    } else if (nx >= nz) {
      uvArr[i * 2] = vz * tilesPerMeter;
      uvArr[i * 2 + 1] = vy * tilesPerMeter;
    } else {
      uvArr[i * 2] = vx * tilesPerMeter;
      uvArr[i * 2 + 1] = vy * tilesPerMeter;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return g;
}

/**
 * Builds the complete Walled Botanical Courtyard, Stone Fountain, 6 Exact-Spec Benches,
 * Instanced Swaying Gardens, Sculpted Trees, Rolling Hills, and Late-Afternoon Sky Dome.
 */
export function createGreatHallCourtyardStageAssembly(
  sharedMats: CourtyardSharedMaterials,
  opts: {
    lowPoly: boolean;
    isMobile: boolean;
    maxAnisotropy: number;
    proceduralTexSize?: number;
    flagstoneTexSize?: number;
  }
): GreatHallCourtyardStageAssembly {
  const { lowPoly, isMobile, maxAnisotropy } = opts;
  const procTexSize = opts.proceduralTexSize ?? (lowPoly ? 256 : isMobile ? 256 : 512);
  const flagTexSize = opts.flagstoneTexSize ?? (lowPoly ? 256 : isMobile ? 512 : 1024);
  const rootGroup = new THREE.Group();
  rootGroup.name = 'GreatHallCourtyardAndGardens';
  const disposables: Array<{ dispose: () => void }> = [];
  const trackedTextures = new Set<THREE.Texture>();

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture | null>(t: T): T => {
    if (t) trackedTextures.add(t);
    return t;
  };

  // ── A. Late-Afternoon Golden-Hour Sky Dome + 3-Layer Cotswold Countryside Vista ─────────────
  const skyDome = createLateAfternoonSkyDome();
  disposables.push(skyDome.mesh.geometry, skyDome.mesh.material as THREE.Material);

  // Four concentric custom-GLSL English Cotswold rolling hill & distant Downs mountain ridges with
  // sculpted combes/spurs, sunlit patchwork fields (emerald pasture, golden barley, dark oak copses),
  // dark hedgerow field boundaries, limestone escarpment highlights, scalloped oak treeline crests,
  // and layered cool blue-sage to warm horizon atmospheric perspective.
  const hillRidges = [
    {
      radius: 178,
      baseH: 10.6,
      amp: 6.2,
      seed: 17,
      litCol: new THREE.Color(0x557539), // sunlit Cotswold meadow emerald
      goldCol: new THREE.Color(0x8a8948), // warm late-summer barley/hay fields
      shadeCol: new THREE.Color(0x233b28), // cool shadowed combe valley
      treeCol: new THREE.Color(0x1f3420), // dark English oak hedgerow & woodland copse
      hazeCol: new THREE.Color(0x98ae9d), // crisp valley air
      hazeAmt: 0.16,
      freq: 26.0,
      patchScale: 12.0,
      ridgeSharp: 0.25,
    },
    {
      radius: 222,
      baseH: 16.4,
      amp: 8.8,
      seed: 43,
      litCol: new THREE.Color(0x516e54), // mid-distance Cotswold ridge greens
      goldCol: new THREE.Color(0x7c8058), // softened distant grain patchwork
      shadeCol: new THREE.Color(0x2d474b), // shadowed upland folds
      treeCol: new THREE.Color(0x29413b), // wooded hill crests
      hazeCol: new THREE.Color(0x9fb4ba), // cool misty blue-sage aerial depth
      hazeAmt: 0.36,
      freq: 30.0,
      patchScale: 10.5,
      ridgeSharp: 0.42,
    },
    {
      radius: 270,
      baseH: 23.6,
      amp: 12.4,
      seed: 79,
      litCol: new THREE.Color(0x637a84), // sculpted blue-green Malvern/Cotswold escarpment
      goldCol: new THREE.Color(0x7a8880), // faint sun-warmed upland clearings
      shadeCol: new THREE.Color(0x41586c), // deep cool ridge shadow
      treeCol: new THREE.Color(0x445966), // distant forest belt
      hazeCol: new THREE.Color(0xb2c1c8), // luminous valley haze
      hazeAmt: 0.54,
      freq: 22.0,
      patchScale: 8.0,
      ridgeSharp: 0.62,
    },
    {
      radius: 326,
      baseH: 31.2,
      amp: 15.6,
      seed: 131,
      litCol: new THREE.Color(0x7e90a0), // far blue-slate English horizon mountain silhouette
      goldCol: new THREE.Color(0x929da4), // sunlit upper crest sheen
      shadeCol: new THREE.Color(0x5d7088), // shadowed distant peaks
      treeCol: new THREE.Color(0x687a8d), // soft distant ridge crown
      hazeCol: new THREE.Color(0xcbd2d0), // dreamy horizon atmosphere
      hazeAmt: 0.70,
      freq: 16.0,
      patchScale: 6.0,
      ridgeSharp: 0.78,
    },
  ] as const;

  for (const ridge of hillRidges) {
    const segs = lowPoly ? 72 : 160;
    const hillGeo = trackGeo(new THREE.CylinderGeometry(ridge.radius, ridge.radius, 46, segs, 8, true));
    const pos = hillGeo.attributes.position;
    const elevAttr = new Float32Array(pos.count);
    const slopeAttr = new Float32Array(pos.count);
    const combeAttr = new Float32Array(pos.count);

    const ridgeCrestAt = (a: number): number => {
      // Sculpted broad mountain/hill swells + secondary spurs & saddle combes
      const broad =
        Math.sin(a * 2.0 + ridge.seed) * 0.40 +
        Math.cos(a * 3.0 - ridge.seed * 0.55) * 0.24 +
        Math.sin(a * 5.0 - ridge.seed * 0.7) * 0.22;
      const spurs =
        Math.cos(a * 9.0 + ridge.seed * 1.4) * 0.13 +
        Math.sin(a * 14.0 + ridge.seed * 2.1) * 0.08 +
        Math.cos(a * 21.0 - ridge.seed * 0.9) * 0.04;
      // Subtle ridged-peak sharpening on far mountain layers while staying naturalistic
      const ridged = (1.0 - Math.abs(Math.sin(a * 3.5 + ridge.seed * 0.37))) * ridge.ridgeSharp * 0.36;
      return ridge.baseH + (broad + spurs + ridged) * ridge.amp;
    };

    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getZ(i), pos.getX(i));
      const v01 = (pos.getY(i) + 23) / 46; // 0 at bottom -> 1 at top crest
      const crestH = ridgeCrestAt(a);
      const crestPrev = ridgeCrestAt(a - 0.025);
      const crestNext = ridgeCrestAt(a + 0.025);
      const slope = (crestNext - crestPrev) / 0.05;
      // Positive curvature = hollow combe/valley; negative = protruding ridge spur
      const curvature = (crestPrev + crestNext - 2.0 * crestH) / (0.025 * 0.025);
      const yBottom = -16;
      // Subtle radial relief along spurs & combes so silhouette slopes catch 3D sunlight cleanly
      const spurPull = Math.max(-4.0, Math.min(4.0, -curvature * 0.012)) * Math.sin(v01 * Math.PI);
      const radScale = (ridge.radius + spurPull) / ridge.radius;
      pos.setX(i, pos.getX(i) * radScale);
      pos.setZ(i, pos.getZ(i) * radScale);
      pos.setY(i, yBottom + v01 * (crestH + 2.0 - yBottom));
      elevAttr[i] = v01;
      slopeAttr[i] = slope;
      combeAttr[i] = Math.max(-1.0, Math.min(1.0, curvature * 0.008));
    }
    pos.needsUpdate = true;
    hillGeo.setAttribute('aElev01', new THREE.BufferAttribute(elevAttr, 1));
    hillGeo.setAttribute('aSlope', new THREE.BufferAttribute(slopeAttr, 1));
    hillGeo.setAttribute('aCombe', new THREE.BufferAttribute(combeAttr, 1));
    hillGeo.computeVertexNormals();

    const hillMat = trackMat(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: true,
        transparent: false,
        uniforms: {
          uSunDir: { value: LATE_AFTERNOON_SUN_DIR.clone() },
          uLitCol: { value: ridge.litCol },
          uGoldCol: { value: ridge.goldCol },
          uShadeCol: { value: ridge.shadeCol },
          uTreeCol: { value: ridge.treeCol },
          uHazeCol: { value: ridge.hazeCol },
          uHazeAmt: { value: ridge.hazeAmt },
          uTreeFreq: { value: ridge.freq },
          uPatchScale: { value: ridge.patchScale },
          uSeed: { value: ridge.seed },
        },
        vertexShader: /* glsl */ `
          attribute float aElev01;
          attribute float aSlope;
          attribute float aCombe;
          varying vec3 vWorldPos;
          varying float vElev01;
          varying float vSlope;
          varying float vCombe;
          varying float vAzimuth;
          void main() {
            vElev01 = aElev01;
            vSlope = aSlope;
            vCombe = aCombe;
            vAzimuth = atan(position.z, position.x);
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uSunDir;
          uniform vec3 uLitCol;
          uniform vec3 uGoldCol;
          uniform vec3 uShadeCol;
          uniform vec3 uTreeCol;
          uniform vec3 uHazeCol;
          uniform float uHazeAmt;
          uniform float uTreeFreq;
          uniform float uPatchScale;
          uniform float uSeed;
          varying vec3 vWorldPos;
          varying float vElev01;
          varying float vSlope;
          varying float vCombe;
          varying float vAzimuth;

          float hash11(float p) {
            p = fract(p * 0.1031);
            p *= p + 33.33;
            p *= p + p;
            return fract(p);
          }
          float noise1(float x) {
            float i = floor(x);
            float f = fract(x);
            float u = f * f * (3.0 - 2.0 * f);
            return mix(hash11(i), hash11(i + 1.0), u);
          }
          float hash21(vec2 p) {
            p = fract(p * vec2(127.1, 311.7));
            p += dot(p, p + 34.5);
            return fract(p.x * p.y);
          }
          vec2 hash22(vec2 p) {
            float n = sin(dot(p, vec2(127.1, 311.7)));
            return fract(vec2(262144.0, 32768.0) * n);
          }
          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
              mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          float fbm3(vec2 p) {
            return vnoise(p) * 0.56 + vnoise(p * 2.07 + 7.3) * 0.29 + vnoise(p * 4.19 - 3.1) * 0.15;
          }

          void main() {
            // Scalloped English oak & beech woodland silhouettes crowning the ridge
            float t1 = noise1(vAzimuth * uTreeFreq + uSeed * 1.7);
            float t2 = noise1(vAzimuth * uTreeFreq * 2.35 + uSeed * 3.1);
            float t3 = noise1(vAzimuth * uTreeFreq * 5.2 - uSeed);
            float treeCrown = 0.885 + (t1 * 0.52 + t2 * 0.32 + t3 * 0.16) * 0.105;
            if (vElev01 > treeCrown) discard;

            // Multi-scale ridge normal with fine spur/combe micro-relief for dramatic late-afternoon light & shadow
            vec2 reliefUv = vec2(vAzimuth * uPatchScale * 1.4 + uSeed, vElev01 * 7.5);
            float microSlope = (fbm3(reliefUv + vec2(0.18, 0.0)) - fbm3(reliefUv - vec2(0.18, 0.0))) * 1.4;
            vec3 radDir = normalize(vec3(-cos(vAzimuth), 0.44, -sin(vAzimuth)));
            vec3 tangDir = normalize(vec3(-sin(vAzimuth), 0.0, cos(vAzimuth)));
            vec3 N = normalize(
              radDir +
              tangDir * clamp(vSlope * 0.065 + microSlope, -0.68, 0.68) +
              vec3(0.0, 0.52 - vCombe * 0.12, 0.0)
            );
            vec3 L = normalize(uSunDir);
            float ndl = dot(N, L);
            float sunLit = smoothstep(-0.24, 0.78, ndl);
            // Combe hollows catch cooler valley shadow; upper spurs catch crisp warm sunlight
            float combeShade = clamp(vCombe * 0.42 + (1.0 - vElev01) * 0.22, -0.25, 0.48);
            sunLit = clamp(sunLit - combeShade * 0.35, 0.0, 1.0);

            // Domain-warped Cotswold patchwork field parcels (Voronoi cells with dark hawthorn hedgerow seams)
            vec2 fieldUv = vec2(vAzimuth * uPatchScale + uSeed * 0.73, vElev01 * 4.8);
            vec2 warp = vec2(fbm3(fieldUv * 0.8 + 1.3), fbm3(fieldUv * 0.8 + 6.7)) - 0.5;
            vec2 cellP = fieldUv + warp * 0.48;
            vec2 cellI = floor(cellP);
            vec2 cellF = fract(cellP);
            float d1 = 8.0;
            float d2 = 8.0;
            float parcelId = 0.0;
            for (int oy = -1; oy <= 1; oy++) {
              for (int ox = -1; ox <= 1; ox++) {
                vec2 g = vec2(float(ox), float(oy));
                vec2 o = hash22(cellI + g) * 0.72 + 0.14;
                vec2 r = g + o - cellF;
                float d = dot(r, r);
                if (d < d1) {
                  d2 = d1;
                  d1 = d;
                  parcelId = hash21(cellI + g + uSeed);
                } else if (d < d2) {
                  d2 = d;
                }
              }
            }
            float hedgeDist = sqrt(d2) - sqrt(d1);
            float hedgeLine = 1.0 - smoothstep(0.025, 0.165, hedgeDist);

            // Assign each hillside parcel to lush meadow, warm sunlit barley/wheat, or wooded copse
            float detailTex = fbm3(fieldUv * 3.4 + 2.1);
            vec3 parcelBase = mix(uLitCol, uGoldCol, smoothstep(0.56, 0.84, parcelId));
            // Woodland copses cluster naturally in steeper combes & lower/mid slopes
            float woodlandMask = smoothstep(0.68, 0.82, fbm3(fieldUv * 0.65 + vec2(3.7, -1.9)) + vCombe * 0.16);
            parcelBase = mix(parcelBase, uTreeCol * 1.12, woodlandMask * 0.68);
            // Subtle sunlit chalk/limestone outcrop hints on high steep ridges
            float cragHint = smoothstep(0.62, 0.88, vElev01) * smoothstep(0.32, 0.68, abs(vSlope * 0.05)) * smoothstep(0.58, 0.82, detailTex);
            parcelBase = mix(parcelBase, uGoldCol * 1.16 + vec3(0.05, 0.045, 0.035), cragHint * 0.28);

            // Apply directional light vs. cool atmospheric shadow
            vec3 slopeCol = mix(uShadeCol, parcelBase, clamp(sunLit * 0.82 + detailTex * 0.18, 0.0, 1.0));
            slopeCol += vec3(0.055, 0.052, 0.016) * sunLit * smoothstep(0.46, 0.88, vElev01) * (0.4 + 0.6 * detailTex);
            // Soft organic hedgerow bands separating field parcels (subtle & never harsh black lines)
            float lowerSkirtBlend = smoothstep(0.04, 0.26, vElev01);
            slopeCol = mix(slopeCol, uTreeCol * 0.94, hedgeLine * lowerSkirtBlend * (0.22 * (1.0 - uHazeAmt * 0.55)));
            // Smoothly soften lower skirt into warm valley meadow tone so horizon meets pasture seamlessly
            slopeCol = mix(uLitCol * 0.90, slopeCol, lowerSkirtBlend);

            // Sculpted oak treeline band hugging the top crest
            float isTreeline = smoothstep(treeCrown - 0.095, treeCrown - 0.015, vElev01);
            vec3 crownLit = mix(uTreeCol * 0.88, uTreeCol + vec3(0.05, 0.065, 0.02), sunLit * 0.68);
            vec3 col = mix(slopeCol, crownLit, isTreeline * 0.78);

            // Layered misty valley depth (stronger in low valleys to separate ridge silhouettes cleanly!)
            vec3 viewDir = normalize(vWorldPos - cameraPosition);
            float sunGlow = pow(max(dot(viewDir, L), 0.0), 4.5);
            float valleyMist = smoothstep(0.76, 0.22, vElev01) * 0.36;
            vec3 hazeTint = mix(uHazeCol, vec3(0.80, 0.64, 0.42), sunGlow * 0.38);
            col = mix(col, hazeTint, clamp(uHazeAmt + valleyMist + sunGlow * 0.12, 0.0, 0.86));

            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      })
    );
    const hillMesh = new THREE.Mesh(hillGeo, hillMat);
    hillMesh.position.set(4, 0, 62);
    rootGroup.add(hillMesh);
  }

  // ── B. Ground Surfaces: Meadow Turf, Weathered Cotswold Flagstones, Crisp Pea Gravel & Rolling Countryside ─
  // NOTE: Vertex UVs are scaled directly in world meters (`pushGroundSlab` / `pushBox`), so all
  // procedural ground maps keep `repeat = (1, 1)` to preserve razor-sharp grass blades, pebbles & mortar joints!
  const lawnTex = trackTex(createEnglishMeadowLawnTexture(procTexSize, maxAnisotropy));
  const gravelTextures = createCotswoldGravelTextures(procTexSize, maxAnisotropy);
  if (gravelTextures) {
    trackTex(gravelTextures.map);
    trackTex(gravelTextures.bumpMap);
    trackTex(gravelTextures.roughnessMap);
  }
  const soilTex = trackTex(createGardenSoilTexture(procTexSize, maxAnisotropy));
  const boxwoodHedgeTex = trackTex(createBoxwoodHedgeTexture(Math.min(256, procTexSize), maxAnisotropy));
  const flagstoneTextures = createCourtyardFlagstoneTextures(flagTexSize, maxAnisotropy);
  if (flagstoneTextures) {
    trackTex(flagstoneTextures.map);
    trackTex(flagstoneTextures.bumpMap);
    trackTex(flagstoneTextures.roughnessMap);
  }
  const barkTex = trackTex(createAgedOakBarkTexture(lowPoly || isMobile ? 128 : 256, maxAnisotropy));

  const dummyLawnContactTex = trackTex(
    new THREE.DataTexture(new Uint8Array([0, 127, 127, 0]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType)
  );
  if (dummyLawnContactTex) {
    dummyLawnContactTex.colorSpace = THREE.NoColorSpace;
    dummyLawnContactTex.flipY = false;
    dummyLawnContactTex.needsUpdate = true;
  }
  // 1x1 neutral flat normal & neutral ORM (AO=1, rough=0.90, metal=0) pre-bound on channel 0
  // so `applyAbbeyLawnGroundTextures()` never flips USE_NORMALMAP/USE_AOMAP/USE_ROUGHNESSMAP mid-frame!
  const neutralFlatNormalTex = trackTex(
    new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType)
  );
  if (neutralFlatNormalTex) {
    neutralFlatNormalTex.colorSpace = THREE.NoColorSpace;
    neutralFlatNormalTex.channel = 0;
    neutralFlatNormalTex.needsUpdate = true;
  }
  const neutralOrmTex = trackTex(
    new THREE.DataTexture(new Uint8Array([255, 230, 0, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType)
  );
  if (neutralOrmTex) {
    neutralOrmTex.colorSpace = THREE.NoColorSpace;
    neutralOrmTex.channel = 0;
    neutralOrmTex.needsUpdate = true;
  }
  const meadowContactUniforms = {
    uLawnContactField: { value: dummyLawnContactTex as THREE.DataTexture | null },
    uLawnContactRect: { value: new THREE.Vector4(0, 0, 1, 1) },
    uLawnContactEnabled: { value: 0.0 },
  };
  const meadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: lawnTex ? 0xffffff : 0x455c35,
      map: lawnTex,
      normalMap: !lowPoly ? neutralFlatNormalTex : null,
      normalScale: new THREE.Vector2(0, 0),
      aoMap: !lowPoly ? neutralOrmTex : null,
      roughnessMap: !lowPoly ? neutralOrmTex : null,
      metalnessMap: !lowPoly ? neutralOrmTex : null,
      bumpMap: lowPoly ? lawnTex : null,
      bumpScale: 0.024,
      roughness: !lowPoly ? 1.0 : 0.90,
      metalness: 0.0,
    })
  );
  if (!lowPoly) {
    meadowMat.onBeforeCompile = (shader) => {
      shader.uniforms.uLawnContactField = meadowContactUniforms.uLawnContactField;
      shader.uniforms.uLawnContactRect = meadowContactUniforms.uLawnContactRect;
      shader.uniforms.uLawnContactEnabled = meadowContactUniforms.uLawnContactEnabled;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec2 vMeadowWorldXZ;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vMeadowWorldXZ = (modelMatrix * vec4(transformed, 1.0)).xz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec2 vMeadowWorldXZ;
uniform sampler2D uLawnContactField;
uniform vec4 uLawnContactRect;
uniform float uLawnContactEnabled;`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
if (uLawnContactEnabled > 0.5) {
  vec2 lawnCUV = (vMeadowWorldXZ - uLawnContactRect.xy) / uLawnContactRect.zw;
  if (all(greaterThanEqual(lawnCUV, vec2(0.0))) && all(lessThanEqual(lawnCUV, vec2(1.0)))) {
    float lawnCAo = clamp(texture2D(uLawnContactField, lawnCUV).a, 0.0, 1.0);
    diffuseColor.rgb *= mix(1.0, 0.62, lawnCAo);
  }
}`
        );
    };
    meadowMat.customProgramCacheKey = () => 'abbey-meadow-ground-contact-v1';
  }
  const outerPastureMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: lawnTex,
      normalMap: !lowPoly ? neutralFlatNormalTex : null,
      normalScale: new THREE.Vector2(0, 0),
      aoMap: !lowPoly ? neutralOrmTex : null,
      roughnessMap: !lowPoly ? neutralOrmTex : null,
      metalnessMap: !lowPoly ? neutralOrmTex : null,
      bumpMap: lowPoly ? lawnTex : null,
      bumpScale: 0.018,
      roughness: !lowPoly ? 1.0 : 0.90,
      metalness: 0.0,
    })
  );
  if (!lowPoly) {
    outerPastureMat.onBeforeCompile = (shader) => {
      shader.uniforms.uLawnContactField = meadowContactUniforms.uLawnContactField;
      shader.uniforms.uLawnContactRect = meadowContactUniforms.uLawnContactRect;
      shader.uniforms.uLawnContactEnabled = meadowContactUniforms.uLawnContactEnabled;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vPastureWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vPastureWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vPastureWorldPos;
uniform sampler2D uLawnContactField;
uniform vec4 uLawnContactRect;
uniform float uLawnContactEnabled;
float pHash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}
float pNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(pHash21(i), pHash21(i + vec2(1.0, 0.0)), u.x),
    mix(pHash21(i + vec2(0.0, 1.0)), pHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float pFbm3(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * pNoise(p);
    p = rot * p * 2.03 + vec2(4.7, 2.9);
    a *= 0.48;
  }
  return v;
}`
        )
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
vec2 pXZ = vPastureWorldPos.xz;
float camDistPasture = length(cameraPosition - vPastureWorldPos);
// Dissolve the 1.2 m photographic micro-tile smoothly with distance into rotated multi-scale turf + seamless rolling hills!
float midTileFade = smoothstep(14.0, 42.0, camDistPasture);
float farTileFade = smoothstep(26.0, 68.0, camDistPasture);
vec4 nearSample = texture2D( map, vMapUv );
vec2 rotUv1 = mat2(0.80, -0.60, 0.60, 0.80) * vMapUv * 0.27 + vec2(0.37, 0.71);
vec2 rotUv2 = mat2(-0.45, 0.89, -0.89, -0.45) * vMapUv * 0.11 + vec2(0.61, 0.19);
vec3 macroTurf = mix(texture2D( map, rotUv1 ).rgb, texture2D( map, rotUv2 ).rgb, 0.5);
// Smooth organic Cotswold hillside base tone (matched to macro turf average, zero grid lines at any angle!)
float hillWarp = pFbm3(pXZ * 0.018 + vec2(3.1, -2.4));
float hillMed = pFbm3(pXZ * 0.052 + vec2(hillWarp * 1.4, -hillWarp * 1.1));
vec3 smoothHillRgb = mix(vec3(0.145, 0.235, 0.068), vec3(0.225, 0.305, 0.095), smoothstep(0.22, 0.82, hillWarp * 0.62 + hillMed * 0.38));
vec3 blendedTurf = mix(nearSample.rgb, macroTurf, midTileFade * 0.78);
blendedTurf = mix(blendedTurf, smoothHillRgb, farTileFade * 0.72);
diffuseColor *= vec4(blendedTurf, nearSample.a);
#else
vec2 pXZ = vPastureWorldPos.xz;
float camDistPasture = length(cameraPosition - vPastureWorldPos);
float farTileFade = smoothstep(26.0, 68.0, camDistPasture);
#endif
float fieldMacro = pFbm3(pXZ * 0.022 + vec2(2.3, 6.1));
float fieldPatch = pFbm3(pXZ * 0.062 - vec2(4.7, 1.9));
float wildFlecks = smoothstep(0.76, 0.93, pNoise(pXZ * 0.55 + vec2(9.1, 3.4))) * (1.0 - farTileFade * 0.85);
// Keep walkable Abbey Valley, Brook Cottage yard, and Abbeyford Village Green lawns closely
// harmonized with the courtyard turf & 3D AbbeyLawnGrass blades; paint authentic Cotswold
// patchwork fields (emerald pastures, golden barley, clover sage, dark hedgerow seams & wooded hollows) on outer hills!
float nearWalkX = 1.0 - smoothstep(28.0, 48.0, abs(pXZ.x));
float nearWalkZ = smoothstep(36.0, 42.5, pXZ.y) * (1.0 - smoothstep(168.0, 186.0, pXZ.y));
float lawnMatch01 = nearWalkX * nearWalkZ;
float outerPatch01 = 1.0 - lawnMatch01;

// Multi-parcel Cotswold countryside quilt outside the walkable valley & village
vec2 quiltUv = mat2(0.92, -0.39, 0.39, 0.92) * (pXZ * 0.024);
vec2 quiltWarp = vec2(pFbm3(quiltUv * 1.1 + vec2(1.7, 4.3)), pFbm3(quiltUv * 1.1 - vec2(3.2, 2.1))) - 0.5;
vec2 qP = quiltUv + quiltWarp * 0.55;
vec2 qCell = floor(qP);
vec2 qF = fract(qP);
float parcelRnd = pHash21(qCell * 1.37 + vec2(5.1, 2.9));
float edgeX = min(qF.x, 1.0 - qF.x);
float edgeY = min(qF.y, 1.0 - qF.y);
float parcelEdge = 1.0 - smoothstep(0.025, 0.085, min(edgeX, edgeY));
// Subtle plough furrows on golden barley parcels
float furrow = 0.5 + 0.5 * sin((qP.x * 26.0 + qP.y * 4.0) * 6.28318);

vec3 meadowEmerald = mix(vec3(0.84, 1.02, 0.74), vec3(0.96, 1.01, 0.93), lawnMatch01);
vec3 goldenHay = mix(vec3(1.16, 1.06, 0.68), vec3(1.03, 1.03, 0.89), lawnMatch01);
vec3 cloverSage = vec3(0.76, 0.92, 0.76);
vec3 pastureTint = mix(meadowEmerald, goldenHay, smoothstep(0.24, 0.82, fieldMacro * 0.68 + fieldPatch * 0.32));
// Layer rich outer Cotswold field parcels + subtle furrows + dark hedgerow seams + cool valley hollow depth
vec3 outerParcelTint = mix(meadowEmerald, cloverSage, smoothstep(0.18, 0.52, parcelRnd));
outerParcelTint = mix(outerParcelTint, goldenHay * (0.96 + furrow * 0.08), smoothstep(0.62, 0.88, parcelRnd));
outerParcelTint = mix(outerParcelTint, vec3(0.46, 0.60, 0.40), parcelEdge * 0.46);
float hollowShade = smoothstep(3.2, -1.2, vPastureWorldPos.y) * 0.16 * outerPatch01;
outerParcelTint *= (1.0 - hollowShade);
pastureTint = mix(pastureTint, outerParcelTint, outerPatch01 * 0.74);
pastureTint = mix(pastureTint, vec3(1.12, 1.10, 0.84), wildFlecks * (0.20 - 0.12 * lawnMatch01));
diffuseColor.rgb *= pastureTint;
if (uLawnContactEnabled > 0.5) {
  vec2 lawnCUV = (pXZ - uLawnContactRect.xy) / uLawnContactRect.zw;
  if (all(greaterThanEqual(lawnCUV, vec2(0.0))) && all(lessThanEqual(lawnCUV, vec2(1.0)))) {
    float lawnCAo = clamp(texture2D(uLawnContactField, lawnCUV).a, 0.0, 1.0);
    diffuseColor.rgb *= mix(1.0, 0.62, lawnCAo);
  }
}
// Soft late-afternoon valley haze toward outer edge so pasture meets the 154m Cotswold hills seamlessly!
float radialDist = length(pXZ - vec2(4.0, 62.0));
float edgeMist = smoothstep(120.0, 174.0, radialDist) * 0.48;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.54, 0.64, 0.52), edgeMist);`
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#ifdef USE_NORMALMAP_TANGENTSPACE
vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
#if defined( USE_PACKED_NORMALMAP )
  mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
#endif
// Attenuate 1.2 m normal-map bump cleanly with distance so distant hills NEVER show a micro-normal grid!
float nrmDistFade = 1.0 - smoothstep(14.0, 44.0, length(cameraPosition - vPastureWorldPos)) * 0.92;
mapN.xy *= normalScale * nrmDistFade;
normal = normalize( tbn * mapN );
#endif`
        )
        .replace(
          '#include <aomap_fragment>',
          `#ifdef USE_AOMAP
float aoDistFade = 1.0 - smoothstep(14.0, 44.0, length(cameraPosition - vPastureWorldPos)) * 0.92;
float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * (aoMapIntensity * aoDistFade) + 1.0;
reflectedLight.indirectDiffuse *= ambientOcclusion;
#endif`
        );
    };
    outerPastureMat.customProgramCacheKey = () => 'cotswold-outer-pasture-v6';
  }
  const courtyardFlagstoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: flagstoneTextures ? 0xffffff : 0xb5a68e,
      map: flagstoneTextures?.map ?? null,
      bumpMap: flagstoneTextures?.bumpMap ?? null,
      bumpScale: 0.044,
      roughnessMap: flagstoneTextures?.roughnessMap ?? null,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  // Multi-scale world-space Abbey stone weathering shader: eliminates tile repetition from overhead views,
  // adds sun-bleached foot-worn trails, damp mossy edge aging, and organic warm/cool tonal patina!
  if (!lowPoly) {
    courtyardFlagstoneMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vFlagWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vFlagWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vFlagWorldPos;
float flagHash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}
float flagNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(flagHash21(i), flagHash21(i + vec2(1.0, 0.0)), u.x),
    mix(flagHash21(i + vec2(0.0, 1.0)), flagHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
float wBroad = flagNoise(vFlagWorldPos.xz * 0.17 + vec2(3.1, -1.7));
float wMed = flagNoise(vFlagWorldPos.xz * 0.56 - vec2(5.4, 2.3));
float wFine = flagNoise(vFlagWorldPos.xz * 1.95 + vec2(1.2, 7.8));
float patina = wBroad * 0.52 + wMed * 0.33 + wFine * 0.15;
// Warm sun-scoured mineral drift vs aged damp taupe patina across multi-meter spans
vec3 agedTint = mix(vec3(0.84, 0.81, 0.75), vec3(1.09, 1.06, 0.99), smoothstep(0.18, 0.84, patina));
// Delicate natural moss-sage weathering bloom in damp pockets (stronger near outer lawn edges!)
float mossMask = smoothstep(0.66, 0.88, wMed * 0.62 + wFine * 0.38) * smoothstep(0.28, 0.75, 1.0 - wBroad);
agedTint = mix(agedTint, vec3(0.76, 0.82, 0.64), mossMask * 0.34);
diffuseColor.rgb *= agedTint;`
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
float wWear = flagNoise(vFlagWorldPos.xz * 0.28 + vec2(9.2, 4.1));
roughnessFactor = clamp(roughnessFactor + (wWear - 0.5) * 0.16, 0.62, 0.98);`
        );
    };
    courtyardFlagstoneMat.customProgramCacheKey = () => 'courtyard-weathered-flagstones-v2';
  }

  const gravelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: gravelTextures ? 0xffffff : 0xa39378,
      map: gravelTextures?.map ?? null,
      bumpMap: gravelTextures?.bumpMap ?? null,
      bumpScale: 0.042,
      roughnessMap: gravelTextures?.roughnessMap ?? null,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  if (!lowPoly) {
    gravelMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vGravelWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vGravelWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vGravelWorldPos;
float grvHash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}
float grvNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(grvHash21(i), grvHash21(i + vec2(1.0, 0.0)), u.x),
    mix(grvHash21(i + vec2(0.0, 1.0)), grvHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
float gMacro = grvNoise(vGravelWorldPos.xz * 0.22 + vec2(1.7, 5.3));
float gRake = grvNoise(vGravelWorldPos.xz * 0.85 - vec2(2.4, 3.1));
vec3 grvTint = mix(vec3(0.87, 0.84, 0.78), vec3(1.08, 1.05, 0.99), gMacro * 0.65 + gRake * 0.35);
diffuseColor.rgb *= grvTint;`
        );
    };
    gravelMat.customProgramCacheKey = () => 'courtyard-pea-gravel-patina-v1';
  }

  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: soilTex ? 0xffffff : 0x38281b,
      map: soilTex,
      bumpMap: soilTex,
      bumpScale: 0.024,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: barkTex ? 0xffffff : 0x4d3d30,
      map: barkTex,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const hedgeCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: boxwoodHedgeTex ? 0xffffff : 0x2c4526,
      map: boxwoodHedgeTex,
      bumpMap: boxwoodHedgeTex,
      bumpScale: 0.022,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  // Continuous lush interior abbey lawn strictly bounded inside/flush with the 4 abbey perimeter walls
  // (`±22.4m × [-48.0..+40.6m]`, split around the Great Hall nave floor so ZERO turf enters the Hall!)
  const lawnParts: THREE.BufferGeometry[] = [];
  const pushGroundSlab = (
    target: THREE.BufferGeometry[],
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    yTop: number,
    uvScale: number
  ) => {
    const w = x1 - x0;
    const d = z1 - z0;
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI * 0.5);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * w * uvScale, uv.getY(i) * d * uvScale);
    }
    uv.needsUpdate = true;
    g.translate((x0 + x1) * 0.5, yTop, (z0 + z1) * 0.5);
    target.push(g);
  };
  // World-space continuous `uv = (worldX / 1.2, -worldZ / 1.2)` across all 4 joined interior lawn
  // slabs so `abbey_lawn_{albedo,normal,orm}` align seamlessly with `AbbeyLawnGrass.glb` blades!
  const pushWorldMetricLawnSlab = (
    target: THREE.BufferGeometry[],
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    yTop: number
  ) => {
    const w = x1 - x0;
    const d = z1 - z0;
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI * 0.5);
    g.translate((x0 + x1) * 0.5, yTop, (z0 + z1) * 0.5);
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, pos.getX(i) / ABBEY_LAWN_GROUND_REPEAT_M, -pos.getZ(i) / ABBEY_LAWN_GROUND_REPEAT_M);
    }
    uv.needsUpdate = true;
    target.push(g);
  };
  const IN_HX = COURTYARD_WALL_HALF_X + 1.4; // 22.4m
  const IN_SZ = COURTYARD_SOUTH_WALL_Z + 0.18; // 39.18m (stops cleanly under South wall, never protruding into valley!)
  const IN_NZ = COURTYARD_NORTH_WALL_Z - 1.5; // -48.0m
  pushWorldMetricLawnSlab(lawnParts, -IN_HX, IN_HX, 3.95, IN_SZ, COURTYARD_LAWN_SLAB_Y); // South courtyard lawn
  pushWorldMetricLawnSlab(lawnParts, -IN_HX, IN_HX, IN_NZ, -35.25, COURTYARD_LAWN_SLAB_Y); // North Apse orchard lawn
  pushWorldMetricLawnSlab(lawnParts, -IN_HX, -12.16, -35.25, 3.95, COURTYARD_LAWN_SLAB_Y); // West cloister lawn
  pushWorldMetricLawnSlab(lawnParts, 12.16, IN_HX, -35.25, 3.95, COURTYARD_LAWN_SLAB_Y); // East cloister lawn
  const lawnGeo = trackGeo(mergeStaticGeometries(lawnParts));
  for (const p of lawnParts) p.dispose();
  const lawnMesh = new THREE.Mesh(lawnGeo, meadowMat);
  lawnMesh.receiveShadow = !lowPoly;
  rootGroup.add(lawnMesh);

  // ── B2. Full 360° Rolling English Cotswold Near-Countryside Meadows & Winding South Abbey Lane ─
  //     Seamless undulating pastures framing ALL FOUR abbey walls (`r = 22..126m`) with warm sunlit
  //     pasture patchwork, golden grass drifts, and a winding gravel lane leading out from the South gate!
  const brookUniforms = { uTime: { value: 0 } };
  let southLaneBridgeSpanMesh: THREE.Mesh | null = null;
  {
    // Slight 0.25m overlap skirts along shared outer corners guarantee ZERO hairline white seam cracks from aerial views!
    const outerPatches: Array<[number, number, number, number, number, number]> = [
      // [x0, x1, z0, z1, segsX, segsZ] — expanded cleanly to meet r=178 hill skirt with finer distant terrain facets!
      [-186, 196, IN_SZ - 0.12, 250, lowPoly ? 88 : 138, lowPoly ? 72 : 116], // South Cotswold valley, Brook Cottage, bridge & Abbeyford Village
      [-186, 196, -146, IN_NZ + 0.12, lowPoly ? 26 : 52, lowPoly ? 18 : 38], // North Apse rolling meadows
      [-186, -IN_HX + 0.12, IN_NZ - 0.12, IN_SZ + 0.12, lowPoly ? 22 : 42, lowPoly ? 18 : 36], // West rolling abbey pastures
      [IN_HX - 0.12, 196, IN_NZ - 0.12, IN_SZ + 0.12, lowPoly ? 22 : 42, lowPoly ? 18 : 36], // East rolling abbey pastures & Apple Orchard
    ];
    const outerParts: THREE.BufferGeometry[] = [];
    for (const [x0, x1, z0, z1, sx, sz] of outerPatches) {
      const pw = x1 - x0;
      const pd = z1 - z0;
      const cx = (x0 + x1) * 0.5;
      const cz = (z0 + z1) * 0.5;
      const isSouthValley = z0 === IN_SZ - 0.12;
      const pg = new THREE.PlaneGeometry(pw, pd, sx, sz);
      pg.rotateX(-Math.PI * 0.5);
      const pos = pg.attributes.position;
      const uv = pg.attributes.uv;
      const colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        // Concentrate south-valley columns across BOTH Phase 2 (Brook Cottage + Bridge) AND Phase 3 (Abbeyford Village Green):
        // X ∈ [-30, 34] (~0.75 m grid) & Z ∈ [44, 174] (~1.35 m grid) for razor-sharp building pads & Inn floor cuts!
        let wx = cx + pos.getX(i);
        let wz = cz + pos.getZ(i);
        if (isSouthValley) {
          const col = i % (sx + 1);
          const row = Math.floor(i / (sx + 1));
          const flankX = lowPoly ? 14 : 20;
          const innerX = sx - 2 * flankX;
          if (col < flankX) wx = x0 + (-30 - x0) * (col / flankX);
          else if (col <= flankX + innerX) wx = -30 + 64 * ((col - flankX) / innerX);
          else wx = 34 + (x1 - 34) * ((col - flankX - innerX) / flankX);

          const flankZNear = lowPoly ? 4 : 6;
          const flankZFar = lowPoly ? 10 : 14;
          const innerZ = sz - flankZNear - flankZFar;
          if (row < flankZNear) wz = z0 + (44 - z0) * (row / flankZNear);
          else if (row <= flankZNear + innerZ) wz = 44 + 130 * ((row - flankZNear) / innerZ);
          else wz = 174 + (z1 - 174) * ((row - flankZNear - innerZ) / flankZFar);
        }
        const wy = getOuterCountrysideY(wx, wz);
        pos.setXYZ(i, wx, wy, wz);
        // Exact 1.2 m/tile metric UV matching the courtyard AbbeyLawnGrass photographic turf bake!
        uv.setXY(i, wx / ABBEY_LAWN_GROUND_REPEAT_M, -wz / ABBEY_LAWN_GROUND_REPEAT_M);

        // Natural sunlit English Cotswold pasture swells (non-orthogonal rotated waves — zero axis-aligned grid!)
        const fieldWave =
          Math.sin(wx * 0.023 + wz * 0.017 + 0.8) * 0.35 +
          Math.cos(wx * 0.015 - wz * 0.029 - 0.5) * 0.35 +
          0.5;
        const microDrift = Math.sin(wx * 0.058 - wz * 0.044 + 1.3) * 0.5 + 0.5;
        const nearWall01 = Math.min(
          1,
          Math.hypot(
            Math.max(0, Math.abs(wx) - IN_HX),
            wz > IN_SZ ? wz - IN_SZ : wz < IN_NZ ? IN_NZ - wz : 0
          ) / 14.0
        );
        // Blend smoothly from exact courtyard meadow color (`1,1,1`) right at wall to gentle sunlit pasture swells!
        const warmField = Math.max(0, Math.min(1, fieldWave * 0.68 + microDrift * 0.32));
        const rC = 1.0 + (warmField * 0.14 - 0.03) * nearWall01;
        const gC = 1.0 + (warmField * 0.11 - 0.02) * nearWall01;
        const bC = 1.0 + ((1.0 - warmField) * 0.06 - 0.07) * nearWall01;
        colors[i * 3] = Math.min(1.16, Math.max(0.84, rC));
        colors[i * 3 + 1] = Math.min(1.14, Math.max(0.86, gC));
        colors[i * 3 + 2] = Math.min(1.04, Math.max(0.74, bC));
      }
      pg.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      pos.needsUpdate = true;
      uv.needsUpdate = true;
      pg.computeVertexNormals();
      outerParts.push(pg);
    }
    const outerGeo = trackGeo(mergeStaticGeometries(outerParts));
    for (const p of outerParts) p.dispose();
    const outerMesh = new THREE.Mesh(outerGeo, outerPastureMat);
    outerMesh.receiveShadow = !lowPoly;
    rootGroup.add(outerMesh);

    // Crystal-Clear Animated English Cotswold Meadow Brook winding across the sunlit South valley!
    // Built with 3 cohesive layers for up-close realism:
    //   1. Sculpted concave wet limestone-pebble streambed (`CotswoldBrookBed`) visible through the clear water
    //   2. Natural mossy river cobbles & bank stones anchoring both meandering stream edges into the meadow grass
    //   3. Flowing translucent Cotswold stream water (`CotswoldMeadowBrook`) with directional ripples, golden caustics,
    //      shallow pebble transparency, deep mossy teal center, and late-afternoon sun glints (ZERO chalky grey strip!)
    {
      const brookXs: number[] = [];
      const pushSpan = (a: number, b: number, steps: number, includeEnd: boolean) => {
        for (let k = 0; k < steps + (includeEnd ? 1 : 0); k++) {
          brookXs.push(a + ((b - a) * k) / steps);
        }
      };
      pushSpan(-114, -30, lowPoly ? 14 : 20, false);
      pushSpan(-30, 26, lowPoly ? 32 : 52, false);
      pushSpan(26, 114, lowPoly ? 16 : 22, true);

      // 1. Procedural wet Cotswold limestone river-pebble & sand streambed texture (1 texture, 0 external files)
      let brookBedTex: THREE.CanvasTexture | null = null;
      const bedTexSize = isMobile || lowPoly ? 256 : 512;
      const bedCanvasWrap = makeCanvas(bedTexSize, bedTexSize);
      if (bedCanvasWrap) {
        const { canvas, ctx } = bedCanvasWrap;
        const rBed = seededRand(8821);
        // Damp warm Cotswold river silt & golden limestone sand base
        ctx.fillStyle = '#4c412d';
        ctx.fillRect(0, 0, bedTexSize, bedTexSize);

        // Subtle sunlit river sand current ripples
        for (let s = 0; s < 48; s++) {
          const sy = rBed() * bedTexSize;
          ctx.fillStyle = s % 2 === 0 ? 'rgba(116, 98, 66, 0.16)' : 'rgba(38, 34, 24, 0.18)';
          ctx.fillRect(0, sy, bedTexSize, 3 + rBed() * 7);
        }

        // Hundreds of smooth tumbled limestone & slate stream pebbles (wrapped seamlessly across edges)
        const pebbleCount = bedTexSize >= 512 ? 950 : 380;
        for (let p = 0; p < pebbleCount; p++) {
          const px = rBed() * bedTexSize;
          const py = rBed() * bedTexSize;
          const rx = (bedTexSize / 512) * (4.5 + rBed() * 12.5);
          const ry = rx * (0.58 + rBed() * 0.42);
          const rot = rBed() * Math.PI;
          const kind = rBed();
          let fill: string;
          if (kind < 0.36) {
            // Warm honey Cotswold limestone pebble
            const l = 112 + Math.floor(rBed() * 44);
            fill = `rgb(${l + 18}, ${l + 6}, ${Math.floor(l * 0.72)})`;
          } else if (kind < 0.68) {
            // Wet ochre-tan river cobble
            const l = 84 + Math.floor(rBed() * 34);
            fill = `rgb(${l + 14}, ${l + 4}, ${Math.floor(l * 0.74)})`;
          } else if (kind < 0.88) {
            // Cool weathered river slate pebble
            const l = 62 + Math.floor(rBed() * 30);
            fill = `rgb(${l}, ${l + 4}, ${l + 8})`;
          } else {
            // Moss-tinged river stone
            const l = 68 + Math.floor(rBed() * 26);
            fill = `rgb(${l}, ${l + 18}, ${Math.floor(l * 0.68)})`;
          }

          for (const ox of [-bedTexSize, 0, bedTexSize]) {
            for (const oy of [-bedTexSize, 0, bedTexSize]) {
              const cx = px + ox;
              const cy = py + oy;
              if (cx + rx < 0 || cx - rx > bedTexSize || cy + ry < 0 || cy - ry > bedTexSize) continue;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(rot);
              // Subtle dark riverbed crevice shadow under each stone
              ctx.fillStyle = 'rgba(20, 18, 12, 0.36)';
              ctx.beginPath();
              ctx.ellipse(1.2, 1.4, rx, ry, 0, 0, Math.PI * 2);
              ctx.fill();
              // Smooth tumbled stone face
              ctx.fillStyle = fill;
              ctx.beginPath();
              ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
              ctx.fill();
              // Subtle wet sunlit top glint on larger cobbles
              if (rx > 7) {
                ctx.fillStyle = 'rgba(235, 224, 195, 0.16)';
                ctx.beginPath();
                ctx.ellipse(-rx * 0.2, -ry * 0.22, rx * 0.42, ry * 0.32, 0, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }
        }
        brookBedTex = trackTex(wrapRepeatTexture(canvas, 1, 1, maxAnisotropy));
      }

      // 2. Build concave pebble streambed (`CotswoldBrookBed`) + clear flowing water ribbon (`CotswoldMeadowBrook`)
      const bedVerts: number[] = [];
      const bedUvs: number[] = [];
      const bedCols: number[] = [];
      const bedIdx: number[] = [];

      const bVerts: number[] = [];
      const bUvs: number[] = [];
      const bIdx: number[] = [];

      const bankStoneParts: THREE.BufferGeometry[] = [];
      const randBankStone = seededRand(4917);

      let bArc = 0;
      let prevZ = getOuterMeadowBrookZ(brookXs[0]!);
      let prevX = brookXs[0]!;
      const bedCross = [-1.02, -0.82, -0.42, 0.42, 0.82, 1.02] as const;
      const bedDepthOff = [-0.10, -0.15, -0.44, -0.44, -0.15, -0.10] as const;
      const bedShade = [
        [0.44, 0.54, 0.34], // rich mossy bank slope blending into meadow turf
        [0.86, 0.81, 0.68], // sunlit wet shallow honey-limestone shore pebbles
        [0.40, 0.47, 0.41], // deeper shaded center channel cobbles
        [0.40, 0.47, 0.41],
        [0.86, 0.81, 0.68],
        [0.44, 0.54, 0.34],
      ] as const;
      const waterCross = [-0.96, -0.66, -0.24, 0.24, 0.66, 0.96] as const;

      for (let i = 0; i < brookXs.length; i++) {
        const bx = brookXs[i]!;
        const bz = getOuterMeadowBrookZ(bx);
        const bzNext = getOuterMeadowBrookZ(bx + 0.5);
        const tx = 0.5;
        const tz = bzNext - bz;
        const inv = 1 / Math.hypot(tx, tz);
        const nx = -tz * inv;
        const nz = tx * inv;
        if (i > 0) bArc += Math.hypot(bx - prevX, bz - prevZ);
        prevX = bx;
        prevZ = bz;
        const halfW = 1.92 + Math.sin(bx * 0.09 + 1.2) * 0.36;
        // Single authoritative waterline shared with `BrookRiparianPack.glb` (`16-28 cm` below grassy banks; `0.111 m` through bridge arch!)
        const waterY = sampleCotswoldBrookWaterY(bx);

        for (let c = 0; c < bedCross.length; c++) {
          const cf = bedCross[c]!;
          const vx = bx + nx * cf * halfW;
          const vz = bz + nz * cf * halfW;
          const terrainAt = getOuterCountrysideY(vx, vz);
          // Outer bed rim tucks strictly BELOW both the grassy bank slope AND waterline so coarse
          // hillside terrain triangles NEVER expose jagged sawtooth cobble edges along the lawn!
          const vy =
            c === 0 || c === bedCross.length - 1
              ? Math.min(terrainAt - 0.18, waterY - 0.06)
              : Math.min(terrainAt - 0.03, waterY + bedDepthOff[c]!);
          bedVerts.push(vx, vy, vz);
          bedUvs.push((cf + 1.02) * 0.96, bArc * 0.42);
          bedCols.push(bedShade[c]![0], bedShade[c]![1], bedShade[c]![2]);
        }
        if (i < brookXs.length - 1) {
          const r0 = i * bedCross.length;
          const r1 = (i + 1) * bedCross.length;
          for (let c = 0; c < bedCross.length - 1; c++) {
            bedIdx.push(r0 + c, r0 + c + 1, r1 + c, r0 + c + 1, r1 + c + 1, r1 + c);
          }
        }

        for (let c = 0; c < waterCross.length; c++) {
          const wf = waterCross[c]!;
          bVerts.push(bx + nx * wf * halfW, waterY, bz + nz * wf * halfW);
          bUvs.push((wf / 0.96 + 1) * 0.5, bArc * 0.24);
        }
        if (i < brookXs.length - 1) {
          const r0 = i * waterCross.length;
          const r1 = (i + 1) * waterCross.length;
          for (let c = 0; c < waterCross.length - 1; c++) {
            // Wind all brook triangles toward +Y for the single-sided water surface.
            bIdx.push(r0 + c, r0 + c + 1, r1 + c, r0 + c + 1, r1 + c + 1, r1 + c);
          }
        }

        // 3. Scatter organic weathered Cotswold river rocks & mossy bank stones along walkable valley margins
        if (!lowPoly && bx >= -34 && bx <= 26 && i > 0) {
          for (const side of [-1, 1] as const) {
            const countHere = randBankStone() < 0.68 ? (randBankStone() < 0.4 ? 2 : 1) : 0;
            for (let s = 0; s < countHere; s++) {
              const alongJitter = (randBankStone() - 0.5) * 1.15;
              const edgeFrac = 0.84 + randBankStone() * 0.16;
              const sx = bx + tx * alongJitter + nx * side * halfW * edgeFrac;
              const sz = bz + tz * alongJitter + nz * side * halfW * edgeFrac;
              // Skip stones inside the stone bridge vault & abutments cleanly!
              const blS = worldToAbbeyBridgeLocal(sx, sz);
              if (Math.abs(blS.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.8 && Math.abs(blS.lz) <= 4.2) {
                continue;
              }
              const r = 0.09 + randBankStone() * 0.13;
              const flat = 0.36 + randBankStone() * 0.22;
              const cobble = new THREE.IcosahedronGeometry(r, 1);
              const posA = cobble.getAttribute('position') as THREE.BufferAttribute;
              const seedA = randBankStone() * 17.3;
              const seedB = randBankStone() * 29.1;
              // Sculpt irregular chipped limestone rock facets so stones NEVER read as smooth spheres/eggs
              for (let vi = 0; vi < posA.count; vi++) {
                const px = posA.getX(vi);
                const py = posA.getY(vi);
                const pz = posA.getZ(vi);
                const crag =
                  0.82 +
                  0.18 * Math.sin(px * 19.0 + seedA) * Math.cos(pz * 17.0 + seedB) +
                  0.12 * Math.sin(py * 23.0 + seedB);
                posA.setXYZ(vi, px * crag, py * crag, pz * crag);
              }
              cobble.scale(1.12 + randBankStone() * 0.42, flat, 0.82 + randBankStone() * 0.38);
              cobble.rotateY(randBankStone() * Math.PI * 2);
              cobble.rotateZ((randBankStone() - 0.5) * 0.24);
              const sy = waterY - r * flat * 0.42 + (edgeFrac - 0.90) * 0.10;
              cobble.translate(sx, sy, sz);
              cobble.computeVertexNormals();
              // Linear-space weathered Cotswold river stone & damp moss tint (matches riverbed pebbles naturally!)
              const cols = new Float32Array(posA.count * 3);
              const mossy = randBankStone() < 0.45;
              const baseR = mossy ? 0.14 + randBankStone() * 0.07 : 0.24 + randBankStone() * 0.09;
              const baseG = mossy ? 0.20 + randBankStone() * 0.08 : 0.22 + randBankStone() * 0.08;
              const baseB = mossy ? 0.10 + randBankStone() * 0.04 : 0.16 + randBankStone() * 0.06;
              for (let vi = 0; vi < posA.count; vi++) {
                const wy = posA.getY(vi);
                const wetDark = wy < waterY + 0.06 ? 0.62 : 1.0;
                const topMoss = wy > sy + r * flat * 0.28 && mossy ? 1.12 : 1.0;
                cols[vi * 3] = baseR * wetDark;
                cols[vi * 3 + 1] = baseG * wetDark * topMoss;
                cols[vi * 3 + 2] = baseB * wetDark;
              }
              cobble.setAttribute('color', new THREE.BufferAttribute(cols, 3));
              bankStoneParts.push(cobble);
            }
          }
        }
      }

      const bedGeo = trackGeo(new THREE.BufferGeometry());
      bedGeo.setAttribute('position', new THREE.Float32BufferAttribute(bedVerts, 3));
      bedGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bedUvs, 2));
      bedGeo.setAttribute('color', new THREE.Float32BufferAttribute(bedCols, 3));
      bedGeo.setIndex(bedIdx);
      bedGeo.computeVertexNormals();
      const bedMat = trackMat(
        new THREE.MeshStandardMaterial({
          ...(brookBedTex ? { map: brookBedTex, bumpMap: brookBedTex, bumpScale: 0.085, roughnessMap: brookBedTex } : {}),
          color: 0xffffff,
          vertexColors: true,
          roughness: 0.56,
          metalness: 0.04,
        })
      );
      const bedMesh = new THREE.Mesh(bedGeo, bedMat);
      bedMesh.name = 'CotswoldBrookBed';
      bedMesh.receiveShadow = !lowPoly;
      rootGroup.add(bedMesh);

      if (bankStoneParts.length > 0) {
        const bankStoneGeo = trackGeo(mergeStaticGeometries(bankStoneParts));
        for (const p of bankStoneParts) p.dispose();
        const bankStoneMat = trackMat(
          new THREE.MeshStandardMaterial({
            ...(brookBedTex ? { map: brookBedTex, bumpMap: brookBedTex, bumpScale: 0.06 } : {}),
            color: 0xffffff,
            vertexColors: true,
            roughness: 0.84,
            metalness: 0.02,
            flatShading: true,
          })
        );
        const bankStoneMesh = new THREE.Mesh(bankStoneGeo, bankStoneMat);
        bankStoneMesh.name = 'CotswoldBrookBankStones';
        bankStoneMesh.receiveShadow = !lowPoly;
        rootGroup.add(bankStoneMesh);
      }

      const brookGeo = trackGeo(new THREE.BufferGeometry());
      brookGeo.setAttribute('position', new THREE.Float32BufferAttribute(bVerts, 3));
      brookGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
      brookGeo.setIndex(bIdx);
      brookGeo.computeVertexNormals();
      const brookMat = trackMat(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          fog: true,
          uniforms: THREE.UniformsUtils.merge([
            THREE.UniformsLib.fog,
            {
              uTime: { value: 0 },
              uSunDir: { value: LATE_AFTERNOON_SUN_DIR.clone() },
              uBridgeCenter: { value: new THREE.Vector2(ABBEY_VALLEY_BRIDGE.centerX, ABBEY_VALLEY_BRIDGE.centerZ) },
              uBridgeRotCS: {
                value: new THREE.Vector2(
                  Math.cos(ABBEY_VALLEY_BRIDGE.rotationYRad),
                  Math.sin(ABBEY_VALLEY_BRIDGE.rotationYRad)
                ),
              },
            },
          ]),
          vertexShader: /* glsl */ `
            #include <common>
            #include <fog_pars_vertex>
            uniform float uTime;
            varying vec2 vUv;
            varying vec3 vWorldPos;
            void main() {
              vUv = uv;
              vec3 pos = position;
              float edgeDist = min(uv.x, 1.0 - uv.x);
              float midMask = smoothstep(0.04, 0.34, edgeDist);
              // Lively live 3D stream ripples gliding downhill East -> West (+uv.y = East -> +uTime flows West!)
              float w1 = sin(uv.y * 16.0 + uTime * 4.2 + uv.x * 5.2);
              float w2 = cos(uv.y * 26.0 + uTime * 5.8 - uv.x * 8.4);
              pos.y += (w1 * 0.62 + w2 * 0.38) * 0.017 * midMask;
              vec4 wp = modelMatrix * vec4(pos, 1.0);
              vWorldPos = wp.xyz;
              vec4 mvPosition = viewMatrix * wp;
              gl_Position = projectionMatrix * mvPosition;
              #include <fog_vertex>
            }
          `,
          fragmentShader: /* glsl */ `
            #include <common>
            #include <fog_pars_fragment>
            uniform float uTime;
            uniform vec3 uSunDir;
            uniform vec2 uBridgeCenter;
            uniform vec2 uBridgeRotCS;
            varying vec2 vUv;
            varying vec3 vWorldPos;

            float hash21(vec2 p) {
              p = fract(p * vec2(123.34, 456.21));
              p += dot(p, p + 45.32);
              return fract(p.x * p.y);
            }

            float vNoise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(
                mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
                mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
                u.y
              );
            }

            float fbm3(vec2 p) {
              float v = 0.0;
              float a = 0.52;
              for (int i = 0; i < 3; i++) {
                v += a * vNoise(p);
                p = p * 2.07 + vec2(3.1, 7.4);
                a *= 0.48;
              }
              return v;
            }

            void main() {
              // Crisp organic shoreline hugging the wet pebbled bank (eliminates wide milky/fuzzy border!)
              float shoreWarp = (vNoise(vec2(vUv.y * 5.6, 2.3)) - 0.5) * 0.036
                              + (vNoise(vec2(vUv.y * 14.5, 7.1)) - 0.5) * 0.014;
              float distFromEdge = min(vUv.x, 1.0 - vUv.x) + shoreWarp;
              float bankMask = smoothstep(0.002, 0.036, distFromEdge);
              if (bankMask < 0.01) discard;
              float depth01 = smoothstep(0.018, 0.36, distFromEdge);

              // Bridge-arch vault shadow & ambient occlusion (|blX| <= 5.5, |blZ| <= 3.1)
              vec2 dBridge = vWorldPos.xz - uBridgeCenter;
              float blX = dBridge.x * uBridgeRotCS.x - dBridge.y * uBridgeRotCS.y;
              float blZ = dBridge.x * uBridgeRotCS.y + dBridge.y * uBridgeRotCS.x;
              float underArch =
                (1.0 - smoothstep(2.4, 5.8, abs(blX))) *
                (1.0 - smoothstep(1.9, 3.6, abs(blZ)));
              float sunVis = 1.0 - underArch * 0.88;

              // Spatially uniform downhill East -> West chalk-stream advection (ZERO cross-stream phase shear,
              // so shallow side banks NEVER wind up into parallel wavy stripes over time!)
              float thalweg = smoothstep(0.02, 0.44, distFromEdge);
              float advect = uTime * 0.88;

              // World-scale organic dual-layer cross-angled ripple advection (soft calm edges, livelier center swells)
              vec2 wXZ = vWorldPos.xz;
              vec2 warpUv = vec2(wXZ.x * 0.52 + advect * 0.62, wXZ.y * 0.58);
              vec2 domainWarp = vec2(vNoise(warpUv) - 0.5, vNoise(warpUv + vec2(4.7, 2.1)) - 0.5) * 0.46;

              // Two subtly cross-angled (±14°) FBM liquid layers + fine shimmering capillary ripples
              vec2 flowUv1 = vec2(wXZ.x * 0.82 + wXZ.y * 0.20 + advect * 1.08, wXZ.y * 1.08 - wXZ.x * 0.18) + domainWarp * 0.58;
              vec2 flowUv2 = vec2(wXZ.x * 1.72 - wXZ.y * 0.36 + advect * 1.62 + 2.4, wXZ.y * 2.05 + wXZ.x * 0.30 - 1.3) - domainWarp * 0.48;
              vec2 capUv   = vec2(wXZ.x * 4.10 + advect * 2.25, wXZ.y * 4.45) + domainWarp * 0.30;

              float h0 = fbm3(flowUv1);
              float h1 = fbm3(flowUv2);
              float hCap = vNoise(capUv);

              // Finite-difference organic water surface normal (calmer near shallow banks, fuller in center channel)
              float epsN = 0.075;
              float hx = (fbm3(flowUv1 + vec2(epsN, 0.0)) - h0) * 1.12
                       + (fbm3(flowUv2 + vec2(epsN, 0.0)) - h1) * 0.74
                       + (vNoise(capUv + vec2(epsN * 1.5, 0.0)) - hCap) * 0.28;
              float hz = (fbm3(flowUv1 + vec2(0.0, epsN)) - h0) * 1.12
                       + (fbm3(flowUv2 + vec2(0.0, epsN)) - h1) * 0.74
                       + (vNoise(capUv + vec2(0.0, epsN * 1.5)) - hCap) * 0.28;
              float rippleAmp = mix(1.45, 2.25, thalweg);

              vec3 viewDir = normalize(cameraPosition - vWorldPos);
              vec3 nrm = normalize(vec3(
                hx * rippleAmp,
                1.0,
                hz * rippleAmp
              ));

              // Authentic Cotswold chalk-stream water body: clear warm mossy-pebble shallows -> deep emerald-slate center
              vec3 shallowTint = vec3(0.16, 0.20, 0.12);
              vec3 midTint     = vec3(0.07, 0.18, 0.16);
              vec3 deepTint    = vec3(0.04, 0.13, 0.15);
              vec3 waterBody = mix(shallowTint, midTint, smoothstep(0.0, 0.48, depth01));
              waterBody = mix(waterBody, deepTint, smoothstep(0.45, 1.0, depth01));
              // Subtle dark wet-shore meniscus right at the grass/stone waterline so edges read grounded & crisp
              float shoreShade = smoothstep(0.004, 0.085, distFromEdge);
              waterBody *= mix(0.68, 1.0, shoreShade);
              waterBody *= mix(1.0, 0.38, underArch);

              // Subtle refracted underwater sunlit caustics dancing on shallow pebbles
              float caustic = pow(clamp(h0 * h1 * 2.35, 0.0, 1.0), 3.2) * (0.35 + 0.65 * (1.0 - depth01)) * sunVis;
              waterBody += vec3(0.36, 0.34, 0.19) * caustic * 0.58;

              // Physically grounded Schlick Fresnel: steeper aerial views see rich deep water; grazing bench views mirror sky & trees
              float ndv = max(dot(viewDir, nrm), 0.0);
              float fresnel = 0.025 + 0.975 * pow(1.0 - ndv, 4.6);
              vec3 reflDir = reflect(-viewDir, nrm);
              float reflUp = clamp(reflDir.y, 0.0, 1.0);
              vec3 skyReflect = mix(vec3(0.64, 0.62, 0.48), vec3(0.28, 0.46, 0.62), smoothstep(0.04, 0.58, reflUp));
              // Soft dark-green bank tree & meadow reflection hugging the margins
              vec3 bankReflect = vec3(0.11, 0.18, 0.10);
              vec3 reflectCol = mix(bankReflect, skyReflect, smoothstep(0.06, 0.45, depth01) * 0.78 + 0.22);
              reflectCol *= mix(1.0, 0.34, underArch);
              vec3 col = mix(waterBody, reflectCol, clamp(fresnel * 0.74, 0.02, 0.68));

              // Crisp late-afternoon sun sparkles broken cleanly by moving capillary wavelets
              vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
              float specPin = pow(max(dot(nrm, halfVec), 0.0), 180.0) * sunVis;
              float specSoft = pow(max(dot(nrm, halfVec), 0.0), 32.0) * sunVis;
              col += vec3(1.0, 0.90, 0.66) * (specPin * 1.65 + specSoft * 0.16);

              // Localized natural water aeration ONLY around stepping-stone fords & faint turbulent ripple crests
              float fordWest = exp(-pow((vWorldPos.x + 8.8) * 0.65, 2.0));
              float fordEast = exp(-pow((vWorldPos.x - 17.6) * 0.65, 2.0));
              float fordEddy = (fordWest + fordEast) * smoothstep(0.46, 0.80, h1 * 0.65 + hCap * 0.35);
              float subtleCrest = smoothstep(0.78, 0.95, h0 * 0.50 + h1 * 0.50) * thalweg * 0.12;
              float foamAmt = clamp(fordEddy * 0.36 + subtleCrest, 0.0, 0.42);
              vec3 foamCol = mix(vec3(0.86, 0.90, 0.88), vec3(0.40, 0.46, 0.45), underArch * 0.75);
              col = mix(col, foamCol, foamAmt);

              // Crisp waterline alpha: clear shallow pebble reveal -> rich deep water with zero wide fuzzy halo!
              float alpha = bankMask * mix(0.48, 0.90, depth01);
              alpha = clamp(alpha + specPin * 0.34 + fresnel * 0.22 + foamAmt * 0.28, 0.0, 0.97);
              gl_FragColor = vec4(col, alpha);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
              #include <fog_fragment>
            }
          `,
        })
      );
      // CRITICAL: UniformsUtils.merge deep-clones `{ value: 0 }`, so re-bind the live `brookUniforms.uTime` reference!
      brookMat.uniforms.uTime = brookUniforms.uTime;
      const brookMesh = new THREE.Mesh(brookGeo, brookMat);
      brookMesh.name = 'CotswoldMeadowBrook';
      rootGroup.add(brookMesh);
    }

    // Winding Cotswold Gravel Country Lane leading cleanly out from the South Wrought-Iron Vista Gate
    // (`z = 39.1..143.75m`) straight through the Abbeyford Lychgate to meet `AbbeyfordVillagePlaza` flush (0 overlap)!
    // Road triangles directly under the hero stone bridge (`|bridgeLocalX| <= 5.50`) are placed in a separate
    // mesh `SouthGravelLaneBridgeSpan` so loading `WalkableCotswoldBridge.glb` hides the duplicate road cleanly!
    const laneSteps = lowPoly ? 92 : 148;
    const laneZ0 = COURTYARD_SOUTH_WALL_Z + 0.10;
    const laneZ1 = 143.75;
    const laneVerts: number[] = [];
    const laneUvs: number[] = [];
    const laneMainIndices: number[] = [];
    const laneBridgeSpanIndices: number[] = [];
    const rowBridgeLocalX: number[] = [];
    let arcLen = 0;
    let prevCx = getSouthLaneCenterX(laneZ0);
    let prevZ = laneZ0;

    for (let i = 0; i <= laneSteps; i++) {
      const t = i / laneSteps;
      const wz = laneZ0 + (laneZ1 - laneZ0) * t;
      const lcx = getSouthLaneCenterX(wz);
      const lcxNext = getSouthLaneCenterX(wz + 0.4);
      const tangentX = lcxNext - lcx;
      const tangentZ = 0.4;
      const invLen = 1 / Math.hypot(tangentX, tangentZ);
      // Right normal perpendicular to lane direction
      const nx = tangentZ * invLen;
      const nz = -tangentX * invLen;
      if (i > 0) {
        arcLen += Math.hypot(lcx - prevCx, wz - prevZ);
      }
      prevCx = lcx;
      prevZ = wz;
      const blCenter = worldToAbbeyBridgeLocal(lcx, wz);
      rowBridgeLocalX.push(blCenter.lx);

      // Lane begins 5.4m wide at the South Gate, matches the 5.2m bridge portals smoothly, and holds a generous 4.5m village lane width through the 4.84m Lychgate!
      const baseHalfW = wz >= 122.0 ? 2.25 : 2.70 - Math.min(1, (wz - laneZ0) / 74.0) * 0.48;
      const absBridgeLx = Math.abs(blCenter.lx);
      const portalBlend =
        absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM
          ? 1 -
            Math.min(
              1,
              Math.max(0, (absBridgeLx - ABBEY_VALLEY_BRIDGE.halfSpanX) / ABBEY_VALLEY_BRIDGE.approachBlendM)
            )
          : 0;
      const bridgeTargetHalfW =
        absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX
          ? getAbbeyBridgeInnerHalfWidthZ(blCenter.lx) - 0.06
          : ABBEY_VALLEY_BRIDGE.wingInnerHalfWidthZ - 0.06;
      const halfW = baseHalfW * (1 - portalBlend) + bridgeTargetHalfW * portalBlend;
      const crossOffsets = [-halfW, -halfW * 0.42, 0, halfW * 0.42, halfW];
      for (let c = 0; c < crossOffsets.length; c++) {
        const off = crossOffsets[c];
        // Start square to the flagstones, 10 mm under their far edge at Z 39.20.
        const px = i === 0 ? off : lcx + nx * off;
        const pz = i === 0 ? COURTYARD_SOUTH_WALL_Z + 0.19 : wz + nz * off;
        const crown = c === 0 || c === 4 ? 0.018 : c === 2 ? 0.052 : 0.040;
        let py: number;
        if (i === 0) {
          py = 0.004;
        } else {
          const bl = worldToAbbeyBridgeLocal(px, pz);
          const terrainHere = getOuterCountrysideY(px, pz);
          if (Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM) {
            // Exact match to Phase 2 walkable bridge deck & 6 m smooth approach ramps!
            const edgeDrop =
              Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.4
                ? 0.004
                : c === 0 || c === 4
                  ? 0.018
                  : 0.004;
            py = sampleAbbeyValleySurface(px, pz).y - edgeDrop;
            // On approach ramps outside the masonry span, guarantee gravel stays strictly above hillside terrain (eliminates south bridge green patch!)
            if (Math.abs(bl.lx) > ABBEY_VALLEY_BRIDGE.halfSpanX + 0.15) {
              const minAboveTerrain = terrainHere + (c === 0 || c === 4 ? 0.024 : 0.044);
              if (py < minAboveTerrain) py = minAboveTerrain;
            }
          } else {
            py = terrainHere + crown;
          }
        }
        laneVerts.push(px, py, pz);
        laneUvs.push((off + halfW) * 0.42, arcLen * 0.42);
      }
      if (i < laneSteps) {
        const row0 = i * 5;
        const row1 = (i + 1) * 5;
        const nextWz = laneZ0 + (laneZ1 - laneZ0) * ((i + 1) / laneSteps);
        const nextLx = worldToAbbeyBridgeLocal(getSouthLaneCenterX(nextWz), nextWz).lx;
        const midLx = (rowBridgeLocalX[i]! + nextLx) * 0.5;
        const targetIdx =
          Math.abs(midLx) <= ABBEY_VALLEY_BRIDGE.halfSpanX - 0.1 ? laneBridgeSpanIndices : laneMainIndices;
        for (let c = 0; c < 4; c++) {
          // Wind the crown upward so the lane is visible from above.
          targetIdx.push(row0 + c, row1 + c, row0 + c + 1);
          targetIdx.push(row0 + c + 1, row1 + c, row1 + c + 1);
        }
      }
    }
    const laneGeo = trackGeo(new THREE.BufferGeometry());
    laneGeo.setAttribute('position', new THREE.Float32BufferAttribute(laneVerts, 3));
    laneGeo.setAttribute('uv', new THREE.Float32BufferAttribute(laneUvs, 2));
    laneGeo.setIndex(laneMainIndices);
    laneGeo.computeVertexNormals();
    const laneMesh = new THREE.Mesh(laneGeo, gravelMat);
    laneMesh.name = 'SouthGravelLane';
    laneMesh.receiveShadow = !lowPoly;
    rootGroup.add(laneMesh);

    if (laneBridgeSpanIndices.length > 0) {
      const bridgeRoadGeo = trackGeo(new THREE.BufferGeometry());
      bridgeRoadGeo.setAttribute('position', new THREE.Float32BufferAttribute(laneVerts, 3));
      bridgeRoadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(laneUvs, 2));
      bridgeRoadGeo.setIndex(laneBridgeSpanIndices);
      bridgeRoadGeo.computeVertexNormals();
      southLaneBridgeSpanMesh = new THREE.Mesh(bridgeRoadGeo, gravelMat);
      southLaneBridgeSpanMesh.name = 'SouthGravelLaneBridgeSpan';
      southLaneBridgeSpanMesh.receiveShadow = !lowPoly;
      rootGroup.add(southLaneBridgeSpanMesh);
    }

    // Phase 3 Abbeyford Village Green Gravel Plaza: ONE unified smooth SDF boundary-projected mesh
    // (`sampleAbbeyfordVillagePlazaSdf`) — ZERO jagged voxel stairsteps, ZERO gravel bleed onto
    // The Sun & Owl porch, and 100% flush with `CotswoldPathEdging.glb` kerbs & lawn exclusions!
    {
      const minX = 1.6;
      const maxX = 20.8;
      const minZ = laneZ1; // Starts at exact Z = 143.75 where SouthGravelLane ends — zero overlap!
      const maxZ = 158.35;
      const cols = lowPoly ? 30 : 56;
      const rows = lowPoly ? 24 : 44;
      const dx = (maxX - minX) / cols;
      const dz = (maxZ - minZ) / rows;

      const cellFilled: boolean[] = new Array(cols * rows).fill(false);
      for (let r = 0; r < rows; r++) {
        const cz = minZ + (r + 0.5) * dz;
        for (let c = 0; c < cols; c++) {
          const cx = minX + (c + 0.5) * dx;
          cellFilled[r * cols + c] = sampleAbbeyfordVillagePlazaSdf(cx, cz) <= 0;
        }
      }

      const isCell = (c: number, r: number): boolean =>
        c >= 0 && c < cols && r >= 0 && r < rows && cellFilled[r * cols + c];

      const vCols = cols + 1;
      const vRows = rows + 1;
      const verts: number[] = [];
      const uvs: number[] = [];
      const epsGrad = 0.04;
      const maxSnap = Math.min(dx, dz) * 0.36;
      for (let r = 0; r < vRows; r++) {
        const baseZ = minZ + r * dz;
        for (let c = 0; c < vCols; c++) {
          const baseX = minX + c * dx;
          const nCount =
            (isCell(c - 1, r - 1) ? 1 : 0) +
            (isCell(c, r - 1) ? 1 : 0) +
            (isCell(c - 1, r) ? 1 : 0) +
            (isCell(c, r) ? 1 : 0);

          // Project exposed boundary vertices smoothly onto `sdf = 0` so edges read as clean curves!
          // Keep the North lane seam (`r === 0`) anchored strictly at `z = laneZ1` so it joins `SouthGravelLane` seamlessly!
          let wx = baseX;
          let wz = baseZ;
          if (nCount > 0 && nCount < 4) {
            for (let it = 0; it < 2; it++) {
              const d = sampleAbbeyfordVillagePlazaSdf(wx, wz);
              const gx =
                (sampleAbbeyfordVillagePlazaSdf(wx + epsGrad, wz) -
                  sampleAbbeyfordVillagePlazaSdf(wx - epsGrad, wz)) /
                (2 * epsGrad);
              const gz =
                (sampleAbbeyfordVillagePlazaSdf(wx, wz + epsGrad) -
                  sampleAbbeyfordVillagePlazaSdf(wx, wz - epsGrad)) /
                (2 * epsGrad);
              const g2 = gx * gx + gz * gz;
              if (g2 < 1e-6) break;
              const step = Math.max(-maxSnap * 0.72, Math.min(maxSnap * 0.72, -d / g2));
              wx += gx * step;
              if (r > 0) wz += gz * step;
            }
            wx = Math.max(baseX - maxSnap, Math.min(baseX + maxSnap, wx));
            if (r > 0) wz = Math.max(baseZ - maxSnap, Math.min(baseZ + maxSnap, wz));
          }

          const atNorthLaneJoin = r === 0 && wx >= 6.95 && wx <= 11.58;
          const lift = atNorthLaneJoin ? 0.038 : nCount === 4 ? 0.034 : 0.016;
          verts.push(wx, getOuterCountrysideY(wx, wz) + lift, wz);
          uvs.push(wx * 0.42, wz * 0.42);
        }
      }

      const triUpNy = (ia: number, ib: number, ic: number): number => {
        const ax = verts[ia * 3];
        const az = verts[ia * 3 + 2];
        const bx = verts[ib * 3];
        const bz = verts[ib * 3 + 2];
        const cx = verts[ic * 3];
        const cz = verts[ic * 3 + 2];
        return (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
      };

      const idxs: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (!cellFilled[r * cols + c]) continue;
          const v00 = r * vCols + c;
          const v10 = v00 + 1;
          const v01 = (r + 1) * vCols + c;
          const v11 = v01 + 1;
          // Strictly upward-wound (+Y normal) triangles — choose whichever quad diagonal avoids boundary concavity!
          const minDiagA = Math.min(triUpNy(v00, v01, v10), triUpNy(v10, v01, v11));
          const minDiagB = Math.min(triUpNy(v00, v01, v11), triUpNy(v00, v11, v10));
          if (minDiagA >= minDiagB) {
            if (triUpNy(v00, v01, v10) > 1e-5) idxs.push(v00, v01, v10);
            if (triUpNy(v10, v01, v11) > 1e-5) idxs.push(v10, v01, v11);
          } else {
            if (triUpNy(v00, v01, v11) > 1e-5) idxs.push(v00, v01, v11);
            if (triUpNy(v00, v11, v10) > 1e-5) idxs.push(v00, v11, v10);
          }
        }
      }

      const plazaGeo = trackGeo(new THREE.BufferGeometry());
      plazaGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      plazaGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      plazaGeo.setIndex(idxs);
      plazaGeo.computeVertexNormals();
      const plazaMesh = new THREE.Mesh(plazaGeo, gravelMat);
      plazaMesh.name = 'AbbeyfordVillagePlaza';
      plazaMesh.receiveShadow = !lowPoly;
      rootGroup.add(plazaMesh);
    }

    // Winding Gravel Footpath branching off the South lane near Z = 47 through both oak pasture gates to Brook Cottage sill!
    const pathCurve = new THREE.CatmullRomCurve3(
      COTTAGE_FOOTPATH_WAYPOINTS.map(([px, pz]) => new THREE.Vector3(px, 0, pz)),
      false,
      'centripetal',
      0.5
    );
    const pathSteps = lowPoly ? 36 : 64;
    const pathVerts: number[] = [];
    const pathUvs: number[] = [];
    const pathIndices: number[] = [];
    let pathArc = 0;
    let prevPathPt = pathCurve.getPoint(0);
    for (let i = 0; i <= pathSteps; i++) {
      const u = i / pathSteps;
      const pt = pathCurve.getPoint(u);
      const tan = pathCurve.getTangent(u);
      const invT = 1 / Math.max(1e-5, Math.hypot(tan.x, tan.z));
      const tx = tan.x * invT;
      const tz = tan.z * invT;
      // Right-hand perpendicular normal in XZ so winding (r0+c, r0+c+1, r1+c) always faces +Y!
      const nx = -tz;
      const nz = tx;
      if (i > 0) {
        pathArc += Math.hypot(pt.x - prevPathPt.x, pt.z - prevPathPt.z);
      }
      prevPathPt = pt;
      const pHalfW = i === 0 ? 1.5 : u > 0.72 ? 0.88 : 1.08;
      const offs = [-pHalfW, 0, pHalfW];
      for (let c = 0; c < offs.length; c++) {
        const off = offs[c]!;
        const vx = pt.x + nx * off;
        const vz = pt.z + nz * off;
        const baseY = getOuterCountrysideY(vx, vz);
        // Generous crowned gravel lift clears coarse hillside terrain triangles cleanly (`0.062m` center / `0.036m` rim),
        // feathering down flush to meet Brook Cottage's outer flagstone sill (`-1.500 m`) on the final steps!
        const sillFade = i >= pathSteps - 4 ? (pathSteps - i) / 4 : 1;
        const edgeLift = 0.010 + 0.026 * sillFade;
        const centerLift = 0.012 + 0.050 * sillFade;
        const lift = c === 1 ? centerLift : edgeLift;
        pathVerts.push(vx, baseY + lift, vz);
        pathUvs.push((off + pHalfW) * 0.45, pathArc * 0.45);
      }
      if (i < pathSteps) {
        const r0 = i * 3;
        const r1 = (i + 1) * 3;
        for (let c = 0; c < 2; c++) {
          pathIndices.push(r0 + c, r0 + c + 1, r1 + c);
          pathIndices.push(r0 + c + 1, r1 + c + 1, r1 + c);
        }
      }
    }
    const pathGeo = trackGeo(new THREE.BufferGeometry());
    pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(pathVerts, 3));
    pathGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pathUvs, 2));
    pathGeo.setIndex(pathIndices);
    pathGeo.computeVertexNormals();
    const pathMesh = new THREE.Mesh(pathGeo, gravelMat);
    pathMesh.name = 'CottageFootpath';
    pathMesh.receiveShadow = !lowPoly;
    rootGroup.add(pathMesh);
  }

  // Sunlit Weathered Cotswold Limestone Flagstone Processional Terrace, Fountain Plaza & 360° Abbey Cloister Walk!
  // STRICTLY NON-OVERLAPPING (100% DISJOINT RECTANGLES AT y = 0.005) — ZERO MOBILE Z-FIGHTING FLICKER!
  const COURTYARD_FLAGSTONE_TILES_PER_METER = 0.28;
  const flagstoneParts: THREE.BufferGeometry[] = [];
  // 1. North Entrance Porch Terrace (`x = [-5.8..5.8], z = [3.80..9.20]`)
  pushBox(flagstoneParts, -5.8, 5.8, -0.06, 0.005, 3.80, 9.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 2. North Axial Walk (`x = [-3.2..3.2], z = [9.20..17.80]`)
  pushBox(flagstoneParts, -3.2, 3.2, -0.06, 0.005, 9.20, 17.80, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 3. Central East-West Cross-Walk strictly between West & East Cloisters (`x = [-14.8..14.8], z = [17.80..22.20]`)
  pushBox(flagstoneParts, -14.8, 14.8, -0.06, 0.005, 17.80, 22.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 4. Outer West & East Cross-Walk Stubs (`x = [-20.8..-18.2]` & `[18.2..20.8], z = [17.80..22.20]`)
  pushBox(flagstoneParts, -20.8, -18.2, -0.06, 0.005, 17.80, 22.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, 18.2, 20.8, -0.06, 0.005, 17.80, 22.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 5. South Axial Walk split cleanly BEFORE and AFTER South Cloister (`z = [22.20..32.80]` & `[36.20..39.20]`)
  pushBox(flagstoneParts, -3.2, 3.2, -0.06, 0.005, 22.20, 32.80, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, -3.2, 3.2, -0.06, 0.005, 36.20, 39.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 6. West & East Full-Length Cloister Walks (`z = [-43.20..36.20]`)
  pushBox(flagstoneParts, -18.2, -14.8, -0.06, 0.005, -43.20, 36.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, 14.8, 18.2, -0.06, 0.005, -43.20, 36.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 7. North & South Cloister Walks strictly between East/West Cloisters (`x = [-14.8..14.8]`)
  pushBox(flagstoneParts, -14.8, 14.8, -0.06, 0.005, -43.20, -39.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // Dedicated recessed stone bench alcove behind the North Cloister walk so `north-apse` bench never crowds the path!
  pushBox(flagstoneParts, -1.65, 1.65, -0.06, 0.005, -44.20, -43.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, -14.8, 14.8, -0.06, 0.005, 32.80, 36.20, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // 8. Widened Octagonal Limestone Fountain Plaza Dais (`r = 7.35m` seats all 4 fountain benches generously with >= 1.4m aisles!)
  {
    const plaza = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(7.35, 7.46, 0.074, 8),
      COURTYARD_FLAGSTONE_TILES_PER_METER
    );
    plaza.rotateY(Math.PI / 8);
    plaza.translate(COURTYARD_FOUNTAIN.x, -0.023, COURTYARD_FOUNTAIN.z); // top = -0.023 + 0.037 = +0.014m!
    flagstoneParts.push(plaza);
  }

  const flagstoneGeo = trackGeo(mergeStaticGeometries(flagstoneParts));
  for (const p of flagstoneParts) p.dispose();
  const flagstoneMesh = new THREE.Mesh(flagstoneGeo, courtyardFlagstoneMat);
  flagstoneMesh.receiveShadow = !lowPoly;
  rootGroup.add(flagstoneMesh);

  // Crisp Hand-Raked Cotswold Pea-Gravel Garden Terraces (`y = -0.008m`, strictly split around every flagstone strip!)
  const gravelParts: THREE.BufferGeometry[] = [];
  pushGroundSlab(gravelParts, -14.8, -3.2, 9.20, 17.80, -0.008, 0.56); // NW Parterre surround
  pushGroundSlab(gravelParts, 3.2, 14.8, 9.20, 17.80, -0.008, 0.56); // NE Parterre surround
  pushGroundSlab(gravelParts, -14.8, -3.2, 22.20, 32.80, -0.008, 0.56); // SW Parterre surround
  pushGroundSlab(gravelParts, 3.2, 14.8, 22.20, 32.80, -0.008, 0.56); // SE Parterre surround
  pushGroundSlab(gravelParts, -14.8, 14.8, -39.20, -35.35, -0.008, 0.56); // North Apse gravel terrace
  const gravelGeo = trackGeo(mergeStaticGeometries(gravelParts));
  for (const p of gravelParts) p.dispose();
  const gravelMesh = new THREE.Mesh(gravelGeo, gravelMat);
  gravelMesh.receiveShadow = !lowPoly;
  rootGroup.add(gravelMesh);

  // ── C. Merged Masonry, Trim, Wood, Wrought Iron, Brass, Soil & Boxwood Architecture ─────────
  const ashlarParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const oakParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const hedgeCoreParts: THREE.BufferGeometry[] = [];
  const soilParts: THREE.BufferGeometry[] = [];

  // 1. Walled Gothic Abbey Enclosure (`x = ±21.0m`, `z = -44.0m .. +39.0m`, height `3.60m`)
  {
    const W_H = 3.55;
    const W_T = 0.56;
    const HX = COURTYARD_WALL_HALF_X;
    const SZ = COURTYARD_SOUTH_WALL_Z;
    const NZ = COURTYARD_NORTH_WALL_Z;

    // West & East full-length boundary walls (`z = -44 .. +39m`)
    for (const sgn of [-1, 1] as const) {
      const x0 = sgn === 1 ? HX : -(HX + W_T);
      const x1 = sgn === 1 ? HX + W_T : -HX;
      pushBox(ashlarParts, x0, x1, 0, W_H, NZ - W_T, SZ + W_T);
      // Bevelled weathered limestone coping cap along top of wall
      pushBox(trimParts, x0 - 0.12, x1 + 0.12, W_H, W_H + 0.18, NZ - W_T - 0.1, SZ + W_T + 0.1);
      // Stepped garden wall buttress piers & carved stone finials every ~7.5m
      for (let wz = NZ + 2.0; wz <= SZ - 2.0; wz += 7.4) {
        const px0 = sgn === 1 ? HX - 0.34 : -(HX + W_T + 0.18);
        const px1 = sgn === 1 ? HX + W_T + 0.18 : -(HX - 0.34);
        pushBox(ashlarParts, px0, px1, 0, W_H + 0.35, wz - 0.42, wz + 0.42);
        pushBox(trimParts, px0 - 0.08, px1 + 0.08, W_H + 0.35, W_H + 0.52, wz - 0.50, wz + 0.50);
        const orb = new THREE.SphereGeometry(0.22, lowPoly ? 6 : 10, 8);
        orb.translate(sgn * (HX + 0.14), W_H + 0.72, wz);
        trimParts.push(orb);
      }
    }

    // North Orchard boundary wall (`z = -44.0m`, `x = -21..+21m`)
    pushBox(ashlarParts, -HX, HX, 0, W_H, NZ - W_T, NZ);
    pushBox(trimParts, -HX - 0.12, HX + 0.12, W_H, W_H + 0.18, NZ - W_T - 0.12, NZ + 0.12);
    for (let wx = -15.0; wx <= 15.0; wx += 7.5) {
      pushBox(ashlarParts, wx - 0.42, wx + 0.42, 0, W_H + 0.35, NZ - W_T - 0.15, NZ + 0.34);
      pushBox(trimParts, wx - 0.50, wx + 0.50, W_H + 0.35, W_H + 0.52, NZ - W_T - 0.22, NZ + 0.42);
      const orb = new THREE.SphereGeometry(0.22, lowPoly ? 6 : 10, 8);
      orb.translate(wx, W_H + 0.72, NZ - 0.12);
      trimParts.push(orb);
    }

    // South Courtyard boundary wall split cleanly around the `6.4m` Ornate Wrought-Iron Vista Gate (`|x| = 3.2..21.0m`)!
    const GATE_HW = 3.20;
    for (const sgn of [-1, 1] as const) {
      const wx0 = sgn === 1 ? GATE_HW : -HX;
      const wx1 = sgn === 1 ? HX : -GATE_HW;
      pushBox(ashlarParts, wx0, wx1, 0, W_H, SZ, SZ + W_T);
      pushBox(trimParts, wx0 - 0.10, wx1 + 0.10, W_H, W_H + 0.18, SZ - 0.12, SZ + W_T + 0.12);
      for (const bx of [sgn * 9.5, sgn * 15.8]) {
        pushBox(ashlarParts, bx - 0.42, bx + 0.42, 0, W_H + 0.35, SZ - 0.34, SZ + W_T + 0.15);
        pushBox(trimParts, bx - 0.50, bx + 0.50, W_H + 0.35, W_H + 0.52, SZ - 0.42, SZ + W_T + 0.22);
      }
      // Monumental Gate Piers framing the South Wrought-Iron Vista Gate (`|x| = 3.20m`, `h = 4.65m`)
      const gx = sgn * (GATE_HW + 0.46);
      pushBox(ashlarParts, gx - 0.52, gx + 0.52, 0, 4.35, SZ - 0.48, SZ + W_T + 0.48);
      pushBox(trimParts, gx - 0.64, gx + 0.64, 0, 0.55, SZ - 0.58, SZ + W_T + 0.58);
      pushBox(trimParts, gx - 0.64, gx + 0.64, 4.35, 4.62, SZ - 0.58, SZ + W_T + 0.58);
      const gateOrb = new THREE.SphereGeometry(0.34, lowPoly ? 8 : 12, 10);
      gateOrb.translate(gx, 4.96, SZ + W_T * 0.5);
      trimParts.push(gateOrb);
    }

    // 1b. Fixed South Gate Hardware: Pier Hinge Pintle Brackets, Flush GroundSocket, & Warm Inward Pier Lanterns
    const gZ = SOUTH_GATE_SPEC.gatePlaneZ; // 39.28m (SZ + W_T * 0.5)
    for (const sgn of [-1, 1] as const) {
      const pierFaceX = sgn * (GATE_HW - 0.06); // ±3.14m (inner ashlar shaft face; plinth inner face is ±3.02m for y <= 0.55m)
      const hingeX = sgn === 1 ? SOUTH_GATE_SPEC.leftHinge[0] : SOUTH_GATE_SPEC.rightHinge[0]; // ±2.90m
      // Vertical forged-iron jamb strap mounted flush on inner stone pier face (above the 0.55m plinth!)
      pushBox(
        ironParts,
        Math.min(pierFaceX, pierFaceX - sgn * 0.036),
        Math.max(pierFaceX, pierFaceX - sgn * 0.036),
        0.58,
        3.12,
        gZ - 0.068,
        gZ + 0.068,
        0.5
      );
      // Three forged-iron hinge pintle arms bridging pier shaft (±3.14m) cleanly to hinge axis (±2.90m)
      for (const hy of [0.64, 1.55, 2.95]) {
        pushBox(
          ironParts,
          Math.min(hingeX, pierFaceX),
          Math.max(hingeX, pierFaceX),
          hy - 0.042,
          hy + 0.042,
          gZ - 0.042,
          gZ + 0.042,
          0.5
        );
        const pintle = new THREE.CylinderGeometry(0.046, 0.046, 0.16, 8);
        pintle.translate(hingeX, hy, gZ);
        ironParts.push(pintle);
        const cap = new THREE.SphereGeometry(0.048, 8, 6);
        cap.translate(hingeX, hy + 0.095, gZ);
        brassParts.push(cap);
      }

      // Warm Inward-Facing Medieval Wrought-Iron Pier Lanterns mounted on South Gate Piers (`±3.66, 3.09, 38.18`)
      const gx = sgn * (GATE_HW + 0.46);
      const pierFrontZ = SZ - 0.48; // 38.52m
      const lanternZ = pierFrontZ - 0.34; // 38.18m
      pushBox(ironParts, gx - 0.075, gx + 0.075, 2.86, 3.44, pierFrontZ - 0.04, pierFrontZ + 0.01, 0.5);
      pushBox(ironParts, gx - 0.028, gx + 0.028, 3.30, 3.36, lanternZ - 0.02, pierFrontZ, 0.5);
      // Diagonal forged brace supporting the lantern bracket
      const brace = new THREE.CylinderGeometry(0.020, 0.020, 0.42, 6);
      brace.rotateX(-Math.PI * 0.28);
      brace.translate(gx, 3.10, (lanternZ + pierFrontZ) * 0.5);
      ironParts.push(brace);
      // Hexagonal wrought-iron lantern hood, finial & base cup
      const hood = new THREE.ConeGeometry(0.175, 0.19, 6);
      hood.translate(gx, 3.34, lanternZ);
      ironParts.push(hood);
      const hoodFinial = new THREE.SphereGeometry(0.038, 8, 6);
      hoodFinial.translate(gx, 3.45, lanternZ);
      brassParts.push(hoodFinial);
      const lanternBase = new THREE.CylinderGeometry(0.13, 0.085, 0.08, 6);
      lanternBase.translate(gx, 2.89, lanternZ);
      ironParts.push(lanternBase);
      for (let ri = 0; ri < 4; ri++) {
        const ang = (ri / 4) * Math.PI * 2 + Math.PI * 0.25;
        const rib = new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5);
        rib.translate(gx + Math.cos(ang) * 0.125, 3.09, lanternZ + Math.sin(ang) * 0.125);
        ironParts.push(rib);
      }
    }

    // Flush GroundSocket embedded in the threshold pavement directly below the Right wing DropBolt (`-0.090, 0, 39.28`)
    const socketX = SOUTH_GATE_SPEC.dropBoltTipLocked[0];
    pushBox(ironParts, socketX - 0.072, socketX + 0.072, -0.002, 0.011, gZ - 0.072, gZ + 0.072, 0.5);
    const socketRing = new THREE.CylinderGeometry(0.036, 0.040, 0.014, 12);
    socketRing.translate(socketX, 0.007, gZ);
    brassParts.push(socketRing);
  }

  // Warm Frosted-Amber Pier Lantern Glass Cores (static, zero extra GPU lights!)
  const pierLanternGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd592,
      emissive: 0xffa63d,
      emissiveIntensity: 0.92,
      roughness: 0.34,
      metalness: 0.05,
    })
  );
  const darkRecessMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0d10,
      roughness: 0.92,
      metalness: 0.15,
    })
  );
  {
    const SZ = COURTYARD_SOUTH_WALL_Z;
    const lanternGlassParts: THREE.BufferGeometry[] = [];
    for (const sgn of [-1, 1] as const) {
      const glass = new THREE.CylinderGeometry(0.112, 0.095, 0.30, 6);
      glass.translate(sgn * (3.20 + 0.46), 3.09, SZ - 0.82);
      lanternGlassParts.push(glass);
    }
    const lanternGlassGeo = trackGeo(mergeStaticGeometries(lanternGlassParts));
    for (const p of lanternGlassParts) p.dispose();
    const lanternGlassMesh = new THREE.Mesh(lanternGlassGeo, pierLanternGlassMat);
    lanternGlassMesh.name = 'SouthGatePierLanternGlass';
    rootGroup.add(lanternGlassMesh);

    const groundSocketBore = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 10)), darkRecessMat);
    groundSocketBore.name = 'GroundSocket';
    groundSocketBore.position.set(SOUTH_GATE_SPEC.dropBoltTipLocked[0], 0.008, SOUTH_GATE_SPEC.gatePlaneZ);
    rootGroup.add(groundSocketBore);
  }

  // 1c. Dynamic Articulated Two-Leaf South Gate (`SouthGateLeft` & `SouthGateRight`, NEVER merged into static arrays!)
  // Looking outward along +Z, viewer-left is +X (`SouthGateLeft`, holds LockCase/BrassPlate/Deadbolt);
  // viewer-right is -X (`SouthGateRight`, holds Receiver/DropBolt/LiftLever). Zero fixed center post!
  const southGateLeftGroup = new THREE.Group();
  southGateLeftGroup.name = 'SouthGateLeft';
  southGateLeftGroup.userData.dynamic = true;
  southGateLeftGroup.position.set(
    SOUTH_GATE_SPEC.leftHinge[0],
    SOUTH_GATE_SPEC.leftHinge[1],
    SOUTH_GATE_SPEC.leftHinge[2]
  );

  const southGateRightGroup = new THREE.Group();
  southGateRightGroup.name = 'SouthGateRight';
  southGateRightGroup.userData.dynamic = true;
  southGateRightGroup.position.set(
    SOUTH_GATE_SPEC.rightHinge[0],
    SOUTH_GATE_SPEC.rightHinge[1],
    SOUTH_GATE_SPEC.rightHinge[2]
  );

  const buildCompassStarMedallion = (
    targetBrass: THREE.BufferGeometry[],
    targetIron: THREE.BufferGeometry[],
    cx: number,
    cy: number
  ) => {
    // Forged-iron structural ring + gilded antique-brass 8-point compass star ornament (one independent star per wing!)
    const outerRing = new THREE.TorusGeometry(0.42, 0.028, 6, lowPoly ? 14 : 22);
    outerRing.translate(cx, cy, 0);
    targetIron.push(outerRing);

    const brassRim = new THREE.TorusGeometry(0.36, 0.020, 6, lowPoly ? 14 : 22);
    brassRim.translate(cx, cy, 0);
    targetBrass.push(brassRim);

    const innerRing = new THREE.TorusGeometry(0.15, 0.018, 6, lowPoly ? 10 : 16);
    innerRing.translate(cx, cy, 0);
    targetBrass.push(innerRing);

    const boss = new THREE.SphereGeometry(0.068, 8, 6);
    boss.scale(1.0, 1.0, 0.55);
    boss.translate(cx, cy, 0);
    targetBrass.push(boss);

    for (let si = 0; si < 8; si++) {
      const ang = (si * Math.PI) / 4;
      const isCardinal = si % 2 === 0;
      const rayLen = isCardinal ? 0.37 : 0.25;
      const rayRad = isCardinal ? 0.044 : 0.032;
      const ray = new THREE.ConeGeometry(rayRad, rayLen, 4);
      ray.scale(1.0, 1.0, 0.45);
      // ConeGeometry points +Y by default; shift base to origin then rotate around Z
      ray.translate(0, rayLen * 0.5 + 0.03, 0);
      ray.rotateZ(ang);
      ray.translate(cx, cy, 0);
      targetBrass.push(ray);
    }
  };

  const buildGateWingStaticGeometry = (side: 'left' | 'right') => {
    // Left wing extends from localX = 0 toward -X (`-2.88m`); Right wing extends from localX = 0 toward +X (`+2.88m`).
    const dir = side === 'left' ? -1 : 1;
    const L = SOUTH_GATE_SPEC.leafLengthM; // 2.88m
    const wingIron: THREE.BufferGeometry[] = [];
    const wingBrass: THREE.BufferGeometry[] = [];

    const xLo = Math.min(0, dir * L);
    const xHi = Math.max(0, dir * L);

    // Three split horizontal rails (`y = 0.22, 1.55, 2.95m`)
    for (const ry of [0.22, 1.55, 2.95]) {
      pushBox(wingIron, xLo, xHi, ry - 0.048, ry + 0.048, -0.044, 0.044, 0.5);
    }

    // Right leaf hand rest. Ties into the meeting stile behind the receiver.
    // Contact face z = 39.260 at closure. No separate material or draw call.
    if (side === 'right') {
      pushBox(wingIron, 2.38, 2.82, 1.06, 1.24, -0.020, 0.006, 0.5);
    }

    // Heavy outer hinge stile at localX = 0 (`±0.044m` thickness -> clears plinth at ±3.02m by > 7.5cm across 75° sweep!)
    pushBox(wingIron, Math.min(0, dir * 0.088), Math.max(0, dir * 0.088), 0.14, 3.06, -0.046, 0.046, 0.5);
    for (const hy of [0.64, 1.55, 2.95]) {
      const collar = new THREE.CylinderGeometry(0.056, 0.056, 0.11, 8);
      collar.translate(0, hy, 0);
      wingIron.push(collar);
    }

    // Heavy inner meeting stile at localX = dir * 2.88 (`40mm` center seam between leaves)
    const meetX0 = Math.min(dir * (L - 0.092), dir * L);
    const meetX1 = Math.max(dir * (L - 0.092), dir * L);
    pushBox(wingIron, meetX0, meetX1, 0.14, 3.92, -0.046, 0.046, 0.5);
    const meetFinial = new THREE.ConeGeometry(0.064, 0.22, 6);
    meetFinial.translate(dir * (L - 0.046), 4.03, 0);
    wingBrass.push(meetFinial);

    // Exact de Casteljau half-arch overthrow for this leaf ONLY (clean vertical seam at center — zero continuous bridge!)
    const halfArch = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(dir * 0.02, 2.95, 0),
      new THREE.Vector3(dir * 1.45, 3.72, 0),
      new THREE.Vector3(dir * (L - 0.03), 3.72, 0)
    );
    wingIron.push(new THREE.TubeGeometry(halfArch, lowPoly ? 10 : 16, 0.060, 6, false));

    // Substantial forged-iron vertical pickets (`r = 0.036m` -> crisp zero-aliasing silhouette!) with brass spear finials
    const leafPickets = lowPoly ? 6 : 8;
    for (let pi = 1; pi <= leafPickets; pi++) {
      const frac = pi / (leafPickets + 1);
      const distFromHinge = 0.18 + frac * (L - 0.42);
      const lx = dir * distFromHinge;
      // Evaluate smooth quadratic arch height at `u = distFromHinge / L`
      const u = Math.min(1, distFromHinge / L);
      const archY = (1 - u) * (1 - u) * 2.95 + 2 * (1 - u) * u * 3.72 + u * u * 3.72;
      const topY = archY + 0.16;

      // Skip picket middle through the circular compass star medallion (`|dist - 1.44| < 0.34`) & LockCase (`left`, `dist > 2.42`)
      const inStar = Math.abs(distFromHinge - 1.44) < 0.34;
      const inLock = side === 'left' && distFromHinge > 2.40;
      if (inLock) {
        // Lower stub below LockCase + upper bar above LockCase
        const loBar = new THREE.CylinderGeometry(0.034, 0.034, 0.84 - 0.16, 6);
        loBar.translate(lx, 0.16 + (0.84 - 0.16) * 0.5, 0);
        wingIron.push(loBar);
        const hiBar = new THREE.CylinderGeometry(0.034, 0.034, topY - 1.36, 6);
        hiBar.translate(lx, 1.36 + (topY - 1.36) * 0.5, 0);
        wingIron.push(hiBar);
      } else if (inStar) {
        const loBar = new THREE.CylinderGeometry(0.034, 0.034, 1.84 - 0.16, 6);
        loBar.translate(lx, 0.16 + (1.84 - 0.16) * 0.5, 0);
        wingIron.push(loBar);
        const hiBar = new THREE.CylinderGeometry(0.034, 0.034, topY - 2.66, 6);
        hiBar.translate(lx, 2.66 + (topY - 2.66) * 0.5, 0);
        wingIron.push(hiBar);
      } else {
        const bar = new THREE.CylinderGeometry(0.036, 0.036, topY - 0.16, 6);
        bar.translate(lx, 0.16 + (topY - 0.16) * 0.5, 0);
        wingIron.push(bar);
      }

      const spear = new THREE.ConeGeometry(0.052, 0.18, 6);
      spear.translate(lx, topY + 0.09, 0);
      wingBrass.push(spear);
    }

    // Separate gilded 8-point compass star medallion centered on this wing (`dist = 1.44m, y = 2.25m`)
    buildCompassStarMedallion(wingBrass, wingIron, dir * 1.44, 2.25);

    // Subtle scrolled lower wrought-iron dog-bar accents (`y = 0.22..0.95m`)
    for (let pi = 1; pi <= leafPickets; pi++) {
      const frac = pi / (leafPickets + 1);
      const dist = 0.18 + frac * (L - 0.42);
      if (side === 'left' && dist > 2.38) continue;
      const ring = new THREE.TorusGeometry(0.095, 0.016, 5, 10);
      ring.translate(dir * dist, 0.56, 0);
      wingIron.push(ring);
    }

    const ironGeo = trackGeo(mergeStaticGeometries(wingIron));
    for (const g of wingIron) g.dispose();
    const brassGeo = trackGeo(mergeStaticGeometries(wingBrass));
    for (const g of wingBrass) g.dispose();

    const ironMesh = new THREE.Mesh(ironGeo, sharedMats.forgedIronMat);
    ironMesh.name = side === 'left' ? 'SouthGateLeftIron' : 'SouthGateRightIron';
    ironMesh.castShadow = !lowPoly;
    ironMesh.receiveShadow = !lowPoly;

    const brassMesh = new THREE.Mesh(brassGeo, sharedMats.antiqueBrassMat);
    brassMesh.name = side === 'left' ? 'SouthGateLeftBrass' : 'SouthGateRightBrass';
    brassMesh.castShadow = !lowPoly;
    brassMesh.receiveShadow = !lowPoly;

    return { ironMesh, brassMesh };
  };

  // Assemble SouthGateLeft (+X wing, viewer-left): LockCase, BrassPlate (dia 0.30m @ +0.20,1.10,39.18), LockMouth, Deadbolt
  const leftWingMeshes = buildGateWingStaticGeometry('left');
  southGateLeftGroup.add(leftWingMeshes.ironMesh, leftWingMeshes.brassMesh);

  const lockLocalX = SOUTH_GATE_SPEC.lockFace[0] - SOUTH_GATE_SPEC.leftHinge[0]; // -2.70m
  const lockLocalY = SOUTH_GATE_SPEC.lockFace[1]; // 1.10m
  const lockLocalZ = SOUTH_GATE_SPEC.lockFace[2] - SOUTH_GATE_SPEC.leftHinge[2]; // -0.10m

  // Reinforced forged-iron LockCase mounted against the Left wing meeting edge
  const lockCaseGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.44, 0.52, 0.172), 0.6));
  const lockCaseMesh = new THREE.Mesh(lockCaseGeo, sharedMats.forgedIronMat);
  lockCaseMesh.name = 'LockCase';
  lockCaseMesh.position.set(-2.66, lockLocalY, 0);
  lockCaseMesh.castShadow = !lowPoly;
  lockCaseMesh.receiveShadow = !lowPoly;
  southGateLeftGroup.add(lockCaseMesh);

  // Ornate Circular Chased-Brass Escutcheon Plate (diameter 0.30m, front face flush at world Z = 39.18m facing -Z!)
  const brassPlateParts: THREE.BufferGeometry[] = [];
  const plateDisk = new THREE.CylinderGeometry(
    SOUTH_GATE_SPEC.lockPlateRadiusM,
    SOUTH_GATE_SPEC.lockPlateRadiusM,
    0.016,
    lowPoly ? 16 : 28
  );
  plateDisk.rotateX(Math.PI / 2);
  plateDisk.translate(lockLocalX, lockLocalY, lockLocalZ + 0.008); // front face at localZ = -0.100m
  brassPlateParts.push(plateDisk);
  const plateRim = new THREE.TorusGeometry(SOUTH_GATE_SPEC.lockPlateRadiusM - 0.008, 0.011, 6, lowPoly ? 16 : 28);
  plateRim.translate(lockLocalX, lockLocalY, lockLocalZ + 0.004);
  brassPlateParts.push(plateRim);
  for (let ri = 0; ri < 8; ri++) {
    const ang = (ri / 8) * Math.PI * 2;
    const stud = new THREE.SphereGeometry(0.010, 6, 5);
    stud.translate(lockLocalX + Math.cos(ang) * 0.122, lockLocalY + Math.sin(ang) * 0.122, lockLocalZ - 0.002);
    brassPlateParts.push(stud);
  }
  const brassPlateGeo = trackGeo(mergeStaticGeometries(brassPlateParts));
  for (const p of brassPlateParts) p.dispose();
  const brassPlateMesh = new THREE.Mesh(brassPlateGeo, sharedMats.antiqueBrassMat);
  brassPlateMesh.name = 'BrassPlate';
  brassPlateMesh.receiveShadow = !lowPoly;
  southGateLeftGroup.add(brassPlateMesh);

  // Recessed Keyhole Slot (`LockMouth`) centered at local (-2.70, 1.10, -0.101): circular barrel + downward ward slot!
  const lockMouthParts: THREE.BufferGeometry[] = [];
  const keyBore = new THREE.CylinderGeometry(0.015, 0.015, 0.012, 10);
  keyBore.rotateX(Math.PI / 2);
  keyBore.translate(lockLocalX, lockLocalY, lockLocalZ - 0.001);
  lockMouthParts.push(keyBore);
  const wardSlot = new THREE.BoxGeometry(0.012, 0.038, 0.012);
  wardSlot.translate(lockLocalX, lockLocalY - 0.022, lockLocalZ - 0.001);
  lockMouthParts.push(wardSlot);
  const lockMouthGeo = trackGeo(mergeStaticGeometries(lockMouthParts));
  for (const p of lockMouthParts) p.dispose();
  const lockMouthMesh = new THREE.Mesh(lockMouthGeo, darkRecessMat);
  lockMouthMesh.name = 'LockMouth';
  southGateLeftGroup.add(lockMouthMesh);

  // Exact world-aligned anchor for Phase 2 UseKey `kit.insert(lockTipTarget)`
  const lockTipTarget = new THREE.Object3D();
  lockTipTarget.name = 'LockTipTarget';
  lockTipTarget.position.set(lockLocalX, lockLocalY, lockLocalZ);
  southGateLeftGroup.add(lockTipTarget);

  // Sliding Horizontal Deadbolt on Left wing: tip travels +80mm from world X -0.050 (engaged) to +0.030 (retracted inside stile)
  const deadboltLen = 0.18;
  const deadboltLockedCenterX =
    SOUTH_GATE_SPEC.deadboltTipLocked[0] - SOUTH_GATE_SPEC.leftHinge[0] + deadboltLen * 0.5; // -2.860m
  const deadboltTravelX = SOUTH_GATE_SPEC.deadboltTipFree[0] - SOUTH_GATE_SPEC.deadboltTipLocked[0]; // +0.080m
  const deadboltMesh = new THREE.Mesh(
    trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(deadboltLen, 0.052, 0.044), 0.8)),
    sharedMats.antiqueBrassMat
  );
  deadboltMesh.name = 'Deadbolt';
  deadboltMesh.position.set(deadboltLockedCenterX, SOUTH_GATE_SPEC.deadboltTipLocked[1], 0);
  southGateLeftGroup.add(deadboltMesh);

  // Assemble SouthGateRight (-X wing, viewer-right): Receiver, DropBolt + waist-high LiftLever
  const rightWingMeshes = buildGateWingStaticGeometry('right');
  southGateRightGroup.add(rightWingMeshes.ironMesh, rightWingMeshes.brassMesh);

  // Deadbolt Receiver Box on Right wing meeting edge
  const receiverMesh = new THREE.Mesh(
    trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.15, 0.24, 0.15), 0.6)),
    sharedMats.forgedIronMat
  );
  receiverMesh.name = 'Receiver';
  receiverMesh.position.set(2.805, SOUTH_GATE_SPEC.deadboltTipLocked[1], 0);
  receiverMesh.receiveShadow = !lowPoly;
  southGateRightGroup.add(receiverMesh);

  const receiverSlot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.064, 0.056)), darkRecessMat);
  receiverSlot.position.set(2.874, SOUTH_GATE_SPEC.deadboltTipLocked[1], 0);
  southGateRightGroup.add(receiverSlot);

  // Vertical cane-bolt guide collars on Right wing at world X = -0.090 (`localX = +2.810`)
  const dropBoltLocalX = SOUTH_GATE_SPEC.dropBoltTipLocked[0] - SOUTH_GATE_SPEC.rightHinge[0]; // +2.810m
  const guideParts: THREE.BufferGeometry[] = [];
  for (const gy of [0.22, 0.72]) {
    const guide = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 8);
    guide.translate(dropBoltLocalX, gy, 0);
    guideParts.push(guide);
  }
  const guideGeo = trackGeo(mergeStaticGeometries(guideParts));
  for (const p of guideParts) p.dispose();
  const guideMesh = new THREE.Mesh(guideGeo, sharedMats.forgedIronMat);
  guideMesh.name = 'DropBoltGuides';
  southGateRightGroup.add(guideMesh);

  // Moving Vertical DropBolt + Waist-High LiftLever (`tip Y -0.085 -> +0.055`, lever @ world `(-0.090, 1.05, 39.18)`)
  const dropBoltGroup = new THREE.Group();
  dropBoltGroup.name = 'DropBolt';
  dropBoltGroup.position.set(dropBoltLocalX, 0, 0);
  const dropBoltTravelY = SOUTH_GATE_SPEC.dropBoltTipFree[1] - SOUTH_GATE_SPEC.dropBoltTipLocked[1]; // +0.140m

  const rodBottomY = SOUTH_GATE_SPEC.dropBoltTipLocked[1]; // -0.085m
  const leverY = SOUTH_GATE_SPEC.dropBoltLeverHandle[1]; // 1.05m
  const leverLocalZ = SOUTH_GATE_SPEC.dropBoltLeverHandle[2] - SOUTH_GATE_SPEC.rightHinge[2]; // -0.10m
  const rodLen = leverY + 0.02 - rodBottomY;
  const rodMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, rodLen, 8)),
    sharedMats.forgedIronMat
  );
  rodMesh.position.set(0, rodBottomY + rodLen * 0.5, 0);
  dropBoltGroup.add(rodMesh);

  const leverParts: THREE.BufferGeometry[] = [];
  const leverStem = new THREE.CylinderGeometry(0.016, 0.016, Math.abs(leverLocalZ), 8);
  leverStem.rotateX(Math.PI / 2);
  leverStem.translate(0, leverY, leverLocalZ * 0.5);
  leverParts.push(leverStem);
  const leverGrip = new THREE.CylinderGeometry(0.021, 0.021, 0.14, 8);
  leverGrip.rotateZ(Math.PI / 2);
  leverGrip.translate(-0.05, leverY, leverLocalZ);
  leverParts.push(leverGrip);
  const leverKnob = new THREE.SphereGeometry(0.026, 8, 6);
  leverKnob.translate(-0.12, leverY, leverLocalZ);
  leverParts.push(leverKnob);
  const leverGeo = trackGeo(mergeStaticGeometries(leverParts));
  for (const p of leverParts) p.dispose();
  const liftLeverMesh = new THREE.Mesh(leverGeo, sharedMats.antiqueBrassMat);
  liftLeverMesh.name = 'LiftLever';
  dropBoltGroup.add(liftLeverMesh);
  southGateRightGroup.add(dropBoltGroup);

  rootGroup.add(southGateLeftGroup, southGateRightGroup);

  const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  const setSouthGateState = (state: SouthGateRigState) => {
    if (state.deadboltRetract01 !== undefined) {
      deadboltMesh.position.x = deadboltLockedCenterX + clamp01(state.deadboltRetract01) * deadboltTravelX;
    }
    if (state.dropBoltLift01 !== undefined) {
      dropBoltGroup.position.y = clamp01(state.dropBoltLift01) * dropBoltTravelY;
    }
    if (state.leftOpen01 !== undefined) {
      southGateLeftGroup.rotation.y = clamp01(state.leftOpen01) * SOUTH_GATE_SPEC.leftOpenAngleRad || 0;
    }
    if (state.rightOpen01 !== undefined) {
      southGateRightGroup.rotation.y = clamp01(state.rightOpen01) * SOUTH_GATE_SPEC.rightOpenAngleRad || 0;
    }
  };
  setSouthGateState({ deadboltRetract01: 0, dropBoltLift01: 0, leftOpen01: 0, rightOpen01: 0 });

  // 2. Hero Central Carved Octagonal Stone Fountain (`COURTYARD_FOUNTAIN` at `(0, +20.0m)`)
  {
    const fx = COURTYARD_FOUNTAIN.x;
    const fz = COURTYARD_FOUNTAIN.z;
    const stepR = COURTYARD_FOUNTAIN.outerStepRadiusM; // 3.65m
    const outerR = COURTYARD_FOUNTAIN.basinOuterRadiusM; // 3.25m
    const innerR = COURTYARD_FOUNTAIN.basinInnerRadiusM; // 2.82m
    const rimY = COURTYARD_FOUNTAIN.basinRimY; // 0.72m

    // Broad octagonal stone step apron (`y = 0.01..0.145m`)
    const stepBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(stepR, stepR + 0.10, 0.14, 8), STONE_TILES_PER_METER);
    stepBase.rotateY(Math.PI / 8);
    stepBase.translate(fx, 0.075, fz);
    trimParts.push(stepBase);

    // Submerged carved limestone basin floor (`y = 0.14..0.24m`) visible softly under crystal-clear water!
    const basinFloor = applyMetricCylinderUvs(new THREE.CylinderGeometry(innerR + 0.05, innerR + 0.05, 0.10, 8), STONE_TILES_PER_METER);
    basinFloor.rotateY(Math.PI / 8);
    basinFloor.translate(fx, 0.19, fz);
    ashlarParts.push(basinFloor);

    // Continuous extruded hollow octagonal stone basin wall (`y = 0.145..0.670m`) + overhanging
    // octagonal stone coping ring (`y = 0.670..0.785m`) — ZERO mitered box overlap, ZERO Z-fighting!
    const basinWallRing = createHollowOctagonalRingGeometry(outerR, innerR, rimY - 0.195, STONE_TILES_PER_METER);
    basinWallRing.translate(fx, 0.145, fz);
    ashlarParts.push(basinWallRing);

    const basinCopingRing = createHollowOctagonalRingGeometry(
      outerR + 0.12,
      innerR - 0.10,
      0.115,
      STONE_TILES_PER_METER
    );
    basinCopingRing.translate(fx, rimY - 0.05, fz);
    trimParts.push(basinCopingRing);

    // Map the carving once in local coordinates, then face it outwards on each octagon face.
    const bird = applyCardinalBoxStoneUvs(
      createOdysseyBirdGeometry(0.404, 0.047, lowPoly),
      STONE_TILES_PER_METER
    );
    const medR = outerR * Math.cos(Math.PI / 8) - 0.002; // Seat 2 mm into the basin wall.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const med = i === 7 ? bird : bird.clone();
      med.rotateY(-a + Math.PI * 0.5);
      med.translate(fx + Math.cos(a) * medR, 0.41, fz + Math.sin(a) * medR);
      trimParts.push(med);
    }

    // Sculpted Fluted Pedestal + Two Scalloped Tiered Limestone Bowls + Carved Acanthus Finial (`y = 0.24..3.45m`)
    const pedBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.66, 0.86, 0.46, 8), STONE_TILES_PER_METER);
    pedBase.translate(fx, 0.45, fz);
    const pedShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.38, 0.52, 0.92, lowPoly ? 8 : 14), STONE_TILES_PER_METER);
    pedShaft.translate(fx, 1.12, fz);
    trimParts.push(pedBase, pedShaft);

    // Lower grand scalloped stone bowl (`y = 1.44..1.75m, r = 1.28m`) with clean arc-length stone UVs + carved gadroon flutes!
    const lowerBowlPts = [
      new THREE.Vector2(0.0, 1.44),
      new THREE.Vector2(0.45, 1.44),
      new THREE.Vector2(0.95, 1.54),
      new THREE.Vector2(1.28, 1.70),
      new THREE.Vector2(1.24, 1.75),
      new THREE.Vector2(1.12, 1.66),
      new THREE.Vector2(0.32, 1.58),
      new THREE.Vector2(0.0, 1.58),
    ];
    const lowerBowl = applyLatheStoneUvs(new THREE.LatheGeometry(lowerBowlPts, lowPoly ? 16 : 32), STONE_TILES_PER_METER);
    lowerBowl.translate(fx, 0, fz);
    trimParts.push(lowerBowl);

    // Carved radial gadroon/scallop relief ribs cradling the underside of the lower bowl!
    if (!lowPoly) {
      for (let gi = 0; gi < 16; gi++) {
        const ga = (gi / 16) * Math.PI * 2;
        const rib = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.042, 0.056, 0.68, 6), STONE_TILES_PER_METER);
        rib.rotateZ(-1.26);
        rib.rotateY(-ga);
        rib.translate(fx + Math.cos(ga) * 0.88, 1.55, fz + Math.sin(ga) * 0.88);
        trimParts.push(rib);
      }
    }

    // Upper slender pedestal & upper scalloped stone bowl (`y = 1.70..2.64m, r = 0.72m`)
    const upperShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.24, 0.34, 0.76, lowPoly ? 8 : 12), STONE_TILES_PER_METER);
    upperShaft.translate(fx, 2.04, fz);
    trimParts.push(upperShaft);
    const upperBowlPts = [
      new THREE.Vector2(0.0, 2.38),
      new THREE.Vector2(0.28, 2.38),
      new THREE.Vector2(0.58, 2.48),
      new THREE.Vector2(0.72, 2.60),
      new THREE.Vector2(0.68, 2.64),
      new THREE.Vector2(0.58, 2.55),
      new THREE.Vector2(0.18, 2.48),
      new THREE.Vector2(0.0, 2.48),
    ];
    const upperBowl = applyLatheStoneUvs(new THREE.LatheGeometry(upperBowlPts, lowPoly ? 14 : 28), STONE_TILES_PER_METER);
    upperBowl.translate(fx, 0, fz);
    trimParts.push(upperBowl);

    if (!lowPoly) {
      for (let gi = 0; gi < 12; gi++) {
        const ga = (gi / 12) * Math.PI * 2;
        const rib = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.030, 0.040, 0.42, 6), STONE_TILES_PER_METER);
        rib.rotateZ(-1.22);
        rib.rotateY(-ga);
        rib.translate(fx + Math.cos(ga) * 0.49, 2.47, fz + Math.sin(ga) * 0.49);
        trimParts.push(rib);
      }
    }

    // Crowning sculpted limestone urn & antique-brass spout finial (`y = 2.56..3.45m`)
    const topUrn = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.14, 0.22, 0.48, 10), STONE_TILES_PER_METER);
    topUrn.translate(fx, 2.78, fz);
    const topBud = new THREE.SphereGeometry(0.17, lowPoly ? 8 : 12, 8);
    topBud.scale(0.88, 1.48, 0.88);
    topBud.translate(fx, 3.16, fz);
    trimParts.push(topUrn, topBud);
    const brassNozzle = new THREE.ConeGeometry(0.06, 0.22, 8);
    brassNozzle.translate(fx, 3.38, fz);
    brassParts.push(brassNozzle);
  }

  // 3. Six Exact-Spec Carved Limestone & Weathered Oak Garden Benches (`seatY = 0.480m`)
  for (const bench of COURTYARD_BENCHES) {
    pushCarvedGardenBenchParts(bench, trimParts, oakParts, ironParts, brassParts);
  }

  // Helper: computes exact gently domed garden loam mound height inside any parterre bed (`0.14m -> 0.27m`)!
  const getParterreMoundY = (
    bed: (typeof COURTYARD_PARTERRE_BEDS)[number],
    x: number,
    z: number
  ): number => {
    const cx = (bed.minX + bed.maxX) * 0.5;
    const cz = (bed.minZ + bed.maxZ) * 0.5;
    const halfW = Math.max(0.5, (bed.maxX - bed.minX) * 0.5 - 0.24);
    const halfD = Math.max(0.5, (bed.maxZ - bed.minZ) * 0.5 - 0.24);
    const nx = Math.min(1, Math.abs(x - cx) / halfW);
    const nz = Math.min(1, Math.abs(z - cz) / halfD);
    const dome = Math.cos(nx * Math.PI * 0.5) * Math.cos(nz * Math.PI * 0.5);
    return 0.14 + Math.max(0, dome) * 0.14;
  };

  // 4. Four-Quadrant English Botanical Parterre Beds: Limestone Kerbs + Mounded Dark Garden Loam + Dappled Boxwood Hedges!
  for (const bed of COURTYARD_PARTERRE_BEDS) {
    const kerbH = 0.24;
    const kerbT = 0.22;
    pushBox(trimParts, bed.minX, bed.maxX, 0, kerbH, bed.minZ, bed.minZ + kerbT);
    pushBox(trimParts, bed.minX, bed.maxX, 0, kerbH, bed.maxZ - kerbT, bed.maxZ);
    pushBox(trimParts, bed.minX, bed.minX + kerbT, 0, kerbH, bed.minZ + kerbT, bed.maxZ - kerbT);
    pushBox(trimParts, bed.maxX - kerbT, bed.maxX, 0, kerbH, bed.minZ + kerbT, bed.maxZ - kerbT);

    // Gently domed rich dark English garden loam & cedar-bark mulch bed inside the limestone curbing (ZERO grey stone!)
    const soilW = bed.maxX - bed.minX - kerbT * 2 + 0.04;
    const soilD = bed.maxZ - bed.minZ - kerbT * 2 + 0.04;
    const soilCx = (bed.minX + bed.maxX) * 0.5;
    const soilCz = (bed.minZ + bed.maxZ) * 0.5;
    const soilGeo = new THREE.PlaneGeometry(soilW, soilD, lowPoly ? 4 : 8, lowPoly ? 4 : 8);
    soilGeo.rotateX(-Math.PI * 0.5);
    const sPos = soilGeo.attributes.position;
    const sUv = soilGeo.attributes.uv;
    for (let i = 0; i < sPos.count; i++) {
      const wx = soilCx + sPos.getX(i);
      const wz = soilCz + sPos.getZ(i);
      sPos.setY(i, getParterreMoundY(bed, wx, wz));
      sUv.setXY(i, (wx - bed.minX) * 0.58, (wz - bed.minZ) * 0.58);
    }
    sPos.needsUpdate = true;
    sUv.needsUpdate = true;
    soilGeo.computeVertexNormals();
    soilGeo.translate(soilCx, 0, soilCz);
    soilParts.push(soilGeo);

    // Sculpted low trimmed Boxwood Parterre Hedge core (`y = 0.14..0.60m`) wrapped in dappled boxwood leaf texture
    const hT = 0.46;
    const hInX0 = bed.minX + kerbT + 0.08;
    const hInX1 = bed.maxX - kerbT - 0.08;
    const hInZ0 = bed.minZ + kerbT + 0.08;
    const hInZ1 = bed.maxZ - kerbT - 0.08;
    pushBox(hedgeCoreParts, hInX0, hInX1, 0.14, bed.hedgeHeightM, hInZ0, hInZ0 + hT, 0.92);
    pushBox(hedgeCoreParts, hInX0, hInX1, 0.14, bed.hedgeHeightM, hInZ1 - hT, hInZ1, 0.92);
    pushBox(hedgeCoreParts, hInX0, hInX0 + hT, 0.14, bed.hedgeHeightM, hInZ0 + hT, hInZ1 - hT, 0.92);
    pushBox(hedgeCoreParts, hInX1 - hT, hInX1, 0.14, bed.hedgeHeightM, hInZ0 + hT, hInZ1 - hT, 0.92);
  }

  // 5. Carved Circular Limestone Tree-Pit Kerbs & Dark Mulch Beds grounding every Abbey Oak & Cypress!
  for (const tree of COURTYARD_TREES) {
    const isOak = tree.kind === 'oak';
    const pitOuterR = isOak ? 1.06 : 0.66;
    const pitInnerR = isOak ? 0.86 : 0.50;
    const segs = lowPoly ? 8 : 16;
    // Low bevelled limestone tree-pit ring (`y = 0..0.11m`)
    const kerbRing = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(pitOuterR, pitOuterR + 0.05, 0.11, segs, 1, false),
      STONE_TILES_PER_METER
    );
    kerbRing.translate(tree.x, 0.055, tree.z);
    trimParts.push(kerbRing);

    // Rich dark garden soil/mulch disk filling the tree pit cleanly (`y = 0.118m`, zero z-fighting with kerb!)
    const mulchDisk = new THREE.CylinderGeometry(pitInnerR, pitInnerR, 0.02, segs);
    mulchDisk.translate(tree.x, 0.112, tree.z);
    soilParts.push(mulchDisk);
  }

  // 6. Carved Bevelled Cotswold Limestone Pathway Edging Kerbs (`y = -0.025..+0.036m`, auto-clearing tree pits!)
  //    Cleanly borders every lawn- and gravel-facing edge of all flagstone walkways & the North bench alcove!
  {
    const KERB_HW = 0.085;
    const CROWN_HW = 0.062;
    const pushBevelledKerbBox = (x0: number, x1: number, z0: number, z1: number) => {
      if (x1 - x0 < 0.14 || z1 - z0 < 0.14) return;
      pushBox(trimParts, x0, x1, -0.025, 0.022, z0, z1, STONE_TILES_PER_METER * 1.15);
      const insetX = Math.min(0.022, (x1 - x0) * 0.18);
      const insetZ = Math.min(0.022, (z1 - z0) * 0.18);
      pushBox(
        trimParts,
        x0 + insetX,
        x1 - insetX,
        0.022,
        0.034,
        z0 + insetZ,
        z1 - insetZ,
        STONE_TILES_PER_METER * 1.15
      );
    };

    const splitAroundTreePits = (
      fixedCoord: number,
      a0: number,
      a1: number,
      alongZ: boolean
    ): Array<[number, number]> => {
      let spans: Array<[number, number]> = [[a0, a1]];
      for (const t of COURTYARD_TREES) {
        const clearance = (t.kind === 'oak' ? 1.06 : 0.66) + 0.18;
        const perpDist = Math.abs(fixedCoord - (alongZ ? t.x : t.z));
        if (perpDist >= clearance) continue;
        const chord = Math.sqrt(clearance * clearance - perpDist * perpDist);
        const center = alongZ ? t.z : t.x;
        const cut0 = center - chord;
        const cut1 = center + chord;
        const next: Array<[number, number]> = [];
        for (const [s0, s1] of spans) {
          if (cut1 <= s0 || cut0 >= s1) {
            next.push([s0, s1]);
          } else {
            if (cut0 - s0 > 0.24) next.push([s0, cut0]);
            if (s1 - cut1 > 0.24) next.push([cut1, s1]);
          }
        }
        spans = next;
      }
      return spans;
    };

    const pushKerbZ = (xCenter: number, zStart: number, zEnd: number) => {
      for (const [s0, s1] of splitAroundTreePits(xCenter, zStart, zEnd, true)) {
        pushBevelledKerbBox(xCenter - KERB_HW, xCenter + KERB_HW, s0, s1);
      }
    };
    const pushKerbX = (zCenter: number, xStart: number, xEnd: number) => {
      for (const [s0, s1] of splitAroundTreePits(zCenter, xStart, xEnd, false)) {
        pushBevelledKerbBox(s0, s1, zCenter - KERB_HW, zCenter + KERB_HW);
      }
    };

    // A. South Entrance Porch Terrace (`|x| = 5.8`, `z = [4.95..9.20]` + South returns to axial walk `±3.2`)
    for (const sgn of [-1, 1] as const) {
      pushKerbZ(sgn * (5.8 + KERB_HW), 4.95, 9.20 + KERB_HW * 2);
      pushKerbX(9.20 + KERB_HW, sgn === 1 ? 3.20 : -(5.8 + KERB_HW * 2), sgn === 1 ? 5.8 + KERB_HW * 2 : -3.20);
      // B. North Axial Walk (`|x| = 3.2`, stopping flush against widened 7.35m octagonal Fountain Plaza at `z = 13.28`)
      pushKerbZ(sgn * (3.2 + KERB_HW), 9.20 + KERB_HW * 2, 13.28);
      // C. Central East-West Cross-Walk (`z = 17.80 & 22.20`, Fountain Plaza `±7.08` -> Cloister `±14.8` & outer stubs)
      pushKerbX(17.80 - KERB_HW, sgn === 1 ? 7.08 : -14.80, sgn === 1 ? 14.80 : -7.08);
      pushKerbX(22.20 + KERB_HW, sgn === 1 ? 7.08 : -14.80, sgn === 1 ? 14.80 : -7.08);
      pushKerbX(17.80 - KERB_HW, sgn === 1 ? 18.20 : -20.80, sgn === 1 ? 20.80 : -18.20);
      pushKerbX(22.20 + KERB_HW, sgn === 1 ? 18.20 : -20.80, sgn === 1 ? 20.80 : -18.20);
      // D. South Axial Walk (`|x| = 3.2`, Fountain Plaza `26.72..32.80` & South Gate `36.20..38.90`)
      pushKerbZ(sgn * (3.2 + KERB_HW), 26.72, 32.80);
      pushKerbZ(sgn * (3.2 + KERB_HW), 36.20, 38.90);
      // E. West & East Full-Length Cloister Walks (`|x| = 14.80` inner & `|x| = 18.20` outer!)
      //    Outer kerb skips cross-walk stub (`17.64..22.36`); inner kerb skips parterre bed kerbs (`9.1..15.9` & `24.1..31.9`)!
      pushKerbZ(sgn * (18.20 + KERB_HW), -43.20 - KERB_HW * 2, 17.80 - KERB_HW * 2);
      pushKerbZ(sgn * (18.20 + KERB_HW), 22.20 + KERB_HW * 2, 36.20 + KERB_HW * 2);
      pushKerbZ(sgn * (14.80 - KERB_HW), -39.20, 9.15);
      pushKerbZ(sgn * (14.80 - KERB_HW), 15.85, 17.80 - KERB_HW * 2);
      pushKerbZ(sgn * (14.80 - KERB_HW), 22.20 + KERB_HW * 2, 24.15);
      pushKerbZ(sgn * (14.80 - KERB_HW), 31.85, 32.80);
      // F. South Cloister Walk North & South edges
      pushKerbX(32.80 - KERB_HW, sgn === 1 ? 3.20 + KERB_HW * 2 : -14.80, sgn === 1 ? 14.80 : -(3.20 + KERB_HW * 2));
      pushKerbX(36.20 + KERB_HW, sgn === 1 ? 3.20 + KERB_HW * 2 : -18.20 - KERB_HW * 2, sgn === 1 ? 18.20 + KERB_HW * 2 : -(3.20 + KERB_HW * 2));
    }
    // G. North Cloister Walk (`z = -39.20` South edge + `z = -43.20` North edge stepping cleanly around North Bench Alcove!)
    pushKerbX(-39.20 + KERB_HW, -14.80, 14.80);
    pushKerbX(-43.20 - KERB_HW, -18.20 - KERB_HW * 2, -1.65);
    pushKerbX(-43.20 - KERB_HW, 1.65, 18.20 + KERB_HW * 2);
    // Dedicated North Apse Bench Alcove framing kerbs (`x = ±1.65`, `z = -44.20..-43.20`)
    pushKerbZ(-1.65 - KERB_HW, -44.20 - KERB_HW * 2, -43.20);
    pushKerbZ(1.65 + KERB_HW, -44.20 - KERB_HW * 2, -43.20);
    pushKerbX(-44.20 - KERB_HW, -1.65 - KERB_HW * 2, 1.65 + KERB_HW * 2);
    void CROWN_HW;
  }

  const outerHedgerowParts: THREE.BufferGeometry[] = [];
  const nearLaneHedgerowFallbackParts: THREE.BufferGeometry[] = [];
  const valleyPathKerbParts: THREE.BufferGeometry[] = [];
  // 6B. Weathered Cotswold Limestone Kerb Edging fallback along SouthGravelLane & AbbeyfordVillagePlaza!
  //     Retired automatically on Desktop/Mobile once sculpted `CotswoldPathEdging.glb` mounts, while Lite keeps it!
  {
      const pushMiteredStoneRibbon = (
        pts: ReadonlyArray<readonly [number, number]>,
        halfW: number,
        bottomOffsetY: number,
        topOffsetY: number,
        uvScale: number,
        dest: THREE.BufferGeometry[],
        sampleYAt?: (x: number, z: number) => number,
        includeBottom = false
      ) => {
        if (pts.length < 2) return;
        const n = pts.length;
        const lx: number[] = new Array(n);
        const lz: number[] = new Array(n);
        const rx: number[] = new Array(n);
        const rz: number[] = new Array(n);
        const yb: number[] = new Array(n);
        const yt: number[] = new Array(n);
        const sCum: number[] = new Array(n);
        sCum[0] = 0;

        const segNx: number[] = [];
        const segNz: number[] = [];
        for (let i = 0; i < n - 1; i++) {
          const dx = pts[i + 1][0] - pts[i][0];
          const dz = pts[i + 1][1] - pts[i][1];
          const len = Math.max(1e-4, Math.hypot(dx, dz));
          sCum[i + 1] = sCum[i] + len;
          segNx.push(dz / len);
          segNz.push(-dx / len);
        }

        for (let i = 0; i < n; i++) {
          const [px, pz] = pts[i];
          let mnx: number;
          let mnz: number;
          let miterScale = 1.0;
          if (i === 0) {
            mnx = segNx[0];
            mnz = segNz[0];
          } else if (i === n - 1) {
            mnx = segNx[n - 2];
            mnz = segNz[n - 2];
          } else {
            const ax = segNx[i - 1] + segNx[i];
            const az = segNz[i - 1] + segNz[i];
            const aLen = Math.hypot(ax, az);
            if (aLen < 1e-4) {
              mnx = segNx[i];
              mnz = segNz[i];
            } else {
              mnx = ax / aLen;
              mnz = az / aLen;
              const dot = Math.max(0.58, mnx * segNx[i] + mnz * segNz[i]);
              miterScale = Math.min(1.55, 1 / dot);
            }
          }
          const off = halfW * miterScale;
          lx[i] = px - mnx * off;
          lz[i] = pz - mnz * off;
          rx[i] = px + mnx * off;
          rz[i] = pz + mnz * off;
          const groundY = sampleYAt ? sampleYAt(px, pz) : getOuterCountrysideY(px, pz);
          yb[i] = groundY + bottomOffsetY;
          yt[i] = groundY + topOffsetY;
        }

        const pos: number[] = [];
        const uv: number[] = [];
        const pushQuad = (
          ax: number, ay: number, az: number, au: number, av: number,
          bx: number, by: number, bz: number, bu: number, bv: number,
          cx: number, cy: number, cz: number, cu: number, cv: number,
          dx: number, dy: number, dz: number, du: number, dv: number
        ) => {
          pos.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
          uv.push(au, av, bu, bv, cu, cv, au, av, cu, cv, du, dv);
        };

        const wUv = halfW * 2 * uvScale;
        for (let i = 0; i < n - 1; i++) {
          const u0 = sCum[i] * uvScale;
          const u1 = sCum[i + 1] * uvScale;
          const h0 = (yt[i] - yb[i]) * uvScale;
          const h1 = (yt[i + 1] - yb[i + 1]) * uvScale;
          // Top face (+Y outward normal)
          pushQuad(
            lx[i], yt[i], lz[i], u0, 0,
            lx[i + 1], yt[i + 1], lz[i + 1], u1, 0,
            rx[i + 1], yt[i + 1], rz[i + 1], u1, wUv,
            rx[i], yt[i], rz[i], u0, wUv
          );
          // Optional underside face (-Y outward normal for overhanging coping lips!)
          if (includeBottom) {
            pushQuad(
              rx[i], yb[i], rz[i], u0, wUv,
              rx[i + 1], yb[i + 1], rz[i + 1], u1, wUv,
              lx[i + 1], yb[i + 1], lz[i + 1], u1, 0,
              lx[i], yb[i], lz[i], u0, 0
            );
          }
          // Left face (-N outward normal — strictly front-facing!)
          pushQuad(
            lx[i], yb[i], lz[i], u0, 0,
            lx[i + 1], yb[i + 1], lz[i + 1], u1, 0,
            lx[i + 1], yt[i + 1], lz[i + 1], u1, h1,
            lx[i], yt[i], lz[i], u0, h0
          );
          // Right face (+N outward normal — strictly front-facing!)
          pushQuad(
            rx[i + 1], yb[i + 1], rz[i + 1], u1, 0,
            rx[i], yb[i], rz[i], u0, 0,
            rx[i], yt[i], rz[i], u0, h0,
            rx[i + 1], yt[i + 1], rz[i + 1], u1, h1
          );
        }
        // Start cap (-T outward normal) & end cap (+T outward normal)
        const hStart = (yt[0] - yb[0]) * uvScale;
        pushQuad(
          rx[0], yb[0], rz[0], wUv, 0,
          lx[0], yb[0], lz[0], 0, 0,
          lx[0], yt[0], lz[0], 0, hStart,
          rx[0], yt[0], rz[0], wUv, hStart
        );
        const last = n - 1;
        const hEnd = (yt[last] - yb[last]) * uvScale;
        pushQuad(
          lx[last], yb[last], lz[last], wUv, 0,
          rx[last], yb[last], rz[last], 0, 0,
          rx[last], yt[last], rz[last], 0, hEnd,
          lx[last], yt[last], lz[last], wUv, hEnd
        );

        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.computeVertexNormals();
        dest.push(g);
      };

      // A. Continuous mitered limestone kerbs bordering BOTH sides of SouthGravelLane (`z = 40.2..143.6 m`)
      const pushLaneKerbs = (sideSign: -1 | 1) => {
        let run: Array<[number, number]> = [];
        const flush = () => {
          if (run.length >= 2) {
            pushMiteredStoneRibbon(
              run,
              0.115,
              -0.06,
              0.088,
              STONE_TILES_PER_METER * 1.4,
              valleyPathKerbParts,
              (x, z) => {
                const bl = worldToAbbeyBridgeLocal(x, z);
                const tY = getOuterCountrysideY(x, z);
                if (Math.abs(bl.lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM) {
                  return Math.max(tY, sampleAbbeyValleySurface(x, z).y - 0.02);
                }
                return tY;
              }
            );
          }
          run = [];
        };
        const stepZ = lowPoly ? 2.4 : 1.45;
        for (let wz = 40.2; wz <= 143.65; wz += stepZ) {
          const zc = Math.min(143.65, wz);
          // Break cleanly across West cottage footpath fork, Stone Brook Bridge span, Meadow Brook Bench verge, & Lychgate piers
          if (sideSign === -1 && zc >= 44.1 && zc <= 51.4) {
            flush();
            continue;
          }
          if (sideSign === -1 && zc >= 70.6 && zc <= 74.2) {
            flush();
            continue;
          }
          if (zc >= 126.1 && zc <= 129.2) {
            flush();
            continue;
          }
          const lcx = getSouthLaneCenterX(zc);
          const lcxN = getSouthLaneCenterX(zc + 0.4);
          const inv = 1 / Math.hypot(lcxN - lcx, 0.4);
          const nx = 0.4 * inv;
          const nz = -(lcxN - lcx) * inv;
          const blC = worldToAbbeyBridgeLocal(lcx, zc);
          const absBridgeLx = Math.abs(blC.lx);
          if (absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.35) {
            flush();
            continue;
          }
          const baseHalfW = zc >= 122.0 ? 2.25 : 2.70 - Math.min(1, (zc - 39.1) / 74.0) * 0.48;
          const portalBlend =
            absBridgeLx <= ABBEY_VALLEY_BRIDGE.halfSpanX + ABBEY_VALLEY_BRIDGE.approachBlendM
              ? 1 -
                Math.min(
                  1,
                  Math.max(0, (absBridgeLx - ABBEY_VALLEY_BRIDGE.halfSpanX) / ABBEY_VALLEY_BRIDGE.approachBlendM)
                )
              : 0;
          const halfW = baseHalfW * (1 - portalBlend) + (ABBEY_VALLEY_BRIDGE.wingInnerHalfWidthZ - 0.06) * portalBlend;
          const off = sideSign * (halfW + 0.095);
          run.push([lcx + nx * off, zc + nz * off]);
        }
        flush();
      };
      pushLaneKerbs(-1);
      pushLaneKerbs(1);

      // B. Sculpted continuous Cotswold stone kerbing bordering AbbeyfordVillagePlaza's smooth SDF perimeter!
      const plazaKerbPolylines = getAbbeyfordVillagePlazaKerbPolylines();
      for (let i = 0; i < plazaKerbPolylines.length; i++) {
        pushMiteredStoneRibbon(
          plazaKerbPolylines[i],
          0.095,
          -0.06,
          0.085,
          STONE_TILES_PER_METER * 1.4,
          valleyPathKerbParts
        );
      }

      // 7. Near-Countryside Weathered Cotswold Dry-Stone Pasture Walls & Rolling Hedgerow Banks!
      //    Built as continuous mitered non-overlapping ribbons (ZERO overlapping box faces -> ZERO Z-fighting!)
      const randHedge = seededRand(8123);
      const pushDryStoneWallPolyline = (
        pts: ReadonlyArray<readonly [number, number]>,
        wallH = 1.06,
        wallT = 0.48,
        hedgeMode: 'none' | 'near-lane-fallback' | 'far-pasture' = 'far-pasture',
        hedgeSideSign: -1 | 1 = 1
      ) => {
        if (pts.length < 2) return;
        // Continuous mitered stone wall body (`-0.28..+wallH`) — solid outward faces, zero coplanar overlaps!
        pushMiteredStoneRibbon(
          pts,
          wallT * 0.5,
          -0.28,
          wallH,
          STONE_TILES_PER_METER * 1.1,
          ashlarParts
        );
        // Continuous mitered coping stones crowning the wall flush (`wallH - 0.004 .. wallH + 0.148`, solid underside lip!)
        pushMiteredStoneRibbon(
          pts,
          wallT * 0.5 + 0.055,
          wallH - 0.004,
          wallH + 0.148,
          STONE_TILES_PER_METER * 1.25,
          trimParts,
          undefined,
          true
        );

        // Tuck hedgerows neatly on the pasture side behind the dry-stone wall so weathered stone remains proudly visible!
        if (hedgeMode !== 'none') {
          for (let i = 0; i < pts.length - 1; i++) {
            if (lowPoly && i % 2 !== 0) continue;
            const [x0, z0] = pts[i];
            const [x1, z1] = pts[i + 1];
            const dx = x1 - x0;
            const dz = z1 - z0;
            const segLen = Math.hypot(dx, dz);
            if (segLen < 0.25) continue;
            const yaw = Math.atan2(dx, dz);
            const targetArr =
              hedgeMode === 'near-lane-fallback' ? nearLaneHedgerowFallbackParts : outerHedgerowParts;
            const tufts = Math.max(1, Math.round(segLen / (lowPoly ? 4.8 : 3.2)));
            const perpX = Math.cos(yaw);
            const perpZ = -Math.sin(yaw);
            for (let ti = 0; ti < tufts; ti++) {
              const frac = (ti + 0.5) / tufts;
              const sideOff = hedgeSideSign * (0.95 + randHedge() * 0.45);
              const hx = x0 + dx * frac + perpX * sideOff;
              const hz = z0 + dz * frac + perpZ * sideOff;
              if (isNearCottageFootpath(hx, hz, 2.85) || isInsideBrookCottageFootprint(hx, hz, 1.1)) continue;
              if (Math.abs(worldToAbbeyBridgeLocal(hx, hz).lx) < ABBEY_VALLEY_BRIDGE.halfSpanX + 1.4) continue;
              const hy = getOuterCountrysideY(hx, hz);
              const r = 0.72 + randHedge() * 0.52;
              const hSc = 0.74 + randHedge() * 0.34;
              const lobe = new THREE.IcosahedronGeometry(r, lowPoly ? 0 : 1);
              lobe.scale(1.20, hSc, 1.05);
              lobe.rotateY(randHedge() * Math.PI);
              lobe.translate(hx, hy + r * hSc * 0.56, hz);
              targetArr.push(lobe);
            }
          }
        }
      };

    // Twin curving Cotswold dry-stone walls flanking the winding South country lane!
    //   • `westLaneWall` starts at `SOUTH_GATE_SPEC.westLaneWallSafeStartZ` (`42.8m`) for full SouthGateRight clearance
    //     and opens cleanly across `Z = 44.6..51.0m` for the Phase 2 cottage footpath branch & `fork-gate`!
    //   • Both lane walls break cleanly across the bridge abutment span (`|bridgeLocalX| <= 5.9m`) so walls meet the stone wing walls!
    const pushLaneWallRuns = (startZ: number, endZ: number, sideSign: -1 | 1) => {
      let currentRun: Array<[number, number]> = [];
      const flushRun = () => {
        if (currentRun.length >= 2) {
          pushDryStoneWallPolyline(currentRun, 1.12, 0.50, 'near-lane-fallback', sideSign);
        }
        currentRun = [];
      };
      for (let wz = startZ; wz <= endZ + 0.01; wz += 2.4) {
        const zClamped = Math.min(endZ, wz);
        if (
          sideSign === -1 &&
          zClamped > ABBEY_VALLEY_FORK.westLaneWallGapMinZ &&
          zClamped < ABBEY_VALLEY_FORK.westLaneWallGapMaxZ
        ) {
          flushRun();
          continue;
        }
        // West Strawberry Patch meadow gateway (`Z ∈ [97.2 .. 102.8]`) so Odysseus can walk straight to the strawberry bed
        if (sideSign === -1 && zClamped >= 97.2 && zClamped <= 102.8) {
          flushRun();
          continue;
        }
        // East Abbey Orchard & Sunflower Meadow lane gateways (`Z ∈ [45.0 .. 49.6]` and `Z ∈ [97.2 .. 102.8]`)
        if (sideSign === 1 && ((zClamped >= 45.0 && zClamped <= 49.6) || (zClamped >= 97.2 && zClamped <= 102.8))) {
          flushRun();
          continue;
        }
        const lcx = getSouthLaneCenterX(zClamped);
        const lcxN = getSouthLaneCenterX(zClamped + 0.5);
        const inv = 1 / Math.hypot(lcxN - lcx, 0.5);
        const nx = 0.5 * inv;
        const nz = -(lcxN - lcx) * inv;
        const wallOff = 3.65 + Math.sin(zClamped * 0.08) * 0.24;
        const wx = lcx + sideSign * nx * wallOff;
        const pzz = zClamped + sideSign * nz * wallOff;
        if (Math.abs(worldToAbbeyBridgeLocal(wx, pzz).lx) <= ABBEY_VALLEY_BRIDGE.halfSpanX + 0.5) {
          flushRun();
          continue;
        }
        currentRun.push([wx, pzz]);
      }
      flushRun();
    };
    pushLaneWallRuns(SOUTH_GATE_SPEC.westLaneWallSafeStartZ, 125.2, -1);
    pushLaneWallRuns(40.4, 125.2, 1);

    // Cross-pasture Cotswold dry-stone field boundaries framing the near valley East, West & North!
    // Split the South-West field wall cleanly around the Phase 2 cottage footpath crossing (`(-17.4, 52.0)`)!
    pushDryStoneWallPolyline(
      [
        [-3.7, 50.0],
        ABBEY_VALLEY_FORK.pastureWallSplitEastEnd,
      ],
      1.05,
      0.48,
      'far-pasture',
      1
    );
    pushDryStoneWallPolyline(
      [
        ABBEY_VALLEY_FORK.pastureWallSplitWestStart,
        [-36.0, 57.0],
        [-58.0, 61.0],
      ],
      1.05,
      0.48,
      'far-pasture',
      1
    );
    // Split the South-East field wall cleanly around the East Orchard meadow gateway (`X ∈ [20.4 .. 24.8]`)
    // leading straight north from the East Brook Stepping Stones (`x = 17.6`) into the East Apple Orchard!
    pushDryStoneWallPolyline(
      [
        [9.8, 54.0],
        [20.4, 55.9],
      ],
      1.05,
      0.48,
      'far-pasture',
      1
    );
    pushDryStoneWallPolyline(
      [
        [24.8, 56.8],
        [44.0, 62.0],
        [66.0, 66.0],
      ],
      1.05,
      0.48,
      'far-pasture',
      1
    );
    pushDryStoneWallPolyline(
      [
        [-29.5, 36.0],
        [-33.0, 12.0],
        [-38.0, -16.0],
        [-44.0, -44.0],
      ],
      1.05,
      0.48,
      'far-pasture',
      -1
    );
    // East Apple Orchard border intentionally kept as clean natural green hawthorn hedgerow only
    // (no overlapping pale dry-stone wall/coping lines along the East orchard boundary).
    pushDryStoneWallPolyline(
      [
        [-44.0, -60.0],
        [-16.0, -62.5],
        [16.0, -61.5],
        [44.0, -59.0],
      ],
      1.05,
      0.48,
      'far-pasture',
      -1
    );

    // 7b. Continuous Organically Scalloped Dark Tilled-Soil Strawberry Garden Bed (`CotswoldStrawberrySoilBed`):
    // Replaces per-plant square/diamond mats with ONE unified, lush dark crumbly humus garden bed
    // cut smoothly into the green meadow lawn west of South Gravel Lane!
    {
      const cx = -3.85;
      const cz = 99.75;
      const angSegs = lowPoly ? 48 : 84;
      const ringSegs = lowPoly ? 7 : 12;
      const positions: number[] = [];
      const uvs: number[] = [];
      const rimAttr: number[] = [];
      const indices: number[] = [];

      const scallopedRadiusAt = (ang: number): [number, number] => {
        // Matches `isInsideStrawberryPatch(x, z, -0.22)` plus subtle hand-dug spade scallops along the lawn edge
        const edgeScallop =
          Math.sin(ang * 5.0 + 0.45) * 0.24 +
          Math.cos(ang * 8.0 - 1.1) * 0.14;
        const rx = 5.23 + Math.sin(ang * 2.0 + 0.6) * 0.68 + Math.cos(ang * 3.0 - 0.9) * 0.42 + edgeScallop;
        const rz = 7.53 + Math.cos(ang * 2.0 - 0.4) * 0.85 + Math.sin(ang * 3.0 + 1.1) * 0.52 + edgeScallop * 1.1;
        return [rx, rz];
      };

      // Center vertex (index 0)
      const centerY = getOuterCountrysideY(cx, cz) + 0.068;
      positions.push(cx, centerY, cz);
      uvs.push(cx * 0.45, cz * 0.45);
      rimAttr.push(0);

      for (let ri = 1; ri <= ringSegs; ri++) {
        const r01 = ri / ringSegs;
        for (let ai = 0; ai < angSegs; ai++) {
          const ang = (ai / angSegs) * Math.PI * 2;
          const [rx, rz] = scallopedRadiusAt(ang);
          const wx = cx + Math.cos(ang) * rx * r01;
          const wz = cz + Math.sin(ang) * rz * r01;
          const groundY = getOuterCountrysideY(wx, wz);
          // Smooth raised humus dome across interior, rolling gently down into the green grass cut at `r01 = 1`
          const dome = Math.cos(Math.min(1, r01 / 0.88) * Math.PI * 0.5);
          const clodWave =
            (Math.sin(wx * 2.1 + wz * 1.4) * 0.008 + Math.cos(wx * 1.3 - wz * 2.4) * 0.007) *
            (1.0 - r01 * 0.85);
          const edgeDrop = r01 > 0.88 ? -((r01 - 0.88) / 0.12) * 0.032 : 0;
          const wy = groundY + dome * 0.062 + clodWave + edgeDrop;
          positions.push(wx, wy, wz);
          uvs.push(wx * 0.45, wz * 0.45);
          rimAttr.push(r01);
        }
      }

      // Inner fan triangles (center -> ring 1)
      for (let ai = 0; ai < angSegs; ai++) {
        const nextAi = (ai + 1) % angSegs;
        indices.push(0, 1 + nextAi, 1 + ai);
      }
      // Concentric quad rings
      for (let ri = 1; ri < ringSegs; ri++) {
        const row0 = 1 + (ri - 1) * angSegs;
        const row1 = 1 + ri * angSegs;
        for (let ai = 0; ai < angSegs; ai++) {
          const nextAi = (ai + 1) % angSegs;
          const a = row0 + ai;
          const b = row0 + nextAi;
          const c = row1 + ai;
          const d = row1 + nextAi;
          indices.push(a, b, d, a, d, c);
        }
      }

      const soilGeo = trackGeo(new THREE.BufferGeometry());
      soilGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      soilGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      soilGeo.setAttribute('aRim01', new THREE.Float32BufferAttribute(rimAttr, 1));
      soilGeo.setIndex(indices);
      soilGeo.computeVertexNormals();

      const soilMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3b2a1e,
          roughness: 0.95,
          metalness: 0.0,
        })
      );
      if (!lowPoly) {
        soilMat.onBeforeCompile = (shader) => {
          shader.vertexShader = shader.vertexShader
            .replace(
              '#include <common>',
              `#include <common>
attribute float aRim01;
varying vec3 vSoilWorldPos;
varying float vSoilRim01;`
            )
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
vSoilRim01 = aRim01;
vSoilWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              '#include <common>',
              `#include <common>
varying vec3 vSoilWorldPos;
varying float vSoilRim01;
float sHash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}
float sNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(sHash21(i), sHash21(i + vec2(1.0, 0.0)), u.x),
    mix(sHash21(i + vec2(0.0, 1.0)), sHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float sFbm(vec2 p) {
  return sNoise(p) * 0.52 + sNoise(p * 2.13 + 3.7) * 0.30 + sNoise(p * 4.41 - 1.9) * 0.18;
}`
            )
            .replace(
              '#include <color_fragment>',
              `#include <color_fragment>
vec2 sp = vSoilWorldPos.xz;
float macroSoil = sFbm(sp * 0.55);
float clodFine = sFbm(sp * 3.8);
float gritMicro = sNoise(sp * 15.5);
// Gentle curved garden rake/hoe furrows following the bed's organic length
float rakeWave = 0.5 + 0.5 * sin((sp.x * 5.2 + sin(sp.y * 0.55) * 1.1) * 3.14159);
vec3 moistHumus = vec3(0.115, 0.076, 0.048);
vec3 crumblyLoam = vec3(0.235, 0.162, 0.105);
vec3 dryClod = vec3(0.305, 0.222, 0.148);
vec3 soilRgb = mix(moistHumus, crumblyLoam, smoothstep(0.22, 0.80, macroSoil * 0.55 + clodFine * 0.45));
soilRgb = mix(soilRgb, dryClod, smoothstep(0.72, 0.94, gritMicro) * 0.42);
soilRgb *= (0.90 + rakeWave * 0.16);
// Dark spade-cut trench shadow along the scalloped perimeter where rich soil meets bright green lawn
float rimCutAo = smoothstep(0.76, 0.95, vSoilRim01) * 0.34;
soilRgb *= (1.0 - rimCutAo);
diffuseColor.rgb = soilRgb;`
            );
        };
        soilMat.customProgramCacheKey = () => 'cotswold-strawberry-soil-bed-v1';
      }

      const soilBedMesh = new THREE.Mesh(soilGeo, soilMat);
      soilBedMesh.name = 'CotswoldStrawberrySoilBed';
      soilBedMesh.receiveShadow = true;
      soilBedMesh.castShadow = false;
      rootGroup.add(soilBedMesh);
    }
  }

  // 8. Sculpted Multi-Lobe 3D Abbey Border Shrub Fallback (`proceduralShrubsGroup`, swapped off when `AbbeyShrubs.glb` loads!)
  const proceduralShrubParts: THREE.BufferGeometry[] = [];
  {
    const randShrub = seededRand(6173);
    const pushSculptedBush = (bx: number, bz: number, radius: number, height: number) => {
      const lobes = lowPoly ? 3 : 5;
      for (let k = 0; k < lobes; k++) {
        const ang = (k / lobes) * Math.PI * 2 + randShrub() * 0.8;
        const dist = k === 0 ? 0 : radius * (0.28 + randShrub() * 0.24);
        const lr = radius * (k === 0 ? 0.62 : 0.44 + randShrub() * 0.16);
        const lh = height * (k === 0 ? 0.72 : 0.50 + randShrub() * 0.22);
        const g = new THREE.IcosahedronGeometry(lr, lowPoly ? 0 : 1);
        g.scale(1.12, lh / Math.max(0.15, lr), 1.06);
        g.rotateY(randShrub() * Math.PI);
        g.translate(bx + Math.cos(ang) * dist, lh * 0.48, bz + Math.sin(ang) * dist);
        proceduralShrubParts.push(g);
      }
    };
    // Lush abbey border bushes lining North Apse wall (`z = -45.55m`, flanking the North Bench Alcove!)
    for (const nx of [-18.0, -14.2, -10.5, -6.8, -3.4, 3.4, 6.8, 10.5, 14.2, 18.0]) {
      pushSculptedBush(nx, COURTYARD_NORTH_WALL_Z + 0.92, 0.78 + randShrub() * 0.26, 0.88 + randShrub() * 0.34);
    }
    // Lush abbey border bushes lining West & East abbey perimeter walls (`|x| = 20.05m`, clear of cross-walk stubs!)
    for (const wz of [-40.8, -34.2, -26.4, -18.6, -11.4, -4.0, 3.6, 11.2, 26.2, 33.0]) {
      for (const sgn of [-1, 1] as const) {
        pushSculptedBush(sgn * (COURTYARD_WALL_HALF_X - 0.92), wz, 0.74 + randShrub() * 0.24, 0.86 + randShrub() * 0.30);
      }
    }
    // South wall corner border shrubs flanking the wrought-iron countryside gate
    for (const sx of [-12.6, -7.2, 7.2, 12.6]) {
      pushSculptedBush(sx, COURTYARD_SOUTH_WALL_Z - 0.92, 0.72 + randShrub() * 0.22, 0.82 + randShrub() * 0.26);
    }
  }

  // Merge all batched static courtyard architecture & add to scene!
  const addMerged = (
    parts: THREE.BufferGeometry[],
    mat: THREE.Material,
    castShadow = false,
    parent: THREE.Object3D = rootGroup
  ) => {
    if (parts.length === 0) return;
    const geo = trackGeo(mergeStaticGeometries(parts));
    for (const p of parts) p.dispose();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = !lowPoly;
    mesh.castShadow = castShadow && !lowPoly;
    parent.add(mesh);
  };
  const proceduralHedgesGroup = new THREE.Group();
  proceduralHedgesGroup.name = 'CourtyardProceduralHedgesFallback';
  const proceduralFlowersGroup = new THREE.Group();
  proceduralFlowersGroup.name = 'CourtyardProceduralFlowersFallback';
  const proceduralIvyGroup = new THREE.Group();
  proceduralIvyGroup.name = 'CourtyardProceduralIvyFallback';
  const proceduralShrubsGroup = new THREE.Group();
  proceduralShrubsGroup.name = 'CourtyardProceduralShrubsFallback';
  const proceduralInteriorLawnGroup = new THREE.Group();
  proceduralInteriorLawnGroup.name = 'CourtyardProceduralInteriorLawnFallback';
  const proceduralValleyPathKerbsGroup = new THREE.Group();
  proceduralValleyPathKerbsGroup.name = 'CourtyardProceduralValleyPathKerbsFallback';
  rootGroup.add(
    proceduralHedgesGroup,
    proceduralFlowersGroup,
    proceduralIvyGroup,
    proceduralShrubsGroup,
    proceduralInteriorLawnGroup,
    proceduralValleyPathKerbsGroup
  );

  addMerged(ashlarParts, sharedMats.pierStoneMat, true);
  addMerged(trimParts, sharedMats.trimStoneMat, true);
  addMerged(valleyPathKerbParts, sharedMats.trimStoneMat, true, proceduralValleyPathKerbsGroup);
  addMerged(oakParts, sharedMats.englishOakMat, true);
  addMerged(ironParts, sharedMats.forgedIronMat, false);
  addMerged(brassParts, sharedMats.antiqueBrassMat, false);
  const sunlitOuterHedgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c6e38,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  addMerged(hedgeCoreParts, hedgeCoreMat, true, proceduralHedgesGroup);
  addMerged(outerHedgerowParts, sunlitOuterHedgeMat, false, proceduralShrubsGroup);
  addMerged(nearLaneHedgerowFallbackParts, sunlitOuterHedgeMat, false, proceduralShrubsGroup);
  addMerged(proceduralShrubParts, sunlitOuterHedgeMat, true, proceduralShrubsGroup);
  addMerged(soilParts, soilMat, false);

  // ── D. Photorealistic Live Animated Fountain Water Rig ────────────────────────────────────
  const fountainWater = createFountainWaterRig(lowPoly, isMobile);
  rootGroup.add(fountainWater.group);
  disposables.push(fountainWater);

  // ── E. Sculpted Trees + Instanced Swaying Botanical Flora (Vertex-Shader Wind!) ───────────
  const windUniforms = { uWindTime: { value: 0 } };
  const makeSwayFoliageMat = (
    tex: THREE.CanvasTexture | null,
    fallbackColor: number,
    windAmp: number,
    alphaCutoff = 0.34
  ): THREE.MeshStandardMaterial => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: tex ? 0xffffff : fallbackColor,
        map: tex,
        alphaTest: tex ? alphaCutoff : 0,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.0,
      })
    );
    if (!lowPoly && windAmp > 0) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uWindTime = windUniforms.uWindTime;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\nuniform float uWindTime;`)
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            float windPhase = instanceMatrix[3][0] * 0.43 + instanceMatrix[3][2] * 0.37;
            float swayWeight = clamp(uv.y, 0.0, 1.0);
            transformed.x += sin(uWindTime * 1.65 + windPhase) * ${windAmp.toFixed(4)} * swayWeight;
            transformed.z += cos(uWindTime * 1.32 + windPhase * 1.3) * ${(windAmp * 0.7).toFixed(4)} * swayWeight;`
          );
      };
    }
    return mat;
  };

  // 1. Procedural Fallback Oak & Cypress Trees (toggled off on Desktop/Mobile once hero GLBs load; kept on Fire TV!)
  const proceduralTreesGroup = new THREE.Group();
  proceduralTreesGroup.name = 'CourtyardProceduralTreesFallback';
  rootGroup.add(proceduralTreesGroup);

  const barkParts: THREE.BufferGeometry[] = [];
  const oakCardMatrices: THREE.Matrix4[] = [];
  const cypressCardMatrices: THREE.Matrix4[] = [];
  for (const tree of COURTYARD_TREES) {
    pushSculptedTree(tree, barkParts, oakCardMatrices, cypressCardMatrices, lowPoly);
  }
  addMerged(barkParts, barkMat, true, proceduralTreesGroup);

  const treeTexSize = lowPoly || isMobile ? 128 : 256;
  const heroFlowerTexSize = lowPoly || isMobile ? 128 : 256;
  const oakLeafTex = trackTex(createBotanicalCardTexture('oak', treeTexSize));
  const cypressLeafTex = trackTex(createBotanicalCardTexture('cypress', treeTexSize));
  const boxwoodLeafTex = trackTex(createBotanicalCardTexture('boxwood', treeTexSize));
  const ivyClimbTex = trackTex(createBotanicalCardTexture('ivyClimb', heroFlowerTexSize));
  const ivyDrapeTex = trackTex(createBotanicalCardTexture('ivyDrape', heroFlowerTexSize));
  const lavenderTex = trackTex(createBotanicalCardTexture('lavender', heroFlowerTexSize));
  const roseTex = trackTex(createBotanicalCardTexture('rose', heroFlowerTexSize));
  const foxgloveTex = trackTex(createBotanicalCardTexture('foxglove', heroFlowerTexSize));
  const fernTex = trackTex(createBotanicalCardTexture('fern', heroFlowerTexSize));

  const addInstancedCards = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    matrices: THREE.Matrix4[],
    castShadow = false,
    parent: THREE.Object3D = rootGroup
  ) => {
    if (matrices.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = castShadow && !lowPoly;
    inst.receiveShadow = !lowPoly;
    parent.add(inst);
  };

  const treeCardGeo = trackGeo(createCrossedCardGeometry(1.0, 1.0, false));
  addInstancedCards(
    treeCardGeo,
    makeSwayFoliageMat(oakLeafTex, 0x4b6e34, 0.055),
    oakCardMatrices,
    true,
    proceduralTreesGroup
  );
  addInstancedCards(
    treeCardGeo,
    makeSwayFoliageMat(cypressLeafTex, 0x2f4d2d, 0.035),
    cypressCardMatrices,
    true,
    proceduralTreesGroup
  );

  // 2. Lush Boxwood Sprigs + Museum-Grade Layered English Botanical Parterre Drifts
  const densityScale = lowPoly ? 0.34 : isMobile ? 0.68 : 1.0;
  const randFlora = seededRand(9923);
  const dummy = new THREE.Object3D();

  const boxwoodMatrices: THREE.Matrix4[] = [];
  const lavenderMatrices: THREE.Matrix4[] = [];
  const roseMatrices: THREE.Matrix4[] = [];
  const foxgloveMatrices: THREE.Matrix4[] = [];
  const fernMatrices: THREE.Matrix4[] = [];
  const grassMatrices: THREE.Matrix4[] = [];
  const interiorLawnGrassMatrices: THREE.Matrix4[] = [];
  const outerLawnGrassMatrices: THREE.Matrix4[] = [];
  const ivyClimbMatrices: THREE.Matrix4[] = [];
  const ivyDrapeMatrices: THREE.Matrix4[] = [];

  for (const bed of COURTYARD_PARTERRE_BEDS) {
    // Rich 3D leafy boxwood sprig clusters clothing the top & sides of every clipped hedge border!
    const sprigStep = lowPoly ? 0.78 : isMobile ? 0.44 : 0.34;
    const hTopY = bed.hedgeHeightM * 0.78;
    const hSideY = bed.hedgeHeightM * 0.56;
    const hX0 = bed.minX + 0.52;
    const hX1 = bed.maxX - 0.52;
    const hZ0 = bed.minZ + 0.52;
    const hZ1 = bed.maxZ - 0.52;
    const pushBoxwoodSprig = (px: number, py: number, pz: number, scBase: number) => {
      dummy.position.set(px + (randFlora() - 0.5) * 0.14, py, pz + (randFlora() - 0.5) * 0.14);
      dummy.rotation.set((randFlora() - 0.5) * 0.25, randFlora() * Math.PI, (randFlora() - 0.5) * 0.25);
      const s = scBase + randFlora() * 0.20;
      dummy.scale.set(s, s * 0.84, s);
      dummy.updateMatrix();
      boxwoodMatrices.push(dummy.matrix.clone());
    };
    for (let x = hX0; x <= hX1; x += sprigStep) {
      for (const z of [hZ0, hZ1]) {
        pushBoxwoodSprig(x, hTopY, z, 0.46);
        if (!lowPoly) pushBoxwoodSprig(x + sprigStep * 0.45, hSideY, z + (z === hZ0 ? -0.18 : 0.18), 0.38);
      }
    }
    for (let z = hZ0 + sprigStep; z < hZ1; z += sprigStep) {
      for (const x of [hX0, hX1]) {
        pushBoxwoodSprig(x, hTopY, z, 0.46);
        if (!lowPoly) pushBoxwoodSprig(x + (x === hX0 ? -0.18 : 0.18), hSideY, z + sprigStep * 0.45, 0.38);
      }
    }

    // Museum-grade 3-tier English cottage-garden botanical planting (~2.6x denser, organic clustered drifts!)
    const inX0 = bed.minX + 0.86;
    const inX1 = bed.maxX - 0.86;
    const inZ0 = bed.minZ + 0.86;
    const inZ1 = bed.maxZ - 0.86;
    const bedCx = (inX0 + inX1) * 0.5;
    const bedCz = (inZ0 + inZ1) * 0.5;
    const halfW = (inX1 - inX0) * 0.5;
    const halfD = (inZ1 - inZ0) * 0.5;

    // Layer 1: Lush woodland fern & foliage understory blanketing the mounded dark garden loam
    const fernCount = Math.round(74 * densityScale);
    for (let fi = 0; fi < fernCount; fi++) {
      const fx = inX0 + randFlora() * (inX1 - inX0);
      const fz = inZ0 + randFlora() * (inZ1 - inZ0);
      const fy = getParterreMoundY(bed, fx, fz) - 0.02;
      dummy.position.set(fx, fy, fz);
      dummy.rotation.set(0, randFlora() * Math.PI * 2, 0);
      const sc = 0.62 + randFlora() * 0.46;
      dummy.scale.set(sc, sc * (0.62 + randFlora() * 0.28), sc);
      dummy.updateMatrix();
      fernMatrices.push(dummy.matrix.clone());
    }

    // Layer 2 & 3: Coherent organic English flower drifts (billowing lavender, cupped David Austin roses,
    // and tall foxgloves & royal sapphire delphiniums rising organically toward the sunlit mounded center!)
    const bloomCount = Math.round(168 * densityScale);
    for (let fi = 0; fi < bloomCount; fi++) {
      const fx = inX0 + randFlora() * (inX1 - inX0);
      const fz = inZ0 + randFlora() * (inZ1 - inZ0);
      const fy = getParterreMoundY(bed, fx, fz) - 0.02;
      const distCenter01 = Math.min(1, Math.hypot((fx - bedCx) / halfW, (fz - bedCz) / halfD));
      // Smooth spatial drift wave so blooms form naturalistic English garden sweeps rather than random confetti!
      const driftWave = Math.sin(fx * 0.85 + fz * 0.62) * 0.5 + 0.5;
      const roll = driftWave * 0.62 + randFlora() * 0.38;

      dummy.position.set(fx, fy, fz);
      dummy.rotation.set(0, randFlora() * Math.PI * 2, 0);
      const isCenterSpire = distCenter01 < 0.58;
      const sc = (isCenterSpire ? 0.72 : 0.58) + randFlora() * 0.42;
      const hScale = isCenterSpire ? 1.05 + randFlora() * 0.48 : 0.82 + randFlora() * 0.36;
      dummy.scale.set(sc, sc * hScale, sc);
      dummy.updateMatrix();
      const m = dummy.matrix.clone();

      if (isCenterSpire && roll > 0.54) {
        foxgloveMatrices.push(m);
      } else if (bed.palette === 'lavender-rose') {
        if (roll < 0.48) lavenderMatrices.push(m);
        else if (roll < 0.86) roseMatrices.push(m);
        else foxgloveMatrices.push(m);
      } else if (bed.palette === 'apricot-sage') {
        if (roll < 0.50) roseMatrices.push(m);
        else if (roll < 0.82) lavenderMatrices.push(m);
        else foxgloveMatrices.push(m);
      } else if (bed.palette === 'ivory-foxglove') {
        if (roll < 0.44) foxgloveMatrices.push(m);
        else if (roll < 0.80) roseMatrices.push(m);
        else lavenderMatrices.push(m);
      } else {
        if (roll < 0.44) lavenderMatrices.push(m);
        else if (roll < 0.76) foxgloveMatrices.push(m);
        else roseMatrices.push(m);
      }
    }
  }

  // 3. Protected Wall Wildflower Fallbacks (only visible on Fire TV / before `EnglishFlowers.glb` & `AbbeyShrubs.glb` load!)
  const borderFlowerCount = Math.round(90 * densityScale);
  const wallSpanZ = COURTYARD_SOUTH_WALL_Z - COURTYARD_NORTH_WALL_Z - 3.2;
  for (let i = 0; i < borderFlowerCount; i++) {
    const side = i % 4;
    let gx = 0;
    let gz = 0;
    if (side === 0) {
      gx = -COURTYARD_WALL_HALF_X + 0.38 + randFlora() * 0.56;
      gz = COURTYARD_NORTH_WALL_Z + 1.6 + randFlora() * wallSpanZ;
      if (gz > 17.3 && gz < 22.7) continue;
    } else if (side === 1) {
      gx = COURTYARD_WALL_HALF_X - 0.38 - randFlora() * 0.56;
      gz = COURTYARD_NORTH_WALL_Z + 1.6 + randFlora() * wallSpanZ;
      if (gz > 17.3 && gz < 22.7) continue;
    } else if (side === 2) {
      gx = -19.2 + randFlora() * 38.4;
      if (Math.abs(gx) < 2.2) continue; // Keep North Bench Alcove clear
      gz = COURTYARD_NORTH_WALL_Z + 0.38 + randFlora() * 0.56;
    } else {
      gx = (randFlora() > 0.5 ? 1 : -1) * (4.4 + randFlora() * 15.2);
      gz = COURTYARD_SOUTH_WALL_Z - 0.38 - randFlora() * 0.56;
    }
    dummy.position.set(gx, -0.015, gz);
    dummy.rotation.set(0, randFlora() * Math.PI, 0);
    const sc = 0.58 + randFlora() * 0.40;
    dummy.scale.set(sc, sc * 0.92, sc);
    dummy.updateMatrix();
    const pick = randFlora();
    if (pick > 0.55) lavenderMatrices.push(dummy.matrix.clone());
    else roseMatrices.push(dummy.matrix.clone());
  }

  // 4. Dense 3D Swaying Curved-Blade English Courtyard Lawn Grass Carpet (ZERO 2D X-cards!)
  {
    const isOnOpenCourtyardLawn = (x: number, z: number): boolean => {
      // Skip inside cathedral & flying buttresses (`|x| < 12.36`, and buttress plinths out to `|x| = 14.36`)
      if (Math.abs(x) < 12.36 && z > -35.55 && z < 4.45) return false;
      if (Math.abs(x) < 14.48 && z > -35.4 && z < 5.55) {
        for (const pz of CATHEDRAL_PIER_Z_LINES) {
          if (Math.abs(z - pz) < 0.88) return false;
        }
        if (Math.abs(x) < 12.36) return false;
      }
      // Skip South Entrance Porch & South Tower corner buttresses
      if (Math.abs(x) < 6.0 && z > 3.6 && z < 9.35) return false;
      if (Math.abs(x) > 7.1 && Math.abs(x) < 13.0 && z > 3.4 && z < 5.65) return false;
      // Skip all Cotswold flagstone walkways, North Bench Alcove & raised octagonal Fountain Plaza
      if (Math.abs(x) <= 3.42 && z >= 9.0 && z <= 39.4) return false;
      if (z >= 17.55 && z <= 22.45 && Math.abs(x) <= 21.0) return false;
      if (Math.hypot(x - COURTYARD_FOUNTAIN.x, z - COURTYARD_FOUNTAIN.z) <= 7.25) return false;
      if (Math.abs(x) >= 14.58 && Math.abs(x) <= 18.42 && z >= -43.45 && z <= 36.45) return false;
      if (Math.abs(x) <= 18.42 && z >= -43.45 && z <= -38.98) return false;
      if (Math.abs(x) <= 1.88 && z >= -44.45 && z <= -43.0) return false; // North Bench Stone Alcove
      if (Math.abs(x) <= 18.42 && z >= 32.58 && z <= 36.45) return false;
      // Skip gravel parterre quadrants & North Apse gravel
      if (Math.abs(x) >= 3.2 && Math.abs(x) <= 14.8 && z >= 9.2 && z <= 32.8) return false;
      if (Math.abs(x) <= 14.8 && z >= -39.2 && z <= -35.3) return false;
      // Skip the winding gravel country lane, cottage footpath, Brook Cottage footprint & stone bridge outside the South gate
      if (z > COURTYARD_SOUTH_WALL_Z + 0.1 && Math.abs(x - getSouthLaneCenterX(z)) < 3.15) return false;
      if (z > COURTYARD_SOUTH_WALL_Z + 3.0 && isNearCottageFootpath(x, z, 1.55)) return false;
      if (z > COURTYARD_SOUTH_WALL_Z + 12.0 && isInsideBrookCottageFootprint(x, z, 0.7)) return false;
      if (z > 70.0 && z < 94.0) {
        const bl = worldToAbbeyBridgeLocal(x, z);
        if (Math.abs(bl.lx) < ABBEY_VALLEY_BRIDGE.halfSpanX + 0.9 && Math.abs(bl.lz) < 3.6) return false;
      }
      // Skip right inside circular stone tree pits
      for (const t of COURTYARD_TREES) {
        const pr = (t.kind === 'oak' ? 1.08 : 0.68) + 0.08;
        if (Math.hypot(x - t.x, z - t.z) < pr) return false;
      }
      return true;
    };

    const pushLawnTuft = (lx: number, lz: number, scaleBias = 1.0, outerTerrain = false) => {
      if (!isOnOpenCourtyardLawn(lx, lz)) return;
      const baseY = outerTerrain ? getOuterCountrysideY(lx, lz) - 0.012 : -0.014;
      dummy.position.set(lx, baseY, lz);
      dummy.rotation.set(0, randFlora() * Math.PI * 2, 0);
      const scW = (0.86 + randFlora() * 0.42) * scaleBias;
      const scH = (0.82 + randFlora() * 0.48) * scaleBias;
      dummy.scale.set(scW, scH, scW);
      dummy.updateMatrix();
      if (outerTerrain) {
        outerLawnGrassMatrices.push(dummy.matrix.clone());
      } else {
        interiorLawnGrassMatrices.push(dummy.matrix.clone());
      }
    };

    const scatterLawnGrid = (
      minX: number,
      maxX: number,
      minZ: number,
      maxZ: number,
      stepM: number,
      scaleBias = 1.0,
      outerTerrain = false
    ) => {
      for (let gx = minX + stepM * 0.35; gx <= maxX; gx += stepM) {
        for (let gz = minZ + stepM * 0.35; gz <= maxZ; gz += stepM) {
          const jx = gx + (randFlora() - 0.5) * stepM * 0.78;
          const jz = gz + (randFlora() - 0.5) * stepM * 0.78;
          pushLawnTuft(jx, jz, scaleBias, outerTerrain);
        }
      }
    };

    // High-visibility hero lawn panels (dense overlapping slender meadow carpet for close-up wildlife views!)
    const heroStep = lowPoly ? 1.05 : isMobile ? 0.48 : 0.36;
    // Outer abbey perimeter strips & South gate corner lawns
    const outerStep = lowPoly ? 1.45 : isMobile ? 0.62 : 0.46;
    for (const sgn of [-1, 1] as const) {
      // 1. East & West Cathedral Flank Meadow Bays (`|x| = 12.38..14.56m`, `z = -34.8..+8.9m`)
      scatterLawnGrid(
        sgn === 1 ? 12.38 : -14.56,
        sgn === 1 ? 14.56 : -12.38,
        -34.8,
        8.9,
        heroStep,
        1.08
      );
      // 2. Sunlit South Belfry Tower Flanking Lawns (`|x| = 6.05..12.38m`, `z = 5.4..9.08m`)
      scatterLawnGrid(
        sgn === 1 ? 6.05 : -12.38,
        sgn === 1 ? 12.38 : -6.05,
        5.4,
        9.08,
        heroStep,
        1.06
      );
      // 3. Outer East & West Abbey Wall Meadow Strips (`|x| = 18.46..20.68m`, `z = -43.0..+36.4m`)
      scatterLawnGrid(
        sgn === 1 ? 18.46 : -20.68,
        sgn === 1 ? 20.68 : -18.46,
        -43.0,
        36.4,
        outerStep,
        1.12
      );
      // 4. South Corner Lawns flanking the wrought-iron countryside gate (`|x| = 3.55..20.5m`, `z = 36.5..38.65m`)
      scatterLawnGrid(
        sgn === 1 ? 3.55 : -20.5,
        sgn === 1 ? 20.5 : -3.55,
        36.5,
        38.65,
        outerStep,
        1.08
      );
    }
    // 5. North Apse Perimeter Abbey Lawn Strip (`x = -20.5..+20.5m, z = -46.15..-43.45m` — lush 3D grass around North Bench!)
    scatterLawnGrid(-20.5, 20.5, -46.15, -43.45, outerStep, 1.10);
    // 6. Near sunlit meadow verges outside the South wrought-iron vista gate (`z = 39.8..54.5m`, skipping the winding lane!)
    scatterLawnGrid(-16.0, 16.0, 39.8, 54.5, outerStep * 1.45, 1.24, true);
  }

  // 5. Beautiful Grounded Climbing English Ivy & Coping-Draping Ivy Curtains (ZERO Floating Mid-Wall Blobs!)
  {
    const climbCount = Math.round(44 * densityScale);
    for (let i = 0; i < climbCount; i++) {
      const side = i % 5; // 0,1 = West, 2,3 = East, 4 = North/South
      const wScale = 0.85 + randFlora() * 0.65;
      const hScale = 0.82 + randFlora() * 0.42;
      if (side <= 1) {
        const iz = COURTYARD_NORTH_WALL_Z + 2.4 + randFlora() * (wallSpanZ - 2.0);
        if (iz > 17.0 && iz < 23.0) continue;
        dummy.position.set(-COURTYARD_WALL_HALF_X + 0.055, -0.01, iz);
        dummy.rotation.set(0, Math.PI * 0.5, 0);
      } else if (side <= 3) {
        const iz = COURTYARD_NORTH_WALL_Z + 2.4 + randFlora() * (wallSpanZ - 2.0);
        if (iz > 17.0 && iz < 23.0) continue;
        dummy.position.set(COURTYARD_WALL_HALF_X - 0.055, -0.01, iz);
        dummy.rotation.set(0, -Math.PI * 0.5, 0);
      } else if (i % 2 === 0) {
        dummy.position.set(-18.5 + randFlora() * 37.0, -0.01, COURTYARD_NORTH_WALL_Z + 0.055);
        dummy.rotation.set(0, 0, 0);
      } else {
        const sx = (randFlora() > 0.5 ? 1 : -1) * (5.2 + randFlora() * 14.2);
        dummy.position.set(sx, -0.01, COURTYARD_SOUTH_WALL_Z - 0.055);
        dummy.rotation.set(0, Math.PI, 0);
      }
      dummy.scale.set(wScale, hScale, 1);
      dummy.updateMatrix();
      ivyClimbMatrices.push(dummy.matrix.clone());
    }

    const drapeCount = Math.round(38 * densityScale);
    for (let i = 0; i < drapeCount; i++) {
      const side = i % 5;
      const wScale = 0.85 + randFlora() * 0.65;
      const hScale = 0.72 + randFlora() * 0.45;
      const topAnchorY = 3.58; // Anchored directly beneath the weathered limestone wall coping!
      if (side <= 1) {
        const iz = COURTYARD_NORTH_WALL_Z + 2.6 + randFlora() * (wallSpanZ - 2.4);
        dummy.position.set(-COURTYARD_WALL_HALF_X + 0.075, topAnchorY, iz);
        dummy.rotation.set(0, Math.PI * 0.5, 0);
      } else if (side <= 3) {
        const iz = COURTYARD_NORTH_WALL_Z + 2.6 + randFlora() * (wallSpanZ - 2.4);
        dummy.position.set(COURTYARD_WALL_HALF_X - 0.075, topAnchorY, iz);
        dummy.rotation.set(0, -Math.PI * 0.5, 0);
      } else if (i % 2 === 0) {
        dummy.position.set(-18.5 + randFlora() * 37.0, topAnchorY, COURTYARD_NORTH_WALL_Z + 0.075);
        dummy.rotation.set(0, 0, 0);
      } else {
        const sx = (randFlora() > 0.5 ? 1 : -1) * (5.2 + randFlora() * 14.2);
        dummy.position.set(sx, topAnchorY, COURTYARD_SOUTH_WALL_Z - 0.075);
        dummy.rotation.set(0, Math.PI, 0);
      }
      dummy.scale.set(wScale, hScale, 1);
      dummy.updateMatrix();
      ivyDrapeMatrices.push(dummy.matrix.clone());
    }
  }

  const tuftCardGeo = trackGeo(createCrossedCardGeometry(0.95, 0.90, true));
  const fernCardGeo = trackGeo(createCrossedCardGeometry(1.05, 0.62, true));
  const lawnBladeGeo = trackGeo(
    createSculpted3DGrassClumpGeometry(lowPoly ? 16 : isMobile ? 28 : 42, 0.31, !lowPoly)
  );
  const lawnBladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.74,
      metalness: 0.0,
    })
  );
  if (!lowPoly) {
    lawnBladeMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniforms.uWindTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
uniform float uWindTime;
varying float vBladeTip01;
varying vec3 vBladeWorldPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 instOrigin = vec3(0.0);
        #endif
        float tipRaw = clamp(position.y / 0.145, 0.0, 1.0);
        vBladeTip01 = tipRaw;
        float tipW = tipRaw * tipRaw;
        float bladePhase = position.x * 11.5 - position.z * 9.8;
        float wave = sin(uWindTime * 1.85 + instOrigin.x * 0.55 + instOrigin.z * 0.48 + bladePhase);
        float gust = cos(uWindTime * 1.15 - instOrigin.z * 0.38 + bladePhase * 0.7);
        transformed.x += (wave * 0.014 + gust * 0.007) * tipW;
        transformed.z += (gust * 0.011 - wave * 0.006) * tipW;
        #ifdef USE_INSTANCING
          vBladeWorldPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vBladeWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying float vBladeTip01;
varying vec3 vBladeWorldPos;`
        )
        .replace(
          '#include <tonemapping_fragment>',
          `// Grounded turf root AO + warm late-afternoon backlit translucent blade tip glow
        float rootAo = mix(0.66, 1.0, smoothstep(0.0, 0.34, vBladeTip01));
        vec3 sunDir = normalize(vec3(-0.62, 0.44, 0.65));
        vec3 viewDir = normalize(cameraPosition - vBladeWorldPos);
        float backLit = pow(clamp(dot(-viewDir, sunDir) * 0.5 + 0.5, 0.0, 1.0), 2.3);
        gl_FragColor.rgb = gl_FragColor.rgb * rootAo + vec3(0.14, 0.18, 0.028) * backLit * vBladeTip01 * vBladeTip01;
        #include <tonemapping_fragment>`
        );
    };
    lawnBladeMat.customProgramCacheKey = () => 'courtyard-3d-grass-blade-v2';
  }
  const ivyClimbGeo = trackGeo(new THREE.PlaneGeometry(1.85, 2.45));
  ivyClimbGeo.translate(0, 1.225, 0); // Strictly grounded at `y = 0`!
  const ivyDrapeGeo = trackGeo(new THREE.PlaneGeometry(1.85, 2.15));
  ivyDrapeGeo.translate(0, -1.075, 0); // Strictly anchored at top coping!

  addInstancedCards(
    treeCardGeo,
    makeSwayFoliageMat(boxwoodLeafTex, 0x2f4d28, 0.014),
    boxwoodMatrices,
    false,
    proceduralHedgesGroup
  );
  addInstancedCards(
    tuftCardGeo,
    makeSwayFoliageMat(lavenderTex, 0x7a62b5, 0.064),
    lavenderMatrices,
    false,
    proceduralFlowersGroup
  );
  addInstancedCards(
    tuftCardGeo,
    makeSwayFoliageMat(roseTex, 0xebb894, 0.044),
    roseMatrices,
    false,
    proceduralFlowersGroup
  );
  addInstancedCards(
    tuftCardGeo,
    makeSwayFoliageMat(foxgloveTex, 0xedd6c8, 0.058),
    foxgloveMatrices,
    false,
    proceduralFlowersGroup
  );
  // Route parterre understory fern cards into `proceduralFlowersGroup` so zero flat 2D X-cards survive after GLB load!
  addInstancedCards(
    fernCardGeo,
    makeSwayFoliageMat(fernTex, 0x3b632d, 0.036),
    fernMatrices,
    false,
    proceduralFlowersGroup
  );
  void grassMatrices;
  addInstancedCards(lawnBladeGeo, lawnBladeMat, interiorLawnGrassMatrices, false, proceduralInteriorLawnGroup);
  addInstancedCards(lawnBladeGeo, lawnBladeMat, outerLawnGrassMatrices, false, proceduralInteriorLawnGroup);
  addInstancedCards(
    ivyClimbGeo,
    makeSwayFoliageMat(ivyClimbTex, 0x264121, 0.012, 0.32),
    ivyClimbMatrices,
    false,
    proceduralIvyGroup
  );
  addInstancedCards(
    ivyDrapeGeo,
    makeSwayFoliageMat(ivyDrapeTex, 0x264121, 0.020, 0.32),
    ivyDrapeMatrices,
    false,
    proceduralIvyGroup
  );

  let hedgesFallbackDisposed = false;
  let shrubsFallbackDisposed = false;
  const maybeDisposeSharedHedgeCore = () => {
    if (!hedgesFallbackDisposed || !shrubsFallbackDisposed) return;
    try {
      hedgeCoreMat.dispose();
    } catch {
      // Ignore
    }
    if (boxwoodHedgeTex) {
      trackedTextures.delete(boxwoodHedgeTex);
      disposeTextureAndImage(boxwoodHedgeTex);
    }
  };

  const disposeFallbackGroup = (
    targetGroup: THREE.Group,
    exclusiveTextures: ReadonlyArray<THREE.Texture | null>
  ) => {
    targetGroup.visible = false;
    if (targetGroup.parent) {
      targetGroup.parent.remove(targetGroup);
    }
    const localMats = new Set<THREE.Material>();
    targetGroup.traverse((obj) => {
      if (obj instanceof THREE.InstancedMesh) {
        try {
          obj.dispose();
        } catch {
          // Ignore
        }
      } else if (obj instanceof THREE.Mesh) {
        try {
          obj.geometry?.dispose();
        } catch {
          // Ignore
        }
      }
      if (obj instanceof THREE.Mesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m && m !== hedgeCoreMat && m !== lawnBladeMat && m !== sharedMats.trimStoneMat) localMats.add(m);
        }
      }
    });
    targetGroup.clear();
    localMats.forEach((m) => {
      try {
        m.dispose();
      } catch {
        // Ignore
      }
    });
    for (const tex of exclusiveTextures) {
      if (!tex) continue;
      trackedTextures.delete(tex);
      disposeTextureAndImage(tex);
    }
  };

  // ── F. Drifting Sunlit Late-Afternoon Golden Pollen Motes ─────────────────────────────────
  const moteCount = lowPoly ? 60 : isMobile ? 120 : 200;
  const motePos = new Float32Array(moteCount * 3);
  const motePhase = new Float32Array(moteCount);
  const randMote = seededRand(3377);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (randMote() - 0.5) * 38;
    motePos[i * 3 + 1] = 0.65 + randMote() * 6.8;
    motePos[i * 3 + 2] = 5.5 + randMote() * 32.0;
    motePhase[i] = randMote() * Math.PI * 2;
  }
  const moteGeo = trackGeo(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(motePhase, 1));
  const moteUniforms = { uTime: { value: 0 } };
  const moteMat = trackMat(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: moteUniforms,
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.35 + aPhase) * 0.55;
          p.y += sin(uTime * 0.48 + aPhase * 1.7) * 0.32;
          p.z += cos(uTime * 0.28 + aPhase * 0.9) * 0.45;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(24.0 / max(1.0, -mv.z), 1.8, 5.2);
          vAlpha = 0.35 + 0.35 * sin(uTime * 1.1 + aPhase * 2.1);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float soft = smoothstep(0.5, 0.08, d);
          gl_FragColor = vec4(1.0, 0.89, 0.62, soft * vAlpha * 0.55);
        }
      `,
    })
  );
  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.frustumCulled = false;
  rootGroup.add(motePoints);

  const applyAbbeyLawnGroundTextures = (textures: AbbeyLawnGroundTextureSet | null) => {
    const fallbackNormal = !lowPoly ? neutralFlatNormalTex : null;
    const fallbackOrm = !lowPoly ? neutralOrmTex : null;
    if (textures) {
      const prevHasMap = Boolean(meadowMat.map);
      meadowMat.color.setHex(0xffffff);
      meadowMat.map = textures.map;
      if (!lowPoly) {
        meadowMat.normalMap = textures.normalMap ?? fallbackNormal;
        meadowMat.normalScale.set(textures.normalMap ? 0.78 : 0, textures.normalMap ? 0.78 : 0);
        meadowMat.aoMap = textures.ormMap ?? fallbackOrm;
        meadowMat.roughnessMap = textures.ormMap ?? fallbackOrm;
        meadowMat.metalnessMap = textures.ormMap ?? fallbackOrm;
        meadowMat.roughness = 1.0;
      } else {
        meadowMat.bumpMap = textures.map;
        meadowMat.roughness = 0.90;
      }
      meadowMat.metalness = 0.0;
      if (textures.contactFieldTexture) {
        meadowContactUniforms.uLawnContactField.value = textures.contactFieldTexture;
        meadowContactUniforms.uLawnContactRect.value = textures.contactFieldRect;
        meadowContactUniforms.uLawnContactEnabled.value = 1.0;
      } else {
        meadowContactUniforms.uLawnContactField.value = dummyLawnContactTex;
        meadowContactUniforms.uLawnContactEnabled.value = 0.0;
      }
      if (!prevHasMap) meadowMat.needsUpdate = true;

      // Match Abbey Valley rolling meadows seamlessly to the same photographic English turf bake (zero extra VRAM!)
      const prevOuterHasMap = Boolean(outerPastureMat.map);
      outerPastureMat.color.setHex(0xffffff);
      outerPastureMat.map = textures.map;
      if (!lowPoly) {
        outerPastureMat.normalMap = textures.normalMap ?? fallbackNormal;
        outerPastureMat.normalScale.set(textures.normalMap ? 0.68 : 0, textures.normalMap ? 0.68 : 0);
        outerPastureMat.aoMap = textures.ormMap ?? fallbackOrm;
        outerPastureMat.roughnessMap = textures.ormMap ?? fallbackOrm;
        outerPastureMat.metalnessMap = textures.ormMap ?? fallbackOrm;
        outerPastureMat.roughness = 1.0;
      } else {
        outerPastureMat.bumpMap = textures.map;
        outerPastureMat.roughness = 0.90;
      }
      outerPastureMat.metalness = 0.0;
      if (!prevOuterHasMap) outerPastureMat.needsUpdate = true;
    } else {
      const prevHasMap = Boolean(meadowMat.map);
      meadowMat.color.setHex(lawnTex ? 0xffffff : 0x455c35);
      meadowMat.map = lawnTex;
      if (!lowPoly) {
        meadowMat.normalMap = fallbackNormal;
        meadowMat.normalScale.set(0, 0);
        meadowMat.aoMap = fallbackOrm;
        meadowMat.roughnessMap = fallbackOrm;
        meadowMat.metalnessMap = fallbackOrm;
        meadowMat.roughness = 1.0;
      } else {
        meadowMat.bumpMap = lawnTex;
        meadowMat.roughness = 0.90;
      }
      meadowMat.metalness = 0.0;
      meadowContactUniforms.uLawnContactField.value = dummyLawnContactTex;
      meadowContactUniforms.uLawnContactEnabled.value = 0.0;
      if (prevHasMap !== Boolean(lawnTex)) meadowMat.needsUpdate = true;

      const prevOuterHasMap = Boolean(outerPastureMat.map);
      outerPastureMat.color.setHex(0xffffff);
      outerPastureMat.map = lawnTex;
      if (!lowPoly) {
        outerPastureMat.normalMap = fallbackNormal;
        outerPastureMat.normalScale.set(0, 0);
        outerPastureMat.aoMap = fallbackOrm;
        outerPastureMat.roughnessMap = fallbackOrm;
        outerPastureMat.metalnessMap = fallbackOrm;
        outerPastureMat.roughness = 1.0;
      } else {
        outerPastureMat.bumpMap = lawnTex;
        outerPastureMat.roughness = 0.90;
      }
      outerPastureMat.metalness = 0.0;
      if (prevOuterHasMap !== Boolean(lawnTex)) outerPastureMat.needsUpdate = true;
    }
  };

  return {
    rootGroup,
    skyDomeMesh: skyDome.mesh,
    southGateLeftGroup,
    southGateRightGroup,
    setSouthGateState,
    setHeroBridgeLoaded: (loaded: boolean) => {
      if (southLaneBridgeSpanMesh) {
        southLaneBridgeSpanMesh.visible = !loaded;
      }
    },
    setProceduralTreesVisible: (visible: boolean) => {
      proceduralTreesGroup.visible = visible;
    },
    setProceduralHedgesVisible: (visible: boolean) => {
      proceduralHedgesGroup.visible = visible;
    },
    setProceduralFlowersVisible: (visible: boolean) => {
      proceduralFlowersGroup.visible = visible;
    },
    setProceduralIvyVisible: (visible: boolean) => {
      proceduralIvyGroup.visible = visible;
    },
    setProceduralShrubsVisible: (visible: boolean) => {
      proceduralShrubsGroup.visible = visible;
    },
    setProceduralInteriorLawnVisible: (visible: boolean) => {
      proceduralInteriorLawnGroup.visible = visible;
    },
    applyAbbeyLawnGroundTextures,
    disposeProceduralTrees: () => {
      disposeFallbackGroup(proceduralTreesGroup, [oakLeafTex, cypressLeafTex, barkTex]);
    },
    disposeProceduralHedges: () => {
      hedgesFallbackDisposed = true;
      disposeFallbackGroup(proceduralHedgesGroup, [boxwoodLeafTex]);
      maybeDisposeSharedHedgeCore();
    },
    disposeProceduralFlowers: () => {
      disposeFallbackGroup(proceduralFlowersGroup, [lavenderTex, roseTex, foxgloveTex, fernTex]);
    },
    disposeProceduralIvy: () => {
      disposeFallbackGroup(proceduralIvyGroup, [ivyClimbTex, ivyDrapeTex]);
    },
    disposeProceduralShrubs: () => {
      shrubsFallbackDisposed = true;
      disposeFallbackGroup(proceduralShrubsGroup, []);
      maybeDisposeSharedHedgeCore();
    },
    disposeProceduralInteriorLawn: () => {
      disposeFallbackGroup(proceduralInteriorLawnGroup, []);
    },
    disposeProceduralValleyPathKerbs: () => {
      disposeFallbackGroup(proceduralValleyPathKerbsGroup, []);
    },
    update: (timeSec: number, cameraWorldPos: THREE.Vector3, reducedMotion: boolean) => {
      skyDome.mesh.position.copy(cameraWorldPos);
      const t = reducedMotion ? 0 : timeSec;
      skyDome.uniforms.uTime.value = t;
      fountainWater.uniforms.uTime.value = t;
      brookUniforms.uTime.value = t;
      windUniforms.uWindTime.value = t;
      moteUniforms.uTime.value = t;
    },
    dispose: () => {
      trackedTextures.forEach((tex) => disposeTextureAndImage(tex));
      trackedTextures.clear();
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          // Ignore already-disposed fallback resource
        }
      }
    },
  };
}
