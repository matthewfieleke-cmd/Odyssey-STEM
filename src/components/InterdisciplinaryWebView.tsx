import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  Compass,
  ExternalLink,
  Sparkles,
  X,
} from 'lucide-react';
import { getSubjectById } from '../data/subjects';
import type { RectBox } from '../engine/birdFlightMath';
import {
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeClusterVantagePose,
  computeGalaxyAnchorAlpha,
  computeGalaxyCorridorDistance,
  computeGalaxyVantagePose,
  computeSideBySideComparisonPose,
  computeStarMonolithBloom,
  computeStarVantagePose,
  computeSuperclusterOverviewPose,
  computeTetheredCousinCardSlots,
  computeWorldRayFromScreenPoint,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageCosmicAutopilot,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  getCosmicUniverseLayout,
  projectCosmicPointToScreen,
  resolveActiveSequentialStar,
  resolveCosmicLayoutOrientation,
  resolveFlightReticleHeading,
  smoothstep,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Distance,
  type CosmicScaleTier,
  type CosmicStarNode,
  type TetheredCousinCardSlot,
} from '../engine/cosmicUniverseMath';
import {
  createCosmicWebglStage,
  type CosmicWebglStageController,
  type TetheredCousinStrandTarget,
} from '../engine/cosmicWebglStage';
import {
  playCosmicStrandGlideAudio,
  playCousinResonanceChime,
  unlockFlightAudio,
} from '../engine/flightAudio';
import {
  createGalaxyLightBurstState,
  GalaxyLightBurstCanvasRenderer,
  stepGalaxyLightBurst,
  triggerGalaxyLightBurst,
  type GalaxyLightBurstKind,
} from '../engine/galaxyLightBurst';
import {
  computeGraphProgressOverlay,
  evalQuadraticBezier3D,
  resolveScreenLabelCollisions,
  type ConceptBridgeEdge,
  type ScreenLabelBox,
} from '../engine/interdisciplinaryGraph';
import type { OdieSpinObservation } from '../engine/odieCuriosity';
import { OdieCosmicWingCanvasController } from '../engine/odieCosmicWingRenderer';
import { resolveLessonPhenomenonPreview } from '../engine/phenomenonPreviews';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import {
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  quatToCssMatrix3d,
  stepCardSpinPhysics,
  type CardSpinBodyState,
} from '../engine/spatialCardSpinPhysics';
import { clamp, lerp, type Vec3 } from '../engine/spatialRoomMath';
import type { SubjectId, UserProgress } from '../types/curriculum';
import {
  FlightSoundToggle,
  OdysseyMascot,
  OdysseyWordmark,
} from './OdysseyBrand';
import {
  WebglContextRecoveryOverlay,
  useWebglContextRecovery,
} from './WebglContextRecoveryOverlay';
import { PhenomenonPreviewCard } from './PhenomenonPreviewCard';
import { renderScientificText } from './Term';
import { VirtualHapticScrollWheel } from './VirtualHapticScrollWheel';

export interface InterdisciplinaryWebViewProps {
  progress: UserProgress;
  initialSubjectId?: SubjectId | null;
  initialSubtopicId?: string | null;
  onSwitchToStandard: () => void;
  onOpenLesson: (lessonId: string, cardRect?: RectBox) => void;
  onOpenSubtopic: (subjectId: SubjectId, subtopicId: string) => void;
  perchEmpty?: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
}

interface CardGestureState {
  starId: string;
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTs: number;
  isSpinDragging: boolean;
  wasFastAtGrab: boolean;
}

interface FloatingBridgeCalloutItem {
  id: string;
  bridge: ConceptBridgeEdge;
  fromPos: Vec3;
  ctrlPos: Vec3;
  toPos: Vec3;
  label: string;
  pairLabel: string;
  colorA: string;
  colorB: string;
}

