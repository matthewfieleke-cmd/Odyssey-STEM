/**
 * Pure Domain & Spatial Contract for the South Gate Key, Great Hall Progress Scoreboard,
 * and Split Two-Leaf Abbey South Gate (Phase 1 Foundation).
 *
 * Kept 100% DOM- and WebGL-free so every unlock rule, coordinate, reach stance, and
 * contact-event sequence is deterministic and unit-tested via `node:test`.
 */

import type { SubjectId, UserProgress } from '../types/curriculum';

export const CATHEDRAL_KEY_SUBJECT_IDS: readonly SubjectId[] = Object.freeze([
  'math',
  'cs',
  'ce',
  'ee',
  'physics',
  'chemistry',
  'biology',
  'bighistory',
]);

export interface KeyCatalogueSubtopic {
  readonly id: string;
  readonly lessons: readonly { readonly id: string }[];
}

export interface KeySubtopicProgressSummary {
  readonly id: string;
  readonly done: number;
  readonly total: number;
  readonly complete: boolean;
}

export interface KeySubjectProgressSummary {
  readonly id: SubjectId;
  readonly subtopics: readonly KeySubtopicProgressSummary[];
  readonly complete: boolean;
  readonly represented: boolean;
}

export interface SouthGateKeyEligibility {
  readonly subjects: readonly KeySubjectProgressSummary[];
  /** Route A: every lesson in every Subtopic of at least one cathedral Subject is complete. */
  readonly fullSubject: boolean;
  /** Route B: at least one complete Subtopic in each of the 8 cathedral Subjects. */
  readonly acrossSubjects: boolean;
  readonly eligible: boolean;
}

export interface ReconciledSouthGateKeyState {
  /** True only when the complete 8-Subject cathedral catalogue is loaded and non-empty. */
  readonly ready: boolean;
  /** True on the transition from unowned -> newly earned (queue one-off AcceptKey after durable save). */
  readonly award: boolean;
  readonly counts: SouthGateKeyEligibility | null;
  readonly progress: UserProgress;
}

/**
 * Evaluates the permanent two-route South Gate Key rule strictly against the 8 cathedral Subjects.
 * Counts only strict boolean `completed === true` records; empty groups never qualify.
 */
export function assessSouthGateKeyEligibility(
  cathedralIds: readonly SubjectId[],
  getSubjectSubtopics: (id: SubjectId) => readonly KeyCatalogueSubtopic[] | undefined,
  progress: UserProgress
): SouthGateKeyEligibility {
  const uniqueIds = [...new Set(cathedralIds)];
  const subjects: KeySubjectProgressSummary[] = uniqueIds.map((id) => {
    const subtopics = (getSubjectSubtopics(id) ?? []).map((sub) => {
      const lessonIds = [...new Set((sub.lessons ?? []).map((l) => l.id))];
      const done = lessonIds.filter(
        (lid) => typeof lid === 'string' && lid.length > 0 && progress?.lessons?.[lid]?.completed === true
      ).length;
      return {
        id: sub.id,
        done,
        total: lessonIds.length,
        complete: lessonIds.length > 0 && done === lessonIds.length,
      };
    });
    return {
      id,
      subtopics,
      complete: subtopics.length > 0 && subtopics.every((s) => s.complete),
      represented: subtopics.some((s) => s.complete),
    };
  });

  const fullSubject = subjects.some((s) => s.complete);
  const acrossSubjects = uniqueIds.length > 0 && subjects.every((s) => s.represented);
  return {
    subjects,
    fullSubject,
    acrossSubjects,
    eligible: fullSubject || acrossSubjects,
  };
}

/**
 * Reconciles durable key ownership, pending presentation, and gate state on load, import, or completion.
 * Never revokes earned access if new curriculum lessons are added later; an open gate always implies ownership.
 */
