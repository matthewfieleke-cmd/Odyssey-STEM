import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeContainerScrollTop,
  measureUnscaledContainerItem,
  planSequentialRunStart,
  stepSequentialTick,
} from '../engine/sequentialPlayback';

export interface UseSequentialStepperOptions {
  /** Current step value owned by the widget (or pass undefined to let hook own it). */
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  /** Minimum / initial step (e.g. 0 for pre-first-step, 1 for 1-indexed traces). */
  minStep: number;
  /** Target step where sequential playback should stop (e.g. totalSteps or pauseTarget). */
  targetStep: number;
  /** Delay in ms between sequential steps. Defaults to 400ms. */
  intervalMs?: number;
  /** Optional predicate that halts playback early (e.g. inline prediction gate). */
  shouldPause?: boolean;
}

export interface SequentialStepperControls {
  isPlaying: boolean;
  /** Toggles sequential playback: pauses if playing, rewinds & plays if at target, or plays forward. */
  toggleRun: (overrideTarget?: number) => void;
  /** Stops sequential playback immediately (call on manual Step, Reset, or edits). */
  stop: () => void;
}

/**
 * Reusable controller hook that turns any discrete `step` / `setStep` simulator
 * into a smooth sequential step-by-step player rather than teleporting to the end.
 */
export function useSequentialStepper({
  step,
  setStep,
  minStep,
  targetStep,
  intervalMs = 400,
  shouldPause = false,
}: UseSequentialStepperOptions): SequentialStepperControls {
  const [isPlaying, setIsPlaying] = useState(false);
  const activeTargetRef = useRef<number>(targetStep);

  // Keep target ref synced unless an explicit override target (like "Run 8 s" out of 12) is active
  const [customTarget, setCustomTarget] = useState<number | null>(null);
  const effectiveTarget = customTarget !== null ? Math.min(customTarget, targetStep) : targetStep;
  activeTargetRef.current = effectiveTarget;

  const stop = useCallback(() => {
    setIsPlaying(false);
    setCustomTarget(null);
  }, []);

  const toggleRun = useCallback(
    (overrideTarget?: number) => {
      if (isPlaying) {
        stop();
        return;
      }
      const goal =
        typeof overrideTarget === 'number'
          ? Math.min(overrideTarget, targetStep)
          : targetStep;
      setCustomTarget(typeof overrideTarget === 'number' ? goal : null);
      activeTargetRef.current = goal;

      const plan = planSequentialRunStart({
        currentStep: step,
        minStep,
        targetStep: goal,
      });
      setStep(plan.immediateStep);
      setIsPlaying(plan.shouldContinuePlaying);
    },
    [isPlaying, minStep, setStep, step, stop, targetStep]
  );

  useEffect(() => {
    if (!isPlaying) return;
    if (shouldPause || step >= effectiveTarget) {
      setIsPlaying(false);
      setCustomTarget(null);
      return;
    }

    const timer = window.setTimeout(() => {
      const res = stepSequentialTick({
        currentStep: step,
        targetStep: activeTargetRef.current,
      });
      setStep(res.nextStep);
      if (res.reachedTarget) {
        setIsPlaying(false);
        setCustomTarget(null);
      }
    }, intervalMs);

    return () => window.clearTimeout(timer);
  }, [effectiveTarget, intervalMs, isPlaying, setStep, shouldPause, step]);

  return {
    isPlaying,
    toggleRun,
    stop,
  };
}

/**
 * Scrolls an active item smoothly into view *strictly inside* its scrollable
 * parent container (never invoking `element.scrollIntoView()`, which can shift
 * the outer mobile landscape viewport), while compensating for any ancestor
 * CSS `transform: scale(...)`.
 */
export function scrollActiveChildInContainer(
  container: HTMLElement | null,
  activeItem: HTMLElement | null,
  paddingPx = 8
): void {
  if (!container || !activeItem) return;

  const containerRect = container.getBoundingClientRect();
  const itemRect = activeItem.getBoundingClientRect();
  const { itemOffsetTop, itemOffsetHeight } = measureUnscaledContainerItem({
    containerRectTop: containerRect.top,
    containerRectHeight: containerRect.height,
    containerClientHeight: container.clientHeight,
    containerScrollTop: container.scrollTop,
    itemRectTop: itemRect.top,
    itemRectHeight: itemRect.height,
  });

  const nextTop = computeContainerScrollTop({
    containerScrollTop: container.scrollTop,
    containerClientHeight: container.clientHeight,
    itemOffsetTop,
    itemOffsetHeight,
    paddingPx,
  });

  if (nextTop !== null) {
    container.scrollTo({ top: nextTop, behavior: 'smooth' });
  }
}

