/**
 * Pure, Deterministic Courtyard Wildlife AI State Machines & Locomotion Kinematics
 * for Odyssey-STEM's Late-Afternoon Abbey Courtyard:
 *   • Hero Indian Peacock (`Peacock.glb` — `Idle`, `Walk` @ 0.65 m/s, `Peck`, `FanOpen`, `FanIdle`, `FanClose`)
 *   • Active Eurasian Red Squirrels (`Squirrel.glb` — `Idle`, `HopRun` @ 1.80 m/s, `ForageNibble`, `AlertLook`, `Climb`)
 *   • Active European Robins (`Songbird.glb` — `PerchedIdle`, `Hop` @ 0.70 m/s, `Peck`, `TakeOff`, `Fly`, `Land`)
 *
 * Every creature reacts organically to Odysseus:
 *   • Walking/sprinting Odysseus triggers polite avoidance, squirrel tree-trunk climbs, and bird takeoff arcs.
 *   • Seated Odysseus on a courtyard bench shrinks personal-space fear radii: the Peacock struts into view
 *     and opens its full 1.62m iridescent fan display, squirrels forage closer, and a robin can flutter onto
 *     the far end of his bench!
 *
 * Kept 100% DOM- and WebGL-free for fast deterministic `node:test` verification.
 */

import {
  COURTYARD_BENCHES,
  COURTYARD_FOUNTAIN,
  COURTYARD_PARTERRE_BEDS,
  COURTYARD_TREES,
  COURTYARD_WALL_HALF_X,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_NORTH_WALL_Z,
  ENTRANCE_DOOR_OPEN_PASS_MIN_01,
  getEntranceDoorPassBoundsX,
  type EntranceDoorLeafSide,
} from './greatHallCourtyardMath';

export interface WildlifeOdysseusContext {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly speedMps: number;
  readonly seatedBenchId: string | null;
  /** Current cathedral entrance door opening `[0..1]` (`>= 0.72` lets the Peacock strut inside the Great Hall!). */
  readonly doorOpen01?: number;
  /** Active swung entrance oak door leaf (`'left'` or `'right'`). */
  readonly doorLeaf?: EntranceDoorLeafSide;
}

// ── 1. Hero Indian Peacock AI (`Peacock.glb`) ────────────────────────────────────────────────
export type PeacockClipName = 'Idle' | 'Walk' | 'Peck' | 'FanOpen' | 'FanIdle' | 'FanClose';

export interface PeacockAgentState {
  x: number;
  y: number;
  z: number;
  yawRad: number; // 0 = -Z forward, matching glTF/Three.js canonical forward
  clip: PeacockClipName;
  clipTimeSec: number;
  state: 'idle' | 'walk' | 'peck' | 'fan-open' | 'fan-idle' | 'fan-close';
  stateTimerSec: number;
  stateDurationSec: number;
  targetX: number;
  targetZ: number;
  waypointIdx: number;
  fanCooldownSec: number;
  /** Optional intermediate transit goal when crossing the open cathedral doorway threshold (`inside <-> courtyard`). */
  doorTransitStage?: 'to-porch' | 'to-vestibule' | 'inside-hall' | 'out-vestibule' | 'out-porch' | null;
}

/** Curated sunlit courtyard waypoints keeping >= 1.8m clearance around fountain, hedges, benches & walls. */
export const PEACOCK_WAYPOINTS: readonly { readonly x: number; readonly z: number }[] = [
  { x: 0.0, z: 12.6 }, // Center axial walkway admiring Great Hall porch
  { x: -3.2, z: 14.2 }, // Near NW Fountain bench
  { x: 3.2, z: 14.2 }, // Near NE Fountain bench
  { x: -3.6, z: 26.2 }, // South-west sunlit lawn approach
  { x: 3.6, z: 26.2 }, // South-east sunlit lawn approach
  { x: 0.0, z: 28.8 }, // Grand axial vista south of the Stone Fountain
  { x: -11.2, z: 20.0 }, // West cross-walk sunny patch
  { x: 11.2, z: 20.0 }, // East cross-walk sunny patch
] as const;

/** Curated candlelit interior Great Hall promenade spots the curious Peacock explores when doors are open! */
export const PEACOCK_HALL_WAYPOINTS: readonly { readonly x: number; readonly z: number }[] = [
  { x: -0.6, z: 0.4 },  // Inside cathedral entrance vestibule
  { x: 0.4, z: -3.8 },  // Grand nave entry admiring chandeliers
  { x: -2.2, z: -7.6 }, // Left nave bay admiring Big History portal
  { x: 2.2, z: -7.6 },  // Right nave bay admiring Biology portal
] as const;

