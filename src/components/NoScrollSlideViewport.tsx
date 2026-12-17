import React, { useLayoutEffect, useRef, useState } from 'react';
import { solveFullWidthFit } from '../engine/slideViewportMath';

interface NoScrollSlideViewportProps {
  slideKey: string;
  maxWidthClass?: string;
  animationClass?: string;
  /**
   * When true (default for reading, intro, worked, check, and summary slides),
   * the card fills the full stage height smoothly when it fits at 1.0x.
   * When false (interactive workbenches), wraps natural height and scales only if needed.
   */
  fillHeight?: boolean;
  /**
   * When true (default for reflowable prose/worked/check/summary/intro cards),
   * overflowing slides expand their logical width (`targetW / s`) before scaling by `s`
   * so the rendered card ALWAYS spans 100% of available width with ZERO scroll and
   * maximally legible typography.
   * Set false for fixed-aspect interactive widgets (`step-explore`) so they scale uniformly.
   */
  fillWidth?: boolean;
  /**
   * When true (interactive workbenches on short mobile landscape phones), keeps widgets at
   * 100% crisp 1.0x native scale with smooth vertical scrolling instead of shrinking touch sliders tiny.
   */
  allowVerticalScroll?: boolean;
  /** Tighter vertical & notch-safe horizontal padding for short mobile landscape viewports. */
  compactPadding?: boolean;
  children: React.ReactNode;
}

interface ScaleMetrics {
  key: string;
  scale: number;
  layoutWidth: number;
  layoutHeight: number;
  renderedWidth: number;
  renderedHeight: number;
}

/**
 * Zero-scroll, full-width, zero-jump lesson viewport:
 * - Measures synchronously inside `useLayoutEffect` BEFORE browser paint so a new slide
 *   never flashes at the previous slide's scale or jumps a frame later.
 * - Uses `solveFullWidthFit` on reflowable slides so tall content NEVER shrinks into
 *   a narrow central column with wasted left/right margins and NEVER scrolls.
 * - Keeps the slide entrance animation on a separate child layer so CSS keyframe
 *   `transform` never collides with inline `scale(...)`.
 */
