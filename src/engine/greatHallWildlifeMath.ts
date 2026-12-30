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
  COURTYARD_TREES,
  COURTYARD_WALL_HALF_X,
  COURTYARD_SOUTH_WALL_Z,
  COURTYARD_NORTH_WALL_Z,
} from './greatHallCourtyardMath';

export interface WildlifeOdysseusContext {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly speedMps: number;
  readonly seatedBenchId: string | null;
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

  const distToOd = Math.hypot(odysseus.x - p.x, odysseus.z - p.z);
  const odRushingClose = !odysseus.seatedBenchId && distToOd < 2.35 && odysseus.speedMps > 1.2;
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
    if (odRushingClose || p.stateTimerSec >= p.stateDurationSec) {
      setMode('fan-close', 'FanClose', 1.8);
    }
    return;
  }

  if (p.state === 'fan-close') {
    if (p.stateTimerSec >= 1.8) {
      p.fanCooldownSec = odSeatedNearby ? 6.5 : 14.0;
      if (odRushingClose) {
        // Pick the furthest nearby waypoint to strut away politely
        let bestIdx = (p.waypointIdx + 1) % PEACOCK_WAYPOINTS.length;
        let bestD = -1;
        for (let i = 0; i < PEACOCK_WAYPOINTS.length; i++) {
          const wp = PEACOCK_WAYPOINTS[i];
          const d = Math.hypot(wp.x - odysseus.x, wp.z - odysseus.z);
          if (d > bestD && d < 18) {
            bestD = d;
            bestIdx = i;
          }
        }
        p.waypointIdx = bestIdx;
        p.targetX = PEACOCK_WAYPOINTS[bestIdx].x;
        p.targetZ = PEACOCK_WAYPOINTS[bestIdx].z;
        setMode('walk', 'Walk', 14.0);
      } else {
        setMode('idle', 'Idle', 2.6);
      }
    }
    return;
  }

  if (p.state === 'peck') {
    if (p.stateTimerSec >= 2.2) {
      setMode('idle', 'Idle', 2.2);
    }
    return;
  }

  if (p.state === 'idle') {
    if (odRushingClose) {
      p.waypointIdx = (p.waypointIdx + 2) % PEACOCK_WAYPOINTS.length;
      p.targetX = PEACOCK_WAYPOINTS[p.waypointIdx].x;
      p.targetZ = PEACOCK_WAYPOINTS[p.waypointIdx].z;
      setMode('walk', 'Walk', 14.0);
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
        p.waypointIdx = (p.waypointIdx + 1) % PEACOCK_WAYPOINTS.length;
        p.targetX = PEACOCK_WAYPOINTS[p.waypointIdx].x;
        p.targetZ = PEACOCK_WAYPOINTS[p.waypointIdx].z;
        setMode('walk', 'Walk', 18.0);
      }
    }
    return;
  }

  // 'walk' state — smooth 0.65 m/s regal strut avoiding the central fountain basin!
  const dx = p.targetX - p.x;
  const dz = p.targetZ - p.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.28 || p.stateTimerSec >= p.stateDurationSec) {
    setMode('idle', 'Idle', odSeatedNearby ? 1.4 : 3.2);
    return;
  }

  const desiredYaw = yawFacing(p.x, p.z, p.targetX, p.targetZ);
  p.yawRad = dampAngle(p.yawRad, desiredYaw, 4.2, dt);
  const step = Math.min(dist, PEACOCK_WALK_SPEED_MPS * dt);
  let nx = p.x - Math.sin(p.yawRad) * step;
  let nz = p.z - Math.cos(p.yawRad) * step;

  // Gently curve around the Central Stone Fountain (`r = 4.35m` clearance)
  const fx = nx - COURTYARD_FOUNTAIN.x;
  const fz = nz - COURTYARD_FOUNTAIN.z;
  const fd = Math.hypot(fx, fz);
  if (fd < 4.35 && fd > 1e-4) {
    nx = COURTYARD_FOUNTAIN.x + (fx / fd) * 4.35;
    nz = COURTYARD_FOUNTAIN.z + (fz / fd) * 4.35;
  }
  p.x = clampNum(nx, -(COURTYARD_WALL_HALF_X - 2.0), COURTYARD_WALL_HALF_X - 2.0);
  p.z = clampNum(nz, 6.2, COURTYARD_SOUTH_WALL_Z - 2.2);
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

