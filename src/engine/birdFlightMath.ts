/**
 * Pure 3D geometry, soft studio gradient shading, and C2-continuous 5-phase
 * first-person POV portal morph math for Odyssey's app-icon Arctic tern flight.
 *
 * Timeline (4.5s deeply immersive):
 *   Phase 1 (0.00 - 0.22): Lift-off & dive toward tapped card
 *   Phase 2 (0.22 - 0.40): Tapped card zooms open into portal as camera merges into bird's eyes
 *   Phase 3 (0.40 - 0.68): Thrilling first-person banking dive with peripheral teal/navy wingtips
 *                          (destination route silently swaps at t = 0.54 behind 100% opaque vortex)
 *   Phase 4 (0.68 - 0.84): Destination screen emerges and grows out of the glowing tunnel light
 *   Phase 5 (0.78 - 1.00): Peripheral wingtips release forward into full bird sweeping onto badge
 */

import {
  PERCH_RING_ANCHORS,
  type PerchOriginSnapshot,
  type PerchRingSpot,
} from './odieCuriosity';
import { getPerchedFootOffsetY } from './odieTernRig';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type FlightPhase =
  | 'departing'
  | 'portal'
  | 'tunnel'
  | 'emerging'
  | 'arriving';

export interface TernPose {
  /** Rotation around vertical Y axis (radians). 0 = flying into screen (+Z). */
  yaw: number;
  /** Nose pitch around X axis (radians). Negative = dorsal view / diving forward. */
  pitch: number;
  /** Banking roll around forward Z axis (radians). */
  roll: number;
  /** Inner shoulder wing flap angle (radians). */
  flapAngle: number;
  /** Mid-wing covert bend relative to inner wing (radians). */
  midAngle: number;
  /** Swept primary wingtip whip angle relative to mid wing (radians). */
  tipAngle: number;
  /** Tail fan spread factor [0..1] (widens gently during braking flare). */
  tailSpread: number;
  /** Continuous wing fold [0 = full wingspan, 1 = sleek folded perched profile]. */
  wingFold?: number;
  /** Coral perch legs extension [0 = tucked for flight, 1 = standing on sage ring]. */
  legExtension?: number;
  /** Independent curious head yaw relative to body (radians). */
  headYaw?: number;
  /** Independent curious head pitch relative to body (radians). */
  headPitch?: number;
  /** Independent curious head tilt/roll relative to body (radians). */
  headRoll?: number;
  /** Eyelid blink closure [0 = open, 1 = closed]. */
  blink?: number;
  /** Subtle chest breathing offset [-1..1]. */
  breathe?: number;
}

/** GPU-composited 3D camera transform applied directly to the live DOM viewport stage. */
export interface StageCameraState {
  mode: 'depart' | 'hidden' | 'emerge' | 'settled';
  /** Transform origin in CSS px (tapped card center on departure, viewport center on emergence). */
  originX: number;
  originY: number;
  /** Optical zoom scale (1.0 -> 4.65 on card portal dive; 0.22 -> 1.0 on tunnel emergence). */
  scale: number;
  /** Horizon bank roll in degrees. */
  rotateDeg: number;
  /** Translation offset in CSS px so emerging view stays anchored to the tunnel eye. */
  translateX: number;
  translateY: number;
  /** Stage opacity [0..1]. */
  opacity: number;
  /** Optional smooth optical blur in CSS px during Lesson dive cross-fade (strictly 0 when settled). */
  blurPx?: number;
}

/** Foreground first-person peripheral wingtips framing the viewport edges during tunnel flight. */
export interface PeripheralWingsState {
  /** Visibility [0..1] of the first-person peripheral Spruce Teal (L) & Midnight Navy (R) wingtips. */
  alpha: number;
  /** Continuous wingbeat lift offset [-1..1]. */
  flap: number;
  /** First-person banking roll (radians) tilting left vs right wingtip naturally. */
  bankRad: number;
  /** Horizontal inward pull [0..1]: 0 = resting wide at edges, 1 = sweeping forward into 3D bird. */
  pullForward: number;
}

/** One staggered hollow circular tunnel sleeve rushing exponentially toward and past the viewer. */
export interface GpuWarpSleeveState {
  rotateRad: number;
  scale: number;
  alpha: number;
}

/** Pure-math GPU transform parameters for the pre-rendered hollow warp tunnel layers. */
export interface GpuVortexLayerState {
  /** Soft circular portal bloom scale expanding from tapped card center (0.18 -> 1.05). */
  bloomScale: number;
  /** Warm terracotta-parchment glowing central core covering the pinhole during swap (0.13..0.43). */
  bloomHaloAlpha: number;
  /** Hollow outer tunnel wall rotation (radians, includes ±22° banking roll). */
  wallRotateRad: number;
  /** Hollow outer tunnel wall scale (tracks destination aperture from 0.18x -> 1.05x -> >6x past corners). */
  wallScale: number;
  /** Three staggered hollow warp sleeves continuously rocketing exponentially past the viewer. */
  sleeves: [GpuWarpSleeveState, GpuWarpSleeveState, GpuWarpSleeveState];
}

export interface FlightFrameState {
  t: number;
  phase: FlightPhase;
  /** Synchronized live DOM stage camera transform. */
  stage: StageCameraState;
  /** Screen-space center of the third-person flying Arctic tern (CSS pixels). */
  birdPos: Point2D;
  /** Pixel scale of the projected third-person tern. */
  birdScale: number;
  /** Opacity of the third-person tern [0..1] (0 during pure first-person tunnel flight). */
  birdOpacity: number;
  /** Articulated 3D pose & continuous wing kinematics. */
  pose: TernPose;
  /** First-person swept-back lower shoulder wings framing our peripheral vision. */
  fpWings: PeripheralWingsState;
  /** Soft ground shadow cast over UI during lift-off and landing [0..0.22]. */
  shadowAlpha: number;
  /** Vertical offset in px of the cast shadow below the bird. */
  shadowOffsetY: number;
  /** Shadow blur spread multiplier based on altitude above UI cards. */
  shadowSpread: number;
  /** Opacity of the pre-rendered GPU vortex layers [0..1] (strictly 0 by t=0.74). */
  vortexAlpha: number;
  /** Pure warm sunlit parchment mist bridging ribbon fade-out and destination card emergence [0..1]. */
  sunlitMistAlpha: number;
  /** Pre-rendered multi-layer GPU vortex transforms (zero per-frame ribbon rasterization). */
  vortexLayers: GpuVortexLayerState;
  /** Screen-space card portal bloom reference rect. */
  portalRect: RectBox;
  /** Corner radius (px) of the card portal reference rect. */
  portalCornerRadius: number;
  /** Always false: clip-free soft radial portal bloom replaces heavy rounded-rect stencil clips. */
  portalClipActive: boolean;
  /** Luminous soft portal bloom halo intensity [0..1] during Phase 2 entry. */
  portalRimAlpha: number;
  /** Normalized radial opening [0..1] of the sunlit tunnel eye during prolonged emergence. */
  exitHoleProgress: number;
  /** Fluid first-person banking horizon roll of the vortex (radians, ~±22 deg). */
  vortexBankRad: number;
  /** Intensity of radial speed-streak needles [0..1] during tunnel glide. */
  speedStreakAlpha: number;
  /** Opacity of delicate edge slipstream ribbons [0..1]. */
  slipstreamAlpha: number;
  /** Screen-space center of the tapped card portal origin. */
  portalOrigin: Point2D;
  /** Screen-space curving vanishing point of the volumetric vortex. */
  vanishingPoint: Point2D;
  /** Accumulated spiral swirl rotation angle (radians). */
  vortexSpin: number;
  /** Accumulated forward travel phase for rings, streaks, and motes. */
  vortexTravel: number;
  /** True once the vortex is 100% opaque and safe to swap the underlying React route. */
  shouldCommitRoute: boolean;
  /** True while the source mascot perch should render as an empty recessed frame. */
  sourcePerchEmpty: boolean;
  /** True while the destination mascot perch should render as an empty recessed frame. */
  destPerchEmpty: boolean;
  /** Progress [0..1] for destination screen arrival settle. */
  destRevealProgress: number;
  /**
   * Normalized 3D camera warp-arrival progress [0..1] across t = 0.325..0.845 when
   * emerging into a live full-bleed 3D spatial room (eliminating scaled-stage rectangles).
   */
  spatialWarpProgress?: number;
  /**
   * Illuminated morph frame tracking the tapped card's border as it rounds, expands,
   * and spins directly into the hollow vortex warp tunnel mouth.
   */
  cardMorph?: {
    alpha: number;
    cx: number;
    cy: number;
    width: number;
    height: number;
    radiusPx: number;
    rotateDeg: number;
    glow: number;
  };
}

export type MascotPartId =
  | 'tailNavy'
  | 'bodyCream'
  | 'bellyRim'
  | 'leftWingTeal'
  | 'rightWingNavy'
  | 'dorsalNavy'
  | 'beakTerracotta';

export interface ProjectedMascotPart {
  id: MascotPartId;
  /** Closed contour vertices in screen space (rendered via smooth Bezier spline). */
  points: Point2D[];
  /** Vertex indices that should remain crisp pointed cusps (wingtips, beak tip, tail prongs). */
  sharpIndices: number[];
  /** Painter depth sort key (larger = farther into screen, drawn earlier). */
  depth: number;
  /** Smooth directional gradient start point in screen space. */
  gradStart: Point2D;
  /** Smooth directional gradient end point in screen space. */
  gradEnd: Point2D;
  /** Sunlit highlight stop color. */
  colorStart: string;
  /** Core midtone stop color. */
  colorMid: string;
  /** Shaded edge stop color. */
  colorEnd: string;
  /** Optional subtle edge stroke for warm parchment separation or contour definition. */
  strokeStyle: string | null;
  strokeWidth: number;
  /** Whether this part casts into the silhouette drop shadow. */
  castsShadow: boolean;
}

export interface ProjectedMascotTern {
  parts: ProjectedMascotPart[];
  leftWingTip: Point2D;
  rightWingTip: Point2D;
  /** Subtle warm-cream eye accent on the dark navy crown (when visible). */
  eyeAccent: { x: number; y: number; r: number; alpha: number } | null;
}

export interface VortexRibbonSpec {
  id: number;
  baseAngle: number;
  angularWidth: number;
  twist: number;
  color: string;
  innerColor: string;
  layer: 'back' | 'front';
  highlight: boolean;
}

export interface VortexMoteSpec {
  id: number;
  angle: number;
  phaseOffset: number;
  speed: number;
  radius: number;
  color: string;
  orbitTwist: number;
}

export interface SpeedStreakSpec {
  id: number;
  angle: number;
  phaseOffset: number;
  speed: number;
  lengthFactor: number;
  width: number;
  color: string;
}

export type FlightMode = 'portal' | 'swoop' | 'scout' | 'lesson-dive' | 'return-hall';

/** Prolonged, deeply immersive cinematic warp flight duration (5.4 seconds). */
export const FLIGHT_DURATION_MS = 5400;

/** Graceful unhurried direct swoop duration for Back and Home transitions (~1.55s). */
export const SWOOP_DURATION_MS = 1550;

/** Unhurried, cinematic Lesson Dive-In + smooth blur/cross-fade & perch return (~2.65s). */
export const LESSON_DIVE_DURATION_MS = 2650;

/** Serene, unhurried Home Screen free-roaming scouting loop duration (~5.8s, matching video). */
export const SCOUT_DURATION_MS = 5800;

/** Crisp ~1.02s right-to-left swoop off the top-right O-ring into a golden Great Hall return portal. */
export const RETURN_HALL_FLIGHT_DURATION_MS = 1020;

/** Normalized 5-phase timeline boundaries across the 5.4-second warp journey. */
export const ACT1_END = 0.20; // 0.00s - 1.08s: Push-off crouch, seamless wing-unfold & banked dive toward card
export const ACT2_END = 0.30; // 1.08s - 1.62s: Gentle card zoom + soft glowing portal bloom & eye merge
export const ROUTE_SWAP_T = 0.31; // 1.67s: Silent route swap behind 100% opaque glowing portal core
export const ACT3_END = 0.64; // 1.62s - 3.46s: Warp tunnel flight toward glowing miniature destination cards
export const ACT4_END = 0.84; // 3.46s - 4.54s: Tunnel mouth sweeps past edges as 3D VR cards rush to 1.0x
export const LAND_HANDOFF_T = 0.985; // 5.32s: Zero-seam wing-folded handover onto live perch canvas

/** Normalized boundaries for the quick tunnel-free swoop mode. */
export const SWOOP_ROUTE_SWAP_T = 0.36;
export const SWOOP_LAND_HANDOFF_T = 0.96;

/** Normalized boundaries for Odie's Lesson Dive-In + blur/cross-fade into 2D lessons. */
export const LESSON_DIVE_SWAP_T = 0.54;
export const LESSON_DIVE_HANDOFF_T = 0.975;

/** Normalized handover boundary for the Home scouting loop (after wings finish folding). */
export const SCOUT_LAND_HANDOFF_T = 0.988;

/** Normalized route-commit boundary when Odie plunges into the golden Great Hall return portal. */
export const RETURN_HALL_SWAP_T = 0.80;

export function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Quintic C2-continuous easing (zero velocity AND zero acceleration at both ends). */
export function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) * 0.5;
}

export function easeOutQuart(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u;
}

/** Steep aerodynamic deceleration curve: brisk approach cruise tapering into soft perch hover. */
export function easeOutQuint(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u * u;
}

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function cubicBezier2D(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number
): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export function rectCenter(r: RectBox): Point2D {
  return {
    x: r.left + r.width * 0.5,
    y: r.top + r.height * 0.5,
  };
}

/**
 * Exact pixel-aligned perched standing anchor for Odie on a badge's tilted sage ring.
 * Shared between OdysseyMascot (live perch canvas) and BirdFlightOverlay so takeoff
 * and landing have zero position or scale jump!
 */
