/**
 * Pure, DOM-free GLB inspection, strict local-dependency validation, camera framing math,
 * and `odysseus-test.glb` contract checks for the development-only local GLB animation preview.
 */

export const ODYSSEUS_TEST_FILENAME = 'odysseus-test.glb';
export const ODYSSEUS_EXPECTED_JOINT_COUNT = 14;
export const ODYSSEUS_EXPECTED_CLIPS = [
  'Idle',
  'Walk',
  'Jog',
  'Sprint',
  'StaffConjure',
  'TransfigureSpread',
] as const;

export type CameraPreset = 'front' | 'side' | 'rear';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface RawBoundsSummary {
  min: Vec3Tuple;
  max: Vec3Tuple;
  size: Vec3Tuple;
  center: Vec3Tuple;
  isEmpty: boolean;
}

export interface SkinDiagnostic {
  skinIndex: number;
  jointCount: number;
  meshNames: string[];
  jointNames: string[];
}

export interface SkinnedMeshDiagnostic {
  name: string;
  jointCount: number;
  vertexCount: number;
  triangleCount: number;
}

export interface AnimationDiagnostic {
  index: number;
  name: string;
  durationSec: number;
  trackCount: number;
}

export interface RightHandSocketDiagnostic {
  present: boolean;
  nodeName: string | null;
  parentName: string | null;
  worldPosition: Vec3Tuple | null;
}

export interface GlbPreflightSuccess {
  ok: true;
  generator: string | null;
  assetVersion: string;
  extensionsUsed: string[];
  extensionsRequired: string[];
  declaredSkinCount: number;
  declaredAnimationCount: number;
  declaredBufferCount: number;
  declaredImageCount: number;
}

export interface GlbPreflightFailure {
  ok: false;
  code:
    | 'empty-file'
    | 'not-glb'
    | 'unsupported-version'
    | 'corrupt-glb'
    | 'external-dependency'
    | 'unsupported-compression'
    | 'unsupported-extension';
  message: string;
  details?: string[];
}

export type GlbPreflightResult = GlbPreflightSuccess | GlbPreflightFailure;

export interface CameraPresetPose {
  position: Vec3Tuple;
  target: Vec3Tuple;
  distance: number;
  minDistance: number;
  maxDistance: number;
  near: number;
  far: number;
}

export interface OdysseusTestCheckReport {
  isOdysseusTestFile: boolean;
  expectedJointCount: number;
  actualJointCounts: number[];
  jointsMatch: boolean;
  expectedClips: readonly string[];
  presentExpectedClips: string[];
  missingExpectedClips: string[];
  extraClips: string[];
  clipsMatch: boolean;
  rightHandSocketPresent: boolean;
}

const GLB_MAGIC = 0x46546c67; // 'glTF' in little-endian
const GLB_CHUNK_JSON = 0x4e4f534a; // 'JSON' in little-endian

const UNSUPPORTED_COMPRESSION_EXTENSIONS: Record<string, string> = {
  KHR_draco_mesh_compression:
    'Draco mesh compression (KHR_draco_mesh_compression) requires an external Draco decoder, which is not enabled in this local-only preview. Re-export the .glb without Draco compression.',
  EXT_meshopt_compression:
    'Meshopt compression (EXT_meshopt_compression) requires an external Meshopt decoder, which is not enabled in this local-only preview. Re-export the .glb without Meshopt compression.',
  KHR_texture_basisu:
    'KTX2 / Basis Universal texture compression (KHR_texture_basisu) requires an external Basis transcoder, which is not enabled in this local-only preview. Re-export with embedded PNG/JPEG/WebP textures.',
};

const SUPPORTED_BUILTIN_EXTENSIONS = new Set<string>([
  'KHR_materials_unlit',
  'KHR_materials_pbrSpecularGlossiness',
  'KHR_materials_clearcoat',
  'KHR_materials_ior',
  'KHR_materials_iridescence',
  'KHR_materials_sheen',
  'KHR_materials_specular',
  'KHR_materials_transmission',
  'KHR_materials_volume',
  'KHR_materials_emissive_strength',
  'KHR_materials_anisotropy',
  'KHR_materials_dispersion',
  'KHR_materials_variants',
  'KHR_texture_transform',
  'KHR_lights_punctual',
  'KHR_mesh_quantization',
  'EXT_mesh_gpu_instancing',
  'EXT_texture_webp',
  'EXT_texture_avif',
]);

function isDataUri(uri: string): boolean {
  return /^data:/i.test(uri.trim());
}