export const InterdisciplinaryWebView: React.FC<InterdisciplinaryWebViewProps> = ({
  progress,
  initialSubjectId = null,
  initialSubtopicId = null,
  onSwitchToStandard,
  onOpenLesson,
  onOpenSubtopic,
  perchEmpty = false,
  soundMuted,
  onToggleSound,
}) => {
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const isCompactMobile = viewport.w < 720;
  const viewportAspect = viewport.w / Math.max(1, viewport.h);
  const layoutOrientation = resolveCosmicLayoutOrientation(viewportAspect);

  const layout = useMemo(
    () => getCosmicUniverseLayout(layoutOrientation),
    [layoutOrientation]
  );
  const graph = layout.graph;
  const progressOverlay = useMemo(
    () => computeGraphProgressOverlay(graph, progress),
    [graph, progress]
  );

  // Low-frequency semantic UI state (updated ONLY when discrete focus or cosmic tier changes)
  const [cosmicTier, setCosmicTier] = useState<CosmicScaleTier>(() =>
    initialSubtopicId ? 'galaxy' : initialSubjectId ? 'cluster' : 'supercluster'
  );
  const [focusedSubjectId, setFocusedSubjectId] = useState<SubjectId | null>(
    () =>
      initialSubtopicId && layout.galaxyById[initialSubtopicId]
        ? layout.galaxyById[initialSubtopicId].subjectId
        : initialSubjectId
  );
  const [focusedGalaxyId, setFocusedGalaxyId] = useState<string | null>(
    initialSubtopicId
  );
  const [focusedStarId, setFocusedStarId] = useState<string | null>(() => {
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      return layout.galaxyById[initialSubtopicId].starIds[0] ?? null;
    }
    return null;
  });
  const [reticleGalaxyId, setReticleGalaxyId] = useState<string>(() =>
    initialSubtopicId && layout.galaxyById[initialSubtopicId]
      ? initialSubtopicId
      : layout.galaxies[0]?.id ?? ''
  );
  const [sheathGalaxyIdState, setSheathGalaxyIdState] = useState<string | null>(
    initialSubtopicId
  );
  const [selectedBridgeId, setSelectedBridgeId] = useState<string | null>(null);
  const [bridgeCycleIdx, setBridgeCycleIdx] = useState<number>(0);
  const [pulledCousinStarId, setPulledCousinStarId] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(() =>
    Boolean(!initialSubjectId && !initialSubtopicId)
  );
  const [mobileDockExpanded, setMobileDockExpanded] = useState<boolean>(false);
  const [hasExploredYet, setHasExploredYet] = useState<boolean>(false);
  const [isCameraInFlight, setIsCameraInFlight] = useState<boolean>(false);

  // Mounted pool of nearby blooming 3D monolith star cards
  const [mountedStarIds, setMountedStarIds] = useState<string[]>(() => {
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      return [...layout.galaxyById[initialSubtopicId].starIds];
    }
    return [];
  });

  // DOM & Engine Refs (zero React re-renders inside the 60fps animation loop)
  const stageRef = useRef<HTMLDivElement | null>(null);
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const webglStageRef = useRef<CosmicWebglStageController | null>(null);
  const odieWingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const odieWingRendererRef = useRef<OdieCosmicWingCanvasController | null>(null);
  const galaxyBurstCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const galaxyBurstStateRef = useRef(createGalaxyLightBurstState());
  const galaxyBurstRendererRef = useRef<GalaxyLightBurstCanvasRenderer | null>(null);
  const physicallyInsideGalaxyIdRef = useRef<string | null>(initialSubtopicId ?? null);

  const clusterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const galaxyBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const starCardBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const waypointBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bridgeCalloutBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reticleOverlayRef = useRef<HTMLDivElement | null>(null);

  const odieSpinObsRef = useRef<OdieSpinObservation | null>({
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

  const cameraRef = useRef(
    createCosmicFlightCamera(layout, {
      initialSubjectId,
      initialSubtopicId,
      isCompactViewport:
        typeof window !== 'undefined' ? window.innerWidth < 720 : false,
      viewportAspect:
        typeof window !== 'undefined'
          ? window.innerWidth / Math.max(1, window.innerHeight)
          : 1440 / 900,
    })
  );
  const wingsRef = useRef(createOdieCosmicWingState());
  const {
    contextLossState,
    stageRemountKey,
    handleContextLossChange,
    handleManualReload,
  } = useWebglContextRecovery();
  const spinBodiesRef = useRef<Map<string, CardSpinBodyState>>(new Map());
  const tactileRef = useRef<SpatialCardTactileController | null>(null);
  if (!tactileRef.current) {
    tactileRef.current = new SpatialCardTactileController();
  }
  if (!odieWingRendererRef.current) {
    odieWingRendererRef.current = new OdieCosmicWingCanvasController();
  }
  if (!galaxyBurstRendererRef.current) {
    galaxyBurstRendererRef.current = new GalaxyLightBurstCanvasRenderer();
  }

  const pulledCousinAnimRef = useRef<{
    starId: string | null;
    homeStarId: string | null;
    progress: number;
    startWorldPos: Vec3 | null;
    targetSlotPos: Vec3 | null;
    currentWorldPos: Vec3 | null;
    homeStartPos: Vec3 | null;
    homeSlotPos: Vec3 | null;
    currentHomePos: Vec3 | null;
  }>({
    starId: null,
    homeStarId: null,
    progress: 0,
    startWorldPos: null,
    targetSlotPos: null,
    currentWorldPos: null,
    homeStartPos: null,
    homeSlotPos: null,
    currentHomePos: null,
  });

  const clearPulledCousinAnim = useCallback(() => {
    pulledCousinAnimRef.current = {
      starId: null,
      homeStarId: null,
      progress: 0,
      startWorldPos: null,
      targetSlotPos: null,
      currentWorldPos: null,
      homeStartPos: null,
      homeSlotPos: null,
      currentHomePos: null,
    };
  }, []);

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    boost: false,
  });

  const hoverRef = useRef<{
    subjectId: SubjectId | null;
    galaxyId: string | null;
    streamId: string | null;
  }>({
    subjectId: null,
    galaxyId: null,
    streamId: null,
  });

  const skyDragRef = useRef({
    pointers: new Map<number, { x: number; y: number }>(),
    primaryId: null as number | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    isDragging: false,
    pinchLastDist: 0,
  });

  const cardGestureRef = useRef<CardGestureState | null>(null);
  const suppressCardClickUntilRef = useRef<number>(0);

  // Sync viewport dimensions on resize & re-frame full-universe overview if currently resting at overview
  useEffect(() => {
    const syncSize = () => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        webglStageRef.current?.resize(w, h);

        const cam = cameraRef.current;
        const ls = liveStateRef.current;
        if (
          ls.cosmicTier === 'supercluster' &&
          !ls.focusedSubjectId &&
          !ls.focusedGalaxyId &&
          !cam.autopilot
        ) {
          const overview = computeSuperclusterOverviewPose(0, w / h);
          cam.pos = { ...overview.pos };
          cam.yaw = overview.yaw;
          cam.pitch = overview.pitch;
          cam.targetYaw = overview.yaw;
          cam.targetPitch = overview.pitch;
        }
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  // Auto-fade the quiet first-visit navigation whisper after 9 seconds or upon first flight action
  useEffect(() => {
    if (hasExploredYet) return;
    const timer = window.setTimeout(() => setHasExploredYet(true), 9000);
    return () => window.clearTimeout(timer);
  }, [hasExploredYet]);

  // Respond strictly to deep-linked initialSubjectId / initialSubtopicId prop updates (never reset on viewport resize!)
  const prevDeepLinkRef = useRef({
    subjectId: initialSubjectId ?? null,
    subtopicId: initialSubtopicId ?? null,
  });
  useEffect(() => {
    const prev = prevDeepLinkRef.current;
    const nextSubjectId = initialSubjectId ?? null;
    const nextSubtopicId = initialSubtopicId ?? null;
    if (prev.subjectId === nextSubjectId && prev.subtopicId === nextSubtopicId) {
      return;
    }
    prevDeepLinkRef.current = { subjectId: nextSubjectId, subtopicId: nextSubtopicId };

    const cam = cameraRef.current;
    if (nextSubtopicId && layout.galaxyById[nextSubtopicId]) {
      const gal = layout.galaxyById[nextSubtopicId];
      const firstStar = gal.starIds[0] ? layout.starById[gal.starIds[0]] : null;
      const pose = computeGalaxyVantagePose(gal, cam.yaw, isCompactMobile);
      setFocusedSubjectId(gal.subjectId);
      setFocusedGalaxyId(gal.id);
      setFocusedStarId(firstStar?.id ?? null);
      setSelectedBridgeId(firstStar?.primaryBridgeId ?? null);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      setMountedStarIds([...gal.starIds]);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'galaxy',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: gal.subjectId,
        targetGalaxyId: gal.id,
        targetStarId: firstStar?.id ?? null,
      });
    } else if (nextSubjectId && layout.clusterById[nextSubjectId]) {
      const cl = layout.clusterById[nextSubjectId];
      const pose = computeClusterVantagePose(cl, cam.yaw, isCompactMobile);
      setFocusedSubjectId(cl.subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'cluster',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: cl.subjectId,
      });
    } else {
      const overview = computeSuperclusterOverviewPose(cam.yaw, viewportAspect);
      setFocusedSubjectId(null);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setPulledCousinStarId(null);
      setCosmicTier('supercluster');
      engageCosmicAutopilot(cam, {
        kind: 'overview',
        endPos: overview.pos,
        lookTargetEnd: overview.lookAt,
      });
    }
  }, [initialSubjectId, initialSubtopicId, isCompactMobile, viewportAspect, layout]);

  // Reframe untouched initial overview pose when viewport aspect changes (while preserving any active exploration!)
  useEffect(() => {
    if (
      hasExploredYet ||
      cosmicTier !== 'supercluster' ||
      focusedGalaxyId ||
      focusedSubjectId ||
      pulledCousinStarId
    ) {
      return;
    }
    const cam = cameraRef.current;
    if (cam.autopilot?.active) return;
    const overview = computeSuperclusterOverviewPose(0, viewportAspect);
    cam.pos = { ...overview.pos };
    cam.yaw = overview.yaw;
    cam.pitch = overview.pitch;
    cam.targetYaw = overview.yaw;
    cam.targetPitch = overview.pitch;
  }, [
    viewportAspect,
    hasExploredYet,
    cosmicTier,
    focusedGalaxyId,
    focusedSubjectId,
    pulledCousinStarId,
  ]);

  // Contextual cross-disciplinary bridges for the explorer's current star / galaxy / cluster neighborhood
  const contextualBridges = useMemo((): ConceptBridgeEdge[] => {
    if (focusedStarId && layout.starById[focusedStarId]) {
      const star = layout.starById[focusedStarId];
      const list = star.bridgeIds
        .map((id) => graph.bridgeById[id])
        .filter((b): b is ConceptBridgeEdge => Boolean(b));
      // Inside a galaxy's sequential lesson corridor, strictly reflect the currently reached lesson
      // so both the Cousin Card and Bridge Dock manifest only when reaching an appropriate connected lesson!
      if (cosmicTier === 'galaxy' || list.length > 0) return list;
    }
    if (focusedGalaxyId) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubtopicId === focusedGalaxyId ||
          b.targetSubtopicId === focusedGalaxyId
      );
      if (list.length > 0) return list;
    }
    if (sheathGalaxyIdState && layout.galaxyById[sheathGalaxyIdState]) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubtopicId === sheathGalaxyIdState ||
          b.targetSubtopicId === sheathGalaxyIdState
      );
      if (list.length > 0) return list;
    }
    if (focusedSubjectId) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubjectId === focusedSubjectId ||
          b.targetSubjectId === focusedSubjectId
      );
      if (list.length > 0) return list;
    }
    const curated = graph.bridges.filter((b) => b.isCuratedHighlight);
    return curated.length > 0 ? curated : graph.bridges;
  }, [
    cosmicTier,
    focusedStarId,
    focusedGalaxyId,
    sheathGalaxyIdState,
    focusedSubjectId,
    graph,
    layout.starById,
    layout.galaxyById,
  ]);

  const activeBridge: ConceptBridgeEdge | null = useMemo(() => {
    if (selectedBridgeId && graph.bridgeById[selectedBridgeId]) {
      return graph.bridgeById[selectedBridgeId];
    }
    if (contextualBridges.length === 0) return null;
    const safeIdx =
      ((bridgeCycleIdx % contextualBridges.length) + contextualBridges.length) %
      contextualBridges.length;
    return contextualBridges[safeIdx];
  }, [selectedBridgeId, graph.bridgeById, contextualBridges, bridgeCycleIdx]);

  // Identify the "local" star and the beckoning "cousin" star for the active bridge
  const activeBridgeEndpoints = useMemo(() => {
    if (!activeBridge) return null;
    const refGalaxyId = focusedGalaxyId ?? sheathGalaxyIdState;
    const sourceIsLocal =
      (focusedStarId && activeBridge.sourceLessonId === focusedStarId) ||
      (!focusedStarId &&
        refGalaxyId &&
        activeBridge.sourceSubtopicId === refGalaxyId) ||
      (!focusedStarId &&
        !refGalaxyId &&
        focusedSubjectId &&
        activeBridge.sourceSubjectId === focusedSubjectId);

    const targetIsLocal =
      (focusedStarId && activeBridge.targetLessonId === focusedStarId) ||
      (!focusedStarId &&
        refGalaxyId &&
        activeBridge.targetSubtopicId === refGalaxyId) ||
      (!focusedStarId &&
        !refGalaxyId &&
        focusedSubjectId &&
        activeBridge.targetSubjectId === focusedSubjectId);

    const useSourceAsHome = sourceIsLocal || !targetIsLocal;

    const homeStar =
      layout.starById[
        useSourceAsHome ? activeBridge.sourceLessonId : activeBridge.targetLessonId
      ] ?? null;
    const cousinStar =
      layout.starById[
        useSourceAsHome ? activeBridge.targetLessonId : activeBridge.sourceLessonId
      ] ?? null;
    const homeGalaxy =
      layout.galaxyById[
        useSourceAsHome
          ? activeBridge.sourceSubtopicId
          : activeBridge.targetSubtopicId
      ] ?? null;
    const cousinGalaxy =
      layout.galaxyById[
        useSourceAsHome
          ? activeBridge.targetSubtopicId
          : activeBridge.sourceSubtopicId
      ] ?? null;

    return {
      homeStar,
      cousinStar,
      homeGalaxy,
      cousinGalaxy,
      homeSubject: getSubjectById(
        useSourceAsHome ? activeBridge.sourceSubjectId : activeBridge.targetSubjectId
      ),
      cousinSubject: getSubjectById(
        useSourceAsHome ? activeBridge.targetSubjectId : activeBridge.sourceSubjectId
      ),
    };
  }, [
    activeBridge,
    focusedStarId,
    focusedGalaxyId,
    sheathGalaxyIdState,
    focusedSubjectId,
    layout.galaxyById,
    layout.starById,
  ]);

  // Quiet Shared-Principle Whisper on Explicitly Highlighted Gossamer Bridge (at most 1, zero at rest)
  const floatingBridgeCallouts = useMemo((): FloatingBridgeCalloutItem[] => {
    if (cosmicTier === 'galaxy') return [];
    if (!sheathGalaxyIdState || !layout.galaxyById[sheathGalaxyIdState]) {
      return [];
    }

    const matchingStream = layout.galaxyStreams.find(
      (st) =>
        st.galaxyA === sheathGalaxyIdState || st.galaxyB === sheathGalaxyIdState
    );
    if (!matchingStream) return [];

    const br = graph.bridgeById[matchingStream.featuredBridgeId];
    if (!br) return [];
    const subA =
      getSubjectById(matchingStream.subjectA)?.shortName ??
      matchingStream.subjectA;
    const subB =
      getSubjectById(matchingStream.subjectB)?.shortName ??
      matchingStream.subjectB;

    return [
      {
        id: `callout-${matchingStream.id}`,
        bridge: br,
        fromPos: matchingStream.fromPos,
        ctrlPos: matchingStream.ctrlPos,
        toPos: matchingStream.toPos,
        label: matchingStream.sharedPrincipleTitle,
        pairLabel: `${subA} ⇄ ${subB}`,
        colorA: matchingStream.colorA,
        colorB: matchingStream.colorB,
      },
    ];
  }, [
    cosmicTier,
    sheathGalaxyIdState,
    layout.galaxyById,
    layout.galaxyStreams,
    graph.bridgeById,
  ]);

  // Angled 3D Cousin Cards tethered nearby on outgoing two-color gossamer strands inside a galaxy (Q3)
  const tetheredCousinSlots = useMemo((): TetheredCousinCardSlot[] => {
    if (cosmicTier !== 'galaxy' || pulledCousinStarId) return [];
    const gal = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
    if (!gal) return [];
    const fStar = focusedStarId ? (layout.starById[focusedStarId] ?? null) : null;
    const orderedBridges =
      activeBridge && contextualBridges.some((b) => b.id === activeBridge.id)
        ? [
            activeBridge,
            ...contextualBridges.filter((b) => b.id !== activeBridge.id),
          ]
        : contextualBridges;
    return computeTetheredCousinCardSlots(
      layout,
      gal,
      fStar,
      orderedBridges,
      isCompactMobile
    );
  }, [
    cosmicTier,
    pulledCousinStarId,
    focusedGalaxyId,
    focusedStarId,
    activeBridge,
    contextualBridges,
    isCompactMobile,
    layout,
  ]);

  // Ensure all cards of the active galaxy's Curved 3D Spatial Room Arc + pulled cousin card are mounted
  const effectiveMountedStarIds = useMemo(() => {
    const set = new Set(mountedStarIds);
    if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
      for (const sid of layout.galaxyById[focusedGalaxyId].starIds) {
        set.add(sid);
      }
    }
    if (focusedStarId && cosmicTier === 'galaxy') set.add(focusedStarId);
    if (pulledCousinStarId) set.add(pulledCousinStarId);
    return Array.from(set);
  }, [
    mountedStarIds,
    focusedGalaxyId,
    layout.galaxyById,
    focusedStarId,
    cosmicTier,
    pulledCousinStarId,
  ]);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // ── Navigation, Reversible Fly-Out & One-Thumb Depth Scrubber Actions ─────

  const triggerGlideSound = useCallback(
    (durationSec = 1.45) => {
      if (!soundMuted) {
        unlockFlightAudio();
        playCosmicStrandGlideAudio(durationSec * 1000, false);
      }
    },
    [soundMuted]
  );

  const fireGalacticThresholdBurst = useCallback(
    (
      kind: GalaxyLightBurstKind,
      galaxyId: string | null,
      originNx = 0.5,
      originNy = 0.5
    ) => {
      const gal = galaxyId ? layout.galaxyById[galaxyId] : null;
      triggerGalaxyLightBurst(galaxyBurstStateRef.current, {
        kind,
        galaxyId,
        accentHex: gal?.accentHex ?? '#F3C979',
        secondaryHex: gal?.secondaryHex ?? '#38BDF8',
        originNx,
        originNy,
      });
      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }
    },
    [layout.galaxyById, soundMuted]
  );

  const handlePullBackOverview = useCallback(() => {
    setHasExploredYet(true);
    const cam = cameraRef.current;
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
    }

    if (physicallyInsideGalaxyIdRef.current) {
      const leavingGalId = physicallyInsideGalaxyIdRef.current;
      physicallyInsideGalaxyIdRef.current = null;
      fireGalacticThresholdBurst('exit', leavingGalId, 0.5, 0.5);
    }

    const pose = computeSuperclusterOverviewPose(cam.yaw, viewportAspect);
    setFocusedSubjectId(null);
    setFocusedGalaxyId(null);
    setFocusedStarId(null);
    setSelectedBridgeId(null);
    setCosmicTier('supercluster');
    setDockCollapsed(true);
    setMobileDockExpanded(false);
    triggerGlideSound(1.3);
    engageCosmicAutopilot(
      cam,
      {
        kind: 'reverse-out',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
      },
      reducedMotion
    );
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    fireGalacticThresholdBurst,
    viewportAspect,
    reducedMotion,
    triggerGlideSound,
  ]);

  /**
   * Step-by-step reversible perspective Fly-Out (Q10):
   *   • Comparing cousin card -> Releases cousin card back to its gossamer tether
   *   • Inside Galaxy (Sequential 3D Lesson Corridor) -> Fires Exit Light Burst & reverses perspective
   *     straight out of the galaxy into its parent Discipline Cluster!
   *   • Inside Cluster -> Reverses perspective straight back out to the Grand Universe Overview!
   */
  const handleFlyOutStep = useCallback(() => {
    setHasExploredYet(true);
    const cam = cameraRef.current;

    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
        const gal = layout.galaxyById[focusedGalaxyId];
        const fStar = focusedStarId ? layout.starById[focusedStarId] : null;
        const pose = fStar
          ? computeStarVantagePose(fStar, gal, cam.yaw, isCompactMobile)
          : computeGalaxyVantagePose(gal, cam.yaw, isCompactMobile);
        engageCosmicAutopilot(
          cam,
          {
            kind: fStar ? 'star' : 'galaxy',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: 0.72,
            targetSubjectId: gal.subjectId,
            targetGalaxyId: gal.id,
          },
          reducedMotion
        );
      }
      return;
    }

    if (cosmicTier === 'galaxy' || focusedGalaxyId) {
      const leavingGalId =
        physicallyInsideGalaxyIdRef.current ?? focusedGalaxyId ?? null;
      if (leavingGalId) {
        physicallyInsideGalaxyIdRef.current = null;
        fireGalacticThresholdBurst('exit', leavingGalId, 0.5, 0.5);
      }

      const parentSubj =
        (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]?.subjectId) ||
        focusedSubjectId ||
        evaluateCosmicContext(layout, cam).nearestCluster.subjectId;
      const cluster = layout.clusterById[parentSubj];
      if (cluster) {
        const pose = computeClusterVantagePose(cluster, cam.yaw, isCompactMobile);
        setFocusedSubjectId(cluster.subjectId);
        setFocusedGalaxyId(null);
        setFocusedStarId(null);
        setSelectedBridgeId(null);
        setCosmicTier('cluster');
        triggerGlideSound(1.25);
        engageCosmicAutopilot(
          cam,
          {
            kind: 'reverse-out',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            targetSubjectId: cluster.subjectId,
          },
          reducedMotion
        );
        return;
      }
    }

    handlePullBackOverview();
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    cosmicTier,
    focusedGalaxyId,
    focusedStarId,
    focusedSubjectId,
    layout,
    isCompactMobile,
    reducedMotion,
    triggerGlideSound,
    fireGalacticThresholdBurst,
    handlePullBackOverview,
  ]);

  const handleFlyToCluster = useCallback(
    (subjectId: SubjectId) => {
      setHasExploredYet(true);
      const cluster = layout.clusterById[subjectId];
      if (!cluster) return;
      if (physicallyInsideGalaxyIdRef.current) {
        const leavingGalId = physicallyInsideGalaxyIdRef.current;
        physicallyInsideGalaxyIdRef.current = null;
        fireGalacticThresholdBurst('exit', leavingGalId, 0.5, 0.5);
      }
      const cam = cameraRef.current;
      const pose = computeClusterVantagePose(cluster, cam.yaw, isCompactMobile);
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setSelectedBridgeId(null);
      setBridgeCycleIdx(0);
      setCosmicTier('cluster');
      triggerGlideSound(1.35);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'cluster',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: subjectId,
        },
        reducedMotion
      );
    },
    [
      layout.clusterById,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
      fireGalacticThresholdBurst,
    ]
  );

  const handleFlyToGalaxy = useCallback(
    (galaxyId: string, preferredStarId?: string | null) => {
      setHasExploredYet(true);
      const galaxy = layout.galaxyById[galaxyId];
      if (!galaxy) return;
      if (
        physicallyInsideGalaxyIdRef.current &&
        physicallyInsideGalaxyIdRef.current !== galaxy.id
      ) {
        const leavingGalId = physicallyInsideGalaxyIdRef.current;
        physicallyInsideGalaxyIdRef.current = null;
        fireGalacticThresholdBurst('exit', leavingGalId, 0.5, 0.5);
      }
      const cam = cameraRef.current;
      const targetStar = preferredStarId ? layout.starById[preferredStarId] : null;
      const pose = targetStar
        ? computeStarVantagePose(targetStar, galaxy, cam.yaw, isCompactMobile)
        : computeGalaxyVantagePose(galaxy, cam.yaw, isCompactMobile);
      const firstOrPrefStar =
        targetStar ??
        (galaxy.starIds[0] ? layout.starById[galaxy.starIds[0]] : null);
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(galaxy.subjectId);
      setFocusedGalaxyId(galaxy.id);
      setFocusedStarId(firstOrPrefStar?.id ?? null);
      setSelectedBridgeId(firstOrPrefStar?.primaryBridgeId ?? null);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      setDockCollapsed(false);
      setMountedStarIds([...galaxy.starIds]);
      triggerGlideSound(1.35);
      if (reducedMotion && physicallyInsideGalaxyIdRef.current !== galaxy.id) {
        physicallyInsideGalaxyIdRef.current = galaxy.id;
        fireGalacticThresholdBurst('enter', galaxy.id, 0.5, 0.5);
      }
      engageCosmicAutopilot(
        cam,
        {
          kind: 'galaxy',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: galaxy.subjectId,
          targetGalaxyId: galaxy.id,
          targetStarId: firstOrPrefStar?.id ?? null,
        },
        reducedMotion
      );
    },
    [
      layout.galaxyById,
      layout.starById,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
      fireGalacticThresholdBurst,
    ]
  );

  const handleFocusStarCard = useCallback(
    (star: CosmicStarNode) => {
      setHasExploredYet(true);
      const galaxy = layout.galaxyById[star.galaxyId];
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(star.subjectId);
      setFocusedGalaxyId(star.galaxyId);
      setFocusedStarId(star.id);
      setSelectedBridgeId(star.primaryBridgeId);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }

      if (galaxy) {
        const cam = cameraRef.current;
        const pose = computeStarVantagePose(star, galaxy, cam.yaw, isCompactMobile);
        engageCosmicAutopilot(
          cam,
          {
            kind: 'star',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: 0.72,
            targetSubjectId: star.subjectId,
            targetGalaxyId: galaxy.id,
            targetStarId: star.id,
          },
          reducedMotion
        );
      }
    },
    [
      layout.galaxyById,
      soundMuted,
      isCompactMobile,
      reducedMotion,
      clearPulledCousinAnim,
    ]
  );

  /**
   * Steps along the warm golden sequential lesson path inside the current galaxy's
   * Curved 3D Spatial Room Card Arc (`delta = -1` or `+1`).
   */
  const handleStepGoldenSequenceCard = useCallback(
    (delta: number) => {
      if (!focusedGalaxyId || !layout.galaxyById[focusedGalaxyId]) return;
      const gal = layout.galaxyById[focusedGalaxyId];
      if (gal.starIds.length === 0) return;
      const curIdx = focusedStarId ? gal.starIds.indexOf(focusedStarId) : 0;
      const safeCur = curIdx >= 0 ? curIdx : 0;
      const nextIdx =
        ((safeCur + delta) % gal.starIds.length + gal.starIds.length) %
        gal.starIds.length;
      const nextStar = layout.starById[gal.starIds[nextIdx]];
      if (nextStar) {
        handleFocusStarCard(nextStar);
      }
    },
    [focusedGalaxyId, focusedStarId, layout.galaxyById, layout.starById, handleFocusStarCard]
  );

  /**
   * 1-Tap Pull Side-by-Side Comparison (Q4):
   * Reels an Angled 3D Cousin Card smoothly down its gossamer strand right beside the
   * focused home lesson card while framing both 3D cards symmetrically above the
   * spelled-out connection bridge!
   */
  const handlePullCousinCardSideBySide = useCallback(
    (bridge: ConceptBridgeEdge, startTetherPos?: Vec3) => {
      setHasExploredYet(true);
      const fromSource =
        (focusedStarId && bridge.sourceLessonId === focusedStarId) ||
        (!focusedStarId &&
          focusedGalaxyId &&
          bridge.sourceSubtopicId === focusedGalaxyId) ||
        (bridge.targetLessonId !== focusedStarId &&
          focusedGalaxyId &&
          bridge.sourceSubtopicId === focusedGalaxyId);

      const homeStar =
        layout.starById[fromSource ? bridge.sourceLessonId : bridge.targetLessonId];
      const cousinStar =
        layout.starById[fromSource ? bridge.targetLessonId : bridge.sourceLessonId];
      if (!homeStar || !cousinStar) return;

      const homeGal = layout.galaxyById[homeStar.galaxyId];
      if (!homeGal) return;

      const cam = cameraRef.current;
      const pairPose = computeSideBySideComparisonPose(
        homeGal,
        homeStar,
        cam.yaw,
        isCompactMobile
      );

      setSelectedBridgeId(bridge.id);
      setFocusedSubjectId(homeStar.subjectId);
      setFocusedGalaxyId(homeStar.galaxyId);
      setFocusedStarId(homeStar.id);
      setCosmicTier('galaxy');
      setPulledCousinStarId(cousinStar.id);
      setDockCollapsed(false);
      if (isCompactMobile) {
        setMobileDockExpanded(true);
      }

      const originPos = startTetherPos
        ? { ...startTetherPos }
        : { ...cousinStar.position };

      pulledCousinAnimRef.current = {
        starId: cousinStar.id,
        homeStarId: homeStar.id,
        progress: reducedMotion ? 1 : 0.14,
        startWorldPos: originPos,
        targetSlotPos: pairPose.cousinSlotPos,
        currentWorldPos: reducedMotion ? { ...pairPose.cousinSlotPos } : originPos,
        homeStartPos: { ...homeStar.position },
        homeSlotPos: pairPose.homeSlotPos,
        currentHomePos: reducedMotion
          ? { ...pairPose.homeSlotPos }
          : { ...homeStar.position },
      };

      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }

      engageCosmicAutopilot(
        cam,
        {
          kind: 'star',
          endPos: pairPose.camPos,
          lookTargetEnd: pairPose.lookAt,
          durationSec: 0.76,
          targetSubjectId: homeStar.subjectId,
          targetGalaxyId: homeGal.id,
          targetStarId: homeStar.id,
        },
        reducedMotion
      );
    },
    [
      focusedStarId,
      focusedGalaxyId,
      layout.starById,
      layout.galaxyById,
      isCompactMobile,
      reducedMotion,
      soundMuted,
    ]
  );

  const handleToggleCompareCousin = useCallback(() => {
    setHasExploredYet(true);
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
        const gal = layout.galaxyById[focusedGalaxyId];
        const fStar = focusedStarId ? layout.starById[focusedStarId] : null;
        const cam = cameraRef.current;
        const pose = fStar
          ? computeStarVantagePose(fStar, gal, cam.yaw, isCompactMobile)
          : computeGalaxyVantagePose(gal, cam.yaw, isCompactMobile);
        engageCosmicAutopilot(
          cam,
          {
            kind: fStar ? 'star' : 'galaxy',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: 0.72,
            targetSubjectId: gal.subjectId,
            targetGalaxyId: gal.id,
          },
          reducedMotion
        );
      }
      return;
    }

    if (!activeBridge) return;
    const matchingSlot = tetheredCousinSlots.find(
      (s) => s.bridge.id === activeBridge.id
    );
    handlePullCousinCardSideBySide(activeBridge, matchingSlot?.tetherWorldPos);
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    focusedGalaxyId,
    focusedStarId,
    layout.galaxyById,
    layout.starById,
    isCompactMobile,
    reducedMotion,
    activeBridge,
    tetheredCousinSlots,
    handlePullCousinCardSideBySide,
  ]);

  const handleRideGossamerStrand = useCallback(
    (bridgeOverride?: ConceptBridgeEdge) => {
      setHasExploredYet(true);
      const br = bridgeOverride ?? activeBridge;
      if (!br) return;
      const cam = cameraRef.current;
      setPulledCousinStarId(null);
      clearPulledCousinAnim();

      const result = engageStrandRideAutopilot(
        cam,
        layout,
        br,
        focusedSubjectId,
        focusedGalaxyId,
        isCompactMobile,
        reducedMotion
      );
      if (result) {
        if (
          physicallyInsideGalaxyIdRef.current &&
          physicallyInsideGalaxyIdRef.current !== result.destinationGalaxy.id
        ) {
          const leavingGalId = physicallyInsideGalaxyIdRef.current;
          physicallyInsideGalaxyIdRef.current = null;
          fireGalacticThresholdBurst('exit', leavingGalId, 0.5, 0.5);
        }
        if (reducedMotion) {
          physicallyInsideGalaxyIdRef.current = result.destinationGalaxy.id;
          fireGalacticThresholdBurst('enter', result.destinationGalaxy.id, 0.5, 0.5);
        }
        setFocusedSubjectId(result.destinationGalaxy.subjectId);
        setFocusedGalaxyId(result.destinationGalaxy.id);
        setFocusedStarId(result.destinationStarId);
        setSelectedBridgeId(br.id);
        setCosmicTier('galaxy');
        setDockCollapsed(false);
        setMountedStarIds([...result.destinationGalaxy.starIds]);
        triggerGlideSound(1.65);
      }
    },
    [
      activeBridge,
      layout,
      focusedSubjectId,
      focusedGalaxyId,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
      fireGalacticThresholdBurst,
    ]
  );

  const handleCycleBridge = useCallback(
    (delta: number) => {
      if (contextualBridges.length === 0) return;
      const cur = activeBridge
        ? Math.max(
            0,
            contextualBridges.findIndex((b) => b.id === activeBridge.id)
          )
        : bridgeCycleIdx;
      const next =
        ((cur + delta) % contextualBridges.length + contextualBridges.length) %
        contextualBridges.length;
      const nextBridge = contextualBridges[next];
      setBridgeCycleIdx(next);
      setSelectedBridgeId(nextBridge.id);
      if (pulledCousinStarId) {
        handlePullCousinCardSideBySide(nextBridge);
      }
    },
    [
      contextualBridges,
      activeBridge,
      bridgeCycleIdx,
      pulledCousinStarId,
      handlePullCousinCardSideBySide,
    ]
  );

  // ── Mobile Right-Edge Virtual Haptic Scroll Wheel Depth Thrust Handler ────

  const handleVirtualWheelThrust = useCallback(
    (thrustUnits: number) => {
      setHasExploredYet(true);
      const cam = cameraRef.current;
      const ctxSnap = evaluateCosmicContext(layout, cam);
      const attractorGal =
        (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) ||
        (hoverRef.current.galaxyId &&
          layout.galaxyById[hoverRef.current.galaxyId]) ||
        (reticleGalaxyId && layout.galaxyById[reticleGalaxyId]) ||
        null;
      const activeCorridorGal =
        !pulledCousinStarId &&
        cosmicTier === 'galaxy' &&
        focusedGalaxyId &&
        layout.galaxyById[focusedGalaxyId]
          ? layout.galaxyById[focusedGalaxyId]
          : null;
      const effectiveWheelThrust = activeCorridorGal
        ? thrustUnits * 0.42
        : thrustUnits;
      applyCosmicDepthThrust(
        cam,
        clamp(effectiveWheelThrust, -680, 680),
        ctxSnap.nearestGalaxyDist,
        attractorGal?.position,
        null,
        activeCorridorGal
      );
    },
    [layout, focusedGalaxyId, reticleGalaxyId, pulledCousinStarId, cosmicTier]
  );

  // ── Window Keyboard Flight Controls (WASD + Arrows + Space/E/Q + H + Escape) ─
  const latestUiActionsRef = useRef({
    handleFlyOutStep,
    handleCycleBridge,
    handleStepGoldenSequenceCard,
    pulledCousinStarId,
    cosmicTier,
    focusedSubjectId,
    focusedGalaxyId,
  });
  latestUiActionsRef.current = {
    handleFlyOutStep,
    handleCycleBridge,
    handleStepGoldenSequenceCard,
    pulledCousinStarId,
    cosmicTier,
    focusedSubjectId,
    focusedGalaxyId,
  };

  useEffect(() => {
    const isTypingElement = (t: EventTarget | null) => {
      if (!(t instanceof HTMLElement)) return false;
      const tag = t.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        t.isContentEditable
      );
    };

    const setKey = (code: string, key: string, pressed: boolean): boolean => {
      const k = keysRef.current;
      if (code === 'KeyW' || key === 'ArrowUp') {
        k.forward = pressed;
        return true;
      }
      if (code === 'KeyS' || key === 'ArrowDown') {
        k.backward = pressed;
        return true;
      }
      if (code === 'KeyA' || key === 'ArrowLeft') {
        k.left = pressed;
        return true;
      }
      if (code === 'KeyD' || key === 'ArrowRight') {
        k.right = pressed;
        return true;
      }
      if (code === 'KeyE' || code === 'Space') {
        k.up = pressed;
        return true;
      }
      if (code === 'KeyQ') {
        k.down = pressed;
        return true;
      }
      if (key === 'Shift') {
        k.boost = pressed;
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingElement(e.target)) return;
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        const act = latestUiActionsRef.current;
        if (
          act.pulledCousinStarId ||
          act.cosmicTier !== 'supercluster' ||
          act.focusedSubjectId ||
          act.focusedGalaxyId
        ) {
          act.handleFlyOutStep();
        }
        return;
      }
      if (e.key === '[' || e.key === 'PageUp') {
        latestUiActionsRef.current.handleCycleBridge(-1);
        return;
      }
      if (e.key === ']' || e.key === 'PageDown') {
        latestUiActionsRef.current.handleCycleBridge(1);
        return;
      }
      if (setKey(e.code, e.key, true)) {
        setHasExploredYet(true);
        if (e.code === 'Space' || e.key.startsWith('Arrow')) {
          e.preventDefault();
        }
        if (cameraRef.current.autopilot) {
          cameraRef.current.autopilot = null;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKey(e.code, e.key, false);
    };

    const clearKeys = () => {
      keysRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        boost: false,
      };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      tactileRef.current?.silenceAll();
    };
  }, []);

  // Keep latest reactive snapshot in a ref so HUD state updates never tear down the Three.js WebGL stage
  const liveStateRef = useRef({
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    activeBridge,
    pulledCousinStarId,
    tetheredCousinSlots,
    floatingBridgeCallouts,
    effectiveMountedStarIds,
    isCompactMobile,
    dockCollapsed,
    mobileDockExpanded,
    soundMuted,
    cosmicTier,
  });
  liveStateRef.current = {
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    activeBridge,
    pulledCousinStarId,
    tetheredCousinSlots,
    floatingBridgeCallouts,
    effectiveMountedStarIds,
    isCompactMobile,
    dockCollapsed,
    mobileDockExpanded,
    soundMuted,
    cosmicTier,
  };

  // Sync progress overlay changes to WebGL stage without recreating scene
  useEffect(() => {
    webglStageRef.current?.syncProgress(progressOverlay);
  }, [progressOverlay]);

  // Project newly mounted Tethered 3D Cousin Cards synchronously before paint when reaching a connected lesson
  useLayoutEffect(() => {
    if (tetheredCousinSlots.length === 0) return;
    const host = stageRef.current;
    const vw = host ? host.clientWidth : window.innerWidth;
    const vh = host ? host.clientHeight : window.innerHeight;
    if (vw <= 0 || vh <= 0) return;

    const cam = cameraRef.current;
    const activeGalNode = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
    if (!activeGalNode) return;

    const activeGalDist = computeGalaxyCorridorDistance(cam.pos, activeGalNode);
    const activeGalaxyCardBloom = computeStarMonolithBloom(clamp(activeGalDist, 120, 220), {
      distToHomeGalaxy: activeGalDist,
      isCompactViewport: isCompactMobile,
      inwardFlightProgress01:
        cam.autopilot?.active &&
        (cam.autopilot.kind === 'galaxy' || cam.autopilot.kind === 'strand-ride')
          ? cam.autopilot.elapsedSec / Math.max(0.01, cam.autopilot.durationSec)
          : null,
    });
    const seqReachedSnap = resolveActiveSequentialStar(
      layout,
      activeGalNode,
      cam.pos,
      isCompactMobile
    );
    const cousinBloomAlpha =
      smoothstep(0.35, 0.92, activeGalaxyCardBloom) *
      (seqReachedSnap?.cousinManifestAlpha01 ?? 0);

    const safeTop = isCompactMobile ? 64 : 62;
    const safeBottom =
      vh -
      (dockCollapsed
        ? 52
        : isCompactMobile
          ? mobileDockExpanded
            ? 198
            : 78
          : 152);
    const safeLeft = isCompactMobile ? 12 : 24;
    const safeRight = vw - (isCompactMobile ? 54 : 24);
    const halfCousinW = isCompactMobile ? 68 : 93;
    const halfCousinH = isCompactMobile ? 33 : 40;

    for (const slot of tetheredCousinSlots) {
      const btn = waypointBtnRefs.current[slot.bridge.id];
      if (!btn) continue;
      if (cousinBloomAlpha <= 0.03 || pulledCousinStarId) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      const p = projectCosmicPointToScreen(slot.tetherWorldPos, cam, vw, vh);
      const homeProj = projectCosmicPointToScreen(slot.homeStar.position, cam, vw, vh);
      if (!p.inFront || !homeProj.inFront || homeProj.depthZ < 46) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      const cx = clamp(
        p.sx,
        safeLeft + halfCousinW + 4,
        Math.max(safeLeft + halfCousinW + 8, safeRight - halfCousinW - 4)
      );
      const minCy = safeTop + halfCousinH + 24;
      const maxCy = Math.max(minCy, safeBottom - halfCousinH - 20);
      const cy = clamp(p.sy, minCy, maxCy);
      const sc = clamp(
        (isCompactMobile ? 0.86 : 0.94) * (0.65 + 0.35 * cousinBloomAlpha),
        0.60,
        1.0
      );
      btn.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
        1
      )}px, 0) translate(-50%, -50%) perspective(820px) rotateY(${slot.tiltYawDeg.toFixed(
        1
      )}deg) rotateX(${slot.tiltPitchDeg.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      btn.style.opacity = (0.97 * cousinBloomAlpha).toFixed(2);
      btn.style.pointerEvents = cousinBloomAlpha > 0.45 ? 'auto' : 'none';
      btn.style.zIndex = '912';
    }
  }, [
    tetheredCousinSlots,
    focusedGalaxyId,
    pulledCousinStarId,
    isCompactMobile,
    dockCollapsed,
    mobileDockExpanded,
    layout,
  ]);

  const prevLayoutOrientationRef = useRef(layout.orientation);

  // ── Mount Three.js WebGL 360° Cosmic Stage & Unified 60fps Simulation Loop ─
  useEffect(() => {
    const mountEl = webglMountRef.current;
    if (!mountEl) return;

    const stageEl = stageRef.current;
    const initVw = stageEl ? stageEl.clientWidth : window.innerWidth;
    const initVh = stageEl ? stageEl.clientHeight : window.innerHeight;

    // If viewport crossed between landscape desktop and portrait mobile, re-anchor camera to the new 3D cluster layout
    if (prevLayoutOrientationRef.current !== layout.orientation) {
      prevLayoutOrientationRef.current = layout.orientation;
      const cam = cameraRef.current;
      const ls = liveStateRef.current;
      cam.autopilot = null;
      cam.velocity = { x: 0, y: 0, z: 0 };
      if (ls.focusedGalaxyId && layout.galaxyById[ls.focusedGalaxyId]) {
        const gal = layout.galaxyById[ls.focusedGalaxyId];
        const pose = computeGalaxyVantagePose(gal, 0, layout.orientation === 'portrait');
        cam.pos = { ...pose.pos };
        cam.yaw = pose.yaw;
        cam.pitch = pose.pitch;
        cam.targetYaw = pose.yaw;
        cam.targetPitch = pose.pitch;
      } else if (ls.focusedSubjectId && layout.clusterById[ls.focusedSubjectId]) {
        const cl = layout.clusterById[ls.focusedSubjectId];
        const pose = computeClusterVantagePose(cl, 0, layout.orientation === 'portrait');
        cam.pos = { ...pose.pos };
        cam.yaw = pose.yaw;
        cam.pitch = pose.pitch;
        cam.targetYaw = pose.yaw;
        cam.targetPitch = pose.pitch;
      } else {
        const overview = computeSuperclusterOverviewPose(
          0,
          Math.max(1, initVw) / Math.max(1, initVh)
        );
        cam.pos = { ...overview.pos };
        cam.yaw = overview.yaw;
        cam.pitch = overview.pitch;
        cam.targetYaw = overview.yaw;
        cam.targetPitch = overview.pitch;
      }
    }

    const webglStage = createCosmicWebglStage(mountEl, layout, progressOverlay, {
      onContextLossChange: handleContextLossChange,
    });
    webglStageRef.current = webglStage;

    if (stageEl) {
      webglStage.resize(stageEl.clientWidth, stageEl.clientHeight);
    }

    const domStyleCache = new WeakMap<
      HTMLElement,
      { tf: string; op: string; pe: string; zi: string }
    >();

    const writeOverlayStyle = (
      el: HTMLElement | null | undefined,
      tf: string,
      op: string,
      pe: 'auto' | 'none',
      zi: string
    ) => {
      if (!el) return;
      const prev = domStyleCache.get(el);
      if (!prev) {
        domStyleCache.set(el, { tf, op, pe, zi });
        if (tf) el.style.transform = tf;
        el.style.opacity = op;
        el.style.pointerEvents = pe;
        if (zi) el.style.zIndex = zi;
        return;
      }
      if (tf && (prev.tf !== tf || !el.style.transform)) {
        el.style.transform = tf;
        prev.tf = tf;
      }
      if (prev.op !== op || el.style.opacity !== op) {
        el.style.opacity = op;
        prev.op = op;
      }
      if (prev.pe !== pe || el.style.pointerEvents !== pe) {
        el.style.pointerEvents = pe;
        prev.pe = pe;
      }
      if (zi && (prev.zi !== zi || el.style.zIndex !== zi)) {
        el.style.zIndex = zi;
        prev.zi = zi;
      }
    };

    let lastNowMs = 0;
    let elapsedSec = 0;
    let poolSyncAccumSec = 0.2;
    let lastStarPoolKey = '';
    let lastReticleGalId = '';
    let lastSheathGalId: string | null = null;
    let lastInFlightBool = false;
    let cumulativeSpinPhase = 0;
    let disposed = false;

    const tick = (nowMs: number) => {
      if (disposed) return;

      if (document.hidden) {
        lastNowMs = nowMs;
        webglStage.scheduleNextFrame(tick);
        return;
      }

      const dtSec = lastNowMs
        ? clamp((nowMs - lastNowMs) / 1000, 0.004, 0.24)
        : 0.016;
      const physicsDtSec = Math.min(dtSec, 0.064);
      lastNowMs = nowMs;
      elapsedSec += dtSec;
      poolSyncAccumSec += dtSec;

      const host = stageRef.current;
      const vw = host ? host.clientWidth : window.innerWidth;
      const vh = host ? host.clientHeight : window.innerHeight;
      if (vw <= 0 || vh <= 0) {
        webglStage.scheduleNextFrame(tick);
        return;
      }

      const cam = cameraRef.current;
      const ls = liveStateRef.current;

      // 1. Evaluate continuous 3D cosmic proximity context
      const ctxSnap = evaluateCosmicContext(layout, cam);

      // 2. Step 6-DOF Free-Flight Camera & Autopilot Spline
      const flightMetrics = stepCosmicFlightCamera(cam, dtSec, {
        keys: keysRef.current,
        isPointerDragging: skyDragRef.current.isDragging,
        nearestGalaxyDist: ctxSnap.nearestGalaxyDist,
        reducedMotion,
      });

      const inFlightNow =
        Boolean(cam.autopilot?.active) || flightMetrics.speed > 26;
      if (inFlightNow !== lastInFlightBool) {
        lastInFlightBool = inFlightNow;
        setIsCameraInFlight(inFlightNow);
      }

      // Synchronize discrete cosmic scale tier, sequential reached lesson, & neighborhood focus
      if (!cam.autopilot) {
        if (ctxSnap.tier !== ls.cosmicTier && !ls.pulledCousinStarId) {
          setCosmicTier(ctxSnap.tier);
          if (ctxSnap.tier === 'galaxy') {
            setFocusedSubjectId(ctxSnap.nearestGalaxy.subjectId);
            setFocusedGalaxyId(ctxSnap.nearestGalaxy.id);
            setDockCollapsed(false);
            setFocusedStarId(ctxSnap.nearestStar.id);
            setSelectedBridgeId(ctxSnap.nearestStar.primaryBridgeId);
            setBridgeCycleIdx(0);
          } else if (ctxSnap.tier === 'cluster') {
            setFocusedSubjectId(ctxSnap.nearestCluster.subjectId);
            setFocusedGalaxyId(null);
            setFocusedStarId(null);
            setSelectedBridgeId(null);
          } else {
            setFocusedSubjectId(null);
            setFocusedGalaxyId(null);
            setFocusedStarId(null);
            setSelectedBridgeId(null);
          }
        } else if (
          ctxSnap.tier === 'galaxy' &&
          !ls.pulledCousinStarId &&
          ls.focusedGalaxyId !== ctxSnap.nearestGalaxy.id &&
          ctxSnap.nearestGalaxyDist < (ls.isCompactMobile ? 315 : 265)
        ) {
          setFocusedSubjectId(ctxSnap.nearestGalaxy.subjectId);
          setFocusedGalaxyId(ctxSnap.nearestGalaxy.id);
          setFocusedStarId(ctxSnap.nearestStar.id);
          setSelectedBridgeId(ctxSnap.nearestStar.primaryBridgeId);
          setBridgeCycleIdx(0);
        } else if (
          ctxSnap.tier === 'galaxy' &&
          !ls.pulledCousinStarId &&
          ls.focusedGalaxyId
        ) {
          const inhabitedGal = layout.galaxyById[ls.focusedGalaxyId];
          if (inhabitedGal) {
            const seqSnap = resolveActiveSequentialStar(
              layout,
              inhabitedGal,
              cam.pos,
              ls.isCompactMobile
            );
            if (seqSnap && seqSnap.star.id !== ls.focusedStarId) {
              setFocusedStarId(seqSnap.star.id);
              setSelectedBridgeId(seqSnap.star.primaryBridgeId);
              setBridgeCycleIdx(0);
              tactileRef.current?.onWheelDetentTick(0.32, ls.soundMuted);
            }
          }
        }
      }

      // 2B. Resolve Flight Reticle Heading & Gossamer Sheath (strictly on explicit galaxy hover or active galaxy focus so open space stays serene)
      const reticleSnap = resolveFlightReticleHeading(layout, cam, {
        hoveredGalaxyId: hoverRef.current.galaxyId,
        hoveredSubjectId: hoverRef.current.subjectId,
        focusedGalaxyId: ls.focusedGalaxyId,
        focusedSubjectId: ls.focusedSubjectId,
        allowReticleAutoSheath: false,
      });

      if (reticleSnap.targetGalaxy.id !== lastReticleGalId) {
        lastReticleGalId = reticleSnap.targetGalaxy.id;
        setReticleGalaxyId(reticleSnap.targetGalaxy.id);
      }
      if (reticleSnap.sheathActiveGalaxyId !== lastSheathGalId) {
        lastSheathGalId = reticleSnap.sheathActiveGalaxyId;
        setSheathGalaxyIdState(reticleSnap.sheathActiveGalaxyId);
      }

      // Periodically refresh mounted nearby star pool (~6 Hz) when flying freely through space
      if (poolSyncAccumSec >= 0.16) {
        poolSyncAccumSec = 0;

        const nearbyStars: Array<{ id: string; d: number }> = [];
        for (let i = 0; i < layout.stars.length; i++) {
          const s = layout.stars[i];
          const dx = s.position.x - cam.pos.x;
          const dy = s.position.y - cam.pos.y;
          const dz = s.position.z - cam.pos.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < 960 * 960) {
            nearbyStars.push({ id: s.id, d: dSq });
          }
        }
        nearbyStars.sort((a, b) => a.d - b.d);
        const topStarIds = nearbyStars.slice(0, 14).map((x) => x.id);
        const starKey = topStarIds.slice().sort().join(',');
        if (starKey !== lastStarPoolKey) {
          lastStarPoolKey = starKey;
          setMountedStarIds(topStarIds);
        }
      }

      // 3. Step Pulled Side-by-Side Cousin Card & Home Card 3D World Trajectories (Q4)
      const pullAnim = pulledCousinAnimRef.current;
      let livePulledWorldPos: Vec3 | null = null;
      let livePulledHomePos: Vec3 | null = null;
      if (
        ls.pulledCousinStarId &&
        pullAnim.starId === ls.pulledCousinStarId &&
        pullAnim.targetSlotPos
      ) {
        const startOrigin =
          pullAnim.startWorldPos ??
          layout.starById[ls.pulledCousinStarId]?.position;
        if (startOrigin) {
          pullAnim.progress = reducedMotion
            ? 1
            : clamp(pullAnim.progress + dtSec * 1.9, 0, 1);
          const easedPull = smoothstep(0, 1, pullAnim.progress);
          livePulledWorldPos = {
            x: lerp(startOrigin.x, pullAnim.targetSlotPos.x, easedPull),
            y: lerp(startOrigin.y, pullAnim.targetSlotPos.y, easedPull),
            z: lerp(startOrigin.z, pullAnim.targetSlotPos.z, easedPull),
          };
          pullAnim.currentWorldPos = livePulledWorldPos;

          if (pullAnim.homeStartPos && pullAnim.homeSlotPos) {
            livePulledHomePos = {
              x: lerp(
                pullAnim.homeStartPos.x,
                pullAnim.homeSlotPos.x,
                easedPull
              ),
              y: lerp(
                pullAnim.homeStartPos.y,
                pullAnim.homeSlotPos.y,
                easedPull
              ),
              z: lerp(
                pullAnim.homeStartPos.z,
                pullAnim.homeSlotPos.z,
                easedPull
              ),
            };
            pullAnim.currentHomePos = livePulledHomePos;
          }
        }
      }

      // Compute active inward flight progress [0..1] when flying into a galaxy from outside (Q1)
      // so 3D cards stay pure twinkling stars until Odie crosses through the outer spiral arms!
      let inwardFlightProgress01: number | null = null;
      if (
        cam.autopilot?.active &&
        (cam.autopilot.kind === 'galaxy' || cam.autopilot.kind === 'strand-ride') &&
        vec3Distance(cam.autopilot.startPos, cam.autopilot.endPos) > 165
      ) {
        inwardFlightProgress01 = clamp(
          cam.autopilot.elapsedSec / Math.max(0.1, cam.autopilot.durationSec),
          0,
          1
        );
      }

      // Detect Galactic Threshold Crossing (Entering or Leaving a Galaxy) -> Trigger Starlight Light Burst!
      let candidateInsideGalId: string | null = null;
      if (inwardFlightProgress01 !== null) {
        if (inwardFlightProgress01 >= 0.72 && cam.autopilot?.targetGalaxyId) {
          candidateInsideGalId = cam.autopilot.targetGalaxyId;
        }
      } else if (
        cam.autopilot?.active &&
        cam.autopilot.kind === 'reverse-out'
      ) {
        candidateInsideGalId = null;
      } else if (ctxSnap.tier === 'galaxy') {
        candidateInsideGalId = ctxSnap.nearestGalaxy.id;
      }

      const prevInsideGalId = physicallyInsideGalaxyIdRef.current;
      if (candidateInsideGalId !== prevInsideGalId) {
        physicallyInsideGalaxyIdRef.current = candidateInsideGalId;
        if (candidateInsideGalId !== null) {
          const enteredGal = layout.galaxyById[candidateInsideGalId];
          const burstProj = enteredGal
            ? projectCosmicPointToScreen(enteredGal.corridorStartPos, cam, vw, vh)
            : null;
          const originNx =
            burstProj && burstProj.inFront
              ? clamp(burstProj.sx / Math.max(1, vw), 0.22, 0.78)
              : 0.5;
          const originNy =
            burstProj && burstProj.inFront
              ? clamp(burstProj.sy / Math.max(1, vh), 0.22, 0.78)
              : 0.5;
          triggerGalaxyLightBurst(galaxyBurstStateRef.current, {
            kind: 'enter',
            galaxyId: candidateInsideGalId,
            accentHex: enteredGal?.accentHex ?? '#F3C979',
            secondaryHex: enteredGal?.secondaryHex ?? '#38BDF8',
            originNx,
            originNy,
          });
          if (!ls.soundMuted) {
            unlockFlightAudio();
            playCousinResonanceChime(false);
          }
        } else if (prevInsideGalId !== null) {
          const exitedGal = layout.galaxyById[prevInsideGalId];
          triggerGalaxyLightBurst(galaxyBurstStateRef.current, {
            kind: 'exit',
            galaxyId: prevInsideGalId,
            accentHex: exitedGal?.accentHex ?? '#F3C979',
            secondaryHex: exitedGal?.secondaryHex ?? '#38BDF8',
            originNx: 0.5,
            originNy: 0.5,
          });
          if (!ls.soundMuted) {
            unlockFlightAudio();
            playCousinResonanceChime(false);
          }
        }
      }

      const burstIntensityNow = stepGalaxyLightBurst(
        galaxyBurstStateRef.current,
        physicsDtSec
      );

      const activeGalNode = ls.focusedGalaxyId
        ? layout.galaxyById[ls.focusedGalaxyId]
        : null;
      const activeGalDist = activeGalNode
        ? computeGalaxyCorridorDistance(cam.pos, activeGalNode)
        : Infinity;
      const activeGalaxyCardBloom = activeGalNode
        ? computeStarMonolithBloom(clamp(activeGalDist, 120, 220), {
            distToHomeGalaxy: activeGalDist,
            isCompactViewport: ls.isCompactMobile,
            inwardFlightProgress01,
          })
        : 0;

      const seqReachedSnap = activeGalNode
        ? resolveActiveSequentialStar(
            layout,
            activeGalNode,
            cam.pos,
            ls.isCompactMobile
          )
        : null;
      const cousinManifestAlpha = seqReachedSnap?.cousinManifestAlpha01 ?? 0;

      const tetheredTargets: TetheredCousinStrandTarget[] =
        !ls.pulledCousinStarId &&
        ls.tetheredCousinSlots.length > 0 &&
        activeGalaxyCardBloom > 0.25 &&
        cousinManifestAlpha > 0.12
          ? ls.tetheredCousinSlots.map((slot) => ({
              bridgeId: slot.bridge.id,
              homePos: slot.homeStar.position,
              tetherPos: slot.tetherWorldPos,
              ctrlPos: slot.tetherCtrlPos,
              outwardPos: slot.outwardContinuationPos,
              colorA: slot.homeStar.accentHex,
              colorB: slot.cousinStar.accentHex,
              isSelected: ls.activeBridge?.id === slot.bridge.id,
            }))
          : [];

      // 4. Sync Highlights (including Silky Cosmic-Web Sheath, Outer Spiral Halo, Threshold Light Burst & Tethered Cousin Strands)
      webglStage.syncHighlights({
        focusedSubjectId: ls.focusedSubjectId,
        focusedGalaxyId: ls.focusedGalaxyId,
        focusedStarId: ls.focusedStarId,
        hoveredSubjectId: hoverRef.current.subjectId,
        hoveredGalaxyId: hoverRef.current.galaxyId,
        hoveredStreamId: hoverRef.current.streamId,
        sheathGalaxyId: reticleSnap.sheathActiveGalaxyId,
        flaringCousinGalaxyIds: reticleSnap.flaringCousinGalaxyIds,
        activeBridgeId: ls.activeBridge?.id ?? null,
        pulledCousinStarId: ls.pulledCousinStarId,
        pulledHomeWorldPos: livePulledHomePos,
        pulledCousinWorldPos: livePulledWorldPos,
        inwardFlightProgress01,
        tetheredCousinTargets: tetheredTargets,
        galaxyBurstIntensity01: burstIntensityNow,
        galaxyBurstTargetId: galaxyBurstStateRef.current.galaxyId,
      });
      webglStage.renderFrame(cam, elapsedSec, reducedMotion);

      // 5. Step & Project Active 3D Volumetric Monolith Star Cards along the Sequential Forward 3D Corridor
      let maxSpinSpeed = 0;
      let maxSlip = 0;
      let fastestSpinNx = 0.5;
      let fastestSpinNy = 0.5;
      let fastestOverdrive = 0;
      const isComparingPair = Boolean(ls.pulledCousinStarId);

      for (const starId of ls.effectiveMountedStarIds) {
        const cardBtn = starCardBtnRefs.current[starId];
        const star = layout.starById[starId];
        if (!cardBtn || !star) continue;

        let spinBody = spinBodiesRef.current.get(starId);
        if (!spinBody) {
          spinBody = createCardSpinBodyState();
          spinBodiesRef.current.set(starId, spinBody);
        }

        stepCardSpinPhysics(spinBody, physicsDtSec, { reducedMotion });
        const angSpeed = getAngularSpeed(spinBody);
        if (spinBody.slipIntensity > maxSlip) maxSlip = spinBody.slipIntensity;

        if (spinBody.crossedZeroOnClash) {
          tactileRef.current?.onMomentumTurnaround(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.clashNonce += 1;
        }
        if (spinBody.enteredOverdrive) {
          tactileRef.current?.onEnterOverdrive(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.overdriveNonce += 1;
        }
        if (spinBody.settledDetent) {
          tactileRef.current?.onSettleDetent(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.settleNonce += 1;
        }
        if (spinBody.isGrabbed && spinBody.slipIntensity > 0.22) {
          tactileRef.current?.onMomentumSlipFrame(spinBody.slipIntensity, nowMs);
        }

        const isPulledCard = Boolean(
          starId === ls.pulledCousinStarId && livePulledWorldPos
        );
        const isPulledHomeCard = Boolean(
          isComparingPair &&
            starId === pullAnim.homeStarId &&
            livePulledHomePos
        );
        const slotWorldPos = isPulledCard
          ? livePulledWorldPos!
          : isPulledHomeCard
            ? livePulledHomePos!
            : star.position;
        const dist = vec3Distance(cam.pos, slotWorldPos);
        const homeGal = layout.galaxyById[star.galaxyId];
        const distToHomeGalaxy = homeGal
          ? computeGalaxyCorridorDistance(cam.pos, homeGal)
          : undefined;
        // Strictly restrict blooming cards to the specific entered galaxy (plus any pulled cousin card)
        const isForeignUnpulledStar = Boolean(
          !isPulledCard &&
            !isPulledHomeCard &&
            ls.focusedGalaxyId &&
            star.galaxyId !== ls.focusedGalaxyId
        );
        const bloom = isForeignUnpulledStar
          ? 0
          : isPulledCard || isPulledHomeCard
            ? 1
            : computeStarMonolithBloom(dist, {
                distToHomeGalaxy,
                isCompactViewport: ls.isCompactMobile,
                inwardFlightProgress01,
              });
        // Bloom every 3D lesson card directly in-place out of its real constellation star!
        const unfurlT =
          isPulledCard || isPulledHomeCard
            ? 1
            : smoothstep(0, 1, activeGalaxyCardBloom || bloom);
        const renderWorldPos = slotWorldPos;
        const proj = projectCosmicPointToScreen(renderWorldPos, cam, vw, vh);

        if (angSpeed > maxSpinSpeed) {
          maxSpinSpeed = angSpeed;
          fastestSpinNx = clamp(proj.sx / Math.max(1, vw), 0, 1);
          fastestSpinNy = clamp(proj.sy / Math.max(1, vh), 0, 1);
          fastestOverdrive = spinBody.overdrive;
        }

        const activeFocusedStarInGal =
          ls.focusedStarId && layout.starById[ls.focusedStarId]
            ? layout.starById[ls.focusedStarId]
            : null;
        const isAlreadyPassedInSequence = Boolean(
          activeFocusedStarInGal &&
            star.galaxyId === activeFocusedStarInGal.galaxyId &&
            star.indexInGalaxy < activeFocusedStarInGal.indexInGalaxy
        );
        const passByFade =
          isPulledCard || isPulledHomeCard
            ? 1
            : isAlreadyPassedInSequence
              ? ls.isCompactMobile
                ? smoothstep(172, 232, proj.depthZ)
                : smoothstep(96, 128, proj.depthZ)
              : ls.isCompactMobile
                ? smoothstep(105, 158, proj.depthZ)
                : smoothstep(68, 104, proj.depthZ);

        if (bloom <= 0.025 || passByFade <= 0.02 || !proj.inFront || !proj.inViewport) {
          writeOverlayStyle(cardBtn, '', '0', 'none', '1');
          continue;
        }

        const desktopScaleFactor = 0.132;
        const mobileScaleFactor = isComparingPair ? 0.178 : 0.148;
        const baseScale = ls.isCompactMobile
          ? clamp(
              proj.perspectiveScale * mobileScaleFactor,
              0.16,
              isComparingPair ? 0.72 : 0.56
            )
          : clamp(proj.perspectiveScale * desktopScaleFactor, 0.20, 0.78);
        const morphScale = baseScale * (0.12 + 0.88 * unfurlT);
        const liftScale = 1 + spinBody.grabLift * 0.045;
        const finalScale = morphScale * liftScale;

        const isPairForeground =
          !isComparingPair ||
          starId === ls.focusedStarId ||
          starId === ls.pulledCousinStarId;

        let alphaNum = 1;
        if (!isPairForeground) {
          alphaNum = 0.14;
        } else if (bloom < 0.88) {
          alphaNum = clamp((bloom - 0.025) / 0.855, 0, 0.99);
        }
        alphaNum *= passByFade;
        const opacityStr = alphaNum.toFixed(3);

        const rotCss = quatToCssMatrix3d(spinBody.q);
        const tf = `translate3d(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(
          1
        )}px, 0px) translate(-50%, -50%) scale3d(${finalScale.toFixed(
          4
        )}, ${finalScale.toFixed(4)}, ${finalScale.toFixed(4)}) ${rotCss}`;

        const zIdx = String(
          spinBody.isGrabbed
            ? 950
            : isPulledCard
              ? 880
              : starId === ls.focusedStarId && passByFade > 0.7
                ? 850
                : Math.max(120, Math.round(780 - proj.depthZ))
        );

        writeOverlayStyle(
          cardBtn,
          tf,
          opacityStr,
          bloom > 0.35 && passByFade > 0.45 && isPairForeground ? 'auto' : 'none',
          zIdx
        );

        const spinActive = angSpeed > 0.14 || Math.abs(1 - Math.abs(spinBody.q.w)) > 0.002;
        const rearVisible = getFrontNormalZ(spinBody.q) < 0.08;
        const overdriveOn = spinBody.overdrive > 0.06;

        const grabAttr = spinBody.isGrabbed ? 'true' : 'false';
        const spinAttr = spinActive ? 'true' : 'false';
        const rearAttr = rearVisible ? 'true' : 'false';
        const overAttr = overdriveOn ? 'true' : 'false';

        if (cardBtn.dataset.grabbed !== grabAttr) cardBtn.dataset.grabbed = grabAttr;
        if (cardBtn.dataset.spinActive !== spinAttr) cardBtn.dataset.spinActive = spinAttr;
        if (cardBtn.dataset.rearVisible !== rearAttr) cardBtn.dataset.rearVisible = rearAttr;
        if (cardBtn.dataset.overdrive !== overAttr) cardBtn.dataset.overdrive = overAttr;

        if (spinActive || spinBody.isGrabbed) {
          cardBtn.style.setProperty(
            '--spin-sheen-deg',
            `${spinBody.sheenAngleDeg.toFixed(1)}deg`
          );
          cardBtn.style.setProperty('--spin-energy', spinBody.spinEnergy.toFixed(3));
          cardBtn.style.setProperty('--overdrive-alpha', spinBody.overdrive.toFixed(3));
        }
      }

      // Stream live 3D card-spin telemetry to Perched Odie inside the galaxy!
      cumulativeSpinPhase += maxSpinSpeed * physicsDtSec;
      if (odieSpinObsRef.current) {
        odieSpinObsRef.current.active = maxSpinSpeed > 0.25;
        odieSpinObsRef.current.cardNx = fastestSpinNx;
        odieSpinObsRef.current.cardNy = fastestSpinNy;
        odieSpinObsRef.current.angularSpeed = maxSpinSpeed;
        odieSpinObsRef.current.spinPhaseRad = cumulativeSpinPhase;
        odieSpinObsRef.current.overdrive = fastestOverdrive;
      }

      tactileRef.current?.syncContinuousHydrostaticAudio(
        maxSpinSpeed,
        maxSlip,
        ls.soundMuted
      );

      // 6. Project Restrained Unboxed Star-Atlas Cluster Titles & Nearby Compact Galaxy Captions
      const safeTop = ls.isCompactMobile ? 64 : 62;
      const safeBottom =
        vh -
        (ls.dockCollapsed
          ? 52
          : ls.isCompactMobile
            ? 82
            : 152);
      const safeLeft = ls.isCompactMobile ? 12 : 24;
      // Leave right margin clear of the mobile Virtual Haptic Scroll Wheel; full width on desktop
      const safeRight = vw - (ls.isCompactMobile ? 54 : 24);

      // 6A. 8 Discipline Cluster Titles (compact, single-line, unboxed star-atlas typography)
      const clusterBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];
      const isActivelyDivingFromOutside =
        inwardFlightProgress01 !== null && inwardFlightProgress01 < 0.78;
      const suppressDistantLabelsForCards =
        !isActivelyDivingFromOutside &&
        (activeGalaxyCardBloom > 0.08 ||
          (ls.cosmicTier === 'galaxy' && inwardFlightProgress01 === null) ||
          ctxSnap.nearestGalaxyDist < (ls.isCompactMobile ? 325 : 285));

      for (const cluster of layout.clusters) {
        const btn = clusterBtnRefs.current[cluster.subjectId];
        if (!btn) continue;
        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        const dist = vec3Distance(cam.pos, cluster.position);
        const alpha = computeClusterAnchorAlpha(dist);

        const p = projectCosmicPointToScreen(cluster.position, cam, vw, vh);
        if (
          alpha < 0.06 ||
          !p.inFront ||
          p.sx < 14 ||
          p.sx > vw - 14 ||
          p.sy < safeTop - 16 ||
          p.sy > safeBottom + 16
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(p.perspectiveScale * 0.55, 0.78, 0.94);
        const halfClusterW = (ls.isCompactMobile ? 42 : 68) * sc;
        const halfClusterH = 12 * sc;
        clusterBoxes.push({
          id: cluster.subjectId,
          x: clamp(p.sx, safeLeft + halfClusterW, safeRight - halfClusterW),
          y: clamp(
            p.sy - (ls.isCompactMobile ? 12 : 16) * sc,
            safeTop + halfClusterH,
            Math.max(safeTop + 40, safeBottom - halfClusterH)
          ),
          halfW: halfClusterW,
          halfH: halfClusterH,
          sc,
          op: alpha.toFixed(2),
          zi: String(Math.max(40, Math.round(98 - dist / 55))),
        });
      }

      const relaxedClusters = resolveScreenLabelCollisions(
        clusterBoxes,
        {
          minX: safeLeft,
          maxX: Math.max(safeLeft + 100, safeRight),
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        2
      );
      const placedClusterMap = new Map<string, ScreenLabelBox>();
      for (let i = 0; i < relaxedClusters.length; i++) {
        const box = relaxedClusters[i];
        placedClusterMap.set(box.id, box);
        const meta = clusterBoxes[i];
        const btn = clusterBtnRefs.current[box.id];
        if (!btn || !meta) continue;
        const tf = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${meta.sc.toFixed(2)})`;
        writeOverlayStyle(
          btn,
          tf,
          meta.op,
          Number(meta.op) > 0.25 ? 'auto' : 'none',
          meta.zi
        );
      }

      // 6B. Nearby Subtopic Galaxy Names (strictly 0 afar >=1850u, capped count & compact scale when nearby)
      const sortedGalaxiesByDepth = layout.galaxies
        .map((gal) => ({ gal, dist: vec3Distance(cam.pos, gal.position) }))
        .sort((a, b) => a.dist - b.dist);

      // Cap flaring cousin labels to at most the 3 nearest so hovering never floods the screen with labels
      const rawFlaringSet = new Set(reticleSnap.flaringCousinGalaxyIds);
      const cappedFlaringSet = new Set<string>();
      for (const { gal } of sortedGalaxiesByDepth) {
        if (rawFlaringSet.has(gal.id)) {
          cappedFlaringSet.add(gal.id);
          if (cappedFlaringSet.size >= 3) break;
        }
      }

      const maxVisibleGalaxyLabels = ls.isCompactMobile ? 5 : 7;
      const galaxyBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];

      for (const { gal, dist } of sortedGalaxiesByDepth) {
        const btn = galaxyBtnRefs.current[gal.id];
        if (!btn) continue;

        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const isSheathed = reticleSnap.sheathActiveGalaxyId === gal.id;
        const isFlaring = cappedFlaringSet.has(gal.id);
        const isHighlightedOrFlaring =
          isSheathed || isFlaring || gal.id === ls.focusedGalaxyId;

        const hlAttr = isSheathed ? 'sheath' : isFlaring ? 'flare' : 'idle';
        if (btn.dataset.gossamerState !== hlAttr) {
          btn.dataset.gossamerState = hlAttr;
        }

        if (galaxyBoxes.length >= maxVisibleGalaxyLabels && !isSheathed) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const alpha = computeGalaxyAnchorAlpha(dist, isHighlightedOrFlaring);

        const p = projectCosmicPointToScreen(gal.position, cam, vw, vh);
        if (
          alpha < 0.08 ||
          !p.inFront ||
          p.sx < 14 ||
          p.sx > safeRight + 8 ||
          p.sy < safeTop - 8 ||
          p.sy > safeBottom + 8
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(p.perspectiveScale * 0.44, 0.74, 0.9);
        const gx = clamp(p.sx, safeLeft + 34, safeRight - 34);
        let labelY =
          p.sy +
          (isHighlightedOrFlaring ? 16 : 13) * sc +
          clamp(p.perspectiveScale * 24, 2, 34);

        // Clear nearby cluster titles cleanly
        let occludedByCluster = false;
        for (const clBox of placedClusterMap.values()) {
          if (
            Math.abs(gx - clBox.x) < clBox.halfW + 38 &&
            Math.abs(labelY - clBox.y) < clBox.halfH + 12
          ) {
            if (!isHighlightedOrFlaring) {
              occludedByCluster = true;
              break;
            }
            labelY =
              labelY >= clBox.y
                ? clBox.y + clBox.halfH + 13
                : clBox.y - clBox.halfH - 13;
          }
        }
        if (occludedByCluster) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        // Cull unhighlighted background galaxy captions that project directly behind a closer galaxy label
        if (!isHighlightedOrFlaring) {
          let occludedByNearerGalaxy = false;
          for (let j = 0; j < galaxyBoxes.length; j++) {
            const existing = galaxyBoxes[j];
            if (
              Math.abs(gx - existing.x) < 84 &&
              Math.abs(labelY - existing.y) < 19
            ) {
              occludedByNearerGalaxy = true;
              break;
            }
          }
          if (occludedByNearerGalaxy) {
            writeOverlayStyle(btn, '', '0', 'none', '1');
            continue;
          }
        }

        galaxyBoxes.push({
          id: gal.id,
          x: gx,
          y: labelY,
          halfW: (ls.isCompactMobile ? 56 : 68) * sc,
          halfH: 9.5 * sc,
          sc,
          op: alpha.toFixed(2),
          zi: String(
            isSheathed
              ? 135
              : isFlaring
                ? 125
                : Math.max(22, Math.round(88 - dist / 60))
          ),
        });
      }

      const combinedSeeds: ScreenLabelBox[] = [
        ...relaxedClusters.map((c) => ({
          id: `cl-${c.id}`,
          x: c.x,
          y: c.y,
          halfW: c.halfW + 6,
          halfH: c.halfH + 4,
        })),
        ...galaxyBoxes,
      ];

      const relaxedCombined = resolveScreenLabelCollisions(
        combinedSeeds,
        {
          minX: safeLeft,
          maxX: Math.max(safeLeft + 100, safeRight),
          minY: safeTop + 6,
          maxY: Math.max(safeTop + 60, safeBottom - 6),
        },
        3
      );
      const clusterOffset = relaxedClusters.length;
      for (let i = 0; i < galaxyBoxes.length; i++) {
        const box = relaxedCombined[clusterOffset + i];
        const meta = galaxyBoxes[i];
        const btn = galaxyBtnRefs.current[meta.id];
        if (!btn || !box) continue;
        const tf = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${meta.sc.toFixed(2)})`;
        writeOverlayStyle(
          btn,
          tf,
          meta.op,
          Number(meta.op) > 0.25 ? 'auto' : 'none',
          meta.zi
        );
      }

      // 6C. Delicate Flight Reticle (ONLY during explicit galaxy hover or targeted galaxy autopilot flight)
      const retEl = reticleOverlayRef.current;
      if (retEl) {
        const hasTargetedGalaxyAutopilot = Boolean(
          cam.autopilot?.active && cam.autopilot.targetGalaxyId
        );
        const showReticle =
          !suppressDistantLabelsForCards &&
          !ls.pulledCousinStarId &&
          (Boolean(hoverRef.current.galaxyId) || hasTargetedGalaxyAutopilot);
        if (!showReticle) {
          writeOverlayStyle(retEl, '', '0', 'none', '1');
        } else {
          const rp = projectCosmicPointToScreen(
            reticleSnap.targetGalaxy.position,
            cam,
            vw,
            vh
          );
          if (
            !rp.inFront ||
            rp.sx < safeLeft + 24 ||
            rp.sx > safeRight - 24 ||
            rp.sy < safeTop + 20 ||
            rp.sy > safeBottom - 24
          ) {
            writeOverlayStyle(retEl, '', '0', 'none', '1');
          } else {
            const tf = `translate3d(${rp.sx.toFixed(1)}px, ${rp.sy.toFixed(
              1
            )}px, 0) translate(-50%, -50%)`;
            writeOverlayStyle(retEl, tf, '0.92', 'none', '142');
          }
        }
      }

      // 6D. Quiet Shared-Principle Whisper on Highlighted Gossamer Bridge
      for (const item of ls.floatingBridgeCallouts) {
        const btn = bridgeCalloutBtnRefs.current[item.id];
        if (!btn) continue;
        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        const midWorld = evalQuadraticBezier3D(
          item.fromPos,
          item.ctrlPos,
          item.toPos,
          0.5
        );
        const p = projectCosmicPointToScreen(midWorld, cam, vw, vh);
        if (
          !p.inFront ||
          p.sx < safeLeft + 46 ||
          p.sx > safeRight - 46 ||
          p.sy < safeTop + 20 ||
          p.sy > safeBottom - 20
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        let bx = p.sx;
        let by = p.sy;
        for (const clBox of placedClusterMap.values()) {
          if (
            Math.abs(bx - clBox.x) < clBox.halfW + 84 &&
            Math.abs(by - clBox.y) < clBox.halfH + 20
          ) {
            by = by >= clBox.y ? clBox.y + clBox.halfH + 22 : clBox.y - clBox.halfH - 22;
          }
        }
        bx = clamp(bx, safeLeft + 62, safeRight - 62);
        by = clamp(by, safeTop + 20, Math.max(safeTop + 44, safeBottom - 20));
        const tf = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        writeOverlayStyle(btn, tf, '0.88', 'auto', '132');
      }

      // 6E. Angled 3D Cousin Cards Manifesting When Reaching the Appropriate Lesson
      const cousinBloomAlpha =
        smoothstep(0.35, 0.92, activeGalaxyCardBloom) * cousinManifestAlpha;
      const halfCousinW = ls.isCompactMobile ? 68 : 93;
      const halfCousinH = ls.isCompactMobile ? 33 : 40;

      for (const slot of ls.tetheredCousinSlots) {
        const btn = waypointBtnRefs.current[slot.bridge.id];
        if (!btn) continue;

        if (cousinBloomAlpha <= 0.03 || ls.pulledCousinStarId) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const p = projectCosmicPointToScreen(slot.tetherWorldPos, cam, vw, vh);
        const homeProj = projectCosmicPointToScreen(
          slot.homeStar.position,
          cam,
          vw,
          vh
        );
        if (!p.inFront || !homeProj.inFront || homeProj.depthZ < 46) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const cx = clamp(
          p.sx,
          safeLeft + halfCousinW + 4,
          Math.max(safeLeft + halfCousinW + 8, safeRight - halfCousinW - 4)
        );
        const minCy = safeTop + halfCousinH + 24;
        const maxCy = Math.max(minCy, safeBottom - halfCousinH - 20);
        const cy = clamp(p.sy, minCy, maxCy);
        const sc = clamp(
          (ls.isCompactMobile ? 0.86 : 0.94) * (0.65 + 0.35 * cousinBloomAlpha),
          0.60,
          1.0
        );
        const tf = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
          1
        )}px, 0) translate(-50%, -50%) perspective(820px) rotateY(${slot.tiltYawDeg.toFixed(
          1
        )}deg) rotateX(${slot.tiltPitchDeg.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        writeOverlayStyle(
          btn,
          tf,
          (0.97 * cousinBloomAlpha).toFixed(2),
          cousinBloomAlpha > 0.45 ? 'auto' : 'none',
          '912'
        );
      }

      // 8. Step & Render Odie's First-Person Peripheral Arctic Tern Wings (handing over to Perched Odie at rest inside a galaxy!)
      const isInspectingCard =
        Boolean(ls.pulledCousinStarId) ||
        Boolean(cardGestureRef.current) ||
        maxSpinSpeed > 0.35 ||
        (ctxSnap.tier === 'galaxy' &&
          !cam.autopilot &&
          flightMetrics.speed < 18 &&
          Math.abs(flightMetrics.turnRate) < 0.08);

      stepOdieCosmicWings(wingsRef.current, physicsDtSec, {
        speed: flightMetrics.speed,
        turnRate: flightMetrics.turnRate,
        bankRoll: cam.bankRoll,
        isAutopilot: Boolean(cam.autopilot?.active),
        isStrandRide: cam.autopilot?.kind === 'strand-ride',
        isInspectingCard,
        reducedMotion,
      });

      if (odieWingCanvasRef.current && odieWingRendererRef.current) {
        odieWingRendererRef.current.render(
          odieWingCanvasRef.current,
          vw,
          vh,
          wingsRef.current,
          ctxSnap.nearestCluster.accentHex
        );
      }

      if (galaxyBurstCanvasRef.current && galaxyBurstRendererRef.current) {
        galaxyBurstRendererRef.current.render(
          galaxyBurstCanvasRef.current,
          vw,
          vh,
          galaxyBurstStateRef.current,
          reducedMotion
        );
      }

      webglStage.scheduleNextFrame(tick);
    };

    // Render Frame 0 synchronously on mount so WebGL cosmos & projected labels appear immediately!
    tick(typeof performance !== 'undefined' ? performance.now() : Date.now());

    return () => {
      disposed = true;
      webglStage.dispose();
      webglStageRef.current = null;
    };
    // Re-initializes ONLY if layout orientation crosses between desktop landscape and mobile portrait
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, stageRemountKey]);

  // ── 3D Sky & 3D Monolith Card Pointer / Touch / Wheel Handlers ───────────

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    e.stopPropagation();
    setHasExploredYet(true);
    let body = spinBodiesRef.current.get(star.id);
    if (!body) {
      body = createCardSpinBodyState();
      spinBodiesRef.current.set(star.id, body);
    }

    tactileRef.current?.unlock(soundMuted);
    const { caughtFastSpin, initialSpeed } = beginCardGrab(body);
    tactileRef.current?.onCardGrab(caughtFastSpin, initialSpeed, soundMuted);
    if (odieSpinObsRef.current) {
      odieSpinObsRef.current.grabNonce += 1;
    }

    cardGestureRef.current = {
      starId: star.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: performance.now(),
      isSpinDragging: false,
      wasFastAtGrab: caughtFastSpin,
    };
  };

  const handleCardPointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    const g = cardGestureRef.current;
    if (!g || g.starId !== star.id || g.pointerId !== e.pointerId) return;

    const total = Math.hypot(e.clientX - g.startX, e.clientY - g.startY);
    if (!g.isSpinDragging && total > 7) {
      g.isSpinDragging = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test pointers
      }
    }

    if (g.isSpinDragging) {
      const body = spinBodiesRef.current.get(star.id);
      if (body) {
        const now = performance.now();
        const dtSec = clamp((now - g.lastTs) / 1000, 0.004, 0.064);
        const rect = e.currentTarget.getBoundingClientRect();
        const localNx =
          rect.width > 0
            ? ((e.clientX - rect.left) / rect.width) * 2 - 1
            : 0;
        const localNy =
          rect.height > 0
            ? ((e.clientY - rect.top) / rect.height) * 2 - 1
            : 0;

        applyCardPointerDrag(body, {
          dxPx: e.clientX - g.lastX,
          dyPx: e.clientY - g.lastY,
          dtSec,
          localNx,
          localNy,
          cardWidthPx: rect.width || 200,
          cardHeightPx: rect.height || 186,
          reducedMotion,
        });
        g.lastX = e.clientX;
        g.lastY = e.clientY;
        g.lastTs = now;
      }
    }
  };

  const handleCardPointerUpOrCancel = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    const g = cardGestureRef.current;
    if (!g || g.starId !== star.id || g.pointerId !== e.pointerId) return;

    const body = spinBodiesRef.current.get(star.id);
    if (body) {
      endCardGrab(body);
    }

    if (g.isSpinDragging || g.wasFastAtGrab) {
      suppressCardClickUntilRef.current = performance.now() + 180;
    }
    cardGestureRef.current = null;
  };

  const handleCardClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    e.stopPropagation();
    if (performance.now() < suppressCardClickUntilRef.current) {
      return;
    }
    const isAlreadyFocused =
      star.id === focusedStarId || star.id === pulledCousinStarId;
    if (!isAlreadyFocused) {
      handleFocusStarCard(star);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    onOpenLesson(star.id, {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    });
  };

  // Stage-level 360° Look Drag, 10× Responsive Two-Finger Pinch, Scroll-Wheel Flight & Direct 3D Raycast Tap-to-Glide
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"], button')) return;

    const d = skyDragRef.current;
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (d.pointers.size === 1) {
      d.primaryId = e.pointerId;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.lastTs = performance.now();
      d.isDragging = false;
    } else if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      d.pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      d.isDragging = true;
      setHasExploredYet(true);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = skyDragRef.current;
    if (!d.pointers.has(e.pointerId)) {
      if (
        e.pointerType === 'mouse' &&
        stageRef.current &&
        webglStageRef.current &&
        !(e.target as HTMLElement).closest('button, [data-web-hud="true"]')
      ) {
        const hit = webglStageRef.current.raycastTarget(
          e.clientX,
          e.clientY,
          stageRef.current.getBoundingClientRect()
        );
        hoverRef.current.subjectId =
          hit?.kind === 'cluster' ? (hit.subjectId ?? null) : null;
        hoverRef.current.galaxyId =
          hit?.kind === 'galaxy' ? (hit.galaxyId ?? null) : null;
        hoverRef.current.streamId =
          hit?.kind === 'stream' ? (hit.streamId ?? null) : null;
      }
      return;
    }

    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const cam = cameraRef.current;

    if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (d.pinchLastDist > 10) {
        const pinchDelta = dist - d.pinchLastDist;
        const ctxSnap = evaluateCosmicContext(layout, cam);
        const attractorGal =
          (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) ||
          (reticleGalaxyId && layout.galaxyById[reticleGalaxyId]) ||
          null;
        const activeCorridorGal =
          !pulledCousinStarId &&
          cosmicTier === 'galaxy' &&
          focusedGalaxyId &&
          layout.galaxyById[focusedGalaxyId]
            ? layout.galaxyById[focusedGalaxyId]
            : null;
        applyCosmicDepthThrust(
          cam,
          clamp(pinchDelta * 18.5, -780, 780),
          ctxSnap.nearestGalaxyDist,
          attractorGal?.position,
          null,
          activeCorridorGal
        );
      }
      d.pinchLastDist = dist;
      return;
    }

    if (e.pointerId !== d.primaryId) return;
    const total = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const now = performance.now();
    const dtSec = clamp((now - d.lastTs) / 1000, 0.004, 0.064);

    if (!d.isDragging && total > 7) {
      d.isDragging = true;
      setHasExploredYet(true);
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test pointers
      }
    }

    if (d.isDragging) {
      applyCosmicLookDrag(
        cam,
        e.clientX - d.lastX,
        e.clientY - d.lastY,
        Math.min(viewport.w, viewport.h),
        dtSec
      );
    }

    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTs = now;
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = skyDragRef.current;
    const wasSkyTap = !d.isDragging && d.primaryId === e.pointerId;
    d.pointers.delete(e.pointerId);
    if (d.pointers.size === 0) {
      d.primaryId = null;
      d.isDragging = false;
      d.pinchLastDist = 0;
    }

    if (
      wasSkyTap &&
      stageRef.current &&
      webglStageRef.current &&
      !(e.target as HTMLElement).closest('button, [data-web-hud="true"]')
    ) {
      const hit = webglStageRef.current.raycastTarget(
        e.clientX,
        e.clientY,
        stageRef.current.getBoundingClientRect()
      );
      if (hit?.kind === 'galaxy' && hit.galaxyId) {
        handleFlyToGalaxy(hit.galaxyId);
      } else if (hit?.kind === 'cluster' && hit.subjectId) {
        handleFlyToCluster(hit.subjectId);
      } else if (hit?.kind === 'stream' && hit.bridgeId) {
        const br = graph.bridgeById[hit.bridgeId];
        if (br) {
          setSelectedBridgeId(br.id);
          handleRideGossamerStrand(br);
        }
      }
    }
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"]')) return;
    setHasExploredYet(true);
    const cam = cameraRef.current;
    const ctxSnap = evaluateCosmicContext(layout, cam);
    const attractorGal =
      (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) ||
      (hoverRef.current.galaxyId && layout.galaxyById[hoverRef.current.galaxyId]) ||
      (reticleGalaxyId && layout.galaxyById[reticleGalaxyId]) ||
      null;
    const rect = stageRef.current?.getBoundingClientRect();
    const pointerRayDir =
      rect && rect.width > 0 && rect.height > 0
        ? computeWorldRayFromScreenPoint(
            cam,
            e.clientX - rect.left,
            e.clientY - rect.top,
            rect.width,
            rect.height
          )
        : null;
    const activeCorridorGal =
      !pulledCousinStarId &&
      cosmicTier === 'galaxy' &&
      focusedGalaxyId &&
      layout.galaxyById[focusedGalaxyId]
        ? layout.galaxyById[focusedGalaxyId]
        : null;
    applyCosmicDepthThrust(
      cam,
      clamp(-e.deltaY * 1.65, -460, 460),
      ctxSnap.nearestGalaxyDist,
      attractorGal?.position,
      pointerRayDir,
      activeCorridorGal
    );
  };

  // Derived HUD Labels
  const activeCluster = focusedSubjectId ? layout.clusterById[focusedSubjectId] : null;
  const activeGalaxy = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
  const activeStar = focusedStarId ? layout.starById[focusedStarId] : null;
  const reticleGalaxy = layout.galaxyById[reticleGalaxyId] ?? layout.galaxies[0];
  const reticleCluster = reticleGalaxy
    ? layout.clusterById[reticleGalaxy.subjectId]
    : null;

  const canPullBack =
    cosmicTier !== 'supercluster' ||
    Boolean(focusedSubjectId || focusedGalaxyId || pulledCousinStarId);

  const activeStarIndexInGalaxy =
    activeGalaxy && focusedStarId
      ? Math.max(0, activeGalaxy.starIds.indexOf(focusedStarId))
      : 0;

  const activeBridgeIdx = activeBridge
    ? Math.max(
        0,
        contextualBridges.findIndex((b) => b.id === activeBridge.id)
      )
    : 0;

  return (
    <div
      ref={stageRef}
      data-testid="interdisciplinary-web-view"
      data-cosmic-tier={cosmicTier}
      data-sheath-galaxy={sheathGalaxyIdState ?? 'none'}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onWheel={handleStageWheel}
      className="relative flex h-dvh w-full touch-none flex-col justify-between overflow-hidden bg-[#03060F] text-[#F8F4EC] select-none"
    >
      {/* Layer 1: Three.js WebGL 360° Cosmic Nebulae, Sculpted Carina Amber Pillars, JWST Galaxies & Gossamer Sheaths */}
      <div
        ref={webglMountRef}
        data-testid="cosmic-webgl-mount"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Layer 2A: GPU-Projected Semantic 3D Cosmic Anchors (8 Cluster Titles, 60 Subtle Galaxy Names, Reticle & Bridge Labels) */}
      <div
        aria-label="3D Night Sky Subject Regions, Real Constellations, and Shared-Principle Gossamer Bridges"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {/* 8 Discipline Sky Region Titles */}
        {layout.clusters.map((cluster) => {
          const prog = progressOverlay.clusterState[cluster.subjectId];
          const isSelected = focusedSubjectId === cluster.subjectId;
          return (
            <button
              key={cluster.subjectId}
              ref={(el) => {
                clusterBtnRefs.current[cluster.subjectId] = el;
              }}
              type="button"
              data-testid={`web-cluster-${cluster.subjectId}`}
              aria-label={`${cluster.name} sky region: ${cluster.galaxyIds.length} constellations, ${cluster.crossBridgeCount} cross-disciplinary connections`}
              onMouseEnter={() => {
                hoverRef.current.subjectId = cluster.subjectId;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.subjectId === cluster.subjectId) {
                  hoverRef.current.subjectId = null;
                }
              }}
              onClick={() => handleFlyToCluster(cluster.subjectId)}
              style={{
                left: 0,
                top: 0,
              }}
              className={`group pointer-events-none absolute flex min-h-[26px] items-center gap-1.5 rounded px-1.5 py-0.5 text-center opacity-0 transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none ${
                isSelected
                  ? 'border-b border-[#F3C979]/80 text-[#FFF9EE]'
                  : 'text-[#F8F4EC]/90 hover:text-white'
              }`}
            >
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: cluster.accentHex,
                  boxShadow: `0 0 8px ${cluster.accentHex}`,
                }}
                className="h-1.5 w-1.5 shrink-0 rounded-full opacity-90"
              />
              <span className="font-display text-[11px] font-medium tracking-[0.025em] whitespace-nowrap [text-shadow:0_1px_8px_rgba(0,0,0,0.98),0_0_18px_rgba(0,0,0,0.96)] sm:text-[12px]">
                {isCompactMobile ? cluster.shortName : cluster.name}
              </span>
              {prog && prog.completedCount > 0 && (
                <span className="font-mono text-[8.5px] whitespace-nowrap text-[#F3C979]/90 tabular-nums [text-shadow:0_1px_6px_rgba(0,0,0,0.98)]">
                  {prog.completedCount}/{prog.totalCount}
                </span>
              )}
            </button>
          );
        })}

        {/* Nearby Subtopic Galaxy Captions (Quiet, compact unboxed star-chart labels that only reveal close-up or on hover) */}
        {layout.galaxies.map((gal) => {
          const st = progressOverlay.subtopicState[gal.id];
          const isSelected = focusedGalaxyId === gal.id;
          const isSheathed = sheathGalaxyIdState === gal.id;
          return (
            <button
              key={gal.id}
              ref={(el) => {
                galaxyBtnRefs.current[gal.id] = el;
              }}
              type="button"
              data-testid={`web-subtopic-${gal.id}`}
              data-gossamer-state="idle"
              aria-label={`${gal.cleanTitle} (${gal.constellationName} constellation): ${gal.starIds.length} lesson stars, ${gal.crossBridgeCount} cross-disciplinary bridges`}
              onMouseEnter={() => {
                hoverRef.current.galaxyId = gal.id;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.galaxyId === gal.id) {
                  hoverRef.current.galaxyId = null;
                }
              }}
              onClick={() => handleFlyToGalaxy(gal.id)}
              style={{ left: 0, top: 0 }}
              className={`pointer-events-none absolute flex min-h-[18px] max-w-[148px] items-center gap-1 rounded px-1 py-0 text-left opacity-0 transition-colors focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none data-[gossamer-state=flare]:font-medium data-[gossamer-state=flare]:text-[#FFF3D4] data-[gossamer-state=sheath]:border-b data-[gossamer-state=sheath]:border-[#F3C979]/75 data-[gossamer-state=sheath]:font-medium data-[gossamer-state=sheath]:text-[#FFF9E8] sm:max-w-[176px] ${
                isSelected || isSheathed
                  ? 'border-b border-[#F3C979]/80 font-medium text-[#FFF9E8]'
                  : 'bg-transparent text-[#CBD5E1]/88 hover:text-[#FFF8EA]'
              }`}
            >
              {st?.state === 'completed' ? (
                <Check className="h-2.5 w-2.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
              ) : (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: gal.accentHex }}
                  className="h-1 w-1 shrink-0 rounded-full opacity-85"
                />
              )}
              <span className="truncate text-[8.5px] font-normal whitespace-nowrap [text-shadow:0_1px_5px_rgba(0,0,0,0.98),0_0_12px_rgba(0,0,0,0.96)] sm:text-[9.5px]">
                <span className="text-[#F1F5F9]">{gal.shortLabel}</span>
                <span className="text-[#94A3B8]"> · {gal.constellationName}</span>
              </span>
            </button>
          );
        })}

        {/* Delicate Target Reticle (shown only on explicit constellation hover or active flight) */}
        {reticleGalaxy && (
          <div
            ref={reticleOverlayRef}
            data-testid="cosmic-flight-reticle"
            aria-hidden="true"
            style={{ left: 0, top: 0 }}
            className="pointer-events-none absolute flex flex-col items-center opacity-0"
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10">
              <span className="absolute top-0 left-0 h-2 w-2 rounded-tl-sm border-t border-l border-[#F3C979]/85" />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-tr-sm border-t border-r border-[#F3C979]/85" />
              <span className="absolute bottom-0 left-0 h-2 w-2 rounded-bl-sm border-b border-l border-[#F3C979]/85" />
              <span className="absolute right-0 bottom-0 h-2 w-2 rounded-br-sm border-r border-b border-[#F3C979]/85" />
            </div>
            <span className="mt-1.5 max-w-[216px] truncate text-[9.5px] font-medium whitespace-nowrap text-[#FFF8E8] [text-shadow:0_1px_8px_rgba(0,0,0,0.98),0_0_14px_rgba(0,0,0,0.96)]">
              {isCameraInFlight && focusedGalaxyId === reticleGalaxy.id
                ? `${reticleCluster?.shortName ?? ''} · ${reticleGalaxy.shortLabel}`
                : reticleGalaxy.cleanTitle}
              <span className="font-normal text-[#B8C7D8]">
                {' · '}
                {reticleGalaxy.constellationName}
              </span>
            </span>
          </div>
        )}

        {/* Quiet Shared-Principle Whisper on Explicitly Hovered Gossamer Bridge */}
        {floatingBridgeCallouts.map((item) => (
          <button
            key={item.id}
            ref={(el) => {
              bridgeCalloutBtnRefs.current[item.id] = el;
            }}
            type="button"
            data-testid={`cosmic-bridge-label-${item.bridge.id}`}
            aria-label={`Shared principle ${item.label} (${item.pairLabel}): click to glide along this gossamer bridge`}
            onClick={() => {
              setSelectedBridgeId(item.bridge.id);
              handleRideGossamerStrand(item.bridge);
            }}
            style={{
              left: 0,
              top: 0,
            }}
            className="pointer-events-none absolute flex max-w-[160px] items-center gap-1 rounded px-1.5 py-0.5 text-center opacity-0 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
          >
            <span className="truncate text-[9px] font-medium whitespace-nowrap text-[#FFF4D6]/90 [text-shadow:0_1px_8px_rgba(0,0,0,0.98),0_0_14px_rgba(0,0,0,0.96)]">
              {item.label}
            </span>
          </button>
        ))}

        {/* Tethered Angled 3D Cousin Cards Floating on Luminous Gossamer Strands inside a Galaxy (Q3 & Q4) */}
        {tetheredCousinSlots.map((slot) => {
          const cousinSubj = getSubjectById(slot.cousinSubjectId);
          const cousinSubjName =
            cousinSubj?.shortName ?? cousinSubj?.name ?? 'Cousin';
          const isCurrentBridge = activeBridge?.id === slot.bridge.id;
          const rimTiltSign = slot.tiltYawDeg >= 0 ? -1 : 1;
          return (
            <button
              key={slot.bridge.id}
              ref={(el) => {
                waypointBtnRefs.current[slot.bridge.id] = el;
              }}
              type="button"
              data-testid={`cosmic-cousin-card-${slot.bridge.id}`}
              aria-label={`Cousin Card in ${cousinSubjName} (${slot.cousinStar.starSubtitle} in ${slot.cousinStar.constellationName}): ${slot.cousinStar.lesson.title}. Shared principle: ${slot.bridge.bridgeTitle}. Click to pull side by side and spell out connection.`}
              onClick={(e) => {
                e.stopPropagation();
                handlePullCousinCardSideBySide(slot.bridge, slot.tetherWorldPos);
              }}
              style={{
                left: 0,
                top: 0,
                borderColor: isCurrentBridge
                  ? '#F3C979'
                  : `${slot.cousinStar.accentHex}99`,
                boxShadow: `${rimTiltSign * 4}px 5px 0px ${slot.cousinStar.accentHex}44, 0 14px 30px rgba(0,0,0,0.82)`,
              }}
              className="group pointer-events-none absolute flex w-[132px] flex-col gap-0.5 rounded-xl border bg-[#071427]/96 px-2 py-1.5 text-left text-[#F8F4EC] opacity-0 transition-colors hover:border-[#F3C979] hover:bg-[#0C1D36]/98 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none sm:w-[182px] sm:gap-1 sm:px-2.5 sm:py-2"
            >
              {/* Unboxed Cousin Discipline & Constellation Kicker */}
              <span className="flex items-center justify-between gap-1 font-mono text-[8.5px] whitespace-nowrap text-[#B8C7D8] sm:text-[9px]">
                <span className="truncate">
                  <span className="text-[#F3C979]">Cousin</span>
                  <span aria-hidden="true"> · </span>
                  <span
                    style={{ color: slot.cousinStar.accentHex }}
                    className="font-semibold"
                  >
                    {cousinSubjName}
                  </span>
                  <span className="text-[#94A3B8]">
                    {' · '}
                    {slot.cousinStar.constellationName}
                  </span>
                </span>
                <span className="hidden shrink-0 text-[8px] text-[#F3C979] opacity-85 group-hover:opacity-100 sm:inline">
                  Compare ⇄
                </span>
              </span>

              {/* Cousin Lesson Title */}
              <span className="font-display line-clamp-2 text-[10.5px] leading-[1.2] font-semibold text-[#FFF8EC] sm:text-[11.5px]">
                {slot.cousinStar.lesson.title}
              </span>

              {/* Shared Principle Tether Line */}
              <span className="truncate font-mono text-[8px] text-[#CBD5E1] sm:text-[9px]">
                <span className="text-[#F3C979]" aria-hidden="true">
                  ⇄{' '}
                </span>
                <span>{slot.bridge.bridgeTitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 2B: Curved 3D Spatial Room Arc of 16px-Extruded 3D Glass-Stone Monolith Star Cards */}
      <div
        style={{ perspective: '1080px', perspectiveOrigin: '50% 50%' }}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {effectiveMountedStarIds.map((starId) => {
          const star = layout.starById[starId];
          if (!star) return null;
          const { lesson, subjectId } = star;
          const subj = getSubjectById(subjectId);
          const gal = layout.galaxyById[star.galaxyId];
          const rec = progress.lessons[lesson.id];
          const isCompleted = Boolean(rec?.completed);
          const totalSteps = Math.max(1, lesson.steps.length);
          const reachedSteps = isCompleted
            ? totalSteps
            : Math.min(totalSteps, (rec?.highestStepIndex ?? -1) + 1);
          const stepPct = Math.round((Math.max(0, reachedSteps) / totalSteps) * 100);

          const isFocused = star.id === focusedStarId;
          const isPulledCousin = star.id === pulledCousinStarId;
          const cardStatus = isCompleted
            ? 'done'
            : reachedSteps > 0 || isPulledCousin
              ? 'up-next'
              : 'active';

          const preview = resolveLessonPhenomenonPreview(lesson);
          const primaryBridge =
            (isPulledCousin && activeBridge) ||
            (isFocused && star.bridgeIds.length > 0 && activeBridge) ||
            (star.primaryBridgeId ? graph.bridgeById[star.primaryBridgeId] : null);

          const cousinSubjId = primaryBridge
            ? primaryBridge.sourceSubjectId === subjectId
              ? primaryBridge.targetSubjectId
              : primaryBridge.sourceSubjectId
            : null;
          const cousinSubj = cousinSubjId ? getSubjectById(cousinSubjId) : null;

          const cousinSubjNames: string[] = [];
          for (const bid of star.bridgeIds) {
            const br = graph.bridgeById[bid];
            if (!br) continue;
            const otherSubjId =
              br.sourceSubjectId === subjectId
                ? br.targetSubjectId
                : br.sourceSubjectId;
            if (otherSubjId === subjectId) continue;
            const otherName = getSubjectById(otherSubjId)?.shortName;
            if (otherName && !cousinSubjNames.includes(otherName)) {
              cousinSubjNames.push(otherName);
            }
          }
          const cousinCardLine =
            cousinSubjNames.length === 0
              ? `${star.starSubtitle} · ${gal?.constellationName ?? star.constellationName}`
              : `${star.starSubtitle} · Cousin: ${cousinSubjNames.slice(0, 2).join(', ')}${
                  cousinSubjNames.length > 2
                    ? ` +${cousinSubjNames.length - 2}`
                    : ''
                }`;

          const titleLen = lesson.title.length;
          const titleClass = isCompactMobile
            ? titleLen > 46
              ? 'text-[10px] leading-[1.16] line-clamp-2'
              : 'text-[10.5px] leading-[1.18] line-clamp-2'
            : titleLen > 48
              ? 'text-[11px] leading-[1.18] line-clamp-2'
              : 'text-[11.5px] leading-[1.20] line-clamp-2';

          return (
            <button
              key={star.id}
              ref={(el) => {
                starCardBtnRefs.current[star.id] = el;
              }}
              type="button"
              data-testid={`cosmic-star-card-${star.id}`}
              data-card-status={cardStatus}
              data-focused={isFocused || isPulledCousin ? 'true' : 'false'}
              data-grabbed="false"
              data-spin-active="false"
              data-rear-visible="false"
              data-overdrive="false"
              aria-label={`${lesson.title} (${subj?.name ?? subjectId}, ${star.starSubtitle} in ${star.constellationName}): lesson ${
                star.indexInGalaxy + 1
              } of ${star.totalInGalaxy}${
                cousinSubjNames.length > 0
                  ? `, connected to ${cousinSubjNames.join(', ')}`
                  : ''
              }. ${
                isFocused || isPulledCousin
                  ? 'Click to open lesson, or drag to spin 3D card.'
                  : 'Click to focus along the constellation path, or drag to spin 3D card.'
              }`}
              onPointerDown={(e) => handleCardPointerDown(e, star)}
              onPointerMove={(e) => handleCardPointerMove(e, star)}
              onPointerUp={(e) => handleCardPointerUpOrCancel(e, star)}
              onPointerCancel={(e) => handleCardPointerUpOrCancel(e, star)}
              onClick={(e) => handleCardClick(e, star)}
              style={
                {
                  left: 0,
                  top: 0,
                  '--card-accent': star.accentHex,
                  '--card-secondary': star.secondaryHex,
                } as React.CSSProperties
              }
              className="odyssey-spatial-card-btn pointer-events-none absolute h-[124px] w-[138px] rounded-xl text-left opacity-0 focus-visible:outline-none sm:h-[144px] sm:w-[172px] sm:rounded-2xl"
            >
              {/* High-Speed Kugel Overdrive Prismatic Halo */}
              <span aria-hidden="true" className="odyssey-monolith-overdrive-halo" />

              {/* 7 Parallel Laminated Volumetric Z-Slices (-6px .. +6px) for 16px Solid Extrusion */}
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
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n2 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-core odyssey-monolith-slice-z-0"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p2 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p4 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p6 odyssey-monolith-spin-detail"
              />

              {/* Z = +8px Smoked Dark Spatial Glass Front Face */}
              <span className="odyssey-spatial-glass flex h-full w-full flex-col justify-between rounded-xl p-2 sm:rounded-2xl sm:p-2.5">
                <span className="odyssey-spatial-parallax-copy flex h-full flex-col justify-between">
                  {/* Top Unboxed Discipline & Golden Sequence Index Kicker (Uncluttered — Q6) */}
                  <span className="flex items-center justify-between gap-1 font-mono text-[8.5px] tracking-tight text-[#CBD5E1] tabular-nums sm:text-[9px]">
                    <span className="truncate">
                      <span style={{ color: star.accentHex }} className="font-semibold">
                        {subj?.shortName ?? subj?.name}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#F3C979]">
                        {isPulledCousin
                          ? 'Cousin Card'
                          : `${String(star.indexInGalaxy + 1).padStart(2, '0')}/${String(
                              star.totalInGalaxy
                            ).padStart(2, '0')}`}
                      </span>
                    </span>
                    {isCompleted && (
                      <span className="shrink-0 text-[#F3C979]">Done</span>
                    )}
                  </span>

                  {/* Live 16:9 Animated Scientific Phenomenon Diagram */}
                  <PhenomenonPreviewCard
                    spec={preview}
                    isEnergized={isFocused || isPulledCousin}
                    className="my-0.5 h-[34px] w-full shrink-0 sm:h-[44px]"
                  />

                  {/* Unclipped Fraunces Lesson Title + Clear Plain-English Cousin Line (Q6) */}
                  <span className="flex flex-col gap-0.5">
                    <span
                      className={`font-display block font-semibold tracking-[-0.01em] text-[#F8F4EC] ${titleClass}`}
                    >
                      {lesson.title}
                    </span>
                    {cousinCardLine && (
                      <span className="block truncate font-mono text-[8px] text-[#B8C7D8] sm:text-[8.5px]">
                        {cousinCardLine}
                      </span>
                    )}
                  </span>

                  {/* Progress Filament + Focus Launch Cue */}
                  <span className="mt-0.5 flex items-center justify-between gap-1.5">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/12">
                      <span
                        style={{
                          width: `${Math.max(isFocused || isPulledCousin ? 18 : 8, stepPct)}%`,
                          backgroundColor: isCompleted ? '#F3C979' : star.accentHex,
                        }}
                        className="block h-full rounded-full"
                      />
                    </span>
                    <span className="shrink-0 font-mono text-[8px] text-[#94A3B8] tabular-nums sm:text-[8.5px]">
                      {isFocused || isPulledCousin ? (
                        <span className="font-semibold text-[#F3C979]">Open →</span>
                      ) : (
                        `${totalSteps} steps`
                      )}
                    </span>
                  </span>
                </span>
              </span>

              {/* Z = -8px Engraved Rear Monument Tablet Face: Spelled-Out Shared Principle & Explanation */}
              <span className="odyssey-monolith-rear flex-col justify-between p-2 text-left sm:p-2.5">
                <span className="font-mono text-[8px] font-semibold tracking-wider text-[#F3C979] sm:text-[8.5px]">
                  Shared Principle
                  {cousinSubj ? ` · ${cousinSubj.shortName}` : ''}
                </span>
                {primaryBridge ? (
                  <span className="my-auto flex flex-col gap-0.5 overflow-hidden py-0.5">
                    <span className="font-display line-clamp-2 text-[10px] leading-tight font-semibold text-[#FFF4D2] sm:text-[11px]">
                      {primaryBridge.bridgeTitle}
                    </span>
                    <span className="line-clamp-3 text-[8.5px] leading-[1.3] text-[#D6E1EE] sm:text-[9px]">
                      {renderScientificText(
                        primaryBridge.explanation,
                        `rear-${star.id}`
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="my-auto text-[9.5px] leading-snug text-[#CBD5E1]">
                    Explore how {lesson.title} connects across disciplines.
                  </span>
                )}
                <span className="font-mono text-[7.5px] text-[#94A3B8] sm:text-[8px]">
                  Drag to spin · Tap front to open
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 3A: Foreground First-Person Odie Peripheral Arctic Tern Wingtips & Starlight Slipstreams */}
      <canvas
        ref={odieWingCanvasRef}
        data-testid="cosmic-odie-wings-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-25 h-full w-full"
      />

      {/* Layer 3B: Galactic Threshold Starlight Burst (Fires on Entering or Leaving a Galaxy) */}
      <canvas
        ref={galaxyBurstCanvasRef}
        data-testid="cosmic-galaxy-burst-canvas"
        data-burst-active="false"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-26 h-full w-full"
      />

      {/* Layer 3C: Right-Edge Machined 3D Virtual Haptic Scroll Wheel for Mobile & Touch Explorers */}
      <VirtualHapticScrollWheel
        onThrust={handleVirtualWheelThrust}
        tactileController={tactileRef.current}
        soundMuted={soundMuted}
        depthProgress01={
          cosmicTier === 'galaxy' ? 1 : cosmicTier === 'cluster' ? 0.5 : 0
        }
        hidden={Boolean(isCompactMobile && pulledCousinStarId)}
      />

      {/* Layer 3D: Minimal Floating Top Controls + Quiet Auto-Fading First-Visit Cue */}
      <div
        data-web-hud="true"
        className="pointer-events-none relative z-30 flex shrink-0 flex-col gap-1.5 px-2.5 pt-2 sm:px-5 sm:pt-3.5"
      >
        <div className="flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Top-Left: Odyssey Perch Wordmark + Mode Switch + Smoked-Glass Cosmic Scale Trail */}
          <div
            data-testid="cosmic-top-left-bar"
            className="pointer-events-auto flex min-w-0 items-center gap-2"
          >
            <div className="flex items-center gap-1.5 rounded-xl border border-white/14 bg-[#06101F]/94 px-2 py-1 shadow-[0_10px_24px_rgba(0,0,0,0.65)] sm:gap-2 sm:px-2.5 sm:py-1.5">
              <OdysseyWordmark
                tone="dark"
                quietMascot
                className="text-[1.05rem] sm:text-[1.35rem] [&>span:last-child]:hidden sm:[&>span:last-child]:inline"
                mascotClassName="h-7 w-7 sm:h-8 sm:w-8"
                mascotPerched={!perchEmpty && cosmicTier !== 'galaxy' && !isCameraInFlight}
                isActivePerch={cosmicTier !== 'galaxy'}
                onMascotClick={onSwitchToStandard}
                mascotAriaLabel="Return to Standard view"
              />
              <div
                role="group"
                aria-label="Organization Mode"
                className="flex items-center gap-0.5 border-l border-white/12 pl-1.5 sm:gap-1 sm:pl-2"
              >
                <button
                  type="button"
                  data-testid="mode-switch-standard"
                  onClick={onSwitchToStandard}
                  className="min-h-[28px] rounded-lg px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:bg-white/8 hover:text-white sm:min-h-[30px] sm:px-2.5 sm:text-[11.5px]"
                >
                  Standard
                </button>
                <button
                  type="button"
                  data-testid="mode-switch-connections"
                  aria-current="page"
                  onClick={() => {
                    if (canPullBack) handlePullBackOverview();
                  }}
                  className="min-h-[28px] rounded-lg bg-[#225D58] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[30px] sm:px-2.5 sm:text-[11.5px]"
                >
                  <span className="sm:hidden">Connections</span>
                  <span className="hidden sm:inline">Interdisciplinary Connections</span>
                </button>
              </div>
            </div>

            {/* Crisp Smoked-Glass Scale Trail on Desktop */}
            <nav
              aria-label="Cosmic scale location"
              className="hidden items-center gap-1.5 rounded-xl border border-white/12 bg-[#06101F]/90 px-3 py-1.5 font-mono text-[11px] text-[#CBD5E1] shadow-[0_8px_20px_rgba(0,0,0,0.55)] lg:flex"
            >
              <button
                type="button"
                onClick={handlePullBackOverview}
                className="transition-colors hover:text-[#F3C979]"
              >
                Night Sky
              </button>
              {activeCluster && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleFlyToCluster(activeCluster.subjectId)}
                    style={{ color: activeCluster.accentHex }}
                    className="font-semibold transition-opacity hover:opacity-85"
                  >
                    {activeCluster.shortName}
                  </button>
                </>
              )}
              {activeGalaxy && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="max-w-[220px] truncate text-[#F8F4EC]">
                    {activeGalaxy.shortLabel}
                    <span className="text-[#94A3B8]">
                      {' · '}
                      {activeGalaxy.constellationName}
                    </span>
                  </span>
                </>
              )}
            </nav>
          </div>

          {/* Top-Right: Perched Odie beside Cards (inside Galaxy), Golden Sequence Stepper, Reversible Fly Out & Audio */}
          <div
            data-testid="cosmic-top-right-bar"
            className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5"
          >
            {/* Inside a Galaxy: Odie Perched Beside the Curved 3D Card Arc + Golden Path Card Stepper (Q9 & Q15) */}
            {cosmicTier === 'galaxy' && activeGalaxy && (
              <div
                data-testid="cosmic-galaxy-perched-odie"
                className="hidden items-center gap-1.5 rounded-xl border border-[#F3C979]/35 bg-[#06101F]/94 px-2 py-0.5 shadow-[0_8px_22px_rgba(0,0,0,0.68)] md:flex"
              >
                <OdysseyMascot
                  tone="dark"
                  perched={!isCameraInFlight}
                  isActivePerch
                  spinObservationRef={odieSpinObsRef}
                  className="h-8 w-8 sm:h-9 sm:w-9"
                />
                <div className="flex items-center gap-0.5 font-mono text-[10.5px] text-[#FFF4D2] tabular-nums">
                  <button
                    type="button"
                    data-testid="cosmic-prev-star-card"
                    aria-label="Previous lesson along golden sequence path"
                    onClick={() => handleStepGoldenSequenceCard(-1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-white/8 hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-0.5 whitespace-nowrap">
                    {activeStarIndexInGalaxy + 1}/{activeGalaxy.starIds.length}
                  </span>
                  <button
                    type="button"
                    data-testid="cosmic-next-star-card"
                    aria-label="Next lesson along golden sequence path"
                    onClick={() => handleStepGoldenSequenceCard(1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-white/8 hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {activeGalaxy && (
              <button
                type="button"
                data-testid="cosmic-open-topic-room"
                onClick={() => onOpenSubtopic(activeGalaxy.subjectId, activeGalaxy.id)}
                className="hidden min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-[#06101F]/94 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#2DD4BF]/70 hover:text-white xl:inline-flex"
              >
                <span>Topic Room</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {/* Step-by-Step Reversible Perspective Fly-Out Button (Q10) */}
            {canPullBack && (
              <button
                type="button"
                data-testid="cosmic-fly-out-step"
                onClick={handleFlyOutStep}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#F3C979]/55 bg-[#06101F]/94 px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#FFF3D1] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#0D1E36] sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                <span>
                  {pulledCousinStarId
                    ? 'Release'
                    : cosmicTier === 'galaxy'
                      ? 'Fly Out'
                      : 'Night Sky'}
                </span>
              </button>
            )}

            {/* Direct 1-Tap Full Night Sky Overview Button when inside a Constellation */}
            {cosmicTier === 'galaxy' && !pulledCousinStarId && (
              <button
                type="button"
                data-testid="web-reset-overview"
                onClick={handlePullBackOverview}
                aria-label="Pull all the way back to full Night Sky overview"
                className="hidden min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-[#06101F]/94 px-2.5 text-xs font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:border-[#F3C979]/65 hover:text-white md:inline-flex"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                <span>Night Sky</span>
              </button>
            )}

            <FlightSoundToggle
              muted={soundMuted}
              onToggle={onToggleSound}
              tone="dark"
              className="h-[34px] w-[34px] rounded-xl bg-[#06101F]/94 sm:h-9 sm:w-9"
            />
          </div>
        </div>

        {/* Specific-Constellation Sanctuary Identity Caption when inside a constellation */}
        {cosmicTier === 'galaxy' && activeGalaxy && !pulledCousinStarId && (
          <div className="pointer-events-none flex justify-center">
            <p
              data-testid="cosmic-active-galaxy-banner"
              className="truncate px-3 text-center text-[11px] font-medium tracking-wide text-[#E2E8F0] [text-shadow:0_1px_10px_rgba(0,0,0,0.96)] sm:text-xs"
            >
              <span style={{ color: activeGalaxy.accentHex }} className="font-semibold">
                {activeCluster?.shortName ?? activeGalaxy.subjectId}
              </span>
              <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">
                ·
              </span>
              <span className="font-display font-semibold text-[#FFF8EA]">
                {activeGalaxy.cleanTitle}
              </span>
              <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">
                ·
              </span>
              <span className="font-normal text-[#B8C7D8]">
                {activeGalaxy.constellationName}
              </span>
            </p>
          </div>
        )}

        {/* Quiet Auto-Fading First-Visit Flight Orientation Cue */}
        {!hasExploredYet && cosmicTier === 'supercluster' && (
          <div className="pointer-events-none flex justify-center">
            <p
              data-testid="cosmic-onboarding-cue"
              className="px-2 text-center text-[10px] font-normal tracking-wide whitespace-nowrap text-[#CBD5E1]/82 [text-shadow:0_1px_10px_rgba(0,0,0,0.96)] sm:text-[10.5px]"
            >
              <span className="md:hidden">
                Drag sky to look 360° · Roll right wheel or tap a constellation
              </span>
              <span className="hidden md:inline">
                Drag sky to look 360° · Scroll wheel or click any constellation to fly
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Layer 3E: Collapsible Bottom Smoked-Glass Cross-Disciplinary Connection Bridge Dock (Q5) */}
      {activeBridge && activeBridgeEndpoints && (
        <div
          data-web-hud="true"
          className="pointer-events-none relative z-30 mx-auto mt-auto w-full max-w-[900px] px-2.5 pb-2.5 sm:px-5 sm:pb-3.5"
        >
          {dockCollapsed ? (
            <div className="flex justify-center">
              <button
                type="button"
                data-testid="cosmic-toggle-dock"
                onClick={() => setDockCollapsed(false)}
                className="pointer-events-auto inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-white/16 bg-[#06101F]/94 px-3.5 py-1.5 text-xs font-semibold text-[#F8F4EC] shadow-[0_10px_26px_rgba(0,0,0,0.75)] transition-colors hover:border-[#F3C979]/65"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                <span className="max-w-[240px] truncate sm:max-w-[360px]">
                  {activeBridge.bridgeTitle}
                </span>
                <ChevronUp className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
              </button>
            </div>
          ) : isCompactMobile && !mobileDockExpanded ? (
            /* Mobile Compact Single-Bar Bridge Dock (< 15% aggregate sticky height at rest!) */
            <div
              data-testid="cosmic-bridge-dock"
              className="pointer-events-auto mr-14 flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#06101F]/95 px-3 py-2 shadow-[0_14px_32px_rgba(0,0,0,0.82)]"
            >
              <button
                type="button"
                onClick={() => setMobileDockExpanded(true)}
                className="flex min-w-0 flex-1 flex-col text-left"
              >
                <span className="truncate font-mono text-[10px] text-[#B8C7D8]">
                  <span style={{ color: activeBridgeEndpoints.homeStar?.accentHex }}>
                    {activeBridgeEndpoints.homeSubject?.shortName}
                  </span>
                  {' ⇄ '}
                  <span style={{ color: activeBridgeEndpoints.cousinStar?.accentHex }}>
                    {activeBridgeEndpoints.cousinSubject?.shortName}
                  </span>
                  {' · Tap for explanation'}
                </span>
                <span className="font-display truncate text-xs font-semibold text-[#F8F4EC]">
                  {activeBridge.bridgeTitle}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                {cosmicTier === 'galaxy' && (
                  <button
                    type="button"
                    data-testid="cosmic-compare-cousin"
                    onClick={handleToggleCompareCousin}
                    aria-label={
                      pulledCousinStarId
                        ? 'Return cousin card'
                        : 'Pull cousin card side by side'
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold ${
                      pulledCousinStarId
                        ? 'border-[#F3C979] bg-[#F3C979]/18 text-[#FFF4D2]'
                        : 'border-white/16 bg-white/6 text-[#E2E8F0]'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  data-testid="cosmic-ride-strand"
                  onClick={() => handleRideGossamerStrand()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#225D58] px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] hover:bg-[#2A6F69]"
                >
                  <span>Fly</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="cosmic-toggle-dock"
                  aria-label="Expand spelled-out connection explanation"
                  onClick={() => setMobileDockExpanded(true)}
                  className="inline-flex h-[34px] w-[28px] items-center justify-center rounded-lg text-[#94A3B8] hover:text-white"
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            /* Full Spelled-Out Interdisciplinary Connection Bridge (Q5: Both Topic Names + Shared Principle + Clear Explanation) */
            <section
              data-testid="cosmic-bridge-dock"
              aria-label="Spelled-Out Interdisciplinary Connection Bridge"
              className={`pointer-events-auto rounded-2xl border border-white/16 bg-[#06101F]/96 px-3.5 py-2.5 shadow-[0_16px_38px_rgba(0,0,0,0.86)] sm:px-5 sm:py-3 ${
                isCompactMobile ? 'mr-14' : ''
              }`}
            >
              {/* Row 1: Both Concrete Topic & Lesson Names Explicitly Paired (Q5) + Stepper & Hide */}
              <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-1.5">
                <div
                  data-testid="cosmic-bridge-topic-pair"
                  className="min-w-0 flex-1 text-[11px] leading-snug text-[#E2E8F0] sm:text-xs"
                >
                  <span
                    style={{ color: activeBridgeEndpoints.homeStar?.accentHex }}
                    className="font-mono font-semibold"
                  >
                    {activeBridgeEndpoints.homeSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.homeStar && (
                    <span className="font-medium text-[#FFF8EC]">
                      {': '}
                      {activeBridgeEndpoints.homeStar.lesson.title}
                    </span>
                  )}
                  <span className="mx-1.5 font-mono text-[#F3C979]">⇄</span>
                  <span
                    style={{ color: activeBridgeEndpoints.cousinStar?.accentHex }}
                    className="font-mono font-semibold"
                  >
                    {activeBridgeEndpoints.cousinSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.cousinStar && (
                    <span className="font-medium text-[#FFF8EC]">
                      {': '}
                      {activeBridgeEndpoints.cousinStar.lesson.title}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {contextualBridges.length > 1 && (
                    <div className="flex items-center gap-0.5 font-mono text-[10.5px] text-[#94A3B8] tabular-nums">
                      <button
                        type="button"
                        data-testid="cosmic-prev-bridge"
                        aria-label="Previous cousin connection"
                        onClick={() => handleCycleBridge(-1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/8 hover:text-white"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span>
                        {activeBridgeIdx + 1}/{contextualBridges.length}
                      </span>
                      <button
                        type="button"
                        data-testid="cosmic-next-bridge"
                        aria-label="Next cousin connection"
                        onClick={() => handleCycleBridge(1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/8 hover:text-white"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid="cosmic-toggle-dock"
                    aria-label="Collapse bridge panel"
                    onClick={() => {
                      if (isCompactMobile) setMobileDockExpanded(false);
                      else setDockCollapsed(true);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-[#94A3B8] transition-colors hover:bg-white/8 hover:text-white"
                  >
                    {isCompactMobile ? (
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <>
                        <span>Hide</span>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Row 2: Shared Principle Headline + Complete Plain-English Explanation + Actions (Q5) */}
              <div className="mt-2 flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="font-mono text-[10px] font-semibold text-[#F3C979]">
                      Shared Principle ·
                    </span>
                    <h2 className="font-display text-sm font-bold tracking-[-0.01em] text-[#FFF6E0] sm:text-[15px]">
                      {activeBridge.bridgeTitle}
                    </h2>
                  </div>
                  <p
                    data-testid="cosmic-bridge-explanation"
                    className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#D8E3F0] sm:text-[12.5px]"
                  >
                    {renderScientificText(
                      activeBridge.explanation,
                      `dock-exp-${activeBridge.id}`
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {cosmicTier === 'galaxy' || activeStar ? (
                    pulledCousinStarId ? (
                      <>
                        {activeBridgeEndpoints.homeStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-lesson"
                            onClick={() => {
                              const targetId = activeBridgeEndpoints.homeStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                          >
                            <span>
                              Open {activeBridgeEndpoints.homeSubject?.shortName}
                            </span>
                          </button>
                        )}

                        {activeBridgeEndpoints.cousinStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-cousin-lesson"
                            onClick={() => {
                              const targetId = activeBridgeEndpoints.cousinStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#1B2538] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF4D2] transition-colors hover:border-[#F3C979] hover:bg-[#23314A] sm:min-h-[36px]"
                          >
                            <span>
                              Open {activeBridgeEndpoints.cousinSubject?.shortName}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          data-testid="cosmic-ride-strand"
                          onClick={() => handleRideGossamerStrand()}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#12353A] px-3 text-xs font-semibold whitespace-nowrap text-[#E6FFFA] transition-colors hover:border-[#2DD4BF] hover:bg-[#18464C] sm:min-h-[36px]"
                        >
                          <span>
                            Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          data-testid="cosmic-compare-cousin"
                          onClick={handleToggleCompareCousin}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/18 bg-white/6 px-2.5 text-xs font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:border-[#F3C979]/65 hover:text-white sm:min-h-[36px]"
                        >
                          <span>Return Cousin</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          data-testid="cosmic-compare-cousin"
                          onClick={handleToggleCompareCousin}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#F3C979]/50 bg-[#182235] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF4D2] transition-colors hover:border-[#F3C979] hover:bg-[#212F47] sm:min-h-[36px]"
                        >
                          <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Pull Cousin Side-by-Side</span>
                        </button>

                        <button
                          type="button"
                          data-testid="cosmic-ride-strand"
                          onClick={() => handleRideGossamerStrand()}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#12353A] px-3 text-xs font-semibold whitespace-nowrap text-[#E6FFFA] transition-colors hover:border-[#2DD4BF] hover:bg-[#18464C] sm:min-h-[36px]"
                        >
                          <span>
                            Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>

                        {activeBridgeEndpoints.homeStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-lesson"
                            onClick={() => {
                              const targetId =
                                focusedStarId ?? activeBridgeEndpoints.homeStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                          >
                            <span>Open Lesson</span>
                          </button>
                        )}
                      </>
                    )
                  ) : (
                    <>
                      {activeBridgeEndpoints.homeGalaxy && (
                        <button
                          type="button"
                          data-testid="cosmic-fly-source"
                          onClick={() =>
                            handleFlyToGalaxy(
                              activeBridgeEndpoints.homeGalaxy!.id,
                              activeBridgeEndpoints.homeStar?.id
                            )
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/16 bg-white/6 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#F3C979]/65 hover:text-white sm:min-h-[36px]"
                        >
                          <span>
                            Explore {activeBridgeEndpoints.homeGalaxy.shortLabel}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="cosmic-ride-strand"
                        onClick={() => handleRideGossamerStrand()}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                      >
                        <span>
                          Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
      {/* Graceful WebGL Context-Loss Recovery Veil (mobile Safari/Chrome GPU reclaim recovery) */}
      <WebglContextRecoveryOverlay
        visible={contextLossState.contextLost}
        exhaustedAutoRetries={contextLossState.exhaustedAutoRetries}
        onReload={handleManualReload}
      />
    </div>
  );
};
