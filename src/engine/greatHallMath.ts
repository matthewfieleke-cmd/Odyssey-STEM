/**
 * Pure deterministic 3D spatial layout, Tears of the Kingdom-grade 360° + floor-to-vault
 * spherical camera kinematics, brisk jog & sprint locomotion, free 2D stone floor roaming,
 * seamless 0.65s portal momentum glide, and transfiguration timeline math for
 * "The Great Hall of Odysseus".
 *
 * Kept 100% DOM- and WebGL-free so every calculation is fast and unit-testable via `node:test`.
 */

import type { SubjectId } from '../types/curriculum';
import type { Point2D, RectBox, TernPose } from './birdFlightMath';
import {
  ENTRANCE_DOOR_OPEN_PASS_MIN_01,
  applyCourtyardFountainCamera3DGuard,
  applyCourtyardTreeTrunkCameraGuard,
  computeGreatHallGroundCameraSpringArmT,
  clampToGreatHallCourtyard,
  getEntranceDoorPassBoundsX,
  type EntranceDoorLeafSide,
} from './greatHallCourtyardMath';
import {
  applyAbbeyValleyCameraGuard,
  clampToAbbeyValleyWalkable,
  type AbbeyValleyWalkOptions,
} from './abbeyValleyMath';
import {
  applyCameraPovPanDelta,
  applyCameraPovZoomDelta,
  createCameraPovState,
  engageCameraFocusTarget,
  evaluateCameraPovProfile,
  getCameraPovHudSnapshot,
  getCameraPovLookSensitivityScale,
  notifyCameraPovWalkingStarted,
  recenterCameraOnOdysseus,
  stepCameraPovState,
  type CameraFocusTarget,
  type CameraPovHudSnapshot,
  type CameraPovState,
} from './cameraPovMath';

export const WIZARD_TO_TERN_DURATION_MS = 3050;
export const TERN_TO_WIZARD_DURATION_MS = 1950;

/** Total walkable aisle Z range (Three.js right-handed coordinates: -Z is deeper down the nave). */
export const HALL_START_Z = -5.6;
export const HALL_MIN_Z = -32.2; // Clear of the raised far apse stone dais step (front edge at z = -32.6m)
export const HALL_MAX_Z = 2.1; // Grand oak entrance threshold (`backWallGroup` at z = +3.60m)
export const HALL_NAVE_HALF_WIDTH_X = 5.55; // Full 11.1m polished stone nave width between wall bays
export const HALL_ARCHWAY_X = 7.2; // Left (-7.2m) & Right (+7.2m) open Gothic portals
export const HALL_BAY_PITCH_Z = 6.4; // True film-proportioned pier-to-pier Gothic bay pitch (4.08m portal + 2.32m clustered pier!)

/**
 * Canonical 2nd-Level Cathedral Promenade & Twin Entrance Vestibule Stairway geometry constants
 * shared 1-to-1 between `greatHallMath.ts`, `greatHallCathedralGeometry.ts`, and `greatHallWebglStage.ts`.
 */
export const HALL_GALLERY_FLOOR_Y = 8.4; // Walkable 2nd-level flagstone promenade & rear Rose Window mezzanine height
export const HALL_STAIR_MID_Y = 4.2; // Sunlit mid-landing turn height between Flight 1 and Flight 2
export const HALL_STAIR_ENTRY_Z = -5.9; // Center Z of both Left & Right Entrance Vestibule Stairway entry portals
export const HALL_STAIR_ENTRY_HALF_Z = 0.72; // Clear walk-in Z opening inside pier-fitted 2.32m entry arch (>= 0.44m jamb clearance)
export const HALL_STAIR_FLIGHT_START_Z = -4.55; // Bottom of Flight 1 (`y = 0`) and top of Flight 2 (`y = 8.40m`)
export const HALL_STAIR_FLIGHT_END_Z = 1.75; // Top of Flight 1 (`y = 4.20m`) and bottom of Flight 2 (`y = 4.20m`)
export const HALL_STAIR_FLIGHT1_MIN_X = 8.44; // Inner flight lane (>= 0.71m from handrail, >= 0.60m clear of mid-landing inner portrait front!)
export const HALL_STAIR_FLIGHT1_MAX_X = 8.78; // >= 0.82m from central spine wall (`9.60m`), >= 0.62m clear of Flight 1 spine portrait front!
export const HALL_STAIR_FLIGHT2_MIN_X = 10.44; // Outer sunlit window flight lane (>= 0.58m from spine `9.86m`, >= 0.64m from balustrade)
export const HALL_STAIR_FLIGHT2_MAX_X = 11.04; // >= 0.82m from outer wall (`11.86m`), >= 0.61m clear of Flight 2 window pier portrait front!
export const HALL_GALLERY_MIN_X = 8.64; // >= 0.60m from inner passage jamb (`8.04m`) & >= 1.02m from arcade wall
export const HALL_GALLERY_MAX_X = 10.74; // >= 0.62m from outer passage jamb (`11.36m`) & >= 0.81m from stone bench (`11.55m`)
export const HALL_GALLERY_MIN_Z = -33.0; // Far apse overlook end of 2nd-level side galleries
export const HALL_MEZZANINE_MIN_Z = 1.56; // >= 0.66m clear of front balustrade rail (`z = 0.90m`)
export const HALL_MEZZANINE_MAX_Z = 2.62; // >= 0.88m clear of rear Rose Window wall (`3.50m`) & >= 0.72m clear of blind-arch capitals so right-hand SunStaff never clips!

export type GreatHallFloorLevel = 'main' | 'stairs-lower' | 'stairs-upper' | 'gallery' | 'courtyard' | 'valley';

/**
 * Canonical 14 Compact Sculpted Clustered Gothic Nave Pier positions shared 1-to-1 with `greatHallWebglStage.ts`:
 * stepped octagonal base plinth outer radius = `0.82m` + Odysseus cloak/hat/staff clearance `0.66m` = `1.48m`.
 */
export const HALL_PIER_X_ABS = 6.72;
export const HALL_PIER_Z_POSITIONS = [3.4, -3.6, -8.2, -14.6, -21.0, -27.4, -33.8] as const;
export const HALL_PIER_COLLISION_RADIUS_M = 1.44;
export const HALL_BAY_OPENING_HALF_WIDTH_Z = 1.72;

/**
 * Freestanding Rear Rose Window Mezzanine Balcony support columns (`x = ±6.08m, z = +0.92m`,
 * octagonal plinth outer radius = `0.42m` + Odysseus cloak/hat/staff clearance `0.62m` = `1.04m`).
 */
export const HALL_MEZZANINE_PIER_X_ABS = 6.08;
export const HALL_MEZZANINE_PIER_Z = 0.92;
export const HALL_MEZZANINE_PIER_COLLISION_RADIUS_M = 1.04;

export type StairwellPortraitSpotId =
  | 'lower-entry-north'
  | 'flight1-spine'
  | 'mid-landing-rear'
  | 'mid-landing-inner'
  | 'flight2-window-pier';

export interface StairwellPortraitPlacementSpec {
  /** Exact glTF node name in `Portraits_*.glb` (`portraits.json`). */
  nodeName: string;
  /** Human-readable scholar name. */
  scientistName: string;
  /** Stairwell side: `-1` Left (Big History / Chem / EE / CS), `+1` Right (Bio / Physics / Math). */
  side: -1 | 1;
  /** Architectural wall slot inside the stairwell. */
  spotId: StairwellPortraitSpotId;
  /** World mount position of the portrait's back-center pivot (offset `0.025m` proud of wall masonry). */
  x: number;
  y: number;
  z: number;
  /** Y-axis rotation (radians) rotating the model's native `+Z` front strictly into the stairwell. */
  rotationY: number;
  /** Uniform scale multiplier relative to the authored `1.60m × 2.40m × 0.216m` frame. */
  scale: number;
  /** Expected outward horizontal wall normal `(nx, nz)` for geometric verification tests. */
  wallNormalX: number;
  wallNormalZ: number;
}

function buildStairwellPortraitSide(
  side: -1 | 1,
  scholars: readonly [
    { nodeName: string; scientistName: string },
    { nodeName: string; scientistName: string },
    { nodeName: string; scientistName: string },
    { nodeName: string; scientistName: string },
    { nodeName: string; scientistName: string },
  ]
): StairwellPortraitPlacementSpec[] {
  return [
    // Spot 1 (`photo-5.jpg`): Lower Entry Landing North End Wall (`z = -8.02m`, facing `+Z`) — Hero 1.09× scale
    {
      ...scholars[0],
      side,
      spotId: 'lower-entry-north',
      x: side * 9.45,
      y: 3.55,
      z: -7.995,
      rotationY: 0,
      scale: 1.09,
      wallNormalX: 0,
      wallNormalZ: 1,
    },
    // Spot 2 (`photo-4.jpg`, `photo-6.jpg`): Flight 1 Central Spine Wall (`|x| = 9.61m`, facing Flight 1) — 0.84× scale, elevated clear of sun-staff!
    {
      ...scholars[1],
      side,
      spotId: 'flight1-spine',
      x: side * 9.585,
      y: 4.45,
      z: -2.55,
      rotationY: -side * Math.PI * 0.5,
      scale: 0.84,
      wallNormalX: -side,
      wallNormalZ: 0,
    },
    // Spot 3 (`photo-3.jpg`, `photo-7.jpg` center): Mid-Landing Rear Wall (`z = +3.59m`, facing `-Z`) — 0.84× scale (cleanly clear of upper overlook slab!)
    {
      ...scholars[2],
      side,
      spotId: 'mid-landing-rear',
      x: side * 10.62,
      y: 6.62,
      z: 3.565,
      rotationY: Math.PI,
      scale: 0.84,
      wallNormalX: 0,
      wallNormalZ: -1,
    },
    // Spot 4 (`photo-2.jpg`, `photo-7.jpg` right): Mid-Landing Inner Arcade Wall (`|x| = 7.64m`, beside `viewArch2`) — 0.78× scale (cleanly above balustrade!)
    {
      ...scholars[3],
      side,
      spotId: 'mid-landing-inner',
      x: side * 7.665,
      y: 6.55,
      z: 2.38,
      rotationY: side * Math.PI * 0.5,
      scale: 0.78,
      wallNormalX: side,
      wallNormalZ: 0,
    },
    // Spot 5 (`photo-1.jpg`, `photo-8.jpg`): Flight 2 Outer Wall Pier between `swMidLanding` & `swFlight2A` (`1.57m` wide) — 0.82× scale
    {
      ...scholars[4],
      side,
      spotId: 'flight2-window-pier',
      x: side * 11.835,
      y: 7.18,
      z: 1.155,
      rotationY: -side * Math.PI * 0.5,
      scale: 0.82,
      wallNormalX: -side,
      wallNormalZ: 0,
    },
  ];
}

/**
 * Canonical 10 Cathedral Scientist Portraits mounted across both Grand Stairwells (`5 Left + 5 Right`),
 * matched directly to each hall side's STEM subjects:
 *   • Left Stairwell (Big History · Chemistry · EE · CS): Hubble, Lavoisier, Meitner, Ohm, Boole
 *   • Right Stairwell (Biology · Physics · Math): Pasteur, Kepler, Eratosthenes, Archimedes, Euler
 */
export const GREAT_HALL_STAIRWELL_PORTRAITS: readonly StairwellPortraitPlacementSpec[] = [
  ...buildStairwellPortraitSide(-1, [
    { nodeName: '08_Edwin_Hubble', scientistName: 'Edwin Hubble' },
    { nodeName: '04_Antoine_Lavoisier', scientistName: 'Antoine Lavoisier' },
    { nodeName: '10_Lise_Meitner', scientistName: 'Lise Meitner' },
    { nodeName: '06_Georg_Ohm', scientistName: 'Georg Ohm' },
    { nodeName: '05_George_Boole', scientistName: 'George Boole' },
  ]),
  ...buildStairwellPortraitSide(1, [
    { nodeName: '07_Louis_Pasteur', scientistName: 'Louis Pasteur' },
    { nodeName: '03_Johannes_Kepler', scientistName: 'Johannes Kepler' },
    { nodeName: '09_Eratosthenes', scientistName: 'Eratosthenes' },
    { nodeName: '02_Archimedes', scientistName: 'Archimedes' },
    { nodeName: '01_Leonhard_Euler', scientistName: 'Leonhard Euler' },
  ]),
];

export interface StairwellFloatingCandleSpec {
  side: -1 | 1;
  spotId: StairwellPortraitSpotId;
  x: number;
  y: number;
  z: number;
  /** Sculpted beeswax pillar height in meters (`0.22..0.34m`). */
  heightM: number;
  /** Sculpted beeswax pillar radius in meters (`0.032..0.044m`). */
  radiusM: number;
  /** Vertical bob amplitude in meters (`0.032..0.052m`). */
  bobAmpM: number;
  /** Deterministic animation phase & drip variant seed. */
  phase: number;
  variant: 0 | 1 | 2;
}

const STAIRWELL_FLOATING_CANDLE_TEMPLATES: readonly (Omit<
  StairwellFloatingCandleSpec,
  'side' | 'x'
> & { u: number })[] = [
  // Lower Entry North Wall (`Spot 1`, `z = -7.995`, walkable limit `z >= -6.62`) — flanking eye-level trios (`>= 0.68m` clear!)
  { spotId: 'lower-entry-north', u: 8.08, y: 1.88, z: -7.32, heightM: 0.30, radiusM: 0.042, bobAmpM: 0.042, phase: 0.4, variant: 0 },
  { spotId: 'lower-entry-north', u: 8.34, y: 2.42, z: -7.50, heightM: 0.25, radiusM: 0.036, bobAmpM: 0.038, phase: 1.7, variant: 1 },
  { spotId: 'lower-entry-north', u: 7.98, y: 2.96, z: -7.46, heightM: 0.28, radiusM: 0.039, bobAmpM: 0.046, phase: 3.1, variant: 2 },
  { spotId: 'lower-entry-north', u: 10.68, y: 1.94, z: -7.30, heightM: 0.31, radiusM: 0.042, bobAmpM: 0.040, phase: 0.9, variant: 2 },
  { spotId: 'lower-entry-north', u: 10.94, y: 2.54, z: -7.48, heightM: 0.24, radiusM: 0.035, bobAmpM: 0.036, phase: 2.3, variant: 0 },
  { spotId: 'lower-entry-north', u: 10.58, y: 3.14, z: -7.44, heightM: 0.29, radiusM: 0.040, bobAmpM: 0.048, phase: 4.0, variant: 1 },

  // Flight 1 Central Spine Wall (`Spot 2`, `|x| = 9.585`, walkable `u <= 8.78`) — strictly `>= 0.70m` clear along spine margin
  { spotId: 'flight1-spine', u: 9.49, y: 2.78, z: -3.48, heightM: 0.28, radiusM: 0.039, bobAmpM: 0.036, phase: 1.2, variant: 1 },
  { spotId: 'flight1-spine', u: 9.48, y: 3.58, z: -3.36, heightM: 0.24, radiusM: 0.035, bobAmpM: 0.042, phase: 2.8, variant: 0 },
  { spotId: 'flight1-spine', u: 9.49, y: 4.00, z: -1.62, heightM: 0.29, radiusM: 0.040, bobAmpM: 0.038, phase: 4.5, variant: 2 },
  { spotId: 'flight1-spine', u: 9.48, y: 4.78, z: -1.74, heightM: 0.25, radiusM: 0.036, bobAmpM: 0.044, phase: 5.4, variant: 1 },

  // Mid-Landing Rear Wall (`Spot 3`, `z = +3.565`, walkable `z <= 2.77`) — strictly `>= 0.61m` clear behind landing & clear of corner sconce!
  { spotId: 'mid-landing-rear', u: 9.64, y: 5.80, z: 3.44, heightM: 0.30, radiusM: 0.042, bobAmpM: 0.040, phase: 0.6, variant: 0 },
  { spotId: 'mid-landing-rear', u: 9.48, y: 6.58, z: 3.46, heightM: 0.26, radiusM: 0.037, bobAmpM: 0.046, phase: 2.1, variant: 2 },
  { spotId: 'mid-landing-rear', u: 11.54, y: 6.45, z: 3.38, heightM: 0.29, radiusM: 0.040, bobAmpM: 0.038, phase: 3.6, variant: 1 },
  { spotId: 'mid-landing-rear', u: 11.58, y: 7.22, z: 3.42, heightM: 0.25, radiusM: 0.036, bobAmpM: 0.044, phase: 5.0, variant: 0 },

  // Mid-Landing Inner Arcade Wall (`Spot 4`, `|x| = 7.665`, walkable `u >= 8.44`) — strictly `0.66m` clear along inner wall!
  { spotId: 'mid-landing-inner', u: 7.78, y: 5.95, z: 1.54, heightM: 0.28, radiusM: 0.039, bobAmpM: 0.038, phase: 1.5, variant: 2 },
  { spotId: 'mid-landing-inner', u: 7.78, y: 6.80, z: 3.22, heightM: 0.26, radiusM: 0.037, bobAmpM: 0.044, phase: 4.1, variant: 1 },

  // Flight 2 Outer Window Pier (`Spot 5`, `|x| = 11.835`, walkable `u <= 11.04`) — strictly `0.68m` clear along outer pier!
  { spotId: 'flight2-window-pier', u: 11.72, y: 5.95, z: 1.86, heightM: 0.27, radiusM: 0.038, bobAmpM: 0.036, phase: 2.5, variant: 0 },
  { spotId: 'flight2-window-pier', u: 11.72, y: 6.92, z: 0.44, heightM: 0.25, radiusM: 0.036, bobAmpM: 0.042, phase: 5.8, variant: 2 },
];

/**
 * Canonical 36 sculpted floating beeswax candles (`18 Left + 18 Right`) flanking all 10 stairwell portraits
 * at eye-level inspection height while remaining strictly outside Odysseus's walkable boundaries (zero walk-through).
 */
export const GREAT_HALL_STAIRWELL_FLOATING_CANDLES: readonly StairwellFloatingCandleSpec[] = (
  [-1, 1] as const
).flatMap((side) =>
  STAIRWELL_FLOATING_CANDLE_TEMPLATES.map((tpl, idx) => ({
    side,
    spotId: tpl.spotId,
    x: side * tpl.u,
    y: tpl.y,
    z: tpl.z,
    heightM: tpl.heightM,
    radiusM: tpl.radiusM,
    bobAmpM: tpl.bobAmpM,
    phase: tpl.phase + (side === 1 ? 1.13 + idx * 0.17 : 0),
    variant: tpl.variant,
  }))
);

/**
 * Canonical Central Great Hall Monument Rotunda constants shared 1-to-1 with `greatHallWebglStage.ts`:
 *   • Dead center of the 4 portal bays (`z = -21.0m`, midpoint between Bay 1 `-17.8m` & Bay 2 `-24.2m`).
 *   • Open-front circular ring (`R = 2.55m`, sized to comfortably hold 3–6 statues) facing strictly radially outward:
 *       - Euclid (front-left, `-60°` from `+Z`)
 *       - Gregor Mendel (front-right, `+60°` from `+Z`)
 *       - Al-Khwarizmi (back-center, `180°` facing outward toward the stained-glass apse)
 *   • Leaves ~2.34m clear walkable gaps between every pair of monuments, ~3.0m open walkable interior over
 *     the flush inlaid Celestial Compass Rose medallion (`R = 4.25m`), and ~2.30m clear outer aisles beside portals.
 */
export const HALL_MONUMENT_CENTER_X = 0;
export const HALL_MONUMENT_CENTER_Z = -21.0;
export const HALL_MONUMENT_RING_RADIUS_M = 2.55;
export const HALL_MONUMENT_FLOOR_OUTER_RADIUS_M = 4.25;
export const HALL_MONUMENT_PLINTH_COLLISION_RADIUS_M = 1.04;
export const HALL_MONUMENT_TARGET_HEIGHT_M = 3.10;

export type GreatHallMonumentSlotKey = 'euclid' | 'alKhwarizmi' | 'mendel';

export interface GreatHallMonumentSpec {
  key: GreatHallMonumentSlotKey;
  label: string;
  /** World X center of the marble plinth. */
  x: number;
  /** World Z center of the marble plinth. */
  z: number;
  /** Y-axis rotation (radians) rotating the statue's native `+Z` front strictly radially outward from the ring center. */
  facingYawRad: number;
  /** Target standing monument height in meters. */
  targetH: number;
  /** Walkable circular plinth collision radius around `(x, z)` in meters. */
  collisionRadiusM: number;
}

function buildOutwardMonumentSpec(
  key: GreatHallMonumentSlotKey,
  label: string,
  outwardAngleFromPlusZRad: number
): GreatHallMonumentSpec {
  return {
    key,
    label,
    x: HALL_MONUMENT_CENTER_X + HALL_MONUMENT_RING_RADIUS_M * Math.sin(outwardAngleFromPlusZRad),
    z: HALL_MONUMENT_CENTER_Z + HALL_MONUMENT_RING_RADIUS_M * Math.cos(outwardAngleFromPlusZRad),
    facingYawRad: outwardAngleFromPlusZRad,
    targetH: HALL_MONUMENT_TARGET_HEIGHT_M,
    collisionRadiusM: HALL_MONUMENT_PLINTH_COLLISION_RADIUS_M,
  };
}

export const GREAT_HALL_CENTRAL_MONUMENTS: readonly GreatHallMonumentSpec[] = [
  buildOutwardMonumentSpec('euclid', 'Euclid', -Math.PI / 3),
  buildOutwardMonumentSpec('mendel', 'Mendel', Math.PI / 3),
  buildOutwardMonumentSpec('alKhwarizmi', 'Al-Khwarizmi', Math.PI),
];

/**
 * Returns a smooth tangent waypoint around the nearest central monument plinth whenever a straight
 * goal-seeking path from `(wx, wz)` to `(gx, gz)` would otherwise clip into a marble plinth.
 */
export function steerGoalAroundCentralMonuments(
  wx: number,
  wz: number,
  gx: number,
  gz: number
): { x: number; z: number } {
  const segX = gx - wx;
  const segZ = gz - wz;
  const segLenSq = segX * segX + segZ * segZ;
  if (segLenSq < 1e-4) return { x: gx, z: gz };
  const segLen = Math.sqrt(segLenSq);
  const dirX = segX / segLen;
  const dirZ = segZ / segLen;
  const perpX = -dirZ;
  const perpZ = dirX;

  let bestProj = Infinity;
  let wayX = gx;
  let wayZ = gz;
  for (let i = 0; i < GREAT_HALL_CENTRAL_MONUMENTS.length; i++) {
    const mon = GREAT_HALL_CENTRAL_MONUMENTS[i];
    const clearR = mon.collisionRadiusM + 0.24;
    const toMonX = mon.x - wx;
    const toMonZ = mon.z - wz;
    const proj = toMonX * dirX + toMonZ * dirZ;
    if (proj <= 0.02 || proj >= segLen - 0.02) continue;
    const signedOffset = -(toMonX * perpX + toMonZ * perpZ);
    if (Math.abs(signedOffset) >= clearR) continue;
    if (proj < bestProj) {
      bestProj = proj;
      const sideSign = signedOffset < -1e-4 ? -1 : 1;
      const offsetR = clearR + 0.14;
      wayX = mon.x + perpX * sideSign * offsetR;
      wayZ = mon.z + perpZ * sideSign * offsetR;
    }
  }
  return { x: wayX, z: wayZ };
}