/**
 * Runtime URL validator used by `THREE.LoadingManager.setURLModifier` as defense-in-depth.
 * Allows only in-memory `blob:` URLs (created internally by Three.js `GLTFLoader` from embedded
 * BIN chunk textures) and embedded `data:` URIs. Rejects every network or relative file URL.
 */
export function isAllowedLocalGltfResourceUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return /^blob:/i.test(trimmed) || /^data:/i.test(trimmed);
}

export interface InspectGlbOptions {
  /** Allow `KHR_draco_mesh_compression` when the caller configures a local `DRACOLoader` (e.g., `./draco/`). */
  allowDraco?: boolean;
  /** Allow `KHR_texture_basisu` (KTX2) when the caller configures a local `KTX2Loader` (e.g., `./basis/`). */
  allowKtx2?: boolean;
}

/**
 * Inspects a local `.glb` `ArrayBuffer` BEFORE passing it to `GLTFLoader.parseAsync`.
 * Strictly enforces:
 *   1. Valid glTF 2.0 binary container (`glTF` magic + JSON chunk).
 *   2. Zero external dependencies (`buffers[].uri` and `images[].uri` must be omitted or `data:` URIs).
 *   3. Clear error reporting for unsupported compression (`Draco` unless `options.allowDraco`, `Meshopt`,
 *      `BasisU/KTX2` unless `options.allowKtx2`) and unsupported `extensionsRequired`.
 */
