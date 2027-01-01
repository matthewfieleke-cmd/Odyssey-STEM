/**
 * Odysseus Explorer v4 (`gestureRevision === 4`) and v5-rev3 (`gestureRevision === 5`)
 * reference animation, multi-layer tailoring (`Mantle_*` + `OdysseusOuterTunic`),
 * stationary review actions (`JumpingJacks` & `StaffMartialArts`), travel,
 * archway selection, and single-avatar dissolve view binding module.
 *
 * Asset contracts:
 *   - `Odysseus-Explorer-v4.glb` (`gestureRevision === 4`):
 *       61 skin joints, `OdysseusSkin` with 7 facial shapes, `SunStaff`, `SunCore`,
 *       `RightHandSocket`, `Head`, and 9 in-place animation clips.
 *   - `Odysseus-Explorer-v5-rev3.glb` (`gestureRevision === 5`):
 *       61 original body joints (`OdysseusRig` on `OdysseusSkin` with 7 facial shapes),
 *       `OdysseusOuterTunic` (`OdysseusTailoring` `Mantle_*` joints + fabric-correction
 *       morphs: `LowGuard`, `KneeRight`, `KneeLeft`, `SideKick`, clearance shapes, `StaffBend`), `TunicFoldPivot`,
 *       `TunicGroundProp`, `SunStaff`, `SunCore`, `RightHandSocket`, `Head`, and 11 clips:
 *         `Idle`, `Walk`, `Explore`, `IdleBeard`, `IdleHat`, `IdleStaff`, `IdleBack`,
 *         `StaffConjure`, `TransfigureSpread`, `JumpingJacks` (7.20 s, set down, 3 jumps, pick up),
 *         `StaffMartialArts` (11.90 s, full body, authored grip slide & two-hand landing).
 */

import * as THREE from 'three';

export const ODYSSEUS_EXPLORER_V4_FILENAME = 'Odysseus-Explorer-v4.glb';
export const ODYSSEUS_EXPLORER_V4_REVISION = 4;
export const ODYSSEUS_EXPLORER_V4_EXPECTED_JOINT_COUNT = 61;
export const ODYSSEUS_EXPLORER_V4_EXPECTED_SKINNED_MESH_COUNT = 1;
export const ODYSSEUS_EXPLORER_V4_SKIN_NAME = 'OdysseusSkin';

export const ODYSSEUS_EXPLORER_V5_FILENAME = 'Odysseus-Explorer-v5-rev4.glb';
export const ODYSSEUS_EXPLORER_V5_REVISION = 5;
export const ODYSSEUS_EXPLORER_V5_EXPECTED_BODY_JOINT_COUNT = 61;
export const ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME = 'OdysseusOuterTunic';
export const ODYSSEUS_EXPLORER_V5_ROBE_MORPH_NAMES = [
  'LowGuard',
  'KneeRight',
  'KneeLeft',
  'SideKick',
  'MantleClearance',
  'LegClearance',
  'StaffBend',
] as const;
export const ODYSSEUS_EXPLORER_V5_REVIEW_ACTIONS: readonly ReviewAction[] = [
  'JumpingJacks',
  'StaffMartialArts',
] as const;
export const ODYSSEUS_EXPLORER_V5_COURTYARD_ACTIONS: readonly CourtyardAction[] = [
  'OpenDoorPush',
  'OpenDoorPull',
  'SitDown',
  'SitIdle',
  'StandUp',
] as const;

export const ODYSSEUS_EXPLORER_V4_GESTURES: readonly Gesture[] = [
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
] as const;
export const ODYSSEUS_EXPLORER_V4_INTERACTION_CLIPS = [
  'StaffConjure',
  'TransfigureSpread',
] as const;
export const ODYSSEUS_EXPLORER_V4_ALL_CLIPS = [
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleStaff',
  'IdleHat',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
] as const;
export const ODYSSEUS_EXPLORER_V5_LEGACY_REV3_CLIPS = [
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleHat',
  'IdleStaff',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
  'JumpingJacks',
  'StaffMartialArts',
] as const;
export const ODYSSEUS_EXPLORER_V5_ALL_CLIPS = [
  'Idle',
  'Walk',
  'Explore',
  'IdleBeard',
  'IdleHat',
  'IdleStaff',
  'IdleBack',
  'StaffConjure',
  'TransfigureSpread',
  'JumpingJacks',
  'StaffMartialArts',
  'OpenDoorPush',
  'OpenDoorPull',
  'SitDown',
  'SitIdle',
  'StandUp',
] as const;
export const ODYSSEUS_EXPLORER_V4_MORPH_NAMES = [
  'Curious',
  'Smile',
  'Blink',
  'LookRight',
  'LookLeft',
  'Scrunch',
  'LookUp',
] as const;

export type Gesture = 'IdleBeard' | 'IdleStaff' | 'IdleHat' | 'IdleBack';
export type ReviewAction = 'JumpingJacks' | 'StaffMartialArts';
export type CourtyardAction =
  | 'OpenDoorPush'
  | 'OpenDoorPull'
  | 'SitDown'
  | 'SitIdle'
  | 'StandUp';

export interface CourtyardActionDrive {
  clip: CourtyardAction;
  timeSec: number;
  /** Optional smooth blend weight in `[0..1]` (defaults to `1.0`). */
  weight01?: number;
}

export interface ExternalActionDrive {
  clip: string;
  timeSec: number;
  /** Optional smooth blend weight in `[0..1]` (defaults to `1.0`). */
  weight01?: number;
  /** When true, applies only upper-body/staff/arm tracks while locomotion owns the legs. */
  upperOnly?: boolean;
}

export type Focus = { id: string; right: number; up: number }; // radians from body forward
export type Frame = {
  dt: number;
  distance: number; // post-collision ground distance this tick in model meters
  steering: boolean; // input, queued travel, turning or an immediate cancel request
  busy: boolean; // UI, transition, or other interaction
  focus?: Focus; // a deliberately targeted, visible archway or point of interest
  arrived?: boolean; // one tick on reaching the selected point
  hatClear?: boolean; // free radius 1.12 m, height 2.2 m from the soles
  wideClear: boolean; // at least 1.7 m around the player and 3.05 m vertically from the soles
  reducedMotion?: boolean;
  staffRaise01?: number;
  transfigureSpread01?: number;
  testOnce?: Gesture; // optional developer event, one tick
  reviewActionOnce?: ReviewAction; // optional one-shot stationary review action trigger
  cancelReviewAction?: boolean; // immediate cancel signal from player input or game event
  /** Full-body authored courtyard override (`OpenDoorPush`/`OpenDoorPull` or bench `SitDown`/`SitIdle`/`StandUp`). */
  courtyardAction?: CourtyardActionDrive | null;
  /** Runtime-registered external clip override (e.g. `AcceptKey`, `DrawKey`, `StowKey`, `UseKeyUnlock`, gate pushes). */
  externalAction?: ExternalActionDrive | null;
};

export type ExplorerV4Sample = {
  phase: number;
  fast: number;
  stride: number;
  clock: number;
  gesture: Gesture | undefined;
  g: number;
  weight: number;
  idleWeight: number;
  reviewAction: ReviewAction | undefined;
  reviewActionTime: number;
  reviewActionWeight: number;
  staffDissolve01: number;
  staffOnFloor: boolean;
  cast: number;
  wing: number;
  raise: number;
  spread: number;
  yaw: number;
  pitch: number;
  roll: number;
  face: {
    Curious: number;
    Smile: number;
    Blink: number;
    LookRight: number;
    LookLeft: number;
  };
  faceDelta: {
    Curious: number;
    Smile: number;
    LookRight: number;
    LookLeft: number;
  };
};

export type ExplorerV4Player = {
  update: (f: Frame) => ExplorerV4Sample | undefined;
  dispose: () => void;
  readonly gestureRevision: number;
  readonly availableReviewActions: readonly ReviewAction[];
  readonly availableCourtyardActions: readonly CourtyardAction[];
  triggerReviewAction: (action: ReviewAction, onComplete?: () => void) => boolean;
  cancelReviewAction: () => void;
  isReviewActionActive: () => boolean;
  isStaffGroundedLocked: () => boolean;
  registerExternalClips: (clips: readonly THREE.AnimationClip[]) => void;
  hasExternalClip: (clipName: string) => boolean;
  seekExternalClipPose: (clipName: string, timeSec: number) => boolean;
};

export type TravelController = ReturnType<typeof createTravel>;
export type ExplorerViewBinding = ReturnType<typeof bindExplorerView>;

const sat = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const a = sat(x);
  return a * a * (3 - 2 * a);
};
const damp = (a: number, b: number, dt: number, tau: number) =>
  a + (b - a) * -Math.expm1(-dt / tau);
const limit = (x: number, m: number) => Math.max(-m, Math.min(m, x));

/**
 * Strips the `Mantle_` tailoring bone prefix ONLY when comparing track names so
 * `OdysseusOuterTunic` (`OdysseusTailoring`) mirrors body upper/lower track filtering
 * identically without altering the bound `KeyframeTrack.name`.
 */
export function stripMantleTrackPrefix(trackOrNodeName: string): string {
  return trackOrNodeName.startsWith('Mantle_') ? trackOrNodeName.slice(7) : trackOrNodeName;
}

export function isExplorerLegTrackName(trackName: string): boolean {
  const comparable = stripMantleTrackPrefix(trackName);
  return /^(Pelvis|(?:Left|Right)(?:Robe|Hem|Thigh|Shin|Foot))/.test(comparable);
}

export function isSunStaffTrackName(trackName: string): boolean {
  return /^SunStaff\./.test(trackName);
}

export const ODYSSEUS_CHAIR_RELAX_CLIP_NAMES = [
  'ChairSitDown',
  'ChairSitRelaxIdle',
  'ChairStandUp',
] as const;

export type OdysseusChairRelaxClipName = (typeof ODYSSEUS_CHAIR_RELAX_CLIP_NAMES)[number];

