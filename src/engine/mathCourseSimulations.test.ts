import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeFractionMultiplyGrid,
  analyzeFractionSubdivision,
  analyzeMatrix2x2,
  analyzeQuadraticVertexForm,
  clipLinearSegmentToBounds,
  computeBayesPosterior,
  computeDataSummary,
  computeFactorRectangleGridSpec,
  computeFixedPerimeterRectangle,
  computeLinearRiseRunStep,
  computePythagorean,
  computeRiemannSum,
  computeUnitCircleState,
  computeVector2DMetrics,
  formatPrimeFactorization,
  gcd,
  getFactorPairs,
  isPrimeNumber,
  lcm,
  mapEarthHistoryToMeterStrip,
  runSpinnerTrials,
  simplifyFraction,
  solveLawOfCosinesTriangle,
  solveLinearSystem2x2,
} from './mathCourseSimulations';
import { evaluateMathInput } from './mathEquivalence';
import { MATH_COURSE_LESSONS, MATH_COURSE_MODULES } from '../data/mathCourse';
import { ALL_LESSONS, LESSONS_BY_ID } from '../data/lessons';

describe('mathCourseSimulations — pure deterministic math labs (M1–M8)', () => {
  it('computes gcd, lcm, and simplified fractions accurately', () => {
    assert.equal(gcd(12, 18), 6);
    assert.equal(lcm(4, 6), 12);
    assert.deepEqual(simplifyFraction(10, 12), { num: 5, den: 6 });
  });

  it('analyzes M1.2 fraction subdivision (1/2 + 1/3 = 5/6) cleanly', () => {
    const bad = analyzeFractionSubdivision(1, 2, 1, 3, 5);
    assert.equal(bad.firstExact, false);
    assert.equal(bad.secondExact, false);
    assert.equal(bad.bothAlign, false);

    const sixths = analyzeFractionSubdivision(1, 2, 1, 3, 6);
    assert.equal(sixths.bothAlign, true);
    assert.equal(sixths.firstParts, 3);
    assert.equal(sixths.secondParts, 2);
    assert.equal(sixths.totalParts, 5);
    assert.deepEqual(sixths.exactSum, { num: 5, den: 6 });
  });

  it('computes M1.3 fraction multiplication area grid (2/3 of 3/4 = 6/12 = 1/2) cleanly', () => {
    const grid = analyzeFractionMultiplyGrid(2, 3, 3, 4);
    assert.equal(grid.totalCells, 12);
    assert.equal(grid.colShadedCells, 9);
    assert.equal(grid.overlapCells, 6);
    assert.deepEqual(grid.simplified, { num: 1, den: 2 });
    assert.equal(grid.isAlreadySimplified, false);
    assert.equal(grid.percentOfWhole, 50);
    assert.equal(grid.smallerThanStart, true);

    const quarter = analyzeFractionMultiplyGrid(1, 2, 1, 2);
    assert.equal(quarter.totalCells, 4);
    assert.equal(quarter.overlapCells, 1);
    assert.deepEqual(quarter.simplified, { num: 1, den: 4 });
    assert.equal(quarter.isAlreadySimplified, true);
  });

  it('maximizes fixed-perimeter rectangle area at a square (M3.2)', () => {
    const skinny = computeFixedPerimeterRectangle(24, 1);
    const square = computeFixedPerimeterRectangle(24, 6);
    assert.equal(skinny.area, 11);
    assert.equal(square.area, 36);
    assert.equal(square.isSquare, true);
    assert.equal(square.maxArea, 36);
  });

  it('demonstrates mean shifts while median stays locked when dragging one outlier (M8.1)', () => {
    const base = computeDataSummary([10, 12, 14, 16, 18]);
    const skewed = computeDataSummary([10, 12, 14, 16, 48]);
    assert.equal(base.mean, 14);
    assert.equal(base.median, 14);
    assert.equal(skewed.mean, 20);
    assert.equal(skewed.median, 14);
  });

  it('simulates spinner trials reproducibly and converges toward theoretical probability (M8.5)', () => {
    const run = runSpinnerTrials(2, 8, 1000, 42);
    assert.equal(run.theoreticalProb, 0.25);
    assert.equal(run.trials, 1000);
    assert.ok(Math.abs(run.experimentalProb - 0.25) < 0.05);
  });

  it('maps 4.54 billion years of Earth history onto a 1-meter strip', () => {
    const dinos = mapEarthHistoryToMeterStrip(66);
    const humans = mapEarthHistoryToMeterStrip(0.3);
    assert.equal(dinos.yearsPerMm, 4_540_000);
    assert.equal(dinos.distinguishableFromPresentAt1Mm, true);
    assert.equal(humans.distinguishableFromPresentAt1Mm, false);
    assert.ok(1000 - humans.positionMm < 0.1);
  });

  it('computes factor pairs, primes, prime factorizations, single-row prime grid specs, and Pythagorean triples', () => {
    assert.deepEqual(getFactorPairs(12), [
      [1, 12],
      [2, 6],
      [3, 4],
    ]);
    assert.deepEqual(getFactorPairs(18), [
      [1, 18],
      [2, 9],
      [3, 6],
    ]);
    assert.deepEqual(getFactorPairs(19), [[1, 19]]);
    assert.deepEqual(getFactorPairs(31), [[1, 31]]);

    assert.equal(isPrimeNumber(29), true);
    assert.equal(isPrimeNumber(31), true);
    assert.equal(isPrimeNumber(18), false);
    assert.equal(isPrimeNumber(1), false);

    assert.equal(formatPrimeFactorization(18), '2 × 3²');
    assert.equal(formatPrimeFactorization(24), '2³ × 3');
    assert.equal(formatPrimeFactorization(19), '19');

    // Prime numbers 19 and 31 must stay strictly 1 row × p cols (never clamped to 18 cols)
    const spec19 = computeFactorRectangleGridSpec(1, 19);
    assert.equal(spec19.rows, 1);
    assert.equal(spec19.cols, 19);
    assert.equal(spec19.tileCount, 19);

    const spec31 = computeFactorRectangleGridSpec(1, 31);
    assert.equal(spec31.rows, 1);
    assert.equal(spec31.cols, 31);
    assert.equal(spec31.tileCount, 31);

    const tri = computePythagorean(3, 4);
    assert.equal(tri.c, 5);
    assert.equal(tri.a2 + tri.b2, tri.c2);
  });

  it('analyzes quadratic vertex form, discriminant, and real roots (M4.4–M4.6)', () => {
    const twoRoots = analyzeQuadraticVertexForm(1, 2, -4); // (x - 2)^2 - 4 = x^2 - 4x
    assert.equal(twoRoots.b, -4);
    assert.equal(twoRoots.c, 0);
    assert.equal(twoRoots.discriminant, 16);
    assert.deepEqual(twoRoots.realRoots, [0, 4]);

    const complexOnly = analyzeQuadraticVertexForm(1, 0, 1); // x^2 + 1
    assert.ok(complexOnly.discriminant < 0);
    assert.deepEqual(complexOnly.realRoots, []);
  });

  it('computes unit circle coordinates and Law of Cosines triangles (M6.3, M6.6)', () => {
    const q2 = computeUnitCircleState(120);
    assert.equal(q2.quadrant, 2);
    assert.equal(q2.cos, -0.5);
    assert.ok(Math.abs(q2.sin - Math.sqrt(3) / 2) < 1e-4);

    const oblique = solveLawOfCosinesTriangle(5, 8, 60);
    assert.equal(oblique.c, 7); // 25 + 64 - 80*(0.5) = 49 -> c = 7
  });

  it('converges Midpoint Riemann sums rapidly to exact definite integrals (M7.7–M7.8)', () => {
    const coarse = computeRiemannSum('quadratic', 0, 3, 3, 'midpoint');
    const fine = computeRiemannSum('quadratic', 0, 3, 60, 'midpoint');
    assert.equal(coarse.exactIntegral, 6);
    assert.ok(fine.absError < coarse.absError);
    assert.ok(fine.absError < 0.002);
  });

  it('computes 2D vector dot products, 2x2 matrix determinants, linear systems, and Bayes posteriors (M6.7, M8.4, M8.7)', () => {
    const ortho = computeVector2DMetrics(3, 4, -4, 3);
    assert.equal(ortho.dot, 0);
    assert.equal(ortho.angleDeg, 90);

    const mat = analyzeMatrix2x2(2, 1, 1, 3);
    assert.equal(mat.det, 5);
    assert.equal(mat.orientation, 'preserved');

    const sys = solveLinearSystem2x2(1, 1, 10, 2, -1, 5);
    assert.equal(sys.status, 'unique');
    assert.equal(sys.x, 5);
    assert.equal(sys.y, 5);

    const bayes = computeBayesPosterior(1, 95, 5, 1000);
    assert.equal(bayes.posteriorPct, 16.1);
  });

  it('clips linear equations strictly to XY plot bounds and chooses in-bounds rise/run triangles', () => {
    // y = 2x + 1 clipped to x in [-5, 5], y in [-6, 10]: crosses y=-6 at x=-3.5 and y=10 at x=4.5
    const seg = clipLinearSegmentToBounds(2, 1, -5, 5, -6, 10);
    assert.ok(seg);
    assert.equal(seg.x1, -3.5);
    assert.equal(seg.y1, -6);
    assert.equal(seg.x2, 4.5);
    assert.equal(seg.y2, 10);

    // Steep integer slope m = 3, b = 1 chooses clean run = 1, rise = 3 staying inside [-6, 10]
    const steep = computeLinearRiseRunStep(3, 1, 5, -6, 10);
    assert.equal(steep.run, 1);
    assert.equal(steep.rise, 3);
    assert.ok(steep.endY <= 10 && steep.startY >= -6);

    // Fractional slope m = 1.5, b = 1 uses run = 2, rise = 3 for clean integer rise
    const frac = computeLinearRiseRunStep(1.5, 1, 5, -6, 10);
    assert.equal(frac.run, 2);
    assert.equal(frac.rise, 3);
  });
});

