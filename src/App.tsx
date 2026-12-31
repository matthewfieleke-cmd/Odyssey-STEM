import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { getSubjectById } from './data/subjects';
import { ALL_LESSONS, getLessonById } from './data/lessons';
import {
  findSubtopicForLesson,
  getSubjectSubtopics,
  getSubtopicById,
} from './data/subjectCatalog';
import {
  completeLessonProgress,
  loadProgressFromStorage,
  recordLessonStepProgress,
  saveProgressToStorage,
} from './engine/progress';
import { reconcileSouthGateKeyState } from './engine/southGateKeyMath';
import type { RectBox } from './engine/birdFlightMath';
import {
  PERCH_RING_ANCHORS,
  type PerchOriginSnapshot,
  type PerchRingSpot,
} from './engine/odieCuriosity';
import {
  loadFlightSoundMuted,
  saveFlightSoundMuted,
  unlockFlightAudio,
} from './engine/flightAudio';
import { getSpatialWarpState } from './engine/spatialWarpBridge';
import { routeToHash, useHashRoute, type AppRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { GreatHallView } from './components/GreatHallView';
import {
  BUILT_IN_RETURN_TO_PLAY_VIDEO_URL,
  getActiveBuiltInOdysseusModelUrl,
} from './components/spatialWorldAssets';
import {
  clearPendingHallReturn,
  consumeNextOdieReturnTrip,
  consumePendingHallReturn,
  hasEnteredWorldInSession,
  isWingGagReturnTrip,
  loadOdieReturnTripCount,
  markEnteredWorldInSession,
  savePendingHallReturn,
  type OdieGreatHallReturnMode,
} from './engine/odieReturnToHall';
import { useMobileViewport } from './hooks/useMobileViewport';
import { SubtopicGridView } from './components/SubtopicGridView';
import { SubtopicLessonsView } from './components/SubtopicLessonsView';
import { LessonPlayer } from './components/LessonPlayer';
import {
  BirdFlightOverlay,
  type ActiveFlightRequest,
} from './components/BirdFlightOverlay';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ensureBundledOdysseusV4Loaded } from './engine/greatHallGlbCharacterRuntime';
import { getFireTvProfile } from './engine/fireTvProfile';
import { attachGlobalMediaLifecycle } from './engine/mediaLifecycle';
import type { SubjectId, UserProgress } from './types/curriculum';

interface PendingFlightState {
  request: ActiveFlightRequest;
  pendingRoute: AppRoute;
  launchingSubjectId?: SubjectId;
  launchingSubtopicId?: string;
  launchingLessonId?: string;
}

function measureActivePerchRect(fallbackSide: 'center' | 'right'): RectBox {
  const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
  }
  const vw = typeof window !== 'undefined' ? window.innerWidth : 430;
  return fallbackSide === 'center'
    ? { left: vw * 0.5 - 64, top: 10, width: 38, height: 38 }
    : { left: vw - 52, top: 10, width: 38, height: 38 };
}

function readActivePerchOrigin(): PerchOriginSnapshot {
  const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
  const spot: PerchRingSpot = el?.dataset.perchSpot === 'lower' ? 'lower' : 'upper';
  const fallback = PERCH_RING_ANCHORS[spot];
  const parsedNx = el?.dataset.perchNx ? Number.parseFloat(el.dataset.perchNx) : Number.NaN;
  const parsedNy = el?.dataset.perchNy ? Number.parseFloat(el.dataset.perchNy) : Number.NaN;
  const facing: 1 | -1 = el?.dataset.perchFacing === '-1' ? -1 : 1;
  return {
    spot,
    nx: Number.isFinite(parsedNx) ? parsedNx : fallback.nx,
    ny: Number.isFinite(parsedNy) ? parsedNy : fallback.ny,
    facing,
  };
}

const LazyDevGlbPreviewView = import.meta.env.DEV
  ? lazy(() => import('./components/GlbPreviewView'))
  : null;

