/**
 * Cinema-Grade Three.js WebGL Stage for "The Great Hall of Odysseus" (0:55 Exact Match).
 *
 * Engineered to match `0:54.85` (`f_54_8.jpg`) of `Odyssey-Intro-55s.mp4` 1-to-1:
 *   • Table-free, wide wet-polished warm Cotswold limestone floor reflecting each portal's vivid spill light
 *   • Studio PBR `RoomEnvironment` IBL enabled across all devices + seamless ashlar & oak micro-relief maps
 *   • Illuminated pointed Gothic quadripartite ribbed groin-vault ceiling + far tri-lancet stained-glass apse
 *   • 8 open Gothic portals with blazing molten-gold inner rims, vivid 3D world vistas (including sapphire
 *     wireframe ridges for CS and cyan geodesic surface mesh for Math), and pure glowing cyan neon holographic icons
 *   • Full-body centered 3D Odysseus extracted from the 55s film (`odysseusVisualRig.ts`) with his long
 *     `~225°` bottom-left directional cloak & sun-staff floor shadow
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { SubjectId } from '../types/curriculum';
import {
  GREAT_HALL_ARCHWAYS,
  HALL_MAX_Z,
  HALL_MIN_Z,
  applyGreatHallLookDelta,
  applyGreatHallScrollThrust,
  beginArchwayWalkThrough,
  clampHall,
  createGreatHallNavigationState,
  setGreatHallCursorSteer,
  stepGreatHallState,
  type AimedArchwayMatch,
  type GreatHallArchwaySpec,
  type GreatHallNavigationState,
  type PortalNeonIconId,
} from './greatHallMath';
import { createOdysseus3DRig, updateOdysseus3DRig } from './odyssey3dActors';

export interface ProjectedArchwayPortal {
  subjectId: SubjectId;
  spec: GreatHallArchwaySpec;
  /** Viewport X in CSS pixels. */
  sx: number;
  /** Viewport Y in CSS pixels (positioned cleanly below the glowing cyan portal icon). */
  sy: number;
  /** Distance from Odysseus to archway (meters). */
  distanceM: number;
  /** True when in front of camera and within readable range. */
  visible: boolean;
  /** Aimed focus intensity [0..1]. */
  focus01: number;
  /** True when scrolling forward will walk Odysseus right through this archway. */
  readyForScrollEntry: boolean;
}

export interface GreatHallFrameTelemetry {
  portals: ProjectedArchwayPortal[];
  aimed: AimedArchwayMatch | null;
  aisleProgress01: number;
  wizardX: number;
  wizardZ: number;
  wizardBodyYaw: number;
  gazeYaw: number;
  gazePitch: number;
  sprintBlend01: number;
  crossingBloom01: number;
  crossingSubjectId: SubjectId | null;
  footstepSide: 'left' | 'right' | null;
  strideAmplitude01: number;
  completedEntrySubjectId: SubjectId | null;
}

export interface GreatHallMaterialUrls {
  limestoneFlagstones: string;
  gothicAshlarStone: string;
  weatheredOakWood: string;
  farStainedGlassApse: string;
}

export interface GreatHallWebglStageOptions {
  container: HTMLElement;
  hallTextureUrls: GreatHallMaterialUrls;
  chamberImageUrls: Record<SubjectId, string>;
  chamberMirrorX?: Partial<Record<SubjectId, 1 | -1>>;
  returningFromSubjectId?: SubjectId | null;
  reducedMotion?: boolean;
  onFrame: (telemetry: GreatHallFrameTelemetry) => void;
}

export interface GreatHallWebglStageHandle {
  applyScrollThrust: (
    thrustUnits: number,
    options?: { sprintHeld?: boolean; isContinuousKey?: boolean }
  ) => void;
  applyLookDelta: (dYawRad: number, dPitchRad: number) => void;
  setCursorSteer: (normX: number | null, normY: number | null) => void;
  setParallax: (px: number, py: number) => void;
  enterArchway: (subjectId: SubjectId) => void;
  aimAtArchway: (subjectId: SubjectId) => void;
  resetToIntroFraming: () => void;
  getState: () => Readonly<GreatHallNavigationState>;
  requestRender: () => void;
  dispose: () => void;
}

// Module-scope scratch vectors/objects (zero GC allocations inside render tick)
const _projVec = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function detectSoftwareWebGl(): boolean {
  if (typeof document === 'undefined') return true;
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

/**
 * Generates warm pale-honey Cotswold limestone fallback albedo + permanent tileable
 * grayscale bump & wet-polished roughness micro-relief maps matching `0:55`.
 */
function createPaleLimestoneMicroMaps(
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number
): {
  fallbackAlbedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  aCtx.fillStyle = '#736857';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#B8B8B8';
  rCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const rows = [0, 42, 88, 128, 174, 216, 256];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r];
    const h = rows[r + 1] - y0;
    let x = -Math.floor(rand() * 28);
    while (x < size) {
      const w = 36 + Math.floor(rand() * 34);
      const tone = rand();
      const baseR = Math.round(166 + tone * 28);
      const baseG = Math.round(152 + tone * 25);
      const baseB = Math.round(128 + tone * 22);

      const drawSlab = (ox: number) => {
        const pad = 1.3;
        const sx = ox + pad;
        const sy = y0 + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        if (sw <= 2 || sh <= 2) return;

        aCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        aCtx.fillRect(sx, sy, sw, sh);

        const bVal = Math.round(170 + tone * 60);
        bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
        bCtx.fillRect(sx, sy, sw, sh);

        // Polished slab centers (`68..126`) with matte mortar joints (`184`)
        const rVal = Math.round(68 + rand() * 58);
        rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
        rCtx.fillRect(sx, sy, sw, sh);
      };

      drawSlab(x);
      if (x < 0) drawSlab(x + size);
      if (x + w > size) drawSlab(x - size);
      x += w;
    }
  }

  for (let i = 0; i < 720; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 0.8 + rand() * 1.6;
    const dark = rand() > 0.45;
    bCtx.fillStyle = dark ? 'rgba(95, 95, 95, 0.20)' : 'rgba(245, 245, 245, 0.16)';
    bCtx.fillRect(px, py, rad, rad);
  }

  const fallbackAlbedo = new THREE.CanvasTexture(albedoCanvas);
  fallbackAlbedo.colorSpace = THREE.SRGBColorSpace;
  fallbackAlbedo.wrapS = THREE.RepeatWrapping;
  fallbackAlbedo.wrapT = THREE.RepeatWrapping;
  fallbackAlbedo.repeat.set(repeatX, repeatY);
  fallbackAlbedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeatX, repeatY);
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(repeatX, repeatY);
  roughness.anisotropy = maxAnisotropy;

  return { fallbackAlbedo, bump, roughness };
}

function createOakWoodMicroMaps(maxAnisotropy: number): {
  fallbackAlbedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const ac = document.createElement('canvas');
  ac.width = size;
  ac.height = size;
  const aCtx = ac.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bCtx = bc.getContext('2d')!;

  aCtx.fillStyle = '#4A311D';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.22) * 14;
    aCtx.fillStyle = y % 64 === 0 ? '#24160B' : `rgba(${78 + wave}, ${52 + wave * 0.6}, 30, 0.45)`;
    aCtx.fillRect(0, y, size, y % 64 === 0 ? 2 : 1.5);
    const bv = Math.round(135 + wave * 2.2);
    bCtx.fillStyle = y % 64 === 0 ? '#303030' : `rgb(${bv}, ${bv}, ${bv})`;
    bCtx.fillRect(0, y, size, 2);
  }

  const fallbackAlbedo = new THREE.CanvasTexture(ac);
  fallbackAlbedo.colorSpace = THREE.SRGBColorSpace;
  fallbackAlbedo.wrapS = THREE.RepeatWrapping;
  fallbackAlbedo.wrapT = THREE.RepeatWrapping;
  fallbackAlbedo.repeat.set(2, 2);
  fallbackAlbedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.anisotropy = maxAnisotropy;

  return { fallbackAlbedo, bump };
}

function createCandleHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 252, 228, 0.96)');
  g.addColorStop(0.22, 'rgba(255, 210, 114, 0.58)');
  g.addColorStop(0.56, 'rgba(245, 156, 52, 0.18)');
  g.addColorStop(1, 'rgba(245, 156, 52, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFeatheredSunbeamTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const vFade = Math.sin(Math.PI * Math.pow(v, 0.72)) * (1 - v * 0.28);
    for (let x = 0; x < w; x++) {
      const u = (x / (w - 1)) * 2 - 1;
      const hFade = Math.pow(Math.max(0, 1 - u * u), 1.85);
      const a = Math.max(0, Math.min(1, vFade * hFade));
      const idx = (y * w + x) * 4;
      data[idx] = 255;
      data[idx + 1] = 224;
      data[idx + 2] = 152;
      data[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClerestoryLancetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#FFF8E1');
  bg.addColorStop(0.42, '#FDE68A');
  bg.addColorStop(0.78, '#F5D08A');
  bg.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const palette = [
    'rgba(255, 248, 220, 0.85)',
    'rgba(253, 224, 112, 0.72)',
    'rgba(191, 219, 254, 0.52)',
    'rgba(251, 176, 96, 0.68)',
    'rgba(248, 180, 168, 0.50)',
    'rgba(226, 214, 178, 0.58)',
  ];
  let s = 9001;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const step = 26;
  for (let y = 0; y < h + step; y += step) {
    for (let x = 0; x < w + step; x += step) {
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.beginPath();
      ctx.moveTo(x, y - step * 0.5);
      ctx.lineTo(x + step * 0.5, y);
      ctx.lineTo(x, y + step * 0.5);
      ctx.lineTo(x - step * 0.5, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(58, 50, 40, 0.62)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#3E362C';
  ctx.lineWidth = 11;
  ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(w * 0.33, 0);
  ctx.lineTo(w * 0.33, h);
  ctx.moveTo(w * 0.67, 0);
  ctx.lineTo(w * 0.67, h);
  ctx.moveTo(0, h * 0.45);
  ctx.lineTo(w, h * 0.45);
  ctx.stroke();

  ctx.fillStyle = '#FFF9E6';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.16, w * 0.19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3E362C';
  ctx.lineWidth = 7;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates Odysseus's grounded boot contact shadow + long `~225°` bottom-left directional
 * cloak & sun-staff shadow across the polished flagstones matching `f_54_8.jpg` (`0:54.85`)!
 */
function createDirectionalWizardShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Boot contact shadow centered at `(156, 92)` so bottom-left tail extends cleanly toward `(24, 236)`
  const contact = ctx.createRadialGradient(156, 92, 6, 156, 92, 46);
  contact.addColorStop(0, 'rgba(14, 11, 8, 0.64)');
  contact.addColorStop(0.55, 'rgba(14, 11, 8, 0.28)');
  contact.addColorStop(1, 'rgba(14, 11, 8, 0)');
  ctx.fillStyle = contact;
  ctx.beginPath();
  ctx.arc(156, 92, 46, 0, Math.PI * 2);
  ctx.fill();

  // Long diagonal `~225°` cloak + pointed hat shadow cast by the upper-right clerestory sunbeams
  const cloakGrad = ctx.createLinearGradient(156, 92, 26, 232);
  cloakGrad.addColorStop(0, 'rgba(14, 11, 8, 0.50)');
  cloakGrad.addColorStop(0.52, 'rgba(14, 11, 8, 0.28)');
  cloakGrad.addColorStop(1, 'rgba(14, 11, 8, 0)');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(142, 82);
  ctx.lineTo(174, 102);
  ctx.lineTo(68, 224);
  ctx.lineTo(24, 236);
  ctx.lineTo(38, 192);
  ctx.closePath();
  ctx.fill();

  // Crisp thin sun-staff shadow line beside Odysseus's cloak shadow
  ctx.strokeStyle = cloakGrad;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(136, 86);
  ctx.lineTo(18, 196);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws the pure glowing cyan neon holographic portal icon matching `0:55` (`f_54_8.jpg`) 1-to-1:
 *   • `hourglass` (Big History)
 *   • `dna` (Biology)
 *   • `flask` (Chemistry)
 *   • `atom` (Physics)
 *   • `lightning` (Electrical Engineering)
 *   • `chip` (Computer Engineering)
 *   • `network` (Computer Science)
 *   • `pi` (Mathematics)
 */
export function createPortalNeonIconTexture(
  iconId: PortalNeonIconId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Soft ambient cyan holographic corona
  const halo = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  halo.addColorStop(0.52, 'rgba(34, 211, 238, 0.14)');
  halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const traceIconPath = () => {
    ctx.beginPath();
    switch (iconId) {
      case 'hourglass': {
        // Top & bottom caps
        ctx.moveTo(78, 54);
        ctx.lineTo(178, 54);
        ctx.moveTo(78, 202);
        ctx.lineTo(178, 202);
        // Upper & lower glass bulbs meeting at waist (128, 128)
        ctx.moveTo(86, 54);
        ctx.bezierCurveTo(86, 98, 122, 114, 128, 128);
        ctx.bezierCurveTo(134, 114, 170, 98, 170, 54);
        ctx.moveTo(86, 202);
        ctx.bezierCurveTo(86, 158, 122, 142, 128, 128);
        ctx.bezierCurveTo(134, 142, 170, 158, 170, 202);
        // Trickling sand grain stream
        ctx.moveTo(128, 132);
        ctx.lineTo(128, 174);
        ctx.moveTo(106, 188);
        ctx.quadraticCurveTo(128, 172, 150, 188);
        break;
      }
      case 'dna': {
        // Twin intertwined double-helix strands + base-pair rungs
        for (let s = -1; s <= 1; s += 2) {
          for (let i = 0; i <= 32; i++) {
            const t = i / 32;
            const y = 46 + t * 164;
            const x = 128 + Math.sin(t * Math.PI * 2.2) * 38 * s;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
        for (let r = 1; r <= 7; r++) {
          const t = r / 8;
          const y = 46 + t * 164;
          const dx = Math.sin(t * Math.PI * 2.2) * 34;
          if (Math.abs(dx) > 8) {
            ctx.moveTo(128 - dx, y);
            ctx.lineTo(128 + dx, y);
          }
        }
        break;
      }
      case 'flask': {
        // Classic Erlenmeyer laboratory flask + liquid meniscus + bubbles
        ctx.moveTo(104, 54);
        ctx.lineTo(152, 54);
        ctx.moveTo(112, 54);
        ctx.lineTo(112, 98);
        ctx.lineTo(68, 188);
        ctx.quadraticCurveTo(64, 202, 80, 202);
        ctx.lineTo(176, 202);
        ctx.quadraticCurveTo(192, 202, 188, 188);
        ctx.lineTo(144, 98);
        ctx.lineTo(144, 54);
        ctx.moveTo(86, 156);
        ctx.quadraticCurveTo(110, 148, 128, 156);
        ctx.quadraticCurveTo(146, 164, 170, 156);
        break;
      }
      case 'atom': {
        // Three intersecting 60° Rutherford-Bohr orbital ellipses + central nucleus
        for (const deg of [0, 60, -60]) {
          const rad = (deg * Math.PI) / 180;
          ctx.ellipse(128, 128, 72, 27, rad, 0, Math.PI * 2);
          ctx.moveTo(128 + Math.cos(rad) * 72, 128 + Math.sin(rad) * 72);
        }
        ctx.moveTo(136, 128);
        ctx.arc(128, 128, 8, 0, Math.PI * 2);
        break;
      }
      case 'lightning': {
        // Sharp high-voltage lightning bolt
        ctx.moveTo(144, 44);
        ctx.lineTo(86, 134);
        ctx.lineTo(128, 134);
        ctx.lineTo(110, 212);
        ctx.lineTo(172, 118);
        ctx.lineTo(130, 118);
        ctx.closePath();
        break;
      }
      case 'chip': {
        // Square microprocessor package + inner silicon die + 12 bus pins
        ctx.rect(82, 82, 92, 92);
        ctx.rect(102, 102, 52, 52);
        for (const p of [98, 128, 158]) {
          ctx.moveTo(p, 56);
          ctx.lineTo(p, 82);
          ctx.moveTo(p, 174);
          ctx.lineTo(p, 200);
          ctx.moveTo(56, p);
          ctx.lineTo(82, p);
          ctx.moveTo(174, p);
          ctx.lineTo(200, p);
        }
        break;
      }
      case 'network': {
        // Pentagon distributed graph nodes + interior mesh edges
        const nodes: Array<[number, number]> = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI * 0.5 + (i / 5) * Math.PI * 2;
          nodes.push([128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62]);
        }
        nodes.push([128, 128]);
        for (let i = 0; i < 5; i++) {
          const [x0, y0] = nodes[i];
          const [x1, y1] = nodes[(i + 1) % 5];
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.moveTo(x0, y0);
          ctx.lineTo(128, 128);
        }
        for (const [nx, ny] of nodes) {
          ctx.moveTo(nx + 9, ny);
          ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        }
        break;
      }
      case 'pi': {
        // Sculpted mathematical Pi symbol (`π`)
        ctx.moveTo(74, 86);
        ctx.quadraticCurveTo(86, 74, 104, 74);
        ctx.lineTo(184, 74);
        ctx.moveTo(106, 74);
        ctx.lineTo(94, 192);
        ctx.moveTo(154, 74);
        ctx.lineTo(150, 176);
        ctx.quadraticCurveTo(150, 196, 172, 190);
        break;
      }
    }
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft deep-teal atmospheric contrast halo so cyan neon blazes over both dark cosmos AND sunlit vistas!
  const contrastAura = ctx.createRadialGradient(128, 128, 14, 128, 128, 118);
  contrastAura.addColorStop(0, 'rgba(4, 24, 36, 0.56)');
  contrastAura.addColorStop(0.58, 'rgba(4, 24, 36, 0.34)');
  contrastAura.addColorStop(1, 'rgba(4, 24, 36, 0)');
  ctx.fillStyle = contrastAura;
  ctx.fillRect(0, 0, 256, 256);

  // Pass 1: Wide electric-cyan neon bloom
  ctx.save();
  ctx.shadowColor = '#06B6D4';
  ctx.shadowBlur = 28;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.92)';
  ctx.lineWidth = 15;
  traceIconPath();
  ctx.stroke();
  ctx.restore();

  // Pass 2: Medium cyan holographic body
  ctx.save();
  ctx.shadowColor = '#67E8F9';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#67E8F9';
  ctx.lineWidth = 7.5;
  traceIconPath();
  ctx.stroke();
  ctx.restore();

  // Pass 3: Razor-crisp white-cyan neon filament core
  ctx.strokeStyle = '#F0FDFF';
  ctx.lineWidth = 3.4;
  traceIconPath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Overlays `0:55`-accurate sapphire wireframe terrain ridges (`cs`) or a cyan-blue 3D
 * geodesic manifold surface grid (`math`) onto their portal/world vista canvas!
 */
export function paintSubjectVistaOverlay(
  ctx: CanvasRenderingContext2D,
  subjectId: SubjectId,
  w: number,
  h: number
): void {
  if (subjectId === 'cs') {
    ctx.save();
    const skyTint = ctx.createLinearGradient(0, 0, 0, h);
    skyTint.addColorStop(0, 'rgba(6, 24, 58, 0.55)');
    skyTint.addColorStop(0.55, 'rgba(12, 74, 110, 0.35)');
    skyTint.addColorStop(1, 'rgba(8, 47, 73, 0.72)');
    ctx.fillStyle = skyTint;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.62)';
    ctx.lineWidth = Math.max(1.2, w / 520);
    const cols = 22;
    const rows = 10;
    const ridgeY = (c: number, r: number) => {
      const u = c / cols;
      const v = r / rows;
      const mountain =
        Math.sin(u * Math.PI * 3.2 + 0.6) * 0.12 +
        Math.cos(u * Math.PI * 6.5 + r * 0.5) * 0.05;
      return h * (0.48 + v * 0.50 - mountain * (1 - v * 0.55));
    };
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = (c / cols) * w;
        const y = ridgeY(c, r);
        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const x = (c / cols) * w;
        const y = ridgeY(c, r);
        if (r === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  } else if (subjectId === 'math') {
    ctx.save();
    const skyTint = ctx.createLinearGradient(0, 0, 0, h);
    skyTint.addColorStop(0, 'rgba(10, 32, 72, 0.48)');
    skyTint.addColorStop(0.55, 'rgba(14, 116, 144, 0.30)');
    skyTint.addColorStop(1, 'rgba(7, 36, 68, 0.68)');
    ctx.fillStyle = skyTint;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.64)';
    ctx.lineWidth = Math.max(1.2, w / 520);
    const cols = 24;
    const rows = 12;
    const surfPt = (c: number, r: number): [number, number] => {
      const u = (c / cols) * 2 - 1;
      const v = r / rows;
      const persp = 0.46 + v * 0.72;
      const wave = Math.cos(Math.hypot(u * 2.4, (v - 0.45) * 2.4) * Math.PI) * 0.09;
      return [w * 0.5 + u * w * 0.54 * persp, h * (0.44 + v * 0.54 - wave)];
    };
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const [x, y] = surfPt(c, r);
        if (c === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (let c = 0; c <= cols; c += 2) {
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        const [x, y] = surfPt(c, r);
        if (r === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

function createPointedGothicVaultGeometry(lengthZ: number): THREE.BufferGeometry {
  const archHalfSegs = 10;
  const zSegs = 28;
  const profile: Array<{ x: number; y: number; u: number }> = [];

  const leftCurve = new THREE.QuadraticBezierCurve(
    new THREE.Vector2(-7.05, 9.85),
    new THREE.Vector2(-4.05, 12.75),
    new THREE.Vector2(0, 13.75)
  );
  const rightCurve = new THREE.QuadraticBezierCurve(
    new THREE.Vector2(0, 13.75),
    new THREE.Vector2(4.05, 12.75),
    new THREE.Vector2(7.05, 9.85)
  );

  for (let i = 0; i <= archHalfSegs; i++) {
    const pt = leftCurve.getPoint(i / archHalfSegs);
    profile.push({ x: pt.x, y: pt.y, u: i / (archHalfSegs * 2) });
  }
  for (let i = 1; i <= archHalfSegs; i++) {
    const pt = rightCurve.getPoint(i / archHalfSegs);
    profile.push({ x: pt.x, y: pt.y, u: 0.5 + i / (archHalfSegs * 2) });
  }

  const cols = profile.length;
  const rows = zSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  for (let rz = 0; rz < rows; rz++) {
    const vz = rz / zSegs;
    const z = (0.5 - vz) * lengthZ;
    for (let cx = 0; cx < cols; cx++) {
      const p = profile[cx];
      const idx = rz * cols + cx;
      positions[idx * 3] = p.x;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = z;
      uvs[idx * 2] = p.u;
      uvs[idx * 2 + 1] = vz;
    }
  }

  for (let rz = 0; rz < zSegs; rz++) {
    for (let cx = 0; cx < cols - 1; cx++) {
      const a = rz * cols + cx;
      const b = a + 1;
      const c = (rz + 1) * cols + cx;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Mounts and drives the interactive Three.js Great Hall stage matched to `0:55`.
 */
export function mountGreatHallWebglStage(
  options: GreatHallWebglStageOptions
): GreatHallWebglStageHandle {
  const { container, hallTextureUrls, chamberImageUrls, chamberMirrorX, onFrame } = options;
  const isSoftwareGl = detectSoftwareWebGl();

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const initW = Math.max(320, container.clientWidth || window.innerWidth);
  const initH = Math.max(320, container.clientHeight || window.innerHeight);
  renderer.setSize(initW, initH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.dataset.testid = 'great-hall-webgl-canvas';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x2a231b);
  scene.background = fogColor;
  scene.fog = new THREE.FogExp2(0x2a231b, 0.0116);

  // Studio PBR IBL Environment (`RoomEnvironment`) on EVERY device so polished limestone & brass reflect authentically!
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.34;
  track(envRT);
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(53, initW / initH, 0.15, 115);
  const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
  const texLoader = new THREE.TextureLoader();

  // ── 1. Wet-Polished Cotswold Limestone Floor & Dressed Ashlar PBR Materials (`0:55`) ─
  const floorMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 21);
  track(floorMicro.fallbackAlbedo);
  track(floorMicro.bump);
  track(floorMicro.roughness);

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa6957e,
      map: floorMicro.fallbackAlbedo,
      bumpMap: floorMicro.bump,
      bumpScale: 0.038,
      roughnessMap: floorMicro.roughness,
      roughness: 0.20,
      metalness: 0.16,
      envMapIntensity: 1.25,
    })
  );

  const stoneMicro = createPaleLimestoneMicroMaps(maxAniso, 3, 4);
  track(stoneMicro.fallbackAlbedo);
  track(stoneMicro.bump);
  track(stoneMicro.roughness);

  const pierStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb7a68c,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : stoneMicro.bump,
      bumpScale: 0.046,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.34,
    })
  );

  const vaultMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 16);
  track(vaultMicro.fallbackAlbedo);
  track(vaultMicro.bump);
  track(vaultMicro.roughness);

  const vaultStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x9c8c75,
      map: vaultMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : vaultMicro.bump,
      bumpScale: 0.042,
      emissive: 0x181109,
      emissiveIntensity: 0.16,
      roughness: 0.76,
      metalness: 0.04,
      envMapIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );

  const trimStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2b196,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : stoneMicro.bump,
      bumpScale: 0.036,
      roughness: 0.62,
      metalness: 0.06,
      envMapIntensity: 0.38,
    })
  );

  const oakMicro = createOakWoodMicroMaps(maxAniso);
  track(oakMicro.fallbackAlbedo);
  track(oakMicro.bump);

  const englishOakMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: oakMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : oakMicro.bump,
      bumpScale: 0.032,
      roughness: 0.54,
      metalness: 0.05,
      envMapIntensity: 0.38,
    })
  );

  texLoader.load(hallTextureUrls.limestoneFlagstones, (tex) => {
    if (disposed) {
      tex.dispose();
      return;
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(5, 21);
    tex.anisotropy = maxAniso;
    track(tex);
    floorMat.map = tex;
    floorMat.needsUpdate = true;
    requestRender();
  });

  texLoader.load(hallTextureUrls.gothicAshlarStone, (tex) => {
    if (disposed) {
      tex.dispose();
      return;
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.5, 4.2);
    tex.anisotropy = maxAniso;
    track(tex);
    pierStoneMat.map = tex;
    pierStoneMat.needsUpdate = true;

    const trimTex = tex.clone();
    trimTex.colorSpace = THREE.SRGBColorSpace;
    trimTex.wrapS = THREE.RepeatWrapping;
    trimTex.wrapT = THREE.RepeatWrapping;
    trimTex.repeat.set(1.5, 5);
    trimTex.anisotropy = maxAniso;
    trimTex.needsUpdate = true;
    track(trimTex);
    trimStoneMat.map = trimTex;
    trimStoneMat.needsUpdate = true;

    const vaultTex = tex.clone();
    vaultTex.colorSpace = THREE.SRGBColorSpace;
    vaultTex.wrapS = THREE.RepeatWrapping;
    vaultTex.wrapT = THREE.RepeatWrapping;
    vaultTex.repeat.set(5, 16);
    vaultTex.anisotropy = maxAniso;
    vaultTex.needsUpdate = true;
    track(vaultTex);
    vaultStoneMat.map = vaultTex;
    vaultStoneMat.needsUpdate = true;
    requestRender();
  });

  texLoader.load(hallTextureUrls.weatheredOakWood, (tex) => {
    if (disposed) {
      tex.dispose();
      return;
    }
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.anisotropy = maxAniso;
    track(tex);
    englishOakMat.map = tex;
    englishOakMat.needsUpdate = true;
    requestRender();
  });

  const wroughtIronMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x352b22,
      emissive: 0x140e08,
      emissiveIntensity: 0.25,
      roughness: 0.42,
      metalness: 0.78,
      envMapIntensity: 1.1,
    })
  );

  const antiqueBrassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8aa58,
      emissive: 0x382308,
      emissiveIntensity: 0.24,
      roughness: 0.26,
      metalness: 0.86,
      envMapIntensity: 1.45,
    })
  );

  const beeswaxMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbf1d8,
      emissive: 0x855618,
      emissiveIntensity: 0.58,
      roughness: 0.36,
      metalness: 0.0,
    })
  );

  const flameMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
    })
  );

  const clerestoryGlassTex = track(createClerestoryLancetTexture(maxAniso));
  const rightClerestoryMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: clerestoryGlassTex,
      emissive: 0xffe4a0,
      emissiveMap: clerestoryGlassTex,
      emissiveIntensity: 1.25,
      roughness: 0.16,
      metalness: 0.04,
    })
  );
  const leftClerestoryMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8e2ec,
      map: clerestoryGlassTex,
      emissive: 0xb9cce0,
      emissiveMap: clerestoryGlassTex,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.04,
    })
  );

  // ── 2. Table-Free Reflective Limestone Floor, Gothic Ribbed Vault Ceiling & `0:55` Far Apse ─
  const floorGeo = track(new THREE.PlaneGeometry(18.5, 76));
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.position.set(0, 0, -32);
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  const vaultShellGeo = track(createPointedGothicVaultGeometry(74));
  const vaultShellMesh = new THREE.Mesh(vaultShellGeo, vaultStoneMat);
  vaultShellMesh.position.set(0, 0, -31.5);
  scene.add(vaultShellMesh);

  const ridgeRibGeo = track(new THREE.CylinderGeometry(0.14, 0.14, 72, 8));
  const ridgeRibMesh = new THREE.Mesh(ridgeRibGeo, trimStoneMat);
  ridgeRibMesh.rotation.x = Math.PI * 0.5;
  ridgeRibMesh.position.set(0, 13.71, -31.5);
  scene.add(ridgeRibMesh);

  const endWallGroup = new THREE.Group();
  endWallGroup.position.set(0, 0, -64.2);

  const endWallGeo = track(new THREE.BoxGeometry(16.8, 15.5, 0.8));
  const endWallMesh = new THREE.Mesh(endWallGeo, pierStoneMat);
  endWallMesh.position.set(0, 7.75, -0.45);
  endWallGroup.add(endWallMesh);

  const apsePlateMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd8cbb4,
      emissive: 0x6e532b,
      emissiveIntensity: 0.35,
      roughness: 0.65,
      metalness: 0.02,
    })
  );
  // Load far stained-glass apse and heal the bottom-center baked wizard hat tip from 0:55 crop
  {
    const apseImg = new Image();
    apseImg.decoding = 'async';
    apseImg.onload = () => {
      if (disposed) return;
      const cw = 1024;
      const ch = 768;
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const cx = c.getContext('2d');
      if (cx) {
        cx.drawImage(apseImg, 0, 0, cw, ch);
        // Heal bottom-center hat tip silhouette (x: 39%..56%, y: 80%..100%) using clean upper stained-glass lancets & stone dado
        const patchX = Math.round(cw * 0.385);
        const patchW = Math.round(cw * 0.175);
        const patchY = Math.round(ch * 0.79);
        const patchH = ch - patchY;
        const srcY = Math.round(ch * 0.58);
        cx.save();
        cx.beginPath();
        cx.rect(patchX, patchY, patchW, patchH);
        cx.clip();
        cx.drawImage(c, patchX, srcY, patchW, patchH, patchX, patchY, patchW, patchH);
        const sillGrad = cx.createLinearGradient(0, patchY, 0, ch);
        sillGrad.addColorStop(0, 'rgba(72, 56, 38, 0)');
        sillGrad.addColorStop(0.68, 'rgba(68, 52, 35, 0.42)');
        sillGrad.addColorStop(1, 'rgba(54, 42, 28, 0.88)');
        cx.fillStyle = sillGrad;
        cx.fillRect(patchX, patchY, patchW, patchH);
        cx.restore();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      track(tex);
      apsePlateMat.color.setHex(0xffffff);
      apsePlateMat.map = tex;
      apsePlateMat.emissive.setHex(0xffe6b3);
      apsePlateMat.emissiveMap = tex;
      apsePlateMat.emissiveIntensity = 0.54;
      apsePlateMat.needsUpdate = true;
      requestRender();
    };
    apseImg.src = hallTextureUrls.farStainedGlassApse;
  }

  const apsePlateGeo = track(new THREE.PlaneGeometry(14.6, 11.2));
  const apsePlateMesh = new THREE.Mesh(apsePlateGeo, apsePlateMat);
  apsePlateMesh.position.set(0, 5.75, 0.02);
  endWallGroup.add(apsePlateMesh);

  const daisStep1Geo = track(new THREE.BoxGeometry(11.6, 0.22, 3.2));
  const daisStep2Geo = track(new THREE.BoxGeometry(9.4, 0.22, 2.0));
  const dais1 = new THREE.Mesh(daisStep1Geo, trimStoneMat);
  dais1.position.set(0, 0.11, 1.6);
  const dais2 = new THREE.Mesh(daisStep2Geo, trimStoneMat);
  dais2.position.set(0, 0.33, 1.0);
  endWallGroup.add(dais1, dais2);
  scene.add(endWallGroup);

  const backWallGroup = new THREE.Group();
  backWallGroup.position.set(0, 0, 3.25);

  const backWallMesh = new THREE.Mesh(endWallGeo, pierStoneMat);
  backWallMesh.position.set(0, 7.75, 0.35);
  backWallGroup.add(backWallMesh);

  // Grand Carved English-Oak Double Cathedral Entrance Doors (`z = +3.2m`) for 360° spawn turnaround!
  const cathedralOakMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3b2415,
      roughness: 0.58,
      metalness: 0.08,
    })
  );
  const doorPlinth = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.24, 0.52)), trimStoneMat);
  doorPlinth.position.set(0, 0.12, -0.18);
  backWallGroup.add(doorPlinth);

  for (const sideSign of [-1, 1] as const) {
    const doorLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.92, 4.75, 0.18)), cathedralOakMat);
    doorLeaf.position.set(sideSign * 1.0, 2.48, -0.08);
    backWallGroup.add(doorLeaf);

    const stoneJamb = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 4.95, 10)), trimStoneMat);
    stoneJamb.position.set(sideSign * 2.18, 2.55, -0.16);
    backWallGroup.add(stoneJamb);

    // Wrought-iron medieval strap hinges & antique brass ring pull
    for (const hy of [1.15, 2.48, 3.82]) {
      const strap = new THREE.Mesh(track(new THREE.BoxGeometry(1.46, 0.11, 0.05)), wroughtIronMat);
      strap.position.set(sideSign * 1.15, hy, -0.18);
      backWallGroup.add(strap);
    }
    const ringPull = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.025, 8, 18)), antiqueBrassMat);
    ringPull.position.set(sideSign * 0.34, 2.22, -0.2);
    backWallGroup.add(ringPull);
  }
  const centerMullion = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 4.82, 0.24)), trimStoneMat);
  centerMullion.position.set(0, 2.5, -0.14);
  const doorLintel = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, 0.34, 0.36)), trimStoneMat);
  doorLintel.position.set(0, 4.96, -0.18);
  backWallGroup.add(centerMullion, doorLintel);

  // Illuminated Gothic Stained-Glass Tympanum & Upper Rose Window above the Cathedral Entrance
  const tympanumArch = new THREE.Mesh(
    track(new THREE.CircleGeometry(2.05, 20, 0, Math.PI)),
    rightClerestoryMat
  );
  tympanumArch.rotation.y = Math.PI;
  tympanumArch.position.set(0, 5.12, -0.12);
  const tympanumFrame = new THREE.Mesh(
    track(new THREE.TorusGeometry(2.12, 0.16, 8, 20, Math.PI)),
    trimStoneMat
  );
  tympanumFrame.position.set(0, 5.12, -0.16);

  const roseGlass = new THREE.Mesh(track(new THREE.CircleGeometry(1.65, 24)), leftClerestoryMat);
  roseGlass.rotation.y = Math.PI;
  roseGlass.position.set(0, 9.65, -0.1);
  const roseStoneRim = new THREE.Mesh(track(new THREE.TorusGeometry(1.72, 0.16, 10, 24)), trimStoneMat);
  roseStoneRim.position.set(0, 9.65, -0.15);
  backWallGroup.add(tympanumArch, tympanumFrame, roseGlass, roseStoneRim);

  scene.add(backWallGroup);

  const candleHaloTex = track(createCandleHaloTexture());
  const staticHaloAnchors: Array<{ x: number; y: number; z: number; sx: number; sy: number }> = [];

  // ── 3. Clustered Gothic Piers, Quadripartite X-Groin Vault Ribs & Clerestory Lancets ─
  const pierZPositions = [3.1, 0.5, -6.5, -20.5, -34.5, -48.5, -62.5];
  const plinthGeo = track(new THREE.CylinderGeometry(0.84, 0.96, 0.72, 8));
  const mainPierGeo = track(new THREE.CylinderGeometry(0.56, 0.62, 9.4, 12));
  const colonnetteGeo = track(new THREE.CylinderGeometry(0.14, 0.15, 9.35, 8));
  const vaultShaftGeo = track(new THREE.CylinderGeometry(0.13, 0.14, 9.65, 8));
  const capitalGeo = track(new THREE.CylinderGeometry(0.94, 0.56, 0.64, 8));
  const capitalNeckGeo = track(new THREE.TorusGeometry(0.62, 0.07, 8, 16));
  const sconceBracketGeo = track(new THREE.BoxGeometry(0.34, 0.07, 0.07));
  const sconceCupGeo = track(new THREE.CylinderGeometry(0.11, 0.05, 0.18, 8));
  const sconceFlameGeo = track(new THREE.ConeGeometry(0.07, 0.22, 7));

  const ribCurveLeft = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-6.6, 9.85, 0),
    new THREE.Vector3(-3.8, 12.75, 0),
    new THREE.Vector3(0, 13.71, 0)
  );
  const ribCurveRight = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(6.6, 9.85, 0),
    new THREE.Vector3(3.8, 12.75, 0),
    new THREE.Vector3(0, 13.71, 0)
  );
  const ribLeftGeo = track(new THREE.TubeGeometry(ribCurveLeft, 16, 0.19, 8, false));
  const ribRightGeo = track(new THREE.TubeGeometry(ribCurveRight, 16, 0.19, 8, false));
  const bossGeo = track(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 12));

  for (const pz of pierZPositions) {
    for (const sideSign of [-1, 1] as const) {
      const pierGroup = new THREE.Group();
      pierGroup.position.set(sideSign * 6.6, 0, pz);

      const plinth = new THREE.Mesh(plinthGeo, trimStoneMat);
      plinth.position.y = 0.36;
      pierGroup.add(plinth);

      const core = new THREE.Mesh(mainPierGeo, pierStoneMat);
      core.position.y = 5.4;
      core.castShadow = !isSoftwareGl;
      core.receiveShadow = !isSoftwareGl;
      pierGroup.add(core);

      const offsets: Array<[number, number]> = [
        [0.52, 0],
        [-0.52, 0],
        [0, 0.52],
        [0, -0.52],
      ];
      for (const [ox, oz] of offsets) {
        const col = new THREE.Mesh(colonnetteGeo, trimStoneMat);
        col.position.set(ox, 5.35, oz);
        pierGroup.add(col);
      }

      const vShaft = new THREE.Mesh(vaultShaftGeo, trimStoneMat);
      vShaft.position.set(-sideSign * 0.62, 5.2, 0);
      pierGroup.add(vShaft);

      const neckRing = new THREE.Mesh(capitalNeckGeo, trimStoneMat);
      neckRing.rotation.x = Math.PI * 0.5;
      neckRing.position.y = 9.62;
      const cap = new THREE.Mesh(capitalGeo, trimStoneMat);
      cap.position.y = 9.95;
      pierGroup.add(neckRing, cap);

      const inwardDir = -sideSign;
      const bracket = new THREE.Mesh(sconceBracketGeo, wroughtIronMat);
      bracket.position.set(inwardDir * 0.74, 3.35, 0);
      const cup = new THREE.Mesh(sconceCupGeo, antiqueBrassMat);
      cup.position.set(inwardDir * 0.88, 3.46, 0);
      const torchFlame = new THREE.Mesh(sconceFlameGeo, flameMat);
      torchFlame.position.set(inwardDir * 0.88, 3.65, 0);
      pierGroup.add(bracket, cup, torchFlame);
      staticHaloAnchors.push({
        x: sideSign * 6.6 + inwardDir * 0.88,
        y: 3.68,
        z: pz,
        sx: 1.15,
        sy: 1.15,
      });

      scene.add(pierGroup);
    }

    const archSpan = new THREE.Group();
    archSpan.position.set(0, 0, pz);
    archSpan.add(new THREE.Mesh(ribLeftGeo, trimStoneMat));
    archSpan.add(new THREE.Mesh(ribRightGeo, trimStoneMat));
    const boss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    boss.position.set(0, 13.64, 0);
    archSpan.add(boss);
    scene.add(archSpan);
  }

  const bayCentersZ = [-13.5, -27.5, -41.5, -55.5];

  const diagRibGeos = ([-1, 1] as const).flatMap((sx) =>
    ([-1, 1] as const).map((sz) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 6.6, 9.85, sz * 7.0),
        new THREE.Vector3(sx * 3.45, 12.68, sz * 3.5),
        new THREE.Vector3(0, 13.68, 0)
      );
      return track(new THREE.TubeGeometry(curve, 14, 0.14, 7, false));
    })
  );

  const clerestoryPaneGeo = track(new THREE.PlaneGeometry(1.75, 2.05));
  const clerestoryArchGeo = track(new THREE.CircleGeometry(0.875, 14, 0, Math.PI));
  const clerestoryFrameGeo = track(new THREE.TorusGeometry(0.92, 0.08, 7, 14, Math.PI));
  const sunbeamTex = track(createFeatheredSunbeamTexture());
  const sunbeamGeo = track(new THREE.PlaneGeometry(5.8, 16.2));
  const sunbeamMat = track(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  for (const bz of bayCentersZ) {
    const xRibGroup = new THREE.Group();
    xRibGroup.position.set(0, 0, bz);
    for (const dGeo of diagRibGeos) {
      xRibGroup.add(new THREE.Mesh(dGeo, trimStoneMat));
    }
    const centerBoss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    centerBoss.position.set(0, 13.64, 0);
    xRibGroup.add(centerBoss);
    scene.add(xRibGroup);

    for (const sideSign of [-1, 1] as const) {
      const glassMat = sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
      for (const zOff of [-3.3, 3.3]) {
        const winGroup = new THREE.Group();
        winGroup.position.set(sideSign * 6.1, 7.72, bz + zOff);
        winGroup.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;

        const pane = new THREE.Mesh(clerestoryPaneGeo, glassMat);
        const topArch = new THREE.Mesh(clerestoryArchGeo, glassMat);
        topArch.position.y = 1.025;
        const stoneHood = new THREE.Mesh(clerestoryFrameGeo, trimStoneMat);
        stoneHood.position.set(0, 1.025, 0.03);
        winGroup.add(pane, topArch, stoneHood);
        scene.add(winGroup);
      }

      if (sideSign === 1) {
        const beam = new THREE.Mesh(sunbeamGeo, sunbeamMat);
        beam.position.set(2.15, 5.35, bz);
        beam.rotation.z = 0.55;
        beam.rotation.y = 0.12;
        scene.add(beam);
      }
    }
  }

  // Enclose the Entrance Vestibule Bay (`z = -6.5m` to `z = +3.35m`) on BOTH Left & Right sides (`x = ±6.95m`)
  // so 360° camera rotation at spawn never sees open fog void!
  const vestibuleWallGeo = track(new THREE.BoxGeometry(0.96, 10.2, 10.1));
  const vestibuleDadoGeo = track(new THREE.BoxGeometry(0.18, 2.15, 9.6));
  const vestibuleCorniceGeo = track(new THREE.BoxGeometry(0.26, 0.18, 9.8));
  for (const sideSign of [-1, 1] as const) {
    const vWall = new THREE.Mesh(vestibuleWallGeo, pierStoneMat);
    vWall.position.set(sideSign * 6.96, 5.1, -1.55);
    const vDado = new THREE.Mesh(vestibuleDadoGeo, cathedralOakMat);
    vDado.position.set(sideSign * 6.42, 1.08, -1.55);
    const vCornice = new THREE.Mesh(vestibuleCorniceGeo, trimStoneMat);
    vCornice.position.set(sideSign * 6.38, 6.56, -1.55);
    scene.add(vWall, vDado, vCornice);

    // Clerestory stained-glass lancets in the entrance vestibule (`z = -3.1m` and `z = +1.75m`)
    const glassMat = sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
    for (const vz of [-3.1, 1.75]) {
      const winGroup = new THREE.Group();
      winGroup.position.set(sideSign * 6.42, 7.72, vz);
      winGroup.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      const pane = new THREE.Mesh(clerestoryPaneGeo, glassMat);
      const topArch = new THREE.Mesh(clerestoryArchGeo, glassMat);
      topArch.position.y = 1.025;
      const stoneHood = new THREE.Mesh(clerestoryFrameGeo, trimStoneMat);
      stoneHood.position.set(0, 1.025, 0.03);
      winGroup.add(pane, topArch, stoneHood);
      scene.add(winGroup);
    }
  }
  // Entrance vestibule ceiling X-groin ribs (`z = -1.65m`) + warm entrance sconce fill light
  {
    const vRibGroup = new THREE.Group();
    vRibGroup.position.set(0, 0, -1.65);
    for (const dGeo of diagRibGeos) {
      vRibGroup.add(new THREE.Mesh(dGeo, trimStoneMat));
    }
    const vBoss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    vBoss.position.set(0, 13.64, 0);
    vRibGroup.add(vBoss);
    scene.add(vRibGroup);
  }

  // ── 4. Eight `0:55` Glowing Golden-Rimmed Gothic Portals + Pure Cyan Neon Icons + World Vistas ─
  const bayWallShape = new THREE.Shape();
  bayWallShape.moveTo(-7.0, 0);
  bayWallShape.lineTo(7.0, 0);
  bayWallShape.lineTo(7.0, 10.1);
  bayWallShape.lineTo(-7.0, 10.1);
  bayWallShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-2.35, 0);
  archHole.lineTo(2.35, 0);
  archHole.lineTo(2.35, 3.75);
  archHole.quadraticCurveTo(1.38, 5.45, 0, 6.28);
  archHole.quadraticCurveTo(-1.38, 5.45, -2.35, 3.75);
  archHole.closePath();
  bayWallShape.holes.push(archHole);

  const bayWallExtrudeGeo = track(
    new THREE.ExtrudeGeometry(bayWallShape, {
      depth: 0.95,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      curveSegments: 16,
    })
  );
  const uvAttr = bayWallExtrudeGeo.attributes.uv;
  for (let u = 0; u < uvAttr.count; u++) {
    uvAttr.setXY(u, uvAttr.getX(u) * 0.14, uvAttr.getY(u) * 0.14);
  }
  uvAttr.needsUpdate = true;

  const stringCourseGeo = track(new THREE.BoxGeometry(0.24, 0.18, 14.0));
  const wainscotPanelGeo = track(new THREE.BoxGeometry(0.14, 2.05, 3.8));
  const wainscotRailGeo = track(new THREE.BoxGeometry(0.2, 0.12, 3.9));
  const thresholdStepGeo = track(new THREE.BoxGeometry(1.6, 0.06, 4.95));

  const archLeftCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.75, -2.35),
    new THREE.Vector3(0, 5.45, -1.38),
    new THREE.Vector3(0, 6.28, 0)
  );
  const archRightCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.75, 2.35),
    new THREE.Vector3(0, 5.45, 1.38),
    new THREE.Vector3(0, 6.28, 0)
  );
  const archMouldLGeo = track(new THREE.TubeGeometry(archLeftCurve, 16, 0.22, 8, false));
  const archMouldRGeo = track(new THREE.TubeGeometry(archRightCurve, 16, 0.22, 8, false));
  const jambColonnetteGeo = track(new THREE.CylinderGeometry(0.18, 0.2, 3.76, 10));

  // Blazing molten-gold inner portal rim (`0:55` golden arch outline around every portal!)
  const innerRimLeftCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.72, -2.23),
    new THREE.Vector3(0, 5.36, -1.30),
    new THREE.Vector3(0, 6.16, 0)
  );
  const innerRimRightCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 3.72, 2.23),
    new THREE.Vector3(0, 5.36, 1.30),
    new THREE.Vector3(0, 6.16, 0)
  );
  const innerRimLGeo = track(new THREE.TubeGeometry(innerRimLeftCurve, 16, 0.095, 8, false));
  const innerRimRGeo = track(new THREE.TubeGeometry(innerRimRightCurve, 16, 0.095, 8, false));
  const innerRimJambGeo = track(new THREE.CylinderGeometry(0.088, 0.095, 3.72, 8));
  const innerRimSillGeo = track(new THREE.BoxGeometry(0.12, 0.07, 4.55));

  const neonIconPlaneGeo = track(new THREE.PlaneGeometry(1.58, 1.58));
  const alcovePanoramaGeo = track(new THREE.PlaneGeometry(10.8, 6.9));
  const alcoveFloorGeo = track(new THREE.PlaneGeometry(3.8, 10.8));
  const floorReflectionPoolGeo = track(new THREE.PlaneGeometry(6.2, 7.6));

  const goldenRimMats = new Map<SubjectId, THREE.MeshStandardMaterial>();
  const neonIconMats = new Map<SubjectId, THREE.MeshBasicMaterial>();
  const neonIconMeshes = new Map<SubjectId, THREE.Mesh>();
  const thresholdSpillMats = new Map<SubjectId, THREE.MeshBasicMaterial>();
  const vistaTexCache = new Map<string, THREE.Texture>();

  for (const arch of GREAT_HALL_ARCHWAYS) {
    const sideSign = arch.side === 'left' ? -1 : 1;
    const archGroup = new THREE.Group();
    archGroup.position.set(arch.worldX, 0, arch.worldZ);

    const bayWallMesh = new THREE.Mesh(bayWallExtrudeGeo, pierStoneMat);
    bayWallMesh.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    bayWallMesh.position.x = sideSign === -1 ? -0.48 : 0.48;
    archGroup.add(bayWallMesh);

    const stringCourse = new THREE.Mesh(stringCourseGeo, trimStoneMat);
    stringCourse.position.set(-sideSign * 0.52, 6.56, 0);
    archGroup.add(stringCourse);

    for (const wz of [-4.52, 4.52]) {
      const stonePlinth = new THREE.Mesh(wainscotRailGeo, trimStoneMat);
      stonePlinth.scale.set(1.2, 3.2, 1);
      stonePlinth.position.set(-sideSign * 0.48, 0.19, wz);
      archGroup.add(stonePlinth);
    }

    // Outer stone jamb colonnettes & Gothic archivolt mouldings
    const jambColN = new THREE.Mesh(jambColonnetteGeo, trimStoneMat);
    jambColN.position.set(-sideSign * 0.22, 1.88, -2.35);
    const jambColS = new THREE.Mesh(jambColonnetteGeo, trimStoneMat);
    jambColS.position.set(-sideSign * 0.22, 1.88, 2.35);
    const mouldL = new THREE.Mesh(archMouldLGeo, trimStoneMat);
    const mouldR = new THREE.Mesh(archMouldRGeo, trimStoneMat);
    mouldL.position.x = -sideSign * 0.22;
    mouldR.position.x = -sideSign * 0.22;
    archGroup.add(jambColN, jambColS, mouldL, mouldR);

    // Blazing molten-gold inner portal rim (`#FFD67A` / `#FFF4CC`) matching `0:55`!
    const goldRimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffe6a3,
        emissive: 0xffa824,
        emissiveIntensity: 2.15,
        roughness: 0.18,
        metalness: 0.68,
      })
    );
    const rimJambN = new THREE.Mesh(innerRimJambGeo, goldRimMat);
    rimJambN.position.set(-sideSign * 0.08, 1.86, -2.23);
    const rimJambS = new THREE.Mesh(innerRimJambGeo, goldRimMat);
    rimJambS.position.set(-sideSign * 0.08, 1.86, 2.23);
    const rimArchL = new THREE.Mesh(innerRimLGeo, goldRimMat);
    const rimArchR = new THREE.Mesh(innerRimRGeo, goldRimMat);
    rimArchL.position.x = -sideSign * 0.08;
    rimArchR.position.x = -sideSign * 0.08;
    const rimSill = new THREE.Mesh(innerRimSillGeo, goldRimMat);
    rimSill.position.set(-sideSign * 0.08, 0.08, 0);
    archGroup.add(rimJambN, rimJambS, rimArchL, rimArchR, rimSill);
    goldenRimMats.set(arch.subjectId, goldRimMat);

    // Pure glowing cyan neon holographic subject icon floating unclipped in the Gothic arch opening (`y = 3.52m`) like `0:55`!
    const iconTex = track(createPortalNeonIconTexture(arch.iconId, maxAniso));
    const iconMat = track(
      new THREE.MeshBasicMaterial({
        map: iconTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      })
    );
    const iconMesh = new THREE.Mesh(neonIconPlaneGeo, iconMat);
    iconMesh.position.set(-sideSign * 0.14, 3.52, 0);
    iconMesh.rotation.y = sideSign === -1 ? Math.PI * 0.43 : -Math.PI * 0.43;
    archGroup.add(iconMesh);
    neonIconMats.set(arch.subjectId, iconMat);
    neonIconMeshes.set(arch.subjectId, iconMesh);

    const sill = new THREE.Mesh(thresholdStepGeo, trimStoneMat);
    sill.position.set(-sideSign * 0.2, 0.035, 0);
    archGroup.add(sill);

    // Wide wet-polished limestone floor reflection pool (`0:55` colored light shimmering across the nave floor!)
    const spillCanvas = document.createElement('canvas');
    spillCanvas.width = 128;
    spillCanvas.height = 128;
    const sCtx = spillCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 64);
    sGrad.addColorStop(0, arch.portalGlowHex);
    sGrad.addColorStop(0.45, arch.portalGlowHex);
    sGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 128, 128);
    const spillTex = track(new THREE.CanvasTexture(spillCanvas));
    spillTex.colorSpace = THREE.SRGBColorSpace;

    const spillMat = track(
      new THREE.MeshBasicMaterial({
        map: spillTex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const spillPlane = new THREE.Mesh(floorReflectionPoolGeo, spillMat);
    spillPlane.rotation.x = -Math.PI * 0.5;
    spillPlane.position.set(-sideSign * 2.45, 0.024, 0);
    archGroup.add(spillPlane);
    thresholdSpillMats.set(arch.subjectId, spillMat);

    // Recessed 3D Subject World Vista (`x = sideSign * 1.85m`)
    const chamberTexUrl = chamberImageUrls[arch.subjectId];
    const mirror = chamberMirrorX?.[arch.subjectId] ?? 1;
    const cacheKey = `${arch.subjectId}:${chamberTexUrl}:${mirror}`;
    const vistaMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(arch.portalGlowHex),
        fog: false,
      })
    );

    const cachedVista = vistaTexCache.get(cacheKey);
    if (cachedVista) {
      vistaMat.color.setHex(0xffffff);
      vistaMat.map = cachedVista;
    } else {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (disposed) return;
        const potW = isSoftwareGl ? 512 : 1024;
        const potH = isSoftwareGl ? 256 : 512;
        const c = document.createElement('canvas');
        c.width = potW;
        c.height = potH;
        const cx = c.getContext('2d');
        if (cx) {
          cx.save();
          if (mirror === -1) {
            cx.translate(potW, 0);
            cx.scale(-1, 1);
          }
          cx.drawImage(img, 0, 0, potW, potH);
          cx.restore();
          paintSubjectVistaOverlay(cx, arch.subjectId, potW, potH);
        }
        const potTex = new THREE.CanvasTexture(c);
        potTex.colorSpace = THREE.SRGBColorSpace;
        potTex.anisotropy = maxAniso;
        potTex.wrapS = THREE.MirroredRepeatWrapping;
        potTex.repeat.set(1.25, 1);
        potTex.offset.set(-0.12, 0);
        track(potTex);
        vistaTexCache.set(cacheKey, potTex);
        vistaMat.color.setHex(0xffffff);
        vistaMat.map = potTex;
        vistaMat.needsUpdate = true;
        requestRender();
      };
      img.src = chamberTexUrl;
    }

    const vistaAlcove = new THREE.Mesh(alcovePanoramaGeo, vistaMat);
    vistaAlcove.position.set(sideSign * 1.85, 3.38, -0.4);
    vistaAlcove.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    archGroup.add(vistaAlcove);

    const innerFloor = new THREE.Mesh(alcoveFloorGeo, floorMat);
    innerFloor.rotation.x = -Math.PI * 0.5;
    innerFloor.position.set(sideSign * 1.85, 0.012, 0);
    archGroup.add(innerFloor);

    scene.add(archGroup);
  }

  // ── 5. Two-Tier Antique Bronze & Brass Crown Chandeliers + 64 Instanced Floating Wax Candles ─
  // (Zero refectory dining tables or benches — matching `0:55` table-free nave!)
  const chandCandleGeo = track(new THREE.CylinderGeometry(0.018, 0.021, 0.19, 7));
  const chandFlameGeo = track(new THREE.ConeGeometry(0.024, 0.08, 6));
  const chandLowerRingGeo = track(new THREE.TorusGeometry(1.12, 0.048, 8, 28));
  const chandUpperRingGeo = track(new THREE.TorusGeometry(0.64, 0.036, 8, 22));
  const chandCrossSpokeGeo = track(new THREE.BoxGeometry(2.2, 0.026, 0.026));
  const chandChainGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 5.4, 6));
  const chandStrutLen = Math.hypot(1.1, 2.05);
  const chandSpokeGeo = track(new THREE.CylinderGeometry(0.013, 0.013, chandStrutLen, 5));
  const chandFinialGeo = track(new THREE.ConeGeometry(0.11, 0.28, 8));

  const chandelierZonesZ = [-10.2, -23.5, -37.5, -51.5];
  for (const cz of chandelierZonesZ) {
    for (const sideSign of [-1, 1] as const) {
      const chand = new THREE.Group();
      chand.position.set(sideSign * 3.72, 6.15, cz);

      const lowerRing = new THREE.Mesh(chandLowerRingGeo, wroughtIronMat);
      lowerRing.rotation.x = Math.PI * 0.5;
      const upperRing = new THREE.Mesh(chandUpperRingGeo, antiqueBrassMat);
      upperRing.rotation.x = Math.PI * 0.5;
      upperRing.position.y = 0.52;

      const crossA = new THREE.Mesh(chandCrossSpokeGeo, wroughtIronMat);
      const crossB = new THREE.Mesh(chandCrossSpokeGeo, wroughtIronMat);
      crossB.rotation.y = Math.PI * 0.5;

      const chain = new THREE.Mesh(chandChainGeo, wroughtIronMat);
      chain.position.y = 2.7;
      const finial = new THREE.Mesh(chandFinialGeo, antiqueBrassMat);
      finial.rotation.x = Math.PI;
      finial.position.y = -0.16;
      chand.add(lowerRing, upperRing, crossA, crossB, chain, finial);

      const tiltAngle = Math.atan2(1.1, 2.05);
      for (let s = 0; s < 4; s++) {
        const ang = (s / 4) * Math.PI * 2 + Math.PI * 0.25;
        const pivot = new THREE.Group();
        pivot.rotation.y = ang;
        const strut = new THREE.Mesh(chandSpokeGeo, wroughtIronMat);
        strut.position.set(0.55, 1.025, 0);
        strut.rotation.z = tiltAngle;
        pivot.add(strut);
        chand.add(pivot);
      }

      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const rx = Math.cos(a) * 1.12;
        const rz = Math.sin(a) * 1.12;
        const stick = new THREE.Mesh(chandCandleGeo, beeswaxMat);
        stick.position.set(rx, 0.13, rz);
        const fl = new THREE.Mesh(chandFlameGeo, flameMat);
        fl.position.set(rx, 0.26, rz);
        chand.add(stick, fl);
        if (k % 3 === 0) {
          staticHaloAnchors.push({
            x: sideSign * 3.72 + rx,
            y: 6.15 + 0.27,
            z: cz + rz,
            sx: 0.85,
            sy: 0.85,
          });
        }
      }
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + 0.26;
        const rx = Math.cos(a) * 0.64;
        const rz = Math.sin(a) * 0.64;
        const stick = new THREE.Mesh(chandCandleGeo, beeswaxMat);
        stick.position.set(rx, 0.64, rz);
        const fl = new THREE.Mesh(chandFlameGeo, flameMat);
        fl.position.set(rx, 0.77, rz);
        chand.add(stick, fl);
      }
      staticHaloAnchors.push({
        x: sideSign * 3.72,
        y: 6.15 + 0.42,
        z: cz,
        sx: 1.95,
        sy: 1.25,
      });

      scene.add(chand);
    }
  }

  const FLOATING_CANDLE_COUNT = 64;
  const floatBodyGeo = track(new THREE.CylinderGeometry(0.035, 0.038, 0.44, 8));
  const floatFlameGeo = track(new THREE.ConeGeometry(0.046, 0.14, 7));
  const candleHaloMat = track(
    new THREE.MeshBasicMaterial({
      map: candleHaloTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const floatHaloGeo = track(new THREE.PlaneGeometry(0.66, 0.66));

  const TOTAL_HALO_COUNT = FLOATING_CANDLE_COUNT + staticHaloAnchors.length;
  const floatingCandlesMesh = new THREE.InstancedMesh(
    floatBodyGeo,
    beeswaxMat,
    FLOATING_CANDLE_COUNT
  );
  const floatingFlamesMesh = new THREE.InstancedMesh(
    floatFlameGeo,
    flameMat,
    FLOATING_CANDLE_COUNT
  );
  const floatingHalosMesh = new THREE.InstancedMesh(
    floatHaloGeo,
    candleHaloMat,
    TOTAL_HALO_COUNT
  );
  floatingCandlesMesh.frustumCulled = false;
  floatingFlamesMesh.frustumCulled = false;
  floatingHalosMesh.frustumCulled = false;

  const candleAnchors: Array<{ x: number; y: number; z: number; phase: number; scale: number }> =
    [];
  let cSeed = 7717;
  const cRand = () => {
    cSeed = (Math.imul(1664525, cSeed) + 1013904223) >>> 0;
    return cSeed / 4294967296;
  };
  for (let i = 0; i < FLOATING_CANDLE_COUNT; i++) {
    const lane = i % 2 === 0 ? -1 : 1;
    const x = lane * (0.75 + cRand() * 3.35);
    const y = 4.6 + cRand() * 3.6;
    const z = -6.2 - (i / FLOATING_CANDLE_COUNT) * 54.5 + (cRand() - 0.5) * 1.6;
    const scale = 0.85 + cRand() * 0.35;
    candleAnchors.push({ x, y, z, phase: cRand() * Math.PI * 2, scale });
  }
  scene.add(floatingCandlesMesh, floatingFlamesMesh, floatingHalosMesh);

  const updateFloatingCandles = (timeSec: number, reduced: boolean, camYaw = 0) => {
    for (let i = 0; i < FLOATING_CANDLE_COUNT; i++) {
      const a = candleAnchors[i];
      const bob = reduced ? 0 : Math.sin(timeSec * 1.35 + a.phase) * 0.085;
      _dummyObj.position.set(a.x, a.y + bob, a.z);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(a.scale, a.scale, a.scale);
      _dummyObj.updateMatrix();
      floatingCandlesMesh.setMatrixAt(i, _dummyObj.matrix);

      const flickerScale = reduced
        ? a.scale
        : a.scale * (0.92 + 0.16 * Math.sin(timeSec * 9.5 + a.phase * 3));
      _dummyObj.position.set(a.x, a.y + bob + 0.28 * a.scale, a.z);
      _dummyObj.scale.set(flickerScale, flickerScale, flickerScale);
      _dummyObj.updateMatrix();
      floatingFlamesMesh.setMatrixAt(i, _dummyObj.matrix);

      _dummyObj.position.set(a.x, a.y + bob + 0.29 * a.scale, a.z);
      _dummyObj.rotation.set(0, camYaw, 0);
      _dummyObj.scale.set(flickerScale, flickerScale, 1);
      _dummyObj.updateMatrix();
      floatingHalosMesh.setMatrixAt(i, _dummyObj.matrix);
    }
    for (let s = 0; s < staticHaloAnchors.length; s++) {
      const sh = staticHaloAnchors[s];
      _dummyObj.position.set(sh.x, sh.y, sh.z);
      _dummyObj.rotation.set(0, camYaw, 0);
      _dummyObj.scale.set(sh.sx, sh.sy, 1);
      _dummyObj.updateMatrix();
      floatingHalosMesh.setMatrixAt(FLOATING_CANDLE_COUNT + s, _dummyObj.matrix);
    }
    floatingCandlesMesh.instanceMatrix.needsUpdate = true;
    floatingFlamesMesh.instanceMatrix.needsUpdate = true;
    floatingHalosMesh.instanceMatrix.needsUpdate = true;
  };
  updateFloatingCandles(0, Boolean(options.reducedMotion), 0);

  // ── 6. Full 3D Articulated Odysseus Rig (`0:55` Film Match from All 360° & Vertical Angles) ─
  const wizShadowTex = track(createDirectionalWizardShadowTexture());
  const wizShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: wizShadowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const wizShadowPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.05, 3.05)),
    wizShadowMat
  );
  wizShadowPlane.rotation.x = -Math.PI * 0.5;
  wizShadowPlane.position.set(-0.42, 0.014, 0.44);
  scene.add(wizShadowPlane);

  const odysseusRig = track(createOdysseus3DRig(maxAniso, isSoftwareGl));
  scene.add(odysseusRig.group);

  // ── 7. Sunlit & Candlelit Oxford Cathedral Lighting Rig + Hardware HDR Bloom Composer ─
  const hemiLight = new THREE.HemisphereLight(0xd9c5a0, 0x423526, 0.48);
  hemiLight.position.set(0, 14, -30);
  scene.add(hemiLight);

  const sunKeyLight = new THREE.DirectionalLight(0xffdca0, 1.36);
  sunKeyLight.position.set(13, 17, -22);
  sunKeyLight.target.position.set(-1.5, 0, -32);
  scene.add(sunKeyLight.target);
  if (!isSoftwareGl) {
    sunKeyLight.castShadow = true;
    sunKeyLight.shadow.mapSize.width = 1024;
    sunKeyLight.shadow.mapSize.height = 1024;
    sunKeyLight.shadow.camera.near = 2;
    sunKeyLight.shadow.camera.far = 56;
    sunKeyLight.shadow.camera.left = -22;
    sunKeyLight.shadow.camera.right = 22;
    sunKeyLight.shadow.camera.top = 34;
    sunKeyLight.shadow.camera.bottom = -34;
    sunKeyLight.shadow.bias = -0.0005;
    sunKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(sunKeyLight);

  const coolFillLight = new THREE.DirectionalLight(0x93acc8, 0.28);
  coolFillLight.position.set(-12, 11, -28);
  coolFillLight.target.position.set(2, 2, -30);
  scene.add(coolFillLight, coolFillLight.target);

  const altarRimLight = new THREE.DirectionalLight(0xffbe68, 0.72);
  altarRimLight.position.set(0, 8.5, -64);
  altarRimLight.target.position.set(0, 1.5, -20);
  scene.add(altarRimLight, altarRimLight.target);

  const bayLights = [
    new THREE.PointLight(0xffbe66, 3.6, 19, 1.65),
    new THREE.PointLight(0xffb34d, 4.1, 23, 1.65),
    new THREE.PointLight(0xffb34d, 3.9, 23, 1.65),
    new THREE.PointLight(0xf5a13b, 3.6, 23, 1.65),
  ];
  bayLights[0].position.set(0, 5.6, -1.2);
  bayLights[1].position.set(-3.2, 5.8, -13.5);
  bayLights[2].position.set(3.2, 5.8, -27.5);
  bayLights[3].position.set(0, 6.0, -41.5);
  bayLights.forEach((l) => scene.add(l));

  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(160, Math.round(initW * 0.5)), Math.max(160, Math.round(initH * 0.5))),
      0.34,
      0.35,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    renderer.compile(scene, camera);
  }

  // ── 8. Navigation State, Unbounded 360° + Floor-to-Vault Camera & Software-WebGL Paced Loop ─
  const navState = createGreatHallNavigationState(options.returningFromSubjectId);
  let lastAimedRef: AimedArchwayMatch | null = null;

  let disposed = false;
  let frameId = 0;
  let isSoftwareTimer = false;
  let lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(320, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (composer && bloomPass) {
      composer.setSize(w, h);
      bloomPass.resolution.set(Math.max(160, Math.round(w * 0.5)), Math.max(160, Math.round(h * 0.5)));
    }
    requestRender();
  };
  window.addEventListener('resize', handleResize);

  const canCursorSteerFurther = () => {
    const yawActive = navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.1;
    const pitchActive =
      navState.pitchDrivenByCursor &&
      navState.cursorSteerY !== null &&
      Math.abs(navState.cursorSteerY) > 0.08 &&
      Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004;
    return yawActive || pitchActive;
  };

  const isNavMotionActive = () =>
    navState.crossingSubjectId !== null ||
    canCursorSteerFurther() ||
    Math.abs(navState.walkSpeedMps) > 0.004 ||
    Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    ) > 0.006 ||
    Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.004 ||
    Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      isSoftwareTimer = true;
      frameId = window.setTimeout(cb, 68);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let pollCount = 0;
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      pollCount++;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED && pollCount < 45) {
        isSoftwareTimer = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        isSoftwareTimer = true;
        frameId = window.setTimeout(cb, 68);
      }
    };
    isSoftwareTimer = true;
    frameId = window.setTimeout(poll, 5);
  };

  const portalsBuffer: ProjectedArchwayPortal[] = GREAT_HALL_ARCHWAYS.map((spec) => ({
    subjectId: spec.subjectId,
    spec,
    sx: 0,
    sy: 0,
    distanceM: 99,
    visible: false,
    focus01: 0,
    readyForScrollEntry: false,
  }));

  const stepAndDraw = () => {
    if (disposed) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const maxStepDt = isSoftwareGl ? 2.4 : 0.45;
    const totalDt = Math.min(maxStepDt, Math.max(0.004, (nowMs - lastTickMs) / 1000));
    lastTickMs = nowMs;

    const vw = Math.max(320, container.clientWidth || window.innerWidth);
    const vh = Math.max(320, container.clientHeight || window.innerHeight);
    const isPortraitMobile = vw < 680 && vh > vw;
    const reduced = Boolean(options.reducedMotion);

    let remDt = totalDt;
    const firstDt = Math.min(0.045, remDt);
    let res = stepGreatHallState(navState, firstDt, {
      isPortraitMobile,
      reducedMotion: reduced,
    });
    remDt -= firstDt;

    let accFootstep = res.footstepSide;
    let accCompletedEntry = res.completedEntrySubjectId;

    while (remDt > 1e-4) {
      const subDt = Math.min(0.045, remDt);
      res = stepGreatHallState(navState, subDt, {
        isPortraitMobile,
        reducedMotion: reduced,
      });
      if (res.footstepSide) accFootstep = res.footstepSide;
      if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
      remDt -= subDt;
    }
    res.footstepSide = accFootstep;
    res.completedEntrySubjectId = accCompletedEntry;
    lastAimedRef = res.aimed;

    camera.position.set(res.camera.camX, res.camera.camY, res.camera.camZ);
    camera.lookAt(res.camera.lookX, res.camera.lookY, res.camera.lookZ);
    if (Math.abs(camera.fov - res.camera.fovDeg) > 0.05) {
      camera.fov = res.camera.fovDeg;
      camera.updateProjectionMatrix();
    }

    // Position & animate full 3D Odysseus rig (decoupled body yaw when idle, travel-facing when moving)
    odysseusRig.group.position.set(navState.wizardX, 0, navState.wizardZ);
    odysseusRig.group.rotation.y = navState.wizardBodyYaw;
    updateOdysseus3DRig(odysseusRig, {
      stridePhaseRad: navState.stridePhaseRad,
      strideAmplitude01: res.strideAmplitude01,
      sprintBlend01: res.sprintBlend01,
      turnLeanRad: navState.turnLeanRad,
      idleTimeSec: navState.timeSec,
      headYawOffsetRad: navState.headLookYawOffsetRad,
      headPitchOffsetRad: navState.headLookPitchOffsetRad,
    });

    wizShadowPlane.position.set(navState.wizardX - 0.42, 0.014, navState.wizardZ + 0.44);

    const baseBayZ = Math.round(navState.wizardZ / 14) * 14;
    bayLights[0].position.z = clampHall(baseBayZ + 7, -58, -6);
    bayLights[1].position.z = clampHall(baseBayZ - 7, -58, -6);
    bayLights[2].position.z = clampHall(baseBayZ - 21, -60, -10);

    if (!reduced) {
      updateFloatingCandles(navState.timeSec, false, navState.gazeYaw);
    }

    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const isAimed = res.aimed?.archway.subjectId === spec.subjectId;
      const focus = isAimed ? res.aimed!.focusStrength01 : 0;

      const rimMat = goldenRimMats.get(spec.subjectId);
      if (rimMat) {
        rimMat.emissiveIntensity = 2.05 + focus * 1.25;
      }
      const iconMat = neonIconMats.get(spec.subjectId);
      if (iconMat) {
        iconMat.opacity = 0.92 + focus * 0.08;
      }
      const iconMesh = neonIconMeshes.get(spec.subjectId);
      if (iconMesh) {
        const s = 1 + focus * 0.14;
        const bob = reduced ? 0 : Math.sin(navState.timeSec * 1.9 + i * 0.9) * 0.05;
        iconMesh.position.y = 3.52 + bob;
        iconMesh.scale.set(s, s, 1);
      }
      const sm = thresholdSpillMats.get(spec.subjectId);
      if (sm) {
        sm.opacity = 0.40 + focus * 0.28;
      }
    }

    camera.updateMatrixWorld();
    if (composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const slot = portalsBuffer[i];
      const sideSign = spec.side === 'left' ? -1 : 1;
      _projVec.set(spec.worldX - sideSign * 0.14, 3.52, spec.worldZ);
      const dist = Math.hypot(
        spec.worldX - navState.wizardX,
        spec.worldZ - navState.wizardZ
      );
      _projVec.project(camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 0.996;
      const sx = (_projVec.x * 0.5 + 0.5) * vw;
      const sy = (-_projVec.y * 0.5 + 0.5) * vh;
      const onScreen =
        inFront &&
        dist <= 44 &&
        sx >= -140 &&
        sx <= vw + 140 &&
        sy >= 24 &&
        sy <= vh - 36;

      const isAimed = res.aimed?.archway.subjectId === spec.subjectId;
      slot.sx = sx;
      slot.sy = sy;
      slot.distanceM = dist;
      slot.visible = onScreen;
      slot.focus01 = isAimed ? res.aimed!.focusStrength01 : 0;
      slot.readyForScrollEntry = Boolean(isAimed && res.aimed?.readyForScrollEntry);
    }

    onFrame({
      portals: portalsBuffer,
      aimed: res.aimed,
      aisleProgress01: res.aisleProgress01,
      wizardX: navState.wizardX,
      wizardZ: navState.wizardZ,
      wizardBodyYaw: navState.wizardBodyYaw,
      gazeYaw: navState.gazeYaw,
      gazePitch: navState.gazePitch,
      sprintBlend01: res.sprintBlend01,
      crossingBloom01: res.crossingBloom01,
      crossingSubjectId: navState.crossingSubjectId,
      footstepSide: res.footstepSide,
      strideAmplitude01: res.strideAmplitude01,
      completedEntrySubjectId: res.completedEntrySubjectId,
    });
  };

  let renderInFlight = false;
  let softwareLoopRunning = false;
  let renderQueued = false;

  function tick() {
    if (disposed) return;
    renderQueued = false;
    renderInFlight = true;
    stepAndDraw();
    renderInFlight = false;
    if (disposed) return;
    if (isSoftwareGl) {
      if (isNavMotionActive() || renderQueued) {
        softwareLoopRunning = true;
        afterDraw(tick);
      } else {
        softwareLoopRunning = false;
      }
    } else {
      isSoftwareTimer = false;
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function ensureMotionLoop() {
    if (disposed || !isSoftwareGl || softwareLoopRunning || renderInFlight) return;
    softwareLoopRunning = true;
    lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    isSoftwareTimer = false;
    frameId = window.requestAnimationFrame(tick);
  }

  function requestRender() {
    if (disposed || !isSoftwareGl) return;
    renderQueued = true;
    if (!softwareLoopRunning && !renderInFlight) {
      ensureMotionLoop();
    }
  }

  stepAndDraw();
  if (isSoftwareGl) {
    if (isNavMotionActive()) {
      ensureMotionLoop();
    }
  } else {
    frameId = window.requestAnimationFrame(tick);
  }

  return {
    applyScrollThrust(
      thrustUnits: number,
      thrustOpts?: { sprintHeld?: boolean; isContinuousKey?: boolean }
    ) {
      applyGreatHallScrollThrust(navState, thrustUnits, lastAimedRef, thrustOpts);
      ensureMotionLoop();
    },
    applyLookDelta(dYawRad: number, dPitchRad: number) {
      applyGreatHallLookDelta(navState, dYawRad, dPitchRad);
      ensureMotionLoop();
    },
    setCursorSteer(normX: number | null, normY: number | null) {
      setGreatHallCursorSteer(navState, normX, normY);
      if (
        (normX !== null && Math.abs(normX) > 0.1) ||
        (normY !== null && Math.abs(normY) > 0.08)
      ) {
        ensureMotionLoop();
      } else {
        requestRender();
      }
    },
    setParallax(px: number, py: number) {
      navState.parallaxX = clampHall(px, -1, 1);
      navState.parallaxY = clampHall(py, -1, 1);
      requestRender();
    },
    enterArchway(subjectId: SubjectId) {
      beginArchwayWalkThrough(navState, subjectId);
      ensureMotionLoop();
    },
    aimAtArchway(subjectId: SubjectId) {
      if (navState.crossingSubjectId) return;
      const arch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId);
      if (!arch) return;
      navState.targetWizardX = 0;
      navState.targetWizardZ = clampHall(arch.worldZ + 3.6, HALL_MIN_Z, HALL_MAX_Z);
      const dx = arch.worldX - navState.targetWizardX;
      const dz = arch.worldZ - navState.targetWizardZ;
      navState.targetGazeYaw = Math.atan2(-dx, -dz);
      ensureMotionLoop();
    },
    resetToIntroFraming() {
      navState.cursorSteerX = null;
      navState.cursorSteerY = null;
      navState.pitchDrivenByCursor = false;
      navState.targetGazePitch = 0.025;
      navState.gazePitch = 0.025;
      navState.targetGazeYaw = 0;
      navState.gazeYaw = 0;
      navState.wizardBodyYaw = 0;
      requestRender();
    },
    getState() {
      return navState;
    },
    requestRender,
    dispose() {
      disposed = true;
      softwareLoopRunning = false;
      window.removeEventListener('resize', handleResize);
      if (isSoftwareTimer) {
        window.clearTimeout(frameId);
      } else {
        window.cancelAnimationFrame(frameId);
      }
      composer?.dispose();
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          // Ignore
        }
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
