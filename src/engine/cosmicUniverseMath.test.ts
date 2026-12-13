import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeCosmicDepthProgress,
  computeGalaxyAnchorAlpha,
  computeGalaxyCorridorDistance,
  computeGalaxyEntryProximity,
  computeGalaxyVantagePose,
  computeOffscreenClusterBeacons,
  computeReversiblePerspectivePoseAtDepth,
  computeSideBySideComparisonPose,
  computeStarMonolithBloom,
  computeStarVantagePose,
  computeSuperclusterOverviewPose,
  computeTetheredCousinCardSlots,
  computeWorldRayFromScreenPoint,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  getCosmicCameraBasis,
  getCosmicUniverseLayout,
  lerpVec3,
  projectCosmicPointToScreen,
  resolveActiveSequentialStar,
  resolveCosmicLayoutOrientation,
  resolveFlightReticleHeading,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Distance,
  vec3Dot,
  vec3Normalize,
} from './cosmicUniverseMath';
import {
  GALAXY_LIGHT_BURST_DURATION_SEC,
  createGalaxyLightBurstState,
  stepGalaxyLightBurst,
  triggerGalaxyLightBurst,
} from './galaxyLightBurst';
import { evalQuadraticBezier3D } from './interdisciplinaryGraph';

test('60 real IAU constellations map 1-to-1 onto 60 subtopics across 8 contiguous sky regions spanning 360° around (0,0,0)', () => {
  assert.equal(resolveCosmicLayoutOrientation(1440 / 900), 'landscape');
  assert.equal(resolveCosmicLayoutOrientation(390 / 844), 'portrait');

  for (const orientation of ['landscape', 'portrait'] as const) {
    const layout = getCosmicUniverseLayout(orientation);
    assert.equal(layout.orientation, orientation);
    assert.equal(layout.clusters.length, 8);
    assert.equal(layout.galaxies.length, 60);
    assert.equal(layout.stars.length, 424);
    assert.deepEqual(computeSuperclusterOverviewPose().pos, { x: 0, y: 0, z: 0 });
    assert.ok(layout.clusterStreams.length >= 20);
    assert.ok(layout.galaxyStreams.length >= 60);

    // Every subtopic maps to a unique real IAU constellation with connected stick-figure asterism lines
    const uniqueNames = new Set<string>();
    const uniqueAbbrevs = new Set<string>();
    for (const gal of layout.galaxies) {
      assert.ok(gal.constellationName.length >= 3, `Missing constellationName on ${gal.id}`);
      assert.equal(gal.constellationAbbrev.length, 3, `Expected 3-letter IAU abbrev on ${gal.id}`);
      uniqueNames.add(gal.constellationName);
      uniqueAbbrevs.add(gal.constellationAbbrev);

      const nStars = gal.starIds.length;
      assert.ok(
        gal.asterismEdges.length >= Math.max(1, Math.ceil(nStars / 2)),
        `Expected valid asterism edges for ${gal.constellationName} (${gal.id}), got ${gal.asterismEdges.length} for ${nStars} stars`
      );
      const touchedIndices = new Set<number>();
      for (const [a, b] of gal.asterismEdges) {
        assert.ok(a >= 0 && a < nStars && b >= 0 && b < nStars && a !== b);
        touchedIndices.add(a);
        touchedIndices.add(b);
      }
      if (nStars > 1) {
        assert.equal(
          touchedIndices.size,
          nStars,
          `Expected zero orphan stars in ${gal.constellationName} (${gal.id}) asterism`
        );
      }
    }
    assert.equal(uniqueNames.size, 60, 'Expected 60 unique real IAU constellation names');
    assert.equal(uniqueAbbrevs.size, 60, 'Expected 60 unique 3-letter IAU abbreviations');

    // Verify 360° sky coverage across all 4 horizontal XZ quadrants around (0, 0, 0)
    const quadrants = new Set<string>();
    for (const cl of layout.clusters) {
      const r = vec3Distance(cl.position, { x: 0, y: 0, z: 0 });
      assert.ok(
        r >= 1350 && r <= 2300,
        `Expected sky region centroid ${cl.subjectId} at 1350..2300 radius, got ${r.toFixed(1)}`
      );
      const qx = cl.position.x >= 0 ? '+X' : '-X';
      const qz = cl.position.z >= 0 ? '+Z' : '-Z';
      quadrants.add(`${qx}/${qz}`);
    }
    assert.equal(
      quadrants.size,
      4,
      `Expected sky regions distributed across all 4 horizontal 360° quadrants, got ${Array.from(quadrants).join(', ')}`
    );

    // Verify every pair among all 60 constellations maintains clean 3D separation (>= 385 units)
    let minPairDist = Infinity;
    for (let i = 0; i < layout.galaxies.length; i++) {
      for (let j = i + 1; j < layout.galaxies.length; j++) {
        const d = vec3Distance(
          layout.galaxies[i].position,
          layout.galaxies[j].position
        );
        if (d < minPairDist) minPairDist = d;
      }
    }
    assert.ok(
      minPairDist >= 385,
      `Expected ${orientation} constellations spaced >= 385 units apart, got ${minPairDist.toFixed(1)}`
    );

    // Verify gossamer cluster streams arch cleanly clear of the (0, 0, 0) observer origin
    for (const st of layout.clusterStreams) {
      const mid = evalQuadraticBezier3D(st.fromPos, st.ctrlPos, st.toPos, 0.5);
      const centerClearance = vec3Distance(mid, { x: 0, y: 0, z: 0 });
      assert.ok(
        centerClearance >= 450,
        `Expected cluster stream ${st.id} midpoint clear of center (0,0,0), got ${centerClearance.toFixed(1)}`
      );
    }
  }

  // Opening Night Sky view from (0, 0, 0) frames Orion and 2-5 winter constellations calmly ahead
  const desktopLayout = getCosmicUniverseLayout('landscape');
  const desktopCam = createCosmicFlightCamera(desktopLayout, {
    isCompactViewport: false,
    viewportAspect: 1440 / 900,
  });
  assert.deepEqual(desktopCam.pos, { x: 0, y: 0, z: 0 });

  const orionDesktop = desktopLayout.galaxyById['phys-m5'];
  assert.equal(orionDesktop.constellationName, 'Orion');
  const orionProjDesktop = projectCosmicPointToScreen(
    orionDesktop.position,
    desktopCam,
    1440,
    900
  );
  assert.ok(
    orionProjDesktop.inFront && orionProjDesktop.inViewport,
    'Expected Orion framed directly ahead in opening desktop night sky view'
  );

  const centralDesktopConstellations = desktopLayout.galaxies.filter((gal) => {
    const p = projectCosmicPointToScreen(gal.position, desktopCam, 1440, 900);
    return (
      p.inFront &&
      p.sx >= 1440 * 0.24 &&
      p.sx <= 1440 * 0.76 &&
      p.sy >= 900 * 0.18 &&
      p.sy <= 900 * 0.82
    );
  });
  assert.ok(
    centralDesktopConstellations.length >= 2 && centralDesktopConstellations.length <= 5,
    `Expected 2..5 constellations in central desktop opening gaze ahead, got ${centralDesktopConstellations.length}`
  );

  const inFrontDesktopClusters = desktopLayout.clusters.filter((cl) => {
    const p = projectCosmicPointToScreen(cl.position, desktopCam, 1440, 900);
    return p.inFront && p.inViewport;
  });
  assert.ok(
    inFrontDesktopClusters.length >= 1 && inFrontDesktopClusters.length <= 3,
    `Expected restrained 1..3 subject region titles in opening desktop sky view, got ${inFrontDesktopClusters.length}`
  );

  const portraitLayout = getCosmicUniverseLayout('portrait');
  const mobileCam = createCosmicFlightCamera(portraitLayout, {
    isCompactViewport: true,
    viewportAspect: 390 / 844,
  });
  assert.deepEqual(mobileCam.pos, { x: 0, y: 0, z: 0 });
  const orionProjMobile = projectCosmicPointToScreen(
    portraitLayout.galaxyById['phys-m5'].position,
    mobileCam,
    390,
    844
  );
  assert.ok(
    orionProjMobile.inFront && orionProjMobile.inViewport,
    'Expected Orion framed ahead in opening mobile night sky view'
  );
  const mobileOpeningConstellations = portraitLayout.galaxies.filter((gal) => {
    const p = projectCosmicPointToScreen(gal.position, mobileCam, 390, 844);
    return p.inFront && p.inViewport;
  });
  assert.ok(
    mobileOpeningConstellations.length >= 2 && mobileOpeningConstellations.length <= 5,
    `Expected 2..5 constellations in opening mobile sky view, got ${mobileOpeningConstellations.length}`
  );
});

