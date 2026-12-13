/**
 * Cinema-Grade 360° + Floor-to-Sky-Dome Walkable Three.js WebGL Stage for Odyssey's 8 Subject Chambers.
 *
 * Matches the visual quality of `0:01–0:04` & `0:55` in `Odyssey-Intro-55s.mp4` with Tears of the Kingdom
 * 360° + vertical camera freedom, brisk jog/sprint traversal, and single-stage 3D volumetric transformations:
 *   • True 360-degree navigable 3D biome world with 3D hemispherical overhead sky dome & sculpted outer terrain ridge
 *   • Studio PBR `RoomEnvironment` IBL across all devices + GPU HDR `EffectComposer` + `UnrealBloomPass`
 *   • Full 3D articulated Odysseus character rig (`odyssey3dActors.ts`) with decoupled 360° camera orbit
 *   • Single-stage continuous in-world 3D volumetric `Odysseus <-> Golden-Turquoise Ribbon Vortex <-> 3D Odie`
 *     transformation & card flight with STRICT ZERO POP-BACK
 *   • Central Floor Sigil (`z = +2.0m`) where Odysseus waves his 3D golden sun-staff to conjure the 3D Subtopic cards
 *   • Distant `~1/10th`-screen starlight glimmer shrine (`z = -9.2m`) blooming into a curved 3D arc of monoliths
 *   • Glowing molten-gold Return Gothic Archway behind spawn (`z = +12.9m`) to glide back to the Great Hall
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { SubjectId } from '../types/curriculum';
import {
  CAMERA_MAX_PITCH_RAD,
  CAMERA_MIN_PITCH_RAD,
  GREAT_HALL_ARCHWAYS,
  clampHall,
  shortestAngleDelta,
  type PortalNeonIconId,
} from './greatHallMath';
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
import {
  CHAMBER_CARD_ARC_CENTER_X,
  CHAMBER_CARD_ARC_CENTER_Y,
  CHAMBER_CARD_ARC_CENTER_Z,
  CHAMBER_CARD_ARC_RADIUS_M,
  CHAMBER_RETURN_ARCH_X,
  CHAMBER_RETURN_ARCH_Z,
  CHAMBER_SIGIL_X,
  CHAMBER_SIGIL_Z,
  IN_WORLD_3D_DIVE_DURATION_SEC,
  IN_WORLD_3D_RETURN_DURATION_SEC,
  applyChamberLookDelta,
  applyChamberScrollThrust,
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
  /** Perspective CSS scale (`~0.24` from afar -> `~1.0` up close). */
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
}