/** Tears of the Kingdom brisk traversal speeds (m/s) + legacy constant for compatibility. */
export const TOTK_JOG_MPS = 4.4;
export const TOTK_SPRINT_MPS = 7.2;
export const MAX_DIGNIFIED_WALK_MPS = TOTK_JOG_MPS;

/** Full vertical look pitch range: -58° (wet stone flagstones) up to +72° (Gothic vaulted ribs / sky dome). */
export const CAMERA_MIN_PITCH_RAD = -1.01;
export const CAMERA_MAX_PITCH_RAD = 1.26;

/** Silky portal threshold step-across duration (seconds) once Odysseus reaches the archway sill. */
export const PORTAL_GLIDE_DURATION_SEC = 0.48;

export type HallSide = 'left' | 'right';

export type PortalNeonIconId =
  | 'hourglass'
  | 'dna'
  | 'flask'
  | 'atom'
  | 'lightning'
  | 'chip'
  | 'network'
  | 'pi';

export interface GreatHallArchwaySpec {
  subjectId: SubjectId;
  bayIndex: 0 | 1 | 2 | 3;
  side: HallSide;
  /** Pure cyan neon holographic icon matching `0:55` of `Odyssey-Intro-55s.mp4`. */
  iconId: PortalNeonIconId;
  /** World-space archway threshold center. */
  worldX: number;
  worldY: number;
  worldZ: number;
  /** Scholarly chamber title revealed when aimed. */
  chamberTitle: string;
  /** Short poetic chamber subtitle shown when aimed. */
  chamberSubtitle: string;
  /** Vivid world vista spill color reflected onto the wet-polished limestone floor at `0:55`. */
  portalGlowHex: string;
  /** Holographic cyan emblem hex. */
  emblemHex: string;
  /** Normalized horizontal focal center `[0..1]` in the 16:9 Subject World vista for unstretched `object-fit: cover` framing. */
  vistaFocalX: number;
}

/**
 * Canonical 4-Bay / 8-Portal layout matching `0:55` (`photo-1.jpg`) of `Odyssey-Intro-55s.mp4` 1-to-1
 * with true film-proportioned `6.40m` bay pitch (slender `4.08m × 7.28m` portals separated only by compact sculpted piers):
 *   Bay 0 (`z = -11.4`): Big History (Left, Hourglass)       · Biology (Right, DNA Helix)
 *   Bay 1 (`z = -17.8`): Chemistry (Left, Erlenmeyer Flask)  · Physics (Right, Atom Orbitals)
 *   Bay 2 (`z = -24.2`): Electrical Eng (Left, Lightning)    · Computer Eng (Right, Microchip)
 *   Bay 3 (`z = -30.6`): Computer Science (Left, Network)    · Mathematics (Right, Pi π)
 */
export const GREAT_HALL_ARCHWAYS: readonly GreatHallArchwaySpec[] = [
  {
    subjectId: 'bighistory',
    bayIndex: 0,
    side: 'left',
    iconId: 'hourglass',
    worldX: -HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -11.4,
    chamberTitle: 'Deep-Time Horizon & Pyramid Sands',
    chamberSubtitle: 'Cosmic epochs, ancient monoliths & spiral galaxies',
    portalGlowHex: '#F59E0B',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.325,
  },
  {
    subjectId: 'biology',
    bayIndex: 0,
    side: 'right',
    iconId: 'dna',
    worldX: HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -11.4,
    chamberTitle: 'Primordial Waterfall & Living Canopy',
    chamberSubtitle: 'Evolutionary ecosystems, emerald cascades & double helices',
    portalGlowHex: '#4ADE80',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.635,
  },
  {
    subjectId: 'chemistry',
    bayIndex: 1,
    side: 'left',
    iconId: 'flask',
    worldX: -HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -17.8,
    chamberTitle: 'Bioluminescent Crystal Sanctuary',
    chamberSubtitle: 'Emerald crystal lattices, molecular bonds & mineral pools',
    portalGlowHex: '#2DD4BF',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.52,
  },
  {
    subjectId: 'physics',
    bayIndex: 1,
    side: 'right',
    iconId: 'atom',
    worldX: HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -17.8,
    chamberTitle: 'Planetary Horizon & Orbital Expanse',
    chamberSubtitle: 'Relativistic mechanics, planetary rings & deep-space galaxies',
    portalGlowHex: '#C084FC',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.64,
  },
  {
    subjectId: 'ee',
    bayIndex: 2,
    side: 'left',
    iconId: 'lightning',
    worldX: -HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -24.2,
    chamberTitle: 'Thunderhead Peaks & Faraday Ridge',
    chamberSubtitle: 'High-voltage arcs, electromagnetic fields & resonant coils',
    portalGlowHex: '#A855F7',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.58,
  },
  {
    subjectId: 'ce',
    bayIndex: 2,
    side: 'right',
    iconId: 'chip',
    worldX: HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -24.2,
    chamberTitle: 'Golden Silicon Bus & Metropolis',
    chamberSubtitle: 'Microprocessor pathways, logic buses & luminous towers',
    portalGlowHex: '#FBBF24',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.53,
  },
  {
    subjectId: 'cs',
    bayIndex: 3,
    side: 'left',
    iconId: 'network',
    worldX: -HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -30.6,
    chamberTitle: 'Sapphire Wireframe & Graph Frontier',
    chamberSubtitle: 'Distributed networks, algorithmic topology & data peaks',
    portalGlowHex: '#38BDF8',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.5,
  },
  {
    subjectId: 'math',
    bayIndex: 3,
    side: 'right',
    iconId: 'pi',
    worldX: HALL_ARCHWAY_X,
    worldY: 2.8,
    worldZ: -30.6,
    chamberTitle: 'Geodesic Manifold & Infinite Horizon',
    chamberSubtitle: 'Curved manifolds, harmonic surfaces & pure proofs',
    portalGlowHex: '#60A5FA',
    emblemHex: '#67E8F9',
    vistaFocalX: 0.5,
  },
] as const;

export function getArchwayBySubjectId(subjectId: SubjectId): GreatHallArchwaySpec {
  return (
    GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId) ??
    GREAT_HALL_ARCHWAYS[0]
  );
}

