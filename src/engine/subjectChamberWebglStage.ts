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
  hideLegacy,
} from './odysseusExplorerV4';
import { ODYSSEUS_V4_ASSET_REL_PATH } from './odysseusV4Release';
import {
  createPortalNeonIconTexture,
  paintSubjectVistaOverlay,
  type GreatHallMaterialUrls,
} from './greatHallWebglStage';
import {
  createOdie3DRig,
  createOdysseus3DRig,
  createVolumetricVortex3DVfx,
  updateOdie3DRig,
  updateOdysseus3DRig,
  updateVolumetricVortex3DVfx,
} from './odyssey3dActors';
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
  onReturnTransfigurationComplete?: () => void;
  wizardVisible?: boolean;
  reducedMotion?: boolean;
  onFrame: (telemetry: SubjectChamberFrameTelemetry) => void;
}

export interface SubjectChamberWebglStageHandle {
  applyScrollThrust: (
    thrustUnits: number,
    sprintOpts?: {
      sprintHeld?: boolean;
      isContinuousKey?: boolean;
      isTouchWheel?: boolean;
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
  setV4Drive: (right: number, forward: number, active: boolean) => void;
  resetV4Travel: () => void;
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
    skyHex: 0x0c261f,
    zenithHex: 0x061712,
    fogHex: 0x0f2c23,
    floorTintHex: 0xa5bfb0,
    keyLightHex: 0xfef08a,
    hemiSkyHex: 0x6ee7b7,
    hemiGroundHex: 0x163024,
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
const _ridgeDummy = new THREE.Object3D();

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
 * Paints the unified full-sphere (`360° x 180°`) equirectangular Subject World environment dome.
 * Carries the world landscape (`vistaImg` when loaded + procedural domain vista) seamlessly from
 * the horizon all the way up through fine-detailed upper-dome canopy / mountain / nebula / celestial
 * vault art to the `+90°` zenith pole — with zero horizontal seam and zero polar-pinched thick strokes!
 */
function paintSeamless360SubjectDomeCanvas(
  canvas: HTMLCanvasElement,
  subjectId: SubjectId,
  palette: SubjectEnvironmentPalette,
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

  // 1. Continuous zenith-to-nadir atmospheric base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0.0, `#${cZenith.getHexString()}`);
  baseGrad.addColorStop(0.24, `#${cSky.getHexString()}`);
  baseGrad.addColorStop(0.52, `#${cFog.getHexString()}`);
  baseGrad.addColorStop(0.75, `#${cFog.getHexString()}`);
  baseGrad.addColorStop(1.0, `#${cZenith.getHexString()}`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. High-reach 360° panoramic landscape (`y = 0.14h .. 0.70h` -> `+65°` high overhead down to `-36°`)
  const bandTop = Math.round(h * 0.14);
  const bandH = Math.round(h * 0.56);
  if (vistaImg && vistaImg.naturalWidth > 0) {
    const hw = w * 0.5;
    ctx.save();
    ctx.drawImage(vistaImg, 0, bandTop, hw, bandH);
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(vistaImg, 0, bandTop, hw, bandH);
    ctx.restore();
  }

  // Paint crisp procedural biome mountains / silhouettes across the horizon band
  ctx.save();
  ctx.translate(0, Math.round(h * 0.24));
  paintSubjectVistaOverlay(ctx, subjectId, w, Math.round(h * 0.46));
  ctx.restore();

  // Seamless opaque-at-bandTop upper-sky feathering (`y = 0 .. 0.33h`):
  //   • `0.00 -> 0.43` (`y = 0 .. bandTop + 4px`) stays 100% opaque (`cZenith -> cSky`), completely
  //     eliminating any circular top-edge ring from `vistaImg`!
  //   • `0.43 -> 1.00` (`y = 0.14h .. 0.33h`) feathers smoothly from `1.0` to `0.0` into the towering cliffs/trees!
  const skyRgb = `${Math.round(cSky.r * 255)}, ${Math.round(cSky.g * 255)}, ${Math.round(cSky.b * 255)}`;
  const featherEnd = Math.round(h * 0.33);
  const bandStop = Math.min(0.6, (bandTop + 4) / featherEnd);
  const upperSeamGrad = ctx.createLinearGradient(0, 0, 0, featherEnd);
  upperSeamGrad.addColorStop(0.0, `#${cZenith.getHexString()}`);
  upperSeamGrad.addColorStop(bandStop, `rgba(${skyRgb}, 1)`);
  upperSeamGrad.addColorStop(bandStop + (1 - bandStop) * 0.38, `rgba(${skyRgb}, 0.62)`);
  upperSeamGrad.addColorStop(bandStop + (1 - bandStop) * 0.72, `rgba(${skyRgb}, 0.22)`);
  upperSeamGrad.addColorStop(1.0, `rgba(${skyRgb}, 0)`);
  ctx.fillStyle = upperSeamGrad;
  ctx.fillRect(0, 0, w, featherEnd);

  // Smooth lower-skirt blend into horizon fog below the `39.5m` stone floor
  const lowerSeamGrad = ctx.createLinearGradient(0, Math.round(h * 0.58), 0, Math.round(h * 0.75));
  lowerSeamGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
  lowerSeamGrad.addColorStop(1.0, `#${cFog.getHexString()}`);
  ctx.fillStyle = lowerSeamGrad;
  ctx.fillRect(0, Math.round(h * 0.58), w, Math.round(h * 0.42));

  // 3. Organic high-resolution upper-dome & zenith sky/canopy continuation (`y = 0 .. 0.42h`)
  //    Zero radial wedge polygons and zero polar-stretched dots — every cloud/canopy cluster uses soft
  //    latitude-compensated radial gradients so looking `+72°` straight up is rich, natural, and seamless!
  let seed = 731941 + subjectId.charCodeAt(0) * 293 + subjectId.length * 97;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const ar = Math.round(cAccent.r * 255);
  const ag = Math.round(cAccent.g * 255);
  const ab = Math.round(cAccent.b * 255);
  const sr = Math.round(cSecondary.r * 255);
  const sg = Math.round(cSecondary.g * 255);
  const sb = Math.round(cSecondary.b * 255);

  // Seamless zenith sky clearing (`y = 0 .. 0.16h` uniform across all `x` -> zero pole pinch or dark hole!)
  const zenithCrown = ctx.createLinearGradient(0, 0, 0, Math.round(h * 0.18));
  if (subjectId === 'biology') {
    zenithCrown.addColorStop(0.0, 'rgba(186, 242, 224, 0.36)');
    zenithCrown.addColorStop(0.42, 'rgba(56, 189, 148, 0.20)');
    zenithCrown.addColorStop(1.0, 'rgba(12, 38, 31, 0)');
  } else {
    zenithCrown.addColorStop(0.0, `rgba(${ar}, ${ag}, ${ab}, 0.22)`);
    zenithCrown.addColorStop(0.52, `rgba(${sr}, ${sg}, ${sb}, 0.10)`);
    zenithCrown.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  }
  ctx.fillStyle = zenithCrown;
  ctx.fillRect(0, 0, w, Math.round(h * 0.18));

  const drawWrappedEllipseGlow = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rCol: number,
    gCol: number,
    bCol: number,
    alpha: number
  ) => {
    for (const shiftX of [-w, 0, w]) {
      const px = cx + shiftX;
      if (px + rx < 0 || px - rx > w) continue;
      ctx.save();
      ctx.translate(px, cy);
      ctx.scale(rx / Math.max(1, ry), 1);
      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, ry);
      g.addColorStop(0.0, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`);
      g.addColorStop(0.55, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha * 0.42})`);
      g.addColorStop(1.0, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, ry, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // Multi-layered atmospheric cloud / nebula billows across the upper sky vault (`y = 0.09h .. 0.38h`)
  for (let i = 0; i < 38; i++) {
    const cy = h * (0.09 + rand() * 0.29);
    const sinPolar = Math.max(0.32, Math.sin((cy / h) * Math.PI));
    const baseR = h * (0.042 + rand() * 0.078);
    const rx = baseR / sinPolar;
    const cx = rand() * w;
    const useAccent = i % 2 === 0;
    drawWrappedEllipseGlow(
      cx,
      cy,
      rx,
      baseR,
      useAccent ? ar : sr,
      useAccent ? ag : sg,
      useAccent ? ab : sb,
      0.11 + rand() * 0.08
    );
  }

  // Domain-authentic high-detail upper-dome landscape architecture
  if (subjectId === 'biology') {
    // Lush layered rainforest canopy crowns & sunlit misty sky clearing overhead (zero radial wedge stripes!)
    const treeCount = 42;
    for (let t = 0; t < treeCount; t++) {
      const baseX = (t / treeCount) * w + (rand() - 0.5) * (w / treeCount) * 0.55;
      const topY = h * (0.11 + rand() * 0.14);
      const botY = h * 0.36;

      const clusterCount = 12;
      for (let c = 0; c < clusterCount; c++) {
        const u = c / (clusterCount - 1);
        const cy = botY - u * (botY - topY) + (rand() - 0.5) * h * 0.022;
        const sinPolar = Math.max(0.30, Math.sin((cy / h) * Math.PI));
        const ry = h * (0.018 + (1 - u * 0.4) * 0.026);
        const rx = (ry * (1.25 + rand() * 0.45)) / sinPolar;
        const cx = (((baseX + (rand() - 0.5) * w * 0.05) % w) + w) % w;
        const isSunlit = c > clusterCount - 4;
        const isGoldenMist = c === clusterCount - 1 && t % 3 === 0;
        drawWrappedEllipseGlow(
          cx,
          cy,
          rx,
          ry,
          isGoldenMist ? 236 : isSunlit ? 74 : 16,
          isGoldenMist ? 253 : isSunlit ? 214 : 88,
          isGoldenMist ? 215 : isSunlit ? 152 : 62,
          isGoldenMist ? 0.16 : isSunlit ? 0.22 : 0.34
        );
      }
    }
  } else if (subjectId === 'chemistry') {
    // Sweeping high-altitude crystalline aurora ribbons across the upper hemisphere
    for (let wave = 0; wave < 5; wave++) {
      const baseY = h * (0.14 + wave * 0.042);
      const amp = h * (0.016 + (wave % 2) * 0.01);
      ctx.strokeStyle =
        wave % 2 === 0 ? 'rgba(45, 212, 191, 0.22)' : 'rgba(251, 191, 36, 0.15)';
      ctx.lineWidth = Math.max(2, h * 0.007);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const u = (x / w) * Math.PI * 2;
        const py =
          baseY +
          Math.sin(u * (2 + wave) + wave) * amp +
          Math.cos(u * 4 - wave * 0.7) * amp * 0.45;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }
  } else if (subjectId === 'ee') {
    // Crisp branching high-altitude plasma filaments across the storm-lit vault
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)';
    ctx.lineWidth = Math.max(1.1, w * 0.0005);
    for (let bolt = 0; bolt < 12; bolt++) {
      let bx = rand() * w;
      let by = h * (0.12 + rand() * 0.12);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      for (let seg = 0; seg < 7; seg++) {
        bx += (rand() - 0.5) * (w * 0.026);
        by += h * (0.016 + rand() * 0.02);
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
  } else if (subjectId === 'math' || subjectId === 'cs' || subjectId === 'ce') {
    // Subtle astronomical armillary parallels (`y >= 0.12h` so meridians never pinch at the zenith pole)
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.13)`;
    ctx.lineWidth = Math.max(1.0, w * 0.00038);
    for (let ring = 2; ring <= 6; ring++) {
      const y = (ring / 16) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  // 4. Delicate pinpoint celestial starlight / bioluminescent motes (`cosTheta <= 0.90` -> `sinTheta >= 0.43`,
  //    guaranteeing crisp tiny pinpoints with zero wide horizontal ovals near the zenith pole!)
  const starTotal = subjectId === 'biology' ? 180 : 380;
  for (let s = 0; s < starTotal; s++) {
    const cosTheta = 0.18 + rand() * 0.72;
    const theta = Math.acos(cosTheta);
    const sy = (theta / Math.PI) * h;
    const sinTheta = Math.max(0.42, Math.sin(theta));
    const sx = rand() * w;
    const srPx = Math.max(0.65, (w / 4096) * (0.85 + rand() * 1.15));
    const rxPx = srPx / sinTheta;
    const alpha = (0.24 + rand() * 0.52) * Math.min(1, (0.42 * h - sy) / (0.14 * h));
    if (alpha <= 0.02) continue;

    ctx.fillStyle =
      s % 4 === 0
        ? `rgba(253, 230, 138, ${alpha.toFixed(3)})`
        : s % 6 === 0
          ? `rgba(${ar}, ${ag}, ${ab}, ${alpha.toFixed(3)})`
          : `rgba(241, 245, 249, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(sx, sy, rxPx, srPx, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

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

/**
 * Builds 1 of 10 subject-authentic multi-part (`5–8` parts, varied roughness/metalness, grounded at `y = 0`)
 * 3D landmarks placed around the full 360° perimeter (including behind the freestanding Return Portal!).
 */
function buildSubjectPerimeterLandmark(
  subjectId: SubjectId,
  index: number,
  disposables: { geos: THREE.BufferGeometry[]; mats: THREE.Material[] },
  stoneAlbedoMap: THREE.Texture,
  stoneBumpMap: THREE.Texture | null
): THREE.Group {
  const group = new THREE.Group();
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.mats.push(m);
    return m;
  };

  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe7bd64,
      roughness: 0.24,
      metalness: 0.86,
      emissive: new THREE.Color(0x573708),
      emissiveIntensity: 0.18,
    })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.032,
      roughness: 0.82,
      metalness: 0.08,
    })
  );
  const paleStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.028,
      roughness: 0.56,
      metalness: 0.06,
    })
  );

