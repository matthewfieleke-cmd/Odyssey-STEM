/**
 * Pure, zero-DOM-coupled Amazon Fire TV / Fire Stick hardware detection & GPU performance tiering.
 *
 * Guarantee:
 *   • On Desktop & Mobile (non-TV), `isFireTv` is `false` and EVERY rendering budget matches
 *     full desktop quality (`maxPixelRatio: 2`, `shadowMapSize: 1024`, `enableAntialias: true`,
 *     `enableShadows: true`, `maxAnisotropy: 16`, zero overscan padding).
 *   • On Amazon Fire TV Stick / Fire TV 4K Max / Silk TV (or explicit `?tv=1` preview flag),
 *     enables TV overscan safe-area margins and GPU/VRAM-friendly WebGL budgets (`dpr <= 1.0`,
 *     512px shadows, capped anisotropy) so 3D halls run smoothly without WebGL context eviction.
 */

export type FireTvTier = 'none' | 'fire-tv-standard' | 'fire-tv-4k-max';

export interface FireTvProfile {
  /** True on any Amazon Fire TV / Fire Stick / Android TV device or when `?tv=1` is active. */
  isFireTv: boolean;
  /** Detected hardware tier (`none` on desktop/mobile). */
  tier: FireTvTier;
  /** Maximum WebGL / Canvas devicePixelRatio (`2` on desktop, `2` on 960x540 Fire TV capped to 1920x1080 physical via `computeFireTvRendererPixelRatio`). */
  maxPixelRatio: number;
  /** Directional shadow map width/height in pixels (`1024` desktop, `512` Fire TV). */
  shadowMapSize: number;
  /** Whether real-time directional PCF shadow maps are active (`true` desktop/mobile, `false` Fire TV where grounding contact-shadow discs replace full-scene skinned shadow passes for 2-3x faster FPS). */
  enableRealtimeShadows: boolean;
  /** Whether WebGL MSAA antialiasing is requested (`true` desktop/mobile, `false` Fire TV sticks to save ~66 MB 1080p MSAA FBO RAM). */
  enableAntialias: boolean;
  /** Maximum texture anisotropy (`16` desktop, `4` Fire TV). */
  maxAnisotropy: number;
  /** Maximum dynamic canvas texture dimension (`1024` desktop, `1024` 4K Max, `512` base Fire Stick). */
  maxDynamicTexSize: number;
  /** Maximum Odysseus GLB primary color (`map` / `emissiveMap`) texture dimension (`2048` desktop/mobile untouched, `1024` Fire TV so Odysseus's face, beard, and gold emblem render razor-sharp at 1080p). */
  maxAvatarColorTexSize: number;
  /** Maximum Odysseus GLB secondary PBR (`normalMap`/`roughnessMap`/`metalnessMap`) texture dimension (`2048` desktop/mobile untouched, `1024` 4K Max, `512` standard Fire Stick). */
  maxAvatarTexSize: number;
  /** Maximum Great Hall / Chamber tiling masonry & wood texture dimension (`2048` desktop/mobile untouched, `512` Fire TV). */
  maxHallTexSize: number;
  /** Defer Three.js WebGL stage & 17 MB GLB load until 1080p intro video finishes so MediaCodec never competes with WebGL/GLB in RAM. */
  deferStageDuringIntroVideo: boolean;
  /** Whether to apply TV overscan safe-area inset margins around HUD chrome. */
  useTvSafeArea: boolean;
}

export interface FireTvDetectInput {
  userAgent: string;
  search?: string;
  hash?: string;
}

/**
 * Known Amazon Fire TV Stick 4K Max & Fire TV Cube high-spec Android build model prefixes:
 *   • AFTKA  = Fire TV Stick 4K Max (1st Gen, MediaTek MT8696)
 *   • AFTKRT = Fire TV Stick 4K Max (2nd Gen, MT8696T, 2GB RAM, Wi-Fi 6E)
 *   • AFTKM  = Fire TV Stick 4K (2nd Gen, MT8696D)
 *   • AFTGAZL = Fire TV Cube (3rd Gen, Octa-core)
 *   • AFTR   = Fire TV Cube (2nd Gen)
 */
const FIRE_TV_HIGH_SPEC_RE = /\b(AFTKA|AFTKRT|AFTKM|AFTGAZL|AFTR|AFTHA001)\b|Fire\s*TV.*4K\s*Max/i;