export function clampHall(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerpHall(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function dampHall(
  current: number,
  target: number,
  lambda: number,
  dtSec: number
): number {
  return lerpHall(current, target, 1 - Math.exp(-lambda * Math.max(0, dtSec)));
}

export function smoothstepHall01(t: number): number {
  const c = clampHall(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Shortest signed angular difference `(to - from)` wrapped cleanly to `[-PI, +PI]`.
 */
export function shortestAngleDelta(fromRad: number, toRad: number): number {
  const twoPi = Math.PI * 2;
  const raw = (toRad - fromRad) % twoPi;
  const wrapped = ((raw + Math.PI * 3) % twoPi) - Math.PI;
  return wrapped;
}

/**
 * Frame-rate-independent angular damping along shortest circular arc.
 */
export function dampAngle(
  currentRad: number,
  targetRad: number,
  lambda: number,
  dtSec: number
): number {
  const delta = shortestAngleDelta(currentRad, targetRad);
  return currentRad + delta * (1 - Math.exp(-lambda * Math.max(0, dtSec)));
}

/**
 * Computes a smooth proportional 360-degree yaw turn rate (rad/s) from normalized horizontal
 * desktop cursor position `normX in [-1..1]` (`-1` = left edge -> `+yaw` left turn,
 * `+1` = right edge -> `-yaw` right turn) with a calm center comfort zone (`±0.10`).
 */
export function computeDesktopCursorTurnRate(
  normX: number,
  deadzone = 0.1,
  maxRateRadPerSec = 2.25
): number {
  if (!Number.isFinite(normX)) return 0;
  const clamped = clampHall(normX, -1, 1);
  const absX = Math.abs(clamped);
  if (absX <= deadzone) return 0;
  const mag = (absX - deadzone) / Math.max(1e-4, 1 - deadzone);
  // Dual-zone progressive curve: calm precision near center, brisk 360° sweep near viewport edges
  const shaped = mag * (0.34 + 0.66 * mag);
  return -Math.sign(clamped) * shaped * maxRateRadPerSec;
}

/**
 * Maps normalized vertical desktop cursor `normY in [-1..1]` (`-1` = top of screen -> look UP +70°
 * into vaulted ceiling / sky dome; `+1` = bottom of screen -> look DOWN -56° at stone flagstones)
 * with a gentle `±0.08` neutral center horizon band.
 */
export function computeDesktopCursorPitchTarget(
  normY: number,
  neutralPitchRad = 0.025,
  deadzone = 0.08
): number {
  if (!Number.isFinite(normY)) return neutralPitchRad;
  const y = clampHall(normY, -1, 1);
  const absY = Math.abs(y);
  if (absY <= deadzone) return neutralPitchRad;
  const mag = (absY - deadzone) / Math.max(1e-4, 1 - deadzone);
  const shaped = mag * (0.45 + 0.55 * mag);
  if (y < 0) {
    // Cursor moved up -> tilt camera gaze upward toward ceiling/sky (+1.22 rad ~ +70°)
    return lerpHall(neutralPitchRad, 1.22, shaped);
  }
  // Cursor moved down -> tilt camera gaze downward toward flagstones (-0.98 rad ~ -56°)
  return lerpHall(neutralPitchRad, -0.98, shaped);
}

export interface SphericalCameraInput {
  anchorX: number;
  anchorY?: number;
  anchorZ: number;
  yawRad: number;
  pitchRad: number;
  baseFollowDist: number;
  baseCamHeight: number;
  walkCamBob: number;
  parallaxX?: number;
  parallaxY?: number;
  clampCamXZ?: (camX: number, camZ: number) => { x: number; z: number };
  clampCamY?: (camY: number) => number;
}

/**
 * Tears of the Kingdom floor-safe spherical third-person camera rig:
 *   • At neutral pitch (`~+0.025 rad`), matches the exact `0:55` film third-person framing.
 *   • Looking UP (`pitch -> +1.26 rad` / `+72°`): smoothly lowers camera to `anchorY + 0.36m` and pulls
 *     closer (`~2.05m`) behind Odysseus so the vaulted ceiling / Rose Window / sky dome fills the viewport
 *     without ever clipping below the stone floor or gallery deck.
 *   • Looking DOWN (`pitch -> -1.01 rad` / `-58°`): orbits smoothly overhead looking steeply down
 *     through Odysseus onto the stone flagstones or down from the 2nd-level gallery into the Great Hall!
 */
export function computeTotkSphericalCamera(
  input: SphericalCameraInput
): Omit<GreatHallCameraPose, 'fovDeg'> {
  const anchorY = input.anchorY ?? 0;
  const pitch = clampHall(input.pitchRad, CAMERA_MIN_PITCH_RAD, CAMERA_MAX_PITCH_RAD);
  const sinY = Math.sin(input.yawRad);
  const cosY = Math.cos(input.yawRad);

  let horizDist = input.baseFollowDist;
  let camY = anchorY + input.baseCamHeight + input.walkCamBob + (input.parallaxY ?? 0) * 0.06;

  if (pitch > 0.04) {
    const upT = smoothstepHall01((pitch - 0.04) / (CAMERA_MAX_PITCH_RAD - 0.04));
    horizDist = lerpHall(input.baseFollowDist, Math.min(input.baseFollowDist, 2.02), upT * 0.88);
    camY = Math.max(
      anchorY + 0.36,
      anchorY + lerpHall(input.baseCamHeight, 0.38, upT) + input.walkCamBob * 0.5
    );
  } else if (pitch < 0.0) {
    const downT = smoothstepHall01((-pitch) / Math.abs(CAMERA_MIN_PITCH_RAD));
    const orbitR = input.baseFollowDist * 0.94;
    const elevAngle = downT * 1.06; // up to ~61° overhead
    horizDist = lerpHall(input.baseFollowDist, Math.cos(elevAngle) * orbitR, downT);
    camY =
      anchorY +
      lerpHall(input.baseCamHeight, 1.32 + Math.sin(elevAngle) * orbitR, downT) +
      input.walkCamBob;
  }

  let camX = input.anchorX + sinY * horizDist + (input.parallaxX ?? 0) * 0.12;
  let camZ = input.anchorZ + cosY * horizDist;

  if (input.clampCamXZ) {
    const clamped = input.clampCamXZ(camX, camZ);
    camX = clamped.x;
    camZ = clamped.z;
  }
  if (input.clampCamY) {
    camY = input.clampCamY(camY);
  }

  // Elevated cathedral horizon gaze (`pitch + 0.065`) frames the slender Gothic arch crowns,
  // open 2nd-level gallery arches, high chandeliers, far stained-glass lancets above Odysseus's hat,
  // and foreground wet flagstones for his long diagonal shadow inside 16:9 like 0:55
  const effectiveRayPitch = clampHall(pitch + 0.065, -1.02, 1.32);
  const rayDist = 15.85;
  const cosP = Math.cos(effectiveRayPitch);
  const sinP = Math.sin(effectiveRayPitch);

  const lookX = camX - sinY * cosP * rayDist;
  const lookZ = camZ - cosY * cosP * rayDist;
  const lookY = camY + sinP * rayDist;

  return { camX, camY, camZ, lookX, lookY, lookZ };
}

interface WalkRectXZ {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function projectToRectUnion(x: number, z: number, rects: readonly WalkRectXZ[]): { x: number; z: number } {
  let bestX = x;
  let bestZ = z;
  let bestDistSq = Infinity;
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    const cx = clampHall(x, r.minX, r.maxX);
    const cz = clampHall(z, r.minZ, r.maxZ);
    const dx = x - cx;
    const dz = z - cz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
      if (dSq === 0) break;
    }
  }
  return { x: bestX, z: bestZ };
}

/**
 * Clamps a 2D `(x, z)` floor position to the Great Hall's walkable main stone floor:
 *   • Smoothly expands into any of the 8 open Gothic portal bays (`|z - arch.worldZ| <= 1.72m`)
 *     while keeping Odysseus's shoulders and staff clear of the stone jamb colonnettes.
 *   • Smoothly expands into the Twin Entrance Vestibule Stairway Archways (`z = -5.90 ± 1.05m`)
 *     so Odysseus can walk seamlessly off the nave into either grand cathedral staircase.
 *   • Smoothly deflects around all 14 compact sculpted Gothic Nave Pier plinths (`|x| = 6.72m`,
 *     `r = 1.48m`) so Odysseus's cloak and body never clip into stone piers.
 *   • Stops cleanly ahead of the raised far-apse stone dais step (`z >= -32.2m`).
 */
export function clampToGreatHallFloor(
  x: number,
  z: number,
  allowStairEntry = false
): { x: number; z: number; insidePortalArchway: GreatHallArchwaySpec | null; enteredStairSide: -1 | 0 | 1 } {
  let clampedZ = clampHall(z, HALL_MIN_Z, HALL_MAX_Z);
  let maxAbsX = HALL_NAVE_HALF_WIDTH_X;
  let matchedBay: GreatHallArchwaySpec | null = null;
  let inStairMouth = false;

  for (const arch of GREAT_HALL_ARCHWAYS) {
    const dz = Math.abs(clampedZ - arch.worldZ);
    if (dz <= HALL_BAY_OPENING_HALF_WIDTH_Z) {
      const bayBlend = smoothstepHall01(1 - dz / HALL_BAY_OPENING_HALF_WIDTH_Z);
      const bayAllowX = lerpHall(HALL_NAVE_HALF_WIDTH_X, HALL_ARCHWAY_X + 0.15, bayBlend);
      if ((arch.side === 'left' && x < 0) || (arch.side === 'right' && x > 0)) {
        if (bayAllowX > maxAbsX) {
          maxAbsX = bayAllowX;
          matchedBay = arch;
        }
      }
    }
  }

  // Twin Entrance Vestibule Stairway Entry Archways (`z = -5.90 ± 1.05m`, Left & Right behind Bay 0!)
  if (allowStairEntry) {
    const stairDz = Math.abs(clampedZ - HALL_STAIR_ENTRY_Z);
    if (stairDz <= HALL_STAIR_ENTRY_HALF_Z) {
      const stairBlend = smoothstepHall01(1 - stairDz / HALL_STAIR_ENTRY_HALF_Z);
      const stairAllowX = lerpHall(HALL_NAVE_HALF_WIDTH_X, HALL_STAIR_FLIGHT1_MAX_X, stairBlend);
      if (stairAllowX > maxAbsX) {
        maxAbsX = stairAllowX;
        inStairMouth = true;
      }
    }
  }

  let clampedX = clampHall(x, -maxAbsX, maxAbsX);

  // Deflect smoothly around all 14 clustered Gothic Nave Piers (`±6.72m`, plinth `0.82m` + `0.62m` clearance)
  for (let i = 0; i < HALL_PIER_Z_POSITIONS.length; i++) {
    const pz = HALL_PIER_Z_POSITIONS[i];
    if (Math.abs(clampedZ - pz) >= HALL_PIER_COLLISION_RADIUS_M) continue;
    for (const sideSign of [-1, 1] as const) {
      const px = sideSign * HALL_PIER_X_ABS;
      const dx = clampedX - px;
      const dz = clampedZ - pz;
      const d = Math.hypot(dx, dz);
      if (d < HALL_PIER_COLLISION_RADIUS_M) {
        if (d > 1e-5) {
          const s = HALL_PIER_COLLISION_RADIUS_M / d;
          clampedX = px + dx * s;
          clampedZ = pz + dz * s;
        } else {
          clampedX = px - sideSign * HALL_PIER_COLLISION_RADIUS_M;
        }
      }
    }
  }

  // Deflect smoothly around both freestanding Rear Rose Window Mezzanine Balcony support columns
  // (`x = ±6.08m, z = +0.92m`, octagonal plinth `r = 0.42m` + `0.62m` robe/staff clearance = `1.04m`)
  if (Math.abs(clampedZ - HALL_MEZZANINE_PIER_Z) < HALL_MEZZANINE_PIER_COLLISION_RADIUS_M) {
    for (const sideSign of [-1, 1] as const) {
      const px = sideSign * HALL_MEZZANINE_PIER_X_ABS;
      let dx = clampedX - px;
      let dz = clampedZ - HALL_MEZZANINE_PIER_Z;
      const d = Math.hypot(dx, dz);
      if (d < HALL_MEZZANINE_PIER_COLLISION_RADIUS_M) {
        if (d > 1e-5) {
          if (Math.abs(dx) < 0.06 * d) {
            dx = -sideSign * 0.08 * d;
          } else if (Math.abs(dz) < 0.06 * d) {
            dz = (dz < 0 ? -1 : 1) * 0.08 * d;
          }
          const dAdj = Math.hypot(dx, dz);
          const s = HALL_MEZZANINE_PIER_COLLISION_RADIUS_M / dAdj;
          clampedX = px + dx * s;
          clampedZ = HALL_MEZZANINE_PIER_Z + dz * s;
        } else {
          clampedX = px - sideSign * HALL_MEZZANINE_PIER_COLLISION_RADIUS_M;
        }
      }
    }
  }

  // Deflect smoothly around each individual central marble monument plinth (`R = 2.55m` ring centered at `z = -21.0m`),
  // keeping all ~2.3m walk-through gaps between statues and the ~3.0m interior compass rose completely walkable!
  for (let i = 0; i < GREAT_HALL_CENTRAL_MONUMENTS.length; i++) {
    const mon = GREAT_HALL_CENTRAL_MONUMENTS[i];
    let dx = clampedX - mon.x;
    let dz = clampedZ - mon.z;
    const d = Math.hypot(dx, dz);
    if (d < mon.collisionRadiusM) {
      if (d > 1e-5) {
        // Gentle rounded-shoulder slide when approaching dead-center along X or Z so straight-aisle
        // walking or bay auto-navigation glides smoothly around the plinth without a lateral speed spike.
        if (Math.abs(dx) < 0.06 * d) {
          dx = (dx < 0 ? -1 : 1) * 0.08 * d;
        } else if (Math.abs(dz) < 0.06 * d) {
          dz = (dz < 0 ? -1 : 1) * 0.08 * d;
        }
        const dAdj = Math.hypot(dx, dz);
        const s = mon.collisionRadiusM / dAdj;
        clampedX = mon.x + dx * s;
        clampedZ = mon.z + dz * s;
      } else {
        clampedX = mon.x + mon.collisionRadiusM;
      }
    }
  }

  // Re-enforce end-wall bounds if a pier or monument deflection nudged Z past the entrance or far apse dais
  clampedZ = clampHall(clampedZ, HALL_MIN_Z, HALL_MAX_Z);

  const enteredStairSide: -1 | 0 | 1 =
    allowStairEntry &&
    inStairMouth &&
    Math.abs(clampedX) >= 6.82 &&
    Math.abs(clampedZ - HALL_STAIR_ENTRY_Z) <= HALL_STAIR_ENTRY_HALF_Z
      ? clampedX < 0
        ? -1
        : 1
      : 0;

  // Trigger room entry ONLY when Odysseus purposefully steps across the actual golden archway sill (|x| >= 6.38m),
  // allowing him to walk freely right up beside any archway (|x| = 5.55..6.30m) under 100% manual control!
  const insidePortalArchway =
    matchedBay &&
    Math.abs(clampedX) >= 6.38 &&
    Math.abs(clampedZ - matchedBay.worldZ) <= HALL_BAY_OPENING_HALF_WIDTH_Z
      ? matchedBay
      : null;

  return { x: clampedX, z: clampedZ, insidePortalArchway, enteredStairSide };
}

const STAIR_MID_LANDING_MAX_Z = 2.77; // >= 0.81m clear of rear stairwell wall (`3.58m`) & >= 0.61m clear of rear portrait front face!
// Clear U-turn passage behind the mid-landing newel post (`u = 9.73m, z = +1.85m`, cap reaches `+2.02m`):
// `2.60 - 1.85 = 0.75m` center-to-center (`0.58m` clear of stone cap, `0.85m` clear of Flight 2 banister end at `+1.75m`).
const STAIR_MID_TURN_MIN_Z = 2.60;
// Clear passage north of the upper Flight 2 top newel post (`u = 9.73m, z = -4.65m`, cap reaches `-4.82m`)
// and lower inner Flight 1 newel post (`u = 7.73m, z = -4.65m`): `-4.65 - 0.75 = -5.40m` (`0.58m` clear of stone cap).
const STAIR_UPPER_TURN_MAX_Z = -5.40;

const STAIR_LOWER_LOCAL_RECTS: readonly WalkRectXZ[] = [
  // Lower entry arch mouth (`u = 5.20..8.30`, kept north of `-5.36` so Odysseus clears the inner newel post at `7.73, -4.65`)
  { minX: 5.2, maxX: HALL_STAIR_FLIGHT1_MIN_X, minZ: -6.62, maxZ: STAIR_UPPER_TURN_MAX_Z },
  // Continuous Flight 1 lower landing, steps (`y = 0 -> 4.20m`), and mid-landing Flight 1 apron (`u = 8.30..9.02`,
  // strictly >= 0.71m clear of the central spine newel posts at `u = 9.73` and >= 0.58m clear of the spine wall!)
  { minX: HALL_STAIR_FLIGHT1_MIN_X, maxX: HALL_STAIR_FLIGHT1_MAX_X, minZ: -6.62, maxZ: STAIR_MID_LANDING_MAX_Z },
  // Sunlit stone mid-landing U-turn crossway behind the mid-landing newel post & Flight 2 banister (`z = 2.56..2.92`)
  { minX: HALL_STAIR_FLIGHT1_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: STAIR_MID_TURN_MIN_Z, maxZ: STAIR_MID_LANDING_MAX_Z },
];

const STAIR_UPPER_LOCAL_RECTS: readonly WalkRectXZ[] = [
  // Sunlit stone mid-landing U-turn crossway strictly behind the mid-landing newel post & Flight 2 banister (`z = 2.56..2.92`)
  { minX: HALL_STAIR_FLIGHT1_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: STAIR_MID_TURN_MIN_Z, maxZ: STAIR_MID_LANDING_MAX_Z },
  // Continuous Flight 2 mid-landing apron, steps (`y = 4.20 -> 8.40m`), and upper Flight 2 landing (`u = 10.44..11.22`,
  // strictly >= 0.64m clear of the sloped Flight 2 balustrade at `u = 9.80` and >= 0.71m clear of both spine newel posts!)
  { minX: HALL_STAIR_FLIGHT2_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: -7.25, maxZ: STAIR_MID_LANDING_MAX_Z },
  // Upper 2nd-level arrival terrace crossway north of the top Flight 2 newel post (`z = -7.25..-5.36`)
  { minX: HALL_GALLERY_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: -7.25, maxZ: STAIR_UPPER_TURN_MAX_Z },
];

const GALLERY_PROMENADE_RECTS: readonly WalkRectXZ[] = [
  // Left & Right Main 2nd-Level Side Galleries (`z = -33.0 .. -7.15`, >= 0.60m clear of every bay passage jamb & bench!)
  { minX: -HALL_GALLERY_MAX_X, maxX: -HALL_GALLERY_MIN_X, minZ: HALL_GALLERY_MIN_Z, maxZ: -7.15 },
  { minX: HALL_GALLERY_MIN_X, maxX: HALL_GALLERY_MAX_X, minZ: HALL_GALLERY_MIN_Z, maxZ: -7.15 },
  // Left & Right Upper Stairwell Arrival Terraces (`z = -7.25 .. -5.36`, strictly north of top Flight 2 newel post at `-4.65`)
  { minX: -HALL_STAIR_FLIGHT2_MAX_X, maxX: -HALL_GALLERY_MIN_X, minZ: -7.25, maxZ: STAIR_UPPER_TURN_MAX_Z },
  { minX: HALL_GALLERY_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: -7.25, maxZ: STAIR_UPPER_TURN_MAX_Z },
  // Left & Right Upper Vestibule Overlook Walkways (protected by overlook drop rail at `9.64m` & top newel post at `9.73m`)
  { minX: -9.02, maxX: -HALL_GALLERY_MIN_X, minZ: STAIR_UPPER_TURN_MAX_Z, maxZ: HALL_MEZZANINE_MAX_Z },
  { minX: HALL_GALLERY_MIN_X, maxX: 9.02, minZ: STAIR_UPPER_TURN_MAX_Z, maxZ: HALL_MEZZANINE_MAX_Z },
  // Grand Rear Rose Window Mezzanine Balcony spanning cleanly from Left to Right overlooking the entire Great Hall!
  { minX: -9.02, maxX: 9.02, minZ: HALL_MEZZANINE_MIN_Z, maxZ: HALL_MEZZANINE_MAX_Z },
  // Smooth descent corridor into top of Flight 2 (`|x| = 10.44..11.22`, >= 0.64m clear of Flight 2 banister `9.80` & top newel `9.73`)
  { minX: -HALL_STAIR_FLIGHT2_MAX_X, maxX: -HALL_STAIR_FLIGHT2_MIN_X, minZ: STAIR_UPPER_TURN_MAX_Z, maxZ: -4.18 },
  { minX: HALL_STAIR_FLIGHT2_MIN_X, maxX: HALL_STAIR_FLIGHT2_MAX_X, minZ: STAIR_UPPER_TURN_MAX_Z, maxZ: -4.18 },
];

export interface StairwellSurfaceProfile {
  floorY: number;
  ceilingY: number;
}

/**
 * Evaluates the exact physical floor elevation and overhead ceiling/soffit height at any
 * corridor point `(u = x * side, z)` for camera floor- & soffit-avoidance collision.
 */
export function sampleStairwellSurfaceProfile(
  u: number,
  z: number,
  level: GreatHallFloorLevel
): StairwellSurfaceProfile {
  const flightRun = HALL_STAIR_FLIGHT_END_Z - HALL_STAIR_FLIGHT_START_Z; // 6.30m
  const vaultFrac = clampHall((u - 7.46) / 4.46, 0, 1);
  const vaultCeilY = 12.56 + 0.76 * Math.sin(vaultFrac * Math.PI);

  // Floor height at `(u, z)`
  let floorY = 0;
  if (z < HALL_STAIR_FLIGHT_START_Z) {
    floorY = level === 'stairs-lower' ? 0 : HALL_GALLERY_FLOOR_Y;
  } else if (z > HALL_STAIR_FLIGHT_END_Z) {
    floorY = level === 'gallery' ? HALL_GALLERY_FLOOR_Y : HALL_STAIR_MID_Y;
  } else if (level === 'gallery') {
    floorY = HALL_GALLERY_FLOOR_Y;
  } else if (u < 9.73) {
    // Flight 1 sloped stairs (`z: -4.55 -> +1.75`, `y: 0 -> 4.20m`)
    const t1 = clampHall((z - HALL_STAIR_FLIGHT_START_Z) / flightRun, 0, 1);
    floorY = t1 * HALL_STAIR_MID_Y;
  } else {
    // Flight 2 sloped stairs (`z: +1.75 -> -4.55`, `y: 4.20 -> 8.40m`)
    const t2 = clampHall((HALL_STAIR_FLIGHT_END_Z - z) / flightRun, 0, 1);
    floorY = HALL_STAIR_MID_Y + t2 * (HALL_GALLERY_FLOOR_Y - HALL_STAIR_MID_Y);
  }

  // Overhead ceiling / soffit clearance at `(u, z)`
  let ceilingY = vaultCeilY;
  if (level === 'stairs-lower') {
    if (z < HALL_STAIR_FLIGHT_START_Z) {
      // Beneath the 2nd-level arrival terrace slab (`y = 8.40m`, thickness `0.24m`)
      ceilingY = Math.min(ceilingY, HALL_GALLERY_FLOOR_Y - 0.28);
    } else if (u < 9.73) {
      // Beneath the 2nd-level upper overlook deck above Flight 1 & inner mid-landing (`y = 8.40m`)
      ceilingY = Math.min(ceilingY, HALL_GALLERY_FLOOR_Y - 0.28);
    } else if (z <= HALL_STAIR_FLIGHT_END_Z) {
      // Beneath Flight 2 sloped soffit if camera ever peeks toward outer side while on lower floor
      const t2 = clampHall((HALL_STAIR_FLIGHT_END_Z - z) / flightRun, 0, 1);
      const flight2SoffitY = HALL_STAIR_MID_Y + t2 * (HALL_GALLERY_FLOOR_Y - HALL_STAIR_MID_Y) - 0.52;
      ceilingY = Math.min(ceilingY, Math.max(floorY + 1.8, flight2SoffitY));
    }
  }

  return { floorY, ceilingY };
}

export interface GreatHallWalkableClampResult {
  x: number;
  y: number;
  z: number;
  floorLevel: GreatHallFloorLevel;
  stairSide: -1 | 0 | 1;
  insidePortalArchway: GreatHallArchwaySpec | null;
}

/**
 * Unified 3D multi-level walkable surface resolver for the Great Hall:
 *   • `'main'` (`y = 0`): Main flagstone nave, 8 Subject Portals, and Left/Right Stairway entry arches.
 *   • `'stairs-lower'` (`y = 0 -> 4.20m`): Lower entry landing, Flight 1 climbing `+Z`, sunlit mid-landing.
 *   • `'stairs-upper'` (`y = 4.20 -> 8.40m`): Mid-landing, Flight 2 climbing `-Z`, 2nd-level arrival terrace.
 *   • `'gallery'` (`y = 8.40m`): Full U-shaped 2nd-Level Cathedral Promenade (Left & Right arched galleries
 *     + Upper Vestibule Overlooks + Rear Rose Window Mezzanine Balcony!).
 */
export function clampToGreatHallWalkable(
  rawX: number,
  rawZ: number,
  prevLevel: GreatHallFloorLevel = 'main',
  prevStairSide: -1 | 0 | 1 = 0,
  doorOpen01 = 0,
  activeLeaf: EntranceDoorLeafSide = 'left',
  ignoreBenchId: string | null = null,
  southGateOpen = false,
  valleyWalkOptions?: AbbeyValleyWalkOptions
): GreatHallWalkableClampResult {
  const flightRun = HALL_STAIR_FLIGHT_END_Z - HALL_STAIR_FLIGHT_START_Z; // 6.30m

  if (prevLevel === 'valley') {
    const val = clampToAbbeyValleyWalkable(rawX, rawZ, valleyWalkOptions);
    if (val.returnedToCourtyard) {
      const cy = clampToGreatHallCourtyard(
        val.x,
        val.z,
        doorOpen01,
        activeLeaf,
        ignoreBenchId,
        southGateOpen
      );
      return {
        x: cy.x,
        y: 0,
        z: cy.z,
        floorLevel: 'courtyard',
        stairSide: 0,
        insidePortalArchway: null,
      };
    }
    return {
      x: val.x,
      y: val.y,
      z: val.z,
      floorLevel: 'valley',
      stairSide: 0,
      insidePortalArchway: null,
    };
  }

  if (prevLevel === 'courtyard') {
    const out = clampToGreatHallCourtyard(
      rawX,
      rawZ,
      doorOpen01,
      activeLeaf,
      ignoreBenchId,
      southGateOpen
    );
    if (out.enteredInteriorHall) {
      return {
        x: out.x,
        y: 0,
        z: out.z,
        floorLevel: 'main',
        stairSide: 0,
        insidePortalArchway: null,
      };
    }
    if (out.enteredValley) {
      const val = clampToAbbeyValleyWalkable(out.x, out.z, valleyWalkOptions);
      return {
        x: val.x,
        y: val.y,
        z: val.z,
        floorLevel: 'valley',
        stairSide: 0,
        insidePortalArchway: null,
      };
    }
    return {
      x: out.x,
      y: 0,
      z: out.z,
      floorLevel: 'courtyard',
      stairSide: 0,
      insidePortalArchway: null,
    };
  }

  if (prevLevel === 'main') {
    // Allow seamless pass-through across the active open cathedral doorway leaf into the courtyard!
    const passBounds = getEntranceDoorPassBoundsX(activeLeaf);
    if (doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01 && rawZ > HALL_MAX_Z - 0.08) {
      if (rawZ < 2.85 && Math.abs(rawX) <= 1.52) {
        return {
          x: rawX,
          y: 0,
          z: rawZ,
          floorLevel: 'main',
          stairSide: 0,
          insidePortalArchway: null,
        };
      }
      if (rawX >= passBounds.minX - 0.45 && rawX <= passBounds.maxX + 0.45) {
        const passX = clampHall(rawX, passBounds.minX, passBounds.maxX);
        const out = clampToGreatHallCourtyard(passX, rawZ, doorOpen01, activeLeaf, ignoreBenchId, southGateOpen);
        return {
          x: out.x,
          y: 0,
          z: out.z,
          floorLevel: 'courtyard',
          stairSide: 0,
          insidePortalArchway: null,
        };
      }
    }

    const main = clampToGreatHallFloor(rawX, rawZ, true);
    if (main.enteredStairSide !== 0) {
      return {
        x: main.x,
        y: 0,
        z: main.z,
        floorLevel: 'stairs-lower',
        stairSide: main.enteredStairSide,
        insidePortalArchway: null,
      };
    }
    return {
      x: main.x,
      y: 0,
      z: main.z,
      floorLevel: 'main',
      stairSide: 0,
      insidePortalArchway: main.insidePortalArchway,
    };
  }

  if (prevLevel === 'stairs-lower') {
    const side: -1 | 1 = prevStairSide !== 0 ? prevStairSide : rawX < 0 ? -1 : 1;
    const uRaw = rawX * side;
    const proj = projectToRectUnion(uRaw, rawZ, STAIR_LOWER_LOCAL_RECTS);
    const u = proj.x;
    const z = proj.z;
    const wx = u * side;

    if (u <= 6.45 && z <= HALL_STAIR_FLIGHT_START_Z - 0.1) {
      return {
        x: wx,
        y: 0,
        z,
        floorLevel: 'main',
        stairSide: 0,
        insidePortalArchway: null,
      };
    }
    if (u >= 9.72 && z >= STAIR_MID_TURN_MIN_Z - 0.04) {
      return {
        x: wx,
        y: HALL_STAIR_MID_Y,
        z,
        floorLevel: 'stairs-upper',
        stairSide: side,
        insidePortalArchway: null,
      };
    }
    const t = clampHall((z - HALL_STAIR_FLIGHT_START_Z) / flightRun, 0, 1);
    return {
      x: wx,
      y: t * HALL_STAIR_MID_Y,
      z,
      floorLevel: 'stairs-lower',
      stairSide: side,
      insidePortalArchway: null,
    };
  }

  if (prevLevel === 'stairs-upper') {
    const side: -1 | 1 = prevStairSide !== 0 ? prevStairSide : rawX < 0 ? -1 : 1;
    const uRaw = rawX * side;
    const proj = projectToRectUnion(uRaw, rawZ, STAIR_UPPER_LOCAL_RECTS);
    const u = proj.x;
    const z = proj.z;
    const wx = u * side;

    if (u <= 9.54 && z >= STAIR_MID_TURN_MIN_Z - 0.04) {
      return {
        x: wx,
        y: HALL_STAIR_MID_Y,
        z,
        floorLevel: 'stairs-lower',
        stairSide: side,
        insidePortalArchway: null,
      };
    }
    if (z <= HALL_STAIR_FLIGHT_START_Z - 0.08) {
      return {
        x: wx,
        y: HALL_GALLERY_FLOOR_Y,
        z,
        floorLevel: 'gallery',
        stairSide: 0,
        insidePortalArchway: null,
      };
    }
    const t = clampHall((HALL_STAIR_FLIGHT_END_Z - z) / flightRun, 0, 1);
    return {
      x: wx,
      y: HALL_STAIR_MID_Y + t * (HALL_GALLERY_FLOOR_Y - HALL_STAIR_MID_Y),
      z,
      floorLevel: 'stairs-upper',
      stairSide: side,
      insidePortalArchway: null,
    };
  }

  // Full U-shaped 2nd-Level Promenade (`floorLevel === 'gallery'`, `y = 8.40m`)
  const proj = projectToRectUnion(rawX, rawZ, GALLERY_PROMENADE_RECTS);
  const wx = proj.x;
  const wz = proj.z;
  const absX = Math.abs(wx);

  if (absX >= HALL_STAIR_FLIGHT2_MIN_X - 0.04 && wz >= HALL_STAIR_FLIGHT_START_Z + 0.03) {
    const side: -1 | 1 = wx < 0 ? -1 : 1;
    const t = clampHall((HALL_STAIR_FLIGHT_END_Z - wz) / flightRun, 0, 1);
    const safeU = clampHall(absX, HALL_STAIR_FLIGHT2_MIN_X, HALL_STAIR_FLIGHT2_MAX_X);
    return {
      x: safeU * side,
      y: HALL_STAIR_MID_Y + t * (HALL_GALLERY_FLOOR_Y - HALL_STAIR_MID_Y),
      z: wz,
      floorLevel: 'stairs-upper',
      stairSide: side,
      insidePortalArchway: null,
    };
  }

  return {
    x: wx,
    y: HALL_GALLERY_FLOOR_Y,
    z: wz,
    floorLevel: 'gallery',
    stairSide: 0,
    insidePortalArchway: null,
  };
}

export interface GreatHallNavigationState {
  /** Odysseus world X across the main nave floor, twin stairways, and 2nd-level gallery promenade. */
  wizardX: number;
  /** Odysseus world elevation Y (`0` main nave -> `4.20m` mid-landing -> `8.40m` 2nd-level promenade). */
  wizardY: number;
  /** Odysseus world Z along the nave [-32.2 .. +2.1] or upper gallery [-33.0 .. +3.18]. */
  wizardZ: number;
  /** Active architectural floor zone for deterministic multi-level stairway & gallery navigation. */
  floorLevel: GreatHallFloorLevel;
  /** Active stairwell side (`-1` left, `+1` right, `0` when on main floor or upper gallery). */
  stairSide: -1 | 0 | 1;
  /** Target world X driven by 360° scroll-wheel / keyboard movement. */
  targetWizardX: number;
  /** Target world Z driven by 360° scroll-wheel / keyboard movement. */
  targetWizardZ: number;
  /** Smoothed 2D walking speed (m/s). */
  walkSpeedMps: number;
  /** Whether Shift / Gamepad sprint button is currently held. */
  sprintHeld: boolean;
  /** Countdown timer (seconds) keeping sprint boost active during rapid scroll-wheel rolls. */
  sprintBoostTimerSec: number;
  /** Elapsed time (seconds) since the last forward scroll impulse, used to detect rapid scroll sprinting. */
  lastForwardScrollAgeSec: number;
  /** Smoothed [0..1] blend between brisk Tears of the Kingdom jog (4.4 m/s) and sprint (7.2 m/s). */
  sprintBlend01: number;
  /** Cumulative stride cycle angle (radians); emits a stone footstep every PI radians. */
  stridePhaseRad: number;
  /** Integer half-stride counter used to detect discrete left/right footfalls. */
  lastFootstepIndex: number;
  /** Strictly alternating footfall side so strides always alternate left/right. */
  nextFootstepSide: 'left' | 'right';
  /** UNBOUNDED 360° damped horizontal camera orbit yaw (radians; 0 = -Z down nave, + = left, - = right). */
  gazeYaw: number;
  targetGazeYaw: number;
  /** Damped vertical gaze pitch in radians [-1.01 .. +1.26] (-58° floor to +72° vault ceiling). */
  gazePitch: number;
  targetGazePitch: number;
  /** True while desktop mousemove controls vertical pitch; cleared if manual drag/key pitch overrides. */
  pitchDrivenByCursor: boolean;
  /** Subtle gyro / mouse parallax offset [-1..1]. */
  parallaxX: number;
  parallaxY: number;
  /** Normalized desktop cursor position (`null` when cursor leaves or on touch). */
  cursorSteerX: number | null;
  cursorSteerY: number | null;
  /** Odysseus 3D body facing yaw (radians; decoupled from camera orbit when standing still!). */
  wizardBodyYaw: number;
  /** Smoothed lateral turn banking angle (radians) for responsive 3D character lean. */
  turnLeanRad: number;
  /** Subtle independent head yaw/pitch offsets (radians) when orbiting around idle Odysseus. */
  headLookYawOffsetRad: number;
  headLookPitchOffsetRad: number;
  /** Elapsed scene time (seconds) for candle flicker & subtle breathing. */
  timeSec: number;
  /** Active one-tap / click / Gamepad A auto-glide target when approaching a distant portal across the nave. */
  autoGlideSubjectId: SubjectId | null;
  /** Active threshold crossing when gliding through an open Gothic portal. */
  crossingSubjectId: SubjectId | null;
  crossingProgress01: number;
  crossingStartX: number;
  crossingStartZ: number;
  crossingStartYaw: number;
  /** Optional dev-only measured-pace velocity state (unused during normal gameplay). */
  measuredPaceSpeedMps?: number;
  /** Optional dev-only requested slower stick speed cap (unused during normal gameplay). */
  measuredInputSpeedCapMps?: number;
  /** Optional dev-only Explorer v3 continuous stick steering state (unused during normal gameplay). */
  explorerStickActive?: boolean;
  explorerStickIntent01?: number;
  explorerStickDirX?: number;
  explorerStickDirZ?: number;
  explorerStickAgeSec?: number;
  /** Live desktop scroll-wheel travel sign (+1 forward, -1 backward, 0 inactive) for mid-walk steering & crisp stop. */
  desktopWheelSteerSign?: -1 | 0 | 1;
  desktopWheelAgeSec?: number;
  /** Smoothly damped third-person camera follow distance (prevents instant zoom snaps when entering stairs/gallery). */
  camFollowDistSmoothed?: number;
  /** Smoothly damped spring-arm scale `[0..1]` (fast-in on stone/door obstruction, silky smooth-out recovery). */
  camArmScaleSmoothed?: number;
  /** Elapsed seconds since the player's last manual camera look input (gates gentle stairwell follow-yaw assist). */
  manualLookIdleSec?: number;
  /** Live opening progress `[0..1]` of the active hinged Great Hall oak entrance door (`>= 0.72` allows courtyard pass-through). */
  entranceDoorOpen01?: number;
  /** Which cathedral oak door leaf is actively swung open (`'left'` for inside Push, `'right'` for outside Pull). */
  entranceDoorLeaf?: EntranceDoorLeafSide;
  /** Optional bench ID currently being exited right after StandUp (relaxes that single bench's OBB until clear). */
  exitingBenchId?: string | null;
  /** Shared continuous POV zoom (Wide -> Default -> Close -> First-Person -> 4x Telephoto), Free Pan, & Tap-to-Focus state. */
  cameraPov?: CameraPovState;
  /** True while Odysseus is seated on a courtyard bench (lowers First-Person eye height naturally to 1.18m). */
  isSeatedOnBench?: boolean;
  /** Smooth `[0..1]` temporary suppression of First-Person during scripted hand-switch oak door opening. */
  suppressFirstPerson01?: number;
  /** True once the two-leaf South Wrought-Iron Vista Gate is unlocked & open for Phase 2 valley exploration. */
  southGateOpen?: boolean;
  /** Optional Phase 2 valley runtime collision & surface config (cottage door, bridge samples, trail props). */
  valleyWalkOptions?: AbbeyValleyWalkOptions;
}

export interface GreatHallCameraPose {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fovDeg: number;
}

export interface AimedArchwayMatch {
  archway: GreatHallArchwaySpec;
  /** Angular offset in radians between camera gaze ray and archway center. */
  angleRad: number;
  /** Euclidean horizontal distance from Odysseus to archway threshold (meters). */
  distanceM: number;
  /** Normalized focus intensity [0..1] for golden frame glow & title reveal. */
  focusStrength01: number;
  /** True when close & aimed enough that scrolling forward glides directly into the room. */
  readyForScrollEntry: boolean;
}

export interface GreatHallStepResult {
  camera: GreatHallCameraPose;
  aimed: AimedArchwayMatch | null;
  /** Normalized aisle progress [0 = entrance, 1 = far lancet dais] for accessibility & UI. */
  aisleProgress01: number;
  /** Emits 'left' | 'right' on exact stride frames so cathedral stone footsteps stay synced. */
  footstepSide: 'left' | 'right' | null;
  /** Normalized stride intensity [0..1] for 3D Odysseus walk/jog/sprint rig. */
  strideAmplitude01: number;
  /** Smoothed sprint blend [0..1] for FOV kick, cape billow, and brisk footstep timbre. */
  sprintBlend01: number;
  /** Warm golden portal bloom intensity [0..1] as Odysseus glides through a Subject archway. */
  crossingBloom01: number;
  /** Non-null once Odysseus completes gliding through an archway threshold (`crossingProgress01 >= 1`). */
  completedEntrySubjectId: SubjectId | null;
  /** True when First-Person eye placement requires hiding Odysseus's 3D mesh so the lens never clips inside his head/hood. */
  hideAvatarForFirstPerson: boolean;
  /** Wildlife target ID whose 3D mesh should be hidden while inside Animal First-Person (`null` otherwise). */
  hiddenWildlifeId: string | null;
  /** Live optical telephoto magnification factor (`1.0 .. 4.0`, used to keep distant wildlife animating at 60 Hz when zoomed in). */
  opticalZoomFactor: number;
  /** Minimal transient HUD state (focus target label / panned state / optical zoom badge). */
  cameraPovHud: CameraPovHudSnapshot;
}

export const TAKEOFF_FIRST_STEP_PHASE_FRAC = 0.74;

/**
 * Ensures `state.cameraPov` is initialized (backward-compatible with legacy test fixtures).
 */
export function ensureGreatHallCameraPov(state: GreatHallNavigationState): CameraPovState {
  if (!state.cameraPov) {
    state.cameraPov = createCameraPovState();
  }
  return state.cameraPov;
}

/**
 * Creates initial Great Hall navigation state. If `returningFromSubjectId` is supplied,
 * spawns Odysseus right outside that chamber's bay gently angled into the hall.
 */
export function createGreatHallNavigationState(
  returningFromSubjectId?: SubjectId | null
): GreatHallNavigationState {
  if (returningFromSubjectId) {
    const arch = getArchwayBySubjectId(returningFromSubjectId);
    const returnZ = clampHall(arch.worldZ + 2.4, HALL_MIN_Z, HALL_MAX_Z);
    const returnX = arch.side === 'left' ? -2.2 : 2.2;
    const gentleYaw = arch.side === 'left' ? -0.42 : 0.42;
    return {
      wizardX: returnX,
      wizardY: 0,
      wizardZ: returnZ,
      floorLevel: 'main',
      stairSide: 0,
      targetWizardX: returnX,
      targetWizardZ: returnZ,
      walkSpeedMps: 0,
      sprintHeld: false,
      sprintBoostTimerSec: 0,
      lastForwardScrollAgeSec: 99,
      sprintBlend01: 0,
      stridePhaseRad: TAKEOFF_FIRST_STEP_PHASE_FRAC * Math.PI,
      lastFootstepIndex: 0,
      nextFootstepSide: 'left',
      gazeYaw: gentleYaw,
      targetGazeYaw: gentleYaw,
      gazePitch: 0.025,
      targetGazePitch: 0.025,
      pitchDrivenByCursor: false,
      parallaxX: 0,
      parallaxY: 0,
      cursorSteerX: null,
      cursorSteerY: null,
      wizardBodyYaw: gentleYaw,
      turnLeanRad: 0,
      headLookYawOffsetRad: 0,
      headLookPitchOffsetRad: 0,
      timeSec: 0,
      autoGlideSubjectId: null,
      crossingSubjectId: null,
      crossingProgress01: 0,
      crossingStartX: returnX,
      crossingStartZ: returnZ,
      crossingStartYaw: gentleYaw,
      cameraPov: createCameraPovState(),
    };
  }

  return {
    wizardX: 0,
    wizardY: 0,
    wizardZ: HALL_START_Z,
    floorLevel: 'main',
    stairSide: 0,
    targetWizardX: 0,
    targetWizardZ: HALL_START_Z,
    walkSpeedMps: 0,
    sprintHeld: false,
    sprintBoostTimerSec: 0,
    lastForwardScrollAgeSec: 99,
    sprintBlend01: 0,
    stridePhaseRad: TAKEOFF_FIRST_STEP_PHASE_FRAC * Math.PI,
    lastFootstepIndex: 0,
    nextFootstepSide: 'left',
    gazeYaw: 0,
    targetGazeYaw: 0,
    gazePitch: 0.025,
    targetGazePitch: 0.025,
    pitchDrivenByCursor: false,
    parallaxX: 0,
    parallaxY: 0,
    cursorSteerX: null,
    cursorSteerY: null,
    wizardBodyYaw: 0,
    turnLeanRad: 0,
    headLookYawOffsetRad: 0,
    headLookPitchOffsetRad: 0,
    timeSec: 0,
    autoGlideSubjectId: null,
    crossingSubjectId: null,
    crossingProgress01: 0,
    crossingStartX: 0,
    crossingStartZ: HALL_START_Z,
    crossingStartYaw: 0,
    cameraPov: createCameraPovState(),
  };
}

/**
 * Begins a silky 0.65s continuous momentum glide into the specified Subject Chamber portal.
 */
export function beginArchwayWalkThrough(
  state: GreatHallNavigationState,
  subjectId: SubjectId
): void {
  if (state.crossingSubjectId === subjectId) return;
  notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(state));
  state.autoGlideSubjectId = null;
  state.desktopWheelSteerSign = 0;
  state.crossingSubjectId = subjectId;
  state.crossingProgress01 = 0;
  state.crossingStartX = state.wizardX;
  state.crossingStartZ = state.wizardZ;
  state.crossingStartYaw = state.gazeYaw;
}

/**
 * Triggers the standard archway walk-through transition once collision-resolved
 * manual movement crosses inward across a physical portal sill (`insidePortalArchway`).
 */
export function commitManualCrossing(
  nav: GreatHallNavigationState,
  previousX: number,
  portal: GreatHallArchwaySpec | null
): void {
  if (!portal || nav.crossingSubjectId || nav.autoGlideSubjectId || nav.floorLevel !== 'main') return;
  const intoRoom = Math.sign(portal.worldX) * (nav.wizardX - previousX);
  if (intoRoom > 0) {
    beginArchwayWalkThrough(nav, portal.subjectId);
  }
}

/**
 * Engages smooth Tears-of-the-Kingdom Portal Auto-Glide when the user taps/clicks a portal,
 * presses Enter, or presses Gamepad `A`:
 *   • If Odysseus is already at the portal threshold (`<= 4.4m`), immediately crosses inside.
 *   • Otherwise smoothly steers gaze & jogs Odysseus directly across the stone floor into the
 *     chosen portal bay and seamlessly transitions into `beginArchwayWalkThrough` without snapping!
 */
export function engageArchwayAutoGlide(
  state: GreatHallNavigationState,
  subjectId: SubjectId
): void {
  if (state.crossingSubjectId || state.floorLevel !== 'main') return;
  notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(state));
  const arch = getArchwayBySubjectId(subjectId);
  const distToArch = Math.hypot(arch.worldX - state.wizardX, arch.worldZ - state.wizardZ);
  state.cursorSteerX = null;
  state.desktopWheelSteerSign = 0;
  if (distToArch <= 2.1 && Math.abs(state.wizardX) >= 5.4) {
    beginArchwayWalkThrough(state, subjectId);
    return;
  }
  state.autoGlideSubjectId = subjectId;
}

/**
 * Applies scroll-wheel or continuous directional thrust along the current 360° camera heading:
 *   • `thrustUnits > 0` (rolling mouse wheel FORWARD / away from user, `deltaY < 0`)
 *     propels Odysseus briskly along `(-sin(gazeYaw), -cos(gazeYaw))` across the full 2D floor,
 *     up the twin stone staircases, and along the entire 2nd-level U-shaped cathedral promenade.
 *   • `thrustUnits < 0` (rolling mouse wheel BACKWARD / toward user, `deltaY > 0`)
 *     moves Odysseus toward the camera.
 *   • Never hijacks player control near archways: Odysseus stays 100% steerable right up to the
 *     portal sill and only enters when his body physically steps across the `|x| >= 6.38m` threshold!
 */
export function applyGreatHallScrollThrust(
  state: GreatHallNavigationState,
  thrustUnits: number,
  _aimedArchway: AimedArchwayMatch | null,
  options?: {
    sprintHeld?: boolean;
    isContinuousKey?: boolean;
    isTouchWheel?: boolean;
    isDesktopWheel?: boolean;
    /** Dev-only GLB walk test option: prevents ordinary scroll bursts from auto-triggering sprint boost. */
    disableScrollSprintBoost?: boolean;
  }
): void {
  if (!Number.isFinite(thrustUnits) || Math.abs(thrustUnits) < 1e-4) return;
  notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(state));

  if (options?.sprintHeld !== undefined) {
    state.sprintHeld = options.sprintHeld;
  }

  // Wheel destinations use the full active walk pace rather than a prior partial stick cap
  state.measuredInputSpeedCapMps = undefined;
  state.explorerStickActive = false;
  state.explorerStickIntent01 = 0;

  if (state.crossingSubjectId) {
    if (thrustUnits < -0.2 && state.crossingProgress01 < 0.55) {
      state.crossingSubjectId = null;
      state.crossingProgress01 = 0;
      state.targetWizardX = clampHall(state.wizardX * 0.78, -HALL_NAVE_HALF_WIDTH_X, HALL_NAVE_HALF_WIDTH_X);
      state.targetWizardZ = state.wizardZ;
    } else if (thrustUnits > 0) {
      state.crossingProgress01 = clampHall(
        state.crossingProgress01 + thrustUnits * 0.08,
        0,
        1
      );
    }
    return;
  }

  // Any manual scroll input during CTA auto-glide restores direct player control if reversing or on wheel
  if (state.autoGlideSubjectId) {
    if (thrustUnits < -0.05 || options?.isTouchWheel || options?.isDesktopWheel) {
      state.autoGlideSubjectId = null;
      state.targetWizardX = state.wizardX;
      state.targetWizardZ = state.wizardZ;
      if (thrustUnits < 0) return;
    } else if (thrustUnits > 0.2) {
      if (!options?.disableScrollSprintBoost) {
        state.sprintBoostTimerSec = 0.55;
      }
      return;
    }
  }

  const isDesktopWheel = Boolean(options?.isDesktopWheel && !options?.isTouchWheel);

  // Detect rapid scroll-wheel flicks to engage Tears of the Kingdom Sprint Boost
  // (disabled on mobile touch wheel & fine desktop wheel so desktop scroll never coasts uncontrollably)
  if (
    !options?.isContinuousKey &&
    !options?.isTouchWheel &&
    !isDesktopWheel &&
    !options?.disableScrollSprintBoost &&
    thrustUnits > 0.22
  ) {
    if (state.lastForwardScrollAgeSec <= 0.25) {
      state.sprintBoostTimerSec = 0.65;
    }
    state.lastForwardScrollAgeSec = 0;
  } else if ((options?.disableScrollSprintBoost || isDesktopWheel) && !state.sprintHeld) {
    state.sprintBoostTimerSec = 0;
  }

  const isSprinting =
    !options?.isTouchWheel &&
    (isDesktopWheel ? state.sprintHeld : state.sprintHeld || state.sprintBoostTimerSec > 0);
  const metersPerThrustUnit = isDesktopWheel
    ? isSprinting
      ? 1.55
      : 0.9
    : isSprinting
      ? 3.1
      : 2.35;
  const maxLeadMeters = options?.isTouchWheel
    ? 2.4
    : isDesktopWheel
      ? isSprinting
        ? 2.8
        : 1.32
      : isSprinting
        ? 9.2
        : 6.8;

  const forwardX = -Math.sin(state.gazeYaw);
  const forwardZ = -Math.cos(state.gazeYaw);
  const stepVecX = forwardX * thrustUnits * metersPerThrustUnit;
  const stepVecZ = forwardZ * thrustUnits * metersPerThrustUnit;

  const existingLeadX = state.targetWizardX - state.wizardX;
  const existingLeadZ = state.targetWizardZ - state.wizardZ;
  const isReversing = existingLeadX * stepVecX + existingLeadZ * stepVecZ < 0;
  const anchorX = isReversing ? state.wizardX : state.targetWizardX;
  const anchorZ = isReversing ? state.wizardZ : state.targetWizardZ;

  const rawTargetX = anchorX + stepVecX;
  const rawTargetZ = anchorZ + stepVecZ;
  const clamped = clampToGreatHallWalkable(
    rawTargetX,
    rawTargetZ,
    state.floorLevel ?? 'main',
    state.stairSide ?? 0,
    state.entranceDoorOpen01 ?? 0,
    state.entranceDoorLeaf ?? 'left',
    state.exitingBenchId ?? null,
    Boolean(state.southGateOpen),
    state.valleyWalkOptions
  );

  const leadDx = clamped.x - state.wizardX;
  const leadDz = clamped.z - state.wizardZ;
  const leadDist = Math.hypot(leadDx, leadDz);
  if (leadDist > maxLeadMeters) {
    const scale = maxLeadMeters / leadDist;
    state.targetWizardX = state.wizardX + leadDx * scale;
    state.targetWizardZ = state.wizardZ + leadDz * scale;
  } else {
    state.targetWizardX = clamped.x;
    state.targetWizardZ = clamped.z;
  }

  if (isDesktopWheel) {
    state.desktopWheelSteerSign = thrustUnits >= 0 ? 1 : -1;
    state.desktopWheelAgeSec = 0;
  } else {
    state.desktopWheelSteerSign = 0;
  }
}

