/**
 * Pure, deterministic 3D spatial camera, curved multi-tier 3D card cluster,
 * perspective projection, warp-tunnel emergence synchronization, and
 * Catmull-Rom golden ribbon spline engine for Odyssey's mobile-first 3D VR
 * Subtopics & Lessons rooms.
 *
 * Coordinate convention (Right-Handed Screen-Aligned 3D World):
 *   +X = right, +Y = down, +Z = deeper away from the viewer (into the room)
 *   Camera sits at (camX, camY, camZ) looking toward +Z, rotated by (yaw, pitch).
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SpatialCardPlacement {
  index: number;
  /** World-space center of the floating glass card (px-equivalent world units). */
  x: number;
  y: number;
  z: number;
  /** Angle along the curved wrap-around amphitheater cluster (radians, 0 = straight ahead). */
  arcAngle: number;
  /** Inward-facing card Y rotation so each floating window angles toward the viewer (radians). */
  rotY: number;
  /** Subtle vertical pitch cant matching the card's elevation (radians). */
  rotX: number;
  /** Staggered phase offset (radians) for independent zero-gravity float breathing. */
  floatPhase: number;
  /** Radial depth layer tag (-1 = near foreground, 0 = mid, +1 = deeper plane). */
  depthTier: number;
  /** Elevation lane (0 = upper curved tier, 1 = lower curved tier). */
  tierRow: 0 | 1;
}

export interface SpatialArcLayout {
  cards: SpatialCardPlacement[];
  /** Cylinder radius of the wrap-around room arc. */
  radius: number;
  /** Minimum / maximum valid camera arcAngle bounds (radians). */
  minArcAngle: number;
  maxArcAngle: number;
  /** Dense Catmull-Rom 3D spline samples weaving sequentially behind every card. */
  ribbonPoints: Vec3[];
  /** Normalized progress t ∈ [0..1] along the ribbon for each card anchor. */
  cardRibbonTs: number[];
}

export type SpatialCameraMode = 'emerging' | 'exploring' | 'diving';

export interface ExternalWarpDriver {
  active: boolean;
  progress: number;
  bankRad: number;
  vpOffsetX: number;
  vpOffsetY: number;
}

export interface SpatialCameraState {
  mode: SpatialCameraMode;
  /** Current horizontal angle along the curved card cluster (radians). */
  arcAngle: number;
  targetArcAngle: number;
  arcVelocity: number;

  /** Free vertical look-around pitch offset (radians, + = looking slightly down). */
  lookPitch: number;
  targetLookPitch: number;
  pitchVelocity: number;

  /** Subtle extra horizontal/vertical look offset from phone tilt, warp bank, or ambient breath. */
  presenceYaw: number;
  presencePitch: number;
  /** Subtle horizon roll (radians) during banked warp-tunnel emergence. */
  bankRoll: number;

  /**
   * Physical camera dolly offset along Z:
   *   -95   = default curved-cluster vantage showing 4–6 cards simultaneously on mobile
   *   +185  = pinched in close to inspect a card's live diagram and bevels
   *   -560  = Wide Overview pullback framing the entire constellation
   *   -1720 = Deep warp-tunnel start where the glowing cluster approaches from afar
   */
  dollyZ: number;
  targetDollyZ: number;

  /** True when user toggled 1-tap Wide Overview mode. */
  isOverview: boolean;
  /** True while user finger/pointer is actively dragging the room. */
  isDragging: boolean;
  /** Time accumulated for gentle ambient floating & breathing (seconds). */
  timeSec: number;

  /** Emergence dolly progress [0..1] after exiting Odie's warp tunnel. */
  emergeProgress: number;
  /** True once this camera has been driven by BirdFlightOverlay's external warp tunnel. */
  usedExternalWarp?: boolean;

  /** Scripted 3D Camera Portal Dive into a tapped Lesson card. */
  diveCardIndex: number | null;
  diveProgress: number;
  diveOrigin: { arcAngle: number; lookPitch: number; dollyZ: number } | null;
}

export interface CameraViewBasis {
  /** World-space camera eye position. */
  eye: Vec3;
  /** Total yaw looking into the room (radians). */
  yaw: number;
  /** Total pitch looking into the room (radians). */
  pitch: number;
  /** Horizon bank roll during tunnel emergence (radians). */
  roll: number;
  /** Perspective focal length in CSS pixels. */
  fovPx: number;
  /** Viewport center X/Y in CSS pixels. */
  cx: number;
  cy: number;
}

export interface ProjectedPoint {
  /** Screen-space CSS coordinates. */
  sx: number;
  sy: number;
  /** Camera-space depth (+Z in front of camera). */
  cz: number;
  /** Perspective scale factor (fovPx / cz). */
  scale: number;
  /** True if safely in front of the near clipping plane. */
  visible: boolean;
}

export const WARP_START_DOLLY_Z = -4800;
export const OVERVIEW_DOLLY_Z = -440;
export const CLOSE_DOLLY_Z = -20;
export const MIN_DOLLY_Z = -640;
export const MAX_DOLLY_Z = 220;
export const CARD_DIVE_DURATION_MS = 650;
export const ROOM_EMERGE_DURATION_MS = 900;

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dtSec: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * Math.max(0, dtSec)));
}

export function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function isCompactLandscapeViewport(viewportWidth: number, viewportHeight: number): boolean {
  return viewportWidth > viewportHeight && viewportHeight <= 500 && viewportWidth <= 1024;
}