interface ChairMorphTrackSpec {
  readonly node: string;
  readonly rows: readonly (readonly number[])[];
  readonly targetNames: readonly string[];
}

interface ChairLiteTrackSpec {
  readonly trackName: string;
  readonly rows: readonly (readonly number[])[];
}

export interface ChairRelaxGltfLike {
  readonly animations: readonly THREE.AnimationClip[];
  readonly userData?: {
    readonly chairRelaxRevision?: number;
    readonly chairMorphTracks?: Readonly<Record<string, readonly ChairMorphTrackSpec[]>>;
    readonly chairLiteTracks?: Readonly<Record<string, readonly ChairLiteTrackSpec[]>>;
  };
  readonly parser?: {
    readonly json?: {
      readonly extras?: {
        readonly chairRelaxRevision?: number;
        readonly chairMorphTracks?: Readonly<Record<string, readonly ChairMorphTrackSpec[]>>;
        readonly chairLiteTracks?: Readonly<Record<string, readonly ChairLiteTrackSpec[]>>;
      };
    };
  };
}

const CHAIR_DEG = Math.PI / 180;

const CHAIR_SEATED_CARRIAGE_OFFSET: Readonly<
  Record<string, { readonly x: number; readonly y: number; readonly z: number }>
> = {
  Spine: { x: 2.6 * CHAIR_DEG, y: 0, z: 0 },
  Chest: { x: 3.4 * CHAIR_DEG, y: 0, z: 0 },
  Neck: { x: 0.9 * CHAIR_DEG, y: 0, z: 0 },
  Head: { x: 1.3 * CHAIR_DEG, y: 0, z: 0 },
  LeftClavicle: { x: 0, y: 0, z: -1.5 * CHAIR_DEG },
  RightClavicle: { x: 0, y: 0, z: 1.5 * CHAIR_DEG },
};

const CHAIR_MANTLE_PARENT_BONE: Readonly<Record<string, string>> = {
  Mantle_Spine: 'Spine',
  Mantle_Chest: 'Chest',
  Mantle_LeftClavicle: 'LeftClavicle',
  Mantle_RightClavicle: 'RightClavicle',
};

function chairSmoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function getTrackBoneName(trackName: string): string | null {
  if (!trackName.endsWith('.quaternion')) return null;
  const stem = trackName.slice(0, -'.quaternion'.length);
  const slash = stem.lastIndexOf('/');
  return slash >= 0 ? stem.slice(slash + 1) : stem;
}

function sampleDeltaSeries(
  times: ArrayLike<number>,
  deltas: readonly (readonly [number, number, number])[],
  t: number
): readonly [number, number, number] {
  const n = times.length;
  if (n === 0 || deltas.length === 0) return [0, 0, 0];
  if (n === 1 || t <= times[0]!) return deltas[0]!;
  if (t >= times[n - 1]!) return deltas[n - 1]!;
  let lo = 0;
  let hi = n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (times[mid]! <= t) lo = mid;
    else hi = mid;
  }
  const dt = times[hi]! - times[lo]!;
  const u = dt > 1e-6 ? (t - times[lo]!) / dt : 0;
  const a = deltas[lo]!;
  const b = deltas[hi]!;
  return [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
}

/**
 * Refines cloned `ChairSitDown`, `ChairSitRelaxIdle`, and `ChairStandUp` quaternion tracks so
 * Odysseus carries a powerful, broad-shouldered, dignified, and deeply relaxed posture in The
 * Sun & Owl's wingback armchair (eliminating the original `-34°` forward hunch during sit/stand
 * and the `-13°` chin-to-chest slump + shoulder droop during the sigh), while keeping all
 * standing/seated seam boundaries and matching `Mantle_*` cloak bones 100% locked.
 */
export function refineChairRelaxPostureTracks(clip: THREE.AnimationClip): void {
  const clipName = clip.name;
  const isTransition = clipName === 'ChairSitDown' || clipName === 'ChairStandUp';
  const isIdle = clipName === 'ChairSitRelaxIdle';
  if (!isTransition && !isIdle) return;

  const qScratch = new THREE.Quaternion();
  const prevQ = new THREE.Quaternion();
  const eScratch = new THREE.Euler(0, 0, 0, 'XYZ');

  // Record exact Euler deltas per primary body bone so matching `Mantle_*` cloak bones shift identically
  const bodyDeltas = new Map<
    string,
    { readonly times: ArrayLike<number>; readonly deltas: Array<readonly [number, number, number]> }
  >();

  const applyEulerDeltasToTrack = (
    track: THREE.KeyframeTrack,
    getDeltaAtIndex: (i: number, t: number, ex: number, ey: number, ez: number) => readonly [number, number, number]
  ): Array<readonly [number, number, number]> => {
    const times = track.times;
    const n = times.length;
    const src = track.values;
    const nextVals = new Float32Array(src.length);
    const recorded: Array<readonly [number, number, number]> = new Array(n);

    for (let i = 0; i < n; i++) {
      const o = i * 4;
      qScratch.set(src[o]!, src[o + 1]!, src[o + 2]!, src[o + 3]!);
      eScratch.setFromQuaternion(qScratch, 'XYZ');
      const [dx, dy, dz] = getDeltaAtIndex(i, times[i]!, eScratch.x, eScratch.y, eScratch.z);
      recorded[i] = [dx, dy, dz];
      eScratch.set(eScratch.x + dx, eScratch.y + dy, eScratch.z + dz, 'XYZ');
      qScratch.setFromEuler(eScratch);
      if (i > 0 && qScratch.dot(prevQ) < 0) {
        qScratch.set(-qScratch.x, -qScratch.y, -qScratch.z, -qScratch.w);
      }
      prevQ.copy(qScratch);
      nextVals[o] = qScratch.x;
      nextVals[o + 1] = qScratch.y;
      nextVals[o + 2] = qScratch.z;
      nextVals[o + 3] = qScratch.w;
    }
    track.values = nextVals;
    return recorded;
  };

  // Pass 1: Primary skeleton bones (`Pelvis`, `Spine`, `Chest`, `Neck`, `Head`, `LeftClavicle`, `RightClavicle`)
  for (const track of clip.tracks) {
    const bone = getTrackBoneName(track.name);
    if (!bone || bone in CHAIR_MANTLE_PARENT_BONE) continue;
    const isTorso = bone === 'Pelvis' || bone === 'Spine' || bone === 'Chest';
    const isHeadNeck = bone === 'Neck' || bone === 'Head';
    const isClavicle = bone === 'LeftClavicle' || bone === 'RightClavicle';
    if (!isTorso && !isHeadNeck && !isClavicle) continue;

    const times = track.times;
    const n = times.length;
    if (n === 0 || track.values.length < n * 4) continue;
    const dur = times[n - 1]! > 1e-5 ? times[n - 1]! : Math.max(clip.duration, 1e-5);
    const seatedOffset = CHAIR_SEATED_CARRIAGE_OFFSET[bone] ?? { x: 0, y: 0, z: 0 };

    // Read endpoint Euler angles for exact seam-preserving baseline interpolation
    qScratch.set(track.values[0]!, track.values[1]!, track.values[2]!, track.values[3]!);
    eScratch.setFromQuaternion(qScratch, 'XYZ');
    const startX = eScratch.x;
    const startY = eScratch.y;
    const startZ = eScratch.z;

    const lastO = (n - 1) * 4;
    qScratch.set(
      track.values[lastO]!,
      track.values[lastO + 1]!,
      track.values[lastO + 2]!,
      track.values[lastO + 3]!
    );
    eScratch.setFromQuaternion(qScratch, 'XYZ');
    const endX = eScratch.x;
    const endY = eScratch.y;
    const endZ = eScratch.z;

    const recorded = applyEulerDeltasToTrack(track, (_i, t, ex, ey, ez) => {
      if (isTransition) {
        const u = Math.max(0, Math.min(1, t / dur));
        const seatedWeight =
          clipName === 'ChairSitDown'
            ? chairSmoothstep01((u - 0.52) / 0.48)
            : 1 - chairSmoothstep01(u / 0.48);
        const baseX = startX + (endX - startX) * u;
        const baseY = startY + (endY - startY) * u;
        const baseZ = startZ + (endZ - startZ) * u;

        let dx = seatedOffset.x * seatedWeight;
        let dy = seatedOffset.y * seatedWeight;
        let dz = seatedOffset.z * seatedWeight;

        if (isTorso) {
          // Remove 62% of the frail forward stoop (`ex < baseX`) and 55% of sideways torso twist
          const devX = ex - baseX;
          if (devX < 0) dx += -0.62 * devX;
          dy += -0.55 * (ey - baseY);
          dz += -0.55 * (ez - baseZ);
        } else if (isHeadNeck) {
          // Keep neck & head steady and poised rather than craning upward/sideways during sit/stand
          dx += -0.65 * (ex - baseX);
          dy += -0.65 * (ey - baseY);
          dz += -0.65 * (ez - baseZ);
        }
        return [dx, dy, dz];
      }

      // `ChairSitRelaxIdle`: regal, open-chested hearthside repose (`seatedWeight = 1`)
      let dx = seatedOffset.x;
      const dy = seatedOffset.y;
      let dz = seatedOffset.z;

      if (bone === 'Spine' || bone === 'Chest') {
        const devX = ex - startX;
        if (devX < 0) {
          // Turn the sigh's forward slump into a calm, gentle settle-back into the wingback cushion
          dx += -1.35 * devX;
        }
      } else if (isHeadNeck) {
        const devX = ex - startX;
        if (devX < 0) {
          // Eliminate 82% of the chin-to-chest drop so Odysseus gazes calmly and proudly during his sigh
          dx += -0.82 * devX;
        } else {
          // Temper the upward inhale tilt slightly for composed, unhurried nobility
          dx += -0.3 * devX;
        }
      } else if (bone === 'LeftClavicle') {
        const devZ = ez - startZ;
        if (devZ > 0) dz += -0.68 * devZ;
      } else if (bone === 'RightClavicle') {
        const devZ = ez - startZ;
        if (devZ < 0) dz += -0.68 * devZ;
      }
      return [dx, dy, dz];
    });

    bodyDeltas.set(bone, { times, deltas: recorded });
  }

  // Pass 2: Apply the exact same deltas to matching `Mantle_*` cloak bones so the mantle never separates
  for (const track of clip.tracks) {
    const bone = getTrackBoneName(track.name);
    if (!bone || !(bone in CHAIR_MANTLE_PARENT_BONE)) continue;
    const parentBone = CHAIR_MANTLE_PARENT_BONE[bone]!;
    const parentSeries = bodyDeltas.get(parentBone);
    if (!parentSeries) continue;
    applyEulerDeltasToTrack(track, (_i, t) =>
      sampleDeltaSeries(parentSeries.times, parentSeries.deltas, t)
    );
  }
}

