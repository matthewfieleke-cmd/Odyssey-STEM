/**
 * Client-only static Vite asset imports for Odyssey's Great Hall PBR masonry/oak textures,
 * the 8 cinema-matched `0:55` Portal World Vistas (Level 2 — Subtopic 3D Subject Chambers),
 * and Intimate Inner Wonderlands (Level 3 — Lessons, entered after Odysseus transforms into Odie).
 *
 * Kept separate from pure `src/engine/*` modules so Node unit tests never import `.jpg` binaries.
 */
import type { SubjectId } from '../types/curriculum';
import { getFireTvProfile, getGraphicsQualityProfile } from '../engine/fireTvProfile';
import hallLimestoneFlagstonesImg from '../assets/images/hall_limestone_flagstones_1797172413368.jpg';
import hallGothicAshlarStoneImg from '../assets/images/hall_gothic_ashlar_stone_1797172411983.jpg';
import hallWeatheredOakWoodImg from '../assets/images/hall_weathered_oak_wood_1797172414723.jpg';
import hallGothicFiligreeStoneImg from '../assets/images/gothic_filigree_limestone_1797473573631.jpg';
import hallGothicFlutedColumnStoneImg from '../assets/images/gothic_fluted_capital_stone_1797473575330.jpg';
import hallApseStainedGlassImg from '../assets/images/hall_apse_stained_glass.jpg';
import hallRoseWindowImg from '../assets/images/hall_rose_window.jpg';
import hallScholarWindowsLeftImg from '../assets/images/hall_scholar_windows_left.jpg';
import hallScholarWindowsRightImg from '../assets/images/hall_scholar_windows_right.jpg';
import vistaBigHistoryPyramidsImg from '../assets/images/vista_bighistory_pyramids_1797182962930.jpg';
import vistaChemistryCrystalsImg from '../assets/images/vista_chemistry_crystals_1797182963322.jpg';
import vistaEeLightningPeaksImg from '../assets/images/vista_ee_lightning_peaks_1797182965383.jpg';
import vistaBiologyWaterfallsImg from '../assets/images/vista_biology_waterfalls_1797182966852.jpg';
import vistaPhysicsPlanetGalaxyImg from '../assets/images/vista_physics_planet_galaxy_1797182969923.jpg';
import vistaCeCircuitMetropolisImg from '../assets/images/vista_ce_circuit_metropolis_1797182967915.jpg';
import vistaCsAlgorithmicCosmosImg from '../assets/images/vista_cs_algorithmic_cosmos.jpg';
import macroAuroraFjordImg from '../assets/images/macro_aurora_fjord_1796410409470.jpg';
import macroStarlitCanyonImg from '../assets/images/macro_starlit_canyon_1796410410267.jpg';
import innerKelpSunbeamsImg from '../assets/images/inner_kelp_sunbeams_1796410413137.jpg';
import innerGeodeCavernImg from '../assets/images/inner_geode_cavern_1796410413811.jpg';
import innerNebulaLagoonImg from '../assets/images/inner_nebula_lagoon_1796410415187.jpg';

export type SpatialWorldVariant = 'subtopics' | 'lessons';

export interface GreatHallStatueUrls {
  euclid: string;
  alKhwarizmi: string;
  mendel: string;
}

export interface GreatHallTextureUrls {
  limestoneFlagstones: string;
  gothicAshlarStone: string;
  weatheredOakWood: string;
  farStainedGlassApse: string;
  roseWindowStainedGlass?: string;
  scholarWindowsLeft?: string;
  scholarWindowsRight?: string;
  dracoDecoderPath?: string;
  ktx2TranscoderPath?: string;
  apseStatues?: GreatHallStatueUrls;
  portraitsBasePath?: string;
  wildlifeBasePath?: string;
  treesBasePath?: string;
  courtyardModelsBasePath?: string;
  courtyardTexturesBasePath?: string;
  gothicFiligreeStone?: string;
  gothicFlutedColumnStone?: string;
}

/**
 * Resolves a `/public/assets/...` path relative to Vite's `BASE_URL` (`'./'` in `vite.config.ts`)
 * so deployments on GitHub Pages repository subpaths (`https://<user>.github.io/<repo>/`), custom
 * domains, Fire TV WebViews, and local dev servers never hit root-path 404s.
 */
