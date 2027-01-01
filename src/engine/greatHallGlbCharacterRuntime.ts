/**
 * Unified development-only imperative Three.js runtime for testing a user-selected local
 * GLB character across BOTH the Great Hall and all 8 Subject Chambers (`#/dev/hall-glb-test`).
 *
 * Supported model paths:
 *   1. `Odysseus-Explorer-v4.glb` (`Odysseus.userData.gestureRevision === 4`):
 *      - 61 skin joints, `OdysseusSkin` skinned mesh with 7 facial shapes, separate animated
 *        `SunStaff`, `SunCore`, `RightHandSocket`, `Head`, and 9 in-place clips (`Idle`, `Walk`,
 *        `Explore`, `IdleBeard`, `IdleStaff`, `IdleHat`, `IdleBack`, `StaffConjure`,
 *        `TransfigureSpread`).
 *      - Parsed ONCE into `devGlbTestSession.parsedTemplate` and mounted synchronously on stage
 *        switches via `SkeletonUtils.clone` BEFORE the first draw/prewarm.
 *      - Driven strictly by `createExplorer` from `odysseusExplorerV4.ts` (sole `AnimationMixer`),
 *        advancing strictly once per simulation tick.
 *      - ZERO fallback to the original procedural wizard once v4 is selected — v4 handles
 *        arrival, walking, faster travel, center-circle `StaffConjure`, `Odysseus -> Odie ->
 *        Odysseus` `TransfigureSpread` + complementary `bindExplorerView` dissolve, and return
 *        to the Great Hall. Original wizard returns ONLY on explicit `Restore Original` / `Exit`
 *        or A/B toggle.
 *   2. `Odysseus-Explorer-v3.glb` (`Odysseus.userData.gestureRevision === 3`):
 *      - Preserved untouched on its v3 path.
 *   3. Earlier models (`Odysseus-Long-Stride.glb`, `Odysseus-Walk-Preview.glb`, legacy):
 *      - Preserved untouched on their own 2-clip distance-matched `Idle` / `Walk` mixer path.
 *
 * Guarantees:
 *   - Local-only `file.arrayBuffer()` + `GLTFLoader.parseAsync(buffer, '')` with strict
 *     `LoadingManager` URL blocking (zero external fetches, uploads, or persistent URLs).
 *   - If replacing a file fails while a valid character is active, keeps the last good selection
 *     active and reports the failure clearly.
 *   - Grounded character attachment at `(wizardX, 0, wizardZ)` and `rotation.y = wizardBodyYaw`
 *     before any procedural bob. No 180-degree flip, no procedural bone/cloth writes, no second
 *     staff, no duplicated lights, no frustum culling on animated meshes/staff/SunCore.
 */

import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import {
  clearDevGlbSessionFile,
  getDevGlbSessionState,
  isDevGlbSessionActive,
  setDevGlbSessionAsset,
  setDevGlbSessionMeasuredPace,
  setDevGlbSessionUniformScale,
  setDevGlbSessionUserEnabled,
  type ParsedLocalGlbTemplate,
} from './devGlbTestSession';
import {
  inspectGlbArrayBuffer,
  isAllowedLocalGltfResourceUrl,
  type AnimationDiagnostic,
  type RawBoundsSummary,
  type RightHandSocketDiagnostic,
  type SkinDiagnostic,
  type SkinnedMeshDiagnostic,
} from './glbPreviewUtils';
import {
  HALL_MEASURED_PACE_MODEL_MPS,
  HALL_WORLD_UNITS_PER_METER,
  clampUniformCharacterScale,
  computeHallGlbLocomotionState,
  evaluateHallWalkGlbContract,
  extractGestureRevisionFromUserDataCandidates,
  extractWalkCycleMetersFromUserDataCandidates,
  type ExplorerV3RigInspection,
  type GestureRevisionUserDataCandidate,
  type HallGlbFallbackReason,
  type HallWalkGlbContractReport,
  type WalkCycleSource,
  type WalkCycleUserDataCandidate,
} from './greatHallGlbWalkTest';
import {
  applyEmissiveDissolveShader,
  applyOdysseusWizardPbrShader,
  type DissolveUniformBag,
} from './odyssey3dActors';
import {
  ODYSSEUS_EXPLORER_V3_GESTURES,
  ODYSSEUS_EXPLORER_V3_MORPH_NAMES,
  approachSpeed,
  createExplorer as createExplorerV3,
  type ExplorerPlayer as ExplorerV3Player,
  type ExplorerSample as ExplorerV3Sample,
  type Focus,
  type Gesture,
} from './odysseusExplorerV3';
import {
  ODYSSEUS_EXPLORER_V4_INTERACTION_CLIPS,
  ODYSSEUS_EXPLORER_V4_SKIN_NAME,
  ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME,
  bindExplorerView,
  createExplorer as createExplorerV4,
  hideLegacy,
  type CourtyardAction,
  type CourtyardActionDrive,
  bindChairRelaxClips,
  type ChairRelaxGltfLike,
  type ExplorerV4Player,
  type ExplorerV4Sample,
  type ExplorerViewBinding,
  type ExternalActionDrive,
  type ReviewAction,
} from './odysseusExplorerV4';
import {
  APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH,
  APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
  APPROVED_ODYSSEUS_FIRE_TV_LITE_SHA256,
  APPROVED_ODYSSEUS_MOBILE_V5_BYTE_LENGTH,
  APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
  APPROVED_ODYSSEUS_MOBILE_V5_SHA256,
  APPROVED_ODYSSEUS_V4_BYTE_LENGTH,
  APPROVED_ODYSSEUS_V4_FILE_NAME,
  APPROVED_ODYSSEUS_V4_SHA256,
  APPROVED_ODYSSEUS_V5_BYTE_LENGTH,
  APPROVED_ODYSSEUS_V5_FILE_NAME,
  APPROVED_ODYSSEUS_V5_SHA256,
  ODYSSEUS_V4_ASSET_REL_PATH,
  ODYSSEUS_V4_FETCH_TIMEOUT_MS,
  ODYSSEUS_V4_PARSE_TIMEOUT_MS,
  ODYSSEUS_V5_ASSET_REL_PATH,
  createSingleFlightAssetController,
  runWithSingleSilentRetry,
  validateBundledGlbFetchPayload,
  verifyServedOdysseusReleasePayload,
  withTimeout,
  type BundledAssetLoadState,
} from './odysseusV4Release';
import { getFireTvProfile, getGraphicsQualityProfile, getMobileGpuBudget } from './fireTvProfile';
import { createConfiguredKtx2Loader } from './glbTextureBudget';

export type CanTestGesturesMap = Record<Gesture, boolean>;
export type CanTriggerReviewActionsMap = Record<ReviewAction, boolean>;

export interface GreatHallGlbRuntimeOptions {
  /** Dedicated visual roots of the legacy procedural wizard (never the scene or shared ancestor). */
  legacyRoots?: readonly THREE.Object3D[];
  /** Subject Chamber Odie visual root for `bindExplorerView` complementary dissolve. */
  birdRoot?: THREE.Object3D;
  /** Subject Chamber Odie dissolve setter (`amountGone`: 0 = visible, 1 = gone). */
  setBirdCut?: (amountGone: number, clock: number) => void;
  /** Base point-light intensity for the v4 SunCore light (multiplied by `v` in `setSunStrength`). */
  sunLightBaseIntensity?: number;
  /** Base halo sprite opacity for the v4 SunCore halo (multiplied by `v` in `setSunStrength`). */
  sunHaloBaseOpacity?: number;
  /** Optional pre-registered scene PointLight (added before initial renderer.compile to avoid NUM_POINT_LIGHTS shader recompiles). */
  sharedSunLight?: THREE.PointLight;
}

export interface HallGlbRuntimeSnapshot {
  status: 'idle' | 'loading' | 'loaded' | 'error';
  fileName: string | null;
  fileSizeBytes: number;
  errorMessage: string | null;
  errorDetails: string[];
  /** User A/B toggle preference (`true` = show GLB when eligible, `false` = force original wizard). */
  userEnabled: boolean;
  /** Dev-only reversible "Measured pace" toggle (`false` = Explorer pace default for v3/v4; `true` = 1.0 model m/s). */
  measuredPaceEnabled: boolean;
  /** Uniform character scale applied to the GLB root (default 1.0). */
  characterScale: number;
  /** Currently rendered single wizard (`'original'` is default & fallback for pre-v4 models). */
  activeVisual: 'original' | 'glb';
  fallbackReason: HallGlbFallbackReason | null;
  /** True when the loaded asset is `Odysseus-Explorer-v5-rev3.glb` (`gestureRevision === 5`). */
  isExplorerV5: boolean;
  /** True when the loaded asset is `Odysseus-Explorer-v4.glb` (`gestureRevision === 4`). */
  isExplorerV4: boolean;
  /** True when the loaded asset is `Odysseus-Explorer-v3.glb` (`gestureRevision === 3`). */
  isExplorerV3: boolean;
  gestureRevision: number | null;
  /** Ground speed in world meters/sec. */
  actualGroundSpeedMps: number;
  /** Ground speed in model meters/sec (`worldSpeed / effectiveUniformScale`). */
  actualGroundSpeedModelMps: number;
  /** Active Walk playback rate (legacy 2-clip mode) or effective gait rate (Explorer v3/v4/v5). */
  walkTimeScale: number;
  /** Live step cadence (steps/minute; 1 cycle = 2 steps). */
  stepsPerMinute: number;
  idleWeight01: number;
  walkWeight01: number;
  exploreWeight01: number;
  explorerFast01: number;
  explorerStride01: number;
  explorerPhase01: number;
  activeGesture: Gesture | null;
  gestureTimeSec: number;
  gestureWeight01: number;
  activeReviewAction: ReviewAction | null;
  reviewActionTimeSec: number;
  reviewActionWeight01: number;
  staffDissolve01: number;
  staffOnFloor: boolean;
  availableReviewActions: ReviewAction[];
  canTriggerReviewActions: CanTriggerReviewActionsMap;
  staffRaise01: number;
  transfigureSpread01: number;
  odie01: number;
  hatClear: boolean;
  wideClear: boolean;
  focusId: string | null;
  arrivedCount: number;
  canTestGestures: CanTestGesturesMap;
  /** Render-time assertion counter: must remain 0 whenever v4/v5 is active. */
  legacyWizardDrawAttemptsInV4: number;
  /** Resolved meters per full Walk cycle (2 steps) and where it came from. */
  walkCycleMeters: number;
  walkCycleSource: WalkCycleSource;
  walkCycleSourceNode: string | null;
  walkClipDurationSec: number;
  /** Cumulative model meters traveled and stride cycles advanced since load. */
  totalDistanceModelMeters: number;
  totalWalkCycles: number;
  mixerTickCount: number;
  rawBounds: RawBoundsSummary | null;
  skins: SkinDiagnostic[];
  skinnedMeshes: SkinnedMeshDiagnostic[];
  animations: AnimationDiagnostic[];
  rightHandSocket: RightHandSocketDiagnostic | null;
  contract: HallWalkGlbContractReport | null;
}

export interface HallGlbSimulationTickInput {
  simDtSec: number;
  /** Actual horizontal floor distance traveled this tick in world coordinates, after collisions. */
  horizontalWorldDistance: number;
  wizardX: number;
  wizardY?: number;
  wizardZ: number;
  wizardBodyYaw: number;
  /** True ONLY for intentional player sprint (e.g. Shift / gamepad sprint) while moving. */
  intentionalSprintActive: boolean;
  /** Sprint blend from intentional sprint (and legacy auto-glide). */
  intentionalSprintBlend01: number;
  autoGlideActive: boolean;
  portalCrossingActive: boolean;
  unsupportedGestureActive?: boolean;
  /** Explorer v3/v4 frame inputs. */
  steering?: boolean;
  busy?: boolean;
  focus?: Focus;
  arrived?: boolean;
  hatClear?: boolean;
  wideClear?: boolean;
  reducedMotion?: boolean;
  /** v4 interaction clip drives (`[0..1]`, sampled over first half to peak at 1.0 s). */
  staffRaise01?: number;
  transfigureSpread01?: number;
  /** v4 complementary Odysseus <-> Odie reveal cut (`0` = Odysseus, `1` = Odie). */
  odie01?: number;
  /** Shared dissolve shader clock (seconds) so both Odysseus and Odie stay synchronized. */
  effectClockSec?: number;
  /** Whether avatar/bird should be on stage (`false` during lesson/hidden states). */
  onStage?: boolean;
  /** Full-body authored courtyard override (`OpenDoorPush`/`OpenDoorPull` or bench `SitDown`/`SitIdle`/`StandUp`). */
  courtyardAction?: CourtyardActionDrive | null;
  /** Runtime-registered external meshless clip override (`AcceptKey`, `DrawKey`, `StowKey`, `UseKeyUnlock`, gate pushes). */
  externalAction?: ExternalActionDrive | null;
}

export interface HallGlbSimulationTickResult {
  /** True when the original procedural `odysseusRig` should be visible and updated. */
  showOriginalWizard: boolean;
  snapshot: HallGlbRuntimeSnapshot;
}

interface V4SunRig {
  sunCoreNode: THREE.Object3D | null;
  sunLight: THREE.PointLight;
  sunLightBaseIntensity: number;
  sunHaloSprite: THREE.Sprite;
  sunHaloMat: THREE.SpriteMaterial;
  sunHaloTexture: THREE.Texture | null;
  sunHaloBaseOpacity: number;
  sunHaloBaseScale: number;
  lastRaise01: number;
  lastSunStrength: number;
  worldPos: THREE.Vector3;
}

type ActiveGlbInstance =
  | {
      kind: 'explorer-v4';
      root: THREE.Object3D;
      ownsGeometryAndMaterials: boolean;
      player: ExplorerV4Player;
      viewBinding: ExplorerViewBinding | null;
      wizardDissolveBag: DissolveUniformBag;
      staffDissolveBag: DissolveUniformBag;
      standaloneStaffOriginals: Map<THREE.Mesh, THREE.Material | THREE.Material[]> | null;
      standaloneStaffClones: THREE.Material[];
      sunStaffMeshes: THREE.Mesh[];
      currentStaffOnlyDissolve01: number;
      sunRig: V4SunRig;
      walkClipDurationSec: number;
      walkCycleMeters: number;
      lastSample: ExplorerV4Sample | null;
    }
  | {
      kind: 'explorer-v3';
      root: THREE.Object3D;
      ownsGeometryAndMaterials: boolean;
      player: ExplorerV3Player;
      walkClipDurationSec: number;
      walkCycleMeters: number;
      lastSample: ExplorerV3Sample | null;
    }
  | {
      kind: 'legacy-walk';
      root: THREE.Object3D;
      ownsGeometryAndMaterials: boolean;
      mixer: THREE.AnimationMixer;
      idleAction: THREE.AnimationAction;
      walkAction: THREE.AnimationAction;
      walkClipDurationSec: number;
      walkCycleMeters: number;
    };

const EMPTY_CAN_TEST_GESTURES: CanTestGesturesMap = {
  IdleBeard: false,
  IdleStaff: false,
  IdleHat: false,
  IdleBack: false,
};

const EMPTY_CAN_TRIGGER_REVIEW_ACTIONS: CanTriggerReviewActionsMap = {
  JumpingJacks: false,
  StaffMartialArts: false,
};

function isMeshUnderSunStaff(mesh: THREE.Object3D, sunStaffNode: THREE.Object3D | null): boolean {
  if (!sunStaffNode) return false;
  let cur: THREE.Object3D | null = mesh;
  while (cur) {
    if (cur === sunStaffNode) return true;
    cur = cur.parent;
  }
  return false;
}