export const PEACOCK_WALK_SPEED_MPS = 0.65;

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function wrapAngleRad(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function dampAngle(cur: number, target: number, lambda: number, dt: number): number {
  const diff = wrapAngleRad(target - cur);
  return cur + diff * (1 - Math.exp(-lambda * dt));
}

function yawFacing(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(-(toX - fromX), -(toZ - fromZ));
}

export function createInitialPeacockState(): PeacockAgentState {
  const start = PEACOCK_WAYPOINTS[0];
  return {
    x: start.x,
    y: 0,
    z: start.z,
    yawRad: 0.25,
    clip: 'Idle',
    clipTimeSec: 0,
    state: 'idle',
    stateTimerSec: 0,
    stateDurationSec: 2.8,
    targetX: PEACOCK_WAYPOINTS[1].x,
    targetZ: PEACOCK_WAYPOINTS[1].z,
    waypointIdx: 0,
    fanCooldownSec: 3.0,
    doorTransitStage: null,
  };
}

export function stepPeacockState(
  p: PeacockAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  p.stateTimerSec += dt;
  p.clipTimeSec += dt;
  p.fanCooldownSec = Math.max(0, p.fanCooldownSec - dt);

  const doorOpen = (odysseus.doorOpen01 ?? 0) >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;
  const passBounds = getEntranceDoorPassBoundsX(odysseus.doorLeaf ?? 'left');
  const insideHall = p.z < 3.45;

  // If the doors close while the Peacock is straddling the doorway threshold, nudge it cleanly out of the oak leaf arc
  if (!doorOpen && p.z > 2.25 && p.z < 5.05) {
    p.z = p.z < 3.60 ? 2.15 : 5.15;
    p.doorTransitStage = null;
  }

  const distToOd = Math.hypot(odysseus.x - p.x, odysseus.z - p.z);
  const odRushingClose = !odysseus.seatedBenchId && distToOd < 2.35 && odysseus.speedMps > 1.2;
  const odTooClose = !odysseus.seatedBenchId && distToOd < 1.85;
  const odSeatedNearby = Boolean(odysseus.seatedBenchId) && distToOd <= 11.0;
  const odAdmiringQuietly = !odysseus.seatedBenchId && odysseus.speedMps < 0.25 && distToOd >= 2.8 && distToOd <= 8.5;

  const setMode = (
    state: PeacockAgentState['state'],
    clip: PeacockClipName,
    durationSec: number
  ) => {
    p.state = state;
    p.clip = clip;
    p.clipTimeSec = 0;
    p.stateTimerSec = 0;
    p.stateDurationSec = durationSec;
  };

  const pickPeacockStepAwayDestination = () => {
    const waypoints = insideHall ? PEACOCK_HALL_WAYPOINTS : PEACOCK_WAYPOINTS;
    let bestIdx = (p.waypointIdx + 1) % waypoints.length;
    let bestD = -1;
    for (let i = 0; i < waypoints.length; i++) {
      const wp = waypoints[i];
      const d = Math.hypot(wp.x - odysseus.x, wp.z - odysseus.z);
      if (d > bestD && d < 18) {
        bestD = d;
        bestIdx = i;
      }
    }
    p.waypointIdx = bestIdx;
    p.targetX = waypoints[bestIdx].x;
    p.targetZ = waypoints[bestIdx].z;
    p.doorTransitStage = insideHall ? 'inside-hall' : null;
    setMode('walk', 'Walk', 14.0);
  };

  const pickNextPeacockDestination = () => {
    if (insideHall) {
      // While exploring inside the Great Hall: wander among candlelit hall spots or head back out if doors are open!
      const wantsOutside = doorOpen && (p.waypointIdx % 3 === 2 || odysseus.z > 5.5);
      if (wantsOutside) {
        p.doorTransitStage = 'out-vestibule';
        p.targetX = passBounds.centerX;
        p.targetZ = 1.95;
        setMode('walk', 'Walk', 16.0);
        return;
      }
      p.doorTransitStage = 'inside-hall';
      p.waypointIdx = (p.waypointIdx + 1) % PEACOCK_HALL_WAYPOINTS.length;
      const wp = PEACOCK_HALL_WAYPOINTS[p.waypointIdx];
      p.targetX = wp.x;
      p.targetZ = wp.z;
      setMode('walk', 'Walk', 16.0);
      return;
    }

    // Outside in courtyard: if cathedral doors are wide open and Peacock is near the North terrace
    // (or Odysseus stepped back inside calling the Peacock's curiosity!), strut right inside the Great Hall!
    const nearNorthTerrace = p.z <= 16.0;
    const odInsideHall = odysseus.z < 3.2;
    const curiousToEnter = doorOpen && (odInsideHall || (nearNorthTerrace && p.waypointIdx % 2 === 0));
    if (curiousToEnter) {
      p.doorTransitStage = 'to-porch';
      p.targetX = passBounds.centerX;
      p.targetZ = 5.35;
      setMode('walk', 'Walk', 42.0);
      return;
    }

    p.doorTransitStage = null;
    p.waypointIdx = (p.waypointIdx + 1) % PEACOCK_WAYPOINTS.length;
    p.targetX = PEACOCK_WAYPOINTS[p.waypointIdx].x;
    p.targetZ = PEACOCK_WAYPOINTS[p.waypointIdx].z;
    setMode('walk', 'Walk', 22.0);
  };

  if (p.state === 'fan-open') {
    const faceYaw = yawFacing(p.x, p.z, odysseus.x, odysseus.z);
    p.yawRad = dampAngle(p.yawRad, faceYaw, 2.2, dt);
    if (p.stateTimerSec >= 2.0) {
      setMode('fan-idle', 'FanIdle', odSeatedNearby ? 8.0 : 5.2);
    }
    return;
  }

  if (p.state === 'fan-idle') {
    const faceYaw = yawFacing(p.x, p.z, odysseus.x, odysseus.z);
    p.yawRad = dampAngle(p.yawRad, faceYaw, 1.5, dt);
    if (odRushingClose || (!odysseus.seatedBenchId && distToOd < 1.65) || p.stateTimerSec >= p.stateDurationSec) {
      setMode('fan-close', 'FanClose', 1.8);
    }
    return;
  }

  if (p.state === 'fan-close') {
    if (p.stateTimerSec >= 1.8) {
      p.fanCooldownSec = odSeatedNearby ? 6.5 : 14.0;
      if (odRushingClose || odTooClose) {
        pickPeacockStepAwayDestination();
      } else {
        setMode('idle', 'Idle', 2.6);
      }
    }
    return;
  }

  if (p.state === 'peck') {
    if (odRushingClose || odTooClose) {
      pickPeacockStepAwayDestination();
      return;
    }
    if (p.stateTimerSec >= 2.2) {
      setMode('idle', 'Idle', 2.2);
    }
    return;
  }

  if (p.state === 'idle') {
    if (odRushingClose || odTooClose) {
      pickPeacockStepAwayDestination();
      return;
    }
    if ((odSeatedNearby || odAdmiringQuietly) && p.fanCooldownSec <= 0 && p.stateTimerSec >= 1.0) {
      setMode('fan-open', 'FanOpen', 2.0);
      return;
    }
    if (p.stateTimerSec >= p.stateDurationSec) {
      const doPeck = (p.waypointIdx + Math.floor(p.x * 3 + p.z)) % 3 === 0;
      if (doPeck) {
        setMode('peck', 'Peck', 2.2);
      } else {
        pickNextPeacockDestination();
      }
    }
    return;
  }

  // 'walk' state — smooth 0.65 m/s regal strut avoiding the central fountain basin AND Odysseus!
  const dx = p.targetX - p.x;
  const dz = p.targetZ - p.z;
  const dist = Math.hypot(dx, dz);
  const arrived = dist < 0.30;
  if (arrived || p.stateTimerSec >= p.stateDurationSec) {
    // Advance doorway transit pipeline seamlessly across the open oak threshold on arrival!
    if (arrived && p.doorTransitStage === 'to-porch' && doorOpen) {
      p.doorTransitStage = 'to-vestibule';
      p.targetX = passBounds.centerX;
      p.targetZ = 1.65;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      return;
    }
    if (arrived && p.doorTransitStage === 'to-vestibule') {
      p.doorTransitStage = 'inside-hall';
      p.waypointIdx = 1;
      p.targetX = PEACOCK_HALL_WAYPOINTS[1].x;
      p.targetZ = PEACOCK_HALL_WAYPOINTS[1].z;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      return;
    }
    if (arrived && p.doorTransitStage === 'out-vestibule' && doorOpen) {
      p.doorTransitStage = 'out-porch';
      p.targetX = passBounds.centerX;
      p.targetZ = 5.65;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      return;
    }
    if (arrived && p.doorTransitStage === 'out-porch') {
      p.doorTransitStage = null;
      p.waypointIdx = 0;
      p.targetX = PEACOCK_WAYPOINTS[0].x;
      p.targetZ = PEACOCK_WAYPOINTS[0].z;
      p.stateTimerSec = 0;
      p.stateDurationSec = 22.0;
      return;
    }
    if (!arrived && (p.doorTransitStage === 'to-porch' || p.doorTransitStage === 'out-vestibule')) {
      p.doorTransitStage = insideHall ? 'inside-hall' : null;
    }
    setMode('idle', 'Idle', odSeatedNearby ? 1.4 : 3.2);
    return;
  }

  let steerX = dx / Math.max(1e-4, dist);
  let steerZ = dz / Math.max(1e-4, dist);

  const crossingDoorway =
    doorOpen &&
    (p.doorTransitStage === 'to-vestibule' || p.doorTransitStage === 'out-porch') &&
    p.z >= 1.5 &&
    p.z <= 5.6;

  // Polite personal-space steering around Odysseus so the Peacock NEVER walks into his cloak or boots!
  const odClearance = crossingDoorway ? 1.15 : odysseus.seatedBenchId ? 1.55 : 1.95;
  const awayOdX = p.x - odysseus.x;
  const awayOdZ = p.z - odysseus.z;
  const awayOdD = Math.hypot(awayOdX, awayOdZ);
  if (awayOdD < odClearance + 1.1 && awayOdD > 1e-4) {
    const pushWeight = clampNum((odClearance + 1.1 - awayOdD) / 1.1, 0, 1);
    const rx = awayOdX / awayOdD;
    const rz = awayOdZ / awayOdD;
    const cross = rx * steerZ - rz * steerX;
    const sideSign = cross >= 0 ? 1 : -1;
    steerX += (rx * 1.45 - rz * sideSign * 0.95) * pushWeight;
    steerZ += (rz * 1.45 + rx * sideSign * 0.95) * pushWeight;
  }

  const desiredYaw = Math.atan2(-steerX, -steerZ);
  p.yawRad = dampAngle(p.yawRad, desiredYaw, 4.8, dt);
  const step = Math.min(dist, PEACOCK_WALK_SPEED_MPS * dt);
  let nx = p.x - Math.sin(p.yawRad) * step;
  let nz = p.z - Math.cos(p.yawRad) * step;

  // Hard personal-space separation around Odysseus (guarantees zero robe/boot overlap even when Odysseus stands still!)
  const postOdX = nx - odysseus.x;
  const postOdZ = nz - odysseus.z;
  const postOdD = Math.hypot(postOdX, postOdZ);
  if (postOdD < odClearance && postOdD > 1e-4) {
    nx = odysseus.x + (postOdX / postOdD) * odClearance;
    nz = odysseus.z + (postOdZ / postOdD) * odClearance;
    if (dist < 2.2) {
      pickNextPeacockDestination();
    }
  }

  // Clamp Peacock safely inside either the Great Hall nave, the open cathedral doorway tunnel, or the Courtyard!
  if (doorOpen && nz >= 1.55 && nz <= 5.45 && Math.abs(nx - passBounds.centerX) <= 1.25) {
    // Open cathedral doorway pass-through tunnel
    nx = clampNum(nx, passBounds.minX + 0.12, passBounds.maxX - 0.12);
  } else if (nz < 3.45) {
    // Inside the candlelit Great Hall (keep well inside the nave aisles and south entrance wall!)
    nx = clampNum(nx, -4.4, 4.4);
    nz = clampNum(nz, -9.8, doorOpen ? 3.45 : 2.15);
  } else {
    // Outside in the sunlit Courtyard: gently curve around the Central Stone Fountain (`r = 4.70m` clearance)
    const fx = nx - COURTYARD_FOUNTAIN.x;
    const fz = nz - COURTYARD_FOUNTAIN.z;
    const fd = Math.hypot(fx, fz);
    if (fd < 4.70 && fd > 1e-4) {
      nx = COURTYARD_FOUNTAIN.x + (fx / fd) * 4.70;
      nz = COURTYARD_FOUNTAIN.z + (fz / fd) * 4.70;
    }
    nx = clampNum(nx, -(COURTYARD_WALL_HALF_X - 2.0), COURTYARD_WALL_HALF_X - 2.0);
    nz = clampNum(nz, doorOpen ? 3.45 : 5.65, COURTYARD_SOUTH_WALL_Z - 2.2);
  }

  p.x = nx;
  p.z = nz;
}

// ── 2. Active Eurasian Red Squirrel AI (`Squirrel.glb`) ──────────────────────────────────────
export type SquirrelClipName =
  | 'Idle'
  | 'HopRun'
  | 'ForageNibble'
  | 'AlertLook'
  | 'Climb'
  | 'CarryHopRun'
  | 'CarryClimb'
  | 'PickUpAcorn';

export interface CourtyardAcornState {
  readonly id: string;
  readonly treeId: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yawRad: number;
  /** True while resting on the grass/mulch waiting for a squirrel to find and scoop up. */
  available: boolean;
  /** Squirrel ID currently bounding toward this acorn (`null` if unclaimed). */
  claimedById: string | null;
  /** Countdown (seconds) after being collected before a fresh oak acorn drops here. */
  respawnTimerSec: number;
}

export interface SquirrelAgentState {
  id: string;
  homeTreeId: string;
  homeTreeHeightM: number;
  homeTreeSeed: number;
  treeX: number;
  treeZ: number;
  x: number;
  y: number;
  z: number;
  yawRad: number;
  /** Pitch in radians (`0` on ground/flat branch, exact bark-slope pitch on trunk & boughs). */
  pitchRad: number;
  /** Visual scale multiplier (`~1.50..1.66`) so Eurasian Red Squirrels read crisply on mobile & desktop. */
  scale: number;
  clip: SquirrelClipName;
  clipTimeSec: number;
  state:
    | 'idle'
    | 'hop-run'
    | 'pickup-acorn'
    | 'forage-nibble'
    | 'alert-look'
    | 'climb-up'
    | 'climb-branch-out'
    | 'perched-branch'
    | 'climb-branch-in'
    | 'climb-down';
  stateTimerSec: number;
  stateDurationSec: number;
  targetX: number;
  targetZ: number;
  forageSpots: readonly { readonly x: number; readonly z: number }[];
  spotIdx: number;
  /** Assigned primary oak bough slot (`0..3`) — exclusive per tree so two squirrels NEVER overlap on a tree! */
  branchSlotIdx: number;
  /** Progress `[0..1]` along the assigned oak bough polyline (`0` = trunk fork, `1` = sunlit branch perch). */
  branchProgress01: number;
  /** World-space Y height of the currently targeted branch perch (`~3.78..4.18m`). */
  climbTargetY: number;
  /** World-space angle around the home oak trunk aligned strictly with `branchSlotIdx`'s vertical climb track. */
  climbSideAngleRad: number;
  /** Counts ground forage loops so squirrels also occasionally visit sunlit branches organically. */
  forageCyclesSinceClimb: number;
  /** True while holding a real collected acorn in paws or jaws (carried up to oak branches or nibbled on grass). */
  carryingAcorn: boolean;
  /** World acorn ID currently being sought or scooped up. */
  targetAcornId: string | null;
}

export const SQUIRREL_RUN_SPEED_MPS = 1.80;
export const SQUIRREL_FLEE_SPEED_MPS = 2.45;
export const SQUIRREL_CLIMB_SPEED_MPS = 1.65;
export const SQUIRREL_BRANCH_SPEED_MPS = 1.35;
/** Exact `PickUpAcorn` one-shot clip duration (`1.20 s`) and ground-acorn hide trigger (`0.460 s`). */
export const SQUIRREL_PICKUP_ACORN_DURATION_SEC = 1.20;
export const SQUIRREL_PICKUP_HIDE_AT_SEC = 0.460;
/** Exact squirrel-local `(x, z)` placement of `OakAcorn.glb` root for seamless pickup alignment (meters). */
export const SQUIRREL_ACORN_PICKUP_LOCAL_X = -0.00074;
export const SQUIRREL_ACORN_PICKUP_LOCAL_Z = -0.0935;
/** Outer flared stone radius of circular limestone tree-pit kerbs (`greatHallCourtyardGeometry.ts` `pitOuterR + 0.05`). */
export const TREE_PIT_KERB_HEIGHT_M = 0.11;
export const TREE_PIT_MULCH_TOP_Y = 0.122;

/** World-space base Y offset of courtyard `OakTree.glb` instances (`greatHallCourtyardTreesRuntime.ts`). */
export const OAK_TREE_WORLD_BASE_Y = 0.06;
/** Local Y height where `OakTree.glb`'s gnarled trunk enters the primary crown bough fork. */
export const OAK_TRUNK_FORK_LOCAL_Y = 2.85;
/** Radial pad clearance outside outer oak bark ridges so all 4 paws grip the bark with zero torso/head clipping. */
export const SQUIRREL_BARK_PAD_CLEARANCE_M = 0.044;

export interface OakBranchSlotSpec {
  readonly slotIdx: 0 | 1 | 2 | 3;
  /** Local azimuth `atan2(z, x)` on `OakTree.glb` along which the squirrel climbs vertically up the trunk. */
  readonly trunkAngleLocalRad: number;
  /** Exact `±14°` max-ridge raycasted `[localY, barkRadiusM]` contour on `OakTree.glb` every 0.25m. */
  readonly trunkProfile: readonly (readonly [number, number])[];
  /** Raycast-verified `[localX, localY, localZ]` top-of-bark spline points (`fork -> mid -> sunlit perch shelf`). */
  readonly branchWaypoints: readonly (readonly [number, number, number])[];
}

/**
 * Exact raycast-verified primary oak bough slots on `OakTree.glb` (`scale = 1.0`, `y = +0.06m`,
 * `rotY = (tree.seed * 1.37) % (2*PI)`). Every `trunkProfile` point captures the true maximum
 * bark ridge radius across the squirrel's full `±14°` shoulder width so paws, chest, and head
 * stay 100% flush OUTSIDE the gnarled oak bark from root flare all the way to the crown fork!
 */
export const OAK_TREE_BRANCH_SLOTS: readonly OakBranchSlotSpec[] = [
  {
    slotIdx: 0,
    trunkAngleLocalRad: (36 * Math.PI) / 180,
    trunkProfile: [
      [0.0, 0.759],
      [0.25, 0.636],
      [0.5, 0.55],
      [0.75, 0.51],
      [1.0, 0.461],
      [1.25, 0.432],
      [1.5, 0.446],
      [1.75, 0.478],
      [2.0, 0.504],
      [2.25, 0.521],
      [2.5, 0.542],
      [2.85, 0.602],
    ],
    branchWaypoints: [
      [0.466, 3.346, 0.291],
      [0.806, 3.829, 0.503],
      [1.092, 3.903, 0.794],
    ],
  },
  {
    slotIdx: 1,
    trunkAngleLocalRad: (150 * Math.PI) / 180,
    trunkProfile: [
      [0.0, 0.708],
      [0.25, 0.593],
      [0.5, 0.533],
      [0.75, 0.534],
      [1.0, 0.539],
      [1.25, 0.497],
      [1.5, 0.467],
      [1.75, 0.43],
      [2.0, 0.414],
      [2.25, 0.485],
      [2.5, 0.506],
      [2.85, 0.642],
    ],
    branchWaypoints: [
      [-0.476, 3.386, 0.275],
      [-0.823, 3.741, 0.475],
      [-1.12, 3.955, 0.573],
    ],
  },
  {
    slotIdx: 2,
    trunkAngleLocalRad: (208 * Math.PI) / 180,
    trunkProfile: [
      [0.0, 0.753],
      [0.25, 0.642],
      [0.5, 0.55],
      [0.75, 0.55],
      [1.0, 0.531],
      [1.25, 0.418],
      [1.5, 0.439],
      [1.75, 0.476],
      [2.0, 0.503],
      [2.25, 0.521],
      [2.5, 0.544],
      [2.85, 0.602],
    ],
    branchWaypoints: [
      [-0.466, 3.299, -0.291],
      [-0.839, 3.596, -0.446],
      [-1.145, 3.745, -0.715],
    ],
  },
  {
    slotIdx: 3,
    trunkAngleLocalRad: (320 * Math.PI) / 180,
    trunkProfile: [
      [0.0, 0.824],
      [0.25, 0.608],
      [0.5, 0.54],
      [0.75, 0.535],
      [1.0, 0.525],
      [1.25, 0.5],
      [1.5, 0.466],
      [1.75, 0.439],
      [2.0, 0.425],
      [2.25, 0.479],
      [2.5, 0.513],
      [2.85, 0.638],
    ],
    branchWaypoints: [
      [0.451, 3.432, -0.315],
      [0.778, 3.859, -0.545],
      [0.813, 4.151, -0.813],
    ],
  },
] as const;

/** Exact deterministic Y rotation applied to courtyard `OakTree.glb` instances (`greatHallCourtyardTreesRuntime.ts`). */
export function getOakTreeWorldYawRad(treeSeed: number): number {
  return (treeSeed * 1.37) % (Math.PI * 2);
}

/** Transforms a local point `(lx, ly, lz)` on `OakTree.glb` into world space (exact Three.js `makeRotationY` match!). */
export function oakLocalToWorld(
  treeX: number,
  treeZ: number,
  treeSeed: number,
  lx: number,
  ly: number,
  lz: number
): { x: number; y: number; z: number } {
  const yaw = getOakTreeWorldYawRad(treeSeed);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return {
    x: treeX + lx * cosY + lz * sinY,
    y: OAK_TREE_WORLD_BASE_Y + ly,
    z: treeZ - lx * sinY + lz * cosY,
  };
}

function sampleSlotTrunkRadiusLocal(slot: OakBranchSlotSpec, localY: number): number {
  const prof = slot.trunkProfile;
  if (localY <= prof[0][0]) return prof[0][1];
  for (let i = 1; i < prof.length; i++) {
    const [y0, r0] = prof[i - 1];
    const [y1, r1] = prof[i];
    if (localY <= y1) {
      const t = (localY - y0) / Math.max(1e-5, y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return prof[prof.length - 1][1];
}

/**
 * Computes exact world-space outer bark point & local outward bark slope (`dr/dy`) on a squirrel's
 * assigned fixed vertical trunk track at `worldY`. Uses the full-body vertical envelope across
 * `[localY, localY + bodySpanY]` + `SQUIRREL_BARK_PAD_CLEARANCE_M` so neither paws nor chest/head
 * ever penetrate outward-flaring oak bark ridges!
 */
export function sampleOakTrunkBarkWorld(
  treeX: number,
  treeZ: number,
  treeSeed: number,
  slotIdx: number,
  worldY: number,
  climbingUp = true
): { x: number; y: number; z: number; worldAngleRad: number; barkSlopeRad: number; radiusM: number } {
  const slot = OAK_TREE_BRANCH_SLOTS[((slotIdx % 4) + 4) % 4];
  const localY = clampNum(worldY - OAK_TREE_WORLD_BASE_Y, 0.0, OAK_TRUNK_FORK_LOCAL_Y);
  const span = 0.28;
  const yOther = climbingUp
    ? clampNum(localY + span, 0.0, OAK_TRUNK_FORK_LOCAL_Y)
    : clampNum(localY - span, 0.0, OAK_TRUNK_FORK_LOCAL_Y);
  const yMid = (localY + yOther) * 0.5;
  const rBase = sampleSlotTrunkRadiusLocal(slot, localY);
  const rMid = sampleSlotTrunkRadiusLocal(slot, yMid);
  const rOther = sampleSlotTrunkRadiusLocal(slot, yOther);

  // Envelope radius keeps chest & head strictly outside convex bark swells/flares
  const r = Math.max(rBase, rMid, (rBase + rOther) * 0.5 + 0.015) + SQUIRREL_BARK_PAD_CLEARANCE_M;
  const dy = Math.max(0.06, Math.abs(yOther - localY));
  // Positive `barkSlopeRad` = bark flares OUTWARD in the direction the squirrel is climbing
  const barkSlopeRad = clampNum(Math.atan2(rOther - rBase, dy), -0.45, 0.52);

  const lx = Math.cos(slot.trunkAngleLocalRad) * r;
  const lz = Math.sin(slot.trunkAngleLocalRad) * r;
  const wp = oakLocalToWorld(treeX, treeZ, treeSeed, lx, localY, lz);
  return {
    ...wp,
    worldAngleRad: Math.atan2(wp.z - treeZ, wp.x - treeX),
    barkSlopeRad,
    radiusM: r,
  };
}

/**
 * Generates realistic scattered fallen oak acorns resting on open lawn/gravel outside the circular
 * stone tree rings of the courtyard oaks so squirrels can actively find, scoop up, nibble, and
 * carry real acorns up into the sunlit oak branches!
 */
export function createCourtyardAcorns(): CourtyardAcornState[] {
  const oaks = COURTYARD_TREES.filter((t) => t.kind === 'oak');
  const out: CourtyardAcornState[] = [];
  const offsets: readonly (readonly [number, number])[] = [
    [1.85, 0.45],
    [1.72, -1.25],
    [-1.78, 0.95],
    [0.55, -2.05],
  ];

  for (let oi = 0; oi < oaks.length; oi++) {
    const oak = oaks[oi];
    for (let k = 0; k < offsets.length; k++) {
      // Bias acorn scatter cleanly toward the courtyard interior side of each oak tree
      const signX = oak.x < 0 ? 1 : -1;
      const signZ = oak.z > 20 ? -1 : 1;
      const ax = clampNum(
        oak.x + offsets[k][0] * signX,
        -(COURTYARD_WALL_HALF_X - 1.75),
        COURTYARD_WALL_HALF_X - 1.75
      );
      const az = clampNum(
        oak.z + offsets[k][1] * signZ,
        COURTYARD_NORTH_WALL_Z + 1.85,
        COURTYARD_SOUTH_WALL_Z - 1.85
      );
      // Skip if inside any tree pit kerb or parterre garden bed
      if (Math.hypot(ax - oak.x, az - oak.z) < 1.55) continue;
      let blocked = false;
      for (let b = 0; b < COURTYARD_PARTERRE_BEDS.length; b++) {
        const bed = COURTYARD_PARTERRE_BEDS[b];
        if (ax >= bed.minX - 0.55 && ax <= bed.maxX + 0.55 && az >= bed.minZ - 0.55 && az <= bed.maxZ + 0.55) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      out.push({
        id: `acorn-${oak.id}-${k}`,
        treeId: oak.id,
        x: Number(ax.toFixed(3)),
        y: 0.0,
        z: Number(az.toFixed(3)),
        yawRad: (oi * 2.1 + k * 1.43) % (Math.PI * 2),
        available: true,
        claimedById: null,
        respawnTimerSec: 0,
      });
    }
  }
  return out;
}

/**
 * Computes the exact world `(x, z, yawRad)` where a squirrel of scale `scale` should stand so its
 * built-in `Sq_Acorn` pickup target at local `[-0.00074, 0, -0.0935]` aligns 1-to-1 with a fallen
 * `OakAcorn.glb` resting at `(acorn.x, acorn.z)` with `yaw = acorn.yawRad`.
 */
export function computeSquirrelAcornPickupPose(
  acorn: Pick<CourtyardAcornState, 'x' | 'z' | 'yawRad'>,
  squirrelScale: number
): { x: number; z: number; yawRad: number } {
  const cosY = Math.cos(acorn.yawRad);
  const sinY = Math.sin(acorn.yawRad);
  const lx = SQUIRREL_ACORN_PICKUP_LOCAL_X * squirrelScale;
  const lz = SQUIRREL_ACORN_PICKUP_LOCAL_Z * squirrelScale;
  // Standard Three.js Y-rotation: worldOffX = lx*cosY + lz*sinY, worldOffZ = -lx*sinY + lz*cosY
  return {
    x: acorn.x - (lx * cosY + lz * sinY),
    z: acorn.z - (-lx * sinY + lz * cosY),
    yawRad: acorn.yawRad,
  };
}

/**
 * Evaluates a squirrel's exact 3D world position and forward outward tangent along its assigned
 * primary oak bough (`progress01 = 0` at trunk fork top -> `1` at the sunlit horizontal perch shelf).
 */
export function sampleOakBranchWorld(
  treeX: number,
  treeZ: number,
  treeSeed: number,
  slotIdx: number,
  progress01: number
): {
  x: number;
  y: number;
  z: number;
  tangentX: number;
  tangentY: number;
  tangentZ: number;
  totalLengthM: number;
} {
  const slot = OAK_TREE_BRANCH_SLOTS[((slotIdx % 4) + 4) % 4];
  const trunkTop = sampleOakTrunkBarkWorld(
    treeX,
    treeZ,
    treeSeed,
    slot.slotIdx,
    OAK_TREE_WORLD_BASE_Y + OAK_TRUNK_FORK_LOCAL_Y
  );
  const pts: Array<{ x: number; y: number; z: number }> = [
    { x: trunkTop.x, y: trunkTop.y, z: trunkTop.z },
    ...slot.branchWaypoints.map(([lx, ly, lz]) =>
      oakLocalToWorld(treeX, treeZ, treeSeed, lx, ly, lz)
    ),
  ];

  const segLens: number[] = [];
  let totalLengthM = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(
      pts[i].x - pts[i - 1].x,
      pts[i].y - pts[i - 1].y,
      pts[i].z - pts[i - 1].z
    );
    segLens.push(len);
    totalLengthM += len;
  }

  const targetDist = clampNum(progress01, 0, 1) * totalLengthM;
  let accum = 0;
  for (let i = 0; i < segLens.length; i++) {
    const segLen = Math.max(1e-5, segLens[i]);
    if (accum + segLen >= targetDist || i === segLens.length - 1) {
      const localT = clampNum((targetDist - accum) / segLen, 0, 1);
      const a = pts[i];
      const b = pts[i + 1];
      return {
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT,
        z: a.z + (b.z - a.z) * localT,
        tangentX: (b.x - a.x) / segLen,
        tangentY: (b.y - a.y) / segLen,
        tangentZ: (b.z - a.z) / segLen,
        totalLengthM,
      };
    }
    accum += segLen;
  }

  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const lastLen = Math.max(1e-5, segLens[segLens.length - 1]);
  return {
    x: last.x,
    y: last.y,
    z: last.z,
    tangentX: (last.x - prev.x) / lastLen,
    tangentY: (last.y - prev.y) / lastLen,
    tangentZ: (last.z - prev.z) / lastLen,
    totalLengthM,
  };
}

function isSquirrelOccupyingTree(sq: SquirrelAgentState): boolean {
  if (
    sq.state === 'climb-up' ||
    sq.state === 'climb-branch-out' ||
    sq.state === 'perched-branch' ||
    sq.state === 'climb-branch-in' ||
    sq.state === 'climb-down'
  ) {
    return true;
  }
  return sq.state === 'hop-run' && Math.hypot(sq.targetX - sq.treeX, sq.targetZ - sq.treeZ) < 1.15;
}

/**
 * Picks an unoccupied primary oak branch slot (`0..3`) on `sq.homeTreeId`, maximizing angular
 * separation from any sibling squirrel already on or climbing that oak so two squirrels NEVER
 * share a trunk climb line or overlap in the branches!
 */
function pickAvailableOakBranchSlot(
  sq: SquirrelAgentState,
  allSquirrels?: readonly SquirrelAgentState[]
): number | null {
  const occupied = new Set<number>();
  if (allSquirrels) {
    for (let i = 0; i < allSquirrels.length; i++) {
      const other = allSquirrels[i];
      if (other.id === sq.id || other.homeTreeId !== sq.homeTreeId) continue;
      if (isSquirrelOccupyingTree(other)) {
        occupied.add(((other.branchSlotIdx % 4) + 4) % 4);
      }
    }
  }

  const approachWorldAng = Math.atan2(sq.z - sq.treeZ, sq.x - sq.treeX);
  let bestSlot: number | null = null;
  let bestScore = -Infinity;

  for (let s = 0; s < OAK_TREE_BRANCH_SLOTS.length; s++) {
    if (occupied.has(s)) continue;
    const basePt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      s,
      TREE_PIT_MULCH_TOP_Y
    );

    // Strongly favor maximally opposite trunk sides when a sibling already occupies this oak!
    let minAngSep = Math.PI;
    for (const occ of occupied) {
      const occPt = sampleOakTrunkBarkWorld(
        sq.treeX,
        sq.treeZ,
        sq.homeTreeSeed,
        occ,
        TREE_PIT_MULCH_TOP_Y
      );
      const sep = Math.abs(wrapAngleRad(basePt.worldAngleRad - occPt.worldAngleRad));
      if (sep < minAngSep) minAngSep = sep;
    }

    const approachPenalty = Math.abs(wrapAngleRad(basePt.worldAngleRad - approachWorldAng));
    const score = (occupied.size > 0 ? minAngSep * 3.0 : 0) - approachPenalty * 0.45;
    if (score > bestScore) {
      bestScore = score;
      bestSlot = s;
    }
  }

  return bestSlot;
}

export function getTreePitKerbOuterRadiusM(kind: 'oak' | 'cypress'): number {
  return kind === 'oak' ? 1.11 : 0.71;
}

/** Standoff clearance outside circular stone tree-pit kerbs so upsized squirrels NEVER walk through the stone ring. */
export function getSquirrelTreeClearanceRadiusM(kind: 'oak' | 'cypress'): number {
  return getTreePitKerbOuterRadiusM(kind) + 0.37; // 1.48m oaks, 1.08m cypresses
}

function deflectSquirrelFromCourtyardObstacles(
  x: number,
  z: number,
  odysseus: WildlifeOdysseusContext,
  allowHomeTreeId?: string
): { x: number; z: number } {
  let cx = clampNum(x, -(COURTYARD_WALL_HALF_X - 1.3), COURTYARD_WALL_HALF_X - 1.3);
  let cz = clampNum(z, COURTYARD_NORTH_WALL_Z + 1.4, COURTYARD_SOUTH_WALL_Z - 1.4);

  // 1. Hard deflection outside the Great Hall Cathedral exterior & flying buttresses
  if (cx > -14.6 && cx < 14.6 && cz > -36.3 && cz < 5.45) {
    const dL = cx - -14.6;
    const dR = 14.6 - cx;
    const dN = cz - -36.3;
    const dS = 5.45 - cz;
    const m = Math.min(dL, dR, dN, dS);
    if (m === dL) cx = -14.6;
    else if (m === dR) cx = 14.6;
    else if (m === dN) cz = -36.3;
    else cz = 5.45;
  }

  // 2. Hard deflection outside all 4 Parterre Garden Beds (+0.40m boxwood/curb margin so squirrels NEVER cut through flowerbeds!)
  for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
    const bed = COURTYARD_PARTERRE_BEDS[i];
    const minX = bed.minX - 0.40;
    const maxX = bed.maxX + 0.40;
    const minZ = bed.minZ - 0.40;
    const maxZ = bed.maxZ + 0.40;
    if (cx > minX && cx < maxX && cz > minZ && cz < maxZ) {
      const dL = cx - minX;
      const dR = maxX - cx;
      const dN = cz - minZ;
      const dS = maxZ - cz;
      const m = Math.min(dL, dR, dN, dS);
      if (m === dL) cx = minX;
      else if (m === dR) cx = maxX;
      else if (m === dN) cz = minZ;
      else cz = maxZ;
    }
  }

  // 3. Hard deflection outside ALL 12 Courtyard Tree circular stone-pit rings (skipped ONLY for home oak during an active climb vault!)
  for (let i = 0; i < COURTYARD_TREES.length; i++) {
    const tree = COURTYARD_TREES[i];
    if (allowHomeTreeId && tree.id === allowHomeTreeId) continue;
    const clearR = getSquirrelTreeClearanceRadiusM(tree.kind);
    const tx = cx - tree.x;
    const tz = cz - tree.z;
    const td = Math.hypot(tx, tz);
    if (td < clearR) {
      if (td > 1e-4) {
        cx = tree.x + (tx / td) * clearR;
        cz = tree.z + (tz / td) * clearR;
      } else {
        cx = tree.x + clearR;
      }
    }
  }

  // 4. Deflect around the Central Stone Fountain
  const fx = cx - COURTYARD_FOUNTAIN.x;
  const fz = cz - COURTYARD_FOUNTAIN.z;
  const fd = Math.hypot(fx, fz);
  if (fd < 4.15 && fd > 1e-4) {
    cx = COURTYARD_FOUNTAIN.x + (fx / fd) * 4.15;
    cz = COURTYARD_FOUNTAIN.z + (fz / fd) * 4.15;
  }

  // 5. Deflect around the 6 Courtyard Stone & Oak Benches
  for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
    const b = COURTYARD_BENCHES[i];
    const bx = cx - b.x;
    const bz = cz - b.z;
    const bd = Math.hypot(bx, bz);
    if (bd < 1.25 && bd > 1e-4) {
      cx = b.x + (bx / bd) * 1.25;
      cz = b.z + (bz / bd) * 1.25;
    }
  }

  // 6. Deflect gently outside Odysseus's boots
  const ox = cx - odysseus.x;
  const oz = cz - odysseus.z;
  const od = Math.hypot(ox, oz);
  if (od < 0.65 && od > 1e-4) {
    cx = odysseus.x + (ox / od) * 0.65;
    cz = odysseus.z + (oz / od) * 0.65;
  }

  return { x: cx, z: cz };
}

export function createCourtyardSquirrels(count: number): SquirrelAgentState[] {
  const oaksById = new Map(
    COURTYARD_TREES.filter((t) => t.kind === 'oak').map((t) => [t.id, t] as const)
  );
  const fallbackOak = COURTYARD_TREES.find((t) => t.kind === 'oak') ?? COURTYARD_TREES[0];

  // 8 curated squirrel routes across the South Courtyard, sunny Fountain Cross-Axes, and North Apse Orchard.
  // Squirrels sharing an oak (`oak-sw`, `oak-se`) start with opposite default branch slots (`0` vs `2` / `1` vs `3`)
  // and dynamically reserve exclusive unoccupied boughs whenever climbing!
  const configs: Array<{
    id: string;
    oakId: string;
    defaultBranchSlot: 0 | 1 | 2 | 3;
    scale: number;
    forageSpots: Array<{ x: number; z: number }>;
  }> = [
    {
      id: 'squirrel-sw-oak',
      oakId: 'oak-sw', // (-17.6, 34.8)
      defaultBranchSlot: 0,
      scale: 1.58,
      forageSpots: [
        { x: -16.0, z: 33.4 }, // SW oak corner (`2.13m` clear of oak ring!)
        { x: -11.4, z: 34.2 }, // South walk below SW parterre
        { x: -7.0, z: 33.8 },  // Near South Vista lawn
        { x: -16.1, z: 33.2 }, // Back to SW corner
        { x: -16.8, z: 26.8 }, // West cloister walk beside SW parterre
      ],
    },
    {
      id: 'squirrel-se-oak',
      oakId: 'oak-se', // (17.6, 34.8)
      defaultBranchSlot: 1,
      scale: 1.62,
      forageSpots: [
        { x: 16.0, z: 33.4 },  // SE oak corner
        { x: 11.4, z: 34.2 },  // South walk below SE parterre
        { x: 7.0, z: 33.8 },   // Near South Vista lawn
        { x: 16.1, z: 33.2 },  // Back to SE corner
        { x: 16.8, z: 26.8 },  // East cloister walk beside SE parterre
      ],
    },
    {
      id: 'squirrel-nw-oak',
      oakId: 'oak-nw', // (-18.2, 8.0)
      defaultBranchSlot: 0,
      scale: 1.54,
      forageSpots: [
        { x: -16.3, z: 8.6 },  // NW oak corner (`1.99m` clear of oak ring!)
        { x: -12.4, z: 7.4 },  // North gravel walk above NW parterre
        { x: -7.8, z: 7.8 },   // Near Great Hall entrance porch terrace
        { x: -16.3, z: 8.5 },  // Back around NW corner
        { x: -16.8, z: 15.8 }, // West cloister walk beside NW parterre
      ],
    },
    {
      id: 'squirrel-ne-oak',
      oakId: 'oak-ne', // (18.2, 8.0)
      defaultBranchSlot: 2,
      scale: 1.60,
      forageSpots: [
        { x: 16.3, z: 8.6 },   // NE oak corner
        { x: 12.4, z: 7.4 },   // North gravel walk above NE parterre
        { x: 7.8, z: 7.8 },    // Near Great Hall entrance porch terrace
        { x: 16.3, z: 8.5 },   // Back around NE corner
        { x: 16.8, z: 15.8 },  // East cloister walk beside NE parterre
      ],
    },
    {
      id: 'squirrel-west-walk',
      oakId: 'oak-sw', // (-17.6, 34.8) — opposite bough slot `2` (`~172°` away from `squirrel-sw-oak`!)
      defaultBranchSlot: 2,
      scale: 1.52,
      forageSpots: [
        { x: -16.6, z: 22.8 }, // West cloister beside Fountain cross-axis
        { x: -11.8, z: 20.6 }, // Wide sunny West cross-axis walk
        { x: -8.2, z: 19.8 },  // Near West Fountain Bench
        { x: -11.8, z: 19.6 }, // Cross-axis return
        { x: -16.6, z: 28.4 }, // West walk toward SW oak
      ],
    },
    {
      id: 'squirrel-east-walk',
      oakId: 'oak-se', // (17.6, 34.8) — opposite bough slot `3` (`~170°` away from `squirrel-se-oak`!)
      defaultBranchSlot: 3,
      scale: 1.56,
      forageSpots: [
        { x: 16.6, z: 22.8 },  // East cloister beside Fountain cross-axis
        { x: 11.8, z: 20.6 },  // Wide sunny East cross-axis walk
        { x: 8.2, z: 19.8 },   // Near East Fountain Bench
        { x: 11.8, z: 19.6 },  // Cross-axis return
        { x: 16.6, z: 28.4 },  // East walk toward SE oak
      ],
    },
    {
      id: 'squirrel-apse-w',
      oakId: 'oak-apse-w', // (-14.8, -40.2) — North Apse Orchard West Oak
      defaultBranchSlot: 0,
      scale: 1.58,
      forageSpots: [
        { x: -13.1, z: -39.2 }, // Clear of oak-apse-w ring (`1.97m`!)
        { x: -8.2, z: -40.6 },  // North Apse flagstone promenade
        { x: -3.8, z: -41.4 },  // Near North Apse Orchard Bench
        { x: -9.0, z: -41.0 },  // Return west
        { x: -16.9, z: -39.6 }, // Outer NW orchard lawn (`2.18m` clear!)
      ],
    },
    {
      id: 'squirrel-apse-e',
      oakId: 'oak-apse-e', // (14.8, -40.2) — North Apse Orchard East Oak
      defaultBranchSlot: 2,
      scale: 1.64,
      forageSpots: [
        { x: 13.1, z: -39.2 },  // Clear of oak-apse-e ring (`1.97m`!)
        { x: 8.2, z: -40.6 },   // North Apse flagstone promenade
        { x: 3.8, z: -41.4 },   // Near North Apse Orchard Bench
        { x: 9.0, z: -41.0 },   // Return east
        { x: 16.9, z: -39.6 },  // Outer NE orchard lawn (`2.18m` clear!)
      ],
    },
  ];

  const out: SquirrelAgentState[] = [];
  for (let i = 0; i < Math.min(count, configs.length); i++) {
    const cfg = configs[i];
    const oak = oaksById.get(cfg.oakId) ?? fallbackOak;
    const start = cfg.forageSpots[0];
    const basePt = sampleOakTrunkBarkWorld(
      oak.x,
      oak.z,
      oak.seed,
      cfg.defaultBranchSlot,
      TREE_PIT_MULCH_TOP_Y
    );
    const perchPt = sampleOakBranchWorld(oak.x, oak.z, oak.seed, cfg.defaultBranchSlot, 1.0);
    out.push({
      id: cfg.id,
      homeTreeId: oak.id,
      homeTreeHeightM: oak.heightM,
      homeTreeSeed: oak.seed,
      treeX: oak.x,
      treeZ: oak.z,
      x: start.x,
      y: 0,
      z: start.z,
      yawRad: i * 1.15,
      pitchRad: 0,
      scale: cfg.scale,
      clip: i % 2 === 0 ? 'ForageNibble' : 'HopRun',
      clipTimeSec: i * 0.75,
      state: i % 2 === 0 ? 'forage-nibble' : 'hop-run',
      stateTimerSec: 0,
      stateDurationSec: 2.6 + (i % 3) * 0.9,
      targetX: cfg.forageSpots[1].x,
      targetZ: cfg.forageSpots[1].z,
      forageSpots: cfg.forageSpots,
      spotIdx: i % 2 === 0 ? 0 : 1,
      branchSlotIdx: cfg.defaultBranchSlot,
      branchProgress01: 0,
      climbTargetY: perchPt.y,
      climbSideAngleRad: basePt.worldAngleRad,
      forageCyclesSinceClimb: i % 3,
      carryingAcorn: i % 2 === 0,
      targetAcornId: null,
    });
  }
  return out;
}

export function stepCourtyardAcorns(
  acorns: readonly CourtyardAcornState[],
  dtSec: number
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  for (let i = 0; i < acorns.length; i++) {
    const a = acorns[i];
    if (!a.available) {
      a.respawnTimerSec -= dt;
      if (a.respawnTimerSec <= 0) {
        a.available = true;
        a.claimedById = null;
        a.respawnTimerSec = 0;
      }
    }
  }
}

export function stepSquirrelState(
  sq: SquirrelAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext,
  allSquirrels?: readonly SquirrelAgentState[],
  acorns?: readonly CourtyardAcornState[]
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  sq.stateTimerSec += dt;
  sq.clipTimeSec += dt;

  const distToOd = Math.hypot(odysseus.x - sq.x, odysseus.z - sq.z);
  const spookRadius = odysseus.seatedBenchId ? 1.5 : odysseus.speedMps > 0.6 ? 3.8 : 2.6;
  const spooked = distToOd < spookRadius;

  const setMode = (
    state: SquirrelAgentState['state'],
    clip: SquirrelClipName,
    durationSec: number
  ) => {
    sq.state = state;
    sq.clip = clip;
    sq.clipTimeSec = 0;
    sq.stateTimerSec = 0;
    sq.stateDurationSec = durationSec;
  };

  const releaseClaimedAcorn = () => {
    if (!sq.targetAcornId || !acorns) {
      sq.targetAcornId = null;
      return;
    }
    const found = acorns.find((a) => a.id === sq.targetAcornId);
    if (found && found.claimedById === sq.id) {
      found.claimedById = null;
    }
    sq.targetAcornId = null;
  };

  const pickNearbyAvailableAcorn = (): CourtyardAcornState | null => {
    if (!acorns || acorns.length === 0) return null;
    let best: CourtyardAcornState | null = null;
    let bestD = 12.5;
    for (let i = 0; i < acorns.length; i++) {
      const a = acorns[i];
      if (!a.available) continue;
      if (a.claimedById && a.claimedById !== sq.id) continue;
      const d = Math.hypot(a.x - sq.x, a.z - sq.z);
      const treeBonus = a.treeId === sq.homeTreeId ? -2.2 : 0;
      if (d + treeBonus < bestD) {
        bestD = d + treeBonus;
        best = a;
      }
    }
    return best;
  };

  const trunkTopWorldY = OAK_TREE_WORLD_BASE_Y + OAK_TRUNK_FORK_LOCAL_Y;
  const activeRunClip: SquirrelClipName = sq.carryingAcorn ? 'CarryHopRun' : 'HopRun';
  const activeClimbClip: SquirrelClipName = sq.carryingAcorn ? 'CarryClimb' : 'Climb';

  // 1. Strictly vertical bark-flush climb up the assigned oak bough track (tracks true bark flare slope!)
  if (sq.state === 'climb-up') {
    sq.y = Math.min(trunkTopWorldY, sq.y + SQUIRREL_CLIMB_SPEED_MPS * dt);
    const barkPt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.y,
      true
    );
    sq.x = barkPt.x;
    sq.z = barkPt.z;
    sq.climbSideAngleRad = barkPt.worldAngleRad;
    sq.yawRad = yawFacing(sq.x, sq.z, sq.treeX, sq.treeZ);
    // Exact bark-normal slope pitch: tilts smoothly OUTWARD along bough swells so chest & head NEVER clip bark!
    const targetUpPitch = clampNum(Math.PI * 0.5 + barkPt.barkSlopeRad, Math.PI * 0.39, Math.PI * 0.68);
    sq.pitchRad =
      sq.stateTimerSec <= dt + 1e-4
        ? targetUpPitch
        : sq.pitchRad + (targetUpPitch - sq.pitchRad) * (1 - Math.exp(-14.0 * dt));
    sq.clip = activeClimbClip;
    if (sq.y >= trunkTopWorldY - 0.02) {
      sq.y = trunkTopWorldY;
      sq.branchProgress01 = 0;
      setMode('climb-branch-out', activeClimbClip, 4.0);
    }
    return;
  }

  // 2. Scamper smoothly outward along the exact 3D sculpted top bark surface of the assigned primary oak bough
  if (sq.state === 'climb-branch-out') {
    const cur = sampleOakBranchWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01
    );
    const stepFrac = (SQUIRREL_BRANCH_SPEED_MPS * dt) / Math.max(0.4, cur.totalLengthM);
    sq.branchProgress01 = Math.min(1, sq.branchProgress01 + stepFrac);
    const next = sampleOakBranchWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01
    );
    sq.x = next.x;
    sq.y = next.y;
    sq.z = next.z;
    sq.climbTargetY = next.y;
    sq.clip = activeClimbClip;

    const targetYaw = Math.atan2(-next.tangentX, -next.tangentZ);
    const horizLen = Math.max(1e-4, Math.hypot(next.tangentX, next.tangentZ));
    const slopePitch = clampNum(Math.atan2(next.tangentY, horizLen), -0.35, 0.85);
    const levelOutT = clampNum((sq.branchProgress01 - 0.72) / 0.28, 0, 1);
    const targetPitch = slopePitch * (1 - levelOutT);
    sq.yawRad = dampAngle(sq.yawRad, targetYaw, 11.0, dt);
    sq.pitchRad = sq.pitchRad + (targetPitch - sq.pitchRad) * (1 - Math.exp(-11.0 * dt));

    if (sq.branchProgress01 >= 1 - 1e-4) {
      sq.branchProgress01 = 1;
      sq.pitchRad = 0;
      // If the squirrel carried a real oak acorn up the tree, feast on it right on the sunlit branch!
      if (sq.carryingAcorn) {
        setMode('perched-branch', 'ForageNibble', 6.4);
      } else {
        setMode('perched-branch', 'AlertLook', 5.2);
      }
    }
    return;
  }

  // 3. Perched naturally upright on top of the flat sunlit oak branch (`pitchRad = 0`, paws planted on bark!)
  if (sq.state === 'perched-branch') {
    const perch = sampleOakBranchWorld(sq.treeX, sq.treeZ, sq.homeTreeSeed, sq.branchSlotIdx, 1.0);
    sq.x = perch.x;
    sq.y = perch.y;
    sq.z = perch.z;
    sq.climbTargetY = perch.y;
    sq.pitchRad = 0;
    const branchAxisYaw = Math.atan2(-perch.tangentX, -perch.tangentZ);
    const desiredLookYaw =
      distToOd < 10.5
        ? branchAxisYaw + clampNum(wrapAngleRad(yawFacing(sq.x, sq.z, odysseus.x, odysseus.z) - branchAxisYaw), -0.7, 0.7)
        : branchAxisYaw;
    sq.yawRad = dampAngle(sq.yawRad, desiredLookYaw, 3.2, dt);

    // Finish nibbling carried branch acorn -> crisp AlertLook -> relaxed Idle before descending
    if (sq.clip === 'ForageNibble' && sq.clipTimeSec >= 3.8) {
      sq.carryingAcorn = false;
      sq.clip = 'AlertLook';
      sq.clipTimeSec = 0;
    } else if (sq.clip === 'AlertLook' && sq.clipTimeSec >= 2.0) {
      sq.clip = 'Idle';
      sq.clipTimeSec = 0;
    }
    if (sq.stateTimerSec >= sq.stateDurationSec && distToOd > 4.0) {
      sq.carryingAcorn = false;
      sq.branchProgress01 = 1;
      setMode('climb-branch-in', 'Climb', 4.0);
    }
    return;
  }

  // 4. Scamper smoothly back inward down the sculpted oak bough toward the trunk fork
  if (sq.state === 'climb-branch-in') {
    const cur = sampleOakBranchWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01
    );
    const stepFrac = (SQUIRREL_BRANCH_SPEED_MPS * dt) / Math.max(0.4, cur.totalLengthM);
    sq.branchProgress01 = Math.max(0, sq.branchProgress01 - stepFrac);
    const next = sampleOakBranchWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01
    );
    sq.x = next.x;
    sq.y = next.y;
    sq.z = next.z;

    const targetYaw = Math.atan2(next.tangentX, next.tangentZ);
    const horizLen = Math.max(1e-4, Math.hypot(next.tangentX, next.tangentZ));
    const downSlopePitch = clampNum(Math.atan2(-next.tangentY, horizLen), -0.85, 0.25);
    sq.yawRad = dampAngle(sq.yawRad, targetYaw, 11.0, dt);
    sq.pitchRad = sq.pitchRad + (downSlopePitch - sq.pitchRad) * (1 - Math.exp(-11.0 * dt));

    if (sq.branchProgress01 <= 1e-4) {
      sq.branchProgress01 = 0;
      sq.y = trunkTopWorldY;
      const barkTop = sampleOakTrunkBarkWorld(
        sq.treeX,
        sq.treeZ,
        sq.homeTreeSeed,
        sq.branchSlotIdx,
        trunkTopWorldY,
        false
      );
      sq.x = barkTop.x;
      sq.z = barkTop.z;
      sq.climbSideAngleRad = barkTop.worldAngleRad;
      sq.yawRad = yawFacing(sq.treeX, sq.treeZ, sq.x, sq.z);
      sq.pitchRad = clampNum(-Math.PI * 0.5 + barkTop.barkSlopeRad, -Math.PI * 0.68, -Math.PI * 0.34);
      setMode('climb-down', 'Climb', 5.0);
    }
    return;
  }

  // 5. Strictly vertical head-down descent along the fixed trunk track (follows root flare cleanly!)
  if (sq.state === 'climb-down') {
    sq.y = Math.max(TREE_PIT_MULCH_TOP_Y, sq.y - SQUIRREL_CLIMB_SPEED_MPS * dt);
    const barkPt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.y,
      false
    );
    sq.x = barkPt.x;
    sq.z = barkPt.z;
    sq.climbSideAngleRad = barkPt.worldAngleRad;
    sq.yawRad = yawFacing(sq.treeX, sq.treeZ, sq.x, sq.z);
    const targetDownPitch = clampNum(-Math.PI * 0.5 + barkPt.barkSlopeRad, -Math.PI * 0.68, -Math.PI * 0.34);
    sq.pitchRad = sq.pitchRad + (targetDownPitch - sq.pitchRad) * (1 - Math.exp(-14.0 * dt));
    if (sq.y <= TREE_PIT_MULCH_TOP_Y + 0.02) {
      sq.y = TREE_PIT_MULCH_TOP_Y;
      sq.pitchRad = 0;
      sq.forageCyclesSinceClimb = 0;
      sq.spotIdx = 0;
      sq.targetX = sq.forageSpots[0].x;
      sq.targetZ = sq.forageSpots[0].z;
      setMode('hop-run', 'HopRun', 6.5);
    }
    return;
  }

  sq.pitchRad = 0;

  const headingToTreeNow = Math.hypot(sq.targetX - sq.treeX, sq.targetZ - sq.treeZ) < 1.15;
  const homeTreeClearR = getSquirrelTreeClearanceRadiusM('oak');
  const distToHomeNow = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);

  const beginDashToExclusiveBranch = (): boolean => {
    const slot = pickAvailableOakBranchSlot(sq, allSquirrels);
    if (slot === null) return false;
    releaseClaimedAcorn();
    sq.branchSlotIdx = slot;
    const basePt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      slot,
      TREE_PIT_MULCH_TOP_Y,
      true
    );
    const perchPt = sampleOakBranchWorld(sq.treeX, sq.treeZ, sq.homeTreeSeed, slot, 1.0);
    sq.climbSideAngleRad = basePt.worldAngleRad;
    sq.climbTargetY = perchPt.y;
    const approachR = Math.hypot(basePt.x - sq.treeX, basePt.z - sq.treeZ) + 0.03;
    sq.targetX = sq.treeX + Math.cos(basePt.worldAngleRad) * approachR;
    sq.targetZ = sq.treeZ + Math.sin(basePt.worldAngleRad) * approachR;
    setMode('hop-run', sq.carryingAcorn ? 'CarryHopRun' : 'HopRun', 8.5);
    return true;
  };

  // Spooked on the ground -> reserve an exclusive unoccupied oak branch & dash straight to its trunk base!
  if (spooked && (!headingToTreeNow || sq.state !== 'hop-run') && distToHomeNow >= homeTreeClearR - 0.05) {
    if (beginDashToExclusiveBranch()) {
      return;
    }
  }

  // Brief realistic nose-down scoop-up of a fallen oak acorn from the grass before nibbling or hauling it up the oak!
  // Per Abbey-Wildlife.pdf: hide scattered OakAcorn.glb at 0.460 s; full PickUpAcorn one-shot completes at 1.20 s.
  if (sq.state === 'pickup-acorn') {
    sq.y = 0;
    if (sq.stateTimerSec >= SQUIRREL_PICKUP_HIDE_AT_SEC && !sq.carryingAcorn) {
      if (sq.targetAcornId && acorns) {
        const ac = acorns.find((a) => a.id === sq.targetAcornId);
        if (ac && ac.available) {
          ac.available = false;
          ac.claimedById = null;
          ac.respawnTimerSec = 28 + ((sq.homeTreeSeed + sq.spotIdx * 7) % 15);
        }
      }
      sq.targetAcornId = null;
      sq.carryingAcorn = true;
    }
    if (sq.stateTimerSec >= sq.stateDurationSec) {
      // Carry half of collected acorns straight up into the sunlit oak branches to feast aloft!
      const carryUpTree =
        sq.forageCyclesSinceClimb % 2 === 1 &&
        distToHomeNow < 12.0 &&
        beginDashToExclusiveBranch();
      if (!carryUpTree) {
        setMode('forage-nibble', 'ForageNibble', 3.2);
      }
    }
    return;
  }

  if (sq.state === 'alert-look') {
    sq.y = 0;
    sq.yawRad = dampAngle(sq.yawRad, yawFacing(sq.x, sq.z, odysseus.x, odysseus.z), 6.0, dt);
    if (sq.stateTimerSec >= 1.6) {
      sq.forageCyclesSinceClimb += 1;
      // Periodically scamper up into a sunlit oak branch organically even when unspooked!
      if (sq.forageCyclesSinceClimb >= 4 && distToHomeNow < 12.0 && beginDashToExclusiveBranch()) {
        sq.forageCyclesSinceClimb = 0;
        return;
      }
      // Look for a real fallen oak acorn on the grass/mulch first!
      const nextAcorn = !sq.carryingAcorn ? pickNearbyAvailableAcorn() : null;
      if (nextAcorn) {
        nextAcorn.claimedById = sq.id;
        sq.targetAcornId = nextAcorn.id;
        const stopPose = computeSquirrelAcornPickupPose(nextAcorn, sq.scale);
        sq.targetX = stopPose.x;
        sq.targetZ = stopPose.z;
        setMode('hop-run', 'HopRun', 8.5);
        return;
      }
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      setMode('hop-run', activeRunClip, 7.5);
    }
    return;
  }

  if (sq.state === 'forage-nibble' || sq.state === 'idle') {
    sq.y = 0;
    if (sq.stateTimerSec >= sq.stateDurationSec) {
      if (sq.state === 'forage-nibble') {
        sq.carryingAcorn = false;
        setMode('alert-look', 'AlertLook', 1.6);
      } else {
        setMode('forage-nibble', 'ForageNibble', 3.2);
      }
    }
    return;
  }

  // 'hop-run' bounding gallop across courtyard turf & gravel while cleanly skirting around all garden beds & tree rings!
  sq.clip = activeRunClip;
  const dx = sq.targetX - sq.x;
  const dz = sq.targetZ - sq.z;
  const dist = Math.hypot(dx, dz);
  const headingToTree = headingToTreeNow;
  const crossingHomeTreeKerb = headingToTree || distToHomeNow < homeTreeClearR - 0.02;

  if (dist < 0.24 || sq.stateTimerSec >= sq.stateDurationSec) {
    if (headingToTree && distToHomeNow < 1.25) {
      const slotStillFree =
        !allSquirrels ||
        !allSquirrels.some(
          (other) =>
            other.id !== sq.id &&
            other.homeTreeId === sq.homeTreeId &&
            other.branchSlotIdx === sq.branchSlotIdx &&
            (other.state === 'climb-up' ||
              other.state === 'climb-branch-out' ||
              other.state === 'perched-branch' ||
              other.state === 'climb-branch-in' ||
              other.state === 'climb-down')
        );
      if (!slotStillFree) {
        if (beginDashToExclusiveBranch()) return;
      }
      sq.y = Math.max(TREE_PIT_MULCH_TOP_Y, sq.y);
      setMode('climb-up', activeClimbClip, 5.0);
    } else if (distToHomeNow < homeTreeClearR) {
      releaseClaimedAcorn();
      sq.spotIdx = 0;
      sq.targetX = sq.forageSpots[0].x;
      sq.targetZ = sq.forageSpots[0].z;
      setMode('hop-run', activeRunClip, 6.5);
    } else if (sq.targetAcornId && dist < 0.38) {
      // Arrived right behind the claimed OakAcorn.glb -> align yaw & root so PickUpAcorn grabs the exact nut!
      const ac = acorns?.find((a) => a.id === sq.targetAcornId);
      if (ac && ac.available) {
        const exactPose = computeSquirrelAcornPickupPose(ac, sq.scale);
        sq.x = exactPose.x;
        sq.z = exactPose.z;
        sq.yawRad = exactPose.yawRad;
        sq.y = 0;
        sq.carryingAcorn = false;
        setMode('pickup-acorn', 'PickUpAcorn', SQUIRREL_PICKUP_ACORN_DURATION_SEC);
      } else {
        releaseClaimedAcorn();
        sq.y = 0;
        setMode('forage-nibble', 'ForageNibble', 3.2);
      }
    } else {
      releaseClaimedAcorn();
      sq.y = 0;
      setMode('forage-nibble', 'ForageNibble', 3.2);
    }
    return;
  }

  const runSpeed = headingToTree ? SQUIRREL_FLEE_SPEED_MPS : SQUIRREL_RUN_SPEED_MPS;
  const step = Math.min(dist, runSpeed * dt);
  let moveDirX = dx / dist;
  let moveDirZ = dz / dist;

  // When running to a branch slot on the FAR side of the home oak trunk, skirt cleanly around the trunk base!
  if (headingToTree && distToHomeNow < homeTreeClearR + 0.35) {
    const curAng = Math.atan2(sq.z - sq.treeZ, sq.x - sq.treeX);
    const angToSlot = wrapAngleRad(sq.climbSideAngleRad - curAng);
    if (Math.abs(angToSlot) > 1.05) {
      const orbitSign = angToSlot >= 0 ? 1 : -1;
      const tangX = -Math.sin(curAng) * orbitSign;
      const tangZ = Math.cos(curAng) * orbitSign;
      const desiredOrbitR = 0.94;
      const radialCorr = clampNum((desiredOrbitR - distToHomeNow) * 1.4, -0.6, 0.6);
      const combX = tangX + Math.cos(curAng) * radialCorr;
      const combZ = tangZ + Math.sin(curAng) * radialCorr;
      const combLen = Math.max(1e-4, Math.hypot(combX, combZ));
      moveDirX = combX / combLen;
      moveDirZ = combZ / combLen;
    }
  }

  let rawNextX = sq.x + moveDirX * step;
  let rawNextZ = sq.z + moveDirZ * step;

  // Hard inner oak trunk cylinder guard so squirrels crossing the home tree pit NEVER clip inside solid bark!
  if (crossingHomeTreeKerb) {
    const basePtNow = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      TREE_PIT_MULCH_TOP_Y,
      true
    );
    const minTrunkR = Math.max(0.76, Math.hypot(basePtNow.x - sq.treeX, basePtNow.z - sq.treeZ) - 0.01);
    const tx = rawNextX - sq.treeX;
    const tz = rawNextZ - sq.treeZ;
    const td = Math.hypot(tx, tz);
    if (td < minTrunkR) {
      const ang = td > 1e-4 ? Math.atan2(tz, tx) : sq.climbSideAngleRad;
      rawNextX = sq.treeX + Math.cos(ang) * minTrunkR;
      rawNextZ = sq.treeZ + Math.sin(ang) * minTrunkR;
    }
  }

  // Gentle ground-level squirrel-to-squirrel separation so foraging squirrels never pass through one another!
  if (allSquirrels && !crossingHomeTreeKerb) {
    for (let i = 0; i < allSquirrels.length; i++) {
      const other = allSquirrels[i];
      if (other.id === sq.id || other.y > 0.35) continue;
      const sx = rawNextX - other.x;
      const sz = rawNextZ - other.z;
      const sd = Math.hypot(sx, sz);
      if (sd < 0.72 && sd > 1e-4) {
        rawNextX = other.x + (sx / sd) * 0.72;
        rawNextZ = other.z + (sz / sd) * 0.72;
      }
    }
  }

  const safe = deflectSquirrelFromCourtyardObstacles(
    rawNextX,
    rawNextZ,
    odysseus,
    crossingHomeTreeKerb ? sq.homeTreeId : undefined
  );
  const moveX = safe.x - sq.x;
  const moveZ = safe.z - sq.z;
  if (Math.hypot(moveX, moveZ) > 1e-4) {
    sq.yawRad = dampAngle(sq.yawRad, Math.atan2(-moveX, -moveZ), 10.0, dt);
  }
  sq.x = safe.x;
  sq.z = safe.z;

  // Athletic parabolic hop-over arc whenever crossing the home oak's circular 0.11m-tall limestone tree-pit kerb!
  const nextDistHome = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);
  if (crossingHomeTreeKerb && nextDistHome < homeTreeClearR) {
    const basePt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      TREE_PIT_MULCH_TOP_Y,
      true
    );
    const innerR = Math.hypot(basePt.x - sq.treeX, basePt.z - sq.treeZ);
    const u = clampNum((nextDistHome - innerR) / Math.max(0.15, homeTreeClearR - innerR), 0, 1);
    const mulchLift = (1 - u) * TREE_PIT_MULCH_TOP_Y;
    const leapArc = Math.sin(u * Math.PI) * 0.30;
    sq.y = mulchLift + leapArc;
  } else {
    sq.y = 0;
  }
}