  switch (subjectId) {
    case 'bighistory': {
      const tiers = [
        { w: 5.4, h: 1.0, y: 0.5 },
        { w: 4.1, h: 1.0, y: 1.5 },
        { w: 2.8, h: 1.0, y: 2.5 },
        { w: 1.6, h: 0.9, y: 3.45 },
      ];
      for (const t of tiers) {
        const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(t.w, t.h, t.w)), paleStoneMat);
        m.position.y = t.y;
        group.add(m);
      }
      const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.95, 1.25, 4)), goldMat);
      cap.rotation.y = Math.PI * 0.25;
      cap.position.y = 4.52;
      group.add(cap);

      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.55, 0.06, 12, 32)), goldMat);
      ring.position.y = 5.4;
      ring.rotation.x = 0.45 + (index % 3) * 0.2;
      group.add(ring);
      break;
    }
    case 'biology': {
      const leftPillar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.68, 0.92, 5.4, 8)),
        darkStoneMat
      );
      leftPillar.position.set(-1.55, 2.7, 0);
      const rightPillar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.68, 0.92, 5.4, 8)),
        darkStoneMat
      );
      rightPillar.position.set(1.55, 2.7, 0);
      const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.3, 0.85, 1.35)), paleStoneMat);
      lintel.position.set(0, 5.55, 0);

      const waterMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x34d399,
          roughness: 0.22,
          metalness: 0.14,
          emissive: new THREE.Color(0x059669),
          emissiveIntensity: 0.35,
          transparent: true,
          opacity: 0.76,
        })
      );
      const cascade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 5.1, 0.18)), waterMat);
      cascade.position.set(0, 2.65, 0);
      const basin = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(2.3, 2.5, 0.34, 16)),
        paleStoneMat
      );
      basin.position.set(0, 0.17, 0);
      const crownRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.82, 0.08, 10, 24)),
        goldMat
      );
      crownRing.position.set(0, 6.6, 0);
      group.add(leftPillar, rightPillar, lintel, cascade, basin, crownRing);
      break;
    }
    case 'chemistry': {
      const plinth = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(2.1, 2.5, 0.75, 8)),
        darkStoneMat
      );
      plinth.position.y = 0.375;
      group.add(plinth);

      const crystalMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x2dd4bf,
          roughness: 0.18,
          metalness: 0.25,
          emissive: new THREE.Color(0x0d9488),
          emissiveIntensity: 0.42,
        })
      );
      const specs = [
        { x: 0, z: 0, r: 0.56, h: 5.4, rx: 0.04, rz: -0.03 },
        { x: -0.85, z: 0.35, r: 0.4, h: 3.9, rx: 0.12, rz: 0.22 },
        { x: 0.88, z: -0.25, r: 0.42, h: 4.2, rx: -0.1, rz: -0.24 },
        { x: 0.2, z: 0.85, r: 0.34, h: 3.1, rx: 0.24, rz: -0.08 },
      ];
      for (const sp of specs) {
        const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(sp.r, sp.h, 6)), crystalMat);
        spire.position.set(sp.x, 0.7 + sp.h * 0.48, sp.z);
        spire.rotation.set(sp.rx, index * 0.7, sp.rz);
        group.add(spire);
      }
      const collar = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(1.45, 0.07, 10, 28)),
        goldMat
      );
      collar.rotation.x = Math.PI * 0.5;
      collar.position.y = 0.82;
      group.add(collar);
      break;
    }
    case 'physics': {
      const base = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.5, 1.95, 1.6, 16)),
        darkStoneMat
      );
      base.position.y = 0.8;
      const stem = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 2.0, 12)),
        goldMat
      );
      stem.position.y = 2.5;

      const planetMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xa78bfa,
          roughness: 0.3,
          metalness: 0.3,
          emissive: new THREE.Color(0x6d28d9),
          emissiveIntensity: 0.42,
        })
      );
      const planet = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.05, 20, 16)), planetMat);
      planet.position.y = 4.35;

      const ringA = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.85, 0.07, 10, 36)), goldMat);
      ringA.position.y = 4.35;
      ringA.rotation.set(1.12, 0.3 * index, 0.25);

      const ringB = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(2.35, 0.045, 10, 36)),
        paleStoneMat
      );
      ringB.position.y = 4.35;
      ringB.rotation.set(1.22, -0.25 * index, -0.18);

      const moon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 10)), goldMat);
      moon.position.set(2.1, 4.75, 0.4);
      group.add(base, stem, planet, ringA, ringB, moon);
      break;
    }
    case 'ee': {
      const base = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.7, 2.0, 0.9, 8)),
        darkStoneMat
      );
      base.position.y = 0.45;
      const copperMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd97742,
          roughness: 0.26,
          metalness: 0.86,
        })
      );
      const primaryCoil = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.25, 1.45, 0.85, 16)),
        copperMat
      );
      primaryCoil.position.y = 1.3;
      const resonator = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.48, 0.56, 3.6, 16)),
        copperMat
      );
      resonator.position.y = 3.5;
      const toroid = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(1.15, 0.34, 14, 28)),
        goldMat
      );
      toroid.rotation.x = Math.PI * 0.5;
      toroid.position.y = 5.45;

      const plasmaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x93c5fd,
          roughness: 0.16,
          metalness: 0.1,
          emissive: new THREE.Color(0x60a5fa),
          emissiveIntensity: 0.68,
        })
      );
      const corona = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36, 12, 10)), plasmaMat);
      corona.position.y = 6.15;
      group.add(base, primaryCoil, resonator, toroid, corona);
      break;
    }
    case 'ce': {
      const dieBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.55, 3.4)), darkStoneMat);
      dieBase.position.y = 0.275;
      const dieStep = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.45, 2.5)), goldMat);
      dieStep.position.y = 0.75;
      const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 5.2, 1.55)), darkStoneMat);
      tower.position.y = 3.55;

      const busMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          roughness: 0.22,
          metalness: 0.6,
          emissive: new THREE.Color(0xd97706),
          emissiveIntensity: 0.55,
        })
      );
      const busFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 4.6, 1.62)), busMat);
      busFront.position.y = 3.55;
      const busSide = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.62, 4.6, 0.24)), busMat);
      busSide.position.y = 3.55;
      const clockRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(1.1, 0.06, 10, 28)),
        goldMat
      );
      clockRing.rotation.x = Math.PI * 0.5;
      clockRing.position.y = 6.45;
      group.add(dieBase, dieStep, tower, busFront, busSide, clockRing);
      break;
    }
    case 'cs': {
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.7, 2.6)), darkStoneMat);
      plinth.position.y = 0.35;
      const collar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.35, 1.9)), goldMat);
      collar.position.y = 0.85;

      const sapphireMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0284c7,
          roughness: 0.2,
          metalness: 0.36,
          emissive: new THREE.Color(0x0369a1),
          emissiveIntensity: 0.38,
        })
      );
      const shaft = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.52, 0.78, 4.1, 6)),
        sapphireMat
      );
      shaft.position.y = 3.05;

      const cyanGlowMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x7dd3fc,
          roughness: 0.16,
          metalness: 0.2,
          emissive: new THREE.Color(0x38bdf8),
          emissiveIntensity: 0.65,
        })
      );
      const node = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.68, 0)), cyanGlowMat);
      node.position.y = 5.95;
      const halo = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.12, 0.05, 10, 28)), goldMat);
      halo.position.y = 5.95;
      halo.rotation.y = index * 0.4;
      group.add(plinth, collar, shaft, node, halo);
      break;
    }
    case 'math': {
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.55, 2.4)), paleStoneMat);
      plinth.position.y = 0.275;
      const column = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.68, 0.82, 2.5, 16)),
        paleStoneMat
      );
      column.position.y = 1.8;
      const cap = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.96, 0.78, 0.32, 16)),
        goldMat
      );
      cap.position.y = 3.2;

      const cyanMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x67e8f9,
          roughness: 0.2,
          metalness: 0.35,
          emissive: new THREE.Color(0x0891b2),
          emissiveIntensity: 0.45,
        })
      );
      const solidGeo =
        index % 2 === 0
          ? trackGeo(new THREE.TorusKnotGeometry(0.72, 0.2, 48, 10))
          : trackGeo(new THREE.IcosahedronGeometry(0.92, 0));
      const solid = new THREE.Mesh(solidGeo, goldMat);
      solid.position.y = 4.75;

      const gimbal = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(1.48, 0.055, 10, 32)),
        cyanMat
      );
      gimbal.position.y = 4.75;
      gimbal.rotation.set(0.55, index * 0.5, 0.35);
      group.add(plinth, column, cap, solid, gimbal);
      break;
    }
  }

  return group;
}

