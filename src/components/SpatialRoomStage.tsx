import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import type { SubjectId } from '../types/curriculum';
import type { RectBox } from '../engine/birdFlightMath';
import type { PhenomenonPreviewSpec } from '../engine/phenomenonPreviews';
import {
  MAX_DOLLY_Z,
  MIN_DOLLY_Z,
  buildCameraViewBasis,
  buildSpatialArcLayout,
  clamp,
  createSpatialCameraState,
  damp,
  focusSpatialCard,
  getSpatialCardDimensions,
  getSpatialGridColumns,
  lerp,
  projectWorldPoint,
  startCardDiveTransition,
  stepSpatialCamera,
  stepSpatialGridFocus,
  toggleSpatialOverview,
  type SpatialCameraState,
} from '../engine/spatialRoomMath';
import {
  getSpatialWarpState,
  isSpatialWarpActiveForVariant,
} from '../engine/spatialWarpBridge';
import {
  SUBJECT_ROOM_THEMES,
  computeWorldReveal,
  renderSpatialRoomCanvas,
  type GoldenRibbonSpinPulse,
} from '../engine/subjectRoomThemes';
import {
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  dampCardTowardUpright,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  multiplyQuat,
  quatFromGalleryCantDeg,
  quatToCssMatrix3d,
  stepCardSpinPhysics,
  type CardSpinBodyState,
} from '../engine/spatialCardSpinPhysics';
import {
  getCardBackTypographyClass,
  stripCardBackMarkup,
} from '../engine/cardBackCopy';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import { getFireTvProfile } from '../engine/fireTvProfile';
import {
  createOdysseyGamepadTracker,
  sampleOdysseyGamepad,
} from '../engine/odysseyGamepad';
import { useMobileViewport } from '../hooks/useMobileViewport';
import {
  createDirectionalRepeatState,
  isTvBackKey,
  isTvSelectKey,
  mapKeyToSpatialDirection,
  stepDirectionalRepeat,
  type SpatialDirection,
} from '../engine/spatialFocusNav';
import { setTvNavModeActive } from '../hooks/useTvSpatialNavigation';
import type { OdieSpinObservation } from '../engine/odieCuriosity';
import {
  onOdysseusAtlasReady,
  renderOdysseusOverShoulder,
} from '../engine/odysseusVisualRig';
import { isSoftwareRenderer } from '../engine/softwareRendererDetect';
import { MobileLandscapePrompt } from './MobileLandscapePrompt';
import { FlightSoundToggle, OdysseyMascot } from './OdysseyBrand';
import { AmbientPhenomenonGlyph } from './AmbientPhenomenonGlyph';
import { renderScientificText } from './Term';
import {
  getSpatialWorldImageUrl,
  getSpatialWorldMirrorX,
} from './spatialWorldAssets';
import { VirtualHapticScrollWheel } from './VirtualHapticScrollWheel';

export interface SpatialRoomItem {
  id: string;
  testId: string;
  indexLabel: string;
  title: string;
  summary: string;
  metaLeft: string;
  metaRight?: string;
  progressPct: number;
  isCompleted: boolean;
  isUpNext: boolean;
  isInProgress?: boolean;
  preview: PhenomenonPreviewSpec;
}

interface SpatialRoomStageProps {
  subjectId: SubjectId;
  variant: 'subtopics' | 'lessons';
  roomTitle: string;
  roomSubtitle: string;
  backLabel: string;
  onBack: () => void;
  onGoHome: () => void;
  items: SpatialRoomItem[];
  initialFocusIndex: number;
  completedCount: number;
  totalCount: number;
  onSelectItem: (item: SpatialRoomItem, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  /** When false (during active 5-second transfiguration), hides the lower-left Odysseus foreground presence. */
  wizardPresenceVisible?: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
  launchingItemId?: string | null;
  /**
   * When true (Lessons room), single-tapping a floating card triggers a smooth 650ms
   * 3D Camera Portal Dive straight through that card into the standard 2D lesson.
   */
  useCardDiveOnSelect?: boolean;
  /** Primary action CTA label in the bottom-thumb capsule. */
  primaryCtaLabel?: string;
  testId: string;
  perchTestId: string;
}

/**
 * Mobile-First 3D VR Spatial Room Stage:
 *   • Layer 1: Full-bleed high-DPI volumetric 3D room canvas (8 custom subject
 *     environments + glowing golden 3D Catmull-Rom journey ribbon + parallax motes)
 *   • Layer 2: Synchronized curved 3D cluster (4–6 sculptural cards visible at once
 *     on portrait phones) with layered dark spatial glass, lit 3D bevels, back depth
 *     aura, live 16:9 scientific phenomenon previews, and inner optical parallax
 *   • Layer 3: Minimal safe-area floating corner controls + ergonomic bottom-thumb
 *     dock (<12% sticky height), automatically fading in cleanly after warp emergence
 */
export const SpatialRoomStage: React.FC<SpatialRoomStageProps> = ({
  subjectId,
  variant,
  roomTitle,
  backLabel,
  onBack,
  onGoHome,
  items,
  initialFocusIndex,
  completedCount,
  totalCount,
  onSelectItem,
  perchEmpty = false,
  wizardPresenceVisible = true,
  soundMuted,
  onToggleSound,
  launchingItemId = null,
  useCardDiveOnSelect = false,
  primaryCtaLabel,
  testId,
  perchTestId,
}) => {
  const theme = SUBJECT_ROOM_THEMES[subjectId];
  const { isMobileLandscape } = useMobileViewport();
  const isFireTv = getFireTvProfile().isFireTv;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wizardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);
  const portalDissolveRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardGrabAmountRef = useRef<number[]>([]);
  const spinBodiesRef = useRef<CardSpinBodyState[]>([]);
  const cardProjectedBoundsRef = useRef<
    Array<{ cx: number; cy: number; scale: number; visible: boolean }>
  >([]);
  const cardSpinEnergiesRef = useRef<number[]>([]);
  const lastCardPulseSecRef = useRef<number[]>([]);
  const ribbonPulsesRef = useRef<GoldenRibbonSpinPulse[]>([]);
  const tactileRef = useRef<SpatialCardTactileController | null>(null);
  if (!tactileRef.current) {
    tactileRef.current = new SpatialCardTactileController();
  }
  const soundMutedRef = useRef<boolean>(soundMuted);
  soundMutedRef.current = soundMuted;

  const odieSpinObsRef = useRef<OdieSpinObservation>({
    active: false,
    cardNx: 0.5,
    cardNy: 0.5,
    angularSpeed: 0,
    spinPhaseRad: 0,
    overdrive: 0,
    grabNonce: 0,
    clashNonce: 0,
    overdriveNonce: 0,
    settleNonce: 0,
  });

