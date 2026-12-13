import test from 'node:test';
import assert from 'node:assert/strict';
import { getLessonById } from '../data/lessons';
import { SUBJECT_SUBTOPICS } from '../data/subjectCatalog';
import type { SubjectId, UserProgress } from '../types/curriculum';
import {
  CONNECTION_LENSES,
  buildFilamentStrandControlPoint,
  buildFocusedFloatingCards,
  computeGraphProgressOverlay,
  createWebCameraState,
  evalQuadraticBezier3D,
  filterBridgesByLens,
  getInterdisciplinaryGraph,
  projectWebPoint,
  resolveScreenLabelCollisions,
  stepWebCamera,
} from './interdisciplinaryGraph';

const BANNED_TERMINOLOGY =
  /nodes?\s+of\s+awakening|synapse\s+whisper|connectome|star-?soma|cortical\s+region|axonal\s+bundle/i;

test('InterdisciplinaryGraph includes all 8 disciplines and all 60 subtopics with distinct 3D positions', () => {
  const graph = getInterdisciplinaryGraph();
  assert.equal(graph.clusters.length, 8);

  const expectedTotalSubtopics = Object.values(SUBJECT_SUBTOPICS).reduce(
    (sum, list) => sum + list.length,
    0
  );
  assert.equal(expectedTotalSubtopics, 60);
  assert.equal(graph.subtopics.length, 60);

  // Ensure no two clusters or subtopics collapse onto the same 3D coordinate
  for (let i = 0; i < graph.clusters.length; i++) {
    for (let j = i + 1; j < graph.clusters.length; j++) {
      const a = graph.clusters[i].position;
      const b = graph.clusters[j].position;
      const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      assert.ok(
        dist > 120,
        `Clusters ${graph.clusters[i].subjectId} and ${graph.clusters[j].subjectId} too close: ${dist}`
      );
    }
  }
});

test('Every ConceptBridgeEdge connects two valid cross-discipline lessons and subtopics', () => {
  const graph = getInterdisciplinaryGraph();
  assert.ok(
    graph.bridges.length >= 300,
    `Expected >= 300 cross-discipline bridges, got ${graph.bridges.length}`
  );

  for (const bridge of graph.bridges) {
    assert.notEqual(
      bridge.sourceSubjectId,
      bridge.targetSubjectId,
      `Bridge ${bridge.id} must be cross-disciplinary`
    );
    const srcLesson = getLessonById(bridge.sourceLessonId);
    const tgtLesson = getLessonById(bridge.targetLessonId);
    assert.ok(srcLesson, `Missing sourceLessonId ${bridge.sourceLessonId}`);
    assert.ok(tgtLesson, `Missing targetLessonId ${bridge.targetLessonId}`);
    assert.ok(graph.subtopicById[bridge.sourceSubtopicId]);
    assert.ok(graph.subtopicById[bridge.targetSubtopicId]);
    assert.ok(bridge.bridgeTitle.length >= 6);
    assert.ok(bridge.sharedPrinciple.length >= 3);
    assert.ok(bridge.explanation.length >= 25);
    assert.ok(bridge.lenses.length >= 1);

    const combinedText = `${bridge.bridgeTitle} ${bridge.sharedPrinciple} ${bridge.explanation}`;
    assert.ok(
      !BANNED_TERMINOLOGY.test(combinedText),
      `Banned terminology found in bridge ${bridge.id}: ${combinedText}`
    );
  }

  for (const lens of CONNECTION_LENSES) {
    assert.ok(!BANNED_TERMINOLOGY.test(`${lens.label} ${lens.shortLabel} ${lens.description}`));
    const filtered = filterBridgesByLens(graph, lens.id);
    assert.ok(
      filtered.length >= 12,
      `Lens ${lens.id} should match at least 12 bridges, got ${filtered.length}`
    );
  }
});

test('Every discipline participates richly across multiple cross-disciplinary bundles', () => {
  const graph = getInterdisciplinaryGraph();
  const subjects: SubjectId[] = [
    'math',
    'cs',
    'ce',
    'ee',
    'physics',
    'chemistry',
    'biology',
    'bighistory',
  ];

  for (const subjectId of subjects) {
    const cluster = graph.clusterById[subjectId];
    assert.ok(
      cluster.crossBridgeCount >= 12,
      `Expected ${subjectId} to have >= 12 cross-discipline bridges, got ${cluster.crossBridgeCount}`
    );

    const bundlesForSubject = graph.disciplineBundles.filter(
      (b) => b.subjectA === subjectId || b.subjectB === subjectId
    );
    assert.ok(
      bundlesForSubject.length >= 4,
      `Expected ${subjectId} to connect to >= 4 partner disciplines, got ${bundlesForSubject.length}`
    );
  }
});

