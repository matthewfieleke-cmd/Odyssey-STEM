import React, { useEffect, useRef } from 'react';
import {
  FLIGHT_DURATION_MS,
  LESSON_DIVE_DURATION_MS,
  RETURN_HALL_FLIGHT_DURATION_MS,
  SCOUT_DURATION_MS,
  SWOOP_DURATION_MS,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  VORTEX_STREAKS,
  sampleFlightFrame,
  sampleLessonDiveFlightFrame,
  sampleReturnHallFlightFrame,
  sampleScoutFlightFrame,
  sampleSwoopFlightFrame,
  type FlightFrameState,
  type FlightMode,
  type FlightPhase,
  type Point2D,
  type RectBox,
  type StageCameraState,
} from '../engine/birdFlightMath';
import {
  playFlightAudioSequence,
  playLessonDiveAudioSequence,
  playReturnHallFlightAudioSequence,
  playScoutAudioSequence,
  playSwoopAudioSequence,
} from '../engine/flightAudio';
import type { PerchOriginSnapshot, PerchRingSpot } from '../engine/odieCuriosity';
import { renderNaturalisticTern } from '../engine/odieTernRig';
import {
  resetSpatialWarpState,
  setSpatialWarpState,
  type SpatialWarpTargetVariant,
} from '../engine/spatialWarpBridge';
import { SUBJECT_ROOM_THEMES } from '../engine/subjectRoomThemes';
import { getFireTvProfile } from '../engine/fireTvProfile';
import { isSoftwareRenderer } from '../engine/softwareRendererDetect';
import type { SubjectId } from '../types/curriculum';

export interface ActiveFlightRequest {
  id: number;
  mode: FlightMode;
  fromPerch: RectBox;
  fromSpot?: PerchRingSpot;
  fromOrigin?: PerchOriginSnapshot;
  targetCard: RectBox;
  fallbackDestSide?: 'center' | 'right';
  soundMuted: boolean;
  /** True when warping into a live full-bleed 3D spatial room (Subtopics or Lessons). */
  destIsSpatialRoom?: boolean;
  /** Which 3D room variant is the destination ('subtopics' | 'lessons'), preventing outgoing-room bleed. */
  destSpatialVariant?: SpatialWarpTargetVariant;
  /** True when departing FROM a 3D spatial room (Subtopics -> Lessons) into a brand-new world. */
  sourceIsSpatialRoom?: boolean;
  /**
   * 'parchment' (Home -> Subtopics): warm sunlit parchment outer tunnel morphing smoothly into cosmic space.
   * 'cosmic' (Subtopics -> Lessons): deep nocturnal cosmic vortex tinted in the destination subject's colors.
   */
  vortexTheme?: 'parchment' | 'cosmic';
  /** Destination subject palette for subject-colored cosmic vortex rings and card-morph glow. */
  subjectId?: SubjectId;
}

interface BirdFlightOverlayProps {
  flight: ActiveFlightRequest | null;
  /** Live DOM viewport stage container synchronized at 60fps with the 3D portal camera. */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Called once at Phase 3 opaque midpoint so App can swap the underlying view silently. */
  onCommitRoute: (flightId: number) => void;
  /** Called when the tern settles onto the destination top-right perch. */
  onPerchHandover: (flightId: number) => void;
  /** Called at t=1.0 when the overlay finishes cleanly. */
  onComplete: (flightId: number) => void;
  /** Queries the freshly mounted destination screen's top-right mascot perch rect. */
  measureDestPerch: () => RectBox | null;
}

const VORTEX_TEX_SIZE = 768;
const VORTEX_TEX_CENTER = VORTEX_TEX_SIZE * 0.5;
const VORTEX_TEX_RADIUS = VORTEX_TEX_SIZE * 0.492;

/**
 * Applies GPU-light transform & opacity directly to the live DOM viewport stage
 * inside requestAnimationFrame (zero React re-renders and zero redundant writes).
 */
function applyStageCamera(
  el: HTMLDivElement | null,
  stage: StageCameraState | null,
  lastModeRef?: { current: StageCameraState['mode'] | null }
) {
  if (!el) return;
  if (!stage || stage.mode === 'settled') {
    if (lastModeRef && lastModeRef.current === 'settled' && stage) return;
    el.style.willChange = '';
    el.style.visibility = '';
    el.style.transformOrigin = '';
    el.style.transform = '';
    el.style.opacity = '';
    el.style.filter = '';
    if (lastModeRef) lastModeRef.current = stage ? 'settled' : null;
    return;
  }

  if (stage.mode === 'hidden') {
    // Runs ONCE at t=0.275 to completely free the GPU compositor during the tunnel
    if (lastModeRef && lastModeRef.current === 'hidden') return;
    el.style.visibility = 'hidden';
    el.style.opacity = '0';
    el.style.transform = '';
    el.style.filter = '';
    if (lastModeRef) lastModeRef.current = 'hidden';
    return;
  }

  el.style.visibility = '';
  // Never apply CSS filter:blur or ancestor 2D/3D transforms over a 63-layer preserve-3d SpatialRoomStage
  // or on Fire TV (forces compositors to flatten & re-rasterize full-screen layers at huge memory/CPU cost)
  if (getFireTvProfile().isFireTv || el.querySelector('[data-spatial-variant]')) {
    el.style.transformOrigin = '';
    el.style.transform = '';
    el.style.filter = '';
    el.style.willChange = stage.opacity < 0.999 ? 'opacity' : '';
    el.style.opacity = stage.opacity < 0.999 ? stage.opacity.toFixed(3) : '';
    if (lastModeRef) lastModeRef.current = stage.mode;
    return;
  }

  const rawBlurPx = stage.blurPx ?? 0;
  const qBlur = Math.round(rawBlurPx * 2) / 2;
  const hasBlur = qBlur >= 0.5;
  const isIdentityTransform =
    Math.abs(stage.scale - 1) < 1e-4 &&
    Math.abs(stage.rotateDeg) < 1e-4 &&
    Math.abs(stage.translateX) < 0.05 &&
    Math.abs(stage.translateY) < 0.05;
  if (isIdentityTransform) {
    el.style.willChange = stage.opacity < 0.999 || hasBlur ? 'opacity, filter' : '';
    el.style.transformOrigin = '';
    el.style.transform = '';
    el.style.opacity = stage.opacity < 0.999 ? stage.opacity.toFixed(3) : '';
  } else {
    el.style.willChange = hasBlur ? 'transform, opacity, filter' : 'transform, opacity';
    el.style.transformOrigin = `${stage.originX.toFixed(1)}px ${stage.originY.toFixed(1)}px`;
    el.style.transform = `translate3d(${stage.translateX.toFixed(2)}px, ${stage.translateY.toFixed(2)}px, 0) rotate(${stage.rotateDeg.toFixed(3)}deg) scale(${stage.scale.toFixed(4)})`;
    el.style.opacity = stage.opacity.toFixed(3);
  }
  const nextFilter = hasBlur ? `blur(${qBlur.toFixed(1)}px)` : '';
  if (el.style.filter !== nextFilter) {
    el.style.filter = nextFilter;
  }
  if (lastModeRef) lastModeRef.current = stage.mode;
}