test('all 424 stars preserve exact sky sightlines from (0,0,0), staggered 3D depths close-up, real magnitudes/colors, and full-constellation framing on desktop & mobile', () => {
  const validSpectral = new Set(['O', 'B', 'A', 'F', 'G', 'K', 'M']);

  for (const orientation of ['landscape', 'portrait'] as const) {
    const isCompact = orientation === 'portrait';
    const vw = isCompact ? 390 : 1440;
    const vh = isCompact ? 844 : 900;
    const layout = getCosmicUniverseLayout(orientation);

    for (const star of layout.stars) {
      assert.ok(star.bayerDesignation.length >= 3, `Missing bayerDesignation on ${star.id}`);
      assert.ok(star.starSubtitle.length >= 3, `Missing starSubtitle on ${star.id}`);
      assert.ok(Number.isFinite(star.apparentMagnitude));
      assert.ok(
        star.starSizeScale >= 0.55 && star.starSizeScale <= 2.5,
        `Unexpected starSizeScale ${star.starSizeScale} on ${star.id}`
      );
      assert.ok(validSpectral.has(star.spectralClass));
      assert.ok(star.spectralHex.startsWith('#') && star.spectralHex.length === 7);

      // True Sky Shape from (0, 0, 0): every star sits strictly along its unit sightline ray!
      const rayFromOrigin = vec3Normalize(star.position);
      const alignment = vec3Dot(rayFromOrigin, star.sightlineUnitDir);
      assert.ok(
        alignment > 0.9999,
        `Expected star ${star.id} (${star.starSubtitle}) to lie strictly on its sightline ray from (0,0,0), dot=${alignment}`
      );
    }

    for (const gal of layout.galaxies) {
      assert.equal(gal.goldenSequencePoints.length, gal.starIds.length);
      assert.equal(gal.railWaypoints.length, gal.starIds.length);
      assert.equal(gal.corridorStep, 60);

      const entryCam = createCosmicFlightCamera(layout, {
        initialSubtopicId: gal.id,
        isCompactViewport: isCompact,
        viewportAspect: vw / vh,
      });

      const firstStar = layout.starById[gal.starIds[0]];
      const lastStar = layout.starById[gal.starIds[gal.starIds.length - 1]];
      const firstProj = projectCosmicPointToScreen(firstStar.position, entryCam, vw, vh);
      const lastProj = projectCosmicPointToScreen(lastStar.position, entryCam, vw, vh);
      assert.ok(
        firstProj.perspectiveScale > lastProj.perspectiveScale,
        `Expected Star 01 to project larger in perspective than Star ${gal.starIds.length} in ${gal.constellationName}`
      );

      for (let i = 0; i < gal.starIds.length; i++) {
        const sA = layout.starById[gal.starIds[i]];

        // Every star of the entered constellation is simultaneously visible inside the viewport!
        const projA = projectCosmicPointToScreen(sA.position, entryCam, vw, vh);
        assert.ok(
          projA.inFront && projA.inViewport,
          `Expected star ${i + 1}/${gal.starIds.length} (${sA.starSubtitle}) of ${gal.constellationName} (${orientation}) inside ${vw}x${vh} viewport, got sx=${projA.sx.toFixed(1)}, sy=${projA.sy.toFixed(1)}`
        );

        if (isCompact) {
          // On 390x844 portrait mobile, constellation star centers stay clear of the right-edge scroll wheel!
          assert.ok(
            projA.sx <= 354,
            `Expected mobile star ${sA.starSubtitle} in ${gal.constellationName} clear of right scroll wheel, got sx=${projA.sx.toFixed(1)}`
          );
        }

        // Every rail waypoint vantage resolves cleanly to THAT constellation!
        const starPose = computeStarVantagePose(sA, gal, 0, isCompact);
        const starCam = {
          ...entryCam,
          pos: starPose.pos,
          yaw: starPose.yaw,
          pitch: starPose.pitch,
        };
        const ctx = evaluateCosmicContext(layout, starCam);
        assert.equal(
          ctx.tier,
          'galaxy',
          `Expected tier='galaxy' at star ${i + 1}/${gal.starIds.length} (${sA.id}) of ${gal.constellationName}, got ${ctx.tier}`
        );
        assert.equal(
          ctx.nearestGalaxy.id,
          gal.id,
          `Expected rail vantage at ${sA.id} to resolve to ${gal.id} (${gal.constellationName}), got ${ctx.nearestGalaxy.id}`
        );

        // Radial depths increase strictly monotonically by 60u per lesson star
        if (i + 1 < gal.starIds.length) {
          const sB = layout.starById[gal.starIds[i + 1]];
          assert.ok(
            Math.abs(sB.radialDistance - sA.radialDistance - 60) < 1e-2,
            `Expected +60u staggered radial depth between star ${i + 1} and ${i + 2} in ${gal.constellationName}`
          );
        }
      }
    }
  }
});

