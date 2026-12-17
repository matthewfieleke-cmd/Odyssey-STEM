/**
 * Three.js WebGL 3D Real-Constellation Night Sky Stage for Odyssey's Interdisciplinary
 * Connections Mode.
 *
 * Renders an authentic, navigable 360° dark-sky planetarium across three continuous scales:
 *   1. Deep Velvet Night Sky (`#02050B`–`#060C18`) with a faint inclined natural Milky Way
 *      star-cloud & Great Rift dust band + 3,200 pinpoint background field stars
 *   2. 60 Real IAU Constellations (424 principal stars) rendered with authentic apparent
 *      visual magnitudes (`mag`) and subtle Harvard stellar color temperatures (`O`..`M`)
 *   3. Single-Draw-Call Anti-Aliased Constellation Stick-Figure Asterism Lines: whisper-faint
 *      afar (`~0.12`), glowing crisp (`~0.78–0.84`) as you aim, hover, approach, or inhabit
 *      a constellation, while outside constellations dim smoothly to `~15%` on entry
 *   4. Faint Two-Color Gossamer Cross-Sky Threads afar + luminous Cousin Card tethers on
 *      reached constellation stars
 *   5. Layer-1 3D Raycasting + Software-WebGL (`isSoftwareGl`) `gl.fenceSync` frame pacing
 */

import * as THREE from 'three';
import { getFireTvProfile } from './fireTvProfile';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildFilamentStrandControlPoint,
  evalQuadraticBezier3D,
  type ConceptBridgeEdge,
  type GraphProgressOverlay,
} from './interdisciplinaryGraph';
import {
  computeGalaxyCorridorDistance,
  computeGalaxyCorridorMetrics,
  computeGalaxyEntryProximity,
  computeStarMonolithBloom,
  smoothstep,
  vec3Add,
  vec3Distance,
  vec3Normalize,
  vec3Scale,
  type CosmicFlightCameraState,
  type CosmicGalaxyNode,
  type CosmicUniverseLayout,
  type GossamerStreamSpec,
} from './cosmicUniverseMath';
import { clamp, damp, type Vec3 } from './spatialRoomMath';
import {
  attachWebglContextRecovery,
  markSceneGpuResourcesNeedsUpdate,
} from './webglContextRecovery';
import type { SubjectId } from '../types/curriculum';

export interface CosmicRaycastHit {
  kind: 'cluster' | 'galaxy' | 'stream';
  subjectId?: SubjectId;
  galaxyId?: string;
  streamId?: string;
  bridgeId?: string;
  subjectA?: SubjectId;
  subjectB?: SubjectId;
  worldPoint: Vec3;
}

export interface TetheredCousinStrandTarget {
  bridgeId: string;
  homePos: Vec3;
  tetherPos: Vec3;
  ctrlPos: Vec3;
  outwardPos: Vec3;
  colorA: string;
  colorB: string;
  isSelected: boolean;
}

export interface CosmicWebglFrameHighlight {
  focusedSubjectId: SubjectId | null;
  focusedGalaxyId: string | null;
  focusedStarId: string | null;
  hoveredSubjectId: SubjectId | null;
  hoveredGalaxyId: string | null;
  hoveredStreamId: string | null;
  sheathGalaxyId: string | null;
  flaringCousinGalaxyIds: string[];
  activeBridgeId: string | null;
  pulledCousinStarId: string | null;
  pulledHomeWorldPos?: Vec3 | null;
  pulledCousinWorldPos: Vec3 | null;
  inwardFlightProgress01?: number | null;
  tetheredCousinTargets?: TetheredCousinStrandTarget[];
  galaxyBurstIntensity01?: number;
  galaxyBurstTargetId?: string | null;
}

export interface CosmicWebglStageController {
  readonly isSoftwareGl: boolean;
  resize: (width: number, height: number) => void;
  syncProgress: (overlay: GraphProgressOverlay) => void;
  syncHighlights: (hl: CosmicWebglFrameHighlight) => void;
  renderFrame: (
    cam: CosmicFlightCameraState,
    timeSec: number,
    reducedMotion: boolean
  ) => void;
  raycastTarget: (
    clientX: number,
    clientY: number,
    containerRect: DOMRect
  ) => CosmicRaycastHit | null;
  scheduleNextFrame: (cb: (nowMs: number) => void) => void;
  cancelScheduledFrame: () => void;
  dispose: () => void;
}

