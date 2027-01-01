/**
 * Shared Pure Camera POV, Continuous Zoom (Wide -> Default -> Close Over-the-Shoulder ->
 * First-Person -> 4x Optical Telephoto), Free Pan, and Tap-to-Focus Inspection Math.
 *
 * Kept 100% DOM- and WebGL-free so every kinematic curve is deterministic, unit-tested
 * via `node:test`, and reusable across both the Great Hall / Abbey Courtyard (Phase 1)
 * and the 8 Subject Chambers (Phase 2).
 */

export const CAMERA_POV_MIN_ZOOM = -0.35;
export const CAMERA_POV_DEFAULT_ZOOM = 0;
export const CAMERA_POV_SHOULDER_END = 0.76;
export const CAMERA_POV_FIRST_PERSON = 1.0;
export const CAMERA_POV_MAX_OPTICAL_ZOOM = 2.0;

/** Maximum horizontal pan tether radius (meters) from Odysseus's current position. */
export const CAMERA_PAN_MAX_RADIUS_M = 12.0;
/** Vertical pan bounds relative to Odysseus's pivot height (meters). */
export const CAMERA_PAN_MIN_Y_OFFSET_M = -1.1;
export const CAMERA_PAN_MAX_Y_OFFSET_M = 5.5;

export type CameraFocusCategory = 'wildlife' | 'landmark';

export interface CameraFocusTarget {
  readonly id: string;
  readonly label: string;
  readonly category: CameraFocusCategory;
  /** Live world center X (updated every frame for moving wildlife). */
  x: number;
  /** Live world center Y (updated every frame for moving wildlife). */
  y: number;
  /** Live world center Z (updated every frame for moving wildlife). */
  z: number;
  /** Optional live heading yaw (radians; 0 = -Z) for scenic flight chase & Animal First-Person. */
  yawRad?: number;
  /** Settled scenic perch facing yaw (radians) while landing or perched, avoiding mid-turn early latch. */
  perchYawRad?: number;
  /** Optional perched camera orbit distance override (meters) for rich statue/spire framing. */
  perchCameraDistM?: number;
  /** Optional perched camera pitch override (radians) when framing perched vista stops. */
  perchCameraPitchRad?: number;
  /** Optional vertical look-point offset (meters over vista ray) to reveal tall perches like marble statues. */
  perchLookDownOffsetY?: number;
  /** Optional live pitch (radians; positive = nose up) for flying birds & climbing squirrels. */
  pitchRad?: number;
  /** True while actively airborne so chase tracking stays strictly 2–3 ft away with zero lag. */
  isFlying?: boolean;
  /** True when the focused Peacock or interior-touring Robin is inside the Great Hall nave. */
  isInsideHall?: boolean;
  /** True when perched on a cathedral wall ledge or interior balustrade so camera frames the outward vista. */
  isWallBackedPerch?: boolean;
  /** True for miniature wildlife (bumblebees) so FOV, near plane, and orbit distance adjust to tiny scale! */
  macroScale?: boolean;
  /** Vertical eye height offset above target center in Animal First-Person. */
  eyeOffsetY?: number;
  /** Forward offset along animal heading in Animal First-Person. */
  eyeForwardM?: number;
  /** Tailored default orbit distance around this target (meters). */
  readonly idealDistM: number;
  /** Closest comfortable orbit distance around this target (meters). */
  readonly minDistM: number;
  /** Widest orbit distance around this target (meters). */
  readonly maxDistM: number;
}