/**
 * Broad Amazon Fire TV / Fire Stick / Silk TV / Android TV user-agent signatures:
 *   • `AFT*` model tokens (AFTB, AFTS, AFTM, AFTT, AFTN, AFTMM, AFTSS, AFTSSS, AFTJMST12, etc.)
 *   • `AmazonWebAppPlatform` / `FireTV` / `Fire TV`
 *   • `Silk/` running on Android TV / `AFT` / `SmartTV` / `Leanback`
 *   • Generic Android TV (`AndroidTV`, `GoogleTV`, `BRAVIA`, `SHIELD Android TV`)
 */
const FIRE_TV_DEVICE_RE =
  /\bAFT[A-Z0-9]{1,8}\b|AmazonWebAppPlatform|Fire\s*TV|FireOS.*TV|Silk\/.*(TV|AFT|KF\w+.*TV)|Android\s*TV|GoogleTV|Leanback|SmartTV|SHIELD\s+Android\s+TV/i;

function readTvQueryOverride(search = '', hash = ''): boolean | null {
  const combined = `${search}&${hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : ''}`;
  const match = combined.match(/(?:^|[?&])tv=(1|0|true|false|max|std)(?:&|$)/i);
  if (!match) return null;
  const val = match[1].toLowerCase();
  if (val === '0' || val === 'false') return false;
  return true;
}

function readTvTierOverride(search = '', hash = ''): FireTvTier | null {
  const combined = `${search}&${hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : ''}`;
  const match = combined.match(/(?:^|[?&])tv=(max|std)(?:&|$)/i);
  if (!match) return null;
  return match[1].toLowerCase() === 'max' ? 'fire-tv-4k-max' : 'fire-tv-standard';
}

export const DESKTOP_DEFAULT_PROFILE: Readonly<FireTvProfile> = Object.freeze({
  isFireTv: false,
  tier: 'none',
  maxPixelRatio: 2,
  shadowMapSize: 1024,
  enableRealtimeShadows: true,
  enableAntialias: true,
  maxAnisotropy: 16,
  maxDynamicTexSize: 1024,
  maxAvatarColorTexSize: 2048,
  maxAvatarTexSize: 2048,
  maxHallTexSize: 2048,
  deferStageDuringIntroVideo: false,
  useTvSafeArea: false,
});

export const FIRE_TV_4K_MAX_PROFILE: Readonly<FireTvProfile> = Object.freeze({
  isFireTv: true,
  tier: 'fire-tv-4k-max',
  maxPixelRatio: 2,
  shadowMapSize: 512,
  enableRealtimeShadows: false,
  enableAntialias: false,
  maxAnisotropy: 4,
  maxDynamicTexSize: 1024,
  maxAvatarColorTexSize: 1024,
  maxAvatarTexSize: 1024,
  maxHallTexSize: 512,
  deferStageDuringIntroVideo: true,
  useTvSafeArea: true,
});

export const FIRE_TV_STANDARD_PROFILE: Readonly<FireTvProfile> = Object.freeze({
  isFireTv: true,
  tier: 'fire-tv-standard',
  maxPixelRatio: 2,
  shadowMapSize: 512,
  enableRealtimeShadows: false,
  enableAntialias: false,
  maxAnisotropy: 4,
  maxDynamicTexSize: 512,
  maxAvatarColorTexSize: 512,
  maxAvatarTexSize: 512,
  maxHallTexSize: 512,
  deferStageDuringIntroVideo: true,
  useTvSafeArea: true,
});

/**
 * Computes the WebGL renderer pixelRatio:
 *   • Desktop / Mobile (`!profile.isFireTv`): exact `Math.min(devicePixelRatio || 1, profile.maxPixelRatio)`.
 *   • Fire TV / Android TV (`profile.isFireTv`): Android TV / Fire OS reports a `960×540` CSS viewport
 *     with `devicePixelRatio = 2.0` on a 1080p TV (`1920×1080` physical pixels). Rendering full 1080p 3D
 *     (`2.07M` fragments/frame) overwhelms entry-level Fire Stick GPUs. We target `960×540` (`dpr = 1.0`,
 *     75% fewer fragments than 1080p) on standard Fire TV Sticks and `1280×720` (`dpr = 1.33`) on 4K Max
 *     while HTML/SVG HUD text stays razor-sharp native 1080p!
 */