function createV4SunHaloTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const half = size * 0.5;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 253, 232, 1.0)');
    grad.addColorStop(0.18, 'rgba(255, 234, 152, 0.92)');
    grad.addColorStop(0.45, 'rgba(248, 182, 45, 0.44)');
    grad.addColorStop(0.76, 'rgba(245, 148, 18, 0.12)');
    grad.addColorStop(1, 'rgba(245, 148, 18, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // 8-point golden sun-staff diffraction starburst matching the 0:55 film frame
    for (let r = 0; r < 8; r++) {
      const isCardinal = r % 2 === 0;
      const angle = (r / 8) * Math.PI * 2;
      const len = isCardinal ? half * 0.96 : half * 0.68;
      const halfWidth = isCardinal ? 3.2 : 2.1;
      ctx.save();
      ctx.translate(half, half);
      ctx.rotate(angle);
      const rayGrad = ctx.createLinearGradient(0, 0, len, 0);
      rayGrad.addColorStop(0, 'rgba(255, 252, 230, 0.85)');
      rayGrad.addColorStop(0.42, 'rgba(253, 210, 96, 0.45)');
      rayGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -halfWidth);
      ctx.lineTo(len, 0);
      ctx.lineTo(0, halfWidth);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFreshDissolveBag(): DissolveUniformBag {
  return {
    uDissolve01: { value: 0 },
    uDissolveTime: { value: 0 },
    uEdgeGold: { value: new THREE.Color(0xfbbf24) },
    uEdgeTeal: { value: new THREE.Color(0x2dd4bf) },
    uEmblemGlow01: { value: 0 },
  };
}

function disposeMaterial(mat: THREE.Material): void {
  const rec = mat as unknown as Record<string, unknown>;
  for (const value of Object.values(rec)) {
    if (value && typeof value === 'object' && (value as THREE.Texture).isTexture) {
      try {
        (value as THREE.Texture).dispose();
      } catch {
        // Ignore already-disposed textures
      }
    }
  }
  try {
    mat.dispose();
  } catch {
    // Ignore
  }
}

function disposeObjectSubtree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => materials.add(m));
      } else {
        materials.add(mesh.material);
      }
    }
  });

  geometries.forEach((g) => {
    try {
      g.dispose();
    } catch {
      // Ignore
    }
  });
  materials.forEach((m) => disposeMaterial(m));
}

function measureRawBounds(root: THREE.Object3D): RawBoundsSummary {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
      size: { x: 0, y: 0, z: 0 },
      center: { x: 0, y: 0, z: 0 },
      isEmpty: true,
    };
  }
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  return {
    min: { x: box.min.x, y: box.min.y, z: box.min.z },
    max: { x: box.max.x, y: box.max.y, z: box.max.z },
    size: { x: size.x, y: size.y, z: size.z },
    center: { x: center.x, y: center.y, z: center.z },
    isEmpty: false,
  };
}

function hasEmissiveMaterial(obj: THREE.Object3D): boolean {
  let found = false;
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      const std = mat as THREE.MeshStandardMaterial;
      if (
        std.emissive &&
        (std.emissive.r > 1e-3 || std.emissive.g > 1e-3 || std.emissive.b > 1e-3) &&
        (std.emissiveIntensity === undefined || std.emissiveIntensity > 0)
      ) {
        found = true;
      } else if (std.emissiveMap) {
        found = true;
      }
    }
  });
  return found;
}

function insetUvSeamBoundaryVertices(geom: THREE.BufferGeometry): void {
  if (geom.userData?.odysseusSeamSanitized) return;
  const posAttr = geom.getAttribute('position') as THREE.BufferAttribute | undefined;
  const normAttr = geom.getAttribute('normal') as THREE.BufferAttribute | undefined;
  const uvAttr = geom.getAttribute('uv') as THREE.BufferAttribute | undefined;
  const indexAttr = geom.getIndex();
  if (!posAttr || !uvAttr || !indexAttr || posAttr.count < 3) return;

  const nVerts = posAttr.count;
  const isSeam = new Uint8Array(nVerts);

  // 1. Detect shared 3D seam vertices whose UV coordinates split across charts
  const posBuckets = new Map<string, number[]>();
  for (let i = 0; i < nVerts; i++) {
    const kx = Math.round(posAttr.getX(i) * 10000);
    const ky = Math.round(posAttr.getY(i) * 10000);
    const kz = Math.round(posAttr.getZ(i) * 10000);
    const key = `${kx},${ky},${kz}`;
    let list = posBuckets.get(key);
    if (!list) {
      list = [];
      posBuckets.set(key, list);
    }
    list.push(i);
  }
  for (const list of posBuckets.values()) {
    if (list.length < 2) continue;
    const u0 = uvAttr.getX(list[0]);
    const v0 = uvAttr.getY(list[0]);
    let differs = false;
    for (let k = 1; k < list.length; k++) {
      if (Math.abs(uvAttr.getX(list[k]) - u0) > 1e-4 || Math.abs(uvAttr.getY(list[k]) - v0) > 1e-4) {
        differs = true;
        break;
      }
    }
    if (differs) {
      for (const idx of list) isSeam[idx] = 1;
    }
  }

  // 2. Also detect ALL open UV-chart boundary edges (edges incident to only 1 triangle in UV space)
  const uvVertKey = new Array<string>(nVerts);
  for (let i = 0; i < nVerts; i++) {
    uvVertKey[i] = `${Math.round(uvAttr.getX(i) * 100000)},${Math.round(uvAttr.getY(i) * 100000)}`;
  }
  const uvEdgeCounts = new Map<string, { count: number; v0: number; v1: number }>();
  const idxCount = indexAttr.count;
  const recordUvEdge = (i0: number, i1: number) => {
    const k0 = uvVertKey[i0];
    const k1 = uvVertKey[i1];
    if (k0 === k1) return;
    const ek = k0 < k1 ? `${k0}|${k1}` : `${k1}|${k0}`;
    const entry = uvEdgeCounts.get(ek);
    if (entry) {
      entry.count += 1;
    } else {
      uvEdgeCounts.set(ek, { count: 1, v0: i0, v1: i1 });
    }
  };
  for (let t = 0; t + 2 < idxCount; t += 3) {
    const a = indexAttr.getX(t);
    const b = indexAttr.getX(t + 1);
    const c = indexAttr.getX(t + 2);
    recordUvEdge(a, b);
    recordUvEdge(b, c);
    recordUvEdge(c, a);
  }
  const borderUvKeys = new Set<string>();
  for (const entry of uvEdgeCounts.values()) {
    if (entry.count === 1) {
      borderUvKeys.add(uvVertKey[entry.v0]);
      borderUvKeys.add(uvVertKey[entry.v1]);
    }
  }
  for (let i = 0; i < nVerts; i++) {
    if (borderUvKeys.has(uvVertKey[i])) {
      isSeam[i] = 1;
    }
  }

  const sumU = new Float64Array(nVerts);
  const sumV = new Float64Array(nVerts);
  const cnt = new Uint16Array(nVerts);
  for (let t = 0; t + 2 < idxCount; t += 3) {
    const a = indexAttr.getX(t);
    const b = indexAttr.getX(t + 1);
    const c = indexAttr.getX(t + 2);
    if (!isSeam[a] && !isSeam[b] && !isSeam[c]) continue;
    const cu = (uvAttr.getX(a) + uvAttr.getX(b) + uvAttr.getX(c)) / 3;
    const cv = (uvAttr.getY(a) + uvAttr.getY(b) + uvAttr.getY(c)) / 3;
    if (isSeam[a]) {
      sumU[a] += cu;
      sumV[a] += cv;
      cnt[a] += 1;
    }
    if (isSeam[b]) {
      sumU[b] += cu;
      sumV[b] += cv;
      cnt[b] += 1;
    }
    if (isSeam[c]) {
      sumU[c] += cu;
      sumV[c] += cv;
      cnt[c] += 1;
    }
  }

  // Inset by 4.5 texels (`2048x2048` JPEG 8x8 macroblock half-width) so zero gold/hair DCT ringing bleeds across chart seams
  const atlasW = 2048;
  const atlasH = 2048;
  for (let i = 0; i < nVerts; i++) {
    if (!isSeam[i] || cnt[i] === 0) continue;
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    const duPx = (sumU[i] / cnt[i] - u) * atlasW;
    const dvPx = (sumV[i] / cnt[i] - v) * atlasH;
    const lenPx = Math.hypot(duPx, dvPx);
    if (lenPx > 1e-5) {
      const stepPx = Math.min(lenPx * 0.82, 4.5);
      uvAttr.setXY(
        i,
        u + (duPx / lenPx) * (stepPx / atlasW),
        v + (dvPx / lenPx) * (stepPx / atlasH)
      );
    }
  }
  uvAttr.needsUpdate = true;

  // Compute smooth vertex tangents so Three.js uses USE_TANGENT instead of noisy screen-space dFdx/dFdy normal perturbation
  if (normAttr && !geom.getAttribute('tangent')) {
    try {
      geom.computeTangents();
    } catch {
      // Ignore if degenerate triangles prevent tangent generation
    }
  }
  geom.userData = { ...geom.userData, odysseusSeamSanitized: true };
}

function sanitizeOdysseusV4TemplateScene(root: THREE.Object3D): void {
  const calibratedMaterials = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME && mesh.geometry) {
      insetUvSeamBoundaryVertices(mesh.geometry);
    }
    const mats = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of mats) {
      if (calibratedMaterials.has(mat)) continue;
      calibratedMaterials.add(mat);
      const std = mat as THREE.MeshStandardMaterial;
      if (!std.isMeshStandardMaterial) continue;
      if (std.name === 'Wizard PBR' || mesh.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME) {
        // Prevent trilinear mipmap box-averaging (levels 2..11) from bleeding white hair/gold
        // UV islands across the 3-pixel UV chart margins onto Odysseus's vertical dark robe pleats.
        const atlasTextures: Array<THREE.Texture | null | undefined> = [
          std.map,
          std.metalnessMap,
          std.roughnessMap,
          std.normalMap,
        ];
        for (const tex of atlasTextures) {
          if (!tex) continue;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
        }
        if (std.normalScale) {
          std.normalScale.set(0.75, 0.75);
        }
        applyOdysseusWizardPbrShader(std);
      }
    }
  });
}

const FIRE_TV_TEXTURE_SLOTS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'alphaMap',
  'bumpMap',
] as const;

/**
 * For `Odysseus-FireTV-Lite.glb`, morph targets were baked into resting geometry and stripped
 * from `geometry.morphAttributes` so Three.js WebGL2 allocates ZERO `RGBA32F` `morphTargetsTexture`s
 * and runs ZERO per-vertex `texelFetch` calls. This helper attaches lightweight JS-only
 * `morphTargetDictionary`/`morphTargetInfluences` properties and 2-keyframe stub tracks so
 * `createExplorer` and `evaluateHallWalkGlbContract` run identically with zero GPU morph cost.
 */
function synthesizeFireTvLiteMorphStubs(gltf: GLTF, targetRevision: 4 | 5 = 4): void {
  const odysseusNode = gltf.scene.getObjectByName('Odysseus');
  if (odysseusNode) {
    odysseusNode.userData = { ...odysseusNode.userData, gestureRevision: targetRevision };
  }
  const skin = gltf.scene.getObjectByName(ODYSSEUS_EXPLORER_V4_SKIN_NAME) as THREE.SkinnedMesh | null;
  if (!skin || !skin.isSkinnedMesh) return;
  if (!skin.morphTargetDictionary || !skin.morphTargetInfluences) {
    const dict: Record<string, number> = {};
    ODYSSEUS_EXPLORER_V3_MORPH_NAMES.forEach((name, idx) => {
      dict[name] = idx;
    });
    skin.morphTargetDictionary = dict;
    skin.morphTargetInfluences = new Array(ODYSSEUS_EXPLORER_V3_MORPH_NAMES.length).fill(0);
  }
  const requiredFacialClips = new Set<string>([
    ...ODYSSEUS_EXPLORER_V3_GESTURES,
    ...ODYSSEUS_EXPLORER_V4_INTERACTION_CLIPS,
  ]);
  for (const clip of gltf.animations ?? []) {
    if (
      requiredFacialClips.has(clip.name) &&
      !clip.tracks.some((t) => t.name.includes('morphTargetInfluences'))
    ) {
      clip.tracks.push(
        new THREE.NumberKeyframeTrack(
          `${ODYSSEUS_EXPLORER_V4_SKIN_NAME}.morphTargetInfluences`,
          [0, Math.max(0.01, Number.isFinite(clip.duration) && clip.duration > 0 ? clip.duration : 1)],
          new Float32Array(ODYSSEUS_EXPLORER_V3_MORPH_NAMES.length * 2)
        )
      );
    }
  }
}

/**
 * Downscales oversized embedded `2048x2048`+ GLB textures and immediately closes original decoded
 * `ImageBitmap`s on constrained GPUs:
 *   • Amazon Fire TV (`isFireTv === true`): caps primary color maps to `fireTv.maxAvatarColorTexSize`,
 *     strips secondary PBR maps, and converts to fast per-vertex `MeshLambertMaterial`.
 *   • Mobile handhelds (`isMobileGpu === true`, iPhone/iPad/Android): keeps full PBR `MeshStandardMaterial`
 *     shading & mipmaps intact while capping primary color/emissive maps to `1024px` and secondary PBR
 *     (`normalMap`/`roughnessMap`/`metalnessMap`/`aoMap`) maps to `512px` (~192 MB RAM/VRAM saved on iOS!).
 *   • Desktop (`!isFireTv && !isMobileGpu`): complete no-op (full 2K PBR preserved untouched).
 */
function downscaleTemplateTexturesForFireTv(root: THREE.Object3D): void {
  const fireTv = getFireTvProfile();
  const mobileGpu = getMobileGpuBudget();
  const quality = getGraphicsQualityProfile();
  const useLiteLambert = fireTv.isFireTv || quality.tier === 'lite';
  const colorCap = fireTv.isFireTv
    ? Math.min(fireTv.maxAvatarColorTexSize, quality.heroGlbColorCap)
    : quality.heroGlbColorCap;
  const detailCap = useLiteLambert
    ? 0
    : Math.min(quality.heroGlbDetailCap, mobileGpu.isMobileGpu ? mobileGpu.maxGlbDetailTexSize : quality.heroGlbDetailCap);
  if (
    (!useLiteLambert && !quality.isConstrainedVram && !mobileGpu.isMobileGpu) ||
    typeof document === 'undefined'
  ) {
    return;
  }

  const isFireTv = useLiteLambert;
  const textureMaxCaps = new Map<THREE.Texture, number>();
  const strippedTextures = new Set<THREE.Texture>();
  const convertedMaterials = new Map<THREE.Material, THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const convertOne = (mat: THREE.Material): THREE.Material => {
      const existing = convertedMaterials.get(mat);
      if (existing) return existing;

      const rec = mat as unknown as Record<string, unknown>;
      for (const slot of FIRE_TV_TEXTURE_SLOTS) {
        const val = rec[slot];
        if (val && typeof val === 'object' && (val as THREE.Texture).isTexture) {
          const tex = val as THREE.Texture;
          const isPrimaryColorSlot = slot === 'map' || slot === 'emissiveMap';
          if ((isFireTv || detailCap <= 0) && !isPrimaryColorSlot) {
            rec[slot] = null;
            strippedTextures.add(tex);
            continue;
          }
          const slotCap = isPrimaryColorSlot ? colorCap : detailCap;
          const prevCap = textureMaxCaps.get(tex) ?? 0;
          if (slotCap > prevCap) {
            textureMaxCaps.set(tex, slotCap);
          }
        }
      }

      if (isFireTv) {
        const std = mat as THREE.MeshStandardMaterial;
        if (std.isMeshStandardMaterial) {
          const hasOwnEmissive =
            Boolean(std.emissiveMap) ||
            Boolean(
              std.emissive &&
                (std.emissive.r > 1e-3 || std.emissive.g > 1e-3 || std.emissive.b > 1e-3)
            );
          const lambert = new THREE.MeshLambertMaterial({
            name: std.name,
            color: std.color.clone(),
            map: std.map ?? null,
            emissive: hasOwnEmissive
              ? std.emissive
                ? std.emissive.clone()
                : new THREE.Color(0x000000)
              : std.map
                ? new THREE.Color(0xffffff)
                : std.color.clone().multiplyScalar(0.22),
            emissiveMap: hasOwnEmissive ? (std.emissiveMap ?? null) : (std.map ?? null),
            emissiveIntensity: hasOwnEmissive ? (std.emissiveIntensity ?? 1) : 0.28,
            vertexColors: std.vertexColors,
            side: std.side,
            transparent: std.transparent,
            opacity: std.opacity,
            alphaTest: std.alphaTest,
            depthWrite: std.depthWrite,
          });
          convertedMaterials.set(mat, lambert);
          return lambert;
        }
      }

      convertedMaterials.set(mat, mat);
      return mat;
    };

    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map(convertOne)
      : convertOne(mesh.material);
  });

  // Dispose any textures stripped exclusively on Fire TV
  strippedTextures.forEach((tex) => {
    if (textureMaxCaps.has(tex)) return;
    const src = tex.image as { close?: () => void } | null | undefined;
    try {
      src?.close?.();
    } catch {
      // Ignore
    }
    tex.dispose();
  });

  textureMaxCaps.forEach((maxDim, tex) => {
    if ((tex as THREE.CompressedTexture).isCompressedTexture) {
      tex.anisotropy = Math.min(tex.anisotropy || 1, quality.maxAnisotropy);
      return;
    }
    if (isFireTv) {
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = 1;
    } else {
      tex.anisotropy = Math.min(tex.anisotropy || 1, quality.maxAnisotropy);
    }

    const src = tex.image as
      | (CanvasImageSource & {
          width?: number;
          height?: number;
          naturalWidth?: number;
          naturalHeight?: number;
          close?: () => void;
        })
      | null
      | undefined;
    if (src) {
      const srcW = Number(src.naturalWidth || src.width || 0);
      const srcH = Number(src.naturalHeight || src.height || 0);
      if (srcW > maxDim || srcH > maxDim) {
        const scale = maxDim / Math.max(srcW, srcH);
        const dstW = Math.max(1, Math.round(srcW * scale));
        const dstH = Math.max(1, Math.round(srcH * scale));
        const canvas = document.createElement('canvas');
        canvas.width = dstW;
        canvas.height = dstH;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(src, 0, 0, dstW, dstH);
          tex.image = canvas;
          try {
            src.close?.();
          } catch {
            // Ignore if image source is not an ImageBitmap
          }
        }
      }
    }
    tex.needsUpdate = true;
  });
}