/**
 * Applies smooth 360° camera-relative 2D movement from an Amazon Luna / Xbox dual-stick Left Stick
 * (`moveRight` in `[-1..1]`, `moveForward` in `[-1..1]`).
 */
export function applyGreatHallStickMove(
  state: GreatHallNavigationState,
  moveRight: number,
  moveForward: number,
  dtSec: number,
  _aimedArchway: AimedArchwayMatch | null,
  sprintHeld = false,
  maxWalkSpeedMps?: number
): void {
  const mr = Number.isFinite(moveRight) ? clampHall(moveRight, -1, 1) : 0;
  const mf = Number.isFinite(moveForward) ? clampHall(moveForward, -1, 1) : 0;
  const mag = Math.hypot(mr, mf);
  state.sprintHeld = sprintHeld;
  if (mag < 1e-3 || state.crossingSubjectId) {
    state.explorerStickActive = false;
    state.explorerStickIntent01 = 0;
    return;
  }

  notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(state));

  // Any manual stick movement immediately overrides scripted CTA auto-glide so player stays in direct control
  if (state.autoGlideSubjectId) {
    state.autoGlideSubjectId = null;
  }
  state.desktopWheelSteerSign = 0;

  const dt = clampHall(dtSec, 0, 0.12);
  const hasMeasuredCap =
    !sprintHeld &&
    maxWalkSpeedMps !== undefined &&
    Number.isFinite(maxWalkSpeedMps) &&
    maxWalkSpeedMps > 0;
  const speed = sprintHeld ? TOTK_SPRINT_MPS : hasMeasuredCap ? maxWalkSpeedMps : TOTK_JOG_MPS;
  const clampedMag = Math.min(1, mag);
  const normScale = mag > 1 ? 1 / mag : 1;
  state.measuredInputSpeedCapMps = hasMeasuredCap ? clampedMag * maxWalkSpeedMps : undefined;

  const forwardX = -Math.sin(state.gazeYaw);
  const forwardZ = -Math.cos(state.gazeYaw);
  const rightX = Math.cos(state.gazeYaw);
  const rightZ = -Math.sin(state.gazeYaw);

  const dirX = (forwardX * mf + rightX * mr) / mag;
  const dirZ = (forwardZ * mf + rightZ * mr) / mag;
  state.explorerStickActive = true;
  state.explorerStickIntent01 = clampedMag;
  state.explorerStickDirX = dirX;
  state.explorerStickDirZ = dirZ;
  state.explorerStickAgeSec = 0;

  const worldVx = (forwardX * mf + rightX * mr) * normScale * speed;
  const worldVz = (forwardZ * mf + rightZ * mr) * normScale * speed;

  // Project a short lead ahead of Odysseus so exponential damping / measured braking glides without overshoot
  const leadSec = 0.24;
  const rawX = state.wizardX + worldVx * (dt + leadSec);
  const rawZ = state.wizardZ + worldVz * (dt + leadSec);
  const clamped = clampToGreatHallWalkable(
    rawX,
    rawZ,
    state.floorLevel ?? 'main',
    state.stairSide ?? 0,
    state.entranceDoorOpen01 ?? 0,
    state.entranceDoorLeaf ?? 'left',
    state.exitingBenchId ?? null,
    Boolean(state.southGateOpen),
    state.valleyWalkOptions
  );
  state.targetWizardX = clamped.x;
  state.targetWizardZ = clamped.z;
}

/**
 * Applies UNBOUNDED 360° horizontal orbit yaw and full floor-to-vault vertical pitch deltas.
 */
export function applyGreatHallLookDelta(
  state: GreatHallNavigationState,
  dYawRad: number,
  dPitchRad: number
): void {
  if (state.crossingSubjectId) return;
  const pov = ensureGreatHallCameraPov(state);
  const sens = getCameraPovLookSensitivityScale(pov);
  const effYaw = dYawRad * sens;
  const effPitch = dPitchRad * sens;
  if (state.autoGlideSubjectId && (Math.abs(effYaw) > 0.015 || Math.abs(effPitch) > 0.015)) {
    state.autoGlideSubjectId = null;
    state.targetWizardX = state.wizardX;
    state.targetWizardZ = state.wizardZ;
  }
  state.targetGazeYaw += effYaw;
  if (Math.abs(effYaw) > 1e-4 || Math.abs(effPitch) > 1e-4) {
    state.manualLookIdleSec = 0;
    pov.perchLookoutAligned = true;
  }
  if (Math.abs(effPitch) > 1e-6) {
    state.pitchDrivenByCursor = false;
    state.targetGazePitch = clampHall(
      state.targetGazePitch + effPitch,
      CAMERA_MIN_PITCH_RAD,
      CAMERA_MAX_PITCH_RAD
    );
  }
}

/**
 * Updates normalized desktop cursor steering target (`normX, normY in [-1..1]`, or `null` to stop).
 */
export function setGreatHallCursorSteer(
  state: GreatHallNavigationState,
  normX: number | null,
  normY: number | null
): void {
  state.cursorSteerX = normX === null ? null : clampHall(normX, -1, 1);
  state.cursorSteerY = normY === null ? null : clampHall(normY, -1, 1);
  if (normY !== null) {
    state.pitchDrivenByCursor = true;
  }
}

/**
 * Adjusts the continuous POV zoom axis (`Wide -> Default -> Close Over-the-Shoulder ->
 * First-Person -> 4x Optical Telephoto`), or zooms around an active Tap-to-Focus subject.
 */
export function applyGreatHallCameraZoomDelta(
  state: GreatHallNavigationState,
  zoomDelta: number
): void {
  if (state.crossingSubjectId) return;
  applyCameraPovZoomDelta(ensureGreatHallCameraPov(state), zoomDelta);
}

/**
 * Pans the camera pivot smoothly off Odysseus (or hands off from Tap-to-Focus into Free Pan).
 */
export function applyGreatHallCameraPanDelta(
  state: GreatHallNavigationState,
  dxNorm: number,
  dyNorm: number
): void {
  if (state.crossingSubjectId) return;
  const pov = ensureGreatHallCameraPov(state);
  const sens = getCameraPovLookSensitivityScale(pov);
  const panScaleM = Math.max(2.2, 6.2 * sens);
  state.manualLookIdleSec = 0;
  state.pitchDrivenByCursor = false;
  applyCameraPovPanDelta(
    pov,
    dxNorm,
    dyNorm,
    state.gazeYaw,
    state.gazePitch,
    state.wizardX,
    (state.wizardY ?? 0) + 1.55,
    state.wizardZ,
    panScaleM
  );
}

/**
 * Engages Tap-to-Focus inspection on a courtyard wildlife actor or architectural landmark,
 * aligning gaze smoothly toward the subject (or looking outward over the scenic vista when
 * focusing a bird perched on a cathedral wall ledge!).
 */
export function engageGreatHallCameraFocus(
  state: GreatHallNavigationState,
  target: CameraFocusTarget,
  options?: {
    /** Outward wall normal (e.g., for stairwell portraits) so the camera frames the front cleanly. */
    preferredViewFromNormal?: { x: number; z: number } | null;
    /** Current world camera position used to choose the shortest gentle approach angle. */
    currentCamPos?: { x: number; y: number; z: number } | null;
  }
): void {
  if (state.crossingSubjectId) return;
  const pov = ensureGreatHallCameraPov(state);
  state.autoGlideSubjectId = null;
  state.cursorSteerX = null;
  state.cursorSteerY = null;
  state.pitchDrivenByCursor = false;
  state.manualLookIdleSec = 0;
  pov.perchLookoutAligned = false;

  engageCameraFocusTarget(pov, target);

  // Choose an unobtrusive, natural approach angle looking into the target
  let desiredYaw = state.gazeYaw;
  let desiredPitch = -0.14;

  const wallNormal = options?.preferredViewFromNormal;
  if (wallNormal && Math.hypot(wallNormal.x, wallNormal.z) > 0.1) {
    // Camera stands along `+wallNormal` looking toward `-wallNormal` (`fwd = (-sin(yaw), -cos(yaw)) = (-nx, -nz)`)
    desiredYaw = Math.atan2(wallNormal.x, wallNormal.z);
    desiredPitch = -0.04;
  } else if (target.id === 'wildlife:eagle' && typeof (target.isFlying ? target.yawRad : (target.perchYawRad ?? target.yawRad)) === 'number') {
    // Frame behind & downward over the soaring OR perched Golden Eagle looking out across the Abbey & Village!
    if (!target.isFlying && typeof target.perchYawRad === 'number') {
      desiredYaw = target.perchYawRad;
      desiredPitch = target.perchCameraPitchRad ?? -0.32;
      if (typeof target.perchCameraDistM === 'number') {
        pov.targetFocusOrbitDist = clampHall(target.perchCameraDistM, target.minDistM, target.maxDistM);
      }
      pov.perchLookoutAligned = true;
    } else {
      desiredYaw = (target.yawRad ?? 0) + 0.16;
      desiredPitch = -0.24;
    }
  } else if (
    target.category === 'wildlife' &&
    target.id !== 'wildlife:peacock' &&
    (target.isWallBackedPerch || target.isInsideHall) &&
    !target.isFlying &&
    typeof (target.perchYawRad ?? target.yawRad) === 'number'
  ) {
    // Bird perched inside the cathedral or on a cathedral wall ledge -> immediately share what the bird is looking at!
    desiredYaw = (target.perchYawRad ?? target.yawRad)!;
    desiredPitch =
      typeof target.perchCameraPitchRad === 'number'
        ? target.perchCameraPitchRad
        : target.isInsideHall
          ? target.y < 4.5
            ? 0.08
            : -0.04
          : -0.10;
    pov.perchLookoutAligned = true;
  } else {
    const camPos = options?.currentCamPos;
    const fromX = camPos ? camPos.x : state.wizardX;
    const fromY = camPos ? camPos.y : (state.wizardY ?? 0) + 1.55;
    const fromZ = camPos ? camPos.z : state.wizardZ;
    const toTargetX = target.x - fromX;
    const toTargetZ = target.z - fromZ;
    const horizDist = Math.hypot(toTargetX, toTargetZ);
    if (horizDist > 0.15) {
      desiredYaw = Math.atan2(-toTargetX, -toTargetZ);
      const dy = target.y - fromY;
      // Gently frame looking slightly down at ground/bench wildlife, or slightly up at tree-branch squirrels & macro bees
      const rawPitch = Math.atan2(dy, Math.max(0.8, horizDist));
      desiredPitch = clampHall(rawPitch, -0.42, 0.58);
      if (target.macroScale) {
        desiredPitch = clampHall(desiredPitch, -0.12, 0.24);
      } else if (target.category === 'wildlife' && target.y < 1.35) {
        desiredPitch = clampHall(Math.min(desiredPitch, -0.12), -0.34, 0.15);
      }
    }
  }

  state.targetGazeYaw = state.gazeYaw + shortestAngleDelta(state.gazeYaw, desiredYaw);
  state.targetGazePitch = clampHall(desiredPitch, CAMERA_MIN_PITCH_RAD, CAMERA_MAX_PITCH_RAD);
}