// ── 3. Active European Robin Songbird AI (`Songbird.glb`) ────────────────────────────────────
export type SongbirdClipName =
  | 'PerchedIdle'
  | 'Hop'
  | 'Peck'
  | 'TakeOff'
  | 'Fly'
  | 'Land'
  | 'GlideSoar'
  | 'ListenTilt'
  | 'TugWorm'
  | 'EatWorm';

export interface SongbirdPerchPoint {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yawRad: number;
  readonly kind: 'fountain' | 'bench' | 'wall' | 'tree' | 'kerb' | 'garden-soil';
  readonly benchId?: string;
}

export const SONGBIRD_PERCHES: readonly SongbirdPerchPoint[] = (() => {
  const list: SongbirdPerchPoint[] = [];
  // 4 cardinal Stone Fountain rim drinking spots (`y = 0.78m`)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    list.push({
      id: `fountain-rim-${i}`,
      x: COURTYARD_FOUNTAIN.x + Math.cos(a) * 3.04,
      y: COURTYARD_FOUNTAIN.basinRimY + 0.06,
      z: COURTYARD_FOUNTAIN.z + Math.sin(a) * 3.04,
      yawRad: Math.atan2(Math.cos(a), Math.sin(a)), // facing inward toward water!
      kind: 'fountain',
    });
  }
  // Far-left backrest rail perch on every Courtyard Bench (`y = 0.96m`) — so a robin can join seated Odysseus!
  for (const b of COURTYARD_BENCHES) {
    const cosY = Math.cos(b.facingYawRad);
    const sinY = Math.sin(b.facingYawRad);
    const lx = -0.82;
    const lz = 0.32;
    list.push({
      id: `bench-perch-${b.id}`,
      x: b.x + lx * cosY + lz * sinY,
      y: 0.955,
      z: b.z - lx * sinY + lz * cosY,
      yawRad: b.facingYawRad,
      kind: 'bench',
      benchId: b.id,
    });
  }
  // Abbey boundary wall coping & south vista gate perches (`y = 3.74..5.30m`)
  list.push(
    { id: 'wall-west-1', x: -(COURTYARD_WALL_HALF_X + 0.1), y: 3.74, z: 14.5, yawRad: -Math.PI * 0.5, kind: 'wall' },
    { id: 'wall-east-1', x: COURTYARD_WALL_HALF_X + 0.1, y: 3.74, z: 25.5, yawRad: Math.PI * 0.5, kind: 'wall' },
    { id: 'wall-north-1', x: 6.2, y: 3.74, z: COURTYARD_NORTH_WALL_Z - 0.1, yawRad: Math.PI, kind: 'wall' },
    { id: 'wall-south-gate-w', x: -3.66, y: 5.30, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall' },
    { id: 'wall-south-gate-e', x: 3.66, y: 5.30, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall' }
  );
  // Parterre limestone kerb lookout perches (`y = 0.24m`)
  list.push(
    { id: 'kerb-nw', x: -6.52, y: 0.24, z: 12.6, yawRad: -Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-ne', x: 6.52, y: 0.24, z: 13.4, yawRad: Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-sw', x: -6.52, y: 0.24, z: 27.2, yawRad: -Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-se', x: 6.52, y: 0.24, z: 26.8, yawRad: Math.PI * 0.5, kind: 'kerb' }
  );
  // 6 sunlit damp garden-soil worm-foraging patches strictly on open meadow turf/soil (`y = 0`, ZERO stone walkways!)
  list.push(
    { id: 'soil-nw-lawn', x: -10.6, y: 0.0, z: 7.3, yawRad: -Math.PI * 0.35, kind: 'garden-soil' },
    { id: 'soil-ne-lawn', x: 10.6, y: 0.0, z: 7.3, yawRad: Math.PI * 0.35, kind: 'garden-soil' },
    { id: 'soil-west-north', x: -19.25, y: 0.0, z: 14.2, yawRad: -Math.PI * 0.45, kind: 'garden-soil' },
    { id: 'soil-east-north', x: 19.25, y: 0.0, z: 14.8, yawRad: Math.PI * 0.45, kind: 'garden-soil' },
    { id: 'soil-west-south', x: -19.25, y: 0.0, z: 27.6, yawRad: -Math.PI * 0.55, kind: 'garden-soil' },
    { id: 'soil-east-south', x: 19.25, y: 0.0, z: 28.2, yawRad: Math.PI * 0.55, kind: 'garden-soil' }
  );
  return list;
})();

export interface SongbirdWaypoint3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface SongbirdAgentState {
  id: string;
  x: number;
  y: number;
  z: number;
  yawRad: number;
  bankRad: number;
  pitchRad: number;
  /** Subtle head-cock roll / ear-to-ground listen tilt (radians) during garden worm hunting. */
  listenTiltRad: number;
  clip: SongbirdClipName;
  clipTimeSec: number;
  state:
    | 'perched-idle'
    | 'peck'
    | 'forage-listen'
    | 'tug-worm'
    | 'eat-worm'
    | 'takeoff'
    | 'fly'
    | 'land';
  stateTimerSec: number;
  stateDurationSec: number;
  perchIdx: number;
  /** Smooth multi-waypoint Catmull-Rom scenic flight path (Rose Window, Fountain Jets, Oak Canopy, Gardens). */
  flightWaypoints: SongbirdWaypoint3D[];
  flightStartX: number;
  flightStartY: number;
  flightStartZ: number;
  flightCtrlX: number;
  flightCtrlY: number;
  flightCtrlZ: number;
  flightEndX: number;
  flightEndY: number;
  flightEndZ: number;
  flightDurationSec: number;
  flightElapsedSec: number;
  /** Counts completed stops so every robin naturally mixes scenic tours, benches, fountain, and worm hunting. */
  stopsCompleted: number;
  /** Visible progress `[0..1]` of the wriggling earthworm being tugged from soil and eaten (`0` hidden). */
  wormVisible01: number;
  /** Deterministic tour selector rotating across Rose Window, Fountain Spire, Buttresses, and Parterre Skim. */
  scenicTourCounter: number;
}

/** Curated scenic abbey mid-flight viewpoints (100% outside solid cathedral masonry & stone fountain spire!). */
const SCENIC_FLIGHT_CORRIDORS: readonly (readonly SongbirdWaypoint3D[])[] = [
  // 0: Grand South Rose Window & Twin Cathedral Towers Panorama
  [
    { x: -7.8, y: 8.6, z: 10.6 },
    { x: 0.0, y: 11.4, z: 10.2 },
    { x: 7.8, y: 8.4, z: 11.2 },
  ],
  // 1: Shimmering Stone Fountain Spire Spiral (sweeping around upper water jets framing the cathedral!)
  [
    { x: -5.8, y: 5.0, z: 17.0 },
    { x: 0.0, y: 6.2, z: 26.2 },
    { x: 5.8, y: 4.8, z: 17.2 },
  ],
  // 2: West Flying Buttresses & Mature Oak Crown Glide
  [
    { x: -16.4, y: 7.6, z: 26.5 },
    { x: -16.6, y: 8.8, z: 12.0 },
    { x: -12.0, y: 6.4, z: 8.8 },
  ],
  // 3: East Flying Buttresses & Sunlit Cloister Wall Glide
  [
    { x: 16.4, y: 7.6, z: 26.5 },
    { x: 16.6, y: 8.8, z: 12.0 },
    { x: 12.0, y: 6.4, z: 8.8 },
  ],
  // 4: Low Golden-Hour English Parterre Rose & Lavender Skim
  [
    { x: -10.8, y: 3.1, z: 13.5 },
    { x: -8.6, y: 3.4, z: 25.8 },
    { x: 8.6, y: 3.3, z: 25.5 },
  ],
];

function evalCatmullRomWaypoint(
  pts: readonly SongbirdWaypoint3D[],
  t01: number
): { x: number; y: number; z: number } {
  const n = pts.length;
  if (n === 0) return { x: 0, y: 2, z: 20 };
  if (n === 1) return pts[0];
  const segCount = n - 1;
  const scaled = clampNum(t01, 0, 1) * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const u = scaled - idx;

  const p0 = pts[Math.max(0, idx - 1)];
  const p1 = pts[idx];
  const p2 = pts[Math.min(n - 1, idx + 1)];
  const p3 = pts[Math.min(n - 1, idx + 2)];

  const u2 = u * u;
  const u3 = u2 * u;
  const interp = (v0: number, v1: number, v2: number, v3: number) =>
    0.5 *
    (2 * v1 +
      (-v0 + v2) * u +
      (2 * v0 - 5 * v1 + 4 * v2 - v3) * u2 +
      (-v0 + 3 * v1 - 3 * v2 + v3) * u3);

  return {
    x: interp(p0.x, p1.x, p2.x, p3.x),
    y: Math.max(0.18, interp(p0.y, p1.y, p2.y, p3.y)),
    z: interp(p0.z, p1.z, p2.z, p3.z),
  };
}

export function createCourtyardSongbirds(count: number): SongbirdAgentState[] {
  const out: SongbirdAgentState[] = [];
  // Distinct non-overlapping starting perches spanning Fountain, Bench, Wall, Kerb, and Garden Soil
  const startIndices = [0, 4, 19, 10, 15, 22];
  for (let i = 0; i < count; i++) {
    const pIdx = startIndices[i % startIndices.length] % SONGBIRD_PERCHES.length;
    const perch = SONGBIRD_PERCHES[pIdx];
    out.push({
      id: `robin-${i + 1}`,
      x: perch.x,
      y: perch.y,
      z: perch.z,
      yawRad: perch.yawRad,
      bankRad: 0,
      pitchRad: 0,
      listenTiltRad: 0,
      clip: 'PerchedIdle',
      clipTimeSec: i * 0.65,
      state: perch.kind === 'garden-soil' ? 'forage-listen' : 'perched-idle',
      stateTimerSec: 0,
      stateDurationSec: perch.kind === 'garden-soil' ? 1.6 : 4.2 + (i % 4) * 1.4,
      perchIdx: pIdx,
      flightWaypoints: [
        { x: perch.x, y: perch.y, z: perch.z },
        { x: perch.x, y: perch.y + 3.0, z: perch.z },
        { x: perch.x, y: perch.y, z: perch.z },
      ],
      flightStartX: perch.x,
      flightStartY: perch.y,
      flightStartZ: perch.z,
      flightCtrlX: perch.x,
      flightCtrlY: perch.y + 2.8,
      flightCtrlZ: perch.z,
      flightEndX: perch.x,
      flightEndY: perch.y,
      flightEndZ: perch.z,
      flightDurationSec: 4.5,
      flightElapsedSec: 0,
      stopsCompleted: i % 2,
      wormVisible01: 0,
      scenicTourCounter: i,
    });
  }
  return out;
}

function pickExclusiveSongbirdPerchIdx(
  b: SongbirdAgentState,
  birdIndex: number,
  allBirds: readonly SongbirdAgentState[] | undefined,
  preferKind?: SongbirdPerchPoint['kind']
): number {
  const occupied = new Set<number>();
  if (allBirds) {
    for (let i = 0; i < allBirds.length; i++) {
      if (allBirds[i].id !== b.id) {
        occupied.add(allBirds[i].perchIdx);
      }
    }
  }

  const total = SONGBIRD_PERCHES.length;
  const startStep = (b.perchIdx + 3 + birdIndex * 2 + b.stopsCompleted) % total;

  // Pass 1: try to satisfy preferred category (e.g., 'garden-soil' for worm hunting or elevated lookout!)
  if (preferKind) {
    for (let offset = 0; offset < total; offset++) {
      const idx = (startStep + offset) % total;
      if (idx === b.perchIdx || occupied.has(idx)) continue;
      if (SONGBIRD_PERCHES[idx].kind === preferKind) return idx;
    }
  }

  // Pass 2: pick any unoccupied perch at a pleasant scenic distance (`>= 6m` away when possible)
  let fallbackIdx = -1;
  for (let offset = 0; offset < total; offset++) {
    const idx = (startStep + offset) % total;
    if (idx === b.perchIdx || occupied.has(idx)) continue;
    if (fallbackIdx < 0) fallbackIdx = idx;
    const cand = SONGBIRD_PERCHES[idx];
    if (Math.hypot(cand.x - b.x, cand.z - b.z) >= 6.5) {
      return idx;
    }
  }
  return fallbackIdx >= 0 ? fallbackIdx : (b.perchIdx + 1) % total;
}

export function stepSongbirdState(
  b: SongbirdAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext,
  birdIndex: number,
  allBirds?: readonly SongbirdAgentState[]
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  b.stateTimerSec += dt;
  b.clipTimeSec += dt;

  const setMode = (
    state: SongbirdAgentState['state'],
    clip: SongbirdClipName,
    durationSec: number
  ) => {
    b.state = state;
    b.clip = clip;
    b.clipTimeSec = 0;
    b.stateTimerSec = 0;
    b.stateDurationSec = durationSec;
  };

  const launchToPerch = (nextIdx: number, forceScenicTour = false) => {
    const dest = SONGBIRD_PERCHES[nextIdx];
    b.perchIdx = nextIdx;
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;
    b.flightStartX = b.x;
    b.flightStartY = b.y;
    b.flightStartZ = b.z;
    b.flightEndX = dest.x;
    b.flightEndY = dest.y;
    b.flightEndZ = dest.z;

    const horizDist = Math.hypot(dest.x - b.x, dest.z - b.z);
    // Build a smooth multi-point Catmull-Rom scenic journey:
    // Lift gracefully -> sweep through a grand Abbey vista corridor -> gentle curved landing flare!
    const useScenicTour = forceScenicTour || b.scenicTourCounter % 2 === 0;
    const tourIdx = (b.scenicTourCounter + birdIndex) % SCENIC_FLIGHT_CORRIDORS.length;
    b.scenicTourCounter += 1;

    const climbPt: SongbirdWaypoint3D = {
      x: b.x + (dest.x - b.x) * 0.15,
      y: Math.max(b.y + 2.4, 3.4),
      z: b.z + (dest.z - b.z) * 0.15,
    };
    const approachPt: SongbirdWaypoint3D = {
      x: dest.x - Math.sin(dest.yawRad) * 1.4,
      y: Math.max(dest.y + 1.8, 2.2),
      z: dest.z - Math.cos(dest.yawRad) * 1.4,
    };

    const pts: SongbirdWaypoint3D[] = [{ x: b.x, y: b.y + 0.32, z: b.z }, climbPt];
    if (useScenicTour) {
      const corridor = SCENIC_FLIGHT_CORRIDORS[tourIdx];
      // Offset altitude slightly per birdIndex so simultaneous touring birds fly on cleanly separated airways!
      const altSep = (birdIndex % 3) * 0.85;
      // Pick orientation of corridor closest to starting position for silky zero-whiplash curve
      const dFirst = Math.hypot(corridor[0].x - b.x, corridor[0].z - b.z);
      const dLast = Math.hypot(
        corridor[corridor.length - 1].x - b.x,
        corridor[corridor.length - 1].z - b.z
      );
      const ordered = dLast < dFirst ? [...corridor].reverse() : corridor;
      for (let i = 0; i < ordered.length; i++) {
        pts.push({
          x: ordered[i].x,
          y: ordered[i].y + altSep,
          z: ordered[i].z,
        });
      }
    } else {
      const arcLift = clampNum(3.0 + horizDist * 0.18, 3.2, 6.8) + (birdIndex % 3) * 0.7;
      pts.push({
        x: (b.x + dest.x) * 0.5 + (birdIndex % 2 === 0 ? 3.2 : -3.2),
        y: Math.max(b.y, dest.y) + arcLift,
        z: (b.z + dest.z) * 0.5,
      });
    }
    pts.push(approachPt, { x: dest.x, y: dest.y, z: dest.z });
    b.flightWaypoints = pts;

    // Estimate true polyline arc length so cruising speed feels natural and unhurried (~3.1 m/s scenic glide!)
    let pathLenM = 0;
    for (let i = 1; i < pts.length; i++) {
      pathLenM += Math.hypot(
        pts[i].x - pts[i - 1].x,
        pts[i].y - pts[i - 1].y,
        pts[i].z - pts[i - 1].z
      );
    }
    b.flightCtrlX = pts[Math.floor(pts.length * 0.5)].x;
    b.flightCtrlY = pts[Math.floor(pts.length * 0.5)].y;
    b.flightCtrlZ = pts[Math.floor(pts.length * 0.5)].z;
    b.flightDurationSec = clampNum(pathLenM / 3.05, 2.8, 14.5);
    b.flightElapsedSec = 0;
    b.yawRad = yawFacing(b.x, b.z, pts[1].x, pts[1].z);
    setMode('takeoff', 'TakeOff', 0.48);
  };

  if (b.state === 'takeoff') {
    b.y += 0.68 * dt;
    b.pitchRad = 0.24;
    b.listenTiltRad = 0;
    if (b.stateTimerSec >= 0.48) {
      if (b.flightWaypoints.length > 0) {
        b.flightWaypoints[0] = { x: b.x, y: b.y, z: b.z };
      }
      b.flightStartX = b.x;
      b.flightStartY = b.y;
      b.flightStartZ = b.z;
      setMode('fly', 'Fly', b.flightDurationSec);
    }
    return;
  }

  if (b.state === 'fly') {
    b.flightElapsedSec += dt;
    const rawT = clampNum(b.flightElapsedSec / Math.max(0.5, b.flightDurationSec), 0, 1);
    // Smooth S-curve acceleration at takeoff & landing flare with steady panoramic cruise through the middle
    const smoothT = rawT * rawT * (3 - 2 * rawT);
    const t = rawT * 0.55 + smoothT * 0.45;
    const sampled = evalCatmullRomWaypoint(b.flightWaypoints, t);
    let nx = sampled.x;
    let ny = sampled.y;
    let nz = sampled.z;

    // Active 3D mid-air anti-overlap separation so flying robins NEVER pass through each other!
    if (allBirds && rawT > 0.05 && rawT < 0.94) {
      for (let i = 0; i < allBirds.length; i++) {
        const other = allBirds[i];
        if (other.id === b.id || other.state !== 'fly') continue;
        const dx = nx - other.x;
        const dy = ny - other.y;
        const dz = nz - other.z;
        const d3 = Math.hypot(dx, dy, dz);
        const minAirSep = 1.45;
        if (d3 < minAirSep && d3 > 1e-4) {
          const push = (minAirSep - d3) * 0.65;
          nx += (dx / d3) * push;
          ny = Math.max(1.2, ny + ((dy >= 0 ? 1 : -1) * Math.max(0.35, Math.abs(dy) / d3)) * push);
          nz += (dz / d3) * push;
        }
      }
    }

    const vx = nx - b.x;
    const vy = ny - b.y;
    const vz = nz - b.z;
    const hSpeed = Math.hypot(vx, vz);
    if (hSpeed > 1e-4) {
      const targetYaw = Math.atan2(-vx, -vz);
      const yawDelta = wrapAngleRad(targetYaw - b.yawRad);
      b.yawRad = dampAngle(b.yawRad, targetYaw, 8.2, dt);
      b.bankRad = clampNum(-yawDelta * 1.45, -0.44, 0.44);
      b.pitchRad = clampNum(Math.atan2(vy, hSpeed), -0.42, 0.42);
    }
    // Alternate full 1.40 s GlideSoar arcs on gentle cruise/descent segments with 0.32 s Fly wingbeats!
    const vertVel = dt > 1e-4 ? vy / dt : 0;
    const glideWindow = rawT > 0.14 && rawT < 0.84 && vertVel <= 0.22;
    const cycleMod = b.flightElapsedSec % 3.2;
    const canGlide = glideWindow && cycleMod >= 0.9 && cycleMod <= 2.3;
    b.clip = canGlide ? 'GlideSoar' : 'Fly';

    b.x = nx;
    b.y = ny;
    b.z = nz;
    if (rawT >= 1) {
      b.bankRad = 0;
      b.pitchRad = 0;
      setMode('land', 'Land', 0.50);
    }
    return;
  }

  if (b.state === 'land') {
    const dest = SONGBIRD_PERCHES[b.perchIdx];
    b.x = dest.x;
    b.y = dest.y;
    b.z = dest.z;
    b.yawRad = dampAngle(b.yawRad, dest.yawRad, 7, dt);
    b.bankRad = 0;
    b.pitchRad = 0;
    b.listenTiltRad = 0;
    if (b.stateTimerSec >= 0.50) {
      b.stopsCompleted += 1;
      if (dest.kind === 'garden-soil') {
        // Landed on damp garden earth -> run exact 1.80s ListenTilt cycle listening for an earthworm!
        setMode('forage-listen', 'ListenTilt', 1.80);
      } else {
        setMode('perched-idle', 'PerchedIdle', 4.6 + (birdIndex % 3) * 1.5);
      }
    }
    return;
  }

  // Ground / perch behaviors
  const curPerch = SONGBIRD_PERCHES[b.perchIdx];
  const distToOd = Math.hypot(odysseus.x - b.x, odysseus.z - b.z);
  const onSeatedBench =
    Boolean(odysseus.seatedBenchId) && curPerch.benchId === odysseus.seatedBenchId;
  const spooked =
    !onSeatedBench && !odysseus.seatedBenchId && distToOd < 2.25 && odysseus.speedMps > 0.65;

  if (spooked) {
    const nextIdx = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds);
    launchToPerch(nextIdx, true);
    return;
  }

  // ── Garden Earthworm Foraging Journey (`ListenTilt` 1.80s -> `TugWorm` 2.40s -> `EatWorm` 2.20s -> `PerchedIdle`) ─
  // Keep root pitch & roll strictly `0` on ground so Songbird.glb v2's feet stay planted flat on terrain
  // while the skeleton itself performs head-tilts, soil lunge, worm pulls, swallow, and beak-wipe!
  if (b.state === 'forage-listen') {
    b.listenTiltRad = 0;
    b.pitchRad = 0;
    b.wormVisible01 = 0;
    if (b.stateTimerSec >= b.stateDurationSec) {
      setMode('tug-worm', 'TugWorm', 2.40);
    }
    return;
  }

  if (b.state === 'tug-worm') {
    // Contact timing from Abbey-Wildlife.pdf: soil contact 0.450s, bill closes 0.490s, pulls peak 0.846s & 1.590s
    b.pitchRad = 0;
    b.listenTiltRad = 0;
    b.wormVisible01 = clampNum((b.stateTimerSec - 0.49) / 1.10, 0, 1);
    if (b.stateTimerSec >= b.stateDurationSec) {
      b.wormVisible01 = 1;
      setMode('eat-worm', 'EatWorm', 2.20);
    }
    return;
  }

  if (b.state === 'eat-worm') {
    // Contact timing from Abbey-Wildlife.pdf: worm disappears at 1.122s, beak wipe 1.680..1.840s -> PerchedIdle!
    b.pitchRad = 0;
    b.listenTiltRad = 0;
    b.wormVisible01 = b.stateTimerSec < 1.122 ? clampNum(1 - b.stateTimerSec / 1.122, 0, 1) : 0;
    if (b.stateTimerSec >= b.stateDurationSec) {
      b.wormVisible01 = 0;
      setMode('perched-idle', 'PerchedIdle', 2.2);
    }
    return;
  }

  if (b.state === 'peck') {
    b.wormVisible01 = 0;
    if (b.stateTimerSec >= 1.40) {
      setMode('perched-idle', 'PerchedIdle', 4.2);
    }
    return;
  }

  b.wormVisible01 = 0;

  // Curious robin #0 loves fluttering over to the far end of Odysseus's bench when he sits quietly!
  if (
    birdIndex === 0 &&
    odysseus.seatedBenchId &&
    !onSeatedBench &&
    b.stateTimerSec >= 2.2
  ) {
    const benchPerchIdx = SONGBIRD_PERCHES.findIndex(
      (p) => p.benchId === odysseus.seatedBenchId
    );
    const benchOccupied =
      benchPerchIdx >= 0 &&
      Boolean(allBirds?.some((other) => other.id !== b.id && other.perchIdx === benchPerchIdx));
    if (benchPerchIdx >= 0 && !benchOccupied) {
      launchToPerch(benchPerchIdx, false);
      return;
    }
  }

  if (b.stateTimerSec >= b.stateDurationSec) {
    if ((curPerch.kind === 'fountain' || curPerch.kind === 'kerb') && Math.floor(b.clipTimeSec + birdIndex) % 2 === 0) {
      setMode('peck', 'Peck', 1.40);
    } else if (curPerch.kind === 'garden-soil') {
      // Finished eating worm & resting in PerchedIdle -> launch on a grand scenic Abbey tour!
      const nextIdx = pickExclusiveSongbirdPerchIdx(
        b,
        birdIndex,
        allBirds,
        birdIndex % 2 === 0 ? 'fountain' : 'bench'
      );
      launchToPerch(nextIdx, true);
    } else {
      // Every 2nd stop, swoop down to an unoccupied damp garden-soil border to hunt an earthworm!
      const wantsWormHunt = (b.stopsCompleted + birdIndex) % 2 === 1;
      const nextIdx = pickExclusiveSongbirdPerchIdx(
        b,
        birdIndex,
        allBirds,
        wantsWormHunt ? 'garden-soil' : undefined
      );
      launchToPerch(nextIdx);
    }
  }
}