test('in-constellation card bloom, all-lesson visibility up to 9-star constellations, and strict night-sky label restraint', () => {
  // Outside an active constellation, stars stay pure glowing stars (0% card bloom)
  assert.equal(computeStarMonolithBloom(430), 0);
  assert.equal(computeStarMonolithBloom(275), 0);

  const midBloom = computeStarMonolithBloom(241);
  assert.ok(midBloom > 0.35 && midBloom < 0.65, `Expected halfway bloom ~0.5, got ${midBloom}`);

  // Inside an inhabited constellation (distToHomeGalaxy <= 218 desktop / <= 318 mobile), all stars up to 780u ahead bloom cleanly into 3D cards!
  assert.equal(
    computeStarMonolithBloom(154, {
      distToHomeGalaxy: 154,
      isCompactViewport: false,
      inwardFlightProgress01: 1,
    }),
    1
  );
  assert.equal(
    computeStarMonolithBloom(640, {
      distToHomeGalaxy: 154,
      isCompactViewport: false,
      inwardFlightProgress01: 1,
    }),
    1
  );
  assert.equal(
    computeStarMonolithBloom(772, {
      distToHomeGalaxy: 292,
      isCompactViewport: true,
      inwardFlightProgress01: 1,
    }),
    1
  );

  // During inward flight from afar, cards stay pure stars until crossing 0.78 progress
  assert.equal(
    computeStarMonolithBloom(212, { inwardFlightProgress01: 0.72 }),
    0
  );
  assert.ok(
    computeStarMonolithBloom(208, { inwardFlightProgress01: 0.88 }) > 0.35
  );

  const core = { x: 400, y: -200, z: -300 };
  const slot = { x: 485, y: -182, z: -260 };
  assert.deepEqual(lerpVec3(core, slot, 0), core);
  assert.deepEqual(lerpVec3(core, slot, 1), slot);

  // Subject region titles: calm afar (~0.88 at 2000u), fade to 0 inside region/constellation
  assert.equal(computeClusterAnchorAlpha(200), 0);
  const clusterAfar = computeClusterAnchorAlpha(2000);
  assert.ok(clusterAfar >= 0.8 && clusterAfar <= 0.92);

  // Constellation captions: strictly 0 from center / open night sky (>= 1360u) unless aimed/hovered!
  assert.equal(computeGalaxyAnchorAlpha(2000, false), 0);
  assert.equal(computeGalaxyAnchorAlpha(1400, false), 0);
  const nearbyGalAlpha = computeGalaxyAnchorAlpha(750, false);
  assert.ok(nearbyGalAlpha >= 0.7 && nearbyGalAlpha <= 0.88);
  assert.equal(computeGalaxyAnchorAlpha(160, false), 0);
  assert.ok(computeGalaxyAnchorAlpha(2000, true) >= 0.9);
});

