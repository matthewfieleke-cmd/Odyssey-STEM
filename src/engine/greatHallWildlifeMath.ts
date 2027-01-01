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
  /** Tracks brief low-progress walk ticks so the Peacock NEVER marches in place against any obstacle. */
  stallSec?: number;
  /** Prevents the Peacock from looping Idle <-> Peck indefinitely at the same waypoint stop. */
  hasPeckedAtStop?: boolean;
  /** Sticky tangential turn-direction hysteresis (`-1 | 1`) preventing frame-to-frame ±180° steering jitter. */
  avoidOrbitSign?: -1 | 1;
  /** Hold timer (seconds) keeping `avoidOrbitSign` steady while sweeping smoothly past an obstacle. */
  avoidOrbitHoldSec?: number;
}

/**
 * Curated sunlit 360° abbey promenade waypoints spanning the South Fountain Plaza, East/West
 * Cloister Walks, and North Apse Orchard (every sequential leg keeps clean unobstructed paths
 * well clear of all 4 Boxwood Parterre Flowerbeds and cathedral flying buttresses!).
 */
export const PEACOCK_WAYPOINTS: readonly { readonly x: number; readonly z: number }[] = [
  { x: 0.0, z: 12.2 }, // Center axial walkway admiring Great Hall porch
  { x: -3.4, z: 13.6 }, // North-West approach to Fountain plaza
  { x: -5.0, z: 24.4 }, // South-West Fountain terrace (curves around West side of fountain!)
  { x: 0.0, z: 27.6 }, // Grand axial vista south of the Stone Fountain
  { x: 5.0, z: 24.4 }, // South-East Fountain terrace
  { x: 11.4, z: 20.0 }, // Sunny East cross-walk
  { x: 16.9, z: 20.0 }, // East cross-walk & cloister intersection (`+1.30m` clear of NE/SE parterres!)
  { x: 16.9, z: 10.5 }, // East Cloister Walk heading north past flying buttresses
  { x: 16.9, z: -18.0 }, // Sunlit East Cathedral Flank Cloister
  { x: 16.9, z: -41.0 }, // North-East Orchard corner
  { x: 0.0, z: -41.2 }, // Quiet North Apse Orchard promenade
  { x: -16.9, z: -41.0 }, // North-West Orchard corner
  { x: -16.9, z: -18.0 }, // Sunlit West Cathedral Flank Cloister
  { x: -16.9, z: 10.5 }, // West Cloister Walk returning south
  { x: -16.9, z: 20.0 }, // West cross-walk & cloister intersection (`+1.30m` clear of NW/SW parterres!)
  { x: -11.4, z: 20.0 }, // Sunny West cross-walk
  { x: 3.4, z: 13.6 }, // North-East Fountain terrace returning toward porch
] as const;

/** Curated candlelit interior Great Hall promenade spots the curious Peacock explores when doors are open! */
export const PEACOCK_HALL_WAYPOINTS: readonly { readonly x: number; readonly z: number }[] = [
  { x: -0.6, z: 0.4 },  // Inside cathedral entrance vestibule
  { x: 0.4, z: -3.8 },  // Grand nave entry admiring chandeliers
  { x: -2.2, z: -7.6 }, // Left nave bay admiring Big History portal
  { x: 2.2, z: -7.6 },  // Right nave bay admiring Biology portal
] as const;

export const PEACOCK_WALK_SPEED_MPS = 0.65;

const PEACOCK_CATH_MIN_X = -14.85;
const PEACOCK_CATH_MAX_X = 14.85;
const PEACOCK_CATH_MIN_Z = -36.45;
const PEACOCK_CATH_MAX_Z = 5.55;
/** Hard border pad outside Boxwood Parterre Flowerbeds (`0.72 m` keeps both feet & trailing train clear!). */
const PEACOCK_PARTERRE_HARD_PAD = 0.72;
/** Soft steering envelope outside each parterre bed so the Peacock curves gracefully before reaching the kerb. */
const PEACOCK_PARTERRE_SOFT_PAD = 1.48;

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep01(t: number): number {
  const c = clampNum(t, 0, 1);
  return c * c * (3 - 2 * c);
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

function dampAngleRateLimited(
  cur: number,
  target: number,
  lambda: number,
  maxRadPerSec: number,
  dt: number
): number {
  const diff = wrapAngleRad(target - cur);
  const rawStep = diff * (1 - Math.exp(-lambda * dt));
  const maxStep = maxRadPerSec * dt;
  return cur + clampNum(rawStep, -maxStep, maxStep);
}

function yawFacing(fromX: number, fromZ: number, toX: number, toZ: number): number {
  return Math.atan2(-(toX - fromX), -(toZ - fromZ));
}

/** Exact Liang-Barsky 2D segment-vs-AABB intersection test for unobstructed Peacock LOS routing. */
function segmentIntersectsRectXZ(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  const dx = x1 - x0;
  const dz = z1 - z0;
  let t0 = 0;
  let t1 = 1;
  const clip = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  return (
    clip(-dx, x0 - minX) &&
    clip(dx, maxX - x0) &&
    clip(-dz, z0 - minZ) &&
    clip(dz, maxZ - z0) &&
    t0 <= t1
  );
}

function isOutdoorPeacockLegClear(x0: number, z0: number, x1: number, z1: number): boolean {
  for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
    const bed = COURTYARD_PARTERRE_BEDS[i];
    if (
      segmentIntersectsRectXZ(
        x0,
        z0,
        x1,
        z1,
        bed.minX - PEACOCK_PARTERRE_HARD_PAD,
        bed.maxX + PEACOCK_PARTERRE_HARD_PAD,
        bed.minZ - PEACOCK_PARTERRE_HARD_PAD,
        bed.maxZ + PEACOCK_PARTERRE_HARD_PAD
      )
    ) {
      return false;
    }
  }
  if (
    segmentIntersectsRectXZ(
      x0,
      z0,
      x1,
      z1,
      PEACOCK_CATH_MIN_X,
      PEACOCK_CATH_MAX_X,
      PEACOCK_CATH_MIN_Z,
      PEACOCK_CATH_MAX_Z
    )
  ) {
    return false;
  }
  return true;
}

/**
 * Signed distance & outward unit normal from `(px, pz)` to an axis-aligned rectangle `[minX..maxX]×[minZ..maxZ]`.
 * Positive `dist` means outside; negative `dist` means penetrating inside.
 */