/**
 * Feathers the outer perimeter of a pre-baked circular vortex canvas so it blooms
 * outward from the tapped card center as a silky soft-edged iris with ZERO ctx.clip().
 */
function applySoftCircularEdgeFeather(
  ctx: CanvasRenderingContext2D,
  size: number,
  opaqueStop: number
) {
  const cx = size * 0.5;
  const r = size * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createRadialGradient(cx, cx, r * opaqueStop, cx, cx, r);
  mask.addColorStop(0, 'rgba(0, 0, 0, 1)');
  mask.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
  mask.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
}

/**
 * Punches a soft-feathered transparent central aperture through a pre-baked warp tunnel
 * canvas so the glowing miniature destination cards shine cleanly through the end of the tunnel.
 */
function applyHollowCenterAperture(
  ctx: CanvasRenderingContext2D,
  size: number,
  clearStop: number,
  opaqueStop: number
) {
  const cx = size * 0.5;
  const r = size * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const hole = ctx.createRadialGradient(cx, cx, r * clearStop, cx, cx, r * opaqueStop);
  hole.addColorStop(0, 'rgba(0, 0, 0, 1)');
  hole.addColorStop(0.52, 'rgba(0, 0, 0, 0.72)');
  hole.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = hole;
  ctx.beginPath();
  ctx.arc(cx, cx, r * opaqueStop, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Draws converging calligraphic tunnel ribs radiating outward from the hollow tunnel mouth
 * with gentle spiral curvature so the walls read as a deep 3D cylindrical warp tunnel.
 */
function paintWarpTunnelRibs(
  ctx: CanvasRenderingContext2D,
  layer: 'back' | 'front',
  cx: number,
  cy: number,
  reach: number,
  twistScale: number,
  angleOffset: number,
  cosmicPalette?: readonly [string, string, string, string]
) {
  const steps = 24;
  for (let i = 0; i < VORTEX_RIBBONS.length; i++) {
    const rib = VORTEX_RIBBONS[i];
    if (rib.layer !== layer) continue;

    const halfWidth = rib.angularWidth * 0.52;
    const ribTwist = rib.twist * twistScale;
    ctx.beginPath();

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const r = reach * (0.14 + 0.86 * Math.pow(u, 1.34));
      const taper = 0.34 + 0.66 * Math.pow(u, 0.88);
      const theta =
        rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66) - halfWidth * taper;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    for (let s = steps; s >= 0; s--) {
      const u = s / steps;
      const r = reach * (0.14 + 0.86 * Math.pow(u, 1.34));
      const taper = 0.34 + 0.66 * Math.pow(u, 0.88);
      const theta =
        rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66) + halfWidth * taper;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      ctx.lineTo(px, py);
    }

    ctx.closePath();
    ctx.fillStyle = cosmicPalette
      ? cosmicPalette[i % cosmicPalette.length]
      : rib.color;
    ctx.fill();

    if (rib.highlight) {
      ctx.beginPath();
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const r = reach * (0.14 + 0.86 * Math.pow(u, 1.34));
        const theta = rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66);
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (s === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = cosmicPalette
        ? 'rgba(243, 201, 121, 0.36)'
        : 'rgba(255, 250, 240, 0.34)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
}

/**
 * Bakes all 4 hollow circular high-resolution GPU warp tunnel layers ONCE off the critical path:
 *  1. Hollow Tunnel Wall: deep cylindrical perspective shading + converging calligraphic ribs
 *     + backlit sunlit inner lip + transparent center mouth for the gleaming destination cards
 *  2-4. Three Staggered Hollow Warp Sleeves: ribbed architectural tunnel rings, converging
 *     streaks & velocity motes that rocket exponentially past the viewer without ever blocking
 *     the destination cards shining ahead!
 */
function bakeHollowWarpTunnelCanvases(
  wallCanvas: HTMLCanvasElement | null,
  sleeveACanvas: HTMLCanvasElement | null,
  sleeveBCanvas: HTMLCanvasElement | null,
  sleeveCCanvas: HTMLCanvasElement | null,
  vortexTheme: 'parchment' | 'cosmic' = 'parchment',
  subjectId: SubjectId = 'physics'
) {
  const size = VORTEX_TEX_SIZE;
  const c = VORTEX_TEX_CENTER;
  const reach = VORTEX_TEX_RADIUS;
  const subjectTheme = SUBJECT_ROOM_THEMES[subjectId] ?? SUBJECT_ROOM_THEMES.physics;
  const isCosmic = vortexTheme === 'cosmic';

  const darkRibPalette: readonly [string, string, string, string] = isCosmic
    ? [
        hexToRgba(subjectTheme.skyTop, 0.94),
        hexToRgba(subjectTheme.accentHex, 0.26),
        hexToRgba(subjectTheme.secondaryHex, 0.22),
        'rgba(243, 201, 121, 0.16)',
      ]
    : [
        'rgba(4, 9, 20, 0.94)',
        hexToRgba(subjectTheme.skyMid, 0.82),
        hexToRgba(subjectTheme.accentHex, 0.22),
        'rgba(243, 201, 121, 0.18)',
      ];

  // ── Layer 1: Dark Enclosing Hollow Warp Tunnel Wall with Warm Golden-Teal Light Mouth ──
  if (wallCanvas) {
    wallCanvas.width = size;
    wallCanvas.height = size;
    const ctx = wallCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, size, size);

      // Deep nocturnal obsidian-indigo enclosing walls so the tiny bright cards at the center
      // shine vividly like warm light at the end of a dark tunnel!
      const wallGrad = ctx.createRadialGradient(c, c, reach * 0.08, c, c, reach);
      if (isCosmic) {
        wallGrad.addColorStop(0, 'rgba(243, 201, 121, 0.52)');
        wallGrad.addColorStop(0.14, hexToRgba(subjectTheme.accentHex, 0.42));
        wallGrad.addColorStop(0.28, '#081224');
        wallGrad.addColorStop(0.56, '#040814');
        wallGrad.addColorStop(0.84, '#02050C');
        wallGrad.addColorStop(1, '#010308');
      } else {
        wallGrad.addColorStop(0, 'rgba(243, 201, 121, 0.56)');
        wallGrad.addColorStop(0.14, 'rgba(45, 212, 191, 0.34)');
        wallGrad.addColorStop(0.26, '#091426');
        wallGrad.addColorStop(0.54, '#040915');
        wallGrad.addColorStop(0.82, '#02050D');
        wallGrad.addColorStop(1, '#010308');
      }
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.arc(c, c, reach, 0, Math.PI * 2);
      ctx.fill();

      // Deep converging longitudinal ribs sweeping inward toward the glowing mouth
      paintWarpTunnelRibs(ctx, 'back', c, c, reach * 0.99, 0.62, 0, darkRibPalette);
      ctx.save();
      ctx.globalAlpha = 0.86;
      paintWarpTunnelRibs(ctx, 'front', c, c, reach * 0.98, 0.48, 0.16, darkRibPalette);
      ctx.restore();

      // Subtle dark architectural depth bands catching faint golden-teal tunnel highlights
      const depthBands = [0.22, 0.34, 0.50, 0.68, 0.85];
      for (let i = 0; i < depthBands.length; i++) {
        const r = reach * depthBands[i];
        ctx.strokeStyle =
          i === 0
            ? 'rgba(243, 201, 121, 0.46)'
            : i % 2 === 1
              ? hexToRgba(subjectTheme.accentHex, 0.28)
              : 'rgba(45, 212, 191, 0.18)';
        ctx.lineWidth = 1.6 + i * 0.85;
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Warm golden-teal luminous halo lip right around the small circular tunnel exit
      // illuminating the tiny distant cards like light at the end of a dark tunnel!
      const lipGlow = ctx.createRadialGradient(c, c, reach * 0.08, c, c, reach * 0.32);
      lipGlow.addColorStop(0, 'rgba(255, 244, 214, 0.68)');
      lipGlow.addColorStop(0.32, 'rgba(243, 201, 121, 0.42)');
      lipGlow.addColorStop(0.64, 'rgba(45, 212, 191, 0.22)');
      lipGlow.addColorStop(1, 'rgba(3, 6, 14, 0)');
      ctx.fillStyle = lipGlow;
      ctx.beginPath();
      ctx.arc(c, c, reach * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // Punch a tight focused hollow circular mouth (0..8.5% 100% clear, 8.5..16.5% soft luminous lip)
      // so the tiny bright cards start small at the center and enlarge continuously as walls sweep outward!
      applyHollowCenterAperture(ctx, size, 0.085, 0.165);
      applySoftCircularEdgeFeather(ctx, size, 0.89);
    }
  }

  // ── Layers 2-4: Three Staggered Dark-Tunnel Exponential Warp Sleeves ──
  const paintWarpSleeve = (
    canvas: HTMLCanvasElement | null,
    angleOffset: number,
    accentColor: string,
    streakOverride: string
  ) => {
    if (!canvas) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);

    // 1. Sculpted dark architectural tunnel rings rushing forward along the sleeve
    const ringRadii = [0.20, 0.36, 0.56, 0.78];
    for (let i = 0; i < ringRadii.length; i++) {
      const r = reach * ringRadii[i];
      ctx.strokeStyle = 'rgba(2, 5, 14, 0.56)';
      ctx.lineWidth = 4.2 + i * 1.5;
      ctx.beginPath();
      ctx.ellipse(c, c, r * 1.03, r * 0.97, angleOffset + i * 0.48, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(243, 201, 121, 0.52)' : accentColor;
      ctx.lineWidth = 1.4 + i * 0.65;
      ctx.beginPath();
      ctx.ellipse(c, c, r * 1.02, r * 0.98, angleOffset + i * 0.48, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Crisp hyperspace warp needles streaking straight along the dark tunnel walls
    ctx.lineCap = 'round';
    for (let i = 0; i < VORTEX_STREAKS.length; i++) {
      const st = VORTEX_STREAKS[i];
      const uTail = 0.18 + st.phaseOffset * 0.44;
      const uHead = Math.min(0.93, uTail + 0.18 + st.lengthFactor * 0.68);
      const rTail = reach * uTail;
      const rHead = reach * uHead;
      const twistTail = st.angle + angleOffset + 0.34 * Math.pow(uTail, 0.75);
      const twistHead = st.angle + angleOffset + 0.34 * Math.pow(uHead, 0.75);

      ctx.globalAlpha = 0.74;
      ctx.strokeStyle =
        i % 3 === 0 ? '#F3C979' : i % 3 === 1 ? '#2DD4BF' : streakOverride;
      ctx.lineWidth = st.width * 1.35;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(twistTail) * rTail, c + Math.sin(twistTail) * rTail);
      ctx.lineTo(c + Math.cos(twistHead) * rHead, c + Math.sin(twistHead) * rHead);
      ctx.stroke();
    }

    // 3. Orbiting starlight velocity motes embedded along the dark tunnel walls
    for (let i = 0; i < VORTEX_MOTES.length; i++) {
      const mote = VORTEX_MOTES[i];
      if (i % 2 !== 0) continue;
      const u = 0.20 + mote.phaseOffset * 0.66;
      const r = reach * u;
      const theta = mote.angle + angleOffset + 0.42 * Math.pow(u, 0.7);
      const mx = c + Math.cos(theta) * r;
      const my = c + Math.sin(theta) * r;
      const dotRadius = Math.max(1.8, mote.radius * (0.5 + u * 1.0));

      ctx.globalAlpha = 0.84;
      ctx.fillStyle = subjectTheme.moteColors[i % subjectTheme.moteColors.length];
      ctx.beginPath();
      ctx.arc(mx, my, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Keep the center aperture crystal-clear for the glowing distant card constellation
    applyHollowCenterAperture(ctx, size, 0.12, 0.21);
    applySoftCircularEdgeFeather(ctx, size, 0.85);
  };

  paintWarpSleeve(
    sleeveACanvas,
    0,
    hexToRgba(subjectTheme.accentHex, 0.56),
    subjectTheme.accentHex
  );
  paintWarpSleeve(
    sleeveBCanvas,
    1.05,
    hexToRgba(subjectTheme.secondaryHex, 0.52),
    subjectTheme.secondaryHex
  );
  paintWarpSleeve(
    sleeveCCanvas,
    2.1,
    'rgba(243, 201, 121, 0.48)',
    subjectTheme.moteColors[0]
  );
}

/**
 * Draws anatomy-true swept-back lower peripheral wing shoulders (Spruce Teal left,
 * Midnight Navy right) as seen from inside the Arctic tern's own eyes:
 *   • Roots tuck low near the bottom-left and bottom-right shoulder zones (behind/below our eyes)
 *   • Curved sickle leading edges arc gracefully OUTWARD and BACKWARD off the left & right edges
 *   • Concave trailing edge leaves bright sky visible underneath so wings read as suspended airfoils
 *   • ZERO ctx.clip() passes (eliminates GPU stencil flushes when wings appear)
 */
function drawPeripheralShoulderWings(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: FlightFrameState
): { leftTip: Point2D; rightTip: Point2D } | null {
  const fp = frame.fpWings;
  if (fp.alpha <= 0.005) return null;

  const minDim = Math.min(w, h);
  const shoulderRootSpan = Math.min(w * 0.27, minDim * 0.31);
  const crestHeight = Math.min(h * 0.165, 146);

  const renderShoulderWing = (side: -1 | 1): Point2D => {
    const isLeft = side < 0;
    const bankLift = side * Math.sin(fp.bankRad) * h * 0.11;
    const flapLift = -fp.flap * h * 0.052;
    const tuckDown = fp.pullForward * h * 0.2;

    const rootLeadX = isLeft ? shoulderRootSpan : w - shoulderRootSpan;
    const rootLeadY = h + 24 + tuckDown;

    const carpalX = isLeft ? shoulderRootSpan * 0.56 : w - shoulderRootSpan * 0.56;
    const carpalY =
      h - crestHeight * 0.88 + bankLift * 0.72 + flapLift * 0.82 + tuckDown;

    const outerX = isLeft ? -48 : w + 48;
    const outerLeadY =
      h - crestHeight * 1.46 + bankLift * 1.25 + flapLift * 1.38 + tuckDown;

    const chordDepth = Math.min(crestHeight * 0.84, 118);
    const outerTrailY = outerLeadY + chordDepth;

    const rootTrailX = isLeft ? shoulderRootSpan * 0.42 : w - shoulderRootSpan * 0.42;
    const rootTrailY = h + 38 + tuckDown;

    const leadCtrl1X = isLeft ? shoulderRootSpan * 0.88 : w - shoulderRootSpan * 0.88;
    const leadCtrl1Y =
      h - crestHeight * 0.44 + bankLift * 0.42 + flapLift * 0.45 + tuckDown;

    const leadCtrl2X = isLeft ? shoulderRootSpan * 0.18 : w - shoulderRootSpan * 0.18;
    const leadCtrl2Y =
      h - crestHeight * 1.24 + bankLift * 1.06 + flapLift * 1.16 + tuckDown;

    const trailCtrlX = isLeft ? shoulderRootSpan * 0.24 : w - shoulderRootSpan * 0.24;
    const trailCtrlY =
      outerTrailY + chordDepth * 0.22 + bankLift * 0.55 + flapLift * 0.45;

    ctx.save();
    ctx.globalAlpha = fp.alpha;

    // Soft atmospheric underside shadow separating the suspended wing from the vortex behind it
    ctx.save();
    ctx.translate(0, 8);
    ctx.globalAlpha = fp.alpha * 0.16;
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.lineTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.closePath();
    ctx.fillStyle = '#142B3E';
    ctx.fill();
    ctx.restore();

    // Primary airfoil wing blade silhouette
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.lineTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      rootLeadX,
      carpalY,
      outerX,
      outerLeadY + chordDepth * 0.4
    );
    if (isLeft) {
      grad.addColorStop(0, '#32897D');
      grad.addColorStop(0.48, '#23695F');
      grad.addColorStop(1, '#15443E');
    } else {
      grad.addColorStop(0, '#2B567C');
      grad.addColorStop(0.48, '#1B3A56');
      grad.addColorStop(1, '#102436');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Upper covert plumage highlight band curving outward inside silhouette (zero ctx.clip!)
    const insetSign = isLeft ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(rootLeadX + insetSign * 8, rootLeadY + 6);
    ctx.quadraticCurveTo(leadCtrl1X + insetSign * 6, leadCtrl1Y + 10, carpalX, carpalY + 10);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y + 10, outerX, outerLeadY + 10);
    ctx.lineTo(outerX, outerLeadY + chordDepth * 0.46);
    ctx.quadraticCurveTo(carpalX, carpalY + chordDepth * 0.46, rootTrailX - insetSign * 12, rootTrailY);
    ctx.closePath();
    ctx.fillStyle = isLeft
      ? 'rgba(130, 206, 194, 0.15)'
      : 'rgba(116, 166, 210, 0.15)';
    ctx.fill();

    // Two delicate swept feather-contour ribs echoing the Odyssey icon's curved grace
    ctx.strokeStyle = 'rgba(250, 244, 232, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rootLeadX + insetSign * 18, h + 16 + tuckDown);
    ctx.quadraticCurveTo(
      carpalX + insetSign * 4,
      carpalY + chordDepth * 0.34,
      outerX,
      outerLeadY + chordDepth * 0.42
    );
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 244, 232, 0.15)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(rootTrailX - insetSign * 8, h + 22 + tuckDown);
    ctx.quadraticCurveTo(
      carpalX + insetSign * 4,
      carpalY + chordDepth * 0.64,
      outerX,
      outerLeadY + chordDepth * 0.74
    );
    ctx.stroke();

    // Crisp sunlit warm-parchment leading-edge highlight sweeping outward
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Subtle crisp trailing-edge rim defining the wing airfoil against the bright sky beneath
    ctx.beginPath();
    ctx.moveTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.strokeStyle = 'rgba(248, 242, 231, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();

    return {
      x: isLeft ? 8 : w - 8,
      y: outerLeadY + 14,
    };
  };

  const leftTip = renderShoulderWing(-1);
  const rightTip = renderShoulderWing(1);
  return { leftTip, rightTip };
}

/**
 * Draws silky slipstream ribbons trailing cleanly off the active wingtips.
 */
function drawWingtipSlipstreams(
  ctx: CanvasRenderingContext2D,
  leftTrail: Point2D[],
  rightTrail: Point2D[],
  alpha: number
) {
  if (alpha <= 0.01) return;

  const drawRibbon = (pts: Point2D[]) => {
    if (pts.length < 3) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) {
      const frac = i / (pts.length - 1);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = `rgba(253, 250, 243, ${(alpha * frac * 0.54).toFixed(3)})`;
      ctx.lineWidth = 0.9 + frac * 2.6;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawRibbon(leftTrail);
  drawRibbon(rightTrail);
}

/**
 * Delegates third-person flight rendering to the unified naturalistic 3D Arctic tern rig
 * shared with OdysseyMascot so takeoff, flight, and wing-folded touchdown are pixel-seamless.
 */
function drawMascotTern(
  ctx: CanvasRenderingContext2D,
  frame: FlightFrameState,
  birdBuffer: HTMLCanvasElement,
  birdBufferCtx: CanvasRenderingContext2D | null,
  dpr: number
): { leftWingTip: Point2D; rightWingTip: Point2D } | null {
  return renderNaturalisticTern(ctx, {
    birdPos: frame.birdPos,
    birdScale: frame.birdScale,
    pose: frame.pose,
    opacity: frame.birdOpacity,
    vortexAlpha: frame.vortexAlpha,
    shadowAlpha: frame.shadowAlpha,
    shadowOffsetX: 5,
    shadowOffsetY: frame.shadowOffsetY,
    shadowSpread: frame.shadowSpread,
    offscreenBuffer: birdBuffer,
    offscreenCtx: birdBufferCtx,
    dpr,
  });
}

/**
 * Full-viewport fixed GPU-composited flight overlay orchestrating Odyssey's 5.4-second
 * bird-POV portal flight:
 *  - Pre-bakes 4 crisp circular vortex layers ONCE on mount (warm GPU textures before first tap!)
 *  - Opens tapped card through a clip-free soft glowing portal bloom (zero ctx.clip())
 *  - Spins, banks, and zooms the multi-layer vortex purely on the GPU compositor
 *  - Uses an ultra-light foreground canvas solely for outward shoulder wings & sculpted app-icon tern
 *  - Guards arrival with a permanent one-way vortex shutdown latch & warm sunlit mist crossfade
 */
export const BirdFlightOverlay: React.FC<BirdFlightOverlayProps> = ({
  flight,
  stageRef,
  onCommitRoute,
  onPerchHandover,
  onComplete,
  measureDestPerch,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const vortexCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wallOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const sleeveAOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const sleeveBOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const sleeveCOffscreenRef = useRef<HTMLCanvasElement | null>(null);
  const bloomHaloRef = useRef<HTMLDivElement | null>(null);
  const cardMorphRef = useRef<HTMLDivElement | null>(null);
  const sunlitMistRef = useRef<HTMLDivElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const bakedKeyRef = useRef<string | null>(null);
  const birdBufferRef = useRef<HTMLCanvasElement | null>(null);

  const ensureOffscreenTunnelTextures = () => {
    if (!wallOffscreenRef.current) wallOffscreenRef.current = document.createElement('canvas');
    if (!sleeveAOffscreenRef.current) sleeveAOffscreenRef.current = document.createElement('canvas');
    if (!sleeveBOffscreenRef.current) sleeveBOffscreenRef.current = document.createElement('canvas');
    if (!sleeveCOffscreenRef.current) sleeveCOffscreenRef.current = document.createElement('canvas');
  };

  const callbacksRef = useRef({
    onCommitRoute,
    onPerchHandover,
    onComplete,
    measureDestPerch,
  });
  callbacksRef.current = {
    onCommitRoute,
    onPerchHandover,
    onComplete,
    measureDestPerch,
  };

  // Pre-bake default parchment-to-cosmic hollow warp tunnel ONCE during idle mount (skip on Fire TV to save ~9.5 MB RAM)
  useEffect(() => {
    if (getFireTvProfile().isFireTv) return;
    const runBake = () => {
      if (bakedKeyRef.current) return;
      ensureOffscreenTunnelTextures();
      bakeHollowWarpTunnelCanvases(
        wallOffscreenRef.current,
        sleeveAOffscreenRef.current,
        sleeveBOffscreenRef.current,
        sleeveCOffscreenRef.current,
        'parchment',
        'physics'
      );
      bakedKeyRef.current = 'parchment:physics';
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(runBake, { timeout: 250 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(runBake, 90);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const overlayEl = overlayRef.current;
    const vortexCanvas = vortexCanvasRef.current;
    const bloomHaloEl = bloomHaloRef.current;
    const cardMorphEl = cardMorphRef.current;
    const sunlitMistEl = sunlitMistRef.current;
    const fgCanvas = fgCanvasRef.current;

    const resetOverlayHidden = () => {
      if (overlayEl) {
        delete overlayEl.dataset.flightPhase;
        delete overlayEl.dataset.flightMode;
        delete overlayEl.dataset.vortexTheme;
        overlayEl.style.visibility = 'hidden';
        overlayEl.style.opacity = '0';
      }
      if (vortexCanvas) {
        const vCtx = vortexCanvas.getContext('2d');
        vCtx?.clearRect(0, 0, vortexCanvas.width, vortexCanvas.height);
        if (getFireTvProfile().isFireTv && (vortexCanvas.width > 1 || vortexCanvas.height > 1)) {
          vortexCanvas.width = 1;
          vortexCanvas.height = 1;
        }
        vortexCanvas.style.visibility = 'hidden';
        vortexCanvas.style.opacity = '0';
      }
      if (bloomHaloEl) {
        bloomHaloEl.style.visibility = 'hidden';
        bloomHaloEl.style.opacity = '0';
      }
      if (cardMorphEl) {
        cardMorphEl.style.visibility = 'hidden';
        cardMorphEl.style.opacity = '0';
      }
      if (sunlitMistEl) {
        sunlitMistEl.style.visibility = 'hidden';
        sunlitMistEl.style.opacity = '0';
      }
      if (fgCanvas) {
        const fgCtx = fgCanvas.getContext('2d');
        fgCtx?.clearRect(0, 0, fgCanvas.width, fgCanvas.height);
        if (getFireTvProfile().isFireTv && (fgCanvas.width > 1 || fgCanvas.height > 1)) {
          fgCanvas.width = 1;
          fgCanvas.height = 1;
        }
      }
    };

    if (!flight) {
      resetSpatialWarpState();
      applyStageCamera(stageRef.current, null);
      resetOverlayHidden();
      return;
    }

    const isSwoop = flight.mode === 'swoop';
    const isScout = flight.mode === 'scout';
    const isLessonDive = flight.mode === 'lesson-dive';
    const isReturnHall = flight.mode === 'return-hall';
    const isPortal = flight.mode === 'portal';
    const destIsSpatialRoom = Boolean(flight.destIsSpatialRoom);
    const sourceIsSpatialRoom = Boolean(flight.sourceIsSpatialRoom);
    const vortexTheme: 'parchment' | 'cosmic' = flight.vortexTheme ?? 'parchment';
    const subjectId: SubjectId = flight.subjectId ?? 'physics';
    const subjectTheme = SUBJECT_ROOM_THEMES[subjectId] ?? SUBJECT_ROOM_THEMES.physics;

    const durationMs = isScout
      ? SCOUT_DURATION_MS
      : isReturnHall
        ? RETURN_HALL_FLIGHT_DURATION_MS
        : isLessonDive
          ? LESSON_DIVE_DURATION_MS
          : isSwoop
            ? SWOOP_DURATION_MS
            : FLIGHT_DURATION_MS;

    // Ensure pre-baked offscreen textures match the exact subject & parchment/cosmic vortex theme
    const desiredBakeKey = `${vortexTheme}:${subjectId}`;
    if (isPortal && bakedKeyRef.current !== desiredBakeKey) {
      ensureOffscreenTunnelTextures();
      bakeHollowWarpTunnelCanvases(
        wallOffscreenRef.current,
        sleeveAOffscreenRef.current,
        sleeveBOffscreenRef.current,
        sleeveCOffscreenRef.current,
        vortexTheme,
        subjectId
      );
      bakedKeyRef.current = desiredBakeKey;
    }

    // Apply dark-obsidian golden-teal portal iris for 3D rooms (and warm cathedral gold portal for Return to Great Hall)
    if (bloomHaloEl) {
      bloomHaloEl.style.background = isReturnHall
        ? 'radial-gradient(circle, rgba(255,248,224,0.96) 0%, rgba(243,201,121,0.84) 36%, rgba(45,212,191,0.36) 66%, rgba(15,11,8,0) 100%)'
        : sourceIsSpatialRoom
          ? `radial-gradient(circle, #02050E 0%, #050D1E 36%, rgba(243,201,121,0.78) 56%, ${hexToRgba(subjectTheme.accentHex, 0.42)} 74%, rgba(2,5,13,0) 100%)`
          : destIsSpatialRoom
            ? `radial-gradient(circle, #060D1E 0%, rgba(243,201,121,0.72) 38%, rgba(45,212,191,0.34) 68%, rgba(2,5,13,0) 100%)`
            : `radial-gradient(circle, ${subjectTheme.skyMid} 0%, ${hexToRgba(subjectTheme.accentHex, 0.72)} 34%, rgba(252,246,235,0.88) 62%, rgba(217,88,38,0) 100%)`;
    }
    if (sunlitMistEl) {
      sunlitMistEl.style.background = isReturnHall
        ? 'radial-gradient(circle at 46% 44%, rgba(255,250,236,1) 0%, rgba(248,225,172,0.99) 46%, rgba(232,192,118,0.98) 80%, rgba(214,166,94,0.98) 100%)'
        : isLessonDive
          ? 'radial-gradient(circle at 50% 48%, rgba(244,236,224,0.94) 0%, rgba(244,236,224,0.98) 58%, #F4ECE0 100%)'
          : destIsSpatialRoom
            ? `radial-gradient(circle at 50% 48%, rgba(5,11,22,0) 0%, rgba(5,11,22,0) 48%, rgba(243,201,121,0.14) 76%, ${hexToRgba(subjectTheme.skyTop, 0.58)} 100%)`
            : 'radial-gradient(circle at 50% 48%, rgba(255,253,248,0) 0%, rgba(255,253,248,0) 34%, rgba(250,244,232,0.56) 68%, rgba(244,236,224,0.88) 100%)';
    }
    if (cardMorphEl) {
      cardMorphEl.style.borderColor =
        isReturnHall
          ? '#F3C979'
          : vortexTheme === 'cosmic' && !isLessonDive
            ? subjectTheme.accentHex
            : '#F3C979';
      cardMorphEl.style.boxShadow = isReturnHall
        ? '0 0 36px rgba(243, 201, 121, 0.92), inset 0 0 28px rgba(45, 212, 191, 0.48)'
        : vortexTheme === 'cosmic' && !isLessonDive
          ? `0 0 32px ${hexToRgba(subjectTheme.accentHex, 0.84)}, inset 0 0 26px ${hexToRgba(subjectTheme.secondaryHex, 0.50)}`
          : `0 0 30px rgba(243, 201, 121, 0.82), inset 0 0 22px ${hexToRgba(subjectTheme.accentHex, 0.36)}`;
    }

    const destSpatialVariant = flight.destSpatialVariant ?? null;
    // Always start with warp bridge cleared so an outgoing 3D room (e.g. Subtopics) stays
    // full-sized and lit while Odie dives into the tapped card! We only prime the bridge
    // once the outgoing stage is completely hidden (rawT >= 0.27), strictly scoped to destSpatialVariant.
    resetSpatialWarpState();

    if (!fgCanvas || !vortexCanvas || !overlayEl) return;
    const fgCtx = fgCanvas.getContext('2d');
    const vortexCtx = vortexCanvas.getContext('2d');
    if (!fgCtx || !vortexCtx) return;

    if (!birdBufferRef.current) {
      const buf = document.createElement('canvas');
      buf.width = 512;
      buf.height = 512;
      birdBufferRef.current = buf;
    }
    const birdBuffer = birdBufferRef.current;
    const birdBufferCtx = birdBuffer.getContext('2d');

    const wallTex = wallOffscreenRef.current;
    const sleeveTexs = [
      sleeveAOffscreenRef.current,
      sleeveBOffscreenRef.current,
      sleeveCOffscreenRef.current,
    ];

    const flightId = flight.id;
    let cancelled = false;
    let rafId = 0;
    let routeCommitted = false;
    let destRoomMounted = !destIsSpatialRoom || !destSpatialVariant;
    let framesSinceCommit = 0;
    let handoverTriggered = false;
    let cachedDestPerch: RectBox | null = null;
    let lastReportedPhase: FlightPhase = 'departing';
    let lastRafTimestamp: number | null = null;
    let elapsedMs = 0;

    // One-way vortex shutdown latch (immediately shut off for tunnel-free swoops & scouting loops)
    let hasEnteredVortex = false;
    let vortexExited = !isPortal;
    let vortexDirty = false;
    let fgDirty = true;
    const lastStageModeRef: { current: StageCameraState['mode'] | null } = {
      current: null,
    };

    const leftTrail: Point2D[] = [];
    const rightTrail: Point2D[] = [];
    let lastTrailSource: 'bird' | 'fp' | null = null;
    const MAX_TRAIL_POINTS = 12;

    overlayEl.style.visibility = 'visible';
    overlayEl.style.opacity = '1';
    overlayEl.dataset.flightPhase = 'departing';
    overlayEl.dataset.flightMode = flight.mode;
    overlayEl.dataset.vortexTheme = vortexTheme;

    const fgDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const vortexDpr = 1;
    let lastVw = 0;
    let lastVh = 0;
    let displayDiameter = 1200;
    let haloDiameter = 520;

    const syncViewportGeometry = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw !== lastVw || vh !== lastVh) {
        lastVw = vw;
        lastVh = vh;

        const fgW = Math.max(1, Math.round(vw * fgDpr));
        const fgH = Math.max(1, Math.round(vh * fgDpr));
        if (fgCanvas.width !== fgW || fgCanvas.height !== fgH) {
          fgCanvas.width = fgW;
          fgCanvas.height = fgH;
        }
        const vW = Math.max(1, Math.round(vw * vortexDpr));
        const vH = Math.max(1, Math.round(vh * vortexDpr));
        if (vortexCanvas.width !== vW || vortexCanvas.height !== vH) {
          vortexCanvas.width = vW;
          vortexCanvas.height = vH;
        }

        const diag = Math.hypot(vw, vh);
        displayDiameter = Math.ceil(diag * 1.72);
        haloDiameter = Math.ceil(diag * 0.62);
        if (bloomHaloEl) {
          bloomHaloEl.style.width = `${haloDiameter}px`;
          bloomHaloEl.style.height = `${haloDiameter}px`;
        }
      }
      fgCtx.setTransform(fgDpr, 0, 0, fgDpr, 0, 0);
      vortexCtx.setTransform(vortexDpr, 0, 0, vortexDpr, 0, 0);
      return { width: vw, height: vh };
    };

    const drawAtProgress = (rawT: number) => {
      const viewport = syncViewportGeometry();

      if (routeCommitted && !cachedDestPerch && !isReturnHall) {
        framesSinceCommit += 1;
        const readyToMeasure = isLessonDive
          ? rawT >= 0.56
          : isSwoop
            ? rawT >= 0.40
            : rawT >= 0.85;
        if (framesSinceCommit >= 2 && readyToMeasure) {
          cachedDestPerch = callbacksRef.current.measureDestPerch();
        }
      }

      const fromSpot = flight.fromSpot ?? 'upper';
      const fromOrigin = flight.fromOrigin;
      const frame = isScout
        ? sampleScoutFlightFrame(rawT, viewport, flight.fromPerch, fromSpot, fromOrigin)
        : isReturnHall
          ? sampleReturnHallFlightFrame(rawT, viewport, flight.fromPerch, fromSpot, fromOrigin)
          : isLessonDive
            ? sampleLessonDiveFlightFrame(
                rawT,
                viewport,
                flight.fromPerch,
                flight.targetCard,
                cachedDestPerch,
                fromSpot,
                fromOrigin
              )
            : isSwoop
              ? sampleSwoopFlightFrame(
                  rawT,
                  viewport,
                  flight.fromPerch,
                  cachedDestPerch,
                  flight.fallbackDestSide ?? 'center',
                  fromSpot,
                  fromOrigin
                )
              : sampleFlightFrame(
                  rawT,
                  viewport,
                  flight.fromPerch,
                  flight.targetCard,
                  cachedDestPerch,
                  fromSpot,
                  fromOrigin,
                  { destIsSpatialRoom, sourceIsSpatialRoom }
                );

      // Stream live 3D camera warp progress ONLY after the outgoing stage is hidden (rawT >= 0.27),
      // strictly scoped to destSpatialVariant so an outgoing Subtopics room is NEVER shrunk into the tunnel!
      if (isPortal && destIsSpatialRoom) {
        if (rawT >= 0.27) {
          const warpProg = frame.spatialWarpProgress ?? (rawT >= 0.845 ? 1 : 0);
          const stillWarping = rawT < 0.855;
          const vpOffX =
            (frame.vanishingPoint.x - viewport.width * 0.5) /
            Math.max(1, viewport.width * 0.5);
          const vpOffY =
            (frame.vanishingPoint.y - viewport.height * 0.5) /
            Math.max(1, viewport.height * 0.5);
          const levelFade = rawT > 0.66 ? Math.max(0, 1 - (rawT - 0.66) / 0.19) : 1;
          setSpatialWarpState(
            stillWarping,
            warpProg,
            frame.vortexBankRad * 0.36 * levelFade,
            vpOffX * levelFade,
            vpOffY * levelFade,
            destSpatialVariant
          );
        } else {
          resetSpatialWarpState();
        }
      }

      // One-way warp tunnel shutdown latch
      if (frame.vortexAlpha > 0.5) {
        hasEnteredVortex = true;
      } else if (hasEnteredVortex && frame.vortexAlpha <= 0.002) {
        vortexExited = true;
      }

      // Confirm the incoming destination 3D room has actually mounted before opening the tunnel mouth
      if (routeCommitted && !destRoomMounted && destSpatialVariant) {
        const mountedEl = stageRef.current?.querySelector(
          `[data-spatial-variant="${destSpatialVariant}"]`
        );
        if (mountedEl) {
          destRoomMounted = true;
        }
      }

      const stageToApply: StageCameraState =
        isPortal && destIsSpatialRoom && frame.stage.mode === 'emerge' && !destRoomMounted
          ? {
              ...frame.stage,
              mode: 'hidden',
              opacity: 0,
            }
          : frame.stage;

      // Synchronize underlying DOM stage (full-bleed 1.0x for 3D spatial rooms!)
      applyStageCamera(stageRef.current, stageToApply, lastStageModeRef);

      // Update phase attribute directly on DOM (zero mid-flight React re-renders)
      if (frame.phase !== lastReportedPhase) {
        lastReportedPhase = frame.phase;
        overlayEl.dataset.flightPhase = frame.phase;
      }

      if (frame.shouldCommitRoute && !routeCommitted) {
        routeCommitted = true;
        callbacksRef.current.onCommitRoute(flightId);
      }

      if (!frame.destPerchEmpty && !handoverTriggered) {
        handoverTriggered = true;
        callbacksRef.current.onPerchHandover(flightId);
      }

      // 1. Composite hollow warp tunnel wall + 3 staggered sleeves onto ONE viewport-sized canvas
      //    (zero 12,000px compositor tiles — constant mobile memory & silky 60fps!)
      if (vortexExited || frame.vortexAlpha <= 0.002) {
        if (vortexDirty) {
          vortexCtx.clearRect(0, 0, viewport.width, viewport.height);
          vortexDirty = false;
        }
        if (vortexCanvas.style.visibility !== 'hidden') {
          vortexCanvas.style.visibility = 'hidden';
          vortexCanvas.style.opacity = '0';
        }
      } else {
        if (vortexCanvas.style.visibility !== 'visible') {
          vortexCanvas.style.visibility = 'visible';
        }
        vortexCanvas.style.opacity = frame.vortexAlpha.toFixed(3);
        vortexCtx.clearRect(0, 0, viewport.width, viewport.height);
        vortexDirty = true;

        const vl = frame.vortexLayers;
        const vpx = frame.vanishingPoint.x;
        const vpy = frame.vanishingPoint.y;
        const halfD = displayDiameter * 0.5;
        const maxVisRadius = Math.hypot(viewport.width, viewport.height) * 0.62;

        const drawCroppedVortexLayer = (
          tex: HTMLCanvasElement,
          scale: number,
          rotateRad: number,
          alpha: number,
          innerClearStop: number
        ) => {
          if (alpha <= 0.004 || scale <= 0.01) return;
          // Once the transparent inner mouth expands past the entire screen, skip drawing completely!
          const innerHoleRadiusPx = innerClearStop * halfD * scale;
          if (innerHoleRadiusPx > maxVisRadius) return;

          const visHalfUnscaled = Math.min(halfD, maxVisRadius / scale);
          const ratio = visHalfUnscaled / halfD;
          const srcHalf = VORTEX_TEX_CENTER * ratio;
          const sx = VORTEX_TEX_CENTER - srcHalf;
          const sy = VORTEX_TEX_CENTER - srcHalf;
          const sSize = srcHalf * 2;
          const dHalf = visHalfUnscaled * scale;

          vortexCtx.save();
          vortexCtx.globalAlpha = alpha;
          vortexCtx.translate(vpx, vpy);
          vortexCtx.rotate(rotateRad);
          vortexCtx.drawImage(tex, sx, sy, sSize, sSize, -dHalf, -dHalf, dHalf * 2, dHalf * 2);
          vortexCtx.restore();
        };

        if (wallTex) {
          drawCroppedVortexLayer(wallTex, vl.wallScale, vl.wallRotateRad, 1, 0.082);
        }
        for (let i = 0; i < 3; i++) {
          const sTex = sleeveTexs[i];
          const sleeve = vl.sleeves[i];
          if (sTex && sleeve) {
            drawCroppedVortexLayer(sTex, sleeve.scale, sleeve.rotateRad, sleeve.alpha, 0.115);
          }
        }
      }

      // 2. Warm luminous portal core sealing the pinhole during t=0.31 swap, then parting
      //    strictly after the destination room is mounted so only destination cards appear!
      if (bloomHaloEl) {
        const holdSeal =
          isPortal && destIsSpatialRoom && routeCommitted && !destRoomMounted;
        const haloAlpha = holdSeal ? 1 : frame.vortexLayers.bloomHaloAlpha;
        if ((vortexExited && !isReturnHall) || haloAlpha <= 0.004) {
          if (bloomHaloEl.style.visibility !== 'hidden') {
            bloomHaloEl.style.visibility = 'hidden';
            bloomHaloEl.style.opacity = '0';
          }
        } else {
          if (bloomHaloEl.style.visibility !== 'visible') {
            bloomHaloEl.style.visibility = 'visible';
          }
          const halfH = haloDiameter * 0.5;
          const hx = (frame.vanishingPoint.x - halfH).toFixed(2);
          const hy = (frame.vanishingPoint.y - halfH).toFixed(2);
          const haloScale = (0.42 + frame.vortexLayers.bloomScale * 0.62).toFixed(4);
          bloomHaloEl.style.transform = `translate3d(${hx}px, ${hy}px, 0) scale(${haloScale})`;
          bloomHaloEl.style.opacity = haloAlpha.toFixed(3);
        }
      }

      // 2B. Tapped-card-to-vortex morph frame (or Lesson card impact / Return-Hall golden portal ring!)
      if (cardMorphEl) {
        const cm = frame.cardMorph;
        if ((!isPortal && !isLessonDive && !isReturnHall) || !cm || cm.alpha <= 0.005) {
          if (cardMorphEl.style.visibility !== 'hidden') {
            cardMorphEl.style.visibility = 'hidden';
            cardMorphEl.style.opacity = '0';
          }
        } else {
          if (cardMorphEl.style.visibility !== 'visible') {
            cardMorphEl.style.visibility = 'visible';
          }
          const left = cm.cx - cm.width * 0.5;
          const top = cm.cy - cm.height * 0.5;
          cardMorphEl.style.width = `${cm.width.toFixed(1)}px`;
          cardMorphEl.style.height = `${cm.height.toFixed(1)}px`;
          cardMorphEl.style.borderRadius = `${cm.radiusPx.toFixed(1)}px`;
          cardMorphEl.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) rotate(${cm.rotateDeg.toFixed(2)}deg)`;
          cardMorphEl.style.opacity = cm.alpha.toFixed(3);
        }
      }

      // 3. Delicate hollow-center rim atmosphere softening the final tunnel exit
      //    (never obscures the approaching destination cards; clears strictly before settle!)
      if (sunlitMistEl) {
        if (frame.sunlitMistAlpha <= 0.002) {
          if (sunlitMistEl.style.visibility !== 'hidden') {
            sunlitMistEl.style.visibility = 'hidden';
            sunlitMistEl.style.opacity = '0';
          }
        } else {
          if (sunlitMistEl.style.visibility !== 'visible') {
            sunlitMistEl.style.visibility = 'visible';
          }
          sunlitMistEl.style.opacity = frame.sunlitMistAlpha.toFixed(3);
        }
      }

      // 4. Ultra-light foreground canvas (ONLY shoulder wings, edge slipstreams & 3D tern!)
      const hasFgWork =
        frame.fpWings.alpha > 0.005 ||
        frame.birdOpacity > 0.005 ||
        (frame.slipstreamAlpha > 0.01 && leftTrail.length > 0);

      if (hasFgWork) {
        fgCtx.globalCompositeOperation = 'source-over';
        fgCtx.clearRect(0, 0, viewport.width, viewport.height);
        fgDirty = true;

        if (frame.slipstreamAlpha > 0.01) {
          const vp = frame.vanishingPoint;
          for (const p of leftTrail) {
            p.x += (p.x - vp.x) * 0.075;
            p.y += (p.y - vp.y) * 0.075 + 2.4;
          }
          for (const p of rightTrail) {
            p.x += (p.x - vp.x) * 0.075;
            p.y += (p.y - vp.y) * 0.075 + 2.4;
          }
          drawWingtipSlipstreams(fgCtx, leftTrail, rightTrail, frame.slipstreamAlpha);
        }

        const fpTips = drawPeripheralShoulderWings(
          fgCtx,
          viewport.width,
          viewport.height,
          frame
        );
        const birdTips = drawMascotTern(fgCtx, frame, birdBuffer, birdBufferCtx, fgDpr);

        const trailSource: 'bird' | 'fp' | null = fpTips
          ? 'fp'
          : birdTips
            ? 'bird'
            : null;
        if (trailSource !== lastTrailSource) {
          leftTrail.length = 0;
          rightTrail.length = 0;
          lastTrailSource = trailSource;
        }

        const activeLeft = fpTips?.leftTip ?? birdTips?.leftWingTip ?? null;
        const activeRight = fpTips?.rightTip ?? birdTips?.rightWingTip ?? null;
        if (activeLeft && activeRight && frame.slipstreamAlpha > 0.01) {
          leftTrail.push({ x: activeLeft.x, y: activeLeft.y });
          rightTrail.push({ x: activeRight.x, y: activeRight.y });
          if (leftTrail.length > MAX_TRAIL_POINTS) leftTrail.shift();
          if (rightTrail.length > MAX_TRAIL_POINTS) rightTrail.shift();
        } else if (leftTrail.length > 0) {
          leftTrail.length = 0;
          rightTrail.length = 0;
        }
      } else if (fgDirty) {
        fgCtx.clearRect(0, 0, viewport.width, viewport.height);
        fgDirty = false;
      }
    };

    const cancelAudio = isScout
      ? playScoutAudioSequence(durationMs, flight.soundMuted)
      : isReturnHall
        ? playReturnHallFlightAudioSequence(durationMs, flight.soundMuted)
        : isLessonDive
          ? playLessonDiveAudioSequence(durationMs, flight.soundMuted)
          : isSwoop
            ? playSwoopAudioSequence(durationMs, flight.soundMuted)
            : playFlightAudioSequence(durationMs, flight.soundMuted);

    drawAtProgress(0);

    let paceTimerId = 0;
    const softwareCpu = isSoftwareRenderer();

    const renderTick = (now: number) => {
      if (cancelled) return;
      const tickStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (lastRafTimestamp === null) {
        lastRafTimestamp = now;
      } else {
        const dt = document.hidden ? 0 : Math.min(450, Math.max(0, now - lastRafTimestamp));
        lastRafTimestamp = now;
        elapsedMs += dt;
      }
      const rawT = Math.min(1, elapsedMs / durationMs);

      drawAtProgress(rawT);

      if (rawT >= 1) {
        resetSpatialWarpState();
        applyStageCamera(stageRef.current, null);
        resetOverlayHidden();
        callbacksRef.current.onComplete(flightId);
        return;
      }

      const costMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - tickStart;
      if (softwareCpu || costMs > 12) {
        paceTimerId = window.setTimeout(() => {
          if (!cancelled) rafId = window.requestAnimationFrame(renderTick);
        }, softwareCpu ? 110 : 32);
      } else {
        rafId = window.requestAnimationFrame(renderTick);
      }
    };

    rafId = window.requestAnimationFrame(renderTick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(paceTimerId);
      cancelAudio();
      resetSpatialWarpState();
      applyStageCamera(stageRef.current, null);
      resetOverlayHidden();
    };
  }, [flight, stageRef]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6000] overflow-hidden"
      style={{ visibility: 'hidden', opacity: 0 }}
    >
      {/* Viewport-clipped hollow warp tunnel canvas compositing pre-baked wall & 3 sleeves */}
      <canvas
        ref={vortexCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ visibility: 'hidden', opacity: 0, willChange: 'opacity' }}
      />

      {/* Illuminated tapped-card border that rounds & expands directly into the swirling vortex */}
      <div
        ref={cardMorphRef}
        className="pointer-events-none absolute left-0 top-0 border-[2.5px]"
        style={{
          visibility: 'hidden',
          opacity: 0,
          willChange: 'transform, opacity',
          background:
            'radial-gradient(circle, rgba(243,201,121,0.12) 0%, rgba(45,212,191,0.08) 65%, rgba(0,0,0,0) 100%)',
        }}
      />

      {/* Luminous portal core sealing the pinhole during route swap, then parting to unveil 3D cards */}
      <div
        ref={bloomHaloRef}
        className="pointer-events-none absolute left-0 top-0 rounded-full"
        style={{
          visibility: 'hidden',
          opacity: 0,
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
          background:
            'radial-gradient(circle, rgba(255,253,248,1) 0%, rgba(252,246,235,0.96) 44%, rgba(217,88,38,0.34) 72%, rgba(217,88,38,0) 100%)',
        }}
      />

      {/* Hollow-center sunlit rim atmosphere softening the tunnel exit without hiding cards */}
      <div
        ref={sunlitMistRef}
        className="pointer-events-none absolute inset-0"
        style={{
          visibility: 'hidden',
          opacity: 0,
          willChange: 'opacity',
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,253,248,0) 0%, rgba(255,253,248,0) 34%, rgba(250,244,232,0.56) 68%, rgba(244,236,224,0.88) 100%)',
        }}
      />

      {/* Ultra-light foreground canvas exclusively for outward shoulder wings & sculpted 3D tern */}
      <canvas
        ref={fgCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
};