function OdysseyGameApp({
  route,
  navigate,
}: {
  route: Exclude<AppRoute, { view: 'dev-glb-preview' }>;
  navigate: (next: AppRoute) => void;
}) {
  useTheme(); // Enforces warm parchment light mode

  // Apply Fire TV overscan safe-area & TV styling attribute ONLY on Fire TV / Android TV (or `?tv=1`)
  useEffect(() => {
    const profile = getFireTvProfile();
    const rootEl = document.documentElement;
    if (profile.isFireTv) {
      rootEl.dataset.fireTv = 'true';
      rootEl.dataset.fireTvTier = profile.tier;
    } else {
      delete rootEl.dataset.fireTv;
      delete rootEl.dataset.fireTvTier;
    }
    return attachGlobalMediaLifecycle();
  }, []);

  const [progress, setProgress] = useState<UserProgress>(() => {
    const base = reconcileSouthGateKeyState(loadProgressFromStorage(), getSubjectSubtopics).progress;
    if (typeof window !== 'undefined') {
      const searchStr = window.location.search || '';
      const hashStr = window.location.hash || '';
      const hashQueryIdx = hashStr.indexOf('?');
      const params = new URLSearchParams(searchStr);
      const hashParams =
        hashQueryIdx >= 0 ? new URLSearchParams(hashStr.slice(hashQueryIdx + 1)) : null;
      const cheatParam = (params.get('cheat') ?? hashParams?.get('cheat') ?? '').toLowerCase();
      if (cheatParam === 'key') {
        return { ...base, keyEarned: true, keyPresentationPending: true, southGateOpen: false };
      }
      if (cheatParam === 'valley' || (import.meta.env.DEV && searchStr.includes('devValleyOpen=1'))) {
        return { ...base, keyEarned: true, keyPresentationPending: false, southGateOpen: true };
      }
      if (cheatParam === 'reset') {
        return { ...base, keyEarned: false, keyPresentationPending: false, southGateOpen: false };
      }
    }
    return base;
  });
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    loadFlightSoundMuted()
  );

  // Lesson-room bird-flight controller (SubtopicLessonsView <-> LessonPlayer) & 3D Subject Chamber return state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flightCounterRef = useRef(0);
  const expectedHashRef = useRef<string | null>(null);
  const [flightState, setFlightState] = useState<PendingFlightState | null>(null);
  const flightStateRef = useRef<PendingFlightState | null>(null);
  flightStateRef.current = flightState;
  const mobileViewport = useMobileViewport();
  const [returningFromSubtopicId, setReturningFromSubtopicId] = useState<string | null>(null);
  const [perchEmpty, setPerchEmpty] = useState(false);
  const [hasVisitedWorldInSession, setHasVisitedWorldInSession] = useState<boolean>(
    () => route.view !== 'home' || hasEnteredWorldInSession()
  );

  // Preload permanent default Odysseus v5-rev3 (with automatic verified v4 fallback).
  // On Fire TV, defer this 17 MB download + 6x texture decode while the cold 1080p intro film is active
  // (unless ?autostart=1 skipped the intro) so hardware MediaCodec never competes with GLB parsing in RAM.
  useEffect(() => {
    const triggerPreload = () => {
      const fireTv = getFireTvProfile();
      if (fireTv.deferStageDuringIntroVideo && route.view === 'home' && !hasVisitedWorldInSession) {
        const search = typeof window !== 'undefined' ? window.location.search || '' : '';
        const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
        const autoStart = search.includes('autostart=1') || hash.includes('autostart=1');
        if (!autoStart) {
          return;
        }
      }
      void ensureBundledOdysseusV4Loaded(getActiveBuiltInOdysseusModelUrl()).catch(() => {
        // Handled by GreatHallView / SubjectChamber3DView transition cover + Retry UI
      });
    };
    triggerPreload();
    window.addEventListener('odyssey:graphics-quality-changed', triggerPreload);
    return () => {
      window.removeEventListener('odyssey:graphics-quality-changed', triggerPreload);
    };
  }, [route.view, hasVisitedWorldInSession]);
  const [activeOdieReturnMode, setActiveOdieReturnMode] =
    useState<OdieGreatHallReturnMode | null>(() =>
      route.view === 'home' ? consumePendingHallReturn() : null
    );
  const [lastVisitedSubjectId, setLastVisitedSubjectId] =
    useState<SubjectId | null>(() =>
      route.view === 'subject' || route.view === 'subtopic'
        ? route.subjectId
        : null
    );

  const resetStageStyles = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.visibility = '';
    el.style.transform = '';
    el.style.transformOrigin = '';
    el.style.opacity = '';
    el.style.filter = '';
    el.style.willChange = '';
  }, []);

  const progressRef = useRef(progress);
  progressRef.current = progress;
  const [progressSaveError, setProgressSaveError] = useState<string | null>(null);

  const persistProgressNow = useCallback((next: UserProgress): boolean => {
    const ok = saveProgressToStorage(next);
    setProgressSaveError(
      ok
        ? null
        : 'Could not save progress to browser storage (storage full or restricted). Your current session is kept in memory.'
    );
    return ok;
  }, []);

  useEffect(() => {
    persistProgressNow(progress);
  }, [progress, persistProgressNow]);

  const handleAcknowledgeKeyPresentation = useCallback((): boolean => {
    const cur = progressRef.current;
    if (cur.keyEarned !== true || cur.keyPresentationPending !== true) return true;
    const next: UserProgress = {
      ...cur,
      keyEarned: true,
      keyPresentationPending: false,
    };
    const ok = persistProgressNow(next);
    if (ok) {
      progressRef.current = next;
      setProgress(next);
    }
    return ok;
  }, [persistProgressNow]);

  const handleCommitSouthGateOpen = useCallback((): boolean => {
    const cur = progressRef.current;
    if (cur.keyEarned !== true && cur.southGateOpen !== true) return false;
    const next: UserProgress = {
      ...cur,
      keyEarned: true,
      keyPresentationPending: false,
      southGateOpen: true,
    };
    const ok = persistProgressNow(next);
    if (ok) {
      progressRef.current = next;
      setProgress(next);
    }
    return ok;
  }, [persistProgressNow]);

  const handleApplySouthGateCheat = useCallback(
    (mode: 'grant-key' | 'open-gate' | 'reset-gate') => {
      const cur = progressRef.current;
      const next: UserProgress =
        mode === 'grant-key'
          ? { ...cur, keyEarned: true, keyPresentationPending: true, southGateOpen: false }
          : mode === 'open-gate'
            ? { ...cur, keyEarned: true, keyPresentationPending: false, southGateOpen: true }
            : { ...cur, keyEarned: false, keyPresentationPending: false, southGateOpen: false };
      persistProgressNow(next);
      progressRef.current = next;
      setProgress(next);
    },
    [persistProgressNow]
  );

  const handleToggleSound = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveFlightSoundMuted(next);
      return next;
    });
  }, []);

  // Safely abort any active lesson flight if browser Back/Forward changes hash externally
  useEffect(() => {
    const onHashChange = () => {
      const currentHash = window.location.hash;
      if (expectedHashRef.current && currentHash === expectedHashRef.current) {
        expectedHashRef.current = null;
        return;
      }
      flightStateRef.current = null;
      resetStageStyles();
      setFlightState(null);
      setReturningFromSubtopicId(null);
      setPerchEmpty(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [resetStageStyles]);

  // Remember which Subject Chamber Odysseus visited so Great Hall places him outside that archway on `< Back`
  useEffect(() => {
    if (route.view !== 'home') {
      markEnteredWorldInSession();
      setHasVisitedWorldInSession(true);
    }
    if (route.view === 'subject' || route.view === 'subtopic') {
      setLastVisitedSubjectId(route.subjectId);
    } else if (route.view === 'lesson') {
      const lesson = getLessonById(route.lessonId);
      if (lesson) {
        setLastVisitedSubjectId(lesson.subjectId);
      }
    }
  }, [route]);

  // Synchronize document.title with active Odyssey screen
  useEffect(() => {
    if (route.view === 'lesson') {
      const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
      document.title = `${lesson.title} — Odyssey`;
    } else if (route.view === 'subtopic') {
      const sub = getSubtopicById(route.subjectId, route.subtopicId);
      const subject = getSubjectById(route.subjectId);
      document.title = sub && subject
        ? `${sub.shortLabel} · ${subject.name} — Odyssey`
        : 'Odyssey';
    } else if (route.view === 'subject') {
      const subject = getSubjectById(route.subjectId);
      document.title = subject ? `${subject.name} Chamber — Odyssey` : 'Odyssey';
    } else {
      document.title = 'The Great Hall — Odyssey';
    }
  }, [route]);

  const handleStepReached = useCallback((lessonId: string, stepIndex: number) => {
    setProgress((prev) => recordLessonStepProgress(prev, lessonId, stepIndex));
  }, []);

  const handleLessonComplete = useCallback(
    (
      lessonId: string,
      firstTryCorrect: number,
      totalQuestions: number,
      totalSteps: number
    ) => {
      setProgress((prev) => {
        const completed = completeLessonProgress(
          prev,
          lessonId,
          firstTryCorrect,
          totalQuestions,
          totalSteps
        );
        return reconcileSouthGateKeyState(completed, getSubjectSubtopics).progress;
      });
    },
    []
  );

  // Direct navigation (used for Great Hall <-> Subject Chamber, completed 3D Odie Subtopic dives, & next-lesson jumps)
  const navigateDirect = useCallback(
    (next: AppRoute) => {
      expectedHashRef.current = routeToHash(next);
      resetStageStyles();
      setFlightState(null);
      setPerchEmpty(false);
      navigate(next);
    },
    [navigate, resetStageStyles]
  );

  // Quick ~1.08s graceful direct swoop (no warp tunnel) for Back, Return Home, and Lesson entry/exit
  const navigateWithSwoop = useCallback(
    (next: AppRoute) => {
      const activeFlight = flightStateRef.current;
      if (activeFlight) {
        const settledInRoom =
          activeFlight.pendingRoute.view === route.view && !getSpatialWarpState().active;
        if (!settledInRoom || activeFlight.request.mode === 'swoop') {
          return;
        }
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || getFireTvProfile().isFireTv) {
        navigateDirect(next);
        return;
      }

      if (!soundMuted) {
        unlockFlightAudio();
      }

      const fromSide = route.view === 'home' ? 'center' : 'right';
      const fallbackDestSide = next.view === 'home' ? 'center' : 'right';
      const fromPerch = measureActivePerchRect(fromSide);
      const fromOrigin = readActivePerchOrigin();
      const id = ++flightCounterRef.current;

      setPerchEmpty(true);
      setFlightState({
        request: {
          id,
          mode: 'swoop',
          fromPerch,
          fromSpot: fromOrigin.spot,
          fromOrigin,
          targetCard: fromPerch,
          fallbackDestSide,
          soundMuted,
        },
        pendingRoute: next,
      });
    },
    [navigateDirect, route.view, soundMuted]
  );

  // Enter a Subject Chamber smoothly through an open Gothic archway in the Great Hall
  const handleEnterSubjectChamber = useCallback(
    (subjectId: SubjectId) => {
      markEnteredWorldInSession();
      clearPendingHallReturn();
      setReturningFromSubtopicId(null);
      setLastVisitedSubjectId(subjectId);
      navigateDirect({ view: 'subject', subjectId });
    },
    [navigateDirect]
  );

  // Inside a 3D Subject Chamber: SubjectChamber3DView has already performed the single-stage
  // continuous 3D volumetric `Odysseus -> Golden-Teal Vortex -> 3D Odie -> Card Dive` with ZERO pop-back,
  // so commit straight into SubtopicLessonsView!
  const handleOpenSubtopic = useCallback(
    (subjectId: SubjectId, subtopicId: string) => {
      setReturningFromSubtopicId(null);
      navigateDirect({ view: 'subtopic', subjectId, subtopicId });
    },
    [navigateDirect]
  );

  // Returning from a Subtopic's Lessons room back to the 3D Subject Chamber:
  // 3D Odie emerges from that Subtopic card in 3D space and transforms back into 3D Odysseus!
  const handleReturnFromLessonsToChamber = useCallback(
    (subjectId: SubjectId) => {
      const fromSubtopicId = route.view === 'subtopic' ? route.subtopicId : null;
      setReturningFromSubtopicId(fromSubtopicId);
      navigateDirect({ view: 'subject', subjectId });
    },
    [navigateDirect, route]
  );

  const handleClearReturningSubtopic = useCallback(() => {
    setReturningFromSubtopicId(null);
  }, []);

  const handleCommitFlightRoute = useCallback(
    (flightId: number) => {
      const curr = flightStateRef.current;
      if (!curr || curr.request.id !== flightId) return;
      expectedHashRef.current = routeToHash(curr.pendingRoute);
      setPerchEmpty(true);
      navigate(curr.pendingRoute);
    },
    [navigate]
  );

  const handlePerchHandover = useCallback((flightId: number) => {
    const curr = flightStateRef.current;
    if (!curr || curr.request.id !== flightId) return;
    setPerchEmpty(false);
  }, []);

  const handleFlightComplete = useCallback((flightId: number) => {
    setFlightState((curr) => {
      if (!curr || curr.request.id !== flightId) return curr;
      return null;
    });
    setPerchEmpty(false);
  }, []);

  const measureDestPerch = useCallback((): RectBox | null => {
    const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  // Entering a 2D Lesson from the 3D Lessons room: Odie launches off the perch and
  // visibly dives straight into the tapped Lesson card as the 3D world softly blurs
  // and cross-fades into the warm-parchment 2D LessonPlayer!
  const handleOpenLesson = useCallback(
    (lessonId: string, cardRect?: RectBox) => {
      const activeFlight = flightStateRef.current;
      if (activeFlight) {
        const canLaunchFromSettledRoom =
          activeFlight.pendingRoute.view === 'subtopic' &&
          !getSpatialWarpState().active;
        if (!canLaunchFromSettledRoom) return;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || getFireTvProfile().isFireTv) {
        navigateDirect({ view: 'lesson', lessonId });
        return;
      }

      if (!soundMuted) {
        unlockFlightAudio();
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fromPerch = measureActivePerchRect('right');
      const fromOrigin = readActivePerchOrigin();
      const targetCard: RectBox = cardRect ?? {
        left: vw * 0.5 - 88,
        top: vh * 0.5 - 64,
        width: 176,
        height: 128,
      };
      const lesson = getLessonById(lessonId);
      const id = ++flightCounterRef.current;

      setPerchEmpty(true);
      setFlightState({
        request: {
          id,
          mode: 'lesson-dive',
          fromPerch,
          fromSpot: fromOrigin.spot,
          fromOrigin,
          targetCard,
          fallbackDestSide: 'right',
          soundMuted,
          destIsSpatialRoom: false,
          sourceIsSpatialRoom: true,
          subjectId: lesson?.subjectId,
        },
        pendingRoute: { view: 'lesson', lessonId },
        launchingLessonId: lessonId,
      });
    },
    [navigateDirect, soundMuted]
  );

  const handleNavigateNextLesson = useCallback(
    (lessonId: string) => navigateDirect({ view: 'lesson', lessonId }),
    [navigateDirect]
  );

  const handleExitLesson = useCallback(
    (lessonId: string, subjectId: SubjectId) => {
      const loc = findSubtopicForLesson(lessonId);
      if (loc) {
        navigateWithSwoop({
          view: 'subtopic',
          subjectId: loc.subjectId,
          subtopicId: loc.subtopic.id,
        });
      } else {
        navigateWithSwoop({ view: 'subject', subjectId });
      }
    },
    [navigateWithSwoop]
  );

  // Preserve existing `< Back` behavior from a 3D Subject Chamber (spawns outside that subject's archway)
  const handleBackFromChamberToGreatHall = useCallback(() => {
    markEnteredWorldInSession();
    clearPendingHallReturn();
    setActiveOdieReturnMode(null);
    navigateDirect({ view: 'home' });
  }, [navigateDirect]);

  // Tapping Odie on the top-right O-ring perch (from Room of Lessons, within a Lesson, or Subject Chamber):
  // Odie swoops off the ring into a golden portal (`mode: 'return-hall'`) and transports the player
  // to the Great Hall center-aisle entrance (`1-in-5` wing-gag MP4 or `4-in-5` live 3D vortex -> walk).
  const handleReturnToGreatHall = useCallback(() => {
    const activeFlight = flightStateRef.current;
    if (activeFlight?.request.mode === 'return-hall') {
      return;
    }

    const { mode } = consumeNextOdieReturnTrip();
    savePendingHallReturn(mode);
    setHasVisitedWorldInSession(true);
    setReturningFromSubtopicId(null);
    setLastVisitedSubjectId(null);
    setActiveOdieReturnMode(mode);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || getFireTvProfile().isFireTv) {
      navigateDirect({ view: 'home' });
      return;
    }

    if (!soundMuted) {
      unlockFlightAudio();
    }

    const fromPerch = measureActivePerchRect('right');
    const fromOrigin = readActivePerchOrigin();
    const id = ++flightCounterRef.current;

    setPerchEmpty(true);
    setFlightState({
      request: {
        id,
        mode: 'return-hall',
        fromPerch,
        fromSpot: fromOrigin.spot,
        fromOrigin,
        targetCard: fromPerch,
        fallbackDestSide: 'center',
        soundMuted,
        sourceIsSpatialRoom: route.view === 'subtopic' || route.view === 'subject',
        destIsSpatialRoom: true,
      },
      pendingRoute: { view: 'home' },
    });
  }, [navigateDirect, route.view, soundMuted]);

  const handleOdieReturnComplete = useCallback(() => {
    clearPendingHallReturn();
    setActiveOdieReturnMode(null);
  }, []);

  const overlay = (
    <BirdFlightOverlay
      flight={flightState?.request ?? null}
      stageRef={stageRef}
      onCommitRoute={handleCommitFlightRoute}
      onPerchHandover={handlePerchHandover}
      onComplete={handleFlightComplete}
      measureDestPerch={measureDestPerch}
    />
  );

  let screen: ReactNode;
  if (route.view === 'lesson') {
    const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
    screen = (
      <LessonPlayer
        lesson={lesson}
        savedProgress={progress.lessons[lesson.id]}
        teacherMode={false}
        onExit={(subjectId) => handleExitLesson(lesson.id, subjectId)}
        onGoHome={handleReturnToGreatHall}
        perchEmpty={perchEmpty}
        onNavigateLesson={handleNavigateNextLesson}
        onStepReached={handleStepReached}
        onLessonComplete={handleLessonComplete}
      />
    );
  } else if (route.view === 'subtopic') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    const subtopic =
      getSubtopicById(subject.id, route.subtopicId) ??
      getSubjectSubtopics(subject.id)[0];

    screen = (
      <SubtopicLessonsView
        key={`lessons-${subject.id}-${subtopic.id}`}
        subject={subject}
        subtopic={subtopic}
        progress={progress}
        onBackToSubject={() => handleReturnFromLessonsToChamber(subject.id)}
        onGoHome={handleReturnToGreatHall}
        onOpenLesson={handleOpenLesson}
        perchEmpty={perchEmpty}
        launchingLessonId={flightState?.launchingLessonId ?? null}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  } else if (route.view === 'subject') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    screen = (
      <SubtopicGridView
        key={`subtopics-${subject.id}`}
        subject={subject}
        progress={progress}
        onBack={handleBackFromChamberToGreatHall}
        onGoHome={handleReturnToGreatHall}
        onOpenSubtopic={(subtopicId) => handleOpenSubtopic(subject.id, subtopicId)}
        returningFromSubtopicId={returningFromSubtopicId}
        onReturnTransfigurationComplete={handleClearReturningSubtopic}
        perchEmpty={perchEmpty}
        wizardPresenceVisible={true}
        launchingSubtopicId={flightState?.launchingSubtopicId ?? null}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  } else {
    screen = (
      <GreatHallView
        progress={progress}
        returningFromSubjectId={lastVisitedSubjectId}
        odieReturnMode={activeOdieReturnMode}
        skipColdIntro={hasVisitedWorldInSession}
        onOdieReturnComplete={handleOdieReturnComplete}
        onEnterSubjectChamber={handleEnterSubjectChamber}
        onOpenLessonFromBoard={(_subjectId, _subtopicId, lessonId) =>
          navigateDirect({ view: 'lesson', lessonId })
        }
        onAcknowledgeKeyPresentation={handleAcknowledgeKeyPresentation}
        onCommitSouthGateOpen={handleCommitSouthGateOpen}
        onApplySouthGateCheat={handleApplySouthGateCheat}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  }

  // Only prewarm a hidden `<video preload="auto">` on desktop (skip on Fire TV & mobile touch
  // devices so iOS Safari never allocates two concurrent H.264 hardware decoders for the same 16 MB MP4).
  const shouldPrewarmReturnFilm =
    !getFireTvProfile().isFireTv &&
    !mobileViewport.isTouchDevice &&
    !mobileViewport.isMobilePortrait &&
    !mobileViewport.isMobileLandscape &&
    (route.view === 'subtopic' || route.view === 'lesson') &&
    isWingGagReturnTrip(loadOdieReturnTripCount() + 1);

  const isDarkWorldStage =
    route.view === 'home' ||
    route.view === 'subject' ||
    route.view === 'subtopic' ||
    Boolean(flightState?.request.destIsSpatialRoom);

  return (
    <div
      className={`h-dvh w-full overflow-hidden ${
        isDarkWorldStage ? 'bg-[#070B12]' : 'bg-[#F4ECE0]'
      }`}
    >
      <div
        ref={stageRef}
        data-testid="odyssey-camera-stage"
        className="relative isolate z-0 h-dvh w-full overflow-hidden"
      >
        {screen}
      </div>
      {overlay}
      {shouldPrewarmReturnFilm && (
        <video
          aria-hidden="true"
          muted
          playsInline
          preload="auto"
          src={BUILT_IN_RETURN_TO_PLAY_VIDEO_URL}
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-px w-px opacity-0"
        />
      )}
      {progressSaveError && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-[90] flex max-w-md -translate-x-1/2 items-center gap-3 rounded-xl border border-[#F3C979]/55 bg-[#1B140C]/95 px-4 py-2.5 text-xs text-[#FBF6EA] shadow-xl"
        >
          <span className="flex-1">{progressSaveError}</span>
          <button
            type="button"
            onClick={() => persistProgressNow(progressRef.current)}
            className="shrink-0 rounded-lg border border-[#F3C979]/50 bg-[#7B521D] px-2.5 py-1 font-semibold text-[#FFF8E8] hover:bg-[#936324]"
          >
            Retry Save
          </button>
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  const { route, navigate } = useHashRoute();

  const handleCloseDevGlbPreview = useCallback(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('glbPreview=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('glbPreview');
      url.hash = '#/';
      window.history.replaceState(null, '', url.toString());
    }
    navigate({ view: 'home' });
  }, [navigate]);

  useEffect(() => {
    if (import.meta.env.DEV && route.view === 'dev-glb-preview') {
      document.title = 'GLB Local Preview (Dev) — Odyssey';
    }
  }, [route.view]);

  if (import.meta.env.DEV && LazyDevGlbPreviewView && route.view === 'dev-glb-preview') {
    return (
      <Suspense
        fallback={
          <div className="flex h-dvh w-full items-center justify-center bg-[#1b2029] text-xs text-slate-300">
            Loading local GLB preview…
          </div>
        }
      >
        <LazyDevGlbPreviewView onClose={handleCloseDevGlbPreview} />
      </Suspense>
    );
  }

  return (
    <OdysseyGameApp
      route={route.view === 'dev-glb-preview' ? { view: 'home' } : route}
      navigate={navigate}
    />
  );
}