export const NoScrollSlideViewport: React.FC<NoScrollSlideViewportProps> = ({
  slideKey,
  maxWidthClass = 'max-w-4xl',
  animationClass = '',
  fillHeight = true,
  fillWidth = true,
  allowVerticalScroll = false,
  compactPadding = false,
  children,
}) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const measureBoxRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const isMeasuringRef = useRef(false);

  const [metrics, setMetrics] = useState<ScaleMetrics>({
    key: slideKey,
    scale: 1,
    layoutWidth: 0,
    layoutHeight: 0,
    renderedWidth: 0,
    renderedHeight: 0,
  });

  useLayoutEffect(() => {
    if (allowVerticalScroll) return;
    const outer = outerRef.current;
    const measureBox = measureBoxRef.current;
    const inner = innerRef.current;
    if (!outer || !measureBox || !inner) return;

    const measure = () => {
      if (isMeasuringRef.current) return;
      isMeasuringRef.current = true;

      try {
        const style = window.getComputedStyle(outer);
        const padX =
          parseFloat(style.paddingLeft || '0') +
          parseFloat(style.paddingRight || '0');
        const padY =
          parseFloat(style.paddingTop || '0') +
          parseFloat(style.paddingBottom || '0');

        const availW = Math.max(0, outer.clientWidth - padX);
        const availH = Math.max(0, outer.clientHeight - padY);
        if (availW <= 0 || availH <= 0) return;

        // Determine the true target width honoring `maxWidthClass` (e.g. max-w-4xl on desktop, full width on mobile)
        const prevBoxWidth = measureBox.style.width;
        const prevBoxHeight = measureBox.style.height;
        const prevInnerWidth = inner.style.width;
        const prevInnerMaxWidth = inner.style.maxWidth;
        const prevInnerHeight = inner.style.height;
        const prevInnerTransform = inner.style.transform;
        const prevInnerPosition = inner.style.position;

        // Measure cleanly at unscaled natural box width (ignoring previous scale/height overrides)
        measureBox.style.width = '';
        measureBox.style.height = '';
        inner.style.position = 'static';
        inner.style.transform = 'none';
        inner.style.height = 'auto';
        inner.style.width = '100%';
        inner.style.maxWidth = 'none';

        const targetW = Math.min(availW, Math.max(1, measureBox.clientWidth || availW));

        let nextMetrics: ScaleMetrics;

        if (fillWidth) {
          const fit = solveFullWidthFit(
            targetW,
            availH,
            (testW) => {
              inner.style.width = `${testW}px`;
              // Force synchronous reflow to read exact height at this reflowed line length
              return Math.max(inner.offsetHeight, inner.scrollHeight);
            },
            { minScale: 0.48, tolerancePx: 2, iterations: 11 }
          );

          nextMetrics = {
            key: slideKey,
            scale: fit.scale,
            layoutWidth: fit.layoutWidth,
            layoutHeight: fit.layoutHeight,
            renderedWidth: fit.renderedWidth,
            renderedHeight: fit.renderedHeight,
          };
        } else {
          // Fixed-aspect interactive widgets (`step-explore`): uniform scale-to-fit both axes
          inner.style.width = `${targetW}px`;
          const naturalW = Math.max(inner.offsetWidth, inner.scrollWidth, targetW);
          const naturalH = Math.max(inner.offsetHeight, inner.scrollHeight);
          const hRatio = naturalH > availH + 2 ? availH / naturalH : 1;
          const wRatio = naturalW > availW + 2 ? availW / naturalW : 1;
          const nextScale = Math.max(0.45, Math.min(1, hRatio, wRatio));

          nextMetrics = {
            key: slideKey,
            scale: nextScale,
            layoutWidth: naturalW,
            layoutHeight: naturalH,
            renderedWidth: Math.ceil(naturalW * nextScale),
            renderedHeight: Math.ceil(naturalH * nextScale),
          };
        }

        // Restore inline styles prior to React state reconciliation
        measureBox.style.width = prevBoxWidth;
        measureBox.style.height = prevBoxHeight;
        inner.style.width = prevInnerWidth;
        inner.style.maxWidth = prevInnerMaxWidth;
        inner.style.height = prevInnerHeight;
        inner.style.transform = prevInnerTransform;
        inner.style.position = prevInnerPosition;

        setMetrics((prev) => {
          if (
            prev.key === nextMetrics.key &&
            Math.abs(prev.scale - nextMetrics.scale) < 0.004 &&
            Math.abs(prev.layoutWidth - nextMetrics.layoutWidth) < 2 &&
            Math.abs(prev.layoutHeight - nextMetrics.layoutHeight) < 2 &&
            Math.abs(prev.renderedWidth - nextMetrics.renderedWidth) < 2 &&
            Math.abs(prev.renderedHeight - nextMetrics.renderedHeight) < 2
          ) {
            return prev;
          }
          return nextMetrics;
        });
      } finally {
        isMeasuringRef.current = false;
      }
    };

    // Synchronous pre-paint measurement eliminates 1-frame layout jump
    measure();

    const ro = new ResizeObserver(() => {
      if (!isMeasuringRef.current) {
        measure();
      }
    });
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [slideKey, fillHeight, fillWidth, maxWidthClass, allowVerticalScroll]);

  if (allowVerticalScroll) {
    return (
      <div
        ref={outerRef}
        data-testid="lesson-stage-viewport"
        data-landscape-scroll="true"
        className={`relative flex min-h-0 flex-1 w-full justify-center overflow-y-auto overflow-x-clip overscroll-contain ${
          compactPadding ? 'px-safe-x py-1.5' : 'px-2.5 py-2.5 sm:px-6 sm:py-4'
        }`}
      >
        <div
          key={slideKey}
          className={`min-w-0 w-full ${maxWidthClass} h-fit pb-2 ${animationClass}`}
        >
          {children}
        </div>
      </div>
    );
  }

  // Never carry over a previous slide's scale onto a newly mounted slide
  const activeMetrics =
    metrics.key === slideKey
      ? metrics
      : {
          key: slideKey,
          scale: 1,
          layoutWidth: 0,
          layoutHeight: 0,
          renderedWidth: 0,
          renderedHeight: 0,
        };

  const isScaled =
    activeMetrics.scale < 0.996 &&
    activeMetrics.layoutHeight > 0 &&
    activeMetrics.layoutWidth > 0;

  return (
    <div
      ref={outerRef}
      data-testid="lesson-stage-viewport"
      className={`relative flex min-h-0 flex-1 w-full justify-center overflow-clip ${
        compactPadding ? 'px-safe-x py-1.5' : 'px-2.5 py-2.5 sm:px-6 sm:py-4'
      } ${fillHeight && !isScaled ? 'items-stretch' : 'items-center'}`}
    >
      <div
        ref={measureBoxRef}
        className={`relative ${
          isScaled
            ? 'shrink-0'
            : `flex min-w-0 max-w-full w-full ${maxWidthClass} justify-center ${fillHeight ? 'h-full' : ''}`
        }`}
        style={
          isScaled
            ? {
                width: `${activeMetrics.renderedWidth}px`,
                height: `${activeMetrics.renderedHeight}px`,
              }
            : undefined
        }
      >
        <div
          ref={innerRef}
          className={
            isScaled
              ? ''
              : `min-w-0 max-w-full w-full ${fillHeight ? 'flex h-full flex-col' : ''}`
          }
          style={
            isScaled
              ? {
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: `${activeMetrics.layoutWidth}px`,
                  maxWidth: 'none',
                  transform: `scale(${activeMetrics.scale})`,
                  transformOrigin: 'top left',
                }
              : undefined
          }
        >
          <div
            key={slideKey}
            className={`min-w-0 w-full ${
              fillHeight && !isScaled ? 'flex min-h-0 flex-1 flex-col' : ''
            } ${animationClass}`}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
