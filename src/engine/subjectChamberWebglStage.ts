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
} from './fireTvProfile';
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
} from './subjectChamberGraphics';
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

function createReturnGreatHallVistaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 256;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#4A3927');
  g.addColorStop(0.35, '#C4944A');
  g.addColorStop(0.65, '#E9CC87');
  g.addColorStop(1, '#826748');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(62, 44, 26, 0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const inset = 16 + i * 22;
    ctx.beginPath();
    ctx.moveTo(inset, h);
    ctx.quadraticCurveTo(inset, 70 + i * 18, w * 0.5, 36 + i * 16);
    ctx.quadraticCurveTo(w - inset, 70 + i * 18, w - inset, h);
    ctx.stroke();
  }

  const sun = ctx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.42, 105);
  sun.addColorStop(0, 'rgba(255, 250, 225, 0.78)');
  sun.addColorStop(0.5, 'rgba(245, 182, 66, 0.34)');
  sun.addColorStop(1, 'rgba(245, 182, 66, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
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

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareVisuals && fireTv.enableAntialias,
    powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
    alpha: false,
  });
  const initW = Math.max(320, container.clientWidth || window.innerWidth || 1280);
  const initH = Math.max(240, container.clientHeight || window.innerHeight || 800);
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : computeFireTvRendererPixelRatio(initW, initH, window.devicePixelRatio || 1, fireTv)
  );
  renderer.setSize(initW, initH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = fireTv.isFireTv ? 1.14 : 1.16;
  renderer.shadowMap.enabled = !isSoftwareVisuals && fireTv.enableRealtimeShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('data-testid', 'subject-chamber-webgl-canvas');
  container.appendChild(renderer.domElement);

  const maxAniso = isSoftwareVisuals
    ? 1
    : Math.min(renderer.capabilities.getMaxAnisotropy(), fireTv.maxAnisotropy);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.zenithHex);
  scene.fog = new THREE.FogExp2(palette.fogHex, subjectId === 'biology' ? 0.0046 : 0.0102);

  let envRenderTarget: THREE.WebGLRenderTarget | null = null;
  const rebuildEnvironment = () => {
    if (envRenderTarget) {
      envRenderTarget.dispose();
      envRenderTarget = null;
    }
    if (!isSoftwareVisuals && !fireTv.isFireTv) {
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

  // True 3D Architectural Observatory Ribbed Dome Vault, Celestial Astrolabe Oculus Crown,
  // and Circular Carved-Stone Arena Parapet Balustrade & Beacon Colonnade (`r = 35.8..36.6m`)
  const observatoryVaultAndParapet = buildSubjectObservatoryVaultAndParapet3D({
    subjectId,
    palette,
    disposables,
    stoneAlbedoMap: floorMicro.fallbackAlbedo,
    stoneBumpMap: isSoftwareVisuals || fireTv.isFireTv ? null : floorMicro.bump,
    isSoftwareGl: isSoftwareVisuals || fireTv.isFireTv,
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
  });
  scene.add(landmarksGroup);

  const eeLightningArcs: Array<{
    group: THREE.Object3D;
    phase: number;
    baseYaw: number;
    slot: number;
  }> = [];
  if (subjectId === 'ee') {
    landmarksGroup.traverse((obj) => {
      const tag = obj.userData?.eeLightningArc as
        | { phase: number; baseYaw: number; slot: number }
        | undefined;
      if (tag) {
        eeLightningArcs.push({
          group: obj,
          phase: tag.phase,
          baseYaw: tag.baseYaw,
          slot: tag.slot,
        });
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
  // 6. FREESTANDING TWO-SIDED CARVED HIGH-GOTHIC RETURN PORTAL (`(0, 0, +13.2m)`)
  //    Symmetrical sculpted front & rear faces matching the Great Hall stonework!
  //    Eliminates the crooked diagonal `ConeGeometry` pyramid & floating diamond.
  // ============================================================================
  const returnArchGroup = new THREE.Group();
  returnArchGroup.position.set(CHAMBER_RETURN_ARCH_X, 0, CHAMBER_RETURN_ARCH_Z);
  scene.add(returnArchGroup);

  const ashlarWallMat = trackMat(
    fireTv.isFireTv
      ? new THREE.MeshLambertMaterial({
          color: 0xd8c8ae,
          map: floorMicro.fallbackAlbedo,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xd8c8ae,
          map: floorMicro.fallbackAlbedo,
          bumpMap: isSoftwareVisuals ? null : floorMicro.bump,
          bumpScale: 0.026,
          roughness: 0.64,
          metalness: 0.06,
          emissive: new THREE.Color(0x4a3d2d),
          emissiveIntensity: 0.34,
        })
  );
  const portalTrimStoneMat = trackMat(
    fireTv.isFireTv
      ? new THREE.MeshLambertMaterial({
          color: 0xe8dcc6,
          map: floorMicro.fallbackAlbedo,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xe8dcc6,
          map: floorMicro.fallbackAlbedo,
          bumpMap: isSoftwareVisuals ? null : floorMicro.bump,
          bumpScale: 0.018,
          roughness: 0.56,
          metalness: 0.05,
          emissive: new THREE.Color(0x5c4c38),
          emissiveIntensity: 0.38,
        })
  );
  const moltenGoldRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf3c979,
      roughness: 0.22,
      metalness: 0.86,
      emissive: new THREE.Color(0xb86e14),
      emissiveIntensity: 0.44,
    })
  );

  // Exact two-centered Gothic pointed lancet arch curve helper
  const sampleGothicArchCurve = (
    halfW: number,
    springY: number,
    apexY: number,
    stepsPerHalf: number
  ): THREE.Vector2[] => {
    const rise = apexY - springY;
    const centerOff = (rise * rise - halfW * halfW) / (2 * halfW);
    const radius = halfW + centerOff;
    const maxAng = Math.atan2(rise, centerOff);
    const pts: THREE.Vector2[] = [];
    // Left half: (-halfW, springY) -> (0, apexY)
    for (let i = 0; i <= stepsPerHalf; i++) {
      const a = (i / stepsPerHalf) * maxAng;
      pts.push(new THREE.Vector2(centerOff - Math.cos(a) * radius, springY + Math.sin(a) * radius));
    }
    // Right half: (0, apexY) -> (+halfW, springY)
    for (let i = 1; i <= stepsPerHalf; i++) {
      const a = ((stepsPerHalf - i) / stepsPerHalf) * maxAng;
      pts.push(new THREE.Vector2(-centerOff + Math.cos(a) * radius, springY + Math.sin(a) * radius));
    }
    return pts;
  };

  const portalHalfW = 1.32;
  const portalSpringY = 3.12;
  const portalApexY = 4.94;
  const portalEaveY = 5.18;
  const portalGableApexY = 6.76;
  const portalOuterHalfW = 2.54;
  const innerArchPts = sampleGothicArchCurve(portalHalfW, portalSpringY, portalApexY, 14);
  const outerArchPts = sampleGothicArchCurve(portalHalfW + 0.24, portalSpringY, portalApexY + 0.26, 14);

  // 1. Clustered High-Gothic Jamb Piers (`x = ±2.05m`, aligned cleanly with obstacle collision!)
  const pierPlinthLowerGeo = trackGeo(new THREE.BoxGeometry(1.36, 0.24, 1.38));
  const pierPlinthUpperGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.24, 1.2));
  const pierCoreGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.5, 4.34, 8));
  const colonnetteGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.115, 4.34, 10));
  const annuletGeo = trackGeo(new THREE.TorusGeometry(0.14, 0.032, 8, 16));
  const pierNeckRingGeo = trackGeo(new THREE.TorusGeometry(0.54, 0.055, 8, 24));
  const pierCapLowerGeo = trackGeo(new THREE.BoxGeometry(1.16, 0.18, 1.18));
  const pierCapUpperGeo = trackGeo(new THREE.BoxGeometry(1.34, 0.22, 1.34));
  const turretBaseGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.66, 0.68));
  const turretCollarGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.1, 0.76));
  const turretSpireGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.27, 1.16, 8));
  const turretBudGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 8));

  for (const side of [-1, 1]) {
    const jx = side * CHAMBER_PORTAL_JAMB_OFFSET_X_M;
    const pier = new THREE.Group();
    pier.position.set(jx, 0, 0);

    const pLow = new THREE.Mesh(pierPlinthLowerGeo, ashlarWallMat);
    pLow.position.y = 0.12;
    const pHigh = new THREE.Mesh(pierPlinthUpperGeo, portalTrimStoneMat);
    pHigh.position.y = 0.36;

    const core = new THREE.Mesh(pierCoreGeo, ashlarWallMat);
    core.position.y = 2.65;
    core.rotation.y = Math.PI / 8;
    core.castShadow = !isSoftwareVisuals;
    core.receiveShadow = !isSoftwareVisuals;

    const baseRing = new THREE.Mesh(pierNeckRingGeo, moltenGoldRimMat);
    baseRing.rotation.x = Math.PI * 0.5;
    baseRing.position.y = 0.5;

    const midRing = new THREE.Mesh(pierNeckRingGeo, moltenGoldRimMat);
    midRing.rotation.x = Math.PI * 0.5;
    midRing.position.y = 2.65;

    // 4 slender attached Gothic colonnette nook-shafts around each pier
    for (const [cx, cz] of [
      [-0.36, -0.36],
      [0.36, -0.36],
      [-0.36, 0.36],
      [0.36, 0.36],
    ]) {
      const col = new THREE.Mesh(colonnetteGeo, portalTrimStoneMat);
      col.position.set(cx, 2.65, cz);
      const ann = new THREE.Mesh(annuletGeo, moltenGoldRimMat);
      ann.rotation.x = Math.PI * 0.5;
      ann.position.set(cx, 2.65, cz);
      pier.add(col, ann);
    }

    const capLow = new THREE.Mesh(pierCapLowerGeo, portalTrimStoneMat);
    capLow.position.y = 4.91;
    const capHigh = new THREE.Mesh(pierCapUpperGeo, ashlarWallMat);
    capHigh.position.y = 5.11;

    // Square-aligned corner turret pinnacle seated squarely atop the pier capital (zero diagonal twist!)
    const turret = new THREE.Mesh(turretBaseGeo, ashlarWallMat);
    turret.position.set(side * 0.14, 5.55, 0);
    const tCollar = new THREE.Mesh(turretCollarGeo, moltenGoldRimMat);
    tCollar.position.set(side * 0.14, 5.9, 0);
    const spire = new THREE.Mesh(turretSpireGeo, portalTrimStoneMat);
    spire.position.set(side * 0.14, 6.52, 0);
    spire.rotation.y = Math.PI / 8;
    const bud = new THREE.Mesh(turretBudGeo, moltenGoldRimMat);
    bud.position.set(side * 0.14, 7.12, 0);

    pier.add(pLow, pHigh, core, baseRing, midRing, capLow, capHigh, turret, tCollar, spire, bud);
    returnArchGroup.add(pier);
  }

  // 2. True Two-Sided Extruded Gothic Pointed-Arch Head & Triangular Gable Pediment
  const archFacadeShape = new THREE.Shape();
  archFacadeShape.moveTo(-portalHalfW, portalSpringY);
  archFacadeShape.lineTo(-portalOuterHalfW, portalSpringY);
  archFacadeShape.lineTo(-portalOuterHalfW, portalEaveY);
  archFacadeShape.lineTo(0, portalGableApexY);
  archFacadeShape.lineTo(portalOuterHalfW, portalEaveY);
  archFacadeShape.lineTo(portalOuterHalfW, portalSpringY);
  archFacadeShape.lineTo(portalHalfW, portalSpringY);
  for (let i = innerArchPts.length - 2; i >= 0; i--) {
    archFacadeShape.lineTo(innerArchPts[i].x, innerArchPts[i].y);
  }
  archFacadeShape.closePath();

  const archFacadeGeo = trackGeo(
    new THREE.ExtrudeGeometry(archFacadeShape, {
      depth: 0.94,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    })
  );
  archFacadeGeo.translate(0, 0, -0.47);
  const archFacadeMesh = new THREE.Mesh(archFacadeGeo, ashlarWallMat);
  archFacadeMesh.castShadow = !isSoftwareVisuals;
  archFacadeMesh.receiveShadow = !isSoftwareVisuals;
  returnArchGroup.add(archFacadeMesh);

  // Horizontal carved cornice eave band tying the gable cleanly into both pier capitals
  const eaveCornice = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(portalOuterHalfW * 2 + 0.3, 0.16, 1.24)),
    portalTrimStoneMat
  );
  eaveCornice.position.set(0, portalEaveY, 0);
  returnArchGroup.add(eaveCornice);

  // Sloped raking stone & gold gable coping beams meeting tightly at `(0, portalGableApexY, 0)`
  const gableDx = portalOuterHalfW + 0.12;
  const gableDy = portalGableApexY - portalEaveY;
  const gableSlopeLen = Math.hypot(gableDx, gableDy) + 0.14;
  const gableSlopeAng = Math.atan2(gableDy, gableDx);
  const gableCopingGeo = trackGeo(new THREE.BoxGeometry(gableSlopeLen, 0.18, 1.22));
  const gableGoldTrimGeo = trackGeo(new THREE.BoxGeometry(gableSlopeLen - 0.08, 0.055, 1.12));
  for (const side of [-1, 1]) {
    const midX = side * (gableDx * 0.5);
    const midY = portalEaveY + gableDy * 0.5 + 0.06;
    const coping = new THREE.Mesh(gableCopingGeo, portalTrimStoneMat);
    coping.position.set(midX, midY, 0);
    coping.rotation.z = -side * gableSlopeAng;
    const gTrim = new THREE.Mesh(gableGoldTrimGeo, moltenGoldRimMat);
    gTrim.position.set(midX, midY - 0.1, 0);
    gTrim.rotation.z = -side * gableSlopeAng;
    returnArchGroup.add(coping, gTrim);
  }

  // 3. Seated Sculpted Gothic Gable Apex Pedestal & Fleuron Finial (ZERO floating gap!)
  const apexPedestal = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.36, 0.56)),
    portalTrimStoneMat
  );
  apexPedestal.position.set(0, portalGableApexY + 0.06, 0);

  const finialProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.11, 0.24),
    new THREE.Vector2(0.2, 0.42),
    new THREE.Vector2(0.13, 0.54),
    new THREE.Vector2(0.17, 0.68),
    new THREE.Vector2(0.07, 0.92),
    new THREE.Vector2(0.0, 1.08),
  ];
  const apexFinial = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(finialProfile, 8)),
    portalTrimStoneMat
  );
  apexFinial.position.set(0, portalGableApexY + 0.22, 0);
  apexFinial.rotation.y = Math.PI / 8;

  const apexFinialCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 16)),
    moltenGoldRimMat
  );
  apexFinialCollar.rotation.x = Math.PI * 0.5;
  apexFinialCollar.position.set(0, portalGableApexY + 0.46, 0);
  returnArchGroup.add(apexPedestal, apexFinial, apexFinialCollar);

  // 4. Swept 3D Molded Pointed Archivolts (Brushed Gold Inner + Carved Stone Hood-Molding) +
  //    Gable Rose Medallion on BOTH Front (`-Z`) and Rear (`+Z`) Faces!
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
    new THREE.TubeGeometry(buildArchMoldCurve(innerArchPts, 0.04), 48, 0.072, 8, false)
  );
  const stoneHoodMoldGeo = trackGeo(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        outerArchPts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
        false,
        'centripetal',
        0.15
      ),
      32,
      0.095,
      8,
      false
    )
  );
  const roseOuterRingGeo = trackGeo(new THREE.TorusGeometry(0.38, 0.042, 8, 24));
  const roseInnerRingGeo = trackGeo(new THREE.TorusGeometry(0.18, 0.028, 8, 18));
  const roseSpokeGeo = trackGeo(new THREE.BoxGeometry(0.72, 0.032, 0.04));

  for (const zSign of [-1, 1]) {
    const goldMold = new THREE.Mesh(goldArchMoldGeo, moltenGoldRimMat);
    goldMold.position.z = zSign * 0.49;

    const stoneHood = new THREE.Mesh(stoneHoodMoldGeo, portalTrimStoneMat);
    stoneHood.position.z = zSign * 0.51;

    // Carved gold & stone Gothic rosette medallion centered in the triangular gable field
    const rosette = new THREE.Group();
    rosette.position.set(0, 5.76, zSign * 0.52);
    rosette.add(
      new THREE.Mesh(roseOuterRingGeo, moltenGoldRimMat),
      new THREE.Mesh(roseInnerRingGeo, portalTrimStoneMat)
    );
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(roseSpokeGeo, moltenGoldRimMat);
      sp.rotation.z = (s * Math.PI) / 4;
      rosette.add(sp);
    }

    returnArchGroup.add(goldMold, stoneHood, rosette);
  }

  // 5. Low Flush Chamfered Stone Threshold Slab (`y = 0.02m`)
  const thresholdStep = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.04, 1.38)),
    portalTrimStoneMat
  );
  thresholdStep.position.set(0, 0.02, 0);
  returnArchGroup.add(thresholdStep);

  // 6. Double-Sided Pointed-Arch Shimmering Great Hall Portal Veil inside the Gothic Opening (`z = 0`)
  const portalVeilShape = new THREE.Shape();
  portalVeilShape.moveTo(-portalHalfW, 0.04);
  for (const pt of innerArchPts) {
    portalVeilShape.lineTo(pt.x, pt.y);
  }
  portalVeilShape.lineTo(portalHalfW, 0.04);
  portalVeilShape.closePath();

  const portalVeilGeo = trackGeo(new THREE.ShapeGeometry(portalVeilShape, 18));
  const veilUv = portalVeilGeo.attributes.uv;
  const veilHeight = portalApexY - 0.04;
  for (let i = 0; i < veilUv.count; i++) {
    const ux = (veilUv.getX(i) + portalHalfW) / (portalHalfW * 2);
    const uy = (veilUv.getY(i) - 0.04) / veilHeight;
    veilUv.setXY(i, Math.max(0, Math.min(1, ux)), Math.max(0, Math.min(1, uy)));
  }
  veilUv.needsUpdate = true;

  const returnVistaTex = trackTex(createReturnGreatHallVistaTexture(maxAniso));
  const returnVistaMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: returnVistaTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    })
  );
  const returnVistaPlane = new THREE.Mesh(portalVeilGeo, returnVistaMat);
  returnVistaPlane.position.set(0, 0, 0);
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

  const returnPortalLight = new THREE.PointLight(0xf59e0b, 1.75, 13, 1.55);
  returnPortalLight.position.set(CHAMBER_RETURN_ARCH_X, 2.8, CHAMBER_RETURN_ARCH_Z);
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
      camera.position.y < 5.2;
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

    // Subtle live electric crackling cadence on Electrical Engineering Wardenclyffe Tesla coil arcs
    if (eeLightningArcs.length > 0) {
      const t = navState.timeSec;
      for (let i = 0; i < eeLightningArcs.length; i++) {
        const arc = eeLightningArcs[i];
        if (options.reducedMotion) {
          arc.group.visible = arc.slot !== 2;
          arc.group.scale.setScalar(1);
          continue;
        }
        // Deterministic multi-harmonic high-voltage spark pulse (`~72%` duty cycle with rapid jitter)
        const wave =
          Math.sin(t * 7.8 + arc.phase) +
          0.55 * Math.sin(t * 19.3 + arc.phase * 2.1) +
          0.35 * Math.cos(t * 31.7 + arc.slot * 1.9);
        const active = wave > -0.45;
        arc.group.visible = active;
        if (active) {
          const pulse = 0.88 + 0.18 * Math.max(0, Math.min(1, (wave + 0.45) / 2.2));
          arc.group.scale.set(pulse, 0.92 + 0.14 * pulse, pulse);
          // Occasional discrete angular snap around the breakout electrode
          const snapStep = Math.floor(t * 6.5 + arc.phase) % 3;
          arc.group.rotation.y = arc.baseYaw + (snapStep - 1) * 0.09;
        }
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
    _projVec.set(CHAMBER_RETURN_ARCH_X, 3.1, CHAMBER_RETURN_ARCH_Z);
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
    },
  };
}