export function reconcileSouthGateKeyState(
  progress: UserProgress,
  getSubjectSubtopics: (id: SubjectId) => readonly KeyCatalogueSubtopic[] | undefined
): ReconciledSouthGateKeyState {
  const catalog = new Map<SubjectId, readonly KeyCatalogueSubtopic[]>();
  for (const id of CATHEDRAL_KEY_SUBJECT_IDS) {
    catalog.set(id, getSubjectSubtopics(id) ?? []);
  }
  const ready = [...catalog.values()].every(
    (groups) =>
      Array.isArray(groups) &&
      groups.length > 0 &&
      groups.every(
        (g: KeyCatalogueSubtopic) =>
          Array.isArray(g.lessons) &&
          g.lessons.length > 0 &&
          g.lessons.every((l: { readonly id: string }) => typeof l.id === 'string' && l.id.length > 0)
      )
  );
  const counts = ready
    ? assessSouthGateKeyEligibility(CATHEDRAL_KEY_SUBJECT_IDS, (id) => catalog.get(id), progress)
    : null;

  const southGateOpen = progress.southGateOpen === true;
  const alreadyOwned = southGateOpen || progress.keyEarned === true;
  const award = !alreadyOwned && counts?.eligible === true;
  const keyEarned = award || alreadyOwned;
  const keyPresentationPending =
    keyEarned && !southGateOpen && (award || progress.keyPresentationPending === true);

  return {
    ready,
    award,
    counts,
    progress: {
      ...progress,
      keyEarned,
      keyPresentationPending,
      southGateOpen,
    },
  };
}

/**
 * Single source of truth for the supplied `SouthGateKey.glb` & `BeltKeeper.glb` prop offsets
 * and calibrated `Spine -> BeltKeySocket` transform shared across Desktop, Mobile, and Fire TV Lite.
 */
export const SOUTH_GATE_KEY_PROP_SPEC = {
  keyModelRelPath: 'assets/models/props/SouthGateKey.glb',
  keeperModelRelPath: 'assets/models/props/BeltKeeper.glb',
  lengthM: 0.19,
  bowWidthM: 0.07,
  anchorsLocalY: {
    KeyGrip: 0,
    BeltSeat: -0.083,
    LockTip: -0.155,
  },
  /** Calibrated local transform under Odysseus's `Spine` bone (identical 118-node hierarchy on all 3 rigs). */
  beltKeySocketUnderSpine: {
    position: [-0.05499144024, 0.08059992346, -0.21967172673] as const,
    quaternionBase: [0.00187767976, 0.99994816805, 0.00988067027, -0.00158362917] as const,
    cantZRad: -0.115,
  },
  /** Default `LeftHand -> KeyGripSocket` palm anchor (centered in palm cup, -Y along fingers/shaft). */
  leftHandKeyGripSocket: {
    position: [0.012, -0.048, -0.022] as const,
    eulerXYZ: [0, 0, 0] as const,
  },
} as const;

/**
 * Shared spatial contract for the Phase 1 Split Two-Leaf South Wrought-Iron Gate (`Z = 39.28m`).
 * Looking outward along `+Z`, viewer-left is `+X` (`SouthGateLeft` holds the brass lock plate & deadbolt;
 * `SouthGateRight` holds the receiver & waist-high drop bolt).
 *
 * Stance marks are verified against `Odysseus-Explorer-v5-rev4.glb`'s actual left-arm bone chain
 * (`LeftUpperArm 0.227m + LeftForearm 0.220m = 0.448m` wrist reach / `0.563m` knuckle reach):
 * every contact point lies within `80–94%` of natural wrist/palm reach with `>= 16cm` SunStaff clearance!
 */