export function perchAnchorPoint(
  perchRect: RectBox,
  spot: PerchRingSpot = 'upper',
  originOverride?: PerchOriginSnapshot
): {
  foot: Point2D;
  bodyCenter: Point2D;
  perchScale: number;
  defaultYaw: number;
} {
  const anchor = PERCH_RING_ANCHORS[spot];
  const nx = originOverride ? originOverride.nx : anchor.nx;
  const ny = originOverride ? originOverride.ny : anchor.ny;
  const facing = originOverride ? originOverride.facing : anchor.defaultFacing;
  const perchScale = Math.max(13, perchRect.width * 0.44);
  const foot: Point2D = {
    x: perchRect.left + perchRect.width * nx,
    y: perchRect.top + perchRect.height * ny,
  };
  const bodyCenter: Point2D = {
    x: foot.x,
    y: foot.y - getPerchedFootOffsetY(perchScale, 1.0),
  };
  return {
    foot,
    bodyCenter,
    perchScale,
    defaultYaw: facing > 0 ? 1.32 : -1.32,
  };
}

/**
 * Evaluates a C1-smooth open Catmull-Rom spline with analytical velocity and acceleration
 * so Odie's body yaw, pitch, and banking roll track his flight trajectory naturally.
 */
export function evalCatmullRom2D(
  pts: readonly Point2D[],
  uRaw: number
): { pos: Point2D; vel: Point2D; accel: Point2D } {
  const n = pts.length;
  if (n === 0) {
    return { pos: { x: 0, y: 0 }, vel: { x: 1, y: 0 }, accel: { x: 0, y: 0 } };
  }
  if (n === 1) {
    return { pos: pts[0], vel: { x: 1, y: 0 }, accel: { x: 0, y: 0 } };
  }

  const u = clamp01(uRaw);
  const segCount = n - 1;
  const scaled = u * segCount;
  const seg = Math.min(segCount - 1, Math.floor(scaled));
  const t = scaled - seg;

  const p0 = pts[Math.max(0, seg - 1)];
  const p1 = pts[seg];
  const p2 = pts[Math.min(n - 1, seg + 1)];
  const p3 = pts[Math.min(n - 1, seg + 2)];

  const t2 = t * t;
  const t3 = t2 * t;

  const evalAxis = (a: number, b: number, c: number, d: number) => {
    const pos =
      0.5 *
      (2 * b +
        (-a + c) * t +
        (2 * a - 5 * b + 4 * c - d) * t2 +
        (-a + 3 * b - 3 * c + d) * t3);
    const vel =
      0.5 *
      ((-a + c) +
        2 * (2 * a - 5 * b + 4 * c - d) * t +
        3 * (-a + 3 * b - 3 * c + d) * t2) *
      segCount;
    const accel =
      0.5 *
      (2 * (2 * a - 5 * b + 4 * c - d) +
        6 * (-a + 3 * b - 3 * c + d) * t) *
      segCount *
      segCount;
    return { pos, vel, accel };
  };

  const rx = evalAxis(p0.x, p1.x, p2.x, p3.x);
  const ry = evalAxis(p0.y, p1.y, p2.y, p3.y);

  return {
    pos: { x: rx.pos, y: ry.pos },
    vel: { x: rx.vel, y: ry.vel },
    accel: { x: rx.accel, y: ry.accel },
  };
}

/**
 * Computes the complete C2-continuous visual, GPU-light DOM-camera, portal, sunlit mist,
 * and anatomy-true swept-back shoulder wing state for any normalized time t in [0..1].
 */