/**
 * Returns freshly bound `ChairSitDown`, `ChairSitRelaxIdle`, and `ChairStandUp` clips for a mixer
 * on `actorScene` without mutating either the pinned actor GLB or the cached ChairRelax GLB:
 *   • Desktop Explorer: binds embedded `extras.chairMorphTracks` (`Smile`, `Blink`, tunic fold curves)
 *     into `NumberKeyframeTrack` lanes mapped through each mesh's `morphTargetDictionary`.
 *   • Mobile & Fire TV Lite: omits morph tracks cleanly (no morph targets on mesh) and applies the
 *     6 `extras.chairLiteTracks` translation overrides when pinned Fire TV Lite vertex counts match.
 */
export function bindChairRelaxClips(
  chairGltf: ChairRelaxGltfLike,
  actorScene: THREE.Object3D
): THREE.AnimationClip[] {
  const source =
    chairGltf.userData?.chairMorphTracks ?? chairGltf.parser?.json?.extras?.chairMorphTracks;
  if (!source) {
    throw new Error(
      'Missing chair morph curves. Pass the complete Odysseus-ChairRelax GLTFLoader result.'
    );
  }
  const skinMesh = actorScene.getObjectByName('OdysseusSkin') as THREE.Mesh | null;
  const tunicMesh = actorScene.getObjectByName('OdysseusOuterTunic') as THREE.Mesh | null;
  const isLiteRig =
    skinMesh?.geometry?.attributes?.position?.count === 12708 &&
    tunicMesh?.geometry?.attributes?.position?.count === 8143;
  const fit =
    chairGltf.userData?.chairLiteTracks ?? chairGltf.parser?.json?.extras?.chairLiteTracks;
  const revision =
    chairGltf.userData?.chairRelaxRevision ?? chairGltf.parser?.json?.extras?.chairRelaxRevision;

  return chairGltf.animations.map((original) => {
    const clip = original.clone();
    // Revision 2 already contains the fitted recline, boots-up, staff-across-lap, and matching mantle motion.
    if (revision !== 2) refineChairRelaxPostureTracks(clip);
    const morphEntries = source[clip.name] ?? [];
    for (const { node, rows, targetNames } of morphEntries) {
      const target = actorScene.getObjectByName(node) as THREE.Mesh | null;
      const influences = target?.morphTargetInfluences;
      if (!influences || influences.length === 0) continue;
      const size = influences.length;
      const data = new Float32Array(rows.length * size);
      const times = rows.map((row, i) => {
        for (let j = 0; j < targetNames.length; j++) {
          const slot = target.morphTargetDictionary?.[targetNames[j]!];
          if (slot !== undefined && slot < size) {
            data[i * size + slot] = row[j + 1] ?? 0;
          }
        }
        return row[0] ?? 0;
      });
      clip.tracks.push(new THREE.NumberKeyframeTrack(`${node}.morphTargetInfluences`, times, data));
    }
    if (isLiteRig && fit) {
      const liteEntries = fit[clip.name] ?? [];
      for (const { trackName, rows } of liteEntries) {
        const index = clip.tracks.findIndex((track) => track.name === trackName);
        if (index === -1) {
          throw new Error(`Missing chair track ${trackName}`);
        }
        const times = rows.map((row) => row[0] ?? 0);
        const values = rows.flatMap((row) => row.slice(1));
        clip.tracks[index] = new THREE.VectorKeyframeTrack(trackName, times, values);
      }
    }
    return clip;
  });
}

// One intent per simulation step. x,z are a desired world heading, never the rendered yaw.
// In wheel mode x,z point FORWARD. For a path, remaining is to its stopping point in meters.
export type Motion = {
  dt: number;
  now: number;
  mode: 'drive' | 'goal' | 'wheel' | 'stop';
  x: number;
  z: number;
  amount?: number;
  remaining?: number;
  turning?: boolean;
  measured?: boolean;
  approach?: number; // distance to the entrance zone only when intentionally approaching it
  maxPace?: number; // optional brisk walk/sprint pace override (defaults to 1.8 when omitted)
};

export function createTravel() {
  let speed = 0,
    lastX = 0,
    lastZ = 0,
    queue = 0,
    lastAt = -Infinity,
    peak = 0,
    falling = 0,
    recent = 0;
  let muted = false;
  let previous: Motion['mode'] = 'stop';
  function reset() {
    speed = lastX = lastZ = queue = peak = falling = recent = 0;
    previous = 'stop';
    lastAt = -Infinity;
    muted = false;
  }
  // Drain late momentum events from the same scroll burst after arrival or a turn.
  function brakeWheel() {
    if (recent !== 0) muted = true;
    queue = speed = 0;
  }
  // Call once from the input handler. Use the same monotonic seconds as step().
  function wheel(meters: number, now: number) {
    if (!Number.isFinite(meters) || !Number.isFinite(now) || !meters) return;
    const a = Math.abs(meters),
      dir = Math.sign(meters);
    if (now - lastAt > 0.115 || now < lastAt || dir * recent < 0) reset();
    if (muted) {
      lastAt = now;
      return;
    }
    const prev = Math.abs(recent);
    falling = a < prev * 0.97 ? falling + 1 : a > prev * 1.2 ? 0 : falling;
    recent = meters;
    lastAt = now;
    peak = Math.max(peak, a);
    // Ignore a dwindling trackpad tail. A fresh burst or reversal takes effect immediately.
    if (falling >= 3 && a < 0.34 * peak) {
      brakeWheel();
      return;
    }
    if (a > prev * 1.4) peak = a;
    queue = dir * Math.min(0.105, Math.abs(queue) + a);
  }
  function step(m: Motion) {
    const dt = m.dt,
      roll = m.mode === 'wheel',
      path = m.mode === 'goal';
    const len = Math.hypot(m.x, m.z);
    const stop = () => {
      if (muted || previous === 'wheel') {
        brakeWheel();
        previous = 'stop';
      } else reset();
      return { x: 0, z: 0, meters: 0 };
    };
    if (
      !Number.isFinite(dt) ||
      dt <= 0 ||
      !Number.isFinite(m.now) ||
      !(len > 1e-6) ||
      !Number.isFinite(len) ||
      m.mode === 'stop'
    )
      return stop();
    if (roll && m.turning) {
      brakeWheel();
      return stop();
    }
    if (!roll && recent !== 0 && !muted) brakeWheel();
    if (roll && (!queue || m.now - lastAt > 0.085 || m.now < lastAt)) {
      // Remember tail detection until the next event even when the queue is empty.
      speed = 0;
      return { x: 0, z: 0, meters: 0 };
    }
    const sign = roll ? Math.sign(queue) : 1;
    const x = (m.x * sign) / len,
      z = (m.z * sign) / len;
    const dot = lastX * x + lastZ * z;
    if (previous !== m.mode || dot < 0.25) speed = 0;
    previous = m.mode;
    lastX = x;
    lastZ = z;
    const left = path ? (m.remaining ?? 0) : roll ? Math.abs(queue) : Infinity;
    const input = sat(m.amount ?? 1);
    if (!(left > 1e-6) || (path && !Number.isFinite(left)) || !(input > 0)) return stop();
    const customPace =
      !m.measured && m.maxPace !== undefined && Number.isFinite(m.maxPace) && m.maxPace > 0
        ? m.maxPace
        : undefined;
    let pace = m.measured ? 1 : (customPace ?? 1.8);
    // Only slow down at the chosen entrance, never while passing adjacent archways.
    if (m.approach !== undefined && Number.isFinite(m.approach))
      pace = Math.min(pace, 0.88 + 0.92 * ease((m.approach - 0.1) / 0.68));
    if (path) {
      const pathCap = customPace !== undefined ? Math.max(0.8, customPace * 0.55) : 0.8;
      pace = Math.min(
        pace,
        pathCap + (pace - pathCap) * ease((left - 0.09) / 0.68),
        Math.sqrt(2 * 16 * left)
      );
    }
    const target = pace * input;
    if (speed === 0) speed = Math.min(target, customPace !== undefined ? Math.max(0.48, pace * 0.34) : 0.48);
    const accel = customPace !== undefined && pace > 1.8 ? Math.max(10, pace * 5.2) : 10;
    speed = Math.min(target, speed + accel * dt);
    const meters = Math.min(left, speed * dt);
    if (roll) queue = sign * Math.max(0, left - meters);
    if (path && meters >= left - 1e-6) reset();
    return { x: x * meters, z: z * meters, meters };
  }
  return { step, reset, wheel, brakeWheel };
}

// Only pass currently usable archways. Preserve ordinary look selection away from a pad.
export function archwayChoice(
  current: string | undefined,
  lookedAt: string | undefined,
  usable: readonly { id: string; insidePad: boolean; distance: number }[]
) {
  let best: string | undefined,
    near = Infinity;
  for (const door of usable) {
    if (!door.insidePad) continue;
    if (door.id === current) return current;
    if (door.distance < near) {
      best = door.id;
      near = door.distance;
    }
  }
  return best ?? lookedAt;
}

