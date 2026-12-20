import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_DIVE_DURATION_MS,
  CLOSE_DOLLY_Z,
  OVERVIEW_DOLLY_Z,
  ROOM_EMERGE_DURATION_MS,
  WARP_START_DOLLY_Z,
  buildCameraViewBasis,
  buildSpatialArcLayout,
  countVisibleCardsInViewport,
  createSpatialCameraState,
  findNearestCardIndex,
  focusSpatialCard,
  getSpatialCardDimensions,
  getSpatialGridColumns,
  projectWorldPoint,
  sampleCatmullRomSpline,
  startCardDiveTransition,
  stepSpatialCamera,
  stepSpatialGridFocus,
  toggleSpatialOverview,
} from './spatialRoomMath';
import { sampleFlightFrame, type RectBox } from './birdFlightMath';
import {
  resolveLessonPhenomenonPreview,
  resolveSubtopicPhenomenonPreview,
  type PhenomenonArchetype,
} from './phenomenonPreviews';
import { SUBJECT_ROOM_THEMES } from './subjectRoomThemes';
import { SUBJECTS } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import { getSubjectSubtopics } from '../data/subjectCatalog';

const VALID_ARCHETYPES = new Set<PhenomenonArchetype>([
  'orbit-gravity',
  'wave-optics',
  'force-motion',
  'fluid-thermal',
  'curve-tangent',
  'ratio-fraction',
  'geometry-matrix',
  'data-probability',
  'search-tree',
  'code-grid',
  'logic-gate',
  'cpu-memory',
  'circuit-rc',
  'ac-filter',
  'molecule-bond',
  'atom-periodic',
  'reaction-energy',
  'dna-helix',
  'cell-micrograph',
  'ecology-evolution',
  'cosmic-timeline',
  'earth-strata',
]);

test('buildSpatialArcLayout produces valid organic 3D constellation and dense ribbon for 2, 5, 6, 7, 8, 10, and 11 cards', () => {
  for (const count of [2, 5, 6, 7, 8, 10, 11]) {
    const layout = buildSpatialArcLayout(count, {
      viewportWidth: 390,
      viewportHeight: 844,
      variant: count >= 7 ? 'lessons' : 'subtopics',
    });

    assert.equal(layout.cards.length, count);
    assert.ok(layout.radius >= 650);
    assert.ok(layout.ribbonPoints.length > count * 10);

    for (let i = 0; i < count; i++) {
      const c = layout.cards[i];
      assert.ok(Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.z));
      // Cards angled off-center should cant inward toward the viewer
      if (Math.abs(c.arcAngle) > 0.08) {
        assert.ok(Math.sign(c.rotY) === -Math.sign(c.arcAngle));
      }
    }

    // Verify staggered depth tiers exist for 3+ cards
    if (count >= 3) {
      const uniqueTiers = new Set(layout.cards.map((c) => c.depthTier));
      assert.ok(uniqueTiers.size >= 3, 'Expected staggered radial depth tiers');
    }

    // Overflow rooms (9–11 cards) extend maxArcAngle rightward for smooth thumb panning
    if (count > 8) {
      assert.ok(layout.maxArcAngle >= 0.52, `Expected rightward pan bound for count=${count}`);
      assert.ok(layout.cards[8].arcAngle > layout.cards[1].arcAngle + 0.15);
    }
  }
});

test('sampleCatmullRomSpline preserves endpoints and generates smooth interior samples', () => {
  const anchors = [
    { x: -200, y: 20, z: 500 },
    { x: 0, y: -30, z: 580 },
    { x: 200, y: 15, z: 510 },
  ];
  const pts = sampleCatmullRomSpline(anchors, 10);
  assert.equal(pts.length, 21);
  assert.deepEqual(pts[0], anchors[0]);
  assert.deepEqual(pts[pts.length - 1], anchors[2]);
  for (const p of pts) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
  }
});

