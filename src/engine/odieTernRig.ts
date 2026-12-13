/**
 * Unified Naturalistic 3D-Shaded Arctic Tern Rig & Studio Renderer for Odie.
 *
 * Shared by BOTH the live in-header perch canvas (OdysseyMascot) and the
 * full-viewport flight overlay (BirdFlightOverlay) so there is zero visual
 * mismatch or opacity crossfade seam between perched life and airborne flight.
 *
 * Key visual hallmarks matching the reference Arctic tern video:
 *   • Continuous `wingFold` (0 = full gliding/flapping wingspan <-> 1 = sleek folded profile)
 *   • True dorsal vs. ventral 3D shading (spruce-teal & midnight-navy upper plumage,
 *     luminous warm-cream underwings with dark slate trailing rim when banking)
 *   • Independent articulated head/neck (`headYaw`, `headPitch`, `headRoll`, `blink`)
 *   • Sculpted midnight-navy tern cap, expressive glossy eye with catchlight, coral beak
 *   • Delicate coral-terracotta perch legs (`legExtension` 0..1) gripping the tilted sage ring
 *   • Multi-pass velvety altitude-responsive shadow (zero ctx.filter)
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface OdieTernPose {
  /** Rotation around vertical Y axis (radians). 0 = flying into screen (+Z), ±PI/2 = side profile. */
  yaw: number;
  /** Nose pitch around X axis (radians). Positive = upright perched/flaring, Negative = diving. */
  pitch: number;
  /** Banking roll around forward Z axis (radians). */
  roll: number;
  /** Inner shoulder wing flap angle (radians). */
  flapAngle: number;
  /** Mid-wing covert bend relative to inner wing (radians). */
  midAngle: number;
  /** Swept primary wingtip whip angle relative to mid wing (radians). */
  tipAngle: number;
  /** Tail fan spread factor [0..1]. */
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

export type OdiePartId =
  | 'tailNavy'
  | 'tailInner'
  | 'bodyCream'
  | 'bellyRim'
  | 'leftWingTeal'
  | 'rightWingNavy'
  | 'dorsalNavy'
  | 'headNeck'
  | 'crownCap'
  | 'beakTerracotta'
  | 'leftLeg'
  | 'rightLeg';

export interface ProjectedOdiePart {
  id: OdiePartId;
  points: Point2D[];
  sharpIndices: number[];
  depth: number;
  gradStart: Point2D;
  gradEnd: Point2D;
  colorStart: string;
  colorMid: string;
  colorEnd: string;
  strokeStyle: string | null;
  strokeWidth: number;
  castsShadow: boolean;
  /** Optional subtle inner feather rib or covert line rendered inside the part. */
  accentLine?: { points: Point2D[]; color: string; width: number };
}

export interface ProjectedOdieEye {
  x: number;
  y: number;
  r: number;
  blink: number;
  alpha: number;
  depth: number;
}

export interface ProjectedOdieTern {
  parts: ProjectedOdiePart[];
  leftWingTip: Point2D;
  rightWingTip: Point2D;
  eye: ProjectedOdieEye | null;
}