function prepareDisplayRoot(root: THREE.Object3D, isSoftwareGl: boolean): void {
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);

  const tunicGroundProp = root.getObjectByName('TunicGroundProp') ?? null;
  const isUnderParkedProp = (obj: THREE.Object3D): boolean => {
    if (!tunicGroundProp) return false;
    let cur: THREE.Object3D | null = obj;
    while (cur) {
      if (cur === tunicGroundProp) return true;
      cur = cur.parent;
    }
    return false;
  };

  // Reuse stage lighting & shadow caster; disable embedded GLB lights so there are never duplicate
  // lights; disable frustum culling on ALL meshes (body, SunStaff, SunCore) so raised staff/hat never clip!
  root.traverse((obj) => {
    if ((obj as THREE.Light).isLight) {
      obj.visible = false;
      (obj as THREE.Light).intensity = 0;
      return;
    }
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      // Cast Odysseus's real-time animated 3D shadow directly from his live GLB meshes onto the floor!
      // Keep receiveShadow OFF on Odysseus's meshes so layered tunic/skin pleats never self-shadow with acne.
      mesh.castShadow = !isSoftwareGl && !isUnderParkedProp(mesh);
      mesh.receiveShadow = false;
      mesh.frustumCulled = false;
    }
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      obj.frustumCulled = false;
    }
  });
}

/**
 * Inspects the raw parsed `GLTF` BEFORE wrapping, reparenting, or cloning any nodes,
 * capturing `userData.gestureRevision` and `userData.walkCycleMeters` on the `Odysseus` node
 * as well as Explorer v3/v4 rig parts (`OdysseusSkin`, `SunStaff`, `SunCore`, `Head`,
 * `RightHandSocket`, 7 morphs, and facial morph tracks on idle + interaction clips).
 */
function inspectLoadedGltf(gltf: GLTF): {
  rawBounds: RawBoundsSummary;
  skins: SkinDiagnostic[];
  skinnedMeshes: SkinnedMeshDiagnostic[];
  animations: AnimationDiagnostic[];
  rightHandSocket: RightHandSocketDiagnostic;
  userDataWalkCycle: { walkCycleMeters: number; nodeName: string } | null;
  explorerV3: ExplorerV3RigInspection;
} {
  const root = gltf.scene;
  const rawBounds = measureRawBounds(root);

  const skeletonMap = new Map<THREE.Skeleton, { meshNames: string[]; jointNames: string[] }>();
  const skinnedMeshes: SkinnedMeshDiagnostic[] = [];
  const walkCycleCandidates: WalkCycleUserDataCandidate[] = [];
  const gestureRevCandidates: GestureRevisionUserDataCandidate[] = [];

  let socketNode: THREE.Object3D | null = null;
  let odysseusNode: THREE.Object3D | null = null;
  let odysseusSkinPresent = false;
  let odysseusOuterTunicPresent = false;
  let bodySkinJointCount = 0;
  let headNode: THREE.Object3D | null = null;
  let sunStaffNode: THREE.Object3D | null = null;
  let sunCoreNode: THREE.Object3D | null = null;
  let faceMorphMesh: THREE.SkinnedMesh | null = null;

  if (gltf.userData && typeof gltf.userData === 'object') {
    const ud = gltf.userData as Record<string, unknown>;
    if ('walkCycleMeters' in ud) {
      walkCycleCandidates.push({
        nodeName: root.name || 'gltf.userData',
        walkCycleMeters: ud.walkCycleMeters,
      });
    }
    if ('gestureRevision' in ud) {
      gestureRevCandidates.push({
        nodeName: root.name || 'Odysseus',
        gestureRevision: ud.gestureRevision,
      });
    }
  }

  root.traverse((obj) => {
    if (obj.userData && typeof obj.userData === 'object') {
      const ud = obj.userData as Record<string, unknown>;
      if ('walkCycleMeters' in ud) {
        walkCycleCandidates.push({
          nodeName: obj.name || '(unnamed node)',
          walkCycleMeters: ud.walkCycleMeters,
        });
      }
      if ('gestureRevision' in ud) {
        gestureRevCandidates.push({
          nodeName: obj.name || '(unnamed node)',
          gestureRevision: ud.gestureRevision,
        });
      }
    }

    if (!odysseusNode && obj.name === 'Odysseus') odysseusNode = obj;
    if (!headNode && obj.name === 'Head') headNode = obj;
    if (!sunStaffNode && obj.name === 'SunStaff') sunStaffNode = obj;
    if (!sunCoreNode && obj.name === 'SunCore') sunCoreNode = obj;
    if (!socketNode && obj.name === 'RightHandSocket') socketNode = obj;

    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      const sm = obj as THREE.SkinnedMesh;
      const jointCount = sm.skeleton ? sm.skeleton.bones.length : 0;
      if (sm.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME) {
        odysseusSkinPresent = true;
        bodySkinJointCount = jointCount;
      } else if (sm.name === ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME) {
        odysseusOuterTunicPresent = true;
      }
      if (sm.morphTargetDictionary && sm.morphTargetInfluences) {
        if (
          sm.name === ODYSSEUS_EXPLORER_V4_SKIN_NAME ||
          (!faceMorphMesh &&
            sm.name !== ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME &&
            sm.morphTargetDictionary.Curious !== undefined) ||
          (!faceMorphMesh && sm.name !== ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME)
        ) {
          faceMorphMesh = sm;
        }
      }

      const geom = sm.geometry;
      const posAttr = geom?.getAttribute('position');
      const vertexCount = posAttr ? posAttr.count : 0;
      const triangleCount = geom?.index
        ? Math.floor(geom.index.count / 3)
        : Math.floor(vertexCount / 3);

      skinnedMeshes.push({
        name: sm.name || '(unnamed SkinnedMesh)',
        jointCount,
        vertexCount,
        triangleCount,
      });

      if (sm.skeleton) {
        let entry = skeletonMap.get(sm.skeleton);
        if (!entry) {
          entry = {
            meshNames: [],
            jointNames: sm.skeleton.bones.map((b, i) => b.name || `joint_${i}`),
          };
          skeletonMap.set(sm.skeleton, entry);
        }
        entry.meshNames.push(sm.name || '(unnamed SkinnedMesh)');
      }
    }
  });

  const userDataWalkCycle = extractWalkCycleMetersFromUserDataCandidates(walkCycleCandidates);
  const gestureRev = extractGestureRevisionFromUserDataCandidates(gestureRevCandidates);

  const skins: SkinDiagnostic[] = [];
  let skinIdx = 0;
  for (const [, info] of skeletonMap.entries()) {
    skins.push({
      skinIndex: skinIdx++,
      jointCount: info.jointNames.length,
      meshNames: info.meshNames,
      jointNames: info.jointNames,
    });
  }

  const rawClips = gltf.animations ?? [];
  const animations: AnimationDiagnostic[] = rawClips.map((clip, idx) => ({
    index: idx,
    name: clip.name || `(clip_${idx})`,
    durationSec: Number.isFinite(clip.duration) ? clip.duration : 0,
    trackCount: clip.tracks.length,
  }));

  const morphDict = (faceMorphMesh as THREE.SkinnedMesh | null)?.morphTargetDictionary ?? null;
  const morphTargetNames = morphDict ? Object.keys(morphDict) : [];
  const missingMorphTargetNames = ODYSSEUS_EXPLORER_V3_MORPH_NAMES.filter(
    (name) => !morphDict || morphDict[name] === undefined
  );

  const hasBodyFacialMorphTrack = (clip: THREE.AnimationClip): boolean =>
    clip.tracks.some(
      (t) =>
        t.name.includes('morphTargetInfluences') &&
        !t.name.startsWith(`${ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME}.`)
    );

  const gestureClipsMissingFacialTracks: string[] = [];
  for (const gName of ODYSSEUS_EXPLORER_V3_GESTURES) {
    const clip = rawClips.find((c) => c.name === gName);
    if (clip && !hasBodyFacialMorphTrack(clip)) {
      gestureClipsMissingFacialTracks.push(gName);
    }
  }

  const interactionClipsMissingFacialTracks: string[] = [];
  for (const iName of ODYSSEUS_EXPLORER_V4_INTERACTION_CLIPS) {
    const clip = rawClips.find((c) => c.name === iName);
    if (clip && !hasBodyFacialMorphTrack(clip)) {
      interactionClipsMissingFacialTracks.push(iName);
    }
  }

  let rightHandSocket: RightHandSocketDiagnostic = {
    present: false,
    nodeName: null,
    parentName: null,
    worldPosition: null,
  };
  if (socketNode) {
    const found = socketNode as THREE.Object3D;
    const wp = new THREE.Vector3();
    found.getWorldPosition(wp);
    rightHandSocket = {
      present: true,
      nodeName: found.name,
      parentName: found.parent ? found.parent.name || '(unnamed)' : null,
      worldPosition: { x: wp.x, y: wp.y, z: wp.z },
    };
  }

  const foundStaff = sunStaffNode as THREE.Object3D | null;
  const foundCore = sunCoreNode as THREE.Object3D | null;

  const explorerV3: ExplorerV3RigInspection = {
    gestureRevision: gestureRev?.gestureRevision ?? null,
    gestureRevisionNodeName: gestureRev?.nodeName ?? null,
    odysseusNodePresent: odysseusNode !== null,
    odysseusSkinPresent,
    odysseusOuterTunicPresent,
    bodySkinJointCount: bodySkinJointCount || skins[0]?.jointCount || 0,
    headNodePresent: headNode !== null,
    sunStaffPresent: foundStaff !== null,
    sunStaffParentName: foundStaff?.parent ? foundStaff.parent.name || '(root)' : null,
    sunCorePresent: foundCore !== null,
    sunCoreEmissive: foundCore ? hasEmissiveMaterial(foundCore) : false,
    morphTargetNames,
    missingMorphTargetNames,
    gestureClipsMissingFacialTracks,
    interactionClipsMissingFacialTracks,
  };

  return {
    rawBounds,
    skins,
    skinnedMeshes,
    animations,
    rightHandSocket,
    userDataWalkCycle,
    explorerV3,
  };
}

export class GreatHallGlbCharacterRuntime {
  private readonly scene: THREE.Scene;
  private readonly isSoftwareGl: boolean;
  private readonly onRequestRender: () => void;
  private readonly options: GreatHallGlbRuntimeOptions;
  private readonly mountGroup: THREE.Group;

  private disposed = false;
  private loadGeneration = 0;
  private activeInstance: ActiveGlbInstance | null = null;
  private activeTemplate: ParsedLocalGlbTemplate | null = null;
  private walkBlendProgress01 = 0;
  private explorerSpeedModelMps = 0;
  private pendingTestOnce: Gesture | null = null;
  private skipNextDistanceSample = false;
  private legacyWizardDrawAttemptsInV4 = 0;
  private externalClipsCache: THREE.AnimationClip[] = [];
  private chairRelaxGltfCache: ChairRelaxGltfLike | null = null;
  private snapshot: HallGlbRuntimeSnapshot;

  constructor(
    scene: THREE.Scene,
    isSoftwareGl: boolean,
    onRequestRender: () => void,
    options?: GreatHallGlbRuntimeOptions
  ) {
    this.scene = scene;
    this.isSoftwareGl = isSoftwareGl;
    this.onRequestRender = onRequestRender;
    this.options = options ?? {};

    // Grounded mount attached directly to the stage scene at (wizardX, 0, wizardZ)
    // and rotation.y = wizardBodyYaw. Zero 180-degree default flip, zero pelvis bob.
    this.mountGroup = new THREE.Group();
    this.mountGroup.name = 'OdysseyDevGlbCharacterMount';
    this.mountGroup.visible = false;
    this.scene.add(this.mountGroup);

    this.snapshot = this.createEmptySnapshot();
  }

  private createEmptySnapshot(): HallGlbRuntimeSnapshot {
    return {
      status: 'idle',
      fileName: null,
      fileSizeBytes: 0,
      errorMessage: null,
      errorDetails: [],
      userEnabled: true,
      measuredPaceEnabled: false,
      characterScale: 1.0,
      activeVisual: 'original',
      fallbackReason: null,
      isExplorerV5: false,
      isExplorerV4: false,
      isExplorerV3: false,
      gestureRevision: null,
      actualGroundSpeedMps: 0,
      actualGroundSpeedModelMps: 0,
      walkTimeScale: 0,
      stepsPerMinute: 0,
      idleWeight01: 1,
      walkWeight01: 0,
      exploreWeight01: 0,
      explorerFast01: 0,
      explorerStride01: 0,
      explorerPhase01: 0,
      activeGesture: null,
      gestureTimeSec: 0,
      gestureWeight01: 0,
      activeReviewAction: null,
      reviewActionTimeSec: 0,
      reviewActionWeight01: 0,
      staffDissolve01: 0,
      staffOnFloor: false,
      availableReviewActions: [],
      canTriggerReviewActions: { ...EMPTY_CAN_TRIGGER_REVIEW_ACTIONS },
      staffRaise01: 0,
      transfigureSpread01: 0,
      odie01: 0,
      hatClear: false,
      wideClear: false,
      focusId: null,
      arrivedCount: 0,
      canTestGestures: { ...EMPTY_CAN_TEST_GESTURES },
      legacyWizardDrawAttemptsInV4: 0,
      walkCycleMeters: 1.4,
      walkCycleSource: 'legacy-fallback',
      walkCycleSourceNode: null,
      walkClipDurationSec: 1.4,
      totalDistanceModelMeters: 0,
      totalWalkCycles: 0,
      mixerTickCount: 0,
      rawBounds: null,
      skins: [],
      skinnedMeshes: [],
      animations: [],
      rightHandSocket: null,
      contract: null,
    };
  }

