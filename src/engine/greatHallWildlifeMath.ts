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
  treeX: number;
  treeZ: number;
  x: number;
  y: number;
  z: number;
  yawRad: number;
  pitchRad: number; // 0 on ground, +PI/2 climbing up tree trunk, -PI/2 climbing down
  clip: SquirrelClipName;
  clipTimeSec: number;
  state: 'idle' | 'hop-run' | 'forage-nibble' | 'alert-look' | 'climb-up' | 'perched-trunk' | 'climb-down';
  stateTimerSec: number;
  stateDurationSec: number;
  targetX: number;
  targetZ: number;
  forageSpots: readonly { readonly x: number; readonly z: number }[];
  spotIdx: number;
  climbTargetY: number;
  climbSideAngleRad: number;
}

export const SQUIRREL_RUN_SPEED_MPS = 1.72;
export const SQUIRREL_CLIMB_SPEED_MPS = 1.55;

function deflectSquirrelFromCourtyardObstacles(
  x: number,
  z: number,
  odysseus: WildlifeOdysseusContext
): { x: number; z: number } {
  let cx = clampNum(x, -(COURTYARD_WALL_HALF_X - 1.3), COURTYARD_WALL_HALF_X - 1.3);
  let cz = clampNum(z, 6.0, COURTYARD_SOUTH_WALL_Z - 1.4);

  // 1. Hard deflection outside all 4 Parterre Garden Beds (+0.36m boxwood/curb margin so squirrels NEVER cut through flowerbeds!)
  for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
    const bed = COURTYARD_PARTERRE_BEDS[i];
    const minX = bed.minX - 0.36;
    const maxX = bed.maxX + 0.36;
    const minZ = bed.minZ - 0.36;
    const maxZ = bed.maxZ + 0.36;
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

  // 2. Deflect around the Central Stone Fountain
  const fx = cx - COURTYARD_FOUNTAIN.x;
  const fz = cz - COURTYARD_FOUNTAIN.z;
  const fd = Math.hypot(fx, fz);
  if (fd < 4.05 && fd > 1e-4) {
    cx = COURTYARD_FOUNTAIN.x + (fx / fd) * 4.05;
    cz = COURTYARD_FOUNTAIN.z + (fz / fd) * 4.05;
  }

  // 3. Deflect gently outside Odysseus's boots
  const ox = cx - odysseus.x;
  const oz = cz - odysseus.z;
  const od = Math.hypot(ox, oz);
  if (od < 0.95 && od > 1e-4) {
    cx = odysseus.x + (ox / od) * 0.95;
    cz = odysseus.z + (oz / od) * 0.95;
  }

  return { x: cx, z: cz };
}

export function createCourtyardSquirrels(count: number): SquirrelAgentState[] {
  const oaks = COURTYARD_TREES.filter((t) => t.kind === 'oak');
  // Waypoints ordered strictly along open perimeter corridors (ZERO diagonal paths crossing parterre beds!)
  const configs: Array<{
    id: string;
    oakIdx: number;
    forageSpots: Array<{ x: number; z: number }>;
  }> = [
    {
      id: 'squirrel-sw-oak',
      oakIdx: 0, // oak-sw (-17.6, 34.8)
      forageSpots: [
        { x: -16.6, z: 33.4 }, // SW oak corner
        { x: -11.4, z: 34.2 }, // South walk below SW parterre
        { x: -6.4, z: 33.8 },  // Near South Vista lawn
        { x: -16.8, z: 33.0 }, // Back to SW corner
        { x: -16.8, z: 26.8 }, // West cloister walk beside SW parterre
      ],
    },
    {
      id: 'squirrel-se-oak',
      oakIdx: 1, // oak-se (17.6, 34.8)
      forageSpots: [
        { x: 16.4, z: 33.2 }, // SE oak corner
        { x: 11.2, z: 34.2 }, // South walk below SE parterre
        { x: 6.6, z: 33.6 },  // Near South Vista lawn
        { x: 16.8, z: 33.0 }, // Back to SE corner
        { x: 16.8, z: 26.6 }, // East cloister walk beside SE parterre
      ],
    },
    {
      id: 'squirrel-nw-oak',
      oakIdx: 2, // oak-nw (-18.2, 8.0)
      forageSpots: [
        { x: -16.6, z: 8.6 },  // NW oak corner
        { x: -12.4, z: 7.4 },  // North gravel walk above NW parterre
        { x: -7.8, z: 7.8 },   // Near Great Hall entrance porch terrace
        { x: -16.8, z: 8.4 },  // Back around NW corner
        { x: -16.9, z: 15.8 }, // West cloister walk beside NW parterre
      ],
    },
  ];

  const out: SquirrelAgentState[] = [];
  for (let i = 0; i < Math.min(count, configs.length); i++) {
    const cfg = configs[i];
    const oak = oaks[cfg.oakIdx] ?? oaks[0];
    const start = cfg.forageSpots[0];
    out.push({
      id: cfg.id,
      homeTreeId: oak.id,
      treeX: oak.x,
      treeZ: oak.z,
      x: start.x,
      y: 0,
      z: start.z,
      yawRad: i * 1.4,
      pitchRad: 0,
      clip: 'ForageNibble',
      clipTimeSec: i * 0.9,
      state: 'forage-nibble',
      stateTimerSec: 0,
      stateDurationSec: 3.2 + i * 0.8,
      targetX: cfg.forageSpots[1].x,
      targetZ: cfg.forageSpots[1].z,
      forageSpots: cfg.forageSpots,
      spotIdx: 0,
      climbTargetY: 3.4 + (i % 2) * 0.6,
      climbSideAngleRad: Math.atan2(start.z - oak.z, start.x - oak.x),
    });
  }
  return out;
}

