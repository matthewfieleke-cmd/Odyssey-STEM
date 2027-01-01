import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  DoorOpen,
  KeyRound,
  Play,
  SkipForward,
  Sparkles,
  X,
} from 'lucide-react';
import { GreatHallScoreboardModal } from './GreatHallScoreboardModal';
import { getSubjectById } from '../data/subjects';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import {
  GREAT_HALL_ARCHWAYS,
  clampHall,
  getArchwayBySubjectId,
  type GreatHallArchwaySpec,
} from '../engine/greatHallMath';
import {
  GreatHallSoundscapeController,
  playEntranceDoorSound,
  playLeatherCushionSettle,
  playOdysseusContentedSigh,
  playSouthGateIronCreak,
  playSouthGateKeyFanfare,
  playSouthGateLockSound,
  playTernToWizardAudioSequence,
  setCourtyardAmbienceLevel,
  stopCourtyardAmbience,
} from '../engine/greatHallAudio';
import { SOUTH_GATE_LEAF_SWING_DURATION_SEC } from '../engine/southGatePlaybackRuntime';
import { clearBackgroundPausedMarker } from '../engine/mediaLifecycle';
import {
  RETURN_MOMENTUM_WALK_DISTANCE_M,
  RETURN_VIDEO_DISSOLVE_DURATION_MS,
  evaluateReturnVideoHandoff,
  hasEnteredWorldInSession,
  markEnteredWorldInSession,
  resolveReturnVideoBackdropStyle,
  type OdieGreatHallReturnMode,
} from '../engine/odieReturnToHall';
import {
  mountGreatHallWebglStage,
  type ExplorerCheatWarpTarget,
  type GreatHallFrameTelemetry,
  type GreatHallWebglStageHandle,
} from '../engine/greatHallWebglStage';
import {
  ensureBundledOdysseusV4Loaded,
  getBundledOdysseusV4State,
  getBundledOdysseusV4TemplateSync,
  prefetchBundledOdysseusBytes,
  retryBundledOdysseusV4Load,
  subscribeBundledOdysseusV4,
  type HallGlbRuntimeSnapshot,
} from '../engine/greatHallGlbCharacterRuntime';
import { isHallGlbTestEnabledInUrl } from '../engine/greatHallGlbWalkTest';
import {
  activateDevGlbSession,
  exitDevGlbSession,
  isDevGlbSessionActive,
} from '../engine/devGlbTestSession';
import type { Gesture } from '../engine/odysseusExplorerV3';
import type { ReviewAction } from '../engine/odysseusExplorerV4';
import {
  createOdysseyGamepadTracker,
  sampleOdysseyGamepad,
} from '../engine/odysseyGamepad';
import {
  isTvBackKey,
  isTvSelectKey,
  resolve3dMovementKeyCode,
} from '../engine/spatialFocusNav';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import type { SubjectId, UserProgress } from '../types/curriculum';
import { MobileLandscapePrompt } from './MobileLandscapePrompt';
import { MobileWalkThumbstick } from './MobileWalkThumbstick';
import { OdysseusAvatarCover } from './OdysseusAvatarCover';
import { GraphicsQualityControl } from './GraphicsQualityControl';
import { FlightSoundToggle } from './OdysseyBrand';
import {
  BUILT_IN_INTRO_POSTER_URL,
  BUILT_IN_INTRO_VIDEO_URL,
  BUILT_IN_RETURN_TO_PLAY_VIDEO_URL,
  CLOUD_FALLBACK_INTRO_VIDEO_URL,
  CLOUD_FALLBACK_RETURN_TO_PLAY_VIDEO_URL,
  GREAT_HALL_TEXTURE_URLS,
  SUBJECT_WORLD_IMAGE_URLS,
  getActiveBuiltInOdysseusModelUrl,
  getSpatialWorldMirrorX,
  loadSubjectWorldImage,
} from './spatialWorldAssets';
import { VirtualHapticScrollWheel } from './VirtualHapticScrollWheel';
import {
  WebglContextRecoveryOverlay,
  useWebglContextRecovery,
} from './WebglContextRecoveryOverlay';
import { getFireTvProfile, getGraphicsQualityProfile } from '../engine/fireTvProfile';
import { waitForWebglStageHandoff } from '../engine/webglStageHandoff';
import { useMobileViewport } from '../hooks/useMobileViewport';