  private createV4SunRig(root: THREE.Object3D): V4SunRig {
    const sunCoreNode = root.getObjectByName('SunCore') ?? null;
    const sunLightBaseIntensity = this.options.sunLightBaseIntensity ?? 1.85;
    const sunHaloBaseOpacity = this.options.sunHaloBaseOpacity ?? 0.78;
    const sunHaloBaseScale = 1.08;

    const sunLight =
      this.options.sharedSunLight ?? new THREE.PointLight(0xffd27d, 0, 9.5, 2.0);
    sunLight.name = 'OdysseusV4SunCoreLight';
    sunLight.intensity = 0;
    // Keep visibility constant on hardware WebGL so toggling intensity never forces shader recompilation!
    sunLight.visible = !this.isSoftwareGl;
    if (!this.options.sharedSunLight && sunLight.parent !== this.scene) {
      this.scene.add(sunLight);
    }

    const sunHaloTexture = createV4SunHaloTexture();
    const sunHaloMat = new THREE.SpriteMaterial({
      map: sunHaloTexture ?? undefined,
      color: 0xffdf8e,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sunHaloSprite = new THREE.Sprite(sunHaloMat);
    sunHaloSprite.name = 'OdysseusV4SunCoreHalo';
    sunHaloSprite.scale.set(sunHaloBaseScale, sunHaloBaseScale, 1);
    sunHaloSprite.visible = false;
    sunHaloSprite.frustumCulled = false;
    this.scene.add(sunHaloSprite);

    return {
      sunCoreNode,
      sunLight,
      sunLightBaseIntensity,
      sunHaloSprite,
      sunHaloMat,
      sunHaloTexture,
      sunHaloBaseOpacity,
      sunHaloBaseScale,
      lastRaise01: 0,
      lastSunStrength: 1,
      worldPos: new THREE.Vector3(),
    };
  }

  private applyV4SunStrength(sunRig: V4SunRig, amountVisible: number): void {
    const v = Math.max(0, Math.min(1, Number.isFinite(amountVisible) ? amountVisible : 0));
    sunRig.lastSunStrength = v;
    const conjureBoost = 1 + sunRig.lastRaise01 * 1.45;
    sunRig.sunLight.intensity =
      v > 0.001 && !this.isSoftwareGl ? sunRig.sunLightBaseIntensity * v * conjureBoost : 0;
    sunRig.sunLight.visible = !this.isSoftwareGl;
    sunRig.sunHaloMat.opacity = Math.min(
      0.95,
      sunRig.sunHaloBaseOpacity * v * (1 + sunRig.lastRaise01 * 0.65)
    );
    const haloScale = (sunRig.sunHaloBaseScale + sunRig.lastRaise01 * 0.48) * Math.max(0.2, v);
    sunRig.sunHaloSprite.scale.set(haloScale, haloScale, 1);
    sunRig.sunHaloSprite.visible = v > 0.001;
  }

  private syncV4SunCorePosition(inst: Extract<ActiveGlbInstance, { kind: 'explorer-v4' }>): void {
    this.mountGroup.updateMatrixWorld(true);
    if (inst.sunRig.sunCoreNode) {
      inst.sunRig.sunCoreNode.getWorldPosition(inst.sunRig.worldPos);
    } else {
      inst.sunRig.worldPos.set(
        this.mountGroup.position.x,
        this.mountGroup.position.y + 1.55 * this.mountGroup.scale.y,
        this.mountGroup.position.z
      );
    }
    inst.sunRig.sunLight.position.copy(inst.sunRig.worldPos);
    inst.sunRig.sunHaloSprite.position.copy(inst.sunRig.worldPos);
  }

  private disposeV4SunRig(sunRig: V4SunRig): void {
    sunRig.sunLight.intensity = 0;
    if (!this.options.sharedSunLight && sunRig.sunLight.parent === this.scene) {
      this.scene.remove(sunRig.sunLight);
    }
    if (sunRig.sunHaloSprite.parent === this.scene) {
      this.scene.remove(sunRig.sunHaloSprite);
    }
    try {
      sunRig.sunHaloMat.dispose();
    } catch {
      // Ignore
    }
    try {
      sunRig.sunHaloTexture?.dispose();
    } catch {
      // Ignore
    }
  }

  private clearActiveInstance(): void {
    if (!this.activeInstance) return;
    const inst = this.activeInstance;
    if (inst.kind === 'explorer-v4') {
      try {
        inst.viewBinding?.dispose();
      } catch {
        // Ignore teardown errors
      }
      if (inst.standaloneStaffOriginals) {
        inst.standaloneStaffOriginals.forEach((origMat, mesh) => {
          mesh.material = origMat;
        });
        inst.standaloneStaffOriginals.clear();
      }
      for (const mat of inst.standaloneStaffClones) {
        try {
          mat.dispose();
        } catch {
          // Ignore teardown errors
        }
      }
      inst.standaloneStaffClones.length = 0;
      try {
        inst.player.dispose();
      } catch {
        // Ignore teardown errors
      }
      this.disposeV4SunRig(inst.sunRig);
    } else if (inst.kind === 'explorer-v3') {
      try {
        inst.player.dispose();
      } catch {
        // Ignore teardown errors
      }
    } else {
      try {
        inst.mixer.stopAllAction();
        inst.mixer.uncacheRoot(inst.root);
      } catch {
        // Ignore teardown errors
      }
    }
    if (inst.root.parent === this.mountGroup) {
      this.mountGroup.remove(inst.root);
    }
    if (inst.ownsGeometryAndMaterials) {
      disposeObjectSubtree(inst.root);
    }
    this.activeInstance = null;
    this.activeTemplate = null;
    this.mountGroup.visible = false;
    this.walkBlendProgress01 = 0;
    this.explorerSpeedModelMps = 0;
    this.pendingTestOnce = null;
  }

  public getSnapshot(): HallGlbRuntimeSnapshot {
    return {
      ...this.snapshot,
      availableReviewActions: [...this.snapshot.availableReviewActions],
      canTriggerReviewActions: { ...this.snapshot.canTriggerReviewActions },
      canTestGestures: { ...this.snapshot.canTestGestures },
    };
  }

  public getEffectiveUnitsPerModelMeter(): number {
    return clampUniformCharacterScale(this.snapshot.characterScale) * HALL_WORLD_UNITS_PER_METER;
  }

  /**
   * True when `Odysseus-Explorer-v5-rev3.glb` (`gestureRevision === 5`) or
   * `Odysseus-Explorer-v4.glb` (`gestureRevision === 4`) is loaded and active.
   * When true, there is ZERO fallback to the legacy procedural wizard.
   */
  public isExplorerV4Active(): boolean {
    return (
      !this.disposed &&
      this.activeInstance !== null &&
      this.activeInstance.kind === 'explorer-v4' &&
      this.snapshot.userEnabled
    );
  }

  /**
   * True specifically when `Odysseus-Explorer-v5-rev3.glb` (`gestureRevision === 5`) is loaded and active.
   */
  public isExplorerV5Active(): boolean {
    return this.isExplorerV4Active() && Boolean(this.snapshot.isExplorerV5);
  }

  /**
   * True when `Odysseus-Explorer-v3.glb` (`gestureRevision === 3`) is loaded and active.
   */
  public isExplorerV3Active(): boolean {
    return (
      !this.disposed &&
      this.activeInstance !== null &&
      this.activeInstance.kind === 'explorer-v3' &&
      this.snapshot.userEnabled
    );
  }

  /**
   * True when either Explorer v4 or v3 is continuously animating while stationary
   * (so idle breathing, eye gaze, blinking, and gestures animate cleanly on software WebGL too).
   */
  public isContinuousAnimationActive(): boolean {
    return (
      !this.disposed &&
      this.activeInstance !== null &&
      (this.activeInstance.kind === 'explorer-v4' || this.activeInstance.kind === 'explorer-v3') &&
      this.snapshot.userEnabled &&
      this.snapshot.activeVisual === 'glb'
    );
  }

  /**
   * Returns true while any local GLB is loaded and enabled in the dev test so ordinary
   * desktop scroll-wheel bursts do not silently fire legacy sprint boost.
   */
  public shouldSuppressScrollSprintBoost(): boolean {
    return !this.disposed && this.activeInstance !== null && this.snapshot.userEnabled;
  }

  /**
   * Reads the displayed v4 `SunCore` world position after animation updates & matrix refresh.
   */
  public getDisplayedSunCoreWorldPosition(out: THREE.Vector3): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    out.copy(this.activeInstance.sunRig.worldPos);
    return true;
  }

  /**
   * Render-time assertion in the dev test: guarantees NO legacy wizard visual object is visible
   * right before `renderer.render(...)` when v4 is active. If any legacy root slipped visible,
   * increments `legacyWizardDrawAttemptsInV4` and hides it immediately.
   */
  public assertNoLegacyWizardDraw(legacyRoots?: readonly THREE.Object3D[]): boolean {
    if (!this.isExplorerV4Active()) return true;
    const roots = legacyRoots ?? this.options.legacyRoots ?? [];
    let clean = true;
    for (const root of roots) {
      if (root.visible) {
        clean = false;
        this.legacyWizardDrawAttemptsInV4 += 1;
        root.visible = false;
      }
    }
    if (!clean) {
      this.snapshot = {
        ...this.snapshot,
        legacyWizardDrawAttemptsInV4: this.legacyWizardDrawAttemptsInV4,
      };
      if (import.meta.env.DEV) {
        console.error(
          `[Odysseus v4] Blocked unexpected legacy wizard draw attempt (count=${this.legacyWizardDrawAttemptsInV4}).`
        );
      }
    }
    return clean;
  }

  /**
   * Prewarms the v4 `applyEmissiveDissolveShader` pipeline on an ISOLATED offscreen clone
   * with its own `DissolveUniformBag`, temporary `THREE.Scene`, and cloned camera, then
   * disposes it before normal frames begin. Never mutates live avatar pose, shader time,
   * camera, or legacy visibility.
   */
  public prewarmV4DissolveShader(renderer: THREE.WebGLRenderer, camera: THREE.Camera): void {
    if (this.disposed || !this.activeInstance || this.activeInstance.kind !== 'explorer-v4') {
      return;
    }
    const sess = getDevGlbSessionState();
    const template =
      this.activeTemplate ??
      sess.cachedAsset?.parsedTemplate ??
      getBundledOdysseusV4TemplateSync();
    if (!template) return;

    const isolatedBag = createFreshDissolveBag();
    isolatedBag.uDissolve01.value = 0.42;
    isolatedBag.uDissolveTime.value = 0.5;

    const offscreenScene = new THREE.Scene();
    const offscreenLight = new THREE.AmbientLight(0xffffff, 1.0);
    offscreenScene.add(offscreenLight);

    const offscreenClone = cloneSkeleton(template.scene);
    const clonedMaterials: THREE.Material[] = [];
    offscreenClone.traverse((obj) => {
      if ((obj as THREE.Light).isLight) {
        obj.visible = false;
        (obj as THREE.Light).intensity = 0;
        return;
      }
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      mesh.frustumCulled = false;
      const patchMat = (src: THREE.Material): THREE.Material => {
        const cloned = src.clone();
        clonedMaterials.push(cloned);
        const pbr = cloned as THREE.MeshStandardMaterial;
        if (pbr.isMeshStandardMaterial) {
          applyEmissiveDissolveShader(pbr, isolatedBag, 'explorer-v4');
        }
        cloned.needsUpdate = true;
        return cloned;
      };
      mesh.material = Array.isArray(mesh.material)
        ? mesh.material.map(patchMat)
        : patchMat(mesh.material);
    });
    offscreenScene.add(offscreenClone);

    const offscreenCam = camera.clone();
    offscreenCam.position.set(0, 1.2, -3.2);
    offscreenCam.lookAt(0, 1.0, 0);
    offscreenCam.updateMatrixWorld(true);

    const prevRt = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true, stencilBuffer: false });
    try {
      renderer.autoClear = true;
      renderer.setRenderTarget(rt);
      renderer.compile(offscreenScene, offscreenCam);
      renderer.render(offscreenScene, offscreenCam);
    } catch {
      // Ignore software/headless shader compile quirks during prewarm
    } finally {
      renderer.setRenderTarget(prevRt);
      renderer.autoClear = prevAutoClear;
      offscreenScene.remove(offscreenClone);
      offscreenScene.remove(offscreenLight);
      for (const mat of clonedMaterials) {
        try {
          mat.dispose();
        } catch {
          // Ignore
        }
      }
      rt.dispose();
    }
  }

  /**
   * For legacy models only: returns Measured pace cap in world m/s when ON.
   */
  public getActiveMeasuredPaceMaxSpeedWorldMps(): number | undefined {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind === 'explorer-v4' ||
      this.activeInstance.kind === 'explorer-v3' ||
      !this.snapshot.userEnabled ||
      !this.snapshot.measuredPaceEnabled
    ) {
      return undefined;
    }
    return HALL_MEASURED_PACE_MODEL_MPS * this.getEffectiveUnitsPerModelMeter();
  }

  /**
   * Step 1 & 2 of the Explorer v3 movement contract (used for v3 only; v4 uses `createTravel()`).
   */
  public computeExplorerStepSpeed(
    dtSec: number,
    intent01: number,
    remainingWorldM: number
  ): { speedWorldMps: number; stepWorldM: number } {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v3' ||
      !(dtSec > 0) ||
      !Number.isFinite(dtSec)
    ) {
      return { speedWorldMps: 0, stepWorldM: 0 };
    }

    const unitsPerModelM = this.getEffectiveUnitsPerModelMeter();
    const remainingModelM = Number.isFinite(remainingWorldM)
      ? Math.max(0, remainingWorldM) / unitsPerModelM
      : Infinity;

    const targetModelMps = this.activeInstance.player.desiredSpeed(
      dtSec,
      intent01,
      remainingModelM,
      this.snapshot.measuredPaceEnabled
    );
    this.explorerSpeedModelMps = approachSpeed(this.explorerSpeedModelMps, targetModelMps, dtSec);
    const speedWorldMps = this.explorerSpeedModelMps * unitsPerModelM;
    const rawStepWorldM = speedWorldMps * dtSec;
    const stepWorldM = Number.isFinite(remainingWorldM)
      ? Math.min(Math.max(0, remainingWorldM), rawStepWorldM)
      : rawStepWorldM;

    return { speedWorldMps, stepWorldM };
  }

  public syncExplorerRealizedSpeed(realizedWorldDist: number, dtSec: number): void {
    if (!(dtSec > 0) || !Number.isFinite(dtSec)) return;
    const unitsPerModelM = this.getEffectiveUnitsPerModelMeter();
    const realizedModelMps = Math.max(0, realizedWorldDist) / unitsPerModelM / dtSec;
    if (realizedModelMps < this.explorerSpeedModelMps) {
      this.explorerSpeedModelMps = realizedModelMps;
    }
  }

  public resetExplorerSpeed(): void {
    this.explorerSpeedModelMps = 0;
  }

  public markPositionReset(): void {
    this.skipNextDistanceSample = true;
    this.explorerSpeedModelMps = 0;
  }

  public queueTestGesture(gesture: Gesture): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      (this.activeInstance.kind !== 'explorer-v4' && this.activeInstance.kind !== 'explorer-v3') ||
      !this.snapshot.canTestGestures[gesture]
    ) {
      return false;
    }
    this.pendingTestOnce = gesture;
    this.onRequestRender();
    return true;
  }

  /**
   * Triggers one of the stationary v5 review actions (`JumpingJacks` 7.20 s or `StaffMartialArts` 11.90 s)
   * when Odysseus is settled in a safe idle state (`wideClear`). Outside automatic idle selection.
   */
  public triggerReviewAction(action: ReviewAction, onComplete?: () => void): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    const started = this.activeInstance.player.triggerReviewAction(action, onComplete);
    if (started) {
      this.onRequestRender();
    }
    return started;
  }

  /**
   * Immediately cancels any active or queued review action on player input or game event,
   * clearing stale callbacks and smoothly restoring the equipped staff.
   */
  public cancelReviewAction(): void {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4'
    ) {
      return;
    }
    if (this.activeInstance.player.isReviewActionActive()) {
      this.activeInstance.player.cancelReviewAction();
      this.onRequestRender();
    }
  }

  public isReviewActionActive(): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    return this.activeInstance.player.isReviewActionActive();
  }

  /**
   * True only during JumpingJacks while `SunStaff` is physically placed on the ground
   * (the 65 ms emergency fade applies only if player input interrupts the exercise).
   */
  public isStaffGroundedLocked(): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    return this.activeInstance.player.isStaffGroundedLocked();
  }

  /**
   * True when the active avatar carries the authored v5-rev4 courtyard clip
   * (`OpenDoorPush`, `OpenDoorPull`, `SitDown`, `SitIdle`, or `StandUp`).
   */
  public hasCourtyardAction(clip: CourtyardAction): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    return this.activeInstance.player.availableCourtyardActions.includes(clip);
  }

  /** Registers runtime-loaded meshless animation clips on the active Explorer v4/v5 mixer and caches them across reloads. */
  public registerExternalClips(clips: readonly THREE.AnimationClip[]): void {
    if (this.disposed || clips.length === 0) return;
    const existingNames = new Set(this.externalClipsCache.map((c) => c.name));
    for (const c of clips) {
      if (c && c.name && !existingNames.has(c.name)) {
        this.externalClipsCache.push(c);
        existingNames.add(c.name);
      }
    }
    if (this.activeInstance?.kind === 'explorer-v4') {
      this.activeInstance.player.registerExternalClips(this.externalClipsCache);
    }
  }

  /** Registers `Odysseus-ChairRelax.glb`, binding Explorer morph curves & Fire TV Lite tracks per active actor rig. */
  public registerChairRelaxGltf(chairGltf: ChairRelaxGltfLike): void {
    if (this.disposed || !chairGltf || chairGltf.animations.length === 0) return;
    this.chairRelaxGltfCache = chairGltf;
    if (this.activeInstance?.kind === 'explorer-v4') {
      try {
        const bound = bindChairRelaxClips(chairGltf, this.activeInstance.root);
        this.activeInstance.player.registerExternalClips(bound);
      } catch (err) {
        console.warn('[Odysseus] Failed to bind Odysseus-ChairRelax clips:', err);
      }
    }
  }

  public hasExternalClip(clipName: string): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    return this.activeInstance.player.hasExternalClip(clipName);
  }

  /** Evaluates an isolated external clip at exact `timeSec` (`mixer.update(0)` + `updateMatrixWorld(true)`) for sub-mm contact swaps. */
  public seekExternalClipPose(clipName: string, timeSec: number): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return false;
    }
    this.mountGroup.updateMatrixWorld(true);
    return this.activeInstance.player.seekExternalClipPose(clipName, timeSec);
  }

  /** Returns the live unit-scale actor root for mounting actor-scoped props (`SouthGateKey`, `BeltKeeper`). */
  public getActiveActorRoot(): THREE.Object3D | null {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4' ||
      !this.snapshot.userEnabled
    ) {
      return null;
    }
    return this.activeInstance.root;
  }

  /** True whenever `JumpingJacks` detaches `OdysseusOuterTunic` onto `TunicGroundProp` so belt props hide cleanly as a pair. */
  public isOuterTunicHidden(): boolean {
    if (
      this.disposed ||
      !this.activeInstance ||
      this.activeInstance.kind !== 'explorer-v4'
    ) {
      return false;
    }
    const inst = this.activeInstance;
    if (inst.lastSample?.reviewAction === 'JumpingJacks' && inst.lastSample.staffOnFloor) {
      return true;
    }
    const tunic = inst.root.getObjectByName(ODYSSEUS_EXPLORER_V5_OUTER_TUNIC_NAME);
    if (tunic && (!tunic.visible || tunic.scale.lengthSq() < 0.05)) {
      return true;
    }
    return false;
  }

  public setEnabled(enabled: boolean): void {
    if (this.disposed) return;
    const next = Boolean(enabled);
    setDevGlbSessionUserEnabled(next);
    this.snapshot = {
      ...this.snapshot,
      userEnabled: next,
    };
    if (!next) {
      this.explorerSpeedModelMps = 0;
      if (this.activeInstance?.kind === 'explorer-v4') {
        this.activeInstance.player.cancelReviewAction();
        this.applyV4SunStrength(this.activeInstance.sunRig, 0);
      }
      this.mountGroup.visible = false;
    } else if (this.activeInstance?.kind === 'explorer-v4') {
      hideLegacy(this.options.legacyRoots ?? []);
    }
    this.onRequestRender();
  }

  public setMeasuredPaceEnabled(enabled: boolean): void {
    if (this.disposed) return;
    const next = Boolean(enabled);
    setDevGlbSessionMeasuredPace(next);
    this.snapshot = {
      ...this.snapshot,
      measuredPaceEnabled: next,
    };
    this.onRequestRender();
  }

  public setUniformScale(scale: number): void {
    if (this.disposed) return;
    const nextScale = clampUniformCharacterScale(scale);
    setDevGlbSessionUniformScale(nextScale);
    this.mountGroup.scale.setScalar(nextScale);
    this.snapshot = {
      ...this.snapshot,
      characterScale: nextScale,
    };
    this.onRequestRender();
  }

  public restoreOriginal(clearSession = true): void {
    if (this.disposed) return;
    // Invalidate any in-flight async parseAsync so late completions are discarded cleanly
    this.loadGeneration += 1;
    if (clearSession) {
      clearDevGlbSessionFile();
    }
    this.clearActiveInstance();
    this.mountGroup.scale.setScalar(1.0);
    this.skipNextDistanceSample = true;
    this.legacyWizardDrawAttemptsInV4 = 0;
    this.snapshot = this.createEmptySnapshot();
    this.onRequestRender();
  }

  /**
   * Synchronously mounts an already-parsed session GLB template via `SkeletonUtils.clone`
   * BEFORE the first draw/prewarm of a newly mounted stage (zero async gap, zero legacy flash!).
   * Returns `true` if mounted synchronously, `false` if no parsed template is cached yet.
   */
  public mountFromSessionTemplateIfAvailable(): boolean {
    if (this.disposed) return false;
    const sess = getDevGlbSessionState();
    const asset = sess.cachedAsset;
    if (!sess.sessionActive || !asset?.parsedTemplate) {
      return false;
    }
    return this.mountParsedTemplate(
      asset.fileName,
      asset.fileSizeBytes,
      asset.parsedTemplate,
      {
        sessionScale: sess.characterScale,
        sessionUserEnabled: sess.userEnabled,
        sessionMeasuredOverride: sess.measuredPaceOverride,
      }
    );
  }

  /**
   * Synchronously mounts the permanent bundled `Odysseus-Explorer-v5-rev3.glb` (or verified v4 fallback)
   * template via `SkeletonUtils.clone` BEFORE frame 0 / prewarm whenever already cached in memory
   * (zero repeated network downloads across Great Hall <-> Subject Chamber transitions,
   * zero legacy procedural wizard flash).
   */
  public mountFromBundledTemplateIfAvailable(): boolean {
    if (this.disposed) return false;
    const template = getBundledOdysseusV4TemplateSync();
    if (!template) return false;
    const devOverrideActive = import.meta.env.DEV && isDevGlbSessionActive();
    const sess = getDevGlbSessionState();
    if (devOverrideActive && sess.forceLegacyOriginal) {
      return false;
    }
    return this.mountParsedTemplate(
      getBundledOdysseusActiveFileName(),
      getBundledOdysseusV4ByteLength(),
      template,
      {
        sessionScale: devOverrideActive ? sess.characterScale : 1.0,
        sessionUserEnabled: devOverrideActive ? sess.userEnabled : true,
        sessionMeasuredOverride: devOverrideActive ? sess.measuredPaceOverride : null,
      }
    );
  }

  /**
   * Mounts the in-memory GLB already chosen earlier in this session.
   * Uses the synchronous parsed template when available; falls back to async parse only if
   * a buffer exists without a template.
   */
  public async hydrateFromSession(): Promise<HallGlbRuntimeSnapshot | null> {
    if (this.disposed) return null;
    const sess = getDevGlbSessionState();
    if (!sess.sessionActive || !sess.cachedAsset) {
      return null;
    }
    if (sess.cachedAsset.parsedTemplate) {
      if (!this.activeInstance) {
        this.mountFromSessionTemplateIfAvailable();
      }
      return this.getSnapshot();
    }
    return this.loadFromArrayBuffer(
      sess.cachedAsset.fileName,
      sess.cachedAsset.fileSizeBytes,
      sess.cachedAsset.buffer,
      {
        updateSessionCache: true,
        sessionScale: sess.characterScale,
        sessionUserEnabled: sess.userEnabled,
        sessionMeasuredOverride: sess.measuredPaceOverride,
      }
    );
  }

  private mountParsedTemplate(
    fileName: string,
    fileSizeBytes: number,
    template: ParsedLocalGlbTemplate,
    opts: {
      sessionScale: number;
      sessionUserEnabled: boolean;
      sessionMeasuredOverride: boolean | null;
    }
  ): boolean {
    const { contract } = template;
    const clonedRoot = cloneSkeleton(template.scene);
    prepareDisplayRoot(clonedRoot, this.isSoftwareGl);

    const walkClip = template.animations.find((c) => c.name === 'Walk')!;
    const walkClipDurationSec =
      Number.isFinite(walkClip.duration) && walkClip.duration > 1e-4 ? walkClip.duration : 1.4;

    let nextInstance: ActiveGlbInstance;
    if (contract.isExplorerV5 || contract.isExplorerV4) {
      let player: ExplorerV4Player;
      try {
        player = createExplorerV4(clonedRoot, template.animations);
        if (this.externalClipsCache.length > 0) {
          player.registerExternalClips(this.externalClipsCache);
        }
        if (this.chairRelaxGltfCache) {
          try {
            player.registerExternalClips(bindChairRelaxClips(this.chairRelaxGltfCache, clonedRoot));
          } catch (chairErr) {
            console.warn('[Odysseus] Failed to rebind Odysseus-ChairRelax clips on mount:', chairErr);
          }
        }
      } catch (err) {
        this.reportFailurePreservingLastGood(
          fileName,
          fileSizeBytes,
          opts.sessionScale,
          `Explorer ${contract.isExplorerV5 ? 'v5-rev3' : 'v4'} initialization failed: ${err instanceof Error ? err.message : String(err)}`,
          contract.notes
        );
        return false;
      }

      const sunRig = this.createV4SunRig(clonedRoot);
      const sunStaffNode = clonedRoot.getObjectByName('SunStaff') ?? null;
      const sunStaffMeshes: THREE.Mesh[] = [];
      if (sunStaffNode) {
        sunStaffNode.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.isMesh) sunStaffMeshes.push(mesh);
        });
      }
      const legacyRoots = this.options.legacyRoots ?? [];
      if (opts.sessionUserEnabled) {
        hideLegacy(legacyRoots);
      }

      const wizardDissolveBag = createFreshDissolveBag();
      const staffDissolveBag = createFreshDissolveBag();
      let viewBinding: ExplorerViewBinding | null = null;
      let standaloneStaffOriginals: Map<THREE.Mesh, THREE.Material | THREE.Material[]> | null = null;
      const standaloneStaffClones: THREE.Material[] = [];

      const skipDissolveShadersOnFireTv = getFireTvProfile().isFireTv;
      if (this.options.birdRoot && this.options.setBirdCut) {
        const setBirdCut = this.options.setBirdCut;
        try {
          viewBinding = bindExplorerView({
            avatar: clonedRoot,
            bird: this.options.birdRoot,
            legacy: legacyRoots,
            patch: (material, mesh, target) => {
              if (skipDissolveShadersOnFireTv) return;
              const bag =
                target === 'staff' || isMeshUnderSunStaff(mesh, sunStaffNode)
                  ? staffDissolveBag
                  : wizardDissolveBag;
              applyEmissiveDissolveShader(material, bag, 'explorer-v4');
            },
            setWizardCut: (amountGone, clock) => {
              wizardDissolveBag.uDissolve01.value = amountGone;
              wizardDissolveBag.uDissolveTime.value = clock;
            },
            setStaffOnlyCut: (amountGone, clock) => {
              staffDissolveBag.uDissolve01.value = amountGone;
              staffDissolveBag.uDissolveTime.value = clock;
            },
            setBirdCut,
            setSunStrength: (amountVisible) => {
              this.applyV4SunStrength(sunRig, amountVisible);
            },
          });
        } catch (err) {
          player.dispose();
          this.disposeV4SunRig(sunRig);
          this.reportFailurePreservingLastGood(
            fileName,
            fileSizeBytes,
            opts.sessionScale,
            `Explorer ${contract.isExplorerV5 ? 'v5-rev3' : 'v4'} dissolve view binding failed: ${err instanceof Error ? err.message : String(err)}`,
            contract.notes
          );
          return false;
        }
      } else if (sunStaffNode && !skipDissolveShadersOnFireTv) {
        // Great Hall (no Odie birdRoot): bind dedicated staff-only magical dissolve shader on SunStaff + SunCore
        standaloneStaffOriginals = new Map();
        const staffCloneMap = new Map<string, THREE.Material>();
        sunStaffNode.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh || !mesh.material) return;
          standaloneStaffOriginals!.set(mesh, mesh.material);
          const cloneStaffMat = (src: THREE.Material): THREE.Material => {
            let mat = staffCloneMap.get(src.uuid);
            if (!mat) {
              mat = src.clone();
              staffCloneMap.set(src.uuid, mat);
              standaloneStaffClones.push(mat);
              const pbr = mat as THREE.MeshStandardMaterial;
              if (pbr.isMeshStandardMaterial) {
                applyEmissiveDissolveShader(pbr, staffDissolveBag, 'explorer-v4');
              }
              mat.needsUpdate = true;
            }
            return mat;
          };
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(cloneStaffMat)
            : cloneStaffMat(mesh.material);
        });
      }

      nextInstance = {
        kind: 'explorer-v4',
        root: clonedRoot,
        ownsGeometryAndMaterials: false,
        player,
        viewBinding,
        wizardDissolveBag,
        staffDissolveBag,
        standaloneStaffOriginals,
        standaloneStaffClones,
        sunStaffMeshes,
        currentStaffOnlyDissolve01: 0,
        sunRig,
        walkClipDurationSec,
        walkCycleMeters: contract.walkCycle.walkCycleMeters,
        lastSample: null,
      };
    } else if (contract.isExplorerV3) {
      let player: ExplorerV3Player;
      try {
        player = createExplorerV3(clonedRoot, template.animations);
      } catch (err) {
        this.reportFailurePreservingLastGood(
          fileName,
          fileSizeBytes,
          opts.sessionScale,
          `Explorer v3 initialization failed: ${err instanceof Error ? err.message : String(err)}`,
          contract.notes
        );
        return false;
      }
      nextInstance = {
        kind: 'explorer-v3',
        root: clonedRoot,
        ownsGeometryAndMaterials: false,
        player,
        walkClipDurationSec,
        walkCycleMeters: contract.walkCycle.walkCycleMeters,
        lastSample: null,
      };
    } else {
      const idleClip = template.animations.find((c) => c.name === 'Idle')!;
      const mixer = new THREE.AnimationMixer(clonedRoot);
      mixer.timeScale = 1.0;
      const idleAction = mixer.clipAction(idleClip);
      const walkAction = mixer.clipAction(walkClip);

      idleAction.setLoop(THREE.LoopRepeat, Infinity);
      idleAction.clampWhenFinished = false;
      idleAction.enabled = true;
      idleAction.setEffectiveTimeScale(1.0);
      idleAction.setEffectiveWeight(1.0);
      idleAction.play();

      walkAction.setLoop(THREE.LoopRepeat, Infinity);
      walkAction.clampWhenFinished = false;
      walkAction.enabled = true;
      walkAction.setEffectiveTimeScale(0.0);
      walkAction.setEffectiveWeight(0.0);
      walkAction.play();

      mixer.update(0);
      nextInstance = {
        kind: 'legacy-walk',
        root: clonedRoot,
        ownsGeometryAndMaterials: false,
        mixer,
        idleAction,
        walkAction,
        walkClipDurationSec,
        walkCycleMeters: contract.walkCycle.walkCycleMeters,
      };
    }

    // Cleanly dispose any previous GLB instance before mounting the validated new clone
    this.clearActiveInstance();

    const appliedScale = clampUniformCharacterScale(opts.sessionScale);
    this.mountGroup.scale.setScalar(appliedScale);
    this.mountGroup.add(clonedRoot);
    this.mountGroup.visible = opts.sessionUserEnabled;

    this.activeInstance = nextInstance;
    this.activeTemplate = template;
    this.walkBlendProgress01 = 0;
    this.explorerSpeedModelMps = 0;
    this.pendingTestOnce = null;
    this.skipNextDistanceSample = true;

    if (nextInstance.kind === 'explorer-v4') {
      this.syncV4SunCorePosition(nextInstance);
      if (opts.sessionUserEnabled) {
        hideLegacy(this.options.legacyRoots ?? []);
        if (nextInstance.viewBinding) {
          nextInstance.viewBinding.present(0, 0, true, 0);
        } else {
          nextInstance.staffDissolveBag.uDissolve01.value = 0;
          for (const sm of nextInstance.sunStaffMeshes) {
            sm.castShadow = !this.isSoftwareGl;
          }
          this.applyV4SunStrength(nextInstance.sunRig, 1);
        }
      } else {
        this.applyV4SunStrength(nextInstance.sunRig, 0);
      }
    }

    const measuredPaceEnabled =
      opts.sessionMeasuredOverride !== null
        ? opts.sessionMeasuredOverride
        : contract.walkCycle.defaultMeasuredPace;

    this.snapshot = {
      status: 'loaded',
      fileName,
      fileSizeBytes,
      errorMessage: null,
      errorDetails: [],
      userEnabled: opts.sessionUserEnabled,
      measuredPaceEnabled,
      characterScale: appliedScale,
      activeVisual: opts.sessionUserEnabled ? 'glb' : 'original',
      fallbackReason: opts.sessionUserEnabled ? null : 'user-ab-original',
      isExplorerV5: contract.isExplorerV5,
      isExplorerV4: contract.isExplorerV4,
      isExplorerV3: contract.isExplorerV3,
      gestureRevision: contract.gestureRevision,
      actualGroundSpeedMps: 0,
      actualGroundSpeedModelMps: 0,
      walkTimeScale: 0,
      stepsPerMinute: 0,
      idleWeight01: 1,
      walkWeight01: 0,
      exploreWeight01: 0,
      explorerFast01: 0,
      explorerStride01: 0,
      explorerPhase01: 0,
      activeGesture: null,
      gestureTimeSec: 0,
      gestureWeight01: 0,
      activeReviewAction: null,
      reviewActionTimeSec: 0,
      reviewActionWeight01: 0,
      staffDissolve01: 0,
      staffOnFloor: false,
      availableReviewActions: [...contract.availableReviewActions],
      canTriggerReviewActions: { ...EMPTY_CAN_TRIGGER_REVIEW_ACTIONS },
      staffRaise01: 0,
      transfigureSpread01: 0,
      odie01: 0,
      hatClear: false,
      wideClear: false,
      focusId: null,
      arrivedCount: 0,
      canTestGestures: { ...EMPTY_CAN_TEST_GESTURES },
      legacyWizardDrawAttemptsInV4: this.legacyWizardDrawAttemptsInV4,
      walkCycleMeters: contract.walkCycle.walkCycleMeters,
      walkCycleSource: contract.walkCycle.source,
      walkCycleSourceNode: contract.walkCycle.sourceNodeName,
      walkClipDurationSec,
      totalDistanceModelMeters: 0,
      totalWalkCycles: 0,
      mixerTickCount: 0,
      rawBounds: template.rawBounds,
      skins: template.skins,
      skinnedMeshes: template.skinnedMeshes,
      animations: template.animationDiagnostics,
      rightHandSocket: template.rightHandSocket,
      contract,
    };

    this.onRequestRender();
    return true;
  }

  /**
   * When replacing a file fails while a valid character is already active, keep the last good
   * selection active and report the failure clearly without flashing or reverting to legacy!
   */
  private reportFailurePreservingLastGood(
    failedFileName: string,
    failedFileSizeBytes: number,
    prevScale: number,
    errorMessage: string,
    errorDetails: string[] = [],
    diagnostics?: {
      rawBounds?: RawBoundsSummary;
      skins?: SkinDiagnostic[];
      skinnedMeshes?: SkinnedMeshDiagnostic[];
      animations?: AnimationDiagnostic[];
      rightHandSocket?: RightHandSocketDiagnostic;
      contract?: HallWalkGlbContractReport;
    }
  ): void {
    if (this.activeInstance) {
      // Keep last good selection active; surface concise error message clearly in the panel
      this.snapshot = {
        ...this.snapshot,
        status: 'loaded',
        errorMessage: `Kept "${this.snapshot.fileName}" active — failed to load "${failedFileName}": ${errorMessage}`,
        errorDetails,
      };
      this.onRequestRender();
      return;
    }

    this.clearActiveInstance();
    this.snapshot = {
      ...this.createEmptySnapshot(),
      status: 'error',
      fileName: failedFileName,
      fileSizeBytes: failedFileSizeBytes,
      characterScale: prevScale,
      fallbackReason: 'load-failure',
      errorMessage,
      errorDetails,
      rawBounds: diagnostics?.rawBounds ?? null,
      skins: diagnostics?.skins ?? [],
      skinnedMeshes: diagnostics?.skinnedMeshes ?? [],
      animations: diagnostics?.animations ?? [],
      rightHandSocket: diagnostics?.rightHandSocket ?? null,
      contract: diagnostics?.contract ?? null,
    };
    this.onRequestRender();
  }

  public async loadLocalFile(file: File): Promise<HallGlbRuntimeSnapshot> {
    if (this.disposed) {
      return this.getSnapshot();
    }

    const gen = ++this.loadGeneration;
    const prevScale = this.snapshot.characterScale;
    const hadActiveGood = this.activeInstance !== null;
    if (!hadActiveGood) {
      this.snapshot = {
        ...this.snapshot,
        status: 'loading',
        fileName: file.name,
        fileSizeBytes: file.size,
        errorMessage: null,
        errorDetails: [],
      };
    } else {
      // Keep active character live while parsing replacement
      this.snapshot = {
        ...this.snapshot,
        errorMessage: null,
        errorDetails: [],
      };
    }
    this.onRequestRender();

    let arrayBuffer: ArrayBuffer;
    try {
      arrayBuffer = await file.arrayBuffer();
    } catch (err) {
      if (this.disposed || gen !== this.loadGeneration) return this.getSnapshot();
      this.reportFailurePreservingLastGood(
        file.name,
        file.size,
        prevScale,
        `Could not read local file: ${err instanceof Error ? err.message : String(err)}`
      );
      return this.getSnapshot();
    }

    if (this.disposed || gen !== this.loadGeneration) {
      return this.getSnapshot();
    }

    return this.loadFromArrayBuffer(file.name, file.size, arrayBuffer, {
      updateSessionCache: true,
      existingGen: gen,
      sessionScale: prevScale,
      sessionUserEnabled: true,
      sessionMeasuredOverride: null,
    });
  }

  private async loadFromArrayBuffer(
    fileName: string,
    fileSizeBytes: number,
    sourceBuffer: ArrayBuffer,
    opts: {
      updateSessionCache: boolean;
      existingGen?: number;
      sessionScale: number;
      sessionUserEnabled: boolean;
      sessionMeasuredOverride: boolean | null;
    }
  ): Promise<HallGlbRuntimeSnapshot> {
    if (this.disposed) return this.getSnapshot();
    const gen = opts.existingGen ?? ++this.loadGeneration;
    const prevScale = clampUniformCharacterScale(opts.sessionScale);

    if (opts.existingGen === undefined && !this.activeInstance) {
      this.snapshot = {
        ...this.snapshot,
        status: 'loading',
        fileName,
        fileSizeBytes,
        errorMessage: null,
        errorDetails: [],
      };
      this.onRequestRender();
    }

    // Strict local-only preflight (rejects external buffers/textures, plain .gltf, Meshopt; allows local Draco & KTX2)
    const preflight = inspectGlbArrayBuffer(sourceBuffer, { allowDraco: true, allowKtx2: true });
    if (!preflight.ok) {
      this.reportFailurePreservingLastGood(
        fileName,
        fileSizeBytes,
        prevScale,
        preflight.message,
        preflight.details ?? []
      );
      return this.getSnapshot();
    }

    // Defense-in-depth LoadingManager that blocks any non-local resource URL during parseAsync
    const blockedUrls: string[] = [];
    const manager = new THREE.LoadingManager();
    manager.setURLModifier((url) => {
      if (!isAllowedLocalGltfResourceUrl(url)) {
        blockedUrls.push(url);
        throw new Error(
          `Blocked external GLTF dependency "${url}". Only self-contained local .glb files are permitted.`
        );
      }
      return url;
    });

    // Always parse from a fresh slice so the in-memory session buffer stays immutable
    const parseBuffer = sourceBuffer.slice(0);
    const loader = new GLTFLoader(manager);
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./draco/');
    dracoLoader.setWorkerLimit(1);
    loader.setDRACOLoader(dracoLoader);
    const ktx2Loader = createConfiguredKtx2Loader(undefined, './basis/');
    if (ktx2Loader) {
      loader.setKTX2Loader(ktx2Loader);
    }
    let gltf: GLTF;
    try {
      gltf = await loader.parseAsync(parseBuffer, '');
    } catch (err) {
      if (this.disposed || gen !== this.loadGeneration) return this.getSnapshot();
      const rawMsg = err instanceof Error ? err.message : String(err);
      const isCompressionHint = /DRACO|Meshopt|KTX2|Basis/i.test(rawMsg);
      this.reportFailurePreservingLastGood(
        fileName,
        fileSizeBytes,
        prevScale,
        isCompressionHint
          ? `Unsupported compression in GLB: ${rawMsg}`
          : `Failed to parse local GLB: ${rawMsg}`,
        blockedUrls
      );
      return this.getSnapshot();
    } finally {
      dracoLoader.dispose();
      ktx2Loader?.dispose();
    }

    // Late/superseded async load guard (React Strict Mode, rapid replacement, Restore, or unmount)
    if (this.disposed || gen !== this.loadGeneration) {
      if (gltf.scene) {
        disposeObjectSubtree(gltf.scene);
      }
      return this.getSnapshot();
    }

    // Inspect raw loaded scene & capture `userData.gestureRevision` + `userData.walkCycleMeters` BEFORE wrapping
    const inspected = inspectLoadedGltf(gltf);
    const contract = evaluateHallWalkGlbContract(
      inspected.rawBounds,
      inspected.skins,
      inspected.skinnedMeshes,
      inspected.animations,
      inspected.rightHandSocket,
      {
        fileName,
        userDataWalkCycleMeters: inspected.userDataWalkCycle?.walkCycleMeters ?? null,
        userDataNodeName: inspected.userDataWalkCycle?.nodeName ?? null,
        explorerV3: inspected.explorerV3,
      }
    );

    if (!contract.compatible) {
      disposeObjectSubtree(gltf.scene);
      this.reportFailurePreservingLastGood(
        fileName,
        fileSizeBytes,
        prevScale,
        contract.blockingError ?? 'GLB is incompatible with the dev character test.',
        contract.notes,
        {
          rawBounds: inspected.rawBounds,
          skins: inspected.skins,
          skinnedMeshes: inspected.skinnedMeshes,
          animations: inspected.animations,
          rightHandSocket: inspected.rightHandSocket,
          contract,
        }
      );
      return this.getSnapshot();
    }

    // Apply old v4 UV-seam & texture adjustments ONLY on v4 (keep embedded materials, tangents & vertex colors on v5!)
    if (contract.isExplorerV4 && !contract.isExplorerV5) {
      sanitizeOdysseusV4TemplateScene(gltf.scene);
    }

    // Parse once into an immutable session template so stage switches mount synchronously via SkeletonUtils.clone!
    const template: ParsedLocalGlbTemplate = {
      scene: gltf.scene,
      animations: gltf.animations ?? [],
      rawBounds: inspected.rawBounds,
      skins: inspected.skins,
      skinnedMeshes: inspected.skinnedMeshes,
      animationDiagnostics: inspected.animations,
      rightHandSocket: inspected.rightHandSocket,
      contract,
      dispose: () => {
        disposeObjectSubtree(gltf.scene);
      },
    };

    const mounted = this.mountParsedTemplate(fileName, fileSizeBytes, template, {
      sessionScale: prevScale,
      sessionUserEnabled: opts.sessionUserEnabled,
      sessionMeasuredOverride: opts.sessionMeasuredOverride,
    });

    if (!mounted) {
      template.dispose();
      return this.getSnapshot();
    }

    if (opts.updateSessionCache) {
      setDevGlbSessionAsset(fileName, fileSizeBytes, sourceBuffer, template);
      setDevGlbSessionUniformScale(clampUniformCharacterScale(prevScale));
    }

    return this.getSnapshot();
  }

  /**
   * Advances the active imported GLB character transform and single `AnimationMixer`
   * STRICTLY ONCE per simulation tick (never per render/prewarm pass).
   * Skips advancing when `simDtSec <= 0`.
   */
  public stepSimulationTick(input: HallGlbSimulationTickInput): HallGlbSimulationTickResult {
    if (this.disposed || !this.activeInstance) {
      this.mountGroup.visible = false;
      return {
        showOriginalWizard: true,
        snapshot: this.snapshot,
      };
    }

    const skipDistance = this.skipNextDistanceSample;
    this.skipNextDistanceSample = false;

    // Grounded world transform: exact (wizardX, wizardY, wizardZ) and heading rotation.y = wizardBodyYaw.
    // No 180-degree rotation, no pelvis bob, no procedural bone writes, no root motion.
    this.mountGroup.position.set(input.wizardX, input.wizardY ?? 0, input.wizardZ);
    this.mountGroup.rotation.set(0, input.wizardBodyYaw, 0);

    if (this.activeInstance.kind === 'explorer-v4') {
      return this.stepExplorerV4Tick(this.activeInstance, input, skipDistance);
    }

    if (this.activeInstance.kind === 'explorer-v3') {
      return this.stepExplorerV3Tick(this.activeInstance, input, skipDistance);
    }

    return this.stepLegacyWalkTick(this.activeInstance, input, skipDistance);
  }

  private stepExplorerV4Tick(
    inst: Extract<ActiveGlbInstance, { kind: 'explorer-v4' }>,
    input: HallGlbSimulationTickInput,
    skipDistance: boolean
  ): HallGlbSimulationTickResult {
    // v4 contract: ZERO fallback to legacy procedural wizard once v4 is selected!
    // Only explicit A/B toggle (`userEnabled === false`) or Restore Original hides v4.
    if (!this.snapshot.userEnabled) {
      this.mountGroup.visible = false;
      this.applyV4SunStrength(inst.sunRig, 0);
      this.pendingTestOnce = null;
      this.snapshot = {
        ...this.snapshot,
        activeVisual: 'original',
        fallbackReason: 'user-ab-original',
        canTestGestures: { ...EMPTY_CAN_TEST_GESTURES },
      };
      return {
        showOriginalWizard: true,
        snapshot: this.snapshot,
      };
    }

    const legacyRoots = this.options.legacyRoots ?? [];
    hideLegacy(legacyRoots);

    const onStage = input.onStage ?? true;
    const odie01 = Math.max(0, Math.min(1, Number.isFinite(input.odie01) ? (input.odie01 as number) : 0));
    const effectClockSec =
      Number.isFinite(input.effectClockSec) ? (input.effectClockSec as number) : 0;
    const hatClear = Boolean(input.hatClear);
    const wideClear = Boolean(input.wideClear);
    const steering = Boolean(input.steering);
    const busy = Boolean(input.busy);
    const reducedMotion = Boolean(input.reducedMotion);
    const staffRaise01 = Math.max(
      0,
      Math.min(1, Number.isFinite(input.staffRaise01) ? (input.staffRaise01 as number) : 0)
    );
    const transfigureSpread01 = Math.max(
      0,
      Math.min(
        1,
        Number.isFinite(input.transfigureSpread01) ? (input.transfigureSpread01 as number) : 0
      )
    );

    // Skip paused / zero-dt ticks cleanly without advancing mixer, while keeping view presentation accurate
    if (!Number.isFinite(input.simDtSec) || input.simDtSec <= 0) {
      const staffOnly = inst.currentStaffOnlyDissolve01;
      this.mountGroup.visible = onStage;
      inst.sunRig.lastRaise01 = staffRaise01;
      if (inst.wizardDissolveBag.uEmblemGlow01) {
        inst.wizardDissolveBag.uEmblemGlow01.value = staffRaise01;
      }
      if (inst.staffDissolveBag.uEmblemGlow01) {
        inst.staffDissolveBag.uEmblemGlow01.value = staffRaise01;
      }
      this.syncV4SunCorePosition(inst);
      if (inst.viewBinding) {
        inst.viewBinding.present(odie01, effectClockSec, onStage, staffOnly);
      } else {
        inst.root.visible = onStage;
        inst.staffDissolveBag.uDissolve01.value = staffOnly;
        inst.staffDissolveBag.uDissolveTime.value = effectClockSec;
        const staffCasts = !this.isSoftwareGl && onStage && staffOnly < 0.35;
        for (const sm of inst.sunStaffMeshes) {
          sm.castShadow = staffCasts;
        }
        this.applyV4SunStrength(inst.sunRig, onStage ? 1 - staffOnly : 0);
      }
      this.snapshot = {
        ...this.snapshot,
        activeVisual: 'glb',
        fallbackReason: null,
        hatClear,
        wideClear,
        staffRaise01,
        transfigureSpread01,
        odie01,
      };
      return {
        showOriginalWizard: false,
        snapshot: this.snapshot,
      };
    }

    const unitsPerModelM = this.getEffectiveUnitsPerModelMeter();
    const maxPlausibleWorldDist = Math.max(3.0, 14.0 * input.simDtSec * unitsPerModelM);
    const safeWorldDist =
      skipDistance ||
      !Number.isFinite(input.horizontalWorldDistance) ||
      input.horizontalWorldDistance <= 0 ||
      input.horizontalWorldDistance > maxPlausibleWorldDist
        ? 0
        : input.horizontalWorldDistance;
    const distanceModelM = safeWorldDist / unitsPerModelM;

    const testOnce = this.pendingTestOnce ?? undefined;
    this.pendingTestOnce = null;

    // 1. Pose Odysseus FIRST strictly once per simulation tick
    const sample = inst.player.update({
      dt: input.simDtSec,
      distance: distanceModelM,
      steering,
      busy,
      focus: input.focus,
      arrived: Boolean(input.arrived),
      hatClear,
      wideClear,
      reducedMotion,
      staffRaise01,
      transfigureSpread01,
      testOnce,
      cancelReviewAction: !onStage || odie01 > 0.01,
      courtyardAction: input.courtyardAction ?? null,
      externalAction: input.externalAction ?? null,
    });

    if (sample) {
      inst.lastSample = sample;
    }
    const s = sample ?? inst.lastSample;
    const staffOnlyDissolve01 = s?.staffDissolve01 ?? 0;
    inst.currentStaffOnlyDissolve01 = staffOnlyDissolve01;

    // 2. Refresh world matrices and read the displayed SunCore world position
    inst.sunRig.lastRaise01 = s?.raise ?? staffRaise01;
    if (inst.wizardDissolveBag.uEmblemGlow01) {
      inst.wizardDissolveBag.uEmblemGlow01.value = inst.sunRig.lastRaise01;
    }
    if (inst.staffDissolveBag.uEmblemGlow01) {
      inst.staffDissolveBag.uEmblemGlow01.value = inst.sunRig.lastRaise01;
    }
    this.mountGroup.visible = onStage;
    this.syncV4SunCorePosition(inst);

    // 3. Present Odysseus + Odie complementary dissolve / staff-only dissolve / sun strength AFTER posing
    if (inst.viewBinding) {
      inst.viewBinding.present(odie01, effectClockSec, onStage, staffOnlyDissolve01);
    } else {
      hideLegacy(legacyRoots);
      inst.root.visible = onStage;
      inst.staffDissolveBag.uDissolve01.value = staffOnlyDissolve01;
      inst.staffDissolveBag.uDissolveTime.value = effectClockSec;
      const staffCasts = !this.isSoftwareGl && onStage && staffOnlyDissolve01 < 0.35;
      for (const sm of inst.sunStaffMeshes) {
        sm.castShadow = staffCasts;
      }
      this.applyV4SunStrength(inst.sunRig, onStage ? 1 - staffOnlyDissolve01 : 0);
    }

    const speedModelMps = distanceModelM / input.simDtSec;
    const speedWorldMps = safeWorldDist / input.simDtSec;
    // v4/v5 gait formula: phase += distance / (1.4 + 0.22 * fast)
    const effectiveCycleM = s ? 1.4 + 0.22 * s.fast : 1.4;
    const cyclesAdvanced = distanceModelM / effectiveCycleM;
    const stepsPerMinute = (speedModelMps / effectiveCycleM) * 2 * 60;
    const effectiveRate = speedModelMps / (effectiveCycleM / (s && s.fast > 0.5 ? 0.9 : 1.4));

    const stride = s?.stride ?? 0;
    const fast = s?.fast ?? 0;
    const idleWeight01 = 1 - stride;
    const walkWeight01 = stride * (1 - fast);
    const exploreWeight01 = stride * fast;

    const settledStationary =
      onStage &&
      odie01 < 0.01 &&
      !busy &&
      !steering &&
      !reducedMotion &&
      staffRaise01 < 0.01 &&
      transfigureSpread01 < 0.01 &&
      speedModelMps < 0.012 &&
      stride === 0 &&
      !s?.gesture &&
      !s?.reviewAction;

    const canTestGestures: CanTestGesturesMap = {
      IdleBeard: settledStationary,
      IdleStaff: settledStationary,
      IdleHat: settledStationary && hatClear,
      IdleBack: settledStationary && wideClear,
    };

    const availableSet = new Set(inst.player.availableReviewActions);
    const canTriggerReviewActions: CanTriggerReviewActionsMap = {
      JumpingJacks: settledStationary && wideClear && availableSet.has('JumpingJacks'),
      StaffMartialArts: settledStationary && wideClear && availableSet.has('StaffMartialArts'),
    };

    this.snapshot = {
      ...this.snapshot,
      activeVisual: 'glb',
      fallbackReason: null,
      actualGroundSpeedMps: speedWorldMps,
      actualGroundSpeedModelMps: speedModelMps,
      walkTimeScale: effectiveRate,
      stepsPerMinute,
      idleWeight01,
      walkWeight01,
      exploreWeight01,
      explorerFast01: fast,
      explorerStride01: stride,
      explorerPhase01: s?.phase ?? 0,
      activeGesture: s?.gesture ?? null,
      gestureTimeSec: s?.g ?? 0,
      gestureWeight01: s?.weight ?? 0,
      activeReviewAction: s?.reviewAction ?? null,
      reviewActionTimeSec: s?.reviewActionTime ?? 0,
      reviewActionWeight01: s?.reviewActionWeight ?? 0,
      staffDissolve01: staffOnlyDissolve01,
      staffOnFloor: Boolean(s?.staffOnFloor),
      availableReviewActions: [...inst.player.availableReviewActions],
      canTriggerReviewActions,
      staffRaise01: s?.raise ?? staffRaise01,
      transfigureSpread01: s?.spread ?? transfigureSpread01,
      odie01,
      hatClear,
      wideClear,
      focusId: input.focus?.id ?? null,
      arrivedCount: this.snapshot.arrivedCount + (input.arrived ? 1 : 0),
      canTestGestures,
      legacyWizardDrawAttemptsInV4: this.legacyWizardDrawAttemptsInV4,
      totalDistanceModelMeters: this.snapshot.totalDistanceModelMeters + distanceModelM,
      totalWalkCycles: this.snapshot.totalWalkCycles + cyclesAdvanced,
      mixerTickCount: this.snapshot.mixerTickCount + 1,
    };

    return {
      showOriginalWizard: false,
      snapshot: this.snapshot,
    };
  }

  private stepExplorerV3Tick(
    inst: Extract<ActiveGlbInstance, { kind: 'explorer-v3' }>,
    input: HallGlbSimulationTickInput,
    skipDistance: boolean
  ): HallGlbSimulationTickResult {
    let fallbackReason: HallGlbFallbackReason | null = null;
    if (this.snapshot.status !== 'loaded') {
      fallbackReason = 'load-failure';
    } else if (!this.snapshot.userEnabled) {
      fallbackReason = 'user-ab-original';
    } else if (input.unsupportedGestureActive) {
      fallbackReason = 'unsupported-gesture';
    } else if (input.intentionalSprintActive) {
      fallbackReason = 'running-sprint';
    }

    const showGlb = fallbackReason === null;
    this.mountGroup.visible = showGlb;

    const hatClear = Boolean(input.hatClear);
    const wideClear = Boolean(input.wideClear);
    const steering = Boolean(input.steering);
    const busy = Boolean(input.busy);
    const reducedMotion = Boolean(input.reducedMotion);

    if (!Number.isFinite(input.simDtSec) || input.simDtSec <= 0) {
      this.snapshot = {
        ...this.snapshot,
        activeVisual: showGlb ? 'glb' : 'original',
        fallbackReason,
        hatClear,
        wideClear,
      };
      return {
        showOriginalWizard: !showGlb,
        snapshot: this.snapshot,
      };
    }

    if (!showGlb) {
      this.explorerSpeedModelMps = 0;
      this.pendingTestOnce = null;
      this.snapshot = {
        ...this.snapshot,
        activeVisual: 'original',
        fallbackReason,
        hatClear,
        wideClear,
        canTestGestures: { ...EMPTY_CAN_TEST_GESTURES },
      };
      return {
        showOriginalWizard: true,
        snapshot: this.snapshot,
      };
    }

    const unitsPerModelM = this.getEffectiveUnitsPerModelMeter();
    const maxPlausibleWorldDist = Math.max(3.0, 14.0 * input.simDtSec * unitsPerModelM);
    const safeWorldDist =
      skipDistance ||
      !Number.isFinite(input.horizontalWorldDistance) ||
      input.horizontalWorldDistance <= 0 ||
      input.horizontalWorldDistance > maxPlausibleWorldDist
        ? 0
        : input.horizontalWorldDistance;
    const distanceModelM = safeWorldDist / unitsPerModelM;

    const testOnce = this.pendingTestOnce ?? undefined;
    this.pendingTestOnce = null;

    const sample = inst.player.update({
      dt: input.simDtSec,
      distance: distanceModelM,
      steering,
      busy,
      focus: input.focus,
      arrived: Boolean(input.arrived),
      hatClear,
      wideClear,
      reducedMotion,
      testOnce,
    });

    if (sample) {
      inst.lastSample = sample;
    }
    const s = sample ?? inst.lastSample;

    const speedModelMps = distanceModelM / input.simDtSec;
    const speedWorldMps = safeWorldDist / input.simDtSec;
    const effectiveCycleM = s ? 1.4 + 0.18 * s.fast : 1.4;
    const cyclesAdvanced = distanceModelM / effectiveCycleM;
    const stepsPerMinute = (speedModelMps / effectiveCycleM) * 2 * 60;
    const effectiveRate = speedModelMps / (effectiveCycleM / (s && s.fast > 0.5 ? 1.04 : 1.4));

    const stride = s?.stride ?? 0;
    const fast = s?.fast ?? 0;
    const idleWeight01 = 1 - stride;
    const walkWeight01 = stride * (1 - fast);
    const exploreWeight01 = stride * fast;

    const settledStationary =
      showGlb &&
      !busy &&
      !steering &&
      !reducedMotion &&
      speedModelMps < 0.022 &&
      stride === 0 &&
      !s?.gesture;

    const canTestGestures: CanTestGesturesMap = {
      IdleBeard: settledStationary,
      IdleStaff: settledStationary,
      IdleHat: settledStationary && hatClear,
      IdleBack: settledStationary && wideClear,
    };

    this.snapshot = {
      ...this.snapshot,
      activeVisual: 'glb',
      fallbackReason: null,
      actualGroundSpeedMps: speedWorldMps,
      actualGroundSpeedModelMps: speedModelMps,
      walkTimeScale: effectiveRate,
      stepsPerMinute,
      idleWeight01,
      walkWeight01,
      exploreWeight01,
      explorerFast01: fast,
      explorerStride01: stride,
      explorerPhase01: s?.phase ?? 0,
      activeGesture: s?.gesture ?? null,
      gestureTimeSec: s?.g ?? 0,
      gestureWeight01: s?.weight ?? 0,
      hatClear,
      wideClear,
      focusId: input.focus?.id ?? null,
      arrivedCount: this.snapshot.arrivedCount + (input.arrived ? 1 : 0),
      canTestGestures,
      totalDistanceModelMeters: this.snapshot.totalDistanceModelMeters + distanceModelM,
      totalWalkCycles: this.snapshot.totalWalkCycles + cyclesAdvanced,
      mixerTickCount: this.snapshot.mixerTickCount + 1,
    };

    return {
      showOriginalWizard: false,
      snapshot: this.snapshot,
    };
  }

  private stepLegacyWalkTick(
    inst: Extract<ActiveGlbInstance, { kind: 'legacy-walk' }>,
    input: HallGlbSimulationTickInput,
    skipDistance: boolean
  ): HallGlbSimulationTickResult {
    const effectiveUniformScale = this.mountGroup.scale.x;
    const locomotion = computeHallGlbLocomotionState({
      horizontalWorldDistance: input.horizontalWorldDistance,
      dtSec: input.simDtSec,
      prevWalkBlendProgress01: this.walkBlendProgress01,
      effectiveUniformScale,
      walkClipDurationSec: inst.walkClipDurationSec,
      walkCycleMeters: inst.walkCycleMeters,
      worldUnitsPerMeter: HALL_WORLD_UNITS_PER_METER,
      intentionalSprintActive: input.intentionalSprintActive,
      intentionalSprintBlend01: input.intentionalSprintBlend01,
      autoGlideActive: input.autoGlideActive,
      portalCrossingActive: input.portalCrossingActive,
      unsupportedGestureActive: Boolean(input.unsupportedGestureActive),
      userForcedOriginal: !this.snapshot.userEnabled,
      loadFailed: this.snapshot.status !== 'loaded',
      skipDistanceThisTick: skipDistance,
    });

    const showGlb = locomotion.activeVisual === 'glb';
    this.mountGroup.visible = showGlb;

    if (locomotion.skipTick) {
      this.snapshot = {
        ...this.snapshot,
        activeVisual: locomotion.activeVisual,
        fallbackReason: locomotion.fallbackReason,
      };
      return {
        showOriginalWizard: !showGlb,
        snapshot: this.snapshot,
      };
    }

    this.walkBlendProgress01 = locomotion.walkBlendProgress01;

    let nextMixerTickCount = this.snapshot.mixerTickCount;
    let nextTotalDist = this.snapshot.totalDistanceModelMeters;
    let nextTotalCycles = this.snapshot.totalWalkCycles;

    if (showGlb) {
      const { mixer, idleAction, walkAction } = inst;
      mixer.timeScale = 1.0;

      idleAction.enabled = true;
      idleAction.setEffectiveWeight(locomotion.idleWeight01);
      idleAction.setEffectiveTimeScale(1.0);

      walkAction.enabled = true;
      walkAction.setEffectiveWeight(locomotion.walkWeight01);
      walkAction.setEffectiveTimeScale(locomotion.walkTimeScale);

      mixer.update(input.simDtSec);
      nextMixerTickCount += 1;
      nextTotalDist += locomotion.distanceInModelMeters;
      nextTotalCycles += locomotion.cyclesAdvanced;
    }

    this.snapshot = {
      ...this.snapshot,
      activeVisual: locomotion.activeVisual,
      fallbackReason: locomotion.fallbackReason,
      actualGroundSpeedMps: locomotion.actualGroundSpeedWorldMps,
      actualGroundSpeedModelMps: locomotion.actualGroundSpeedModelMps,
      walkTimeScale: locomotion.walkTimeScale,
      stepsPerMinute: locomotion.stepsPerMinute,
      idleWeight01: locomotion.idleWeight01,
      walkWeight01: locomotion.walkWeight01,
      exploreWeight01: 0,
      explorerFast01: 0,
      explorerStride01: locomotion.walkWeight01,
      totalDistanceModelMeters: nextTotalDist,
      totalWalkCycles: nextTotalCycles,
      mixerTickCount: nextMixerTickCount,
    };

    return {
      showOriginalWizard: !showGlb,
      snapshot: this.snapshot,
    };
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.loadGeneration += 1;
    this.clearActiveInstance();
    if (this.mountGroup.parent === this.scene) {
      this.scene.remove(this.mountGroup);
    }
  }
}