test('Progress overlay illuminates cross-discipline cousin topics when a linked lesson is completed', () => {
  const graph = getInterdisciplinaryGraph();
  const emptyProgress: UserProgress = {
    version: 1,
    streakDays: 0,
    lastActiveDate: null,
    lessons: {},
    xp: 0,
  };
  const emptyOverlay = computeGraphProgressOverlay(graph, emptyProgress);
  assert.equal(emptyOverlay.illuminatedBridgeIds.size, 0);

  // Complete Lise Meitner Nuclear Fission in Physics (phys-c-6-7b), which bridges to Big History bh-c-2-2
  const progressWithPhysics: UserProgress = {
    ...emptyProgress,
    lessons: {
      'phys-c-6-7b': {
        completed: true,
        highestStepIndex: 5,
        firstTryCorrect: 3,
        totalQuestions: 3,
      },
    },
  };
  const litOverlay = computeGraphProgressOverlay(graph, progressWithPhysics);
  assert.ok(litOverlay.illuminatedBridgeIds.size > 0);
  assert.equal(litOverlay.subtopicState['bh-u2'].state, 'connected-ready');
  assert.ok(litOverlay.subtopicState['bh-u2'].litCrossBridges >= 1);
});

test('Focused floating 3D cards return distinct multi-discipline lessons without duplicates', () => {
  const graph = getInterdisciplinaryGraph();
  const result = buildFocusedFloatingCards(graph, {
    focusedSubtopicId: 'phys-m7',
    activeLens: 'all',
    maxCards: 4,
  });

  assert.ok(result.activeBridge);
  assert.ok(result.cards.length >= 2 && result.cards.length <= 4);

  const ids = new Set(result.cards.map((c) => c.lesson.id));
  assert.equal(ids.size, result.cards.length);

  const disciplines = new Set(result.cards.map((c) => c.subjectId));
  assert.ok(disciplines.size >= 2, 'Focused floating cards must span at least 2 disciplines');
});

test('3D WebCamera projection and multi-strand Bezier helpers behave smoothly', () => {
  const cam = createWebCameraState();
  const originProj = projectWebPoint({ x: 0, y: 0, z: 0 }, cam, 1440, 900);
  assert.equal(originProj.visible, true);
  assert.ok(Math.abs(originProj.sx - 720) < 1);
  assert.ok(Math.abs(originProj.sy - 450) < 1);

  cam.targetYaw = 0.6;
  cam.targetDistance = 680;
  stepWebCamera(cam, 0.032);
  assert.ok(cam.yaw > 0.08 && cam.yaw < 0.6);
  assert.ok(cam.distance < 1020 && cam.distance > 680);

  const a = { x: -200, y: -100, z: 40 };
  const b = { x: 240, y: 120, z: -50 };
  const c0 = buildFilamentStrandControlPoint(a, b, 0, 4, 1.0, true);
  const c3 = buildFilamentStrandControlPoint(a, b, 3, 4, 1.0, true);
  const separation = Math.hypot(c0.x - c3.x, c0.y - c3.y, c0.z - c3.z);
  assert.ok(separation > 25, 'Multi-strand bundle control points must separate cleanly');

  const startPt = evalQuadraticBezier3D(a, c0, b, 0);
  const endPt = evalQuadraticBezier3D(a, c0, b, 1);
  assert.ok(Math.hypot(startPt.x - a.x, startPt.y - a.y, startPt.z - a.z) < 1e-6);
  assert.ok(Math.hypot(endPt.x - b.x, endPt.y - b.y, endPt.z - b.z) < 1e-6);
});

test('Overview clusters project without overlap on desktop and resolveScreenLabelCollisions separates stacked labels', () => {
  const graph = getInterdisciplinaryGraph();
  const cam = createWebCameraState();
  const boxes = graph.clusters.map((cluster) => {
    const p = projectWebPoint(cluster.position, cam, 1440, 900);
    return {
      id: cluster.subjectId,
      x: p.sx,
      y: p.sy,
      halfW: 92,
      halfH: 24,
    };
  });

  const resolved = resolveScreenLabelCollisions(boxes, {
    minX: 24,
    maxX: 1416,
    minY: 112,
    maxY: 690,
  });

  for (let i = 0; i < resolved.length; i++) {
    for (let j = i + 1; j < resolved.length; j++) {
      const a = resolved[i];
      const b = resolved[j];
      const overlaps =
        Math.abs(a.x - b.x) < a.halfW + b.halfW &&
        Math.abs(a.y - b.y) < a.halfH + b.halfH;
      assert.equal(overlaps, false, `Cluster labels ${a.id} and ${b.id} overlapped`);
    }
  }
});