function isMediumLandscapeViewport(viewportWidth: number, viewportHeight: number): boolean {
  return (
    viewportWidth > viewportHeight &&
    !isCompactLandscapeViewport(viewportWidth, viewportHeight) &&
    (viewportHeight <= 660 || viewportWidth <= 1180)
  );
}

/**
 * Title-first thick sculptural 3D glass tablet dimensions calibrated so ALL cards up to 8
 * sit comfortably on portrait phones (390x660 / 390x844), horizontal phones (844x390 / 932x430),
 * 16:9 TV / medium landscape viewports (960x540 Fire TV), and desktop viewports with 100% unclipped titles.
 */
export function getSpatialCardDimensions(
  viewportWidth: number,
  viewportHeight: number,
  _variant: 'subtopics' | 'lessons' = 'subtopics'
): { width: number; height: number } {
  const isCompactPortrait = viewportWidth <= 520;
  if (isCompactPortrait) {
    const width = clamp(Math.round(viewportWidth * 0.425), 152, 174);
    const height = clamp(Math.round(viewportHeight * 0.156), 102, 128);
    return { width, height };
  }
  if (isCompactLandscapeViewport(viewportWidth, viewportHeight)) {
    const width = clamp(Math.round(viewportWidth * 0.192), 156, 180);
    const height = clamp(Math.round(viewportHeight * 0.272), 100, 118);
    return { width, height };
  }
  if (isMediumLandscapeViewport(viewportWidth, viewportHeight)) {
    const width = clamp(Math.round(viewportWidth * 0.172), 156, 174);
    const height = clamp(Math.round(viewportHeight * 0.215), 104, 122);
    return { width, height };
  }
  const width = clamp(Math.round(viewportWidth * 0.175), 186, 224);
  const height = clamp(Math.round(viewportHeight * 0.19), 126, 152);
  return { width, height };
}

/**
 * Evaluates a smooth Catmull-Rom 3D spline through an ordered list of world points.
 */
export function sampleCatmullRomSpline(
  anchors: readonly Vec3[],
  subdivisionsPerSegment = 14
): Vec3[] {
  if (anchors.length === 0) return [];
  if (anchors.length === 1) return [{ ...anchors[0] }];

  const out: Vec3[] = [];
  const n = anchors.length;

  for (let i = 0; i < n - 1; i++) {
    const p0 = anchors[Math.max(0, i - 1)];
    const p1 = anchors[i];
    const p2 = anchors[i + 1];
    const p3 = anchors[Math.min(n - 1, i + 2)];

    const steps = subdivisionsPerSegment;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;

      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      const z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);

      out.push({ x, y, z });
    }
  }

  out.push({ ...anchors[n - 1] });
  return out;
}

const ORGANIC_DEPTH_PATTERN = [-0.92, 0.58, 0.34, -0.78, 0.86, -0.44, -0.82, 0.52, -0.56, 0.72, -0.25] as const;

/**
 * Generates an Organic 3D Floating Constellation calibrated so:
 *   • ALL cards up to 8 (`count <= 8`) are simultaneously visible on arrival with zero overlap
 *     and generous breathing room across both 390×660 (Safari chrome) and 390×844 phones
 *   • When `count > 8` (9–11 lessons), the first 8 cards fill the opening constellation and
 *     cards 9–11 float in a connected rightward 3D cluster you smoothly pan over to inspect
 *   • Staggered near/mid/far Z depths & inward cants seat every thick glass tablet naturally
 *     inside the painted 3D room world
 */