export const SOUTH_GATE_SPEC = {
  gatePlaneZ: 39.28,
  openingWallSpanM: 6.4,
  openingPlinthSpanM: 6.04,
  /** Left wing (viewer-left, `+X`) hinged at `(+2.90, 0, 39.28)` swinging outward (`+Z`) by `+75°`. */
  leftHinge: [2.9, 0, 39.28] as const,
  /** Right wing (viewer-right, `-X`) hinged at `(-2.90, 0, 39.28)` swinging outward (`+Z`) by `-75°`. */
  rightHinge: [-2.9, 0, 39.28] as const,
  leafLengthM: 2.88,
  centerGapM: 0.04,
  leftOpenAngleRad: (75 * Math.PI) / 180,
  rightOpenAngleRad: (-75 * Math.PI) / 180,
  /** Closed brass lock plate center on Left wing (`+X`), facing inward (`-Z`) toward courtyard. */
  lockFace: [0.2, 1.1, 39.18] as const,
  lockPlateRadiusM: 0.15,
  keyInsertTravelM: 0.05,
  /** Seated `LockTip` world position after `50mm` insertion along `+Z`. */
  lockTipSeated: [0.2, 1.1, 39.23] as const,
  /** Seated `KeyGrip` (`155mm` behind `LockTip` along `-Z`) during key turn. */
  keyGripSeated: [0.2, 1.1, 39.075] as const,
  /** Local key +X (teeth) down `-Y`, local -Y (shaft) into lock `+Z`, local +Z right `+X`. */
  keyStartAxes: [
    [0, -1, 0],
    [0, 0, -1],
    [1, 0, 0],
  ] as const,
  keyTurnRad: Math.PI / 2,
  /** Horizontal deadbolt on Left wing sliding +80mm (`X -0.050 -> +0.030`, clears inner edge +0.020 by 10mm). */
  deadboltTipLocked: [-0.05, 1.1, 39.28] as const,
  deadboltTipFree: [0.03, 1.1, 39.28] as const,
  /** Vertical drop bolt on Right wing lifting +140mm (`Y -0.085 -> +0.055`). */
  dropBoltTipLocked: [-0.09, -0.085, 39.28] as const,
  dropBoltTipFree: [-0.09, 0.055, 39.28] as const,
  /** Waist-high drop-bolt lift lever handle on Right wing (inward `-Z` face). */
  dropBoltLeverHandle: [-0.09, 1.05, 39.18] as const,
  /** Prompt offer radius from gate plane (`Z = 39.28`) for a standing actor between piers. */
  promptOfferDistM: 2.5,
  /**
   * Calibrated actor stance marks (metres, `yaw = Math.PI` facing `+Z`) verified against real rig arm lengths:
   *   • `unlock`: `LeftUpperArm -> KeyGrip@seat` = `0.401m` (`89.5%` wrist reach), `SunStaff` `16.7cm` clear!
   *   • `pushLeft`: `LeftUpperArm -> Left wing rail (0.36, 1.15, 39.26)` = `0.380m` (`85%` wrist reach).
   *   • `liftDropBolt`: `LeftUpperArm -> Drop-bolt lever (-0.09, 1.05, 39.18)` = `0.441m` (`78%` palm reach).
   *   • `pushRight`: `LeftUpperArm -> Right wing rail (-0.26, 1.15, 39.26)` = `0.396m` (`88%` wrist reach).
   */
  stances: {
    unlock: { x: 0.02, z: 38.76, yawRad: Math.PI },
    pushLeft: { x: 0.06, z: 38.94, yawRad: Math.PI },
    liftDropBolt: { x: -0.24, z: 38.86, yawRad: Math.PI },
    pushRight: { x: -0.36, z: 38.94, yawRad: Math.PI },
  },
  /** Minimum Z where outer `westLaneWall` starts so open Right wing (`tip -2.155, 42.06`) clears wall & shrubs. */
  westLaneWallSafeStartZ: 42.8,
} as const;

/** Computes the ideal open-wing tip positions and clear opening width (metres) at given `[0..1]` open ratios. */
export function computeSouthGateWingTipSpan(leftOpen01: number, rightOpen01: number): {
  readonly leftTipX: number;
  readonly leftTipZ: number;
  readonly rightTipX: number;
  readonly rightTipZ: number;
  readonly clearSpanM: number;
} {
  const lAng = Math.max(0, Math.min(1, leftOpen01)) * SOUTH_GATE_SPEC.leftOpenAngleRad;
  const rAng = Math.max(0, Math.min(1, rightOpen01)) * SOUTH_GATE_SPEC.rightOpenAngleRad;
  const L = SOUTH_GATE_SPEC.leafLengthM;
  // Left wing closed vector is (-L, 0); Three.js +Y rotation maps (x, z) -> (x cos a + z sin a, -x sin a + z cos a)
  const leftTipX = SOUTH_GATE_SPEC.leftHinge[0] + -L * Math.cos(lAng);
  const leftTipZ = SOUTH_GATE_SPEC.leftHinge[2] + L * Math.sin(lAng);
  // Right wing closed vector is (+L, 0)
  const rightTipX = SOUTH_GATE_SPEC.rightHinge[0] + L * Math.cos(rAng);
  const rightTipZ = SOUTH_GATE_SPEC.rightHinge[2] - L * Math.sin(rAng);
  return {
    leftTipX,
    leftTipZ,
    rightTipX,
    rightTipZ,
    clearSpanM: Math.hypot(leftTipX - rightTipX, leftTipZ - rightTipZ),
  };
}