const fade = (x: number) => {
  const t = sat(x);
  return sat(t * t * t * (10 + t * (-15 + 6 * t)));
};
const towards = (a: number, b: number, d: number) => a + limit(b - a, d);

/** Body blend duration (0.15 s, right inside the required 0.12–0.18 s window). */
export const REVIEW_ACTION_BODY_BLEND_SEC = 0.15;
// Clip-local time in seconds. The jacks clip includes both bends and starts and ends equipped.
const JACKS_RELEASE = 1.05;
const JACKS_GRAB = 6.15;
/** Re-equip only if the player interrupts while the staff is on the ground. */
export const REVIEW_STAFF_DISSOLVE_SEC = 0.13;
/** Rapid staff dissolve-out duration when player input interrupts JumpingJacks while staff is on the floor. */
export const REVIEW_STAFF_CANCEL_DISSOLVE_SEC = 0.065;

type ReviewActionLifecycle =
  | {
      action: 'JumpingJacks';
      phase: 'playing' | 'exit-dissolve-out' | 'exit-reveal-held';
      clipTime: number;
      clipDuration: number;
      bodyBlendProgress01: number;
      staffDissolveProgress01: number;
      staffOnFloor: boolean;
      cancelled: boolean;
      onComplete?: () => void;
    }
  | {
      action: 'StaffMartialArts';
      phase: 'playing' | 'cancelling';
      clipTime: number;
      clipDuration: number;
      bodyBlendProgress01: number;
      cancelled: boolean;
      onComplete?: () => void;
    };

export interface ExplorerStateOptions {
  gestureRevision?: number;
  reviewActionSeconds?: Partial<Record<ReviewAction, number>>;
}

