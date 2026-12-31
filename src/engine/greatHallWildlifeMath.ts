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
export type SquirrelClipName = 'Idle' | 'HopRun' | 'ForageNibble' | 'AlertLook' | 'Climb';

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
  /** Pitch in radians (`0` on ground/flat branch, `+0.46π` climbing up trunk, branch slope on boughs, `-0.46π` descending trunk). */
  pitchRad: number;
  /** Visual scale multiplier (`~1.50..1.66`) so Eurasian Red Squirrels read crisply on mobile & desktop. */
  scale: number;
  clip: SquirrelClipName;
  clipTimeSec: number;
  state:
    | 'idle'
    | 'hop-run'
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
}

export const SQUIRREL_RUN_SPEED_MPS = 1.78;
export const SQUIRREL_FLEE_SPEED_MPS = 2.45;
export const SQUIRREL_CLIMB_SPEED_MPS = 1.65;
export const SQUIRREL_BRANCH_SPEED_MPS = 1.35;
/** Outer flared stone radius of circular limestone tree-pit kerbs (`greatHallCourtyardGeometry.ts` `pitOuterR + 0.05`). */
export const TREE_PIT_KERB_HEIGHT_M = 0.11;
export const TREE_PIT_MULCH_TOP_Y = 0.122;

/** World-space base Y offset of courtyard `OakTree.glb` instances (`greatHallCourtyardTreesRuntime.ts`). */
export const OAK_TREE_WORLD_BASE_Y = 0.06;
/** Local Y height where `OakTree.glb`'s gnarled trunk enters the primary crown bough fork. */
export const OAK_TRUNK_FORK_LOCAL_Y = 2.85;

export interface OakBranchSlotSpec {
  readonly slotIdx: 0 | 1 | 2 | 3;
  /** Local azimuth `atan2(z, x)` on `OakTree.glb` along which the squirrel climbs vertically up the trunk. */
  readonly trunkAngleLocalRad: number;
  /** Raycast-verified `[localY, barkRadiusM]` samples along `trunkAngleLocalRad` so paws hug the real bark contour! */
  readonly trunkProfile: readonly (readonly [number, number])[];
  /** Raycast-verified `[localX, localY, localZ]` top-of-bark spline points (`fork -> mid -> sunlit perch shelf`). */
  readonly branchWaypoints: readonly (readonly [number, number, number])[];
}

/**
 * Exact raycast-verified primary oak bough slots on `OakTree.glb` (`scale = 1.0`, `y = +0.06m`,
 * `rotY = (tree.seed * 1.37) % (2*PI)`). Every waypoint sits within `<= 1.3cm` of real `OakBark`
 * upper-surface triangles, and opposite slot pairs (`0 <-> 2`, `1 <-> 3`) sit `~170°` apart on
 * the trunk and `2.39..2.70m` apart in the canopy so two squirrels on the same oak NEVER overlap!
 */