interface SpineStation {
  z: number;
  y: number;
  rx: number;
  ry: number;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Rotates a local 3D vector by roll (Z), pitch (X), then yaw (Y). */
export function rotateOdieVec3(
  v: Vec3,
  rot: { yaw: number; pitch: number; roll: number }
): Vec3 {
  const cr = Math.cos(rot.roll);
  const sr = Math.sin(rot.roll);
  const x1 = v.x * cr - v.y * sr;
  const y1 = v.x * sr + v.y * cr;
  const z1 = v.z;

  const cp = Math.cos(rot.pitch);
  const sp = Math.sin(rot.pitch);
  const x2 = x1;
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  const cy = Math.cos(rot.yaw);
  const sy = Math.sin(rot.yaw);
  return {
    x: x2 * cy + z2 * sy,
    y: y2,
    z: -x2 * sy + z2 * cy,
  };
}

function rgbLit(
  base: [number, number, number],
  factor: number,
  warmLift = 0
): string {
  const r = Math.max(0, Math.min(255, Math.round(base[0] * factor + warmLift * 1.1)));
  const g = Math.max(0, Math.min(255, Math.round(base[1] * factor + warmLift * 0.95)));
  const b = Math.max(0, Math.min(255, Math.round(base[2] * factor + warmLift * 0.7)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Computes the foot-grip local Y offset below Odie's body center so perched renders
 * stand squarely on top of the tilted sage ring regardless of badge size.
 */
export function getPerchedFootOffsetY(scale: number, legExtension = 1.0): number {
  return scale * (0.20 + 0.14 * clamp01(legExtension));
}

/**
 * Builds a continuously folding 3D Arctic tern wing mesh matching the reference video:
 *   • wingFold = 0: Broad, graceful gull-wing curvature (gentle forward sweep to carpal wrist,
 *     then sweeping smoothly back into slender tapered primaries)
 *   • wingFold = 1: Sleek, compact almond wing packet hugging the plump flank & tapering over the rump
 */
function buildFoldingWing3D(
  side: -1 | 1,
  flapAngle: number,
  midAngle: number,
  tipAngle: number,
  wingFold: number
): {
  outline: Vec3[];
  tipIndex: number;
  wingTip: Vec3;
  rootCenter: Vec3;
  normal: Vec3;
  covertLine: Vec3[];
} {
  const fold = clamp01(wingFold);
  const open = 1 - fold;
  const samples = 10;
  const du = 1 / samples;

  // Span shrinks cleanly into a sleek folded flank packet as wingFold -> 1
  const spanLen = lerp(1.48, 0.11, Math.pow(fold, 0.78));
  const foldDroopY = -fold * 0.15;

  // Effective flap tapers cleanly as wing tucks against body
  const effFlap = flapAngle * (0.10 + 0.90 * open);
  const effMid = midAngle * open;
  const effTip = tipAngle * open;

  let curX = side * lerp(0.18, 0.145, fold);
  let curY = lerp(0.06, 0.085, fold);

  const leadPts: Vec3[] = [];
  const trailPts: Vec3[] = [];
  const covertLine: Vec3[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    if (i > 0) {
      const uMid = (i - 0.5) / samples;
      // Graceful subtle natural gull-wing dihedral arch even at neutral glide
      const gullArch = open * (0.16 * (1 - smoothstep(0.32, 0.78, uMid)) - 0.14 * smoothstep(0.42, 0.96, uMid));
      const bend =
        gullArch +
        effFlap +
        effMid * smoothstep(0.18, 0.72, uMid) +
        effTip * smoothstep(0.48, 1.0, uMid);
      curX += side * (spanLen * du) * Math.cos(bend);
      curY += spanLen * du * Math.sin(bend);
    }

    // Open flight: forward sweep to carpal wrist (u ~ 0.36), then graceful sweeping curve to primary tip
    const zLeadOpen = 0.24 + 0.30 * Math.sin(u * Math.PI * 0.80) - 0.92 * Math.pow(u, 1.62);
    // Folded perch: hugs snugly from shoulder (z=+0.22) smoothly back past rump (z=-0.82)
    const zLeadFolded = 0.22 - 1.02 * Math.pow(u, 1.04);
    const zLead = lerp(zLeadOpen, zLeadFolded, fold);

    // Fuller, soft seabird wing chord (matching video 00:01–00:04!)
    const chordOpen =
      0.66 * Math.pow(Math.max(0, 1 - u), 0.76) * (0.86 + 0.24 * Math.sin(u * Math.PI));
    const chordFolded =
      0.27 * Math.pow(Math.max(0, 1 - u), 0.68) * (0.68 + 0.48 * Math.sin(u * Math.PI * 0.85));
    const chord = lerp(chordOpen, chordFolded, fold);

    const yFoldCurve = foldDroopY * Math.pow(u, 1.1) + fold * 0.055 * Math.sin(u * Math.PI);
    const camberLift = (0.045 * open + 0.02 * fold) * (1 - u);

    // Folded wing tapers inward toward the rump/tail base
    const foldedInwardTuck =
      fold > 0.01 ? -side * fold * 0.13 * Math.pow(u, 1.25) : 0;

    const px = curX + foldedInwardTuck;
    const pyLead = curY + camberLift + yFoldCurve;
    const pyTrail =
      curY - camberLift * 0.3 + yFoldCurve - chord * (0.10 + 0.44 * fold);
    const zTrail = zLead - chord * (1 - 0.62 * fold) - fold * 0.05 * u;

    leadPts.push({ x: px, y: pyLead, z: zLead });
    if (i < samples) {
      trailPts.push({ x: px - side * fold * 0.015, y: pyTrail, z: zTrail });
    }
    if (i >= 1 && i <= samples - 1) {
      covertLine.push({
        x: px,
        y: lerp(pyLead, pyTrail, 0.42),
        z: lerp(zLead, zTrail, 0.40),
      });
    }
  }

  const rootUpper: Vec3 = { x: side * lerp(0.18, 0.135, fold), y: lerp(0.08, 0.105, fold), z: 0.16 };
  const rootMid: Vec3 = { x: side * lerp(0.20, 0.155, fold), y: lerp(0.04, 0.035, fold), z: 0.0 };
  const rootLower: Vec3 = { x: side * lerp(0.17, 0.125, fold), y: lerp(0.01, -0.04, fold), z: -0.18 };

  const outline: Vec3[] = [
    ...leadPts,
    ...trailPts.reverse(),
    rootLower,
    rootMid,
    rootUpper,
  ];
  const tipIndex = samples;
  const wingTip = leadPts[samples];
  const rootCenter = rootMid;

  // Approximate dorsal wing normal so banking reveals luminous ivory underwings vs teal/navy upper plumage
  const midLead = leadPts[4];
  const midTrail = trailPts[Math.max(0, trailPts.length - 4)];
  const e1 = {
    x: wingTip.x - rootCenter.x,
    y: wingTip.y - rootCenter.y,
    z: wingTip.z - rootCenter.z,
  };
  const e2 = {
    x: midTrail.x - midLead.x,
    y: midTrail.y - midLead.y,
    z: midTrail.z - midLead.z,
  };
  let nx = e1.y * e2.z - e1.z * e2.y;
  let ny = e1.z * e2.x - e1.x * e2.z;
  let nz = e1.x * e2.y - e1.y * e2.x;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;
  if (ny < 0 && open > 0.35) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }
  if (fold > 0.65) {
    nx = lerp(nx, side, smoothstep(0.65, 1.0, fold));
    ny = lerp(ny, 0.28, smoothstep(0.65, 1.0, fold));
    nz = lerp(nz, 0.08, smoothstep(0.65, 1.0, fold));
  }

  return {
    outline,
    tipIndex,
    wingTip,
    rootCenter,
    normal: { x: nx, y: ny, z: nz },
    covertLine,
  };
}

/**
 * Projects a smooth 3D elliptical-section anatomical tube into a seam-free 2D silhouette.
 */
function projectTube2D(
  stations: readonly SpineStation[],
  transformPoint: (v: Vec3) => Vec3,
  basisX: Vec3,
  basisY: Vec3,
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
  const rotatedSpine = stations.map((s) => transformPoint({ x: 0, y: s.y, z: s.z }));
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

    const nx = -ty;
    const ny = tx;
    const projX = st.rx * (basisX.x * nx - basisX.y * ny);
    const projY = st.ry * (basisY.x * nx - basisY.y * ny);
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
 * Projects Odie's naturalistic 3D-shaded Arctic tern anatomy into painter-sorted
 * curved silhouettes with studio lighting, dorsal/ventral wing contrast, independent
 * curious head articulation, glossy blinking eye, and retractable coral perch legs.
 */
export function projectNaturalisticTern(params: {
  birdPos: Point2D;
  birdScale: number;
  pose: OdieTernPose;
  vortexAlpha?: number;
}): ProjectedOdieTern {
  const cameraDist = 4.9;
  const scale = params.birdScale;
  const { x: cx, y: cy } = params.birdPos;
  const pose = params.pose;
  const wingFold = clamp01(pose.wingFold ?? 0);
  const legExt = clamp01(pose.legExtension ?? 0);
  const headYaw = pose.headYaw ?? 0;
  const headPitch = pose.headPitch ?? 0;
  const headRoll = pose.headRoll ?? 0;
  const blink = clamp01(pose.blink ?? 0);
  const breathe = pose.breathe ?? 0;
  const vortexAlpha = params.vortexAlpha ?? 0;

  // Warm upper-left sunlit key light
  const keyX = -0.44;
  const keyY = 0.74;
  const keyZ = -0.51;

  const projectPoint = (v: Vec3): Point2D => {
    const denom = Math.max(1.2, cameraDist + v.z);
    const persp = cameraDist / denom;
    return {
      x: cx + v.x * scale * persp,
      y: cy - v.y * scale * persp,
    };
  };

  // Transform body-local 3D point
  const toWorldBody = (v: Vec3): Vec3 => rotateOdieVec3(v, pose);
  const bodyEX = toWorldBody({ x: 1, y: 0, z: 0 });
  const bodyEY = toWorldBody({ x: 0, y: 1, z: 0 });

  // Head pivot sits snugly at the compact neck/shoulder hinge
  const headPivot: Vec3 = {
    x: 0,
    y: 0.12 + breathe * 0.008,
    z: 0.32,
  };
  const headRelRot = { yaw: headYaw, pitch: headPitch, roll: headRoll };
  const toWorldHead = (v: Vec3): Vec3 => {
    const rel = { x: v.x - headPivot.x, y: v.y - headPivot.y, z: v.z - headPivot.z };
    const rHead = rotateOdieVec3(rel, headRelRot);
    return toWorldBody({
      x: rHead.x + headPivot.x,
      y: rHead.y + headPivot.y,
      z: rHead.z + headPivot.z,
    });
  };
  const headEX = toWorldBody(rotateOdieVec3({ x: 1, y: 0, z: 0 }, headRelRot));
  const headEY = toWorldBody(rotateOdieVec3({ x: 0, y: 1, z: 0 }, headRelRot));

  // Naturalistic studio Arctic tern palette matching Odyssey & the reference video
  const SPRUCE_TEAL: [number, number, number] = [48, 112, 108]; // Soft sunlit slate-teal coverts
  const MIDNIGHT_NAVY: [number, number, number] = [22, 46, 70]; // Deep slate-navy primaries & cap
  const PEARL_MANTLE: [number, number, number] = [156, 180, 182]; // Silvery-pearl Arctic tern back sheen
  const WARM_CREAM: [number, number, number] = [252, 249, 243]; // Bright snow-white / warm-cream breast
  const UNDERSIDE_CREAM: [number, number, number] = [242, 237, 228]; // Luminous underwing plumage
  const WARM_SAND: [number, number, number] = [204, 194, 178]; // Soft studio belly ambient occlusion
  const TERRACOTTA_BEAK: [number, number, number] = [224, 92, 46]; // Coral-terracotta beak & legs

  const haloAlpha = 0.2 + vortexAlpha * 0.54;
  const softRimStroke = `rgba(250, 245, 236, ${haloAlpha.toFixed(2)})`;
  const rimWidth = Math.max(0.5, scale * 0.011 + vortexAlpha * 1.0);

  const parts: ProjectedOdiePart[] = [];

  // ── 1. Delicate Coral-Terracotta Perch Legs (standing squarely on the sage ring) ──
  if (legExt > 0.04) {
    const legLen = 0.24 * legExt;
    const kneeBend = (1 - legExt) * 0.06;
    const makeLeg = (side: -1 | 1) => {
      const hip: Vec3 = { x: side * 0.068, y: -0.10, z: 0.01 };
      const knee: Vec3 = { x: side * 0.072, y: -0.10 - legLen * 0.48, z: -0.03 - kneeBend };
      const ankle: Vec3 = { x: side * 0.068, y: -0.10 - legLen, z: 0.03 };
      const toeFront: Vec3 = { x: side * 0.078, y: -0.11 - legLen, z: 0.12 };
      const toeBack: Vec3 = { x: side * 0.062, y: -0.105 - legLen, z: -0.04 };

      const wHip = toWorldBody(hip);
      const wKnee = toWorldBody(knee);
      const wAnkle = toWorldBody(ankle);
      const wFront = toWorldBody(toeFront);
      const wBack = toWorldBody(toeBack);

      const pHip = projectPoint(wHip);
      const pKnee = projectPoint(wKnee);
      const pAnkle = projectPoint(wAnkle);
      const pFront = projectPoint(wFront);
      const pBack = projectPoint(wBack);

      const legW = Math.max(0.95, scale * 0.025);
      const pts: Point2D[] = [
        { x: pHip.x - legW * 0.65, y: pHip.y },
        { x: pKnee.x - legW * 0.52, y: pKnee.y },
        { x: pAnkle.x - legW * 0.48, y: pAnkle.y },
        { x: pBack.x, y: pBack.y },
        { x: pFront.x, y: pFront.y },
        { x: pAnkle.x + legW * 0.48, y: pAnkle.y },
        { x: pKnee.x + legW * 0.52, y: pKnee.y },
        { x: pHip.x + legW * 0.65, y: pHip.y },
      ];

      parts.push({
        id: side < 0 ? 'leftLeg' : 'rightLeg',
        points: pts,
        sharpIndices: [3, 4],
        depth: (wHip.z + wAnkle.z) * 0.5 + 0.04,
        gradStart: pHip,
        gradEnd: pFront,
        colorStart: rgbLit(TERRACOTTA_BEAK, 1.02),
        colorMid: rgbLit(TERRACOTTA_BEAK, 0.9),
        colorEnd: rgbLit(TERRACOTTA_BEAK, 0.74),
        strokeStyle: null,
        strokeWidth: 0,
        castsShadow: false,
      });
    };
    makeLeg(-1);
    makeLeg(1);
  }

  // ── 2. Graceful Forked Arctic Tern Swallowtail ──
  const ts = pose.tailSpread;
  const tailNarrow = lerp(1, 0.52, wingFold);
  const tailLen = lerp(1.06, 0.90, wingFold);
  const tailDropY = -wingFold * 0.14;
  const tailOutline3D: Vec3[] = [
    { x: -0.08 * tailNarrow, y: 0.01, z: -0.32 },
    { x: (-0.15 - ts * 0.06) * tailNarrow, y: -0.02 + tailDropY * 0.5, z: -0.68 },
    { x: (-0.25 - ts * 0.15) * tailNarrow, y: -0.05 + tailDropY, z: -tailLen }, // left prong
    { x: (-0.10 - ts * 0.04) * tailNarrow, y: -0.02 + tailDropY * 0.65, z: -0.78 },
    { x: (-0.032 - ts * 0.02) * tailNarrow, y: -0.01 + tailDropY * 0.4, z: -0.58 },
    { x: 0, y: 0.0 + tailDropY * 0.35, z: -0.54 }, // center fork notch
    { x: (0.032 + ts * 0.02) * tailNarrow, y: -0.01 + tailDropY * 0.4, z: -0.58 },
    { x: (0.10 + ts * 0.04) * tailNarrow, y: -0.02 + tailDropY * 0.65, z: -0.78 },
    { x: (0.25 + ts * 0.15) * tailNarrow, y: -0.05 + tailDropY, z: -tailLen }, // right prong
    { x: (0.15 + ts * 0.06) * tailNarrow, y: -0.02 + tailDropY * 0.5, z: -0.68 },
    { x: 0.08 * tailNarrow, y: 0.01, z: -0.32 },
  ];
  const tailRot = tailOutline3D.map(toWorldBody);
  const tailDepth =
    tailRot.reduce((acc, v) => acc + v.z, 0) / tailRot.length + 0.12;
  parts.push({
    id: 'tailNavy',
    points: tailRot.map(projectPoint),
    sharpIndices: [2, 8],
    depth: tailDepth,
    gradStart: projectPoint(tailRot[0]),
    gradEnd: projectPoint(tailRot[2]),
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.24, 10),
    colorMid: rgbLit(MIDNIGHT_NAVY, 1.0),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.78),
    strokeStyle: softRimStroke,
    strokeWidth: rimWidth * 0.7,
    castsShadow: true,
  });

  // Bright pale inner tail-feather wedge matching real Arctic tern tail coloration
  const tailInner3D: Vec3[] = [
    { x: -0.052 * tailNarrow, y: 0.014, z: -0.34 },
    { x: (-0.11 - ts * 0.045) * tailNarrow, y: -0.01 + tailDropY * 0.55, z: -0.76 },
    { x: 0, y: 0.004 + tailDropY * 0.35, z: -0.56 },
    { x: (0.11 + ts * 0.045) * tailNarrow, y: -0.01 + tailDropY * 0.55, z: -0.76 },
    { x: 0.052 * tailNarrow, y: 0.014, z: -0.34 },
  ];
  const tailInnerRot = tailInner3D.map(toWorldBody);
  parts.push({
    id: 'tailInner',
    points: tailInnerRot.map(projectPoint),
    sharpIndices: [1, 3],
    depth: tailDepth - 0.015,
    gradStart: projectPoint(tailInnerRot[0]),
    gradEnd: projectPoint(tailInnerRot[2]),
    colorStart: rgbLit(WARM_CREAM, 1.0),
    colorMid: rgbLit(WARM_CREAM, 0.95),
    colorEnd: rgbLit(PEARL_MANTLE, 1.06),
    strokeStyle: null,
    strokeWidth: 0,
    castsShadow: false,
  });

  // ── 3. Plump, Sculpted Snow-White / Warm-Cream Breast & Torso Fuselage ──
  const chestPuff = 1 + breathe * 0.032 + wingFold * 0.18;
  const bodyStations: SpineStation[] = [
    { z: 0.42, y: 0.11, rx: 0.125, ry: 0.125 },
    { z: 0.28, y: 0.03, rx: 0.195 * chestPuff, ry: 0.185 * chestPuff },
    { z: 0.08, y: -0.025, rx: 0.215 * chestPuff, ry: 0.195 * chestPuff },
    { z: -0.12, y: -0.03, rx: 0.185 * (1 + wingFold * 0.08), ry: 0.158 * (1 + wingFold * 0.08) },
    { z: -0.30, y: -0.015, rx: 0.125, ry: 0.098 },
    { z: -0.45, y: 0.0, rx: 0.055, ry: 0.044 },
    { z: -0.54, y: 0.0, rx: 0.014, ry: 0.014 },
  ];
  const creamBody = projectTube2D(
    bodyStations,
    toWorldBody,
    bodyEX,
    bodyEY,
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
    depth: creamBody.depth + 0.025,
    gradStart: creamBody.gradStart,
    gradEnd: creamBody.gradEnd,
    colorStart: rgbLit(WARM_CREAM, 1.03, 4),
    colorMid: rgbLit(WARM_CREAM, 0.98),
    colorEnd: rgbLit(WARM_SAND, 1.07),
    strokeStyle: 'rgba(176, 162, 144, 0.28)',
    strokeWidth: Math.max(0.45, scale * 0.011),
    castsShadow: true,
  });

  // Soft studio underside belly shading for plump 3D roundness
  const bellyStations: SpineStation[] = [
    { z: 0.30, y: -0.06, rx: 0.088, ry: 0.048 },
    { z: 0.08, y: -0.145 * chestPuff, rx: 0.14, ry: 0.055 },
    { z: -0.14, y: -0.125, rx: 0.115, ry: 0.044 },
    { z: -0.32, y: -0.065, rx: 0.065, ry: 0.028 },
    { z: -0.46, y: -0.015, rx: 0.018, ry: 0.012 },
  ];
  const bellyRim = projectTube2D(
    bellyStations,
    toWorldBody,
    bodyEX,
    bodyEY,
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
    depth: bellyRim.depth + 0.045,
    gradStart: bellyRim.gradStart,
    gradEnd: bellyRim.gradEnd,
    colorStart: rgbLit(WARM_SAND, 1.05),
    colorMid: rgbLit(WARM_SAND, 0.95),
    colorEnd: rgbLit(WARM_SAND, 0.86),
    strokeStyle: null,
    strokeWidth: 0,
    castsShadow: false,
  });