describe('Mathematics M1–M8 Gold-Standard Curriculum Graph Integrity', () => {
  it('contains 9 balanced modules (5–8 lessons each, <= 8 cap) and 66 complete lessons registered in ALL_LESSONS (424 total)', () => {
    assert.equal(MATH_COURSE_MODULES.length, 9);
    assert.equal(MATH_COURSE_LESSONS.length, 66);
    for (const mod of MATH_COURSE_MODULES) {
      assert.ok(
        mod.lessons.length >= 5 && mod.lessons.length <= 8,
        `Subtopic ${mod.id} must have 5–8 lessons so 3D rooms never pan, got ${mod.lessons.length}`
      );
    }
    assert.equal(ALL_LESSONS.length, 424);

    const seenIds = new Set<string>();
    const seenCodes = new Set<string>();
    for (const lesson of MATH_COURSE_LESSONS) {
      assert.equal(seenIds.has(lesson.id), false, `Duplicate lesson id ${lesson.id}`);
      assert.equal(seenCodes.has(lesson.courseCode!), false, `Duplicate code ${lesson.courseCode}`);
      seenIds.add(lesson.id);
      seenCodes.add(lesson.courseCode!);
      assert.ok(LESSONS_BY_ID[lesson.id], `Missing ${lesson.id} in LESSONS_BY_ID`);
    }
  });

  it('forms a strict acyclic prerequisite DAG where every prerequisite precedes the lesson', () => {
    const indexById = new Map<string, number>();
    MATH_COURSE_LESSONS.forEach((l, i) => indexById.set(l.id, i));

    MATH_COURSE_LESSONS.forEach((lesson, idx) => {
      for (const prereqId of lesson.prerequisiteIds ?? []) {
        const prereqIdx = indexById.get(prereqId);
        assert.notEqual(
          prereqIdx,
          undefined,
          `${lesson.courseCode} references unknown prerequisite ${prereqId}`
        );
        assert.ok(
          prereqIdx! < idx,
          `${lesson.courseCode} prerequisite ${prereqId} must appear earlier in sequence`
        );
      }
    });
  });

  it('every Mathematics lesson includes complete metadata, interactive widget, workedExample, Deeper note, and verified mathInput answers', () => {
    for (const lesson of MATH_COURSE_LESSONS) {
      assert.ok(lesson.courseCode, `${lesson.id} missing courseCode`);
      assert.ok(lesson.centralQuestion && lesson.centralQuestion.length > 10);
      assert.ok(lesson.steps.some((s) => Boolean(s.widget)), `${lesson.courseCode} must have an interactive widget`);
      assert.ok(lesson.steps.some((s) => Boolean(s.workedExample)), `${lesson.courseCode} must have a workedExample`);
      assert.ok(lesson.steps.some((s) => Boolean(s.professorNote)), `${lesson.courseCode} must have a Deeper note`);
      assert.ok(
        lesson.steps.some((s) => Boolean(s.mathInput) || Boolean(s.quiz)),
        `${lesson.courseCode} must have interactive checks`
      );

      for (const step of lesson.steps) {
        if (step.mathInput) {
          assert.ok(step.mathInput.acceptedAnswers.length >= 1, `${lesson.id}:${step.id} missing acceptedAnswers`);
          const res = evaluateMathInput(step.mathInput.acceptedAnswers[0], step.mathInput);
          assert.equal(
            res.isCorrect,
            true,
            `${lesson.id}:${step.id} evaluateMathInput rejected primary acceptedAnswer "${step.mathInput.acceptedAnswers[0]}"`
          );
        }
      }
    }
  });
});