export interface BundledOdysseusReleaseReport {
  activeRelease: 'v5-rev4' | 'v5-mobile' | 'fire-tv-lite' | 'v4-fallback' | null;
  requestedV5Path: string | null;
  activeUrl: string | null;
  activeFileName: string | null;
  servedByteLength: number;
  servedSha256: string | null;
  v5StoppedPath: string | null;
  v5StopReason: string | null;
}

export interface FetchedGlbHttpPayload {
  buffer: ArrayBuffer;
  status: number;
  ok: boolean;
  contentType: string | null;
}

export async function parseBundledExplorerTemplateFromBuffer(
  fileName: string,
  sourceBuffer: ArrayBuffer,
  expectedRevision: 4 | 5
): Promise<ParsedLocalGlbTemplate> {
  const blockedUrls: string[] = [];
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) => {
    if (!isAllowedLocalGltfResourceUrl(url)) {
      blockedUrls.push(url);
      throw new Error(
        `Blocked external GLTF dependency "${url}". Only self-contained .glb files are permitted.`
      );
    }
    return url;
  });

  const loader = new GLTFLoader(manager);
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./draco/');
  dracoLoader.setWorkerLimit(1);
  loader.setDRACOLoader(dracoLoader);
  const ktx2Loader = createConfiguredKtx2Loader(undefined, './basis/');
  if (ktx2Loader) {
    loader.setKTX2Loader(ktx2Loader);
  }
  let gltf: GLTF;
  try {
    gltf = await withTimeout(
      loader.parseAsync(sourceBuffer, ''),
      ODYSSEUS_V4_PARSE_TIMEOUT_MS,
      `Timed out preparing ${fileName}. Please tap Retry to try again.`
    );
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    const wrapped = new Error(`Failed to parse ${fileName}: ${rawMsg}`) as Error & {
      details?: string[];
    };
    wrapped.details = blockedUrls;
    throw wrapped;
  } finally {
    dracoLoader.dispose();
    ktx2Loader?.dispose();
  }

  if (
    fileName === APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME ||
    fileName === APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME
  ) {
    synthesizeFireTvLiteMorphStubs(gltf, expectedRevision);
  }

  const inspected = inspectLoadedGltf(gltf);
  const contract = evaluateHallWalkGlbContract(
    inspected.rawBounds,
    inspected.skins,
    inspected.skinnedMeshes,
    inspected.animations,
    inspected.rightHandSocket,
    {
      fileName,
      userDataWalkCycleMeters: inspected.userDataWalkCycle?.walkCycleMeters ?? null,
      userDataNodeName: inspected.userDataWalkCycle?.nodeName ?? null,
      explorerV3: inspected.explorerV3,
    }
  );

  const matchesExpectedRev =
    expectedRevision === 5
      ? contract.isExplorerV5
      : contract.isExplorerV4 && !contract.isExplorerV5;

  if (!contract.compatible || !matchesExpectedRev) {
    disposeObjectSubtree(gltf.scene);
    const reason =
      contract.blockingError ??
      `Bundled ${fileName} did not match the approved Odysseus v${expectedRevision} contract (gestureRevision=${String(
        contract.gestureRevision
      )}).`;
    const err = new Error(reason) as Error & { details?: string[] };
    err.details = contract.notes;
    throw err;
  }

  // Keep embedded materials, tangents, and vertex colors pure on v5, v5 Mobile & Fire TV Lite; run v4 seam sanitizer only on v4 fallback!
  if (
    contract.isExplorerV4 &&
    !contract.isExplorerV5 &&
    fileName !== APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME &&
    fileName !== APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME
  ) {
    sanitizeOdysseusV4TemplateScene(gltf.scene);
  }
  downscaleTemplateTexturesForFireTv(gltf.scene);

  return {
    scene: gltf.scene,
    animations: gltf.animations ?? [],
    rawBounds: inspected.rawBounds,
    skins: inspected.skins,
    skinnedMeshes: inspected.skinnedMeshes,
    animationDiagnostics: inspected.animations,
    rightHandSocket: inspected.rightHandSocket,
    contract,
    dispose: () => {
      disposeObjectSubtree(gltf.scene);
    },
  };
}