export function sampleFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  fromPerch: RectBox,
  targetCard: RectBox,
  toPerch: RectBox | null,
  fromSpot: PerchRingSpot = 'upper',
  fromOrigin?: PerchOriginSnapshot,
  options?: { destIsSpatialRoom?: boolean; sourceIsSpatialRoom?: boolean }
): FlightFrameState {
  const t = clamp01(rawT);
  const destIsSpatialRoom = Boolean(options?.destIsSpatialRoom);
  const sourceIsSpatialRoom = Boolean(options?.sourceIsSpatialRoom);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromAnchor = perchAnchorPoint(fromPerch, fromSpot, fromOrigin);
  const fromCenter = fromAnchor.bodyCenter;
  const cardCenter = rectCenter(targetCard);
  const fallbackToPerch: RectBox = {
    left: vw - 56,
    top: 12,
    width: 40,
    height: 40,
  };
  const destRect = toPerch ?? fallbackToPerch;
  const destAnchor = perchAnchorPoint(destRect, 'upper');
  const destCenter = destAnchor.bodyCenter;
  const destSize = Math.max(28, destRect.width);
  const fromSize = Math.max(28, fromPerch.width);

  const dxCard = cardCenter.x - fromCenter.x;
  const bankSign = dxCard >= 0 ? 1 : -1;
  const headingYaw =
    Math.atan2(dxCard, Math.max(90, cardCenter.y - fromCenter.y)) * 0.36;

  // Determine active narrative phase
  let phase: FlightPhase = 'departing';
  if (t >= ACT4_END) {
    phase = 'arriving';
  } else if (t >= ACT3_END) {
    phase = 'emerging';
  } else if (t >= ACT2_END) {
    phase = 'tunnel';
  } else if (t >= ACT1_END) {
    phase = 'portal';
  }

  // ── 1. Unified continuous wingbeat oscillator across all 5.4 seconds ──
  // Includes brief takeoff wing-cock, deliberate cruise beats, and brisk cupped braking beats right before perch!
  const wingPhase = t * Math.PI * 17.2;
  const takeoffAmp = 0.62 * (1 - smoothstep(0.16, 0.36, t));
  const glideAmp =
    0.25 * smoothstep(0.24, 0.42, t) * (1 - smoothstep(0.72, 0.94, t));
  const flareWindow =
    smoothstep(0.84, 0.895, t) * (1 - smoothstep(0.93, 0.985, t));
  const flareAmp = 0.44 * flareWindow;
  // Brief anticipation wing-cock on the perch before the first explosive push-off downstroke
  const crouchCock =
    Math.sin(clamp01(t / 0.022) * Math.PI) * 0.34 * (1 - smoothstep(0.018, 0.032, t));
  // Rapid forward-cupped braking wingbeats right as Odie stalls in front of the perch
  const brakeBeats = Math.sin((t - 0.84) * Math.PI * 44) * 0.32 * flareWindow;
  const totalFlapAmp = takeoffAmp + glideAmp + flareAmp;
  const wingDihedral = 0.08 * (1 - smoothstep(0.89, 0.985, t));

  const flapAngle =
    Math.sin(wingPhase) * totalFlapAmp + wingDihedral + crouchCock + brakeBeats;
  const midAngle =
    Math.sin(wingPhase - 0.48) * totalFlapAmp * 0.46 + brakeBeats * 0.55;
  const tipAngle =
    Math.sin(wingPhase - 0.96) * totalFlapAmp * 0.38 + brakeBeats * 0.4;

  // ── 2. Fluid wide banking S-curve (~±22 deg = ±0.385 rad) & curving vanishing point ──
  const tunnelBankEnv =
    smoothstep(0.24, 0.40, t) * (1 - smoothstep(0.62, 0.78, t));
  const bankS = Math.sin(((t - 0.28) / 0.44) * Math.PI * 1.75);
  const vortexBankRad = bankS * 0.385 * tunnelBankEnv * bankSign;

  const vpSteerEnv = smoothstep(0.22, 0.38, t) * (1 - smoothstep(0.60, 0.76, t));
  const vpX =
    lerp(cardCenter.x, vw * 0.5, smoothstep(0.2, 0.36, t)) +
    Math.sin(((t - 0.30) / 0.42) * Math.PI * 1.75) *
      Math.min(vw * 0.14, 58) *
      vpSteerEnv *
      bankSign;
  const vpY =
    lerp(cardCenter.y, vh * 0.47, smoothstep(0.2, 0.36, t)) +
    Math.cos(((t - 0.32) / 0.40) * Math.PI * 1.6) *
      Math.min(vh * 0.05, 38) *
      vpSteerEnv;
  const vanishingPoint: Point2D = { x: vpX, y: vpY };

  // ── 3. Subtle Short Card Departure -> Continuous Warp Approach Toward New Cards! ──
  // Departing screen gently leans in (<=1.24x) and fades by t=0.27; destination screen mounts
  // behind the opaque central glow at t=0.31 and warps continuously from 0.14x -> 1.0x right
  // at the end of the hollow tunnel so the new cards ARE the light at the end of the tunnel!
  let stage: StageCameraState;
  let destApproachScale = 0.14;
  let spatialWarpProgress = t >= 0.845 ? 1 : 0;
  const departEndT = sourceIsSpatialRoom ? 0.255 : 0.27;
  if (t < departEndT) {
    const leanIn = smootherstep(clamp01(t / 0.14));
    const zoomP = smootherstep(clamp01((t - 0.10) / (sourceIsSpatialRoom ? 0.14 : 0.16)));
    const departScale = (1 + leanIn * 0.04) * (1 + (sourceIsSpatialRoom ? 0.205 : 0.192) * zoomP);
    const departRotate = -bankSign * (sourceIsSpatialRoom ? 3.8 : 3.2) * zoomP;
    const departOpacity = sourceIsSpatialRoom
      ? 1 - smootherstep(clamp01((t - 0.13) / 0.115))
      : 1 - smootherstep(clamp01((t - 0.16) / 0.105));
    stage = {
      mode: 'depart',
      originX: cardCenter.x,
      originY: cardCenter.y,
      scale: departScale,
      rotateDeg: departRotate,
      translateX: 0,
      translateY: 0,
      opacity: departOpacity,
    };
  } else if (t < 0.325) {
    stage = {
      mode: 'hidden',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: destIsSpatialRoom ? 1 : 0.14,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 0,
    };
  } else if (t < 0.845) {
    // True perspective warp approach (t=0.325..0.845):
    const warpRaw = clamp01((t - 0.325) / 0.52);
    const warpP = smootherstep(Math.pow(warpRaw, 1.38));
    const emergeScale = 0.14 * Math.pow(1 / 0.14, warpP);
    destApproachScale = emergeScale;
    // Continuous perspective-matched warp progress (zero mid-flight stall, unbroken approach!)
    spatialWarpProgress = 0.16 * warpRaw + 0.84 * smootherstep(Math.pow(warpRaw, 1.08));
    const levelOut = 1 - smootherstep(clamp01((t - 0.66) / 0.185));
    const emergeRotate = ((vortexBankRad * 180) / Math.PI) * 0.58 * levelOut;
    const emergeTx = (vpX - vw * 0.5) * (1 - warpP);
    const emergeTy = (vpY - vh * 0.5) * (1 - warpP);
    const emergeOpacity = destIsSpatialRoom
      ? smootherstep(clamp01((t - 0.312) / 0.048))
      : smootherstep(clamp01((t - 0.325) / 0.085));

    if (destIsSpatialRoom) {
      // Full-bleed 3D spatial room stays at 1.0x (ZERO scaled black rectangle!);
      // the live 3D room camera itself flies in from deep -Z via spatialWarpProgress!
      stage = {
        mode: 'emerge',
        originX: vw * 0.5,
        originY: vh * 0.5,
        scale: 1,
        rotateDeg: 0,
        translateX: 0,
        translateY: 0,
        opacity: emergeOpacity,
      };
    } else {
      stage = {
        mode: 'emerge',
        originX: vw * 0.5,
        originY: vh * 0.5,
        scale: emergeScale,
        rotateDeg: emergeRotate,
        translateX: emergeTx,
        translateY: emergeTy,
        opacity: emergeOpacity,
      };
    }
  } else {
    destApproachScale = 1;
    spatialWarpProgress = 1;
    stage = {
      mode: 'settled',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1,
    };
  }

  // Tapped-card-to-vortex morph ring (t=0.04..0.30): illuminates the exact tapped card border,
  // rounds its corners into a luminous circular portal iris, and spins it into the vortex mouth!
  const cardMorphIn = smootherstep(clamp01((t - 0.04) / 0.07));
  const cardMorphOut = 1 - smootherstep(clamp01((t - (sourceIsSpatialRoom ? 0.22 : 0.21)) / 0.095));
  const cardMorphP = smootherstep(clamp01((t - 0.085) / 0.19));
  const targetCircleDia = sourceIsSpatialRoom
    ? Math.max(Math.max(targetCard.width, targetCard.height) * 1.45, Math.min(vw, vh) * (0.48 + cardMorphP * 1.15))
    : Math.max(targetCard.width, targetCard.height) * (1.28 + cardMorphP * 2.15);
  const cardMorph = {
    alpha: cardMorphIn * cardMorphOut,
    cx: lerp(cardCenter.x, vpX, cardMorphP * (sourceIsSpatialRoom ? 0.90 : 0.82)),
    cy: lerp(cardCenter.y, vpY, cardMorphP * (sourceIsSpatialRoom ? 0.90 : 0.82)),
    width: lerp(targetCard.width, targetCircleDia, cardMorphP),
    height: lerp(targetCard.height, targetCircleDia, cardMorphP),
    radiusPx: lerp(18, targetCircleDia * 0.5, Math.pow(cardMorphP, 0.74)),
    rotateDeg: bankSign * cardMorphP * (sourceIsSpatialRoom ? 96 : 76),
    glow: cardMorphIn * (0.5 + 0.5 * Math.sin(cardMorphP * Math.PI)),
  };

  // ── 4. Clip-Free Soft Glowing Portal Bloom & Hollow Warp Aperture ──
  // Zero Canvas2D ctx.clip()! Central luminous core seals the pinhole during t=0.31 route swap,
  // then parts crisply (t=0.315..0.375 for spatial rooms) so the tiny glowing 3D cards shine
  // unobstructed like bright light at the far end of the dark vortex tunnel!
  const portalBloomP = smootherstep(clamp01((t - 0.14) / 0.145));
  const bloomScale = lerp(0.18, 1.05, portalBloomP);
  const portalRect: RectBox = {
    left: cardCenter.x - targetCard.width * 0.5 * (1 + portalBloomP * 4.5),
    top: cardCenter.y - targetCard.height * 0.5 * (1 + portalBloomP * 4.5),
    width: targetCard.width * (1 + portalBloomP * 4.5),
    height: targetCard.height * (1 + portalBloomP * 4.5),
  };
  const portalCornerRadius = 16 + portalBloomP * 60;
  const portalClipActive = false;
  const portalRimAlpha =
    smootherstep(clamp01((t - 0.125) / 0.09)) *
    (destIsSpatialRoom
      ? 1 - smootherstep(clamp01((t - 0.315) / 0.062))
      : 1 - smootherstep(clamp01((t - 0.33) / 0.105)));

  // ── 5. Hollow Pre-Baked GPU Warp Tunnel vs Soft Rim Atmosphere (Zero-Flash Guarantee!) ──
  // Dark tunnel walls stay 100% crisp around the tiny approaching cards, sweep wide past all
  // 4 corners in exact optical lockstep, and fade cleanly to 0 before settle at t=0.845!
  const vortexAlpha =
    t < 0.14
      ? 0
      : t < 0.24
        ? smootherstep((t - 0.14) / 0.10)
        : t < (destIsSpatialRoom ? 0.71 : 0.68)
          ? 1
          : t < (destIsSpatialRoom ? 0.81 : 0.77)
            ? 1 - smootherstep((t - (destIsSpatialRoom ? 0.71 : 0.68)) / (destIsSpatialRoom ? 0.10 : 0.09))
            : 0;

  // Delicate hollow-center sunlit rim atmosphere softens the final tunnel exit (0.62 -> 0.81)
  // without ever blocking the approaching destination cards, clearing strictly before t=0.845!
  const mistRise = smoothstep(0.61, 0.70, t);
  const mistFade = 1 - smoothstep(0.72, 0.81, t);
  const sunlitMistAlpha = mistRise * mistFade * (destIsSpatialRoom ? 0.45 : 1);

  const exitHoleProgress =
    t < 0.325 ? 0 : smootherstep(clamp01((t - 0.325) / 0.45));

  const speedStreakAlpha =
    smoothstep(0.28, 0.39, t) * (1 - smoothstep(0.68, 0.78, t));

  const slipstreamAlpha =
    smoothstep(0.36, 0.45, t) * (1 - smoothstep(0.65, 0.74, t));

  // Forward warp velocity & continuous multi-sleeve exponential tunnel rush!
  const speedBoost =
    smoothstep(0.24, 0.44, t) * (1 - smoothstep(0.64, 0.78, t));
  const vortexSpin = t * 3.8 + Math.sin(t * Math.PI * 1.4) * 0.26;
  const vortexTravel = t * 6.4 + speedBoost * 2.6;

  // 1:1 optical lockstep: dark tunnel starts with a tight bright circular mouth (~22% screen width)
  // framing the tiny glowing 3D card cluster, and expands exponentially in sync as the cards enlarge!
  const spatialApertureBase = destIsSpatialRoom
    ? 0.86 * Math.pow(10.6, spatialWarpProgress)
    : Math.max(1.0, (destApproachScale / 0.14) * 0.98);
  const apertureMultiplier = t < 0.325 ? (destIsSpatialRoom ? 0.86 : 1.0) : spatialApertureBase;
  const wallScale = bloomScale * apertureMultiplier;

  // Three staggered hollow circular tunnel sleeves continuously rocketing exponentially past us!
  const sleeveFadeOut = 1 - smootherstep(clamp01((t - (destIsSpatialRoom ? 0.70 : 0.67)) / 0.095));
  const makeSleeve = (idx: number): GpuWarpSleeveState => {
    const u = (vortexTravel * 0.36 + idx / 3) % 1;
    // Exponential perspective scale: spawns tightly around the distant bright cards (u=0)
    // and accelerates dramatically past the outer viewport edges (u=1) like true 3D warp flight!
    const baseSpawn = Math.max(0.24, Math.min(1.85, apertureMultiplier * 0.25));
    const scale = bloomScale * baseSpawn * Math.pow(9.8, Math.pow(u, 1.15));
    const envIn = smootherstep(clamp01(u / 0.22));
    const envOut = 1 - smootherstep(clamp01((u - 0.74) / 0.26));
    return {
      rotateRad:
        vortexSpin * (0.44 + idx * 0.13) +
        vortexBankRad * (1.02 + idx * 0.05) +
        idx * 2.0944,
      scale,
      alpha: envIn * envOut * (0.46 + speedStreakAlpha * 0.54) * sleeveFadeOut,
    };
  };

  const vortexLayers: GpuVortexLayerState = {
    bloomScale,
    bloomHaloAlpha: portalRimAlpha,
    wallRotateRad: vortexSpin * 0.52 + vortexBankRad,
    wallScale,
    sleeves: [makeSleeve(0), makeSleeve(1), makeSleeve(2)],
  };

  // ── 6. Third-Person App-Icon Bird & Anatomy-True Outward Shoulder Wings ──
  const act1EndPos: Point2D = {
    x: lerp(cardCenter.x, vw * 0.5, 0.14),
    y: cardCenter.y - 10,
  };
  const act1EndScale = Math.min(minDim * 0.26, 122);
  const act1EndYaw = headingYaw * 0.32;
  const act1EndPitch = -0.76;
  const act1EndRoll = 0.16 * bankSign;

  // POV-release launch point ahead of our eyes at t=0.80 (well after shoulder wings clear!)
  const releaseStartPos: Point2D = {
    x: vw * 0.44,
    y: vh * 0.63,
  };
  const releaseStartScale = Math.min(minDim * 0.33, 148);

  let birdPos: Point2D;
  let birdScale: number;
  let birdOpacity = 1;
  let yaw = 0;
  let pitch = -0.35;
  let roll = 0;
  let shadowAlpha = 0;
  let shadowOffsetY = 14;
  let shadowSpread = 1;
  let tailSpread = 0;
  let wingFold = 0;
  let legExtension = 0;
  let headYaw = 0;
  let headPitch = 0;
  let headRoll = 0;

  if (t < ACT1_END) {
    // PHASE 1: Standing perched profile -> push-off crouch -> seamless wing-unfold -> banked dive
    const p = t / ACT1_END;
    const crouchEnv = Math.sin(clamp01(p / 0.12) * Math.PI) * (1 - smoothstep(0.09, 0.17, p));
    const springHopEnv = Math.sin(clamp01((p - 0.08) / 0.24) * Math.PI) * smoothstep(0.06, 0.13, p);
    const launchProgress = clamp01((p - 0.06) / 0.94);
    const pathT = smootherstep(launchProgress);

    const c1: Point2D = {
      x: fromCenter.x - bankSign * Math.min(vw * 0.15, 68),
      y: fromCenter.y + Math.min(vh * 0.07, 48),
    };
    const c2: Point2D = {
      x: act1EndPos.x + bankSign * Math.min(vw * 0.08, 40),
      y: lerp(fromCenter.y, act1EndPos.y, 0.7) - 24,
    };
    const basePos = cubicBezier2D(fromCenter, c1, c2, act1EndPos, pathT);
    birdPos = {
      x: basePos.x,
      y: basePos.y + crouchEnv * 3.6 - springHopEnv * 11,
    };

    const popArc = Math.sin(p * Math.PI);
    const startScale = fromAnchor.perchScale;
    const peakBoost = Math.min(minDim * 0.16, 72) * 0.24;
    const crouchScaleFactor = 1 - crouchEnv * 0.05;
    birdScale =
      (lerp(startScale, act1EndScale, easeInOutSine(launchProgress)) +
        popArc * peakBoost) *
      crouchScaleFactor;
    // Zero opacity pop on takeoff: Odie unfolds directly out of the perched silhouette at 100% opacity!
    birdOpacity = 1;

    // Continuous wing unfold & leg tuck as Odie springs off the tilted sage ring
    wingFold = 1 - smootherstep(clamp01((p - 0.02) / 0.24));
    legExtension = 1 - smoothstep(0.04, 0.18, p);

    yaw = lerp(fromAnchor.defaultYaw, act1EndYaw, smootherstep(clamp01((p - 0.04) / 0.65)));
    pitch = lerp(-0.07, act1EndPitch, smootherstep(p)) + crouchEnv * 0.16 - springHopEnv * 0.18;
    roll =
      lerp(0, act1EndRoll, smootherstep(p)) +
      Math.sin(p * Math.PI) * 0.38 * bankSign;
    tailSpread = 0.08 + springHopEnv * 0.28;
    headYaw = (1 - smoothstep(0.0, 0.25, p)) * 0.12 * bankSign;
    headPitch = crouchEnv * 0.18;

    const altitude = Math.sin(Math.min(1, p * 1.04) * Math.PI * 0.92);
    shadowAlpha = 0.21 * altitude;
    shadowOffsetY = lerp(5, 28, popArc);
    shadowSpread = lerp(1.0, 1.18, popArc);
  } else if (t < ACT2_END) {
    // PHASE 2: Camera surges cleanly INTO the back of the bird, morphing into bird's eyes
    const p = (t - ACT1_END) / (ACT2_END - ACT1_END);
    const e = smootherstep(p);
    const surge = Math.pow(e, 1.3);

    birdPos = {
      x: lerp(act1EndPos.x, vw * 0.5, e),
      y: lerp(act1EndPos.y, vh * 0.56, e),
    };
    birdScale = act1EndScale * Math.pow(2.9, surge);

    yaw = lerp(act1EndYaw, 0, e);
    pitch = lerp(act1EndPitch, -0.44, e);
    roll = lerp(act1EndRoll, vortexBankRad * 0.65, e);

    // Dissolves smoothly as it passes our eyes (t=0.22..0.295) strictly BEFORE route swap & wings!
    birdOpacity = 1 - smoothstep(0.22, 0.92, p);

    shadowAlpha = lerp(0.1, 0, smoothstep(0, 0.28, p));
    shadowOffsetY = lerp(22, 8, e);
    shadowSpread = 1.12;
  } else if (t < 0.80) {
    // PHASE 3 & PHASE 4 emergence: Pure First-Person Bird Eyes (we ARE the bird!)
    birdPos = { x: releaseStartPos.x, y: releaseStartPos.y };
    birdScale = releaseStartScale;
    birdOpacity = 0;
    yaw = -0.18;
    pitch = -0.5;
    roll = vortexBankRad * 0.5;
    shadowAlpha = 0;
    shadowOffsetY = 0;
    shadowSpread = 1;
  } else {
    // PHASE 5 (0.80 - 1.00): Realistic upward deceleration flare, leg extension & continuous wing-fold!
    const p = (t - 0.80) / 0.20;
    // Arrives at exact perch anchor by p=0.78 (t=0.956), then smoothly folds wings (p=0.72..0.95)
    const approachU = clamp01(p / 0.78);
    const flightP = easeOutQuint(approachU);

    // Upward swoop from below-left to bleed off speed against gravity
    const c1: Point2D = {
      x: lerp(releaseStartPos.x, destCenter.x, 0.42) + Math.min(vw * 0.1, 46),
      y: lerp(releaseStartPos.y, destCenter.y, 0.58) + Math.min(vh * 0.05, 32),
    };
    const c2: Point2D = {
      x: destCenter.x - Math.min(vw * 0.12, 54),
      y: destCenter.y + Math.min(vh * 0.13, 82),
    };
    const basePos = cubicBezier2D(releaseStartPos, c1, c2, destCenter, flightP);
    // Tiny cushioned knee-flex settle right after feet touch the sage ring
    const kneeFlex =
      Math.sin(clamp01((p - 0.74) / 0.16) * Math.PI) *
      smoothstep(0.72, 0.78, p) *
      (1 - smoothstep(0.86, 0.94, p));
    birdPos = {
      x: basePos.x,
      y: basePos.y + kneeFlex * 2.4,
    };

    const endScale = destAnchor.perchScale;
    birdScale =
      releaseStartScale *
      Math.pow(endScale / releaseStartScale, easeOutQuart(approachU));

    // Aerodynamic braking flare peaks during approach (p=0.30..0.72), then settles into standing posture
    const flarePeak =
      smoothstep(0.24, 0.52, p) * (1 - smoothstep(0.68, 0.86, p));
    const settleP = smootherstep(clamp01((p - 0.56) / 0.34));

    yaw = lerp(-0.18, destAnchor.defaultYaw, settleP);
    // Upright braking flare (-pitch raises chest/head & drops fanned tail as airbrake), settling to -0.07 rad
    pitch = lerp(-0.24, -0.07, settleP) - flarePeak * 0.52;
    roll = lerp(0.24, 0, smootherstep(clamp01((p - 0.35) / 0.45)));

    // Forked swallowtail fans wide as an aerodynamic airbrake, then narrows on perch
    tailSpread = flarePeak * 0.86 + (1 - settleP) * 0.12 + settleP * 0.08;

    // Legs extend right before touchdown; wings fold smoothly along back onto the sage ring!
    legExtension = smootherstep(clamp01((p - 0.54) / 0.24));
    wingFold = smootherstep(clamp01((p - 0.68) / 0.25));

    // Tiny curious head perk as he settles on the destination perch
    const settleLook = smootherstep(clamp01((p - 0.84) / 0.14));
    headYaw = settleLook * 0.14;
    headPitch = -settleLook * 0.05;
    headRoll = settleLook * 0.08;

    // Fade in smoothly when releasing ahead of our POV eyes, hold 100% solid through wing-fold,
    // and hand off cleanly at LAND_HANDOFF_T with zero double-image ghost!
    const fadeIn = smoothstep(0.0, 0.14, p);
    birdOpacity = t >= LAND_HANDOFF_T ? 0 : fadeIn;

    const landShadowWindow =
      smoothstep(0.12, 0.32, p) * (1 - smoothstep(0.74, 0.90, p));
    shadowAlpha = 0.2 * landShadowWindow;
    shadowOffsetY = lerp(24, 3, flightP);
    shadowSpread = lerp(1.18, 0.98, flightP);
  }

  // Anatomy-true swept-back lower peripheral shoulder wings (Spruce Teal L / Midnight Navy R):
  const fpFadeIn = smootherstep(clamp01((t - 0.34) / 0.115));
  const fpFadeOut = 1 - smootherstep(clamp01((t - 0.675) / 0.095));
  const fpEntryTuck = 1 - smootherstep(clamp01((t - 0.34) / 0.135));
  const fpExitTuck = smootherstep(clamp01((t - 0.67) / 0.10));
  const fpWings: PeripheralWingsState = {
    alpha: fpFadeIn * fpFadeOut,
    flap: (Math.sin(wingPhase) * 0.52 + Math.sin(wingPhase * 0.5) * 0.14) * fpFadeIn,
    bankRad: vortexBankRad,
    pullForward: clamp01(fpEntryTuck + fpExitTuck),
  };

  const shouldCommitRoute = t >= ROUTE_SWAP_T;
  const sourcePerchEmpty = !shouldCommitRoute;
  const destPerchEmpty = t < LAND_HANDOFF_T;
  const destRevealProgress = smoothstep(0.65, 0.845, t);

  return {
    t,
    phase,
    stage,
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
      wingFold,
      legExtension,
      headYaw,
      headPitch,
      headRoll,
      blink: 0,
      breathe: 0,
    },
    fpWings,
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha,
    sunlitMistAlpha,
    vortexLayers,
    portalRect,
    portalCornerRadius,
    portalClipActive,
    portalRimAlpha,
    exitHoleProgress,
    vortexBankRad,
    speedStreakAlpha,
    slipstreamAlpha,
    portalOrigin: cardCenter,
    vanishingPoint,
    vortexSpin,
    vortexTravel,
    shouldCommitRoute,
    sourcePerchEmpty,
    destPerchEmpty,
    destRevealProgress,
    spatialWarpProgress,
    cardMorph,
  };
}