function signedDistanceToRectXZ(
  px: number,
  pz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): { dist: number; nx: number; nz: number } {
  const cx = clampNum(px, minX, maxX);
  const cz = clampNum(pz, minZ, maxZ);
  const dx = px - cx;
  const dz = pz - cz;
  const outDist = Math.hypot(dx, dz);
  if (outDist > 1e-6) {
    return { dist: outDist, nx: dx / outDist, nz: dz / outDist };
  }
  const dL = px - minX;
  const dR = maxX - px;
  const dN = pz - minZ;
  const dS = maxZ - pz;
  const m = Math.min(dL, dR, dN, dS);
  if (m === dL) return { dist: -dL, nx: -1, nz: 0 };
  if (m === dR) return { dist: -dR, nx: 1, nz: 0 };
  if (m === dN) return { dist: -dN, nx: 0, nz: -1 };
  return { dist: -dS, nx: 0, nz: 1 };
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
    stallSec: 0,
    hasPeckedAtStop: false,
    avoidOrbitSign: 1,
    avoidOrbitHoldSec: 0,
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
  p.avoidOrbitHoldSec = Math.max(0, (p.avoidOrbitHoldSec ?? 0) - dt);

  const doorOpen = (odysseus.doorOpen01 ?? 0) >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;
  const passBounds = getEntranceDoorPassBoundsX(odysseus.doorLeaf ?? 'left');
  const insideHall = p.z < 3.45 && Math.abs(p.x) < 12.16 && p.z > -35.25;

  // If the doors close while the Peacock is straddling the doorway threshold, nudge it cleanly out of the oak leaf arc
  if (!doorOpen && Math.abs(p.x) < 4.5 && p.z > 2.25 && p.z < 5.05) {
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
    p.stallSec = 0;
  };

  /** Picks a sticky orbit sign (`-1 | 1`) that latches cleanly across obstacle encounters to eliminate yaw jitter! */
  const resolveStickyOrbitSign = (cross: number): -1 | 1 => {
    if ((p.avoidOrbitHoldSec ?? 0) > 0 && p.avoidOrbitSign !== undefined) {
      return p.avoidOrbitSign;
    }
    const chosen: -1 | 1 =
      Math.abs(cross) > 0.08 ? (cross >= 0 ? 1 : -1) : (p.avoidOrbitSign ?? 1);
    p.avoidOrbitSign = chosen;
    p.avoidOrbitHoldSec = 0.95;
    return chosen;
  };

  const pickPeacockStepAwayDestination = () => {
    const waypoints = insideHall ? PEACOCK_HALL_WAYPOINTS : PEACOCK_WAYPOINTS;
    let bestClearIdx = -1;
    let bestClearScore = -1e9;
    let bestFallbackIdx = (p.waypointIdx + 1) % waypoints.length;
    let bestFallbackScore = -1e9;
    for (let i = 0; i < waypoints.length; i++) {
      const wp = waypoints[i];
      const dOd = Math.hypot(wp.x - odysseus.x, wp.z - odysseus.z);
      const dMe = Math.hypot(wp.x - p.x, wp.z - p.z);
      if (dMe < 2.2 || dMe > 22) continue;
      const score = dOd - dMe * 0.35;
      const clear = insideHall || isOutdoorPeacockLegClear(p.x, p.z, wp.x, wp.z);
      if (clear && score > bestClearScore) {
        bestClearScore = score;
        bestClearIdx = i;
      }
      if (score > bestFallbackScore) {
        bestFallbackScore = score;
        bestFallbackIdx = i;
      }
    }
    const bestIdx = bestClearIdx >= 0 ? bestClearIdx : bestFallbackIdx;
    p.waypointIdx = bestIdx;
    p.targetX = waypoints[bestIdx].x;
    p.targetZ = waypoints[bestIdx].z;
    p.doorTransitStage = insideHall ? 'inside-hall' : null;
    p.hasPeckedAtStop = false;
    setMode('walk', 'Walk', 18.0);
  };

  const pickNextPeacockDestination = () => {
    p.hasPeckedAtStop = false;
    if (insideHall) {
      // While exploring inside the Great Hall: wander among candlelit hall spots or head back out if doors are open!
      const wantsOutside = doorOpen && (p.waypointIdx % 3 === 2 || odysseus.z > 5.5);
      if (wantsOutside) {
        p.doorTransitStage = 'out-vestibule';
        p.targetX = passBounds.centerX;
        p.targetZ = 1.95;
        setMode('walk', 'Walk', 18.0);
        return;
      }
      p.doorTransitStage = 'inside-hall';
      p.waypointIdx = (p.waypointIdx + 1) % PEACOCK_HALL_WAYPOINTS.length;
      const wp = PEACOCK_HALL_WAYPOINTS[p.waypointIdx];
      p.targetX = wp.x;
      p.targetZ = wp.z;
      setMode('walk', 'Walk', 18.0);
      return;
    }

    // Outside in courtyard: if cathedral doors are wide open and Peacock is near the South entrance terrace
    // (or Odysseus stepped back inside calling the Peacock's curiosity!), strut right inside the Great Hall!
    const nearSouthPorch = p.z >= 5.0 && p.z <= 16.5 && Math.abs(p.x) <= 7.5;
    const odInsideHall = odysseus.z < 3.2 && Math.abs(odysseus.x) < 12.0 && odysseus.z > -35.0;
    const curiousToEnter =
      doorOpen &&
      nearSouthPorch &&
      (odInsideHall || p.waypointIdx === 0 || p.waypointIdx === PEACOCK_WAYPOINTS.length - 1);
    if (curiousToEnter) {
      p.doorTransitStage = 'to-porch';
      p.targetX = passBounds.centerX;
      p.targetZ = 5.65;
      setMode('walk', 'Walk', 38.0);
      return;
    }

    p.doorTransitStage = null;
    p.waypointIdx = (p.waypointIdx + 1) % PEACOCK_WAYPOINTS.length;
    const nextWp = PEACOCK_WAYPOINTS[p.waypointIdx];
    p.targetX = nextWp.x;
    p.targetZ = nextWp.z;
    const legDist = Math.hypot(nextWp.x - p.x, nextWp.z - p.z);
    setMode('walk', 'Walk', clampNum(legDist / PEACOCK_WALK_SPEED_MPS + 12.0, 16.0, 56.0));
  };

  if (p.state === 'fan-open') {
    if (distToOd >= 0.75) {
      const faceYaw = yawFacing(p.x, p.z, odysseus.x, odysseus.z);
      p.yawRad = dampAngleRateLimited(p.yawRad, faceYaw, 2.0, 1.45, dt);
    }
    if (p.stateTimerSec >= 2.0) {
      setMode('fan-idle', 'FanIdle', odSeatedNearby ? 8.0 : 5.2);
    }
    return;
  }

  if (p.state === 'fan-idle') {
    if (distToOd >= 0.75) {
      const faceYaw = yawFacing(p.x, p.z, odysseus.x, odysseus.z);
      p.yawRad = dampAngleRateLimited(p.yawRad, faceYaw, 1.35, 0.95, dt);
    }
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
      setMode('idle', 'Idle', 2.0);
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
      const doPeck =
        !p.hasPeckedAtStop && (p.waypointIdx + Math.floor(p.x * 3 + p.z)) % 3 === 0;
      if (doPeck) {
        p.hasPeckedAtStop = true;
        setMode('peck', 'Peck', 2.2);
      } else {
        pickNextPeacockDestination();
      }
    }
    return;
  }

  // 'walk' state — smooth 0.65 m/s regal strut with continuous C¹ obstacle steering & sticky orbit hysteresis!
  const dx = p.targetX - p.x;
  const dz = p.targetZ - p.z;
  const dist = Math.hypot(dx, dz);
  const arrived = dist < 0.34;
  if (arrived || p.stateTimerSec >= p.stateDurationSec) {
    // Advance doorway transit pipeline seamlessly across the open oak threshold on arrival!
    if (arrived && p.doorTransitStage === 'to-porch' && doorOpen) {
      p.doorTransitStage = 'to-vestibule';
      p.targetX = passBounds.centerX;
      p.targetZ = 1.65;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      p.stallSec = 0;
      return;
    }
    if (arrived && p.doorTransitStage === 'to-vestibule') {
      p.doorTransitStage = 'inside-hall';
      p.waypointIdx = 1;
      p.targetX = PEACOCK_HALL_WAYPOINTS[1].x;
      p.targetZ = PEACOCK_HALL_WAYPOINTS[1].z;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      p.stallSec = 0;
      return;
    }
    if (arrived && p.doorTransitStage === 'out-vestibule' && doorOpen) {
      p.doorTransitStage = 'out-porch';
      p.targetX = passBounds.centerX;
      p.targetZ = 5.65;
      p.stateTimerSec = 0;
      p.stateDurationSec = 18.0;
      p.stallSec = 0;
      return;
    }
    if (arrived && p.doorTransitStage === 'out-porch') {
      p.doorTransitStage = null;
      p.waypointIdx = 0;
      p.targetX = PEACOCK_WAYPOINTS[0].x;
      p.targetZ = PEACOCK_WAYPOINTS[0].z;
      p.stateTimerSec = 0;
      p.stateDurationSec = 22.0;
      p.stallSec = 0;
      return;
    }
    if (!arrived && (p.doorTransitStage === 'to-porch' || p.doorTransitStage === 'out-vestibule')) {
      p.doorTransitStage = insideHall ? 'inside-hall' : null;
    }
    p.hasPeckedAtStop = false;
    setMode('idle', 'Idle', odSeatedNearby ? 1.4 : 3.0);
    return;
  }

  let steerX = dx / Math.max(1e-4, dist);
  let steerZ = dz / Math.max(1e-4, dist);
  let anyObstacleClose = false;

  const crossingDoorway =
    doorOpen &&
    (p.doorTransitStage === 'to-vestibule' || p.doorTransitStage === 'out-porch') &&
    p.z >= 1.5 &&
    p.z <= 5.85;

  if (!insideHall && !crossingDoorway) {
    // 1. Smooth tangential orbit steering around the Central Stone Fountain (`r < 6.45m`) with sticky orbit sign
    const fRelX = p.x - COURTYARD_FOUNTAIN.x;
    const fRelZ = p.z - COURTYARD_FOUNTAIN.z;
    const fDist = Math.hypot(fRelX, fRelZ);
    const fAvoidStart = 6.45;
    const fHardR = 4.45;
    if (fDist < fAvoidStart && fDist > 1e-4) {
      const rx = fRelX / fDist;
      const rz = fRelZ / fDist;
      const inwardDot = -(steerX * rx + steerZ * rz);
      const dirBlend = Math.max(
        smoothstep01((inwardDot + 0.35) / 0.55),
        smoothstep01((fHardR + 0.65 - fDist) / 0.65)
      );
      if (dirBlend > 1e-3) {
        anyObstacleClose = true;
        const w = smoothstep01((fAvoidStart - fDist) / (fAvoidStart - fHardR)) * dirBlend;
        const cross = rx * steerZ - rz * steerX;
        const orbSign = resolveStickyOrbitSign(cross);
        const tangX = -rz * orbSign;
        const tangZ = rx * orbSign;
        const outwardPush = 0.45 + 0.90 * smoothstep01((fHardR + 0.55 - fDist) / 0.55);
        steerX = steerX * (1 - w * 0.72) + (tangX * 1.65 + rx * outwardPush) * w;
        steerZ = steerZ * (1 - w * 0.72) + (tangZ * 1.65 + rz * outwardPush) * w;
      }
    }

    // 2. Smooth continuous C¹ Boxwood Parterre Flowerbed avoidance (`1.48 m` envelope -> `0.72 m` hard margin)
    //    Keeps the Peacock's beak AND trailing 1.35 m train cleanly gliding along gravel/flagstone walkways!
    for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
      const bed = COURTYARD_PARTERRE_BEDS[i];
      const sd = signedDistanceToRectXZ(p.x, p.z, bed.minX, bed.maxX, bed.minZ, bed.maxZ);
      if (sd.dist < PEACOCK_PARTERRE_SOFT_PAD) {
        const inwardDot = -(steerX * sd.nx + steerZ * sd.nz);
        const dirBlend = Math.max(
          smoothstep01((inwardDot + 0.40) / 0.55),
          smoothstep01((PEACOCK_PARTERRE_HARD_PAD + 0.35 - sd.dist) / 0.35)
        );
        if (dirBlend > 1e-3) {
          anyObstacleClose = true;
          const span = Math.max(0.1, PEACOCK_PARTERRE_SOFT_PAD - PEACOCK_PARTERRE_HARD_PAD);
          const w = smoothstep01((PEACOCK_PARTERRE_SOFT_PAD - sd.dist) / span) * dirBlend;
          const cross = sd.nx * steerZ - sd.nz * steerX;
          const orbSign = resolveStickyOrbitSign(cross);
          const tangX = -sd.nz * orbSign;
          const tangZ = sd.nx * orbSign;
          const outward =
            0.85 + 0.85 * smoothstep01((PEACOCK_PARTERRE_HARD_PAD + 0.28 - sd.dist) / 0.28);
          steerX += (sd.nx * outward + tangX * 1.45) * w;
          steerZ += (sd.nz * outward + tangZ * 1.45) * w;
        }
      }
    }

    // 3. Smooth tangential steering around Courtyard Benches (with sticky orbit sign!)
    for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
      const b = COURTYARD_BENCHES[i];
      const bx = p.x - b.x;
      const bz = p.z - b.z;
      const bd = Math.hypot(bx, bz);
      if (bd < 2.25 && bd > 1e-4) {
        anyObstacleClose = true;
        const bw = smoothstep01((2.25 - bd) / 1.0);
        const rx = bx / bd;
        const rz = bz / bd;
        const cross = rx * steerZ - rz * steerX;
        const sgn = resolveStickyOrbitSign(cross);
        steerX += (rx * 0.95 - rz * sgn * 1.1) * bw;
        steerZ += (rz * 0.95 + rx * sgn * 1.1) * bw;
      }
    }

    // 4. Smooth steering around Courtyard Oak & Cypress trunks
    for (let i = 0; i < COURTYARD_TREES.length; i++) {
      const tr = COURTYARD_TREES[i];
      const hardR = (tr.kind === 'oak' ? 1.08 : 0.68) + 0.48;
      const softR = hardR + 0.85;
      const tx = p.x - tr.x;
      const tz = p.z - tr.z;
      const td = Math.hypot(tx, tz);
      if (td < softR && td > 1e-4) {
        anyObstacleClose = true;
        const tw = smoothstep01((softR - td) / (softR - hardR));
        const rx = tx / td;
        const rz = tz / td;
        const cross = rx * steerZ - rz * steerX;
        const sgn = resolveStickyOrbitSign(cross);
        steerX += (rx * 1.1 - rz * sgn * 1.0) * tw;
        steerZ += (rz * 1.1 + rx * sgn * 1.0) * tw;
      }
    }

    // 5. Smooth continuous C¹ cathedral exterior wall repulsion + tangent slide (replaces jarring binary step!)
    const headingIntoOpenPorch =
      doorOpen &&
      (p.doorTransitStage === 'to-porch' || p.doorTransitStage === 'to-vestibule') &&
      Math.abs(p.x) <= 2.6 &&
      p.z > 1.5;
    if (!headingIntoOpenPorch) {
      const cathSoft = 1.45;
      const sdCath = signedDistanceToRectXZ(
        p.x,
        p.z,
        PEACOCK_CATH_MIN_X,
        PEACOCK_CATH_MAX_X,
        PEACOCK_CATH_MIN_Z,
        PEACOCK_CATH_MAX_Z
      );
      if (sdCath.dist < cathSoft) {
        const inwardDot = -(steerX * sdCath.nx + steerZ * sdCath.nz);
        const dirBlend = Math.max(
          smoothstep01((inwardDot + 0.35) / 0.55),
          smoothstep01((0.45 - sdCath.dist) / 0.45)
        );
        if (dirBlend > 1e-3) {
          anyObstacleClose = true;
          const cw = smoothstep01((cathSoft - sdCath.dist) / cathSoft) * dirBlend;
          const cancelIn = Math.max(0, inwardDot) * cw;
          steerX += sdCath.nx * (cancelIn + 0.75 * cw);
          steerZ += sdCath.nz * (cancelIn + 0.75 * cw);
        }
      }
    }
  }

  // Polite personal-space steering around Odysseus (with sticky orbit sign so zero side-to-side shimmy!)
  const odClearance = crossingDoorway ? 1.15 : odysseus.seatedBenchId ? 1.55 : 1.95;
  const awayOdX = p.x - odysseus.x;
  const awayOdZ = p.z - odysseus.z;
  const awayOdD = Math.hypot(awayOdX, awayOdZ);
  if (awayOdD < odClearance + 1.15 && awayOdD > 1e-4) {
    anyObstacleClose = true;
    const pushWeight = smoothstep01((odClearance + 1.15 - awayOdD) / 1.15);
    const rx = awayOdX / awayOdD;
    const rz = awayOdZ / awayOdD;
    const cross = rx * steerZ - rz * steerX;
    const sideSign = resolveStickyOrbitSign(cross);
    steerX += (rx * 1.45 - rz * sideSign * 0.95) * pushWeight;
    steerZ += (rz * 1.45 + rx * sideSign * 0.95) * pushWeight;
  }

  if (anyObstacleClose) {
    p.avoidOrbitHoldSec = Math.max(p.avoidOrbitHoldSec ?? 0, 0.45);
  }

  // Rate-limited regal yaw damping (`<= 2.6 rad/s` max turn rate) prevents any rapid head/train shaking!
  const desiredYaw = Math.atan2(-steerX, -steerZ);
  p.yawRad = dampAngleRateLimited(p.yawRad, desiredYaw, 4.4, 2.6, dt);
  const step = Math.min(dist, PEACOCK_WALK_SPEED_MPS * dt);
  const prevX = p.x;
  const prevZ = p.z;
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

  // Clamp Peacock safely inside either the Great Hall nave, the open cathedral doorway tunnel, or the 360° Courtyard!
  // STRICT: Even when `doorOpen === true`, ONLY the narrow open door-leaf corridor (`passBounds.minX..maxX`)
  // passes through the South wall (`z = 1.55..5.60`) — every other inch of cathedral exterior masonry stays SOLID!
  const inOpenDoorCorridor =
    doorOpen &&
    nz >= 1.55 &&
    nz <= 5.60 &&
    nx >= passBounds.minX + 0.10 &&
    nx <= passBounds.maxX - 0.10;
  if (inOpenDoorCorridor) {
    nx = clampNum(nx, passBounds.minX + 0.14, passBounds.maxX - 0.14);
  } else if (insideHall) {
    // Inside the candlelit Great Hall (keep well inside the nave aisles and south entrance wall!)
    nx = clampNum(nx, -4.4, 4.4);
    const allowNearDoor = doorOpen && nx >= passBounds.minX + 0.10 && nx <= passBounds.maxX - 0.10;
    nz = clampNum(nz, -9.8, allowNearDoor ? 3.45 : 2.15);
  } else {
    // Outside in the sunlit 360° Courtyard: curve around Central Stone Fountain (`r = 4.45m`), Cathedral, Trees & Parterres!
    const fx = nx - COURTYARD_FOUNTAIN.x;
    const fz = nz - COURTYARD_FOUNTAIN.z;
    const fd = Math.hypot(fx, fz);
    if (fd < 4.45 && fd > 1e-4) {
      nx = COURTYARD_FOUNTAIN.x + (fx / fd) * 4.45;
      nz = COURTYARD_FOUNTAIN.z + (fz / fd) * 4.45;
    }
    // Keep Peacock STRICTLY outside Great Hall exterior stone walls, South Belfry Towers, Entrance Porch cheeks
    // & flying buttresses at ALL times (whether the oak entrance doors are open OR closed!)
    if (
      nx > PEACOCK_CATH_MIN_X &&
      nx < PEACOCK_CATH_MAX_X &&
      nz > PEACOCK_CATH_MIN_Z &&
      nz < PEACOCK_CATH_MAX_Z
    ) {
      const dL = nx - PEACOCK_CATH_MIN_X;
      const dR = PEACOCK_CATH_MAX_X - nx;
      const dN = nz - PEACOCK_CATH_MIN_Z;
      const dS = PEACOCK_CATH_MAX_Z - nz;
      const m = Math.min(dL, dR, dN, dS);
      if (m === dL) nx = PEACOCK_CATH_MIN_X;
      else if (m === dR) nx = PEACOCK_CATH_MAX_X;
      else if (m === dN) nz = PEACOCK_CATH_MIN_Z;
      else nz = PEACOCK_CATH_MAX_Z;
    }
    // Keep Peacock cleanly outside all 4 Boxwood Parterre Flowerbeds (`0.72 m` border clearance!)
    for (let i = 0; i < COURTYARD_PARTERRE_BEDS.length; i++) {
      const bed = COURTYARD_PARTERRE_BEDS[i];
      const minX = bed.minX - PEACOCK_PARTERRE_HARD_PAD;
      const maxX = bed.maxX + PEACOCK_PARTERRE_HARD_PAD;
      const minZ = bed.minZ - PEACOCK_PARTERRE_HARD_PAD;
      const maxZ = bed.maxZ + PEACOCK_PARTERRE_HARD_PAD;
      if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
        const dL = nx - minX;
        const dR = maxX - nx;
        const dN = nz - minZ;
        const dS = maxZ - nz;
        const m = Math.min(dL, dR, dN, dS);
        if (m === dL) nx = minX;
        else if (m === dR) nx = maxX;
        else if (m === dN) nz = minZ;
        else nz = maxZ;
      }
    }
    // Hard trunk clearance around Courtyard Oaks & Cypresses
    for (let i = 0; i < COURTYARD_TREES.length; i++) {
      const tr = COURTYARD_TREES[i];
      const hardR = (tr.kind === 'oak' ? 1.08 : 0.68) + 0.46;
      const tx = nx - tr.x;
      const tz = nz - tr.z;
      const td = Math.hypot(tx, tz);
      if (td < hardR && td > 1e-4) {
        nx = tr.x + (tx / td) * hardR;
        nz = tr.z + (tz / td) * hardR;
      }
    }
    nx = clampNum(nx, -(COURTYARD_WALL_HALF_X - 2.0), COURTYARD_WALL_HALF_X - 2.0);
    nz = clampNum(nz, COURTYARD_NORTH_WALL_Z + 2.2, COURTYARD_SOUTH_WALL_Z - 2.2);
  }

  // Stall watchdog: if forward movement drops below 22% of expected pace for >0.85s, cleanly advance waypoint!
  const actualMoved = Math.hypot(nx - prevX, nz - prevZ);
  if (step > 1e-4 && actualMoved < step * 0.22) {
    p.stallSec = (p.stallSec ?? 0) + dt;
    if (p.stallSec > 0.85) {
      pickNextPeacockDestination();
      return;
    }
  } else {
    p.stallSec = Math.max(0, (p.stallSec ?? 0) - dt * 2.0);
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
  /** Exact surface-locked unit quaternion `(qx, qy, qz, qw)` when climbing on oak bark (`hasSurfaceQuat = true`). */
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  hasSurfaceQuat: boolean;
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
  /** Progress `[0..1]` along the assigned oak bark geodesic (`0` = trunk root flare, `1` = sunlit bare-bark perch). */
  branchProgress01: number;
  /** World-space Y height of the currently targeted branch perch (`~3.52..3.90m`). */
  climbTargetY: number;
  /** World-space angle around the home oak trunk aligned strictly with `branchSlotIdx`'s vertical climb track. */
  climbSideAngleRad: number;
  /** Counts ground forage loops so squirrels also occasionally visit sunlit branches organically. */
  forageCyclesSinceClimb: number;
  /** True while holding a real collected acorn in paws or jaws (carried up to oak branches or nibbled on grass). */
  carryingAcorn: boolean;
  /** World acorn ID currently being sought or scooped up. */
  targetAcornId: string | null;
  /** Tracks brief obstacle stalls during ground runs so NO squirrel ever pauses against a corner. */
  stallSec?: number;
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
/** Tight 2mm outward claw-pad contact bias along the true bark surface normal (crisp paw contact, zero hover gap). */
export const SQUIRREL_BARK_PAD_CLEARANCE_M = 0.002;
/** Exact `Squirrel.glb` local +Z midpoint of `Sq_HeelL/R` (+0.082) & `Sq_ToeL/R` (+0.045) behind `Sq_Root (0,0,0)`. */
export const SQUIRREL_HIND_FOOT_LOCAL_Z = 0.0635;

/** Exact bark-mesh sample `[localX, localY, localZ, normalX, normalY, normalZ]` on `OakTree.glb`. */
export type OakBarkGeodesicSample = readonly [number, number, number, number, number, number];

export interface OakBranchSlotSpec {
  readonly slotIdx: 0 | 1 | 2 | 3;
  /** Local azimuth `atan2(z, x)` on `OakTree.glb` at the root flare base of this climb track. */
  readonly trunkAngleLocalRad: number;
  /** Exact mesh-geodesic `[localX, localY, localZ, nx, ny, nz]` samples from root flare (`0.15m`) to open sunlit bare-bark perch (verified >= 0.41m clear of every `OakFoliage` leaf card and >= 0.25m clear of sibling branches!). */
  readonly geodesicSamples: readonly OakBarkGeodesicSample[];
  /** Legacy-compatible `[localY, barkRadiusM]` summary derived directly from `geodesicSamples`. */
  readonly trunkProfile: readonly (readonly [number, number])[];
  /** Legacy-compatible `[localX, localY, localZ]` upper bough crest waypoints derived directly from `geodesicSamples`. */
  readonly branchWaypoints: readonly (readonly [number, number, number])[];
}

function makeSlotSpec(
  slotIdx: 0 | 1 | 2 | 3,
  trunkAngleLocalRad: number,
  geodesicSamples: readonly OakBarkGeodesicSample[]
): OakBranchSlotSpec {
  const trunkProfile: Array<[number, number]> = [];
  const branchWaypoints: Array<[number, number, number]> = [];
  for (let i = 0; i < geodesicSamples.length; i++) {
    const [lx, ly, lz] = geodesicSamples[i];
    if (ly <= 2.95) {
      trunkProfile.push([ly, Number(Math.hypot(lx, lz).toFixed(4))]);
    } else {
      branchWaypoints.push([lx, ly, lz]);
    }
  }
  return {
    slotIdx,
    trunkAngleLocalRad,
    geodesicSamples,
    trunkProfile,
    branchWaypoints,
  };
}

/**
 * Exact mesh-geodesic primary oak climbing tracks extracted directly from `OakTree.glb`'s 11,388 decoded
 * `OakBark` triangles & verified against all 12,080 `OakFoliage` triangles (`minLeafDist >= 0.41m`!).
 * Every sample lies to 0.000mm on the real bark surface with its true outward unit surface normal.
 */
export const OAK_TREE_BRANCH_SLOTS: readonly OakBranchSlotSpec[] = [
  // Slot 0 (NE Bough, minLeafDist = 0.51m, gentle 17.6° sunlit crown perch at y=3.93m world)
  makeSlotSpec(0, 0.633, [
    [0.5454, 0.1499, 0.4002, 0.891, 0.370, 0.264],
    [0.4321, 0.4598, 0.3580, 0.898, 0.271, 0.348],
    [0.4081, 0.6402, 0.3104, 0.917, 0.173, 0.360],
    [0.3846, 0.9549, 0.2644, 0.905, 0.155, 0.395],
    [0.3301, 1.3501, 0.2202, 0.833, 0.181, 0.523],
    [0.2806, 1.6202, 0.1972, 0.800, 0.152, 0.581],
    [0.2306, 1.9761, 0.1869, 0.847, 0.039, 0.529],
    [0.2316, 2.1800, 0.2060, 0.839, -0.094, 0.536],
    [0.1963, 2.5438, 0.3492, 0.728, -0.187, 0.659],
    [0.2238, 2.7257, 0.3835, 0.656, 0.024, 0.754],
    [0.1875, 3.0135, 0.3026, 0.319, 0.692, 0.647],
    [0.3081, 3.1650, 0.2590, -0.369, 0.922, 0.119],
    [0.5076, 3.3547, 0.2815, -0.634, 0.736, -0.235],
    [0.6547, 3.5699, 0.3859, -0.602, 0.717, -0.351],
    [0.8371, 3.8440, 0.5227, -0.445, 0.804, -0.394],
    [0.9634, 3.8708, 0.6814, 0.136, 0.953, -0.269],
  ]),
  // Slot 1 (NW Bough, minLeafDist = 0.85m, open 32.7° sunlit crown perch at y=3.61m world)
  makeSlotSpec(1, 2.4595, [
    [-0.4444, 0.1499, 0.3609, -0.906, 0.408, 0.111],
    [-0.3077, 0.4598, 0.2810, -0.919, 0.361, 0.155],
    [-0.2513, 0.6402, 0.2389, -0.935, 0.260, 0.242],
    [-0.2160, 0.8902, 0.1972, -0.902, 0.102, 0.419],
    [-0.2273, 1.1201, 0.1791, -0.713, -0.042, 0.700],
    [-0.2954, 1.4202, 0.1864, -0.472, -0.040, 0.881],
    [-0.3131, 1.6202, 0.1722, -0.565, 0.029, 0.825],
    [-0.3283, 1.9099, 0.1570, -0.783, 0.001, 0.622],
    [-0.3356, 2.0898, 0.1590, -0.822, -0.084, 0.564],
    [-0.3729, 2.3516, 0.1408, -0.817, -0.166, 0.552],
    [-0.4842, 2.5075, 0.0825, -0.946, -0.135, 0.293],
    [-0.5008, 2.7193, 0.0398, -0.985, 0.165, -0.059],
    [-0.3283, 3.0282, -0.0053, -0.697, 0.654, -0.295],
    [-0.4033, 3.2081, 0.0947, 0.046, 0.884, -0.466],
    [-0.6023, 3.4557, 0.3011, 0.371, 0.803, -0.467],
    [-0.7195, 3.5460, 0.3791, 0.439, 0.841, -0.316],
  ]),
  // Slot 2 (SW Bough, minLeafDist = 0.41m, 3.76m continuous bare-bark climb -> sunlit perch at y=3.59m world)
  makeSlotSpec(2, -2.4665, [
    [-0.5430, 0.1499, -0.4347, -0.870, 0.426, -0.249],
    [-0.4116, 0.4598, -0.3744, -0.859, 0.352, -0.371],
    [-0.3591, 0.6402, -0.3543, -0.821, 0.238, -0.520],
    [-0.3033, 0.9549, -0.3337, -0.798, 0.108, -0.593],
    [-0.2856, 1.2800, -0.3210, -0.788, -0.015, -0.616],
    [-0.3042, 1.5001, -0.3239, -0.784, -0.103, -0.613],
    [-0.2974, 1.7040, -0.3710, -0.755, -0.065, -0.653],
    [-0.2783, 1.9099, -0.4053, -0.591, 0.067, -0.804],
    [-0.2797, 2.2649, -0.3725, -0.379, 0.109, -0.919],
    [-0.2116, 2.5948, -0.3705, -0.562, 0.153, -0.813],
    [-0.1420, 2.8688, -0.2685, -0.706, 0.579, -0.408],
    [-0.3135, 3.1684, -0.2499, 0.245, 0.969, -0.020],
    [-0.5631, 3.3277, -0.2842, 0.540, 0.830, 0.140],
    [-0.7690, 3.5258, -0.3901, 0.522, 0.828, 0.207],
  ]),
  // Slot 3 (SE Bough, minLeafDist = 0.72m, stops on wide 32.4° bare-bark bough saddle instead of steep 49° limb!)
  makeSlotSpec(3, -0.7556, [
    [0.4547, 0.1499, -0.4284, 0.971, 0.195, -0.136],
    [0.4066, 0.4598, -0.3460, 0.902, 0.134, -0.410],
    [0.3949, 0.6402, -0.3298, 0.733, 0.061, -0.677],
    [0.3772, 0.9549, -0.3328, 0.665, 0.055, -0.745],
    [0.3870, 1.2800, -0.3156, 0.787, 0.110, -0.607],
    [0.3596, 1.5001, -0.2641, 0.854, 0.126, -0.504],
    [0.3645, 1.7040, -0.2283, 0.813, 0.084, -0.576],
    [0.3473, 1.9099, -0.2298, 0.876, 0.067, -0.477],
    [0.4155, 2.2649, -0.2484, 0.985, 0.047, -0.166],
    [0.4115, 2.5144, -0.0901, 0.999, -0.036, -0.004],
    [0.4674, 2.7090, -0.0102, 0.998, 0.057, 0.022],
    [0.3551, 2.8556, -0.0053, 0.821, 0.518, 0.239],
    [0.3571, 3.2061, -0.1465, -0.067, 0.844, 0.532],
    [0.4954, 3.4787, -0.3749, -0.565, 0.707, 0.426],
  ]),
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

/** Rotates a local unit direction vector `(nx, ny, nz)` by `getOakTreeWorldYawRad(treeSeed)`. */
function oakDirLocalToWorld(
  treeSeed: number,
  nx: number,
  ny: number,
  nz: number
): { x: number; y: number; z: number } {
  const yaw = getOakTreeWorldYawRad(treeSeed);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const wx = nx * cosY + nz * sinY;
  const wy = ny;
  const wz = -nx * sinY + nz * cosY;
  const len = Math.max(1e-6, Math.hypot(wx, wy, wz));
  return { x: wx / len, y: wy / len, z: wz / len };
}

/** Converts a right-handed 3×3 rotation matrix with columns `(colX, colY, colZ)` into a unit quaternion `(qx, qy, qz, qw)`. */
function basisToQuaternion(
  m00: number,
  m10: number,
  m20: number,
  m01: number,
  m11: number,
  m21: number,
  m02: number,
  m12: number,
  m22: number
): { qx: number; qy: number; qz: number; qw: number } {
  const trace = m00 + m11 + m22;
  let qx: number;
  let qy: number;
  let qz: number;
  let qw: number;
  if (trace > 0) {
    const s = 0.5 / Math.sqrt(trace + 1.0);
    qw = 0.25 / s;
    qx = (m21 - m12) * s;
    qy = (m02 - m20) * s;
    qz = (m10 - m01) * s;
  } else if (m00 > m11 && m00 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m00 - m11 - m22);
    qw = (m21 - m12) / s;
    qx = 0.25 * s;
    qy = (m01 + m10) / s;
    qz = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = 2.0 * Math.sqrt(1.0 + m11 - m00 - m22);
    qw = (m02 - m20) / s;
    qx = (m01 + m10) / s;
    qy = 0.25 * s;
    qz = (m12 + m21) / s;
  } else {
    const s = 2.0 * Math.sqrt(1.0 + m22 - m00 - m11);
    qw = (m10 - m01) / s;
    qx = (m02 + m20) / s;
    qy = (m12 + m21) / s;
    qz = 0.25 * s;
  }
  const norm = Math.max(1e-6, Math.hypot(qx, qy, qz, qw));
  return { qx: qx / norm, qy: qy / norm, qz: qz / norm, qw: qw / norm };
}

/**
 * Evaluates a squirrel's exact 3D world bark contact point, outward bark normal, climb tangent,
 * and surface-locked unit quaternion `(qx, qy, qz, qw)` along an `OakTree.glb` geodesic track
 * (`progress01 = 0` at root flare -> `1` at sunlit bare-bark bough perch).
 * Zero floating, zero branch clipping, zero leaf clipping, and zero Euler gimbal twist!
 */
export function sampleOakGeodesicWorld(
  treeX: number,
  treeZ: number,
  treeSeed: number,
  slotIdx: number,
  progress01: number,
  climbingUp = true,
  levelPerchUpright01 = 0
): {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  tangentX: number;
  tangentY: number;
  tangentZ: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  yawRad: number;
  pitchRad: number;
  worldAngleRad: number;
  totalLengthM: number;
} {
  const slot = OAK_TREE_BRANCH_SLOTS[((slotIdx % 4) + 4) % 4];
  const raw = slot.geodesicSamples;
  const worldPts = raw.map(([lx, ly, lz, nlx, nly, nlz]) => {
    const wp = oakLocalToWorld(treeX, treeZ, treeSeed, lx, ly, lz);
    const wn = oakDirLocalToWorld(treeSeed, nlx, nly, nlz);
    return { x: wp.x, y: wp.y, z: wp.z, nx: wn.x, ny: wn.y, nz: wn.z };
  });

  const segLens: number[] = [];
  let totalLengthM = 0;
  for (let i = 1; i < worldPts.length; i++) {
    const len = Math.hypot(
      worldPts[i].x - worldPts[i - 1].x,
      worldPts[i].y - worldPts[i - 1].y,
      worldPts[i].z - worldPts[i - 1].z
    );
    segLens.push(len);
    totalLengthM += len;
  }

  const targetDist = clampNum(progress01, 0, 1) * totalLengthM;
  let segIdx = segLens.length - 1;
  let localT = 1;
  let accum = 0;
  for (let i = 0; i < segLens.length; i++) {
    const segLen = Math.max(1e-5, segLens[i]);
    if (accum + segLen >= targetDist || i === segLens.length - 1) {
      segIdx = i;
      localT = clampNum((targetDist - accum) / segLen, 0, 1);
      break;
    }
    accum += segLen;
  }

  const a = worldPts[segIdx];
  const b = worldPts[segIdx + 1];
  const segLen = Math.max(1e-5, segLens[segIdx]);

  // Smooth tangent across adjacent segments so spine curves fluidly without sharp vertex snaps
  const prevP = worldPts[Math.max(0, segIdx - 1)];
  const nextP = worldPts[Math.min(worldPts.length - 1, segIdx + 2)];
  const tAx = b.x - prevP.x;
  const tAy = b.y - prevP.y;
  const tAz = b.z - prevP.z;
  const tAl = Math.max(1e-5, Math.hypot(tAx, tAy, tAz));
  const tBx = nextP.x - a.x;
  const tBy = nextP.y - a.y;
  const tBz = nextP.z - a.z;
  const tBl = Math.max(1e-5, Math.hypot(tBx, tBy, tBz));

  let tx = (tAx / tAl) * (1 - localT) + (tBx / tBl) * localT;
  let ty = (tAy / tAl) * (1 - localT) + (tBy / tBl) * localT;
  let tz = (tAz / tAl) * (1 - localT) + (tBz / tBl) * localT;
  const tLen = Math.max(1e-5, Math.hypot(tx, ty, tz));
  tx /= tLen;
  ty /= tLen;
  tz /= tLen;

  let nx = a.nx + (b.nx - a.nx) * localT;
  let ny = a.ny + (b.ny - a.ny) * localT;
  let nz = a.nz + (b.nz - a.nz) * localT;
  const nLen = Math.max(1e-5, Math.hypot(nx, ny, nz));
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;

  const px = a.x + (b.x - a.x) * localT + nx * SQUIRREL_BARK_PAD_CLEARANCE_M;
  const py = a.y + (b.y - a.y) * localT + ny * SQUIRREL_BARK_PAD_CLEARANCE_M;
  const pz = a.z + (b.z - a.z) * localT + nz * SQUIRREL_BARK_PAD_CLEARANCE_M;

  // Optionally blend Up smoothly toward world +Y when arriving upright on the flat sunlit perch!
  const uprightBlend = clampNum(levelPerchUpright01, 0, 1);
  let upX = nx * (1 - uprightBlend);
  let upY = ny * (1 - uprightBlend) + uprightBlend;
  let upZ = nz * (1 - uprightBlend);
  const upL = Math.max(1e-5, Math.hypot(upX, upY, upZ));
  upX /= upL;
  upY /= upL;
  upZ /= upL;

  // Travel forward direction F (`+T` going UP toward perch, `-T` going DOWN toward ground!)
  const dirSign = climbingUp ? 1 : -1;
  const rawFx = tx * dirSign;
  const rawFy = ty * dirSign;
  const rawFz = tz * dirSign;
  // Project forward strictly tangent to bark surface (`F = normalize(rawF - Up * dot(rawF, Up))`)
  const fDotU = rawFx * upX + rawFy * upY + rawFz * upZ;
  let fx = rawFx - upX * fDotU;
  let fy = rawFy - upY * fDotU;
  let fz = rawFz - upZ * fDotU;
  const fLen = Math.hypot(fx, fy, fz);
  if (fLen < 1e-4) {
    fx = (b.x - a.x) / segLen * dirSign;
    fy = (b.y - a.y) / segLen * dirSign;
    fz = (b.z - a.z) / segLen * dirSign;
  } else {
    fx /= fLen;
    fy /= fLen;
    fz /= fLen;
  }

  // Squirrel local `-Z` is Forward, local `+Y` is Up (dorsal back), so local `+Z` (colZ) = `-F`!
  const colZx = -fx;
  const colZy = -fy;
  const colZz = -fz;
  // Right-handed `colX = normalize(colY × colZ)`
  let colXx = upY * colZz - upZ * colZy;
  let colXy = upZ * colZx - upX * colZz;
  let colXz = upX * colZy - upY * colZx;
  const xLen = Math.max(1e-5, Math.hypot(colXx, colXy, colXz));
  colXx /= xLen;
  colXy /= xLen;
  colXz /= xLen;

  const quat = basisToQuaternion(colXx, colXy, colXz, upX, upY, upZ, colZx, colZy, colZz);
  const hFwd = Math.max(1e-4, Math.hypot(fx, fz));
  const yawRad = Math.atan2(-fx, -fz);
  const pitchRad = Math.atan2(fy, hFwd);

  return {
    x: px,
    y: py,
    z: pz,
    nx,
    ny,
    nz,
    tangentX: tx,
    tangentY: ty,
    tangentZ: tz,
    qx: quat.qx,
    qy: quat.qy,
    qz: quat.qz,
    qw: quat.qw,
    yawRad,
    pitchRad,
    worldAngleRad: Math.atan2(pz - treeZ, px - treeX),
    totalLengthM,
  };
}

/**
 * Exact bark-surface lookup along a squirrel's assigned vertical trunk track at `worldY`
 * (backed directly by `OAK_TREE_BRANCH_SLOTS`'s exact decoded `OakTree.glb` bark geodesic!).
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
  const samples = slot.geodesicSamples;
  const localY = clampNum(worldY - OAK_TREE_WORLD_BASE_Y, samples[0][1], OAK_TRUNK_FORK_LOCAL_Y);
  let chosenIdx = 0;
  let t = 0;
  for (let i = 1; i < samples.length; i++) {
    const y0 = samples[i - 1][1];
    const y1 = samples[i][1];
    if (localY <= y1 || i === samples.length - 1) {
      chosenIdx = i - 1;
      t = clampNum((localY - y0) / Math.max(1e-4, y1 - y0), 0, 1);
      break;
    }
  }
  const s0 = samples[chosenIdx];
  const s1 = samples[chosenIdx + 1];
  const lx = s0[0] + (s1[0] - s0[0]) * t;
  const ly = s0[1] + (s1[1] - s0[1]) * t;
  const lz = s0[2] + (s1[2] - s0[2]) * t;
  const nlx = s0[3] + (s1[3] - s0[3]) * t;
  const nly = s0[4] + (s1[4] - s0[4]) * t;
  const nlz = s0[5] + (s1[5] - s0[5]) * t;
  const wp = oakLocalToWorld(treeX, treeZ, treeSeed, lx, ly, lz);
  const wn = oakDirLocalToWorld(treeSeed, nlx, nly, nlz);
  const px = wp.x + wn.x * SQUIRREL_BARK_PAD_CLEARANCE_M;
  const py = wp.y + wn.y * SQUIRREL_BARK_PAD_CLEARANCE_M;
  const pz = wp.z + wn.z * SQUIRREL_BARK_PAD_CLEARANCE_M;
  const r0 = Math.hypot(s0[0], s0[2]);
  const r1 = Math.hypot(s1[0], s1[2]);
  const dy = Math.max(0.05, Math.abs(s1[1] - s0[1]));
  const rawSlope = Math.atan2(climbingUp ? r1 - r0 : r0 - r1, dy);
  return {
    x: px,
    y: py,
    z: pz,
    worldAngleRad: Math.atan2(pz - treeZ, px - treeX),
    barkSlopeRad: clampNum(rawSlope, -0.45, 0.52),
    radiusM: Math.hypot(px - treeX, pz - treeZ),
  };
}

/**
 * Generates realistic scattered fallen oak acorns resting on open lawn/gravel outside the circular
 * stone tree rings of ALL 6 courtyard & North Apse oaks so squirrels across all 4 sides forage real acorns!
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
 * Evaluates a squirrel's exact 3D world position and forward outward tangent along the upper bough
 * portion of its `OakTree.glb` geodesic (`progress01 = 0` at fork saddle -> `1` at sunlit bare-bark perch).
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
  // Upper bough spans roughly `[0.65 .. 1.00]` of the full root-to-perch oak bark geodesic!
  const gProg = 0.65 + clampNum(progress01, 0, 1) * 0.35;
  const g = sampleOakGeodesicWorld(treeX, treeZ, treeSeed, slotIdx, gProg, true);
  return {
    x: g.x,
    y: g.y,
    z: g.z,
    tangentX: g.tangentX,
    tangentY: g.tangentY,
    tangentZ: g.tangentZ,
    totalLengthM: g.totalLengthM * 0.35,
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

  // 8 curated squirrel routes spanning ALL 4 sides of the cathedral (first 4 cover South, East Flank,
  // North Apse & West Flank so mobile `count=4` gets 360° coverage; desktop `count=6` gives EVERY
  // courtyard oak its own active squirrel with zero overlap!).
  const configs: Array<{
    id: string;
    oakId: string;
    defaultBranchSlot: 0 | 1 | 2 | 3;
    scale: number;
    forageSpots: Array<{ x: number; z: number }>;
  }> = [
    {
      // 0: South-West Courtyard & West Cloister
      id: 'squirrel-sw-oak',
      oakId: 'oak-sw', // (-17.6, 34.8)
      defaultBranchSlot: 0,
      scale: 1.58,
      forageSpots: [
        { x: -16.0, z: 33.4 }, // SW oak corner (`2.13m` clear of oak ring)
        { x: -11.4, z: 34.2 }, // South walk below SW parterre
        { x: -7.0, z: 33.8 },  // Near South Vista lawn
        { x: -16.1, z: 33.2 }, // Back to SW corner
        { x: -16.8, z: 26.8 }, // West cloister walk beside SW parterre
      ],
    },
    {
      // 1: East Cathedral Flank & North-East Cloister
      id: 'squirrel-ne-oak',
      oakId: 'oak-ne', // (18.2, 8.0)
      defaultBranchSlot: 2,
      scale: 1.60,
      forageSpots: [
        { x: 16.3, z: 8.6 },   // NE oak corner
        { x: 16.8, z: -2.2 },  // East Cathedral Flank cloister walk
        { x: 16.6, z: -11.4 }, // Mid-East Cathedral Flank overlooking flying buttresses
        { x: 16.8, z: 1.8 },   // Returning along East Flank
        { x: 11.4, z: 7.5 },   // Sunlit NE porch meadow edge
      ],
    },
    {
      // 2: North Apse Orchard (West side)
      id: 'squirrel-apse-w',
      oakId: 'oak-apse-w', // (-14.8, -40.2)
      defaultBranchSlot: 0,
      scale: 1.58,
      forageSpots: [
        { x: -13.1, z: -39.2 }, // Clear of oak-apse-w ring
        { x: -8.2, z: -40.6 },  // North Apse flagstone promenade
        { x: -3.8, z: -41.4 },  // Near North Apse Orchard Bench
        { x: -9.0, z: -41.0 },  // Return west
        { x: -16.9, z: -39.6 }, // Outer NW orchard lawn
      ],
    },
    {
      // 3: West Cathedral Flank & North-West Cloister
      id: 'squirrel-nw-oak',
      oakId: 'oak-nw', // (-18.2, 8.0)
      defaultBranchSlot: 0,
      scale: 1.54,
      forageSpots: [
        { x: -16.3, z: 8.6 },  // NW oak corner
        { x: -16.8, z: -2.2 }, // West Cathedral Flank cloister walk
        { x: -16.6, z: -11.4 },// Mid-West Cathedral Flank beside flying buttresses
        { x: -16.8, z: 1.8 },  // Returning along West Flank
        { x: -11.4, z: 7.5 },  // Sunlit NW porch meadow edge
      ],
    },
    {
      // 4: South-East Courtyard & East Cross-Axis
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
      // 5: North Apse Orchard (East side)
      id: 'squirrel-apse-e',
      oakId: 'oak-apse-e', // (14.8, -40.2)
      defaultBranchSlot: 2,
      scale: 1.64,
      forageSpots: [
        { x: 13.1, z: -39.2 }, // Clear of oak-apse-e ring
        { x: 8.2, z: -40.6 },  // North Apse flagstone promenade
        { x: 3.8, z: -41.4 },  // Near North Apse Orchard Bench
        { x: 9.0, z: -41.0 },  // Return east
        { x: 16.9, z: -39.6 }, // Outer NE orchard lawn
      ],
    },
    {
      id: 'squirrel-west-walk',
      oakId: 'oak-sw',
      defaultBranchSlot: 2,
      scale: 1.52,
      forageSpots: [
        { x: -16.6, z: 22.8 },
        { x: -11.8, z: 20.6 },
        { x: -8.6, z: 19.8 },
        { x: -11.8, z: 19.6 },
        { x: -16.6, z: 28.4 },
      ],
    },
    {
      id: 'squirrel-east-walk',
      oakId: 'oak-se',
      defaultBranchSlot: 3,
      scale: 1.56,
      forageSpots: [
        { x: 16.6, z: 22.8 },
        { x: 11.8, z: 20.6 },
        { x: 8.6, z: 19.8 },
        { x: 11.8, z: 19.6 },
        { x: 16.6, z: 28.4 },
      ],
    },
  ];

  const out: SquirrelAgentState[] = [];
  for (let i = 0; i < Math.min(count, configs.length); i++) {
    const cfg = configs[i];
    const oak = oaksById.get(cfg.oakId) ?? fallbackOak;
    const start = cfg.forageSpots[0];
    const basePt = sampleOakGeodesicWorld(
      oak.x,
      oak.z,
      oak.seed,
      cfg.defaultBranchSlot,
      0,
      true,
      0
    );
    const perchPt = sampleOakGeodesicWorld(
      oak.x,
      oak.z,
      oak.seed,
      cfg.defaultBranchSlot,
      1.0,
      true,
      1.0
    );
    // Stagger initial phases so ALL squirrels are visibly energetic (running, foraging, and climbing) right away!
    const startRunning = i % 3 !== 1;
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
      yawRad: yawFacing(start.x, start.z, cfg.forageSpots[1].x, cfg.forageSpots[1].z),
      pitchRad: 0,
      qx: 0,
      qy: 0,
      qz: 0,
      qw: 1,
      hasSurfaceQuat: false,
      scale: cfg.scale,
      clip: startRunning ? 'HopRun' : 'ForageNibble',
      clipTimeSec: i * 0.65,
      state: startRunning ? 'hop-run' : 'forage-nibble',
      stateTimerSec: 0,
      stateDurationSec: startRunning ? 6.5 : 2.1 + (i % 3) * 0.45,
      targetX: cfg.forageSpots[1].x,
      targetZ: cfg.forageSpots[1].z,
      forageSpots: cfg.forageSpots,
      spotIdx: startRunning ? 1 : 0,
      branchSlotIdx: cfg.defaultBranchSlot,
      branchProgress01: 0,
      climbTargetY: perchPt.y,
      climbSideAngleRad: basePt.worldAngleRad,
      forageCyclesSinceClimb: i % 2,
      carryingAcorn: i % 3 === 1,
      targetAcornId: null,
      stallSec: 0,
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

const OAK_GEODESIC_FORK_T = 0.65;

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
  const spookRadius = odysseus.seatedBenchId ? 1.5 : odysseus.speedMps > 0.6 ? 3.8 : 2.4;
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
    sq.stallSec = 0;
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
      const treeBonus = a.treeId === sq.homeTreeId ? -2.4 : 0;
      if (d + treeBonus < bestD) {
        bestD = d + treeBonus;
        best = a;
      }
    }
    return best;
  };

  const activeRunClip: SquirrelClipName = sq.carryingAcorn ? 'CarryHopRun' : 'HopRun';
  const activeClimbClip: SquirrelClipName = sq.carryingAcorn ? 'CarryClimb' : 'Climb';

  // 1. Exact Bark-Geodesic Trunk Ascent (`branchProgress01: 0 -> 0.65`) — paws locked to real OakTree.glb triangles!
  if (sq.state === 'climb-up') {
    const cur = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      true,
      0
    );
    const stepFrac = (SQUIRREL_CLIMB_SPEED_MPS * dt) / Math.max(1.2, cur.totalLengthM);
    sq.branchProgress01 = Math.min(OAK_GEODESIC_FORK_T, sq.branchProgress01 + stepFrac);
    const g = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      true,
      0
    );
    sq.x = g.x;
    sq.y = g.y;
    sq.z = g.z;
    sq.qx = g.qx;
    sq.qy = g.qy;
    sq.qz = g.qz;
    sq.qw = g.qw;
    sq.hasSurfaceQuat = true;
    sq.yawRad = g.yawRad;
    sq.pitchRad = g.pitchRad;
    sq.climbSideAngleRad = g.worldAngleRad;
    sq.clip = activeClimbClip;

    if (sq.branchProgress01 >= OAK_GEODESIC_FORK_T - 1e-4) {
      sq.branchProgress01 = OAK_GEODESIC_FORK_T;
      setMode('climb-branch-out', activeClimbClip, 4.0);
    }
    return;
  }

  // 2. Exact Bark-Geodesic Bough Ascent (`branchProgress01: 0.65 -> 1.0`) — continuous tangent & normal, zero leaf clip!
  if (sq.state === 'climb-branch-out') {
    const cur = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      true,
      0
    );
    const stepFrac = (SQUIRREL_BRANCH_SPEED_MPS * dt) / Math.max(1.2, cur.totalLengthM);
    sq.branchProgress01 = Math.min(1.0, sq.branchProgress01 + stepFrac);
    const levelUpright01 = clampNum((sq.branchProgress01 - 0.88) / 0.12, 0, 1);
    const g = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      true,
      levelUpright01
    );
    // Smoothly advance root forward into hind-foot perch seating as the squirrel rises upright
    const footBackM = SQUIRREL_HIND_FOOT_LOCAL_Z * sq.scale * levelUpright01;
    const fwdX = -Math.sin(g.yawRad);
    const fwdZ = -Math.cos(g.yawRad);
    const seatIn = 0.009 * levelUpright01;
    sq.x = g.x + fwdX * Math.cos(g.pitchRad) * footBackM - g.nx * seatIn;
    sq.y = g.y + Math.sin(g.pitchRad) * footBackM - g.ny * seatIn;
    sq.z = g.z + fwdZ * Math.cos(g.pitchRad) * footBackM - g.nz * seatIn;
    sq.qx = g.qx;
    sq.qy = g.qy;
    sq.qz = g.qz;
    sq.qw = g.qw;
    sq.hasSurfaceQuat = true;
    sq.yawRad = g.yawRad;
    sq.pitchRad = g.pitchRad;
    sq.climbTargetY = g.y;
    sq.clip = activeClimbClip;

    if (sq.branchProgress01 >= 1.0 - 1e-4) {
      sq.branchProgress01 = 1.0;
      sq.hasSurfaceQuat = false;
      if (sq.carryingAcorn) {
        setMode('perched-branch', 'ForageNibble', 4.8);
      } else {
        setMode('perched-branch', 'AlertLook', 3.8);
      }
    }
    return;
  }

  // 3. Perched naturally upright on sunlit bare-bark oak bough (`minLeafDist >= 0.41m`, hind feet centered on bark!)
  if (sq.state === 'perched-branch') {
    const perch = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      1.0,
      true,
      1.0
    );
    const branchAxisYaw = perch.yawRad;
    const desiredLookYaw =
      distToOd < 10.5
        ? branchAxisYaw +
          clampNum(
            wrapAngleRad(yawFacing(perch.x, perch.z, odysseus.x, odysseus.z) - branchAxisYaw),
            -0.62,
            0.62
          )
        : branchAxisYaw;
    sq.yawRad = dampAngle(sq.yawRad, desiredLookYaw, 3.6, dt);

    // Seat the REAL `Sq_Heel`/`Sq_Toe` hind-foot midpoint (`+0.0635m * scale` behind `Sq_Root`) directly
    // onto the oak bark crown with gentle local-bark-slope conforming pitch so BOTH toes & heels grip bark!
    const fwdX = -Math.sin(sq.yawRad);
    const fwdZ = -Math.cos(sq.yawRad);
    const localSlope = -(perch.nx * fwdX + perch.nz * fwdZ) / Math.max(0.35, perch.ny);
    const perchPitch = clampNum(Math.atan(localSlope) * 0.62, -0.32, 0.32);
    const footBackM = SQUIRREL_HIND_FOOT_LOCAL_Z * sq.scale;
    const cP = Math.cos(perchPitch);
    const sP = Math.sin(perchPitch);
    sq.x = perch.x + fwdX * cP * footBackM - perch.nx * 0.009;
    sq.y = perch.y + sP * footBackM - perch.ny * 0.009;
    sq.z = perch.z + fwdZ * cP * footBackM - perch.nz * 0.009;
    sq.climbTargetY = perch.y;
    sq.hasSurfaceQuat = false;
    sq.pitchRad = perchPitch;

    if (sq.clip === 'ForageNibble' && sq.clipTimeSec >= 3.2) {
      sq.carryingAcorn = false;
      sq.clip = 'AlertLook';
      sq.clipTimeSec = 0;
    } else if (sq.clip === 'AlertLook' && sq.clipTimeSec >= 1.8) {
      sq.clip = 'Idle';
      sq.clipTimeSec = 0;
    }
    // NEVER freeze permanently up in the tree while the viewer watches nearby! Only brief +1.8s hesitation if sprinting right beneath.
    const extraWait = distToOd < 2.2 && odysseus.speedMps > 0.7 ? 1.8 : 0;
    if (sq.stateTimerSec >= sq.stateDurationSec + extraWait) {
      sq.carryingAcorn = false;
      sq.branchProgress01 = 1.0;
      setMode('climb-branch-in', 'Climb', 4.0);
    }
    return;
  }

  // 4. Exact Bark-Geodesic Bough Descent (`branchProgress01: 1.0 -> 0.65`)
  if (sq.state === 'climb-branch-in') {
    const cur = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      false,
      0
    );
    const stepFrac = (SQUIRREL_BRANCH_SPEED_MPS * dt) / Math.max(1.2, cur.totalLengthM);
    sq.branchProgress01 = Math.max(OAK_GEODESIC_FORK_T, sq.branchProgress01 - stepFrac);
    const levelUpright01 = clampNum((sq.branchProgress01 - 0.90) / 0.10, 0, 1);
    const g = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      false,
      levelUpright01
    );
    const footBackM = SQUIRREL_HIND_FOOT_LOCAL_Z * sq.scale * levelUpright01;
    const fwdX = -Math.sin(g.yawRad);
    const fwdZ = -Math.cos(g.yawRad);
    const seatIn = 0.009 * levelUpright01;
    sq.x = g.x + fwdX * Math.cos(g.pitchRad) * footBackM - g.nx * seatIn;
    sq.y = g.y + Math.sin(g.pitchRad) * footBackM - g.ny * seatIn;
    sq.z = g.z + fwdZ * Math.cos(g.pitchRad) * footBackM - g.nz * seatIn;
    sq.qx = g.qx;
    sq.qy = g.qy;
    sq.qz = g.qz;
    sq.qw = g.qw;
    sq.hasSurfaceQuat = true;
    sq.yawRad = g.yawRad;
    sq.pitchRad = g.pitchRad;
    sq.clip = 'Climb';

    if (sq.branchProgress01 <= OAK_GEODESIC_FORK_T + 1e-4) {
      sq.branchProgress01 = OAK_GEODESIC_FORK_T;
      setMode('climb-down', 'Climb', 5.0);
    }
    return;
  }

  // 5. Exact Bark-Geodesic Head-Down Trunk Descent (`branchProgress01: 0.65 -> 0.0`)
  if (sq.state === 'climb-down') {
    const cur = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      false,
      0
    );
    const stepFrac = (SQUIRREL_CLIMB_SPEED_MPS * dt) / Math.max(1.2, cur.totalLengthM);
    sq.branchProgress01 = Math.max(0, sq.branchProgress01 - stepFrac);
    const g = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      sq.branchProgress01,
      false,
      0
    );
    sq.x = g.x;
    sq.y = g.y;
    sq.z = g.z;
    sq.qx = g.qx;
    sq.qy = g.qy;
    sq.qz = g.qz;
    sq.qw = g.qw;
    sq.hasSurfaceQuat = true;
    sq.yawRad = g.yawRad;
    sq.pitchRad = g.pitchRad;
    sq.climbSideAngleRad = g.worldAngleRad;
    sq.clip = 'Climb';

    if (sq.branchProgress01 <= 1e-4) {
      sq.branchProgress01 = 0;
      sq.hasSurfaceQuat = false;
      sq.qx = 0;
      sq.qy = 0;
      sq.qz = 0;
      sq.qw = 1;
      sq.y = Math.max(0.18, g.y);
      sq.pitchRad = 0;
      sq.forageCyclesSinceClimb = 0;
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      setMode('hop-run', 'HopRun', 6.5);
    }
    return;
  }

  // Ground states: upright Euler yaw, zero bark quaternion
  sq.hasSurfaceQuat = false;
  sq.qx = 0;
  sq.qy = 0;
  sq.qz = 0;
  sq.qw = 1;
  sq.pitchRad = 0;

  const headingToTreeNow = Math.hypot(sq.targetX - sq.treeX, sq.targetZ - sq.treeZ) < 1.15;
  const homeTreeClearR = getSquirrelTreeClearanceRadiusM('oak');
  const distToHomeNow = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);

  const beginDashToExclusiveBranch = (): boolean => {
    const slot = pickAvailableOakBranchSlot(sq, allSquirrels);
    if (slot === null) return false;
    releaseClaimedAcorn();
    sq.branchSlotIdx = slot;
    const basePt = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      slot,
      0,
      true,
      0
    );
    const perchPt = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      slot,
      1.0,
      true,
      1.0
    );
    sq.climbSideAngleRad = basePt.worldAngleRad;
    sq.climbTargetY = perchPt.y;
    sq.targetX = basePt.x + basePt.nx * 0.04;
    sq.targetZ = basePt.z + basePt.nz * 0.04;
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
  if (sq.state === 'pickup-acorn') {
    sq.y = 0;
    if (sq.stateTimerSec >= SQUIRREL_PICKUP_HIDE_AT_SEC && !sq.carryingAcorn) {
      if (sq.targetAcornId && acorns) {
        const ac = acorns.find((a) => a.id === sq.targetAcornId);
        if (ac && ac.available) {
          ac.available = false;
          ac.claimedById = null;
          ac.respawnTimerSec = 26 + ((sq.homeTreeSeed + sq.spotIdx * 7) % 14);
        }
      }
      sq.targetAcornId = null;
      sq.carryingAcorn = true;
    }
    if (sq.stateTimerSec >= sq.stateDurationSec) {
      const carryUpTree =
        sq.forageCyclesSinceClimb % 2 === 1 &&
        distToHomeNow < 14.5 &&
        beginDashToExclusiveBranch();
      if (!carryUpTree) {
        setMode('forage-nibble', 'ForageNibble', 2.4);
      }
    }
    return;
  }

  if (sq.state === 'alert-look') {
    sq.y = 0;
    sq.yawRad = dampAngle(sq.yawRad, yawFacing(sq.x, sq.z, odysseus.x, odysseus.z), 6.0, dt);
    if (sq.stateTimerSec >= 1.25) {
      sq.forageCyclesSinceClimb += 1;
      // Every 2–3 forage loops, scamper energetically up into the sunlit oak boughs!
      if (sq.forageCyclesSinceClimb >= 2 && distToHomeNow < 14.5 && beginDashToExclusiveBranch()) {
        sq.forageCyclesSinceClimb = 0;
        return;
      }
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
        setMode('alert-look', 'AlertLook', 1.25);
      } else {
        setMode('forage-nibble', 'ForageNibble', 2.4);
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
    if (headingToTree && distToHomeNow < 1.35) {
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
      sq.branchProgress01 = 0;
      const g0 = sampleOakGeodesicWorld(
        sq.treeX,
        sq.treeZ,
        sq.homeTreeSeed,
        sq.branchSlotIdx,
        0,
        true,
        0
      );
      sq.x = g0.x;
      sq.y = g0.y;
      sq.z = g0.z;
      sq.qx = g0.qx;
      sq.qy = g0.qy;
      sq.qz = g0.qz;
      sq.qw = g0.qw;
      sq.hasSurfaceQuat = true;
      sq.yawRad = g0.yawRad;
      sq.pitchRad = g0.pitchRad;
      setMode('climb-up', activeClimbClip, 5.0);
    } else if (distToHomeNow < homeTreeClearR) {
      releaseClaimedAcorn();
      sq.spotIdx = 0;
      sq.targetX = sq.forageSpots[0].x;
      sq.targetZ = sq.forageSpots[0].z;
      setMode('hop-run', activeRunClip, 6.5);
    } else if (sq.targetAcornId && dist < 0.38) {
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
        setMode('forage-nibble', 'ForageNibble', 2.4);
      }
    } else {
      releaseClaimedAcorn();
      sq.y = 0;
      setMode('forage-nibble', 'ForageNibble', 2.4);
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
    const basePtNow = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      0,
      true,
      0
    );
    const minTrunkR = Math.max(0.68, Math.hypot(basePtNow.x - sq.treeX, basePtNow.z - sq.treeZ) - 0.01);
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
  const movedDist = Math.hypot(moveX, moveZ);
  if (movedDist > 1e-4) {
    sq.yawRad = dampAngle(sq.yawRad, Math.atan2(-moveX, -moveZ), 10.0, dt);
  }
  sq.x = safe.x;
  sq.z = safe.z;

  // Ground stall watchdog: if blocked on an obstacle corner for > 0.85s, smoothly pick the next clear route!
  if (dt > 1e-4 && movedDist < runSpeed * dt * 0.16 && dist > 0.45) {
    sq.stallSec = (sq.stallSec ?? 0) + dt;
    if (sq.stallSec >= 0.85) {
      sq.stallSec = 0;
      releaseClaimedAcorn();
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      sq.stateTimerSec = 0;
    }
  } else {
    sq.stallSec = 0;
  }

  // Athletic parabolic hop-over arc whenever crossing the home oak's circular 0.11m-tall limestone tree-pit kerb!
  const nextDistHome = Math.hypot(sq.x - sq.treeX, sq.z - sq.treeZ);
  if (crossingHomeTreeKerb && nextDistHome < homeTreeClearR) {
    const basePt = sampleOakGeodesicWorld(
      sq.treeX,
      sq.treeZ,
      sq.homeTreeSeed,
      sq.branchSlotIdx,
      0,
      true,
      0
    );
    const innerR = Math.hypot(basePt.x - sq.treeX, basePt.z - sq.treeZ);
    const u = clampNum((nextDistHome - innerR) / Math.max(0.15, homeTreeClearR - innerR), 0, 1);
    const mulchLift = (1 - u) * TREE_PIT_MULCH_TOP_Y;
    const leapArc = Math.sin(u * Math.PI) * 0.28;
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
  readonly kind:
    | 'fountain'
    | 'bench'
    | 'wall'
    | 'tree'
    | 'kerb'
    | 'garden-soil'
    | 'cathedral-exterior'
    | 'cathedral-interior';
  readonly benchId?: string;
  /** True only when solid stone masonry sits directly behind the bird (auto-frames outward lookout vista). */
  readonly wallBacked?: boolean;
  /** Optional perched camera orbit distance override (meters) for taller landmarks like marble statues. */
  readonly perchCameraDistM?: number;
  /** Optional perched camera pitch override (radians) for framing statues or high vistas cleanly. */
  readonly perchCameraPitchRad?: number;
  /** Optional vertical look-point offset (meters over vista ray) to showcase the statue below the bird. */
  readonly perchLookDownOffsetY?: number;
}

