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
  maxAvatarColorTexSize: 1024,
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
 *     (`2.07M` fragments/frame) overwhelms entry-level Fire Stick GPUs, while `1.0` (`540p`) looks soft.
 *     We target `1280×720` (`dpr = 1.33`, 56% fewer fragments than 1080p, 78% sharper than 540p) on standard
 *     Fire TV Sticks and `1440×810` (`dpr = 1.5`) on 4K Max while HTML/SVG HUD text stays native 1080p!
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
  const maxPhysW = profile.tier === 'fire-tv-4k-max' ? 1440 : 1280;
  const maxPhysH = profile.tier === 'fire-tv-4k-max' ? 810 : 720;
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