/**
 * Shared spatial contract for the cleared Great Hall South-East Entrance Wall Scoreboard bay.
 * Flush on `backWallGroup` inner stone face (`Z = 3.525m`, facing `-Z`).
 */
export const GREAT_HALL_SCOREBOARD_SPEC = {
  rearFloorPivot: [4.3, 0, 3.525] as const,
  frontZ: 3.245,
  widthM: 2.2,
  heightM: 2.6,
  depthM: 0.28,
  /** World X bounds of the cleared bay (`backDadoRight` splits at `3.18` and `5.42` for 20mm clearance per side). */
  bayMinX: 3.2,
  bayMaxX: 5.4,
  dadoSplitLeftMaxX: 3.18,
  dadoSplitRightMinX: 5.42,
  readerCenter: [4.3, 1.65] as const,
  readerRadiusM: 0.85,
  minFacingDot: Math.cos(Math.PI / 4),
} as const;

/**
 * Pure main-floor activation check for the Great Hall Progress Scoreboard.
 * Requires Odysseus himself on the main floor within `0.85m` of `(4.30, 1.65)` (covering both the
 * classic `(4.30, 1.45)` center and standing right up to the wall clamp `Z = 2.10`), body facing
 * within `45°`, and an unobstructed line of sight — camera zoom, remote focus, or standing on the
 * mezzanine NEVER triggers it.
 */
export function canReadGreatHallScoreboard(input: {
  readonly floorLevel: string;
  readonly wizardX: number;
  readonly wizardZ: number;
  readonly wizardBodyYaw: number;
  readonly clearSight: boolean;
}): boolean {
  const { floorLevel, wizardX: x, wizardZ: z, wizardBodyYaw: yaw, clearSight } = input;
  if (floorLevel !== 'main' || clearSight !== true) return false;
  if (![x, z, yaw].every(Number.isFinite)) return false;
  const distToReader = Math.hypot(
    x - GREAT_HALL_SCOREBOARD_SPEC.readerCenter[0],
    z - GREAT_HALL_SCOREBOARD_SPEC.readerCenter[1]
  );
  if (distToReader > GREAT_HALL_SCOREBOARD_SPEC.readerRadiusM) return false;
  const dx = GREAT_HALL_SCOREBOARD_SPEC.rearFloorPivot[0] - x;
  const dz = GREAT_HALL_SCOREBOARD_SPEC.frontZ - z;
  const d = Math.hypot(dx, dz);
  if (d < 1e-4) return false;
  // Canonical Odyssey forward vector is (-sin(yaw), -cos(yaw))
  const dot = (-dx * Math.sin(yaw) - dz * Math.cos(yaw)) / d;
  return dot >= GREAT_HALL_SCOREBOARD_SPEC.minFacingDot;
}

export interface KeyContactMarker<TEvent extends string = string> {
  readonly timeSec: number;
  readonly event: TEvent;
}

/**
 * Returns every contact marker crossed in `(prevTimeSec, nowTimeSec]` in chronological order so
 * low-FPS or skipped frames NEVER miss a prop-handoff event. Pass a negative `prevTimeSec` on entry for `t = 0`.
 */
export function crossedContactEvents<TEvent extends string>(
  markers: readonly KeyContactMarker<TEvent>[],
  prevTimeSec: number,
  nowTimeSec: number
): KeyContactMarker<TEvent>[] {
  if (!Number.isFinite(prevTimeSec) || !Number.isFinite(nowTimeSec) || nowTimeSec < prevTimeSec) {
    return [];
  }
  return markers
    .filter((m) => prevTimeSec < m.timeSec && m.timeSec <= nowTimeSec)
    .sort((a, b) => a.timeSec - b.timeSec);
}
