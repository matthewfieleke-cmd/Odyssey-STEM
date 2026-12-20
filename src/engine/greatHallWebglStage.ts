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
import type { SubjectId } from '../types/curriculum';
import {
  CATHEDRAL_ARCH_APEX_Y,
  CATHEDRAL_ARCH_HALF_W,
  CATHEDRAL_ARCH_SPRING_Y,
  TRIFORIUM_GALLERY_OPENINGS,
  batchMergeStaticGroupByMaterial,
  createFilmMatchedChandelierGeometries,
  createInnerPortalGoldRimGeometry,
  createOrnateGothicBayTraceryGeometries,
  createOrnateGothicPierCapitalGeometry,
  createPointedArchPortalVistaGeometry,
  createSoaringGothicVaultGeometry,
  tracePointedTriforiumOpeningPath,
  traceRoundedGothicArchPath,
} from './greatHallCathedralGeometry';
import {
  GREAT_HALL_ARCHWAYS,
  HALL_MAX_Z,
  HALL_MIN_Z,
  HALL_PIER_X_ABS,
  HALL_PIER_Z_POSITIONS,
  HALL_START_Z,
  TAKEOFF_FIRST_STEP_PHASE_FRAC,
  PORTAL_VISTA_CANVAS_H,
  PORTAL_VISTA_CANVAS_W,
  applyGreatHallLookDelta,
  applyGreatHallScrollThrust,
  applyGreatHallStickMove,
  clampHall,
  computePortalVistaCoverCrop,
  createGreatHallNavigationState,
  engageArchwayAutoGlide,
  getArchwayBySubjectId,
  setGreatHallCursorSteer,
  stepGreatHallState,
  type AimedArchwayMatch,
  type ExplorerMotionAdapter,
  type GreatHallArchwaySpec,
  type GreatHallNavigationState,
  type PortalNeonIconId,
  type V4GreatHallTravelAdapter,
} from './greatHallMath';
import { getDevGlbSessionState, isDevGlbSessionActive } from './devGlbTestSession';
import {
  GreatHallGlbCharacterRuntime,
  ensureBundledOdysseusV4Loaded,
  getBundledOdysseusReleaseReport,
  subscribeBundledOdysseusV4,
  type BundledOdysseusReleaseReport,
  type HallGlbRuntimeSnapshot,
} from './greatHallGlbCharacterRuntime';
import {
  computeBodyLocalFocus,
  computeGreatHallClearance,
  type Focus,
  type Gesture,
} from './odysseusExplorerV3';
import {
  archwayChoice,
  createTravel,
  createV4TouchRoute,
  type ReviewAction,
} from './odysseusExplorerV4';
import { ODYSSEUS_V5_ASSET_REL_PATH } from './odysseusV4Release';
import { paintHighCraftPortalVistaOverlay } from './subjectChamberGraphics';
import {
  attachWebglContextRecovery,
  markSceneGpuResourcesNeedsUpdate,
} from './webglContextRecovery';
import {
  computeFireTvRendererPixelRatio,
  getFireTvProfile,
} from './fireTvProfile';
import {
  createOdie3DRig,
  createVolumetricVortex3DVfx,
  updateOdie3DRig,
  updateVolumetricVortex3DVfx,
} from './odyssey3dActors';
import {
  LIVE_3D_HALL_RETURN_DURATION_SEC,
  sampleLive3DGreatHallReturnTimeline,
  sampleReturnAutoWalkPaceMps,
  type OdieGreatHallReturnMode,
} from './odieReturnToHall';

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
  /** True once the active Odysseus v4 avatar (or dev-only override) is mounted and ready to reveal. */
  avatarReady: boolean;
  /** True when the Explorer v4 avatar runtime is currently active on this frame. */
  isV4Active: boolean;
  /** Warm golden portal arrival veil opacity [0..1] during 4-in-5 live 3D Odie return. */
  returnPortalVeilAlpha01?: number;
  /** True while the 4-in-5 live 3D Odie swoop -> vortex -> walk return choreography is active. */
  live3DReturnActive?: boolean;
  /** True while Odysseus is slowly walking down the center aisle post-return until the player takes over. */
  returnAutoWalkActive?: boolean;
  /** Present in development builds when the opt-in Great Hall GLB test panel is active. */
  devGlb?: HallGlbRuntimeSnapshot | null;
}

export interface GreatHallMaterialUrls {
  limestoneFlagstones: string;
  gothicAshlarStone: string;
  weatheredOakWood: string;
  farStainedGlassApse: string;
  gothicFiligreeStone?: string;
  gothicFlutedColumnStone?: string;
}

export interface GreatHallWebglStageOptions {
  container: HTMLElement;
  hallTextureUrls: GreatHallMaterialUrls;
  chamberImageUrls: Record<SubjectId, string>;
  chamberMirrorX?: Partial<Record<SubjectId, 1 | -1>>;
  bundledV4ModelUrl?: string;
  returningFromSubjectId?: SubjectId | null;
  initialOdieReturnMode?: OdieGreatHallReturnMode | null;
  onLive3DReturnComplete?: () => void;
  reducedMotion?: boolean;
  onFrame: (telemetry: GreatHallFrameTelemetry) => void;
  onContextLossChange?: (lost: boolean) => void;
}

export interface GreatHallWebglStageHandle {
  applyScrollThrust: (
    thrustUnits: number,
    options?: {
      sprintHeld?: boolean;
      isContinuousKey?: boolean;
      isTouchWheel?: boolean;
      isDesktopWheel?: boolean;
    }
  ) => void;
  applyStickMove: (
    moveRight: number,
    moveForward: number,
    dtSec: number,
    sprintHeld?: boolean
  ) => void;
  applyLookDelta: (dYawRad: number, dPitchRad: number) => void;
  setCursorSteer: (normX: number | null, normY: number | null) => void;
  setParallax: (px: number, py: number) => void;
  enterArchway: (subjectId: SubjectId) => void;
  aimAtArchway: (subjectId: SubjectId) => void;
  resetToIntroFraming: () => void;
  /** Starts Odysseus walking slowly and continuously forward down the center aisle until the player takes over. */
  beginReturnMomentumWalk: (distanceM?: number) => void;
  /** Cancels continuous post-return auto-walk immediately so the player takes over control. */
  cancelReturnAutoWalk: () => void;
  /** Runs the fast 4-in-5 real-time 3D Odie swoop -> golden-turquoise vortex -> walking Odysseus return. */
  beginLive3DHallReturn: (onComplete?: () => void) => void;
  getState: () => Readonly<GreatHallNavigationState>;
  requestRender: () => void;
  isV4Active: () => boolean;
  setAvatarBusy: (busy: boolean) => void;
  applyV4Wheel: (signedModelMeters: number, nowSec: number) => void;
  setV4Drive: (
    moveRight: number,
    moveForward: number,
    active: boolean,
    sprintHeld?: boolean
  ) => void;
  resetV4Travel: () => void;
  /** Individually callable stationary Explorer v5 review actions (outside automatic idle schedule). */
  triggerReviewAction: (action: ReviewAction, onComplete?: () => void) => boolean;
  cancelReviewAction: () => void;
  getCharacterSnapshot: () => HallGlbRuntimeSnapshot | null;
  /** Dev-only opt-in Great Hall GLB character swapper hooks (no-ops outside DEV). */
  loadDevHallGlbFile?: (file: File) => Promise<HallGlbRuntimeSnapshot | null>;
  setDevHallGlbEnabled?: (enabled: boolean) => void;
  setDevHallGlbMeasuredPace?: (enabled: boolean) => void;
  setDevHallGlbUniformScale?: (scale: number) => void;
  triggerDevHallGlbGesture?: (gesture: Gesture) => boolean;
  setDevHallGlbBusy?: (busy: boolean) => void;
  restoreDevHallOriginalWizard?: () => void;
  getDevHallGlbSnapshot?: () => HallGlbRuntimeSnapshot | null;
  isDevHallGlbV4Active?: () => boolean;
  dispose: () => void;
}

export interface OdysseyReviewWindowHook {
  stage: 'great-hall' | 'subject-chamber';
  trigger: (action: ReviewAction, onComplete?: () => void) => boolean;
  jumpingJacks: (onComplete?: () => void) => boolean;
  staffMartialArts: (onComplete?: () => void) => boolean;
  cancel: () => void;
  getSnapshot: () => HallGlbRuntimeSnapshot | null;
  getReleaseReport: () => Readonly<BundledOdysseusReleaseReport>;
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

  aCtx.fillStyle = '#4A433B';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#444444';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#C4C4C4';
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
      const baseR = Math.round(134 + tone * 28);
      const baseG = Math.round(125 + tone * 26);
      const baseB = Math.round(112 + tone * 23);