/**
 * Computes a quick, graceful direct swoop (~1.22s, ZERO vortex/tunnel) for returning Home,
 * navigating Back, or swooping smoothly into/out of a Lesson:
 *   • Seamless wing-unfold & push-off right off Odie's current sage-ring spot
 *   • Smooth velocity-tangent banked S-arc across cleanly crossfading screens
 *   • Steep upward deceleration flare, leg extension, and continuous wing-fold onto upper ring
 */
export function sampleSwoopFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  fromPerch: RectBox,
  toPerch: RectBox | null,
  fallbackDestSide: 'center' | 'right' = 'center',
  fromSpot: PerchRingSpot = 'upper',
  fromOrigin?: PerchOriginSnapshot
): FlightFrameState {
  const t = clamp01(rawT);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromAnchor = perchAnchorPoint(fromPerch, fromSpot, fromOrigin);
  const fromCenter = fromAnchor.bodyCenter;
  const fallbackToPerch: RectBox =
    fallbackDestSide === 'center'
      ? { left: vw * 0.5 - 64, top: 10, width: 38, height: 38 }
      : { left: vw - 52, top: 10, width: 38, height: 38 };
  const destRect = toPerch ?? fallbackToPerch;
  const destAnchor = perchAnchorPoint(destRect, 'upper');
  const destCenter = destAnchor.bodyCenter;

  const dx = destCenter.x - fromCenter.x;
  const travelSign = dx >= 0 ? 1 : -1;

  const phase: FlightPhase =
    t < 0.24 ? 'departing' : t < 0.62 ? 'emerging' : 'arriving';

  // ── 1. Underlying screen crossfade (subtle breath, zero tunnel) ──
  let stage: StageCameraState;
  if (t < 0.345) {
    const fadeOut = smootherstep(clamp01((t - 0.16) / 0.18));
    stage = {
      mode: 'depart',
      originX: vw * 0.5,
      originY: vh * 0.48,
      scale: lerp(1, 0.985, fadeOut),
      rotateDeg: 0,
      translateX: 0,
      translateY: lerp(0, 6, fadeOut),
      opacity: 1 - fadeOut,
    };
  } else if (t < 0.39) {
    stage = {
      mode: 'hidden',
      originX: vw * 0.5,
      originY: vh * 0.48,
      scale: 0.985,
      rotateDeg: 0,
      translateX: 0,
      translateY: 6,
      opacity: 0,
    };
  } else if (t < 0.66) {
    const fadeIn = smootherstep(clamp01((t - 0.39) / 0.26));
    stage = {
      mode: 'emerge',
      originX: vw * 0.5,
      originY: vh * 0.48,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: fadeIn,
    };
  } else {
    stage = {
      mode: 'settled',
      originX: vw * 0.5,
      originY: vh * 0.48,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1,
    };
  }

  // ── 2. Push-off crouch -> sweeping tangent S-arc -> steep upward braking & wing fold ──
  const crouchEnv =
    Math.sin(clamp01(t / 0.08) * Math.PI) * (1 - smoothstep(0.06, 0.12, t));
  const springHopEnv =
    Math.sin(clamp01((t - 0.05) / 0.18) * Math.PI) * smoothstep(0.04, 0.10, t);

  // Air travel finishes cleanly at t=0.82 so Odie smoothly folds wings onto the sage ring (0.78..0.95)
  const airU = clamp01((t - 0.05) / 0.78);
  const accelBlend = smoothstep(0.0, 0.40, airU);
  const pathT = lerp(smootherstep(airU), easeOutQuint(airU), 0.68 * accelBlend);

  const dipDepth = Math.min(vh * 0.26, 175);
  const lateralSwing =
    Math.abs(dx) < 40
      ? Math.min(vw * 0.18, 120)
      : Math.min(vw * 0.12, 72) * -travelSign;
  const c1: Point2D = {
    x: lerp(fromCenter.x, destCenter.x, 0.28) + lateralSwing,
    y: fromCenter.y + dipDepth * 0.85,
  };
  const c2: Point2D = {
    x: lerp(fromCenter.x, destCenter.x, 0.84) - lateralSwing * 0.45,
    y: destCenter.y + Math.min(vh * 0.15, 92),
  };
  const basePos = cubicBezier2D(fromCenter, c1, c2, destCenter, pathT);
  const nextPos = cubicBezier2D(fromCenter, c1, c2, destCenter, clamp01(pathT + 0.015));
  const tangentDx = nextPos.x - basePos.x;

  const kneeFlex =
    Math.sin(clamp01((t - 0.81) / 0.12) * Math.PI) *
    smoothstep(0.80, 0.84, t) *
    (1 - smoothstep(0.90, 0.96, t));
  const birdPos: Point2D = {
    x: basePos.x,
    y: basePos.y + crouchEnv * 3.2 - springHopEnv * 10 + kneeFlex * 2.2,
  };

  const startScale = fromAnchor.perchScale;
  const endScale = destAnchor.perchScale;
  const midSwell = Math.sin(airU * Math.PI) * Math.min(minDim * 0.145, 76);
  const birdScale =
    (lerp(startScale, endScale, easeOutQuart(airU)) + midSwell) *
    (1 - crouchEnv * 0.05);

  // ── 3. Unhurried flap-glide-flare kinematics & continuous wing fold ──
  const flarePeak =
    smoothstep(0.54, 0.72, t) * (1 - smoothstep(0.80, 0.92, t));
  const wingPhase = t * Math.PI * 5.8; // Broad sculptural beats, not frantic buzz
  const launchAmp = 0.64 * smoothstep(0.03, 0.10, t) * (1 - smoothstep(0.32, 0.52, t));
  const glideAmp = 0.16 * smoothstep(0.28, 0.44, t) * (1 - smoothstep(0.60, 0.78, t));
  const brakeBeat = Math.sin((t - 0.58) * Math.PI * 8.5) * 0.44 * flarePeak;
  const totalAmp = launchAmp + glideAmp + flarePeak * 0.22;

  const flapAngle =
    Math.sin(wingPhase) * totalAmp + crouchEnv * 0.3 + brakeBeat + 0.08 * (1 - smoothstep(0.78, 0.92, t));
  const midAngle = Math.sin(wingPhase - 0.48) * totalAmp * 0.46 + brakeBeat * 0.5;
  const tipAngle = Math.sin(wingPhase - 0.96) * totalAmp * 0.38 + brakeBeat * 0.38;

  // Continuous wing unfold on takeoff (0..0.11) and smooth wing fold on perch touchdown (0.76..0.94)
  const takeoffFold = 1 - smootherstep(clamp01((t - 0.01) / 0.11));
  const landFold = smootherstep(clamp01((t - 0.76) / 0.18));
  const wingFold = clamp01(Math.max(takeoffFold, landFold));

  // Coral perch legs tuck on takeoff & extend right before touchdown
  const takeoffLeg = 1 - smoothstep(0.02, 0.11, t);
  const landLeg = smootherstep(clamp01((t - 0.66) / 0.16));
  const legExtension = clamp01(Math.max(takeoffLeg, landLeg));

  // Tangent-aligned yaw turning smoothly into standing destination profile
  const airYaw = tangentDx >= 0 ? 1.25 : -1.25;
  const launchBlend = smootherstep(clamp01((t - 0.04) / 0.16));
  const settleBlend = smootherstep(clamp01((t - 0.66) / 0.24));
  const yaw = lerp(lerp(fromAnchor.defaultYaw, airYaw, launchBlend), destAnchor.defaultYaw, settleBlend);
  const pitch =
    -0.07 +
    crouchEnv * 0.16 -
    springHopEnv * 0.16 -
    flarePeak * 0.52;
  const roll =
    Math.sin(airU * Math.PI) * 0.48 * -travelSign * (1 - smoothstep(0.64, 0.86, t));
  const tailSpread = 0.08 + flarePeak * 0.84 + springHopEnv * 0.24;

  // Zero fade seam: 100% opaque right off perch until exact wing-folded handover!
  const birdOpacity = t >= SWOOP_LAND_HANDOFF_T ? 0 : 1;

  const shadowWindow =
    smoothstep(0.06, 0.20, t) * (1 - smoothstep(0.76, 0.90, t));
  const shadowAlpha = 0.21 * shadowWindow;
  const shadowOffsetY = lerp(5, 26, Math.sin(airU * Math.PI));
  const shadowSpread = lerp(1.0, 1.2, Math.sin(airU * Math.PI));

  const slipstreamAlpha =
    smoothstep(0.16, 0.32, t) * (1 - smoothstep(0.58, 0.74, t)) * 0.34;

  const zeroSleeve: GpuWarpSleeveState = { rotateRad: 0, scale: 1, alpha: 0 };
  const emptyVortexLayers: GpuVortexLayerState = {
    bloomScale: 0,
    bloomHaloAlpha: 0,
    wallRotateRad: 0,
    wallScale: 1,
    sleeves: [zeroSleeve, zeroSleeve, zeroSleeve],
  };

  const shouldCommitRoute = t >= SWOOP_ROUTE_SWAP_T;
  const sourcePerchEmpty = !shouldCommitRoute;
  const destPerchEmpty = t < SWOOP_LAND_HANDOFF_T;

  return {
    t,
    phase,
    stage,
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
      wingFold,
      legExtension,
      headYaw: settleBlend * 0.12,
      headPitch: -settleBlend * 0.04,
      headRoll: settleBlend * 0.06,
      blink: 0,
      breathe: 0,
    },
    fpWings: {
      alpha: 0,
      flap: 0,
      bankRad: 0,
      pullForward: 0,
    },
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha: 0,
    sunlitMistAlpha: 0,
    vortexLayers: emptyVortexLayers,
    portalRect: fromPerch,
    portalCornerRadius: 16,
    portalClipActive: false,
    portalRimAlpha: 0,
    exitHoleProgress: 0,
    vortexBankRad: 0,
    speedStreakAlpha: 0,
    slipstreamAlpha,
    portalOrigin: fromCenter,
    vanishingPoint: { x: vw * 0.5, y: vh * 0.45 },
    vortexSpin: 0,
    vortexTravel: 0,
    shouldCommitRoute,
    sourcePerchEmpty,
    destPerchEmpty,
    destRevealProgress: smoothstep(0.39, 0.66, t),
  };
}

/**
 * Computes Odie's unhurried ~2.65s aerodynamic **Lesson Dive-In** with silky optical
 * blur & warm-parchment cross-fade from a 3D Lessons room into a standard 2D Lesson:
 *   • Act 1 (0.00 - 0.54, ~1.43s): Odie launches off the top-right perch, arcs gracefully, tucks
 *     wings into a sleek arrow-plunge straight into the tapped Lesson card's center while
 *     the 3D room gently glides forward, blurs softly (0 -> 7.5px), and melts into warm mist.
 *   • Swap (0.54): 2D LessonPlayer mounts silently underneath the warm parchment veil.
 *   • Act 2 (0.54 - 1.00, ~1.22s): 2D Lesson unblurs into crisp focus (5.5 -> 0px) while Odie
 *     glides gracefully up out of the dive, flares upright to brake, and settles gently onto the perch.
 */