export function buildSpatialArcLayout(
  count: number,
  options: {
    viewportWidth?: number;
    viewportHeight?: number;
    variant?: 'subtopics' | 'lessons';
  } = {}
): SpatialArcLayout {
  const safeCount = Math.max(1, Math.floor(count));
  const vw = options.viewportWidth ?? 390;
  const vh = options.viewportHeight ?? 844;
  const variant = options.variant ?? 'subtopics';
  const isCompactPortrait = vw <= 520;
  const isCompactLandscape = !isCompactPortrait && isCompactLandscapeViewport(vw, vh);
  const isMediumLandscape =
    !isCompactPortrait && !isCompactLandscape && isMediumLandscapeViewport(vw, vh);
  const cardDims = getSpatialCardDimensions(vw, vh, variant);

  const radius = isCompactPortrait
    ? Math.max(660, vw * 1.72)
    : isCompactLandscape
      ? clamp(Math.round(vw * 0.88), 720, 820)
      : isMediumLandscape
        ? clamp(Math.round(vw * 0.84), 760, 860)
        : Math.min(880, Math.max(700, vw * 0.64));
  const fovPx = isCompactPortrait
    ? Math.max(590, vw * 1.62)
    : isCompactLandscape
      ? clamp(Math.round(Math.min(vw * 0.78, vh * 1.68)), 600, 720)
      : isMediumLandscape
        ? clamp(Math.round(Math.min(vw * 0.76, vh * 1.35)), 640, 740)
        : Math.max(760, Math.min(vw, vh) * 1.15);
  const baseScale = fovPx / (radius - CLOSE_DOLLY_Z);

  const primaryCount = Math.min(safeCount, 8);
  const overflowCount = Math.max(0, safeCount - 8);
  const radialDepthAmp = isCompactPortrait
    ? 52
    : isCompactLandscape
      ? 30
      : isMediumLandscape
        ? 34
        : 70;

  const cards: SpatialCardPlacement[] = [];
  const ribbonAnchors: Vec3[] = [];
  const cardRibbonTs: number[] = [];

  if (isCompactPortrait) {
    // Portrait phone: organic 2-column × (1..4)-row floating constellation for up to 8 cards
    const rows = Math.max(1, Math.ceil(primaryCount / 2));
    // Leave generous clear margins below top HUD (~62px) and above bottom dock (~76px)
    const safeVerticalPx = Math.max(350, vh - (rows >= 4 ? 174 : 158));
    const safeVerticalWorld = safeVerticalPx / baseScale;
    const minRowStep = cardDims.height * (rows >= 4 ? 1.07 : 1.18);
    const maxRowStep = rows >= 4 ? 154 : 172;
    const rowStepY =
      rows === 1
        ? 0
        : clamp(
            (safeVerticalWorld - cardDims.height * 0.98) / Math.max(1, rows - 0.92),
            minRowStep,
            maxRowStep
          );

    const colHalfAngle = clamp((cardDims.width * 0.618) / radius, 0.146, 0.168);

    for (let i = 0; i < safeCount; i++) {
      const depthTier = ORGANIC_DEPTH_PATTERN[i % ORGANIC_DEPTH_PATTERN.length];
      const r = radius + depthTier * radialDepthAmp;

      let arcAngle: number;
      let y: number;
      let tierRow: 0 | 1;

      if (i < primaryCount) {
        const row = Math.floor(i / 2);
        const col = i % 2;
        const isLoneBottomCard = primaryCount % 2 === 1 && i === primaryCount - 1;
        tierRow = (row % 2) as 0 | 1;

        const baseAngle = isLoneBottomCard
          ? -0.012
          : col === 0
            ? -colHalfAngle
            : colHalfAngle;
        const organicAngleDrift = isLoneBottomCard
          ? 0
          : Math.cos(row * 1.45 + col * 1.1 + (variant === 'lessons' ? 0.35 : 0)) * 0.008;
        arcAngle = baseAngle + organicAngleDrift;

        const centeredRow = row - (rows - 1) * 0.5;
        // Consistent gentle column offset keeps vertical spacing between stacked cards even & airy!
        const colStaggerY = isLoneBottomCard
          ? -4
          : col === 0
            ? rows >= 4
              ? -5
              : -9
            : rows >= 4
              ? 5
              : 9;
        const centerLiftY = rows >= 4 ? -9 : -4;
        y = centeredRow * rowStepY + colStaggerY + centerLiftY;
      } else {
        // Rightward floating extension cluster for cards 9–11 (discoverable via smooth thumb pan)
        const extIdx = i - 8;
        tierRow = (extIdx % 2) as 0 | 1;
        const extStepY = clamp(cardDims.height * 1.22, 130, 158);
        const centeredExt = extIdx - (overflowCount - 1) * 0.5;
        arcAngle = colHalfAngle * 3.16 + (extIdx % 2 === 1 ? 0.042 : -0.012);
        y = centeredExt * extStepY - 4;
      }

      const x = Math.sin(arcAngle) * r;
      const z = Math.cos(arcAngle) * r;

      // Subtle inward gallery cant so physical 3D glass slab side walls catch the room's rim light!
      const rotY = clamp(-arcAngle * 1.15 + (i % 2 === 0 ? 0.035 : -0.035), -0.34, 0.34);
      const rotX = clamp((y / Math.max(320, vh)) * 0.22, -0.14, 0.14);

      cards.push({
        index: i,
        x,
        y,
        z,
        arcAngle,
        rotY,
        rotX,
        floatPhase: i * 1.18,
        depthTier,
        tierRow,
      });

      const ribbonR = r + 42;
      ribbonAnchors.push({
        x: Math.sin(arcAngle) * ribbonR,
        y: y + (i % 2 === 0 ? 10 : -10),
        z: Math.cos(arcAngle) * ribbonR,
      });
      cardRibbonTs.push(safeCount > 1 ? i / (safeCount - 1) : 0.5);
    }
  } else {
    // Wide desktop / tablet, 16:9 TV (960x540), & compact landscape phone: sweeping 2-row × (3..4)-column organic constellation
    const cols = primaryCount <= 3 ? primaryCount : primaryCount <= 6 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(primaryCount / cols));
    const rowDriftAmp = isCompactLandscape ? 5 : isMediumLandscape ? 4 : 12;
    const rowAngleShift = isCompactLandscape || isMediumLandscape ? 0.012 : 0.03;

    const rawColAngleStep = isCompactLandscape
      ? clamp((cardDims.width * 1.12) / radius, 0.215, 0.246)
      : isMediumLandscape
        ? clamp((cardDims.width * 1.28) / radius, 0.245, 0.272)
        : clamp((cardDims.width * 1.18) / radius, 0.26, 0.34);

    let colAngleStep = rawColAngleStep;
    if (!isCompactLandscape && cols > 1) {
      // Guarantee outer foreground cards (at rMin = radius - radialDepthAmp) project strictly inside TV overscan safe margins
      const safeMarginX = Math.max(44, Math.round(vw * 0.048));
      const maxHalfScreenPx = Math.max(160, vw * 0.5 - safeMarginX);
      const rNear = Math.max(420, radius - radialDepthAmp);
      const scaleNear = fovPx / Math.max(240, rNear * 0.91 - CLOSE_DOLLY_Z);
      const maxSinOuter = (maxHalfScreenPx / scaleNear - cardDims.width * 0.5) / rNear;
      const maxOuterAngle = Math.asin(clamp(maxSinOuter, 0.16, 0.78));
      const halfColSpan = Math.max(0.5, (cols - 1) * 0.5);
      const maxSafeStep = Math.max(0.18, (maxOuterAngle - rowAngleShift) / halfColSpan);
      colAngleStep = Math.min(rawColAngleStep, maxSafeStep);
    }

    const rowStepY =
      rows === 1
        ? 0
        : isCompactLandscape
          ? clamp(cardDims.height * 1.24, 122, 146)
          : isMediumLandscape
            ? clamp(cardDims.height * 1.26, 136, 156)
            : clamp(cardDims.height * 1.32, 168, 210);

    for (let i = 0; i < safeCount; i++) {
      const depthTier = ORGANIC_DEPTH_PATTERN[i % ORGANIC_DEPTH_PATTERN.length];
      const r = radius + depthTier * radialDepthAmp;

      let arcAngle: number;
      let y: number;
      let tierRow: 0 | 1;

      if (i < primaryCount) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const itemsInRow = row === rows - 1 ? primaryCount - row * cols : cols;
        const centeredCol = col - (itemsInRow - 1) * 0.5;
        tierRow = (row % 2) as 0 | 1;
        arcAngle = centeredCol * colAngleStep + (row === 1 ? rowAngleShift : -rowAngleShift * 0.65);
        y = (row - (rows - 1) * 0.5) * rowStepY + Math.sin(i * 1.5) * rowDriftAmp;
      } else {
        const extIdx = i - 8;
        tierRow = (extIdx % 2) as 0 | 1;
        const extCol = Math.floor(extIdx / 2);
        const extRow = extIdx % 2;
        arcAngle = ((cols - 1) * 0.5 + 1.08 + extCol) * colAngleStep;
        y = (extRow - 0.5) * rowStepY + Math.sin(extIdx * 1.7) * rowDriftAmp;
      }

      const x = Math.sin(arcAngle) * r;
      const z = Math.cos(arcAngle) * r;
      const rotY = clamp(-arcAngle * 0.92, -0.44, 0.44);
      const rotX = clamp((y / Math.max(360, vh)) * 0.2, -0.14, 0.14);

      cards.push({
        index: i,
        x,
        y,
        z,
        arcAngle,
        rotY,
        rotX,
        floatPhase: i * 1.18,
        depthTier,
        tierRow,
      });

      const ribbonR = r + 48;
      ribbonAnchors.push({
        x: Math.sin(arcAngle) * ribbonR,
        y: y + (tierRow === 0 ? 14 : -14),
        z: Math.cos(arcAngle) * ribbonR,
      });
      cardRibbonTs.push(safeCount > 1 ? i / (safeCount - 1) : 0.5);
    }
  }

  // Graceful golden ribbon lead-in & lead-out tails sweeping into room depth
  const fullAnchors: Vec3[] = [];
  if (cards.length >= 2) {
    const first = cards[0];
    const last = cards[cards.length - 1];
    fullAnchors.push({
      x: Math.sin(first.arcAngle - 0.26) * (radius + 200),
      y: first.y - 36,
      z: Math.cos(first.arcAngle - 0.26) * (radius + 200),
    });
    fullAnchors.push(...ribbonAnchors);
    fullAnchors.push({
      x: Math.sin(last.arcAngle + 0.28) * (radius + 210),
      y: last.y + 38,
      z: Math.cos(last.arcAngle + 0.28) * (radius + 210),
    });
  } else {
    fullAnchors.push(...ribbonAnchors);
  }

  const ribbonPoints = sampleCatmullRomSpline(fullAnchors, 12);

  // Give generous free room-exploration pan freedom even when all <= 8 cards fit at once,
  // and extend maxArcAngle smoothly rightward whenever 9–11 cards are present!
  const cardMinAngle = cards.reduce((m, c) => Math.min(m, c.arcAngle), 0);
  const cardMaxAngle = cards.reduce((m, c) => Math.max(m, c.arcAngle), 0);
  const minArcAngle = Math.min(-0.28, cardMinAngle - 0.12);
  const maxArcAngle = overflowCount > 0 ? Math.max(0.56, cardMaxAngle + 0.12) : Math.max(0.28, cardMaxAngle + 0.12);

  return {
    cards,
    radius,
    minArcAngle,
    maxArcAngle,
    ribbonPoints,
    cardRibbonTs,
  };
}