let cachedBundledByteLength = 0;
let cachedBundledReleaseReport: BundledOdysseusReleaseReport = {
  activeRelease: null,
  requestedV5Path: null,
  activeUrl: null,
  activeFileName: null,
  servedByteLength: 0,
  servedSha256: null,
  v5StoppedPath: null,
  v5StopReason: null,
};

function deriveV4FallbackUrl(primaryUrl: string): string {
  if (primaryUrl.includes(APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME)) {
    return primaryUrl.replace(
      APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
      APPROVED_ODYSSEUS_V4_FILE_NAME
    );
  }
  if (primaryUrl.includes(APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME)) {
    return primaryUrl.replace(
      APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
      APPROVED_ODYSSEUS_V4_FILE_NAME
    );
  }
  if (primaryUrl.includes(APPROVED_ODYSSEUS_V5_FILE_NAME)) {
    return primaryUrl.replace(APPROVED_ODYSSEUS_V5_FILE_NAME, APPROVED_ODYSSEUS_V4_FILE_NAME);
  }
  return `./${ODYSSEUS_V4_ASSET_REL_PATH}`;
}

async function fetchBundledGlbArrayBufferWithTimeout(
  url: string,
  fileLabel: string,
  bypassHttpCache: boolean
): Promise<FetchedGlbHttpPayload> {
  if (!bypassHttpCache) {
    const cachedPrefetch = prefetchedGlbPayloadByUrl.get(url);
    if (cachedPrefetch) {
      prefetchedGlbPayloadByUrl.delete(url);
      return cachedPrefetch;
    }
  }

  const abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const fetchInit: RequestInit = {
    ...(bypassHttpCache ? { cache: 'no-store' } : {}),
    ...(abortController ? { signal: abortController.signal } : {}),
  };

  const downloadPromise = (async () => {
    let response: Response;
    try {
      response = await fetch(url, fetchInit);
    } catch (netErr) {
      const msg = netErr instanceof Error ? netErr.message : String(netErr);
      const err = new Error(`Network error loading ${fileLabel} at ${url}: ${msg}`) as Error & {
        transient?: boolean;
      };
      err.transient = true;
      throw err;
    }

    let buffer: ArrayBuffer;
    try {
      buffer = await response.arrayBuffer();
    } catch (readErr) {
      const msg = readErr instanceof Error ? readErr.message : String(readErr);
      const err = new Error(
        `Interrupted download for ${fileLabel} at ${url}: ${msg}`
      ) as Error & { transient?: boolean };
      err.transient = true;
      throw err;
    }

    return {
      buffer,
      status: response.status,
      ok: response.ok,
      contentType: response.headers.get('content-type'),
    };
  })();

  return withTimeout(
    downloadPromise,
    ODYSSEUS_V4_FETCH_TIMEOUT_MS,
    `Connection timed out while loading ${fileLabel}. Check your signal and tap Retry.`,
    () => abortController?.abort()
  );
}