// ── 4. Shared Rabbit-Safe English Meadow Flora (`RabbitGardenFlora.glb`) ─────────────────────
export type RabbitMeadowFloraKind =
  | 'clover'
  | 'dandelion'
  | 'chamomile'
  | 'calendula'
  | 'nasturtium';

export type RabbitMeadowZoneId =
  | 'nw-tower-meadow'
  | 'ne-tower-meadow'
  | 'sw-gate-meadow'
  | 'se-gate-meadow'
  | 'accent';

export interface CourtyardRabbitMeadowClusterSpec {
  readonly id: string;
  readonly kind: RabbitMeadowFloraKind;
  readonly zone: RabbitMeadowZoneId;
  readonly x: number;
  readonly z: number;
  /** Botanical foliage spread radius matching `RabbitGardenFlora.glb` (`0.32..0.42 m`). */
  readonly radiusM: number;
  readonly yawRad: number;
  readonly scale: number;
  /** Included on Mobile/Tablet tiers (`true` keeps ~20 balanced clusters; desktop renders all 34!). */
  readonly mobileKeep: boolean;
}

/**
 * Curated placements of all 5 rabbit-safe sculpted English meadow clusters from `RabbitGardenFlora.glb`:
 *   • `CloverPatchCluster`      (`r = 0.36m, h = 0.161m`) -> rabbit `GrazeGrass` cover!
 *   • `DandelionCluster`        (`r = 0.32m, h = 0.251m`) -> rabbit `NibbleFlower`!
 *   • `ChamomileDaisyCluster`   (`r = 0.38m, h = 0.249m`) -> rabbit `NibbleFlower`!
 *   • `CalendulaMarigoldCluster`(`r = 0.36m, h = 0.389m`) -> rabbit `NibbleFlower`!
 *   • `NasturtiumCluster`       (`r = 0.42m, h = 0.304m`) -> rabbit `NibbleFlower`!
 *
 * Every root anchors strictly at terrain `y = 0` (stems reach `-0.021 m` into soil) and sits 100%
 * inside open grass meadow lawns — strictly clear of stone flagstones, gravel, benches, and tree rings!
 */