/**
 * Computes arrival camera framing: centered cleanly on the entire organic 3D constellation
 * so all <= 8 cards appear simultaneously with generous surrounding room architecture!
 */
function resolveClusterArrivalAngle(
  layout: SpatialArcLayout,
  cardIndex: number
): number {
  if (layout.cards.length <= 8) {
    return 0;
  }
  // For 9–11 cards: if initialFocusIndex is inside the opening 8, frame all 8 cleanly at center;
  // if the user's "Up next" lesson is card 9–11, pan smoothly right toward it!
  if (cardIndex < 8) {
    return 0.02;
  }
  const safeIdx = clamp(cardIndex, 0, layout.cards.length - 1);
  return clamp(layout.cards[safeIdx]?.arcAngle ?? 0, layout.minArcAngle, layout.maxArcAngle);
}

/**
 * Creates initial spatial camera state framing the organic 3D constellation.
 */
export function createSpatialCameraState(
  layout: SpatialArcLayout,
  initialCardIndex = 0,
  startEmerging = true,
  startFromDeepWarp = false
): SpatialCameraState {
  const initialAngle = startEmerging
    ? resolveClusterArrivalAngle(layout, initialCardIndex)
    : layout.cards[clamp(initialCardIndex, 0, Math.max(0, layout.cards.length - 1))]
        ?.arcAngle ?? 0;

  return {
    mode: startEmerging ? 'emerging' : 'exploring',
    arcAngle: initialAngle,
    targetArcAngle: initialAngle,
    arcVelocity: 0,

    lookPitch: 0,
    targetLookPitch: 0,
    pitchVelocity: 0,

    presenceYaw: 0,
    presencePitch: 0,
    bankRoll: 0,

    dollyZ: startFromDeepWarp
      ? WARP_START_DOLLY_Z
      : startEmerging
        ? -540
        : CLOSE_DOLLY_Z,
    targetDollyZ: CLOSE_DOLLY_Z,

    isOverview: false,
    isDragging: false,
    timeSec: 0,

    emergeProgress: startEmerging ? 0 : 1,
    usedExternalWarp: startFromDeepWarp,
    diveCardIndex: null,
    diveProgress: 0,
    diveOrigin: null,
  };
}

