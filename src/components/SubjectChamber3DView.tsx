import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
} from 'lucide-react';
import type { SubjectId } from '../types/curriculum';
import type { RectBox } from '../engine/birdFlightMath';
import {
  exitDevGlbSession,
  isDevGlbSessionActive,
  subscribeDevGlbSession,
} from '../engine/devGlbTestSession';
import {
  GreatHallSoundscapeController,
  playTernToWizardAudioSequence,
  playWizardToTernAudioSequence,
} from '../engine/greatHallAudio';
import { getFireTvProfile, getGraphicsQualityProfile } from '../engine/fireTvProfile';
import { waitForWebglStageHandoff } from '../engine/webglStageHandoff';
import {
  getBundledOdysseusV4State,
  getBundledOdysseusV4TemplateSync,
  retryBundledOdysseusV4Load,
  subscribeBundledOdysseusV4,
  type HallGlbRuntimeSnapshot,
} from '../engine/greatHallGlbCharacterRuntime';
import {
  createOdysseyGamepadTracker,
  sampleOdysseyGamepad,
} from '../engine/odysseyGamepad';
import {
  isTvBackKey,
  isTvSelectKey,
  resolve3dMovementKeyCode,
} from '../engine/spatialFocusNav';
import type { Gesture } from '../engine/odysseusExplorerV3';
import {
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  dampCardTowardUpright,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  getTiltAngleFromUprightRad,
  stepCardSpinPhysics,
  type CardSpinBodyState,
  type Quat,
} from '../engine/spatialCardSpinPhysics';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import {
  CHAMBER_CARD_SPIN_INTERACT_DIST_M,
  type ChamberConjureState,
} from '../engine/subjectChamberMath';
import {
  mountSubjectChamberWebglStage,
  type ProjectedChamberCardNode,
  type SubjectChamberFrameTelemetry,
  type SubjectChamberWebglStageHandle,
} from '../engine/subjectChamberWebglStage';
import { MobileLandscapePrompt } from './MobileLandscapePrompt';
import { MobileWalkThumbstick } from './MobileWalkThumbstick';
import { OdysseusAvatarCover } from './OdysseusAvatarCover';
import { GraphicsQualityControl } from './GraphicsQualityControl';
import { FlightSoundToggle } from './OdysseyBrand';
import type { SpatialRoomItem } from './SpatialRoomStage';
import type { ReviewAction } from '../engine/odysseusExplorerV4';
import {
  GREAT_HALL_TEXTURE_URLS,
  SUBJECT_WORLD_IMAGE_URLS,
  getActiveBuiltInOdysseusModelUrl,
  loadSubjectWorldImage,
} from './spatialWorldAssets';
import { VirtualHapticScrollWheel } from './VirtualHapticScrollWheel';
import {
  WebglContextRecoveryOverlay,
  useWebglContextRecovery,
} from './WebglContextRecoveryOverlay';
import { useMobileViewport } from '../hooks/useMobileViewport';

const LazyGreatHallDevGlbPanel = import.meta.env.DEV
  ? React.lazy(() => import('./GreatHallDevGlbPanel'))
  : null;

export interface SubjectChamber3DViewProps {
  subjectId: SubjectId;
  roomTitle: string;
  roomSubtitle: string;
  items: SpatialRoomItem[];
  initialFocusIndex: number;
  completedCount: number;
  totalCount: number;
  onBack: () => void;
  onOpenSubtopic: (subtopicId: string, cardRect?: RectBox) => void;
  returningFromSubtopicId?: string | null;
  onReturnTransfigurationComplete?: () => void;
  wizardPresenceVisible?: boolean;
  launchingItemId?: string | null;
  soundMuted: boolean;
  onToggleSound: () => void;
  testId: string;
}