export function inspectGlbArrayBuffer(
  buffer: ArrayBuffer,
  options?: InspectGlbOptions
): GlbPreflightResult {
  if (!buffer || buffer.byteLength === 0) {
    return {
      ok: false,
      code: 'empty-file',
      message: 'The selected file is empty (0 bytes). Choose a valid self-contained .glb file.',
    };
  }

  if (buffer.byteLength < 20) {
    return {
      ok: false,
      code: 'not-glb',
      message: 'File is too small to be a binary glTF (.glb) container.',
    };
  }

  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  if (magic !== GLB_MAGIC) {
    // Check if the user selected a JSON .gltf text file instead of a binary .glb
    const firstNonWs = (() => {
      const bytes = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 64));
      for (let i = 0; i < bytes.length; i++) {
        const ch = bytes[i];
        if (ch !== 0x20 && ch !== 0x09 && ch !== 0x0a && ch !== 0x0d && ch !== 0xef && ch !== 0xbb && ch !== 0xbf) {
          return ch;
        }
      }
      return 0;
    })();
    if (firstNonWs === 0x7b /* '{' */) {
      return {
        ok: false,
        code: 'not-glb',
        message:
          'Plain-text .gltf JSON files are not supported because they can reference external files. Export a self-contained binary .glb instead.',
      };
    }
    return {
      ok: false,
      code: 'not-glb',
      message: 'Selected file is not a valid binary glTF 2.0 (.glb) file (missing "glTF" header).',
    };
  }

  const version = view.getUint32(4, true);
  if (version !== 2) {
    return {
      ok: false,
      code: 'unsupported-version',
      message: `Unsupported glTF binary version ${version}. Only glTF 2.0 (.glb) files are supported.`,
    };
  }

  const declaredLength = view.getUint32(8, true);
  if (declaredLength > buffer.byteLength) {
    return {
      ok: false,
      code: 'corrupt-glb',
      message: `GLB file appears truncated (header declares ${declaredLength} bytes, file has ${buffer.byteLength} bytes).`,
    };
  }

  const jsonChunkLength = view.getUint32(12, true);
  const jsonChunkType = view.getUint32(16, true);
  if (jsonChunkType !== GLB_CHUNK_JSON || 20 + jsonChunkLength > buffer.byteLength) {
    return {
      ok: false,
      code: 'corrupt-glb',
      message: 'GLB file is missing a valid glTF JSON header chunk.',
    };
  }

  let gltfJson: Record<string, unknown>;
  try {
    const jsonBytes = new Uint8Array(buffer, 20, jsonChunkLength);
    const jsonText = new TextDecoder('utf-8').decode(jsonBytes);
    const parsed = JSON.parse(jsonText) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Root JSON is not an object');
    }
    gltfJson = parsed as Record<string, unknown>;
  } catch (err) {
    return {
      ok: false,
      code: 'corrupt-glb',
      message: `Could not parse the GLB JSON chunk: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  // 1. Reject external buffer or image dependencies
  const externalRefs: string[] = [];
  const buffers = Array.isArray(gltfJson.buffers) ? gltfJson.buffers : [];
  for (let i = 0; i < buffers.length; i++) {
    const entry = buffers[i] as { uri?: unknown } | null;
    if (entry && typeof entry.uri === 'string' && entry.uri.trim() !== '' && !isDataUri(entry.uri)) {
      externalRefs.push(`buffer[${i}]: "${entry.uri}"`);
    }
  }
  const images = Array.isArray(gltfJson.images) ? gltfJson.images : [];
  for (let i = 0; i < images.length; i++) {
    const entry = images[i] as { uri?: unknown } | null;
    if (entry && typeof entry.uri === 'string' && entry.uri.trim() !== '' && !isDataUri(entry.uri)) {
      externalRefs.push(`image[${i}]: "${entry.uri}"`);
    }
  }

  if (externalRefs.length > 0) {
    return {
      ok: false,
      code: 'external-dependency',
      message:
        'Rejected GLB with external file/URL dependencies. Re-export as a self-contained .glb with all buffers and textures packed internally.',
      details: externalRefs,
    };
  }

  // 2. Reject unsupported compression and unsupported required extensions
  const allowDraco = Boolean(options?.allowDraco);
  const allowKtx2 = Boolean(options?.allowKtx2);
  const extensionsUsed = Array.isArray(gltfJson.extensionsUsed)
    ? gltfJson.extensionsUsed.filter((x): x is string => typeof x === 'string')
    : [];
  const extensionsRequired = Array.isArray(gltfJson.extensionsRequired)
    ? gltfJson.extensionsRequired.filter((x): x is string => typeof x === 'string')
    : [];

  const allDeclaredExtensions = Array.from(new Set([...extensionsRequired, ...extensionsUsed]));
  const unsupportedCompressionFound = allDeclaredExtensions.filter(
    (ext) =>
      ext in UNSUPPORTED_COMPRESSION_EXTENSIONS &&
      !(allowDraco && ext === 'KHR_draco_mesh_compression') &&
      !(allowKtx2 && ext === 'KHR_texture_basisu')
  );
  if (unsupportedCompressionFound.length > 0) {
    return {
      ok: false,
      code: 'unsupported-compression',
      message: unsupportedCompressionFound
        .map((ext) => UNSUPPORTED_COMPRESSION_EXTENSIONS[ext])
        .join(' '),
      details: unsupportedCompressionFound,
    };
  }

  const unsupportedRequired = extensionsRequired.filter(
    (ext) =>
      !SUPPORTED_BUILTIN_EXTENSIONS.has(ext) &&
      !(allowDraco && ext === 'KHR_draco_mesh_compression') &&
      !(allowKtx2 && ext === 'KHR_texture_basisu')
  );
  if (unsupportedRequired.length > 0) {
    return {
      ok: false,
      code: 'unsupported-extension',
      message: `GLB requires unsupported glTF extension(s): ${unsupportedRequired.join(', ')}.`,
      details: unsupportedRequired,
    };
  }

  const asset = (gltfJson.asset && typeof gltfJson.asset === 'object'
    ? gltfJson.asset
    : {}) as { version?: unknown; generator?: unknown };
  const skins = Array.isArray(gltfJson.skins) ? gltfJson.skins : [];
  const animations = Array.isArray(gltfJson.animations) ? gltfJson.animations : [];

  return {
    ok: true,
    generator: typeof asset.generator === 'string' ? asset.generator : null,
    assetVersion: typeof asset.version === 'string' ? asset.version : '2.0',
    extensionsUsed,
    extensionsRequired,
    declaredSkinCount: skins.length,
    declaredAnimationCount: animations.length,
    declaredBufferCount: buffers.length,
    declaredImageCount: images.length,
  };
}

/**
 * Computes uniform, distortion-free camera framing from the model's raw measured bounds.
 *
 * Orientation contract:
 *   - Default `frontDirectionSignZ = -1` places the Front camera on the NEGATIVE Z side
 *     looking toward `+Z` (directly at the face of a `-Z` forward model such as `odysseus-test.glb`)
 *     without applying any 180-degree rotation to the model.
 *   - `Rear` places the camera on the opposite Z side (`+Z` when `frontDirectionSignZ = -1`).
 *   - `Side` places the camera on the `+X` side looking toward the center.
 */
export function computeCameraPresetPose(
  bounds: RawBoundsSummary,
  preset: CameraPreset,
  fovDeg: number,
  aspect: number,
  frontDirectionSignZ: -1 | 1 = -1
): CameraPresetPose {
  const safeAspect = Number.isFinite(aspect) && aspect > 0.1 ? aspect : 16 / 9;
  const vFovRad = (Math.max(15, Math.min(110, fovDeg)) * Math.PI) / 180;
  const hFovRad = 2 * Math.atan(Math.tan(vFovRad * 0.5) * safeAspect);

  const target: Vec3Tuple = bounds.isEmpty
    ? { x: 0, y: 1.0, z: 0 }
    : { x: bounds.center.x, y: bounds.center.y, z: bounds.center.z };

  const height = bounds.isEmpty ? 2.0 : Math.max(bounds.size.y, 0.1);
  const widthX = bounds.isEmpty ? 1.0 : Math.max(bounds.size.x, 0.1);
  const depthZ = bounds.isEmpty ? 1.0 : Math.max(bounds.size.z, 0.1);

  const horizSpan = preset === 'side' ? depthZ : widthX;
  const depthHalf = (preset === 'side' ? widthX : depthZ) * 0.5;

  const padding = 1.28;
  const distForHeight = ((height * 0.5) / Math.tan(vFovRad * 0.5)) * padding;
  const distForWidth = ((horizSpan * 0.5) / Math.tan(hFovRad * 0.5)) * padding;
  const distance = Math.max(distForHeight, distForWidth, 0.65) + depthHalf;

  // Gentle eye-level elevation (~6% of model height) for natural silhouette & ground-grid readability
  const eyeLift = height * 0.06;

  let position: Vec3Tuple;
  if (preset === 'front') {
    position = {
      x: target.x,
      y: target.y + eyeLift,
      z: target.z + frontDirectionSignZ * distance,
    };
  } else if (preset === 'rear') {
    position = {
      x: target.x,
      y: target.y + eyeLift,
      z: target.z - frontDirectionSignZ * distance,
    };
  } else {
    position = {
      x: target.x + distance,
      y: target.y + eyeLift,
      z: target.z,
    };
  }

  const maxSpan = Math.max(height, widthX, depthZ, 1);
  return {
    position,
    target,
    distance,
    minDistance: Math.max(0.15, maxSpan * 0.25),
    maxDistance: Math.max(12, distance * 6),
    near: Math.max(0.01, Math.min(0.05, distance * 0.01)),
    far: Math.max(100, distance * 25),
  };
}

/**
 * Evaluates the explicit `odysseus-test.glb` checklist (14 joints, 6 named clips, RightHandSocket)
 * ONLY when inspecting `odysseus-test.glb`. Other models are treated generically and static 0-clip
 * models are never flagged as invalid.
 */
export function evaluateTestFileContract(
  fileName: string,
  skins: SkinDiagnostic[],
  clips: AnimationDiagnostic[],
  hasRightHandSocket: boolean
): OdysseusTestCheckReport {
  const normalizedName = fileName.trim().toLowerCase();
  const isOdysseusTestFile = normalizedName === ODYSSEUS_TEST_FILENAME;

  const actualJointCounts = skins.map((s) => s.jointCount);
  const clipNames = clips.map((c) => c.name);
  const clipNameSet = new Set(clipNames);
  const expectedSet = new Set<string>(ODYSSEUS_EXPECTED_CLIPS);

  const presentExpectedClips = ODYSSEUS_EXPECTED_CLIPS.filter((name) => clipNameSet.has(name));
  const missingExpectedClips = ODYSSEUS_EXPECTED_CLIPS.filter((name) => !clipNameSet.has(name));
  const extraClips = clipNames.filter((name) => !expectedSet.has(name));

  return {
    isOdysseusTestFile,
    expectedJointCount: ODYSSEUS_EXPECTED_JOINT_COUNT,
    actualJointCounts,
    jointsMatch:
      actualJointCounts.length > 0 &&
      actualJointCounts.every((count) => count === ODYSSEUS_EXPECTED_JOINT_COUNT),
    expectedClips: ODYSSEUS_EXPECTED_CLIPS,
    presentExpectedClips,
    missingExpectedClips,
    extraClips,
    clipsMatch: missingExpectedClips.length === 0 && extraClips.length === 0,
    rightHandSocketPresent: hasRightHandSocket,
  };
}

export function isOdysseusTestFilename(fileName: string): boolean {
  return fileName.trim().toLowerCase() === ODYSSEUS_TEST_FILENAME;
}

export function formatMeters(value: number): string {
  if (!Number.isFinite(value)) return '0.000';
  return value.toFixed(3);
}

export function computeScrubPercent(timeSec: number, durationSec: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 1e-6) return 0;
  const clamped = Math.max(0, Math.min(durationSec, timeSec));
  return Math.round((clamped / durationSec) * 100);
}
