import { useEffect, useRef } from 'react';
import {
  createOdysseyGamepadTracker,
  sampleOdysseyGamepad,
} from '../engine/odysseyGamepad';
import {
  computeSliderStepValue,
  createDirectionalRepeatState,
  findNextSpatialFocusTarget,
  isTvBackKey,
  isTvSelectKey,
  mapKeyToSpatialDirection,
  stepDirectionalRepeat,
  type SpatialCandidate,
  type SpatialDirection,
} from '../engine/spatialFocusNav';
import { getFireTvProfile } from '../engine/fireTvProfile';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled]):not([tabindex="-1"])',
  'a[href]:not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[role="button"]:not([aria-disabled="true"]):not([tabindex="-1"])',
  '[role="slider"]:not([aria-disabled="true"]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function isTextEntryElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return (
      type === 'text' ||
      type === 'search' ||
      type === 'number' ||
      type === 'email' ||
      type === 'url' ||
      type === 'password'
    );
  }
  return (el as HTMLElement).isContentEditable;
}

function isRangeSlider(el: Element | null): el is HTMLInputElement {
  return Boolean(
    el &&
      el.tagName === 'INPUT' &&
      ((el as HTMLInputElement).type || '').toLowerCase() === 'range'
  );
}

function setNativeRangeValue(slider: HTMLInputElement, nextValue: number): void {
  const proto = window.HTMLInputElement?.prototype;
  const setter = proto
    ? Object.getOwnPropertyDescriptor(proto, 'value')?.set
    : undefined;
  if (setter) {
    setter.call(slider, String(nextValue));
  } else {
    slider.value = String(nextValue);
  }
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  slider.dispatchEvent(new Event('change', { bubbles: true }));
}

function getVisibleElementRect(el: HTMLElement): DOMRect | null {
  if (el.hidden || el.getAttribute('aria-hidden') === 'true') {
    return null;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width <= 4 || rect.height <= 4) {
    return null;
  }
  const style = window.getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none' || style.opacity === '0') {
    return null;
  }
  return rect;
}

function isElementVisible(el: HTMLElement): boolean {
  return getVisibleElementRect(el) !== null;
}

function collectSpatialCandidates(root: ParentNode): SpatialCandidate<HTMLElement>[] {
  // If an open modal dialog is present inside the root, scope spatial focus strictly inside it!
  const openDialog = root.querySelector<HTMLElement>(
    '[role="dialog"]:not([aria-hidden="true"]), dialog[open]'
  );
  const scope: ParentNode = openDialog ?? root;
  const nodes = scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  const out: SpatialCandidate<HTMLElement>[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    const r = getVisibleElementRect(el);
    if (!r) continue;
    out.push({
      id: el,
      rect: {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      },
    });
  }
  return out;
}

export function setTvNavModeActive(active: boolean): void {
  if (typeof document === 'undefined') return;
  if (active) {
    document.documentElement.dataset.tvNav = 'true';
  } else {
    delete document.documentElement.dataset.tvNav;
  }
}

// Stack of currently enabled TV spatial navigation owners so overlays/modals cleanly take precedence
const activeNavStack: symbol[] = [];

export interface UseTvSpatialNavigationOptions {
  /** Container ref bounding spatial navigation (defaults to document.body). */
  containerRef?: React.RefObject<HTMLElement | null>;
  /** Enable/disable hook (defaults to true). */
  enabled?: boolean;
  /** Called when Fire TV Remote Back or Gamepad B is pressed. */
  onBack?: () => void;
  /** Called when Gamepad LB (previous page/slide) is pressed. */
  onPrevPage?: () => void;
  /** Called when Gamepad RB (next page/slide) is pressed. */
  onNextPage?: () => void;
  /** Dependency key that triggers smart initial focus when in TV/gamepad nav mode (e.g. active slide index). */
  focusResetKey?: string | number;
  /** Preferred CSS selector to focus first after `focusResetKey` changes in TV nav mode. */
  preferredFocusSelector?: string;
}

/**
 * Adds full Amazon Fire TV Remote + Luna/Xbox Gamepad spatial D-pad navigation to any
 * 2D screen (Lessons, Modals, Menus) with ZERO visual or behavioral overhead for desktop mouse users.
 */