/**
 * Smoothly returns camera focus/pan back onto Odysseus (optionally resetting zoom as well).
 */
export function recenterGreatHallCamera(
  state: GreatHallNavigationState,
  options?: { resetZoomToDefault?: boolean; easeTelephotoToFirstPerson?: boolean }
): void {
  const pov = ensureGreatHallCameraPov(state);
  recenterCameraOnOdysseus(pov, options);
  state.manualLookIdleSec = 0;
}

/**
 * Resolves which of the 8 open Gothic portals the viewer is currently looking toward
 * across any 360-degree camera angle (disabled while exploring the stairways or 2nd-level gallery).
 */
export function resolveAimedArchway(
  wizardX: number,
  wizardZ: number,
  gazeYaw: number,
  wizardY = 0
): AimedArchwayMatch | null {
  if (wizardY > 1.2) return null;
  const lookDirX = -Math.sin(gazeYaw);
  const lookDirZ = -Math.cos(gazeYaw);

  let best: AimedArchwayMatch | null = null;
  let bestScore = -Infinity;

  for (const arch of GREAT_HALL_ARCHWAYS) {
    const dx = arch.worldX - wizardX;
    const dz = arch.worldZ - wizardZ;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.35 || dist > 24.0) continue;

    const dot = clampHall((dx * lookDirX + dz * lookDirZ) / dist, -1, 1);
    const angleRad = Math.acos(dot);
    if (angleRad > 0.72) continue;

    const angleFactor = 1 - angleRad / 0.72;
    const distFactor = 1 - clampHall((dist - 4.0) / 19.0, 0, 1);
    const focusStrength01 = clampHall(angleFactor * 0.72 + distFactor * 0.38, 0, 1);

    const facingOutward =
      (arch.side === 'left' && lookDirX < -0.34) ||
      (arch.side === 'right' && lookDirX > 0.34);
    const readyForScrollEntry =
      facingOutward &&
      dist <= 4.5 &&
      Math.abs(wizardX) >= 4.75 &&
      Math.abs(wizardZ - arch.worldZ) <= HALL_BAY_OPENING_HALF_WIDTH_Z + 0.15 &&
      angleRad <= 0.56;

    const score = focusStrength01 + (readyForScrollEntry ? 0.35 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = {
        archway: arch,
        angleRad,
        distanceM: dist,
        focusStrength01,
        readyForScrollEntry,
      };
    }
  }

  return best;
}

/**
 * Accurate tiered 3D solid volume test for the Great Hall cathedral exterior (with `0.18m` camera wall pad):
 *   1. Main Nave & Clerestory block (`|x| <= 7.82`, `z in [-35.58, +4.34]`, `y <= 16.55`) with open-door cutout.
 *   2. Pitched 48° Slate Nave Roof prism tapering from `|x| = 7.88` at `y = 16.4` to `0.36` at ridge `y = 24.65`.
 *   3. East & West Lower Side Aisles strictly up to the lowered aisle roof (`|x| <= 12.32`, `y <= 13.72`) —
 *      keeping the entire open terrace above `y = 13.72m` (around aisle merlons!) 100% unobstructed for 360° orbit!
 *   4. Twin South Belfry Towers (`|x| in [7.25, 12.38]`, `z in [-1.45, +4.65]`, `y <= 25.80`).
 */
export function isPointInsideExteriorCathedralSolid(
  x: number,
  y: number,
  z: number,
  doorOpen01: number
): boolean {
  if (y < 0 || y > 25.80) return false;
  if (z < -35.58 || z > 4.65) return false;
  const absX = Math.abs(x);
  if (absX > 12.38) return false;

  // Open oak entrance doorway passage (`|x| < 2.15, z > 1.0, y < 4.9`) when door is open!
  if (
    doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01 &&
    absX < 2.15 &&
    z > 1.0 &&
    y < 4.9
  ) {
    return false;
  }

  // 1. Twin South Belfry Towers (`|x| in [7.25, 12.38]`, `z in [-1.45, +4.65]`, `y <= 25.80`)
  if (absX >= 7.25 && absX <= 12.38 && z >= -1.45 && z <= 4.65 && y <= 25.80) {
    return true;
  }
  // 2. Main Nave lower + clerestory block (`|x| <= 7.82`, `z in [-35.58, +4.28]`, `y <= 16.55`)
  if (absX <= 7.82 && z >= -35.58 && z <= 4.28 && y <= 16.55) {
    return true;
  }
  // 3. Pitched 48° Slate Nave Roof prism (`y in [16.40, 24.65]`)
  if (z >= -35.58 && z <= 4.28 && y > 16.40 && y <= 24.65) {
    const roofFrac = clampHall((y - 16.40) / (24.65 - 16.40), 0, 1);
    const halfW = 7.88 * (1 - roofFrac) + 0.36;
    if (absX <= halfW) return true;
  }
  // 4. Lower East & West Side Aisles strictly below lowered aisle roof (`y <= 13.72m`)
  if (absX <= 12.32 && z >= -35.48 && z <= -1.20 && y <= 13.72) {
    return true;
  }
  return false;
}

/**
 * Smooth spring-arm raycast (`tHit in [0..1]`) from `(pivotX, pivotY, pivotZ)` toward
 * `(rawX, rawY, rawZ)` against the exact tiered exterior cathedral silhouette — eliminates
 * jarring face-to-face AABB teleporting during aerial bird flights & perched ledge orbits!
 */
export function computeExteriorCathedralCameraSpringArmT(
  pivotX: number,
  pivotY: number,
  pivotZ: number,
  rawX: number,
  rawY: number,
  rawZ: number,
  doorOpen01: number
): number {
  const dx = rawX - pivotX;
  const dy = rawY - pivotY;
  const dz = rawZ - pivotZ;
  const steps = 16;
  let lastClearT = 0;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = pivotX + dx * t;
    const sy = pivotY + dy * t;
    const sz = pivotZ + dz * t;
    if (isPointInsideExteriorCathedralSolid(sx, sy, sz, doorOpen01)) {
      // Refine exact contact point via 6 binary-search iterations for silky-smooth wall pullback
      let lo = lastClearT;
      let hi = t;
      for (let b = 0; b < 6; b++) {
        const mid = (lo + hi) * 0.5;
        if (
          isPointInsideExteriorCathedralSolid(
            pivotX + dx * mid,
            pivotY + dy * mid,
            pivotZ + dz * mid,
            doorOpen01
          )
        ) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      return lo;
    }
    lastClearT = t;
  }
  return 1;
}

/**
 * Advances 3D Odysseus, unbounded 360° + floor-to-vault spherical camera, brisk Tears of the Kingdom
 * jog/sprint across the 2D Great Hall floor, 0.65s portal momentum glide, and stone footsteps by `dtSec`.
 */
export interface ExplorerMotionAdapter {
  computeStep: (
    dtSec: number,
    intent01: number,
    remainingWorldM: number
  ) => { speedWorldMps: number; stepWorldM: number };
  onPostCollision?: (realizedWorldDist: number, dtSec: number) => void;
}

export interface V4GreatHallTravelAdapter {
  stepFree: (
    dtSec: number,
    wizardX: number,
    wizardZ: number,
    gazeYaw: number,
    yawDeltaRad: number
  ) => {
    nextX: number;
    nextZ: number;
    requestedWorldDist: number;
    intendedDirX?: number;
    intendedDirZ?: number;
  };
  stepGoal: (
    dtSec: number,
    wizardX: number,
    wizardZ: number,
    goalX: number,
    goalZ: number
  ) => { nextX: number; nextZ: number; requestedWorldDist: number };
  onPostCollision?: (requestedWorldDist: number, realizedWorldDist: number) => void;
}