export const COURTYARD_RABBIT_MEADOW_CLUSTERS: readonly CourtyardRabbitMeadowClusterSpec[] = [
  // Zone 1: NW Sunlit South-Tower Meadow (`x in [-11.8..-6.5], z in [5.9..8.6]`)
  { id: 'nw-clover-1', kind: 'clover', zone: 'nw-tower-meadow', x: -8.3, z: 7.4, radiusM: 0.36, yawRad: 0.4, scale: 1.05, mobileKeep: true },
  { id: 'nw-chamomile-1', kind: 'chamomile', zone: 'nw-tower-meadow', x: -7.1, z: 6.7, radiusM: 0.38, yawRad: 1.7, scale: 1.02, mobileKeep: true },
  { id: 'nw-dandelion-1', kind: 'dandelion', zone: 'nw-tower-meadow', x: -9.8, z: 8.1, radiusM: 0.32, yawRad: 2.9, scale: 1.04, mobileKeep: true },
  { id: 'nw-calendula-1', kind: 'calendula', zone: 'nw-tower-meadow', x: -11.2, z: 6.8, radiusM: 0.36, yawRad: 4.1, scale: 0.96, mobileKeep: true },
  { id: 'nw-nasturtium-1', kind: 'nasturtium', zone: 'nw-tower-meadow', x: -9.1, z: 6.3, radiusM: 0.42, yawRad: 5.2, scale: 1.0, mobileKeep: true },
  { id: 'nw-clover-2', kind: 'clover', zone: 'nw-tower-meadow', x: -11.4, z: 8.2, radiusM: 0.36, yawRad: 2.1, scale: 0.98, mobileKeep: false },

  // Zone 2: NE Sunlit South-Tower Meadow (`x in [6.5..11.8], z in [5.9..8.6]`)
  { id: 'ne-clover-1', kind: 'clover', zone: 'ne-tower-meadow', x: 8.4, z: 7.5, radiusM: 0.36, yawRad: 1.1, scale: 1.06, mobileKeep: true },
  { id: 'ne-dandelion-1', kind: 'dandelion', zone: 'ne-tower-meadow', x: 7.1, z: 6.8, radiusM: 0.32, yawRad: 3.4, scale: 1.02, mobileKeep: true },
  { id: 'ne-chamomile-1', kind: 'chamomile', zone: 'ne-tower-meadow', x: 9.7, z: 8.1, radiusM: 0.38, yawRad: 0.6, scale: 1.04, mobileKeep: true },
  { id: 'ne-nasturtium-1', kind: 'nasturtium', zone: 'ne-tower-meadow', x: 11.1, z: 6.7, radiusM: 0.42, yawRad: 2.6, scale: 0.98, mobileKeep: true },
  { id: 'ne-calendula-1', kind: 'calendula', zone: 'ne-tower-meadow', x: 9.2, z: 6.3, radiusM: 0.36, yawRad: 4.8, scale: 0.96, mobileKeep: true },
  { id: 'ne-clover-2', kind: 'clover', zone: 'ne-tower-meadow', x: 11.4, z: 8.2, radiusM: 0.36, yawRad: 3.9, scale: 0.96, mobileKeep: false },

  // Zone 3: SW Sunlit Gate Corner Meadow (`x in [-14.2..-5.2], z in [36.8..38.0]`)
  { id: 'sw-clover-1', kind: 'clover', zone: 'sw-gate-meadow', x: -7.2, z: 37.4, radiusM: 0.36, yawRad: 0.9, scale: 1.06, mobileKeep: true },
  { id: 'sw-chamomile-1', kind: 'chamomile', zone: 'sw-gate-meadow', x: -9.4, z: 37.2, radiusM: 0.38, yawRad: 2.4, scale: 1.02, mobileKeep: true },
  { id: 'sw-calendula-1', kind: 'calendula', zone: 'sw-gate-meadow', x: -11.6, z: 37.5, radiusM: 0.36, yawRad: 4.2, scale: 0.98, mobileKeep: true },
  { id: 'sw-nasturtium-1', kind: 'nasturtium', zone: 'sw-gate-meadow', x: -13.4, z: 37.3, radiusM: 0.42, yawRad: 5.5, scale: 1.0, mobileKeep: true },
  { id: 'sw-dandelion-1', kind: 'dandelion', zone: 'sw-gate-meadow', x: -5.6, z: 37.2, radiusM: 0.32, yawRad: 1.8, scale: 1.04, mobileKeep: true },
  { id: 'sw-clover-2', kind: 'clover', zone: 'sw-gate-meadow', x: -10.5, z: 37.6, radiusM: 0.36, yawRad: 3.1, scale: 1.0, mobileKeep: false },

  // Zone 4: SE Sunlit Gate Corner Meadow (`x in [5.2..14.2], z in [36.8..38.0]`)
  { id: 'se-clover-1', kind: 'clover', zone: 'se-gate-meadow', x: 7.2, z: 37.4, radiusM: 0.36, yawRad: 2.2, scale: 1.06, mobileKeep: true },
  { id: 'se-dandelion-1', kind: 'dandelion', zone: 'se-gate-meadow', x: 9.4, z: 37.2, radiusM: 0.32, yawRad: 0.5, scale: 1.04, mobileKeep: true },
  { id: 'se-nasturtium-1', kind: 'nasturtium', zone: 'se-gate-meadow', x: 11.6, z: 37.5, radiusM: 0.42, yawRad: 3.7, scale: 1.0, mobileKeep: true },
  { id: 'se-calendula-1', kind: 'calendula', zone: 'se-gate-meadow', x: 13.4, z: 37.3, radiusM: 0.36, yawRad: 1.4, scale: 0.98, mobileKeep: true },
  { id: 'se-chamomile-1', kind: 'chamomile', zone: 'se-gate-meadow', x: 5.6, z: 37.2, radiusM: 0.38, yawRad: 4.9, scale: 1.02, mobileKeep: true },
  { id: 'se-clover-2', kind: 'clover', zone: 'se-gate-meadow', x: 10.5, z: 37.6, radiusM: 0.36, yawRad: 5.8, scale: 1.0, mobileKeep: false },

  // Perimeter Wall & Cathedral Flank Meadow Accents (rich botanical drifts visible around the entire 360° abbey!)
  { id: 'acc-w-wall-1', kind: 'chamomile', zone: 'accent', x: -19.2, z: 12.8, radiusM: 0.38, yawRad: 1.3, scale: 1.0, mobileKeep: false },
  { id: 'acc-w-wall-2', kind: 'calendula', zone: 'accent', x: -19.1, z: 25.8, radiusM: 0.36, yawRad: 3.6, scale: 0.98, mobileKeep: false },
  { id: 'acc-w-wall-3', kind: 'clover', zone: 'accent', x: -19.2, z: 29.8, radiusM: 0.36, yawRad: 0.8, scale: 1.05, mobileKeep: false },
  { id: 'acc-e-wall-1', kind: 'nasturtium', zone: 'accent', x: 19.2, z: 12.8, radiusM: 0.42, yawRad: 2.5, scale: 1.0, mobileKeep: false },
  { id: 'acc-e-wall-2', kind: 'dandelion', zone: 'accent', x: 19.1, z: 25.8, radiusM: 0.32, yawRad: 4.4, scale: 1.04, mobileKeep: false },
  { id: 'acc-e-wall-3', kind: 'clover', zone: 'accent', x: 19.2, z: 29.8, radiusM: 0.36, yawRad: 5.1, scale: 1.05, mobileKeep: false },
  { id: 'acc-w-flank-1', kind: 'chamomile', zone: 'accent', x: -13.4, z: -14.5, radiusM: 0.38, yawRad: 2.0, scale: 0.98, mobileKeep: false },
  { id: 'acc-e-flank-1', kind: 'dandelion', zone: 'accent', x: 13.4, z: -14.5, radiusM: 0.32, yawRad: 3.9, scale: 1.02, mobileKeep: false },
  { id: 'acc-n-apse-1', kind: 'calendula', zone: 'accent', x: -6.2, z: -44.5, radiusM: 0.36, yawRad: 1.2, scale: 1.0, mobileKeep: false },
  { id: 'acc-n-apse-2', kind: 'nasturtium', zone: 'accent', x: 6.2, z: -44.5, radiusM: 0.42, yawRad: 4.7, scale: 1.0, mobileKeep: false },
] as const;