export function useTvSpatialNavigation(options: UseTvSpatialNavigationOptions): void {
  const {
    containerRef,
    enabled = true,
    onBack,
    onPrevPage,
    onNextPage,
    focusResetKey,
    preferredFocusSelector,
  } = options;

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const onPrevPageRef = useRef(onPrevPage);
  onPrevPageRef.current = onPrevPage;
  const onNextPageRef = useRef(onNextPage);
  onNextPageRef.current = onNextPage;

  // Smart focus restoration when changing lesson slides while TV / controller mode is active
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    const tvActive =
      document.documentElement.dataset.tvNav === 'true' || getFireTvProfile().isFireTv;
    if (!tvActive) return;

    const timer = window.setTimeout(() => {
      const root = containerRef?.current ?? document.body;
      if (!root) return;
      if (preferredFocusSelector) {
        const preferred = root.querySelector<HTMLElement>(preferredFocusSelector);
        if (preferred && isElementVisible(preferred)) {
          preferred.focus({ preventScroll: true });
          return;
        }
      }
      const candidates = collectSpatialCandidates(root);
      if (candidates.length > 0) {
        candidates[0].id.focus({ preventScroll: true });
      }
    }, 45);
    return () => window.clearTimeout(timer);
  }, [enabled, focusResetKey, preferredFocusSelector, containerRef]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const ownerToken = Symbol('tv-spatial-nav');
    activeNavStack.push(ownerToken);
    const isTopmostOwner = () =>
      activeNavStack[activeNavStack.length - 1] === ownerToken;

    const moveFocus = (direction: SpatialDirection): boolean => {
      const root = containerRef?.current ?? document.body;
      if (!root) return false;

      const activeEl = document.activeElement as HTMLElement | null;

      // Range sliders: Left/Right smoothly scrubs the simulation parameter; Up/Down exits the slider
      if (isRangeSlider(activeEl) && (direction === 'left' || direction === 'right')) {
        const nextVal = computeSliderStepValue({
          value: Number.parseFloat(activeEl.value),
          min: Number.parseFloat(activeEl.min),
          max: Number.parseFloat(activeEl.max),
          step: activeEl.step,
          deltaSign: direction === 'right' ? 1 : -1,
        });
        setNativeRangeValue(activeEl, nextVal);
        return true;
      }

      const candidates = collectSpatialCandidates(root);
      if (candidates.length === 0) return false;

      const isActiveInside = Boolean(activeEl && root.contains(activeEl) && isElementVisible(activeEl));
      if (!isActiveInside || !activeEl) {
        candidates[0].id.focus({ preventScroll: true });
        return true;
      }

      const r = activeEl.getBoundingClientRect();
      const others = candidates.filter((c) => c.id !== activeEl);
      const next = findNextSpatialFocusTarget(
        {
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        },
        others,
        direction
      );

      if (next) {
        next.focus({ preventScroll: true });
        next.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        return true;
      }
      return false;
    };

    const activateFocused = () => {
      const root = containerRef?.current ?? document.body;
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && root.contains(activeEl) && isElementVisible(activeEl)) {
        if (!isRangeSlider(activeEl)) {
          activeEl.click();
        }
        return;
      }
      const candidates = collectSpatialCandidates(root);
      if (candidates.length > 0) {
        candidates[0].id.focus({ preventScroll: true });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isTopmostOwner()) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const inTextEntry = isTextEntryElement(activeEl);

      if (isTvBackKey(e.key, inTextEntry)) {
        if (onBackRef.current) {
          e.preventDefault();
          e.stopImmediatePropagation();
          setTvNavModeActive(true);
          onBackRef.current();
        }
        return;
      }

      if (isTvSelectKey(e.key) && e.key !== 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        setTvNavModeActive(true);
        activateFocused();
        return;
      }

      const dir = mapKeyToSpatialDirection(e.key) ?? mapKeyToSpatialDirection(e.code);
      if (dir) {
        // Inside standard text input, let Left/Right move cursor; Up/Down exits cleanly
        if (inTextEntry && (dir === 'left' || dir === 'right')) {
          return;
        }
        setTvNavModeActive(true);
        const handled = moveFocus(dir);
        if (handled) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }
    };

    // Hide TV focus styling the moment a desktop user moves or clicks a mouse
    let lastMouseX = -1;
    let lastMouseY = -1;
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.pointerType === 'touch') {
        setTvNavModeActive(false);
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (lastMouseX < 0) {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        return;
      }
      if (Math.hypot(e.clientX - lastMouseX, e.clientY - lastMouseY) > 16) {
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        if (!getFireTvProfile().isFireTv) {
          setTvNavModeActive(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Gamepad polling loop for Luna / Xbox / Standard W3C controllers inside 2D Lessons & Modals.
    // Sleeps with ZERO background timers when no gamepad is connected (wakes on `gamepadconnected`).
    let cancelled = false;
    let rafId = 0;
    let lastMs = performance.now();
    let tracker = createOdysseyGamepadTracker();
    let repeatState = createDirectionalRepeatState();
    let prevLb = false;
    let prevRb = false;

    const pollGamepad = (nowMs: number) => {
      if (cancelled) return;
      const dtMs = Math.min(80, Math.max(8, nowMs - lastMs));
      lastMs = nowMs;

      const pads = navigator.getGamepads?.();
      const sample = sampleOdysseyGamepad(pads, tracker);
      tracker = sample.tracker;

      if (!sample.connected) {
        rafId = 0;
        return;
      }

      if (!isTopmostOwner()) {
        rafId = window.requestAnimationFrame(pollGamepad);
        return;
      }

      // Determine cardinal input from D-Pad or Left Stick
      let dir: SpatialDirection | null = null;
      if (tracker.dpadUp) dir = 'up';
      else if (tracker.dpadDown) dir = 'down';
      else if (tracker.dpadLeft) dir = 'left';
      else if (tracker.dpadRight) dir = 'right';
      else if (Math.abs(sample.moveRight) > 0.45 || Math.abs(sample.moveForward) > 0.45) {
        if (Math.abs(sample.moveRight) >= Math.abs(sample.moveForward)) {
          dir = sample.moveRight > 0 ? 'right' : 'left';
        } else {
          dir = sample.moveForward > 0 ? 'up' : 'down';
        }
      }

      const rep = stepDirectionalRepeat(repeatState, dir, dtMs);
      repeatState = rep.nextState;
      if (rep.firedDir) {
        setTvNavModeActive(true);
        moveFocus(rep.firedDir);
      }

      if (sample.justPressed.a) {
        setTvNavModeActive(true);
        activateFocused();
      } else if (sample.justPressed.b) {
        setTvNavModeActive(true);
        onBackRef.current?.();
      }

      // LB (btn 4) / RB (btn 5) page/slide step shortcuts on controllers
      const activePad = pads
        ? Array.from(pads).find((p) => p && p.connected !== false)
        : null;
      const lbDown = Boolean(activePad?.buttons?.[4]?.pressed);
      const rbDown = Boolean(activePad?.buttons?.[5]?.pressed);
      if (lbDown && !prevLb) {
        setTvNavModeActive(true);
        onPrevPageRef.current?.();
      } else if (rbDown && !prevRb) {
        setTvNavModeActive(true);
        onNextPageRef.current?.();
      }
      prevLb = lbDown;
      prevRb = rbDown;

      rafId = window.requestAnimationFrame(pollGamepad);
    };

    const startGamepadIfConnected = () => {
      if (cancelled || rafId) return;
      if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
      const pads = navigator.getGamepads();
      const hasConnected = Array.from(pads ?? []).some((p) => Boolean(p && p.connected !== false));
      if (hasConnected) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(pollGamepad);
      }
    };

    startGamepadIfConnected();
    window.addEventListener('gamepadconnected', startGamepadIfConnected);

    return () => {
      cancelled = true;
      const idx = activeNavStack.lastIndexOf(ownerToken);
      if (idx >= 0) activeNavStack.splice(idx, 1);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('gamepadconnected', startGamepadIfConnected);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [enabled, containerRef]);
}
