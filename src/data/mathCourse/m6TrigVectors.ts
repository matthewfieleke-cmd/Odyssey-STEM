import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M6_TRIG_VECTORS_LESSONS: Lesson[] = [
  // M6.1
  buildMathCourseLesson({
    id: 'math-m6-1',
    courseCode: 'M6.1',
    unitId: 'math-m6',
    title: 'Right-Triangle Ratios: Sine, Cosine & Tangent',
    centralQuestion:
      'Why do every 30° right triangle on Earth—from a 3-cm paper cutout to a 3-km mountain slope—have the exact same side ratios, and how do sine, cosine, and tangent turn angles into lengths?',
    observableOutcome:
      'Define sin(θ), cos(θ), and tan(θ) via right-triangle similarity, derive exact ratios for 30°-60°-90° and 45°-45°-90° triangles, and solve indirect height problems.',
    interactionSummary:
      'Sweep first-quadrant angles (30°, 45°, 60°) in the Unit Circle Lab to read opposite, adjacent, and slope ratios visually.',
    prerequisiteIds: ['math-m5-7', 'math-m3-6'],
    prerequisites: ['Similar triangles & Pythagorean theorem'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Geometry & Trigonometry · Right-Triangle Trig Ratios',
    buildDiscover: {
      title: 'Inspect Opposite, Adjacent & Tangent Slope at 30°, 45°, and 60°',
      prompt:
        'Click the **`30°`**, **`45°`**, and **`60°`** presets in the Unit Circle Lab below! Because the radius hypotenuse equals `1`, the blue horizontal leg is **`cos(θ) = adj / hyp`**, the coral vertical leg is **`{{term:sine-cosine|sin(θ)}} = opp / hyp`**, and their ratio is **`tan(θ) = opp / adj`** (the line’s slope!).',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'unit-circle',
        initialAngleDeg: 30,
        promptHint: 'Notice at θ = 30° that sin(30°) = 0.500 exactly—half an equilateral triangle!',
      },
    },
    whyItWorks: {
      title: 'Trig Functions Are Just Similarity Lookup Ratios!',
      prompt:
        'By AA Similarity (`M3.6`), **every** right triangle with acute angle `θ` is a scaled copy of every other! Scaling all three sides by `k` cancels out of every side ratio (`k·opp / k·hyp = opp / hyp`), so those ratios depend **only on `θ`**: **`sin(θ) = Opp / Hyp`**, **`cos(θ) = Adj / Hyp`**, and **`tan(θ) = Opp / Adj = sin(θ) / cos(θ)`**. You never need a calculator for the two classic geometry triangles: slicing a `1–1–1` equilateral triangle in half gives **`30°–60°–90°`** with sides `1 : √3 : 2` (`sin 30° = 1/2`, `cos 30° = √3/2`), and slicing a `1×1` square diagonally gives **`45°–45°–90°`** with sides `1 : 1 : √2` (`sin 45° = cos 45° = √2/2`, `tan 45° = 1`)!',
      formulaReveal: {
        equation: 'sin(θ) = Opp / Hyp     |     cos(θ) = Adj / Hyp     |     tan(θ) = Opp / Adj = sin(θ) / cos(θ)',
        caption: 'Cofunction symmetry: because acute angles sum to 90°, sin(θ) = cos(90° − θ) always!',
      },
      workedExample: {
        title: 'Measuring a Redwood Tree Without Climbing It',
        problem: 'Standing 40 m horizontally from the base of a vertical redwood tree, your clinometer measures a 60° angle of elevation from eye level (1.6 m high) to the top. How tall is the tree?',
        steps: [
          {
            expression: 'tan(60°) = Δh / 40 m   ⇒   Δh = 40 · tan(60°) = 40√3 ≈ 69.28 m',
            explanation: 'We know the adjacent horizontal leg (40 m) and want the opposite vertical rise Δh, so tan(θ) = Opp / Adj fits directly.',
          },
          {
            expression: 'Total height H = 69.28 m + 1.60 m ≈ 70.88 m',
            explanation: 'Add the 1.60 m eye-level instrument height above the ground.',
          },
        ],
        takeaway: 'Pick the ratio that links the ONE side you know to the ONE side you want!',
      },
      goDeeper: {
        title: 'Origin of the Words "Sine", "Cosine" & Stellar Parallax',
        formula: 'crd(2θ) = 2 · sin(θ)     (Hipparchus & Aryabhata’s half-chord insight)',
        body: 'Indian astronomer Aryabhata (~499 CE) tabulated half-chords called jyā-ardha; translated into Arabic as jiba, medieval Latin translators misread the vowelless consonants jb as jaib ("bay" or "bosom/fold"), translating it into Latin sinus → English sine! Astronomers use the exact right-triangle tangent formula across Earth’s orbital baseline (1 AU) to measure the distances to nearby stars via stellar parallax.',
        dimensionalOrEngineeringNote:
          'Complementary check: sin(30°) = 0.5 equals cos(60°) = 0.5 because one acute angle’s opposite leg is the other acute angle’s adjacent leg!',
      },
    },
    yourTurn: {
      title: 'Solve a 30° Ramp Height',
      prompt:
        'A straight museum wheelchair ramp is **`18` meters long** along its sloped surface (the hypotenuse) and rises at a gentle angle of—for test geometry—suppose a **`30°` ski conveyer ramp** is `18` m along the slope. How many meters higher is the top than the bottom (`18 · sin 30°`)?',
      mathInput: {
        prompt: 'Compute the vertical rise for hypotenuse = 18 m and θ = 30°:',
        placeholder: 'e.g. 9',
        unitSuffix: 'm',
        acceptedAnswers: ['9'],
        misconceptions: [
          {
            match: '15.59',
            feedback: '18 · cos(30°) ≈ 15.59 m is the horizontal run along the ground; vertical rise is opposite 30°, using sin(30°) = 1/2!',
          },
          {
            match: '36',
            feedback: 'Hypotenuse (18 m) is ALWAYS the longest side of a right triangle! Multiply 18 × sin(30°) = 18 × 0.5.',
          },
        ],
        hint: 'sin(30°) = Opposite / Hypotenuse = 1/2, so Opposite = 18 × (1/2).',
        fallbackFeedback: 'Multiply hypotenuse 18 m by sin(30°) = 0.5.',
        successFeedback: 'Exact! In any 30°–60°–90° triangle, the leg opposite 30° is half the hypotenuse: 9 m.',
      },
    },
    applyIt: {
      title: 'Using Cofunction & Tangent Relationships',
      prompt:
        'Suppose `θ` is an acute angle in a right triangle with **`sin(θ) = 5 / 13`**, and the second acute angle is `(90° − θ)`.',
      quiz: {
        prompt: 'What are the exact values of cos(θ), tan(θ), and cos(90° − θ)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'cos(θ) = 12/13 (by 5² + 12² = 13²), tan(θ) = 5/12, and cos(90° − θ) = 5/13.',
            isCorrect: true,
            feedback: 'Spot on! Adj = √(13² − 5²) = 12 gives cos(θ) = 12/13 and tan(θ) = 5/12, while cos(90° − θ) = sin(θ) = 5/13.',
          },
          {
            id: 'b',
            label: 'cos(θ) = 8/13 (because 5 + 8 = 13), tan(θ) = 5/8, and cos(90° − θ) = 8/13.',
            isCorrect: false,
            feedback: 'Right-triangle legs satisfy a² + b² = c² (25 + 144 = 169 → adj = 12), never a + b = c!',
          },
          {
            id: 'c',
            label: 'cos(θ) = 12/13, tan(θ) = 12/5, and cos(90° − θ) = 12/13.',
            isCorrect: false,
            feedback: 'Check ratios: tan(θ) = Opp / Adj = 5/12 (not 12/5), and cos(90° − θ) uses the leg adjacent to (90° − θ), which is 5/13!',
          },
          {
            id: 'd',
            label: 'cos(θ) = 13/5 because cosine is the reciprocal of sine.',
            isCorrect: false,
            feedback: '13/5 > 1 is cosecant csc(θ)! Both sin(θ) and cos(θ) divide a leg by the longer hypotenuse, so both stay ≤ 1.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Inclined Planes & Gravity Components',
        bridgeTitle: 'Splitting Force Vectors Into mg·sin(θ) and mg·cos(θ)',
        explanation: 'Every ramp and projectile problem in physics resolves vectors into orthogonal legs using cos(θ) and sin(θ)!',
      },
    ],
  }),

  // M6.2
  buildMathCourseLesson({
    id: 'math-m6-2',
    courseCode: 'M6.2',
    unitId: 'math-m6',
    title: 'Radians: Measuring Angles by Arc Length',
    centralQuestion:
      'Dividing a circle into 360° was an ancient Babylonian calendar choice—what is the Universe’s own natural, unitless way to measure an angle, and why does calculus depend on it?',
    observableOutcome:
      'Define 1 radian as the angle subtending an arc equal to the radius (θ = s/r), convert fluently between degrees and radians, and compute arc length s = rθ and sector area A = ½r²θ.',
    interactionSummary:
      'Sweep angles in the Unit Circle Lab while comparing degree labels against exact π-radian arc lengths along the rim.',
    prerequisiteIds: ['math-m6-1'],
    prerequisites: ['Circle circumference 2πr & proportions'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Radian Measure, Arc Length & Sector Area',
    buildDiscover: {
      title: 'Watch Angle in Radians Match Arc Length on the Unit Circle!',
      prompt:
        'Sweep `θ` in the Unit Circle Lab below to **`90°` (`0.50π ≈ 1.571 rad`)**, **`180°` (`1.00π ≈ 3.142 rad`)**, and **`360°` (`2.00π ≈ 6.283 rad`)**! Because the circle has radius `r = 1`, the {{term:radian|radian}} readout literally measures the **walked arc distance** around the circle’s rim!',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'unit-circle',
        initialAngleDeg: 60,
        promptHint: 'At 60°, you have walked 1/6 of 2π = π/3 ≈ 1.047 radii along the rim!',
      },
    },
    whyItWorks: {
      title: 'θ = Arc / Radius Makes Circle Formulas Effortless!',
      prompt:
        'Wrap a string of length **`r`** (one radius) right along the curved rim of a circle of radius `r`: the central angle it spans is **`1` radian (`≈ 57.3°`)**! In general, **`θ (in radians) = s / r`**, a pure dimensionless ratio (meters ÷ meters). Since a full circle’s circumference is `2πr`, a full `360°` turn equals **`2πr / r = 2π` radians**, giving the golden bridge **`180° = π` radians**! Look how clean circle geometry becomes in radians: **Arc length `s = rθ`**, and **Sector area** (fraction `θ / 2π` of `πr²`) collapses to **`A = ½r²θ`**!',
      formulaReveal: {
        equation: 'π rad = 180°     |     Arc Length:  s = rθ     |     Sector Area:  A = ½r²θ   (θ in radians!)',
        caption: 'Key landmarks:  30° = π/6,   45° = π/4,   60° = π/3,   90° = π/2,   180° = π,   360° = 2π.',
      },
      workedExample: {
        title: 'Converting Angles & Finding Gear-Rim Travel',
        problem: '(a) Convert 135° to exact radians. (b) A robotic arm of radius r = 0.8 m rotates through θ = π/4 radians. Find the arc distance s traveled by its tip and the swept sector area A.',
        steps: [
          {
            expression: '(a) 135° × (π rad / 180°) = (135 / 180)π = 3π / 4 rad',
            explanation: 'Divide top and bottom by 45 (or notice 135° = 3 × 45° = 3 × π/4).',
          },
          {
            expression: '(b) s = rθ = 0.8 × (π/4) = 0.2π ≈ 0.628 m   |   A = ½(0.8)²(π/4) = 0.08π ≈ 0.251 m²',
            explanation: 'Because θ is already in radians, s = rθ and A = ½r²θ need zero 360° conversion factors!',
          },
        ],
        takeaway: 'Always convert degrees to radians BEFORE using s = rθ, A = ½r²θ, or any calculus derivative!',
      },
      goDeeper: {
        title: 'Why Calculus Breaks Unless Angles Are Measured in Radians!',
        formula: 'In radians:  lim_{θ→0} sin(θ)/θ = 1   ⇒   d/dθ [sin(θ)] = cos(θ)',
        body: 'Why do every university calculus textbook and programming language (`Math.sin(x)` in JS/Python/C++) default to radians? On a unit circle, for a tiny angle θ in radians, the vertical sine leg sin(θ) and the curved arc θ have virtually identical length, so sin(θ)/θ → 1 and the derivative of sin(θ) is cleanly cos(θ)! If you measured θ in degrees instead, every derivative would drag an ugly factor of π/180 ≈ 0.01745: d/dθ° [sin(θ°)] = (π/180)·cos(θ°)!',
        dimensionalOrEngineeringNote:
          'Rotational physics: Angular velocity ω in rad/s links directly to linear rim speed v = rω and centripetal acceleration a_c = rω²!',
      },
    },
    yourTurn: {
      title: 'Compute Arc Length Using Radians',
      prompt:
        'A pendulum of length **`r = 3` meters** swings through an angle of **`60°`** (`π/3` radians). What exact arc distance `s` (in meters) does the pendulum bob travel? (Enter `pi` or a decimal like `3.142`.)',
      mathInput: {
        prompt: 'Compute s = rθ for r = 3 m and θ = 60° = π/3 rad:',
        placeholder: 'e.g. pi or 3.142',
        unitSuffix: 'm',
        tolerance: 0.01,
        acceptedAnswers: ['pi', '3.14159', '3.142'],
        misconceptions: [
          {
            match: '180',
            feedback: '180 comes from multiplying 3 × 60° without converting 60° to radians first! Convert 60° = π/3 rad, then multiply 3 × (π/3).',
          },
          {
            match: '2*pi',
            feedback: '2π is at θ = 120° (2π/3 rad); for 60° = π/3 rad, 3 × (π/3) simplifies to 1π!',
          },
        ],
        hint: 'Convert 60° = π/3 radians first, then compute s = 3 × (π/3).',
        fallbackFeedback: 'Use 60° = π/3 rad in s = rθ = 3 × (π/3).',
        successFeedback: 'Clean! 60° = π/3 rad, so s = 3 × (π/3) = π ≈ 3.142 meters.',
        keypad: ['pi', '*', '/'],
      },
    },
    applyIt: {
      title: 'Translating RadianMultiples Back to Circle Geometry',
      prompt:
        'A wheel rotates counterclockwise through **`θ = 5π / 6` radians** starting from the positive x-axis.',
      quiz: {
        prompt: 'What degree angle and quadrant correspond to θ = 5π / 6 radians?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '150° in Quadrant II (30° short of a 180° = π half-turn).',
            isCorrect: true,
            feedback: 'Spot on! Since π/6 = 30°, 5π/6 = 5 × 30° = 150°, sitting 30° above the negative x-axis in Quadrant II.',
          },
          {
            id: 'b',
            label: '300° in Quadrant IV, from multiplying 5/6 by a full 360° circle.',
            isCorrect: false,
            feedback: 'Remember π radians is 180° (a half-turn), not 360°! 5/6 of 360° would be 5/6 × 2π = 5π/3 rad.',
          },
          {
            id: 'c',
            label: '75° in Quadrant I, from multiplying 5/6 by 90°.',
            isCorrect: false,
            feedback: '90° is π/2 radians; since 5/6 > 1/2, 5π/6 has already passed 90° into Quadrant II!',
          },
          {
            id: 'd',
            label: '210° in Quadrant III (30° past 180°).',
            isCorrect: false,
            feedback: '210° is 30° PAST π, which is π + π/6 = 7π/6 radians; 5π/6 is π − π/6 = 150°.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Angular Velocity ω & Orbital Motion',
        bridgeTitle: 'Radians Link Spin Rate Directly to Linear Speed',
        explanation: 'In physics, v = rω holds without conversion constants solely because ω is measured in radians per second.',
      },
    ],
  }),

  // M6.3
  buildMathCourseLesson({
    id: 'math-m6-3',
    courseCode: 'M6.3',
    unitId: 'math-m6',
    title: 'The Unit Circle Across All Four Quadrants',
    centralQuestion:
      'Right triangles stop at 90°—so how can sin(θ) and cos(θ) make sense for 135°, 270°, −45°, or 1,000° of continuous rotation?',
    observableOutcome:
      'Define (cos θ, sin θ) as the exact coordinates of a point on the unit circle x² + y² = 1 for any real angle θ, using quadrant signs and reference angles.',
    interactionSummary:
      'Sweep θ from 0° to 360° across all four quadrants in the Unit Circle Lab to track signed coordinates (cos θ, sin θ).',
    prerequisiteIds: ['math-m6-2'],
    prerequisites: ['Right-triangle trig & radian measure'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Unit Circle Definition & Reference Angles',
    buildDiscover: {
      title: 'Sweep Through All Four Quadrants on x² + y² = 1',
      prompt:
        'Drag the angle slider from `0°` all the way to `360°` (or tap `135°` and `240°`) in the {{term:unit-circle|Unit Circle}} Lab! Watch how **`cos(θ)` IS the x-coordinate** (positive right, negative left) and **`sin(θ)` IS the y-coordinate** (positive up, negative down) for *every* angle!',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'unit-circle',
        initialAngleDeg: 135,
        promptHint: 'Compare 45° (+0.707, +0.707) vs. 135° (−0.707, +0.707): identical 45° reference triangle, flipped x-sign!',
      },
    },
    whyItWorks: {
      title: 'One Master Definition: P(θ) = (cos θ, sin θ) on x² + y² = 1!',
      prompt:
        'Start at `(1, 0)` on the circle **`x² + y² = 1`** and rotate counterclockwise by any angle `θ` (`−∞ < θ < ∞`): we *define* the landing point’s coordinates to be **`(cos θ, sin θ)`**! In Quadrant I (`0 < θ < π/2`), that agrees 100% with right-triangle `Adj/1` and `Opp/1`—and now it extends seamlessly to **every real number `θ`**! To evaluate any angle without memorizing 16 separate numbers, use two quick steps: **(1) Reference Angle `α`** (acute angle to the nearest **horizontal x-axis**) gives the magnitude (`π/6 → 1/2, √3/2`; `π/4 → √2/2`), and **(2) Quadrant Position** gives the `(x, y)` signs: **QI `(+, +)`**, **QII `(−, +)`**, **QIII `(−, −)`**, **QIV `(+, −)`**!',
      formulaReveal: {
        equation: 'P(θ) = (cos θ, sin θ)     |     cos(−θ) = cos(θ)  (even)     |     sin(−θ) = −sin(θ)  (odd)',
        caption: 'Periodicity: adding a full turn 2π lands on the exact same spot, so cos(θ + 2πk) = cos(θ) and sin(θ + 2πk) = sin(θ).',
      },
      workedExample: {
        title: 'Exact Coordinates via Reference Angle & Quadrant Sign',
        problem: 'Find the exact values of cos(7π/6), sin(7π/6), and tan(7π/6) without a calculator.',
        steps: [
          {
            expression: '7π/6 = π + π/6   ⇒   Quadrant III (both x < 0 and y < 0),  reference angle α = π/6 (30°)',
            explanation: '7π/6 goes π/6 past the negative x-axis (π) downward into Quadrant III.',
          },
          {
            expression: 'cos(7π/6) = −cos(π/6) = −√3/2,   sin(7π/6) = −sin(π/6) = −1/2,   tan(7π/6) = (−1/2)/(−√3/2) = +1/√3',
            explanation: 'Attach Quadrant III minus signs to both coordinates; dividing two negatives makes tangent positive!',
          },
        ],
        takeaway: 'Know just 3 acute angles (30°, 45°, 60°) + 4 axis points, and quadrant symmetry hands you the entire circle!',
      },
      goDeeper: {
        title: 'Uniform Circular Motion & Even/Odd Symmetry',
        formula: 'r(t) = (R·cos(ωt),  R·sin(ωt))     ⇒     v(t) = (−Rω·sin(ωt),  Rω·cos(ωt))',
        body: 'Defining cos(θ) and sin(θ) on the unit circle unlocks every rotating and oscillating system in physics and engineering! Clockwise rotation by −θ reflects P(θ) vertically across the x-axis from (x, y) to (x, −y), proving instantly why cosine is an EVEN function [cos(−θ) = cos(θ)] while sine is an ODD function [sin(−θ) = −sin(θ)].',
        dimensionalOrEngineeringNote:
          'Vertical asymptotes of tan(θ) = sin(θ)/cos(θ) occur wherever x = cos(θ) = 0—namely at the top and bottom poles θ = π/2 + kπ!',
      },
    },
    yourTurn: {
      title: 'Evaluate Exact Unit-Circle Sine in Quadrant IV',
      prompt:
        'Find the exact value of **`sin(330°)`** (equivalently `sin(11π/6)`), using its acute reference angle to the positive x-axis and its Quadrant IV y-sign.',
      mathInput: {
        prompt: 'Enter the exact value of sin(330°):',
        placeholder: 'e.g. -0.5 or -1/2',
        acceptedAnswers: ['-0.5', '-1/2'],
        misconceptions: [
          {
            match: '0.5',
            feedback: '0.5 is the magnitude sin(30°), and 330° lies 30° BELOW the positive x-axis in Quadrant IV where y = sin(θ) is negative!',
          },
          {
            match: '-0.866',
            feedback: '−√3/2 ≈ −0.866 would be −cos(30°); at 330° (30° below the x-axis), x = cos(330°) = +√3/2 and y = sin(330°) = −1/2!',
          },
        ],
        hint: '330° is 30° below 360° (Quadrant IV: x > 0, y < 0), so sin(330°) = −sin(30°).',
        fallbackFeedback: 'Find reference angle 360° − 330° = 30°, evaluate sin(30°) = 1/2, and apply Quadrant IV’s negative y-sign.',
        successFeedback: 'Exact! Reference angle 30° in Quadrant IV gives y = sin(330°) = −1/2.',
        keypad: ['-', '/'],
      },
    },
    applyIt: {
      title: 'Locating an Angle From Parameter Signs Alone',
      prompt:
        'Suppose an angle `θ` satisfies **`sin(θ) < 0`** AND **`tan(θ) > 0`**. Think carefully about the coordinates `(x, y) = (cos θ, sin θ)` and `tan θ = y / x`!',
      quiz: {
        prompt: 'In which quadrant MUST the terminal ray of θ lie if sin(θ) < 0 and tan(θ) > 0?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Quadrant III, because y = sin(θ) < 0 requires y / x = tan(θ) > 0 to also have x = cos(θ) < 0.',
            isCorrect: true,
            feedback: 'Crystal-clear coordinate logic! Negative y divided by negative x produces a positive slope tan(θ) > 0, pinning θ in Quadrant III.',
          },
          {
            id: 'b',
            label: 'Quadrant IV, where y = sin(θ) < 0 and x = cos(θ) > 0.',
            isCorrect: false,
            feedback: 'In Quadrant IV, negative y divided by positive x makes tan(θ) = y/x NEGATIVE, violating tan(θ) > 0!',
          },
          {
            id: 'c',
            label: 'Quadrant I, because tangent is positive in Quadrant I.',
            isCorrect: false,
            feedback: 'Tangent is positive in QI, and y = sin(θ) is ALSO positive there—violating sin(θ) < 0!',
          },
          {
            id: 'd',
            label: 'Quadrant II, where x < 0 and y > 0.',
            isCorrect: false,
            feedback: 'In Quadrant II, sin(θ) > 0 and tan(θ) < 0—the exact opposite of both given conditions!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Rotating Phasors in AC Power Grids',
        bridgeTitle: 'Every 60 Hz Power Outlet Spins Around the Unit Circle',
        explanation: 'Three-phase AC generators space three coils 120° (2π/3 rad) apart around a spinning magnetic rotor.',
      },
    ],
  }),

  // M6.4
  buildMathCourseLesson({
    id: 'math-m6-4',
    courseCode: 'M6.4',
    unitId: 'math-m6',
    title: 'Sine & Cosine Waves: Amplitude, Period & Phase Shift',
    centralQuestion:
      'How does unrolling a spinning circle over time create every musical note, ocean tide, and radio wave—and how do A, ω, and φ sculpt the wave?',
    observableOutcome:
      'Connect circular rotation to sinusoidal graphs y = A·sin(ωx + φ) + D, computing amplitude |A|, period T = 2π/ω, frequency, and phase shift.',
    interactionSummary:
      'Adjust amplitude A, angular frequency ω, and phase shift φ in the Sinusoidal Wave Lab while comparing against pure sin(x).',
    prerequisiteIds: ['math-m6-3'],
    prerequisites: ['Unit circle & function transformations'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Sinusoidal Modeling y = A sin(ωt + φ) + D',
    buildDiscover: {
      title: 'Sculpt Amplitude, Frequency & Phase in Real Time',
      prompt:
        'Drag **Amplitude `A`**, **Angular Frequency `ω`**, and **Phase `φ`** in the Wave Lab below while comparing against the dashed reference `sin(x)`! Watch how doubling `ω` from `1` to `2` packs **twice as many cycles** into `[0, 2π]`, halving the period `T = 2π / ω`!',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'wave-lab',
        initialAmplitude: 1.5,
        initialFrequency: 2,
        initialPhaseDeg: 0,
        promptHint: 'Slide φ to +90° and notice sin(x + 90°) lines up Peak-for-Peak with cos(x)!',
      },
    },
    whyItWorks: {
      title: 'Four Parameters Control Every Pure Wave in Nature',
      prompt:
        'Plot the unit circle’s vertical height `sin(θ)` as `θ = ωt` advances in time, and a spinning wheel unrolls into a smooth **sinusoidal wave**: **`y(t) = A · sin(ωt + φ) + D`**! Every parameter has a direct physical meaning: **(1) Midline `D`** is the equilibrium center `(y_max + y_min)/2`; **(2) Amplitude `|A|`** is the half-swing from midline to peak `(y_max − y_min)/2`; **(3) Angular frequency `ω`** sets how fast phase advances, completing one full `2π` cycle in **Period `T = 2π / ω`** (or ordinary frequency `f = 1/T = ω / 2π` cycles/sec); **(4) Phase `φ`** shifts the starting point horizontally (note `cos(t) = sin(t + π/2)`—cosine is just sine shifted `90°` earlier!).',
      formulaReveal: {
        equation: 'y(t) = A·sin(ωt + φ) + D     ⇒     Amplitude = |A|,     Period  T = 2π / ω,     Midline = D',
        caption: 'Given desired period T, solve for ω immediately via ω = 2π / T!',
      },
      workedExample: {
        title: 'Modeling Ocean Tides in the Bay of Fundy',
        problem: 'Water depth at a pier oscillates smoothly between a low tide of 2 m and a high tide of 14 m, completing one full tide cycle every 12 hours (starting at midline rising at t = 0). Write d(t).',
        steps: [
          {
            expression: 'Midline D = (14 + 2)/2 = 8 m     |     Amplitude A = (14 − 2)/2 = 6 m',
            explanation: 'Average max and min for the midline (8 m); take half the 12 m peak-to-trough range for amplitude (6 m).',
          },
          {
            expression: 'T = 12 hr  ⇒  ω = 2π / 12 = π / 6 rad/hr   ⇒   d(t) = 6·sin((π/6)t) + 8',
            explanation: 'Check: at t = 0, d = 8 m; at t = 3 hr, sin(π/2) = 1 gives high tide 14 m; at t = 9 hr, low tide 2 m!',
          },
        ],
        takeaway: 'Never confuse total peak-to-trough height (2A = 12 m) with amplitude (A = 6 m from midline to peak)!',
      },
      goDeeper: {
        title: 'Joseph Fourier’s Astonishing Theorem: Every Signal Is a Sum of Sine Waves!',
        formula: 'f(t) = a₀ + ∑_{n=1}^∞ [ aₙ cos(nω₀t) + bₙ sin(nω₀t) ]',
        body: 'In 1807, Joseph Fourier stunned the French Academy by claiming that ANY periodic waveform—a violin’s rich timbre, a digital square wave, an EKG heartbeat, or human speech—can be built by adding pure sine and cosine harmonics of frequencies ω₀, 2ω₀, 3ω₀, …! MP3 audio, JPEG image compression, Wi-Fi OFDM radio, and MRI medical scanners all work by decomposing complex signals into pure sinusoidal building blocks.',
        dimensionalOrEngineeringNote:
          'Audio perception: Amplitude A controls loudness, frequency f = ω/(2π) controls musical pitch (A4 = 440 Hz), and harmonic weights shape instrument timbre!',
      },
    },
    yourTurn: {
      title: 'Extract Wave Period From Angular Frequency',
      prompt:
        'A vibrating tuning-fork spring follows **`y(t) = 4 · cos(0.5π · t)`**, where `t` is measured in milliseconds. What is the wave’s **period `T`** (in milliseconds) for one complete oscillation?',
      mathInput: {
        prompt: 'Compute period T = 2π / ω for ω = 0.5π:',
        placeholder: 'e.g. 4',
        unitSuffix: 'ms',
        acceptedAnswers: ['4'],
        misconceptions: [
          {
            match: '0.5',
            feedback: '0.5π is ω; substitute ω = 0.5π into T = 2π / ω so the π factors cancel cleanly!',
          },
          {
            match: '8',
            feedback: '4 is the amplitude A (vertical height), which does not affect horizontal period T = 2π / (0.5π) = 4 ms!',
          },
        ],
        hint: 'Here ω = 0.5π, so T = 2π / (0.5π). Notice π cancels!',
        fallbackFeedback: 'Divide 2π by ω = 0.5π.',
        successFeedback: 'Exact! T = 2π / (0.5π) = 4 ms—check that at t = 4, 0.5π(4) = 2π completes one full cycle.',
      },
    },
    applyIt: {
      title: 'Reading Amplitude & Midline From Real Measurements',
      prompt:
        'A Ferris wheel cabin’s height above the ground varies sinusoidally from a minimum boarding height of **`3` meters** up to a top height of **`43` meters**.',
      quiz: {
        prompt: 'What are the midline D and amplitude A of the cabin’s height function h(t)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Midline D = 23 m (axle height) and amplitude A = 20 m (wheel radius).',
            isCorrect: true,
            feedback: 'Spot on! Midline = (43 + 3)/2 = 23 m (the hub axle), and amplitude = (43 − 3)/2 = 20 m (the wheel’s physical radius!).',
          },
          {
            id: 'b',
            label: 'Midline D = 20 m and amplitude A = 40 m (the full wheel diameter).',
            isCorrect: false,
            feedback: '40 m is the peak-to-trough diameter (2A); amplitude A measures half that swing (radius = 20 m), centered at 3 + 20 = 23 m!',
          },
          {
            id: 'c',
            label: 'Midline D = 3 m and amplitude A = 43 m.',
            isCorrect: false,
            feedback: 'If D = 3 and A = 43, the cabin would plunge to 3 − 43 = −40 m underground!',
          },
          {
            id: 'd',
            label: 'Midline D = 21.5 m and amplitude A = 21.5 m, ignoring the 3 m boarding platform.',
            isCorrect: false,
            feedback: 'Always include the 3 m minimum height: (43 + 3)/2 = 23 m midline and (43 − 3)/2 = 20 m amplitude.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Simple Harmonic Motion & Traveling Waves',
        bridgeTitle: 'Springs, Sound & Light Speak Pure Sinusoids',
        explanation: 'Every harmonic oscillator x(t) = A·cos(ωt + φ) uses the exact amplitude, angular frequency, and phase parameters you just tuned.',
      },
    ],
  }),

  // M6.5
  buildMathCourseLesson({
    id: 'math-m6-5',
    courseCode: 'M6.5',
    unitId: 'math-m6',
    title: 'Pythagorean & Angle-Addition Identities',
    centralQuestion:
      'Why does cos²(θ) + sin²(θ) equal 1 for every angle in the universe—and how do angle-addition formulas unlock exact trig values and wave interference?',
    observableOutcome:
      'Prove cos²(θ) + sin²(θ) = 1 from the unit circle, apply cos(α ± β) and sin(α ± β), and derive double-angle and power-reduction identities for calculus.',
    interactionSummary:
      'Sweep θ around the Unit Circle Lab while verifying cos²(θ) + sin²(θ) = 1.000 at every single angle.',
    prerequisiteIds: ['math-m6-4'],
    prerequisites: ['Unit circle coordinates (cos θ, sin θ)'],
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'Precalculus & Calculus Prep · Trigonometric Identities',
    buildDiscover: {
      title: 'Test cos²(θ) + sin²(θ) = 1 at Every Angle Around the Circle',
      prompt:
        'Drag `θ` anywhere from `0°` to `360°` in the Unit Circle Lab below and watch the bottom-right **`cos² + sin²`** readout! Even as `cos(θ)` and `sin(θ)` grow, shrink, and flip signs, the sum of their squares stays **locked at `1.000`** because every point sits on `x² + y² = 1`!',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'unit-circle',
        initialAngleDeg: 53,
        promptHint: 'At θ ≈ 53.13° (the 3-4-5 right triangle!): cos θ ≈ 0.600, sin θ ≈ 0.800, and 0.36 + 0.64 = 1.000!',
      },
    },
    whyItWorks: {
      title: 'Three Master Identities Generate Every Formula You Need',
      prompt:
        'Instead of memorizing 20 disconnected trig formulas, build all of them from **three geometric pillars**: **(1) Pythagorean Identity**: because `(cos θ, sin θ)` lies on `x² + y² = 1`, **`cos²(θ) + sin²(θ) = 1`** (dividing by `cos²θ` immediately gives `1 + tan²θ = sec²θ`!); **(2) Angle Addition** (rotating a vector by `α` then `β`): **`cos(α + β) = cos α cos β − sin α sin β`** and **`sin(α + β) = sin α cos β + cos α sin β`** (notice `sin(α + β) ≠ sin α + sin β`!); **(3) Double-Angle** (just set `β = α`!): **`sin(2α) = 2 sin α cos α`** and **`cos(2α) = cos²α − sin²α = 2cos²α − 1 = 1 − 2sin²α`**!',
      formulaReveal: {
        equation: 'cos²θ + sin²θ = 1   |   sin(α + β) = sin α cos β + cos α sin β   |   cos(2θ) = cos²θ − sin²θ',
        caption: 'Solving cos(2θ) = 1 − 2sin²θ gives sin²θ = ½(1 − cos 2θ)—essential for integrating waves in calculus!',
      },
      workedExample: {
        title: 'Exact Value of sin(75°) & Simplifying Rational Trig Expressions',
        problem: '(a) Find the exact value of sin(75°) by splitting 75° = 45° + 30°. (b) Simplify (1 − cos²θ) / sin(θ) for sin(θ) ≠ 0.',
        steps: [
          {
            expression: '(a) sin(45° + 30°) = sin 45° cos 30° + cos 45° sin 30° = (√2/2)(√3/2) + (√2/2)(1/2) = (√6 + √2) / 4',
            explanation: 'Split 75° into familiar unit-circle angles 45° + 30° and apply sin(α + β) ≈ 0.9659.',
          },
          {
            expression: '(b) (1 − cos²θ) / sin(θ) = sin²(θ) / sin(θ) = sin(θ)',
            explanation: 'Rearranging cos²θ + sin²θ = 1 gives 1 − cos²θ = sin²θ, canceling one factor of sin(θ)!',
          },
        ],
        takeaway: 'Whenever you see 1 − cos²θ or 1 − sin²θ in algebra or calculus, trade it immediately via cos²θ + sin²θ = 1!',
      },
      goDeeper: {
        title: 'Euler’s Formula Proves Angle-Addition in Two Lines of Algebra!',
        formula: 'e^{i(α+β)} = e^{iα} · e^{iβ} = (cos α + i sin α)(cos β + i sin β)',
        body: 'In 1st-year university math, you never have to worry about forgetting the minus sign in cos(α + β)! Multiply (cos α + i sin α)(cos β + i sin β) = (cos α cos β − sin α sin β) + i(sin α cos β + cos α sin β) using i² = −1: matching the real and imaginary parts against cos(α + β) + i sin(α + β) hands you BOTH angle-addition identities simultaneously!',
        dimensionalOrEngineeringNote:
          'Radio & Acoustic Beats: Adding two close frequencies cos(ω₁t) + cos(ω₂t) = 2·cos(½(ω₁−ω₂)t)·cos(½(ω₁+ω₂)t) creates audible guitar-tuning beats and AM radio modulation!',
      },
    },
    yourTurn: {
      title: 'Apply the Double-Angle Formula sin(2θ) = 2 sin(θ) cos(θ)',
      prompt:
        'Suppose `θ` is a Quadrant I angle with **`sin(θ) = 3/5`** and **`cos(θ) = 4/5`**. Compute the exact value of **`sin(2θ)`** (enter a fraction or decimal).',
      mathInput: {
        prompt: 'Evaluate sin(2θ) = 2 · sin(θ) · cos(θ):',
        placeholder: 'e.g. 24/25 or 0.96',
        acceptedAnswers: ['24/25', '0.96'],
        misconceptions: [
          {
            match: '6/5',
            feedback: '6/5 = 1.2 exceeds 1—no real sine can ever exceed 1! Remember sin(2θ) = 2·sin(θ)·cos(θ), NOT 2·sin(θ)!',
          },
          {
            match: '12/25',
            feedback: '12/25 is sin(θ)·cos(θ); multiply by the leading factor 2 in sin(2θ) = 2·sin(θ)·cos(θ)!',
          },
        ],
        hint: 'Multiply 2 × (3/5) × (4/5).',
        fallbackFeedback: 'Substitute sin(θ) = 3/5 and cos(θ) = 4/5 into 2 · sin(θ) · cos(θ).',
        successFeedback: 'Exact! sin(2θ) = 2(3/5)(4/5) = 24/25 = 0.96—safely ≤ 1, unlike the false linear trap 2(3/5) = 6/5!',
        keypad: ['/'],
      },
    },
    applyIt: {
      title: 'Power Reduction & Double-Angle Cosine',
      prompt:
        'Using the exact same angle where `sin(θ) = 3/5` and `cos(θ) = 4/5`, what happens to **`cos(2θ)`** when `θ ≈ 53.1°` doubles into Quadrant II (`2θ ≈ 106.2°`)?',
      quiz: {
        prompt: 'What is the exact value of cos(2θ) when cos(θ) = 4/5 and sin(θ) = 3/5?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '7/25, wait—let’s check: cos²(θ) − sin²(θ) = (4/5)² − (3/5)² = 16/25 − 9/25 = +7/25 (since θ ≈ 36.9°, 2θ ≈ 73.7° stays in QI!).',
            isCorrect: true,
            feedback: 'Sharp check! Since sin(θ) = 3/5 < 4/5 = cos(θ), θ ≈ 36.87° < 45°, so 2θ ≈ 73.74° stays in Quadrant I with cos(2θ) = 16/25 − 9/25 = +7/25!',
          },
          {
            id: 'b',
            label: '8/5, from multiplying 2 × cos(θ) = 2 × 4/5.',
            isCorrect: false,
            feedback: '8/5 = 1.6 > 1 is impossible for cosine! Cosine is nonlinear: cos(2θ) = cos²θ − sin²θ, never 2·cos(θ).',
          },
          {
            id: 'c',
            label: '1, because (4/5)² + (3/5)² = 16/25 + 9/25 = 1.',
            isCorrect: false,
            feedback: 'cos²θ + sin²θ = 1 is the Pythagorean identity; double-angle cosine SUBTRACTS: cos²θ − sin²θ = 7/25!',
          },
          {
            id: 'd',
            label: '−7/25, reversing the subtraction order into sin²(θ) − cos²(θ).',
            isCorrect: false,
            feedback: 'Watch the order in cos(2θ) = cos²θ − sin²θ = 16/25 − 9/25 = +7/25.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'AC Instantaneous Power p(t) = V·I·cos²(ωt)',
        bridgeTitle: 'Power-Reduction Identities Explain RMS AC Power',
        explanation: 'Rewriting cos²(ωt) = ½(1 + cos 2ωt) shows immediately why average AC power is exactly ½ V_peak I_peak!',
      },
    ],
  }),

  // M6.6
  buildMathCourseLesson({
    id: 'math-m6-6',
    courseCode: 'M6.6',
    unitId: 'math-m6',
    title: 'General Triangles: Law of Sines & Law of Cosines',
    centralQuestion:
      'Most real-world surveying, GPS, and robotics triangles do NOT contain a 90° corner—how do we generalize SOH-CAH-TOA and the Pythagorean theorem to EVERY triangle?',
    observableOutcome:
      'Apply the Law of Cosines c² = a² + b² − 2ab cos(C) (SAS/SSS) and the Law of Sines sin(A)/a = sin(B)/b = sin(C)/c (ASA/AAS) to oblique triangles.',
    interactionSummary:
      'Vary sides a, b and included angle C from acute (<90°) through 90° to obtuse (>90°) in the Law of Cosines & Sines Explorer.',
    prerequisiteIds: ['math-m6-5'],
    prerequisites: ['Pythagorean theorem & unit-circle trig'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Trigonometry · Law of Sines & Law of Cosines',
    buildDiscover: {
      title: 'Morph Pythagoras Continuously Across Acute, 90°, and Obtuse Angles!',
      prompt:
        'In the Triangle Laws Lab below (`a = 6, b = 8`), slide included angle `C` across **`60°`**, **`90°`**, and **`120°`**! Notice at **`C = 90°`** that `cos(90°) = 0`, giving the classic `6-8-10` right triangle (`c = 10`). For `C < 90°`, `c` shrinks below `10`; for `C > 90°`, `cos(C) < 0` makes `−2ab cos(C)` **positive**, stretching `c` past `10`!',
      widget: {
        type: 'math-trig-unit-circle',
        mode: 'triangle-laws',
        initialSideA: 6,
        initialSideB: 8,
        initialAngleDeg: 60,
        promptHint: 'Check the bottom-right sin(A)/a = sin(B)/b = sin(C)/c readout—all three ratios match to 3 decimals!',
      },
    },
    whyItWorks: {
      title: 'Drop One Altitude Inside Any Triangle to Prove Both Laws!',
      prompt:
        'Draw *any* triangle with sides `a, b, c` opposite angles `A, B, C` and drop an internal altitude `h` from vertex `C`: **(1) Law of Sines**: From the left sub-triangle `h = b·sin(A)` and from the right `h = a·sin(B)`, so `b·sin(A) = a·sin(B)` ⇒ **`sin(A)/a = sin(B)/b = sin(C)/c`** (use when you know an opposite angle-side pair: **ASA / AAS**); **(2) Law of Cosines**: Applying Pythagoras to the right sub-triangle with horizontal base `(b − a·cos C)` and height `a·sin C` gives `c² = (a·sin C)² + (b − a·cos C)² = a²(sin²C + cos²C) + b² − 2ab·cos C` ⇒ **`c² = a² + b² − 2ab·cos(C)`** (use for **SAS** or **SSS**)!',
      formulaReveal: {
        equation: 'Law of Cosines:  c² = a² + b² − 2ab·cos(C)     |     Law of Sines:  sin(A)/a = sin(B)/b = sin(C)/c',
        caption: 'Pythagoras is simply the C = 90° special case of the Law of Cosines where cos(90°) = 0!',
      },
      workedExample: {
        title: 'Tunneling Straight Through a Mountain (SAS Triangulation)',
        problem: 'From a survey stake P outside a mountain, tunnel portal A is a = 5 km away, portal B is b = 8 km away, and angle ∠APB = 60°. How long is the straight tunnel c = AB?',
        steps: [
          {
            expression: 'c² = 5² + 8² − 2(5)(8)·cos(60°) = 25 + 64 − 80(0.5)',
            explanation: 'We know two sides and the included angle (SAS), so apply the Law of Cosines with cos(60°) = 1/2.',
          },
          {
            expression: 'c² = 89 − 40 = 49   ⇒   c = √49 = 7 km',
            explanation: 'Notice (5, 7, 8) with a 60° angle forms an exact integer—"Eisenstein"—triangle!',
          },
        ],
        takeaway: 'SAS or SSS → Law of Cosines; ASA or AAS (known opposite pair) → Law of Sines!',
      },
      goDeeper: {
        title: 'Robotic Inverse Kinematics & Triangulation of Earth’s Meridian',
        formula: 'cos(C) = (a² + b² − c²) / (2ab)     (SSS Joint-Angle Formula in Robotics)',
        body: 'How does a 2-link surgical robot arm with upper-arm length a and forearm length b figure out what elbow angle C reaches a target at distance c from the shoulder? It solves the Law of Cosines backwards for cos(C)! Historically, Jean Delambre and Pierre Méchain triangulated hundreds of oblique triangles from Dunkirk to Barcelona in the 1790s using the Law of Sines to define the original metric meter.',
        dimensionalOrEngineeringNote:
          'SSA Ambiguous Case caution: Because sin(180° − θ) = sin(θ), solving sin(B) = k via Law of Sines can yield BOTH an acute angle θ and an obtuse supplement 180° − θ!',
      },
    },
    yourTurn: {
      title: 'Apply the Law of Cosines With an Obtuse 120° Angle',
      prompt:
        'Two hiking trails leave a cabin at an obtuse angle of **`C = 120°`** (`cos 120° = −0.5`). Hiker A walks **`a = 3` km** and Hiker B walks **`b = 5` km**. How many kilometers apart (`c`) are the two hikers?',
      mathInput: {
        prompt: 'Compute c from c² = 3² + 5² − 2(3)(5)·cos(120°):',
        placeholder: 'e.g. 7',
        unitSuffix: 'km',
        acceptedAnswers: ['7'],
        misconceptions: [
          {
            match: '4.36',
            feedback: '√19 ≈ 4.36 used cos(60°) = +0.5 instead of cos(120°) = −0.5! An obtuse 120° angle opens WIDER than 90°, so −2ab·cos(120°) ADDS +15 to 9 + 25!',
          },
          {
            match: '49',
            feedback: '49 is c²; take the square root √49 to find the distance c in km!',
          },
        ],
        hint: 'Remember cos(120°) = −1/2, so −2(3)(5)(−1/2) = +15! Add 9 + 25 + 15 = 49, then take √49.',
        fallbackFeedback: 'Evaluate c² = 9 + 25 − 30(−0.5) = 49, then take the positive square root.',
        successFeedback: 'Exact! Because cos(120°) = −0.5, c² = 9 + 25 + 15 = 49, giving c = 7 km.',
      },
    },
    applyIt: {
      title: 'Choosing the Right Triangle Tool',
      prompt:
        'A coast guard station at `A` and a lighthouse at `B` are separated by a known shoreline baseline `c = 12` km. Both stations sight a ship at `C`, measuring angles `A = 45°` and `B = 75°` (so `C = 180° − 120° = 60°`).',
      quiz: {
        prompt: 'Which equation directly gives the ship’s distance b (opposite angle B = 75°) from station A?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Law of Sines: b / sin(75°) = 12 / sin(60°), so b = 12 · sin(75°) / sin(60°).',
            isCorrect: true,
            feedback: 'Spot on! Knowing two angles and a side (ASA) gives C = 60° opposite c = 12 km, unlocking every other side via Law of Sines.',
          },
          {
            id: 'b',
            label: 'SOH-CAH-TOA: b = 12 · cos(45°), treating triangle ABC as a right triangle.',
            isCorrect: false,
            feedback: 'The angles are 45°, 75°, and 60°—none of them is 90°, so right-triangle SOH-CAH-TOA does not apply directly!',
          },
          {
            id: 'c',
            label: 'Law of Cosines: b² = 12² + a² − 2(12)(a)·cos(75°), before knowing side a.',
            isCorrect: false,
            feedback: 'Both a and b are unknown in that equation, whereas Law of Sines solves for b in a single step!',
          },
          {
            id: 'd',
            label: 'Inverted Law of Sines: b = 12 · sin(60°) / sin(75°), pairing larger side with smaller angle.',
            isCorrect: false,
            feedback: 'Sanity check: 75° > 60°, so opposite side b MUST be longer than 12 km! Dividing by sin(75°) > sin(60°) would shrink 12 km instead.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Parallax & Mapping Earth and Sky',
        bridgeTitle: 'ASA Triangulation Measured Continents & Nearby Stars',
        explanation: 'From one measured baseline c and two sighted angles A and B, surveyors mapped continents without crossing mountains or seas.',
      },
    ],
  }),

  // M6.7
  buildMathCourseLesson({
    id: 'math-m6-7',
    courseCode: 'M6.7',
    unitId: 'math-m6',
    title: '2D Vectors, Components & the Dot Product',
    centralQuestion:
      'When an airplane flies due east at 200 km/h into a 50 km/h crosswind, why can’t you just add 200 + 50—and how does the dot product measure alignment and perpendicularity in one calculation?',
    observableOutcome:
      'Add and scale 2D vectors by components, convert between (vₓ, vᵧ) and (‖v‖, θ), and use the dot product u · v = uₓvₓ + uᵧvᵧ = ‖u‖‖v‖ cos(θ) to find angles and test orthogonality.',
    interactionSummary:
      'Drag components of vectors u and v in the 2D Vector & Dot Product Lab to visualize parallelogram addition u + v and angle θ.',
    prerequisiteIds: ['math-m6-6'],
    prerequisites: ['Unit circle components & Law of Cosines'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'Precalculus & University Physics/Linear Algebra · Vectors & Dot Product',
    buildDiscover: {
      title: 'Explore Tip-to-Tail Vector Addition & Orthogonal Dot Products',
      prompt:
        'Adjust components of blue **`u`** and emerald **`v`** in the Vector Lab below! Watch theamber resultant **`u + v`** form the diagonal of their parallelogram—then try setting **`u = ⟨3, 2⟩`** and **`v = ⟨−2, 3⟩`** to see what happens to the {{term:dot-product|dot product}} **`u · v`** when the angle hits **`90.0°`**!',
      widget: {
        type: 'math-matrix-vector-lab',
        mode: 'vector-2d',
        initialUx: 3,
        initialUy: 1,
        initialVx: 1,
        initialVy: 3,
        promptHint: 'Compare u · v > 0 (acute < 90°), u · v = 0 (perpendicular = 90°), and u · v < 0 (obtuse > 90°)!',
      },
    },
    whyItWorks: {
      title: 'Vectors Unite Geometry (Arrows) With Algebra (Ordered Pairs)',
      prompt:
        'A **scalar** has magnitude only (mass, temperature); a **vector `v = ⟨vₓ, vᵧ⟩`** has both **magnitude `‖v‖ = √(vₓ² + vᵧ²)`** and **direction** (`vₓ = ‖v‖ cos θ, vᵧ = ‖v‖ sin θ`). Vectors add component-by-component (**`u + v = ⟨uₓ + vₓ, uᵧ + vᵧ⟩`**, tip-to-tail geometrically). Even better, applying the Law of Cosines (`M6.6`) to the triangle formed by `u`, `v`, and `u − v` cancels all squared terms and proves the miracle **{{term:dot-product|Dot Product}} identity**: **`u · v = uₓvₓ + uᵧvᵧ = ‖u‖ ‖v‖ cos(θ)`**! Two lines of arithmetic (`uₓvₓ + uᵧvᵧ`) reveal the exact angle between vectors in 2D, 3D, or 1,000D—and **`u · v = 0` iff `u ⊥ v` (perpendicular)**!',
      formulaReveal: {
        equation: '‖v‖ = √(vₓ² + vᵧ²)     |     u · v = uₓvₓ + uᵧvᵧ = ‖u‖ ‖v‖ cos(θ)     |     u ⊥ v  ⇔  u · v = 0',
        caption: 'Triangle Inequality: ‖u + v‖ ≤ ‖u‖ + ‖v‖ (magnitudes add ONLY when u and v point in the exact same direction!).',
      },
      workedExample: {
        title: 'Finding the Exact Angle Between Two Force Vectors',
        problem: 'Given u = ⟨3, 4⟩ N and v = ⟨4, −3⟩ N: (a) find the resultant magnitude ‖u + v‖, and (b) find the angle θ between u and v.',
        steps: [
          {
            expression: '(a) u + v = ⟨3 + 4,  4 + (−3)⟩ = ⟨7, 1⟩   ⇒   ‖u + v‖ = √(7² + 1²) = √50 ≈ 7.07 N',
            explanation: 'Add x-components and y-components separately first, THEN apply Pythagoras (notice √50 < 5 + 5 = 10!).',
          },
          {
            expression: '(b) u · v = (3)(4) + (4)(−3) = 12 − 12 = 0   ⇒   cos(θ) = 0   ⇒   θ = 90°!',
            explanation: 'Zero dot product proves instantly that u and v are perpendicular (which matches √(5² + 5²) = √50!).',
          },
        ],
        takeaway: 'Never add magnitudes ‖u‖ + ‖v‖ unless the vectors are parallel—always add components first!',
      },
      goDeeper: {
        title: 'From 2D Arrows to 1,000-Dimensional Cosine Similarity in AI & Search',
        formula: 'cos(θ) = (u · v) / (‖u‖ ‖v‖)     (Cauchy–Schwarz guarantees −1 ≤ cos(θ) ≤ 1 in ℝⁿ!)',
        body: 'In 1st-year university linear algebra and modern AI, a word or image embedding is simply a vector v = ⟨v₁, v₂, …, v₁₀₂₄⟩ in 1,024-dimensional space! Even though no human can picture 1,024 perpendicular axes, the exact formula cos(θ) = (∑ uᵢvᵢ) / (‖u‖ ‖v‖) measures semantic alignment ("cosine similarity"), while 3D game engines compute millions of dot products n · L per frame to shade sunlit vs. shadowed polygon faces!',
        dimensionalOrEngineeringNote:
          'Mechanical Work in Physics: Work W = F · d = ‖F‖ ‖d‖ cos(θ) is literally a dot product—a perpendicular force (θ = 90°) does zero work!',
      },
    },
    yourTurn: {
      title: 'Compute Mechanical Work via the Dot Product',
      prompt:
        'A tugboat pulls a barge along displacement vector **`d = ⟨6, 2⟩` meters** with force vector **`F = ⟨4, 5⟩` newtons**. Compute the mechanical work **`W = F · d`** (in joules).',
      mathInput: {
        prompt: 'Compute the dot product F · d = ⟨4, 5⟩ · ⟨6, 2⟩:',
        placeholder: 'e.g. 34',
        unitSuffix: 'J',
        acceptedAnswers: ['34'],
        misconceptions: [
          {
            match: '17',
            feedback: 'Check arithmetic: Fₓdₓ + Fᵧdᵧ = (4)(6) + (5)(2) = 24 + 10 = 34!',
          },
          {
            match: '240',
            feedback: 'Dot product ADDS the component products (4×6 + 5×2 = 34) rather than multiplying 4×6×5×2!',
          },
        ],
        hint: 'Multiply matching components and add: (4 × 6) + (5 × 2).',
        fallbackFeedback: 'Evaluate uₓvₓ + uᵧvᵧ = 4(6) + 5(2).',
        successFeedback: 'Spot on! W = 4(6) + 5(2) = 24 + 10 = 34 joules (a scalar number, not a vector!).',
      },
    },
    applyIt: {
      title: 'Tuning a Parameter for Perpendicular (Orthogonal) Vectors',
      prompt:
        'In 3D graphics or physics, you often need a vector perpendicular to a surface edge. Suppose **`u = ⟨6, −4⟩`** and **`v = ⟨2, k⟩`**.',
      quiz: {
        prompt: 'For what value of k are the vectors u = ⟨6, −4⟩ and v = ⟨2, k⟩ strictly perpendicular (θ = 90°)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'k = 3, because u · v = 6(2) + (−4)(k) = 12 − 4k = 0 when k = 3.',
            isCorrect: true,
            feedback: 'Clean and instant! Setting the dot product 12 − 4k = 0 gives k = 3 (check slopes: −4/6 = −2/3 vs. +3/2, negative reciprocals!).',
          },
          {
            id: 'b',
            label: 'k = −4/3, making v parallel to u instead of perpendicular.',
            isCorrect: false,
            feedback: 'k = −4/3 makes v = (1/3)u—parallel (0°), where u · v is maximized rather than zero!',
          },
          {
            id: 'c',
            label: 'k = −3, from forgetting the negative sign on uᵧ = −4 in 12 + (−4)k = 0.',
            isCorrect: false,
            feedback: 'At k = −3, u · v = 12 + (−4)(−3) = 24 ≠ 0!',
          },
          {
            id: 'd',
            label: 'k = 8, from matching 6 + (−4) = 2 + k.',
            isCorrect: false,
            feedback: 'Orthogonality sets uₓvₓ + uᵧvᵧ = 0 (12 − 4k = 0), not a sum of single vector components.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: '2D Forces, Work & Momentum Conservation',
        bridgeTitle: 'Vectors Are the Native Grammar of Newtonian Mechanics',
        explanation: 'Net force ∑F = m·a and work W = F · d operate directly on vector components in 2D and 3D.',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Vector Embeddings & 3D Lighting Shaders',
        bridgeTitle: 'Dot Products Power Search Engines & GPU Shaders',
        explanation: 'Lambertian diffuse lighting max(0, n · L) and vector search both run billions of dot products per second!',
      },
    ],
  }),
];