export function mountSubjectChamberWebglStage(
  options: SubjectChamberWebglStageOptions
): SubjectChamberWebglStageHandle {
  const { container, subjectId, cardCount, cardsData, worldVistaUrl, hallTextureUrls } = options;
  const palette = SUBJECT_PALETTES[subjectId] ?? SUBJECT_PALETTES.math;
  const archSpec =
    GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId) ?? GREAT_HALL_ARCHWAYS[0];

  const isSoftwareGl = detectSoftwareWebGl();
  const hasReturnCard =
    options.returningFromCardIndex !== undefined &&
    options.returningFromCardIndex !== null &&
    options.returningFromCardIndex >= 0;

  const navState = createSubjectChamberNavigationState({
    initiallyConjured: options.initiallyConjured || hasReturnCard,
  });
  const cardWorldNodes: ChamberCardWorldNode[] = buildChamberCardArcLayout(cardCount);

  // If returning from a Subtopic's Lessons room, position Odysseus comfortably facing that 3D monolith!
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
    navState.wizardBodyYaw = faceYaw;
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Calibrated zero-glare filmic exposure across mobile & desktop GPUs (no full-screen UnrealBloom whiteout!)
  renderer.toneMappingExposure = 0.94;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const initW = Math.max(320, container.clientWidth || window.innerWidth || 1280);
  const initH = Math.max(240, container.clientHeight || window.innerHeight || 800);
  renderer.setSize(initW, initH);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('data-testid', 'subject-chamber-webgl-canvas');
  let contextLost = false;
  const onContextLost = (ev: Event) => {
    ev.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored, false);
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.zenithHex);
  scene.fog = new THREE.FogExp2(palette.fogHex, 0.0105);

  let envRenderTarget: THREE.WebGLRenderTarget | null = null;
  if (!isSoftwareGl) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.30;
    pmremGenerator.dispose();
  }

  const camera = new THREE.PerspectiveCamera(53, initW / initH, 0.2, 160);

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

  // ============================================================================
  // 1. UNIFIED HIGH-RES 360° FULL-SPHERE ENVIRONMENT DOME UP TO ZENITH (`r = 49m`)
  // ============================================================================
  const useCompactDome = isSoftwareGl || Math.min(initW, initH) <= 900;
  const domeCanvas = document.createElement('canvas');
  domeCanvas.width = useCompactDome ? 2048 : 4096;
  domeCanvas.height = useCompactDome ? 1024 : 2048;

  const readyVista =
    options.preloadedVistaImage &&
    options.preloadedVistaImage.complete &&
    options.preloadedVistaImage.naturalWidth > 0
      ? options.preloadedVistaImage
      : null;

  paintSeamless360SubjectDomeCanvas(domeCanvas, subjectId, palette, readyVista);

  const domeTex = trackTex(new THREE.CanvasTexture(domeCanvas));
  domeTex.colorSpace = THREE.SRGBColorSpace;
  domeTex.wrapS = THREE.RepeatWrapping;
  domeTex.wrapT = THREE.ClampToEdgeWrapping;
  domeTex.anisotropy = maxAniso;

  const domeMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: domeTex,
      side: THREE.BackSide,
      fog: false,
    })
  );
  const domeSphere = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(49.0, isSoftwareGl ? 40 : 64, isSoftwareGl ? 28 : 44)),
    domeMat
  );
  domeSphere.position.y = 3.5;
  domeSphere.rotation.y = Math.PI * 0.5;
  scene.add(domeSphere);

  if (!readyVista) {
    const vistaImg = new Image();
    vistaImg.decoding = 'async';
    vistaImg.onload = () => {
      if (disposed || vistaImg.naturalWidth <= 0) return;
      paintSeamless360SubjectDomeCanvas(domeCanvas, subjectId, palette, vistaImg);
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

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8d2c7,
      map: floorMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : floorMicro.bump,
      bumpScale: 0.022,
      roughnessMap: isSoftwareGl ? null : floorMicro.roughness,
      roughness: 0.38,
      metalness: 0.08,
      envMapIntensity: 0.62,
    })
  );

  const texLoader = new THREE.TextureLoader();
  texLoader.load(
    hallTextureUrls.limestoneFlagstones,
    (tex) => {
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
    },
    undefined,
    () => {}
  );

  const floorMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(39.5, 64)), floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  // Sculpted 3D Outer Terrain / Faceted Stone Cliff Crags (`28` weathered outcrops around `r = 37.5m`)
  const ridgeCount = 28;
  const ridgeGeo = trackGeo(new THREE.DodecahedronGeometry(1.6, 0));
  ridgeGeo.translate(0, 0.35, 0);
  const ridgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      bumpMap: isSoftwareGl ? null : floorMicro.bump,
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  const ridgeInstanced = new THREE.InstancedMesh(ridgeGeo, ridgeMat, ridgeCount);
  const baseRidgeTint = new THREE.Color(palette.fogHex).lerp(new THREE.Color(0x475569), 0.55);
  for (let i = 0; i < ridgeCount; i++) {
    const a = (i / ridgeCount) * Math.PI * 2;
    const rad = 37.2 + (i % 3) * 0.75;
    const sx = 1.75 + ((i * 19) % 7) * 0.2;
    const sy = 0.46 + ((i * 23) % 6) * 0.16;
    const sz = 1.15 + ((i * 13) % 5) * 0.14;
    _ridgeDummy.position.set(Math.sin(a) * rad, -0.18, -Math.cos(a) * rad);
    _ridgeDummy.rotation.set(((i % 5) - 2) * 0.11, -a + (i % 4) * 0.35, ((i % 4) - 1.5) * 0.09);
    _ridgeDummy.scale.set(sx, sy, sz);
    _ridgeDummy.updateMatrix();
    ridgeInstanced.setMatrixAt(i, _ridgeDummy.matrix);
    const tint = baseRidgeTint.clone().multiplyScalar(0.78 + (i % 4) * 0.08);
    ridgeInstanced.setColorAt(i, tint);
  }
  if (ridgeInstanced.instanceColor) ridgeInstanced.instanceColor.needsUpdate = true;
  ridgeInstanced.computeBoundingSphere();
  scene.add(ridgeInstanced);

  // Concentric inlaid brass distance rings across the full `23.5m`-radius walkable arena + walkway guidelines
  const inlayBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe8bf70,
      roughness: 0.3,
      metalness: 0.82,
      emissive: new THREE.Color(0x4e3308),
      emissiveIntensity: 0.16,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  for (const r of [5.2, 10.6, 16.8, 23.45]) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(r - 0.055, r + 0.055, 72)),
      inlayBrassMat
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.016;
    scene.add(ring);
  }

  for (const xOff of [-1.38, 1.38]) {
    const runner = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.07, 17.4)),
      inlayBrassMat
    );
    runner.rotation.x = -Math.PI * 0.5;
    runner.position.set(xOff, 0.018, 0.7);
    scene.add(runner);
  }

  // ============================================================================
  // 3. 10 MULTI-PART 3D SUBJECT LANDMARKS AROUND THE FULL 360° PERIMETER
  //    (Including behind the freestanding Return Portal so rear exploration shines!)
  // ============================================================================
  const landmarkAnglesDeg = [-82, -52, 52, 82, 112, 142, 168, -168, -142, -112];
  for (let i = 0; i < landmarkAnglesDeg.length; i++) {
    const rad = (landmarkAnglesDeg[i] * Math.PI) / 180;
    const dist = 27.6 + (i % 2) * 1.9;
    const lx = Math.sin(rad) * dist;
    const lz = -Math.cos(rad) * dist;
    const landmark = buildSubjectPerimeterLandmark(
      subjectId,
      i,
      disposables,
      floorMicro.fallbackAlbedo,
      isSoftwareGl ? null : floorMicro.bump
    );
    const scaleJitter = 0.9 + ((i * 37) % 16) * 0.012;
    landmark.position.set(lx, 0, lz);
    landmark.rotation.y = -rad;
    landmark.scale.setScalar(scaleJitter);
    scene.add(landmark);
  }

  // ============================================================================
  // 4. CENTRAL FLOOR SIGIL (`(0, 0.026, +1.4m)`) + CONJURE SHOCKWAVE RING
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
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const sigilDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.22, 48)), sigilDiscMat);
  sigilDisc.rotation.x = -Math.PI * 0.5;
  sigilDisc.position.set(CHAMBER_SIGIL_X, 0.026, CHAMBER_SIGIL_Z);
  scene.add(sigilDisc);

  const sigilBezel = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(2.24, 0.055, 12, 48)),
    inlayBrassMat
  );
  sigilBezel.rotation.x = Math.PI * 0.5;
  sigilBezel.position.set(CHAMBER_SIGIL_X, 0.032, CHAMBER_SIGIL_Z);
  scene.add(sigilBezel);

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
  // 6. FREESTANDING TWO-SIDED 3D GOTHIC ENTRY / RETURN PORTAL (`(0, 0, +9.5m)`)
  //    Sculpted front & rear faces so Odysseus walks around and `14m` behind it!
  // ============================================================================
  const returnArchGroup = new THREE.Group();
  returnArchGroup.position.set(CHAMBER_RETURN_ARCH_X, 0, CHAMBER_RETURN_ARCH_Z);
  scene.add(returnArchGroup);

  const ashlarWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb5a184,
      map: floorMicro.fallbackAlbedo,
      bumpMap: isSoftwareGl ? null : floorMicro.bump,
      bumpScale: 0.024,
      roughness: 0.78,
      metalness: 0.06,
    })
  );
  const moltenGoldRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf3c979,
      roughness: 0.22,
      metalness: 0.86,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.52,
    })
  );

  // Left & Right Sculpted Octagonal Stone Jamb Columns (`x = ±2.05m`, matching obstacle collision!)
  for (const side of [-1, 1]) {
    const jx = side * CHAMBER_PORTAL_JAMB_OFFSET_X_M;
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.26, 0.42, 1.32)),
      ashlarWallMat
    );
    plinth.position.set(jx, 0.21, 0);

    const shaft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.54, 0.58, 4.45, 8)),
      ashlarWallMat
    );
    shaft.position.set(jx, 2.62, 0);
    shaft.rotation.y = Math.PI / 8;
    shaft.castShadow = !isSoftwareGl;
    shaft.receiveShadow = !isSoftwareGl;

    const capital = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.24, 0.36, 1.24)),
      ashlarWallMat
    );
    capital.position.set(jx, 4.98, 0);

    const pinnacle = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.46, 1.05, 4)),
      ashlarWallMat
    );
    pinnacle.position.set(jx, 6.28, 0);
    pinnacle.rotation.y = Math.PI * 0.25;

    returnArchGroup.add(plinth, shaft, capital, pinnacle);
  }

  // Two-sided Gothic Arch Header & Pointed Gable Crown (`y = 4.88..6.55m`)
  const archLintel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.28, 0.72, 1.16)),
    ashlarWallMat
  );
  archLintel.position.set(0, 5.26, 0);

  const archGable = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(2.15, 1.32, 4)),
    ashlarWallMat
  );
  archGable.position.set(0, 6.18, 0);
  archGable.rotation.y = Math.PI * 0.25;
  archGable.scale.set(1.18, 1.0, 0.38);

  const crownFinial = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
    moltenGoldRimMat
  );
  crownFinial.position.set(0, 6.95, 0);

  // Two-sided Flush Threshold Stone Slab (`y = 0.035m`)
  const thresholdStep = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 0.07, 1.44)),
    ashlarWallMat
  );
  thresholdStep.position.set(0, 0.035, 0);
  returnArchGroup.add(archLintel, archGable, crownFinial, thresholdStep);

  // Brushed-Gold Inner Doorway Trim on BOTH Front (`-Z`) and Rear (`+Z`) Faces!
  const goldPostGeo = trackGeo(new THREE.BoxGeometry(0.14, 4.86, 0.16));
  const goldLintelGeo = trackGeo(new THREE.BoxGeometry(2.86, 0.16, 0.16));
  for (const zFace of [-0.46, 0.46]) {
    const lPost = new THREE.Mesh(goldPostGeo, moltenGoldRimMat);
    lPost.position.set(-1.36, 2.45, zFace);
    const rPost = new THREE.Mesh(goldPostGeo, moltenGoldRimMat);
    rPost.position.set(1.36, 2.45, zFace);
    const tBar = new THREE.Mesh(goldLintelGeo, moltenGoldRimMat);
    tBar.position.set(0, 4.9, zFace);
    returnArchGroup.add(lPost, rPost, tBar);
  }

  // Double-sided Great Hall Shimmering Portal Veil inside the Freestanding Doorway (`z = 0`)
  const returnVistaTex = trackTex(createReturnGreatHallVistaTexture(maxAniso));
  const returnVistaMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: returnVistaTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    })
  );
  const returnVistaPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.62, 4.78)),
    returnVistaMat
  );
  returnVistaPlane.position.set(0, 2.45, 0);
  returnArchGroup.add(returnVistaPlane);

  // ============================================================================
  // 7. SKINNED 3D ODYSSEUS, 3D ODIE ARCTIC TERN, & 3D VOLUMETRIC VORTEX VFX
  // ============================================================================
  const odysseusRig = createOdysseus3DRig(maxAniso, isSoftwareGl);
  odysseusRig.group.position.set(navState.wizardX, 0, navState.wizardZ);
  odysseusRig.group.rotation.y = navState.wizardBodyYaw;
  scene.add(odysseusRig.group);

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

  const bundledV4Url = options.bundledV4ModelUrl ?? `./${ODYSSEUS_V4_ASSET_REL_PATH}`;
  const isDevSessionOverride = () => import.meta.env.DEV && isDevGlbSessionActive();
  const isDevRollbackToLegacy = () =>
    isDevSessionOverride() && getDevGlbSessionState().forceLegacyOriginal;

  let wizardVisible = options.wizardVisible !== false;
  let stageLoopReady = false;
  let devGlbRuntime: GreatHallGlbCharacterRuntime | null = null;
  let devGlbRuntimePromise: Promise<GreatHallGlbCharacterRuntime | null> | null = null;

  const createChamberCharacterRuntime = (): GreatHallGlbCharacterRuntime =>
    new GreatHallGlbCharacterRuntime(
      scene,
      isSoftwareGl,
      () => {
        if (stageLoopReady) requestRender();
      },
      {
        legacyRoots: [odysseusRig.group],
        birdRoot: odieRig.group,
        setBirdCut: (gone: number, clock: number) => {
          odieRig.dissolveBag.uDissolve01.value = gone;
          odieRig.dissolveBag.uDissolveTime.value = clock;
        },
        sunLightBaseIntensity: 1.55,
        sunHaloBaseOpacity: 0.72,
      }
    );

  // Hide legacy procedural wizard and mount cached bundled v4 (or dev override) SYNCHRONOUSLY
  // before shader prewarm and frame 0 (zero repeated downloads, zero legacy wizard flash!).
  const suppressLegacyOnMount = !isDevRollbackToLegacy();
  devGlbRuntime = createChamberCharacterRuntime();
  if (suppressLegacyOnMount) {
    hideLegacy([odysseusRig.group]);
    if (odysseusRig.staffPointLight) {
      odysseusRig.staffPointLight.intensity = 0;
    }
    if (isDevSessionOverride() && getDevGlbSessionState().cachedAsset) {
      if (!devGlbRuntime.mountFromSessionTemplateIfAvailable()) {
        void devGlbRuntime.hydrateFromSession();
      }
    } else if (!devGlbRuntime.mountFromBundledTemplateIfAvailable()) {
      void ensureBundledOdysseusV4Loaded(bundledV4Url).catch(() => {
        // Handled via reactive bundled loader error state & UI retry cover
      });
    }
  } else {
    odysseusRig.group.visible = wizardVisible;
  }

  let transfigMode: ChamberTransfigurationMode =
    initialReturnIdx !== null && !options.reducedMotion ? 'return' : 'idle';
  let transfigCardIdx: number | null = initialReturnIdx;
  let transfigElapsedSec = 0;
  let transfigLastFrameMs: number | null = null;
  let diveCompleteCb: (() => void) | null = null;
  let diveCompleted = false;
  let returnCompleted = false;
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
  const hemiLight = new THREE.HemisphereLight(palette.hemiSkyHex, palette.hemiGroundHex, 0.78);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(palette.keyLightHex, 1.26);
  keyLight.position.set(11.0, 18.5, 9.5);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 64;
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 26;
    keyLight.shadow.camera.bottom = -26;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const shrineAccentLight = new THREE.PointLight(palette.accentHex, 1.65, 24, 1.5);
  shrineAccentLight.position.set(0, 3.0, shrineCenterZ + 1.6);
  scene.add(shrineAccentLight);

  const sigilPointLight = new THREE.PointLight(0xfbbf24, 1.35, 11, 1.6);
  sigilPointLight.position.set(CHAMBER_SIGIL_X, 1.15, CHAMBER_SIGIL_Z);
  scene.add(sigilPointLight);

  const returnPortalLight = new THREE.PointLight(0xf59e0b, 1.55, 12, 1.6);
  returnPortalLight.position.set(CHAMBER_RETURN_ARCH_X, 2.8, CHAMBER_RETURN_ARCH_Z);
  scene.add(returnPortalLight);

  if (!isSoftwareGl) {
    // Pre-compile & GPU-upload ALL hidden Odie, Volumetric Vortex, shockwave, and mid-dissolve shaders/textures
    // offscreen on mount so the VERY FIRST Odysseus <-> Odie transformation per session runs completely glitch-free!
    const savedWizPos = odysseusRig.group.position.clone();
    const savedWizRotY = odysseusRig.group.rotation.y;
    const savedWizVis = odysseusRig.group.visible;

    camera.position.set(0, 1.45, 4.6);
    camera.lookAt(0, 1.25, 0);
    camera.updateMatrixWorld(true);

    if (suppressLegacyOnMount) {
      // Strictly never make the legacy procedural wizard visible when v4 is active or loading
      hideLegacy([odysseusRig.group]);
    } else {
      odysseusRig.group.position.set(0, 0, 0);
      odysseusRig.group.visible = true;
      odysseusRig.dissolveBag.uDissolve01.value = 0.5;
    }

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
    odysseusRig.group.position.copy(savedWizPos);
    odysseusRig.group.rotation.y = savedWizRotY;
    odysseusRig.group.visible = suppressLegacyOnMount ? false : savedWizVis;
    odysseusRig.dissolveBag.uDissolve01.value = 0;

    odieRig.group.visible = false;
    odieRig.dissolveBag.uDissolve01.value = 0;

    updateVolumetricVortex3DVfx(vortexVfx, {
      active: false,
      progress01: 0,
      intensity01: 0,
      timeSec: 0,
    });
    shockwaveRing.visible = false;

    if (suppressLegacyOnMount && devGlbRuntime?.isExplorerV4Active()) {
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

  // v4 travel controller
  const v4Travel = createTravel();
  let v4Mode: 'drive' | 'goal' | 'wheel' | 'stop' = 'stop';
  let v4DriveRight = 0;
  let v4DriveForward = 0;
  let v4GoalTarget: { x: number; z: number } | null = null;
  let v4ArrivedThisTick = false;

  const clearV4ManualInput = () => {
    v4Travel.reset();
    v4Mode = 'stop';
    v4DriveRight = 0;
    v4DriveForward = 0;
    v4GoalTarget = null;
  };
  const v4TouchRoute = createV4TouchRoute(navState, clearV4ManualInput, (u) =>
    applyChamberScrollThrust(navState, u, { isTouchWheel: true })
  );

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
    if (
      isDevSessionOverride() &&
      (getDevGlbSessionState().cachedAsset !== null || getDevGlbSessionState().forceLegacyOriginal)
    ) {
      return;
    }
    if (!devGlbRuntime) {
      devGlbRuntime = createChamberCharacterRuntime();
    }
    if (devGlbRuntime.isExplorerV4Active()) return;
    if (devGlbRuntime.mountFromBundledTemplateIfAvailable()) {
      hideLegacy([odysseusRig.group]);
      if (odysseusRig.staffPointLight) {
        odysseusRig.staffPointLight.intensity = 0;
      }
      if (!isSoftwareGl) {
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

  const isMotionActive = (): boolean => {
    if (v4TouchRoute.active) return true;
    if (devGlbRuntime?.isContinuousAnimationActive()) return true;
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
    if (disposed) return;
    const isPortraitMobile = viewportH > viewportW && viewportW < 640;
    const isCompact = viewportW < 640;
    const allowLegacyFallback = isDevSessionOverride();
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
    let showOriginalWizard = allowLegacyFallback && !isExplorerV4;
    let devGlbSnapshot: HallGlbRuntimeSnapshot | null = null;

    if (isExplorerV4 || !allowLegacyFallback) {
      hideLegacy([odysseusRig.group]);
      if (odysseusRig.staffPointLight) {
        odysseusRig.staffPointLight.intensity = 0;
      }
    }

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
                  const v4Step = v4Travel.step({
                    dt: dtStep,
                    now: nowSec,
                    mode: 'drive',
                    x: dirX,
                    z: dirZ,
                    amount,
                    measured: v4MeasuredPace,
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

      let frameMovedDist = 0;

      if (isExplorerV4 && !useV4TouchMove) {
        if (isSoftwareGl && simDtSec > 0.08) {
          let remDt = simDtSec;
          const firstDt = Math.min(0.08, remDt);
          const subPrevX0 = navState.wizardX;
          const subPrevZ0 = navState.wizardZ;
          step = stepSubjectChamberState(navState, firstDt, {
            isPortraitMobile,
            reducedMotion: options.reducedMotion,
            cardNodes: cardWorldNodes,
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
                navState.conjureState !== 'glimmer' ? cardWorldNodes : undefined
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
        showOriginalWizard = !allowLegacyFallback || isExplorerV4 ? false : glbTick.showOriginalWizard;
        devGlbSnapshot = glbTick.snapshot;
      }

      if (showOriginalWizard && !isExplorerV4) {
        odysseusRig.group.visible = wizardVisible;
        if (wizardVisible) {
          odysseusRig.group.position.set(navState.wizardX, 0, navState.wizardZ);
          odysseusRig.group.rotation.y = navState.wizardBodyYaw;
          updateOdysseus3DRig(odysseusRig, {
            stridePhaseRad: navState.stridePhaseRad,
            strideAmplitude01: step.strideAmplitude01,
            sprintBlend01: step.sprintBlend01,
            turnLeanRad: navState.turnLeanRad,
            idleTimeSec: navState.timeSec,
            headYawOffsetRad: navState.headLookYawOffsetRad,
            headPitchOffsetRad: navState.headLookPitchOffsetRad,
            staffRaise01: step.staffRaise01,
            transfigureSpread01: 0,
            dissolve01: 0,
            dtSec: clampedFrameDt,
            walkSpeedMps: navState.walkSpeedMps,
          });
        }
      } else {
        hideLegacy([odysseusRig.group]);
        if (odysseusRig.staffPointLight) {
          odysseusRig.staffPointLight.intensity = 0;
        }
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
        // ZERO legacy procedural wizard draw during v4 Odysseus -> Odie transformation
        hideLegacy([odysseusRig.group]);
        if (odysseusRig.staffPointLight) {
          odysseusRig.staffPointLight.intensity = 0;
        }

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
        showOriginalWizard = false;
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

        // STRICT ZERO POP-BACK: `sample.wizardVisible` is strictly `false` for 100% of `t01 >= 0.47`!
        odysseusRig.group.visible = allowLegacyFallback && wizardVisible && sample.wizardVisible;
        if (odysseusRig.group.visible) {
          odysseusRig.group.position.set(diveOrigin.wizardX, 0, diveOrigin.wizardZ);
          odysseusRig.group.rotation.y = diveOrigin.wizardBodyYaw;
          updateOdysseus3DRig(odysseusRig, {
            stridePhaseRad: navState.stridePhaseRad,
            strideAmplitude01: 0,
            sprintBlend01: 0,
            turnLeanRad: 0,
            idleTimeSec: navState.timeSec,
            headYawOffsetRad: 0,
            headPitchOffsetRad: 0.15,
            staffRaise01: sample.wizardStaffRaise01,
            transfigureSpread01: sample.wizardSpread01,
            dissolve01: sample.wizardDissolve01,
            dtSec: stepWallSec,
            walkSpeedMps: 0,
          });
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
      let stepWallSec = 0.06;
      if (transfigLastFrameMs === null) {
        transfigLastFrameMs = nowMs;
        stepWallSec = 0.08;
      } else {
        const maxTransfigStep = isSoftwareGl ? 1.85 : 0.55;
        stepWallSec = Math.min(Math.max(0.004, (nowMs - transfigLastFrameMs) / 1000), maxTransfigStep);
        transfigLastFrameMs = nowMs;
      }
      // If bundled v4 is still downloading on a cold return entry, hold elapsed return progress at 0
      // under the arrival transition cover until v4 mounts so neither legacy wizard nor clipped return flashes!
      if (!allowLegacyFallback && !isExplorerV4) {
        transfigElapsedSec = 0;
        transfigLastFrameMs = null;
      } else {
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
        // ZERO legacy procedural wizard draw during v4 Odie -> Odysseus return transformation
        hideLegacy([odysseusRig.group]);
        if (odysseusRig.staffPointLight) {
          odysseusRig.staffPointLight.intensity = 0;
        }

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
        showOriginalWizard = false;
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

        odysseusRig.group.visible = allowLegacyFallback && wizardVisible && sample.wizardVisible;
        if (odysseusRig.group.visible) {
          odysseusRig.group.position.set(navState.wizardX, 0, navState.wizardZ);
          odysseusRig.group.rotation.y = navState.wizardBodyYaw;
          updateOdysseus3DRig(odysseusRig, {
            stridePhaseRad: 0,
            strideAmplitude01: 0,
            sprintBlend01: 0,
            turnLeanRad: 0,
            idleTimeSec: navState.timeSec,
            headYawOffsetRad: 0,
            headPitchOffsetRad: 0,
            staffRaise01: sample.wizardStaffRaise01,
            transfigureSpread01: sample.wizardSpread01,
            dissolve01: sample.wizardDissolve01,
            dtSec: stepWallSec,
            walkSpeedMps: 0,
          });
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
        odysseusRig.dissolveBag.uDissolve01.value = 0;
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

    if (isExplorerV4 && devGlbRuntime) {
      devGlbRuntime.assertNoLegacyWizardDraw([odysseusRig.group]);
    }

    if (!contextLost) {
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
      (allowLegacyFallback &&
        (showOriginalWizard || devGlbSnapshot?.status === 'loaded'));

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
        : showOriginalWizard
          ? odysseusRig.group.visible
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

  const tick = () => {
    if (disposed) return;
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

    if (isSoftwareGl) {
      if (isMotionActive()) {
        afterDraw(tick);
      } else {
        loopRunning = false;
      }
    } else {
      frameHandle = window.requestAnimationFrame(tick);
    }
  };

  const requestRender = () => {
    if (disposed) return;
    if (!loopRunning) {
      loopRunning = true;
      lastTickMs = performance.now() - 16;
      frameHandle = window.requestAnimationFrame(tick);
    }
  };

  const handleResize = () => {
    if (disposed) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth || 1280);
    const h = Math.max(240, container.clientHeight || window.innerHeight || 800);
    viewportW = w;
    viewportH = h;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(container);
  window.addEventListener('resize', handleResize);

  void archSpec;

  stageLoopReady = true;
  requestRender();

  return {
    applyScrollThrust: (
      thrustUnits: number,
      sprintOpts?: {
        sprintHeld?: boolean;
        isContinuousKey?: boolean;
        isTouchWheel?: boolean;
      }
    ) => {
      if (transfigMode !== 'idle') return;
      if (thrustUnits < 0) {
        deliberateFocusCardIdx = null;
      }
      if (devGlbRuntime?.isExplorerV4Active() && sprintOpts?.isTouchWheel) {
        v4TouchRoute.push(thrustUnits);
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
      deliberateFocusCardIdx = null;
      const measuredMaxMps = devGlbRuntime
        ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
        : undefined;
      applyChamberStickMove(navState, moveRight, moveForward, dtSec, sprintHeld, measuredMaxMps);
      requestRender();
    },
    applyLookDelta: (dYawRad: number, dPitchRad: number) => {
      if (transfigMode !== 'idle') return;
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
      wizardVisible = visible;
      requestRender();
    },
    walkTowardCard: (cardIndex: number) => {
      if (transfigMode !== 'idle') return;
      v4TouchRoute.end(false);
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
        v4TouchRoute.end(false);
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
      v4TouchRoute.end(true);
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
      v4TouchRoute.end(true);
      v4GoalTarget = null;
      v4Travel.wheel(signedModelMeters, nowSec);
      if (v4Mode !== 'drive') {
        v4Mode = 'wheel';
      }
      requestRender();
    },
    setV4Drive(right: number, forward: number, active: boolean) {
      if (!devGlbRuntime?.isExplorerV4Active() || transfigMode !== 'idle') return;
      if (active && Math.hypot(right, forward) > 1e-3) {
        v4TouchRoute.end(true);
        v4DriveRight = right;
        v4DriveForward = forward;
        v4GoalTarget = null;
        v4Mode = 'drive';
      } else {
        v4DriveRight = 0;
        v4DriveForward = 0;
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
      v4GoalTarget = null;
      v4Mode = 'stop';
    },
    ...(import.meta.env.DEV
      ? {
          async loadDevGlbFile(file: File) {
            const rt = await ensureDevGlbRuntime();
            if (!rt || disposed) return null;
            v4TouchRoute.end(true);
            const snap = await rt.loadLocalFile(file);
            if (!disposed && rt.isExplorerV4Active()) {
              hideLegacy([odysseusRig.group]);
              if (odysseusRig.staffPointLight) {
                odysseusRig.staffPointLight.intensity = 0;
              }
              if (!isSoftwareGl) {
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
      unsubscribeBundledV4();
      v4TouchRoute.end(true);
      window.cancelAnimationFrame(frameHandle);
      window.clearTimeout(timeoutHandle);
      devGlbRuntime?.dispose();
      devGlbRuntime = null;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      monolithDeck.dispose();
      odysseusRig.dispose();
      odieRig.dispose();
      vortexVfx.dispose();
      envRenderTarget?.dispose();
      for (const g of disposables.geos) g.dispose();
      for (const m of disposables.mats) m.dispose();
      for (const t of disposables.texs) t.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored, false);
      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if already lost
      }
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