export const SQUIRREL_RUN_SPEED_MPS = 1.80;
export const SQUIRREL_CLIMB_SPEED_MPS = 1.55;

export function createCourtyardSquirrels(count: number): SquirrelAgentState[] {
  const oaks = COURTYARD_TREES.filter((t) => t.kind === 'oak');
  const configs: Array<{
    id: string;
    oakIdx: number;
    forageSpots: Array<{ x: number; z: number }>;
  }> = [
    {
      id: 'squirrel-sw-oak',
      oakIdx: 0, // oak-sw (-17.6, 34.8)
      forageSpots: [
        { x: -16.2, z: 33.2 },
        { x: -11.4, z: 34.5 },
        { x: -16.8, z: 26.8 },
        { x: -6.2, z: 33.6 },
      ],
    },
    {
      id: 'squirrel-se-oak',
      oakIdx: 1, // oak-se (17.6, 34.8)
      forageSpots: [
        { x: 16.0, z: 33.0 },
        { x: 11.2, z: 34.4 },
        { x: 16.8, z: 26.6 },
        { x: 6.4, z: 33.4 },
      ],
    },
    {
      id: 'squirrel-nw-oak',
      oakIdx: 2, // oak-nw (-18.2, 8.0)
      forageSpots: [
        { x: -16.4, z: 9.2 },
        { x: -12.6, z: 7.4 },
        { x: -17.0, z: 16.6 },
        { x: -8.6, z: 7.8 },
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

  const trunkR = 0.44;
  const trunkEntryX = sq.treeX + Math.cos(sq.climbSideAngleRad) * trunkR;
  const trunkEntryZ = sq.treeZ + Math.sin(sq.climbSideAngleRad) * trunkR;

  if (sq.state === 'climb-up') {
    sq.y = Math.min(sq.climbTargetY, sq.y + SQUIRREL_CLIMB_SPEED_MPS * dt);
    sq.x = trunkEntryX;
    sq.z = trunkEntryZ;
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
    sq.x = trunkEntryX;
    sq.z = trunkEntryZ;
    sq.yawRad = yawFacing(sq.x, sq.z, sq.treeX, sq.treeZ);
    sq.pitchRad = -Math.PI * 0.46;
    if (sq.y <= 0.02) {
      sq.y = 0;
      sq.pitchRad = 0;
      sq.spotIdx = (sq.spotIdx + 1) % sq.forageSpots.length;
      sq.targetX = sq.forageSpots[sq.spotIdx].x;
      sq.targetZ = sq.forageSpots[sq.spotIdx].z;
      setMode('hop-run', 'HopRun', 6.0);
    }
    return;
  }

  sq.y = 0;
  sq.pitchRad = 0;

  // Spooked on the ground -> dash straight for home oak tree trunk!
  if (spooked && sq.state !== 'hop-run') {
    sq.climbSideAngleRad = Math.atan2(sq.z - sq.treeZ, sq.x - sq.treeX);
    sq.targetX = sq.treeX + Math.cos(sq.climbSideAngleRad) * (trunkR + 0.05);
    sq.targetZ = sq.treeZ + Math.sin(sq.climbSideAngleRad) * (trunkR + 0.05);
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

  // 'hop-run' bounding gallop across courtyard turf
  const dx = sq.targetX - sq.x;
  const dz = sq.targetZ - sq.z;
  const dist = Math.hypot(dx, dz);
  const headingToTree = Math.hypot(sq.targetX - sq.treeX, sq.targetZ - sq.treeZ) < 1.1;
  if (dist < 0.22 || sq.stateTimerSec >= sq.stateDurationSec) {
    if (headingToTree && distToOd < 5.5) {
      setMode('climb-up', 'Climb', 5.0);
    } else {
      setMode('forage-nibble', 'ForageNibble', 3.4);
    }
    return;
  }

  const desiredYaw = yawFacing(sq.x, sq.z, sq.targetX, sq.targetZ);
  sq.yawRad = dampAngle(sq.yawRad, desiredYaw, 10.0, dt);
  const step = Math.min(dist, SQUIRREL_RUN_SPEED_MPS * dt);
  sq.x += (dx / dist) * step;
  sq.z += (dz / dist) * step;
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
    // Local (+0.78, 0.96, +0.32) rotated by bench facingYawRad -> sits right on the far end of the top oak backrest!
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
      stateDurationSec: 3.5 + (i % 4) * 1.4,
      perchIdx: pIdx,
      flightStartX: perch.x,
      flightStartY: perch.y,
      flightStartZ: perch.z,
      flightCtrlX: perch.x,
      flightCtrlY: perch.y + 2.5,
      flightCtrlZ: perch.z,
      flightEndX: perch.x,
      flightEndY: perch.y,
      flightEndZ: perch.z,
      flightDurationSec: 2.0,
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
    const arcLift = clampNum(1.8 + horizDist * 0.16, 2.2, 6.2);
    b.flightCtrlX = (b.x + dest.x) * 0.5 + (birdIndex % 2 === 0 ? 1.4 : -1.4);
    b.flightCtrlY = Math.max(b.y, dest.y) + arcLift;
    b.flightCtrlZ = (b.z + dest.z) * 0.5;
    b.flightDurationSec = clampNum(horizDist / 5.4, 1.15, 3.8);
    b.flightElapsedSec = 0;
    b.yawRad = yawFacing(b.x, b.z, dest.x, dest.z);
    setMode('takeoff', 'TakeOff', 0.45);
  };

  if (b.state === 'takeoff') {
    b.y += 0.85 * dt;
    b.pitchRad = 0.28;
    if (b.stateTimerSec >= 0.45) {
      b.flightStartX = b.x;
      b.flightStartY = b.y;
      b.flightStartZ = b.z;
      setMode('fly', 'Fly', b.flightDurationSec);
    }
    return;
  }

  if (b.state === 'fly') {
    b.flightElapsedSec += dt;
    const t = clampNum(b.flightElapsedSec / Math.max(0.25, b.flightDurationSec), 0, 1);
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
      b.yawRad = dampAngle(b.yawRad, targetYaw, 10, dt);
      b.bankRad = clampNum(-yawDelta * 1.4, -0.45, 0.45);
      b.pitchRad = clampNum(Math.atan2(vy, hSpeed), -0.42, 0.42);
    }
    b.x = nx;
    b.y = ny;
    b.z = nz;
    if (t >= 1) {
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
    b.yawRad = dampAngle(b.yawRad, dest.yawRad, 8, dt);
    b.bankRad = 0;
    b.pitchRad = 0;
    if (b.stateTimerSec >= 0.50) {
      setMode('perched-idle', 'PerchedIdle', 4.0 + (birdIndex % 3) * 1.5);
    }
    return;
  }

  // Perched or pecking on fountain rim / bench / wall / kerb
  const curPerch = SONGBIRD_PERCHES[b.perchIdx];
  const distToOd = Math.hypot(odysseus.x - b.x, odysseus.z - b.z);
  const onSeatedBench =
    Boolean(odysseus.seatedBenchId) && curPerch.benchId === odysseus.seatedBenchId;
  const spooked = !onSeatedBench && !odysseus.seatedBenchId && distToOd < 2.65 && odysseus.speedMps > 0.35;

  if (spooked) {
    const nextIdx = (b.perchIdx + 3 + birdIndex) % SONGBIRD_PERCHES.length;
    launchToPerch(nextIdx);
    return;
  }

  if (b.state === 'peck') {
    if (b.stateTimerSec >= 1.4) {
      setMode('perched-idle', 'PerchedIdle', 3.4);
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
      setMode('peck', 'Peck', 1.4);
    } else {
      const nextIdx = (b.perchIdx + 2 + (birdIndex % 3)) % SONGBIRD_PERCHES.length;
      launchToPerch(nextIdx);
    }
  }
}