export function explorerState(
  seconds: Record<Gesture, number>,
  random = Math.random,
  options?: ExplorerStateOptions
) {
  const revision = options?.gestureRevision ?? ODYSSEUS_EXPLORER_V4_REVISION;
  const actionSeconds = options?.reviewActionSeconds ?? {};

  let raise = 0,
    spread = 0,
    clock = 0,
    idle = 0,
    phase = 0,
    moving = 0,
    fast = 0;
  type LiveIdleItem = Gesture | ReviewAction;
  let last: LiveIdleItem | undefined,
    gesture: Gesture | undefined,
    g = 0,
    rate = 1,
    returning = 0;
  let review: ReviewActionLifecycle | undefined;
  let queuedReview: { action: ReviewAction; onComplete?: () => void } | undefined;

  // Automatic live idle schedule: 15–20 s quiet gap between idle animations,
  // rotating fairly through the 4 idle gestures plus live JumpingJacks & StaffMartialArts when available.
  const gestures: Gesture[] = ['IdleBeard', 'IdleStaff', 'IdleHat', 'IdleBack'];
  const liveIdlePool: LiveIdleItem[] = [...gestures];
  if (typeof actionSeconds.JumpingJacks === 'number' && actionSeconds.JumpingJacks > 0) {
    liveIdlePool.push('JumpingJacks');
  }
  if (typeof actionSeconds.StaffMartialArts === 'number' && actionSeconds.StaffMartialArts > 0) {
    liveIdlePool.push('StaffMartialArts');
  }
  const interval = () => 15 + 5 * random();
  let next = interval();
  let remaining: LiveIdleItem[] = liveIdlePool.slice();
  let focusId = '',
    dwell = 0,
    attention = 0,
    smile = 0,
    glance = 0;
  let yaw = 0,
    pitch = 0,
    roll = 0,
    brow = 0.19,
    warmth = 0.178;
  let blinkIn = 1.6 + random() * 3.1,
    blinkTime = 1;
  let lastCanStartReview = false;

  function clearReviewCallback() {
    if (review) {
      review.onComplete = undefined;
    }
  }

  function interruptReviewNow() {
    queuedReview = undefined;
    if (!review) return;
    clearReviewCallback();
    review.cancelled = true;
    if (review.action === 'StaffMartialArts') {
      review.phase = 'cancelling';
    } else {
      // JumpingJacks: never interpolate visible staff through body and never leave staff on ground.
      if (review.staffOnFloor) {
        review.phase = 'exit-dissolve-out';
      } else {
        review.phase = 'exit-reveal-held';
      }
    }
  }

  function requestReviewAction(action: ReviewAction, onComplete?: () => void): boolean {
    const dur = actionSeconds[action];
    if (typeof dur !== 'number' || !(dur > 0)) return false;
    if (!lastCanStartReview || review || gesture) return false;
    queuedReview = { action, onComplete };
    return true;
  }

  function isReviewActionActive(): boolean {
    return review !== undefined || queuedReview !== undefined;
  }

  function isStaffGroundedLocked(): boolean {
    return review !== undefined && review.action === 'JumpingJacks' && review.staffOnFloor;
  }

  function sample(f: Frame): ExplorerV4Sample | undefined {
    const dt = f.dt;
    if (!(dt > 0) || !Number.isFinite(dt)) return;

    // Never translate the actor while the staff is on the ground.
    const rawDist = Number.isFinite(f.distance) ? Math.max(0, f.distance) : 0;
    const m = isStaffGroundedLocked() ? 0 : rawDist;
    const speed = m / dt;
    clock += dt;

    const wishRaise = sat(f.staffRaise01 || 0),
      wishSpread = sat(f.transfigureSpread01 || 0);
    // Follow the native curves. Ease discrete state changes without delaying player input.
    raise = towards(raise, wishRaise, dt / 0.38);
    spread = towards(spread, wishSpread, dt / 0.36);
    const wing = fade(spread / 0.42),
      cast = (1 - wing) * fade(raise / 0.42);
    const busy = f.busy || raise > 0 || spread > 0;
    fast = damp(fast, ease((speed - 1) / 0.69), dt, 0.066);
    phase = (phase + m / (1.4 + 0.22 * fast)) % 1;
    moving = towards(moving, speed > 0.012 ? 1 : 0, dt / (speed > 0.012 ? 0.125 : 0.175));
    const stride = ease(moving);
    const quiet = !busy && !f.steering && speed < 0.012 && !f.reducedMotion;

    // Check interruption of active/queued review action on player input, game event, or lost clearance
    const shouldCancelReview =
      Boolean(f.cancelReviewAction) ||
      !quiet ||
      !f.wideClear ||
      rawDist / dt >= 0.012;
    if (shouldCancelReview && ((review && !review.cancelled) || queuedReview)) {
      interruptReviewNow();
    }

    // Inline frame-triggered reviewActionOnce (starts only from safe stationary idle with wideClear)
    const canStartSafeIdle =
      quiet && moving === 0 && !gesture && !review && Boolean(f.wideClear);
    lastCanStartReview = canStartSafeIdle;

    const requestedFromFrame =
      f.reviewActionOnce && actionSeconds[f.reviewActionOnce]
        ? { action: f.reviewActionOnce, onComplete: undefined }
        : undefined;
    const toStart = queuedReview ?? requestedFromFrame;
    queuedReview = undefined;

    function launchReviewAction(action: ReviewAction, onComplete?: () => void) {
      const clipDuration = actionSeconds[action]!;
      last = action;
      idle = 0;
      next = interval();
      if (action === 'JumpingJacks') {
        review = {
          action: 'JumpingJacks',
          phase: 'playing',
          clipTime: 0,
          clipDuration,
          bodyBlendProgress01: 0,
          staffDissolveProgress01: 0,
          staffOnFloor: false,
          cancelled: false,
          onComplete,
        };
      } else {
        review = {
          action: 'StaffMartialArts',
          phase: 'playing',
          clipTime: 0,
          clipDuration,
          bodyBlendProgress01: 0,
          cancelled: false,
          onComplete,
        };
      }
    }

    const hadActiveIdleAtTickStart = Boolean(review || gesture);

    if (toStart && canStartSafeIdle) {
      remaining = remaining.filter((k) => k !== toStart.action);
      launchReviewAction(toStart.action, toStart.onComplete);
    } else if (!hadActiveIdleAtTickStart) {
      if (!quiet && idle > 0) next = interval();
      idle = quiet ? idle + dt : 0;

      if (quiet && moving === 0 && (f.testOnce || idle + 1e-9 >= next)) {
        const isSafeItem = (k: LiveIdleItem) => {
          if (k === 'IdleHat') return Boolean(f.hatClear ?? f.wideClear);
          if (k === 'IdleBack' || k === 'JumpingJacks' || k === 'StaffMartialArts') {
            return Boolean(f.wideClear);
          }
          return true;
        };
        let pick: LiveIdleItem | undefined = f.testOnce;
        if (!pick) {
          const eligible = (k: LiveIdleItem) => k !== last && isSafeItem(k);
          let choices = remaining.filter(eligible);
          if (!choices.length) {
            remaining = liveIdlePool.slice();
            choices = remaining.filter(eligible);
          }
          if (choices.length) pick = choices[Math.floor(random() * choices.length)];
        }
        if (pick && isSafeItem(pick)) {
          if (!f.testOnce) remaining = remaining.filter((k) => k !== pick);
          if (pick === 'JumpingJacks' || pick === 'StaffMartialArts') {
            launchReviewAction(pick);
          } else {
            gesture = pick;
            last = pick;
            g = 0;
            rate = 1;
            returning = 0;
            idle = 0;
            next = interval();
          }
        }
      }
    }

    let reviewAction: ReviewAction | undefined;
    let reviewActionTime = 0;
    let reviewActionWeight = 0;
    let staffDissolve01 = 0;
    let staffOnFloor = false;

    if (review) {
      if (review.action === 'StaffMartialArts' || review.phase === 'playing') {
        if (review.phase === 'playing') {
          review.clipTime = Math.min(review.clipDuration, review.clipTime + dt);
          if (review.action === 'JumpingJacks') {
            // Lock only between the two authored hand contacts. Never switch a visible prop.
            review.staffOnFloor =
              review.clipTime >= JACKS_RELEASE - 1e-6 && review.clipTime <= JACKS_GRAB + 1e-6;
            staffOnFloor = review.staffOnFloor;
          }
          const remainingTime = review.clipDuration - review.clipTime;
          if (remainingTime <= REVIEW_ACTION_BODY_BLEND_SEC) {
            review.bodyBlendProgress01 = sat(remainingTime / REVIEW_ACTION_BODY_BLEND_SEC);
          } else {
            review.bodyBlendProgress01 = towards(
              review.bodyBlendProgress01,
              1,
              dt / REVIEW_ACTION_BODY_BLEND_SEC
            );
          }
          reviewAction = review.action;
          reviewActionTime = review.clipTime;
          reviewActionWeight = ease(review.bodyBlendProgress01) * Math.max(0, 1 - wing - cast);
          if (review.clipTime >= review.clipDuration - 1e-6 && review.bodyBlendProgress01 <= 1e-5) {
            const cb = !review.cancelled ? review.onComplete : undefined;
            review = undefined;
            reviewAction = undefined;
            reviewActionTime = 0;
            reviewActionWeight = 0;
            idle = 0;
            next = interval();
            cb?.();
          }
        } else {
          // Cancelling on player input or game event: blend smoothly over 0.15 s with zero hard reset
          review.bodyBlendProgress01 = towards(
            review.bodyBlendProgress01,
            0,
            dt / REVIEW_ACTION_BODY_BLEND_SEC
          );
          reviewAction = review.action;
          reviewActionTime = review.clipTime;
          reviewActionWeight = ease(review.bodyBlendProgress01) * Math.max(0, 1 - wing - cast);
          if (review.bodyBlendProgress01 <= 1e-5 || wing + cast >= 0.999999) {
            review = undefined;
            reviewAction = undefined;
            reviewActionTime = 0;
            reviewActionWeight = 0;
            idle = 0;
            next = interval();
          }
        }
      } else {
        // Interrupted while exercising. The completed, uninterrupted sequence never fades.
        if (review.phase === 'exit-dissolve-out') {
          review.staffDissolveProgress01 = towards(
            review.staffDissolveProgress01,
            1,
            dt / REVIEW_STAFF_CANCEL_DISSOLVE_SEC
          );
          review.bodyBlendProgress01 = towards(
            review.bodyBlendProgress01,
            0,
            dt / REVIEW_ACTION_BODY_BLEND_SEC
          );
          if (review.staffDissolveProgress01 >= 1 - 1e-6) {
            review.staffDissolveProgress01 = 1;
            // Switch transform back to held pose STRICTLY while invisible (staffDissolve01 === 1)!
            review.staffOnFloor = false;
            review.phase = 'exit-reveal-held';
          }
        } else if (review.phase === 'exit-reveal-held') {
          // Reveal equipped staff back in hand while finishing body blend
          review.staffDissolveProgress01 = towards(
            review.staffDissolveProgress01,
            0,
            dt / REVIEW_STAFF_DISSOLVE_SEC
          );
          review.bodyBlendProgress01 = towards(
            review.bodyBlendProgress01,
            0,
            dt / REVIEW_ACTION_BODY_BLEND_SEC
          );
        }

        if (review) {
          staffOnFloor = review.staffOnFloor;
          staffDissolve01 = ease(review.staffDissolveProgress01);
          reviewAction = 'JumpingJacks';
          reviewActionTime = review.clipTime;
          reviewActionWeight = ease(review.bodyBlendProgress01) * Math.max(0, 1 - wing - cast);

          if (
            review.phase === 'exit-reveal-held' &&
            review.staffDissolveProgress01 <= 1e-5 &&
            review.bodyBlendProgress01 <= 1e-5
          ) {
            const cb = !review.cancelled ? review.onComplete : undefined;
            review = undefined;
            reviewAction = undefined;
            reviewActionTime = 0;
            reviewActionWeight = 0;
            staffDissolve01 = 0;
            staffOnFloor = false;
            idle = 0;
            next = interval();
            cb?.();
          }
        }
      }
    }

    const quietWithoutReview = quiet && !review;
    if (gesture) {
      const len = seconds[gesture];
      if (
        !returning &&
        (!quietWithoutReview ||
          (gesture === 'IdleBack' && !f.wideClear) ||
          (gesture === 'IdleHat' && !(f.hatClear ?? f.wideClear)))
      ) {
        // Smoothly change velocity along the existing path. Legs are free immediately.
        returning = (g < len * 0.5 ? -1 : 1) * Math.min(2.35, 1 + Math.min(g, len - g) * 0.76);
      }
      if (returning) rate = towards(rate, returning, dt * 13);
      g += dt * rate;
      if (g <= 0 || g >= len || wing + cast >= 0.999999) {
        gesture = undefined;
        g = returning = 0;
        idle = 0;
        next = interval();
      }
    }
    const span = gesture === 'IdleStaff' ? 0.59 : 0.46;
    const gw = gesture ? fade(g / span) * fade((seconds[gesture] - g) / span) : 0;
    const idleWeight = gw * Math.max(0, 1 - wing - cast - reviewActionWeight);
    const weight = sat(idleWeight + reviewActionWeight + cast + wing);
    const focus = f.focus && !busy && !review && Math.abs(f.focus.right) < 1.18 ? f.focus : undefined;
    if ((focus?.id || '') !== focusId) {
      focusId = focus?.id || '';
      dwell = 0;
    }
    const prev = dwell;
    dwell = focus ? dwell + dt : 0;
    if (prev < 0.28 && dwell >= 0.28 && attention <= 0 && !gesture && !review && !f.reducedMotion)
      attention = 1.85;
    if (f.arrived && !busy && !f.reducedMotion && !gesture && !review) smile = 1.9;
    const pulse = (left: number, total: number) =>
      ease((total - left) / 0.24) * ease(left / 0.79);
    const notice = pulse(attention, 1.85),
      pleased = pulse(smile, 1.9);
    attention = Math.max(0, attention - dt);
    smile = Math.max(0, smile - dt);
    const direct = focus && dwell > 0.2 && !f.reducedMotion ? 1 : 0;
    const strength =
      direct * (1 - weight) * (1 - 0.45 * stride) * (0.46 + 0.54 * ease((3.8 - dwell) / 1.4));
    const side = limit(focus?.right || 0, 0.75),
      up = limit(focus?.up || 0, 0.45);
    const still = f.reducedMotion || busy || Boolean(review);
    yaw = damp(yaw, -limit(side * 0.69, 0.32) * strength, dt, 0.17);
    pitch = damp(pitch, limit(up * 0.8, 0.16) * strength, dt, 0.18);
    roll = damp(roll, limit(-side * 0.12, 0.055) * strength * notice, dt, 0.27);
    glance = damp(glance, still ? 0 : limit(side * 1.8 * strength, 0.93), dt, 0.07);
    brow = damp(
      brow,
      still
        ? 0.16
        : 0.225 + 0.029 * Math.sin(1.06 * clock) + 0.079 * stride + 0.5 * notice * (1 - weight),
      dt,
      0.14
    );
    warmth = damp(
      warmth,
      still ? 0.15 : 0.213 + 0.028 * Math.sin(0.74 * clock) + 0.043 * stride + 0.36 * pleased,
      dt,
      0.2
    );

    // On v5 (`gestureRevision >= 5`), clips already contain baked expressions & natural blinks on OdysseusSkin.
    // Never layer procedural blinks on top of v5's baked expressions.
    let blink = 0;
    if (revision < ODYSSEUS_EXPLORER_V5_REVISION) {
      blinkIn -= dt;
      if (blinkIn <= 0) {
        blinkTime = 0;
        blinkIn = 2.8 + random() * 4.9;
      }
      blink = ease(blinkTime / 0.073) * ease((0.19 - blinkTime) / 0.108);
      blinkTime += dt;
    }

    lastCanStartReview = quiet && moving === 0 && !gesture && !review && Boolean(f.wideClear);

    return {
      phase,
      fast,
      stride,
      clock,
      gesture,
      g,
      weight,
      idleWeight,
      reviewAction,
      reviewActionTime,
      reviewActionWeight,
      staffDissolve01,
      staffOnFloor,
      cast,
      wing,
      raise,
      spread,
      yaw: yaw * (1 - weight),
      pitch: pitch * (1 - weight),
      roll: roll * (1 - weight),
      face: {
        Curious: Math.min(0.83, brow) * (1 - 0.82 * blink),
        Smile: Math.min(0.68, warmth) * (1 - 0.47 * blink),
        Blink: blink,
        LookRight: Math.max(0, glance) * (1 - blink),
        LookLeft: Math.max(0, -glance) * (1 - blink),
      },
      faceDelta: {
        Curious: still ? 0 : 0.34 * notice * (1 - weight),
        Smile: still ? 0 : 0.28 * pleased * (1 - weight),
        LookRight: Math.max(0, glance),
        LookLeft: Math.max(0, -glance),
      },
    };
  }
  return {
    sample,
    requestReviewAction,
    cancelReviewAction: interruptReviewNow,
    isReviewActionActive,
    isStaffGroundedLocked,
  };
}