test('reversible perspective depth trajectory and cursor-ray unprojection steer smoothly from center (0,0,0) into constellations', () => {
  const layout = getCosmicUniverseLayout();
  const sampleGal = layout.galaxies.find((g) => g.subjectId === 'biology')!;

  const pose0 = computeReversiblePerspectivePoseAtDepth(
    layout,
    0,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );
  const poseMid = computeReversiblePerspectivePoseAtDepth(
    layout,
    0.5,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );
  const poseIn = computeReversiblePerspectivePoseAtDepth(
    layout,
    1,
    sampleGal.subjectId,
    sampleGal.id,
    0,
    1.6,
    false
  );

  assert.equal(pose0.tier, 'supercluster');
  assert.deepEqual(pose0.pos, { x: 0, y: 0, z: 0 });
  assert.equal(poseMid.tier, 'cluster');
  assert.equal(poseIn.tier, 'galaxy');

  const d0 = computeGalaxyCorridorDistance(pose0.pos, sampleGal);
  const dMid = computeGalaxyCorridorDistance(poseMid.pos, sampleGal);
  const dIn = computeGalaxyCorridorDistance(poseIn.pos, sampleGal);
  assert.ok(d0 > dMid && dMid > dIn, `Expected strictly closer corridor distances: ${d0} > ${dMid} > ${dIn}`);

  const camOverview = createCosmicFlightCamera(layout, { viewportAspect: 1.6 });
  assert.ok(computeCosmicDepthProgress(layout, camOverview, 1.6) <= 0.08);

  const { forward } = getCosmicCameraBasis(camOverview);
  const centerRay = computeWorldRayFromScreenPoint(camOverview, 720, 450, 1440, 900);
  assert.ok(vec3Distance(centerRay, forward) < 1e-4);

  const camGalaxy = createCosmicFlightCamera(layout, {
    initialSubtopicId: sampleGal.id,
    viewportAspect: 1.6,
  });
  assert.ok(computeCosmicDepthProgress(layout, camGalaxy, 1.6) >= 0.92);
});