/**
 * Exact 3D exterior masonry AABB used to guarantee outdoor birds NEVER clip cathedral walls,
 * towers, buttresses, or nave roof slopes (exterior ledges sit strictly outside this core box!).
 */
export const CATHEDRAL_EXTERIOR_BIRD_CORE_AABB = {
  minX: -12.25,
  maxX: 12.25,
  minZ: -35.35,
  maxZ: 4.18,
  maxY: 24.55,
} as const;

export const CATHEDRAL_EXTERIOR_BIRD_ROUTE_AABB = {
  minX: -15.4,
  maxX: 15.4,
  minZ: -37.2,
  maxZ: 5.8,
  maxY: 26.8,
} as const;

/**
 * Sequential 5-stop Interior Cathedral Grand Tour (visited in exact order `0 -> 1 -> 2 -> 3 -> 4`
 * ONLY after flying IN through the open oak entrance door, then flying OUT ONLY when door is open!).
 * Every coordinate is millimeter-verified against real sculpted architecture, chandeliers, and marble statues
 * with ZERO finial occlusion, ZERO buried bodies, and ZERO tail wall-clipping!
 */
export const CATHEDRAL_INTERIOR_PERCHES: readonly SongbirdPerchPoint[] = [
  // Stop 1: High South Rose Mezzanine Balustrade (`Y_TOP + 1.06 = 9.460m`, open floor behind -> full 360° orbit!)
  {
    id: 'interior-rose-mezzanine',
    x: 0.0,
    y: 9.462,
    z: 0.88,
    yawRad: 0.0,
    kind: 'cathedral-interior',
    wallBacked: false,
  },
  // Stop 2: Grand Gothic Wrought-Iron & Brass Chandelier Upper Ring (Bay 0 East, `(3.92, 8.95, -11.4)`,
  // scale `0.78`, `upperR = 0.4524m`, angle `157.5°` — cleanly between upper candle `146.25°` & crest `168.75°`,
  // facing NNW `yawRad = 0.36` down the nave so camera sits OUTSIDE the entire chandelier with ZERO centerpiece occlusion!)
  {
    id: 'interior-chandelier-east',
    x: 3.502,
    y: 9.394,
    z: -11.227,
    yawRad: 0.36,
    kind: 'cathedral-interior',
    wallBacked: false,
    perchCameraDistM: 0.86,
    perchCameraPitchRad: -0.06,
  },
  // Stop 3: Gregor Mendel White-Marble Scholar Statue Crown (exact scaled `Mendel-Marble.glb` crown `y = 3.107m`,
  // camera pulls smoothly back to `2.28 m` looking gently downward across Mendel's face, shoulders & upper robes!)
  {
    id: 'interior-statue-mendel',
    x: 2.158,
    y: 3.109,
    z: -19.774,
    yawRad: Math.PI * 0.25,
    kind: 'cathedral-interior',
    wallBacked: false,
    perchCameraDistM: 2.28,
    perchCameraPitchRad: -0.34,
    perchLookDownOffsetY: -1.8,
  },
  // Stop 4: North Far Apse Sanctuary Altar Ledge (`y = 2.330m`, `z = -34.50` -> 29 cm clear of `-34.79` niche wall!)
  {
    id: 'interior-apse-altar',
    x: 0.0,
    y: 2.332,
    z: -34.50,
    yawRad: Math.PI,
    kind: 'cathedral-interior',
    wallBacked: true,
  },
  // Stop 5: Elevated North Apse Stained-Glass Cornice Sill (`y = 7.760m`, `z = -34.49` -> 31 cm clear of lancet wall!)
  {
    id: 'interior-apse-stained-glass',
    x: 1.60,
    y: 7.762,
    z: -34.49,
    yawRad: Math.PI,
    kind: 'cathedral-interior',
    wallBacked: true,
  },
] as const;