const prefetchedGlbPayloadByUrl = new Map<string, Promise<FetchedGlbHttpPayload>>();

/**
 * Background HTTP raw-bytes prefetch (`~17.9 MB ArrayBuffer` only — ZERO WebGL context,
 * ZERO GLTFLoader parse, ZERO ImageBitmap texture decode!) so the 55-second intro film on Fire TV
 * downloads Odysseus over Wi-Fi while playing without touching GPU/MediaCodec memory.
 */
export function prefetchBundledOdysseusBytes(url: string): void {
  if (!url || typeof fetch === 'undefined') return;
  if (bundledOdysseusV4Controller.getReadyValueSync()) return;
  if (prefetchedGlbPayloadByUrl.has(url)) return;

  const p = fetch(url)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const buffer = await response.arrayBuffer();
      return {
        buffer,
        status: response.status,
        ok: response.ok,
        contentType: response.headers.get('content-type'),
      };
    })
    .catch((err) => {
      prefetchedGlbPayloadByUrl.delete(url);
      throw err;
    });

  // Attach quiet rejection handler so background network hiccups never emit unhandledrejection
  void p.catch(() => {});
  prefetchedGlbPayloadByUrl.set(url, p);
}

/**
 * Pure, testable loader pipeline that:
 *   1. Fetches `v5Url` (`Odysseus-Explorer-v5-rev3.glb`) and verifies the served HTTP response
 *      (exact `17913464` bytes + SHA-256 `75ea77e830289bab43e489d5be97a5170a613d100f49900337f6de5716392b54`)
 *      and `gestureRevision === 5` contract.
 *   2. If missing or incorrect, STOPS the v5 install, reports the exact `v5Url` path, and
 *      automatically falls back to the verified `Odysseus-Explorer-v4.glb` (`14,375,112` bytes,
 *      SHA-256 `37e2b8fedf60f8a62934fc1767a3ca52f871b4369201d63caf1c322fb216ed6c`).
 */