test('constellation hover ignites crisp asterism highlight and flares connected cousin constellations', () => {
  const layout = getCosmicUniverseLayout();
  const targetGal = layout.galaxies.find((g) => g.connectedGalaxyIds.length >= 2)!;
  const cam = createCosmicFlightCamera(layout);

  const passive = resolveFlightReticleHeading(layout, cam, {
    allowReticleAutoSheath: false,
  });
  assert.equal(passive.sheathActiveGalaxyId, null);

  const heading = resolveFlightReticleHeading(layout, cam, {
    hoveredGalaxyId: targetGal.id,
    allowReticleAutoSheath: false,
  });
  assert.equal(heading.sheathActiveGalaxyId, targetGal.id);
  assert.ok(heading.flaringCousinGalaxyIds.length >= 2);
  assert.ok(heading.highlightedBridgeIds.length >= 2);
});

test('6-DOF free-flight camera, guided star-to-star constellation rail thrust, strand-ride autopilot, beacons, and Odie wings operate smoothly', () => {
  const layout = getCosmicUniverseLayout();
  const cam = createCosmicFlightCamera(layout);
  const startPos = { ...cam.pos };

  applyCosmicLookDrag(cam, 450, -40, 900, 0.016);
  applyCosmicDepthThrust(cam, 260, 1200);
  const step1 = stepCosmicFlightCamera(cam, 0.032);
  assert.ok(step1.isMoving);
  assert.ok(vec3Distance(cam.pos, startPos) > 1);

  const sampleBridge = layout.graph.bridges[0];
  const ride = engageStrandRideAutopilot(
    cam,
    layout,
    sampleBridge,
    sampleBridge.sourceSubjectId,
    sampleBridge.sourceSubtopicId
  );
  assert.ok(ride !== null);
  for (let i = 0; i < 95; i++) {
    stepCosmicFlightCamera(cam, 0.035);
  }
  assert.equal(cam.autopilot, null);
  const ctx = evaluateCosmicContext(layout, cam);
  assert.equal(ctx.nearestGalaxy.id, ride!.destinationGalaxy.id);
  assert.equal(ctx.tier, 'galaxy');

  const orion = layout.galaxyById['phys-m5'];
  const pose = computeGalaxyVantagePose(orion, 0, false);
  const galCam = createCosmicFlightCamera(layout, { initialSubtopicId: orion.id });
  assert.ok(vec3Distance(galCam.pos, pose.pos) < 1e-3);

  // Inside Orion, forward scroll thrust glides star-to-star along railWaypoints to Lesson >= 02
  applyCosmicDepthThrust(galCam, 210, 154, undefined, undefined, orion);
  for (let i = 0; i < 26; i++) {
    stepCosmicFlightCamera(galCam, 0.032, { nearestGalaxyDist: 154 });
  }
  const activeAfterStep = resolveActiveSequentialStar(layout, orion, galCam.pos, false);
  assert.ok(
    activeAfterStep && activeAfterStep.indexInGalaxy >= 1,
    `Expected guided forward scroll thrust in Orion to advance to Star >= 2, got index ${activeAfterStep?.indexInGalaxy}`
  );

  // Repeated heavy forward flicks cushion cleanly at the final Orion star without blasting out the back
  for (let flick = 0; flick < 14; flick++) {
    applyCosmicDepthThrust(galCam, 480, 154, undefined, undefined, orion);
    for (let i = 0; i < 12; i++) {
      stepCosmicFlightCamera(galCam, 0.032, { nearestGalaxyDist: 154 });
    }
  }
  const endCtx = evaluateCosmicContext(layout, galCam);
  assert.equal(endCtx.tier, 'galaxy');
  assert.equal(endCtx.nearestGalaxy.id, orion.id);
  const endSnap = resolveActiveSequentialStar(layout, orion, galCam.pos, false);
  assert.equal(endSnap?.indexInGalaxy, orion.starIds.length - 1);

  const beacons = computeOffscreenClusterBeacons(layout, galCam, 1440, 900);
  assert.ok(beacons.length >= 4 && beacons.length <= 8);

  const wings = createOdieCosmicWingState();
  for (let i = 0; i < 20; i++) {
    stepOdieCosmicWings(wings, 0.032, {
      speed: 320,
      turnRate: 0.45,
      bankRoll: -0.16,
      isAutopilot: true,
      isStrandRide: true,
      isInspectingCard: false,
      reducedMotion: false,
    });
  }
  assert.ok(wings.alpha > 0.7);

  for (let i = 0; i < 35; i++) {
    stepOdieCosmicWings(wings, 0.032, {
      speed: 0,
      turnRate: 0,
      bankRoll: 0,
      isAutopilot: false,
      isStrandRide: false,
      isInspectingCard: true,
      reducedMotion: false,
    });
  }
  assert.ok(wings.alpha < 0.02);
});