test('projectWorldPoint centers the focused card and reduces scale cleanly in Overview mode', () => {
  const layout = buildSpatialArcLayout(8, { viewportWidth: 390, viewportHeight: 844 });
  const cam = createSpatialCameraState(layout, 3, false);

  const closeBasis = buildCameraViewBasis(cam, layout, 390, 844);
  const focused = layout.cards[3];
  const closeProj = projectWorldPoint(focused, closeBasis);
  assert.equal(closeProj.visible, true);
  assert.ok(Math.abs(closeProj.sx - 195) < 4, `Expected centered sx near 195, got ${closeProj.sx}`);
  assert.ok(closeProj.scale > 0.7 && closeProj.scale < 1.35);

  // Pull back to Wide Overview
  cam.dollyZ = OVERVIEW_DOLLY_Z;
  const overviewBasis = buildCameraViewBasis(cam, layout, 390, 844);
  const overviewProj = projectWorldPoint(focused, overviewBasis);
  assert.equal(overviewProj.visible, true);
  assert.ok(
    overviewProj.scale < closeProj.scale * 0.78,
    'Overview pullback must significantly decrease perspective scale'
  );

  // Point behind near plane must be culled cleanly
  const behind = projectWorldPoint({ x: 0, y: 0, z: overviewBasis.eye.z - 50 }, overviewBasis);
  assert.equal(behind.visible, false);
});

test('stepSpatialCamera transitions smoothly through emerging, exploring, overview toggle, and 3D card dive', () => {
  const layout = buildSpatialArcLayout(6, { viewportWidth: 390, viewportHeight: 844 });
  const cam = createSpatialCameraState(layout, 2, true);
  assert.equal(cam.mode, 'emerging');
  assert.ok(cam.dollyZ < -400);

  // Advance emergence dolly past ROOM_EMERGE_DURATION_MS
  let elapsed = 0;
  while (elapsed < ROOM_EMERGE_DURATION_MS + 64) {
    stepSpatialCamera(cam, layout, 32);
    elapsed += 32;
  }
  assert.equal(cam.mode, 'exploring');
  assert.ok(Math.abs(cam.dollyZ - CLOSE_DOLLY_Z) < 25);

  // Toggle Wide Overview and step
  toggleSpatialOverview(cam, layout);
  assert.equal(cam.isOverview, true);
  for (let i = 0; i < 20; i++) stepSpatialCamera(cam, layout, 32);
  assert.ok(cam.dollyZ < -220);

  // Focus card 4 and exit overview
  focusSpatialCard(cam, layout, 4, true);
  assert.equal(cam.isOverview, false);
  for (let i = 0; i < 24; i++) stepSpatialCamera(cam, layout, 32);
  assert.equal(findNearestCardIndex(layout, cam.arcAngle, cam.lookPitch), 4);

  // Trigger 650ms 3D Camera Portal Dive through card 4
  startCardDiveTransition(cam, layout, 4);
  assert.equal(cam.mode, 'diving');
  let diveRes = { activeCardIndex: 4, diveComplete: false, diveFadeAlpha: 0 };
  for (let t = 0; t <= CARD_DIVE_DURATION_MS + 64; t += 32) {
    diveRes = stepSpatialCamera(cam, layout, 32);
  }
  assert.equal(diveRes.diveComplete, true);
  assert.equal(diveRes.diveFadeAlpha, 1);
  assert.ok(cam.dollyZ > layout.radius * 0.75, 'Camera must dolly forward through the tapped card');
});

test('every subject has a custom 3D room theme and all 424 lessons + all subtopics resolve valid phenomenon previews', () => {
  assert.equal(SUBJECTS.length, 8);
  assert.equal(ALL_LESSONS.length, 424, `Expected full Odyssey catalog, found ${ALL_LESSONS.length}`);

  const seenArchetypes = new Set<PhenomenonArchetype>();

  for (const subject of SUBJECTS) {
    const theme = SUBJECT_ROOM_THEMES[subject.id];
    assert.ok(theme, `Missing 3D room theme for ${subject.id}`);
    assert.ok(theme.roomLabel.length > 3);
    assert.ok(theme.skyTop.startsWith('#'));

    const subtopics = getSubjectSubtopics(subject.id);
    assert.ok(subtopics.length >= 6);
    for (const sub of subtopics) {
      const spec = resolveSubtopicPhenomenonPreview(sub);
      assert.ok(VALID_ARCHETYPES.has(spec.archetype));
      assert.ok(spec.formulaTag.length > 0);
      assert.ok(spec.primaryHex.startsWith('#'));
      assert.ok(Number.isFinite(spec.paramA) && Number.isFinite(spec.paramB));
      seenArchetypes.add(spec.archetype);
    }
  }

  for (const lesson of ALL_LESSONS) {
    const spec = resolveLessonPhenomenonPreview(lesson);
    assert.ok(VALID_ARCHETYPES.has(spec.archetype), `Invalid archetype for lesson ${lesson.id}`);
    assert.ok(spec.formulaTag.length > 0);
    assert.ok(spec.primaryHex.startsWith('#'));
    assert.ok(Number.isFinite(spec.seed) && spec.seed >= 0 && spec.seed <= 1);
    seenArchetypes.add(spec.archetype);
  }

  assert.ok(
    seenArchetypes.size >= 16,
    `Expected rich phenomenon variety across catalog, got ${seenArchetypes.size} archetypes`
  );

  // Regression guard: Physics subtopics should never misclassify as CS logic-gate or search-tree
  const physicsSubs = getSubjectSubtopics('physics');
  for (const sub of physicsSubs) {
    const spec = resolveSubtopicPhenomenonPreview(sub);
    assert.notEqual(spec.archetype, 'logic-gate', `${sub.title} should not classify as logic-gate`);
    assert.notEqual(spec.archetype, 'search-tree', `${sub.title} should not classify as search-tree`);
  }
});