// ── 5. Active European Wild Rabbit AI (`Rabbit.glb`) ─────────────────────────────────────────
export type RabbitClipName =
  | 'Idle'
  | 'Hop'
  | 'BoundRun'
  | 'GrazeGrass'
  | 'NibbleFlower'
  | 'StandAlert'
  | 'GroomFace'
  | 'LoafRest';

export interface RabbitMeadowBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface RabbitAgentState {
  id: string;
  zone: Exclude<RabbitMeadowZoneId, 'accent'>;
  bounds: RabbitMeadowBounds;
  x: number;
  y: number;
  z: number;
  yawRad: number;
  scale: number;
  clip: RabbitClipName;
  clipTimeSec: number;
  state:
    | 'idle'
    | 'hop'
    | 'bound-run'
    | 'graze-grass'
    | 'nibble-flower'
    | 'stand-alert'
    | 'groom-face'
    | 'loaf-rest';
  stateTimerSec: number;
  stateDurationSec: number;
  targetX: number;
  targetZ: number;
  /** World `(x, z)` of the flower/clover cluster center to face cleanly while feeding. */
  feedLookX: number;
  feedLookZ: number;
  targetClusterId: string;
  targetFeedClip: 'GrazeGrass' | 'NibbleFlower';
  clusterCursor: number;
  cycleCount: number;
}