export interface SubjectChamberWebglStageOptions {
  container: HTMLElement;
  subjectId: SubjectId;
  cardCount: number;
  worldVistaUrl: string;
  hallTextureUrls: GreatHallMaterialUrls;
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
    sprintOpts?: { sprintHeld?: boolean; isContinuousKey?: boolean }
  ) => void;
  applyLookDelta: (dYawRad: number, dPitchRad: number) => void;
  setCursorSteer: (normX: number | null, normY: number | null) => void;
  setCardInteractionLocked: (locked: boolean) => void;
  setWizardVisible: (visible: boolean) => void;
  walkTowardCard: (cardIndex: number) => void;
  triggerConjureNow: () => void;
  startSubtopicDive: (cardIndex: number, onComplete: () => void) => void;
  getState: () => Readonly<SubjectChamberNavigationState>;
  requestRender: () => void;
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
    zenithHex: 0x090514,
    fogHex: 0x261730,
    floorTintHex: 0xd8be98,
    keyLightHex: 0xffcf86,
    hemiSkyHex: 0xc084fc,
    hemiGroundHex: 0x3b2614,
    accentHex: 0xf59e0b,
    secondaryHex: 0x38bdf8,
    iconId: 'hourglass',
  },
  biology: {
    skyHex: 0x0b221c,
    zenithHex: 0x071a15,
    fogHex: 0x102e25,
    floorTintHex: 0xb6cfc0,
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
    floorTintHex: 0xa7cbd2,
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
    fogHex: 0x1b1338,
    floorTintHex: 0xc2b8d8,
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
    fogHex: 0x1c1740,
    floorTintHex: 0xbec2dc,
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
    fogHex: 0x241c12,
    floorTintHex: 0xd2c2a8,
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
    floorTintHex: 0xaec8dc,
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
    floorTintHex: 0xb8cde0,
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
 * Generates a domain-authentic 360° hemispherical overhead sky-dome texture (`1024x512`)
 * so pitching the camera `+72°` straight overhead reveals a seamless celestial/canopy vault
 * with zero open cylinder seam.
 */
function createSubjectSkyDomeTexture(
  subjectId: SubjectId,
  palette: SubjectEnvironmentPalette,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const cZenith = new THREE.Color(palette.zenithHex);
  const cSky = new THREE.Color(palette.skyHex);
  const cAccent = new THREE.Color(palette.accentHex);
  const cSecondary = new THREE.Color(palette.secondaryHex);

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, `#${cZenith.getHexString()}`);
  grad.addColorStop(0.58, `#${cSky.getHexString()}`);
  grad.addColorStop(1, `#${cSky.getHexString()}`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  let seed = 918273 + subjectId.charCodeAt(0) * 137;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Soft volumetric nebula / canopy skylight clouds
  for (let i = 0; i < 18; i++) {
    const cx = rand() * w;
    const cy = rand() * h * 0.78;
    const r = 70 + rand() * 150;
    const col = i % 2 === 0 ? cAccent : cSecondary;
    const cr = Math.round(col.r * 255);
    const cg = Math.round(col.g * 255);
    const cb = Math.round(col.b * 255);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, 0.22)`);
    g.addColorStop(0.55, `rgba(${cr}, ${cg}, ${cb}, 0.08)`);
    g.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Domain-specific zenith architecture / biome canopy / starfield
  if (subjectId === 'biology') {
    // Sunlit high rainforest skylight & overarching emerald canopy fronds
    const sun = ctx.createRadialGradient(w * 0.5, h * 0.14, 6, w * 0.5, h * 0.14, 210);
    sun.addColorStop(0, 'rgba(254, 249, 195, 0.52)');
    sun.addColorStop(0.42, 'rgba(110, 231, 183, 0.20)');
    sun.addColorStop(1, 'rgba(16, 46, 37, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(20, 83, 62, 0.55)';
    for (let b = 0; b < 28; b++) {
      const x0 = (b / 28) * w;
      ctx.lineWidth = 4 + rand() * 6;
      ctx.beginPath();
      ctx.moveTo(x0, h * 0.92);
      ctx.quadraticCurveTo(
        x0 + (rand() - 0.5) * 140,
        h * 0.45,
        w * 0.5 + (rand() - 0.5) * 260,
        h * (0.12 + rand() * 0.22)
      );
      ctx.stroke();
    }
  } else if (subjectId === 'math' || subjectId === 'cs' || subjectId === 'ce') {
    // Celestial geodesic / constellation lattice arcs across the zenith vault
    const ar = Math.round(cAccent.r * 255);
    const ag = Math.round(cAccent.g * 255);
    const ab = Math.round(cAccent.b * 255);
    ctx.strokeStyle = `rgba(${ar}, ${ag}, ${ab}, 0.24)`;
    ctx.lineWidth = 1.6;
    for (let ring = 1; ring <= 5; ring++) {
      const y = (ring / 6) * h * 0.82;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let mer = 0; mer < 16; mer++) {
      const x = (mer / 16) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h * 0.86);
      ctx.stroke();
    }
  } else if (subjectId === 'ee') {
    // High-altitude storm plasma filaments across the vault
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.36)';
    ctx.lineWidth = 2.0;
    for (let bolt = 0; bolt < 10; bolt++) {
      let bx = rand() * w;
      let by = h * 0.1 + rand() * h * 0.2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      for (let seg = 0; seg < 7; seg++) {
        bx += (rand() - 0.5) * 85;
        by += 26 + rand() * 34;
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
  }

  // Crisp starlight / bioluminescent motes across upper 82% of dome
  for (let s = 0; s < 220; s++) {
    const sx = rand() * w;
    const sy = rand() * h * 0.82;
    const sr = 0.7 + rand() * 1.7;
    const alpha = (0.28 + rand() * 0.65) * (1 - sy / (h * 0.9));
    ctx.fillStyle = s % 5 === 0 ? `rgba(253, 230, 138, ${alpha})` : `rgba(240, 249, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smooth bottom equator blend into `palette.skyHex` + transparent skirt so dome overlaps `vistaCyl` invisibly
  const destOut = ctx.createLinearGradient(0, h * 0.78, 0, h);
  destOut.addColorStop(0, 'rgba(0,0,0,0)');
  destOut.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = destOut;
  ctx.fillRect(0, h * 0.78, w, h * 0.22);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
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
  const cr = Math.round(baseColor.r * 175);
  const cg = Math.round(baseColor.g * 175);
  const cb = Math.round(baseColor.b * 175);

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

  aCtx.fillStyle = `rgb(${Math.max(24, cr - 48)}, ${Math.max(24, cg - 48)}, ${Math.max(24, cb - 48)})`;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#484848';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#BCBCBC';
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
      const sr = Math.min(245, Math.round(cr + tone * 28));
      const sg = Math.min(245, Math.round(cg + tone * 28));
      const sb = Math.min(245, Math.round(cb + tone * 28));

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

        const rv = Math.round(66 + rand() * 54);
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
  g.addColorStop(0, 'rgba(255, 253, 240, 1)');
  g.addColorStop(0.2, 'rgba(253, 224, 132, 0.82)');
  g.addColorStop(0.52, 'rgba(56, 189, 248, 0.32)');
  g.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(255, 250, 224, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(64, 12);
  ctx.lineTo(64, 116);
  ctx.moveTo(12, 64);
  ctx.lineTo(116, 64);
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
  glow.addColorStop(0, 'rgba(255, 242, 186, 0.44)');
  glow.addColorStop(0.45, 'rgba(245, 182, 66, 0.20)');
  glow.addColorStop(0.78, 'rgba(45, 212, 191, 0.14)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(253, 224, 122, 0.92)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 226, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.80)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 186, 0, Math.PI * 2);
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 188 : 204;
    const r1 = 224;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 236, 168, 0.9)' : 'rgba(103, 232, 249, 0.65)';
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
  ctx.fillStyle = 'rgba(253, 224, 122, 0.16)';
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 4;
  ctx.stroke();

  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 44);
  core.addColorStop(0, 'rgba(255, 252, 232, 0.96)');
  core.addColorStop(0.55, 'rgba(251, 191, 36, 0.55)');
  core.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();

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
  g.addColorStop(0, '#5B4630');
  g.addColorStop(0.32, '#D9A95B');
  g.addColorStop(0.62, '#FDE68A');
  g.addColorStop(1, '#9A7B56');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(78, 56, 34, 0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const inset = 16 + i * 22;
    ctx.beginPath();
    ctx.moveTo(inset, h);
    ctx.quadraticCurveTo(inset, 70 + i * 18, w * 0.5, 36 + i * 16);
    ctx.quadraticCurveTo(w - inset, 70 + i * 18, w - inset, h);
    ctx.stroke();
  }

  const sun = ctx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.42, 110);
  sun.addColorStop(0, 'rgba(255, 252, 232, 0.94)');
  sun.addColorStop(0.5, 'rgba(251, 191, 36, 0.45)');
  sun.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Builds 1 of 8 subject-authentic multi-part (`5–8` parts, varied roughness/metalness, grounded at `y = 0`)
 * 3D landmarks placed around the 360° perimeter of the Subject Chamber.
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
      color: 0xf4c96b,
      roughness: 0.22,
      metalness: 0.88,
      emissive: new THREE.Color(0x6b440a),
      emissiveIntensity: 0.25,
    })
  );
  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.032,
      roughness: 0.8,
      metalness: 0.08,
    })
  );
  const paleStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: stoneAlbedoMap,
      bumpMap: stoneBumpMap,
      bumpScale: 0.028,
      roughness: 0.52,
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
          roughness: 0.16,
          metalness: 0.15,
          emissive: new THREE.Color(0x10b981),
          emissiveIntensity: 0.55,
          transparent: true,
          opacity: 0.78,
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
          roughness: 0.14,
          metalness: 0.25,
          emissive: new THREE.Color(0x0d9488),
          emissiveIntensity: 0.62,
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
          roughness: 0.28,
          metalness: 0.32,
          emissive: new THREE.Color(0x6d28d9),
          emissiveIntensity: 0.58,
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
          roughness: 0.1,
          metalness: 0.1,
          emissive: new THREE.Color(0x60a5fa),
          emissiveIntensity: 1.15,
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
          roughness: 0.18,
          metalness: 0.6,
          emissive: new THREE.Color(0xf59e0b),
          emissiveIntensity: 0.9,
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
          roughness: 0.16,
          metalness: 0.36,
          emissive: new THREE.Color(0x0369a1),
          emissiveIntensity: 0.55,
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
          roughness: 0.12,
          metalness: 0.2,
          emissive: new THREE.Color(0x38bdf8),
          emissiveIntensity: 1.05,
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
          roughness: 0.16,
          metalness: 0.35,
          emissive: new THREE.Color(0x0891b2),
          emissiveIntensity: 0.65,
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
  const { container, subjectId, cardCount, worldVistaUrl, hallTextureUrls } = options;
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

  // If returning from a Subtopic's Lessons room, position Odysseus comfortably facing that card!
  const initialReturnIdx = hasReturnCard
    ? clampHall(options.returningFromCardIndex!, 0, Math.max(0, cardWorldNodes.length - 1))
    : null;
  if (initialReturnIdx !== null && cardWorldNodes[initialReturnIdx]) {
    const rNode = cardWorldNodes[initialReturnIdx];
    const dirX = CHAMBER_CARD_ARC_CENTER_X - rNode.worldX;
    const dirZ = CHAMBER_CARD_ARC_CENTER_Z - rNode.worldZ;
    const len = Math.max(0.001, Math.hypot(dirX, dirZ));
    navState.wizardX = rNode.worldX + (dirX / len) * 3.6;
    navState.wizardZ = rNode.worldZ + (dirZ / len) * 3.6;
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
  renderer.toneMappingExposure = 1.12;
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
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.zenithHex);
  scene.fog = new THREE.FogExp2(palette.fogHex, 0.0135);

  // Studio PBR RoomEnvironment IBL enabled across ALL devices so brushed gold, velvet & wet stone shine identically
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRenderTarget.texture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(53, initW / initH, 0.2, 130);

  // GPU HDR Post-Processing Bloom Pipeline (skipped cleanly on CPU software WebGL)
  let composer: EffectComposer | null = null;
  let bloomPass: UnrealBloomPass | null = null;
  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(Math.max(1, Math.floor(initW * 0.5)), Math.max(1, Math.floor(initH * 0.5))),
      0.34,
      0.52,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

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
  // 1. 360° PANORAMIC VISTA CYLINDER + 3D HEMISPHERICAL OVERHEAD SKY DOME
  // ============================================================================
  const vistaCanvas = document.createElement('canvas');
  vistaCanvas.width = 2048;
  vistaCanvas.height = 768;
  const vCtx = vistaCanvas.getContext('2d')!;

  const paintFallbackVista = () => {
    const sky = vCtx.createLinearGradient(0, 0, 0, vistaCanvas.height);
    const cTop = new THREE.Color(palette.skyHex);
    const cMid = new THREE.Color(palette.fogHex);
    const cAcc = new THREE.Color(palette.accentHex);
    sky.addColorStop(0, `#${cTop.getHexString()}`);
    sky.addColorStop(0.56, `#${cMid.getHexString()}`);
    sky.addColorStop(0.78, `#${cAcc.clone().multiplyScalar(0.35).getHexString()}`);
    sky.addColorStop(1, `#${cTop.getHexString()}`);
    vCtx.fillStyle = sky;
    vCtx.fillRect(0, 0, vistaCanvas.width, vistaCanvas.height);
    paintSubjectVistaOverlay(vCtx, subjectId, vistaCanvas.width, vistaCanvas.height);
  };
  paintFallbackVista();

  const vistaTex = trackTex(new THREE.CanvasTexture(vistaCanvas));
  vistaTex.colorSpace = THREE.SRGBColorSpace;
  vistaTex.wrapS = THREE.RepeatWrapping;
  vistaTex.wrapT = THREE.ClampToEdgeWrapping;
  vistaTex.anisotropy = maxAniso;

  const vistaCylMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: vistaTex,
      side: THREE.BackSide,
      fog: false,
    })
  );
  const vistaCyl = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(34.5, 34.5, 29, 48, 1, true)),
    vistaCylMat
  );
  vistaCyl.position.y = 11.2;
  vistaCyl.rotation.y = Math.PI * 0.5;
  scene.add(vistaCyl);

  // 3D Hemispherical Overhead Sky Dome capping `vistaCyl` seamlessly up to `y = 46m` zenith!
  const skyDomeTex = trackTex(createSubjectSkyDomeTexture(subjectId, palette, maxAniso));
  const skyDomeMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyDomeTex,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  const skyDomeMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(38.5, 40, 20, 0, Math.PI * 2, 0, 1.12)),
    skyDomeMat
  );
  skyDomeMesh.position.y = 7.6;
  skyDomeMesh.renderOrder = 1;
  scene.add(skyDomeMesh);

  const vistaImg = new Image();
  vistaImg.decoding = 'async';
  vistaImg.onload = () => {
    if (disposed || vistaImg.naturalWidth <= 0) return;
    const hw = vistaCanvas.width * 0.5;
    const h = vistaCanvas.height;
    vCtx.save();
    vCtx.drawImage(vistaImg, 0, 0, hw, h);
    vCtx.translate(vistaCanvas.width, 0);
    vCtx.scale(-1, 1);
    vCtx.drawImage(vistaImg, 0, 0, hw, h);
    vCtx.restore();

    paintSubjectVistaOverlay(vCtx, subjectId, vistaCanvas.width, vistaCanvas.height);

    // Top sky feather into `palette.skyHex` so cylinder rim meets the 3D overhead Sky Dome seamlessly
    const topFade = vCtx.createLinearGradient(0, 0, 0, h * 0.18);
    const skyHexStr = `#${new THREE.Color(palette.skyHex).getHexString()}`;
    topFade.addColorStop(0, skyHexStr);
    topFade.addColorStop(1, 'rgba(0,0,0,0)');
    vCtx.fillStyle = topFade;
    vCtx.fillRect(0, 0, vistaCanvas.width, h * 0.18);

    // Bottom horizon blend into the floor perimeter
    const floorFade = vCtx.createLinearGradient(0, h * 0.74, 0, h);
    const fogHexStr = `#${new THREE.Color(palette.fogHex).getHexString()}`;
    floorFade.addColorStop(0, 'rgba(0,0,0,0)');
    floorFade.addColorStop(1, fogHexStr);
    vCtx.fillStyle = floorFade;
    vCtx.fillRect(0, h * 0.74, vistaCanvas.width, h * 0.26);

    vistaTex.needsUpdate = true;
    requestRender();
  };
  vistaImg.src = worldVistaUrl;

  // ============================================================================
  // 2. WET-POLISHED PERSPECTIVE GROUND PLANE, BRASS RINGS & 3D OUTER TERRAIN RIM
  // ============================================================================
  const floorMicro = createChamberFloorMicroMaps(maxAniso, 14, 14, palette.floorTintHex);
  trackTex(floorMicro.fallbackAlbedo);
  trackTex(floorMicro.bump);
  trackTex(floorMicro.roughness);

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorMicro.fallbackAlbedo,
      bumpMap: floorMicro.bump,
      bumpScale: 0.022,
      roughnessMap: floorMicro.roughness,
      roughness: 0.34,
      metalness: 0.1,
      envMapIntensity: 0.9,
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
      tex.repeat.set(14, 14);
      tex.anisotropy = maxAniso;
      floorMat.map = tex;
      floorMat.color.setHex(0xffffff);
      floorMat.needsUpdate = true;
      requestRender();
    },
    undefined,
    () => {}
  );

  const floorMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(34.6, 48)), floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.receiveShadow = !isSoftwareGl;
  scene.add(floorMesh);

  // Sculpted 3D Outer Terrain / Faceted Stone Cliff Crags (`24` low-profile weathered basalt/slate outcrops grounding the horizon)
  const ridgeCount = 24;
  const ridgeGeo = trackGeo(new THREE.DodecahedronGeometry(1.45, 0));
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
    const rad = 33.4 + (i % 3) * 0.65;
    const sx = 1.65 + ((i * 19) % 7) * 0.18;
    const sy = 0.42 + ((i * 23) % 6) * 0.14;
    const sz = 1.05 + ((i * 13) % 5) * 0.12;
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

  // Concentric inlaid brass distance rings + walkway guidelines
  const inlayBrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf3c979,
      roughness: 0.26,
      metalness: 0.85,
      emissive: new THREE.Color(0x5c3c09),
      emissiveIntensity: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  for (const r of [4.8, 9.2, 13.45]) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(r - 0.055, r + 0.055, 64)),
      inlayBrassMat
    );
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.y = 0.016;
    scene.add(ring);
  }

  for (const xOff of [-1.45, 1.45]) {
    const runner = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.075, 19.6)),
      inlayBrassMat
    );
    runner.rotation.x = -Math.PI * 0.5;
    runner.position.set(xOff, 0.018, 2.8);
    scene.add(runner);
  }

  // ============================================================================
  // 3. 8 MULTI-PART 3D SUBJECT LANDMARKS AROUND THE 360° PERIMETER
  // ============================================================================
  const landmarkAnglesDeg = [-84, -56, 56, 84, 114, 146, -146, -114];
  for (let i = 0; i < landmarkAnglesDeg.length; i++) {
    const rad = (landmarkAnglesDeg[i] * Math.PI) / 180;
    const dist = 24.6 + (i % 2) * 1.8;
    const lx = Math.sin(rad) * dist;
    const lz = -Math.cos(rad) * dist;
    const landmark = buildSubjectPerimeterLandmark(
      subjectId,
      i,
      disposables,
      floorMicro.fallbackAlbedo,
      isSoftwareGl ? null : floorMicro.bump
    );
    const scaleJitter = 0.88 + ((i * 37) % 16) * 0.01;
    landmark.position.set(lx, 0, lz);
    landmark.rotation.y = -rad;
    landmark.scale.setScalar(scaleJitter);
    scene.add(landmark);
  }

  // ============================================================================
  // 4. CENTRAL FLOOR SIGIL (`(0, 0.026, +2.0m)`) + CONJURE SHOCKWAVE RING
  // ============================================================================
  const sigilTex = trackTex(createCentralFloorSigilTexture(maxAniso));
  const sigilDiscMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: sigilTex,
      transparent: true,
      opacity: 0.92,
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
  // 5. DISTANT ~1/10th-SCREEN GLIMMER SHRINE & CURVED 3D CARD ARC (`z = -9.2m`)
  // ============================================================================
  const plinthStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262c38,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  for (const node of cardWorldNodes) {
    const pad = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.62, 0.76, 0.12, 20)),
      plinthStoneMat
    );
    pad.position.set(node.worldX, 0.06, node.worldZ);
    const rim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.64, 0.035, 8, 24)),
      inlayBrassMat
    );
    rim.rotation.x = Math.PI * 0.5;
    rim.position.set(node.worldX, 0.125, node.worldZ);
    scene.add(pad, rim);
  }

  const ribbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.2,
      metalness: 0.65,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: navState.conjureState === 'conjured' ? 0.82 : 0,
      depthWrite: false,
    })
  );
  if (cardWorldNodes.length >= 2) {
    const curvePts = cardWorldNodes.map(
      (n, idx) =>
        new THREE.Vector3(
          n.worldX,
          n.worldY - 0.12 + Math.sin(idx * 1.15) * 0.08,
          n.worldZ + 0.08
        )
    );
    const catmull = new THREE.CatmullRomCurve3(curvePts);
    const tubeGeo = trackGeo(new THREE.TubeGeometry(catmull, 44, 0.028, 8, false));
    const ribbonMesh = new THREE.Mesh(tubeGeo, ribbonMat);
    scene.add(ribbonMesh);
  }

  const starTex = trackTex(createStarGlowTexture());
  const glimmerGroup = new THREE.Group();
  const shrineCenterZ = CHAMBER_CARD_ARC_CENTER_Z - CHAMBER_CARD_ARC_RADIUS_M; // -9.2m
  glimmerGroup.position.set(CHAMBER_CARD_ARC_CENTER_X, CHAMBER_CARD_ARC_CENTER_Y, shrineCenterZ);
  scene.add(glimmerGroup);

  const shrineIconTex = trackTex(createPortalNeonIconTexture(palette.iconId, maxAniso));
  const shrineIconMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shrineIconTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const shrineIconPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.35, 1.35)),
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
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const sp = new THREE.Sprite(sMat);
    const scale = 0.34 + (i % 4) * 0.11;
    sp.scale.set(scale, scale, 1);
    const u = (i / (starCount - 1)) * 2 - 1;
    const orbitX = u * 1.72;
    const orbitY = Math.sin(i * 1.7) * 0.52;
    const orbitZ = Math.cos(i * 1.3) * 0.45;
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
  // 6. GLOWING GOLDEN RETURN GOTHIC ARCHWAY BEHIND SPAWN (`(0, 0, +12.9m)`)
  // ============================================================================
  const returnArchGroup = new THREE.Group();
  returnArchGroup.position.set(CHAMBER_RETURN_ARCH_X, 0, CHAMBER_RETURN_ARCH_Z);
  scene.add(returnArchGroup);

  const ashlarWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb8a384,
      roughness: 0.78,
      metalness: 0.06,
    })
  );
  const leftWallJamb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 6.4, 1.1)),
    ashlarWallMat
  );
  leftWallJamb.position.set(-2.75, 3.2, 0);
  const rightWallJamb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.6, 6.4, 1.1)),
    ashlarWallMat
  );
  rightWallJamb.position.set(2.75, 3.2, 0);
  const archHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.1, 1.65, 1.15)),
    ashlarWallMat
  );
  archHeader.position.set(0, 5.85, 0);
  const thresholdStep = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.4, 0.14, 1.5)),
    ashlarWallMat
  );
  thresholdStep.position.set(0, 0.07, -0.15);
  returnArchGroup.add(leftWallJamb, rightWallJamb, archHeader, thresholdStep);

  const moltenGoldRimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.18,
      metalness: 0.86,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 1.15,
    })
  );
  const leftGoldPost = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 4.9, 0.28)),
    moltenGoldRimMat
  );
  leftGoldPost.position.set(-1.42, 2.45, -0.45);
  const rightGoldPost = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.16, 4.9, 0.28)),
    moltenGoldRimMat
  );
  rightGoldPost.position.set(1.42, 2.45, -0.45);
  const topGoldArch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.0, 0.18, 0.28)),
    moltenGoldRimMat
  );
  topGoldArch.position.set(0, 4.92, -0.45);
  returnArchGroup.add(leftGoldPost, rightGoldPost, topGoldArch);

  const returnVistaTex = trackTex(createReturnGreatHallVistaTexture(maxAniso));
  const returnVistaMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: returnVistaTex,
      side: THREE.FrontSide,
    })
  );
  const returnVistaPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.76, 4.82)),
    returnVistaMat
  );
  returnVistaPlane.position.set(0, 2.45, -0.38);
  returnVistaPlane.rotation.y = Math.PI;
  returnArchGroup.add(returnVistaPlane);

  // ============================================================================
  // 7. 3D ARTICULATED ODYSSEUS, 3D ODIE ARCTIC TERN, & 3D VOLUMETRIC VORTEX VFX
  // ============================================================================
  const odysseusRig = createOdysseus3DRig(maxAniso, isSoftwareGl);
  odysseusRig.group.position.set(navState.wizardX, 0, navState.wizardZ);
  odysseusRig.group.rotation.y = navState.wizardBodyYaw;
  scene.add(odysseusRig.group);

  const odieRig = createOdie3DRig(maxAniso, isSoftwareGl);
  odieRig.group.visible = false;
  scene.add(odieRig.group);

  const vortexVfx = createVolumetricVortex3DVfx(maxAniso, isSoftwareGl);
  vortexVfx.group.visible = false;
  scene.add(vortexVfx.group);

  let wizardVisible = options.wizardVisible !== false;
  odysseusRig.group.visible = wizardVisible;

  // Single-stage in-world 3D volumetric transfiguration state machine (wall-clock synced so CPU & GPU finish in exact real time!)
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
  // 8. BALANCED 3-POINT STUDIO & WORLD LIGHTING RIG
  // ============================================================================
  const hemiLight = new THREE.HemisphereLight(palette.hemiSkyHex, palette.hemiGroundHex, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(palette.keyLightHex, 2.15);
  keyLight.position.set(9.5, 16.5, 8.0);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 48;
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const shrineAccentLight = new THREE.PointLight(palette.accentHex, 4.2, 22, 1.5);
  shrineAccentLight.position.set(0, 3.2, shrineCenterZ + 1.4);
  scene.add(shrineAccentLight);

  const sigilPointLight = new THREE.PointLight(0xfbbf24, 2.6, 12, 1.6);
  sigilPointLight.position.set(CHAMBER_SIGIL_X, 1.2, CHAMBER_SIGIL_Z);
  scene.add(sigilPointLight);

  const returnPortalLight = new THREE.PointLight(0xf59e0b, 3.4, 12, 1.6);
  returnPortalLight.position.set(CHAMBER_RETURN_ARCH_X, 2.8, CHAMBER_RETURN_ARCH_Z - 1.0);
  scene.add(returnPortalLight);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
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

  const renderSingleFrame = (dtSec: number) => {
    if (disposed) return;
    const isPortraitMobile = viewportH > viewportW && viewportW < 640;
    const isCompact = viewportW < 640;

    const maxStepDt = isSoftwareGl ? 2.4 : 0.45;
    const clampedFrameDt = clampHall(dtSec, 0.004, maxStepDt);

    let step: ReturnType<typeof stepSubjectChamberState>;
    let transfigProgress01 = 0;
    let portalVeilAlpha = 0;

    if (transfigMode === 'idle') {
      let remDt = clampedFrameDt;
      step = stepSubjectChamberState(navState, Math.min(0.045, remDt), {
        isPortraitMobile,
        reducedMotion: options.reducedMotion,
      });
      remDt -= Math.min(0.045, remDt);

      let accFootstep = step.footstepSide;
      let accConjure = step.justTriggeredConjure;
      let accExit = step.shouldExitToHall;

      while (remDt > 1e-4) {
        const subDt = Math.min(0.045, remDt);
        step = stepSubjectChamberState(navState, subDt, {
          isPortraitMobile,
          reducedMotion: options.reducedMotion,
        });
        if (step.footstepSide) accFootstep = step.footstepSide;
        if (step.justTriggeredConjure) accConjure = true;
        if (step.shouldExitToHall) accExit = true;
        remDt -= subDt;
      }
      step.footstepSide = accFootstep;
      step.justTriggeredConjure = accConjure;
      step.shouldExitToHall = accExit;
      lastCameraPose = { ...step.camera };

      // Update 3D Camera
      camera.position.set(step.camera.camX, step.camera.camY, step.camera.camZ);
      camera.lookAt(step.camera.lookX, step.camera.lookY, step.camera.lookZ);
      if (Math.abs(camera.fov - step.camera.fovDeg) > 0.02) {
        camera.fov = step.camera.fovDeg;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      // Update 3D Articulated Odysseus
      odieRig.group.visible = false;
      vortexVfx.group.visible = false;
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
        });
      }
    } else if (transfigMode === 'dive') {
      const nowMs = performance.now();
      let stepWallSec = 0.06;
      if (transfigLastFrameMs === null) {
        transfigLastFrameMs = nowMs;
        stepWallSec = 0.08;
      } else {
        stepWallSec = Math.min(Math.max(0.004, (nowMs - transfigLastFrameMs) / 1000), 0.55);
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

      // STRICT ZERO POP-BACK: `sample.wizardVisible` is strictly `false` for 100% of `t01 >= 0.47`!
      odysseusRig.group.visible = wizardVisible && sample.wizardVisible;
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
        });
      }

      vortexVfx.group.position.set(diveOrigin.wizardX, 0, diveOrigin.wizardZ);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: false,
      });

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

      camera.position.set(sample.camera.camX, sample.camera.camY, sample.camera.camZ);
      camera.lookAt(sample.camera.lookX, sample.camera.lookY, sample.camera.lookZ);
      if (Math.abs(camera.fov - sample.camera.fovDeg) > 0.02) {
        camera.fov = sample.camera.fovDeg;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();

      // Keep telemetry step snapshot calm without footsteps or exit triggers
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
      // `transfigMode === 'return'` (`0:01 -> 0:04` reverse 3D Odie -> Golden-Teal Vortex -> 3D Odysseus!)
      const nowMs = performance.now();
      let stepWallSec = 0.06;
      if (transfigLastFrameMs === null) {
        transfigLastFrameMs = nowMs;
        stepWallSec = 0.08;
      } else {
        stepWallSec = Math.min(Math.max(0.004, (nowMs - transfigLastFrameMs) / 1000), 0.55);
        transfigLastFrameMs = nowMs;
      }
      navState.timeSec += stepWallSec;
      transfigElapsedSec += stepWallSec;
      transfigProgress01 = clampHall(transfigElapsedSec / IN_WORLD_3D_RETURN_DURATION_SEC, 0, 1);

      const baseStep = stepSubjectChamberState(navState, 0, {
        isPortraitMobile,
        reducedMotion: options.reducedMotion,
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

      odysseusRig.group.visible = wizardVisible && sample.wizardVisible;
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
        });
      }

      vortexVfx.group.position.set(navState.wizardX, 0, navState.wizardZ);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: true,
      });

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
        vortexVfx.group.visible = false;
        odysseusRig.dissolveBag.uDissolve01.value = 0;
        options.onReturnTransfigurationComplete?.();
      }
    }

    // Hide Return Archway mesh only while the 3rd-person camera hovers directly behind it at entrance spawn
    returnArchGroup.visible = camera.position.z <= CHAMBER_RETURN_ARCH_Z - 0.85;

    // Update Central Floor Sigil & Conjuring Shockwave
    sigilDisc.rotation.z = navState.timeSec * 0.16;
    if (navState.conjureState === 'conjuring') {
      const p = navState.conjureProgress01;
      shockwaveRing.visible = true;
      const s = 1 + p * 4.4;
      shockwaveRing.scale.set(s, s, 1);
      shockwaveMat.opacity = Math.sin(p * Math.PI) * 0.85;
      sigilPointLight.intensity = 2.6 + Math.sin(p * Math.PI) * 5.2;
    } else {
      shockwaveRing.visible = false;
      sigilPointLight.intensity = navState.conjureState === 'glimmer' ? 2.8 : 1.6;
    }

    // Update Distant Glimmer Cluster & Golden Journey Ribbon
    const cp = navState.conjureProgress01;
    ribbonMat.opacity = cp * 0.84;
    shrineIconPlane.rotation.y = camera.rotation.y;
    shrineIconMat.opacity = clampHall(1 - cp * 1.45, 0, 1) * 0.92;
    shrineIconPlane.visible = shrineIconMat.opacity > 0.01;

    for (let i = 0; i < glimmerStars.length; i++) {
      const gs = glimmerStars[i];
      const wobbleX = Math.cos(navState.timeSec * gs.speed + gs.phase) * 0.22;
      const wobbleY = Math.sin(navState.timeSec * (gs.speed * 1.15) + gs.phase) * 0.16;
      if (cp <= 0.001) {
        gs.sprite.position.set(gs.orbitX + wobbleX, gs.orbitY + wobbleY, gs.orbitZ);
        gs.mat.opacity = 0.65 + Math.sin(navState.timeSec * 2.6 + gs.phase) * 0.28;
      } else if (cp < 1) {
        const relTargetX = gs.targetNode.worldX - CHAMBER_CARD_ARC_CENTER_X;
        const relTargetY = gs.targetNode.worldY - CHAMBER_CARD_ARC_CENTER_Y;
        const relTargetZ = gs.targetNode.worldZ - shrineCenterZ;
        const ease = cp * cp * (3 - 2 * cp);
        gs.sprite.position.set(
          gs.orbitX + (relTargetX - gs.orbitX) * ease,
          gs.orbitY + (relTargetY - gs.orbitY) * ease,
          gs.orbitZ + (relTargetZ - gs.orbitZ) * ease
        );
        gs.mat.opacity = (1 - cp * 0.82) * 0.95;
      } else {
        const relTargetX = gs.targetNode.worldX - CHAMBER_CARD_ARC_CENTER_X;
        const relTargetY = gs.targetNode.worldY - CHAMBER_CARD_ARC_CENTER_Y;
        const relTargetZ = gs.targetNode.worldZ - shrineCenterZ;
        gs.sprite.position.set(
          relTargetX + wobbleX * 1.4,
          relTargetY + wobbleY * 1.8 + 0.45,
          relTargetZ + 0.2
        );
        gs.mat.opacity = 0.26;
      }
    }

    if (composer && !isSoftwareGl) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }

    // Project 3D Subtopic Card World Nodes -> 2D Screen Coordinates & Perspective Scale
    const projectedCards: ProjectedChamberCardNode[] = new Array(cardWorldNodes.length);
    const totalCards = Math.max(1, cardWorldNodes.length);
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

      const centerDist01 =
        totalCards <= 1 ? 0 : Math.abs((i / (totalCards - 1)) * 2 - 1);
      const staggerStart = centerDist01 * 0.34;
      let conjureReveal01 =
        navState.conjureState === 'glimmer'
          ? 0
          : navState.conjureState === 'conjured'
            ? 1
            : clampHall((navState.conjureProgress01 - staggerStart) / 0.66, 0, 1);

      // During a 3D dive into `transfigCardIdx`, fade non-target cards smoothly while keeping the target card radiant!
      if (transfigMode === 'dive' && transfigCardIdx !== null) {
        if (i !== transfigCardIdx) {
          conjureReveal01 *= 1 - clampHall(transfigProgress01 * 2.1, 0, 1);
        } else {
          conjureReveal01 *= 1 - clampHall((transfigProgress01 - 0.86) / 0.14, 0, 1);
        }
      }

      projectedCards[i] = {
        index: i,
        sx,
        sy,
        cameraDistM,
        wizardDistM,
        perspectiveScale: computeChamberCardPerspectiveScale(cameraDistM, isCompact),
        conjureReveal01,
        inFront,
      };
    }

    // Project Return Gothic Archway
    _projVec.set(CHAMBER_RETURN_ARCH_X, 2.65, CHAMBER_RETURN_ARCH_Z - 0.45);
    const returnDistM = Math.hypot(
      CHAMBER_RETURN_ARCH_X - navState.wizardX,
      CHAMBER_RETURN_ARCH_Z - navState.wizardZ
    );
    _projVec.project(camera);
    const returnInFront =
      transfigMode === 'idle' &&
      _projVec.z >= -1 &&
      _projVec.z <= 0.995 &&
      Math.abs(_projVec.x) <= 0.88 &&
      Math.abs(_projVec.y) <= 0.88;

    options.onFrame({
      cards: projectedCards,
      returnArchway: {
        sx: (_projVec.x * 0.5 + 0.5) * viewportW,
        sy: (-_projVec.y * 0.5 + 0.5) * viewportH,
        distanceM: returnDistM,
        visible: returnInFront && returnDistM <= 18.5,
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
      wizardRenderedVisible: odysseusRig.group.visible,
    });

    // Fire `diveCompleteCb` once Odie completes the 3D card dive (Odysseus stays hidden until unmount!)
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
    const rawDt = (now - lastTickMs) / 1000;
    lastTickMs = now;
    const dt = clampHall(rawDt, 0.004, isSoftwareGl ? 2.4 : 0.45);

    renderSingleFrame(dt);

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
      lastTickMs = performance.now();
      if (isSoftwareGl) {
        frameHandle = window.requestAnimationFrame(() => {
          if (disposed) return;
          renderSingleFrame(0.016);
          if (isMotionActive()) {
            afterDraw(tick);
          } else {
            loopRunning = false;
          }
        });
      } else {
        frameHandle = window.requestAnimationFrame(tick);
      }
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
    if (composer) {
      composer.setSize(w, h);
    }
    if (bloomPass) {
      bloomPass.resolution.set(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
    }
    requestRender();
  };

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  resizeObserver?.observe(container);
  window.addEventListener('resize', handleResize);

  void archSpec;

  // Kick off initial render immediately
  requestRender();

  return {
    applyScrollThrust: (
      thrustUnits: number,
      sprintOpts?: { sprintHeld?: boolean; isContinuousKey?: boolean }
    ) => {
      if (transfigMode !== 'idle') return;
      applyChamberScrollThrust(navState, thrustUnits, sprintOpts);
      requestRender();
    },
    applyLookDelta: (dYawRad: number, dPitchRad: number) => {
      if (transfigMode !== 'idle') return;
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
      const node = cardWorldNodes[clampHall(cardIndex, 0, cardWorldNodes.length - 1)];
      if (!node) return;
      const dirX = CHAMBER_CARD_ARC_CENTER_X - node.worldX;
      const dirZ = CHAMBER_CARD_ARC_CENTER_Z - node.worldZ;
      const len = Math.max(0.001, Math.hypot(dirX, dirZ));
      navState.targetWizardX = node.worldX + (dirX / len) * 3.6;
      navState.targetWizardZ = node.worldZ + (dirZ / len) * 3.6;
      const lookDx = node.worldX - navState.targetWizardX;
      const lookDz = node.worldZ - navState.targetWizardZ;
      const desiredYaw = Math.atan2(-lookDx, -lookDz);
      navState.targetHeadingYaw =
        navState.headingYaw + shortestAngleDelta(navState.headingYaw, desiredYaw);
      requestRender();
    },
    triggerConjureNow: () => {
      if (transfigMode !== 'idle') return;
      if (navState.conjureState === 'glimmer') {
        navState.conjureState = 'conjuring';
        navState.conjureProgress01 = 0;
        navState.justTriggeredConjure = true;
        navState.targetWizardX = CHAMBER_SIGIL_X;
        navState.targetWizardZ = Math.min(navState.wizardZ, 0.8);
        navState.targetHeadingYaw =
          navState.headingYaw + shortestAngleDelta(navState.headingYaw, 0);
        requestRender();
      }
    },
    startSubtopicDive: (cardIndex: number, onComplete: () => void) => {
      if (transfigMode === 'dive') return;
      const clampedIdx = clampHall(cardIndex, 0, Math.max(0, cardWorldNodes.length - 1));
      const targetNode = cardWorldNodes[clampedIdx];
      // Face Odysseus smoothly toward the target card as he spreads his cloak into the vortex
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
      requestRender();
    },
    getState: () => navState,
    requestRender,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(frameHandle);
      window.clearTimeout(timeoutHandle);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      odysseusRig.dispose();
      odieRig.dispose();
      vortexVfx.dispose();
      if (composer) {
        composer.renderTarget1.dispose();
        composer.renderTarget2.dispose();
      }
      bloomPass?.dispose();
      envRenderTarget.dispose();
      for (const g of disposables.geos) g.dispose();
      for (const m of disposables.mats) m.dispose();
      for (const t of disposables.texs) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