  // Silvery-pearl & spruce-teal dorsal back mantle bridging wings and neck
  const mantleStations: SpineStation[] = [
    { z: 0.34, y: 0.145, rx: 0.095, ry: 0.065 },
    { z: 0.16, y: 0.165, rx: 0.155, ry: 0.078 },
    { z: -0.06, y: 0.135, rx: 0.148, ry: 0.068 },
    { z: -0.26, y: 0.085, rx: 0.098, ry: 0.044 },
    { z: -0.44, y: 0.035, rx: 0.024, ry: 0.016 },
  ];
  const mantle = projectTube2D(
    mantleStations,
    toWorldBody,
    bodyEX,
    bodyEY,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'dorsalNavy',
    points: mantle.points,
    sharpIndices: mantle.sharpIndices,
    depth: mantle.depth - 0.025,
    gradStart: mantle.gradStart,
    gradEnd: mantle.gradEnd,
    colorStart: rgbLit(PEARL_MANTLE, 1.08),
    colorMid: rgbLit(SPRUCE_TEAL, 1.18, 6),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 1.08),
    strokeStyle: 'rgba(248, 243, 234, 0.4)',
    strokeWidth: Math.max(0.4, scale * 0.01),
    castsShadow: true,
  });

  // ── 4. Continuously Folding 3D Layered Wings (Dorsal Teal/Navy vs Ventral Ivory!) ──
  const leftWing = buildFoldingWing3D(
    -1,
    pose.flapAngle,
    pose.midAngle,
    pose.tipAngle,
    wingFold
  );
  const rightWing = buildFoldingWing3D(
    1,
    pose.flapAngle,
    pose.midAngle,
    pose.tipAngle,
    wingFold
  );

  const projectWingPart = (
    id: 'leftWingTeal' | 'rightWingNavy',
    wing: ReturnType<typeof buildFoldingWing3D>,
    dorsalRgb: [number, number, number]
  ) => {
    const rotOutline = wing.outline.map(toWorldBody);
    const rotNormal = toWorldBody(wing.normal);
    const rotCoverts = wing.covertLine.map(toWorldBody);

    // Camera looks along +Z from negative Z, so rotNormal.z < 0 means dorsal upper side faces camera;
    // rotNormal.z > 0 during banked turns reveals the luminous ivory underwing!
    const ventralMix = wingFold > 0.65 ? 0 : smoothstep(0.05, 0.45, rotNormal.z);
    const nDot = Math.abs(
      rotNormal.x * keyX + rotNormal.y * keyY + rotNormal.z * keyZ
    );
    const lightBoost = 0.90 + nDot * 0.26;

    const depth =
      rotOutline.reduce((acc, v) => acc + v.z, 0) / rotOutline.length -
      wingFold * 0.025;

    const gradStart = projectPoint(toWorldBody(wing.rootCenter));
    const gradEnd = projectPoint(toWorldBody(wing.wingTip));

    // Blend upper plumage (Spruce Teal / Midnight Navy) with luminous ivory underwing on bank!
    const baseRgb: [number, number, number] = [
      lerp(dorsalRgb[0], UNDERSIDE_CREAM[0], ventralMix * 0.84),
      lerp(dorsalRgb[1], UNDERSIDE_CREAM[1], ventralMix * 0.84),
      lerp(dorsalRgb[2], UNDERSIDE_CREAM[2], ventralMix * 0.84),
    ];
    const tipRgb: [number, number, number] = [
      lerp(MIDNIGHT_NAVY[0], 36, ventralMix * 0.35),
      lerp(MIDNIGHT_NAVY[1], 62, ventralMix * 0.35),
      lerp(MIDNIGHT_NAVY[2], 86, ventralMix * 0.35),
    ];

    parts.push({
      id,
      points: rotOutline.map(projectPoint),
      sharpIndices: [wing.tipIndex],
      depth,
      gradStart,
      gradEnd,
      colorStart: rgbLit(baseRgb, lightBoost * 1.16, 8),
      colorMid: rgbLit(baseRgb, lightBoost * 0.98, 2),
      colorEnd: rgbLit(tipRgb, lightBoost * 0.86),
      strokeStyle:
        ventralMix > 0.45
          ? 'rgba(26, 52, 76, 0.52)'
          : softRimStroke,
      strokeWidth: rimWidth,
      castsShadow: true,
      accentLine: {
        points: rotCoverts.map(projectPoint),
        color:
          ventralMix > 0.45
            ? 'rgba(182, 170, 152, 0.32)'
            : 'rgba(190, 218, 214, 0.36)',
        width: Math.max(0.55, scale * 0.014),
      },
    });

    return projectPoint(toWorldBody(wing.wingTip));
  };

  const leftWingTip = projectWingPart('leftWingTeal', leftWing, SPRUCE_TEAL);
  const rightWingTip = projectWingPart('rightWingNavy', rightWing, MIDNIGHT_NAVY);

  // ── 5. Compact, Rounded White Cheek/Head + Sleek Midnight-Navy Arctic Tern Cap ──
  const headNeckStations: SpineStation[] = [
    { z: 0.28, y: 0.11, rx: 0.125, ry: 0.125 },
    { z: 0.42, y: 0.185, rx: 0.145, ry: 0.142 },
    { z: 0.56, y: 0.205, rx: 0.132, ry: 0.122 },
    { z: 0.65, y: 0.188, rx: 0.072, ry: 0.068 },
    { z: 0.70, y: 0.176, rx: 0.025, ry: 0.024 },
  ];
  const headNeck = projectTube2D(
    headNeckStations,
    toWorldHead,
    headEX,
    headEY,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'headNeck',
    points: headNeck.points,
    sharpIndices: headNeck.sharpIndices,
    depth: headNeck.depth - 0.045,
    gradStart: headNeck.gradStart,
    gradEnd: headNeck.gradEnd,
    colorStart: rgbLit(WARM_CREAM, 1.04, 4),
    colorMid: rgbLit(WARM_CREAM, 1.0),
    colorEnd: rgbLit(WARM_CREAM, 0.93),
    strokeStyle: 'rgba(182, 170, 152, 0.24)',
    strokeWidth: Math.max(0.4, scale * 0.009),
    castsShadow: true,
  });

  // Classic smooth midnight-navy Arctic tern cap wrapping neatly from forehead over crown to nape
  const capStations: SpineStation[] = [
    { z: 0.30, y: 0.195, rx: 0.088, ry: 0.052 },
    { z: 0.44, y: 0.275, rx: 0.124, ry: 0.068 },
    { z: 0.57, y: 0.278, rx: 0.114, ry: 0.062 },
    { z: 0.66, y: 0.232, rx: 0.062, ry: 0.038 },
    { z: 0.71, y: 0.194, rx: 0.018, ry: 0.014 },
  ];
  const crownCap = projectTube2D(
    capStations,
    toWorldHead,
    headEX,
    headEY,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'crownCap',
    points: crownCap.points,
    sharpIndices: crownCap.sharpIndices,
    depth: crownCap.depth - 0.085,
    gradStart: crownCap.gradStart,
    gradEnd: crownCap.gradEnd,
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.2, 8),
    colorMid: rgbLit(MIDNIGHT_NAVY, 0.92),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.72),
    strokeStyle: 'rgba(248, 243, 234, 0.36)',
    strokeWidth: Math.max(0.35, scale * 0.009),
    castsShadow: true,
  });

  // ── 6. Dainty Level Coral-Terracotta Beak (#E05C2E) ──
  const beakStations: SpineStation[] = [
    { z: 0.65, y: 0.184, rx: 0.044, ry: 0.042 },
    { z: 0.80, y: 0.178, rx: 0.024, ry: 0.022 },
    { z: 0.98, y: 0.166, rx: 0.002, ry: 0.002 },
  ];
  const beak = projectTube2D(
    beakStations,
    toWorldHead,
    headEX,
    headEY,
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
    depth: beak.depth - 0.06,
    gradStart: beak.gradStart,
    gradEnd: beak.gradEnd,
    colorStart: rgbLit(TERRACOTTA_BEAK, 1.14, 10),
    colorMid: rgbLit(TERRACOTTA_BEAK, 1.0),
    colorEnd: rgbLit(TERRACOTTA_BEAK, 0.82),
    strokeStyle: 'rgba(250, 244, 234, 0.32)',
    strokeWidth: Math.max(0.35, scale * 0.008),
    castsShadow: true,
  });

  // ── 7. Expressive Glossy Eye + Catchlight (visible on whichever cheek faces camera) ──
  const totalYaw = pose.yaw + headYaw;
  const eyeLeftW = toWorldHead({ x: -0.112, y: 0.222, z: 0.56 });
  const eyeRightW = toWorldHead({ x: 0.112, y: 0.222, z: 0.56 });
  const chosenEyeW = eyeLeftW.z < eyeRightW.z ? eyeLeftW : eyeRightW;
  const eyePt = projectPoint(chosenEyeW);
  const eyeVis = clamp01(Math.abs(Math.sin(totalYaw)) * 1.45 + 0.12);
  const eye: ProjectedOdieEye | null =
    eyeVis > 0.2
      ? {
          x: eyePt.x,
          y: eyePt.y,
          r: Math.max(1.3, scale * 0.036),
          blink,
          alpha: Math.min(1, eyeVis),
          depth: chosenEyeW.z - 0.12,
        }
      : null;

  // Painter's algorithm: farthest parts first
  parts.sort((a, b) => b.depth - a.depth);

  return {
    parts,
    leftWingTip,
    rightWingTip,
    eye,
  };
}