      const drawSlab = (ox: number) => {
        const pad = 1.4;
        const sx = ox + pad;
        const sy = y0 + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        if (sw <= 2 || sh <= 2) return;

        aCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        aCtx.fillRect(sx, sy, sw, sh);

        const bVal = Math.round(166 + tone * 64);
        bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
        bCtx.fillRect(sx, sy, sw, sh);

        // Wet-polished slab centers (`32..86`) contrasted against matte mortar joints (`196`)
        const rVal = Math.round(32 + rand() * 54);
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
 * Generates jewel-toned High-Gothic stained-glass lancet artwork (sapphire, ruby, amber gold,
 * leaded cames, and vertical figure medallions) matching the three elevated far-apse windows in `0:55`.
 */
function createApseTripletStainedGlassTexture(
  lancetIndex: -1 | 0 | 1,
  maxAnisotropy: number,
  sourceImg?: HTMLImageElement
): THREE.CanvasTexture {
  const w = 256;
  const h = 640;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Rich cobalt-sapphire & warm amber-ruby stained-glass base sky
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#5B86C6');
  bg.addColorStop(0.24, '#88B4E7');
  bg.addColorStop(0.52, '#E0A96D');
  bg.addColorStop(0.78, '#B86B4B');
  bg.addColorStop(1, '#4A5D8A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // If the baked apse image loaded, blend its authentic stained-glass lancet slice cleanly
  if (sourceImg && sourceImg.naturalWidth > 64 && sourceImg.naturalHeight > 64) {
    const sw = sourceImg.naturalWidth;
    const sh = sourceImg.naturalHeight;
    // Crop strictly from the upper stained-glass lancet band (excluding any lower dado / hat tip!)
    const cropCenterU = lancetIndex === -1 ? 0.305 : lancetIndex === 0 ? 0.498 : 0.692;
    const cropW = sw * 0.145;
    const sx = Math.max(0, Math.min(sw - cropW, cropCenterU * sw - cropW * 0.5));
    const sy = sh * 0.14;
    const sHeight = sh * 0.58;
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(sourceImg, sx, sy, cropW, sHeight, 0, 0, w, h);
    ctx.restore();
  }

  // Jewel-toned stained glass facets & luminous medallions so the lancets read crisp from 52m away
  let seed = 4103 + (lancetIndex + 1) * 977;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const jewelColors = [
    'rgba(124, 179, 242, 0.48)',
    'rgba(246, 196, 112, 0.52)',
    'rgba(214, 98, 76, 0.46)',
    'rgba(255, 236, 184, 0.50)',
    'rgba(86, 134, 212, 0.46)',
    'rgba(228, 148, 84, 0.44)',
  ];
  const cell = 32;
  for (let y = 0; y < h + cell; y += cell) {
    for (let x = 0; x < w + cell; x += cell) {
      ctx.fillStyle = jewelColors[Math.floor(rand() * jewelColors.length)];
      ctx.beginPath();
      ctx.moveTo(x, y - cell * 0.5);
      ctx.lineTo(x + cell * 0.5, y);
      ctx.lineTo(x, y + cell * 0.5);
      ctx.lineTo(x - cell * 0.5, y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Three vertical Gothic quatrefoil / saint medallions down the lancet
  for (const my of [0.22, 0.50, 0.76]) {
    const cy = h * my;
    const g = ctx.createRadialGradient(w * 0.5, cy, 6, w * 0.5, cy, w * 0.34);
    g.addColorStop(0, 'rgba(255, 245, 210, 0.88)');
    g.addColorStop(0.45, lancetIndex === 0 ? 'rgba(235, 142, 78, 0.62)' : 'rgba(116, 172, 238, 0.58)');
    g.addColorStop(1, 'rgba(30, 26, 24, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, cy, w * 0.31, h * 0.095, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(28, 24, 20, 0.78)';
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }

  // Dark leaded iron saddle-bars and vertical mullion cames
  ctx.strokeStyle = 'rgba(26, 22, 18, 0.84)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.lineTo(w * 0.5, h);
  for (let ry = 64; ry < h; ry += 64) {
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
  }
  ctx.stroke();

  ctx.strokeStyle = '#1E1915';
  ctx.lineWidth = 12;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Anisotropic wet-flagstone reflection streak texture replacing flat circular pastel floor discs.
 * Produces shimmering specular bands broken by flagstone joints like the wet cathedral floor at `0:55`.
 */
function createWetStonePortalStreakTexture(glowHex: string): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const base = new THREE.Color(glowHex);
  const r = Math.round(base.r * 255);
  const g = Math.round(base.g * 255);
  const b = Math.round(base.b * 255);

  // Soft lateral spill fading inward from the portal sill across wet stone
  const rad = ctx.createRadialGradient(w * 0.36, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.52);
  rad.addColorStop(0, `rgba(${Math.min(255, r + 45)}, ${Math.min(255, g + 38)}, ${Math.min(255, b + 28)}, 0.72)`);
  rad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.34)`);
  rad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Horizontal wet-flagstone course shimmer streaks (anisotropic grazing reflection breakup)
  let s = 3011 + r * 7 + g * 13;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let y = 8; y < h - 8; y += 5) {
    const normY = (y - h * 0.5) / (h * 0.5);
    const env = Math.max(0, 1 - normY * normY);
    if (rand() < 0.32) {
      // Dark mortar break
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(0, y, w, 1.5);
    } else {
      const alpha = (0.12 + rand() * 0.24) * env;
      const spanW = w * (0.35 + rand() * 0.55);
      const x0 = w * 0.08 + rand() * (w * 0.28);
      const lg = ctx.createLinearGradient(x0, y, x0 + spanW, y);
      lg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
      lg.addColorStop(0.4, `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 55)}, ${Math.min(255, b + 45)}, ${alpha.toFixed(3)})`);
      lg.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = lg;
      ctx.fillRect(x0, y, spanW, 2.4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle symmetric radial boot-contact ambient occlusion grounding disc directly under Odysseus's feet.
 * Contains zero pre-drawn cloak, hat, or staff silhouette — Odysseus's actual animated GLB meshes cast his real 3D shadow.
 */
function createOdysseusContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const half = size * 0.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const ao = ctx.createRadialGradient(half, half, 4, half, half, half * 0.94);
  ao.addColorStop(0, 'rgba(6, 5, 4, 0.78)');
  ao.addColorStop(0.45, 'rgba(7, 6, 4, 0.42)');
  ao.addColorStop(0.78, 'rgba(8, 7, 5, 0.12)');
  ao.addColorStop(1, 'rgba(8, 7, 5, 0)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm golden wet-flagstone specular reflection column directly beneath Odysseus's glowing sun-staff (`0:55`).
 */
function createStaffWetFloorGlintTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 56);
  g.addColorStop(0, 'rgba(255, 224, 146, 0.52)');
  g.addColorStop(0.42, 'rgba(245, 174, 72, 0.22)');
  g.addColorStop(1, 'rgba(245, 174, 72, 0)');
  ctx.save();
  ctx.translate(64, 128);
  ctx.scale(0.68, 1.55);
  ctx.fillStyle = g;
  ctx.fillRect(-100, -100, 200, 200);
  ctx.restore();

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
 * Paints rich domain portal artwork onto the Computer Science (`cs` — luminous 3D-shaded Quantum
 * Data Citadel & celestial constellation canyon) and Mathematics (`math` — harmonic aurora &
 * golden-ratio astrolabe fjord) portal vista canvases.
 */
export function paintSubjectVistaOverlay(
  ctx: CanvasRenderingContext2D,
  subjectId: SubjectId,
  w: number,
  h: number
): void {
  paintHighCraftPortalVistaOverlay(ctx, subjectId, w, h);
}

/**
 * Mounts and drives the interactive Three.js Great Hall stage matched to `0:55`.
 */
export function mountGreatHallWebglStage(
  options: GreatHallWebglStageOptions
): GreatHallWebglStageHandle {
  const { container, hallTextureUrls, chamberImageUrls, chamberMirrorX, onFrame } = options;
  const isSoftwareGl = detectSoftwareWebGl();
  const forceDesktopHqVisuals =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search || '').get('hq') === '1';
  const isSoftwareVisuals = isSoftwareGl && !forceDesktopHqVisuals;
  const fireTv = getFireTvProfile();

  let disposed = false;
  let stageLoopReady = false;

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const initW = Math.max(320, container.clientWidth || window.innerWidth);
  const initH = Math.max(320, container.clientHeight || window.innerHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareVisuals && fireTv.enableAntialias,
    powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : computeFireTvRendererPixelRatio(initW, initH, window.devicePixelRatio || 1, fireTv)
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = fireTv.isFireTv ? 1.16 : 1.15;
  renderer.shadowMap.enabled = !isSoftwareVisuals && fireTv.enableRealtimeShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(initW, initH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('data-testid', 'great-hall-webgl-canvas');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x18130e);
  scene.background = fogColor;
  // Deep cathedral chiaroscuro haze keeping the elevated stained-glass apse jewel-toned at 52m
  scene.fog = new THREE.FogExp2(0x18130e, 0.0062);

  // Studio PBR IBL Environment (`RoomEnvironment`) on EVERY device (including software WebGL)
  // so wet-polished flagstones, wrought iron, brass, and Odysseus's gold emblem reflect identically.
  let envRT: THREE.WebGLRenderTarget | null = null;
  const rebuildEnvironment = () => {
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    if (!isSoftwareVisuals && !fireTv.isFireTv) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.44;
      roomEnv.dispose();
      pmrem.dispose();
    } else {
      scene.environment = null;
      scene.environmentIntensity = 0;
    }
  };
  rebuildEnvironment();

  const camera = new THREE.PerspectiveCamera(46, initW / initH, 0.15, 115);
  const maxAniso = isSoftwareVisuals
    ? 1
    : Math.min(renderer.capabilities.getMaxAnisotropy(), fireTv.maxAnisotropy);
  const texLoader = new THREE.TextureLoader();

  // ── 1. Wet-Polished Dark Flagstone Floor & Weathered Charcoal-Umber Gothic Ashlar PBR Materials (`0:55`) ─
  const floorMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 18);
  track(floorMicro.fallbackAlbedo);
  track(floorMicro.bump);
  track(floorMicro.roughness);

  const useMicroDetailMaps = !isSoftwareVisuals && !fireTv.isFireTv;

  const makeHallSurfaceMat = (
    params: THREE.MeshStandardMaterialParameters & { fireTvColor?: THREE.ColorRepresentation }
  ): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial => {
    if (fireTv.isFireTv) {
      const { fireTvColor, color, map, emissive, emissiveMap, emissiveIntensity, side } = params;
      return new THREE.MeshLambertMaterial({
        color: fireTvColor ?? color ?? 0xffffff,
        map: map ?? null,
        emissive: emissive ?? 0x000000,
        emissiveMap: emissiveMap ?? null,
        emissiveIntensity: emissiveIntensity ?? 1,
        side: side ?? THREE.FrontSide,
      });
    }
    const { fireTvColor: _unused, ...stdParams } = params;
    return new THREE.MeshStandardMaterial(stdParams);
  };

  const floorMat = track(
    makeHallSurfaceMat({
      color: 0xa49989,
      fireTvColor: 0xb4a998,
      map: floorMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? floorMicro.bump : null,
      bumpScale: 0.044,
      roughnessMap: useMicroDetailMaps ? floorMicro.roughness : null,
      roughness: 0.26,
      metalness: 0.10,
      envMapIntensity: 1.18,
    })
  );

  const stoneMicro = createPaleLimestoneMicroMaps(maxAniso, 3, 4);
  track(stoneMicro.fallbackAlbedo);
  track(stoneMicro.bump);
  track(stoneMicro.roughness);

  const pierStoneMat = track(
    makeHallSurfaceMat({
      color: 0xa89d8e,
      fireTvColor: 0xb6ab9b,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? stoneMicro.bump : null,
      bumpScale: 0.046,
      roughness: 0.74,
      metalness: 0.04,
      envMapIntensity: 0.34,
    })
  );

  const vaultMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 14);
  track(vaultMicro.fallbackAlbedo);
  track(vaultMicro.bump);
  track(vaultMicro.roughness);

  const vaultStoneMat = track(
    makeHallSurfaceMat({
      color: 0x8d8374,
      fireTvColor: 0x9c9181,
      map: vaultMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? vaultMicro.bump : null,
      bumpScale: 0.042,
      emissive: 0x120e09,
      emissiveIntensity: 0.08,
      roughness: 0.78,
      metalness: 0.04,
      envMapIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );

  const trimStoneMat = track(
    makeHallSurfaceMat({
      color: 0xbcb09e,
      fireTvColor: 0xc8bcab,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? stoneMicro.bump : null,
      bumpScale: 0.04,
      emissive: 0x130e08,
      emissiveIntensity: 0.06,
      roughness: 0.62,
      metalness: 0.06,
      envMapIntensity: 0.38,
    })
  );

  // Deep weathered stone cavetto shadow between nested Gothic archivolts
  const warmTraceryRecessMat = track(
    makeHallSurfaceMat({
      color: 0x453d34,
      emissive: 0x060503,
      emissiveIntensity: 0.03,
      roughness: 0.90,
      metalness: 0.02,
      envMapIntensity: 0.14,
    })
  );

  // Pitch-shadowed hollow interior behind the 5 open Gothic triforium gallery arches above each portal
  const darkGalleryRecessMat = track(
    makeHallSurfaceMat({
      color: 0x090706,
      roughness: 0.98,
      metalness: 0.01,
      envMapIntensity: 0.03,
    })
  );

  // Weathered Gothic spandrel & triforium arcade stonework
  const filigreeStoneMat = track(
    makeHallSurfaceMat({
      color: 0xb2a695,
      fireTvColor: 0xbeb2a1,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? stoneMicro.bump : null,
      bumpScale: 0.065,
      emissive: 0x110d08,
      emissiveIntensity: 0.05,
      roughness: 0.68,
      metalness: 0.05,
      envMapIntensity: 0.34,
    })
  );

  // Weathered fluted Gothic compound-pier stonework catching warm sunbeams & candle pools
  const flutedPierMat = track(
    makeHallSurfaceMat({
      color: 0xb6aa98,
      fireTvColor: 0xc2b6a4,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? stoneMicro.bump : null,
      bumpScale: 0.055,
      emissive: 0x110d08,
      emissiveIntensity: 0.05,
      roughness: 0.68,
      metalness: 0.04,
      envMapIntensity: 0.34,
    })
  );

  const oakMicro = createOakWoodMicroMaps(maxAniso);
  track(oakMicro.fallbackAlbedo);
  track(oakMicro.bump);

  const englishOakMat = track(
    makeHallSurfaceMat({
      color: 0xffffff,
      map: oakMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? oakMicro.bump : null,
      bumpScale: 0.032,
      roughness: 0.54,
      metalness: 0.05,
      envMapIntensity: 0.38,
    })
  );

  const loadHallTexture = (
    url: string,
    wrapMode: THREE.Wrapping,
    onLoaded: (tex: THREE.Texture, sourceImg?: HTMLImageElement) => void
  ): void => {
    if (!fireTv.isFireTv) {
      texLoader.load(url, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = wrapMode;
        tex.wrapT = wrapMode;
        tex.anisotropy = maxAniso;
        onLoaded(tex, tex.image as HTMLImageElement | undefined);
      });
      return;
    }

    // Fire TV VRAM diet: downscale 1024-1376px stone/wood photographs onto a 512x512 POT canvas
    // without mipmaps and release the full-res HTMLImageElement immediately.
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) {
        img.src = '';
        return;
      }
      const cap = fireTv.maxHallTexSize;
      const c = document.createElement('canvas');
      c.width = cap;
      c.height = cap;
      const cx = c.getContext('2d');
      if (cx) {
        cx.drawImage(img, 0, 0, cap, cap);
      }
      img.src = '';
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = wrapMode;
      tex.wrapT = wrapMode;
      const useMips = wrapMode === THREE.RepeatWrapping;
      tex.generateMipmaps = useMips;
      tex.minFilter = useMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      onLoaded(tex);
    };
    img.src = url;
  };

  loadHallTexture(hallTextureUrls.limestoneFlagstones, THREE.RepeatWrapping, (tex) => {
    tex.repeat.set(5, 21);
    track(tex);
    floorMat.map = tex;
    floorMat.needsUpdate = true;
    requestRender();
  });

  loadHallTexture(hallTextureUrls.gothicAshlarStone, THREE.RepeatWrapping, (tex) => {
    tex.repeat.set(2.5, 4.2);
    track(tex);
    pierStoneMat.map = tex;
    pierStoneMat.needsUpdate = true;

    if (fireTv.isFireTv) {
      // Share the single GPU texture across pier, trim, and vault stonework on Fire TV
      trimStoneMat.map = tex;
      trimStoneMat.needsUpdate = true;
      vaultStoneMat.map = tex;
      vaultStoneMat.needsUpdate = true;
    } else {
      const trimTex = tex.clone();
      trimTex.repeat.set(1.5, 5);
      trimTex.needsUpdate = true;
      track(trimTex);
      trimStoneMat.map = trimTex;
      trimStoneMat.needsUpdate = true;

      const vaultTex = tex.clone();
      vaultTex.repeat.set(5, 16);
      vaultTex.needsUpdate = true;
      track(vaultTex);
      vaultStoneMat.map = vaultTex;
      vaultStoneMat.needsUpdate = true;
    }
    requestRender();
  });

  loadHallTexture(hallTextureUrls.weatheredOakWood, THREE.RepeatWrapping, (tex) => {
    tex.repeat.set(2, 2);
    track(tex);
    englishOakMat.map = tex;
    englishOakMat.needsUpdate = true;
    requestRender();
  });

  // Helper: build a crisp luminance bump map from a loaded stone photograph for true GPU micro-relief
  const buildLuminanceBumpTexture = (
    img: HTMLImageElement,
    repeatX: number,
    repeatY: number,
    wrapMode: THREE.Wrapping
  ): THREE.CanvasTexture | null => {
    const bw = 512;
    const bh = 512;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = bh;
    const cx = c.getContext('2d');
    if (!cx) return null;
    cx.drawImage(img, 0, 0, bw, bh);
    const id = cx.getImageData(0, 0, bw, bh);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.max(0, Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)));
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    cx.putImageData(id, 0, 0);
    const bTex = new THREE.CanvasTexture(c);
    bTex.wrapS = wrapMode;
    bTex.wrapT = wrapMode;
    bTex.repeat.set(repeatX, repeatY);
    bTex.anisotropy = maxAniso;
    return bTex;
  };

  if (hallTextureUrls.gothicFiligreeStone) {
    loadHallTexture(
      hallTextureUrls.gothicFiligreeStone,
      THREE.ClampToEdgeWrapping,
      (tex, srcImg) => {
        track(tex);
        filigreeStoneMat.map = tex;
        if (!isSoftwareVisuals && !fireTv.isFireTv && srcImg) {
          const bTex = buildLuminanceBumpTexture(srcImg, 1, 1, THREE.ClampToEdgeWrapping);
          if (bTex) {
            track(bTex);
            filigreeStoneMat.bumpMap = bTex;
            filigreeStoneMat.bumpScale = 0.088;
          }
        }
        filigreeStoneMat.needsUpdate = true;
        requestRender();
      }
    );
  }

  if (hallTextureUrls.gothicFlutedColumnStone) {
    loadHallTexture(
      hallTextureUrls.gothicFlutedColumnStone,
      THREE.RepeatWrapping,
      (tex, srcImg) => {
        tex.repeat.set(1.5, 2.6);
        track(tex);
        flutedPierMat.map = tex;
        if (!isSoftwareVisuals && !fireTv.isFireTv && srcImg) {
          const bTex = buildLuminanceBumpTexture(srcImg, 1.5, 2.6, THREE.RepeatWrapping);
          if (bTex) {
            track(bTex);
            flutedPierMat.bumpMap = bTex;
            flutedPierMat.bumpScale = 0.072;
          }
        }
        flutedPierMat.needsUpdate = true;
        requestRender();
      }
    );
  }

  const wroughtIronMat = track(
    makeHallSurfaceMat({
      color: 0x1a1612,
      fireTvColor: 0x322b24,
      emissive: 0x070503,
      emissiveIntensity: 0.05,
      roughness: 0.44,
      metalness: 0.84,
      envMapIntensity: 0.95,
    })
  );

  const antiqueBrassMat = track(
    makeHallSurfaceMat({
      color: 0xa87e39,
      fireTvColor: 0xd4a44e,
      emissive: 0x261705,
      emissiveIntensity: 0.12,
      roughness: 0.30,
      metalness: 0.86,
      envMapIntensity: 1.15,
    })
  );

  const beeswaxMat = track(
    makeHallSurfaceMat({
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
    makeHallSurfaceMat({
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
    makeHallSurfaceMat({
      color: 0xd8e2ec,
      map: clerestoryGlassTex,
      emissive: 0xb9cce0,
      emissiveMap: clerestoryGlassTex,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.04,
    })
  );

  // ── 2. Table-Free Wet-Polished Flagstone Floor, Soaring 18.85m Gothic Ribbed Vault & High `0:55` Far Apse ─
  const floorGeo = track(new THREE.PlaneGeometry(18.5, 64));
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.position.set(0, 0, -26);
  floorMesh.receiveShadow = !isSoftwareVisuals;
  scene.add(floorMesh);

  const vaultShellGeo = track(createSoaringGothicVaultGeometry(62, fireTv.isFireTv));
  const vaultShellMesh = new THREE.Mesh(vaultShellGeo, vaultStoneMat);
  vaultShellMesh.position.set(0, 0, -25.5);
  scene.add(vaultShellMesh);

  const staticArchGroup = new THREE.Group();
  staticArchGroup.name = 'GreatHallStaticArchitecture';
  scene.add(staticArchGroup);

  const ridgeRibGeo = track(new THREE.CylinderGeometry(0.15, 0.15, 60, 8));
  const ridgeRibMesh = new THREE.Mesh(ridgeRibGeo, trimStoneMat);
  ridgeRibMesh.rotation.x = Math.PI * 0.5;
  ridgeRibMesh.position.set(0, 19.29, -25.5);
  staticArchGroup.add(ridgeRibMesh);

  const endWallGroup = new THREE.Group();
  endWallGroup.position.set(0, 0, -51.8);

  const endWallGeo = track(new THREE.BoxGeometry(17.6, 20.4, 0.85));
  const endWallMesh = new THREE.Mesh(endWallGeo, pierStoneMat);
  endWallMesh.position.set(0, 10.2, -0.45);
  endWallGroup.add(endWallMesh);

  // Lower Apse Gothic Blind-Arcade Carved Stone Dado (`y = 0.44 .. 7.85m`) sitting below the elevated stained glass
  const apseDadoRecessGeo = track(new THREE.BoxGeometry(1.42, 6.75, 0.14));
  const apseDadoColGeo = track(new THREE.CylinderGeometry(0.11, 0.12, 7.15, 8));
  for (let di = -2; di <= 2; di++) {
    const dx = di * 2.05;
    const recessPanel = new THREE.Mesh(apseDadoRecessGeo, warmTraceryRecessMat);
    recessPanel.position.set(dx, 4.02, 0.01);
    endWallGroup.add(recessPanel);
  }
  for (let ci = -3; ci <= 3; ci++) {
    const cx = ci * 2.05 - (ci > 0 ? 1.025 : ci < 0 ? -1.025 : 0);
    if (ci === 0) continue;
    const col = new THREE.Mesh(apseDadoColGeo, flutedPierMat);
    col.position.set(cx, 4.10, 0.10);
    endWallGroup.add(col);
  }
  const apseWindowSillCornice = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.4, 0.28, 0.36)),
    trimStoneMat
  );
  apseWindowSillCornice.position.set(0, 7.82, 0.14);
  endWallGroup.add(apseWindowSillCornice);

  // Three High Pointed-Lancet Stained-Glass Windows (`y_sill = 7.96m`, cleanly above Odysseus's hat tip at `0:55`!)
  const apseLancetSpecs: Array<{
    idx: -1 | 0 | 1;
    cx: number;
    halfW: number;
    sillY: number;
    springY: number;
    apexY: number;
  }> = [
    { idx: -1, cx: -2.42, halfW: 0.78, sillY: 7.96, springY: 13.05, apexY: 14.42 },
    { idx: 0, cx: 0.0, halfW: 0.88, sillY: 7.96, springY: 13.85, apexY: 15.42 },
    { idx: 1, cx: 2.42, halfW: 0.78, sillY: 7.96, springY: 13.05, apexY: 14.42 },
  ];
  const apseLancetMats: Array<{ idx: -1 | 0 | 1; mat: THREE.MeshStandardMaterial }> = [];

  for (const ls of apseLancetSpecs) {
    // Sculpted pointed-arch glass shape
    const glassShape = new THREE.Shape();
    tracePointedTriforiumOpeningPath(glassShape, {
      cx: ls.cx,
      halfW: ls.halfW,
      baseY: ls.sillY,
      springY: ls.springY,
      apexY: ls.apexY,
    });
    const glassGeo = track(new THREE.ShapeGeometry(glassShape, 12));
    // Normalize UVs `[0..1]` over each lancet's bounding box
    const gPos = glassGeo.attributes.position;
    const gUv = glassGeo.attributes.uv;
    const invW = 1 / (ls.halfW * 2);
    const invH = 1 / (ls.apexY - ls.sillY);
    for (let vi = 0; vi < gPos.count; vi++) {
      const u = (gPos.getX(vi) - (ls.cx - ls.halfW)) * invW;
      const v = (gPos.getY(vi) - ls.sillY) * invH;
      gUv.setXY(vi, u, v);
    }
    gUv.needsUpdate = true;

    const initTex = track(createApseTripletStainedGlassTexture(ls.idx, maxAniso));
    const lMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: initTex,
        emissive: 0xffe4b5,
        emissiveMap: initTex,
        emissiveIntensity: 0.92,
        roughness: 0.18,
        metalness: 0.04,
      })
    );
    apseLancetMats.push({ idx: ls.idx, mat: lMat });

    const glassMesh = new THREE.Mesh(glassGeo, lMat);
    glassMesh.position.z = 0.06;
    glassMesh.userData.dynamic = true;
    endWallGroup.add(glassMesh);

    // 3D Stone Lancet Jamb Shafts & Pointed Hood-Mould Arch Framing
    const shaftH = ls.springY - ls.sillY;
    const jambGeo = track(new THREE.CylinderGeometry(0.11, 0.12, shaftH, 8));
    for (const sgn of [-1, 1] as const) {
      const jamb = new THREE.Mesh(jambGeo, trimStoneMat);
      jamb.position.set(ls.cx + sgn * (ls.halfW + 0.10), ls.sillY + shaftH * 0.5, 0.13);
      endWallGroup.add(jamb);
    }
    const hoodLeft = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ls.cx - (ls.halfW + 0.10), ls.springY, 0.14),
      new THREE.Vector3(ls.cx - (ls.halfW + 0.10) * 0.80, ls.springY + (ls.apexY - ls.springY) * 0.64, 0.14),
      new THREE.Vector3(ls.cx, ls.apexY + 0.12, 0.14)
    );
    const hoodRight = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ls.cx + (ls.halfW + 0.10), ls.springY, 0.14),
      new THREE.Vector3(ls.cx + (ls.halfW + 0.10) * 0.80, ls.springY + (ls.apexY - ls.springY) * 0.64, 0.14),
      new THREE.Vector3(ls.cx, ls.apexY + 0.12, 0.14)
    );
    endWallGroup.add(
      new THREE.Mesh(track(new THREE.TubeGeometry(hoodLeft, 10, 0.105, 6, false)), trimStoneMat),
      new THREE.Mesh(track(new THREE.TubeGeometry(hoodRight, 10, 0.105, 6, false)), trimStoneMat)
    );
  }

  // Enrich the 3 elevated stained-glass lancets once `farStainedGlassApse` loads (strictly upper glass crop!)
  const apseImg = new Image();
  apseImg.crossOrigin = 'anonymous';
  apseImg.onload = () => {
    if (disposed) return;
    for (const entry of apseLancetMats) {
      const richTex = track(createApseTripletStainedGlassTexture(entry.idx, maxAniso, apseImg));
      entry.mat.map = richTex;
      entry.mat.emissiveMap = richTex;
      entry.mat.needsUpdate = true;
    }
    if (fireTv.isFireTv) {
      apseImg.src = '';
    }
    requestRender();
  };
  apseImg.src = hallTextureUrls.farStainedGlassApse;

  // Sculpted 3D Gothic stone apse soaring pointed vault arch framing the far tri-lancet windows
  const apseFrameLeftCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-7.02, 13.15, 0.14),
    new THREE.Vector3(-4.15, 17.7, 0.14),
    new THREE.Vector3(0, 19.28, 0.14)
  );
  const apseFrameRightCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(7.02, 13.15, 0.14),
    new THREE.Vector3(4.15, 17.7, 0.14),
    new THREE.Vector3(0, 19.28, 0.14)
  );
  endWallGroup.add(
    new THREE.Mesh(track(new THREE.TubeGeometry(apseFrameLeftCurve, 15, 0.22, 7, false)), trimStoneMat),
    new THREE.Mesh(track(new THREE.TubeGeometry(apseFrameRightCurve, 15, 0.22, 7, false)), trimStoneMat)
  );

  const daisStep1Geo = track(new THREE.BoxGeometry(11.6, 0.22, 3.2));
  const daisStep2Geo = track(new THREE.BoxGeometry(9.4, 0.22, 2.0));
  const dais1 = new THREE.Mesh(daisStep1Geo, trimStoneMat);
  dais1.position.set(0, 0.11, 1.6);
  const dais2 = new THREE.Mesh(daisStep2Geo, trimStoneMat);
  dais2.position.set(0, 0.33, 1.0);
  endWallGroup.add(dais1, dais2);
  staticArchGroup.add(endWallGroup);

  const backWallGroup = new THREE.Group();
  backWallGroup.position.set(0, 0, 3.25);

  const backWallMesh = new THREE.Mesh(endWallGeo, pierStoneMat);
  backWallMesh.position.set(0, 10.2, 0.35);
  backWallGroup.add(backWallMesh);

  // Grand Carved English-Oak Double Cathedral Entrance Doors (`z = +3.2m`) for 360° spawn turnaround!
  const cathedralOakMat = track(
    makeHallSurfaceMat({
      color: 0x3b2415,
      fireTvColor: 0x4c301d,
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

  // Illuminated Gothic Stained-Glass Tympanum & Elevated Rose Window above the Cathedral Entrance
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

  const roseGlass = new THREE.Mesh(track(new THREE.CircleGeometry(2.15, 24)), leftClerestoryMat);
  roseGlass.rotation.y = Math.PI;
  roseGlass.position.set(0, 12.15, -0.1);
  const roseStoneRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.24, 0.18, 10, 24)), trimStoneMat);
  roseStoneRim.position.set(0, 12.15, -0.15);
  backWallGroup.add(tympanumArch, tympanumFrame, roseGlass, roseStoneRim);

  staticArchGroup.add(backWallGroup);

  const candleHaloTex = track(createCandleHaloTexture());
  const staticHaloAnchors: Array<{ x: number; y: number; z: number; sx: number; sy: number }> = [];

  // ── 3. Sleek Compound High-Gothic Piers, Soaring Quadripartite + Tierceron Vault Ribs & Clerestory ─
  // Grounded octagonal floor plinth matches collision (`|x| = 6.6m`), while above `y = 0.82m` the bundled
  // Gothic vaulting shafts sit sleekly against the `|x| = 7.06m` arcade plane (`|x_inner| ≈ 6.86m`) so
  // all 8 archways and cyan icons remain 100% unoccluded down the entire length of the nave!
  const pierZPositions = HALL_PIER_Z_POSITIONS;
  const plinthLowerGeo = track(new THREE.CylinderGeometry(0.68, 0.82, 0.44, 8));
  const plinthUpperGeo = track(new THREE.CylinderGeometry(0.46, 0.62, 0.42, 8));
  const mainPierGeo = track(new THREE.BoxGeometry(0.54, 12.15, 0.96));
  const colonnetteGeo = track(new THREE.CylinderGeometry(0.11, 0.12, 12.1, fireTv.isFireTv ? 6 : 8));
  const vaultShaftGeo = track(new THREE.CylinderGeometry(0.115, 0.125, 12.35, fireTv.isFireTv ? 6 : 8));
  const annuletBandGeo = track(new THREE.BoxGeometry(0.68, 0.14, 1.16));
  const ornateCapGeo = track(createOrnateGothicPierCapitalGeometry(fireTv.isFireTv));
  const sconceBracketGeo = track(new THREE.BoxGeometry(0.32, 0.06, 0.06));
  const sconceBraceGeo = track(new THREE.TorusGeometry(0.13, 0.022, fireTv.isFireTv ? 4 : 6, fireTv.isFireTv ? 8 : 12, Math.PI));
  const sconceCupGeo = track(new THREE.CylinderGeometry(0.11, 0.048, 0.19, fireTv.isFireTv ? 6 : 8));
  const sconceFlameGeo = track(new THREE.ConeGeometry(0.068, 0.22, fireTv.isFireTv ? 5 : 7));

  const ribCurveLeft = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-7.02, 13.15, 0),
    new THREE.Vector3(-4.15, 17.72, 0),
    new THREE.Vector3(0, 19.29, 0)
  );
  const ribCurveRight = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(7.02, 13.15, 0),
    new THREE.Vector3(4.15, 17.72, 0),
    new THREE.Vector3(0, 19.29, 0)
  );
  const ribLeftGeo = track(new THREE.TubeGeometry(ribCurveLeft, fireTv.isFireTv ? 9 : 16, 0.19, fireTv.isFireTv ? 5 : 7, false));
  const ribRightGeo = track(new THREE.TubeGeometry(ribCurveRight, fireTv.isFireTv ? 9 : 16, 0.19, fireTv.isFireTv ? 5 : 7, false));
  const bossGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 10));

  const PIER_ARCADE_X = 7.20;
  for (const pz of pierZPositions) {
    for (const sideSign of [-1, 1] as const) {
      const pierGroup = new THREE.Group();
      pierGroup.position.set(sideSign * PIER_ARCADE_X, 0, pz);
      const inwardDir = -sideSign;

      // Grounded stepped octagonal plinth reaching slightly inward at boot height (`y = 0..0.82m`)
      const plinthLow = new THREE.Mesh(plinthLowerGeo, trimStoneMat);
      plinthLow.position.set(inwardDir * 0.24, 0.22, 0);
      const plinthHigh = new THREE.Mesh(plinthUpperGeo, trimStoneMat);
      plinthHigh.position.set(inwardDir * 0.14, 0.62, 0);
      pierGroup.add(plinthLow, plinthHigh);

      // Sleek fluted compound Gothic pier core & bundled respond shafts (`|x_inner| ≈ 6.92m`)
      const core = new THREE.Mesh(mainPierGeo, flutedPierMat);
      core.position.y = 6.85;
      core.castShadow = !isSoftwareVisuals;
      core.receiveShadow = !isSoftwareVisuals;
      pierGroup.add(core);

      const shaftOffsets: Array<[number, number]> = [
        [inwardDir * 0.14, 0.42],
        [inwardDir * 0.14, -0.42],
        [0, 0.54],
        [0, -0.54],
      ];
      for (const [ox, oz] of shaftOffsets) {
        const col = new THREE.Mesh(colonnetteGeo, flutedPierMat);
        col.position.set(ox, 6.82, oz);
        pierGroup.add(col);
      }

      const vShaft = new THREE.Mesh(vaultShaftGeo, trimStoneMat);
      vShaft.position.set(inwardDir * 0.16, 6.95, 0);
      pierGroup.add(vShaft);

      // Mid-height Gothic shaft-ring annulets tying pier shafts into the narrowed archway springline (`y = 4.68m`)
      for (const ay of [4.68, 7.42]) {
        const annulet = new THREE.Mesh(annuletBandGeo, trimStoneMat);
        annulet.position.set(inwardDir * 0.08, ay, 0);
        pierGroup.add(annulet);
      }

      // Ornate sculpted Corinthian/foliate arcade capital (`y = 7.46..8.78m`) crowning the pier beside the triforium sill
      const arcadeCap = new THREE.Mesh(ornateCapGeo, trimStoneMat);
      arcadeCap.position.set(inwardDir * 0.08, 7.46, 0);
      // Upper vault-springing ornate capital crown (`y = 11.95..13.27m`) catching the cathedral vault ribs
      const vaultCap = new THREE.Mesh(ornateCapGeo, trimStoneMat);
      vaultCap.position.set(inwardDir * 0.08, 11.95, 0);
      vaultCap.scale.set(0.92, 0.94, 0.92);
      pierGroup.add(arcadeCap, vaultCap);

      // Ornate wrought-iron & antique-brass Gothic torch sconce on each pier face
      const bracket = new THREE.Mesh(sconceBracketGeo, wroughtIronMat);
      bracket.position.set(inwardDir * 0.34, 3.68, 0);
      const brace = new THREE.Mesh(sconceBraceGeo, wroughtIronMat);
      brace.position.set(inwardDir * 0.34, 3.55, 0);
      const cup = new THREE.Mesh(sconceCupGeo, antiqueBrassMat);
      cup.position.set(inwardDir * 0.48, 3.80, 0);
      const torchFlame = new THREE.Mesh(sconceFlameGeo, flameMat);
      torchFlame.position.set(inwardDir * 0.48, 4.00, 0);
      pierGroup.add(bracket, brace, cup, torchFlame);
      staticHaloAnchors.push({
        x: sideSign * PIER_ARCADE_X + inwardDir * 0.48,
        y: 4.03,
        z: pz,
        sx: 1.15,
        sy: 1.15,
      });

      staticArchGroup.add(pierGroup);
    }

    const archSpan = new THREE.Group();
    archSpan.position.set(0, 0, pz);
    archSpan.add(new THREE.Mesh(ribLeftGeo, trimStoneMat));
    archSpan.add(new THREE.Mesh(ribRightGeo, trimStoneMat));
    const boss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    boss.position.set(0, 19.23, 0);
    archSpan.add(boss);
    staticArchGroup.add(archSpan);
  }

  const bayCentersZ = [-12.4, -23.2, -34.0, -44.8];

  // Quadripartite diagonal X-groin ribs + Tierceron secondary Gothic ribs for the tightened `10.8m` bay pitch
  const diagRibGeos = ([-1, 1] as const).flatMap((sx) =>
    ([-1, 1] as const).flatMap((sz) => {
      const mainDiag = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 7.02, 13.15, sz * 5.4),
        new THREE.Vector3(sx * 3.7, 17.68, sz * 2.7),
        new THREE.Vector3(0, 19.27, 0)
      );
      if (fireTv.isFireTv) {
        return [track(new THREE.TubeGeometry(mainDiag, 8, 0.145, 5, false))];
      }
      const tierceron = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(sx * 7.02, 13.15, sz * 5.4),
        new THREE.Vector3(sx * 3.85, 17.52, sz * 3.7),
        new THREE.Vector3(0, 19.27, sz * 2.7)
      );
      return [
        track(new THREE.TubeGeometry(mainDiag, 14, 0.145, 6, false)),
        track(new THREE.TubeGeometry(tierceron, 12, 0.105, 6, false)),
      ];
    })
  );

  const clerestorySidePaneGeo = track(new THREE.PlaneGeometry(1.12, 1.32));
  const clerestorySideArchGeo = track(new THREE.CircleGeometry(0.56, 12, 0, Math.PI));
  const clerestoryCenterPaneGeo = track(new THREE.PlaneGeometry(1.26, 1.48));
  const clerestoryCenterArchGeo = track(new THREE.CircleGeometry(0.63, 12, 0, Math.PI));
  const sunbeamTex = track(createFeatheredSunbeamTexture());
  const sunbeamGeo = track(new THREE.PlaneGeometry(5.2, 16.8));
  const sunbeamMat = track(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.145,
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
    centerBoss.position.set(0, 19.23, 0);
    xRibGroup.add(centerBoss);
    staticArchGroup.add(xRibGroup);

    // Triplet Clerestory Stained-Glass Lancet Windows aligned 1-to-1 with `lancetSpecs` in `greatHallCathedralGeometry`
    for (const sideSign of [-1, 1] as const) {
      const glassMat = sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
      for (const zOff of [-2.35, 0, 2.35]) {
        const isCenter = zOff === 0;
        const winGroup = new THREE.Group();
        winGroup.position.set(sideSign * 7.06, isCenter ? 11.74 : 11.66, bz + zOff);
        winGroup.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;

        const pane = new THREE.Mesh(
          isCenter ? clerestoryCenterPaneGeo : clerestorySidePaneGeo,
          glassMat
        );
        const topArch = new THREE.Mesh(
          isCenter ? clerestoryCenterArchGeo : clerestorySideArchGeo,
          glassMat
        );
        topArch.position.y = isCenter ? 0.74 : 0.66;
        winGroup.add(pane, topArch);
        staticArchGroup.add(winGroup);
      }

      if (sideSign === 1) {
        const beam = new THREE.Mesh(sunbeamGeo, sunbeamMat);
        beam.position.set(2.85, 9.65, bz);
        beam.rotation.z = 0.46;
        beam.rotation.y = 0.12;
        beam.userData.dynamic = true;
        staticArchGroup.add(beam);
      }
    }
  }

  // Enclose the Entrance Vestibule Bay (`z = -7.0m` to `z = +3.35m`) up to the `13.6m` vault springline
  const vestibuleWallGeo = track(new THREE.BoxGeometry(0.88, 13.6, 10.6));
  const vestibuleDadoGeo = track(new THREE.BoxGeometry(0.18, 2.35, 10.1));
  const vestibuleCorniceGeo = track(new THREE.BoxGeometry(0.28, 0.22, 10.3));
  for (const sideSign of [-1, 1] as const) {
    const vWall = new THREE.Mesh(vestibuleWallGeo, pierStoneMat);
    vWall.position.set(sideSign * 7.36, 6.8, -1.8);
    const vDado = new THREE.Mesh(vestibuleDadoGeo, cathedralOakMat);
    vDado.position.set(sideSign * 6.92, 1.18, -1.8);
    const vCornice = new THREE.Mesh(vestibuleCorniceGeo, trimStoneMat);
    vCornice.position.set(sideSign * 6.88, 9.48, -1.8);
    staticArchGroup.add(vWall, vDado, vCornice);

    const glassMat = sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
    for (const vz of [-3.4, 1.5]) {
      const winGroup = new THREE.Group();
      winGroup.position.set(sideSign * 6.90, 11.45, vz);
      winGroup.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
      const pane = new THREE.Mesh(clerestorySidePaneGeo, glassMat);
      const topArch = new THREE.Mesh(clerestorySideArchGeo, glassMat);
      topArch.position.y = 0.66;
      winGroup.add(pane, topArch);
      staticArchGroup.add(winGroup);
    }
  }
  {
    const vRibGroup = new THREE.Group();
    vRibGroup.position.set(0, 0, -1.9);
    for (const dGeo of diagRibGeos) {
      vRibGroup.add(new THREE.Mesh(dGeo, trimStoneMat));
    }
    const vBoss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    vBoss.position.set(0, 19.23, 0);
    vRibGroup.add(vBoss);
    staticArchGroup.add(vRibGroup);
  }

  // ── 4. Eight Narrower, Closer-Spaced High-Gothic Portals (`3.96m × 7.15m`) + Hollow 3D Triforium Arches ─
  const bayWallShape = new THREE.Shape();
  bayWallShape.moveTo(-5.4, 0);
  bayWallShape.lineTo(5.4, 0);
  bayWallShape.lineTo(5.4, 13.75);
  bayWallShape.lineTo(-5.4, 13.75);
  bayWallShape.closePath();

  // Tall, slender High-Gothic portal archway (`±1.98m = 3.96m` wide × `7.15m` tall, `springY = 4.68m`)
  const archHole = new THREE.Path();
  traceRoundedGothicArchPath(
    archHole,
    CATHEDRAL_ARCH_HALF_W,
    CATHEDRAL_ARCH_SPRING_Y,
    CATHEDRAL_ARCH_APEX_Y
  );
  bayWallShape.holes.push(archHole);

  // Genuine 3D hollow cutouts for all 5 recessed Gothic Triforium Gallery arches above every portal!
  for (const op of TRIFORIUM_GALLERY_OPENINGS) {
    const triforiumHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(triforiumHole, op);
    bayWallShape.holes.push(triforiumHole);
  }

  const bayWallExtrudeGeo = track(
    new THREE.ExtrudeGeometry(bayWallShape, {
      depth: 0.48,
      bevelEnabled: !fireTv.isFireTv,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.032,
      bevelThickness: 0.032,
      curveSegments: fireTv.isFireTv ? 9 : 22,
    })
  );
  const uvAttr = bayWallExtrudeGeo.attributes.uv;
  for (let u = 0; u < uvAttr.count; u++) {
    uvAttr.setXY(u, uvAttr.getX(u) * 0.14, uvAttr.getY(u) * 0.14);
  }
  uvAttr.needsUpdate = true;

  const bayTraceryGeos = createOrnateGothicBayTraceryGeometries(fireTv.isFireTv);
  track(bayTraceryGeos.stoneGeo);
  track(bayTraceryGeos.filigreePanelGeo);
  track(bayTraceryGeos.warmRecessGeo);
  track(bayTraceryGeos.darkGalleryBackGeo);

  const thresholdStepGeo = track(new THREE.BoxGeometry(0.92, 0.055, 4.12));
  const innerPortalGoldRimGeo = track(
    createInnerPortalGoldRimGeometry(undefined, undefined, undefined, fireTv.isFireTv)
  );
  const neonIconPlaneGeo = track(new THREE.PlaneGeometry(1.56, 1.56));
  const pointedVistaGeo = track(
    createPointedArchPortalVistaGeometry(undefined, undefined, undefined, fireTv.isFireTv)
  );
  const floorReflectionPoolGeo = track(new THREE.PlaneGeometry(3.8, 3.4));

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
    bayWallMesh.position.x = sideSign * 0.40;
    archGroup.add(bayWallMesh);

    const bayRotY = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    const ornateStoneMesh = new THREE.Mesh(bayTraceryGeos.stoneGeo, trimStoneMat);
    ornateStoneMesh.rotation.y = bayRotY;
    ornateStoneMesh.position.x = -sideSign * 0.08;
    const ornateFiligreeMesh = new THREE.Mesh(bayTraceryGeos.filigreePanelGeo, filigreeStoneMat);
    ornateFiligreeMesh.rotation.y = bayRotY;
    ornateFiligreeMesh.position.x = -sideSign * 0.08;
    const ornateRecessMesh = new THREE.Mesh(bayTraceryGeos.warmRecessGeo, warmTraceryRecessMat);
    ornateRecessMesh.rotation.y = bayRotY;
    ornateRecessMesh.position.x = -sideSign * 0.08;
    const ornateDarkGalleryMesh = new THREE.Mesh(
      bayTraceryGeos.darkGalleryBackGeo,
      darkGalleryRecessMat
    );
    ornateDarkGalleryMesh.rotation.y = bayRotY;
    ornateDarkGalleryMesh.position.x = -sideSign * 0.08;
    archGroup.add(ornateStoneMesh, ornateFiligreeMesh, ornateRecessMesh, ornateDarkGalleryMesh);

    // Single merged molten-gold inner portal rim (`#FFD67A`) per archway (`dynamic = true` for individual focus pulse)
    const goldRimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf9de98,
        emissive: 0xf2a626,
        emissiveIntensity: 1.28,
        roughness: 0.22,
        metalness: 0.68,
      })
    );
    const portalGoldRimMesh = new THREE.Mesh(innerPortalGoldRimGeo, goldRimMat);
    portalGoldRimMesh.position.x = -sideSign * 0.08;
    portalGoldRimMesh.userData.dynamic = true;
    archGroup.add(portalGoldRimMesh);
    goldenRimMats.set(arch.subjectId, goldRimMat);