// Pass the loaded GLTF scene, never the controller or the camera.
export function createExplorer(root: THREE.Object3D, clips: THREE.AnimationClip[]): ExplorerV4Player {
  function clip(name: string) {
    const c = clips.find((item) => item.name === name);
    if (!c) throw new Error('Missing Odysseus clip ' + name);
    return c;
  }
  const gestures: Gesture[] = ['IdleBeard', 'IdleStaff', 'IdleHat', 'IdleBack'];
  const lengths = {} as Record<Gesture, number>;
  for (const k of gestures) lengths[k] = clip(k).duration;

  const avatar = root.getObjectByName('Odysseus');
  const revision = avatar?.userData?.gestureRevision;
  const isV4OrV5 =
    revision === ODYSSEUS_EXPLORER_V4_REVISION || revision === ODYSSEUS_EXPLORER_V5_REVISION;

  // Drive facial expressions ONLY on OdysseusSkin (leaving OdysseusOuterTunic to the mixer).
  const explicitBodySkin = root.getObjectByName(ODYSSEUS_EXPLORER_V4_SKIN_NAME) as
    | THREE.SkinnedMesh
    | undefined;
  let face: THREE.SkinnedMesh | undefined =
    explicitBodySkin && explicitBodySkin.isSkinnedMesh ? explicitBodySkin : undefined;
  if (!face) {
    root.traverse((obj) => {
      const skin = obj as THREE.SkinnedMesh;
      if (skin.isSkinnedMesh && skin.morphTargetDictionary?.Curious !== undefined) face = skin;
    });
  }
  const head = root.getObjectByName('Head');
  const staff = root.getObjectByName('SunStaff');
  const socket = root.getObjectByName('RightHandSocket');
  if (
    !isV4OrV5 ||
    !face?.morphTargetInfluences ||
    !face.morphTargetDictionary ||
    !head ||
    !staff ||
    !socket ||
    !staff.parent
  )
    throw new Error('Incomplete Odysseus rig');

  const weights = face.morphTargetInfluences,
    dict = face.morphTargetDictionary;
  // Keep the clip's numbers separate from gaze and blinking during navigation.
  const names = ['Curious', 'Smile', 'Blink', 'LookRight', 'LookLeft', 'Scrunch', 'LookUp'];
  if (weights.length !== 7 || names.some((k) => dict[k] === undefined))
    throw new Error('Missing facial controls on OdysseusSkin');

  const neutral = weights.slice(),
    animated = weights.slice();
  // Three.js caches unchanged track samples. Resetting robe weights to neutral here
  // would erase held fabric corrections until the next key value changes.
  function restoreExpression() {
    for (let i = 0; i < weights.length; i++) weights[i] = animated[i]!;
  }

  for (const name of [...gestures, 'StaffConjure', 'TransfigureSpread']) {
    if (!clip(name).tracks.some((t) => t.name.includes('morphTargetInfluences')))
      throw new Error('Missing facial track in ' + name);
  }
  for (const name of ['Idle', 'Walk', 'Explore']) clip(name);

  // Capabilities are derived strictly from the actual animation list (ignoring legacy root timing fields).
  const availableReviewActions: ReviewAction[] = ODYSSEUS_EXPLORER_V5_REVIEW_ACTIONS.filter(
    (name) => clips.some((item) => item.name === name)
  );
  const availableCourtyardActions: CourtyardAction[] = ODYSSEUS_EXPLORER_V5_COURTYARD_ACTIONS.filter(
    (name) => clips.some((item) => item.name === name)
  );
  const reviewActionSeconds: Partial<Record<ReviewAction, number>> = {};
  for (const act of availableReviewActions) {
    reviewActionSeconds[act] = clip(act).duration;
  }

  const mixer = new THREE.AnimationMixer(root);
  const state = explorerState(lengths, Math.random, {
    gestureRevision: revision as number,
    reviewActionSeconds,
  });

  function action(c: THREE.AnimationClip, legs: boolean) {
    const part = new THREE.AnimationClip(
      c.name + (legs ? 'Lower' : 'Upper'),
      c.duration,
      c.tracks.filter((k) => isExplorerLegTrackName(k.name) === legs)
    );
    const a = mixer.clipAction(part);
    a.play();
    a.paused = true;
    a.setEffectiveWeight(0);
    return a;
  }

  const base = ['Idle', 'Walk', 'Explore'].map((k) => ({
    name: k,
    legs: action(clip(k), true),
    upper: action(clip(k), false),
    len: clip(k).duration,
  }));
  const extra = [...gestures, 'StaffConjure', 'TransfigureSpread'].map((k) => ({
    name: k,
    len: clip(k).duration,
    upper: action(clip(k), false),
    legs: action(clip(k), true),
  }));

  // Both actions carry their own complete SunStaff and garment tracks.
  const reviewClips = availableReviewActions.map((k) => ({
    name: k,
    len: clip(k).duration,
    upper: action(clip(k), false),
    legs: action(clip(k), true),
  }));

  // Courtyard full-body authored clips (door opening with left-hand staff transfer + bench sitting).
  const courtyardClips = availableCourtyardActions.map((k) => ({
    name: k,
    len: clip(k).duration,
    upper: action(clip(k), false),
    legs: action(clip(k), true),
  }));

  // Runtime-registered external meshless clips (e.g. AcceptKey, DrawKey, StowKey, UseKeyUnlock, gate pushes).
  const externalClips = new Map<
    string,
    { len: number; upper: THREE.AnimationAction; legs: THREE.AnimationAction }
  >();
  function registerExternalClips(extClips: readonly THREE.AnimationClip[]) {
    for (const c of extClips) {
      if (!c || !c.name || externalClips.has(c.name)) continue;
      const upper = action(c, false);
      const legs = action(c, true);
      const isLoopingExternal = c.name === 'ChairSitRelaxIdle';
      if (isLoopingExternal) {
        upper.setLoop(THREE.LoopRepeat, Infinity);
        legs.setLoop(THREE.LoopRepeat, Infinity);
      } else {
        upper.setLoop(THREE.LoopOnce, 1);
        upper.clampWhenFinished = true;
        legs.setLoop(THREE.LoopOnce, 1);
        legs.clampWhenFinished = true;
      }
      externalClips.set(c.name, { len: c.duration, upper, legs });
    }
  }

  // Restore the last mixer pose before the next evaluation. Three may skip
  // writing a property if the underlying sample has stayed the same.
  const nativeHead = head.quaternion.clone();
  const nativePos = staff.position.clone(),
    nativeRot = staff.quaternion.clone();

  // Optional v5 multi-layer tailoring bones around the left wrist/sleeve drape:
  // subtle runtime clearance eliminates bare-knuckle poke-through in Idle/Walk/Explore
  // while leaving authored review/courtyard clips (`JumpingJacks`, `StaffMartialArts`,
  // `OpenDoorPush`, `OpenDoorPull`, `SitDown`, `SitIdle`, `StandUp`) and tunic morphs untouched.
  const mantleLeftCuff = root.getObjectByName('Mantle_LeftCuff') ?? null;
  const mantleLeftSleeve = root.getObjectByName('Mantle_LeftSleeve') ?? null;
  const mantleLeftDrapePeak = root.getObjectByName('Mantle_LeftDrapePeak') ?? null;
  const mantleLeftDrapeTip = root.getObjectByName('Mantle_LeftDrapeTip') ?? null;
  const nativeLeftCuffPos = mantleLeftCuff ? mantleLeftCuff.position.clone() : new THREE.Vector3();
  const nativeLeftCuffScale = mantleLeftCuff ? mantleLeftCuff.scale.clone() : new THREE.Vector3(1, 1, 1);
  const nativeLeftSleevePos = mantleLeftSleeve ? mantleLeftSleeve.position.clone() : new THREE.Vector3();
  const nativeLeftDrapePeakPos = mantleLeftDrapePeak ? mantleLeftDrapePeak.position.clone() : new THREE.Vector3();
  const nativeLeftDrapeTipPos = mantleLeftDrapeTip ? mantleLeftDrapeTip.position.clone() : new THREE.Vector3();
  const avatarWorldQuat = new THREE.Quaternion();
  const parentBoneWorldQuat = new THREE.Quaternion();
  const localClearanceDelta = new THREE.Vector3();

  function applyAvatarSpaceBoneOffset(
    bone: THREE.Object3D | null,
    ax: number,
    ay: number,
    az: number,
    weight: number
  ) {
    if (!bone || !bone.parent || weight <= 1e-4) return;
    root.getWorldQuaternion(avatarWorldQuat);
    bone.parent.updateMatrixWorld(true);
    bone.parent.getWorldQuaternion(parentBoneWorldQuat);
    localClearanceDelta
      .set(ax * weight, ay * weight, az * weight)
      .applyQuaternion(avatarWorldQuat)
      .applyQuaternion(parentBoneWorldQuat.invert());
    bone.position.add(localClearanceDelta);
  }

  function restorePose() {
    head!.quaternion.copy(nativeHead);
    staff!.position.copy(nativePos);
    staff!.quaternion.copy(nativeRot);
    if (mantleLeftCuff) {
      mantleLeftCuff.position.copy(nativeLeftCuffPos);
      mantleLeftCuff.scale.copy(nativeLeftCuffScale);
    }
    if (mantleLeftSleeve) mantleLeftSleeve.position.copy(nativeLeftSleevePos);
    if (mantleLeftDrapePeak) mantleLeftDrapePeak.position.copy(nativeLeftDrapePeakPos);
    if (mantleLeftDrapeTip) mantleLeftDrapeTip.position.copy(nativeLeftDrapeTipPos);
    restoreExpression();
  }
  const offset = new THREE.Quaternion(),
    euler = new THREE.Euler();
  const tip = new THREE.Vector3(),
    hold = new THREE.Vector3();
  const staffParent = staff.parent;
  const localGrip = new THREE.Quaternion(),
    parentFrame = new THREE.Quaternion();

  function seekExternalClipPose(clipName: string, timeSec: number): boolean {
    const target = externalClips.get(clipName);
    if (!target) return false;
    restorePose();
    for (const b of base) {
      b.legs.setEffectiveWeight(0);
      b.upper.setEffectiveWeight(0);
    }
    for (const e of extra) {
      e.legs.setEffectiveWeight(0);
      e.upper.setEffectiveWeight(0);
    }
    for (const r of reviewClips) {
      r.legs.setEffectiveWeight(0);
      r.upper.setEffectiveWeight(0);
    }
    for (const c of courtyardClips) {
      c.legs.setEffectiveWeight(0);
      c.upper.setEffectiveWeight(0);
    }
    const clamped = Math.min(target.len, Math.max(0, timeSec));
    for (const [name, entry] of externalClips) {
      const w = name === clipName ? 1 : 0;
      entry.legs.time = entry.upper.time = w > 0 ? clamped : 0;
      entry.legs.setEffectiveWeight(w);
      entry.upper.setEffectiveWeight(w);
    }
    mixer.update(0);
    if (mantleLeftCuff) {
      nativeLeftCuffPos.copy(mantleLeftCuff.position);
      nativeLeftCuffScale.copy(mantleLeftCuff.scale);
    }
    if (mantleLeftSleeve) nativeLeftSleevePos.copy(mantleLeftSleeve.position);
    if (mantleLeftDrapePeak) nativeLeftDrapePeakPos.copy(mantleLeftDrapePeak.position);
    if (mantleLeftDrapeTip) nativeLeftDrapeTipPos.copy(mantleLeftDrapeTip.position);
    nativePos.copy(staff!.position);
    nativeRot.copy(staff!.quaternion);
    nativeHead.copy(head!.quaternion);
    for (let i = 0; i < weights.length; i++) {
      animated[i] = weights[i]!;
      weights[i] = sat(animated[i]!);
    }
    root.updateMatrixWorld(true);
    return true;
  }

  function update(f: Frame) {
    const requestedExternal =
      f.externalAction &&
      externalClips.has(f.externalAction.clip) &&
      (f.externalAction.weight01 ?? 1) > 1e-4
        ? f.externalAction
        : null;
    const requestedCourtyard =
      !requestedExternal &&
      f.courtyardAction &&
      availableCourtyardActions.includes(f.courtyardAction.clip) &&
      (f.courtyardAction.weight01 ?? 1) > 1e-4
        ? f.courtyardAction
        : null;
    const courtyardWeight = requestedCourtyard ? sat(requestedCourtyard.weight01 ?? 1) : 0;
    const externalUpperWeight = requestedExternal ? sat(requestedExternal.weight01 ?? 1) : 0;
    const externalLegsWeight =
      requestedExternal && !requestedExternal.upperOnly ? externalUpperWeight : 0;
    const nonOverrideUpperScale = 1 - Math.max(courtyardWeight, externalUpperWeight);
    const nonOverrideLegsScale = 1 - Math.max(courtyardWeight, externalLegsWeight);

    const sampleInput: Frame =
      requestedCourtyard || requestedExternal
        ? {
            ...f,
            busy: true,
            focus: undefined,
            cancelReviewAction: true,
          }
        : f;
    const s = state.sample(sampleInput);
    if (!s) return;
    restorePose();
    const w = [1 - s.stride, s.stride * (1 - s.fast), s.stride * s.fast];
    base.forEach(({ name, legs, upper, len }, i) => {
      legs.time = upper.time = name === 'Idle' ? s.clock % len : s.phase * len;
      legs.setEffectiveWeight(w[i]! * (i === 0 ? 1 - s.weight : 1) * nonOverrideLegsScale);
      upper.setEffectiveWeight(w[i]! * (1 - s.weight) * nonOverrideUpperScale);
    });
    for (const { name, upper, legs, len } of extra) {
      // Both interaction clips reach their peak at the midpoint. Game progress
      // samples the first half in either direction, including a held peak.
      let time = 0,
        weight = 0;
      if (name === 'StaffConjure') {
        time = 0.5 * len * s.raise;
        weight = s.cast;
      } else if (name === 'TransfigureSpread') {
        time = 0.5 * len * s.spread;
        weight = s.wing;
      } else if (s.gesture === name) {
        time = s.g;
        weight = s.idleWeight;
      }
      legs.time = upper.time = time;
      legs.setEffectiveWeight((1 - s.stride) * weight * nonOverrideLegsScale);
      upper.setEffectiveWeight(weight * nonOverrideUpperScale);
    }
    let authoredStaffWeight = 0;
    for (const { name, upper, legs, len } of reviewClips) {
      const isPlaying = s.reviewAction === name;
      const time = isPlaying ? Math.min(len, Math.max(0, s.reviewActionTime)) : 0;
      const weight = isPlaying ? s.reviewActionWeight * nonOverrideUpperScale : 0;
      if (isPlaying) authoredStaffWeight = Math.max(authoredStaffWeight, weight);
      legs.time = upper.time = time;
      legs.setEffectiveWeight((1 - s.stride) * weight);
      upper.setEffectiveWeight(weight);
    }
    for (const { name, upper, legs, len } of courtyardClips) {
      const isPlaying = requestedCourtyard !== null && requestedCourtyard.clip === name;
      const rawTime = isPlaying ? requestedCourtyard!.timeSec : 0;
      const time = isPlaying
        ? name === 'SitIdle' && len > 1e-4
          ? ((rawTime % len) + len) % len
          : Math.min(len, Math.max(0, rawTime))
        : 0;
      const weight = isPlaying ? courtyardWeight : 0;
      if (isPlaying) authoredStaffWeight = Math.max(authoredStaffWeight, weight);
      legs.time = upper.time = time;
      legs.setEffectiveWeight(weight);
      upper.setEffectiveWeight(weight);
    }
    for (const [name, entry] of externalClips) {
      const isPlaying = requestedExternal !== null && requestedExternal.clip === name;
      const rawTime = isPlaying ? requestedExternal!.timeSec : 0;
      const time = isPlaying
        ? name === 'ChairSitRelaxIdle' && entry.len > 1e-4
          ? ((rawTime % entry.len) + entry.len) % entry.len
          : Math.min(entry.len, Math.max(0, rawTime))
        : 0;
      const uWeight = isPlaying ? externalUpperWeight : 0;
      const lWeight = isPlaying ? externalLegsWeight : 0;
      if (isPlaying) authoredStaffWeight = Math.max(authoredStaffWeight, uWeight);
      entry.legs.time = entry.upper.time = time;
      entry.legs.setEffectiveWeight(lWeight);
      entry.upper.setEffectiveWeight(uWeight);
    }

    // The actions are paused. Their times come from the phase and one-shot clocks.
    mixer.update(0);
    if (mantleLeftCuff) {
      nativeLeftCuffPos.copy(mantleLeftCuff.position);
      nativeLeftCuffScale.copy(mantleLeftCuff.scale);
    }
    if (mantleLeftSleeve) nativeLeftSleevePos.copy(mantleLeftSleeve.position);
    if (mantleLeftDrapePeak) nativeLeftDrapePeakPos.copy(mantleLeftDrapePeak.position);
    if (mantleLeftDrapeTip) nativeLeftDrapeTipPos.copy(mantleLeftDrapeTip.position);

    const sleeveClearance = sat(1 - authoredStaffWeight);
    if (sleeveClearance > 1e-4 && (mantleLeftCuff || mantleLeftSleeve || mantleLeftDrapeTip)) {
      root.updateMatrixWorld(true);
      if (mantleLeftCuff) {
        // Gently retract & flare the embroidered cuff band ~2.2cm up the wrist so knuckles never poke through
        mantleLeftCuff.position.multiplyScalar(1 - 0.16 * sleeveClearance);
        const cuffFlare = 1 + 0.10 * sleeveClearance;
        mantleLeftCuff.scale.set(
          nativeLeftCuffScale.x * cuffFlare,
          nativeLeftCuffScale.y,
          nativeLeftCuffScale.z * cuffFlare
        );
      }
      // Tuck the hanging left velvet sleeve drape subtly behind the back of the left hand in avatar space
      applyAvatarSpaceBoneOffset(mantleLeftSleeve, 0.012, 0.012, 0.042, sleeveClearance);
      applyAvatarSpaceBoneOffset(mantleLeftDrapePeak, 0.010, 0.0, 0.028, sleeveClearance);
      applyAvatarSpaceBoneOffset(mantleLeftDrapeTip, 0.015, 0.0, 0.045, sleeveClearance);
    }

    const recoveringStaff = s.reviewAction === 'JumpingJacks' && s.staffDissolve01 > 0;
    if (recoveringStaff && s.staffOnFloor) {
      // Preserve the last exact authored floor transform during an interrupted fade.
      staff!.position.copy(nativePos);
      staff!.quaternion.copy(nativeRot);
    }
    nativePos.copy(staff!.position);
    nativeRot.copy(staff!.quaternion);
    for (let i = 0; i < weights.length; i++) animated[i] = weights[i]!;
    nativeHead.copy(head!.quaternion);
    if (nonOverrideUpperScale > 1e-4) {
      head!.quaternion.multiply(
        offset.setFromEuler(
          euler.set(
            s.pitch * nonOverrideUpperScale,
            s.yaw * nonOverrideUpperScale,
            s.roll * nonOverrideUpperScale,
            'YXZ'
          )
        )
      );
    }

    if ((revision as number) >= ODYSSEUS_EXPLORER_V5_REVISION) {
      // v5 already bakes Idle/Walk/Explore/gesture/action expressions & blinks on OdysseusSkin.
      // Layer only subtle focus/arrival deltas without doubling baked baselines or procedural blinks.
      const blinkIdx = dict.Blink;
      const bakedBlink = blinkIdx !== undefined ? sat(animated[blinkIdx]!) : 0;
      const openEye = 1 - bakedBlink;
      for (let i = 0; i < weights.length; i++) {
        weights[i] = sat(animated[i]!);
      }
      if (nonOverrideUpperScale > 1e-4) {
        for (const [key, delta] of Object.entries(s.faceDelta)) {
          const i = dict[key];
          if (i !== undefined && delta > 0) {
            weights[i] = sat(animated[i]! + (1 - s.weight) * nonOverrideUpperScale * openEye * delta);
          }
        }
      }
    } else {
      for (const [key, value] of Object.entries(s.face)) {
        const i = dict[key];
        if (i !== undefined) {
          // Mixer has already blended the gesture with the mesh's neutral weights.
          weights[i] = sat(animated[i]! + (1 - s.weight) * (value - neutral[i]!));
        }
      }
    }

    // Leave the authored floor transform untouched throughout the three jumps.
    if (s.staffOnFloor) return s;
    if (recoveringStaff) {
      // The hidden staff returns to the socket, and follows the hand as the body recovers.
      socket!.getWorldPosition(hold);
      staffParent.worldToLocal(hold);
      socket!.getWorldQuaternion(localGrip);
      staffParent.getWorldQuaternion(parentFrame);
      staff!.quaternion.copy(localGrip.premultiply(parentFrame.invert()));
      tip.set(0, -1.2, 0).applyQuaternion(staff!.quaternion).add(hold);
      if (tip.y < 0) hold.y -= tip.y;
      staff!.position.copy(hold);
    } else if (authoredStaffWeight > 0) {
      // Retain the authored set-down, pickup, grip slide, left-hand door transfer, and bench rest.
      if (authoredStaffWeight < 0.999) {
        socket!.getWorldPosition(hold);
        staffParent.worldToLocal(hold);
        tip.set(0, -1.2, 0).applyQuaternion(staff!.quaternion).add(hold);
        if (tip.y < 0) hold.y -= tip.y;
        staff!.position.lerpVectors(hold, nativePos, authoredStaffWeight);
      }
    } else {
      // Normal locomotion & idle gestures: correct minor blend offsets while clip controls staff orientation.
      socket!.getWorldPosition(hold);
      staffParent.worldToLocal(hold);
      if (s.gesture === 'IdleHat') {
        socket!.getWorldQuaternion(localGrip);
        staffParent.getWorldQuaternion(parentFrame);
        localGrip.premultiply(parentFrame.invert());
        staff!.quaternion.slerp(localGrip, s.idleWeight * s.stride);
      }
      staff!.position.copy(hold);
      tip.set(0, -1.2, 0).applyQuaternion(staff!.quaternion).add(hold);
      if (tip.y < 0) staff!.position.y -= tip.y;
    }

    return s;
  }
  update({ dt: 1e-5, distance: 0, steering: false, busy: false, wideClear: false });
  function dispose() {
    state.cancelReviewAction();
    restorePose();
    mixer.stopAllAction();
    mixer.uncacheRoot(root);
  }
  return {
    update,
    dispose,
    gestureRevision: revision as number,
    availableReviewActions,
    availableCourtyardActions,
    triggerReviewAction: (act, onComplete) => state.requestReviewAction(act, onComplete),
    cancelReviewAction: () => state.cancelReviewAction(),
    isReviewActionActive: () => state.isReviewActionActive(),
    isStaffGroundedLocked: () => state.isStaffGroundedLocked(),
    registerExternalClips,
    hasExternalClip: (clipName: string) => externalClips.has(clipName),
    seekExternalClipPose,
  };
}