export function sampleLessonDiveFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  fromPerch: RectBox,
  targetCard: RectBox,
  toPerch: RectBox | null,
  fromSpot: PerchRingSpot = 'upper',
  fromOrigin?: PerchOriginSnapshot
): FlightFrameState {
  const t = clamp01(rawT);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromAnchor = perchAnchorPoint(fromPerch, fromSpot, fromOrigin);
  const fromCenter = fromAnchor.bodyCenter;
  const cardCenter = rectCenter(targetCard);
  const fallbackToPerch: RectBox = {
    left: vw - 56,
    top: 12,
    width: 40,
    height: 40,
  };
  const destRect = toPerch ?? fallbackToPerch;
  const destAnchor = perchAnchorPoint(destRect, 'upper');
  const destCenter = destAnchor.bodyCenter;

  const dxCard = cardCenter.x - fromCenter.x;
  const bankSign = dxCard >= 0 ? 1 : -1;

  const phase: FlightPhase =
    t < 0.34 ? 'departing' : t < LESSON_DIVE_SWAP_T ? 'portal' : t < 0.80 ? 'emerging' : 'arriving';

  // ── 1. Smooth optical blur & cross-fade on the live DOM stage ──
  let stage: StageCameraState;
  if (t < LESSON_DIVE_SWAP_T) {
    const glideP = smootherstep(clamp01((t - 0.10) / (LESSON_DIVE_SWAP_T - 0.10)));
    const blurP = smootherstep(clamp01((t - 0.25) / (LESSON_DIVE_SWAP_T - 0.25)));
    const fadeOut = smootherstep(clamp01((t - 0.34) / (LESSON_DIVE_SWAP_T - 0.34)));
    stage = {
      mode: 'depart',
      originX: cardCenter.x,
      originY: cardCenter.y,
      scale: lerp(1, 1.15, glideP),
      rotateDeg: -bankSign * 1.4 * glideP,
      translateX: 0,
      translateY: 0,
      opacity: 1 - fadeOut,
      blurPx: blurP * 7.5,
    };
  } else {
    const q = (t - LESSON_DIVE_SWAP_T) / (1 - LESSON_DIVE_SWAP_T);
    const fadeIn = smootherstep(clamp01(q / 0.54));
    const unblurP = smootherstep(clamp01(q / 0.66));
    const settleP = smootherstep(clamp01(q / 0.70));
    const blurPx = (1 - unblurP) * 5.5;
    stage =
      q >= 0.72
        ? {
            mode: 'settled',
            originX: vw * 0.5,
            originY: vh * 0.48,
            scale: 1,
            rotateDeg: 0,
            translateX: 0,
            translateY: 0,
            opacity: 1,
            blurPx: 0,
          }
        : {
            mode: 'emerge',
            originX: vw * 0.5,
            originY: vh * 0.48,
            scale: lerp(0.974, 1, settleP),
            rotateDeg: 0,
            translateX: 0,
            translateY: 0,
            opacity: fadeIn,
            blurPx,
          };
  }

  // Warm-parchment optical mist bridging dark 3D Lessons room -> bright 2D LessonPlayer
  const mistRise = smootherstep(clamp01((t - 0.30) / (LESSON_DIVE_SWAP_T - 0.30)));
  const mistFall =
    1 - smootherstep(clamp01((t - LESSON_DIVE_SWAP_T) / ((1 - LESSON_DIVE_SWAP_T) * 0.58)));
  const sunlitMistAlpha = (t < LESSON_DIVE_SWAP_T ? mistRise : mistFall) * 0.94;

  // Radiant ripple ring hugging the tapped Lesson card right as Odie plunges through it
  const rippleIn = smootherstep(clamp01((t - 0.06) / 0.14));
  const rippleOut = 1 - smootherstep(clamp01((t - 0.36) / 0.19));
  const rippleExpand = smootherstep(clamp01((t - 0.18) / 0.36));
  const cardMorph = {
    alpha: rippleIn * rippleOut * 0.92,
    cx: cardCenter.x,
    cy: cardCenter.y,
    width: targetCard.width * (1 + rippleExpand * 0.16),
    height: targetCard.height * (1 + rippleExpand * 0.16),
    radiusPx: 18 + rippleExpand * 14,
    rotateDeg: 0,
    glow: rippleIn * rippleOut,
  };

  // ── 2. Odie's unhurried aerodynamic plunge into the card -> graceful climb & flare back to perch ──
  const wingPhase = t * Math.PI * 7.8; // Broad, unhurried seabird wingbeats (~1.47 Hz across 2.65s)
  let birdPos: Point2D;
  let birdScale: number;
  let birdOpacity: number;
  let yaw: number;
  let pitch: number;
  let roll: number;
  let flapAngle: number;
  let midAngle: number;
  let tipAngle: number;
  let tailSpread: number;
  let wingFold: number;
  let legExtension: number;
  let headYaw = 0;
  let headPitch = 0;
  let headRoll = 0;
  let shadowAlpha: number;
  let shadowOffsetY: number;
  let shadowSpread: number;
  let slipstreamAlpha: number;

  if (t < LESSON_DIVE_SWAP_T) {
    const p = t / LESSON_DIVE_SWAP_T;
    const crouchEnv =
      Math.sin(clamp01(p / 0.14) * Math.PI) * (1 - smoothstep(0.11, 0.19, p));
    const launchU = clamp01((p - 0.05) / 0.91);
    const pathT = smootherstep(Math.pow(launchU, 0.92));

    // Sweeping launch off perch curving gracefully down into the exact tapped card center
    const c1: Point2D = {
      x: fromCenter.x - bankSign * Math.min(vw * 0.22, 86),
      y: fromCenter.y + Math.min(vh * 0.06, 38),
    };
    const c2: Point2D = {
      x: lerp(fromCenter.x, cardCenter.x, 0.72) - bankSign * 14,
      y: Math.min(fromCenter.y, cardCenter.y) + Math.abs(cardCenter.y - fromCenter.y) * 0.32,
    };
    const basePos = cubicBezier2D(fromCenter, c1, c2, cardCenter, pathT);
    const nextPos = cubicBezier2D(fromCenter, c1, c2, cardCenter, clamp01(pathT + 0.02));
    const tanDx = nextPos.x - basePos.x;

    birdPos = {
      x: basePos.x,
      y: basePos.y + crouchEnv * 3.0,
    };

    // Swells gently mid-sweep for 3D presence, then shrinks into the card depth at impact
    const startScale = fromAnchor.perchScale;
    const midBoost = Math.sin(clamp01(launchU * 1.15) * Math.PI) * Math.min(minDim * 0.14, 58);
    const plungeShrink = smootherstep(clamp01((p - 0.52) / 0.44));
    birdScale = Math.max(
      20,
      lerp(startScale + midBoost, 22, plungeShrink) * (1 - crouchEnv * 0.05)
    );

    // Unfold on launch -> sleek aerodynamic half-tuck into the arrow plunge!
    const unfoldFold = 1 - smootherstep(clamp01((p - 0.01) / 0.18));
    const plungeTuck = smootherstep(clamp01((p - 0.46) / 0.44)) * 0.56;
    wingFold = clamp01(Math.max(unfoldFold, plungeTuck));
    legExtension = 1 - smoothstep(0.03, 0.16, p);

    const launchAmp = 0.58 * smoothstep(0.04, 0.14, p) * (1 - smoothstep(0.46, 0.76, p));
    flapAngle = Math.sin(wingPhase) * launchAmp + crouchEnv * 0.28 + 0.06 * (1 - plungeTuck);
    midAngle = Math.sin(wingPhase - 0.48) * launchAmp * 0.45;
    tipAngle = Math.sin(wingPhase - 0.96) * launchAmp * 0.36;

    const diveYaw = clamp01(Math.abs(tanDx) / 30) * (tanDx >= 0 ? 0.52 : -0.52);
    yaw = lerp(fromAnchor.defaultYaw, diveYaw, smootherstep(clamp01((p - 0.04) / 0.48)));
    // Nose pitches forward/downward into the card plane (-0.86 rad dorsal plunge)
    pitch = lerp(-0.07, -0.86, smootherstep(clamp01((p - 0.10) / 0.76))) + crouchEnv * 0.16;
    roll = Math.sin(p * Math.PI) * 0.44 * bankSign * (1 - plungeTuck * 0.55);
    tailSpread = 0.10 + (1 - plungeTuck) * 0.18;

    // Disappears cleanly right as Odie plunges into the heart of the card
    birdOpacity = 1 - smoothstep(0.80, 0.96, p);
    shadowAlpha = 0.20 * Math.sin(clamp01(p * 1.05) * Math.PI) * (1 - plungeShrink);
    shadowOffsetY = lerp(5, 22, Math.sin(p * Math.PI));
    shadowSpread = lerp(1.0, 1.16, Math.sin(p * Math.PI));
    slipstreamAlpha = smoothstep(0.18, 0.36, p) * (1 - smoothstep(0.76, 0.94, p)) * 0.48;
  } else {
    const q = (t - LESSON_DIVE_SWAP_T) / (1 - LESSON_DIVE_SWAP_T);
    const approachU = clamp01(q / 0.80);
    const flightP = easeOutQuint(approachU);

    // Pulls smoothly upward out of the card center in an unhurried arc back to the 2D Lesson perch
    const emergeStart: Point2D = {
      x: lerp(cardCenter.x, vw * 0.52, 0.44),
      y: Math.max(vh * 0.28, Math.min(vh * 0.62, cardCenter.y - 12)),
    };
    const c1: Point2D = {
      x: lerp(emergeStart.x, destCenter.x, 0.36) - 32,
      y: lerp(emergeStart.y, destCenter.y, 0.50) + 36,
    };
    const c2: Point2D = {
      x: destCenter.x - Math.min(vw * 0.13, 56),
      y: destCenter.y + Math.min(vh * 0.14, 72),
    };
    const basePos = cubicBezier2D(emergeStart, c1, c2, destCenter, flightP);
    const kneeFlex =
      Math.sin(clamp01((q - 0.78) / 0.14) * Math.PI) *
      smoothstep(0.76, 0.82, q) *
      (1 - smoothstep(0.89, 0.96, q));
    birdPos = {
      x: basePos.x,
      y: basePos.y + kneeFlex * 2.2,
    };

    const startScale = Math.min(minDim * 0.21, 78);
    birdScale = lerp(startScale, destAnchor.perchScale, easeOutQuart(approachU));

    const flarePeak = smoothstep(0.26, 0.54, q) * (1 - smoothstep(0.72, 0.89, q));
    const settleP = smootherstep(clamp01((q - 0.56) / 0.32));
    // Two unhurried, sculptural cupped braking beats instead of rapid flutter
    const brakeBeat = Math.sin((q - 0.24) * Math.PI * 5.6) * 0.40 * flarePeak;

    flapAngle = brakeBeat + 0.08 * (1 - settleP);
    midAngle = brakeBeat * 0.48;
    tipAngle = brakeBeat * 0.38;

    yaw = lerp(0.45, destAnchor.defaultYaw, settleP);
    pitch = lerp(-0.24, -0.07, settleP) - flarePeak * 0.52;
    roll = lerp(-0.22, 0, smootherstep(clamp01((q - 0.28) / 0.46)));
    tailSpread = 0.08 + flarePeak * 0.82;
    legExtension = smootherstep(clamp01((q - 0.52) / 0.26));
    wingFold = smootherstep(clamp01((q - 0.68) / 0.26));

    const settleLook = smootherstep(clamp01((q - 0.84) / 0.14));
    headYaw = settleLook * 0.12;
    headPitch = -settleLook * 0.04;
    headRoll = settleLook * 0.06;

    const fadeIn = smoothstep(0.04, 0.22, q);
    birdOpacity = t >= LESSON_DIVE_HANDOFF_T ? 0 : fadeIn;

    const shadowWindow = smoothstep(0.14, 0.36, q) * (1 - smoothstep(0.74, 0.92, q));
    shadowAlpha = 0.18 * shadowWindow;
    shadowOffsetY = lerp(20, 4, flightP);
    shadowSpread = lerp(1.14, 0.98, flightP);
    slipstreamAlpha = smoothstep(0.06, 0.20, q) * (1 - smoothstep(0.44, 0.64, q)) * 0.24;
  }

  const zeroSleeve: GpuWarpSleeveState = { rotateRad: 0, scale: 1, alpha: 0 };
  const emptyVortexLayers: GpuVortexLayerState = {
    bloomScale: 0,
    bloomHaloAlpha: 0,
    wallRotateRad: 0,
    wallScale: 1,
    sleeves: [zeroSleeve, zeroSleeve, zeroSleeve],
  };

  const shouldCommitRoute = t >= LESSON_DIVE_SWAP_T;
  const sourcePerchEmpty = !shouldCommitRoute;
  const destPerchEmpty = t < LESSON_DIVE_HANDOFF_T;

  return {
    t,
    phase,
    stage,
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
      wingFold,
      legExtension,
      headYaw,
      headPitch,
      headRoll,
      blink: 0,
      breathe: 0,
    },
    fpWings: {
      alpha: 0,
      flap: 0,
      bankRad: 0,
      pullForward: 0,
    },
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha: 0,
    sunlitMistAlpha,
    vortexLayers: emptyVortexLayers,
    portalRect: targetCard,
    portalCornerRadius: 18,
    portalClipActive: false,
    portalRimAlpha: 0,
    exitHoleProgress: 0,
    vortexBankRad: 0,
    speedStreakAlpha: 0,
    slipstreamAlpha,
    portalOrigin: cardCenter,
    vanishingPoint: cardCenter,
    vortexSpin: 0,
    vortexTravel: 0,
    shouldCommitRoute,
    sourcePerchEmpty,
    destPerchEmpty,
    destRevealProgress: smoothstep(LESSON_DIVE_SWAP_T, 0.88, t),
    cardMorph,
  };
}

/**
 * Computes Odie's ~1.02s right-to-left swoop off the top-right O-ring perch (from either the
 * 3D Room of Lessons or within a 2D Lesson) directly into a warm golden-turquoise Great Hall portal:
 *   • 0.00–0.06: Push-off crouch & wing unfold from Odie's exact perched anchor on the top-right ring
 *   • 0.06–0.78: Sweeping right-to-left banked Bezier arc into an expanding golden portal iris at `(36% vw, 44% vh)`
 *   • 0.64–0.78: Odie plunges smoothly into the blazing portal core (`birdOpacity: 1 -> 0` before `RETURN_HALL_SWAP_T = 0.80`)
 *   • 0.76–0.83: Warm cathedral golden-obsidian veil seals the silent route swap to The Great Hall (`#/`),
 *                then parts smoothly across `0.83–1.00` over the live Great Hall return sequence!
 */