/** Exact stride-matched rabbit speeds from Abbey-Wildlife.pdf (`0.6325m / 0.55s` and `0.931m / 0.38s`). */
export const RABBIT_HOP_SPEED_MPS = 1.15;
export const RABBIT_BOUND_RUN_SPEED_MPS = 2.45;
export const RABBIT_STAND_ALERT_DURATION_SEC = 2.60;
export const RABBIT_GROOM_FACE_DURATION_SEC = 2.80;

const RABBIT_ZONE_SPECS: readonly {
  readonly id: string;
  readonly zone: Exclude<RabbitMeadowZoneId, 'accent'>;
  readonly bounds: RabbitMeadowBounds;
  readonly scale: number;
}[] = [
  {
    id: 'rabbit-nw-meadow',
    zone: 'nw-tower-meadow',
    bounds: { minX: -12.05, maxX: -6.35, minZ: 5.75, maxZ: 8.78 },
    scale: 1.06,
  },
  {
    id: 'rabbit-ne-meadow',
    zone: 'ne-tower-meadow',
    bounds: { minX: 6.35, maxX: 12.05, minZ: 5.75, maxZ: 8.78 },
    scale: 1.04,
  },
  {
    id: 'rabbit-sw-meadow',
    zone: 'sw-gate-meadow',
    bounds: { minX: -14.35, maxX: -4.45, minZ: 36.72, maxZ: 38.28 },
    scale: 1.08,
  },
  {
    id: 'rabbit-se-meadow',
    zone: 'se-gate-meadow',
    bounds: { minX: 4.45, maxX: 14.35, minZ: 36.72, maxZ: 38.28 },
    scale: 1.02,
  },
];