export function stepGreatHallState(
  state: GreatHallNavigationState,
  dtSec: number,
  options?: {
    isPortraitMobile?: boolean;
    reducedMotion?: boolean;
    /** Dev-only GLB test option: caps normal walking speed (in world m/s) BEFORE applying displacement. */
    measuredPaceMaxSpeedMps?: number;
    /** Dev-only Explorer v3 speed adapter (calls `desiredSpeed` + `approachSpeed` before displacement). */
    explorerMotion?: ExplorerMotionAdapter;
    /** Dev-only Explorer v4 travel controller adapter (uses `createTravel()` directly). */
    v4TravelMotion?: V4GreatHallTravelAdapter;
    /** When true, preserves scripted choreography root `(wizardX, wizardZ)` without running walkable clamp. */
    skipWalkableClamp?: boolean;
  }
): GreatHallStepResult {
  const dt = clampHall(dtSec, 0, 0.22);
  const isPortrait = Boolean(options?.isPortraitMobile);
  const reducedMotion = Boolean(options?.reducedMotion);
  const explorerMotion = options?.explorerMotion;
  const v4TravelMotion = options?.v4TravelMotion;
  state.timeSec += dt;
  state.lastForwardScrollAgeSec = Math.min(99, state.lastForwardScrollAgeSec + dt);
  state.sprintBoostTimerSec = Math.max(0, state.sprintBoostTimerSec - dt);
  if (state.explorerStickActive) {
    state.explorerStickAgeSec = (state.explorerStickAgeSec ?? 0) + dt;
    if (state.explorerStickAgeSec > 0.09) {
      state.explorerStickActive = false;
      state.explorerStickIntent01 = 0;
      state.targetWizardX = state.wizardX;
      state.targetWizardZ = state.wizardZ;
    }
  }

  const prevX = state.wizardX;
  const prevZ = state.wizardZ;
  const prevBodyYaw = state.wizardBodyYaw;
  let completedEntrySubjectId: SubjectId | null = null;
  let crossingBloom01 = 0;
  let intendedSteerDirX = 0;
  let intendedSteerDirZ = 0;

  if (state.crossingSubjectId) {
    const arch = getArchwayBySubjectId(state.crossingSubjectId);
    const crossDurationSec = reducedMotion ? 0.28 : PORTAL_GLIDE_DURATION_SEC;
    state.crossingProgress01 = clampHall(
      state.crossingProgress01 + dt / crossDurationSec,
      0,
      1
    );
    // Smooth momentum curve that maintains brisk entry speed right through the golden portal veil
    const p = state.crossingProgress01;
    const s = p * (0.45 + 0.55 * smoothstepHall01(p));

    const destX = arch.side === 'left' ? -6.95 : 6.95;
    const destZ = arch.worldZ;
    const destYaw = arch.side === 'left' ? Math.PI * 0.5 : -Math.PI * 0.5;

    state.wizardX = lerpHall(state.crossingStartX, destX, s);
    const zCurve = smoothstepHall01(Math.min(1, p * 1.35));
    state.wizardZ = lerpHall(state.crossingStartZ, destZ, zCurve);
    state.targetWizardX = state.wizardX;
    state.targetWizardZ = state.wizardZ;

    state.gazeYaw = dampAngle(state.crossingStartYaw, destYaw, 14, p * crossDurationSec);
    state.targetGazeYaw = state.gazeYaw;
    state.gazePitch = dampHall(state.gazePitch, 0.04, 10, dt);
    state.wizardBodyYaw = dampAngle(state.wizardBodyYaw, destYaw, 16, dt);

    // Reach 100% opaque transition curtain by p = 0.84 so camera never clips into the portal plane!
    crossingBloom01 = smoothstepHall01(clampHall((p - 0.12) / 0.72, 0, 1));

    if (state.crossingProgress01 >= 1) {
      completedEntrySubjectId = state.crossingSubjectId;
    }
  } else if (state.autoGlideSubjectId) {
    const arch = getArchwayBySubjectId(state.autoGlideSubjectId);
    const approachX = arch.side === 'left' ? -6.15 : 6.15;
    const approachZ = arch.worldZ;
    const toBayDx = approachX - state.wizardX;
    const toBayDz = approachZ - state.wizardZ;
    const toBayDist = Math.hypot(toBayDx, toBayDz);

    // Aim gaze smoothly toward the portal opening as Odysseus walks purposefully into the bay
    const lookDx = arch.worldX - state.wizardX;
    const lookDz = arch.worldZ - state.wizardZ;
    const desiredYaw = Math.atan2(-lookDx, -lookDz);
    state.targetGazeYaw = state.gazeYaw + shortestAngleDelta(state.gazeYaw, desiredYaw);
    state.targetGazePitch = dampHall(state.targetGazePitch, 0.03, 7.5, dt);
    state.gazeYaw = dampAngle(state.gazeYaw, desiredYaw, 8.5, dt);
    state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 9.0, dt);

    let stepLen: number;
    let v4RequestedWorldDist = 0;
    if (v4TravelMotion) {
      state.sprintBlend01 = dampHall(state.sprintBlend01, 0, 12.0, dt);
      const zDiff = Math.abs(toBayDz);
      const goalX =
        zDiff > 2.2
          ? clampHall(arch.side === 'left' ? -3.1 : 3.1, -HALL_NAVE_HALF_WIDTH_X, HALL_NAVE_HALF_WIDTH_X)
          : approachX;
      const goalZ = approachZ;
      const goalStep = v4TravelMotion.stepGoal(dt, state.wizardX, state.wizardZ, goalX, goalZ);
      v4RequestedWorldDist = goalStep.requestedWorldDist;
      stepLen = v4RequestedWorldDist;
      if (toBayDist <= 0.45) {
        beginArchwayWalkThrough(state, arch.subjectId);
      } else {
        const clampedFloor = clampToGreatHallFloor(goalStep.nextX, goalStep.nextZ);
        state.wizardX = clampedFloor.x;
        state.wizardZ = clampedFloor.z;
        state.targetWizardX = state.wizardX;
        state.targetWizardZ = state.wizardZ;
        const realized = Math.hypot(state.wizardX - prevX, state.wizardZ - prevZ);
        v4TravelMotion.onPostCollision?.(v4RequestedWorldDist, realized);
        if (clampedFloor.insidePortalArchway?.subjectId === arch.subjectId) {
          beginArchwayWalkThrough(state, arch.subjectId);
        }
      }
    } else if (explorerMotion && !state.sprintHeld) {
      state.sprintBlend01 = dampHall(state.sprintBlend01, 0, 9.0, dt);
      const stepInfo = explorerMotion.computeStep(dt, 1.0, toBayDist);
      stepLen = Math.min(toBayDist, stepInfo.stepWorldM);
      if (toBayDist <= 0.45) {
        beginArchwayWalkThrough(state, arch.subjectId);
      } else {
        const zDiff = Math.abs(toBayDz);
        let moveX: number;
        let moveZ: number;
        if (zDiff > 2.2) {
          const naveSafeX = clampHall(
            arch.side === 'left' ? -3.1 : 3.1,
            -HALL_NAVE_HALF_WIDTH_X,
            HALL_NAVE_HALF_WIDTH_X
          );
          const legDx = naveSafeX - state.wizardX;
          const legDz = approachZ - state.wizardZ;
          const legLen = Math.max(1e-4, Math.hypot(legDx, legDz));
          moveX = state.wizardX + (legDx / legLen) * stepLen;
          moveZ = state.wizardZ + (legDz / legLen) * stepLen;
        } else {
          moveX = state.wizardX + (toBayDx / toBayDist) * stepLen;
          moveZ = state.wizardZ + (toBayDz / toBayDist) * stepLen;
        }
        const clampedFloor = clampToGreatHallFloor(moveX, moveZ);
        state.wizardX = clampedFloor.x;
        state.wizardZ = clampedFloor.z;
        state.targetWizardX = state.wizardX;
        state.targetWizardZ = state.wizardZ;
        if (clampedFloor.insidePortalArchway) {
          beginArchwayWalkThrough(state, clampedFloor.insidePortalArchway.subjectId);
        }
      }
    } else {
      state.sprintBlend01 = dampHall(state.sprintBlend01, 0.78, 8.0, dt);
      const glideSpeed = clampHall(5.4 + toBayDist * 0.14, 5.4, TOTK_SPRINT_MPS);
      stepLen = Math.min(toBayDist, glideSpeed * dt);
      if (toBayDist <= 0.45) {
        beginArchwayWalkThrough(state, arch.subjectId);
      } else {
        // Curve smoothly down the nave first before banking into the side bay so piers are never clipped
        const zDiff = Math.abs(toBayDz);
        let moveX: number;
        let moveZ: number;
        if (zDiff > 2.2) {
          const naveSafeX = clampHall(
            arch.side === 'left' ? -3.1 : 3.1,
            -HALL_NAVE_HALF_WIDTH_X,
            HALL_NAVE_HALF_WIDTH_X
          );
          const legDx = naveSafeX - state.wizardX;
          const legDz = approachZ - state.wizardZ;
          const legLen = Math.max(1e-4, Math.hypot(legDx, legDz));
          moveX = state.wizardX + (legDx / legLen) * stepLen;
          moveZ = state.wizardZ + (legDz / legLen) * stepLen;
        } else {
          moveX = state.wizardX + (toBayDx / toBayDist) * stepLen;
          moveZ = state.wizardZ + (toBayDz / toBayDist) * stepLen;
        }
        const clampedFloor = clampToGreatHallFloor(moveX, moveZ);
        state.wizardX = clampedFloor.x;
        state.wizardZ = clampedFloor.z;
        state.targetWizardX = state.wizardX;
        state.targetWizardZ = state.wizardZ;
        if (clampedFloor.insidePortalArchway) {
          beginArchwayWalkThrough(state, clampedFloor.insidePortalArchway.subjectId);
        }
      }
    }
  } else {
    const prevGazeYaw = state.gazeYaw;
    const povForLook = ensureGreatHallCameraPov(state);
    const povLockedOnInspect =
      povForLook.focusTarget !== null ||
      Math.hypot(povForLook.panTargetX, povForLook.panTargetY, povForLook.panTargetZ) > 0.12;
    const lookSens = getCameraPovLookSensitivityScale(povForLook);
    // 1. Seamless unbounded 360° desktop cursor turning & full floor-to-vault vertical look
    //    (paused while inspecting a tapped target or free-panned so cursor movement never spins the view!)
    if (!povLockedOnInspect && state.cursorSteerX !== null) {
      const turnRate = computeDesktopCursorTurnRate(state.cursorSteerX) * lookSens;
      if (Math.abs(turnRate) > 1e-4) {
        state.targetGazeYaw += turnRate * dt;
      }
    }
    if (!povLockedOnInspect && state.pitchDrivenByCursor && state.cursorSteerY !== null) {
      const desiredPitch = computeDesktopCursorPitchTarget(state.cursorSteerY, 0.025);
      state.targetGazePitch = dampHall(state.targetGazePitch, desiredPitch, 3.6, dt);
    }

    state.targetGazePitch = clampHall(
      state.targetGazePitch,
      CAMERA_MIN_PITCH_RAD,
      CAMERA_MAX_PITCH_RAD
    );
    state.gazeYaw = dampHall(state.gazeYaw, state.targetGazeYaw, 10.5, dt);
    state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 8.8, dt);
    const gazeYawDelta = shortestAngleDelta(prevGazeYaw, state.gazeYaw);

    // 2. 2D stone floor traversal:
    //    • Default game: brisk Tears of the Kingdom traversal (4.4 m/s jog -> 7.2 m/s sprint)
    //    • Desktop scroll-wheel: live mid-walk heading re-projection + crisp braking without overshoot
    //    • Dev-only Explorer v3: calls `desiredSpeed` + `approachSpeed` before displacement
    //    • Dev-only legacy Measured pace: caps normal walking BEFORE displacement with gentle accel/braking
    const sprintActive = state.sprintHeld || state.sprintBoostTimerSec > 0;
    let remDx = state.targetWizardX - state.wizardX;
    let remDz = state.targetWizardZ - state.wizardZ;
    let remDist = Math.hypot(remDx, remDz);

    if (!v4TravelMotion && state.desktopWheelSteerSign) {
      if (remDist <= 0.002) {
        state.desktopWheelSteerSign = 0;
      } else {
        state.desktopWheelAgeSec = (state.desktopWheelAgeSec ?? 0) + dt;
        // Re-project remaining scroll travel along the live camera heading so moving the cursor
        // mid-walk smoothly turns Odysseus into archways or down the nave without locking onto an old vector!
        let liveDist = remDist;
        if (state.desktopWheelAgeSec > 0.14) {
          liveDist *= Math.exp(-5.5 * dt);
        }
        const sign = state.desktopWheelSteerSign;
        const projClamped = clampToGreatHallWalkable(
          state.wizardX - Math.sin(state.gazeYaw) * sign * liveDist,
          state.wizardZ - Math.cos(state.gazeYaw) * sign * liveDist,
          state.floorLevel ?? 'main',
          state.stairSide ?? 0,
          state.entranceDoorOpen01 ?? 0,
          state.entranceDoorLeaf ?? 'left',
          state.exitingBenchId ?? null,
          Boolean(state.southGateOpen),
          state.valleyWalkOptions
        );
        state.targetWizardX = projClamped.x;
        state.targetWizardZ = projClamped.z;
        remDx = state.targetWizardX - state.wizardX;
        remDz = state.targetWizardZ - state.wizardZ;
        remDist = Math.hypot(remDx, remDz);
      }
    }

    state.sprintBlend01 = dampHall(
      state.sprintBlend01,
      sprintActive && (remDist > 0.15 || Boolean(state.explorerStickActive)) ? 1 : 0,
      9.0,
      dt
    );

    const useExplorerMotion = Boolean(explorerMotion) && !state.sprintHeld;
    const measuredCapRaw = options?.measuredPaceMaxSpeedMps;
    const useMeasuredPace =
      !useExplorerMotion &&
      measuredCapRaw !== undefined &&
      Number.isFinite(measuredCapRaw) &&
      measuredCapRaw > 0 &&
      !sprintActive &&
      state.sprintBlend01 <= 0.05;

    if (v4TravelMotion) {
      state.sprintBlend01 = dampHall(state.sprintBlend01, 0, 12.0, dt);
      const stepRes = v4TravelMotion.stepFree(
        dt,
        state.wizardX,
        state.wizardZ,
        state.gazeYaw,
        gazeYawDelta
      );
      if (
        typeof stepRes.intendedDirX === 'number' &&
        typeof stepRes.intendedDirZ === 'number' &&
        Number.isFinite(stepRes.intendedDirX) &&
        Number.isFinite(stepRes.intendedDirZ)
      ) {
        intendedSteerDirX = stepRes.intendedDirX;
        intendedSteerDirZ = stepRes.intendedDirZ;
      }
      const clampedFloor = clampToGreatHallWalkable(
        stepRes.nextX,
        stepRes.nextZ,
        state.floorLevel ?? 'main',
        state.stairSide ?? 0,
        state.entranceDoorOpen01 ?? 0,
        state.entranceDoorLeaf ?? 'left',
        state.exitingBenchId ?? null,
        Boolean(state.southGateOpen),
        state.valleyWalkOptions
      );
      state.wizardX = clampedFloor.x;
      state.wizardY = clampedFloor.y;
      state.wizardZ = clampedFloor.z;
      state.floorLevel = clampedFloor.floorLevel;
      state.stairSide = clampedFloor.stairSide;
      state.targetWizardX = state.wizardX;
      state.targetWizardZ = state.wizardZ;
      const realized = Math.hypot(state.wizardX - prevX, state.wizardZ - prevZ);
      v4TravelMotion.onPostCollision?.(stepRes.requestedWorldDist, realized);
      commitManualCrossing(state, prevX, clampedFloor.insidePortalArchway);
    } else {
      if (useExplorerMotion && explorerMotion) {
        if (state.explorerStickActive && (state.explorerStickIntent01 ?? 0) > 1e-3) {
          // Free continuous steering (WASD / analog stick): remaining = Infinity, preserves partial stick intent
          const intent01 = state.explorerStickIntent01 ?? 1;
          const { stepWorldM } = explorerMotion.computeStep(dt, intent01, Infinity);
          const dirX = state.explorerStickDirX ?? -Math.sin(state.gazeYaw);
          const dirZ = state.explorerStickDirZ ?? -Math.cos(state.gazeYaw);
          intendedSteerDirX = dirX;
          intendedSteerDirZ = dirZ;
          state.wizardX += dirX * stepWorldM;
          state.wizardZ += dirZ * stepWorldM;
          state.targetWizardX = state.wizardX;
          state.targetWizardZ = state.wizardZ;
        } else if (remDist < 0.0015) {
          explorerMotion.computeStep(dt, 0, 0);
          state.wizardX = state.targetWizardX;
          state.wizardZ = state.targetWizardZ;
        } else {
          // Finite wheel / click-to-bay destination: remaining = exact distance to destination
          const { stepWorldM } = explorerMotion.computeStep(dt, 1.0, remDist);
          if (remDist > 1e-6 && stepWorldM > 0) {
            state.wizardX += (remDx / remDist) * stepWorldM;
            state.wizardZ += (remDz / remDist) * stepWorldM;
          }
        }
      } else if (useMeasuredPace) {
        const capMps =
          state.measuredInputSpeedCapMps !== undefined &&
          Number.isFinite(state.measuredInputSpeedCapMps) &&
          state.measuredInputSpeedCapMps > 0
            ? Math.min(measuredCapRaw, state.measuredInputSpeedCapMps)
            : measuredCapRaw;
        const maxAccel = 2.4 * measuredCapRaw;
        const maxBrake = 2.6 * measuredCapRaw;

        if (remDist < 0.0015) {
          state.wizardX = state.targetWizardX;
          state.wizardZ = state.targetWizardZ;
          state.measuredPaceSpeedMps = 0;
          state.measuredInputSpeedCapMps = undefined;
        } else {
          const prevSpeed = Math.max(0, state.measuredPaceSpeedMps ?? state.walkSpeedMps);
          // Non-overshooting braking envelope + soft finish so wheel destinations settle cleanly
          const brakingEnvelope = Math.sqrt(2 * maxBrake * remDist);
          const softFinishSpeed = remDist * 5.0;
          const desiredSpeed = Math.min(capMps, brakingEnvelope, softFinishSpeed);
          let nextSpeed: number;
          if (desiredSpeed >= prevSpeed) {
            nextSpeed = Math.min(desiredSpeed, prevSpeed + maxAccel * dt);
          } else {
            nextSpeed = Math.max(desiredSpeed, prevSpeed - maxBrake * dt);
            nextSpeed = Math.min(nextSpeed, brakingEnvelope);
          }
          nextSpeed = clampHall(nextSpeed, 0, capMps);
          const stepLen = Math.min(remDist, nextSpeed * dt);
          if (remDist > 1e-6 && stepLen > 0) {
            state.wizardX += (remDx / remDist) * stepLen;
            state.wizardZ += (remDz / remDist) * stepLen;
          }
          state.measuredPaceSpeedMps = dt > 1e-6 ? stepLen / dt : 0;
        }
      } else {
        const maxSpeedMps = lerpHall(TOTK_JOG_MPS, TOTK_SPRINT_MPS, state.sprintBlend01);

        if (remDist < 0.002) {
          state.wizardX = state.targetWizardX;
          state.wizardZ = state.targetWizardZ;
          state.desktopWheelSteerSign = 0;
        } else {
          const arrivalLambda = state.desktopWheelSteerSign ? 10.5 : 7.4;
          const dampedX = dampHall(state.wizardX, state.targetWizardX, arrivalLambda, dt);
          const dampedZ = dampHall(state.wizardZ, state.targetWizardZ, arrivalLambda, dt);
          const stepDx = dampedX - state.wizardX;
          const stepDz = dampedZ - state.wizardZ;
          const stepLen = Math.hypot(stepDx, stepDz);
          const maxStep = maxSpeedMps * dt;
          if (stepLen > maxStep && stepLen > 1e-6) {
            const scale = maxStep / stepLen;
            state.wizardX += stepDx * scale;
            state.wizardZ += stepDz * scale;
          } else {
            state.wizardX = dampedX;
            state.wizardZ = dampedZ;
          }
        }
      }

      if (!options?.skipWalkableClamp) {
        const clampedFloor = clampToGreatHallWalkable(
          state.wizardX,
          state.wizardZ,
          state.floorLevel ?? 'main',
          state.stairSide ?? 0,
          state.entranceDoorOpen01 ?? 0,
          state.entranceDoorLeaf ?? 'left',
          state.exitingBenchId ?? null,
          Boolean(state.southGateOpen),
          state.valleyWalkOptions
        );
        state.wizardX = clampedFloor.x;
        state.wizardY = clampedFloor.y;
        state.wizardZ = clampedFloor.z;
        state.floorLevel = clampedFloor.floorLevel;
        state.stairSide = clampedFloor.stairSide;
        if (useExplorerMotion && state.explorerStickActive) {
          state.targetWizardX = state.wizardX;
          state.targetWizardZ = state.wizardZ;
        }
        commitManualCrossing(state, prevX, clampedFloor.insidePortalArchway);
      }
    }
  }

  const moveDx = state.wizardX - prevX;
  const moveDz = state.wizardZ - prevZ;
  const movedDist = Math.hypot(moveDx, moveDz);
  if (explorerMotion && !state.sprintHeld && !state.crossingSubjectId) {
    explorerMotion.onPostCollision?.(movedDist, dt);
  }
  const instSpeed = dt > 1e-4 ? movedDist / dt : 0;
  state.walkSpeedMps = dampHall(state.walkSpeedMps, instSpeed, 11.5, dt);
  if (options?.measuredPaceMaxSpeedMps !== undefined && options.measuredPaceMaxSpeedMps > 0) {
    state.measuredPaceSpeedMps = instSpeed;
  } else {
    state.measuredPaceSpeedMps = state.walkSpeedMps;
  }

  // 3. Decoupled 360° Camera Orbit when Idle vs Shortest-Arc Travel Facing when Moving!
  if (!state.crossingSubjectId) {
    if (movedDist > 2e-4) {
      const travelYaw = Math.atan2(-moveDx, -moveDz);
      state.wizardBodyYaw = dampAngle(state.wizardBodyYaw, travelYaw, 13.5, dt);
      state.headLookYawOffsetRad = dampHall(state.headLookYawOffsetRad, 0, 10, dt);
      state.headLookPitchOffsetRad = dampHall(state.headLookPitchOffsetRad, 0, 10, dt);
    } else if (Math.hypot(intendedSteerDirX, intendedSteerDirZ) > 1e-3) {
      // Blocked against a wall/gate clamp while pressing a movement key/stick: smoothly turn body to face input!
      const intendedYaw = Math.atan2(-intendedSteerDirX, -intendedSteerDirZ);
      state.wizardBodyYaw = dampAngle(state.wizardBodyYaw, intendedYaw, 11.0, dt);
      state.headLookYawOffsetRad = dampHall(state.headLookYawOffsetRad, 0, 8, dt);
      state.headLookPitchOffsetRad = dampHall(state.headLookPitchOffsetRad, 0, 8, dt);
    } else {
      // Idle: wizardBodyYaw stays independent so camera can orbit 360° around Odysseus's front & back!
      const relGazeYaw = shortestAngleDelta(state.wizardBodyYaw, state.gazeYaw);
      const targetHeadYaw = Math.abs(relGazeYaw) < 2.2 ? clampHall(relGazeYaw * 0.35, -0.45, 0.45) : 0;
      const targetHeadPitch = clampHall(state.gazePitch * 0.28, -0.25, 0.35);
      state.headLookYawOffsetRad = dampHall(state.headLookYawOffsetRad, targetHeadYaw, 6.5, dt);
      state.headLookPitchOffsetRad = dampHall(state.headLookPitchOffsetRad, targetHeadPitch, 6.5, dt);
    }
  }

  const bodyYawVel = dt > 1e-4 ? shortestAngleDelta(prevBodyYaw, state.wizardBodyYaw) / dt : 0;
  const targetLean = clampHall(-bodyYawVel * 0.045 * clampHall(state.walkSpeedMps / 3.0, 0, 1), -0.22, 0.22);
  state.turnLeanRad = dampHall(state.turnLeanRad, targetLean, 10, dt);

  // 4. Distance-locked echoing stone footsteps (stride lengthens slightly during sprint;
  //    prime fractional phase while standing still so first boot strike on takeoff sounds within ~0.31m)
  let footstepSide: 'left' | 'right' | null = null;
  if (movedDist > 1e-4) {
    const stepMeters = lerpHall(1.18, 1.48, state.sprintBlend01);
    state.stridePhaseRad += (movedDist / stepMeters) * Math.PI;
    const stepIdx = Math.floor(state.stridePhaseRad / Math.PI);
    if (stepIdx > state.lastFootstepIndex) {
      state.lastFootstepIndex = stepIdx;
      footstepSide = state.nextFootstepSide;
      state.nextFootstepSide = state.nextFootstepSide === 'left' ? 'right' : 'left';
    }
  } else if (state.walkSpeedMps < 0.04) {
    state.stridePhaseRad = Math.max(
      state.stridePhaseRad,
      (state.lastFootstepIndex + TAKEOFF_FIRST_STEP_PHASE_FRAC) * Math.PI
    );
  }

  const strideAmplitude01 = reducedMotion
    ? 0
    : clampHall(state.walkSpeedMps / (TOTK_JOG_MPS * 0.72), 0, 1);

  // 5. Gentle AAA Stairwell Follow-Yaw Assist + Floor/Soffit-Safe Spring-Arm Spherical Camera
  const level = state.floorLevel ?? 'main';
  const onUpperOrStairs =
    level === 'stairs-lower' || level === 'stairs-upper' || level === 'gallery';
  const onValley = level === 'valley';
  const onCourtyard = level === 'courtyard' || onValley;
  const onStairFlights = level === 'stairs-lower' || level === 'stairs-upper';

  const pov = ensureGreatHallCameraPov(state);
  stepCameraPovState(pov, dt);

  // Track time since last manual look input so gentle stairwell & flying-bird follow-camera never fights the player
  const cursorActivelyTurning =
    pov.focusTarget === null &&
    state.cursorSteerX !== null &&
    Math.abs(state.cursorSteerX) > 0.12;
  state.manualLookIdleSec = cursorActivelyTurning
    ? 0
    : Math.min(99, (state.manualLookIdleSec ?? 99) + dt);

  // While walking up/down the twin stairways without active manual orbiting, softly align camera yaw
  // behind Odysseus's travel direction (makes rounding the hairpin mid-landing effortless with one stick!)
  if (
    onStairFlights &&
    !state.crossingSubjectId &&
    state.walkSpeedMps > 0.35 &&
    (state.manualLookIdleSec ?? 0) > 0.45 &&
    dt > 1e-5
  ) {
    const yawDiff = shortestAngleDelta(state.targetGazeYaw, state.wizardBodyYaw);
    if (Math.abs(yawDiff) < 2.25) {
      state.targetGazeYaw = dampAngle(state.targetGazeYaw, state.wizardBodyYaw, 2.2, dt);
      state.gazeYaw = dampAngle(state.gazeYaw, state.targetGazeYaw, 9.5, dt);
    }
  }

  // Panoramic wildlife framing:
  //   • Airborne robin: silky chase behind tail feathers with gentle abbey vista pitch.
  //   • Macro bumblebee: calm dreamy drift pitched slightly upward so nearby flower petals tower overhead!
  //   • Landed wall-ledge robin: one-shot smooth swing outward to match `yawRad` so you see what the bird
  //     sees looking OUT from the building — immediately latching off on arrival or on ANY manual 360° drag!
  if (
    pov.focusTarget &&
    pov.focusTarget.category === 'wildlife' &&
    typeof pov.focusTarget.yawRad === 'number' &&
    dt > 1e-5
  ) {
    const idleSec = state.manualLookIdleSec ?? 0;
    if (pov.focusTarget.isFlying) {
      pov.perchLookoutAligned = false;
      if (idleSec >= 0.70) {
        if (pov.focusTarget.macroScale) {
          state.targetGazeYaw = dampAngle(state.targetGazeYaw, pov.focusTarget.yawRad, 2.0, dt);
          state.gazeYaw = dampAngle(state.gazeYaw, state.targetGazeYaw, 6.8, dt);
          const beePitch = pov.focusTarget.pitchRad ?? 0;
          const desiredBeePitch = clampHall(beePitch * 0.45 + 0.06, -0.22, 0.28);
          state.targetGazePitch = dampHall(state.targetGazePitch, desiredBeePitch, 1.5, dt);
          state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 6.2, dt);
        } else {
          state.targetGazeYaw = dampAngle(state.targetGazeYaw, pov.focusTarget.yawRad, 2.1, dt);
          state.gazeYaw = dampAngle(state.gazeYaw, state.targetGazeYaw, 7.2, dt);
          const birdPitch = pov.focusTarget.pitchRad ?? 0;
          const desiredChasePitch = clampHall(birdPitch * 0.35 - 0.12, -0.40, 0.20);
          state.targetGazePitch = dampHall(state.targetGazePitch, desiredChasePitch, 1.6, dt);
          state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 6.5, dt);
        }
      }
    } else if (
      pov.focusTarget.id !== 'wildlife:peacock' &&
      (pov.focusTarget.isWallBackedPerch ||
        pov.focusTarget.isInsideHall ||
        (pov.focusTarget.id === 'wildlife:eagle' && typeof pov.focusTarget.perchYawRad === 'number')) &&
      !pov.perchLookoutAligned &&
      idleSec >= 0.25
    ) {
      // Smoothly swing behind the perched bird once upon landing so you look at what it is looking at!
      const targetLookoutYaw = pov.focusTarget.perchYawRad ?? pov.focusTarget.yawRad;
      state.targetGazeYaw = dampAngle(state.targetGazeYaw, targetLookoutYaw, 3.8, dt);
      state.gazeYaw = dampAngle(state.gazeYaw, state.targetGazeYaw, 8.5, dt);
      const desiredVistaPitch =
        typeof pov.focusTarget.perchCameraPitchRad === 'number'
          ? pov.focusTarget.perchCameraPitchRad
          : pov.focusTarget.isInsideHall
            ? pov.focusTarget.y < 4.5
              ? 0.08
              : -0.04
            : -0.10;
      state.targetGazePitch = dampHall(state.targetGazePitch, desiredVistaPitch, 3.0, dt);
      state.gazePitch = dampHall(state.gazePitch, state.targetGazePitch, 7.5, dt);
      if (
        pov.focusTarget.id === 'wildlife:eagle' &&
        typeof pov.focusTarget.perchCameraDistM === 'number'
      ) {
        const targetDist = clampHall(
          pov.focusTarget.perchCameraDistM,
          pov.focusTarget.minDistM,
          pov.focusTarget.maxDistM
        );
        pov.targetFocusOrbitDist = dampHall(pov.targetFocusOrbitDist, targetDist, 3.0, dt);
      }
      if (
        Math.abs(shortestAngleDelta(state.targetGazeYaw, targetLookoutYaw)) < 0.04 &&
        Math.abs(state.targetGazePitch - desiredVistaPitch) < 0.04
      ) {
        pov.perchLookoutAligned = true;
      }
    } else if (pov.focusFirstPerson01 >= 0.5 && idleSec >= 1.15) {
      // Gentle forward heading drift in ground Animal First-Person (squirrel climbing / peacock walking)
      state.targetGazeYaw = dampAngle(state.targetGazeYaw, pov.focusTarget.yawRad, 1.4, dt);
      state.gazeYaw = dampAngle(state.gazeYaw, state.targetGazeYaw, 7.5, dt);
    }
  }

  const onRearMezzanine =
    level === 'gallery' &&
    state.wizardZ >= HALL_MEZZANINE_MIN_Z - 0.25 &&
    Math.abs(state.wizardX) <= 9.15;
  const doorOpen01 = state.entranceDoorOpen01 ?? 0;
  const activeDoorLeaf = state.entranceDoorLeaf ?? 'left';
  const doorPassable = doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;

  // Smooth bell-curve doorway follow-distance glide: draws camera softly closer behind Odysseus's
  // shoulder while stepping through the grand oak entrance portal, then opens smoothly back out
  // into either the sunlit courtyard or vaulted nave — zero abrupt zoom or threshold POV jump!
  const normalGroundDist = onCourtyard
    ? isPortrait
      ? 5.25
      : 6.85
    : isPortrait
      ? 4.85
      : 6.25;
  let groundFollowDist = normalGroundDist;
  if (!onUpperOrStairs && doorPassable && Math.abs(state.wizardX) < 3.4 && state.wizardZ > -0.6 && state.wizardZ < 8.6) {
    const zFocus = smoothstepHall01(1 - Math.abs(state.wizardZ - 3.95) / 4.55);
    const xFocus = smoothstepHall01(1 - Math.abs(state.wizardX) / 3.4);
    const doorFocus01 = zFocus * xFocus;
    const doorDist = isPortrait ? 2.85 : 3.55;
    groundFollowDist = lerpHall(normalGroundDist, doorDist, doorFocus01);
  }

  const targetFollowDist = onUpperOrStairs
    ? onRearMezzanine
      ? isPortrait
        ? 3.45
        : 4.15
      : isPortrait
        ? 2.95
        : 3.45
    : groundFollowDist;

  // Exponentially damp camera follow distance so entering/leaving stairways or doorway NEVER snaps the zoom!
  if (state.camFollowDistSmoothed === undefined || dt <= 1e-5) {
    state.camFollowDistSmoothed = targetFollowDist;
  } else {
    state.camFollowDistSmoothed = dampHall(state.camFollowDistSmoothed, targetFollowDist, 4.5, dt);
  }

  const baseFov = isPortrait ? 66 : 46;
  const povProfile = evaluateCameraPovProfile(
    pov.zoomLevel,
    state.camFollowDistSmoothed,
    baseFov,
    {
      isSeated: state.isSeatedOnBench,
      suppressFirstPerson01: state.suppressFirstPerson01,
    }
  );
  const baseFollowDist = Math.max(0.01, povProfile.followDistM);
  const baseCamHeight = isPortrait ? 1.72 : 1.52;
  const walkCamBob = reducedMotion
    ? 0
    : Math.abs(Math.sin(state.stridePhaseRad)) * (0.022 + state.sprintBlend01 * 0.014) * strideAmplitude01;

  const hasPanOffset = Math.hypot(pov.panX, pov.panY, pov.panZ) > 1e-4;
  const wizardYBase = state.wizardY ?? 0;
  let panAnchorX = state.wizardX;
  let panAnchorY = wizardYBase;
  let panAnchorZ = state.wizardZ;
  if (hasPanOffset) {
    const rawPanX = state.wizardX + pov.panX;
    const rawPanY = wizardYBase + pov.panY;
    const rawPanZ = state.wizardZ + pov.panZ;
    if (onValley) {
      panAnchorX = clampHall(rawPanX, -34.0, 38.0);
      panAnchorZ = clampHall(rawPanZ, 30.0, 176.0);
      panAnchorY = clampHall(rawPanY, wizardYBase - 1.5, wizardYBase + 6.5);
    } else if (onCourtyard) {
      panAnchorX = clampHall(rawPanX, -19.8, 19.8);
      panAnchorZ = clampHall(rawPanZ, -45.2, Boolean(state.southGateOpen) ? 46.0 : 37.8);
      panAnchorY = clampHall(rawPanY, -1.05, 6.2);
    } else if (!onUpperOrStairs) {
      panAnchorX = clampHall(rawPanX, -6.2, 6.2);
      panAnchorZ = clampHall(rawPanZ, HALL_MIN_Z - 1.2, doorPassable ? 12.0 : 3.05);
      panAnchorY = clampHall(rawPanY, -1.05, 6.2);
    } else {
      panAnchorX = clampHall(rawPanX, -11.4, 11.4);
      panAnchorZ = clampHall(rawPanZ, HALL_GALLERY_MIN_Z - 0.35, 3.22);
      panAnchorY = clampHall(rawPanY, Math.max(-0.5, wizardYBase - 1.2), wizardYBase + 4.5);
    }
  }

  // Gentle right-shoulder offset in close third-person range (`~1.6..3.5m`) so Odysseus frames the left third
  const shoulderDx =
    povProfile.shoulderRightOffsetM > 1e-4
      ? Math.cos(state.gazeYaw) * povProfile.shoulderRightOffsetM
      : 0;
  const shoulderDz =
    povProfile.shoulderRightOffsetM > 1e-4
      ? -Math.sin(state.gazeYaw) * povProfile.shoulderRightOffsetM
      : 0;

  const maxCamAbsX = state.crossingSubjectId ? 6.45 : 5.72;
  let sphericalCam: Omit<GreatHallCameraPose, 'fovDeg'>;

  if (!onUpperOrStairs) {
    // ── Unified AAA Ground-Level, Doorway Portal, South Gate & Abbey Valley Spring-Arm Camera ─
    const rawCam = computeTotkSphericalCamera({
      anchorX: panAnchorX + shoulderDx,
      anchorY: panAnchorY,
      anchorZ: panAnchorZ + shoulderDz,
      yawRad: state.gazeYaw,
      pitchRad: state.gazePitch,
      baseFollowDist,
      baseCamHeight,
      walkCamBob,
      parallaxX: state.parallaxX,
      parallaxY: state.parallaxY,
    });

    const pivotX = panAnchorX;
    const pivotY = panAnchorY + 1.50;
    const pivotZ = panAnchorZ;
    const arm = computeGreatHallGroundCameraSpringArmT({
      pivotX,
      pivotY,
      pivotZ,
      rawCamX: rawCam.camX,
      rawCamY: rawCam.camY,
      rawCamZ: rawCam.camZ,
      onCourtyard,
      maxInteriorAbsX: maxCamAbsX,
      hallMinZ: HALL_MIN_Z - 1.5,
      doorOpen01,
      activeLeaf: activeDoorLeaf,
      southGateOpen: Boolean(state.southGateOpen),
      inValley: onValley,
    });

    // Fast-in (never penetrate stone piers or oak door leaves), silky smooth-out recovery!
    if (state.camArmScaleSmoothed === undefined || dt <= 1e-5) {
      state.camArmScaleSmoothed = arm.tHit;
    } else if (arm.tHit < state.camArmScaleSmoothed) {
      state.camArmScaleSmoothed = arm.tHit;
    } else {
      state.camArmScaleSmoothed = dampHall(state.camArmScaleSmoothed, arm.tHit, 5.8, dt);
    }
    const armScale = clampHall(state.camArmScaleSmoothed, 0.05, 1.0);

    let camX = clampHall(
      pivotX + (rawCam.camX - pivotX) * armScale,
      arm.outerBounds.minX,
      arm.outerBounds.maxX
    );
    let camZ = clampHall(
      pivotZ + (rawCam.camZ - pivotZ) * armScale,
      arm.outerBounds.minZ,
      arm.outerBounds.maxZ
    );
    let camY = pivotY + (rawCam.camY - pivotY) * Math.max(0.58, armScale);
    if (hasPanOffset && !onValley) {
      camY = Math.max(0.26, camY);
    }

    if (onValley || arm.inSouthGateCorridor) {
      const safeV = applyAbbeyValleyCameraGuard(
        camX,
        camY,
        camZ,
        pivotX,
        pivotZ,
        state.valleyWalkOptions
      );
      camX = safeV.x;
      camY = safeV.y;
      camZ = safeV.z;
    }

    if ((onCourtyard && !onValley) || arm.inDoorPortalCorridor) {
      const safeF = applyCourtyardFountainCamera3DGuard(camX, camY, camZ);
      const safe3d = applyCourtyardTreeTrunkCameraGuard(safeF.x, safeF.y, safeF.z);
      camX = safe3d.x;
      camY = safe3d.y;
      camZ = safe3d.z;
    }

    const compress01 = clampHall(1 - armScale, 0, 1);
    let lookX = rawCam.lookX;
    let lookY = rawCam.lookY;
    let lookZ = rawCam.lookZ;
    if (compress01 > 1e-3) {
      const forwardX = -Math.sin(state.gazeYaw);
      const forwardZ = -Math.cos(state.gazeYaw);
      const anchorLookX = pivotX + forwardX * 5.6;
      const anchorLookZ = pivotZ + forwardZ * 5.6;
      const anchorLookY = pivotY - 0.06 + Math.sin(state.gazePitch) * 3.8;
      const reframe01 = clampHall(compress01 * 0.78, 0, 0.85);
      lookX = lerpHall(rawCam.lookX, anchorLookX, reframe01);
      lookY = lerpHall(rawCam.lookY, anchorLookY, reframe01);
      lookZ = lerpHall(rawCam.lookZ, anchorLookZ, reframe01);
    }

    sphericalCam = { camX, camY, camZ, lookX, lookY, lookZ };
  } else {
    // ── AAA Spring-Arm Stairwell & 2nd-Level Gallery Camera ────────────────────────────────────
    // 1. Compute desired unclipped third-person spherical pose
    const rawCam = computeTotkSphericalCamera({
      anchorX: panAnchorX + shoulderDx * 0.65,
      anchorY: panAnchorY,
      anchorZ: panAnchorZ + shoulderDz * 0.65,
      yawRad: state.gazeYaw,
      pitchRad: state.gazePitch,
      baseFollowDist,
      baseCamHeight,
      walkCamBob,
      parallaxX: state.parallaxX,
      parallaxY: state.parallaxY,
    });

    const wizardY = panAnchorY;
    const pivotX = panAnchorX;
    const pivotY = wizardY + 1.48;
    const pivotZ = panAnchorZ;
    const corridorSide: -1 | 1 =
      (state.stairSide ?? 0) !== 0
        ? (state.stairSide as -1 | 1)
        : state.wizardX < 0
          ? -1
          : 1;

    // 2. Architectural enclosing box for true 2D ray-shortening (prevents off-axis corner crushing!)
    let boxMinX: number;
    let boxMaxX: number;
    let boxMinZ: number;
    let boxMaxZ: number;

    if (onRearMezzanine) {
      boxMinX = -11.45;
      boxMaxX = 11.45;
      boxMinZ = -2.5;
      boxMaxZ = 3.28;
    } else {
      // Smoothly allow camera to remain inside the nave when stepping through the ground-floor stair arch
      const entryNaveBlend =
        level === 'stairs-lower' && state.wizardZ < -3.6
          ? smoothstepHall01(1 - clampHall(wizardYBase / 1.15, 0, 1))
          : 0;
      let uMin = lerpHall(7.82, 3.2, entryNaveBlend);
      let uMax = 11.58;

      // Respect the solid central masonry spine wall (`u = 9.60..9.86`) between Flight 1 & Flight 2
      if (level === 'stairs-lower' && state.wizardZ < 1.55) {
        const midBlend = smoothstepHall01((state.wizardZ - 0.95) / 0.65);
        uMax = lerpHall(9.42, 11.58, midBlend);
      } else if (level === 'stairs-upper' && state.wizardZ < 1.55 && wizardYBase < 7.75) {
        const endBlend = Math.max(
          smoothstepHall01((state.wizardZ - 0.95) / 0.65),
          smoothstepHall01((-3.65 - state.wizardZ) / 0.90)
        );
        uMin = lerpHall(10.02, 7.82, endBlend);
      }

      boxMinX = corridorSide === 1 ? uMin : -uMax;
      boxMaxX = corridorSide === 1 ? uMax : -uMin;
      boxMinZ = level === 'gallery' ? HALL_GALLERY_MIN_Z - 0.45 : -7.90;
      boxMaxZ = 3.30;
    }

    // Ray-segment slab clipping from `(pivotX, pivotZ)` -> `(rawCam.camX, rawCam.camZ)`
    const dxRay = rawCam.camX - pivotX;
    const dzRay = rawCam.camZ - pivotZ;
    let tHit = 1.0;
    if (dxRay > 1e-5 && rawCam.camX > boxMaxX) {
      tHit = Math.min(tHit, Math.max(0, (boxMaxX - pivotX) / dxRay));
    } else if (dxRay < -1e-5 && rawCam.camX < boxMinX) {
      tHit = Math.min(tHit, Math.max(0, (boxMinX - pivotX) / dxRay));
    }
    if (dzRay > 1e-5 && rawCam.camZ > boxMaxZ) {
      tHit = Math.min(tHit, Math.max(0, (boxMaxZ - pivotZ) / dzRay));
    } else if (dzRay < -1e-5 && rawCam.camZ < boxMinZ) {
      tHit = Math.min(tHit, Math.max(0, (boxMinZ - pivotZ) / dzRay));
    }

    let camX = clampHall(pivotX + dxRay * tHit, boxMinX, boxMaxX);
    let camZ = clampHall(pivotZ + dzRay * tHit, boxMinZ, boxMaxZ);
    let camY = pivotY + (rawCam.camY - pivotY) * Math.max(0.55, tHit);

    // 3. Stair-Surface & Overhead Soffit Elevation Safety (NEVER goes beneath uphill stairs or above ceiling!)
    let minSafeCamY = wizardYBase + 0.42;
    let maxSafeCamY = onRearMezzanine ? 17.6 : 12.22;
    if (!onRearMezzanine) {
      const surface = sampleStairwellSurfaceProfile(camX * corridorSide, camZ, level);
      // Sample midpoint along the spring arm too so the lens never slices through a stair nose or landing lip!
      const midU = ((camX + pivotX) * 0.5) * corridorSide;
      const midZ = (camZ + pivotZ) * 0.5;
      const midSurface = sampleStairwellSurfaceProfile(midU, midZ, level);
      const effectiveFloorY = Math.max(surface.floorY, midSurface.floorY - 0.18);
      const effectiveCeilY = Math.min(surface.ceilingY, midSurface.ceilingY + 0.15);
      minSafeCamY = Math.max(wizardYBase + 0.42, effectiveFloorY + 0.68);
      maxSafeCamY = Math.max(minSafeCamY + 0.15, effectiveCeilY - 0.34);
    }
    const liftedByFloor = camY < minSafeCamY;
    camY = clampHall(camY, minSafeCamY, maxSafeCamY);

    // 4. Minimum Head Clearance Guarantee (`>= 0.96m` in 3rd-person, relaxing cleanly to 0 in First-Person!)
    const headY = wizardYBase + 1.66;
    const minHeadDist = 0.96 * (1 - povProfile.firstPerson01);
    const headDistNow = Math.hypot(camX - pivotX, camY - headY, camZ - pivotZ);
    if (minHeadDist > 0.05 && headDistNow < minHeadDist) {
      // Shift gently along whichever lateral/Z direction inside the box has the most room + slight vertical lift
      const roomRight = boxMaxX - camX;
      const roomLeft = camX - boxMinX;
      const roomBack = boxMaxZ - camZ;
      const roomFront = camZ - boxMinZ;
      const prefX = roomRight >= roomLeft ? 1 : -1;
      const prefZ = roomBack >= roomFront ? 1 : -1;
      const needed = minHeadDist - headDistNow + 0.06;

      const candX = clampHall(camX + prefX * Math.min(needed * 0.72, Math.max(roomRight, roomLeft)), boxMinX, boxMaxX);
      const candZ = clampHall(camZ + prefZ * Math.min(needed * 0.72, Math.max(roomBack, roomFront)), boxMinZ, boxMaxZ);
      camX = candX;
      camZ = candZ;
      const afterXZ = Math.hypot(camX - pivotX, camY - headY, camZ - pivotZ);
      if (afterXZ < minHeadDist) {
        // Re-evaluate floor/ceiling at nudged XZ and lift vertically to guarantee `>= minHeadDist`
        const riseNeeded = Math.sqrt(
          Math.max(0, minHeadDist * minHeadDist - Math.hypot(camX - pivotX, camZ - pivotZ) ** 2)
        );
        const targetLiftY = headY + Math.max(0.28, riseNeeded);
        camY = clampHall(Math.max(camY, targetLiftY), minSafeCamY, maxSafeCamY);
      }
      // Final floor safety re-check after corner escape nudge
      if (!onRearMezzanine) {
        const postSurf = sampleStairwellSurfaceProfile(camX * corridorSide, camZ, level);
        const postMinY = Math.max(wizardYBase + 0.42, postSurf.floorY + 0.68);
        const postMaxY = Math.max(postMinY + 0.12, postSurf.ceilingY - 0.34);
        camY = clampHall(camY, postMinY, postMaxY);
      }
    }

    // 5. Re-anchored Look-At: keep Odysseus & the descending/ascending steps cleanly framed whenever
    //    the spring arm shortens in a corner or lifts above uphill steps!
    const compress01 = clampHall(1 - tHit, 0, 1);
    const liftExcess = Math.max(0, camY - rawCam.camY);
    const reframe01 = clampHall(Math.max(compress01 * 0.85, liftExcess * 0.65), 0, 0.92);
    const forwardX = -Math.sin(state.gazeYaw);
    const forwardZ = -Math.cos(state.gazeYaw);
    const anchorLookX = pivotX + forwardX * 5.2;
    const anchorLookZ = pivotZ + forwardZ * 5.2;
    const anchorLookY =
      pivotY - (liftedByFloor ? clampHall(liftExcess * 0.48, 0.15, 0.85) : 0.08) + Math.sin(state.gazePitch) * 3.8;

    const lookX = lerpHall(rawCam.lookX, anchorLookX, reframe01);
    const lookY = lerpHall(rawCam.lookY, anchorLookY, reframe01);
    const lookZ = lerpHall(rawCam.lookZ, anchorLookZ, reframe01);

    sphericalCam = { camX, camY, camZ, lookX, lookY, lookZ };
  }

  // ── Seamless First-Person ("Odysseus's Eyes") Blend ─────────────────────────────────────────
  if (povProfile.firstPerson01 > 1e-4) {
    let fpEyeX = panAnchorX;
    let fpEyeY = Math.max(0.24, panAnchorY + povProfile.eyeHeightM + walkCamBob * 0.72);
    let fpEyeZ = panAnchorZ;
    if (onCourtyard && hasPanOffset) {
      const safeFp = applyCourtyardFountainCamera3DGuard(fpEyeX, fpEyeY, fpEyeZ);
      fpEyeX = safeFp.x;
      fpEyeY = safeFp.y;
      fpEyeZ = safeFp.z;
    }
    const fpPitch = clampHall(state.gazePitch + 0.03, CAMERA_MIN_PITCH_RAD, CAMERA_MAX_PITCH_RAD);
    const fpCosP = Math.cos(fpPitch);
    const fpSinP = Math.sin(fpPitch);
    const fpRayDist = 15.85;
    const fpLookX = fpEyeX - Math.sin(state.gazeYaw) * fpCosP * fpRayDist;
    const fpLookY = fpEyeY + fpSinP * fpRayDist;
    const fpLookZ = fpEyeZ - Math.cos(state.gazeYaw) * fpCosP * fpRayDist;

    const fp = povProfile.firstPerson01;
    sphericalCam = {
      camX: lerpHall(sphericalCam.camX, fpEyeX, fp),
      camY: lerpHall(sphericalCam.camY, fpEyeY, fp),
      camZ: lerpHall(sphericalCam.camZ, fpEyeZ, fp),
      lookX: lerpHall(sphericalCam.lookX, fpLookX, fp),
      lookY: lerpHall(sphericalCam.lookY, fpLookY, fp),
      lookZ: lerpHall(sphericalCam.lookZ, fpLookZ, fp),
    };
  }

  // ── Tap-to-Focus Inspection Orbit, Wall-Ledge Lookout & Seamless Animal First-Person ─────────
  const focusBlendSmooth = smoothstepHall01(pov.focusBlend01);
  const animalFpSmooth = smoothstepHall01(pov.focusFirstPerson01);
  const isMacroTarget = Boolean(pov.focusTarget?.macroScale);
  let hiddenWildlifeId: string | null = null;

  if (focusBlendSmooth > 1e-4) {
    const fx = pov.smoothedFocusX;
    const fy = pov.smoothedFocusY;
    const fz = pov.smoothedFocusZ;
    const isNonPeacockWildlife =
      pov.focusTarget?.category === 'wildlife' && pov.focusTarget.id !== 'wildlife:peacock';
    const explicitInsideHall = pov.focusTarget?.isInsideHall;
    const focusIsCourtyard =
      typeof explicitInsideHall === 'boolean'
        ? !explicitInsideHall
        : fz > 3.65 ||
          fz < -35.5 ||
          fy > 17.8 ||
          Math.abs(fx) > 12.1 ||
          (onCourtyard && fz > -46.0 && Math.abs(fx) > 7.5);
    // Strictly scope vaulted interior-bird camera mode to birds/songbirds (NEVER the ground-walking Peacock,
    // which uses the smooth ground doorway spring-arm so its POV never mixes up with the cathedral!)
    const focusIsInteriorBird =
      !focusIsCourtyard &&
      isNonPeacockWildlife &&
      (explicitInsideHall === true || Boolean(pov.focusTarget?.isFlying) || fy > 1.85);
    const baseD = Math.max(isMacroTarget ? 0.042 : 0.32, pov.focusOrbitDist);
    const prevVista01 = pov.interiorPerchVistaBlend01 ?? 0;
    const perchDistOverride =
      focusIsInteriorBird &&
      !pov.focusTarget?.isFlying &&
      typeof pov.focusTarget?.perchCameraDistM === 'number'
        ? pov.focusTarget.perchCameraDistM
        : null;
    const d =
      perchDistOverride !== null && prevVista01 > 1e-4
        ? lerpHall(baseD, Math.max(baseD, perchDistOverride), prevVista01)
        : baseD;
    const minCamFloorY = isMacroTarget ? 0.055 : 0.18;
    const fPitch = clampHall(state.gazePitch, -1.08, 1.15);
    const fCosP = Math.cos(fPitch);
    const fSinP = Math.sin(fPitch);

    const rawFocusCamX = fx + Math.sin(state.gazeYaw) * fCosP * d;
    const rawFocusCamY = Math.max(minCamFloorY, fy - fSinP * d);
    const rawFocusCamZ = fz + Math.cos(state.gazeYaw) * fCosP * d;

    const focusIsStairwell =
      !focusIsCourtyard &&
      !focusIsInteriorBird &&
      Math.abs(fx) >= 7.45 &&
      Math.abs(fx) <= 12.05 &&
      fz <= 3.7 &&
      fy > 1.3;
    const focusIsValleyEagle = pov.focusTarget?.id === 'wildlife:eagle';
    const focusIsAirborneSky =
      focusIsValleyEagle ||
      (focusIsCourtyard && (isMacroTarget || Boolean(pov.focusTarget?.isFlying) || fy > 4.2));

    let fCamX = rawFocusCamX;
    let fCamY = rawFocusCamY;
    let fCamZ = rawFocusCamZ;

    if (focusIsValleyEagle) {
      // Unrestricted world-spanning panoramic Eagle chase & spire/village-ridge perch camera!
      const clampedX = clampHall(rawFocusCamX, -92.0, 92.0);
      const clampedZ = clampHall(rawFocusCamZ, -82.0, 218.0);
      const clampedY = Math.max(8.5, rawFocusCamY);
      const cathArmT = computeExteriorCathedralCameraSpringArmT(
        fx,
        fy,
        fz,
        clampedX,
        clampedY,
        clampedZ,
        doorOpen01
      );
      fCamX = fx + (clampedX - fx) * cathArmT;
      fCamY = Math.max(8.5, fy + (clampedY - fy) * cathArmT);
      fCamZ = fz + (clampedZ - fz) * cathArmT;
    } else if (focusIsAirborneSky) {
      // Accurate tiered 3D cathedral silhouette spring-arm: smooth pullback without discontinuous AABB snaps,
      // full 360° open air above aisle roofs (`y > 13.72m`), and free flight inside flower beds for macro bees!
      const clampedX = clampHall(rawFocusCamX, -23.5, 23.5);
      const clampedZ = clampHall(rawFocusCamZ, -48.5, 42.5);
      const clampedY = Math.max(isMacroTarget ? 0.055 : 0.32, rawFocusCamY);
      const cathArmT = computeExteriorCathedralCameraSpringArmT(
        fx,
        fy,
        fz,
        clampedX,
        clampedY,
        clampedZ,
        doorOpen01
      );
      fCamX = fx + (clampedX - fx) * cathArmT;
      fCamY = Math.max(isMacroTarget ? 0.055 : 0.32, fy + (clampedY - fy) * cathArmT);
      fCamZ = fz + (clampedZ - fz) * cathArmT;

      if (fCamY < 5.4 && !isMacroTarget) {
        const safeAir = applyCourtyardFountainCamera3DGuard(fCamX, fCamY, fCamZ);
        const safeTree = applyCourtyardTreeTrunkCameraGuard(safeAir.x, safeAir.y, safeAir.z);
        fCamX = safeTree.x;
        fCamY = safeTree.y;
        fCamZ = safeTree.z;
      } else if (isMacroTarget) {
        const safeAir = applyCourtyardFountainCamera3DGuard(fCamX, fCamY, fCamZ);
        fCamX = safeAir.x;
        fCamY = Math.max(0.055, safeAir.y);
        fCamZ = safeAir.z;
      }
    } else if (focusIsInteriorBird) {
      // Sweeping vaulted Great Hall nave + 2nd-level Scholar Stained-Glass Gallery chase camera!
      const inOpenBirdDoorway =
        doorOpen01 >= ENTRANCE_DOOR_OPEN_PASS_MIN_01 &&
        Math.abs(rawFocusCamX) < 2.25 &&
        rawFocusCamZ > 1.2 &&
        rawFocusCamZ < 6.2 &&
        rawFocusCamY < 4.9;
      const inScholarGalleryBand =
        fy >= 8.3 && fz <= -7.6 && fz >= -33.8 && (Math.abs(fx) >= 5.2 || Math.abs(rawFocusCamX) >= 7.0);
      if (inScholarGalleryBand) {
        const maxGalX = 11.55;
        fCamX = clampHall(rawFocusCamX, -maxGalX, maxGalX);
        const underGalleryVault = Math.abs(fCamX) > 7.35;
        fCamY = clampHall(rawFocusCamY, underGalleryVault ? 8.75 : 0.45, underGalleryVault ? 12.15 : 17.6);
        fCamZ = clampHall(rawFocusCamZ, -33.6, -7.2);
      } else {
        fCamX = clampHall(rawFocusCamX, -7.25, 7.25);
        fCamY = clampHall(rawFocusCamY, 0.45, 17.6);
        fCamZ = clampHall(rawFocusCamZ, -34.35, inOpenBirdDoorway ? 6.0 : 3.25);
      }
    } else if (focusIsStairwell) {
      const fSide: -1 | 1 = fx < 0 ? -1 : 1;
      const uMin = 7.82;
      const uMax = 11.58;
      const bMinX = fSide === 1 ? uMin : -uMax;
      const bMaxX = fSide === 1 ? uMax : -uMin;
      const bMinZ = -7.85;
      const bMaxZ = 3.28;
      fCamX = clampHall(rawFocusCamX, bMinX, bMaxX);
      fCamZ = clampHall(rawFocusCamZ, bMinZ, bMaxZ);
      fCamY = clampHall(rawFocusCamY, Math.max(0.45, wizardYBase + 0.42), 11.8);
    } else {
      const focusInValley = onValley || fz > 39.0;
      const fArm = computeGreatHallGroundCameraSpringArmT({
        pivotX: fx,
        pivotY: fy,
        pivotZ: fz,
        rawCamX: rawFocusCamX,
        rawCamY: rawFocusCamY,
        rawCamZ: rawFocusCamZ,
        onCourtyard: focusIsCourtyard,
        maxInteriorAbsX: 6.35,
        hallMinZ: HALL_MIN_Z - 1.5,
        doorOpen01,
        activeLeaf: activeDoorLeaf,
        southGateOpen: Boolean(state.southGateOpen),
        inValley: focusInValley,
      });
      const fScale = clampHall(fArm.tHit, 0.12, 1.0);
      fCamX = clampHall(
        fx + (rawFocusCamX - fx) * fScale,
        fArm.outerBounds.minX,
        fArm.outerBounds.maxX
      );
      fCamZ = clampHall(
        fz + (rawFocusCamZ - fz) * fScale,
        fArm.outerBounds.minZ,
        fArm.outerBounds.maxZ
      );
      fCamY = Math.max(0.18, fy + (rawFocusCamY - fy) * Math.max(0.55, fScale));
      if (focusInValley) {
        const safeVal = applyAbbeyValleyCameraGuard(
          fCamX,
          fCamY,
          fCamZ,
          fx,
          fz,
          state.valleyWalkOptions
        );
        fCamX = safeVal.x;
        fCamY = safeVal.y;
        fCamZ = safeVal.z;
      } else if (focusIsCourtyard || fArm.inDoorPortalCorridor) {
        const safeFocus = applyCourtyardFountainCamera3DGuard(fCamX, fCamY, fCamZ);
        const safeTree = applyCourtyardTreeTrunkCameraGuard(safeFocus.x, safeFocus.y, safeFocus.z);
        fCamX = safeTree.x;
        fCamY = safeTree.y;
        fCamZ = safeTree.z;
      }
    }

    let fLookX = fx;
    let fLookY = fy;
    let fLookZ = fz;

    // Seamless Perched Wall-Ledge Lookout + Smooth Takeoff Clearance Arc:
    //   • While perched on a wall-backed ledge where solid stone compresses the orbit arm `< 0.46m`,
    //     smoothly step onto the open-air side looking out along `(gazeYaw, gazePitch)`.
    //   • Upon takeoff (`isFlying -> true`), smoothly damp `wallLookoutBlend01` down over ~0.35s with an
    //     overhead clearance arc (`+0.22m * sin(t * PI)`) AND enforce a `>= 0.36m` minimum clearance guard
    //     on the chase endpoint so the camera NEVER snaps through the bird's wings/tail or near-plane!
    const effectiveOrbitDist = Math.hypot(fCamX - fx, fCamY - fy, fCamZ - fz);
    const targetWallLookout01 =
      !isMacroTarget &&
      pov.focusTarget?.category === 'wildlife' &&
      !pov.focusTarget.isFlying &&
      pov.focusTarget.isWallBackedPerch
        ? smoothstepHall01((0.46 - effectiveOrbitDist) / 0.26)
        : 0;

    // Minimum-clearance lift guard: if a wall/column/fountain spring-arm compresses the chase camera
    // inside `0.36m` of a small animal during takeoff or tight orbits (not in wall-lookout or Animal FPS),
    // smoothly arc the camera upward clear of its wingspan/head so zero near-plane feather slicing occurs!
    if (
      !isMacroTarget &&
      pov.focusTarget?.category === 'wildlife' &&
      animalFpSmooth < 0.05 &&
      targetWallLookout01 < 0.5 &&
      effectiveOrbitDist < 0.36
    ) {
      const minClearM = 0.36;
      const horizDist = Math.hypot(fCamX - fx, fCamZ - fz);
      const liftNeededY = Math.sqrt(Math.max(0, minClearM * minClearM - horizDist * horizDist));
      const maxLiftY = focusIsInteriorBird ? 17.5 : 42.0;
      fCamY = clampHall(Math.max(fCamY, fy + liftNeededY), minCamFloorY, maxLiftY);
    }

    const prevWallLookout = pov.wallLookoutBlend01 ?? 0;
    const wallLookoutLambda = targetWallLookout01 > prevWallLookout ? 9.5 : 5.4;
    let wallLookout01 =
      dt > 1e-5
        ? dampHall(prevWallLookout, targetWallLookout01, wallLookoutLambda, dt)
        : targetWallLookout01;
    if (wallLookout01 < 0.002 && targetWallLookout01 === 0) wallLookout01 = 0;
    if (wallLookout01 > 0.998 && targetWallLookout01 === 1) wallLookout01 = 1;
    pov.wallLookoutBlend01 = wallLookout01;

    // Over-the-Bird Cathedral Vista Framing:
    //   When perched on an interior cathedral stop and positioned behind the robin (looking in the same
    //   direction it is looking), glide gently above its back and look 14m FORWARD past the bird
    //   at the glowing stained glass, chandeliers, statues, and vaults rather than staring dead-center at the bird!
    //   Dragging manually around to inspect the bird's face smoothly eases `interiorVista01 -> 0` so 360° orbit works naturally.
    const birdSightYaw = pov.focusTarget?.perchYawRad ?? pov.focusTarget?.yawRad ?? state.gazeYaw;
    const behindBirdDot = Math.cos(shortestAngleDelta(state.gazeYaw, birdSightYaw));
    const targetInteriorVista01 =
      focusIsInteriorBird &&
      !isMacroTarget &&
      !pov.focusTarget?.isFlying &&
      animalFpSmooth < 0.05
        ? smoothstepHall01((behindBirdDot - 0.15) / 0.55) * (1 - wallLookout01)
        : 0;
    const prevInteriorVista = pov.interiorPerchVistaBlend01 ?? 0;
    let interiorVista01 =
      dt > 1e-5
        ? dampHall(
            prevInteriorVista,
            targetInteriorVista01,
            targetInteriorVista01 > prevInteriorVista ? 6.5 : 5.5,
            dt
          )
        : targetInteriorVista01;
    if (interiorVista01 < 0.002 && targetInteriorVista01 === 0) interiorVista01 = 0;
    if (interiorVista01 > 0.998 && targetInteriorVista01 === 1) interiorVista01 = 1;
    pov.interiorPerchVistaBlend01 = interiorVista01;

    if (interiorVista01 > 1e-4) {
      const extraLiftY = perchDistOverride !== null ? 0.04 : 0.14;
      const liftedCamY = clampHall(Math.max(fCamY + extraLiftY, fy + 0.14), minCamFloorY, 17.6);
      fCamY = lerpHall(fCamY, liftedCamY, interiorVista01);
      const vistaRay = 14.0;
      const lookDownBias = pov.focusTarget?.perchLookDownOffsetY ?? 0;
      const vistaLookX = fCamX - Math.sin(state.gazeYaw) * fCosP * vistaRay;
      const vistaLookY = fCamY + fSinP * vistaRay + lookDownBias;
      const vistaLookZ = fCamZ - Math.cos(state.gazeYaw) * fCosP * vistaRay;
      fLookX = lerpHall(fLookX, vistaLookX, interiorVista01);
      fLookY = lerpHall(fLookY, vistaLookY, interiorVista01);
      fLookZ = lerpHall(fLookZ, vistaLookZ, interiorVista01);
    }

    if (wallLookout01 > 1e-4 && !isMacroTarget && pov.focusTarget?.category === 'wildlife') {
      const perchYaw = pov.focusTarget.perchYawRad ?? pov.focusTarget.yawRad ?? state.gazeYaw;
      const outFwdX = -Math.sin(perchYaw);
      const outFwdZ = -Math.cos(perchYaw);
      const openClearM = focusIsInteriorBird ? 0.22 : 0.16;
      let lCamX = fx + outFwdX * openClearM;
      const lCamY = Math.max(0.24, fy + 0.08);
      let lCamZ = fz + outFwdZ * openClearM;
      if (focusIsInteriorBird) {
        lCamX = clampHall(lCamX, -7.2, 7.2);
        lCamZ = clampHall(lCamZ, -34.25, 3.15);
      }
      const lRay = 18.0;
      const lLookX = lCamX - Math.sin(state.gazeYaw) * fCosP * lRay;
      const lLookY = lCamY + fSinP * lRay;
      const lLookZ = lCamZ - Math.cos(state.gazeYaw) * fCosP * lRay;

      // Graceful overhead clearance arc during 0 < wallLookout01 < 1 so releasing on takeoff glides OVER the robin
      const arcLiftM = Math.sin(wallLookout01 * Math.PI) * 0.22;
      fCamX = lerpHall(fCamX, lCamX, wallLookout01);
      fCamY = lerpHall(fCamY, lCamY, wallLookout01) + arcLiftM;
      fCamZ = lerpHall(fCamZ, lCamZ, wallLookout01);
      fLookX = lerpHall(fLookX, lLookX, wallLookout01);
      fLookY = lerpHall(fLookY, lLookY, wallLookout01);
      fLookZ = lerpHall(fLookZ, lLookZ, wallLookout01);

      if (focusBlendSmooth > 0.5 && wallLookout01 >= 0.62) {
        hiddenWildlifeId = pov.focusTarget.id;
      }
    }

    // Seamless Animal First-Person ("Be the Bird / Squirrel / Peacock / Bumblebee") when pinching past `minDistM`
    if (animalFpSmooth > 1e-4 && pov.focusTarget?.category === 'wildlife') {
      const animYaw = pov.focusTarget.yawRad ?? state.gazeYaw;
      const eyeOffY = pov.focusTarget.eyeOffsetY ?? 0.06;
      const eyeFwd = pov.focusTarget.eyeForwardM ?? 0.10;
      const aEyeX = fx - Math.sin(animYaw) * eyeFwd;
      const aEyeY = Math.max(isMacroTarget ? 0.055 : 0.14, fy + eyeOffY);
      const aEyeZ = fz - Math.cos(animYaw) * eyeFwd;
      const aRay = 16.0;
      const aLookX = aEyeX - Math.sin(state.gazeYaw) * fCosP * aRay;
      const aLookY = aEyeY + fSinP * aRay;
      const aLookZ = aEyeZ - Math.cos(state.gazeYaw) * fCosP * aRay;

      fCamX = lerpHall(fCamX, aEyeX, animalFpSmooth);
      fCamY = lerpHall(fCamY, aEyeY, animalFpSmooth);
      fCamZ = lerpHall(fCamZ, aEyeZ, animalFpSmooth);
      fLookX = lerpHall(fLookX, aLookX, animalFpSmooth);
      fLookY = lerpHall(fLookY, aLookY, animalFpSmooth);
      fLookZ = lerpHall(fLookZ, aLookZ, animalFpSmooth);

      if (focusBlendSmooth > 0.5 && animalFpSmooth >= 0.35) {
        hiddenWildlifeId = pov.focusTarget.id;
      }
    }

    sphericalCam = {
      camX: lerpHall(sphericalCam.camX, fCamX, focusBlendSmooth),
      camY: lerpHall(sphericalCam.camY, fCamY, focusBlendSmooth),
      camZ: lerpHall(sphericalCam.camZ, fCamZ, focusBlendSmooth),
      lookX: lerpHall(sphericalCam.lookX, fLookX, focusBlendSmooth),
      lookY: lerpHall(sphericalCam.lookY, fLookY, focusBlendSmooth),
      lookZ: lerpHall(sphericalCam.lookZ, fLookZ, focusBlendSmooth),
    };
  }

  const speedFovKick =
    (clampHall(state.walkSpeedMps * 0.55, 0, 3.2) + state.sprintBlend01 * 3.8) /
    povProfile.opticalZoomFactor;
  const glideFovKick = crossingBloom01 * 4.5;
  const normalFovDeg = povProfile.fovDeg + speedFovKick + glideFovKick;
  const focusOpticalFactor = Math.pow(2.5, clampHall(pov.focusOptical01, 0, 1));
  // Miniature macro wide-angle FOV (`~60°` desktop / up to `68°` portrait) in Bee Perspective so nearby
  // flower petals, stems, and meadow blades feel colossal around the tiny 3cm bumblebee!
  const focusBaseFov = isMacroTarget ? Math.min(68, Math.max(baseFov + 14, 60)) : baseFov;
  const focusFovDeg = Math.max(14, focusBaseFov / focusOpticalFactor);
  const fovDeg = lerpHall(normalFovDeg, focusFovDeg, focusBlendSmooth);

  const cameraPovHud = getCameraPovHudSnapshot(pov, povProfile);
  const hideAvatarForFirstPerson =
    povProfile.hideAvatar && focusBlendSmooth < 0.35 && !hasPanOffset;
  const opticalZoomFactor = lerpHall(
    povProfile.opticalZoomFactor,
    focusOpticalFactor,
    focusBlendSmooth
  );

  const aimed = state.crossingSubjectId
    ? {
        archway: getArchwayBySubjectId(state.crossingSubjectId),
        angleRad: 0,
        distanceM: 0.8,
        focusStrength01: 1,
        readyForScrollEntry: true,
      }
    : resolveAimedArchway(state.wizardX, state.wizardZ, state.gazeYaw, state.wizardY ?? 0);

  const aisleProgress01 = clampHall(
    (HALL_MAX_Z - state.wizardZ) / (HALL_MAX_Z - HALL_MIN_Z),
    0,
    1
  );

  return {
    camera: { ...sphericalCam, fovDeg },
    aimed,
    aisleProgress01,
    footstepSide,
    strideAmplitude01,
    sprintBlend01: state.sprintBlend01,
    crossingBloom01,
    completedEntrySubjectId,
    hideAvatarForFirstPerson,
    hiddenWildlifeId,
    opticalZoomFactor,
    cameraPovHud,
  };
}