test('organic 3D constellation fits ALL cards up to 8 with zero overlap on both 390x660 and 390x844, and pans smoothly to cards 9-11', () => {
  for (const { vw, vh } of [
    { vw: 390, vh: 660 },
    { vw: 390, vh: 844 },
  ]) {
    const dims = getSpatialCardDimensions(vw, vh, 'lessons');
    assert.ok(dims.width >= 152 && dims.width <= 174);
    assert.ok(dims.height >= 102 && dims.height <= 128);

    // Every count <= 8 must show ALL cards simultaneously with zero 2D bounding-box overlap
    for (const count of [5, 6, 7, 8]) {
      const layout = buildSpatialArcLayout(count, {
        viewportWidth: vw,
        viewportHeight: vh,
        variant: count >= 7 ? 'lessons' : 'subtopics',
      });
      const cam = createSpatialCameraState(layout, 0, true, false);
      cam.mode = 'exploring';
      cam.dollyZ = CLOSE_DOLLY_Z;
      const basis = buildCameraViewBasis(cam, layout, vw, vh);
      const visible = countVisibleCardsInViewport(layout, basis, dims.width, dims.height, vw, vh);
      assert.equal(
        visible,
        count,
        `Expected ALL ${count} cards visible on ${vw}x${vh}, got ${visible}`
      );

      // Verify zero 2D overlap between any pair of projected cards
      const rects = layout.cards.map((c) => {
        const p = projectWorldPoint(c, basis, 55);
        const hw = dims.width * p.scale * 0.5;
        const hh = dims.height * p.scale * 0.5;
        return { l: p.sx - hw, r: p.sx + hw, t: p.sy - hh, b: p.sy + hh };
      });
      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i];
          const b = rects[j];
          const overlapX = Math.min(a.r, b.r) - Math.max(a.l, b.l);
          const overlapY = Math.min(a.b, b.b) - Math.max(a.t, b.t);
          assert.ok(
            overlapX <= 2 || overlapY <= 2,
            `Cards ${i} and ${j} overlap on ${vw}x${vh} for count=${count}: ox=${overlapX.toFixed(1)}, oy=${overlapY.toFixed(1)}`
          );
        }
      }
    }

    // 10-card room: >= 8 cards visible on arrival, and panning right reveals cards 9 & 10 cleanly
    const layout10 = buildSpatialArcLayout(10, {
      viewportWidth: vw,
      viewportHeight: vh,
      variant: 'lessons',
    });
    const arrivalCam = createSpatialCameraState(layout10, 0, true, false);
    arrivalCam.mode = 'exploring';
    arrivalCam.dollyZ = CLOSE_DOLLY_Z;
    const arrivalBasis = buildCameraViewBasis(arrivalCam, layout10, vw, vh);
    const arrivalVisible = countVisibleCardsInViewport(
      layout10,
      arrivalBasis,
      dims.width,
      dims.height,
      vw,
      vh
    );
    assert.ok(
      arrivalVisible >= 8,
      `Expected >= 8 cards visible on arrival for count=10 on ${vw}x${vh}, got ${arrivalVisible}`
    );

    // Pan right to maxArcAngle and check cards 8 & 9 (9th & 10th) are cleanly inside viewport
    arrivalCam.arcAngle = layout10.maxArcAngle;
    const pannedBasis = buildCameraViewBasis(arrivalCam, layout10, vw, vh);
    for (const idx of [8, 9]) {
      const p = projectWorldPoint(layout10.cards[idx], pannedBasis, 55);
      assert.equal(p.visible, true);
      assert.ok(
        p.sx > 30 && p.sx < vw - 30,
        `Overflow card ${idx} should pan cleanly into view on ${vw}x${vh}, got sx=${p.sx.toFixed(1)}`
      );
    }
  }
});