function computeRabbitFeedStandPoint(
  cluster: CourtyardRabbitMeadowClusterSpec,
  bounds: RabbitMeadowBounds,
  fromX: number,
  fromZ: number
): { x: number; z: number } {
  const standDist = cluster.kind === 'clover' ? cluster.radiusM + 0.14 : cluster.radiusM + 0.18;
  const dx = fromX - cluster.x;
  const dz = fromZ - cluster.z;
  const len = Math.hypot(dx, dz);
  const ux = len > 1e-3 ? dx / len : 0;
  const uz = len > 1e-3 ? dz / len : 1;
  return {
    x: clampNum(cluster.x + ux * standDist, bounds.minX, bounds.maxX),
    z: clampNum(cluster.z + uz * standDist, bounds.minZ, bounds.maxZ),
  };
}

export function createCourtyardRabbits(count: number): RabbitAgentState[] {
  const out: RabbitAgentState[] = [];
  for (let i = 0; i < Math.min(count, RABBIT_ZONE_SPECS.length); i++) {
    const spec = RABBIT_ZONE_SPECS[i];
    const zoneClusters = COURTYARD_RABBIT_MEADOW_CLUSTERS.filter(
      (c) => c.zone === spec.zone && c.mobileKeep
    );
    const startCluster = zoneClusters[0];
    const startStand = computeRabbitFeedStandPoint(
      startCluster,
      spec.bounds,
      (spec.bounds.minX + spec.bounds.maxX) * 0.5,
      (spec.bounds.minZ + spec.bounds.maxZ) * 0.5
    );
    const nextCluster = zoneClusters[1 % zoneClusters.length];
    const nextStand = computeRabbitFeedStandPoint(
      nextCluster,
      spec.bounds,
      startStand.x,
      startStand.z
    );
    const startFeeding = i % 2 === 0;
    const startFeedClip: 'GrazeGrass' | 'NibbleFlower' =
      startCluster.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower';
    out.push({
      id: spec.id,
      zone: spec.zone,
      bounds: spec.bounds,
      x: startStand.x,
      y: 0,
      z: startStand.z,
      yawRad: yawFacing(startStand.x, startStand.z, startCluster.x, startCluster.z),
      scale: spec.scale,
      clip: startFeeding ? startFeedClip : 'Hop',
      clipTimeSec: i * 0.7,
      state: startFeeding
        ? startFeedClip === 'GrazeGrass'
          ? 'graze-grass'
          : 'nibble-flower'
        : 'hop',
      stateTimerSec: 0,
      stateDurationSec: startFeeding ? (startFeedClip === 'GrazeGrass' ? 6.0 : 6.4) : 6.0,
      targetX: nextStand.x,
      targetZ: nextStand.z,
      feedLookX: startFeeding ? startCluster.x : nextCluster.x,
      feedLookZ: startFeeding ? startCluster.z : nextCluster.z,
      targetClusterId: startFeeding ? startCluster.id : nextCluster.id,
      targetFeedClip: nextCluster.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower',
      clusterCursor: startFeeding ? 0 : 1,
      cycleCount: i,
    });
  }
  return out;
}

export function stepRabbitState(
  rb: RabbitAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext,
  allRabbits?: readonly RabbitAgentState[]
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  rb.stateTimerSec += dt;
  rb.clipTimeSec += dt;
  rb.y = 0;

  const setMode = (
    state: RabbitAgentState['state'],
    clip: RabbitClipName,
    durationSec: number
  ) => {
    rb.state = state;
    rb.clip = clip;
    rb.clipTimeSec = 0;
    rb.stateTimerSec = 0;
    rb.stateDurationSec = durationSec;
  };

  const zoneClusters = COURTYARD_RABBIT_MEADOW_CLUSTERS.filter(
    (c) => c.zone === rb.zone && c.mobileKeep
  );
  if (zoneClusters.length === 0) return;

  const distToOd = Math.hypot(odysseus.x - rb.x, odysseus.z - rb.z);
  const startleRadius = odysseus.seatedBenchId ? 1.2 : odysseus.speedMps > 0.55 ? 3.2 : 1.9;
  const startled = distToOd < startleRadius;

  // Startled -> BoundRun at exact 2.45 m/s to the farthest meadow flower/clover cover inside its safe lawn!
  if (startled && rb.state !== 'bound-run') {
    let bestCluster = zoneClusters[0];
    let bestOdDist = -1;
    for (let i = 0; i < zoneClusters.length; i++) {
      const c = zoneClusters[i];
      const dOd = Math.hypot(c.x - odysseus.x, c.z - odysseus.z);
      if (dOd > bestOdDist) {
        bestOdDist = dOd;
        bestCluster = c;
      }
    }
    const stand = computeRabbitFeedStandPoint(bestCluster, rb.bounds, rb.x, rb.z);
    if (Math.hypot(stand.x - rb.x, stand.z - rb.z) > 0.45) {
      rb.targetX = stand.x;
      rb.targetZ = stand.z;
      rb.feedLookX = bestCluster.x;
      rb.feedLookZ = bestCluster.z;
      rb.targetClusterId = bestCluster.id;
      rb.targetFeedClip = bestCluster.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower';
      setMode('bound-run', 'BoundRun', 4.5);
      return;
    } else if (rb.state !== 'stand-alert') {
      // Already at the far edge of its meadow -> sit upright scanning in one-shot StandAlert (2.60s)!
      setMode('stand-alert', 'StandAlert', RABBIT_STAND_ALERT_DURATION_SEC);
      return;
    }
  }

  // Strictly stationary one-shot & resting/feeding states (per Abbey-Wildlife.pdf!)
  if (rb.state === 'stand-alert' || rb.state === 'groom-face') {
    if (rb.state === 'stand-alert') {
      rb.yawRad = dampAngle(rb.yawRad, yawFacing(rb.x, rb.z, odysseus.x, odysseus.z), 4.2, dt);
    }
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      // Play StandAlert / GroomFace ONCE, then explicitly return to Idle!
      setMode('idle', 'Idle', 2.6 + (rb.cycleCount % 3) * 0.6);
    }
    return;
  }

  if (rb.state === 'graze-grass' || rb.state === 'nibble-flower') {
    rb.yawRad = dampAngle(rb.yawRad, yawFacing(rb.x, rb.z, rb.feedLookX, rb.feedLookZ), 4.5, dt);
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      rb.cycleCount += 1;
      const mod = rb.cycleCount % 4;
      if (mod === 0) {
        setMode('stand-alert', 'StandAlert', RABBIT_STAND_ALERT_DURATION_SEC);
      } else if (mod === 1) {
        setMode('groom-face', 'GroomFace', RABBIT_GROOM_FACE_DURATION_SEC);
      } else if (mod === 2) {
        setMode('loaf-rest', 'LoafRest', 4.0);
      } else {
        setMode('idle', 'Idle', 2.4);
      }
    }
    return;
  }

  if (rb.state === 'loaf-rest') {
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      setMode('idle', 'Idle', 2.2);
    }
    return;
  }

  if (rb.state === 'idle') {
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      rb.clusterCursor = (rb.clusterCursor + 1) % zoneClusters.length;
      const next = zoneClusters[rb.clusterCursor];
      const stand = computeRabbitFeedStandPoint(next, rb.bounds, rb.x, rb.z);
      rb.targetX = stand.x;
      rb.targetZ = stand.z;
      rb.feedLookX = next.x;
      rb.feedLookZ = next.z;
      rb.targetClusterId = next.id;
      rb.targetFeedClip = next.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower';
      setMode('hop', 'Hop', 7.0);
    }
    return;
  }

  // Active locomotion: 'hop' (1.15 m/s) or 'bound-run' (2.45 m/s) strictly inside open grass meadow bounds!
  const speed = rb.state === 'bound-run' ? RABBIT_BOUND_RUN_SPEED_MPS : RABBIT_HOP_SPEED_MPS;
  const dx = rb.targetX - rb.x;
  const dz = rb.targetZ - rb.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.16 || rb.stateTimerSec >= rb.stateDurationSec) {
    if (rb.state === 'bound-run') {
      // Arrived at safe flower cover after bounding away -> pop up into one-shot StandAlert!
      setMode('stand-alert', 'StandAlert', RABBIT_STAND_ALERT_DURATION_SEC);
    } else if (rb.targetFeedClip === 'GrazeGrass') {
      setMode('graze-grass', 'GrazeGrass', 6.0);
    } else {
      setMode('nibble-flower', 'NibbleFlower', 6.4);
    }
    return;
  }

  const step = Math.min(dist, speed * dt);
  let nx = rb.x + (dx / dist) * step;
  let nz = rb.z + (dz / dist) * step;

  // Keep clean separation from Odysseus & sibling rabbits while staying strictly inside open meadow lawn!
  const odx = nx - odysseus.x;
  const odz = nz - odysseus.z;
  const odD = Math.hypot(odx, odz);
  if (odD < 0.72 && odD > 1e-4) {
    nx = odysseus.x + (odx / odD) * 0.72;
    nz = odysseus.z + (odz / odD) * 0.72;
  }
  if (allRabbits) {
    for (let i = 0; i < allRabbits.length; i++) {
      const other = allRabbits[i];
      if (other.id === rb.id) continue;
      const sx = nx - other.x;
      const sz = nz - other.z;
      const sd = Math.hypot(sx, sz);
      if (sd < 0.72 && sd > 1e-4) {
        nx = other.x + (sx / sd) * 0.72;
        nz = other.z + (sz / sd) * 0.72;
      }
    }
  }

  nx = clampNum(nx, rb.bounds.minX, rb.bounds.maxX);
  nz = clampNum(nz, rb.bounds.minZ, rb.bounds.maxZ);

  const mvX = nx - rb.x;
  const mvZ = nz - rb.z;
  if (Math.hypot(mvX, mvZ) > 1e-4) {
    rb.yawRad = dampAngle(rb.yawRad, Math.atan2(-mvX, -mvZ), 10.5, dt);
  }
  rb.x = nx;
  rb.z = nz;
}

/**
 * Cleanly resets any in-flight transient foraging/pickup states on courtyard exit or reload so:
 *   • No robin ever lingers with a visible worm on return
 *   • No fallen oak acorn is ever stuck permanently claimed or duplicated
 *   • Every animal starts cleanly grounded at terrain height
 */
export function resetWildlifeTransientForaging(
  squirrels: readonly SquirrelAgentState[],
  acorns: readonly CourtyardAcornState[],
  songbirds: readonly SongbirdAgentState[],
  rabbits?: readonly RabbitAgentState[]
): void {
  for (let i = 0; i < acorns.length; i++) {
    acorns[i].claimedById = null;
    acorns[i].available = true;
    acorns[i].respawnTimerSec = 0;
  }
  for (let i = 0; i < squirrels.length; i++) {
    const sq = squirrels[i];
    sq.targetAcornId = null;
    if (sq.state === 'pickup-acorn') {
      sq.carryingAcorn = false;
      sq.state = 'idle';
      sq.clip = 'Idle';
      sq.stateTimerSec = 0;
      sq.stateDurationSec = 1.6;
      sq.y = 0;
    }
  }
  for (let i = 0; i < songbirds.length; i++) {
    const b = songbirds[i];
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;
    if (b.state === 'tug-worm' || b.state === 'eat-worm' || b.state === 'forage-listen') {
      const perch = SONGBIRD_PERCHES[b.perchIdx];
      b.x = perch.x;
      b.y = perch.y;
      b.z = perch.z;
      b.pitchRad = 0;
      b.bankRad = 0;
      b.state = 'perched-idle';
      b.clip = 'PerchedIdle';
      b.stateTimerSec = 0;
      b.stateDurationSec = 2.8;
    }
  }
  if (rabbits) {
    for (let i = 0; i < rabbits.length; i++) {
      const rb = rabbits[i];
      rb.y = 0;
      if (rb.state === 'stand-alert' || rb.state === 'groom-face') {
        rb.state = 'idle';
        rb.clip = 'Idle';
        rb.stateTimerSec = 0;
        rb.stateDurationSec = 2.0;
      }
    }
  }
}