export function stepSquirrelState(
  sq: SquirrelAgentState,
  dtSec: number,
  odysseus: WildlifeOdysseusContext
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

  // Follow OakTree.glb's authentic flared bark contour (`0.592m` at ground -> `0.408m` above `1.35m`!)
  const trunkRAtY = (y: number) => 0.43 + 0.19 * Math.pow(clampNum(1 - y / 1.45, 0, 1), 2.1);

  if (sq.state === 'climb-up') {
    sq.y = Math.min(sq.climbTargetY, sq.y + SQUIRREL_CLIMB_SPEED_MPS * dt);
    const climbR = trunkRAtY(sq.y);
    sq.x = sq.treeX + Math.cos(sq.climbSideAngleRad) * climbR;
    sq.z = sq.treeZ + Math.sin(sq.climbSideAngleRad) * climbR;
    sq.yawRad = yawFacing(sq.x, sq.z, sq.treeX, sq.treeZ);
    sq.pitchRad = Math.PI * 0.48;
    if (sq.y >= sq.climbTargetY - 0.02) {
      sq.pitchRad = 0;
      setMode('perched-trunk', 'AlertLook', 4.0);
    }
    return;
  }

  if (sq.state === 'perched-trunk') {
    sq.yawRad = dampAngle(sq.yawRad, yawFacing(sq.x, sq.z, odysseus.x, odysseus.z), 4.0, dt);
    sq.pitchRad = 0;
    if (sq.stateTimerSec >= sq.stateDurationSec && distToOd > 4.2) {
      setMode('climb-down', 'Climb', 5.0);
    }
    return;
  }

  if (sq.state === 'climb-down') {
    sq.y = Math.max(0, sq.y - SQUIRREL_CLIMB_SPEED_MPS * dt);
    const climbR = trunkRAtY(sq.y);
    sq.x = sq.treeX + Math.cos(sq.climbSideAngleRad) * climbR;
    sq.z = sq.treeZ + Math.sin(sq.climbSideAngleRad) * climbR;
    sq.yawRad = yawFacing(sq.x, sq.z, sq.treeX, sq.treeZ);
    sq.pitchRad = -Math.PI * 0.46;
    if (sq.y <= 0.02) {
      sq.y = 0;
      sq.pitchRad = 0;
      sq.spotIdx = 0;
      sq.targetX = sq.forageSpots[0].x;
      sq.targetZ = sq.forageSpots[0].z;
      setMode('hop-run', 'HopRun', 6.0);
    }
    return;
  }

  sq.y = 0;
  sq.pitchRad = 0;

  // Spooked on the ground -> dash straight for home oak tree trunk!
  if (spooked && sq.state !== 'hop-run') {
    sq.climbSideAngleRad = Math.atan2(sq.z - sq.treeZ, sq.x - sq.treeX);
    const baseR = trunkRAtY(0) + 0.05;
    sq.targetX = sq.treeX + Math.cos(sq.climbSideAngleRad) * baseR;
    sq.targetZ = sq.treeZ + Math.sin(sq.climbSideAngleRad) * baseR;
    setMode('hop-run', 'HopRun', 6.0);
    return;
  }

  if (sq.state === 'alert-look') {
    sq.yawRad = dampAngle(sq.yawRad, yawFacing(sq.x, sq.z, odysseus.x, odysseus.z), 6.0, dt);
    if (sq.stateTimerSec >= 1.6) {
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      setMode('hop-run', 'HopRun', 7.0);
    }
    return;
  }

  if (sq.state === 'forage-nibble' || sq.state === 'idle') {
    if (sq.stateTimerSec >= sq.stateDurationSec) {
      if (sq.state === 'forage-nibble') {
        setMode('alert-look', 'AlertLook', 1.6);
      } else {
        setMode('forage-nibble', 'ForageNibble', 3.4);
      }
    }
    return;
  }

  // 'hop-run' bounding gallop across courtyard turf & gravel while cleanly skirting around all garden beds!
  const dx = sq.targetX - sq.x;
  const dz = sq.targetZ - sq.z;
  const dist = Math.hypot(dx, dz);
  const headingToTree = Math.hypot(sq.targetX - sq.treeX, sq.targetZ - sq.treeZ) < 1.1;
  if (dist < 0.24 || sq.stateTimerSec >= sq.stateDurationSec) {
    if (headingToTree && distToOd < 5.5) {
      setMode('climb-up', 'Climb', 5.0);
    } else {
      setMode('forage-nibble', 'ForageNibble', 3.4);
    }
    return;
  }

  const step = Math.min(dist, SQUIRREL_RUN_SPEED_MPS * dt);
  const rawNextX = sq.x + (dx / dist) * step;
  const rawNextZ = sq.z + (dz / dist) * step;
  const safe = deflectSquirrelFromCourtyardObstacles(rawNextX, rawNextZ, odysseus);
  const moveX = safe.x - sq.x;
  const moveZ = safe.z - sq.z;
  if (Math.hypot(moveX, moveZ) > 1e-4) {
    sq.yawRad = dampAngle(sq.yawRad, Math.atan2(-moveX, -moveZ), 10.0, dt);
  }
  sq.x = safe.x;
  sq.z = safe.z;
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