export const SONGBIRD_PERCHES: readonly SongbirdPerchPoint[] = (() => {
  const list: SongbirdPerchPoint[] = [];
  // 4 cardinal Stone Fountain octagonal coping ring drinking spots:
  // `basinCopingRing` top is exact `0.785m` (`r = 2.51..3.11m` on diagonal faces) -> `r = 2.86m, y = 0.788m`
  // seats all robin toes cleanly atop the pale limestone with ZERO sunk shins!
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    list.push({
      id: `fountain-rim-${i}`,
      x: COURTYARD_FOUNTAIN.x + Math.cos(a) * 2.86,
      y: COURTYARD_FOUNTAIN.basinRimY + 0.068,
      z: COURTYARD_FOUNTAIN.z + Math.sin(a) * 2.86,
      yawRad: Math.atan2(Math.cos(a), Math.sin(a)), // facing inward toward water
      kind: 'fountain',
      wallBacked: false,
    });
  }
  // Exact flush oak backrest top rail perch on every Courtyard Bench (`y = 0.928m, lz = 0.318m, lx = -0.68m`)
  // Top of tilted 0.16rad oak backrest slat is `0.931m` -> claws grip wood with ZERO air gap & clear of iron stanchion!
  for (const b of COURTYARD_BENCHES) {
    const cosY = Math.cos(b.facingYawRad);
    const sinY = Math.sin(b.facingYawRad);
    const lx = -0.68;
    const lz = 0.318;
    list.push({
      id: `bench-perch-${b.id}`,
      x: b.x + lx * cosY + lz * sinY,
      y: 0.928,
      z: b.z - lx * sinY + lz * cosY,
      yawRad: b.facingYawRad,
      kind: 'bench',
      benchId: b.id,
      wallBacked: false,
    });
  }
  // 6 verified Exterior Cathedral Masonry Ledges spanning ALL 4 faces of the Great Hall!
  // Every wall-backed ledge leaves >= 16–27 cm behind the robin's root (1.6–2.7× the 10 cm tail) so ZERO tails clip stone!
  list.push(
    // South Westwork lower stringcourse (`fZ = 4.12m`, ledge `z = 4.08..4.46m`, top `8.58m`) — between lancet pilasters!
    { id: 'cath-westwork-gallery', x: -5.06, y: 8.583, z: 4.39, yawRad: Math.PI, kind: 'cathedral-exterior', wallBacked: true },
    // East twin on the broad South stringcourse (completely clear of Rose Window rings & pilasters, 27 cm clear of `fZ`!)
    { id: 'cath-rose-ledge', x: 5.06, y: 8.583, z: 4.39, yawRad: Math.PI, kind: 'cathedral-exterior', wallBacked: true },
    // Open-air West & East Aisle Parapet Merlon tops (`|x| = 12.08..12.50m`, top `14.34m`, centered at `±12.29m`)
    { id: 'cath-west-merlon', x: -12.29, y: 14.343, z: -17.80, yawRad: Math.PI * 0.5, kind: 'cathedral-exterior', wallBacked: false },
    { id: 'cath-east-merlon', x: 12.29, y: 14.343, z: -17.80, yawRad: -Math.PI * 0.5, kind: 'cathedral-exterior', wallBacked: false },
    // SW Belfry Tower Mid-Buttress Terrace (`bx = -7.74m`, cap `z = 4.14..4.76m`, upper shaft `z <= 4.52m`, top `16.56m`)
    { id: 'cath-tower-sw', x: -7.74, y: 16.563, z: 4.68, yawRad: Math.PI, kind: 'cathedral-exterior', wallBacked: true },
    // North Apse exterior stringcourse (`nZ = -35.41m`, ledge `z = -35.75..-35.37m`, top `7.80m` -> 26 cm clear of wall!)
    { id: 'cath-apse-sill', x: 0.0, y: 7.803, z: -35.67, yawRad: 0.0, kind: 'cathedral-exterior', wallBacked: true }
  );
  // Abbey boundary wall flat limestone coping (`W_H + 0.18 = 3.730m`, strictly mid-bay clear of all buttress piers & curved orbs!)
  list.push(
    { id: 'wall-west-south', x: -(COURTYARD_WALL_HALF_X + 0.28), y: 3.733, z: 11.0, yawRad: -Math.PI * 0.5, kind: 'wall', wallBacked: false },
    { id: 'wall-east-south', x: COURTYARD_WALL_HALF_X + 0.28, y: 3.733, z: 25.8, yawRad: Math.PI * 0.5, kind: 'wall', wallBacked: false },
    { id: 'wall-west-flank', x: -(COURTYARD_WALL_HALF_X + 0.28), y: 3.733, z: -11.2, yawRad: -Math.PI * 0.5, kind: 'wall', wallBacked: false },
    { id: 'wall-east-flank', x: COURTYARD_WALL_HALF_X + 0.28, y: 3.733, z: -11.2, yawRad: Math.PI * 0.5, kind: 'wall', wallBacked: false },
    { id: 'wall-north-w', x: -4.2, y: 3.733, z: COURTYARD_NORTH_WALL_Z - 0.28, yawRad: Math.PI, kind: 'wall', wallBacked: false },
    { id: 'wall-north-e', x: 4.2, y: 3.733, z: COURTYARD_NORTH_WALL_Z - 0.28, yawRad: Math.PI, kind: 'wall', wallBacked: false },
    { id: 'wall-south-gate-w', x: -6.5, y: 3.733, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall', wallBacked: false },
    { id: 'wall-south-gate-e', x: 6.5, y: 3.733, z: COURTYARD_SOUTH_WALL_Z + 0.28, yawRad: 0, kind: 'wall', wallBacked: false }
  );
  // Widened parterre limestone kerb lookout perches (`±7.60..±7.82m`, top `0.240m` -> `y = 0.243m`, toes flush & clear of hedge!)
  list.push(
    { id: 'kerb-nw', x: -7.68, y: 0.243, z: 12.6, yawRad: -Math.PI * 0.5, kind: 'kerb', wallBacked: false },
    { id: 'kerb-ne', x: 7.68, y: 0.243, z: 13.4, yawRad: Math.PI * 0.5, kind: 'kerb', wallBacked: false },
    { id: 'kerb-sw', x: -7.68, y: 0.243, z: 27.2, yawRad: -Math.PI * 0.5, kind: 'kerb', wallBacked: false },
    { id: 'kerb-se', x: 7.68, y: 0.243, z: 26.8, yawRad: Math.PI * 0.5, kind: 'kerb', wallBacked: false }
  );
  // 8 sunlit damp garden-soil worm-foraging patches spanning ALL 4 sides of the cathedral (ZERO stone walkways!)
  list.push(
    { id: 'soil-nw-lawn', x: -10.6, y: 0.0, z: 7.3, yawRad: -Math.PI * 0.35, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-ne-lawn', x: 10.6, y: 0.0, z: 7.3, yawRad: Math.PI * 0.35, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-west-flank', x: -19.25, y: 0.0, z: -7.6, yawRad: -Math.PI * 0.45, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-east-flank', x: 19.25, y: 0.0, z: -7.6, yawRad: Math.PI * 0.45, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-north-apse-w', x: -6.8, y: 0.0, z: -44.5, yawRad: Math.PI * 0.85, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-north-apse-e', x: 6.8, y: 0.0, z: -44.5, yawRad: -Math.PI * 0.85, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-west-south', x: -19.25, y: 0.0, z: 27.6, yawRad: -Math.PI * 0.55, kind: 'garden-soil', wallBacked: false },
    { id: 'soil-east-south', x: 19.25, y: 0.0, z: 28.2, yawRad: Math.PI * 0.55, kind: 'garden-soil', wallBacked: false }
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
  /** Smooth multi-waypoint Catmull-Rom scenic flight path (strictly wall-avoiding outside, vaulted nave inside). */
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
  /** Counts completed stops so every robin mixes exterior cathedral perches, interior tours, benches, fountain & worms. */
  stopsCompleted: number;
  /** Visible progress `[0..1]` of the wriggling earthworm being tugged from soil and eaten (`0` hidden). */
  wormVisible01: number;
  /** Deterministic tour selector rotating across Rose Window, Fountain Spire, Buttresses, North Apse & Parterres. */
  scenicTourCounter: number;
  /** True while this robin is currently inside the Great Hall interior nave. */
  isInsideCathedral: boolean;
  /** Active sequential interior tour stop (`0..4` into `CATHEDRAL_INTERIOR_PERCHES`), or `-1` outdoors. */
  interiorTourStep: number;
  /** Number of interior stops visited during the current interior tour (`0..5`) so every bird does all 5 stops. */
  interiorStopsVisited: number;
  /** Total completed interior cathedral tours so fair round-robin scheduling guarantees EVERY bird visits inside. */
  interiorToursCompleted: number;
  /** Tracks open-doorway transit so birds ONLY enter/leave when the oak door is open. */
  doorFlightStage: 'entering' | 'exiting' | null;
  /** Cooldown (seconds) before starting another 5-stop interior cathedral tour. */
  interiorTourCooldownSec: number;
  /** True while perched against a cathedral stone wall/ledge so the lookout camera frames the outward vista. */
  isWallBackedPerch: boolean;
  /** Settled target facing yaw (radians) of the active perch while landing/perched, or null while airborne. */
  perchTargetYawRad: number | null;
  /** Optional perched camera framing overrides carried from the active perch point. */
  perchCameraDistM?: number;
  perchCameraPitchRad?: number;
  perchLookDownOffsetY?: number;
}

/** Curated scenic abbey mid-flight viewpoints (generous open-air standoff strictly outside cathedral walls & spire!). */
const SCENIC_FLIGHT_CORRIDORS: readonly (readonly SongbirdWaypoint3D[])[] = [
  // 0: Grand South Rose Window & Twin Cathedral Towers Panorama
  [
    { x: -10.5, y: 10.0, z: 12.6 },
    { x: 0.0, y: 13.0, z: 12.2 },
    { x: 10.5, y: 9.8, z: 13.0 },
  ],
  // 1: Shimmering Stone Fountain Spire Spiral (sweeping around upper water jets framing the cathedral)
  [
    { x: -6.8, y: 5.6, z: 17.4 },
    { x: 0.0, y: 6.8, z: 27.0 },
    { x: 6.8, y: 5.4, z: 17.6 },
  ],
  // 2: West Flying Buttresses & Cotswold Valley Panorama (wide open sky clear of buttress pinnacles)
  [
    { x: -18.6, y: 9.2, z: 21.5 },
    { x: -19.0, y: 11.2, z: -8.0 },
    { x: -18.6, y: 8.8, z: -38.5 },
  ],
  // 3: East Flying Buttresses & Oak Woodland Glide
  [
    { x: 18.6, y: 9.2, z: 21.5 },
    { x: 19.0, y: 11.2, z: -8.0 },
    { x: 18.6, y: 8.8, z: -38.5 },
  ],
  // 4: Low Golden-Hour English Parterre Rose & Lavender Skim
  [
    { x: -11.4, y: 3.4, z: 13.5 },
    { x: -9.2, y: 3.8, z: 26.2 },
    { x: 9.2, y: 3.6, z: 25.8 },
  ],
];

/** Returns true if horizontal segment `(ax,az)->(bx,bz)` intersects 2D AABB `[minX,maxX] × [minZ,maxZ]`. */
function segmentIntersectsBox2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dz = bz - az;
  const clip = (p: number, q: number): boolean => {
    if (Math.abs(p) < 1e-8) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  return (
    clip(-dx, ax - minX) &&
    clip(dx, maxX - ax) &&
    clip(-dz, az - minZ) &&
    clip(dz, maxZ - az) &&
    t0 <= t1
  );
}

/**
 * Guaranteed exterior 3D cathedral perimeter router: inserts smooth open-airway corner points
 * around `CATHEDRAL_EXTERIOR_BIRD_ROUTE_AABB` so NO exterior flight segment ever cuts through
 * cathedral walls, flying buttresses, or pitched nave roofs!
 */
export function routeExteriorFlightWaypoints(
  a: SongbirdWaypoint3D,
  b: SongbirdWaypoint3D,
  cruiseAltY: number
): SongbirdWaypoint3D[] {
  const box = CATHEDRAL_EXTERIOR_BIRD_ROUTE_AABB;
  // Already soaring well above twin tower spires? Direct unobstructed sky arc!
  if (a.y >= box.maxY && b.y >= box.maxY) {
    return [b];
  }
  if (!segmentIntersectsBox2D(a.x, a.z, b.x, b.z, box.minX, box.maxX, box.minZ, box.maxZ)) {
    return [b];
  }

  // Four wide open-air perimeter corridor corners strictly clear of cathedral walls, buttresses & chase camera!
  const ring: readonly { x: number; z: number }[] = [
    { x: -18.8, z: 10.2 },   // 0: SW corner
    { x: 18.8, z: 10.2 },    // 1: SE corner
    { x: 18.8, z: -40.4 },   // 2: NE corner
    { x: -18.8, z: -40.4 },  // 3: NW corner
  ];

  // Pick shortest non-intersecting clockwise or counter-clockwise 1- or 2-corner skirt around cathedral
  const candidates: Array<Array<{ x: number; z: number }>> = [];
  for (let i = 0; i < 4; i++) {
    candidates.push([ring[i]]);
    candidates.push([ring[i], ring[(i + 1) % 4]]);
    candidates.push([ring[i], ring[(i + 3) % 4]]);
  }

  let bestChain: Array<{ x: number; z: number }> | null = null;
  let bestLen = Infinity;

  for (const chain of candidates) {
    let ok = true;
    let prevX = a.x;
    let prevZ = a.z;
    let len = 0;
    for (let k = 0; k < chain.length; k++) {
      const p = chain[k];
      if (segmentIntersectsBox2D(prevX, prevZ, p.x, p.z, box.minX, box.maxX, box.minZ, box.maxZ)) {
        ok = false;
        break;
      }
      len += Math.hypot(p.x - prevX, p.z - prevZ);
      prevX = p.x;
      prevZ = p.z;
    }
    if (!ok) continue;
    if (segmentIntersectsBox2D(prevX, prevZ, b.x, b.z, box.minX, box.maxX, box.minZ, box.maxZ)) {
      continue;
    }
    len += Math.hypot(b.x - prevX, b.z - prevZ);
    if (len < bestLen) {
      bestLen = len;
      bestChain = chain;
    }
  }

  if (bestChain) {
    const out: SongbirdWaypoint3D[] = [];
    for (let k = 0; k < bestChain.length; k++) {
      const frac = (k + 1) / (bestChain.length + 1);
      const yBase = a.y + (b.y - a.y) * frac;
      out.push({
        x: bestChain[k].x,
        y: Math.max(cruiseAltY, yBase + 1.4),
        z: bestChain[k].z,
      });
    }
    out.push(b);
    return out;
  }

  // Fallback high over-roof clearance if both endpoints sit right up against opposite towers
  return [
    { x: (a.x + b.x) * 0.5, y: Math.max(28.2, cruiseAltY), z: (a.z + b.z) * 0.5 },
    b,
  ];
}

/**
 * Hard per-frame 3D exterior masonry repulsion guard: guarantees no outdoor flying robin can ever
 * penetrate solid cathedral walls even under Catmull-Rom overshoot or mid-air bird separation!
 */
export function clampBirdOutsideCathedralWalls(
  x: number,
  y: number,
  z: number
): { x: number; y: number; z: number } {
  const c = CATHEDRAL_EXTERIOR_BIRD_CORE_AABB;
  if (x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ && y < c.maxY) {
    const dL = x - c.minX;
    const dR = c.maxX - x;
    const dN = z - c.minZ;
    const dS = c.maxZ - z;
    const dTop = c.maxY - y;
    const m = Math.min(dL, dR, dN, dS, dTop);
    if (m === dL) return { x: c.minX - 0.15, y, z };
    if (m === dR) return { x: c.maxX + 0.15, y, z };
    if (m === dN) return { x, y, z: c.minZ - 0.15 };
    if (m === dS) return { x, y, z: c.maxZ + 0.15 };
    return { x, y: c.maxY + 0.15, z };
  }
  return { x, y, z };
}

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

  // Allow smooth continuous touchdown all the way to `y = 0.0` on grass/garden-soil legs (eliminates 7-inch hover-drop!)
  const segFloorY = Math.min(0.18, p1.y, p2.y);
  const rawY = interp(p0.y, p1.y, p2.y, p3.y);

  return {
    x: interp(p0.x, p1.x, p2.x, p3.x),
    y: Math.max(segFloorY, rawY),
    z: interp(p0.z, p1.z, p2.z, p3.z),
  };
}

export function createCourtyardSongbirds(count: number): SongbirdAgentState[] {
  const out: SongbirdAgentState[] = [];
  // 8 distinct non-overlapping starting perches spanning ALL 4 sides of the cathedral & gardens!
  const findIdx = (id: string, fallback: number): number => {
    const idx = SONGBIRD_PERCHES.findIndex((p) => p.id === id);
    return idx >= 0 ? idx : fallback % SONGBIRD_PERCHES.length;
  };
  const startIndices = [
    findIdx('fountain-rim-0', 0),
    findIdx('bench-perch-fountain-nw', 4),
    findIdx('cath-rose-ledge', 11),
    findIdx('wall-east-flank', 19),
    findIdx('cath-apse-sill', 15),
    findIdx('soil-west-flank', 28),
    findIdx('cath-west-merlon', 12),
    findIdx('bench-perch-fountain-se', 7),
  ];
  const usedStart = new Set<number>();
  const usedCoords: Array<{ x: number; y: number; z: number }> = [];
  const pickUniqueStartIdx = (i: number): number => {
    const preferred = startIndices[i];
    if (preferred !== undefined && !usedStart.has(preferred)) {
      const p = SONGBIRD_PERCHES[preferred];
      if (usedCoords.every((c) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) >= 0.85)) {
        return preferred;
      }
    }
    for (let idx = 0; idx < SONGBIRD_PERCHES.length; idx++) {
      if (usedStart.has(idx)) continue;
      const p = SONGBIRD_PERCHES[idx];
      if (usedCoords.every((c) => Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) >= 0.85)) {
        return idx;
      }
    }
    for (let idx = 0; idx < SONGBIRD_PERCHES.length; idx++) {
      if (!usedStart.has(idx)) return idx;
    }
    return i % SONGBIRD_PERCHES.length;
  };
  for (let i = 0; i < count; i++) {
    const pIdx = pickUniqueStartIdx(i);
    usedStart.add(pIdx);
    const perch = SONGBIRD_PERCHES[pIdx];
    usedCoords.push({ x: perch.x, y: perch.y, z: perch.z });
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
      // Generous unhurried perched dwell (`10.0–14.8s`) so viewers enjoy tranquil views before takeoff!
      stateDurationSec: perch.kind === 'garden-soil' ? 1.8 : 10.0 + (i % 4) * 1.6,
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
      isInsideCathedral: false,
      interiorTourStep: -1,
      interiorStopsVisited: 0,
      interiorToursCompleted: 0,
      doorFlightStage: null,
      // Staggered short initial cooldowns so every bird gets a turn inside the open Great Hall!
      interiorTourCooldownSec: i === 0 ? 0 : i === 1 ? 6 : 10 + i * 4,
      isWallBackedPerch: Boolean(perch.wallBacked),
      perchTargetYawRad: perch.yawRad,
      perchCameraDistM: perch.perchCameraDistM,
      perchCameraPitchRad: perch.perchCameraPitchRad,
      perchLookDownOffsetY: perch.perchLookDownOffsetY,
    });
  }
  return out;
}