export function sampleReturnHallFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  fromPerch: RectBox,
  fromSpot: PerchRingSpot = 'upper',
  fromOrigin?: PerchOriginSnapshot
): FlightFrameState {
  const t = clamp01(rawT);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromAnchor = perchAnchorPoint(fromPerch, fromSpot, fromOrigin);
  const fromCenter = fromAnchor.bodyCenter;

  // Golden portal opens left-of-center so Odie visibly arcs right-to-left across the screen
  const portalCenter: Point2D = {
    x: vw * 0.36,
    y: vh * 0.44,
  };

  const phase: FlightPhase =
    t < 0.24 ? 'departing' : t < RETURN_HALL_SWAP_T ? 'portal' : 'emerging';

  // Keep underlying stage transform strictly identity (1.0x, 0deg) so 3D SpatialRoomStage never warps
  let stage: StageCameraState;
  if (t < 0.78) {
    const fadeOut = smootherstep(clamp01((t - 0.54) / 0.23));
    stage = {
      mode: 'depart',
      originX: portalCenter.x,
      originY: portalCenter.y,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1 - fadeOut,
    };
  } else if (t < 0.82) {
    stage = {
      mode: 'hidden',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 0,
    };
  } else {
    stage = {
      mode: 'settled',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1,
    };
  }

  // Push-off crouch & sweeping right-to-left downward Bezier arc into the golden portal
  const crouchEnv =
    Math.sin(clamp01(t / 0.07) * Math.PI) * (1 - smoothstep(0.05, 0.11, t));
  const springHopEnv =
    Math.sin(clamp01((t - 0.04) / 0.16) * Math.PI) * smoothstep(0.03, 0.09, t);

  const airU = clamp01((t - 0.04) / 0.73);
  const pathT = smootherstep(airU);

  const c1: Point2D = {
    x: lerp(fromCenter.x, portalCenter.x, 0.34),
    y: fromCenter.y + Math.min(vh * 0.14, 108),
  };
  const c2: Point2D = {
    x: portalCenter.x + Math.min(vw * 0.16, 165),
    y: portalCenter.y - Math.min(vh * 0.09, 64),
  };
  const basePos = cubicBezier2D(fromCenter, c1, c2, portalCenter, pathT);
  const birdPos: Point2D = {
    x: basePos.x,
    y: basePos.y + crouchEnv * 3.0 - springHopEnv * 9.5,
  };

  const startScale = fromAnchor.perchScale;
  const midSwell = Math.sin(airU * Math.PI) * Math.min(minDim * 0.14, 78);
  const diveShrink = 1 - 0.56 * smootherstep(clamp01((t - 0.58) / 0.21));
  const birdScale =
    (lerp(startScale, Math.min(minDim * 0.115, 72), easeInOutSine(airU)) + midSwell) *
    (1 - crouchEnv * 0.05) *
    diveShrink;

  // 3 crisp sculptural wingbeats launching off the ring and banking into the portal
  const wingPhase = t * Math.PI * 6.4;
  const flapAmp =
    0.66 * smoothstep(0.02, 0.09, t) * (1 - smoothstep(0.60, 0.78, t)) + 0.14;
  const flapAngle = Math.sin(wingPhase) * flapAmp + crouchEnv * 0.26 + 0.06;
  const midAngle = Math.sin(wingPhase - 0.48) * flapAmp * 0.46;
  const tipAngle = Math.sin(wingPhase - 0.96) * flapAmp * 0.38;

  const wingFold = 1 - smootherstep(clamp01((t - 0.01) / 0.10));
  const legExtension = 1 - smoothstep(0.02, 0.10, t);

  // Smoothly turn left (-1.28 rad) and pitch forward into the golden portal mouth
  const launchBlend = smootherstep(clamp01((t - 0.03) / 0.16));
  const diveIntoPortal = smootherstep(clamp01((t - 0.50) / 0.28));
  const yaw = lerp(lerp(fromAnchor.defaultYaw, -1.28, launchBlend), -0.32, diveIntoPortal);
  const pitch =
    lerp(-0.08, -0.58, diveIntoPortal) + crouchEnv * 0.15 - springHopEnv * 0.14;
  const roll = Math.sin(airU * Math.PI) * 0.46 * (1 - diveIntoPortal * 0.55);
  const tailSpread = 0.08 + springHopEnv * 0.24 + Math.sin(airU * Math.PI) * 0.18;

  // Plunge cleanly into the golden portal strictly before RETURN_HALL_SWAP_T (0.80)
  const birdOpacity =
    t >= 0.78 ? 0 : 1 - smootherstep(clamp01((t - 0.63) / 0.15));

  const shadowWindow =
    smoothstep(0.05, 0.18, t) * (1 - smoothstep(0.54, 0.70, t));
  const shadowAlpha = 0.18 * shadowWindow;
  const shadowOffsetY = lerp(5, 24, Math.sin(airU * Math.PI));
  const shadowSpread = lerp(1.0, 1.18, Math.sin(airU * Math.PI));

  const slipstreamAlpha =
    smoothstep(0.14, 0.28, t) * (1 - smoothstep(0.58, 0.75, t)) * 0.46;

  // Luminous golden-turquoise circular portal iris opening ahead of Odie
  const portalIn = smootherstep(clamp01((t - 0.18) / 0.18));
  const portalOut = 1 - smootherstep(clamp01((t - 0.73) / 0.13));
  const portalExpand = smootherstep(clamp01((t - 0.18) / 0.62));
  const ringDia = lerp(56, Math.min(minDim * 0.46, 320), portalExpand);
  const cardMorph = {
    alpha: portalIn * portalOut * 0.94,
    cx: portalCenter.x,
    cy: portalCenter.y,
    width: ringDia,
    height: ringDia,
    radiusPx: ringDia * 0.5,
    rotateDeg: -portalExpand * 108,
    glow: portalIn * portalOut,
  };

  const bloomHaloIn = smootherstep(clamp01((t - 0.22) / 0.22));
  const bloomHaloOut = 1 - smootherstep(clamp01((t - 0.74) / 0.14));
  const bloomHaloAlpha = bloomHaloIn * bloomHaloOut * 0.92;
  const bloomScale = lerp(0.24, 1.18, portalExpand);

  // Warm golden-cream portal wash sealing the route commit at t = 0.78..0.85 (zero black flash!)
  // then parting softly over the Great Hall's matching golden-cream handoff veil
  const veilRise = smootherstep(clamp01((t - 0.46) / 0.28));
  const veilPart = 1 - smootherstep(clamp01((t - 0.85) / 0.15));
  const sunlitMistAlpha = veilRise * veilPart;

  const zeroSleeve: GpuWarpSleeveState = { rotateRad: 0, scale: 1, alpha: 0 };
  const vortexLayers: GpuVortexLayerState = {
    bloomScale,
    bloomHaloAlpha,
    wallRotateRad: 0,
    wallScale: 1,
    sleeves: [zeroSleeve, zeroSleeve, zeroSleeve],
  };

  const shouldCommitRoute = t >= RETURN_HALL_SWAP_T;

  return {
    t,
    phase,
    stage,
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
      wingFold,
      legExtension,
      headYaw: -0.08 * launchBlend,
      headPitch: -0.04 * launchBlend,
      headRoll: 0,
      blink: 0,
      breathe: 0,
    },
    fpWings: {
      alpha: 0,
      flap: 0,
      bankRad: 0,
      pullForward: 0,
    },
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha: 0,
    sunlitMistAlpha,
    vortexLayers,
    portalRect: {
      left: portalCenter.x - ringDia * 0.5,
      top: portalCenter.y - ringDia * 0.5,
      width: ringDia,
      height: ringDia,
    },
    portalCornerRadius: ringDia * 0.5,
    portalClipActive: false,
    portalRimAlpha: bloomHaloAlpha,
    exitHoleProgress: 0,
    vortexBankRad: 0,
    speedStreakAlpha: 0,
    slipstreamAlpha,
    portalOrigin: portalCenter,
    vanishingPoint: portalCenter,
    vortexSpin: 0,
    vortexTravel: 0,
    shouldCommitRoute,
    sourcePerchEmpty: true,
    destPerchEmpty: true,
    destRevealProgress: smoothstep(RETURN_HALL_SWAP_T, 1.0, t),
    cardMorph,
  };
}

/**
 * Computes Odie's serene 5.8-second Home Screen scouting flight loop modeled directly
 * on the reference Arctic tern video (odyssey_arctic_tern_v3.mp4):
 *   • 0.00–0.07: Unfurls smoothly right out of the Home badge over "Odyssey"
 *   • 0.07–0.36: Sweeps wide right over Computer Science & Electrical Engineering with 2–3 broad wingbeats
 *   • 0.36–0.65: Banks belly-inward into an effortless open-wing glide across Physics & Mathematics
 *   • 0.65–0.85: Climbs smoothly from below-left back toward the Home badge, decelerates & flares
 *   • 0.85–1.00: Steps onto the upper sage ring and smoothly folds wings into curious perched profile!
 */
export function sampleScoutFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  homePerch: RectBox,
  fromSpot: PerchRingSpot = 'upper',
  fromOrigin?: PerchOriginSnapshot
): FlightFrameState {
  const t = clamp01(rawT);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromAnchor = perchAnchorPoint(homePerch, fromSpot, fromOrigin);
  const destAnchor = perchAnchorPoint(homePerch, 'upper');
  const startPos = fromAnchor.bodyCenter;
  const endPos = destAnchor.bodyCenter;

  // Graceful wide loop across the Home cards (matches 00:01–00:05 of odyssey_arctic_tern_v3.mp4!)
  const roamSpanX = Math.min(vw * 0.42, 460);
  const centerX = Math.max(vw * 0.32, Math.min(vw * 0.68, vw * 0.5));
  const waypoints: Point2D[] = [
    startPos,
    { x: Math.min(vw - 52, centerX + roamSpanX * 0.54), y: Math.max(startPos.y + 38, vh * 0.15) },
    { x: Math.min(vw - 42, centerX + roamSpanX * 0.88), y: vh * 0.37 },
    { x: centerX - roamSpanX * 0.10, y: vh * 0.56 },
    { x: Math.max(46, centerX - roamSpanX * 0.72), y: vh * 0.28 },
    { x: endPos.x - Math.min(vw * 0.08, 46), y: endPos.y + Math.min(vh * 0.08, 56) },
    endPos,
  ];

  // Brief anticipation crouch (0..0.035), crisp launch into steady soaring cruise over all 4 card quadrants,
  // and silky aerodynamic braking right before touching down on the upper sage ring at t=0.89
  const crouchEnv =
    Math.sin(clamp01(t / 0.04) * Math.PI) * (1 - smoothstep(0.03, 0.055, t));
  const airU = clamp01((t - 0.02) / 0.87);

  // Exact integral of C1 speed profile: ramp 0->1 on [0..0.10], steady 1.0 on [0.10..0.74], brake 1->0 on [0.74..1.0]
  let splineU: number;
  if (airU < 0.10) {
    splineU = ((airU * airU) / 0.20) / 0.82;
  } else if (airU < 0.74) {
    splineU = (0.05 + (airU - 0.10)) / 0.82;
  } else {
    const d = (airU - 0.74) / 0.26;
    splineU = (0.69 + 0.26 * (d - 0.5 * d * d)) / 0.82;
  }
  splineU = clamp01(splineU);

  const { pos: splinePos, vel, accel } = evalCatmullRom2D(waypoints, splineU);

  // Subtle cushioned knee-flex settle right after feet grip the upper sage ring
  const kneeFlex =
    Math.sin(clamp01((t - 0.87) / 0.075) * Math.PI) *
    smoothstep(0.86, 0.89, t) *
    (1 - smoothstep(0.92, 0.96, t));

  const birdPos: Point2D = {
    x: splinePos.x,
    y: splinePos.y + crouchEnv * 2.6 + kneeFlex * 2.0,
  };

  // Naturalistic depth swell: matches video 00:02–00:04 (~125px wingspan on 390px phone!)
  const depthEnvelope = Math.sin(clamp01(airU) * Math.PI);
  const midCruiseBoost = Math.min(minDim * 0.056, 28);
  const birdScale =
    (lerp(fromAnchor.perchScale, destAnchor.perchScale, airU) +
      depthEnvelope * midCruiseBoost) *
    (1 - crouchEnv * 0.04);

  // ── Continuous Branch-Cut-Free Clockwise 3D Heading & Gentle Aerodynamic Bank ──
  const speed = Math.hypot(vel.x, vel.y) || 1;
  let theta = Math.atan2(vel.y, vel.x); // (-PI, PI]
  if (theta < -0.55) {
    theta += Math.PI * 2;
  } else if (airU > 0.62 && theta < Math.PI) {
    theta += Math.PI * 2;
  }
  const continuousYaw = Math.PI * 0.5 + theta;
  const targetEndYaw =
    destAnchor.defaultYaw + (continuousYaw > Math.PI * 1.5 ? Math.PI * 2 : 0);

  const takeoffBlend = smootherstep(clamp01((t - 0.025) / 0.11));
  const settleBlend = smootherstep(clamp01((t - 0.82) / 0.13));
  const flarePeak =
    smoothstep(0.75, 0.84, t) * (1 - smoothstep(0.87, 0.94, t));

  const startYawAligned =
    fromSpot === 'lower' ? fromAnchor.defaultYaw + Math.PI * 2 : fromAnchor.defaultYaw;
  const flightYaw = lerp(startYawAligned, continuousYaw, takeoffBlend);
  const yaw = lerp(flightYaw, targetEndYaw, settleBlend);

  // Calm nose pitch along vertical climb/descent, flaring upright (-pitch) before stepping onto ring
  const rawSlopePitch = Math.max(-0.34, Math.min(0.26, (vel.y / speed) * 0.34));
  const flightPitch = lerp(-0.07, rawSlopePitch, takeoffBlend);
  const pitch =
    lerp(flightPitch, -0.07, settleBlend) +
    crouchEnv * 0.14 -
    flarePeak * 0.52;

  // Controlled aerodynamic banking roll (capped at ±0.42 rad so wings stay broad & sculptural, never vertical!)
  const cross = (vel.x * accel.y - vel.y * accel.x) / (speed * speed * speed + 1e-3);
  const tangentRoll = Math.max(-0.42, Math.min(0.42, -cross * 95));
  const roll =
    tangentRoll * takeoffBlend * (1 - settleBlend) +
    Math.sin(airU * Math.PI) * 0.08 * (1 - settleBlend);

  // ── Sculptural Flap-and-Glide Cadence (matches video's calm, unhurried seabird rhythm!) ──
  const climbBeatEnv =
    smoothstep(0.03, 0.09, t) * (1 - smoothstep(0.32, 0.40, t));
  const midLiftEnv =
    smoothstep(0.58, 0.64, t) * (1 - smoothstep(0.72, 0.78, t));
  const brakeEnv =
    smoothstep(0.77, 0.82, t) * (1 - smoothstep(0.87, 0.92, t));
  const glideDihedral =
    0.12 * smoothstep(0.30, 0.42, t) * (1 - smoothstep(0.82, 0.90, t));

  const flapAmp = climbBeatEnv * 0.54 + midLiftEnv * 0.40 + brakeEnv * 0.38;
  const wingPhase = t * Math.PI * 15.0; // unhurried broad seabird wingbeats
  const flapAngle =
    Math.sin(wingPhase) * flapAmp + glideDihedral + crouchEnv * 0.20;
  const midAngle = Math.sin(wingPhase - 0.50) * flapAmp * 0.42;
  const tipAngle = Math.sin(wingPhase - 0.96) * flapAmp * 0.34;

  // Continuous wing unfold on takeoff (0.01..0.09) & graceful wing fold after touchdown (0.87..0.985)!
  const unfold = 1 - smootherstep(clamp01((t - 0.01) / 0.08));
  const foldOnPerch = smootherstep(clamp01((t - 0.87) / 0.115));
  const wingFold = clamp01(Math.max(unfold, foldOnPerch));

  // Retractable coral perch legs: tuck cleanly on takeoff, extend smoothly right before stepping on ring
  const takeoffLeg = 1 - smoothstep(0.02, 0.08, t);
  const landLeg = smootherstep(clamp01((t - 0.79) / 0.10));
  const legExtension = clamp01(Math.max(takeoffLeg, landLeg));

  // Forked tail fans softly during turns & wide during braking flare
  const tailSpread =
    0.06 +
    Math.min(0.28, Math.abs(tangentRoll) * 0.45) * (1 - settleBlend) +
    flarePeak * 0.76;

  // Natural curious glance as Odie finishes folding his wings on the sage ring (matches 0:07-0:08!)
  const curiousLook = smootherstep(clamp01((t - 0.91) / 0.075));
  const headYaw = curiousLook * 0.22;
  const headPitch = -curiousLook * 0.05;
  const headRoll = curiousLook * 0.10;

  // Soft ground shadow glides over the subject cards below Odie (matching frames 0:02–0:04!)
  const shadowWindow =
    smoothstep(0.05, 0.15, t) * (1 - smoothstep(0.83, 0.92, t));
  const shadowAlpha = 0.20 * shadowWindow;
  const shadowOffsetY = lerp(6, 26, depthEnvelope);
  const shadowSpread = lerp(1.0, 1.22, depthEnvelope);

  const birdOpacity = t >= SCOUT_LAND_HANDOFF_T ? 0 : 1;

  const zeroSleeve: GpuWarpSleeveState = { rotateRad: 0, scale: 1, alpha: 0 };
  const emptyVortexLayers: GpuVortexLayerState = {
    bloomScale: 0,
    bloomHaloAlpha: 0,
    wallRotateRad: 0,
    wallScale: 1,
    sleeves: [zeroSleeve, zeroSleeve, zeroSleeve],
  };

  return {
    t,
    phase: t < 0.14 ? 'departing' : t < 0.72 ? 'emerging' : 'arriving',
    stage: {
      mode: 'settled',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1,
    },
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
      wingFold,
      legExtension,
      headYaw,
      headPitch,
      headRoll,
      blink: 0,
      breathe: 0,
    },
    fpWings: {
      alpha: 0,
      flap: 0,
      bankRad: 0,
      pullForward: 0,
    },
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha: 0,
    sunlitMistAlpha: 0,
    vortexLayers: emptyVortexLayers,
    portalRect: homePerch,
    portalCornerRadius: 16,
    portalClipActive: false,
    portalRimAlpha: 0,
    exitHoleProgress: 0,
    vortexBankRad: 0,
    speedStreakAlpha: 0,
    slipstreamAlpha: 0,
    portalOrigin: startPos,
    vanishingPoint: { x: vw * 0.5, y: vh * 0.45 },
    vortexSpin: 0,
    vortexTravel: 0,
    shouldCommitRoute: false,
    sourcePerchEmpty: t < SCOUT_LAND_HANDOFF_T,
    destPerchEmpty: t < SCOUT_LAND_HANDOFF_T,
    destRevealProgress: 1,
  };
}