export const OAK_TREE_BRANCH_SLOTS: readonly OakBranchSlotSpec[] = [
  {
    slotIdx: 0,
    trunkAngleLocalRad: (36 * Math.PI) / 180,
    trunkProfile: [
      [0.15, 0.65],
      [0.6, 0.51],
      [1.2, 0.42],
      [1.8, 0.32],
      [2.4, 0.35],
      [2.85, 0.55],
    ],
    branchWaypoints: [
      [0.466, 3.316, 0.291],
      [0.806, 3.799, 0.503],
      [1.092, 3.873, 0.794],
    ],
  },
  {
    slotIdx: 1,
    trunkAngleLocalRad: (150 * Math.PI) / 180,
    trunkProfile: [
      [0.15, 0.48],
      [0.6, 0.34],
      [1.2, 0.32],
      [1.8, 0.36],
      [2.4, 0.4],
      [2.85, 0.55],
    ],
    branchWaypoints: [
      [-0.476, 3.356, 0.275],
      [-0.823, 3.711, 0.475],
      [-1.12, 3.925, 0.573],
    ],
  },
  {
    slotIdx: 2,
    trunkAngleLocalRad: (208 * Math.PI) / 180,
    trunkProfile: [
      [0.15, 0.52],
      [0.6, 0.41],
      [1.2, 0.4],
      [1.8, 0.42],
      [2.4, 0.52],
      [2.85, 0.55],
    ],
    branchWaypoints: [
      [-0.466, 3.269, -0.291],
      [-0.839, 3.566, -0.446],
      [-1.145, 3.715, -0.715],
    ],
  },
  {
    slotIdx: 3,
    trunkAngleLocalRad: (320 * Math.PI) / 180,
    trunkProfile: [
      [0.15, 0.57],
      [0.6, 0.52],
      [1.2, 0.5],
      [1.8, 0.42],
      [2.4, 0.5],
      [2.85, 0.55],
    ],
    branchWaypoints: [
      [0.451, 3.402, -0.315],
      [0.778, 3.829, -0.545],
      [0.813, 4.121, -0.813],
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

/** Computes exact world-space bark point on a squirrel's assigned fixed vertical trunk track at `worldY`. */
export function sampleOakTrunkBarkWorld(
  treeX: number,
  treeZ: number,
  treeSeed: number,
  slotIdx: number,
  worldY: number
): { x: number; y: number; z: number; worldAngleRad: number } {
  const slot = OAK_TREE_BRANCH_SLOTS[((slotIdx % 4) + 4) % 4];
  const localY = clampNum(worldY - OAK_TREE_WORLD_BASE_Y, 0.06, OAK_TRUNK_FORK_LOCAL_Y);
  const r = sampleSlotTrunkRadiusLocal(slot, localY);
  const lx = Math.cos(slot.trunkAngleLocalRad) * r;
  const lz = Math.sin(slot.trunkAngleLocalRad) * r;
  const wp = oakLocalToWorld(treeX, treeZ, treeSeed, lx, localY, lz);
  return {
    ...wp,
    worldAngleRad: Math.atan2(wp.z - treeZ, wp.x - treeX),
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
    });
  }
  return out;
}

export function stepSquirrelState(
  sq: SquirrelAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext,
  allSquirrels?: readonly SquirrelAgentState[]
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

  const trunkTopWorldY = OAK_TREE_WORLD_BASE_Y + OAK_TRUNK_FORK_LOCAL_Y;

  // 1. Strictly vertical climb up the assigned bough's fixed bark line (ZERO unnatural horizontal trunk rotation!)
  if (sq.state === 'climb-up') {
    sq.y = Math.min(trunkTopWorldY, sq.y + SQUIRREL_CLIMB_SPEED_MPS * dt);
    const barkPt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.y
    );
    sq.x = barkPt.x;
    sq.z = barkPt.z;
    sq.climbSideAngleRad = barkPt.worldAngleRad;
    // Locked strictly inward toward trunk center with nose pitched straight up (`+0.46π`)
    sq.yawRad = yawFacing(sq.x, sq.z, sq.treeX, sq.treeZ);
    sq.pitchRad = Math.PI * 0.46;
    if (sq.y >= trunkTopWorldY - 0.02) {
      sq.y = trunkTopWorldY;
      sq.branchProgress01 = 0;
      setMode('climb-branch-out', 'Climb', 4.0);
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

    const targetYaw = Math.atan2(-next.tangentX, -next.tangentZ);
    const horizLen = Math.max(1e-4, Math.hypot(next.tangentX, next.tangentZ));
    const slopePitch = clampNum(Math.atan2(next.tangentY, horizLen), -0.35, 0.85);
    // Smoothly settle from sloping branch angle down to level (`0`) as paws reach the sunlit perch shelf
    const levelOutT = clampNum((sq.branchProgress01 - 0.72) / 0.28, 0, 1);
    const targetPitch = slopePitch * (1 - levelOutT);
    sq.yawRad = dampAngle(sq.yawRad, targetYaw, 11.0, dt);
    sq.pitchRad = sq.pitchRad + (targetPitch - sq.pitchRad) * (1 - Math.exp(-11.0 * dt));

    if (sq.branchProgress01 >= 1 - 1e-4) {
      sq.branchProgress01 = 1;
      sq.pitchRad = 0;
      setMode('perched-branch', 'AlertLook', 5.2);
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
    // Keep body & paws naturally aligned along the sculpted oak limb (gentle ±40° look toward Odysseus!)
    const branchAxisYaw = Math.atan2(-perch.tangentX, -perch.tangentZ);
    const desiredLookYaw =
      distToOd < 10.5
        ? branchAxisYaw + clampNum(wrapAngleRad(yawFacing(sq.x, sq.z, odysseus.x, odysseus.z) - branchAxisYaw), -0.7, 0.7)
        : branchAxisYaw;
    sq.yawRad = dampAngle(sq.yawRad, desiredLookYaw, 3.2, dt);
    // Switch cleanly from one-shot AlertLook into relaxed Idle tail-flick while waiting on the branch
    if (sq.clip === 'AlertLook' && sq.clipTimeSec >= 2.2) {
      sq.clip = 'Idle';
      sq.clipTimeSec = 0;
    }
    if (sq.stateTimerSec >= sq.stateDurationSec && distToOd > 4.0) {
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

    // Facing inward (`-tangent`) back toward the trunk fork with natural slight downward pitch along the limb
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
        trunkTopWorldY
      );
      sq.x = barkTop.x;
      sq.z = barkTop.z;
      sq.climbSideAngleRad = barkTop.worldAngleRad;
      sq.yawRad = yawFacing(sq.treeX, sq.treeZ, sq.x, sq.z);
      sq.pitchRad = -Math.PI * 0.46;
      setMode('climb-down', 'Climb', 5.0);
    }
    return;
  }

  // 5. Strictly vertical head-down descent along the fixed trunk track (belly/paws flush on bark, ZERO horizontal spin!)
  if (sq.state === 'climb-down') {
    sq.y = Math.max(TREE_PIT_MULCH_TOP_Y, sq.y - SQUIRREL_CLIMB_SPEED_MPS * dt);
    const barkPt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.y
    );
    sq.x = barkPt.x;
    sq.z = barkPt.z;
    sq.climbSideAngleRad = barkPt.worldAngleRad;
    // Outward yaw + negative pitch puts nose straight down and belly/paws flush against the vertical bark
    sq.yawRad = yawFacing(sq.treeX, sq.treeZ, sq.x, sq.z);
    sq.pitchRad = -Math.PI * 0.46;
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
    sq.branchSlotIdx = slot;
    const basePt = sampleOakTrunkBarkWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      slot,
      TREE_PIT_MULCH_TOP_Y
    );
    const perchPt = sampleOakBranchWorld(sq.treeX, sq.treeZ, sq.homeTreeSeed, slot, 1.0);
    sq.climbSideAngleRad = basePt.worldAngleRad;
    sq.climbTargetY = perchPt.y;
    const approachR = Math.hypot(basePt.x - sq.treeX, basePt.z - sq.treeZ) + 0.03;
    sq.targetX = sq.treeX + Math.cos(basePt.worldAngleRad) * approachR;
    sq.targetZ = sq.treeZ + Math.sin(basePt.worldAngleRad) * approachR;
    setMode('hop-run', 'HopRun', 8.5);
    return true;
  };

  // Spooked on the ground -> reserve an exclusive unoccupied oak branch & dash straight to its trunk base!
  if (spooked && (!headingToTreeNow || sq.state !== 'hop-run') && distToHomeNow >= homeTreeClearR - 0.05) {
    if (beginDashToExclusiveBranch()) {
      return;
    }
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
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      setMode('hop-run', 'HopRun', 7.5);
    }
    return;
  }

  if (sq.state === 'forage-nibble' || sq.state === 'idle') {
    sq.y = 0;
    if (sq.stateTimerSec >= sq.stateDurationSec) {
      if (sq.state === 'forage-nibble') {
        setMode('alert-look', 'AlertLook', 1.6);
      } else {
        setMode('forage-nibble', 'ForageNibble', 3.4);
      }
    }
    return;
  }

  // 'hop-run' bounding gallop across courtyard turf & gravel while cleanly skirting around all garden beds & tree rings!
  const dx = sq.targetX - sq.x;
  const dz = sq.targetZ - sq.z;
  const dist = Math.hypot(dx, dz);
  const headingToTree = headingToTreeNow;
  const crossingHomeTreeKerb = headingToTree || distToHomeNow < homeTreeClearR - 0.02;

  if (dist < 0.24 || sq.stateTimerSec >= sq.stateDurationSec) {
    if (headingToTree && distToHomeNow < 1.25) {
      // Double-check our reserved branch slot is still exclusive right before starting the vertical climb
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
      setMode('climb-up', 'Climb', 5.0);
    } else if (distToHomeNow < homeTreeClearR) {
      // Never settle on top of or inside the stone tree-pit kerb: continue leaping out to safe forage spot!
      sq.spotIdx = 0;
      sq.targetX = sq.forageSpots[0].x;
      sq.targetZ = sq.forageSpots[0].z;
      setMode('hop-run', 'HopRun', 6.5);
    } else {
      sq.y = 0;
      setMode('forage-nibble', 'ForageNibble', 3.4);
    }
    return;
  }

  const runSpeed = headingToTree ? SQUIRREL_FLEE_SPEED_MPS : SQUIRREL_RUN_SPEED_MPS;
  const step = Math.min(dist, runSpeed * dt);
  let moveDirX = dx / dist;
  let moveDirZ = dz / dist;

  // When running to a branch slot on the FAR side of the home oak trunk (e.g. second squirrel claiming
  // the opposite bough!), skirt cleanly around the trunk base on the mulch bed instead of cutting through wood!
  if (headingToTree && distToHomeNow < homeTreeClearR + 0.35) {
    const curAng = Math.atan2(sq.z - sq.treeZ, sq.x - sq.treeX);
    const angToSlot = wrapAngleRad(sq.climbSideAngleRad - curAng);
    if (Math.abs(angToSlot) > 1.05) {
      const orbitSign = angToSlot >= 0 ? 1 : -1;
      const tangX = -Math.sin(curAng) * orbitSign;
      const tangZ = Math.cos(curAng) * orbitSign;
      const desiredOrbitR = 0.86;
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
      TREE_PIT_MULCH_TOP_Y
    );
    const minTrunkR = Math.max(0.56, Math.hypot(basePtNow.x - sq.treeX, basePtNow.z - sq.treeZ) - 0.02);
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
      TREE_PIT_MULCH_TOP_Y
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
export type SongbirdClipName = 'PerchedIdle' | 'Hop' | 'Peck' | 'TakeOff' | 'Fly' | 'Land';

export interface SongbirdPerchPoint {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yawRad: number;
  readonly kind: 'fountain' | 'bench' | 'wall' | 'tree' | 'kerb';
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
  // Abbey boundary wall coping perches (`y = 3.74m`)
  list.push(
    { id: 'wall-west-1', x: -(COURTYARD_WALL_HALF_X + 0.1), y: 3.74, z: 14.5, yawRad: -Math.PI * 0.5, kind: 'wall' },
    { id: 'wall-east-1', x: COURTYARD_WALL_HALF_X + 0.1, y: 3.74, z: 25.5, yawRad: Math.PI * 0.5, kind: 'wall' },
    { id: 'wall-north-1', x: 6.2, y: 3.74, z: COURTYARD_NORTH_WALL_Z - 0.1, yawRad: Math.PI, kind: 'wall' },
    { id: 'wall-south-gate-w', x: -3.66, y: 5.30, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall' },
    { id: 'wall-south-gate-e', x: 3.66, y: 5.30, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall' }
  );
  // Parterre limestone kerb foraging perches (`y = 0.24m`)
  list.push(
    { id: 'kerb-nw', x: -6.52, y: 0.24, z: 12.6, yawRad: -Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-ne', x: 6.52, y: 0.24, z: 13.4, yawRad: Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-sw', x: -6.52, y: 0.24, z: 27.2, yawRad: -Math.PI * 0.5, kind: 'kerb' },
    { id: 'kerb-se', x: 6.52, y: 0.24, z: 26.8, yawRad: Math.PI * 0.5, kind: 'kerb' }
  );
  return list;
})();

export interface SongbirdAgentState {
  id: string;
  x: number;
  y: number;
  z: number;
  yawRad: number;
  bankRad: number;
  pitchRad: number;
  clip: SongbirdClipName;
  clipTimeSec: number;
  state: 'perched-idle' | 'peck' | 'takeoff' | 'fly' | 'land';
  stateTimerSec: number;
  stateDurationSec: number;
  perchIdx: number;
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
}

export function createCourtyardSongbirds(count: number): SongbirdAgentState[] {
  const out: SongbirdAgentState[] = [];
  const startIndices = [0, 2, 4, 10, 14, 16];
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
      clip: 'PerchedIdle',
      clipTimeSec: i * 0.65,
      state: 'perched-idle',
      stateTimerSec: 0,
      stateDurationSec: 5.0 + (i % 4) * 1.8,
      perchIdx: pIdx,
      flightStartX: perch.x,
      flightStartY: perch.y,
      flightStartZ: perch.z,
      flightCtrlX: perch.x,
      flightCtrlY: perch.y + 2.8,
      flightCtrlZ: perch.z,
      flightEndX: perch.x,
      flightEndY: perch.y,
      flightEndZ: perch.z,
      flightDurationSec: 2.8,
      flightElapsedSec: 0,
    });
  }
  return out;
}

