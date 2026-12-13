import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import type { SubjectId } from '../types/curriculum';
import type { RectBox } from '../engine/birdFlightMath';
import {
  getCardBackTypographyClass,
  stripCardBackMarkup,
} from '../engine/cardBackCopy';
import {
  GreatHallSoundscapeController,
  playTernToWizardAudioSequence,
  playWizardToTernAudioSequence,
} from '../engine/greatHallAudio';
import {
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  dampCardTowardUpright,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  getTiltAngleFromUprightRad,
  multiplyQuat,
  quatFromGalleryCantDeg,
  quatToCssMatrix3d,
  stepCardSpinPhysics,
  type CardSpinBodyState,
  type Quat,
} from '../engine/spatialCardSpinPhysics';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import {
  CHAMBER_CARD_SPIN_INTERACT_DIST_M,
  buildChamberCardArcLayout,
  type ChamberConjureState,
} from '../engine/subjectChamberMath';
import {
  mountSubjectChamberWebglStage,
  type ProjectedChamberCardNode,
  type ProjectedReturnArchway,
  type SubjectChamberFrameTelemetry,
  type SubjectChamberWebglStageHandle,
} from '../engine/subjectChamberWebglStage';
import { SUBJECT_ROOM_THEMES } from '../engine/subjectRoomThemes';
import { AmbientPhenomenonGlyph } from './AmbientPhenomenonGlyph';
import { FlightSoundToggle } from './OdysseyBrand';
import type { SpatialRoomItem } from './SpatialRoomStage';
import {
  GREAT_HALL_TEXTURE_URLS,
  SUBJECT_WORLD_IMAGE_URLS,
} from './spatialWorldAssets';
import { renderScientificText } from './Term';
import { VirtualHapticScrollWheel } from './VirtualHapticScrollWheel';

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
    !wizardPresenceVisible || initialReturnCardIdx >= 0
  );

  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const onOpenSubtopicRef = useRef(onOpenSubtopic);
  onOpenSubtopicRef.current = onOpenSubtopic;
  const onReturnTransfigurationCompleteRef = useRef(onReturnTransfigurationComplete);
  onReturnTransfigurationCompleteRef.current = onReturnTransfigurationComplete;
  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;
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

  const [returnArchway, setReturnArchway] = useState<ProjectedReturnArchway>({
    sx: 0,
    sy: 0,
    distanceM: 2.4,
    visible: false,
  });
  const [roomProgress01, setRoomProgress01] = useState<number>(() =>
    initiallyConjuredRef.current ? 0.85 : 0
  );
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => {
      setIsCompactViewport(window.innerWidth < 640);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cardWidth = isCompactViewport ? 184 : 216;
  const cardHeight = isCompactViewport ? 132 : 148;
  const cardDimsRef = useRef({ w: cardWidth, h: cardHeight });
  cardDimsRef.current = { w: cardWidth, h: cardHeight };

  const theme = SUBJECT_ROOM_THEMES[subjectId];

  // Precompute resting gallery cant quaternions for each card along the curved 3D arc
  const cardCantQuats = useMemo<Quat[]>(() => {
    const layout = buildChamberCardArcLayout(items.length);
    return layout.map((n) =>
      quatFromGalleryCantDeg(n.cantRotXDeg, n.cantRotYDeg, n.cantRollZDeg)
    );
  }, [items.length]);
  const cardCantQuatsRef = useRef(cardCantQuats);
  cardCantQuatsRef.current = cardCantQuats;

  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const spinBodiesRef = useRef<CardSpinBodyState[]>([]);
  if (spinBodiesRef.current.length !== items.length) {
    spinBodiesRef.current = items.map(
      (_, i) => spinBodiesRef.current[i] ?? createCardSpinBodyState()
    );
  }
  const projectedCardsRef = useRef<ProjectedChamberCardNode[]>([]);

  const hoveredCloseCardIdxRef = useRef<number>(-1);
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

  // Apply 3D projection + quaternion spin transform directly to a card DOM node (zero React re-render!)
  const syncCardDomTransform = useCallback((idx: number) => {
    const el = cardRefs.current[idx];
    const proj = projectedCardsRef.current[idx];
    const body = spinBodiesRef.current[idx];
    if (!el || !proj || !body) return;

    const reveal = proj.conjureReveal01;
    if (!proj.inFront || reveal <= 0.005) {
      el.style.opacity = '0';
      el.style.visibility = 'hidden';
      el.style.pointerEvents = 'none';
      return;
    }

    const { w, h } = cardDimsRef.current;
    const conjureScale = 0.56 + 0.44 * (reveal * reveal * (3 - 2 * reveal));
    const liftScale = 1 + body.grabLift * 0.045;
    const finalScale = proj.perspectiveScale * conjureScale * liftScale;

    const cantQ = cardCantQuatsRef.current[idx] ?? { x: 0, y: 0, z: 0, w: 1 };
    const worldQ = multiplyQuat(body.q, cantQ);
    const mat3d = quatToCssMatrix3d(worldQ);

    const tx = proj.sx - w * 0.5;
    const ty = proj.sy - h * 0.5;

    // Closer cards layer cleanly in front of farther cards
    const zIndex = Math.max(1, Math.min(90, Math.round(60 - proj.cameraDistM * 2)));

    el.style.visibility = 'visible';
    el.style.opacity = reveal.toFixed(3);
    el.style.pointerEvents = reveal >= 0.45 ? 'auto' : 'none';
    el.style.zIndex = String(zIndex);
    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) scale(${finalScale.toFixed(4)}) ${mat3d}`;
    el.style.setProperty('--sheen-angle', `${body.sheenAngleDeg.toFixed(1)}deg`);

    const speed = getAngularSpeed(body);
    const frontNz = getFrontNormalZ(worldQ);
    el.dataset.grabbed = body.isGrabbed ? 'true' : 'false';
    el.dataset.spinActive = speed > 0.35 || body.isGrabbed ? 'true' : 'false';
    el.dataset.overdrive = body.overdrive > 0.25 ? 'true' : 'false';
    el.dataset.rearVisible = frontNz < 0 ? 'true' : 'false';
    el.dataset.wizardDist = proj.wizardDistM.toFixed(2);
  }, []);

  const syncAllCardDomTransforms = useCallback(() => {
    for (let i = 0; i < items.length; i++) {
      syncCardDomTransform(i);
    }
  }, [items.length, syncCardDomTransform]);

  const syncCardInteractionLock = useCallback(() => {
    const locked =
      cardGrabSessionRef.current.cardIdx !== -1 ||
      hoveredCloseCardIdxRef.current !== -1;
    stageHandleRef.current?.setCardInteractionLocked(locked);
    if (rootRef.current) {
      rootRef.current.dataset.turnLocked = locked ? 'true' : 'false';
    }
  }, []);

  // Lightweight card-spin physics rAF loop (runs ONLY while at least one card is grabbed or coasting!)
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
        const isLaunchingThis = launchingItemIdRef.current === items[i]?.id;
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

        syncCardDomTransform(i);

        if (body.isGrabbed || speed > 0.02 || tilt > 0.015 || body.grabLift > 0.01) {
          anyActive = true;
        }
      }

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
  }, [items, syncCardDomTransform]);

  // Mount Soundscape Controller & sync mute state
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

  // Sync Odysseus 3D figure visibility during the 4.0-second Odie transfiguration vortex
  useEffect(() => {
    stageHandleRef.current?.setWizardVisible(wizardPresenceVisible);
  }, [wizardPresenceVisible]);

  // Single-stage continuous in-world 3D `Odysseus -> Golden-Teal Vortex -> 3D Odie -> Card Dive` launcher
  const triggerInWorld3DSubtopicDive = useCallback(
    (cardIdx: number) => {
      if (diveInProgressRef.current) return;
      const clampedIdx = Math.max(0, Math.min(items.length - 1, cardIdx));
      const item = items[clampedIdx];
      if (!item) return;

      const handle = stageHandleRef.current;
      if (!handle) {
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
    [ensureCardSpinLoop, items]
  );

  // Mount Three.js 360° Subject Chamber Stage once per subjectId
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (initialReturnCardIdx >= 0 && !prefersReduced) {
      stopTransfigAudioRef.current?.();
      stopTransfigAudioRef.current = playTernToWizardAudioSequence(soundMutedRef.current);
    }

    let lastUiSyncMs = 0;

    const handle = mountSubjectChamberWebglStage({
      container: mountEl,
      subjectId,
      cardCount: items.length,
      worldVistaUrl: SUBJECT_WORLD_IMAGE_URLS[subjectId],
      hallTextureUrls: GREAT_HALL_TEXTURE_URLS,
      initiallyConjured: initiallyConjuredRef.current,
      returningFromCardIndex: initialReturnCardIdx >= 0 ? initialReturnCardIdx : null,
      onReturnTransfigurationComplete: () => {
        onReturnTransfigurationCompleteRef.current?.();
      },
      wizardVisible: wizardPresenceVisible,
      reducedMotion: prefersReduced,
      onFrame: (telemetry: SubjectChamberFrameTelemetry) => {
        projectedCardsRef.current = telemetry.cards;
        syncAllCardDomTransforms();

        if (portalVeilRef.current) {
          portalVeilRef.current.style.opacity = telemetry.portalVeilAlpha.toFixed(3);
        }

        // Update root DOM telemetry attributes for zero-overhead inspection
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
        }

        // Release hover lock if Odysseus walked far away from the hovered card
        const hovIdx = hoveredCloseCardIdxRef.current;
        if (hovIdx !== -1 && cardGrabSessionRef.current.cardIdx === -1) {
          const hovProj = telemetry.cards[hovIdx];
          if (!hovProj || hovProj.wizardDistM > CHAMBER_CARD_SPIN_INTERACT_DIST_M + 0.6) {
            hoveredCloseCardIdxRef.current = -1;
            stageHandleRef.current?.setCardInteractionLocked(false);
          }
        }

        // Echoing stone footsteps on every stride strike (with sprint intensity blend)
        if (telemetry.footstepSide) {
          soundscapeRef.current?.playStoneFootstep(
            telemetry.footstepSide,
            telemetry.strideAmplitude01,
            soundMutedRef.current,
            telemetry.sprintBlend01
          );
        }

        // Central Floor Sigil card-conjuring harmonic swell!
        if (telemetry.justTriggeredConjure) {
          soundscapeRef.current?.playCardConjureChime(soundMutedRef.current);
        }

        // Walked back through the glowing Return Gothic Archway -> return to Great Hall!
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

        const now = performance.now();
        if (now - lastUiSyncMs >= 95) {
          lastUiSyncMs = now;
          setRoomProgress01(telemetry.roomProgress01);
          setReturnArchway(telemetry.returnArchway);
        }
      },
    });

    stageHandleRef.current = handle;

    return () => {
      handle.dispose();
      stageHandleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, items.length]);

  // Keyboard (WASD / Arrows / Shift Sprint / Q-E-PageUp-PageDown Vertical Pitch / Enter / Escape / H)
  useEffect(() => {
    const keysDown = new Set<string>();
    let keyRaf = 0;
    let lastTs = performance.now();

    const stepHeldKeys = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.005, (now - lastTs) / 1000));
      lastTs = now;
      const handle = stageHandleRef.current;
      if (handle && keysDown.size > 0 && !diveInProgressRef.current) {
        const sprintHeld = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');
        let thrust = 0;
        let yaw = 0;
        let pitch = 0;
        if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) thrust += 2.6 * dt;
        if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) thrust -= 2.3 * dt;
        if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) yaw += 2.15 * dt;
        if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) yaw -= 2.15 * dt;
        if (keysDown.has('KeyQ') || keysDown.has('PageUp')) pitch += 1.45 * dt;
        if (keysDown.has('KeyE') || keysDown.has('PageDown')) pitch -= 1.45 * dt;

        if (Math.abs(thrust) > 0.0001) {
          handle.applyScrollThrust(thrust, { sprintHeld, isContinuousKey: true });
        }
        if (Math.abs(yaw) > 0.0001 || Math.abs(pitch) > 0.0001) {
          handle.applyLookDelta(yaw, pitch);
        }
        keyRaf = window.requestAnimationFrame(stepHeldKeys);
      } else {
        keyRaf = 0;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || diveInProgressRef.current) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      unlockAudioAndStartScore();

      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'KeyW' ||
        e.code === 'KeyS' ||
        e.code === 'KeyA' ||
        e.code === 'KeyD' ||
        e.code === 'KeyQ' ||
        e.code === 'KeyE' ||
        e.code === 'PageUp' ||
        e.code === 'PageDown' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
      ) {
        if (e.code !== 'ShiftLeft' && e.code !== 'ShiftRight') {
          e.preventDefault();
        }
        keysDown.add(e.code);
        if (!keyRaf) {
          lastTs = performance.now();
          keyRaf = window.requestAnimationFrame(stepHeldKeys);
        }
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        onBackRef.current();
        return;
      }

      if (e.code === 'KeyH') {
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

      if (e.code === 'Enter') {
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
      keysDown.delete(e.code);
    };

    const clearKeys = () => keysDown.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      if (keyRaf) window.cancelAnimationFrame(keyRaf);
    };
  }, [items.length, triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]);

  // Amazon Fire TV / Luna Gamepad Polling (85ms interval so idle frames stay 100% calm)
  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }
    let prevButtonA = false;
    let prevButtonB = false;

    const pollTimer = window.setInterval(() => {
      const dt = 0.085;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0] || pads?.[1] || pads?.[2] || pads?.[3] || null;
      if (!pad || !pad.connected || !stageHandleRef.current) return;

      const lx = Math.abs(pad.axes[0] ?? 0) > 0.18 ? (pad.axes[0] ?? 0) : 0;
      const ly = Math.abs(pad.axes[1] ?? 0) > 0.18 ? (pad.axes[1] ?? 0) : 0;
      const rx = Math.abs(pad.axes[2] ?? 0) > 0.18 ? (pad.axes[2] ?? 0) : 0;
      const ry = Math.abs(pad.axes[3] ?? 0) > 0.18 ? (pad.axes[3] ?? 0) : 0;
      const dpadUp = pad.buttons[12]?.pressed ? 1 : 0;
      const dpadDown = pad.buttons[13]?.pressed ? 1 : 0;
      const dpadLeft = pad.buttons[14]?.pressed ? 1 : 0;
      const dpadRight = pad.buttons[15]?.pressed ? 1 : 0;
      const sprintBtn = Boolean(pad.buttons[6]?.pressed || pad.buttons[7]?.pressed || pad.buttons[10]?.pressed);

      const thrust = (-ly + dpadUp - dpadDown) * 2.6 * dt;
      const yaw = (-(rx || lx) + dpadLeft - dpadRight) * 2.0 * dt;
      const pitch = -ry * 1.45 * dt;
      if (Math.abs(thrust) > 0.0005 && !diveInProgressRef.current) {
        unlockAudioAndStartScore();
        stageHandleRef.current.applyScrollThrust(thrust, {
          sprintHeld: sprintBtn,
          isContinuousKey: true,
        });
      }
      if ((Math.abs(yaw) > 0.0005 || Math.abs(pitch) > 0.0005) && !diveInProgressRef.current) {
        stageHandleRef.current.applyLookDelta(yaw, pitch);
      }

      const btnA = Boolean(pad.buttons[0]?.pressed);
      if (btnA && !prevButtonA && !diveInProgressRef.current) {
        unlockAudioAndStartScore();
        if (conjureStateRef.current === 'glimmer') {
          stageHandleRef.current.triggerConjureNow();
        } else {
          triggerInWorld3DSubtopicDive(activeIndexRef.current);
        }
      }
      prevButtonA = btnA;

      const btnB = Boolean(pad.buttons[1]?.pressed);
      if (btnB && !prevButtonB && !diveInProgressRef.current) {
        onBackRef.current();
      }
      prevButtonB = btnB;
    }, 85);

    return () => window.clearInterval(pollTimer);
  }, [triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]);

  // Wheel Scroll Walking: Native `{ passive: false }` listener with rapid-scroll & Shift sprint support!
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (diveInProgressRef.current) return;
      unlockAudioAndStartScore();
      const rawAxis = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const forwardDelta = -rawAxis;
      const thrustUnits = Math.max(-2.4, Math.min(2.4, forwardDelta / 110));
      stageHandleRef.current?.applyScrollThrust(thrustUnits, {
        sprintHeld: e.shiftKey,
      });
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onNativeWheel);
    };
  }, [unlockAudioAndStartScore]);

  // Room Pointer Handlers (Desktop 360° + Floor-to-Sky-Dome cursor look + Mouse/Touch drag orbit)
  const handleRoomPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      unlockAudioAndStartScore();
      if (diveInProgressRef.current) return;
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      bgTouchDragRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
      };
    },
    [unlockAudioAndStartScore]
  );

  const handleRoomPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (cardGrabSessionRef.current.cardIdx !== -1 || diveInProgressRef.current) return;

    const drag = bgTouchDragRef.current;
    if (drag.active && drag.pointerId === e.pointerId && (e.pointerType !== 'mouse' || (e.buttons & 1) === 1)) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      stageHandleRef.current?.setCursorSteer(null, null);
      stageHandleRef.current?.applyLookDelta(-dx * 0.0052, -dy * 0.0042);
      return;
    }

    if (e.pointerType === 'mouse') {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('header, aside, [data-chamber-hud="true"]')) {
        stageHandleRef.current?.setCursorSteer(null, null);
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        stageHandleRef.current?.setCursorSteer(normX, normY);
      }
    }
  }, []);

  const handleRoomPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (bgTouchDragRef.current.pointerId === e.pointerId) {
      bgTouchDragRef.current.active = false;
      bgTouchDragRef.current.pointerId = null;
    }
  }, []);

  const handleRoomPointerLeave = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      stageHandleRef.current?.setCursorSteer(null, null);
    }
    if (bgTouchDragRef.current.pointerId === e.pointerId) {
      bgTouchDragRef.current.active = false;
      bgTouchDragRef.current.pointerId = null;
    }
  }, []);

  // Card Hover & 3D Spin Pointer Handlers
  const handleCardPointerEnter = useCallback(
    (idx: number) => {
      const proj = projectedCardsRef.current[idx];
      if (!proj || proj.conjureReveal01 < 0.45) return;
      if (proj.wizardDistM <= CHAMBER_CARD_SPIN_INTERACT_DIST_M) {
        hoveredCloseCardIdxRef.current = idx;
        syncCardInteractionLock();
      }
    },
    [syncCardInteractionLock]
  );

  const handleCardPointerLeave = useCallback(
    (idx: number) => {
      if (hoveredCloseCardIdxRef.current === idx) {
        hoveredCloseCardIdxRef.current = -1;
        syncCardInteractionLock();
      }
    },
    [syncCardInteractionLock]
  );

  const handleCardPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
      e.stopPropagation();
      unlockAudioAndStartScore();
      const proj = projectedCardsRef.current[idx];
      if (!proj || proj.conjureReveal01 < 0.45) return;

      const body = spinBodiesRef.current[idx];
      if (!body) return;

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
      setActiveIndex(idx);
      syncCardInteractionLock();
      ensureCardSpinLoop();
    },
    [ensureCardSpinLoop, syncCardInteractionLock, unlockAudioAndStartScore]
  );

  const handleCardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, idx: number) => {
      const sess = cardGrabSessionRef.current;
      if (sess.cardIdx !== idx || sess.pointerId !== e.pointerId) return;
      e.stopPropagation();

      const now = performance.now();
      const dtSec = Math.max(0.004, Math.min(0.064, (now - sess.lastTs) / 1000));
      const dxPx = e.clientX - sess.lastX;
      const dyPx = e.clientY - sess.lastY;
      sess.lastX = e.clientX;
      sess.lastY = e.clientY;
      sess.lastTs = now;
      sess.movedDist += Math.hypot(dxPx, dyPx);

      const rect = e.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const localNx = rect.width > 0 ? (e.clientX - cx) / (rect.width * 0.5) : 0;
      const localNy = rect.height > 0 ? (e.clientY - cy) / (rect.height * 0.5) : 0;

      const body = spinBodiesRef.current[idx];
      if (body) {
        applyCardPointerDrag(body, {
          dxPx,
          dyPx,
          dtSec,
          localNx,
          localNy,
          cardWidthPx: Math.max(80, rect.width),
          cardHeightPx: Math.max(64, rect.height),
        });
        ensureCardSpinLoop();
      }
    },
    [ensureCardSpinLoop]
  );

  const finishCardGrab = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, idx: number, allowActivate: boolean) => {
      const sess = cardGrabSessionRef.current;
      if (sess.cardIdx !== idx || sess.pointerId !== e.pointerId) return;
      e.stopPropagation();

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
      syncCardInteractionLock();

      if (allowActivate && movedDist < 8 && !wasFastAtGrab && !diveInProgressRef.current) {
        const proj = projectedCardsRef.current[idx];
        const item = items[idx];
        if (!item) return;

        // If Odysseus is still far across the room (> 8.4m), jog smoothly up to that card first!
        if (proj && proj.wizardDistM > 8.4) {
          stageHandleRef.current?.walkTowardCard(idx);
          return;
        }

        triggerInWorld3DSubtopicDive(idx);
      }
    },
    [ensureCardSpinLoop, items, syncCardInteractionLock, triggerInWorld3DSubtopicDive]
  );

  // Keyboard accessibility click fallback (fires when Enter/Space activates a focused card button)
  const handleCardKeyboardClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>, _item: SpatialRoomItem, idx: number) => {
      if (e.detail !== 0 || diveInProgressRef.current) return;
      unlockAudioAndStartScore();
      triggerInWorld3DSubtopicDive(idx);
    },
    [triggerInWorld3DSubtopicDive, unlockAudioAndStartScore]
  );

  const handlePrimaryExploreClick = useCallback(() => {
    if (diveInProgressRef.current) return;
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
      unlockAudioAndStartScore();
      stageHandleRef.current?.applyScrollThrust(thrustUnits * 0.95);
    },
    [unlockAudioAndStartScore]
  );

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div
      ref={rootRef}
      data-testid={testId}
      data-conjure-state={conjureState}
      data-turn-locked="false"
      onPointerDown={handleRoomPointerDown}
      onPointerMove={handleRoomPointerMove}
      onPointerUp={handleRoomPointerUp}
      onPointerCancel={handleRoomPointerUp}
      onPointerLeave={handleRoomPointerLeave}
      className="relative h-dvh w-full overflow-hidden select-none bg-[#090D16] text-[#F8F4EC] touch-none"
    >
      {/* Isolated Three.js 360° Walkable Subject Chamber Canvas Mount (Zero backdrop-filter over WebGL!) */}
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

      {/* Clickable Return to Great Hall Portal Target when Odysseus turns 180° toward the entry archway */}
      {returnArchway.visible && (
        <div
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          aria-label="Return portal to the Great Hall"
        >
          <button
            type="button"
            data-testid="chamber-return-arch-btn"
            onClick={() => {
              soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
              onBack();
            }}
            style={{
              transform: `translate3d(${Math.round(returnArchway.sx)}px, ${Math.round(
                returnArchway.sy
              )}px, 0) translate(-50%, -50%)`,
            }}
            className="pointer-events-auto absolute top-0 left-0 flex flex-col items-center gap-0.5 bg-transparent px-3 py-1.5 text-center transition-transform duration-150 hover:scale-105 focus:outline-none"
          >
            <span
              style={{
                textShadow:
                  '0 2px 12px rgba(5, 8, 15, 0.96), 0 0 18px rgba(245, 158, 11, 0.55)',
              }}
              className="font-display text-sm font-bold tracking-tight whitespace-nowrap text-[#FFFBEB] sm:text-base"
            >
              Return to Great Hall
            </span>
            <span
              style={{ textShadow: '0 1px 8px rgba(5, 8, 15, 0.96)' }}
              className="font-sans text-[11px] font-medium whitespace-nowrap text-[#FDE68A]"
            >
              Walk through or click
            </span>
          </button>
        </div>
      )}

      {/* Floating 7-Slice Laminated 3D Subtopic Monolith Cards Projected in True 3D Room Perspective */}
      <div
        data-testid="subject-chamber-card-layer"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        style={{
          perspective: '920px',
          perspectiveOrigin: '50% 49.5%',
        }}
      >
        {items.map((item, idx) => {
          const isFocused = idx === activeIndex;
          const isLaunching = effectiveLaunchingId === item.id;
          const titleLen = item.title.length;
          const titleSizeClass =
            titleLen > 52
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
              onPointerEnter={() => handleCardPointerEnter(idx)}
              onPointerLeave={() => handleCardPointerLeave(idx)}
              onPointerDown={(e) => handleCardPointerDown(e, idx)}
              onPointerMove={(e) => handleCardPointerMove(e, idx)}
              onPointerUp={(e) => finishCardGrab(e, idx, true)}
              onPointerCancel={(e) => finishCardGrab(e, idx, false)}
              onFocus={() => setActiveIndex(idx)}
              onClick={(e) => handleCardKeyboardClick(e, item, idx)}
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                left: 0,
                top: 0,
                opacity: 0,
                visibility: 'hidden',
                pointerEvents: 'none',
                willChange: 'transform, opacity',
                ['--card-accent' as string]: theme.accentHex,
                ['--card-secondary' as string]: theme.secondaryHex,
              }}
              className="odyssey-spatial-card-btn group absolute rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
            >
              <span aria-hidden="true" className="odyssey-monolith-overdrive-halo" />

              {/* 7 Parallel 2px-Pitch Laminated Volumetric Slices (-6px..+6px) */}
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

              {/* Z = -8px (rotated 180°): Engraved Odyssey Rear Monument Face */}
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

              {/* Z = +8px: Smoked Spatial Glass Front Face */}
              <div
                className={`odyssey-spatial-glass flex h-full w-full flex-col justify-between rounded-2xl px-2.5 py-2 ${
                  isLaunching ? 'ring-2 ring-[#F3C979]/90' : ''
                }`}
              >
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

                <div className="odyssey-spatial-parallax-copy flex flex-1 items-center py-0.5">
                  <h2
                    data-card-title="true"
                    className={`font-display font-bold text-[#F8F4EC] ${titleSizeClass}`}
                  >
                    {item.title}
                  </h2>
                </div>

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
      </div>

      {/* Clean 3-Zone Top Bar (Zero backdrop-filter, Zero pill badges) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-6 bg-gradient-to-b from-[#070B13]/84 via-[#070B13]/38 to-transparent px-4 py-3 sm:px-7">
        {/* Zone 1: Back to Great Hall */}
        <button
          type="button"
          data-testid="spatial-back-btn"
          onClick={() => {
            soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
            onBack();
          }}
          className="pointer-events-auto inline-flex min-h-[38px] shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-[#E2E8F0] transition-colors hover:text-[#FDE68A] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none"
        >
          <ChevronLeft className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
          <span>Great Hall</span>
        </button>

        {/* Zone 2: Single-Line Room Title & Unboxed Progress */}
        <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm">
          <h1 className="truncate font-display font-bold tracking-tight whitespace-nowrap text-[#F8F4EC]">
            {roomTitle}
          </h1>
          <span aria-hidden="true" className="hidden text-[#64748B] sm:inline">
            ·
          </span>
          <span className="hidden truncate text-[#CBD5E1] sm:inline">
            {roomSubtitle}
          </span>
          <span aria-hidden="true" className="text-[#64748B]">
            ·
          </span>
          <span className="shrink-0 font-mono text-xs whitespace-nowrap text-[#F3C979] tabular-nums">
            {completedCount}/{totalCount} lessons
          </span>
        </div>

        {/* Zone 3: Sound Toggle */}
        <div className="pointer-events-auto flex shrink-0 items-center">
          <FlightSoundToggle
            muted={soundMuted}
            onToggle={onToggleSound}
            tone="dark"
          />
        </div>
      </header>

      {/* Right-Edge Tactile Virtual Haptic Scroll Wheel */}
      <VirtualHapticScrollWheel
        onThrust={handleVirtualWheelThrust}
        tactileController={tactileRef.current}
        soundMuted={soundMuted}
        depthProgress01={roomProgress01}
        ariaLabel="Subject room walking wheel: roll upward to walk Odysseus forward toward the floor sigil and floating cards, roll downward to step back toward the Great Hall portal"
      />

      {/* Unified Collapsible Bottom Control Dock (<= 14% mobile height, solid rgba surface) */}
      <div
        data-chamber-hud="true"
        className="pointer-events-none fixed inset-x-0 bottom-2.5 z-30 flex flex-col items-center px-3 sm:bottom-3.5"
      >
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

        {!hudCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[820px] items-center justify-between gap-3 rounded-xl border border-[#F3C979]/22 bg-[#090D16]/90 px-4 py-2 shadow-[0_12px_32px_rgba(2,6,14,0.75)]">
            {conjureState === 'glimmer' ? (
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-semibold text-[#F8F4EC]">
                  Walk forward onto the golden floor sigil to conjure topics
                </p>
                <p className="hidden truncate text-xs text-[#94A3B8] sm:block">
                  Scroll wheel forward to walk · Move cursor to turn 360° · Walk back through golden arch to exit
                </p>
              </div>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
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
                <div className="min-w-0 flex-1 pl-1">
                  <p className="truncate font-display text-sm font-semibold text-[#F8F4EC]">
                    {activeItem ? `${activeItem.indexLabel}. ${activeItem.title}` : roomTitle}
                  </p>
                  <p className="hidden truncate text-xs text-[#94A3B8] sm:block">
                    Hover a close card to pause turning &amp; drag to spin in 3D · Click to dive in as Odie
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              data-testid="spatial-primary-cta"
              onClick={handlePrimaryExploreClick}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-[#D99B38] px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-[#090D16] transition-colors hover:bg-[#F3C979] focus-visible:ring-2 focus-visible:ring-[#FDE68A] focus-visible:outline-none sm:text-sm"
            >
              <span>{conjureState === 'glimmer' ? 'Conjure Cards' : 'Explore'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