const SONGBIRD_MIN_PERCH_SEPARATION_M = 0.85;

function isOutdoorPerchClaimedByOther(other: SongbirdAgentState): boolean {
  // Include birds actively exiting the cathedral (`doorFlightStage === 'exiting'`): their `isInsideCathedral`
  // remains true until crossing the doorway, yet they have ALREADY reserved `other.perchIdx`!
  return !other.isInsideCathedral || other.doorFlightStage === 'exiting';
}

function isPerchPositionConflicted(
  px: number,
  py: number,
  pz: number,
  self: SongbirdAgentState,
  allBirds: readonly SongbirdAgentState[] | undefined,
  perchIdx: number,
  isInterior: boolean
): boolean {
  if (!allBirds) return false;
  for (let i = 0; i < allBirds.length; i++) {
    const o = allBirds[i];
    if (o.id === self.id) continue;
    if (isInterior) {
      const oInsideOrEntering =
        (o.isInsideCathedral || o.doorFlightStage === 'entering') && o.doorFlightStage !== 'exiting';
      if (oInsideOrEntering && o.interiorTourStep >= 0 && o.interiorTourStep === perchIdx) {
        return true;
      }
    } else if (isOutdoorPerchClaimedByOther(o) && o.doorFlightStage !== 'entering' && o.perchIdx === perchIdx) {
      return true;
    }
    // Check 3D proximity to any perched/landing bird OR any airborne bird's target touchdown point!
    if (o.state !== 'fly' && o.state !== 'takeoff') {
      if (Math.hypot(o.x - px, o.y - py, o.z - pz) < SONGBIRD_MIN_PERCH_SEPARATION_M) {
        return true;
      }
    } else if (
      Math.hypot(o.flightEndX - px, o.flightEndY - py, o.flightEndZ - pz) <
      SONGBIRD_MIN_PERCH_SEPARATION_M
    ) {
      return true;
    }
  }
  return false;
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
      const o = allBirds[i];
      if (o.id !== b.id && isOutdoorPerchClaimedByOther(o)) {
        occupied.add(o.perchIdx);
      }
    }
  }

  const isClear = (idx: number): boolean => {
    if (idx === b.perchIdx || occupied.has(idx)) return false;
    const cand = SONGBIRD_PERCHES[idx];
    return !isPerchPositionConflicted(cand.x, cand.y, cand.z, b, allBirds, idx, false);
  };

  const total = SONGBIRD_PERCHES.length;
  const startStep = (b.perchIdx + 3 + birdIndex * 2 + b.stopsCompleted) % total;

  if (preferKind) {
    for (let offset = 0; offset < total; offset++) {
      const idx = (startStep + offset) % total;
      if (!isClear(idx)) continue;
      if (SONGBIRD_PERCHES[idx].kind === preferKind) return idx;
    }
  }

  let fallbackIdx = -1;
  for (let offset = 0; offset < total; offset++) {
    const idx = (startStep + offset) % total;
    if (!isClear(idx)) continue;
    if (fallbackIdx < 0) fallbackIdx = idx;
    const cand = SONGBIRD_PERCHES[idx];
    if (Math.hypot(cand.x - b.x, cand.z - b.z) >= 6.5) {
      return idx;
    }
  }
  if (fallbackIdx >= 0) return fallbackIdx;

  // Last-resort scan ignoring `idx === b.perchIdx` if somehow every other perch were occupied
  for (let offset = 0; offset < total; offset++) {
    const idx = (startStep + offset) % total;
    if (!occupied.has(idx)) return idx;
  }
  return (b.perchIdx + 1) % total;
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
  if (b.interiorTourCooldownSec > 0) {
    b.interiorTourCooldownSec = Math.max(0, b.interiorTourCooldownSec - dt);
  }

  const doorOpen = (odysseus.doorOpen01 ?? 0) >= ENTRANCE_DOOR_OPEN_PASS_MIN_01;
  const passBounds = getEntranceDoorPassBoundsX(odysseus.doorLeaf ?? 'left');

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

  const commitWaypointsAndTakeoff = (pts: SongbirdWaypoint3D[], speedMps = 3.05, skipTakeoff = false) => {
    b.flightWaypoints = pts;
    b.flightStartX = pts[0].x;
    b.flightStartY = pts[0].y;
    b.flightStartZ = pts[0].z;
    const endPt = pts[pts.length - 1];
    b.flightEndX = endPt.x;
    b.flightEndY = endPt.y;
    b.flightEndZ = endPt.z;
    let pathLenM = 0;
    for (let i = 1; i < pts.length; i++) {
      pathLenM += Math.hypot(
        pts[i].x - pts[i - 1].x,
        pts[i].y - pts[i - 1].y,
        pts[i].z - pts[i - 1].z
      );
    }
    const mid = pts[Math.floor(pts.length * 0.5)];
    b.flightCtrlX = mid.x;
    b.flightCtrlY = mid.y;
    b.flightCtrlZ = mid.z;
    b.flightDurationSec = clampNum(pathLenM / speedMps, 2.8, 16.5);
    b.flightElapsedSec = 0;
    if (pts.length > 1) {
      b.yawRad = yawFacing(b.x, b.z, pts[1].x, pts[1].z);
    }
    if (skipTakeoff) {
      setMode('fly', 'Fly', b.flightDurationSec);
    } else {
      setMode('takeoff', 'TakeOff', 0.45);
    }
  };

  const computeOutwardStandoff = (p: SongbirdPerchPoint, distM: number, liftY: number): SongbirdWaypoint3D => ({
    x: p.x - Math.sin(p.yawRad) * distM,
    y: Math.max(p.y + liftY, 2.2),
    z: p.z - Math.cos(p.yawRad) * distM,
  });

  const launchToOutdoorPerch = (nextIdx: number, forceScenicTour = false, skipTakeoff = false) => {
    const curPerch = SONGBIRD_PERCHES[b.perchIdx];
    const dest = SONGBIRD_PERCHES[nextIdx];
    b.perchIdx = nextIdx;
    b.isInsideCathedral = false;
    b.interiorTourStep = -1;
    b.interiorStopsVisited = 0;
    b.doorFlightStage = null;
    b.isWallBackedPerch = false;
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;

    const altSep = (birdIndex % 3) * 0.85;
    const isStartCathedral = curPerch?.kind === 'cathedral-exterior';
    const isDestCathedral = dest.kind === 'cathedral-exterior';

    // Pull smoothly OUTWARD well clear of cathedral stone walls (`3.8m`) on takeoff AND approach so
    // airborne chase views stay sweeping and cinematic instead of scraping close-up masonry!
    const climbPt: SongbirdWaypoint3D = isStartCathedral
      ? computeOutwardStandoff(curPerch, 3.8, 2.0)
      : {
          x: b.x + (dest.x - b.x) * 0.14,
          y: Math.max(b.y + 2.4, 3.6) + altSep * 0.35,
          z: b.z + (dest.z - b.z) * 0.14,
        };
    // Shallow gentle glide-in onto grass/garden-soil patches (`y = 0.72m`) prevents steep dives or sudden drops!
    const approachPt: SongbirdWaypoint3D = isDestCathedral
      ? computeOutwardStandoff(dest, 3.6, 1.8)
      : dest.kind === 'garden-soil'
        ? {
            x: dest.x - Math.sin(dest.yawRad) * 2.1,
            y: 0.72,
            z: dest.z - Math.cos(dest.yawRad) * 2.1,
          }
        : {
            x: dest.x - Math.sin(dest.yawRad) * 1.65,
            y: Math.max(dest.y + 1.5, 2.1),
            z: dest.z - Math.cos(dest.yawRad) * 1.65,
          };

    const rawChain: SongbirdWaypoint3D[] = [{ x: b.x, y: b.y + (skipTakeoff ? 0 : 0.32), z: b.z }, climbPt];
    const useScenicTour = !skipTakeoff && (forceScenicTour || b.scenicTourCounter % 2 === 0);
    const tourIdx = (b.scenicTourCounter + birdIndex) % SCENIC_FLIGHT_CORRIDORS.length;
    b.scenicTourCounter += 1;

    const cruiseAltY = Math.max(climbPt.y, approachPt.y, 6.4) + altSep;
    if (useScenicTour) {
      const corridor = SCENIC_FLIGHT_CORRIDORS[tourIdx];
      const dFirst = Math.hypot(corridor[0].x - climbPt.x, corridor[0].z - climbPt.z);
      const dLast = Math.hypot(
        corridor[corridor.length - 1].x - climbPt.x,
        corridor[corridor.length - 1].z - climbPt.z
      );
      const ordered = dLast < dFirst ? [...corridor].reverse() : corridor;
      let cursor = climbPt;
      for (let i = 0; i < ordered.length; i++) {
        const targetPt = { x: ordered[i].x, y: ordered[i].y + altSep, z: ordered[i].z };
        const leg = routeExteriorFlightWaypoints(cursor, targetPt, cruiseAltY);
        rawChain.push(...leg);
        cursor = targetPt;
      }
      rawChain.push(...routeExteriorFlightWaypoints(cursor, approachPt, cruiseAltY));
    } else {
      rawChain.push(...routeExteriorFlightWaypoints(climbPt, approachPt, cruiseAltY));
    }
    rawChain.push({ x: dest.x, y: dest.y, z: dest.z });
    commitWaypointsAndTakeoff(rawChain, 2.95, skipTakeoff);
  };

  /** Picks an unoccupied interior stop (preferring `preferredStep`) so concurrent indoor robins never overlap! */
  const pickUnoccupiedInteriorStep = (preferredStep: number): number => {
    const total = CATHEDRAL_INTERIOR_PERCHES.length;
    const occupied = new Set<number>();
    if (allBirds) {
      for (let i = 0; i < allBirds.length; i++) {
        const o = allBirds[i];
        if (o.id !== b.id && (o.isInsideCathedral || o.doorFlightStage === 'entering') && o.interiorTourStep >= 0) {
          occupied.add(o.interiorTourStep % total);
        }
      }
    }
    for (let off = 0; off < total; off++) {
      const cand = (preferredStep + off) % total;
      if (occupied.has(cand)) continue;
      const p = CATHEDRAL_INTERIOR_PERCHES[cand];
      if (!isPerchPositionConflicted(p.x, p.y, p.z, b, allBirds, cand, true)) {
        return cand;
      }
    }
    for (let off = 0; off < total; off++) {
      const cand = (preferredStep + off) % total;
      if (!occupied.has(cand)) return cand;
    }
    return preferredStep % total;
  };

  /** Launches robin IN through the OPEN oak entrance door to begin its 5-stop Cathedral Interior Tour! */
  const launchIntoCathedralTour = () => {
    const curPerch = SONGBIRD_PERCHES[b.perchIdx];
    const startStep = pickUnoccupiedInteriorStep(0);
    const firstStop = CATHEDRAL_INTERIOR_PERCHES[startStep];
    b.interiorTourStep = startStep;
    b.interiorStopsVisited = 0;
    b.doorFlightStage = 'entering';
    b.isWallBackedPerch = false;
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;

    const startPt: SongbirdWaypoint3D = { x: b.x, y: b.y + 0.32, z: b.z };
    const climbPt: SongbirdWaypoint3D =
      curPerch?.kind === 'cathedral-exterior'
        ? computeOutwardStandoff(curPerch, 3.8, 1.8)
        : { x: b.x, y: Math.max(b.y + 2.2, 3.4), z: b.z };
    const outerAlign: SongbirdWaypoint3D = { x: passBounds.centerX, y: 2.65, z: 9.2 };

    const pts: SongbirdWaypoint3D[] = [startPt, climbPt];
    pts.push(...routeExteriorFlightWaypoints(climbPt, outerAlign, 6.4));
    // Glide cleanly straight through the open oak doorway (`z = 5.25 -> 3.60 -> 1.30`), then sweep up into the nave!
    pts.push(
      { x: passBounds.centerX, y: 2.44, z: 5.25 },
      { x: passBounds.centerX, y: 2.38, z: 3.60 },
      { x: passBounds.centerX, y: 2.58, z: 1.30 },
      { x: 0.0, y: 6.4, z: -4.2 },
      {
        x: clampNum(firstStop.x - Math.sin(firstStop.yawRad) * 1.6, -6.0, 6.0),
        y: clampNum(firstStop.y + 1.2, 3.2, 15.6),
        z: clampNum(firstStop.z - Math.cos(firstStop.yawRad) * 1.6, -33.0, 0.8),
      },
      { x: firstStop.x, y: firstStop.y, z: firstStop.z }
    );
    commitWaypointsAndTakeoff(pts, 2.85, false);
  };

  /**
   * Launches robin cleanly between sequential interior cathedral stops (`0 -> 1 -> 2 -> 3 -> 4`).
   * Includes two unhurried, admiring 2nd-level Scholar Promenade swoops (`1.95 m/s`) gliding right past
   * ALL 16 illuminated stained-glass scientist windows (`|x| = 12.04 m, y = 8.94..12.10 m`):
   *   • `nextStep === 2` (Chandelier -> Mendel): glides slowly north down the full EAST scholar gallery (all 8 East scientists!)
   *   • `nextStep === 3` (Mendel -> Apse Altar): glides slowly north down the full WEST scholar gallery (all 8 West scientists!)
   */
  const launchToInteriorStop = (nextStepRaw: number, skipTakeoff = false) => {
    const nextStep = pickUnoccupiedInteriorStep(nextStepRaw);
    const dest = CATHEDRAL_INTERIOR_PERCHES[nextStep];
    b.interiorTourStep = nextStep;
    b.isInsideCathedral = true;
    b.doorFlightStage = null;
    b.isWallBackedPerch = false;
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;

    const startPt: SongbirdWaypoint3D = { x: b.x, y: b.y + (skipTakeoff ? 0 : 0.28), z: b.z };
    const approachIn: SongbirdWaypoint3D = {
      x: clampNum(dest.x - Math.sin(dest.yawRad) * 1.45, -6.2, 6.2),
      y: clampNum(dest.y + 1.25, 3.2, 15.8),
      z: clampNum(dest.z - Math.cos(dest.yawRad) * 1.45, -33.2, 0.8),
    };

    // Dedicated slow Scholar Stained-Glass Gallery Swoops (100% clear of 3.32m × 3.95m bay passage arches at |x|=10.0, y=8.4..12.35!)
    if (nextStep === 2) {
      const pts: SongbirdWaypoint3D[] = [
        startPt,
        { x: 5.2, y: 10.35, z: -11.4 },
        { x: 7.55, y: 10.52, z: -11.4 },   // Cleanly through Bay 0 East Gallery Archway
        { x: 9.85, y: 10.55, z: -10.15 },  // Bay 0 East Scientist #1
        { x: 9.92, y: 10.44, z: -12.80 },  // Bay 0 East Scientist #2
        { x: 9.82, y: 10.52, z: -16.42 },  // Bay 1 East Scientist #3
        { x: 9.92, y: 10.44, z: -19.18 },  // Bay 1 East Scientist #4
        { x: 9.82, y: 10.52, z: -22.82 },  // Bay 2 East Scientist #5
        { x: 9.92, y: 10.46, z: -25.58 },  // Bay 2 East Scientist #6
        { x: 9.84, y: 10.48, z: -29.22 },  // Bay 3 East Scientist #7
        { x: 9.88, y: 10.45, z: -31.65 },  // Bay 3 East Scientist #8
        { x: 7.45, y: 10.38, z: -30.60 },  // Curve cleanly back into Nave through Bay 3 East Archway
        { x: 4.55, y: 7.35, z: -25.10 },
        approachIn,
        { x: dest.x, y: dest.y, z: dest.z },
      ];
      commitWaypointsAndTakeoff(pts, 1.95, skipTakeoff);
      return;
    }

    if (nextStep === 3) {
      const pts: SongbirdWaypoint3D[] = [
        startPt,
        { x: -1.4, y: 7.6, z: -15.4 },
        { x: -4.8, y: 10.25, z: -11.4 },
        { x: -7.55, y: 10.52, z: -11.4 },  // Cleanly through Bay 0 West Gallery Archway
        { x: -9.85, y: 10.55, z: -10.15 }, // Bay 0 West Scientist #1
        { x: -9.92, y: 10.44, z: -12.80 }, // Bay 0 West Scientist #2
        { x: -9.82, y: 10.52, z: -16.42 }, // Bay 1 West Scientist #3
        { x: -9.92, y: 10.44, z: -19.18 }, // Bay 1 West Scientist #4
        { x: -9.82, y: 10.52, z: -22.82 }, // Bay 2 West Scientist #5
        { x: -9.92, y: 10.46, z: -25.58 }, // Bay 2 West Scientist #6
        { x: -9.84, y: 10.48, z: -29.22 }, // Bay 3 West Scientist #7
        { x: -9.88, y: 10.45, z: -31.65 }, // Bay 3 West Scientist #8
        { x: -7.45, y: 10.35, z: -30.60 }, // Curve cleanly back into Nave through Bay 3 West Archway
        { x: -3.25, y: 6.10, z: -31.00 },
        approachIn,
        { x: dest.x, y: dest.y, z: dest.z },
      ];
      commitWaypointsAndTakeoff(pts, 1.95, skipTakeoff);
      return;
    }

    // Curated vaulted nave scenic midpoints keeping 100% inside `[x: -6.2..6.2, y: 2.8..16.2, z: -33.2..1.2]`!
    const midAirByStep: readonly SongbirdWaypoint3D[] = [
      { x: 0.0, y: 11.4, z: -5.2 },    // -> Stop 0 (South Rose Mezzanine)
      { x: 0.4, y: 11.2, z: -6.8 },    // -> Stop 1 (East Chandelier Upper Ring — clear open nave approach!)
      { x: 0.4, y: 6.4, z: -15.6 },    // -> Stop 2 (fallback)
      { x: -1.6, y: 5.4, z: -26.8 },   // -> Stop 3 (fallback)
      { x: -1.2, y: 6.8, z: -29.2 },   // -> Stop 4 (North Apse Stained-Glass Cornice Sill)
    ];
    const clearOut: SongbirdWaypoint3D = {
      x: clampNum(b.x - Math.sin(b.yawRad) * 1.4, -6.2, 6.2),
      y: clampNum(b.y + 1.5, 3.0, 15.8),
      z: clampNum(b.z - Math.cos(b.yawRad) * 1.4, -33.0, 0.8),
    };
    const pts: SongbirdWaypoint3D[] = [
      startPt,
      clearOut,
      midAirByStep[nextStep],
      approachIn,
      { x: dest.x, y: dest.y, z: dest.z },
    ];
    commitWaypointsAndTakeoff(pts, 2.55, skipTakeoff);
  };

  /** Launches robin cleanly OUT of the Great Hall through the OPEN oak entrance door to an outdoor perch! */
  const launchExitCathedralTour = () => {
    const outIdx = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds, 'fountain');
    const dest = SONGBIRD_PERCHES[outIdx];
    b.perchIdx = outIdx;
    b.doorFlightStage = 'exiting';
    b.isWallBackedPerch = false;
    b.interiorToursCompleted += 1;
    b.interiorStopsVisited = 0;
    b.interiorTourCooldownSec = 28 + (birdIndex % 4) * 6;
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;

    const approachOut: SongbirdWaypoint3D = {
      x: dest.x - Math.sin(dest.yawRad) * 1.65,
      y: dest.kind === 'garden-soil' ? 0.72 : Math.max(dest.y + 1.6, 2.2),
      z: dest.z - Math.cos(dest.yawRad) * 1.65,
    };
    const outerClear: SongbirdWaypoint3D = { x: passBounds.centerX, y: 3.6, z: 9.6 };
    const pts: SongbirdWaypoint3D[] = [
      { x: b.x, y: b.y + 0.28, z: b.z },
      { x: 0.2, y: 8.4, z: -26.0 },
      { x: -1.4, y: 8.6, z: -9.8 },
      { x: passBounds.centerX, y: 2.75, z: 1.10 },
      { x: passBounds.centerX, y: 2.42, z: 3.60 },
      { x: passBounds.centerX, y: 2.60, z: 5.55 },
      outerClear,
      ...routeExteriorFlightWaypoints(outerClear, approachOut, 6.2),
      { x: dest.x, y: dest.y, z: dest.z },
    ];
    commitWaypointsAndTakeoff(pts, 2.95, false);
  };

  if (b.state === 'takeoff') {
    b.isWallBackedPerch = false;
    b.perchTargetYawRad = null;
    b.perchCameraDistM = undefined;
    b.perchCameraPitchRad = undefined;
    b.perchLookDownOffsetY = undefined;
    // Spring cleanly UPWARD and OUTWARD away from walls/ledges/chandeliers during the 0.45s TakeOff clip
    // so the robin clears stone surfaces immediately and the follow camera never clips into it!
    b.y += 0.64 * dt;
    if (b.flightWaypoints.length > 1) {
      const nextPt = b.flightWaypoints[1];
      const hdx = nextPt.x - b.x;
      const hdz = nextPt.z - b.z;
      const hDist = Math.hypot(hdx, hdz);
      if (hDist > 0.15) {
        const horizStep = Math.min(hDist * 0.45, 0.78 * dt);
        b.x += (hdx / hDist) * horizStep;
        b.z += (hdz / hDist) * horizStep;
      }
    }
    b.pitchRad = 0.24;
    b.listenTiltRad = 0;
    if (b.stateTimerSec >= 0.45) {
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
    b.isWallBackedPerch = false;
    b.perchTargetYawRad = null;
    b.perchCameraDistM = undefined;
    b.perchCameraPitchRad = undefined;
    b.perchLookDownOffsetY = undefined;
    // STRICT DOOR-OPEN SAFETY ABORT: if the player shuts the oak door while a bird is approaching it, abort cleanly!
    if (b.doorFlightStage === 'entering' && !doorOpen && b.z > 4.05) {
      const safeOut = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds, 'fountain');
      launchToOutdoorPerch(safeOut, false, true);
      return;
    }
    if (b.doorFlightStage === 'exiting' && !doorOpen && b.z < 3.15) {
      b.interiorToursCompleted = Math.max(0, b.interiorToursCompleted - 1);
      launchToInteriorStop(0, true);
      return;
    }

    b.flightElapsedSec += dt;
    const rawT = clampNum(b.flightElapsedSec / Math.max(0.5, b.flightDurationSec), 0, 1);
    const smoothT = rawT * rawT * (3 - 2 * rawT);
    const t = rawT * 0.55 + smoothT * 0.45;
    const sampled = evalCatmullRomWaypoint(b.flightWaypoints, t);
    let nx = sampled.x;
    let ny = sampled.y;
    let nz = sampled.z;

    // Update inside/outside flag cleanly right at the open doorway threshold (`z = 3.60m`)!
    if (b.doorFlightStage === 'entering' && nz <= 3.60) {
      b.isInsideCathedral = true;
    } else if (b.doorFlightStage === 'exiting' && nz >= 4.20) {
      b.isInsideCathedral = false;
      b.interiorTourStep = -1;
    }

    // Active 3D mid-air anti-overlap separation so flying robins NEVER pass through each other!
    if (allBirds && rawT > 0.05 && rawT < 0.94 && b.doorFlightStage === null) {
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

    // Hard 3D cathedral exterior wall guard: strictly keeps outdoor flights outside solid cathedral masonry!
    if (!b.isInsideCathedral && b.doorFlightStage === null) {
      const guarded = clampBirdOutsideCathedralWalls(nx, ny, nz);
      nx = guarded.x;
      ny = guarded.y;
      nz = guarded.z;
    } else if (b.isInsideCathedral && b.doorFlightStage === null) {
      // Keep interior flights strictly inside open stone walls & under the ribbed ceiling vault,
      // widening cleanly into the 2nd-level East & West Scholar Galleries (`|x| <= 11.15m`)
      // while robins swoop slowly past all 16 illuminated stained-glass scientist windows!
      const inUpperGallery = ny >= 8.75 && ny <= 12.15 && nz <= -8.2 && nz >= -33.6;
      const maxAbsX = inUpperGallery ? 11.15 : 7.45;
      nx = clampNum(nx, -maxAbsX, maxAbsX);
      ny = clampNum(ny, 1.8, 16.8);
      nz = clampNum(nz, -34.65, 1.5);
    }

    const vx = nx - b.x;
    const vy = ny - b.y;
    const vz = nz - b.z;
    const hSpeed = Math.hypot(vx, vz);
    if (hSpeed > 1e-4) {
      const targetYaw = Math.atan2(-vx, -vz);
      const yawDelta = wrapAngleRad(targetYaw - b.yawRad);
      // Silky gliding turn damping (`5.2` vs old jerky `8.2`) keeps airborne chase framing rock-steady!
      b.yawRad = dampAngle(b.yawRad, targetYaw, 5.2, dt);
      b.bankRad = clampNum(-yawDelta * 1.25, -0.40, 0.40);
      b.pitchRad = clampNum(Math.atan2(vy, hSpeed), -0.38, 0.38);
    }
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
      const landingInside =
        b.doorFlightStage === 'entering'
          ? true
          : b.doorFlightStage === 'exiting'
            ? false
            : b.isInsideCathedral;
      const landingIdx = landingInside
        ? b.interiorTourStep % CATHEDRAL_INTERIOR_PERCHES.length
        : b.perchIdx;
      const landingPerch = landingInside
        ? CATHEDRAL_INTERIOR_PERCHES[Math.max(0, landingIdx)]
        : SONGBIRD_PERCHES[b.perchIdx];

      // Hard touchdown anti-overlap guard: if another bird is already perched, landing, or within
      // `0.85 m` of this landing perch, smoothly wave off in mid-air to an unoccupied perch!
      if (
        landingPerch &&
        isPerchPositionConflicted(
          landingPerch.x,
          landingPerch.y,
          landingPerch.z,
          b,
          allBirds,
          Math.max(0, landingIdx),
          landingInside
        )
      ) {
        if (landingInside) {
          b.isInsideCathedral = true;
          b.doorFlightStage = null;
          launchToInteriorStop((Math.max(0, b.interiorTourStep) + 1) % CATHEDRAL_INTERIOR_PERCHES.length, true);
        } else {
          b.isInsideCathedral = false;
          b.interiorTourStep = -1;
          b.doorFlightStage = null;
          const altIdx = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds);
          launchToOutdoorPerch(altIdx, false, true);
        }
        return;
      }

      if (b.doorFlightStage === 'entering') {
        b.isInsideCathedral = true;
        b.doorFlightStage = null;
      } else if (b.doorFlightStage === 'exiting') {
        b.isInsideCathedral = false;
        b.interiorTourStep = -1;
        b.doorFlightStage = null;
      }
      setMode('land', 'Land', 0.50);
    }
    return;
  }

  const activePerch: SongbirdPerchPoint =
    b.isInsideCathedral && b.interiorTourStep >= 0
      ? CATHEDRAL_INTERIOR_PERCHES[b.interiorTourStep % CATHEDRAL_INTERIOR_PERCHES.length]
      : SONGBIRD_PERCHES[b.perchIdx];
  b.isWallBackedPerch = Boolean(activePerch.wallBacked);
  b.perchTargetYawRad = activePerch.yawRad;
  b.perchCameraDistM = activePerch.perchCameraDistM;
  b.perchCameraPitchRad = activePerch.perchCameraPitchRad;
  b.perchLookDownOffsetY = activePerch.perchLookDownOffsetY;

  if (b.state === 'land') {
    b.x = activePerch.x;
    b.y = activePerch.y;
    b.z = activePerch.z;
    b.yawRad = dampAngle(b.yawRad, activePerch.yawRad, 7, dt);
    b.bankRad = 0;
    b.pitchRad = 0;
    b.listenTiltRad = 0;
    if (b.stateTimerSec >= 0.50) {
      b.stopsCompleted += 1;
      if (b.isInsideCathedral) {
        b.interiorStopsVisited += 1;
        // Generous tranquil 11.5–13.0 s view at each of the 5 interior cathedral overlooks!
        setMode('perched-idle', 'PerchedIdle', 11.5 + (b.interiorTourStep % 2) * 1.5);
      } else if (activePerch.kind === 'garden-soil') {
        setMode('forage-listen', 'ListenTilt', 1.80);
      } else {
        // Unhurried 10.0–15.4 s outdoor scenic dwell so viewers can pan & admire each location!
        setMode('perched-idle', 'PerchedIdle', 10.0 + ((birdIndex + b.stopsCompleted) % 4) * 1.8);
      }
    }
    return;
  }

  // Interior Cathedral Sequential 5-Stop Tour Behavior
  if (b.isInsideCathedral) {
    b.wormVisible01 = 0;
    b.listenTiltRad = 0;
    if (b.state === 'peck') {
      if (b.stateTimerSec >= 1.40) {
        setMode('perched-idle', 'PerchedIdle', 7.0);
      }
      return;
    }
    if (b.stateTimerSec >= b.stateDurationSec) {
      if (b.interiorStopsVisited < CATHEDRAL_INTERIOR_PERCHES.length) {
        // Proceed sequentially through all 5 scenic interior cathedral overlooks!
        launchToInteriorStop((b.interiorTourStep + 1) % CATHEDRAL_INTERIOR_PERCHES.length);
      } else if (doorOpen) {
        // Completed all 5 stops AND oak door is OPEN -> fly gracefully back out to the sunlit courtyard!
        launchExitCathedralTour();
      } else {
        // Door is CLOSED -> NEVER clip through closed doors; peacefully continue touring indoors
        // while keeping `interiorStopsVisited >= 5` so the robin exits promptly once the door reopens!
        launchToInteriorStop((b.interiorTourStep + 1) % CATHEDRAL_INTERIOR_PERCHES.length);
      }
    }
    return;
  }

  // Outdoor ground / perch behaviors
  const curPerch = activePerch;
  const distToOd = Math.hypot(odysseus.x - b.x, odysseus.z - b.z);
  const onSeatedBench =
    Boolean(odysseus.seatedBenchId) && curPerch.benchId === odysseus.seatedBenchId;
  const spooked =
    !onSeatedBench && !odysseus.seatedBenchId && distToOd < 2.25 && odysseus.speedMps > 0.65;

  if (spooked) {
    const nextIdx = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds);
    launchToOutdoorPerch(nextIdx, true);
    return;
  }

  // Garden Earthworm Foraging Journey (`ListenTilt` 1.80s -> `TugWorm` 2.40s -> `EatWorm` 2.20s -> `PerchedIdle`)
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
    b.pitchRad = 0;
    b.listenTiltRad = 0;
    b.wormVisible01 = b.stateTimerSec < 1.122 ? clampNum(1 - b.stateTimerSec / 1.122, 0, 1) : 0;
    if (b.stateTimerSec >= b.stateDurationSec) {
      b.wormVisible01 = 0;
      setMode('perched-idle', 'PerchedIdle', 6.0);
    }
    return;
  }

  if (b.state === 'peck') {
    b.wormVisible01 = 0;
    if (b.stateTimerSec >= 1.40) {
      setMode('perched-idle', 'PerchedIdle', 7.5);
    }
    return;
  }

  b.wormVisible01 = 0;

  // Curious robin #0 loves fluttering over to the far end of Odysseus's bench when he sits quietly!
  if (
    birdIndex === 0 &&
    odysseus.seatedBenchId &&
    !onSeatedBench &&
    b.stateTimerSec >= 2.8
  ) {
    const benchPerchIdx = SONGBIRD_PERCHES.findIndex(
      (p) => p.benchId === odysseus.seatedBenchId
    );
    const benchPerch = benchPerchIdx >= 0 ? SONGBIRD_PERCHES[benchPerchIdx] : null;
    const benchOccupied =
      benchPerch !== null &&
      isPerchPositionConflicted(benchPerch.x, benchPerch.y, benchPerch.z, b, allBirds, benchPerchIdx, false);
    if (benchPerchIdx >= 0 && !benchOccupied) {
      launchToOutdoorPerch(benchPerchIdx, false);
      return;
    }
  }

  if (b.stateTimerSec >= b.stateDurationSec) {
    // STRICTLY DOOR-OPEN GATED & FAIR ROUND-ROBIN: up to 2 robins tour indoors concurrently,
    // strictly prioritizing birds with the fewest completed interior tours so EVERY bird visits inside!
    let birdsInsideCount = 0;
    let minToursCompleted = b.interiorToursCompleted;
    if (allBirds) {
      for (let i = 0; i < allBirds.length; i++) {
        const other = allBirds[i];
        if (other.isInsideCathedral || other.doorFlightStage === 'entering') {
          birdsInsideCount += 1;
        }
        if (other.interiorToursCompleted < minToursCompleted) {
          minToursCompleted = other.interiorToursCompleted;
        }
      }
    }
    if (
      doorOpen &&
      birdsInsideCount < 2 &&
      b.interiorTourCooldownSec <= 0 &&
      b.stopsCompleted >= 1 &&
      b.interiorToursCompleted <= minToursCompleted
    ) {
      launchIntoCathedralTour();
      return;
    }

    if ((curPerch.kind === 'fountain' || curPerch.kind === 'kerb') && Math.floor(b.clipTimeSec + birdIndex) % 3 === 0) {
      setMode('peck', 'Peck', 1.40);
    } else if (curPerch.kind === 'garden-soil') {
      // Finished eating worm -> swoop up to a majestic exterior cathedral ledge or fountain!
      const nextIdx = pickExclusiveSongbirdPerchIdx(
        b,
        birdIndex,
        allBirds,
        birdIndex % 2 === 0 ? 'cathedral-exterior' : 'fountain'
      );
      launchToOutdoorPerch(nextIdx, true);
    } else {
      // Rotate organically among Exterior Cathedral Ledges, Garden Soil worm foraging, Walls & Benches!
      const roll = (b.stopsCompleted + birdIndex) % 3;
      const preferKind: SongbirdPerchPoint['kind'] | undefined =
        roll === 0 ? 'cathedral-exterior' : roll === 1 ? 'garden-soil' : undefined;
      const nextIdx = pickExclusiveSongbirdPerchIdx(b, birdIndex, allBirds, preferKind);
      launchToOutdoorPerch(nextIdx);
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
  | 'east-flank-meadow'
  | 'west-flank-meadow'
  | 'north-apse-meadow'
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
  /** Included on Mobile/Tablet tiers (`true` renders core rabbit foraging clusters on all 4 sides). */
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
 * inside open grass meadow lawns across ALL 4 SIDES of the cathedral — strictly clear of stone flagstones,
 * gravel walkways, benches, buttresses, and tree rings!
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

  // Zone 3: East Cathedral Flank Sunlit Lawn (`x in [18.5..20.2], z in [-13.4..-0.4]`)
  { id: 'ef-clover-1', kind: 'clover', zone: 'east-flank-meadow', x: 19.35, z: -2.2, radiusM: 0.36, yawRad: 0.8, scale: 1.06, mobileKeep: true },
  { id: 'ef-chamomile-1', kind: 'chamomile', zone: 'east-flank-meadow', x: 19.25, z: -4.8, radiusM: 0.38, yawRad: 2.2, scale: 1.02, mobileKeep: true },
  { id: 'ef-dandelion-1', kind: 'dandelion', zone: 'east-flank-meadow', x: 19.45, z: -7.6, radiusM: 0.32, yawRad: 3.7, scale: 1.04, mobileKeep: true },
  { id: 'ef-calendula-1', kind: 'calendula', zone: 'east-flank-meadow', x: 19.25, z: -10.2, radiusM: 0.36, yawRad: 5.0, scale: 0.98, mobileKeep: true },
  { id: 'ef-nasturtium-1', kind: 'nasturtium', zone: 'east-flank-meadow', x: 19.35, z: -12.2, radiusM: 0.42, yawRad: 1.5, scale: 1.0, mobileKeep: true },

  // Zone 4: West Cathedral Flank Sunlit Lawn (`x in [-20.2..-18.5], z in [-13.4..-0.4]`)
  { id: 'wf-clover-1', kind: 'clover', zone: 'west-flank-meadow', x: -19.35, z: -2.4, radiusM: 0.36, yawRad: 1.4, scale: 1.06, mobileKeep: true },
  { id: 'wf-dandelion-1', kind: 'dandelion', zone: 'west-flank-meadow', x: -19.25, z: -5.0, radiusM: 0.32, yawRad: 2.9, scale: 1.04, mobileKeep: true },
  { id: 'wf-chamomile-1', kind: 'chamomile', zone: 'west-flank-meadow', x: -19.45, z: -7.8, radiusM: 0.38, yawRad: 4.3, scale: 1.02, mobileKeep: true },
  { id: 'wf-nasturtium-1', kind: 'nasturtium', zone: 'west-flank-meadow', x: -19.25, z: -10.4, radiusM: 0.42, yawRad: 0.5, scale: 1.0, mobileKeep: true },
  { id: 'wf-calendula-1', kind: 'calendula', zone: 'west-flank-meadow', x: -19.35, z: -12.3, radiusM: 0.36, yawRad: 3.1, scale: 0.98, mobileKeep: true },

  // Zone 5: North Apse Orchard Meadow (`x in [-11.8..-2.4], z in [-45.65..-43.55]`)
  { id: 'na-clover-1', kind: 'clover', zone: 'north-apse-meadow', x: -3.8, z: -44.6, radiusM: 0.36, yawRad: 0.7, scale: 1.06, mobileKeep: true },
  { id: 'na-chamomile-1', kind: 'chamomile', zone: 'north-apse-meadow', x: -5.6, z: -44.5, radiusM: 0.38, yawRad: 2.3, scale: 1.02, mobileKeep: true },
  { id: 'na-dandelion-1', kind: 'dandelion', zone: 'north-apse-meadow', x: -7.4, z: -44.7, radiusM: 0.32, yawRad: 3.9, scale: 1.04, mobileKeep: true },
  { id: 'na-calendula-1', kind: 'calendula', zone: 'north-apse-meadow', x: -9.2, z: -44.5, radiusM: 0.36, yawRad: 5.1, scale: 0.98, mobileKeep: true },
  { id: 'na-nasturtium-1', kind: 'nasturtium', zone: 'north-apse-meadow', x: -10.8, z: -44.6, radiusM: 0.42, yawRad: 1.8, scale: 1.0, mobileKeep: true },

  // Zone 6: SW Sunlit Gate Corner Meadow (`x in [-14.2..-5.2], z in [36.8..38.0]`)
  { id: 'sw-clover-1', kind: 'clover', zone: 'sw-gate-meadow', x: -7.2, z: 37.4, radiusM: 0.36, yawRad: 0.9, scale: 1.06, mobileKeep: true },
  { id: 'sw-chamomile-1', kind: 'chamomile', zone: 'sw-gate-meadow', x: -9.4, z: 37.2, radiusM: 0.38, yawRad: 2.4, scale: 1.02, mobileKeep: true },
  { id: 'sw-calendula-1', kind: 'calendula', zone: 'sw-gate-meadow', x: -11.6, z: 37.5, radiusM: 0.36, yawRad: 4.2, scale: 0.98, mobileKeep: true },
  { id: 'sw-nasturtium-1', kind: 'nasturtium', zone: 'sw-gate-meadow', x: -13.4, z: 37.3, radiusM: 0.42, yawRad: 5.5, scale: 1.0, mobileKeep: true },
  { id: 'sw-dandelion-1', kind: 'dandelion', zone: 'sw-gate-meadow', x: -5.6, z: 37.2, radiusM: 0.32, yawRad: 1.8, scale: 1.04, mobileKeep: true },
  { id: 'sw-clover-2', kind: 'clover', zone: 'sw-gate-meadow', x: -10.5, z: 37.6, radiusM: 0.36, yawRad: 3.1, scale: 1.0, mobileKeep: false },

  // Zone 7: SE Sunlit Gate Corner Meadow (`x in [5.2..14.2], z in [36.8..38.0]`)
  { id: 'se-clover-1', kind: 'clover', zone: 'se-gate-meadow', x: 7.2, z: 37.4, radiusM: 0.36, yawRad: 2.2, scale: 1.06, mobileKeep: true },
  { id: 'se-dandelion-1', kind: 'dandelion', zone: 'se-gate-meadow', x: 9.4, z: 37.2, radiusM: 0.32, yawRad: 0.5, scale: 1.04, mobileKeep: true },
  { id: 'se-nasturtium-1', kind: 'nasturtium', zone: 'se-gate-meadow', x: 11.6, z: 37.5, radiusM: 0.42, yawRad: 3.7, scale: 1.0, mobileKeep: true },
  { id: 'se-calendula-1', kind: 'calendula', zone: 'se-gate-meadow', x: 13.4, z: 37.3, radiusM: 0.36, yawRad: 1.4, scale: 0.98, mobileKeep: true },
  { id: 'se-chamomile-1', kind: 'chamomile', zone: 'se-gate-meadow', x: 5.6, z: 37.2, radiusM: 0.38, yawRad: 4.9, scale: 1.02, mobileKeep: true },
  { id: 'se-clover-2', kind: 'clover', zone: 'se-gate-meadow', x: 10.5, z: 37.6, radiusM: 0.36, yawRad: 5.8, scale: 1.0, mobileKeep: false },

  // Perimeter Wall & North-East Apse Meadow Accents (rich botanical drifts visible around the entire 360° abbey!)
  { id: 'acc-w-wall-1', kind: 'chamomile', zone: 'accent', x: -19.2, z: 12.8, radiusM: 0.38, yawRad: 1.3, scale: 1.0, mobileKeep: false },
  { id: 'acc-w-wall-2', kind: 'calendula', zone: 'accent', x: -19.1, z: 25.8, radiusM: 0.36, yawRad: 3.6, scale: 0.98, mobileKeep: false },
  { id: 'acc-w-wall-3', kind: 'clover', zone: 'accent', x: -19.2, z: 29.8, radiusM: 0.36, yawRad: 0.8, scale: 1.05, mobileKeep: false },
  { id: 'acc-e-wall-1', kind: 'nasturtium', zone: 'accent', x: 19.2, z: 12.8, radiusM: 0.42, yawRad: 2.5, scale: 1.0, mobileKeep: false },
  { id: 'acc-e-wall-2', kind: 'dandelion', zone: 'accent', x: 19.1, z: 25.8, radiusM: 0.32, yawRad: 4.4, scale: 1.04, mobileKeep: false },
  { id: 'acc-e-wall-3', kind: 'clover', zone: 'accent', x: 19.2, z: 29.8, radiusM: 0.36, yawRad: 5.1, scale: 1.05, mobileKeep: false },
  { id: 'acc-n-apse-e1', kind: 'calendula', zone: 'accent', x: 4.4, z: -44.6, radiusM: 0.36, yawRad: 1.2, scale: 1.0, mobileKeep: false },
  { id: 'acc-n-apse-e2', kind: 'nasturtium', zone: 'accent', x: 7.4, z: -44.5, radiusM: 0.42, yawRad: 4.7, scale: 1.0, mobileKeep: false },
  { id: 'acc-n-apse-e3', kind: 'chamomile', zone: 'accent', x: 10.2, z: -44.6, radiusM: 0.38, yawRad: 2.8, scale: 1.02, mobileKeep: false },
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
  /** Target-cluster stem-core separation (metres) matched to the active blossom feeding slot. */
  targetMinCoreSepM?: number;
  clusterCursor: number;
  cycleCount: number;
}

/** Exact stride-matched rabbit speeds from Abbey-Wildlife.pdf (`0.6325m / 0.55s` and `0.931m / 0.38s`). */
export const RABBIT_HOP_SPEED_MPS = 1.15;
export const RABBIT_BOUND_RUN_SPEED_MPS = 2.45;
export const RABBIT_STAND_ALERT_DURATION_SEC = 2.60;
export const RABBIT_GROOM_FACE_DURATION_SEC = 2.80;
/** Forward snout mouth contact reach (`Rb_Nose` bone `0.2075m` .. snout tip `0.224m`) at scale 1.0. */
export const RABBIT_NOSE_REACH_M = 0.22;

// Ordered so first 4 cover ALL 4 cathedral sides (South, East Flank, North Apse, West Flank)
// and 6 desktop rabbits add symmetric South-NE Tower & South-SW Gate rabbits!
const RABBIT_ZONE_SPECS: readonly {
  readonly id: string;
  readonly zone: Exclude<RabbitMeadowZoneId, 'accent'>;
  readonly bounds: RabbitMeadowBounds;
  readonly scale: number;
}[] = [
  {
    // 0: Front South-NW Tower Meadow
    id: 'rabbit-nw-meadow',
    zone: 'nw-tower-meadow',
    bounds: { minX: -12.05, maxX: -6.35, minZ: 5.75, maxZ: 8.78 },
    scale: 1.06,
  },
  {
    // 1: East Cathedral Flank Lawn
    id: 'rabbit-east-flank',
    zone: 'east-flank-meadow',
    bounds: { minX: 18.52, maxX: 20.18, minZ: -13.4, maxZ: -0.4 },
    scale: 1.05,
  },
  {
    // 2: North Apse Orchard Lawn
    id: 'rabbit-north-apse',
    zone: 'north-apse-meadow',
    bounds: { minX: -11.8, maxX: -2.4, minZ: -45.65, maxZ: -43.55 },
    scale: 1.07,
  },
  {
    // 3: West Cathedral Flank Lawn
    id: 'rabbit-west-flank',
    zone: 'west-flank-meadow',
    bounds: { minX: -20.18, maxX: -18.52, minZ: -13.4, maxZ: -0.4 },
    scale: 1.04,
  },
  {
    // 4: Front South-NE Tower Meadow
    id: 'rabbit-ne-meadow',
    zone: 'ne-tower-meadow',
    bounds: { minX: 6.35, maxX: 12.05, minZ: 5.75, maxZ: 8.78 },
    scale: 1.04,
  },
  {
    // 5: Front South-SW Gate Meadow
    id: 'rabbit-sw-meadow',
    zone: 'sw-gate-meadow',
    bounds: { minX: -14.35, maxX: -4.45, minZ: 36.72, maxZ: 38.28 },
    scale: 1.08,
  },
  {
    // 6: Front South-SE Gate Meadow
    id: 'rabbit-se-meadow',
    zone: 'se-gate-meadow',
    bounds: { minX: 4.45, maxX: 14.35, minZ: 36.72, maxZ: 38.28 },
    scale: 1.02,
  },
];

/** Visual outer petal/foliage radius (metres) of a sculpted `RabbitGardenFlora.glb` cluster. */
export function getRabbitPlantOuterRadiusM(cluster: CourtyardRabbitMeadowClusterSpec): number {
  return cluster.radiusM * cluster.scale;
}

export interface RabbitFloraFeedingSlot {
  /** Local XZ direction (`atan2(z, x)`) in `RabbitGardenFlora.glb` space facing a lush outer blossom or clover mound. */
  readonly angLocalRad: number;
  /** Dense 85th-percentile petal/clover surface radius (m, at scale 1.0) at exact `Rb_Nose` feeding height. */
  readonly noseSolidRM: number;
  /** Maximum upright stem/leaf radius (m, at scale 1.0, `y >= 0.055m`) inside the rabbit's chest/head approach cone. */
  readonly stemBodyMaxRM: number;
}

/**
 * Exact 3D mesh-measured zero-air / zero-stem-clipping feeding slots extracted directly from
 * `RabbitGardenFlora.glb` across all 5 meadow species at `Rabbit.glb`'s exact `GrazeGrass`
 * (`Rb_Nose y = 0.023..0.031m`) and `NibbleFlower` (`Rb_Nose y = 0.175..0.214m`) heights:
 *   • Snout tip (`0.224m * scale`) touches `~1.2cm` into the dense outer petals / clover leaves (ZERO air-nibbling!)
 *   • Chest/forepaws (`0.115m * scale`), head (`0.142m * scale`), ears (`0.126m * scale`), and torso
 *     sit `+2.0 .. +8.5cm` strictly OUTSIDE `stemBodyMaxRM` (ZERO stems poking through body!).
 */
export const RABBIT_FLORA_FEEDING_SLOTS: Readonly<
  Record<RabbitMeadowFloraKind, readonly RabbitFloraFeedingSlot[]>
> = {
  clover: [
    { angLocalRad: -1.222, noseSolidRM: 0.346, stemBodyMaxRM: 0.303 },
    { angLocalRad: 0.175, noseSolidRM: 0.359, stemBodyMaxRM: 0.316 },
    { angLocalRad: 2.967, noseSolidRM: 0.327, stemBodyMaxRM: 0.305 },
    { angLocalRad: 1.92, noseSolidRM: 0.35, stemBodyMaxRM: 0.331 },
    { angLocalRad: -2.356, noseSolidRM: 0.332, stemBodyMaxRM: 0.354 },
  ],
  dandelion: [
    { angLocalRad: -2.182, noseSolidRM: 0.201, stemBodyMaxRM: 0.268 },
    { angLocalRad: -0.524, noseSolidRM: 0.185, stemBodyMaxRM: 0.219 },
    { angLocalRad: 1.833, noseSolidRM: 0.194, stemBodyMaxRM: 0.251 },
    { angLocalRad: 0.436, noseSolidRM: 0.222, stemBodyMaxRM: 0.238 },
  ],
  chamomile: [
    { angLocalRad: 1.658, noseSolidRM: 0.313, stemBodyMaxRM: 0.38 },
    { angLocalRad: -2.793, noseSolidRM: 0.272, stemBodyMaxRM: 0.326 },
    { angLocalRad: -1.484, noseSolidRM: 0.284, stemBodyMaxRM: 0.331 },
  ],
  calendula: [
    { angLocalRad: -0.785, noseSolidRM: 0.249, stemBodyMaxRM: 0.308 },
    { angLocalRad: 0.349, noseSolidRM: 0.216, stemBodyMaxRM: 0.24 },
    { angLocalRad: -1.833, noseSolidRM: 0.212, stemBodyMaxRM: 0.246 },
    { angLocalRad: 2.88, noseSolidRM: 0.206, stemBodyMaxRM: 0.237 },
    { angLocalRad: 1.309, noseSolidRM: 0.225, stemBodyMaxRM: 0.293 },
  ],
  nasturtium: [
    { angLocalRad: -0.698, noseSolidRM: 0.257, stemBodyMaxRM: 0.284 },
    { angLocalRad: 1.484, noseSolidRM: 0.259, stemBodyMaxRM: 0.333 },
    { angLocalRad: 2.967, noseSolidRM: 0.251, stemBodyMaxRM: 0.327 },
    { angLocalRad: 0.262, noseSolidRM: 0.281, stemBodyMaxRM: 0.352 },
  ],
};

/** Tight upright stem-core radius (metres) of a meadow cluster for chest/body separation. */
export function getRabbitPlantStemCoreRadiusM(cluster: CourtyardRabbitMeadowClusterSpec): number {
  const slots = RABBIT_FLORA_FEEDING_SLOTS[cluster.kind];
  let sum = 0;
  for (let i = 0; i < slots.length; i++) sum += slots[i].stemBodyMaxRM;
  return (sum / Math.max(1, slots.length)) * cluster.scale;
}

/**
 * Selects the cleanest mesh-verified outer blossom/clover feeding slot around `cluster`
 * (rotated into world XZ by Three.js `rotation.y = cluster.yawRad` -> `angWorld = angLocal - yawRad`):
 *   • `Rb_Nose` (`0.2075m * scale`) sits `3–18mm` on the real 3D petals / clover leaves (ZERO air-nibbling!)
 *   • Chest, forepaws, head, ears, torso, and hindquarters stay strictly OUTSIDE `stemBodyMaxRM`
 *     AND outside every neighboring plant cluster (ZERO stems poking through body!).
 */
export function computeRabbitFeedStandPoint(
  cluster: CourtyardRabbitMeadowClusterSpec,
  bounds: RabbitMeadowBounds,
  fromX: number,
  fromZ: number,
  scale = 1.04
): {
  x: number;
  z: number;
  minCoreSepM: number;
  noseContactRM: number;
  stemBodyMaxRM: number;
} {
  const slots = RABBIT_FLORA_FEEDING_SLOTS[cluster.kind];
  let bestX = cluster.x;
  let bestZ = cluster.z;
  let bestMinCoreSepM = getRabbitPlantStemCoreRadiusM(cluster) + 0.115 * scale;
  let bestNoseContactRM = slots[0].noseSolidRM * cluster.scale;
  let bestStemBodyMaxRM = slots[0].stemBodyMaxRM * cluster.scale;
  let bestScore = -1e9;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    // Exact Three.js rotation.y = cluster.yawRad mapping: (cos(a), 0, sin(a)) -> (cos(a - yaw), 0, sin(a - yaw))
    const angWorld = slot.angLocalRad - cluster.yawRad;
    const noseSolidR = slot.noseSolidRM * cluster.scale;
    const stemBodyMaxR = slot.stemBodyMaxRM * cluster.scale;
    const minCoreSepM = stemBodyMaxR + 0.115 * scale;
    const standDist = Math.max(noseSolidR + 0.205 * scale, minCoreSepM + 0.01);

    const rawX = cluster.x + Math.cos(angWorld) * standDist;
    const rawZ = cluster.z + Math.sin(angWorld) * standDist;
    const cx = clampNum(rawX, bounds.minX, bounds.maxX);
    const cz = clampNum(rawZ, bounds.minZ, bounds.maxZ);
    const clampErr = Math.hypot(cx - rawX, cz - rawZ);
    const distSelf = Math.hypot(cx - cluster.x, cz - cluster.z);

    // Penalize any overlap with neighboring plants so hindquarters NEVER back into an adjacent flower bush!
    let neighborOverlap = 0;
    for (let j = 0; j < COURTYARD_RABBIT_MEADOW_CLUSTERS.length; j++) {
      const other = COURTYARD_RABBIT_MEADOW_CLUSTERS[j];
      if (other.id === cluster.id) continue;
      const minClear = getRabbitPlantOuterRadiusM(other) + 0.18 * scale;
      const dOther = Math.hypot(cx - other.x, cz - other.z);
      if (dOther < minClear) {
        neighborOverlap += minClear - dOther;
      }
    }

    const chestClearM = standDist - 0.115 * scale - stemBodyMaxR;
    const distErr = Math.abs(distSelf - standDist);
    const travelDist = Math.hypot(cx - fromX, cz - fromZ);
    const score =
      chestClearM * 5.0 - neighborOverlap * 42 - clampErr * 28 - distErr * 24 - travelDist * 0.15;
    if (score > bestScore) {
      bestScore = score;
      bestX = cx;
      bestZ = cz;
      bestMinCoreSepM = minCoreSepM;
      bestNoseContactRM = noseSolidR;
      bestStemBodyMaxRM = stemBodyMaxR;
    }
  }

  return {
    x: bestX,
    z: bestZ,
    minCoreSepM: bestMinCoreSepM,
    noseContactRM: bestNoseContactRM,
    stemBodyMaxRM: bestStemBodyMaxRM,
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
      (spec.bounds.minZ + spec.bounds.maxZ) * 0.5,
      spec.scale
    );
    const nextCluster = zoneClusters[1 % zoneClusters.length];
    const nextStand = computeRabbitFeedStandPoint(
      nextCluster,
      spec.bounds,
      startStand.x,
      startStand.z,
      spec.scale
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
      stateDurationSec: startFeeding ? (startFeedClip === 'GrazeGrass' ? 6.0 : 6.4) : 8.0,
      targetX: nextStand.x,
      targetZ: nextStand.z,
      feedLookX: startFeeding ? startCluster.x : nextCluster.x,
      feedLookZ: startFeeding ? startCluster.z : nextCluster.z,
      targetClusterId: startFeeding ? startCluster.id : nextCluster.id,
      targetFeedClip: nextCluster.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower',
      targetMinCoreSepM: startFeeding ? startStand.minCoreSepM : nextStand.minCoreSepM,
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
    const stand = computeRabbitFeedStandPoint(bestCluster, rb.bounds, rb.x, rb.z, rb.scale);
    if (Math.hypot(stand.x - rb.x, stand.z - rb.z) > 0.45) {
      rb.targetX = stand.x;
      rb.targetZ = stand.z;
      rb.feedLookX = bestCluster.x;
      rb.feedLookZ = bestCluster.z;
      rb.targetClusterId = bestCluster.id;
      rb.targetFeedClip = bestCluster.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower';
      rb.targetMinCoreSepM = stand.minCoreSepM;
      setMode('bound-run', 'BoundRun', 6.5);
      return;
    } else if (rb.state !== 'stand-alert') {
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
      setMode('idle', 'Idle', 2.4 + (rb.cycleCount % 3) * 0.5);
    }
    return;
  }

  if (rb.state === 'graze-grass' || rb.state === 'nibble-flower') {
    rb.yawRad = dampAngle(rb.yawRad, yawFacing(rb.x, rb.z, rb.feedLookX, rb.feedLookZ), 6.0, dt);
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      rb.cycleCount += 1;
      const mod = rb.cycleCount % 4;
      if (mod === 0) {
        setMode('stand-alert', 'StandAlert', RABBIT_STAND_ALERT_DURATION_SEC);
      } else if (mod === 1) {
        setMode('groom-face', 'GroomFace', RABBIT_GROOM_FACE_DURATION_SEC);
      } else if (mod === 2) {
        setMode('loaf-rest', 'LoafRest', 3.8);
      } else {
        setMode('idle', 'Idle', 2.2);
      }
    }
    return;
  }

  if (rb.state === 'loaf-rest') {
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      setMode('idle', 'Idle', 2.0);
    }
    return;
  }

  if (rb.state === 'idle') {
    if (rb.stateTimerSec >= rb.stateDurationSec) {
      rb.clusterCursor = (rb.clusterCursor + 1) % zoneClusters.length;
      const next = zoneClusters[rb.clusterCursor];
      const stand = computeRabbitFeedStandPoint(next, rb.bounds, rb.x, rb.z, rb.scale);
      rb.targetX = stand.x;
      rb.targetZ = stand.z;
      rb.feedLookX = next.x;
      rb.feedLookZ = next.z;
      rb.targetClusterId = next.id;
      rb.targetFeedClip = next.kind === 'clover' ? 'GrazeGrass' : 'NibbleFlower';
      rb.targetMinCoreSepM = stand.minCoreSepM;
      const hopDist = Math.hypot(stand.x - rb.x, stand.z - rb.z);
      setMode('hop', 'Hop', clampNum(hopDist / RABBIT_HOP_SPEED_MPS + 3.2, 5.0, 15.0));
    }
    return;
  }

  // Active locomotion: 'hop' (1.15 m/s) or 'bound-run' (2.45 m/s) strictly inside open grass meadow bounds!
  const speed = rb.state === 'bound-run' ? RABBIT_BOUND_RUN_SPEED_MPS : RABBIT_HOP_SPEED_MPS;
  const dx = rb.targetX - rb.x;
  const dz = rb.targetZ - rb.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.09 || rb.stateTimerSec >= rb.stateDurationSec) {
    if (rb.state === 'bound-run') {
      setMode('stand-alert', 'StandAlert', RABBIT_STAND_ALERT_DURATION_SEC);
    } else if (dist < 0.22) {
      // Arrived cleanly at the mesh-verified blossom slot -> seat right on exact contact point & face plant!
      rb.x = rb.targetX;
      rb.z = rb.targetZ;
      rb.yawRad = yawFacing(rb.x, rb.z, rb.feedLookX, rb.feedLookZ);
      if (rb.targetFeedClip === 'GrazeGrass') {
        setMode('graze-grass', 'GrazeGrass', 6.0);
      } else {
        setMode('nibble-flower', 'NibbleFlower', 6.4);
      }
    } else {
      // Timed out before reaching plant (e.g. deflected by Odysseus) -> NEVER nibble air; pause alert then re-hop!
      setMode('idle', 'Idle', 1.6);
    }
    return;
  }

  let steerX = dx / Math.max(1e-4, dist);
  let steerZ = dz / Math.max(1e-4, dist);

  // Smooth tangential steering around every flower/clover bush so rabbits hop AROUND stems instead of through them!
  for (let i = 0; i < COURTYARD_RABBIT_MEADOW_CLUSTERS.length; i++) {
    const c = COURTYARD_RABBIT_MEADOW_CLUSTERS[i];
    const isTarget = c.id === rb.targetClusterId;
    const hardR = isTarget
      ? (rb.targetMinCoreSepM ?? getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale)
      : getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale;
    const avoidR = hardR + (isTarget && dist < 0.24 ? 0.04 : 0.22);
    const px = rb.x - c.x;
    const pz = rb.z - c.z;
    const pd = Math.hypot(px, pz);
    if (pd < avoidR && pd > 1e-4) {
      const rx = px / pd;
      const rz = pz / pd;
      const inwardDot = -(steerX * rx + steerZ * rz);
      if (inwardDot > 0.05 || pd < hardR + 0.04) {
        const w = clampNum((avoidR - pd) / Math.max(0.02, avoidR - hardR), 0.15, 1.0);
        const cross = rx * steerZ - rz * steerX;
        const orbSign = cross >= 0 ? 1 : -1;
        const tangX = -rz * orbSign;
        const tangZ = rx * orbSign;
        steerX = steerX * (1 - w * 0.65) + (tangX * 1.4 + rx * 0.75) * w;
        steerZ = steerZ * (1 - w * 0.65) + (tangZ * 1.4 + rz * 0.75) * w;
      }
    }
  }
  const steerLen = Math.hypot(steerX, steerZ);
  if (steerLen > 1e-4) {
    steerX /= steerLen;
    steerZ /= steerLen;
  }

  const step = Math.min(dist, speed * dt);
  let nx = rb.x + steerX * step;
  let nz = rb.z + steerZ * step;

  // Hard physical separation from EVERY meadow flower & clover stem core (keeps chest/paws/body strictly outside
  // every plant's stems with zero sudden radius jump when leaving a flower to hop to the next!)
  for (let i = 0; i < COURTYARD_RABBIT_MEADOW_CLUSTERS.length; i++) {
    const c = COURTYARD_RABBIT_MEADOW_CLUSTERS[i];
    const minSep =
      c.id === rb.targetClusterId
        ? (rb.targetMinCoreSepM ?? getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale)
        : getRabbitPlantStemCoreRadiusM(c) + 0.115 * rb.scale;
    const px = nx - c.x;
    const pz = nz - c.z;
    const pd = Math.hypot(px, pz);
    if (pd < minSep) {
      if (pd > 1e-4) {
        nx = c.x + (px / pd) * minSep;
        nz = c.z + (pz / pd) * minSep;
      } else {
        nx = c.x + minSep;
      }
    }
  }

  // Cap single-tick realized displacement to stride-matched `speed * dt` so tangential slides never exceed 1.15 m/s
  const slideDx = nx - rb.x;
  const slideDz = nz - rb.z;
  const slideLen = Math.hypot(slideDx, slideDz);
  const maxStep = speed * dt;
  if (slideLen > maxStep && slideLen > 1e-5) {
    nx = rb.x + (slideDx / slideLen) * maxStep;
    nz = rb.z + (slideDz / slideLen) * maxStep;
  }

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