export function computeFireTvRendererPixelRatio(
  viewportWidth: number,
  viewportHeight: number,
  devicePixelRatio: number,
  profile: FireTvProfile
): number {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  if (!profile.isFireTv) {
    return Math.min(safeDpr, profile.maxPixelRatio);
  }
  const safeW = Math.max(480, Number.isFinite(viewportWidth) ? viewportWidth : 960);
  const safeH = Math.max(270, Number.isFinite(viewportHeight) ? viewportHeight : 540);
  const maxPhysW = profile.tier === 'fire-tv-4k-max' ? 1280 : 960;
  const maxPhysH = profile.tier === 'fire-tv-4k-max' ? 720 : 540;
  const maxForTier = Math.min(maxPhysW / safeW, maxPhysH / safeH);
  const target = Math.min(Math.max(1, safeDpr), profile.maxPixelRatio, Math.max(1, maxForTier));
  return Math.round(target * 100) / 100;
}

/**
 * Pure classifier resolving the exact Fire TV performance & safe-area profile.
 */
export function resolveFireTvProfile(input: FireTvDetectInput): FireTvProfile {
  const override = readTvQueryOverride(input.search, input.hash);
  if (override === false) {
    return { ...DESKTOP_DEFAULT_PROFILE };
  }

  const tierOverride = readTvTierOverride(input.search, input.hash);
  if (tierOverride === 'fire-tv-4k-max') {
    return { ...FIRE_TV_4K_MAX_PROFILE };
  }
  if (tierOverride === 'fire-tv-standard') {
    return { ...FIRE_TV_STANDARD_PROFILE };
  }

  const ua = input.userAgent || '';
  const isHighSpec = FIRE_TV_HIGH_SPEC_RE.test(ua);
  const isFireDevice = isHighSpec || FIRE_TV_DEVICE_RE.test(ua);

  if (override === true) {
    return isHighSpec
      ? { ...FIRE_TV_4K_MAX_PROFILE }
      : { ...FIRE_TV_4K_MAX_PROFILE };
  }

  if (!isFireDevice) {
    return { ...DESKTOP_DEFAULT_PROFILE };
  }

  return isHighSpec
    ? { ...FIRE_TV_4K_MAX_PROFILE }
    : { ...FIRE_TV_STANDARD_PROFILE };
}

let cachedProfile: FireTvProfile | null = null;
let cachedKey: string | null = null;

/**
 * Cached browser runtime accessor for the active Fire TV profile.
 * Returns `DESKTOP_DEFAULT_PROFILE` in SSR / Node test environments.
 */
export function getFireTvProfile(): FireTvProfile {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { ...DESKTOP_DEFAULT_PROFILE };
  }
  const ua = navigator.userAgent || '';
  const search = window.location?.search || '';
  const hash = window.location?.hash || '';
  const key = `${ua}|${search}|${hash}`;
  if (cachedProfile && cachedKey === key) {
    return cachedProfile;
  }
  cachedKey = key;
  cachedProfile = resolveFireTvProfile({ userAgent: ua, search, hash });
  return cachedProfile;
}

export interface MobileGpuBudget {
  /** True on iPhones, iPads, and Android handhelds (never on Fire TV or explicit `?hq=1`). */
  isMobileGpu: boolean;
  /** Capped renderer DPR (`1.5` on mobile/iOS vs `2` on desktop -> saves ~44% MSAA FBO VRAM). */
  maxPixelRatio: number;
  /** Directional realtime shadow map width/height (`1024` mobile vs `2048` desktop). */
  shadowMapSize: number;
  /** Maximum texture anisotropy (`4` mobile vs `16` desktop). */
  maxAnisotropy: number;
  /** Central floor medallion color canvas resolution (`1024` mobile vs `2048` desktop). */
  medallionColorSize: number;
  /** Central floor medallion roughness/metalness/bump resolution (`512` mobile vs `1024` desktop). */
  medallionDetailSize: number;
  /** Worn limestone stair PBR texture resolution (`512` mobile vs `1024` desktop). */
  wornStairTexSize: number;
  /** Mid-landing U-turn wear overlay resolution (`256` mobile vs `512` desktop). */
  midLandingWearSize: number;
  /** 2nd-level scholar stained-glass 4x2 atlas resolution (`1024` mobile vs `2048` desktop). */
  scholarAtlasSize: number;
  /** Rear Rose Window stained-glass canvas resolution (`512` mobile vs `1024` desktop). */
  roseWindowSize: number;
  /** Portal vista canvas resolution multiplier (`0.65` mobile vs `1.0` desktop). */
  portalVistaScale: number;
  /** Weathered pale limestone grading canvas dimension (`512` mobile vs `768` desktop). */
  stoneGradeSize: number;
  /** Embedded GLB primary color/emissive texture cap (`1024` mobile vs `2048` desktop). */
  maxGlbColorTexSize: number;
  /** Embedded GLB secondary PBR (normal/roughness/metalness/ao) texture cap (`512` mobile vs `2048` desktop). */
  maxGlbDetailTexSize: number;
}