export function detectIsSoftwareWebGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function deterministicSeed01(index: number, salt: number): number {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Deep velvet night-sky dome texture (`#02040A`–`#060C18`) with subtle zenith-to-horizon
 * dark indigo depth and zero artificial orange nebula blobs.
 */
function createVelvetNightSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#02040A');
    bg.addColorStop(0.32, '#030711');
    bg.addColorStop(0.5, '#050B17');
    bg.addColorStop(0.68, '#030711');
    bg.addColorStop(1, '#02040A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Whisper-subtle natural deep-sky airglow variations
    const subtleZones = [
      { x: 128, y: 128, r: 170, color: 'rgba(14, 28, 54, 0.16)' },
      { x: 384, y: 132, r: 165, color: 'rgba(12, 24, 48, 0.14)' },
      { x: 256, y: 88, r: 150, color: 'rgba(18, 32, 60, 0.10)' },
    ];
    for (const z of subtleZones) {
      const g = ctx.createRadialGradient(z.x, z.y, 6, z.x, z.y, z.r);
      g.addColorStop(0, z.color);
      g.addColorStop(1, 'rgba(2, 4, 10, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Faint natural Milky Way unresolved star-cloud band along the equator of an inclined sphere,
 * complete with mottled silver-ivory star clouds and a subtle dark Great Rift dust lane.
 */
function createNaturalMilkyWayBandTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const eqY = h * 0.5;

    // 1. Soft equatorial Milky Way glow band
    const bandGrad = ctx.createLinearGradient(0, eqY - 120, 0, eqY + 120);
    bandGrad.addColorStop(0, 'rgba(165, 190, 232, 0)');
    bandGrad.addColorStop(0.28, 'rgba(172, 196, 235, 0.06)');
    bandGrad.addColorStop(0.5, 'rgba(216, 226, 246, 0.13)');
    bandGrad.addColorStop(0.72, 'rgba(172, 196, 235, 0.06)');
    bandGrad.addColorStop(1, 'rgba(165, 190, 232, 0)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, eqY - 120, w, 240);

    // 2. Smooth elongated unresolved star-cloud strata (zero discrete round circles when magnified)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 180; i++) {
      const u = i / 180;
      const cx =
        (u * w + (deterministicSeed01(i, 11) - 0.5) * 48 + w) % w;
      const wave =
        Math.sin(u * Math.PI * 4) * 12 +
        (deterministicSeed01(i, 17) - 0.5) * 44;
      const cy = eqY + wave;
      const rx = 74 + deterministicSeed01(i, 23) * 118;
      const ry = 16 + deterministicSeed01(i, 29) * 30;
      const bulgeBoost =
        0.65 + 0.5 * Math.pow(0.5 + 0.5 * Math.cos((u - 0.35) * Math.PI * 2), 2);
      const alpha = (0.011 + deterministicSeed01(i, 31) * 0.017) * bulgeBoost;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((deterministicSeed01(i, 37) - 0.5) * 0.18);
      ctx.scale(1, ry / rx);
      const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
      if (i % 4 === 0) {
        cg.addColorStop(0, `rgba(240, 228, 208, ${alpha.toFixed(4)})`);
      } else {
        cg.addColorStop(0, `rgba(198, 218, 248, ${alpha.toFixed(4)})`);
      }
      cg.addColorStop(0.52, `rgba(144, 170, 216, ${(alpha * 0.45).toFixed(4)})`);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Carve subtle elongated dark Great Rift interstellar dust lane along the galactic plane
    ctx.globalCompositeOperation = 'destination-out';
    for (let d = 0; d < 68; d++) {
      const u = d / 68;
      const dx = u * w;
      const dy =
        eqY +
        Math.sin(u * Math.PI * 4 + 0.4) * 7 +
        (deterministicSeed01(d, 41) - 0.5) * 14;
      const drx = 46 + deterministicSeed01(d, 47) * 68;
      const dry = 10 + deterministicSeed01(d, 53) * 18;
      const riftStrength =
        0.16 + 0.22 * Math.max(0, Math.sin(u * Math.PI * 2));
      ctx.save();
      ctx.translate(dx, dy);
      ctx.scale(1, dry / drx);
      const dg = ctx.createRadialGradient(0, 0, 2, 0, 0, drx);
      dg.addColorStop(0, `rgba(0, 0, 0, ${riftStrength.toFixed(3)})`);
      dg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(0, 0, drx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Whisper-soft region atmospheric glow sprite texture (barely perceptible dark-sky tint).
 */
function createClusterNebulaCloudTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size * 0.5;
    const cy = size * 0.5;
    const base = ctx.createRadialGradient(cx, cy, 6, cx, cy, size * 0.48);
    base.addColorStop(0, 'rgba(225, 236, 255, 0.34)');
    base.addColorStop(0.36, 'rgba(185, 210, 245, 0.15)');
    base.addColorStop(0.7, 'rgba(135, 175, 225, 0.05)');
    base.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ── Custom GLSL Shaders ──────────────────────────────────────────────────────

/**
 * Subtle Constellation Focus / Reticle Starlight Halo Shader:
 * Invisible at rest (`0.0`) so constellations read purely as crisp naked-eye stars in a velvet sky;
 * blooms gently when aimed, hovered, flaring as a cousin constellation, or flashing on entry!
 */
const CONSTELLATION_HALO_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vec3 centerWorld = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vCamDist = distance(cameraPosition, centerWorld);
    float scaleX = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
    float scaleY = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));

    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 worldPos = centerWorld + camRight * (position.x * scaleX) + camUp * (position.y * scaleY);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
  }
`;

const CONSTELLATION_HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uDisciplineColor;
  uniform float uSheathSurge;
  uniform float uCousinFlare;
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uPhaseSeed;

  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float motion = 1.0 - uReducedMotion;
    float cousinPulse = uCousinFlare * (0.76 + 0.24 * sin(uTime * 3.2 * motion + uPhaseSeed * 6.28));
    float activity = clamp(uSheathSurge * 0.85 + cousinPulse * 0.65, 0.0, 1.15);
    if (activity < 0.006) discard;

    float softGlow = exp(-r * r * 4.2) * (1.0 - smoothstep(0.72, 1.0, r));
    float ring = exp(-pow((r - 0.56) * 6.5, 2.0)) * 0.35;

    vec3 starlightIvory = vec3(0.95, 0.96, 1.0);
    vec3 haloCol = mix(starlightIvory, uDisciplineColor, 0.45);
    vec3 finalRgb = haloCol * (softGlow * 0.48 + ring * 0.55);

    float innerPart = smoothstep(210.0, 380.0, vCamDist);
    float farFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float alpha = clamp((softGlow * 0.32 + ring * 0.26) * activity * innerPart * farFade, 0.0, 0.48);

    if (alpha < 0.003) discard;
    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

/**
 * Single-Draw-Call Anti-Aliased Constellation Stick-Figure Asterism Line Shader:
 * Maintains a razor-crisp ~1.6px–2.5px astronomical chart thickness across all 3D distances
 * (from 1,940 units at the center night sky down to 154 units inside an inhabited constellation).
 */
const ASTERISM_LINE_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aOtherEnd;
  attribute float aSide;
  attribute vec3 aAccentColor;
  attribute float aOpacity;

  varying vec2 vUv;
  varying vec3 vAccentColor;
  varying float vOpacity;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vAccentColor = aAccentColor;
    vOpacity = aOpacity;

    vec3 worldPt = position;
    vec3 segDir = aOtherEnd - worldPt;
    float segLen = length(segDir);
    vec3 tangent = segLen > 0.001 ? segDir / segLen : vec3(0.0, 1.0, 0.0);

    // Pull line endpoints slightly inward from star centers so crisp star jewels breathe cleanly
    float clearance = min(segLen * 0.14, 3.2);
    worldPt += tangent * clearance;

    vec3 toCam = cameraPosition - worldPt;
    float camDist = max(24.0, length(toCam));
    vCamDist = camDist;
    vec3 viewDir = toCam / camDist;

    vec3 sideDir = cross(viewDir, tangent);
    float sideLen = length(sideDir);
    if (sideLen < 0.001) {
      sideDir = vec3(0.0, 1.0, 0.0);
    } else {
      sideDir /= sideLen;
    }

    // Distance-proportional world half-width yields consistent ~2.0px crisp star-chart lines at every zoom level
    float activeWidening = 1.0 + smoothstep(0.18, 0.85, aOpacity) * 0.34;
    float halfWidth = clamp(camDist * 0.00195 * activeWidening, 0.36, 4.8);
    vec3 displaced = worldPt + sideDir * (aSide * halfWidth);

    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const ASTERISM_LINE_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vAccentColor;
  varying float vOpacity;
  varying float vCamDist;

  void main() {
    if (vOpacity < 0.004) discard;

    float vCentered = abs(vUv.y * 2.0 - 1.0);
    float crossProfile = exp(-vCentered * vCentered * 3.1) * (1.0 - smoothstep(0.78, 1.0, vCentered));
    float endSoft = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
    float nearGuard = smoothstep(18.0, 48.0, vCamDist);

    // Cool silver-blue whisper afar, warming into crisp ivory-starlight kissed with discipline hue when active
    float highlight01 = smoothstep(0.16, 0.78, vOpacity);
    vec3 restSilver = vec3(0.78, 0.86, 0.98);
    vec3 activeIvory = mix(vec3(1.0, 0.97, 0.90), vAccentColor, 0.34);
    vec3 lineCol = mix(restSilver, activeIvory, highlight01);

    float alpha = clamp(crossProfile * endSoft * nearGuard * vOpacity, 0.0, 0.92);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(lineCol * alpha, alpha);
  }
`;

const GOSSAMER_RIBBON_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aTangent;
  attribute float aSide;
  attribute float aHalfWidth;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute vec4 aMeta; // x: pulseSpeedHz, y: phaseSeed, z: isGoldenMastery, w: highlightBoost

  uniform float uTime;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vColorA;
  varying vec3 vColorB;
  varying vec4 vMeta;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vColorA = aColorA;
    vColorB = aColorB;
    vMeta = aMeta;

    vec3 worldCenter = position;
    vec3 toCam = cameraPosition - worldCenter;
    float camDist = length(toCam);
    vCamDist = camDist;
    vec3 viewDir = camDist > 0.001 ? toCam / camDist : vec3(0.0, 0.0, 1.0);

    vec3 sideDir = cross(viewDir, normalize(aTangent));
    float sideLen = length(sideDir);
    if (sideLen < 0.001) {
      sideDir = vec3(0.0, 1.0, 0.0);
    } else {
      sideDir /= sideLen;
    }

    float motionMask = 1.0 - uReducedMotion;
    float taper = sin(uv.x * 3.14159265);
    float wave1 = sin(uv.x * 7.85 + uTime * 0.95 + aMeta.y * 6.283) * (0.45 + 0.55 * motionMask);
    float wave2 = cos(uv.x * 13.4 - uTime * 0.72 + aMeta.y * 4.712) * (0.35 + 0.65 * motionMask);
    vec3 driftDir = normalize(cross(normalize(aTangent), sideDir));
    vec3 driftedCenter =
      worldCenter +
      driftDir * (wave1 * aHalfWidth * 0.44 * taper) +
      sideDir * (wave2 * aHalfWidth * 0.28 * taper);

    float dynamicWidth = aHalfWidth * (1.02 + aMeta.w * 0.58);
    vec3 displaced = driftedCenter + sideDir * (aSide * dynamicWidth);

    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const GOSSAMER_RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGlobalOpacity;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vColorA;
  varying vec3 vColorB;
  varying vec4 vMeta;
  varying float vCamDist;

  void main() {
    float u = vUv.x;
    float vCentered = vUv.y * 2.0 - 1.0;
    float absV = abs(vCentered);

    float endFade = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u);

    float wispWave1 = sin(u * 19.0 - uTime * 1.25 + vMeta.y * 6.28 + vCentered * 5.8);
    float wispWave2 = sin(u * 31.0 + uTime * 0.92 - vMeta.y * 4.10 - vCentered * 9.2);
    float fineFibers = 0.5 + 0.5 * cos(vCentered * 14.5 + sin(u * 15.0 + vMeta.y * 6.28) * 2.1);
    float braidedSub = 0.5 + 0.5 * cos(vCentered * 7.8 + cos(u * 10.5 - uTime * 0.6) * 1.6);
    float featheryWisp =
      (0.54 + 0.46 * (0.55 * wispWave1 + 0.45 * wispWave2)) *
      (0.52 + 0.48 * fineFibers);

    float outerVeil = pow(max(0.0, 1.0 - absV), 2.15) * featheryWisp;
    float innerCore = exp(-absV * absV * 11.5) * (0.42 + 0.58 * braidedSub);

    float motionMask = 1.0 - uReducedMotion;
    float speed = vMeta.x * (0.9 + vMeta.w * 0.55);
    float pulseCoord1 = fract(u * 1.45 - uTime * speed * motionMask + vMeta.y);
    float pulseCoord2 = fract((1.0 - u) * 1.15 - uTime * speed * 0.78 * motionMask + vMeta.y * 1.7);

    float packet1 = exp(-pow((pulseCoord1 - 0.5) * 5.8, 2.0));
    float packet2 = exp(-pow((pulseCoord2 - 0.5) * 6.6, 2.0)) * 0.72;
    float harmonicPulse = (packet1 + packet2) * exp(-absV * absV * 6.8);

    float braidSide = clamp(0.5 + 0.45 * sin(u * 12.56 + vCentered * 3.14 + vMeta.y * 6.28), 0.0, 1.0);
    vec3 linearGrad = mix(vColorA, vColorB, smoothstep(0.12, 0.88, u));
    vec3 braidedColors = mix(mix(vColorA, vColorB, braidSide), linearGrad, 0.58);
    vec3 cosmicSilk = mix(braidedColors, vec3(0.82, 0.90, 1.0), 0.28);

    vec3 goldenAmber = vec3(0.97, 0.80, 0.44);
    vec3 strandTint = mix(cosmicSilk, goldenAmber, clamp(vMeta.z * 0.72, 0.0, 0.86));
    vec3 pulseTint = mix(vec3(0.96, 0.96, 1.0), goldenAmber, clamp(0.28 + vMeta.z * 0.72, 0.0, 1.0));

    float focusGain = 0.26 + vMeta.w * 0.82 + vMeta.z * 0.28;
    float baseGlow = (outerVeil * 0.52 + innerCore * 0.34) * focusGain;

    vec3 rawRgb =
      strandTint * baseGlow * 1.12 +
      pulseTint * harmonicPulse * (0.24 + vMeta.w * 0.68);
    vec3 finalRgb = rawRgb / (vec3(1.0) + rawRgb * 0.48);

    float nearPart = smoothstep(28.0, 125.0, vCamDist);
    float distFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float boostOpacity = mix(uGlobalOpacity, min(0.72, uGlobalOpacity * 2.2 + 0.22), clamp(vMeta.w, 0.0, 1.0));
    float alpha = clamp((baseGlow * 0.70 + harmonicPulse * 0.44) * endFade * nearPart * distFade * boostOpacity, 0.0, 0.84);

    if (alpha < 0.003) discard;
    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

const STARFIELD_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aBloomSuppress;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uMinPointPx;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vBrightHint;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(20.0, -mvPos.z);

    float twinkle = 0.88 + 0.12 * sin(uTime * 1.7 + aPhase * 6.28318) * (1.0 - uReducedMotion);
    float bloomMask = max(0.0, aBloomSuppress);
    float bgIsolationMask = clamp(1.0 + min(0.0, aBloomSuppress), 0.0, 1.0);
    vAlpha = twinkle * (1.0 - bloomMask * 0.76) * bgIsolationMask;
    vBrightHint = clamp((aSize - 14.0) / 22.0, 0.0, 1.0);

    float ptSize = aSize * uSizeScale * uPixelRatio * (410.0 / dist) * (1.0 + bloomMask * 0.65);
    gl_PointSize = clamp(ptSize, uMinPointPx * uPixelRatio, 56.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vBrightHint;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    float core = exp(-r * r * 11.5);
    float halo = pow(max(0.0, 1.0 - r), 2.5) * (0.44 + vBrightHint * 0.22);
    float crossGlint =
      (exp(-abs(p.x) * 16.0) * exp(-abs(p.y) * 3.4) +
       exp(-abs(p.y) * 16.0) * exp(-abs(p.x) * 3.4)) *
      (0.14 + vBrightHint * 0.24) *
      (1.0 - r);
    float intensity = core + halo + crossGlint;

    // Hot white-ivory stellar core transitioning smoothly into the star's Harvard spectral temperature halo
    vec3 rgb = mix(vColor, vec3(1.0, 0.995, 0.97), clamp(core * 0.76, 0.0, 0.92));
    float alpha = clamp(intensity * vAlpha, 0.0, 1.0);
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(rgb * alpha, alpha);
  }
`;

const NEBULA_CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vCamDist = distance(cameraPosition, worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const NEBULA_CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uBaseOpacity;
  uniform float uInnerClearStart;
  uniform float uInnerClearEnd;
  uniform float uHighlight;

  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float radial = clamp(length(vUv - vec2(0.5)) * 2.0, 0.0, 1.0);
    vec3 col = mix(uSecondaryColor, uPrimaryColor, smoothstep(0.1, 0.72, radial));

    float innerPart = smoothstep(uInnerClearStart, uInnerClearEnd, vCamDist);
    float farFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float alpha = clamp(tex.a * uBaseOpacity * innerPart * farFade * (1.0 + uHighlight * 0.85), 0.0, 0.35);

    if (alpha < 0.003) discard;
    vec3 rawNeb = col * tex.rgb * (0.95 + uHighlight * 0.35);
    gl_FragColor = vec4(rawNeb * alpha, alpha);
  }
`;

// ── Asterism Stick-Figure Batched Mesh Builder ───────────────────────────────

interface AsterismSegmentRange {
  galaxyId: string;
  startVert: number;
  vertCount: number;
  currentOpacity: number;
}

interface BatchedAsterismMeshBundle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  opacityAttr: THREE.BufferAttribute;
  rangesByGalaxyIndex: AsterismSegmentRange[];
}

function buildBatchedConstellationAsterismMesh(
  layout: CosmicUniverseLayout
): BatchedAsterismMeshBundle {
  let totalEdges = 0;
  for (const gal of layout.galaxies) {
    totalEdges += gal.asterismEdges.length;
  }

  const safeEdges = Math.max(1, totalEdges);
  const totalVerts = safeEdges * 4;
  const totalIndices = safeEdges * 6;

  const positions = new Float32Array(totalVerts * 3);
  const otherEnds = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const sides = new Float32Array(totalVerts);
  const accentColors = new Float32Array(totalVerts * 3);
  const opacities = new Float32Array(totalVerts);
  const indices = new Uint32Array(totalIndices);

  const rangesByGalaxyIndex: AsterismSegmentRange[] = [];
  let vCursor = 0;
  let iCursor = 0;

  for (let gIdx = 0; gIdx < layout.galaxies.length; gIdx++) {
    const gal = layout.galaxies[gIdx];
    const startVert = vCursor;
    const accent = new THREE.Color(gal.accentHex);

    for (const [idxA, idxB] of gal.asterismEdges) {
      const sA = layout.starById[gal.starIds[idxA]];
      const sB = layout.starById[gal.starIds[idxB]];
      if (!sA || !sB) continue;

      const pA = sA.position;
      const pB = sB.position;
      const baseVert = vCursor;

      // 4 quad vertices: (pA, -1), (pA, +1), (pB, -1), (pB, +1)
      for (let endIdx = 0; endIdx < 2; endIdx++) {
        const here = endIdx === 0 ? pA : pB;
        const there = endIdx === 0 ? pB : pA;
        const uCoord = endIdx === 0 ? 0 : 1;

        for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
          const sideSign = sideIdx === 0 ? -1 : 1;
          const p3 = vCursor * 3;
          const p2 = vCursor * 2;

          positions[p3] = here.x;
          positions[p3 + 1] = here.y;
          positions[p3 + 2] = here.z;

          otherEnds[p3] = there.x;
          otherEnds[p3 + 1] = there.y;
          otherEnds[p3 + 2] = there.z;

          uvs[p2] = uCoord;
          uvs[p2 + 1] = sideIdx === 0 ? 0 : 1;

          sides[vCursor] = sideSign;

          accentColors[p3] = accent.r;
          accentColors[p3 + 1] = accent.g;
          accentColors[p3 + 2] = accent.b;

          opacities[vCursor] = 0.19;
          vCursor++;
        }
      }

      indices[iCursor++] = baseVert;
      indices[iCursor++] = baseVert + 2;
      indices[iCursor++] = baseVert + 1;

      indices[iCursor++] = baseVert + 1;
      indices[iCursor++] = baseVert + 2;
      indices[iCursor++] = baseVert + 3;
    }

    rangesByGalaxyIndex.push({
      galaxyId: gal.id,
      startVert,
      vertCount: vCursor - startVert,
      currentOpacity: 0.19,
    });
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aOtherEnd', new THREE.BufferAttribute(otherEnds, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
  geom.setAttribute('aAccentColor', new THREE.BufferAttribute(accentColors, 3));
  const opacityAttr = new THREE.BufferAttribute(opacities, 1);
  geom.setAttribute('aOpacity', opacityAttr);
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.setDrawRange(0, iCursor);
  geom.computeBoundingSphere();

  const mat = new THREE.ShaderMaterial({
    vertexShader: ASTERISM_LINE_VERTEX_SHADER,
    fragmentShader: ASTERISM_LINE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

  return {
    mesh,
    opacityAttr,
    rangesByGalaxyIndex,
  };
}

// ── Ribbon Geometry Builder ──────────────────────────────────────────────────

interface RibbonCurveDescriptor {
  p0: Vec3;
  p1: Vec3;
  p2: Vec3;
  halfWidth: number;
  colorA: THREE.Color;
  colorB: THREE.Color;
  pulseSpeedHz: number;
  phaseSeed: number;
  isGoldenMastery: number;
  highlightBoost: number;
  streamGroupKey: string;
}

interface DynamicRibbonMeshBundle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  descriptors: RibbonCurveDescriptor[];
  segmentsPerCurve: number;
  metaAttr: THREE.BufferAttribute;
}

function buildGossamerRibbonMesh(
  descriptors: RibbonCurveDescriptor[],
  segmentsPerCurve: number,
  globalOpacity: number,
  renderOrder: number
): DynamicRibbonMeshBundle {
  const curveCount = descriptors.length;
  const vertsPerCurve = (segmentsPerCurve + 1) * 2;
  const trisPerCurve = segmentsPerCurve * 2;

  const totalVerts = Math.max(4, curveCount * vertsPerCurve);
  const totalIndices = Math.max(6, curveCount * trisPerCurve * 3);

  const positions = new Float32Array(totalVerts * 3);
  const tangents = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const sides = new Float32Array(totalVerts);
  const halfWidths = new Float32Array(totalVerts);
  const colorsA = new Float32Array(totalVerts * 3);
  const colorsB = new Float32Array(totalVerts * 3);
  const metas = new Float32Array(totalVerts * 4);
  const indices = new Uint32Array(totalIndices);

  let vCursor = 0;
  let iCursor = 0;

  for (let c = 0; c < curveCount; c++) {
    const desc = descriptors[c];
    const baseVert = vCursor;

    for (let s = 0; s <= segmentsPerCurve; s++) {
      const u = s / segmentsPerCurve;
      const pt = evalQuadraticBezier3D(desc.p0, desc.p1, desc.p2, u);

      const txRaw =
        2 * (1 - u) * (desc.p1.x - desc.p0.x) +
        2 * u * (desc.p2.x - desc.p1.x);
      const tyRaw =
        2 * (1 - u) * (desc.p1.y - desc.p0.y) +
        2 * u * (desc.p2.y - desc.p1.y);
      const tzRaw =
        2 * (1 - u) * (desc.p1.z - desc.p0.z) +
        2 * u * (desc.p2.z - desc.p1.z);
      const tNorm = vec3Normalize({ x: txRaw, y: tyRaw, z: tzRaw });

      const endPinch = 0.42 + 0.58 * Math.sin(u * Math.PI);
      const w = desc.halfWidth * endPinch;

      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const sideSign = sideIdx === 0 ? -1 : 1;
        const p3 = vCursor * 3;
        const p2 = vCursor * 2;
        const p4 = vCursor * 4;

        positions[p3] = pt.x;
        positions[p3 + 1] = pt.y;
        positions[p3 + 2] = pt.z;

        tangents[p3] = tNorm.x;
        tangents[p3 + 1] = tNorm.y;
        tangents[p3 + 2] = tNorm.z;

        uvs[p2] = u;
        uvs[p2 + 1] = sideIdx === 0 ? 0 : 1;

        sides[vCursor] = sideSign;
        halfWidths[vCursor] = w;

        colorsA[p3] = desc.colorA.r;
        colorsA[p3 + 1] = desc.colorA.g;
        colorsA[p3 + 2] = desc.colorA.b;

        colorsB[p3] = desc.colorB.r;
        colorsB[p3 + 1] = desc.colorB.g;
        colorsB[p3 + 2] = desc.colorB.b;

        metas[p4] = desc.pulseSpeedHz;
        metas[p4 + 1] = desc.phaseSeed;
        metas[p4 + 2] = desc.isGoldenMastery;
        metas[p4 + 3] = desc.highlightBoost;

        vCursor++;
      }

      if (s < segmentsPerCurve) {
        const row0 = baseVert + s * 2;
        const row1 = row0 + 2;
        indices[iCursor++] = row0;
        indices[iCursor++] = row1;
        indices[iCursor++] = row0 + 1;

        indices[iCursor++] = row0 + 1;
        indices[iCursor++] = row1;
        indices[iCursor++] = row1 + 1;
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aTangent', new THREE.BufferAttribute(tangents, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
  geom.setAttribute('aHalfWidth', new THREE.BufferAttribute(halfWidths, 1));
  geom.setAttribute('aColorA', new THREE.BufferAttribute(colorsA, 3));
  geom.setAttribute('aColorB', new THREE.BufferAttribute(colorsB, 3));
  const metaAttr = new THREE.BufferAttribute(metas, 4);
  geom.setAttribute('aMeta', metaAttr);
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.setDrawRange(0, curveCount * trisPerCurve * 3);
  geom.computeBoundingSphere();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGlobalOpacity: { value: globalOpacity },
      uReducedMotion: { value: 0 },
    },
    vertexShader: GOSSAMER_RIBBON_VERTEX_SHADER,
    fragmentShader: GOSSAMER_RIBBON_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;

  return {
    mesh,
    descriptors,
    segmentsPerCurve,
    metaAttr,
  };
}

// ── Main WebGL Stage Factory ─────────────────────────────────────────────────

export function createCosmicWebglStage(
  container: HTMLElement,
  layout: CosmicUniverseLayout,
  initialProgress: GraphProgressOverlay,
  options?: {
    onContextLossChange?: (lost: boolean) => void;
  }
): CosmicWebglStageController {
  const isSoftwareGl = detectIsSoftwareWebGl();
  const fireTv = getFireTvProfile();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl && fireTv.enableAntialias,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.setClearColor(0x02050b, 1);
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(
          typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
          fireTv.maxPixelRatio
        )
  );
  renderer.shadowMap.enabled = false;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  let disposed = false;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02050b);
  scene.fog = new THREE.FogExp2(0x02050b, 0.000042);

  let envRT: THREE.WebGLRenderTarget | null = null;
  const rebuildEnvironment = () => {
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
  };
  rebuildEnvironment();

  const hemiLight = new THREE.HemisphereLight(0x88b4e6, 0x0a101d, 0.72);
  scene.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xfff3dc, 1.15);
  keyLight.position.set(420, 680, 460);
  scene.add(keyLight);

  const initW = Math.max(1, container.clientWidth || 1280);
  const initH = Math.max(1, container.clientHeight || 800);
  const camera = new THREE.PerspectiveCamera(56, initW / initH, 4, 20000);
  camera.rotation.order = 'YXZ';

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const sharedPlaneGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  const proxySphereGeo = new THREE.SphereGeometry(1, 12, 10);
  disposableGeometries.push(sharedPlaneGeo, proxySphereGeo);

  // ── 1. Deep Velvet Night Sky Dome + Faint Inclined Natural Milky Way Band ──
  const velvetSkyTex = createVelvetNightSkyTexture(maxAnisotropy);
  const milkyWayBandTex = createNaturalMilkyWayBandTexture(maxAnisotropy);
  disposableTextures.push(velvetSkyTex, milkyWayBandTex);

  const skyGeo = new THREE.SphereGeometry(11500, 40, 28);
  const skyMat = new THREE.MeshBasicMaterial({
    map: velvetSkyTex,
    color: 0xffffff,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -30;
  skyDome.frustumCulled = false;
  scene.add(skyDome);
  disposableGeometries.push(skyGeo);
  disposableMaterials.push(skyMat);

  // Authentic ~60° inclined Milky Way galactic plane arching softly across Orion/Monoceros -> Cygnus -> Crux
  const milkyWayGeo = new THREE.SphereGeometry(9800, 40, 28);
  const milkyWayMat = new THREE.MeshBasicMaterial({
    map: milkyWayBandTex,
    color: 0xdce8ff,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const milkyWayDome = new THREE.Mesh(milkyWayGeo, milkyWayMat);
  milkyWayDome.rotation.set(0.38, -0.42, 0.96);
  milkyWayDome.renderOrder = -29;
  milkyWayDome.frustumCulled = false;
  scene.add(milkyWayDome);
  disposableGeometries.push(milkyWayGeo);
  disposableMaterials.push(milkyWayMat);

  // ── 2. 3,200 Pinpoint Background Field Stars (Harvard Spectral Tints + Milky Way Concentration) ─
  const bgStarCount = 3200;
  const bgPositions = new Float32Array(bgStarCount * 3);
  const bgSizes = new Float32Array(bgStarCount);
  const bgColors = new Float32Array(bgStarCount * 3);
  const bgPhases = new Float32Array(bgStarCount);
  const bgBloomSuppress = new Float32Array(bgStarCount);

  const fieldStarPalette = [
    new THREE.Color('#D6EAFF'), // B blue-white
    new THREE.Color('#F5F9FF'), // A pure white
    new THREE.Color('#FFFDF5'), // F ivory
    new THREE.Color('#FFF1CF'), // G solar cream
    new THREE.Color('#FFD99E'), // K warm gold
  ];

  // Normal vector matching `milkyWayDome` galactic pole for subtle star-density concentration
  const mwQuat = new THREE.Quaternion().setFromEuler(milkyWayDome.rotation);
  const _mwVec = new THREE.Vector3();

  for (let i = 0; i < bgStarCount; i++) {
    const inMilkyWayBand = i < 1150;
    const rawU = deterministicSeed01(i, 1) * 2 - 1;
    // Concentrate first 1,150 faint stars near the galactic plane; spread remaining 2,050 isotropically
    const u = inMilkyWayBand ? rawU * Math.abs(rawU) * 0.28 : rawU;
    const theta = deterministicSeed01(i, 2) * Math.PI * 2;
    const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 2450 + Math.pow(deterministicSeed01(i, 3), 0.82) * 6800;

    _mwVec.set(
      r * sqrtOneMinusU2 * Math.cos(theta),
      r * u,
      r * sqrtOneMinusU2 * Math.sin(theta)
    );
    if (inMilkyWayBand) {
      _mwVec.applyQuaternion(mwQuat);
    }

    bgPositions[i * 3] = _mwVec.x;
    bgPositions[i * 3 + 1] = _mwVec.y;
    bgPositions[i * 3 + 2] = _mwVec.z;

    bgSizes[i] = 2.1 + Math.pow(deterministicSeed01(i, 4), 3.1) * 7.6;
    const c = fieldStarPalette[i % fieldStarPalette.length];
    bgColors[i * 3] = c.r;
    bgColors[i * 3 + 1] = c.g;
    bgColors[i * 3 + 2] = c.b;
    bgPhases[i] = deterministicSeed01(i, 5);
    bgBloomSuppress[i] = 0;
  }

  const bgStarGeo = new THREE.BufferGeometry();
  bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  bgStarGeo.setAttribute('aSize', new THREE.BufferAttribute(bgSizes, 1));
  bgStarGeo.setAttribute('aColor', new THREE.BufferAttribute(bgColors, 3));
  bgStarGeo.setAttribute('aPhase', new THREE.BufferAttribute(bgPhases, 1));
  bgStarGeo.setAttribute(
    'aBloomSuppress',
    new THREE.BufferAttribute(bgBloomSuppress, 1)
  );

  const bgStarMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSizeScale: { value: 0.92 },
      uMinPointPx: { value: 1.15 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: STARFIELD_VERTEX_SHADER,
    fragmentShader: STARFIELD_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const bgStarPoints = new THREE.Points(bgStarGeo, bgStarMat);
  bgStarPoints.frustumCulled = false;
  bgStarPoints.renderOrder = -12;
  scene.add(bgStarPoints);
  disposableGeometries.push(bgStarGeo);
  disposableMaterials.push(bgStarMat);

  // ── 3. Whisper-Faint Sky Region Halos (8) + Constellation Focus Halos & Proxies (60) ─
  const clusterCloudTex = createClusterNebulaCloudTexture(maxAnisotropy);
  disposableTextures.push(clusterCloudTex);

  const proxyInvisibleMat = new THREE.MeshBasicMaterial({ visible: false });
  disposableMaterials.push(proxyInvisibleMat);
  const interactableProxies: THREE.Object3D[] = [];

  interface ClusterVisualEntry {
    id: string;
    subjectId: SubjectId;
    group: THREE.Group;
    materials: THREE.ShaderMaterial[];
  }

  interface ConstellationVisualEntry {
    id: string;
    subjectId: SubjectId;
    galaxyRef: CosmicGalaxyNode;
    group: THREE.Group;
    haloMat: THREE.ShaderMaterial;
    targetHighlight: number;
    currentHighlight: number;
    targetCousinFlare: number;
    currentCousinFlare: number;
  }

  const clusterVisuals: ClusterVisualEntry[] = [];
  const galaxyVisuals: ConstellationVisualEntry[] = [];

  const isPortraitLayout = layout.orientation === 'portrait';
  for (let i = 0; i < layout.clusters.length; i++) {
    const cluster = layout.clusters[i];
    const group = new THREE.Group();
    group.position.set(
      cluster.position.x,
      cluster.position.y,
      cluster.position.z
    );
    group.lookAt(0, 0, 0);

    const primaryCol = new THREE.Color(cluster.accentHex);
    const secondaryCol = new THREE.Color(cluster.secondaryHex);

    const matOuter = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: clusterCloudTex },
        uPrimaryColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uBaseOpacity: { value: 0.045 },
        uInnerClearStart: { value: 320 },
        uInnerClearEnd: { value: 880 },
        uHighlight: { value: 0 },
      },
      vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
      fragmentShader: NEBULA_CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(matOuter);

    const planeA = new THREE.Mesh(sharedPlaneGeo, matOuter);
    planeA.scale.set(1120, 960, 1);
    planeA.rotation.z = i * 0.7;
    planeA.renderOrder = -8;
    group.add(planeA);

    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(190);
    proxy.layers.set(1);
    proxy.userData = {
      hit: {
        kind: 'cluster',
        subjectId: cluster.subjectId,
        worldPoint: cluster.position,
      } satisfies CosmicRaycastHit,
    };
    group.add(proxy);
    interactableProxies.push(proxy);

    scene.add(group);
    clusterVisuals.push({
      id: cluster.subjectId,
      subjectId: cluster.subjectId,
      group,
      materials: [matOuter],
    });
  }

  for (let i = 0; i < layout.galaxies.length; i++) {
    const galaxy = layout.galaxies[i];
    const group = new THREE.Group();
    group.position.set(galaxy.position.x, galaxy.position.y, galaxy.position.z);

    const disciplineCol = new THREE.Color(galaxy.accentHex);
    const haloMat = new THREE.ShaderMaterial({
      uniforms: {
        uDisciplineColor: { value: disciplineCol },
        uSheathSurge: { value: 0 },
        uCousinFlare: { value: 0 },
        uTime: { value: 0 },
        uReducedMotion: { value: 0 },
        uPhaseSeed: { value: deterministicSeed01(i, 89) },
      },
      vertexShader: CONSTELLATION_HALO_VERTEX_SHADER,
      fragmentShader: CONSTELLATION_HALO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(haloMat);

    const haloScale = isPortraitLayout ? 165 : 210;
    const haloMesh = new THREE.Mesh(sharedPlaneGeo, haloMat);
    haloMesh.scale.set(haloScale, haloScale, 1);
    haloMesh.renderOrder = -3;
    group.add(haloMesh);

    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(isPortraitLayout ? 104 : 124);
    proxy.layers.set(1);
    proxy.userData = {
      hit: {
        kind: 'galaxy',
        subjectId: galaxy.subjectId,
        galaxyId: galaxy.id,
        worldPoint: galaxy.position,
      } satisfies CosmicRaycastHit,
    };
    group.add(proxy);
    interactableProxies.push(proxy);

    scene.add(group);
    galaxyVisuals.push({
      id: galaxy.id,
      subjectId: galaxy.subjectId,
      galaxyRef: galaxy,
      group,
      haloMat,
      targetHighlight: 0,
      currentHighlight: 0,
      targetCousinFlare: 0,
      currentCousinFlare: 0,
    });
  }

  // ── 4. All 60 Real Constellation Stick-Figure Asterism Lines (1 Draw Call) ─
  const asterismBundle = buildBatchedConstellationAsterismMesh(layout);
  scene.add(asterismBundle.mesh);
  disposableGeometries.push(asterismBundle.mesh.geometry);
  disposableMaterials.push(asterismBundle.mesh.material);

  // ── 5. 424 Principal Constellation Stars (Real Magnitudes & Harvard Spectral Colors) ─
  const starCount = layout.stars.length;
  const lessonPositions = new Float32Array(starCount * 3);
  const lessonSizes = new Float32Array(starCount);
  const lessonColors = new Float32Array(starCount * 3);
  const lessonPhases = new Float32Array(starCount);
  const lessonBloomSuppress = new Float32Array(starCount);

  const goldColor = new THREE.Color('#F6CE72');
  const activeAmberColor = new THREE.Color('#FFD27D');

  for (let i = 0; i < starCount; i++) {
    const s = layout.stars[i];
    lessonPositions[i * 3] = s.position.x;
    lessonPositions[i * 3 + 1] = s.position.y;
    lessonPositions[i * 3 + 2] = s.position.z;
    // Scaled by real apparent magnitude (`starSizeScale` in [0.68 .. 2.38])
    lessonSizes[i] = 17.5 * s.starSizeScale + (s.bridgeIds.length > 1 ? 1.4 : 0);

    const c = new THREE.Color(s.spectralHex).lerp(
      new THREE.Color(s.accentHex),
      0.08
    );
    lessonColors[i * 3] = c.r;
    lessonColors[i * 3 + 1] = c.g;
    lessonColors[i * 3 + 2] = c.b;
    lessonPhases[i] = deterministicSeed01(i, 43);
    lessonBloomSuppress[i] = 0;
  }

  const lessonStarGeo = new THREE.BufferGeometry();
  lessonStarGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(lessonPositions, 3)
  );
  lessonStarGeo.setAttribute(
    'aSize',
    new THREE.BufferAttribute(lessonSizes, 1)
  );
  const lessonColorAttr = new THREE.BufferAttribute(lessonColors, 3);
  lessonStarGeo.setAttribute('aColor', lessonColorAttr);
  lessonStarGeo.setAttribute(
    'aPhase',
    new THREE.BufferAttribute(lessonPhases, 1)
  );
  const lessonBloomAttr = new THREE.BufferAttribute(lessonBloomSuppress, 1);
  lessonStarGeo.setAttribute('aBloomSuppress', lessonBloomAttr);

  const lessonStarMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSizeScale: { value: 1.48 },
      uMinPointPx: { value: 2.9 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: STARFIELD_VERTEX_SHADER,
    fragmentShader: STARFIELD_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const lessonStarPoints = new THREE.Points(lessonStarGeo, lessonStarMat);
  lessonStarPoints.frustumCulled = false;
  lessonStarPoints.renderOrder = -1;
  scene.add(lessonStarPoints);
  disposableGeometries.push(lessonStarGeo);
  disposableMaterials.push(lessonStarMat);

  // ── 6. Faint Two-Color Gossamer Cross-Sky Threads + Cousin Card Tethers ────
  const buildStreamDescriptors = (
    streams: GossamerStreamSpec[],
    maxSubStrands: number,
    overlay: GraphProgressOverlay
  ): RibbonCurveDescriptor[] => {
    const list: RibbonCurveDescriptor[] = [];
    for (let idx = 0; idx < streams.length; idx++) {
      const st = streams[idx];
      const count = clamp(st.strandCount, 2, maxSubStrands);
      const isLit = st.bridgeIds.some((bid) =>
        overlay.illuminatedBridgeIds.has(bid)
      )
        ? 1
        : 0;
      const colA = new THREE.Color(st.colorA);
      const colB = new THREE.Color(st.colorB);

      for (let s = 0; s < count; s++) {
        const subCtrl = buildFilamentStrandControlPoint(
          st.fromPos,
          st.toPos,
          s,
          count,
          0,
          true
        );
        const braidedCtrl: Vec3 = {
          x: st.ctrlPos.x * 0.65 + subCtrl.x * 0.35,
          y: st.ctrlPos.y * 0.65 + subCtrl.y * 0.35,
          z: st.ctrlPos.z * 0.65 + subCtrl.z * 0.35,
        };
        list.push({
          p0: st.fromPos,
          p1: braidedCtrl,
          p2: st.toPos,
          halfWidth: st.ribbonHalfWidth * (s === 0 ? 1.0 : 0.65),
          colorA: s % 2 === 0 ? colA : colB,
          colorB: s % 2 === 0 ? colB : colA,
          pulseSpeedHz: st.pulseSpeedHz * (0.9 + s * 0.14),
          phaseSeed: deterministicSeed01(idx * 17 + s, 71),
          isGoldenMastery: isLit,
          highlightBoost: 0,
          streamGroupKey: st.id,
        });
      }
    }
    return list;
  };

  const clusterRibbonBundle = buildGossamerRibbonMesh(
    buildStreamDescriptors(layout.clusterStreams, 3, initialProgress),
    24,
    0.075,
    1
  );
  scene.add(clusterRibbonBundle.mesh);
  disposableGeometries.push(clusterRibbonBundle.mesh.geometry);
  disposableMaterials.push(clusterRibbonBundle.mesh.material);

  const galaxyRibbonBundle = buildGossamerRibbonMesh(
    buildStreamDescriptors(layout.galaxyStreams, 2, initialProgress),
    18,
    0.055,
    2
  );
  scene.add(galaxyRibbonBundle.mesh);
  disposableGeometries.push(galaxyRibbonBundle.mesh.geometry);
  disposableMaterials.push(galaxyRibbonBundle.mesh.material);

  // Layer-1 raycast proxy spheres along inter-region gossamer threads
  for (const st of layout.clusterStreams) {
    for (const tSample of [0.35, 0.5, 0.65]) {
      const pt = evalQuadraticBezier3D(
        st.fromPos,
        st.ctrlPos,
        st.toPos,
        tSample
      );
      const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
      proxy.position.set(pt.x, pt.y, pt.z);
      proxy.scale.setScalar(64);
      proxy.layers.set(1);
      proxy.userData = {
        hit: {
          kind: 'stream',
          streamId: st.id,
          bridgeId: st.featuredBridgeId,
          subjectA: st.subjectA,
          subjectB: st.subjectB,
          worldPoint: pt,
        } satisfies CosmicRaycastHit,
      };
      scene.add(proxy);
      interactableProxies.push(proxy);
    }
  }

  let starTendrilBundle: DynamicRibbonMeshBundle | null = null;
  let lastTendrilSignature = '';
  let currentProgress = initialProgress;
  let currentHighlight: CosmicWebglFrameHighlight = {
    focusedSubjectId: null,
    focusedGalaxyId: null,
    focusedStarId: null,
    hoveredSubjectId: null,
    hoveredGalaxyId: null,
    hoveredStreamId: null,
    sheathGalaxyId: null,
    flaringCousinGalaxyIds: [],
    activeBridgeId: null,
    pulledCousinStarId: null,
    pulledCousinWorldPos: null,
  };

  function rebuildStarTendrilsIfNeeded(hl: CosmicWebglFrameHighlight) {
    const posTag = hl.pulledCousinWorldPos
      ? `${Math.round(hl.pulledCousinWorldPos.x)},${Math.round(hl.pulledCousinWorldPos.y)},${Math.round(hl.pulledCousinWorldPos.z)}`
      : 'none';
    const homePosTag = hl.pulledHomeWorldPos
      ? `${Math.round(hl.pulledHomeWorldPos.x)},${Math.round(hl.pulledHomeWorldPos.y)},${Math.round(hl.pulledHomeWorldPos.z)}`
      : 'none';
    const tetherTag =
      hl.tetheredCousinTargets && hl.tetheredCousinTargets.length > 0
        ? hl.tetheredCousinTargets
            .map(
              (t) =>
                `${t.bridgeId}:${t.isSelected ? 1 : 0}:${Math.round(t.tetherPos.x)},${Math.round(t.tetherPos.y)}`
            )
            .join(';')
        : 'none';
    const sig = `${hl.focusedStarId ?? ''}|${hl.focusedGalaxyId ?? ''}|${hl.sheathGalaxyId ?? ''}|${hl.activeBridgeId ?? ''}|${hl.pulledCousinStarId ?? ''}|${posTag}|${homePosTag}|${tetherTag}`;
    if (sig === lastTendrilSignature) return;
    lastTendrilSignature = sig;

    if (starTendrilBundle) {
      scene.remove(starTendrilBundle.mesh);
      starTendrilBundle.mesh.geometry.dispose();
      starTendrilBundle.mesh.material.dispose();
      starTendrilBundle = null;
    }

    const descriptors: RibbonCurveDescriptor[] = [];

    if (
      hl.pulledCousinStarId &&
      hl.pulledCousinWorldPos &&
      (hl.pulledHomeWorldPos ||
        (hl.focusedStarId && layout.starById[hl.focusedStarId]))
    ) {
      // Side-by-Side 3D Cousin Card Comparison
      const homePos =
        hl.pulledHomeWorldPos ?? layout.starById[hl.focusedStarId!]!.position;
      const cousinPos = hl.pulledCousinWorldPos;
      const activeBr = hl.activeBridgeId
        ? layout.graph.bridgeById[hl.activeBridgeId]
        : null;
      const homeStar = hl.focusedStarId
        ? layout.starById[hl.focusedStarId]
        : null;
      const cousinStar = layout.starById[hl.pulledCousinStarId];
      const colA = new THREE.Color(homeStar?.accentHex ?? '#2DD4BF');
      const colB = new THREE.Color(cousinStar?.accentHex ?? '#F3C979');
      const isLit =
        activeBr && currentProgress.illuminatedBridgeIds.has(activeBr.id)
          ? 1
          : 0;
      const mid = vec3Scale(vec3Add(homePos, cousinPos), 0.5);

      for (let k = 0; k < 3; k++) {
        const archY = (k - 1) * 5.5 + 4.5;
        const ctrl: Vec3 = {
          x: mid.x,
          y: mid.y + archY,
          z: mid.z + (k === 1 ? 4 : -2),
        };
        descriptors.push({
          p0: homePos,
          p1: ctrl,
          p2: cousinPos,
          halfWidth: k === 1 ? 4.4 : 2.9,
          colorA: k % 2 === 0 ? colA : colB,
          colorB: k % 2 === 0 ? colB : colA,
          pulseSpeedHz: 0.62 + k * 0.11,
          phaseSeed: k * 0.33,
          isGoldenMastery: isLit,
          highlightBoost: 1.25,
          streamGroupKey: activeBr?.id ?? 'pair-bridge',
        });
      }
    } else if (
      hl.tetheredCousinTargets &&
      hl.tetheredCousinTargets.length > 0
    ) {
      // Inside a Constellation — tether delicate two-color gossamer threads from the reached star
      // to its manifested 3D Cousin Card(s), plus a whisper continuation toward the distant cousin constellation
      hl.tetheredCousinTargets.forEach((t, idx) => {
        const colA = new THREE.Color(t.colorA);
        const colB = new THREE.Color(t.colorB);
        const isLit = currentProgress.illuminatedBridgeIds.has(t.bridgeId)
          ? 1
          : 0;

        for (let k = 0; k < 2; k++) {
          const offsetCtrl: Vec3 = {
            x: t.ctrlPos.x + (k === 0 ? -3.0 : 3.0),
            y: t.ctrlPos.y + (k === 0 ? 2.8 : -2.0),
            z: t.ctrlPos.z,
          };
          descriptors.push({
            p0: t.homePos,
            p1: offsetCtrl,
            p2: t.tetherPos,
            halfWidth: (t.isSelected ? 3.8 : 2.6) * (k === 0 ? 1 : 0.65),
            colorA: k === 0 ? colA : colB,
            colorB: k === 0 ? colB : colA,
            pulseSpeedHz: t.isSelected ? 0.62 + k * 0.1 : 0.42,
            phaseSeed: deterministicSeed01(idx * 13 + k, 61),
            isGoldenMastery: isLit,
            highlightBoost: t.isSelected ? 1.22 : 0.84,
            streamGroupKey: t.bridgeId,
          });
        }

        const outMid = vec3Scale(vec3Add(t.tetherPos, t.outwardPos), 0.5);
        descriptors.push({
          p0: t.tetherPos,
          p1: { x: outMid.x, y: outMid.y + 10, z: outMid.z },
          p2: t.outwardPos,
          halfWidth: t.isSelected ? 1.9 : 1.25,
          colorA: colB,
          colorB: colA,
          pulseSpeedHz: 0.34,
          phaseSeed: deterministicSeed01(idx * 17 + 5, 83),
          isGoldenMastery: isLit,
          highlightBoost: t.isSelected ? 0.72 : 0.38,
          streamGroupKey: `${t.bridgeId}-out`,
        });
      });
    } else {
      // Open-sky scale — radiate gossamer threads between highlighted star pairs across constellations
      const relevantBridges: ConceptBridgeEdge[] = [];
      const seen = new Set<string>();
      const pushBridge = (br: ConceptBridgeEdge | undefined) => {
        if (!br || seen.has(br.id)) return;
        seen.add(br.id);
        relevantBridges.push(br);
      };

      if (hl.activeBridgeId && layout.graph.bridgeById[hl.activeBridgeId]) {
        pushBridge(layout.graph.bridgeById[hl.activeBridgeId]);
      }
      if (hl.focusedStarId && layout.starById[hl.focusedStarId]) {
        for (const bid of layout.starById[hl.focusedStarId].bridgeIds) {
          pushBridge(layout.graph.bridgeById[bid]);
        }
      }
      const galId = hl.focusedGalaxyId ?? hl.sheathGalaxyId;
      if (galId) {
        for (const br of layout.graph.bridges) {
          if (br.sourceSubtopicId === galId || br.targetSubtopicId === galId) {
            pushBridge(br);
            if (relevantBridges.length >= 6) break;
          }
        }
      }

      relevantBridges.forEach((br, idx) => {
        const sA = layout.starById[br.sourceLessonId];
        const sB = layout.starById[br.targetLessonId];
        if (!sA || !sB) return;

        const posA = sA.position;
        const posB = sB.position;
        const dist = vec3Distance(posA, posB) || 1;
        const mid = vec3Scale(vec3Add(posA, posB), 0.5);
        const isPrimary =
          br.id === hl.activeBridgeId ||
          sA.id === hl.focusedStarId ||
          sB.id === hl.focusedStarId;
        const isLit = currentProgress.illuminatedBridgeIds.has(br.id) ? 1 : 0;

        const strandCopies = isPrimary ? 2 : 1;
        for (let k = 0; k < strandCopies; k++) {
          const bowOffset = buildFilamentStrandControlPoint(
            posA,
            posB,
            k,
            Math.max(2, strandCopies),
            0,
            true
          );
          const ctrl: Vec3 = {
            x: mid.x * 0.5 + bowOffset.x * 0.5,
            y: mid.y * 0.5 + bowOffset.y * 0.5 + clamp(dist * 0.08, 8, 95),
            z: mid.z * 0.5 + bowOffset.z * 0.5,
          };
          descriptors.push({
            p0: posA,
            p1: ctrl,
            p2: posB,
            halfWidth: (isPrimary ? 3.8 : 2.3) * (k === 0 ? 1 : 0.65),
            colorA: new THREE.Color(sA.accentHex),
            colorB: new THREE.Color(sB.accentHex),
            pulseSpeedHz: isPrimary ? 0.54 + k * 0.09 : 0.32,
            phaseSeed: deterministicSeed01(idx * 19 + k, 97),
            isGoldenMastery: isLit,
            highlightBoost: isPrimary ? 1.05 : 0.45,
            streamGroupKey: br.id,
          });
        }
      });
    }

    if (descriptors.length === 0) return;
    starTendrilBundle = buildGossamerRibbonMesh(descriptors, 22, 0.88, 4);
    scene.add(starTendrilBundle.mesh);
  }

  function updateRibbonMetaAttributes(
    bundle: DynamicRibbonMeshBundle,
    getHighlight: (key: string) => number,
    getGolden: (key: string) => number
  ) {
    const vertsPerCurve = (bundle.segmentsPerCurve + 1) * 2;
    const arr = bundle.metaAttr.array as Float32Array;
    let changed = false;

    for (let c = 0; c < bundle.descriptors.length; c++) {
      const desc = bundle.descriptors[c];
      const nextGold = getGolden(desc.streamGroupKey);
      const nextBoost = getHighlight(desc.streamGroupKey);
      if (
        Math.abs(desc.isGoldenMastery - nextGold) < 0.001 &&
        Math.abs(desc.highlightBoost - nextBoost) < 0.001
      ) {
        continue;
      }
      desc.isGoldenMastery = nextGold;
      desc.highlightBoost = nextBoost;
      changed = true;
      const base = c * vertsPerCurve;
      for (let v = 0; v < vertsPerCurve; v++) {
        const p4 = (base + v) * 4;
        arr[p4 + 2] = nextGold;
        arr[p4 + 3] = nextBoost;
      }
    }

    if (changed) {
      bundle.metaAttr.needsUpdate = true;
    }
  }

  function applyStarProgressColors(overlay: GraphProgressOverlay) {
    const arr = lessonColorAttr.array as Float32Array;
    for (let i = 0; i < layout.stars.length; i++) {
      const s = layout.stars[i];
      let c: THREE.Color;
      if (overlay.completedLessons.has(s.id)) {
        c = goldColor;
      } else if (overlay.inProgressLessons.has(s.id)) {
        c = activeAmberColor;
      } else {
        c = new THREE.Color(s.spectralHex).lerp(
          new THREE.Color(s.accentHex),
          0.08
        );
      }
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    lessonColorAttr.needsUpdate = true;
  }
  applyStarProgressColors(initialProgress);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const _ndc = new THREE.Vector2();

  let scheduledRafId = 0;
  let scheduledTimerId = 0;
  let pendingFrameCallback: ((nowMs: number) => void) | null = null;

  function cancelScheduledFrame() {
    if (scheduledRafId) {
      window.cancelAnimationFrame(scheduledRafId);
      scheduledRafId = 0;
    }
    if (scheduledTimerId) {
      window.clearTimeout(scheduledTimerId);
      scheduledTimerId = 0;
    }
  }

  const contextRecovery = attachWebglContextRecovery({
    canvas,
    isDisposed: () => disposed,
    onLost: () => {
      cancelScheduledFrame();
      options?.onContextLossChange?.(true);
    },
    onRestored: () => {
      try {
        rebuildEnvironment();
        markSceneGpuResourcesNeedsUpdate(scene);
        const w = Math.max(1, container.clientWidth || 1280);
        const h = Math.max(1, container.clientHeight || 800);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        const pr = renderer.getPixelRatio();
        bgStarMat.uniforms.uPixelRatio.value = pr;
        lessonStarMat.uniforms.uPixelRatio.value = pr;
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
      } catch {
        // Fallback recovery UI handles persistent GPU context errors
      }
      options?.onContextLossChange?.(false);
      if (pendingFrameCallback && !disposed) {
        const cb = pendingFrameCallback;
        pendingFrameCallback = null;
        scheduleNextFrame(cb);
      }
    },
  });

  function scheduleNextFrame(cb: (nowMs: number) => void) {
    cancelScheduledFrame();
    if (disposed) return;
    if (contextRecovery.isLost()) {
      pendingFrameCallback = cb;
      return;
    }
    pendingFrameCallback = null;

    if (!isSoftwareGl) {
      scheduledRafId = window.requestAnimationFrame(cb);
      return;
    }

    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || contextRecovery.isLost()) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync
          ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
          : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          scheduledTimerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          scheduledTimerId = window.setTimeout(() => {
            if (!disposed && !contextRecovery.isLost()) {
              cb(
                typeof performance !== 'undefined'
                  ? performance.now()
                  : Date.now()
              );
            }
          }, 80);
        }
      };
      scheduledTimerId = window.setTimeout(poll, 5);
    } else {
      scheduledTimerId = window.setTimeout(() => {
        if (!disposed && !contextRecovery.isLost()) {
          cb(
            typeof performance !== 'undefined' ? performance.now() : Date.now()
          );
        }
      }, 85);
    }
  }

  let lastTimeSec = 0;

  return {
    isSoftwareGl,

    resize(width: number, height: number) {
      if (disposed || contextRecovery.isLost() || width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      const pr = renderer.getPixelRatio();
      bgStarMat.uniforms.uPixelRatio.value = pr;
      lessonStarMat.uniforms.uPixelRatio.value = pr;
    },

    syncProgress(overlay: GraphProgressOverlay) {
      currentProgress = overlay;
      applyStarProgressColors(overlay);

      const clusterLitByStream = new Map<string, number>();
      for (const st of layout.clusterStreams) {
        clusterLitByStream.set(
          st.id,
          st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid))
            ? 1
            : 0
        );
      }
      updateRibbonMetaAttributes(
        clusterRibbonBundle,
        (key) => (key === currentHighlight.hoveredStreamId ? 1.1 : 0),
        (key) => clusterLitByStream.get(key) ?? 0
      );

      const galaxyLitByStream = new Map<string, number>();
      for (const st of layout.galaxyStreams) {
        galaxyLitByStream.set(
          st.id,
          st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid))
            ? 1
            : 0
        );
      }
      updateRibbonMetaAttributes(
        galaxyRibbonBundle,
        () => 0,
        (key) => galaxyLitByStream.get(key) ?? 0
      );
      lastTendrilSignature = '';
      rebuildStarTendrilsIfNeeded(currentHighlight);
    },

    syncHighlights(hl: CosmicWebglFrameHighlight) {
      currentHighlight = hl;
      const cousinSet = new Set(hl.flaringCousinGalaxyIds);
      const primarySheathGal =
        hl.hoveredGalaxyId ?? hl.sheathGalaxyId ?? hl.focusedGalaxyId;

      for (const cv of clusterVisuals) {
        const active =
          cv.subjectId === hl.focusedSubjectId ||
          cv.subjectId === hl.hoveredSubjectId
            ? 1
            : 0;
        for (const m of cv.materials) {
          m.uniforms.uHighlight.value = active;
        }
      }

      for (const gv of galaxyVisuals) {
        const isPrimary =
          gv.id === primarySheathGal ||
          gv.id === hl.hoveredGalaxyId ||
          gv.id === hl.focusedGalaxyId;
        const isCousin = !isPrimary && cousinSet.has(gv.id);
        gv.targetHighlight = isPrimary ? 1.0 : 0.0;
        gv.targetCousinFlare = isCousin ? 1.0 : 0.0;
      }

      const clusterStreamMap = new Map<string, GossamerStreamSpec>();
      for (const st of layout.clusterStreams) clusterStreamMap.set(st.id, st);

      const sheathSubj = primarySheathGal
        ? layout.galaxyById[primarySheathGal]?.subjectId ?? null
        : null;

      updateRibbonMetaAttributes(
        clusterRibbonBundle,
        (key) => {
          if (key === hl.hoveredStreamId) return 1.25;
          const st = clusterStreamMap.get(key);
          if (!st) return 0;
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) {
            return 1.05;
          }
          if (
            primarySheathGal &&
            st.bridgeIds.some((bid) => {
              const b = layout.graph.bridgeById[bid];
              return (
                b &&
                (b.sourceSubtopicId === primarySheathGal ||
                  b.targetSubtopicId === primarySheathGal)
              );
            })
          ) {
            return 0.85;
          }
          const activeSubj =
            hl.hoveredSubjectId ?? hl.focusedSubjectId ?? sheathSubj;
          if (
            activeSubj &&
            (st.subjectA === activeSubj || st.subjectB === activeSubj)
          ) {
            return 0.45;
          }
          return 0;
        },
        (key) => {
          const st = clusterStreamMap.get(key);
          return st &&
            st.bridgeIds.some((b) =>
              currentProgress.illuminatedBridgeIds.has(b)
            )
            ? 1
            : 0;
        }
      );

      const galaxyStreamMap = new Map<string, GossamerStreamSpec>();
      for (const st of layout.galaxyStreams) galaxyStreamMap.set(st.id, st);

      updateRibbonMetaAttributes(
        galaxyRibbonBundle,
        (key) => {
          const st = galaxyStreamMap.get(key);
          if (!st) return 0;
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) {
            return 1.25;
          }
          if (
            primarySheathGal &&
            (st.galaxyA === primarySheathGal || st.galaxyB === primarySheathGal)
          ) {
            return 1.15;
          }
          if (
            hl.focusedGalaxyId &&
            (st.galaxyA === hl.focusedGalaxyId ||
              st.galaxyB === hl.focusedGalaxyId)
          ) {
            return 0.95;
          }
          return 0;
        },
        (key) => {
          const st = galaxyStreamMap.get(key);
          return st &&
            st.bridgeIds.some((b) =>
              currentProgress.illuminatedBridgeIds.has(b)
            )
            ? 1
            : 0;
        }
      );

      rebuildStarTendrilsIfNeeded(hl);
    },

    renderFrame(
      cam: CosmicFlightCameraState,
      timeSec: number,
      reducedMotion: boolean
    ) {
      if (disposed || contextRecovery.isLost()) return;

      const dt = clamp(timeSec - lastTimeSec, 0.004, 0.1);
      lastTimeSec = timeSec;
      const rmVal = reducedMotion ? 1 : 0;

      camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
      camera.rotation.set(cam.pitch, cam.yaw, cam.bankRoll);
      if (Math.abs(camera.fov - cam.fovDeg) > 0.02) {
        camera.fov = cam.fovDeg;
        camera.updateProjectionMatrix();
      }

      skyDome.position.copy(camera.position);
      milkyWayDome.position.copy(camera.position);

      const isCompact = camera.aspect < 0.95;
      let minGalDist = Infinity;
      let nearestGalId: string | null = null;
      let focusedGalEntryProx = 0;
      const burstBoost = clamp(
        currentHighlight.galaxyBurstIntensity01 ?? 0,
        0,
        1
      );
      const burstTargetId = currentHighlight.galaxyBurstTargetId ?? null;

      const perGalaxyEntryProx = new Float32Array(galaxyVisuals.length);
      const perGalaxyDist = new Float32Array(galaxyVisuals.length);

      for (let i = 0; i < galaxyVisuals.length; i++) {
        const gv = galaxyVisuals[i];
        const corrMetrics = computeGalaxyCorridorMetrics(cam.pos, gv.galaxyRef);
        const galDist = corrMetrics.corridorDist;
        perGalaxyDist[i] = galDist;
        if (galDist < minGalDist) {
          minGalDist = galDist;
          nearestGalId = gv.id;
        }
        const entryProx = computeGalaxyEntryProximity(galDist, isCompact);
        perGalaxyEntryProx[i] = entryProx;
        if (currentHighlight.focusedGalaxyId === gv.id) {
          focusedGalEntryProx = entryProx;
        }

        gv.currentHighlight = reducedMotion
          ? gv.targetHighlight
          : damp(gv.currentHighlight, gv.targetHighlight, 9.5, dt);
        gv.currentCousinFlare = reducedMotion
          ? gv.targetCousinFlare
          : damp(gv.currentCousinFlare, gv.targetCousinFlare, 8.5, dt);

        gv.haloMat.uniforms.uTime.value = timeSec;
        gv.haloMat.uniforms.uReducedMotion.value = rmVal;
      }

      const nearestEntryProx = computeGalaxyEntryProximity(
        minGalDist,
        isCompact
      );

      // Identify the single specific constellation being flown into or inhabited so outside
      // constellations dim gracefully to ~15% into the background night sky!
      const specificTargetGalId =
        currentHighlight.focusedGalaxyId ??
        (nearestEntryProx > 0.05 ? nearestGalId : null);
      const flightFocusIso =
        currentHighlight.focusedGalaxyId &&
        typeof currentHighlight.inwardFlightProgress01 === 'number'
          ? smoothstep(0.18, 0.78, currentHighlight.inwardFlightProgress01)
          : 0;
      const targetSpatialProx =
        currentHighlight.focusedGalaxyId === specificTargetGalId &&
        currentHighlight.focusedGalaxyId
          ? Math.max(focusedGalEntryProx, flightFocusIso)
          : nearestEntryProx;
      const isolation01 = specificTargetGalId
        ? clamp(targetSpatialProx, 0, 1)
        : 0;

      const isComparing = Boolean(currentHighlight.pulledCousinStarId);

      // Update per-constellation stick-figure asterism line opacities + subtle focus halos:
      //   • Whisper-faint afar (~0.12)
      //   • Glowing crisp (~0.78–0.84) as you aim, hover, approach, or inhabit a constellation
      //   • Outside constellations dim smoothly to ~15% of rest brightness when inside an active constellation
      const asterismOpArr = asterismBundle.opacityAttr.array as Float32Array;
      let asterismDirty = false;

      for (let i = 0; i < galaxyVisuals.length; i++) {
        const gv = galaxyVisuals[i];
        const isSpecificTarget = gv.id === specificTargetGalId;
        const isBurstGalaxy =
          burstBoost > 0.005 && (gv.id === burstTargetId || isSpecificTarget);
        const nonTargetDamp = isSpecificTarget
          ? 1
          : 1 - isolation01 * 0.85; // outside constellations retain ~15% whisper presence!

        gv.haloMat.uniforms.uSheathSurge.value = clamp(
          (gv.currentHighlight + (isBurstGalaxy ? burstBoost * 0.95 : 0)) *
            nonTargetDamp *
            (1 - perGalaxyEntryProx[i] * 0.65),
          0,
          1.35
        );
        gv.haloMat.uniforms.uCousinFlare.value =
          gv.currentCousinFlare * nonTargetDamp;

        // Proximity reveal as you fly within 1,250 units of a constellation
        const approachGlow =
          1 - smoothstep(420, 1280, perGalaxyDist[i]);
        let targetLineOpacity =
          0.19 +
          approachGlow * 0.30 +
          gv.currentHighlight * 0.62 +
          gv.currentCousinFlare * 0.30 +
          (isBurstGalaxy ? burstBoost * 0.32 : 0);

        if (isSpecificTarget) {
          targetLineOpacity = Math.max(
            targetLineOpacity,
            isComparing ? 0.28 : 0.80
          );
        } else {
          targetLineOpacity *= nonTargetDamp;
        }
        targetLineOpacity = clamp(targetLineOpacity, 0.015, 0.88);

        const range = asterismBundle.rangesByGalaxyIndex[i];
        if (
          range &&
          range.vertCount > 0 &&
          Math.abs(range.currentOpacity - targetLineOpacity) > 0.008
        ) {
          range.currentOpacity = targetLineOpacity;
          asterismDirty = true;
          const endV = range.startVert + range.vertCount;
          for (let v = range.startVert; v < endV; v++) {
            asterismOpArr[v] = targetLineOpacity;
          }
        }
      }

      if (asterismDirty) {
        asterismBundle.opacityAttr.needsUpdate = true;
      }

      // Update principal constellation star bloom & outside-constellation 15% dimming
      const bloomArr = lessonBloomAttr.array as Float32Array;
      let bloomDirty = false;
      for (let i = 0; i < layout.stars.length; i++) {
        const s = layout.stars[i];
        let nextBloom = 0;
        if (
          specificTargetGalId &&
          s.galaxyId !== specificTargetGalId &&
          isolation01 > 0.08
        ) {
          // -0.85 leaves `bgIsolationMask = 1.0 - 0.85 = 0.15` (15% background starlight!)
          nextBloom = -clamp(isolation01 * 0.85, 0, 0.85);
        } else {
          const dx = s.position.x - cam.pos.x;
          const dy = s.position.y - cam.pos.y;
          const dz = s.position.z - cam.pos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < 1100 * 1100) {
            const homeGal = layout.galaxyById[s.galaxyId];
            const distToHomeGalaxy = homeGal
              ? computeGalaxyCorridorDistance(cam.pos, homeGal)
              : undefined;
            nextBloom = computeStarMonolithBloom(Math.sqrt(distSq), {
              distToHomeGalaxy,
              isCompactViewport: isCompact,
              inwardFlightProgress01: currentHighlight.inwardFlightProgress01,
            });
          }
        }
        if (Math.abs(bloomArr[i] - nextBloom) > 0.015) {
          bloomArr[i] = nextBloom;
          bloomDirty = true;
        }
      }
      if (bloomDirty) {
        lessonBloomAttr.needsUpdate = true;
      }

      const cardScaleBlend = 1 - clamp((minGalDist - 260) / 120, 0, 1);
      const clusterScaleBlend = 1 - clamp((minGalDist - 420) / 480, 0, 1);

      // Keep cross-sky gossamer threads whisper-faint afar (~0.065 / ~0.045) so stars lead the sky,
      // and dim them to ~15% when inside an inhabited constellation
      const clusterStreamOpacity = isComparing
        ? 0.012
        : (0.068 - clusterScaleBlend * 0.018) * (1 - isolation01 * 0.85);
      const galaxyStreamOpacity = isComparing
        ? 0.015
        : (0.045 + clusterScaleBlend * 0.11) * (1 - isolation01 * 0.85);

      clusterRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        clusterStreamOpacity,
        0.01,
        0.32
      );
      galaxyRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        galaxyStreamOpacity,
        0.01,
        0.30
      );

      bgStarMat.uniforms.uTime.value = timeSec;
      bgStarMat.uniforms.uReducedMotion.value = rmVal;
      lessonStarMat.uniforms.uTime.value = timeSec;
      lessonStarMat.uniforms.uReducedMotion.value = rmVal;

      clusterRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      clusterRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      galaxyRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      galaxyRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      if (starTendrilBundle) {
        starTendrilBundle.mesh.material.uniforms.uTime.value = timeSec;
        starTendrilBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        starTendrilBundle.mesh.material.uniforms.uGlobalOpacity.value =
          isComparing
            ? 0.94
            : clamp(
                0.15 + clusterScaleBlend * 0.28 + cardScaleBlend * 0.36,
                0.15,
                0.78
              );
      }

      renderer.render(scene, camera);
    },

    raycastTarget(
      clientX: number,
      clientY: number,
      containerRect: DOMRect
    ): CosmicRaycastHit | null {
      if (disposed || containerRect.width <= 0 || containerRect.height <= 0) {
        return null;
      }
      _ndc.x = ((clientX - containerRect.left) / containerRect.width) * 2 - 1;
      _ndc.y = -((clientY - containerRect.top) / containerRect.height) * 2 + 1;

      camera.updateMatrixWorld();
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(interactableProxies, false);
      if (hits.length === 0) return null;

      for (const h of hits) {
        const data = h.object.userData?.hit as CosmicRaycastHit | undefined;
        if (data && (data.kind === 'galaxy' || data.kind === 'stream')) {
          return data;
        }
      }
      return (
        (hits[0].object.userData?.hit as CosmicRaycastHit | undefined) ?? null
      );
    },

    scheduleNextFrame,
    cancelScheduledFrame,

    dispose() {
      if (disposed) return;
      disposed = true;
      pendingFrameCallback = null;
      cancelScheduledFrame();

      contextRecovery.detach();

      if (starTendrilBundle) {
        scene.remove(starTendrilBundle.mesh);
        starTendrilBundle.mesh.geometry.dispose();
        starTendrilBundle.mesh.material.dispose();
        starTendrilBundle = null;
      }

      if (envRT) {
        envRT.dispose();
        envRT = null;
      }
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
      for (const t of disposableTextures) t.dispose();

      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if context was already lost
      }
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}