    // Pure glowing cyan neon holographic subject icon floating inside the narrowed Gothic arch crown (`y = 4.92m`)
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
    iconMesh.position.set(-sideSign * 0.36, 4.74, 0);
    iconMesh.rotation.y = bayRotY;
    iconMesh.renderOrder = 4;
    iconMesh.userData.dynamic = true;
    archGroup.add(iconMesh);
    neonIconMats.set(arch.subjectId, iconMat);
    neonIconMeshes.set(arch.subjectId, iconMesh);

    const sill = new THREE.Mesh(thresholdStepGeo, trimStoneMat);
    sill.position.set(-sideSign * 0.06, 0.028, 0);
    archGroup.add(sill);

    // Anisotropic wet-flagstone reflection streaks shimmering inward from each portal threshold (`0:55`)
    const spillTex = track(createWetStonePortalStreakTexture(arch.portalGlowHex));
    const spillMat = track(
      new THREE.MeshBasicMaterial({
        map: spillTex,
        transparent: true,
        opacity: 0.30,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const spillPlane = new THREE.Mesh(floorReflectionPoolGeo, spillMat);
    spillPlane.rotation.x = -Math.PI * 0.5;
    if (sideSign === 1) {
      spillPlane.rotation.z = Math.PI;
    }
    spillPlane.position.set(-sideSign * 2.15, 0.022, 0);
    spillPlane.userData.dynamic = true;
    archGroup.add(spillPlane);
    thresholdSpillMats.set(arch.subjectId, spillMat);

    // Threshold-Plane Rounded-Arch 3D Subject World Vista (`x = sideSign * 0.14m`, cleanly `0.22m` behind the glowing icon!)
    const chamberTexUrl = chamberImageUrls[arch.subjectId];
    const mirror = chamberMirrorX?.[arch.subjectId] ?? 1;
    const cacheKey = `${arch.subjectId}:${chamberTexUrl}:${mirror}:${arch.vistaFocalX}`;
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
      vistaMat.needsUpdate = true;
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) {
          if (fireTv.isFireTv) img.src = '';
          return;
        }
        const potW = fireTv.isFireTv
          ? Math.round(PORTAL_VISTA_CANVAS_W * 0.5)
          : PORTAL_VISTA_CANVAS_W;
        const potH = fireTv.isFireTv
          ? Math.round(PORTAL_VISTA_CANVAS_H * 0.5)
          : PORTAL_VISTA_CANVAS_H;
        const c = document.createElement('canvas');
        c.width = potW;
        c.height = potH;
        const cx = c.getContext('2d');
        if (cx) {
          const srcW = img.naturalWidth || img.width || potW;
          const srcH = img.naturalHeight || img.height || potH;
          const crop = computePortalVistaCoverCrop(
            srcW,
            srcH,
            potW,
            potH,
            arch.vistaFocalX,
            0.5
          );
          cx.imageSmoothingEnabled = true;
          cx.imageSmoothingQuality = fireTv.isFireTv ? 'medium' : 'high';
          cx.save();
          if (mirror === -1) {
            cx.translate(potW, 0);
            cx.scale(-1, 1);
          }
          cx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, potW, potH);
          cx.restore();
          paintSubjectVistaOverlay(cx, arch.subjectId, potW, potH);
        }
        if (fireTv.isFireTv) {
          img.src = '';
        }
        const potTex = new THREE.CanvasTexture(c);
        potTex.colorSpace = THREE.SRGBColorSpace;
        potTex.anisotropy = maxAniso;
        potTex.wrapS = THREE.ClampToEdgeWrapping;
        potTex.wrapT = THREE.ClampToEdgeWrapping;
        if (fireTv.isFireTv) {
          potTex.generateMipmaps = false;
          potTex.minFilter = THREE.LinearFilter;
        }
        track(potTex);
        vistaTexCache.set(cacheKey, potTex);
        vistaMat.color.setHex(0xffffff);
        vistaMat.map = potTex;
        vistaMat.needsUpdate = true;
        requestRender();
      };
      img.src = chamberTexUrl;
    }

    const vistaAlcove = new THREE.Mesh(pointedVistaGeo, vistaMat);
    vistaAlcove.position.set(sideSign * 0.14, 0, 0);
    vistaAlcove.rotation.y = bayRotY;
    vistaAlcove.userData.dynamic = true;
    archGroup.add(vistaAlcove);

    staticArchGroup.add(archGroup);
  }

  // ── 5. Film-Matched Ornate Two-Tier Wrought-Iron & Brass Cathedral Chandeliers + 64 Floating Candles ─
  const chandGeos = createFilmMatchedChandelierGeometries(fireTv.isFireTv);
  track(chandGeos.ironGeo);
  track(chandGeos.brassGeo);
  track(chandGeos.waxGeo);
  track(chandGeos.flameGeo);

  // Finer, higher dark wrought-iron chandeliers opening up the central cathedral vista like `0:55`
  const CHAND_SCALE = 0.74;
  const chandelierZonesZ = [-13.0, -23.5, -34.0, -44.5];
  for (const cz of chandelierZonesZ) {
    for (const sideSign of [-1, 1] as const) {
      const cx = sideSign * 3.72;
      const cy = 7.42;
      const chand = new THREE.Group();
      chand.position.set(cx, cy, cz);
      chand.scale.setScalar(CHAND_SCALE);

      chand.add(
        new THREE.Mesh(chandGeos.ironGeo, wroughtIronMat),
        new THREE.Mesh(chandGeos.brassGeo, antiqueBrassMat),
        new THREE.Mesh(chandGeos.waxGeo, beeswaxMat),
        new THREE.Mesh(chandGeos.flameGeo, flameMat)
      );

      for (const ho of chandGeos.candleHaloOffsets) {
        staticHaloAnchors.push({
          x: cx + ho.x * CHAND_SCALE,
          y: cy + ho.y * CHAND_SCALE,
          z: cz + ho.z * CHAND_SCALE,
          sx: ho.sx * CHAND_SCALE,
          sy: ho.sy * CHAND_SCALE,
        });
      }

      staticArchGroup.add(chand);
    }
  }

  // Collapse 500+ static cathedral architecture, tracery, vault rib, pier, and chandelier meshes
  // into ~10 static draw calls grouped by Material for silky-smooth 60-120fps & instant CPU rendering!
  batchMergeStaticGroupByMaterial(staticArchGroup, track, isSoftwareVisuals);

  const FLOATING_CANDLE_COUNT = fireTv.isFireTv ? 24 : 64;
  const floatBodyGeo = track(new THREE.CylinderGeometry(0.035, 0.038, 0.44, fireTv.isFireTv ? 6 : 8));
  const floatFlameGeo = track(new THREE.ConeGeometry(0.046, 0.14, fireTv.isFireTv ? 5 : 7));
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
    const x = lane * (0.65 + cRand() * 3.35);
    const y = 5.4 + cRand() * 6.2;
    const z = -6.0 - (i / FLOATING_CANDLE_COUNT) * 41.5 + (cRand() - 0.5) * 1.4;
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

  // ── 6. Odysseus Explorer v4 Avatar Mount (permanent default; zero legacy procedural rig allocated) ─

  // ── 7. Dramatic Cathedral Chiaroscuro Lighting Rig + Odysseus's Long Diagonal Floor Shadow (`0:55`) ─
  const hemiLight = new THREE.HemisphereLight(
    0xdfd0b4,
    0x524536,
    isSoftwareVisuals ? 1.38 : fireTv.isFireTv ? 1.52 : 1.32
  );
  hemiLight.position.set(0, 19, -26);
  scene.add(hemiLight);

  // Upper-right clerestory golden sunbeam key light casting Odysseus's diagonal shadow toward `(-X, +Z)`
  const sunKeyLight = new THREE.DirectionalLight(0xffd28a, fireTv.isFireTv ? 2.38 : 2.34);
  sunKeyLight.position.set(9.5, 14.2, HALL_START_Z - 11.5);
  sunKeyLight.target.position.set(-2.2, 0, HALL_START_Z + 3.2);
  scene.add(sunKeyLight.target);
  if (!isSoftwareVisuals && fireTv.enableRealtimeShadows) {
    const hallShadowMapSize = fireTv.isFireTv ? fireTv.shadowMapSize : 2048;
    sunKeyLight.castShadow = true;
    sunKeyLight.shadow.mapSize.width = hallShadowMapSize;
    sunKeyLight.shadow.mapSize.height = hallShadowMapSize;
    sunKeyLight.shadow.camera.near = 2;
    sunKeyLight.shadow.camera.far = 42;
    sunKeyLight.shadow.camera.left = -13;
    sunKeyLight.shadow.camera.right = 13;
    sunKeyLight.shadow.camera.top = 15;
    sunKeyLight.shadow.camera.bottom = -15;
    sunKeyLight.shadow.radius = 2.4;
    sunKeyLight.shadow.bias = -0.0005;
    sunKeyLight.shadow.normalBias = 0.02;
  }
  scene.add(sunKeyLight);

  // Left-to-right warm sandstone cross-bounce so right-side piers, capitals, and Odysseus's back robe read cleanly
  const coolFillLight = new THREE.DirectionalLight(0xd9c29c, fireTv.isFireTv ? 1.24 : 1.18);
  if (fireTv.isFireTv) {
    coolFillLight.position.set(-9.5, 11.5, HALL_START_Z + 12);
    coolFillLight.target.position.set(4.5, 3.5, -24);
  } else {
    coolFillLight.position.set(-12, 13, -16);
    coolFillLight.target.position.set(6, 5.5, -24);
  }
  scene.add(coolFillLight, coolFillLight.target);

  // Off-axis upper apse warm rim (angled away from `x = 0` so zero centerline floor hotspot appears between Odysseus's boots)
  const altarRimLight = new THREE.DirectionalLight(0xffbe68, fireTv.isFireTv ? 0.38 : 0.36);
  altarRimLight.position.set(-5.2, 15.0, -51);
  altarRimLight.target.position.set(3.2, 6.5, -18);
  scene.add(altarRimLight, altarRimLight.target);

  // Warm candle/sun bounce sculpting the high pointed vault ribs while keeping hollow triforium recesses dark
  const vaultUplight = new THREE.DirectionalLight(
    0xe5be7d,
    isSoftwareVisuals ? 0.72 : fireTv.isFireTv ? 0.76 : 0.68
  );
  vaultUplight.position.set(0, 1.5, -20);
  vaultUplight.target.position.set(0, 18.5, -30);
  scene.add(vaultUplight, vaultUplight.target);

  // Pre-registered Odysseus staff sun PointLight so `NUM_POINT_LIGHTS` is invariant from frame 0 (zero shader recompile!)
  const odysseusStaffSunLight = new THREE.PointLight(0xffd27d, 0, 9.5, 2.0);
  odysseusStaffSunLight.name = 'OdysseusV4SunCoreLight';
  odysseusStaffSunLight.visible = !isSoftwareVisuals;
  scene.add(odysseusStaffSunLight);

  // Localized warm-gold rim & peacock-teal fill following Odysseus so his cloak folds & sun emblem match `0:55`
  const odysseusBackRimLight = new THREE.PointLight(0xffd996, 1.75, 8.8, 1.7);
  odysseusBackRimLight.position.set(1.5, 2.55, HALL_START_Z + 2.1);
  const odysseusTealFillLight = new THREE.PointLight(0x3a96b4, 1.35, 7.8, 1.75);
  odysseusTealFillLight.position.set(-1.5, 1.85, HALL_START_Z + 2.0);
  if (!fireTv.isFireTv) {
    scene.add(odysseusBackRimLight, odysseusTealFillLight);
  }

  // Subtle symmetric boot-contact AO grounding disc under Odysseus's feet (real-time GLB meshes cast his animated 3D shadow)
  const odysseusShadowTex = track(createOdysseusContactShadowTexture());
  const odysseusShadowGeo = track(new THREE.PlaneGeometry(1.35, 1.35));
  const odysseusShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: odysseusShadowTex,
      transparent: true,
      opacity: isSoftwareVisuals || !fireTv.enableRealtimeShadows ? 0.32 : 0.14,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const odysseusContactShadowMesh = new THREE.Mesh(odysseusShadowGeo, odysseusShadowMat);
  odysseusContactShadowMesh.name = 'OdysseusBootContactAO';
  odysseusContactShadowMesh.rotation.x = -Math.PI * 0.5;
  odysseusContactShadowMesh.position.set(0, 0.017, HALL_START_Z);
  odysseusContactShadowMesh.renderOrder = 2;
  scene.add(odysseusContactShadowMesh);

  const staffGlintTex = track(createStaffWetFloorGlintTexture());
  const staffGlintGeo = track(new THREE.PlaneGeometry(0.95, 2.15));
  const staffGlintMat = track(
    new THREE.MeshBasicMaterial({
      map: staffGlintTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const odysseusStaffGlintMesh = new THREE.Mesh(staffGlintGeo, staffGlintMat);
  odysseusStaffGlintMesh.rotation.x = -Math.PI * 0.5;
  odysseusStaffGlintMesh.position.set(0.48, 0.020, HALL_START_Z + 0.55);
  odysseusStaffGlintMesh.renderOrder = 3;
  scene.add(odysseusStaffGlintMesh);

  const bayLights = [
    new THREE.PointLight(0xffb95c, 1.85, 19, 1.75),
    new THREE.PointLight(0xffae4a, 1.75, 20, 1.75),
    new THREE.PointLight(0xffb95c, 1.65, 20, 1.75),
    new THREE.PointLight(0xffae4a, 1.55, 21, 1.75),
  ];
  bayLights[0].position.set(-1.8, 7.3, -12.4);
  bayLights[1].position.set(1.8, 7.4, -23.2);
  bayLights[2].position.set(-1.8, 7.4, -34.0);
  bayLights[3].position.set(1.8, 7.3, -44.8);
  if (!fireTv.isFireTv) {
    bayLights.forEach((l) => scene.add(l));
  }

  const odieRig = createOdie3DRig(maxAniso, isSoftwareGl);
  odieRig.group.visible = false;
  scene.add(odieRig.group);

  const vortexVfx = createVolumetricVortex3DVfx(maxAniso, isSoftwareGl);
  scene.add(vortexVfx.group);
  updateVolumetricVortex3DVfx(vortexVfx, {
    active: false,
    progress01: 0,
    intensity01: 0,
    timeSec: 0,
  });

  const bundledV4Url = options.bundledV4ModelUrl ?? `./${ODYSSEUS_V5_ASSET_REL_PATH}`;
  const isDevSessionOverride = () => import.meta.env.DEV && isDevGlbSessionActive();
  const legacyWizardRoots: readonly THREE.Object3D[] = [];

  // ── 8. Navigation State, Unbounded 360° + Floor-to-Vault Camera & Software-WebGL Paced Loop ─
  const navState = createGreatHallNavigationState(
    options.initialOdieReturnMode ? null : options.returningFromSubjectId
  );
  let lastAimedRef: AimedArchwayMatch | null = null;

  let frameId = 0;
  let isSoftwareTimer = false;
  let lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  let devGlbRuntime: GreatHallGlbCharacterRuntime | null = null;
  let intentionalSprintLatched = false;
  let avatarBusy = false;
  let deliberateFocusSubjectId: SubjectId | null = null;
  let hadFiniteDestination = false;

  // Odysseus v4/v5 travel & archway pad-locking state
  const v4Travel = createTravel();
  let v4Mode: 'drive' | 'goal' | 'wheel' | 'stop' = 'stop';
  let v4DriveRight = 0;
  let v4DriveForward = 0;
  let v4DriveSprint = false;
  let v4GoalTarget: { x: number; z: number; subjectId?: SubjectId } | null = null;
  let v4SelectedArchwayId: SubjectId | undefined = options.returningFromSubjectId ?? undefined;
  let v4WasOnPadId: SubjectId | null = null;
  let pendingGroundedWheelMeters = 0;
  let pendingGroundedWheelAtSec = 0;

  // 4-in-5 real-time 3D Odie swoop -> golden-turquoise vortex -> mid-stride Odysseus return state
  let live3DReturnActive = false;
  let live3DReturnElapsedSec = 0;
  let live3DReturnLastWallMs = 0;
  let live3DReturnWalkTriggered = false;
  let live3DReturnOnComplete: (() => void) | undefined;

  // Shared slow continuous center-aisle auto-walk after EITHER 1-in-5 MP4 or 4-in-5 live 3D return
  let returnAutoWalkActive = false;
  let returnAutoWalkElapsedSec = 0;

  const clearV4ManualInput = () => {
    v4Travel.reset();
    v4Mode = 'stop';
    v4DriveRight = 0;
    v4DriveForward = 0;
    v4DriveSprint = false;
    v4GoalTarget = null;
    pendingGroundedWheelMeters = 0;
  };
  const v4TouchRoute = createV4TouchRoute(navState, clearV4ManualInput, (u, opts) => {
    const suppressScrollSprint = Boolean(devGlbRuntime?.shouldSuppressScrollSprintBoost());
    applyGreatHallScrollThrust(navState, u, lastAimedRef, {
      isTouchWheel: opts?.isTouchWheel ?? true,
      isDesktopWheel: opts?.isDesktopWheel,
      sprintHeld: opts?.sprintHeld,
      disableScrollSprintBoost: suppressScrollSprint || undefined,
    });
  });

  const isOnGreatHallArchwayPad = (
    wx: number,
    wz: number,
    arch: GreatHallArchwaySpec
  ): boolean => {
    const onSide = arch.side === 'left' ? wx <= -4.45 : wx >= 4.45;
    return onSide && Math.abs(wz - arch.worldZ) <= 2.45;
  };

  let renderInFlight = false;
  let softwareLoopRunning = false;
  let renderQueued = false;

  const ensureCharacterRuntimeSync = (): GreatHallGlbCharacterRuntime | null => {
    if (disposed) return null;
    if (!devGlbRuntime) {
      devGlbRuntime = new GreatHallGlbCharacterRuntime(
        scene,
        isSoftwareVisuals,
        () => {
          if (stageLoopReady) requestRender();
        },
        {
          legacyRoots: legacyWizardRoots,
          birdRoot: odieRig.group,
          sharedSunLight: odysseusStaffSunLight,
          setBirdCut: (gone: number, clock: number) => {
            odieRig.dissolveBag.uDissolve01.value = gone;
            odieRig.dissolveBag.uDissolveTime.value = clock;
          },
        }
      );
    }
    return devGlbRuntime;
  };

  const tryMountBundledOrDevCharacter = (): boolean => {
    const rt = ensureCharacterRuntimeSync();
    if (!rt) return false;
    if (isDevSessionOverride()) {
      const sess = getDevGlbSessionState();
      if (sess.cachedAsset) {
        const mountedSync = rt.mountFromSessionTemplateIfAvailable();
        if (!mountedSync) {
          void rt.hydrateFromSession();
        }
        return mountedSync;
      }
    }
    return rt.mountFromBundledTemplateIfAvailable();
  };

  // Synchronously mount cached bundled v4 (or dev override) BEFORE compiler prewarm and frame 0
  if (!tryMountBundledOrDevCharacter()) {
    void ensureBundledOdysseusV4Loaded(bundledV4Url).catch(() => {
      // Handled via reactive bundled loader error state & UI retry cover
    });
  }

  const unsubscribeBundledV4 = subscribeBundledOdysseusV4(() => {
    if (disposed) return;
    if (isDevSessionOverride() && getDevGlbSessionState().cachedAsset !== null) {
      return;
    }
    const rt = ensureCharacterRuntimeSync();
    if (!rt || rt.isExplorerV4Active()) return;
    if (rt.mountFromBundledTemplateIfAvailable()) {
      if (!isSoftwareGl && !fireTv.isFireTv && !contextRecovery.isLost()) {
        rt.prewarmV4DissolveShader(renderer, camera);
      }
      const pendingGoalDist = Math.hypot(
        navState.targetWizardX - navState.wizardX,
        navState.targetWizardZ - navState.wizardZ
      );
      clearV4ManualInput();
      if (pendingGoalDist > 0.05 && !navState.crossingSubjectId) {
        v4GoalTarget = { x: navState.targetWizardX, z: navState.targetWizardZ };
        v4Mode = 'goal';
      }
      ensureMotionLoop();
      requestRender();
    }
  });

  if (!isSoftwareGl && !fireTv.isFireTv) {
    renderer.compile(scene, camera);
    const initialRt = devGlbRuntime as GreatHallGlbCharacterRuntime | null;
    if (initialRt?.isExplorerV4Active()) {
      initialRt.prewarmV4DissolveShader(renderer, camera);
    }
  }

  const handleVisibilityChange = () => {
    if (disposed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4DriveRight = 0;
      v4DriveForward = 0;
    } else if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  const handleResize = () => {
    if (disposed || contextRecovery.isLost()) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(320, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!isSoftwareGl) {
      renderer.setPixelRatio(
        computeFireTvRendererPixelRatio(w, h, window.devicePixelRatio || 1, fireTv)
      );
    }
    renderer.setSize(w, h, false);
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

  let fireTvIdleWakeUntilMs = 0;

  const isCoreHallLocomotionOrCameraActive = () =>
    live3DReturnActive ||
    returnAutoWalkActive ||
    v4TouchRoute.active ||
    (v4Mode === 'goal' && v4GoalTarget !== null) ||
    v4Mode === 'drive' ||
    v4Mode === 'wheel' ||
    navState.crossingSubjectId !== null ||
    navState.autoGlideSubjectId !== null ||
    canCursorSteerFurther() ||
    Math.abs(navState.walkSpeedMps) > 0.004 ||
    Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    ) > 0.006 ||
    Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.004 ||
    Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004;

  const isNavMotionActive = () =>
    Boolean(devGlbRuntime?.isContinuousAnimationActive()) ||
    isCoreHallLocomotionOrCameraActive();

  const isFireTvHallMotionActive = (nowMs: number) =>
    nowMs < fireTvIdleWakeUntilMs ||
    Boolean(devGlbRuntime?.isReviewActionActive()) ||
    isCoreHallLocomotionOrCameraActive();

  const resetCenterAisleEntranceState = () => {
    devGlbRuntime?.cancelReviewAction();
    v4TouchRoute.end(true);
    navState.autoGlideSubjectId = null;
    navState.crossingSubjectId = null;
    navState.crossingProgress01 = 0;
    navState.desktopWheelSteerSign = 0;
    navState.walkSpeedMps = 0;
    navState.sprintBlend01 = 0;
    navState.stridePhaseRad = TAKEOFF_FIRST_STEP_PHASE_FRAC * Math.PI;
    navState.lastFootstepIndex = 0;
    navState.nextFootstepSide = 'left';
    deliberateFocusSubjectId = null;
    v4SelectedArchwayId = undefined;
    lastAimedRef = null;
    hadFiniteDestination = false;
    v4Travel.reset();
    v4Mode = 'stop';
    v4DriveRight = 0;
    v4DriveForward = 0;
    v4GoalTarget = null;
    pendingGroundedWheelMeters = 0;
    returnAutoWalkActive = false;
    returnAutoWalkElapsedSec = 0;
    navState.wizardX = 0;
    navState.wizardZ = HALL_START_Z;
    navState.targetWizardX = 0;
    navState.targetWizardZ = HALL_START_Z;
    navState.parallaxX = 0;
    navState.parallaxY = 0;
    navState.cursorSteerX = null;
    navState.cursorSteerY = null;
    navState.pitchDrivenByCursor = false;
    navState.targetGazePitch = 0.025;
    navState.gazePitch = 0.025;
    navState.targetGazeYaw = 0;
    navState.gazeYaw = 0;
    navState.wizardBodyYaw = 0;
    devGlbRuntime?.markPositionReset();
  };

  const cancelReturnAutoWalk = () => {
    if (!returnAutoWalkActive) return;
    returnAutoWalkActive = false;
    returnAutoWalkElapsedSec = 0;
    if (
      v4Mode === 'goal' &&
      v4GoalTarget &&
      !v4GoalTarget.subjectId &&
      v4GoalTarget.z <= HALL_MIN_Z + 0.05
    ) {
      v4GoalTarget = null;
      v4Mode = 'stop';
      v4Travel.reset();
    }
    navState.targetWizardX = navState.wizardX;
    navState.targetWizardZ = navState.wizardZ;
  };

  const engageReturnMomentumWalk = (_distanceM?: number) => {
    if (disposed || navState.crossingSubjectId) return;
    devGlbRuntime?.cancelReviewAction();
    v4TouchRoute.end(true);
    navState.autoGlideSubjectId = null;
    navState.desktopWheelSteerSign = 0;
    deliberateFocusSubjectId = null;
    pendingGroundedWheelMeters = 0;
    returnAutoWalkActive = true;
    returnAutoWalkElapsedSec = 0;
    const goalX = 0;
    const goalZ = HALL_MIN_Z;
    navState.targetWizardX = goalX;
    navState.targetWizardZ = goalZ;
    navState.targetGazeYaw = 0;
    hadFiniteDestination = true;
    if (devGlbRuntime?.isExplorerV4Active()) {
      v4GoalTarget = { x: goalX, z: goalZ };
      v4Mode = 'goal';
    }
    if (stageLoopReady) {
      ensureMotionLoop();
      requestRender();
    }
  };

  const finishLive3DReturnIfActive = (fireCallbacks: boolean) => {
    if (!live3DReturnActive) return;
    live3DReturnActive = false;
    odieRig.group.visible = false;
    updateVolumetricVortex3DVfx(vortexVfx, {
      active: false,
      progress01: 0,
      intensity01: 0,
      timeSec: navState.timeSec,
    });
    const cb = live3DReturnOnComplete;
    live3DReturnOnComplete = undefined;
    if (fireCallbacks) {
      cb?.();
      options.onLive3DReturnComplete?.();
    }
  };

  const startLive3DHallReturn = (onComplete?: () => void) => {
    if (disposed) return;
    finishLive3DReturnIfActive(false);
    resetCenterAisleEntranceState();
    if (options.reducedMotion) {
      engageReturnMomentumWalk();
      onComplete?.();
      options.onLive3DReturnComplete?.();
      return;
    }
    const nowWallMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    live3DReturnActive = true;
    live3DReturnElapsedSec = 0;
    live3DReturnLastWallMs = nowWallMs;
    live3DReturnWalkTriggered = false;
    live3DReturnOnComplete = onComplete;
    if (stageLoopReady) {
      lastTickMs = nowWallMs;
      stepAndDraw();
      ensureMotionLoop();
      requestRender();
    }
  };

  const afterDraw = (cb: () => void) => {
    if (disposed || contextRecovery.isLost()) return;
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
      isSoftwareTimer = true;
      frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let pollCount = 0;
    const poll = () => {
      if (disposed || contextRecovery.isLost()) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      pollCount++;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        isSoftwareTimer = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        isSoftwareTimer = true;
        frameId = window.setTimeout(cb, 85);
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
    if (disposed || contextRecovery.isLost()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const isTabHidden =
      typeof document !== 'undefined' && document.visibilityState === 'hidden';
    const isExplorerV4 = Boolean(devGlbRuntime?.isExplorerV4Active());
    const isExplorerV3 = Boolean(devGlbRuntime?.isExplorerV3Active());
    const useV4TouchMove =
      isExplorerV4 &&
      v4TouchRoute.active &&
      !navState.autoGlideSubjectId &&
      !navState.crossingSubjectId;
    const maxStepDt = isSoftwareGl
      ? 2.4
      : (isExplorerV4 && !useV4TouchMove) || isExplorerV3
        ? 0.1
        : 0.45;
    const rawElapsedSec = isTabHidden ? 0 : (nowMs - lastTickMs) / 1000;
    const simDtSec = rawElapsedSec > 1e-6 ? Math.min(maxStepDt, rawElapsedSec) : 0;
    const totalDt = simDtSec > 0 ? simDtSec : 0.004;
    const nowSec = nowMs / 1000;
    lastTickMs = nowMs;

    let live3DReturnT01 = 0;
    if (live3DReturnActive) {
      const rawWallDtSec = isTabHidden
        ? 0
        : Math.max(0, Math.min(0.65, (nowMs - live3DReturnLastWallMs) / 1000));
      live3DReturnLastWallMs = nowMs;
      live3DReturnElapsedSec += rawWallDtSec;
      live3DReturnT01 = clampHall(
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC,
        0,
        1
      );
      if (live3DReturnT01 >= 0.84 && !live3DReturnWalkTriggered) {
        live3DReturnWalkTriggered = true;
        engageReturnMomentumWalk();
      }
    }

    if (returnAutoWalkActive && !isExplorerV4) {
      const slowPace = sampleReturnAutoWalkPaceMps(returnAutoWalkElapsedSec);
      returnAutoWalkElapsedSec += totalDt;
      if (navState.wizardZ <= HALL_MIN_Z + 0.08) {
        cancelReturnAutoWalk();
      } else {
        navState.targetWizardX = 0;
        navState.targetWizardZ = clampHall(
          navState.wizardZ - Math.max(0.55, slowPace * 0.55),
          HALL_MIN_Z,
          HALL_MAX_Z
        );
      }
    }

    const vw = Math.max(320, container.clientWidth || window.innerWidth);
    const vh = Math.max(320, container.clientHeight || window.innerHeight);
    const isPortraitMobile = vw < 680 && vh > vw;
    const reduced = Boolean(options.reducedMotion);

    const measuredPaceCapWorldMps = devGlbRuntime
      ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
      : undefined;

    const explorerMotion: ExplorerMotionAdapter | undefined =
      isExplorerV3 && !navState.sprintHeld && devGlbRuntime
        ? {
            computeStep: (subDt, intent01, remainingWorldM) =>
              devGlbRuntime!.computeExplorerStepSpeed(subDt, intent01, remainingWorldM),
            onPostCollision: (realizedWorldDist, subDt) =>
              devGlbRuntime!.syncExplorerRealizedSpeed(realizedWorldDist, subDt),
          }
        : undefined;

    let v4ArrivedThisTick = false;
    let v4RequestedMoveThisTick = false;
    const v4MeasuredPace = isExplorerV4 && Boolean(devGlbRuntime?.getSnapshot().measuredPaceEnabled);
    const v4UnitsPerModelM = isExplorerV4 && devGlbRuntime
      ? devGlbRuntime.getEffectiveUnitsPerModelMeter()
      : 1.0;

    const v4TravelMotion: V4GreatHallTravelAdapter | undefined =
      isExplorerV4 && !useV4TouchMove && devGlbRuntime
        ? {
            stepGoal: (dtStep, wx, wz, goalX, goalZ) => {
              const dx = goalX - wx;
              const dz = goalZ - wz;
              const distWorld = Math.hypot(dx, dz);
              if (distWorld <= 1e-4) {
                v4Travel.reset();
                return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
              }
              const step = v4Travel.step({
                dt: dtStep,
                now: nowSec,
                mode: 'goal',
                x: dx,
                z: dz,
                remaining: distWorld / v4UnitsPerModelM,
                measured: v4MeasuredPace,
              });
              const moveWorldX = step.x * v4UnitsPerModelM;
              const moveWorldZ = step.z * v4UnitsPerModelM;
              const reqDist = step.meters * v4UnitsPerModelM;
              if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
              return {
                nextX: wx + moveWorldX,
                nextZ: wz + moveWorldZ,
                requestedWorldDist: reqDist,
              };
            },
            stepFree: (dtStep, wx, wz, gazeYaw, yawDeltaRad) => {
              const fwdX = -Math.sin(gazeYaw);
              const fwdZ = -Math.cos(gazeYaw);
              const rightX = Math.cos(gazeYaw);
              const rightZ = -Math.sin(gazeYaw);

              if (v4Mode === 'drive') {
                const dirX = fwdX * v4DriveForward + rightX * v4DriveRight;
                const dirZ = fwdZ * v4DriveForward + rightZ * v4DriveRight;
                const amount = Math.min(1, Math.hypot(v4DriveRight, v4DriveForward));
                const driveWorldMps = v4DriveSprint ? 6.8 : 4.3;
                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'drive',
                  x: dirX,
                  z: dirZ,
                  amount,
                  measured: v4MeasuredPace,
                  maxPace: v4MeasuredPace
                    ? undefined
                    : driveWorldMps / Math.max(0.5, v4UnitsPerModelM),
                });
                const reqDist = step.meters * v4UnitsPerModelM;
                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                return {
                  nextX: wx + step.x * v4UnitsPerModelM,
                  nextZ: wz + step.z * v4UnitsPerModelM,
                  requestedWorldDist: reqDist,
                };
              }

              if (v4Mode === 'goal' && v4GoalTarget) {
                const dx = v4GoalTarget.x - wx;
                const dz = v4GoalTarget.z - wz;
                const distWorld = Math.hypot(dx, dz);
                if (distWorld <= 0.04) {
                  v4Travel.reset();
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                  v4ArrivedThisTick = true;
                  return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
                }
                const autoPace = returnAutoWalkActive
                  ? sampleReturnAutoWalkPaceMps(returnAutoWalkElapsedSec)
                  : undefined;
                if (returnAutoWalkActive) {
                  returnAutoWalkElapsedSec += dtStep;
                }
                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'goal',
                  x: dx,
                  z: dz,
                  remaining: distWorld / v4UnitsPerModelM,
                  measured: returnAutoWalkActive ? false : v4MeasuredPace,
                  maxPace:
                    autoPace !== undefined
                      ? autoPace
                      : v4MeasuredPace
                        ? undefined
                        : 4.1 / Math.max(0.5, v4UnitsPerModelM),
                });
                const reqDist = step.meters * v4UnitsPerModelM;
                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                if (reqDist >= distWorld - 0.02) {
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                  v4ArrivedThisTick = true;
                }
                return {
                  nextX: wx + step.x * v4UnitsPerModelM,
                  nextZ: wz + step.z * v4UnitsPerModelM,
                  requestedWorldDist: reqDist,
                };
              }

              if (v4Mode === 'wheel') {
                const yawRate = dtStep > 1e-5 ? Math.abs(yawDeltaRad) / dtStep : 0;
                const turning = yawRate > 0.35;

                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'wheel',
                  x: fwdX,
                  z: fwdZ,
                  turning,
                  measured: v4MeasuredPace,
                });
                const nextX = wx + step.x * v4UnitsPerModelM;
                const nextZ = wz + step.z * v4UnitsPerModelM;
                const reqDist = step.meters * v4UnitsPerModelM;

                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                return { nextX, nextZ, requestedWorldDist: reqDist };
              }

              v4Travel.step({
                dt: dtStep,
                now: nowSec,
                mode: 'stop',
                x: 0,
                z: 0,
              });
              return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
            },
            onPostCollision: (requestedWorldDist, realizedWorldDist) => {
              if (requestedWorldDist > 1e-4 && realizedWorldDist < requestedWorldDist * 0.25) {
                v4Travel.reset();
                if (v4Mode === 'goal') {
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                }
              }
            },
          }
        : undefined;

    const preRemDist = Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    );
    const stickMovingBefore =
      Boolean(navState.explorerStickActive) && (navState.explorerStickAgeSec ?? 0) < 0.12;
    if (!isExplorerV4) {
      if (!stickMovingBefore && preRemDist > 0.025 && navState.crossingSubjectId === null) {
        hadFiniteDestination = true;
      }
      if (stickMovingBefore) {
        hadFiniteDestination = false;
        deliberateFocusSubjectId = null;
      }
    }

    const staffGroundedLocked = Boolean(devGlbRuntime?.isStaffGroundedLocked());
    if (!staffGroundedLocked && Math.abs(pendingGroundedWheelMeters) > 1e-6) {
      v4Mode = 'wheel';
      v4Travel.wheel(pendingGroundedWheelMeters, Math.max(pendingGroundedWheelAtSec, nowSec));
      pendingGroundedWheelMeters = 0;
    }

    let frameMovedDist = 0;
    let res: ReturnType<typeof stepGreatHallState>;
    if (staffGroundedLocked) {
      // Never translate the actor while the staff is lying on the ground during JumpingJacks
      // (including the brief 0.065s rapid floor-staff dissolve-out after player input interrupts).
      res = stepGreatHallState(navState, 0, {
        isPortraitMobile,
        reducedMotion: reduced,
      });
    } else if (isExplorerV4 && !useV4TouchMove) {
      if (simDtSec <= 0) {
        res = stepGreatHallState(navState, 0, {
          isPortraitMobile,
          reducedMotion: reduced,
          v4TravelMotion,
        });
      } else {
        let remDt = simDtSec;
        const firstDt = Math.min(0.045, remDt);
        const subPrevX0 = navState.wizardX;
        const subPrevZ0 = navState.wizardZ;
        res = stepGreatHallState(navState, firstDt, {
          isPortraitMobile,
          reducedMotion: reduced,
          v4TravelMotion,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
        if (navState.crossingSubjectId) {
          v4TouchRoute.end(false);
          clearV4ManualInput();
        }
        remDt -= firstDt;
        let accFootstep = res.footstepSide;
        let accCompletedEntry = res.completedEntrySubjectId;
        while (remDt > 1e-4) {
          const subDt = Math.min(0.045, remDt);
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          res = stepGreatHallState(navState, subDt, {
            isPortraitMobile,
            reducedMotion: reduced,
            v4TravelMotion,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
          if (navState.crossingSubjectId) {
            v4TouchRoute.end(false);
            clearV4ManualInput();
          }
          if (res.footstepSide) accFootstep = res.footstepSide;
          if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
          remDt -= subDt;
        }
        res.footstepSide = accFootstep;
        res.completedEntrySubjectId = accCompletedEntry;
      }
    } else if (useV4TouchMove) {
      // Exact original target-based movement, collision, and sill walk-through for mobile thumb wheel.
      if (simDtSec <= 0) {
        res = stepGreatHallState(navState, 0, {
          isPortraitMobile,
          reducedMotion: reduced,
        });
      } else {
        let remDt = simDtSec;
        const firstDt = Math.min(0.045, remDt);
        const subPrevX0 = navState.wizardX;
        const subPrevZ0 = navState.wizardZ;
        res = stepGreatHallState(navState, firstDt, {
          isPortraitMobile,
          reducedMotion: reduced,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
        if (navState.crossingSubjectId) {
          v4TouchRoute.end(false);
          clearV4ManualInput();
        }
        remDt -= firstDt;

        let accFootstep = res.footstepSide;
        let accCompletedEntry = res.completedEntrySubjectId;

        while (remDt > 1e-4) {
          const subDt = Math.min(0.045, remDt);
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          res = stepGreatHallState(navState, subDt, {
            isPortraitMobile,
            reducedMotion: reduced,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
          if (navState.crossingSubjectId) {
            v4TouchRoute.end(false);
            clearV4ManualInput();
          }
          if (res.footstepSide) accFootstep = res.footstepSide;
          if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
          remDt -= subDt;
        }
        res.footstepSide = accFootstep;
        res.completedEntrySubjectId = accCompletedEntry;
      }

      if (!navState.crossingSubjectId) {
        if (v4TouchRoute.active && preRemDist > 0.025 && frameMovedDist < 1e-4 && simDtSec > 0.004) {
          v4TouchRoute.end(true);
        }
        const touchWasActive = v4TouchRoute.active;
        v4TouchRoute.afterNavigation();
        if (touchWasActive && !v4TouchRoute.active) {
          v4ArrivedThisTick = true;
        }
      }
    } else {
      let remDt = totalDt;
      const firstDt = Math.min(0.045, remDt);
      const subPrevX0 = navState.wizardX;
      const subPrevZ0 = navState.wizardZ;
      res = stepGreatHallState(navState, firstDt, {
        isPortraitMobile,
        reducedMotion: reduced,
        measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
        explorerMotion,
      });
      frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
      remDt -= firstDt;

      let accFootstep = res.footstepSide;
      let accCompletedEntry = res.completedEntrySubjectId;

      while (remDt > 1e-4) {
        const subDt = Math.min(0.045, remDt);
        const subPrevX = navState.wizardX;
        const subPrevZ = navState.wizardZ;
        res = stepGreatHallState(navState, subDt, {
          isPortraitMobile,
          reducedMotion: reduced,
          measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
          explorerMotion,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
        if (res.footstepSide) accFootstep = res.footstepSide;
        if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
        remDt -= subDt;
      }
      res.footstepSide = accFootstep;
      res.completedEntrySubjectId = accCompletedEntry;
    }

    // In v4 mode, resolve the SINGLE source-of-truth archway selection via `archwayChoice`
    // AFTER collision so standing on the Biology (or any) pad locks it over incidental look changes
    // and clears cleanly on leaving the pad.
    if (isExplorerV4 && !navState.crossingSubjectId) {
      const usablePads = GREAT_HALL_ARCHWAYS.map((arch) => ({
        id: arch.subjectId,
        insidePad: isOnGreatHallArchwayPad(navState.wizardX, navState.wizardZ, arch),
        distance: Math.hypot(arch.worldX - navState.wizardX, arch.worldZ - navState.wizardZ),
      }));
      const currentPad = usablePads.find((p) => p.insidePad)?.id as SubjectId | undefined;
      if (v4WasOnPadId && !currentPad) {
        // Left the pad: clear pad preference cleanly
        if (v4SelectedArchwayId === v4WasOnPadId) {
          v4SelectedArchwayId = undefined;
        }
      }
      v4WasOnPadId = currentPad ?? null;

      const lookedAtId = res.aimed?.archway.subjectId;
      const chosenId = archwayChoice(v4SelectedArchwayId, lookedAtId, usablePads) as
        | SubjectId
        | undefined;
      v4SelectedArchwayId = chosenId;

      if (chosenId) {
        if (res.aimed?.archway.subjectId === chosenId) {
          if (currentPad === chosenId) {
            res.aimed = {
              ...res.aimed,
              focusStrength01: Math.max(res.aimed.focusStrength01, 0.92),
              readyForScrollEntry: true,
            };
          }
        } else {
          const arch = getArchwayBySubjectId(chosenId);
          const dx = arch.worldX - navState.wizardX;
          const dz = arch.worldZ - navState.wizardZ;
          const dist = Math.hypot(dx, dz);
          res.aimed = {
            archway: arch,
            angleRad: 0,
            distanceM: dist,
            focusStrength01: 0.95,
            readyForScrollEntry: currentPad === chosenId,
          };
        }
      } else {
        res.aimed = null;
      }
    }

    lastAimedRef = res.aimed;

    const postRemDist = Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    );
    const stickMovingAfter =
      Boolean(navState.explorerStickActive) && (navState.explorerStickAgeSec ?? 0) < 0.12;
    const arrivedThisTick = isExplorerV4
      ? v4ArrivedThisTick
      : hadFiniteDestination &&
        !stickMovingAfter &&
        navState.crossingSubjectId === null &&
        navState.autoGlideSubjectId === null &&
        postRemDist <= 0.025;
    if (arrivedThisTick && !isExplorerV4) {
      hadFiniteDestination = false;
    }

    let returnPortalVeilAlpha01 = 0;
    let live3DWizardSpread01 = 0;
    let live3DOdie01 = 0;
    let live3DBusyLock = false;
    let activeCameraPose = res.camera;
    let live3DCompletedThisTick = false;

    if (live3DReturnActive) {
      const t01 = live3DReturnT01;
      const sample = sampleLive3DGreatHallReturnTimeline(t01, res.camera, HALL_START_Z);
      returnPortalVeilAlpha01 = sample.portalVeilAlpha;
      live3DWizardSpread01 = sample.wizardSpread01;
      live3DOdie01 = sample.odie01;
      live3DBusyLock = t01 < 0.84;

      if (t01 < 0.96) {
        activeCameraPose = sample.camera;
      }

      vortexVfx.group.position.set(0, 0, HALL_START_Z);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: true,
      });

      if (sample.odie01 > 0.001) {
        odieRig.group.visible = true;
        odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
        updateOdie3DRig(odieRig, {
          flapPhaseRad: sample.odieFlapPhaseRad,
          flapAmplitude01: sample.odieFlapAmp01,
          bankRollRad: sample.odieBankRollRad,
          pitchRad: sample.odiePitchRad,
          yawRad: sample.odieYawRad,
          dissolve01: 1 - sample.odie01,
          timeSec: navState.timeSec,
        });
      } else {
        odieRig.group.visible = false;
      }

      if (t01 >= 1) {
        live3DCompletedThisTick = true;
      }
    }

    camera.position.set(activeCameraPose.camX, activeCameraPose.camY, activeCameraPose.camZ);
    camera.lookAt(activeCameraPose.lookX, activeCameraPose.lookY, activeCameraPose.lookZ);
    if (Math.abs(camera.fov - activeCameraPose.fovDeg) > 0.05) {
      camera.fov = activeCameraPose.fovDeg;
      camera.updateProjectionMatrix();
    }

    // Character runtime: advances single AnimationMixer strictly once per simulation tick
    // and prevents ANY legacy procedural wizard draw in normal play (even while loading/retrying).
    const allowDevOverride = isDevSessionOverride();
    let devGlbSnapshot: HallGlbRuntimeSnapshot | null = null;
    if (devGlbRuntime) {
      const movingNow =
        frameMovedDist > 1e-4 ||
        postRemDist > 0.15 ||
        stickMovingAfter ||
        v4RequestedMoveThisTick;
      // Only intentional Shift / gamepad sprint triggers running fallback for pre-v4 dev models (never v4!)
      const intentionalSprintActive = !isExplorerV4 && navState.sprintHeld && movingNow;
      if (intentionalSprintActive) {
        intentionalSprintLatched = true;
      } else if (res.sprintBlend01 <= 0.15) {
        intentionalSprintLatched = false;
      }
      const intentionalSprintBlend01 = isExplorerV4
        ? 0
        : isExplorerV3
          ? intentionalSprintLatched
            ? res.sprintBlend01
            : 0
          : intentionalSprintLatched || navState.autoGlideSubjectId !== null
            ? res.sprintBlend01
            : 0;

      let focus: Focus | undefined;
      if ((isExplorerV4 || isExplorerV3) && !live3DReturnActive) {
        const focusSubjectId =
          navState.autoGlideSubjectId ??
          deliberateFocusSubjectId ??
          (res.aimed && res.aimed.focusStrength01 >= 0.45 && res.aimed.distanceM <= 18
            ? res.aimed.archway.subjectId
            : null);
        if (focusSubjectId) {
          const arch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === focusSubjectId);
          if (arch) {
            const unitsPerModelM = devGlbRuntime.getEffectiveUnitsPerModelMeter();
            focus = computeBodyLocalFocus({
              wizardX: navState.wizardX,
              wizardZ: navState.wizardZ,
              wizardBodyYaw: navState.wizardBodyYaw,
              unitsPerModelMeter: unitsPerModelM,
              targetId: `archway:${arch.subjectId}`,
              targetX: arch.worldX,
              targetY: 2.35,
              targetZ: arch.worldZ,
            });
          }
        }
      }

      const steering = isExplorerV4
        ? v4Mode === 'drive' ||
          v4Mode === 'goal' ||
          v4RequestedMoveThisTick ||
          (v4TouchRoute.active && postRemDist > 0.002) ||
          frameMovedDist > 1e-4 ||
          navState.autoGlideSubjectId !== null ||
          navState.crossingSubjectId !== null ||
          (navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.105) ||
          Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.012
        : stickMovingAfter ||
          navState.autoGlideSubjectId !== null ||
          navState.crossingSubjectId !== null ||
          postRemDist > 0.015 ||
          (navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.105) ||
          Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.012;

      const clearance =
        isExplorerV4 || isExplorerV3
          ? computeGreatHallClearance(
              navState.wizardX,
              navState.wizardZ,
              devGlbRuntime.getEffectiveUnitsPerModelMeter()
            )
          : { hatClear: false, wideClear: false };

      const glbTick = devGlbRuntime.stepSimulationTick({
        simDtSec,
        horizontalWorldDistance: simDtSec > 0 ? frameMovedDist : 0,
        wizardX: navState.wizardX,
        wizardZ: navState.wizardZ,
        wizardBodyYaw: navState.wizardBodyYaw,
        intentionalSprintActive,
        intentionalSprintBlend01,
        autoGlideActive: !isExplorerV4 && navState.autoGlideSubjectId !== null,
        portalCrossingActive: !isExplorerV4 && navState.crossingSubjectId !== null,
        unsupportedGestureActive: false,
        steering,
        busy: live3DBusyLock || avatarBusy || navState.crossingSubjectId !== null,
        focus,
        arrived: arrivedThisTick,
        hatClear: clearance.hatClear,
        wideClear: clearance.wideClear,
        reducedMotion: reduced,
        staffRaise01: 0,
        transfigureSpread01: live3DWizardSpread01,
        odie01: live3DOdie01,
        effectClockSec: navState.timeSec,
        onStage: true,
      });
      devGlbSnapshot = glbTick.snapshot;
    }

    if (live3DCompletedThisTick) {
      finishLive3DReturnIfActive(true);
      returnPortalVeilAlpha01 = 0;
    }

    odysseusBackRimLight.position.set(navState.wizardX + 1.5, 2.55, navState.wizardZ + 2.1);
    odysseusTealFillLight.position.set(navState.wizardX - 1.5, 1.85, navState.wizardZ + 2.0);

    // Track `sunKeyLight` + grounded diagonal floor shadow & wet-stone staff golden glint with Odysseus
    sunKeyLight.position.set(navState.wizardX + 9.5, 14.2, navState.wizardZ - 11.5);
    sunKeyLight.target.position.set(navState.wizardX - 2.2, 0, navState.wizardZ + 3.2);
    sunKeyLight.target.updateMatrixWorld();

    const avatarReadyForFloor =
      (isExplorerV4 || (allowDevOverride && devGlbSnapshot?.status === 'loaded')) &&
      live3DWizardSpread01 <= 0.45;
    odysseusContactShadowMesh.visible = avatarReadyForFloor;
    odysseusContactShadowMesh.position.set(navState.wizardX, 0.017, navState.wizardZ);
    const staffRightX = navState.wizardX + Math.cos(navState.wizardBodyYaw) * 0.48;
    const staffRightZ = navState.wizardZ - Math.sin(navState.wizardBodyYaw) * 0.48;
    odysseusStaffGlintMesh.visible =
      avatarReadyForFloor && !devGlbRuntime?.isStaffGroundedLocked();
    odysseusStaffGlintMesh.position.set(staffRightX, 0.020, staffRightZ + 0.55);

    const baseBayZ = Math.round(navState.wizardZ / 10.8) * 10.8;
    bayLights[0].position.z = clampHall(baseBayZ - 3, -45, -7);
    bayLights[1].position.z = clampHall(baseBayZ - 14, -47, -17);
    bayLights[2].position.z = clampHall(baseBayZ - 25, -49, -28);

    if (!reduced && !fireTv.isFireTv) {
      updateFloatingCandles(navState.timeSec, false, navState.gazeYaw);
    }

    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const isAimed = res.aimed?.archway.subjectId === spec.subjectId;
      const focus = isAimed ? res.aimed!.focusStrength01 : 0;

      const rimMat = goldenRimMats.get(spec.subjectId);
      if (rimMat) {
        rimMat.emissiveIntensity = 1.22 + focus * 0.68;
      }
      const iconMat = neonIconMats.get(spec.subjectId);
      if (iconMat) {
        iconMat.opacity = 0.94 + focus * 0.06;
      }
      const iconMesh = neonIconMeshes.get(spec.subjectId);
      if (iconMesh) {
        const sideSign = spec.side === 'left' ? -1 : 1;
        const baseBayRotY = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const dzToCam = camera.position.z - spec.worldZ;
        const cantTowardNave = clampHall((dzToCam / 26) * 0.62, -0.64, 0.64);
        const s = 1 + focus * 0.14;
        const bob = reduced ? 0 : Math.sin(navState.timeSec * 1.9 + i * 0.9) * 0.05;
        iconMesh.position.y = 4.74 + bob;
        iconMesh.rotation.y = baseBayRotY + sideSign * cantTowardNave;
        iconMesh.scale.set(s, s, 1);
      }
      const sm = thresholdSpillMats.get(spec.subjectId);
      if (sm) {
        sm.opacity = 0.30 + focus * 0.22;
      }
    }

    camera.updateMatrixWorld();
    if (devGlbRuntime) {
      devGlbRuntime.assertNoLegacyWizardDraw(legacyWizardRoots);
    }
    renderer.render(scene, camera);

    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const slot = portalsBuffer[i];
      const sideSign = spec.side === 'left' ? -1 : 1;
      _projVec.set(spec.worldX - sideSign * 0.08, 3.35, spec.worldZ);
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
        dist <= 56 &&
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

    const avatarReady =
      isExplorerV4 || (allowDevOverride && devGlbSnapshot?.status === 'loaded');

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
      avatarReady,
      isV4Active: isExplorerV4,
      returnPortalVeilAlpha01,
      live3DReturnActive,
      returnAutoWalkActive,
      devGlb: import.meta.env.DEV ? devGlbSnapshot : null,
    });
  };

  function cancelScheduledLoop() {
    if (isSoftwareTimer) {
      window.clearTimeout(frameId);
    } else {
      window.cancelAnimationFrame(frameId);
    }
    frameId = 0;
    softwareLoopRunning = false;
    renderQueued = false;
  }

  function wakeFireTvLoop() {
    if (!fireTv.isFireTv || !stageLoopReady || disposed || contextRecovery.isLost()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    fireTvIdleWakeUntilMs = nowMs + 900;
    if (isSoftwareTimer && frameId !== 0 && !renderInFlight) {
      window.clearTimeout(frameId);
      isSoftwareTimer = false;
      lastTickMs = Math.max(lastTickMs, nowMs - 32);
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (disposed || contextRecovery.isLost()) return;
    renderQueued = false;
    renderInFlight = true;
    stepAndDraw();
    renderInFlight = false;
    if (disposed || contextRecovery.isLost()) return;
    if (isSoftwareGl) {
      if (isNavMotionActive() || renderQueued) {
        softwareLoopRunning = true;
        afterDraw(tick);
      } else {
        softwareLoopRunning = false;
      }
    } else if (fireTv.isFireTv) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (isFireTvHallMotionActive(nowMs) || renderQueued) {
        isSoftwareTimer = false;
        frameId = window.requestAnimationFrame(tick);
      } else {
        isSoftwareTimer = true;
        frameId = window.setTimeout(tick, 80);
      }
    } else {
      isSoftwareTimer = false;
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function ensureMotionLoop() {
    if (fireTv.isFireTv) {
      wakeFireTvLoop();
    }
    if (
      !stageLoopReady ||
      disposed ||
      contextRecovery.isLost() ||
      !isSoftwareGl ||
      softwareLoopRunning ||
      renderInFlight
    ) {
      return;
    }
    softwareLoopRunning = true;
    lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    isSoftwareTimer = false;
    frameId = window.requestAnimationFrame(tick);
  }

  function requestRender() {
    if (fireTv.isFireTv) {
      wakeFireTvLoop();
    }
    if (!stageLoopReady || disposed || contextRecovery.isLost() || !isSoftwareGl) return;
    renderQueued = true;
    if (!softwareLoopRunning && !renderInFlight) {
      ensureMotionLoop();
    }
  }

  const contextRecovery = attachWebglContextRecovery({
    canvas: renderer.domElement,
    isDisposed: () => disposed,
    onLost: () => {
      cancelScheduledLoop();
      v4TouchRoute.end(true);
      clearV4ManualInput();
      options.onContextLossChange?.(true);
    },
    onRestored: () => {
      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight);
      renderer.setPixelRatio(
        isSoftwareGl
          ? 1
          : computeFireTvRendererPixelRatio(w, h, window.devicePixelRatio || 1, fireTv)
      );
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rebuildEnvironment();
      markSceneGpuResourcesNeedsUpdate(scene);
      if (fireTv.enableRealtimeShadows) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (!isSoftwareGl) {
        try {
          renderer.compile(scene, camera);
        } catch {
          // Ignore driver-specific compile glitches during recovery
        }
      }
      lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      options.onContextLossChange?.(false);
      stepAndDraw();
      if (isSoftwareGl) {
        if (isNavMotionActive()) {
          ensureMotionLoop();
        }
      } else {
        isSoftwareTimer = false;
        frameId = window.requestAnimationFrame(tick);
      }
    },
  });

  if (options.initialOdieReturnMode === 'live-3d-vortex') {
    startLive3DHallReturn();
  }

  if (fireTv.isFireTv) {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial) {
          std.metalness = Math.min(std.metalness, 0.24);
        }
      }
    });
  }

  stageLoopReady = true;
  stepAndDraw();
  if (isSoftwareGl) {
    if (isNavMotionActive()) {
      ensureMotionLoop();
    }
  } else {
    frameId = window.requestAnimationFrame(tick);
  }

  const triggerReviewAction = (action: ReviewAction, onComplete?: () => void): boolean => {
    if (disposed || !devGlbRuntime?.isExplorerV5Active()) return false;
    if (navState.crossingSubjectId || navState.autoGlideSubjectId) return false;
    const ok = devGlbRuntime.triggerReviewAction(action, onComplete);
    if (ok) {
      ensureMotionLoop();
      requestRender();
    }
    return ok;
  };

  const cancelReviewAction = (): void => {
    if (devGlbRuntime?.isReviewActionActive()) {
      devGlbRuntime.cancelReviewAction();
      ensureMotionLoop();
      requestRender();
    }
  };

  const reviewWindowHook: OdysseyReviewWindowHook = {
    stage: 'great-hall',
    trigger: triggerReviewAction,
    jumpingJacks: (onComplete) => triggerReviewAction('JumpingJacks', onComplete),
    staffMartialArts: (onComplete) => triggerReviewAction('StaffMartialArts', onComplete),
    cancel: cancelReviewAction,
    getSnapshot: () => devGlbRuntime?.getSnapshot() ?? null,
    getReleaseReport: () => getBundledOdysseusReleaseReport(),
  };
  if (typeof window !== 'undefined') {
    (window as Window & { __odysseyReview?: OdysseyReviewWindowHook }).__odysseyReview =
      reviewWindowHook;
  }

  return {
    applyScrollThrust(
      thrustUnits: number,
      thrustOpts?: {
        sprintHeld?: boolean;
        isContinuousKey?: boolean;
        isTouchWheel?: boolean;
        isDesktopWheel?: boolean;
      }
    ) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.abs(thrustUnits) > 1e-4) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.abs(thrustUnits) > 1e-4) {
        cancelReturnAutoWalk();
        devGlbRuntime?.cancelReviewAction();
      }
      if (thrustUnits < 0) {
        deliberateFocusSubjectId = null;
      }
      if (
        devGlbRuntime?.isExplorerV4Active() &&
        (thrustOpts?.isTouchWheel || thrustOpts?.isDesktopWheel)
      ) {
        if (navState.crossingSubjectId) return;
        v4TouchRoute.push(thrustUnits, {
          isTouchWheel: Boolean(thrustOpts?.isTouchWheel),
          isDesktopWheel: Boolean(thrustOpts?.isDesktopWheel),
          sprintHeld: thrustOpts?.sprintHeld,
        });
        ensureMotionLoop();
        return;
      }
      const suppressScrollSprint = Boolean(devGlbRuntime?.shouldSuppressScrollSprintBoost());
      applyGreatHallScrollThrust(
        navState,
        thrustUnits,
        lastAimedRef,
        suppressScrollSprint ? { ...thrustOpts, disableScrollSprintBoost: true } : thrustOpts
      );
      ensureMotionLoop();
    },
    applyStickMove(
      moveRight: number,
      moveForward: number,
      dtSec: number,
      sprintHeld = false
    ) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.hypot(moveRight, moveForward) > 0.02) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.hypot(moveRight, moveForward) > 0.02) {
        cancelReturnAutoWalk();
        devGlbRuntime?.cancelReviewAction();
      }
      const measuredMaxMps = devGlbRuntime
        ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
        : undefined;
      applyGreatHallStickMove(
        navState,
        moveRight,
        moveForward,
        dtSec,
        lastAimedRef,
        sprintHeld,
        measuredMaxMps
      );
      ensureMotionLoop();
    },
    applyLookDelta(dYawRad: number, dPitchRad: number) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (Math.hypot(dYawRad, dPitchRad) > 0.008) {
        cancelReturnAutoWalk();
      }
      if (Math.hypot(dYawRad, dPitchRad) > 0.015) {
        devGlbRuntime?.cancelReviewAction();
      }
      if (Math.abs(dYawRad) > 0.01) {
        deliberateFocusSubjectId = null;
      }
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
      cancelReturnAutoWalk();
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(false);
      deliberateFocusSubjectId = subjectId;
      v4SelectedArchwayId = subjectId;
      v4GoalTarget = null;
      v4Mode = 'stop';
      v4Travel.reset();
      pendingGroundedWheelMeters = 0;
      engageArchwayAutoGlide(navState, subjectId);
      ensureMotionLoop();
    },
    aimAtArchway(subjectId: SubjectId) {
      if (navState.crossingSubjectId) return;
      cancelReturnAutoWalk();
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(false);
      navState.desktopWheelSteerSign = 0;
      navState.autoGlideSubjectId = null;
      deliberateFocusSubjectId = subjectId;
      v4SelectedArchwayId = subjectId;
      pendingGroundedWheelMeters = 0;
      const arch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId);
      if (!arch) return;
      const goalX = 0;
      const goalZ = clampHall(arch.worldZ + 3.6, HALL_MIN_Z, HALL_MAX_Z);
      navState.targetWizardX = goalX;
      navState.targetWizardZ = goalZ;
      if (devGlbRuntime?.isExplorerV4Active()) {
        v4GoalTarget = { x: goalX, z: goalZ, subjectId };
        v4Mode = 'goal';
      }
      const dx = arch.worldX - goalX;
      const dz = arch.worldZ - goalZ;
      navState.targetGazeYaw = Math.atan2(-dx, -dz);
      ensureMotionLoop();
    },
    resetToIntroFraming() {
      finishLive3DReturnIfActive(false);
      resetCenterAisleEntranceState();
      stepAndDraw();
      requestRender();
    },
    beginReturnMomentumWalk(distanceM?: number) {
      engageReturnMomentumWalk(distanceM);
    },
    cancelReturnAutoWalk() {
      cancelReturnAutoWalk();
    },
    beginLive3DHallReturn(onComplete?: () => void) {
      startLive3DHallReturn(onComplete);
    },
    getState() {
      return navState;
    },
    requestRender,
    isV4Active() {
      return Boolean(devGlbRuntime?.isExplorerV4Active());
    },
    setAvatarBusy(busy: boolean) {
      avatarBusy = Boolean(busy);
    },
    applyV4Wheel(signedModelMeters: number, nowSec: number) {
      if (!devGlbRuntime?.isExplorerV4Active() || navState.crossingSubjectId) return;
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.abs(signedModelMeters) > 1e-4) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.abs(signedModelMeters) > 1e-4) {
        cancelReturnAutoWalk();
        devGlbRuntime.cancelReviewAction();
      }
      v4TouchRoute.end(true);
      if (navState.autoGlideSubjectId) {
        navState.autoGlideSubjectId = null;
        v4Travel.reset();
      }
      v4GoalTarget = null;
      v4DriveRight = 0;
      v4DriveForward = 0;
      v4Mode = 'wheel';
      if (devGlbRuntime.isStaffGroundedLocked()) {
        pendingGroundedWheelMeters += signedModelMeters;
        pendingGroundedWheelAtSec = nowSec;
      } else {
        v4Travel.wheel(signedModelMeters, nowSec);
      }
      ensureMotionLoop();
    },
    setV4Drive(moveRight: number, moveForward: number, active: boolean, sprintHeld = false) {
      if (!devGlbRuntime?.isExplorerV4Active() || navState.crossingSubjectId) return;
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (!active || Math.hypot(moveRight, moveForward) < 1e-3) {
        v4DriveRight = 0;
        v4DriveForward = 0;
        v4DriveSprint = false;
        navState.sprintHeld = false;
        if (v4Mode === 'drive') {
          v4Mode = 'stop';
          v4Travel.reset();
        }
        requestRender();
        return;
      }
      if (live3DReturnActive) {
        finishLive3DReturnIfActive(true);
      }
      cancelReturnAutoWalk();
      devGlbRuntime.cancelReviewAction();
      v4TouchRoute.end(true);
      if (navState.autoGlideSubjectId) {
        navState.autoGlideSubjectId = null;
      }
      v4GoalTarget = null;
      pendingGroundedWheelMeters = 0;
      v4DriveRight = clampHall(moveRight, -1, 1);
      v4DriveForward = clampHall(moveForward, -1, 1);
      v4DriveSprint = Boolean(sprintHeld);
      navState.sprintHeld = Boolean(sprintHeld);
      v4Mode = 'drive';
      ensureMotionLoop();
    },
    resetV4Travel() {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4DriveRight = 0;
      v4DriveForward = 0;
      v4DriveSprint = false;
      v4GoalTarget = null;
      pendingGroundedWheelMeters = 0;
    },
    triggerReviewAction,
    cancelReviewAction,
    getCharacterSnapshot() {
      return devGlbRuntime?.getSnapshot() ?? null;
    },
    ...(import.meta.env.DEV
      ? {
          async loadDevHallGlbFile(file: File) {
            const rt = ensureCharacterRuntimeSync();
            if (!rt || disposed) return null;
            v4TouchRoute.end(true);
            const snap = await rt.loadLocalFile(file);
            if (snap.isExplorerV4 && snap.status === 'loaded') {
              v4Travel.reset();
              v4Mode = 'stop';
              v4GoalTarget = null;
            }
            if (snap.status === 'loaded') {
              ensureMotionLoop();
            }
            return snap;
          },
          setDevHallGlbEnabled(enabled: boolean) {
            v4TouchRoute.end(true);
            v4Travel.reset();
            v4Mode = 'stop';
            devGlbRuntime?.setEnabled(enabled);
          },
          setDevHallGlbMeasuredPace(enabled: boolean) {
            devGlbRuntime?.setMeasuredPaceEnabled(enabled);
          },
          setDevHallGlbUniformScale(scale: number) {
            devGlbRuntime?.setUniformScale(scale);
          },
          triggerDevHallGlbGesture(gesture: Gesture) {
            return devGlbRuntime?.queueTestGesture(gesture) ?? false;
          },
          setDevHallGlbBusy(busy: boolean) {
            avatarBusy = Boolean(busy);
          },
          restoreDevHallOriginalWizard() {
            v4TouchRoute.end(true);
            intentionalSprintLatched = false;
            v4Travel.reset();
            v4Mode = 'stop';
            v4GoalTarget = null;
            devGlbRuntime?.restoreOriginal(true);
          },
          getDevHallGlbSnapshot() {
            return devGlbRuntime?.getSnapshot() ?? null;
          },
          isDevHallGlbV4Active() {
            return Boolean(devGlbRuntime?.isExplorerV4Active());
          },
        }
      : {}),
    dispose() {
      disposed = true;
      if (typeof window !== 'undefined') {
        const win = window as Window & { __odysseyReview?: OdysseyReviewWindowHook };
        if (win.__odysseyReview === reviewWindowHook) {
          delete win.__odysseyReview;
        }
      }
      const wasLost = contextRecovery.isLost();
      contextRecovery.detach();
      unsubscribeBundledV4();
      v4TouchRoute.end(true);
      cancelScheduledLoop();
      finishLive3DReturnIfActive(false);
      devGlbRuntime?.dispose();
      devGlbRuntime = null;
      odieRig.dispose();
      vortexVfx.dispose();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      window.removeEventListener('resize', handleResize);
      if (envRT) {
        envRT.dispose();
        envRT = null;
      }
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          // Ignore
        }
      }
      renderer.dispose();
      if (!wasLost) {
        try {
          renderer.forceContextLoss();
        } catch {
          // Ignore
        }
      }
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