// Install once on the displayed clone before first render. Pass dedicated visual roots.
// The stage owns Odie's existing dissolve, timing, FX and path.
export function hideLegacy(roots: readonly THREE.Object3D[]) {
  for (const obj of roots) obj.visible = false;
}

export type ViewConfig = {
  avatar: THREE.Object3D;
  bird?: THREE.Object3D;
  legacy: readonly THREE.Object3D[];
  patch?: (
    material: THREE.MeshStandardMaterial,
    mesh: THREE.Mesh,
    target: 'body' | 'staff'
  ) => void;
  setWizardCut?: (amountGone: number, clock: number) => void;
  setStaffOnlyCut?: (amountGone: number, clock: number) => void;
  setBirdCut?: (amountGone: number, clock: number) => void;
  setSunStrength?: (amountVisible: number) => void;
};

export function bindExplorerView(c: ViewConfig) {
  const { avatar, bird, legacy } = c;
  hideLegacy(legacy);
  const native = !!c.patch && !!c.setWizardCut;
  const originals = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  const copies = new Map<string, THREE.Material>();
  const shadows = new Map<THREE.Mesh, boolean>();
  const sunStaffNode = avatar.getObjectByName('SunStaff') ?? null;

  function isUnderStaff(obj: THREE.Object3D): boolean {
    if (!sunStaffNode) return false;
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur === sunStaffNode) return true;
      cur = cur.parent;
    }
    return false;
  }

  function clone(src: THREE.Material, mesh: THREE.Mesh) {
    const staffBucket: 'body' | 'staff' = isUnderStaff(mesh) ? 'staff' : 'body';
    const key = `${src.uuid}:${staffBucket}`;
    let mat = copies.get(key);
    if (!mat) {
      mat = src.clone();
      copies.set(key, mat);
      const pbr = mat as THREE.MeshStandardMaterial;
      if (native && pbr.isMeshStandardMaterial) c.patch!(pbr, mesh, staffBucket);
      mat.needsUpdate = true;
    }
    return mat;
  }
  function dispose() {
    originals.forEach((original, m) => {
      m.material = original;
      m.castShadow = shadows.get(m)!;
    });
    copies.forEach((mat) => mat.dispose());
    originals.clear();
    copies.clear();
    shadows.clear();
  }
  try {
    avatar.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      originals.set(mesh, mesh.material);
      shadows.set(mesh, mesh.castShadow);
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => clone(m, mesh))
        : clone(mesh.material, mesh);
    });
  } catch (err) {
    dispose();
    throw err;
  }
  function present(odie01: number, clock: number, onStage = true, staffOnlyDissolve01 = 0) {
    // 0 = Odysseus, 1 = Odie. One cut value controls both sides in both directions.
    const p = sat(odie01 || 0);
    const sCut = sat(staffOnlyDissolve01 || 0);
    hideLegacy(legacy);
    if (native) c.setWizardCut!(p, clock);
    c.setStaffOnlyCut?.(Math.max(p, sCut), clock);
    c.setBirdCut?.(1 - p, clock);
    originals.forEach((origMat, mesh) => {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const origs = Array.isArray(origMat) ? origMat : [origMat];
      const meshCut = isUnderStaff(mesh) ? Math.max(p, sCut) : p;
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i]!;
        const src = origs[i] ?? origs[0]!;
        if (!native || !(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
          const fading = meshCut > 1e-4;
          const nextTransparent = fading ? true : Boolean(src.transparent);
          const nextDepthWrite = fading ? false : src.depthWrite;
          if (mat.transparent !== nextTransparent || mat.depthWrite !== nextDepthWrite) {
            mat.transparent = nextTransparent;
            mat.depthWrite = nextDepthWrite;
            mat.needsUpdate = true;
          }
          mat.opacity = fading ? src.opacity * (1 - meshCut) : src.opacity;
        }
      }
    });
    shadows.forEach((cast, mesh) => {
      const meshCut = isUnderStaff(mesh) ? Math.max(p, sCut) : p;
      mesh.castShadow = cast && meshCut < 0.35 && onStage;
    });
    c.setSunStrength?.(onStage ? (1 - p) * (1 - sCut) : 0);
    avatar.visible = onStage && p < 1;
    if (bird) {
      bird.visible = onStage && p > 0;
    }
  }
  return { present, dispose };
}

