/**
 * Cinema-Grade 360° + Floor-to-Zenith Walkable Three.js WebGL Stage for Odyssey's 8 Subject Chambers.
 *
 * Matches the visual quality of `0:01–0:04` & `0:55` in `Odyssey-Intro-55s.mp4` with Tears of the Kingdom
 * 360° + vertical camera freedom, brisk jog/sprint traversal, zero-glare lighting, and true 3D occlusion:
 *   • Unified high-resolution (`4096x2048` GPU / `2048x1024` software) 360° full-sphere environment dome
 *     carrying each Subject World's landscape seamlessly up to the `+90°` zenith pole with zero horizontal seam
 *   • Spacious `47m`-diameter walkable arena with a freestanding, two-sided 3D Gothic Return Portal at `(0, 0, +9.5m)`
 *     allowing Odysseus to walk freely around and `14m` behind the entry portal
 *   • True in-world 3D WebGL Subtopic Monolith Cards (`chamber3dMonolithCards.ts`) at eye-level on grounded
 *     stone-and-brass plinths — hardware WebGL Z-buffer guarantees accurate occlusion as Odysseus walks in front of,
 *     between, around, and behind every 3D card
 *   • Film-matched skinned 3D Odysseus with natural heel-to-toe human gait & Verlet cloth-physics robes
 *   • Single-stage continuous in-world 3D volumetric `Odysseus <-> Golden-Turquoise Ribbon Vortex <-> 3D Odie`
 *     transformation & card flight with STRICT ZERO POP-BACK
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  computeFireTvRendererPixelRatio,
  getFireTvProfile,
  getGraphicsQualityProfile,
} from './fireTvProfile';
import { notifyWebglStageDisposed } from './webglStageHandoff';
import type { SubjectId } from '../types/curriculum';
import {
  createChamber3DMonolithDeck,
  type ChamberMonolithCardItem,
} from './chamber3dMonolithCards';
import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  GREAT_HALL_ARCHWAYS,
  clampHall,
  shortestAngleDelta,
  type ExplorerMotionAdapter,
  type PortalNeonIconId,
} from './greatHallMath';
import {
  getDevGlbSessionState,
  isDevGlbSessionActive,
} from './devGlbTestSession';
import {
  GreatHallGlbCharacterRuntime,
  ensureBundledOdysseusV4Loaded,
  getBundledOdysseusReleaseReport,
  subscribeBundledOdysseusV4,
  type HallGlbRuntimeSnapshot,
} from './greatHallGlbCharacterRuntime';
import {
  computeBodyLocalFocus,
  computeSubjectChamberClearance,
  type Focus,
  type Gesture,
} from './odysseusExplorerV3';
import {
  computeExplorerV4DiveOdie01,
  computeExplorerV4ReturnOdie01,
  createTravel,
  createV4TouchRoute,
  type ReviewAction,
} from './odysseusExplorerV4';
import { ODYSSEUS_V5_ASSET_REL_PATH } from './odysseusV4Release';
import {
  createPortalNeonIconTexture,
  type GreatHallMaterialUrls,
  type OdysseyReviewWindowHook,
} from './greatHallWebglStage';
import {
  buildSubjectObservatoryVaultAndParapet3D,
  buildSubjectPerimeterLandmarksGroup,
  paintHighCraftSeamless360SubjectDome,
  updateBigHistoryBrazierFireBindings,
  updateEeTeslaPlasmaBindings,
  type BigHistoryBrazierFireBinding,
  type CathedralVaultMaterialOverrides,
  type EeTeslaPlasmaBinding,
} from './subjectChamberGraphics';
import {
  applyCardinalBoxStoneUvs,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  createGothicWallSconceGeometries,
  createOrnateGothicPierCapitalGeometry,
  createSculptedGothicFleuronFinialGeometry,
  createSculptedGothicGableFinialGeometry,
  createSculptedTeardropFlameGeometry,
  traceRoundedGothicArchPath,
} from './greatHallCathedralGeometry';
import {
  createOdie3DRig,
  createVolumetricVortex3DVfx,
  updateOdie3DRig,
  updateVolumetricVortex3DVfx,
} from './odyssey3dActors';
import {
  attachWebglContextRecovery,
  markSceneGpuResourcesNeedsUpdate,
} from './webglContextRecovery';
import type { Quat } from './spatialCardSpinPhysics';
import {
  CHAMBER_CARD_ARC_CENTER_X,
  CHAMBER_CARD_ARC_CENTER_Y,
  CHAMBER_CARD_ARC_CENTER_Z,
  CHAMBER_CARD_ARC_RADIUS_M,
  CHAMBER_PORTAL_JAMB_OFFSET_X_M,
  CHAMBER_RETURN_ARCH_X,
  CHAMBER_RETURN_ARCH_Z,
  CHAMBER_SIGIL_X,
  CHAMBER_SIGIL_Z,
  IN_WORLD_3D_DIVE_DURATION_SEC,
  IN_WORLD_3D_RETURN_DURATION_SEC,
  applyChamberLookDelta,
  applyChamberScrollThrust,
  applyChamberStickMove,
  buildChamberCardArcLayout,
  computeChamberCardPerspectiveScale,
  createSubjectChamberNavigationState,
  sampleInWorld3DDiveTimeline,
  sampleInWorld3DReturnTimeline,
  setChamberCardInteractionLock,
  setChamberCursorSteer,
  stepSubjectChamberState,
  type ChamberCardWorldNode,
  type ChamberConjureState,
  type SubjectChamberCameraPose,
  type SubjectChamberNavigationState,
  type V4ChamberTravelAdapter,
} from './subjectChamberMath';

export interface ProjectedChamberCardNode {
  index: number;
  /** Viewport X in CSS pixels. */
  sx: number;
  /** Viewport Y in CSS pixels. */
  sy: number;
  /** True 3D Euclidean distance from camera to card center (meters). */
  cameraDistM: number;
  /** Horizontal distance from Odysseus to card center (meters). */
  wizardDistM: number;
  /** Perspective CSS scale for transparent accessibility hitboxes. */
  perspectiveScale: number;
  /** Staggered [0..1] conjure bloom alpha for this card slot. */
  conjureReveal01: number;
  /** True when in front of the 3D camera frustum. */
  inFront: boolean;
}

export interface ProjectedReturnArchway {
  sx: number;
  sy: number;
  distanceM: number;
  visible: boolean;
}

export type ChamberTransfigurationMode = 'idle' | 'dive' | 'return';

export interface SubjectChamberFrameTelemetry {
  cards: ProjectedChamberCardNode[];
  returnArchway: ProjectedReturnArchway;
  conjureState: ChamberConjureState;
  conjureProgress01: number;
  justTriggeredConjure: boolean;
  shouldExitToHall: boolean;
  footstepSide: 'left' | 'right' | null;
  strideAmplitude01: number;
  sprintBlend01: number;
  distanceToSigilM: number;
  distanceToCardShrineM: number;
  roomProgress01: number;
  wizardX: number;
  wizardZ: number;
  headingYaw: number;
  wizardBodyYaw: number;
  gazePitch: number;
  transfigurationMode: ChamberTransfigurationMode;
  transfigurationProgress01: number;
  transfigurationCardIndex: number | null;
  portalVeilAlpha: number;
  wizardRenderedVisible: boolean;
  /** True once the active Odysseus v4 avatar (or dev-only override) is mounted and ready to reveal. */
  avatarReady: boolean;
  /** True when the Explorer v4 avatar runtime is currently active on this frame. */
  isV4Active: boolean;
  /** Present in development builds when the opt-in local GLB test panel is active. */
  devGlb?: HallGlbRuntimeSnapshot | null;
}

export interface SubjectChamberWebglStageOptions {
  container: HTMLElement;
  subjectId: SubjectId;
  cardCount: number;
  cardsData: readonly ChamberMonolithCardItem[];
  worldVistaUrl: string;
  preloadedVistaImage?: HTMLImageElement | null;
  hallTextureUrls: GreatHallMaterialUrls;
  bundledV4ModelUrl?: string;
  initiallyConjured?: boolean;
  returningFromCardIndex?: number | null;
  onReturnTransfigurationStart?: () => void;
  onReturnTransfigurationComplete?: () => void;
  wizardVisible?: boolean;
  reducedMotion?: boolean;
  onFrame: (telemetry: SubjectChamberFrameTelemetry) => void;
  onContextLossChange?: (lost: boolean) => void;
}

export interface SubjectChamberWebglStageHandle {
  applyScrollThrust: (
    thrustUnits: number,
    sprintOpts?: {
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
  setCardInteractionLocked: (locked: boolean) => void;
  setWizardVisible: (visible: boolean) => void;
  walkTowardCard: (cardIndex: number) => void;
  triggerConjureNow: () => void;
  startSubtopicDive: (cardIndex: number, onComplete: () => void) => void;
  updateCardsData: (items: readonly ChamberMonolithCardItem[]) => void;
  syncCardInteractionState: (state: {
    spinQuats: readonly Quat[];
    focusedIndex: number;
    hoveredIndex: number;
    grabbedIndex: number;
  }) => void;
  raycastCardAtClientPoint: (
    clientX: number,
    clientY: number
  ) => { cardIndex: number; distanceM: number } | null;
  getState: () => Readonly<SubjectChamberNavigationState>;
  requestRender: () => void;
  isV4Active: () => boolean;
  applyV4Wheel: (signedModelMeters: number, nowSec: number) => void;
  setV4Drive: (right: number, forward: number, active: boolean, sprintHeld?: boolean) => void;
  resetV4Travel: () => void;
  /** Individually callable stationary Explorer v5 review actions (outside automatic idle schedule). */
  triggerReviewAction: (action: ReviewAction, onComplete?: () => void) => boolean;
  cancelReviewAction: () => void;
  getCharacterSnapshot: () => HallGlbRuntimeSnapshot | null;
  /** Dev-only opt-in Subject Chamber GLB character swapper hooks (no-ops outside DEV). */
  loadDevGlbFile?: (file: File) => Promise<HallGlbRuntimeSnapshot | null>;
  setDevGlbEnabled?: (enabled: boolean) => void;
  setDevGlbMeasuredPace?: (enabled: boolean) => void;
  setDevGlbUniformScale?: (scale: number) => void;
  triggerDevGlbGesture?: (gesture: Gesture) => boolean;
  restoreDevOriginalWizard?: () => void;
  getDevGlbSnapshot?: () => HallGlbRuntimeSnapshot | null;
  isDevGlbV4Active?: () => boolean;
  dispose: () => void;
}

interface SubjectEnvironmentPalette {
  skyHex: number;
  zenithHex: number;
  fogHex: number;
  floorTintHex: number;
  keyLightHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  accentHex: number;
  secondaryHex: number;
  iconId: PortalNeonIconId;
}

const SUBJECT_PALETTES: Record<SubjectId, SubjectEnvironmentPalette> = {
  bighistory: {
    skyHex: 0x1a1026,
    zenithHex: 0x080412,
    fogHex: 0x22152c,
    floorTintHex: 0xc5ad88,
    keyLightHex: 0xffcf86,
    hemiSkyHex: 0xc084fc,
    hemiGroundHex: 0x3b2614,
    accentHex: 0xf59e0b,
    secondaryHex: 0x38bdf8,
    iconId: 'hourglass',
  },
  biology: {
    skyHex: 0xe8dfc8,
    zenithHex: 0xd4dfd2,
    fogHex: 0xd8d2bc,
    floorTintHex: 0xd6d4c4,
    keyLightHex: 0xfff4c2,
    hemiSkyHex: 0xfef3c7,
    hemiGroundHex: 0x4a4636,
    accentHex: 0x34d399,
    secondaryHex: 0x38bdf8,
    iconId: 'dna',
  },
  chemistry: {
    skyHex: 0x071e26,
    zenithHex: 0x041218,
    fogHex: 0x0b2a35,
    floorTintHex: 0x9abdc4,
    keyLightHex: 0x67e8f9,
    hemiSkyHex: 0x2dd4bf,
    hemiGroundHex: 0x0f242c,
    accentHex: 0x2dd4bf,
    secondaryHex: 0xfbbf24,
    iconId: 'flask',
  },
  physics: {
    skyHex: 0x120d28,
    zenithHex: 0x060414,
    fogHex: 0x1a1236,
    floorTintHex: 0xb2a8c8,
    keyLightHex: 0xfde68a,
    hemiSkyHex: 0xa78bfa,
    hemiGroundHex: 0x1e1633,
    accentHex: 0xa78bfa,
    secondaryHex: 0xf59e0b,
    iconId: 'atom',
  },
  ee: {
    skyHex: 0x13102e,
    zenithHex: 0x07061a,
    fogHex: 0x1b163d,
    floorTintHex: 0xadb2cc,
    keyLightHex: 0xc4b5fd,
    hemiSkyHex: 0x60a5fa,
    hemiGroundHex: 0x1b1736,
    accentHex: 0x60a5fa,
    secondaryHex: 0xfbbf24,
    iconId: 'lightning',
  },
  ce: {
    skyHex: 0x17130d,
    zenithHex: 0x0b0805,
    fogHex: 0x221a11,
    floorTintHex: 0xc1b198,
    keyLightHex: 0xfcd34d,
    hemiSkyHex: 0x38bdf8,
    hemiGroundHex: 0x291f12,
    accentHex: 0xf59e0b,
    secondaryHex: 0x22d3ee,
    iconId: 'chip',
  },
  cs: {
    skyHex: 0x071830,
    zenithHex: 0x030c1a,
    fogHex: 0x0b2242,
    floorTintHex: 0x9fb8cc,
    keyLightHex: 0x7dd3fc,
    hemiSkyHex: 0x38bdf8,
    hemiGroundHex: 0x0c1e36,
    accentHex: 0x38bdf8,
    secondaryHex: 0xf3c979,
    iconId: 'network',
  },
  math: {
    skyHex: 0x081c34,
    zenithHex: 0x040e1d,
    fogHex: 0x0c2847,
    floorTintHex: 0xa7bcd0,
    keyLightHex: 0xa5f3fc,
    hemiSkyHex: 0x67e8f9,
    hemiGroundHex: 0x10253e,
    accentHex: 0x67e8f9,
    secondaryHex: 0xf3c979,
    iconId: 'pi',
  },
};

// Module-scope scratch helpers (zero GC allocations inside render loop)
const _projVec = new THREE.Vector3();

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

// `paintHighCraftSeamless360SubjectDome` (from `./subjectChamberGraphics`) renders the un-mirrored
// 360° panorama & full-zenith domain ceiling onto the dome canvas.

function createChamberFloorMicroMaps(
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number,
  tintHex: number
): {
  fallbackAlbedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const baseColor = new THREE.Color(tintHex);
  const cr = Math.round(baseColor.r * 162);
  const cg = Math.round(baseColor.g * 162);
  const cb = Math.round(baseColor.b * 162);

  const ac = document.createElement('canvas');
  ac.width = size;
  ac.height = size;
  const aCtx = ac.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bCtx = bc.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = size;
  rc.height = size;
  const rCtx = rc.getContext('2d')!;

  aCtx.fillStyle = `rgb(${Math.max(22, cr - 46)}, ${Math.max(22, cg - 46)}, ${Math.max(22, cb - 46)})`;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#C2C2C2';
  rCtx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const rows = [0, 44, 86, 130, 172, 214, 256];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r];
    const h = rows[r + 1] - y0;
    let x = -Math.floor(rand() * 24);
    while (x < size) {
      const w = 38 + Math.floor(rand() * 34);
      const tone = rand();
      const sr = Math.min(232, Math.round(cr + tone * 26));
      const sg = Math.min(232, Math.round(cg + tone * 26));
      const sb = Math.min(232, Math.round(cb + tone * 26));

      const drawSlab = (ox: number) => {
        const pad = 1.4;
        const sx = ox + pad;
        const sy = y0 + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        if (sw <= 2 || sh <= 2) return;
        aCtx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
        aCtx.fillRect(sx, sy, sw, sh);

        const bv = Math.round(172 + tone * 58);
        bCtx.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
        bCtx.fillRect(sx, sy, sw, sh);

        const rv = Math.round(78 + rand() * 54);
        rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
        rCtx.fillRect(sx, sy, sw, sh);
      };

      drawSlab(x);
      if (x < 0) drawSlab(x + size);
      if (x + w > size) drawSlab(x - size);
      x += w;
    }
  }

  const fallbackAlbedo = new THREE.CanvasTexture(ac);
  fallbackAlbedo.colorSpace = THREE.SRGBColorSpace;
  fallbackAlbedo.wrapS = THREE.RepeatWrapping;
  fallbackAlbedo.wrapT = THREE.RepeatWrapping;
  fallbackAlbedo.repeat.set(repeatX, repeatY);
  fallbackAlbedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeatX, repeatY);
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(rc);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(repeatX, repeatY);
  roughness.anisotropy = maxAnisotropy;

  return { fallbackAlbedo, bump, roughness };
}

function createStarGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
  g.addColorStop(0, 'rgba(255, 253, 240, 0.95)');
  g.addColorStop(0.2, 'rgba(253, 224, 132, 0.72)');
  g.addColorStop(0.52, 'rgba(56, 189, 248, 0.24)');
  g.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 250, 224, 0.65)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(64, 114);
  ctx.moveTo(14, 64);
  ctx.lineTo(114, 64);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCentralFloorSigilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;

  const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
  glow.addColorStop(0, 'rgba(255, 242, 186, 0.36)');
  glow.addColorStop(0.45, 'rgba(245, 182, 66, 0.16)');
  glow.addColorStop(0.78, 'rgba(45, 212, 191, 0.10)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(253, 224, 122, 0.88)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 226, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.74)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 186, 0, Math.PI * 2);
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 188 : 204;
    const r1 = 224;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 236, 168, 0.85)' : 'rgba(103, 232, 249, 0.6)';
    ctx.lineWidth = i % 2 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI * 0.5;
    const r = i % 2 === 0 ? 168 : 74;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(253, 224, 122, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 4;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function paintReturnGreatHallVistaCanvas(
  canvas: HTMLCanvasElement,
  apseImg?: HTMLImageElement | null
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep warm candlelit cathedral nave backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1e1610');
  bg.addColorStop(0.28, '#4a3622');
  bg.addColorStop(0.62, '#8b6534');
  bg.addColorStop(0.84, '#b88d4f');
  bg.addColorStop(1, '#5d4732');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // If the authentic Great Hall stained-glass apse photo is loaded, composite it in perspective
  // inside the vaulted cathedral sanctuary!
  if (apseImg && (apseImg.naturalWidth || apseImg.width) > 32) {
    ctx.save();
    ctx.globalAlpha = 0.86;
    const sw = apseImg.naturalWidth || apseImg.width;
    const sh = apseImg.naturalHeight || apseImg.height;
    // Center crop slightly into the glowing Gothic stained-glass lancets
    const cropW = sw * 0.78;
    const cropX = (sw - cropW) * 0.5;
    ctx.drawImage(apseImg, cropX, 0, cropW, sh, w * 0.14, h * 0.08, w * 0.72, h * 0.62);
    ctx.restore();
  }

  // Receding High-Gothic cathedral stone nave arches creating deep architectural perspective
  for (let i = 0; i < 4; i++) {
    const inset = 12 + i * 38;
    const apexY = 26 + i * 38;
    const springY = h * 0.44 + i * 18;
    ctx.strokeStyle = `rgba(34, 24, 15, ${0.72 - i * 0.13})`;
    ctx.lineWidth = Math.max(4, 16 - i * 3);
    ctx.beginPath();
    ctx.moveTo(inset, h);
    ctx.lineTo(inset, springY);
    ctx.quadraticCurveTo(inset, apexY + 62, w * 0.5, apexY);
    ctx.quadraticCurveTo(w - inset, apexY + 62, w - inset, springY);
    ctx.lineTo(w - inset, h);
    ctx.stroke();

    // Subtle warm sunlit limestone highlight along inner arch soffit
    ctx.strokeStyle = `rgba(246, 214, 146, ${0.28 - i * 0.05})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Perspective cathedral limestone flagstone floor corridor leading into the Great Hall
  const floorTopY = h * 0.69;
  const floorGrad = ctx.createLinearGradient(0, floorTopY, 0, h);
  floorGrad.addColorStop(0, 'rgba(218, 174, 102, 0.82)');
  floorGrad.addColorStop(0.45, 'rgba(176, 138, 86, 0.90)');
  floorGrad.addColorStop(1, 'rgba(94, 74, 52, 0.96)');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, floorTopY);
  ctx.lineTo(w * 0.86, floorTopY);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(66, 48, 28, 0.34)';
  ctx.lineWidth = 2;
  for (let row = 1; row <= 6; row++) {
    const t = Math.pow(row / 6, 1.45);
    const ry = floorTopY + (h - floorTopY) * t;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
    ctx.stroke();
  }
  for (let col = -3; col <= 3; col++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + col * (w * 0.09), floorTopY);
    ctx.lineTo(w * 0.5 + col * (w * 0.24), h);
    ctx.stroke();
  }

  // Golden cathedral sunbeam & chandelier radiance streaming down the nave
  const sun = ctx.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.42, w * 0.58);
  sun.addColorStop(0, 'rgba(255, 250, 224, 0.58)');
  sun.addColorStop(0.38, 'rgba(248, 198, 96, 0.34)');
  sun.addColorStop(0.72, 'rgba(214, 136, 36, 0.14)');
  sun.addColorStop(1, 'rgba(42, 28, 14, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Subtle warm vignette hugging the Gothic stonework reveal
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.22, w * 0.5, h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(28, 18, 10, 0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function createReturnGreatHallVistaTexture(maxAnisotropy: number): {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  paintReturnGreatHallVistaCanvas(canvas, null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return { canvas, texture };
}

function createCarvedCotswoldFinialMaps(maxAnisotropy: number): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const colImg = cCtx.createImageData(size, size);
    const bumpImg = bCtx.createImageData(size, size);
    const cData = colImg.data;
    const bData = bumpImg.data;
    const hash2 = (x: number, y: number, seed: number): number => {
      const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
      return h - Math.floor(h);
    };
    const tileNoise = (u: number, v: number, freq: number, seed: number): number => {
      const fx = u * freq;
      const fy = v * freq;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const tx = fx - ix;
      const ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx);
      const sy = ty * ty * (3 - 2 * ty);
      const x0 = ((ix % freq) + freq) % freq;
      const x1 = (x0 + 1) % freq;
      const y0 = ((iy % freq) + freq) % freq;
      const y1 = (y0 + 1) % freq;
      const n00 = hash2(x0, y0, seed);
      const n10 = hash2(x1, y0, seed);
      const n01 = hash2(x0, y1, seed);
      const n11 = hash2(x1, y1, seed);
      return n00 + (n10 - n00) * sx + (n01 + (n11 - n01) * sx - (n00 + (n10 - n00) * sx)) * sy;
    };

    for (let py = 0; py < size; py++) {
      const v = py / size;
      for (let px = 0; px < size; px++) {
        const u = px / size;
        const nLow = tileNoise(u, v, 8, 1);
        const nMid = tileNoise(u, v, 24, 2);
        const nHigh = tileNoise(u, v, 64, 3);
        const grain = hash2(px, py, 7);
        const fleck = grain > 0.965 ? -0.1 : grain < 0.03 ? 0.05 : 0;
        const shade =
          1.0 +
          (nLow - 0.5) * 0.08 +
          (nMid - 0.5) * 0.07 +
          (nHigh - 0.5) * 0.06 +
          (grain - 0.5) * 0.045 +
          fleck;
        const idx = (py * size + px) * 4;
        // Authentic pale Cotswold carved limestone mean matching the Great Hall (`188, 174, 152`)
        cData[idx] = Math.min(255, Math.max(0, Math.round(188 * shade)));
        cData[idx + 1] = Math.min(255, Math.max(0, Math.round(174 * shade)));
        cData[idx + 2] = Math.min(255, Math.max(0, Math.round(152 * shade)));
        cData[idx + 3] = 255;

        const bVal = Math.min(
          255,
          Math.max(0, Math.round(128 + (nMid - 0.5) * 58 + (nHigh - 0.5) * 62 + (grain - 0.5) * 44))
        );
        bData[idx] = bVal;
        bData[idx + 1] = bVal;
        bData[idx + 2] = bVal;
        bData[idx + 3] = 255;
      }
    }
    cCtx.putImageData(colImg, 0, 0);
    bCtx.putImageData(bumpImg, 0, 0);
  }

  const albedo = new THREE.CanvasTexture(colCanvas);
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.anisotropy = Math.min(maxAnisotropy, 4);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = Math.min(maxAnisotropy, 4);
  return { albedo, bump };
}

function createLiveChamberCandleFlameTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0.0, 'rgba(72, 124, 236, 0.68)');
    grad.addColorStop(0.09, 'rgba(224, 230, 245, 0.88)');
    grad.addColorStop(0.20, 'rgba(255, 240, 182, 1.0)');
    grad.addColorStop(0.46, 'rgba(255, 210, 96, 1.0)');
    grad.addColorStop(0.74, 'rgba(255, 148, 34, 0.96)');
    grad.addColorStop(0.92, 'rgba(240, 92, 16, 0.78)');
    grad.addColorStop(1.0, 'rgba(220, 62, 10, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarmCandleHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0.0, 'rgba(255, 224, 142, 0.78)');
    g.addColorStop(0.28, 'rgba(255, 174, 62, 0.38)');
    g.addColorStop(0.62, 'rgba(235, 112, 22, 0.12)');
    g.addColorStop(1.0, 'rgba(220, 90, 14, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// `buildSubjectPerimeterLandmarksGroup` (from `./subjectChamberGraphics`) constructs all 10
// shared-geometry, procedural-detail-textured multi-part perimeter monuments.

export function mountSubjectChamberWebglStage(
  options: SubjectChamberWebglStageOptions
): SubjectChamberWebglStageHandle {
  const { container, subjectId, cardCount, cardsData, worldVistaUrl, hallTextureUrls } = options;
  const palette = SUBJECT_PALETTES[subjectId] ?? SUBJECT_PALETTES.math;
  const archSpec =
    GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId) ?? GREAT_HALL_ARCHWAYS[0];

  const isSoftwareGl = detectSoftwareWebGl();
  const forceDesktopHqVisuals =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search || '').get('hq') === '1';
  const isSoftwareVisuals = isSoftwareGl && !forceDesktopHqVisuals;
  const fireTv = getFireTvProfile();
  const hasReturnCard =
    options.returningFromCardIndex !== undefined &&
    options.returningFromCardIndex !== null &&
    options.returningFromCardIndex >= 0;

  const navState = createSubjectChamberNavigationState({
    initiallyConjured: options.initiallyConjured || hasReturnCard,
  });
  const cardWorldNodes: ChamberCardWorldNode[] = buildChamberCardArcLayout(cardCount);

  // If returning from a Subtopic's Lessons room (or entering pre-conjured on Fire TV),
  // position Odysseus comfortably facing the focused 3D monolith card!
  const initialReturnIdx = hasReturnCard
    ? clampHall(options.returningFromCardIndex!, 0, Math.max(0, cardWorldNodes.length - 1))
    : null;
  if (initialReturnIdx !== null && cardWorldNodes[initialReturnIdx]) {
    const rNode = cardWorldNodes[initialReturnIdx];
    const dirX = CHAMBER_CARD_ARC_CENTER_X - rNode.worldX;
    const dirZ = CHAMBER_CARD_ARC_CENTER_Z - rNode.worldZ;
    const len = Math.max(0.001, Math.hypot(dirX, dirZ));
    navState.wizardX = rNode.worldX + (dirX / len) * 3.4;
    navState.wizardZ = rNode.worldZ + (dirZ / len) * 3.4;
    navState.targetWizardX = navState.wizardX;
    navState.targetWizardZ = navState.wizardZ;
    const lookDx = rNode.worldX - navState.wizardX;
    const lookDz = rNode.worldZ - navState.wizardZ;
    const faceYaw = Math.atan2(-lookDx, -lookDz);
    navState.headingYaw = faceYaw;
    navState.targetHeadingYaw = faceYaw;
    if (fireTv.isFireTv || options.reducedMotion) {
      navState.wizardBodyYaw = faceYaw;
      navState.gazePitch = 0.19;
      navState.targetGazePitch = 0.19;
    } else {
      // Odie flies OUT of the monolith card toward the camera, so Odysseus materializes facing toward us
      // matching Odie's outbound flight direction (while the camera stays framed on the card arc behind him).
      navState.wizardBodyYaw = shortestAngleDelta(0, faceYaw + Math.PI);
    }
  } else if (fireTv.isFireTv && navState.conjureState === 'conjured' && cardWorldNodes[0]) {
    const firstNode = cardWorldNodes[0];
    const dirX = CHAMBER_CARD_ARC_CENTER_X - firstNode.worldX;
    const dirZ = CHAMBER_CARD_ARC_CENTER_Z - firstNode.worldZ;
    const len = Math.max(0.001, Math.hypot(dirX, dirZ));
    navState.wizardX = firstNode.worldX + (dirX / len) * 3.85;
    navState.wizardZ = firstNode.worldZ + (dirZ / len) * 3.85;
    navState.targetWizardX = navState.wizardX;
    navState.targetWizardZ = navState.wizardZ;
    const lookDx = firstNode.worldX - navState.wizardX;
    const lookDz = firstNode.worldZ - navState.wizardZ;
    const faceYaw = Math.atan2(-lookDx, -lookDz);
    navState.headingYaw = faceYaw;
    navState.targetHeadingYaw = faceYaw;
    navState.wizardBodyYaw = faceYaw;
    navState.gazePitch = 0.19;
    navState.targetGazePitch = 0.19;
  }

  const quality = getGraphicsQualityProfile();
  const useLiteMode = fireTv.isFireTv || quality.tier === 'lite';
  const useAntialias = !isSoftwareVisuals && !fireTv.isFireTv && quality.enableAntialias;
  const useRealtimeShadows = !isSoftwareVisuals && !fireTv.isFireTv && quality.enableRealtimeShadows;

  const renderer = new THREE.WebGLRenderer({
    antialias: useAntialias,
    powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
    alpha: false,
  });
  const initW = Math.max(320, container.clientWidth || window.innerWidth || 1280);
  const initH = Math.max(240, container.clientHeight || window.innerHeight || 800);
  const rawDpr = isSoftwareGl
    ? 1
    : computeFireTvRendererPixelRatio(initW, initH, window.devicePixelRatio || 1, fireTv);
  renderer.setPixelRatio(fireTv.isFireTv ? rawDpr : Math.min(rawDpr, quality.maxPixelRatio));
  renderer.setSize(initW, initH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = useLiteMode ? 1.14 : 1.16;
  renderer.shadowMap.enabled = useRealtimeShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('data-testid', 'subject-chamber-webgl-canvas');
  container.appendChild(renderer.domElement);

  const maxAniso = isSoftwareVisuals
    ? 1
    : Math.min(
        renderer.capabilities.getMaxAnisotropy(),
        fireTv.isFireTv ? fireTv.maxAnisotropy : quality.maxAnisotropy
      );

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.zenithHex);
  scene.fog = new THREE.FogExp2(palette.fogHex, subjectId === 'biology' ? 0.0046 : 0.0102);

  let envRenderTarget: THREE.WebGLRenderTarget | null = null;
  const rebuildEnvironment = () => {
    if (envRenderTarget) {
      envRenderTarget.dispose();
      envRenderTarget = null;
    }
    if (!isSoftwareVisuals && !useLiteMode && quality.useIblEnvironment) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRenderTarget.texture;
      scene.environmentIntensity = 0.50;
      roomEnv.dispose();
      pmrem.dispose();
    } else {
      scene.environment = null;
      scene.environmentIntensity = 0;
    }
  };
  rebuildEnvironment();

  const camera = new THREE.PerspectiveCamera(53, initW / initH, 0.2, 260);

  const disposables: {
    geos: THREE.BufferGeometry[];
    mats: THREE.Material[];
    texs: THREE.Texture[];
  } = { geos: [], mats: [], texs: [] };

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

  let disposed = false;
  let stageLoopReady = false;

  // ============================================================================
  // 1. UNIFIED HIGH-RES 360° INFINITY SKYBOX DOME (`r = 110m`, camera-tracked!)
  //    Keeps distant mountains, waterfalls, crystals & nebulae crisp at true horizon distance
  //    even when Odysseus stands right beside the outer `36.15m` arena parapet!
  // ============================================================================
  const readyVista =
    options.preloadedVistaImage &&
    options.preloadedVistaImage.complete &&
    options.preloadedVistaImage.naturalWidth > 0
      ? options.preloadedVistaImage
      : null;

  const domeCanvas = document.createElement('canvas');
  domeCanvas.width = fireTv.isFireTv ? 1024 : 2048;
  domeCanvas.height = fireTv.isFireTv ? 512 : 1024;
  paintHighCraftSeamless360SubjectDome(domeCanvas, subjectId, palette, readyVista);

  const domeTex = trackTex(new THREE.CanvasTexture(domeCanvas));
  domeTex.colorSpace = THREE.SRGBColorSpace;
  domeTex.wrapS = THREE.RepeatWrapping;
  domeTex.wrapT = THREE.ClampToEdgeWrapping;
  domeTex.anisotropy = maxAniso;
  if (fireTv.isFireTv) {
    domeTex.generateMipmaps = false;
    domeTex.minFilter = THREE.LinearFilter;
  }

  const domeMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: domeTex,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    })
  );
  const domeSphere = new THREE.Mesh(
    trackGeo(
      new THREE.SphereGeometry(
        110.0,
        isSoftwareGl || fireTv.isFireTv ? 32 : 64,
        isSoftwareGl || fireTv.isFireTv ? 20 : 44
      )
    ),
    domeMat
  );
  domeSphere.position.set(0, 3.5, 0);
  domeSphere.rotation.y = Math.PI * 0.5;
  domeSphere.renderOrder = -10;
  domeSphere.frustumCulled = false;
  scene.add(domeSphere);

  if (!readyVista) {
    const vistaImg = new Image();
    vistaImg.crossOrigin = 'anonymous';
    vistaImg.onload = () => {
      if (disposed) {
        if (fireTv.isFireTv) vistaImg.src = '';
        return;
      }
      paintHighCraftSeamless360SubjectDome(domeCanvas, subjectId, palette, vistaImg);
      if (fireTv.isFireTv) {
        vistaImg.src = '';
      }
      domeTex.needsUpdate = true;
      requestRender();
    };
    vistaImg.src = worldVistaUrl;
  }

  // ============================================================================
  // 2. EXPANDED `79m`-DIAMETER STONE FLOOR (`47m` WALKABLE ARENA) & OUTER CLIFFS
  // ============================================================================
  const floorMicro = createChamberFloorMicroMaps(maxAniso, 18, 18, palette.floorTintHex);
  trackTex(floorMicro.fallbackAlbedo);
  trackTex(floorMicro.bump);
  trackTex(floorMicro.roughness);

  const floorMat: THREE.MeshStandardMaterial | THREE.MeshLambertMaterial = trackMat(
    fireTv.isFireTv
      ? new THREE.MeshLambertMaterial({
          color: 0xd8d2c7,
          map: floorMicro.fallbackAlbedo,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xd8d2c7,
          map: floorMicro.fallbackAlbedo,
          bumpMap: isSoftwareVisuals ? null : floorMicro.bump,
          bumpScale: 0.022,
          roughnessMap: isSoftwareVisuals ? null : floorMicro.roughness,
          roughness: 0.38,
          metalness: 0.08,
          envMapIntensity: 0.72,
        })
  );

  const texLoader = new THREE.TextureLoader();
  if (fireTv.isFireTv) {
    const floorImg = new Image();
    floorImg.crossOrigin = 'anonymous';
    floorImg.onload = () => {
      if (disposed) {
        floorImg.src = '';
        return;
      }
      const cap = fireTv.maxHallTexSize;
      const c = document.createElement('canvas');
      c.width = cap;
      c.height = cap;
      c.getContext('2d')?.drawImage(floorImg, 0, 0, cap, cap);
      floorImg.src = '';
      const tex = trackTex(new THREE.CanvasTexture(c));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(18, 18);
      tex.generateMipmaps = true;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      floorMat.map = tex;
      floorMat.color.setHex(0xd4cec2);
      floorMat.needsUpdate = true;
      requestRender();
    };
    floorImg.src = hallTextureUrls.limestoneFlagstones;
  } else {
    texLoader.load(hallTextureUrls.limestoneFlagstones, (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      trackTex(tex);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(18, 18);
      tex.anisotropy = maxAniso;
      floorMat.map = tex;
      floorMat.color.setHex(0xd4cec2);
      floorMat.needsUpdate = true;
      requestRender();
    });
  }

  const floorMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(39.5, fireTv.isFireTv ? 36 : 64)),
    floorMat
  );
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.receiveShadow = !isSoftwareVisuals && fireTv.enableRealtimeShadows;
  scene.add(floorMesh);

  // ============================================================================
  // 2B. AUTHENTIC GREAT HALL COTSWOLD LIMESTONE & CATHEDRAL HARDWARE MATERIALS
  //     Shared across the Return to Great Hall Cathedral Portal and the
  //     Observatory Ribbed Dome Vault, Buttress Piers, Capitals, & Finials!
  // ============================================================================
  const carvedCotswoldMaps = createCarvedCotswoldFinialMaps(maxAniso);
  trackTex(carvedCotswoldMaps.albedo);
  trackTex(carvedCotswoldMaps.bump);

  const useCathedralBump = !isSoftwareVisuals && !fireTv.isFireTv;
  const cathedralGradeDim = fireTv.isFireTv ? 512 : 1024;

  const buildWeatheredCotswoldCanvas = (
    src: HTMLImageElement | HTMLCanvasElement,
    desaturate = 0.56,
    contrast = 0.88
  ): HTMLCanvasElement | null => {
    const out = document.createElement('canvas');
    out.width = cathedralGradeDim;
    out.height = cathedralGradeDim;
    const cx = out.getContext('2d');
    if (!cx) return null;
    cx.drawImage(src, 0, 0, cathedralGradeDim, cathedralGradeDim);
    const id = cx.getImageData(0, 0, cathedralGradeDim, cathedralGradeDim);
    const d = id.data;
    const keep = 1 - desaturate;
    for (let i = 0; i < d.length; i += 4) {
      const r0 = d[i];
      const g0 = d[i + 1];
      const b0 = d[i + 2];
      const lum = r0 * 0.299 + g0 * 0.587 + b0 * 0.114;
      let r = lum * desaturate + r0 * keep;
      let g = lum * desaturate + g0 * keep;
      let b = lum * desaturate + b0 * keep;
      // Warm weathered Cotswold cathedral parchment-limestone balance matching the Great Hall!
      r = ((r - 154) * contrast + 170) * 1.005;
      g = ((g - 154) * contrast + 168) * 0.996;
      b = ((b - 154) * contrast + 164) * 0.978;
      d[i] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
    }
    cx.putImageData(id, 0, 0);
    return out;
  };

  const buildCathedralBumpTexture = (
    src: HTMLImageElement | HTMLCanvasElement,
    wrapT: THREE.Wrapping = THREE.RepeatWrapping
  ): THREE.CanvasTexture | null => {
    const bw = 512;
    const bh = 512;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = bh;
    const cx = c.getContext('2d');
    if (!cx) return null;
    cx.drawImage(src, 0, 0, bw, bh);
    const id = cx.getImageData(0, 0, bw, bh);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.max(0, Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)));
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    cx.putImageData(id, 0, 0);
    const bTex = trackTex(new THREE.CanvasTexture(c));
    bTex.wrapS = THREE.RepeatWrapping;
    bTex.wrapT = wrapT;
    bTex.repeat.set(1, 1);
    bTex.anisotropy = maxAniso;
    return bTex;
  };

  const makeCathedralStoneMat = (opts: {
    color: number;
    emissive: number;
    emissiveIntensity: number;
    roughness: number;
    metalness?: number;
    bumpScale?: number;
    fog?: boolean;
    vertexColors?: boolean;
    side?: THREE.Side;
  }): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial =>
    trackMat(
      fireTv.isFireTv
        ? new THREE.MeshLambertMaterial({
            color: opts.color,
            map: carvedCotswoldMaps.albedo,
            emissive: new THREE.Color(opts.emissive),
            emissiveIntensity: opts.emissiveIntensity,
            fog: opts.fog ?? true,
            vertexColors: opts.vertexColors ?? false,
            side: opts.side ?? THREE.FrontSide,
          })
        : new THREE.MeshStandardMaterial({
            color: opts.color,
            map: carvedCotswoldMaps.albedo,
            bumpMap: useCathedralBump ? carvedCotswoldMaps.bump : null,
            bumpScale: opts.bumpScale ?? 0.032,
            roughness: opts.roughness,
            metalness: opts.metalness ?? 0.04,
            emissive: new THREE.Color(opts.emissive),
            emissiveIntensity: opts.emissiveIntensity,
            envMapIntensity: 0.44,
            fog: opts.fog ?? true,
            vertexColors: opts.vertexColors ?? false,
            side: opts.side ?? THREE.FrontSide,
          })
    );

  const cathedralAshlarMat = makeCathedralStoneMat({
    color: 0xd8cfc0,
    emissive: 0x4e4232,
    emissiveIntensity: 0.36,
    roughness: 0.72,
    bumpScale: 0.038,
  });
  const cathedralTrimStoneMat = makeCathedralStoneMat({
    color: 0xe8dfd0,
    emissive: 0x625440,
    emissiveIntensity: 0.40,
    roughness: 0.62,
    bumpScale: 0.028,
  });
  const cathedralRecessStoneMat = makeCathedralStoneMat({
    color: 0xa29889,
    emissive: 0x32291f,
    emissiveIntensity: 0.28,
    roughness: 0.84,
    bumpScale: 0.042,
    side: THREE.DoubleSide,
  });
  const cathedralFiligreeMat = makeCathedralStoneMat({
    color: 0xc2b8a7,
    emissive: 0x44392b,
    emissiveIntensity: 0.32,
    roughness: 0.76,
    bumpScale: 0.048,
    side: THREE.DoubleSide,
  });
  const cathedralFoliateCapMat = makeCathedralStoneMat({
    color: 0xe4dbcc,
    emissive: 0x5c4f3c,
    emissiveIntensity: 0.38,
    roughness: 0.64,
    bumpScale: 0.058,
  });
  // Dedicated mortar-free fine-grained Cotswold limestone with baked vertex crevice AO for sculpted Gothic finials!
  const cathedralFinialMat = makeCathedralStoneMat({
    color: 0xeae2d3,
    emissive: 0x645642,
    emissiveIntensity: 0.42,
    roughness: 0.64,
    bumpScale: 0.018,
    vertexColors: true,
  });
  const cathedralVaultRibStoneMat = makeCathedralStoneMat({
    color: 0xe4dac8,
    emissive: 0x5c4e3c,
    emissiveIntensity: 0.34,
    roughness: 0.62,
    bumpScale: 0.044,
    fog: false,
  });
  const cathedralDarkBronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x383129,
      roughness: 0.40,
      metalness: 0.84,
      emissive: new THREE.Color(0x241d15),
      emissiveIntensity: 0.30,
      fog: false,
    })
  );
  const cathedralWroughtIronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x241e19,
      roughness: 0.44,
      metalness: 0.84,
      emissive: new THREE.Color(0x14100b),
      emissiveIntensity: 0.22,
    })
  );
  const cathedralAntiqueBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9af5c,
      roughness: 0.26,
      metalness: 0.86,
      emissive: new THREE.Color(0x5c390c),
      emissiveIntensity: 0.28,
    })
  );
  const cathedralBeeswaxMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4e3be,
      roughness: 0.46,
      metalness: 0.0,
      emissive: new THREE.Color(0x6e4414),
      emissiveIntensity: 0.30,
    })
  );

  // Load real Great Hall cathedral stone ashlar (`repeat(1, 1)` for true metric UVs!), acanthus capital frieze,
  // and Gothic filigree relief textures asynchronously onto our shared cathedral materials.
  const loadCathedralImage = (url: string | undefined, onLoaded: (img: HTMLImageElement) => void) => {
    if (!url) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) {
        if (fireTv.isFireTv) img.src = '';
        return;
      }
      onLoaded(img);
      if (fireTv.isFireTv) {
        img.src = '';
      }
      requestRender();
    };
    img.src = url;
  };

  loadCathedralImage(hallTextureUrls.gothicAshlarStone, (srcImg) => {
    const paleCanvas = buildWeatheredCotswoldCanvas(srcImg, 0.56, 0.88);
    if (!paleCanvas) return;
    const ashlarTex = trackTex(new THREE.CanvasTexture(paleCanvas));
    ashlarTex.colorSpace = THREE.SRGBColorSpace;
    ashlarTex.wrapS = THREE.RepeatWrapping;
    ashlarTex.wrapT = THREE.RepeatWrapping;
    ashlarTex.repeat.set(1, 1);
    ashlarTex.anisotropy = maxAniso;

    const ashlarBump = useCathedralBump ? buildCathedralBumpTexture(srcImg) : null;
    for (const mat of [
      cathedralAshlarMat,
      cathedralTrimStoneMat,
      cathedralRecessStoneMat,
      cathedralVaultRibStoneMat,
    ]) {
      mat.map = ashlarTex;
      if (ashlarBump && mat instanceof THREE.MeshStandardMaterial) {
        mat.bumpMap = ashlarBump;
      }
      mat.needsUpdate = true;
    }
    // Use ashlar fallback on filigree panel until/unless dedicated filigree stone finishes loading
    if (cathedralFiligreeMat.map === carvedCotswoldMaps.albedo) {
      cathedralFiligreeMat.map = ashlarTex;
      if (ashlarBump && cathedralFiligreeMat instanceof THREE.MeshStandardMaterial) {
        cathedralFiligreeMat.bumpMap = ashlarBump;
      }
      cathedralFiligreeMat.needsUpdate = true;
    }
  });

  loadCathedralImage(hallTextureUrls.gothicFlutedColumnStone, (srcImg) => {
    const sw = srcImg.naturalWidth || srcImg.width;
    const sh = srcImg.naturalHeight || srcImg.height;
    if (sw < 64 || sh < 64) return;
    const capRaw = document.createElement('canvas');
    capRaw.width = 512;
    capRaw.height = 256;
    const ccx = capRaw.getContext('2d');
    if (!ccx) return;
    const fy = Math.round(sh * 0.365);
    const fh = Math.max(16, Math.round(sh * 0.255));
    ccx.drawImage(srcImg, 0, fy, sw, fh, 0, 0, 512, 256);
    const gradedCap = buildWeatheredCotswoldCanvas(capRaw, 0.54, 0.94);
    const capCanvas = gradedCap ?? capRaw;
    if (gradedCap) {
      capRaw.width = 0;
      capRaw.height = 0;
    }
    const capTex = trackTex(new THREE.CanvasTexture(capCanvas));
    capTex.colorSpace = THREE.SRGBColorSpace;
    capTex.wrapS = THREE.RepeatWrapping;
    capTex.wrapT = THREE.ClampToEdgeWrapping;
    capTex.anisotropy = maxAniso;
    cathedralFoliateCapMat.map = capTex;
    if (useCathedralBump && cathedralFoliateCapMat instanceof THREE.MeshStandardMaterial) {
      const capBump = buildCathedralBumpTexture(capCanvas, THREE.ClampToEdgeWrapping);
      if (capBump) {
        cathedralFoliateCapMat.bumpMap = capBump;
        cathedralFoliateCapMat.bumpScale = 0.068;
      }
    }
    cathedralFoliateCapMat.needsUpdate = true;
  });

  loadCathedralImage(hallTextureUrls.gothicFiligreeStone, (srcImg) => {
    const filCanvas = buildWeatheredCotswoldCanvas(srcImg, 0.50, 0.94);
    if (!filCanvas) return;
    const filTex = trackTex(new THREE.CanvasTexture(filCanvas));
    filTex.colorSpace = THREE.SRGBColorSpace;
    filTex.wrapS = THREE.RepeatWrapping;
    filTex.wrapT = THREE.RepeatWrapping;
    filTex.repeat.set(1, 1);
    filTex.anisotropy = maxAniso;
    cathedralFiligreeMat.map = filTex;
    if (useCathedralBump && cathedralFiligreeMat instanceof THREE.MeshStandardMaterial) {
      const filBump = buildCathedralBumpTexture(srcImg);
      if (filBump) {
        cathedralFiligreeMat.bumpMap = filBump;
      }
    }
    cathedralFiligreeMat.needsUpdate = true;
  });

  const cathedralVaultOverrides: CathedralVaultMaterialOverrides = {
    ashlarMat: cathedralAshlarMat,
    trimStoneMat: cathedralTrimStoneMat,
    foliateCapMat: cathedralFoliateCapMat,
    finialMat: cathedralFinialMat,
    vaultRibStoneMat: cathedralVaultRibStoneMat,
    darkBronzeMat: cathedralDarkBronzeMat,
  };

  // True 3D Architectural Observatory Ribbed Dome Vault, Celestial Astrolabe Oculus Crown,
  // and Circular Carved-Stone Arena Parapet Balustrade & Beacon Colonnade (`r = 35.8..36.6m`)
  const observatoryVaultAndParapet = buildSubjectObservatoryVaultAndParapet3D({
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap: floorMicro.fallbackAlbedo,
    stoneBumpMap: isSoftwareVisuals || fireTv.isFireTv ? null : floorMicro.bump,
    isSoftwareGl: isSoftwareVisuals || fireTv.isFireTv,
    cathedralMaterials: cathedralVaultOverrides,
  });
  scene.add(observatoryVaultAndParapet);

  // Concentric inlaid brass distance rings across the full `23.5m`-radius walkable arena + walkway guidelines
  const staticFloorInlaysGroup = new THREE.Group();
  staticFloorInlaysGroup.name = 'ChamberStaticBrassInlays';
  scene.add(staticFloorInlaysGroup);

  const inlayBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe8bf70,
      roughness: 0.3,
      metalness: 0.82,
      emissive: new THREE.Color(0x4e3308),
      emissiveIntensity: 0.16,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const inlayFloorY = 0.008;
  for (const r of [5.2, 10.6, 16.8, 23.45]) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(r - 0.055, r + 0.055, fireTv.isFireTv ? 36 : 72)),
      inlayBrassMat
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = inlayFloorY;
    staticFloorInlaysGroup.add(ring);
  }

  // Symmetrical north & south brass walkway runners anchored cleanly into the mid-band of
  // the outer sigil bezel (`r = 2.18..2.34m`) and the `r = 10.6m` concentric ring (never slicing across the sigil!)
  const sigilOuterBezelR = 2.34;
  const sigilMidBezelR = 2.26;
  const runnerXAbs = 1.38;
  const runnerInnerZ = Math.sqrt(sigilMidBezelR * sigilMidBezelR - runnerXAbs * runnerXAbs);
  const runnerOuterZ = Math.sqrt(10.6 * 10.6 - runnerXAbs * runnerXAbs);
  const runnerSegLen = runnerOuterZ - runnerInnerZ;
  const runnerSegCenterZ = (runnerInnerZ + runnerOuterZ) * 0.5;
  const runnerSegGeo = trackGeo(new THREE.PlaneGeometry(0.07, runnerSegLen));
  for (const xOff of [-runnerXAbs, runnerXAbs]) {
    for (const zSign of [-1, 1]) {
      const runner = new THREE.Mesh(runnerSegGeo, inlayBrassMat);
      runner.rotation.x = -Math.PI * 0.5;
      runner.position.set(xOff, inlayFloorY - 0.0006, zSign * runnerSegCenterZ);
      staticFloorInlaysGroup.add(runner);
    }
  }

  // ============================================================================
  // 3. 10 SHARED-GEOMETRY HIGH-CRAFT 3D SUBJECT MONUMENTS AROUND FULL 360° PERIMETER
  // ============================================================================
  const landmarksGroup = buildSubjectPerimeterLandmarksGroup({
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap: floorMicro.fallbackAlbedo,
    stoneBumpMap: isSoftwareVisuals || fireTv.isFireTv ? null : floorMicro.bump,
    maxAnisotropy: maxAniso,
    isSoftwareGl: isSoftwareVisuals || fireTv.isFireTv,
    cathedralMaterials: cathedralVaultOverrides,
  });
  scene.add(landmarksGroup);

  const eePlasmaBindings: EeTeslaPlasmaBinding[] = [];
  if (subjectId === 'ee') {
    landmarksGroup.traverse((obj) => {
      const binding = obj.userData?.eeTeslaPlasmaSystem as
        | EeTeslaPlasmaBinding
        | undefined;
      if (binding) {
        eePlasmaBindings.push(binding);
      }
    });
  }

  const bigHistoryFireBindings: BigHistoryBrazierFireBinding[] = [];
  if (subjectId === 'bighistory') {
    landmarksGroup.traverse((obj) => {
      const binding = obj.userData?.bigHistoryFireSystem as
        | BigHistoryBrazierFireBinding
        | undefined;
      if (binding) {
        bigHistoryFireBindings.push(binding);
      }
    });
  }

  // ============================================================================
  // 4. CENTRAL FLOOR SIGIL (`(0, 0.011, 0m)`) + FLUSH INLAID BRASS MEDALLION + SHOCKWAVE
  // ============================================================================
  const sigilTex = trackTex(createCentralFloorSigilTexture(maxAniso));
  const sigilDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    })
  );
  const sigilDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.18, 48)), sigilDiscMat);
  sigilDisc.rotation.x = -Math.PI * 0.5;
  sigilDisc.position.set(CHAMBER_SIGIL_X, 0.011, CHAMBER_SIGIL_Z);
  scene.add(sigilDisc);

  // Flush inlaid double-band antique-brass medallion border (replaces raised 8.7cm pipe torus
  // so Odysseus's boots & robe glide smoothly over the floor inlay with zero clipping!)
  const sigilSegs = fireTv.isFireTv ? 48 : 72;
  const sigilBezelOuter = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.18, sigilOuterBezelR, sigilSegs)),
    inlayBrassMat
  );
  sigilBezelOuter.rotation.x = -Math.PI * 0.5;
  sigilBezelOuter.position.set(CHAMBER_SIGIL_X, inlayFloorY, CHAMBER_SIGIL_Z);

  const sigilBezelInner = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(2.05, 2.1, sigilSegs)),
    inlayBrassMat
  );
  sigilBezelInner.rotation.x = -Math.PI * 0.5;
  sigilBezelInner.position.set(CHAMBER_SIGIL_X, inlayFloorY, CHAMBER_SIGIL_Z);
  staticFloorInlaysGroup.add(sigilBezelOuter, sigilBezelInner);

  const shockwaveMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const shockwaveRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.1, 0.08, 10, 48)),
    shockwaveMat
  );
  shockwaveRing.rotation.x = Math.PI * 0.5;
  shockwaveRing.position.set(CHAMBER_SIGIL_X, 0.08, CHAMBER_SIGIL_Z);
  shockwaveRing.visible = false;
  scene.add(shockwaveRing);

  // ============================================================================
  // 5. TRUE IN-WORLD 3D SUBTOPIC MONOLITH DECK + DISTANT GLIMMER SHRINE (`z = -11.6m`)
  // ============================================================================
  const monolithDeck = createChamber3DMonolithDeck({
    accentHex: palette.accentHex,
    secondaryHex: palette.secondaryHex,
    nodes: cardWorldNodes,
    items: cardsData,
    maxAnisotropy: maxAniso,
    isSoftwareGl,
  });
  scene.add(monolithDeck.group);

  let cardSpinQuats: readonly Quat[] = cardWorldNodes.map(() => ({ x: 0, y: 0, z: 0, w: 1 }));
  let cardFocusedIndex = 0;
  let cardHoveredIndex = -1;
  let cardGrabbedIndex = -1;

  const ribbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf3c979,
      roughness: 0.24,
      metalness: 0.65,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: navState.conjureState === 'conjured' ? 0.72 : 0,
      depthWrite: false,
    })
  );
  if (cardWorldNodes.length >= 2) {
    const curvePts = cardWorldNodes.map(
      (n, idx) =>
        new THREE.Vector3(
          n.worldX,
          0.32 + Math.sin(idx * 1.15) * 0.04,
          n.worldZ
        )
    );
    const catmull = new THREE.CatmullRomCurve3(curvePts);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(catmull, 48, 0.022, 8, false));
    const ribbonMesh = new THREE.Mesh(tubeGeo, ribbonMat);
    scene.add(ribbonMesh);
  }

  const starTex = trackTex(createStarGlowTexture());
  const glimmerGroup = new THREE.Group();
  const shrineCenterZ = CHAMBER_CARD_ARC_CENTER_Z - CHAMBER_CARD_ARC_RADIUS_M; // -11.6m
  glimmerGroup.position.set(CHAMBER_CARD_ARC_CENTER_X, CHAMBER_CARD_ARC_CENTER_Y + 0.35, shrineCenterZ);
  scene.add(glimmerGroup);

  const shrineIconTex = trackTex(createPortalNeonIconTexture(palette.iconId, maxAniso));
  const shrineIconMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shrineIconTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const shrineIconPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.32, 1.32)),
    shrineIconMat
  );
  glimmerGroup.add(shrineIconPlane);

  interface GlimmerStarSpec {
    sprite: THREE.Sprite;
    mat: THREE.SpriteMaterial;
    orbitX: number;
    orbitY: number;
    orbitZ: number;
    phase: number;
    speed: number;
    targetNode: ChamberCardWorldNode;
  }
  const glimmerStars: GlimmerStarSpec[] = [];
  const starCount = 18;
  for (let i = 0; i < starCount; i++) {
    const isCyan = i % 3 === 0;
    const sMat = trackMat(
      new THREE.SpriteMaterial({
        map: starTex,
        color: isCyan ? 0x67e8f9 : 0xfde68a,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const sp = new THREE.Sprite(sMat);
    const scale = 0.32 + (i % 4) * 0.1;
    sp.scale.set(scale, scale, 1);
    const u = (i / (starCount - 1)) * 2 - 1;
    const orbitX = u * 1.72;
    const orbitY = Math.sin(i * 1.7) * 0.48;
    const orbitZ = Math.cos(i * 1.3) * 0.42;
    sp.position.set(orbitX, orbitY, orbitZ);
    glimmerGroup.add(sp);
    glimmerStars.push({
      sprite: sp,
      mat: sMat,
      orbitX,
      orbitY,
      orbitZ,
      phase: i * 0.85,
      speed: 1.1 + (i % 5) * 0.22,
      targetNode: cardWorldNodes[i % cardWorldNodes.length],
    });
  }

  // ============================================================================
  // 6. FREESTANDING TWO-SIDED HIGH-GOTHIC CATHEDRAL RETURN PORTAL (`(0, 0, +13.2m)`)
  //    Matches the Great Hall's soaring Cotswold-limestone cathedral grandeur:
  //    clustered 9-shaft buttress piers + real Great Hall foliate capitals +
  //    openwork pinnacle tabernacles + deep 3-order recessed pointed-arch splay +
  //    carved trefoil arch cusps + steep crocketed Wimperg gable + 12-spoke rose
  //    window + blind lancet niches + real sculpted Great Hall gable & fleuron
  //    finials + 4 live flickering forged Gothic wall sconces + apse portal veil!
  // ============================================================================
  const returnArchGroup = new THREE.Group();
  returnArchGroup.position.set(CHAMBER_RETURN_ARCH_X, 0, CHAMBER_RETURN_ARCH_Z);
  scene.add(returnArchGroup);

  const moltenGoldRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf3c979,
      roughness: 0.22,
      metalness: 0.86,
      emissive: new THREE.Color(0xb86e14),
      emissiveIntensity: 0.44,
    })
  );
  const roseGlassGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd27d,
      roughness: 0.24,
      metalness: 0.12,
      emissive: new THREE.Color(0xe69528),
      emissiveIntensity: 0.82,
      side: THREE.DoubleSide,
    })
  );

  // Exact Great Hall Cubic-Bezier Pointed Gothic Arch sampler matching `traceRoundedGothicArchPath`
  const sampleCathedralArchCurve = (
    halfW: number,
    springY: number,
    apexY: number,
    stepsPerHalf: number
  ): THREE.Vector2[] => {
    const rise = apexY - springY;
    const ctrl1Y = springY + rise * 0.42;
    const ctrl2X = halfW * 0.48;
    const ctrl2Y = springY + rise * 0.70;
    const evalCubic = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number,
      t: number
    ): THREE.Vector2 => {
      const u = 1 - t;
      const u2 = u * u;
      const t2 = t * t;
      return new THREE.Vector2(
        u2 * u * x0 + 3 * u2 * t * x1 + 3 * u * t2 * x2 + t2 * t * x3,
        u2 * u * y0 + 3 * u2 * t * y1 + 3 * u * t2 * y2 + t2 * t * y3
      );
    };
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= stepsPerHalf; i++) {
      pts.push(
        evalCubic(-halfW, springY, -halfW, ctrl1Y, -ctrl2X, ctrl2Y, 0, apexY, i / stepsPerHalf)
      );
    }
    for (let i = 1; i <= stepsPerHalf; i++) {
      pts.push(
        evalCubic(0, apexY, ctrl2X, ctrl2Y, halfW, ctrl1Y, halfW, springY, i / stepsPerHalf)
      );
    }
    return pts;
  };

  const portalHalfW = 1.34;
  const portalSpringY = 2.66;
  const portalApexY = 4.40;
  const portalEaveY = 4.76;
  const portalGableApexY = 7.18;
  const portalOuterHalfW = 2.42;
  const portalLowPoly = isSoftwareVisuals || fireTv.isFireTv;
  const innerArchPts = sampleCathedralArchCurve(portalHalfW, portalSpringY, portalApexY, 16);
  const midArchPts = sampleCathedralArchCurve(
    portalHalfW + 0.14,
    portalSpringY,
    portalApexY + 0.15,
    16
  );
  const hoodArchPts = sampleCathedralArchCurve(
    portalHalfW + 0.30,
    portalSpringY,
    portalApexY + 0.30,
    16
  );

  // 1. Stepped Sculpted Cotswold Limestone Threshold Dais & Inlaid Brass Runner (`y = 0 .. 0.055m`)
  const thresholdLower = new THREE.Mesh(
    trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(5.58, 0.045, 1.88))),
    cathedralAshlarMat
  );
  thresholdLower.position.set(0, 0.0225, 0);
  thresholdLower.receiveShadow = !isSoftwareVisuals;

  const thresholdUpper = new THREE.Mesh(
    trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(3.48, 0.032, 1.44))),
    cathedralTrimStoneMat
  );
  thresholdUpper.position.set(0, 0.052, 0);
  thresholdUpper.receiveShadow = !isSoftwareVisuals;

  const thresholdBrassStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.64, 0.016, 0.11)),
    cathedralAntiqueBrassMat
  );
  thresholdBrassStrip.position.set(0, 0.070, 0);
  returnArchGroup.add(thresholdLower, thresholdUpper, thresholdBrassStrip);

  // 2. Clustered 9-Part High-Gothic Cathedral Buttress Jamb Piers (`x = ±2.05m`, aligned 1-to-1 with colliders!)
  //    Crowned with real Great Hall Ornate Foliate Capitals & Openwork Gothic Pinnacle Tabernacles + Fleuron Finials!
  const pierPlinth1Geo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(1.44, 0.20, 1.54)));
  const pierPlinth2Geo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(1.26, 0.18, 1.36)));
  const pierPlinth3Geo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.56, 0.64, 0.18, 8))
  );
  // Shafts terminate cleanly at `y = 3.80m` right inside the astragal necking of the blooming foliate bell capital!
  const pierShaftH = 3.24;
  const pierShaftMidY = 0.56 + pierShaftH * 0.5;
  const pierCoreGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.43, 0.46, pierShaftH, 8))
  );
  const majorColGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.145, 0.155, pierShaftH, portalLowPoly ? 8 : 12))
  );
  const nookColGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.088, 0.095, pierShaftH, 8))
  );
  const pierCollarGeo = trackGeo(new THREE.TorusGeometry(0.60, 0.042, 8, 24));
  // Continuous 360° brass annulet bands (`r = 0.615m`) wrapping cleanly around ALL 9 clustered shafts (zero broken bars!)
  const pierShaftBandGeo = trackGeo(new THREE.TorusGeometry(0.615, 0.034, 8, 28));
  const pierAbacusLowerGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(1.22, 0.12, 1.26)));
  const pierAbacusUpperGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(1.40, 0.14, 1.54)));
  const pierAbacusBrassGeo = trackGeo(new THREE.BoxGeometry(1.44, 0.044, 1.58));

  // Openwork Gothic Corner Pinnacle Tabernacle Geometries (`y = 4.89 .. 7.50m`, seated strictly above abacusBrass!)
  const pinPlinthGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.86, 0.20, 0.86)));
  const pinCoreGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.40, 0.76, 0.40)));
  const pinCornerShaftGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.064, 0.068, 0.76, 8))
  );
  const pinMiniRingGeo = trackGeo(new THREE.TorusGeometry(0.084, 0.020, 6, 12));
  const pinCorniceGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.94, 0.14, 0.94)));
  const pinBrassBandGeo = trackGeo(new THREE.BoxGeometry(0.98, 0.042, 0.98));
  const pinSpireGeo = trackGeo(
    applyMetricCylinderUvs(new THREE.CylinderGeometry(0.070, 0.34, 0.80, 8))
  );

  // Real Great Hall sculpted capital + fleuron finial geometries
  const portalPierCapitalGeo = trackGeo(createOrnateGothicPierCapitalGeometry(portalLowPoly));
  const portalPinnacleFinialGeo = trackGeo(createSculptedGothicFleuronFinialGeometry(portalLowPoly));
  const portalGableFinialGeo = trackGeo(createSculptedGothicGableFinialGeometry(portalLowPoly));

  for (const side of [-1, 1] as const) {
    const jx = side * CHAMBER_PORTAL_JAMB_OFFSET_X_M;
    const pier = new THREE.Group();
    pier.position.set(jx, 0, 0);

    const p1 = new THREE.Mesh(pierPlinth1Geo, cathedralAshlarMat);
    p1.position.y = 0.10;
    const p2 = new THREE.Mesh(pierPlinth2Geo, cathedralTrimStoneMat);
    p2.position.y = 0.29;
    const p3 = new THREE.Mesh(pierPlinth3Geo, cathedralAshlarMat);
    p3.position.y = 0.47;
    p3.rotation.y = Math.PI / 8;

    const baseCollar = new THREE.Mesh(pierCollarGeo, cathedralAntiqueBrassMat);
    baseCollar.rotation.x = Math.PI * 0.5;
    baseCollar.position.y = 0.56;

    const core = new THREE.Mesh(pierCoreGeo, cathedralAshlarMat);
    core.position.y = pierShaftMidY;
    core.rotation.y = Math.PI / 8;
    core.castShadow = !isSoftwareVisuals;
    core.receiveShadow = !isSoftwareVisuals;

    // 4 proud cardinal half-columns + 4 diagonal Gothic nook-colonnettes (`max radius = 0.595m`)
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2;
      const majorCol = new THREE.Mesh(majorColGeo, cathedralTrimStoneMat);
      majorCol.position.set(Math.cos(ca) * 0.445, pierShaftMidY, Math.sin(ca) * 0.445);
      pier.add(majorCol);

      const da = ca + Math.PI * 0.25;
      const nookCol = new THREE.Mesh(nookColGeo, cathedralTrimStoneMat);
      nookCol.position.set(Math.cos(da) * 0.395, pierShaftMidY, Math.sin(da) * 0.395);
      pier.add(nookCol);
    }

    // 2 continuous 360° molded antique-brass shaft-band annulets binding all 9 clustered shafts cleanly
    for (const bandY of [1.54, 2.86]) {
      const band = new THREE.Mesh(pierShaftBandGeo, cathedralAntiqueBrassMat);
      band.rotation.x = Math.PI * 0.5;
      band.position.y = bandY;
      pier.add(band);
    }

    // Real Great Hall Ornate High-Gothic Foliate Bell Capital (`y = 3.74 .. 4.58m`) blooming cleanly from all 9 shafts!
    const foliateCap = new THREE.Mesh(portalPierCapitalGeo, cathedralFoliateCapMat);
    foliateCap.position.set(0, 3.74, 0);
    foliateCap.scale.set(1.12, 0.78, 0.90);

    // Non-coplanar stepped capital abacus + proud brass capping (`y = 4.846..4.890m`, 4cm clear above eaveCornice top!)
    const abacusLow = new THREE.Mesh(pierAbacusLowerGeo, cathedralTrimStoneMat);
    abacusLow.position.y = 4.59;
    const abacusHigh = new THREE.Mesh(pierAbacusUpperGeo, cathedralAshlarMat);
    abacusHigh.position.y = 4.75;
    const abacusBrass = new THREE.Mesh(pierAbacusBrassGeo, cathedralAntiqueBrassMat);
    abacusBrass.position.y = 4.868;

    // Soaring Openwork Gothic Corner Pinnacle Tabernacle (`x_world = ±2.12m`, bottom seated cleanly at `y = 4.890m`)
    const pinnacle = new THREE.Group();
    pinnacle.position.set(side * 0.07, 4.892, 0);
    const pinPlinth = new THREE.Mesh(pinPlinthGeo, cathedralAshlarMat);
    pinPlinth.position.y = 0.10;
    const pinCore = new THREE.Mesh(pinCoreGeo, cathedralRecessStoneMat);
    pinCore.position.y = 0.58;
    pinnacle.add(pinPlinth, pinCore);

    for (const [cx, cz] of [
      [-0.30, -0.30],
      [0.30, -0.30],
      [-0.30, 0.30],
      [0.30, 0.30],
    ] as const) {
      const shaft = new THREE.Mesh(pinCornerShaftGeo, cathedralTrimStoneMat);
      shaft.position.set(cx, 0.58, cz);
      const ring = new THREE.Mesh(pinMiniRingGeo, cathedralAntiqueBrassMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(cx, 0.58, cz);
      pinnacle.add(shaft, ring);
    }

    const pinCornice = new THREE.Mesh(pinCorniceGeo, cathedralTrimStoneMat);
    pinCornice.position.y = 1.03;
    const pinBrass = new THREE.Mesh(pinBrassBandGeo, cathedralAntiqueBrassMat);
    pinBrass.position.y = 1.12;
    const pinSpire = new THREE.Mesh(pinSpireGeo, cathedralTrimStoneMat);
    pinSpire.position.y = 1.54;
    pinSpire.rotation.y = Math.PI / 8;

    // Real Great Hall Sculpted Cotswold-Limestone Fleuron Finial crowning each corner pinnacle!
    const pinFinial = new THREE.Mesh(portalPinnacleFinialGeo, cathedralFinialMat);
    pinFinial.position.y = 1.91;
    pinFinial.scale.setScalar(0.70);
    pinnacle.add(pinCornice, pinBrass, pinSpire, pinFinial);

    pier.add(p1, p2, p3, baseCollar, core, foliateCap, abacusLow, abacusHigh, abacusBrass, pinnacle);
    returnArchGroup.add(pier);
  }

  // 3. Order 0 — Core Two-Sided Gothic Pointed-Arch Wall & Steep Soaring High-Gothic Wimperg Gable
  //    Gable triangle springs cleanly from `x = ±1.72m` (seated into the inner face of both corner pinnacles
  //    so ZERO diagonal gable coping slices through the open pinnacle lanterns!)
  const portalGableBaseHalfW = 1.72;
  const archFacadeShape = new THREE.Shape();
  archFacadeShape.moveTo(-portalHalfW, portalSpringY);
  archFacadeShape.lineTo(-portalOuterHalfW, portalSpringY);
  archFacadeShape.lineTo(-portalOuterHalfW, portalEaveY);
  archFacadeShape.lineTo(-portalGableBaseHalfW, portalEaveY);
  archFacadeShape.lineTo(0, portalGableApexY);
  archFacadeShape.lineTo(portalGableBaseHalfW, portalEaveY);
  archFacadeShape.lineTo(portalOuterHalfW, portalEaveY);
  archFacadeShape.lineTo(portalOuterHalfW, portalSpringY);
  archFacadeShape.lineTo(portalHalfW, portalSpringY);
  for (let i = innerArchPts.length - 2; i >= 0; i--) {
    archFacadeShape.lineTo(innerArchPts[i].x, innerArchPts[i].y);
  }
  archFacadeShape.closePath();

  const rawArchFacadeGeo = new THREE.ExtrudeGeometry(archFacadeShape, {
    depth: 1.04,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  rawArchFacadeGeo.translate(0, 0, -0.52);
  const archFacadeGeo = trackGeo(applyCardinalBoxStoneUvs(rawArchFacadeGeo));
  const archFacadeMesh = new THREE.Mesh(archFacadeGeo, cathedralAshlarMat);
  archFacadeMesh.castShadow = !isSoftwareVisuals;
  archFacadeMesh.receiveShadow = !isSoftwareVisuals;
  returnArchGroup.add(archFacadeMesh);

  // Order 1 — Proud Outer Stepped Gothic Pointed-Arch Surround Reveal on BOTH Front (`-Z`) & Rear (`+Z`) Faces
  const outerRevealHalfW = 1.54;
  const outerRevealApexY = 4.60;
  const outerRevealPts = sampleCathedralArchCurve(
    outerRevealHalfW,
    portalSpringY,
    outerRevealApexY,
    14
  );
  const outerRevealShape = new THREE.Shape();
  outerRevealShape.moveTo(-1.96, 0.04);
  outerRevealShape.lineTo(-outerRevealHalfW, 0.04);
  outerRevealShape.lineTo(-outerRevealHalfW, portalSpringY);
  for (let i = 1; i < outerRevealPts.length; i++) {
    outerRevealShape.lineTo(outerRevealPts[i].x, outerRevealPts[i].y);
  }
  outerRevealShape.lineTo(outerRevealHalfW, 0.04);
  outerRevealShape.lineTo(1.96, 0.04);
  outerRevealShape.lineTo(1.96, portalEaveY - 0.06);
  outerRevealShape.lineTo(-1.96, portalEaveY - 0.06);
  outerRevealShape.closePath();

  const rawOuterRevealGeo = new THREE.ExtrudeGeometry(outerRevealShape, {
    depth: 0.16,
    bevelEnabled: !portalLowPoly,
    bevelThickness: 0.024,
    bevelSize: 0.022,
    bevelSegments: 1,
  });
  rawOuterRevealGeo.translate(0, 0, -0.08);
  const outerRevealGeo = trackGeo(applyCardinalBoxStoneUvs(rawOuterRevealGeo));

  for (const zSign of [-1, 1] as const) {
    const revealMesh = new THREE.Mesh(outerRevealGeo, cathedralTrimStoneMat);
    revealMesh.position.z = zSign * 0.60;
    revealMesh.receiveShadow = !isSoftwareVisuals;
    returnArchGroup.add(revealMesh);
  }

  // 4. Stepped Horizontal Eave Cornice, Dentil Corbel Frieze, & Steep Crocketed Wimperg Gable Copings
  //    Spans `y = 4.67..4.85m, z = ±0.74m` — cleanly recessed 3cm inside pier abacusHigh (`z = ±0.77`) and
  //    4cm below abacusBrass top (`y = 4.89m`) for ZERO mobile depth-buffer Z-fighting!
  const eaveCornice = new THREE.Mesh(
    trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(portalOuterHalfW * 2 + 0.50, 0.18, 1.48))),
    cathedralTrimStoneMat
  );
  eaveCornice.position.set(0, portalEaveY, 0);

  const eaveBrassFillet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(portalOuterHalfW * 2 + 0.42, 0.044, 1.38)),
    cathedralAntiqueBrassMat
  );
  eaveBrassFillet.position.set(0, portalEaveY - 0.114, 0);
  returnArchGroup.add(eaveCornice, eaveBrassFillet);

  // Carved stone dentil corbel blocks beneath both front & rear eave cornices
  const dentilGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.14, 0.11, 0.14)));
  for (const zSign of [-1, 1] as const) {
    for (let di = -6; di <= 6; di++) {
      const dentil = new THREE.Mesh(dentilGeo, cathedralTrimStoneMat);
      dentil.position.set(di * 0.34, portalEaveY - 0.18, zSign * 0.68);
      returnArchGroup.add(dentil);
    }
  }

  // Recessed Gothic Filigree Gable Tympanum Panels on BOTH front (`-Z`) & rear (`+Z`) steep gable triangles
  const tympanumShape = new THREE.Shape();
  tympanumShape.moveTo(-(portalGableBaseHalfW - 0.12), portalEaveY + 0.12);
  tympanumShape.lineTo(portalGableBaseHalfW - 0.12, portalEaveY + 0.12);
  tympanumShape.lineTo(0, portalGableApexY - 0.26);
  tympanumShape.closePath();
  const rawTympanumGeo = new THREE.ShapeGeometry(tympanumShape);
  const tympUv = rawTympanumGeo.attributes.uv;
  for (let i = 0; i < tympUv.count; i++) {
    tympUv.setXY(i, tympUv.getX(i) * 0.42, tympUv.getY(i) * 0.42);
  }
  tympUv.needsUpdate = true;
  const tympanumGeo = trackGeo(rawTympanumGeo);
  for (const zSign of [-1, 1] as const) {
    const tymp = new THREE.Mesh(tympanumGeo, cathedralFiligreeMat);
    tymp.position.z = zSign * 0.574;
    returnArchGroup.add(tymp);
  }

  // Steep raking moulded limestone gable coping beams (`±1.72m -> apex 7.18m`, ~55° High-Gothic Wimperg!)
  // + graceful outward-curling sculpted stone Gothic leaf crockets!
  const gableDx = portalGableBaseHalfW;
  const gableDy = portalGableApexY - portalEaveY;
  const gableSlopeLen = Math.hypot(gableDx, gableDy) + 0.08;
  const gableSlopeAng = Math.atan2(gableDy, gableDx);
  const gableCopingGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(gableSlopeLen, 0.19, 1.32)));
  const gableInnerMoldGeo = trackGeo(
    applyMetricBoxUvs(new THREE.BoxGeometry(gableSlopeLen - 0.16, 0.095, 1.20))
  );
  const gableGoldTrimGeo = trackGeo(new THREE.BoxGeometry(gableSlopeLen - 0.22, 0.042, 1.16));

  // Graceful outward-curling carved Gothic foliate crocket leaf (swept curved stem + curled bud tip!)
  const crocketCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.025, 0.12, 0),
    new THREE.Vector3(0.095, 0.21, 0),
    new THREE.Vector3(0.13, 0.17, 0),
  ]);
  const crocketLeafGeo = trackGeo(new THREE.TubeGeometry(crocketCurve, 8, 0.048, 6, false));

  for (const side of [-1, 1] as const) {
    const midX = side * (gableDx * 0.5);
    const midY = portalEaveY + gableDy * 0.5 + 0.05;

    const coping = new THREE.Mesh(gableCopingGeo, cathedralTrimStoneMat);
    coping.position.set(midX, midY, 0);
    coping.rotation.z = -side * gableSlopeAng;

    const innerMold = new THREE.Mesh(gableInnerMoldGeo, cathedralAshlarMat);
    innerMold.position.set(midX, midY - 0.12, 0);
    innerMold.rotation.z = -side * gableSlopeAng;

    const gTrim = new THREE.Mesh(gableGoldTrimGeo, cathedralAntiqueBrassMat);
    gTrim.position.set(midX, midY - 0.175, 0);
    gTrim.rotation.z = -side * gableSlopeAng;

    returnArchGroup.add(coping, innerMold, gTrim);

    // 5 graceful outward-curling Gothic leaf crockets climbing each steep gable slope (`10` total!)
    for (let ci = 0; ci < 5; ci++) {
      const frac = 0.22 + (ci / 4) * 0.64;
      const cx = side * gableDx * (1 - frac);
      const cy = portalEaveY + gableDy * frac + 0.12;
      for (const cz of [-0.42, 0.42] as const) {
        const crocket = new THREE.Mesh(crocketLeafGeo, cathedralTrimStoneMat);
        crocket.position.set(cx, cy, cz);
        const cScale = 1.0 - frac * 0.15;
        crocket.scale.setScalar(cScale);
        crocket.rotation.set(0, side < 0 ? Math.PI : 0, -0.28);
        returnArchGroup.add(crocket);
      }
    }
  }

  // Real Great Hall Sculpted Cotswold-Limestone Gothic Gable Finial (`height = 1.24m`, reaching ~8.52m overall!)
  const gableApexFinial = new THREE.Mesh(portalGableFinialGeo, cathedralFinialMat);
  gableApexFinial.position.set(0, portalGableApexY + 0.10, 0);
  gableApexFinial.scale.setScalar(1.24);
  returnArchGroup.add(gableApexFinial);

  // 5. Swept 3-Order Pointed Archivolts, Carved Stone Trefoil Arch Cusps, Monumental 12-Spoke Rose Window,
  //    & Twin Flanking Blind Gothic Lancet Niches on BOTH Front (`-Z`) & Rear (`+Z`) Faces!
  const buildArchMoldCurve = (pts: THREE.Vector2[], baseY: number) =>
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(pts[0].x, baseY, 0),
        new THREE.Vector3(pts[0].x, (baseY + pts[0].y) * 0.5, 0),
        ...pts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
        new THREE.Vector3(pts[pts.length - 1].x, (baseY + pts[pts.length - 1].y) * 0.5, 0),
        new THREE.Vector3(pts[pts.length - 1].x, baseY, 0),
      ],
      false,
      'centripetal',
      0.15
    );

  const goldArchMoldGeo = trackGeo(
    new THREE.TubeGeometry(buildArchMoldCurve(innerArchPts, 0.06), 52, 0.052, 8, false)
  );
  const midStoneArchivoltGeo = trackGeo(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(buildArchMoldCurve(midArchPts, 0.06), 52, 0.084, 8, false),
      10.2,
      0.084
    )
  );
  const outerHoodMoldGeo = trackGeo(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          hoodArchPts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
          false,
          'centripetal',
          0.15
        ),
        36,
        0.096,
        8,
        false
      ),
      5.8,
      0.096
    )
  );
  const hoodLabelStopGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.20, 0.14, 0.18)));

  // Delicate carved stone Gothic foil cusps hugging the upper pointed arch soffit (`y = 3.35 .. 4.25m`)
  const cuspBudGeo = trackGeo(new THREE.ConeGeometry(0.078, 0.16, 6));
  const cuspIndices = [7, 11, 14, 18, 21, 25];

  // Monumental 12-Spoke Carved Gothic Rose Window Medallion (`r = 0.46m` at `y = 5.62m`)
  const roseStoneFrameGeo = trackGeo(
    applyMetricTubeUvs(new THREE.TorusGeometry(0.46, 0.060, 10, 32), 2 * Math.PI * 0.46, 0.060)
  );
  const roseGlassDiscGeo = trackGeo(new THREE.CircleGeometry(0.415, 28));
  const roseBrassOuterGeo = trackGeo(new THREE.TorusGeometry(0.38, 0.024, 8, 28));
  const roseBrassInnerGeo = trackGeo(new THREE.TorusGeometry(0.165, 0.022, 8, 20));
  const roseCenterBossGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.086, 0.068, 12));
  roseCenterBossGeo.rotateX(Math.PI * 0.5);
  const roseSpokeGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.023, 0.038));
  const rosePetalRingGeo = trackGeo(new THREE.TorusGeometry(0.058, 0.014, 6, 12));

  // Twin Flanking Pointed Blind Gothic Lancet Niches (`x = ±0.88m, y = 4.90 .. 5.44m`) nested cleanly inside steep gable
  const blindLancetPts = sampleCathedralArchCurve(0.18, 5.18, 5.44, 8);
  const blindPocketShape = new THREE.Shape();
  blindPocketShape.moveTo(-0.18, 4.90);
  for (const pt of blindLancetPts) {
    blindPocketShape.lineTo(pt.x, pt.y);
  }
  blindPocketShape.lineTo(0.18, 4.90);
  blindPocketShape.closePath();
  const blindPocketGeo = trackGeo(new THREE.ShapeGeometry(blindPocketShape, 10));
  const blindFrameGeo = trackGeo(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(buildArchMoldCurve(blindLancetPts, 4.90), 24, 0.034, 6, false),
      1.9,
      0.034
    )
  );
  const blindSillGeo = trackGeo(applyMetricBoxUvs(new THREE.BoxGeometry(0.44, 0.062, 0.11)));

  for (const zSign of [-1, 1] as const) {
    const goldMold = new THREE.Mesh(goldArchMoldGeo, moltenGoldRimMat);
    goldMold.position.z = zSign * 0.54;

    const midArchivolt = new THREE.Mesh(midStoneArchivoltGeo, cathedralTrimStoneMat);
    midArchivolt.position.z = zSign * 0.65;

    const stoneHood = new THREE.Mesh(outerHoodMoldGeo, cathedralTrimStoneMat);
    stoneHood.position.z = zSign * 0.72;

    for (const xSide of [-1, 1] as const) {
      const stop = new THREE.Mesh(hoodLabelStopGeo, cathedralTrimStoneMat);
      stop.position.set(xSide * (portalHalfW + 0.30), portalSpringY - 0.02, zSign * 0.72);
      returnArchGroup.add(stop);
    }

    // Gothic arch foil cusps pointing gently inward toward the arch center
    for (const ci of cuspIndices) {
      const pt = innerArchPts[ci];
      if (!pt) continue;
      const toCenter = new THREE.Vector2(-pt.x, portalSpringY + 0.45 - pt.y).normalize();
      const cusp = new THREE.Mesh(cuspBudGeo, cathedralTrimStoneMat);
      cusp.position.set(pt.x + toCenter.x * 0.05, pt.y + toCenter.y * 0.05, zSign * 0.44);
      cusp.rotation.z = Math.atan2(toCenter.y, toCenter.x) - Math.PI * 0.5;
      returnArchGroup.add(cusp);
    }

    // Monumental 12-Spoke Carved Gothic Rose Window Medallion centered in the soaring gable
    const rosette = new THREE.Group();
    rosette.position.set(0, 5.62, zSign * 0.602);
    const glassDisc = new THREE.Mesh(roseGlassDiscGeo, roseGlassGlowMat);
    glassDisc.position.z = -zSign * 0.014;
    rosette.add(
      new THREE.Mesh(roseStoneFrameGeo, cathedralTrimStoneMat),
      glassDisc,
      new THREE.Mesh(roseBrassOuterGeo, cathedralAntiqueBrassMat),
      new THREE.Mesh(roseBrassInnerGeo, cathedralAntiqueBrassMat),
      new THREE.Mesh(roseCenterBossGeo, cathedralAntiqueBrassMat)
    );
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(roseSpokeGeo, cathedralAntiqueBrassMat);
      sp.rotation.z = (s * Math.PI) / 6;
      rosette.add(sp);
    }
    if (!portalLowPoly) {
      for (let p = 0; p < 12; p++) {
        const pa = (p / 12) * Math.PI * 2 + Math.PI / 12;
        const petal = new THREE.Mesh(rosePetalRingGeo, cathedralTrimStoneMat);
        petal.position.set(Math.cos(pa) * 0.278, Math.sin(pa) * 0.278, zSign * 0.012);
        rosette.add(petal);
      }
    }

    // Twin Flanking Pointed Blind Gothic Lancet Niches
    for (const xSide of [-1, 1] as const) {
      const nicheX = xSide * 0.88;
      const pocket = new THREE.Mesh(blindPocketGeo, cathedralRecessStoneMat);
      pocket.position.set(nicheX, 0, zSign * 0.590);
      const frame = new THREE.Mesh(blindFrameGeo, cathedralTrimStoneMat);
      frame.position.set(nicheX, 0, zSign * 0.608);
      const sill = new THREE.Mesh(blindSillGeo, cathedralTrimStoneMat);
      sill.position.set(nicheX, 4.89, zSign * 0.608);
      returnArchGroup.add(pocket, frame, sill);
    }

    returnArchGroup.add(goldMold, midArchivolt, stoneHood, rosette);
  }

  // 6. 4 Real Great Hall Forged Wrought-Iron & Antique-Brass Gothic Wall Sconces with Live Flickering Flames!
  //    Mounted symmetrically on BOTH front (`-Z`) & rear (`+Z`) clustered pier cardinal shafts (`x = ±2.05m, y = 2.26m`)
  const portalSconceGeos = createGothicWallSconceGeometries(portalLowPoly, true);
  trackGeo(portalSconceGeos.ironGeo);
  trackGeo(portalSconceGeos.brassGeo);
  trackGeo(portalSconceGeos.waxGeo);

  const liveChamberFlameTex = trackTex(createLiveChamberCandleFlameTexture());
  const liveChamberFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: liveChamberFlameTex,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      toneMapped: true,
      side: THREE.FrontSide,
    })
  );
  const portalFlameGeo = trackGeo(createSculptedTeardropFlameGeometry(portalLowPoly));
  const warmCandleHaloTex = trackTex(createWarmCandleHaloTexture());
  const portalSconceFlames: Array<{
    flame: THREE.Mesh;
    halo: THREE.Sprite;
    baseScale: number;
    phase: number;
  }> = [];

  const sconceScale = 1.06;
  let sconceIdx = 0;
  for (const zSign of [-1, 1] as const) {
    for (const xSide of [-1, 1] as const) {
      const sconceMount = new THREE.Group();
      // Front/rear cardinal half-column surface sits at `z = ±0.595m`; contoured saddle hugs flush!
      sconceMount.position.set(xSide * CHAMBER_PORTAL_JAMB_OFFSET_X_M, 2.26, zSign * 0.605);
      // Local `+X` extends outward from the plaque -> `+PI/2` aims `-Z` (front), `-PI/2` aims `+Z` (rear)
      sconceMount.rotation.y = zSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      sconceMount.scale.setScalar(sconceScale);

      sconceMount.add(
        new THREE.Mesh(portalSconceGeos.ironGeo, cathedralWroughtIronMat),
        new THREE.Mesh(portalSconceGeos.brassGeo, cathedralAntiqueBrassMat),
        new THREE.Mesh(portalSconceGeos.waxGeo, cathedralBeeswaxMat)
      );

      const fOff = portalSconceGeos.flameOffset;
      const flameMesh = new THREE.Mesh(portalFlameGeo, liveChamberFlameMat);
      flameMesh.position.set(fOff.x, fOff.y, fOff.z);
      flameMesh.renderOrder = 3;
      flameMesh.userData.dynamic = true;
      sconceMount.add(flameMesh);

      const haloMat = trackMat(
        new THREE.SpriteMaterial({
          map: warmCandleHaloTex,
          transparent: true,
          opacity: 0.36,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: true,
        })
      );
      const haloSprite = new THREE.Sprite(haloMat);
      // Raised cleanly to flame heart (`+0.115m`) & compact `0.34m` radius with fixed `renderOrder = 2`
      // so it never washes over the beeswax pillar or swaps draw order with `flameMesh` (`renderOrder = 3`)!
      haloSprite.position.set(fOff.x, fOff.y + 0.115, fOff.z);
      haloSprite.scale.set(0.34, 0.34, 1);
      haloSprite.renderOrder = 2;
      haloSprite.userData.dynamic = true;
      sconceMount.add(haloSprite);

      portalSconceFlames.push({
        flame: flameMesh,
        halo: haloSprite,
        baseScale: 1.0,
        phase: sconceIdx * 1.65,
      });
      sconceIdx++;

      returnArchGroup.add(sconceMount);
    }
  }

  // 7. Double-Sided Pointed-Arch Luminous Great Hall Stained-Glass Apse Portal Veil (`z = 0`)
  const portalVeilShape = new THREE.Shape();
  traceRoundedGothicArchPath(portalVeilShape, portalHalfW, portalSpringY, portalApexY);

  const portalVeilGeo = trackGeo(new THREE.ShapeGeometry(portalVeilShape, 20));
  const veilUv = portalVeilGeo.attributes.uv;
  for (let i = 0; i < veilUv.count; i++) {
    const ux = (veilUv.getX(i) + portalHalfW) / (portalHalfW * 2);
    const uy = veilUv.getY(i) / portalApexY;
    veilUv.setXY(i, Math.max(0, Math.min(1, ux)), Math.max(0, Math.min(1, uy)));
  }
  veilUv.needsUpdate = true;

  const returnVistaBundle = createReturnGreatHallVistaTexture(maxAniso);
  const returnVistaTex = trackTex(returnVistaBundle.texture);
  loadCathedralImage(hallTextureUrls.farStainedGlassApse, (apseImg) => {
    paintReturnGreatHallVistaCanvas(returnVistaBundle.canvas, apseImg);
    returnVistaTex.needsUpdate = true;
  });

  const returnVistaMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: returnVistaTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
    })
  );
  const returnVistaPlane = new THREE.Mesh(portalVeilGeo, returnVistaMat);
  returnVistaPlane.position.set(0, 0.04, 0);
  returnVistaPlane.userData.dynamic = true;
  returnArchGroup.add(returnVistaPlane);

  // ============================================================================
  // 7. ODYSSEUS V4 AVATAR MOUNT, 3D ODIE ARCTIC TERN, & 3D VOLUMETRIC VORTEX VFX
  // ============================================================================
  // Pre-registered Odysseus staff sun PointLight so `NUM_POINT_LIGHTS` is fixed before `renderer.compile`
  const odysseusStaffSunLight = new THREE.PointLight(0xffd27d, 0, 9.5, 2.0);
  odysseusStaffSunLight.name = 'OdysseusV4SunCoreLight';
  odysseusStaffSunLight.visible = !isSoftwareVisuals;
  scene.add(odysseusStaffSunLight);

  const odieRig = createOdie3DRig(maxAniso, isSoftwareVisuals);
  odieRig.group.visible = false;
  scene.add(odieRig.group);

  const vortexVfx = createVolumetricVortex3DVfx(maxAniso, isSoftwareVisuals);
  scene.add(vortexVfx.group);
  updateVolumetricVortex3DVfx(vortexVfx, {
    active: false,
    progress01: 0,
    intensity01: 0,
    timeSec: 0,
  });

  const bundledV4Url = options.bundledV4ModelUrl ?? `./${ODYSSEUS_V5_ASSET_REL_PATH}`;
  const isDevSessionOverride = () => import.meta.env.DEV && isDevGlbSessionActive();

  let wizardVisible = options.wizardVisible !== false;
  let devGlbRuntime: GreatHallGlbCharacterRuntime | null = null;
  let devGlbRuntimePromise: Promise<GreatHallGlbCharacterRuntime | null> | null = null;

  const createChamberCharacterRuntime = (): GreatHallGlbCharacterRuntime =>
    new GreatHallGlbCharacterRuntime(
      scene,
      isSoftwareVisuals,
      () => {
        if (stageLoopReady) requestRender();
      },
      {
        legacyRoots: [],
        birdRoot: odieRig.group,
        sharedSunLight: odysseusStaffSunLight,
        setBirdCut: (gone: number, clock: number) => {
          odieRig.dissolveBag.uDissolve01.value = gone;
          odieRig.dissolveBag.uDissolveTime.value = clock;
        },
        sunLightBaseIntensity: 1.55,
        sunHaloBaseOpacity: 0.72,
      }
    );

  // Mount cached bundled Odysseus v4 (or dev override) SYNCHRONOUSLY before shader prewarm & frame 0
  devGlbRuntime = createChamberCharacterRuntime();
  if (isDevSessionOverride() && getDevGlbSessionState().cachedAsset) {
    if (!devGlbRuntime.mountFromSessionTemplateIfAvailable()) {
      void devGlbRuntime.hydrateFromSession();
    }
  } else if (!devGlbRuntime.mountFromBundledTemplateIfAvailable()) {
    void ensureBundledOdysseusV4Loaded(bundledV4Url).catch(() => {
      // Handled via reactive bundled loader error state & UI retry cover
    });
  }

  let transfigMode: ChamberTransfigurationMode =
    initialReturnIdx !== null && !options.reducedMotion && !fireTv.isFireTv ? 'return' : 'idle';
  let transfigCardIdx: number | null = initialReturnIdx;
  let transfigElapsedSec = 0;
  let transfigLastFrameMs: number | null = null;
  let diveCompleteCb: (() => void) | null = null;
  let diveCompleted = false;
  let returnStarted = false;
  let returnCompleted = false;
  if (initialReturnIdx !== null && (options.reducedMotion || fireTv.isFireTv)) {
    returnCompleted = true;
    queueMicrotask(() => {
      if (!disposed) {
        options.onReturnTransfigurationComplete?.();
      }
    });
  }
  let lastCameraPose: SubjectChamberCameraPose = {
    camX: navState.wizardX,
    camY: 1.65,
    camZ: navState.wizardZ + 4.25,
    lookX: navState.wizardX,
    lookY: 1.38,
    lookZ: navState.wizardZ - 6.0,
    fovDeg: 53,
  };
  let diveOrigin = {
    wizardX: navState.wizardX,
    wizardZ: navState.wizardZ,
    wizardBodyYaw: navState.wizardBodyYaw,
    startCamera: { ...lastCameraPose },
  };

  // ============================================================================
  // 8. CALIBRATED ZERO-GLARE 3-POINT STUDIO & WORLD LIGHTING RIG
  // ============================================================================
  const hemiLight = new THREE.HemisphereLight(
    palette.hemiSkyHex,
    palette.hemiGroundHex,
    fireTv.isFireTv ? 1.38 : 1.28
  );
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(palette.keyLightHex, fireTv.isFireTv ? 1.52 : 1.68);
  keyLight.position.set(11.0, 18.5, 9.5);
  if (!isSoftwareVisuals && fireTv.enableRealtimeShadows) {
    const chamberShadowMapSize = fireTv.isFireTv ? fireTv.shadowMapSize : 2048;
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(chamberShadowMapSize, chamberShadowMapSize);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 64;
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 26;
    keyLight.shadow.camera.bottom = -26;
    keyLight.shadow.radius = 2.4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const shrineAccentLight = new THREE.PointLight(palette.accentHex, 2.25, 26, 1.45);
  shrineAccentLight.position.set(0, 3.0, shrineCenterZ + 1.6);
  scene.add(shrineAccentLight);

  const sigilPointLight = new THREE.PointLight(0xfbbf24, 1.85, 13, 1.5);
  sigilPointLight.position.set(CHAMBER_SIGIL_X, 1.15, CHAMBER_SIGIL_Z);
  scene.add(sigilPointLight);

  const returnPortalLight = new THREE.PointLight(0xffcb78, 2.75, 19, 1.45);
  returnPortalLight.position.set(CHAMBER_RETURN_ARCH_X, 3.25, CHAMBER_RETURN_ARCH_Z - 2.35);
  scene.add(returnPortalLight);

  if (!isSoftwareGl && !fireTv.isFireTv) {
    // Pre-compile & GPU-upload hidden Odie, Volumetric Vortex, shockwave, and mid-dissolve shaders/textures
    // offscreen on mount so the VERY FIRST Odysseus <-> Odie transformation per session runs completely glitch-free!
    camera.position.set(0, 1.45, 4.6);
    camera.lookAt(0, 1.25, 0);
    camera.updateMatrixWorld(true);

    odieRig.group.position.set(0, 1.25, 0);
    odieRig.group.visible = true;
    odieRig.dissolveBag.uDissolve01.value = 0.5;
    updateOdie3DRig(odieRig, {
      flapPhaseRad: 0.4,
      flapAmplitude01: 0.85,
      bankRollRad: 0,
      pitchRad: 0,
      yawRad: 0,
      dissolve01: 0.5,
      timeSec: 0.25,
    });

    vortexVfx.group.position.set(0, 0, 0);
    updateVolumetricVortex3DVfx(vortexVfx, {
      active: true,
      progress01: 0.45,
      intensity01: 0.82,
      timeSec: 0.5,
      reverse: false,
    });

    shockwaveRing.visible = true;

    renderer.compile(scene, camera);
    const warmRt = new THREE.WebGLRenderTarget(4, 4);
    renderer.setRenderTarget(warmRt);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    warmRt.dispose();

    // Restore clean initial actor states before frame 0 paints to the visible canvas
    odieRig.group.visible = false;
    odieRig.dissolveBag.uDissolve01.value = 0;

    updateVolumetricVortex3DVfx(vortexVfx, {
      active: false,
      progress01: 0,
      intensity01: 0,
      timeSec: 0,
    });
    shockwaveRing.visible = false;

    if (devGlbRuntime?.isExplorerV4Active()) {
      devGlbRuntime.prewarmV4DissolveShader(renderer, camera);
    }
  }

  // ============================================================================
  // 9. SOFTWARE-WEBGL SAFE `afterDraw()` PACED LOOP & TELEMETRY PROJECTION
  // ============================================================================
  let viewportW = initW;
  let viewportH = initH;
  let frameHandle = 0;
  let timeoutHandle = 0;
  let loopRunning = false;
  let lastTickMs = performance.now();
  const conjureRevealsScratch: number[] = new Array(cardWorldNodes.length).fill(0);

  let intentionalSprintLatched = false;
  let hadFiniteDestination = false;
  let deliberateFocusCardIdx: number | null = null;

  // v4/v5 travel controller
  const v4Travel = createTravel();
  let v4Mode: 'drive' | 'goal' | 'wheel' | 'stop' = 'stop';
  let v4DriveRight = 0;
  let v4DriveForward = 0;
  let v4DriveSprint = false;
  let v4GoalTarget: { x: number; z: number } | null = null;
  let v4ArrivedThisTick = false;
  let pendingGroundedWheelMeters = 0;
  let pendingGroundedWheelAtSec = 0;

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
    applyChamberScrollThrust(navState, u, {
      isTouchWheel: opts?.isTouchWheel ?? true,
      isDesktopWheel: opts?.isDesktopWheel,
      sprintHeld: opts?.sprintHeld,
      disableScrollSprintBoost: suppressScrollSprint || undefined,
    });
  });

  const ensureDevGlbRuntime = async (): Promise<GreatHallGlbCharacterRuntime | null> => {
    if (disposed) return null;
    if (devGlbRuntime) return devGlbRuntime;
    if (!devGlbRuntimePromise) {
      devGlbRuntimePromise = Promise.resolve().then(() => {
        if (disposed) return null;
        devGlbRuntime = createChamberCharacterRuntime();
        return devGlbRuntime;
      });
    }
    return devGlbRuntimePromise;
  };

  const unsubscribeBundledV4 = subscribeBundledOdysseusV4(() => {
    if (disposed) return;
    if (isDevSessionOverride() && getDevGlbSessionState().cachedAsset !== null) {
      return;
    }
    if (!devGlbRuntime) {
      devGlbRuntime = createChamberCharacterRuntime();
    }
    if (devGlbRuntime.isExplorerV4Active()) return;
    if (devGlbRuntime.mountFromBundledTemplateIfAvailable()) {
      if (!isSoftwareGl && !fireTv.isFireTv && !contextRecovery.isLost()) {
        devGlbRuntime.prewarmV4DissolveShader(renderer, camera);
      }
      clearV4ManualInput();
      if (transfigMode === 'return' && !returnCompleted) {
        transfigElapsedSec = 0;
        transfigLastFrameMs = null;
      }
      requestRender();
    }
  });

  const handleVisibilityChange = () => {
    if (disposed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      lastTickMs = performance.now();
    } else if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4DriveRight = 0;
      v4DriveForward = 0;
      if (v4Mode === 'drive' || v4Mode === 'wheel') {
        v4Mode = 'stop';
      }
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  const canCursorPitchFurther = (): boolean => {
    if (
      navState.cardInteractionLocked ||
      !navState.pitchDrivenByCursor ||
      navState.cursorSteerY === null
    ) {
      return false;
    }
    if (Math.abs(navState.cursorSteerY) <= 0.105) return false;
    if (navState.cursorSteerY < 0 && navState.gazePitch >= CAMERA_MAX_PITCH_RAD - 0.02) {
      return false;
    }
    if (navState.cursorSteerY > 0 && navState.gazePitch <= CAMERA_MIN_PITCH_RAD + 0.02) {
      return false;
    }
    return Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004;
  };

  let fireTvIdleWakeUntilMs = 0;

  const isCoreLocomotionOrCameraActive = (): boolean => {
    if (v4TouchRoute.active) return true;
    if (v4Mode === 'drive' || v4Mode === 'goal' || v4Mode === 'wheel') return true;
    if (transfigMode === 'dive' && !diveCompleted) return true;
    if (transfigMode === 'return' && !returnCompleted) return true;

    const remMove = Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    );
    const remYaw = Math.abs(navState.targetHeadingYaw - navState.headingYaw);
    const remPitch = Math.abs(navState.targetGazePitch - navState.gazePitch);
    const activeYawSteer =
      !navState.cardInteractionLocked &&
      navState.cursorSteerX !== null &&
      Math.abs(navState.cursorSteerX) > 0.102;
    const isConjuring = navState.conjureState === 'conjuring';
    return (
      remMove > 0.004 ||
      navState.walkSpeedMps > 0.02 ||
      remYaw > 0.002 ||
      remPitch > 0.002 ||
      activeYawSteer ||
      canCursorPitchFurther() ||
      isConjuring
    );
  };

  const isMotionActive = (): boolean =>
    Boolean(devGlbRuntime?.isContinuousAnimationActive()) || isCoreLocomotionOrCameraActive();

  const isFireTvMotionActive = (nowMs: number): boolean =>
    nowMs < fireTvIdleWakeUntilMs ||
    Boolean(devGlbRuntime?.isReviewActionActive()) ||
    isCoreLocomotionOrCameraActive();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timeoutHandle = window.setTimeout(cb, 72);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        timeoutHandle = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timeoutHandle = window.setTimeout(cb, 68);
      }
    };
    timeoutHandle = window.setTimeout(poll, 5);
  }

  const renderSingleFrame = (dtSec: number, simDtSec: number) => {
    if (disposed || contextRecovery.isLost()) return;
    const isPortraitMobile = viewportH > viewportW && viewportW < 640;
    const isCompact = viewportW < 640;
    const allowDevOverride = isDevSessionOverride();
    const isExplorerV4 = Boolean(devGlbRuntime?.isExplorerV4Active());
    const isExplorerV3 = !isExplorerV4 && Boolean(devGlbRuntime?.isExplorerV3Active());
    const useV4TouchMove = isExplorerV4 && v4TouchRoute.active;

    const maxStepDt = isSoftwareGl
      ? 2.4
      : (isExplorerV4 && !useV4TouchMove) || isExplorerV3
        ? 0.1
        : 0.45;
    const clampedFrameDt = clampHall(dtSec, 0.004, maxStepDt);

    let step: ReturnType<typeof stepSubjectChamberState>;
    let transfigProgress01 = 0;
    let portalVeilAlpha = 0;
    let devGlbSnapshot: HallGlbRuntimeSnapshot | null = null;

    if (transfigMode === 'idle') {
      const measuredPaceCapWorldMps =
        devGlbRuntime && !isExplorerV4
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

      v4ArrivedThisTick = false;
      let v4RequestedMoveThisTick = false;
      const nowSec = performance.now() / 1000;
      const v4MeasuredPace =
        isExplorerV4 && Boolean(devGlbRuntime?.getSnapshot().measuredPaceEnabled);
      const v4UnitsPerModelM =
        isExplorerV4 && devGlbRuntime ? devGlbRuntime.getEffectiveUnitsPerModelMeter() : 1.0;

      const v4TravelMotion: V4ChamberTravelAdapter | undefined =
        isExplorerV4 && !useV4TouchMove && devGlbRuntime
          ? {
              stepFree: (dtStep, wx, wz, headingYaw, yawDeltaRad) => {
                const fwdX = -Math.sin(headingYaw);
                const fwdZ = -Math.cos(headingYaw);
                const rightX = Math.cos(headingYaw);
                const rightZ = -Math.sin(headingYaw);

                if (v4Mode === 'drive') {
                  const dirX = fwdX * v4DriveForward + rightX * v4DriveRight;
                  const dirZ = fwdZ * v4DriveForward + rightZ * v4DriveRight;
                  const amount = Math.min(1, Math.hypot(v4DriveRight, v4DriveForward));
                  const driveWorldMps = v4DriveSprint ? 6.8 : 4.3;
                  const v4Step = v4Travel.step({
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
                  const reqDist = v4Step.meters * v4UnitsPerModelM;
                  if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                  return {
                    nextX: wx + v4Step.x * v4UnitsPerModelM,
                    nextZ: wz + v4Step.z * v4UnitsPerModelM,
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
                    v4ArrivedThisTick = true;
                    return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
                  }
                  const v4Step = v4Travel.step({
                    dt: dtStep,
                    now: nowSec,
                    mode: 'goal',
                    x: dx,
                    z: dz,
                    remaining: distWorld / v4UnitsPerModelM,
                    measured: v4MeasuredPace,
                    maxPace: v4MeasuredPace ? undefined : 4.1 / Math.max(0.5, v4UnitsPerModelM),
                  });
                  const reqDist = v4Step.meters * v4UnitsPerModelM;
                  if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                  if (reqDist >= distWorld - 0.02) {
                    v4GoalTarget = null;
                    v4Mode = 'stop';
                    v4ArrivedThisTick = true;
                  }
                  return {
                    nextX: wx + v4Step.x * v4UnitsPerModelM,
                    nextZ: wz + v4Step.z * v4UnitsPerModelM,
                    requestedWorldDist: reqDist,
                  };
                }

                if (v4Mode === 'wheel') {
                  const yawRate = dtStep > 1e-5 ? Math.abs(yawDeltaRad) / dtStep : 0;
                  const turning = yawRate > 0.35;

                  // Precision approach slowdown toward the Central Floor Sigil circle when still glimmering
                  let approachModelM: number | undefined;
                  let approachingSigil = false;
                  if (navState.conjureState === 'glimmer') {
                    const toSigilX = CHAMBER_SIGIL_X - wx;
                    const toSigilZ = CHAMBER_SIGIL_Z - wz;
                    const toSigilDist = Math.hypot(toSigilX, toSigilZ);
                    const headingDot =
                      toSigilDist > 1e-4
                        ? (toSigilX * fwdX + toSigilZ * fwdZ) / toSigilDist
                        : 1;
                    if (headingDot > 0.55 && toSigilDist <= 3.6) {
                      approachModelM = toSigilDist / v4UnitsPerModelM;
                      approachingSigil = true;
                    }
                  }

                  const v4Step = v4Travel.step({
                    dt: dtStep,
                    now: nowSec,
                    mode: 'wheel',
                    x: fwdX,
                    z: fwdZ,
                    turning,
                    measured: v4MeasuredPace,
                    approach: approachModelM,
                  });
                  const nextX = wx + v4Step.x * v4UnitsPerModelM;
                  const nextZ = wz + v4Step.z * v4UnitsPerModelM;
                  const reqDist = v4Step.meters * v4UnitsPerModelM;
                  if (approachingSigil && reqDist > 1e-5) {
                    const nextSigilDist = Math.hypot(
                      CHAMBER_SIGIL_X - nextX,
                      CHAMBER_SIGIL_Z - nextZ
                    );
                    if (nextSigilDist <= 1.25) {
                      v4Travel.brakeWheel();
                    }
                  }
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
        if (!stickMovingBefore && preRemDist > 0.025) {
          hadFiniteDestination = true;
        }
        if (stickMovingBefore) {
          hadFiniteDestination = false;
          deliberateFocusCardIdx = null;
        }
      }

      const staffGroundedLocked = Boolean(devGlbRuntime?.isStaffGroundedLocked());
      if (!staffGroundedLocked && Math.abs(pendingGroundedWheelMeters) > 1e-6) {
        if (v4Mode !== 'drive') {
          v4Mode = 'wheel';
        }
        v4Travel.wheel(pendingGroundedWheelMeters, Math.max(pendingGroundedWheelAtSec, nowSec));
        pendingGroundedWheelMeters = 0;
      }

      let frameMovedDist = 0;

      if (staffGroundedLocked) {
        // Never translate the actor while the staff is lying on the ground during JumpingJacks
        // (including the brief 0.065s rapid floor-staff dissolve-out after player input interrupts).
        step = stepSubjectChamberState(navState, 0, {
          isPortraitMobile,
          reducedMotion: options.reducedMotion,
          cardNodes: cardWorldNodes,
          subjectId,
        });
      } else if (isExplorerV4 && !useV4TouchMove) {
        if (isSoftwareGl && simDtSec > 0.08) {
          let remDt = simDtSec;
          const firstDt = Math.min(0.08, remDt);
          const subPrevX0 = navState.wizardX;
          const subPrevZ0 = navState.wizardZ;
          step = stepSubjectChamberState(navState, firstDt, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
            subjectId,
            v4TravelMotion,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
          remDt -= firstDt;
          let accFootstep = step.footstepSide;
          let accConjure = step.justTriggeredConjure;
          let accExit = step.shouldExitToHall;
          while (remDt > 1e-4) {
            const subDt = Math.min(0.08, remDt);
            const subPrevX = navState.wizardX;
            const subPrevZ = navState.wizardZ;
            step = stepSubjectChamberState(navState, subDt, {
              isPortraitMobile,
              reducedMotion: options.reducedMotion,
              cardNodes: cardWorldNodes,
            subjectId,
              v4TravelMotion,
            });
            frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
            if (step.footstepSide) accFootstep = step.footstepSide;
            if (step.justTriggeredConjure) accConjure = true;
            if (step.shouldExitToHall) accExit = true;
            remDt -= subDt;
          }
          step.footstepSide = accFootstep;
          step.justTriggeredConjure = accConjure;
          step.shouldExitToHall = accExit;
        } else {
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          step = stepSubjectChamberState(navState, simDtSec > 0 ? simDtSec : 0, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
            subjectId,
            v4TravelMotion,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
        }
        if (step.justTriggeredConjure) {
          v4Travel.brakeWheel();
          if (v4Mode === 'wheel') v4Mode = 'stop';
        }
      } else if (useV4TouchMove) {
        // Exact original target-based movement & collision for mobile thumb wheel,
        // while keeping Odysseus v4 as the sole animated player and stopping cleanly on conjure.
        if (simDtSec <= 0) {
          step = stepSubjectChamberState(navState, 0, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
            subjectId,
          });
        } else {
          let remDt = Math.min(maxStepDt, simDtSec);
          const firstDt = Math.min(0.045, remDt);
          const subPrevX0 = navState.wizardX;
          const subPrevZ0 = navState.wizardZ;
          step = stepSubjectChamberState(navState, firstDt, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
            subjectId,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
          if (step.justTriggeredConjure) {
            v4TouchRoute.end(true);
            v4ArrivedThisTick = true;
          }
          remDt -= firstDt;

          let accFootstep = step.footstepSide;
          let accConjure = step.justTriggeredConjure;
          let accExit = step.shouldExitToHall;

          while (remDt > 1e-4) {
            const subDt = Math.min(0.045, remDt);
            const subPrevX = navState.wizardX;
            const subPrevZ = navState.wizardZ;
            step = stepSubjectChamberState(navState, subDt, {
              isPortraitMobile,
              reducedMotion: options.reducedMotion,
              cardNodes: cardWorldNodes,
            subjectId,
            });
            frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
            if (step.footstepSide) accFootstep = step.footstepSide;
            if (step.justTriggeredConjure) {
              accConjure = true;
              v4TouchRoute.end(true);
              v4ArrivedThisTick = true;
            }
            if (step.shouldExitToHall) accExit = true;
            remDt -= subDt;
          }
          step.footstepSide = accFootstep;
          step.justTriggeredConjure = accConjure;
          step.shouldExitToHall = accExit;
        }

        if (v4TouchRoute.active && preRemDist > 0.025 && frameMovedDist < 1e-4 && simDtSec > 0.004) {
          v4TouchRoute.end(true);
        }
        const touchWasActive = v4TouchRoute.active;
        v4TouchRoute.afterNavigation();
        if (touchWasActive && !v4TouchRoute.active) {
          v4ArrivedThisTick = true;
        }
      } else {
        let remDt = clampedFrameDt;
        const firstDt = Math.min(0.045, remDt);
        const subPrevX0 = navState.wizardX;
        const subPrevZ0 = navState.wizardZ;
        step = stepSubjectChamberState(navState, firstDt, {
          isPortraitMobile,
          reducedMotion: options.reducedMotion,
          cardNodes: cardWorldNodes,
          subjectId,
          measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
          explorerMotion,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
        remDt -= firstDt;

        let accFootstep = step.footstepSide;
        let accConjure = step.justTriggeredConjure;
        let accExit = step.shouldExitToHall;

        while (remDt > 1e-4) {
          const subDt = Math.min(0.045, remDt);
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          step = stepSubjectChamberState(navState, subDt, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
            subjectId,
            measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
            explorerMotion,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
          if (step.footstepSide) accFootstep = step.footstepSide;
          if (step.justTriggeredConjure) accConjure = true;
          if (step.shouldExitToHall) accExit = true;
          remDt -= subDt;
        }
        step.footstepSide = accFootstep;
        step.justTriggeredConjure = accConjure;
        step.shouldExitToHall = accExit;
      }
      lastCameraPose = { ...step.camera };
      const postRemDist = Math.hypot(
        navState.targetWizardX - navState.wizardX,
        navState.targetWizardZ - navState.wizardZ
      );
      const stickMovingAfter =
        Boolean(navState.explorerStickActive) && (navState.explorerStickAgeSec ?? 0) < 0.12;
      const arrivedThisTick = isExplorerV4
        ? v4ArrivedThisTick
        : hadFiniteDestination && !stickMovingAfter && postRemDist <= 0.025;
      if (!isExplorerV4 && arrivedThisTick) {
        hadFiniteDestination = false;
      }

      camera.position.set(step.camera.camX, step.camera.camY, step.camera.camZ);
      camera.lookAt(step.camera.lookX, step.camera.lookY, step.camera.lookZ);
      if (Math.abs(camera.fov - step.camera.fovDeg) > 0.02) {
        camera.fov = step.camera.fovDeg;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      odieRig.group.visible = false;
      vortexVfx.visualsGroup.visible = false;
      if (vortexVfx.vortexLight) vortexVfx.vortexLight.intensity = 0;

      if (devGlbRuntime) {
        const movingNow = isExplorerV4
          ? frameMovedDist > 1e-4 || v4RequestedMoveThisTick || (v4TouchRoute.active && postRemDist > 0.002)
          : frameMovedDist > 1e-4 || postRemDist > 0.15 || stickMovingAfter;
        const intentionalSprintActive = !isExplorerV4 && navState.sprintHeld && movingNow;
        if (intentionalSprintActive) {
          intentionalSprintLatched = true;
        } else if (step.sprintBlend01 <= 0.15) {
          intentionalSprintLatched = false;
        }
        const intentionalSprintBlend01 = intentionalSprintLatched ? step.sprintBlend01 : 0;

        let focus: Focus | undefined;
        if (isExplorerV4 || isExplorerV3) {
          const unitsPerModelM = devGlbRuntime.getEffectiveUnitsPerModelMeter();
          const activeCardIdx =
            cardGrabbedIndex !== -1
              ? cardGrabbedIndex
              : cardHoveredIndex !== -1
                ? cardHoveredIndex
                : deliberateFocusCardIdx !== null
                  ? deliberateFocusCardIdx
                  : navState.conjureState === 'conjured' && cardFocusedIndex >= 0
                    ? cardFocusedIndex
                    : -1;

          // Check return portal first if facing it closely
          const retDist = Math.hypot(
            CHAMBER_RETURN_ARCH_X - navState.wizardX,
            CHAMBER_RETURN_ARCH_Z - navState.wizardZ
          );
          if (retDist <= 16 && cardGrabbedIndex === -1 && deliberateFocusCardIdx === null) {
            const retFocus = computeBodyLocalFocus({
              wizardX: navState.wizardX,
              wizardZ: navState.wizardZ,
              wizardBodyYaw: navState.wizardBodyYaw,
              unitsPerModelMeter: unitsPerModelM,
              targetId: 'chamber:return-archway',
              targetX: CHAMBER_RETURN_ARCH_X,
              targetY: 2.35,
              targetZ: CHAMBER_RETURN_ARCH_Z,
            });
            if (retFocus && Math.abs(retFocus.right) < 0.72) {
              focus = retFocus;
            }
          }

          if (!focus && navState.conjureState !== 'glimmer' && activeCardIdx >= 0) {
            const cNode = cardWorldNodes[activeCardIdx];
            if (cNode) {
              const cardDist = Math.hypot(
                cNode.worldX - navState.wizardX,
                cNode.worldZ - navState.wizardZ
              );
              if (cardDist <= 16) {
                focus = computeBodyLocalFocus({
                  wizardX: navState.wizardX,
                  wizardZ: navState.wizardZ,
                  wizardBodyYaw: navState.wizardBodyYaw,
                  unitsPerModelMeter: unitsPerModelM,
                  targetId: `card:${subjectId}:${activeCardIdx}`,
                  targetX: cNode.worldX,
                  targetY: cNode.worldY,
                  targetZ: cNode.worldZ,
                });
              }
            }
          }

          if (!focus && navState.conjureState === 'glimmer') {
            const shrineDist = Math.hypot(
              CHAMBER_CARD_ARC_CENTER_X - navState.wizardX,
              shrineCenterZ - navState.wizardZ
            );
            if (shrineDist <= 18) {
              const shrineFocus = computeBodyLocalFocus({
                wizardX: navState.wizardX,
                wizardZ: navState.wizardZ,
                wizardBodyYaw: navState.wizardBodyYaw,
                unitsPerModelMeter: unitsPerModelM,
                targetId: `shrine:${subjectId}`,
                targetX: CHAMBER_CARD_ARC_CENTER_X,
                targetY: CHAMBER_CARD_ARC_CENTER_Y + 0.35,
                targetZ: shrineCenterZ,
              });
              if (shrineFocus && Math.abs(shrineFocus.right) < 0.75) {
                focus = shrineFocus;
              }
            }
          }
        }

        const yawSteering =
          (!navState.cardInteractionLocked &&
            navState.cursorSteerX !== null &&
            Math.abs(navState.cursorSteerX) > 0.105) ||
          Math.abs(navState.targetHeadingYaw - navState.headingYaw) > 0.012;
        const steering = isExplorerV4
          ? v4RequestedMoveThisTick ||
            v4Mode === 'drive' ||
            v4Mode === 'goal' ||
            (v4TouchRoute.active && postRemDist > 0.002) ||
            frameMovedDist > 1e-4 ||
            yawSteering
          : stickMovingAfter || postRemDist > 0.015 || yawSteering;

        const clearance =
          isExplorerV4 || isExplorerV3
            ? computeSubjectChamberClearance(
                navState.wizardX,
                navState.wizardZ,
                devGlbRuntime.getEffectiveUnitsPerModelMeter(),
                navState.conjureState !== 'glimmer' ? cardWorldNodes : undefined,
                subjectId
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
          autoGlideActive: false,
          portalCrossingActive: false,
          unsupportedGestureActive: isExplorerV4
            ? false
            : !wizardVisible || navState.conjureState === 'conjuring',
          steering,
          busy: cardGrabbedIndex !== -1 || navState.conjureState === 'conjuring',
          focus,
          arrived: arrivedThisTick,
          hatClear: clearance.hatClear,
          wideClear: clearance.wideClear,
          reducedMotion: Boolean(options.reducedMotion),
          staffRaise01: isExplorerV4 ? step.staffRaise01 : 0,
          transfigureSpread01: 0,
          odie01: 0,
          effectClockSec: navState.timeSec,
          onStage: wizardVisible,
        });
        devGlbSnapshot = glbTick.snapshot;
      }
    } else if (transfigMode === 'dive') {
      const nowMs = performance.now();
      let stepWallSec = 0.06;
      if (transfigLastFrameMs === null) {
        transfigLastFrameMs = nowMs;
        stepWallSec = 0.08;
      } else {
        const maxTransfigStep = isSoftwareGl ? 1.85 : 0.55;
        stepWallSec = Math.min(Math.max(0.004, (nowMs - transfigLastFrameMs) / 1000), maxTransfigStep);
        transfigLastFrameMs = nowMs;
      }
      navState.timeSec += stepWallSec;
      if (!diveCompleted) {
        transfigElapsedSec += stepWallSec;
      }
      const dur = options.reducedMotion ? 0.48 : IN_WORLD_3D_DIVE_DURATION_SEC;
      transfigProgress01 = clampHall(transfigElapsedSec / dur, 0, 1);
      const targetNode =
        cardWorldNodes[
          clampHall(transfigCardIdx ?? 0, 0, Math.max(0, cardWorldNodes.length - 1))
        ] ?? cardWorldNodes[0];

      const sample = sampleInWorld3DDiveTimeline(transfigProgress01, diveOrigin, targetNode);
      portalVeilAlpha = sample.portalVeilAlpha;

      vortexVfx.group.position.set(diveOrigin.wizardX, 0, diveOrigin.wizardZ);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: false,
      });

      if (isExplorerV4 && devGlbRuntime) {
        const odie01 = computeExplorerV4DiveOdie01(transfigProgress01);
        // Update Odie's flight path, orientation, wing flap, size, and takeoff point FIRST
        if (odie01 > 0 || sample.odieVisible) {
          odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
          updateOdie3DRig(odieRig, {
            flapPhaseRad: sample.odieFlapPhaseRad,
            flapAmplitude01: sample.odieFlapAmp01,
            bankRollRad: sample.odieBankRollRad,
            pitchRad: sample.odiePitchRad,
            yawRad: sample.odieYawRad,
            dissolve01: 1 - odie01,
            timeSec: navState.timeSec,
          });
        }

        // Advance v4 TransfigureSpread + apply complementary bindExplorerView dissolve atomically
        const glbTick = devGlbRuntime.stepSimulationTick({
          simDtSec: stepWallSec,
          horizontalWorldDistance: 0,
          wizardX: diveOrigin.wizardX,
          wizardZ: diveOrigin.wizardZ,
          wizardBodyYaw: diveOrigin.wizardBodyYaw,
          intentionalSprintActive: false,
          intentionalSprintBlend01: 0,
          autoGlideActive: false,
          portalCrossingActive: false,
          unsupportedGestureActive: false,
          busy: true,
          staffRaise01: 0,
          transfigureSpread01: sample.wizardSpread01,
          odie01,
          effectClockSec: navState.timeSec,
          onStage: wizardVisible,
          reducedMotion: Boolean(options.reducedMotion),
        });
        devGlbSnapshot = glbTick.snapshot;
      } else {
        if (devGlbRuntime) {
          const glbTick = devGlbRuntime.stepSimulationTick({
            simDtSec: 0,
            horizontalWorldDistance: 0,
            wizardX: diveOrigin.wizardX,
            wizardZ: diveOrigin.wizardZ,
            wizardBodyYaw: diveOrigin.wizardBodyYaw,
            intentionalSprintActive: false,
            intentionalSprintBlend01: 0,
            autoGlideActive: false,
            portalCrossingActive: false,
            unsupportedGestureActive: true,
            busy: true,
          });
          devGlbSnapshot = glbTick.snapshot;
        }

        odieRig.group.visible = sample.odieVisible;
        if (sample.odieVisible) {
          odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
          updateOdie3DRig(odieRig, {
            flapPhaseRad: sample.odieFlapPhaseRad,
            flapAmplitude01: sample.odieFlapAmp01,
            bankRollRad: sample.odieBankRollRad,
            pitchRad: sample.odiePitchRad,
            yawRad: sample.odieYawRad,
            dissolve01: sample.odieDissolve01,
            timeSec: navState.timeSec,
          });
        }
      }

      camera.position.set(sample.camera.camX, sample.camera.camY, sample.camera.camZ);
      camera.lookAt(sample.camera.lookX, sample.camera.lookY, sample.camera.lookZ);
      if (Math.abs(camera.fov - sample.camera.fovDeg) > 0.02) {
        camera.fov = sample.camera.fovDeg;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      step = {
        camera: sample.camera,
        footstepSide: null,
        strideAmplitude01: 0,
        sprintBlend01: 0,
        staffRaise01: sample.wizardStaffRaise01,
        distanceToSigilM: Math.hypot(
          navState.wizardX - CHAMBER_SIGIL_X,
          navState.wizardZ - CHAMBER_SIGIL_Z
        ),
        distanceToCardShrineM: Math.hypot(
          navState.wizardX - CHAMBER_CARD_ARC_CENTER_X,
          navState.wizardZ - shrineCenterZ
        ),
        roomProgress01: 0.9,
        justTriggeredConjure: false,
        shouldExitToHall: false,
      };
    } else {
      const nowMs = performance.now();
      let stepWallSec = 0;
      if (!allowDevOverride && !isExplorerV4) {
        // Hold elapsed return progress at 0 while bundled v4 finishes mounting so Odie's emergence is never clipped
        transfigElapsedSec = 0;
        transfigLastFrameMs = null;
      } else {
        if (transfigLastFrameMs === null) {
          transfigLastFrameMs = nowMs;
          stepWallSec = 0;
          if (!returnStarted) {
            returnStarted = true;
            options.onReturnTransfigurationStart?.();
          }
        } else {
          const maxTransfigStep = isSoftwareGl ? 1.85 : 0.12;
          stepWallSec = Math.min(Math.max(0.004, (nowMs - transfigLastFrameMs) / 1000), maxTransfigStep);
          transfigLastFrameMs = nowMs;
        }
        navState.timeSec += stepWallSec;
        transfigElapsedSec += stepWallSec;
      }
      transfigProgress01 = clampHall(transfigElapsedSec / IN_WORLD_3D_RETURN_DURATION_SEC, 0, 1);

      const baseStep = stepSubjectChamberState(navState, 0, {
        isPortraitMobile,
        reducedMotion: options.reducedMotion,
        cardNodes: cardWorldNodes,
      });
      lastCameraPose = { ...baseStep.camera };

      const originNode =
        cardWorldNodes[
          clampHall(transfigCardIdx ?? 0, 0, Math.max(0, cardWorldNodes.length - 1))
        ] ?? cardWorldNodes[0];

      const sample = sampleInWorld3DReturnTimeline(transfigProgress01, originNode, {
        wizardX: navState.wizardX,
        wizardZ: navState.wizardZ,
        wizardBodyYaw: navState.wizardBodyYaw,
        endCamera: baseStep.camera,
      });
      portalVeilAlpha = sample.portalVeilAlpha;

      vortexVfx.group.position.set(navState.wizardX, 0, navState.wizardZ);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: true,
      });

      if (isExplorerV4 && devGlbRuntime) {
        const odie01 = computeExplorerV4ReturnOdie01(transfigProgress01);
        if (odie01 > 0 || sample.odieVisible) {
          odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
          updateOdie3DRig(odieRig, {
            flapPhaseRad: sample.odieFlapPhaseRad,
            flapAmplitude01: sample.odieFlapAmp01,
            bankRollRad: sample.odieBankRollRad,
            pitchRad: sample.odiePitchRad,
            yawRad: sample.odieYawRad,
            dissolve01: 1 - odie01,
            timeSec: navState.timeSec,
          });
        }

        const glbTick = devGlbRuntime.stepSimulationTick({
          simDtSec: stepWallSec,
          horizontalWorldDistance: 0,
          wizardX: navState.wizardX,
          wizardZ: navState.wizardZ,
          wizardBodyYaw: navState.wizardBodyYaw,
          intentionalSprintActive: false,
          intentionalSprintBlend01: 0,
          autoGlideActive: false,
          portalCrossingActive: false,
          unsupportedGestureActive: false,
          busy: true,
          staffRaise01: 0,
          transfigureSpread01: sample.wizardSpread01,
          odie01,
          effectClockSec: navState.timeSec,
          onStage: wizardVisible,
          reducedMotion: Boolean(options.reducedMotion),
        });
        devGlbSnapshot = glbTick.snapshot;
      } else {
        if (devGlbRuntime) {
          const glbTick = devGlbRuntime.stepSimulationTick({
            simDtSec: 0,
            horizontalWorldDistance: 0,
            wizardX: navState.wizardX,
            wizardZ: navState.wizardZ,
            wizardBodyYaw: navState.wizardBodyYaw,
            intentionalSprintActive: false,
            intentionalSprintBlend01: 0,
            autoGlideActive: false,
            portalCrossingActive: false,
            unsupportedGestureActive: true,
            busy: true,
          });
          devGlbSnapshot = glbTick.snapshot;
        }

        odieRig.group.visible = sample.odieVisible;
        if (sample.odieVisible) {
          odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
          updateOdie3DRig(odieRig, {
            flapPhaseRad: sample.odieFlapPhaseRad,
            flapAmplitude01: sample.odieFlapAmp01,
            bankRollRad: sample.odieBankRollRad,
            pitchRad: sample.odiePitchRad,
            yawRad: sample.odieYawRad,
            dissolve01: sample.odieDissolve01,
            timeSec: navState.timeSec,
          });
        }
      }

      camera.position.set(sample.camera.camX, sample.camera.camY, sample.camera.camZ);
      camera.lookAt(sample.camera.lookX, sample.camera.lookY, sample.camera.lookZ);
      if (Math.abs(camera.fov - sample.camera.fovDeg) > 0.02) {
        camera.fov = sample.camera.fovDeg;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      step = {
        ...baseStep,
        camera: sample.camera,
        footstepSide: null,
        justTriggeredConjure: false,
        shouldExitToHall: false,
      };

      if (transfigProgress01 >= 1 && !returnCompleted) {
        returnCompleted = true;
        transfigMode = 'idle';
        odieRig.group.visible = false;
        updateVolumetricVortex3DVfx(vortexVfx, {
          active: false,
          progress01: 0,
          intensity01: 0,
          timeSec: navState.timeSec,
        });
        devGlbRuntime?.markPositionReset();
        options.onReturnTransfigurationComplete?.();
      }
    }

    // Freestanding Two-Sided Return Portal stays visible from front, sides, and rear!
    // Only fade the thin inner veil plane if the camera lens passes directly inside the doorway threshold.
    const camInDoorwayBox =
      Math.abs(camera.position.z - CHAMBER_RETURN_ARCH_Z) < 0.72 &&
      Math.abs(camera.position.x - CHAMBER_RETURN_ARCH_X) < 1.65 &&
      camera.position.y < 4.45;
    returnVistaPlane.visible = !camInDoorwayBox;

    // Update Central Floor Sigil & Conjuring Shockwave
    sigilDisc.rotation.z = navState.timeSec * 0.16;
    if (navState.conjureState === 'conjuring') {
      const p = navState.conjureProgress01;
      shockwaveRing.visible = true;
      const s = 1 + p * 4.4;
      shockwaveRing.scale.set(s, s, 1);
      shockwaveMat.opacity = Math.sin(p * Math.PI) * 0.78;
      sigilPointLight.intensity = 1.35 + Math.sin(p * Math.PI) * 2.1;
    } else {
      shockwaveRing.visible = false;
      sigilPointLight.intensity = navState.conjureState === 'glimmer' ? 1.45 : 0.95;
    }

    // Compute per-card conjure reveal [0..1] and sync True In-World 3D WebGL Monolith Cards BEFORE rendering!
    const totalCards = Math.max(1, cardWorldNodes.length);
    for (let i = 0; i < cardWorldNodes.length; i++) {
      const centerDist01 =
        totalCards <= 1 ? 0 : Math.abs((i / (totalCards - 1)) * 2 - 1);
      const staggerStart = centerDist01 * 0.34;
      let conjureReveal01 =
        navState.conjureState === 'glimmer'
          ? 0
          : navState.conjureState === 'conjured'
            ? 1
            : clampHall((navState.conjureProgress01 - staggerStart) / 0.66, 0, 1);

      if (transfigMode === 'dive' && transfigCardIdx !== null) {
        if (i !== transfigCardIdx) {
          conjureReveal01 *= 1 - clampHall(transfigProgress01 * 2.1, 0, 1);
        }
        // Keep target card (`i === transfigCardIdx`) at full 1.0 elevation and size so Odie dives cleanly into its center!
      }
      conjureRevealsScratch[i] = conjureReveal01;
    }

    monolithDeck.syncFrame({
      conjureReveals: conjureRevealsScratch,
      spinQuats: cardSpinQuats,
      focusedIndex: cardFocusedIndex,
      hoveredIndex: cardHoveredIndex,
      grabbedIndex: cardGrabbedIndex,
      timeSec: navState.timeSec,
    });

    // Update Distant Glimmer Cluster & Golden Journey Ribbon
    const cp = navState.conjureProgress01;
    ribbonMat.opacity = cp * 0.72;
    shrineIconPlane.rotation.y = camera.rotation.y;
    shrineIconMat.opacity = clampHall(1 - cp * 1.45, 0, 1) * 0.88;
    shrineIconPlane.visible = shrineIconMat.opacity > 0.01;

    for (let i = 0; i < glimmerStars.length; i++) {
      const gs = glimmerStars[i];
      const wobbleX = Math.cos(navState.timeSec * gs.speed + gs.phase) * 0.22;
      const wobbleY = Math.sin(navState.timeSec * (gs.speed * 1.15) + gs.phase) * 0.16;
      if (cp <= 0.001) {
        gs.sprite.position.set(gs.orbitX + wobbleX, gs.orbitY + wobbleY, gs.orbitZ);
        gs.mat.opacity = 0.58 + Math.sin(navState.timeSec * 2.6 + gs.phase) * 0.24;
      } else if (cp < 1) {
        const relTargetX = gs.targetNode.worldX - CHAMBER_CARD_ARC_CENTER_X;
        const relTargetY = gs.targetNode.worldY - (CHAMBER_CARD_ARC_CENTER_Y + 0.35);
        const relTargetZ = gs.targetNode.worldZ - shrineCenterZ;
        const ease = cp * cp * (3 - 2 * cp);
        gs.sprite.position.set(
          gs.orbitX + (relTargetX - gs.orbitX) * ease,
          gs.orbitY + (relTargetY - gs.orbitY) * ease,
          gs.orbitZ + (relTargetZ - gs.orbitZ) * ease
        );
        gs.mat.opacity = (1 - cp * 0.85) * 0.88;
      } else {
        const relTargetX = gs.targetNode.worldX - CHAMBER_CARD_ARC_CENTER_X;
        const relTargetY = gs.targetNode.worldY - (CHAMBER_CARD_ARC_CENTER_Y + 0.35);
        const relTargetZ = gs.targetNode.worldZ - shrineCenterZ;
        gs.sprite.position.set(
          relTargetX + wobbleX * 1.3,
          relTargetY + wobbleY * 1.4 + 0.72,
          relTargetZ + 0.15
        );
        gs.mat.opacity = 0.2;
      }
    }

    // Camera-tracked infinity skybox: keeps distant mountains/crystals/waterfalls crisp at horizon
    // distance from every inch of the 70m arena (eliminates perimeter wall blur & horizon shift!)
    domeSphere.position.set(camera.position.x, camera.position.y + 1.8, camera.position.z);

    // Living grounded GLSL high-voltage plasma discharges & St. Elmo's Fire coronas on EE Tesla coils
    if (eePlasmaBindings.length > 0) {
      updateEeTeslaPlasmaBindings(
        eePlasmaBindings,
        navState.timeSec,
        Boolean(options.reducedMotion)
      );
    }

    // Living flickering temple fire braziers, pulsing coals, warm halos & rising sparks in Big History
    if (bigHistoryFireBindings.length > 0) {
      updateBigHistoryBrazierFireBindings(
        bigHistoryFireBindings,
        navState.timeSec,
        Boolean(options.reducedMotion)
      );
    }

    // Subtle organic live flame flicker on the 4 Great Hall Gothic wall sconces flanking the Return Portal
    if (portalSconceFlames.length > 0) {
      const t = navState.timeSec;
      for (let i = 0; i < portalSconceFlames.length; i++) {
        const sf = portalSconceFlames[i];
        if (options.reducedMotion) {
          sf.flame.scale.setScalar(sf.baseScale);
          sf.flame.rotation.set(0, 0, 0);
          sf.halo.scale.set(0.34, 0.34, 1);
          continue;
        }
        const wave =
          Math.sin(t * 6.4 + sf.phase * 2.1) * 0.60 +
          Math.sin(t * 13.1 + sf.phase * 3.7) * 0.28 +
          Math.cos(t * 20.5 + sf.phase * 1.4) * 0.12;
        const sway = Math.sin(t * 4.2 + sf.phase * 1.9) * 0.065;
        const sx = sf.baseScale * (1.0 - wave * 0.05);
        const sy = sf.baseScale * (1.0 + wave * 0.12);
        sf.flame.scale.set(sx, sy, sx);
        sf.flame.rotation.set(sway * 0.65, 0, sway);
        const hScale = 0.34 * (1.0 + wave * 0.055);
        sf.halo.scale.set(hScale, hScale, 1);
      }
      if (!options.reducedMotion) {
        returnPortalLight.intensity = 2.65 + Math.sin(t * 4.2) * 0.08 + Math.sin(t * 8.9) * 0.04;
      }
    }

    if (!contextRecovery.isLost()) {
      renderer.render(scene, camera);
    }

    // Project 3D Subtopic Card World Nodes -> 2D Screen Coordinates for invisible semantic accessibility buttons
    const projectedCards: ProjectedChamberCardNode[] = new Array(cardWorldNodes.length);
    for (let i = 0; i < cardWorldNodes.length; i++) {
      const node = cardWorldNodes[i];
      _projVec.set(node.worldX, node.worldY, node.worldZ);
      const cameraDistM = camera.position.distanceTo(_projVec);
      const wizardDistM = Math.hypot(
        node.worldX - navState.wizardX,
        node.worldZ - navState.wizardZ
      );

      _projVec.project(camera);
      const inFront = _projVec.z >= -1 && _projVec.z <= 0.998;
      const sx = (_projVec.x * 0.5 + 0.5) * viewportW;
      const sy = (-_projVec.y * 0.5 + 0.5) * viewportH;

      projectedCards[i] = {
        index: i,
        sx,
        sy,
        cameraDistM,
        wizardDistM,
        perspectiveScale: computeChamberCardPerspectiveScale(cameraDistM, isCompact),
        conjureReveal01: conjureRevealsScratch[i],
        inFront,
      };
    }

    // Project Freestanding Return Gothic Portal Label (visible from front OR rear!)
    _projVec.set(CHAMBER_RETURN_ARCH_X, 2.68, CHAMBER_RETURN_ARCH_Z);
    const returnDistM = Math.hypot(
      CHAMBER_RETURN_ARCH_X - navState.wizardX,
      CHAMBER_RETURN_ARCH_Z - navState.wizardZ
    );
    _projVec.project(camera);
    const returnInFront =
      transfigMode === 'idle' &&
      !camInDoorwayBox &&
      _projVec.z >= -1 &&
      _projVec.z <= 0.995 &&
      Math.abs(_projVec.x) <= 0.86 &&
      Math.abs(_projVec.y) <= 0.86;

    const avatarReady =
      !wizardVisible ||
      isExplorerV4 ||
      (allowDevOverride && devGlbSnapshot?.status === 'loaded');

    options.onFrame({
      cards: projectedCards,
      returnArchway: {
        sx: (_projVec.x * 0.5 + 0.5) * viewportW,
        sy: (-_projVec.y * 0.5 + 0.5) * viewportH,
        distanceM: returnDistM,
        visible: returnInFront && returnDistM <= 20.0,
      },
      conjureState: navState.conjureState,
      conjureProgress01: navState.conjureProgress01,
      justTriggeredConjure: step.justTriggeredConjure,
      shouldExitToHall: step.shouldExitToHall,
      footstepSide: step.footstepSide,
      strideAmplitude01: step.strideAmplitude01,
      sprintBlend01: step.sprintBlend01,
      distanceToSigilM: step.distanceToSigilM,
      distanceToCardShrineM: step.distanceToCardShrineM,
      roomProgress01: step.roomProgress01,
      wizardX: navState.wizardX,
      wizardZ: navState.wizardZ,
      headingYaw: navState.headingYaw,
      wizardBodyYaw: navState.wizardBodyYaw,
      gazePitch: navState.gazePitch,
      transfigurationMode: transfigMode,
      transfigurationProgress01: transfigProgress01,
      transfigurationCardIndex: transfigCardIdx,
      portalVeilAlpha,
      wizardRenderedVisible: isExplorerV4
        ? wizardVisible &&
          (transfigMode === 'idle' ||
            (transfigMode === 'dive'
              ? computeExplorerV4DiveOdie01(transfigProgress01) < 1
              : computeExplorerV4ReturnOdie01(transfigProgress01) < 1))
        : false,
      avatarReady,
      isV4Active: isExplorerV4,
      devGlb: import.meta.env.DEV ? devGlbSnapshot : null,
    });

    if (transfigMode === 'dive' && transfigProgress01 >= 1 && !diveCompleted) {
      diveCompleted = true;
      const cb = diveCompleteCb;
      diveCompleteCb = null;
      cb?.();
    }
  };

  const cancelScheduledLoop = () => {
    window.cancelAnimationFrame(frameHandle);
    window.clearTimeout(timeoutHandle);
    frameHandle = 0;
    timeoutHandle = 0;
    loopRunning = false;
  };

  const tick = () => {
    if (disposed || contextRecovery.isLost()) {
      loopRunning = false;
      return;
    }
    const now = performance.now();
    const isTabHidden =
      typeof document !== 'undefined' && document.visibilityState === 'hidden';
    const isExplorerV4OrV3 = Boolean(
      (devGlbRuntime?.isExplorerV4Active() && !v4TouchRoute.active) ||
        devGlbRuntime?.isExplorerV3Active()
    );
    const maxStepDt = isSoftwareGl ? 2.4 : isExplorerV4OrV3 ? 0.1 : 0.45;
    const rawDt = isTabHidden ? 0 : (now - lastTickMs) / 1000;
    lastTickMs = now;
    const simDtSec = rawDt > 1e-6 ? Math.min(maxStepDt, rawDt) : 0;
    const dt = simDtSec > 0 ? simDtSec : 0.004;

    renderSingleFrame(dt, simDtSec);
    if (disposed || contextRecovery.isLost()) {
      loopRunning = false;
      return;
    }

    if (isSoftwareGl) {
      if (isMotionActive()) {
        afterDraw(tick);
      } else {
        loopRunning = false;
      }
    } else if (fireTv.isFireTv) {
      if (isFireTvMotionActive(now)) {
        frameHandle = window.requestAnimationFrame(tick);
      } else {
        timeoutHandle = window.setTimeout(tick, 80);
      }
    } else {
      frameHandle = window.requestAnimationFrame(tick);
    }
  };

  function requestRender() {
    if (!stageLoopReady || disposed || contextRecovery.isLost()) return;
    if (fireTv.isFireTv) {
      const nowMs = performance.now();
      fireTvIdleWakeUntilMs = nowMs + 900;
      if (timeoutHandle !== 0) {
        window.clearTimeout(timeoutHandle);
        timeoutHandle = 0;
        lastTickMs = Math.max(lastTickMs, nowMs - 32);
        frameHandle = window.requestAnimationFrame(tick);
        return;
      }
    }
    if (!loopRunning) {
      loopRunning = true;
      lastTickMs = performance.now() - 16;
      frameHandle = window.requestAnimationFrame(tick);
    }
  }

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth || 1280);
    const h = Math.max(240, container.clientHeight || window.innerHeight || 800);
    viewportW = w;
    viewportH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!contextRecovery.isLost()) {
      if (!isSoftwareGl) {
        renderer.setPixelRatio(
          computeFireTvRendererPixelRatio(w, h, window.devicePixelRatio || 1, fireTv)
        );
      }
      renderer.setSize(w, h, false);
      requestRender();
    }
  };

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
      const w = Math.max(320, container.clientWidth || window.innerWidth || 1280);
      const h = Math.max(240, container.clientHeight || window.innerHeight || 800);
      viewportW = w;
      viewportH = h;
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
      if (!isSoftwareGl && !fireTv.isFireTv) {
        try {
          renderer.compile(scene, camera);
          if (devGlbRuntime?.isExplorerV4Active()) {
            devGlbRuntime.prewarmV4DissolveShader(renderer, camera);
          }
        } catch {
          // Ignore driver-specific compile glitches during recovery
        }
      }
      lastTickMs = performance.now();
      options.onContextLossChange?.(false);
      requestRender();
    },
  });

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(container);
  window.addEventListener('resize', handleResize);

  void archSpec;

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
  requestRender();

  const triggerReviewAction = (action: ReviewAction, onComplete?: () => void): boolean => {
    if (disposed || transfigMode !== 'idle' || !wizardVisible) return false;
    if (!devGlbRuntime?.isExplorerV5Active()) return false;
    if (navState.conjureState === 'conjuring' || cardGrabbedIndex !== -1) return false;
    const ok = devGlbRuntime.triggerReviewAction(action, onComplete);
    if (ok) {
      requestRender();
    }
    return ok;
  };

  const cancelReviewAction = (): void => {
    if (devGlbRuntime?.isReviewActionActive()) {
      devGlbRuntime.cancelReviewAction();
      requestRender();
    }
  };

  const reviewWindowHook: OdysseyReviewWindowHook = {
    stage: 'subject-chamber',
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
    applyScrollThrust: (
      thrustUnits: number,
      sprintOpts?: {
        sprintHeld?: boolean;
        isContinuousKey?: boolean;
        isTouchWheel?: boolean;
        isDesktopWheel?: boolean;
      }
    ) => {
      if (transfigMode !== 'idle') return;
      if (Math.abs(thrustUnits) > 1e-4) {
        devGlbRuntime?.cancelReviewAction();
      }
      if (thrustUnits < 0) {
        deliberateFocusCardIdx = null;
      }
      if (
        devGlbRuntime?.isExplorerV4Active() &&
        (sprintOpts?.isTouchWheel || sprintOpts?.isDesktopWheel)
      ) {
        v4TouchRoute.push(thrustUnits, {
          isTouchWheel: Boolean(sprintOpts?.isTouchWheel),
          isDesktopWheel: Boolean(sprintOpts?.isDesktopWheel),
          sprintHeld: sprintOpts?.sprintHeld,
        });
        requestRender();
        return;
      }
      const suppressScrollSprint = Boolean(devGlbRuntime?.shouldSuppressScrollSprintBoost());
      applyChamberScrollThrust(
        navState,
        thrustUnits,
        suppressScrollSprint ? { ...sprintOpts, disableScrollSprintBoost: true } : sprintOpts
      );
      requestRender();
    },
    applyStickMove: (
      moveRight: number,
      moveForward: number,
      dtSec: number,
      sprintHeld = false
    ) => {
      if (transfigMode !== 'idle') return;
      if (Math.hypot(moveRight, moveForward) > 0.02) {
        devGlbRuntime?.cancelReviewAction();
      }
      deliberateFocusCardIdx = null;
      const measuredMaxMps = devGlbRuntime
        ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
        : undefined;
      applyChamberStickMove(navState, moveRight, moveForward, dtSec, sprintHeld, measuredMaxMps);
      requestRender();
    },
    applyLookDelta: (dYawRad: number, dPitchRad: number) => {
      if (transfigMode !== 'idle') return;
      if (Math.hypot(dYawRad, dPitchRad) > 0.015) {
        devGlbRuntime?.cancelReviewAction();
      }
      if (Math.abs(dYawRad) > 0.01) {
        deliberateFocusCardIdx = null;
      }
      applyChamberLookDelta(navState, dYawRad, dPitchRad);
      requestRender();
    },
    setCursorSteer: (normX: number | null, normY: number | null) => {
      if (transfigMode !== 'idle') return;
      setChamberCursorSteer(navState, normX, normY);
      const yawActive =
        normX !== null && Math.abs(normX) > 0.102 && !navState.cardInteractionLocked;
      const pitchActive =
        !navState.cardInteractionLocked &&
        ((normY !== null && Math.abs(normY) > 0.105) ||
          Math.abs(navState.gazePitch) > 0.01 ||
          Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004);
      if (yawActive || pitchActive) {
        requestRender();
      }
    },
    setCardInteractionLocked: (locked: boolean) => {
      if (navState.cardInteractionLocked === locked) return;
      setChamberCardInteractionLock(navState, locked);
      requestRender();
    },
    setWizardVisible: (visible: boolean) => {
      if (wizardVisible === visible) return;
      if (!visible) {
        devGlbRuntime?.cancelReviewAction();
      }
      wizardVisible = visible;
      requestRender();
    },
    walkTowardCard: (cardIndex: number) => {
      if (transfigMode !== 'idle') return;
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(false);
      pendingGroundedWheelMeters = 0;
      navState.desktopWheelSteerSign = 0;
      const clampedIdx = clampHall(cardIndex, 0, cardWorldNodes.length - 1);
      const node = cardWorldNodes[clampedIdx];
      if (!node) return;
      deliberateFocusCardIdx = clampedIdx;
      const dirX = CHAMBER_CARD_ARC_CENTER_X - node.worldX;
      const dirZ = CHAMBER_CARD_ARC_CENTER_Z - node.worldZ;
      const len = Math.max(0.001, Math.hypot(dirX, dirZ));
      navState.targetWizardX = node.worldX + (dirX / len) * 3.85;
      navState.targetWizardZ = node.worldZ + (dirZ / len) * 3.85;
      if (devGlbRuntime?.isExplorerV4Active()) {
        v4GoalTarget = { x: navState.targetWizardX, z: navState.targetWizardZ };
        v4Mode = 'goal';
      }
      const lookDx = node.worldX - navState.targetWizardX;
      const lookDz = node.worldZ - navState.targetWizardZ;
      const desiredYaw = Math.atan2(-lookDx, -lookDz);
      navState.targetHeadingYaw =
        navState.headingYaw + shortestAngleDelta(navState.headingYaw, desiredYaw);
      navState.pitchDrivenByCursor = false;
      navState.targetGazePitch = Math.max(navState.targetGazePitch, 0.19);
      requestRender();
    },
    triggerConjureNow: () => {
      if (transfigMode !== 'idle') return;
      if (navState.conjureState === 'glimmer') {
        devGlbRuntime?.cancelReviewAction();
        v4TouchRoute.end(false);
        pendingGroundedWheelMeters = 0;
        navState.desktopWheelSteerSign = 0;
        navState.conjureState = 'conjuring';
        navState.conjureProgress01 = 0;
        navState.justTriggeredConjure = true;
        navState.targetWizardX = CHAMBER_SIGIL_X;
        navState.targetWizardZ = Math.min(navState.wizardZ, 0.2);
        navState.targetHeadingYaw =
          navState.headingYaw + shortestAngleDelta(navState.headingYaw, 0);
        if (devGlbRuntime?.isExplorerV4Active()) {
          const distToSigil = Math.hypot(
            CHAMBER_SIGIL_X - navState.wizardX,
            Math.min(navState.wizardZ, 0.2) - navState.wizardZ
          );
          if (distToSigil > 0.35) {
            v4GoalTarget = { x: navState.targetWizardX, z: navState.targetWizardZ };
            v4Mode = 'goal';
          } else {
            v4Travel.brakeWheel();
            v4GoalTarget = null;
            v4Mode = 'stop';
          }
        }
        requestRender();
      }
    },
    startSubtopicDive: (cardIndex: number, onComplete: () => void) => {
      if (transfigMode === 'dive') return;
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(true);
      pendingGroundedWheelMeters = 0;
      const clampedIdx = clampHall(cardIndex, 0, Math.max(0, cardWorldNodes.length - 1));
      const targetNode = cardWorldNodes[clampedIdx];
      const faceYaw = targetNode
        ? Math.atan2(-(targetNode.worldX - navState.wizardX), -(targetNode.worldZ - navState.wizardZ))
        : navState.wizardBodyYaw;

      diveOrigin = {
        wizardX: navState.wizardX,
        wizardZ: navState.wizardZ,
        wizardBodyYaw: faceYaw,
        startCamera: { ...lastCameraPose },
      };
      if (navState.conjureState !== 'conjured') {
        navState.conjureState = 'conjured';
        navState.conjureProgress01 = 1;
      }
      transfigMode = 'dive';
      transfigCardIdx = clampedIdx;
      transfigElapsedSec = 0;
      transfigLastFrameMs = null;
      diveCompleted = false;
      diveCompleteCb = onComplete;
      navState.cardInteractionLocked = false;
      v4Travel.reset();
      v4Mode = 'stop';
      v4GoalTarget = null;
      devGlbRuntime?.resetExplorerSpeed();
      requestRender();
    },
    updateCardsData: (nextItems: readonly ChamberMonolithCardItem[]) => {
      monolithDeck.updateItems(nextItems);
      requestRender();
    },
    syncCardInteractionState: (state) => {
      cardSpinQuats = state.spinQuats;
      cardFocusedIndex = state.focusedIndex;
      cardHoveredIndex = state.hoveredIndex;
      cardGrabbedIndex = state.grabbedIndex;
      requestRender();
    },
    raycastCardAtClientPoint: (clientX: number, clientY: number) => {
      if (disposed || navState.conjureState === 'glimmer') return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
      return monolithDeck.raycastCardAtNdc(ndcX, ndcY, camera);
    },
    getState: () => navState,
    requestRender,
    isV4Active() {
      return Boolean(devGlbRuntime?.isExplorerV4Active());
    },
    applyV4Wheel(signedModelMeters: number, nowSec: number) {
      if (!devGlbRuntime?.isExplorerV4Active() || transfigMode !== 'idle') return;
      if (Math.abs(signedModelMeters) > 1e-4) {
        devGlbRuntime.cancelReviewAction();
      }
      v4TouchRoute.end(true);
      v4GoalTarget = null;
      if (devGlbRuntime.isStaffGroundedLocked()) {
        pendingGroundedWheelMeters += signedModelMeters;
        pendingGroundedWheelAtSec = nowSec;
      } else {
        v4Travel.wheel(signedModelMeters, nowSec);
      }
      if (v4Mode !== 'drive') {
        v4Mode = 'wheel';
      }
      requestRender();
    },
    setV4Drive(right: number, forward: number, active: boolean, sprintHeld = false) {
      if (!devGlbRuntime?.isExplorerV4Active() || transfigMode !== 'idle') return;
      if (active && Math.hypot(right, forward) > 1e-3) {
        devGlbRuntime.cancelReviewAction();
        v4TouchRoute.end(true);
        pendingGroundedWheelMeters = 0;
        v4DriveRight = right;
        v4DriveForward = forward;
        v4DriveSprint = Boolean(sprintHeld);
        navState.sprintHeld = Boolean(sprintHeld);
        v4GoalTarget = null;
        v4Mode = 'drive';
      } else {
        v4DriveRight = 0;
        v4DriveForward = 0;
        v4DriveSprint = false;
        navState.sprintHeld = false;
        if (v4Mode === 'drive') {
          v4Mode = 'stop';
        }
      }
      requestRender();
    },
    resetV4Travel() {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4DriveRight = 0;
      v4DriveForward = 0;
      v4DriveSprint = false;
      v4GoalTarget = null;
      pendingGroundedWheelMeters = 0;
      v4Mode = 'stop';
    },
    triggerReviewAction,
    cancelReviewAction,
    getCharacterSnapshot() {
      return devGlbRuntime?.getSnapshot() ?? null;
    },
    ...(import.meta.env.DEV
      ? {
          async loadDevGlbFile(file: File) {
            const rt = await ensureDevGlbRuntime();
            if (!rt || disposed) return null;
            v4TouchRoute.end(true);
            const snap = await rt.loadLocalFile(file);
            if (!disposed && rt.isExplorerV4Active()) {
              if (!isSoftwareGl && !contextRecovery.isLost()) {
                rt.prewarmV4DissolveShader(renderer, camera);
              }
            }
            return snap;
          },
          setDevGlbEnabled(enabled: boolean) {
            v4TouchRoute.end(true);
            v4Travel.reset();
            v4Mode = 'stop';
            devGlbRuntime?.setEnabled(enabled);
          },
          setDevGlbMeasuredPace(enabled: boolean) {
            devGlbRuntime?.setMeasuredPaceEnabled(enabled);
          },
          setDevGlbUniformScale(scale: number) {
            devGlbRuntime?.setUniformScale(scale);
          },
          triggerDevGlbGesture(gesture: Gesture) {
            return devGlbRuntime?.queueTestGesture(gesture) ?? false;
          },
          restoreDevOriginalWizard() {
            v4TouchRoute.end(true);
            intentionalSprintLatched = false;
            v4Travel.reset();
            v4Mode = 'stop';
            v4GoalTarget = null;
            devGlbRuntime?.restoreOriginal(true);
          },
          getDevGlbSnapshot() {
            return devGlbRuntime?.getSnapshot() ?? null;
          },
          isDevGlbV4Active() {
            return Boolean(devGlbRuntime?.isExplorerV4Active());
          },
        }
      : {}),
    dispose: () => {
      if (disposed) return;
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
      devGlbRuntime?.dispose();
      devGlbRuntime = null;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      monolithDeck.dispose();
      odieRig.dispose();
      vortexVfx.dispose();
      if (envRenderTarget) {
        envRenderTarget.dispose();
        envRenderTarget = null;
      }
      for (const b of bigHistoryFireBindings) {
        b.sparksMesh?.dispose();
      }
      for (const g of disposables.geos) g.dispose();
      for (const m of disposables.mats) m.dispose();
      for (const t of disposables.texs) {
        const img = t.image as HTMLCanvasElement | (ImageBitmap & { close?: () => void }) | null | undefined;
        t.dispose();
        if (img && typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
          img.width = 0;
          img.height = 0;
        } else if (img && typeof (img as ImageBitmap).close === 'function') {
          try {
            (img as ImageBitmap).close();
          } catch {
            // Ignore
          }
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
      renderer.domElement.width = 0;
      renderer.domElement.height = 0;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      notifyWebglStageDisposed();
    },
  };
}