interface SpineStation {
  z: number;
  y: number;
  rx: number;
  ry: number;
}

/** Rotates a local 3D vector by roll (Z), pitch (X), then yaw (Y). */
export function rotateVec3(v: Vec3, pose: Pick<TernPose, 'yaw' | 'pitch' | 'roll'>): Vec3 {
  const cr = Math.cos(pose.roll);
  const sr = Math.sin(pose.roll);
  const x1 = v.x * cr - v.y * sr;
  const y1 = v.x * sr + v.y * cr;
  const z1 = v.z;

  const cp = Math.cos(pose.pitch);
  const sp = Math.sin(pose.pitch);
  const x2 = x1;
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  const cy = Math.cos(pose.yaw);
  const sy = Math.sin(pose.yaw);
  return {
    x: x2 * cy + z2 * sy,
    y: y2,
    z: -x2 * sy + z2 * cy,
  };
}

function rgbLit(base: [number, number, number], factor: number, warmLift = 0): string {
  const r = Math.max(0, Math.min(255, Math.round(base[0] * factor + warmLift * 1.1)));
  const g = Math.max(0, Math.min(255, Math.round(base[1] * factor + warmLift * 0.95)));
  const b = Math.max(0, Math.min(255, Math.round(base[2] * factor + warmLift * 0.7)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Builds a smooth 3D sickle wing contour matching the Odyssey app icon's sweeping
 * modernist curves, articulated fluidly across inner, mid, and primary tip angles.
 */
function buildSickleWing3D(
  side: -1 | 1,
  flapAngle: number,
  midAngle: number,
  tipAngle: number
): { outline: Vec3[]; tipIndex: number; wingTip: Vec3; rootCenter: Vec3; normal: Vec3 } {
  const samples = 8;
  const spanLen = 1.44;
  const du = 1 / samples;

  // Root hugs close outside the sleek cream shoulder swoosh for the icon's signature curved negative space
  let curX = side * 0.185;
  let curY = 0.06;

  const leadPts: Vec3[] = [];
  const trailPts: Vec3[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    if (i > 0) {
      const uMid = (i - 0.5) / samples;
      const bend =
        flapAngle +
        midAngle * smoothstep(0.16, 0.72, uMid) +
        tipAngle * smoothstep(0.48, 1.0, uMid);
      curX += side * (spanLen * du) * Math.cos(bend);
      curY += spanLen * du * Math.sin(bend);
    }

    // Sweeping scythe leading edge + graceful concave trailing edge meeting at needle-sharp tip
    const zLead = 0.3 + 0.24 * Math.sin(u * Math.PI * 0.72) - 0.84 * Math.pow(u, 1.72);
    const chord =
      0.62 * Math.pow(Math.max(0, 1 - u), 0.88) * (0.85 + 0.28 * Math.sin(u * Math.PI));
    const zTrail = zLead - chord;

    // Gentle aerodynamic dorsal camber across the chord
    const camberLift = 0.04 * (1 - u);
    leadPts.push({ x: curX, y: curY + camberLift, z: zLead });
    if (i < samples) {
      trailPts.push({ x: curX, y: curY - camberLift * 0.35, z: zTrail });
    }
  }

  // Smooth 3-point curved inner crescent hugging the warm parchment swoosh channel
  const crescentUpper: Vec3 = { x: side * 0.205, y: 0.075, z: 0.16 };
  const crescentMid: Vec3 = { x: side * 0.23, y: 0.055, z: 0.01 };
  const crescentLower: Vec3 = { x: side * 0.195, y: 0.035, z: -0.14 };

  const outline: Vec3[] = [
    ...leadPts,
    ...trailPts.reverse(),
    crescentLower,
    crescentMid,
    crescentUpper,
  ];
  const tipIndex = samples; // Razor-sharp outer wingtip
  const wingTip = leadPts[samples];
  const rootCenter = crescentMid;

  // Approximate local wing dorsal normal for soft directional gradient lift
  const midLead = leadPts[4];
  const midTrail = trailPts[Math.max(0, trailPts.length - 4)];
  const e1 = { x: wingTip.x - rootCenter.x, y: wingTip.y - rootCenter.y, z: wingTip.z - rootCenter.z };
  const e2 = { x: midTrail.x - midLead.x, y: midTrail.y - midLead.y, z: midTrail.z - midLead.z };
  let nx = e1.y * e2.z - e1.z * e2.y;
  let ny = e1.z * e2.x - e1.x * e2.z;
  let nz = e1.x * e2.y - e1.y * e2.x;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;
  if (ny < 0) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }

  return { outline, tipIndex, wingTip, rootCenter, normal: { x: nx, y: ny, z: nz } };
}

/**
 * Projects a smooth 3D elliptical-section anatomical tube (fuselage, dorsal mantle,
 * or tapered beak) directly into a plump, seam-free 2D silhouette that never collapses
 * edge-on at any camera angle.
 */
function projectEllipticalTube2D(
  stations: readonly SpineStation[],
  pose: Pick<TernPose, 'yaw' | 'pitch' | 'roll'>,
  projectPoint: (v: Vec3) => Point2D,
  scale: number,
  cameraDist: number,
  sharpTipStart = false,
  sharpTipEnd = false
): {
  points: Point2D[];
  sharpIndices: number[];
  depth: number;
  gradStart: Point2D;
  gradEnd: Point2D;
} {
  const eX = rotateVec3({ x: 1, y: 0, z: 0 }, pose);
  const eY = rotateVec3({ x: 0, y: 1, z: 0 }, pose);

  const rotatedSpine = stations.map((s) => rotateVec3({ x: 0, y: s.y, z: s.z }, pose));
  const projectedSpine = rotatedSpine.map(projectPoint);

  const leftSide: Point2D[] = [];
  const rightSide: Point2D[] = [];
  let depthSum = 0;

  for (let i = 0; i < stations.length; i++) {
    const st = stations[i];
    const rv = rotatedSpine[i];
    const p = projectedSpine[i];
    depthSum += rv.z;

    const prev = projectedSpine[Math.max(0, i - 1)];
    const next = projectedSpine[Math.min(stations.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const tLen = Math.hypot(tx, ty);
    if (tLen > 1e-4) {
      tx /= tLen;
      ty /= tLen;
    } else {
      tx = 0;
      ty = -1;
    }

    // Screen-space perpendicular normal to spine tangent
    const nx = -ty;
    const ny = tx;

    // Exact projected semi-width of the 3D (rx * eX, ry * eY) cross-section ellipse along (nx, ny)
    // Note: screen Y is inverted (-v.y), so eX_screen = (eX.x, -eX.y)
    const projX = st.rx * (eX.x * nx - eX.y * ny);
    const projY = st.ry * (eY.x * nx - eY.y * ny);
    const denom = Math.max(1.2, cameraDist + rv.z);
    const persp = cameraDist / denom;
    const halfW = Math.hypot(projX, projY) * scale * persp;

    leftSide.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
    rightSide.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
  }

  const points: Point2D[] = [];
  const sharpIndices: number[] = [];

  if (sharpTipStart) {
    sharpIndices.push(0);
    points.push(projectedSpine[0]);
    for (let i = 1; i < stations.length - (sharpTipEnd ? 1 : 0); i++) {
      points.push(leftSide[i]);
    }
  } else {
    for (let i = 0; i < stations.length - (sharpTipEnd ? 1 : 0); i++) {
      points.push(leftSide[i]);
    }
  }

  if (sharpTipEnd) {
    sharpIndices.push(points.length);
    points.push(projectedSpine[stations.length - 1]);
  }

  const startRev = stations.length - 1 - (sharpTipEnd ? 1 : 0);
  const endRev = sharpTipStart ? 1 : 0;
  for (let i = startRev; i >= endRev; i--) {
    points.push(rightSide[i]);
  }

  return {
    points,
    sharpIndices,
    depth: depthSum / stations.length,
    gradStart: projectedSpine[0],
    gradEnd: projectedSpine[stations.length - 1],
  };
}

/**
 * Projects Odyssey's living app-icon Arctic tern into depth-sorted smooth curved
 * modernist silhouettes: Spruce Teal left wing, Deep Midnight Navy right wing,
 * sleek navy crown/mantle & forked swallowtail, warm parchment cream chest &
 * negative-space swoosh channels, and vibrant terracotta-orange beak.
 */
export function projectMascotTern(
  frame: Pick<FlightFrameState, 'birdPos' | 'birdScale' | 'pose' | 'vortexAlpha'>
): ProjectedMascotTern {
  const cameraDist = 4.8;
  const scale = frame.birdScale;
  const { x: cx, y: cy } = frame.birdPos;
  const pose = frame.pose;

  // Warm upper-left studio sun direction for gentle sculptural light modulation
  const keyX = -0.45;
  const keyY = 0.72;
  const keyZ = -0.52;

  const projectPoint = (v: Vec3): Point2D => {
    const denom = Math.max(1.2, cameraDist + v.z);
    const persp = cameraDist / denom;
    return {
      x: cx + v.x * scale * persp,
      y: cy - v.y * scale * persp,
    };
  };

  // Exact Odyssey app icon color palette (sampled directly from mascot emblem)
  const SPRUCE_TEAL: [number, number, number] = [35, 100, 91]; // #23645B (left wing)
  const MIDNIGHT_NAVY: [number, number, number] = [26, 53, 78]; // #1A354E (right wing, crown, mantle, tail)
  const WARM_CREAM: [number, number, number] = [247, 240, 226]; // #F7F0E2 (throat, breast, swoosh core)
  const TERRACOTTA_BEAK: [number, number, number] = [217, 90, 43]; // #D95A2B (iconic orange beak)
  const WARM_SAND: [number, number, number] = [198, 180, 154]; // #C6B49A (subtle lower belly contour)

  // Inside the swirling vortex, a subtle warm parchment separation rim keeps dark plumage crisp
  const haloAlpha = 0.24 + frame.vortexAlpha * 0.56;
  const vortexRimStroke = `rgba(248, 242, 231, ${haloAlpha.toFixed(2)})`;
  const vortexRimWidth = 0.8 + frame.vortexAlpha * 1.1;

  const parts: ProjectedMascotPart[] = [];

  // ── 1. Slender deeply forked curved Midnight Navy swallowtail ──
  const ts = pose.tailSpread;
  const tailOutline3D: Vec3[] = [
    { x: -0.095, y: 0.01, z: -0.34 },
    { x: -0.19 - ts * 0.07, y: -0.02, z: -0.82 },
    { x: -0.32 - ts * 0.15, y: -0.055, z: -1.3 }, // index 2: sharp left tail prong
    { x: -0.135 - ts * 0.06, y: -0.028, z: -0.92 },
    { x: -0.042 - ts * 0.02, y: -0.01, z: -0.71 },
    { x: 0, y: 0.0, z: -0.66 }, // center graceful arch notch
    { x: 0.042 + ts * 0.02, y: -0.01, z: -0.71 },
    { x: 0.135 + ts * 0.06, y: -0.028, z: -0.92 },
    { x: 0.32 + ts * 0.15, y: -0.055, z: -1.3 }, // index 8: sharp right tail prong
    { x: 0.19 + ts * 0.07, y: -0.02, z: -0.82 },
    { x: 0.095, y: 0.01, z: -0.34 },
  ];
  const tailRot = tailOutline3D.map((v) => rotateVec3(v, pose));
  const tailDepth =
    tailRot.reduce((acc, v) => acc + v.z, 0) / tailRot.length + 0.16; // tuck root cleanly under cream rump
  parts.push({
    id: 'tailNavy',
    points: tailRot.map(projectPoint),
    sharpIndices: [2, 8],
    depth: tailDepth,
    gradStart: projectPoint(tailRot[0]),
    gradEnd: projectPoint(tailRot[2]),
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.18, 6),
    colorMid: rgbLit(MIDNIGHT_NAVY, 1.0),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.8),
    strokeStyle: vortexRimStroke,
    strokeWidth: vortexRimWidth * 0.85,
    castsShadow: true,
  });

  // ── 2. Sleek Warm Parchment Cream throat, breast & negative-space swoosh core ──
  const creamBodyStations: SpineStation[] = [
    { z: 0.77, y: 0.08, rx: 0.036, ry: 0.036 },
    { z: 0.62, y: 0.095, rx: 0.09, ry: 0.088 },
    { z: 0.44, y: 0.045, rx: 0.135, ry: 0.125 },
    { z: 0.22, y: 0.005, rx: 0.195, ry: 0.15 },
    { z: 0.0, y: -0.005, rx: 0.185, ry: 0.135 },
    { z: -0.22, y: -0.005, rx: 0.135, ry: 0.095 },
    { z: -0.39, y: 0.0, rx: 0.078, ry: 0.05 },
    { z: -0.5, y: 0.0, rx: 0.018, ry: 0.016 },
  ];
  const creamBody = projectEllipticalTube2D(
    creamBodyStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'bodyCream',
    points: creamBody.points,
    sharpIndices: creamBody.sharpIndices,
    depth: creamBody.depth + 0.03,
    gradStart: creamBody.gradStart,
    gradEnd: creamBody.gradEnd,
    colorStart: rgbLit(WARM_CREAM, 1.03),
    colorMid: rgbLit(WARM_CREAM, 0.99),
    colorEnd: rgbLit(WARM_CREAM, 0.92),
    strokeStyle: 'rgba(196, 176, 148, 0.34)',
    strokeWidth: 0.7,
    castsShadow: true,
  });

  // ── 3. Subtle warm sandstone belly contour rim (echoes the app icon's tan under-arc) ──
  const bellyRimStations: SpineStation[] = [
    { z: 0.54, y: -0.02, rx: 0.055, ry: 0.035 },
    { z: 0.3, y: -0.095, rx: 0.105, ry: 0.042 },
    { z: 0.02, y: -0.1, rx: 0.1, ry: 0.038 },
    { z: -0.22, y: -0.06, rx: 0.068, ry: 0.028 },
    { z: -0.42, y: -0.015, rx: 0.02, ry: 0.012 },
  ];
  const bellyRim = projectEllipticalTube2D(
    bellyRimStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    true,
    true
  );
  parts.push({
    id: 'bellyRim',
    points: bellyRim.points,
    sharpIndices: bellyRim.sharpIndices,
    depth: bellyRim.depth + 0.055,
    gradStart: bellyRim.gradStart,
    gradEnd: bellyRim.gradEnd,
    colorStart: rgbLit(WARM_SAND, 1.06),
    colorMid: rgbLit(WARM_SAND, 0.98),
    colorEnd: rgbLit(WARM_SAND, 0.9),
    strokeStyle: null,
    strokeWidth: 0,
    castsShadow: false,
  });

  // ── 4. Sweeping Spruce Teal Left Wing & Deep Midnight Navy Right Wing ──
  const leftWing = buildSickleWing3D(-1, pose.flapAngle, pose.midAngle, pose.tipAngle);
  const rightWing = buildSickleWing3D(1, pose.flapAngle, pose.midAngle, pose.tipAngle);

  const projectWingPart = (
    id: 'leftWingTeal' | 'rightWingNavy',
    wing: ReturnType<typeof buildSickleWing3D>,
    baseRgb: [number, number, number]
  ) => {
    const rotOutline = wing.outline.map((v) => rotateVec3(v, pose));
    const rotNormal = rotateVec3(wing.normal, pose);
    const nDot = Math.abs(
      rotNormal.x * keyX + rotNormal.y * keyY + rotNormal.z * keyZ
    );
    const lightBoost = 0.92 + nDot * 0.24;
    const depth =
      rotOutline.reduce((acc, v) => acc + v.z, 0) / rotOutline.length;

    const gradStart = projectPoint(rotateVec3(wing.rootCenter, pose));
    const gradEnd = projectPoint(rotateVec3(wing.wingTip, pose));

    parts.push({
      id,
      points: rotOutline.map(projectPoint),
      sharpIndices: [wing.tipIndex],
      depth,
      gradStart,
      gradEnd,
      colorStart: rgbLit(baseRgb, lightBoost * 1.16, 8),
      colorMid: rgbLit(baseRgb, lightBoost * 1.0, 2),
      colorEnd: rgbLit(baseRgb, lightBoost * 0.82),
      strokeStyle: vortexRimStroke,
      strokeWidth: vortexRimWidth,
      castsShadow: true,
    });

    return projectPoint(rotateVec3(wing.wingTip, pose));
  };

  const leftWingTip = projectWingPart('leftWingTeal', leftWing, SPRUCE_TEAL);
  const rightWingTip = projectWingPart('rightWingNavy', rightWing, MIDNIGHT_NAVY);

  // ── 5. Sleek Deep Midnight Navy Crown, Arched Neck & Tapered Dorsal Mantle ──
  const dorsalNavyStations: SpineStation[] = [
    { z: 0.8, y: 0.125, rx: 0.03, ry: 0.03 },
    { z: 0.65, y: 0.185, rx: 0.095, ry: 0.075 },
    { z: 0.45, y: 0.155, rx: 0.08, ry: 0.06 },
    { z: 0.23, y: 0.175, rx: 0.135, ry: 0.072 },
    { z: 0.0, y: 0.155, rx: 0.13, ry: 0.065 },
    { z: -0.2, y: 0.1, rx: 0.088, ry: 0.045 },
    { z: -0.42, y: 0.045, rx: 0.022, ry: 0.018 },
  ];
  const dorsalNavy = projectEllipticalTube2D(
    dorsalNavyStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'dorsalNavy',
    points: dorsalNavy.points,
    sharpIndices: dorsalNavy.sharpIndices,
    depth: dorsalNavy.depth - 0.06, // ride cleanly atop warm cream swoosh channels
    gradStart: dorsalNavy.gradStart,
    gradEnd: dorsalNavy.gradEnd,
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.2, 8),
    colorMid: rgbLit(MIDNIGHT_NAVY, 1.02, 2),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.84),
    strokeStyle: 'rgba(247, 240, 226, 0.78)',
    strokeWidth: 1.05,
    castsShadow: true,
  });

  // ── 6. Sharp Vibrant Terracotta-Orange Beak (#D95A2B) ──
  const beakStations: SpineStation[] = [
    { z: 0.74, y: 0.105, rx: 0.058, ry: 0.052 },
    { z: 0.94, y: 0.11, rx: 0.036, ry: 0.032 },
    { z: 1.24, y: 0.098, rx: 0.002, ry: 0.002 },
  ];
  const beak = projectEllipticalTube2D(
    beakStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'beakTerracotta',
    points: beak.points,
    sharpIndices: beak.sharpIndices,
    depth: beak.depth - 0.02,
    gradStart: beak.gradStart,
    gradEnd: beak.gradEnd,
    colorStart: rgbLit(TERRACOTTA_BEAK, 1.12, 10),
    colorMid: rgbLit(TERRACOTTA_BEAK, 1.0),
    colorEnd: rgbLit(TERRACOTTA_BEAK, 0.86),
    strokeStyle: 'rgba(248, 242, 231, 0.45)',
    strokeWidth: 0.6,
    castsShadow: true,
  });

  // Subtle warm-parchment eye accent on the dark navy crown when facing side/3-quarter
  const eyeSide = pose.yaw >= 0 ? -1 : 1;
  const eyeLocal: Vec3 = { x: eyeSide * 0.072, y: 0.185, z: 0.67 };
  const eyeRot = rotateVec3(eyeLocal, pose);
  const eyePt = projectPoint(eyeRot);
  const eyeVis = clamp01(Math.abs(pose.yaw) * 1.8);
  const eyeAccent =
    eyeVis > 0.15
      ? {
          x: eyePt.x,
          y: eyePt.y,
          r: Math.max(1.2, scale * 0.018),
          alpha: eyeVis * 0.85,
        }
      : null;

  // Painter's algorithm: farthest parts first
  parts.sort((a, b) => b.depth - a.depth);

  return {
    parts,
    leftWingTip,
    rightWingTip,
    eyeAccent,
  };
}