test('sequential star-to-star progression focuses 0 -> N-1 and manifests open-sky cousin cards strictly on connected stars', () => {
  const layout = getCosmicUniverseLayout();

  for (const br of layout.graph.bridges) {
    assert.ok(br.bridgeTitle.length >= 4, `Bridge ${br.id} missing bridgeTitle`);
    assert.ok(br.sharedPrinciple.length >= 8, `Bridge ${br.id} missing sharedPrinciple`);
    assert.ok(
      br.explanation.length >= 24,
      `Bridge ${br.id} explanation too short: "${br.explanation}"`
    );
  }

  const gal = layout.galaxies.find((g) => {
    const stars = g.starIds.map((sid) => layout.starById[sid]);
    return (
      stars.some((s) => s.bridgeIds.length >= 1) &&
      stars.some((s) => s.bridgeIds.length === 0)
    );
  })!;
  assert.ok(gal, 'Expected a constellation with both connected and unconnected lesson stars');

  const galBridges = layout.graph.bridges.filter(
    (b) => b.sourceSubtopicId === gal.id || b.targetSubtopicId === gal.id
  );

  assert.equal(computeGalaxyEntryProximity(580), 0);
  assert.equal(computeGalaxyEntryProximity(206), 1);

  for (let idx = 0; idx < gal.starIds.length; idx++) {
    const targetStar = layout.starById[gal.starIds[idx]];
    const camPos = computeStarVantagePose(targetStar, gal, 0, false).pos;
    const snap = resolveActiveSequentialStar(layout, gal, camPos, false);
    assert.ok(snap !== null);
    assert.equal(
      snap.indexInGalaxy,
      idx,
      `Expected rail waypoint ${idx} in ${gal.constellationName} to focus star index ${idx}, got ${snap.indexInGalaxy}`
    );
    if (snap.star.bridgeIds.length > 0) {
      assert.ok(
        snap.cousinManifestAlpha01 >= 0.85,
        `Expected connected star ${snap.star.id} to manifest cousin card (>=0.85), got ${snap.cousinManifestAlpha01}`
      );
    } else {
      assert.equal(
        snap.cousinManifestAlpha01,
        0,
        `Expected unconnected star ${snap.star.id} to keep cousin card hidden (0)`
      );
    }
  }

  const unconnectedStar = gal.starIds
    .map((sid) => layout.starById[sid])
    .find((s) => s.bridgeIds.length === 0)!;
  assert.deepEqual(
    computeTetheredCousinCardSlots(layout, gal, unconnectedStar, galBridges, false),
    []
  );

  let multiBridgeGal = gal;
  let connectedStar = gal.starIds
    .map((sid) => layout.starById[sid])
    .find((s) => s.bridgeIds.length >= 2);
  if (!connectedStar) {
    for (const candidateGal of layout.galaxies) {
      const found = candidateGal.starIds
        .map((sid) => layout.starById[sid])
        .find((s) => s.bridgeIds.length >= 2);
      if (found) {
        multiBridgeGal = candidateGal;
        connectedStar = found;
        break;
      }
    }
  }
  if (!connectedStar) {
    connectedStar = gal.starIds
      .map((sid) => layout.starById[sid])
      .find((s) => s.bridgeIds.length >= 1)!;
  }

  const targetBridges = layout.graph.bridges.filter(
    (b) =>
      b.sourceSubtopicId === multiBridgeGal.id ||
      b.targetSubtopicId === multiBridgeGal.id
  );
  const slots = computeTetheredCousinCardSlots(
    layout,
    multiBridgeGal,
    connectedStar,
    targetBridges,
    false
  );
  assert.ok(slots.length >= 1 && slots.length <= 3);

  const starVantage = computeStarVantagePose(connectedStar, multiBridgeGal, 0, false);
  const starCam = {
    ...createCosmicFlightCamera(layout, {
      initialSubtopicId: multiBridgeGal.id,
      isCompactViewport: false,
      viewportAspect: 1440 / 900,
    }),
    pos: starVantage.pos,
    yaw: starVantage.yaw,
    pitch: starVantage.pitch,
  };
  const heroProj = projectCosmicPointToScreen(
    connectedStar.position,
    starCam,
    1440,
    900
  );

  const slotScreens = slots.map((slot) =>
    projectCosmicPointToScreen(slot.tetherWorldPos, starCam, 1440, 900)
  );
  for (let i = 0; i < slotScreens.length; i++) {
    const sp = slotScreens[i];
    assert.equal(sp.inFront, true);
    const heroSepPx = Math.hypot(sp.sx - heroProj.sx, sp.sy - heroProj.sy);
    assert.ok(
      heroSepPx >= 110,
      `Cousin slot ${i} should sit in open sky clear of reached star card (sep=${heroSepPx.toFixed(1)}px)`
    );
    assert.ok(
      sp.sy >= 75 && sp.sy <= 760,
      `Cousin slot ${i} sy=${sp.sy.toFixed(1)} should stay within safe vertical bounds`
    );
    for (let j = i + 1; j < slotScreens.length; j++) {
      const distPx = Math.hypot(sp.sx - slotScreens[j].sx, sp.sy - slotScreens[j].sy);
      assert.ok(
        distPx >= 95,
        `Cousin cards ${i} and ${j} too close in 2D screen space: ${distPx.toFixed(1)}px`
      );
    }
  }

  const pairPose = computeSideBySideComparisonPose(
    multiBridgeGal,
    connectedStar,
    starCam.yaw,
    false
  );
  const pairCam = {
    ...starCam,
    pos: pairPose.camPos,
    yaw: pairPose.yaw,
    pitch: pairPose.pitch,
  };
  const leftProj = projectCosmicPointToScreen(pairPose.homeSlotPos, pairCam, 1440, 900);
  const rightProj = projectCosmicPointToScreen(pairPose.cousinSlotPos, pairCam, 1440, 900);
  assert.ok(leftProj.inFront && rightProj.inFront);
  assert.ok(
    rightProj.sx - leftProj.sx >= 240 && rightProj.sx - leftProj.sx <= 400,
    `Expected comfortable side-by-side horizontal separation, got ${(rightProj.sx - leftProj.sx).toFixed(1)}px`
  );
});