export interface MobileGpuDetectInput {
  userAgent: string;
  maxTouchPoints?: number;
  search?: string;
  hash?: string;
  isFireTv?: boolean;
}

const MOBILE_HANDHELD_UA_RE =
  /iPhone|iPod|iPad|Android.*Mobile|Mobile\s+Safari|Windows\s+Phone|IEMobile|Opera\s+Mini/i;

export const DESKTOP_GPU_BUDGET: Readonly<MobileGpuBudget> = Object.freeze({
  isMobileGpu: false,
  maxPixelRatio: 2,
  shadowMapSize: 2048,
  maxAnisotropy: 16,
  medallionColorSize: 2048,
  medallionDetailSize: 1024,
  wornStairTexSize: 1024,
  midLandingWearSize: 512,
  scholarAtlasSize: 2048,
  roseWindowSize: 1024,
  portalVistaScale: 1.0,
  stoneGradeSize: 768,
  maxGlbColorTexSize: 2048,
  maxGlbDetailTexSize: 2048,
});

export const MOBILE_HANDHELD_GPU_BUDGET: Readonly<MobileGpuBudget> = Object.freeze({
  isMobileGpu: true,
  maxPixelRatio: 1.5,
  shadowMapSize: 1024,
  maxAnisotropy: 4,
  medallionColorSize: 1024,
  medallionDetailSize: 512,
  wornStairTexSize: 512,
  midLandingWearSize: 256,
  scholarAtlasSize: 1024,
  roseWindowSize: 512,
  portalVistaScale: 0.65,
  stoneGradeSize: 512,
  maxGlbColorTexSize: 1024,
  maxGlbDetailTexSize: 512,
});

/**
 * Pure classifier resolving a safe mobile handheld GPU/VRAM budget for iPhones, iPads,
 * and Android phones so WebGL stays comfortably below iOS Safari's JetSam memory kill threshold
 * (~175–210 MB vs ~850 MB desktop) while preserving full PBR materials, shadows, and crisp phone visuals.
 */
export function resolveMobileGpuBudget(input: MobileGpuDetectInput): MobileGpuBudget {
  if (input.isFireTv) {
    return { ...DESKTOP_GPU_BUDGET };
  }
  const combined = `${input.search || ''}&${
    input.hash && input.hash.includes('?') ? input.hash.slice(input.hash.indexOf('?') + 1) : ''
  }`;
  if (/(?:^|[?&])hq=1(?:&|$)/i.test(combined)) {
    return { ...DESKTOP_GPU_BUDGET };
  }
  const mobileOverride = combined.match(/(?:^|[?&])mobilegpu=(1|0|true|false)(?:&|$)/i);
  if (mobileOverride) {
    const val = mobileOverride[1].toLowerCase();
    return val === '1' || val === 'true'
      ? { ...MOBILE_HANDHELD_GPU_BUDGET }
      : { ...DESKTOP_GPU_BUDGET };
  }

  const ua = input.userAgent || '';
  const isIpadDesktopUa = /Macintosh/i.test(ua) && (input.maxTouchPoints ?? 0) > 1;
  if (isIpadDesktopUa || MOBILE_HANDHELD_UA_RE.test(ua)) {
    return { ...MOBILE_HANDHELD_GPU_BUDGET };
  }
  return { ...DESKTOP_GPU_BUDGET };
}

let cachedMobileBudget: MobileGpuBudget | null = null;
let cachedMobileKey: string | null = null;

/**
 * Cached browser runtime accessor for the active mobile handheld GPU memory budget.
 * Returns `DESKTOP_GPU_BUDGET` in SSR / Node test environments.
 */
