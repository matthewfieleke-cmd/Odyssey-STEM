/**
 * Pure, deterministic Interior <-> Exterior GPU Zone Streaming & Culling Controller
 * for "The Great Hall of Odysseus".
 *
 * Delivers two complementary mobile/desktop wins:
 *   1. Draw-call culling (`computeInteriorDetailVisible`): hides strictly-interior Great Hall
 *      meshes/lights while Odysseus is outside in the walled courtyard with the oak doors shut,
 *      so GPU frame time is spent purely on the sunlit courtyard.
 *   2. Hysteresis-guarded GPU eviction (`stepZoneStreamingState`): on VRAM-constrained tiers
 *      (`balanced` / `lite`), releases heavy interior-only GLBs (3 Marble Statues + Stairwell
 *      Portraits) while exploring the courtyard, and releases exterior GLBs (Trees, Sculpted
 *      Flora, and outdoor Wildlife) after returning deep inside the Great Hall — guaranteeing
 *      the two worlds never sit concurrently in iPhone Safari's Jetsam budget!
 */

export interface ZoneStreamingState {
  interiorAssetsLoaded: boolean;
  courtyardFoliageLoaded: boolean;
  courtyardWildlifeLoaded: boolean;
  outsidePersistSec: number;
  deepInsidePersistSec: number;
}

export interface ZoneStreamingInput {
  /** True on VRAM-constrained tiers (`balanced` / `lite`); false keeps both zones resident once loaded. */
  readonly enableEviction: boolean;
  readonly dtSec: number;
  readonly wizardZ: number;
  readonly entranceDoorOpen01: number;
  readonly outdoorBlend01: number;
  readonly showExteriorWorld: boolean;
  readonly peacockInsideHall: boolean;
  /** True while any European Robin is flying through the open doorway or touring inside the Great Hall. */
  readonly birdInsideHall?: boolean;
  /** True when the active wildlife/focus camera is inside the Great Hall nave (e.g. riding a robin indoors). */
  readonly cameraInsideHall?: boolean;
  /** When true, preloads courtyard foliage, trees, and wildlife BEFORE opening the oak entrance doors! */
  readonly preloadCourtyard?: boolean;
}

export interface ZoneStreamingStepResult {
  readonly interiorDetailVisible: boolean;
  readonly loadInterior: boolean;
  readonly unloadInterior: boolean;
  readonly loadCourtyardFoliage: boolean;
  readonly unloadCourtyardFoliage: boolean;
  readonly loadCourtyardWildlife: boolean;
  readonly unloadCourtyardWildlife: boolean;
}

/**
 * Returns `false` when Odysseus is outside the Great Hall south wall (`z > 6.2m`) with the
 * giant oak entrance doors firmly closed (`open01 < 0.03`) and full outdoor atmosphere active.
 * Immediately returns `true` the instant the doors begin to crack open or Odysseus nears the porch.
 */
export function computeInteriorDetailVisible(
  wizardZ: number,
  entranceDoorOpen01: number,
  outdoorBlend01: number
): boolean {
  if (entranceDoorOpen01 >= 0.03) return true;
  if (wizardZ <= 6.2) return true;
  if (outdoorBlend01 <= 0.92) return true;
  return false;
}

export function createZoneStreamingState(initialInteriorLoaded = true): ZoneStreamingState {
  return {
    interiorAssetsLoaded: initialInteriorLoaded,
    courtyardFoliageLoaded: false,
    courtyardWildlifeLoaded: false,
    outsidePersistSec: 0,
    deepInsidePersistSec: 0,
  };
}

const INTERIOR_EVICT_DELAY_SEC = 4.0;
const COURTYARD_EVICT_DELAY_SEC = 8.0;

/**
 * Advances interior/exterior streaming hysteresis by `dtSec` and returns exact one-shot
 * load/unload triggers for the Great Hall stage.
 */
