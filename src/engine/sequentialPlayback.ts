/**
 * Pure state transition and container-scoped scroll calculations for
 * sequential step-by-step playback across Odyssey interactive labs.
 *
 * Ensures "Run" / "Run All" / "Run to End" buttons advance visibly one step
 * at a time instead of teleporting instantaneously to the final state, and
 * keeps active program/code rows visible inside their inner scroll container
 * without scrolling the outer mobile landscape viewport.
 */

export interface SequentialRunTriggerInput {
  currentStep: number;
  minStep: number;
  targetStep: number;
}

export interface SequentialRunTriggerPlan {
  /** Next step value to apply immediately on clicking Run. */
  immediateStep: number;
  /** Whether a recurring timer should continue advancing toward targetStep. */
  shouldContinuePlaying: boolean;
}

/**
 * Computes the immediate step transition when a learner presses a sequential
 * "Run" button:
 * - If already at or past `targetStep`, rewinds to `minStep` first so the
 *   learner sees the initial state before step-by-step progression begins.
 * - Otherwise advances immediately by +1 step for zero perceived click lag,
 *   and continues playing on a timer if `immediateStep < targetStep`.
 */
export function planSequentialRunStart({
  currentStep,
  minStep,
  targetStep,
}: SequentialRunTriggerInput): SequentialRunTriggerPlan {
  const safeMin = Math.min(minStep, targetStep);
  if (targetStep <= safeMin) {
    return {
      immediateStep: safeMin,
      shouldContinuePlaying: false,
    };
  }

  if (currentStep >= targetStep) {
    return {
      immediateStep: safeMin,
      shouldContinuePlaying: safeMin < targetStep,
    };
  }

  const clampedCurrent = Math.max(safeMin, currentStep);
  const nextStep = Math.min(clampedCurrent + 1, targetStep);
  return {
    immediateStep: nextStep,
    shouldContinuePlaying: nextStep < targetStep,
  };
}

export interface SequentialTickInput {
  currentStep: number;
  targetStep: number;
}

export interface SequentialTickResult {
  nextStep: number;
  reachedTarget: boolean;
}

/**
 * Advances a playing sequential stepper by exactly one step toward `targetStep`.
 */
export function stepSequentialTick({
  currentStep,
  targetStep,
}: SequentialTickInput): SequentialTickResult {
  if (currentStep >= targetStep) {
    return {
      nextStep: currentStep,
      reachedTarget: true,
    };
  }
  const nextStep = Math.min(currentStep + 1, targetStep);
  return {
    nextStep,
    reachedTarget: nextStep >= targetStep,
  };
}

export interface ContainerScrollInput {
  containerScrollTop: number;
  containerClientHeight: number;
  /** Item top position relative to the scrollable container's content origin. */
  itemOffsetTop: number;
  itemOffsetHeight: number;
  paddingPx?: number;
}

/**
 * Computes a new `scrollTop` for an inner scrollable list (such as a Program
 * Queue or Code Listing) so the active item stays comfortably visible without
 * calling `element.scrollIntoView()` (which can shift outer mobile viewports).
 * Returns `null` if the item is already fully visible within the padded view.
 */
export function computeContainerScrollTop({
  containerScrollTop,
  containerClientHeight,
  itemOffsetTop,
  itemOffsetHeight,
  paddingPx = 8,
}: ContainerScrollInput): number | null {
  if (containerClientHeight <= 0) return null;

  const visibleTop = containerScrollTop + paddingPx;
  const visibleBottom = containerScrollTop + containerClientHeight - paddingPx;
  const itemTop = itemOffsetTop;
  const itemBottom = itemOffsetTop + itemOffsetHeight;

  if (itemTop >= visibleTop && itemBottom <= visibleBottom) {
    return null;
  }

  if (itemTop < visibleTop) {
    return Math.max(0, itemTop - paddingPx);
  }

  return Math.max(0, itemBottom - containerClientHeight + paddingPx);
}

export interface ScaledContainerMeasurementInput {
  containerRectTop: number;
  containerRectHeight: number;
  containerClientHeight: number;
  containerScrollTop: number;
  itemRectTop: number;
  itemRectHeight: number;
}

/**
 * Converts `getBoundingClientRect()` coordinates into unscaled `scrollTop`
 * layout coordinates, compensating for any ancestor CSS `transform: scale(...)`
 * (such as `NoScrollSlideViewport` on mobile landscape).
 */
export function measureUnscaledContainerItem({
  containerRectTop,
  containerRectHeight,
  containerClientHeight,
  containerScrollTop,
  itemRectTop,
  itemRectHeight,
}: ScaledContainerMeasurementInput): { itemOffsetTop: number; itemOffsetHeight: number } {
  const rawScale =
    containerClientHeight > 0 && containerRectHeight > 0
      ? containerRectHeight / containerClientHeight
      : 1;
  const scaleY = Number.isFinite(rawScale) && rawScale > 0.05 ? rawScale : 1;

  return {
    itemOffsetTop: (itemRectTop - containerRectTop) / scaleY + containerScrollTop,
    itemOffsetHeight: itemRectHeight / scaleY,
  };
}