export interface CameraPovState {
  /** Desired continuous zoom axis value `[-0.35 .. 2.0]` (`0` = default, `1.0` = First-Person, `2.0` = 4x telephoto). */
  targetZoomLevel: number;
  /** Smoothly damped continuous zoom axis value. */
  zoomLevel: number;
  /** Desired world-space pan offset from Odysseus's pivot (meters). */
  panTargetX: number;
  panTargetY: number;
  panTargetZ: number;
  /** Smoothly damped world-space pan offset (meters). */
  panX: number;
  panY: number;
  panZ: number;
  /** Active Tap-to-Focus wildlife or landmark target (`null` when anchored on Odysseus / free pan). */
  focusTarget: CameraFocusTarget | null;
  /** Smoothly damped focus position so moving wildlife tracks silkily without jitter. */
  smoothedFocusX: number;
  smoothedFocusY: number;
  smoothedFocusZ: number;
  /** Smooth `[0..1]` transition blend into/out of Tap-to-Focus (`0` = Odysseus/pan, `1` = focused target). */
  focusBlend01: number;
  /** Desired orbit distance around `focusTarget` (meters). */
  targetFocusOrbitDist: number;
  /** Smoothly damped orbit distance around `focusTarget` (meters). */
  focusOrbitDist: number;
  /** Smooth `[0..1]` transition into Animal First-Person when pinching past `minDistM` on wildlife. */
  targetFocusFirstPerson01: number;
  focusFirstPerson01: number;
  /** Additional optical telephoto zoom `[0..1]` (`1x .. 2.5x`) when pinching even closer inside Tap-to-Focus. */
  targetFocusOptical01: number;
  focusOptical01: number;
  /** Latches true once a landed wall-ledge or cathedral bird's vista alignment completes (or on manual drag). */
  perchLookoutAligned?: boolean;
  /** Smoothly damped `[0..1]` wall-ledge lookout blend so takeoff arcs gracefully clear of the bird instead of snapping. */
  wallLookoutBlend01?: number;
  /** Smoothly damped `[0..1]` behind-the-bird over-the-shoulder cathedral vista framing while perched indoors. */
  interiorPerchVistaBlend01?: number;
}

export interface CameraPovProfile {
  /** Effective follow distance behind the anchor pivot (meters; `0` in First-Person). */
  readonly followDistM: number;
  /** Subtle camera-right lateral offset in close Over-the-Shoulder range so Odysseus frames the left third cleanly. */
  readonly shoulderRightOffsetM: number;
  /** Subtle vertical eye-height adjustment in close/First-Person range. */
  readonly eyeHeightM: number;
  /** Smooth `[0..1]` blend into First-Person ("Odysseus's Eyes"). */
  readonly firstPerson01: number;
  /** True when Odysseus's 3D mesh should be hidden so the lens never clips inside his hood/head/beard. */
  readonly hideAvatar: boolean;
  /** Optical telephoto magnification factor (`1.0` normal .. `4.0` max telephoto). */
  readonly opticalZoomFactor: number;
  /** Effective vertical FOV (degrees) after applying optical telephoto magnification. */
  readonly fovDeg: number;
  /** Drag/look sensitivity multiplier (`1 / opticalZoomFactor`) so aiming at distant wildlife feels rock-steady. */
  readonly lookSensitivityScale: number;
}

export interface CameraPovHudSnapshot {
  /** Non-null when actively focused on a tapped wildlife/landmark target. */
  readonly focusLabel: string | null;
  readonly focusCategory: CameraFocusCategory | null;
  /** True when the user has free-panned away from Odysseus. */
  readonly isPanned: boolean;
  /** True when optically zoomed (`>= 1.15x`). */
  readonly isOpticallyZoomed: boolean;
  /** Current optical magnification (`1.0 .. 4.0`). */
  readonly opticalZoomFactor: number;
  /** True when currently in First-Person ("Odysseus's Eyes") mode. */
  readonly isFirstPerson: boolean;
}