  const worldLayerRef = useRef<HTMLDivElement | null>(null);
  const worldBgRef = useRef<HTMLImageElement | null>(null);
  const panMoreHintRef = useRef<HTMLButtonElement | null>(null);
  const launchingItemIdRef = useRef<string | null>(launchingItemId);
  launchingItemIdRef.current = launchingItemId;
  const launchDimAmountRef = useRef<number>(0);

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 844,
  }));

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    clamp(initialFocusIndex, 0, Math.max(0, items.length - 1))
  );
  const activeIndexRef = useRef<number>(activeIndex);
  activeIndexRef.current = activeIndex;
  const dpadSelectedIndexRef = useRef<number | null>(null);
  const hudZoneFocusRef = useRef<'cards' | 'header' | 'footer'>('cards');
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const [isOverview, setIsOverview] = useState<boolean>(false);
  const [isDiving, setIsDiving] = useState<boolean>(false);
  const hasUserNavigatedRef = useRef<boolean>(false);
  const initialFocusIndexRef = useRef<number>(initialFocusIndex);
  initialFocusIndexRef.current = clamp(initialFocusIndex, 0, Math.max(0, items.length - 1));

  const worldImageUrl = getSpatialWorldImageUrl(subjectId, variant);
  const worldMirrorX = getSpatialWorldMirrorX(subjectId, variant);
  const worldMirrorXRef = useRef<1 | -1>(worldMirrorX);
  worldMirrorXRef.current = worldMirrorX;
  const wizardPresenceVisibleRef = useRef<boolean>(wizardPresenceVisible);
  wizardPresenceVisibleRef.current = wizardPresenceVisible;

  const isCompactPortrait = viewport.w <= 520;
  const { width: cardWidth, height: cardHeight } = useMemo(
    () => getSpatialCardDimensions(viewport.w, viewport.h, variant),
    [viewport.w, viewport.h, variant]
  );

  const layout = useMemo(
    () =>
      buildSpatialArcLayout(items.length, {
        viewportWidth: viewport.w,
        viewportHeight: viewport.h,
        variant,
      }),
    [items.length, viewport.w, viewport.h, variant]
  );

  const completedIndices = useMemo(() => {
    const set = new Set<number>();
    items.forEach((item, idx) => {
      if (item.isCompleted) set.add(idx);
    });
    return set;
  }, [items]);

  // Persistent mutable refs for locked 60fps rendering with zero mid-frame React re-renders
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const completedIndicesRef = useRef(completedIndices);
  completedIndicesRef.current = completedIndices;

  const onSelectItemRef = useRef(onSelectItem);
  onSelectItemRef.current = onSelectItem;

  const variantRef = useRef(variant);
  variantRef.current = variant;

  const cameraRef = useRef<SpatialCameraState | null>(null);
  if (!cameraRef.current) {
    const warpActive = isSpatialWarpActiveForVariant(getSpatialWarpState(), variant);
    cameraRef.current = createSpatialCameraState(
      layout,
      initialFocusIndex,
      true,
      warpActive
    );
  }

  // Keep camera aligned cleanly on viewport resize/orientation changes
  const prevViewportRef = useRef(viewport);
  useEffect(() => {
    const prev = prevViewportRef.current;
    if (prev.w !== viewport.w || prev.h !== viewport.h) {
      prevViewportRef.current = viewport;
      const cam = cameraRef.current;
      const card = layout.cards[activeIndex];
      if (cam && card && cam.mode !== 'diving' && !cam.isDragging) {
        cam.arcAngle = clamp(cam.arcAngle, layout.minArcAngle, layout.maxArcAngle);
        cam.targetArcAngle = cam.arcAngle;
      }
    }
  }, [viewport, layout, activeIndex]);

  // Re-initialize camera & spin bodies smoothly when navigating into a different room/subtopic
  const roomKey = `${subjectId}:${variant}:${roomTitle}:${items.length}`;
  const prevRoomKeyRef = useRef(roomKey);
  useEffect(() => {
    if (prevRoomKeyRef.current !== roomKey) {
      prevRoomKeyRef.current = roomKey;
      const warpActive = isSpatialWarpActiveForVariant(getSpatialWarpState(), variant);
      cameraRef.current = createSpatialCameraState(
        layoutRef.current,
        initialFocusIndex,
        true,
        warpActive
      );
      spinBodiesRef.current = items.map(() => createCardSpinBodyState());
      ribbonPulsesRef.current = [];
      lastCardPulseSecRef.current = items.map(() => -10);
      odieSpinObsRef.current.active = false;
      odieSpinObsRef.current.angularSpeed = 0;
      odieSpinObsRef.current.overdrive = 0;
      tactileRef.current?.silenceAll();
      const clampedInit = clamp(initialFocusIndex, 0, Math.max(0, items.length - 1));
      dpadSelectedIndexRef.current = null;
      hudZoneFocusRef.current = 'cards';
      activeIndexRef.current = clampedInit;
      setActiveIndex(clampedInit);
      hasUserNavigatedRef.current = false;
      setIsOverview(false);
      setIsDiving(false);
      if (portalDissolveRef.current) {
        portalDissolveRef.current.style.opacity = '0';
      }
      wakeLoopRef.current?.();
    }
  }, [roomKey, initialFocusIndex, items]);

  useEffect(() => {
    wakeLoopRef.current?.();
  }, [launchingItemId]);

  useEffect(() => {
    if (soundMuted) {
      tactileRef.current?.silenceAll();
    }
  }, [soundMuted]);

  useEffect(() => {
    const tactile = tactileRef.current;
    return () => {
      tactile?.silenceAll();
    };
  }, []);

  const interactionRef = useRef({
    pointers: new Map<number, { x: number; y: number }>(),
    primaryPointerId: null as number | null,
    gestureMode: 'none' as 'none' | 'card-spin' | 'room-pan' | 'pinch',
    spinCardIdx: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastMoveTs: 0,
    hasDragged: false,
    suppressClickUntil: 0,
    pinchStartDist: 0,
    pinchStartDolly: 0,
    grabbedCardIdx: -1,
    grabTiltX: 0,
    grabTiltY: 0,
    gazeX: 0,
    gazeY: 0,
    diveDispatched: false,
    diveTargetItem: null as SpatialRoomItem | null,
    downCardIdx: -1,
    downIsPrimary: false,
    lastSelectedTs: 0,
  });

  useEffect(() => {
    const syncViewport = () => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        wakeLoopRef.current?.();
      }
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  // Passive handheld phone-tilt parallax (shifts BOTH room perspective and inner card parallax!)
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      if (baseGamma === null) baseGamma = e.gamma;
      if (baseBeta === null) baseBeta = e.beta;
      interactionRef.current.gazeX = clamp((e.gamma - baseGamma) / 24, -1, 1);
      interactionRef.current.gazeY = clamp((e.beta - baseBeta) / 24, -1, 1);
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, []);

  // Single-tap launch: either 650ms 3D Camera Portal Dive (Lessons) or card-to-vortex morph (Subtopics)
  const triggerItemSelection = useCallback(
    (item: SpatialRoomItem, cardIdx: number, buttonEl?: HTMLElement | null) => {
      const cam = cameraRef.current;
      if (!cam || cam.mode === 'diving') return;

      if (useCardDiveOnSelect) {
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion || getFireTvProfile().isFireTv) {
          onSelectItemRef.current(item);
          return;
        }
        interactionRef.current.diveDispatched = false;
        interactionRef.current.diveTargetItem = item;
        interactionRef.current.grabbedCardIdx = cardIdx;
        startCardDiveTransition(cam, layoutRef.current, cardIdx);
        setIsDiving(true);
        return;
      }

      // Use the card's exact unrotated projected bounds so even if tapped while slightly tilted,
      // BirdFlightOverlay's card-to-vortex morph aligns cleanly to the true card frame!
      const projBound = cardProjectedBoundsRef.current[cardIdx];
      let cardRect: RectBox | undefined;
      if (projBound && projBound.visible) {
        const wScaled = cardWidth * projBound.scale;
        const hScaled = cardHeight * projBound.scale;
        cardRect = {
          left: projBound.cx - wScaled * 0.5,
          top: projBound.cy - hScaled * 0.5,
          width: wScaled,
          height: hScaled,
        };
      } else {
        const rect = buttonEl?.getBoundingClientRect();
        if (rect) {
          cardRect = {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          };
        }
      }
      onSelectItemRef.current(item, cardRect);
    },
    [useCardDiveOnSelect, cardWidth, cardHeight]
  );

  // Shared 4-way D-pad / Arrow / Gamepad spatial navigation across the 2-row constellation, top header, and bottom dock
  const stepTvSpatialFocus = useCallback((dir: SpatialDirection) => {
    const cam = cameraRef.current;
    if (!cam || cam.mode === 'diving') return;
    const lay = layoutRef.current;
    if (lay.cards.length === 0) return;

    setTvNavModeActive(true);
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    hasUserNavigatedRef.current = true;

    const getHudButtons = (root: HTMLElement | null): HTMLButtonElement[] => {
      if (!root) return [];
      return Array.from(root.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(
        (b) => b.offsetParent !== null
      );
    };

    const activeEl =
      typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    if (activeEl && headerRef.current?.contains(activeEl)) {
      hudZoneFocusRef.current = 'header';
    } else if (activeEl && footerRef.current?.contains(activeEl)) {
      hudZoneFocusRef.current = 'footer';
    } else if (hudZoneFocusRef.current !== 'cards') {
      hudZoneFocusRef.current = 'cards';
    }

    if (hudZoneFocusRef.current === 'header') {
      const btns = getHudButtons(headerRef.current);
      if (dir === 'down' || btns.length === 0) {
        activeEl?.blur?.();
        hudZoneFocusRef.current = 'cards';
        if (dpadSelectedIndexRef.current === null) {
          dpadSelectedIndexRef.current = activeIndexRef.current;
        }
        wakeLoopRef.current?.();
      } else if (dir === 'left' || dir === 'right') {
        const curPos = Math.max(0, btns.indexOf(activeEl as HTMLButtonElement));
        const nextPos = clamp(curPos + (dir === 'right' ? 1 : -1), 0, btns.length - 1);
        btns[nextPos]?.focus();
      }
      return;
    }

    if (hudZoneFocusRef.current === 'footer') {
      const btns = getHudButtons(footerRef.current);
      if (dir === 'up' || btns.length === 0) {
        activeEl?.blur?.();
        hudZoneFocusRef.current = 'cards';
        if (dpadSelectedIndexRef.current === null) {
          dpadSelectedIndexRef.current = activeIndexRef.current;
        }
        wakeLoopRef.current?.();
      } else if (dir === 'left' || dir === 'right') {
        const curPos = Math.max(0, btns.indexOf(activeEl as HTMLButtonElement));
        const nextPos = clamp(curPos + (dir === 'right' ? 1 : -1), 0, btns.length - 1);
        btns[nextPos]?.focus();
      }
      return;
    }

    const liveWidth = stageRef.current?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 960);
    const cols = getSpatialGridColumns(lay.cards.length, liveWidth <= 520);
    const currIdx = clamp(
      dpadSelectedIndexRef.current ?? activeIndexRef.current,
      0,
      Math.max(0, lay.cards.length - 1)
    );
    const { nextIndex, boundary } = stepSpatialGridFocus(currIdx, lay.cards.length, cols, dir);

    if (boundary === 'top') {
      const btns = getHudButtons(headerRef.current);
      if (btns.length > 0) {
        hudZoneFocusRef.current = 'header';
        btns[0].focus();
        return;
      }
    } else if (boundary === 'bottom') {
      const btns = getHudButtons(footerRef.current);
      if (btns.length > 0) {
        hudZoneFocusRef.current = 'footer';
        const cta =
          footerRef.current?.querySelector<HTMLButtonElement>(
            '[data-testid="spatial-primary-cta"]:not(:disabled)'
          ) ?? btns[btns.length - 1];
        cta?.focus();
        return;
      }
    }

    activeEl?.blur?.();
    hudZoneFocusRef.current = 'cards';
    dpadSelectedIndexRef.current = nextIndex;
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);

    // Keep all 1..8 cards rock-steady and centered on TV without swinging half the grid off-screen;
    // only pan the camera right when stepping into overflow cards (9..11).
    if (lay.cards.length <= 8 && !cam.isOverview) {
      cam.targetArcAngle = 0;
      cam.targetLookPitch = 0;
    } else if (nextIndex < 8 && !cam.isOverview) {
      cam.targetArcAngle = 0;
      cam.targetLookPitch = 0;
    } else {
      focusSpatialCard(cam, lay, nextIndex, !cam.isOverview);
    }
    wakeLoopRef.current?.();
  }, []);

  // Keyboard & Fire TV Remote navigation (4-way D-pad across 2-row cards + header/footer HUD, Select opens active card, Back exits)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cam = cameraRef.current;
      if (!cam || cam.mode === 'diving') return;
      const lay = layoutRef.current;
      const dir = mapKeyToSpatialDirection(e.key);
      if (dir) {
        e.preventDefault();
        stepTvSpatialFocus(dir);
      } else if (isTvSelectKey(e.key) || e.key === ' ') {
        const activeEl = document.activeElement as HTMLElement | null;
        // Let focused header/footer buttons (Back, Overview, etc.) handle their own native Enter/Space click
        if (activeEl && activeEl.tagName === 'BUTTON' && activeEl.closest('[data-spatial-hud="true"]')) {
          return;
        }
        const targetIdx = clamp(
          dpadSelectedIndexRef.current ?? activeIndexRef.current,
          0,
          Math.max(0, itemsRef.current.length - 1)
        );
        const currItem = itemsRef.current[targetIdx];
        if (currItem) {
          e.preventDefault();
          triggerItemSelection(currItem, targetIdx, cardRefs.current[targetIdx]);
        }
      } else if (isTvBackKey(e.key)) {
        e.preventDefault();
        if (cam.isOverview) {
          toggleSpatialOverview(cam, lay);
          wakeLoopRef.current?.();
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack, stepTvSpatialFocus, triggerItemSelection]);

  // Luna / Xbox / Fire TV Gamepad navigation for the Subtopic Lessons 3D Room
  // Sleeps with zero background timers until a controller is connected.
  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }
    let cancelled = false;
    let rafId = 0;
    let lastMs = performance.now();
    let tracker = createOdysseyGamepadTracker();
    let repeatState = createDirectionalRepeatState();

    const poll = (nowMs: number) => {
      if (cancelled) return;
      const dtMs = Math.min(80, Math.max(8, nowMs - lastMs));
      lastMs = nowMs;

      const sample = sampleOdysseyGamepad(navigator.getGamepads?.(), tracker);
      tracker = sample.tracker;

      if (!sample.connected) {
        rafId = 0;
        return;
      }

      const cam = cameraRef.current;
      const lay = layoutRef.current;
      if (cam && cam.mode !== 'diving' && lay.cards.length > 0) {
        let dir: SpatialDirection | null = null;
        if (tracker.dpadRight || sample.moveRight > 0.45) dir = 'right';
        else if (tracker.dpadLeft || sample.moveRight < -0.45) dir = 'left';
        else if (tracker.dpadUp || sample.moveForward > 0.45) dir = 'up';
        else if (tracker.dpadDown || sample.moveForward < -0.45) dir = 'down';

        const rep = stepDirectionalRepeat(repeatState, dir, dtMs);
        repeatState = rep.nextState;

        if (rep.firedDir) {
          stepTvSpatialFocus(rep.firedDir);
        }

        if (sample.justPressed.a) {
          setTvNavModeActive(true);
          const activeEl =
            typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
          if (
            activeEl &&
            activeEl.tagName === 'BUTTON' &&
            activeEl.closest('[data-spatial-hud="true"]')
          ) {
            activeEl.click();
          } else {
            const idx = clamp(
              dpadSelectedIndexRef.current ?? activeIndexRef.current,
              0,
              Math.max(0, itemsRef.current.length - 1)
            );
            const currItem = itemsRef.current[idx];
            if (currItem) {
              triggerItemSelection(currItem, idx, cardRefs.current[idx]);
            }
          }
        } else if (sample.justPressed.b) {
          setTvNavModeActive(true);
          if (cam.isOverview) {
            toggleSpatialOverview(cam, lay);
            wakeLoopRef.current?.();
          } else {
            onBack();
          }
        } else if (sample.justPressed.y) {
          setTvNavModeActive(true);
          toggleSpatialOverview(cam, lay);
          wakeLoopRef.current?.();
        }
      }

      rafId = window.requestAnimationFrame(poll);
    };

    const startIfConnected = () => {
      if (cancelled || rafId) return;
      const pads = navigator.getGamepads?.();
      const hasConnected = Array.from(pads ?? []).some((p) => Boolean(p && p.connected !== false));
      if (hasConnected) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(poll);
      }
    };

    startIfConnected();
    window.addEventListener('gamepadconnected', startIfConnected);

    return () => {
      cancelled = true;
      window.removeEventListener('gamepadconnected', startIfConnected);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [onBack, stepTvSpatialFocus, triggerItemSelection]);

  // Unified 60fps RAF loop driving volumetric 3D room canvas, sculptural 3D cards & warp emergence
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = 0;
    let disposed = false;
    let lastReportedIdx = -1;
    let lastReportedOverview = false;
    const fireTvProfile = getFireTvProfile();
    const fireTvMode = fireTvProfile.isFireTv;
    const fireTvMaxDpr = fireTvMode ? 1 : Math.min(1.5, fireTvProfile.maxPixelRatio);

    const renderFrame = (dtMs: number) => {
      const cam = cameraRef.current;
      const lay = layoutRef.current;
      const currItems = itemsRef.current;
      if (!cam || currItems.length === 0) return;

      const stage = stageRef.current;
      const vw = stage ? stage.clientWidth : window.innerWidth;
      const vh = stage ? stage.clientHeight : window.innerHeight;
      if (vw <= 0 || vh <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, fireTvMaxDpr);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const inter = interactionRef.current;
      const extWarp = getSpatialWarpState();
      const warpApplies = isSpatialWarpActiveForVariant(extWarp, variantRef.current);
      const stepRes = stepSpatialCamera(cam, lay, dtMs, {
        reducedMotion,
        gazeTargetX: inter.gazeX,
        gazeTargetY: inter.gazeY,
        externalWarp: warpApplies ? extWarp : undefined,
      });

      const basis = buildCameraViewBasis(cam, lay, vw, vh);

      // Compute gradual C2 world-illumination factor (strictly 0 deep inside dark vortex tunnel,
      // blooming smoothly like eyes adjusting to a vast new space during the final half of arrival!)
      const worldReveal = warpApplies
        ? computeWorldReveal(extWarp.progress, true)
        : cam.mode === 'emerging'
          ? 0.14 + 0.86 * computeWorldReveal(cam.emergeProgress, false)
          : 1;

      if (worldLayerRef.current) {
        const wrStr = worldReveal.toFixed(3);
        if (worldLayerRef.current.style.opacity !== wrStr) {
          worldLayerRef.current.style.opacity = wrStr;
          worldLayerRef.current.dataset.worldReveal = wrStr;
        }
      }

      // Update GPU-composited painted 3D world panorama layer with camera-locked parallax & seamless arrival settle
      if (worldBgRef.current) {
        const warpZoom = 1.40 - clamp(worldReveal, 0, 1) * 0.12;
        const dollyZoom = clamp(1 + basis.eye.z / 3000, 0.92, 1.12);
        const bgScale = warpZoom * dollyZoom;
        const maxPanX = vw * 0.13;
        const maxPanY = vh * 0.11;
        const panX = clamp(-basis.yaw * vw * 0.34, -maxPanX, maxPanX);
        const panY = clamp(-basis.pitch * vh * 0.28, -maxPanY, maxPanY);
        const rollDegBg = ((basis.roll * 0.6) * 180) / Math.PI;
        const mirrorX = worldMirrorXRef.current;
        worldBgRef.current.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${(bgScale * mirrorX).toFixed(4)}, ${bgScale.toFixed(4)}) rotate(${rollDegBg.toFixed(2)}deg)`;
      }

      // Hide 2D HUD smoothly during hollow vortex tunnel approach or card launch!
      const isLaunchingNow = Boolean(launchingItemIdRef.current);
      const hudOpacity = warpApplies
        ? clamp((extWarp.progress - 0.72) / 0.24, 0, 1)
        : cam.mode === 'diving'
          ? clamp(1 - cam.diveProgress * 3.2, 0, 1)
          : isLaunchingNow
            ? clamp(1 - launchDimAmountRef.current * 0.85, 0.15, 1)
            : 1;
      const hudOpStr = hudOpacity.toFixed(3);
      if (headerRef.current && headerRef.current.style.opacity !== hudOpStr) {
        headerRef.current.style.opacity = hudOpStr;
      }
      if (footerRef.current && footerRef.current.style.opacity !== hudOpStr) {
        footerRef.current.style.opacity = hudOpStr;
      }

      // 1A. Step 3D hydrostatic kugel-sphere physics for every card before drawing golden ribbon pulses!
      const dtSec = clamp(dtMs, 0, 64) / 1000;
      const nowPerfMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const spinBodies = spinBodiesRef.current;
      while (spinBodies.length < currItems.length) {
        spinBodies.push(createCardSpinBodyState());
      }
      const spinEnergies = cardSpinEnergiesRef.current;
      while (spinEnergies.length < currItems.length) spinEnergies.push(0);
      const lastCardPulseSec = lastCardPulseSecRef.current;
      while (lastCardPulseSec.length < currItems.length) lastCardPulseSec.push(-10);
      const projBounds = cardProjectedBoundsRef.current;
      while (projBounds.length < currItems.length) {
        projBounds.push({ cx: 0, cy: 0, scale: 1, visible: false });
      }

      const pushRibbonPulse = (
        cardIndex: number,
        intensity: number,
        direction: 1 | -1
      ) => {
        const arr = ribbonPulsesRef.current;
        arr.push({
          cardIndex,
          emittedAtSec: cam.timeSec,
          intensity: clamp(intensity, 0, 1),
          direction,
        });
        if (arr.length > 8) {
          arr.splice(0, arr.length - 8);
        }
      };

      let maxSpinSpeed = 0;
      let maxSlipIntensity = 0;
      let mostActiveSpinIdx = -1;
      let mostActiveScore = 0;

      if (!fireTvMode) {
        for (let i = 0; i < currItems.length; i++) {
          const body = spinBodies[i];
          stepCardSpinPhysics(body, dtSec, { reducedMotion });

          const speed = getAngularSpeed(body);
          spinEnergies[i] = body.spinEnergy;
          if (speed > maxSpinSpeed) maxSpinSpeed = speed;
          if (body.slipIntensity > maxSlipIntensity) maxSlipIntensity = body.slipIntensity;

          const activityScore = speed + (body.isGrabbed ? 2.5 : 0);
          if (activityScore > mostActiveScore && (speed > 0.25 || body.isGrabbed)) {
            mostActiveScore = activityScore;
            mostActiveSpinIdx = i;
          }

          if (body.isGrabbed && body.slipIntensity >= 0.22) {
            tactileRef.current?.onMomentumSlipFrame(body.slipIntensity, nowPerfMs);
          }

          if (body.crossedZeroOnClash) {
            tactileRef.current?.onMomentumTurnaround(soundMutedRef.current);
            odieSpinObsRef.current.clashNonce += 1;
            const dir: 1 | -1 = body.omega.y >= 0 ? 1 : -1;
            pushRibbonPulse(i, 0.86, dir);
            lastCardPulseSec[i] = cam.timeSec;
          }

          if (body.enteredOverdrive) {
            tactileRef.current?.onEnterOverdrive(soundMutedRef.current);
            odieSpinObsRef.current.overdriveNonce += 1;
            const dir: 1 | -1 = body.omega.y >= 0 ? 1 : -1;
            pushRibbonPulse(i, 1.0, dir);
            lastCardPulseSec[i] = cam.timeSec;
          } else if (speed > 4.2 && cam.timeSec - lastCardPulseSec[i] > 0.32) {
            const dir: 1 | -1 =
              Math.abs(body.omega.y) >= Math.abs(body.omega.x)
                ? body.omega.y >= 0
                  ? 1
                  : -1
                : body.omega.x >= 0
                  ? 1
                  : -1;
            pushRibbonPulse(i, clamp(speed / 13.5, 0.28, 0.92), dir);
            lastCardPulseSec[i] = cam.timeSec;
          }

          if (body.settledDetent) {
            tactileRef.current?.onSettleDetent(soundMutedRef.current);
            odieSpinObsRef.current.settleNonce += 1;
          }
        }

        // Prune finished golden ribbon pulses
        if (ribbonPulsesRef.current.length > 0) {
          ribbonPulsesRef.current = ribbonPulsesRef.current.filter(
            (p) => cam.timeSec - p.emittedAtSec <= 1.9
          );
        }

        // Modulate continuous hydrostatic water-glide & stone-shear audio
        tactileRef.current?.syncContinuousHydrostaticAudio(
          maxSpinSpeed,
          maxSlipIntensity,
          soundMutedRef.current
        );
      }

      const effectiveActiveIdx = clamp(
        dpadSelectedIndexRef.current ??
          (hasUserNavigatedRef.current ? stepRes.activeCardIndex : initialFocusIndexRef.current),
        0,
        Math.max(0, currItems.length - 1)
      );

      // 1B. Render lightweight transparent canvas overlay (volumetric light shafts + warp beacon + 3D motes + golden ribbon + spin pulses)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderSpatialRoomCanvas(ctx, vw, vh, subjectId, basis, lay, {
        timeSec: cam.timeSec,
        activeCardIndex: effectiveActiveIdx,
        completedIndices: completedIndicesRef.current,
        reducedMotion: reducedMotion || fireTvMode,
        emergeProgress: cam.emergeProgress,
        isWarping: warpApplies,
        worldReveal,
        externalWorldLayer: true,
        cardSpinEnergies: spinEnergies,
        ribbonSpinPulses: ribbonPulsesRef.current,
      });

      // Quiet rightward pan cue for 9–11 card rooms (auto-fades once user pans right or zooms out)
      if (panMoreHintRef.current) {
        const showMore =
          currItems.length > 8 &&
          !warpApplies &&
          cam.mode !== 'diving' &&
          !cam.isOverview &&
          cam.arcAngle < 0.19;
        const nextHintOp = showMore ? hudOpacity.toFixed(3) : '0';
        if (panMoreHintRef.current.style.opacity !== nextHintOp) {
          panMoreHintRef.current.style.opacity = nextHintOp;
          panMoreHintRef.current.style.pointerEvents = showMore ? 'auto' : 'none';
        }
      }

      // 2. Synchronize every volumetric 3D monolith card in exact perspective & depth lockstep
      const activeLaunchId = launchingItemIdRef.current;
      launchDimAmountRef.current = damp(
        launchDimAmountRef.current,
        activeLaunchId ? 1 : 0,
        11,
        dtSec
      );
      const launchDimAmt = launchDimAmountRef.current;

      const grabAmounts = cardGrabAmountRef.current;
      while (grabAmounts.length < currItems.length) grabAmounts.push(0);

      for (let i = 0; i < currItems.length; i++) {
        const btn = cardRefs.current[i];
        const placement = lay.cards[i];
        const spinBody = spinBodies[i];
        if (!btn || !placement || !spinBody) continue;

        const isLaunchTarget = activeLaunchId !== null && currItems[i].id === activeLaunchId;
        const isLaunchSibling = activeLaunchId !== null && currItems[i].id !== activeLaunchId;

        const isGrabbed = !fireTvMode && (inter.grabbedCardIdx === i || spinBody.isGrabbed);
        const targetGrab = isGrabbed ? 1 : 0;
        grabAmounts[i] = fireTvMode ? 0 : damp(grabAmounts[i], targetGrab, 15, dtSec);
        const grabAmt = grabAmounts[i];

        const floatY =
          reducedMotion || fireTvMode
            ? 0
            : Math.sin(cam.timeSec * 1.15 + placement.floatPhase) * 4.2;

        // Pure sightline clearance lift (mathematically preserves exact proj.sx & proj.sy — ZERO X/Y translation!)
        const launchZPull = isLaunchTarget ? launchDimAmt * 26 : isLaunchSibling ? -launchDimAmt * 42 : 0;
        const pullDist = fireTvMode
          ? launchZPull
          : grabAmt * 22 + spinBody.grabLift * 14 + spinBody.spinEnergy * 10 + launchZPull;
        const baseCardY = placement.y + floatY;
        const dirX = basis.eye.x - placement.x;
        const dirY = basis.eye.y - baseCardY;
        const dirZ = basis.eye.z - placement.z;
        const dirLen = Math.hypot(dirX, dirY, dirZ) || 1;

        const worldPos = {
          x: placement.x + (dirX / dirLen) * pullDist,
          y: baseCardY + (dirY / dirLen) * pullDist,
          z: placement.z + (dirZ / dirLen) * pullDist,
        };

        const proj = projectWorldPoint(worldPos, basis, 48);
        const offScreen =
          !proj.visible ||
          proj.sx < -cardWidth * 1.4 ||
          proj.sx > vw + cardWidth * 1.4 ||
          proj.sy < -cardHeight * 1.35 ||
          proj.sy > vh + cardHeight * 1.35;

        if (offScreen) {
          projBounds[i].visible = false;
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          continue;
        }

        const isDiveTarget = cam.mode === 'diving' && cam.diveCardIndex === i;
        const minScale = warpApplies ? 0.06 : 0.34;
        const scale = clamp(proj.scale, minScale, isDiveTarget ? 2.85 : 1.42);

        projBounds[i].cx = proj.sx;
        projBounds[i].cy = proj.sy;
        projBounds[i].scale = scale;
        projBounds[i].visible = true;

        let btnOpacity = 1;
        if (cam.mode === 'diving' && !isDiveTarget) {
          btnOpacity = clamp(1 - cam.diveProgress * 2.2, 0, 1);
        } else if (isLaunchSibling) {
          btnOpacity = 1 - launchDimAmt * 0.84;
        }

        const tx = proj.sx - cardWidth * 0.5;
        const ty = proj.sy - cardHeight * 0.5;
        const isFocused = i === effectiveActiveIdx;

        if (fireTvMode) {
          const nextTransform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          if (btn.style.transform !== nextTransform) {
            btn.style.transform = nextTransform;
          }
          const opStr = btnOpacity === 1 ? '1' : btnOpacity.toFixed(3);
          if (btn.style.opacity !== opStr) {
            btn.style.opacity = opStr;
          }
          const nextZ = String(
            isLaunchTarget
              ? 4200
              : isFocused
                ? 3500
                : Math.max(10, Math.round(3200 - proj.cz))
          );
          if (btn.style.zIndex !== nextZ) {
            btn.style.zIndex = nextZ;
          }
          btn.style.pointerEvents =
            warpApplies || cam.mode === 'diving' || activeLaunchId !== null || btnOpacity < 0.25
              ? 'none'
              : 'auto';
          if (btn.dataset.focused !== (isFocused ? 'true' : 'false')) {
            btn.dataset.focused = isFocused ? 'true' : 'false';
          }
          const launchState = isLaunchTarget ? 'target' : isLaunchSibling ? 'dimmed' : 'none';
          if (btn.dataset.launchState !== launchState) {
            btn.dataset.launchState = launchState;
          }
          continue;
        }

        // Compute resting inward gallery cant relative to viewer look direction
        let rotYDeg = ((placement.rotY + basis.yaw) * 180) / Math.PI;
        rotYDeg = clamp(rotYDeg, -48, 48);
        let rotXDeg = ((placement.rotX - basis.pitch) * 180) / Math.PI;
        rotXDeg = clamp(rotXDeg, -22, 22);
        const rollDeg = (basis.roll * 180) / Math.PI;

        if (isDiveTarget) {
          const flatten = clamp(cam.diveProgress * 1.65, 0, 1);
          rotYDeg *= 1 - flatten;
          rotXDeg *= 1 - flatten;
          dampCardTowardUpright(spinBody, dtSec, 20);
        } else if (isLaunchTarget) {
          rotYDeg *= 1 - launchDimAmt * 0.55;
          rotXDeg *= 1 - launchDimAmt * 0.55;
          dampCardTowardUpright(spinBody, dtSec, 18);
        } else if (grabAmt > 0.01 && !spinBody.isGrabbed && getAngularSpeed(spinBody) < 0.2) {
          // Subtle hover sheen tilt for desktop mouse-hover without touch drag
          rotYDeg += inter.grabTiltY * 8 * grabAmt;
          rotXDeg += inter.grabTiltX * 6 * grabAmt;
        }

        const qCant = quatFromGalleryCantDeg(rotXDeg, rotYDeg, rollDeg);
        const qTotal = multiplyQuat(spinBody.q, qCant);
        const cardSpeed = getAngularSpeed(spinBody);
        const isSpinActive = cardSpeed > 0.24 || spinBody.isGrabbed;

        // Smoothly blend room settling effects across the final 20% of warp arrival (zero 1-frame boolean snap!)
        const settleMix = warpApplies
          ? clamp((extWarp.progress - 0.8) / 0.2, 0, 1)
          : cam.mode === 'emerging'
            ? clamp((cam.emergeProgress - 0.65) / 0.35, 0, 1)
            : 1;

        const angleDist = Math.abs(placement.arcAngle - cam.arcAngle);
        const peripheralDim = cam.isOverview
          ? clamp(angleDist * 0.14 - 0.06, 0, 0.22)
          : clamp(angleDist * 0.28 - 0.14, 0, 0.32);

        btn.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, ${scale.toFixed(4)}) ${quatToCssMatrix3d(qTotal)}`;
        const opStr = btnOpacity === 1 ? '1' : btnOpacity.toFixed(3);
        if (btn.style.opacity !== opStr) {
          btn.style.opacity = opStr;
        }

        // Dynamic velocity-coupled specular sheen & overdrive halo CSS variables (quantized to prevent idle DOM churn)
        const sheenDegInt = Math.round(spinBody.sheenAngleDeg);
        const sheenStr = `${sheenDegInt}deg`;
        if (btn.dataset.sheen !== sheenStr) {
          btn.dataset.sheen = sheenStr;
          btn.style.setProperty('--spin-sheen-deg', sheenStr);
        }

        const spinEnergyQuant = (Math.round(spinBody.spinEnergy * 50) / 50).toFixed(2);
        if (btn.dataset.spinE !== spinEnergyQuant) {
          btn.dataset.spinE = spinEnergyQuant;
          btn.style.setProperty('--spin-energy', spinEnergyQuant);
        }

        const overdriveQuant = (Math.round(spinBody.overdrive * 50) / 50).toFixed(2);
        if (btn.dataset.odAlpha !== overdriveQuant) {
          btn.dataset.odAlpha = overdriveQuant;
          btn.style.setProperty('--overdrive-alpha', overdriveQuant);
        }

        // Atmospheric room-depth + peripheral seating (clears cleanly when grabbed or spinning)
        const activeClear = isGrabbed || isSpinActive || isLaunchTarget ? 0 : 1 - spinBody.spinEnergy * 0.85;
        const targetVeil =
          clamp((placement.depthTier + 1) * 0.075 + peripheralDim * 0.72, 0, 0.34) * activeClear;
        const depthVeilNum = Math.round(targetVeil * settleMix * 100) / 100;
        const veilStr = depthVeilNum.toFixed(2);
        if (btn.dataset.depthVeil !== veilStr) {
          btn.dataset.depthVeil = veilStr;
          btn.style.setProperty('--depth-veil', veilStr);
        }

        const warpFlag = warpApplies ? 'true' : 'false';
        if (btn.dataset.warping !== warpFlag) {
          btn.dataset.warping = warpFlag;
        }

        const frontZ = getFrontNormalZ(qTotal);
        const faceFlatness = clamp((Math.abs(frontZ) - 0.22) / 0.65, 0, 1);
        const parallaxX =
          Math.round(
            clamp(
              ((-rotYDeg / 32) * 5.2 + inter.gazeX * 3.8 + spinBody.omega.y * 0.34) *
                settleMix *
                faceFlatness,
              -7.5,
              7.5
            ) * 2
          ) / 2;
        const parallaxY =
          Math.round(
            clamp(
              ((rotXDeg / 18) * 4.0 + inter.gazeY * 3.0 - spinBody.omega.x * 0.34) *
                settleMix *
                faceFlatness,
              -6.5,
              6.5
            ) * 2
          ) / 2;
        const pxStr = `${parallaxX}px`;
        const pyStr = `${parallaxY}px`;
        if (btn.dataset.px !== pxStr) {
          btn.dataset.px = pxStr;
          btn.style.setProperty('--parallax-x', pxStr);
        }
        if (btn.dataset.py !== pyStr) {
          btn.dataset.py = pyStr;
          btn.style.setProperty('--parallax-y', pyStr);
        }

        const nextZ = String(
          isLaunchTarget
            ? 4200
            : isDiveTarget
              ? 4000
              : isSpinActive || isGrabbed
                ? 3600 + Math.round(spinBody.spinEnergy * 200)
                : Math.max(10, Math.round(3200 - proj.cz))
        );
        if (btn.style.zIndex !== nextZ) {
          btn.style.zIndex = nextZ;
        }
        btn.style.pointerEvents =
          warpApplies || cam.mode === 'diving' || activeLaunchId !== null || btnOpacity < 0.25
            ? 'none'
            : 'auto';

        if (btn.dataset.focused !== (isFocused ? 'true' : 'false')) {
          btn.dataset.focused = isFocused ? 'true' : 'false';
        }
        if (btn.dataset.grabbed !== (isGrabbed ? 'true' : 'false')) {
          btn.dataset.grabbed = isGrabbed ? 'true' : 'false';
        }
        const spinFlag = isSpinActive ? 'true' : 'false';
        if (btn.dataset.spinActive !== spinFlag) {
          btn.dataset.spinActive = spinFlag;
        }
        const odFlag = spinBody.overdrive > 0.28 ? 'true' : 'false';
        if (btn.dataset.overdrive !== odFlag) {
          btn.dataset.overdrive = odFlag;
        }
        const rearFlag = getFrontNormalZ(qTotal) < 0 ? 'true' : 'false';
        if (btn.dataset.rearVisible !== rearFlag) {
          btn.dataset.rearVisible = rearFlag;
        }
        const launchState = isLaunchTarget ? 'target' : isLaunchSibling ? 'dimmed' : 'none';
        if (btn.dataset.launchState !== launchState) {
          btn.dataset.launchState = launchState;
        }
      }

      // Stream live 60fps spin telemetry to Odie on the top-right sage ring perch!
      const odieObs = odieSpinObsRef.current;
      if (mostActiveSpinIdx >= 0 && spinBodies[mostActiveSpinIdx]) {
        const activeSpinBody = spinBodies[mostActiveSpinIdx];
        const bound = projBounds[mostActiveSpinIdx];
        odieObs.active = true;
        odieObs.cardNx = bound?.visible ? clamp(bound.cx / vw, 0, 1) : 0.5;
        odieObs.cardNy = bound?.visible ? clamp(bound.cy / vh, 0, 1) : 0.5;
        odieObs.angularSpeed = getAngularSpeed(activeSpinBody);
        odieObs.spinPhaseRad = activeSpinBody.cumulativeSpinRad;
        odieObs.overdrive = activeSpinBody.overdrive;
      } else {
        odieObs.active = false;
        odieObs.angularSpeed = 0;
        odieObs.overdrive = 0;
      }

      // 3. Drive warm-parchment portal dissolve overlay during Lesson card dive
      if (portalDissolveRef.current) {
        portalDissolveRef.current.style.opacity =
          stepRes.diveFadeAlpha > 0 ? stepRes.diveFadeAlpha.toFixed(3) : '0';
      }

      if (stepRes.diveComplete && !inter.diveDispatched && inter.diveTargetItem) {
        inter.diveDispatched = true;
        onSelectItemRef.current(inter.diveTargetItem);
      }

      // 3B. Paint over-the-shoulder Odysseus foreground presence in Subject Chambers (variant === 'subtopics')
      const wizCanvas = wizardCanvasRef.current;
      if (wizCanvas && variantRef.current === 'subtopics') {
        const showWizard = wizardPresenceVisibleRef.current && hudOpacity > 0.04;
        const wizOpStr = showWizard ? (hudOpacity * 0.94).toFixed(3) : '0';
        if (wizCanvas.style.opacity !== wizOpStr) {
          wizCanvas.style.opacity = wizOpStr;
        }
        if (showWizard) {
          const wizCssW = vw <= 520 ? 156 : 244;
          const wizCssH = vw <= 520 ? 228 : 340;
          const wizTargetW = Math.round(wizCssW * dpr);
          const wizTargetH = Math.round(wizCssH * dpr);
          if (wizCanvas.width !== wizTargetW || wizCanvas.height !== wizTargetH) {
            wizCanvas.width = wizTargetW;
            wizCanvas.height = wizTargetH;
          }
          const wctx = wizCanvas.getContext('2d');
          if (wctx) {
            wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            wctx.clearRect(0, 0, wizCssW, wizCssH);
            renderOdysseusOverShoulder(wctx, {
              footX: wizCssW * 0.36,
              footY: wizCssH * 1.18,
              heightPx: wizCssH * 1.06,
              alpha: 1,
              timeSec: cam.timeSec,
              turnBias: clamp(basis.yaw * 0.65 + inter.gazeX * 0.45, -0.75, 0.75),
              staffRaise01: clamp(Math.abs(cam.arcVelocity) * 0.08, 0, 0.22),
              cloakBillow01: clamp(Math.abs(cam.arcVelocity) * 0.12, 0, 0.3),
              drawContactShadow: false,
            });
          }
        }
      }

      // 4. Sync lightweight HUD state only on discrete changes (keep arrival on Up Next until user navigates)
      const reportedIdx = effectiveActiveIdx;
      if (reportedIdx !== lastReportedIdx) {
        lastReportedIdx = reportedIdx;
        activeIndexRef.current = reportedIdx;
        setActiveIndex(reportedIdx);
      }
      if (cam.isOverview !== lastReportedOverview) {
        lastReportedOverview = cam.isOverview;
        setIsOverview(cam.isOverview);
      }
    };

    let paceTimerId = 0;
    let wasOverlaySuspended = false;
    let isLoopSleeping = false;
    const softwareCpu = isSoftwareRenderer();

    const isOverlaySuspended = () =>
      (variantRef.current === 'subtopics' && !wizardPresenceVisibleRef.current) ||
      launchingItemIdRef.current !== null;

    const isFireTvSettled = () => {
      if (!fireTvMode) return false;
      const cam = cameraRef.current;
      if (!cam) return false;
      const extWarp = getSpatialWarpState();
      if (isSpatialWarpActiveForVariant(extWarp, variantRef.current)) return false;
      if (cam.mode !== 'exploring' || cam.isDragging) return false;
      if (launchingItemIdRef.current !== null) return false;
      return (
        Math.abs(cam.arcAngle - cam.targetArcAngle) < 0.0015 &&
        Math.abs(cam.lookPitch - cam.targetLookPitch) < 0.0015 &&
        Math.abs(cam.dollyZ - cam.targetDollyZ) < 0.8 &&
        Math.abs(cam.arcVelocity) < 0.002 &&
        Math.abs(cam.pitchVelocity) < 0.002
      );
    };

    const scheduleNextTick = (frameCostMs: number) => {
      if (disposed) return;
      if (isOverlaySuspended()) {
        paceTimerId = window.setTimeout(() => {
          if (!disposed) tick(typeof performance !== 'undefined' ? performance.now() : Date.now());
        }, 150);
        return;
      }
      if (isFireTvSettled()) {
        isLoopSleeping = true;
        rafId = 0;
        return;
      }
      if (softwareCpu || frameCostMs > 10) {
        paceTimerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, softwareCpu ? 80 : 34);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      isLoopSleeping = false;
      if (document.hidden) {
        lastTs = now;
        paceTimerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 120);
        return;
      }
      const suspendedNow = isOverlaySuspended();
      if (suspendedNow) {
        if (!wasOverlaySuspended) {
          wasOverlaySuspended = true;
          renderFrame(16);
        }
        lastTs = now;
        scheduleNextTick(0);
        return;
      }
      if (wasOverlaySuspended) {
        wasOverlaySuspended = false;
        lastTs = now;
      }
      if (
        reducedMotion &&
        cameraRef.current?.mode === 'exploring' &&
        !cameraRef.current.isDragging &&
        lastTs &&
        now - lastTs < 280
      ) {
        paceTimerId = window.setTimeout(() => {
          if (!disposed) rafId = window.requestAnimationFrame(tick);
        }, 120);
        return;
      }
      const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const dtMs = lastTs ? Math.min(80, Math.max(4, now - lastTs)) : 16;
      lastTs = now;
      renderFrame(dtMs);
      const costMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
      scheduleNextTick(costMs);
    };

    wakeLoopRef.current = () => {
      if (disposed) return;
      if (isLoopSleeping) {
        isLoopSleeping = false;
        lastTs = 0;
        window.clearTimeout(paceTimerId);
        rafId = window.requestAnimationFrame(tick);
      } else {
        renderFrame(0);
      }
    };

    renderFrame(0);
    scheduleNextTick(16);

    const unsubscribeAtlas = onOdysseusAtlasReady(() => {
      if (!disposed) {
        renderFrame(0);
      }
    });

    const onVisibility = () => {
      if (!document.hidden) {
        lastTs = 0;
        wakeLoopRef.current?.();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      wakeLoopRef.current = null;
      unsubscribeAtlas();
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(paceTimerId);
      document.removeEventListener('visibilitychange', onVisibility);
      // Synchronously release 2D canvas backing stores on unmount before WebGL allocates
      canvas.width = 1;
      canvas.height = 1;
      if (wizardCanvasRef.current) {
        wizardCanvasRef.current.width = 1;
        wizardCanvasRef.current.height = 1;
      }
    };
  }, [subjectId, cardWidth, cardHeight]);

  // ── Unified Touch / Pointer Gestures: Card Hit = 3D Kugel Monolith Spin, Backdrop = 2D Room Pan, 2 Fingers = Pinch ──
  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const cam = cameraRef.current;
    if (
      !cam ||
      cam.mode === 'diving' ||
      launchingItemIdRef.current !== null ||
      isSpatialWarpActiveForVariant(getSpatialWarpState(), variant)
    ) {
      return;
    }
    if (
      (e.target as HTMLElement).closest(
        '[data-spatial-hud="true"], [data-web-hud="true"]'
      )
    ) {
      return;
    }

    const inter = interactionRef.current;
    inter.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const cardEl = (e.target as HTMLElement).closest<HTMLElement>('[data-card-index]');
    if (inter.pointers.size === 1) {
      const stageEl = stageRef.current;
      const stageRect = stageEl?.getBoundingClientRect();
      inter.primaryPointerId = e.pointerId;
      inter.startX = e.clientX;
      inter.startY = e.clientY;
      inter.lastX = e.clientX;
      inter.lastY = e.clientY;
      inter.lastMoveTs = performance.now();
      inter.hasDragged = false;
      inter.downIsPrimary = e.pointerType !== 'mouse' || e.button === 0;

      let hitCardIdx = -1;
      if (cardEl) {
        const parsed = Number.parseInt(cardEl.dataset.cardIndex ?? '-1', 10);
        if (Number.isFinite(parsed) && parsed >= 0) {
          hitCardIdx = parsed;
        }
      }

      // If a card is spinning, tilted edge-on, or settled on its 180° rear face (where front glass
      // has backface-visibility: hidden), keep its projected constellation socket clickable & grabbable!
      if (hitCardIdx < 0 && stageRect) {
        let bestScore = Infinity;
        for (let i = 0; i < itemsRef.current.length; i++) {
          const b = cardProjectedBoundsRef.current[i];
          const btnEl = cardRefs.current[i];
          if (!b?.visible || !btnEl) continue;
          const r = btnEl.getBoundingClientRect();
          if (
            r.width > 8 &&
            r.height > 8 &&
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top &&
            e.clientY <= r.bottom
          ) {
            const rcx = r.left + r.width * 0.5;
            const rcy = r.top + r.height * 0.5;
            const d = Math.hypot(e.clientX - rcx, e.clientY - rcy) / Math.max(0.4, b.scale);
            if (d < bestScore) {
              bestScore = d;
              hitCardIdx = i;
            }
          }
        }
      }

      inter.downCardIdx = hitCardIdx;

      if (hitCardIdx >= 0) {
        const idx = hitCardIdx;
        inter.gestureMode = 'card-spin';
        inter.spinCardIdx = idx;
        inter.grabbedCardIdx = idx;

        while (spinBodiesRef.current.length <= idx) {
          spinBodiesRef.current.push(createCardSpinBodyState());
        }
        const spinBody = spinBodiesRef.current[idx];
        const { caughtFastSpin, initialSpeed } = beginCardGrab(spinBody);

        tactileRef.current?.unlock(soundMutedRef.current);
        tactileRef.current?.onCardGrab(caughtFastSpin, initialSpeed, soundMutedRef.current);
        odieSpinObsRef.current.grabNonce += 1;

        // NOTE: Do NOT call stageEl.setPointerCapture here on pointerdown!
        // On desktop Chromium/PWA, capturing pointer on the parent stage div before any drag movement
        // redirects pointerup away from <button>, preventing native mouse click events on cards.
        // Pointer capture is deferred until handleArenaPointerMove crosses the drag threshold!

        const bound = cardProjectedBoundsRef.current[idx];
        if (bound && bound.visible && stageRect) {
          const localX = e.clientX - stageRect.left - bound.cx;
          const localY = e.clientY - stageRect.top - bound.cy;
          const halfW = Math.max(24, cardWidth * bound.scale * 0.5);
          const halfH = Math.max(20, cardHeight * bound.scale * 0.5);
          inter.grabTiltY = clamp(localX / halfW, -1, 1);
          inter.grabTiltX = clamp(-localY / halfH, -1, 1);
        }
        return;
      }

      // Touched empty cosmic space between cards -> pan the 3D room camera
      inter.gestureMode = 'room-pan';
      inter.spinCardIdx = -1;
      inter.grabbedCardIdx = -1;
      inter.downCardIdx = -1;
      cam.arcVelocity = 0;
      cam.pitchVelocity = 0;
    } else if (inter.pointers.size === 2) {
      if (inter.spinCardIdx >= 0 && spinBodiesRef.current[inter.spinCardIdx]) {
        endCardGrab(spinBodiesRef.current[inter.spinCardIdx]);
      }
      inter.gestureMode = 'pinch';
      inter.spinCardIdx = -1;
      inter.grabbedCardIdx = -1;
      inter.hasDragged = true;
      cam.isDragging = true;
      const pts = Array.from(inter.pointers.values());
      inter.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      inter.pinchStartDolly = cam.targetDollyZ;
    }
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const cam = cameraRef.current;
    if (
      !cam ||
      cam.mode === 'diving' ||
      launchingItemIdRef.current !== null ||
      isSpatialWarpActiveForVariant(getSpatialWarpState(), variant)
    ) {
      return;
    }
    const inter = interactionRef.current;

    if (!inter.pointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse') {
        const stage = stageRef.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          inter.gazeX = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1) * 0.5;
          inter.gazeY = clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1) * 0.4;
        }
      }
      return;
    }

    inter.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (inter.pointers.size === 2 || inter.gestureMode === 'pinch') {
      const pts = Array.from(inter.pointers.values());
      if (pts.length >= 2) {
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (inter.pinchStartDist > 12) {
          const deltaPx = dist - inter.pinchStartDist;
          cam.targetDollyZ = clamp(
            inter.pinchStartDolly + deltaPx * 2.2,
            MIN_DOLLY_Z,
            MAX_DOLLY_Z
          );
        }
      }
      return;
    }

    if (e.pointerId !== inter.primaryPointerId) return;

    const now = performance.now();
    const dtSec = clamp((now - inter.lastMoveTs) / 1000, 0.004, 0.064);
    const dx = e.clientX - inter.lastX;
    const dy = e.clientY - inter.lastY;
    const totalDist = Math.hypot(e.clientX - inter.startX, e.clientY - inter.startY);

    if (inter.gestureMode === 'card-spin' && inter.spinCardIdx >= 0) {
      if (!inter.hasDragged && totalDist > 7) {
        inter.hasDragged = true;
        if (cam.mode === 'emerging') {
          cam.mode = 'exploring';
        }
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic test pointers lacking capture
        }
      }

      const spinBody = spinBodiesRef.current[inter.spinCardIdx];
      if (inter.hasDragged && spinBody && (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05)) {
        const stageRect = stageRef.current?.getBoundingClientRect();
        const bound = cardProjectedBoundsRef.current[inter.spinCardIdx];
        const effScale = bound?.visible ? bound.scale : 1;
        const scaledW = Math.max(64, cardWidth * effScale);
        const scaledH = Math.max(52, cardHeight * effScale);

        let localNx = 0;
        let localNy = 0;
        if (bound?.visible && stageRect) {
          localNx = clamp((e.clientX - stageRect.left - bound.cx) / (scaledW * 0.5), -1.2, 1.2);
          localNy = clamp((e.clientY - stageRect.top - bound.cy) / (scaledH * 0.5), -1.2, 1.2);
        }

        const reducedMotion =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        applyCardPointerDrag(spinBody, {
          dxPx: dx,
          dyPx: dy,
          dtSec,
          localNx,
          localNy,
          cardWidthPx: scaledW,
          cardHeightPx: scaledH,
          reducedMotion,
        });
      }

      inter.lastX = e.clientX;
      inter.lastY = e.clientY;
      inter.lastMoveTs = now;
      return;
    }

    // Empty-space drag pans the 3D room camera cleanly
    if (!inter.hasDragged && totalDist > 8) {
      inter.hasDragged = true;
      inter.grabbedCardIdx = -1;
      dpadSelectedIndexRef.current = null;
      hasUserNavigatedRef.current = true;
      cam.isDragging = true;
      if (cam.mode === 'emerging') {
        cam.mode = 'exploring';
      }
      wakeLoopRef.current?.();
    }

    if (inter.hasDragged && inter.gestureMode === 'room-pan') {
      const vw = Math.max(320, viewport.w);
      const vh = Math.max(480, viewport.h);

      const dYaw = -(dx / vw) * (isCompactPortrait ? 1.48 : 1.15);
      const dPitch = -(dy / vh) * 0.72;

      cam.targetArcAngle += dYaw;
      cam.targetLookPitch += dPitch;
      cam.arcVelocity = clamp(dYaw / dtSec, -4.4, 4.4);
      cam.pitchVelocity = clamp(dPitch / dtSec, -2.0, 2.0);

      inter.lastX = e.clientX;
      inter.lastY = e.clientY;
      inter.lastMoveTs = now;
    }
  };

  const selectCardAtIndex = (idx: number, buttonEl?: HTMLElement | null) => {
    const inter = interactionRef.current;
    const now = performance.now();
    if (now - inter.lastSelectedTs < 360) return;

    const cam = cameraRef.current;
    if (
      !cam ||
      cam.mode === 'diving' ||
      launchingItemIdRef.current !== null ||
      isSpatialWarpActiveForVariant(getSpatialWarpState(), variant)
    ) {
      return;
    }

    const item = itemsRef.current[idx];
    if (!item) return;

    inter.lastSelectedTs = now;
    triggerItemSelection(item, idx, buttonEl ?? cardRefs.current[idx]);
  };

  const handleArenaPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const cam = cameraRef.current;
    const inter = interactionRef.current;
    const wasPrimaryPointer = e.pointerId === inter.primaryPointerId;
    inter.pointers.delete(e.pointerId);

    try {
      if (stageRef.current?.hasPointerCapture(e.pointerId)) {
        stageRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    if (inter.pointers.size === 0) {
      let caughtSpinOnTap = false;
      if (inter.spinCardIdx >= 0 && spinBodiesRef.current[inter.spinCardIdx]) {
        const body = spinBodiesRef.current[inter.spinCardIdx];
        caughtSpinOnTap = body.wasFastAtGrab;
        endCardGrab(body);
      }

      const tappedCardIdx = inter.downCardIdx;
      const shouldSelectOnTap =
        e.type === 'pointerup' &&
        wasPrimaryPointer &&
        inter.downIsPrimary &&
        tappedCardIdx >= 0 &&
        !inter.hasDragged &&
        !caughtSpinOnTap &&
        performance.now() >= inter.suppressClickUntil;

      // Suppress navigation click if user dragged OR tapped a fast-spinning card to catch/brake it!
      if (inter.hasDragged || caughtSpinOnTap) {
        inter.suppressClickUntil = performance.now() + 280;
      }

      inter.primaryPointerId = null;
      inter.gestureMode = 'none';
      inter.spinCardIdx = -1;
      inter.hasDragged = false;
      inter.grabbedCardIdx = -1;
      inter.downCardIdx = -1;
      inter.downIsPrimary = false;
      if (cam) cam.isDragging = false;

      if (shouldSelectOnTap) {
        selectCardAtIndex(tappedCardIdx, cardRefs.current[tappedCardIdx]);
      }
    }
  };

  const handleArenaWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const cam = cameraRef.current;
    if (
      !cam ||
      cam.mode === 'diving' ||
      launchingItemIdRef.current !== null ||
      isSpatialWarpActiveForVariant(getSpatialWarpState(), variant)
    ) {
      return;
    }
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    dpadSelectedIndexRef.current = null;
    hasUserNavigatedRef.current = true;
    const lay = layoutRef.current;

    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      cam.targetDollyZ = clamp(
        cam.targetDollyZ - e.deltaY * 0.55,
        MIN_DOLLY_Z,
        MAX_DOLLY_Z
      );
      wakeLoopRef.current?.();
      return;
    }

    const dominantDelta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    cam.targetArcAngle = clamp(
      cam.targetArcAngle + dominantDelta * 0.0022,
      lay.minArcAngle - 0.1,
      lay.maxArcAngle + 0.1
    );
    wakeLoopRef.current?.();
  };

  const handleVirtualWheelThrust = useCallback((thrustUnits: number) => {
    const cam = cameraRef.current;
    if (
      !cam ||
      cam.mode === 'diving' ||
      launchingItemIdRef.current !== null ||
      isSpatialWarpActiveForVariant(getSpatialWarpState(), variantRef.current)
    ) {
      return;
    }
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    dpadSelectedIndexRef.current = null;
    hasUserNavigatedRef.current = true;
    const lay = layoutRef.current;
    cam.targetArcAngle = clamp(
      cam.targetArcAngle + thrustUnits * 0.13,
      lay.minArcAngle - 0.1,
      lay.maxArcAngle + 0.1
    );
    wakeLoopRef.current?.();
  }, []);

  // Single tap/click or keyboard Enter/Space on ANY visible floating card launches it cleanly!
  const handleCardClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    _item: SpatialRoomItem,
    idx: number
  ) => {
    const inter = interactionRef.current;
    if (performance.now() < inter.suppressClickUntil) {
      e.preventDefault();
      return;
    }
    selectCardAtIndex(idx, e.currentTarget);
  };

  const handleToggleOverview = () => {
    const cam = cameraRef.current;
    if (!cam || cam.mode === 'diving') return;
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    toggleSpatialOverview(cam, layoutRef.current);
    wakeLoopRef.current?.();
  };

  const handleStepCard = (delta: -1 | 1) => {
    const cam = cameraRef.current;
    if (!cam || cam.mode === 'diving') return;
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    hasUserNavigatedRef.current = true;
    const nextIdx = clamp(activeIndex + delta, 0, Math.max(0, items.length - 1));
    dpadSelectedIndexRef.current = nextIdx;
    activeIndexRef.current = nextIdx;
    setActiveIndex(nextIdx);
    if (layoutRef.current.cards.length <= 8 && !cam.isOverview) {
      cam.targetArcAngle = 0;
      cam.targetLookPitch = 0;
    } else {
      focusSpatialCard(cam, layoutRef.current, nextIdx, !cam.isOverview);
    }
    wakeLoopRef.current?.();
  };

  const handleRecenter = () => {
    const cam = cameraRef.current;
    if (!cam || cam.mode === 'diving') return;
    if (cam.mode === 'emerging') cam.mode = 'exploring';
    dpadSelectedIndexRef.current = null;
    hasUserNavigatedRef.current = false;
    focusSpatialCard(cam, layoutRef.current, initialFocusIndex, true);
    wakeLoopRef.current?.();
  };

  const activeItem = items[activeIndex] ?? items[0];
  const ctaText =
    primaryCtaLabel ??
    (variant === 'lessons'
      ? activeItem?.isCompleted
        ? 'Review'
        : 'Enter'
      : 'Enter');

  return (
    <div
      ref={stageRef}
      data-testid={testId}
      data-fire-tv={isFireTv ? 'true' : undefined}
      data-spatial-variant={variant}
      data-room-subject={subjectId}
      data-room-mode={isDiving ? 'diving' : isOverview ? 'overview' : 'exploring'}
      onPointerDown={handleArenaPointerDown}
      onPointerMove={handleArenaPointerMove}
      onPointerUp={handleArenaPointerEnd}
      onPointerCancel={handleArenaPointerEnd}
      onWheel={handleArenaWheel}
      className="relative h-dvh w-full select-none overflow-hidden bg-[#050B16] text-[#F8F4EC] touch-none"
    >
      {/* Layer 1A: GPU-Composited Bespoke Natural/Cosmic Painted 3D World Panorama with Gradual Illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#030712]"
      >
        <div
          ref={worldLayerRef}
          data-testid="spatial-world-layer"
          data-world-variant={variant}
          data-world-reveal="0"
          className="absolute inset-0 overflow-hidden"
          style={{
            opacity: isSpatialWarpActiveForVariant(getSpatialWarpState(), variant) ? 0 : 1,
            willChange: 'opacity',
          }}
        >
          <img
            ref={worldBgRef}
            src={worldImageUrl}
            alt=""
            decoding="async"
            fetchPriority="high"
            data-testid="spatial-world-image"
            className="h-full w-full object-cover object-center"
            style={{ willChange: 'transform', transform: 'scale(1.28)' }}
          />
          {/* Per-subject atmospheric color grade & top/bottom legibility depth veil */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(4,9,20,0.44) 0%, ${theme.nebulaSecondary} 28%, rgba(4,9,20,0.18) 55%, rgba(3,7,16,0.48) 100%)`,
            }}
          />
        </div>
      </div>

      {/* Layer 1B: Lightweight Transparent 3D Overlay Canvas (Volumetric Light Shafts, Warp Beacon, 3D Motes & Golden Ribbon) */}
      <canvas
        ref={canvasRef}
        data-testid="spatial-room-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Layer 2: Organic 3D Floating Constellation of Thick Sculptural Glass Tablets */}
      <main
        id="main-content"
        aria-label={`${roomTitle} 3D spatial room`}
        className="absolute inset-0 overflow-hidden"
        style={{
          perspective: '880px',
          perspectiveOrigin: '50% 49.5%',
        }}
      >
        {items.map((item, idx) => {
          const isFocused = idx === activeIndex;
          const isLaunching = launchingItemId === item.id;
          const titleLen = item.title.length;
          const titleSizeClass = isMobileLandscape
            ? titleLen > 48
              ? 'text-[9.5px] leading-[1.14]'
              : titleLen > 32
                ? 'text-[10.5px] leading-[1.16]'
                : 'text-[11.5px] leading-[1.18]'
            : titleLen > 52
              ? 'text-[10.5px] leading-[1.18]'
              : titleLen > 36
                ? 'text-[11.5px] leading-[1.20]'
                : 'text-[12.5px] leading-[1.22]';

          const cardStatus = item.isCompleted
            ? 'done'
            : item.isInProgress
              ? 'active'
              : item.isUpNext
                ? 'up-next'
                : 'standard';

          return (
            <button
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              data-testid={item.testId}
              data-spatial-card="true"
              data-card-index={idx}
              data-card-status={cardStatus}
              data-focused={isFocused ? 'true' : 'false'}
              data-grabbed="false"
              data-spin-active="false"
              data-overdrive="false"
              data-rear-visible="false"
              data-warping="false"
              data-up-next={item.isUpNext && !item.isCompleted ? 'true' : 'false'}
              onMouseEnter={() => {
                if (interactionRef.current.gestureMode === 'none') {
                  interactionRef.current.grabbedCardIdx = idx;
                }
              }}
              onMouseLeave={() => {
                if (
                  interactionRef.current.gestureMode === 'none' &&
                  interactionRef.current.grabbedCardIdx === idx
                ) {
                  interactionRef.current.grabbedCardIdx = -1;
                }
              }}
              onFocus={(e) => {
                const inter = interactionRef.current;
                if (inter.pointers.size > 0 || inter.gestureMode !== 'none') return;
                if (
                  typeof e.currentTarget.matches === 'function' &&
                  !e.currentTarget.matches(':focus-visible')
                ) {
                  return;
                }
                const cam = cameraRef.current;
                if (cam && !cam.isDragging && cam.mode === 'exploring') {
                  focusSpatialCard(cam, layoutRef.current, idx, !cam.isOverview);
                }
              }}
              onClick={(e) => handleCardClick(e, item, idx)}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                left: 0,
                top: 0,
                willChange: 'transform',
                ['--card-accent' as string]: theme.accentHex,
                ['--card-secondary' as string]: theme.secondaryHex,
              }}
              className="odyssey-spatial-card-btn group absolute rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
            >
              {/* Multi-slice 3D glass monolith layers (skipped on Fire TV so each card renders as 1 crisp flat GPU quad) */}
              {!isFireTv && (
                <>
                  {/* Prismatic High-Speed Overdrive Halo (blooms when pumped to multi-revolution speed) */}
                  <span aria-hidden="true" className="odyssey-monolith-overdrive-halo" />

                  {/* 7 Strictly Parallel 2px-Pitch Laminated Volumetric Slices (-6px..+6px): Gold=Done, Coral=Up next, Teal=Active */}
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n6"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n4 odyssey-monolith-spin-detail"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-core odyssey-monolith-slice-z-n2 odyssey-monolith-spin-detail"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-core odyssey-monolith-slice-z-0"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-core odyssey-monolith-slice-z-p2 odyssey-monolith-spin-detail"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p4 odyssey-monolith-spin-detail"
                  />
                  <span
                    aria-hidden="true"
                    className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p6 odyssey-monolith-spin-detail"
                  />

                  {/* Z = -8px (rotated 180°): Non-Mirrored Engraved Odyssey Rear Monument Face (100% Unclipped) */}
                  {(() => {
                    const rearSummary = stripCardBackMarkup(item.summary);
                    const rearTextClass = getCardBackTypographyClass(rearSummary.length);
                    return (
                      <div
                        aria-hidden="true"
                        className="odyssey-monolith-rear flex flex-col justify-between px-2.5 py-1.5"
                      >
                        <span className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] border-[#F3C979]/55" />
                        <span className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] border-[#F3C979]/55" />
                        <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] border-[#2DD4BF]/50" />
                        <span className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 rounded-br-[3px] border-r-[1.5px] border-b-[1.5px] border-[#2DD4BF]/50" />

                        <div className="flex shrink-0 items-center justify-between gap-1 text-[9.5px] font-mono tabular-nums text-[#94A3B8]">
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <AmbientPhenomenonGlyph
                              spec={item.preview}
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span className="truncate font-semibold text-[#2DD4BF]/90">
                              {item.indexLabel}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 ${
                              item.isCompleted
                                ? 'font-sans font-semibold text-[#F3C979]'
                                : item.isUpNext
                                  ? 'font-sans font-semibold text-[#F07143]'
                                  : 'font-mono text-[9px] text-[#94A3B8]'
                            }`}
                          >
                            {item.isCompleted
                              ? 'Done'
                              : item.isUpNext
                                ? 'Up next'
                                : item.metaLeft}
                          </span>
                        </div>

                        <div className="my-0.5 flex flex-1 items-center justify-center px-0.5 text-center">
                          <p
                            data-card-rear-copy="true"
                            className={`text-balance text-[#E2E8F0]/95 ${rearTextClass}`}
                          >
                            {renderScientificText(rearSummary, `rear-${item.id}`)}
                          </p>
                        </div>

                        <div className="h-[1.5px] w-full shrink-0 rounded-full bg-gradient-to-r from-transparent via-[#F3C979]/45 to-transparent" />
                      </div>
                    );
                  })()}
                </>
              )}

              {/* Z = +8px: Translucent Smoked Spatial Glass Front Face (100% Unclipped Title-First) */}
              <div
                className={`odyssey-spatial-glass flex h-full w-full flex-col justify-between rounded-2xl px-2.5 py-2 ${
                  isLaunching ? 'ring-2 ring-[#F3C979]/90' : ''
                }`}
              >
                {/* Chamfered Odyssey spatial corner brackets */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] border-[#F3C979]/65"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] border-[#F3C979]/65"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 rounded-bl-[3px] border-b-[1.5px] border-l-[1.5px] border-[#2DD4BF]/55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 bottom-1.5 h-2 w-2 rounded-br-[3px] border-r-[1.5px] border-b-[1.5px] border-[#2DD4BF]/55"
                />

                {/* Top Header: Subtle Luminous Scientific Glyph + Unboxed Index + Status */}
                <div className="odyssey-spatial-parallax-copy flex shrink-0 items-center justify-between gap-1 text-[10px]">
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <AmbientPhenomenonGlyph spec={item.preview} className="h-3.5 w-3.5" />
                    <span className="truncate font-mono font-semibold tracking-tight text-[#2DD4BF] tabular-nums">
                      {item.indexLabel}
                    </span>
                  </span>
                  {item.isCompleted ? (
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#2DD4BF]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Done</span>
                    </span>
                  ) : item.isInProgress ? (
                    <span className="shrink-0 font-semibold text-[#F59E0B]">
                      Active
                    </span>
                  ) : item.isUpNext ? (
                    <span className="shrink-0 font-semibold text-[#F07143]">
                      Up next
                    </span>
                  ) : (
                    <ChevronRight
                      className="h-3 w-3 shrink-0 text-[#94A3B8]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Middle Generous Title Zone: ZERO line-clamp, ZERO overflow-hidden clipping! */}
                <div className="odyssey-spatial-parallax-copy flex flex-1 items-center py-0.5">
                  <h2
                    data-card-title="true"
                    className={`font-display font-bold text-[#F8F4EC] ${titleSizeClass}`}
                  >
                    {item.title}
                  </h2>
                </div>

                {/* Bottom Luminous Progress Filament & Tabular Unboxed Metadata */}
                <div className="odyssey-spatial-parallax-copy shrink-0">
                  <div className="mb-1 flex items-center justify-between gap-1 font-mono text-[9.5px] text-[#B6C5D6] tabular-nums">
                    <span className="truncate">{item.metaLeft}</span>
                    {item.metaRight && (
                      <span className="shrink-0 text-[#F3C979]/95">{item.metaRight}</span>
                    )}
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-[3px] w-full overflow-hidden rounded-full bg-white/14"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.isUpNext && !item.isCompleted
                          ? 'bg-gradient-to-r from-[#F07143] to-[#F3C979]'
                          : 'bg-gradient-to-r from-[#225D58] to-[#2DD4BF]'
                      }`}
                      style={{
                        width: `${Math.max(
                          item.isCompleted ? 100 : item.progressPct,
                          item.isUpNext ? 14 : 0
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}

        {/* Quiet Rightward Edge Cue when 9–11 cards extend to the right */}
        {items.length > 8 && (
          <button
            ref={panMoreHintRef}
            type="button"
            data-spatial-hud="true"
            data-testid="spatial-pan-more-cue"
            aria-label={`Pan right to view ${items.length - 8} more lessons`}
            onClick={() => {
              const cam = cameraRef.current;
              if (cam && cam.mode !== 'diving') {
                if (cam.mode === 'emerging') cam.mode = 'exploring';
                hasUserNavigatedRef.current = true;
                focusSpatialCard(cam, layoutRef.current, 8, true);
              }
            }}
            style={{ opacity: 0 }}
            className="absolute top-1/2 right-1.5 z-20 flex min-h-[44px] -translate-y-1/2 flex-col items-center justify-center gap-0.5 rounded-xl border border-[#F3C979]/40 bg-[#071120]/82 px-1.5 py-2 text-[#F3C979] shadow-[0_8px_20px_rgba(0,0,0,0.6)] transition-opacity duration-200 hover:border-[#F3C979]/75 active:scale-95"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="font-mono text-[9.5px] font-semibold tabular-nums">
              +{items.length - 8}
            </span>
          </button>
        )}
      </main>

      {/* Over-the-Shoulder Odysseus Foreground Presence inside Subject Chambers (before transfiguring into Odie) */}
      {variant === 'subtopics' && (
        <canvas
          ref={wizardCanvasRef}
          data-testid="chamber-odysseus-presence"
          aria-hidden="true"
          style={{
            width: isCompactPortrait ? '156px' : '244px',
            height: isCompactPortrait ? '228px' : '340px',
            opacity: wizardPresenceVisible ? 0.94 : 0,
            willChange: 'opacity',
          }}
          className="pointer-events-none absolute bottom-0 left-0 z-20 transition-opacity duration-200"
        />
      )}

      {/* Portrait Mobile Rotate-to-Landscape Encouragement Banner */}
      <MobileLandscapePrompt
        variant="floating"
        hidden={isDiving || Boolean(launchingItemId)}
      />

      {/* Mobile Right-Edge Machined Knurled Virtual Haptic Scroll Wheel */}
      <VirtualHapticScrollWheel
        onThrust={handleVirtualWheelThrust}
        tactileController={tactileRef.current}
        soundMuted={soundMuted}
        depthProgress01={
          items.length > 1 ? activeIndex / (items.length - 1) : 0
        }
        hidden={isDiving || Boolean(launchingItemId) || !wizardPresenceVisible}
      />

      {/* Layer 3A: Minimal Floating Top-Safe Corner HUD (fades cleanly in after warp exit) */}
      <header
        ref={headerRef}
        data-spatial-hud="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-safe-x pt-safe tv-safe-x"
      >
        <div className={`pointer-events-auto flex min-w-0 items-center gap-2 ${isMobileLandscape ? 'pt-1' : 'pt-1.5'}`}>
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-white/15 bg-[#081322]/82 text-xs font-semibold text-[#F8F4EC] shadow-[0_8px_20px_rgba(0,0,0,0.45)] transition-colors hover:border-[#2DD4BF]/55 hover:bg-[#0D1E34] active:scale-95 ${
              isMobileLandscape ? 'min-h-[36px] px-2.5' : 'min-h-[44px] px-3'
            }`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-[#2DD4BF]" aria-hidden="true" />
            <span className="whitespace-nowrap">{backLabel}</span>
          </button>

          <div
            className={`min-w-0 rounded-2xl border border-white/10 bg-[#081322]/74 ${
              isMobileLandscape ? 'flex items-center gap-2 px-2.5 py-1.5' : 'px-3 py-1.5'
            }`}
          >
            <h1 className="truncate font-display text-[13px] font-bold leading-tight text-[#F8F4EC]">
              {roomTitle}
            </h1>
            {isMobileLandscape && (
              <span aria-hidden="true" className="text-[10px] text-[#64748B]">
                ·
              </span>
            )}
            <p className="truncate font-mono text-[10px] text-[#94A3B8] tabular-nums">
              {completedCount}/{totalCount} {variant === 'subtopics' ? 'labs' : 'done'} · {items.length} {variant === 'subtopics' ? 'topics' : 'lessons'}
            </p>
          </div>
        </div>

        <div className={`pointer-events-auto flex shrink-0 items-center gap-1.5 overflow-visible ${isMobileLandscape ? 'pt-1' : 'pt-1.5'}`}>
          <FlightSoundToggle
            muted={soundMuted}
            onToggle={onToggleSound}
            tone="dark"
            className={`rounded-2xl shadow-[0_8px_20px_rgba(0,0,0,0.45)] ${
              isMobileLandscape ? 'min-h-[36px] min-w-[36px]' : 'min-h-[44px] min-w-[44px]'
            }`}
          />
          {variant === 'lessons' && (
            <button
              type="button"
              data-testid={perchTestId}
              onClick={onGoHome}
              aria-label="Return to Great Hall"
              className={`flex items-center justify-center overflow-visible rounded-2xl transition-transform duration-150 hover:scale-[1.05] active:scale-95 ${
                isMobileLandscape ? 'h-9 w-9' : 'h-11 w-11'
              }`}
            >
              <OdysseyMascot
                className={isMobileLandscape ? 'h-8 w-8' : 'h-10 w-10'}
                alt=""
                perched={!perchEmpty}
                isActivePerch
                tone="dark"
                spinObservationRef={odieSpinObsRef}
              />
            </button>
          )}
        </div>
      </header>

      {/* Layer 3B: Ergonomic Bottom-Thumb Spatial Capsule (<12% total sticky height) */}
      <footer
        ref={footerRef}
        data-spatial-hud="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center px-safe-x pb-safe tv-safe-x"
      >
        <div
          className={`pointer-events-auto flex w-full max-w-[366px] items-center justify-between gap-1.5 rounded-2xl border border-white/14 bg-[#081322]/86 shadow-[0_14px_34px_rgba(0,0,0,0.65)] ${
            isMobileLandscape ? 'mb-1 p-1' : 'mb-2 p-1.5'
          }`}
        >
          <button
            type="button"
            data-testid="spatial-overview-toggle"
            aria-pressed={isOverview}
            onClick={handleToggleOverview}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors active:scale-95 ${
              isMobileLandscape ? 'min-h-[36px]' : 'min-h-[44px]'
            } ${
              isOverview
                ? 'border border-[#F3C979]/50 bg-[#F3C979]/18 text-[#F3C979]'
                : 'border border-white/10 bg-white/5 text-[#E2E8F0] hover:bg-white/10'
            }`}
          >
            {isOverview ? (
              <Minimize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">{isOverview ? 'Close' : 'Overview'}</span>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous floating card"
              disabled={activeIndex <= 0}
              onClick={() => handleStepCard(-1)}
              className={`flex w-9 items-center justify-center rounded-xl text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 ${
                isMobileLandscape ? 'h-9' : 'h-11'
              }`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="spatial-position-indicator"
              onClick={handleRecenter}
              title={`Recenter ${theme.roomLabel}`}
              aria-label={`Card ${activeIndex + 1} of ${items.length}. Tap to recenter`}
              className={`inline-flex items-center gap-1 rounded-xl px-2 font-mono text-[11.5px] font-medium text-[#F3C979] tabular-nums transition-colors hover:bg-white/10 ${
                isMobileLandscape ? 'h-9' : 'h-11'
              }`}
            >
              <Compass className="h-3 w-3 opacity-80" aria-hidden="true" />
              <span>
                {activeIndex + 1}/{items.length}
              </span>
            </button>
            <button
              type="button"
              aria-label="Next floating card"
              disabled={activeIndex >= items.length - 1}
              onClick={() => handleStepCard(1)}
              className={`flex w-9 items-center justify-center rounded-xl text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 ${
                isMobileLandscape ? 'h-9' : 'h-11'
              }`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {activeItem && (
            <button
              type="button"
              data-testid="spatial-primary-cta"
              onClick={() =>
                triggerItemSelection(
                  activeItem,
                  activeIndex,
                  cardRefs.current[activeIndex]
                )
              }
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold text-[#F8F4EC] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#1C4F4A] active:scale-95 ${
                isMobileLandscape ? 'min-h-[36px]' : 'min-h-[44px]'
              }`}
            >
              <span className="whitespace-nowrap">{ctaText}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>

      {/* Warm-Parchment Portal Dissolve Overlay for the 3D Camera Dive into Standard 2D Lessons */}
      <div
        ref={portalDissolveRef}
        aria-hidden="true"
        style={{ opacity: 0, backgroundColor: theme.portalDissolveHex }}
        className="pointer-events-none absolute inset-0 z-40"
      />
    </div>
  );
};