test('constellation threshold starlight burst fires crisp attack and smooth decay on both entry and exit', () => {
  const burst = createGalaxyLightBurstState();
  assert.equal(burst.active, false);
  assert.equal(burst.intensity01, 0);
  assert.equal(burst.triggerCount, 0);

  triggerGalaxyLightBurst(burst, {
    kind: 'enter',
    galaxyId: 'phys-m5',
    accentHex: '#38BDF8',
    secondaryHex: '#F3C979',
  });
  assert.equal(burst.active, true);
  assert.equal(burst.kind, 'enter');
  assert.equal(burst.triggerCount, 1);
  assert.ok(burst.intensity01 >= 0.25);

  const peakVal = stepGalaxyLightBurst(burst, 0.12);
  assert.ok(peakVal >= 0.96 && peakVal <= 1, `Expected peak ~1.0 on constellation entry, got ${peakVal}`);

  const midVal = stepGalaxyLightBurst(burst, 0.28);
  assert.ok(midVal > 0.12 && midVal < 0.65, `Expected smooth mid-decay, got ${midVal}`);

  for (let i = 0; i < 10; i++) {
    stepGalaxyLightBurst(burst, 0.08);
  }
  assert.equal(burst.active, false);
  assert.equal(burst.intensity01, 0);
  assert.equal(burst.durationSec, GALAXY_LIGHT_BURST_DURATION_SEC);

  triggerGalaxyLightBurst(burst, {
    kind: 'exit',
    galaxyId: 'phys-m5',
  });
  assert.equal(burst.active, true);
  assert.equal(burst.kind, 'exit');
  assert.equal(burst.triggerCount, 2);
  assert.ok(stepGalaxyLightBurst(burst, 0.11) >= 0.94);
});
