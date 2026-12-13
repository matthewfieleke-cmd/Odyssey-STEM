/**
 * Pure layout-reflow solver for zero-scroll, full-width lesson slides.
 *
 * When a reflowable card's natural height at `targetW` exceeds `availH`,
 * naive uniform scaling (`scale = availH / naturalH` at `width = targetW`)
 * leaves huge empty left/right margins (`renderedW = targetW * scale`) and
 * shrinks typography much more than necessary.
 *
 * Instead, laying out the card at an expanded logical width `layoutW = targetW / s`
 * and scaling by `s` guarantees:
 *   1. `renderedWidth = layoutW * s === targetW` (100% full available width!)
 *   2. `renderedHeight = measureHeightAtWidth(layoutW) * s <= availH` (ZERO scroll!)
 *   3. Because prose reflows into wider lines, height falls ~1/layoutW, so
 *      `s ≈ sqrt(availH / naturalH)` — dramatically larger, sharper typography.
 */

export interface FullWidthFitResult {
  /** Uniform CSS scale factor in `(0, 1]`. */
  scale: number;
  /** Logical CSS width to apply to the inner element before scaling. */
  layoutWidth: number;
  /** Measured unscaled height at `layoutWidth`. */
  layoutHeight: number;
  /** Final rendered width in viewport pixels (`Math.round(layoutWidth * scale)`). */
  renderedWidth: number;
  /** Final rendered height in viewport pixels (`Math.ceil(layoutHeight * scale)`). */
  renderedHeight: number;
}

export interface FullWidthFitOptions {
  /** Minimum allowable scale floor (default 0.45). */
  minScale?: number;
  /** Pixel tolerance before triggering scale-down (default 2). */
  tolerancePx?: number;
  /** Binary search iterations (default 11 -> < 0.0005 scale precision). */
  iterations?: number;
}

/**
 * Finds the largest scale `s ∈ [minScale, 1]` such that laying out the content at
 * `layoutW = targetW / s` produces a scaled height `measureHeightAtWidth(layoutW) * s <= availH`.
 *
 * If the content already fits at `s = 1` (`h(targetW) <= availH + tolerancePx`),
 * returns `{ scale: 1, layoutWidth: targetW, ... }` with a single measurement.
 */
export function solveFullWidthFit(
  targetW: number,
  availH: number,
  measureHeightAtWidth: (layoutWidth: number) => number,
  options: FullWidthFitOptions = {}
): FullWidthFitResult {
  const safeTargetW = Math.max(1, targetW);
  const safeAvailH = Math.max(1, availH);
  const minScale = Math.max(0.25, Math.min(0.95, options.minScale ?? 0.45));
  const tolerancePx = options.tolerancePx ?? 2;
  const iterations = options.iterations ?? 11;

  const baseH = Math.max(1, measureHeightAtWidth(safeTargetW));
  if (baseH <= safeAvailH + tolerancePx) {
    return {
      scale: 1,
      layoutWidth: safeTargetW,
      layoutHeight: baseH,
      renderedWidth: Math.round(safeTargetW),
      renderedHeight: Math.ceil(baseH),
    };
  }

  // Binary search for the highest scale `s` in `[minScale, 1]` whose scaled height fits `safeAvailH`.
  let lo = minScale;
  let hi = 1;
  let bestS = minScale;
  let bestW = safeTargetW / minScale;
  let bestH = Math.max(1, measureHeightAtWidth(bestW));

  // If even at minScale it still overflows vertically, compute exact uniform fallback so it NEVER scrolls.
  if (bestH * minScale > safeAvailH + tolerancePx) {
    const exactFallbackScale = Math.max(0.25, Math.min(minScale, safeAvailH / bestH));
    return {
      scale: exactFallbackScale,
      layoutWidth: bestW,
      layoutHeight: bestH,
      renderedWidth: Math.round(bestW * exactFallbackScale),
      renderedHeight: Math.ceil(bestH * exactFallbackScale),
    };
  }

  for (let i = 0; i < iterations; i++) {
    const mid = (lo + hi) * 0.5;
    const w = safeTargetW / mid;
    const h = Math.max(1, measureHeightAtWidth(w));
    if (h * mid <= safeAvailH) {
      bestS = mid;
      bestW = w;
      bestH = h;
      lo = mid;
    } else {
      hi = mid;
    }
  }

  // Final safety clamp: never allow scaled height to exceed availH due to subpixel rounding.
  const renderedHeight = Math.min(Math.ceil(bestH * bestS), Math.floor(safeAvailH));

  return {
    scale: bestS,
    layoutWidth: bestW,
    layoutHeight: bestH,
    renderedWidth: Math.round(safeTargetW),
    renderedHeight,
  };
}