/**
 * Deterministic 22-ribbon Odyssey vortex catalog with outer rich tones and inner
 * sunlit mist tones so ribbons gain atmospheric depth as they recede into the eye.
 */
export const VORTEX_RIBBONS: readonly VortexRibbonSpec[] = (() => {
  const palette: Array<{ outer: string; inner: string }> = [
    { outer: '#184554', inner: '#5D8D96' }, // Deep ocean teal
    { outer: '#C8633C', inner: '#E2A487' }, // Terracotta rust
    { outer: '#4E8B92', inner: '#9AC0C0' }, // Muted seafoam
    { outer: '#133545', inner: '#527B8B' }, // Deep Arctic slate
    { outer: '#D5744B', inner: '#E8B39A' }, // Warm sienna
    { outer: '#2B6875', inner: '#7CA8AE' }, // Spruce teal
  ];
  const count = 22;
  const list: VortexRibbonSpec[] = [];
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const pair = palette[i % palette.length];
    list.push({
      id: i,
      baseAngle,
      angularWidth: isMajor ? 0.22 : i % 2 === 0 ? 0.145 : 0.08,
      twist: 1.65 + (i % 4) * 0.1,
      color: pair.outer,
      innerColor: pair.inner,
      layer: i % 2 === 0 ? 'back' : 'front',
      highlight: i % 3 === 0,
    });
  }
  return list;
})();

/**
 * Deterministic 56-mote orbiting particle stream rushing radially past the bird.
 */
export const VORTEX_MOTES: readonly VortexMoteSpec[] = (() => {
  const colors = [
    '#184554',
    '#C8633C',
    '#133545',
    '#528E94',
    '#D8784E',
    '#2B6875',
  ];
  const count = 56;
  const list: VortexMoteSpec[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * 2.399963229728653) % (Math.PI * 2);
    list.push({
      id: i,
      angle,
      phaseOffset: (i * 0.371) % 1,
      speed: 0.62 + ((i * 19) % 10) * 0.058,
      radius: 3.0 + ((i * 13) % 9) * 1.4,
      color: colors[i % colors.length],
      orbitTwist: 1.56 + ((i * 7) % 5) * 0.1,
    });
  }
  return list;
})();

/**
 * Deterministic 28-streak radial wind-needle catalog rushing past our peripheral vision
 * during the thrilling first-person banking dive through the portal.
 */
export const VORTEX_STREAKS: readonly SpeedStreakSpec[] = (() => {
  const colors = ['#FFFBF2', '#E5D8C1', '#9EC1BA', '#E8A586'];
  const count = 28;
  const list: SpeedStreakSpec[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      id: i,
      angle: ((i + 0.35) / count) * Math.PI * 2 + (i % 3) * 0.04,
      phaseOffset: (i * 0.293) % 1,
      speed: 1.05 + ((i * 11) % 7) * 0.14,
      lengthFactor: 0.14 + (i % 5) * 0.032,
      width: 1.1 + (i % 3) * 0.65,
      color: colors[i % colors.length],
    });
  }
  return list;
})();

