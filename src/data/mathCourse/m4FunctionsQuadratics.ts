import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M4_FUNCTIONS_QUADRATICS_LESSONS: Lesson[] = [
  // M4.1
  buildMathCourseLesson({
    id: 'math-m4-1',
    courseCode: 'M4.1',
    unitId: 'math-m4',
    title: 'What Makes a Function? Domain, Range & Input–Output Rules',
    centralQuestion:
      'What exact rule separates a mathematical function f(x) from an arbitrary curve—and why does f(x) mean “output at x” rather than “f times x”?',
    observableOutcome:
      'Evaluate functions in f(x) notation (including composed inputs like f(a + 2)), determine natural domains and ranges, and apply the vertical line test.',
    interactionSummary:
      'Trace input–output mappings in the Function Table & Graph Lab to see how each input x maps to exactly one output f(x).',
    prerequisiteIds: ['math-m3-7'],
    prerequisites: ['Algebraic expressions & coordinate plane'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Functions · Function Notation, Domain, Range & Vertical Line Test',
    buildDiscover: {
      title: 'Map Every Allowed Input x to Exactly One Output f(x)',
      prompt:
        'Explore the input–output mapping in the lab below. A {{term:function|function}} `f` is a deterministic machine: feed in any allowed input `x` (from its **domain**), and it returns **exactly one** output `f(x)` (forming its **range**)!',
      widget: {
        type: 'math-linear-lab',
        mode: 'pattern-table',
        initialM: 2,
        initialB: -1,
        xLabel: 'Input x',
        yLabel: 'f(x)',
        promptHint: 'Notice two different inputs CAN share an output, as long as ONE input never splits into two outputs!',
      },
    },
    whyItWorks: {
      title: 'Unambiguous Output, Domain Guards & Function Notation',
      prompt:
        'Think of time → temperature: at 2:00 PM there is **one** temperature (valid function!), even if 10:00 AM had that *same* temperature too. Graphically, a curve `y = f(x)` passes the **Vertical Line Test** if no vertical line `x = c` hits it twice (so the circle `x² + y² = 25` is *not* a single function of `x`, because `x = 3` gives both `y = +4` and `y = −4`). Watch **natural domain** guards over real numbers: never divide by zero (`1/(x − 3)` excludes `x = 3`) and never take an even root of a negative (`√(x − 1)` requires `x ≥ 1`).',
      formulaReveal: {
        equation: 'f : Domain → Range,     x ↦ f(x)     (Warning: f(x) is NOT f × x!)',
        caption: 'Parentheses in f(x) mark the input slot: to evaluate f(a + 1), replace every x in the rule with (a + 1).',
      },
      workedExample: {
        title: 'Evaluating f(a + 2) & Finding Natural Domain',
        problem: '(a) For f(x) = x² − 3x, find f(−2). (b) Find the real domain of g(x) = √(x + 4) / (x − 1).',
        steps: [
          {
            expression: '(a)  f(−2) = (−2)² − 3(−2) = 4 + 6 = 10',
            explanation: 'Wrap negative or compound inputs in parentheses when substituting for every x.',
          },
          {
            expression: '(b)  Need x + 4 ≥ 0  AND  x − 1 ≠ 0   ⇒   x ≥ −4  with  x ≠ 1',
            explanation: 'The square root requires a non-negative radicand (x ≥ −4), and the denominator forbids x = 1.',
          },
        ],
        takeaway: 'Treat x in f(x) = x² − 3x as an empty box: f([ ]) = [ ]² − 3[ ]!',
      },
      goDeeper: {
        title: 'Function Composition g(f(x)) & Difference Quotients',
        formula: 'g(f(x)) ≠ f(g(x))     |     Average rate on [x, x+h]: [f(x + h) − f(x)] / h',
        body: 'Chaining two functions—feeding the output of f directly into g as g(f(x))—powers everything from unit conversions to neural networks, and order matters: putting on socks then shoes ≠ shoes then socks! Mastering f(x + h) (replacing x with (x + h), NOT f(x) + h!) is the #1 algebraic skill needed for calculus.',
        dimensionalOrEngineeringNote:
          'Interval notation: "x ≥ −4 and x ≠ 1" writes compactly as [−4, 1) ∪ (1, ∞).',
      },
    },
    yourTurn: {
      title: 'Evaluate a Quadratic Function at a Negative Input',
      prompt:
        'Let `f(x) = 2x² − 5x + 1`. Compute the exact output `f(−3)`.',
      mathInput: {
        prompt: 'Evaluate f(−3) for f(x) = 2x² − 5x + 1:',
        placeholder: 'e.g. 34',
        acceptedAnswers: ['34'],
        misconceptions: [
          {
            match: '4',
            feedback: 'Check −5(−3): multiplying −5 by −3 gives +15, so 18 + 15 + 1 = 34 (not 18 − 15 + 1 = 4)!',
          },
          {
            match: '-2',
            feedback: 'Remember (−3)² = +9, so 2(−3)² = +18, not −18!',
          },
        ],
        hint: 'Substitute (−3) in parentheses: 2(−3)² − 5(−3) + 1 = 2(9) + 15 + 1.',
        fallbackFeedback: 'Compute 2(9) for 2x², +15 for −5x, and +1.',
        successFeedback: 'Exact! 2(9) − 5(−3) + 1 = 18 + 15 + 1 = 34.',
      },
    },
    applyIt: {
      title: 'Substituting an Algebraic Input Into f(x)',
      prompt:
        'In calculus you will constantly evaluate `f(x + h)` for functions like `f(x) = x² + 4`. Avoid the most common freshman algebra slip!',
      quiz: {
        prompt: 'For f(x) = x² + 4, what does f(x + h) equal?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(x + h)² + 4 = x² + 2xh + h² + 4, replacing the input slot x with the entire (x + h).',
            isCorrect: true,
            feedback: 'Gold-star algebra! Replacing x with (x + h) squares the whole binomial (x + h)² = x² + 2xh + h².',
          },
          {
            id: 'b',
            label: 'x² + 4 + h, tacking +h onto the outside of f(x).',
            isCorrect: false,
            feedback: 'x² + 4 + h is f(x) + h, NOT f(x + h)—h must go inside the input slot BEFORE squaring!',
          },
          {
            id: 'c',
            label: 'x² + h² + 4, squaring x and h separately.',
            isCorrect: false,
            feedback: 'Classic trap! (x + h)² = (x + h)(x + h) includes the middle cross-term +2xh.',
          },
          {
            id: 'd',
            label: 'f·x + f·h, distributing f across (x + h).',
            isCorrect: false,
            feedback: 'f is the name of the function rule, not a number being multiplied!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Pure Functions in Software',
        bridgeTitle: 'Same Input → Same Output',
        explanation: 'In computer science, a "pure function" mirrors mathematics directly: given input x, it deterministically returns f(x) with zero side effects.',
      },
    ],
  }),

  // M4.2
  buildMathCourseLesson({
    id: 'math-m4-2',
    courseCode: 'M4.2',
    unitId: 'math-m4',
    title: 'Shifting, Stretching & Reflecting Functions',
    centralQuestion:
      'Why does adding +3 outside f(x) + 3 lift a graph UP, whereas replacing x with f(x − 3) shifts the graph RIGHT instead of left?',
    observableOutcome:
      'Predict and write equations for vertical/horizontal translations, vertical stretches, reflections, and one-to-one inverse functions.',
    interactionSummary:
      'Slide a, h, and k in the Function Transformation Lab to compare y = a·f(x − h) + k against the parent curve y = x².',
    prerequisiteIds: ['math-m4-1'],
    prerequisites: ['Function notation f(x)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Functions · Transformations & Inverse Functions',
    buildDiscover: {
      title: 'Shift, Stretch, and Flip a Parent Curve Live',
      prompt:
        'Slide `a`, `h`, and `k` in the Function Transformation Lab below (`y = a(x − h)² + k` vs. dashed parent `y = x²`). Watch how `k` moves the curve vertically, `h` moves it horizontally, and negative `a` flips it upside down!',
      widget: {
        type: 'math-function-explorer',
        mode: 'function-transform',
        initialA: 1,
        initialH: 2,
        initialK: -1,
        promptHint: 'Set h = +2: notice (x − 2)² puts the vertex at x = +2 (to the RIGHT of 0)!',
      },
    },
    whyItWorks: {
      title: 'Outside Changes Act Directly on y; Inside Changes Compensate on x',
      prompt:
        'Why does `f(x − 3)` shift **right** by `+3`? Think about when the parent feature `f(0)` happens! In `f(x − 3)`, to feed `0` into `f`, you must set `x − 3 = 0`, which happens at **`x = +3`**—three units *later* (to the right)! Every transformation in **`y = a · f(x − h) + k`** follows one clean pattern: `+k` shifts up/down; `(x − h)` shifts right by `h`; `|a| > 1` stretches vertically (`a < 0` reflects across the x-axis). And if `f` never repeats an output (**Horizontal Line Test**, one-to-one), swapping `x ↔ y` builds its **inverse function `f⁻¹(x)`**, which reflects the graph across the diagonal mirror `y = x`!',
      formulaReveal: {
        equation: 'g(x) = a · f(x − h) + k     |     Inverse: y = f(x)  ⇔  x = f⁻¹(y)',
        caption: 'Vertex/anchor (0, 0) moves cleanly to (h, k); inverse functions swap domain ↔ range across y = x.',
      },
      workedExample: {
        title: 'Finding an Inverse Function Algebraically',
        problem: 'Celsius-to-Fahrenheit is F(C) = 1.8C + 32. Find the inverse function C(F) that converts Fahrenheit back to Celsius.',
        steps: [
          {
            expression: 'F = 1.8C + 32   ⇒   F − 32 = 1.8C',
            explanation: 'Undo the outer +32 first by subtracting 32 from both sides.',
          },
          {
            expression: 'C(F) = (F − 32) / 1.8  =  (5/9)(F − 32)',
            explanation: 'Divide by 1.8 (which is 9/5). Notice C(212) = (5/9)(180) = 100 °C ✓!',
          },
        ],
        takeaway: 'Warning: f⁻¹(x) means the INVERSE function that undoes f—NOT the reciprocal 1 / f(x)!',
      },
      goDeeper: {
        title: 'Why x² Needs a Domain Restriction to Have an Inverse √x',
        formula: 'On [0, ∞):   f(x) = x²  is one-to-one   ⇒   f⁻¹(x) = √x',
        body: 'Over all real numbers, f(x) = x² fails the Horizontal Line Test because (−3)² = 9 and (+3)² = 9—knowing the output is 9 cannot tell whether you started at −3 or +3! Restricting the domain to x ≥ 0 makes x² strictly increasing and one-to-one, giving the principal inverse f⁻¹(x) = √x. You will use this exact domain-restriction trick in trigonometry for arcsin and arccos!',
        dimensionalOrEngineeringNote:
          'Signal delay in physics: A wave pulse f(x − v·t) moves RIGHT as time t increases—the exact (x − h) shift law!',
      },
    },
    yourTurn: {
      title: 'Track Where a Transformed Anchor Point Lands',
      prompt:
        'Suppose a parent curve `y = f(x)` has a peak at `(1, 4)`. Where is the peak of `g(x) = 2·f(x − 3) − 5`? Enter its **y-coordinate**.',
      mathInput: {
        prompt: 'Enter the new y-coordinate of the peak after y → 2y − 5 (starting from y = 4):',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        misconceptions: [
          {
            match: '4',
            feedback: '4 is the new x-coordinate (since x − 3 = 1 ⇒ x = 4)! For y, stretch 4 by 2 and subtract 5.',
          },
          {
            match: '-2',
            feedback: 'Order of operations: multiply 2 × f(x) FIRST (2 × 4 = 8), then subtract 5 (8 − 5 = 3), not 2(4 − 5)!',
          },
        ],
        hint: 'At x = 4, f(4 − 3) = f(1) = 4, so g(4) = 2(4) − 5.',
        fallbackFeedback: 'Evaluate g(4) = 2 · f(1) − 5 using f(1) = 4.',
        successFeedback: 'Exact! Peak x shifts right to 1 + 3 = 4, and peak y becomes 2(4) − 5 = 3.',
      },
    },
    applyIt: {
      title: 'Inverse Function Notation vs. Reciprocal Exponent',
      prompt:
        'Suppose `f` is a one-to-one sensor calibration function with `f(3) = 10` and `f(10) = 42`. Read `f⁻¹(10)` carefully!',
      quiz: {
        prompt: 'Given f(3) = 10 and f(10) = 42 for a one-to-one function f, what is f⁻¹(10)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '3, because f⁻¹ asks which input x caused f(x) to output 10.',
            isCorrect: true,
            feedback: 'Spot on! Since f maps 3 → 10, the inverse function f⁻¹ maps 10 → 3.',
          },
          {
            id: 'b',
            label: '1/42, obtained by taking the reciprocal 1 / f(10).',
            isCorrect: false,
            feedback: 'Notation trap! For numbers, 10⁻¹ = 1/10, whereas for functions f⁻¹(y) denotes the functional inverse, NOT 1/f(y)!',
          },
          {
            id: 'c',
            label: '1/10, obtained by taking the reciprocal of the input 10.',
            isCorrect: false,
            feedback: 'f⁻¹ reverses the mapping of f (output 10 back to input 3), not 1/x.',
          },
          {
            id: 'd',
            label: '−42, obtained by negating f(10).',
            isCorrect: false,
            feedback: 'Inverting a function undoes its operations rather than multiplying by −1.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Traveling Wave Equations',
        bridgeTitle: 'y(x, t) = f(x − vt) Is a Moving Horizontal Shift',
        explanation: 'Every wave equation in physics uses f(x − h) with h = v·t so the wave profile translates smoothly at speed v.',
      },
    ],
  }),

  // M4.3
  buildMathCourseLesson({
    id: 'math-m4-3',
    courseCode: 'M4.3',
    unitId: 'math-m4',
    title: 'Expanding & Factoring Quadratics via Area Grids',
    centralQuestion:
      'Why does multiplying (x + 2)(x + 5) produce x² + 7x + 10—and how does the Zero-Product Property turn factoring into an instant root-finder?',
    observableOutcome:
      'Multiply binomials (including special products), factor quadratics x² + bx + c and ax² + bx + c, and solve factored equations via the Zero-Product Property.',
    interactionSummary:
      'Connect factored x-intercepts to standard-form coefficients on the Quadratic Explorer.',
    prerequisiteIds: ['math-m4-2'],
    prerequisites: ['Distributive property & exponents'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Binomial Expansion, Factoring & Zero-Product Property',
    buildDiscover: {
      title: 'Watch Factored Roots Pin Down the Parabola',
      prompt:
        'Explore the parabola in the Quadratic Lab below (`a = 1, h = 1, k = −4`, which expands to `x² − 2x − 3 = (x − 3)(x + 1)`). Notice where the curve crosses `y = 0`: right at `x = −1` and `x = +3`!',
      widget: {
        type: 'math-function-explorer',
        mode: 'quadratic',
        initialA: 1,
        initialH: 1,
        initialK: -4,
        promptHint: 'Read the standard form x² − 2x − 3 and real roots x = −1, 3 in the bottom-right panel!',
      },
    },
    whyItWorks: {
      title: 'Sum-and-Product Pattern & the Zero-Product Property',
      prompt:
        'A `2×2` area box shows why **`(x + p)(x + q) = x² + (p + q)x + p·q`**: the four sub-rectangles are `x²`, `px`, `qx`, and `pq`! So to **factor** `x² + bx + c`, simply look for two numbers `p` and `q` that **multiply to `c`** and **add to `b`** (plus watch the Difference of Squares **`x² − r² = (x − r)(x + r)`**, where the middle terms `−rx + rx` cancel!). Why factor? Because real numbers obey the **Zero-Product Property**: **`A · B = 0` happens if and only if `A = 0` OR `B = 0`**! (Notice this works *only* for `= 0`—if `A · B = 6`, `A` need not be `6`!)',
      formulaReveal: {
        equation: '(x + p)(x + q) = x² + (p + q)x + pq     |     (x − r₁)(x − r₂) = 0  ⇔  x = r₁ or x = r₂',
        caption: 'Set the quadratic equal to 0 FIRST, factor into linear pieces, and set each factor to 0.',
      },
      workedExample: {
        title: 'Solving a Quadratic Equation by Factoring',
        problem: 'Find all real solutions to x² − 5x = 14.',
        steps: [
          {
            expression: 'x² − 5x − 14 = 0',
            explanation: 'Subtract 14 FIRST so the right side is 0 (Zero-Product Property requires = 0!).',
          },
          {
            expression: '(x − 7)(x + 2) = 0   ⇒   x = 7  or  x = −2',
            explanation: 'Since (−7)(+2) = −14 and −7 + 2 = −5, the factors are (x − 7) and (x + 2). Check: 7² − 35 = 14 ✓ and (−2)² + 10 = 14 ✓!',
          },
        ],
        takeaway: 'Never divide both sides of x² = 5x by x! Dividing by x throws away the valid root x = 0—instead write x² − 5x = x(x − 5) = 0.',
      },
      goDeeper: {
        title: 'Vieta’s Root–Coefficient Relations',
        formula: 'x² − (r₁ + r₂)x + r₁r₂ = 0   ⇒   Sum of roots = −b/a,   Product of roots = c/a',
        body: 'Expanding a(x − r₁)(x − r₂) = ax² − a(r₁ + r₂)x + a·r₁r₂ reveals François Viète’s famous shortcut: even WITHOUT solving a quadratic ax² + bx + c = 0, the sum of its two roots is always −b/a and their product is always c/a!',
        dimensionalOrEngineeringNote:
          'Matrix contrast: Real numbers have no "zero divisors" (A·B = 0 ⇒ A = 0 or B = 0), whereas in university linear algebra two nonzero 2×2 matrices CAN multiply to the zero matrix!',
      },
    },
    yourTurn: {
      title: 'Find the Positive Solution by Factoring',
      prompt:
        'A rectangular garden has width `x` meters and length `(x + 4)` meters, and its area is `21 m²` (`x(x + 4) = 21`). Find the positive width `x`.',
      mathInput: {
        prompt: 'Solve x² + 4x − 21 = 0 for positive x:',
        placeholder: 'e.g. 3',
        unitSuffix: 'm',
        acceptedAnswers: ['3'],
        misconceptions: [
          {
            match: '7',
            feedback: '7 m is the garden’s length (x + 4 = 7), or a sign flip from (x + 7)(x − 3) = 0, where x + 7 = 0 gives x = −7, not +7!',
          },
          {
            match: '-7',
            feedback: 'x = −7 solves the algebra, while physical width x must be positive (+3 m)!',
          },
        ],
        hint: 'Find two numbers that multiply to −21 and add to +4: (+7) and (−3) → (x + 7)(x − 3) = 0.',
        fallbackFeedback: 'Factor x² + 4x − 21 = (x + 7)(x − 3) = 0 and pick the positive root.',
        successFeedback: 'Spot on! Width x = 3 m and length 3 + 4 = 7 m give 3 × 7 = 21 m².',
      },
    },
    applyIt: {
      title: 'Why Dividing by x Loses a Solution',
      prompt:
        'To solve `x² = 6x`, a student divides both sides by `x` and reports *"the only solution is `x = 6`."* What went wrong?',
      quiz: {
        prompt: 'Why is dividing both sides of x² = 6x by x an invalid algebraic move?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because x could equal 0 (division by zero!), silently discarding the valid solution x = 0 alongside x = 6.',
            isCorrect: true,
            feedback: 'Crucial habit! Subtracting to get x² − 6x = x(x − 6) = 0 preserves BOTH roots: x = 0 and x = 6.',
          },
          {
            id: 'b',
            label: 'Because x² ÷ x equals x², not x.',
            isCorrect: false,
            feedback: 'For x ≠ 0, x² ÷ x does equal x; the bug is that x = 0 is ALSO a true solution of 0² = 6(0)!',
          },
          {
            id: 'c',
            label: 'Because quadratic equations must always have one positive root and one negative root.',
            isCorrect: false,
            feedback: 'Roots can have any signs (here 0 and +6; in (x − 2)(x − 4) = 0 both are positive!).',
          },
          {
            id: 'd',
            label: 'Nothing went wrong—x = 6 really is the only real number satisfying x² = 6x.',
            isCorrect: false,
            feedback: 'Plug x = 0 into x² = 6x: 0² = 0 and 6(0) = 0, so x = 0 is a genuine solution!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Projectile Flight Time',
        bridgeTitle: 'h(t) = v₀t − ½gt² = t(v₀ − ½gt) = 0',
        explanation: 'Factoring t out of projectile height gives two roots with physical meaning: t = 0 (launch) and t = 2v₀/g (landing)!',
      },
    ],
  }),

  // M4.4
  buildMathCourseLesson({
    id: 'math-m4-4',
    courseCode: 'M4.4',
    unitId: 'math-m4',
    title: 'Parabolas, Vertex Form & Projectile Maxima',
    centralQuestion:
      'How do you find the exact peak height of a kicked ball or maximum profit of a business directly from a quadratic equation?',
    observableOutcome:
      'Identify concavity, axis of symmetry x = −b/(2a), and vertex (h, k) of any parabola to solve real-world maximum and minimum problems.',
    interactionSummary:
      'Manipulate concavity a and vertex (h, k) on the Quadratic Lab to connect symmetry between roots to the exact turning point.',
    prerequisiteIds: ['math-m4-3'],
    prerequisites: ['Function transformations & quadratics'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Quadratic Vertex Form & Optimization',
    buildDiscover: {
      title: 'Pinpoint the Turning Point and Axis of Symmetry',
      prompt:
        'Test negative vs. positive `a` in the Quadratic Lab below. When `a > 0`, the {{term:parabola|parabola}} opens upward (`∪`, minimum at the vertex); when `a < 0`, it opens downward (`∩`, maximum peak at the vertex)—and the vertex sits **dead-center** between the two symmetric roots!',
      widget: {
        type: 'math-function-explorer',
        mode: 'quadratic',
        initialA: -1,
        initialH: 1.5,
        initialK: 3.5,
        promptHint: 'With a = −1, h = 1.5, k = 3.5, notice no point on the curve ever rises higher than k = 3.5!',
      },
    },
    whyItWorks: {
      title: 'Why Vertex Form a(x − h)² + k Locks the Extreme Value',
      prompt:
        'Look at **`f(x) = a(x − h)² + k`**: because `(x − h)² ≥ 0` for every real number `x`, that squared term hits its smallest possible value (`0`) right at **`x = h`**! So if `a > 0`, `f(x) ≥ k` (global **minimum** `k` at `x = h`); if `a < 0`, `a(x − h)² ≤ 0`, so `f(x) ≤ k` (global **maximum** `k` at `x = h`)! Expanding `a(x − h)² + k = ax² − 2ah·x + (ah² + k)` matches `b = −2ah`, proving the instant standard-form shortcut **`h = −b / (2a)`**!',
      formulaReveal: {
        equation: 'Vertex of ax² + bx + c:     x_vertex = −b / (2a),     y_vertex = f(−b / 2a)',
        caption: 'The axis of symmetry x = −b/(2a) sits halfway between every symmetric pair of points on the parabola.',
      },
      workedExample: {
        title: 'Peak Altitude of a Launched Flare',
        problem: 'A marine flare’s height (meters) after t seconds is h(t) = −5t² + 20t + 2. Find (a) when it reaches peak height and (b) its maximum height.',
        steps: [
          {
            expression: 't_peak = −b / (2a) = −20 / (2 × (−5)) = −20 / (−10) = 2 seconds',
            explanation: 'Since a = −5 < 0, the parabola opens downward and peaks at t = −b/(2a) = 2 s.',
          },
          {
            expression: 'h_max = h(2) = −5(2)² + 20(2) + 2 = −20 + 40 + 2 = 22 meters',
            explanation: 'Evaluate h(t) at t = 2 s (notice in vertex form: −5(t − 2)² + 22!).',
          },
        ],
        takeaway: 'Know which question is asked: x_vertex = −b/(2a) tells WHEN/WHERE the optimum occurs; f(x_vertex) tells HOW HIGH/LOW it reaches!',
      },
      goDeeper: {
        title: 'Optical Focus Property of Satellite Dishes & Telescopes',
        formula: 'Every parabola y = x²/(4p) reflects incoming parallel rays through one focus (0, p)!',
        body: 'Parabolas are not just u-shaped curves—they have a magical geometric reflection property! Every radio dish, car headlight reflector, and James Webb mirror segment is paraboloidal because rays arriving parallel to the axis of symmetry bounce off the curved surface to converge at one single point (the focus).',
        dimensionalOrEngineeringNote:
          'Calculus preview: Differentiating f(x) = ax² + bx + c gives slope f′(x) = 2ax + b; setting tangent slope = 0 immediately yields x = −b/(2a)!',
      },
    },
    yourTurn: {
      title: 'Maximize Revenue From Ticket Pricing',
      prompt:
        'Daily workshop revenue (in hundreds of dollars) as a function of price `p` is `R(p) = −2p² + 24p − 40`. What **maximum revenue** (the peak output value `R_max`) does this model achieve?',
      mathInput: {
        prompt: 'Compute the maximum value of R(p) = −2p² + 24p − 40:',
        placeholder: 'e.g. 32',
        acceptedAnswers: ['32'],
        misconceptions: [
          {
            match: '6',
            feedback: 'p = 6 is the optimal PRICE (−24 / −4 = 6) where the peak occurs; plug p = 6 into R(p) to find the maximum revenue!',
          },
          {
            match: '104',
            feedback: 'Check the leading minus sign: −2(6)² = −2(36) = −72, so −72 + 144 − 40 = 32!',
          },
        ],
        hint: 'First find p_peak = −24 / (2 × (−2)) = 6, then evaluate R(6) = −2(36) + 24(6) − 40.',
        fallbackFeedback: 'Find p = −b/(2a) = 6, then plug 6 into −2p² + 24p − 40.',
        successFeedback: 'Exact! Peak occurs at p = 6, yielding R(6) = −72 + 144 − 40 = 32 ($3,200).',
      },
    },
    applyIt: {
      title: 'Exploiting Mirror Symmetry Around the Vertex',
      prompt:
        'A parabola `y = f(x)` has its vertex at `(3, −8)` and crosses the x-axis (`y = 0`) at `x = 7`. Without even knowing the leading coefficient `a`, where must its **other** x-intercept lie?',
      quiz: {
        prompt: 'Where is the second x-intercept of a parabola with vertex (3, −8) and one root at x = 7?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'At x = −1, because x = 7 sits 4 units right of the axis x = 3, so its mirror partner sits 4 units left (3 − 4 = −1).',
            isCorrect: true,
            feedback: 'Effortless symmetry! Every horizontal slice of a parabola is bisected by the axis of symmetry x = h.',
          },
          {
            id: 'b',
            label: 'At x = −7, because roots of a parabola are always opposites (+r and −r).',
            isCorrect: false,
            feedback: 'Roots are opposites (+r and −r) ONLY when the axis of symmetry is x = 0; here the mirror line is x = 3!',
          },
          {
            id: 'c',
            label: 'At x = 11, stepping another 4 units to the right of x = 7.',
            isCorrect: false,
            feedback: 'x = 7 is already on the right branch; the matching root sits on the opposite side of x = 3.',
          },
          {
            id: 'd',
            label: 'Impossible to tell without knowing the stretch factor a.',
            isCorrect: false,
            feedback: 'Check f(x) = a(x − 3)² − 8: since a(7 − 3)² − 8 = 0 gives a = 0.5, the other root satisfies (x − 3)² = 16 → x = −1!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: '2D Parabolic Trajectories',
        bridgeTitle: 'Gravity Sculpts Every Thrown Ball Into a Parabola',
        explanation: 'Constant horizontal velocity x = vₓt plus downward acceleration y = vᵧt − ½gt² traces an exact parabola in space.',
      },
    ],
  }),

  // M4.5
  buildMathCourseLesson({
    id: 'math-m4-5',
    courseCode: 'M4.5',
    unitId: 'math-m4',
    title: 'Completing the Square & Deriving the Quadratic Formula',
    centralQuestion:
      'Where does the famous Quadratic Formula x = (−b ± √(b² − 4ac)) / (2a) actually come from—and how does one geometric square unlock EVERY quadratic equation?',
    observableOutcome:
      'Complete the square geometrically and algebraically to convert standard form into vertex form and derive the quadratic formula from scratch.',
    interactionSummary:
      'Explore non-integer irrational roots on the Quadratic Explorer where integer factoring cannot reach.',
    prerequisiteIds: ['math-m4-4'],
    prerequisites: ['Vertex form & square roots'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Completing the Square & Quadratic Formula Derivation',
    buildDiscover: {
      title: 'When Roots Aren’t Clean Whole Numbers',
      prompt:
        'Inspect `f(x) = (x − 1)² − 2 = x² − 2x − 1` in the Quadratic Lab below (`a = 1, h = 1, k = −2`). No two integers multiply to `−1` and add to `−2`, yet the curve clearly crosses `y = 0` twice—at `1 − √2 ≈ −0.414` and `1 + √2 ≈ 2.414`!',
      widget: {
        type: 'math-function-explorer',
        mode: 'quadratic',
        initialA: 1,
        initialH: 1,
        initialK: -2,
        promptHint: 'Notice how vertex form (x − 1)² = 2 lets you take square roots ±√2 directly!',
      },
    },
    whyItWorks: {
      title: 'Adding (b/2)² Completes the Missing Corner of a Geometric Square',
      prompt:
        'Al-Khwarizmi (~820 CE) discovered **Completing the Square** visually: take an `x × x` square plus a `bx` strip split into two equal `(b/2) × x` wings on its right and bottom edges. Only one tiny corner square is missing to finish an `(x + b/2)²` square—and its area is **`(b/2)²`**! Doing that exact move once with letters `a, b, c` on `ax² + bx + c = 0` (divide by `a`, add `(b/2a)²` to both sides, take `±√`) **proves the {{term:quadratic-formula|Quadratic Formula}} forever**:',
      formulaReveal: {
        equation: 'x² + bx + (b/2)² = (x + b/2)²     ⇒     x = [ −b ± √(b² − 4ac) ] / (2a)',
        caption: 'Notice BOTH pieces inside the formula: −b/(2a) is the vertex axis, and ±√(b² − 4ac)/(2a) steps symmetrically to both roots!',
      },
      workedExample: {
        title: 'Solving by Completing the Square vs. Quadratic Formula',
        problem: 'Find the exact roots of x² + 6x + 2 = 0.',
        steps: [
          {
            expression: 'x² + 6x = −2   ⇒   x² + 6x + 9 = −2 + 9 = 7   (added (6/2)² = 9 to both sides)',
            explanation: 'Half of +6 is +3, and 3² = 9 completes (x + 3)² on the left side.',
          },
          {
            expression: '(x + 3)² = 7   ⇒   x + 3 = ±√7   ⇒   x = −3 ± √7',
            explanation: 'Take both ± square roots! Quadratic formula gives [−6 ± √(36 − 8)] / 2 = [−6 ± 2√7] / 2 = −3 ± √7 (identical!).',
          },
        ],
        takeaway: 'Never forget the ± when taking square roots of (x + h)² = d: both (+√d)² and (−√d)² equal d!',
      },
      goDeeper: {
        title: 'Why Completing the Square Remains Indispensable at University',
        formula: 'x² − 6x + y² + 4y = 12   ⇔   (x − 3)² + (y + 2)² = 25   (Circle: center (3, −2), r = 5)',
        body: 'Students sometimes ask: "Once I have the quadratic formula, do I still need completing the square?" Yes—constantly! In analytic geometry it reveals the center and radius of circles and ellipses; in calculus it integrates 1 / √(1 − (x − h)²); and in probability it turns exp(−ax² + bx) into a Gaussian bell curve!',
        dimensionalOrEngineeringNote:
          'Golden Ratio φ: Solving x² − x − 1 = 0 via the quadratic formula gives φ = (1 + √5) / 2 ≈ 1.61803.',
      },
    },
    yourTurn: {
      title: 'Complete the Square & Solve',
      prompt:
        'Find the **larger** real solution of `x² − 4x − 1 = 0` (you can enter an exact radical like `2 + sqrt(5)` or a decimal).',
      mathInput: {
        prompt: 'Enter the larger root of x² − 4x − 1 = 0:',
        placeholder: 'e.g. 2 + sqrt(5) or 4.236',
        tolerance: 0.005,
        acceptedAnswers: ['2 + sqrt(5)', '4.23607'],
        misconceptions: [
          {
            match: '2 + sqrt(3)',
            feedback: 'Watch the sign on c = −1! Moving −1 right gives x² − 4x = +1, then adding (−4/2)² = +4 gives (x − 2)² = 1 + 4 = 5 (or b² − 4ac = 16 − 4(1)(−1) = 20)!',
          },
          {
            match: '-2 + sqrt(5)',
            feedback: 'In x = [−b ± √Δ]/(2a) with b = −4, −b is +4 (so +4/2 = +2, not −2)!',
          },
        ],
        hint: '(x − 2)² = 1 + 4 = 5, so x = 2 ± √5.',
        fallbackFeedback: 'Add 1 to both sides (x² − 4x = 1), add 4 to complete (x − 2)² = 5, and take +√5.',
        successFeedback: 'Exact! (x − 2)² = 5 gives x = 2 + √5 ≈ 4.236.',
        keypad: ['sqrt(', ')', '+', '-', '/'],
      },
    },
    applyIt: {
      title: 'Keep Track of Leading Coefficient a When Completing the Square',
      prompt:
        'To rewrite `f(x) = 2x² + 12x + 7` in vertex form, you factor `2` out of the x-terms: `f(x) = 2(x² + 6x + 9) + 7 − ___`. What number must be subtracted outside so `f(x)` stays equivalent?',
      quiz: {
        prompt: 'When you place +9 inside 2(x² + 6x + 9), how much did you actually add to the expression?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '18 (because 2 × 9 = 18), so you must subtract 18 outside to get 2(x + 3)² − 11.',
            isCorrect: true,
            feedback: 'Sharp eye! Every number placed inside 2( ... ) is multiplied by the outer 2, so +9 inside adds +18 overall.',
          },
          {
            id: 'b',
            label: '9, because +9 − 9 = 0 always balances.',
            isCorrect: false,
            feedback: 'Check by expanding 2(x + 3)² − 2 = 2x² + 12x + 16 ≠ 2x² + 12x + 7! The outer 2 doubled the +9 into +18.',
          },
          {
            id: 'c',
            label: '36, because (12 / 2)² equals 36.',
            isCorrect: false,
            feedback: 'Inside the factored parentheses the coefficient is 6, so (6/2)² = 9 inside, multiplied by 2 = 18.',
          },
          {
            id: 'd',
            label: '4.5, from dividing 9 by the leading factor 2.',
            isCorrect: false,
            feedback: 'The factor 2 multiplies the +9 rather than dividing it: 2 × 9 = 18.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'House of Wisdom & Collective Learning',
        bridgeTitle: 'From Baghdad Geometry to Global Algebra',
        explanation: 'Al-Khwarizmi’s geometric square-completion treatise (al-jabr) gave the entire field of Algebra its name.',
      },
    ],
  }),

  // M4.6
  buildMathCourseLesson({
    id: 'math-m4-6',
    courseCode: 'M4.6',
    unitId: 'math-m4',
    title: 'The Discriminant: Two Roots, One Root, or Complex Numbers',
    centralQuestion:
      'What happens geometrically when a parabola never touches the x-axis—and how does defining i² = −1 complete algebra so EVERY polynomial has roots?',
    observableOutcome:
      'Use the discriminant Δ = b² − 4ac to classify roots visually and algebraically, and perform basic arithmetic with complex numbers a + bi.',
    interactionSummary:
      'Lift k above 0 in the Quadratic Explorer to watch two real roots merge into one tangent root and split into complex conjugates.',
    prerequisiteIds: ['math-m4-5'],
    prerequisites: ['Quadratic formula'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Discriminant & Complex Conjugates',
    buildDiscover: {
      title: 'Lift the Parabola Off the x-Axis to Watch Δ Change Sign',
      prompt:
        'Slide `k` from `−2` → `0` → `+2` in the Quadratic Lab below (`a = 1, h = 1`). Watch the {{term:discriminant|discriminant}} `Δ = b² − 4ac` and the roots readout as the curve crosses twice (`Δ > 0`), kisses once (`Δ = 0`), and floats above the x-axis (`Δ < 0`)!',
      widget: {
        type: 'math-function-explorer',
        mode: 'quadratic',
        initialA: 1,
        initialH: 1,
        initialK: 2,
        promptHint: 'At k = +2 (x² − 2x + 3), Δ = −8 < 0 and the complex roots appear as 1 ± 1.414i!',
      },
    },
    whyItWorks: {
      title: 'Δ = b² − 4ac Decides the Geometry; i² = −1 Completes the Number System',
      prompt:
        'Inside `x = (−b ± √Δ) / (2a)`, the expression **`Δ = b² − 4ac`** sits right under the square root: **(1) `Δ > 0`** gives two distinct real x-intercepts; **(2) `Δ = 0`** collapses `±√0` to `0`, leaving **one repeated tangent root** `x = −b/(2a)`; **(3) `Δ < 0`** means zero real x-intercepts! Rather than giving up on `√(−1)`, mathematicians defined the imaginary unit **`i` with `i² = −1`**—extending real numbers onto the 2D **complex plane `a + bi`**, where `Δ < 0` yields a clean **complex conjugate pair** `p ± qi`!',
      formulaReveal: {
        equation: 'Δ = b² − 4ac :   Δ > 0 (2 real)   |   Δ = 0 (1 repeated real)   |   Δ < 0 (p ± qi,  i² = −1)',
        caption: 'Adding and multiplying a + bi follows ordinary algebra with the single extra rule i² = −1.',
      },
      workedExample: {
        title: 'Complex Roots & Conjugate Multiplication',
        problem: '(a) Solve x² − 2x + 5 = 0 over ℂ. (b) Multiply the conjugate pair (1 + 2i)(1 − 2i).',
        steps: [
          {
            expression: '(a)  Δ = (−2)² − 4(1)(5) = 4 − 20 = −16   ⇒   x = (2 ± √(−16)) / 2 = (2 ± 4i) / 2 = 1 ± 2i',
            explanation: 'Since √(−16) = √16 · √(−1) = 4i, divide both real and imaginary parts by 2.',
          },
          {
            expression: '(b)  (1 + 2i)(1 − 2i) = 1² − (2i)² = 1 − 4i² = 1 − 4(−1) = 5',
            explanation: 'Difference of squares cancels the imaginary cross-terms, and −4i² becomes +4!',
          },
        ],
        takeaway: 'Notice (x − (1 + 2i))(x − (1 − 2i)) expands back to x² − 2x + 5 with purely real coefficients!',
      },
      goDeeper: {
        title: 'Why Engineers & Physicists Use Complex Numbers Every Day',
        formula: 'Euler’s Formula:   e^{iθ} = cos(θ) + i·sin(θ)',
        body: '"Imaginary" is a historical misnomer—complex numbers are just 2D numbers where multiplying by i rotates a vector 90° counterclockwise (so two 90° turns give i² = −1, a 180° flip!). Electrical engineers model AC circuits with impedance Z = R + jX, and quantum mechanics writes every electron state ψ using complex amplitudes!',
        dimensionalOrEngineeringNote:
          'Damped springs & RLC circuits: Δ > 0 is overdamped (slow decay), Δ = 0 is critically damped, and Δ < 0 oscillates!',
      },
    },
    yourTurn: {
      title: 'Tune c for Tangency (One Repeated Root)',
      prompt:
        'For what positive value of `c` does the parabola `y = x² − 10x + c` touch the x-axis at **exactly one** tangent point (`Δ = 0`)?',
      mathInput: {
        prompt: 'Solve Δ = (−10)² − 4(1)(c) = 0 for c:',
        placeholder: 'e.g. 25',
        acceptedAnswers: ['25'],
        misconceptions: [
          {
            match: '5',
            feedback: 'x = 5 is where the parabola touches the x-axis ((x − 5)² = 0); expand (x − 5)² = x² − 10x + 25 to read c!',
          },
          {
            match: '100',
            feedback: '100 is b²; divide 100 by 4a = 4 so 100 − 4c = 0!',
          },
        ],
        hint: 'Set b² − 4ac = 100 − 4c = 0.',
        fallbackFeedback: 'Solve 100 − 4c = 0 for c.',
        successFeedback: 'Exact! c = 25 makes y = (x − 5)², kissing the x-axis cleanly at x = 5.',
      },
    },
    applyIt: {
      title: 'Simplifying Complex Multiplication Using i² = −1',
      prompt:
        'Apply the distributive law and `i² = −1` carefully to simplify `(3 + 2i)(3 − 2i)`.',
      quiz: {
        prompt: 'What is the exact value of (3 + 2i)(3 − 2i)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '13, because 3² − (2i)² = 9 − 4i² = 9 − 4(−1) = 9 + 4.',
            isCorrect: true,
            feedback: 'Spot on! Every complex conjugate product (a + bi)(a − bi) equals the positive real number a² + b².',
          },
          {
            id: 'b',
            label: '5, from computing 3² − 2² = 9 − 4 while forgetting i² = −1.',
            isCorrect: false,
            feedback: 'Watch the i²! Subtracting 4i² means subtracting 4(−1) = −4, which adds +4 to 9.',
          },
          {
            id: 'c',
            label: '9 − 4i, treating i² as if it remained i.',
            isCorrect: false,
            feedback: '(2i)(−2i) = −4i² = +4, a pure real number with zero imaginary part.',
          },
          {
            id: 'd',
            label: '9 + 12i − 4 = 5 + 12i, keeping the cross-terms instead of canceling −6i + 6i.',
            isCorrect: false,
            feedback: '5 + 12i is (3 + 2i)²; here the opposite signs +2i and −2i cancel −6i + 6i = 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'AC Impedance & Resonance',
        bridgeTitle: 'Complex Numbers Power AC Circuit Analysis',
        explanation: 'Electrical engineers write j² = −1 (using j so i stays current!) to track voltage-current phase shifts algebraically.',
      },
    ],
  }),

  // M4.7
  buildMathCourseLesson({
    id: 'math-m4-7',
    courseCode: 'M4.7',
    unitId: 'math-m4',
    title: 'Polynomials of Higher Degree: Roots, Turning Points & End Behavior',
    centralQuestion:
      'How can you sketch the overall shape of a 3rd-, 4th-, or 5th-degree polynomial in ten seconds just from its leading term and factored roots?',
    observableOutcome:
      'Determine polynomial end behavior from degree and leading sign, distinguish crossing vs. bouncing root multiplicities, and apply the Remainder/Factor Theorem.',
    interactionSummary:
      'Slide roots r₁, r₂, r₃ and flip the leading sign in the Cubic Polynomial Lab to observe crossings, bounces, and end behavior.',
    prerequisiteIds: ['math-m4-6'],
    prerequisites: ['Quadratics & factoring'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Polynomial Degree, Multiplicity & End Behavior',
    buildDiscover: {
      title: 'Slide Three Cubic Roots—Then Merge Two Together!',
      prompt:
        'Explore `P(x) = a(x − r₁)(x − r₂)(x − r₃)` in the Polynomial Lab below. First watch three distinct roots cross the x-axis; then set **`r₂ = r₃ = 2`** (creating a squared factor `(x − 2)²`) and watch the curve **bounce** tangentially at `x = 2`!',
      widget: {
        type: 'math-function-explorer',
        mode: 'polynomial',
        initialA: 1,
        initialRoots: [-2, 0, 2],
        promptHint: 'Try setting r₂ = 2 and r₃ = 2 to see odd multiplicity (cross at −2) vs. even multiplicity (bounce at +2)!',
      },
    },
    whyItWorks: {
      title: 'Leading Term Governs Far Away; Multiplicity Governs Each Root',
      prompt:
        'For any degree-`n` polynomial `P(x) = aₙxⁿ + … + a₀`: **(1) End Behavior (`|x|` huge)**: `aₙxⁿ` dominates every lower power (at `x = 100`, `x³ = 1,000,000` dwarfs `50x²`!), so **even degree** acts like `±x²` (both ends match) while **odd degree** acts like `±x³` (opposite ends—guaranteeing every odd-degree polynomial crosses `y = 0` at least once!); **(2) Turning Points**: at most `n − 1` peaks/valleys; **(3) Multiplicity**: a factor `(x − r)ᵏ` **crosses** the axis when `k` is odd (sign flips) and **bounces** tangentially when `k` is even (sign stays the same!).',
      formulaReveal: {
        equation: 'Factor Theorem:  P(r) = 0   ⇔   (x − r) divides P(x)     |     Degree n ⇒ ≤ n roots, ≤ n − 1 turns',
        caption: 'Odd multiplicity k crosses the x-axis; even multiplicity k bounces off the x-axis.',
      },
      workedExample: {
        title: 'Using the Factor Theorem to Break Down a Cubic',
        problem: 'Verify that x = 2 is a root of P(x) = x³ − 4x² + x + 6, then find the remaining two roots.',
        steps: [
          {
            expression: 'P(2) = 8 − 16 + 2 + 6 = 0   ⇒   (x − 2) is an exact factor!',
            explanation: 'Evaluating P(2) = 0 proves P(x) = (x − 2) · Q(x) with zero remainder.',
          },
          {
            expression: 'x³ − 4x² + x + 6 = (x − 2)(x² − 2x − 3) = (x − 2)(x − 3)(x + 1)',
            explanation: 'Divide out (x − 2) to get quadratic x² − 2x − 3, which factors into roots x = 3 and x = −1.',
          },
        ],
        takeaway: 'Once you spot one root r of a cubic, polynomial division drops the problem down to a quadratic you already know how to solve!',
      },
      goDeeper: {
        title: 'Gauss’s Fundamental Theorem of Algebra',
        formula: 'Every degree-n polynomial (n ≥ 1) factors completely over ℂ into n linear factors (counting multiplicity)',
        body: 'Notice how remarkable it is that we do NOT need to invent a brand-new "hyper-imaginary" number for degree 3, 4, or 100! Carl Friedrich Gauss proved in 1799 that the complex numbers ℂ are algebraically closed: every degree-n polynomial has exactly n roots in ℂ.',
        dimensionalOrEngineeringNote:
          'Computer graphics: Fonts, SVG icons, and Pixar animation paths use piecewise cubic polynomials ("Bézier splines") because cubics are the lowest degree that can bend with an inflection point!',
      },
    },
    yourTurn: {
      title: 'Apply the Remainder & Factor Theorem',
      prompt:
        'Suppose `P(x) = x³ + kx² − 5x + 6` has `(x − 2)` as an exact factor (meaning `P(2) = 0`). Find the constant `k`.',
      mathInput: {
        prompt: 'Solve P(2) = 2³ + k(2)² − 5(2) + 6 = 0 for k:',
        placeholder: 'e.g. -1',
        acceptedAnswers: ['-1'],
        misconceptions: [
          {
            match: '1',
            feedback: 'Check signs: 8 + 4k − 10 + 6 = 4k + 4 = 0, so 4k = −4 → k = −1!',
          },
          {
            match: '-2',
            feedback: 'Remember 2² = 4 multiplies k: 8 + 4k − 10 + 6 = 0 gives 4k = −4.',
          },
        ],
        hint: 'Substitute x = 2: 8 + 4k − 10 + 6 = 0.',
        fallbackFeedback: 'Evaluate 8 + 4k − 10 + 6 = 0 and solve for k.',
        successFeedback: 'Exact! With k = −1, P(x) = x³ − x² − 5x + 6 = (x − 2)(x² + x − 3).',
      },
    },
    applyIt: {
      title: 'Reading Multiplicity & Degree From a Graph',
      prompt:
        'A smooth polynomial graph falls to `−∞` on the far left, **crosses** the x-axis at `x = −3`, and **bounces** tangentially off the x-axis at `x = 1` before rising to `+∞` on the far right.',
      quiz: {
        prompt: 'Which factored formula matches all of those features (crosses at −3, bounces at +1, rises right)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'P(x) = (x + 3)(x − 1)², which has odd degree 3, positive lead, odd power at −3, and even power at +1.',
            isCorrect: true,
            feedback: 'Spot on! Degree 1 + 2 = 3 gives opposite ends (−∞ left, +∞ right), (x + 3)¹ crosses, and (x − 1)² bounces.',
          },
          {
            id: 'b',
            label: 'P(x) = (x + 3)²(x − 1), which bounces at −3 and crosses at +1.',
            isCorrect: false,
            feedback: 'That swaps the multiplicities: (x + 3)² would bounce at x = −3 instead of x = 1!',
          },
          {
            id: 'c',
            label: 'P(x) = −(x + 3)(x − 1)², with a negative leading coefficient.',
            isCorrect: false,
            feedback: 'For large positive x, −x³ plunges toward −∞ on the right rather than rising toward +∞.',
          },
          {
            id: 'd',
            label: 'P(x) = (x − 3)(x + 1)², matching the signs directly without (x − r).',
            isCorrect: false,
            feedback: 'Remember root r corresponds to factor (x − r), so root −3 requires (x + 3) and root +1 requires (x − 1)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Polynomial Time Complexity O(nᵏ)',
        bridgeTitle: 'Leading Term Dominance Is Big-O Analysis',
        explanation: 'Computer scientists drop lower-order terms in 3n³ + 50n² + 100 → O(n³) for the exact reason leading terms govern polynomial end behavior!',
      },
    ],
  }),

  // M4.8
  buildMathCourseLesson({
    id: 'math-m4-8',
    courseCode: 'M4.8',
    unitId: 'math-m4',
    title: 'Rational Functions, Removable Holes & Asymptotes',
    centralQuestion:
      'What happens when you divide one polynomial by another—and why do some zeros in the denominator shoot to ±∞ while others leave a tiny pinhole?',
    observableOutcome:
      'Find domain restrictions, distinguish removable holes from vertical asymptotes, and determine horizontal end-behavior asymptotes of rational functions.',
    interactionSummary:
      'Slide vertical and horizontal asymptotes in the Rational Function Explorer to see blow-up near x = c and leveling off as |x| → ∞.',
    prerequisiteIds: ['math-m4-7'],
    prerequisites: ['Factoring polynomials & fractions'],
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'Precalculus · Rational Functions, Holes & Asymptotes',
    buildDiscover: {
      title: 'Explore Vertical Blow-Up and Horizontal Leveling',
      prompt:
        'Slide the vertical asymptote `x = c` and horizontal asymptote `y = a` in the Rational Explorer below. Watch how dividing by a tiny number `(x − c)` near `c` shoots outputs to `±∞`, while huge `|x|` makes `k / (x − c)` vanish toward `0` so the curve settles onto `y = a`!',
      widget: {
        type: 'math-function-explorer',
        mode: 'rational',
        initialA: 2,
        initialAsymptoteX: 1,
        initialK: 1,
        promptHint: 'Notice two distinct stories: local blow-up near x = 1 vs. global leveling toward y = 2 far out!',
      },
    },
    whyItWorks: {
      title: 'Factor Both Top and Bottom BEFORE Naming Asymptotes!',
      prompt:
        'A **rational function** `R(x) = P(x) / Q(x)` is undefined wherever `Q(x) = 0`. Factoring both `P` and `Q` separates two dramatically different behaviors at `Q(c) = 0`: **(1) Shared factor `(x − c)` cancels** (e.g. `(x² − 4)/(x − 2) = x + 2` for `x ≠ 2`) → **Removable Hole** at `(c, simplified value)`! **(2) Factor `(x − c)` remains in the denominator** (nonzero ÷ `0`) → **Vertical {{term:asymptote|Asymptote}} `x = c`** (`R(x) → ±∞`)! And as `|x| → ∞`, compare leading terms `aₙxⁿ / bₘxᵐ`: if `n < m`, `y = 0`; if `n = m`, **`y = aₙ / bₘ`**; if `n > m`, `R(x)` grows without bound.',
      formulaReveal: {
        equation: 'Hole: 0/0 cancels     |     VA: nonzero / 0     |     HA (|x|→∞): compare leading terms aₙxⁿ / bₘxᵐ',
        caption: 'Always find domain exclusions BEFORE canceling shared factors—canceling hides the hole at x = c!',
      },
      workedExample: {
        title: 'Separating a Hole From a Vertical Asymptote',
        problem: 'Analyze all discontinuities and the horizontal asymptote of R(x) = (2x² − 8) / (x² − x − 2).',
        steps: [
          {
            expression: 'R(x) = 2(x − 2)(x + 2) / [ (x − 2)(x + 1) ]   (Domain: x ≠ 2, x ≠ −1)',
            explanation: 'Factor top and bottom completely and record BOTH excluded x-values first.',
          },
          {
            expression: 'For x ≠ 2: R(x) = 2(x + 2)/(x + 1)  ⇒  Hole at (2, 8/3),  VA at x = −1,  HA at y = 2/1 = 2',
            explanation: '(x − 2) cancels → hole at y = 2(4)/3 = 8/3; (x + 1) stays → VA x = −1; equal degrees 2x²/x² → HA y = 2.',
          },
        ],
        takeaway: 'Vertical asymptotes can NEVER be crossed (R(c) is undefined), whereas a curve CAN cross its horizontal asymptote at finite x—HA only describes the far ends |x| → ∞!',
      },
      goDeeper: {
        title: 'Direct Bridge to Limits & Derivatives in Calculus',
        formula: 'lim_{x→2} (x² − 4)/(x − 2) = 4   is the EXACT prototype of a derivative 0/0 limit!',
        body: 'Every single derivative you compute in university calculus is a rational-style 0/0 limit where (x − a) or h cancels cleanly, turning an undefined 0/0 point into a crisp finite removable-hole height! Meanwhile, in enzyme kinetics (Michaelis–Menten v = V_max·[S] / (K_m + [S])), the horizontal asymptote y = V_max represents physical saturation when every enzyme active site is busy.',
        dimensionalOrEngineeringNote:
          'Thin-lens law 1/d_i = 1/f − 1/d_o = (d_o − f)/(f·d_o) has a vertical asymptote right at the focal point d_o = f!',
      },
    },
    yourTurn: {
      title: 'Find the Long-Run Horizontal Asymptote',
      prompt:
        'A drug concentration saturation model is `C(d) = (12d + 5) / (3d + 10)` mg/L for dose `d ≥ 0`. What ceiling concentration `y` (the horizontal asymptote) does `C(d)` approach for very large doses `d → ∞`?',
      mathInput: {
        prompt: 'Enter the horizontal asymptote value of (12d + 5) / (3d + 10):',
        placeholder: 'e.g. 4',
        unitSuffix: 'mg/L',
        acceptedAnswers: ['4'],
        misconceptions: [
          {
            match: '0.5',
            feedback: '0.5 mg/L is the y-intercept C(0) = 5/10! For huge d, the linear terms 12d / 3d dominate the constants 5 and 10.',
          },
          {
            match: '0',
            feedback: 'y = 0 happens when the denominator has HIGHER degree than the numerator; here both have degree 1 (12d / 3d)!',
          },
        ],
        hint: 'Compare the leading highest-power terms on top and bottom: 12d / 3d.',
        fallbackFeedback: 'Divide the leading coefficients 12 ÷ 3 for equal-degree polynomials.',
        successFeedback: 'Exact! Dividing top and bottom by d gives (12 + 5/d) / (3 + 10/d) → 12/3 = 4 mg/L.',
      },
    },
    applyIt: {
      title: 'Hole vs. Vertical Asymptote in Factored Form',
      prompt:
        'Examine `f(x) = (x − 3) / (x² − 9)` near `x = 3` and `x = −3`.',
      quiz: {
        prompt: 'What happens on the graph of f(x) = (x − 3) / (x² − 9) at x = 3 and x = −3?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Removable hole at (3, 1/6) because (x − 3) cancels to 1/(x + 3), and a vertical asymptote at x = −3.',
            isCorrect: true,
            feedback: 'Textbook precision! x² − 9 = (x − 3)(x + 3); canceling (x − 3) leaves 1/(x + 3) = 1/6 at x → 3 and blows up at x = −3.',
          },
          {
            id: 'b',
            label: 'Vertical asymptotes at BOTH x = 3 and x = −3, because x² − 9 = 0 at both points.',
            isCorrect: false,
            feedback: 'At x = 3, BOTH numerator and denominator hit 0 (0/0), so (x − 3) cancels into a quiet hole at height 1/6 rather than blowing up!',
          },
          {
            id: 'c',
            label: 'An x-intercept at (3, 0) because the numerator x − 3 equals 0 at x = 3.',
            isCorrect: false,
            feedback: '3² − 9 = 0 makes f(3) = 0/0 undefined—a function cannot have an x-intercept where its denominator is zero!',
          },
          {
            id: 'd',
            label: 'Removable hole at (3, 0) and vertical asymptote at x = −3.',
            isCorrect: false,
            feedback: 'Careful canceling (x − 3)/(x − 3) leaves 1 on top (1/(x + 3) → 1/6), not 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Enzyme Saturation Curves',
        bridgeTitle: 'Rational Functions Model Biological Ceilings',
        explanation: 'Nutrient uptake and enzyme rates follow rational curves v = V_max·x / (K + x), rising linearly at first then leveling at HA y = V_max.',
      },
    ],
  }),
];
