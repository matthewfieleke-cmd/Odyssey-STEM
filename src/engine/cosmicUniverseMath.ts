/**
 * Omni-Directional 3D Real-Constellation Night Sky Layout, Sightline-Locked Staggered 3D Star
 * Parallax, Reversible Zoom-In / Fly-Out Perspective Trajectory, Star-to-Star Sequential Rail,
 * Soft 3D Flight Reticle Target Solver, and First-Person Odie Wing Rig Math.
 *
 * Pure TypeScript module (zero DOM / WebGL / binary image imports) so every astronomical
 * sightline invariant, smooth LOD transition, reversible depth scrub, and 6-DOF flight step is
 * deterministically unit-tested via `node:test`.
 */

import { getLessonById } from '../data/lessons';
import { SUBJECT_ROOM_THEMES } from './subjectRoomThemes';
import {
  evalQuadraticBezier3D,
  getInterdisciplinaryGraph,
  type ConceptBridgeEdge,
  type InterdisciplinaryGraph,
} from './interdisciplinaryGraph';
import {
  HARVARD_SPECTRAL_HEX,
  REAL_CONSTELLATION_BY_SUBTOPIC_ID,
  REAL_CONSTELLATIONS_CATALOG,
  formatRealStarSubtitle,
  magnitudeToStarSizeScale,
  raDecToCelestialUnitVec3,
  resolveConstellationStarsAndEdges,
  type HarvardSpectralClass,
} from './realConstellationsCatalog';
import { clamp, damp, lerp, type Vec3 } from './spatialRoomMath';
import type { Lesson, SubjectId } from '../types/curriculum';

export type CosmicScaleTier = 'supercluster' | 'cluster' | 'galaxy';
export type GalaxyMorphologyKind = 'grand-spiral' | 'barred-spiral' | 'flocculent-disc';

export interface CosmicClusterNode {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  radius: number;
  galaxyIds: string[];
  lessonCount: number;
  crossBridgeCount: number;
}

export interface CosmicGalaxyNode {
  id: string;
  subjectId: SubjectId;
  number: number;
  shortLabel: string;
  cleanTitle: string;
  summary: string;
  /** Official IAU Latin constellation name (e.g. "Orion", "Cassiopeia"). */
  constellationName: string;
  /** Official 3-letter IAU abbreviation (e.g. "Ori", "Cas"). */
  constellationAbbrev: string;
  /** Classical English constellation epithet (e.g. "The Hunter"). */
  constellationEnglish: string;
  /** Astronomical Right Ascension in hours [0..24). */
  raHours: number;
  /** Astronomical Declination in degrees [-75..+75]. */
  decDeg: number;
  /** Authentic stick-figure line segments (0-based indices into `starIds`). */
  asterismEdges: Array<[number, number]>;
  /** Ordered 3D camera rail waypoints [0..N-1] framing each constellation star sequentially. */
  railWaypoints: Vec3[];
  /** Ideal forward axial distance from `railWaypoints[k]` to Star `k`. */
  standOff: number;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  /** Tangent plane normal (kept for backward compatibility with gossamer bow control points). */
  discNormal: Vec3;
  /** Upright camera approach vector (pointing back toward the center `(0, 0, 0)`). */
  approachNormal: Vec3;
  /** Outward radial sightline axis (`-approachNormal`) from `(0, 0, 0)` through the constellation. */
  inwardDir: Vec3;
  /** Average unit direction along the interior star-to-star camera rail from Star 01 to Star N. */
  ladderDir: Vec3;
  /** Default camera offset relative to Star 01 (`railWaypoints[0] - corridorStartPos`). */
  camRailOffset: Vec3;
  /** Start anchor (Star 01 position) of the constellation's staggered 3D star sequence. */
  corridorStartPos: Vec3;
  /** End anchor (final Star N position) of the constellation's staggered 3D star sequence. */
  corridorEndPos: Vec3;
  /** World-space radial depth step between consecutive stars along their sightline rays. */
  corridorStep: number;
  /** Horizontal right tangent vector on the celestial sphere (screen right when facing from origin). */
  galleryRight: Vec3;
  /** Vertical up tangent vector on the celestial sphere (celestial North / screen up). */
  galleryUp: Vec3;
  morphology: GalaxyMorphologyKind;
  inclination01: number;
  radius: number;
  starIds: string[];
  /** Ordered 3D star positions [0..N-1] in this constellation. */
  goldenSequencePoints: Vec3[];
  crossBridgeCount: number;
  connectedSubjectIds: SubjectId[];
  connectedGalaxyIds: string[];
}

export interface CosmicStarNode {
  id: string; // lessonId
  lesson: Lesson;
  subjectId: SubjectId;
  galaxyId: string; // subtopicId
  galaxyShortLabel: string;
  constellationName: string;
  bayerDesignation: string;
  properStarName: string;
  /** Quiet astronomical subtitle for 3D cards (e.g. "α Ori · Betelgeuse"). */
  starSubtitle: string;
  apparentMagnitude: number;
  starSizeScale: number;
  spectralClass: HarvardSpectralClass;
  spectralHex: string;
  patternNx: number;
  patternNy: number;
  /** Exact unit sightline vector from `(0, 0, 0)` so the constellation silhouette is 100% authentic from center. */
  sightlineUnitDir: Vec3;
  /** Staggered radial distance from `(0, 0, 0)` along `sightlineUnitDir`. */
  radialDistance: number;
  indexInGalaxy: number;
  totalInGalaxy: number;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  localOffset: Vec3;
  /** Signed axial offset along `galaxy.inwardDir` relative to `galaxy.position`. */
  corridorAxialOffset: number;
  /** Angular offset (radians) relative to constellation center. */
  arcAngleRad: number;
  /** Cross-disciplinary bridge IDs directly connected to this specific lesson. */
  bridgeIds: string[];
  /** Primary cross-disciplinary bridge directly connected to this lesson (null if none). */
  primaryBridgeId: string | null;
}

export interface GossamerStreamSpec {
  id: string;
  tier: 'cluster' | 'galaxy';
  fromPos: Vec3;
  ctrlPos: Vec3;
  toPos: Vec3;
  subjectA: SubjectId;
  subjectB: SubjectId;
  galaxyA?: string;
  galaxyB?: string;
  colorA: string;
  colorB: string;
  ribbonHalfWidth: number;
  strandCount: number;
  pulseSpeedHz: number;
  featuredBridgeId: string;
  sharedPrincipleTitle: string;
  bridgeIds: string[];
}

export type CosmicLayoutOrientation = 'landscape' | 'portrait';

export function resolveCosmicLayoutOrientation(
  viewportAspect: number
): CosmicLayoutOrientation {
  return (viewportAspect || 1.6) < 0.95 ? 'portrait' : 'landscape';
}

export interface CosmicUniverseLayout {
  orientation: CosmicLayoutOrientation;
  graph: InterdisciplinaryGraph;
  clusters: CosmicClusterNode[];
  clusterById: Record<SubjectId, CosmicClusterNode>;
  galaxies: CosmicGalaxyNode[];
  galaxyById: Record<string, CosmicGalaxyNode>;
  stars: CosmicStarNode[];
  starById: Record<string, CosmicStarNode>;
  clusterStreams: GossamerStreamSpec[];
  galaxyStreams: GossamerStreamSpec[];
}

export const LESSON_CORRIDOR_STEP = 60;
const CELESTIAL_SPHERE_BASE_RADIUS = 1940;

const MORPHOLOGY_CYCLE: GalaxyMorphologyKind[] = [
  'grand-spiral',
  'barred-spiral',
  'flocculent-disc',
];