export async function loadBundledOdysseusWithFallback<TTemplate>(params: {
  v5Url: string;
  v4FallbackUrl: string;
  forceReload: boolean;
  fetcher: (url: string, fileLabel: string, bypassCache: boolean) => Promise<FetchedGlbHttpPayload>;
  parser: (
    fileName: string,
    buffer: ArrayBuffer,
    expectedRevision: 4 | 5
  ) => Promise<TTemplate>;
  onReportPathStopped?: (stoppedPath: string, reason: string) => void;
}): Promise<{ template: TTemplate; report: BundledOdysseusReleaseReport }> {
  const { v5Url, v4FallbackUrl, forceReload, fetcher, parser, onReportPathStopped } = params;

  const isFireTvLiteRequest = v5Url.includes(APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME);
  const isMobileV5Request = v5Url.includes(APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME);
  const isDirectV4Request =
    v5Url.includes(APPROVED_ODYSSEUS_V4_FILE_NAME) &&
    !v5Url.includes(APPROVED_ODYSSEUS_V5_FILE_NAME) &&
    !isFireTvLiteRequest &&
    !isMobileV5Request;

  let v5StoppedPath: string | null = null;
  let v5StopReason: string | null = null;

  if (isFireTvLiteRequest) {
    try {
      const fetchedLite = forceReload
        ? await fetcher(v5Url, APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME, true)
        : await runWithSingleSilentRetry(({ isRetry }) =>
            fetcher(v5Url, APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME, isRetry)
          );

      const verifiedLite = await verifyServedOdysseusReleasePayload(
        fetchedLite.buffer,
        {
          status: fetchedLite.status,
          ok: fetchedLite.ok,
          contentType: fetchedLite.contentType,
          url: v5Url,
          fileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
        },
        {
          fileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
          byteLength: APPROVED_ODYSSEUS_FIRE_TV_LITE_BYTE_LENGTH,
          sha256: APPROVED_ODYSSEUS_FIRE_TV_LITE_SHA256,
        }
      );

      if (!verifiedLite.ok) {
        const err = new Error(verifiedLite.message) as Error & { details?: string[] };
        err.details = verifiedLite.details;
        throw err;
      }

      const template = await parser(APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME, fetchedLite.buffer, 4);
      return {
        template,
        report: {
          activeRelease: 'fire-tv-lite',
          requestedV5Path: v5Url,
          activeUrl: v5Url,
          activeFileName: APPROVED_ODYSSEUS_FIRE_TV_LITE_FILE_NAME,
          servedByteLength: verifiedLite.byteLength,
          servedSha256: verifiedLite.sha256,
          v5StoppedPath: null,
          v5StopReason: null,
        },
      };
    } catch (liteErr) {
      v5StoppedPath = v5Url;
      v5StopReason = liteErr instanceof Error ? liteErr.message : String(liteErr);
      onReportPathStopped?.(v5StoppedPath, v5StopReason);
    }
  } else if (isMobileV5Request) {
    try {
      const fetchedMob = forceReload
        ? await fetcher(v5Url, APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME, true)
        : await runWithSingleSilentRetry(({ isRetry }) =>
            fetcher(v5Url, APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME, isRetry)
          );

      const verifiedMob = await verifyServedOdysseusReleasePayload(
        fetchedMob.buffer,
        {
          status: fetchedMob.status,
          ok: fetchedMob.ok,
          contentType: fetchedMob.contentType,
          url: v5Url,
          fileName: APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
          allowDraco: true,
          allowKtx2: true,
        },
        {
          fileName: APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
          byteLength: APPROVED_ODYSSEUS_MOBILE_V5_BYTE_LENGTH,
          sha256: APPROVED_ODYSSEUS_MOBILE_V5_SHA256,
        }
      );

      if (!verifiedMob.ok) {
        const err = new Error(verifiedMob.message) as Error & { details?: string[] };
        err.details = verifiedMob.details;
        throw err;
      }

      const template = await parser(APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME, fetchedMob.buffer, 5);
      return {
        template,
        report: {
          activeRelease: 'v5-mobile',
          requestedV5Path: v5Url,
          activeUrl: v5Url,
          activeFileName: APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME,
          servedByteLength: verifiedMob.byteLength,
          servedSha256: verifiedMob.sha256,
          v5StoppedPath: null,
          v5StopReason: null,
        },
      };
    } catch (mobErr) {
      v5StoppedPath = v5Url;
      v5StopReason = mobErr instanceof Error ? mobErr.message : String(mobErr);
      onReportPathStopped?.(v5StoppedPath, v5StopReason);
    }
  }

  if (!isFireTvLiteRequest && !isDirectV4Request) {
    const fullV5Url = isMobileV5Request
      ? v5Url.replace(APPROVED_ODYSSEUS_MOBILE_V5_FILE_NAME, APPROVED_ODYSSEUS_V5_FILE_NAME)
      : v5Url;
    try {
      const fetchedV5 = forceReload
        ? await fetcher(fullV5Url, APPROVED_ODYSSEUS_V5_FILE_NAME, true)
        : await runWithSingleSilentRetry(({ isRetry }) =>
            fetcher(fullV5Url, APPROVED_ODYSSEUS_V5_FILE_NAME, isRetry)
          );

      const verifiedV5 = await verifyServedOdysseusReleasePayload(
        fetchedV5.buffer,
        {
          status: fetchedV5.status,
          ok: fetchedV5.ok,
          contentType: fetchedV5.contentType,
          url: fullV5Url,
          fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
        },
        {
          fileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
          byteLength: APPROVED_ODYSSEUS_V5_BYTE_LENGTH,
          sha256: APPROVED_ODYSSEUS_V5_SHA256,
        }
      );

      if (!verifiedV5.ok) {
        const err = new Error(verifiedV5.message) as Error & { details?: string[] };
        err.details = verifiedV5.details;
        throw err;
      }

      const template = await parser(APPROVED_ODYSSEUS_V5_FILE_NAME, fetchedV5.buffer, 5);
      return {
        template,
        report: {
          activeRelease: 'v5-rev4',
          requestedV5Path: v5Url,
          activeUrl: fullV5Url,
          activeFileName: APPROVED_ODYSSEUS_V5_FILE_NAME,
          servedByteLength: verifiedV5.byteLength,
          servedSha256: verifiedV5.sha256,
          v5StoppedPath,
          v5StopReason,
        },
      };
    } catch (v5Err) {
      v5StoppedPath = fullV5Url;
      v5StopReason = v5Err instanceof Error ? v5Err.message : String(v5Err);
      onReportPathStopped?.(v5StoppedPath, v5StopReason);
    }
  }

  // Fallback (or explicit v4 request): load & strictly verify Odysseus-Explorer-v4.glb
  const targetV4Url = isDirectV4Request ? v5Url : v4FallbackUrl;
  const fetchedV4 = forceReload
    ? await fetcher(targetV4Url, APPROVED_ODYSSEUS_V4_FILE_NAME, true)
    : await runWithSingleSilentRetry(({ isRetry }) =>
        fetcher(targetV4Url, APPROVED_ODYSSEUS_V4_FILE_NAME, isRetry)
      );

  const verifiedV4 = await verifyServedOdysseusReleasePayload(
    fetchedV4.buffer,
    {
      status: fetchedV4.status,
      ok: fetchedV4.ok,
      contentType: fetchedV4.contentType,
      url: targetV4Url,
      fileName: APPROVED_ODYSSEUS_V4_FILE_NAME,
    },
    {
      fileName: APPROVED_ODYSSEUS_V4_FILE_NAME,
      byteLength: APPROVED_ODYSSEUS_V4_BYTE_LENGTH,
      sha256: APPROVED_ODYSSEUS_V4_SHA256,
    }
  );

  if (!verifiedV4.ok) {
    const baseMsg = v5StopReason
      ? `Stopped v5 install at ${v5StoppedPath} (${v5StopReason}), and v4 fallback failed: ${verifiedV4.message}`
      : verifiedV4.message;
    const err = new Error(baseMsg) as Error & { details?: string[] };
    err.details = verifiedV4.details;
    throw err;
  }

  const template = await parser(APPROVED_ODYSSEUS_V4_FILE_NAME, fetchedV4.buffer, 4);
  return {
    template,
    report: {
      activeRelease: 'v4-fallback',
      requestedV5Path: isDirectV4Request ? null : v5Url,
      activeUrl: targetV4Url,
      activeFileName: APPROVED_ODYSSEUS_V4_FILE_NAME,
      servedByteLength: verifiedV4.byteLength,
      servedSha256: verifiedV4.sha256,
      v5StoppedPath,
      v5StopReason,
    },
  };
}

const bundledOdysseusV4Controller = createSingleFlightAssetController<ParsedLocalGlbTemplate>(
  async (url, { forceReload }) => {
    const primaryV5Url = url || `./${ODYSSEUS_V5_ASSET_REL_PATH}`;
    const fallbackV4Url = deriveV4FallbackUrl(primaryV5Url);
    const { template, report } = await loadBundledOdysseusWithFallback({
      v5Url: primaryV5Url,
      v4FallbackUrl: fallbackV4Url,
      forceReload,
      fetcher: fetchBundledGlbArrayBufferWithTimeout,
      parser: parseBundledExplorerTemplateFromBuffer,
      onReportPathStopped: (stoppedPath, reason) => {
        console.error(
          `[Odysseus v5] Stopped v5 install for path "${stoppedPath}": ${reason}. Falling back to verified ${APPROVED_ODYSSEUS_V4_FILE_NAME} at "${fallbackV4Url}".`
        );
      },
    });
    cachedBundledByteLength = report.servedByteLength;
    cachedBundledReleaseReport = report;
    return template;
  },
  (tpl) => {
    try {
      tpl.dispose();
    } catch {
      // Ignore teardown errors
    }
  }
);

export function getBundledOdysseusReleaseReport(): Readonly<BundledOdysseusReleaseReport> {
  return cachedBundledReleaseReport;
}

export function getBundledOdysseusActiveFileName(): string {
  return cachedBundledReleaseReport.activeFileName ?? APPROVED_ODYSSEUS_V5_FILE_NAME;
}

export function getBundledOdysseusV4State(): Readonly<BundledAssetLoadState> {
  return bundledOdysseusV4Controller.getState();
}

export function getBundledOdysseusV4ByteLength(): number {
  return cachedBundledByteLength;
}

export function getBundledOdysseusV4TemplateSync(): ParsedLocalGlbTemplate | null {
  return bundledOdysseusV4Controller.getReadyValueSync();
}

export function ensureBundledOdysseusV4Loaded(
  url: string,
  options?: { forceReload?: boolean }
): Promise<ParsedLocalGlbTemplate> {
  return bundledOdysseusV4Controller.ensureLoaded(url, options);
}

export function retryBundledOdysseusV4Load(url: string): Promise<ParsedLocalGlbTemplate> {
  return bundledOdysseusV4Controller.retry(url);
}

export function subscribeBundledOdysseusV4(listener: () => void): () => void {
  return bundledOdysseusV4Controller.subscribe(listener);
}