// ============================================================================
// LEGACY 2D TRANSFIGURATION TYPES (Retained for clean module compatibility;
// live Subject <-> Subtopic transfiguration now runs in 3D via subjectChamberMath.ts)
// ============================================================================

export type TransfigurationDirection = 'wizard-to-tern' | 'tern-to-wizard';

export type TransfigurationPhase =
  | 'invocation'
  | 'feather-swirl'
  | 'tern-emergence'
  | 'return-swoop'
  | 'return-coalesce';

export interface SwirlingFeatherSample {
  x: number;
  y: number;
  scale: number;
  rotationRad: number;
  alpha: number;
  tint: 'ivory' | 'spruce' | 'gold';
}

export interface HelicalRibbonPoint {
  x: number;
  y: number;
  widthPx: number;
  alpha: number;
}

export interface TransfigurationFrameState {
  t01: number;
  direction: TransfigurationDirection;
  phase: TransfigurationPhase;
  backdropVignetteAlpha: number;
  chamberStageScale: number;
  wizardCenter: Point2D;
  wizardHeightPx: number;
  wizardAlpha: number;
  wizardDissolve01: number;
  staffRaise01: number;
  cloakBillow01: number;
  runeCircleRadiusPx: number;
  runeCircleAlpha: number;
  runeRotationRad: number;
  coreBurstCenter: Point2D;
  coreBurstRadiusPx: number;
  coreBurstAlpha: number;
  tealRibbon: HelicalRibbonPoint[];
  goldRibbon: HelicalRibbonPoint[];
  feathers: SwirlingFeatherSample[];
  odieMorphFrameFloat: number;
  odieMorphAlpha: number;
  odieMorphPos: Point2D;
  odieMorphSizePx: number;
  odieMorphRotationRad: number;
  ternVisible: boolean;
  ternPos: Point2D;
  ternScale: number;
  ternAlpha: number;
  ternPose: TernPose;
}