export const SubjectChamber3DView: React.FC<SubjectChamber3DViewProps> = ({
  subjectId,
  roomTitle,
  roomSubtitle,
  items,
  initialFocusIndex,
  completedCount,
  totalCount,
  onBack,
  onOpenSubtopic,
  returningFromSubtopicId = null,
  onReturnTransfigurationComplete,
  wizardPresenceVisible = true,
  launchingItemId = null,
  soundMuted,
  onToggleSound,
  testId,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const portalVeilRef = useRef<HTMLDivElement | null>(null);
  const arrivalVeilRef = useRef<HTMLDivElement | null>(null);
  const stageHandleRef = useRef<SubjectChamberWebglStageHandle | null>(null);
  const soundscapeRef = useRef<GreatHallSoundscapeController | null>(null);
  const stopTransfigAudioRef = useRef<(() => void) | null>(null);
  const tactileRef = useRef<SpatialCardTactileController | null>(null);
  if (!tactileRef.current && typeof window !== 'undefined') {
    tactileRef.current = new SpatialCardTactileController();
  }

  const initialReturnCardIdx = useMemo(() => {
    if (!returningFromSubtopicId) return -1;
    return items.findIndex((it) => it.id === returningFromSubtopicId);
  }, [items, returningFromSubtopicId]);

  const initiallyConjuredRef = useRef<boolean>(
    !wizardPresenceVisible || initialReturnCardIdx >= 0 || getFireTvProfile().isFireTv
  );
  // Capture mount-time arrival veil visibility in state so clearing `returningFromSubtopicId`
  // after Odie -> Odysseus return transformation NEVER flips inline `style.opacity` back to 1!
  const [arrivalVeilOpacity, setArrivalVeilOpacity] = useState<number>(() =>
    initialReturnCardIdx >= 0 ? 0 : 1
  );

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const onOpenSubtopicRef = useRef(onOpenSubtopic);
  onOpenSubtopicRef.current = onOpenSubtopic;
  const onReturnTransfigurationCompleteRef = useRef(onReturnTransfigurationComplete);
  onReturnTransfigurationCompleteRef.current = onReturnTransfigurationComplete;
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const [internalLaunchingId, setInternalLaunchingId] = useState<string | null>(null);
  const effectiveLaunchingId = launchingItemId ?? internalLaunchingId;
  const launchingItemIdRef = useRef(effectiveLaunchingId);
  launchingItemIdRef.current = effectiveLaunchingId;

  const hasExitedRef = useRef(false);
  const diveInProgressRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState<number>(() => {
    if (initialReturnCardIdx >= 0) return initialReturnCardIdx;
    return Math.max(0, Math.min(items.length - 1, initialFocusIndex));
  });
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const [conjureState, setConjureState] = useState<ChamberConjureState>(() =>
    initiallyConjuredRef.current ? 'conjured' : 'glimmer'
  );
  const conjureStateRef = useRef<ChamberConjureState>(conjureState);

  const returnArchBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastReturnArchTfRef = useRef<string>('');
  const wheelSliderRef = useRef<HTMLDivElement | null>(null);
  const lastWheelPctRef = useRef<number>(-1);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const { isMobileLandscape, showLandscapeThumbstick } = useMobileViewport();

  const [devGlbSessionActive, setDevGlbSessionActive] = useState<boolean>(
    () => import.meta.env.DEV && isDevGlbSessionActive()
  );
  const devGlbSessionActiveRef = useRef<boolean>(devGlbSessionActive);
  devGlbSessionActiveRef.current = devGlbSessionActive;
  const [devGlbSnapshot, setDevGlbSnapshot] = useState<HallGlbRuntimeSnapshot | null>(null);

  const [bundledV4State, setBundledV4State] = useState(() => getBundledOdysseusV4State());
  const [stageAvatarReady, setStageAvatarReady] = useState<boolean>(
    () =>
      !wizardPresenceVisible ||
      Boolean(getBundledOdysseusV4TemplateSync()) ||
      (import.meta.env.DEV && isDevGlbSessionActive())
  );
  const stageAvatarReadyRef = useRef<boolean>(stageAvatarReady);
  stageAvatarReadyRef.current = stageAvatarReady;

  const {
    contextLossState,
    stageRemountKey,
    handleContextLossChange,
    handleManualReload,
  } = useWebglContextRecovery();

  useEffect(() => {
    setBundledV4State(getBundledOdysseusV4State());
    return subscribeBundledOdysseusV4(() => {
      setBundledV4State(getBundledOdysseusV4State());
    });
  }, []);

  const avatarCoverVisible =
    wizardPresenceVisible &&
    !devGlbSessionActive &&
    (bundledV4State.status !== 'ready' || !stageAvatarReady);
  const avatarCoverVisibleRef = useRef<boolean>(avatarCoverVisible);
  avatarCoverVisibleRef.current = avatarCoverVisible;

  const handleRetryBundledAvatar = useCallback(() => {
    void retryBundledOdysseusV4Load(getActiveBuiltInOdysseusModelUrl()).catch(() => {
      // Error message surfaced via bundledV4State subscription
    });
  }, []);

  const handleMobileStickMove = useCallback(
    (moveRight: number, moveForward: number, dtSec: number, sprintHeld: boolean) => {
      if (diveInProgressRef.current || avatarCoverVisibleRef.current) return;
      if (Math.hypot(moveRight, moveForward) > 0.02) {
        soundscapeRef.current?.markUserUnlocked(true);
        if (!soundMutedRef.current) {
          soundscapeRef.current?.startAmbient(false, true);
        }
      }
      stageHandleRef.current?.applyStickMove(moveRight, moveForward, dtSec, sprintHeld);
    },
    []
  );

  useEffect(() => {
    if (!wizardPresenceVisible || devGlbSessionActive) return;
    if (bundledV4State.status === 'ready' && !stageAvatarReady) {
      stageHandleRef.current?.requestRender();
    }
  }, [wizardPresenceVisible, devGlbSessionActive, bundledV4State.status, stageAvatarReady]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    return subscribeDevGlbSession(() => {
      const active = isDevGlbSessionActive();
      setDevGlbSessionActive(active);
      if (!active) {
        setDevGlbSnapshot(null);
      }
    });
  }, []);

  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const spinBodiesRef = useRef<CardSpinBodyState[]>([]);
  if (spinBodiesRef.current.length !== items.length) {
    spinBodiesRef.current = items.map(
      (_, i) => spinBodiesRef.current[i] ?? createCardSpinBodyState()
    );
  }
  const spinQuatsScratchRef = useRef<Quat[]>([]);
  const projectedCardsRef = useRef<ProjectedChamberCardNode[]>([]);

  const hoveredCloseCardIdxRef = useRef<number>(-1);
  const lastHoverRaycastMsRef = useRef<number>(0);

  const cardGrabSessionRef = useRef<{
    cardIdx: number;
    pointerId: number | null;
    lastX: number;
    lastY: number;
    lastTs: number;
    movedDist: number;
    wasFastAtGrab: boolean;
  }>({
    cardIdx: -1,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    movedDist: 0,
    wasFastAtGrab: false,
  });

  const bgTouchDragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
  });

  const unlockAudioAndStartScore = useCallback(() => {
    const sc = soundscapeRef.current;
    if (!sc) return;
    sc.markUserUnlocked();
    if (!soundMutedRef.current) {
      sc.startAmbient(false, true);
    }
  }, []);

  // Push current 3D card spin quaternions & focus/hover/grab indices directly into the WebGL Monolith Deck
  const pushCardStateToWebgl = useCallback(() => {
    const handle = stageHandleRef.current;
    if (!handle) return;
    const quats = spinQuatsScratchRef.current;
    quats.length = spinBodiesRef.current.length;
    for (let i = 0; i < spinBodiesRef.current.length; i++) {
      quats[i] = spinBodiesRef.current[i].q;
    }
    handle.syncCardInteractionState({
      spinQuats: quats,
      focusedIndex: activeIndexRef.current,
      hoveredIndex: hoveredCloseCardIdxRef.current,
      grabbedIndex: cardGrabSessionRef.current.cardIdx,
    });
  }, []);

  const a11yCardCacheRef = useRef<
    WeakMap<
      HTMLButtonElement,
      {
        vis: string;
        tf: string;
        grabbed: string;
        spinActive: string;
        overdrive: string;
        rearVisible: string;
        wizardDist: string;
      }
    >
  >(new WeakMap());

  // Position invisible semantic `<button>` proxies over each projected 3D WebGL card for keyboard Tab/Enter & screen readers
  // Uses fixed base dimensions + GPU-composited `translate3d(...) scale(...)` with dirty-caching so 60fps frames NEVER trigger browser Layout/Reflow!
  const syncA11yCardProxy = useCallback((idx: number) => {
    const el = cardRefs.current[idx];
    const proj = projectedCardsRef.current[idx];
    const body = spinBodiesRef.current[idx];
    if (!el || !proj || !body) return;

    let cache = a11yCardCacheRef.current.get(el);
    if (!cache) {
      cache = {
        vis: '',
        tf: '',
        grabbed: '',
        spinActive: '',
        overdrive: '',
        rearVisible: '',
        wizardDist: '',
      };
      a11yCardCacheRef.current.set(el, cache);
    }

    const reveal = proj.conjureReveal01;
    if (!proj.inFront || reveal <= 0.15) {
      if (cache.vis !== 'hidden') {
        cache.vis = 'hidden';
        el.style.visibility = 'hidden';
      }
      return;
    }

    if (cache.vis !== 'visible') {
      cache.vis = 'visible';
      el.style.visibility = 'visible';
    }

    const scale = Math.max(0.2, proj.perspectiveScale);
    const tx = Math.round(proj.sx - 124);
    const ty = Math.round(proj.sy - 161);
    const nextTf = `translate3d(${tx}px, ${ty}px, 0px) scale(${scale.toFixed(3)})`;
    if (cache.tf !== nextTf) {
      cache.tf = nextTf;
      el.style.transform = nextTf;
    }

    const speed = getAngularSpeed(body);
    const frontNz = getFrontNormalZ(body.q);
    const nextGrabbed = body.isGrabbed ? 'true' : 'false';
    const nextSpin = speed > 0.35 || body.isGrabbed ? 'true' : 'false';
    const nextOverdrive = body.overdrive > 0.25 ? 'true' : 'false';
    const nextRear = frontNz < 0 ? 'true' : 'false';
    const nextDist = proj.wizardDistM.toFixed(1);

    if (cache.grabbed !== nextGrabbed) {
      cache.grabbed = nextGrabbed;
      el.dataset.grabbed = nextGrabbed;
    }
    if (cache.spinActive !== nextSpin) {
      cache.spinActive = nextSpin;
      el.dataset.spinActive = nextSpin;
    }
    if (cache.overdrive !== nextOverdrive) {
      cache.overdrive = nextOverdrive;
      el.dataset.overdrive = nextOverdrive;
    }
    if (cache.rearVisible !== nextRear) {
      cache.rearVisible = nextRear;
      el.dataset.rearVisible = nextRear;
    }
    if (cache.wizardDist !== nextDist) {
      cache.wizardDist = nextDist;
      el.dataset.wizardDist = nextDist;
    }
  }, []);

  const syncAllA11yCardProxies = useCallback(() => {
    for (let i = 0; i < itemsRef.current.length; i++) {
      syncA11yCardProxy(i);
    }
  }, [syncA11yCardProxy]);

  const syncCardInteractionLock = useCallback(() => {
    const locked =
      cardGrabSessionRef.current.cardIdx !== -1 ||
      hoveredCloseCardIdxRef.current !== -1;
    stageHandleRef.current?.setCardInteractionLocked(locked);
    if (rootRef.current) {
      rootRef.current.dataset.turnLocked = locked ? 'true' : 'false';
    }
    pushCardStateToWebgl();
  }, [pushCardStateToWebgl]);

  // Lightweight 3D card-spin physics rAF loop (runs ONLY while at least one 3D WebGL card is grabbed or coasting!)
  const spinRafRef = useRef<number>(0);
  const spinLoopRunningRef = useRef<boolean>(false);
  const lastSpinTsRef = useRef<number>(0);

  const ensureCardSpinLoop = useCallback(() => {
    if (spinLoopRunningRef.current) return;
    spinLoopRunningRef.current = true;
    lastSpinTsRef.current = performance.now();

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    const stepLoop = (now: number) => {
      const dt = Math.min(0.064, Math.max(0.004, (now - lastSpinTsRef.current) / 1000));
      lastSpinTsRef.current = now;

      let anyActive = false;
      let maxSpeed = 0;
      let maxSlip = 0;

      for (let i = 0; i < spinBodiesRef.current.length; i++) {
        const body = spinBodiesRef.current[i];
        const isLaunchingThis = launchingItemIdRef.current === itemsRef.current[i]?.id;
        if (isLaunchingThis) {
          dampCardTowardUpright(body, dt, 14);
        } else {
          stepCardSpinPhysics(body, dt, { reducedMotion: prefersReduced });
        }

        const speed = getAngularSpeed(body);
        const tilt = getTiltAngleFromUprightRad(body.q);
        if (speed > maxSpeed) maxSpeed = speed;
        if (body.slipIntensity > maxSlip) maxSlip = body.slipIntensity;

        if (body.slipIntensity > 0.22) {
          tactileRef.current?.onMomentumSlipFrame(body.slipIntensity, now);
        }
        if (body.crossedZeroOnClash) {
          tactileRef.current?.onMomentumTurnaround(soundMutedRef.current);
        }
        if (body.enteredOverdrive) {
          tactileRef.current?.onEnterOverdrive(soundMutedRef.current);
        }
        if (body.settledDetent) {
          tactileRef.current?.onSettleDetent(soundMutedRef.current);
        }

        syncA11yCardProxy(i);

        if (body.isGrabbed || speed > 0.02 || tilt > 0.015 || body.grabLift > 0.01) {
          anyActive = true;
        }
      }

      pushCardStateToWebgl();

      tactileRef.current?.syncContinuousHydrostaticAudio(
        maxSpeed,
        maxSlip,
        soundMutedRef.current
      );

      if (anyActive) {
        spinRafRef.current = window.requestAnimationFrame(stepLoop);
      } else {
        spinLoopRunningRef.current = false;
        tactileRef.current?.silenceAll();
      }
    };

    spinRafRef.current = window.requestAnimationFrame(stepLoop);
  }, [pushCardStateToWebgl, syncA11yCardProxy]);

  // Mount Soundscape Controller (echoing stone footsteps + discrete chimes, zero background music!)
  useEffect(() => {
    document.body.dataset.state = 'playing';
    const sc = new GreatHallSoundscapeController();
    soundscapeRef.current = sc;
    sc.markUserUnlocked();
    if (!soundMutedRef.current) {
      sc.startAmbient(false, true);
    }
    return () => {
      stopTransfigAudioRef.current?.();
      stopTransfigAudioRef.current = null;
      sc.stopAmbient();
      soundscapeRef.current = null;
      window.cancelAnimationFrame(spinRafRef.current);
      spinLoopRunningRef.current = false;
      tactileRef.current?.silenceAll();
    };
  }, []);

  useEffect(() => {
    soundscapeRef.current?.syncMute(soundMuted);
    if (soundMuted) {
      tactileRef.current?.silenceAll();
    }
  }, [soundMuted]);

  useEffect(() => {
    stageHandleRef.current?.setWizardVisible(wizardPresenceVisible);
  }, [wizardPresenceVisible]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    pushCardStateToWebgl();
  }, [activeIndex, pushCardStateToWebgl]);

  useEffect(() => {
    stageHandleRef.current?.updateCardsData(items);
  }, [items]);

  // Pre-decode destination Level-3 Lessons panorama immediately upon entering the Subject Chamber
  // so the very first Odysseus -> Odie card dive transitions into SubtopicLessonsView with zero image-decode stall.
  useEffect(() => {
    loadSubjectWorldImage(subjectId, 'lessons');
  }, [subjectId]);

  // Single-stage continuous in-world 3D `Odysseus -> Golden-Teal Vortex -> 3D Odie -> Card Dive` launcher
  const triggerInWorld3DSubtopicDive = useCallback(
    (cardIdx: number) => {
      if (diveInProgressRef.current || avatarCoverVisibleRef.current) return;
      const clampedIdx = Math.max(0, Math.min(itemsRef.current.length - 1, cardIdx));
      const item = itemsRef.current[clampedIdx];
      if (!item) return;

      const handle = stageHandleRef.current;
      if (!handle || getFireTvProfile().isFireTv) {
        onOpenSubtopicRef.current(item.id);
        return;
      }

      diveInProgressRef.current = true;
      setActiveIndex(clampedIdx);
      setInternalLaunchingId(item.id);
      hoveredCloseCardIdxRef.current = -1;
      handle.setCardInteractionLocked(false);
      ensureCardSpinLoop();

      stopTransfigAudioRef.current?.();
      stopTransfigAudioRef.current = playWizardToTernAudioSequence(soundMutedRef.current);

      handle.startSubtopicDive(clampedIdx, () => {
        onOpenSubtopicRef.current(item.id);
      });
    },
    [ensureCardSpinLoop]
  );

  // Mount Three.js 360° Subject Chamber Stage once per subjectId
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let lastDevGlbSyncMs = 0;
    let lastDevGlbVisual = 'original';
    let lastDevGlbFallback = 'none';
    let lastDevGlbStatus = 'idle';
    let lastDevGlbGesture = 'none';

    const preloadedVista = loadSubjectWorldImage(subjectId, 'subtopics');

    let cancelled = false;
    let mountRaf1 = 0;
    let mountRaf2 = 0;
    let arrivalRaf1 = 0;
    let arrivalRaf2 = 0;
    let mountedHandle: SubjectChamberWebglStageHandle | null = null;

    const startStageMount = () => {
      if (cancelled) return;
      const handle = mountSubjectChamberWebglStage({
      container: mountEl,
      subjectId,
      cardCount: items.length,
      cardsData: items,
      worldVistaUrl: SUBJECT_WORLD_IMAGE_URLS[subjectId],
      preloadedVistaImage: preloadedVista,
      hallTextureUrls: GREAT_HALL_TEXTURE_URLS,
      bundledV4ModelUrl: getActiveBuiltInOdysseusModelUrl(),
      initiallyConjured: initiallyConjuredRef.current,
      returningFromCardIndex: initialReturnCardIdx >= 0 ? initialReturnCardIdx : null,
      onReturnTransfigurationStart: () => {
        if (!prefersReduced) {
          stopTransfigAudioRef.current?.();
          stopTransfigAudioRef.current = playTernToWizardAudioSequence(soundMutedRef.current);
        }
      },
      onReturnTransfigurationComplete: () => {
        onReturnTransfigurationCompleteRef.current?.();
      },
      wizardVisible: wizardPresenceVisible,
      reducedMotion: prefersReduced,
      onContextLossChange: handleContextLossChange,
      onFrame: (telemetry: SubjectChamberFrameTelemetry) => {
        if (telemetry.avatarReady !== stageAvatarReadyRef.current) {
          stageAvatarReadyRef.current = telemetry.avatarReady;
          setStageAvatarReady(telemetry.avatarReady);
        }
        projectedCardsRef.current = telemetry.cards;
        syncAllA11yCardProxies();

        if (portalVeilRef.current) {
          portalVeilRef.current.style.opacity = telemetry.portalVeilAlpha.toFixed(3);
        }

        if (rootRef.current) {
          rootRef.current.dataset.conjureState = telemetry.conjureState;
          rootRef.current.dataset.playerX = telemetry.wizardX.toFixed(2);
          rootRef.current.dataset.playerZ = telemetry.wizardZ.toFixed(2);
          rootRef.current.dataset.headingDeg = Math.round(
            (telemetry.headingYaw * 180) / Math.PI
          ).toString();
          rootRef.current.dataset.bodyYawDeg = Math.round(
            (telemetry.wizardBodyYaw * 180) / Math.PI
          ).toString();
          rootRef.current.dataset.pitchDeg = Math.round(
            (telemetry.gazePitch * 180) / Math.PI
          ).toString();
          rootRef.current.dataset.sprintBlend = telemetry.sprintBlend01.toFixed(2);
          rootRef.current.dataset.transfigurationMode = telemetry.transfigurationMode;
          rootRef.current.dataset.transfigurationProgress =
            telemetry.transfigurationProgress01.toFixed(3);
          rootRef.current.dataset.wizardVisible = telemetry.wizardRenderedVisible
            ? 'true'
            : 'false';
          rootRef.current.dataset.avatarReady = telemetry.avatarReady ? 'true' : 'false';
          rootRef.current.dataset.avatarV4 = telemetry.isV4Active ? 'true' : 'false';
          if (import.meta.env.DEV && devGlbSessionActiveRef.current) {
            rootRef.current.dataset.chamberGlbVisual = telemetry.devGlb?.activeVisual ?? 'original';
            rootRef.current.dataset.chamberGlbFallback =
              telemetry.devGlb?.fallbackReason ?? 'none';
            rootRef.current.dataset.chamberGlbGesture = telemetry.devGlb?.activeGesture ?? 'none';
            rootRef.current.dataset.chamberGlbPace = telemetry.devGlb?.measuredPaceEnabled
              ? 'measured'
              : 'explorer';
            rootRef.current.dataset.chamberGlbIsV4 = telemetry.devGlb?.isExplorerV4
              ? 'true'
              : 'false';
            rootRef.current.dataset.chamberGlbIsV3 = telemetry.devGlb?.isExplorerV3
              ? 'true'
              : 'false';
            rootRef.current.dataset.chamberGlbLegacyDraws = String(
              telemetry.devGlb?.legacyWizardDrawAttemptsInV4 ?? 0
            );
            rootRef.current.dataset.chamberGlbHatClear = telemetry.devGlb?.hatClear
              ? 'true'
              : 'false';
            rootRef.current.dataset.chamberGlbWideClear = telemetry.devGlb?.wideClear
              ? 'true'
              : 'false';
          }
        }

        if (import.meta.env.DEV && devGlbSessionActiveRef.current && telemetry.devGlb) {
          const nowDev = performance.now();
          const visualChanged = telemetry.devGlb.activeVisual !== lastDevGlbVisual;
          const fallbackChanged =
            (telemetry.devGlb.fallbackReason ?? 'none') !== lastDevGlbFallback;
          const statusChanged = telemetry.devGlb.status !== lastDevGlbStatus;
          const gestureChanged =
            (telemetry.devGlb.activeGesture ?? 'none') !== lastDevGlbGesture;
          if (
            visualChanged ||
            fallbackChanged ||
            statusChanged ||
            gestureChanged ||
            nowDev - lastDevGlbSyncMs > 120
          ) {
            lastDevGlbSyncMs = nowDev;
            lastDevGlbVisual = telemetry.devGlb.activeVisual;
            lastDevGlbFallback = telemetry.devGlb.fallbackReason ?? 'none';
            lastDevGlbStatus = telemetry.devGlb.status;
            lastDevGlbGesture = telemetry.devGlb.activeGesture ?? 'none';
            setDevGlbSnapshot({
              ...telemetry.devGlb,
              canTestGestures: { ...telemetry.devGlb.canTestGestures },
            });
          }
        }

        const hovIdx = hoveredCloseCardIdxRef.current;
        if (hovIdx !== -1 && cardGrabSessionRef.current.cardIdx === -1) {
          const hovProj = telemetry.cards[hovIdx];
          if (!hovProj || hovProj.wizardDistM > CHAMBER_CARD_SPIN_INTERACT_DIST_M + 0.8) {
            hoveredCloseCardIdxRef.current = -1;
            stageHandleRef.current?.setCardInteractionLocked(false);
          }
        }

        if (telemetry.footstepSide) {
          soundscapeRef.current?.playStoneFootstep(
            telemetry.footstepSide,
            telemetry.strideAmplitude01,
            soundMutedRef.current,
            telemetry.sprintBlend01
          );
        }

        if (telemetry.justTriggeredConjure) {
          soundscapeRef.current?.playCardConjureChime(soundMutedRef.current);
        }

        if (telemetry.shouldExitToHall && !hasExitedRef.current) {
          hasExitedRef.current = true;
          soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
          onBackRef.current();
          return;
        }

        if (telemetry.conjureState !== conjureStateRef.current) {
          conjureStateRef.current = telemetry.conjureState;
          setConjureState(telemetry.conjureState);
        }

        const returnBtn = returnArchBtnRef.current;
        if (returnBtn) {
          const ra = telemetry.returnArchway;
          if (ra.visible) {
            const nextTf = `translate3d(${Math.round(ra.sx)}px, ${Math.round(ra.sy)}px, 0) translate(-50%, -50%)`;
            if (lastReturnArchTfRef.current !== nextTf) {
              lastReturnArchTfRef.current = nextTf;
              returnBtn.style.transform = nextTf;
            }
            if (returnBtn.style.opacity !== '1') {
              returnBtn.style.opacity = '1';
              returnBtn.style.pointerEvents = 'auto';
              returnBtn.setAttribute('aria-hidden', 'false');
              returnBtn.tabIndex = 0;
            }
          } else if (returnBtn.style.opacity !== '0') {
            returnBtn.style.opacity = '0';
            returnBtn.style.pointerEvents = 'none';
            returnBtn.setAttribute('aria-hidden', 'true');
            returnBtn.tabIndex = -1;
          }
        }

        const nextWheelPct = Math.round(telemetry.roomProgress01 * 100);
        if (nextWheelPct !== lastWheelPctRef.current) {
          lastWheelPctRef.current = nextWheelPct;
          wheelSliderRef.current?.setAttribute('aria-valuenow', String(nextWheelPct));
        }
      },
    });

      mountedHandle = handle;
      stageHandleRef.current = handle;
      pushCardStateToWebgl();

      if (initialReturnCardIdx >= 0 || prefersReduced) {
        setArrivalVeilOpacity(0);
      } else {
        arrivalRaf1 = window.requestAnimationFrame(() => {
          arrivalRaf2 = window.requestAnimationFrame(() => {
            setArrivalVeilOpacity(0);
          });
        });
      }
    };

    if (getFireTvProfile().isFireTv) {
      // Yield 2 paint frames on Fire TV so the warm arrival curtain renders immediately
      // and the outgoing room releases GPU/canvas memory before WebGL initializes!
      mountRaf1 = window.requestAnimationFrame(() => {
        mountRaf2 = window.requestAnimationFrame(startStageMount);
      });
    } else if (getGraphicsQualityProfile().isConstrainedVram) {
      void waitForWebglStageHandoff({
        isConstrainedVram: true,
        isCancelled: () => cancelled,
      }).then(() => {
        if (!cancelled) startStageMount();
      });
    } else {
      startStageMount();
    }

    return () => {
      cancelled = true;
      if (mountRaf1) window.cancelAnimationFrame(mountRaf1);
      if (mountRaf2) window.cancelAnimationFrame(mountRaf2);
      if (arrivalRaf1) window.cancelAnimationFrame(arrivalRaf1);
      if (arrivalRaf2) window.cancelAnimationFrame(arrivalRaf2);
      mountedHandle?.dispose();
      stageHandleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, items.length, stageRemountKey]);

  // Keyboard (WASD / Arrows / Shift Sprint / Q-E-PageUp-PageDown Vertical Pitch / Enter / Escape / H)
  useEffect(() => {
    const keysDown = new Set<string>();
    let keyRaf = 0;
    let lastTs = performance.now();

    const stepHeldKeys = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.005, (now - lastTs) / 1000));
      lastTs = now;
      const handle = stageHandleRef.current;
      if (handle && keysDown.size > 0 && !diveInProgressRef.current && !avatarCoverVisibleRef.current) {
        const sprintHeld = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
        const stickX = (keysDown.has('KeyD') ? 1 : 0) - (keysDown.has('KeyA') ? 1 : 0);
        const stickY =
          (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
          (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
        let yaw = 0;
        let pitch = 0;
        if (keysDown.has('ArrowLeft')) yaw += 2.15 * dt;
        if (keysDown.has('ArrowRight')) yaw -= 2.15 * dt;
        if (keysDown.has('KeyQ') || keysDown.has('PageUp')) pitch += 1.45 * dt;
        if (keysDown.has('KeyE') || keysDown.has('PageDown')) pitch -= 1.45 * dt;

        const isV4 = Boolean(handle.isV4Active());
        if (stickX !== 0 || stickY !== 0) {
          const mag = Math.hypot(stickX, stickY);
          const nx = mag > 1 ? stickX / mag : stickX;
          const ny = mag > 1 ? stickY / mag : stickY;
          if (isV4) {
            handle.setV4Drive(nx, ny, true, sprintHeld);
          } else {
            handle.applyStickMove(nx, ny, dt, sprintHeld);
          }
        } else if (isV4) {
          handle.setV4Drive(0, 0, false, false);
        }
        if (Math.abs(yaw) > 0.0001 || Math.abs(pitch) > 0.0001) {
          handle.applyLookDelta(yaw, pitch);
        }
        keyRaf = window.requestAnimationFrame(stepHeldKeys);
      } else {
        if (stageHandleRef.current?.isV4Active()) {
          stageHandleRef.current.setV4Drive(0, 0, false);
        }
        keyRaf = 0;
      }
    };

    const keyPressAtMs = new Map<string, number>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || diveInProgressRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (isTvBackKey(e.key)) {
        e.preventDefault();
        onBackRef.current();
        return;
      }
      if (avatarCoverVisibleRef.current) return;

      unlockAudioAndStartScore();

      const moveCode = resolve3dMovementKeyCode(e.key, e.code);
      if (moveCode) {
        if (moveCode !== 'ShiftLeft' && moveCode !== 'ShiftRight') {
          e.preventDefault();
        }
        const isFireTv = getFireTvProfile().isFireTv;
        if (isFireTv && (moveCode === 'ArrowLeft' || moveCode === 'ArrowRight')) {
          if (conjureStateRef.current === 'glimmer') {
            stageHandleRef.current?.triggerConjureNow();
            stageHandleRef.current?.walkTowardCard(activeIndexRef.current);
          } else if (items.length > 0) {
            const delta = moveCode === 'ArrowRight' ? 1 : -1;
            setActiveIndex((prev) => {
              const next = (prev + delta + items.length) % items.length;
              stageHandleRef.current?.walkTowardCard(next);
              return next;
            });
          }
          return;
        }
        if (isFireTv && moveCode === 'ArrowUp' && conjureStateRef.current === 'glimmer') {
          stageHandleRef.current?.triggerConjureNow();
          stageHandleRef.current?.walkTowardCard(activeIndexRef.current);
          return;
        }
        if (!keysDown.has(moveCode)) {
          keyPressAtMs.set(moveCode, performance.now());
        }
        keysDown.add(moveCode);
        if (!keyRaf) {
          lastTs = performance.now();
          keyRaf = window.requestAnimationFrame(stepHeldKeys);
        }
        return;
      }

      if (e.code === 'KeyH' || e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
        return;
      }

      if (e.code === 'BracketLeft') {
        setActiveIndex((prev) => {
          const next = (prev - 1 + items.length) % items.length;
          stageHandleRef.current?.walkTowardCard(next);
          return next;
        });
        return;
      }

      if (e.code === 'BracketRight') {
        setActiveIndex((prev) => {
          const next = (prev + 1) % items.length;
          stageHandleRef.current?.walkTowardCard(next);
          return next;
        });
        return;
      }

      if (isTvSelectKey(e.key)) {
        const activeEl = document.activeElement as HTMLElement | null;
        if (activeEl && activeEl.tagName === 'BUTTON') return;
        e.preventDefault();
        if (conjureStateRef.current === 'glimmer') {
          stageHandleRef.current?.triggerConjureNow();
          stageHandleRef.current?.walkTowardCard(activeIndexRef.current);
          return;
        }
        triggerInWorld3DSubtopicDive(activeIndexRef.current);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveCode = resolve3dMovementKeyCode(e.key, e.code) ?? e.code;
      const startedAt = keyPressAtMs.get(moveCode);
      keyPressAtMs.delete(moveCode);
      keysDown.delete(moveCode);
      const handle = stageHandleRef.current;
      const stickX = (keysDown.has('KeyD') ? 1 : 0) - (keysDown.has('KeyA') ? 1 : 0);
      const stickY =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      if (handle?.isV4Active() && stickX === 0 && stickY === 0) {
        handle.setV4Drive(0, 0, false);
      }
      if (
        getFireTvProfile().isFireTv &&
        handle &&
        stickX === 0 &&
        stickY === 0 &&
        (moveCode === 'ArrowUp' || moveCode === 'ArrowDown') &&
        startedAt !== undefined &&
        performance.now() - startedAt < 230
      ) {
        handle.applyScrollThrust(moveCode === 'ArrowUp' ? 1.15 : -1.05, {
          isDesktopWheel: true,
        });
      }
    };

    const clearKeys = () => {
      keyPressAtMs.clear();
      keysDown.clear();
      const handle = stageHandleRef.current;
      if (handle?.isV4Active()) {
        handle.setV4Drive(0, 0, false);
        handle.resetV4Travel();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        clearKeys();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', onVisibility);
      if (keyRaf) window.cancelAnimationFrame(keyRaf);
    };
  }, [items.length, triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]);

  // Smooth Frame-Synced Amazon Luna & Xbox Dual-Stick Gamepad Loop (`odysseyGamepad.ts`)
  // Sleeps peacefully until a controller connects or is already connected!
  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }

    let tracker = createOdysseyGamepadTracker();
    let padRaf = 0;
    let lastTs = performance.now();

    const stepGamepadFrame = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const sample = sampleOdysseyGamepad(pads, tracker);
      tracker = sample.tracker;

      if (!sample.connected) {
        padRaf = 0;
        return;
      }

      const handle = stageHandleRef.current;
      if (handle && !diveInProgressRef.current && !avatarCoverVisibleRef.current) {
        // Left Stick: 360° camera-relative movement across the Subject World
        const isV4 = Boolean(handle.isV4Active());
        if (Math.hypot(sample.moveRight, sample.moveForward) > 0.01) {
          unlockAudioAndStartScore();
          if (isV4) {
            handle.setV4Drive(sample.moveRight, sample.moveForward, true, sample.sprintHeld);
          } else {
            handle.applyStickMove(
              sample.moveRight,
              sample.moveForward,
              dt,
              sample.sprintHeld
            );
          }
        } else if (isV4) {
          handle.setV4Drive(0, 0, false, false);
        }

        // Right Stick: 3D Subtopic Card Spin (while holding LT or X) OR 360° Camera Yaw & Pitch!
        if (Math.hypot(sample.lookRight, sample.lookUp) > 0.01) {
          if (sample.cardSpinHeld && conjureStateRef.current === 'conjured') {
            const body = spinBodiesRef.current[activeIndexRef.current];
            if (body) {
              if (!body.isGrabbed) beginCardGrab(body);
              applyCardPointerDrag(body, {
                dxPx: sample.lookRight * 620 * dt,
                dyPx: -sample.lookUp * 620 * dt,
                dtSec: dt,
                localNx: 0.25,
                localNy: 0.15,
                cardWidthPx: 220,
                cardHeightPx: 280,
              });
              endCardGrab(body);
              ensureCardSpinLoop();
            }
          } else {
            handle.setCursorSteer(null, null);
            handle.applyLookDelta(
              -sample.lookRight * 2.35 * dt,
              sample.lookUp * 1.65 * dt
            );
          }
        }

        // D-Pad Left / Right: Cycle focused 3D Subtopic monolith
        if (sample.justPressed.dpadLeft && itemsRef.current.length > 0) {
          setActiveIndex((prev) => {
            const next = (prev - 1 + itemsRef.current.length) % itemsRef.current.length;
            handle.walkTowardCard(next);
            return next;
          });
        }
        if (sample.justPressed.dpadRight && itemsRef.current.length > 0) {
          setActiveIndex((prev) => {
            const next = (prev + 1) % itemsRef.current.length;
            handle.walkTowardCard(next);
            return next;
          });
        }

        // A Button: Conjure Cards or Dive into Focused 3D Monolith as Odie
        if (sample.justPressed.a) {
          unlockAudioAndStartScore();
          if (conjureStateRef.current === 'glimmer') {
            handle.triggerConjureNow();
          } else {
            triggerInWorld3DSubtopicDive(activeIndexRef.current);
          }
        }

        // B Button: Return to Great Hall
        if (sample.justPressed.b) {
          onBackRef.current();
        }

        // Y or Menu/Start Button: Toggle Bottom HUD Dock
        if (sample.justPressed.y || sample.justPressed.start) {
          setHudCollapsed((prev) => !prev);
        }
      }

      padRaf = window.requestAnimationFrame(stepGamepadFrame);
    };

    const startPollingIfConnected = () => {
      if (padRaf) return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const hasConnected = Array.from(pads ?? []).some((p) => Boolean(p && p.connected));
      if (hasConnected) {
        lastTs = performance.now();
        padRaf = window.requestAnimationFrame(stepGamepadFrame);
      }
    };

    startPollingIfConnected();
    window.addEventListener('gamepadconnected', startPollingIfConnected);

    return () => {
      window.removeEventListener('gamepadconnected', startPollingIfConnected);
      if (padRaf) window.cancelAnimationFrame(padRaf);
    };
  }, [ensureCardSpinLoop, triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]);

  // Wheel Scroll Walking: Native `{ passive: false }` listener supporting both notched desktop mice & trackpads!
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let lastWheelMs = -Infinity;
    let prevAbsPx = 0;
    let peakAbsPx = 0;
    let decayingTailCount = 0;
    let lastSign = 0;

    const onNativeWheel = (e: WheelEvent) => {
      if (
        (e.target as HTMLElement | null)?.closest(
          '[data-chamber-hud="true"], [data-hall-hud="true"], header, footer, aside'
        )
      ) {
        return;
      }
      e.preventDefault();
      if (diveInProgressRef.current || avatarCoverVisibleRef.current) return;
      unlockAudioAndStartScore();

      const rawAxis = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const modeScale = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? 240 : 1;
      const forwardPx = -rawAxis * modeScale;
      const absPx = Math.abs(forwardPx);
      if (absPx < 0.2) return;

      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const sign = Math.sign(forwardPx);
      if (nowMs - lastWheelMs > 165 || sign !== lastSign) {
        prevAbsPx = 0;
        peakAbsPx = absPx;
        decayingTailCount = 0;
      } else {
        if (absPx < 52 && absPx < prevAbsPx * 0.96) {
          decayingTailCount += 1;
        } else if (absPx > prevAbsPx * 1.18 || absPx >= 52) {
          decayingTailCount = 0;
          peakAbsPx = Math.max(peakAbsPx, absPx);
        }
        peakAbsPx = Math.max(peakAbsPx, absPx);
      }
      prevAbsPx = absPx;
      lastWheelMs = nowMs;
      lastSign = sign;

      // Filter lingering OS trackpad-inertia tail so trackpads stop crisply, while physical mouse notches (>=52px) always fire!
      if (absPx < 52 && decayingTailCount >= 2 && absPx < peakAbsPx * 0.55) {
        return;
      }

      const thrustUnits = Math.max(-1.5, Math.min(1.5, forwardPx / 118));
      stageHandleRef.current?.applyScrollThrust(thrustUnits, {
        sprintHeld: e.shiftKey,
        isDesktopWheel: true,
      });
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onNativeWheel);
    };
  }, [unlockAudioAndStartScore]);

  // Unified 3D Viewport Pointer Handlers:
  //   • Raycasts against True In-World 3D WebGL Monolith Cards first (grab-to-spin in 3D & tap/click-to-dive)
  //   • Falls back seamlessly to 360° + Floor-to-Zenith cursor look & touch/mouse drag camera orbit!
  const handleRoomPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      unlockAudioAndStartScore();
      if (diveInProgressRef.current) return;
      if (
        (e.target as HTMLElement | null)?.closest(
          'button, header, footer, aside, [data-chamber-hud="true"], [data-hall-hud="true"]'
        )
      ) {
        return;
      }

      const hit = stageHandleRef.current?.raycastCardAtClientPoint(e.clientX, e.clientY);
      if (hit) {
        const idx = hit.cardIndex;
        const proj = projectedCardsRef.current[idx];
        const body = spinBodiesRef.current[idx];
        if (proj && proj.conjureReveal01 >= 0.45 && body) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore in synthetic events
          }
          const { caughtFastSpin, initialSpeed } = beginCardGrab(body);
          tactileRef.current?.onCardGrab(caughtFastSpin, initialSpeed, soundMutedRef.current);

          cardGrabSessionRef.current = {
            cardIdx: idx,
            pointerId: e.pointerId,
            lastX: e.clientX,
            lastY: e.clientY,
            lastTs: performance.now(),
            movedDist: 0,
            wasFastAtGrab: caughtFastSpin,
          };
          hoveredCloseCardIdxRef.current = idx;
          setActiveIndex(idx);
          syncCardInteractionLock();
          ensureCardSpinLoop();
          return;
        }
      }

      bgTouchDragRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    },
    [ensureCardSpinLoop, syncCardInteractionLock, unlockAudioAndStartScore]
  );

  const handleRoomPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (diveInProgressRef.current) return;

      // 1. Active 3D Monolith Card Spin Drag
      const sess = cardGrabSessionRef.current;
      if (sess.cardIdx !== -1 && sess.pointerId === e.pointerId) {
        const idx = sess.cardIdx;
        const now = performance.now();
        const dtSec = Math.max(0.004, Math.min(0.064, (now - sess.lastTs) / 1000));
        const dxPx = e.clientX - sess.lastX;
        const dyPx = e.clientY - sess.lastY;
        sess.lastX = e.clientX;
        sess.lastY = e.clientY;
        sess.lastTs = now;
        sess.movedDist += Math.hypot(dxPx, dyPx);

        const proj = projectedCardsRef.current[idx];
        const estW = Math.max(116, 248 * (proj?.perspectiveScale ?? 0.85));
        const estH = Math.max(148, 322 * (proj?.perspectiveScale ?? 0.85));
        const localNx = proj ? (e.clientX - proj.sx) / (estW * 0.5) : 0;
        const localNy = proj ? (e.clientY - proj.sy) / (estH * 0.5) : 0;

        const body = spinBodiesRef.current[idx];
        if (body) {
          applyCardPointerDrag(body, {
            dxPx,
            dyPx,
            dtSec,
            localNx,
            localNy,
            cardWidthPx: estW,
            cardHeightPx: estH,
          });
          ensureCardSpinLoop();
        }
        return;
      }

      // 2. Active Background Camera Orbit Drag
      const drag = bgTouchDragRef.current;
      if (
        drag.active &&
        drag.pointerId === e.pointerId &&
        (e.pointerType !== 'mouse' || (e.buttons & 1) === 1)
      ) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        stageHandleRef.current?.setCursorSteer(null, null);
        stageHandleRef.current?.applyLookDelta(-dx * 0.0052, -dy * 0.0042);
        return;
      }

      // 3. Desktop Mouse Hover Raycast (throttled to 25Hz) + 360° Horizontal & Calm Vertical Cursor Look
      if (e.pointerType === 'mouse') {
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest(
            'header, footer, aside, button, [data-chamber-hud="true"], [data-hall-hud="true"]'
          )
        ) {
          if (hoveredCloseCardIdxRef.current !== -1) {
            hoveredCloseCardIdxRef.current = -1;
            syncCardInteractionLock();
          }
          stageHandleRef.current?.setCursorSteer(null, null);
          return;
        }

        const nowMs = performance.now();
        if (
          conjureStateRef.current !== 'glimmer' &&
          nowMs - lastHoverRaycastMsRef.current >= 36
        ) {
          lastHoverRaycastMsRef.current = nowMs;
          const hit = stageHandleRef.current?.raycastCardAtClientPoint(e.clientX, e.clientY);
          let nextHover = -1;
          if (hit) {
            const proj = projectedCardsRef.current[hit.cardIndex];
            if (proj && proj.wizardDistM <= CHAMBER_CARD_SPIN_INTERACT_DIST_M) {
              nextHover = hit.cardIndex;
            }
          }
          if (nextHover !== hoveredCloseCardIdxRef.current) {
            hoveredCloseCardIdxRef.current = nextHover;
            syncCardInteractionLock();
          }
          if (rootRef.current) {
            rootRef.current.style.cursor = hit ? 'grab' : 'default';
          }
        }

        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          const absX = Math.abs(normX);
          const absY = Math.abs(normY);
          // Calm central neutral zones (84% horizontal, 68% vertical) keep level walking steady,
          // while moving the cursor toward upper/lower bands smoothly tilts up to the dome ceiling or down to the floor!
          const shapedX =
            absX <= 0.42
              ? 0
              : Math.sign(normX) * (0.105 + ((absX - 0.42) / 0.58) * 0.62);
          const shapedY =
            absY <= 0.34
              ? 0
              : Math.sign(normY) * (0.04 + ((absY - 0.34) / 0.66) * 0.96);
          stageHandleRef.current?.setCursorSteer(shapedX, shapedY);
        }
      }
    },
    [ensureCardSpinLoop, syncCardInteractionLock]
  );

  const finishRoomPointer = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, allowActivate: boolean) => {
      const sess = cardGrabSessionRef.current;
      if (sess.cardIdx !== -1 && sess.pointerId === e.pointerId) {
        const idx = sess.cardIdx;
        try {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore
        }

        const movedDist = sess.movedDist;
        const wasFastAtGrab = sess.wasFastAtGrab;
        sess.cardIdx = -1;
        sess.pointerId = null;

        const body = spinBodiesRef.current[idx];
        if (body) {
          endCardGrab(body);
          ensureCardSpinLoop();
        }
        if (e.pointerType !== 'mouse') {
          hoveredCloseCardIdxRef.current = -1;
        }
        syncCardInteractionLock();

        if (allowActivate && movedDist < 9 && !wasFastAtGrab && !diveInProgressRef.current) {
          const proj = projectedCardsRef.current[idx];
          if (proj && proj.wizardDistM > 9.6) {
            stageHandleRef.current?.walkTowardCard(idx);
            return;
          }
          triggerInWorld3DSubtopicDive(idx);
        }
        return;
      }

      if (bgTouchDragRef.current.pointerId === e.pointerId) {
        bgTouchDragRef.current.active = false;
        bgTouchDragRef.current.pointerId = null;
      }
    },
    [ensureCardSpinLoop, syncCardInteractionLock, triggerInWorld3DSubtopicDive]
  );

  const handleRoomPointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'mouse') {
        stageHandleRef.current?.setCursorSteer(null, null);
        if (hoveredCloseCardIdxRef.current !== -1 && cardGrabSessionRef.current.cardIdx === -1) {
          hoveredCloseCardIdxRef.current = -1;
          syncCardInteractionLock();
        }
      }
      if (bgTouchDragRef.current.pointerId === e.pointerId) {
        bgTouchDragRef.current.active = false;
        bgTouchDragRef.current.pointerId = null;
      }
    },
    [syncCardInteractionLock]
  );

  const handleCardKeyboardClick = useCallback(
    (_item: SpatialRoomItem, idx: number) => {
      if (diveInProgressRef.current) return;
      unlockAudioAndStartScore();
      if (conjureStateRef.current === 'glimmer') {
        stageHandleRef.current?.triggerConjureNow();
        return;
      }
      triggerInWorld3DSubtopicDive(idx);
    },
    [triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]
  );

  const handlePrimaryExploreClick = useCallback(() => {
    if (diveInProgressRef.current || avatarCoverVisibleRef.current) return;
    unlockAudioAndStartScore();
    if (conjureStateRef.current === 'glimmer') {
      conjureStateRef.current = 'conjuring';
      setConjureState('conjuring');
      stageHandleRef.current?.triggerConjureNow();
      return;
    }
    triggerInWorld3DSubtopicDive(activeIndexRef.current);
  }, [triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]);

  const handleVirtualWheelThrust = useCallback(
    (thrustUnits: number) => {
      if (avatarCoverVisibleRef.current) return;
      unlockAudioAndStartScore();
      stageHandleRef.current?.applyScrollThrust(thrustUnits, { isTouchWheel: true });
    },
    [unlockAudioAndStartScore]
  );

  const handleSelectDevGlbFile = useCallback((file: File) => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.loadDevGlbFile) return;
    void handle.loadDevGlbFile(file).then((snap) => {
      if (snap) setDevGlbSnapshot(snap);
    });
  }, []);

  const handleToggleDevGlbAb = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevGlbEnabled || !handle.getDevGlbSnapshot) return;
    const curr = handle.getDevGlbSnapshot();
    if (!curr || curr.status !== 'loaded') return;
    handle.setDevGlbEnabled(!curr.userEnabled);
    const next = handle.getDevGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleToggleDevGlbMeasuredPace = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevGlbMeasuredPace || !handle.getDevGlbSnapshot) return;
    const curr = handle.getDevGlbSnapshot();
    if (!curr || curr.status !== 'loaded') return;
    handle.setDevGlbMeasuredPace(!curr.measuredPaceEnabled);
    const next = handle.getDevGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleSetDevGlbScale = useCallback((scale: number) => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevGlbUniformScale || !handle.getDevGlbSnapshot) return;
    handle.setDevGlbUniformScale(scale);
    const next = handle.getDevGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleTriggerDevGlbGesture = useCallback((gesture: Gesture) => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.triggerDevGlbGesture?.(gesture);
  }, []);

  const handleTriggerDevReviewAction = useCallback((action: ReviewAction) => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.triggerReviewAction(action);
  }, []);

  const handleCancelDevReviewAction = useCallback(() => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.cancelReviewAction();
  }, []);

  const handleRestoreDevOriginal = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    handle?.restoreDevOriginalWizard?.();
    setDevGlbSnapshot(handle?.getDevGlbSnapshot?.() ?? null);
  }, []);

  const handleExitDevGlbTest = useCallback(() => {
    if (!import.meta.env.DEV) return;
    exitDevGlbSession();
    stageHandleRef.current?.restoreDevOriginalWizard?.();
    setDevGlbSnapshot(null);
    setDevGlbSessionActive(false);
  }, []);

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div
      ref={rootRef}
      data-testid={testId}
      data-conjure-state={conjureState}
      data-turn-locked="false"
      onPointerDown={handleRoomPointerDown}
      onPointerMove={handleRoomPointerMove}
      onPointerUp={(e) => finishRoomPointer(e, true)}
      onPointerCancel={(e) => finishRoomPointer(e, false)}
      onPointerLeave={handleRoomPointerLeave}
      className="relative h-dvh w-full overflow-hidden select-none bg-[#090D16] text-[#F8F4EC] touch-none"
    >
      {/* Isolated Three.js 360° Walkable Subject Chamber Canvas Mount (True 3D WebGL Monoliths & Z-Buffer Occlusion!) */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Warm Golden-Turquoise Portal Cross-Dissolve Veil at the peak of 3D Odie's Card Dive */}
      <div
        ref={portalVeilRef}
        data-testid="chamber-dive-veil"
        aria-hidden="true"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(254, 243, 199, 0.96) 0%, rgba(45, 212, 191, 0.72) 38%, rgba(7, 11, 19, 0.98) 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-25"
      />

      {/* World-Matched Transition Cover & Retry Overlay until Permanent Default Odysseus v4 is Ready */}
      <OdysseusAvatarCover
        visible={avatarCoverVisible}
        status={bundledV4State.status}
        errorMessage={bundledV4State.errorMessage}
        onRetry={handleRetryBundledAvatar}
        onBackToHall={onBack}
      />

      {/* Seamless Warm Obsidian-Gold Arrival Curtain matching Great Hall portal threshold fade */}
      <div
        ref={arrivalVeilRef}
        data-testid="chamber-arrival-veil"
        aria-hidden="true"
        style={{
          opacity: arrivalVeilOpacity,
          transition:
            arrivalVeilOpacity === 0
              ? 'opacity 260ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
          background:
            'radial-gradient(circle at 50% 48%, rgba(36, 27, 16, 1) 0%, rgba(9, 13, 22, 1) 74%)',
        }}
        className="pointer-events-none absolute inset-0 z-50"
      />

      {/* Clickable Freestanding Return Portal Target (60fps ref-driven subpixel tracking, zero transition jitter!) */}
      <div
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
        aria-label="Return portal to the Great Hall"
      >
        <button
          ref={returnArchBtnRef}
          type="button"
          data-testid="chamber-return-arch-btn"
          aria-hidden="true"
          tabIndex={-1}
          onClick={() => {
            soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
            onBack();
          }}
          style={{
            opacity: 0,
            pointerEvents: 'none',
            willChange: 'transform',
            transform: 'translate3d(-9999px, -9999px, 0) translate(-50%, -50%)',
          }}
          className="group absolute top-0 left-0 bg-transparent px-3 py-1.5 text-center focus:outline-none"
        >
          <span className="flex flex-col items-center gap-0.5 transition-transform duration-150 group-hover:scale-105">
            <span
              style={{
                textShadow:
                  '0 2px 12px rgba(5, 8, 15, 0.96), 0 0 14px rgba(245, 158, 11, 0.42)',
              }}
              className="font-display text-sm font-bold tracking-tight whitespace-nowrap text-[#FFFBEB] sm:text-base"
            >
              Return to Great Hall
            </span>
            <span
              style={{ textShadow: '0 1px 8px rgba(5, 8, 15, 0.96)' }}
              className="font-sans text-[11px] font-medium whitespace-nowrap text-[#FDE68A]"
            >
              Walk through doorway or click
            </span>
          </span>
        </button>
      </div>

      {/* Visually Transparent Semantic Accessibility Proxies for 3D WebGL Subtopic Monolith Cards
          (Keyboard Tab/Enter & Screen Readers work seamlessly while 100% of visual rendering & Z-occlusion lives in WebGL!) */}
      <div
        data-testid="subject-chamber-card-layer"
        className="pointer-events-none absolute inset-0 z-15 overflow-hidden"
      >
        {items.map((item, idx) => {
          const isFocused = idx === activeIndex;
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
              aria-label={`${item.indexLabel}. ${item.title} — ${item.metaLeft}`}
              onFocus={() => setActiveIndex(idx)}
              onClick={() => handleCardKeyboardClick(item, idx)}
              style={{
                left: 0,
                top: 0,
                width: '248px',
                height: '322px',
                transformOrigin: 'center center',
                visibility: conjureState === 'glimmer' ? 'hidden' : 'visible',
              }}
              className="pointer-events-none absolute rounded-xl opacity-0 outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
            >
              <span className="sr-only">
                {item.indexLabel}. {item.title} ({item.metaLeft})
              </span>
            </button>
          );
        })}
      </div>

      {/* Clean 3-Zone Top Bar (Zero backdrop-filter, Zero pill badges) */}
      <header
        data-chamber-hud="true"
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-gradient-to-b from-[#070B13]/84 via-[#070B13]/38 to-transparent px-safe-x pt-safe tv-safe-x tv-safe-top ${
          isMobileLandscape ? 'gap-3 py-1.5' : 'gap-4 py-2.5 sm:gap-6 sm:py-3'
        }`}
      >
        {/* Zone 1: Back to Great Hall */}
        <button
          type="button"
          data-testid="spatial-back-btn"
          onClick={() => {
            soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
            onBack();
          }}
          className="pointer-events-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-[#E2E8F0] transition-colors hover:text-[#FDE68A] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none"
        >
          <ChevronLeft className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
          <span>Great Hall</span>
        </button>

        {/* Zone 2: Single-Line Room Title & Unboxed Progress */}
        <div className="flex min-w-0 items-center gap-2 text-xs sm:gap-2.5 sm:text-sm">
          <h1 className="truncate font-display font-bold tracking-tight whitespace-nowrap text-[#F8F4EC]">
            {roomTitle}
          </h1>
          {!isMobileLandscape && (
            <>
              <span aria-hidden="true" className="hidden text-[#64748B] sm:inline">
                ·
              </span>
              <span className="hidden truncate text-[#CBD5E1] sm:inline">
                {roomSubtitle}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-[#64748B]">
            ·
          </span>
          <span className="shrink-0 font-mono text-xs whitespace-nowrap text-[#F3C979] tabular-nums">
            {completedCount}/{totalCount} lessons
          </span>
        </div>

        {/* Zone 3: Graphics Quality & Sound Toggle */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <GraphicsQualityControl className="min-h-[38px] min-w-[38px] rounded-xl bg-[#0D1322]/85 sm:min-h-[40px] sm:min-w-[40px]" />
          <FlightSoundToggle
            muted={soundMuted}
            onToggle={onToggleSound}
            tone="dark"
          />
        </div>
      </header>

      {/* Opt-in Development-Only Local GLB Character Test Controls (Session-Persisted from Great Hall) */}
      {import.meta.env.DEV && LazyGreatHallDevGlbPanel && devGlbSessionActive && (
        <Suspense fallback={null}>
          <LazyGreatHallDevGlbPanel
            stageLabel={roomTitle}
            snapshot={devGlbSnapshot}
            onSelectFile={handleSelectDevGlbFile}
            onToggleAb={handleToggleDevGlbAb}
            onToggleMeasuredPace={handleToggleDevGlbMeasuredPace}
            onSetUniformScale={handleSetDevGlbScale}
            onTriggerGesture={handleTriggerDevGlbGesture}
            onTriggerReviewAction={handleTriggerDevReviewAction}
            onCancelReviewAction={handleCancelDevReviewAction}
            onRestoreOriginal={handleRestoreDevOriginal}
            onExitTest={handleExitDevGlbTest}
          />
        </Suspense>
      )}

      {/* Portrait Mobile Prompt Encouraging Horizontal Widescreen Play */}
      <MobileLandscapePrompt variant="floating" hidden={avatarCoverVisible} />

      {/* Bottom-Left 360° Analog Walking Thumbstick for Horizontal (Landscape) Mobile Play */}
      {showLandscapeThumbstick && (
        <MobileWalkThumbstick
          onStickMove={handleMobileStickMove}
          onEngage={unlockAudioAndStartScore}
          hidden={avatarCoverVisible}
          ariaLabel="Subject room walking thumbstick: drag up to walk forward onto the sigil, down to step back, left or right to strafe"
        />
      )}

      {/* Right-Edge Tactile Virtual Haptic Scroll Wheel (calibrated walkingMode) */}
      <VirtualHapticScrollWheel
        onThrust={handleVirtualWheelThrust}
        walkingMode={true}
        tactileController={tactileRef.current}
        soundMuted={soundMuted}
        sliderRef={wheelSliderRef}
        hidden={avatarCoverVisible}
        ariaLabel="Subject room walking wheel: roll upward to walk Odysseus forward toward the floor sigil and 3D monolith cards, roll downward to step back"
      />

      {/* Unified Collapsible Bottom Control Dock (<= 13% mobile height, centered between left stick & right wheel in landscape) */}
      <div
        data-chamber-hud="true"
        className={`pointer-events-none fixed inset-x-0 z-30 flex flex-col items-center tv-safe-x tv-safe-bottom ${
          isMobileLandscape ? 'bottom-1.5 px-28' : 'bottom-2 px-3 sm:bottom-3.5'
        }`}
      >
        {(!isMobileLandscape || hudCollapsed) && (
          <button
            type="button"
            onClick={() => setHudCollapsed((prev) => !prev)}
            aria-expanded={!hudCollapsed}
            aria-label={hudCollapsed ? 'Show room controls' : 'Hide room controls'}
            className="pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-t-md bg-[#090D16]/88 px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#CBD5E1] transition-colors hover:text-[#F8F4EC]"
          >
            {hudCollapsed ? (
              <>
                <ChevronUp className="h-3 w-3" aria-hidden="true" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        )}

        {!hudCollapsed && (
          <div
            className={`pointer-events-auto flex w-full items-center justify-between rounded-xl border border-[#F3C979]/22 bg-[#090D16]/90 shadow-[0_12px_32px_rgba(2,6,14,0.75)] ${
              isMobileLandscape
                ? 'max-w-[436px] gap-2 px-2.5 py-1'
                : 'max-w-[820px] gap-2.5 px-3 py-1.5 sm:gap-3 sm:px-4 sm:py-2'
            }`}
          >
            {conjureState === 'glimmer' ? (
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate font-display text-xs font-semibold text-[#F8F4EC] ${
                    isMobileLandscape ? '' : 'whitespace-nowrap sm:hidden'
                  }`}
                >
                  Walk onto golden sigil to conjure
                </p>
                {!isMobileLandscape && (
                  <>
                    <p className="hidden truncate font-display text-sm font-semibold text-[#F8F4EC] sm:block">
                      Walk forward onto the golden floor sigil to conjure topics
                    </p>
                    <p className="hidden truncate text-xs text-[#94A3B8] sm:block">
                      Scroll or Left Stick to walk · Cursor or Right Stick to look 360° · Walk around or through portal
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  aria-label="Focus previous topic card"
                  onClick={() => {
                    const prev = (activeIndex - 1 + items.length) % items.length;
                    setActiveIndex(prev);
                    stageHandleRef.current?.walkTowardCard(prev);
                  }}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#E2E8F0] transition-colors hover:border-[#F3C979]/50 hover:text-[#FDE68A]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Focus next topic card"
                  onClick={() => {
                    const next = (activeIndex + 1) % items.length;
                    setActiveIndex(next);
                    stageHandleRef.current?.walkTowardCard(next);
                  }}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#E2E8F0] transition-colors hover:border-[#F3C979]/50 hover:text-[#FDE68A]"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <div className="min-w-0 flex-1 pl-0.5 sm:pl-1">
                  <p
                    className={`truncate font-display text-xs font-semibold text-[#F8F4EC] ${
                      isMobileLandscape ? '' : 'sm:text-sm'
                    }`}
                  >
                    {activeItem ? `${activeItem.indexLabel}. ${activeItem.title}` : roomTitle}
                  </p>
                  {!isMobileLandscape && (
                    <p className="hidden truncate text-xs text-[#94A3B8] sm:block">
                      Drag a 3D monolith (or hold LT + Right Stick) to spin · Click or press A to dive in as Odie
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                data-testid="spatial-primary-cta"
                onClick={handlePrimaryExploreClick}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#D99B38] font-semibold whitespace-nowrap text-[#090D16] transition-colors hover:bg-[#F3C979] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none ${
                  isMobileLandscape
                    ? 'min-h-[34px] px-2.5 py-1 text-xs'
                    : 'min-h-[36px] px-3 py-1.5 text-xs sm:px-3.5 sm:text-sm'
                }`}
              >
                <span>{conjureState === 'glimmer' ? 'Conjure Cards' : 'Explore'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              {isMobileLandscape && (
                <button
                  type="button"
                  onClick={() => setHudCollapsed(true)}
                  aria-label="Hide room controls"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#CBD5E1] transition-colors hover:text-[#F8F4EC]"
                >
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {/* Graceful WebGL Context-Loss Recovery Veil (mobile Safari/Chrome GPU reclaim recovery) */}
      <WebglContextRecoveryOverlay
        visible={contextLossState.contextLost}
        exhaustedAutoRetries={contextLossState.exhaustedAutoRetries}
        onReload={handleManualReload}
      />
    </div>
  );
};