test('continuous dark-vortex warp scales distant cards smoothly from tiny (~13%) to full size in lockstep with widening tunnel mouth', () => {
  const vw = 390;
  const vh = 844;
  const viewport = { width: vw, height: vh };
  const perch: RectBox = { left: 175, top: 10, width: 40, height: 40 };
  const card: RectBox = { left: 20, top: 340, width: 170, height: 150 };
  const destPerch: RectBox = { left: 334, top: 10, width: 40, height: 40 };

  const layout = buildSpatialArcLayout(7, { viewportWidth: vw, viewportHeight: vh, variant: 'lessons' });
  const warpCam = createSpatialCameraState(layout, 0, true, true);
  assert.equal(warpCam.dollyZ, WARP_START_DOLLY_Z);

  // Step through continuous warp progress p = 0 -> 1 and verify monotonic enlargement from tiny to full size
  const scales: number[] = [];
  for (const p of [0, 0.25, 0.5, 0.75, 1.0]) {
    stepSpatialCamera(warpCam, layout, 16, {
      externalWarp: { active: true, progress: p, bankRad: 0, vpOffsetX: 0, vpOffsetY: 0 },
    });
    const basis = buildCameraViewBasis(warpCam, layout, vw, vh);
    const proj = projectWorldPoint(layout.cards[0], basis, 40);
    assert.equal(proj.visible, true);
    scales.push(proj.scale);
  }
  assert.ok(scales[0] <= 0.16, `Expected distant cards to start tiny (<= 0.16), got ${scales[0].toFixed(3)}`);
  for (let i = 1; i < scales.length; i++) {
    assert.ok(
      scales[i] > scales[i - 1],
      `Card scale must strictly increase monotonically during continuous warp: ${scales.map((s) => s.toFixed(3)).join(' -> ')}`
    );
  }
  assert.ok(scales[4] >= 0.85, `Expected full arrival scale >= 0.85, got ${scales[4].toFixed(3)}`);

  // Card border morph ring activates cleanly during Phase 1 -> 2 entry
  const fMorph = sampleFlightFrame(0.16, viewport, perch, card, destPerch, 'upper', undefined, {
    destIsSpatialRoom: true,
  });
  assert.ok(fMorph.cardMorph && fMorph.cardMorph.alpha > 0.65);
  assert.ok(fMorph.cardMorph.radiusPx > 18);

  // Dark vortex tunnel aperture starts tight (<= 1.0) and expands monotonically (> 7.5) while bloomHalo clears early
  const fPortalClear = sampleFlightFrame(0.39, viewport, perch, card, destPerch, 'upper', undefined, {
    destIsSpatialRoom: true,
  });
  assert.ok(
    fPortalClear.vortexLayers.bloomHaloAlpha < 0.05,
    `Central portal core must part early so tiny distant cards stay unobstructed, got ${fPortalClear.vortexLayers.bloomHaloAlpha}`
  );

  let prevWarp = -1;
  let prevWallScale = 0;
  for (let t = 0.34; t <= 0.99; t += 0.03) {
    const f = sampleFlightFrame(t, viewport, perch, card, destPerch, 'upper', undefined, {
      destIsSpatialRoom: true,
    });
    assert.equal(f.stage.scale, 1, `3D spatial room stage must stay full-bleed scale 1.0 at t=${t.toFixed(2)}`);
    const wp = f.spatialWarpProgress ?? 0;
    assert.ok(wp >= prevWarp - 1e-6, `spatialWarpProgress must be monotonic at t=${t.toFixed(2)}`);
    assert.ok(
      f.vortexLayers.wallScale >= prevWallScale - 1e-4,
      `Tunnel wallScale must expand monotonically at t=${t.toFixed(2)}`
    );
    prevWarp = wp;
    prevWallScale = f.vortexLayers.wallScale;
  }
  const fStart = sampleFlightFrame(0.34, viewport, perch, card, destPerch, 'upper', undefined, {
    destIsSpatialRoom: true,
  });
  assert.ok(
    fStart.vortexLayers.wallScale <= 1.05,
    `Expected tight dark tunnel mouth at start (<= 1.05), got ${fStart.vortexLayers.wallScale}`
  );
  assert.ok(prevWallScale >= 7.5, `Expected wide tunnel exit (>= 7.5), got ${prevWallScale}`);
  assert.ok(prevWarp >= 0.98);
});