/**
 * Traces a C1-continuous closed quadratic-midpoint Bezier path while keeping
 * designated vertices (wingtips, beak tip, swallowtail prongs) razor-sharp.
 */
export function traceSmoothClosedPath(
  ctx: CanvasRenderingContext2D,
  points: readonly Point2D[],
  sharpIndices: readonly number[]
): void {
  const n = points.length;
  if (n < 3) return;

  const sharp = new Set(sharpIndices);
  const last = points[n - 1];
  const first = points[0];
  const startX = sharp.has(0) ? first.x : (last.x + first.x) * 0.5;
  const startY = sharp.has(0) ? first.y : (last.y + first.y) * 0.5;

  ctx.moveTo(startX, startY);

  for (let i = 0; i < n; i++) {
    const curr = points[i];
    const nextIdx = (i + 1) % n;
    const next = points[nextIdx];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;

    if (sharp.has(i)) {
      if (sharp.has(nextIdx)) {
        ctx.lineTo(next.x, next.y);
      } else {
        ctx.lineTo(midX, midY);
      }
    } else if (sharp.has(nextIdx)) {
      ctx.quadraticCurveTo(curr.x, curr.y, next.x, next.y);
    } else {
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
  }

  ctx.closePath();
}

/**
 * Renders the unified naturalistic 3D-shaded Odie tern onto any 2D Canvas context
 * (used by both the live perch tile and the full-screen flight overlay).
 */
export function renderNaturalisticTern(
  ctx: CanvasRenderingContext2D,
  options: {
    birdPos: Point2D;
    birdScale: number;
    pose: OdieTernPose;
    opacity?: number;
    vortexAlpha?: number;
    shadowAlpha?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadowSpread?: number;
    offscreenBuffer?: HTMLCanvasElement | null;
    offscreenCtx?: CanvasRenderingContext2D | null;
    dpr?: number;
  }
): { leftWingTip: Point2D; rightWingTip: Point2D } | null {
  const opacity = options.opacity ?? 1;
  if (opacity <= 0.005) return null;

  const { parts, leftWingTip, rightWingTip, eye } = projectNaturalisticTern({
    birdPos: options.birdPos,
    birdScale: options.birdScale,
    pose: options.pose,
    vortexAlpha: options.vortexAlpha ?? 0,
  });

  // 1. Multi-pass velvety drop shadow over cards or sage ring (zero ctx.filter)
  const shadowAlpha = options.shadowAlpha ?? 0;
  if (shadowAlpha > 0.004) {
    const sxBase = options.shadowOffsetX ?? 4;
    const syBase = options.shadowOffsetY ?? 14;
    const spreadBias = ((options.shadowSpread ?? 1) - 1) * 0.24;
    const layers = [
      { dx: sxBase, dy: syBase, scale: 0.98 + spreadBias, weight: 0.30 },
      { dx: sxBase + 1.5, dy: syBase + 2.5, scale: 1.02 + spreadBias, weight: 0.24 },
      { dx: sxBase + 3, dy: syBase + 5, scale: 1.06 + spreadBias, weight: 0.16 },
      { dx: sxBase + 4.5, dy: syBase + 7.5, scale: 1.1 + spreadBias, weight: 0.09 },
    ];
    for (const layer of layers) {
      ctx.save();
      ctx.globalAlpha = shadowAlpha * opacity * layer.weight;
      ctx.translate(options.birdPos.x + layer.dx, options.birdPos.y + layer.dy);
      ctx.scale(layer.scale, layer.scale);
      ctx.translate(-options.birdPos.x, -options.birdPos.y);
      ctx.fillStyle = '#18334A';
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part.castsShadow) continue;
        traceSmoothClosedPath(ctx, part.points, part.sharpIndices);
      }
      ctx.fill();
      ctx.restore();
    }
  }

  const paintSolidAnatomy = (
    target: CanvasRenderingContext2D,
    offsetX: number,
    offsetY: number
  ) => {
    target.save();
    target.translate(offsetX, offsetY);
    target.globalAlpha = 1;
    target.lineJoin = 'round';
    target.lineCap = 'round';

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      target.beginPath();
      traceSmoothClosedPath(target, part.points, part.sharpIndices);

      const dx = part.gradEnd.x - part.gradStart.x;
      const dy = part.gradEnd.y - part.gradStart.y;
      if (Math.hypot(dx, dy) > 1.2) {
        const grad = target.createLinearGradient(
          part.gradStart.x,
          part.gradStart.y,
          part.gradEnd.x,
          part.gradEnd.y
        );
        grad.addColorStop(0, part.colorStart);
        grad.addColorStop(0.55, part.colorMid);
        grad.addColorStop(1, part.colorEnd);
        target.fillStyle = grad;
      } else {
        target.fillStyle = part.colorMid;
      }
      target.fill();

      if (part.accentLine && part.accentLine.points.length >= 2) {
        const pts = part.accentLine.points;
        target.beginPath();
        target.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          target.lineTo(pts[k].x, pts[k].y);
        }
        target.strokeStyle = part.accentLine.color;
        target.lineWidth = part.accentLine.width;
        target.stroke();
      }

      if (part.strokeStyle && part.strokeWidth > 0) {
        target.strokeStyle = part.strokeStyle;
        target.lineWidth = part.strokeWidth;
        target.stroke();
      }
    }

    // Glossy curious eye + tiny warm catchlight + animated eyelid blink
    if (eye) {
      target.save();
      target.globalAlpha = eye.alpha;
      const openScaleY = Math.max(0.12, 1 - eye.blink * 0.9);
      target.translate(eye.x, eye.y);
      target.scale(1, openScaleY);

      // Subtle warm-cream eye ring separating dark iris from dark crown cap
      target.fillStyle = 'rgba(250, 245, 236, 0.82)';
      target.beginPath();
      target.arc(0, 0, eye.r * 1.18, 0, Math.PI * 2);
      target.fill();

      // Deep glossy charcoal iris
      target.fillStyle = '#0F1E2B';
      target.beginPath();
      target.arc(0, 0, eye.r * 0.88, 0, Math.PI * 2);
      target.fill();

      // Tiny crisp upper-left studio catchlight when eye is open
      if (eye.blink < 0.55) {
        target.fillStyle = '#FFFDF9';
        target.beginPath();
        target.arc(-eye.r * 0.28, -eye.r * 0.28, Math.max(0.5, eye.r * 0.34), 0, Math.PI * 2);
        target.fill();
      }
      target.restore();
    }

    target.restore();
  };

  // Composite cleanly via pre-allocated bounding-box buffer whenever translucent
  const birdBuffer = options.offscreenBuffer ?? null;
  const birdBufferCtx = options.offscreenCtx ?? null;
  const dpr = options.dpr ?? 1;
  if (opacity < 0.99 && birdBuffer && birdBufferCtx) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < parts.length; i++) {
      const pts = parts[i].points;
      for (let j = 0; j < pts.length; j++) {
        const pt = pts[j];
        if (pt.x < minX) minX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y > maxY) maxY = pt.y;
      }
    }
    const pad = 12;
    const boxX = Math.floor(minX - pad);
    const boxY = Math.floor(minY - pad);
    const boxW = Math.max(32, Math.ceil(maxX - minX + pad * 2));
    const boxH = Math.max(32, Math.ceil(maxY - minY + pad * 2));

    const maxPx = birdBuffer.width;
    const bufScale = Math.min(dpr, maxPx / Math.max(boxW, boxH));
    const drawW = Math.max(1, Math.round(boxW * bufScale));
    const drawH = Math.max(1, Math.round(boxH * bufScale));

    birdBufferCtx.setTransform(1, 0, 0, 1, 0, 0);
    birdBufferCtx.clearRect(0, 0, drawW + 2, drawH + 2);
    birdBufferCtx.setTransform(bufScale, 0, 0, bufScale, 0, 0);
    paintSolidAnatomy(birdBufferCtx, -boxX, -boxY);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.drawImage(
      birdBuffer,
      0,
      0,
      drawW,
      drawH,
      boxX,
      boxY,
      boxW,
      boxH
    );
    ctx.restore();
    return { leftWingTip, rightWingTip };
  }

  paintSolidAnatomy(ctx, 0, 0);
  return { leftWingTip, rightWingTip };
}