/**
 * Pure helper mapping Subject Chamber in-world dive/return timeline progress to
 * the single complementary `odie01` reveal cut (`0` = fully visible Odysseus,
 * `1` = fully visible Odie) for `bindExplorerView.present(odie01, clock, onStage)`.
 */
export function computeExplorerV4DiveOdie01(rawT01: number): number {
  const t = sat(rawT01);
  if (t <= 0.16) return 0;
  if (t >= 0.47) return 1;
  return ease((t - 0.16) / (0.47 - 0.16));
}

export function computeExplorerV4ReturnOdie01(rawT01: number): number {
  const t = sat(rawT01);
  if (t <= 0.46) return 1;
  if (t >= 0.80) return 0;
  return 1 - ease((t - 0.46) / (0.80 - 0.46));
}

export type GroundState = {
  wizardX: number;
  wizardZ: number;
  targetWizardX: number;
  targetWizardZ: number;
};

export interface V4TouchRouteOpts {
  isTouchWheel?: boolean;
  isDesktopWheel?: boolean;
  sprintHeld?: boolean;
}

export interface V4TouchRoute {
  push: (units: number, opts?: V4TouchRouteOpts) => void;
  afterNavigation: () => void;
  end: (clearManualTarget: boolean) => void;
  readonly active: boolean;
}

/**
 * Separates mobile virtual thumb-wheel & desktop scroll-wheel target glide ownership
 * from custom v4 travel so wheel input runs through the smooth damped target navigation
 * while keeping Odysseus v4/v5 as the sole visible animated player.
 */
export function createV4TouchRoute(
  nav: GroundState,
  clearV4Input: () => void,
  originalTouchThrust: (units: number, opts?: V4TouchRouteOpts) => void
): V4TouchRoute {
  let ownsMove = false;

  function push(units: number, opts?: V4TouchRouteOpts) {
    if (!Number.isFinite(units) || units === 0) return;
    if (!ownsMove) {
      // Clear only stale v4 commands. Keep the original navigation target intact.
      clearV4Input();
      ownsMove = true;
    }
    originalTouchThrust(units, opts);
  }

  function afterNavigation() {
    if (
      ownsMove &&
      Math.hypot(nav.targetWizardX - nav.wizardX, nav.targetWizardZ - nav.wizardZ) < 0.000001
    ) {
      ownsMove = false;
    }
  }

  // Call before a different input takes over. Keep a scripted target if one has taken over.
  function end(clearManualTarget: boolean) {
    if (ownsMove && clearManualTarget) {
      nav.targetWizardX = nav.wizardX;
      nav.targetWizardZ = nav.wizardZ;
    }
    ownsMove = false;
  }

  return {
    push,
    afterNavigation,
    end,
    get active() {
      return ownsMove;
    },
  };
}