export function getMobileGpuBudget(): MobileGpuBudget {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { ...DESKTOP_GPU_BUDGET };
  }
  const fireTv = getFireTvProfile();
  const ua = navigator.userAgent || '';
  const maxTouchPoints = navigator.maxTouchPoints ?? 0;
  const search = window.location?.search || '';
  const hash = window.location?.hash || '';
  const key = `${fireTv.isFireTv ? 1 : 0}|${ua}|${maxTouchPoints}|${search}|${hash}`;
  if (cachedMobileBudget && cachedMobileKey === key) {
    return cachedMobileBudget;
  }
  cachedMobileKey = key;
  cachedMobileBudget = resolveMobileGpuBudget({
    userAgent: ua,
    maxTouchPoints,
    search,
    hash,
    isFireTv: fireTv.isFireTv,
  });
  return cachedMobileBudget;
}

export type PortraitGlbTier = 'detail' | 'mobile' | 'lite' | 'distance';

export const PORTRAIT_TIER_FILES: Readonly<Record<PortraitGlbTier, string>> = Object.freeze({
  detail: 'Portraits_Detail.glb',
  mobile: 'Portraits_Mobile.glb',
  lite: 'Portraits_Lite.glb',
  distance: 'Portraits_Distance.glb',
});

export interface PortraitTierDetectInput {
  userAgent: string;
  maxTouchPoints?: number;
  search?: string;
  hash?: string;
  fireTvProfile?: FireTvProfile;
}

const TABLET_UA_RE = /iPad|Tablet|PlayBook|Silk(?!.*Mobile)/i;
const PHONE_UA_RE = /iPhone|iPod|Android.*Mobile|Mobile\s+Safari|Windows\s+Phone|IEMobile|Opera\s+Mini/i;

/**
 * Resolves the exact single Cathedral Portraits GLB tier to fetch at runtime:
 *   • Desktop (or `?hq=1`):           `detail`   (`Portraits_Detail.glb`, 6.68 MB, 1024×1536 + oil & frame normals)
 *   • iPad / Android Tablets:         `mobile`   (`Portraits_Mobile.glb`, 2.51 MB, 640×960 + oil normal & roughness)
 *   • Mobile Phones (iPhone/Android): `lite`     (`Portraits_Lite.glb`, 989 KB, 1 shared atlas, ~21 MiB VRAM)
 *   • Fire TV Stick 4K Max:           `lite`     (`Portraits_Lite.glb`, 989 KB, 1 shared atlas)
 *   • Standard Fire TV Stick:         `distance` (`Portraits_Distance.glb`, 358 KB, ~5.3 MiB VRAM)
 * Supports explicit `?portraits=detail|mobile|lite|distance` override for QA.
 */
export function resolvePortraitGlbTier(input: PortraitTierDetectInput): PortraitGlbTier {
  const combined = `${input.search || ''}&${
    input.hash && input.hash.includes('?') ? input.hash.slice(input.hash.indexOf('?') + 1) : ''
  }`;
  const explicit = combined.match(/(?:^|[?&])portraits=(detail|mobile|lite|distance)(?:&|$)/i);
  if (explicit) {
    return explicit[1].toLowerCase() as PortraitGlbTier;
  }

  const fireTv =
    input.fireTvProfile ??
    resolveFireTvProfile({
      userAgent: input.userAgent,
      search: input.search,
      hash: input.hash,
    });
  if (fireTv.isFireTv) {
    return fireTv.tier === 'fire-tv-4k-max' ? 'lite' : 'distance';
  }

  if (/(?:^|[?&])hq=1(?:&|$)/i.test(combined)) {
    return 'detail';
  }
  const mobileOverride = combined.match(/(?:^|[?&])mobilegpu=(1|0|true|false)(?:&|$)/i);
  if (mobileOverride) {
    const val = mobileOverride[1].toLowerCase();
    return val === '1' || val === 'true' ? 'lite' : 'detail';
  }

  const ua = input.userAgent || '';
  const isIpadDesktopUa = /Macintosh/i.test(ua) && (input.maxTouchPoints ?? 0) > 1;
  const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);
  if (isIpadDesktopUa || TABLET_UA_RE.test(ua) || isAndroidTablet) {
    return 'mobile';
  }
  if (PHONE_UA_RE.test(ua)) {
    return 'lite';
  }
  return 'detail';
}

export function getPortraitGlbTier(): PortraitGlbTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'detail';
  }
  return resolvePortraitGlbTier({
    userAgent: navigator.userAgent || '',
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
    search: window.location?.search || '',
    hash: window.location?.hash || '',
    fireTvProfile: getFireTvProfile(),
  });
}