function clampPov(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function lerpPov(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstepPov01(t: number): number {
  const c = clampPov(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function dampPov(current: number, target: number, lambda: number, dtSec: number): number {
  if (dtSec <= 0) return current;
  return lerpPov(current, target, 1 - Math.exp(-lambda * dtSec));
}

export function createCameraPovState(): CameraPovState {
  return {
    targetZoomLevel: CAMERA_POV_DEFAULT_ZOOM,
    zoomLevel: CAMERA_POV_DEFAULT_ZOOM,
    panTargetX: 0,
    panTargetY: 0,
    panTargetZ: 0,
    panX: 0,
    panY: 0,
    panZ: 0,
    focusTarget: null,
    smoothedFocusX: 0,
    smoothedFocusY: 0,
    smoothedFocusZ: 0,
    focusBlend01: 0,
    targetFocusOrbitDist: 2.0,
    focusOrbitDist: 2.0,
    targetFocusFirstPerson01: 0,
    focusFirstPerson01: 0,
    targetFocusOptical01: 0,
    focusOptical01: 0,
    perchLookoutAligned: false,
    wallLookoutBlend01: 0,
    interiorPerchVistaBlend01: 0,
  };
}

/**
 * Evaluates the unified continuous zoom continuum:
 *   • `[-0.35 .. 0.00]` : Wide Vista (`1.36x` normal follow) -> Default
 *   • `[ 0.00 .. 0.76]` : Default -> Close Over-the-Shoulder (`~1.65m` + gentle right-shoulder offset)
 *   • `[ 0.76 .. 1.00]` : Close Over-the-Shoulder -> First-Person ("Odysseus's Eyes", `0m` follow, avatar hidden)
 *   • `[ 1.00 .. 2.00]` : First-Person -> Optical Telephoto Spyglass (`1x -> 4x` FOV narrowing)
 */
export function evaluateCameraPovProfile(
  zoomLevel: number,
  normalFollowDistM: number,
  baseFovDeg: number,
  options?: {
    isSeated?: boolean;
    /** Temporarily pull back from First-Person during scripted hand-switch door choreography. */
    suppressFirstPerson01?: number;
  }
): CameraPovProfile {
  const suppressFp = clampPov(options?.suppressFirstPerson01 ?? 0, 0, 1);
  // During scripted door-opening choreography, smoothly clamp effective zoom back to Close Over-the-Shoulder
  const maxAllowedZoom = lerpPov(CAMERA_POV_MAX_OPTICAL_ZOOM, CAMERA_POV_SHOULDER_END, suppressFp);
  const z = clampPov(Number.isFinite(zoomLevel) ? zoomLevel : 0, CAMERA_POV_MIN_ZOOM, maxAllowedZoom);

  const eyeHeightM = options?.isSeated ? 1.18 : 1.64;
  const shoulderDistM = Math.min(Math.max(1.35, normalFollowDistM * 0.36), 1.68);

  if (z < 0) {
    const wideT = clampPov(-z / Math.abs(CAMERA_POV_MIN_ZOOM), 0, 1);
    const followDistM = lerpPov(normalFollowDistM, normalFollowDistM * 1.36, wideT);
    return {
      followDistM,
      shoulderRightOffsetM: 0,
      eyeHeightM,
      firstPerson01: 0,
      hideAvatar: false,
      opticalZoomFactor: 1,
      fovDeg: baseFovDeg,
      lookSensitivityScale: 1,
    };
  }

  if (z <= CAMERA_POV_SHOULDER_END) {
    const closeT = clampPov(z / CAMERA_POV_SHOULDER_END, 0, 1);
    const easeClose = 1 - Math.pow(1 - closeT, 1.35);
    const followDistM = lerpPov(normalFollowDistM, shoulderDistM, easeClose);
    // Smooth over-the-shoulder right offset ramps in cleanly below ~3.5m so Odysseus frames left third
    const shoulderWeight = smoothstepPov01((closeT - 0.18) / 0.72);
    const shoulderRightOffsetM = 0.36 * shoulderWeight;
    return {
      followDistM,
      shoulderRightOffsetM,
      eyeHeightM,
      firstPerson01: 0,
      hideAvatar: false,
      opticalZoomFactor: 1,
      fovDeg: baseFovDeg,
      lookSensitivityScale: 1,
    };
  }

  if (z <= CAMERA_POV_FIRST_PERSON) {
    const fpT = smoothstepPov01(
      (z - CAMERA_POV_SHOULDER_END) / (CAMERA_POV_FIRST_PERSON - CAMERA_POV_SHOULDER_END)
    );
    const followDistM = lerpPov(shoulderDistM, 0, fpT);
    const shoulderRightOffsetM = lerpPov(0.36, 0, fpT);
    return {
      followDistM,
      shoulderRightOffsetM,
      eyeHeightM,
      firstPerson01: fpT,
      hideAvatar: fpT >= 0.32,
      opticalZoomFactor: 1,
      fovDeg: baseFovDeg,
      lookSensitivityScale: 1,
    };
  }

  // Optical Telephoto Spyglass (`1.0 .. 2.0` -> `1x .. 4x` magnification)
  const optT = clampPov(
    (z - CAMERA_POV_FIRST_PERSON) / (CAMERA_POV_MAX_OPTICAL_ZOOM - CAMERA_POV_FIRST_PERSON),
    0,
    1
  );
  const opticalZoomFactor = Math.pow(4.0, optT);
  const fovDeg = Math.max(11.5, baseFovDeg / opticalZoomFactor);
  return {
    followDistM: 0,
    shoulderRightOffsetM: 0,
    eyeHeightM,
    firstPerson01: 1,
    hideAvatar: true,
    opticalZoomFactor,
    fovDeg,
    lookSensitivityScale: clampPov(1 / opticalZoomFactor, 0.22, 1),
  };
}

/**
 * Applies a continuous zoom delta (`delta > 0` zooms IN closer / higher magnification,
 * `delta < 0` zooms OUT wider).
 *   • In normal/pan view: advances `targetZoomLevel` smoothly across `Wide -> Default -> Close -> 1st Person -> 4x`.
 *   • In Tap-to-Focus mode: zooms smoothly closer/wider around the focused target, and once at
 *     `minDistM`, continuing to zoom IN smoothly engages up to `2.5x` optical telephoto!
 */
export function applyCameraPovZoomDelta(pov: CameraPovState, zoomDelta: number): void {
  if (!Number.isFinite(zoomDelta) || Math.abs(zoomDelta) < 1e-5) return;

  if (pov.focusTarget) {
    const t = pov.focusTarget;
    const supportsAnimalFp = t.category === 'wildlife';
    if (zoomDelta > 0) {
      // 1. Pull orbit distance toward `minDistM`
      if (pov.targetFocusOrbitDist > t.minDistM + 0.004) {
        const factor = Math.exp(-zoomDelta * 1.15);
        pov.targetFocusOrbitDist = Math.max(t.minDistM, pov.targetFocusOrbitDist * factor);
      } else if (supportsAnimalFp && pov.targetFocusFirstPerson01 < 0.995) {
        // 2. For wildlife, pinching past `minDistM` smoothly enters Animal First-Person ("Be the Bird/Squirrel/Bee")!
        pov.targetFocusFirstPerson01 = clampPov(
          pov.targetFocusFirstPerson01 + zoomDelta * 2.15,
          0,
          1
        );
      } else {
        // 3. Continuing to zoom IN engages up to `2.5x` optical telephoto!
        pov.targetFocusOptical01 = clampPov(pov.targetFocusOptical01 + zoomDelta * 0.95, 0, 1);
      }
    } else {
      // Zooming out: release optical telephoto -> exit Animal First-Person -> pull orbit out toward `maxDistM`
      if (pov.targetFocusOptical01 > 0.005) {
        pov.targetFocusOptical01 = clampPov(pov.targetFocusOptical01 + zoomDelta * 0.95, 0, 1);
      } else if (supportsAnimalFp && pov.targetFocusFirstPerson01 > 0.005) {
        pov.targetFocusFirstPerson01 = clampPov(
          pov.targetFocusFirstPerson01 + zoomDelta * 2.15,
          0,
          1
        );
      } else {
        const factor = Math.exp(-zoomDelta * 1.15);
        pov.targetFocusOrbitDist = Math.min(t.maxDistM, pov.targetFocusOrbitDist * factor);
      }
    }
    return;
  }

  pov.targetZoomLevel = clampPov(
    pov.targetZoomLevel + zoomDelta,
    CAMERA_POV_MIN_ZOOM,
    CAMERA_POV_MAX_OPTICAL_ZOOM
  );
}

/**
 * Applies screen-space free camera pan (`dxNorm`, `dyNorm` in viewport fractions; positive `dxNorm` = dragging right).
 *   • Slides the camera's focus point gently in camera-right and world-up/forward space within a 12m tether.
 *   • If currently locked onto a Tap-to-Focus target, seamlessly hands off to Free Pan starting at that exact target!
 */
export function applyCameraPovPanDelta(
  pov: CameraPovState,
  dxNorm: number,
  dyNorm: number,
  yawRad: number,
  pitchRad: number,
  odysseusX: number,
  odysseusPivotY: number,
  odysseusZ: number,
  panScaleM = 5.5
): void {
  if (!Number.isFinite(dxNorm) || !Number.isFinite(dyNorm)) return;
  if (Math.hypot(dxNorm, dyNorm) < 1e-5) return;

  // Hand off cleanly from Tap-to-Focus to Free Pan at the target's exact spot so there is zero jump
  if (pov.focusTarget) {
    pov.panTargetX = pov.smoothedFocusX - odysseusX;
    pov.panTargetY = pov.smoothedFocusY - odysseusPivotY;
    pov.panTargetZ = pov.smoothedFocusZ - odysseusZ;
    pov.panX = pov.panTargetX;
    pov.panY = pov.panTargetY;
    pov.panZ = pov.panTargetZ;
    pov.focusTarget = null;
    pov.focusBlend01 = 0;
    pov.targetFocusFirstPerson01 = 0;
    pov.focusFirstPerson01 = 0;
    pov.targetFocusOptical01 = 0;
    pov.focusOptical01 = 0;
    pov.wallLookoutBlend01 = 0;
    pov.interiorPerchVistaBlend01 = 0;
  }

  // Camera right vector (`+X` when `yaw = 0` looking `-Z`): `(cos(yaw), 0, -sin(yaw))`
  const rightX = Math.cos(yawRad);
  const rightZ = -Math.sin(yawRad);
  // Camera forward XZ vector: `(-sin(yaw), 0, -cos(yaw))`
  const fwdX = -Math.sin(yawRad);
  const fwdZ = -Math.cos(yawRad);

  // "Grab the world" pan: dragging finger/mouse right shifts the scene right (pivot moves left)
  const moveRight = -dxNorm * panScaleM;
  // Vertical drag lifts/lowers pivot, and when pitched down steeply also translates smoothly across ground
  const pitchCos = Math.cos(pitchRad);
  const pitchSin = Math.sin(pitchRad);
  const moveUp = dyNorm * panScaleM * Math.max(0.45, Math.abs(pitchCos));
  const moveFwd = dyNorm * panScaleM * (-pitchSin) * 0.65;

  let nextX = pov.panTargetX + rightX * moveRight + fwdX * moveFwd;
  let nextZ = pov.panTargetZ + rightZ * moveRight + fwdZ * moveFwd;
  const horizLen = Math.hypot(nextX, nextZ);
  if (horizLen > CAMERA_PAN_MAX_RADIUS_M) {
    const s = CAMERA_PAN_MAX_RADIUS_M / horizLen;
    nextX *= s;
    nextZ *= s;
  }
  const nextY = clampPov(
    pov.panTargetY + moveUp,
    CAMERA_PAN_MIN_Y_OFFSET_M,
    CAMERA_PAN_MAX_Y_OFFSET_M
  );

  pov.panTargetX = nextX;
  pov.panTargetY = nextY;
  pov.panTargetZ = nextZ;
}

/**
 * Engages Tap-to-Focus inspection on a wildlife actor or architectural landmark.
 */
export function engageCameraFocusTarget(
  pov: CameraPovState,
  target: CameraFocusTarget
): void {
  const alreadyFocusedSame = pov.focusTarget?.id === target.id;
  pov.focusTarget = { ...target };
  pov.panTargetX = 0;
  pov.panTargetY = 0;
  pov.panTargetZ = 0;
  if (!alreadyFocusedSame) {
    pov.smoothedFocusX = target.x;
    pov.smoothedFocusY = target.y;
    pov.smoothedFocusZ = target.z;
    pov.targetFocusOrbitDist = target.idealDistM;
    if (pov.focusBlend01 < 0.05) {
      pov.focusOrbitDist = target.idealDistM;
    }
    pov.targetFocusFirstPerson01 = 0;
    pov.focusFirstPerson01 = 0;
    pov.targetFocusOptical01 = 0;
    pov.focusOptical01 = 0;
    pov.wallLookoutBlend01 = 0;
    pov.interiorPerchVistaBlend01 = 0;
  }
}

/**
 * Smoothly updates a focused target's live world position (for moving robins, squirrels, peacock, bees).
 */
export function updateCameraFocusTargetWorldPos(
  pov: CameraPovState,
  x: number,
  y: number,
  z: number
): void {
  if (!pov.focusTarget) return;
  pov.focusTarget.x = x;
  pov.focusTarget.y = y;
  pov.focusTarget.z = z;
}

/**
 * Updates a focused wildlife actor's full live 3D kinematics (position, heading, pitch, flight state,
 * interior/wall-ledge flags, macro scale, and Animal First-Person eye offsets).
 */
export function updateCameraFocusTargetKinematics(
  pov: CameraPovState,
  k: {
    readonly x: number;
    readonly y: number;
    readonly z: number;
    readonly yawRad?: number;
    readonly perchYawRad?: number;
    readonly perchCameraDistM?: number;
    readonly perchCameraPitchRad?: number;
    readonly perchLookDownOffsetY?: number;
    readonly pitchRad?: number;
    readonly isFlying?: boolean;
    readonly isInsideHall?: boolean;
    readonly isWallBackedPerch?: boolean;
    readonly macroScale?: boolean;
    readonly eyeOffsetY?: number;
    readonly eyeForwardM?: number;
  }
): void {
  if (!pov.focusTarget) return;
  pov.focusTarget.x = k.x;
  pov.focusTarget.y = k.y;
  pov.focusTarget.z = k.z;
  if (typeof k.yawRad === 'number') pov.focusTarget.yawRad = k.yawRad;
  if ('perchYawRad' in k) {
    pov.focusTarget.perchYawRad = typeof k.perchYawRad === 'number' ? k.perchYawRad : undefined;
  }
  if ('perchCameraDistM' in k) {
    pov.focusTarget.perchCameraDistM =
      typeof k.perchCameraDistM === 'number' ? k.perchCameraDistM : undefined;
  }
  if ('perchCameraPitchRad' in k) {
    pov.focusTarget.perchCameraPitchRad =
      typeof k.perchCameraPitchRad === 'number' ? k.perchCameraPitchRad : undefined;
  }
  if ('perchLookDownOffsetY' in k) {
    pov.focusTarget.perchLookDownOffsetY =
      typeof k.perchLookDownOffsetY === 'number' ? k.perchLookDownOffsetY : undefined;
  }
  if (typeof k.pitchRad === 'number') pov.focusTarget.pitchRad = k.pitchRad;
  if (typeof k.isFlying === 'boolean') pov.focusTarget.isFlying = k.isFlying;
  if (typeof k.isInsideHall === 'boolean') pov.focusTarget.isInsideHall = k.isInsideHall;
  if (typeof k.isWallBackedPerch === 'boolean') pov.focusTarget.isWallBackedPerch = k.isWallBackedPerch;
  if (typeof k.macroScale === 'boolean') pov.focusTarget.macroScale = k.macroScale;
  if (typeof k.eyeOffsetY === 'number') pov.focusTarget.eyeOffsetY = k.eyeOffsetY;
  if (typeof k.eyeForwardM === 'number') pov.focusTarget.eyeForwardM = k.eyeForwardM;
}

/**
 * Releases Tap-to-Focus and/or Free Pan so the camera glides smoothly back onto Odysseus,
 * preserving the user's chosen walking POV distance (and optionally resetting optical telephoto).
 */
export function recenterCameraOnOdysseus(
  pov: CameraPovState,
  options?: { resetZoomToDefault?: boolean; easeTelephotoToFirstPerson?: boolean }
): void {
  pov.focusTarget = null;
  pov.panTargetX = 0;
  pov.panTargetY = 0;
  pov.panTargetZ = 0;
  pov.targetFocusFirstPerson01 = 0;
  pov.targetFocusOptical01 = 0;
  pov.wallLookoutBlend01 = 0;
  pov.interiorPerchVistaBlend01 = 0;
  if (options?.resetZoomToDefault) {
    pov.targetZoomLevel = CAMERA_POV_DEFAULT_ZOOM;
  } else if (options?.easeTelephotoToFirstPerson && pov.targetZoomLevel > CAMERA_POV_FIRST_PERSON) {
    pov.targetZoomLevel = CAMERA_POV_FIRST_PERSON;
  }
}

/**
 * Called whenever Odysseus begins walking: smoothly recenters any free pan or Tap-to-Focus
 * back onto Odysseus and eases deep optical telephoto (`> 1.0`) back to natural First-Person (`1.0`),
 * while preserving the user's preferred walking POV anywhere in `Wide .. Default .. Close .. First-Person`!
 */
export function notifyCameraPovWalkingStarted(pov: CameraPovState): void {
  recenterCameraOnOdysseus(pov, { easeTelephotoToFirstPerson: true });
}

/**
 * Advances all smooth POV damping channels (zoom, pan, focus blend, wildlife tracking, focus distance).
 */
export function stepCameraPovState(pov: CameraPovState, dtSec: number): void {
  const dt = clampPov(Number.isFinite(dtSec) ? dtSec : 0, 0, 0.12);
  if (dt <= 1e-6) return;

  pov.zoomLevel = dampPov(pov.zoomLevel, pov.targetZoomLevel, 11.5, dt);
  if (Math.abs(pov.zoomLevel - pov.targetZoomLevel) < 1e-4) {
    pov.zoomLevel = pov.targetZoomLevel;
  }

  pov.panX = dampPov(pov.panX, pov.panTargetX, 8.2, dt);
  pov.panY = dampPov(pov.panY, pov.panTargetY, 8.2, dt);
  pov.panZ = dampPov(pov.panZ, pov.panTargetZ, 8.2, dt);
  if (
    Math.abs(pov.panTargetX) < 1e-4 &&
    Math.abs(pov.panTargetY) < 1e-4 &&
    Math.abs(pov.panTargetZ) < 1e-4 &&
    Math.hypot(pov.panX, pov.panY, pov.panZ) < 0.005
  ) {
    pov.panX = 0;
    pov.panY = 0;
    pov.panZ = 0;
  }

  if (pov.focusTarget) {
    // Tight zero-lag tracking for flying birds & Animal First-Person so the lens stays strictly ~2–3 ft away!
    const inAnimalFp = pov.focusFirstPerson01 >= 0.82 && pov.targetFocusFirstPerson01 >= 0.82;
    if (inAnimalFp && pov.focusBlend01 >= 0.96) {
      pov.smoothedFocusX = pov.focusTarget.x;
      pov.smoothedFocusY = pov.focusTarget.y;
      pov.smoothedFocusZ = pov.focusTarget.z;
    } else {
      const trackLambda =
        pov.focusFirstPerson01 > 0.25 || pov.targetFocusFirstPerson01 > 0.25
          ? 54.0
          : pov.focusTarget.isFlying
            ? 38.0
            : pov.focusTarget.category === 'wildlife'
              ? 22.0
              : 9.5;
      pov.smoothedFocusX = dampPov(pov.smoothedFocusX, pov.focusTarget.x, trackLambda, dt);
      pov.smoothedFocusY = dampPov(pov.smoothedFocusY, pov.focusTarget.y, trackLambda, dt);
      pov.smoothedFocusZ = dampPov(pov.smoothedFocusZ, pov.focusTarget.z, trackLambda, dt);
    }
    pov.focusBlend01 = dampPov(pov.focusBlend01, 1, 7.8, dt);
    if (pov.focusBlend01 > 0.996) pov.focusBlend01 = 1;
    pov.focusOrbitDist = dampPov(pov.focusOrbitDist, pov.targetFocusOrbitDist, 10.5, dt);
    pov.focusFirstPerson01 = dampPov(pov.focusFirstPerson01, pov.targetFocusFirstPerson01, 9.8, dt);
    if (Math.abs(pov.focusFirstPerson01 - pov.targetFocusFirstPerson01) < 0.003) {
      pov.focusFirstPerson01 = pov.targetFocusFirstPerson01;
    }
    pov.focusOptical01 = dampPov(pov.focusOptical01, pov.targetFocusOptical01, 10.5, dt);
  } else if (pov.focusBlend01 > 0) {
    pov.focusBlend01 = dampPov(pov.focusBlend01, 0, 7.2, dt);
    pov.focusFirstPerson01 = dampPov(pov.focusFirstPerson01, 0, 11.0, dt);
    pov.focusOptical01 = dampPov(pov.focusOptical01, 0, 10.5, dt);
    if (pov.focusBlend01 < 0.004) {
      pov.focusBlend01 = 0;
      pov.focusFirstPerson01 = 0;
      pov.focusOptical01 = 0;
      pov.wallLookoutBlend01 = 0;
      pov.interiorPerchVistaBlend01 = 0;
    }
  }
}

/**
 * Returns true if any POV damping animation is still actively settling (used to keep the on-demand rAF loop awake).
 */
export function isCameraPovSettling(pov: CameraPovState): boolean {
  if (Math.abs(pov.zoomLevel - pov.targetZoomLevel) > 0.001) return true;
  if (
    Math.hypot(pov.panX - pov.panTargetX, pov.panY - pov.panTargetY, pov.panZ - pov.panTargetZ) >
    0.004
  ) {
    return true;
  }
  const targetBlend = pov.focusTarget ? 1 : 0;
  if (Math.abs(pov.focusBlend01 - targetBlend) > 0.005) return true;
  if (pov.focusTarget) {
    if (Math.abs(pov.focusOrbitDist - pov.targetFocusOrbitDist) > 0.008) return true;
    if (Math.abs(pov.focusFirstPerson01 - pov.targetFocusFirstPerson01) > 0.004) return true;
    if (Math.abs(pov.focusOptical01 - pov.targetFocusOptical01) > 0.004) return true;
    if (
      Math.hypot(
        pov.smoothedFocusX - pov.focusTarget.x,
        pov.smoothedFocusY - pov.focusTarget.y,
        pov.smoothedFocusZ - pov.focusTarget.z
      ) > 0.005
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Computes the minimal transient HUD status snapshot so the view ONLY renders a whisper-quiet
 * pill when actively focused on a target, free-panned, or optically zoomed (`>= 1.15x`).
 */
export function getCameraPovHudSnapshot(
  pov: CameraPovState,
  activeProfile: CameraPovProfile
): CameraPovHudSnapshot {
  const focusOpticalFactor = pov.focusTarget ? Math.pow(2.5, clampPov(pov.focusOptical01, 0, 1)) : 1;
  const opticalZoomFactor = pov.focusTarget
    ? focusOpticalFactor
    : activeProfile.opticalZoomFactor;
  const isPanned =
    !pov.focusTarget &&
    Math.hypot(pov.panTargetX, pov.panTargetY, pov.panTargetZ) > 0.12;
  return {
    focusLabel: pov.focusTarget ? pov.focusTarget.label : null,
    focusCategory: pov.focusTarget ? pov.focusTarget.category : null,
    isPanned,
    isOpticallyZoomed: opticalZoomFactor >= 1.15,
    opticalZoomFactor,
    isFirstPerson:
      (!pov.focusTarget && activeProfile.firstPerson01 >= 0.85) ||
      (Boolean(pov.focusTarget) && pov.focusFirstPerson01 >= 0.72),
  };
}

/**
 * Computes the active drag/orbit look sensitivity scale (`1.0` normal, scaling down smoothly
 * as optical telephoto magnification rises so inspecting tiny birds/squirrels feels rock-steady).
 */
export function getCameraPovLookSensitivityScale(pov: CameraPovState): number {
  if (pov.focusTarget) {
    const focusOpt = Math.pow(2.5, clampPov(pov.focusOptical01, 0, 1));
    return clampPov(1 / focusOpt, 0.35, 1);
  }
  if (pov.zoomLevel > CAMERA_POV_FIRST_PERSON) {
    const optT = clampPov(
      (pov.zoomLevel - CAMERA_POV_FIRST_PERSON) /
        (CAMERA_POV_MAX_OPTICAL_ZOOM - CAMERA_POV_FIRST_PERSON),
      0,
      1
    );
    const opticalZoomFactor = Math.pow(4.0, optT);
    return clampPov(1 / opticalZoomFactor, 0.22, 1);
  }
  return 1;
}

export interface InspectableScreenCandidate {
  readonly target: CameraFocusTarget;
  /** Projected NDC X `[-1..1]` (`-1` left, `+1` right). */
  readonly ndcX: number;
  /** Projected NDC Y `[-1..1]` (`-1` bottom, `+1` top). */
  readonly ndcY: number;
  /** Distance from camera to target center (meters). */
  readonly cameraDistM: number;
  /** Projected angular hit radius in pixels on the current viewport. */
  readonly hitRadiusPx: number;
  /** Optional override for max clickable distance in meters (defaults to `46 m`; sky eagle uses `260 m`). */
  readonly maxPickDistM?: number;
  /** Optional override for depth bias denominator/scale so high-flying birds stay crisp to tap. */
  readonly depthBiasWeight?: number;
}

/**
 * Pure hybrid screen-space picker for Tap-to-Focus:
 *   • Gives wildlife (`'wildlife'`) generous touch halos and priority over larger background
 *     landmarks (so tapping a European Robin perched on a Garden Bench selects the Robin!).
 *   • Rejects targets outside their touch halo or behind the camera.
 */
export function pickInspectableScreenCandidate(
  candidates: readonly InspectableScreenCandidate[],
  tapNdcX: number,
  tapNdcY: number,
  viewportW: number,
  viewportH: number
): CameraFocusTarget | null {
  const halfW = Math.max(1, viewportW * 0.5);
  const halfH = Math.max(1, viewportH * 0.5);

  let bestTarget: CameraFocusTarget | null = null;
  let bestScore = Infinity;

  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const maxDist = c.maxPickDistM ?? 46;
    if (c.cameraDistM <= 0.15 || c.cameraDistM > maxDist) continue;
    const dxPx = (c.ndcX - tapNdcX) * halfW;
    const dyPx = (c.ndcY - tapNdcY) * halfH;
    const distPx = Math.hypot(dxPx, dyPx);
    if (distPx > c.hitRadiusPx) continue;

    // Normalized score inside halo (`0` = dead center, `1` = edge); wildlife gets a strong tie-break bonus
    const normDist = distPx / Math.max(1, c.hitRadiusPx);
    const categoryBias = c.target.category === 'wildlife' ? -0.45 : 0;
    const depthBias = Math.min(0.25, c.cameraDistM * (c.depthBiasWeight ?? 1 / 120));
    const score = normDist + categoryBias + depthBias;
    if (score < bestScore) {
      bestScore = score;
      bestTarget = c.target;
    }
  }

  return bestTarget;
}