export function stepZoneStreamingState(
  state: ZoneStreamingState,
  input: ZoneStreamingInput
): ZoneStreamingStepResult {
  const dt = Number.isFinite(input.dtSec) && input.dtSec > 0 ? Math.min(0.25, input.dtSec) : 0;
  const cameraInside = Boolean(input.cameraInsideHall);
  const interiorDetailVisible =
    cameraInside ||
    computeInteriorDetailVisible(
      input.wizardZ,
      input.entranceDoorOpen01,
      input.outdoorBlend01
    );

  let loadInterior = false;
  let unloadInterior = false;
  let loadCourtyardFoliage = false;
  let unloadCourtyardFoliage = false;
  let loadCourtyardWildlife = false;
  let unloadCourtyardWildlife = false;

  // 1. Exterior load trigger: pre-generates trees, flora, countryside & wildlife BEFORE opening doors
  //    when `preloadCourtyard` is enabled, AND always loads whenever exterior becomes visible!
  if (input.showExteriorWorld || input.preloadCourtyard) {
    if (!state.courtyardFoliageLoaded) {
      state.courtyardFoliageLoaded = true;
      loadCourtyardFoliage = true;
    }
    if (!state.courtyardWildlifeLoaded) {
      state.courtyardWildlifeLoaded = true;
      loadCourtyardWildlife = true;
    }
  }

  // 2. Interior reload trigger (ensure statues & portraits are back BEFORE Odysseus or focused bird enters)
  const nearingInteriorReturn =
    cameraInside ||
    input.wizardZ < 9.5 ||
    input.entranceDoorOpen01 > 0.05 ||
    !input.showExteriorWorld;

  if (nearingInteriorReturn && !state.interiorAssetsLoaded) {
    state.interiorAssetsLoaded = true;
    loadInterior = true;
  }

  if (!input.enableEviction) {
    state.outsidePersistSec = 0;
    state.deepInsidePersistSec = 0;
    return {
      interiorDetailVisible,
      loadInterior,
      unloadInterior,
      loadCourtyardFoliage,
      unloadCourtyardFoliage,
      loadCourtyardWildlife,
      unloadCourtyardWildlife,
    };
  }

  // 3. Evict heavy interior-only GLBs (marble statues + portraits) when clearly out in the courtyard
  const safelyOutsideInCourtyard =
    !cameraInside &&
    ((input.wizardZ > 11.5 && input.entranceDoorOpen01 < 0.05) ||
      input.wizardZ > 16.5);

  if (safelyOutsideInCourtyard) {
    state.outsidePersistSec += dt;
    if (state.interiorAssetsLoaded && state.outsidePersistSec >= INTERIOR_EVICT_DELAY_SEC) {
      state.interiorAssetsLoaded = false;
      unloadInterior = true;
    }
  } else {
    state.outsidePersistSec = 0;
  }

  // 4. Evict courtyard GLBs when Odysseus returns deep inside the Great Hall with doors closed
  const safelyDeepInsideHall =
    !input.showExteriorWorld &&
    !input.preloadCourtyard &&
    input.wizardZ < -9.0 &&
    input.entranceDoorOpen01 < 0.05;

  if (safelyDeepInsideHall) {
    state.deepInsidePersistSec += dt;
    if (state.deepInsidePersistSec >= COURTYARD_EVICT_DELAY_SEC) {
      if (state.courtyardFoliageLoaded) {
        state.courtyardFoliageLoaded = false;
        unloadCourtyardFoliage = true;
      }
      // Never evict wildlife while the Peacock OR an interior-touring Robin is actively visiting inside!
      if (state.courtyardWildlifeLoaded && !input.peacockInsideHall && !input.birdInsideHall) {
        state.courtyardWildlifeLoaded = false;
        unloadCourtyardWildlife = true;
      }
    }
  } else {
    state.deepInsidePersistSec = 0;
  }

  return {
    interiorDetailVisible,
    loadInterior,
    unloadInterior,
    loadCourtyardFoliage,
    unloadCourtyardFoliage,
    loadCourtyardWildlife,
    unloadCourtyardWildlife,
  };
}
