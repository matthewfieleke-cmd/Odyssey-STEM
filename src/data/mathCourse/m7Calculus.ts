import type { Lesson } from '../../types/curriculum';
import { mathDerivativeLesson } from '../lessons/mathDerivative';
import { buildMathCourseLesson } from './lessonFactory';

export const M7_CALCULUS_LESSONS: Lesson[] = [
  // M7.1
  buildMathCourseLesson({
    id: 'math-m7-1',
    courseCode: 'M7.1',
    unitId: 'math-m7',
    title: 'Limits Visually: Approaching Without Touching',
    centralQuestion:
      'If a function has an undefined 0/0 pinhole or a misplaced dot right at x = 2, how can it still have a crystal-clear target height as x approaches 2?',
    observableOutcome:
      'Evaluate limits graphically and algebraically by factoring or rationalizing 0/0 indeterminate forms, distinguishing lim_{x→c} f(x) from f(c).',
    interactionSummary:
      'Shrink neighborhood width δ → 0 around x = 2 on the removable-hole graph in the Calculus Lab to see left and right approaches agree.',
    prerequisiteIds: ['math-m6-7', 'math-m4-8'],
    prerequisites: ['Rational functions & removable holes'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'University Calculus I · Graphical & Algebraic Limits',
    buildDiscover: {
      title: 'Squeeze the Neighborhood δ → 0 Around a Removable Pinhole!',
      prompt:
        'In the Calculus {{term:limit|Limit}} Lab below (`Hole` mode: `f(x) = (x² − 4)/(x − 2)` for `x ≠ 2`, with an isolated dot placed down at `(2, 1.5)`), drag **`δ` down toward `0.05`**! Watch both `f(2 − δ)` and `f(2 + δ)` close in on **`4.000`**—completely ignoring the stray dot at `1.5`!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'limit-continuity',
        curveFamily: 'removable-hole',
        initialDelta: 0.8,
        promptHint: 'A limit asks ONLY where the road is heading as x → c, NEVER what happens right ON x = c!',
      },
    },
    whyItWorks: {
      title: 'lim_{x→c} f(x) = L Inspects x ≠ c—Unlocking Every 0/0 Quotient!',
      prompt:
        'Writing **`lim_{x → c} f(x) = L`** means we can make `f(x)` stay as close as we please to `L` by keeping `x` sufficiently close to `c` **with `x ≠ c`**! That tiny clause **`x ≠ c`** is the secret superpower of calculus: at `x = 2`, `(x² − 4)/(x − 2)` gives meaningless `0/0`—yet for **every `x ≠ 2`**, `(x − 2)` is *nonzero*, so we can legally cancel `(x − 2)(x + 2)/(x − 2) = x + 2` and substitute `2 + 2 = 4`! Whenever direct substitution gives: **(1) finite number** → done; **(2) nonzero / 0** → vertical asymptote (`±∞`, limit DNE); **(3) `0 / 0` indeterminate** → factor, expand, or multiply by a radical conjugate to cancel the zero factor!',
      formulaReveal: {
        equation: 'lim_{x→c} f(x) = L   (probes x near c, x ≠ c)     |     lim_{θ→0} [sin(θ) / θ] = 1  (θ in rad)',
        caption: 'Direct substitution works on continuous functions; 0/0 signals hidden algebraic cancellation!',
      },
      workedExample: {
        title: 'Resolving 0/0 Limits by Factoring & Conjugate Multiplication',
        problem: 'Evaluate (a) lim_{x→3} (x² − 9)/(x − 3) and (b) lim_{x→0} [√(x + 4) − 2] / x.',
        steps: [
          {
            expression: '(a) lim_{x→3} [(x − 3)(x + 3) / (x − 3)] = lim_{x→3} (x + 3) = 6',
            explanation: 'Since x → 3 enforces x ≠ 3, x − 3 ≠ 0 cancels cleanly, leaving the continuous line x + 3 → 6.',
          },
          {
            expression: '(b) Multiply by [√(x+4) + 2] / [√(x+4) + 2]  ⇒  [(x + 4) − 4] / [x(√(x+4) + 2)] = 1 / (√(x+4) + 2) → 1/4',
            explanation: 'Difference of squares clears the radical on top so x cancels out of 0/0, leaving 1 / (2 + 2) = 1/4!',
          },
        ],
        takeaway: '0/0 is never a final answer—it is an invitation to uncover the canceling factor (x − c)!',
      },
      goDeeper: {
        title: 'Cauchy & Weierstrass’s ε–δ Formalization of the Limit',
        formula: '∀ ε > 0,  ∃ δ > 0  such that   0 < |x − c| < δ   ⇒   |f(x) − L| < ε',
        body: 'For 150 years after Newton and Leibniz invented calculus, critics like Bishop Berkeley mocked "infinitesimals" as "the ghosts of departed quantities" (nonzero when dividing, then magically zero afterward!). Augustin-Louis Cauchy and Karl Weierstrass banished infinitesimals completely in the 1800s with the ε–δ game: challenge me with ANY target output tolerance ε > 0, and I can reply with an input window 0 < |x − c| < δ (notice 0 < |x − c| explicitly forbids x = c!) that traps f(x) inside (L − ε, L + ε).',
        dimensionalOrEngineeringNote:
          'Squeeze Theorem: Because cos(θ) ≤ sin(θ)/θ ≤ 1 for small radian angles θ ≠ 0, squeezing as θ → 0 proves lim_{θ→0} sin(θ)/θ = 1!',
      },
    },
    yourTurn: {
      title: 'Evaluate a 0/0 Algebraic Limit',
      prompt:
        'Compute the exact limit **`lim_{x → 5} (x² − 25) / (x − 5)`** by factoring the numerator and canceling `(x − 5)` for `x ≠ 5`.',
      mathInput: {
        prompt: 'Evaluate lim_{x → 5} (x² − 25) / (x − 5):',
        placeholder: 'e.g. 10',
        acceptedAnswers: ['10'],
        misconceptions: [
          {
            match: '0',
            feedback: '0/0 is indeterminate, not 0! Factor x² − 25 = (x − 5)(x + 5), cancel (x − 5), and evaluate x + 5 as x → 5.',
          },
          {
            match: '5',
            feedback: 'After canceling (x − 5), you are left with (x + 5); substituting x = 5 gives 5 + 5 = 10!',
          },
        ],
        hint: 'Factor x² − 25 = (x − 5)(x + 5) and cancel (x − 5).',
        fallbackFeedback: 'Simplify (x − 5)(x + 5) / (x − 5) = x + 5, then plug in x = 5.',
        successFeedback: 'Exact! For every x ≠ 5, (x² − 25)/(x − 5) = x + 5, which approaches 5 + 5 = 10.',
      },
    },
    applyIt: {
      title: 'Separating Limit Existence From Function Value f(c)',
      prompt:
        'On a graph of `g(x)`, as `x` approaches `4` from both the left (`3.9, 3.99`) and the right (`4.1, 4.01`), the curve smoothly approaches height `7`—where there is an open circle `(4, 7)` and a solid filled dot up at `(4, 12)`.',
      quiz: {
        prompt: 'Which statement accurately describes g(4) and lim_{x → 4} g(x)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'lim_{x → 4} g(x) = 7 while g(4) = 12; the two-sided limit exists and equals 7 regardless of the dot at 12.',
            isCorrect: true,
            feedback: 'Textbook clarity! Both one-sided approaches agree on 7, while g(4) reads the solid dot at 12.',
          },
          {
            id: 'b',
            label: 'lim_{x → 4} g(x) = 12 because a limit must always equal the defined output g(4).',
            isCorrect: false,
            feedback: 'Requiring lim_{x→4} g(x) = g(4) is the definition of CONTINUITY (next lesson!), not the definition of a limit!',
          },
          {
            id: 'c',
            label: 'lim_{x → 4} g(x) does not exist because there is an open circle at (4, 7).',
            isCorrect: false,
            feedback: 'If an open hole destroyed a limit, no derivative lim_{h→0} [f(x+h)−f(x)]/h could ever exist!',
          },
          {
            id: 'd',
            label: 'lim_{x → 4} g(x) = 9.5, the average of the curve height 7 and the dot height 12.',
            isCorrect: false,
            feedback: 'Limits never average an isolated point with nearby values—x = 4 is ignored completely when taking x → 4.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Floating-Point Underflow & Numerical Limits',
        bridgeTitle: 'Why Algebraic Simplification Beats Naive 10⁻²⁰ Plug-Ins',
        explanation: 'Evaluating [f(x + 10⁻¹⁶) − f(x)] / 10⁻¹⁶ in IEEE-754 float loses all precision, whereas algebraic limits stay exact!',
      },
    ],
  }),

  // M7.2
  buildMathCourseLesson({
    id: 'math-m7-2',
    courseCode: 'M7.2',
    unitId: 'math-m7',
    title: 'Continuity, Step Jumps & One-Sided Limits',
    centralQuestion:
      'What happens when approaching x = 2 from the left aims for height 2.0 while approaching from the right aims for 3.5—and what guarantees a continuous curve must cross zero?',
    observableOutcome:
      'Evaluate left-hand (x → c⁻) and right-hand (x → c⁺) limits, verify the 3-part test for continuity, and apply the Intermediate Value Theorem (IVT) to locate roots.',
    interactionSummary:
      'Switch between Jump Discontinuity, Removable Hole, and Smooth Continuous modes in the Calculus Limit Lab.',
    prerequisiteIds: ['math-m7-1'],
    prerequisites: ['Two-sided limits'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'University Calculus I · One-Sided Limits, Continuity & IVT',
    buildDiscover: {
      title: 'Compare Jump Discontinuity vs. Smooth Continuity!',
      prompt:
        'In the Calculus Lab below, toggle between **`Jump`** (`x < 2` vs `x ≥ 2`) and **`Continuous`** while shrinking `δ → 0.05`! In **`Jump`** mode, the left-hand approach `f(2 − δ) → 2.0` and right-hand approach `f(2 + δ) → 3.5` **disagree**, so the two-sided limit **Does Not Exist (DNE)**!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'limit-continuity',
        curveFamily: 'jump',
        initialDelta: 0.5,
        promptHint: 'Switch to Continuous mode to see Left Limit = Right Limit = f(2) = 3.000!',
      },
    },
    whyItWorks: {
      title: 'The 3-Part Continuity Checklist & Intermediate Value Theorem',
      prompt:
        'A two-sided limit **`lim_{x → c} f(x) = L`** exists **if and only if** the left-hand limit **`lim_{x → c⁻} f(x)`** and right-hand limit **`lim_{x → c⁺} f(x)`** both exist and **equal the same `L`**! Furthermore, `f` is **continuous at `x = c`** (no holes, jumps, or vertical blow-ups—you can draw it without lifting your pen) when three things align in one equation: **`lim_{x → c} f(x) = f(c)`** (`f(c)` is defined, the two-sided limit exists, and they match!). Continuous functions obey the powerful **Intermediate Value Theorem (IVT)**: if `f` is continuous on `[a, b]` and `f(a)` and `f(b)` have **opposite signs**, `f(x)` *must* cross `0` at least once inside `(a, b)`!',
      formulaReveal: {
        equation: 'lim_{x→c} f(x) = L   ⇔   lim_{x→c⁻} f(x) = lim_{x→c⁺} f(x) = L     |     Continuous:  lim_{x→c} f(x) = f(c)',
        caption: 'Intermediate Value Theorem (IVT): continuous f on [a, b] hits EVERY height between f(a) and f(b)!',
      },
      workedExample: {
        title: 'Splicing a Piecewise Road Smoothly & Guaranteeing a Root via IVT',
        problem: '(a) Find k so f(x) = { x² + 1 for x < 2 ;  3x + k for x ≥ 2 } is continuous at x = 2. (b) Show x³ + x − 1 = 0 has a root in (0, 1).',
        steps: [
          {
            expression: '(a) lim_{x→2⁻} (x² + 1) = 5     and     lim_{x→2⁺} (3x + k) = 6 + k  = f(2)   ⇒   6 + k = 5   ⇒   k = −1',
            explanation: 'Matching the left limit (5) to the right limit and value (6 + k) welds the two pieces seamlessly at (2, 5)!',
          },
          {
            expression: '(b) g(x) = x³ + x − 1 is a polynomial (continuous everywhere), with g(0) = −1 < 0 and g(1) = +1 > 0',
            explanation: 'By IVT, since 0 lies strictly between −1 and +1, there exists at least one c ∈ (0, 1) where g(c) = 0!',
          },
        ],
        takeaway: 'Every polynomial, sin, cos, and exponential is continuous on ℝ; rational functions are continuous everywhere their denominator ≠ 0!',
      },
      goDeeper: {
        title: 'Bisection Root-Finding & Physical Phase Transitions',
        formula: 'Bisection Method:  halve [a, b] keeping opposite signs f(a)·f(b) < 0  ⇒  error ≤ (b − a) / 2ⁿ',
        body: 'The Intermediate Value Theorem is not merely philosophical—it powers the Bisection Algorithm in numerical computing! Whenever continuous f(a) < 0 and f(b) > 0, evaluating the midpoint m = (a + b)/2 guarantees a root stays trapped in whichever half keeps opposite endpoint signs, gaining 1 binary bit of accuracy per step (20 steps shrink a 1-unit interval below one-millionth!). In physics and digital engineering, jump discontinuities model switches, shockwaves, and first-order phase transitions.',
        dimensionalOrEngineeringNote:
          'IVT trap: If f has a vertical asymptote inside [a, b]—like f(x) = 1/x on [−1, 1] where f(−1) = −1 and f(1) = +1—f jumps over 0 without ever crossing it because f is discontinuous at x = 0!',
      },
    },
    yourTurn: {
      title: 'Weld a Piecewise Function Continuously',
      prompt:
        'Find the constant **`k`** that makes the piecewise function **`f(x) = { 2x² − 1  for x < 3 ;   4x + k  for x ≥ 3 }`** continuous at **`x = 3`**.',
      mathInput: {
        prompt: 'Solve lim_{x→3⁻} (2x² − 1) = lim_{x→3⁺} (4x + k) for k:',
        placeholder: 'e.g. 5',
        acceptedAnswers: ['5'],
        misconceptions: [
          {
            match: '17',
            feedback: '17 is the left-hand limit 2(3)² − 1 = 17! Now set the right-hand piece 4(3) + k = 12 + k equal to 17 to solve for k.',
          },
          {
            match: '-5',
            feedback: 'Check signs: 12 + k = 17 subtracts 12 from 17, giving k = +5!',
          },
        ],
        hint: 'Set left limit 2(3)² − 1 = 17 equal to right limit 4(3) + k = 12 + k.',
        fallbackFeedback: 'Evaluate 2(9) − 1 = 17 on the left, set 12 + k = 17 on the right, and solve for k.',
        successFeedback: 'Exact! At k = 5, both branches meet cleanly at (3, 17) with zero jump.',
      },
    },
    applyIt: {
      title: 'Applying the Intermediate Value Theorem Correctly',
      prompt:
        'Consider the continuous function `f(x) = x⁵ + 2x − 5` on the closed interval `[1, 2]`.',
      quiz: {
        prompt: 'What does the Intermediate Value Theorem guarantee about f(x) = x⁵ + 2x − 5 on [1, 2]?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because f is continuous with f(1) = −2 < 0 and f(2) = 31 > 0, there is at least one root c in (1, 2) where f(c) = 0.',
            isCorrect: true,
            feedback: 'Spot on! Even though quintic equations have no general radical formula, IVT proves a real root sits inside (1, 2) immediately!',
          },
          {
            id: 'b',
            label: 'The root must sit at the exact midpoint x = 1.5 because f crosses from negative to positive.',
            isCorrect: false,
            feedback: 'IVT guarantees existence somewhere inside (1, 2), not at the midpoint (in fact f(1.5) = 7.59 − 2 = +5.59, so the root is closer to 1.24)!',
          },
          {
            id: 'c',
            label: 'IVT also proves that g(x) = 1 / (x − 1.5) must equal 0 somewhere on [1, 2] since g(1) = −2 and g(2) = +2.',
            isCorrect: false,
            feedback: 'g(x) = 1/(x − 1.5) blows up at a vertical asymptote x = 1.5 inside [1, 2], violating the continuity requirement of IVT!',
          },
          {
            id: 'd',
            label: 'f(x) cannot have more than one root if f(a) and f(b) have opposite signs.',
            isCorrect: false,
            feedback: 'Opposite signs with continuity guarantee AT LEAST one crossing (1, 3, 5, … crossings); proving uniqueness requires checking monotonicity f′(x) > 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Comparator Thresholds & Digital Logic Levels',
        bridgeTitle: 'Digital Gates Intentionally Turn Smooth Voltages Into Step Jumps',
        explanation: 'High-gain CMOS inverters turn continuous analog voltages into crisp 0 V / 3.3 V step functions!',
      },
    ],
  }),

  // M7.3 — Merged Flagship Visual Derivative Lesson in exact sequence
  mathDerivativeLesson,

  // M7.4
  buildMathCourseLesson({
    id: 'math-m7-4',
    courseCode: 'M7.4',
    unitId: 'math-m7',
    title: 'Power, Sum & Exponential Differentiation Rules',
    centralQuestion:
      'Do scientists really expand lim_{h→0} [f(x+h) − f(x)]/h from scratch every single morning—or is there a clean algebraic pattern behind every power, wave, and exponential derivative?',
    observableOutcome:
      'Derive and apply the Power Rule d/dx(xⁿ) = n·x^{n−1}, linearity rules, d/dx(eˣ) = eˣ, d/dx(ln x) = 1/x, and trig derivatives d/dx(sin x) = cos x, d/dx(cos x) = −sin x.',
    interactionSummary:
      'Switch between quadratic, cubic, sine, and exponential curves in the Derivative & Tangent Lab to verify analytic derivative formulas live.',
    prerequisiteIds: ['math-derivative'],
    prerequisites: ['Limit definition of the derivative f′(x)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'University Calculus I · Power, Exponential & Trigonometric Derivatives',
    buildDiscover: {
      title: 'Test Analytic Derivative Rules Across Four Curve Families!',
      prompt:
        'In the Derivative Lab below, toggle between **`Quadratic`**, **`Cubic`**, **`Sine`**, and **`Exp`** while shrinking `Δx → 0.05` and sliding `x₀`! Watch how `d/dx(0.5e^{0.6x})` stays proportional to its own height, while `d/dx(sin x)` traces `cos x`!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'derivative-tangent',
        curveFamily: 'cubic',
        initialX: 1.5,
        initialDelta: 0.2,
        promptHint: 'On Cubic (0.25x³ − 0.75x + 2), derivative 0.75x² − 0.75 hits 0.000 right at x₀ = ±1!',
      },
    },
    whyItWorks: {
      title: 'Why xⁿ Drops One Power—and Why eˣ Is Its Own Derivative!',
      prompt:
        'Expanding `(x + h)ⁿ = xⁿ + n·x^{n−1}h + (h² terms)` in `[ (x+h)ⁿ − xⁿ ] / h` cancels `xⁿ`, divides by `h`, and sends every leftover `h` term to `0`—proving the universal **Power Rule**: **`d/dx [xⁿ] = n · x^{n−1}`** (which works for *any* real exponent `n`: negatives `x⁻² = 1/x² → −2x⁻³` and roots `x^{1/2} = √x → ½x^{−1/2}`!). Limits also respect scaling and addition (**Linearity**: `(cf + g)′ = cf′ + g′`, and constants have slope `0`). Pair that with the three transcendental gems—**`d/dx [eˣ] = eˣ`**, **`d/dx [ln x] = 1/x`**, and **`d/dx [sin x] = cos x`**, **`d/dx [cos x] = −sin x`** (in radians!)—and you can differentiate thousands of functions in seconds!',
      formulaReveal: {
        equation: 'd/dx (xⁿ) = n·x^{n−1}   |   d/dx (eˣ) = eˣ   |   d/dx (ln x) = 1/x   |   d/dx (sin x) = cos x',
        caption: 'Rewrite fractions 1/xᵏ = x^{−k} and roots √x = x^{1/2} as powers BEFORE applying the Power Rule!',
      },
      workedExample: {
        title: 'Differentiating Polynomials, Roots & Reciprocals Cleanly',
        problem: 'Find the derivative f′(x) of f(x) = 3x⁴ − 6√x + 5/x² − 9, then find the tangent line slope at x = 1.',
        steps: [
          {
            expression: 'Rewrite as powers:   f(x) = 3x⁴ − 6x^{1/2} + 5x⁻² − 9',
            explanation: 'Convert √x → x^{1/2} and 5/x² → 5x⁻² first so every term fits c·xⁿ.',
          },
          {
            expression: 'f′(x) = 12x³ − 3x^{−1/2} − 10x⁻³ + 0 = 12x³ − 3/√x − 10/x³   ⇒   f′(1) = 12 − 3 − 10 = −1',
            explanation: 'Bring each exponent down front, subtract 1 from each exponent (−2 − 1 = −3!), and evaluate at x = 1.',
          },
        ],
        takeaway: 'Watch negative exponents carefully: subtracting 1 from −2 gives −3 (1/x³), not −1!',
      },
      goDeeper: {
        title: 'Deriving d/dx(ln x) = 1/x From Its Inverse eʸ = x',
        formula: 'e^{ln x} = x   ⇒   differentiating gives  e^{ln x} · d/dx(ln x) = 1   ⇒   d/dx(ln x) = 1 / x',
        body: 'Why does the derivative of a transcendental logarithm ln(x) turn out to be the pure algebraic rational function 1/x? Geometrically, because y = ln(x) is the reflection of x = eʸ across y = x, its tangent slope dy/dx is the reciprocal of dx/dy = eʸ = x—namely 1/x! Notice that 1/x = x⁻¹ fills the single "missing power" gap in the Power Rule (since x⁰ differentiates to 0, no power xⁿ ever differentiates to x⁻¹—ln|x| claims that slot!).',
        dimensionalOrEngineeringNote:
          'Cycle of four for sine & cosine: sin x → cos x → −sin x → −cos x → sin x (four derivatives return right back to sin x!).',
      },
    },
    yourTurn: {
      title: 'Differentiate & Evaluate Instantaneous Slope',
      prompt:
        'Given **`f(x) = x³ − 4x² + 7x − 2`**, find the exact instantaneous slope **`f′(2)`** at `x = 2`.',
      mathInput: {
        prompt: 'Compute f′(2) for f(x) = x³ − 4x² + 7x − 2:',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        misconceptions: [
          {
            match: '4',
            feedback: '4 is the function height f(2) = 8 − 16 + 14 − 2 = 4! Differentiate first: f′(x) = 3x² − 8x + 7, then plug in x = 2.',
          },
          {
            match: '5',
            feedback: 'Remember the constant −2 has derivative 0 (not −2!): f′(x) = 3x² − 8x + 7 gives 3(4) − 8(2) + 7 = 12 − 16 + 7 = 3.',
          },
        ],
        hint: 'First find f′(x) = 3x² − 8x + 7, then substitute x = 2.',
        fallbackFeedback: 'Apply the Power Rule term-by-term to get f′(x) = 3x² − 8x + 7, then evaluate at x = 2.',
        successFeedback: 'Exact! f′(x) = 3x² − 8x + 7, so at x = 2 the tangent slope is 12 − 16 + 7 = 3.',
      },
    },
    applyIt: {
      title: 'Avoiding the Classic Power-Rule vs. Exponential-Rule Mix-Up',
      prompt:
        'Look closely at where the variable `x` sits in **`g(x) = xᵉ + eˣ + e³`** (remember `e ≈ 2.718` is a constant!).',
      quiz: {
        prompt: 'What is the exact derivative g′(x) of g(x) = xᵉ + eˣ + e³?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'g′(x) = e·x^{e−1} + eˣ + 0, using Power Rule on xᵉ, Exponential Rule on eˣ, and 0 for constant e³.',
            isCorrect: true,
            feedback: 'Masterful distinction! xᵉ has variable base & constant power (Power Rule), eˣ has constant base & variable power (eˣ), and e³ ≈ 20.09 is a flat constant (slope 0)!',
          },
          {
            id: 'b',
            label: 'g′(x) = e·x^{e−1} + x·e^{x−1} + 3e², applying the Power Rule to all three terms.',
            isCorrect: false,
            feedback: 'Two classic traps caught at once! Power Rule applies ONLY when the exponent is constant: d/dx(eˣ) = eˣ (not x·e^{x−1}), and constant e³ has derivative 0 (not 3e²)!',
          },
          {
            id: 'c',
            label: 'g′(x) = xᵉ + eˣ + e³, leaving every expression involving e unchanged.',
            isCorrect: false,
            feedback: 'Only eˣ equals its own derivative; xᵉ is a power function like x^{2.718} and e³ is a constant number!',
          },
          {
            id: 'd',
            label: 'g′(x) = e·x^{e−1} + eˣ + 3e².',
            isCorrect: false,
            feedback: 'Almost! Check the last term: e³ has NO x in it—it is just the constant number ≈ 20.086, whose slope is 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Position, Velocity & Acceleration Kinematics',
        bridgeTitle: 'Differentiating y(t) = y₀ + v₀t − ½gt² Recovers v(t) = v₀ − gt',
        explanation: 'One pass of the Power Rule turns projectile height directly into vertical velocity, and a second pass gives −g!',
      },
    ],
  }),

  // M7.5
  buildMathCourseLesson({
    id: 'math-m7-5',
    courseCode: 'M7.5',
    unitId: 'math-m7',
    title: 'Product & Chain Rules: Rates of Linked Systems',
    centralQuestion:
      'Why isn’t the derivative of f(x)·g(x) just f′(x)·g′(x)—and how does the Chain Rule propagate rates through nested functions (and neural networks)?',
    observableOutcome:
      'Differentiate products (fg)′ = f′g + fg′, quotients (f/g)′ = (f′g − fg′)/g², and composite functions d/dx[f(g(x))] = f′(g(x))·g′(x).',
    interactionSummary:
      'Explore composite wave and exponential rates in the Derivative Lab while connecting local slope scaling to the Chain Rule.',
    prerequisiteIds: ['math-m7-4'],
    prerequisites: ['Power, exponential & trig derivatives'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Calculus I · Product, Quotient & Chain Rules',
    buildDiscover: {
      title: 'Inspect Composite Rate Scaling on Waves & Exponentials',
      prompt:
        'Select **`Sine`** or **`Exp`** in the Derivative Lab below! Notice on `f(x) = 0.5·e^{0.6x}` that the inner multiplier `0.6` scales the derivative by `0.6`: `f′(x) = 0.5·e^{0.6x} · (0.6) = 0.3·e^{0.6x}`—that trailing inner factor **`g′(x) = 0.6`** IS the Chain Rule in action!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'derivative-tangent',
        curveFamily: 'exp',
        initialX: 1.5,
        initialDelta: 0.1,
        promptHint: 'Check x₀ = 0 on Exp (0.5e^{0.6x}): height is 0.500 and exact derivative is 0.5 × 0.6 = 0.300!',
      },
    },
    whyItWorks: {
      title: 'Expanding Rectangles (Product Rule) & Multiplying Gear Ratios (Chain Rule)',
      prompt:
        'Two visual pictures make both rules unforgettable: **(1) Product Rule `(f·g)′ = f′g + fg′`**: picture a growing rectangle of width `f(x)` and height `g(x)`. Increasing `x` adds **two new strips** of area—a right strip `(Δf)·g` plus a top strip `f·(Δg)` (while the tiny corner `Δf·Δg` vanishes faster than `Δx`!). Dividing by `Δx` gives **`f′g + fg′`** (never `f′·g′`!). **(2) Chain Rule `[f(g(x))]′ = f′(g(x)) · g′(x)`**: if gear `x` turns gear `u = g(x)` `3×` as fast (`du/dx = 3`), and gear `u` turns gear `y = f(u)` `5×` as fast (`dy/du = 5`), then `y` turns **`5 × 3 = 15×`** as fast as `x` (**`dy/dx = (dy/du)·(du/dx)`**)!',
      formulaReveal: {
        equation: '(f·g)′ = f′g + fg′     |     (f/g)′ = (f′g − fg′) / g²     |     d/dx [f(g(x))] = f′(g(x)) · g′(x)',
        caption: 'Chain Rule mantra: "Derivative of the OUTSIDE (evaluated at the untouched inside) TIMES derivative of the INSIDE!"',
      },
      workedExample: {
        title: 'Applying the Chain Rule & Product Rule Step-by-Step',
        problem: 'Differentiate (a) y = sin(x³ + 1) and (b) h(t) = t² · e^{−3t}.',
        steps: [
          {
            expression: '(a) Outer: sin(u) → cos(u)  |  Inner: u = x³ + 1 → 3x²   ⇒   y′ = cos(x³ + 1) · 3x² = 3x² cos(x³ + 1)',
            explanation: 'Differentiate outer sin(·) leaving x³ + 1 intact inside cos(x³ + 1), then multiply by inner derivative 3x².',
          },
          {
            expression: '(b) h′(t) = (2t)(e^{−3t}) + (t²)(−3e^{−3t}) = t·e^{−3t} (2 − 3t)',
            explanation: 'Product Rule sums f′g + fg′, and Chain Rule supplies the −3 factor on d/dt(e^{−3t}) = −3e^{−3t}!',
          },
        ],
        takeaway: 'Factoring e^{−3t} out of Product Rule results like t·e^{−3t}(2 − 3t) makes finding critical points h′(t) = 0 effortless!',
      },
      goDeeper: {
        title: 'Backpropagation in Deep Learning Is Literally the Chain Rule!',
        formula: '∂Loss / ∂w₁ = (∂Loss / ∂y) · (∂y / ∂h₂) · (∂h₂ / ∂h₁) · (∂h₁ / ∂w₁)',
        body: 'Every modern AI neural network is a giant nested composition of layers fₙ(f_{n−1}(…f₁(x)…)) with millions or billions of weights! How does a model learn which weight in Layer 1 caused an error at the final output? Backpropagation applies Leibniz’s Chain Rule backwards layer-by-layer from output to input, computing all partial derivatives in a single efficient sweep!',
        dimensionalOrEngineeringNote:
          'Units sanity check on dy/dx = (dy/du)(du/dx): (liters / km) × (km / hour) = liters / hour—units cancel just like fractions!',
      },
    },
    yourTurn: {
      title: 'Differentiate & Evaluate With the Chain Rule',
      prompt:
        'Let **`f(x) = (2x + 1)⁴`**. Use the Chain Rule `4(2x + 1)³ · 2` to compute the exact derivative **`f′(1)`** at `x = 1`.',
      mathInput: {
        prompt: 'Evaluate f′(1) for f(x) = (2x + 1)⁴:',
        placeholder: 'e.g. 216',
        acceptedAnswers: ['216'],
        misconceptions: [
          {
            match: '108',
            feedback: '108 = 4(3)³ forgot to multiply by the INSIDE derivative d/dx(2x + 1) = 2! Multiply 108 × 2.',
          },
          {
            match: '32',
            feedback: 'Keep the original inside (2x + 1) intact inside the cube—do NOT replace the inside with 2! Evaluate 4(2(1) + 1)³ · 2 = 8 × 27.',
          },
        ],
        hint: 'f′(x) = 4(2x + 1)³ · (2) = 8(2x + 1)³; now plug in x = 1.',
        fallbackFeedback: 'Outer derivative 4(2x + 1)³ times inner derivative 2 gives 8(2x + 1)³; substitute x = 1.',
        successFeedback: 'Spot on! f′(x) = 4(2x + 1)³ · 2 = 8(2x + 1)³, and at x = 1 that gives 8(3)³ = 216.',
      },
    },
    applyIt: {
      title: 'Product Rule From Function Values Alone',
      prompt:
        'Suppose `u(x)` and `v(x)` are differentiable functions with known values at `x = 2`: **`u(2) = 3`**, **`u′(2) = −1`**, **`v(2) = 5`**, and **`v′(2) = 4`**.',
      quiz: {
        prompt: 'If P(x) = u(x) · v(x), what is the exact value of P′(2)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'P′(2) = 7, because u′(2)v(2) + u(2)v′(2) = (−1)(5) + (3)(4) = −5 + 12 = 7.',
            isCorrect: true,
            feedback: 'Exact! Even though u is decreasing (−1), v is growing fast enough (+4) that their product increases at rate +7.',
          },
          {
            id: 'b',
            label: 'P′(2) = −4, from multiplying u′(2) · v′(2) = (−1)(4).',
            isCorrect: false,
            feedback: '(u·v)′ is NEVER u′·v′! Always include both cross-terms: u′v + uv′ = (−1)(5) + (3)(4) = +7.',
          },
          {
            id: 'c',
            label: 'P′(2) = −17, from subtracting u′(2)v(2) − u(2)v′(2) = −5 − 12.',
            isCorrect: false,
            feedback: 'Subtraction belongs to the Quotient Rule numerator (u′v − uv′); the Product Rule ADDS u′v + uv′!',
          },
          {
            id: 'd',
            label: 'P′(2) = 15, from multiplying u(2) · v(2) = (3)(5).',
            isCorrect: false,
            feedback: '15 is the product height P(2) itself, not its instantaneous rate of change P′(2) = 7!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Automatic Differentiation & Neural Network Training',
        bridgeTitle: 'PyTorch & JAX Automate the Chain Rule Across Computational Graphs',
        explanation: 'Every gradient step in machine learning is a direct application of d/dx[f(g(x))] = f′(g(x))·g′(x).',
      },
    ],
  }),

  // M7.6
  buildMathCourseLesson({
    id: 'math-m7-6',
    courseCode: 'M7.6',
    unitId: 'math-m7',
    title: 'Optimization, Critical Points & Concavity',
    centralQuestion:
      'At the exact peak of a thrown ball’s arc—or the exact dimension that minimizes aluminum in a soda can—what must the tangent slope equal, and how does the second derivative distinguish a peak from a valley?',
    observableOutcome:
      'Find critical points (f′(x) = 0 or undefined), classify local maxima, minima, and inflection points using f′ sign charts and f″(x), and solve applied optimization problems.',
    interactionSummary:
      'Slide x₀ across the cubic optimization landscape in the Calculus Lab to inspect local min (x = 0), inflection (x = 1), and local max (x = 2).',
    prerequisiteIds: ['math-m7-5'],
    prerequisites: ['Differentiation rules'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Calculus I · Optimization, Concavity & Second Derivative Test',
    buildDiscover: {
      title: 'Hunt Peaks, Valleys & Inflection Points With f′ and f″!',
      prompt:
        'Slide `x₀` across **`0.0`**, **`1.0`**, and **`2.0`** in the Optimization Lab below (`f(x) = −x³ + 3x² + 1`)! Watch the horizontal tangent flatten to **`f′ = 0`** at both the valley **`x = 0` (`f″ = +6 > 0`, concave up)** and the peak **`x = 2` (`f″ = −6 < 0`, concave down)**, with steepest slope at inflection **`x = 1` (`f″ = 0`)**!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'optimization',
        initialX: 2.0,
        promptHint: 'Compare x₀ = 0 (valley: f′ = 0, f″ > 0) vs. x₀ = 2 (peak: f′ = 0, f″ < 0)!',
      },
    },
    whyItWorks: {
      title: 'Flat Tangents Spot Candidates; Second Derivatives & Endpoints Seal Proof!',
      prompt:
        'At any smooth interior peak or valley, a curve stops rising before falling (or vice versa), so its tangent must be horizontal: **`f′(c) = 0`** (a **critical point**, along with points where `f′` is undefined). Careful: `f′(c) = 0` can also be a flat terrace like `y = x³` at `0`! How do we classify `c`? Check the **Second Derivative `f″(x) = (f′)′`** (rate of change of slope—**concavity**): **(1) `f′(c) = 0` and `f″(c) < 0`** (concave down `∩`, slope dropping `+ → −`) ⇒ **Local Maximum**; **(2) `f′(c) = 0` and `f″(c) > 0`** (concave up `∪`, slope rising `− → +`) ⇒ **Local Minimum**; **(3) Concavity flips sign** (`f″` crosses `0`) ⇒ **Inflection Point**! On a closed interval `[a, b]`, always compare critical points against the **endpoints `f(a)` and `f(b)`** too!',
      formulaReveal: {
        equation: 'Critical Point: f′(c) = 0     |     f″(c) < 0 ⇒ Local Max (∩)     |     f″(c) > 0 ⇒ Local Min (∪)',
        caption: 'Optimization recipe: (1) Express objective + constraint in 1 variable, (2) Solve f′(x) = 0, (3) Verify max/min & check domain bounds!',
      },
      workedExample: {
        title: 'Maximizing Riverside Pasture Area With 120 m of Fence',
        problem: 'A farmer has 120 m of fencing to enclose a rectangular pasture bordering a straight river (no fence needed along the river!). Find dimensions x (two side walls) and y (river-parallel wall) that maximize area A.',
        steps: [
          {
            expression: 'Constraint:  2x + y = 120  ⇒  y = 120 − 2x     |     Area:  A(x) = x(120 − 2x) = 120x − 2x²',
            explanation: 'Use the fence constraint to rewrite Area as a function of ONE variable x on [0, 60].',
          },
          {
            expression: 'A′(x) = 120 − 4x = 0  ⇒  x = 30 m,  y = 60 m,  A_max = 1,800 m²   (since A″(x) = −4 < 0)',
            explanation: 'Setting A′(x) = 0 gives x = 30 m; negative second derivative A″ = −4 proves it is the global maximum!',
          },
        ],
        takeaway: 'Notice the optimal 3-sided pasture is twice as long as it is wide (60 m × 30 m), NOT a square, because the river gives one long side free!',
      },
      goDeeper: {
        title: 'Fermat’s Principle of Least Time & Variational Principles in Physics',
        formula: 'dt / dx = 0   ⇒   n₁ sin(θ₁) = n₂ sin(θ₂)   (Snell’s Law of Refraction Derived via Calculus!)',
        body: 'Pierre de Fermat discovered in 1662 that when light travels from air into water, it bends at the exact angle that MINIMIZES total travel time t(x)! Differentiating t(x) and setting dt/dx = 0 derives Snell’s Law of optics in four lines of calculus. In fact, all of classical mechanics, general relativity, and quantum electrodynamics can be written as optimization principles ("Stationary Action" δS = 0)!',
        dimensionalOrEngineeringNote:
          'Saddle / Terrace caution: When f′(c) = 0 AND f″(c) = 0, the Second Derivative Test is inconclusive (x⁴ has a min at 0, −x⁴ has a max, and x³ has neither—check the sign change of f′ directly!).',
      },
    },
    yourTurn: {
      title: 'Minimize Perimeter Cost via Calculus Optimization',
      prompt:
        'Among all pairs of positive numbers `x > 0` and `y > 0` whose product is **`x · y = 36`**, find the minimum possible value of their sum **`S(x) = x + 36/x`**.',
      mathInput: {
        prompt: 'Find the minimum value of S(x) = x + 36/x for x > 0:',
        placeholder: 'e.g. 12',
        acceptedAnswers: ['12'],
        misconceptions: [
          {
            match: '6',
            feedback: 'x = 6 is the optimal INPUT where S′(x) = 1 − 36/x² = 0! Plug x = 6 back into S(x) = x + 36/x to report the minimum SUM.',
          },
          {
            match: '37',
            feedback: '37 is S(1) = 1 + 36; balance the two terms by setting S′(x) = 1 − 36/x² = 0 → x = 6 → S(6) = 12!',
          },
        ],
        hint: 'Solve S′(x) = 1 − 36/x² = 0 for x > 0 (getting x = 6), then compute S(6) = 6 + 36/6.',
        fallbackFeedback: 'Differentiate S(x) = x + 36x⁻¹ → S′(x) = 1 − 36/x² = 0, find x = 6, and evaluate S(6).',
        successFeedback: 'Exact! S′(x) = 1 − 36/x² = 0 at x = 6 (with S″(6) = 72/216 > 0), giving minimum sum 6 + 6 = 12.',
      },
    },
    applyIt: {
      title: 'Diagnosing Curve Shape From Signs of f′ and f″',
      prompt:
        'An economist reports that inflation `P(t)` currently satisfies **`P′(t) > 0`** AND **`P″(t) < 0`** ("prices are rising, yet the rate of increase is slowing down").',
      quiz: {
        prompt: 'What does the graph of P(t) look like at an instant when P′(t) > 0 and P″(t) < 0?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Rising (increasing) and concave down—climbing while bending flatter like √t or a hill approaching its crest.',
            isCorrect: true,
            feedback: 'Spot on! P′ > 0 means P is still climbing upward, while P″ < 0 means the upward slope is getting gentler (concave down).',
          },
          {
            id: 'b',
            label: 'Falling (decreasing), because a negative second derivative P″(t) < 0 forces P(t) downward.',
            isCorrect: false,
            feedback: 'Common headline mistake! P″ < 0 means the SLOPE P′ is decreasing (say from +8%/yr down to +3%/yr)—since P′ is still positive, P itself is still rising!',
          },
          {
            id: 'c',
            label: 'Rising and concave up, accelerating steeper and steeper like eᵗ.',
            isCorrect: false,
            feedback: 'Accelerating steeper requires BOTH P′ > 0 and P″ > 0!',
          },
          {
            id: 'd',
            label: 'Sitting right at a local maximum peak where tangent slope equals zero.',
            isCorrect: false,
            feedback: 'A local maximum requires P′(t) = 0, whereas here P′(t) > 0 has not flattened out yet.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Gradient Descent Optimization in Machine Learning',
        bridgeTitle: 'Stepping Opposite the Derivative Finds Loss Minima',
        explanation: 'When solving f′(w) = 0 analytically is impossible in 10⁹ dimensions, AI steps iteratively via w ← w − η·∇f(w)!',
      },
    ],
  }),

  // M7.7
  buildMathCourseLesson({
    id: 'math-m7-7',
    courseCode: 'M7.7',
    unitId: 'math-m7',
    title: 'Riemann Sums & Definite Integrals: Accumulating Change',
    centralQuestion:
      'If a spacecraft’s velocity changes continuously every millisecond, how do you compute exact total distance traveled—and how do thin rectangles tame curved area?',
    observableOutcome:
      'Approximate curved signed area with Left, Right, and Midpoint Riemann sums ∑ f(xᵢ*)Δx, define the definite integral ∫_a^b f(x) dx as n → ∞, and interpret signed accumulation.',
    interactionSummary:
      'Increase rectangle count n from 2 to 60 and toggle Left, Midpoint, and Right rules in the Riemann Integral Lab.',
    prerequisiteIds: ['math-m7-6'],
    prerequisites: ['Functions, rate × time = distance, limits'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'University Calculus I · Riemann Sums & Definite Integrals',
    buildDiscover: {
      title: 'Slice Curved Area Into n Rectangles—Watch Error Vanish!',
      prompt:
        'In the {{term:riemann-integral|Riemann Integral}} Lab below (`Quadratic`: `0.5x² + 0.5` on `[0, 3]`, exact area `6.000`), compare **`Left`**, **`Midpoint`**, and **`Right`** at `n = 4`, then drag **`Rectangles n` all the way to `60`**! Watch the staircase error `|Sₙ − Exact|` collapse toward `0.000`!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'riemann-integral',
        curveFamily: 'quadratic',
        initialRectangles: 6,
        initialMethod: 'midpoint',
        lowerBound: 0,
        upperBound: 3,
        promptHint: 'Notice on an increasing curve: Left underestimates, Right overestimates, and Midpoint is startlingly accurate even at n = 6!',
      },
    },
    whyItWorks: {
      title: 'Multiply Rate × Tiny Slice Δx, Then Sum Infinitely Many Slices!',
      prompt:
        'When speed is constant, `Distance = Speed × Time` is a simple rectangle. When rate `f(x)` varies along `[a, b]`, slice `[a, b]` into `n` thin strips of width **`Δx = (b − a) / n`**! On each thin strip `[x_{i−1}, xᵢ]`, `f(x)` barely changes, so `f(xᵢ*) · Δx` approximates that slice’s contribution. Summing all `n` rectangles gives a **Riemann Sum `Sₙ = ∑_{i=1}^n f(xᵢ*) Δx`**. Taking the limit as `n → ∞` (`Δx → 0`) stretches the Greek sigma `∑` into Leibniz’s elongated S—the **Definite Integral `∫_a^b f(x) dx`**! Crucially, integrals measure **net signed area**: regions where `f(x) > 0` add `+`, and regions below the axis (`f(x) < 0`, like backward velocity!) contribute `−`!',
      formulaReveal: {
        equation: '∫_a^b f(x) dx  =  lim_{n→∞} ∑_{i=1}^n f(xᵢ*) · Δx       where   Δx = (b − a) / n',
        caption: 'Additivity & Linearity:  ∫_a^c f = ∫_a^b f + ∫_b^c f,   and   ∫_a^a f(x) dx = 0.',
      },
      workedExample: {
        title: 'Computing a 3-Subinterval Midpoint Riemann Sum & Exact Geometry Check',
        problem: '(a) Estimate ∫_0^6 x² dx using a Midpoint Riemann Sum with n = 3 equal subintervals. (b) Evaluate ∫_{−3}^3 √(9 − x²) dx geometrically.',
        steps: [
          {
            expression: '(a) Δx = (6 − 0)/3 = 2   on [0,2], [2,4], [4,6]  with midpoints  1, 3, 5  ⇒  M₃ = (1² + 3² + 5²) × 2 = 35 × 2 = 70',
            explanation: 'Evaluate f(x) = x² at each midpoint (1, 9, 25), sum the heights (35), and multiply by width Δx = 2 (exact is 72!).',
          },
          {
            expression: '(b) y = √(9 − x²)  ⇔  x² + y² = 9 (y ≥ 0): upper semicircle of radius r = 3  ⇒  ∫_{−3}^3 √(9 − x²) dx = ½π(3)² = 9π/2',
            explanation: 'Because a definite integral IS exact signed area, classic geometry solves circular and triangular integrals instantly!',
          },
        ],
        takeaway: 'Dimensions of ∫ f(x) dx are ALWAYS (units of f) × (units of x): (m/s)·(s) = meters; (watts)·(seconds) = joules!',
      },
      goDeeper: {
        title: 'Archimedes’ Method of Exhaustion & Numerical Quadrature Accuracy',
        formula: 'Left/Right Error = O(1/n)     vs.     Midpoint/Trapezoid Error = O(1/n²)     vs.     Simpson’s = O(1/n⁴)',
        body: 'Did you notice in the lab how much closer Midpoint was than Left or Right? For a smooth curve, each Midpoint rectangle’s top edge can be tilted to the tangent slope without changing its area—canceling first-order triangular errors on both halves of the strip! Thus doubling n cuts Left/Right error in half (1/2), cuts Midpoint error by 4× (1/2²), and cuts parabolic Simpson’s Rule error by 16× (1/2⁴)—which is how spacecraft computers integrate real trajectories with no closed-form antiderivative!',
        dimensionalOrEngineeringNote:
          'Signed-area check: ∫_0^{2π} sin(x) dx = 0 because the positive arch on [0, π] (+2) cancels the identical negative arch on [π, 2π] (−2)!',
      },
    },
    yourTurn: {
      title: 'Compute Exact Signed Integral via Triangle Geometry',
      prompt:
        'Evaluate the exact definite integral **`∫_0^4 (2x + 1) dx`** by finding the area of the trapezoid under the line `y = 2x + 1` from `x = 0` (height `1`) to `x = 4` (height `9`).',
      mathInput: {
        prompt: 'Compute ∫_0^4 (2x + 1) dx:',
        placeholder: 'e.g. 20',
        acceptedAnswers: ['20'],
        misconceptions: [
          {
            match: '16',
            feedback: '16 = ½(4)(8) accounts for the triangle ∫_0^4 2x dx = 16, forgetting the underlying 4 × 1 rectangle (+4) from the +1!',
          },
          {
            match: '36',
            feedback: '36 = 4 × 9 is the full bounding rectangle at max height 9; average the two heights ½(1 + 9) × 4 = 20!',
          },
        ],
        hint: 'Trapezoid area = width × average height = 4 × (1 + 9) / 2.',
        fallbackFeedback: 'At x = 0 height is 1; at x = 4 height is 9. Multiply width 4 by average height (1 + 9)/2.',
        successFeedback: 'Exact! Width 4 × average height (1 + 9)/2 = 20.',
      },
    },
    applyIt: {
      title: 'Net Displacement vs. Total Distance Traveled',
      prompt:
        'An elevator’s vertical velocity `v(t)` (in m/s) is `+3 m/s` from `t = 0` to `t = 4` s (rising `12` m), and then `−2 m/s` from `t = 4` to `t = 7` s (descending `6` m).',
      quiz: {
        prompt: 'What does the definite integral ∫_0^7 v(t) dt equal, and what does it represent physically?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '+6 meters: the elevator’s NET displacement (+12 m − 6 m = +6 m above where it started at t = 0).',
            isCorrect: true,
            feedback: 'Spot on! ∫ v(t) dt sums signed areas (+12 − 6 = +6 m net change in position), whereas total distance traveled uses ∫ |v(t)| dt = 12 + 6 = 18 m!',
          },
          {
            id: 'b',
            label: '+18 meters, because areas in calculus are always added as positive numbers.',
            isCorrect: false,
            feedback: '18 m is ∫_0^7 |v(t)| dt (total cable travel); without absolute value bars, v(t) < 0 below the axis subtracts 6 m!',
          },
          {
            id: 'c',
            label: '+1 m/s, the sum of the two velocities +3 + (−2).',
            isCorrect: false,
            feedback: 'Remember to multiply each velocity by its time interval Δt (m/s × s = meters)!',
          },
          {
            id: 'd',
            label: '−6 meters, reading only the final downward motion.',
            isCorrect: false,
            feedback: 'Combine both subintervals: ∫_0^4 v dt + ∫_4^7 v dt = +12 + (−6) = +6 m.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Capacitor Charge Q(t) = ∫ I(t) dt & Energy ∫ P(t) dt',
        bridgeTitle: 'Capacitors Physically Integrate Electric Current Over Time',
        explanation: 'Every op-amp integrator and battery fuel-gauge coulomb counter accumulates ∫ I(t) dt in real time!',
      },
    ],
  }),

  // M7.8
  buildMathCourseLesson({
    id: 'math-m7-8',
    courseCode: 'M7.8',
    unitId: 'math-m7',
    title: 'The Fundamental Theorem of Calculus: Why Slope & Area Are Inverses',
    centralQuestion:
      'Tangent slopes (local zooming in) and curved areas (global summing up) look like completely unrelated geometric puzzles—why on Earth are they exact mathematical inverses?',
    observableOutcome:
      'Explain both parts of the Fundamental Theorem of Calculus—d/dx[∫_a^x f(t) dt] = f(x) and ∫_a^b f(x) dx = F(b) − F(a)—and compute exact curved integrals via antiderivatives.',
    interactionSummary:
      'Slide upper bound x across the FTC Accumulator Lab to see the derivative of accumulated area A′(x) equal the curve height f(x) at every instant.',
    prerequisiteIds: ['math-m7-7'],
    prerequisites: ['Derivatives & Riemann definite integrals'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Calculus I · Fundamental Theorem of Calculus (FTC Parts 1 & 2)',
    buildDiscover: {
      title: 'Watch the Rate of Area Growth Match the Curve’s Current Height!',
      prompt:
        'Drag the upper bound **`x₀`** back and forth in the {{term:fundamental-theorem-calculus|FTC Accumulator}} Lab below! Watch the shaded accumulated area **`A(x) = ∫_0^x f(t) dt`**: whenever the curve `f(x)` is tall, `A(x)` grows fast; nudge `x` by a sliver `dx`, and the new sliver of area is `dA ≈ f(x)·dx`—so **`dA / dx = f(x)`**!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'ftc-accumulator',
        curveFamily: 'quadratic',
        initialX: 2.0,
        lowerBound: 0,
        upperBound: 3,
        promptHint: 'Switch to Sine: right at x = 1.6 (near π/2) where f(t) = sin(t) + 1.5 peaks at 2.50, accumulated area A(x) climbs at its steepest slope 2.500!',
      },
    },
    whyItWorks: {
      title: 'One Thin Sliver dA = f(x) dx Bridges Two Thousand Years of Math!',
      prompt:
        'Look at the right edge of the shaded region `A(x) = ∫_a^x f(t) dt`: pushing the right wall from `x` to `x + h` adds a thin vertical ribbon of width `h` and height `≈ f(x)`, so **`[A(x + h) − A(x)] / h ≈ [f(x)·h] / h = f(x)`**! Taking `h → 0` proves **FTC Part 1**: **`d/dx [ ∫_a^x f(t) dt ] = f(x)`**—differentiation *undoes* accumulation! And **FTC Part 2** flips the coin: if **`F(x)`** is *any* **antiderivative** of `f(x)` (`F′(x) = f(x)`, using reverse Power Rule **`∫ xⁿ dx = x^{n+1}/(n + 1) + C`** for `n ≠ −1`), then instead of taking an infinite Riemann sum limit, you evaluate two endpoints: **`∫_a^b f(x) dx = F(b) − F(a)`**!',
      formulaReveal: {
        equation: 'FTC 1:  d/dx [ ∫_a^x f(t) dt ] = f(x)       |       FTC 2:  ∫_a^b f(x) dx = F(b) − F(a)   (where F′ = f)',
        caption: 'Reverse Power Rule:  ∫ xⁿ dx = x^{n+1}/(n+1) + C  (n ≠ −1),   ∫ (1/x) dx = ln|x| + C,   ∫ eˣ dx = eˣ + C.',
      },
      workedExample: {
        title: 'Exact Curved Area Under a Parabola & Sine Arch in Two Lines',
        problem: 'Use FTC Part 2 to compute exact values of (a) ∫_0^3 x² dx and (b) ∫_0^π sin(x) dx.',
        steps: [
          {
            expression: '(a) Antiderivative of x² is F(x) = x³/3   ⇒   ∫_0^3 x² dx = [ x³/3 ]_0^3 = 27/3 − 0 = 9',
            explanation: 'Check: differentiating x³/3 gives 3x²/3 = x²! Notice +C cancels out in (F(b) + C) − (F(a) + C).',
          },
          {
            expression: '(b) Since d/dx(−cos x) = +sin x:   ∫_0^π sin(x) dx = [ −cos(x) ]_0^π = (−cos π) − (−cos 0) = −(−1) − (−1) = 2',
            explanation: 'Remarkable: the curved arch of y = sin(x) from 0 to π encloses an exact whole-number area of 2!',
          },
        ],
        takeaway: 'Net change ∫_a^b R′(t) dt = R(b) − R(a): integrating any rate of change over [a, b] recovers total net change!',
      },
      goDeeper: {
        title: 'Why Some Simple Functions Have No Elementary Antiderivative (and FTC 1 Saves Them!)',
        formula: 'erf(x) = (2/√π) ∫_0^x e^{−t²} dt     ⇒     d/dx [erf(x)] = (2/√π) e^{−x²}',
        body: 'In university calculus and probability (M8.6!), the bell-curve function e^{−x²} is smooth and continuous everywhere, so FTC Part 1 GUARANTEES it has an antiderivative F(x) = ∫_0^x e^{−t²} dt—yet Joseph Liouville proved in 1835 that F(x) cannot be written as any finite formula of polynomials, roots, exponentials, logs, or trig functions! Thanks to FTC Part 1 and Riemann sums, scientists simply define erf(x) directly as that integral and differentiate or tabulate it effortlessly.',
        dimensionalOrEngineeringNote:
          'FTC 1 + Chain Rule combo: If the upper limit is a function g(x), d/dx [∫_a^{g(x)} f(t) dt] = f(g(x)) · g′(x)!',
      },
    },
    yourTurn: {
      title: 'Compute Exact Curved Area With FTC Part 2',
      prompt:
        'Use the Fundamental Theorem of Calculus (`F(b) − F(a)`) to evaluate the exact definite integral **`∫_1^3 (3x² + 2x) dx`**.',
      mathInput: {
        prompt: 'Evaluate ∫_1^3 (3x² + 2x) dx:',
        placeholder: 'e.g. 34',
        acceptedAnswers: ['34'],
        misconceptions: [
          {
            match: '36',
            feedback: '36 is F(3) = 3³ + 3² = 27 + 9 = 36! Don’t forget to subtract the lower endpoint F(1) = 1³ + 1² = 2 (since the lower limit is x = 1, not 0!).',
          },
          {
            match: '16',
            feedback: '16 differentiated 3x² + 2x into 6x + 2 instead of finding its ANTIDERIVATIVE F(x) = x³ + x²!',
          },
        ],
        hint: 'An antiderivative of 3x² + 2x is F(x) = x³ + x². Compute F(3) − F(1).',
        fallbackFeedback: 'Find F(x) = x³ + x², then evaluate (3³ + 3²) − (1³ + 1²).',
        successFeedback: 'Exact! F(x) = x³ + x², so F(3) − F(1) = (27 + 9) − (1 + 1) = 36 − 2 = 34.',
      },
    },
    applyIt: {
      title: 'Applying FTC Part 1 Instantly (Zero Integration Required!)',
      prompt:
        'Define the accumulation function **`G(x) = ∫_2^x √(t³ + 1) dt`** for `x ≥ 0`. Notice you do NOT need to find a formula for the antiderivative of `√(t³ + 1)`!',
      quiz: {
        prompt: 'By FTC Part 1, what is the exact value of the derivative G′(2) at x = 2?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'G′(2) = 3, because G′(x) = √(x³ + 1), so G′(2) = √(8 + 1) = √9 = 3.',
            isCorrect: true,
            feedback: 'Zero messy algebra needed! FTC Part 1 says d/dx[∫_2^x f(t) dt] = f(x) directly, so G′(2) = √(2³ + 1) = 3.',
          },
          {
            id: 'b',
            label: 'G′(2) = 0, because ∫_2^2 √(t³ + 1) dt equals 0.',
            isCorrect: false,
            feedback: 'Careful! G(2) = 0 (zero accumulated area at x = 2), whereas G′(2) is the instantaneous RATE at which area starts growing at x = 2—which equals the curve height √9 = 3!',
          },
          {
            id: 'c',
            label: 'G′(2) = 2, from differentiating √(t³ + 1) with respect to t instead of canceling the integral.',
            isCorrect: false,
            feedback: 'd/dx cancels the ∫ symbol directly, leaving the integrand itself √(x³ + 1) = 3 (no extra differentiation!).',
          },
          {
            id: 'd',
            label: 'Cannot be determined because √(t³ + 1) has no elementary antiderivative.',
            isCorrect: false,
            feedback: 'That is the beauty of FTC Part 1: every continuous integrand’s accumulation function has exact derivative f(x) even when F(x) isn’t elementary!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Work–Energy Theorem W = ∫ F(x) dx = ½mv_b² − ½mv_a²',
        bridgeTitle: 'Conservation Laws Are FTC Part 2 in Disguise',
        explanation: 'Integrating F = m(dv/dt) gives ∫ F dx = Δ(½mv²)—FTC Part 2 turns Newton’s Second Law into kinetic energy!',
      },
    ],
  }),
];