const DEFAULT_TERN_POSE: TernPose = {
  yaw: 0,
  pitch: -0.25,
  roll: 0,
  flapAngle: 0,
  midAngle: 0,
  tipAngle: 0,
  tailSpread: 0.6,
  wingFold: 0,
  legExtension: 0,
  headYaw: 0,
  headPitch: 0.1,
  headRoll: 0,
  blink: 0,
  breathe: 0.2,
};

export function sampleWizardToTernFrame(
  rawT01: number,
  viewportWidth: number,
  viewportHeight: number,
  targetCard?: RectBox | null
): TransfigurationFrameState {
  const t = clampHall(rawT01, 0, 1);
  const vw = Math.max(320, viewportWidth);
  const vh = Math.max(480, viewportHeight);
  const wizX = vw * 0.5;
  const wizFootY = vh * 0.86;
  const wizardHeightPx = clampHall(vh * 0.52, 240, 500);
  const cardCx = targetCard ? targetCard.left + targetCard.width * 0.5 : vw * 0.52;
  const cardCy = targetCard ? targetCard.top + targetCard.height * 0.5 : vh * 0.46;
  const diveT = smoothstepHall01(clampHall((t - 0.48) / 0.52, 0, 1));
  const wizardDissolve01 = smoothstepHall01(clampHall((t - 0.16) / 0.31, 0, 1));
  // Strict zero pop-back invariant: wizardAlpha stays 0 once dissolved (t >= 0.48)!
  const wizardAlpha = t >= 0.48 ? 0 : 1 - wizardDissolve01;

  return {
    t01: t,
    direction: 'wizard-to-tern',
    phase: t < 0.24 ? 'invocation' : t < 0.54 ? 'feather-swirl' : 'tern-emergence',
    backdropVignetteAlpha: 0.5 * Math.sin(t * Math.PI),
    chamberStageScale: 1,
    wizardCenter: { x: wizX, y: wizFootY },
    wizardHeightPx,
    wizardAlpha,
    wizardDissolve01,
    staffRaise01: smoothstepHall01(clampHall(t / 0.22, 0, 1)),
    cloakBillow01: smoothstepHall01(clampHall(t / 0.28, 0, 1)),
    runeCircleRadiusPx: wizardHeightPx * 0.42,
    runeCircleAlpha: 0.8 * Math.sin(clampHall(t / 0.82, 0, 1) * Math.PI),
    runeRotationRad: t * Math.PI * 1.6,
    coreBurstCenter: { x: wizX, y: wizFootY - wizardHeightPx * 0.6 },
    coreBurstRadiusPx: wizardHeightPx * 0.3,
    coreBurstAlpha: Math.max(0, 1 - Math.abs(t - 0.46) / 0.16),
    tealRibbon: [],
    goldRibbon: [],
    feathers: [],
    odieMorphFrameFloat: clampHall((t - 0.16) / 0.72, 0, 1) * 9,
    odieMorphAlpha: t >= 0.24 ? 1 : 0,
    odieMorphPos: {
      x: lerpHall(wizX, cardCx, diveT),
      y: lerpHall(wizFootY - wizardHeightPx * 0.55, cardCy, diveT),
    },
    odieMorphSizePx: wizardHeightPx * lerpHall(1.0, 0.5, diveT),
    odieMorphRotationRad: 0,
    ternVisible: t >= 0.24,
    ternPos: {
      x: lerpHall(wizX, cardCx, diveT),
      y: lerpHall(wizFootY - wizardHeightPx * 0.55, cardCy, diveT),
    },
    ternScale: 72,
    ternAlpha: smoothstepHall01(clampHall((t - 0.24) / 0.22, 0, 1)),
    ternPose: DEFAULT_TERN_POSE,
  };
}

export function sampleTernToWizardFrame(
  rawT01: number,
  viewportWidth: number,
  viewportHeight: number
): TransfigurationFrameState {
  const t = clampHall(rawT01, 0, 1);
  const vw = Math.max(320, viewportWidth);
  const vh = Math.max(480, viewportHeight);
  const wizX = vw * 0.5;
  const wizFootY = vh * 0.88;
  const wizardHeightPx = clampHall(vh * 0.5, 230, 480);
  const wizardDissolve01 = 1 - smoothstepHall01(clampHall((t - 0.44) / 0.32, 0, 1));

  return {
    t01: t,
    direction: 'tern-to-wizard',
    phase: t < 0.46 ? 'return-swoop' : 'return-coalesce',
    backdropVignetteAlpha: 0.4 * Math.sin(t * Math.PI),
    chamberStageScale: 1,
    wizardCenter: { x: wizX, y: wizFootY },
    wizardHeightPx,
    wizardAlpha: t < 0.44 ? 0 : 1 - wizardDissolve01,
    wizardDissolve01,
    staffRaise01: 1 - smoothstepHall01(clampHall((t - 0.68) / 0.32, 0, 1)),
    cloakBillow01: 1 - smoothstepHall01(clampHall((t - 0.68) / 0.32, 0, 1)),
    runeCircleRadiusPx: wizardHeightPx * 0.36,
    runeCircleAlpha: 0.7 * Math.sin(t * Math.PI),
    runeRotationRad: -t * Math.PI,
    coreBurstCenter: { x: wizX, y: wizFootY - wizardHeightPx * 0.6 },
    coreBurstRadiusPx: wizardHeightPx * 0.28,
    coreBurstAlpha: Math.max(0, 1 - Math.abs(t - 0.48) / 0.16),
    tealRibbon: [],
    goldRibbon: [],
    feathers: [],
    odieMorphFrameFloat: (1 - t) * 9,
    odieMorphAlpha: t <= 0.7 ? 1 : 0,
    odieMorphPos: { x: wizX, y: wizFootY - wizardHeightPx * 0.55 },
    odieMorphSizePx: wizardHeightPx * 0.9,
    odieMorphRotationRad: 0,
    ternVisible: t <= 0.7,
    ternPos: { x: wizX, y: wizFootY - wizardHeightPx * 0.55 },
    ternScale: 68,
    ternAlpha: 1 - smoothstepHall01(clampHall((t - 0.44) / 0.26, 0, 1)),
    ternPose: DEFAULT_TERN_POSE,
  };
}

/**
 * Canonical 3D world-space dimensions of the Gothic Portal Vista mesh (`createPointedArchPortalVistaGeometry`),
 * matching `halfWidth = CATHEDRAL_ARCH_HALF_W + 0.14` (`2.18m` -> `4.36m` wide) and
 * `apexY = CATHEDRAL_ARCH_APEX_Y + 0.14` (`7.42m` tall) so portal canvas textures map 1:1 with zero vertical stretch.
 */
export const PORTAL_VISTA_HALF_W_M = 2.04 + 0.14;
export const PORTAL_VISTA_APEX_Y_M = 7.28 + 0.14;
export const PORTAL_VISTA_ASPECT = (PORTAL_VISTA_HALF_W_M * 2) / PORTAL_VISTA_APEX_Y_M;
export const PORTAL_VISTA_CANVAS_W = 600;
export const PORTAL_VISTA_CANVAS_H = Math.round(PORTAL_VISTA_CANVAS_W / PORTAL_VISTA_ASPECT);

export interface PortalVistaCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Computes an isotropic (`object-fit: cover`) source crop rectangle from a Subject World image
 * (`srcWidth × srcHeight`) into the tall Gothic archway portal canvas (`dstWidth × dstHeight`)
 * centered on `(focalX, focalY)` in `[0..1]` so landscape 16:9 / 4:3 vistas never stretch vertically.
 */
export function computePortalVistaCoverCrop(
  srcWidth: number,
  srcHeight: number,
  dstWidth = PORTAL_VISTA_CANVAS_W,
  dstHeight = PORTAL_VISTA_CANVAS_H,
  focalX = 0.5,
  focalY = 0.5
): PortalVistaCropRect {
  const safeSrcW = Math.max(1, srcWidth);
  const safeSrcH = Math.max(1, srcHeight);
  const safeDstW = Math.max(1, dstWidth);
  const safeDstH = Math.max(1, dstHeight);

  const srcAspect = safeSrcW / safeSrcH;
  const dstAspect = safeDstW / safeDstH;
  const fx = clampHall(Number.isFinite(focalX) ? focalX : 0.5, 0, 1);
  const fy = clampHall(Number.isFinite(focalY) ? focalY : 0.5, 0, 1);

  if (srcAspect > dstAspect) {
    const sh = safeSrcH;
    const sw = Math.min(safeSrcW, sh * dstAspect);
    const sx = clampHall(fx * safeSrcW - sw * 0.5, 0, Math.max(0, safeSrcW - sw));
    return { sx, sy: 0, sw, sh };
  }

  const sw = safeSrcW;
  const sh = Math.min(safeSrcH, sw / dstAspect);
  const sy = clampHall(fy * safeSrcH - sh * 0.5, 0, Math.max(0, safeSrcH - sh));
  return { sx: 0, sy, sw, sh };
}