// ── 6. Pollinating Bumblebee Swarm AI (`Bumblebee.glb` — 2 GPU Instanced Draws) ──────────────
export interface BeeFlowerTarget {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly region: 'nw-bed' | 'ne-bed' | 'sw-bed' | 'se-bed' | 'west-flank' | 'east-flank' | 'north-apse' | 'front-meadow';
}

export const COURTYARD_BEE_FLOWER_TARGETS: readonly BeeFlowerTarget[] = (() => {
  const out: BeeFlowerTarget[] = [];
  // 1. Rich floral bloom canopy across ALL 4 Botanical Parterre Beds (`y = 0.40..0.72m` right AMONG
  //    delphinium spires, roses, lavender & foxgloves so flowers tower over a tiny 3cm bee!)
  const bedRegions = ['nw-bed', 'ne-bed', 'sw-bed', 'se-bed'] as const;
  for (let b = 0; b < COURTYARD_PARTERRE_BEDS.length; b++) {
    const bed = COURTYARD_PARTERRE_BEDS[b];
    const region = bedRegions[b % bedRegions.length];
    const w = bed.maxX - bed.minX;
    const d = bed.maxZ - bed.minZ;
    const offsets: readonly (readonly [number, number, number])[] = [
      [0.24, 0.25, 0.48],
      [0.74, 0.28, 0.62],
      [0.50, 0.52, 0.72],
      [0.26, 0.76, 0.44],
      [0.76, 0.74, 0.56],
    ];
    for (let k = 0; k < offsets.length; k++) {
      out.push({
        x: Number((bed.minX + w * offsets[k][0]).toFixed(2)),
        y: offsets[k][2],
        z: Number((bed.minZ + d * offsets[k][1]).toFixed(2)),
        region,
      });
    }
  }
  // 2. All-4-sides flowering meadow clusters right at petal level (`0.16..0.28m`) among blades of grass!
  for (let i = 0; i < COURTYARD_RABBIT_MEADOW_CLUSTERS.length; i++) {
    const c = COURTYARD_RABBIT_MEADOW_CLUSTERS[i];
    if (c.kind === 'clover') continue;
    const region: BeeFlowerTarget['region'] =
      c.zone === 'west-flank-meadow'
        ? 'west-flank'
        : c.zone === 'east-flank-meadow'
          ? 'east-flank'
          : c.zone === 'north-apse-meadow' || c.z < -38
            ? 'north-apse'
            : 'front-meadow';
    const bloomY = c.kind === 'calendula' ? 0.27 : c.kind === 'nasturtium' ? 0.21 : 0.17;
    out.push({ x: c.x, y: bloomY, z: c.z, region });
  }
  return out;
})();