test('3D warp arrival handoff has zero leftward snap and continuous dollyZ across dropped frames', () => {
  const vw = 390;
  const vh = 844;
  const layout = buildSpatialArcLayout(8, { viewportWidth: vw, viewportHeight: vh, variant: 'subtopics' });
  const cam = createSpatialCameraState(layout, 0, true, true);

  // Simulate ~2.9s warp tunnel flight ending slightly early at p = 0.94 (dropped frames)
  for (let i = 0; i < 180; i++) {
    const p = (i / 179) * 0.94;
    stepSpatialCamera(cam, layout, 16, {
      externalWarp: { active: true, progress: p, bankRad: 0, vpOffsetX: 0, vpOffsetY: 0 },
    });
  }

  const preHandoffDollyZ = cam.dollyZ;
  const preBasis = buildCameraViewBasis(cam, layout, vw, vh);
  const preCard0 = projectWorldPoint(layout.cards[0], preBasis, 48);

  // External warp turns off: camera must enter exploring directly with continuous dollyZ and ZERO yaw drift
  for (let frame = 0; frame < 60; frame++) {
    stepSpatialCamera(cam, layout, 16, { gazeTargetX: 0, gazeTargetY: 0 });
    assert.equal(cam.mode, 'exploring');
    assert.ok(
      Math.abs(cam.presenceYaw) < 1e-6,
      `Expected zero idle presenceYaw drift on arrival, got ${cam.presenceYaw}`
    );
    if (frame === 0) {
      assert.ok(
        Math.abs(cam.dollyZ - preHandoffDollyZ) < 20,
        `Expected smooth dollyZ handoff without Mode 1 snap: delta=${(cam.dollyZ - preHandoffDollyZ).toFixed(1)}`
      );
    }
  }

  const postBasis = buildCameraViewBasis(cam, layout, vw, vh);
  const postCard0 = projectWorldPoint(layout.cards[0], postBasis, 48);
  assert.ok(Math.abs(cam.dollyZ - CLOSE_DOLLY_Z) < 2);
  // After settling the remaining 6% forward dolly, card 0 only scales outward symmetrically (never snapped leftward by yaw)
  assert.ok(
    Math.abs(postBasis.yaw - preBasis.yaw) < 1e-5,
    `Expected zero yaw shift after arrival, got ${(postBasis.yaw - preBasis.yaw).toFixed(5)}`
  );
  assert.ok(Number.isFinite(postCard0.sx) && Number.isFinite(preCard0.sx));
});

test('compact horizontal phone landscape fits ALL 8 lesson cards inside safe frame with zero overlap and clear scroll-wheel margin', () => {
  for (const [vw, vh] of [
    [844, 390],
    [932, 430],
  ] as const) {
    const layout = buildSpatialArcLayout(8, {
      viewportWidth: vw,
      viewportHeight: vh,
      variant: 'lessons',
    });
    const dims = getSpatialCardDimensions(vw, vh, 'lessons');
    const cam = createSpatialCameraState(layout, 0, true);
    cam.mode = 'exploring';
    cam.dollyZ = CLOSE_DOLLY_Z;
    cam.targetDollyZ = CLOSE_DOLLY_Z;
    cam.arcAngle = 0;
    cam.targetArcAngle = 0;
    cam.lookPitch = 0;
    const basis = buildCameraViewBasis(cam, layout, vw, vh);

    const boxes = layout.cards.map((card) => {
      const proj = projectWorldPoint(card, basis, 48);
      assert.equal(proj.visible, true);
      const w = dims.width * proj.scale;
      const h = dims.height * proj.scale;
      return {
        index: card.index,
        left: proj.sx - w * 0.5,
        right: proj.sx + w * 0.5,
        top: proj.sy - h * 0.5,
        bottom: proj.sy + h * 0.5,
      };
    });

    for (const b of boxes) {
      assert.ok(b.left >= 14, `${vw}x${vh} card ${b.index} clipped left (${b.left.toFixed(1)})`);
      assert.ok(
        b.right <= vw - 52,
        `${vw}x${vh} card ${b.index} collided with right scroll wheel (${b.right.toFixed(1)} > ${vw - 52})`
      );
      assert.ok(b.top >= 44, `${vw}x${vh} card ${b.index} collided with top HUD (${b.top.toFixed(1)})`);
      assert.ok(
        b.bottom <= vh - 46,
        `${vw}x${vh} card ${b.index} collided with bottom dock (${b.bottom.toFixed(1)} > ${vh - 46})`
      );
    }

    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        assert.ok(
          !(overlapX > 2 && overlapY > 2),
          `${vw}x${vh} cards ${a.index} & ${b.index} overlap by ${overlapX.toFixed(1)}x${overlapY.toFixed(1)}`
        );
      }
    }
  }
});

