/**
 * Zero-allocation 60fps shared bridge between BirdFlightOverlay's hollow vortex
 * tunnel and the freshly mounted 3D SpatialRoomStage.
 *
 * When flying into a 3D spatial room (Home -> Subtopics or Subtopics -> Lessons),
 * the DOM stage stays full-bleed (scale 1.0, ZERO black rectangle!) while this
 * bridge streams the live warp-approach progress (0 -> 1), horizon bank roll,
 * and tunnel vanishing-point drift directly to the 3D room camera.
 */

export type SpatialWarpTargetVariant = 'subtopics' | 'lessons';

export interface SpatialWarpState {
  /** True while an active portal flight is approaching a 3D spatial room. */
  active: boolean;
  /** Which destination room variant this warp targets so an outgoing room is never hijacked. */
  targetVariant: SpatialWarpTargetVariant | null;
  /** Normalized warp emergence progress [0..1] across t = 0.325..0.845. */
  progress: number;
  /** Active tunnel horizon banking angle (radians) so the 3D room banks smoothly into level flight. */
  bankRad: number;
  /** Normalized vanishing-point horizontal/vertical drift [-1..1] for parallax lockstep. */
  vpOffsetX: number;
  vpOffsetY: number;
}

const liveSpatialWarp: SpatialWarpState = {
  active: false,
  targetVariant: null,
  progress: 1,
  bankRad: 0,
  vpOffsetX: 0,
  vpOffsetY: 0,
};

export function setSpatialWarpState(
  active: boolean,
  progress: number,
  bankRad = 0,
  vpOffsetX = 0,
  vpOffsetY = 0,
  targetVariant: SpatialWarpTargetVariant | null = null
): void {
  liveSpatialWarp.active = active;
  liveSpatialWarp.targetVariant = active ? targetVariant : null;
  liveSpatialWarp.progress = progress;
  liveSpatialWarp.bankRad = bankRad;
  liveSpatialWarp.vpOffsetX = vpOffsetX;
  liveSpatialWarp.vpOffsetY = vpOffsetY;
}

export function resetSpatialWarpState(): void {
  liveSpatialWarp.active = false;
  liveSpatialWarp.targetVariant = null;
  liveSpatialWarp.progress = 1;
  liveSpatialWarp.bankRad = 0;
  liveSpatialWarp.vpOffsetX = 0;
  liveSpatialWarp.vpOffsetY = 0;
}

export function getSpatialWarpState(): Readonly<SpatialWarpState> {
  return liveSpatialWarp;
}

/**
 * Returns true strictly when the live warp bridge is active AND aimed at this room's variant.
 * Guarantees an outgoing Subtopics room stays full-sized & lit during departure into Lessons!
 */
export function isSpatialWarpActiveForVariant(
  warp: Readonly<SpatialWarpState>,
  variant: SpatialWarpTargetVariant
): boolean {
  return warp.active && (warp.targetVariant === null || warp.targetVariant === variant);
}