export interface GreatHallViewProps {
  progress: UserProgress;
  returningFromSubjectId?: SubjectId | null;
  odieReturnMode?: OdieGreatHallReturnMode | null;
  skipColdIntro?: boolean;
  onOdieReturnComplete?: () => void;
  onEnterSubjectChamber: (subjectId: SubjectId) => void;
  onOpenLessonFromBoard?: (subjectId: SubjectId, subtopicId: string, lessonId: string) => void;
  onAcknowledgeKeyPresentation?: () => boolean;
  onCommitSouthGateOpen?: () => boolean;
  onApplySouthGateCheat?: (mode: 'grant-key' | 'open-gate' | 'reset-gate') => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

interface SubjectPortalStats {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  topicCount: number;
  lessonCount: number;
  completedCount: number;
  spec: GreatHallArchwaySpec;
}

type HallIntroStage = 'curtain' | 'playing' | 'dissolving' | 'done';

type AbbeyValleyRegionId =
  | 'south-gate-lane'
  | 'cottage-path'
  | 'brook-cottage-yard'
  | 'brook-cottage-interior'
  | 'stone-bridge'
  | 'south-meadow'
  | 'village-lychgate'
  | 'abbeyford-green'
  | 'village-inn-interior';

const VALLEY_REGION_HUD_COPY: Record<
  AbbeyValleyRegionId,
  {
    title: string;
    subtitle: string;
    desktopHint: string;
    mobileHint: string;
  }
> = {
  'south-gate-lane': {
    title: 'Abbey Valley Lane',
    subtitle: 'Winding Gravel Lane & Dry-Stone Pasture Walls',
    desktopHint:
      'Follow the Cotswold lane South to the Stone Brook Bridge or fork West onto the Brook Cottage footpath',
    mobileHint: 'Abbey Valley Lane',
  },
  'cottage-path': {
    title: 'Brook Cottage Footpath',
    subtitle: 'Stepping Stones Across the West Meadow',
    desktopHint:
      'Follow the stepping-stone footpath across the sunlit pasture to the Cotswold Brook Cottage',
    mobileHint: 'Brook Cottage Footpath',
  },
  'brook-cottage-yard': {
    title: 'Brook Cottage Garden',
    subtitle: 'Sunlit Meadow Yard Above the Brook',
    desktopHint:
      'Explore the stone well, dry-stone terrace, and meadow garden overlooking the winding brook',
    mobileHint: 'Brook Cottage Garden',
  },
  'brook-cottage-interior': {
    title: 'Brook Cottage',
    subtitle: 'Timber-Beamed Cotswold Stone Interior',
    desktopHint:
      'Look around the cottage hearth and timber beams, or step back through the oak door into the valley',
    mobileHint: 'Inside Brook Cottage',
  },
  'stone-bridge': {
    title: 'Stone Brook Bridge',
    subtitle: 'Cotswold Arch Over the Sunlit Meadow Brook',
    desktopHint:
      'Pause at the stone parapets overlooking the brook or continue South up the ridge toward Abbeyford Village',
    mobileHint: 'Stone Brook Bridge',
  },
  'south-meadow': {
    title: 'South Ridge Meadow',
    subtitle: 'Rolling Cotswold Hills & Abbeyford Approach',
    desktopHint:
      'Follow the gravel lane South beneath the oak Lychgate into Abbeyford Village, or glance skyward for the Golden Eagle',
    mobileHint: 'South Ridge Meadow',
  },
  'village-lychgate': {
    title: 'Abbeyford Lychgate',
    subtitle: 'Carved Oak Timber Gateway to Abbeyford Village',
    desktopHint:
      'Step beneath the weathered oak Lychgate onto the sunlit Abbeyford Village Green and Market Cross',
    mobileHint: 'Abbeyford Lychgate',
  },
  'abbeyford-green': {
    title: 'Abbeyford Village Green',
    subtitle: 'Market Cross, Cotswold Cottages & The Sun & Owl Inn',
    desktopHint:
      'Explore the Market Cross, timber benches, and cottages — or visit The Sun & Owl Inn on the West green',
    mobileHint: 'Abbeyford Village Green',
  },
  'village-inn-interior': {
    title: 'The Sun & Owl',
    subtitle: 'Cotswold Coaching Inn & Warm Hearth Tea Room',
    desktopHint:
      'Warm yourself by the stone hearth, browse the scholar bookshelves, or step back out onto the Village Green',
    mobileHint: 'Inside The Sun & Owl',
  },
};

const LazyGreatHallDevGlbPanel = import.meta.env.DEV
  ? React.lazy(() => import('./GreatHallDevGlbPanel'))
  : null;

function isDevHallGlbTestActiveNow(): boolean {
  if (!import.meta.env.DEV || typeof window === 'undefined') return false;
  if (
    isHallGlbTestEnabledInUrl(
      window.location.search || '',
      window.location.hash || '',
      true
    )
  ) {
    activateDevGlbSession();
    return true;
  }
  return isDevGlbSessionActive();
}

type ReturnCinemaStage = 'playing' | 'dissolving' | 'done';

function shouldAutoSkipIntro(
  returningFromSubjectId?: SubjectId | null,
  odieReturnMode?: OdieGreatHallReturnMode | null,
  skipColdIntro?: boolean
): boolean {
  if (typeof window === 'undefined') return true;
  if (returningFromSubjectId || odieReturnMode || skipColdIntro || hasEnteredWorldInSession()) {
    return true;
  }
  if (isDevHallGlbTestActiveNow()) return true;

  const search = window.location.search || '';
  const hash = window.location.hash || '';
  if (search.includes('autostart=1') || hash.includes('autostart=1')) {
    return true;
  }

  return false;
}

export const GreatHallView: React.FC<GreatHallViewProps> = ({
  progress,
  returningFromSubjectId = null,
  odieReturnMode = null,
  skipColdIntro = false,
  onOdieReturnComplete,
  onEnterSubjectChamber,
  onOpenLessonFromBoard,
  onAcknowledgeKeyPresentation,
  onCommitSouthGateOpen,
  onApplySouthGateCheat,
  soundMuted,
  onToggleSound,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const stageHandleRef = useRef<GreatHallWebglStageHandle | null>(null);
  const [cheatVaultOpen, setCheatVaultOpen] = useState(false);
  const cheatVaultOpenRef = useRef(false);
  cheatVaultOpenRef.current = cheatVaultOpen;
  const brandTapTimestampsRef = useRef<number[]>([]);
  const portalButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const portalLabelWrapRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const thresholdFadeRef = useRef<HTMLDivElement | null>(null);
  const returnPortalVeilRef = useRef<HTMLDivElement | null>(null);
  const introVideoRef = useRef<HTMLVideoElement | null>(null);
  const returnVideoRef = useRef<HTMLVideoElement | null>(null);
  const beginButtonRef = useRef<HTMLButtonElement | null>(null);
  const skipHideTimerRef = useRef<number>(0);
  const returnSkipHideTimerRef = useRef<number>(0);
  const returnDissolveTimerRef = useRef<number>(0);
  const fireTvProfile = getFireTvProfile();

  const soundscapeRef = useRef<GreatHallSoundscapeController | null>(null);
  if (!soundscapeRef.current) {
    soundscapeRef.current = new GreatHallSoundscapeController();
  }

  const tactileRef = useRef<SpatialCardTactileController | null>(null);
  if (!tactileRef.current) {
    tactileRef.current = new SpatialCardTactileController();
  }

  const soundMutedRef = useRef(soundMuted);
  soundMutedRef.current = soundMuted;

  const onEnterChamberRef = useRef(onEnterSubjectChamber);
  onEnterChamberRef.current = onEnterSubjectChamber;
  const onOdieReturnCompleteRef = useRef(onOdieReturnComplete);
  onOdieReturnCompleteRef.current = onOdieReturnComplete;
  const onAcknowledgeKeyPresentationRef = useRef(onAcknowledgeKeyPresentation);
  onAcknowledgeKeyPresentationRef.current = onAcknowledgeKeyPresentation;
  const onCommitSouthGateOpenRef = useRef(onCommitSouthGateOpen);
  onCommitSouthGateOpenRef.current = onCommitSouthGateOpen;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const entryDispatchedRef = useRef(false);

  const autoSkippedColdIntro = shouldAutoSkipIntro(
    returningFromSubjectId,
    odieReturnMode,
    skipColdIntro
  );

  const [introState, setIntroState] = useState<HallIntroStage>(() =>
    autoSkippedColdIntro ? 'done' : 'curtain'
  );
  const introStateRef = useRef<HallIntroStage>(introState);
  introStateRef.current = introState;

  const [returnVideoStage, setReturnVideoStage] = useState<ReturnCinemaStage>(() =>
    odieReturnMode === 'wing-gag-video' ? 'playing' : 'done'
  );
  const returnVideoStageRef = useRef<ReturnCinemaStage>(returnVideoStage);
  returnVideoStageRef.current = returnVideoStage;

  const [entranceDoorUi, setEntranceDoorUi] = useState<{
    near: boolean;
    side: 'inside' | 'outside';
    open: boolean;
    busy: boolean;
  }>({ near: false, side: 'inside', open: false, busy: false });
  const entranceDoorUiRef = useRef(entranceDoorUi);
  entranceDoorUiRef.current = entranceDoorUi;
  const [scoreboardCanRead, setScoreboardCanRead] = useState(false);
  const scoreboardCanReadRef = useRef(false);
  const [scoreboardModalOpen, setScoreboardModalOpen] = useState(false);
  const [scoreboardSelectedSubjectId, setScoreboardSelectedSubjectId] = useState<SubjectId | null>(null);
  const [keyPresentationActive, setKeyPresentationActive] = useState(false);
  const keyPresentationActiveRef = useRef(false);
  const [keyFanfareBannerVisible, setKeyFanfareBannerVisible] = useState(false);
  const keyFanfareBannerTimerRef = useRef<number>(0);
  const cancelKeyFanfareAudioRef = useRef<(() => void) | null>(null);
  const cancelSouthGateCreakRef = useRef<(() => void) | null>(null);
  const [southGateUi, setSouthGateUi] = useState<{
    near: boolean;
    open: boolean;
    busy: boolean;
    canUnlock: boolean;
    needsKey: boolean;
  }>({ near: false, open: false, busy: false, canUnlock: false, needsKey: false });
  const southGateUiRef = useRef(southGateUi);
  southGateUiRef.current = southGateUi;
  const [inCourtyard, setInCourtyard] = useState(false);
  const inCourtyardRef = useRef(false);
  const [valleyRegion, setValleyRegion] = useState<AbbeyValleyRegionId | null>(null);
  const valleyRegionRef = useRef(valleyRegion);
  valleyRegionRef.current = valleyRegion;
  const [cottageDoorUi, setCottageDoorUi] = useState<{
    near: boolean;
    side: 'outside' | 'inside';
    open: boolean;
  }>({ near: false, side: 'outside', open: false });
  const cottageDoorUiRef = useRef(cottageDoorUi);
  cottageDoorUiRef.current = cottageDoorUi;
  const [villageInnDoorUi, setVillageInnDoorUi] = useState<{
    near: boolean;
    side: 'outside' | 'inside';
    open: boolean;
  }>({ near: false, side: 'outside', open: false });
  const villageInnDoorUiRef = useRef(villageInnDoorUi);
  villageInnDoorUiRef.current = villageInnDoorUi;
  const povActiveRef = useRef<boolean>(false);
  const returnWalkStartedRef = useRef(false);
  const returnDissolveStartedRef = useRef(false);
  const returnSkipHoverPinnedRef = useRef(false);
  const [returnVideoFirstFrameReady, setReturnVideoFirstFrameReady] = useState(false);
  const returnVideoFirstFrameReadyRef = useRef(false);
  returnVideoFirstFrameReadyRef.current = returnVideoFirstFrameReady;
  const returnVideoReadyFallbackRef = useRef<number>(0);
  const returnVideoFrameWaitCancelRef = useRef<(() => void) | null>(null);
  const [returnSkipVisible, setReturnSkipVisible] = useState(false);
  const [returnVideoSrc, setReturnVideoSrc] = useState<string>(
    BUILT_IN_RETURN_TO_PLAY_VIDEO_URL
  );
  const triedReturnCloudFallbackRef = useRef(false);

  // "Film goes quiet, then you take control": keep 100% zero-HUD chrome after the 0:55 film
  // dissolves into the live 3D Great Hall (and during Odie-ring return swoop) until Odysseus walks / player takes control.
  const [hudAwake, setHudAwake] = useState<boolean>(
    () => (autoSkippedColdIntro && !odieReturnMode) || getFireTvProfile().isFireTv
  );
  const hudAwakeRef = useRef<boolean>(hudAwake);
  hudAwakeRef.current = hudAwake;
  const quietHandoffGuardRef = useRef<{
    graceUntilMs: number;
    anchorX: number | null;
    anchorY: number | null;
  }>({ graceUntilMs: 0, anchorX: null, anchorY: null });

  const wakeHud = useCallback(() => {
    if (introStateRef.current !== 'done' && introStateRef.current !== 'dissolving') return;
    if (returnVideoStageRef.current === 'playing') return;
    if (!hudAwakeRef.current) {
      hudAwakeRef.current = true;
      setHudAwake(true);
    }
  }, []);

  const [skipControlVisible, setSkipControlVisible] = useState(false);
  const [posterLoadFailed, setPosterLoadFailed] = useState(false);
  const [introVideoSrc, setIntroVideoSrc] = useState<string>(BUILT_IN_INTRO_VIDEO_URL);
  const triedCloudFallbackRef = useRef(false);
  const prefetchedGlbBytesRef = useRef(false);

  const [dockCollapsed, setDockCollapsed] = useState(false);
  const { isTouchDevice, isMobilePortrait, isMobileLandscape, showLandscapeThumbstick } =
    useMobileViewport();
  const [aimedSubjectId, setAimedSubjectId] = useState<SubjectId | null>(
    returningFromSubjectId
  );
  const aimedSubjectIdRef = useRef<SubjectId | null>(returningFromSubjectId);
  aimedSubjectIdRef.current = aimedSubjectId;
  const pendingEnterSubjectRef = useRef<SubjectId | null>(null);

  const [readyForScrollEntry, setReadyForScrollEntry] = useState(false);
  const [activeBayIndex, setActiveBayIndex] = useState<0 | 1 | 2 | 3>(() =>
    returningFromSubjectId ? getArchwayBySubjectId(returningFromSubjectId).bayIndex : 0
  );
  const focusedSubjectIdRef = useRef<SubjectId>(returningFromSubjectId ?? 'bighistory');
  const wheelSliderRef = useRef<HTMLDivElement | null>(null);
  const lastWheelPctRef = useRef<number>(-1);

  const [devHallGlbTestActive, setDevHallGlbTestActive] = useState<boolean>(() =>
    isDevHallGlbTestActiveNow()
  );
  const devHallGlbTestActiveRef = useRef<boolean>(devHallGlbTestActive);
  devHallGlbTestActiveRef.current = devHallGlbTestActive;
  const [devGlbSnapshot, setDevGlbSnapshot] = useState<HallGlbRuntimeSnapshot | null>(null);

  const [bundledV4State, setBundledV4State] = useState(() => getBundledOdysseusV4State());
  const [stageAvatarReady, setStageAvatarReady] = useState<boolean>(
    () => Boolean(getBundledOdysseusV4TemplateSync()) || isDevHallGlbTestActiveNow()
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
    (introState === 'dissolving' || introState === 'done') &&
    !devHallGlbTestActive &&
    (bundledV4State.status !== 'ready' || !stageAvatarReady);
  const avatarCoverVisibleRef = useRef<boolean>(avatarCoverVisible);
  avatarCoverVisibleRef.current = avatarCoverVisible;

  const handleRetryBundledAvatar = useCallback(() => {
    void retryBundledOdysseusV4Load(getActiveBuiltInOdysseusModelUrl()).catch(() => {
      // Error message is surfaced via bundledV4State subscription
    });
  }, []);

  // Safety net: guarantee the bundled model load is active when entering the Hall and
  // prompt a stage render if the template finished loading before a frame updated `stageAvatarReady`.
  useEffect(() => {
    if (devHallGlbTestActive) return;
    if (
      (introState === 'dissolving' || introState === 'done') &&
      bundledV4State.status === 'idle'
    ) {
      void ensureBundledOdysseusV4Loaded(getActiveBuiltInOdysseusModelUrl()).catch(() => {
        // Error surfaced via bundledV4State subscription
      });
    }
    if (bundledV4State.status === 'ready' && !stageAvatarReady) {
      stageHandleRef.current?.requestRender();
    }
  }, [introState, bundledV4State.status, stageAvatarReady, devHallGlbTestActive]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const syncDevFlag = () => {
      const enabled = isDevHallGlbTestActiveNow();
      setDevHallGlbTestActive(enabled);
      if (enabled && introStateRef.current === 'curtain') {
        introStateRef.current = 'done';
        setIntroState('done');
        hudAwakeRef.current = true;
        setHudAwake(true);
      } else if (!enabled) {
        stageHandleRef.current?.restoreDevHallOriginalWizard?.();
        setDevGlbSnapshot(null);
      }
    };
    window.addEventListener('hashchange', syncDevFlag);
    return () => window.removeEventListener('hashchange', syncDevFlag);
  }, []);

  // Mirror state machine to `document.body.dataset.state` (`'title'` on curtain, `'playing'` once started)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = introState === 'curtain' ? 'title' : 'playing';
    }
    stageHandleRef.current?.setAvatarBusy(
      introState !== 'done' ||
        returnVideoStage === 'playing' ||
        avatarCoverVisible ||
        scoreboardModalOpen
    );
  }, [introState, returnVideoStage, avatarCoverVisible, scoreboardModalOpen]);

  // Keep the gilded South Gate Key celebration crest visible throughout AcceptKey and linger gently for 2.2s after
  useEffect(() => {
    if (keyPresentationActive) {
      if (keyFanfareBannerTimerRef.current) {
        window.clearTimeout(keyFanfareBannerTimerRef.current);
        keyFanfareBannerTimerRef.current = 0;
      }
      setKeyFanfareBannerVisible(true);
      return;
    }
    if (keyFanfareBannerVisible) {
      if (keyFanfareBannerTimerRef.current) {
        window.clearTimeout(keyFanfareBannerTimerRef.current);
      }
      keyFanfareBannerTimerRef.current = window.setTimeout(() => {
        keyFanfareBannerTimerRef.current = 0;
        setKeyFanfareBannerVisible(false);
      }, 2200);
    }
  }, [keyPresentationActive, keyFanfareBannerVisible]);

  useEffect(() => {
    return () => {
      if (keyFanfareBannerTimerRef.current) {
        window.clearTimeout(keyFanfareBannerTimerRef.current);
        keyFanfareBannerTimerRef.current = 0;
      }
      cancelKeyFanfareAudioRef.current?.();
      cancelKeyFanfareAudioRef.current = null;
      cancelSouthGateCreakRef.current?.();
      cancelSouthGateCreakRef.current = null;
    };
  }, []);

  const portalStats: SubjectPortalStats[] = useMemo(() => {
    return GREAT_HALL_ARCHWAYS.map((spec) => {
      const subj = getSubjectById(spec.subjectId)!;
      const topics = getSubjectSubtopics(spec.subjectId);
      const lessons = getSubjectAllLessons(spec.subjectId);
      const done = lessons.filter((l) => Boolean(progress.lessons[l.id]?.completed)).length;
      return {
        subjectId: spec.subjectId,
        name: subj.name,
        shortName: subj.shortName,
        topicCount: topics.length,
        lessonCount: lessons.length,
        completedCount: done,
        spec,
      };
    });
  }, [progress.lessons]);

  const skipHoverPinnedRef = useRef(false);

  const revealSkipControlTemporarily = useCallback(() => {
    if (introStateRef.current !== 'playing') return;
    setSkipControlVisible(true);
    if (skipHideTimerRef.current) {
      window.clearTimeout(skipHideTimerRef.current);
    }
    skipHideTimerRef.current = window.setTimeout(() => {
      if (!skipHoverPinnedRef.current) {
        setSkipControlVisible(false);
      }
    }, 3200);
  }, []);

  const releaseVideoHardwareDecoder = useCallback(
    (vid: HTMLVideoElement | null, alwaysReleaseOnTouch = false) => {
      if (!vid) return;
      if (!getFireTvProfile().isFireTv && !(alwaysReleaseOnTouch && isTouchDevice)) return;
      try {
        // Immediately hide and clear `poster` BEFORE calling `load()` without a `src`,
        // otherwise HTML5 <video> flashes frame 1 (`odyssey_intro_poster.jpg`) on screen!
        vid.pause();
        vid.style.opacity = '0';
        vid.style.visibility = 'hidden';
        vid.removeAttribute('poster');
        window.setTimeout(() => {
          try {
            vid.removeAttribute('src');
            vid.load();
          } catch {
            // Ignore delayed media teardown errors after unmount
          }
        }, 60);
      } catch {
        // Ignore media teardown errors
      }
    },
    [isTouchDevice]
  );

  const finishIntro = useCallback(() => {
    if (introStateRef.current !== 'playing' && introStateRef.current !== 'curtain') return;
    markEnteredWorldInSession();
    if (skipHideTimerRef.current) {
      window.clearTimeout(skipHideTimerRef.current);
      skipHideTimerRef.current = 0;
    }
    setSkipControlVisible(false);
    if (typeof document !== 'undefined') {
      document.body.dataset.state = 'playing';
    }
    // Hold cleanly on the final film frame while resetting the 3D Great Hall to exact 0:55 entrance framing
    // with zero UI chrome ("the film goes quiet, then we take control of the film")
    clearBackgroundPausedMarker(introVideoRef.current);
    introVideoRef.current?.pause();
    hudAwakeRef.current = false;
    setHudAwake(false);
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    quietHandoffGuardRef.current = {
      graceUntilMs: nowMs + 1300,
      anchorX: null,
      anchorY: null,
    };

    if (getFireTvProfile().deferStageDuringIntroVideo) {
      // On Fire TV sticks, free the ~55 MB 1080p hardware MediaCodec H.264 decoder BEFORE
      // mounting Three.js WebGL + Odysseus GLB so video and 3D never overlap in RAM.
      releaseVideoHardwareDecoder(introVideoRef.current, true);
      hudAwakeRef.current = true;
      setHudAwake(true);
      introStateRef.current = 'done';
      setIntroState('done');
      if (!soundMutedRef.current) {
        soundscapeRef.current?.startAmbient(false, false);
      }
      return;
    }

    stageHandleRef.current?.setCursorSteer(null, null);
    stageHandleRef.current?.resetToIntroFraming();
    introStateRef.current = 'dissolving';
    setIntroState('dissolving');
    // Activate the pre-warmed cathedral Web Audio bus immediately when the film ends
    // (not 1.1s later!) so footsteps play on step 1 if Odysseus takes off during the cross-dissolve.
    if (!soundMutedRef.current) {
      soundscapeRef.current?.startAmbient(false, false);
    }
    window.setTimeout(() => {
      introVideoRef.current?.pause();
      releaseVideoHardwareDecoder(introVideoRef.current, true);
      introStateRef.current = 'done';
      setIntroState('done');
      if (!soundMutedRef.current) {
        soundscapeRef.current?.startAmbient(false, false);
      }
      stageHandleRef.current?.requestRender();
    }, 1100);
  }, [releaseVideoHardwareDecoder]);

  const handleBeginOdyssey = useCallback(() => {
    if (introStateRef.current !== 'curtain') return;
    markEnteredWorldInSession();
    if (typeof document !== 'undefined') {
      document.body.dataset.state = 'playing';
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
    soundscapeRef.current?.markUserUnlocked();
    stageHandleRef.current?.resetToIntroFraming();
    setSkipControlVisible(false);
    introStateRef.current = 'playing';
    setIntroState('playing');

    const vid = introVideoRef.current;
    if (vid) {
      if (!vid.getAttribute('src')) {
        vid.src = introVideoSrc;
        vid.load();
      }
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore if metadata still loading
      }
      vid.muted = soundMutedRef.current;
      void vid.play().catch(() => {
        vid.muted = true;
        void vid.play().catch(() => finishIntro());
      });
    }
  }, [finishIntro, introVideoSrc]);

  const handleIntroVideoError = useCallback(() => {
    if (!triedCloudFallbackRef.current && introVideoSrc !== CLOUD_FALLBACK_INTRO_VIDEO_URL) {
      triedCloudFallbackRef.current = true;
      setIntroVideoSrc(CLOUD_FALLBACK_INTRO_VIDEO_URL);
      if (introStateRef.current === 'playing') {
        window.requestAnimationFrame(() => {
          const vid = introVideoRef.current;
          if (!vid) return;
          vid.load();
          vid.muted = soundMutedRef.current;
          void vid.play().catch(() => {
            vid.muted = true;
            void vid.play().catch(() => finishIntro());
          });
        });
      }
      return;
    }
    finishIntro();
  }, [finishIntro, introVideoSrc]);

  const handleReplayIntro = useCallback(() => {
    if (skipHideTimerRef.current) {
      window.clearTimeout(skipHideTimerRef.current);
      skipHideTimerRef.current = 0;
    }
    clearBackgroundPausedMarker(introVideoRef.current);
    soundscapeRef.current?.stopAmbient();
    soundscapeRef.current?.markUserUnlocked();
    stageHandleRef.current?.setCursorSteer(null, null);
    stageHandleRef.current?.resetToIntroFraming();
    setSkipControlVisible(false);
    hudAwakeRef.current = false;
    setHudAwake(false);
    if (typeof document !== 'undefined') {
      document.body.dataset.state = 'title';
    }
    introStateRef.current = 'curtain';
    setIntroState('curtain');
  }, []);

  // Auto-focus "Begin Odyssey" on Fire TV when the Title Curtain is active for instant D-pad Select
  useEffect(() => {
    if (introState !== 'curtain' || !getFireTvProfile().isFireTv) return;
    const raf = window.requestAnimationFrame(() => {
      beginButtonRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [introState]);

  // Whenever the Begin Odyssey curtain mounts (initial load or Replay Film), rewind the preloaded <video> to 0:00
  useEffect(() => {
    const vid = introVideoRef.current;
    if (vid) {
      vid.muted = soundMuted;
      if (introState === 'curtain') {
        if (!vid.getAttribute('src')) {
          vid.src = introVideoSrc;
        }
        vid.pause();
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore if metadata hasn't finished loading yet
        }
      }
    }
    const rVid = returnVideoRef.current;
    if (rVid) {
      rVid.muted = soundMuted;
    }
    soundscapeRef.current?.syncMute(
      soundMuted ||
        (introState !== 'done' && introState !== 'dissolving') ||
        returnVideoStage === 'playing'
    );
  }, [soundMuted, introState, returnVideoStage, introVideoSrc]);

  const revealReturnSkipTemporarily = useCallback(() => {
    if (returnVideoStageRef.current !== 'playing') return;
    setReturnSkipVisible(true);
    if (returnSkipHideTimerRef.current) {
      window.clearTimeout(returnSkipHideTimerRef.current);
    }
    returnSkipHideTimerRef.current = window.setTimeout(() => {
      if (!returnSkipHoverPinnedRef.current) {
        setReturnSkipVisible(false);
      }
    }, 3000);
  }, []);

  const triggerReturn3DMomentumWalk = useCallback(() => {
    if (returnWalkStartedRef.current) return;
    returnWalkStartedRef.current = true;
    stageHandleRef.current?.setCursorSteer(null, null);
    stageHandleRef.current?.resetToIntroFraming();
    stageHandleRef.current?.setAvatarBusy(false);
    stageHandleRef.current?.beginReturnMomentumWalk(RETURN_MOMENTUM_WALK_DISTANCE_M);
    if (!soundMutedRef.current) {
      soundscapeRef.current?.startAmbient(false, false);
    }
  }, []);

  const completeReturnVideoPlayback = useCallback(() => {
    if (returnVideoStageRef.current === 'done') return;
    if (returnDissolveTimerRef.current) {
      window.clearTimeout(returnDissolveTimerRef.current);
      returnDissolveTimerRef.current = 0;
    }
    clearBackgroundPausedMarker(returnVideoRef.current);
    returnVideoRef.current?.pause();
    releaseVideoHardwareDecoder(returnVideoRef.current, true);
    returnVideoStageRef.current = 'done';
    setReturnVideoStage('done');
    stageHandleRef.current?.requestRender();
    onOdieReturnCompleteRef.current?.();
  }, [releaseVideoHardwareDecoder]);

  const beginReturnVideoDissolve = useCallback(
    (pauseImmediately = false) => {
      if (returnDissolveStartedRef.current || returnVideoStageRef.current === 'done') return;
      returnDissolveStartedRef.current = true;
      if (returnSkipHideTimerRef.current) {
        window.clearTimeout(returnSkipHideTimerRef.current);
        returnSkipHideTimerRef.current = 0;
      }
      setReturnSkipVisible(false);
      triggerReturn3DMomentumWalk();
      if (pauseImmediately) {
        clearBackgroundPausedMarker(returnVideoRef.current);
        returnVideoRef.current?.pause();
      }
      returnVideoStageRef.current = 'dissolving';
      setReturnVideoStage('dissolving');
      hudAwakeRef.current = true;
      setHudAwake(true);

      if (returnDissolveTimerRef.current) {
        window.clearTimeout(returnDissolveTimerRef.current);
      }
      // When dissolving normally (not skipped), wait for `onEnded` so the final score decay rings
      // cleanly to silence instead of pausing mid-chord at 19.90s; safety fallback closes at +2400ms.
      const maxHoldMs = pauseImmediately
        ? RETURN_VIDEO_DISSOLVE_DURATION_MS
        : Math.max(RETURN_VIDEO_DISSOLVE_DURATION_MS + 1150, 2400);
      returnDissolveTimerRef.current = window.setTimeout(() => {
        completeReturnVideoPlayback();
      }, maxHoldMs);
    },
    [triggerReturn3DMomentumWalk, completeReturnVideoPlayback]
  );

  const handleReturnVideoError = useCallback(() => {
    if (
      !triedReturnCloudFallbackRef.current &&
      returnVideoSrc !== CLOUD_FALLBACK_RETURN_TO_PLAY_VIDEO_URL
    ) {
      triedReturnCloudFallbackRef.current = true;
      setReturnVideoSrc(CLOUD_FALLBACK_RETURN_TO_PLAY_VIDEO_URL);
      if (returnVideoStageRef.current === 'playing') {
        window.requestAnimationFrame(() => {
          const vid = returnVideoRef.current;
          if (!vid) return;
          vid.load();
          vid.muted = soundMutedRef.current;
          void vid.play().catch(() => {
            vid.muted = true;
            void vid.play().catch(() => beginReturnVideoDissolve(true));
          });
        });
      }
      return;
    }
    // If both local and cloud MP4 fail, fall back cleanly to the live 3D return
    if (returnDissolveTimerRef.current) {
      window.clearTimeout(returnDissolveTimerRef.current);
      returnDissolveTimerRef.current = 0;
    }
    returnVideoStageRef.current = 'done';
    setReturnVideoStage('done');
    hudAwakeRef.current = true;
    setHudAwake(true);
    playTernToWizardAudioSequence(soundMutedRef.current);
    if (!soundMutedRef.current) {
      soundscapeRef.current?.startAmbient(false, false);
    }
    stageHandleRef.current?.beginLive3DHallReturn(() => {
      onOdieReturnCompleteRef.current?.();
    });
  }, [beginReturnVideoDissolve, returnVideoSrc]);

  // Coordinate Odie-ring Great Hall return mode (`wing-gag-video` on trips 1, 6, 11...; `live-3d-vortex` on trips 2..5...)
  const prevHandledReturnModeRef = useRef<OdieGreatHallReturnMode | null>(null);
  useEffect(() => {
    if (!odieReturnMode) {
      prevHandledReturnModeRef.current = null;
      return;
    }
    markEnteredWorldInSession();
    const alreadyStartedOnMount = prevHandledReturnModeRef.current === odieReturnMode;
    prevHandledReturnModeRef.current = odieReturnMode;

    introStateRef.current = 'done';
    setIntroState('done');
    soundscapeRef.current?.markUserUnlocked();

    if (odieReturnMode === 'wing-gag-video') {
      returnWalkStartedRef.current = false;
      returnDissolveStartedRef.current = false;
      returnVideoFirstFrameReadyRef.current = false;
      setReturnVideoFirstFrameReady(false);
      returnVideoStageRef.current = 'playing';
      setReturnVideoStage('playing');
      setReturnSkipVisible(false);
      if (returnPortalVeilRef.current) {
        returnPortalVeilRef.current.style.opacity = '1';
      }
      stageHandleRef.current?.resetToIntroFraming();
      stageHandleRef.current?.setAvatarBusy(true);

      if (returnVideoFrameWaitCancelRef.current) {
        returnVideoFrameWaitCancelRef.current();
        returnVideoFrameWaitCancelRef.current = null;
      }
      if (returnVideoReadyFallbackRef.current) {
        window.clearTimeout(returnVideoReadyFallbackRef.current);
      }
      returnVideoReadyFallbackRef.current = window.setTimeout(() => {
        if (returnVideoStageRef.current === 'playing' && !returnVideoFirstFrameReadyRef.current) {
          returnVideoFirstFrameReadyRef.current = true;
          setReturnVideoFirstFrameReady(true);
          if (returnPortalVeilRef.current) {
            returnPortalVeilRef.current.style.opacity = '0';
          }
        }
      }, 1400);

      const vid = returnVideoRef.current;
      if (vid) {
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore if metadata still buffering
        }
        vid.muted = soundMutedRef.current;
        void vid.play().catch(() => {
          vid.muted = true;
          void vid.play().catch(() => beginReturnVideoDissolve(true));
        });
      }
      return;
    }

    // 4-in-5 fast real-time 3D Odie swoop -> golden-turquoise vortex -> walking Odysseus
    returnVideoStageRef.current = 'done';
    setReturnVideoStage('done');
    hudAwakeRef.current = false;
    setHudAwake(false);
    playTernToWizardAudioSequence(soundMutedRef.current);
    if (!soundMutedRef.current) {
      soundscapeRef.current?.startAmbient(false, false);
    }
    if (!alreadyStartedOnMount && stageHandleRef.current && !stageHandleRef.current.getState().crossingSubjectId) {
      // If GreatHallView was already mounted when `odieReturnMode` flipped to `live-3d-vortex`, start it explicitly
      // (on fresh mount, `initialOdieReturnMode` already started it on frame 0 inside `mountGreatHallWebglStage`).
      if (rootRef.current?.dataset.live3dReturn !== 'true') {
        stageHandleRef.current.beginLive3DHallReturn(() => {
          hudAwakeRef.current = true;
          setHudAwake(true);
          onOdieReturnCompleteRef.current?.();
        });
      }
    }
  }, [odieReturnMode, beginReturnVideoDissolve]);

  // High-precision rAF handoff watcher for `Odysseus-Return-to-Play.MP4` (`18.35s` walk start -> `18.65s` cross-dissolve)
  useEffect(() => {
    if (returnVideoStage !== 'playing') return;
    let rafId = 0;
    const checkProgress = () => {
      const vid = returnVideoRef.current;
      if (vid) {
        const evalRes = evaluateReturnVideoHandoff(vid.currentTime, vid.duration);
        if (evalRes.shouldStart3DWalk) {
          triggerReturn3DMomentumWalk();
        }
        if (evalRes.shouldStartDissolve || evalRes.shouldComplete) {
          beginReturnVideoDissolve(false);
          return;
        }
      }
      rafId = window.requestAnimationFrame(checkProgress);
    };
    rafId = window.requestAnimationFrame(checkProgress);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [returnVideoStage, beginReturnVideoDissolve, triggerReturn3DMomentumWalk]);

  useEffect(() => {
    return () => {
      if (skipHideTimerRef.current) {
        window.clearTimeout(skipHideTimerRef.current);
      }
      if (returnSkipHideTimerRef.current) {
        window.clearTimeout(returnSkipHideTimerRef.current);
      }
      if (returnDissolveTimerRef.current) {
        window.clearTimeout(returnDissolveTimerRef.current);
      }
      if (returnVideoFrameWaitCancelRef.current) {
        returnVideoFrameWaitCancelRef.current();
        returnVideoFrameWaitCancelRef.current = null;
      }
      if (returnVideoReadyFallbackRef.current) {
        window.clearTimeout(returnVideoReadyFallbackRef.current);
      }
      soundscapeRef.current?.stopAmbient();
    };
  }, []);

  const unlockHallSoundscape = useCallback(() => {
    soundscapeRef.current?.markUserUnlocked(true);
    if (
      !soundMutedRef.current &&
      (introStateRef.current === 'done' || introStateRef.current === 'dissolving') &&
      returnVideoStageRef.current !== 'playing'
    ) {
      soundscapeRef.current?.startAmbient(false, true);
    }
  }, []);

  // Pre-decode aimed Subject World panorama immediately and stagger-preload all 8 vistas once in the Hall
  // on desktop (skipped on Fire TV, mobile touch devices, and active Odie return transitions to avoid
  // ~128 MB uncompressed RGBA bitmap spikes that trigger iOS WebKit Jetsam reloads!).
  useEffect(() => {
    if (aimedSubjectId) {
      loadSubjectWorldImage(aimedSubjectId, 'subtopics');
    }
  }, [aimedSubjectId]);

  useEffect(() => {
    if (
      introState !== 'done' ||
      returnVideoStage !== 'done' ||
      odieReturnMode !== null ||
      getFireTvProfile().isFireTv ||
      isTouchDevice ||
      isMobilePortrait ||
      isMobileLandscape
    ) {
      return;
    }
    const timers = GREAT_HALL_ARCHWAYS.map((arch, idx) =>
      window.setTimeout(() => {
        loadSubjectWorldImage(arch.subjectId, 'subtopics');
      }, 160 + idx * 110)
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [introState, returnVideoStage, odieReturnMode, isTouchDevice, isMobilePortrait, isMobileLandscape]);

  const deferWebglForIntro =
    fireTvProfile.deferStageDuringIntroVideo &&
    (introState === 'curtain' || introState === 'playing');

  // Mount Three.js WebGL Great Hall Stage ONCE on desktop/mobile (`deferWebglForIntro === false`),
  // and on Fire TV strictly AFTER the 1080p intro film releases its hardware MediaCodec decoder!
  useEffect(() => {
    if (deferWebglForIntro) {
      stageAvatarReadyRef.current = false;
      setStageAvatarReady(false);
      return;
    }
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    entryDispatchedRef.current = false;

    const mirrorMap: Partial<Record<SubjectId, 1 | -1>> = {};
    for (const a of GREAT_HALL_ARCHWAYS) {
      mirrorMap[a.subjectId] = getSpatialWorldMirrorX(a.subjectId, 'subtopics');
    }

    let lastHudSyncMs = 0;
    let lastDevGlbSyncMs = 0;
    let lastDevGlbVisual: string = 'original';
    let lastDevGlbFallback: string = 'none';
    let lastDevGlbStatus: string = 'idle';
    let lastDevGlbGesture: string = 'none';
    let lastAimedId: SubjectId | null = returningFromSubjectId;
    let lastReady = false;
    let lastBay: 0 | 1 | 2 | 3 = returningFromSubjectId
      ? getArchwayBySubjectId(returningFromSubjectId).bayIndex
      : 0;

    const handleFrame = (tel: GreatHallFrameTelemetry) => {
      if (tel.avatarReady !== stageAvatarReadyRef.current) {
        stageAvatarReadyRef.current = tel.avatarReady;
        setStageAvatarReady(tel.avatarReady);
      }
      if (rootRef.current) {
        rootRef.current.dataset.playerX = tel.wizardX.toFixed(2);
        rootRef.current.dataset.playerZ = tel.wizardZ.toFixed(2);
        rootRef.current.dataset.gazeYaw = tel.gazeYaw.toFixed(3);
        rootRef.current.dataset.gazePitch = tel.gazePitch.toFixed(3);
        rootRef.current.dataset.bodyYaw = tel.wizardBodyYaw.toFixed(3);
        rootRef.current.dataset.sprintBlend = tel.sprintBlend01.toFixed(2);
        rootRef.current.dataset.avatarReady = tel.avatarReady ? 'true' : 'false';
        rootRef.current.dataset.avatarV4 = tel.isV4Active ? 'true' : 'false';
        rootRef.current.dataset.live3dReturn = tel.live3DReturnActive ? 'true' : 'false';
        rootRef.current.dataset.returnAutowalk = tel.returnAutoWalkActive ? 'true' : 'false';
        rootRef.current.dataset.floorLevel = tel.floorLevel ?? 'main';
        rootRef.current.dataset.doorOpen = tel.entranceDoor?.open ? 'true' : 'false';
        rootRef.current.dataset.doorOpen01 = (tel.entranceDoor?.open01 ?? 0).toFixed(2);
        rootRef.current.dataset.doorNear = tel.entranceDoor?.near ? 'true' : 'false';
        rootRef.current.dataset.doorBusy = tel.entranceDoor?.busy ? 'true' : 'false';
        rootRef.current.dataset.seatedBench = tel.seatedBenchId ?? '';
        rootRef.current.dataset.nearestBench = tel.nearestBenchId ?? '';
        rootRef.current.dataset.wildlifeLoaded = tel.wildlifeLoaded ? 'true' : 'false';
        rootRef.current.dataset.wildlifeCount = String(tel.wildlifeCount ?? 0);
        rootRef.current.dataset.scoreboardCanRead = tel.scoreboard?.canRead ? 'true' : 'false';
        rootRef.current.dataset.scoreboardMounted = tel.scoreboard?.mounted ? 'true' : 'false';
        rootRef.current.dataset.southGateNear = tel.southGate?.near ? 'true' : 'false';
        rootRef.current.dataset.valleyRegion = tel.valleyRegion ?? '';
        rootRef.current.dataset.cottageDoorNear = tel.cottageDoor?.near ? 'true' : 'false';
        rootRef.current.dataset.villageInnDoorNear = tel.villageInnDoor?.near ? 'true' : 'false';
      }
      setCourtyardAmbienceLevel(
        tel.outdoorBlend01 ?? 0,
        tel.distToFountainM ?? 99,
        soundMutedRef.current,
        tel.distToBrookM ?? 99,
        tel.floorLevel === 'valley' &&
          (tel.valleyRegion === 'brook-cottage-interior' ||
            tel.valleyRegion === 'village-inn-interior')
          ? 1
          : 0
      );
      const nextCourtyard = tel.floorLevel === 'courtyard' || tel.floorLevel === 'valley';
      if (nextCourtyard !== inCourtyardRef.current) {
        inCourtyardRef.current = nextCourtyard;
        setInCourtyard(nextCourtyard);
      }
      const nextValleyRegion = tel.floorLevel === 'valley' ? (tel.valleyRegion ?? 'south-gate-lane') : null;
      if (nextValleyRegion !== valleyRegionRef.current) {
        valleyRegionRef.current = nextValleyRegion;
        setValleyRegion(nextValleyRegion);
      }
      if (tel.cottageDoor) {
        const prevCottage = cottageDoorUiRef.current;
        const cd = tel.cottageDoor;
        if (
          prevCottage.near !== cd.near ||
          prevCottage.side !== cd.side ||
          prevCottage.open !== cd.open
        ) {
          const nextCottage = {
            near: cd.near,
            side: cd.side,
            open: cd.open,
          };
          cottageDoorUiRef.current = nextCottage;
          setCottageDoorUi(nextCottage);
        }
      } else if (cottageDoorUiRef.current.near) {
        const cleared = { near: false, side: 'outside' as const, open: false };
        cottageDoorUiRef.current = cleared;
        setCottageDoorUi(cleared);
      }
      if (tel.villageInnDoor) {
        const prevInn = villageInnDoorUiRef.current;
        const vid = tel.villageInnDoor;
        if (
          prevInn.near !== vid.near ||
          prevInn.side !== vid.side ||
          prevInn.open !== vid.open
        ) {
          const nextInn = {
            near: vid.near,
            side: vid.side,
            open: vid.open,
          };
          villageInnDoorUiRef.current = nextInn;
          setVillageInnDoorUi(nextInn);
        }
      } else if (villageInnDoorUiRef.current.near) {
        const cleared = { near: false, side: 'outside' as const, open: false };
        villageInnDoorUiRef.current = cleared;
        setVillageInnDoorUi(cleared);
      }
      if (tel.entranceDoor) {
        const prev = entranceDoorUiRef.current;
        if (
          prev.near !== tel.entranceDoor.near ||
          prev.side !== tel.entranceDoor.side ||
          prev.open !== tel.entranceDoor.open ||
          prev.busy !== tel.entranceDoor.busy
        ) {
          const next = {
            near: tel.entranceDoor.near,
            side: tel.entranceDoor.side,
            open: tel.entranceDoor.open,
            busy: tel.entranceDoor.busy,
          };
          entranceDoorUiRef.current = next;
          setEntranceDoorUi(next);
        }
      }
      if (tel.scoreboard) {
        const nextCanRead = Boolean(tel.scoreboard.canRead);
        if (nextCanRead !== scoreboardCanReadRef.current) {
          scoreboardCanReadRef.current = nextCanRead;
          setScoreboardCanRead(nextCanRead);
          if (!nextCanRead) {
            setScoreboardModalOpen(false);
          }
        }
      }
      if (tel.keyPresentation) {
        const nextPres = Boolean(tel.keyPresentation.active);
        if (nextPres !== keyPresentationActiveRef.current) {
          keyPresentationActiveRef.current = nextPres;
          setKeyPresentationActive(nextPres);
        }
      }
      if (tel.southGate) {
        const prevGate = southGateUiRef.current;
        const sg = tel.southGate;
        if (
          prevGate.near !== sg.near ||
          prevGate.open !== sg.open ||
          prevGate.busy !== sg.busy ||
          prevGate.canUnlock !== sg.canUnlock ||
          prevGate.needsKey !== sg.needsKey
        ) {
          const nextGate = {
            near: sg.near,
            open: sg.open,
            busy: sg.busy,
            canUnlock: sg.canUnlock,
            needsKey: sg.needsKey,
          };
          southGateUiRef.current = nextGate;
          setSouthGateUi(nextGate);
        }
      }
      if (rootRef.current) {
        if (import.meta.env.DEV && devHallGlbTestActiveRef.current) {
          rootRef.current.dataset.hallGlbVisual = tel.devGlb?.activeVisual ?? 'original';
          rootRef.current.dataset.hallGlbFallback = tel.devGlb?.fallbackReason ?? 'none';
          rootRef.current.dataset.hallGlbGesture = tel.devGlb?.activeGesture ?? 'none';
          rootRef.current.dataset.hallGlbPace = tel.devGlb?.measuredPaceEnabled
            ? 'measured'
            : 'explorer';
          rootRef.current.dataset.hallGlbIsV4 = tel.devGlb?.isExplorerV4 ? 'true' : 'false';
          rootRef.current.dataset.hallGlbIsV3 = tel.devGlb?.isExplorerV3 ? 'true' : 'false';
          rootRef.current.dataset.hallGlbLegacyDraws = String(
            tel.devGlb?.legacyWizardDrawAttemptsInV4 ?? 0
          );
          rootRef.current.dataset.hallGlbHatClear = tel.devGlb?.hatClear ? 'true' : 'false';
          rootRef.current.dataset.hallGlbWideClear = tel.devGlb?.wideClear ? 'true' : 'false';
          rootRef.current.dataset.hallGlbFocus = tel.devGlb?.focusId ?? 'none';
        }
      }

      if (import.meta.env.DEV && devHallGlbTestActiveRef.current && tel.devGlb) {
        const nowDev = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const visualChanged = tel.devGlb.activeVisual !== lastDevGlbVisual;
        const fallbackChanged = (tel.devGlb.fallbackReason ?? 'none') !== lastDevGlbFallback;
        const statusChanged = tel.devGlb.status !== lastDevGlbStatus;
        const gestureChanged = (tel.devGlb.activeGesture ?? 'none') !== lastDevGlbGesture;
        if (
          visualChanged ||
          fallbackChanged ||
          statusChanged ||
          gestureChanged ||
          nowDev - lastDevGlbSyncMs > 120
        ) {
          lastDevGlbSyncMs = nowDev;
          lastDevGlbVisual = tel.devGlb.activeVisual;
          lastDevGlbFallback = tel.devGlb.fallbackReason ?? 'none';
          lastDevGlbStatus = tel.devGlb.status;
          lastDevGlbGesture = tel.devGlb.activeGesture ?? 'none';
          setDevGlbSnapshot({
            ...tel.devGlb,
            canTestGestures: { ...tel.devGlb.canTestGestures },
          });
        }
      }

      // 1. Stone / rug footsteps synced to Odysseus's left/right boot strikes:
      //    • Great Hall interior: cathedral stone echo
      //    • Brook Cottage & The Sun & Owl braided rugs: soft muffled wool footfalls (zero click, zero echo!)
      //    • Brook Cottage & Inn stone flagstones: warm intimate dry footsteps (`0.78`, zero cathedral reverb!)
      //    • Courtyard & Abbey Valley outdoors: crisp dry open-air footsteps
      if (
        tel.footstepSide &&
        (introStateRef.current === 'done' || introStateRef.current === 'dissolving') &&
        returnVideoStageRef.current !== 'playing'
      ) {
        if (
          tel.floorLevel === 'valley' &&
          (tel.valleySurface === 'cottage-rug' || tel.valleySurface === 'inn-rug')
        ) {
          soundscapeRef.current?.playSoftRugFootstep(
            tel.footstepSide,
            tel.strideAmplitude01,
            soundMutedRef.current
          );
        } else {
          const outdoorFootstep01 =
            tel.floorLevel === 'valley'
              ? tel.valleyRegion === 'brook-cottage-interior' ||
                tel.valleyRegion === 'village-inn-interior'
                ? 0.78
                : 1
              : tel.floorLevel === 'courtyard' &&
                  (tel.wizardZ >= 3.7 || Math.abs(tel.wizardX) > 12.2 || tel.wizardZ < -35.2)
                ? 1
                : tel.outdoorBlend01;
          soundscapeRef.current?.playStoneFootstep(
            tel.footstepSide,
            tel.strideAmplitude01,
            soundMutedRef.current,
            tel.sprintBlend01,
            outdoorFootstep01
          );
        }
      }

      // 2. Silky warm golden portal light bloom when gliding through an open Gothic portal
      if (thresholdFadeRef.current) {
        thresholdFadeRef.current.style.opacity = tel.crossingBloom01.toFixed(3);
      }
      if (returnPortalVeilRef.current) {
        if (returnVideoStageRef.current === 'playing') {
          returnPortalVeilRef.current.style.opacity = returnVideoFirstFrameReadyRef.current
            ? '0'
            : '1';
        } else if (returnVideoStageRef.current === 'dissolving') {
          returnPortalVeilRef.current.style.opacity = '0';
        } else {
          returnPortalVeilRef.current.style.opacity = (tel.returnPortalVeilAlpha01 ?? 0).toFixed(3);
        }
      }

      // 3. Dispatch room entry once Odysseus crosses the open Gothic portal threshold
      if (tel.completedEntrySubjectId && !entryDispatchedRef.current) {
        entryDispatchedRef.current = true;
        onEnterChamberRef.current(tel.completedEntrySubjectId);
        return;
      }

      // 4. Position 8 semantic accessible portal `<button>` hit targets in 3D screen space.
      // Per `0:55`, portals show PURE glowing cyan neon icons at rest; subject title reveals ONLY when aimed!
      const vw = mountEl.clientWidth || window.innerWidth;
      const vh = mountEl.clientHeight || window.innerHeight;
      const isNarrowMobile = vw <= 640;

      for (let i = 0; i < tel.portals.length; i++) {
        const p = tel.portals[i];
        const btn = portalButtonRefs.current[p.subjectId];
        if (!btn) continue;

        const withinRange = p.visible && p.distanceM <= (isNarrowMobile ? 30 : 44);
        const showPortal =
          withinRange &&
          !tel.crossingSubjectId &&
          introStateRef.current === 'done' &&
          returnVideoStageRef.current !== 'playing';

        if (!showPortal) {
          if (btn.style.opacity !== '0') {
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
          }
          continue;
        }

        const isAimed = p.focus01 > 0.56 || p.readyForScrollEntry;
        const clampedX = clampHall(
          p.sx,
          isNarrowMobile ? 104 : 134,
          vw - (isNarrowMobile ? 114 : 134)
        );
        const clampedY = clampHall(p.sy, 68, vh - 96);

        const nextTf = `translate3d(${Math.round(clampedX)}px, ${Math.round(clampedY)}px, 0) translate(-50%, -50%)`;
        const nextAimedStr = isAimed ? 'true' : 'false';
        const nextReadyStr = p.readyForScrollEntry ? 'true' : 'false';
        const revealAlpha = isAimed
          ? p.readyForScrollEntry
            ? 1
            : clampHall((p.focus01 - 0.52) / 0.24, 0, 1)
          : 0;

        btn.style.transform = nextTf;
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'none';
        btn.dataset.aimed = nextAimedStr;
        btn.dataset.scrollReady = nextReadyStr;

        const labelWrap = portalLabelWrapRefs.current[p.subjectId];
        if (labelWrap) {
          labelWrap.style.opacity = revealAlpha.toFixed(2);
          labelWrap.style.transform = `translateY(${((1 - revealAlpha) * 4).toFixed(1)}px)`;
        }
      }

      // 5. Imperative zero-rerender scroll wheel aria-valuenow sync + discrete aimed/bay HUD updates
      const nextWheelPct = Math.round(tel.aisleProgress01 * 100);
      if (nextWheelPct !== lastWheelPctRef.current) {
        lastWheelPctRef.current = nextWheelPct;
        wheelSliderRef.current?.setAttribute('aria-valuenow', String(nextWheelPct));
      }

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const nextAimedId = tel.aimed?.archway.subjectId ?? null;
      const nextReady = Boolean(tel.aimed?.readyForScrollEntry);
      const nearestBay = (
        tel.wizardZ > -17.8
          ? 0
          : tel.wizardZ > -28.6
            ? 1
            : tel.wizardZ > -39.4
              ? 2
              : 3
      ) as 0 | 1 | 2 | 3;

      if (
        nextAimedId !== lastAimedId ||
        nextReady !== lastReady ||
        nearestBay !== lastBay ||
        now - lastHudSyncMs > 160
      ) {
        lastHudSyncMs = now;
        if (nextAimedId !== lastAimedId) {
          lastAimedId = nextAimedId;
          setAimedSubjectId(nextAimedId);
        }
        if (nextReady !== lastReady) {
          lastReady = nextReady;
          setReadyForScrollEntry(nextReady);
        }
        if (nearestBay !== lastBay) {
          lastBay = nearestBay;
          setActiveBayIndex(nearestBay);
        }
      }

      const povHud = tel.cameraPovHud;
      if (povHud) {
        povActiveRef.current =
          Boolean(povHud.focusLabel) || povHud.isPanned || povHud.isOpticallyZoomed;
      }
    };

    let cancelled = false;
    let mountRaf1 = 0;
    let mountRaf2 = 0;
    let mountedHandle: GreatHallWebglStageHandle | null = null;

    const startStageMount = () => {
      if (cancelled) return;
      const handle = mountGreatHallWebglStage({
        container: mountEl,
        hallTextureUrls: GREAT_HALL_TEXTURE_URLS,
        chamberImageUrls: SUBJECT_WORLD_IMAGE_URLS,
        chamberMirrorX: mirrorMap,
        bundledV4ModelUrl: getActiveBuiltInOdysseusModelUrl(),
        returningFromSubjectId,
        initialOdieReturnMode: odieReturnMode === 'live-3d-vortex' ? 'live-3d-vortex' : null,
        onLive3DReturnComplete: () => {
          hudAwakeRef.current = true;
          setHudAwake(true);
          onOdieReturnCompleteRef.current?.();
        },
        reducedMotion,
        initialProgress: progressRef.current,
        onKeyPresentationComplete: () =>
          onAcknowledgeKeyPresentationRef.current
            ? onAcknowledgeKeyPresentationRef.current()
            : true,
        onSouthGateOpened: () =>
          onCommitSouthGateOpenRef.current
            ? onCommitSouthGateOpenRef.current()
            : true,
        onFrame: handleFrame,
        onContextLossChange: handleContextLossChange,
        onDoorSound: (opening) => {
          playEntranceDoorSound(opening, soundMutedRef.current);
        },
        onChairRelaxSound: (event) => {
          if (event === 'cushionSettle') {
            playLeatherCushionSettle(soundMutedRef.current);
          } else {
            playOdysseusContentedSigh(soundMutedRef.current);
          }
        },
        onSouthGateKeyFanfareStart: () => {
          cancelKeyFanfareAudioRef.current?.();
          if (keyFanfareBannerTimerRef.current) {
            window.clearTimeout(keyFanfareBannerTimerRef.current);
            keyFanfareBannerTimerRef.current = 0;
          }
          setKeyFanfareBannerVisible(true);
          cancelKeyFanfareAudioRef.current = playSouthGateKeyFanfare(soundMutedRef.current);
        },
        onSouthGateKeyFanfareCancel: () => {
          cancelKeyFanfareAudioRef.current?.();
          cancelKeyFanfareAudioRef.current = null;
        },
        onSouthGateAudioEvent: (ev) => {
          if (ev === 'cancelCreak') {
            cancelSouthGateCreakRef.current?.();
            cancelSouthGateCreakRef.current = null;
          } else if (ev === 'creakLeft' || ev === 'creakRight') {
            cancelSouthGateCreakRef.current?.();
            cancelSouthGateCreakRef.current = playSouthGateIronCreak(
              ev === 'creakLeft' ? 'left' : 'right',
              SOUTH_GATE_LEAF_SWING_DURATION_SEC,
              soundMutedRef.current
            );
          } else {
            playSouthGateLockSound(ev, soundMutedRef.current);
          }
        },
      });
      mountedHandle = handle;
      stageHandleRef.current = handle;
      handle.setAvatarBusy(
        introStateRef.current !== 'done' ||
          returnVideoStageRef.current === 'playing' ||
          avatarCoverVisibleRef.current
      );
    };

    if (fireTvProfile.isFireTv) {
      // Yield 2 paint frames on Fire TV so <OdysseusAvatarCover> paints immediately
      // after the intro film dissolves instead of freezing on a black frame during WebGL init!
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
      stopCourtyardAmbience();
      stageHandleRef.current = null;
      mountedHandle?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageRemountKey, deferWebglForIntro]);

  useEffect(() => {
    stageHandleRef.current?.syncProgressState(progress, scoreboardSelectedSubjectId);
  }, [progress, scoreboardSelectedSubjectId]);

  const handleToggleEntranceDoor = useCallback(() => {
    if (avatarCoverVisibleRef.current || !stageHandleRef.current) return;
    unlockHallSoundscape();
    stageHandleRef.current.toggleEntranceDoor();
  }, [unlockHallSoundscape]);

  const handleToggleCottageDoor = useCallback(() => {
    if (avatarCoverVisibleRef.current || !stageHandleRef.current) return;
    unlockHallSoundscape();
    stageHandleRef.current.toggleCottageDoor();
  }, [unlockHallSoundscape]);

  const handleToggleVillageInnDoor = useCallback(() => {
    if (avatarCoverVisibleRef.current || !stageHandleRef.current) return;
    unlockHallSoundscape();
    stageHandleRef.current.toggleVillageInnDoor();
  }, [unlockHallSoundscape]);

  const handleUnlockSouthGate = useCallback(() => {
    if (avatarCoverVisibleRef.current || !stageHandleRef.current) return;
    unlockHallSoundscape();
    stageHandleRef.current.startSouthGateUnlock();
  }, [unlockHallSoundscape]);

  const handleSkipKeyChoreography = useCallback(() => {
    stageHandleRef.current?.skipActiveKeyChoreography();
  }, []);

  const handleOpenScoreboard = useCallback(() => {
    if (!scoreboardCanReadRef.current) return;
    setScoreboardModalOpen(true);
  }, []);

  const handleCheatAction = useCallback(
    (mode: 'grant-key' | 'open-gate' | 'reset-gate') => {
      unlockHallSoundscape();
      if (mode === 'reset-gate' && stageHandleRef.current?.getState().floorLevel === 'valley') {
        stageHandleRef.current.warpToLocation('south-gate');
      }
      onApplySouthGateCheat?.(mode);
      if (mode === 'grant-key') {
        setCheatVaultOpen(false);
      }
    },
    [onApplySouthGateCheat, unlockHallSoundscape]
  );

  const handleCheatWarp = useCallback(
    (target: ExplorerCheatWarpTarget) => {
      unlockHallSoundscape();
      if (
        (target === 'valley-fork' ||
          target === 'stone-bridge' ||
          target === 'brook-cottage' ||
          target === 'abbeyford-green' ||
          target === 'village-inn' ||
          target === 'eagle-flight') &&
        progress.southGateOpen !== true
      ) {
        onApplySouthGateCheat?.('open-gate');
      }
      stageHandleRef.current?.warpToLocation(target);
      setCheatVaultOpen(false);
    },
    [onApplySouthGateCheat, progress.southGateOpen, unlockHallSoundscape]
  );

  const handleOdysseyWordmarkClick = useCallback(() => {
    const now = performance.now();
    const recent = brandTapTimestampsRef.current.filter((t) => now - t <= 2500);
    recent.push(now);
    brandTapTimestampsRef.current = recent;
    if (recent.length >= 5) {
      brandTapTimestampsRef.current = [];
      setCheatVaultOpen((prev) => !prev);
    }
  }, []);

  const handleEnterSubject = useCallback(
    (subjectId: SubjectId) => {
      if (entryDispatchedRef.current || avatarCoverVisibleRef.current) return;
      unlockHallSoundscape();
      soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || getFireTvProfile().isFireTv || !stageHandleRef.current) {
        entryDispatchedRef.current = true;
        onEnterChamberRef.current(subjectId);
        return;
      }
      stageHandleRef.current.enterArchway(subjectId);
    },
    [unlockHallSoundscape]
  );

  // Scroll-wheel thrust handler shared by desktop mousewheel/trackpad & mobile VirtualHapticScrollWheel
  const handleScrollThrust = useCallback(
    (
      thrustUnits: number,
      thrustOpts?: {
        sprintHeld?: boolean;
        isContinuousKey?: boolean;
        isTouchWheel?: boolean;
        isDesktopWheel?: boolean;
      }
    ) => {
      if (introStateRef.current !== 'done' && introStateRef.current !== 'dissolving') return;
      if (returnVideoStageRef.current === 'playing' || avatarCoverVisibleRef.current) return;
      wakeHud();
      unlockHallSoundscape();
      const prevCrossing = stageHandleRef.current?.getState().crossingSubjectId;
      stageHandleRef.current?.applyScrollThrust(thrustUnits, thrustOpts);
      const nextCrossing = stageHandleRef.current?.getState().crossingSubjectId;
      if (!prevCrossing && nextCrossing) {
        soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
      }
    },
    [unlockHallSoundscape, wakeHud]
  );

  const handleTouchWheelThrust = useCallback(
    (thrustUnits: number) => {
      handleScrollThrust(thrustUnits, { isTouchWheel: true });
    },
    [handleScrollThrust]
  );

  const handleMobileStickMove = useCallback(
    (moveRight: number, moveForward: number, dtSec: number, sprintHeld: boolean) => {
      if (
        (introStateRef.current !== 'done' && introStateRef.current !== 'dissolving') ||
        returnVideoStageRef.current === 'playing' ||
        avatarCoverVisibleRef.current
      ) {
        return;
      }
      if (Math.hypot(moveRight, moveForward) > 0.02) {
        wakeHud();
        unlockHallSoundscape();
      }
      stageHandleRef.current?.applyStickMove(moveRight, moveForward, dtSec, sprintHeld);
    },
    [unlockHallSoundscape, wakeHud]
  );

  // Native non-passive wheel listener supporting both notched desktop mice & trackpads without page bounce
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let lastWheelMs = -Infinity;
    let prevAbsPx = 0;
    let peakAbsPx = 0;
    let decayingTailCount = 0;
    let lastSign = 0;

    const onNativeWheel = (e: WheelEvent) => {
      if (introStateRef.current !== 'done' && introStateRef.current !== 'dissolving') return;
      if (returnVideoStageRef.current === 'playing' || avatarCoverVisibleRef.current) return;
      if ((e.target as HTMLElement | null)?.closest('[data-hall-hud="true"], header, footer, aside')) {
        return;
      }
      e.preventDefault();

      // Trackpad pinch (`ctrlKey` on browsers) OR `Ctrl/Alt + Mouse Wheel` -> continuous POV zoom!
      if (e.ctrlKey || e.altKey) {
        const modeScale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 180 : 1;
        const rawDelta = e.deltaY * modeScale;
        if (Math.abs(rawDelta) < 0.05) return;
        wakeHud();
        unlockHallSoundscape();
        const isTrackpadPinch = e.ctrlKey && e.deltaMode === 0 && Math.abs(e.deltaY) < 48;
        const zoomDelta = clampHall(
          isTrackpadPinch ? -rawDelta * 0.012 : -rawDelta * 0.0028,
          -0.36,
          0.36
        );
        stageHandleRef.current?.applyZoomDelta(zoomDelta);
        return;
      }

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

      if (absPx < 52 && decayingTailCount >= 2 && absPx < peakAbsPx * 0.55) {
        return;
      }

      const normalized = clampHall(forwardPx / 118, -1.5, 1.5);
      handleScrollThrust(normalized, { sprintHeld: e.shiftKey, isDesktopWheel: true });
    };

    // Prevent native Safari page-zoom gesture so 2-finger pinch drives our 3D camera exclusively
    const onSafariGesture = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest('[data-hall-hud="true"], header, footer, aside')) {
        return;
      }
      e.preventDefault();
    };

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    el.addEventListener('gesturestart', onSafariGesture, { passive: false });
    el.addEventListener('gesturechange', onSafariGesture, { passive: false });
    return () => {
      el.removeEventListener('wheel', onNativeWheel);
      el.removeEventListener('gesturestart', onSafariGesture);
      el.removeEventListener('gesturechange', onSafariGesture);
    };
  }, [handleScrollThrust, unlockHallSoundscape, wakeHud]);

  // Pointer drag (1-finger / left-click 360° orbit, right/middle-click Free Pan,
  // 2-finger pinch POV zoom + 2-finger pan, clean Tap-to-Focus inspection, + desktop cursor turning!)
  const dragRef = useRef<{
    pointerId: number | null;
    mode: 'orbit' | 'pan';
    startX: number;
    startY: number;
    startMs: number;
    lastX: number;
    lastY: number;
    maxMovePx: number;
    moved: boolean;
    hadMultiTouch: boolean;
  }>({
    pointerId: null,
    mode: 'orbit',
    startX: 0,
    startY: 0,
    startMs: 0,
    lastX: 0,
    lastY: 0,
    maxMovePx: 0,
    moved: false,
    hadMultiTouch: false,
  });

  const activeTouchPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStateRef = useRef<{
    active: boolean;
    lastDist: number;
    lastMidX: number;
    lastMidY: number;
  }>({ active: false, lastDist: 0, lastMidX: 0, lastMidY: 0 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (returnVideoStageRef.current === 'playing') {
      unlockHallSoundscape();
      revealReturnSkipTemporarily();
      return;
    }
    if (introStateRef.current === 'playing') {
      unlockHallSoundscape();
      revealSkipControlTemporarily();
      return;
    }
    if (introStateRef.current === 'curtain') return;
    unlockHallSoundscape();
    if ((e.target as HTMLElement).closest('[data-hall-hud="true"], header, footer, aside, button')) {
      stageHandleRef.current?.setCursorSteer(null, null);
      return;
    }
    if (introStateRef.current === 'dissolving') return;
    wakeHud();
    stageHandleRef.current?.cancelReturnAutoWalk();
    stageHandleRef.current?.setCursorSteer(null, null);

    if (e.pointerType === 'touch') {
      const touches = activeTouchPointersRef.current;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 1) {
        dragRef.current = {
          pointerId: e.pointerId,
          mode: 'orbit',
          startX: e.clientX,
          startY: e.clientY,
          startMs: typeof performance !== 'undefined' ? performance.now() : Date.now(),
          lastX: e.clientX,
          lastY: e.clientY,
          maxMovePx: 0,
          moved: false,
          hadMultiTouch: false,
        };
        pinchStateRef.current.active = false;
      } else if (touches.size >= 2) {
        const pts = Array.from(touches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        pinchStateRef.current = {
          active: true,
          lastDist: dist,
          lastMidX: (pts[0].x + pts[1].x) * 0.5,
          lastMidY: (pts[0].y + pts[1].y) * 0.5,
        };
        dragRef.current.hadMultiTouch = true;
        dragRef.current.moved = true;
      }
      return;
    }

    const mode: 'orbit' | 'pan' = e.button === 2 || e.button === 1 ? 'pan' : 'orbit';
    dragRef.current = {
      pointerId: e.pointerId,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startMs: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      lastX: e.clientX,
      lastY: e.clientY,
      maxMovePx: 0,
      moved: false,
      hadMultiTouch: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (returnVideoStageRef.current === 'playing') {
      revealReturnSkipTemporarily();
      return;
    }
    if (introStateRef.current === 'playing') {
      revealSkipControlTemporarily();
      return;
    }
    if (introStateRef.current === 'curtain' || introStateRef.current === 'dissolving') return;

    // 2-finger mobile touch pinch-zoom + 2-finger free camera pan
    if (e.pointerType === 'touch' && activeTouchPointersRef.current.has(e.pointerId)) {
      const touches = activeTouchPointersRef.current;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size >= 2) {
        const pts = Array.from(touches.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) * 0.5;
        const midY = (pts[0].y + pts[1].y) * 0.5;
        const ps = pinchStateRef.current;
        if (ps.active) {
          const vw = Math.max(320, window.innerWidth);
          const vh = Math.max(320, window.innerHeight);
          const distDelta = Math.abs(dist - ps.lastDist);
          if (ps.lastDist > 8 && dist > 8 && distDelta > 0.55) {
            const zoomDelta = clampHall(Math.log(dist / ps.lastDist) * 1.48, -0.36, 0.36);
            stageHandleRef.current?.applyZoomDelta(zoomDelta);
          }
          const midDx = midX - ps.lastMidX;
          const midDy = midY - ps.lastMidY;
          const midShift = Math.hypot(midDx, midDy);
          // Only trigger free-pan when two fingers intentionally drag together, NOT from tiny midpoint jitter while pinch-zooming
          if (midShift > Math.max(1.6, distDelta * 0.55)) {
            stageHandleRef.current?.applyPanDelta(midDx / vw, midDy / vh);
          }
        }
        pinchStateRef.current = {
          active: true,
          lastDist: dist,
          lastMidX: midX,
          lastMidY: midY,
        };
        dragRef.current.hadMultiTouch = true;
        dragRef.current.moved = true;
        wakeHud();
        return;
      }
    }

    const d = dragRef.current;
    if (d.pointerId !== e.pointerId) {
      if (e.pointerType === 'mouse') {
        if (!hudAwakeRef.current) {
          const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
          const guard = quietHandoffGuardRef.current;
          if (nowMs < guard.graceUntilMs) {
            return;
          }
          if (guard.anchorX === null || guard.anchorY === null) {
            guard.anchorX = e.clientX;
            guard.anchorY = e.clientY;
            return;
          }
          if (Math.hypot(e.clientX - guard.anchorX, e.clientY - guard.anchorY) <= 24) {
            return;
          }
          wakeHud();
        }
        const targetEl = e.target as HTMLElement | null;
        if (targetEl?.closest('[data-hall-hud="true"], header, footer, aside, button')) {
          stageHandleRef.current?.setCursorSteer(null, null);
          return;
        }
        const vw = Math.max(1, window.innerWidth);
        const vh = Math.max(1, window.innerHeight);
        const normX = (e.clientX / vw) * 2 - 1;
        const normY = (e.clientY / vh) * 2 - 1;
        const absX = Math.abs(normX);
        const absY = Math.abs(normY);
        const shapedX =
          absX <= 0.42
            ? 0
            : Math.sign(normX) * (0.105 + ((absX - 0.42) / 0.58) * 0.62);
        const shapedY =
          absY <= 0.34
            ? 0
            : Math.sign(normY) * (0.04 + ((absY - 0.34) / 0.66) * 0.96);
        stageHandleRef.current?.setCursorSteer(shapedX, shapedY);
        stageHandleRef.current?.setParallax(normX * 0.22, -normY * 0.16);
      }
      return;
    }

    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    const totalFromStart = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    if (totalFromStart > d.maxMovePx) {
      d.maxMovePx = totalFromStart;
    }
    if (Math.hypot(dx, dy) > 2 || totalFromStart > 5) {
      d.moved = true;
      wakeHud();
    }

    const vw = Math.max(320, window.innerWidth);
    const vh = Math.max(480, window.innerHeight);
    if (d.mode === 'pan') {
      stageHandleRef.current?.applyPanDelta(dx / vw, dy / vh);
    } else {
      const dYaw = -(dx / vw) * 3.1;
      const dPitch = -(dy / vh) * 2.1;
      stageHandleRef.current?.applyLookDelta(dYaw, dPitch);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const isCancel = e.type === 'pointercancel';

    if (e.pointerType === 'touch') {
      const touches = activeTouchPointersRef.current;
      touches.delete(e.pointerId);
      if (touches.size >= 2) {
        const pts = Array.from(touches.values());
        pinchStateRef.current = {
          active: true,
          lastDist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
          lastMidX: (pts[0].x + pts[1].x) * 0.5,
          lastMidY: (pts[0].y + pts[1].y) * 0.5,
        };
        return;
      }
      if (touches.size === 1) {
        // Re-anchor smoothly to the remaining finger with zero camera jump
        pinchStateRef.current.active = false;
        const [remId, remPt] = Array.from(touches.entries())[0];
        dragRef.current.pointerId = remId;
        dragRef.current.lastX = remPt.x;
        dragRef.current.lastY = remPt.y;
        dragRef.current.hadMultiTouch = true;
        dragRef.current.moved = true;
        return;
      }
      pinchStateRef.current.active = false;
    }

    const d = dragRef.current;
    if (d.pointerId === e.pointerId) {
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsedMs = nowMs - d.startMs;
      const isCleanTap =
        !isCancel &&
        d.mode === 'orbit' &&
        !d.hadMultiTouch &&
        d.maxMovePx < 9 &&
        elapsedMs < 340 &&
        introStateRef.current === 'done' &&
        returnVideoStageRef.current !== 'playing' &&
        !avatarCoverVisibleRef.current;
      dragRef.current.pointerId = null;
      if (isCleanTap) {
        stageHandleRef.current?.tapInspectAtClientPoint(e.clientX, e.clientY);
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if (introStateRef.current !== 'done') return;
    if ((e.target as HTMLElement | null)?.closest('[data-hall-hud="true"], header, footer, aside, button')) {
      return;
    }
    e.preventDefault();
  };

  const handlePointerLeave = () => {
    stageHandleRef.current?.setCursorSteer(null, null);
  };

  // Handheld phone tilt parallax
  useEffect(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (typeof e.gamma !== 'number' || typeof e.beta !== 'number') return;
      if (baseGamma === null) baseGamma = e.gamma;
      if (baseBeta === null) baseBeta = e.beta;
      const gx = clampHall((e.gamma - baseGamma) / 22, -1, 1);
      const gy = clampHall((e.beta - baseBeta) / 22, -1, 1);
      stageHandleRef.current?.setParallax(gx, -gy);
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, []);

  // Smooth Tears of the Kingdom held-key loop (`WASD`/Arrows + `Shift` sprint + `Q`/`E`/`PageUp`/`PageDown` vertical look)
  useEffect(() => {
    const keysDown = new Set<string>();
    let keyRafId = 0;
    let lastKeyMs = 0;
    let lastSentSprintHeld = false;

    const stepHeldKeys = (nowMs: number) => {
      const dt = lastKeyMs > 0 ? Math.min(0.1, (nowMs - lastKeyMs) / 1000) : 0.016;
      lastKeyMs = nowMs;

      if (
        (introStateRef.current === 'done' || introStateRef.current === 'dissolving') &&
        !avatarCoverVisibleRef.current
      ) {
        const stickX = (keysDown.has('KeyD') ? 1 : 0) - (keysDown.has('KeyA') ? 1 : 0);
        const stickY =
          (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
          (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
        const turn =
          (keysDown.has('ArrowLeft') ? 1 : 0) - (keysDown.has('ArrowRight') ? 1 : 0);
        const pitch =
          (keysDown.has('KeyQ') || keysDown.has('PageUp') ? 1 : 0) -
          (keysDown.has('KeyE') || keysDown.has('PageDown') ? 1 : 0);
        const sprintHeld = keysDown.has('ShiftLeft') || keysDown.has('ShiftRight');

        const isV4 = Boolean(stageHandleRef.current?.isV4Active());
        if (stickX !== 0 || stickY !== 0) {
          unlockHallSoundscape();
          const mag = Math.hypot(stickX, stickY);
          const nx = mag > 1 ? stickX / mag : stickX;
          const ny = mag > 1 ? stickY / mag : stickY;
          if (isV4) {
            stageHandleRef.current?.setV4Drive(nx, ny, true, sprintHeld);
          } else {
            lastSentSprintHeld = sprintHeld;
            stageHandleRef.current?.applyStickMove(nx, ny, dt, sprintHeld);
          }
        } else {
          if (isV4) {
            stageHandleRef.current?.setV4Drive(0, 0, false, false);
          } else if (lastSentSprintHeld && !sprintHeld) {
            lastSentSprintHeld = false;
            stageHandleRef.current?.applyStickMove(0, 0, 0, false);
          }
        }
        if (turn !== 0 || pitch !== 0) {
          stageHandleRef.current?.setCursorSteer(null, null);
          stageHandleRef.current?.applyLookDelta(turn * dt * 2.25, pitch * dt * 1.65);
        }
      }

      if (keysDown.size > 0) {
        keyRafId = window.requestAnimationFrame(stepHeldKeys);
      } else {
        if (stageHandleRef.current?.isV4Active()) {
          stageHandleRef.current.setV4Drive(0, 0, false);
        }
        if (lastSentSprintHeld) {
          lastSentSprintHeld = false;
          stageHandleRef.current?.applyStickMove(0, 0, 0, false);
        }
        keyRafId = 0;
        lastKeyMs = 0;
      }
    };

    const clearKeys = () => {
      keysDown.clear();
      if (stageHandleRef.current?.isV4Active()) {
        stageHandleRef.current.setV4Drive(0, 0, false);
        stageHandleRef.current.resetV4Travel();
      }
      if (lastSentSprintHeld) {
        lastSentSprintHeld = false;
        stageHandleRef.current?.applyStickMove(0, 0, 0, false);
      }
      if (keyRafId) {
        window.cancelAnimationFrame(keyRafId);
        keyRafId = 0;
      }
      lastKeyMs = 0;
    };

    const keyPressAtMs = new Map<string, number>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (introStateRef.current === 'curtain') {
        if (isTvSelectKey(e.key) || e.key === ' ') {
          e.preventDefault();
          handleBeginOdyssey();
        }
        return;
      }
      if (returnVideoStageRef.current === 'playing') {
        if (isTvBackKey(e.key) || e.key === 'Escape') {
          e.preventDefault();
          beginReturnVideoDissolve(true);
        } else {
          revealReturnSkipTemporarily();
        }
        return;
      }
      if (introStateRef.current === 'playing') {
        if (isTvBackKey(e.key)) {
          e.preventDefault();
          finishIntro();
        } else {
          revealSkipControlTemporarily();
        }
        return;
      }
      if (avatarCoverVisibleRef.current) return;

      const moveCode = resolve3dMovementKeyCode(e.key, e.code);
      if (moveCode) {
        e.preventDefault();
        wakeHud();
        stageHandleRef.current?.cancelReturnAutoWalk();
        unlockHallSoundscape();
        if (!keysDown.has(moveCode)) {
          keyPressAtMs.set(moveCode, performance.now());
          if (
            getFireTvProfile().isFireTv &&
            (moveCode === 'ArrowLeft' || moveCode === 'ArrowRight')
          ) {
            stageHandleRef.current?.setCursorSteer(null, null);
            stageHandleRef.current?.applyLookDelta(
              moveCode === 'ArrowLeft' ? 0.34 : -0.34,
              0
            );
          }
        }
        keysDown.add(moveCode);
        if (!keyRafId) {
          lastKeyMs = performance.now();
          keyRafId = window.requestAnimationFrame(stepHeldKeys);
        }
        return;
      }

      if (e.key === 'h' || e.key === 'H') {
        wakeHud();
        setDockCollapsed((prev) => !prev);
      } else if (e.key === '=' || e.key === '+' || e.code === 'NumpadAdd') {
        e.preventDefault();
        wakeHud();
        stageHandleRef.current?.applyZoomDelta(0.2);
      } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        wakeHud();
        stageHandleRef.current?.applyZoomDelta(-0.2);
      } else if (e.key === '0') {
        e.preventDefault();
        wakeHud();
        stageHandleRef.current?.recenterCamera({ resetZoomToDefault: true });
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        wakeHud();
        stageHandleRef.current?.recenterCamera({ resetZoomToDefault: !povActiveRef.current });
      } else if (e.shiftKey && (e.key === 'K' || e.key === 'k')) {
        e.preventDefault();
        wakeHud();
        setCheatVaultOpen((prev) => !prev);
      } else if (e.key === 'Escape' && cheatVaultOpenRef.current) {
        e.preventDefault();
        setCheatVaultOpen(false);
      } else if (e.key === 'Escape' && povActiveRef.current) {
        e.preventDefault();
        stageHandleRef.current?.recenterCamera({ easeTelephotoToFirstPerson: true });
      } else if (e.key === 'e' || e.key === 'E') {
        if (scoreboardCanReadRef.current) {
          e.preventDefault();
          wakeHud();
          handleOpenScoreboard();
        } else if (southGateUiRef.current.canUnlock) {
          e.preventDefault();
          wakeHud();
          handleUnlockSouthGate();
        } else if (villageInnDoorUiRef.current.near) {
          e.preventDefault();
          wakeHud();
          handleToggleVillageInnDoor();
        } else if (cottageDoorUiRef.current.near) {
          e.preventDefault();
          wakeHud();
          handleToggleCottageDoor();
        } else if (entranceDoorUiRef.current.near) {
          e.preventDefault();
          wakeHud();
          handleToggleEntranceDoor();
        }
      } else if (isTvSelectKey(e.key)) {
        wakeHud();
        if (!(document.activeElement instanceof HTMLButtonElement)) {
          if (scoreboardCanReadRef.current) {
            e.preventDefault();
            handleOpenScoreboard();
          } else if (southGateUiRef.current.canUnlock) {
            e.preventDefault();
            handleUnlockSouthGate();
          } else if (villageInnDoorUiRef.current.near) {
            e.preventDefault();
            handleToggleVillageInnDoor();
          } else if (cottageDoorUiRef.current.near) {
            e.preventDefault();
            handleToggleCottageDoor();
          } else if (entranceDoorUiRef.current.near && !aimedSubjectIdRef.current) {
            e.preventDefault();
            handleToggleEntranceDoor();
          } else if (aimedSubjectIdRef.current) {
            e.preventDefault();
            handleEnterSubject(aimedSubjectIdRef.current);
          } else if (getFireTvProfile().isFireTv) {
            e.preventDefault();
            handleEnterSubject(focusedSubjectIdRef.current);
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const moveCode = resolve3dMovementKeyCode(e.key, e.code) ?? e.code;
      const startedAt = keyPressAtMs.get(moveCode);
      keyPressAtMs.delete(moveCode);
      keysDown.delete(moveCode);
      const stickX = (keysDown.has('KeyD') ? 1 : 0) - (keysDown.has('KeyA') ? 1 : 0);
      const stickY =
        (keysDown.has('KeyW') || keysDown.has('ArrowUp') ? 1 : 0) -
        (keysDown.has('KeyS') || keysDown.has('ArrowDown') ? 1 : 0);
      if (stageHandleRef.current?.isV4Active() && stickX === 0 && stickY === 0) {
        stageHandleRef.current.setV4Drive(0, 0, false);
      }
      if (
        getFireTvProfile().isFireTv &&
        stickX === 0 &&
        stickY === 0 &&
        (moveCode === 'ArrowUp' || moveCode === 'ArrowDown') &&
        startedAt !== undefined &&
        performance.now() - startedAt < 230
      ) {
        handleScrollThrust(moveCode === 'ArrowUp' ? 1.2 : -1.1, { isDesktopWheel: true });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);
    return () => {
      clearKeys();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, [
    beginReturnVideoDissolve,
    finishIntro,
    handleBeginOdyssey,
    handleEnterSubject,
    handleOpenScoreboard,
    handleScrollThrust,
    handleToggleCottageDoor,
    handleToggleEntranceDoor,
    handleToggleVillageInnDoor,
    handleUnlockSouthGate,
    revealReturnSkipTemporarily,
    revealSkipControlTemporarily,
    unlockHallSoundscape,
    wakeHud,
  ]);

  // Amazon Luna, Xbox & Fire TV Dual-Stick Gamepad Support (frame-synced rAF when connected, idle poll otherwise)
  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return;
    }
    let tracker = createOdysseyGamepadTracker();
    let rafId = 0;
    let lastMs = performance.now();
    let cancelled = false;

    const stepGamepad = (nowMs: number) => {
      if (cancelled) return;
      const dt = Math.min(0.08, Math.max(0.008, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      const sample = sampleOdysseyGamepad(navigator.getGamepads?.(), tracker);
      tracker = sample.tracker;

      if (!sample.connected) {
        rafId = 0;
        return;
      }

      if (introStateRef.current === 'curtain') {
        if (sample.justPressed.a || sample.justPressed.start) {
          handleBeginOdyssey();
        }
      } else if (returnVideoStageRef.current === 'playing') {
        if (sample.justPressed.b) {
          beginReturnVideoDissolve(true);
        } else if (sample.justPressed.a || sample.justPressed.start) {
          revealReturnSkipTemporarily();
        }
      } else if (introStateRef.current === 'playing') {
        if (sample.justPressed.b) {
          finishIntro();
        } else if (sample.justPressed.a || sample.justPressed.start) {
          revealSkipControlTemporarily();
        }
      } else if (!avatarCoverVisibleRef.current) {
        if (sample.justPressed.y || sample.justPressed.start) {
          wakeHud();
          setDockCollapsed((prev) => !prev);
        }
        const isV4Pad = Boolean(stageHandleRef.current?.isV4Active());
        if (Math.hypot(sample.moveRight, sample.moveForward) > 0.01) {
          wakeHud();
          unlockHallSoundscape();
          if (isV4Pad) {
            stageHandleRef.current?.setV4Drive(
              sample.moveRight,
              sample.moveForward,
              true,
              sample.sprintHeld
            );
          } else {
            const prevCrossing = stageHandleRef.current?.getState().crossingSubjectId;
            stageHandleRef.current?.applyStickMove(
              sample.moveRight,
              sample.moveForward,
              dt,
              sample.sprintHeld
            );
            const nextCrossing = stageHandleRef.current?.getState().crossingSubjectId;
            if (!prevCrossing && nextCrossing) {
              soundscapeRef.current?.playArchwayThresholdChime(soundMutedRef.current);
            }
          }
        } else if (isV4Pad) {
          stageHandleRef.current?.setV4Drive(0, 0, false);
        }
        if (Math.hypot(sample.lookRight, sample.lookUp) > 0.01) {
          wakeHud();
          stageHandleRef.current?.setCursorSteer(null, null);
          stageHandleRef.current?.applyLookDelta(
            -sample.lookRight * 2.35 * dt,
            sample.lookUp * 1.65 * dt
          );
        }
        if (sample.justPressed.a) {
          if (villageInnDoorUiRef.current.near) {
            wakeHud();
            handleToggleVillageInnDoor();
          } else if (cottageDoorUiRef.current.near) {
            wakeHud();
            handleToggleCottageDoor();
          } else if (aimedSubjectIdRef.current) {
            wakeHud();
            handleEnterSubject(aimedSubjectIdRef.current);
          }
        }
      }

      rafId = window.requestAnimationFrame(stepGamepad);
    };

    const startGamepadIfConnected = () => {
      if (cancelled || rafId) return;
      const pads = navigator.getGamepads?.();
      const hasConnected = Array.from(pads ?? []).some((p) => Boolean(p && p.connected !== false));
      if (hasConnected) {
        lastMs = performance.now();
        rafId = window.requestAnimationFrame(stepGamepad);
      }
    };

    startGamepadIfConnected();
    window.addEventListener('gamepadconnected', startGamepadIfConnected);

    return () => {
      cancelled = true;
      window.removeEventListener('gamepadconnected', startGamepadIfConnected);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [
    beginReturnVideoDissolve,
    finishIntro,
    handleBeginOdyssey,
    handleEnterSubject,
    handleToggleCottageDoor,
    handleToggleVillageInnDoor,
    revealReturnSkipTemporarily,
    revealSkipControlTemporarily,
    unlockHallSoundscape,
    wakeHud,
  ]);

  // Exact `0:55` 4-Bay Pairing Order (`Big History & Biology`, `Chemistry & Physics`, `EE & CE`, `CS & Math`)
  const bayPairs = useMemo(
    () => [
      { bayIndex: 0 as const, label: 'Bay I', leftId: 'bighistory' as SubjectId, rightId: 'biology' as SubjectId },
      { bayIndex: 1 as const, label: 'Bay II', leftId: 'chemistry' as SubjectId, rightId: 'physics' as SubjectId },
      { bayIndex: 2 as const, label: 'Bay III', leftId: 'ee' as SubjectId, rightId: 'ce' as SubjectId },
      { bayIndex: 3 as const, label: 'Bay IV', leftId: 'cs' as SubjectId, rightId: 'math' as SubjectId },
    ],
    []
  );

  const focusedStats = useMemo(() => {
    if (aimedSubjectId) {
      return portalStats.find((s) => s.subjectId === aimedSubjectId) ?? portalStats[0];
    }
    const pair = bayPairs[activeBayIndex] ?? bayPairs[0];
    return portalStats.find((s) => s.subjectId === pair.leftId) ?? portalStats[0];
  }, [aimedSubjectId, activeBayIndex, bayPairs, portalStats]);
  focusedSubjectIdRef.current = focusedStats.subjectId;

  const handleJumpToBay = (bayIndex: 0 | 1 | 2 | 3) => {
    unlockHallSoundscape();
    stageHandleRef.current?.setCursorSteer(null, null);
    const pair = bayPairs[bayIndex];
    if (!pair) return;
    stageHandleRef.current?.aimAtArchway(pair.leftId);
  };

  const handleSelectDevHallGlbFile = useCallback((file: File) => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.loadDevHallGlbFile) return;
    void handle.loadDevHallGlbFile(file).then((snap) => {
      if (snap) {
        setDevGlbSnapshot(snap);
      }
    });
  }, []);

  const handleToggleDevHallGlbAb = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevHallGlbEnabled || !handle.getDevHallGlbSnapshot) return;
    const curr = handle.getDevHallGlbSnapshot();
    if (!curr || curr.status !== 'loaded') return;
    handle.setDevHallGlbEnabled(!curr.userEnabled);
    const next = handle.getDevHallGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleToggleDevHallGlbMeasuredPace = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevHallGlbMeasuredPace || !handle.getDevHallGlbSnapshot) return;
    const curr = handle.getDevHallGlbSnapshot();
    if (!curr || curr.status !== 'loaded') return;
    handle.setDevHallGlbMeasuredPace(!curr.measuredPaceEnabled);
    const next = handle.getDevHallGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleSetDevHallGlbScale = useCallback((scale: number) => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    if (!handle?.setDevHallGlbUniformScale || !handle.getDevHallGlbSnapshot) return;
    handle.setDevHallGlbUniformScale(scale);
    const next = handle.getDevHallGlbSnapshot();
    if (next) setDevGlbSnapshot(next);
  }, []);

  const handleTriggerDevHallGlbGesture = useCallback((gesture: Gesture) => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.triggerDevHallGlbGesture?.(gesture);
  }, []);

  const handleTriggerDevHallReviewAction = useCallback((action: ReviewAction) => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.triggerReviewAction(action);
  }, []);

  const handleCancelDevHallReviewAction = useCallback(() => {
    if (!import.meta.env.DEV) return;
    stageHandleRef.current?.cancelReviewAction();
  }, []);

  const handleRestoreDevHallOriginal = useCallback(() => {
    if (!import.meta.env.DEV) return;
    const handle = stageHandleRef.current;
    handle?.restoreDevHallOriginalWizard?.();
    setDevGlbSnapshot(handle?.getDevHallGlbSnapshot?.() ?? null);
  }, []);

  const handleExitDevHallGlbTest = useCallback(() => {
    if (!import.meta.env.DEV) return;
    exitDevGlbSession();
    stageHandleRef.current?.restoreDevHallOriginalWizard?.();
    setDevGlbSnapshot(null);
    setDevHallGlbTestActive(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('hallGlbTest');
      url.hash = '#/';
      window.history.replaceState(null, '', url.toString());
    }
  }, []);

  const showInteractiveHud =
    (introState === 'done' || introState === 'dissolving') &&
    returnVideoStage !== 'playing';
  const hudVisible =
    introState === 'done' && returnVideoStage !== 'playing' && hudAwake;

  return (
    <div
      ref={rootRef}
      data-testid="great-hall-view"
      data-hall-stage={introState}
      data-intro-state={introState}
      data-return-mode={odieReturnMode ?? 'none'}
      data-return-video-stage={returnVideoStage}
      data-return-video-ready={returnVideoFirstFrameReady ? 'true' : 'false'}
      data-hud-awake={hudAwake ? 'true' : 'false'}
      data-active-bay={activeBayIndex}
      data-aimed-subject={aimedSubjectId ?? 'none'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerLeave}
      onContextMenu={handleContextMenu}
      className="relative h-dvh w-full select-none overflow-hidden bg-[#18130E] text-[#F8F3E8] touch-none"
    >
      {/* Isolated WebGL Canvas Container (zero React children inside; zero backdrop-filter above) */}
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />

      {/* Semantic Accessible 3D-Projected Portal Targets:
          Pure glowing 3D cyan icons at rest like `0:55`, smoothly revealing unboxed title ONLY when aimed/hovered/focused! */}
      <main
        id="main-content"
        aria-label="The Great Hall of Odysseus — Eight Subject Chambers"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {portalStats.map((item) => (
          <button
            key={item.subjectId}
            ref={(el) => {
              portalButtonRefs.current[item.subjectId] = el;
              if (el && !el.dataset.portalInit) {
                el.dataset.portalInit = '1';
                el.style.left = '0px';
                el.style.top = '0px';
                el.style.opacity = '0';
                el.style.pointerEvents = 'none';
                el.style.willChange = 'transform, opacity';
              }
            }}
            type="button"
            data-hall-hud="true"
            data-testid={`hall-archway-${item.subjectId}`}
            data-aimed="false"
            data-scroll-ready="false"
            onClick={() => handleEnterSubject(item.subjectId)}
            aria-label={`Enter ${item.name} chamber (${item.spec.chamberTitle}): ${item.topicCount} topics, ${item.lessonCount} labs`}
            className="group absolute flex min-h-[64px] min-w-[92px] flex-col items-center justify-end px-2 py-1 text-center focus-visible:outline-none sm:min-h-[82px] sm:min-w-[148px]"
          >
            <span
              ref={(el) => {
                portalLabelWrapRefs.current[item.subjectId] = el;
              }}
              style={{ opacity: 0, transition: 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              className="pointer-events-none mt-8 flex max-w-[196px] flex-col items-center rounded-xl border border-[#F3C979]/45 bg-[#0E0B08]/92 px-3 py-1.5 shadow-[0_12px_28px_rgba(0,0,0,0.78)] group-hover:!opacity-100 group-focus-visible:!opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-[#F3C979] sm:max-w-[244px]"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="whitespace-nowrap font-display text-[12.5px] font-bold tracking-wide text-[#FBF6EA] sm:text-[14.5px]">
                  {item.name}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 shrink-0 text-[#F3C979]"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-0.5 block truncate font-mono text-[10.5px] text-[#C8BFA8] tabular-nums">
                {item.topicCount} topics · {item.lessonCount} labs
              </span>
            </span>
          </button>
        ))}
      </main>

      {/* Clean 3-Zone Top Bar Contract (Held at 0 opacity on quiet film match-cut until player takes control!) */}
      {showInteractiveHud && (
        <header
          data-hall-hud="true"
          aria-hidden={!hudVisible}
          style={{
            opacity: hudVisible ? 1 : 0,
            transition: 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: hudVisible ? undefined : 'none',
          }}
          className={`pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-safe-x pt-safe tv-safe-x sm:gap-8 ${
            isMobileLandscape ? 'py-1' : ''
          }`}
        >
          {/* Zone 1: Single-element Brand Wordmark (5 rapid taps/clicks toggles Explorer Cheat Vault) */}
          <a
            href="#/"
            tabIndex={hudVisible ? 0 : -1}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.preventDefault();
              handleOdysseyWordmarkClick();
              if (brandTapTimestampsRef.current.length <= 1 && !inCourtyardRef.current) {
                handleJumpToBay(0);
              }
            }}
            className={`${hudVisible ? 'pointer-events-auto' : 'pointer-events-none'} py-1.5 font-display text-base font-bold tracking-tight whitespace-nowrap text-[#FBF6EA] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] shrink-0 sm:py-2 sm:text-lg focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none`}
          >
            Odyssey
          </a>

          {/* Zone 2: 4 Clean Single-Line Architectural Bay Links (`0:55` Order — hidden in short phone landscape to keep sky unobstructed) */}
          {!isMobileLandscape && (
            <nav
              aria-label="Great Hall Bays"
              className={`${hudVisible ? 'pointer-events-auto' : 'pointer-events-none'} hidden items-center gap-6 rounded-xl border border-white/10 bg-[#110D0A]/88 px-4 py-1.5 text-xs font-medium text-[#D6CEC0] md:flex`}
            >
              {bayPairs.map((bp) => {
                const isCurrent = activeBayIndex === bp.bayIndex;
                const leftName = getSubjectById(bp.leftId)?.shortName ?? '';
                const rightName = getSubjectById(bp.rightId)?.shortName ?? '';
                return (
                  <button
                    key={bp.bayIndex}
                    type="button"
                    tabIndex={hudVisible ? 0 : -1}
                    onClick={() => handleJumpToBay(bp.bayIndex)}
                    className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#FBF6EA] hover:underline focus-visible:outline-none ${
                      isCurrent
                        ? 'font-semibold text-[#F3C979] underline decoration-[#F3C979]/70 underline-offset-4'
                        : 'text-[#C8BFAEE6]'
                    }`}
                  >
                    {leftName} &amp; {rightName}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: Graphics Quality & Audio Toggle Actions */}
          <div className={`${hudVisible ? 'pointer-events-auto' : 'pointer-events-none'} flex items-center gap-2 py-0.5 shrink-0 sm:py-1.5`}>
            <GraphicsQualityControl
              tabIndex={hudVisible ? 0 : -1}
              className="min-h-[38px] min-w-[38px] rounded-xl bg-[#110D0A]/88 shadow-[0_8px_20px_rgba(0,0,0,0.6)] sm:min-h-[40px] sm:min-w-[40px]"
            />
            <FlightSoundToggle
              muted={soundMuted}
              onToggle={onToggleSound}
              tone="dark"
              className="min-h-[38px] min-w-[38px] rounded-xl bg-[#110D0A]/88 shadow-[0_8px_20px_rgba(0,0,0,0.6)] sm:min-h-[40px] sm:min-w-[40px]"
            />
          </div>
        </header>
      )}

      {/* Celebratory Gilded Crest Banner when Odysseus Receives the South Gate Key */}
      {/* Anchored compactly in the top header band so it NEVER blocks Odysseus's head or the Key presentation on mobile landscape! */}
      {showInteractiveHud && (
        <div
          data-testid="south-gate-key-fanfare-banner"
          aria-live="polite"
          aria-hidden={!keyFanfareBannerVisible}
          style={{
            opacity: keyFanfareBannerVisible ? 1 : 0,
            transform: keyFanfareBannerVisible ? 'translateY(0px) scale(1)' : 'translateY(-10px) scale(0.97)',
            transition: 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="pointer-events-none absolute inset-x-0 top-2.5 z-45 flex justify-center px-24 sm:top-3.5 sm:px-28"
        >
          <div className="relative flex max-w-[min(460px,100%)] items-center gap-2.5 rounded-full border border-[#F3C979]/75 bg-gradient-to-b from-[#271C10]/94 via-[#19120B]/92 to-[#120D08]/94 px-3.5 py-1.5 text-[#FBF6EA] shadow-[0_10px_32px_rgba(243,201,121,0.34),0_8px_20px_rgba(0,0,0,0.82)] backdrop-blur-md sm:gap-3 sm:rounded-2xl sm:px-4 sm:py-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#F7D78A]/80 bg-[radial-gradient(circle_at_35%_30%,#FCE39E_0%,#B7822E_65%,#5E3C12_100%)] shadow-[0_0_18px_rgba(247,215,138,0.65)] sm:h-9 sm:w-9">
              <KeyRound className="h-3.5 w-3.5 text-[#1A1208] sm:h-4 sm:w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[9px] font-bold tracking-[0.16em] text-[#F3C979] uppercase sm:text-[10px]">
                <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#FCE39E]" aria-hidden="true" />
                <span className="truncate">South Gate Key Acquired</span>
                <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#FCE39E]" aria-hidden="true" />
              </div>
              <div className="hidden truncate text-[11px] text-[#E4D3B3] [@media(min-height:460px)]:block">
                Carry it to the South Abbey Vista Gate to unlock the Valley beyond.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Secret Explorer Cheat Vault (5 rapid taps on "Odyssey" logo or Shift+K) */}
      {showInteractiveHud && cheatVaultOpen && (
        <aside
          data-testid="explorer-cheat-vault"
          onPointerDown={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute top-14 left-3 z-50 w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[#F3C979]/40 bg-[#130E0A]/94 p-3.5 text-[#FBF6EA] shadow-[0_18px_44px_rgba(0,0,0,0.82)] backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
              <span className="font-display text-xs font-bold tracking-wide text-[#F3C979]">
                Explorer Test Vault
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCheatVaultOpen(false)}
              aria-label="Close Explorer Test Vault"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#C8BFAE] transition-colors hover:bg-white/10 hover:text-[#FBF6EA]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mb-2.5 flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] text-[#D6CEC0]">
            <span>
              Key: <strong className="text-[#F3C979]">{progress.keyEarned ? 'Carried' : 'Locked'}</strong>
            </span>
            <span>
              South Gate:{' '}
              <strong className={progress.southGateOpen ? 'text-emerald-300' : 'text-amber-300'}>
                {progress.southGateOpen ? 'Open' : 'Locked'}
              </strong>
            </span>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-1.5">
            <button
              type="button"
              data-testid="cheat-grant-key"
              onClick={() => handleCheatAction('grant-key')}
              className="flex min-h-[34px] items-center justify-between rounded-xl border border-[#F3C979]/45 bg-[#7B521D]/90 px-3 text-left text-xs font-semibold text-[#FFF8E8] transition-colors hover:bg-[#936324] active:scale-[0.99]"
            >
              <span>Grant South Gate Key (Play Scene)</span>
              <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="cheat-open-gate"
                onClick={() => handleCheatAction('open-gate')}
                className="min-h-[34px] rounded-xl border border-emerald-400/35 bg-[#124B42] px-2.5 text-xs font-semibold text-[#F2FFF9] transition-colors hover:bg-[#196357] active:scale-[0.99]"
              >
                Open South Gate
              </button>
              <button
                type="button"
                data-testid="cheat-reset-gate"
                onClick={() => handleCheatAction('reset-gate')}
                className="min-h-[34px] rounded-xl border border-white/15 bg-white/8 px-2.5 text-xs font-medium text-[#E5DEC9] transition-colors hover:bg-white/14 active:scale-[0.99]"
              >
                Re-Lock Gate
              </button>
            </div>
          </div>

          <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider text-[#B8AFA0] uppercase">
            <Compass className="h-3 w-3 text-[#F3C979]" aria-hidden="true" />
            <span>Quick Warp</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['scoreboard', 'Progress Ledger'],
                ['south-gate', 'South Gate'],
                ['valley-fork', 'Valley Signpost'],
                ['stone-bridge', 'Stone Bridge'],
                ['brook-cottage', 'Brook Cottage'],
                ['abbeyford-green', 'Abbeyford Green'],
                ['village-inn', 'The Sun & Owl'],
                ['eagle-flight', 'Eagle Flight'],
              ] as const
            ).map(([spotId, label]) => (
              <button
                key={spotId}
                type="button"
                data-testid={`cheat-warp-${spotId}`}
                onClick={() => handleCheatWarp(spotId)}
                className={`min-h-[32px] rounded-lg border px-2.5 text-xs font-medium transition-colors active:scale-[0.98] ${
                  spotId === 'eagle-flight'
                    ? 'border-[#F3C979]/45 bg-[#5C3D16]/75 text-[#FFF5DD] hover:border-[#F3C979]/80 hover:bg-[#7A511D]/90'
                    : 'border-white/12 bg-white/6 text-[#F5EFE0] hover:border-[#F3C979]/50 hover:bg-white/12'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Opt-in Development-Only Great Hall GLB Character Test Controls (Zero Production Footprint) */}
      {import.meta.env.DEV &&
        LazyGreatHallDevGlbPanel &&
        devHallGlbTestActive &&
        showInteractiveHud && (
          <Suspense fallback={null}>
            <LazyGreatHallDevGlbPanel
              stageLabel="Great Hall"
              snapshot={devGlbSnapshot}
              onSelectFile={handleSelectDevHallGlbFile}
              onToggleAb={handleToggleDevHallGlbAb}
              onToggleMeasuredPace={handleToggleDevHallGlbMeasuredPace}
              onSetUniformScale={handleSetDevHallGlbScale}
              onTriggerGesture={handleTriggerDevHallGlbGesture}
              onTriggerReviewAction={handleTriggerDevHallReviewAction}
              onCancelReviewAction={handleCancelDevHallReviewAction}
              onRestoreOriginal={handleRestoreDevHallOriginal}
              onExitTest={handleExitDevHallGlbTest}
            />
          </Suspense>
        )}

      {/* Portrait Mobile Rotate-to-Landscape Encouragement Banner */}
      <MobileLandscapePrompt
        variant="floating"
        hidden={!hudVisible || avatarCoverVisible}
      />

      {/* Horizontal (Landscape) Mobile Left-Thumb 360° Walking Stick */}
      {showLandscapeThumbstick && (
        <MobileWalkThumbstick
          onStickMove={handleMobileStickMove}
          onEngage={() => {
            wakeHud();
            unlockHallSoundscape();
          }}
          hidden={!hudVisible || avatarCoverVisible}
          ariaLabel="Great Hall left walking thumbstick: push forward to walk down the hall, sideways to strafe"
        />
      )}

      {/* Right-Edge Mobile Machined 3D Knurled Haptic Scroll Wheel (calibrated walkingMode) */}
      <VirtualHapticScrollWheel
        onThrust={handleTouchWheelThrust}
        walkingMode={true}
        tactileController={tactileRef.current}
        soundMuted={soundMuted}
        sliderRef={wheelSliderRef}
        hidden={!hudVisible || avatarCoverVisible}
        ariaLabel="Great Hall scroll wheel: roll forward to walk deeper down the Great Hall, roll backward to step back"
      />

      {/* Unified Collapsible Bottom Control Dock (Held at 0 opacity on quiet film match-cut until player takes control!) */}
      {showInteractiveHud && (
        <footer
          data-hall-hud="true"
          aria-hidden={!hudVisible}
          style={{
            opacity: hudVisible ? 1 : 0,
            transition: 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: hudVisible ? undefined : 'none',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center px-safe-x pb-safe tv-safe-x"
        >
          <div
            className={`${hudVisible ? 'pointer-events-auto' : 'pointer-events-none'} flex w-full flex-col items-center ${
              isMobileLandscape ? 'max-w-[436px]' : 'max-w-[820px]'
            }`}
          >
            <button
              type="button"
              data-testid="hall-toggle-controls"
              onClick={() => setDockCollapsed((prev) => !prev)}
              aria-expanded={!dockCollapsed}
              aria-label={dockCollapsed ? 'Show Great Hall controls' : 'Hide Great Hall controls'}
              className={`${
                dockCollapsed
                  ? 'inline-flex mb-1'
                  : isMobileLandscape
                    ? 'hidden'
                    : 'hidden sm:inline-flex'
              } h-6 items-center gap-1 rounded-t-lg border border-b-0 border-white/12 bg-[#110D0A]/90 px-3 text-[11px] font-medium whitespace-nowrap text-[#D6CEC0] transition-colors hover:text-[#FBF6EA]`}
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3 w-3 text-[#F3C979]" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3 text-[#F3C979]" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div
                className={`flex w-full items-center justify-between gap-2 rounded-xl border border-white/14 bg-[#110D0A]/92 shadow-[0_14px_34px_rgba(0,0,0,0.78)] ${
                  isMobileLandscape
                    ? 'mb-1 px-2.5 py-1'
                    : 'mb-1.5 px-2.5 py-1 sm:mb-2.5 sm:gap-2.5 sm:rounded-2xl sm:px-3.5 sm:py-2'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setDockCollapsed(true)}
                  aria-label="Hide Great Hall controls"
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#D6CEC0] transition-colors hover:bg-white/10 hover:text-[#FBF6EA] ${
                    isMobileLandscape ? '' : 'sm:hidden'
                  }`}
                >
                  <ChevronDown className="h-4 w-4 text-[#F3C979]" aria-hidden="true" />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#FBF6EA]">
                    <span className="truncate font-display text-[12.5px] font-bold sm:text-[13.5px]">
                      {keyPresentationActive
                        ? 'South Gate Key Earned'
                        : scoreboardCanRead
                          ? 'Great Hall Progress Ledger'
                          : southGateUi.near
                            ? 'South Abbey Vista Gate'
                            : villageInnDoorUi.near
                              ? 'The Sun & Owl Inn'
                              : cottageDoorUi.near
                                ? 'Brook Cottage'
                                : entranceDoorUi.near
                                  ? 'Cathedral Oak Entrance'
                                  : valleyRegion
                                    ? VALLEY_REGION_HUD_COPY[valleyRegion].title
                                    : inCourtyard
                                      ? 'Abbey Courtyard & Gardens'
                                      : focusedStats.name}
                    </span>
                    {!isMobileLandscape && (
                      <>
                        <span aria-hidden="true" className="hidden text-[#8C8273] sm:inline">
                          ·
                        </span>
                        <span className="hidden truncate text-[#E2C792] sm:inline">
                          {keyPresentationActive
                            ? 'Odysseus Receives the Brass South Gate Key'
                            : scoreboardCanRead
                              ? 'Mastery Across All Eight Cathedral Chambers'
                              : southGateUi.near
                                ? southGateUi.busy
                                  ? 'Unlocking & Opening the Two-Leaf South Gate'
                                  : southGateUi.open
                                    ? 'Gate Open · Abbey Valley & Brook Ahead'
                                    : southGateUi.canUnlock
                                      ? 'Brass Key Carried at Belt · Ready to Unlock'
                                      : 'Locked · Requires the South Gate Key'
                                : villageInnDoorUi.near
                                  ? villageInnDoorUi.open
                                    ? 'Oak Door Open · Step Into the Warm Tea Room or Village Green'
                                    : 'Cotswold Coaching Inn & Tea Room Threshold'
                                  : cottageDoorUi.near
                                    ? cottageDoorUi.open
                                      ? 'Oak Door Open · Step Inside or Back to the Garden'
                                      : 'Cotswold Stone Brook Cottage Threshold'
                                    : entranceDoorUi.near
                                      ? entranceDoorUi.open
                                        ? 'Walk Through Into the Sunlit Courtyard or Great Hall'
                                        : 'Walled Late-Afternoon Gardens & Fountain Beyond'
                                      : valleyRegion
                                        ? VALLEY_REGION_HUD_COPY[valleyRegion].subtitle
                                        : inCourtyard
                                          ? 'Late-Afternoon Fountain, Gardens & 360° Cathedral Walk'
                                          : focusedStats.spec.chamberTitle}
                        </span>
                      </>
                    )}
                  </div>
                  {!isMobileLandscape ? (
                    <>
                      <p className="hidden truncate text-[11px] text-[#B8AFA0] sm:block">
                        {keyPresentationActive
                          ? 'Odysseus stows the chased-brass key in his belt keeper — press Skip to finish immediately'
                          : scoreboardCanRead
                            ? 'Click Read Ledger or press E to inspect all Subjects, Subtopics, Lessons & South Gate Key routes'
                            : southGateUi.near
                              ? southGateUi.busy
                                ? 'Odysseus unlocks the brass deadbolt, raises the drop bolt, and opens both wrought-iron wings'
                                : southGateUi.open
                                  ? 'Both wrought-iron leaves stand open — walk straight through into the Abbey Valley, Brook Cottage path & stone bridge'
                                  : southGateUi.canUnlock
                                    ? 'Click Unlock South Gate or press E to draw the key and open the two-leaf gate'
                                    : 'Visit the Progress Ledger on the East entrance wall inside the Great Hall to earn the key'
                              : villageInnDoorUi.near
                                ? villageInnDoorUi.open
                                  ? 'Inn door open — walk straight across the porch threshold or press E to close'
                                  : 'Click Open Inn Door or press E to swing open the oak door into The Sun & Owl'
                                : cottageDoorUi.near
                                  ? cottageDoorUi.open
                                    ? 'Cottage door open — walk straight across the stone threshold or press E to close'
                                    : 'Click Open Cottage Door or press E to swing open the Cotswold oak door'
                                  : entranceDoorUi.near
                                    ? entranceDoorUi.open
                                      ? 'Door open — walk straight through the threshold or press E to close'
                                      : 'Click Open Doors or press E to swing open the cathedral oak door'
                                    : valleyRegion
                                      ? VALLEY_REGION_HUD_COPY[valleyRegion].desktopHint
                                      : inCourtyard
                                        ? 'Explore the stone fountain, botanical parterres, garden benches, and walk 360° around the Great Hall'
                                        : readyForScrollEntry
                                          ? `Near ${focusedStats.name} — walk straight through the archway or press Enter / A to step inside`
                                          : 'Move cursor or Right Stick for 360° look · Scroll or Left Stick to walk right up to any archway'}
                      </p>
                      <p className="truncate text-[10.5px] text-[#B8AFA0] sm:hidden">
                        {keyPresentationActive
                          ? 'Receiving South Gate Key'
                          : scoreboardCanRead
                            ? 'Tap Read Ledger'
                            : southGateUi.near
                              ? southGateUi.busy
                                ? 'Unlocking gate…'
                                : southGateUi.open
                                  ? 'Walk into Abbey Valley'
                                  : southGateUi.canUnlock
                                    ? 'Tap Unlock South Gate'
                                    : 'Check Great Hall Board for key'
                              : villageInnDoorUi.near
                                ? villageInnDoorUi.open
                                  ? 'Step into The Sun & Owl'
                                  : 'Tap Open Inn Door'
                                : cottageDoorUi.near
                                  ? cottageDoorUi.open
                                    ? 'Step across threshold'
                                    : 'Tap Open Cottage Door'
                                  : entranceDoorUi.near
                                    ? entranceDoorUi.open
                                      ? 'Step through doorway'
                                      : 'Tap Open Doors'
                                    : valleyRegion
                                      ? VALLEY_REGION_HUD_COPY[valleyRegion].mobileHint
                                      : inCourtyard
                                        ? 'Courtyard · 360° Walk'
                                        : readyForScrollEntry
                                          ? 'Step through or tap Enter'
                                          : 'Scroll · Drag 360°'}
                      </p>
                    </>
                  ) : (
                    <p className="truncate text-[10.5px] text-[#B8AFA0]">
                      {keyPresentationActive
                        ? 'Receiving South Gate Key'
                        : scoreboardCanRead
                          ? 'Tap Read Ledger'
                          : southGateUi.near
                            ? southGateUi.canUnlock
                              ? 'Tap Unlock South Gate'
                              : southGateUi.open
                                ? 'Walk through into Abbey Valley'
                                : 'Earn key at Great Hall Board'
                            : villageInnDoorUi.near
                              ? villageInnDoorUi.open
                                ? 'Walk through inn doorway'
                                : 'Tap Open Inn Door'
                              : cottageDoorUi.near
                                ? cottageDoorUi.open
                                  ? 'Walk through cottage doorway'
                                  : 'Tap Open Cottage Door'
                                : entranceDoorUi.near
                                  ? entranceDoorUi.open
                                    ? 'Walk through doorway'
                                    : 'Tap Open Doors'
                                  : valleyRegion
                                    ? VALLEY_REGION_HUD_COPY[valleyRegion].mobileHint
                                    : inCourtyard
                                      ? 'Explore courtyard & 360° cathedral walk'
                                      : readyForScrollEntry
                                        ? 'Walk through or tap Enter'
                                        : 'Left stick walk · Drag right 360°'}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                  {(keyPresentationActive || southGateUi.busy) && (
                    <button
                      type="button"
                      data-testid="hall-skip-key-choreo"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleSkipKeyChoreography}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#7B521D] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] transition-colors hover:bg-[#936324] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <SkipForward className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>Skip</span>
                    </button>
                  )}

                  {scoreboardCanRead && !keyPresentationActive && (
                    <button
                      type="button"
                      data-testid="hall-open-scoreboard"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleOpenScoreboard}
                      aria-label="Open Great Hall Progress Ledger"
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#0F4C46] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] shadow-[inset_0_1px_0_rgba(255,235,190,0.3)] transition-colors hover:bg-[#15635B] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>Read Ledger</span>
                    </button>
                  )}

                  {southGateUi.canUnlock && (
                    <button
                      type="button"
                      data-testid="hall-unlock-south-gate"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={handleUnlockSouthGate}
                      aria-label="Unlock South Abbey Gate"
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/65 bg-[#7B521D] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] shadow-[inset_0_1px_0_rgba(255,235,190,0.3)] transition-colors hover:bg-[#936324] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>Unlock South Gate</span>
                    </button>
                  )}

                  {villageInnDoorUi.near && (
                    <button
                      type="button"
                      data-testid="hall-toggle-village-inn-door"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                      }}
                      onClick={handleToggleVillageInnDoor}
                      aria-label={villageInnDoorUi.open ? 'Close Inn Door' : 'Open Inn Door'}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#7B521D] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] shadow-[inset_0_1px_0_rgba(255,235,190,0.3)] transition-colors hover:bg-[#936324] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <DoorOpen className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>{villageInnDoorUi.open ? 'Close Inn Door' : 'Open Inn Door'}</span>
                    </button>
                  )}

                  {cottageDoorUi.near && (
                    <button
                      type="button"
                      data-testid="hall-toggle-cottage-door"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                      }}
                      onClick={handleToggleCottageDoor}
                      aria-label={cottageDoorUi.open ? 'Close Cottage Door' : 'Open Cottage Door'}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#7B521D] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] shadow-[inset_0_1px_0_rgba(255,235,190,0.3)] transition-colors hover:bg-[#936324] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <DoorOpen className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>{cottageDoorUi.open ? 'Close Cottage Door' : 'Open Cottage Door'}</span>
                    </button>
                  )}

                  {entranceDoorUi.near && (
                    <button
                      type="button"
                      data-testid="hall-toggle-entrance-door"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                      }}
                      onClick={handleToggleEntranceDoor}
                      aria-label={entranceDoorUi.open ? 'Close Cathedral Doors' : 'Open Cathedral Doors'}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#7B521D] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF8E8] shadow-[inset_0_1px_0_rgba(255,235,190,0.3)] transition-colors hover:bg-[#936324] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <DoorOpen className="h-3.5 w-3.5 shrink-0 text-[#F9DF9F]" aria-hidden="true" />
                      <span>{entranceDoorUi.open ? 'Close Doors' : 'Open Doors'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="hall-replay-intro"
                    onClick={handleReplayIntro}
                    aria-label="Replay 55-Second Odyssey Film"
                    title="Replay 55-Second Odyssey Film"
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-2.5 text-xs font-medium whitespace-nowrap text-[#E6DEC8] transition-colors hover:border-[#F3C979]/50 hover:bg-white/10 ${
                      isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                    <span className={isMobileLandscape ? 'hidden' : 'hidden sm:inline'}>
                      Replay Film
                    </span>
                    <span className={isMobileLandscape ? 'inline' : 'sm:hidden'}>Film</span>
                  </button>

                  {!inCourtyard && (
                    <button
                      type="button"
                      data-testid="hall-enter-focused-chamber"
                      onPointerDown={() => {
                        pendingEnterSubjectRef.current = focusedStats.subjectId;
                      }}
                      onClick={() => {
                        const targetId = pendingEnterSubjectRef.current ?? focusedStats.subjectId;
                        pendingEnterSubjectRef.current = null;
                        if (getArchwayBySubjectId(targetId)) {
                          handleEnterSubject(targetId);
                        }
                      }}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1A5653] px-3 text-xs font-semibold whitespace-nowrap text-[#FBF6EA] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-colors hover:bg-[#226B67] active:scale-95 ${
                        isMobileLandscape ? 'min-h-[36px]' : 'min-h-[38px] sm:min-h-[40px] sm:px-3.5'
                      }`}
                    >
                      <span>Enter {focusedStats.shortName}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </footer>
      )}

      {/* Exact 55-Second Cinema Intro Film (`Odyssey-Intro-55s.mp4`) + Single-Click `Begin Odyssey` Curtain */}
      {introState !== 'done' && (
        <div
          data-testid="great-hall-intro-overlay"
          onClick={() => {
            if (introStateRef.current === 'playing') {
              revealSkipControlTemporarily();
            }
          }}
          onPointerMove={() => {
            if (introStateRef.current === 'playing') {
              revealSkipControlTemporarily();
            }
          }}
          style={{
            opacity: introState === 'dissolving' ? 0 : 1,
            transition: 'opacity 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
            pointerEvents: introState === 'dissolving' ? 'none' : 'auto',
          }}
          className="absolute inset-0 z-45 flex items-center justify-center bg-[radial-gradient(circle_at_50%_50%,#1F1811_0%,#090705_78%)]"
        >
          {/* Preloaded 1920x1080 55-Second Built-In Film Element:
              Uncropped full-width 16:9 letterbox on portrait mobile (<4:3) so nothing gets cut off on the sides;
              full-bleed cinema fill on landscape desktop & Fire TV (>=4:3). */}
          <video
            ref={introVideoRef}
            data-testid="odyssey-intro-55s-video"
            src={introVideoSrc}
            poster={BUILT_IN_INTRO_POSTER_URL}
            playsInline
            preload={fireTvProfile.isFireTv && introState === 'curtain' ? 'metadata' : 'auto'}
            onTimeUpdate={(e) => {
              if (
                fireTvProfile.isFireTv &&
                !prefetchedGlbBytesRef.current &&
                e.currentTarget.currentTime >= 12
              ) {
                prefetchedGlbBytesRef.current = true;
                prefetchBundledOdysseusBytes(getActiveBuiltInOdysseusModelUrl());
              }
            }}
            onEnded={finishIntro}
            onError={handleIntroVideoError}
            className={`max-h-full w-full object-contain object-center transition-opacity duration-300 [@media(min-aspect-ratio:4/3)]:h-full [@media(min-aspect-ratio:4/3)]:object-cover ${
              introState === 'curtain' ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Single-Click `Begin Odyssey` Cinema Curtain for Full Unmuted 55-Second Audio */}
          {introState === 'curtain' && (
            <div
              data-testid="odyssey-title-curtain"
              className={`absolute inset-0 flex flex-col items-center justify-between bg-[radial-gradient(circle_at_50%_38%,#2E2419_0%,#0D0A07_78%)] px-safe-x text-center tv-safe-frame ${
                isMobileLandscape ? 'py-3' : 'px-6 py-8'
              }`}
            >
              {!posterLoadFailed && (
                <img
                  src={BUILT_IN_INTRO_POSTER_URL}
                  alt="Odyssey courtyard opening frame"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterLoadFailed(true)}
                  className="pointer-events-none absolute inset-x-0 top-1/2 max-h-full w-full -translate-y-1/2 object-contain object-center opacity-70 [@media(min-aspect-ratio:4/3)]:inset-0 [@media(min-aspect-ratio:4/3)]:h-full [@media(min-aspect-ratio:4/3)]:translate-y-0 [@media(min-aspect-ratio:4/3)]:object-cover [@media(min-aspect-ratio:4/3)]:opacity-55"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A07]/92 via-[#0D0A07]/52 to-[#0D0A07]/72"
              />

              {/* Top Audio Utility */}
              <div className="relative z-10 flex w-full items-center justify-end">
                <FlightSoundToggle
                  muted={soundMuted}
                  onToggle={onToggleSound}
                  tone="dark"
                  className="min-h-[40px] min-w-[40px] rounded-xl bg-[#110D0A]/88 shadow-[0_8px_20px_rgba(0,0,0,0.6)]"
                />
              </div>

              {/* Center Bespoke `<svg>` Solar-Star Crest Lockup + Single Primary Start CTA */}
              <div className="relative z-10 flex max-w-lg flex-col items-center">
                <svg
                  viewBox="0 0 120 120"
                  aria-hidden="true"
                  className={`text-[#F3C979] drop-shadow-[0_6px_22px_rgba(243,201,121,0.35)] ${
                    isMobileLandscape ? 'mb-2 h-14 w-14' : 'mb-4 h-20 w-20 sm:h-24 sm:w-24'
                  }`}
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="rgba(17, 13, 10, 0.72)"
                    stroke="#F3C979"
                    strokeWidth="1.8"
                    strokeOpacity="0.68"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="37"
                    fill="none"
                    stroke="#67E8F9"
                    strokeWidth="1.2"
                    strokeOpacity="0.52"
                  />
                  {/* 12-point solar compass star */}
                  <path
                    d="M60 12 L65 48 L94 26 L72 55 L108 60 L72 65 L94 94 L65 72 L60 108 L55 72 L26 94 L48 65 L12 60 L48 55 L26 26 L55 48 Z"
                    fill="#F3C979"
                    fillOpacity="0.88"
                    stroke="#FFF7DF"
                    strokeWidth="1"
                  />
                  <circle cx="60" cy="60" r="8.5" fill="#FFF8E6" />
                </svg>

                <h1
                  className={`font-display font-bold tracking-tight text-balance text-[#FBF6EA] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] ${
                    isMobileLandscape ? 'text-3xl' : 'text-4xl sm:text-5xl'
                  }`}
                >
                  Odyssey
                </h1>
                <p
                  className={`max-w-md text-[#DED5C3] text-balance ${
                    isMobileLandscape ? 'mt-1 text-xs' : 'mt-2 text-sm sm:text-base'
                  }`}
                >
                  Step through the Great Hall into eight living worlds of science, engineering, and history.
                </p>

                <button
                  ref={beginButtonRef}
                  type="button"
                  data-start="true"
                  data-testid="begin-odyssey-btn"
                  onClick={handleBeginOdyssey}
                  className={`inline-flex items-center gap-2.5 rounded-xl border border-[#F3C979]/70 bg-[#1A5653] font-semibold whitespace-nowrap text-[#FBF6EA] shadow-[0_14px_34px_rgba(0,0,0,0.72)] transition-all duration-150 hover:border-[#F3C979] hover:bg-[#226B67] focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none active:scale-95 ${
                    isMobileLandscape
                      ? 'mt-3.5 min-h-[44px] px-6 py-2 text-sm'
                      : 'mt-7 min-h-[48px] px-7 py-3 text-sm sm:text-base'
                  }`}
                >
                  <Play className="h-4 w-4 fill-[#F3C979] text-[#F3C979]" aria-hidden="true" />
                  <span>Begin Odyssey</span>
                </button>

                <MobileLandscapePrompt variant="curtain" />
              </div>

              {/* Flat Borderless Control Hint in Bottom Safe Margin */}
              <p className="relative z-10 text-xs text-[#C2B8A6]">
                {isMobileLandscape
                  ? 'Left Stick to Walk · Drag Right Side to Look 360° · Tap Enter'
                  : isMobilePortrait
                    ? 'Roll Side Wheel to Walk · Drag Screen to Look 360° · Tap Enter'
                    : 'Scroll Forward to Walk · Move Cursor to Turn · Enter or Gamepad A to Step Inside'}
              </p>
            </div>
          )}

          {/* Subtle `Skip Intro` Control Appearing ONLY on Cursor / Pointer / Key Move During Film Playback */}
          {introState === 'playing' && (
            <div
              data-testid="intro-hover-controls"
              data-visible={skipControlVisible ? 'true' : 'false'}
              onPointerEnter={() => {
                skipHoverPinnedRef.current = true;
                setSkipControlVisible(true);
                if (skipHideTimerRef.current) {
                  window.clearTimeout(skipHideTimerRef.current);
                  skipHideTimerRef.current = 0;
                }
              }}
              onPointerLeave={() => {
                skipHoverPinnedRef.current = false;
                revealSkipControlTemporarily();
              }}
              style={{
                opacity: skipControlVisible ? 1 : 0,
                pointerEvents: skipControlVisible ? 'auto' : 'none',
                transition: 'opacity 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="absolute inset-x-0 top-0 z-30 flex items-center justify-end gap-2 px-safe-x pt-safe py-3 tv-safe-x"
            >
              <FlightSoundToggle
                muted={soundMuted}
                onToggle={onToggleSound}
                tone="dark"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#110D0A]/82"
              />
              <button
                type="button"
                data-testid="skip-hall-intro-btn"
                onClick={finishIntro}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F3C979]/40 bg-[#110D0A]/82 px-3.5 text-xs font-medium whitespace-nowrap text-[#FBF6EA] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#1C1510]"
              >
                <span>Skip Intro</span>
                <SkipForward className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* World-Matched Transition Cover & Retry Overlay until Permanent Default Odysseus v4 is Ready */}
      <OdysseusAvatarCover
        visible={avatarCoverVisible}
        status={bundledV4State.status}
        errorMessage={bundledV4State.errorMessage}
        onRetry={handleRetryBundledAvatar}
      />

      {/* Graceful WebGL Context-Loss Recovery Veil (mobile Safari/Chrome GPU reclaim recovery) */}
      <WebglContextRecoveryOverlay
        visible={contextLossState.contextLost}
        exhaustedAutoRetries={contextLossState.exhaustedAutoRetries}
        onReload={handleManualReload}
      />

      {/* 1-in-5 Odie-Ring Return Film (`Odysseus-Return-to-Play.MP4`) Cross-Dissolving Mid-Stride into 3D Walk */}
      {returnVideoStage !== 'done' && (
        <div
          data-testid="great-hall-return-video-overlay"
          data-stage={returnVideoStage}
          onClick={() => {
            if (returnVideoStageRef.current === 'playing') {
              revealReturnSkipTemporarily();
            }
          }}
          onPointerMove={() => {
            if (returnVideoStageRef.current === 'playing') {
              revealReturnSkipTemporarily();
            }
          }}
          style={{
            opacity: returnVideoStage === 'dissolving' ? 0 : 1,
            transition: `opacity ${RETURN_VIDEO_DISSOLVE_DURATION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            pointerEvents: returnVideoStage === 'dissolving' ? 'none' : 'auto',
            background: resolveReturnVideoBackdropStyle(
              returnVideoStage,
              returnVideoFirstFrameReady
            ),
          }}
          className="absolute inset-0 z-45 flex items-center justify-center"
        >
          <video
            ref={returnVideoRef}
            data-testid="odyssey-return-to-play-video"
            src={returnVideoSrc}
            playsInline
            preload="auto"
            onPlaying={(e) => {
              if (returnVideoFirstFrameReadyRef.current) return;
              const vid = e.currentTarget as HTMLVideoElement & {
                requestVideoFrameCallback?: (cb: () => void) => number;
                cancelVideoFrameCallback?: (handle: number) => void;
              };
              const revealVideo = () => {
                returnVideoFrameWaitCancelRef.current = null;
                if (returnVideoFirstFrameReadyRef.current) return;
                if (returnVideoReadyFallbackRef.current) {
                  window.clearTimeout(returnVideoReadyFallbackRef.current);
                  returnVideoReadyFallbackRef.current = 0;
                }
                returnVideoFirstFrameReadyRef.current = true;
                setReturnVideoFirstFrameReady(true);
                if (returnPortalVeilRef.current) {
                  returnPortalVeilRef.current.style.opacity = '0';
                }
              };
              if (returnVideoFrameWaitCancelRef.current) {
                returnVideoFrameWaitCancelRef.current();
                returnVideoFrameWaitCancelRef.current = null;
              }
              if (typeof vid.requestVideoFrameCallback === 'function') {
                const handle = vid.requestVideoFrameCallback(revealVideo);
                returnVideoFrameWaitCancelRef.current = () => {
                  vid.cancelVideoFrameCallback?.(handle);
                };
              } else {
                const rafId = window.requestAnimationFrame(() => {
                  if (vid.readyState >= 2) {
                    revealVideo();
                  } else {
                    const retryRaf = window.requestAnimationFrame(revealVideo);
                    returnVideoFrameWaitCancelRef.current = () =>
                      window.cancelAnimationFrame(retryRaf);
                  }
                });
                returnVideoFrameWaitCancelRef.current = () => window.cancelAnimationFrame(rafId);
              }
            }}
            onTimeUpdate={(e) => {
              const vid = e.currentTarget;
              const evalRes = evaluateReturnVideoHandoff(vid.currentTime, vid.duration);
              if (evalRes.shouldStart3DWalk) {
                triggerReturn3DMomentumWalk();
              }
              if (evalRes.shouldStartDissolve || evalRes.shouldComplete) {
                beginReturnVideoDissolve(false);
              }
            }}
            onEnded={() => {
              if (!returnDissolveStartedRef.current) {
                beginReturnVideoDissolve(true);
              } else {
                completeReturnVideoPlayback();
              }
            }}
            onError={handleReturnVideoError}
            className="max-h-full w-full object-contain object-center [@media(min-aspect-ratio:4/3)]:h-full [@media(min-aspect-ratio:4/3)]:object-cover"
          />

          {returnVideoStage === 'playing' && (
            <div
              data-testid="return-video-hover-controls"
              data-visible={returnSkipVisible ? 'true' : 'false'}
              onPointerEnter={() => {
                returnSkipHoverPinnedRef.current = true;
                setReturnSkipVisible(true);
                if (returnSkipHideTimerRef.current) {
                  window.clearTimeout(returnSkipHideTimerRef.current);
                  returnSkipHideTimerRef.current = 0;
                }
              }}
              onPointerLeave={() => {
                returnSkipHoverPinnedRef.current = false;
                revealReturnSkipTemporarily();
              }}
              style={{
                opacity: returnSkipVisible ? 1 : 0,
                pointerEvents: returnSkipVisible ? 'auto' : 'none',
                transition: 'opacity 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="absolute inset-x-0 top-0 z-30 flex items-center justify-end gap-2 px-safe-x pt-safe py-3 tv-safe-x"
            >
              <FlightSoundToggle
                muted={soundMuted}
                onToggle={onToggleSound}
                tone="dark"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-[#110D0A]/82"
              />
              <button
                type="button"
                data-testid="skip-return-video-btn"
                onClick={() => beginReturnVideoDissolve(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F3C979]/40 bg-[#110D0A]/82 px-3.5 text-xs font-medium whitespace-nowrap text-[#FBF6EA] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#1C1510]"
              >
                <span>Skip</span>
                <SkipForward className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Warm Golden-Cream Portal Arrival Veil for BOTH Return Modes (eliminates black flash before frame 0) */}
      <div
        ref={returnPortalVeilRef}
        aria-hidden="true"
        style={{
          opacity:
            odieReturnMode === 'wing-gag-video'
              ? returnVideoStage === 'playing' && !returnVideoFirstFrameReady
                ? 1
                : 0
              : odieReturnMode === 'live-3d-vortex'
                ? 1
                : 0,
          transition:
            returnVideoStage === 'playing'
              ? 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
          background:
            'radial-gradient(circle at 46% 44%, rgba(255, 250, 236, 1) 0%, rgba(248, 225, 172, 0.99) 46%, rgba(232, 192, 118, 0.98) 80%, rgba(214, 166, 94, 0.98) 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-48"
      />

      {/* Full-Opacity Warm Obsidian-Gold Threshold Curtain for Glitch-Free Subject Room Handoff */}
      <div
        ref={thresholdFadeRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(36, 27, 16, 1) 0%, rgba(9, 13, 22, 1) 74%)',
        }}
        className="pointer-events-none absolute inset-0 z-50"
      />
      <GreatHallScoreboardModal
        open={scoreboardModalOpen && scoreboardCanRead}
        progress={progress}
        selectedSubjectId={scoreboardSelectedSubjectId}
        onSelectSubject={setScoreboardSelectedSubjectId}
        onClose={() => setScoreboardModalOpen(false)}
        onEnterSubjectChamber={handleEnterSubject}
        onOpenLesson={onOpenLessonFromBoard}
      />
    </div>
  );
};