/**
 * Finds the index of the card closest to the camera's current 2D gaze `(angle, pitch)`.
 */
export function findNearestCardIndex(
  layout: SpatialArcLayout,
  angle: number,
  pitch = 0
): number {
  if (layout.cards.length === 0) return 0;
  let bestIdx = 0;
  let bestDist = Infinity;
  const invR = 1 / Math.max(320, layout.radius);
  for (let i = 0; i < layout.cards.length; i++) {
    const c = layout.cards[i];
    const da = c.arcAngle - angle;
    const dp = c.y * invR - pitch;
    const d = da * da + dp * dp * 0.72;
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Smoothly focuses the camera onto a specific card index.
 */
export function focusSpatialCard(
  cam: SpatialCameraState,
  layout: SpatialArcLayout,
  cardIndex: number,
  exitOverview = true
): void {
  if (cam.mode === 'diving') return;
  const safeIdx = clamp(cardIndex, 0, Math.max(0, layout.cards.length - 1));
  const card = layout.cards[safeIdx];
  if (!card) return;
  cam.targetArcAngle = clamp(card.arcAngle, layout.minArcAngle, layout.maxArcAngle);
  cam.targetLookPitch = clamp(card.y / Math.max(680, layout.radius * 1.15), -0.22, 0.22);
  cam.arcVelocity = 0;
  cam.pitchVelocity = 0;
  if (exitOverview) {
    cam.isOverview = false;
    cam.targetDollyZ = CLOSE_DOLLY_Z;
  }
}

/**
 * Toggles between constellation distance and Wide Overview pullback.
 */
export function toggleSpatialOverview(
  cam: SpatialCameraState,
  layout: SpatialArcLayout
): void {
  if (cam.mode === 'diving') return;
  cam.isOverview = !cam.isOverview;
  cam.targetDollyZ = cam.isOverview ? OVERVIEW_DOLLY_Z : CLOSE_DOLLY_Z;
  if (cam.isOverview) {
    const midAngle =
      layout.cards.length > 8
        ? (layout.cards[0].arcAngle + layout.cards[layout.cards.length - 1].arcAngle) * 0.5
        : 0;
    cam.targetArcAngle = lerp(cam.targetArcAngle, midAngle, 0.8);
    cam.targetLookPitch = 0;
  } else {
    cam.targetArcAngle = layout.cards.length <= 8 ? 0 : clamp(cam.arcAngle, 0, layout.maxArcAngle);
    cam.targetLookPitch = 0;
  }
}

/**
 * Triggers the smooth 650ms 3D Camera Portal Dive straight through a tapped Lesson card.
 */
export function startCardDiveTransition(
  cam: SpatialCameraState,
  layout: SpatialArcLayout,
  cardIndex: number
): void {
  const safeIdx = clamp(cardIndex, 0, Math.max(0, layout.cards.length - 1));
  cam.mode = 'diving';
  cam.diveCardIndex = safeIdx;
  cam.diveProgress = 0;
  cam.isDragging = false;
  cam.arcVelocity = 0;
  cam.pitchVelocity = 0;
  cam.diveOrigin = {
    arcAngle: cam.arcAngle,
    lookPitch: cam.lookPitch,
    dollyZ: cam.dollyZ,
  };
}

/**
 * Advances camera kinematics, inertia, continuous perspective-matched warp-tunnel approach,
 * or 3D card-dive transition by `dtMs` milliseconds.
 */
export function stepSpatialCamera(
  cam: SpatialCameraState,
  layout: SpatialArcLayout,
  dtMs: number,
  options: {
    reducedMotion?: boolean;
    gazeTargetX?: number;
    gazeTargetY?: number;
    externalWarp?: ExternalWarpDriver;
  } = {}
): {
  activeCardIndex: number;
  diveComplete: boolean;
  diveFadeAlpha: number;
} {
  const safeDtMs = clamp(dtMs, 0, 64);
  const dt = safeDtMs / 1000;
  const reduced = Boolean(options.reducedMotion);

  if (!reduced) {
    cam.timeSec += dt;
  }

  // Subtle handheld VR presence parallax (phone tilt / gaze; ZERO idle horizontal yaw drift
  // so 3D floating cards never snap or slide leftward at the end of warp arrival)
  const breathYaw = 0;
  const breathPitch = reduced ? 0 : Math.sin(cam.timeSec * 0.42) * 0.004;
  const gx = clamp(options.gazeTargetX ?? 0, -1, 1);
  const gy = clamp(options.gazeTargetY ?? 0, -1, 1);

  // Mode 0: Continuous Perspective-Matched Warp-Tunnel Approach driven by BirdFlightOverlay
  // Cards start very tiny (~13.8% scale) deep inside the dark tunnel mouth and enlarge smoothly
  // in exact 1:1 optical lockstep with the widening dark tunnel aperture!
  const extWarp = options.externalWarp;
  if (extWarp && extWarp.active && cam.mode !== 'diving') {
    const p = clamp(extWarp.progress, 0, 1);
    cam.mode = 'emerging';
    cam.usedExternalWarp = true;
    cam.emergeProgress = p;
    const scaleRatio = Math.pow(7.4, p - 1); // 0.135 at p=0 (tiny!) -> 1.00 at p=1 (full size!)
    const distEnd = Math.max(320, layout.radius - cam.targetDollyZ);
    const currentDist = distEnd / scaleRatio;
    cam.dollyZ = clamp(layout.radius - currentDist, WARP_START_DOLLY_Z, cam.targetDollyZ);
    cam.arcAngle = damp(cam.arcAngle, cam.targetArcAngle, 12, dt);
    cam.lookPitch = damp(cam.lookPitch, 0, 12, dt);
    cam.presenceYaw = extWarp.vpOffsetX * 0.12;
    cam.presencePitch = extWarp.vpOffsetY * 0.08;
    cam.bankRoll = extWarp.bankRad;
    return {
      activeCardIndex: findNearestCardIndex(layout, cam.arcAngle, cam.lookPitch),
      diveComplete: false,
      diveFadeAlpha: 0,
    };
  }

  // Seamless handoff from external warp into interactive exploration:
  // Never fall into Mode 1's lerp(-540, targetDollyZ, easeOutCubic(emergeProgress))
  // which would snap dollyZ forward on the first post-warp frame!
  if (cam.mode === 'emerging' && cam.usedExternalWarp) {
    cam.mode = 'exploring';
    cam.emergeProgress = 1;
  }

  cam.presenceYaw = damp(cam.presenceYaw, gx * 0.085 + breathYaw, 6.5, dt);
  cam.presencePitch = damp(cam.presencePitch, gy * 0.06 + breathPitch, 6.5, dt);
  cam.bankRoll = damp(cam.bankRoll, 0, 9.5, dt);

  // Mode 1: Smooth arrival emergence dolly (only when entered directly without external warp overlay)
  if (cam.mode === 'emerging') {
    if (reduced) {
      cam.emergeProgress = 1;
      cam.dollyZ = cam.targetDollyZ;
      cam.mode = 'exploring';
    } else {
      cam.emergeProgress = clamp(
        cam.emergeProgress + safeDtMs / ROOM_EMERGE_DURATION_MS,
        0,
        1
      );
      const e = easeOutCubic(cam.emergeProgress);
      cam.dollyZ = lerp(-540, cam.targetDollyZ, e);
      cam.arcAngle = damp(cam.arcAngle, cam.targetArcAngle, 9, dt);
      cam.lookPitch = damp(cam.lookPitch, cam.targetLookPitch, 9, dt);
      if (cam.emergeProgress >= 1) {
        cam.mode = 'exploring';
      }
    }
    return {
      activeCardIndex: findNearestCardIndex(layout, cam.arcAngle, cam.lookPitch),
      diveComplete: false,
      diveFadeAlpha: 0,
    };
  }

  // Mode 2: 3D Camera Portal Dive straight through a tapped Lesson card
  if (cam.mode === 'diving' && cam.diveCardIndex !== null && cam.diveOrigin) {
    const card = layout.cards[cam.diveCardIndex];
    if (reduced) {
      cam.diveProgress = 1;
    } else {
      cam.diveProgress = clamp(
        cam.diveProgress + safeDtMs / CARD_DIVE_DURATION_MS,
        0,
        1
      );
    }
    const e = easeInOutCubic(cam.diveProgress);
    if (card) {
      cam.arcAngle = lerp(cam.diveOrigin.arcAngle, card.arcAngle, e);
      const targetPitch = clamp(card.y / Math.max(440, layout.radius), -0.24, 0.24);
      cam.lookPitch = lerp(cam.diveOrigin.lookPitch, targetPitch, e);
      const diveGoalZ = layout.radius * 0.84;
      cam.dollyZ = lerp(cam.diveOrigin.dollyZ, diveGoalZ, Math.pow(e, 1.35));
    }
    const diveFadeAlpha = clamp((cam.diveProgress - 0.58) / 0.38, 0, 1);
    return {
      activeCardIndex: cam.diveCardIndex,
      diveComplete: cam.diveProgress >= 1,
      diveFadeAlpha,
    };
  }

  // Mode 3: Free 2D thumb pan + pinch zoom with silky momentum & soft elastic bounds
  const overscrollPad = 0.26;
  if (!cam.isDragging) {
    if (Math.abs(cam.arcVelocity) > 0.002) {
      cam.targetArcAngle += cam.arcVelocity * dt;
      cam.arcVelocity *= Math.exp(-4.8 * dt);

      if (cam.targetArcAngle < layout.minArcAngle) {
        cam.targetArcAngle = damp(cam.targetArcAngle, layout.minArcAngle, 12, dt);
        cam.arcVelocity *= 0.65;
      } else if (cam.targetArcAngle > layout.maxArcAngle) {
        cam.targetArcAngle = damp(cam.targetArcAngle, layout.maxArcAngle, 12, dt);
        cam.arcVelocity *= 0.65;
      }
    } else {
      cam.arcVelocity = 0;
      cam.targetArcAngle = clamp(
        cam.targetArcAngle,
        layout.minArcAngle,
        layout.maxArcAngle
      );
    }

    if (Math.abs(cam.pitchVelocity) > 0.002) {
      cam.targetLookPitch += cam.pitchVelocity * dt;
      cam.pitchVelocity *= Math.exp(-5.6 * dt);
    } else {
      cam.pitchVelocity = 0;
      // Softly relax extreme vertical tilt back toward comfortable reading pitch
      if (Math.abs(cam.targetLookPitch) > 0.24) {
        cam.targetLookPitch = damp(
          cam.targetLookPitch,
          Math.sign(cam.targetLookPitch) * 0.24,
          4.5,
          dt
        );
      }
    }
    cam.targetLookPitch = clamp(cam.targetLookPitch, -0.34, 0.34);
  } else {
    cam.targetArcAngle = clamp(
      cam.targetArcAngle,
      layout.minArcAngle - overscrollPad,
      layout.maxArcAngle + overscrollPad
    );
    cam.targetLookPitch = clamp(cam.targetLookPitch, -0.38, 0.38);
  }

  cam.targetDollyZ = clamp(cam.targetDollyZ, MIN_DOLLY_Z, MAX_DOLLY_Z);
  cam.isOverview = cam.targetDollyZ <= -360;

  const followLambda = cam.isDragging ? 22 : 10.5;
  cam.arcAngle = damp(cam.arcAngle, cam.targetArcAngle, followLambda, dt);
  cam.lookPitch = damp(cam.lookPitch, cam.targetLookPitch, followLambda, dt);
  cam.dollyZ = damp(cam.dollyZ, cam.targetDollyZ, 9.5, dt);

  return {
    activeCardIndex: findNearestCardIndex(layout, cam.arcAngle, cam.lookPitch),
    diveComplete: false,
    diveFadeAlpha: 0,
  };
}

/**
 * Builds the unified camera basis shared by BOTH the 3D volumetric room canvas
 * and the 3D sculptural DOM cards so every pixel aligns in exact registration.
 */
export function buildCameraViewBasis(
  cam: SpatialCameraState,
  _layout: SpatialArcLayout,
  viewportWidth: number,
  viewportHeight: number
): CameraViewBasis {
  const yaw = cam.arcAngle + cam.presenceYaw;
  const pitch = cam.lookPitch + cam.presencePitch;

  const dolly = cam.dollyZ;
  const eye: Vec3 = {
    x: Math.sin(yaw) * dolly,
    y: Math.sin(pitch) * dolly * 0.42,
    z: Math.cos(yaw) * dolly,
  };

  const isCompactLandscape =
    viewportWidth > 520 && isCompactLandscapeViewport(viewportWidth, viewportHeight);
  const isMediumLandscape =
    viewportWidth > 520 &&
    !isCompactLandscape &&
    isMediumLandscapeViewport(viewportWidth, viewportHeight);

  const fovPx =
    viewportWidth <= 520
      ? Math.max(590, viewportWidth * 1.62)
      : isCompactLandscape
        ? clamp(Math.round(Math.min(viewportWidth * 0.78, viewportHeight * 1.68)), 600, 720)
        : isMediumLandscape
          ? clamp(Math.round(Math.min(viewportWidth * 0.76, viewportHeight * 1.35)), 640, 740)
          : Math.max(760, Math.min(viewportWidth, viewportHeight) * 1.15);

  return {
    eye,
    yaw,
    pitch,
    roll: cam.bankRoll,
    fovPx,
    // Slightly shift horizontal center left in compact phone landscape to leave clean clearance for right-edge scroll wheel
    cx: isCompactLandscape ? viewportWidth * 0.478 : viewportWidth * 0.5,
    cy: viewportHeight * 0.495,
  };
}

/**
 * Projects any 3D world-space coordinate `(wx, wy, wz)` through `basis` into screen CSS pixels.
 */
export function projectWorldPoint(
  world: Vec3,
  basis: CameraViewBasis,
  nearPlane = 65
): ProjectedPoint {
  const dx = world.x - basis.eye.x;
  const dy = world.y - basis.eye.y;
  const dz = world.z - basis.eye.z;

  const cosY = Math.cos(-basis.yaw);
  const sinY = Math.sin(-basis.yaw);
  const rx = dx * cosY + dz * sinY;
  const rz1 = -dx * sinY + dz * cosY;

  const cosP = Math.cos(-basis.pitch);
  const sinP = Math.sin(-basis.pitch);
  const ry1 = dy * cosP - rz1 * sinP;
  const cz = dy * sinP + rz1 * cosP;

  if (cz <= nearPlane) {
    return {
      sx: basis.cx,
      sy: basis.cy,
      cz,
      scale: 0,
      visible: false,
    };
  }

  let rxFinal = rx;
  let ryFinal = ry1;
  if (Math.abs(basis.roll) > 1e-4) {
    const cosR = Math.cos(basis.roll);
    const sinR = Math.sin(basis.roll);
    rxFinal = rx * cosR - ry1 * sinR;
    ryFinal = rx * sinR + ry1 * cosR;
  }

  const scale = basis.fovPx / cz;
  return {
    sx: basis.cx + rxFinal * scale,
    sy: basis.cy + ryFinal * scale,
    cz,
    scale,
    visible: true,
  };
}

/**
 * Counts how many cards from `layout` visibly intersect the active viewport frame
 * (used for regression-testing the 4–6 multi-card mobile FOV requirement).
 */
export function countVisibleCardsInViewport(
  layout: SpatialArcLayout,
  basis: CameraViewBasis,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number,
  viewportHeight: number
): number {
  let count = 0;
  for (const card of layout.cards) {
    const proj = projectWorldPoint(card, basis, 55);
    if (!proj.visible) continue;
    const halfW = cardWidth * proj.scale * 0.5;
    const halfH = cardHeight * proj.scale * 0.5;
    const overlapsX = proj.sx + halfW > 12 && proj.sx - halfW < viewportWidth - 12;
    const overlapsY = proj.sy + halfH > 40 && proj.sy - halfH < viewportHeight - 40;
    if (overlapsX && overlapsY) {
      count += 1;
    }
  }
  return count;
}

export interface SpatialGridStepResult {
  nextIndex: number;
  boundary: 'top' | 'bottom' | null;
}

/**
 * Returns the primary grid column count used by `buildSpatialArcLayout`.
 */
export function getSpatialGridColumns(count: number, isCompactPortrait = false): number {
  const primaryCount = Math.min(Math.max(1, Math.floor(count)), 8);
  if (isCompactPortrait) return primaryCount <= 1 ? 1 : 2;
  return primaryCount <= 3 ? primaryCount : primaryCount <= 6 ? 3 : 4;
}

/**
 * Deterministic 4-way D-pad / keyboard focus stepping across the 2-row floating constellation
 * (including 9–11 overflow clusters, top HUD boundary exit on Up, and bottom dock exit on Down).
 */
export function stepSpatialGridFocus(
  currentIndex: number,
  count: number,
  cols: number,
  direction: 'left' | 'right' | 'up' | 'down'
): SpatialGridStepResult {
  const safeCount = Math.max(1, Math.floor(count));
  const safeCols = Math.max(1, Math.floor(cols));
  const curIdx = clamp(Math.floor(currentIndex), 0, safeCount - 1);

  const coords: Array<{ index: number; row: number; col: number }> = [];
  for (let i = 0; i < safeCount; i++) {
    if (i < 8) {
      coords.push({
        index: i,
        row: Math.floor(i / safeCols),
        col: i % safeCols,
      });
    } else {
      const extIdx = i - 8;
      if (safeCols <= 2) {
        coords.push({ index: i, row: extIdx, col: safeCols });
      } else {
        coords.push({
          index: i,
          row: extIdx % 2,
          col: safeCols + Math.floor(extIdx / 2),
        });
      }
    }
  }

  const cur = coords[curIdx];

  if (direction === 'right') {
    const sameRowRight = coords
      .filter((c) => c.row === cur.row && c.col > cur.col)
      .sort((a, b) => a.col - b.col);
    if (sameRowRight.length > 0) {
      return { nextIndex: sameRowRight[0].index, boundary: null };
    }
    const overflowRight = coords
      .filter((c) => c.col > cur.col)
      .sort((a, b) => a.col - b.col || Math.abs(a.row - cur.row) - Math.abs(b.row - cur.row));
    if (overflowRight.length > 0) {
      return { nextIndex: overflowRight[0].index, boundary: null };
    }
    if (curIdx + 1 < safeCount) {
      return { nextIndex: curIdx + 1, boundary: null };
    }
    return { nextIndex: curIdx, boundary: null };
  }

  if (direction === 'left') {
    const sameRowLeft = coords
      .filter((c) => c.row === cur.row && c.col < cur.col)
      .sort((a, b) => b.col - a.col);
    if (sameRowLeft.length > 0) {
      return { nextIndex: sameRowLeft[0].index, boundary: null };
    }
    const anyLeft = coords
      .filter((c) => c.col < cur.col && cur.col >= safeCols)
      .sort((a, b) => b.col - a.col || Math.abs(a.row - cur.row) - Math.abs(b.row - cur.row));
    if (anyLeft.length > 0) {
      return { nextIndex: anyLeft[0].index, boundary: null };
    }
    if (curIdx - 1 >= 0) {
      return { nextIndex: curIdx - 1, boundary: null };
    }
    return { nextIndex: curIdx, boundary: null };
  }

  if (direction === 'down') {
    const below = coords
      .filter((c) => c.row > cur.row)
      .sort((a, b) => a.row - b.row || Math.abs(a.col - cur.col) - Math.abs(b.col - cur.col));
    if (below.length > 0) {
      const targetRow = below[0].row;
      const bestInRow = below
        .filter((c) => c.row === targetRow)
        .sort((a, b) => Math.abs(a.col - cur.col) - Math.abs(b.col - cur.col))[0];
      return { nextIndex: bestInRow.index, boundary: null };
    }
    return { nextIndex: curIdx, boundary: 'bottom' };
  }

  // direction === 'up'
  const above = coords
    .filter((c) => c.row < cur.row)
    .sort((a, b) => b.row - a.row || Math.abs(a.col - cur.col) - Math.abs(b.col - cur.col));
  if (above.length > 0) {
    const targetRow = above[0].row;
    const bestInRow = above
      .filter((c) => c.row === targetRow)
      .sort((a, b) => Math.abs(a.col - cur.col) - Math.abs(b.col - cur.col))[0];
    return { nextIndex: bestInRow.index, boundary: null };
  }
  return { nextIndex: curIdx, boundary: 'top' };
}