export function vec3Sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function vec3Add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function vec3Scale(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function vec3Dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function vec3Cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function vec3Length(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function vec3Distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function vec3Normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return { x: 0, y: 0, z: -1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (Math.abs(edge1 - edge0) < 1e-6) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

const cachedUniverseLayouts: Partial<
  Record<CosmicLayoutOrientation, CosmicUniverseLayout>
> = {};

/**
 * Deterministically constructs the 360° Real-Constellation Night Sky around `(0, 0, 0)`:
 *   • 8 Contiguous Real-Sky Discipline Regions spanning all 4 horizontal quadrants
 *   • 60 Authentic IAU Constellations (1-to-1 with the 60 curriculum subtopics)
 *   • 424 Principal Stars placed strictly along their true celestial sightline rays from `(0, 0, 0)`
 *     at monotonically staggered 3D radial depths (`LESSON_CORRIDOR_STEP = 60`), so every
 *     constellation renders its true astronomical silhouette from `(0, 0, 0)` and opens into a
 *     navigable 3D perspective star field close-up
 *   • Faint two-color gossamer bridges connecting cross-disciplinary cousin constellations
 */
export function getCosmicUniverseLayout(
  orientation: CosmicLayoutOrientation = 'landscape'
): CosmicUniverseLayout {
  const cached = cachedUniverseLayouts[orientation];
  if (cached) return cached;

  const graph = getInterdisciplinaryGraph();

  const directBridgesByLesson = new Map<string, ConceptBridgeEdge[]>();
  const cousinGalaxiesMap = new Map<string, Set<string>>();

  const registerCousinPair = (gA: string, gB: string) => {
    if (gA === gB) return;
    let setA = cousinGalaxiesMap.get(gA);
    if (!setA) {
      setA = new Set<string>();
      cousinGalaxiesMap.set(gA, setA);
    }
    setA.add(gB);
  };

  for (const br of graph.bridges) {
    const sList = directBridgesByLesson.get(br.sourceLessonId) ?? [];
    sList.push(br);
    directBridgesByLesson.set(br.sourceLessonId, sList);

    const tList = directBridgesByLesson.get(br.targetLessonId) ?? [];
    tList.push(br);
    directBridgesByLesson.set(br.targetLessonId, tList);

    registerCousinPair(br.sourceSubtopicId, br.targetSubtopicId);
    registerCousinPair(br.targetSubtopicId, br.sourceSubtopicId);
  }

  const isPortrait = orientation === 'portrait';
  const overviewAnchor: Vec3 = { x: 0, y: 0, z: 0 };

  const clusters: CosmicClusterNode[] = [];
  const clusterById = {} as Record<SubjectId, CosmicClusterNode>;
  const galaxies: CosmicGalaxyNode[] = [];
  const galaxyById: Record<string, CosmicGalaxyNode> = {};
  const stars: CosmicStarNode[] = [];
  const starById: Record<string, CosmicStarNode> = {};

  interface PendingConstellationPlacement {
    subId: string;
    subjectId: SubjectId;
    idealPos: Vec3;
    pos: Vec3;
    myGlobalIdx: number;
    raHours: number;
    decDeg: number;
  }

  const pendingGalaxies: PendingConstellationPlacement[] = [];
  let globalGalaxyIdx = 0;

  for (const baseCluster of graph.clusters) {
    const subjectId = baseCluster.subjectId;
    const subIds = baseCluster.subtopicIds;

    subIds.forEach((subId, gIdx) => {
      const baseSub = graph.subtopicById[subId];
      if (!baseSub) return;

      const myGlobalIdx = globalGalaxyIdx++;
      const fallbackSpec =
        REAL_CONSTELLATIONS_CATALOG[myGlobalIdx % REAL_CONSTELLATIONS_CATALOG.length];
      const spec = REAL_CONSTELLATION_BY_SUBTOPIC_ID[subId] ?? fallbackSpec;
      const unitDir = raDecToCelestialUnitVec3(spec.raHours, spec.decDeg);
      // Subtle radial variation across neighbors adds gentle natural depth between adjacent constellations
      const radiusOffset = ((gIdx % 3) - 1) * 48;
      const idealPos = vec3Scale(unitDir, CELESTIAL_SPHERE_BASE_RADIUS + radiusOffset);

      pendingGalaxies.push({
        subId,
        subjectId,
        idealPos,
        pos: { ...idealPos },
        myGlobalIdx,
        raHours: spec.raHours,
        decDeg: spec.decDeg,
      });
    });
  }

  // Stage 2: Gentle spherical pairwise relaxation so adjacent constellations never overlap in 3D
  // while preserving their authentic Right Ascension / Declination sky neighborhoods!
  const minPairSeparation = 405;
  for (let iter = 0; iter < 28; iter++) {
    for (let i = 0; i < pendingGalaxies.length; i++) {
      for (let j = i + 1; j < pendingGalaxies.length; j++) {
        const a = pendingGalaxies[i];
        const b = pendingGalaxies[j];
        const delta = vec3Sub(b.pos, a.pos);
        const dist = vec3Length(delta);
        if (dist < minPairSeparation) {
          const dir =
            dist > 1e-3
              ? vec3Scale(delta, 1 / dist)
              : { x: 0.707, y: 0.5, z: 0.5 };
          const push = (minPairSeparation - dist) * 0.52;
          a.pos = vec3Sub(a.pos, vec3Scale(dir, push));
          b.pos = vec3Add(b.pos, vec3Scale(dir, push));
        }
      }
    }

    // Gently tether each constellation toward its true RA/Dec sky anchor and spherical shell
    for (const pg of pendingGalaxies) {
      pg.pos = {
        x: lerp(pg.pos.x, pg.idealPos.x, 0.08),
        y: lerp(pg.pos.y, pg.idealPos.y, 0.08),
        z: lerp(pg.pos.z, pg.idealPos.z, 0.08),
      };
      const r = vec3Length(pg.pos);
      if (r > 1e-3) {
        const clampedR = clamp(r, 1780, 2180);
        pg.pos = vec3Scale(pg.pos, clampedR / r);
      }
    }
  }

  // Final exact pairwise separation sweep
  for (let iter = 0; iter < 12; iter++) {
    for (let i = 0; i < pendingGalaxies.length; i++) {
      for (let j = i + 1; j < pendingGalaxies.length; j++) {
        const a = pendingGalaxies[i];
        const b = pendingGalaxies[j];
        const delta = vec3Sub(b.pos, a.pos);
        const dist = vec3Length(delta);
        if (dist < minPairSeparation) {
          const dir =
            dist > 1e-3
              ? vec3Scale(delta, 1 / dist)
              : { x: 0.707, y: 0.5, z: 0.5 };
          const push = (minPairSeparation - dist) * 0.52;
          a.pos = vec3Sub(a.pos, vec3Scale(dir, push));
          b.pos = vec3Add(b.pos, vec3Scale(dir, push));
        }
      }
    }
  }

  // Compute each of the 8 Discipline Sky Region anchors from the spherical centroid of its constellations
  const pendingBySubId = new Map<string, PendingConstellationPlacement>();
  for (const pg of pendingGalaxies) {
    pendingBySubId.set(pg.subId, pg);
  }

  for (const baseCluster of graph.clusters) {
    const subjectId = baseCluster.subjectId;
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const subIds = baseCluster.subtopicIds;

    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let sumR = 0;
    let count = 0;
    for (const sid of subIds) {
      const pg = pendingBySubId.get(sid);
      if (!pg) continue;
      sumX += pg.pos.x;
      sumY += pg.pos.y;
      sumZ += pg.pos.z;
      sumR += vec3Length(pg.pos);
      count += 1;
    }

    const avgR = count > 0 ? sumR / count : CELESTIAL_SPHERE_BASE_RADIUS;
    const centroidDir = vec3Normalize({
      x: sumX || 0,
      y: sumY || 0,
      z: sumZ || -1,
    });
    const clusterPos = vec3Scale(centroidDir, Number(avgR.toFixed(2)));

    let maxMemberDist = 460;
    for (const sid of subIds) {
      const pg = pendingBySubId.get(sid);
      if (pg) {
        maxMemberDist = Math.max(maxMemberDist, vec3Distance(clusterPos, pg.pos));
      }
    }

    const clusterNode: CosmicClusterNode = {
      subjectId,
      name: baseCluster.name,
      shortName: baseCluster.shortName,
      tagline: baseCluster.tagline,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      position: clusterPos,
      radius: Math.round(clamp(maxMemberDist * 0.85, 460, 780)),
      galaxyIds: [...subIds],
      lessonCount: baseCluster.lessonCount,
      crossBridgeCount: baseCluster.crossBridgeCount,
    };
    clusters.push(clusterNode);
    clusterById[subjectId] = clusterNode;
  }

  // Stage 3: Build each constellation's sightline-locked staggered 3D stars & sequential camera rail
  const patternRadius = isPortrait ? 52 : 64;
  const standOff = isPortrait ? 276 : 154;
  const lateralTrackFactor = isPortrait ? 0.24 : 0.28;
  // Shift portrait mobile constellation framing ~30px left so every 3D card clears the right scroll wheel!
  const mobileRightCameraShift = isPortrait ? 13 : 0;
  const verticalCameraShift = isPortrait ? -4 : -5;

  for (const pg of pendingGalaxies) {
    const { subId, subjectId, pos: galaxyPos, myGlobalIdx } = pg;
    const baseSub = graph.subtopicById[subId];
    if (!baseSub) continue;
    const theme = SUBJECT_ROOM_THEMES[subjectId];

    const fallbackSpec =
      REAL_CONSTELLATIONS_CATALOG[myGlobalIdx % REAL_CONSTELLATIONS_CATALOG.length];
    const spec = REAL_CONSTELLATION_BY_SUBTOPIC_ID[subId] ?? fallbackSpec;

    // Exact radial sightline frame from (0, 0, 0) through the constellation center
    const approachNormal = vec3Normalize(vec3Sub(overviewAnchor, galaxyPos));
    const inwardDir = vec3Scale(approachNormal, -1);
    const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
    const galleryRight = vec3Normalize(vec3Cross(worldUp, approachNormal));
    const galleryUp = vec3Normalize(vec3Cross(approachNormal, galleryRight));

    const lessonIds = baseSub.lessonIds;
    const starCount = lessonIds.length;
    const resolvedConstellation = resolveConstellationStarsAndEdges(spec, starCount);

    const goldenSequencePoints: Vec3[] = [];
    const railWaypoints: Vec3[] = [];
    const corridorStep = LESSON_CORRIDOR_STEP;
    const baseRadius = vec3Length(galaxyPos);
    const halfIdx = Math.max(0, starCount - 1) * 0.5;

    lessonIds.forEach((lessonId, sIdx) => {
      const lesson = getLessonById(lessonId);
      if (!lesson) return;

      const starSpec = resolvedConstellation.stars[sIdx];
      const centeredIdx = sIdx - halfIdx;

      // 1. True 2D tangent-plane sky point on the celestial sphere
      const skyPlanePoint: Vec3 = {
        x:
          galaxyPos.x +
          galleryRight.x * (starSpec.nx * patternRadius) +
          galleryUp.x * (starSpec.ny * patternRadius),
        y:
          galaxyPos.y +
          galleryRight.y * (starSpec.nx * patternRadius) +
          galleryUp.y * (starSpec.ny * patternRadius),
        z:
          galaxyPos.z +
          galleryRight.z * (starSpec.nx * patternRadius) +
          galleryUp.z * (starSpec.ny * patternRadius),
      };

      // 2. Unit sightline ray from center (0, 0, 0) -> guarantees 100% authentic constellation shape from center!
      const sightlineUnitDir = vec3Normalize(skyPlanePoint);

      // 3. Monotonically increasing radial depth r_k along sightlineUnitDir -> staggered 3D perspective close-up!
      const radialDistance = Number((baseRadius + centeredIdx * corridorStep).toFixed(2));
      const starPos = vec3Scale(sightlineUnitDir, radialDistance);
      const localOffset = vec3Sub(starPos, galaxyPos);
      const corridorAxialOffset = Number(vec3Dot(localOffset, inwardDir).toFixed(2));
      const localLatX = vec3Dot(localOffset, galleryRight);
      const localLatY = vec3Dot(localOffset, galleryUp);
      const arcAngleRad = Math.atan2(localLatX, Math.max(120, baseRadius));

      goldenSequencePoints.push(starPos);

      // 4. Camera rail waypoint k: frames Star k at exact depth `standOff` while keeping all
      //    upcoming constellation stars k+1..N-1 simultaneously visible in 3D perspective!
      const camWaypoint: Vec3 = {
        x:
          galaxyPos.x +
          inwardDir.x * (corridorAxialOffset - standOff) +
          galleryRight.x * (localLatX * lateralTrackFactor + mobileRightCameraShift) +
          galleryUp.x * (localLatY * lateralTrackFactor + verticalCameraShift),
        y:
          galaxyPos.y +
          inwardDir.y * (corridorAxialOffset - standOff) +
          galleryRight.y * (localLatX * lateralTrackFactor + mobileRightCameraShift) +
          galleryUp.y * (localLatY * lateralTrackFactor + verticalCameraShift),
        z:
          galaxyPos.z +
          inwardDir.z * (corridorAxialOffset - standOff) +
          galleryRight.z * (localLatX * lateralTrackFactor + mobileRightCameraShift) +
          galleryUp.z * (localLatY * lateralTrackFactor + verticalCameraShift),
      };
      railWaypoints.push(camWaypoint);

      const direct = directBridgesByLesson.get(lessonId) ?? [];
      const sortedDirect = [...direct].sort(
        (a, b) =>
          Number(Boolean(b.isCuratedHighlight)) - Number(Boolean(a.isCuratedHighlight))
      );

      const starNode: CosmicStarNode = {
        id: lessonId,
        lesson,
        subjectId,
        galaxyId: subId,
        galaxyShortLabel: baseSub.shortLabel,
        constellationName: spec.constellationName,
        bayerDesignation: starSpec.bayer,
        properStarName: starSpec.properName,
        starSubtitle: formatRealStarSubtitle(starSpec),
        apparentMagnitude: starSpec.mag,
        starSizeScale: magnitudeToStarSizeScale(starSpec.mag),
        spectralClass: starSpec.spectral,
        spectralHex: HARVARD_SPECTRAL_HEX[starSpec.spectral],
        patternNx: starSpec.nx,
        patternNy: starSpec.ny,
        sightlineUnitDir,
        radialDistance,
        indexInGalaxy: sIdx,
        totalInGalaxy: starCount,
        accentHex: theme.accentHex,
        secondaryHex: theme.secondaryHex,
        position: starPos,
        localOffset,
        corridorAxialOffset,
        arcAngleRad,
        bridgeIds: sortedDirect.map((b) => b.id),
        primaryBridgeId: sortedDirect[0]?.id ?? null,
      };
      stars.push(starNode);
      starById[lessonId] = starNode;
    });

    const corridorStartPos = goldenSequencePoints[0] ?? galaxyPos;
    const corridorEndPos =
      goldenSequencePoints[goldenSequencePoints.length - 1] ?? galaxyPos;
    const firstWaypoint =
      railWaypoints[0] ?? vec3Add(corridorStartPos, vec3Scale(approachNormal, standOff));
    const lastWaypoint =
      railWaypoints[railWaypoints.length - 1] ??
      vec3Add(corridorEndPos, vec3Scale(approachNormal, standOff));
    const railSpanVec = vec3Sub(lastWaypoint, firstWaypoint);
    const ladderDir =
      vec3Length(railSpanVec) > 1e-3 ? vec3Normalize(railSpanVec) : inwardDir;
    const camRailOffset = vec3Sub(firstWaypoint, corridorStartPos);

    const galaxyNode: CosmicGalaxyNode = {
      id: subId,
      subjectId,
      number: baseSub.number,
      shortLabel: baseSub.shortLabel,
      cleanTitle: baseSub.cleanTitle,
      summary: baseSub.summary,
      constellationName: spec.constellationName,
      constellationAbbrev: spec.abbrev,
      constellationEnglish: spec.englishTitle,
      raHours: spec.raHours,
      decDeg: spec.decDeg,
      asterismEdges: resolvedConstellation.asterismEdges,
      railWaypoints,
      standOff,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      position: galaxyPos,
      discNormal: approachNormal,
      approachNormal,
      inwardDir,
      ladderDir,
      camRailOffset,
      corridorStartPos,
      corridorEndPos,
      corridorStep,
      galleryRight,
      galleryUp,
      morphology: MORPHOLOGY_CYCLE[myGlobalIdx % MORPHOLOGY_CYCLE.length],
      inclination01: 0,
      radius: isPortrait ? 92 : 112,
      starIds: [...lessonIds],
      goldenSequencePoints,
      crossBridgeCount: baseSub.crossBridgeCount,
      connectedSubjectIds: [...baseSub.connectedSubjectIds],
      connectedGalaxyIds: Array.from(cousinGalaxiesMap.get(subId) ?? []),
    };
    galaxies.push(galaxyNode);
    galaxyById[subId] = galaxyNode;
  }

  // Build bowed 3D Two-Color Gossamer Threads between Discipline Sky Regions & Cousin Constellations
  // Enforce radial clearance around (0, 0, 0) so cross-sky threads arch gracefully around the night-sky center!
  const ensureCenterClearance = (
    ctrl: Vec3,
    chord: Vec3,
    idxSeed: number,
    minRadius: number
  ): Vec3 => {
    const r = vec3Length(ctrl);
    if (r >= minRadius) return ctrl;
    const radialDir =
      r > 40
        ? vec3Scale(ctrl, 1 / r)
        : vec3Normalize(
            vec3Cross(chord, {
              x: idxSeed % 2 === 0 ? 0.25 : -0.25,
              y: 1,
              z: 0.2,
            })
          );
    return vec3Scale(radialDir, minRadius);
  };

  const clusterStreams: GossamerStreamSpec[] = graph.disciplineBundles.map(
    (bundle, idx) => {
      const cA = clusterById[bundle.subjectA];
      const cB = clusterById[bundle.subjectB];
      const mid = vec3Scale(vec3Add(cA.position, cB.position), 0.5);
      const chord = vec3Sub(cB.position, cA.position);
      const chordLen = vec3Length(chord) || 1;
      const archDir = vec3Normalize({
        x: mid.x * 0.35 + (idx % 2 === 0 ? 110 : -110),
        y: mid.y * 0.28 + ((idx % 3) - 1) * 145,
        z: mid.z * 0.35 + (idx % 2 === 0 ? -95 : 95),
      });
      const rawCtrl = vec3Add(
        mid,
        vec3Scale(archDir, clamp(chordLen * 0.16, 140, 440))
      );
      const ctrlPos = ensureCenterClearance(rawCtrl, chord, idx, 1220);
      const featuredBridge = graph.bridgeById[bundle.featuredBridgeId];

      return {
        id: bundle.id,
        tier: 'cluster',
        fromPos: cA.position,
        ctrlPos,
        toPos: cB.position,
        subjectA: bundle.subjectA,
        subjectB: bundle.subjectB,
        colorA: cA.accentHex,
        colorB: cB.accentHex,
        ribbonHalfWidth:
          (isPortrait ? 7.5 : 9.5) + bundle.strength * (isPortrait ? 8 : 10.5),
        strandCount: clamp(bundle.strandCount, 2, 3),
        pulseSpeedHz: bundle.pulseFrequencyHz,
        featuredBridgeId: bundle.featuredBridgeId,
        sharedPrincipleTitle:
          featuredBridge?.bridgeTitle ?? 'Shared Structural Principle',
        bridgeIds: bundle.bridgeIds,
      };
    }
  );

  const galaxyStreams: GossamerStreamSpec[] = graph.subtopicBundles
    .map((sb, idx): GossamerStreamSpec | null => {
      const gA = galaxyById[sb.subtopicA];
      const gB = galaxyById[sb.subtopicB];
      if (!gA || !gB) return null;
      const mid = vec3Scale(vec3Add(gA.position, gB.position), 0.5);
      const chord = vec3Sub(gB.position, gA.position);
      const chordLen = vec3Length(chord) || 1;
      const bowVec = vec3Normalize(
        vec3Add(gA.discNormal, {
          x: idx % 2 === 0 ? 0.32 : -0.32,
          y: 0.44,
          z: 0.22,
        })
      );
      const rawCtrl = vec3Add(
        mid,
        vec3Scale(bowVec, clamp(chordLen * 0.14, 65, 290))
      );
      const ctrlPos = ensureCenterClearance(rawCtrl, chord, idx, 1080);
      const featuredBridge = graph.bridgeById[sb.featuredBridgeId];

      return {
        id: sb.id,
        tier: 'galaxy',
        fromPos: gA.position,
        ctrlPos,
        toPos: gB.position,
        subjectA: sb.subjectA,
        subjectB: sb.subjectB,
        galaxyA: gA.id,
        galaxyB: gB.id,
        colorA: gA.accentHex,
        colorB: gB.accentHex,
        ribbonHalfWidth:
          (isPortrait ? 4.0 : 4.8) + Math.min(4, sb.bridgeIds.length) * 1.25,
        strandCount: clamp(1 + sb.bridgeIds.length, 2, 3),
        pulseSpeedHz: 0.28 + (idx % 5) * 0.045,
        featuredBridgeId: sb.featuredBridgeId,
        sharedPrincipleTitle: featuredBridge?.bridgeTitle ?? 'Shared Principle',
        bridgeIds: sb.bridgeIds,
      };
    })
    .filter((x): x is GossamerStreamSpec => x !== null);

  const builtLayout: CosmicUniverseLayout = {
    orientation,
    graph,
    clusters,
    clusterById,
    galaxies,
    galaxyById,
    stars,
    starById,
    clusterStreams,
    galaxyStreams,
  };
  cachedUniverseLayouts[orientation] = builtLayout;
  return builtLayout;
}

// ── 6-DOF Free-Flight 3D Camera & Reversible Perspective Trajectory ──────────

export const COSMIC_WORLD_MAX_RADIUS = 6400;
export const COSMIC_BASE_FOV_DEG = 56;
export const COSMIC_MAX_PITCH_RAD = 1.26; // ±72° look up/down freedom

export interface CosmicAutopilotPlan {
  active: boolean;
  kind: 'overview' | 'cluster' | 'galaxy' | 'star' | 'strand-ride' | 'reverse-out';
  startPos: Vec3;
  ctrlPos: Vec3;
  endPos: Vec3;
  lookTargetEnd: Vec3;
  startYaw: number;
  startPitch: number;
  endYaw: number;
  endPitch: number;
  elapsedSec: number;
  durationSec: number;
  targetSubjectId?: SubjectId | null;
  targetGalaxyId?: string | null;
  targetStarId?: string | null;
  bridgeId?: string | null;
}

export interface CosmicFlightCameraState {
  pos: Vec3;
  yaw: number;
  pitch: number;
  targetYaw: number;
  targetPitch: number;
  bankRoll: number;
  fovDeg: number;
  velocity: Vec3;
  yawVel: number;
  pitchVel: number;
  autopilot: CosmicAutopilotPlan | null;
}

export interface CosmicKeyboardInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boost: boolean;
}

/**
 * Computes yaw and pitch (in Three.js right-handed space where yaw=0, pitch=0 looks along -Z)
 * from `eye` toward `target`.
 */
export function computeLookAnglesFromEyeToTarget(
  eye: Vec3,
  target: Vec3,
  referenceYaw = 0
): { yaw: number; pitch: number } {
  const dir = vec3Normalize(vec3Sub(target, eye));
  const pitch = clamp(
    Math.asin(clamp(dir.y, -1, 1)),
    -COSMIC_MAX_PITCH_RAD,
    COSMIC_MAX_PITCH_RAD
  );
  let rawYaw = Math.atan2(-dir.x, -dir.z);
  while (rawYaw - referenceYaw > Math.PI) rawYaw -= Math.PI * 2;
  while (rawYaw - referenceYaw < -Math.PI) rawYaw += Math.PI * 2;
  return { yaw: rawYaw, pitch };
}

/**
 * Returns the camera's unit forward, right, and up basis vectors matching Three.js
 * `Euler(pitch, yaw, bankRoll, 'YXZ')`.
 */
export function getCosmicCameraBasis(
  cam: Pick<CosmicFlightCameraState, 'yaw' | 'pitch' | 'bankRoll'>
): {
  forward: Vec3;
  right: Vec3;
  up: Vec3;
} {
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);

  const forward: Vec3 = {
    x: -sy * cp,
    y: sp,
    z: -cy * cp,
  };
  const rightUnrolled: Vec3 = {
    x: cy,
    y: 0,
    z: -sy,
  };
  const upUnrolled = vec3Normalize(vec3Cross(rightUnrolled, forward));

  const cr = Math.cos(cam.bankRoll);
  const sr = Math.sin(cam.bankRoll);
  const right: Vec3 = {
    x: rightUnrolled.x * cr + upUnrolled.x * sr,
    y: rightUnrolled.y * cr + upUnrolled.y * sr,
    z: rightUnrolled.z * cr + upUnrolled.z * sr,
  };
  const up: Vec3 = {
    x: upUnrolled.x * cr - rightUnrolled.x * sr,
    y: upUnrolled.y * cr - rightUnrolled.y * sr,
    z: upUnrolled.z * cr - rightUnrolled.z * sr,
  };
  return { forward, right, up };
}

/**
 * Computes the Center-of-Night-Sky starting camera pose at `{ x: 0, y: 0, z: 0 }`,
 * surrounded in 360° by the 8 real-sky discipline regions and 60 IAU constellations,
 * quietly framing 2–3 recognizable constellations (Orion, Taurus, Lepus) calmly ahead.
 */
export function computeSuperclusterOverviewPose(
  referenceYaw = 0,
  _viewportAspect = 1.6
): {
  pos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  const pos: Vec3 = { x: 0, y: 0, z: 0 };
  const lookAt: Vec3 = { x: 0, y: 0, z: -1940 };
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

export function computeClusterVantagePose(
  cluster: CosmicClusterNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const overviewEye: Vec3 = { x: 0, y: 0, z: 0 };
  const approachDir = vec3Normalize(vec3Sub(overviewEye, cluster.position));
  const standOff = isCompactViewport ? 940 : 850;
  const pos = vec3Add(
    cluster.position,
    vec3Add(vec3Scale(approachDir, standOff), { x: 0, y: 16, z: 0 })
  );
  const angles = computeLookAnglesFromEyeToTarget(pos, cluster.position, referenceYaw);
  return { pos, lookAt: cluster.position, ...angles };
}

function closestPointOnPolyline(
  point: Vec3,
  polyline: readonly Vec3[]
): { dist: number; closestPoint: Vec3; t01: number } {
  if (polyline.length === 0) {
    return { dist: Infinity, closestPoint: point, t01: 0 };
  }
  if (polyline.length === 1) {
    return {
      dist: vec3Distance(point, polyline[0]),
      closestPoint: polyline[0],
      t01: 0,
    };
  }

  let bestDist = Infinity;
  let bestPt = polyline[0];
  let bestT01 = 0;
  const segCount = polyline.length - 1;

  for (let i = 0; i < segCount; i++) {
    const a = polyline[i];
    const b = polyline[i + 1];
    const ab = vec3Sub(b, a);
    const lenSq = vec3Dot(ab, ab);
    const segT =
      lenSq > 1e-6 ? clamp(vec3Dot(vec3Sub(point, a), ab) / lenSq, 0, 1) : 0;
    const cand = vec3Add(a, vec3Scale(ab, segT));
    const d = vec3Distance(point, cand);
    if (d < bestDist) {
      bestDist = d;
      bestPt = cand;
      bestT01 = (i + segT) / segCount;
    }
  }

  return { dist: bestDist, closestPoint: bestPt, t01: bestT01 };
}

/**
 * Computes shortest 3D Euclidean distance from `point` to a constellation's interior
 * star-to-star camera rail and staggered 3D star spine.
 */
export function computeGalaxyCorridorMetrics(
  point: Vec3,
  galaxy: CosmicGalaxyNode
): {
  corridorDist: number;
  closestSpinePoint: Vec3;
  axialT01: number;
} {
  const railRes = closestPointOnPolyline(point, galaxy.railWaypoints);
  const starRes = closestPointOnPolyline(point, galaxy.goldenSequencePoints);

  if (railRes.dist <= starRes.dist) {
    return {
      corridorDist: railRes.dist,
      closestSpinePoint: railRes.closestPoint,
      axialT01: railRes.t01,
    };
  }
  return {
    corridorDist: starRes.dist,
    closestSpinePoint: starRes.closestPoint,
    axialT01: starRes.t01,
  };
}

export function computeGalaxyCorridorDistance(
  point: Vec3,
  galaxy: CosmicGalaxyNode
): number {
  return computeGalaxyCorridorMetrics(point, galaxy).corridorDist;
}

function resolveWaypointForViewport(
  galaxy: CosmicGalaxyNode,
  starIndex: number,
  isCompactViewport: boolean
): Vec3 {
  const clampedIdx = clamp(
    starIndex,
    0,
    Math.max(0, galaxy.goldenSequencePoints.length - 1)
  );
  // If `galaxy` was built for the same viewport class, use its precomputed waypoint directly
  const expectedStandOff = isCompactViewport ? 292 : 154;
  if (
    Math.abs(galaxy.standOff - expectedStandOff) < 2 &&
    galaxy.railWaypoints[clampedIdx]
  ) {
    return galaxy.railWaypoints[clampedIdx];
  }

  const starPos = galaxy.goldenSequencePoints[clampedIdx] ?? galaxy.position;
  const localOffset = vec3Sub(starPos, galaxy.position);
  const axial = vec3Dot(localOffset, galaxy.inwardDir);
  const latX = vec3Dot(localOffset, galaxy.galleryRight);
  const latY = vec3Dot(localOffset, galaxy.galleryUp);
  const trackFactor = isCompactViewport ? 0.24 : 0.28;
  const rightShift = isCompactViewport ? 12 : 0;
  const upShift = isCompactViewport ? -4 : -5;

  return {
    x:
      galaxy.position.x +
      galaxy.inwardDir.x * (axial - expectedStandOff) +
      galaxy.galleryRight.x * (latX * trackFactor + rightShift) +
      galaxy.galleryUp.x * (latY * trackFactor + upShift),
    y:
      galaxy.position.y +
      galaxy.inwardDir.y * (axial - expectedStandOff) +
      galaxy.galleryRight.y * (latX * trackFactor + rightShift) +
      galaxy.galleryUp.y * (latY * trackFactor + upShift),
    z:
      galaxy.position.z +
      galaxy.inwardDir.z * (axial - expectedStandOff) +
      galaxy.galleryRight.z * (latX * trackFactor + rightShift) +
      galaxy.galleryUp.z * (latY * trackFactor + upShift),
  };
}

/**
 * Computes the upright camera entry vantage framing Star 01 in the foreground while
 * all remaining stars of the real constellation sit simultaneously in 3D perspective depth.
 */
export function computeGalaxyVantagePose(
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const pos = resolveWaypointForViewport(galaxy, 0, isCompactViewport);
  const lookAt = vec3Add(pos, vec3Scale(galaxy.inwardDir, 160));
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

/**
 * Computes the camera pose at a specific constellation star `star`, framing `star`
 * in the foreground reading spot while upcoming stars of the constellation remain visible in perspective.
 */
export function computeStarVantagePose(
  star: CosmicStarNode,
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const pos = resolveWaypointForViewport(
    galaxy,
    star.indexInGalaxy,
    isCompactViewport
  );
  const lookAt = vec3Add(pos, vec3Scale(galaxy.inwardDir, 160));
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

/**
 * Evaluates a continuous, strictly reversible 3D camera pose across the three night-sky scales:
 *   • depth01 = 0.0 -> Center of the Night Sky `(0, 0, 0)`
 *   • depth01 = 0.5 -> Discipline Sky Region neighborhood
 *   • depth01 = 1.0 -> Inside Specific Constellation (3D staggered star cards)
 */
export function computeReversiblePerspectivePoseAtDepth(
  layout: CosmicUniverseLayout,
  depth01: number,
  targetSubjectId: SubjectId,
  targetGalaxyId: string,
  referenceYaw = 0,
  viewportAspect = 1.6,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number; tier: CosmicScaleTier } {
  const u = clamp(depth01, 0, 1);
  const cluster = layout.clusterById[targetSubjectId] ?? layout.clusters[0];
  const galaxy =
    layout.galaxyById[targetGalaxyId] ??
    layout.galaxyById[cluster.galaxyIds[0]] ??
    layout.galaxies[0];

  const p0 = computeSuperclusterOverviewPose(referenceYaw, viewportAspect);
  const p1 = computeClusterVantagePose(cluster, referenceYaw, isCompactViewport);
  const p2 = computeGalaxyVantagePose(galaxy, referenceYaw, isCompactViewport);

  let pos: Vec3;
  let lookAt: Vec3;
  if (u <= 0.5) {
    const t = smoothstep(0, 1, u * 2);
    pos = {
      x: lerp(p0.pos.x, p1.pos.x, t),
      y: lerp(p0.pos.y, p1.pos.y, t),
      z: lerp(p0.pos.z, p1.pos.z, t),
    };
    lookAt = {
      x: lerp(p0.lookAt.x, p1.lookAt.x, t),
      y: lerp(p0.lookAt.y, p1.lookAt.y, t),
      z: lerp(p0.lookAt.z, p1.lookAt.z, t),
    };
  } else {
    const t = smoothstep(0, 1, (u - 0.5) * 2);
    pos = {
      x: lerp(p1.pos.x, p2.pos.x, t),
      y: lerp(p1.pos.y, p2.pos.y, t),
      z: lerp(p1.pos.z, p2.pos.z, t),
    };
    lookAt = {
      x: lerp(p1.lookAt.x, p2.lookAt.x, t),
      y: lerp(p1.lookAt.y, p2.lookAt.y, t),
      z: lerp(p1.lookAt.z, p2.lookAt.z, t),
    };
  }

  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  const tier: CosmicScaleTier =
    u >= 0.78 ? 'galaxy' : u >= 0.28 ? 'cluster' : 'supercluster';
  return { pos, lookAt, ...angles, tier };
}

/**
 * Computes normalized depth progress [0..1] from the camera's current 3D distance
 * to the nearest constellation rail and center night-sky perch.
 */
export function computeCosmicDepthProgress(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  viewportAspect = 1.6
): number {
  const overview = computeSuperclusterOverviewPose(0, viewportAspect);
  const ctx = evaluateCosmicContext(layout, cam);
  const maxOverviewDist = Math.max(
    1400,
    vec3Distance(overview.pos, ctx.nearestCluster.position)
  );

  if (ctx.nearestGalaxyDist <= 780) {
    const tGal = 1 - clamp((ctx.nearestGalaxyDist - 180) / (780 - 180), 0, 1);
    return Number((0.5 + tGal * 0.5).toFixed(4));
  }

  const tClust =
    1 -
    clamp(
      (ctx.nearestClusterDist - 780) / Math.max(360, maxOverviewDist - 780),
      0,
      1
    );
  return Number((tClust * 0.5).toFixed(4));
}

export function createCosmicFlightCamera(
  layout: CosmicUniverseLayout,
  options?: {
    initialSubjectId?: SubjectId | null;
    initialSubtopicId?: string | null;
    isCompactViewport?: boolean;
    viewportAspect?: number;
  }
): CosmicFlightCameraState {
  const compact = Boolean(options?.isCompactViewport);
  const aspect =
    options?.viewportAspect ?? (compact ? 390 / 844 : 1440 / 900);
  let initial = computeSuperclusterOverviewPose(0, aspect);

  if (options?.initialSubtopicId && layout.galaxyById[options.initialSubtopicId]) {
    initial = computeGalaxyVantagePose(
      layout.galaxyById[options.initialSubtopicId],
      0,
      compact
    );
  } else if (
    options?.initialSubjectId &&
    layout.clusterById[options.initialSubjectId]
  ) {
    initial = computeClusterVantagePose(
      layout.clusterById[options.initialSubjectId],
      0,
      compact
    );
  }

  return {
    pos: { ...initial.pos },
    yaw: initial.yaw,
    pitch: initial.pitch,
    targetYaw: initial.yaw,
    targetPitch: initial.pitch,
    bankRoll: 0,
    fovDeg: COSMIC_BASE_FOV_DEG,
    velocity: { x: 0, y: 0, z: 0 },
    yawVel: 0,
    pitchVel: 0,
    autopilot: null,
  };
}

export function cancelAutopilotOnManualInput(cam: CosmicFlightCameraState): void {
  if (cam.autopilot) {
    cam.autopilot = null;
    cam.targetYaw = cam.yaw;
    cam.targetPitch = cam.pitch;
  }
}

export function applyCosmicLookDrag(
  cam: CosmicFlightCameraState,
  deltaPxX: number,
  deltaPxY: number,
  viewportMinDim: number,
  dtSec = 0.016
): void {
  cancelAutopilotOnManualInput(cam);
  const sensitivity = 2.15 / Math.max(320, viewportMinDim);
  const dYaw = -deltaPxX * sensitivity;
  const dPitch = -deltaPxY * sensitivity;
  cam.targetYaw += dYaw;
  cam.targetPitch = clamp(
    cam.targetPitch + dPitch,
    -COSMIC_MAX_PITCH_RAD,
    COSMIC_MAX_PITCH_RAD
  );
  const invDt = 1 / clamp(dtSec, 0.008, 0.08);
  cam.yawVel = clamp(dYaw * invDt * 0.24, -2.4, 2.4);
  cam.pitchVel = clamp(dPitch * invDt * 0.24, -1.8, 1.8);
}

/**
 * Unprojects a viewport screen point `(screenX, screenY)` into a world-space unit ray direction
 * so desktop scroll-wheel flight steers naturally toward where the explorer is pointing.
 */
export function computeWorldRayFromScreenPoint(
  cam: CosmicFlightCameraState,
  screenX: number,
  screenY: number,
  viewportW: number,
  viewportH: number
): Vec3 {
  const { forward, right, up } = getCosmicCameraBasis(cam);
  const safeW = Math.max(1, viewportW);
  const safeH = Math.max(1, viewportH);
  const fovRad = (cam.fovDeg * Math.PI) / 180;
  const tanHalfFov = Math.tan(fovRad * 0.5);
  const aspect = safeW / safeH;

  const ndcX = clamp((screenX / safeW) * 2 - 1, -1, 1);
  const ndcY = clamp(1 - (screenY / safeH) * 2, -1, 1);

  const rx = ndcX * aspect * tanHalfFov;
  const ry = ndcY * tanHalfFov;

  return vec3Normalize({
    x: forward.x + right.x * rx + up.x * ry,
    y: forward.y + right.y * rx + up.y * ry,
    z: forward.z + right.z * rx + up.z * ry,
  });
}

function evaluatePiecewiseConstellationRail(
  galaxy: CosmicGalaxyNode,
  camPos: Vec3
): {
  idealOnRail: Vec3;
  tangentDir: Vec3;
  remainingForwardRunway: number;
} {
  const waypoints = galaxy.railWaypoints;
  if (waypoints.length <= 1) {
    const start = waypoints[0] ?? galaxy.position;
    return {
      idealOnRail: start,
      tangentDir: galaxy.inwardDir,
      remainingForwardRunway: 0,
    };
  }

  const w0 = waypoints[0];
  const axials = waypoints.map((w) => vec3Dot(vec3Sub(w, w0), galaxy.inwardDir));
  const maxAxial = axials[axials.length - 1] ?? 0;
  const curAxial = vec3Dot(vec3Sub(camPos, w0), galaxy.inwardDir);
  const clampedAxial = clamp(curAxial, 0, Math.max(1, maxAxial));

  let segIdx = 0;
  for (let i = 0; i < axials.length - 1; i++) {
    if (clampedAxial >= axials[i] && clampedAxial <= axials[i + 1]) {
      segIdx = i;
      break;
    }
    if (clampedAxial > axials[i + 1]) {
      segIdx = i;
    }
  }

  const a0 = axials[segIdx];
  const a1 = axials[segIdx + 1];
  const segSpan = Math.max(1e-3, a1 - a0);
  const segT = clamp((clampedAxial - a0) / segSpan, 0, 1);
  const idealOnRail = lerpVec3(waypoints[segIdx], waypoints[segIdx + 1], segT);
  const segVec = vec3Sub(waypoints[segIdx + 1], waypoints[segIdx]);
  const tangentDir =
    vec3Length(segVec) > 1e-3 ? vec3Normalize(segVec) : galaxy.inwardDir;
  const remainingForwardRunway = maxAxial + 10 - curAxial;

  return { idealOnRail, tangentDir, remainingForwardRunway };
}

/**
 * Applies desktop scroll-wheel, mobile virtual haptic scroll wheel, or two-finger pinch depth
 * thrust. Outside constellations, flies smoothly along the explorer's gaze / pointer ray and
 * homes gently toward an aligned constellation's entry waypoint. Inside an inhabited constellation,
 * glides star-to-star (`01 -> 02 -> ... -> N`) along `galaxy.railWaypoints` while keeping all
 * remaining stars of the constellation framed in 3D perspective!
 */
export function applyCosmicDepthThrust(
  cam: CosmicFlightCameraState,
  thrustUnits: number,
  nearestGalaxyDist: number,
  attractorGalaxyPos?: Vec3 | null,
  pointerRayDir?: Vec3 | null,
  activeCorridorGalaxy?: CosmicGalaxyNode | null
): void {
  cancelAutopilotOnManualInput(cam);
  const { forward } = getCosmicCameraBasis(cam);

  if (activeCorridorGalaxy) {
    const facingForward =
      vec3Dot(forward, activeCorridorGalaxy.inwardDir) >= -0.2 ? 1 : -1;
    const railEval = evaluatePiecewiseConstellationRail(
      activeCorridorGalaxy,
      cam.pos
    );
    const guidedRailDir = vec3Scale(railEval.tangentDir, facingForward);

    const perpErr = vec3Sub(railEval.idealOnRail, cam.pos);
    const recenterPull = {
      x: clamp(perpErr.x * 0.015, -0.28, 0.28),
      y: clamp(perpErr.y * 0.015, -0.28, 0.28),
      z: clamp(perpErr.z * 0.015, -0.28, 0.28),
    };

    const thrustSign = Math.sign(thrustUnits || 1);
    const corridorDir = vec3Normalize({
      x: guidedRailDir.x + recenterPull.x * thrustSign,
      y: guidedRailDir.y + recenterPull.y * thrustSign,
      z: guidedRailDir.z + recenterPull.z * thrustSign,
    });

    const lookForwardAxis = vec3Scale(
      activeCorridorGalaxy.inwardDir,
      facingForward
    );
    const corridorLookAhead = vec3Add(cam.pos, vec3Scale(lookForwardAxis, 160));
    const alignAngles = computeLookAnglesFromEyeToTarget(
      cam.pos,
      corridorLookAhead,
      cam.targetYaw
    );
    cam.targetYaw = lerp(cam.targetYaw, alignAngles.yaw, 0.16);
    cam.targetPitch = clamp(
      lerp(cam.targetPitch, alignAngles.pitch, 0.16),
      -COSMIC_MAX_PITCH_RAD,
      COSMIC_MAX_PITCH_RAD
    );

    let corridorImpulse = clamp(thrustUnits * 1.16, -540, 540);
    if (corridorImpulse > 0) {
      // Cushion forward thrust softly at the final star's reading perch
      // so fast wheel or mobile thumb-wheel flicks never blast past the last star!
      const runwayScale = clamp(railEval.remainingForwardRunway / 58, 0, 1);
      corridorImpulse *= runwayScale;
      const maxFwdSpeed = Math.max(0, railEval.remainingForwardRunway * 4.4);
      const curFwdSpeed = vec3Dot(cam.velocity, activeCorridorGalaxy.inwardDir);
      if (curFwdSpeed + corridorImpulse > maxFwdSpeed) {
        corridorImpulse = Math.max(0, maxFwdSpeed - curFwdSpeed);
      }
    }
    cam.velocity.x = clamp(
      cam.velocity.x + corridorDir.x * corridorImpulse,
      -1400,
      1400
    );
    cam.velocity.y = clamp(
      cam.velocity.y + corridorDir.y * corridorImpulse,
      -1400,
      1400
    );
    cam.velocity.z = clamp(
      cam.velocity.z + corridorDir.z * corridorImpulse,
      -1400,
      1400
    );
    return;
  }

  let baseDir = forward;

  if (pointerRayDir) {
    baseDir = vec3Normalize({
      x: lerp(forward.x, pointerRayDir.x, 0.62),
      y: lerp(forward.y, pointerRayDir.y, 0.62),
      z: lerp(forward.z, pointerRayDir.z, 0.62),
    });
  }

  let thrustDir = baseDir;

  if (thrustUnits > 0 && attractorGalaxyPos) {
    const toTarget = vec3Sub(attractorGalaxyPos, cam.pos);
    const tDist = vec3Length(toTarget);
    if (tDist > 40 && tDist < 1650) {
      const targetDir = vec3Scale(toTarget, 1 / tDist);
      const align = vec3Dot(baseDir, targetDir);
      if (align > 0.72) {
        const homeBlend = clamp(((align - 0.72) / 0.25) * 0.64, 0, 0.64);
        thrustDir = vec3Normalize({
          x: lerp(baseDir.x, targetDir.x, homeBlend),
          y: lerp(baseDir.y, targetDir.y, homeBlend),
          z: lerp(baseDir.z, targetDir.z, homeBlend),
        });
        const targetAngles = computeLookAnglesFromEyeToTarget(
          cam.pos,
          attractorGalaxyPos,
          cam.targetYaw
        );
        const gazeNudge = homeBlend * 0.22;
        cam.targetYaw = lerp(cam.targetYaw, targetAngles.yaw, gazeNudge);
        cam.targetPitch = clamp(
          lerp(cam.targetPitch, targetAngles.pitch, gazeNudge),
          -COSMIC_MAX_PITCH_RAD,
          COSMIC_MAX_PITCH_RAD
        );
      }
    }
  }

  const proximityScale = clamp(nearestGalaxyDist / 410, 0.38, 2.85);
  const impulse = thrustUnits * proximityScale;
  cam.velocity.x = clamp(cam.velocity.x + thrustDir.x * impulse, -2800, 2800);
  cam.velocity.y = clamp(cam.velocity.y + thrustDir.y * impulse, -2800, 2800);
  cam.velocity.z = clamp(cam.velocity.z + thrustDir.z * impulse, -2800, 2800);
}

export function engageCosmicAutopilot(
  cam: CosmicFlightCameraState,
  destination: {
    kind: CosmicAutopilotPlan['kind'];
    endPos: Vec3;
    lookTargetEnd: Vec3;
    ctrlPos?: Vec3;
    durationSec?: number;
    targetSubjectId?: SubjectId | null;
    targetGalaxyId?: string | null;
    targetStarId?: string | null;
    bridgeId?: string | null;
  },
  reducedMotion = false
): void {
  const endAngles = computeLookAnglesFromEyeToTarget(
    destination.endPos,
    destination.lookTargetEnd,
    cam.yaw
  );

  if (reducedMotion) {
    cam.autopilot = null;
    cam.pos = { ...destination.endPos };
    cam.yaw = endAngles.yaw;
    cam.pitch = endAngles.pitch;
    cam.targetYaw = endAngles.yaw;
    cam.targetPitch = endAngles.pitch;
    cam.velocity = { x: 0, y: 0, z: 0 };
    cam.yawVel = 0;
    cam.pitchVel = 0;
    cam.bankRoll = 0;
    return;
  }

  const dist = vec3Distance(cam.pos, destination.endPos);
  const mid = vec3Scale(vec3Add(cam.pos, destination.endPos), 0.5);
  const defaultCtrl =
    destination.kind === 'reverse-out'
      ? mid
      : vec3Add(mid, { x: 0, y: clamp(dist * 0.06, 12, 95), z: 0 });
  const durationSec =
    destination.durationSec ??
    clamp(
      0.58 + dist / 2500,
      0.65,
      destination.kind === 'strand-ride' ? 1.35 : 1.05
    );

  cam.velocity = { x: 0, y: 0, z: 0 };
  cam.yawVel = 0;
  cam.pitchVel = 0;
  cam.autopilot = {
    active: true,
    kind: destination.kind,
    startPos: { ...cam.pos },
    ctrlPos: destination.ctrlPos ? { ...destination.ctrlPos } : defaultCtrl,
    endPos: { ...destination.endPos },
    lookTargetEnd: { ...destination.lookTargetEnd },
    startYaw: cam.yaw,
    startPitch: cam.pitch,
    endYaw: endAngles.yaw,
    endPitch: endAngles.pitch,
    elapsedSec: 0,
    durationSec,
    targetSubjectId: destination.targetSubjectId ?? null,
    targetGalaxyId: destination.targetGalaxyId ?? null,
    targetStarId: destination.targetStarId ?? null,
    bridgeId: destination.bridgeId ?? null,
  };
}

/**
 * Engages a curved 3D flight along a gossamer light thread straight from the current
 * position into the destination cousin constellation's target star!
 */
export function engageStrandRideAutopilot(
  cam: CosmicFlightCameraState,
  layout: CosmicUniverseLayout,
  bridge: ConceptBridgeEdge,
  currentSubjectId: SubjectId | null,
  currentGalaxyId: string | null,
  isCompactViewport = false,
  reducedMotion = false
): { destinationGalaxy: CosmicGalaxyNode; destinationStarId: string } | null {
  const fromSource =
    (currentGalaxyId && bridge.sourceSubtopicId === currentGalaxyId) ||
    (!currentGalaxyId &&
      currentSubjectId &&
      bridge.sourceSubjectId === currentSubjectId);

  const destGalaxyId = fromSource
    ? bridge.targetSubtopicId
    : bridge.sourceSubtopicId;
  const destStarId = fromSource ? bridge.targetLessonId : bridge.sourceLessonId;
  const destGalaxy = layout.galaxyById[destGalaxyId];
  if (!destGalaxy) return null;

  const destStar = layout.starById[destStarId];
  const pose = destStar
    ? computeStarVantagePose(destStar, destGalaxy, cam.yaw, isCompactViewport)
    : computeGalaxyVantagePose(destGalaxy, cam.yaw, isCompactViewport);

  const mid = vec3Scale(vec3Add(cam.pos, pose.pos), 0.5);
  const dist = vec3Distance(cam.pos, pose.pos);
  const archCtrl: Vec3 = {
    x: mid.x * 1.08,
    y: mid.y + clamp(dist * 0.14, 42, 190),
    z: mid.z + clamp(dist * 0.06, 20, 120),
  };

  engageCosmicAutopilot(
    cam,
    {
      kind: 'strand-ride',
      endPos: pose.pos,
      lookTargetEnd: pose.lookAt,
      ctrlPos: archCtrl,
      durationSec: clamp(1.18 + dist / 1700, 1.18, 1.95),
      targetSubjectId: destGalaxy.subjectId,
      targetGalaxyId: destGalaxy.id,
      targetStarId: destStarId,
      bridgeId: bridge.id,
    },
    reducedMotion
  );

  return { destinationGalaxy: destGalaxy, destinationStarId: destStarId };
}

function easeInOutCubicSmooth(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Advances the 6-DOF 3D flight camera by `dtSec` with silky exponential damping,
 * velocity-coupled Arctic tern bank roll, subtle speed-coupled FOV widening, and
 * soft spherical world boundary containment.
 */
export function stepCosmicFlightCamera(
  cam: CosmicFlightCameraState,
  dtSec: number,
  options?: {
    keys?: CosmicKeyboardInputState;
    isPointerDragging?: boolean;
    nearestGalaxyDist?: number;
    reducedMotion?: boolean;
  }
): { speed: number; turnRate: number; isMoving: boolean } {
  const totalDt = clamp(dtSec, 0.001, 0.25);
  if (totalDt > 0.048 && !cam.autopilot?.active) {
    const steps = Math.min(6, Math.ceil(totalDt / 0.032));
    const subDt = totalDt / steps;
    let lastRes = { speed: 0, turnRate: 0, isMoving: false };
    for (let i = 0; i < steps; i++) {
      lastRes = stepCosmicFlightCamera(cam, subDt, options);
    }
    return lastRes;
  }
  const dt = totalDt;
  const prevPos = { ...cam.pos };
  const prevYaw = cam.yaw;

  if (cam.autopilot && cam.autopilot.active) {
    const plan = cam.autopilot;
    plan.elapsedSec += dt;
    const rawT = clamp(plan.elapsedSec / Math.max(0.1, plan.durationSec), 0, 1);
    const eased = easeInOutCubicSmooth(rawT);

    const nextPos = evalQuadraticBezier3D(
      plan.startPos,
      plan.ctrlPos,
      plan.endPos,
      eased
    );
    cam.velocity = vec3Scale(vec3Sub(nextPos, prevPos), 1 / dt);
    cam.pos = nextPos;

    if (plan.kind === 'strand-ride' && rawT < 0.72) {
      const lookAheadT = clamp(eased + 0.14, 0, 1);
      const aheadPt = evalQuadraticBezier3D(
        plan.startPos,
        plan.ctrlPos,
        plan.endPos,
        lookAheadT
      );
      const tangentAngles = computeLookAnglesFromEyeToTarget(
        cam.pos,
        aheadPt,
        cam.yaw
      );
      const blendToEnd = smoothstep(0.32, 0.72, rawT);
      const desiredYaw = lerp(tangentAngles.yaw, plan.endYaw, blendToEnd);
      const desiredPitch = lerp(tangentAngles.pitch, plan.endPitch, blendToEnd);
      cam.yaw = damp(cam.yaw, desiredYaw, 8.5, dt);
      cam.pitch = damp(cam.pitch, desiredPitch, 8.5, dt);
    } else {
      cam.yaw = lerp(plan.startYaw, plan.endYaw, eased);
      cam.pitch = lerp(plan.startPitch, plan.endPitch, eased);
    }

    cam.targetYaw = cam.yaw;
    cam.targetPitch = cam.pitch;

    if (rawT >= 1) {
      cam.pos = { ...plan.endPos };
      cam.yaw = plan.endYaw;
      cam.pitch = plan.endPitch;
      cam.targetYaw = plan.endYaw;
      cam.targetPitch = plan.endPitch;
      cam.velocity = { x: 0, y: 0, z: 0 };
      cam.autopilot = null;
    }
  } else {
    const keys = options?.keys;
    if (keys) {
      const fwdAxis = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeAxis = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const vertAxis = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);

      if (fwdAxis !== 0 || strafeAxis !== 0 || vertAxis !== 0) {
        const { forward, right, up } = getCosmicCameraBasis(cam);
        const prox = clamp(
          (options?.nearestGalaxyDist ?? 500) / 400,
          0.42,
          2.2
        );
        const accel = (keys.boost ? 2300 : 1380) * prox;
        const wish = vec3Normalize({
          x: forward.x * fwdAxis + right.x * strafeAxis + up.x * vertAxis,
          y: forward.y * fwdAxis + right.y * strafeAxis + up.y * vertAxis,
          z: forward.z * fwdAxis + right.z * strafeAxis + up.z * vertAxis,
        });
        cam.velocity.x += wish.x * accel * dt;
        cam.velocity.y += wish.y * accel * dt;
        cam.velocity.z += wish.z * accel * dt;
      }
    }

    if (!options?.isPointerDragging) {
      cam.targetYaw += cam.yawVel * dt;
      cam.targetPitch = clamp(
        cam.targetPitch + cam.pitchVel * dt,
        -COSMIC_MAX_PITCH_RAD,
        COSMIC_MAX_PITCH_RAD
      );
      cam.yawVel = damp(cam.yawVel, 0, 6.2, dt);
      cam.pitchVel = damp(cam.pitchVel, 0, 6.2, dt);
    }

    cam.yaw = damp(cam.yaw, cam.targetYaw, 11.5, dt);
    cam.pitch = damp(cam.pitch, cam.targetPitch, 11.5, dt);

    cam.pos.x += cam.velocity.x * dt;
    cam.pos.y += cam.velocity.y * dt;
    cam.pos.z += cam.velocity.z * dt;

    cam.velocity.x = damp(cam.velocity.x, 0, 4.6, dt);
    cam.velocity.y = damp(cam.velocity.y, 0, 4.6, dt);
    cam.velocity.z = damp(cam.velocity.z, 0, 4.6, dt);

    const r = vec3Length(cam.pos);
    if (r > COSMIC_WORLD_MAX_RADIUS) {
      const pullScale = COSMIC_WORLD_MAX_RADIUS / r;
      cam.pos.x = damp(cam.pos.x, cam.pos.x * pullScale, 9, dt);
      cam.pos.y = damp(cam.pos.y, cam.pos.y * pullScale, 9, dt);
      cam.pos.z = damp(cam.pos.z, cam.pos.z * pullScale, 9, dt);
    }
  }

  const speed = vec3Distance(cam.pos, prevPos) / dt;
  const turnRate = (cam.yaw - prevYaw) / dt;

  const targetBank = options?.reducedMotion
    ? 0
    : clamp(-turnRate * 0.14, -0.24, 0.24);
  cam.bankRoll = damp(cam.bankRoll, targetBank, 6.5, dt);

  const targetFov = options?.reducedMotion
    ? COSMIC_BASE_FOV_DEG
    : COSMIC_BASE_FOV_DEG + clamp(speed / 260, 0, 6.5);
  cam.fovDeg = damp(cam.fovDeg, targetFov, 5.5, dt);

  const isMoving =
    Boolean(cam.autopilot?.active) ||
    speed > 1.8 ||
    Math.abs(turnRate) > 0.008 ||
    Math.abs(cam.bankRoll) > 0.004;

  return { speed, turnRate, isMoving };
}

// ── Continuous 3-Scale Spatial LOD, Reticle Heading & Gossamer Flare Solver ──

export interface CosmicContextSnapshot {
  tier: CosmicScaleTier;
  nearestCluster: CosmicClusterNode;
  nearestClusterDist: number;
  nearestGalaxy: CosmicGalaxyNode;
  nearestGalaxyDist: number;
  nearestStar: CosmicStarNode;
  nearestStarDist: number;
}

/**
 * Continuously determines which Discipline Sky Region, Constellation, and Principal Star
 * the explorer is closest to / facing in 3D space (zero discrete jumpiness).
 */
export function evaluateCosmicContext(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState
): CosmicContextSnapshot {
  const { forward } = getCosmicCameraBasis(cam);
  const isCompact = layout.orientation === 'portrait';

  let nearestCluster = layout.clusters[0];
  let bestClusterScore = Infinity;
  let nearestClusterDist = Infinity;
  let nearestClusterFacing = -1;

  for (const c of layout.clusters) {
    const toC = vec3Sub(c.position, cam.pos);
    const d = vec3Length(toC);
    const dir = d > 1e-3 ? vec3Scale(toC, 1 / d) : forward;
    const facing = vec3Dot(forward, dir);
    const facingPenalty = (1 - facing) * 420;
    const score = d + facingPenalty;
    if (score < bestClusterScore) {
      bestClusterScore = score;
      nearestCluster = c;
      nearestClusterDist = d;
      nearestClusterFacing = facing;
    }
  }

  let nearestGalaxy = layout.galaxies[0];
  let bestGalaxyScore = Infinity;
  let nearestGalaxyDist = Infinity;
  let nearestGalaxyFacing = -1;

  for (const g of layout.galaxies) {
    const corrMetrics = computeGalaxyCorridorMetrics(cam.pos, g);
    const d = corrMetrics.corridorDist;
    const toG = vec3Sub(corrMetrics.closestSpinePoint, cam.pos);
    const rawLen = vec3Length(toG);
    const dir = rawLen > 1e-3 ? vec3Scale(toG, 1 / rawLen) : g.inwardDir;
    const facing = Math.max(vec3Dot(forward, dir), vec3Dot(forward, g.inwardDir));
    const facingPenalty = d < 240 ? 0 : (1 - facing) * 185;
    const score = d + facingPenalty;
    if (score < bestGalaxyScore) {
      bestGalaxyScore = score;
      nearestGalaxy = g;
      nearestGalaxyDist = d;
      nearestGalaxyFacing = facing;
    }
  }

  const activeSequential = resolveActiveSequentialStar(
    layout,
    nearestGalaxy,
    cam.pos,
    isCompact
  );
  const nearestStar = activeSequential?.star ?? layout.stars[0];
  const nearestStarDist = nearestStar
    ? vec3Distance(cam.pos, nearestStar.position)
    : Infinity;

  const galaxyRangeLimit = isCompact ? 315 : 265;
  const inGalaxyRange =
    nearestGalaxyDist <= galaxyRangeLimit &&
    (nearestGalaxyFacing > 0.18 || nearestGalaxyDist < 225);
  const inClusterRange =
    nearestClusterDist <= 1180 &&
    (nearestClusterFacing > 0.18 || nearestClusterDist < 620);

  const tier: CosmicScaleTier = inGalaxyRange
    ? 'galaxy'
    : inClusterRange
      ? 'cluster'
      : 'supercluster';

  return {
    tier,
    nearestCluster,
    nearestClusterDist,
    nearestGalaxy,
    nearestGalaxyDist,
    nearestStar,
    nearestStarDist,
  };
}

export interface ActiveSequentialStarSnapshot {
  star: CosmicStarNode;
  indexInGalaxy: number;
  forwardAxialDist: number;
  distToStar: number;
  /** [0..1] manifestation alpha for this star's tethered 3D Cousin Card(s) when reached. */
  cousinManifestAlpha01: number;
}

/**
 * Resolves which sequential constellation star the explorer has currently reached along a
 * constellation's radial depth axis (`inwardDir`), together with a smooth `[0..1]` manifestation
 * factor for that star's tethered 3D Cousin Card(s).
 */
export function resolveActiveSequentialStar(
  layout: CosmicUniverseLayout,
  galaxy: CosmicGalaxyNode,
  camPos: Vec3,
  isCompactViewport = false
): ActiveSequentialStarSnapshot | null {
  if (galaxy.starIds.length === 0) return null;
  const idealHeroDepth = isCompactViewport ? 276 : 154;
  const passedThreshold = idealHeroDepth - 44;

  let bestStar: CosmicStarNode | null = null;
  let bestScore = Infinity;
  let bestAxialDist = idealHeroDepth;

  for (let i = 0; i < galaxy.starIds.length; i++) {
    const s = layout.starById[galaxy.starIds[i]];
    if (!s) continue;
    const rel = vec3Sub(s.position, camPos);
    const forwardAxialDist = vec3Dot(rel, galaxy.inwardDir);
    const passedPenalty =
      forwardAxialDist < passedThreshold
        ? (passedThreshold - forwardAxialDist) * 4.5
        : 0;
    const score = Math.abs(forwardAxialDist - idealHeroDepth) + passedPenalty;
    if (score < bestScore) {
      bestScore = score;
      bestStar = s;
      bestAxialDist = forwardAxialDist;
    }
  }

  if (!bestStar) return null;

  const distToStar = vec3Distance(camPos, bestStar.position);
  const nearPassFade = smoothstep(
    idealHeroDepth - 68,
    idealHeroDepth - 30,
    bestAxialDist
  );
  const farApproachFade =
    1 -
    smoothstep(
      idealHeroDepth + 68,
      idealHeroDepth + 112,
      bestAxialDist
    );
  const radialReach =
    1 -
    smoothstep(
      idealHeroDepth + 88,
      idealHeroDepth + 148,
      distToStar
    );
  const hasDirectBridge = bestStar.bridgeIds.length > 0;
  const cousinManifestAlpha01 = hasDirectBridge
    ? Number(
        clamp(nearPassFade * farApproachFade * radialReach, 0, 1).toFixed(4)
      )
    : 0;

  return {
    star: bestStar,
    indexInGalaxy: bestStar.indexInGalaxy,
    forwardAxialDist: Number(bestAxialDist.toFixed(2)),
    distToStar: Number(distToStar.toFixed(2)),
    cousinManifestAlpha01,
  };
}

export interface FlightReticleHeadingSnapshot {
  targetCluster: CosmicClusterNode;
  targetGalaxy: CosmicGalaxyNode;
  alignment01: number;
  sheathActiveGalaxyId: string | null;
  flaringCousinGalaxyIds: string[];
  highlightedBridgeIds: string[];
}

/**
 * Resolves what constellation Odie is flying or aiming toward (via pointer hover, focused selection,
 * or center-screen soft 3D flight reticle gaze cone) so its stick-figure asterism lines glow
 * crisply and connected cousin constellations subtly illuminate.
 */
export function resolveFlightReticleHeading(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  options?: {
    hoveredGalaxyId?: string | null;
    hoveredSubjectId?: SubjectId | null;
    focusedGalaxyId?: string | null;
    focusedSubjectId?: SubjectId | null;
    allowReticleAutoSheath?: boolean;
  }
): FlightReticleHeadingSnapshot {
  const { forward } = getCosmicCameraBasis(cam);

  let bestGalaxy: CosmicGalaxyNode | null = null;
  let bestAlignment = 0;

  if (options?.hoveredGalaxyId && layout.galaxyById[options.hoveredGalaxyId]) {
    bestGalaxy = layout.galaxyById[options.hoveredGalaxyId];
    bestAlignment = 1;
  } else if (
    options?.focusedGalaxyId &&
    layout.galaxyById[options.focusedGalaxyId]
  ) {
    bestGalaxy = layout.galaxyById[options.focusedGalaxyId];
    bestAlignment = 1;
  } else {
    let bestConeScore = -Infinity;
    for (const g of layout.galaxies) {
      if (options?.hoveredSubjectId && g.subjectId !== options.hoveredSubjectId) {
        continue;
      }
      const rel = vec3Sub(g.position, cam.pos);
      const dist = vec3Length(rel);
      if (dist < 1e-3) continue;
      const dir = vec3Scale(rel, 1 / dist);
      const dot = vec3Dot(forward, dir);
      const coneScore = dot - dist * 0.000032;
      if (coneScore > bestConeScore) {
        bestConeScore = coneScore;
        bestGalaxy = g;
        bestAlignment = clamp((dot - 0.88) / 0.11, 0, 1);
      }
    }
  }

  if (!bestGalaxy) {
    bestGalaxy = layout.galaxies[0];
  }

  const targetCluster =
    layout.clusterById[bestGalaxy.subjectId] ?? layout.clusters[0];

  const sheathActiveGalaxyId =
    options?.hoveredGalaxyId ??
    options?.focusedGalaxyId ??
    (options?.allowReticleAutoSheath && bestAlignment > 0.52
      ? bestGalaxy.id
      : null);

  const flaringCousinGalaxyIds: string[] = [];
  const highlightedBridgeIds: string[] = [];

  if (sheathActiveGalaxyId && layout.galaxyById[sheathActiveGalaxyId]) {
    const activeGal = layout.galaxyById[sheathActiveGalaxyId];
    flaringCousinGalaxyIds.push(...activeGal.connectedGalaxyIds);
    for (const br of layout.graph.bridges) {
      if (
        br.sourceSubtopicId === sheathActiveGalaxyId ||
        br.targetSubtopicId === sheathActiveGalaxyId
      ) {
        highlightedBridgeIds.push(br.id);
      }
    }
  } else if (options?.hoveredSubjectId || options?.focusedSubjectId) {
    const subj = options.hoveredSubjectId ?? options.focusedSubjectId!;
    for (const br of layout.graph.bridges) {
      if (br.sourceSubjectId === subj || br.targetSubjectId === subj) {
        highlightedBridgeIds.push(br.id);
        const cousinGal =
          br.sourceSubjectId === subj
            ? br.targetSubtopicId
            : br.sourceSubtopicId;
        if (!flaringCousinGalaxyIds.includes(cousinGal)) {
          flaringCousinGalaxyIds.push(cousinGal);
        }
      }
    }
  }

  return {
    targetCluster,
    targetGalaxy: bestGalaxy,
    alignment01: Number(bestAlignment.toFixed(4)),
    sheathActiveGalaxyId,
    flaringCousinGalaxyIds,
    highlightedBridgeIds,
  };
}

export interface StarMonolithBloomOptions {
  distToHomeGalaxy?: number;
  isCompactViewport?: boolean;
  /**
   * Normalized [0..1] progress of an active inward constellation/strand autopilot flight.
   * Delays card emergence until Odie crosses into the target constellation!
   */
  inwardFlightProgress01?: number | null;
}

/**
 * Continuous [0..1] measure of how deeply Odie has crossed into a specific constellation's
 * 3D star volume:
 *   • 0.0 outside the approach envelope (> 590 units from the constellation rail)
 *   • ~0.5 crossing the threshold (~410 units, triggering the brief Starlight Burst)
 *   • 1.0 settled inside the constellation's 3D star rail (<= 225 desktop / <= 295 mobile)
 */
export function computeGalaxyEntryProximity(
  distToGalaxyCenter: number,
  isCompactViewport = false
): number {
  const innerSettled = isCompactViewport ? 295 : 225;
  const outerEnvelope = isCompactViewport ? 620 : 575;
  return Number(
    (1 - smoothstep(innerSettled, outerEnvelope, distToGalaxyCenter)).toFixed(4)
  );
}

/**
 * Smooth continuous bloom alpha [0..1] for how fully a real constellation star has bloomed
 * into a compact spinnable 3D Glass-Stone Lesson Card.
 */
export function computeStarMonolithBloom(
  distToCamera: number,
  options?: StarMonolithBloomOptions
): number {
  const compact = Boolean(options?.isCompactViewport);
  const insideActiveCorridor =
    typeof options?.distToHomeGalaxy === 'number' &&
    options.distToHomeGalaxy <= (compact ? 295 : 225);

  // Inside an active constellation, all 5–9 staggered stars (out to ~810u on mobile / ~660u on desktop)
  // bloom together so the learner sees every lesson of the constellation at once in 3D perspective!
  const innerFull = insideActiveCorridor ? 880 : compact ? 315 : 220;
  const outerStart = insideActiveCorridor ? 1080 : compact ? 375 : 270;
  const farBloom = 1 - smoothstep(innerFull, outerStart, distToCamera);
  const nearGuard = smoothstep(26, 52, distToCamera);

  let galaxyEnvelopeGate = 1;
  if (typeof options?.distToHomeGalaxy === 'number') {
    const galInner = compact ? 295 : 225;
    const galOuter = compact ? 355 : 278;
    galaxyEnvelopeGate =
      1 - smoothstep(galInner, galOuter, options.distToHomeGalaxy);
  }

  let flightThresholdGate = 1;
  if (
    typeof options?.inwardFlightProgress01 === 'number' &&
    Number.isFinite(options.inwardFlightProgress01)
  ) {
    flightThresholdGate = smoothstep(
      0.74,
      0.96,
      options.inwardFlightProgress01
    );
  }

  return Number(
    (
      farBloom *
      nearGuard *
      galaxyEnvelopeGate *
      flightThresholdGate
    ).toFixed(4)
  );
}

export interface TetheredCousinCardSlot {
  bridge: ConceptBridgeEdge;
  homeStar: CosmicStarNode;
  cousinStar: CosmicStarNode;
  cousinSubjectId: SubjectId;
  cousinGalaxyId: string;
  slotIndex: number;
  totalSlots: number;
  /** 3D world position of the Angled 3D Cousin Card tethered beside the reached constellation star. */
  tetherWorldPos: Vec3;
  /** Quadratic Bezier control point for the luminous two-color gossamer strand from homeStar to tetherWorldPos. */
  tetherCtrlPos: Vec3;
  /** Continuation point extending from tetherWorldPos toward the distant cousin constellation. */
  outwardContinuationPos: Vec3;
  /** Subtle 3D perspective inward yaw tilt (degrees) so the Cousin Card faces Odie at an angle. */
  tiltYawDeg: number;
  /** Subtle 3D perspective pitch tilt (degrees). */
  tiltPitchDeg: number;
}

/**
 * Computes non-overlapping 3D world positions and perspective tilts for up to 3 Angled 3D Cousin Cards
 * (up to 2 on narrow portrait mobile) strictly for cross-disciplinary bridges directly connected
 * to the currently reached `focusedStar`, choosing open-sky slots around `focusedStar` that avoid
 * upcoming constellation stars and keep clear of the mobile right-side scroll wheel!
 */
export function computeTetheredCousinCardSlots(
  layout: CosmicUniverseLayout,
  galaxy: CosmicGalaxyNode,
  focusedStar: CosmicStarNode | null,
  bridges: ConceptBridgeEdge[],
  isCompactViewport = false
): TetheredCousinCardSlot[] {
  const maxSlots = isCompactViewport ? 1 : 3;
  const anchorStar =
    focusedStar ??
    (galaxy.starIds[0] ? layout.starById[galaxy.starIds[0]] : null);
  if (!anchorStar) return [];

  const resolvedPairs: Array<{
    bridge: ConceptBridgeEdge;
    homeStar: CosmicStarNode;
    cousinStar: CosmicStarNode;
    cousinSubjectId: SubjectId;
    cousinGalaxyId: string;
  }> = [];
  const seenCousinLessons = new Set<string>();

  for (const br of bridges) {
    if (resolvedPairs.length >= maxSlots) break;
    const touchesAnchorDirectly =
      br.sourceLessonId === anchorStar.id ||
      br.targetLessonId === anchorStar.id;
    if (!touchesAnchorDirectly) continue;

    const fromSource = br.sourceLessonId === anchorStar.id;
    const homeStar = anchorStar;
    const cousinStar =
      layout.starById[fromSource ? br.targetLessonId : br.sourceLessonId];
    if (!cousinStar || cousinStar.id === homeStar.id) continue;
    if (seenCousinLessons.has(cousinStar.id)) continue;
    seenCousinLessons.add(cousinStar.id);

    resolvedPairs.push({
      bridge: br,
      homeStar,
      cousinStar,
      cousinSubjectId: fromSource ? br.targetSubjectId : br.sourceSubjectId,
      cousinGalaxyId: fromSource ? br.targetSubtopicId : br.sourceSubtopicId,
    });
  }

  const totalSlots = resolvedPairs.length;
  if (totalSlots === 0) return [];

  // Project upcoming constellation stars into the anchor star's tangent plane (adjusted for
  // perspective scale relative to the camera waypoint) so Cousin Cards pick the clearest open sky!
  const camPose = computeStarVantagePose(
    anchorStar,
    galaxy,
    0,
    isCompactViewport
  );
  const anchorRel = vec3Sub(anchorStar.position, camPose.pos);
  const anchorDepth = Math.max(80, vec3Dot(anchorRel, galaxy.inwardDir));
  const anchorCamX = vec3Dot(anchorRel, galaxy.galleryRight);
  const anchorCamY = vec3Dot(anchorRel, galaxy.galleryUp);

  const upcomingProjectedOffsets: Array<{ dx: number; dy: number }> = [];
  for (let k = anchorStar.indexInGalaxy + 1; k < galaxy.starIds.length; k++) {
    const upStar = layout.starById[galaxy.starIds[k]];
    if (!upStar) continue;
    const rel = vec3Sub(upStar.position, camPose.pos);
    const depth = Math.max(80, vec3Dot(rel, galaxy.inwardDir));
    const scaleToAnchorPlane = anchorDepth / depth;
    const eqX = vec3Dot(rel, galaxy.galleryRight) * scaleToAnchorPlane;
    const eqY = vec3Dot(rel, galaxy.galleryUp) * scaleToAnchorPlane;
    upcomingProjectedOffsets.push({
      dx: eqX - anchorCamX,
      dy: eqY - anchorCamY,
    });
  }

  // Candidate open-sky offsets (in world units on anchorStar's tangent plane)
  const candidates: Array<{
    lat: number;
    vert: number;
    yaw: number;
    pitch: number;
  }> = isCompactViewport
    ? [
        { lat: -22, vert: 48, yaw: 9, pitch: 5 },
        { lat: 18, vert: 48, yaw: -9, pitch: 5 },
        { lat: -24, vert: -52, yaw: 10, pitch: -4 },
        { lat: 18, vert: -52, yaw: -9, pitch: -4 },
        { lat: -36, vert: 26, yaw: 12, pitch: 4 },
        { lat: 28, vert: 26, yaw: -11, pitch: 4 },
      ]
    : [
        { lat: 40, vert: 22, yaw: -12, pitch: 5 },
        { lat: -40, vert: 22, yaw: 12, pitch: 5 },
        { lat: 42, vert: -12, yaw: -13, pitch: 4 },
        { lat: -42, vert: -12, yaw: 13, pitch: 4 },
        { lat: 24, vert: 34, yaw: -9, pitch: 6 },
        { lat: -24, vert: 34, yaw: 9, pitch: 6 },
      ];

  // Safe camera-space horizontal bounds at `anchorDepth` so Cousin Cards stay inside viewport
  // and on portrait mobile (`390x844`, focalPx ~ 794, depth ~ 276) never intrude on the right scroll wheel (`x >= 344px`).
  const maxCamX = isCompactViewport ? 30 : 112;
  const minCamX = isCompactViewport ? -44 : -112;
  const maxCamY = isCompactViewport ? 98 : 74;
  const minCamY = isCompactViewport ? -92 : -68;

  const chosen: Array<{
    lat: number;
    vert: number;
    yaw: number;
    pitch: number;
  }> = [];

  for (let s = 0; s < totalSlots; s++) {
    let bestCand = candidates[s % candidates.length];
    let bestScore = -Infinity;

    for (const cand of candidates) {
      const candCamX = anchorCamX + cand.lat;
      const candCamY = anchorCamY + cand.vert;

      let boundsPenalty = 0;
      if (candCamX > maxCamX) boundsPenalty += (candCamX - maxCamX) * 6.5;
      if (candCamX < minCamX) boundsPenalty += (minCamX - candCamX) * 6.5;
      if (candCamY > maxCamY) boundsPenalty += (candCamY - maxCamY) * 4.5;
      if (candCamY < minCamY) boundsPenalty += (minCamY - candCamY) * 4.5;

      let minStarClearance = 85;
      for (const up of upcomingProjectedOffsets) {
        const d = Math.hypot(cand.lat - up.dx, cand.vert - up.dy);
        if (d < minStarClearance) minStarClearance = d;
      }

      let minChosenClearance = 95;
      for (const prev of chosen) {
        const d = Math.hypot(cand.lat - prev.lat, cand.vert - prev.vert);
        if (d < minChosenClearance) minChosenClearance = d;
      }
      if (minChosenClearance < 26) continue;

      const score =
        minStarClearance * 1.4 + minChosenClearance * 0.9 - boundsPenalty;
      if (score > bestScore) {
        bestScore = score;
        bestCand = cand;
      }
    }
    chosen.push(bestCand);
  }

  const baseOrigin = anchorStar.position;

  return resolvedPairs.map((item, idx) => {
    const slot = chosen[idx];
    const lateralOffset = slot.lat;
    const verticalOffset = slot.vert;
    const depthOffset = 4 - idx * 1.5;

    const tetherWorldPos: Vec3 = {
      x:
        baseOrigin.x +
        galaxy.galleryRight.x * lateralOffset +
        galaxy.galleryUp.x * verticalOffset +
        galaxy.approachNormal.x * depthOffset,
      y:
        baseOrigin.y +
        galaxy.galleryRight.y * lateralOffset +
        galaxy.galleryUp.y * verticalOffset +
        galaxy.approachNormal.y * depthOffset,
      z:
        baseOrigin.z +
        galaxy.galleryRight.z * lateralOffset +
        galaxy.galleryUp.z * verticalOffset +
        galaxy.approachNormal.z * depthOffset,
    };

    const mid = vec3Scale(vec3Add(item.homeStar.position, tetherWorldPos), 0.5);
    const tetherCtrlPos: Vec3 = vec3Add(
      mid,
      vec3Add(
        vec3Scale(galaxy.galleryUp, isCompactViewport ? 6 : 9),
        vec3Scale(galaxy.galleryRight, lateralOffset * 0.22)
      )
    );

    const toDistantCousin = vec3Normalize(
      vec3Sub(item.cousinStar.position, tetherWorldPos)
    );
    const outwardDir = vec3Normalize({
      x:
        toDistantCousin.x * 0.55 +
        galaxy.galleryUp.x * 0.35 -
        galaxy.approachNormal.x * 0.4,
      y:
        toDistantCousin.y * 0.55 +
        galaxy.galleryUp.y * 0.35 -
        galaxy.approachNormal.y * 0.4,
      z:
        toDistantCousin.z * 0.55 +
        galaxy.galleryUp.z * 0.35 -
        galaxy.approachNormal.z * 0.4,
    });
    const outwardContinuationPos = vec3Add(
      tetherWorldPos,
      vec3Scale(outwardDir, 155)
    );

    return {
      ...item,
      slotIndex: idx,
      totalSlots,
      tetherWorldPos,
      tetherCtrlPos,
      outwardContinuationPos,
      tiltYawDeg: slot.yaw,
      tiltPitchDeg: slot.pitch,
    };
  });
}

/**
 * Computes symmetric side-by-side 3D world positions and camera framing when a learner clicks
 * an Angled 3D Cousin Card to pull it beside the focused home lesson card for comparison.
 */
export function computeSideBySideComparisonPose(
  galaxy: CosmicGalaxyNode,
  homeStar: CosmicStarNode,
  referenceYaw = 0,
  isCompactViewport = false
): {
  homeSlotPos: Vec3;
  cousinSlotPos: Vec3;
  pairMidpoint: Vec3;
  camPos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  const halfGap = isCompactViewport ? 22 : 38;
  const centerAnchor = vec3Add(
    homeStar.position,
    vec3Scale(galaxy.galleryUp, isCompactViewport ? 12 : 10)
  );

  const homeSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(galaxy.galleryRight, -halfGap)
  );
  const cousinSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(galaxy.galleryRight, halfGap)
  );
  const pairMidpoint = vec3Scale(vec3Add(homeSlotPos, cousinSlotPos), 0.5);
  const standOff = isCompactViewport ? 225 : 178;
  const camPos = vec3Add(
    pairMidpoint,
    vec3Scale(galaxy.approachNormal, standOff)
  );
  const lookAt = vec3Add(
    pairMidpoint,
    vec3Scale(galaxy.galleryUp, isCompactViewport ? -8 : -6)
  );
  const angles = computeLookAnglesFromEyeToTarget(camPos, lookAt, referenceYaw);

  return {
    homeSlotPos,
    cousinSlotPos,
    pairMidpoint,
    camPos,
    lookAt,
    ...angles,
  };
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function computeClusterAnchorAlpha(distToCamera: number): number {
  const yieldInsideCluster = smoothstep(450, 860, distToCamera);
  const farFade = 1 - smoothstep(5200, 6800, distToCamera);
  return Number((0.88 * yieldInsideCluster * farFade).toFixed(4));
}

export function computeGalaxyAnchorAlpha(
  distToCamera: number,
  isHighlightedOrFlaring = false
): number {
  // Subject regions afar, constellation names nearby (< 1360u or hovered/aimed), lessons inside (< 335u)
  const yieldToCards = smoothstep(255, 345, distToCamera);
  if (isHighlightedOrFlaring) {
    const farBound = 1 - smoothstep(5200, 6800, distToCamera);
    return Number((0.94 * farBound * yieldToCards).toFixed(4));
  }
  const nearReveal = 1 - smoothstep(860, 1360, distToCamera);
  return Number((0.84 * nearReveal * yieldToCards).toFixed(4));
}

export interface Projected3DScreenPoint {
  sx: number;
  sy: number;
  ndcX: number;
  ndcY: number;
  depthZ: number;
  perspectiveScale: number;
  inFront: boolean;
  inViewport: boolean;
}

/**
 * Exact right-handed perspective projection matching Three.js `PerspectiveCamera(fovDeg, w/h)`
 * with `Euler(pitch, yaw, bankRoll, 'YXZ')` so 3D Monolith DOM cards lock sub-pixel
 * onto their WebGL constellation stars, asterism lines, and outgoing gossamer threads!
 */
export function projectCosmicPointToScreen(
  worldPos: Vec3,
  cam: CosmicFlightCameraState,
  viewportW: number,
  viewportH: number
): Projected3DScreenPoint {
  const { forward, right, up } = getCosmicCameraBasis(cam);
  const rel = vec3Sub(worldPos, cam.pos);

  const camX = vec3Dot(rel, right);
  const camY = vec3Dot(rel, up);
  const depthZ = vec3Dot(rel, forward);

  const fovRad = (cam.fovDeg * Math.PI) / 180;
  const focalPx = (viewportH * 0.5) / Math.tan(fovRad * 0.5);

  if (depthZ <= 8) {
    return {
      sx: viewportW * 0.5,
      sy: viewportH * 0.5,
      ndcX: 0,
      ndcY: 0,
      depthZ,
      perspectiveScale: 0.01,
      inFront: false,
      inViewport: false,
    };
  }

  const sx = viewportW * 0.5 + (camX / depthZ) * focalPx;
  const sy = viewportH * 0.5 - (camY / depthZ) * focalPx;
  const ndcX = (sx / Math.max(1, viewportW)) * 2 - 1;
  const ndcY = 1 - (sy / Math.max(1, viewportH)) * 2;
  const perspectiveScale = focalPx / depthZ;
  const inViewport =
    ndcX >= -1.28 && ndcX <= 1.28 && ndcY >= -1.28 && ndcY <= 1.28;

  return {
    sx,
    sy,
    ndcX,
    ndcY,
    depthZ,
    perspectiveScale,
    inFront: true,
    inViewport,
  };
}

export interface OffscreenClusterBeacon {
  subjectId: SubjectId;
  shortName: string;
  accentHex: string;
  edgeX: number;
  edgeY: number;
  angleRad: number;
  distance: number;
  intensity: number;
}

/**
 * Computes soft screen-perimeter glow beacons for any of the 8 Discipline Sky Regions
 * currently outside the camera's field of view when zoomed in.
 */
export function computeOffscreenClusterBeacons(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  viewportW: number,
  viewportH: number,
  safeInset?: { top: number; bottom: number; left: number; right: number }
): OffscreenClusterBeacon[] {
  const { right, up } = getCosmicCameraBasis(cam);
  const minX = safeInset ? safeInset.left : 34;
  const maxX = safeInset ? safeInset.right : Math.max(80, viewportW - 34);
  const minY = safeInset ? safeInset.top : 64;
  const maxY = safeInset ? safeInset.bottom : Math.max(100, viewportH - 64);

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const halfW = Math.max(50, (maxX - minX) * 0.5);
  const halfH = Math.max(50, (maxY - minY) * 0.5);

  const beacons: OffscreenClusterBeacon[] = [];

  for (const cluster of layout.clusters) {
    const proj = projectCosmicPointToScreen(
      cluster.position,
      cam,
      viewportW,
      viewportH
    );
    const clearlyOnScreen =
      proj.inFront &&
      proj.sx >= minX &&
      proj.sx <= maxX &&
      proj.sy >= minY &&
      proj.sy <= maxY;

    if (clearlyOnScreen) continue;

    const rel = vec3Sub(cluster.position, cam.pos);
    const dist = vec3Length(rel);
    const vx = vec3Dot(rel, right);
    const vy = -vec3Dot(rel, up);

    let dirX = vx;
    let dirY = vy;
    const len2D = Math.hypot(dirX, dirY);
    if (len2D < 1e-3) {
      dirX = 1;
      dirY = 0;
    } else {
      dirX /= len2D;
      dirY /= len2D;
    }

    const tx = Math.abs(dirX) > 1e-4 ? halfW / Math.abs(dirX) : Infinity;
    const ty = Math.abs(dirY) > 1e-4 ? halfH / Math.abs(dirY) : Infinity;
    const t = Math.min(tx, ty);

    const edgeX = clamp(cx + dirX * t, minX, maxX);
    const edgeY = clamp(cy + dirY * t, minY, maxY);
    const angleRad = Math.atan2(dirY, dirX);
    const intensity = clamp(1.15 - dist / 3400, 0.36, 0.95);

    beacons.push({
      subjectId: cluster.subjectId,
      shortName: cluster.shortName,
      accentHex: cluster.accentHex,
      edgeX,
      edgeY,
      angleRad,
      distance: dist,
      intensity,
    });
  }

  return beacons;
}

// ── Odie First-Person Cosmic Flight Wing Rig Kinematics ──────────────────────

export interface OdieCosmicWingState {
  alpha: number;
  bankRad: number;
  flapOffset: number;
  tuckProgress: number;
  slipstreamAlpha: number;
  flapPhaseRad: number;
}

export function createOdieCosmicWingState(): OdieCosmicWingState {
  return {
    alpha: 0,
    bankRad: 0,
    flapOffset: 0,
    tuckProgress: 1,
    slipstreamAlpha: 0,
    flapPhaseRad: 0,
  };
}

export function stepOdieCosmicWings(
  wings: OdieCosmicWingState,
  dtSec: number,
  flight: {
    speed: number;
    turnRate: number;
    bankRoll: number;
    isAutopilot: boolean;
    isStrandRide: boolean;
    isInspectingCard: boolean;
    reducedMotion: boolean;
  }
): void {
  const dt = clamp(dtSec, 0.001, 0.064);
  if (flight.reducedMotion) {
    wings.alpha = 0;
    wings.tuckProgress = 1;
    wings.slipstreamAlpha = 0;
    wings.bankRad = 0;
    wings.flapOffset = 0;
    return;
  }

  const motionEnergy = clamp(
    flight.speed / 165 +
      Math.abs(flight.turnRate) * 0.42 +
      (flight.isAutopilot ? 0.58 : 0),
    0,
    1
  );
  const shouldShow = !flight.isInspectingCard && motionEnergy > 0.08;

  const targetAlpha = shouldShow
    ? clamp(0.34 + motionEnergy * 0.62, 0, flight.isStrandRide ? 0.96 : 0.88)
    : 0;
  const targetTuck = shouldShow
    ? clamp(1 - motionEnergy * 0.95, 0.04, 0.72)
    : 1;

  wings.alpha = damp(wings.alpha, targetAlpha, shouldShow ? 7.5 : 6.2, dt);
  wings.tuckProgress = damp(
    wings.tuckProgress,
    targetTuck,
    shouldShow ? 7.5 : 5.8,
    dt
  );

  const desiredBank = clamp(
    flight.bankRoll * 1.45 - flight.turnRate * 0.08,
    -0.36,
    0.36
  );
  wings.bankRad = damp(wings.bankRad, desiredBank, 8.2, dt);

  const beatFreqHz = flight.isStrandRide ? 2.15 : 1.15 + motionEnergy * 0.95;
  wings.flapPhaseRad =
    (wings.flapPhaseRad + dt * beatFreqHz * Math.PI * 2) % (Math.PI * 2);
  const beatAmp = shouldShow
    ? 0.18 + motionEnergy * (flight.isStrandRide ? 0.68 : 0.44)
    : 0;
  const rawFlap = Math.sin(wings.flapPhaseRad) * beatAmp;
  wings.flapOffset = damp(wings.flapOffset, rawFlap, 10, dt);

  const targetSlip = shouldShow
    ? clamp((motionEnergy - 0.24) * 1.15, 0, flight.isStrandRide ? 0.88 : 0.62)
    : 0;
  wings.slipstreamAlpha = damp(wings.slipstreamAlpha, targetSlip, 6.5, dt);
}