test('Fire TV 960x540 viewport fits ALL 8 lesson cards strictly inside TV overscan safe margins with zero overlap', () => {
  const vw = 960;
  const vh = 540;
  const layout = buildSpatialArcLayout(8, {
    viewportWidth: vw,
    viewportHeight: vh,
    variant: 'lessons',
  });
  const dims = getSpatialCardDimensions(vw, vh, 'lessons');
  const cam = createSpatialCameraState(layout, 0, true);
  cam.mode = 'exploring';
  cam.dollyZ = CLOSE_DOLLY_Z;
  cam.targetDollyZ = CLOSE_DOLLY_Z;
  cam.arcAngle = 0;
  cam.targetArcAngle = 0;
  cam.lookPitch = 0;
  const basis = buildCameraViewBasis(cam, layout, vw, vh);

  const boxes = layout.cards.map((card) => {
    const proj = projectWorldPoint(card, basis, 48);
    assert.equal(proj.visible, true);
    const w = dims.width * proj.scale;
    const h = dims.height * proj.scale;
    return {
      index: card.index,
      left: proj.sx - w * 0.5,
      right: proj.sx + w * 0.5,
      top: proj.sy - h * 0.5,
      bottom: proj.sy + h * 0.5,
    };
  });

  for (const b of boxes) {
    assert.ok(b.left >= 44, `960x540 card ${b.index} clipped left overscan (${b.left.toFixed(1)})`);
    assert.ok(b.right <= vw - 44, `960x540 card ${b.index} clipped right overscan (${b.right.toFixed(1)})`);
    assert.ok(b.top >= 52, `960x540 card ${b.index} collided with top header (${b.top.toFixed(1)})`);
    assert.ok(b.bottom <= vh - 60, `960x540 card ${b.index} collided with bottom dock (${b.bottom.toFixed(1)})`);
  }

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      assert.ok(
        !(overlapX > 2 && overlapY > 2),
        `960x540 cards ${a.index} & ${b.index} overlap by ${overlapX.toFixed(1)}x${overlapY.toFixed(1)}`
      );
    }
  }
});

test('stepSpatialGridFocus navigates 4-way D-pad cleanly across 8-card 2x4 grid and 10-card overflow room', () => {
  const cols8 = getSpatialGridColumns(8, false);
  assert.equal(cols8, 4);

  // Top row: 0 -> 1 -> 2 -> 3, then right wraps to row 1 (card 4), and clamps at ends 0 & 7
  assert.deepEqual(stepSpatialGridFocus(0, 8, cols8, 'right'), { nextIndex: 1, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(3, 8, cols8, 'right'), { nextIndex: 4, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(7, 8, cols8, 'right'), { nextIndex: 7, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(0, 8, cols8, 'left'), { nextIndex: 0, boundary: null });

  // Vertical row jumps: 0 <-> 4, 2 <-> 6, Up from top row exits to 'top', Down from bottom row exits to 'bottom'
  assert.deepEqual(stepSpatialGridFocus(0, 8, cols8, 'down'), { nextIndex: 4, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(6, 8, cols8, 'up'), { nextIndex: 2, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(1, 8, cols8, 'up'), { nextIndex: 1, boundary: 'top' });
  assert.deepEqual(stepSpatialGridFocus(5, 8, cols8, 'down'), { nextIndex: 5, boundary: 'bottom' });

  // 10-card overflow room (cards 8 & 9 sit to the right of top/bottom rows)
  assert.deepEqual(stepSpatialGridFocus(3, 10, 4, 'right'), { nextIndex: 8, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(7, 10, 4, 'right'), { nextIndex: 9, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(8, 10, 4, 'down'), { nextIndex: 9, boundary: null });
  assert.deepEqual(stepSpatialGridFocus(9, 10, 4, 'left'), { nextIndex: 7, boundary: null });
});