export function resolveBuiltInAssetUrl(relativeAssetPath: string): string {
  const cleanRel = relativeAssetPath.replace(/^\/+/, '');
  const rawBase =
    typeof import.meta !== 'undefined'
      ? (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL
      : './';
  const effectiveBase = !rawBase || rawBase === '/' ? './' : rawBase;
  const normalizedBase = effectiveBase.endsWith('/') ? effectiveBase : `${effectiveBase}/`;
  return `${normalizedBase}${cleanRel}`;
}

/** Primary Odysseus v5-rev4 player model bundled in `public/assets/models/Odysseus-Explorer-v5-rev4.glb`. */
export const ODYSSEUS_V5_ASSET_REL_PATH = 'assets/models/Odysseus-Explorer-v5-rev4.glb';
export const BUILT_IN_ODYSSEUS_V5_MODEL_URL = resolveBuiltInAssetUrl(ODYSSEUS_V5_ASSET_REL_PATH);

/**
 * GPU-native KTX2 + morph-free mobile Odysseus v5-rev4 model (`public/assets/models/Odysseus-Mobile-v5-rev4.glb`).
 * Preserves ALL 16 v5-rev4 clips & 61 joints while eliminating 66 MB of float32 morph textures and
 * compressing all PBR textures to 1024px KTX2 (~12 MB VRAM vs ~194 MB raw on iOS/Android).
 */
export const ODYSSEUS_MOBILE_V5_REL_PATH = 'assets/models/Odysseus-Mobile-v5-rev4.glb';
export const BUILT_IN_ODYSSEUS_MOBILE_V5_MODEL_URL = resolveBuiltInAssetUrl(
  ODYSSEUS_MOBILE_V5_REL_PATH
);

/** Lightweight morph-free 3D Odysseus model built specifically for Amazon Fire TV Sticks (`public/assets/models/Odysseus-FireTV-Lite.glb`). */
export const ODYSSEUS_FIRE_TV_LITE_REL_PATH = 'assets/models/Odysseus-FireTV-Lite.glb';
export const BUILT_IN_ODYSSEUS_FIRE_TV_LITE_MODEL_URL = resolveBuiltInAssetUrl(
  ODYSSEUS_FIRE_TV_LITE_REL_PATH
);

/** Verified fallback Odysseus v4 player model bundled in `public/assets/models/Odysseus-Explorer-v4.glb`. */
export const ODYSSEUS_V4_ASSET_REL_PATH = 'assets/models/Odysseus-Explorer-v4.glb';
export const BUILT_IN_ODYSSEUS_V4_MODEL_URL = resolveBuiltInAssetUrl(ODYSSEUS_V4_ASSET_REL_PATH);

/** Self-hosted Three.js Draco WASM/JS decoder directory (`public/draco/`) for compressed GLB props. */
export const BUILT_IN_DRACO_DECODER_PATH = `${resolveBuiltInAssetUrl('draco').replace(/\/+$/, '')}/`;

/** Self-hosted Three.js Basis Universal / KTX2 WASM transcoder directory (`public/basis/`). */
export const BUILT_IN_BASIS_TRANSCODER_PATH = `${resolveBuiltInAssetUrl('basis').replace(/\/+$/, '')}/`;

/** Three monument white-marble scholar statues arranged in the central Great Hall outward-facing ring. */
export const GREAT_HALL_APSE_STATUE_URLS: GreatHallStatueUrls = {
  euclid: resolveBuiltInAssetUrl('assets/models/statues/Euclid-Marble-Compass.glb'),
  alKhwarizmi: resolveBuiltInAssetUrl('assets/models/statues/Al-Khwarizmi-Marble.glb'),
  mendel: resolveBuiltInAssetUrl('assets/models/statues/Mendel-Marble.glb'),
};

/** Self-hosted directory containing device-tiered Cathedral Scientist Portrait GLBs (`Portraits_*.glb`). */
export const BUILT_IN_PORTRAITS_BASE_PATH = `${resolveBuiltInAssetUrl('assets/models/portraits').replace(/\/+$/, '')}/`;

/** Self-hosted directory containing animated Courtyard Wildlife GLBs (`Peacock.glb`, `Squirrel.glb`, `Songbird.glb`). */
export const BUILT_IN_WILDLIFE_BASE_PATH = `${resolveBuiltInAssetUrl('assets/models/wildlife').replace(/\/+$/, '')}/`;

/** Self-hosted directory containing sculpted Draco-compressed Courtyard Tree GLBs (`OakTree.glb`, `CypressTree.glb`). */
export const BUILT_IN_TREES_BASE_PATH = `${resolveBuiltInAssetUrl('assets/models/trees').replace(/\/+$/, '')}/`;

/** Self-hosted directory containing sculpted Courtyard Flora & Gothic Stonework GLBs (`WallIvy.glb`, `BoxwoodHedge.glb`, `EnglishFlowers.glb`, `GothicPinnacle.glb`, `AbbeyLawnGrass.glb`). */
export const BUILT_IN_COURTYARD_MODELS_BASE_PATH = `${resolveBuiltInAssetUrl('assets/models/courtyard').replace(/\/+$/, '')}/`;

/** Self-hosted directory containing seamless top-down Abbey lawn PBR ground bakes (`abbey_lawn_{albedo,normal,orm}`). */
export const BUILT_IN_COURTYARD_TEXTURES_BASE_PATH = `${resolveBuiltInAssetUrl('assets/textures/courtyard').replace(/\/+$/, '')}/`;

/**
 * Selects the optimal Odysseus release model for the active device & Graphics Quality tier:
 *   • Fire TV / Android TV -> `Odysseus-FireTV-Lite.glb`
 *   • Desktop `Ultra` -> `Odysseus-Explorer-v5-rev4.glb` (100% untouched full 2K + morphs)
 *   • `High` / `Balanced` / `Lite` -> `Odysseus-Mobile-v5-rev4.glb` (ALL 16 clips + KTX2 PBR, 0 morph VRAM!)
 */
export function getActiveBuiltInOdysseusModelUrl(): string {
  if (getFireTvProfile().isFireTv) {
    return BUILT_IN_ODYSSEUS_FIRE_TV_LITE_MODEL_URL;
  }
  const quality = getGraphicsQualityProfile();
  return quality.tier === 'ultra'
    ? BUILT_IN_ODYSSEUS_V5_MODEL_URL
    : BUILT_IN_ODYSSEUS_MOBILE_V5_MODEL_URL;
}

/** Built-in 55-second Odyssey intro film bundled in `public/assets/odyssey_intro_55s.mp4`. */
export const BUILT_IN_INTRO_VIDEO_URL = resolveBuiltInAssetUrl('assets/odyssey_intro_55s.mp4');

/** Opening poster frame bundled in `public/assets/odyssey_intro_poster.jpg`. */
export const BUILT_IN_INTRO_POSTER_URL = resolveBuiltInAssetUrl('assets/odyssey_intro_poster.jpg');

/** Verified streaming failover if a static host strips large MP4/LFS binaries. */
export const CLOUD_FALLBACK_INTRO_VIDEO_URL =
  'https://res.cloudinary.com/vol6lszh/video/upload/v1797181206/Odyssey-Intro-55s.mp4';

/** Built-in 20.5-second Return-to-Play wing-gag film bundled in `public/assets/Odysseus-Return-to-Play.MP4`. */
export const BUILT_IN_RETURN_TO_PLAY_VIDEO_URL = resolveBuiltInAssetUrl(
  'assets/Odysseus-Return-to-Play.MP4'
);

/** Verified GitHub streaming failover for `Odysseus-Return-to-Play.MP4`. */
export const CLOUD_FALLBACK_RETURN_TO_PLAY_VIDEO_URL =
  'https://raw.githubusercontent.com/matthewfieleke-cmd/Odyssey-STEM/main/public/assets/Odysseus-Return-to-Play.MP4';

/** Photorealistic seamless PBR masonry, antique English oak, and high-res tri-lancet stained-glass apse. */
export const GREAT_HALL_TEXTURE_URLS: GreatHallTextureUrls = {
  limestoneFlagstones: hallLimestoneFlagstonesImg,
  gothicAshlarStone: hallGothicAshlarStoneImg,
  weatheredOakWood: hallWeatheredOakWoodImg,
  farStainedGlassApse: hallApseStainedGlassImg,
  roseWindowStainedGlass: hallRoseWindowImg,
  scholarWindowsLeft: hallScholarWindowsLeftImg,
  scholarWindowsRight: hallScholarWindowsRightImg,
  dracoDecoderPath: BUILT_IN_DRACO_DECODER_PATH,
  ktx2TranscoderPath: BUILT_IN_BASIS_TRANSCODER_PATH,
  apseStatues: GREAT_HALL_APSE_STATUE_URLS,
  portraitsBasePath: BUILT_IN_PORTRAITS_BASE_PATH,
  wildlifeBasePath: BUILT_IN_WILDLIFE_BASE_PATH,
  treesBasePath: BUILT_IN_TREES_BASE_PATH,
  courtyardModelsBasePath: BUILT_IN_COURTYARD_MODELS_BASE_PATH,
  courtyardTexturesBasePath: BUILT_IN_COURTYARD_TEXTURES_BASE_PATH,
  gothicFiligreeStone: hallGothicFiligreeStoneImg,
  gothicFlutedColumnStone: hallGothicFlutedColumnStoneImg,
};

/**
 * Level 2 (Subtopics): 8 Photorealistic Portal World Vistas matching `0:55` of `Odyssey-Intro-55s.mp4`:
 *   • Left Bay 0 (`bighistory`): Sunset Egyptian pyramids beneath a cosmic spiral galaxy
 *   • Left Bay 1 (`chemistry`): Bioluminescent emerald-cyan crystal cavern
 *   • Left Bay 2 (`ee`): Violet-indigo storm clouds & branching lightning over mountain peaks
 *   • Left Bay 3 (`cs`): Deep sapphire cosmos enhanced with cyan wireframe mountain topology
 *   • Right Bay 0 (`biology`): Lush prehistoric rainforest waterfalls with sauropod dinosaurs
 *   • Right Bay 1 (`physics`): Giant planet rim & luminous violet-gold spiral galaxy
 *   • Right Bay 2 (`ce`): Golden circuit-board highway flowing into a futuristic metropolis
 *   • Right Bay 3 (`math`): Deep sapphire-cyan aurora vista enhanced with 3D geodesic surface grids
 */
export const SUBJECT_WORLD_IMAGE_URLS: Record<SubjectId, string> = {
  bighistory: vistaBigHistoryPyramidsImg,
  chemistry: vistaChemistryCrystalsImg,
  ee: vistaEeLightningPeaksImg,
  cs: vistaCsAlgorithmicCosmosImg,
  biology: vistaBiologyWaterfallsImg,
  physics: vistaPhysicsPlanetGalaxyImg,
  ce: vistaCeCircuitMetropolisImg,
  math: macroAuroraFjordImg,
};

/** Level 3 (Lessons): Intimate Inner Wonderlands Odie flies into (strictly disjoint from parent Subject Vistas). */
export const LESSON_WORLD_IMAGE_URLS: Record<SubjectId, string> = {
  physics: innerNebulaLagoonImg,
  cs: innerNebulaLagoonImg,
  biology: innerKelpSunbeamsImg,
  chemistry: innerKelpSunbeamsImg,
  math: innerKelpSunbeamsImg,
  ce: innerGeodeCavernImg,
  ee: innerGeodeCavernImg,
  bighistory: macroStarlitCanyonImg,
};

/**
 * Resolves the 3D world panorama for a given subject & hierarchy depth,
 * guaranteeing that Subject Chambers and Subtopic Lesson Worlds NEVER share the same destination image.
 */
export function getSpatialWorldImageUrl(
  subjectId: SubjectId,
  variant: SpatialWorldVariant
): string {
  return variant === 'lessons'
    ? LESSON_WORLD_IMAGE_URLS[subjectId]
    : SUBJECT_WORLD_IMAGE_URLS[subjectId];
}

/**
 * Returns horizontal scale (1) — every one of the 8 Subject Chambers has its own dedicated world plate.
 */
export function getSpatialWorldMirrorX(
  _subjectId: SubjectId,
  _variant: SpatialWorldVariant
): 1 | -1 {
  return 1;
}

const decodedWorldCache = new Map<string, HTMLImageElement>();

/**
 * Preloads and caches a 3D world panorama with graceful fallback.
 */
export function loadSubjectWorldImage(
  subjectId: SubjectId,
  variant: SpatialWorldVariant = 'subtopics',
  onReady?: (img: HTMLImageElement) => void
): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const url = getSpatialWorldImageUrl(subjectId, variant);
  const cached = decodedWorldCache.get(url);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (onReady) {
      cached.addEventListener('load', () => onReady(cached), { once: true });
    }
    return null;
  }

  // Keep resident decoded panoramas strictly bounded on Fire TV (2) and mobile touch devices (3)
  // so repeated Great Hall <-> Subject transitions never push iOS WebKit over its Jetsam RAM ceiling.
  const isCoarseTouch =
    typeof window !== 'undefined' &&
    Boolean(
      window.matchMedia?.('(pointer: coarse)').matches ||
        window.matchMedia?.('(any-pointer: coarse)').matches ||
        (typeof navigator !== 'undefined' && (navigator.maxTouchPoints || 0) > 0)
    );
  const maxCachedPanoramas = getFireTvProfile().isFireTv ? 2 : isCoarseTouch ? 3 : Infinity;
  while (decodedWorldCache.size >= maxCachedPanoramas) {
    const oldestKey = decodedWorldCache.keys().next().value;
    if (!oldestKey) break;
    const evicted = decodedWorldCache.get(oldestKey);
    decodedWorldCache.delete(oldestKey);
    if (evicted) {
      evicted.src = '';
    }
  }

  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  decodedWorldCache.set(url, img);

  if (img.complete && img.naturalWidth > 0) {
    return img;
  }
  if (onReady) {
    img.addEventListener('load', () => onReady(img), { once: true });
  }
  return null;
}