export interface CourtyardBeeState {
  readonly id: string;
  readonly region: BeeFlowerTarget['region'];
  x: number;
  y: number;
  z: number;
  yawRad: number;
  pitchRad: number;
  state: 'hover-nectar' | 'dart-flight';
  stateTimerSec: number;
  stateDurationSec: number;
  targetIdx: number;
  startX: number;
  startY: number;
  startZ: number;
  phaseRad: number;
  scale: number;
}

export function createCourtyardBees(count: number): CourtyardBeeState[] {
  // Region distribution ensures rich buzzing over ALL 4 parterres PLUS front, West flank, East flank, and North Apse!
  const regionCycle: readonly BeeFlowerTarget['region'][] = [
    'nw-bed',
    'ne-bed',
    'sw-bed',
    'se-bed',
    'front-meadow',
    'east-flank',
    'west-flank',
    'north-apse',
  ];
  const byRegion = new Map<BeeFlowerTarget['region'], number[]>();
  for (let i = 0; i < COURTYARD_BEE_FLOWER_TARGETS.length; i++) {
    const r = COURTYARD_BEE_FLOWER_TARGETS[i].region;
    const arr = byRegion.get(r);
    if (arr) arr.push(i);
    else byRegion.set(r, [i]);
  }

  const out: CourtyardBeeState[] = [];
  for (let i = 0; i < count; i++) {
    const region = regionCycle[i % regionCycle.length];
    const indices = byRegion.get(region) ?? [0];
    const tIdx = indices[Math.floor(i / regionCycle.length) % indices.length];
    const f = COURTYARD_BEE_FLOWER_TARGETS[tIdx];
    out.push({
      id: `bee-${i + 1}`,
      region,
      x: f.x,
      y: f.y + 0.03,
      z: f.z,
      yawRad: (i * 1.9) % (Math.PI * 2),
      pitchRad: 0,
      state: i % 2 === 0 ? 'hover-nectar' : 'dart-flight',
      stateTimerSec: (i * 0.71) % 2.4,
      stateDurationSec: i % 2 === 0 ? 4.8 + (i % 4) * 0.9 : 3.2 + (i % 3) * 0.7,
      targetIdx: tIdx,
      startX: f.x + 0.45 * Math.cos(i),
      startY: f.y + 0.14,
      startZ: f.z + 0.45 * Math.sin(i),
      phaseRad: i * 1.37,
      // Near-life-size (~1.18x of 25mm = ~30mm) so nearby flower petals & stems tower magnificently over the bee!
      scale: 1.15 + (i % 4) * 0.035,
    });
  }
  stepCourtyardBees(out, 0);
  return out;
}

