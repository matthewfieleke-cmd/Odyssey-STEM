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
  STONE_TILES_PER_METER,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  mergeStaticGeometries,
} from './greatHallCathedralGeometry';
import {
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

export interface GreatHallCourtyardStageAssembly {
  rootGroup: THREE.Group;
  skyDomeMesh: THREE.Mesh;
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

  // Rich natural deep olive-emerald turf base (warmed for late-afternoon sun, never neon!)
  ctx.fillStyle = '#3a4f2d';
  ctx.fillRect(0, 0, size, size);

  // Soft organic sun-dappled soil & moss patches
  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 14 + rand() * 38;
    const warm = rand() > 0.5;
    ctx.fillStyle = warm ? 'rgba(84, 102, 48, 0.18)' : 'rgba(40, 58, 30, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp layered grass blades, golden sunlit tips & micro-clover detail
  for (let i = 0; i < 4600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 6 + rand() * 13;
    const ang = (rand() - 0.5) * 1.4 - Math.PI * 0.5;
    const g = 78 + Math.floor(rand() * 52);
    const r = Math.floor(g * (0.64 + rand() * 0.22));
    const b = Math.floor(g * (0.36 + rand() * 0.12));
    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.72)`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

function createCotswoldGravelTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(8831);

  ctx.fillStyle = '#9c8c72';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 5500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rad = 1.2 + rand() * 3.4;
    const l = 115 + Math.floor(rand() * 78);
    ctx.fillStyle = `rgb(${l + 10}, ${l}, ${Math.max(55, l - 22)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rad, rad * (0.65 + rand() * 0.35), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

/**
 * Dedicated sunlit warm Cotswold Limestone Courtyard Flagstone texture (`repeat = (1, 1)`!)
 * so outdoor walkways & the octagonal Fountain Plaza render crisp carved paving slabs,
 * recessed mossy mortar joints, and natural stone-block shade variation without double-tiling.
 */
function createCourtyardFlagstoneTexture(size = 512, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(6421);

  // Recessed warm earth/moss mortar bed between weathered abbey flagstones
  ctx.fillStyle = '#5c5344';
  ctx.fillRect(0, 0, size, size);

  const rows = 6;
  const cols = 4;
  const rowH = size / rows;
  const colW = size / cols;
  const joint = Math.max(2.5, size * 0.008);

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const y = r * rowH;
      const w = colW - joint;
      const h = rowH - joint;

      // Natural warm honey-limestone slab variation (muted sandstone & pale cream blocks)
      const base = 158 + Math.floor(rand() * 32);
      const warm = Math.floor(rand() * 14);
      const sr = Math.min(228, base + 12 + warm);
      const sg = Math.min(218, base + 4 + Math.floor(warm * 0.7));
      const sb = Math.max(108, base - 16);

      ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
      ctx.fillRect(x + joint * 0.5, y + joint * 0.5, w, h);

      // Soft bevel highlight on upper/left stone edge + warm shadow along lower/right seam
      ctx.fillStyle = 'rgba(255, 248, 232, 0.24)';
      ctx.fillRect(x + joint * 0.5, y + joint * 0.5, w, 2.2);
      ctx.fillRect(x + joint * 0.5, y + joint * 0.5, 2.2, h);
      ctx.fillStyle = 'rgba(58, 48, 36, 0.28)';
      ctx.fillRect(x + joint * 0.5, y + joint * 0.5 + h - 2.5, w, 2.5);
      ctx.fillRect(x + joint * 0.5 + w - 2.5, y + joint * 0.5, 2.5, h);

      // Subtle weathered stone pitting & warm lichen patina speckles inside each slab
      for (let p = 0; p < 46; p++) {
        const px = x + joint + rand() * (w - joint);
        const py = y + joint + rand() * (h - joint);
        const pr = 1.0 + rand() * 3.2;
        ctx.fillStyle =
          rand() > 0.55 ? 'rgba(95, 82, 64, 0.14)' : 'rgba(246, 238, 218, 0.14)';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Faint mossy wisps tucked right into random horizontal mortar joints
      if (rand() > 0.52) {
        ctx.fillStyle = 'rgba(84, 102, 56, 0.34)';
        ctx.fillRect(x + rand() * w * 0.5, y - 1, w * (0.18 + rand() * 0.3), joint + 2);
      }
    }
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

function createAgedOakBarkTexture(size = 256, maxAnisotropy = 8): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(5153);

  ctx.fillStyle = '#473a2e';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 360; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 2 + rand() * 5;
    const h = 24 + rand() * 70;
    const dark = rand() > 0.45;
    ctx.fillStyle = dark ? 'rgba(34, 25, 18, 0.48)' : 'rgba(116, 102, 86, 0.24)';
    ctx.fillRect(x, y, w, h);
  }
  return wrapRepeatTexture(canvas, 1, 1, maxAnisotropy);
}

type BotanicalCardKind = 'oak' | 'cypress' | 'boxwood' | 'lavender' | 'rose' | 'foxglove' | 'grass' | 'ivy';

function createBotanicalCardTexture(kind: BotanicalCardKind, size = 256): THREE.CanvasTexture | null {
  const c = makeCanvas(size, size);
  if (!c) return null;
  const { canvas, ctx } = c;
  const rand = seededRand(kind.charCodeAt(0) * 97 + kind.charCodeAt(kind.length - 1) * 31);
  ctx.clearRect(0, 0, size, size);

  if (kind === 'oak' || kind === 'boxwood' || kind === 'ivy') {
    const leafCount = kind === 'oak' ? 54 : kind === 'boxwood' ? 76 : 44;
    for (let i = 0; i < leafCount; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * (size * 0.36);
      const cx = size * 0.5 + Math.cos(ang) * dist;
      const cy = size * 0.5 + Math.sin(ang) * dist;
      const rx = (kind === 'oak' ? 14 : kind === 'ivy' ? 15 : 9) * (0.7 + rand() * 0.65);
      const ry = rx * (kind === 'oak' ? 0.58 : 0.72);
      const sunTip = 1 - Math.min(1, dist / (size * 0.42));
      const r = kind === 'oak' ? 52 + Math.floor(rand() * 44 + sunTip * 22) : 34 + Math.floor(rand() * 28);
      const g = kind === 'oak' ? 84 + Math.floor(rand() * 46 + sunTip * 24) : 68 + Math.floor(rand() * 34);
      const b = kind === 'oak' ? 34 + Math.floor(rand() * 20) : 32 + Math.floor(rand() * 18);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Subtle center leaf vein
      ctx.strokeStyle = `rgba(${Math.min(255, r + 28)}, ${Math.min(255, g + 28)}, ${Math.min(255, b + 14)}, 0.45)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.7, 0);
      ctx.lineTo(rx * 0.7, 0);
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === 'cypress') {
    for (let i = 0; i < 65; i++) {
      const cx = size * (0.26 + rand() * 0.48);
      const cy = size * (0.12 + rand() * 0.76);
      const len = 18 + rand() * 26;
      const g = 58 + Math.floor(rand() * 34);
      ctx.strokeStyle = `rgb(${Math.floor(g * 0.56)}, ${g}, ${Math.floor(g * 0.52)})`;
      ctx.lineWidth = 4.5 + rand() * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy + len * 0.45);
      ctx.lineTo(cx + (rand() - 0.5) * 14, cy - len * 0.55);
      ctx.stroke();
    }
  } else {
    // Ground-rooted botanical flower & ornamental grass tufts (bottom anchored cleanly at `y = size`)
    const stalks = kind === 'grass' ? 28 : kind === 'lavender' ? 22 : 16;
    for (let i = 0; i < stalks; i++) {
      const bx = size * (0.26 + rand() * 0.48);
      const tx = size * (0.10 + rand() * 0.80);
      const ty = size * (0.08 + rand() * 0.34);
      const ctrlX = (bx + tx) * 0.5 + (rand() - 0.5) * 26;
      const ctrlY = size * (0.55 + rand() * 0.16);
      const g = 74 + Math.floor(rand() * 42);
      ctx.strokeStyle = kind === 'lavender' ? `rgb(${Math.floor(g * 0.62)}, ${g}, ${Math.floor(g * 0.66)})` : `rgb(${Math.floor(g * 0.66)}, ${g}, ${Math.floor(g * 0.40)})`;
      ctx.lineWidth = kind === 'grass' ? 3.2 : 3.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, size);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tx, ty);
      ctx.stroke();

      // Blossoms crowning each stalk
      if (kind === 'lavender') {
        for (let f = 0; f < 6; f++) {
          const frac = f / 6;
          const fx = tx + (ctrlX - tx) * frac * 0.45;
          const fy = ty + frac * 48;
          ctx.fillStyle = f % 2 === 0 ? '#7d62b8' : '#a084dc';
          ctx.beginPath();
          ctx.ellipse(fx + (rand() - 0.5) * 8, fy, 6.5, 4.5, rand() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (kind === 'rose') {
        const roseColors = ['#f6e3c9', '#f2b88b', '#e68c74', '#fff2df'];
        const col = roseColors[i % roseColors.length];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 + rand();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(tx + Math.cos(a) * 6, ty + Math.sin(a) * 6, 8.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#e6b15c';
        ctx.beginPath();
        ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'foxglove') {
        for (let f = 0; f < 5; f++) {
          const fy = ty + f * 20;
          const fx = tx + (f % 2 === 0 ? -7 : 7);
          ctx.fillStyle = f % 2 === 0 ? '#f5ead6' : '#e6bfcf';
          ctx.beginPath();
          ctx.ellipse(fx, fy, 6.5, 9.5, f % 2 === 0 ? -0.4 : 0.4, 0, Math.PI * 2);
          ctx.fill();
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
  const geo = new THREE.SphereGeometry(240, 32, 24);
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
        vec3 groundCol = vec3(0.28, 0.31, 0.24);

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

        // Below horizon smoothly blends into soft hazy valley floor
        vec3 col = mix(groundCol, sky, smoothstep(-0.04, 0.02, elev));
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

// ── 3. Animated GLSL Rippling Fountain Water & Shimmering Parabolic Water Arcs ───────────────
function createFountainWaterRig(lowPoly: boolean): {
  group: THREE.Group;
  uniforms: { uTime: { value: number } };
  dispose: () => void;
} {
  const group = new THREE.Group();
  group.name = 'CourtyardFountainWaterRig';
  const uniforms = { uTime: { value: 0 } };
  const disposables: Array<{ dispose: () => void }> = [];

  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vLocalXZ;
      varying vec3 vWorldPos;
      void main() {
        vLocalXZ = position.xz;
        vec3 p = position;
        float r = length(p.xz);
        float ripple = sin(r * 11.0 - uTime * 3.8) * 0.011 + sin((p.x * 4.2 + p.z * 3.8) + uTime * 2.4) * 0.005;
        p.y += ripple * smoothstep(2.9, 0.4, r);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vLocalXZ;
      varying vec3 vWorldPos;
      void main() {
        float r = length(vLocalXZ);
        float ang = atan(vLocalXZ.y, vLocalXZ.x);
        // Concentric wave shimmer + 8 water-jet splash rings around r = 1.65m
        float wave = sin(r * 18.0 - uTime * 4.6) * 0.5 + 0.5;
        float jetSplash = 0.0;
        for (int i = 0; i < 8; i++) {
          float ja = float(i) * 0.78539816;
          vec2 jp = vec2(cos(ja), sin(ja)) * 1.62;
          float d = length(vLocalXZ - jp);
          jetSplash += exp(-d * 7.5) * (0.55 + 0.45 * sin(d * 28.0 - uTime * 7.5));
        }
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 n = normalize(vec3(
          cos(r * 18.0 - uTime * 4.6) * 0.14 * cos(ang),
          1.0,
          cos(r * 18.0 - uTime * 4.6) * 0.14 * sin(ang)
        ));
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
        vec3 deepPool = vec3(0.11, 0.30, 0.36);
        vec3 sunlitGoldSky = vec3(0.95, 0.80, 0.58);
        vec3 col = mix(deepPool, sunlitGoldSky, clamp(fresnel * 0.78 + wave * 0.12, 0.0, 0.88));
        col += vec3(0.96, 0.96, 0.94) * clamp(jetSplash * 0.48, 0.0, 0.72);
        float alpha = clamp(0.76 + fresnel * 0.18 + jetSplash * 0.15, 0.72, 0.95);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  disposables.push(waterMat);

  // Main octagonal basin water surface (`y = 0.56m, r = 2.86m`) + two upper scalloped bowl water disks!
  const mainPoolGeo = new THREE.CylinderGeometry(
    COURTYARD_FOUNTAIN.basinInnerRadiusM + 0.04,
    COURTYARD_FOUNTAIN.basinInnerRadiusM + 0.04,
    0.02,
    lowPoly ? 8 : 24
  );
  mainPoolGeo.rotateY(Math.PI / 8);
  const mainPool = new THREE.Mesh(mainPoolGeo, waterMat);
  mainPool.position.set(COURTYARD_FOUNTAIN.x, COURTYARD_FOUNTAIN.waterSurfaceY, COURTYARD_FOUNTAIN.z);
  group.add(mainPool);
  disposables.push(mainPoolGeo);

  for (const [ry, rr] of [
    [1.69, 1.14],
    [2.56, 0.62],
  ] as const) {
    const bowlWaterGeo = new THREE.CylinderGeometry(rr, rr, 0.015, lowPoly ? 12 : 20);
    const bowlWater = new THREE.Mesh(bowlWaterGeo, waterMat);
    bowlWater.position.set(COURTYARD_FOUNTAIN.x, ry, COURTYARD_FOUNTAIN.z);
    group.add(bowlWater);
    disposables.push(bowlWaterGeo);
  }

  // Shimmering translucent parabolic water streams cascading from upper bowl -> lower bowl -> main pool!
  const streamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float flow = fract(vUv.x * 3.5 - uTime * 2.4);
        float sparkle = 0.55 + 0.45 * sin(flow * 6.28318);
        vec3 col = mix(vec3(0.76, 0.88, 0.94), vec3(1.0, 0.94, 0.80), sparkle * 0.65);
        float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        gl_FragColor = vec4(col, (0.38 + 0.34 * sparkle) * edgeFade);
      }
    `,
  });
  disposables.push(streamMat);

  const arcParts: THREE.BufferGeometry[] = [];
  const jets = lowPoly ? 4 : 8;
  for (let i = 0; i < jets; i++) {
    const a = (i / jets) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Upper tier cascade (`r = 0.62 -> 1.02`, `y = 2.55 -> 1.69`)
    const upperCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 0.60, 2.56, COURTYARD_FOUNTAIN.z + sa * 0.60),
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 0.92, 2.42, COURTYARD_FOUNTAIN.z + sa * 0.92),
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 0.98, 1.68, COURTYARD_FOUNTAIN.z + sa * 0.98)
    );
    arcParts.push(new THREE.TubeGeometry(upperCurve, lowPoly ? 7 : 12, 0.022, 5, false));
    // Lower tier parabolic cascade (`r = 1.15 -> 1.62`, `y = 1.68 -> 0.56`)
    const lowerCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 1.14, 1.69, COURTYARD_FOUNTAIN.z + sa * 1.14),
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 1.54, 1.52, COURTYARD_FOUNTAIN.z + sa * 1.54),
      new THREE.Vector3(COURTYARD_FOUNTAIN.x + ca * 1.62, 0.55, COURTYARD_FOUNTAIN.z + sa * 1.62)
    );
    arcParts.push(new THREE.TubeGeometry(lowerCurve, lowPoly ? 8 : 14, 0.028, 5, false));
  }
  const mergedArcs = mergeStaticGeometries(arcParts);
  for (const p of arcParts) p.dispose();
  disposables.push(mergedArcs);
  group.add(new THREE.Mesh(mergedArcs, streamMat));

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

    // Gently raked forged wrought-iron backrest stanchion (`localZ = +0.24 -> +0.34m`, `y = 0.42..0.96m`)
    const stanchion = new THREE.BoxGeometry(0.045, 0.56, 0.036);
    stanchion.rotateX(-0.16);
    stanchion.translate(lx, 0.70, halfD + 0.045);
    addTransformed(ironParts, stanchion);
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

  // C. Two Gently Raked Weathered Oak Backrest Rails (front face strictly at `localZ >= +0.24m` -> zero robe clipping!)
  for (const [by, bz] of [
    [0.69, halfD + 0.048],
    [0.88, halfD + 0.080],
  ] as const) {
    const backRail = applyMetricBoxUvs(
      new THREE.BoxGeometry(COURTYARD_BENCH_WIDTH_M - 0.06, 0.135, 0.044),
      0.46
    );
    backRail.rotateX(-0.16);
    backRail.translate(0, by, bz);
    addTransformed(oakParts, backRail);
  }
}