export function stepSongbirdState(
  b: SongbirdAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext,
  birdIndex: number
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

  const launchToPerch = (nextIdx: number) => {
    const dest = SONGBIRD_PERCHES[nextIdx];
    b.perchIdx = nextIdx;
    b.flightStartX = b.x;
    b.flightStartY = b.y;
    b.flightStartZ = b.z;
    b.flightEndX = dest.x;
    b.flightEndY = dest.y;
    b.flightEndZ = dest.z;
    const horizDist = Math.hypot(dest.x - b.x, dest.z - b.z);
    // Graceful high arc clearing comfortably above Odysseus's hat so birds never zoom right past the camera!
    const arcLift = clampNum(2.6 + horizDist * 0.18, 2.8, 6.4);
    b.flightCtrlX = (b.x + dest.x) * 0.5 + (birdIndex % 2 === 0 ? 1.8 : -1.8);
    b.flightCtrlY = Math.max(b.y, dest.y) + arcLift;
    b.flightCtrlZ = (b.z + dest.z) * 0.5;
    // Gentle, unhurried ~2.55 m/s garden songbird flutter (never darting past up close!)
    b.flightDurationSec = clampNum(horizDist / 2.55, 1.95, 5.8);
    b.flightElapsedSec = 0;
    b.yawRad = yawFacing(b.x, b.z, dest.x, dest.z);
    setMode('takeoff', 'TakeOff', 0.52);
  };

  if (b.state === 'takeoff') {
    b.y += 0.62 * dt;
    b.pitchRad = 0.24;
    if (b.stateTimerSec >= 0.52) {
      b.flightStartX = b.x;
      b.flightStartY = b.y;
      b.flightStartZ = b.z;
      setMode('fly', 'Fly', b.flightDurationSec);
    }
    return;
  }

  if (b.state === 'fly') {
    b.flightElapsedSec += dt;
    const rawT = clampNum(b.flightElapsedSec / Math.max(0.4, b.flightDurationSec), 0, 1);
    // Soft ease-in/ease-out deceleration so birds lift gently, cruise smoothly, and flare softly into Land
    const smoothT = rawT * rawT * (3 - 2 * rawT);
    const t = rawT * 0.28 + smoothT * 0.72;
    const u = 1 - t;
    const nx = u * u * b.flightStartX + 2 * u * t * b.flightCtrlX + t * t * b.flightEndX;
    const ny = u * u * b.flightStartY + 2 * u * t * b.flightCtrlY + t * t * b.flightEndY;
    const nz = u * u * b.flightStartZ + 2 * u * t * b.flightCtrlZ + t * t * b.flightEndZ;
    const vx = nx - b.x;
    const vy = ny - b.y;
    const vz = nz - b.z;
    const hSpeed = Math.hypot(vx, vz);
    if (hSpeed > 1e-4) {
      const targetYaw = Math.atan2(-vx, -vz);
      const yawDelta = wrapAngleRad(targetYaw - b.yawRad);
      b.yawRad = dampAngle(b.yawRad, targetYaw, 8.5, dt);
      b.bankRad = clampNum(-yawDelta * 1.15, -0.36, 0.36);
      b.pitchRad = clampNum(Math.atan2(vy, hSpeed), -0.36, 0.36);
    }
    b.x = nx;
    b.y = ny;
    b.z = nz;
    if (rawT >= 1) {
      b.bankRad = 0;
      b.pitchRad = 0;
      setMode('land', 'Land', 0.56);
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
    if (b.stateTimerSec >= 0.56) {
      setMode('perched-idle', 'PerchedIdle', 5.2 + (birdIndex % 3) * 1.8);
    }
    return;
  }

  // Perched or pecking on fountain rim / bench / wall / kerb
  const curPerch = SONGBIRD_PERCHES[b.perchIdx];
  const distToOd = Math.hypot(odysseus.x - b.x, odysseus.z - b.z);
  const onSeatedBench =
    Boolean(odysseus.seatedBenchId) && curPerch.benchId === odysseus.seatedBenchId;
  const spooked = !onSeatedBench && !odysseus.seatedBenchId && distToOd < 2.25 && odysseus.speedMps > 0.65;

  if (spooked) {
    const nextIdx = (b.perchIdx + 3 + birdIndex) % SONGBIRD_PERCHES.length;
    launchToPerch(nextIdx);
    return;
  }

  if (b.state === 'peck') {
    if (b.stateTimerSec >= 1.7) {
      setMode('perched-idle', 'PerchedIdle', 4.6);
    }
    return;
  }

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
    if (benchPerchIdx >= 0) {
      launchToPerch(benchPerchIdx);
      return;
    }
  }

  if (b.stateTimerSec >= b.stateDurationSec) {
    if ((curPerch.kind === 'fountain' || curPerch.kind === 'kerb') && Math.floor(b.clipTimeSec + birdIndex) % 2 === 0) {
      setMode('peck', 'Peck', 1.7);
    } else {
      const nextIdx = (b.perchIdx + 2 + (birdIndex % 3)) % SONGBIRD_PERCHES.length;
      launchToPerch(nextIdx);
    }
  }
}