export function stepCourtyardBees(
  bees: readonly CourtyardBeeState[],
  dtSec: number
): void {
  const dt = clampNum(dtSec, 0, 0.12);
  const targets = COURTYARD_BEE_FLOWER_TARGETS;
  if (targets.length === 0) return;

  for (let i = 0; i < bees.length; i++) {
    const bee = bees[i];
    bee.stateTimerSec += dt;
    // Calm, lazy buff-tailed bumblebee drift (~2.8x gentler than before!)
    bee.phaseRad += dt * 1.45;
    const dest = targets[bee.targetIdx % targets.length];

    if (bee.state === 'hover-nectar') {
      // Unhurried, gentle figure-8 nectar hover right beside looming petals!
      const p = bee.phaseRad;
      const hx = dest.x + Math.sin(p * 0.85) * 0.058;
      const hz = dest.z + Math.sin(p * 1.7) * 0.044;
      const hy = dest.y + 0.03 + Math.sin(p * 1.9) * 0.018;
      const vx = hx - bee.x;
      const vz = hz - bee.z;
      if (Math.hypot(vx, vz) > 1e-4) {
        bee.yawRad = dampAngle(bee.yawRad, Math.atan2(-vx, -vz), 3.4, dt);
      }
      bee.pitchRad = -0.10 + Math.sin(p * 1.2) * 0.05; // Gentle nose-down nectar taste tilt
      bee.x = hx;
      bee.y = hy;
      bee.z = hz;

      if (bee.stateTimerSec >= bee.stateDurationSec) {
        // Pick another bloom in the same sunlit garden region so bees never fly across stone cathedral walls!
        let nextIdx = bee.targetIdx;
        let seen = 0;
        const pickStep = 1 + ((i + Math.floor(bee.phaseRad)) % 3);
        for (let k = 1; k <= targets.length; k++) {
          const cand = (bee.targetIdx + k) % targets.length;
          if (targets[cand].region === bee.region && cand !== bee.targetIdx) {
            seen += 1;
            nextIdx = cand;
            if (seen >= pickStep) break;
          }
        }
        bee.startX = bee.x;
        bee.startY = bee.y;
        bee.startZ = bee.z;
        bee.targetIdx = nextIdx;
        const nextT = targets[nextIdx];
        const hopDist = Math.hypot(nextT.x - bee.x, nextT.z - bee.z);
        bee.state = 'dart-flight';
        bee.stateTimerSec = 0;
        // Relaxed, scenic bumblebee drift (`~0.64 m/s`, `2.6..6.2s` between flowers!)
        bee.stateDurationSec = clampNum(hopDist / 0.64, 2.6, 6.2);
      }
    } else {
      // Smooth, dreamy pollinating arc weaving gently between towering blossoms & stems!
      const rawT = clampNum(bee.stateTimerSec / Math.max(0.4, bee.stateDurationSec), 0, 1);
      const easeT = rawT * rawT * (3 - 2 * rawT);
      const arcLift = Math.sin(rawT * Math.PI) * 0.24;
      const sway = Math.sin(rawT * Math.PI * 2 + bee.phaseRad * 0.25) * 0.09;
      const dx = dest.x - bee.startX;
      const dz = dest.z - bee.startZ;
      const invLen = 1 / Math.max(0.05, Math.hypot(dx, dz));
      const nx = bee.startX + dx * easeT - dz * invLen * sway;
      const nz = bee.startZ + dz * easeT + dx * invLen * sway;
      const ny = bee.startY + (dest.y + 0.03 - bee.startY) * easeT + arcLift;

      const vx = nx - bee.x;
      const vy = ny - bee.y;
      const vz = nz - bee.z;
      const hSpd = Math.hypot(vx, vz);
      if (hSpd > 1e-4) {
        bee.yawRad = dampAngle(bee.yawRad, Math.atan2(-vx, -vz), 4.6, dt);
        bee.pitchRad = clampNum(Math.atan2(vy, hSpd) * 0.55, -0.30, 0.30);
      }
      bee.x = nx;
      bee.y = ny;
      bee.z = nz;

      if (rawT >= 1) {
        bee.state = 'hover-nectar';
        bee.stateTimerSec = 0;
        bee.stateDurationSec = 4.6 + ((i + bee.targetIdx) % 4) * 0.85;
      }
    }
  }
}

/**
 * Cleanly resets any in-flight transient foraging/pickup states on courtyard exit or reload so:
 *   • No robin ever lingers with a visible worm on return (while leaving indoor-touring robins undisturbed!)
 *   • No fallen oak acorn is ever stuck permanently claimed or duplicated
 *   • Every ground animal starts cleanly grounded at terrain height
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
    sq.stallSec = 0;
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
    if (b.isInsideCathedral || b.doorFlightStage !== null) continue;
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
      b.stateDurationSec = 10.0;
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