// ── 5. Sculpted Courtyard Trees (Multi-Branch Curved Trunks + Backlit Leaf Cluster Cards!) ───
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
    const trunkTopY = h * 0.42;
    // Gently gnarled primary oak trunk
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(tree.x, 0, tree.z),
      new THREE.Vector3(tree.x + (rand() - 0.5) * 0.24, trunkTopY * 0.5, tree.z + (rand() - 0.5) * 0.24),
      new THREE.Vector3(tree.x + (rand() - 0.5) * 0.28, trunkTopY, tree.z + (rand() - 0.5) * 0.28),
    ]);
    barkParts.push(
      applyMetricTubeUvs(
        new THREE.TubeGeometry(trunkCurve, lowPoly ? 5 : 9, rBase * 0.78, lowPoly ? 6 : 9, false),
        trunkCurve.getLength(),
        rBase
      )
    );
    // Flared root buttress collar grounding trunk organically into the turf
    const rootFlare = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(rBase * 0.78, rBase * 1.28, 0.85, lowPoly ? 6 : 9),
      0.5
    );
    rootFlare.translate(tree.x, 0.42, tree.z);
    barkParts.push(rootFlare);

    const branchCount = lowPoly ? 4 : 6;
    const crownTips: THREE.Vector3[] = [new THREE.Vector3(tree.x, h * 0.86, tree.z)];
    for (let bi = 0; bi < branchCount; bi++) {
      const a = (bi / branchCount) * Math.PI * 2 + (rand() - 0.5) * 0.45;
      const spread = tree.crownRadiusM * (0.62 + rand() * 0.30);
      const tipY = h * (0.64 + rand() * 0.24);
      const startPt = trunkCurve.getPoint(0.75 + rand() * 0.25);
      const midPt = new THREE.Vector3(
        tree.x + Math.cos(a) * spread * 0.55,
        (startPt.y + tipY) * 0.54,
        tree.z + Math.sin(a) * spread * 0.55
      );
      const tipPt = new THREE.Vector3(
        tree.x + Math.cos(a) * spread,
        tipY,
        tree.z + Math.sin(a) * spread
      );
      const bCurve = new THREE.CatmullRomCurve3([startPt, midPt, tipPt]);
      barkParts.push(
        applyMetricTubeUvs(
          new THREE.TubeGeometry(bCurve, lowPoly ? 4 : 7, 0.145, 6, false),
          bCurve.getLength(),
          0.15
        )
      );
      crownTips.push(midPt.clone().add(new THREE.Vector3(0, 0.65, 0)), tipPt);
    }

    // Populate overlapping crossed botanical leaf cluster cards around every bough tip!
    const cardsPerCluster = lowPoly ? 4 : 8;
    for (const tip of crownTips) {
      for (let ci = 0; ci < cardsPerCluster; ci++) {
        const ox = (rand() - 0.5) * 2.15;
        const oy = (rand() - 0.35) * 1.65;
        const oz = (rand() - 0.5) * 2.15;
        const sc = 1.65 + rand() * 1.15;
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
 * Builds the complete Walled Botanical Courtyard, Stone Fountain, 6 Exact-Spec Benches,
 * Instanced Swaying Gardens, Sculpted Trees, Rolling Hills, and Late-Afternoon Sky Dome.
 */
export function createGreatHallCourtyardStageAssembly(
  sharedMats: CourtyardSharedMaterials,
  opts: { lowPoly: boolean; isMobile: boolean; maxAnisotropy: number }
): GreatHallCourtyardStageAssembly {
  const { lowPoly, isMobile, maxAnisotropy } = opts;
  const rootGroup = new THREE.Group();
  rootGroup.name = 'GreatHallCourtyardAndGardens';
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture | null>(t: T): T => {
    if (t) disposables.push(t);
    return t;
  };

  // ── A. Late-Afternoon Golden-Hour Sky Dome + Distant Rolling Countryside Hills ──────────────
  const skyDome = createLateAfternoonSkyDome();
  disposables.push(skyDome.mesh.geometry, skyDome.mesh.material as THREE.Material);

  // Two soft golden-hazed distant countryside hill rings visible over the 3.6m abbey walls & through the South gate!
  for (const [ringRadius, baseH, amp, colHex, seed] of [
    [118, 6.2, 6.8, 0x5c6d4d, 19],
    [168, 12.5, 11.2, 0x7e8386, 47],
  ] as const) {
    const segs = lowPoly ? 48 : 84;
    const hillGeo = trackGeo(new THREE.CylinderGeometry(ringRadius, ringRadius, 28, segs, 1, true));
    const pos = hillGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0) {
        const a = Math.atan2(pos.getZ(i), pos.getX(i));
        const wave =
          Math.sin(a * 3 + seed) * 0.45 +
          Math.sin(a * 7 - seed * 0.6) * 0.32 +
          Math.cos(a * 11 + seed * 1.4) * 0.23;
        pos.setY(i, baseH + wave * amp);
      } else {
        pos.setY(i, -16);
      }
    }
    pos.needsUpdate = true;
    hillGeo.computeVertexNormals();
    const hillMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: colHex,
        side: THREE.BackSide,
        fog: true,
      })
    );
    const hillMesh = new THREE.Mesh(hillGeo, hillMat);
    hillMesh.position.set(0, 0, -4);
    rootGroup.add(hillMesh);
  }

  // ── B. Ground Surfaces: Meadow Turf, Sunlit Cotswold Flagstones & Gravel Garden Paths ─────
  // NOTE: Vertex UVs are scaled directly in world meters (`pushGroundSlab` / `pushBox`), so all three
  // procedural ground maps keep `repeat = (1, 1)` to preserve razor-sharp grass blades, pebbles & mortar joints!
  const lawnTex = trackTex(createEnglishMeadowLawnTexture(lowPoly ? 256 : 512, maxAnisotropy));
  const gravelTex = trackTex(createCotswoldGravelTexture(lowPoly ? 256 : 512, maxAnisotropy));
  const courtyardFlagstoneTex = trackTex(
    createCourtyardFlagstoneTexture(lowPoly ? 256 : 512, maxAnisotropy)
  );
  const barkTex = trackTex(createAgedOakBarkTexture(lowPoly ? 128 : 256, maxAnisotropy));

  const meadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: lawnTex ? 0xffffff : 0x455c35,
      map: lawnTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  const courtyardFlagstoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: courtyardFlagstoneTex ? 0xffffff : 0xb5a68e,
      map: courtyardFlagstoneTex,
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const gravelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: gravelTex ? 0xffffff : 0xa39378,
      map: gravelTex,
      roughness: 0.94,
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
      color: 0x2c4526,
      roughness: 0.90,
      metalness: 0.0,
    })
  );

  // Continuous lush abbey meadow base spanning outside the entire cathedral footprint (`±42m × [-56..+54m]`)
  // Placed cleanly outside the interior Great Hall (`y = -0.025m`, split around the nave floor so ZERO turf enters the Hall!)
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
  // Four ground slabs cleanly surrounding the interior Great Hall (`|x| < 12.16, z in [-35.25..+3.95]`)
  pushGroundSlab(lawnParts, -38, 38, 3.95, 52, -0.018, 0.36); // South courtyard & beyond gate
  pushGroundSlab(lawnParts, -38, 38, -58, -35.25, -0.018, 0.36); // North Apse orchard & beyond wall
  pushGroundSlab(lawnParts, -38, -12.16, -35.25, 3.95, -0.018, 0.36); // West cloister lawn
  pushGroundSlab(lawnParts, 12.16, 38, -35.25, 3.95, -0.018, 0.36); // East cloister lawn
  const lawnGeo = trackGeo(mergeStaticGeometries(lawnParts));
  for (const p of lawnParts) p.dispose();
  const lawnMesh = new THREE.Mesh(lawnGeo, meadowMat);
  lawnMesh.receiveShadow = !lowPoly;
  rootGroup.add(lawnMesh);

  // Sunlit Cotswold Limestone Flagstone Processional Terrace, Fountain Plaza & 360° Abbey Cloister Walk!
  const COURTYARD_FLAGSTONE_TILES_PER_METER = 0.28;
  const flagstoneParts: THREE.BufferGeometry[] = [];
  // South Entrance Porch Terrace & Axial Processional Walkway (`z = 3.80 -> 39.0m`)
  pushBox(flagstoneParts, -5.8, 5.8, -0.06, 0.005, 3.80, 9.2, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, -3.2, 3.2, -0.06, 0.005, 9.2, 39.0, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // East-West Cross-Walk through the Central Stone Fountain (`z = 17.8..22.2m`)
  pushBox(flagstoneParts, -20.8, 20.8, -0.06, 0.005, 17.8, 22.2, COURTYARD_FLAGSTONE_TILES_PER_METER);
  // Octagonal Limestone Fountain Plaza Paving (`x = 0, z = +20.0m, r = 6.95m`)
  {
    const plaza = applyMetricCylinderUvs(
      new THREE.CylinderGeometry(6.95, 7.05, 0.065, 8),
      COURTYARD_FLAGSTONE_TILES_PER_METER
    );
    plaza.rotateY(Math.PI / 8);
    plaza.translate(COURTYARD_FOUNTAIN.x, -0.026, COURTYARD_FOUNTAIN.z);
    flagstoneParts.push(plaza);
  }
  // 360° Abbey Cloister Perimeter Walk looping cleanly around East/West flying buttresses & North Apse!
  pushBox(flagstoneParts, -18.2, -14.8, -0.06, 0.004, -43.2, 35.8, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, 14.8, 18.2, -0.06, 0.004, -43.2, 35.8, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, -18.2, 18.2, -0.06, 0.004, -43.2, -39.2, COURTYARD_FLAGSTONE_TILES_PER_METER);
  pushBox(flagstoneParts, -18.2, 18.2, -0.06, 0.004, 32.8, 36.2, COURTYARD_FLAGSTONE_TILES_PER_METER);

  const flagstoneGeo = trackGeo(mergeStaticGeometries(flagstoneParts));
  for (const p of flagstoneParts) p.dispose();
  const flagstoneMesh = new THREE.Mesh(flagstoneGeo, courtyardFlagstoneMat);
  flagstoneMesh.receiveShadow = !lowPoly;
  rootGroup.add(flagstoneMesh);

  // Cotswold Warm Buff Gravel Garden Paths wrapping neatly between the Parterres & North Apse terrace
  const gravelParts: THREE.BufferGeometry[] = [];
  pushGroundSlab(gravelParts, -16.8, -4.4, 7.8, 33.2, -0.004, 0.42);
  pushGroundSlab(gravelParts, 4.4, 16.8, 7.8, 33.2, -0.004, 0.42);
  pushGroundSlab(gravelParts, -12.0, 12.0, -44.2, -35.6, -0.004, 0.42);
  const gravelGeo = trackGeo(mergeStaticGeometries(gravelParts));
  for (const p of gravelParts) p.dispose();
  const gravelMesh = new THREE.Mesh(gravelGeo, gravelMat);
  gravelMesh.receiveShadow = !lowPoly;
  rootGroup.add(gravelMesh);

  // ── C. Merged Masonry, Trim, Wood, Wrought Iron & Brass Courtyard Architecture ──────────────
  const ashlarParts: THREE.BufferGeometry[] = [];
  const trimParts: THREE.BufferGeometry[] = [];
  const oakParts: THREE.BufferGeometry[] = [];
  const ironParts: THREE.BufferGeometry[] = [];
  const brassParts: THREE.BufferGeometry[] = [];
  const hedgeCoreParts: THREE.BufferGeometry[] = [];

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

    // Ornate Double Wrought-Iron Countryside Vista Gate (`x = -3.20 .. +3.20m`, open filigree so hills glow through!)
    const gZ = SZ + W_T * 0.5;
    for (const ry of [0.22, 1.55, 2.95]) {
      pushBox(ironParts, -GATE_HW, GATE_HW, ry - 0.035, ry + 0.035, gZ - 0.035, gZ + 0.035, 0.5);
    }
    // Arched top wrought-iron overthrow cresting
    const gateArch = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-GATE_HW, 2.95, gZ),
      new THREE.Vector3(0, 4.45, gZ),
      new THREE.Vector3(GATE_HW, 2.95, gZ)
    );
    ironParts.push(new THREE.TubeGeometry(gateArch, lowPoly ? 12 : 24, 0.048, 6, false));
    // Vertical spear-tip pickets with golden brass finial tips
    const picketCount = lowPoly ? 16 : 26;
    for (let pi = 0; pi <= picketCount; pi++) {
      const px = -GATE_HW + 0.16 + (pi / picketCount) * (GATE_HW * 2 - 0.32);
      const tNorm = 1 - Math.abs(px) / GATE_HW;
      const topY = 2.95 + Math.pow(Math.max(0, tNorm), 0.72) * 0.92;
      const bar = new THREE.CylinderGeometry(0.018, 0.018, topY - 0.12, 5);
      bar.translate(px, 0.12 + (topY - 0.12) * 0.5, gZ);
      ironParts.push(bar);
      const spear = new THREE.ConeGeometry(0.032, 0.14, 5);
      spear.translate(px, topY + 0.07, gZ);
      brassParts.push(spear);
    }
  }

  // 2. Hero Central Carved Octagonal Stone Fountain (`COURTYARD_FOUNTAIN` at `(0, +20.0m)`)
  {
    const fx = COURTYARD_FOUNTAIN.x;
    const fz = COURTYARD_FOUNTAIN.z;
    const stepR = COURTYARD_FOUNTAIN.outerStepRadiusM; // 3.65m
    const outerR = COURTYARD_FOUNTAIN.basinOuterRadiusM; // 3.25m
    const innerR = COURTYARD_FOUNTAIN.basinInnerRadiusM; // 2.82m
    const rimY = COURTYARD_FOUNTAIN.basinRimY; // 0.72m

    // Broad octagonal stone step apron (`y = 0..0.14m`)
    const stepBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(stepR, stepR + 0.10, 0.14, 8), STONE_TILES_PER_METER);
    stepBase.rotateY(Math.PI / 8);
    stepBase.translate(fx, 0.07, fz);
    trimParts.push(stepBase);

    // Dark recessed stone basin floor (`y = 0.14..0.24m`)
    const basinFloor = applyMetricCylinderUvs(new THREE.CylinderGeometry(innerR + 0.05, innerR + 0.05, 0.10, 8), STONE_TILES_PER_METER);
    basinFloor.rotateY(Math.PI / 8);
    basinFloor.translate(fx, 0.19, fz);
    ashlarParts.push(basinFloor);

    // Eight carved limestone basin walls + overhanging chamfered octagonal rim coping (`y = 0.14..0.72m`)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sideMidR = (outerR + innerR) * 0.5 * Math.cos(Math.PI / 8);
      const sideW = 2 * outerR * Math.sin(Math.PI / 8) + 0.12;
      const wall = applyMetricBoxUvs(new THREE.BoxGeometry(sideW, rimY - 0.14, outerR - innerR), STONE_TILES_PER_METER);
      wall.rotateY(-a + Math.PI * 0.5);
      wall.translate(fx + Math.cos(a) * sideMidR, 0.14 + (rimY - 0.14) * 0.5, fz + Math.sin(a) * sideMidR);
      ashlarParts.push(wall);

      // Wide overhanging bevelled stone coping lip on each of the 8 faces
      const cope = applyMetricBoxUvs(new THREE.BoxGeometry(sideW + 0.16, 0.11, outerR - innerR + 0.22), STONE_TILES_PER_METER);
      cope.rotateY(-a + Math.PI * 0.5);
      cope.translate(fx + Math.cos(a) * sideMidR, rimY + 0.02, fz + Math.sin(a) * sideMidR);
      trimParts.push(cope);

      // Carved stone corner pier pilaster & ornamental relief medallion on every octagon face
      const medR = outerR * Math.cos(Math.PI / 8) + 0.03;
      const med = new THREE.TorusGeometry(0.17, 0.032, 6, lowPoly ? 8 : 14);
      med.rotateY(-a + Math.PI * 0.5);
      med.translate(fx + Math.cos(a) * medR, 0.44, fz + Math.sin(a) * medR);
      trimParts.push(med);
    }

    // Sculpted Fluted Pedestal + Two Scalloped Tiered Limestone Bowls + Carved Acanthus Finial (`y = 0.24..3.45m`)
    const pedBase = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.66, 0.86, 0.46, 8), STONE_TILES_PER_METER);
    pedBase.translate(fx, 0.45, fz);
    const pedShaft = applyMetricCylinderUvs(new THREE.CylinderGeometry(0.38, 0.52, 0.92, lowPoly ? 8 : 14), STONE_TILES_PER_METER);
    pedShaft.translate(fx, 1.12, fz);
    trimParts.push(pedBase, pedShaft);

    // Lower grand scalloped stone bowl (`y = 1.48..1.74m, r = 1.28m`) via smooth LatheGeometry!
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
    const lowerBowl = new THREE.LatheGeometry(lowerBowlPts, lowPoly ? 16 : 28);
    lowerBowl.translate(fx, 0, fz);
    trimParts.push(lowerBowl);

    // Upper slender pedestal & upper scalloped stone bowl (`y = 1.70..2.62m, r = 0.72m`)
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
    const upperBowl = new THREE.LatheGeometry(upperBowlPts, lowPoly ? 14 : 24);
    upperBowl.translate(fx, 0, fz);
    trimParts.push(upperBowl);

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

  // 4. Four-Quadrant Parterre Beds: Raised Limestone Kerbs + Trimmed Boxwood Borders
  for (const bed of COURTYARD_PARTERRE_BEDS) {
    const kerbH = 0.24;
    const kerbT = 0.22;
    pushBox(trimParts, bed.minX, bed.maxX, 0, kerbH, bed.minZ, bed.minZ + kerbT);
    pushBox(trimParts, bed.minX, bed.maxX, 0, kerbH, bed.maxZ - kerbT, bed.maxZ);
    pushBox(trimParts, bed.minX, bed.minX + kerbT, 0, kerbH, bed.minZ + kerbT, bed.maxZ - kerbT);
    pushBox(trimParts, bed.maxX - kerbT, bed.maxX, 0, kerbH, bed.minZ + kerbT, bed.maxZ - kerbT);

    // Rich dark soil bed inside the limestone curbing (`y = 0.16m`)
    pushBox(ashlarParts, bed.minX + kerbT, bed.maxX - kerbT, 0, 0.14, bed.minZ + kerbT, bed.maxZ - kerbT);

    // Sculpted low trimmed Boxwood Parterre Hedge core (`y = 0.14..0.60m`) framing the inner flowerbed
    const hT = 0.46;
    const hInX0 = bed.minX + kerbT + 0.08;
    const hInX1 = bed.maxX - kerbT - 0.08;
    const hInZ0 = bed.minZ + kerbT + 0.08;
    const hInZ1 = bed.maxZ - kerbT - 0.08;
    pushBox(hedgeCoreParts, hInX0, hInX1, 0.14, bed.hedgeHeightM, hInZ0, hInZ0 + hT, 0.8);
    pushBox(hedgeCoreParts, hInX0, hInX1, 0.14, bed.hedgeHeightM, hInZ1 - hT, hInZ1, 0.8);
    pushBox(hedgeCoreParts, hInX0, hInX0 + hT, 0.14, bed.hedgeHeightM, hInZ0 + hT, hInZ1 - hT, 0.8);
    pushBox(hedgeCoreParts, hInX1 - hT, hInX1, 0.14, bed.hedgeHeightM, hInZ0 + hT, hInZ1 - hT, 0.8);
  }

  // Merge all batched static courtyard architecture & add to scene!
  const addMerged = (parts: THREE.BufferGeometry[], mat: THREE.Material, castShadow = false) => {
    if (parts.length === 0) return;
    const geo = trackGeo(mergeStaticGeometries(parts));
    for (const p of parts) p.dispose();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = !lowPoly;
    mesh.castShadow = castShadow && !lowPoly;
    rootGroup.add(mesh);
  };
  addMerged(ashlarParts, sharedMats.pierStoneMat, true);
  addMerged(trimParts, sharedMats.trimStoneMat, true);
  addMerged(oakParts, sharedMats.englishOakMat, true);
  addMerged(ironParts, sharedMats.forgedIronMat, false);
  addMerged(brassParts, sharedMats.antiqueBrassMat, false);
  addMerged(hedgeCoreParts, hedgeCoreMat, true);

  // ── D. Live Animated Fountain Water Rig ───────────────────────────────────────────────────
  const fountainWater = createFountainWaterRig(lowPoly);
  rootGroup.add(fountainWater.group);
  disposables.push(fountainWater);

  // ── E. Sculpted Trees + Instanced Swaying Botanical Flora (Vertex-Shader Wind!) ───────────
  const windUniforms = { uWindTime: { value: 0 } };
  const makeSwayFoliageMat = (
    tex: THREE.CanvasTexture | null,
    fallbackColor: number,
    windAmp: number
  ): THREE.MeshStandardMaterial => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: tex ? 0xffffff : fallbackColor,
        map: tex,
        alphaTest: tex ? 0.36 : 0,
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

  // 1. Sculpted Oak & Cypress Tree Trunks + Canopies
  const barkParts: THREE.BufferGeometry[] = [];
  const oakCardMatrices: THREE.Matrix4[] = [];
  const cypressCardMatrices: THREE.Matrix4[] = [];
  for (const tree of COURTYARD_TREES) {
    pushSculptedTree(tree, barkParts, oakCardMatrices, cypressCardMatrices, lowPoly);
  }
  addMerged(barkParts, barkMat, true);

  const foliageTexSize = lowPoly ? 128 : 256;
  const oakLeafTex = trackTex(createBotanicalCardTexture('oak', foliageTexSize));
  const cypressLeafTex = trackTex(createBotanicalCardTexture('cypress', foliageTexSize));
  const boxwoodLeafTex = trackTex(createBotanicalCardTexture('boxwood', foliageTexSize));
  const ivyTex = trackTex(createBotanicalCardTexture('ivy', foliageTexSize));
  const lavenderTex = trackTex(createBotanicalCardTexture('lavender', foliageTexSize));
  const roseTex = trackTex(createBotanicalCardTexture('rose', foliageTexSize));
  const foxgloveTex = trackTex(createBotanicalCardTexture('foxglove', foliageTexSize));
  const grassTex = trackTex(createBotanicalCardTexture('grass', foliageTexSize));

  const addInstancedCards = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    matrices: THREE.Matrix4[],
    castShadow = false
  ) => {
    if (matrices.length === 0) return;
    const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = castShadow && !lowPoly;
    inst.receiveShadow = !lowPoly;
    rootGroup.add(inst);
  };

  const treeCardGeo = trackGeo(createCrossedCardGeometry(1.0, 1.0, false));
  addInstancedCards(treeCardGeo, makeSwayFoliageMat(oakLeafTex, 0x4b6e34, 0.055), oakCardMatrices, true);
  addInstancedCards(treeCardGeo, makeSwayFoliageMat(cypressLeafTex, 0x2f4d2d, 0.035), cypressCardMatrices, true);

  // 2. Organic Boxwood Sprigs + Layered Botanical Parterre Flowers + Climbing Wall Ivy
  const densityScale = lowPoly ? 0.36 : isMobile ? 0.65 : 1.0;
  const randFlora = seededRand(9923);
  const dummy = new THREE.Object3D();

  const boxwoodMatrices: THREE.Matrix4[] = [];
  const lavenderMatrices: THREE.Matrix4[] = [];
  const roseMatrices: THREE.Matrix4[] = [];
  const foxgloveMatrices: THREE.Matrix4[] = [];
  const grassMatrices: THREE.Matrix4[] = [];
  const ivyMatrices: THREE.Matrix4[] = [];

  for (const bed of COURTYARD_PARTERRE_BEDS) {
    // Leafy boxwood outer sprig clusters softening every hedge edge!
    const sprigStep = lowPoly ? 0.95 : 0.56;
    const hY = bed.hedgeHeightM * 0.68;
    const hX0 = bed.minX + 0.50;
    const hX1 = bed.maxX - 0.50;
    const hZ0 = bed.minZ + 0.50;
    const hZ1 = bed.maxZ - 0.50;
    for (let x = hX0; x <= hX1; x += sprigStep) {
      for (const z of [hZ0, hZ1]) {
        dummy.position.set(x + (randFlora() - 0.5) * 0.16, hY, z + (randFlora() - 0.5) * 0.16);
        dummy.rotation.set(0, randFlora() * Math.PI, 0);
        const s = 0.52 + randFlora() * 0.22;
        dummy.scale.set(s, s * 0.85, s);
        dummy.updateMatrix();
        boxwoodMatrices.push(dummy.matrix.clone());
      }
    }
    for (let z = hZ0 + sprigStep; z < hZ1; z += sprigStep) {
      for (const x of [hX0, hX1]) {
        dummy.position.set(x + (randFlora() - 0.5) * 0.16, hY, z + (randFlora() - 0.5) * 0.16);
        dummy.rotation.set(0, randFlora() * Math.PI, 0);
        const s = 0.52 + randFlora() * 0.22;
        dummy.scale.set(s, s * 0.85, s);
        dummy.updateMatrix();
        boxwoodMatrices.push(dummy.matrix.clone());
      }
    }

    // Lush layered interior botanical flowerbeds!
    const flowerCount = Math.round(96 * densityScale);
    const inX0 = bed.minX + 0.95;
    const inX1 = bed.maxX - 0.95;
    const inZ0 = bed.minZ + 0.95;
    const inZ1 = bed.maxZ - 0.95;
    for (let fi = 0; fi < flowerCount; fi++) {
      const fx = inX0 + randFlora() * (inX1 - inX0);
      const fz = inZ0 + randFlora() * (inZ1 - inZ0);
      const roll = randFlora();
      dummy.position.set(fx, 0.13, fz);
      dummy.rotation.set(0, randFlora() * Math.PI * 2, 0);
      const sc = 0.58 + randFlora() * 0.44;
      dummy.scale.set(sc, sc * (0.85 + randFlora() * 0.42), sc);
      dummy.updateMatrix();
      const m = dummy.matrix.clone();
      if (bed.palette === 'lavender-rose') {
        if (roll < 0.48) lavenderMatrices.push(m);
        else if (roll < 0.84) roseMatrices.push(m);
        else grassMatrices.push(m);
      } else if (bed.palette === 'apricot-sage') {
        if (roll < 0.45) roseMatrices.push(m);
        else if (roll < 0.78) lavenderMatrices.push(m);
        else grassMatrices.push(m);
      } else if (bed.palette === 'ivory-foxglove') {
        if (roll < 0.44) foxgloveMatrices.push(m);
        else if (roll < 0.78) roseMatrices.push(m);
        else grassMatrices.push(m);
      } else {
        if (roll < 0.42) lavenderMatrices.push(m);
        else if (roll < 0.74) foxgloveMatrices.push(m);
        else grassMatrices.push(m);
      }
    }
  }

  // Sunlit ornamental grass & wildflower borders tucked naturally along the abbey garden walls & North Apse orchard!
  const borderGrassCount = Math.round(160 * densityScale);
  const wallSpanZ = COURTYARD_SOUTH_WALL_Z - COURTYARD_NORTH_WALL_Z - 3.0;
  for (let i = 0; i < borderGrassCount; i++) {
    const side = i % 4;
    let gx = 0;
    let gz = 0;
    if (side === 0) {
      gx = -COURTYARD_WALL_HALF_X + 0.55 + randFlora() * 1.4;
      gz = COURTYARD_NORTH_WALL_Z + 1.5 + randFlora() * wallSpanZ;
    } else if (side === 1) {
      gx = COURTYARD_WALL_HALF_X - 0.55 - randFlora() * 1.4;
      gz = COURTYARD_NORTH_WALL_Z + 1.5 + randFlora() * wallSpanZ;
    } else if (side === 2) {
      gx = -18 + randFlora() * 36;
      gz = COURTYARD_NORTH_WALL_Z + 0.65 + randFlora() * 1.4;
    } else {
      gx = (randFlora() > 0.5 ? 1 : -1) * (4.8 + randFlora() * 14.5);
      gz = COURTYARD_SOUTH_WALL_Z - 0.65 - randFlora() * 1.4;
    }
    dummy.position.set(gx, -0.01, gz);
    dummy.rotation.set(0, randFlora() * Math.PI, 0);
    const sc = 0.52 + randFlora() * 0.48;
    dummy.scale.set(sc, sc * 0.9, sc);
    dummy.updateMatrix();
    if (randFlora() > 0.72) lavenderMatrices.push(dummy.matrix.clone());
    else grassMatrices.push(dummy.matrix.clone());
  }

  // Trailing Climbing Ivy curtains draping naturally down sections of the East, West & North abbey walls!
  const ivyClusters = Math.round(64 * densityScale);
  for (let i = 0; i < ivyClusters; i++) {
    const onNorth = i % 5 === 0;
    const sgn = i % 2 === 0 ? -1 : 1;
    const iy = 0.85 + randFlora() * 2.45;
    if (onNorth) {
      dummy.position.set(-18 + randFlora() * 36, iy, COURTYARD_NORTH_WALL_Z + 0.04);
      dummy.rotation.set(0, 0, (randFlora() - 0.5) * 0.35);
    } else {
      dummy.position.set(
        sgn * (COURTYARD_WALL_HALF_X - 0.04),
        iy,
        COURTYARD_NORTH_WALL_Z + 2.5 + randFlora() * (wallSpanZ - 2.0)
      );
      dummy.rotation.set(0, Math.PI * 0.5, (randFlora() - 0.5) * 0.35);
    }
    const sc = 0.95 + randFlora() * 0.82;
    dummy.scale.set(sc, sc * 1.15, sc);
    dummy.updateMatrix();
    ivyMatrices.push(dummy.matrix.clone());
  }

  const tuftCardGeo = trackGeo(createCrossedCardGeometry(0.95, 0.88, true));
  const ivyPlaneGeo = trackGeo(new THREE.PlaneGeometry(1.15, 1.15));
  addInstancedCards(treeCardGeo, makeSwayFoliageMat(boxwoodLeafTex, 0x2f4d28, 0.015), boxwoodMatrices);
  addInstancedCards(tuftCardGeo, makeSwayFoliageMat(lavenderTex, 0x7a62b5, 0.068), lavenderMatrices);
  addInstancedCards(tuftCardGeo, makeSwayFoliageMat(roseTex, 0xebb894, 0.048), roseMatrices);
  addInstancedCards(tuftCardGeo, makeSwayFoliageMat(foxgloveTex, 0xedd6c8, 0.062), foxgloveMatrices);
  addInstancedCards(tuftCardGeo, makeSwayFoliageMat(grassTex, 0x5d7a3c, 0.075), grassMatrices);
  addInstancedCards(ivyPlaneGeo, makeSwayFoliageMat(ivyTex, 0x264121, 0.010), ivyMatrices);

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

  return {
    rootGroup,
    skyDomeMesh: skyDome.mesh,
    update: (timeSec: number, cameraWorldPos: THREE.Vector3, reducedMotion: boolean) => {
      skyDome.mesh.position.copy(cameraWorldPos);
      const t = reducedMotion ? 0 : timeSec;
      skyDome.uniforms.uTime.value = t;
      fountainWater.uniforms.uTime.value = t;
      windUniforms.uWindTime.value = t;
      moteUniforms.uTime.value = t;
    },
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
