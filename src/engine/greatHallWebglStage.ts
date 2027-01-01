/**
 * Cinema-Grade Three.js WebGL Stage for "The Great Hall of Odysseus" (0:55 Exact Match).
 *
 * Engineered to match `0:54.85` (`f_54_8.jpg`) of `Odyssey-Intro-55s.mp4` 1-to-1:
 *   • Table-free, wide wet-polished warm Cotswold limestone floor reflecting each portal's vivid spill light
 *   • Studio PBR `RoomEnvironment` IBL enabled across all devices + seamless ashlar & oak micro-relief maps
 *   • Illuminated pointed Gothic quadripartite ribbed groin-vault ceiling + far tri-lancet stained-glass apse
 *   • 8 open Gothic portals with blazing molten-gold inner rims, vivid 3D world vistas (including sapphire
 *     wireframe ridges for CS and cyan geodesic surface mesh for Math), and pure glowing cyan neon holographic icons
 *   • Full-body centered 3D Odysseus extracted from the 55s film (`odysseusVisualRig.ts`) with his long
 *     `~225°` bottom-left directional cloak & sun-staff floor shadow
 */

import * as THREE from 'three';
import type { SubjectId, UserProgress } from '../types/curriculum';
import {
  CATHEDRAL_ARCH_APEX_Y,
  CATHEDRAL_ARCH_HALF_W,
  CATHEDRAL_ARCH_SPRING_Y,
  CATHEDRAL_GALLERY_FLOOR_Y,
  CLERESTORY_LANCET_SPECS,
  FLAGSTONE_TILES_PER_METER,
  OUTER_GALLERY_WINDOW_SPECS,
  STONE_TILES_PER_METER,
  TRIFORIUM_GALLERY_OPENINGS,
  applyCardinalBoxStoneUvs,
  applyMetricBoxUvs,
  applyMetricCylinderUvs,
  applyMetricTubeUvs,
  batchMergeStaticGroupByMaterial,
  computeCathedralLunetteWallHeight,
  createCarvedBackEntranceWallGeometry,
  createCarvedNorthApseWallGeometry,
  createClusteredGothicPierGeometries,
  createExtrudedGothicBlindArchGeometries,
  createFilmMatchedChandelierGeometries,
  createGothicWallSconceGeometries,
  createGreatHallOakEntranceDoorGeometries,
  createInnerPortalGoldRimGeometry,
  createOrnateGothicBayTraceryGeometries,
  createPointedArchPortalVistaGeometry,
  createRearCornerRespondPierGeometries,
  createSculptedGothicFleuronFinialGeometry,
  createSculptedGothicGableFinialGeometry,
  createSculptedTeardropFlameGeometry,
  createSoaringGothicVaultGeometry,
  createVestibuleStairwayAndMezzanineGeometries,
  tracePointedTriforiumOpeningPath,
  traceRoundedGothicArchPath,
  traceScholarLancetOpeningPath,
  type GothicFinialMountAnchor,
} from './greatHallCathedralGeometry';
import {
  COURTYARD_BENCHES,
  COURTYARD_FOUNTAIN,
  COURTYARD_SOUTH_WALL_Z,
  ENTRANCE_DOOR_MAX_SWING_RAD,
  ENTRANCE_DOOR_THRESHOLD_Z,
  computeBenchSitPose,
  computeOutdoorAtmosphereBlend01,
  evaluateEntranceDoorProximity,
  evaluateGiantDoorChoreography,
  findNearestCourtyardBench,
  getEntranceDoorPassBoundsX,
  type CourtyardBenchSpec,
  type EntranceDoorLeafSide,
} from './greatHallCourtyardMath';
import { createGreatHallExteriorGeometries } from './greatHallExteriorGeometry';
import {
  LATE_AFTERNOON_SUN_DIR,
  createGreatHallCourtyardStageAssembly,
  createWeatheredSlateRoofTexture,
  type SouthGateRigState,
} from './greatHallCourtyardGeometry';
import { createGreatHallCourtyardTreesRuntime } from './greatHallCourtyardTreesRuntime';
import { createGreatHallCourtyardSculpturesRuntime } from './greatHallCourtyardSculpturesRuntime';
import { createGreatHallCourtyardLawnRuntime } from './greatHallCourtyardLawnRuntime';
import { createCourtyardWildlifeRuntime } from './greatHallWildlifeRuntime';
import {
  GREAT_HALL_SCOREBOARD_SPEC,
  canReadGreatHallScoreboard,
} from './southGateKeyMath';
import {
  mountSouthGateKeyOnActor,
  type MountedSouthGateKeyKit,
} from './southGateKeyPropRuntime';
import {
  buildGreatHallScoreboardViewModel,
  loadGreatHallScoreboardScene,
  mountGreatHallScoreboardDisplay,
  type GreatHallScoreboardViewModel,
  type MountedGreatHallScoreboardDisplay,
} from './greatHallScoreboardRuntime';
import {
  SOUTH_GATE_CLOSED_STATE,
  SOUTH_GATE_KEY_CLIPS,
  SOUTH_GATE_LEAF_SWING_DURATION_SEC,
  SOUTH_GATE_SAFE_APPROACH,
  SOUTH_GATE_STAGING_Z,
  advanceSouthGateClip,
  evaluateSouthGateProximity,
  loadSouthGateKeyAssets,
  sampleHeavyIronGateSwing01,
  settleSouthGateAndKey,
  type LoadedSouthGateKeyAssets,
  type SouthGateKeyClipName,
  type SouthGateRigMutableState,
} from './southGatePlaybackRuntime';
import {
  ABBEY_VALLEY_BENCHES,
  classifyAbbeyValleyRegion,
  computeSafeCottageDoorStandPos,
  computeValleyBenchSitPose,
  evaluateCottageDoorProximity,
  findNearestValleyBench,
  getOuterMeadowBrookZ,
  isInsideCottageDoorSweepArc,
  sampleAbbeyValleySurface,
  type AbbeyValleyBenchSpec,
  type AbbeyValleySurfaceKind,
} from './abbeyValleyMath';
import {
  ABBEYFORD_VILLAGE_INN,
  computeSafeVillageInnDoorStandPos,
  computeVillageInnArmchairSitPose,
  evaluateVillageInnDoorProximity,
  isInsideVillageInnDoorSweepArc,
  isNearVillageInnReadingArmchair,
  villageInnLocalToWorld,
  worldToVillageInnLocal,
} from './abbeyfordVillageMath';
import { createAbbeyValleyRuntime } from './abbeyValleyRuntime';
import { createOrchardActivityRuntime } from './orchardActivityRuntime';
import {
  GREAT_HALL_ARCHWAYS,
  GREAT_HALL_CENTRAL_MONUMENTS,
  GREAT_HALL_STAIRWELL_FLOATING_CANDLES,
  GREAT_HALL_STAIRWELL_PORTRAITS,
  HALL_BAY_PITCH_Z,
  HALL_MAX_Z,
  HALL_MIN_Z,
  HALL_MONUMENT_CENTER_X,
  HALL_MONUMENT_CENTER_Z,
  HALL_MONUMENT_FLOOR_OUTER_RADIUS_M,
  HALL_PIER_X_ABS,
  HALL_PIER_Z_POSITIONS,
  HALL_START_Z,
  TAKEOFF_FIRST_STEP_PHASE_FRAC,
  PORTAL_VISTA_CANVAS_H,
  PORTAL_VISTA_CANVAS_W,
  applyGreatHallCameraPanDelta,
  applyGreatHallCameraZoomDelta,
  applyGreatHallLookDelta,
  applyGreatHallScrollThrust,
  applyGreatHallStickMove,
  clampHall,
  computePortalVistaCoverCrop,
  createGreatHallNavigationState,
  dampHall,
  engageArchwayAutoGlide,
  engageGreatHallCameraFocus,
  ensureGreatHallCameraPov,
  getArchwayBySubjectId,
  recenterGreatHallCamera,
  setGreatHallCursorSteer,
  steerGoalAroundCentralMonuments,
  stepGreatHallState,
  type AimedArchwayMatch,
  type ExplorerMotionAdapter,
  type GreatHallArchwaySpec,
  type GreatHallFloorLevel,
  type GreatHallNavigationState,
  type PortalNeonIconId,
  type V4GreatHallTravelAdapter,
} from './greatHallMath';
import {
  isCameraPovSettling,
  notifyCameraPovWalkingStarted,
  pickInspectableScreenCandidate,
  updateCameraFocusTargetKinematics,
  type CameraFocusTarget,
  type CameraPovHudSnapshot,
  type InspectableScreenCandidate,
} from './cameraPovMath';
import { createCelestialCompassMedallionTextures } from './greatHallFloorMedallion';
import { createStairwellFloatingCandlesSystem } from './greatHallFloatingCandles';
import {
  createMidLandingWearOverlayTexture,
  createWornStairLimestoneTextures,
} from './greatHallStairWear';
import { getDevGlbSessionState, isDevGlbSessionActive } from './devGlbTestSession';
import {
  GreatHallGlbCharacterRuntime,
  ensureBundledOdysseusV4Loaded,
  getBundledOdysseusReleaseReport,
  subscribeBundledOdysseusV4,
  type BundledOdysseusReleaseReport,
  type HallGlbRuntimeSnapshot,
} from './greatHallGlbCharacterRuntime';
import {
  computeBodyLocalFocus,
  computeGreatHallClearance,
  type Focus,
  type Gesture,
} from './odysseusExplorerV3';
import {
  archwayChoice,
  createTravel,
  createV4TouchRoute,
  type CourtyardActionDrive,
  type ExternalActionDrive,
  type ReviewAction,
} from './odysseusExplorerV4';
import { ODYSSEUS_V5_ASSET_REL_PATH } from './odysseusV4Release';
import { paintHighCraftPortalVistaOverlay } from './subjectChamberGraphics';
import {
  attachWebglContextRecovery,
  markSceneGpuResourcesNeedsUpdate,
} from './webglContextRecovery';
import {
  PORTRAIT_TIER_FILES,
  computeFireTvRendererPixelRatio,
  createDynamicDprGovernorState,
  getFireTvProfile,
  getGraphicsQualityProfile,
  getMobileGpuBudget,
  getPortraitGlbTier,
  stepDynamicDprGovernor,
} from './fireTvProfile';
import {
  applyGlbTextureBudget,
  createSequentialGlbLoaderQueue,
  disposeTextureAndImage,
} from './glbTextureBudget';
import {
  createZoneStreamingState,
  stepZoneStreamingState,
} from './greatHallZoneStreaming';
import {
  createExteriorGpuPrewarmer,
  type ExteriorGpuPrewarmer,
} from './exteriorGpuPrewarmer';
import { notifyWebglStageDisposed } from './webglStageHandoff';
import {
  createOdie3DRig,
  createVolumetricVortex3DVfx,
  updateOdie3DRig,
  updateVolumetricVortex3DVfx,
} from './odyssey3dActors';
import {
  LIVE_3D_HALL_RETURN_DURATION_SEC,
  sampleLive3DGreatHallReturnTimeline,
  sampleReturnAutoWalkPaceMps,
  type OdieGreatHallReturnMode,
} from './odieReturnToHall';

export interface ProjectedArchwayPortal {
  subjectId: SubjectId;
  spec: GreatHallArchwaySpec;
  /** Viewport X in CSS pixels. */
  sx: number;
  /** Viewport Y in CSS pixels (positioned cleanly below the glowing cyan portal icon). */
  sy: number;
  /** Distance from Odysseus to archway (meters). */
  distanceM: number;
  /** True when in front of camera and within readable range. */
  visible: boolean;
  /** Aimed focus intensity [0..1]. */
  focus01: number;
  /** True when scrolling forward will walk Odysseus right through this archway. */
  readyForScrollEntry: boolean;
}

export interface GreatHallFrameTelemetry {
  portals: ProjectedArchwayPortal[];
  aimed: AimedArchwayMatch | null;
  aisleProgress01: number;
  wizardX: number;
  wizardY?: number;
  wizardZ: number;
  floorLevel?: GreatHallFloorLevel;
  wizardBodyYaw: number;
  gazeYaw: number;
  gazePitch: number;
  sprintBlend01: number;
  crossingBloom01: number;
  crossingSubjectId: SubjectId | null;
  footstepSide: 'left' | 'right' | null;
  strideAmplitude01: number;
  completedEntrySubjectId: SubjectId | null;
  /** True once the active Odysseus v4 avatar (or dev-only override) is mounted and ready to reveal. */
  avatarReady: boolean;
  /** True when the Explorer v4 avatar runtime is currently active on this frame. */
  isV4Active: boolean;
  /** Warm golden portal arrival veil opacity [0..1] during 4-in-5 live 3D Odie return. */
  returnPortalVeilAlpha01?: number;
  /** True while the 4-in-5 live 3D Odie swoop -> vortex -> walk return choreography is active. */
  live3DReturnActive?: boolean;
  /** True while Odysseus is slowly walking down the center aisle post-return until the player takes over. */
  returnAutoWalkActive?: boolean;
  /** Interactive state & proximity of the hinged Great Hall oak entrance doors. */
  entranceDoor?: {
    near: boolean;
    side: 'inside' | 'outside';
    open: boolean;
    open01: number;
    busy: boolean;
  };
  /** Smooth `[0..1]` late-afternoon outdoor atmosphere blend (drives courtyard audio & UI hints). */
  outdoorBlend01?: number;
  /** Distance from Odysseus to the central courtyard stone fountain (meters). */
  distToFountainM?: number;
  /** Nearest courtyard garden bench ID when within 2.8m. */
  nearestBenchId?: string | null;
  /** Non-null when Odysseus is actively seated on a courtyard bench (`SitIdle`). */
  seatedBenchId?: string | null;
  /** True once the lazy-loaded Draco courtyard wildlife GLBs (Peacock, Squirrels, Robins) have finished mounting. */
  wildlifeLoaded?: boolean;
  /** Number of active 3D wildlife actors currently mounted in the courtyard (Peacock + Squirrels + Robins). */
  wildlifeCount?: number;
  /** Minimal transient camera POV inspection state (only shown when focused, panned, or optically zoomed). */
  cameraPovHud?: CameraPovHudSnapshot;
  /** Great Hall Progress Scoreboard reader state computed in-engine with line-of-sight raycast. */
  scoreboard?: {
    canRead: boolean;
    mounted: boolean;
  };
  /** Active one-off South Gate Key presentation choreography state. */
  keyPresentation?: {
    active: boolean;
  };
  /** Interactive proximity & lock state of the split two-leaf South Wrought-Iron Vista Gate. */
  southGate?: {
    near: boolean;
    open: boolean;
    busy: boolean;
    canUnlock: boolean;
    needsKey: boolean;
  };
  /** Phase 2/3 Abbey Valley & Abbeyford Village current scenic sub-region south of the open South Gate. */
  valleyRegion?:
    | 'south-gate-lane'
    | 'cottage-path'
    | 'brook-cottage-yard'
    | 'brook-cottage-interior'
    | 'stone-bridge'
    | 'south-meadow'
    | 'village-lychgate'
    | 'abbeyford-green'
    | 'village-inn-interior'
    | null;
  /** Phase 2/3 Abbey Valley current walkable surface kind (drives muffled wool rug footsteps inside Cottage & Inn). */
  valleySurface?: AbbeyValleySurfaceKind | null;
  /** Shortest Z-distance from Odysseus to the flowing Cotswold meadow brook (meters, drives gentle brook ambience). */
  distToBrookM?: number;
  /** Interactive proximity & swing state of the walkable Brook Cottage front door (when hero cottage GLB loads). */
  cottageDoor?: {
    near: boolean;
    side: 'outside' | 'inside';
    open: boolean;
    open01: number;
  };
  /** Interactive proximity & inward swing state of "The Sun & Owl" Abbeyford Village Inn door. */
  villageInnDoor?: {
    near: boolean;
    side: 'outside' | 'inside';
    open: boolean;
    open01: number;
  };
  /** Present in development builds when the opt-in Great Hall GLB test panel is active. */
  devGlb?: HallGlbRuntimeSnapshot | null;
}

export interface GreatHallMaterialUrls {
  limestoneFlagstones: string;
  gothicAshlarStone: string;
  weatheredOakWood: string;
  farStainedGlassApse: string;
  roseWindowStainedGlass?: string;
  scholarWindowsLeft?: string;
  scholarWindowsRight?: string;
  dracoDecoderPath?: string;
  ktx2TranscoderPath?: string;
  apseStatues?: {
    euclid: string;
    alKhwarizmi: string;
    mendel: string;
  };
  portraitsBasePath?: string;
  wildlifeBasePath?: string;
  treesBasePath?: string;
  courtyardModelsBasePath?: string;
  courtyardTexturesBasePath?: string;
  gothicFiligreeStone?: string;
  gothicFlutedColumnStone?: string;
}

export interface GreatHallWebglStageOptions {
  container: HTMLElement;
  hallTextureUrls: GreatHallMaterialUrls;
  chamberImageUrls: Record<SubjectId, string>;
  chamberMirrorX?: Partial<Record<SubjectId, 1 | -1>>;
  bundledV4ModelUrl?: string;
  returningFromSubjectId?: SubjectId | null;
  initialOdieReturnMode?: OdieGreatHallReturnMode | null;
  onLive3DReturnComplete?: () => void;
  reducedMotion?: boolean;
  initialProgress?: UserProgress;
  onKeyPresentationComplete?: () => boolean;
  onSouthGateOpened?: () => boolean;
  onFrame: (telemetry: GreatHallFrameTelemetry) => void;
  onContextLossChange?: (lost: boolean) => void;
  onDoorSound?: (opening: boolean) => void;
  /** Fires cozy leather cushion settle (`ChairSitDown` frame 57) and first-loop contented sigh (`ChairSitRelaxIdle` frame 46). */
  onChairRelaxSound?: (event: 'cushionSettle' | 'sigh') => void;
  onSouthGateKeyFanfareStart?: () => void;
  onSouthGateKeyFanfareCancel?: () => void;
  onSouthGateAudioEvent?: (
    ev: 'insert' | 'deadbolt' | 'dropBolt' | 'creakLeft' | 'creakRight' | 'cancelCreak'
  ) => void;
}

export type ExplorerCheatWarpTarget =
  | 'scoreboard'
  | 'south-gate'
  | 'valley-fork'
  | 'stone-bridge'
  | 'brook-cottage'
  | 'abbeyford-green'
  | 'village-inn'
  | 'eagle-flight';

export interface GreatHallWebglStageHandle {
  applyScrollThrust: (
    thrustUnits: number,
    options?: {
      sprintHeld?: boolean;
      isContinuousKey?: boolean;
      isTouchWheel?: boolean;
      isDesktopWheel?: boolean;
    }
  ) => void;
  applyStickMove: (
    moveRight: number,
    moveForward: number,
    dtSec: number,
    sprintHeld?: boolean
  ) => void;
  applyLookDelta: (dYawRad: number, dPitchRad: number) => void;
  /** Smoothly adjusts POV zoom (`> 0` zooms in toward Close -> First-Person -> 4x Telephoto, `< 0` zooms out). */
  applyZoomDelta: (zoomDelta: number) => void;
  /** Smoothly pans the camera pivot in normalized screen space (or hands off from Tap-to-Focus to Free Pan). */
  applyPanDelta: (dxNorm: number, dyNorm: number) => void;
  /** Ray/screen-picks wildlife or landmarks at client coordinates to engage Tap-to-Focus (tapping empty space exits focus). */
  tapInspectAtClientPoint: (clientX: number, clientY: number) => boolean;
  /** Smoothly glides camera focus/pan back onto Odysseus (optionally resetting zoom to default). */
  recenterCamera: (options?: {
    resetZoomToDefault?: boolean;
    easeTelephotoToFirstPerson?: boolean;
  }) => void;
  setCursorSteer: (normX: number | null, normY: number | null) => void;
  setParallax: (px: number, py: number) => void;
  enterArchway: (subjectId: SubjectId) => void;
  aimAtArchway: (subjectId: SubjectId) => void;
  resetToIntroFraming: () => void;
  /** Opens or closes the active hinged cathedral oak entrance door (returns new target open state). */
  toggleEntranceDoor: () => boolean;
  /** Explicitly sets the cathedral oak entrance door target open/closed state. */
  setEntranceDoorOpen: (open: boolean) => void;
  /** Opens or closes the walkable Brook Cottage front door when `CotswoldBrookCottage.glb` is mounted. */
  toggleCottageDoor: () => boolean;
  /** Opens or closes the walkable "The Sun & Owl" Abbeyford Village Inn door (`+95°` inward!). */
  toggleVillageInnDoor: () => boolean;
  /** Synchronizes authoritative UserProgress & optional selected Scoreboard Subject into the 3D stage. */
  syncProgressState: (progress: UserProgress, selectedScoreboardSubjectId?: SubjectId | null) => void;
  /** Begins the South Gate Key unlocking & two-leaf opening sequence if the learner owns the key. */
  startSouthGateUnlock: () => boolean;
  /** Cleanly skips/settles any running AcceptKey presentation or South Gate unlock sequence. */
  skipActiveKeyChoreography: () => void;
  /** Instant tester warp to key Great Hall, Courtyard, and Phase 2 Abbey Valley landmarks. */
  warpToLocation: (target: ExplorerCheatWarpTarget) => void;
  /** Starts Odysseus walking slowly and continuously forward down the center aisle until the player takes over. */
  beginReturnMomentumWalk: (distanceM?: number) => void;
  /** Cancels continuous post-return auto-walk immediately so the player takes over control. */
  cancelReturnAutoWalk: () => void;
  /** Runs the fast 4-in-5 real-time 3D Odie swoop -> golden-turquoise vortex -> walking Odysseus return. */
  beginLive3DHallReturn: (onComplete?: () => void) => void;
  getState: () => Readonly<GreatHallNavigationState>;
  requestRender: () => void;
  isV4Active: () => boolean;
  setAvatarBusy: (busy: boolean) => void;
  applyV4Wheel: (signedModelMeters: number, nowSec: number) => void;
  setV4Drive: (
    moveRight: number,
    moveForward: number,
    active: boolean,
    sprintHeld?: boolean
  ) => void;
  resetV4Travel: () => void;
  /** Individually callable stationary Explorer v5 review actions (outside automatic idle schedule). */
  triggerReviewAction: (action: ReviewAction, onComplete?: () => void) => boolean;
  cancelReviewAction: () => void;
  getCharacterSnapshot: () => HallGlbRuntimeSnapshot | null;
  /** Dev-only opt-in Great Hall GLB character swapper hooks (no-ops outside DEV). */
  loadDevHallGlbFile?: (file: File) => Promise<HallGlbRuntimeSnapshot | null>;
  setDevHallGlbEnabled?: (enabled: boolean) => void;
  setDevHallGlbMeasuredPace?: (enabled: boolean) => void;
  setDevHallGlbUniformScale?: (scale: number) => void;
  triggerDevHallGlbGesture?: (gesture: Gesture) => boolean;
  setDevHallGlbBusy?: (busy: boolean) => void;
  restoreDevHallOriginalWizard?: () => void;
  getDevHallGlbSnapshot?: () => HallGlbRuntimeSnapshot | null;
  isDevHallGlbV4Active?: () => boolean;
  dispose: () => void;
}

export interface OdysseyReviewWindowHook {
  stage: 'great-hall' | 'subject-chamber';
  trigger: (action: ReviewAction, onComplete?: () => void) => boolean;
  jumpingJacks: (onComplete?: () => void) => boolean;
  staffMartialArts: (onComplete?: () => void) => boolean;
  cancel: () => void;
  getSnapshot: () => HallGlbRuntimeSnapshot | null;
  getReleaseReport: () => Readonly<BundledOdysseusReleaseReport>;
  openEntranceDoor?: (open?: boolean) => boolean;
  sitOnBench?: (benchId?: string) => boolean;
  setCameraPovZoom?: (zoomLevel: number) => void;
  panCamera?: (dxNorm: number, dyNorm: number) => void;
  focusTargetById?: (targetId: string) => boolean;
  recenterCamera?: (resetZoom?: boolean) => void;
  setCourtyardPose?: (
    x: number,
    z: number,
    gazeYaw?: number,
    gazePitch?: number,
    floorLevel?: GreatHallFloorLevel
  ) => void;
  getCourtyardStatus?: () => {
    doorOpen01: number;
    activeLeaf: EntranceDoorLeafSide;
    doorPhase: string | null;
    benchPhase: string | null;
    seatedBenchId: string | null;
    wildlifeLoaded: boolean;
    floorLevel: GreatHallFloorLevel | undefined;
    wizardX: number;
    wizardZ: number;
  };
}

// Module-scope scratch vectors/objects (zero GC allocations inside render tick)
const _projVec = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

function detectSoftwareWebGl(): boolean {
  if (typeof document === 'undefined') return true;
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

/**
 * Generates warm pale-honey Cotswold limestone fallback albedo + permanent tileable
 * grayscale bump & wet-polished roughness micro-relief maps matching `0:55`.
 */
function createPaleLimestoneMicroMaps(
  maxAnisotropy: number,
  repeatX: number,
  repeatY: number
): {
  fallbackAlbedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  aCtx.fillStyle = '#4A433B';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#444444';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#C4C4C4';
  rCtx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const rows = [0, 42, 88, 128, 174, 216, 256];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r];
    const h = rows[r + 1] - y0;
    let x = -Math.floor(rand() * 28);
    while (x < size) {
      const w = 36 + Math.floor(rand() * 34);
      const tone = rand();
      const baseR = Math.round(134 + tone * 28);
      const baseG = Math.round(125 + tone * 26);
      const baseB = Math.round(112 + tone * 23);

      const drawSlab = (ox: number) => {
        const pad = 1.4;
        const sx = ox + pad;
        const sy = y0 + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        if (sw <= 2 || sh <= 2) return;

        aCtx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
        aCtx.fillRect(sx, sy, sw, sh);

        const bVal = Math.round(166 + tone * 64);
        bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
        bCtx.fillRect(sx, sy, sw, sh);

        // Wet-polished slab centers (`32..86`) contrasted against matte mortar joints (`196`)
        const rVal = Math.round(32 + rand() * 54);
        rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
        rCtx.fillRect(sx, sy, sw, sh);
      };

      drawSlab(x);
      if (x < 0) drawSlab(x + size);
      if (x + w > size) drawSlab(x - size);
      x += w;
    }
  }

  for (let i = 0; i < 720; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const rad = 0.8 + rand() * 1.6;
    const dark = rand() > 0.45;
    bCtx.fillStyle = dark ? 'rgba(95, 95, 95, 0.20)' : 'rgba(245, 245, 245, 0.16)';
    bCtx.fillRect(px, py, rad, rad);
  }

  const fallbackAlbedo = new THREE.CanvasTexture(albedoCanvas);
  fallbackAlbedo.colorSpace = THREE.SRGBColorSpace;
  fallbackAlbedo.wrapS = THREE.RepeatWrapping;
  fallbackAlbedo.wrapT = THREE.RepeatWrapping;
  fallbackAlbedo.repeat.set(repeatX, repeatY);
  fallbackAlbedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeatX, repeatY);
  bump.anisotropy = maxAnisotropy;

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(repeatX, repeatY);
  roughness.anisotropy = maxAnisotropy;

  return { fallbackAlbedo, bump, roughness };
}

function createOakWoodMicroMaps(maxAnisotropy: number): {
  fallbackAlbedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const ac = document.createElement('canvas');
  ac.width = size;
  ac.height = size;
  const aCtx = ac.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = size;
  bc.height = size;
  const bCtx = bc.getContext('2d')!;

  aCtx.fillStyle = '#4A311D';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.22) * 14;
    aCtx.fillStyle = y % 64 === 0 ? '#24160B' : `rgba(${78 + wave}, ${52 + wave * 0.6}, 30, 0.45)`;
    aCtx.fillRect(0, y, size, y % 64 === 0 ? 2 : 1.5);
    const bv = Math.round(135 + wave * 2.2);
    bCtx.fillStyle = y % 64 === 0 ? '#303030' : `rgb(${bv}, ${bv}, ${bv})`;
    bCtx.fillRect(0, y, size, 2);
  }

  const fallbackAlbedo = new THREE.CanvasTexture(ac);
  fallbackAlbedo.colorSpace = THREE.SRGBColorSpace;
  fallbackAlbedo.wrapS = THREE.RepeatWrapping;
  fallbackAlbedo.wrapT = THREE.RepeatWrapping;
  fallbackAlbedo.repeat.set(2, 2);
  fallbackAlbedo.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  bump.anisotropy = maxAnisotropy;

  return { fallbackAlbedo, bump };
}

function createCandleHaloTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 252, 228, 0.96)');
  g.addColorStop(0.22, 'rgba(255, 210, 114, 0.58)');
  g.addColorStop(0.56, 'rgba(245, 156, 52, 0.18)');
  g.addColorStop(1, 'rgba(245, 156, 52, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFeatheredSunbeamTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const vFade = Math.sin(Math.PI * Math.pow(v, 0.72)) * (1 - v * 0.28);
    for (let x = 0; x < w; x++) {
      const u = (x / (w - 1)) * 2 - 1;
      const hFade = Math.pow(Math.max(0, 1 - u * u), 1.85);
      const a = Math.max(0, Math.min(1, vFade * hFade));
      const idx = (y * w + x) * 4;
      data[idx] = 255;
      data[idx + 1] = 224;
      data[idx + 2] = 152;
      data[idx + 3] = Math.round(a * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lightweight warm Gothic cathedral PMREM reflection scene replacing Three.js's
 * sterile white photo-studio `RoomEnvironment` (which cast giant blown-out white softbox glare
 * rectangles onto the limestone floor). Reflections now carry warm amber clerestory sunlight,
 * soft candlelight, and deep cathedral chiaroscuro across flagstones, brass, and Odysseus's gold.
 */
function createCathedralEnvironmentScene(): THREE.Scene {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1f1913);

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(28, 22, 36),
    new THREE.MeshBasicMaterial({ color: 0x261e16, side: THREE.BackSide })
  );
  envScene.add(shell);

  // Soft warm golden clerestory strips along +X (moderate intensity — zero whiteout glare!)
  const warmSunPanelMat = new THREE.MeshBasicMaterial({ color: 0xd4a45e });
  for (const z of [-9, 0, 9]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.2), warmSunPanelMat);
    p.position.set(13.6, 5.2, z);
    p.rotation.y = -Math.PI * 0.5;
    envScene.add(p);
  }

  // Subtle cool-amber cathedral stone bounce along -X
  const coolBounceMat = new THREE.MeshBasicMaterial({ color: 0x5c5852 });
  for (const z of [-8, 8]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 4.0), coolBounceMat);
    p.position.set(-13.6, 4.2, z);
    p.rotation.y = Math.PI * 0.5;
    envScene.add(p);
  }

  // Warm overhead candle-lit vault bounce & jewel-warm apse glow
  const ceilingBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 24),
    new THREE.MeshBasicMaterial({ color: 0x6b5234 })
  );
  ceilingBounce.position.set(0, 10.6, 0);
  ceilingBounce.rotation.x = Math.PI * 0.5;
  envScene.add(ceilingBounce);

  const apseGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 7.5),
    new THREE.MeshBasicMaterial({ color: 0x9c7b52 })
  );
  apseGlow.position.set(0, 3.2, -17.6);
  envScene.add(apseGlow);

  return envScene;
}

function createClerestoryLancetTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 384;
  const h = 768;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Deep jewel-toned cathedral stained-glass base (rich sapphire-cobalt lower field warming to golden amber crown)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, '#1B3A7A');
  bg.addColorStop(0.22, '#2B4E8E');
  bg.addColorStop(0.50, '#26447D');
  bg.addColorStop(0.78, '#1E396E');
  bg.addColorStop(1.0, '#152A54');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Rich Gothic diamond-quarry stained-glass mosaic inside the central field (warm amber, sapphire, emerald, ruby accents)
  const fieldPalette = [
    '#D9A954',
    '#E7C272',
    '#2E5FA8',
    '#224A8C',
    '#C48E44',
    '#3B73B8',
    '#A83A32',
    '#2C6E58',
    '#DFB868',
  ];
  let s = 9001;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const step = 28;
  for (let y = 0; y < h + step; y += step) {
    for (let x = 0; x < w + step; x += step) {
      // Favor luminous warm golden-amber quarries down the central spine & deep cobalt-sapphire along borders
      const edgeDist01 = Math.min(x / (w * 0.5), (w - x) / (w * 0.5));
      let fillCol: string;
      if (edgeDist01 < 0.24) {
        fillCol = rand() > 0.35 ? '#1D3E7E' : '#9B2624';
      } else if (edgeDist01 < 0.38) {
        fillCol = rand() > 0.42 ? '#D9A448' : '#2A6352';
      } else {
        fillCol = fieldPalette[Math.floor(rand() * fieldPalette.length)];
      }
      ctx.fillStyle = fillCol;
      ctx.beginPath();
      ctx.moveTo(x, y - step * 0.5);
      ctx.lineTo(x + step * 0.5, y);
      ctx.lineTo(x, y + step * 0.5);
      ctx.lineTo(x - step * 0.5, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(18, 14, 12, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }

  // Ornate twin vertical ruby-and-gold abbey border fillets framing the lancet
  for (const bx of [22, w - 22]) {
    ctx.strokeStyle = '#9E2424';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx, h);
    ctx.stroke();
    ctx.strokeStyle = '#E2B454';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(bx + (bx < w * 0.5 ? 13 : -13), 0);
    ctx.lineTo(bx + (bx < w * 0.5 ? 13 : -13), h);
    ctx.stroke();
  }

  // Three stacked luminous Gothic stained-glass quatrefoil medallions down the center axis (matching Chartres/Abbey lancets!)
  const drawJewelMedallion = (cx: number, cy: number, r: number, primary: string, core: string) => {
    // Outer ruby/gold beaded halo
    ctx.save();
    ctx.fillStyle = '#E8BE63';
    ctx.strokeStyle = '#171310';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Four overlapping Gothic quatrefoil lobes
    ctx.fillStyle = primary;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Glowing inner sunburst rosette
    const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 0.52);
    rg.addColorStop(0, '#FFF1BA');
    rg.addColorStop(0.55, core);
    rg.addColorStop(1, primary);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.50, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Radial lead cames inside medallion
    ctx.lineWidth = 3;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawJewelMedallion(w * 0.5, h * 0.24, 62, '#A92826', '#F2BE5A');
  drawJewelMedallion(w * 0.5, h * 0.52, 74, '#1F4B99', '#3FA682');
  drawJewelMedallion(w * 0.5, h * 0.78, 66, '#8F2430', '#E8B654');

  // Heavy forged-iron Gothic saddle-bars & central leaded transom frame
  ctx.strokeStyle = '#181410';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 0);
  ctx.lineTo(w * 0.5, h);
  for (const ry of [0.16, 0.36, 0.52, 0.68, 0.86]) {
    ctx.moveTo(0, h * ry);
    ctx.lineTo(w, h * ry);
  }
  ctx.stroke();
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates radial jewel-toned stained-glass artwork for the entrance-wall Gothic Rose Window.
 */
function createRoseWindowStainedGlassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const rMax = size * 0.48;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#1D1814';
  ctx.fillRect(0, 0, size, size);

  const petals = 12;
  const jewelRing = ['#2C5AA0', '#B84A39', '#D69A3C', '#2E7D6B'];
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2;
    const a1 = ((i + 1) / petals) * Math.PI * 2;
    const g = ctx.createRadialGradient(cx, cy, rMax * 0.14, cx, cy, rMax);
    g.addColorStop(0, '#F5D68E');
    g.addColorStop(0.42, jewelRing[i % jewelRing.length]);
    g.addColorStop(0.78, jewelRing[(i + 2) % jewelRing.length]);
    g.addColorStop(1, '#1E2D52');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rMax, a0, a1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#1C1713';
    ctx.lineWidth = 7;
    ctx.stroke();
  }

  // Concentric Gothic tracery rings & sunlit golden center medallion
  for (const frac of [0.22, 0.56, 0.84, 0.98]) {
    ctx.strokeStyle = '#1C1713';
    ctx.lineWidth = frac === 0.98 ? 14 : 8;
    ctx.beginPath();
    ctx.arc(cx, cy, rMax * frac, 0, Math.PI * 2);
    ctx.stroke();
  }

  const centerGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rMax * 0.21);
  centerGrad.addColorStop(0, '#FFF6D6');
  centerGrad.addColorStop(0.65, '#E4A847');
  centerGrad.addColorStop(1, '#8A4824');
  ctx.fillStyle = centerGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, rMax * 0.20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1C1713';
  ctx.lineWidth = 6;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates museum-grade, film-matched High-Gothic stained-glass lancet artwork for the three
 * elevated far-apse windows. When the bespoke high-res `hall_apse_stained_glass.jpg` triptych
 * loads, each lancet crops its exact glass & rose-tracery window 1-to-1 with ZERO muddying overlay!
 */
function createApseTripletStainedGlassTexture(
  lancetIndex: -1 | 0 | 1,
  maxAnisotropy: number,
  sourceImg?: HTMLImageElement,
  lowRes = false
): THREE.CanvasTexture {
  const w = lowRes ? 256 : 512;
  const h = lowRes ? 512 : 1024;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  if (sourceImg && sourceImg.naturalWidth > 256 && sourceImg.naturalHeight > 256) {
    const sw = sourceImg.naturalWidth;
    const sh = sourceImg.naturalHeight;
    // Exact pixel-measured symmetrical orthographic bounds of each lancet in `hall_apse_stained_glass.jpg`
    // (centers each quatrefoil rose & central stone mullion dead-center at `u = 0.500` inside every pointed lancet!)
    const crop =
      lancetIndex === -1
        ? { u0: 0.0703, u1: 0.2699, v0: 0.193, v1: 0.942 }
        : lancetIndex === 0
          ? { u0: 0.3875, u1: 0.6103, v0: 0.087, v1: 0.943 }
          : { u0: 0.7283, u1: 0.9279, v0: 0.193, v1: 0.942 };

    const sx = crop.u0 * sw;
    const sy = crop.v0 * sh;
    const cropW = (crop.u1 - crop.u0) * sw;
    const cropH = (crop.v1 - crop.v0) * sh;

    ctx.fillStyle = '#171310';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceImg, sx, sy, cropW, cropH, 0, 0, w, h);

    // Subtle crisp dark leaded inner perimeter edge so the glass seats cleanly into the stone jambs
    ctx.strokeStyle = 'rgba(20, 16, 13, 0.85)';
    ctx.lineWidth = Math.max(4, Math.round(w * 0.014));
    ctx.strokeRect(2, 2, w - 4, h - 4);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  }

  // Synchronous jewel-toned Gothic stained-glass fallback before the high-res triptych finishes decoding
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#365A98');
  bg.addColorStop(0.28, '#5E8EC8');
  bg.addColorStop(0.56, '#C88948');
  bg.addColorStop(0.82, '#9A4834');
  bg.addColorStop(1, '#2D4472');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Twin vertical leaded panels + Gothic iron saddle-bars
  ctx.strokeStyle = '#1B1612';
  ctx.lineWidth = Math.max(4, Math.round(w * 0.022));
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.22);
  ctx.lineTo(w * 0.5, h);
  for (let i = 1; i <= 8; i++) {
    const ry = h * (0.22 + (i / 9) * 0.76);
    ctx.moveTo(0, ry);
    ctx.lineTo(w, ry);
  }
  ctx.stroke();

  // Glowing quatrefoil apex tracery silhouette
  ctx.fillStyle = '#EED49B';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.13, w * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1B1612';
  ctx.lineWidth = Math.max(4, Math.round(w * 0.02));
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Anisotropic wet-flagstone reflection streak texture replacing flat circular pastel floor discs.
 * Produces shimmering specular bands broken by flagstone joints like the wet cathedral floor at `0:55`.
 */
function createWetStonePortalStreakTexture(glowHex: string): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const base = new THREE.Color(glowHex);
  const r = Math.round(base.r * 255);
  const g = Math.round(base.g * 255);
  const b = Math.round(base.b * 255);

  // Soft lateral spill fading inward from the portal sill across wet stone
  const rad = ctx.createRadialGradient(w * 0.36, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.52);
  rad.addColorStop(0, `rgba(${Math.min(255, r + 45)}, ${Math.min(255, g + 38)}, ${Math.min(255, b + 28)}, 0.72)`);
  rad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.34)`);
  rad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  // Horizontal wet-flagstone course shimmer streaks (anisotropic grazing reflection breakup)
  let s = 3011 + r * 7 + g * 13;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let y = 8; y < h - 8; y += 5) {
    const normY = (y - h * 0.5) / (h * 0.5);
    const env = Math.max(0, 1 - normY * normY);
    if (rand() < 0.32) {
      // Dark mortar break
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(0, y, w, 1.5);
    } else {
      const alpha = (0.12 + rand() * 0.24) * env;
      const spanW = w * (0.35 + rand() * 0.55);
      const x0 = w * 0.08 + rand() * (w * 0.28);
      const lg = ctx.createLinearGradient(x0, y, x0 + spanW, y);
      lg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
      lg.addColorStop(0.4, `rgba(${Math.min(255, r + 60)}, ${Math.min(255, g + 55)}, ${Math.min(255, b + 45)}, ${alpha.toFixed(3)})`);
      lg.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = lg;
      ctx.fillRect(x0, y, spanW, 2.4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Subtle symmetric radial boot-contact ambient occlusion grounding disc directly under Odysseus's feet.
 * Contains zero pre-drawn cloak, hat, or staff silhouette — Odysseus's actual animated GLB meshes cast his real 3D shadow.
 */
function createOdysseusContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const half = size * 0.5;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const ao = ctx.createRadialGradient(half, half, 4, half, half, half * 0.94);
  ao.addColorStop(0, 'rgba(6, 5, 4, 0.78)');
  ao.addColorStop(0.45, 'rgba(7, 6, 4, 0.42)');
  ao.addColorStop(0.78, 'rgba(8, 7, 5, 0.12)');
  ao.addColorStop(1, 'rgba(8, 7, 5, 0)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Warm golden wet-flagstone specular reflection column directly beneath Odysseus's glowing sun-staff (`0:55`).
 */
function createStaffWetFloorGlintTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 56);
  g.addColorStop(0, 'rgba(255, 224, 146, 0.52)');
  g.addColorStop(0.42, 'rgba(245, 174, 72, 0.22)');
  g.addColorStop(1, 'rgba(245, 174, 72, 0)');
  ctx.save();
  ctx.translate(64, 128);
  ctx.scale(0.68, 1.55);
  ctx.fillStyle = g;
  ctx.fillRect(-100, -100, 200, 200);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Draws the pure glowing cyan neon holographic portal icon matching `0:55` (`f_54_8.jpg`) 1-to-1:
 *   • `hourglass` (Big History)
 *   • `dna` (Biology)
 *   • `flask` (Chemistry)
 *   • `atom` (Physics)
 *   • `lightning` (Electrical Engineering)
 *   • `chip` (Computer Engineering)
 *   • `network` (Computer Science)
 *   • `pi` (Mathematics)
 */
export function createPortalNeonIconTexture(
  iconId: PortalNeonIconId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Soft ambient cyan holographic corona
  const halo = ctx.createRadialGradient(128, 128, 8, 128, 128, 118);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  halo.addColorStop(0.52, 'rgba(34, 211, 238, 0.14)');
  halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  const traceIconPath = () => {
    ctx.beginPath();
    switch (iconId) {
      case 'hourglass': {
        // Top & bottom caps
        ctx.moveTo(78, 54);
        ctx.lineTo(178, 54);
        ctx.moveTo(78, 202);
        ctx.lineTo(178, 202);
        // Upper & lower glass bulbs meeting at waist (128, 128)
        ctx.moveTo(86, 54);
        ctx.bezierCurveTo(86, 98, 122, 114, 128, 128);
        ctx.bezierCurveTo(134, 114, 170, 98, 170, 54);
        ctx.moveTo(86, 202);
        ctx.bezierCurveTo(86, 158, 122, 142, 128, 128);
        ctx.bezierCurveTo(134, 142, 170, 158, 170, 202);
        // Trickling sand grain stream
        ctx.moveTo(128, 132);
        ctx.lineTo(128, 174);
        ctx.moveTo(106, 188);
        ctx.quadraticCurveTo(128, 172, 150, 188);
        break;
      }
      case 'dna': {
        // Twin intertwined double-helix strands + base-pair rungs
        for (let s = -1; s <= 1; s += 2) {
          for (let i = 0; i <= 32; i++) {
            const t = i / 32;
            const y = 46 + t * 164;
            const x = 128 + Math.sin(t * Math.PI * 2.2) * 38 * s;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
        for (let r = 1; r <= 7; r++) {
          const t = r / 8;
          const y = 46 + t * 164;
          const dx = Math.sin(t * Math.PI * 2.2) * 34;
          if (Math.abs(dx) > 8) {
            ctx.moveTo(128 - dx, y);
            ctx.lineTo(128 + dx, y);
          }
        }
        break;
      }
      case 'flask': {
        // Classic Erlenmeyer laboratory flask + liquid meniscus + bubbles
        ctx.moveTo(104, 54);
        ctx.lineTo(152, 54);
        ctx.moveTo(112, 54);
        ctx.lineTo(112, 98);
        ctx.lineTo(68, 188);
        ctx.quadraticCurveTo(64, 202, 80, 202);
        ctx.lineTo(176, 202);
        ctx.quadraticCurveTo(192, 202, 188, 188);
        ctx.lineTo(144, 98);
        ctx.lineTo(144, 54);
        ctx.moveTo(86, 156);
        ctx.quadraticCurveTo(110, 148, 128, 156);
        ctx.quadraticCurveTo(146, 164, 170, 156);
        break;
      }
      case 'atom': {
        // Three intersecting 60° Rutherford-Bohr orbital ellipses + central nucleus
        for (const deg of [0, 60, -60]) {
          const rad = (deg * Math.PI) / 180;
          ctx.ellipse(128, 128, 72, 27, rad, 0, Math.PI * 2);
          ctx.moveTo(128 + Math.cos(rad) * 72, 128 + Math.sin(rad) * 72);
        }
        ctx.moveTo(136, 128);
        ctx.arc(128, 128, 8, 0, Math.PI * 2);
        break;
      }
      case 'lightning': {
        // Sharp high-voltage lightning bolt
        ctx.moveTo(144, 44);
        ctx.lineTo(86, 134);
        ctx.lineTo(128, 134);
        ctx.lineTo(110, 212);
        ctx.lineTo(172, 118);
        ctx.lineTo(130, 118);
        ctx.closePath();
        break;
      }
      case 'chip': {
        // Square microprocessor package + inner silicon die + 12 bus pins
        ctx.rect(82, 82, 92, 92);
        ctx.rect(102, 102, 52, 52);
        for (const p of [98, 128, 158]) {
          ctx.moveTo(p, 56);
          ctx.lineTo(p, 82);
          ctx.moveTo(p, 174);
          ctx.lineTo(p, 200);
          ctx.moveTo(56, p);
          ctx.lineTo(82, p);
          ctx.moveTo(174, p);
          ctx.lineTo(200, p);
        }
        break;
      }
      case 'network': {
        // Pentagon distributed graph nodes + interior mesh edges
        const nodes: Array<[number, number]> = [];
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI * 0.5 + (i / 5) * Math.PI * 2;
          nodes.push([128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62]);
        }
        nodes.push([128, 128]);
        for (let i = 0; i < 5; i++) {
          const [x0, y0] = nodes[i];
          const [x1, y1] = nodes[(i + 1) % 5];
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.moveTo(x0, y0);
          ctx.lineTo(128, 128);
        }
        for (const [nx, ny] of nodes) {
          ctx.moveTo(nx + 9, ny);
          ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        }
        break;
      }
      case 'pi': {
        // Sculpted mathematical Pi symbol (`π`)
        ctx.moveTo(74, 86);
        ctx.quadraticCurveTo(86, 74, 104, 74);
        ctx.lineTo(184, 74);
        ctx.moveTo(106, 74);
        ctx.lineTo(94, 192);
        ctx.moveTo(154, 74);
        ctx.lineTo(150, 176);
        ctx.quadraticCurveTo(150, 196, 172, 190);
        break;
      }
    }
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft deep-teal atmospheric contrast halo so cyan neon blazes over both dark cosmos AND sunlit vistas!
  const contrastAura = ctx.createRadialGradient(128, 128, 14, 128, 128, 118);
  contrastAura.addColorStop(0, 'rgba(4, 24, 36, 0.56)');
  contrastAura.addColorStop(0.58, 'rgba(4, 24, 36, 0.34)');
  contrastAura.addColorStop(1, 'rgba(4, 24, 36, 0)');
  ctx.fillStyle = contrastAura;
  ctx.fillRect(0, 0, 256, 256);

  // Pass 1: Wide electric-cyan neon bloom
  ctx.save();
  ctx.shadowColor = '#06B6D4';
  ctx.shadowBlur = 28;
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.92)';
  ctx.lineWidth = 15;
  traceIconPath();
  ctx.stroke();
  ctx.restore();

  // Pass 2: Medium cyan holographic body
  ctx.save();
  ctx.shadowColor = '#67E8F9';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#67E8F9';
  ctx.lineWidth = 7.5;
  traceIconPath();
  ctx.stroke();
  ctx.restore();

  // Pass 3: Razor-crisp white-cyan neon filament core
  ctx.strokeStyle = '#F0FDFF';
  ctx.lineWidth = 3.4;
  traceIconPath();
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Paints rich domain portal artwork onto the Computer Science (`cs` — luminous 3D-shaded Quantum
 * Data Citadel & celestial constellation canyon) and Mathematics (`math` — harmonic aurora &
 * golden-ratio astrolabe fjord) portal vista canvases.
 */
export function paintSubjectVistaOverlay(
  ctx: CanvasRenderingContext2D,
  subjectId: SubjectId,
  w: number,
  h: number
): void {
  paintHighCraftPortalVistaOverlay(ctx, subjectId, w, h);
}

/**
 * Mounts and drives the interactive Three.js Great Hall stage matched to `0:55`.
 */
export function mountGreatHallWebglStage(
  options: GreatHallWebglStageOptions
): GreatHallWebglStageHandle {
  const { container, hallTextureUrls, chamberImageUrls, chamberMirrorX, onFrame } = options;
  const isSoftwareGl = detectSoftwareWebGl();
  const forceDesktopHqVisuals =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search || '').get('hq') === '1';
  const isSoftwareVisuals = isSoftwareGl && !forceDesktopHqVisuals;
  const fireTv = getFireTvProfile();
  const mobileGpu = getMobileGpuBudget();
  const quality = getGraphicsQualityProfile();
  const useLiteMode = fireTv.isFireTv || quality.tier === 'lite';
  const useRealtimeShadows = !isSoftwareVisuals && !fireTv.isFireTv && quality.enableRealtimeShadows;
  const useAntialias = !isSoftwareVisuals && !fireTv.isFireTv && quality.enableAntialias;

  let disposed = false;
  let stageLoopReady = false;

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };
  const disposeTextureFully = (tex: THREE.Texture | null | undefined): void => {
    if (!tex) return;
    const img = tex.image as
      | (HTMLCanvasElement & { width: number; height: number })
      | (ImageBitmap & { close?: () => void })
      | HTMLImageElement
      | null
      | undefined;
    try {
      tex.dispose();
    } catch {
      // Ignore
    }
    if (img) {
      if (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
        img.width = 0;
        img.height = 0;
      } else if (typeof (img as ImageBitmap).close === 'function') {
        try {
          (img as ImageBitmap).close();
        } catch {
          // Ignore
        }
      }
    }
  };
  const computeBaseStagePixelRatio = (w: number, h: number): number => {
    if (isSoftwareGl) return 1;
    const raw = computeFireTvRendererPixelRatio(w, h, window.devicePixelRatio || 1, fireTv);
    return fireTv.isFireTv ? raw : Math.min(raw, quality.maxPixelRatio);
  };

  const initW = Math.max(320, container.clientWidth || window.innerWidth);
  const initH = Math.max(320, container.clientHeight || window.innerHeight);
  const dprGovernor = createDynamicDprGovernorState(
    computeBaseStagePixelRatio(initW, initH),
    quality.dynamicDprFloor
  );
  const computeStagePixelRatio = (w: number, h: number): number => {
    const base = computeBaseStagePixelRatio(w, h);
    dprGovernor.baseDpr = base;
    dprGovernor.minDpr = Math.min(base, quality.dynamicDprFloor);
    dprGovernor.currentDpr = Math.min(base, Math.max(dprGovernor.minDpr, dprGovernor.currentDpr));
    return dprGovernor.currentDpr;
  };

  const renderer = new THREE.WebGLRenderer({
    antialias: useAntialias,
    powerPreference: isSoftwareGl ? 'low-power' : 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(computeStagePixelRatio(initW, initH));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = useLiteMode ? 1.12 : 1.06;
  renderer.shadowMap.enabled = useRealtimeShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Throttle shadow-map redraws on mobile tiers (`shadowUpdateStride > 1`) for 50–67% faster outdoor GPU frames!
  renderer.shadowMap.autoUpdate = !useRealtimeShadows || quality.shadowUpdateStride <= 1;
  renderer.shadowMap.needsUpdate = useRealtimeShadows;
  let shadowFrameCounter = 0;
  renderer.setSize(initW, initH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.setAttribute('data-testid', 'great-hall-webgl-canvas');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color(0x33312e);
  scene.background = fogColor;
  // Soft atmospheric cathedral mist down the 52m nave (cross-fades smoothly to sunlit late-afternoon haze outdoors!)
  const hallFog = new THREE.FogExp2(0x33312e, 0.0084);
  scene.fog = hallFog;

  // Bespoke warm Gothic Cathedral PMREM IBL (replaces sterile white photo-studio RoomEnvironment
  // so flagstones, brass, wrought iron, and Odysseus's gold reflect warm cathedral light with ZERO whiteout glare).
  let envRT: THREE.WebGLRenderTarget | null = null;
  const rebuildEnvironment = () => {
    if (envRT) {
      envRT.dispose();
      envRT = null;
    }
    if (!isSoftwareVisuals && !useLiteMode && quality.useIblEnvironment) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const cathedralEnv = createCathedralEnvironmentScene();
      envRT = pmrem.fromScene(cathedralEnv, 0.06);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.54;
      cathedralEnv.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      pmrem.dispose();
    } else {
      scene.environment = null;
      scene.environmentIntensity = 0;
    }
  };
  rebuildEnvironment();

  const camera = new THREE.PerspectiveCamera(46, initW / initH, 0.18, 540);
  const maxAniso = isSoftwareVisuals
    ? 1
    : Math.min(
        renderer.capabilities.getMaxAnisotropy(),
        fireTv.isFireTv ? fireTv.maxAnisotropy : quality.maxAnisotropy
      );
  const texLoader = new THREE.TextureLoader();

  // ── 1. Weathered Pale Grey-Buff Cathedral Limestone Flagstones & High-Gothic Ashlar PBR Materials (`0:55`) ─
  const floorMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 21);
  track(floorMicro.fallbackAlbedo);
  disposeTextureFully(floorMicro.bump);
  disposeTextureFully(floorMicro.roughness);

  const useMicroDetailMaps = !isSoftwareVisuals && !fireTv.isFireTv;

  const makeHallSurfaceMat = (
    params: THREE.MeshStandardMaterialParameters & { fireTvColor?: THREE.ColorRepresentation }
  ): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial => {
    if (fireTv.isFireTv) {
      const { fireTvColor, color, map, emissive, emissiveMap, emissiveIntensity, side } = params;
      return new THREE.MeshLambertMaterial({
        color: fireTvColor ?? color ?? 0xffffff,
        map: map ?? null,
        emissive: emissive ?? 0x000000,
        emissiveMap: emissiveMap ?? null,
        emissiveIntensity: emissiveIntensity ?? 1,
        side: side ?? THREE.FrontSide,
      });
    }
    const { fireTvColor: _unused, ...stdParams } = params;
    return new THREE.MeshStandardMaterial(stdParams);
  };

  // Floor starts with fallback albedo and upgrades 1-to-1 to photo-derived bump & roughness maps
  // once `limestoneFlagstones` decodes (eliminating the mismatched procedural brick reflection grid!).
  const floorMat = track(
    makeHallSurfaceMat({
      color: 0xb5b1a8,
      fireTvColor: 0xc2beb5,
      map: floorMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.036,
      roughnessMap: null,
      roughness: 0.70,
      metalness: 0.04,
      envMapIntensity: 0.56,
    })
  );

  // Dedicated 1:1 world-scaled limestone flagstone material for the Twin Stair treads, landings,
  // 2nd-level side galleries, and Grand Rear Mezzanine Balcony (matches main floor slab scale!)
  const upperFlagstoneMat = track(
    makeHallSurfaceMat({
      color: 0xc2bdb3,
      fireTvColor: 0xcfcac0,
      map: floorMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.034,
      roughnessMap: null,
      roughness: 0.72,
      metalness: 0.03,
      envMapIntensity: 0.48,
    })
  );

  const stoneMicro = createPaleLimestoneMicroMaps(maxAniso, 1, 1);
  track(stoneMicro.fallbackAlbedo);
  disposeTextureFully(stoneMicro.bump);
  disposeTextureFully(stoneMicro.roughness);

  const pierStoneMat = track(
    makeHallSurfaceMat({
      color: 0xbab6ae,
      fireTvColor: 0xc6c2ba,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.040,
      roughness: 0.78,
      metalness: 0.03,
      envMapIntensity: 0.34,
    })
  );

  const vaultMicro = createPaleLimestoneMicroMaps(maxAniso, 5, 14);
  track(vaultMicro.fallbackAlbedo);
  disposeTextureFully(vaultMicro.bump);
  disposeTextureFully(vaultMicro.roughness);

  const vaultStoneMat = track(
    makeHallSurfaceMat({
      color: 0xa7a39b,
      fireTvColor: 0xb5b1a9,
      map: vaultMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.036,
      emissive: 0x12110f,
      emissiveIntensity: 0.08,
      roughness: 0.82,
      metalness: 0.03,
      envMapIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );

  const trimStoneMat = track(
    makeHallSurfaceMat({
      color: 0xd6d1c7,
      fireTvColor: 0xdfdbd1,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.034,
      emissive: 0x151310,
      emissiveIntensity: 0.06,
      roughness: 0.65,
      metalness: 0.04,
      envMapIntensity: 0.38,
    })
  );

  // Dedicated mortar-free fine-grained warm carved Cotswold limestone material for sculpted Gothic fleuron finials
  // (zero wall-brick mortar seams, delicate sandy oolitic grain + subtle micro-chisel bump + baked vertex crevice AO!)
  const createCarvedLimestoneTextures = (): { albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture } => {
    const size = 256;
    const colCanvas = document.createElement('canvas');
    colCanvas.width = size;
    colCanvas.height = size;
    const cCtx = colCanvas.getContext('2d');
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');

    if (cCtx && bCtx) {
      const colImg = cCtx.createImageData(size, size);
      const bumpImg = bCtx.createImageData(size, size);
      const cData = colImg.data;
      const bData = bumpImg.data;
      const hash2 = (x: number, y: number, seed: number): number => {
        const h = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
        return h - Math.floor(h);
      };
      const tileNoise = (u: number, v: number, freq: number, seed: number): number => {
        const fx = u * freq;
        const fy = v * freq;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = fx - ix;
        const ty = fy - iy;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const x0 = ((ix % freq) + freq) % freq;
        const x1 = (x0 + 1) % freq;
        const y0 = ((iy % freq) + freq) % freq;
        const y1 = (y0 + 1) % freq;
        const n00 = hash2(x0, y0, seed);
        const n10 = hash2(x1, y0, seed);
        const n01 = hash2(x0, y1, seed);
        const n11 = hash2(x1, y1, seed);
        return (n00 + (n10 - n00) * sx) + ((n01 + (n11 - n01) * sx) - (n00 + (n10 - n00) * sx)) * sy;
      };

      for (let py = 0; py < size; py++) {
        const v = py / size;
        for (let px = 0; px < size; px++) {
          const u = px / size;
          const nLow = tileNoise(u, v, 8, 1);
          const nMid = tileNoise(u, v, 24, 2);
          const nHigh = tileNoise(u, v, 64, 3);
          const grain = hash2(px, py, 7);
          const fleck = grain > 0.965 ? -0.10 : grain < 0.03 ? 0.05 : 0;
          const shade = 1.0 + (nLow - 0.5) * 0.08 + (nMid - 0.5) * 0.07 + (nHigh - 0.5) * 0.06 + (grain - 0.5) * 0.045 + fleck;
          const idx = (py * size + px) * 4;
          // Exact stone-only sRGB mean of `hall_gothic_ashlar_stone` (`184, 163, 134`) with mortar seams removed
          cData[idx] = Math.min(255, Math.max(0, Math.round(184 * shade)));
          cData[idx + 1] = Math.min(255, Math.max(0, Math.round(163 * shade)));
          cData[idx + 2] = Math.min(255, Math.max(0, Math.round(134 * shade)));
          cData[idx + 3] = 255;

          const bVal = Math.min(
            255,
            Math.max(0, Math.round(128 + (nMid - 0.5) * 58 + (nHigh - 0.5) * 62 + (grain - 0.5) * 44))
          );
          bData[idx] = bVal;
          bData[idx + 1] = bVal;
          bData[idx + 2] = bVal;
          bData[idx + 3] = 255;
        }
      }
      cCtx.putImageData(colImg, 0, 0);
      bCtx.putImageData(bumpImg, 0, 0);
    }

    const albedo = new THREE.CanvasTexture(colCanvas);
    albedo.wrapS = THREE.RepeatWrapping;
    albedo.wrapT = THREE.RepeatWrapping;
    albedo.colorSpace = THREE.SRGBColorSpace;
    albedo.anisotropy = Math.min(maxAniso, 4);
    albedo.needsUpdate = true;

    const bump = new THREE.CanvasTexture(bumpCanvas);
    bump.wrapS = THREE.RepeatWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    bump.anisotropy = Math.min(maxAniso, 4);
    bump.needsUpdate = true;
    return { albedo, bump };
  };
  const carvedLimestoneTex = createCarvedLimestoneTextures();
  track(carvedLimestoneTex.albedo);
  track(carvedLimestoneTex.bump);
  const carvedFinialLimestoneMat = track(
    makeHallSurfaceMat({
      color: 0xd6d1c7,
      fireTvColor: 0xdfdbd1,
      map: carvedLimestoneTex.albedo,
      bumpMap: fireTv.isFireTv ? null : carvedLimestoneTex.bump,
      bumpScale: 0.016,
      emissive: 0x151310,
      emissiveIntensity: 0.06,
      roughness: 0.68,
      metalness: 0.04,
      envMapIntensity: 0.36,
    })
  );
  carvedFinialLimestoneMat.vertexColors = true;

  // Authentic shadowed weathered cathedral limestone ashlar backing for gable/spandrel/blind-arch pockets
  // (replaces procedural Canvas2D squiggles with real cathedral limestone masonry + bump micro-relief!)
  const warmTraceryRecessMat = track(
    makeHallSurfaceMat({
      color: 0x7a756c,
      fireTvColor: 0x878279,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.044,
      emissive: 0x13110e,
      emissiveIntensity: 0.06,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.22,
      side: THREE.DoubleSide,
    })
  );

  // Sun-warmed vaulted 3D limestone interior inside the walkable upper side-aisle corridor (`DoubleSide` so all vault planes read cleanly)
  const darkGalleryRecessMat = track(
    makeHallSurfaceMat({
      color: 0x868178,
      fireTvColor: 0x938e84,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.038,
      emissive: 0x2c251c,
      emissiveIntensity: 0.34,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.25,
      side: THREE.DoubleSide,
    })
  );

  // Weathered pale grey-buff bundled High-Gothic clustered column shafts catching warm sunbeams & candle pools
  const flutedPierMat = track(
    makeHallSurfaceMat({
      color: 0xc5c0b7,
      fireTvColor: 0xd0ccc3,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.050,
      emissive: 0x11100d,
      emissiveIntensity: 0.04,
      roughness: 0.72,
      metalness: 0.04,
      envMapIntensity: 0.34,
    })
  );

  // High-relief carved Gothic Acanthus Foliate Capital limestone material (`gothic_fluted_capital_stone` foliage band + bump relief)
  const foliateCapitalMat = track(
    makeHallSurfaceMat({
      color: 0xd2cdc3,
      fireTvColor: 0xded9cf,
      map: stoneMicro.fallbackAlbedo,
      bumpMap: null,
      bumpScale: 0.068,
      emissive: 0x151310,
      emissiveIntensity: 0.06,
      roughness: 0.68,
      metalness: 0.04,
      envMapIntensity: 0.36,
    })
  );

  const oakMicro = createOakWoodMicroMaps(maxAniso);
  track(oakMicro.fallbackAlbedo);
  track(oakMicro.bump);

  const englishOakMat = track(
    makeHallSurfaceMat({
      color: 0xc8af94,
      fireTvColor: 0xd4bc9f,
      map: oakMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? oakMicro.bump : null,
      bumpScale: 0.042,
      roughness: 0.62,
      metalness: 0.04,
      envMapIntensity: 0.36,
    })
  );

  // Rich slightly-deeper carved aged-oak trim material so recessed Gothic trefoil panels, kick plinths, and center oak astragal pop with authentic carpentry depth
  const englishOakTrimMat = track(
    makeHallSurfaceMat({
      color: 0x94795d,
      fireTvColor: 0xa6896b,
      map: oakMicro.fallbackAlbedo,
      bumpMap: useMicroDetailMaps ? oakMicro.bump : null,
      bumpScale: 0.048,
      roughness: 0.56,
      metalness: 0.05,
      envMapIntensity: 0.42,
    })
  );

  // Hand-forged burnished charcoal-pewter cathedral ironwork so ornate hinge barrels, bevelled C-scrolls, fleur-de-lis finials, & rivets gleam softly in candlelight instead of reading as flat black bars!
  const doorForgedIronMat = track(
    makeHallSurfaceMat({
      color: 0x564d44,
      fireTvColor: 0x645b51,
      emissive: 0x181410,
      emissiveIntensity: 0.09,
      roughness: 0.33,
      metalness: 0.80,
      envMapIntensity: 1.42,
    })
  );

  const loadHallTexture = (
    url: string,
    wrapMode: THREE.Wrapping,
    onLoaded: (tex: THREE.Texture, sourceImg?: HTMLImageElement) => void
  ): void => {
    if (!fireTv.isFireTv) {
      texLoader.load(url, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = wrapMode;
        tex.wrapT = wrapMode;
        tex.anisotropy = maxAniso;
        onLoaded(tex, tex.image as HTMLImageElement | undefined);
      });
      return;
    }

    // Fire TV VRAM diet: downscale 1024-1376px stone/wood photographs onto a 512x512 POT canvas
    // without mipmaps and release the full-res HTMLImageElement immediately.
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) {
        img.src = '';
        return;
      }
      const cap = fireTv.maxHallTexSize;
      const c = document.createElement('canvas');
      c.width = cap;
      c.height = cap;
      const cx = c.getContext('2d');
      if (cx) {
        cx.drawImage(img, 0, 0, cap, cap);
      }
      img.src = '';
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = wrapMode;
      tex.wrapT = wrapMode;
      const useMips = wrapMode === THREE.RepeatWrapping;
      tex.generateMipmaps = useMips;
      tex.minFilter = useMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      onLoaded(tex);
    };
    img.src = url;
  };

  // Helper: build a crisp luminance bump map from a loaded stone/wood photograph for 1-to-1 GPU micro-relief
  const buildLuminanceBumpTexture = (
    img: HTMLImageElement | HTMLCanvasElement,
    repeatX: number,
    repeatY: number,
    wrapMode: THREE.Wrapping,
    rotation = 0
  ): THREE.CanvasTexture | null => {
    const bw = 512;
    const bh = 512;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = bh;
    const cx = c.getContext('2d');
    if (!cx) return null;
    cx.drawImage(img, 0, 0, bw, bh);
    const id = cx.getImageData(0, 0, bw, bh);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.min(255, Math.max(0, Math.round(d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114)));
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    cx.putImageData(id, 0, 0);
    const bTex = new THREE.CanvasTexture(c);
    bTex.wrapS = wrapMode;
    bTex.wrapT = wrapMode;
    bTex.repeat.set(repeatX, repeatY);
    if (rotation !== 0) {
      bTex.center.set(0.5, 0.5);
      bTex.rotation = rotation;
    }
    bTex.anisotropy = maxAniso;
    return bTex;
  };

  // Helper: derive a physically calibrated roughness map 1-to-1 from the actual limestone flagstone photo
  // (dark recessed mortar joints = matte ~0.95; worn stone faces = soft aged satin ~0.58..0.72 — ZERO grid ghosting!)
  const buildMatchedFlagstoneRoughnessTexture = (
    img: HTMLImageElement,
    repeatX: number,
    repeatY: number
  ): THREE.CanvasTexture | null => {
    const rw = 512;
    const rh = 512;
    const c = document.createElement('canvas');
    c.width = rw;
    c.height = rh;
    const cx = c.getContext('2d');
    if (!cx) return null;
    cx.drawImage(img, 0, 0, rw, rh);
    const id = cx.getImageData(0, 0, rw, rh);
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
      // Dark mortar joints (lum < 118) stay fully matte; lighter stone slab faces get subtle aged satin sheen
      const t = Math.max(0, Math.min(1, (lum - 102) / 96));
      const roughByte = Math.round(244 - t * 88); // 244 (0.96 matte mortar) -> 156 (0.61 satin limestone)
      d[i] = roughByte;
      d[i + 1] = roughByte;
      d[i + 2] = roughByte;
    }
    cx.putImageData(id, 0, 0);
    const rTex = new THREE.CanvasTexture(c);
    rTex.wrapS = THREE.RepeatWrapping;
    rTex.wrapT = THREE.RepeatWrapping;
    rTex.repeat.set(repeatX, repeatY);
    rTex.anisotropy = maxAniso;
    return rTex;
  };

  // Helper: grade warm sandstone photographs into authentic weathered pale grey-buff cathedral limestone (`photo-1.jpg`)
  const buildWeatheredPaleLimestoneCanvas = (
    src: HTMLImageElement | HTMLCanvasElement,
    desaturate = 0.56,
    contrast = 0.88
  ): HTMLCanvasElement | null => {
    const out = document.createElement('canvas');
    const dim = quality.stoneGradeSize;
    out.width = dim;
    out.height = dim;
    const cx = out.getContext('2d');
    if (!cx) return null;
    cx.drawImage(src, 0, 0, dim, dim);
    const id = cx.getImageData(0, 0, dim, dim);
    const d = id.data;
    const keep = 1 - desaturate;
    for (let i = 0; i < d.length; i += 4) {
      const r0 = d[i];
      const g0 = d[i + 1];
      const b0 = d[i + 2];
      const lum = r0 * 0.299 + g0 * 0.587 + b0 * 0.114;
      let r = lum * desaturate + r0 * keep;
      let g = lum * desaturate + g0 * keep;
      let b = lum * desaturate + b0 * keep;
      // Subtle weathered cathedral dove-grey/parchment balance + softened mortar contrast
      r = ((r - 158) * contrast + 164) * 0.985;
      g = ((g - 158) * contrast + 164) * 0.992;
      b = ((b - 158) * contrast + 164) * 1.018;
      d[i] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
    }
    cx.putImageData(id, 0, 0);
    return out;
  };

  // Helper: extract ONLY the clean vertical fluted limestone shaft bands from `gothic_fluted_capital_stone`
  // (excluding its horizontal mid-image leafy capital band so shafts never show dark mid-column smudges!).
  const buildCleanFlutedShaftCanvas = (img: HTMLImageElement): HTMLCanvasElement | null => {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    if (sw < 64 || sh < 64) return null;
    const out = document.createElement('canvas');
    out.width = 512;
    out.height = 512;
    const cx = out.getContext('2d');
    if (!cx) return null;
    // Lower clean vertical fluting band (`y = 68%..98%`), mirrored cleanly vertically for seamless RepeatWrapping
    const bandY = Math.round(sh * 0.68);
    const bandH = Math.max(16, Math.round(sh * 0.30));
    cx.drawImage(img, 0, bandY, sw, bandH, 0, 0, 512, 256);
    cx.save();
    cx.translate(0, 512);
    cx.scale(1, -1);
    cx.drawImage(img, 0, bandY, sw, bandH, 0, 0, 512, 256);
    cx.restore();
    const graded = buildWeatheredPaleLimestoneCanvas(out, 0.54, 0.90);
    if (graded) {
      out.width = 0;
      out.height = 0;
      return graded;
    }
    return out;
  };

  loadHallTexture(hallTextureUrls.limestoneFlagstones, THREE.RepeatWrapping, (tex, srcImg) => {
    const paleFloorCanvas = srcImg ? buildWeatheredPaleLimestoneCanvas(srcImg, 0.44, 0.94) : null;
    let baseFloorTex: THREE.Texture;
    if (paleFloorCanvas) {
      disposeTextureFully(tex);
      const paleFloorTex = new THREE.CanvasTexture(paleFloorCanvas);
      paleFloorTex.colorSpace = THREE.SRGBColorSpace;
      paleFloorTex.wrapS = THREE.RepeatWrapping;
      paleFloorTex.wrapT = THREE.RepeatWrapping;
      paleFloorTex.repeat.set(5, 14);
      paleFloorTex.anisotropy = maxAniso;
      track(paleFloorTex);
      baseFloorTex = paleFloorTex;
      floorMat.map = paleFloorTex;
    } else {
      tex.repeat.set(5, 14);
      track(tex);
      baseFloorTex = tex;
      floorMat.map = tex;
    }
    if (fireTv.isFireTv) {
      upperFlagstoneMat.map = baseFloorTex;
    } else {
      const upperTex = baseFloorTex.clone();
      upperTex.repeat.set(1, 1);
      upperTex.needsUpdate = true;
      track(upperTex);
      upperFlagstoneMat.map = upperTex;
    }
    if (useMicroDetailMaps && srcImg && floorMat instanceof THREE.MeshStandardMaterial) {
      const bTex = buildLuminanceBumpTexture(srcImg, 5, 14, THREE.RepeatWrapping);
      if (bTex) {
        track(bTex);
        floorMat.bumpMap = bTex;
        floorMat.bumpScale = 0.036;
        if (!fireTv.isFireTv && upperFlagstoneMat instanceof THREE.MeshStandardMaterial) {
          const upperBump = bTex.clone();
          upperBump.repeat.set(1, 1);
          upperBump.needsUpdate = true;
          track(upperBump);
          upperFlagstoneMat.bumpMap = upperBump;
          upperFlagstoneMat.bumpScale = 0.034;
        }
      }
      const rTex = buildMatchedFlagstoneRoughnessTexture(srcImg, 5, 14);
      if (rTex) {
        track(rTex);
        floorMat.roughnessMap = rTex;
        floorMat.roughness = 0.86;
        if (!fireTv.isFireTv && upperFlagstoneMat instanceof THREE.MeshStandardMaterial) {
          const upperRough = rTex.clone();
          upperRough.repeat.set(1, 1);
          upperRough.needsUpdate = true;
          track(upperRough);
          upperFlagstoneMat.roughnessMap = upperRough;
          upperFlagstoneMat.roughness = 0.84;
        }
      }
    }
    disposeTextureFully(floorMicro.fallbackAlbedo);
    floorMat.needsUpdate = true;
    upperFlagstoneMat.needsUpdate = true;
    requestRender();
  });

  loadHallTexture(hallTextureUrls.gothicAshlarStone, THREE.RepeatWrapping, (rawTex, srcImg) => {
    const paleStoneCanvas = srcImg ? buildWeatheredPaleLimestoneCanvas(srcImg, 0.58, 0.86) : null;
    let tex: THREE.Texture = rawTex;
    if (paleStoneCanvas) {
      disposeTextureFully(rawTex);
      const gradedTex = new THREE.CanvasTexture(paleStoneCanvas);
      gradedTex.colorSpace = THREE.SRGBColorSpace;
      gradedTex.wrapS = THREE.RepeatWrapping;
      gradedTex.wrapT = THREE.RepeatWrapping;
      gradedTex.anisotropy = maxAniso;
      tex = gradedTex;
    }
    tex.repeat.set(1, 1);
    track(tex);
    pierStoneMat.map = tex;
    darkGalleryRecessMat.map = tex;
    warmTraceryRecessMat.map = tex;
    trimStoneMat.map = tex;

    if (useMicroDetailMaps && srcImg && pierStoneMat instanceof THREE.MeshStandardMaterial) {
      const pierBump = buildLuminanceBumpTexture(srcImg, 1, 1, THREE.RepeatWrapping);
      if (pierBump) {
        track(pierBump);
        pierStoneMat.bumpMap = pierBump;
        if (darkGalleryRecessMat instanceof THREE.MeshStandardMaterial) {
          darkGalleryRecessMat.bumpMap = pierBump;
        }
        if (warmTraceryRecessMat instanceof THREE.MeshStandardMaterial) {
          warmTraceryRecessMat.bumpMap = pierBump;
        }
        if (trimStoneMat instanceof THREE.MeshStandardMaterial) {
          trimStoneMat.bumpMap = pierBump;
        }
      }
    }
    pierStoneMat.needsUpdate = true;
    darkGalleryRecessMat.needsUpdate = true;
    warmTraceryRecessMat.needsUpdate = true;
    trimStoneMat.needsUpdate = true;

    if (fireTv.isFireTv) {
      // Share the single GPU texture across vault stonework on Fire TV
      vaultStoneMat.map = tex;
      vaultStoneMat.needsUpdate = true;
    } else {
      const vaultTex = tex.clone();
      vaultTex.repeat.set(6.5, 11.5);
      vaultTex.needsUpdate = true;
      track(vaultTex);
      vaultStoneMat.map = vaultTex;
      if (useMicroDetailMaps && srcImg && vaultStoneMat instanceof THREE.MeshStandardMaterial) {
        const vaultBump = buildLuminanceBumpTexture(srcImg, 6.5, 11.5, THREE.RepeatWrapping);
        if (vaultBump) {
          track(vaultBump);
          vaultStoneMat.bumpMap = vaultBump;
        }
      }
      vaultStoneMat.needsUpdate = true;
    }
    disposeTextureFully(vaultMicro.fallbackAlbedo);
    requestRender();
  });

  loadHallTexture(hallTextureUrls.weatheredOakWood, THREE.RepeatWrapping, (tex, srcImg) => {
    // True 1:1 repeat over metric-scaled door UVs (`OAK_UV = 0.44` tiles/m) for crisp vertical medieval oak boards!
    tex.repeat.set(1.0, 1.0);
    tex.center.set(0.5, 0.5);
    tex.rotation = Math.PI * 0.5; // Vertical medieval oak door planks
    track(tex);
    englishOakMat.map = tex;
    englishOakTrimMat.map = tex;
    if (useMicroDetailMaps && srcImg) {
      const oakBump = buildLuminanceBumpTexture(srcImg, 1.0, 1.0, THREE.RepeatWrapping, Math.PI * 0.5);
      if (oakBump) {
        track(oakBump);
        if (englishOakMat instanceof THREE.MeshStandardMaterial) {
          englishOakMat.bumpMap = oakBump;
        }
        if (englishOakTrimMat instanceof THREE.MeshStandardMaterial) {
          englishOakTrimMat.bumpMap = oakBump;
        }
      }
    }
    disposeTextureFully(oakMicro.fallbackAlbedo);
    englishOakMat.needsUpdate = true;
    englishOakTrimMat.needsUpdate = true;
    requestRender();
  });

  if (hallTextureUrls.gothicFlutedColumnStone) {
    loadHallTexture(
      hallTextureUrls.gothicFlutedColumnStone,
      THREE.RepeatWrapping,
      (tex, srcImg) => {
        // Extract the rich carved Gothic acanthus leaf frieze (`y = 36%..62%`) onto `foliateCapitalMat`!
        if (srcImg) {
          const sw = srcImg.naturalWidth || srcImg.width;
          const sh = srcImg.naturalHeight || srcImg.height;
          if (sw >= 64 && sh >= 64) {
            const capRaw = document.createElement('canvas');
            capRaw.width = 512;
            capRaw.height = 256;
            const ccx = capRaw.getContext('2d');
            if (ccx) {
              const fy = Math.round(sh * 0.365);
              const fh = Math.max(16, Math.round(sh * 0.255));
              ccx.drawImage(srcImg, 0, fy, sw, fh, 0, 0, 512, 256);
              const gradedCap = buildWeatheredPaleLimestoneCanvas(capRaw, 0.56, 0.94);
              const capCanvas = gradedCap ?? capRaw;
              if (gradedCap) {
                capRaw.width = 0;
                capRaw.height = 0;
              }
              const capTex = new THREE.CanvasTexture(capCanvas);
              capTex.colorSpace = THREE.SRGBColorSpace;
              capTex.wrapS = THREE.RepeatWrapping;
              capTex.wrapT = THREE.ClampToEdgeWrapping;
              capTex.anisotropy = maxAniso;
              track(capTex);
              foliateCapitalMat.map = capTex;
              if (useMicroDetailMaps && foliateCapitalMat instanceof THREE.MeshStandardMaterial) {
                const capBump = buildLuminanceBumpTexture(capCanvas, 1.0, 1.0, THREE.RepeatWrapping);
                if (capBump) {
                  capBump.wrapT = THREE.ClampToEdgeWrapping;
                  track(capBump);
                  foliateCapitalMat.bumpMap = capBump;
                  foliateCapitalMat.bumpScale = 0.068;
                }
              }
              foliateCapitalMat.needsUpdate = true;
            }
          }
        }

        const cleanCanvas = srcImg ? buildCleanFlutedShaftCanvas(srcImg) : null;
        if (cleanCanvas) {
          disposeTextureFully(tex);
          const cleanTex = new THREE.CanvasTexture(cleanCanvas);
          cleanTex.colorSpace = THREE.SRGBColorSpace;
          cleanTex.wrapS = THREE.RepeatWrapping;
          cleanTex.wrapT = THREE.RepeatWrapping;
          cleanTex.repeat.set(1.5, 4.0);
          cleanTex.anisotropy = maxAniso;
          track(cleanTex);
          flutedPierMat.map = cleanTex;
          if (useMicroDetailMaps && flutedPierMat instanceof THREE.MeshStandardMaterial) {
            const bTex = buildLuminanceBumpTexture(cleanCanvas, 1.5, 4.0, THREE.RepeatWrapping);
            if (bTex) {
              track(bTex);
              flutedPierMat.bumpMap = bTex;
              flutedPierMat.bumpScale = 0.056;
            }
          }
        } else {
          tex.repeat.set(1.5, 2.6);
          track(tex);
          flutedPierMat.map = tex;
        }
        flutedPierMat.needsUpdate = true;
        requestRender();
      }
    );
  }

  const wroughtIronMat = track(
    makeHallSurfaceMat({
      color: 0x1a1612,
      fireTvColor: 0x322b24,
      emissive: 0x070503,
      emissiveIntensity: 0.05,
      roughness: 0.44,
      metalness: 0.84,
      envMapIntensity: 0.95,
    })
  );

  const antiqueBrassMat = track(
    makeHallSurfaceMat({
      color: 0xb0843c,
      fireTvColor: 0xd4a44e,
      emissive: 0x241505,
      emissiveIntensity: 0.12,
      roughness: 0.30,
      metalness: 0.86,
      envMapIntensity: 1.15,
    })
  );

  const beeswaxMat = track(
    makeHallSurfaceMat({
      color: 0xf6e8c8,
      emissive: 0x7c4f16,
      emissiveIntensity: 0.52,
      roughness: 0.38,
      metalness: 0.0,
    })
  );

  // Rich vertical multi-tone teardrop candle flame texture (cobalt wick base -> incandescent core -> amber tip)
  const createLiveCandleFlameTexture = (): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      // Canvas Y=0 is top (`v = 1`, flame tip); Canvas Y=128 is bottom (`v = 0`, wick base)
      const grad = ctx.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0.0, 'rgba(64, 120, 248, 0.78)');
      grad.addColorStop(0.08, 'rgba(218, 232, 255, 0.94)');
      grad.addColorStop(0.18, 'rgba(255, 252, 224, 1.0)');
      grad.addColorStop(0.42, 'rgba(255, 234, 138, 1.0)');
      grad.addColorStop(0.72, 'rgba(255, 170, 44, 0.98)');
      grad.addColorStop(0.92, 'rgba(255, 108, 20, 0.90)');
      grad.addColorStop(1.0, 'rgba(255, 74, 10, 0.52)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  const liveCandleFlameTex = track(createLiveCandleFlameTexture());
  const liveCandleFlameMat = track(
    new THREE.MeshBasicMaterial({
      map: liveCandleFlameTex,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    })
  );
  const liveSconceFlameAnchors: Array<{
    x: number;
    y: number;
    z: number;
    scale: number;
    phase: number;
    haloIndex: number;
  }> = [];
  const gothicFinialAnchors: GothicFinialMountAnchor[] = [];
  let sconceFlameSeed = 0;
  const pushLiveSconceFlame = (
    x: number,
    y: number,
    z: number,
    scale: number,
    haloSx: number,
    haloSy: number
  ) => {
    const haloIndex = staticHaloAnchors.length;
    staticHaloAnchors.push({ x, y: y + 0.09 * scale, z, sx: haloSx, sy: haloSy });
    liveSconceFlameAnchors.push({
      x,
      y,
      z,
      scale,
      phase: (sconceFlameSeed++ * 1.91) % (Math.PI * 2),
      haloIndex,
    });
  };

  // Shared Ornate Gothic Cathedral Wall Sconce geometries (flat wall mount + contoured curved-column saddle mount)
  const gothicSconceGeos = createGothicWallSconceGeometries(fireTv.isFireTv, false);
  track(gothicSconceGeos.ironGeo);
  track(gothicSconceGeos.brassGeo);
  track(gothicSconceGeos.waxGeo);

  const gothicColumnSconceGeos = createGothicWallSconceGeometries(fireTv.isFireTv, true);
  track(gothicColumnSconceGeos.ironGeo);
  track(gothicColumnSconceGeos.brassGeo);
  track(gothicColumnSconceGeos.waxGeo);

  const addGothicWallSconce = (opts: {
    parent: THREE.Group;
    lx: number;
    ly: number;
    lz: number;
    localInwardX: number;
    localInwardZ: number;
    worldX: number;
    worldY: number;
    worldZ: number;
    worldInwardX: number;
    worldInwardZ: number;
    flameScale?: number;
    haloSize?: number;
    curvedColumnMount?: boolean;
  }) => {
    const geos = opts.curvedColumnMount ? gothicColumnSconceGeos : gothicSconceGeos;
    const sconceGroup = new THREE.Group();
    sconceGroup.position.set(opts.lx, opts.ly, opts.lz);
    sconceGroup.rotation.y = Math.atan2(-opts.localInwardZ, opts.localInwardX);
    sconceGroup.add(
      new THREE.Mesh(geos.ironGeo, wroughtIronMat),
      new THREE.Mesh(geos.brassGeo, antiqueBrassMat),
      new THREE.Mesh(geos.waxGeo, beeswaxMat)
    );
    opts.parent.add(sconceGroup);

    const wRy = Math.atan2(-opts.worldInwardZ, opts.worldInwardX);
    const cosW = Math.cos(wRy);
    const sinW = Math.sin(wRy);
    const fo = geos.flameOffset;
    const fx = opts.worldX + fo.x * cosW + fo.z * sinW;
    const fy = opts.worldY + fo.y;
    const fz = opts.worldZ - fo.x * sinW + fo.z * cosW;
    const fScale = opts.flameScale ?? 0.90;
    const hSize = opts.haloSize ?? 0.84;
    pushLiveSconceFlame(fx, fy, fz, fScale, hSize, hSize * 1.05);
  };

  const clerestoryGlassTex = track(createClerestoryLancetTexture(maxAniso));
  const rightClerestoryMat = track(
    makeHallSurfaceMat({
      color: 0x26201a,
      fireTvColor: 0xfff0c8,
      map: clerestoryGlassTex,
      emissive: 0xfff2d2,
      emissiveMap: clerestoryGlassTex,
      emissiveIntensity: 1.18,
      roughness: 0.22,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const leftClerestoryMat = track(
    makeHallSurfaceMat({
      color: 0x20242c,
      fireTvColor: 0xe2ebf5,
      map: clerestoryGlassTex,
      emissive: 0xedf4ff,
      emissiveMap: clerestoryGlassTex,
      emissiveIntensity: 1.06,
      roughness: 0.22,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const roseWindowGlassTex = track(createRoseWindowStainedGlassTexture(maxAniso));
  const roseWindowGlassMat = track(
    makeHallSurfaceMat({
      color: 0xb8b2a6,
      fireTvColor: 0xe6d8be,
      map: roseWindowGlassTex,
      bumpMap: null,
      bumpScale: 0.052,
      emissive: 0xfff3dd,
      emissiveMap: roseWindowGlassTex,
      emissiveIntensity: 1.72,
      roughness: 0.48,
      metalness: 0.03,
      envMapIntensity: 0.34,
      side: THREE.DoubleSide,
    })
  );

  // ── 2. Table-Free Wet-Polished Flagstone Floor, Soaring 19.35m Gothic Ribbed Vault & High `0:55` Far Apse ─
  const floorGeo = track(new THREE.PlaneGeometry(16.0, 39.2));
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI * 0.5;
  floorMesh.position.set(0, 0, -15.6);
  floorMesh.receiveShadow = !isSoftwareVisuals;
  scene.add(floorMesh);

  // Flush circular Celestial Compass Rose & Gothic Scrollwork floor medallion centered beneath the monument ring
  const MONUMENT_FLOOR_Y = 0.007;
  const medallionColorSize = quality.medallionColorSize;
  const medallionDetailSize = quality.medallionDetailSize;
  const medallionPbr = createCelestialCompassMedallionTextures(
    medallionColorSize,
    maxAniso,
    medallionDetailSize
  );
  if (medallionPbr) {
    track(medallionPbr.colorMap);
    if (fireTv.isFireTv) {
      disposeTextureFully(medallionPbr.roughnessMap);
      disposeTextureFully(medallionPbr.metalnessMap);
      disposeTextureFully(medallionPbr.bumpMap);
    } else {
      track(medallionPbr.roughnessMap);
      track(medallionPbr.metalnessMap);
      track(medallionPbr.bumpMap);
    }
    const medallionMat = track(
      makeHallSurfaceMat({
        color: 0xffffff,
        fireTvColor: 0xeeece6,
        map: medallionPbr.colorMap,
        roughnessMap: fireTv.isFireTv ? null : medallionPbr.roughnessMap,
        metalnessMap: fireTv.isFireTv ? null : medallionPbr.metalnessMap,
        bumpMap: fireTv.isFireTv || !useMicroDetailMaps ? null : medallionPbr.bumpMap,
        bumpScale: 0.028,
        roughness: 1.0,
        metalness: 1.0,
        envMapIntensity: 1.12,
      })
    );
    medallionMat.polygonOffset = true;
    medallionMat.polygonOffsetFactor = -1;
    medallionMat.polygonOffsetUnits = -1;
    const medallionGeo = track(
      new THREE.CircleGeometry(HALL_MONUMENT_FLOOR_OUTER_RADIUS_M, fireTv.isFireTv ? 72 : 128)
    );
    const medallionMesh = new THREE.Mesh(medallionGeo, medallionMat);
    medallionMesh.name = 'GreatHallCentralCompassMedallion';
    medallionMesh.rotation.x = -Math.PI * 0.5;
    medallionMesh.position.set(HALL_MONUMENT_CENTER_X, MONUMENT_FLOOR_Y, HALL_MONUMENT_CENTER_Z);
    medallionMesh.receiveShadow = !isSoftwareVisuals;
    scene.add(medallionMesh);
  }

  // Span strictly inside the carved South (+3.55) and North (-34.85) stone gables so ZERO vault shell pokes through exterior masonry!
  const vaultShellGeo = track(createSoaringGothicVaultGeometry(38.4, fireTv.isFireTv, -15.65));
  const vaultShellMesh = new THREE.Mesh(vaultShellGeo, vaultStoneMat);
  vaultShellMesh.position.set(0, 0, -15.65);
  scene.add(vaultShellMesh);

  const staticArchGroup = new THREE.Group();
  staticArchGroup.name = 'GreatHallStaticArchitecture';
  scene.add(staticArchGroup);

  const candleHaloTex = track(createCandleHaloTexture());
  const staticHaloAnchors: Array<{ x: number; y: number; z: number; sx: number; sy: number }> = [];

  const ridgeRibGeo = track(applyMetricCylinderUvs(new THREE.CylinderGeometry(0.15, 0.15, 38.35, 8)));
  const ridgeRibMesh = new THREE.Mesh(ridgeRibGeo, trimStoneMat);
  ridgeRibMesh.rotation.x = Math.PI * 0.5;
  ridgeRibMesh.position.set(0, 19.29, -15.62);
  staticArchGroup.add(ridgeRibMesh);

  const endWallGroup = new THREE.Group();
  endWallGroup.position.set(0, 0, -34.8);

  const endWallGeo = track(createCarvedNorthApseWallGeometry(fireTv.isFireTv));
  const endWallMesh = new THREE.Mesh(endWallGeo, pierStoneMat);
  endWallMesh.position.set(0, 0, 0);
  endWallGroup.add(endWallMesh);

  // Airtight far-apse corner wall cheeks bridging Pier `-33.8` seamlessly into `endWallGroup` (`-34.8`)
  const apseCheekGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(0.56, 13.5, 1.35)));
  for (const sideSign of [-1, 1] as const) {
    const cheek = new THREE.Mesh(apseCheekGeo, pierStoneMat);
    cheek.position.set(sideSign * 7.42, 6.75, -34.25);
    staticArchGroup.add(cheek);
  }

  // Helper: trace a fuller Gothic pointed lancet arch matching `hall_apse_stained_glass.jpg` shoulders 1-to-1
  const traceApseLancetShape = (
    shape: THREE.Shape,
    cx: number,
    halfW: number,
    baseY: number,
    springY: number,
    apexY: number,
    shoulderFactor = 0.80,
    riseFactor = 0.66
  ) => {
    const rise = apexY - springY;
    shape.moveTo(cx - halfW, baseY);
    shape.lineTo(cx + halfW, baseY);
    shape.lineTo(cx + halfW, springY);
    shape.quadraticCurveTo(cx + halfW * shoulderFactor, springY + rise * riseFactor, cx, apexY);
    shape.quadraticCurveTo(cx - halfW * shoulderFactor, springY + rise * riseFactor, cx - halfW, springY);
    shape.closePath();
  };

  // Helper: build a normalized `[0..1]` UV pointed-arch glass geometry
  const createNormalizedPointedGlassGeo = (
    spec: { cx: number; halfW: number; baseY: number; springY: number; apexY: number },
    shoulderFactor = 0.62,
    riseFactor = 0.72,
    curveSegments = 12
  ): THREE.ShapeGeometry => {
    const shape = new THREE.Shape();
    traceApseLancetShape(
      shape,
      spec.cx,
      spec.halfW,
      spec.baseY,
      spec.springY,
      spec.apexY,
      shoulderFactor,
      riseFactor
    );
    const geo = new THREE.ShapeGeometry(shape, curveSegments);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const invW = 1 / (spec.halfW * 2);
    const invH = 1 / (spec.apexY - spec.baseY);
    for (let vi = 0; vi < pos.count; vi++) {
      const u = (pos.getX(vi) - (spec.cx - spec.halfW)) * invW;
      const v = (pos.getY(vi) - spec.baseY) * invH;
      uv.setXY(vi, u, v);
    }
    uv.needsUpdate = true;
    return geo;
  };

  // Helper: mount a monolithic extruded & bevelled carved-limestone Gothic blind arcade panel
  // (authentic cusped trefoil & quatrefoil cathedral stone tracery over weathered ashlar — ZERO squiggles!)
  const addSculptedBlindArch = (
    parent: THREE.Group,
    opts: {
      cx: number;
      halfW: number;
      baseY: number;
      springY: number;
      apexY: number;
      zFront: number;
      frameDepth?: number;
      twinLights?: boolean;
    }
  ) => {
    const built = createExtrudedGothicBlindArchGeometries({
      ...opts,
      lowPoly: fireTv.isFireTv,
    });
    track(built.stoneGeo);
    track(built.foliateCapGeo);
    track(built.recessGeo);
    parent.add(
      new THREE.Mesh(built.stoneGeo, trimStoneMat),
      new THREE.Mesh(built.foliateCapGeo, foliateCapitalMat),
      new THREE.Mesh(built.recessGeo, warmTraceryRecessMat)
    );
  };

  // Film-Matched Lower Apse Carved-Limestone Gothic Blind Arcade (`y = 0.44 .. 7.72m`, matching `photo-1.jpg`):
  // Molded limestone dado plinth & chair rail + monolithic bevelled central altar niche behind Odysseus +
  // 3 tall sculpted cusped-trefoil limestone blind arches per side + stepped corbelled sill cornice under the stained glass!
  const apseDadoBase = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(13.6, 1.08, 0.24))), pierStoneMat);
  apseDadoBase.position.set(0, 0.98, 0.06);
  const apseDadoRail = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(13.8, 0.16, 0.34))), trimStoneMat);
  apseDadoRail.position.set(0, 1.56, 0.11);
  endWallGroup.add(apseDadoBase, apseDadoRail);

  // Prominent central twin-light cusped Gothic altar niche (`cx = 0`, focal arch directly behind Odysseus in `photo-1.jpg`)
  addSculptedBlindArch(endWallGroup, {
    cx: 0,
    halfW: 1.04,
    baseY: 1.62,
    springY: 4.50,
    apexY: 6.50,
    zFront: 0.01,
    twinLights: true,
  });
  // Sculpted stone altar ledge / reredos plinth seated cleanly inside the central Gothic niche
  const altarShelfTop = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(1.92, 0.14, 0.38))), trimStoneMat);
  altarShelfTop.position.set(0, 2.26, 0.16);
  const altarShelfCorbel = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(1.66, 0.22, 0.24))), trimStoneMat);
  altarShelfCorbel.position.set(0, 2.08, 0.10);
  endWallGroup.add(altarShelfTop, altarShelfCorbel);

  // Three slender sculpted cusped-trefoil limestone blind arches flanking each side of the central altar niche
  for (const side of [-1, 1] as const) {
    for (const bx of [2.24, 3.48, 4.72]) {
      addSculptedBlindArch(endWallGroup, {
        cx: side * bx,
        halfW: 0.48,
        baseY: 1.62,
        springY: 5.02,
        apexY: 6.36,
        zFront: 0.01,
      });
    }
  }

  // Sculpted two-tier Gothic stone sill cornice & carved corbel frieze (`y = 7.12 .. 7.76m`) right under the 3 stained-glass lancets
  const apseWindowSillUpper = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(13.8, 0.20, 0.42))), trimStoneMat);
  apseWindowSillUpper.position.set(0, 7.66, 0.16);
  const apseWindowSillLower = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(13.6, 0.14, 0.28))), trimStoneMat);
  apseWindowSillLower.position.set(0, 7.46, 0.10);
  const apseFriezeMold = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(13.4, 0.10, 0.20))), trimStoneMat);
  apseFriezeMold.position.set(0, 6.72, 0.07);
  endWallGroup.add(apseWindowSillUpper, apseWindowSillLower, apseFriezeMold);

  if (!fireTv.isFireTv) {
    const corbelGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(0.16, 0.24, 0.22)));
    for (let cx = -5.7; cx <= 5.71; cx += 0.95) {
      const corbel = new THREE.Mesh(corbelGeo, trimStoneMat);
      corbel.position.set(cx, 7.28, 0.12);
      endWallGroup.add(corbel);
    }
  }

  // Apse Corner Compound Gothic Piers (`x = ±5.95m`) framing the entire far cathedral wall seamlessly into the nave
  const apseCornerShaftGeo = track(new THREE.CylinderGeometry(0.18, 0.20, 12.6, fireTv.isFireTv ? 6 : 10));
  const apseCornerCapGeo = track(applyMetricCylinderUvs(new THREE.CylinderGeometry(0.32, 0.20, 0.44, fireTv.isFireTv ? 6 : 10)));
  for (const sgn of [-1, 1] as const) {
    const cornerShaft = new THREE.Mesh(apseCornerShaftGeo, flutedPierMat);
    cornerShaft.position.set(sgn * 5.95, 6.72, 0.16);
    const cornerMidCap = new THREE.Mesh(apseCornerCapGeo, trimStoneMat);
    cornerMidCap.position.set(sgn * 5.95, 7.56, 0.16);
    const cornerTopCap = new THREE.Mesh(apseCornerCapGeo, trimStoneMat);
    cornerTopCap.position.set(sgn * 5.95, 12.92, 0.16);
    endWallGroup.add(cornerShaft, cornerMidCap, cornerTopCap);
  }

  // Helper: builds a single continuous, zero-crack monolithic beveled pointed-arch limestone surround (`ExtrudeGeometry`)
  // matching `traceApseLancetShape` 1-to-1 with clean cardinal box-projected ashlar UVs (ZERO colliding split tubes!)
  const createMonolithicApseArchSurround = (opts: {
    cx: number;
    hwIn: number;
    apexIn: number;
    hwOut: number;
    apexOut: number;
    springY: number;
    baseY: number;
    depth: number;
    zStart: number;
    bevel: number;
    includeJambs: boolean;
    shoulderFactor?: number;
    riseFactor?: number;
  }): THREE.BufferGeometry => {
    const {
      cx,
      hwIn,
      apexIn,
      hwOut,
      apexOut,
      springY,
      baseY,
      depth,
      zStart,
      bevel,
      includeJambs,
      shoulderFactor = 0.84,
      riseFactor = 0.72,
    } = opts;
    const segs = fireTv.isFireTv ? 10 : 18;
    const riseIn = apexIn - springY;
    const riseOut = apexOut - springY;
    const yBot = includeJambs ? baseY : springY;

    const evalQuad = (
      x0: number,
      y0: number,
      c1x: number,
      c1y: number,
      x2: number,
      y2: number,
      t: number
    ): [number, number] => {
      const u = 1 - t;
      return [
        u * u * x0 + 2 * u * t * c1x + t * t * x2,
        u * u * y0 + 2 * u * t * c1y + t * t * y2,
      ];
    };

    const shape = new THREE.Shape();
    shape.moveTo(cx - hwOut, yBot);
    shape.lineTo(cx - hwIn, yBot);
    if (includeJambs && springY > baseY + 1e-4) {
      shape.lineTo(cx - hwIn, springY);
    }
    for (let i = 1; i <= segs; i++) {
      const [px, py] = evalQuad(
        cx - hwIn,
        springY,
        cx - hwIn * shoulderFactor,
        springY + riseIn * riseFactor,
        cx,
        apexIn,
        i / segs
      );
      shape.lineTo(px, py);
    }
    for (let i = 1; i <= segs; i++) {
      const [px, py] = evalQuad(
        cx,
        apexIn,
        cx + hwIn * shoulderFactor,
        springY + riseIn * riseFactor,
        cx + hwIn,
        springY,
        i / segs
      );
      shape.lineTo(px, py);
    }
    if (includeJambs && springY > baseY + 1e-4) {
      shape.lineTo(cx + hwIn, yBot);
    }
    shape.lineTo(cx + hwOut, yBot);
    if (includeJambs && springY > baseY + 1e-4) {
      shape.lineTo(cx + hwOut, springY);
    }
    for (let i = 1; i <= segs; i++) {
      const [px, py] = evalQuad(
        cx + hwOut,
        springY,
        cx + hwOut * shoulderFactor,
        springY + riseOut * riseFactor,
        cx,
        apexOut,
        i / segs
      );
      shape.lineTo(px, py);
    }
    for (let i = 1; i <= segs; i++) {
      const [px, py] = evalQuad(
        cx,
        apexOut,
        cx - hwOut * shoulderFactor,
        springY + riseOut * riseFactor,
        cx - hwOut,
        springY,
        i / segs
      );
      shape.lineTo(px, py);
    }
    shape.closePath();

    const geo = applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: !fireTv.isFireTv && bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
        steps: 1,
        curveSegments: fireTv.isFireTv ? 6 : 12,
      }),
      STONE_TILES_PER_METER
    );
    geo.translate(0, 0, zStart);
    return geo;
  };

  // Three High Pointed-Lancet Film-Matched Stained-Glass Windows (`y_sill = 7.76m`, proportions & peaks matched 1-to-1)
  const apseLancetSpecs: Array<{
    idx: -1 | 0 | 1;
    cx: number;
    halfW: number;
    sillY: number;
    springY: number;
    apexY: number;
  }> = [
    { idx: -1, cx: -2.42, halfW: 0.74, sillY: 7.76, springY: 12.65, apexY: 14.48 },
    { idx: 0, cx: 0.0, halfW: 0.92, sillY: 7.76, springY: 13.72, apexY: 16.02 },
    { idx: 1, cx: 2.42, halfW: 0.74, sillY: 7.76, springY: 12.65, apexY: 14.48 },
  ];
  const apseLancetMats: Array<{ idx: -1 | 0 | 1; mat: THREE.MeshStandardMaterial }> = [];

  for (const ls of apseLancetSpecs) {
    const glassGeo = track(
      createNormalizedPointedGlassGeo(
        {
          cx: ls.cx,
          halfW: ls.halfW,
          baseY: ls.sillY,
          springY: ls.springY,
          apexY: ls.apexY,
        },
        0.84,
        0.72,
        fireTv.isFireTv ? 10 : 18
      )
    );

    const initTex = track(createApseTripletStainedGlassTexture(ls.idx, maxAniso, undefined, fireTv.isFireTv));
    // Low base diffuse albedo + calibrated pure-artwork emissiveMap so jewel-toned colors NEVER bleach white under sunlight!
    const lMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x16120e,
        map: initTex,
        emissive: 0xfff5e4,
        emissiveMap: initTex,
        emissiveIntensity: 0.96,
        roughness: 0.20,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
    apseLancetMats.push({ idx: ls.idx, mat: lMat });

    const glassMesh = new THREE.Mesh(glassGeo, lMat);
    glassMesh.position.z = -0.18;
    glassMesh.userData.dynamic = true;
    endWallGroup.add(glassMesh);

    // Order 1: Monolithic Beveled Splayed Inner Stone Embrasure (razor-sharp Gothic peak, ZERO V-notch!)
    const innerSurroundGeo = track(
      createMonolithicApseArchSurround({
        cx: ls.cx,
        hwIn: ls.halfW - 0.015,
        apexIn: ls.apexY - 0.012,
        hwOut: ls.halfW + 0.16,
        apexOut: ls.apexY + 0.21,
        springY: ls.springY,
        baseY: ls.sillY,
        depth: 0.13,
        zStart: 0.03,
        bevel: 0.024,
        includeJambs: true,
      })
    );
    endWallGroup.add(new THREE.Mesh(innerSurroundGeo, trimStoneMat));

    if (!fireTv.isFireTv) {
      // Order 2: Stepped Outer Beveled Limestone Archivolt + Fluted Engaged Colonnettes & Carved Foliate Capitals
      const outerArchivoltGeo = track(
        createMonolithicApseArchSurround({
          cx: ls.cx,
          hwIn: ls.halfW + 0.13,
          apexIn: ls.apexY + 0.18,
          hwOut: ls.halfW + 0.31,
          apexOut: ls.apexY + 0.41,
          springY: ls.springY,
          baseY: ls.sillY,
          depth: 0.19,
          zStart: 0.05,
          bevel: 0.026,
          includeJambs: false,
        })
      );
      endWallGroup.add(new THREE.Mesh(outerArchivoltGeo, trimStoneMat));

      // Order 3: Projecting Carved Limestone Dripstone Hood-Moulding + Molded Label-Stops
      const hoodMouldGeo = track(
        createMonolithicApseArchSurround({
          cx: ls.cx,
          hwIn: ls.halfW + 0.28,
          apexIn: ls.apexY + 0.38,
          hwOut: ls.halfW + 0.38,
          apexOut: ls.apexY + 0.53,
          springY: ls.springY,
          baseY: ls.sillY,
          depth: 0.11,
          zStart: 0.20,
          bevel: 0.018,
          includeJambs: false,
        })
      );
      endWallGroup.add(new THREE.Mesh(hoodMouldGeo, trimStoneMat));

      const shaftH = ls.springY - ls.sillY;
      const outerJambGeo = track(new THREE.CylinderGeometry(0.105, 0.115, shaftH, 8));
      const jambBaseGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(0.26, 0.18, 0.24)));
      const jambCapGeo = track(
        applyMetricCylinderUvs(new THREE.CylinderGeometry(0.175, 0.105, 0.24, 8))
      );
      const labelStopGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(0.16, 0.14, 0.14)));

      for (const sgn of [-1, 1] as const) {
        const ox = ls.cx + sgn * (ls.halfW + 0.22);
        const outerJamb = new THREE.Mesh(outerJambGeo, flutedPierMat);
        outerJamb.position.set(ox, ls.sillY + shaftH * 0.5, 0.17);
        const jambBase = new THREE.Mesh(jambBaseGeo, trimStoneMat);
        jambBase.position.set(ox, ls.sillY + 0.09, 0.17);
        const jambCap = new THREE.Mesh(jambCapGeo, foliateCapitalMat);
        jambCap.position.set(ox, ls.springY - 0.04, 0.18);
        const labelStop = new THREE.Mesh(labelStopGeo, trimStoneMat);
        labelStop.position.set(ls.cx + sgn * (ls.halfW + 0.34), ls.springY + 0.02, 0.25);
        endWallGroup.add(outerJamb, jambBase, jambCap, labelStop);
      }

      // Real Great Hall Sculpted Gothic Gable Finial crowning each stained-glass lancet peak (`z = -34.8 + 0.23`)
      gothicFinialAnchors.push({
        x: ls.cx,
        y: ls.apexY + 0.48,
        z: -34.8 + 0.23,
        heightM: ls.idx === 0 ? 0.66 : 0.52,
        rotationY: 0,
        kind: 'subject-gable',
      });
    }
  }

  // Grand Overarching Monolithic Pointed Apse Relieving Arch unifying all 3 stained-glass lancets cleanly into the vault lunette!
  if (!fireTv.isFireTv) {
    const apseRelievingArchGeo = track(
      createMonolithicApseArchSurround({
        cx: 0,
        hwIn: 4.04,
        apexIn: 17.56,
        hwOut: 4.46,
        apexOut: 18.14,
        springY: 12.65,
        baseY: 7.72,
        depth: 0.22,
        zStart: 0.04,
        bevel: 0.028,
        includeJambs: false,
      })
    );
    endWallGroup.add(new THREE.Mesh(apseRelievingArchGeo, trimStoneMat));

    const apseArchShaftGeo = track(new THREE.CylinderGeometry(0.145, 0.16, 4.94, 8));
    const apseArchCapGeo = track(applyMetricCylinderUvs(new THREE.CylinderGeometry(0.26, 0.15, 0.34, 8)));
    for (const sgn of [-1, 1] as const) {
      const rx = sgn * 4.24;
      const rShaft = new THREE.Mesh(apseArchShaftGeo, flutedPierMat);
      rShaft.position.set(rx, 7.72 + 4.94 * 0.5, 0.16);
      const rCap = new THREE.Mesh(apseArchCapGeo, foliateCapitalMat);
      rCap.position.set(rx, 12.62, 0.17);
      endWallGroup.add(rShaft, rCap);
    }
  }

  // Subtle ethereal golden sun-mist glow kissing the upper apse lancets (matching the film's atmospheric light bloom)
  const apseGlowTex = track(createCandleHaloTexture());
  const apseGlowMat = track(
    new THREE.MeshBasicMaterial({
      map: apseGlowTex,
      color: 0xffe4aa,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const apseGlowPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(11.2, 11.4)), apseGlowMat);
  apseGlowPlane.position.set(0, 11.9, 0.38);
  apseGlowPlane.userData.dynamic = true;
  endWallGroup.add(apseGlowPlane);

  // Enrich the 3 elevated stained-glass lancets once `hall_apse_stained_glass.jpg` loads (crisp 1-to-1 triptych crop!)
  const apseImg = new Image();
  apseImg.crossOrigin = 'anonymous';
  apseImg.onload = () => {
    if (disposed) {
      apseImg.src = '';
      return;
    }
    const leanApse = useLiteMode || quality.isConstrainedVram;
    for (const entry of apseLancetMats) {
      const prevTex = entry.mat.map;
      const richTex = track(createApseTripletStainedGlassTexture(entry.idx, maxAniso, apseImg, leanApse));
      entry.mat.map = richTex;
      entry.mat.emissiveMap = richTex;
      entry.mat.needsUpdate = true;
      if (prevTex && prevTex !== richTex) {
        disposeTextureFully(prevTex);
      }
    }
    apseImg.src = '';
    requestRender();
  };
  apseImg.src = hallTextureUrls.farStainedGlassApse;

  // Sculpted 3D Gothic stone apse soaring pointed vault arch framing the far tri-lancet windows
  const apseFrameLeftCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-7.02, 13.15, 0.14),
    new THREE.Vector3(-4.15, 17.7, 0.14),
    new THREE.Vector3(0, 19.28, 0.14)
  );
  const apseFrameRightCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(7.02, 13.15, 0.14),
    new THREE.Vector3(4.15, 17.7, 0.14),
    new THREE.Vector3(0, 19.28, 0.14)
  );
  endWallGroup.add(
    new THREE.Mesh(
      track(applyMetricTubeUvs(new THREE.TubeGeometry(apseFrameLeftCurve, 15, 0.22, 7, false), apseFrameLeftCurve.getLength(), 0.22)),
      trimStoneMat
    ),
    new THREE.Mesh(
      track(applyMetricTubeUvs(new THREE.TubeGeometry(apseFrameRightCurve, 15, 0.22, 7, false), apseFrameRightCurve.getLength(), 0.22)),
      trimStoneMat
    )
  );

  const daisStep1Geo = track(applyMetricBoxUvs(new THREE.BoxGeometry(11.6, 0.22, 2.6)));
  const daisStep2Geo = track(applyMetricBoxUvs(new THREE.BoxGeometry(9.4, 0.22, 1.6)));
  const dais1 = new THREE.Mesh(daisStep1Geo, trimStoneMat);
  dais1.position.set(0, 0.11, 1.3);
  const dais2 = new THREE.Mesh(daisStep2Geo, trimStoneMat);
  dais2.position.set(0, 0.33, 0.8);
  endWallGroup.add(dais1, dais2);
  staticArchGroup.add(endWallGroup);

  // ── Grand Rear Cathedral Entrance Wall (`z = +3.60m`): Open Walk-Through Oak Doors, Sculpted Undercroft, 2nd-Level Mezzanine Backdrop & Two-Sided Rose Window ─
  const backWallGroup = new THREE.Group();
  backWallGroup.position.set(0, 0, 3.60);

  const backWallGeo = track(createCarvedBackEntranceWallGeometry(fireTv.isFireTv));
  const backWallMesh = new THREE.Mesh(backWallGeo, pierStoneMat);
  backWallMesh.position.set(0, 0, 0);
  backWallGroup.add(backWallMesh);

  // Flanking jamb plinths outside the open `|x| <= 1.96m` cathedral doorway (center floor stays flush & walkable!)
  const doorPlinthFlankGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(0.84, 0.24, 0.56)));
  for (const sgn of [-1, 1] as const) {
    const flankPlinth = new THREE.Mesh(doorPlinthFlankGeo, trimStoneMat);
    flankPlinth.position.set(sgn * 2.38, 0.12, -0.18);
    backWallGroup.add(flankPlinth);
  }

  // Molded limestone dado flanking the oak entrance doors (`|x| = 2.26..7.30m`, zero bar crossing the doors!).
  // On the East entrance wall (`+X`), split `backDadoRight` cleanly into `[2.26..3.18]` and `[5.42..7.30]`
  // (`20mm` clearance per side around the `2.20m` Great Hall Progress Scoreboard bay `X = 3.20..5.40m`),
  // while leaving the West dado, Mezzanine cornice (`y = 8.42m`), & Mezzanine dado (`y = 9.48m`) intact!
  const backDadoFlankGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(5.04, 0.16, 0.28)));
  const backDadoLeft = new THREE.Mesh(backDadoFlankGeo, trimStoneMat);
  backDadoLeft.position.set(-4.78, 1.48, -0.12);
  const dadoInnerMinX = 2.26;
  const dadoInnerMaxX = GREAT_HALL_SCOREBOARD_SPEC.dadoSplitLeftMaxX; // 3.18m
  const dadoOuterMinX = GREAT_HALL_SCOREBOARD_SPEC.dadoSplitRightMinX; // 5.42m
  const dadoOuterMaxX = 7.30;
  const backDadoRightInner = new THREE.Mesh(
    track(applyMetricBoxUvs(new THREE.BoxGeometry(dadoInnerMaxX - dadoInnerMinX, 0.16, 0.28))),
    trimStoneMat
  );
  backDadoRightInner.name = 'BackDadoRightInner';
  backDadoRightInner.position.set((dadoInnerMinX + dadoInnerMaxX) * 0.5, 1.48, -0.12);
  const backDadoRightOuter = new THREE.Mesh(
    track(applyMetricBoxUvs(new THREE.BoxGeometry(dadoOuterMaxX - dadoOuterMinX, 0.16, 0.28))),
    trimStoneMat
  );
  backDadoRightOuter.name = 'BackDadoRightOuter';
  backDadoRightOuter.position.set((dadoOuterMinX + dadoOuterMaxX) * 0.5, 1.48, -0.12);
  const scoreboardBayAnchor = new THREE.Object3D();
  scoreboardBayAnchor.name = 'GreatHallScoreboardBayAnchor';
  scoreboardBayAnchor.userData.dynamic = true;
  scoreboardBayAnchor.position.set(
    GREAT_HALL_SCOREBOARD_SPEC.rearFloorPivot[0],
    GREAT_HALL_SCOREBOARD_SPEC.rearFloorPivot[1],
    GREAT_HALL_SCOREBOARD_SPEC.rearFloorPivot[2]
  );
  scene.add(scoreboardBayAnchor);
  const backMezzanineCornice = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(14.6, 0.20, 0.32))), trimStoneMat);
  backMezzanineCornice.position.set(0, CATHEDRAL_GALLERY_FLOOR_Y + 0.02, -0.14);
  // Flanking mezzanine dado rails (`|x| = 2.40..7.16m`) — split cleanly outside the 3 central Rose Window blind arches so zero horizontal bar slices across them!
  const backMezzanineDadoFlankGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(4.76, 0.14, 0.22)));
  const backMezzanineDadoLeft = new THREE.Mesh(backMezzanineDadoFlankGeo, trimStoneMat);
  backMezzanineDadoLeft.position.set(-4.78, CATHEDRAL_GALLERY_FLOOR_Y + 1.06, -0.10);
  const backMezzanineDadoRight = new THREE.Mesh(backMezzanineDadoFlankGeo, trimStoneMat);
  backMezzanineDadoRight.position.set(4.78, CATHEDRAL_GALLERY_FLOOR_Y + 1.06, -0.10);
  backWallGroup.add(
    backDadoLeft,
    backDadoRightInner,
    backDadoRightOuter,
    backMezzanineCornice,
    backMezzanineDadoLeft,
    backMezzanineDadoRight
  );

  const backFlankGroup = new THREE.Group();
  backFlankGroup.rotation.y = Math.PI;
  // Lower rear wall flanking sculpted cusped-trefoil blind arches (`y = 1.54..6.45m`).
  // Because `backFlankGroup.rotation.y = Math.PI`, positive local `cx = +3.62, +4.98` maps to the West flank
  // (`world X = -3.62, -4.98`, preserved), whereas omitting local `-3.62, -4.98` clears the East-flank
  // Great Hall Progress Scoreboard bay (`world X = +3.20..+5.40, Z = 3.525`) down to clean bare ashlar!
  for (const bx of [3.62, 4.98]) {
    addSculptedBlindArch(backFlankGroup, {
      cx: bx,
      halfW: 0.50,
      baseY: 1.54,
      springY: 5.05,
      apexY: 6.42,
      zFront: 0.08,
    });
  }
  // Sculpted Monolithic Extruded Twin-Trefoil & Quatrefoil Stone Tympanum above the Oak Entrance Doors
  addSculptedBlindArch(backFlankGroup, {
    cx: 0,
    halfW: 2.04,
    baseY: 5.08,
    springY: 5.56,
    apexY: 7.22,
    zFront: 0.08,
    twinLights: true,
  });
  // 2nd-Level Mezzanine Balcony Rear Wall Sculpted Blind Arcade flanking & directly beneath the Rose Window!
  // Uses sleek `frameDepth: 0.095` at `zFront: 0.04` so proud jamb shafts & foliate capitals stay >= 0.72m clear of Odysseus's SunStaff!
  for (const sgn of [-1, 1] as const) {
    for (const bx of [4.22, 5.62]) {
      addSculptedBlindArch(backFlankGroup, {
        cx: sgn * bx,
        halfW: 0.52,
        baseY: CATHEDRAL_GALLERY_FLOOR_Y + 1.12,
        springY: 12.25,
        apexY: 13.55,
        zFront: 0.04,
        frameDepth: 0.095,
      });
    }
  }
  for (const bx of [-1.62, 0, 1.62]) {
    addSculptedBlindArch(backFlankGroup, {
      cx: bx,
      halfW: 0.58,
      baseY: CATHEDRAL_GALLERY_FLOOR_Y + 0.14,
      springY: 10.22,
      apexY: 11.12,
      zFront: 0.04,
      frameDepth: 0.095,
    });
  }
  backWallGroup.add(backFlankGroup);

  // Museum-Grade Two-Sided Hinged Great Hall Cathedral Oak Entrance Doors (`width = 3.92m`, `y = 0.04..4.91m`):
  // Outer-jamb-pivoted leaves (`userData.dynamic = true` so active Left leaf swings cleanly outward `+Z` into courtyard porch!)
  const oakEntranceDoors = createGreatHallOakEntranceDoorGeometries(fireTv.isFireTv);
  let leftEntranceDoorGroup: THREE.Group | null = null;
  let rightEntranceDoorGroup: THREE.Group | null = null;
  for (const [name, leaf, pivot] of [
    ['GreatHallEntranceDoorLeft', oakEntranceDoors.leftLeaf, oakEntranceDoors.leftHingePivot],
    ['GreatHallEntranceDoorRight', oakEntranceDoors.rightLeaf, oakEntranceDoors.rightHingePivot],
  ] as const) {
    track(leaf.oakGeo);
    track(leaf.oakTrimGeo);
    track(leaf.ironGeo);
    track(leaf.brassGeo);
    const doorGroup = new THREE.Group();
    doorGroup.name = name;
    doorGroup.userData.dynamic = true;
    doorGroup.position.set(pivot.x, pivot.y, pivot.z);
    for (const m of [
      new THREE.Mesh(leaf.oakGeo, englishOakMat),
      new THREE.Mesh(leaf.oakTrimGeo, englishOakTrimMat),
      new THREE.Mesh(leaf.ironGeo, doorForgedIronMat),
      new THREE.Mesh(leaf.brassGeo, antiqueBrassMat),
    ]) {
      m.userData.dynamic = true;
      doorGroup.add(m);
    }
    if (name === 'GreatHallEntranceDoorLeft') {
      leftEntranceDoorGroup = doorGroup;
    } else if (name === 'GreatHallEntranceDoorRight') {
      rightEntranceDoorGroup = doorGroup;
    }
    backWallGroup.add(doorGroup);
  }

  for (const sideSign of [-1, 1] as const) {
    const stoneJamb = new THREE.Mesh(track(new THREE.CylinderGeometry(0.20, 0.23, 4.82, 10)), flutedPierMat);
    stoneJamb.position.set(sideSign * 2.16, 2.52, -0.16);
    const stoneJambCap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.21, 0.34, 10)), foliateCapitalMat);
    stoneJambCap.position.set(sideSign * 2.16, 5.02, -0.16);
    backWallGroup.add(stoneJamb, stoneJambCap);

    // Ornate Gothic wall sconces flanking the Rose Window on the Mezzanine Balcony (centered cleanly between blind arches & flush on rear wall face `z = -0.075`)!
    addGothicWallSconce({
      parent: backWallGroup,
      lx: sideSign * 2.95,
      ly: 10.62,
      lz: -0.077,
      localInwardX: 0,
      localInwardZ: -1,
      worldX: sideSign * 2.95,
      worldY: 10.62,
      worldZ: 3.523,
      worldInwardX: 0,
      worldInwardZ: -1,
      flameScale: 0.92,
      haloSize: 0.88,
    });
  }
  const doorTransom = new THREE.Mesh(track(applyMetricBoxUvs(new THREE.BoxGeometry(4.56, 0.22, 0.32))), trimStoneMat);
  doorTransom.position.set(0, 5.02, -0.17);
  backWallGroup.add(doorTransom);

  for (const sgn of [-1, 1] as const) {
    const portalArch2 = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sgn * 2.38, 5.12, -0.22),
      new THREE.Vector3(sgn * 1.68, 6.70, -0.22),
      new THREE.Vector3(0, 7.46, -0.22)
    );
    backWallGroup.add(
      new THREE.Mesh(
        track(applyMetricTubeUvs(new THREE.TubeGeometry(portalArch2, 14, 0.12, 7, false), portalArch2.getLength(), 0.12)),
        trimStoneMat
      )
    );
  }

  // Authentic Museum-Grade High-Gothic Cathedral Rose Window (`y = 14.45m`, `r = 2.72m`)
  // Framed by a deep 3-order stepped carved limestone circular embrasure + soaring pointed relieving arch!
  const ROSE_Y = 14.45;
  const ROSE_R = 2.72;
  const roseGlass = new THREE.Mesh(
    track(new THREE.CircleGeometry(ROSE_R, fireTv.isFireTv ? 28 : 48)),
    roseWindowGlassMat
  );
  roseGlass.rotation.y = Math.PI;
  roseGlass.position.set(0, ROSE_Y, 0.20);
  roseGlass.userData.dynamic = true;

  const roseEmbrasure1 = new THREE.Mesh(
    track(
      applyMetricTubeUvs(
        new THREE.TorusGeometry(ROSE_R + 0.04, 0.13, 10, fireTv.isFireTv ? 28 : 44),
        2 * Math.PI * (ROSE_R + 0.04),
        0.13
      )
    ),
    trimStoneMat
  );
  roseEmbrasure1.position.set(0, ROSE_Y, -0.15);
  const roseEmbrasure2 = new THREE.Mesh(
    track(new THREE.TorusGeometry(ROSE_R + 0.23, 0.15, 10, fireTv.isFireTv ? 28 : 44)),
    flutedPierMat
  );
  roseEmbrasure2.position.set(0, ROSE_Y, -0.22);
  const roseEmbrasure3 = new THREE.Mesh(
    track(
      applyMetricTubeUvs(
        new THREE.TorusGeometry(ROSE_R + 0.44, 0.13, 10, fireTv.isFireTv ? 28 : 44),
        2 * Math.PI * (ROSE_R + 0.44),
        0.13
      )
    ),
    trimStoneMat
  );
  roseEmbrasure3.position.set(0, ROSE_Y, -0.29);
  backWallGroup.add(roseGlass, roseEmbrasure1, roseEmbrasure2, roseEmbrasure3);

  // Soaring pointed Gothic stone relieving arch framing the Rose Window seamlessly up into the 19.35m vault
  for (const sgn of [-1, 1] as const) {
    const roseReliefArch = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sgn * 3.45, ROSE_Y - 0.15, -0.24),
      new THREE.Vector3(sgn * 2.72, 17.65, -0.24),
      new THREE.Vector3(0, 18.78, -0.24)
    );
    backWallGroup.add(
      new THREE.Mesh(
        track(applyMetricTubeUvs(new THREE.TubeGeometry(roseReliefArch, 16, 0.16, 7, false), roseReliefArch.getLength(), 0.16)),
        trimStoneMat
      )
    );
    const backVaultRib = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(sgn * 7.02, 13.15, -0.16),
      new THREE.Vector3(sgn * 4.15, 17.7, -0.16),
      new THREE.Vector3(0, 19.28, -0.16)
    );
    backWallGroup.add(
      new THREE.Mesh(
        track(applyMetricTubeUvs(new THREE.TubeGeometry(backVaultRib, 15, 0.22, 7, false), backVaultRib.getLength(), 0.22)),
        trimStoneMat
      )
    );
  }

  // Load museum-grade Notre-Dame/Chartres `hall_rose_window.jpg` with pixel-accurate HSV-saturation emissive mask
  // so ONLY jewel-toned stained glass petals emit sunlit glow while carved stone bar-tracery shades like real limestone!
  if (hallTextureUrls.roseWindowStainedGlass) {
    const roseImg = new Image();
    roseImg.crossOrigin = 'anonymous';
    roseImg.onload = () => {
      if (disposed) {
        roseImg.src = '';
        return;
      }
      const dim = quality.roseWindowSize;
      const sw = roseImg.naturalWidth || roseImg.width || dim;
      const sh = roseImg.naturalHeight || roseImg.height || dim;
      const padX = Math.round(sw * 0.025);
      const padY = Math.round(sh * 0.025);
      const cropW = Math.max(64, sw - padX * 2);
      const cropH = Math.max(64, sh - padY * 2);

      const albCanvas = document.createElement('canvas');
      albCanvas.width = dim;
      albCanvas.height = dim;
      const albCtx = albCanvas.getContext('2d');

      const emCanvas = document.createElement('canvas');
      emCanvas.width = dim;
      emCanvas.height = dim;
      const emCtx = emCanvas.getContext('2d');

      const bmpCanvas = document.createElement('canvas');
      bmpCanvas.width = dim;
      bmpCanvas.height = dim;
      const bmpCtx = bmpCanvas.getContext('2d');

      if (albCtx && emCtx && bmpCtx) {
        albCtx.drawImage(roseImg, padX, padY, cropW, cropH, 0, 0, dim, dim);
        const srcData = albCtx.getImageData(0, 0, dim, dim);
        const albOut = albCtx.createImageData(dim, dim);
        const emOut = emCtx.createImageData(dim, dim);
        const bmpOut = bmpCtx.createImageData(dim, dim);
        const sd = srcData.data;
        const ad = albOut.data;
        const ed = emOut.data;
        const bd = bmpOut.data;
        const half = dim * 0.5;

        for (let py = 0; py < dim; py++) {
          const dy = (py - half) / half;
          for (let px = 0; px < dim; px++) {
            const dx = (px - half) / half;
            const rNorm = Math.hypot(dx, dy);
            const idx = (py * dim + px) * 4;
            const r = sd[idx];
            const g = sd[idx + 1];
            const b = sd[idx + 2];
            const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
            const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
            const sat = maxC > 10 ? (maxC - minC) / maxC : 0;
            const lum = r * 0.299 + g * 0.587 + b * 0.114;

            // Smooth HSV-saturation glass mask: grey carved limestone tracery (`sat <= 0.21`) stays 0 emissive;
            // cobalt sapphire, ruby crimson, emerald, & warm amber glass (`sat >= 0.28`) emits vivid cathedral glow!
            const radialGate = rNorm < 0.92 ? 1 : Math.max(0, 1 - (rNorm - 0.92) / 0.06);
            const rawGlass = Math.max(0, Math.min(1, (sat - 0.21) / 0.25));
            const warmGoldBoost = lum > 155 && r > b + 24 ? 0.55 : 0;
            const glass01 = Math.min(1, Math.pow(Math.max(rawGlass, warmGoldBoost), 1.12)) * radialGate;

            // Albedo: brighten weathered grey limestone tracery gently to harmonize with our cathedral limestone walls
            const stoneLift = 1.18 * (1 - glass01) + 0.92 * glass01;
            ad[idx] = Math.min(255, Math.round(r * stoneLift));
            ad[idx + 1] = Math.min(255, Math.round(g * stoneLift));
            ad[idx + 2] = Math.min(255, Math.round(b * stoneLift));
            ad[idx + 3] = 255;

            // Emissive: strictly jewel-toned stained glass petals (stone tracery ribs & lead cames stay pure 0!)
            const emBoost = glass01 * 1.25;
            ed[idx] = Math.min(255, Math.round(r * emBoost));
            ed[idx + 1] = Math.min(255, Math.round(g * emBoost));
            ed[idx + 2] = Math.min(255, Math.round(b * emBoost));
            ed[idx + 3] = 255;

            // Bump: carved limestone tracery stands proud (`high`), recessed stained glass panes sit deeper (`low`)
            const bumpVal = Math.min(255, Math.max(0, Math.round(lum * (1.15 - glass01 * 0.65))));
            bd[idx] = bumpVal;
            bd[idx + 1] = bumpVal;
            bd[idx + 2] = bumpVal;
            bd[idx + 3] = 255;
          }
        }
        albCtx.putImageData(albOut, 0, 0);
        emCtx.putImageData(emOut, 0, 0);
        bmpCtx.putImageData(bmpOut, 0, 0);

        const albTex = new THREE.CanvasTexture(albCanvas);
        albTex.colorSpace = THREE.SRGBColorSpace;
        albTex.anisotropy = maxAniso;
        track(albTex);

        const emTex = new THREE.CanvasTexture(emCanvas);
        emTex.colorSpace = THREE.SRGBColorSpace;
        emTex.anisotropy = maxAniso;
        track(emTex);

        const prevRoseTex = roseWindowGlassMat.map;
        roseWindowGlassMat.map = albTex;
        let usedBmp = false;
        if (roseWindowGlassMat instanceof THREE.MeshStandardMaterial) {
          roseWindowGlassMat.emissiveMap = emTex;
          if (useMicroDetailMaps && !quality.isConstrainedVram) {
            const bmpTex = new THREE.CanvasTexture(bmpCanvas);
            bmpTex.anisotropy = maxAniso;
            track(bmpTex);
            roseWindowGlassMat.bumpMap = bmpTex;
            roseWindowGlassMat.bumpScale = 0.056;
            usedBmp = true;
          }
        }
        if (!usedBmp) {
          bmpCanvas.width = 0;
          bmpCanvas.height = 0;
        }
        if (prevRoseTex && prevRoseTex !== albTex) {
          disposeTextureFully(prevRoseTex);
        }
        roseWindowGlassMat.needsUpdate = true;
      } else {
        albCanvas.width = 0;
        albCanvas.height = 0;
        emCanvas.width = 0;
        emCanvas.height = 0;
        bmpCanvas.width = 0;
        bmpCanvas.height = 0;
      }
      roseImg.src = '';
      requestRender();
    };
    roseImg.src = hallTextureUrls.roseWindowStainedGlass;
  }

  staticArchGroup.add(backWallGroup);

  // ── 3. Bundled High-Gothic Clustered Column Piers, Cross-Vault Clerestory Lunettes & Sunbeams ─
  // Tightly bundled vertical limestone shafts descend directly into compact 2-tier moulded octagonal
  // Gothic shaft bases (`|x_inner| ≈ 6.80m` — ZERO protruding cone stumps!), keeping all 8 archways
  // and cyan holographic icons 100% unoccluded down the entire nave.
  const pierZPositions = HALL_PIER_Z_POSITIONS;
  const clusteredPierGeos = createClusteredGothicPierGeometries(fireTv.isFireTv);
  track(clusteredPierGeos.flutedShaftsGeo);
  track(clusteredPierGeos.mouldedTrimGeo);
  track(clusteredPierGeos.foliateCapsGeo);
  const rearCornerRespondGeos = createRearCornerRespondPierGeometries(fireTv.isFireTv);
  track(rearCornerRespondGeos.flutedShaftsGeo);
  track(rearCornerRespondGeos.mouldedTrimGeo);
  track(rearCornerRespondGeos.foliateCapsGeo);

  const ribCurveLeft = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-7.02, 13.15, 0),
    new THREE.Vector3(-4.15, 17.72, 0),
    new THREE.Vector3(0, 19.29, 0)
  );
  const ribCurveRight = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(7.02, 13.15, 0),
    new THREE.Vector3(4.15, 17.72, 0),
    new THREE.Vector3(0, 19.29, 0)
  );
  const ribLeftGeo = track(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(ribCurveLeft, fireTv.isFireTv ? 9 : 16, 0.19, fireTv.isFireTv ? 5 : 7, false),
      ribCurveLeft.getLength(),
      0.19
    )
  );
  const ribRightGeo = track(
    applyMetricTubeUvs(
      new THREE.TubeGeometry(ribCurveRight, fireTv.isFireTv ? 9 : 16, 0.19, fireTv.isFireTv ? 5 : 7, false),
      ribCurveRight.getLength(),
      0.19
    )
  );
  const bossGeo = track(new THREE.CylinderGeometry(0.34, 0.34, 0.18, 10));

  const PIER_ARCADE_X = 7.20;
  for (const pz of pierZPositions) {
    const activePierGeos = pz > 2.5 ? rearCornerRespondGeos : clusteredPierGeos;
    for (const sideSign of [-1, 1] as const) {
      const pierGroup = new THREE.Group();
      pierGroup.position.set(sideSign * PIER_ARCADE_X, 0, pz);
      // Orient local `+X` strictly inward toward the nave (`x_world = 0`)
      pierGroup.rotation.y = sideSign === -1 ? 0 : Math.PI;
      const inwardDir = -sideSign;

      const bundledShaftsMesh = new THREE.Mesh(activePierGeos.flutedShaftsGeo, flutedPierMat);
      const mouldedBasesCapsMesh = new THREE.Mesh(activePierGeos.mouldedTrimGeo, trimStoneMat);
      const foliateCapsMesh = new THREE.Mesh(activePierGeos.foliateCapsGeo, foliateCapitalMat);
      pierGroup.add(bundledShaftsMesh, mouldedBasesCapsMesh, foliateCapsMesh);

      // Ornate Gothic wall sconce seated cleanly proud of each clustered nave pier's central fluted shaft (`apex = 0.603m`)
      // using the contoured dark-bronze rear column saddle so neither the plaque center buries nor the side edges float!
      if (pz < 2.5) {
        addGothicWallSconce({
          parent: pierGroup,
          lx: 0.604,
          ly: 3.62,
          lz: 0,
          localInwardX: 1,
          localInwardZ: 0,
          worldX: sideSign * PIER_ARCADE_X + inwardDir * 0.604,
          worldY: 3.62,
          worldZ: pz,
          worldInwardX: inwardDir,
          worldInwardZ: 0,
          flameScale: 0.94,
          haloSize: 0.90,
          curvedColumnMount: true,
        });
      }

      staticArchGroup.add(pierGroup);
    }

    const archSpan = new THREE.Group();
    archSpan.position.set(0, 0, pz);
    archSpan.add(new THREE.Mesh(ribLeftGeo, trimStoneMat));
    archSpan.add(new THREE.Mesh(ribRightGeo, trimStoneMat));
    const boss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    boss.position.set(0, 19.23, 0);
    archSpan.add(boss);
    staticArchGroup.add(archSpan);
  }

  const bayCentersZ = [-11.4, -17.8, -24.2, -30.6];

  // Helper: build classic High-Gothic quadripartite diagonal X-groin ribs for any bay half-span
  const buildBayDiagRibs = (halfSpanZ: number): THREE.BufferGeometry[] =>
    ([-1, 1] as const).flatMap((sx) =>
      ([-1, 1] as const).map((sz) => {
        const mainDiag = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(sx * 7.02, 13.15, sz * halfSpanZ),
          new THREE.Vector3(sx * 3.7, 17.68, sz * (halfSpanZ * 0.5)),
          new THREE.Vector3(0, 19.27, 0)
        );
        return track(
          applyMetricTubeUvs(
            new THREE.TubeGeometry(
              mainDiag,
              fireTv.isFireTv ? 8 : 14,
              0.145,
              fireTv.isFireTv ? 5 : 6,
              false
            ),
            mainDiag.getLength(),
            0.145
          )
        );
      })
    );

  const diagRibGeos = buildBayDiagRibs(3.2);

  // High Cross-Vault Clerestory Lunette glass (`y = 13.42..15.96m`)
  const clerestoryGlassGeos = CLERESTORY_LANCET_SPECS.map((spec) =>
    track(createNormalizedPointedGlassGeo(spec, 0.62, 0.72, fireTv.isFireTv ? 8 : 12))
  );

  // 16 Subject-Matched Backlit Stained-Glass Scholar Windows along the 2nd-Level Side Galleries (`2048x2048` 4×2 atlases):
  //   Left Gallery (`sideSign = -1`):  Bay 0 Big History (Galileo, Darwin) · Bay 1 Chemistry (Mendeleev, Curie)
  //                                    Bay 2 ElecEng (Faraday, Maxwell)   · Bay 3 CS (Ada Lovelace, Alan Turing)
  //   Right Gallery (`sideSign = +1`): Bay 0 Biology (Franklin, Watson & Crick) · Bay 1 Physics (Einstein, Bohr)
  //                                    Bay 2 CompEng (Shannon, von Neumann)     · Bay 3 Math (Newton, Leibniz)
  const createScholarWindowAtlasGlassGeo = (
    spec: { cx: number; halfW: number; baseY: number; springY: number; apexY: number },
    slotIdx: number,
    curveSegments = 16
  ): THREE.ShapeGeometry => {
    const padRim = 0.014;
    const shape = new THREE.Shape();
    traceScholarLancetOpeningPath(shape, {
      cx: spec.cx,
      halfW: spec.halfW + padRim,
      baseY: spec.baseY - padRim,
      springY: spec.springY,
      apexY: spec.apexY + padRim,
    });
    const geo = new THREE.ShapeGeometry(shape, curveSegments);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    const invW = 1 / (spec.halfW * 2);
    const invH = 1 / (spec.apexY - spec.baseY);
    const col = slotIdx % 4;
    const rowFromBot = 1 - Math.floor(slotIdx / 4);
    const padU = 2.5 / 2048;
    const padV = 2.5 / 2048;
    const uMin = col * 0.25 + padU;
    const uSpan = 0.25 - padU * 2;
    const vMin = rowFromBot * 0.5 + padV;
    const vSpan = 0.5 - padV * 2;
    for (let vi = 0; vi < pos.count; vi++) {
      const uLocal = Math.min(1, Math.max(0, (pos.getX(vi) - (spec.cx - spec.halfW)) * invW));
      const vLocal = Math.min(1, Math.max(0, (pos.getY(vi) - spec.baseY) * invH));
      uv.setXY(vi, uMin + uLocal * uSpan, vMin + vLocal * vSpan);
    }
    uv.needsUpdate = true;
    return geo;
  };

  const makeScholarAtlasGlassMat = () =>
    track(
      new THREE.MeshStandardMaterial({
        color: 0x16120e,
        map: clerestoryGlassTex,
        emissive: 0xfff5e4,
        emissiveMap: clerestoryGlassTex,
        emissiveIntensity: 0.94,
        roughness: 0.22,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })
    );
  const leftScholarGlassMat = makeScholarAtlasGlassMat();
  const rightScholarGlassMat = makeScholarAtlasGlassMat();

  const loadScholarAtlasIntoMat = (url: string | undefined, targetMat: THREE.MeshStandardMaterial) => {
    if (!url) return;
    const sImg = new Image();
    sImg.crossOrigin = 'anonymous';
    sImg.onload = () => {
      if (disposed) {
        sImg.src = '';
        return;
      }
      const atlasDim = quality.scholarAtlasSize;
      const c = document.createElement('canvas');
      c.width = atlasDim;
      c.height = atlasDim;
      const cx = c.getContext('2d');
      if (cx) {
        cx.imageSmoothingEnabled = true;
        cx.imageSmoothingQuality = fireTv.isFireTv ? 'medium' : 'high';
        cx.drawImage(sImg, 0, 0, atlasDim, atlasDim);
      }
      sImg.src = '';
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      if (fireTv.isFireTv) {
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
      }
      track(tex);
      targetMat.map = tex;
      targetMat.emissiveMap = tex;
      targetMat.needsUpdate = true;
      requestRender();
    };
    sImg.src = url;
  };
  loadScholarAtlasIntoMat(hallTextureUrls.scholarWindowsLeft, leftScholarGlassMat);
  loadScholarAtlasIntoMat(hallTextureUrls.scholarWindowsRight, rightScholarGlassMat);

  const sunbeamTex = track(createFeatheredSunbeamTexture());
  const upperSunbeamGeo = track(new THREE.PlaneGeometry(4.8, 17.2));
  const gallerySunbeamGeo = track(new THREE.PlaneGeometry(4.2, 12.6));
  const upperSunbeamMat = track(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.145,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const gallerySunbeamMat = track(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      transparent: true,
      opacity: 0.155,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const coolGalleryMistBeamMat = track(
    new THREE.MeshBasicMaterial({
      map: sunbeamTex,
      color: 0xdbe6f5,
      transparent: true,
      opacity: 0.075,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  for (let bayIdx = 0; bayIdx < bayCentersZ.length; bayIdx++) {
    const bz = bayCentersZ[bayIdx];
    const xRibGroup = new THREE.Group();
    xRibGroup.position.set(0, 0, bz);
    for (const dGeo of diagRibGeos) {
      xRibGroup.add(new THREE.Mesh(dGeo, trimStoneMat));
    }
    const centerBoss = new THREE.Mesh(bossGeo, antiqueBrassMat);
    centerBoss.position.set(0, 19.23, 0);
    xRibGroup.add(centerBoss);
    staticArchGroup.add(xRibGroup);

    for (const sideSign of [-1, 1] as const) {
      const glassMat = sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
      const scholarMat = sideSign === 1 ? rightScholarGlassMat : leftScholarGlassMat;
      const bayRotY = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;

      // 1. High Cross-Vault Clerestory Triplet Glass (`|x| = 7.36m`, recessed cleanly inside the `0.48m` stone lunette cutouts)
      const bayGlassGroup = new THREE.Group();
      bayGlassGroup.position.set(sideSign * 7.36, 0, bz);
      bayGlassGroup.rotation.y = bayRotY;
      for (const cg of clerestoryGlassGeos) {
        bayGlassGroup.add(new THREE.Mesh(cg, glassMat));
      }
      staticArchGroup.add(bayGlassGroup);

      // 2. Backlit 1:2 Scholar Stained-Glass Twin Lancets (`|x| = 12.04m`, recessed cleanly inside stone embrasures!)
      const outerGalGlassGroup = new THREE.Group();
      outerGalGlassGroup.position.set(sideSign * 12.04, 0, bz);
      outerGalGlassGroup.rotation.y = bayRotY;
      for (let wIdx = 0; wIdx < OUTER_GALLERY_WINDOW_SPECS.length; wIdx++) {
        const slotIdx = bayIdx * 2 + wIdx;
        const sgGeo = track(
          createScholarWindowAtlasGlassGeo(
            OUTER_GALLERY_WINDOW_SPECS[wIdx],
            slotIdx,
            fireTv.isFireTv ? 10 : 18
          )
        );
        outerGalGlassGroup.add(new THREE.Mesh(sgGeo, scholarMat));
      }
      staticArchGroup.add(outerGalGlassGroup);

      // 3. Crossed volumetric misty sunbeam shafts streaming through the high clerestories & open 2nd-level galleries!
      if (sideSign === 1) {
        for (const yaw of [0.08, 0.72]) {
          if (fireTv.isFireTv && yaw > 0.4) continue;
          const upperBeam = new THREE.Mesh(upperSunbeamGeo, upperSunbeamMat);
          upperBeam.position.set(3.15, 11.35, bz);
          upperBeam.rotation.z = 0.52;
          upperBeam.rotation.y = yaw;
          upperBeam.userData.dynamic = true;
          staticArchGroup.add(upperBeam);

          const galBeam = new THREE.Mesh(gallerySunbeamGeo, gallerySunbeamMat);
          galBeam.position.set(4.95, 8.75, bz);
          galBeam.rotation.z = 0.62;
          galBeam.rotation.y = yaw;
          galBeam.userData.dynamic = true;
          staticArchGroup.add(galBeam);
        }
      } else if (!fireTv.isFireTv) {
        const leftMistBeam = new THREE.Mesh(gallerySunbeamGeo, coolGalleryMistBeamMat);
        leftMistBeam.position.set(-5.15, 8.85, bz);
        leftMistBeam.rotation.z = -0.60;
        leftMistBeam.rotation.y = -0.14;
        leftMistBeam.userData.dynamic = true;
        staticArchGroup.add(leftMistBeam);
      }
    }
  }

  // Seal the far-apse end (`z = -33.82m`) of both widened walkable 2nd-level side galleries with sculpted Gothic blind panels!
  const apseGalleryEndSealGeo = track(applyMetricBoxUvs(new THREE.BoxGeometry(4.66, 4.98, 0.24)));
  for (const sideSign of [-1, 1] as const) {
    const endSeal = new THREE.Mesh(apseGalleryEndSealGeo, darkGalleryRecessMat);
    endSeal.position.set(sideSign * 9.67, 10.74, -33.82);
    staticArchGroup.add(endSeal);

    const endBlindGroup = new THREE.Group();
    endBlindGroup.position.set(sideSign * 9.67, 0, -33.70);
    addSculptedBlindArch(endBlindGroup, {
      cx: 0,
      halfW: 1.18,
      baseY: CATHEDRAL_GALLERY_FLOOR_Y + 0.08,
      springY: 10.75,
      apexY: 12.22,
      zFront: 0.01,
      twinLights: true,
    });
    staticArchGroup.add(endBlindGroup);
  }

  // ── Twin Symmetrical Grand Gothic Stone Stairways (`z = -8.20..+3.60m`) & Grand Rear Rose Window Mezzanine Balcony (`y = 8.40m`) ─
  {
    const stairMez = createVestibuleStairwayAndMezzanineGeometries(fireTv.isFireTv);
    track(stairMez.pierStoneGeo);
    track(stairMez.trimStoneGeo);
    track(stairMez.foliateCapGeo);
    track(stairMez.flagstoneFloorGeo);
    track(stairMez.wornStairTreadGeo);
    track(stairMez.galleryInteriorGeo);
    track(stairMez.brassGeo);
    track(stairMez.ironGeo);
    track(stairMez.waxGeo);
    track(stairMez.flameGeo);

    // Dedicated centuries-worn dressed limestone stair tread PBR material (satin-polished center trough vs matte chiseled edges)
    const wornStairPbr = createWornStairLimestoneTextures(
      quality.wornStairTexSize,
      maxAniso
    );
    let wornStairMat: THREE.Material = upperFlagstoneMat;
    if (wornStairPbr) {
      track(wornStairPbr.colorMap);
      if (useLiteMode) {
        disposeTextureFully(wornStairPbr.roughnessMap);
        disposeTextureFully(wornStairPbr.bumpMap);
      } else {
        track(wornStairPbr.roughnessMap);
        track(wornStairPbr.bumpMap);
      }
      wornStairMat = track(
        makeHallSurfaceMat({
          color: 0xd0cbc0,
          fireTvColor: 0xd8d3c8,
          map: wornStairPbr.colorMap,
          roughnessMap: useLiteMode ? null : wornStairPbr.roughnessMap,
          bumpMap: useLiteMode || !useMicroDetailMaps ? null : wornStairPbr.bumpMap,
          bumpScale: 0.058,
          roughness: 1.0,
          metalness: 0.02,
          envMapIntensity: 1.05,
        })
      );
    }

    const stairFloorMesh = new THREE.Mesh(stairMez.flagstoneFloorGeo, upperFlagstoneMat);
    stairFloorMesh.receiveShadow = !isSoftwareVisuals;
    const wornStairsMesh = new THREE.Mesh(stairMez.wornStairTreadGeo, wornStairMat);
    wornStairsMesh.name = 'GreatHallWornStoneStairTreads';
    wornStairsMesh.receiveShadow = !isSoftwareVisuals;
    staticArchGroup.add(
      new THREE.Mesh(stairMez.pierStoneGeo, pierStoneMat),
      new THREE.Mesh(stairMez.trimStoneGeo, trimStoneMat),
      new THREE.Mesh(stairMez.foliateCapGeo, foliateCapitalMat),
      stairFloorMesh,
      wornStairsMesh,
      new THREE.Mesh(stairMez.galleryInteriorGeo, darkGalleryRecessMat),
      new THREE.Mesh(stairMez.brassGeo, antiqueBrassMat),
      new THREE.Mesh(stairMez.ironGeo, wroughtIronMat),
      new THREE.Mesh(stairMez.waxGeo, beeswaxMat)
    );

    // Subtle generational U-turn foot-wear patina overlays flush on both Left & Right sunlit Mid-Landings (`y = 4.205m`)
    const midWearPbr = createMidLandingWearOverlayTexture(
      quality.midLandingWearSize,
      maxAniso
    );
    if (midWearPbr) {
      track(midWearPbr.colorMap);
      if (fireTv.isFireTv) {
        disposeTextureFully(midWearPbr.roughnessMap);
      } else {
        track(midWearPbr.roughnessMap);
      }
      const midWearMat = track(
        makeHallSurfaceMat({
          color: 0xffffff,
          map: midWearPbr.colorMap,
          roughnessMap: fireTv.isFireTv ? null : midWearPbr.roughnessMap,
          roughness: 1.0,
          metalness: 0.02,
          envMapIntensity: 0.72,
          transparent: true,
          depthWrite: false,
        })
      );
      midWearMat.polygonOffset = true;
      midWearMat.polygonOffsetFactor = -1;
      midWearMat.polygonOffsetUnits = -1;

      const rightMidWearGeo = track(new THREE.PlaneGeometry(4.20, 1.83));
      const leftMidWearGeo = track(new THREE.PlaneGeometry(4.20, 1.83));
      const lUv = leftMidWearGeo.attributes.uv;
      for (let i = 0; i < lUv.count; i++) {
        lUv.setX(i, 1 - lUv.getX(i));
      }
      lUv.needsUpdate = true;

      for (const sideSign of [-1, 1] as const) {
        const wearMesh = new THREE.Mesh(sideSign === 1 ? rightMidWearGeo : leftMidWearGeo, midWearMat);
        wearMesh.rotation.x = -Math.PI * 0.5;
        wearMesh.position.set(sideSign * 9.74, 4.205, 2.665);
        wearMesh.renderOrder = 1;
        wearMesh.userData.dynamic = true;
        staticArchGroup.add(wearMesh);
      }
    }

    // Mount sunlit leaded Gothic lancet glass cleanly inside EVERY stairwell & vestibule clerestory opening!
    // Note: `rotation.y = -Math.PI * 0.5` maps shape `+X` strictly to `+worldZ` on BOTH left and right walls (`DoubleSide` glass)!
    for (const sw of stairMez.stairWindowGlassPositions) {
      const glassMat = sw.sideSign === 1 ? rightClerestoryMat : leftClerestoryMat;
      const gGeo = track(
        createNormalizedPointedGlassGeo(sw.spec, 0.62, 0.72, fireTv.isFireTv ? 8 : 12)
      );
      const gMesh = new THREE.Mesh(gGeo, glassMat);
      gMesh.position.set(sw.x, 0, sw.z);
      gMesh.rotation.y = -Math.PI * 0.5;
      staticArchGroup.add(gMesh);
    }

    // Register every stairwell & mezzanine beeswax sconce for live animated flickering flames + synchronized halos!
    for (let si = 0; si < stairMez.sconceFlameAnchors.length; si++) {
      const sf = stairMez.sconceFlameAnchors[si];
      const halo = stairMez.torchHaloAnchors[si];
      pushLiveSconceFlame(
        sf.x,
        sf.y,
        sf.z,
        sf.scale,
        halo?.sx ?? 1.05,
        halo?.sy ?? 1.05
      );
    }
    gothicFinialAnchors.push(...stairMez.finialAnchors);

    // Pier-to-pier quadripartite diagonal vault ribs over the Stairway Entry Bay (`-5.9`) and Mezzanine Bay (`-0.1`)
    for (const vBay of [
      { cz: -5.9, halfZ: 2.3 },
      { cz: -0.1, halfZ: 3.5 },
    ]) {
      const vRibs = buildBayDiagRibs(vBay.halfZ);
      const vRibGroup = new THREE.Group();
      vRibGroup.position.set(0, 0, vBay.cz);
      for (const dGeo of vRibs) {
        vRibGroup.add(new THREE.Mesh(dGeo, trimStoneMat));
      }
      const vBoss = new THREE.Mesh(bossGeo, antiqueBrassMat);
      vBoss.position.set(0, 19.23, 0);
      vRibGroup.add(vBoss);
      staticArchGroup.add(vRibGroup);
    }
  }

  // ── 4. Eight Slender Film-Matched High-Gothic Portals (`4.08m × 7.28m`, `6.40m` pitch) + Walkable 2nd-Level Galleries + Clerestory Lunettes ─
  const bayWallShape = new THREE.Shape();
  bayWallShape.moveTo(-3.2, 0);
  bayWallShape.lineTo(3.2, 0);
  const lunetteTopSegs = 36;
  for (let li = 0; li <= lunetteTopSegs; li++) {
    const lx = 3.2 - (li / lunetteTopSegs) * 6.4;
    bayWallShape.lineTo(lx, computeCathedralLunetteWallHeight(lx, 3.2, 3.15) + 0.05);
  }
  bayWallShape.closePath();

  // 1. Film-proportioned Slender Pointed High-Gothic portal archway (`±2.04m = 4.08m` wide × `7.28m` tall, 1.78:1 ratio!)
  const archHole = new THREE.Path();
  traceRoundedGothicArchPath(
    archHole,
    CATHEDRAL_ARCH_HALF_W,
    CATHEDRAL_ARCH_SPRING_Y,
    CATHEDRAL_ARCH_APEX_Y
  );
  bayWallShape.holes.push(archHole);

  // 2. Walkable 2nd-Level Gallery Archway (`4.48m` wide × `4.28m` tall, `y = 8.40..12.68m`)
  for (const op of TRIFORIUM_GALLERY_OPENINGS) {
    const triforiumHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(triforiumHole, op);
    bayWallShape.holes.push(triforiumHole);
  }

  // 3. Three tall High-Clerestory Lunette window openings (`y = 13.42..15.96m`) cut completely through the lunette wall!
  for (const cls of CLERESTORY_LANCET_SPECS) {
    const clerHole = new THREE.Path();
    tracePointedTriforiumOpeningPath(clerHole, cls);
    bayWallShape.holes.push(clerHole);
  }

  const bayWallExtrudeGeo = track(
    applyCardinalBoxStoneUvs(
      new THREE.ExtrudeGeometry(bayWallShape, {
        depth: 0.48,
        bevelEnabled: !fireTv.isFireTv,
        bevelSegments: 1,
        steps: 1,
        bevelSize: 0.030,
        bevelThickness: 0.030,
        curveSegments: fireTv.isFireTv ? 9 : 22,
      }),
      STONE_TILES_PER_METER
    )
  );

  const bayTraceryGeos = createOrnateGothicBayTraceryGeometries(fireTv.isFireTv);
  track(bayTraceryGeos.stoneGeo);
  track(bayTraceryGeos.filigreePanelGeo);
  track(bayTraceryGeos.warmRecessGeo);
  track(bayTraceryGeos.darkGalleryBackGeo);
  track(bayTraceryGeos.galleryFloorGeo);

  const thresholdStepGeo = track(
    applyMetricBoxUvs(new THREE.BoxGeometry(0.92, 0.055, CATHEDRAL_ARCH_HALF_W * 2 + 0.16), FLAGSTONE_TILES_PER_METER)
  );
  const innerPortalGoldRimGeo = track(
    createInnerPortalGoldRimGeometry(undefined, undefined, undefined, fireTv.isFireTv)
  );
  const neonIconPlaneGeo = track(new THREE.PlaneGeometry(1.48, 1.48));
  const pointedVistaGeo = track(
    createPointedArchPortalVistaGeometry(undefined, undefined, undefined, fireTv.isFireTv)
  );
  const floorReflectionPoolGeo = track(new THREE.PlaneGeometry(4.8, 4.1));

  const goldenRimMats = new Map<SubjectId, THREE.MeshStandardMaterial>();
  const neonIconMats = new Map<SubjectId, THREE.MeshBasicMaterial>();
  const neonIconMeshes = new Map<SubjectId, THREE.Mesh>();
  const thresholdSpillMats = new Map<SubjectId, THREE.MeshBasicMaterial>();
  const vistaTexCache = new Map<string, THREE.Texture>();

  for (const arch of GREAT_HALL_ARCHWAYS) {
    const sideSign = arch.side === 'left' ? -1 : 1;
    const archGroup = new THREE.Group();
    archGroup.position.set(arch.worldX, 0, arch.worldZ);

    const bayWallMesh = new THREE.Mesh(bayWallExtrudeGeo, pierStoneMat);
    bayWallMesh.rotation.y = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    bayWallMesh.position.x = sideSign * 0.40;
    archGroup.add(bayWallMesh);

    const bayRotY = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
    const ornateStoneMesh = new THREE.Mesh(bayTraceryGeos.stoneGeo, trimStoneMat);
    ornateStoneMesh.rotation.y = bayRotY;
    ornateStoneMesh.position.x = -sideSign * 0.08;
    const ornateFoliateCapsMesh = new THREE.Mesh(
      bayTraceryGeos.filigreePanelGeo,
      foliateCapitalMat
    );
    ornateFoliateCapsMesh.rotation.y = bayRotY;
    ornateFoliateCapsMesh.position.x = -sideSign * 0.08;
    const ornateRecessMesh = new THREE.Mesh(bayTraceryGeos.warmRecessGeo, warmTraceryRecessMat);
    ornateRecessMesh.rotation.y = bayRotY;
    ornateRecessMesh.position.x = -sideSign * 0.08;
    const ornateDarkGalleryMesh = new THREE.Mesh(
      bayTraceryGeos.darkGalleryBackGeo,
      darkGalleryRecessMat
    );
    ornateDarkGalleryMesh.rotation.y = bayRotY;
    ornateDarkGalleryMesh.position.x = -sideSign * 0.08;
    const ornateGalleryFloorMesh = new THREE.Mesh(
      bayTraceryGeos.galleryFloorGeo,
      upperFlagstoneMat
    );
    ornateGalleryFloorMesh.rotation.y = bayRotY;
    ornateGalleryFloorMesh.position.x = -sideSign * 0.08;
    ornateGalleryFloorMesh.receiveShadow = !isSoftwareVisuals;
    archGroup.add(
      ornateStoneMesh,
      ornateFoliateCapsMesh,
      ornateRecessMesh,
      ornateDarkGalleryMesh,
      ornateGalleryFloorMesh
    );

    const gf = bayTraceryGeos.gableFinialLocalOffset;
    gothicFinialAnchors.push({
      x: arch.worldX - sideSign * (0.08 + gf.z),
      y: gf.y,
      z: arch.worldZ + sideSign * gf.x,
      heightM: gf.heightM,
      rotationY: Math.PI * 0.5,
      kind: 'subject-gable',
    });

    // Ornate Gothic wall sconces bolted flush onto the outer 2nd-level scholar stained-glass pier
    // (`worldX = ±11.84m`, centered cleanly between each bay's twin sunlit scholar lancet windows!)
    if (!fireTv.isFireTv) {
      const outerWallLocalX = sideSign * 4.64; // Flush on inner face of outer limestone pier (`±11.84m`)
      addGothicWallSconce({
        parent: archGroup,
        lx: outerWallLocalX,
        ly: 10.22,
        lz: 0,
        localInwardX: -sideSign,
        localInwardZ: 0,
        worldX: arch.worldX + outerWallLocalX,
        worldY: 10.22,
        worldZ: arch.worldZ,
        worldInwardX: -sideSign,
        worldInwardZ: 0,
        flameScale: 0.90,
        haloSize: 0.84,
      });
    }

    // Single merged molten-gold inner portal rim (`#FFD67A`) per archway (`dynamic = true` for individual focus pulse)
    const goldRimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf9de98,
        emissive: 0xf2a626,
        emissiveIntensity: 1.28,
        roughness: 0.22,
        metalness: 0.68,
      })
    );
    const portalGoldRimMesh = new THREE.Mesh(innerPortalGoldRimGeo, goldRimMat);
    portalGoldRimMesh.position.x = -sideSign * 0.08;
    portalGoldRimMesh.userData.dynamic = true;
    archGroup.add(portalGoldRimMesh);
    goldenRimMats.set(arch.subjectId, goldRimMat);

    // Pure glowing cyan neon holographic subject icon floating inside the slender pointed Gothic arch crown (`y = 5.05m`)
    const iconTex = track(createPortalNeonIconTexture(arch.iconId, maxAniso));
    const iconMat = track(
      new THREE.MeshBasicMaterial({
        map: iconTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
      })
    );
    const iconMesh = new THREE.Mesh(neonIconPlaneGeo, iconMat);
    iconMesh.position.set(-sideSign * 0.36, 5.05, 0);
    iconMesh.rotation.y = bayRotY;
    iconMesh.renderOrder = 4;
    iconMesh.userData.dynamic = true;
    archGroup.add(iconMesh);
    neonIconMats.set(arch.subjectId, iconMat);
    neonIconMeshes.set(arch.subjectId, iconMesh);

    const sill = new THREE.Mesh(thresholdStepGeo, trimStoneMat);
    sill.position.set(-sideSign * 0.06, 0.028, 0);
    archGroup.add(sill);

    // Anisotropic wet-flagstone reflection streaks shimmering inward from each portal threshold (`0:55` film match!)
    const spillTex = track(createWetStonePortalStreakTexture(arch.portalGlowHex));
    const spillMat = track(
      new THREE.MeshBasicMaterial({
        map: spillTex,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const spillPlane = new THREE.Mesh(floorReflectionPoolGeo, spillMat);
    spillPlane.rotation.x = -Math.PI * 0.5;
    if (sideSign === 1) {
      spillPlane.rotation.z = Math.PI;
    }
    spillPlane.position.set(-sideSign * 2.42, 0.022, 0);
    spillPlane.userData.dynamic = true;
    archGroup.add(spillPlane);
    thresholdSpillMats.set(arch.subjectId, spillMat);

    // Threshold-Plane Rounded-Arch 3D Subject World Vista (`x = sideSign * 0.14m`, cleanly `0.22m` behind the glowing icon!)
    const chamberTexUrl = chamberImageUrls[arch.subjectId];
    const mirror = chamberMirrorX?.[arch.subjectId] ?? 1;
    const cacheKey = `${arch.subjectId}:${chamberTexUrl}:${mirror}:${arch.vistaFocalX}`;
    const vistaMat = track(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(arch.portalGlowHex),
        fog: false,
      })
    );

    const cachedVista = vistaTexCache.get(cacheKey);
    if (cachedVista) {
      vistaMat.color.setHex(0xffffff);
      vistaMat.map = cachedVista;
      vistaMat.needsUpdate = true;
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) {
          img.src = '';
          return;
        }
        const vistaScale = quality.portalVistaScale;
        const potW = Math.round(PORTAL_VISTA_CANVAS_W * vistaScale);
        const potH = Math.round(PORTAL_VISTA_CANVAS_H * vistaScale);
        const c = document.createElement('canvas');
        c.width = potW;
        c.height = potH;
        const cx = c.getContext('2d');
        if (cx) {
          const srcW = img.naturalWidth || img.width || potW;
          const srcH = img.naturalHeight || img.height || potH;
          const crop = computePortalVistaCoverCrop(
            srcW,
            srcH,
            potW,
            potH,
            arch.vistaFocalX,
            0.5
          );
          cx.imageSmoothingEnabled = true;
          cx.imageSmoothingQuality = fireTv.isFireTv ? 'medium' : 'high';
          cx.save();
          if (mirror === -1) {
            cx.translate(potW, 0);
            cx.scale(-1, 1);
          }
          cx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, potW, potH);
          cx.restore();
          paintSubjectVistaOverlay(cx, arch.subjectId, potW, potH);
        }
        img.src = '';
        const potTex = new THREE.CanvasTexture(c);
        potTex.colorSpace = THREE.SRGBColorSpace;
        potTex.anisotropy = maxAniso;
        potTex.wrapS = THREE.ClampToEdgeWrapping;
        potTex.wrapT = THREE.ClampToEdgeWrapping;
        if (fireTv.isFireTv) {
          potTex.generateMipmaps = false;
          potTex.minFilter = THREE.LinearFilter;
        }
        track(potTex);
        vistaTexCache.set(cacheKey, potTex);
        vistaMat.color.setHex(0xffffff);
        vistaMat.map = potTex;
        vistaMat.needsUpdate = true;
        requestRender();
      };
      img.src = chamberTexUrl;
    }

    const vistaAlcove = new THREE.Mesh(pointedVistaGeo, vistaMat);
    vistaAlcove.position.set(sideSign * 0.14, 0, 0);
    vistaAlcove.rotation.y = bayRotY;
    vistaAlcove.userData.dynamic = true;
    archGroup.add(vistaAlcove);

    staticArchGroup.add(archGroup);
  }

  // ── 5. Film-Matched Two-Tier Wrought-Iron & Brass Chandeliers (Silhouetted Before Open 3D Upper Galleries!) ─
  const chandGeos = createFilmMatchedChandelierGeometries(fireTv.isFireTv);
  track(chandGeos.ironGeo);
  track(chandGeos.brassGeo);
  track(chandGeos.waxGeo);

  const CHAND_SCALE = 0.78;
  const chandelierZonesZ = [-11.4, -17.8, -24.2, -30.6];
  const addChandelierAt = (cx: number, cy: number, cz: number, scale = CHAND_SCALE) => {
    const chand = new THREE.Group();
    chand.position.set(cx, cy, cz);
    chand.scale.setScalar(scale);

    chand.add(
      new THREE.Mesh(chandGeos.ironGeo, wroughtIronMat),
      new THREE.Mesh(chandGeos.brassGeo, antiqueBrassMat),
      new THREE.Mesh(chandGeos.waxGeo, beeswaxMat)
    );

    // Every single chandelier candle gets a live dancing, draft-swaying teardrop flame + synchronized halo (0 extra draw calls!)
    for (const cf of chandGeos.candleFlameOffsets) {
      pushLiveSconceFlame(
        cx + cf.x * scale,
        cy + cf.y * scale,
        cz + cf.z * scale,
        cf.scale * scale,
        cf.haloSx * scale,
        cf.haloSy * scale
      );
    }

    for (const ho of chandGeos.candleHaloOffsets) {
      staticHaloAnchors.push({
        x: cx + ho.x * scale,
        y: cy + ho.y * scale,
        z: cz + ho.z * scale,
        sx: ho.sx * scale,
        sy: ho.sy * scale,
      });
    }

    staticArchGroup.add(chand);
  };
  for (const cz of chandelierZonesZ) {
    for (const sideSign of [-1, 1] as const) {
      addChandelierAt(sideSign * 3.92, 8.95, cz, CHAND_SCALE);
    }
  }
  // Symmetrical twin vestibule chandeliers framing the Twin Stairways & leaving the Rose Window 100% unobstructed!
  for (const sideSign of [-1, 1] as const) {
    addChandelierAt(sideSign * 3.92, 10.05, -3.6, CHAND_SCALE);
  }

  // Collapse 600+ static cathedral architecture, tracery, open 3D gallery, vault rib, clustered pier, and chandelier meshes
  // into ~10 static draw calls grouped by Material for silky-smooth 60-120fps & instant CPU rendering!
  batchMergeStaticGroupByMaterial(staticArchGroup, track, isSoftwareVisuals);

  // ── 5B. Dimensionally Accurate 1:1 Great Hall Exterior + Walled Late-Afternoon Courtyard & Gardens ─
  const exteriorWorldGroup = new THREE.Group();
  exteriorWorldGroup.name = 'GreatHallExteriorAndCourtyardRoot';
  const slateRoofTex = createWeatheredSlateRoofTexture(fireTv.isFireTv ? 256 : 512, maxAniso);
  if (slateRoofTex) track(slateRoofTex);
  const slateRoofMat = track(
    makeHallSurfaceMat({
      color: slateRoofTex ? 0xd8dee6 : 0x363f4a,
      fireTvColor: 0x454f5b,
      map: slateRoofTex,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const exteriorGeos = createGreatHallExteriorGeometries(fireTv.isFireTv);
  const extAshlarMesh = new THREE.Mesh(exteriorGeos.ashlarGeo, pierStoneMat);
  const extTrimMesh = new THREE.Mesh(exteriorGeos.trimGeo, trimStoneMat);
  const extPinnacleFallbackMesh = new THREE.Mesh(exteriorGeos.pinnacleFallbackGeo, trimStoneMat);
  const extWestworkTrimFallbackMesh = new THREE.Mesh(exteriorGeos.westworkTrimFallbackGeo, trimStoneMat);
  const extWestworkTrimFallbackIronMesh = new THREE.Mesh(exteriorGeos.westworkTrimFallbackIronGeo, doorForgedIronMat);
  const extSlateMesh = new THREE.Mesh(exteriorGeos.slateRoofGeo, slateRoofMat);
  const extIronMesh = new THREE.Mesh(exteriorGeos.darkIronGeo, doorForgedIronMat);
  const extBrassMesh = new THREE.Mesh(exteriorGeos.brassGeo, antiqueBrassMat);
  for (const m of [extAshlarMesh, extTrimMesh, extPinnacleFallbackMesh, extWestworkTrimFallbackMesh, extSlateMesh]) {
    m.receiveShadow = !isSoftwareVisuals;
    m.castShadow = !isSoftwareVisuals && !fireTv.isFireTv;
  }
  // Never frustum-cull exterior cathedral roofs or masonry during steep aerial bird banking!
  for (const m of [
    extAshlarMesh,
    extTrimMesh,
    extPinnacleFallbackMesh,
    extWestworkTrimFallbackMesh,
    extWestworkTrimFallbackIronMesh,
    extSlateMesh,
    extIronMesh,
    extBrassMesh,
  ]) {
    m.frustumCulled = false;
  }
  exteriorWorldGroup.add(
    extAshlarMesh,
    extTrimMesh,
    extPinnacleFallbackMesh,
    extWestworkTrimFallbackMesh,
    extWestworkTrimFallbackIronMesh,
    extSlateMesh,
    extIronMesh,
    extBrassMesh
  );

  const courtyardAssembly = createGreatHallCourtyardStageAssembly(
    {
      pierStoneMat,
      trimStoneMat,
      flagstoneMat: floorMat,
      englishOakMat,
      englishOakTrimMat,
      forgedIronMat: doorForgedIronMat,
      antiqueBrassMat,
    },
    {
      lowPoly: useLiteMode,
      isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
      maxAnisotropy: maxAniso,
      proceduralTexSize: quality.courtyardProceduralTexSize,
      flagstoneTexSize: quality.courtyardFlagstoneTexSize,
    }
  );
  exteriorWorldGroup.add(courtyardAssembly.rootGroup);
  // Single shared Draco + KTX2/Basis WASM worker queue decoding all Great Hall & courtyard GLBs strictly
  // sequentially (1 at a time) and auto-disposing both WASM workers immediately when idle!
  const courtyardGlbQueue = createSequentialGlbLoaderQueue({
    renderer,
    dracoDecoderPath: hallTextureUrls.dracoDecoderPath ?? './draco/',
    ktx2TranscoderPath: hallTextureUrls.ktx2TranscoderPath ?? './basis/',
    yieldBetweenLoads: true,
  });
  let exteriorGpuPrewarmer: ExteriorGpuPrewarmer | null = null;
  const markExteriorGpuWarmupDirty = () => {
    exteriorGpuPrewarmer?.markDirty();
  };
  const useCourtyardLowPoly = useLiteMode || !quality.useHeroCourtyardGlbs;
  const courtyardTreesRuntime = createGreatHallCourtyardTreesRuntime({
    treesBasePath: hallTextureUrls.treesBasePath ?? './assets/models/trees/',
    dracoDecoderPath: hallTextureUrls.dracoDecoderPath ?? './draco/',
    glbQueue: courtyardGlbQueue,
    lowPoly: useCourtyardLowPoly,
    isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
    maxAnisotropy: maxAniso,
    colorTexCap: quality.floraGlbColorCap,
    detailTexCap: quality.floraGlbDetailCap,
    disableMipmaps: useLiteMode,
    outerTreeStride: quality.courtyardOuterTreeStride,
    onReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralTrees();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
  });
  exteriorWorldGroup.add(courtyardTreesRuntime.group);
  const courtyardSculpturesRuntime = createGreatHallCourtyardSculpturesRuntime({
    modelsBasePath: hallTextureUrls.courtyardModelsBasePath ?? './assets/models/courtyard/',
    dracoDecoderPath: hallTextureUrls.dracoDecoderPath ?? './draco/',
    glbQueue: courtyardGlbQueue,
    lowPoly: useCourtyardLowPoly,
    isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
    maxAnisotropy: maxAniso,
    colorTexCap: quality.floraGlbColorCap,
    detailTexCap: quality.floraGlbDetailCap,
    disableMipmaps: useLiteMode,
    onIvyReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralIvy();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onHedgesReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralHedges();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onFlowersReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralFlowers();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onShrubsReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralShrubs();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onPinnaclesReady: () => {
      if (disposed) return;
      extPinnacleFallbackMesh.visible = false;
      if (extPinnacleFallbackMesh.parent) {
        extPinnacleFallbackMesh.parent.remove(extPinnacleFallbackMesh);
      }
      try {
        extPinnacleFallbackMesh.geometry.dispose();
      } catch {
        // Ignore
      }
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onWestworkTrimReady: () => {
      if (disposed) return;
      for (const fallbackMesh of [extWestworkTrimFallbackMesh, extWestworkTrimFallbackIronMesh]) {
        fallbackMesh.visible = false;
        if (fallbackMesh.parent) {
          fallbackMesh.parent.remove(fallbackMesh);
        }
        try {
          fallbackMesh.geometry.dispose();
        } catch {
          // Ignore
        }
      }
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onPathEdgingReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralValleyPathKerbs();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
  });
  exteriorWorldGroup.add(courtyardSculpturesRuntime.group);
  const orchardActivityRuntime = createOrchardActivityRuntime({
    courtyardBasePath: hallTextureUrls.courtyardModelsBasePath ?? './assets/models/courtyard/',
    glbQueue: courtyardGlbQueue,
    lowPoly: useCourtyardLowPoly,
    isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
    maxAnisotropy: maxAniso,
    colorTexCap: quality.floraGlbColorCap,
    detailTexCap: quality.floraGlbDetailCap,
    disableMipmaps: useLiteMode,
    onLoaded: () => {
      if (!disposed) {
        markExteriorGpuWarmupDirty();
        requestRender();
      }
    },
  });
  exteriorWorldGroup.add(orchardActivityRuntime.group);
  const courtyardLawnRuntime = createGreatHallCourtyardLawnRuntime({
    modelsBasePath: hallTextureUrls.courtyardModelsBasePath ?? './assets/models/courtyard/',
    texturesBasePath: hallTextureUrls.courtyardTexturesBasePath ?? './assets/textures/courtyard/',
    dracoDecoderPath: hallTextureUrls.dracoDecoderPath ?? './draco/',
    glbQueue: courtyardGlbQueue,
    tier: quality.tier,
    maxAnisotropy: maxAniso,
    receiveShadows: useRealtimeShadows && !useLiteMode,
    onGroundTexturesReady: (textures) => {
      if (disposed) return;
      courtyardAssembly.applyAbbeyLawnGroundTextures(textures);
      // On Lite tier (no 3D blade GLB), retire coarse procedural interior clumps once the seamless ground bake mounts
      if (quality.tier === 'lite') {
        courtyardAssembly.disposeProceduralInteriorLawn();
      }
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    on3DLawnReady: () => {
      if (disposed) return;
      courtyardAssembly.disposeProceduralInteriorLawn();
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onUnloaded: () => {
      if (disposed) return;
      courtyardAssembly.applyAbbeyLawnGroundTextures(null);
      markExteriorGpuWarmupDirty();
      requestRender();
    },
  });
  exteriorWorldGroup.add(courtyardLawnRuntime.group);
  // Pre-allocate 6 zero-intensity scene-level PointLights for Brook Cottage, Sun & Owl Inn, and
  // Abbeyford Village lantern BEFORE `renderer.compile` so mounting valley GLBs never mutates `NUM_POINT_LIGHTS`!
  const valleyPointLightPool: THREE.PointLight[] = [];
  if (!useLiteMode && !fireTv.isFireTv) {
    for (let pli = 0; pli < 6; pli++) {
      const pl = new THREE.PointLight(0xffb866, 0, 9.5, 1.5);
      pl.name = `AbbeyValleyPooledLight_${pli}`;
      pl.castShadow = false;
      scene.add(pl);
      valleyPointLightPool.push(pl);
    }
  }
  const abbeyValleyRuntime = createAbbeyValleyRuntime({
    modelsBasePath: hallTextureUrls.courtyardModelsBasePath ?? './assets/models/courtyard/',
    glbQueue: courtyardGlbQueue,
    lowPoly: useLiteMode,
    isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
    maxAnisotropy: maxAniso,
    colorTexCap: quality.heroGlbColorCap,
    detailTexCap: quality.heroGlbDetailCap,
    disableMipmaps: useLiteMode,
    sharedPointLightPool: valleyPointLightPool,
    onCottageLoaded: (loaded) => {
      if (disposed) return;
      courtyardSculpturesRuntime.setHeroCottageLoaded(loaded);
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onBridgeLoaded: (loaded) => {
      if (disposed) return;
      courtyardAssembly.setHeroBridgeLoaded(loaded);
      courtyardSculpturesRuntime.setHeroBridgeLoaded(loaded);
      markExteriorGpuWarmupDirty();
      requestRender();
    },
    onPropsLoaded: () => {
      if (!disposed) {
        markExteriorGpuWarmupDirty();
        requestRender();
      }
    },
  });
  exteriorWorldGroup.add(abbeyValleyRuntime.group);
  const wildlifeRuntime = createCourtyardWildlifeRuntime({
    basePath: hallTextureUrls.wildlifeBasePath ?? './assets/models/wildlife/',
    dracoDecoderPath: hallTextureUrls.dracoDecoderPath ?? './draco/',
    glbQueue: courtyardGlbQueue,
    useKtx2Variants: quality.tier !== 'ultra',
    isFireTv: useLiteMode,
    isMobile: quality.isConstrainedVram || mobileGpu.isMobileGpu,
    castShadows: useRealtimeShadows && quality.tier !== 'balanced',
    squirrelCount: quality.squirrelCount,
    rabbitCount: quality.rabbitCount,
    songbirdCount: quality.songbirdCount,
    beeCount: quality.beeCount,
    peacockColorCap: quality.heroGlbColorCap,
    peacockDetailCap: quality.heroGlbDetailCap,
    smallWildlifeColorCap: quality.smallWildlifeColorCap,
    smallWildlifeDetailCap: quality.smallWildlifeDetailCap,
    maxAnisotropy: maxAniso,
    disableMipmaps: useLiteMode,
    onLoaded: () => {
      if (!disposed) {
        markExteriorGpuWarmupDirty();
        requestRender();
      }
    },
  });
  wildlifeRuntime.setOutdoorVisible(false);
  // Start exterior hidden inside closed Great Hall so interior rendering pays ZERO extra outdoor draw calls!
  // Wildlife group mounts directly on `scene` so the curious Peacock stays visible when wandering inside the Great Hall!
  exteriorWorldGroup.visible = false;
  courtyardAssembly.skyDomeMesh.visible = false;
  scene.add(exteriorWorldGroup, courtyardAssembly.skyDomeMesh, wildlifeRuntime.group);

  // Entrance oak door swing & natural 3-phase v5-rev4 choreography state (`walk-to` -> `turn-to` -> `play`)
  let entranceDoorTarget01 = 0;
  let entranceDoorOpen01 = 0;
  let activeEntranceDoorLeaf: EntranceDoorLeafSide = 'left';
  interface DoorChoreographyState {
    phase: 'walk-to' | 'turn-to' | 'play';
    clip: 'OpenDoorPush' | 'OpenDoorPull';
    leaf: EntranceDoorLeafSide;
    timeSec: number;
    startX: number;
    startZ: number;
    startYaw: number;
    walkYaw: number;
    targetX: number;
    targetZ: number;
    targetYaw: number;
    walkDurationSec: number;
    turnDurationSec: number;
    phaseElapsedSec: number;
    soundPlayed: boolean;
  }
  let doorChoreography: DoorChoreographyState | null = null;

  // Dignified 4-phase courtyard bench-sitting idle state:
  // `walk-to` (facing path) -> `turn-to` (calm full-stop pivot) -> unhurried `sit-down` (2.35s) -> `sit-idle` -> `stand-up`
  interface BenchSitState {
    phase: 'walk-to' | 'turn-to' | 'sit-down' | 'sit-idle' | 'stand-up';
    benchId: string;
    floorLevel: 'courtyard' | 'valley';
    sitX: number;
    sitY: number;
    sitZ: number;
    facingYawRad: number;
    startX: number;
    startZ: number;
    viaX?: number;
    viaZ?: number;
    startYaw: number;
    walkYaw: number;
    walkDurationSec: number;
    turnDurationSec: number;
    elapsedSec: number;
    standUpRate: number;
    mode?: 'bench' | 'inn-armchair';
    cushionSettlePlayed?: boolean;
    sighPlayed?: boolean;
  }
  let benchSitState: BenchSitState | null = null;
  let benchIdleTimerSec = 0;
  let benchIdleCooldownSec = 0;
  let activeSeatedBenchId: string | null = null;

  const normalizeAngleDelta = (fromRad: number, toRad: number): number => {
    let d = (toRad - fromRad) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  };
  const lerpAngleShortest = (fromRad: number, toRad: number, t01: number): number =>
    fromRad + normalizeAngleDelta(fromRad, toRad) * Math.max(0, Math.min(1, t01));

  let lastOutdoorBlend01 = -1;
  const _indoorFogColor = new THREE.Color(0x33312e);
  const _outdoorFogColor = new THREE.Color(0xd7cbb8);
  const _indoorHemiSky = new THREE.Color(0xdad8d0);
  const _outdoorHemiSky = new THREE.Color(0x9ec4ea);
  const _indoorHemiGnd = new THREE.Color(0x565149);
  const _outdoorHemiGnd = new THREE.Color(0x6e694a);
  const _indoorSunColor = new THREE.Color(0xffd79e);
  const _outdoorSunColor = new THREE.Color(0xffca7a);
  const _camPosScratch = new THREE.Vector3();

  // All floating mid-air candles removed — preserve ALL wrought-iron chandeliers and live flickering
  // wall-sconce & mezzanine beeswax candle flames + synchronized warm halos!
  const SCONCE_FLAME_COUNT = liveSconceFlameAnchors.length;
  const TOTAL_LIVE_FLAME_COUNT = Math.max(1, SCONCE_FLAME_COUNT);

  // Sculpted 3D teardrop flame (`LatheGeometry`) shared by ALL wall-sconce & mezzanine beeswax candles (1 single draw call!)
  const sculptedFlameGeo = track(createSculptedTeardropFlameGeometry(fireTv.isFireTv));
  const candleHaloMat = track(
    new THREE.MeshBasicMaterial({
      map: candleHaloTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const floatHaloGeo = track(new THREE.PlaneGeometry(0.58, 0.58));

  const TOTAL_HALO_COUNT = Math.max(1, staticHaloAnchors.length);
  const floatingFlamesMesh = new THREE.InstancedMesh(
    sculptedFlameGeo,
    liveCandleFlameMat,
    TOTAL_LIVE_FLAME_COUNT
  );
  const floatingHalosMesh = new THREE.InstancedMesh(
    floatHaloGeo,
    candleHaloMat,
    TOTAL_HALO_COUNT
  );
  floatingFlamesMesh.frustumCulled = false;
  floatingHalosMesh.frustumCulled = false;
  scene.add(floatingFlamesMesh, floatingHalosMesh);

  // Sculpted close-up-inspectable stairwell floating beeswax candles flanking all 10 scholar portraits
  // (hand-dipped drips, concave molten wax dish, curved braided wick, glowing ember, blue-core live flame!)
  const stairwellFloatingCandles = createStairwellFloatingCandlesSystem(
    GREAT_HALL_STAIRWELL_FLOATING_CANDLES,
    {
      maxAniso,
      isFireTv: fireTv.isFireTv,
      isMobileGpu: mobileGpu.isMobileGpu,
      isSoftwareVisuals,
    }
  );
  scene.add(stairwellFloatingCandles.group);

  // 4 localized warm beeswax candlelight PointLights illuminating Left/Right lower vestibules & mid-landings
  // (pre-registered before `renderer.compile` so `NUM_POINT_LIGHTS` stays invariant; skipped on Fire TV!)
  const stairwellCandleLightBaseIntensity = 2.65;
  const stairwellCandleLights = [
    new THREE.PointLight(0xffbe66, stairwellCandleLightBaseIntensity, 10.5, 1.65),
    new THREE.PointLight(0xffbe66, stairwellCandleLightBaseIntensity, 10.5, 1.65),
    new THREE.PointLight(0xffbe66, stairwellCandleLightBaseIntensity, 10.5, 1.65),
    new THREE.PointLight(0xffbe66, stairwellCandleLightBaseIntensity, 10.5, 1.65),
  ];
  stairwellCandleLights[0].position.set(-9.35, 3.60, -6.10); // Left lower vestibule & Flight 1
  stairwellCandleLights[1].position.set(9.35, 3.60, -6.10);  // Right lower vestibule & Flight 1
  stairwellCandleLights[2].position.set(-9.75, 6.75, 2.35);  // Left mid-landing & Flight 2
  stairwellCandleLights[3].position.set(9.75, 6.75, 2.35);   // Right mid-landing & Flight 2
  if (!fireTv.isFireTv && !isSoftwareVisuals) {
    stairwellCandleLights.forEach((l) => scene.add(l));
  }

  let interiorDetailLightsActive = true;

  // Map staticHaloIndex -> live sconce flicker pulse so every sconce halo breathes in lockstep with its live flame!
  const haloFlickerPulse = new Float32Array(staticHaloAnchors.length);
  haloFlickerPulse.fill(1);

  const updateFloatingCandles = (timeSec: number, reduced: boolean, camYaw = 0) => {
    // Gentle collective candlelight breath for unlinked ambient chandelier core halos
    for (let s = 0; s < staticHaloAnchors.length; s++) {
      haloFlickerPulse[s] = reduced
        ? 1.0
        : 0.95 +
          Math.sin(timeSec * 4.8 + s * 1.37) * 0.045 +
          Math.cos(timeSec * 9.3 + s * 2.11) * 0.02;
    }

    // Live animated wall-sconce, chandelier & mezzanine candle flames (organic flicker + draft sway + synchronized warm halos!)
    for (let si = 0; si < SCONCE_FLAME_COUNT; si++) {
      const sf = liveSconceFlameAnchors[si];
      const fWave = reduced
        ? 0
        : Math.sin(timeSec * 7.4 + sf.phase * 2.3) * 0.62 +
          Math.sin(timeSec * 14.3 + sf.phase * 3.7) * 0.38;
      const flameSy = sf.scale * (0.98 + fWave * 0.16);
      const flameSx = sf.scale * (1.02 - fWave * 0.07);
      const swayZ = reduced
        ? 0
        : Math.sin(timeSec * 5.2 + sf.phase * 1.4) * 0.095 +
          Math.cos(timeSec * 11.7 + sf.phase) * 0.035;
      const swayX = reduced ? 0 : Math.cos(timeSec * 4.6 + sf.phase * 0.9) * 0.070;

      _dummyObj.position.set(sf.x, sf.y, sf.z);
      _dummyObj.rotation.set(swayX, 0, swayZ);
      _dummyObj.scale.set(flameSx, flameSy, flameSx);
      _dummyObj.updateMatrix();
      floatingFlamesMesh.setMatrixAt(si, _dummyObj.matrix);

      haloFlickerPulse[sf.haloIndex] = 0.95 + fWave * 0.14;
    }

    for (let s = 0; s < staticHaloAnchors.length; s++) {
      const sh = staticHaloAnchors[s];
      const pulse = haloFlickerPulse[s];
      _dummyObj.position.set(sh.x, sh.y, sh.z);
      _dummyObj.rotation.set(0, camYaw, 0);
      _dummyObj.scale.set(sh.sx * pulse, sh.sy * pulse, 1);
      _dummyObj.updateMatrix();
      floatingHalosMesh.setMatrixAt(s, _dummyObj.matrix);
    }
    floatingFlamesMesh.instanceMatrix.needsUpdate = true;
    floatingHalosMesh.instanceMatrix.needsUpdate = true;

    stairwellFloatingCandles.update(timeSec, reduced, camYaw);

    if (!fireTv.isFireTv && !isSoftwareVisuals) {
      for (let li = 0; li < stairwellCandleLights.length; li++) {
        if (!interiorDetailLightsActive) {
          stairwellCandleLights[li].intensity = 0;
          continue;
        }
        const lPulse = reduced
          ? 0
          : Math.sin(timeSec * 6.4 + li * 1.73) * 0.055 +
            Math.sin(timeSec * 13.1 + li * 2.91) * 0.025;
        stairwellCandleLights[li].intensity = stairwellCandleLightBaseIntensity * (1 + lPulse);
      }
    }
  };
  updateFloatingCandles(0, Boolean(options.reducedMotion), 0);

  // ── 6. Odysseus Explorer v4 Avatar Mount (permanent default; zero legacy procedural rig allocated) ─

  // ── 7. Cool-Slate / Warm-Gold Cathedral Chiaroscuro Lighting Rig (`photo-1.jpg` Film Match!) ─
  const hemiLight = new THREE.HemisphereLight(
    0xdad8d0,
    0x565149,
    isSoftwareVisuals ? 1.28 : fireTv.isFireTv ? 1.38 : 1.22
  );
  hemiLight.position.set(0, 19, -16);
  scene.add(hemiLight);

  // Upper-right clerestory golden sunbeam key light casting Odysseus's soft, compact grounded shadow (`photo-1.jpg`)
  const sunKeyLight = new THREE.DirectionalLight(0xffd79e, fireTv.isFireTv ? 1.96 : 1.78);
  sunKeyLight.position.set(5.2, 16.8, HALL_START_Z - 4.4);
  sunKeyLight.target.position.set(-0.9, 0, HALL_START_Z + 1.0);
  scene.add(sunKeyLight.target);
  if (useRealtimeShadows) {
    const hallShadowMapSize = quality.shadowMapSize;
    sunKeyLight.castShadow = true;
    sunKeyLight.shadow.mapSize.width = hallShadowMapSize;
    sunKeyLight.shadow.mapSize.height = hallShadowMapSize;
    sunKeyLight.shadow.camera.near = 2;
    sunKeyLight.shadow.camera.far = 32;
    sunKeyLight.shadow.camera.left = -4.6;
    sunKeyLight.shadow.camera.right = 4.6;
    sunKeyLight.shadow.camera.top = 5.6;
    sunKeyLight.shadow.camera.bottom = -5.6;
    sunKeyLight.shadow.radius = 4.6;
    sunKeyLight.shadow.bias = -0.0003;
    sunKeyLight.shadow.normalBias = 0.015;
  }
  scene.add(sunKeyLight);

  // Incrementally upload textures, compile main & shadow-depth shaders off-thread, and pre-warm
  // VBOs/PSOs for all asynchronously loaded courtyard, flora, lawn, valley, and wildlife GLBs
  // while Odysseus is inside the Great Hall so opening the oak doors never freezes!
  exteriorGpuPrewarmer = createExteriorGpuPrewarmer({
    renderer,
    scene,
    camera,
    shadowCamera: useRealtimeShadows ? sunKeyLight.shadow.camera : null,
    useRealtimeShadows,
    roots: [exteriorWorldGroup, courtyardAssembly.skyDomeMesh, wildlifeRuntime.group],
    enabled: !isSoftwareGl && !fireTv.isFireTv,
  });

  // Cool pale-limestone skylight cross-fill so right-side clustered piers, bevelled gables, and 2nd-level ribs sculpt crisply
  const coolFillLight = new THREE.DirectionalLight(0xc9ced6, fireTv.isFireTv ? 1.02 : 0.88);
  if (fireTv.isFireTv) {
    coolFillLight.position.set(-9.5, 11.5, HALL_START_Z + 10);
    coolFillLight.target.position.set(4.5, 3.5, -18);
  } else {
    coolFillLight.position.set(-12, 13, -12);
    coolFillLight.target.position.set(6, 5.5, -18);
  }
  scene.add(coolFillLight, coolFillLight.target);

  // Off-axis upper apse warm rim (angled away from `x = 0` so zero centerline floor hotspot appears between Odysseus's boots)
  const altarRimLight = new THREE.DirectionalLight(0xffc67a, fireTv.isFireTv ? 0.34 : 0.32);
  altarRimLight.position.set(-5.2, 15.0, -34.2);
  altarRimLight.target.position.set(3.2, 6.5, -14);
  scene.add(altarRimLight, altarRimLight.target);

  // Near-horizontal warm nave-to-apse sun bounce sculpting every carved limestone blind arch below the stained glass
  const apseFaceFillLight = new THREE.DirectionalLight(0xffe2b8, fireTv.isFireTv ? 0.66 : 0.60);
  apseFaceFillLight.position.set(2.4, 5.2, -18);
  apseFaceFillLight.target.position.set(0, 4.4, -35);
  scene.add(apseFaceFillLight, apseFaceFillLight.target);

  // Warm candle/sun bounce sculpting the high pointed vault ribs AND illuminating the walkable 2nd-level galleries & Mezzanine!
  const vaultUplight = new THREE.DirectionalLight(
    0xe4c590,
    isSoftwareVisuals ? 0.66 : fireTv.isFireTv ? 0.70 : 0.60
  );
  vaultUplight.position.set(0, 1.5, -14);
  vaultUplight.target.position.set(0, 18.5, -22);
  scene.add(vaultUplight, vaultUplight.target);

  // Pre-registered Odysseus staff sun PointLight so `NUM_POINT_LIGHTS` is invariant from frame 0 (zero shader recompile!)
  const odysseusStaffSunLight = new THREE.PointLight(0xffd27d, 0, 9.5, 2.0);
  odysseusStaffSunLight.name = 'OdysseusV4SunCoreLight';
  odysseusStaffSunLight.visible = !isSoftwareVisuals;
  scene.add(odysseusStaffSunLight);

  // Localized warm-gold rim & peacock-teal fill following Odysseus so his cloak folds & sun emblem match `0:55`
  const odysseusBackRimLight = new THREE.PointLight(0xffd996, 1.75, 8.8, 1.7);
  odysseusBackRimLight.position.set(1.5, 2.55, HALL_START_Z + 2.1);
  const odysseusTealFillLight = new THREE.PointLight(0x3a96b4, 1.35, 7.8, 1.75);
  odysseusTealFillLight.position.set(-1.5, 1.85, HALL_START_Z + 2.0);
  if (!fireTv.isFireTv) {
    scene.add(odysseusBackRimLight, odysseusTealFillLight);
  }

  // Subtle symmetric boot-contact AO grounding disc under Odysseus's feet (real-time GLB meshes cast his animated 3D shadow)
  const odysseusShadowTex = track(createOdysseusContactShadowTexture());
  const odysseusShadowGeo = track(new THREE.PlaneGeometry(1.35, 1.35));
  const odysseusShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: odysseusShadowTex,
      transparent: true,
      opacity: isSoftwareVisuals || !fireTv.enableRealtimeShadows ? 0.32 : 0.14,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const odysseusContactShadowMesh = new THREE.Mesh(odysseusShadowGeo, odysseusShadowMat);
  odysseusContactShadowMesh.name = 'OdysseusBootContactAO';
  odysseusContactShadowMesh.rotation.x = -Math.PI * 0.5;
  odysseusContactShadowMesh.position.set(0, 0.017, HALL_START_Z);
  odysseusContactShadowMesh.renderOrder = 2;
  scene.add(odysseusContactShadowMesh);

  // ── 7b. Central Great Hall White-Marble Monument Ring (`z = -21.0m`, `R = 2.55m`) + 10 Stairwell Portraits ─
  // Reloadable interior GLB hooks allowing VRAM-constrained tiers to hibernate statues & portraits while in the courtyard.
  let ensureInteriorGlbsLoaded: () => void = () => {};
  let unloadInteriorGlbs: () => void = () => {};
  let setInteriorGlbsVisible: (visible: boolean) => void = () => {};
  const zoneStreaming = createZoneStreamingState(true);

  if (typeof window !== 'undefined') {
    const disposeObjectTree = (root: THREE.Object3D) => {
      const seenGeo = new Set<THREE.BufferGeometry>();
      const seenMat = new Set<THREE.Material>();
      const seenTex = new Set<THREE.Texture>();
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        if (mesh.geometry && !seenGeo.has(mesh.geometry)) {
          seenGeo.add(mesh.geometry);
          mesh.geometry.dispose();
        }
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m || seenMat.has(m)) continue;
          seenMat.add(m);
          const std = m as THREE.MeshStandardMaterial;
          for (const tex of [
            std.map,
            std.normalMap,
            std.roughnessMap,
            std.metalnessMap,
            std.aoMap,
            std.emissiveMap,
          ]) {
            if (tex && !seenTex.has(tex)) {
              seenTex.add(tex);
              disposeTextureFully(tex);
            }
          }
          m.dispose();
        }
      });
    };

    // Museum-grade carved Cotswold-limestone Gothic finials color-matched to `trimStoneMat`:
    //   • Open balustrade newel posts (8): broad stepped-plinth fleuron (`photo-2.jpg` match)
    //   • Subject & stairwell gable peaks (10): slender spire fleuron with integrated coping-width V-saddle (zero overhang!)
    const mountFinialInstances = (
      anchors: GothicFinialMountAnchor[],
      geo: THREE.BufferGeometry,
      name: string
    ) => {
      if (anchors.length === 0) {
        geo.dispose();
        return;
      }
      track(geo);
      const instances = new THREE.InstancedMesh(geo, carvedFinialLimestoneMat, anchors.length);
      instances.name = name;
      instances.castShadow = false;
      instances.receiveShadow = !isSoftwareVisuals;
      instances.frustumCulled = false;

      const dummy = new THREE.Object3D();
      for (let fi = 0; fi < anchors.length; fi++) {
        const anchor = anchors[fi];
        dummy.position.set(anchor.x, anchor.y, anchor.z);
        dummy.rotation.set(0, anchor.rotationY ?? 0, 0);
        dummy.scale.setScalar(anchor.heightM);
        dummy.updateMatrix();
        instances.setMatrixAt(fi, dummy.matrix);
      }
      instances.instanceMatrix.needsUpdate = true;
      instances.computeBoundingSphere();
      disposables.push(instances);
      scene.add(instances);
    };

    const newelFinialAnchors = gothicFinialAnchors.filter((a) => a.kind === 'newel-post');
    const gableFinialAnchors = gothicFinialAnchors.filter((a) => a.kind !== 'newel-post');
    mountFinialInstances(
      newelFinialAnchors,
      createSculptedGothicFleuronFinialGeometry(fireTv.isFireTv),
      'GreatHallSculptedNewelFinials'
    );
    mountFinialInstances(
      gableFinialAnchors,
      createSculptedGothicGableFinialGeometry(fireTv.isFireTv),
      'GreatHallSculptedGableFinials'
    );

    const portraitsGroup = new THREE.Group();
    portraitsGroup.name = 'GreatHallStairwellPortraits';
    scene.add(portraitsGroup);

    const centralMonumentsGroup = new THREE.Group();
    centralMonumentsGroup.name = 'CentralGreatHallScholarMonuments';
    const statueModelsGroup = new THREE.Group();
    statueModelsGroup.name = 'CentralGreatHallScholarStatueMeshes';
    centralMonumentsGroup.add(statueModelsGroup);
    if (hallTextureUrls.apseStatues) {
      scene.add(centralMonumentsGroup);
    }

    const statueSlots = hallTextureUrls.apseStatues
      ? GREAT_HALL_CENTRAL_MONUMENTS.map((spec) => ({
          ...spec,
          url: hallTextureUrls.apseStatues![spec.key],
        }))
      : [];

    if (statueSlots.length > 0) {
      const statueContactGeo = track(new THREE.PlaneGeometry(1.75, 1.45));
      const statueContactMat = track(
        new THREE.MeshBasicMaterial({
          map: odysseusShadowTex,
          transparent: true,
          opacity: isSoftwareVisuals || !useRealtimeShadows ? 0.34 : 0.26,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      for (const slot of statueSlots) {
        const aoDisc = new THREE.Mesh(statueContactGeo, statueContactMat);
        aoDisc.rotation.order = 'YXZ';
        aoDisc.rotation.y = slot.facingYawRad;
        aoDisc.rotation.x = -Math.PI * 0.5;
        aoDisc.position.set(slot.x, MONUMENT_FLOOR_Y + 0.005, slot.z);
        aoDisc.renderOrder = 2;
        centralMonumentsGroup.add(aoDisc);
      }
    }

    const useKtx2InteriorVariants = quality.tier !== 'ultra';
    const toKtx2VariantUrl = (url: string) =>
      url.endsWith('.glb') && !url.endsWith('.ktx2.glb') ? `${url.slice(0, -4)}.ktx2.glb` : url;

    const interiorGlbDisposables = new Set<{ dispose: () => void }>();
    const interiorGlbTextures = new Set<THREE.Texture>();
    let interiorGlbLoadStarted = false;
    let interiorGlbGen = 0;

    setInteriorGlbsVisible = (visible: boolean) => {
      portraitsGroup.visible = visible;
      centralMonumentsGroup.visible = visible;
    };

    unloadInteriorGlbs = () => {
      interiorGlbGen += 1;
      interiorGlbLoadStarted = false;
      const portraitBase = (hallTextureUrls.portraitsBasePath ?? './assets/models/portraits/').replace(
        /\/+$/,
        ''
      );
      courtyardGlbQueue.cancelPending(
        (url) =>
          url.startsWith(portraitBase) ||
          statueSlots.some((s) => url === s.url || url === toKtx2VariantUrl(s.url))
      );
      portraitsGroup.clear();
      statueModelsGroup.clear();
      interiorGlbTextures.forEach((tex) => disposeTextureAndImage(tex));
      interiorGlbTextures.clear();
      interiorGlbDisposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // Ignore
        }
      });
      interiorGlbDisposables.clear();
    };

    const loadStairwellPortraits = async (gen: number) => {
      if (disposed || gen !== interiorGlbGen) return;
      const hasPortraitQueryOverride =
        typeof window !== 'undefined' &&
        /(?:^|[?&])portraits=(detail|mobile|lite|distance)(?:&|$)/i.test(
          `${window.location?.search || ''}&${window.location?.hash || ''}`
        );
      const portraitTier = hasPortraitQueryOverride ? getPortraitGlbTier() : quality.portraitTier;
      const baseDir = (hallTextureUrls.portraitsBasePath ?? './assets/models/portraits/').replace(
        /\/+$/,
        ''
      );
      const portraitBaseUrl = `${baseDir}/${PORTRAIT_TIER_FILES[portraitTier]}`;
      const preferKtx2Portrait = useKtx2InteriorVariants && portraitTier === 'lite';
      try {
        let gltf = preferKtx2Portrait
          ? await courtyardGlbQueue.load(toKtx2VariantUrl(portraitBaseUrl), 2)
          : null;
        if (!gltf && !disposed && gen === interiorGlbGen) {
          gltf = await courtyardGlbQueue.load(portraitBaseUrl, 2);
        }
        if (!gltf || disposed || gen !== interiorGlbGen) {
          if (gltf) disposeObjectTree(gltf.scene);
          return;
        }
        applyGlbTextureBudget(gltf.scene, {
          maxColorSize: quality.portraitTexCap,
          maxDetailSize: quality.heroGlbDetailCap,
          maxAnisotropy: maxAniso,
          disableMipmaps: useLiteMode,
        });
        const seenGeo = new Set<THREE.BufferGeometry>();
        const seenMat = new Set<THREE.Material>();
        const seenTex = new Set<THREE.Texture>();

        for (const spec of GREAT_HALL_STAIRWELL_PORTRAITS) {
          const node = gltf.scene.getObjectByName(spec.nodeName);
          if (!node) {
            console.warn(`[great-hall] Missing portrait node ${spec.nodeName} in ${portraitBaseUrl}`);
            continue;
          }
          portraitsGroup.add(node);
          node.position.set(spec.x, spec.y, spec.z);
          node.rotation.set(0, spec.rotationY, 0);
          node.scale.setScalar(spec.scale);

          node.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (!mesh.isMesh) return;
            mesh.castShadow = false;
            mesh.receiveShadow = !isSoftwareVisuals;
            mesh.frustumCulled = true;
            if (mesh.geometry && !seenGeo.has(mesh.geometry)) {
              seenGeo.add(mesh.geometry);
              interiorGlbDisposables.add(mesh.geometry);
            }
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              if (!m || seenMat.has(m)) continue;
              seenMat.add(m);
              interiorGlbDisposables.add(m);
              const std = m as THREE.MeshStandardMaterial;
              if (std.isMeshStandardMaterial) {
                std.envMapIntensity = fireTv.isFireTv ? 0.85 : 0.94;
                for (const tex of [
                  std.map,
                  std.normalMap,
                  std.roughnessMap,
                  std.metalnessMap,
                  std.aoMap,
                  std.emissiveMap,
                ]) {
                  if (tex && !seenTex.has(tex)) {
                    seenTex.add(tex);
                    interiorGlbTextures.add(tex);
                    tex.anisotropy = maxAniso;
                  }
                }
                // Warm candlelight fill via existing albedo texture (ZERO extra VRAM, keeps oil shadows velvety!)
                if (std.map && !std.emissiveMap) {
                  std.emissiveMap = std.map;
                  std.emissive.setHex(0xffe6bd);
                  std.emissiveIntensity = fireTv.isFireTv ? 0.28 : 0.14;
                }
                std.needsUpdate = true;
              }
            }
          });
        }

        // Dispose any unmounted leftover wrapper geometry, if any remained in the preview scene
        disposeObjectTree(gltf.scene);
        requestRender();
      } catch (err) {
        console.warn(`[great-hall] Failed to load stairwell portraits (${portraitBaseUrl}):`, err);
      }
    };

    ensureInteriorGlbsLoaded = () => {
      if (interiorGlbLoadStarted || disposed) return;
      interiorGlbLoadStarted = true;
      const gen = ++interiorGlbGen;

      void (async () => {
        // Load sequentially through shared Draco+KTX2 queue so mobile never spikes RAM decoding multiple GLBs at once.
        for (const slot of statueSlots) {
          if (disposed || gen !== interiorGlbGen) break;
          try {
            let gltf = useKtx2InteriorVariants
              ? await courtyardGlbQueue.load(toKtx2VariantUrl(slot.url), 1)
              : null;
            if (!gltf && !disposed && gen === interiorGlbGen) {
              gltf = await courtyardGlbQueue.load(slot.url, 1);
            }
            if (!gltf || disposed || gen !== interiorGlbGen) {
              if (gltf) disposeObjectTree(gltf.scene);
              break;
            }
            const root = gltf.scene;
            root.name = `CentralMonument_${slot.label}`;
            root.updateMatrixWorld(true);
            const rawBox = new THREE.Box3().setFromObject(root);
            const rawH = Math.max(0.1, rawBox.max.y - rawBox.min.y);
            const uniScale = slot.targetH / rawH;
            root.scale.setScalar(uniScale);
            root.rotation.y = slot.facingYawRad;
            root.updateMatrixWorld(true);
            const scaledBox = new THREE.Box3().setFromObject(root);
            root.position.set(
              slot.x - (scaledBox.min.x + scaledBox.max.x) * 0.5,
              MONUMENT_FLOOR_Y - scaledBox.min.y,
              slot.z - (scaledBox.min.z + scaledBox.max.z) * 0.5
            );

            const seenTex = new Set<THREE.Texture>();
            const statueColorCap = quality.heroGlbColorCap;
            const statueDetailCap = quality.heroGlbDetailCap;
            applyGlbTextureBudget(root, {
              maxColorSize: statueColorCap,
              maxDetailSize: statueDetailCap,
              maxAnisotropy: maxAniso,
              disableMipmaps: useLiteMode,
            });
            root.traverse((obj) => {
              const mesh = obj as THREE.Mesh;
              if (!mesh.isMesh) return;
              mesh.castShadow = useRealtimeShadows && !useLiteMode;
              mesh.receiveShadow = !isSoftwareVisuals;
              if (mesh.geometry) interiorGlbDisposables.add(mesh.geometry);
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                if (!m) continue;
                interiorGlbDisposables.add(m);
                const std = m as THREE.MeshStandardMaterial;
                if (std.isMeshStandardMaterial) {
                  // Calibrated dielectric IBL for sculpted white marble (crisp drapery relief without highlight blowout)
                  std.envMapIntensity = useLiteMode ? 0.95 : 1.05;
                  for (const tex of [
                    std.map,
                    std.normalMap,
                    std.roughnessMap,
                    std.metalnessMap,
                    std.aoMap,
                  ]) {
                    if (tex && !seenTex.has(tex)) {
                      seenTex.add(tex);
                      interiorGlbTextures.add(tex);
                      tex.anisotropy = maxAniso;
                    }
                  }
                  std.needsUpdate = true;
                }
              }
            });

            statueModelsGroup.add(root);
            requestRender();
          } catch (err) {
            console.warn(`[great-hall] Failed to load monument statue ${slot.label}:`, err);
          }
        }
        // Load the single tier-selected Stairwell Portraits GLB sequentially right after statues!
        await loadStairwellPortraits(gen);
      })();
    };

    ensureInteriorGlbsLoaded();
  }

  const staffGlintTex = track(createStaffWetFloorGlintTexture());
  const staffGlintGeo = track(new THREE.PlaneGeometry(0.95, 2.15));
  const staffGlintMat = track(
    new THREE.MeshBasicMaterial({
      map: staffGlintTex,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const odysseusStaffGlintMesh = new THREE.Mesh(staffGlintGeo, staffGlintMat);
  odysseusStaffGlintMesh.rotation.x = -Math.PI * 0.5;
  odysseusStaffGlintMesh.position.set(0.48, 0.020, HALL_START_Z + 0.55);
  odysseusStaffGlintMesh.renderOrder = 3;
  scene.add(odysseusStaffGlintMesh);

  const bayLightBaseIntensities = [1.85, 1.75, 1.65, 1.55] as const;
  const bayLights = [
    new THREE.PointLight(0xffb95c, bayLightBaseIntensities[0], 19, 1.75),
    new THREE.PointLight(0xffae4a, bayLightBaseIntensities[1], 20, 1.75),
    new THREE.PointLight(0xffb95c, bayLightBaseIntensities[2], 20, 1.75),
    new THREE.PointLight(0xffae4a, bayLightBaseIntensities[3], 21, 1.75),
  ];
  bayLights[0].position.set(-1.8, 7.8, -11.4);
  bayLights[1].position.set(1.8, 7.8, -17.8);
  bayLights[2].position.set(-1.8, 7.8, -24.2);
  bayLights[3].position.set(1.8, 7.8, -30.6);
  if (!fireTv.isFireTv) {
    bayLights.forEach((l) => scene.add(l));
  }

  const odieRig = createOdie3DRig(maxAniso, isSoftwareGl);
  odieRig.group.visible = false;
  scene.add(odieRig.group);

  const vortexVfx = createVolumetricVortex3DVfx(maxAniso, isSoftwareGl);
  scene.add(vortexVfx.group);
  updateVolumetricVortex3DVfx(vortexVfx, {
    active: false,
    progress01: 0,
    intensity01: 0,
    timeSec: 0,
  });

  const bundledV4Url = options.bundledV4ModelUrl ?? `./${ODYSSEUS_V5_ASSET_REL_PATH}`;
  const isDevSessionOverride = () => import.meta.env.DEV && isDevGlbSessionActive();
  const legacyWizardRoots: readonly THREE.Object3D[] = [];

  // ── 8. Navigation State, Unbounded 360° + Floor-to-Vault Camera & Software-WebGL Paced Loop ─
  const navState = createGreatHallNavigationState(
    options.initialOdieReturnMode ? null : options.returningFromSubjectId
  );
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const devSpot = new URLSearchParams(window.location.search || '').get('devValleySpot');
    if (devSpot === 'southgate' || devSpot === 'fork' || devSpot === 'bridge' || devSpot === 'cottage') {
      navState.southGateOpen = true;
      navState.entranceDoorOpen01 = 1;
      const presets: Record<string, { floor: 'courtyard' | 'valley'; x: number; z: number; yaw: number }> = {
        southgate: { floor: 'courtyard', x: 0.0, z: 35.8, yaw: Math.PI },
        fork: { floor: 'valley', x: 0.6, z: 41.2, yaw: Math.PI - 0.36 },
        bridge: { floor: 'valley', x: 6.7, z: 72.6, yaw: Math.PI + 0.12 },
        cottage: { floor: 'valley', x: -18.3, z: 67.4, yaw: 0.34 },
      };
      const p = presets[devSpot];
      navState.floorLevel = p.floor;
      navState.wizardX = p.x;
      navState.wizardZ = p.z;
      navState.targetWizardX = p.x;
      navState.targetWizardZ = p.z;
      navState.wizardY = p.floor === 'valley' ? sampleAbbeyValleySurface(p.x, p.z).y : 0;
      navState.gazeYaw = p.yaw;
      navState.targetGazeYaw = p.yaw;
      navState.wizardBodyYaw = p.yaw;
      navState.gazePitch = -0.04;
      navState.targetGazePitch = -0.04;
    }
  }
  let lastAimedRef: AimedArchwayMatch | null = null;

  let frameId = 0;
  let isSoftwareTimer = false;
  let lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  let devGlbRuntime: GreatHallGlbCharacterRuntime | null = null;
  let intentionalSprintLatched = false;
  let avatarBusy = false;
  let deliberateFocusSubjectId: SubjectId | null = null;
  let hadFiniteDestination = false;

  // Odysseus v4/v5 travel & archway pad-locking state
  const v4Travel = createTravel();
  let v4Mode: 'drive' | 'goal' | 'wheel' | 'stop' = 'stop';
  let v4DriveRight = 0;
  let v4DriveForward = 0;
  let v4DriveSprint = false;
  let v4GoalTarget: { x: number; z: number; subjectId?: SubjectId } | null = null;
  let v4SelectedArchwayId: SubjectId | undefined = options.returningFromSubjectId ?? undefined;
  let v4WasOnPadId: SubjectId | null = null;
  let pendingGroundedWheelMeters = 0;
  let pendingGroundedWheelAtSec = 0;

  // 4-in-5 real-time 3D Odie swoop -> golden-turquoise vortex -> mid-stride Odysseus return state
  let live3DReturnActive = false;
  let live3DReturnElapsedSec = 0;
  let live3DReturnLastWallMs = 0;
  let live3DReturnWalkTriggered = false;
  let live3DReturnOnComplete: (() => void) | undefined;

  // Shared slow continuous center-aisle auto-walk after EITHER 1-in-5 MP4 or 4-in-5 live 3D return
  let returnAutoWalkActive = false;
  let returnAutoWalkElapsedSec = 0;

  const clearV4ManualInput = () => {
    v4Travel.reset();
    v4Mode = 'stop';
    v4DriveRight = 0;
    v4DriveForward = 0;
    v4DriveSprint = false;
    v4GoalTarget = null;
    pendingGroundedWheelMeters = 0;
  };
  const v4TouchRoute = createV4TouchRoute(navState, clearV4ManualInput, (u, opts) => {
    const suppressScrollSprint = Boolean(devGlbRuntime?.shouldSuppressScrollSprintBoost());
    applyGreatHallScrollThrust(navState, u, lastAimedRef, {
      isTouchWheel: opts?.isTouchWheel ?? true,
      isDesktopWheel: opts?.isDesktopWheel,
      sprintHeld: opts?.sprintHeld,
      disableScrollSprintBoost: suppressScrollSprint || undefined,
    });
  });

  const isOnGreatHallArchwayPad = (
    wx: number,
    wz: number,
    arch: GreatHallArchwaySpec
  ): boolean => {
    if (navState.wizardY > 1.2) return false;
    const onSide = arch.side === 'left' ? wx <= -4.45 : wx >= 4.45;
    return onSide && Math.abs(wz - arch.worldZ) <= 2.15;
  };

  let renderInFlight = false;
  let softwareLoopRunning = false;
  let renderQueued = false;

  const ensureCharacterRuntimeSync = (): GreatHallGlbCharacterRuntime | null => {
    if (disposed) return null;
    if (!devGlbRuntime) {
      devGlbRuntime = new GreatHallGlbCharacterRuntime(
        scene,
        isSoftwareVisuals,
        () => {
          if (stageLoopReady) requestRender();
        },
        {
          legacyRoots: legacyWizardRoots,
          birdRoot: odieRig.group,
          sharedSunLight: odysseusStaffSunLight,
          setBirdCut: (gone: number, clock: number) => {
            odieRig.dissolveBag.uDissolve01.value = gone;
            odieRig.dissolveBag.uDissolveTime.value = clock;
          },
        }
      );
    }
    return devGlbRuntime;
  };

  // ── Great Hall Progress Scoreboard, South Gate Key Props & Two-Leaf Gate Choreography ──────
  const modelsRootBasePath = './assets/models/';
  let syncedProgress: UserProgress = options.initialProgress ?? {
    version: 1,
    streakDays: 0,
    lastActiveDate: null,
    lastLessonId: null,
    lessons: {},
    xp: 0,
    keyEarned: false,
    keyPresentationPending: false,
    southGateOpen: false,
  };
  let scoreboardViewModel: GreatHallScoreboardViewModel =
    buildGreatHallScoreboardViewModel(syncedProgress);
  let selectedScoreboardSubjectId: SubjectId | null = null;
  let scoreboardRevisionCounter = 1;
  let scoreboardRevisionKey = `1:none`;
  let scoreboardDisplay: MountedGreatHallScoreboardDisplay | null = null;
  let scoreboardCanReadNow = false;

  const scoreboardSightRaycaster = new THREE.Raycaster();
  const _sightOrigin = new THREE.Vector3();
  const _sightTarget = new THREE.Vector3(
    GREAT_HALL_SCOREBOARD_SPEC.rearFloorPivot[0],
    1.45,
    GREAT_HALL_SCOREBOARD_SPEC.frontZ
  );
  const _sightDir = new THREE.Vector3();

  const checkScoreboardClearSight = (wx: number, wz: number): boolean => {
    _sightOrigin.set(wx, 1.48, wz);
    _sightDir.subVectors(_sightTarget, _sightOrigin);
    const dist = _sightDir.length();
    if (dist < 0.08) return true;
    _sightDir.divideScalar(dist);
    scoreboardSightRaycaster.set(_sightOrigin, _sightDir);
    scoreboardSightRaycaster.near = 0.08;
    scoreboardSightRaycaster.far = Math.max(0.12, dist - 0.12);
    const hits = scoreboardSightRaycaster.intersectObject(staticArchGroup, true);
    for (let i = 0; i < hits.length; i++) {
      const hitObj = hits[i]!.object;
      if (!hitObj.visible) continue;
      if ((hitObj as THREE.Mesh).isMesh) {
        const mat = (hitObj as THREE.Mesh).material;
        const isTransparent = Array.isArray(mat)
          ? mat.every((m) => Boolean(m?.transparent))
          : Boolean(mat?.transparent);
        if (isTransparent) continue;
      }
      // Ignore the scoreboard cabinet itself and any back-wall mesh right behind the display
      let insideBoard = false;
      let cur: THREE.Object3D | null = hitObj;
      while (cur) {
        if (cur === scoreboardBayAnchor || cur === scoreboardDisplay?.boardRoot) {
          insideBoard = true;
          break;
        }
        cur = cur.parent;
      }
      if (insideBoard) continue;
      if (hits[i]!.distance < dist - 0.14) {
        return false;
      }
    }
    return true;
  };

  // Load GreatHallScoreboard.glb (`942 KB`, 7,697 tris, 4 opaque PBR mats) and mount at identity under GreatHallScoreboardBayAnchor
  void loadGreatHallScoreboardScene({
    modelsBasePath: modelsRootBasePath,
    glbQueue: courtyardGlbQueue,
    maxTextureSize: useLiteMode ? 512 : 1024,
    maxAnisotropy: maxAniso,
    lowPoly: useLiteMode,
  })
    .then((boardScene) => {
      if (disposed) return;
      try {
        scoreboardDisplay = mountGreatHallScoreboardDisplay({
          scene: boardScene,
          anchor: scoreboardBayAnchor,
          lite: useLiteMode,
        });
        requestRender();
      } catch {
        // Leave bare cleared bay intact if scoreboard asset is unavailable
      }
    })
    .catch(() => {
      // Non-fatal in offline/sandbox previews without secondary GLB access
    });

  // Load SouthGateKey.glb, BeltKeeper.glb, and the 3 meshless animation GLBs (280 KB total)
  let loadedSouthGateAssets: LoadedSouthGateKeyAssets | null = null;
  let southGateKeyKit: MountedSouthGateKeyKit | null = null;
  let southGateMountedActorRoot: THREE.Object3D | null = null;
  const southGateRigState: SouthGateRigMutableState = { ...SOUTH_GATE_CLOSED_STATE };
  const southGateLockTipTarget: THREE.Object3D | null =
    courtyardAssembly.southGateLeftGroup.getObjectByName('LockTipTarget') ?? null;

  // Celebratory 3D golden fanfare visuals during `AcceptKey` (reusing `candleHaloTex` — 0 extra textures!)
  const keyPresentationPivot = new THREE.Group();
  keyPresentationPivot.name = 'SouthGateKeyPresentationPivot';

  const keyFanfareFxGroup = new THREE.Group();
  keyFanfareFxGroup.name = 'SouthGateKeyFanfareFxGroup';
  keyFanfareFxGroup.visible = false;
  scene.add(keyFanfareFxGroup);

  const keyPresentationHaloMat = track(
    new THREE.SpriteMaterial({
      map: candleHaloTex,
      color: 0xffe492,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const keyPresentationHalo = new THREE.Sprite(keyPresentationHaloMat);
  keyPresentationHalo.scale.set(0.42, 0.42, 1);
  keyFanfareFxGroup.add(keyPresentationHalo);

  const keyFanfareLight = new THREE.PointLight(0xffda78, 0, 6.2, 1.4);
  keyFanfareLight.castShadow = false;
  // Mount directly on `scene` (never inside hidden `keyFanfareFxGroup`) so `NUM_POINT_LIGHTS` stays invariant!
  scene.add(keyFanfareLight);

  const KEY_FANFARE_SPARKLE_COUNT = 28;
  const keyFanfareSparklePos = new Float32Array(KEY_FANFARE_SPARKLE_COUNT * 3);
  const keyFanfareSparkleCol = new Float32Array(KEY_FANFARE_SPARKLE_COUNT * 3);
  for (let i = 0; i < KEY_FANFARE_SPARKLE_COUNT; i++) {
    const warmMix = (i % 3) / 2;
    keyFanfareSparkleCol[i * 3] = 1.0;
    keyFanfareSparkleCol[i * 3 + 1] = 0.86 + warmMix * 0.12;
    keyFanfareSparkleCol[i * 3 + 2] = 0.46 + warmMix * 0.36;
  }
  const keyFanfareSparkleGeo = track(new THREE.BufferGeometry());
  keyFanfareSparkleGeo.setAttribute('position', new THREE.BufferAttribute(keyFanfareSparklePos, 3));
  keyFanfareSparkleGeo.setAttribute('color', new THREE.BufferAttribute(keyFanfareSparkleCol, 3));
  const keyFanfareSparkleMat = track(
    new THREE.PointsMaterial({
      map: candleHaloTex,
      size: 0.24,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    })
  );
  const keyFanfareSparkles = new THREE.Points(keyFanfareSparkleGeo, keyFanfareSparkleMat);
  keyFanfareSparkles.frustumCulled = false;
  keyFanfareFxGroup.add(keyFanfareSparkles);
  const _keyFanfareWorldPos = new THREE.Vector3();

  const updateKeyFanfareVisuals = (
    elapsedSec: number,
    anchorX: number,
    anchorY: number,
    anchorZ: number
  ) => {
    keyFanfareFxGroup.visible = true;
    const totalDur = SOUTH_GATE_KEY_CLIPS.AcceptKey.duration;
    // Immediate bright shimmer from frame 0 -> triumphant burst peak right at `t = 0.70 s` clip grasp (`0.38 s` wall-clock) -> warm admire glow -> soft fade after `2.45 s` stow
    const rise01 = 0.55 + 0.45 * Math.min(1, elapsedSec / 0.24);
    const graspBurst = Math.exp(-Math.pow((elapsedSec - 0.70) / 0.26, 2));
    const stowFade01 = elapsedSec <= 2.45 ? 1 : Math.max(0, 1 - (elapsedSec - 2.45) / (totalDur - 2.45));
    const masterEnv = rise01 * stowFade01;

    if (southGateKeyKit) {
      southGateKeyKit.key.getWorldPosition(_keyFanfareWorldPos);
    } else {
      _keyFanfareWorldPos.set(anchorX, anchorY + 1.32, anchorZ);
    }
    keyPresentationHalo.position.copy(_keyFanfareWorldPos);
    const haloScale = (0.34 + 0.26 * masterEnv + 0.78 * graspBurst) * (0.94 + 0.06 * Math.sin(elapsedSec * 9.5));
    keyPresentationHalo.scale.set(haloScale, haloScale, 1);
    keyPresentationHaloMat.opacity = Math.min(0.95, (0.48 + 0.46 * graspBurst) * masterEnv);

    keyFanfareLight.position.set(
      _keyFanfareWorldPos.x,
      _keyFanfareWorldPos.y + 0.14,
      _keyFanfareWorldPos.z
    );
    keyFanfareLight.intensity = (1.35 + 2.45 * graspBurst) * masterEnv;

    const posAttr = keyFanfareSparkleGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < KEY_FANFARE_SPARKLE_COUNT; i++) {
      const frac = i / KEY_FANFARE_SPARKLE_COUNT;
      const helix = i % 2 === 0 ? 1 : -1;
      const phase = elapsedSec * (1.85 + (i % 5) * 0.18) + frac * Math.PI * 2;
      const cycleY = (elapsedSec * 0.52 + frac * 1.4) % 1.0;
      const burstExpand = 0.42 * graspBurst * (0.65 + 0.35 * Math.sin(frac * 18));
      const radius = 0.36 + 0.34 * Math.sin(cycleY * Math.PI) + burstExpand;
      const sx = anchorX + Math.cos(phase * helix) * radius;
      const sy = anchorY + 0.35 + cycleY * 2.05 + graspBurst * 0.16;
      const sz = anchorZ + Math.sin(phase * helix) * radius;
      posAttr.setXYZ(i, sx, sy, sz);
    }
    posAttr.needsUpdate = true;
    keyFanfareSparkleMat.opacity = Math.min(0.94, (0.58 + 0.36 * graspBurst) * masterEnv);
  };

  let keyChoreographyRunId = 0;

  interface KeyPresentationChoreoState {
    runId: number;
    prevTimeSec: number;
    elapsedSec: number;
    anchorFloorLevel: GreatHallFloorLevel;
    anchorX: number;
    anchorY: number;
    anchorZ: number;
    anchorYaw: number;
  }
  let keyPresentationChoreo: KeyPresentationChoreoState | null = null;

  interface CottageDoorStepBackState {
    targetOpen: boolean;
    startX: number;
    startZ: number;
    targetX: number;
    targetZ: number;
    startYaw: number;
    walkYaw: number;
    targetYaw: number;
    doorKind?: 'cottage' | 'village-inn';
    elapsedSec: number;
    durationSec: number;
  }
  let cottageDoorStepBack: CottageDoorStepBackState | null = null;
  let pendingEagleFocus = false;

  type SouthGateUnlockStage =
    | {
        kind: 'walk';
        toX: number;
        toZ: number;
        toYaw: number;
        speedMps: number;
        guardClip?: SouthGateKeyClipName;
        guardTime?: number;
      }
    | {
        kind: 'clip';
        clipName: SouthGateKeyClipName;
        stanceX: number;
        stanceZ: number;
        stanceYaw: number;
      }
    | {
        kind: 'wait';
        durationSec: number;
        stanceX: number;
        stanceZ: number;
        stanceYaw: number;
      };

  const SOUTH_GATE_UNLOCK_STAGES: readonly SouthGateUnlockStage[] = [
    { kind: 'walk', toX: 0.02, toZ: SOUTH_GATE_STAGING_Z, toYaw: Math.PI, speedMps: 1.55 },
    { kind: 'clip', clipName: 'DrawKey', stanceX: 0.02, stanceZ: SOUTH_GATE_STAGING_Z, stanceYaw: Math.PI },
    {
      kind: 'walk',
      toX: 0.02,
      toZ: 38.76,
      toYaw: Math.PI,
      speedMps: 0.65,
      guardClip: 'UseKeyUnlock',
      guardTime: 0,
    },
    { kind: 'clip', clipName: 'UseKeyUnlock', stanceX: 0.02, stanceZ: 38.76, stanceYaw: Math.PI },
    {
      kind: 'walk',
      toX: 0.02,
      toZ: SOUTH_GATE_STAGING_Z,
      toYaw: Math.PI,
      speedMps: 0.65,
      guardClip: 'UseKeyUnlock',
      guardTime: SOUTH_GATE_KEY_CLIPS.UseKeyUnlock.duration,
    },
    { kind: 'clip', clipName: 'StowKey', stanceX: 0.02, stanceZ: SOUTH_GATE_STAGING_Z, stanceYaw: Math.PI },
    {
      kind: 'walk',
      toX: 0.06,
      toZ: 38.94,
      toYaw: Math.PI,
      speedMps: 0.85,
      guardClip: 'PushSouthGateLeft',
      guardTime: 0,
    },
    { kind: 'clip', clipName: 'PushSouthGateLeft', stanceX: 0.06, stanceZ: 38.94, stanceYaw: Math.PI },
    // Calm 1.45s beat letting the heavy wrought-iron left wing swing smoothly clear before stepping to the drop bolt!
    { kind: 'wait', durationSec: 1.45, stanceX: 0.06, stanceZ: 38.94, stanceYaw: Math.PI },
    {
      kind: 'walk',
      toX: -0.24,
      toZ: 38.86,
      toYaw: Math.PI,
      speedMps: 0.85,
      guardClip: 'LiftSouthGateDropBolt',
      guardTime: 0,
    },
    { kind: 'clip', clipName: 'LiftSouthGateDropBolt', stanceX: -0.24, stanceZ: 38.86, stanceYaw: Math.PI },
    {
      kind: 'walk',
      toX: -0.36,
      toZ: 38.94,
      toYaw: Math.PI,
      speedMps: 0.85,
      guardClip: 'PushSouthGateRight',
      guardTime: 0,
    },
    { kind: 'clip', clipName: 'PushSouthGateRight', stanceX: -0.36, stanceZ: 38.94, stanceYaw: Math.PI },
    // Stay right at the open gateway facing Abbey Valley (no backing up!) while the right heavy iron wing finishes its glide to 75°.
  ];

  interface SouthGateChoreoState {
    runId: number;
    stageIdx: number;
    stageElapsedSec: number;
    clipPrevTimeSec: number;
    walkStartX: number;
    walkStartZ: number;
    walkStartYaw: number;
    walkDurSec: number;
    committed: boolean;
  }
  let southGateChoreo: SouthGateChoreoState | null = null;

  // Decoupled heavy wrought-iron visual swing physics (`2.65 s` per wing) driven from exact `pushContact` markers!
  const visualSouthGateSwing = {
    leftActive: false,
    leftElapsedSec: 0,
    rightActive: false,
    rightElapsedSec: 0,
  };

  const resetVisualSouthGateSwing = () => {
    visualSouthGateSwing.leftActive = false;
    visualSouthGateSwing.leftElapsedSec = 0;
    visualSouthGateSwing.rightActive = false;
    visualSouthGateSwing.rightElapsedSec = 0;
  };

  const setSouthGateVisualWithHeavySwing = (next: SouthGateRigState) => {
    courtyardAssembly.setSouthGateState({
      deadboltRetract01: next.deadboltRetract01,
      dropBoltLift01: next.dropBoltLift01,
      leftOpen01: visualSouthGateSwing.leftActive
        ? sampleHeavyIronGateSwing01(
            visualSouthGateSwing.leftElapsedSec,
            SOUTH_GATE_LEAF_SWING_DURATION_SEC
          )
        : next.leftOpen01,
      rightOpen01: visualSouthGateSwing.rightActive
        ? sampleHeavyIronGateSwing01(
            visualSouthGateSwing.rightElapsedSec,
            SOUTH_GATE_LEAF_SWING_DURATION_SEC
          )
        : next.rightOpen01,
    });
  };

  const restoreSteadyKeyAndGateFromProgress = () => {
    resetVisualSouthGateSwing();
    const earned = syncedProgress.keyEarned === true || syncedProgress.southGateOpen === true;
    const unlocked = syncedProgress.southGateOpen === true;
    const pending = earned && !unlocked && syncedProgress.keyPresentationPending === true;
    settleSouthGateAndKey({
      kit: southGateKeyKit,
      state: southGateRigState,
      setSouthGateState: courtyardAssembly.setSouthGateState,
      earned,
      unlocked,
      presentationPending: pending,
    });
  };
  // Apply initial persisted open/closed gate state immediately before first frame
  restoreSteadyKeyAndGateFromProgress();

  const ensureSouthGateKeyMountedOnCurrentActor = () => {
    if (!loadedSouthGateAssets || !devGlbRuntime) return;
    devGlbRuntime.registerExternalClips(loadedSouthGateAssets.clips);
    const actorRoot = devGlbRuntime.getActiveActorRoot();
    if (!actorRoot || actorRoot === southGateMountedActorRoot) return;
    if (southGateKeyKit) {
      southGateKeyKit.detach();
      southGateKeyKit = null;
    }
    keyPresentationPivot.removeFromParent();
    keyFanfareFxGroup.visible = false;
    keyFanfareLight.intensity = 0;
    try {
      southGateKeyKit = mountSouthGateKeyOnActor({
        actor: actorRoot,
        keyScene: loadedSouthGateAssets.keyScene,
        keeperScene: loadedSouthGateAssets.keeperScene,
      });
      southGateMountedActorRoot = actorRoot;
      restoreSteadyKeyAndGateFromProgress();
      requestRender();
    } catch {
      southGateMountedActorRoot = null;
    }
  };

  let southGateAssetsLoadState: 'loading' | 'loaded' | 'failed' = 'loading';

  void loadSouthGateKeyAssets({
    modelsBasePath: modelsRootBasePath,
    glbQueue: courtyardGlbQueue,
  })
    .then((assets) => {
      if (disposed) return;
      loadedSouthGateAssets = assets;
      southGateAssetsLoadState = assets ? 'loaded' : 'failed';
      ensureSouthGateKeyMountedOnCurrentActor();
      requestRender();
    })
    .catch(() => {
      southGateAssetsLoadState = 'failed';
      // Non-fatal in previews without secondary GLB access
    });

  let chairRelaxLoadStarted = false;
  const ensureChairRelaxClipsLoaded = () => {
    if (chairRelaxLoadStarted || disposed) return;
    chairRelaxLoadStarted = true;
    const url = `${modelsRootBasePath}animations/Odysseus-ChairRelax.glb`;
    void courtyardGlbQueue
      .load(url, 5)
      .then((gltf) => {
        if (disposed || !gltf) return;
        devGlbRuntime?.registerChairRelaxGltf(gltf);
        requestRender();
      })
      .catch(() => {
        // Non-fatal in previews without secondary GLB access
      });
  };

  const finishKeyPresentation = (acknowledgeSave: boolean, cancelAudio = false) => {
    if (cancelAudio) {
      options.onSouthGateKeyFanfareCancel?.();
    }
    keyPresentationChoreo = null;
    keyFanfareFxGroup.visible = false;
    keyFanfareLight.intensity = 0;
    keyPresentationPivot.removeFromParent();
    if (acknowledgeSave) {
      const saved = options.onKeyPresentationComplete ? options.onKeyPresentationComplete() : true;
      if (saved) {
        syncedProgress = {
          ...syncedProgress,
          keyEarned: true,
          keyPresentationPending: false,
        };
      }
    }
    restoreSteadyKeyAndGateFromProgress();
  };

  const cancelSouthGateUnlock = (restoreSafeCourtyardPos: boolean) => {
    if (!southGateChoreo) return;
    const wasCommitted = southGateChoreo.committed;
    southGateChoreo = null;
    options.onSouthGateAudioEvent?.('cancelCreak');
    if (!wasCommitted) {
      restoreSteadyKeyAndGateFromProgress();
    }
    if (restoreSafeCourtyardPos && navState.floorLevel === 'courtyard' && navState.wizardZ > 37.04) {
      navState.wizardZ = SOUTH_GATE_SAFE_APPROACH.z;
      navState.targetWizardZ = SOUTH_GATE_SAFE_APPROACH.z;
      devGlbRuntime?.markPositionReset();
    }
  };

  const startAcceptKeyPresentation = (): boolean => {
    if (
      keyPresentationChoreo ||
      southGateChoreo ||
      doorChoreography ||
      benchSitState ||
      cottageDoorStepBack ||
      syncedProgress.keyEarned !== true ||
      syncedProgress.keyPresentationPending !== true ||
      syncedProgress.southGateOpen === true
    ) {
      return false;
    }
    ensureSouthGateKeyMountedOnCurrentActor();
    // Wait briefly if the 414 KB Priority-0 key + clip bundle is still finishing decode so we never skip the 3D presentation!
    if (!options.reducedMotion && southGateAssetsLoadState === 'loading' && !southGateKeyKit) {
      return false;
    }
    devGlbRuntime?.cancelReviewAction();
    clearV4ManualInput();
    const canPlayClip =
      !options.reducedMotion &&
      Boolean(southGateKeyKit) &&
      Boolean(southGateMountedActorRoot) &&
      Boolean(devGlbRuntime?.hasExternalClip('AcceptKey'));
    if (!canPlayClip || !southGateKeyKit || !southGateMountedActorRoot) {
      options.onSouthGateKeyFanfareStart?.();
      finishKeyPresentation(true, false);
      return true;
    }
    const spec = SOUTH_GATE_KEY_CLIPS.AcceptKey.presentedKeyActorLocal!;
    keyPresentationPivot.position.set(spec.m[0], spec.m[1], spec.m[2]);
    keyPresentationPivot.quaternion.set(spec.xyzw[0], spec.xyzw[1], spec.xyzw[2], spec.xyzw[3]).normalize();
    southGateMountedActorRoot.add(keyPresentationPivot);
    keyPresentationPivot.updateMatrixWorld(true);
    southGateKeyKit.accept(keyPresentationPivot);
    keyPresentationChoreo = {
      runId: ++keyChoreographyRunId,
      prevTimeSec: -1,
      elapsedSec: 0,
      anchorFloorLevel: navState.floorLevel,
      anchorX: navState.wizardX,
      anchorY: navState.wizardY,
      anchorZ: navState.wizardZ,
      anchorYaw: navState.wizardBodyYaw,
    };
    updateKeyFanfareVisuals(0, navState.wizardX, navState.wizardY, navState.wizardZ);
    options.onSouthGateKeyFanfareStart?.();
    ensureMotionLoop();
    return true;
  };

  const startSouthGateUnlockInternal = (): boolean => {
    if (
      southGateChoreo ||
      keyPresentationChoreo ||
      syncedProgress.keyEarned !== true ||
      syncedProgress.southGateOpen === true ||
      navState.floorLevel !== 'courtyard'
    ) {
      return false;
    }
    doorChoreography = null;
    benchSitState = null;
    activeSeatedBenchId = null;
    cottageDoorStepBack = null;
    resetVisualSouthGateSwing();
    devGlbRuntime?.cancelReviewAction();
    clearV4ManualInput();
    ensureSouthGateKeyMountedOnCurrentActor();

    const requiredClips: readonly SouthGateKeyClipName[] = [
      'DrawKey',
      'UseKeyUnlock',
      'StowKey',
      'PushSouthGateLeft',
      'LiftSouthGateDropBolt',
      'PushSouthGateRight',
    ];
    const hasAllClips =
      !options.reducedMotion &&
      Boolean(southGateKeyKit) &&
      Boolean(southGateLockTipTarget) &&
      requiredClips.every((c) => Boolean(devGlbRuntime?.hasExternalClip(c)));

    if (!hasAllClips) {
      // Reduced-motion or Lite/fallback atomic open + durable save
      settleSouthGateAndKey({
        kit: southGateKeyKit,
        state: southGateRigState,
        setSouthGateState: courtyardAssembly.setSouthGateState,
        earned: true,
        unlocked: true,
      });
      const saved = options.onSouthGateOpened ? options.onSouthGateOpened() : true;
      if (saved) {
        syncedProgress = {
          ...syncedProgress,
          keyEarned: true,
          keyPresentationPending: false,
          southGateOpen: true,
        };
      } else {
        restoreSteadyKeyAndGateFromProgress();
      }
      requestRender();
      return saved;
    }

    const firstStage = SOUTH_GATE_UNLOCK_STAGES[0]!;
    const dist =
      firstStage.kind === 'walk'
        ? Math.hypot(firstStage.toX - navState.wizardX, firstStage.toZ - navState.wizardZ)
        : 0;
    southGateChoreo = {
      runId: ++keyChoreographyRunId,
      stageIdx: 0,
      stageElapsedSec: 0,
      clipPrevTimeSec: -1,
      walkStartX: navState.wizardX,
      walkStartZ: navState.wizardZ,
      walkStartYaw: navState.wizardBodyYaw,
      walkDurSec: firstStage.kind === 'walk' ? Math.max(0.25, dist / firstStage.speedMps) : 0,
      committed: false,
    };
    ensureMotionLoop();
    return true;
  };

  const skipActiveKeyChoreographyInternal = () => {
    if (keyPresentationChoreo) {
      finishKeyPresentation(true, keyPresentationChoreo.elapsedSec < 2.85);
      requestRender();
      return;
    }
    if (southGateChoreo) {
      const wasCommitted = southGateChoreo.committed;
      southGateChoreo = null;
      options.onSouthGateAudioEvent?.('cancelCreak');
      if (!wasCommitted) {
        const saved = options.onSouthGateOpened ? options.onSouthGateOpened() : true;
        if (saved) {
          syncedProgress = {
            ...syncedProgress,
            keyEarned: true,
            keyPresentationPending: false,
            southGateOpen: true,
          };
        }
      }
      restoreSteadyKeyAndGateFromProgress();
      if (!syncedProgress.southGateOpen && navState.floorLevel === 'courtyard' && navState.wizardZ > 37.04) {
        navState.wizardX = SOUTH_GATE_SAFE_APPROACH.x;
        navState.wizardZ = SOUTH_GATE_SAFE_APPROACH.z;
        navState.targetWizardX = SOUTH_GATE_SAFE_APPROACH.x;
        navState.targetWizardZ = SOUTH_GATE_SAFE_APPROACH.z;
        navState.wizardBodyYaw = SOUTH_GATE_SAFE_APPROACH.yawRad;
        devGlbRuntime?.markPositionReset();
      }
      requestRender();
    }
  };

  const syncProgressStateInternal = (
    nextProgress: UserProgress,
    selectedSubjectId?: SubjectId | null
  ) => {
    syncedProgress = nextProgress;
    scoreboardViewModel = buildGreatHallScoreboardViewModel(nextProgress);
    if (selectedSubjectId !== undefined) {
      selectedScoreboardSubjectId = selectedSubjectId;
    }
    scoreboardRevisionCounter += 1;
    scoreboardRevisionKey = `${scoreboardRevisionCounter}:${selectedScoreboardSubjectId ?? 'overview'}`;
    if (
      nextProgress.keyEarned === true &&
      nextProgress.keyPresentationPending === true &&
      nextProgress.southGateOpen !== true
    ) {
      cancelReturnAutoWalk();
    }
    if (!keyPresentationChoreo && !southGateChoreo) {
      restoreSteadyKeyAndGateFromProgress();
    }
    requestRender();
  };

  const tryMountBundledOrDevCharacter = (): boolean => {
    const rt = ensureCharacterRuntimeSync();
    if (!rt) return false;
    if (isDevSessionOverride()) {
      const sess = getDevGlbSessionState();
      if (sess.cachedAsset) {
        const mountedSync = rt.mountFromSessionTemplateIfAvailable();
        if (!mountedSync) {
          void rt.hydrateFromSession();
        }
        return mountedSync;
      }
    }
    return rt.mountFromBundledTemplateIfAvailable();
  };

  // Synchronously mount cached bundled v4 (or dev override) BEFORE compiler prewarm and frame 0
  if (!tryMountBundledOrDevCharacter()) {
    void ensureBundledOdysseusV4Loaded(bundledV4Url).catch(() => {
      // Handled via reactive bundled loader error state & UI retry cover
    });
  }

  const unsubscribeBundledV4 = subscribeBundledOdysseusV4(() => {
    if (disposed) return;
    if (isDevSessionOverride() && getDevGlbSessionState().cachedAsset !== null) {
      return;
    }
    const rt = ensureCharacterRuntimeSync();
    if (!rt || rt.isExplorerV4Active()) return;
    if (rt.mountFromBundledTemplateIfAvailable()) {
      if (!isSoftwareGl && !fireTv.isFireTv && !contextRecovery.isLost()) {
        rt.prewarmV4DissolveShader(renderer, camera);
      }
      const pendingGoalDist = Math.hypot(
        navState.targetWizardX - navState.wizardX,
        navState.targetWizardZ - navState.wizardZ
      );
      clearV4ManualInput();
      if (pendingGoalDist > 0.05 && !navState.crossingSubjectId) {
        v4GoalTarget = { x: navState.targetWizardX, z: navState.targetWizardZ };
        v4Mode = 'goal';
      }
      ensureMotionLoop();
      requestRender();
    }
  });

  if (!isSoftwareGl && !fireTv.isFireTv) {
    // Temporarily unhide exterior courtyard + sky dome during boot shader compile so opening
    // the Great Hall oak doors never triggers a first-visibility GLSL compilation freeze!
    const prevExtVis = exteriorWorldGroup.visible;
    const prevSkyVis = courtyardAssembly.skyDomeMesh.visible;
    exteriorWorldGroup.visible = true;
    courtyardAssembly.skyDomeMesh.visible = true;
    renderer.compile(scene, camera);
    exteriorWorldGroup.visible = prevExtVis;
    courtyardAssembly.skyDomeMesh.visible = prevSkyVis;
    const initialRt = devGlbRuntime as GreatHallGlbCharacterRuntime | null;
    if (initialRt?.isExplorerV4Active()) {
      initialRt.prewarmV4DissolveShader(renderer, camera);
    }
  }

  const handleVisibilityChange = () => {
    if (disposed) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4DriveRight = 0;
      v4DriveForward = 0;
    } else if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  const handleResize = () => {
    if (disposed || contextRecovery.isLost()) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(320, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!isSoftwareGl) {
      renderer.setPixelRatio(computeStagePixelRatio(w, h));
    }
    renderer.setSize(w, h, false);
    requestRender();
  };
  window.addEventListener('resize', handleResize);

  const canCursorSteerFurther = () => {
    const yawActive = navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.1;
    const pitchActive =
      navState.pitchDrivenByCursor &&
      navState.cursorSteerY !== null &&
      Math.abs(navState.cursorSteerY) > 0.08 &&
      Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004;
    return yawActive || pitchActive;
  };

  let fireTvIdleWakeUntilMs = 0;

  const isCoreHallLocomotionOrCameraActive = () =>
    live3DReturnActive ||
    returnAutoWalkActive ||
    doorChoreography !== null ||
    benchSitState !== null ||
    cottageDoorStepBack !== null ||
    keyPresentationChoreo !== null ||
    southGateChoreo !== null ||
    visualSouthGateSwing.leftActive ||
    visualSouthGateSwing.rightActive ||
    abbeyValleyRuntime.getCottageDoorState().moving ||
    abbeyValleyRuntime.getVillageInnDoorState().moving ||
    pendingEagleFocus ||
    Math.abs(entranceDoorTarget01 - entranceDoorOpen01) > 0.002 ||
    navState.floorLevel === 'courtyard' ||
    navState.floorLevel === 'valley' ||
    wildlifeRuntime.isPeacockInsideHall() ||
    wildlifeRuntime.hasBirdInsideHall() ||
    v4TouchRoute.active ||
    (v4Mode === 'goal' && v4GoalTarget !== null) ||
    v4Mode === 'drive' ||
    v4Mode === 'wheel' ||
    navState.crossingSubjectId !== null ||
    navState.autoGlideSubjectId !== null ||
    canCursorSteerFurther() ||
    Math.abs(navState.walkSpeedMps) > 0.004 ||
    Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    ) > 0.006 ||
    Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.004 ||
    Math.abs(navState.targetGazePitch - navState.gazePitch) > 0.004 ||
    isCameraPovSettling(ensureGreatHallCameraPov(navState));

  const isNavMotionActive = () =>
    Boolean(devGlbRuntime?.isContinuousAnimationActive()) ||
    isCoreHallLocomotionOrCameraActive();

  const isFireTvHallMotionActive = (nowMs: number) =>
    nowMs < fireTvIdleWakeUntilMs ||
    Boolean(devGlbRuntime?.isReviewActionActive()) ||
    isCoreHallLocomotionOrCameraActive();

  const startBenchSitChoreo = (
    benchId: string,
    floorLevel: 'courtyard' | 'valley',
    pose: { readonly sitX: number; readonly sitY: number; readonly sitZ: number; readonly facingYawRad: number },
    mode: 'bench' | 'inn-armchair' = 'bench'
  ): boolean => {
    if (disposed || !devGlbRuntime) return false;
    if (mode === 'inn-armchair') {
      if (
        !devGlbRuntime.hasExternalClip('ChairSitDown') ||
        !devGlbRuntime.hasExternalClip('ChairSitRelaxIdle') ||
        !devGlbRuntime.hasExternalClip('ChairStandUp')
      ) {
        return false;
      }
    } else if (
      !devGlbRuntime.hasCourtyardAction('SitDown') ||
      !devGlbRuntime.hasCourtyardAction('SitIdle') ||
      !devGlbRuntime.hasCourtyardAction('StandUp')
    ) {
      return false;
    }
    doorChoreography = null;
    devGlbRuntime.cancelReviewAction();
    v4TouchRoute.end(true);
    v4Travel.reset();
    v4Mode = 'stop';
    v4GoalTarget = null;
    let viaX: number | undefined;
    let viaZ: number | undefined;
    if (mode === 'inn-armchair') {
      const il = worldToVillageInnLocal(navState.wizardX, navState.wizardZ);
      // Standing slot `[3.853, 2.627]` sits between `ReadingArmchair` (z >= 2.82) & `ReadingFootstool` (z <= 2.34).
      // Approach cleanly from the open west side (`[2.72, 2.627]`) whenever Odysseus starts in front of the ottoman!
      if (il.lz < 2.40 || il.lx > 4.35) {
        const s = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
        const sideW = villageInnLocalToWorld(s.sideApproachLocalX, s.sideApproachLocalZ);
        if (Math.hypot(sideW.x - navState.wizardX, sideW.z - navState.wizardZ) > 0.22) {
          viaX = sideW.x;
          viaZ = sideW.z;
        }
      }
    }
    const leg1Dist =
      viaX !== undefined && viaZ !== undefined
        ? Math.hypot(viaX - navState.wizardX, viaZ - navState.wizardZ)
        : 0;
    const leg2Dx = viaX !== undefined && viaZ !== undefined ? pose.sitX - viaX : pose.sitX - navState.wizardX;
    const leg2Dz = viaX !== undefined && viaZ !== undefined ? pose.sitZ - viaZ : pose.sitZ - navState.wizardZ;
    const dist = leg1Dist + Math.hypot(leg2Dx, leg2Dz);
    // Walk calmly (~1.05 m/s) facing travel direction -> come to a full stop & turn smoothly -> unhurried sit!
    const needsWalk = dist > 0.10;
    const walkYaw = needsWalk ? Math.atan2(-leg2Dx, -leg2Dz) : navState.wizardBodyYaw;
    const walkDurationSec = needsWalk ? Math.max(0.32, Math.min(2.6, dist / 1.05)) : 0;
    const turnAngleRad = Math.abs(normalizeAngleDelta(walkYaw, pose.facingYawRad));
    const turnDurationSec =
      turnAngleRad > 0.08
        ? Math.max(0.34, Math.min(0.68, (turnAngleRad / Math.PI) * 0.64))
        : needsWalk
          ? 0.24 // Brief calm settle pause after walking before bending knees into sit
          : 0;
    benchIdleTimerSec = 0;
    activeSeatedBenchId = null;
    benchSitState = {
      phase: needsWalk ? 'walk-to' : turnDurationSec > 0 ? 'turn-to' : 'sit-down',
      benchId,
      floorLevel,
      sitX: pose.sitX,
      sitY: pose.sitY,
      sitZ: pose.sitZ,
      facingYawRad: pose.facingYawRad,
      startX: navState.wizardX,
      startZ: navState.wizardZ,
      viaX,
      viaZ,
      startYaw: navState.wizardBodyYaw,
      walkYaw,
      walkDurationSec,
      turnDurationSec,
      elapsedSec: 0,
      standUpRate: 1.0,
      mode,
      cushionSettlePlayed: false,
      sighPlayed: false,
    };
    ensureMotionLoop();
    requestRender();
    return true;
  };

  const beginBenchSit = (bench: CourtyardBenchSpec): boolean => {
    const pose = computeBenchSitPose(bench);
    return startBenchSitChoreo(bench.id, 'courtyard', { ...pose, sitY: 0 }, 'bench');
  };

  const beginValleyBenchSit = (bench: AbbeyValleyBenchSpec): boolean => {
    const pose = computeValleyBenchSitPose(bench, navState.wizardX, navState.wizardZ);
    const isThickTimberBench =
      bench.id === 'valley-brook-east' || bench.id === 'valley-cottage-garden';
    let sitX = pose.sitX;
    let sitZ = pose.sitZ;
    if (isThickTimberBench) {
      // Shift +4.5 cm forward from the thicker 15.7 cm oak slab edge so Odysseus's draped robe clears the bench cleanly
      const fx = -Math.sin(pose.facingYawRad);
      const fz = -Math.cos(pose.facingYawRad);
      sitX += fx * 0.045;
      sitZ += fz * 0.045;
    }
    const localSurfY = sampleAbbeyValleySurface(sitX, sitZ, navState.valleyWalkOptions).y;
    const sitY = Math.max(pose.sitY, localSurfY);
    return startBenchSitChoreo(
      bench.id,
      'valley',
      {
        sitX,
        sitY,
        sitZ,
        facingYawRad: pose.facingYawRad,
      },
      'bench'
    );
  };

  const beginVillageInnArmchairSit = (): boolean => {
    const pose = computeVillageInnArmchairSitPose();
    // If current orbit places the camera behind the open entrance door side (`lx < 0.4, lz > 0.9`),
    // smoothly turn the default sitting camera toward the warm unobstructed parlor/hearth side!
    const curCamLocal = worldToVillageInnLocal(camera.position.x, camera.position.z);
    if (curCamLocal.lx < 0.4 && curCamLocal.lz > 0.9) {
      const parlorCamWorld = villageInnLocalToWorld(1.2, 0.25);
      const fwdX = pose.sitX - parlorCamWorld.x;
      const fwdZ = pose.sitZ - parlorCamWorld.z;
      navState.targetGazeYaw = Math.atan2(-fwdX, -fwdZ);
    }
    return startBenchSitChoreo(
      ABBEYFORD_VILLAGE_INN.readingArmchairSit.benchId,
      'valley',
      pose,
      'inn-armchair'
    );
  };

  // ── Universal Real-Time 3D Camera Occlusion Guard ("Never view Odysseus through a wall or door") ──
  const _camOcclRaycaster = new THREE.Raycaster();
  const _camOcclOrigin = new THREE.Vector3();
  const _camOcclTarget = new THREE.Vector3();
  const _camOcclDir = new THREE.Vector3();
  const _camOcclHits: THREE.Intersection[] = [];
  const camOcclMeshCache: THREE.Mesh[] = [];
  let camOcclCacheLastSec = -99;
  let camOcclCacheExteriorMode: boolean | null = null;
  let camOcclSmoothedScale = 1.0;

  const isSolidCameraOccluderMesh = (obj: THREE.Object3D): obj is THREE.Mesh => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh || !m.visible || (m as THREE.InstancedMesh).isInstancedMesh) return false;
    const nm = m.name.toLowerCase();
    // Always include hinged oak door leaves (`VillageInnDoorLeaf`, `CottageDoorLeaf`) as solid occluders!
    const isDoorLeaf = nm.includes('door');
    if (
      nm.includes('sky') ||
      nm.includes('water') ||
      nm.includes('brook') ||
      nm.includes('flame') ||
      nm.includes('smoke') ||
      nm.includes('halo') ||
      nm.includes('glow') ||
      nm.includes('glass') ||
      nm.includes('window') ||
      (!isDoorLeaf && nm.includes('leaf')) ||
      nm.includes('foliage') ||
      nm.includes('ivy') ||
      nm.includes('hedge') ||
      nm.includes('flower') ||
      nm.includes('grass') ||
      nm.includes('lawn') ||
      nm.includes('pasture') ||
      nm.includes('ground') ||
      nm.includes('gravel') ||
      nm.includes('flagstone') ||
      nm.includes('soil') ||
      nm.includes('shadow') ||
      nm.includes('decal') ||
      nm.includes('rug') ||
      nm.includes('steam') ||
      nm.includes('candle') ||
      nm.includes('dust') ||
      nm.includes('plaza') ||
      nm.includes('lane') ||
      nm.includes('footpath') ||
      nm.includes('kerb') ||
      nm.includes('hill') ||
      nm.includes('cloud') ||
      nm.includes('portal') ||
      nm.includes('vortex') ||
      nm.includes('banner')
    ) {
      return false;
    }
    const mat = m.material;
    if (Array.isArray(mat)) {
      if (mat.every((sub) => sub && (sub.transparent || (sub as THREE.MeshStandardMaterial).alphaTest > 0))) {
        return false;
      }
    } else if (mat) {
      if (mat.transparent || (mat as THREE.MeshStandardMaterial).alphaTest > 0) return false;
    }
    return true;
  };

  const refreshCamOcclCacheIfNeeded = (exteriorMode: boolean, nowSec: number) => {
    if (camOcclCacheExteriorMode === exteriorMode && nowSec - camOcclCacheLastSec < 1.2) return;
    camOcclCacheExteriorMode = exteriorMode;
    camOcclCacheLastSec = nowSec;
    camOcclMeshCache.length = 0;
    const roots: THREE.Object3D[] = exteriorMode
      ? [courtyardAssembly.rootGroup, abbeyValleyRuntime.group]
      : [staticArchGroup, vaultShellMesh];
    for (let ri = 0; ri < roots.length; ri++) {
      const root = roots[ri];
      if (!root || !root.visible) continue;
      root.traverse((obj) => {
        if (!obj.visible) return;
        if (isSolidCameraOccluderMesh(obj)) {
          camOcclMeshCache.push(obj);
        }
      });
    }
  };

  /**
   * Called on player movement inputs (scroll, WASD/stick, archway glide, door interact).
   * Does NOT fire on 360° camera orbit so the user can freely admire Odysseus seated on a bench!
   */
  const requestStandUpFromBench = (immediate = false): void => {
    benchIdleTimerSec = 0;
    if (!benchSitState) return;
    if (immediate || benchSitState.phase === 'walk-to' || benchSitState.phase === 'turn-to') {
      benchSitState = null;
      activeSeatedBenchId = null;
      benchIdleCooldownSec = 8.0;
      return;
    }
    if (benchSitState.phase === 'sit-down' || benchSitState.phase === 'sit-idle') {
      benchSitState.phase = 'stand-up';
      benchSitState.elapsedSec = 0;
      benchSitState.standUpRate = 1.08;
      activeSeatedBenchId = null;
      benchIdleCooldownSec = 10.0;
      ensureMotionLoop();
      requestRender();
    }
  };

  const resetCenterAisleEntranceState = () => {
    doorChoreography = null;
    benchSitState = null;
    activeSeatedBenchId = null;
    benchIdleTimerSec = 0;
    benchIdleCooldownSec = 0;
    devGlbRuntime?.cancelReviewAction();
    v4TouchRoute.end(true);
    navState.autoGlideSubjectId = null;
    navState.crossingSubjectId = null;
    navState.crossingProgress01 = 0;
    navState.desktopWheelSteerSign = 0;
    navState.walkSpeedMps = 0;
    navState.sprintBlend01 = 0;
    navState.stridePhaseRad = TAKEOFF_FIRST_STEP_PHASE_FRAC * Math.PI;
    navState.lastFootstepIndex = 0;
    navState.nextFootstepSide = 'left';
    deliberateFocusSubjectId = null;
    v4SelectedArchwayId = undefined;
    lastAimedRef = null;
    hadFiniteDestination = false;
    v4Travel.reset();
    v4Mode = 'stop';
    v4DriveRight = 0;
    v4DriveForward = 0;
    v4GoalTarget = null;
    pendingGroundedWheelMeters = 0;
    returnAutoWalkActive = false;
    returnAutoWalkElapsedSec = 0;
    navState.wizardX = 0;
    navState.wizardY = 0;
    navState.wizardZ = HALL_START_Z;
    navState.floorLevel = 'main';
    navState.stairSide = 0;
    navState.targetWizardX = 0;
    navState.targetWizardZ = HALL_START_Z;
    navState.parallaxX = 0;
    navState.parallaxY = 0;
    navState.cursorSteerX = null;
    navState.cursorSteerY = null;
    navState.pitchDrivenByCursor = false;
    navState.targetGazePitch = 0.025;
    navState.gazePitch = 0.025;
    navState.targetGazeYaw = 0;
    navState.gazeYaw = 0;
    navState.wizardBodyYaw = 0;
    devGlbRuntime?.markPositionReset();
  };

  const cancelReturnAutoWalk = () => {
    if (!returnAutoWalkActive) return;
    returnAutoWalkActive = false;
    returnAutoWalkElapsedSec = 0;
    if (
      v4Mode === 'goal' &&
      v4GoalTarget &&
      !v4GoalTarget.subjectId &&
      v4GoalTarget.z <= HALL_MIN_Z + 0.05
    ) {
      v4GoalTarget = null;
      v4Mode = 'stop';
      v4Travel.reset();
    }
    navState.targetWizardX = navState.wizardX;
    navState.targetWizardZ = navState.wizardZ;
  };

  const engageReturnMomentumWalk = (_distanceM?: number) => {
    if (disposed || navState.crossingSubjectId) return;
    if (
      syncedProgress.keyEarned === true &&
      syncedProgress.keyPresentationPending === true &&
      syncedProgress.southGateOpen !== true
    ) {
      cancelReturnAutoWalk();
      return;
    }
    devGlbRuntime?.cancelReviewAction();
    v4TouchRoute.end(true);
    navState.autoGlideSubjectId = null;
    navState.desktopWheelSteerSign = 0;
    deliberateFocusSubjectId = null;
    pendingGroundedWheelMeters = 0;
    returnAutoWalkActive = true;
    returnAutoWalkElapsedSec = 0;
    const goalX = 0;
    const goalZ = HALL_MIN_Z;
    navState.targetWizardX = goalX;
    navState.targetWizardZ = goalZ;
    navState.targetGazeYaw = 0;
    hadFiniteDestination = true;
    if (devGlbRuntime?.isExplorerV4Active()) {
      v4GoalTarget = { x: goalX, z: goalZ };
      v4Mode = 'goal';
    }
    if (stageLoopReady) {
      ensureMotionLoop();
      requestRender();
    }
  };

  const finishLive3DReturnIfActive = (fireCallbacks: boolean) => {
    if (!live3DReturnActive) return;
    live3DReturnActive = false;
    odieRig.group.visible = false;
    updateVolumetricVortex3DVfx(vortexVfx, {
      active: false,
      progress01: 0,
      intensity01: 0,
      timeSec: navState.timeSec,
    });
    const cb = live3DReturnOnComplete;
    live3DReturnOnComplete = undefined;
    if (fireCallbacks) {
      cb?.();
      options.onLive3DReturnComplete?.();
    }
  };

  const startLive3DHallReturn = (onComplete?: () => void) => {
    if (disposed) return;
    finishLive3DReturnIfActive(false);
    resetCenterAisleEntranceState();
    if (options.reducedMotion) {
      engageReturnMomentumWalk();
      onComplete?.();
      options.onLive3DReturnComplete?.();
      return;
    }
    const nowWallMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    live3DReturnActive = true;
    live3DReturnElapsedSec = 0;
    live3DReturnLastWallMs = nowWallMs;
    live3DReturnWalkTriggered = false;
    live3DReturnOnComplete = onComplete;
    if (stageLoopReady) {
      lastTickMs = nowWallMs;
      stepAndDraw();
      ensureMotionLoop();
      requestRender();
    }
  };

  const afterDraw = (cb: () => void) => {
    if (disposed || contextRecovery.isLost()) return;
    const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
      isSoftwareTimer = true;
      frameId = window.setTimeout(cb, 85);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let pollCount = 0;
    const poll = () => {
      if (disposed || contextRecovery.isLost()) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      pollCount++;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        isSoftwareTimer = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        isSoftwareTimer = true;
        frameId = window.setTimeout(cb, 85);
      }
    };
    isSoftwareTimer = true;
    frameId = window.setTimeout(poll, 5);
  };

  const portalsBuffer: ProjectedArchwayPortal[] = GREAT_HALL_ARCHWAYS.map((spec) => ({
    subjectId: spec.subjectId,
    spec,
    sx: 0,
    sy: 0,
    distanceM: 99,
    visible: false,
    focus01: 0,
    readyForScrollEntry: false,
  }));

  const stepAndDraw = () => {
    if (disposed || contextRecovery.isLost()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const isTabHidden =
      typeof document !== 'undefined' && document.visibilityState === 'hidden';
    const isExplorerV4 = Boolean(devGlbRuntime?.isExplorerV4Active());
    const isExplorerV3 = Boolean(devGlbRuntime?.isExplorerV3Active());
    const useV4TouchMove =
      isExplorerV4 &&
      v4TouchRoute.active &&
      !navState.autoGlideSubjectId &&
      !navState.crossingSubjectId;
    const maxStepDt = isSoftwareGl
      ? 2.4
      : (isExplorerV4 && !useV4TouchMove) || isExplorerV3
        ? 0.1
        : 0.45;
    const rawElapsedSec = isTabHidden ? 0 : (nowMs - lastTickMs) / 1000;
    const simDtSec = rawElapsedSec > 1e-6 ? Math.min(maxStepDt, rawElapsedSec) : 0;
    const totalDt = simDtSec > 0 ? simDtSec : 0.004;
    const nowSec = nowMs / 1000;
    lastTickMs = nowMs;

    // ── Two-Stage Giant Cathedral Door Choreography, South Gate Key & Bench-Sitting Idle ────────
    let activeCourtyardAction: CourtyardActionDrive | null = null;
    let activeExternalAction: ExternalActionDrive | null = null;
    let pendingKeyClipAdvance: {
      kind: 'accept' | 'gate';
      clipName: SouthGateKeyClipName;
      prevTimeSec: number;
      nowTimeSec: number;
      runId: number;
      finishedClip: boolean;
    } | null = null;
    let courtyardScriptedPose: {
      x: number;
      y?: number;
      z: number;
      yaw: number;
      floorLevel: GreatHallFloorLevel;
      movedDist: number;
    } | null = null;

    if (benchIdleCooldownSec > 0 && simDtSec > 0) {
      benchIdleCooldownSec = Math.max(0, benchIdleCooldownSec - simDtSec);
    }

    // Independently tick heavy wrought-iron South Gate leaf swings (`2.65 s` per wing) so each leaf glides
    // smoothly to rest at 75° even across the calm post-push pause & final walk back!
    if (visualSouthGateSwing.leftActive || visualSouthGateSwing.rightActive) {
      if (visualSouthGateSwing.leftActive) {
        visualSouthGateSwing.leftElapsedSec += simDtSec;
        if (visualSouthGateSwing.leftElapsedSec >= SOUTH_GATE_LEAF_SWING_DURATION_SEC) {
          visualSouthGateSwing.leftElapsedSec = SOUTH_GATE_LEAF_SWING_DURATION_SEC;
          visualSouthGateSwing.leftActive = false;
        }
      }
      if (visualSouthGateSwing.rightActive) {
        visualSouthGateSwing.rightElapsedSec += simDtSec;
        if (visualSouthGateSwing.rightElapsedSec >= SOUTH_GATE_LEAF_SWING_DURATION_SEC) {
          visualSouthGateSwing.rightElapsedSec = SOUTH_GATE_LEAF_SWING_DURATION_SEC;
          visualSouthGateSwing.rightActive = false;
        }
      }
      setSouthGateVisualWithHeavySwing(southGateRigState);
    }

    if (keyPresentationChoreo) {
      const kp = keyPresentationChoreo;
      const clipSpec = SOUTH_GATE_KEY_CLIPS.AcceptKey;
      const prevT = kp.prevTimeSec;
      // Snappy 1.85x reach-in (`0..0.70 s` clip time completes in `0.38 s` wall-clock matching compressed fanfare),
      // then natural 1.0x admire & belt-stow!
      const keyClipRate = kp.elapsedSec < 0.70 ? 1.85 : 1.0;
      kp.elapsedSec = Math.min(clipSpec.duration, kp.elapsedSec + simDtSec * keyClipRate);
      const nowT = kp.elapsedSec;
      kp.prevTimeSec = nowT;
      courtyardScriptedPose = {
        x: kp.anchorX,
        y: kp.anchorY,
        z: kp.anchorZ,
        yaw: kp.anchorYaw,
        floorLevel: kp.anchorFloorLevel,
        movedDist: 0,
      };
      activeExternalAction = {
        clip: 'AcceptKey',
        timeSec: nowT,
        weight01: 1,
      };
      pendingKeyClipAdvance = {
        kind: 'accept',
        clipName: 'AcceptKey',
        prevTimeSec: prevT,
        nowTimeSec: nowT,
        runId: kp.runId,
        finishedClip: nowT >= clipSpec.duration - 1e-4,
      };
    } else if (southGateChoreo) {
      const sg = southGateChoreo;
      const stage = SOUTH_GATE_UNLOCK_STAGES[sg.stageIdx];
      if (!stage) {
        southGateChoreo = null;
      } else if (stage.kind === 'walk') {
        const prevU = sg.walkDurSec > 1e-4 ? Math.min(1, sg.stageElapsedSec / sg.walkDurSec) : 1;
        const prevEase = prevU * prevU * (3 - 2 * prevU);
        const prevX = sg.walkStartX + (stage.toX - sg.walkStartX) * prevEase;
        const prevZ = sg.walkStartZ + (stage.toZ - sg.walkStartZ) * prevEase;

        sg.stageElapsedSec += simDtSec;
        const u = sg.walkDurSec > 1e-4 ? Math.min(1, sg.stageElapsedSec / sg.walkDurSec) : 1;
        const easeU = u * u * (3 - 2 * u);
        const nextX = sg.walkStartX + (stage.toX - sg.walkStartX) * easeU;
        const nextZ = sg.walkStartZ + (stage.toZ - sg.walkStartZ) * easeU;
        const travelDx = stage.toX - sg.walkStartX;
        const travelDz = stage.toZ - sg.walkStartZ;
        const usePathYaw = !stage.guardClip && Math.hypot(travelDx, travelDz) > 0.35 && u < 0.72;
        const desiredYaw = usePathYaw ? Math.atan2(-travelDx, -travelDz) : stage.toYaw;
        const nextYaw = lerpAngleShortest(sg.walkStartYaw, desiredYaw, Math.min(1, u * 3.0));
        const movedDist = Math.hypot(nextX - prevX, nextZ - prevZ);

        courtyardScriptedPose = {
          x: nextX,
          z: nextZ,
          yaw: nextYaw,
          floorLevel: 'courtyard',
          movedDist,
        };
        if (stage.guardClip) {
          activeExternalAction = {
            clip: stage.guardClip,
            timeSec: stage.guardTime ?? 0,
            weight01: Math.min(1, u * 3.5),
            upperOnly: true,
          };
        }
        if (u >= 1 - 1e-4) {
          sg.stageIdx += 1;
          sg.stageElapsedSec = 0;
          sg.clipPrevTimeSec = -1;
          const nextStage = SOUTH_GATE_UNLOCK_STAGES[sg.stageIdx];
          if (!nextStage) {
            southGateChoreo = null;
          } else if (nextStage.kind === 'walk') {
            sg.walkStartX = stage.toX;
            sg.walkStartZ = stage.toZ;
            sg.walkStartYaw = stage.toYaw;
            sg.walkDurSec = Math.max(
              0.25,
              Math.hypot(nextStage.toX - stage.toX, nextStage.toZ - stage.toZ) / nextStage.speedMps
            );
          }
        }
      } else if (stage.kind === 'wait') {
        sg.stageElapsedSec += simDtSec;
        courtyardScriptedPose = {
          x: stage.stanceX,
          z: stage.stanceZ,
          yaw: stage.stanceYaw,
          floorLevel: 'courtyard',
          movedDist: 0,
        };
        if (sg.stageElapsedSec >= stage.durationSec - 1e-4) {
          sg.stageIdx += 1;
          sg.stageElapsedSec = 0;
          sg.clipPrevTimeSec = -1;
          const nextStage = SOUTH_GATE_UNLOCK_STAGES[sg.stageIdx];
          if (!nextStage) {
            southGateChoreo = null;
          } else if (nextStage.kind === 'walk') {
            sg.walkStartX = stage.stanceX;
            sg.walkStartZ = stage.stanceZ;
            sg.walkStartYaw = stage.stanceYaw;
            sg.walkDurSec = Math.max(
              0.25,
              Math.hypot(nextStage.toX - stage.stanceX, nextStage.toZ - stage.stanceZ) /
                nextStage.speedMps
            );
          }
        }
      } else {
        const clipSpec = SOUTH_GATE_KEY_CLIPS[stage.clipName];
        const prevT = sg.clipPrevTimeSec;
        sg.stageElapsedSec = Math.min(clipSpec.duration, sg.stageElapsedSec + simDtSec);
        const nowT = sg.stageElapsedSec;
        sg.clipPrevTimeSec = nowT;
        courtyardScriptedPose = {
          x: stage.stanceX,
          z: stage.stanceZ,
          yaw: stage.stanceYaw,
          floorLevel: 'courtyard',
          movedDist: 0,
        };
        activeExternalAction = {
          clip: stage.clipName,
          timeSec: nowT,
          weight01: 1,
        };
        pendingKeyClipAdvance = {
          kind: 'gate',
          clipName: stage.clipName,
          prevTimeSec: prevT,
          nowTimeSec: nowT,
          runId: sg.runId,
          finishedClip: nowT >= clipSpec.duration - 1e-4,
        };
      }
    } else if (doorChoreography) {
      const dc = doorChoreography;
      activeEntranceDoorLeaf = dc.leaf;
      const floorForLeaf = dc.leaf === 'right' ? 'courtyard' : 'main';
      if (dc.phase === 'walk-to') {
        const prevU =
          dc.walkDurationSec > 1e-4 ? Math.min(1, dc.phaseElapsedSec / dc.walkDurationSec) : 1;
        const prevEaseU = prevU * prevU * (3 - 2 * prevU);
        const prevScriptX = dc.startX + (dc.targetX - dc.startX) * prevEaseU;
        const prevScriptZ = dc.startZ + (dc.targetZ - dc.startZ) * prevEaseU;

        dc.phaseElapsedSec += simDtSec;
        const u =
          dc.walkDurationSec > 1e-4 ? Math.min(1, dc.phaseElapsedSec / dc.walkDurationSec) : 1;
        const easeU = u * u * (3 - 2 * u);
        const nextX = dc.startX + (dc.targetX - dc.startX) * easeU;
        const nextZ = dc.startZ + (dc.targetZ - dc.startZ) * easeU;
        // Face forward along travel path cleanly (never sideways sliding!)
        const turnToPath01 = Math.min(1, u * 3.5);
        const nextYaw = lerpAngleShortest(dc.startYaw, dc.walkYaw, turnToPath01);
        const movedDist = Math.hypot(nextX - prevScriptX, nextZ - prevScriptZ);
        courtyardScriptedPose = {
          x: nextX,
          z: nextZ,
          yaw: nextYaw,
          floorLevel: floorForLeaf,
          movedDist,
        };
        if (u >= 1 - 1e-4) {
          dc.phaseElapsedSec = 0;
          dc.startYaw = nextYaw;
          if (dc.turnDurationSec > 1e-3) {
            dc.phase = 'turn-to';
          } else {
            dc.phase = 'play';
            dc.timeSec = 0;
          }
        }
      } else if (dc.phase === 'turn-to') {
        dc.phaseElapsedSec += simDtSec;
        const u =
          dc.turnDurationSec > 1e-4 ? Math.min(1, dc.phaseElapsedSec / dc.turnDurationSec) : 1;
        const easeU = u * u * (3 - 2 * u);
        const nextYaw = lerpAngleShortest(dc.startYaw, dc.targetYaw, easeU);
        courtyardScriptedPose = {
          x: dc.targetX,
          z: dc.targetZ,
          yaw: nextYaw,
          floorLevel: floorForLeaf,
          movedDist: 0,
        };
        if (u >= 1 - 1e-4) {
          dc.phase = 'play';
          dc.timeSec = 0;
        }
      } else {
        dc.timeSec += simDtSec;
        const sample = evaluateGiantDoorChoreography(dc.clip, dc.timeSec);
        if (sample.pastRingGrasp && !dc.soundPlayed) {
          dc.soundPlayed = true;
          options.onDoorSound?.(true);
        }
        entranceDoorOpen01 = sample.doorOpen01;
        entranceDoorTarget01 = 1;
        courtyardScriptedPose = {
          x: sample.rootX,
          z: sample.rootZ,
          yaw: sample.yawRad,
          floorLevel: floorForLeaf,
          movedDist: 0,
        };
        activeCourtyardAction = {
          clip: dc.clip,
          timeSec: sample.clipTimeSec,
          weight01: sample.blendWeight01,
        };
        if (sample.done) {
          entranceDoorOpen01 = 1;
          entranceDoorTarget01 = 1;
          doorChoreography = null;
        }
      }
    } else if (benchSitState) {
      const bs = benchSitState;
      if (bs.phase === 'walk-to') {
        const sampleWalkPos = (easeU: number): { x: number; z: number; segYaw: number } => {
          if (bs.viaX !== undefined && bs.viaZ !== undefined) {
            const d1 = Math.hypot(bs.viaX - bs.startX, bs.viaZ - bs.startZ);
            const d2 = Math.hypot(bs.sitX - bs.viaX, bs.sitZ - bs.viaZ);
            const tot = Math.max(1e-4, d1 + d2);
            const split = d1 / tot;
            if (easeU <= split) {
              const t1 = split > 1e-4 ? easeU / split : 1;
              return {
                x: bs.startX + (bs.viaX - bs.startX) * t1,
                z: bs.startZ + (bs.viaZ - bs.startZ) * t1,
                segYaw: Math.atan2(-(bs.viaX - bs.startX), -(bs.viaZ - bs.startZ)),
              };
            }
            const t2 = 1 - split > 1e-4 ? (easeU - split) / (1 - split) : 1;
            return {
              x: bs.viaX + (bs.sitX - bs.viaX) * t2,
              z: bs.viaZ + (bs.sitZ - bs.viaZ) * t2,
              segYaw: bs.walkYaw,
            };
          }
          return {
            x: bs.startX + (bs.sitX - bs.startX) * easeU,
            z: bs.startZ + (bs.sitZ - bs.startZ) * easeU,
            segYaw: bs.walkYaw,
          };
        };

        const prevU =
          bs.walkDurationSec > 1e-4 ? Math.min(1, bs.elapsedSec / bs.walkDurationSec) : 1;
        const prevEaseU = prevU * prevU * (3 - 2 * prevU);
        const prevPos = sampleWalkPos(prevEaseU);

        bs.elapsedSec += simDtSec;
        const u =
          bs.walkDurationSec > 1e-4 ? Math.min(1, bs.elapsedSec / bs.walkDurationSec) : 1;
        const easeU = u * u * (3 - 2 * u);
        const nextPos = sampleWalkPos(easeU);
        const nextX = nextPos.x;
        const nextZ = nextPos.z;
        const nextY =
          bs.floorLevel === 'valley'
            ? sampleAbbeyValleySurface(nextX, nextZ, navState.valleyWalkOptions).y
            : 0;
        // Face naturally along travel direction while walking calmly up to the bench/armchair
        const turnToPath01 = Math.min(1, u * 3.0);
        const nextYaw = lerpAngleShortest(bs.startYaw, nextPos.segYaw, turnToPath01);
        const movedDist = Math.hypot(nextX - prevPos.x, nextZ - prevPos.z);
        courtyardScriptedPose = {
          x: nextX,
          y: nextY,
          z: nextZ,
          yaw: nextYaw,
          floorLevel: bs.floorLevel,
          movedDist,
        };
        if (u >= 1 - 1e-4) {
          bs.elapsedSec = 0;
          bs.startYaw = nextYaw;
          bs.phase = bs.turnDurationSec > 1e-3 ? 'turn-to' : 'sit-down';
        }
      } else if (bs.phase === 'turn-to') {
        // Come to a calm full stop (`movedDist = 0`, feet planted in Idle!) and smoothly pivot back to the seat
        bs.elapsedSec += simDtSec;
        const u =
          bs.turnDurationSec > 1e-4 ? Math.min(1, bs.elapsedSec / bs.turnDurationSec) : 1;
        const easeU = u * u * (3 - 2 * u);
        const nextYaw = lerpAngleShortest(bs.startYaw, bs.facingYawRad, easeU);
        courtyardScriptedPose = {
          x: bs.sitX,
          y: bs.sitY,
          z: bs.sitZ,
          yaw: nextYaw,
          floorLevel: bs.floorLevel,
          movedDist: 0,
        };
        if (u >= 1 - 1e-4) {
          bs.phase = 'sit-down';
          bs.elapsedSec = 0;
        }
      } else if (bs.phase === 'sit-down') {
        bs.elapsedSec += simDtSec;
        courtyardScriptedPose = {
          x: bs.sitX,
          y: bs.sitY,
          z: bs.sitZ,
          yaw: bs.facingYawRad,
          floorLevel: bs.floorLevel,
          movedDist: 0,
        };
        if (bs.mode === 'inn-armchair') {
          const sitSpec = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
          const dur = sitSpec.sitDownDurationSec;
          const w = Math.min(1, bs.elapsedSec / 0.24);
          if (!bs.cushionSettlePlayed && bs.elapsedSec >= sitSpec.cushionSettleEventSec) {
            bs.cushionSettlePlayed = true;
            options.onChairRelaxSound?.('cushionSettle');
          }
          activeExternalAction = {
            clip: 'ChairSitDown',
            timeSec: Math.min(dur, bs.elapsedSec),
            weight01: w * w * (3 - 2 * w),
          };
          if (bs.elapsedSec >= dur - 1e-4) {
            bs.phase = 'sit-idle';
            bs.elapsedSec = 0;
            activeSeatedBenchId = bs.benchId;
          }
        } else {
          // Unhurried dignified 2.35s SitDown (`0.68x` clip pace + silky `0.30s` smoothstep ease-in from Idle!)
          const sitDownClipDur = 1.60;
          const sitDownWallDur = 2.35;
          const clipTime = Math.min(sitDownClipDur, (bs.elapsedSec / sitDownWallDur) * sitDownClipDur);
          const w = Math.min(1, bs.elapsedSec / 0.30);
          activeCourtyardAction = {
            clip: 'SitDown',
            timeSec: clipTime,
            weight01: w * w * (3 - 2 * w),
          };
          if (bs.elapsedSec >= sitDownWallDur - 1e-4) {
            bs.phase = 'sit-idle';
            bs.elapsedSec = 0;
            activeSeatedBenchId = bs.benchId;
          }
        }
      } else if (bs.phase === 'sit-idle') {
        bs.elapsedSec += simDtSec;
        activeSeatedBenchId = bs.benchId;
        courtyardScriptedPose = {
          x: bs.sitX,
          y: bs.sitY,
          z: bs.sitZ,
          yaw: bs.facingYawRad,
          floorLevel: bs.floorLevel,
          movedDist: 0,
        };
        if (bs.mode === 'inn-armchair') {
          const sitSpec = ABBEYFORD_VILLAGE_INN.readingArmchairSit;
          if (!bs.sighPlayed && bs.elapsedSec >= sitSpec.sighEventSec) {
            bs.sighPlayed = true;
            options.onChairRelaxSound?.('sigh');
          }
          activeExternalAction = {
            clip: 'ChairSitRelaxIdle',
            timeSec: bs.elapsedSec,
            weight01: 1.0,
          };
        } else {
          activeCourtyardAction = {
            clip: 'SitIdle',
            timeSec: bs.elapsedSec,
            weight01: 1.0,
          };
        }
      } else {
        bs.elapsedSec += simDtSec * bs.standUpRate;
        activeSeatedBenchId = null;
        courtyardScriptedPose = {
          x: bs.sitX,
          y: bs.sitY,
          z: bs.sitZ,
          yaw: bs.facingYawRad,
          floorLevel: bs.floorLevel,
          movedDist: 0,
        };
        if (bs.mode === 'inn-armchair') {
          const standUpDur = ABBEYFORD_VILLAGE_INN.readingArmchairSit.standUpDurationSec;
          const fadeOut = Math.max(0, Math.min(1, (standUpDur - bs.elapsedSec) / 0.20));
          activeExternalAction = {
            clip: 'ChairStandUp',
            timeSec: Math.min(standUpDur, bs.elapsedSec),
            weight01: fadeOut * fadeOut * (3 - 2 * fadeOut),
          };
          if (bs.elapsedSec >= standUpDur - 1e-4) {
            navState.exitingBenchId = bs.benchId;
            benchSitState = null;
          }
        } else {
          // Unhurried stand-up (1.30s clip)
          const standUpDur = 1.30;
          const fadeOut = Math.max(0, Math.min(1, (standUpDur - bs.elapsedSec) / 0.20));
          activeCourtyardAction = {
            clip: 'StandUp',
            timeSec: Math.min(standUpDur, bs.elapsedSec),
            weight01: fadeOut * fadeOut * (3 - 2 * fadeOut),
          };
          if (bs.elapsedSec >= standUpDur - 1e-4) {
            navState.exitingBenchId = bs.benchId;
            benchSitState = null;
          }
        }
      }
    } else if (cottageDoorStepBack) {
      const cs = cottageDoorStepBack;
      const prevU = cs.durationSec > 1e-4 ? Math.min(1, cs.elapsedSec / cs.durationSec) : 1;
      const prevEase = prevU * prevU * (3 - 2 * prevU);
      const prevX = cs.startX + (cs.targetX - cs.startX) * prevEase;
      const prevZ = cs.startZ + (cs.targetZ - cs.startZ) * prevEase;

      cs.elapsedSec += simDtSec;
      const u = cs.durationSec > 1e-4 ? Math.min(1, cs.elapsedSec / cs.durationSec) : 1;
      const easeU = u * u * (3 - 2 * u);
      const nextX = cs.startX + (cs.targetX - cs.startX) * easeU;
      const nextZ = cs.startZ + (cs.targetZ - cs.startZ) * easeU;
      const movedDist = Math.hypot(nextX - prevX, nextZ - prevZ);
      const desiredYaw = u < 0.58 ? cs.walkYaw : cs.targetYaw;
      const nextYaw = lerpAngleShortest(cs.startYaw, desiredYaw, Math.min(1, u * 2.8));
      const surfY = sampleAbbeyValleySurface(nextX, nextZ, navState.valleyWalkOptions).y;
      courtyardScriptedPose = {
        x: nextX,
        y: surfY,
        z: nextZ,
        yaw: nextYaw,
        floorLevel: 'valley',
        movedDist,
      };
      if (u >= 1 - 1e-4) {
        const targetOpen = cs.targetOpen;
        const doorKind = cs.doorKind ?? 'cottage';
        cottageDoorStepBack = null;
        if (doorKind === 'village-inn') {
          abbeyValleyRuntime.setVillageInnDoorOpen(targetOpen);
        } else {
          abbeyValleyRuntime.setCottageDoorOpen(targetOpen);
        }
        options.onDoorSound?.(targetOpen);
      }
    } else if (Math.abs(entranceDoorTarget01 - entranceDoorOpen01) > 1e-4) {
      // Fallback smooth weighty swing (closing doors, Fire TV Lite, reducedMotion, or distant toggle)
      const doorRate = options.reducedMotion ? 8.0 : 0.72;
      const stepDelta = Math.min(0.25, totalDt) * doorRate;
      if (entranceDoorTarget01 > entranceDoorOpen01) {
        entranceDoorOpen01 = Math.min(entranceDoorTarget01, entranceDoorOpen01 + stepDelta);
      } else {
        entranceDoorOpen01 = Math.max(entranceDoorTarget01, entranceDoorOpen01 - stepDelta);
      }
    }

    navState.entranceDoorOpen01 = entranceDoorOpen01;
    navState.entranceDoorLeaf = activeEntranceDoorLeaf;
    const doorSwingEased = doorChoreography
      ? entranceDoorOpen01
      : entranceDoorOpen01 * entranceDoorOpen01 * (3 - 2 * entranceDoorOpen01);
    if (leftEntranceDoorGroup) {
      // Negative Y rotation swings the Left (`-X`) leaf cleanly OUTWARD (`+Z`) into the splayed stone porch!
      // When Right leaf pulls open from outside, part Left leaf slightly ahead (`<= 22°`) so the exterior
      // weather-seal astragal clears the Right leaf's exterior face with zero intersection.
      const leftAngleRad =
        activeEntranceDoorLeaf === 'left'
          ? doorSwingEased * ENTRANCE_DOOR_MAX_SWING_RAD
          : Math.min(doorSwingEased * ENTRANCE_DOOR_MAX_SWING_RAD * 1.18, (22 * Math.PI) / 180);
      leftEntranceDoorGroup.rotation.y = -leftAngleRad;
    }
    if (rightEntranceDoorGroup) {
      // Positive Y rotation swings the Right (`+X`) leaf cleanly OUTWARD (`+Z`) into the splayed stone porch!
      rightEntranceDoorGroup.rotation.y =
        activeEntranceDoorLeaf === 'right' ? doorSwingEased * ENTRANCE_DOOR_MAX_SWING_RAD : 0;
    }

    let live3DReturnT01 = 0;
    if (live3DReturnActive) {
      const rawWallDtSec = isTabHidden
        ? 0
        : Math.max(0, Math.min(0.65, (nowMs - live3DReturnLastWallMs) / 1000));
      live3DReturnLastWallMs = nowMs;
      live3DReturnElapsedSec += rawWallDtSec;
      live3DReturnT01 = clampHall(
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC,
        0,
        1
      );
      if (live3DReturnT01 >= 0.84 && !live3DReturnWalkTriggered) {
        live3DReturnWalkTriggered = true;
        engageReturnMomentumWalk();
      }
    }

    if (returnAutoWalkActive && !isExplorerV4) {
      const slowPace = sampleReturnAutoWalkPaceMps(returnAutoWalkElapsedSec);
      returnAutoWalkElapsedSec += totalDt;
      if (navState.wizardZ <= HALL_MIN_Z + 0.08) {
        cancelReturnAutoWalk();
      } else {
        navState.targetWizardX = 0;
        navState.targetWizardZ = clampHall(
          navState.wizardZ - Math.max(0.55, slowPace * 0.55),
          HALL_MIN_Z,
          HALL_MAX_Z
        );
      }
    }

    const vw = Math.max(320, container.clientWidth || window.innerWidth);
    const vh = Math.max(320, container.clientHeight || window.innerHeight);
    const isPortraitMobile = vw < 680 && vh > vw;
    const reduced = Boolean(options.reducedMotion);

    const measuredPaceCapWorldMps = devGlbRuntime
      ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
      : undefined;

    const explorerMotion: ExplorerMotionAdapter | undefined =
      isExplorerV3 && !navState.sprintHeld && devGlbRuntime
        ? {
            computeStep: (subDt, intent01, remainingWorldM) =>
              devGlbRuntime!.computeExplorerStepSpeed(subDt, intent01, remainingWorldM),
            onPostCollision: (realizedWorldDist, subDt) =>
              devGlbRuntime!.syncExplorerRealizedSpeed(realizedWorldDist, subDt),
          }
        : undefined;

    let v4ArrivedThisTick = false;
    let v4RequestedMoveThisTick = false;
    const v4MeasuredPace = isExplorerV4 && Boolean(devGlbRuntime?.getSnapshot().measuredPaceEnabled);
    const v4UnitsPerModelM = isExplorerV4 && devGlbRuntime
      ? devGlbRuntime.getEffectiveUnitsPerModelMeter()
      : 1.0;

    const v4TravelMotion: V4GreatHallTravelAdapter | undefined =
      isExplorerV4 && !useV4TouchMove && devGlbRuntime
        ? {
            stepGoal: (dtStep, wx, wz, goalX, goalZ) => {
              const dx = goalX - wx;
              const dz = goalZ - wz;
              const distWorld = Math.hypot(dx, dz);
              if (distWorld <= 1e-4) {
                v4Travel.reset();
                return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
              }
              const step = v4Travel.step({
                dt: dtStep,
                now: nowSec,
                mode: 'goal',
                x: dx,
                z: dz,
                remaining: distWorld / v4UnitsPerModelM,
                measured: v4MeasuredPace,
              });
              const moveWorldX = step.x * v4UnitsPerModelM;
              const moveWorldZ = step.z * v4UnitsPerModelM;
              const reqDist = step.meters * v4UnitsPerModelM;
              if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
              return {
                nextX: wx + moveWorldX,
                nextZ: wz + moveWorldZ,
                requestedWorldDist: reqDist,
              };
            },
            stepFree: (dtStep, wx, wz, gazeYaw, yawDeltaRad) => {
              const fwdX = -Math.sin(gazeYaw);
              const fwdZ = -Math.cos(gazeYaw);
              const rightX = Math.cos(gazeYaw);
              const rightZ = -Math.sin(gazeYaw);

              if (v4Mode === 'drive') {
                const dirX = fwdX * v4DriveForward + rightX * v4DriveRight;
                const dirZ = fwdZ * v4DriveForward + rightZ * v4DriveRight;
                const amount = Math.min(1, Math.hypot(v4DriveRight, v4DriveForward));
                const driveWorldMps = v4DriveSprint ? 6.8 : 4.3;
                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'drive',
                  x: dirX,
                  z: dirZ,
                  amount,
                  measured: v4MeasuredPace,
                  maxPace: v4MeasuredPace
                    ? undefined
                    : driveWorldMps / Math.max(0.5, v4UnitsPerModelM),
                });
                const reqDist = step.meters * v4UnitsPerModelM;
                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                return {
                  nextX: wx + step.x * v4UnitsPerModelM,
                  nextZ: wz + step.z * v4UnitsPerModelM,
                  requestedWorldDist: reqDist,
                  intendedDirX: amount > 1e-3 ? dirX : 0,
                  intendedDirZ: amount > 1e-3 ? dirZ : 0,
                };
              }

              if (v4Mode === 'goal' && v4GoalTarget) {
                const dx = v4GoalTarget.x - wx;
                const dz = v4GoalTarget.z - wz;
                const distWorld = Math.hypot(dx, dz);
                if (distWorld <= 0.04) {
                  v4Travel.reset();
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                  v4ArrivedThisTick = true;
                  return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
                }
                const autoPace = returnAutoWalkActive
                  ? sampleReturnAutoWalkPaceMps(returnAutoWalkElapsedSec)
                  : undefined;
                if (returnAutoWalkActive) {
                  returnAutoWalkElapsedSec += dtStep;
                }
                const steer = steerGoalAroundCentralMonuments(wx, wz, v4GoalTarget.x, v4GoalTarget.z);
                const steerDx = steer.x - wx;
                const steerDz = steer.z - wz;
                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'goal',
                  x: steerDx,
                  z: steerDz,
                  remaining: distWorld / v4UnitsPerModelM,
                  measured: returnAutoWalkActive ? false : v4MeasuredPace,
                  maxPace:
                    autoPace !== undefined
                      ? autoPace
                      : v4MeasuredPace
                        ? undefined
                        : 4.1 / Math.max(0.5, v4UnitsPerModelM),
                });
                const reqDist = step.meters * v4UnitsPerModelM;
                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                if (reqDist >= distWorld - 0.02) {
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                  v4ArrivedThisTick = true;
                }
                return {
                  nextX: wx + step.x * v4UnitsPerModelM,
                  nextZ: wz + step.z * v4UnitsPerModelM,
                  requestedWorldDist: reqDist,
                };
              }

              if (v4Mode === 'wheel') {
                const yawRate = dtStep > 1e-5 ? Math.abs(yawDeltaRad) / dtStep : 0;
                const turning = yawRate > 0.35;

                const step = v4Travel.step({
                  dt: dtStep,
                  now: nowSec,
                  mode: 'wheel',
                  x: fwdX,
                  z: fwdZ,
                  turning,
                  measured: v4MeasuredPace,
                });
                const nextX = wx + step.x * v4UnitsPerModelM;
                const nextZ = wz + step.z * v4UnitsPerModelM;
                const reqDist = step.meters * v4UnitsPerModelM;

                if (reqDist > 1e-5) v4RequestedMoveThisTick = true;
                return { nextX, nextZ, requestedWorldDist: reqDist };
              }

              v4Travel.step({
                dt: dtStep,
                now: nowSec,
                mode: 'stop',
                x: 0,
                z: 0,
              });
              return { nextX: wx, nextZ: wz, requestedWorldDist: 0 };
            },
            onPostCollision: (requestedWorldDist, realizedWorldDist) => {
              const stallRatio = v4Mode === 'goal' ? 0.25 : 0.06;
              if (requestedWorldDist > 1e-4 && realizedWorldDist < requestedWorldDist * stallRatio) {
                v4Travel.reset();
                if (v4Mode === 'goal') {
                  v4GoalTarget = null;
                  v4Mode = 'stop';
                  returnAutoWalkActive = false;
                  returnAutoWalkElapsedSec = 0;
                }
              }
            },
          }
        : undefined;

    const preRemDist = Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    );
    const stickMovingBefore =
      Boolean(navState.explorerStickActive) && (navState.explorerStickAgeSec ?? 0) < 0.12;
    if (!isExplorerV4) {
      if (!stickMovingBefore && preRemDist > 0.025 && navState.crossingSubjectId === null) {
        hadFiniteDestination = true;
      }
      if (stickMovingBefore) {
        hadFiniteDestination = false;
        deliberateFocusSubjectId = null;
      }
    }

    const staffGroundedLocked = Boolean(devGlbRuntime?.isStaffGroundedLocked());
    if (!staffGroundedLocked && Math.abs(pendingGroundedWheelMeters) > 1e-6) {
      v4Mode = 'wheel';
      v4Travel.wheel(pendingGroundedWheelMeters, Math.max(pendingGroundedWheelAtSec, nowSec));
      pendingGroundedWheelMeters = 0;
    }

    if (navState.exitingBenchId) {
      if (navState.floorLevel === 'courtyard') {
        const exitBench = COURTYARD_BENCHES.find((b) => b.id === navState.exitingBenchId);
        if (
          !exitBench ||
          Math.hypot(navState.wizardX - exitBench.x, navState.wizardZ - exitBench.z) > 0.90
        ) {
          navState.exitingBenchId = null;
        }
      } else if (navState.floorLevel === 'valley') {
        if (navState.exitingBenchId === ABBEYFORD_VILLAGE_INN.readingArmchairSit.benchId) {
          const chairPose = computeVillageInnArmchairSitPose();
          const ilExit = worldToVillageInnLocal(navState.wizardX, navState.wizardZ);
          if (
            ilExit.lx < 2.65 ||
            ilExit.lz < 1.38 ||
            Math.hypot(navState.wizardX - chairPose.sitX, navState.wizardZ - chairPose.sitZ) > 1.55
          ) {
            navState.exitingBenchId = null;
          }
        } else {
          const exitValleyBench = ABBEY_VALLEY_BENCHES.find((b) => b.id === navState.exitingBenchId);
          if (!exitValleyBench) {
            navState.exitingBenchId = null;
          } else {
            const fx = -Math.sin(exitValleyBench.facingYawRad);
            const fz = -Math.cos(exitValleyBench.facingYawRad);
            const rx = Math.cos(exitValleyBench.facingYawRad);
            const rz = -Math.sin(exitValleyBench.facingYawRad);
            const dx = navState.wizardX - exitValleyBench.x;
            const dz = navState.wizardZ - exitValleyBench.z;
            const localU = Math.abs(dx * rx + dz * rz);
            const localV = Math.abs(dx * fx + dz * fz);
            if (
              localU > exitValleyBench.halfLengthM + 0.56 ||
              localV > exitValleyBench.halfDepthM + 0.54
            ) {
              navState.exitingBenchId = null;
            }
          }
        }
      } else {
        navState.exitingBenchId = null;
      }
    }

    // Sync seated eye level, temporary First-Person pull-back during scripted oak door opening,
    // and step courtyard wildlife BEFORE camera solving so 2–3 ft bird chase & Animal First-Person
    // lock onto exact current-frame positions with zero 1-frame lag!
    navState.isSeatedOnBench =
      benchSitState !== null &&
      (benchSitState.phase === 'sit-idle' || benchSitState.phase === 'sit-down');
    const targetSuppressFp = doorChoreography !== null ? 1 : 0;
    navState.suppressFirstPerson01 =
      simDtSec > 1e-5
        ? dampHall(navState.suppressFirstPerson01 ?? 0, targetSuppressFp, 6.5, simDtSec)
        : targetSuppressFp;

    const preOutdoorBlend01 = computeOutdoorAtmosphereBlend01(
      navState.wizardX,
      navState.wizardZ,
      entranceDoorOpen01
    );
    const preShowExterior =
      preOutdoorBlend01 > 0.008 ||
      entranceDoorOpen01 > 0.008 ||
      navState.floorLevel === 'courtyard';
    wildlifeRuntime.setOutdoorVisible(preShowExterior);
    const activePov = ensureGreatHallCameraPov(navState);
    if (
      preShowExterior ||
      wildlifeRuntime.isPeacockInsideHall() ||
      wildlifeRuntime.hasBirdInsideHall()
    ) {
      const prevFwdX = -Math.sin(navState.gazeYaw);
      const prevFwdZ = -Math.cos(navState.gazeYaw);
      const prevOptZoom = activePov.focusTarget
        ? Math.pow(2.5, Math.max(0, Math.min(1, activePov.focusOptical01)))
        : activePov.zoomLevel > 1
          ? Math.pow(4.0, Math.max(0, Math.min(1, activePov.zoomLevel - 1)))
          : 1;
      wildlifeRuntime.update(
        simDtSec,
        {
          x: navState.wizardX,
          y: navState.wizardY,
          z: navState.wizardZ,
          speedMps: navState.walkSpeedMps,
          seatedBenchId: activeSeatedBenchId,
          doorOpen01: entranceDoorOpen01,
          doorLeaf: activeEntranceDoorLeaf,
        },
        reduced,
        {
          camX: camera.position.x,
          camY: camera.position.y,
          camZ: camera.position.z,
          fwdX: prevFwdX,
          fwdZ: prevFwdZ,
          opticalZoomFactor: prevOptZoom,
          focusedTargetId: activePov.focusTarget?.id ?? null,
        }
      );
    }

    let focusedWildlifeKin: ReturnType<typeof wildlifeRuntime.getTargetKinematicsById> = null;
    if (activePov.focusTarget && activePov.focusTarget.id.startsWith('wildlife:')) {
      const liveKin = wildlifeRuntime.getTargetKinematicsById(activePov.focusTarget.id);
      if (liveKin) {
        focusedWildlifeKin = liveKin;
        updateCameraFocusTargetKinematics(activePov, liveKin);
      } else {
        recenterGreatHallCamera(navState);
      }
    }

    abbeyValleyRuntime.update(simDtSec, navState.wizardX, navState.wizardZ);
    navState.southGateOpen = syncedProgress.southGateOpen === true;
    const baseValleyWalkOpts = abbeyValleyRuntime.getWalkOptions();
    navState.valleyWalkOptions = navState.exitingBenchId
      ? { ...baseValleyWalkOpts, ignoreBenchId: navState.exitingBenchId }
      : baseValleyWalkOpts;

    let frameMovedDist = 0;
    let res: ReturnType<typeof stepGreatHallState>;
    if (courtyardScriptedPose) {
      // Lock exact scripted door/bench root BEFORE stepping clock & free 360° camera orbit with
      // `skipWalkableClamp: true` — eliminates the 60 Hz clamp snap (`2.78m -> 2.10m`) that caused
      // machine-gun footsteps & leg blur during OpenDoorPush/OpenDoorPull!
      navState.wizardX = courtyardScriptedPose.x;
      navState.wizardY = courtyardScriptedPose.y ?? 0;
      navState.wizardZ = courtyardScriptedPose.z;
      navState.targetWizardX = courtyardScriptedPose.x;
      navState.targetWizardZ = courtyardScriptedPose.z;
      navState.wizardBodyYaw = courtyardScriptedPose.yaw;
      navState.floorLevel = courtyardScriptedPose.floorLevel;
      navState.stairSide = 0;
      res = stepGreatHallState(navState, simDtSec, {
        isPortraitMobile,
        reducedMotion: reduced,
        skipWalkableClamp: true,
      });
      // Re-assert exact scripted yaw & emit calm distance-locked footsteps strictly from true walk-to motion!
      navState.wizardBodyYaw = courtyardScriptedPose.yaw;
      frameMovedDist = courtyardScriptedPose.movedDist;
      navState.walkSpeedMps = simDtSec > 1e-4 ? frameMovedDist / simDtSec : 0;
      res.footstepSide = null;
      if (frameMovedDist > 1e-4) {
        navState.stridePhaseRad += (frameMovedDist / 1.18) * Math.PI;
        const stepIdx = Math.floor(navState.stridePhaseRad / Math.PI);
        if (stepIdx > navState.lastFootstepIndex) {
          navState.lastFootstepIndex = stepIdx;
          res.footstepSide = navState.nextFootstepSide;
          navState.nextFootstepSide = navState.nextFootstepSide === 'left' ? 'right' : 'left';
        }
        res.strideAmplitude01 = Math.min(1, navState.walkSpeedMps / 2.2);
      } else {
        res.strideAmplitude01 = 0;
      }
    } else if (staffGroundedLocked) {
      // Never translate the actor while the staff is lying on the ground during JumpingJacks
      // (including the brief 0.065s rapid floor-staff dissolve-out after player input interrupts).
      res = stepGreatHallState(navState, 0, {
        isPortraitMobile,
        reducedMotion: reduced,
      });
    } else if (isExplorerV4 && !useV4TouchMove) {
      if (simDtSec <= 0) {
        res = stepGreatHallState(navState, 0, {
          isPortraitMobile,
          reducedMotion: reduced,
          v4TravelMotion,
        });
      } else {
        let remDt = simDtSec;
        const firstDt = Math.min(0.045, remDt);
        const subPrevX0 = navState.wizardX;
        const subPrevZ0 = navState.wizardZ;
        res = stepGreatHallState(navState, firstDt, {
          isPortraitMobile,
          reducedMotion: reduced,
          v4TravelMotion,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
        if (navState.crossingSubjectId) {
          v4TouchRoute.end(false);
          clearV4ManualInput();
        }
        remDt -= firstDt;
        let accFootstep = res.footstepSide;
        let accCompletedEntry = res.completedEntrySubjectId;
        while (remDt > 1e-4) {
          const subDt = Math.min(0.045, remDt);
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          res = stepGreatHallState(navState, subDt, {
            isPortraitMobile,
            reducedMotion: reduced,
            v4TravelMotion,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
          if (navState.crossingSubjectId) {
            v4TouchRoute.end(false);
            clearV4ManualInput();
          }
          if (res.footstepSide) accFootstep = res.footstepSide;
          if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
          remDt -= subDt;
        }
        res.footstepSide = accFootstep;
        res.completedEntrySubjectId = accCompletedEntry;
      }
    } else if (useV4TouchMove) {
      // Exact original target-based movement, collision, and sill walk-through for mobile thumb wheel.
      if (simDtSec <= 0) {
        res = stepGreatHallState(navState, 0, {
          isPortraitMobile,
          reducedMotion: reduced,
        });
      } else {
        let remDt = simDtSec;
        const firstDt = Math.min(0.045, remDt);
        const subPrevX0 = navState.wizardX;
        const subPrevZ0 = navState.wizardZ;
        res = stepGreatHallState(navState, firstDt, {
          isPortraitMobile,
          reducedMotion: reduced,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
        if (navState.crossingSubjectId) {
          v4TouchRoute.end(false);
          clearV4ManualInput();
        }
        remDt -= firstDt;

        let accFootstep = res.footstepSide;
        let accCompletedEntry = res.completedEntrySubjectId;

        while (remDt > 1e-4) {
          const subDt = Math.min(0.045, remDt);
          const subPrevX = navState.wizardX;
          const subPrevZ = navState.wizardZ;
          res = stepGreatHallState(navState, subDt, {
            isPortraitMobile,
            reducedMotion: reduced,
          });
          frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
          if (navState.crossingSubjectId) {
            v4TouchRoute.end(false);
            clearV4ManualInput();
          }
          if (res.footstepSide) accFootstep = res.footstepSide;
          if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
          remDt -= subDt;
        }
        res.footstepSide = accFootstep;
        res.completedEntrySubjectId = accCompletedEntry;
      }

      if (!navState.crossingSubjectId) {
        if (v4TouchRoute.active && preRemDist > 0.025 && frameMovedDist < 1e-4 && simDtSec > 0.004) {
          v4TouchRoute.end(true);
        }
        const touchWasActive = v4TouchRoute.active;
        v4TouchRoute.afterNavigation();
        if (touchWasActive && !v4TouchRoute.active) {
          v4ArrivedThisTick = true;
        }
      }
    } else {
      let remDt = totalDt;
      const firstDt = Math.min(0.045, remDt);
      const subPrevX0 = navState.wizardX;
      const subPrevZ0 = navState.wizardZ;
      res = stepGreatHallState(navState, firstDt, {
        isPortraitMobile,
        reducedMotion: reduced,
        measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
        explorerMotion,
      });
      frameMovedDist += Math.hypot(navState.wizardX - subPrevX0, navState.wizardZ - subPrevZ0);
      remDt -= firstDt;

      let accFootstep = res.footstepSide;
      let accCompletedEntry = res.completedEntrySubjectId;

      while (remDt > 1e-4) {
        const subDt = Math.min(0.045, remDt);
        const subPrevX = navState.wizardX;
        const subPrevZ = navState.wizardZ;
        res = stepGreatHallState(navState, subDt, {
          isPortraitMobile,
          reducedMotion: reduced,
          measuredPaceMaxSpeedMps: measuredPaceCapWorldMps,
          explorerMotion,
        });
        frameMovedDist += Math.hypot(navState.wizardX - subPrevX, navState.wizardZ - subPrevZ);
        if (res.footstepSide) accFootstep = res.footstepSide;
        if (res.completedEntrySubjectId) accCompletedEntry = res.completedEntrySubjectId;
        remDt -= subDt;
      }
      res.footstepSide = accFootstep;
      res.completedEntrySubjectId = accCompletedEntry;
    }

    // In v4 mode, resolve the SINGLE source-of-truth archway selection via `archwayChoice`
    // AFTER collision so standing on the Biology (or any) pad locks it over incidental look changes
    // and clears cleanly on leaving the pad.
    if (isExplorerV4 && !navState.crossingSubjectId) {
      const usablePads = GREAT_HALL_ARCHWAYS.map((arch) => ({
        id: arch.subjectId,
        insidePad: isOnGreatHallArchwayPad(navState.wizardX, navState.wizardZ, arch),
        distance: Math.hypot(arch.worldX - navState.wizardX, arch.worldZ - navState.wizardZ),
      }));
      const currentPad = usablePads.find((p) => p.insidePad)?.id as SubjectId | undefined;
      if (v4WasOnPadId && !currentPad) {
        // Left the pad: clear pad preference cleanly
        if (v4SelectedArchwayId === v4WasOnPadId) {
          v4SelectedArchwayId = undefined;
        }
      }
      v4WasOnPadId = currentPad ?? null;

      const lookedAtId = res.aimed?.archway.subjectId;
      const chosenId = archwayChoice(v4SelectedArchwayId, lookedAtId, usablePads) as
        | SubjectId
        | undefined;
      v4SelectedArchwayId = chosenId;

      if (chosenId) {
        if (res.aimed?.archway.subjectId === chosenId) {
          if (currentPad === chosenId) {
            res.aimed = {
              ...res.aimed,
              focusStrength01: Math.max(res.aimed.focusStrength01, 0.92),
              readyForScrollEntry: true,
            };
          }
        } else {
          const arch = getArchwayBySubjectId(chosenId);
          const dx = arch.worldX - navState.wizardX;
          const dz = arch.worldZ - navState.wizardZ;
          const dist = Math.hypot(dx, dz);
          res.aimed = {
            archway: arch,
            angleRad: 0,
            distanceM: dist,
            focusStrength01: 0.95,
            readyForScrollEntry: currentPad === chosenId,
          };
        }
      } else {
        res.aimed = null;
      }
    }

    lastAimedRef = res.aimed;

    const postRemDist = Math.hypot(
      navState.targetWizardX - navState.wizardX,
      navState.targetWizardZ - navState.wizardZ
    );
    const stickMovingAfter =
      Boolean(navState.explorerStickActive) && (navState.explorerStickAgeSec ?? 0) < 0.12;
    const arrivedThisTick = isExplorerV4
      ? v4ArrivedThisTick
      : hadFiniteDestination &&
        !stickMovingAfter &&
        navState.crossingSubjectId === null &&
        navState.autoGlideSubjectId === null &&
        postRemDist <= 0.025;
    if (arrivedThisTick && !isExplorerV4) {
      hadFiniteDestination = false;
    }

    let returnPortalVeilAlpha01 = 0;
    let live3DWizardSpread01 = 0;
    let live3DOdie01 = 0;
    let live3DBusyLock = false;
    let activeCameraPose = res.camera;
    let live3DCompletedThisTick = false;

    if (live3DReturnActive) {
      const t01 = live3DReturnT01;
      const sample = sampleLive3DGreatHallReturnTimeline(t01, res.camera, HALL_START_Z);
      returnPortalVeilAlpha01 = sample.portalVeilAlpha;
      live3DWizardSpread01 = sample.wizardSpread01;
      live3DOdie01 = sample.odie01;
      live3DBusyLock = t01 < 0.84;

      if (t01 < 0.96) {
        activeCameraPose = sample.camera;
      }

      vortexVfx.group.position.set(0, 0, HALL_START_Z);
      updateVolumetricVortex3DVfx(vortexVfx, {
        active: sample.vortexActive,
        progress01: sample.vortexProgress01,
        intensity01: sample.vortexIntensity01,
        timeSec: navState.timeSec,
        reverse: true,
      });

      if (sample.odie01 > 0.001) {
        odieRig.group.visible = true;
        odieRig.group.position.set(sample.odiePos.x, sample.odiePos.y, sample.odiePos.z);
        updateOdie3DRig(odieRig, {
          flapPhaseRad: sample.odieFlapPhaseRad,
          flapAmplitude01: sample.odieFlapAmp01,
          bankRollRad: sample.odieBankRollRad,
          pitchRad: sample.odiePitchRad,
          yawRad: sample.odieYawRad,
          dissolve01: 1 - sample.odie01,
          timeSec: navState.timeSec,
        });
      } else {
        odieRig.group.visible = false;
      }

      if (t01 >= 1) {
        live3DCompletedThisTick = true;
      }
    }

    // Universal 3D solid-architecture occlusion guard: ensures no wall, open/closed door leaf,
    // archway pillar, or stone pier ever blocks the line of sight between the camera and Odysseus!
    let finalCamX = activeCameraPose.camX;
    let finalCamY = activeCameraPose.camY;
    let finalCamZ = activeCameraPose.camZ;
    const skipCamOcclusion =
      live3DReturnActive ||
      (activePov.focusTarget !== null && activePov.focusBlend01 > 0.08);
    if (!skipCamOcclusion) {
      refreshCamOcclCacheIfNeeded(preShowExterior, navState.timeSec);
      const wizSurfY =
        navState.floorLevel === 'valley'
          ? sampleAbbeyValleySurface(navState.wizardX, navState.wizardZ, navState.valleyWalkOptions).y
          : navState.wizardY;
      _camOcclOrigin.set(navState.wizardX, wizSurfY + 1.32, navState.wizardZ);
      _camOcclTarget.set(finalCamX, finalCamY, finalCamZ);
      const rayDist = _camOcclOrigin.distanceTo(_camOcclTarget);
      let targetOcclScale = 1.0;
      if (rayDist > 0.72 && camOcclMeshCache.length > 0) {
        _camOcclDir.subVectors(_camOcclTarget, _camOcclOrigin).divideScalar(rayDist);
        _camOcclRaycaster.set(_camOcclOrigin, _camOcclDir);
        _camOcclRaycaster.near = 0.28;
        _camOcclRaycaster.far = rayDist - 0.04;
        _camOcclHits.length = 0;
        _camOcclRaycaster.intersectObjects(camOcclMeshCache, false, _camOcclHits);
        if (_camOcclHits.length > 0) {
          const hitDist = _camOcclHits[0].distance;
          if (hitDist > 0.28 && hitDist < rayDist - 0.06) {
            targetOcclScale = Math.max(0.22, Math.min(1.0, (hitDist - 0.24) / rayDist));
          }
        }
      }
      // Instant pull-in on hit so a wall never flashes across the lens; gentle spring-out when clear!
      const smoothRate = targetOcclScale < camOcclSmoothedScale ? 24.0 : 6.5;
      const alpha = reduced ? 1.0 : 1.0 - Math.exp(-smoothRate * Math.max(0.004, simDtSec));
      camOcclSmoothedScale += (targetOcclScale - camOcclSmoothedScale) * alpha;
      if (camOcclSmoothedScale < 0.996 && rayDist > 0.72) {
        finalCamX = _camOcclOrigin.x + _camOcclDir.x * (rayDist * camOcclSmoothedScale);
        finalCamY = Math.max(
          wizSurfY + 0.48,
          _camOcclOrigin.y + _camOcclDir.y * (rayDist * camOcclSmoothedScale)
        );
        finalCamZ = _camOcclOrigin.z + _camOcclDir.z * (rayDist * camOcclSmoothedScale);
      }
    } else {
      camOcclSmoothedScale = 1.0;
    }

    camera.position.set(finalCamX, finalCamY, finalCamZ);
    camera.lookAt(activeCameraPose.lookX, activeCameraPose.lookY, activeCameraPose.lookZ);
    const camValleySurf =
      navState.floorLevel === 'valley' || activeCameraPose.camZ > COURTYARD_SOUTH_WALL_Z
        ? sampleAbbeyValleySurface(
            activeCameraPose.camX,
            activeCameraPose.camZ,
            navState.valleyWalkOptions
          )
        : null;
    const camGroundY = camValleySurf ? camValleySurf.y : 0;
    const camInsideCozyRoom = Boolean(camValleySurf?.insideCottage || camValleySurf?.insideInn);
    const camHeightAboveGround = activeCameraPose.camY - camGroundY;
    const isEagleFocus =
      activePov.focusTarget?.id === 'wildlife:eagle' && activePov.focusBlend01 > 0.05;
    const targetCamNear =
      activePov.focusTarget?.macroScale && activePov.focusBlend01 > 0.08
        ? 0.008
        : isEagleFocus
          ? 0.28
          : activePov.focusTarget?.category === 'wildlife' && activePov.focusBlend01 > 0.05
            ? 0.025
            : camInsideCozyRoom
              ? 0.09
              : preShowExterior && camHeightAboveGround < 0.36
                ? 0.11
                : 0.18;
    const fovChanged = Math.abs(camera.fov - activeCameraPose.fovDeg) > 0.05;
    const nearChanged = Math.abs(camera.near - targetCamNear) > 0.002;
    if (fovChanged || nearChanged) {
      camera.fov = activeCameraPose.fovDeg;
      camera.near = targetCamNear;
      camera.updateProjectionMatrix();
    }

    // Character runtime: advances single AnimationMixer strictly once per simulation tick
    // and prevents ANY legacy procedural wizard draw in normal play (even while loading/retrying).
    const allowDevOverride = isDevSessionOverride();
    let devGlbSnapshot: HallGlbRuntimeSnapshot | null = null;
    if (devGlbRuntime) {
      const movingNow =
        frameMovedDist > 1e-4 ||
        postRemDist > 0.15 ||
        stickMovingAfter ||
        v4RequestedMoveThisTick;
      // Only intentional Shift / gamepad sprint triggers running fallback for pre-v4 dev models (never v4!)
      const intentionalSprintActive = !isExplorerV4 && navState.sprintHeld && movingNow;
      if (intentionalSprintActive) {
        intentionalSprintLatched = true;
      } else if (res.sprintBlend01 <= 0.15) {
        intentionalSprintLatched = false;
      }
      const intentionalSprintBlend01 = isExplorerV4
        ? 0
        : isExplorerV3
          ? intentionalSprintLatched
            ? res.sprintBlend01
            : 0
          : intentionalSprintLatched || navState.autoGlideSubjectId !== null
            ? res.sprintBlend01
            : 0;

      let focus: Focus | undefined;
      if ((isExplorerV4 || isExplorerV3) && !live3DReturnActive) {
        const focusSubjectId =
          navState.autoGlideSubjectId ??
          deliberateFocusSubjectId ??
          (res.aimed && res.aimed.focusStrength01 >= 0.45 && res.aimed.distanceM <= 18
            ? res.aimed.archway.subjectId
            : null);
        if (focusSubjectId) {
          const arch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === focusSubjectId);
          if (arch) {
            const unitsPerModelM = devGlbRuntime.getEffectiveUnitsPerModelMeter();
            focus = computeBodyLocalFocus({
              wizardX: navState.wizardX,
              wizardZ: navState.wizardZ,
              wizardBodyYaw: navState.wizardBodyYaw,
              unitsPerModelMeter: unitsPerModelM,
              targetId: `archway:${arch.subjectId}`,
              targetX: arch.worldX,
              targetY: 2.35,
              targetZ: arch.worldZ,
            });
          }
        }
      }

      const steering = isExplorerV4
        ? v4Mode === 'drive' ||
          v4Mode === 'goal' ||
          v4RequestedMoveThisTick ||
          (v4TouchRoute.active && postRemDist > 0.002) ||
          frameMovedDist > 1e-4 ||
          navState.autoGlideSubjectId !== null ||
          navState.crossingSubjectId !== null ||
          (navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.105) ||
          Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.012
        : stickMovingAfter ||
          navState.autoGlideSubjectId !== null ||
          navState.crossingSubjectId !== null ||
          postRemDist > 0.015 ||
          (navState.cursorSteerX !== null && Math.abs(navState.cursorSteerX) > 0.105) ||
          Math.abs(navState.targetGazeYaw - navState.gazeYaw) > 0.012;

      const clearance =
        isExplorerV4 || isExplorerV3
          ? navState.floorLevel === 'courtyard'
            ? { hatClear: true, wideClear: true }
            : navState.floorLevel !== 'main'
              ? { hatClear: true, wideClear: false }
              : computeGreatHallClearance(
                  navState.wizardX,
                  navState.wizardZ,
                  devGlbRuntime.getEffectiveUnitsPerModelMeter()
                )
          : { hatClear: false, wideClear: false };

      // Defense-in-depth near-camera head clipping guard (spring-arm already enforces >= 0.96m head clearance!)
      const camHeadDist = Math.hypot(
        activeCameraPose.camX - navState.wizardX,
        activeCameraPose.camY - (navState.wizardY + 1.66),
        activeCameraPose.camZ - navState.wizardZ
      );
      const glbTick = devGlbRuntime.stepSimulationTick({
        simDtSec,
        horizontalWorldDistance: simDtSec > 0 ? frameMovedDist : 0,
        wizardX: navState.wizardX,
        wizardY: navState.wizardY,
        wizardZ: navState.wizardZ,
        wizardBodyYaw: navState.wizardBodyYaw,
        intentionalSprintActive,
        intentionalSprintBlend01,
        autoGlideActive: !isExplorerV4 && navState.autoGlideSubjectId !== null,
        portalCrossingActive: !isExplorerV4 && navState.crossingSubjectId !== null,
        unsupportedGestureActive: false,
        steering,
        busy:
          live3DBusyLock ||
          avatarBusy ||
          navState.crossingSubjectId !== null ||
          activeCourtyardAction !== null ||
          activeExternalAction !== null,
        focus,
        arrived: arrivedThisTick,
        hatClear: clearance.hatClear,
        wideClear: clearance.wideClear,
        reducedMotion: reduced,
        staffRaise01: 0,
        transfigureSpread01: live3DWizardSpread01,
        odie01: live3DOdie01,
        effectClockSec: navState.timeSec,
        onStage: !res.hideAvatarForFirstPerson && camHeadDist >= 0.68,
        courtyardAction: activeCourtyardAction,
        externalAction: activeExternalAction,
      });
      devGlbSnapshot = glbTick.snapshot;

      // Ensure actor-scoped SouthGateKey & BeltKeeper mount once actor is ready and hide as a pair during JumpingJacks tunic removal
      ensureSouthGateKeyMountedOnCurrentActor();
      if (southGateKeyKit) {
        southGateKeyKit.setHiddenForTunicRemoval(devGlbRuntime.isOuterTunicHidden());
      }

      // Run exact sub-millimeter contact marker handoffs AFTER mountGroup is at the exact stance world matrix
      if (pendingKeyClipAdvance && southGateKeyKit) {
        const adv = pendingKeyClipAdvance;
        const clipSpec = SOUTH_GATE_KEY_CLIPS[adv.clipName];
        try {
          advanceSouthGateClip({
            clip: clipSpec,
            prev: adv.prevTimeSec,
            now: adv.nowTimeSec,
            seek: (t) => {
              devGlbRuntime?.seekExternalClipPose(adv.clipName, t);
            },
            kit: southGateKeyKit,
            lockTarget: southGateLockTipTarget,
            state: adv.kind === 'gate' ? southGateRigState : undefined,
            setSouthGateState: adv.kind === 'gate' ? setSouthGateVisualWithHeavySwing : undefined,
            onMarker: (ev, markerTimeSec) => {
              if (adv.kind !== 'gate') return;
              if (ev === 'insert') {
                options.onSouthGateAudioEvent?.('insert');
              } else if (ev === 'deadboltFree') {
                options.onSouthGateAudioEvent?.('deadbolt');
              } else if (ev === 'dropBoltFree') {
                options.onSouthGateAudioEvent?.('dropBolt');
              } else if (ev === 'pushContact' && adv.clipName === 'PushSouthGateLeft') {
                visualSouthGateSwing.leftActive = true;
                visualSouthGateSwing.leftElapsedSec = Math.max(0, adv.nowTimeSec - markerTimeSec);
                options.onSouthGateAudioEvent?.('creakLeft');
              } else if (ev === 'pushContact' && adv.clipName === 'PushSouthGateRight') {
                visualSouthGateSwing.rightActive = true;
                visualSouthGateSwing.rightElapsedSec = Math.max(0, adv.nowTimeSec - markerTimeSec);
                options.onSouthGateAudioEvent?.('creakRight');
              }
            },
          });
          if (adv.kind === 'accept' && keyPresentationChoreo?.runId === adv.runId) {
            updateKeyFanfareVisuals(
              adv.nowTimeSec,
              keyPresentationChoreo.anchorX,
              keyPresentationChoreo.anchorY,
              keyPresentationChoreo.anchorZ
            );
          }
        } catch {
          // Recover cleanly on any unexpected state mismatch without stranding prop or gate
          if (adv.kind === 'accept') {
            finishKeyPresentation(false, true);
          } else {
            cancelSouthGateUnlock(true);
          }
        }

        if (adv.finishedClip) {
          if (adv.kind === 'accept' && keyPresentationChoreo?.runId === adv.runId) {
            finishKeyPresentation(true, false);
          } else if (adv.kind === 'gate' && southGateChoreo?.runId === adv.runId) {
            const sg = southGateChoreo;
            if (adv.clipName === 'PushSouthGateRight' && !sg.committed) {
              const saved = options.onSouthGateOpened ? options.onSouthGateOpened() : true;
              if (saved) {
                sg.committed = true;
                syncedProgress = {
                  ...syncedProgress,
                  keyEarned: true,
                  keyPresentationPending: false,
                  southGateOpen: true,
                };
              } else {
                // Durable write failed: recover closed gate & return safely inside courtyard limit
                cancelSouthGateUnlock(true);
              }
            }
            if (southGateChoreo?.runId === adv.runId) {
              sg.stageIdx += 1;
              sg.stageElapsedSec = 0;
              sg.clipPrevTimeSec = -1;
              const nextStage = SOUTH_GATE_UNLOCK_STAGES[sg.stageIdx];
              if (!nextStage) {
                southGateChoreo = null;
              } else if (nextStage.kind === 'walk') {
                sg.walkStartX = navState.wizardX;
                sg.walkStartZ = navState.wizardZ;
                sg.walkStartYaw = navState.wizardBodyYaw;
                sg.walkDurSec = Math.max(
                  0.25,
                  Math.hypot(nextStage.toX - navState.wizardX, nextStage.toZ - navState.wizardZ) /
                    nextStage.speedMps
                );
              }
            }
          }
        }
      }

      // Preload `Odysseus-ChairRelax.glb` lazily once Odysseus walks south toward Abbeyford Village!
      if (navState.floorLevel === 'valley' && navState.wizardZ >= 95.0) {
        ensureChairRelaxClipsLoaded();
      }

      // Automatic Bench & Fireside Armchair Sitting Idle Gesture:
      //   • Inside The Sun & Owl near `ReadingArmchair`: after ~3.0s idle, Odysseus sits in the comfy chair,
      //     settles into the cushion, sighs softly, smiles, and takes a load off (`ChairSitDown` -> `ChairSitRelaxIdle`)!
      //   • Courtyard & valley timber benches: after ~5.5s idle in front of a bench (`SitDown` -> `SitIdle`)!
      if (
        (navState.floorLevel === 'courtyard' || navState.floorLevel === 'valley') &&
        !doorChoreography &&
        !benchSitState &&
        !cottageDoorStepBack &&
        !southGateChoreo &&
        !keyPresentationChoreo &&
        benchIdleCooldownSec <= 0 &&
        !reduced &&
        !avatarBusy &&
        !steering &&
        frameMovedDist < 1e-3 &&
        navState.walkSpeedMps < 0.04 &&
        (devGlbRuntime.hasCourtyardAction('SitDown') || devGlbRuntime.hasExternalClip('ChairSitDown'))
      ) {
        if (navState.floorLevel === 'courtyard') {
          // Trigger ONLY when Odysseus stands calmly in FRONT of a bench (`requireFrontApproach = true`, <= 2.25m!)
          const nearBench = findNearestCourtyardBench(navState.wizardX, navState.wizardZ, 2.25, true);
          if (nearBench && devGlbRuntime.hasCourtyardAction('SitDown')) {
            benchIdleTimerSec += simDtSec;
            if (benchIdleTimerSec >= 5.5) {
              beginBenchSit(nearBench.bench);
            }
          } else {
            benchIdleTimerSec = 0;
          }
        } else {
          const nearInnArmchair =
            Boolean(navState.valleyWalkOptions?.villageInnReady) &&
            isNearVillageInnReadingArmchair(navState.wizardX, navState.wizardZ) &&
            devGlbRuntime.hasExternalClip('ChairSitDown');
          if (nearInnArmchair) {
            benchIdleTimerSec += simDtSec;
            if (benchIdleTimerSec >= 3.0) {
              beginVillageInnArmchairSit();
            }
          } else {
            const nearValleyBench = findNearestValleyBench(navState.wizardX, navState.wizardZ, 2.45);
            if (nearValleyBench && devGlbRuntime.hasCourtyardAction('SitDown')) {
              benchIdleTimerSec += simDtSec;
              if (benchIdleTimerSec >= 5.5) {
                beginValleyBenchSit(nearValleyBench.bench);
              }
            } else {
              benchIdleTimerSec = 0;
            }
          }
        }
      } else if (!benchSitState) {
        benchIdleTimerSec = 0;
      }

      // Celebratory one-off AcceptKey fanfare once earned, pending, and Odysseus stands calmly on any ground level
      if (
        (navState.floorLevel === 'main' ||
          navState.floorLevel === 'courtyard' ||
          navState.floorLevel === 'valley') &&
        !live3DReturnActive &&
        !returnAutoWalkActive &&
        !doorChoreography &&
        !benchSitState &&
        !cottageDoorStepBack &&
        !keyPresentationChoreo &&
        !southGateChoreo &&
        !avatarBusy &&
        !steering &&
        navState.walkSpeedMps < 0.05 &&
        syncedProgress.keyEarned === true &&
        syncedProgress.keyPresentationPending === true &&
        syncedProgress.southGateOpen !== true
      ) {
        startAcceptKeyPresentation();
      }
    }

    // Update Great Hall Progress Scoreboard 3D CanvasTexture & IdleCrest using real in-engine line-of-sight raycast
    {
      const nearBoardQuick =
        navState.floorLevel === 'main' &&
        Math.hypot(
          navState.wizardX - GREAT_HALL_SCOREBOARD_SPEC.readerCenter[0],
          navState.wizardZ - GREAT_HALL_SCOREBOARD_SPEC.readerCenter[1]
        ) <= GREAT_HALL_SCOREBOARD_SPEC.readerRadiusM + 0.05;
      const clearSight = nearBoardQuick
        ? checkScoreboardClearSight(navState.wizardX, navState.wizardZ)
        : false;
      const readerState = {
        floorLevel: navState.floorLevel,
        wizardX: navState.wizardX,
        wizardZ: navState.wizardZ,
        wizardBodyYaw: navState.wizardBodyYaw,
        clearSight,
      };
      if (scoreboardDisplay) {
        scoreboardCanReadNow = scoreboardDisplay.update(
          readerState,
          scoreboardRevisionKey,
          scoreboardViewModel,
          selectedScoreboardSubjectId
        );
      } else {
        scoreboardCanReadNow = canReadGreatHallScoreboard(readerState);
      }
    }

    if (live3DCompletedThisTick) {
      finishLive3DReturnIfActive(true);
      returnPortalVeilAlpha01 = 0;
    }

    const avatarLightZ =
      navState.floorLevel === 'main' ? Math.min(navState.wizardZ + 2.0, 2.45) : navState.wizardZ + 2.0;
    odysseusBackRimLight.position.set(
      navState.wizardX + 1.5,
      navState.wizardY + 2.55,
      navState.floorLevel === 'main' ? Math.min(navState.wizardZ + 2.1, 2.45) : navState.wizardZ + 2.1
    );
    odysseusTealFillLight.position.set(
      navState.wizardX - 1.5,
      navState.wizardY + 1.85,
      avatarLightZ
    );

    // Smooth Late-Afternoon Golden-Hour Atmosphere Cross-Fade (`0` inside Hall -> `1` in sunlit courtyard!)
    // When following a Robin or Peacock inside the Great Hall, sample atmosphere from the focused animal's
    // live position so flying in through the open oak door smoothly transitions to candlelit cathedral warmth!
    // Conversely, any focused OUTDOOR wildlife (including birds soaring over the slate roof or perched on
    // aisle merlons at `|x| = 12.35m`) ALWAYS keeps full `1.0` outdoor sunlight & visible cathedral roof!
    const useFocusedAnimalAtmos = Boolean(focusedWildlifeKin && activePov.focusBlend01 > 0.35);
    const focusedAnimalOutdoors = Boolean(
      useFocusedAnimalAtmos && focusedWildlifeKin && !focusedWildlifeKin.isInsideHall
    );
    const atmosSampleX = useFocusedAnimalAtmos ? focusedWildlifeKin!.x : navState.wizardX;
    const atmosSampleY = useFocusedAnimalAtmos ? focusedWildlifeKin!.y : navState.wizardY;
    const atmosSampleZ = useFocusedAnimalAtmos ? focusedWildlifeKin!.z : navState.wizardZ;
    const outdoorBlend01 = focusedAnimalOutdoors
      ? 1
      : computeOutdoorAtmosphereBlend01(
          atmosSampleX,
          atmosSampleZ,
          entranceDoorOpen01,
          atmosSampleY
        );
    // Fade Odysseus's indoor cool-portal teal fill completely to 0 outdoors (prevents cyan spill onto nearby trees!)
    // Keep `.visible` invariant so Three.js never recompiles shaders while crossing the doorway.
    const indoorAvatarFill01 = Math.max(0, 1 - outdoorBlend01);
    odysseusTealFillLight.intensity = 1.35 * indoorAvatarFill01 * indoorAvatarFill01;
    odysseusBackRimLight.intensity = 1.75 * (1 - outdoorBlend01 * 0.86);

    const cameraInsideHall =
      Boolean(focusedWildlifeKin?.isInsideHall) ||
      (!focusedAnimalOutdoors &&
        activeCameraPose.camY < 17.8 &&
        activeCameraPose.camZ < 3.55 &&
        Math.abs(activeCameraPose.camX) < 12.1);

    const showExteriorWorld =
      focusedAnimalOutdoors ||
      outdoorBlend01 > 0.008 ||
      entranceDoorOpen01 > 0.008 ||
      navState.floorLevel === 'courtyard' ||
      navState.floorLevel === 'valley';
    exteriorWorldGroup.visible = showExteriorWorld;
    courtyardAssembly.skyDomeMesh.visible = showExteriorWorld;
    wildlifeRuntime.setOutdoorVisible(showExteriorWorld);
    wildlifeRuntime.setHiddenTargetId(res.hiddenWildlifeId);

    // Interior <-> Exterior Zone Streaming + Pre-Door Preloading + Draw-Call Culling:
    //   • Desktop (Ultra / High): silently pre-generates courtyard trees, countryside, Peacock & wildlife
    //     right after Great Hall boot (`timeSec >= 0.25`) so ZERO assets pop in when opening the oak doors!
    //   • Mobile (Balanced / Lite): pre-warms courtyard as Odysseus approaches the south hall (`wizardZ > -3.2`)
    //     well before clicking "Open Doors", while still evicting when deep north (`z < -9.0`) for Jetsam safety!
    const enableZoneEviction = quality.tier === 'balanced' || quality.tier === 'lite';
    const preloadCourtyard = enableZoneEviction
      ? navState.wizardZ > -5.0 || doorChoreography !== null
      : navState.timeSec >= 0.15 || doorChoreography !== null;
    const zoneStep = stepZoneStreamingState(zoneStreaming, {
      enableEviction: enableZoneEviction,
      dtSec: simDtSec,
      wizardZ: navState.wizardZ,
      entranceDoorOpen01,
      outdoorBlend01,
      showExteriorWorld,
      peacockInsideHall: wildlifeRuntime.isPeacockInsideHall(),
      birdInsideHall: wildlifeRuntime.hasBirdInsideHall(),
      cameraInsideHall,
      preloadCourtyard,
    });
    setInteriorGlbsVisible(zoneStep.interiorDetailVisible);
    floatingFlamesMesh.visible = zoneStep.interiorDetailVisible;
    floatingHalosMesh.visible = zoneStep.interiorDetailVisible;
    stairwellFloatingCandles.group.visible = zoneStep.interiorDetailVisible;
    // Keep `.visible` invariant on all scene-level PointLights (modulate intensity to 0 instead!)
    // so stepping through the Great Hall doorway NEVER triggers a `NUM_POINT_LIGHTS` shader recompile!
    interiorDetailLightsActive = zoneStep.interiorDetailVisible;
    for (let li = 0; li < bayLights.length; li++) {
      if (!zoneStep.interiorDetailVisible) {
        bayLights[li].intensity = 0;
      } else {
        const bFlicker = reduced
          ? 0
          : Math.sin(navState.timeSec * 5.8 + li * 1.91) * 0.042 +
            Math.sin(navState.timeSec * 12.4 + li * 3.17) * 0.022;
        bayLights[li].intensity = bayLightBaseIntensities[li] * (1 + bFlicker);
      }
    }
    if (!zoneStep.interiorDetailVisible) {
      for (let li = 0; li < stairwellCandleLights.length; li++) {
        stairwellCandleLights[li].intensity = 0;
      }
    }

    if (zoneStep.loadInterior) {
      ensureInteriorGlbsLoaded();
    } else if (zoneStep.unloadInterior) {
      unloadInteriorGlbs();
    }
    if (zoneStep.loadCourtyardFoliage) {
      courtyardTreesRuntime.startLoading();
      courtyardSculpturesRuntime.startLoading();
      orchardActivityRuntime.startLoading();
      courtyardLawnRuntime.startLoading();
      markExteriorGpuWarmupDirty();
    } else if (zoneStep.unloadCourtyardFoliage) {
      courtyardTreesRuntime.unload();
      courtyardSculpturesRuntime.unload();
      orchardActivityRuntime.unload();
      courtyardLawnRuntime.unload();
      abbeyValleyRuntime.unload();
      markExteriorGpuWarmupDirty();
    }
    // Defer Phase 2/3 Valley & Village GLB streaming until the South Gate is unlocked OR Odysseus approaches it,
    // preventing 5.6+ MB of distant village assets from competing with courtyard opening!
    if (
      zoneStep.loadCourtyardFoliage &&
      (syncedProgress.southGateOpen === true ||
        navState.wizardZ > 22 ||
        navState.floorLevel === 'valley')
    ) {
      abbeyValleyRuntime.startLoading();
      if (navState.wizardZ > 64) {
        abbeyValleyRuntime.promoteVillagePriority();
      }
    }
    if (zoneStep.loadCourtyardWildlife) {
      wildlifeRuntime.ensureLoaded();
      markExteriorGpuWarmupDirty();
    } else if (zoneStep.unloadCourtyardWildlife) {
      wildlifeRuntime.unload();
      markExteriorGpuWarmupDirty();
    }

    if (showExteriorWorld) {
      _camPosScratch.set(activeCameraPose.camX, activeCameraPose.camY, activeCameraPose.camZ);
      courtyardAssembly.update(navState.timeSec, _camPosScratch, reduced);
      courtyardTreesRuntime.update(navState.timeSec, reduced);
      courtyardSculpturesRuntime.update(navState.timeSec, reduced);
      orchardActivityRuntime.update(navState.timeSec, reduced);
      const wildlifeContact = wildlifeRuntime.getLawnContactActors();
      const lawnFocusX = focusedWildlifeKin ? focusedWildlifeKin.x : navState.wizardX;
      const lawnFocusZ = focusedWildlifeKin ? focusedWildlifeKin.z : navState.wizardZ;
      courtyardLawnRuntime.update(
        navState.timeSec,
        simDtSec,
        camera,
        { x: lawnFocusX, z: lawnFocusZ },
        {
          rabbits: wildlifeContact.rabbits,
          squirrels: wildlifeContact.squirrels,
          peacock: wildlifeContact.peacock,
          songbirds: wildlifeContact.songbirds,
          odysseus: {
            x: navState.wizardX,
            y: navState.wizardY,
            z: navState.wizardZ,
            yawRad: navState.wizardBodyYaw,
            isMoving: Math.abs(navState.walkSpeedMps) > 0.08,
            isSeated: activeSeatedBenchId !== null,
            walkPhaseSec: navState.timeSec,
          },
        },
        reduced
      );
    }

    if (pendingEagleFocus && showExteriorWorld && wildlifeRuntime.getTargetKinematicsById('wildlife:eagle')) {
      pendingEagleFocus = false;
      focusInspectableTargetById('wildlife:eagle');
    }

    if (Math.abs(outdoorBlend01 - lastOutdoorBlend01) > 1e-3) {
      lastOutdoorBlend01 = outdoorBlend01;
      hallFog.color.copy(_indoorFogColor).lerp(_outdoorFogColor, outdoorBlend01);
      hallFog.density = 0.0084 + (0.00145 - 0.0084) * outdoorBlend01;
      fogColor.copy(hallFog.color);

      hemiLight.color.copy(_indoorHemiSky).lerp(_outdoorHemiSky, outdoorBlend01);
      hemiLight.groundColor.copy(_indoorHemiGnd).lerp(_outdoorHemiGnd, outdoorBlend01);
      const baseHemi = isSoftwareVisuals ? 1.28 : fireTv.isFireTv ? 1.38 : 1.22;
      hemiLight.intensity = baseHemi + 0.36 * outdoorBlend01;

      sunKeyLight.color.copy(_indoorSunColor).lerp(_outdoorSunColor, outdoorBlend01);
      const baseSun = fireTv.isFireTv ? 1.96 : 1.78;
      sunKeyLight.intensity = baseSun + 0.72 * outdoorBlend01;

      if (useRealtimeShadows) {
        // Wide outdoor shadow frustum (33 m across vs 9.2 m indoors) needs proportional normalBias to prevent diagonal self-shadow acne on cottage corner quoins & stone well courses!
        sunKeyLight.shadow.normalBias = 0.015 + 0.025 * outdoorBlend01;
        sunKeyLight.shadow.bias = -0.0003 - 0.00025 * outdoorBlend01;
        const halfSpan = outdoorBlend01 > 0.35 ? 16.5 : 4.6;
        const vertSpan = outdoorBlend01 > 0.35 ? 16.5 : 5.6;
        if (Math.abs(sunKeyLight.shadow.camera.right - halfSpan) > 0.1) {
          sunKeyLight.shadow.camera.left = -halfSpan;
          sunKeyLight.shadow.camera.right = halfSpan;
          sunKeyLight.shadow.camera.top = vertSpan;
          sunKeyLight.shadow.camera.bottom = -vertSpan;
          sunKeyLight.shadow.camera.far = outdoorBlend01 > 0.35 ? 72 : 32;
          sunKeyLight.shadow.camera.updateProjectionMatrix();
          renderer.shadowMap.needsUpdate = true;
        }
      }
      if (!isSoftwareVisuals && !fireTv.isFireTv && envRT) {
        scene.environmentIntensity = 0.54 + 0.20 * outdoorBlend01;
      }
    }

    // Track `sunKeyLight`: indoor clerestory diagonal beam smoothly blends into West-Southwest late-afternoon sun!
    const sunOffX = 5.2 + (LATE_AFTERNOON_SUN_DIR.x * 32 - 5.2) * outdoorBlend01;
    const sunOffY = 16.8 + (LATE_AFTERNOON_SUN_DIR.y * 32 - 16.8) * outdoorBlend01;
    const sunOffZ = -4.4 + (LATE_AFTERNOON_SUN_DIR.z * 32 - -4.4) * outdoorBlend01;
    sunKeyLight.position.set(
      navState.wizardX + sunOffX,
      navState.wizardY + sunOffY,
      navState.wizardZ + sunOffZ
    );
    sunKeyLight.target.position.set(
      navState.wizardX - 0.9 * (1 - outdoorBlend01),
      navState.wizardY,
      navState.wizardZ + 1.0 * (1 - outdoorBlend01)
    );
    sunKeyLight.target.updateMatrixWorld();

    const avatarReadyForFloor =
      (isExplorerV4 || (allowDevOverride && devGlbSnapshot?.status === 'loaded')) &&
      live3DWizardSpread01 <= 0.45 &&
      !res.hideAvatarForFirstPerson;
    const onStairSlope =
      navState.floorLevel === 'stairs-lower' || navState.floorLevel === 'stairs-upper';
    odysseusContactShadowMesh.visible = avatarReadyForFloor && !onStairSlope;
    odysseusContactShadowMesh.position.set(
      navState.wizardX,
      navState.wizardY + 0.017,
      navState.wizardZ
    );
    const staffRightX = navState.wizardX + Math.cos(navState.wizardBodyYaw) * 0.48;
    const staffRightZ = navState.wizardZ - Math.sin(navState.wizardBodyYaw) * 0.48;
    odysseusStaffGlintMesh.visible =
      avatarReadyForFloor && !onStairSlope && !devGlbRuntime?.isStaffGroundedLocked();
    odysseusStaffGlintMesh.position.set(staffRightX, navState.wizardY + 0.020, staffRightZ + 0.55);

    const baseBayZ = Math.round(navState.wizardZ / HALL_BAY_PITCH_Z) * HALL_BAY_PITCH_Z;
    const bayLightY = navState.wizardY > 3.0 ? 10.6 : 7.8;
    bayLights[0].position.set(-1.8, bayLightY, clampHall(baseBayZ - 2, -31, -4));
    bayLights[1].position.set(1.8, bayLightY, clampHall(baseBayZ - 8.4, -32, -10));
    bayLights[2].position.set(-1.8, bayLightY, clampHall(baseBayZ - 14.8, -33, -17));
    bayLights[3].position.set(1.8, bayLightY, clampHall(baseBayZ - 21.2, -33, -24));

    // Animate all live wall-sconce & floating candle flames + synchronized halos (1 instanced draw call!)
    if (!reduced) {
      updateFloatingCandles(navState.timeSec, false, navState.gazeYaw);
    }

    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const isAimed = res.aimed?.archway.subjectId === spec.subjectId;
      const focus = isAimed ? res.aimed!.focusStrength01 : 0;

      const rimMat = goldenRimMats.get(spec.subjectId);
      if (rimMat) {
        rimMat.emissiveIntensity = 1.22 + focus * 0.68;
      }
      const iconMat = neonIconMats.get(spec.subjectId);
      if (iconMat) {
        iconMat.opacity = 0.94 + focus * 0.06;
      }
      const iconMesh = neonIconMeshes.get(spec.subjectId);
      if (iconMesh) {
        const sideSign = spec.side === 'left' ? -1 : 1;
        const baseBayRotY = sideSign === -1 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const dzToCam = camera.position.z - spec.worldZ;
        const cantTowardNave = clampHall((dzToCam / 26) * 0.62, -0.64, 0.64);
        const s = 1 + focus * 0.14;
        const bob = reduced ? 0 : Math.sin(navState.timeSec * 1.9 + i * 0.9) * 0.05;
        iconMesh.position.y = 5.05 + bob;
        iconMesh.rotation.y = baseBayRotY + sideSign * cantTowardNave;
        iconMesh.scale.set(s, s, 1);
      }
      const sm = thresholdSpillMats.get(spec.subjectId);
      if (sm) {
        sm.opacity = 0.42 + focus * 0.22;
      }
    }

    camera.updateMatrixWorld();
    if (devGlbRuntime) {
      devGlbRuntime.assertNoLegacyWizardDraw(legacyWizardRoots);
    }
    if (useRealtimeShadows && quality.shadowUpdateStride > 1) {
      shadowFrameCounter += 1;
      const stride = outdoorBlend01 > 0.15 ? quality.shadowUpdateStride : Math.min(2, quality.shadowUpdateStride);
      if (shadowFrameCounter <= 4 || shadowFrameCounter % stride === 0) {
        renderer.shadowMap.needsUpdate = true;
      }
    }
    if (!isSoftwareGl && !fireTv.isFireTv) {
      const gov = stepDynamicDprGovernor(dprGovernor, rawElapsedSec);
      if (gov.changed) {
        renderer.setPixelRatio(gov.dpr);
      }
    }
    renderer.render(scene, camera);

    if (exteriorGpuPrewarmer && !isSoftwareGl && !fireTv.isFireTv && !contextRecovery.isLost()) {
      const doorOpeningSoon = doorChoreography !== null && !showExteriorWorld;
      exteriorGpuPrewarmer.step(
        doorOpeningSoon
          ? {
              budgetMs: 5.0,
              maxTextures: 4,
              maxCompiles: 4,
              maxDraws: 2,
              compileToDrawFrameDelay: 2,
              allowOffscreenDraw: true,
              periodicScanInterval: 4,
            }
          : {
              budgetMs: showExteriorWorld ? 1.4 : 2.4,
              maxTextures: showExteriorWorld ? 1 : 2,
              maxCompiles: showExteriorWorld ? 1 : 2,
              maxDraws: showExteriorWorld ? 0 : 1,
              compileToDrawFrameDelay: 3,
              allowOffscreenDraw: !showExteriorWorld,
              periodicScanInterval: showExteriorWorld ? 24 : 10,
            }
      );
    }

    const hideFloorPortalPins = navState.floorLevel !== 'main' || navState.wizardY > 1.2;
    for (let i = 0; i < GREAT_HALL_ARCHWAYS.length; i++) {
      const spec = GREAT_HALL_ARCHWAYS[i];
      const slot = portalsBuffer[i];
      const sideSign = spec.side === 'left' ? -1 : 1;
      _projVec.set(spec.worldX - sideSign * 0.08, 3.65, spec.worldZ);
      const dist = Math.hypot(
        spec.worldX - navState.wizardX,
        spec.worldZ - navState.wizardZ
      );
      _projVec.project(camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 0.996;
      const sx = (_projVec.x * 0.5 + 0.5) * vw;
      const sy = (-_projVec.y * 0.5 + 0.5) * vh;
      const onScreen =
        !hideFloorPortalPins &&
        inFront &&
        dist <= 56 &&
        sx >= -140 &&
        sx <= vw + 140 &&
        sy >= 24 &&
        sy <= vh - 36;

      const isAimed = res.aimed?.archway.subjectId === spec.subjectId;
      slot.sx = sx;
      slot.sy = sy;
      slot.distanceM = dist;
      slot.visible = onScreen;
      slot.focus01 = isAimed ? res.aimed!.focusStrength01 : 0;
      slot.readyForScrollEntry = Boolean(isAimed && res.aimed?.readyForScrollEntry);
    }

    const avatarReady =
      isExplorerV4 || (allowDevOverride && devGlbSnapshot?.status === 'loaded');
    const southGateProx = evaluateSouthGateProximity({
      floorLevel: navState.floorLevel,
      wizardX: navState.wizardX,
      wizardZ: navState.wizardZ,
      wizardBodyYaw: navState.wizardBodyYaw,
      seated: activeSeatedBenchId !== null,
    });
    const southGateBusy = southGateChoreo !== null;
    const southGateOpen = syncedProgress.southGateOpen === true;
    const southGateNear = southGateProx.near || southGateBusy;
    const doorProx = evaluateEntranceDoorProximity(
      navState.wizardX,
      navState.wizardY,
      navState.wizardZ
    );
    const doorBusy =
      doorChoreography !== null || Math.abs(entranceDoorTarget01 - entranceDoorOpen01) > 0.02;
    const distToFountainM = Math.hypot(
      navState.wizardX - COURTYARD_FOUNTAIN.x,
      navState.wizardZ - COURTYARD_FOUNTAIN.z
    );
    const nearestBench =
      navState.floorLevel === 'courtyard' && !southGateNear
        ? findNearestCourtyardBench(navState.wizardX, navState.wizardZ, 2.8)
        : navState.floorLevel === 'valley'
          ? findNearestValleyBench(navState.wizardX, navState.wizardZ, 2.8)
          : null;

    const valleyWalkOpts = navState.valleyWalkOptions;
    const cottageDoorState = abbeyValleyRuntime.getCottageDoorState();
    const cottageDoorProx =
      navState.floorLevel === 'valley'
        ? evaluateCottageDoorProximity(navState.wizardX, navState.wizardZ, cottageDoorState.ready)
        : { near: false, side: 'outside' as const, distM: 99 };
    const villageInnDoorState = abbeyValleyRuntime.getVillageInnDoorState();
    const villageInnDoorProx =
      navState.floorLevel === 'valley'
        ? evaluateVillageInnDoorProximity(navState.wizardX, navState.wizardZ, villageInnDoorState.ready)
        : { near: false, side: 'outside' as const, distM: 99 };
    const valleyRegion =
      navState.floorLevel === 'valley'
        ? classifyAbbeyValleyRegion(navState.wizardX, navState.wizardZ, valleyWalkOpts)
        : null;
    const valleySurface =
      navState.floorLevel === 'valley'
        ? sampleAbbeyValleySurface(navState.wizardX, navState.wizardZ, valleyWalkOpts).surface
        : null;
    const distToBrookM =
      navState.floorLevel === 'valley'
        ? Math.abs(navState.wizardZ - getOuterMeadowBrookZ(navState.wizardX))
        : 99;

    onFrame({
      portals: portalsBuffer,
      aimed: res.aimed,
      aisleProgress01: res.aisleProgress01,
      wizardX: navState.wizardX,
      wizardY: navState.wizardY,
      wizardZ: navState.wizardZ,
      floorLevel: navState.floorLevel,
      wizardBodyYaw: navState.wizardBodyYaw,
      gazeYaw: navState.gazeYaw,
      gazePitch: navState.gazePitch,
      sprintBlend01: res.sprintBlend01,
      crossingBloom01: res.crossingBloom01,
      crossingSubjectId: navState.crossingSubjectId,
      footstepSide: res.footstepSide,
      strideAmplitude01: res.strideAmplitude01,
      completedEntrySubjectId: res.completedEntrySubjectId,
      avatarReady,
      isV4Active: isExplorerV4,
      returnPortalVeilAlpha01,
      live3DReturnActive,
      returnAutoWalkActive,
      entranceDoor: {
        near: doorProx.near && !southGateNear && !keyPresentationChoreo,
        side: doorProx.side,
        open: entranceDoorTarget01 >= 0.5,
        open01: entranceDoorOpen01,
        busy: doorBusy,
      },
      outdoorBlend01,
      distToFountainM,
      nearestBenchId: nearestBench?.bench.id ?? null,
      seatedBenchId: activeSeatedBenchId,
      wildlifeLoaded: wildlifeRuntime.isLoaded(),
      wildlifeCount: wildlifeRuntime.getLoadedCount(),
      cameraPovHud: res.cameraPovHud,
      scoreboard: {
        canRead: scoreboardCanReadNow && !keyPresentationChoreo && !southGateChoreo,
        mounted: scoreboardDisplay !== null,
      },
      keyPresentation: {
        active: keyPresentationChoreo !== null,
      },
      southGate: {
        near: southGateNear,
        open: southGateOpen,
        busy: southGateBusy,
        canUnlock:
          southGateProx.near &&
          !southGateBusy &&
          !southGateOpen &&
          syncedProgress.keyEarned === true,
        needsKey:
          southGateProx.near &&
          !southGateBusy &&
          !southGateOpen &&
          syncedProgress.keyEarned !== true,
      },
      valleyRegion,
      valleySurface,
      distToBrookM,
      cottageDoor: {
        near: cottageDoorProx.near,
        side: cottageDoorProx.side,
        open: cottageDoorState.open,
        open01: cottageDoorState.open01,
      },
      villageInnDoor: {
        near: villageInnDoorProx.near,
        side: villageInnDoorProx.side,
        open: villageInnDoorState.open,
        open01: villageInnDoorState.open01,
      },
      devGlb: import.meta.env.DEV ? devGlbSnapshot : null,
    });
  };

  function cancelScheduledLoop() {
    if (isSoftwareTimer) {
      window.clearTimeout(frameId);
    } else {
      window.cancelAnimationFrame(frameId);
    }
    frameId = 0;
    softwareLoopRunning = false;
    renderQueued = false;
  }

  function wakeFireTvLoop() {
    if (!fireTv.isFireTv || !stageLoopReady || disposed || contextRecovery.isLost()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    fireTvIdleWakeUntilMs = nowMs + 900;
    if (isSoftwareTimer && frameId !== 0 && !renderInFlight) {
      window.clearTimeout(frameId);
      isSoftwareTimer = false;
      lastTickMs = Math.max(lastTickMs, nowMs - 32);
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (disposed || contextRecovery.isLost()) return;
    renderQueued = false;
    renderInFlight = true;
    stepAndDraw();
    renderInFlight = false;
    if (disposed || contextRecovery.isLost()) return;
    if (isSoftwareGl) {
      if (isNavMotionActive() || renderQueued) {
        softwareLoopRunning = true;
        afterDraw(tick);
      } else {
        softwareLoopRunning = false;
      }
    } else if (fireTv.isFireTv) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (isFireTvHallMotionActive(nowMs) || renderQueued) {
        isSoftwareTimer = false;
        frameId = window.requestAnimationFrame(tick);
      } else {
        isSoftwareTimer = true;
        frameId = window.setTimeout(tick, 80);
      }
    } else {
      isSoftwareTimer = false;
      frameId = window.requestAnimationFrame(tick);
    }
  }

  function ensureMotionLoop() {
    if (fireTv.isFireTv) {
      wakeFireTvLoop();
    }
    if (
      !stageLoopReady ||
      disposed ||
      contextRecovery.isLost() ||
      !isSoftwareGl ||
      softwareLoopRunning ||
      renderInFlight
    ) {
      return;
    }
    softwareLoopRunning = true;
    lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    isSoftwareTimer = false;
    frameId = window.requestAnimationFrame(tick);
  }

  function requestRender() {
    if (fireTv.isFireTv) {
      wakeFireTvLoop();
    }
    if (!stageLoopReady || disposed || contextRecovery.isLost() || !isSoftwareGl) return;
    renderQueued = true;
    if (!softwareLoopRunning && !renderInFlight) {
      ensureMotionLoop();
    }
  }

  const contextRecovery = attachWebglContextRecovery({
    canvas: renderer.domElement,
    isDisposed: () => disposed,
    onLost: () => {
      cancelScheduledLoop();
      v4TouchRoute.end(true);
      clearV4ManualInput();
      options.onContextLossChange?.(true);
    },
    onRestored: () => {
      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight);
      renderer.setPixelRatio(computeStagePixelRatio(w, h));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rebuildEnvironment();
      markSceneGpuResourcesNeedsUpdate(scene);
      exteriorGpuPrewarmer?.reset();
      if (useRealtimeShadows) {
        renderer.shadowMap.needsUpdate = true;
      }
      if (!isSoftwareGl) {
        try {
          renderer.compile(scene, camera);
        } catch {
          // Ignore driver-specific compile glitches during recovery
        }
      }
      lastTickMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      options.onContextLossChange?.(false);
      stepAndDraw();
      if (isSoftwareGl) {
        if (isNavMotionActive()) {
          ensureMotionLoop();
        }
      } else {
        isSoftwareTimer = false;
        frameId = window.requestAnimationFrame(tick);
      }
    },
  });

  if (options.initialOdieReturnMode === 'live-3d-vortex') {
    startLive3DHallReturn();
  }

  if (fireTv.isFireTv) {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial) {
          std.metalness = Math.min(std.metalness, 0.24);
        }
      }
    });
  }

  stageLoopReady = true;
  stepAndDraw();
  if (isSoftwareGl) {
    if (isNavMotionActive()) {
      ensureMotionLoop();
    }
  } else {
    frameId = window.requestAnimationFrame(tick);
  }

  const triggerReviewAction = (action: ReviewAction, onComplete?: () => void): boolean => {
    if (disposed || !devGlbRuntime?.isExplorerV5Active()) return false;
    if (navState.crossingSubjectId || navState.autoGlideSubjectId) return false;
    const ok = devGlbRuntime.triggerReviewAction(action, onComplete);
    if (ok) {
      ensureMotionLoop();
      requestRender();
    }
    return ok;
  };

  const cancelReviewAction = (): void => {
    if (devGlbRuntime?.isReviewActionActive()) {
      devGlbRuntime.cancelReviewAction();
      ensureMotionLoop();
      requestRender();
    }
  };

  const setEntranceDoorOpenInternal = (open: boolean): void => {
    const nextTarget = open ? 1 : 0;
    if (entranceDoorTarget01 === nextTarget && (!open || doorChoreography !== null || entranceDoorOpen01 > 0.95)) {
      return;
    }
    requestStandUpFromBench(true);
    if (open) {
      const doorProx = evaluateEntranceDoorProximity(
        navState.wizardX,
        navState.wizardY,
        navState.wizardZ
      );
      const usePush = doorProx.side !== 'outside';
      const clipName = usePush ? 'OpenDoorPush' : 'OpenDoorPull';
      const canPlayClip =
        !options.reducedMotion &&
        doorProx.near &&
        entranceDoorOpen01 < 0.25 &&
        Boolean(devGlbRuntime?.hasCourtyardAction(clipName));

      entranceDoorTarget01 = 1;
      if (canPlayClip) {
        const anchor = evaluateGiantDoorChoreography(clipName, 0);
        activeEntranceDoorLeaf = anchor.leaf;
        navState.entranceDoorLeaf = anchor.leaf;
        cancelReturnAutoWalk();
        devGlbRuntime?.cancelReviewAction();
        v4TouchRoute.end(true);
        v4Travel.reset();
        v4Mode = 'stop';
        v4GoalTarget = null;
        const dx = anchor.rootX - navState.wizardX;
        const dz = anchor.rootZ - navState.wizardZ;
        const dist = Math.hypot(dx, dz);
        const needsWalk = dist > 0.14;
        const walkYaw = needsWalk ? Math.atan2(-dx, -dz) : navState.wizardBodyYaw;
        const walkDurationSec = needsWalk ? Math.max(0.28, Math.min(3.4, dist / 1.40)) : 0;
        const turnAngleRad = Math.abs(normalizeAngleDelta(walkYaw, anchor.yawRad));
        const turnDurationSec =
          turnAngleRad > 0.08 ? Math.max(0.14, Math.min(0.32, (turnAngleRad / Math.PI) * 0.30)) : 0;
        doorChoreography = {
          phase: needsWalk ? 'walk-to' : turnDurationSec > 0 ? 'turn-to' : 'play',
          clip: clipName,
          leaf: anchor.leaf,
          timeSec: 0,
          startX: navState.wizardX,
          startZ: navState.wizardZ,
          startYaw: navState.wizardBodyYaw,
          walkYaw,
          targetX: anchor.rootX,
          targetZ: anchor.rootZ,
          targetYaw: anchor.yawRad,
          walkDurationSec,
          turnDurationSec,
          phaseElapsedSec: 0,
          soundPlayed: false,
        };
      } else {
        doorChoreography = null;
        activeEntranceDoorLeaf = usePush ? 'left' : 'right';
        navState.entranceDoorLeaf = activeEntranceDoorLeaf;
        options.onDoorSound?.(true);
        const passBounds = getEntranceDoorPassBoundsX(activeEntranceDoorLeaf);
        const dx = passBounds.centerX - navState.wizardX;
        const dz = ENTRANCE_DOOR_THRESHOLD_Z - navState.wizardZ;
        if (Math.hypot(dx, dz) <= 5.2 && Math.hypot(dx, dz) > 0.2) {
          navState.wizardBodyYaw = Math.atan2(-dx, -dz);
        }
      }
    } else {
      doorChoreography = null;
      entranceDoorTarget01 = 0;
      options.onDoorSound?.(false);
      const passBounds = getEntranceDoorPassBoundsX(activeEntranceDoorLeaf);
      if (
        navState.wizardZ > 2.20 &&
        navState.wizardZ < 4.95 &&
        navState.wizardX >= passBounds.minX - 0.55 &&
        navState.wizardX <= passBounds.maxX + 0.55
      ) {
        // Keep Odysseus safely clear of the closing oak leaf arc
        const safeZ = navState.wizardZ < ENTRANCE_DOOR_THRESHOLD_Z ? 2.02 : 5.15;
        navState.wizardZ = safeZ;
        navState.targetWizardZ = safeZ;
        navState.floorLevel = safeZ < ENTRANCE_DOOR_THRESHOLD_Z ? 'main' : 'courtyard';
      }
    }
    ensureMotionLoop();
    requestRender();
  };

  const reviewWindowHook: OdysseyReviewWindowHook = {
    stage: 'great-hall',
    trigger: triggerReviewAction,
    jumpingJacks: (onComplete) => triggerReviewAction('JumpingJacks', onComplete),
    staffMartialArts: (onComplete) => triggerReviewAction('StaffMartialArts', onComplete),
    cancel: cancelReviewAction,
    getSnapshot: () => devGlbRuntime?.getSnapshot() ?? null,
    getReleaseReport: () => getBundledOdysseusReleaseReport(),
    openEntranceDoor: (open = true) => {
      setEntranceDoorOpenInternal(open);
      return open;
    },
    sitOnBench: (benchId?: string) => {
      const explicitValley = benchId
        ? ABBEY_VALLEY_BENCHES.find((b) => b.id === benchId) ?? null
        : null;
      if (explicitValley || (!benchId && navState.floorLevel === 'valley')) {
        const targetValley =
          explicitValley ??
          findNearestValleyBench(navState.wizardX, navState.wizardZ, 100)?.bench ??
          ABBEY_VALLEY_BENCHES[0];
        if (!targetValley) return false;
        navState.floorLevel = 'valley';
        navState.stairSide = 0;
        navState.wizardY = sampleAbbeyValleySurface(
          navState.wizardX,
          navState.wizardZ,
          navState.valleyWalkOptions
        ).y;
        return beginValleyBenchSit(targetValley);
      }
      const targetBench =
        (benchId ? COURTYARD_BENCHES.find((b) => b.id === benchId) : null) ??
        findNearestCourtyardBench(navState.wizardX, navState.wizardZ, 100)?.bench ??
        COURTYARD_BENCHES[0];
      if (!targetBench) return false;
      navState.floorLevel = 'courtyard';
      navState.stairSide = 0;
      navState.wizardY = 0;
      return beginBenchSit(targetBench);
    },
    setCourtyardPose: (x, z, gazeYaw, gazePitch, floorLevel = 'courtyard') => {
      doorChoreography = null;
      benchSitState = null;
      activeSeatedBenchId = null;
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4GoalTarget = null;
      navState.floorLevel = floorLevel;
      navState.stairSide = 0;
      navState.wizardY =
        floorLevel === 'valley'
          ? sampleAbbeyValleySurface(x, z, navState.valleyWalkOptions).y
          : 0;
      navState.wizardX = x;
      navState.wizardZ = z;
      navState.targetWizardX = x;
      navState.targetWizardZ = z;
      if (typeof gazeYaw === 'number' && Number.isFinite(gazeYaw)) {
        navState.gazeYaw = gazeYaw;
        navState.targetGazeYaw = gazeYaw;
        navState.wizardBodyYaw = gazeYaw;
      }
      if (typeof gazePitch === 'number' && Number.isFinite(gazePitch)) {
        navState.gazePitch = gazePitch;
        navState.targetGazePitch = gazePitch;
      }
      devGlbRuntime?.markPositionReset();
      ensureMotionLoop();
      requestRender();
    },
    setCameraPovZoom: (zoomLevel: number) => {
      const pov = ensureGreatHallCameraPov(navState);
      pov.focusTarget = null;
      pov.focusBlend01 = 0;
      pov.panTargetX = 0;
      pov.panTargetY = 0;
      pov.panTargetZ = 0;
      pov.panX = 0;
      pov.panY = 0;
      pov.panZ = 0;
      pov.targetZoomLevel = clampHall(zoomLevel, -0.35, 2.0);
      pov.zoomLevel = pov.targetZoomLevel;
      ensureMotionLoop();
      requestRender();
    },
    panCamera: (dxNorm: number, dyNorm: number) => {
      applyGreatHallCameraPanDelta(navState, dxNorm, dyNorm);
      ensureMotionLoop();
      requestRender();
    },
    focusTargetById: (targetId: string) => focusInspectableTargetById(targetId),
    recenterCamera: (resetZoom = false) => {
      recenterGreatHallCamera(navState, { resetZoomToDefault: resetZoom });
      ensureMotionLoop();
      requestRender();
    },
    getCourtyardStatus: () => ({
      doorOpen01: entranceDoorOpen01,
      activeLeaf: activeEntranceDoorLeaf,
      doorPhase: doorChoreography?.phase ?? null,
      benchPhase: benchSitState?.phase ?? null,
      seatedBenchId: activeSeatedBenchId,
      wildlifeLoaded: wildlifeRuntime.isLoaded(),
      floorLevel: navState.floorLevel,
      wizardX: navState.wizardX,
      wizardZ: navState.wizardZ,
    }),
  };

  interface StageInspectableEntry {
    readonly target: CameraFocusTarget;
    readonly pickRadiusM: number;
    readonly preferredViewFromNormal?: { x: number; z: number } | null;
  }

  const collectInspectableEntries = (): StageInspectableEntry[] => {
    const entries: StageInspectableEntry[] = [];
    const playerInsideHall =
      navState.floorLevel !== 'courtyard' && navState.floorLevel !== 'valley';
    const wildlifeTargets = wildlifeRuntime.getInspectableTargets();
    for (let i = 0; i < wildlifeTargets.length; i++) {
      const w = wildlifeTargets[i];
      const kin = wildlifeRuntime.getTargetKinematicsById(w.id);
      // When inside the Great Hall, never let a tap click through solid cathedral stone onto
      // outdoor wildlife (like the Peacock in the East/West cloisters or North Orchard)!
      // Still allow clicking wildlife clearly visible right outside the open South doorway.
      if (playerInsideHall && !kin?.isInsideHall && w.id !== 'wildlife:eagle') {
        const visibleThroughOpenDoor =
          entranceDoorOpen01 >= 0.45 &&
          Math.abs(w.x) < 3.4 &&
          w.z > 3.4 &&
          w.z < 18.0;
        if (!visibleThroughOpenDoor) continue;
      }
      entries.push({
        target: {
          id: w.id,
          label: w.label,
          category: 'wildlife',
          x: w.x,
          y: w.y,
          z: w.z,
          yawRad: kin?.yawRad,
          perchYawRad: kin?.perchYawRad,
          perchCameraDistM: kin?.perchCameraDistM,
          perchCameraPitchRad: kin?.perchCameraPitchRad,
          perchLookDownOffsetY: kin?.perchLookDownOffsetY,
          pitchRad: kin?.pitchRad,
          isFlying: kin?.isFlying,
          isInsideHall: kin?.isInsideHall,
          isWallBackedPerch: kin?.isWallBackedPerch,
          macroScale: kin?.macroScale,
          eyeOffsetY: kin?.eyeOffsetY,
          eyeForwardM: kin?.eyeForwardM,
          idealDistM: w.idealDistM,
          minDistM: w.minDistM,
          maxDistM: w.maxDistM,
        },
        pickRadiusM: w.pickRadiusM,
      });
    }

    if (exteriorWorldGroup.visible) {
      entries.push({
        target: {
          id: 'landmark:fountain',
          label: 'Abbey Stone Fountain',
          category: 'landmark',
          x: COURTYARD_FOUNTAIN.x,
          y: 1.35,
          z: COURTYARD_FOUNTAIN.z,
          idealDistM: 4.9,
          minDistM: 2.35,
          maxDistM: 11.5,
        },
        pickRadiusM: 2.65,
      });
      for (let i = 0; i < COURTYARD_BENCHES.length; i++) {
        const b = COURTYARD_BENCHES[i];
        entries.push({
          target: {
            id: `landmark:bench:${b.id}`,
            label: b.label,
            category: 'landmark',
            x: b.x,
            y: 0.56,
            z: b.z,
            idealDistM: 2.55,
            minDistM: 1.05,
            maxDistM: 7.0,
          },
          pickRadiusM: 1.15,
        });
      }
    }

    const showInteriorTargets =
      (navState.floorLevel !== 'courtyard' && navState.floorLevel !== 'valley') ||
      entranceDoorOpen01 > 0.12;
    if (showInteriorTargets) {
      for (let i = 0; i < GREAT_HALL_CENTRAL_MONUMENTS.length; i++) {
        const m = GREAT_HALL_CENTRAL_MONUMENTS[i];
        entries.push({
          target: {
            id: `landmark:monument:${m.key}`,
            label: `${m.label} Monument`,
            category: 'landmark',
            x: m.x,
            y: 1.55,
            z: m.z,
            idealDistM: 3.15,
            minDistM: 1.45,
            maxDistM: 8.2,
          },
          pickRadiusM: 1.35,
        });
      }

      const inStairOrGallery =
        navState.floorLevel === 'stairs-lower' ||
        navState.floorLevel === 'stairs-upper' ||
        navState.floorLevel === 'gallery';
      if (inStairOrGallery) {
        for (let i = 0; i < GREAT_HALL_STAIRWELL_PORTRAITS.length; i++) {
          const p = GREAT_HALL_STAIRWELL_PORTRAITS[i];
          if (Math.hypot(p.x - navState.wizardX, p.z - navState.wizardZ) > 16) continue;
          entries.push({
            target: {
              id: `landmark:portrait:${p.nodeName}`,
              label: `Portrait of ${p.scientistName}`,
              category: 'landmark',
              x: p.x,
              y: p.y,
              z: p.z,
              idealDistM: 2.15,
              minDistM: 0.95,
              maxDistM: 5.2,
            },
            pickRadiusM: 1.05,
            preferredViewFromNormal: { x: p.wallNormalX, z: p.wallNormalZ },
          });
        }
      }
    }
    return entries;
  };

  function focusInspectableTargetById(targetId: string): boolean {
    const entries = collectInspectableEntries();
    const found =
      entries.find((e) => e.target.id === targetId) ??
      entries.find((e) => e.target.id.startsWith(targetId));
    if (!found) return false;
    cancelReturnAutoWalk();
    devGlbRuntime?.cancelReviewAction();
    engageGreatHallCameraFocus(navState, found.target, {
      preferredViewFromNormal: found.preferredViewFromNormal ?? null,
      currentCamPos: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
    });
    ensureMotionLoop();
    requestRender();
    return true;
  }

  const tapInspectAtClientPoint = (clientX: number, clientY: number): boolean => {
    if (
      live3DReturnActive &&
      live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
    ) {
      return false;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const tapNdcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const tapNdcY = -(((clientY - rect.top) / rect.height) * 2 - 1);

    camera.updateMatrixWorld();
    const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);
    const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const entries = collectInspectableEntries();
    const candidates: InspectableScreenCandidate[] = [];
    const entryById = new Map<string, StageInspectableEntry>();

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const t = entry.target;
      const toX = t.x - camera.position.x;
      const toY = t.y - camera.position.y;
      const toZ = t.z - camera.position.z;
      const depthAlongFwd = toX * camFwd.x + toY * camFwd.y + toZ * camFwd.z;
      if (depthAlongFwd <= 0.15) continue;

      _projVec.set(t.x, t.y, t.z).project(camera);
      if (_projVec.z < -1 || _projVec.z > 1) continue;

      const camDistM = Math.hypot(toX, toY, toZ);
      const isEagle = t.id === 'wildlife:eagle';
      const projectedRadiusPx =
        (entry.pickRadiusM / Math.max(0.45, depthAlongFwd)) * ((rect.height * 0.5) / tanHalfFov);
      const minHaloPx = isEagle ? 58 : t.category === 'wildlife' ? 38 : 28;
      const maxHaloPx = isEagle ? 136 : 110;
      const hitRadiusPx = clampHall(projectedRadiusPx, minHaloPx, maxHaloPx);

      candidates.push({
        target: t,
        ndcX: _projVec.x,
        ndcY: _projVec.y,
        cameraDistM: camDistM,
        hitRadiusPx,
        maxPickDistM: isEagle ? 260 : 46,
        depthBiasWeight: isEagle ? 0.0008 : undefined,
      });
      entryById.set(t.id, entry);
    }

    const picked = pickInspectableScreenCandidate(
      candidates,
      tapNdcX,
      tapNdcY,
      rect.width,
      rect.height
    );
    if (picked) {
      cancelReturnAutoWalk();
      devGlbRuntime?.cancelReviewAction();
      const matchedEntry = entryById.get(picked.id);
      engageGreatHallCameraFocus(navState, picked, {
        preferredViewFromNormal: matchedEntry?.preferredViewFromNormal ?? null,
        currentCamPos: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
      });
      ensureMotionLoop();
      requestRender();
      return true;
    }

    // Tapping empty ground/sky cleanly exits an active Tap-to-Focus inspection back to Odysseus
    if (ensureGreatHallCameraPov(navState).focusTarget !== null) {
      recenterGreatHallCamera(navState);
      ensureMotionLoop();
      requestRender();
    }
    return false;
  };

  if (typeof window !== 'undefined') {
    (window as Window & { __odysseyReview?: OdysseyReviewWindowHook }).__odysseyReview =
      reviewWindowHook;
  }

  return {
    applyScrollThrust(
      thrustUnits: number,
      thrustOpts?: {
        sprintHeld?: boolean;
        isContinuousKey?: boolean;
        isTouchWheel?: boolean;
        isDesktopWheel?: boolean;
      }
    ) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.abs(thrustUnits) > 1e-4) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.abs(thrustUnits) > 1e-4) {
        notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
        cancelReturnAutoWalk();
        devGlbRuntime?.cancelReviewAction();
        if (doorChoreography?.phase === 'walk-to' || doorChoreography?.phase === 'turn-to') {
          doorChoreography = null;
        }
        if (benchSitState) {
          requestStandUpFromBench(false);
          if (benchSitState) return;
        }
      }
      if (doorChoreography?.phase === 'play') return;
      if (thrustUnits < 0) {
        deliberateFocusSubjectId = null;
      }
      if (
        devGlbRuntime?.isExplorerV4Active() &&
        (thrustOpts?.isTouchWheel || thrustOpts?.isDesktopWheel)
      ) {
        if (navState.crossingSubjectId) return;
        v4TouchRoute.push(thrustUnits, {
          isTouchWheel: Boolean(thrustOpts?.isTouchWheel),
          isDesktopWheel: Boolean(thrustOpts?.isDesktopWheel),
          sprintHeld: thrustOpts?.sprintHeld,
        });
        ensureMotionLoop();
        return;
      }
      const suppressScrollSprint = Boolean(devGlbRuntime?.shouldSuppressScrollSprintBoost());
      applyGreatHallScrollThrust(
        navState,
        thrustUnits,
        lastAimedRef,
        suppressScrollSprint ? { ...thrustOpts, disableScrollSprintBoost: true } : thrustOpts
      );
      ensureMotionLoop();
    },
    applyStickMove(
      moveRight: number,
      moveForward: number,
      dtSec: number,
      sprintHeld = false
    ) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.hypot(moveRight, moveForward) > 0.02) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.hypot(moveRight, moveForward) > 0.02) {
        notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
        cancelReturnAutoWalk();
        devGlbRuntime?.cancelReviewAction();
        if (doorChoreography?.phase === 'walk-to' || doorChoreography?.phase === 'turn-to') {
          doorChoreography = null;
        }
        if (benchSitState) {
          requestStandUpFromBench(false);
          if (benchSitState) return;
        }
      }
      if (doorChoreography?.phase === 'play') return;
      const measuredMaxMps = devGlbRuntime
        ? devGlbRuntime.getActiveMeasuredPaceMaxSpeedWorldMps()
        : undefined;
      applyGreatHallStickMove(
        navState,
        moveRight,
        moveForward,
        dtSec,
        lastAimedRef,
        sprintHeld,
        measuredMaxMps
      );
      ensureMotionLoop();
    },
    applyLookDelta(dYawRad: number, dPitchRad: number) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (Math.hypot(dYawRad, dPitchRad) > 0.008) {
        cancelReturnAutoWalk();
      }
      if (Math.hypot(dYawRad, dPitchRad) > 0.015) {
        devGlbRuntime?.cancelReviewAction();
      }
      if (Math.abs(dYawRad) > 0.01) {
        deliberateFocusSubjectId = null;
      }
      applyGreatHallLookDelta(navState, dYawRad, dPitchRad);
      ensureMotionLoop();
    },
    applyZoomDelta(zoomDelta: number) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (Math.abs(zoomDelta) > 1e-4) {
        cancelReturnAutoWalk();
      }
      applyGreatHallCameraZoomDelta(navState, zoomDelta);
      ensureMotionLoop();
    },
    applyPanDelta(dxNorm: number, dyNorm: number) {
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (Math.hypot(dxNorm, dyNorm) > 1e-4) {
        cancelReturnAutoWalk();
      }
      applyGreatHallCameraPanDelta(navState, dxNorm, dyNorm);
      ensureMotionLoop();
    },
    tapInspectAtClientPoint,
    recenterCamera(recenterOpts?: {
      resetZoomToDefault?: boolean;
      easeTelephotoToFirstPerson?: boolean;
    }) {
      recenterGreatHallCamera(navState, recenterOpts);
      ensureMotionLoop();
      requestRender();
    },
    setCursorSteer(normX: number | null, normY: number | null) {
      setGreatHallCursorSteer(navState, normX, normY);
      if (
        (normX !== null && Math.abs(normX) > 0.1) ||
        (normY !== null && Math.abs(normY) > 0.08)
      ) {
        ensureMotionLoop();
      } else {
        requestRender();
      }
    },
    setParallax(px: number, py: number) {
      navState.parallaxX = clampHall(px, -1, 1);
      navState.parallaxY = clampHall(py, -1, 1);
      requestRender();
    },
    enterArchway(subjectId: SubjectId) {
      notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
      doorChoreography = null;
      cottageDoorStepBack = null;
      if (keyPresentationChoreo) finishKeyPresentation(true, true);
      if (southGateChoreo) cancelSouthGateUnlock(true);
      requestStandUpFromBench(true);
      cancelReturnAutoWalk();
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(false);
      if (navState.floorLevel !== 'main') {
        navState.floorLevel = 'main';
        navState.stairSide = 0;
        navState.wizardY = 0;
        navState.wizardX = clampHall(navState.wizardX, -4.2, 4.2);
        navState.wizardZ = clampHall(navState.wizardZ, HALL_MIN_Z, HALL_MAX_Z);
        devGlbRuntime?.markPositionReset();
      }
      deliberateFocusSubjectId = subjectId;
      v4SelectedArchwayId = subjectId;
      v4GoalTarget = null;
      v4Mode = 'stop';
      v4Travel.reset();
      pendingGroundedWheelMeters = 0;
      engageArchwayAutoGlide(navState, subjectId);
      ensureMotionLoop();
    },
    aimAtArchway(subjectId: SubjectId) {
      if (navState.crossingSubjectId) return;
      notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
      doorChoreography = null;
      cottageDoorStepBack = null;
      if (keyPresentationChoreo) finishKeyPresentation(true, true);
      if (southGateChoreo) cancelSouthGateUnlock(true);
      requestStandUpFromBench(true);
      cancelReturnAutoWalk();
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(false);
      if (navState.floorLevel !== 'main') {
        navState.floorLevel = 'main';
        navState.stairSide = 0;
        navState.wizardY = 0;
        navState.wizardX = 0;
        navState.wizardZ = clampHall(navState.wizardZ, HALL_MIN_Z, HALL_MAX_Z);
        devGlbRuntime?.markPositionReset();
      }
      navState.desktopWheelSteerSign = 0;
      navState.autoGlideSubjectId = null;
      deliberateFocusSubjectId = subjectId;
      v4SelectedArchwayId = subjectId;
      pendingGroundedWheelMeters = 0;
      const arch = GREAT_HALL_ARCHWAYS.find((a) => a.subjectId === subjectId);
      if (!arch) return;
      const goalX = 0;
      const goalZ = clampHall(arch.worldZ + 3.6, HALL_MIN_Z, HALL_MAX_Z);
      navState.targetWizardX = goalX;
      navState.targetWizardZ = goalZ;
      if (devGlbRuntime?.isExplorerV4Active()) {
        v4GoalTarget = { x: goalX, z: goalZ, subjectId };
        v4Mode = 'goal';
      }
      const dx = arch.worldX - goalX;
      const dz = arch.worldZ - goalZ;
      navState.targetGazeYaw = Math.atan2(-dx, -dz);
      ensureMotionLoop();
    },
    resetToIntroFraming() {
      finishLive3DReturnIfActive(false);
      recenterGreatHallCamera(navState, { resetZoomToDefault: true });
      doorChoreography = null;
      cottageDoorStepBack = null;
      benchSitState = null;
      activeSeatedBenchId = null;
      if (keyPresentationChoreo) finishKeyPresentation(false, true);
      if (southGateChoreo) cancelSouthGateUnlock(false);
      entranceDoorTarget01 = 0;
      entranceDoorOpen01 = 0;
      activeEntranceDoorLeaf = 'left';
      navState.entranceDoorOpen01 = 0;
      navState.entranceDoorLeaf = 'left';
      if (leftEntranceDoorGroup) leftEntranceDoorGroup.rotation.y = 0;
      if (rightEntranceDoorGroup) rightEntranceDoorGroup.rotation.y = 0;
      resetCenterAisleEntranceState();
      stepAndDraw();
      requestRender();
    },
    setEntranceDoorOpen(open: boolean) {
      setEntranceDoorOpenInternal(open);
    },
    toggleEntranceDoor() {
      const nextOpen = entranceDoorTarget01 < 0.5;
      setEntranceDoorOpenInternal(nextOpen);
      return nextOpen;
    },
    toggleCottageDoor() {
      const st = abbeyValleyRuntime.getCottageDoorState();
      if (!st.ready) return false;
      if (cottageDoorStepBack) return cottageDoorStepBack.targetOpen;
      const nextOpen = !st.open;
      // Brook Cottage's heavy oak door swings OUTWARD (`-100°` toward `+Z`): if Odysseus stands
      // inside its swing arc or doorway jamb, smoothly step him clear BEFORE swinging the leaf!
      if (isInsideCottageDoorSweepArc(navState.wizardX, navState.wizardZ)) {
        const safe = computeSafeCottageDoorStandPos(navState.wizardX, navState.wizardZ);
        clearV4ManualInput();
        devGlbRuntime?.cancelReviewAction();
        if (options.reducedMotion) {
          navState.wizardX = safe.x;
          navState.wizardZ = safe.z;
          navState.targetWizardX = safe.x;
          navState.targetWizardZ = safe.z;
          navState.wizardY = sampleAbbeyValleySurface(
            safe.x,
            safe.z,
            navState.valleyWalkOptions
          ).y;
          navState.wizardBodyYaw = safe.yawRad;
          devGlbRuntime?.markPositionReset();
          abbeyValleyRuntime.setCottageDoorOpen(nextOpen);
          options.onDoorSound?.(nextOpen);
        } else {
          const dx = safe.x - navState.wizardX;
          const dz = safe.z - navState.wizardZ;
          const dist = Math.hypot(dx, dz);
          const walkYaw = dist > 0.08 ? Math.atan2(-dx, -dz) : safe.yawRad;
          const durationSec = Math.max(0.32, Math.min(0.85, dist / 1.75));
          cottageDoorStepBack = {
            targetOpen: nextOpen,
            startX: navState.wizardX,
            startZ: navState.wizardZ,
            targetX: safe.x,
            targetZ: safe.z,
            startYaw: navState.wizardBodyYaw,
            walkYaw,
            targetYaw: safe.yawRad,
            elapsedSec: 0,
            durationSec,
          };
        }
        ensureMotionLoop();
        requestRender();
        return nextOpen;
      }
      abbeyValleyRuntime.setCottageDoorOpen(nextOpen);
      options.onDoorSound?.(nextOpen);
      ensureMotionLoop();
      requestRender();
      return nextOpen;
    },
    toggleVillageInnDoor() {
      const st = abbeyValleyRuntime.getVillageInnDoorState();
      if (!st.ready) return false;
      if (cottageDoorStepBack) return cottageDoorStepBack.targetOpen;
      const nextOpen = !st.open;
      // "The Sun & Owl" oak door swings INWARD (`+95°` into the clear foyer pocket): if Odysseus stands
      // inside the inward swept rectangle, smoothly step him clear BEFORE swinging the leaf!
      if (isInsideVillageInnDoorSweepArc(navState.wizardX, navState.wizardZ, 0.16)) {
        const safe = computeSafeVillageInnDoorStandPos(navState.wizardX, navState.wizardZ);
        if (safe.needsStepBack) {
          clearV4ManualInput();
          devGlbRuntime?.cancelReviewAction();
          const doorWorldYaw = ABBEYFORD_VILLAGE_INN.rotationYRad;
          if (options.reducedMotion) {
            navState.wizardX = safe.x;
            navState.wizardZ = safe.z;
            navState.targetWizardX = safe.x;
            navState.targetWizardZ = safe.z;
            navState.wizardY = sampleAbbeyValleySurface(
              safe.x,
              safe.z,
              navState.valleyWalkOptions
            ).y;
            navState.wizardBodyYaw = doorWorldYaw;
            devGlbRuntime?.markPositionReset();
            abbeyValleyRuntime.setVillageInnDoorOpen(nextOpen);
            options.onDoorSound?.(nextOpen);
          } else {
            const dx = safe.x - navState.wizardX;
            const dz = safe.z - navState.wizardZ;
            const dist = Math.hypot(dx, dz);
            const walkYaw = dist > 0.08 ? Math.atan2(-dx, -dz) : doorWorldYaw;
            const durationSec = Math.max(0.32, Math.min(0.85, dist / 1.75));
            cottageDoorStepBack = {
              targetOpen: nextOpen,
              doorKind: 'village-inn',
              startX: navState.wizardX,
              startZ: navState.wizardZ,
              targetX: safe.x,
              targetZ: safe.z,
              startYaw: navState.wizardBodyYaw,
              walkYaw,
              targetYaw: doorWorldYaw,
              elapsedSec: 0,
              durationSec,
            };
          }
          ensureMotionLoop();
          requestRender();
          return nextOpen;
        }
      }
      abbeyValleyRuntime.setVillageInnDoorOpen(nextOpen);
      options.onDoorSound?.(nextOpen);
      ensureMotionLoop();
      requestRender();
      return nextOpen;
    },
    syncProgressState(progress: UserProgress, selectedSubjectId?: SubjectId | null) {
      syncProgressStateInternal(progress, selectedSubjectId);
    },
    startSouthGateUnlock() {
      return startSouthGateUnlockInternal();
    },
    skipActiveKeyChoreography() {
      skipActiveKeyChoreographyInternal();
    },
    warpToLocation(target: ExplorerCheatWarpTarget) {
      finishLive3DReturnIfActive(false);
      cancelReturnAutoWalk();
      doorChoreography = null;
      cottageDoorStepBack = null;
      pendingEagleFocus = false;
      benchSitState = null;
      activeSeatedBenchId = null;
      if (keyPresentationChoreo) finishKeyPresentation(true, true);
      if (southGateChoreo) cancelSouthGateUnlock(false);
      devGlbRuntime?.cancelReviewAction();
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4GoalTarget = null;
      recenterGreatHallCamera(navState, { resetZoomToDefault: true });

      const presets: Record<
        ExplorerCheatWarpTarget,
        { floor: 'main' | 'courtyard' | 'valley'; x: number; z: number; yaw: number; pitch: number }
      > = {
        scoreboard: { floor: 'main', x: 4.3, z: 1.65, yaw: Math.PI, pitch: 0.04 },
        'south-gate': { floor: 'courtyard', x: 0.0, z: 35.8, yaw: Math.PI, pitch: -0.04 },
        'valley-fork': { floor: 'valley', x: 0.6, z: 41.2, yaw: Math.PI - 0.36, pitch: -0.04 },
        'stone-bridge': { floor: 'valley', x: 6.7, z: 72.6, yaw: Math.PI + 0.12, pitch: -0.04 },
        'brook-cottage': { floor: 'valley', x: -18.3, z: 67.4, yaw: 0.34, pitch: -0.04 },
        'abbeyford-green': { floor: 'valley', x: 9.26, z: 134.8, yaw: Math.PI, pitch: -0.04 },
        'village-inn': { floor: 'valley', x: 3.55, z: 145.21, yaw: ABBEYFORD_VILLAGE_INN.rotationYRad, pitch: -0.03 },
        'eagle-flight': { floor: 'valley', x: 9.26, z: 112.0, yaw: Math.PI, pitch: -0.06 },
      };
      const p = presets[target];
      navState.floorLevel = p.floor;
      navState.stairSide = 0;
      navState.wizardX = p.x;
      navState.wizardZ = p.z;
      navState.targetWizardX = p.x;
      navState.targetWizardZ = p.z;
      navState.wizardY = p.floor === 'valley' ? sampleAbbeyValleySurface(p.x, p.z).y : 0;
      navState.walkSpeedMps = 0;
      navState.gazeYaw = p.yaw;
      navState.targetGazeYaw = p.yaw;
      navState.wizardBodyYaw = p.yaw;
      navState.gazePitch = p.pitch;
      navState.targetGazePitch = p.pitch;
      if (p.floor === 'courtyard' || p.floor === 'valley') {
        courtyardTreesRuntime.startLoading();
        courtyardSculpturesRuntime.startLoading();
        orchardActivityRuntime.startLoading();
        courtyardLawnRuntime.startLoading();
        abbeyValleyRuntime.startLoading();
        wildlifeRuntime.ensureLoaded();
        if (target === 'abbeyford-green' || target === 'village-inn' || target === 'eagle-flight') {
          courtyardGlbQueue.promotePriority(
            (url) =>
              url.includes('AbbeyfordVillageInn') ||
              url.includes('CotswoldVillageCluster') ||
              url.includes('AbbeyfordVillageProps') ||
              url.includes('ValleyEagle') ||
              url.includes('AbbeyLawnGrass'),
            0
          );
        }
      }
      if (target === 'eagle-flight') {
        wildlifeRuntime.setOutdoorVisible(true);
        if (!focusInspectableTargetById('wildlife:eagle')) {
          pendingEagleFocus = true;
        }
      }
      devGlbRuntime?.markPositionReset();
      ensureMotionLoop();
      requestRender();
    },
    beginReturnMomentumWalk(distanceM?: number) {
      engageReturnMomentumWalk(distanceM);
    },
    cancelReturnAutoWalk() {
      cancelReturnAutoWalk();
    },
    beginLive3DHallReturn(onComplete?: () => void) {
      startLive3DHallReturn(onComplete);
    },
    getState() {
      return navState;
    },
    requestRender,
    isV4Active() {
      return Boolean(devGlbRuntime?.isExplorerV4Active());
    },
    setAvatarBusy(busy: boolean) {
      avatarBusy = Boolean(busy);
    },
    applyV4Wheel(signedModelMeters: number, nowSec: number) {
      if (!devGlbRuntime?.isExplorerV4Active() || navState.crossingSubjectId) return;
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (live3DReturnActive && Math.abs(signedModelMeters) > 1e-4) {
        finishLive3DReturnIfActive(true);
      }
      if (Math.abs(signedModelMeters) > 1e-4) {
        notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
        cancelReturnAutoWalk();
        devGlbRuntime.cancelReviewAction();
        cottageDoorStepBack = null;
        if (doorChoreography?.phase === 'walk-to' || doorChoreography?.phase === 'turn-to') {
          doorChoreography = null;
        }
        if (benchSitState) {
          requestStandUpFromBench(false);
          if (benchSitState) return;
        }
      }
      if (doorChoreography?.phase === 'play') return;
      v4TouchRoute.end(true);
      if (navState.autoGlideSubjectId) {
        navState.autoGlideSubjectId = null;
        v4Travel.reset();
      }
      v4GoalTarget = null;
      v4DriveRight = 0;
      v4DriveForward = 0;
      v4Mode = 'wheel';
      if (devGlbRuntime.isStaffGroundedLocked()) {
        pendingGroundedWheelMeters += signedModelMeters;
        pendingGroundedWheelAtSec = nowSec;
      } else {
        v4Travel.wheel(signedModelMeters, nowSec);
      }
      ensureMotionLoop();
    },
    setV4Drive(moveRight: number, moveForward: number, active: boolean, sprintHeld = false) {
      if (!devGlbRuntime?.isExplorerV4Active() || navState.crossingSubjectId) return;
      if (
        live3DReturnActive &&
        live3DReturnElapsedSec / LIVE_3D_HALL_RETURN_DURATION_SEC < 0.80
      ) {
        return;
      }
      if (!active || Math.hypot(moveRight, moveForward) < 1e-3) {
        v4DriveRight = 0;
        v4DriveForward = 0;
        v4DriveSprint = false;
        navState.sprintHeld = false;
        if (v4Mode === 'drive') {
          v4Mode = 'stop';
          v4Travel.reset();
        }
        requestRender();
        return;
      }
      if (live3DReturnActive) {
        finishLive3DReturnIfActive(true);
      }
      notifyCameraPovWalkingStarted(ensureGreatHallCameraPov(navState));
      cancelReturnAutoWalk();
      devGlbRuntime.cancelReviewAction();
      cottageDoorStepBack = null;
      if (doorChoreography?.phase === 'walk-to' || doorChoreography?.phase === 'turn-to') {
        doorChoreography = null;
      }
      if (benchSitState) {
        requestStandUpFromBench(false);
        if (benchSitState) return;
      }
      if (doorChoreography?.phase === 'play') return;
      v4TouchRoute.end(true);
      if (navState.autoGlideSubjectId) {
        navState.autoGlideSubjectId = null;
      }
      v4GoalTarget = null;
      pendingGroundedWheelMeters = 0;
      v4DriveRight = clampHall(moveRight, -1, 1);
      v4DriveForward = clampHall(moveForward, -1, 1);
      v4DriveSprint = Boolean(sprintHeld);
      navState.sprintHeld = Boolean(sprintHeld);
      v4Mode = 'drive';
      ensureMotionLoop();
    },
    resetV4Travel() {
      v4TouchRoute.end(true);
      v4Travel.reset();
      v4Mode = 'stop';
      v4DriveRight = 0;
      v4DriveForward = 0;
      v4DriveSprint = false;
      v4GoalTarget = null;
      pendingGroundedWheelMeters = 0;
    },
    triggerReviewAction,
    cancelReviewAction,
    getCharacterSnapshot() {
      return devGlbRuntime?.getSnapshot() ?? null;
    },
    ...(import.meta.env.DEV
      ? {
          async loadDevHallGlbFile(file: File) {
            const rt = ensureCharacterRuntimeSync();
            if (!rt || disposed) return null;
            v4TouchRoute.end(true);
            const snap = await rt.loadLocalFile(file);
            if (snap.isExplorerV4 && snap.status === 'loaded') {
              v4Travel.reset();
              v4Mode = 'stop';
              v4GoalTarget = null;
            }
            if (snap.status === 'loaded') {
              ensureMotionLoop();
            }
            return snap;
          },
          setDevHallGlbEnabled(enabled: boolean) {
            v4TouchRoute.end(true);
            v4Travel.reset();
            v4Mode = 'stop';
            devGlbRuntime?.setEnabled(enabled);
          },
          setDevHallGlbMeasuredPace(enabled: boolean) {
            devGlbRuntime?.setMeasuredPaceEnabled(enabled);
          },
          setDevHallGlbUniformScale(scale: number) {
            devGlbRuntime?.setUniformScale(scale);
          },
          triggerDevHallGlbGesture(gesture: Gesture) {
            return devGlbRuntime?.queueTestGesture(gesture) ?? false;
          },
          setDevHallGlbBusy(busy: boolean) {
            avatarBusy = Boolean(busy);
          },
          restoreDevHallOriginalWizard() {
            v4TouchRoute.end(true);
            intentionalSprintLatched = false;
            v4Travel.reset();
            v4Mode = 'stop';
            v4GoalTarget = null;
            devGlbRuntime?.restoreOriginal(true);
          },
          getDevHallGlbSnapshot() {
            return devGlbRuntime?.getSnapshot() ?? null;
          },
          isDevHallGlbV4Active() {
            return Boolean(devGlbRuntime?.isExplorerV4Active());
          },
        }
      : {}),
    dispose() {
      disposed = true;
      if (typeof window !== 'undefined') {
        const win = window as Window & { __odysseyReview?: OdysseyReviewWindowHook };
        if (win.__odysseyReview === reviewWindowHook) {
          delete win.__odysseyReview;
        }
      }
      const wasLost = contextRecovery.isLost();
      contextRecovery.detach();
      unsubscribeBundledV4();
      v4TouchRoute.end(true);
      cancelScheduledLoop();
      finishLive3DReturnIfActive(false);
      cottageDoorStepBack = null;
      resetVisualSouthGateSwing();
      options.onSouthGateKeyFanfareCancel?.();
      options.onSouthGateAudioEvent?.('cancelCreak');
      keyPresentationChoreo = null;
      southGateChoreo = null;
      keyFanfareFxGroup.removeFromParent();
      keyFanfareLight.removeFromParent();
      keyPresentationPivot.removeFromParent();
      for (let pli = 0; pli < valleyPointLightPool.length; pli++) {
        valleyPointLightPool[pli].removeFromParent();
      }
      if (southGateKeyKit) {
        southGateKeyKit.detach();
        southGateKeyKit = null;
      }
      southGateMountedActorRoot = null;
      if (scoreboardDisplay) {
        scoreboardDisplay.dispose();
        scoreboardDisplay = null;
      }
      devGlbRuntime?.dispose();
      devGlbRuntime = null;
      odieRig.dispose();
      vortexVfx.dispose();
      stairwellFloatingCandles.dispose();
      exteriorGeos.dispose();
      courtyardAssembly.dispose();
      courtyardTreesRuntime.dispose();
      courtyardSculpturesRuntime.dispose();
      orchardActivityRuntime.dispose();
      courtyardLawnRuntime.dispose();
      abbeyValleyRuntime.dispose();
      wildlifeRuntime.dispose();
      unloadInteriorGlbs();
      courtyardGlbQueue.dispose();
      exteriorGpuPrewarmer?.dispose();
      exteriorGpuPrewarmer = null;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      window.removeEventListener('resize', handleResize);
      if (envRT) {
        envRT.dispose();
        envRT = null;
      }
      for (const d of disposables) {
        try {
          if ((d as THREE.Texture).isTexture) {
            disposeTextureFully(d as THREE.Texture);
          } else {
            d.dispose();
          }
        } catch {
          // Ignore
        }
      }
      disposables.length = 0;
      renderer.dispose();
      if (!wasLost) {
        try {
          renderer.forceContextLoss();
        } catch {
          // Ignore
        }
      }
      renderer.domElement.width = 0;
      renderer.domElement.height = 0;
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      notifyWebglStageDisposed();
    },
  };
}
