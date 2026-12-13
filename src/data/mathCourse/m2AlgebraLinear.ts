import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M2_ALGEBRA_LINEAR_LESSONS: Lesson[] = [
  // M2.1
  buildMathCourseLesson({
    id: 'math-m2-1',
    courseCode: 'M2.1',
    unitId: 'math-m2',
    title: 'Variables, Patterns & Writing Algebraic Expressions',
    centralQuestion:
      'How can a single short algebraic rule describe the 100th step of a growing pattern without counting one step at a time?',
    observableOutcome:
      'Translate visual patterns and verbal relationships into algebraic expressions and evaluate them accurately using order of operations.',
    interactionSummary:
      'Test step-by-step growth rules in the Linked Table & Graph Lab to see how constant step size becomes the coefficient of n.',
    prerequisiteIds: ['math-m1-7'],
    prerequisites: ['Signed arithmetic & exponents'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra · Variables, Expressions & Pattern Generalization',
    buildDiscover: {
      title: 'How an Equation Becomes an XY Graph',
      prompt:
        'An **XY graph** pairs two numbered lines meeting at `(0, 0)`: the horizontal **`x`-axis** shows your **input** (`Step n`), and the vertical **`y`-axis** shows your **output** (`Tiles`). To graph `y = m·x + b`, pick any `x`, calculate `y`, move across `x` and up/down `y` to plot `(x, y)`, and connect the dots. Why are XY graphs so helpful? One picture instantly reveals your starting height `b`, how steep the step-by-step growth `m` is, and every future or in-between value at a glance!',
      widget: {
        type: 'math-linear-lab',
        mode: 'pattern-table',
        initialM: 3,
        initialB: 1,
        xLabel: 'Step n',
        yLabel: 'Tiles',
        promptHint:
          'Tap any row in the table (like x = 2 → y = 7) to watch how (x, y) is plotted from (0, 0), then adjust m and b to see the whole line tilt or shift!',
      },
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'René Descartes, Ancient Greek Motion & What Steepness Represents',
      prompt:
        'Ancient Greek mathematicians like Euclid mastered **frozen shapes**—circles and triangles that never move—yet struggled for centuries to describe **changing motion** because static shapes had nowhere to put flowing time. In 1637, **René Descartes** solved the puzzle by crossing a horizontal **Time `t` axis** with a vertical **Distance `d` axis**. On a distance-versus-time graph, **how steep the line is (its slope) represents speed**: a flat line means standing still (`0 m/s`), a steeper line means moving faster, and a speeding-up ball bends into an upward curve!',
      widget: {
        type: 'math-linear-lab',
        mode: 'descartes-motion',
        initialM: 1.5,
        initialB: 0,
        initialMotionPreset: 'walk',
      },
    },
    whyItWorks: {
      title: 'A Variable Represents Any Input in a General Rule',
      prompt:
        'In arithmetic, numbers are fixed snapshots; in algebra, a {{term:variable|variable}} like `n` or `x` stands for an **arbitrary number** so we can write one general blueprint for infinitely many cases. If building connected squares takes `1` starter matchstick plus `3` new matchsticks per square, `n` squares require `3n + 1` matchsticks—giving Step `100` instantly (`3(100) + 1 = 301`)! Standard precedence (exponents before multiplication/division before addition/subtraction) ensures everyone reads `3n + 1` identically.',
      formulaReveal: {
        equation: 'Total(n) = (Starting Value b) + (Change per Step m) · n',
        caption: 'Repeated addition of m across n steps compresses cleanly into multiplication m·n.',
      },
      workedExample: {
        title: 'Translating a Pricing Rule Into Algebra',
        problem: 'A concert ticket service charges $35 per ticket plus a single $8 order fee. Write the cost expression for t tickets and evaluate for t = 4.',
        steps: [
          {
            expression: 'Cost(t) = 35t + 8',
            explanation: 'Only the $35 ticket price repeats t times; the $8 order fee happens once per order.',
          },
          {
            expression: 'Cost(4) = 35(4) + 8 = 140 + 8 = $148',
            explanation: 'Substitute t = 4, multiply 35 × 4 first, then add 8.',
          },
        ],
        takeaway: 'Ask which number repeats per unit (it multiplies the variable) and which happens once (the constant term).',
      },
      goDeeper: {
        title: 'Why Multiplication Precedes Addition in Algebra',
        formula: '3x² + 5x + 2  =  (3 · (x²)) + (5 · x) + 2',
        body: 'Order of operations is not an arbitrary classroom rule—it was designed so polynomials can be written cleanly without drowning in parentheses! Because powers bind tightest, then multiplication, then addition, a quadratic like 3x² + 5x + 2 needs zero parentheses.',
        dimensionalOrEngineeringNote:
          'Units check: In 35t + 8, ($35/ticket) × (t tickets) has units of dollars, matching the $8 fee so addition is dimensionally valid.',
      },
    },
    yourTurn: {
      title: 'Write the Algebraic Rule for a Growing Pattern',
      prompt:
        'A honeycomb border uses `6` hexagons on Stage 1, `10` on Stage 2, `14` on Stage 3, and `18` on Stage 4 (adding `4` every stage). Write an algebraic expression in `n` for Stage `n`.',
      mathInput: {
        prompt: 'Enter an expression in n for Stage n (where n = 1 gives 6):',
        placeholder: 'e.g. 4n + 2',
        mode: 'algebraic',
        acceptedAnswers: ['4n + 2', '6 + 4(n - 1)'],
        misconceptions: [
          {
            match: '4n + 6',
            feedback: 'Test n = 1: 4(1) + 6 = 10, not 6! Step back from Stage 1 (6) by 4 to find Stage 0 (2), or use 6 + 4(n − 1).',
          },
          {
            match: '6n',
            feedback: 'Test n = 2: 6(2) = 12, but Stage 2 has 10 hexagons. Only +4 is added per stage, not +6!',
          },
        ],
        hint: 'Adding 4 per stage means 4n; plug in n = 1 to see what constant makes 4(1) + b = 6.',
        fallbackFeedback: 'Check your expression at n = 1 (should give 6) and n = 2 (should give 10).',
        successFeedback: 'Spot on! Both 4n + 2 and 6 + 4(n − 1) describe the exact same pattern.',
        keypad: ['n', '+', '-', '(', ')'],
      },
    },
    applyIt: {
      title: 'Catching Subtraction Order in Verbal Translations',
      prompt:
        'Addition is commutative (`x + 5 = 5 + x`), but subtraction is **not** (`x − 5 ≠ 5 − x`). Translate carefully!',
      quiz: {
        prompt: 'Which expression accurately represents “5 less than triple a number x”?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '3x − 5, because you start with triple x and subtract 5 from it.',
            isCorrect: true,
            feedback: 'Exact! Test x = 10: triple 10 is 30, and 5 less than 30 is 25 = 3(10) − 5.',
          },
          {
            id: 'b',
            label: '5 − 3x, because the word “5” appears first in the English sentence.',
            isCorrect: false,
            feedback: '“5 less than A” means A − 5 (at x = 10, 5 − 30 = −25 instead of +25!).',
          },
          {
            id: 'c',
            label: '3(x − 5), because you subtract 5 from x before tripling.',
            isCorrect: false,
            feedback: '3(x − 5) = 3x − 15 represents “triple the quantity (5 less than x).”',
          },
          {
            id: 'd',
            label: '3x < 5, because “less than” always means an inequality symbol.',
            isCorrect: false,
            feedback: '“Is less than” compares two sides (3x < 5); “5 less than 3x” specifies a quantity 5 units smaller (3x − 5).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Galileo’s Ramps & The Clockwork Universe',
        bridgeTitle: 'Descartes’ Grid Unlocked Galileo’s Rolling Ramps',
        explanation:
          'See how Galileo timed bronze balls with a leaking water bucket to discover the curved d ∝ t² motion law that Descartes’ coordinate axes made visible!',
        targetLessonId: 'phys-c-7-1',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Program Variables & Formulas',
        bridgeTitle: 'Variables Power Every Function in Code',
        explanation: 'Writing Cost(t) = 35*t + 8 in math is the exact blueprint for writing a reusable function in Python.',
      },
    ],
  }),

  // M2.2
  buildMathCourseLesson({
    id: 'math-m2-2',
    courseCode: 'M2.2',
    unitId: 'math-m2',
    title: 'The Distributive Property & Equivalent Expressions',
    centralQuestion:
      'Why does a(b + c) always equal ab + ac—and why can we combine 3x + 5x into 8x, yet never combine 3x + 5x² into 8x³?',
    observableOutcome:
      'Expand and factor expressions using the area model of the distributive property and simplify by combining like terms.',
    interactionSummary:
      'Manipulate partitioned rectangles on the Distributive Area Lab to see why width multiplies every inner section.',
    prerequisiteIds: ['math-m2-1'],
    prerequisites: ['Variables & area of a rectangle'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra · Distributive Property, Factoring & Like Terms',
    buildDiscover: {
      title: 'Split One Rectangle Into Two Matching Pieces',
      prompt:
        'Explore `a(b + c)` on the visual model below. Whether you add the top width `(b + c)` first and multiply by height `a`, or find each sub-rectangle `ab` and `ac` separately and add them, the total area never changes!',
      widget: {
        type: 'math-balance-scale',
        mode: 'distributive',
        a: 3,
        b: 4,
        c: 2,
        promptHint: 'Compare 3 × (4 + 2) = 18 against 3×4 + 3×2 = 12 + 6 = 18.',
      },
    },
    whyItWorks: {
      title: 'Expanding Distributes; Factoring Collects Common Units',
      prompt:
        'Two algebraic expressions are **equivalent** if they produce the exact same value for *every* input `x`. Running the {{term:distributive-property|distributive property}} forward (`3(x + 4) = 3x + 12`) **expands** groups; running it in reverse (`3x + 5x = (3 + 5)x = 8x`) **factors** and combines **like terms**! Notice why `3x + 5x²` cannot merge into one term: `x` is a 1D length while `x²` is a 2D square—different units unless you factor `x(3 + 5x)`.',
      formulaReveal: {
        equation: 'a(b + c) = ab + ac     and     −(b − c) = −b + c',
        caption: 'A factor outside parentheses multiplies EVERY term inside—including signs!',
      },
      workedExample: {
        title: 'Distributing a Negative Multiplier & Combining Like Terms',
        problem: 'Simplify 5x − 2(3x − 4) into its cleanest equivalent form.',
        steps: [
          {
            expression: '5x − 2(3x − 4) = 5x + (−2)(3x) + (−2)(−4) = 5x − 6x + 8',
            explanation: 'Distribute the entire −2 across both 3x and −4; notice (−2)(−4) becomes +8!',
          },
          {
            expression: '(5 − 6)x + 8 = −x + 8',
            explanation: 'Combine the like x-terms (5x − 6x = −x) and test x = 1 in both forms: 5 − 2(−1) = 7 and −1 + 8 = 7.',
          },
        ],
        takeaway: 'Quick plug-in check: testing x = 0 or x = 1 immediately catches sign mistakes when simplifying!',
      },
      goDeeper: {
        title: 'Mental-Math Superpower Built on Distribution',
        formula: '7 × 98 = 7 × (100 − 2) = 700 − 14 = 686',
        body: 'Fast mental calculation is pure algebra in disguise! Rewriting 98 as (100 − 2) or 43 × 12 as 43 × (10 + 2) = 430 + 86 = 516 uses the distributive law to turn awkward multiplications into instant round numbers.',
        dimensionalOrEngineeringNote:
          'Classic warning: Exponents do NOT distribute over addition—(a + b)² = (a + b)(a + b) = a² + 2ab + b², never a² + b²!',
      },
    },
    yourTurn: {
      title: 'Expand and Simplify an Algebraic Expression',
      prompt:
        'Distribute carefully (watch the minus sign!) and combine like terms: `4(2x + 3) − 3(x − 1)`.',
      mathInput: {
        prompt: 'Write the simplified expression for 4(2x + 3) − 3(x − 1):',
        placeholder: 'e.g. 5x + 15',
        mode: 'algebraic',
        acceptedAnswers: ['5x + 15', '5(x + 3)'],
        misconceptions: [
          {
            match: '5x + 9',
            feedback: 'Careful on the final term: (−3) × (−1) = +3, so 12 + 3 = 15 rather than 12 − 3 = 9!',
          },
          {
            match: '5x + 2',
            feedback: 'Make sure 4 multiplies BOTH 2x and +3 (giving 8x + 12), not just 2x!',
          },
        ],
        hint: '4(2x + 3) = 8x + 12, and −3(x − 1) = −3x + 3.',
        fallbackFeedback: 'Distribute 4 across (2x + 3) and −3 across (x − 1), then combine x-terms and constants.',
        successFeedback: 'Clean algebra! 8x + 12 − 3x + 3 simplifies to 5x + 15.',
        keypad: ['x', '+', '-', '(', ')'],
      },
    },
    applyIt: {
      title: 'Equivalent Factoring in Perimeter Formulas',
      prompt:
        'A rectangular solar array has length `L` and width `W`. Four engineers write formulas for its perimeter. Which expression is **NOT** equivalent to the true perimeter?',
      quiz: {
        prompt: 'Which expression is NOT equivalent to the perimeter of a rectangle with sides L and W?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '2L + W, because the multiplier 2 was not distributed to the width W.',
            isCorrect: true,
            feedback: 'Caught it! 2(L + W) expands to 2L + 2W; leaving W unmultiplied misses one entire width edge.',
          },
          {
            id: 'b',
            label: '2(L + W), grouping one length-plus-width L-shape and doubling it.',
            isCorrect: false,
            feedback: '2(L + W) = 2L + 2W is completely valid and equivalent!',
          },
          {
            id: 'c',
            label: 'L + W + L + W, walking around all four sides in order.',
            isCorrect: false,
            feedback: 'Combining like terms gives (L + L) + (W + W) = 2L + 2W—exact perimeter.',
          },
          {
            id: 'd',
            label: '2L + 2W, summing the two lengths and the two widths.',
            isCorrect: false,
            feedback: '2L + 2W is the standard expanded perimeter formula.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Boolean Distributive Laws',
        bridgeTitle: 'Factoring Simplifies Digital Logic Circuits',
        explanation: 'Hardware engineers factor A·B + A·C into A·(B + C) to build computer chips with fewer logic gates.',
      },
    ],
  }),

  // M2.3
  buildMathCourseLesson({
    id: 'math-m2-3',
    courseCode: 'M2.3',
    unitId: 'math-m2',
    title: 'Equality as Balance: Solving Multi-Step Equations',
    centralQuestion:
      'Why does performing the exact same operation on both sides of an equation unwrap an unknown variable without ever guessing?',
    observableOutcome:
      'Solve multi-step linear equations systematically using inverse operations while preserving balance, and verify solutions by substitution.',
    interactionSummary:
      'Remove matching weights and divide equal groups on the Algebra Balance Scale to isolate x step by step.',
    prerequisiteIds: ['math-m2-2'],
    prerequisites: ['Inverse operations & distributive property'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra · Linear Equations in One Variable',
    buildDiscover: {
      title: 'Unwrap the Mystery Box While Keeping the Beam Level',
      prompt:
        'Use the interactive {{term:linear-equation|balance scale}} below (`3x + 2 = 14`). Notice what happens if you remove weights from only one pan versus **both** pans equally—and how undoing `+ 2` first makes dividing by `3` effortless!',
      widget: {
        type: 'math-balance-scale',
        mode: 'equation',
        a: 3,
        b: 2,
        c: 14,
        promptHint: 'Subtract 2 from both pans to get 3x = 12, then split both pans into 3 equal groups!',
      },
    },
    whyItWorks: {
      title: 'Undo Operations in Reverse Order',
      prompt:
        'Think of wrapping a gift: first you put `x` in a box and multiply by `3`, then you tie `+ 2` on top to get `3x + 2 = 14`. To unwrap `x`, reverse that exact sequence using **inverse operations** on **both sides** of `=`: subtract `2` from both sides first (`3x = 12`), then divide both sides by `3` (`x = 4`). Best of all, algebra is self-checking: plug `x = 4` back into the original left side (`3(4) + 2 = 14`) to be 100% certain!',
      formulaReveal: {
        equation: 'ax + b = c   ⇒   ax = c − b   ⇒   x = (c − b) / a   (a ≠ 0)',
        caption: 'Equality is a symmetric balance: applying any reversible operation to both sides preserves the exact solution set.',
      },
      workedExample: {
        title: 'Clearing Parentheses & Fractions Cleanly',
        problem: 'Solve 2(x − 3) + 5 = 15 and check your solution.',
        steps: [
          {
            expression: '2x − 6 + 5 = 15   ⇒   2x − 1 = 15',
            explanation: 'Distribute 2 across (x − 3) and combine constants (−6 + 5 = −1) on the left side first.',
          },
          {
            expression: '2x = 16   ⇒   x = 8     (Check: 2(8 − 3) + 5 = 10 + 5 = 15 ✓)',
            explanation: 'Add 1 to both sides, divide both sides by 2, and substitute 8 back to confirm.',
          },
        ],
        takeaway: 'Simplify each side individually first, undo addition/subtraction second, and undo multiplication/division last.',
      },
      goDeeper: {
        title: 'Reversible vs. Irreversible Steps on Equations',
        formula: 'x = 3  ⇒  x² = 9   (but x² = 9 gives x = 3 OR x = −3!)',
        body: 'Adding, subtracting, and multiplying or dividing by a NONZERO constant are 1-to-1 reversible operations—they never create fake solutions or lose real ones. Later in algebra, squaring both sides or multiplying by x can sneak in "extraneous" solutions (like x = 0), making the final substitution check essential!',
        dimensionalOrEngineeringNote:
          'Clearing denominators tip: Multiplying every term of x/3 + x/4 = 7 by 12 turns it instantly into 4x + 3x = 84 (7x = 84 ⇒ x = 12).',
      },
    },
    yourTurn: {
      title: 'Solve a Multi-Step Linear Equation',
      prompt:
        'Find the exact value of `x` that balances `3(x + 2) − 4 = 17`, and verify your answer by plugging it back in.',
      mathInput: {
        prompt: 'Solve for x in 3(x + 2) − 4 = 17:',
        placeholder: 'e.g. 5',
        acceptedAnswers: ['5'],
        misconceptions: [
          {
            match: '19/3',
            feedback: 'Did you write 3x + 2 − 4 = 17? Remember 3 distributes to BOTH x and +2, giving 3x + 6 − 4 = 17!',
          },
          {
            match: '3',
            feedback: 'Check the sign when undoing −4: adding 4 to 17 gives 3(x + 2) = 21, not 13.',
          },
        ],
        hint: 'Add 4 to both sides first: 3(x + 2) = 21. Now divide both sides by 3!',
        fallbackFeedback: 'Add 4 to both sides to get 3(x + 2) = 21, divide by 3, then subtract 2.',
        successFeedback: 'Verified! 3(5 + 2) − 4 = 3(7) − 4 = 21 − 4 = 17.',
      },
    },
    applyIt: {
      title: 'Clearing Fractional Coefficients Cleanly',
      prompt:
        'Consider the equation `(2x − 1) / 3 = 5`. What is the cleanest first balance move to eliminate the fraction?',
      quiz: {
        prompt: 'Which first step cleanly clears the denominator in (2x − 1) / 3 = 5?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Multiply both sides by 3 to obtain 2x − 1 = 15.',
            isCorrect: true,
            feedback: 'Spot on! Since the entire numerator (2x − 1) is divided by 3, multiplying both sides by 3 unwraps 2x − 1 = 15 (so x = 8).',
          },
          {
            id: 'b',
            label: 'Add 1 to both sides first to obtain 2x / 3 = 6.',
            isCorrect: false,
            feedback: 'Careful! The −1 is trapped inside the fraction (−1/3), not −1 whole. Adding 1 gives (2x + 2)/3 = 6, not 2x/3 = 6!',
          },
          {
            id: 'c',
            label: 'Multiply both the top and bottom of the left side AND the 5 by 3 to get (6x − 3) = 15.',
            isCorrect: false,
            feedback: 'Multiplying the left side by 3 cancels the /3 denominator directly—it does not also multiply the numerator by 3!',
          },
          {
            id: 'd',
            label: 'Divide both sides by 2 first to obtain (x − 1) / 3 = 2.5.',
            isCorrect: false,
            feedback: 'Dividing by 2 would divide BOTH terms in the numerator: (x − 0.5)/3 = 2.5.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Rearranging Physical Formulas',
        bridgeTitle: 'Solving F = ma or v = v₀ + at for Any Unknown',
        explanation: 'Rearranging v = v₀ + at into t = (v − v₀)/a uses the exact inverse-balance steps you just practiced with numbers.',
      },
    ],
  }),

  // M2.4
  buildMathCourseLesson({
    id: 'math-m2-4',
    courseCode: 'M2.4',
    unitId: 'math-m2',
    title: 'Variables on Both Sides & Modeling Word Problems',
    centralQuestion:
      'What happens when the unknown x appears on BOTH sides of an equation—and how can an equation have zero solutions or infinitely many?',
    observableOutcome:
      'Translate multi-rate real-world problems into equations with variables on both sides, solve by collecting variable terms, and recognize identities vs. contradictions.',
    interactionSummary:
      'Compare two competing linear plans side by side in the Linear Lab to see the break-even point where both sides balance.',
    prerequisiteIds: ['math-m2-3'],
    prerequisites: ['Solving ax + b = c'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra · Variables on Both Sides & Break-Even Modeling',
    buildDiscover: {
      title: 'Compare Two Plans to Find the Break-Even Input',
      prompt:
        'Compare Plan A (`y = 2x + 4`, solid) against Plan B (`y = 3x + 1`, dashed) below. Notice that solving `2x + 4 = 3x + 1` algebraically finds the exact input `x` where both lines cross at the same height!',
      widget: {
        type: 'math-linear-lab',
        mode: 'system-compare',
        initialM: 2,
        initialB: 4,
        compareM: 3,
        compareB: 1,
        xLabel: 'Hours x',
        yLabel: 'Cost ($)',
        promptHint: 'Check x = 3 in the table: 2(3) + 4 = 10 and 3(3) + 1 = 10!',
      },
    },
    whyItWorks: {
      title: 'Collect Variable Terms on One Side, Constants on the Other',
      prompt:
        'When `x` sits on both sides—say `5x + 12 = 2x + 30`—treat `2x` just like any other weight on the balance pan: subtract `2x` from **both sides** to gather all `x`-terms onto one pan (`3x + 12 = 30`), then solve normally (`x = 6`)! What if all `x`-terms cancel out? Look at what remains: **`0 = 5`** is never true (**no solution**—parallel lines with equal slope and different starts), while **`12 = 12`** is always true (**infinitely many solutions**—an identity where both sides are the exact same line!).',
      formulaReveal: {
        equation: 'm₁x + b₁ = m₂x + b₂   ⇒   (m₁ − m₂)x = b₂ − b₁',
        caption: 'Unique solution when m₁ ≠ m₂; no solution when m₁ = m₂ and b₁ ≠ b₂; all real x when m₁ = m₂ and b₁ = b₂.',
      },
      workedExample: {
        title: 'Break-Even Point Between Two Makerspace Plans',
        problem: 'Plan A charges $40 membership plus $5 per laser-cutter hour. Plan B charges $10 membership plus $11 per hour. At how many hours do both plans cost the same?',
        steps: [
          {
            expression: '5h + 40 = 11h + 10   ⇒   40 = 6h + 10',
            explanation: 'Set total costs equal and subtract 5h from both sides so the h-coefficient stays positive.',
          },
          {
            expression: '30 = 6h   ⇒   h = 5 hours   (Both cost $65)',
            explanation: 'Subtract 10 from both sides and divide by 6. Beyond 5 hours, Plan A’s lower hourly rate wins!',
          },
        ],
        takeaway: 'Subtracting the smaller x-term keeps coefficients positive and avoids unnecessary sign slips.',
      },
      goDeeper: {
        title: 'Identities vs. Conditional Equations',
        formula: '2(3x + 4) = 6x + 8  ∀x ∈ ℝ   (Identity)     vs.     6x + 4 = 6x + 8   (Contradiction)',
        body: 'In mathematics, an "equation" can serve two very different roles: a conditional puzzle asking WHICH x makes two different rules cross (like 5h + 40 = 11h + 10), or a universal identity stating two expressions are algebraically equivalent everywhere (like (x + 1)² = x² + 2x + 1).',
        dimensionalOrEngineeringNote:
          'Modeling habit: Always define your variable with explicit units first ("Let h = laser-cutter hours") before writing symbols.',
      },
    },
    yourTurn: {
      title: 'Find When Two Drones Reach the Same Altitude',
      prompt:
        'Drone A starts at `18 m` altitude and climbs at `4 m/s`. Drone B starts at `6 m` altitude and climbs faster at `7 m/s`. After how many seconds `t` are they at the exact same altitude?',
      mathInput: {
        prompt: 'Solve 18 + 4t = 6 + 7t for t:',
        placeholder: 'e.g. 4',
        unitSuffix: 's',
        acceptedAnswers: ['4'],
        misconceptions: [
          {
            match: '8',
            feedback: 'Did you add 18 + 6 = 24 before dividing by 3? Subtract 6 from both sides: 18 − 6 = 12 = 3t!',
          },
          {
            match: '34',
            feedback: '34 m is the shared altitude where they meet (18 + 4×4 = 34 m); the question asks for time t in seconds!',
          },
        ],
        hint: 'Subtract 4t and 6 from both sides: 18 − 6 = 7t − 4t → 12 = 3t.',
        fallbackFeedback: 'Collect t-terms on one side (7t − 4t = 3t) and constants on the other (18 − 6 = 12).',
        successFeedback: 'Spot on! At t = 4 s, both drones pass 34 m altitude.',
      },
    },
    applyIt: {
      title: 'Diagnosing Zero vs. Infinitely Many Solutions',
      prompt:
        'Simplify both sides of `4(x − 2) + 10 = 2(2x + 1)` and classify its solution set.',
      quiz: {
        prompt: 'How many real numbers x satisfy 4(x − 2) + 10 = 2(2x + 1)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Infinitely many (all real x), because both sides simplify identically to 4x + 2.',
            isCorrect: true,
            feedback: 'Exact! Left side: 4x − 8 + 10 = 4x + 2. Right side: 4x + 2. Subtracting 4x leaves 2 = 2, true for every x!',
          },
          {
            id: 'b',
            label: 'Zero solutions, because subtracting 4x from both sides eliminates the variable x.',
            isCorrect: false,
            feedback: 'When x cancels out, check the remaining statement: 2 = 2 is ALWAYS true (an identity), not false!',
          },
          {
            id: 'c',
            label: 'Exactly one solution: x = 0, because 4x − 4x equals 0.',
            isCorrect: false,
            feedback: 'x = 0 is ONE solution, but try x = 10: 4(8) + 10 = 42 and 2(21) = 42—every real number works!',
          },
          {
            id: 'd',
            label: 'Exactly one solution: x = 2, from matching the constant +2 on both sides.',
            isCorrect: false,
            feedback: 'Because both sides simplify to 4x + 2, every choice of x balances the equation.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Node Voltage Equations',
        bridgeTitle: 'Circuit Nodal Analysis Uses Linear Balance',
        explanation: 'Kirchhoff’s current law sets current entering a node equal to current leaving, producing linear equations with V on both sides.',
      },
    ],
  }),

  // M2.5
  buildMathCourseLesson({
    id: 'math-m2-5',
    courseCode: 'M2.5',
    unitId: 'math-m2',
    title: 'Inequalities & Why Negative Multipliers Flip the Sign',
    centralQuestion:
      'Why does multiplying or dividing both sides of an inequality by a negative number reverse `<` into `>`?',
    observableOutcome:
      'Solve linear inequalities, explain geometrically why negative multipliers reverse order on the number line, and graph open vs. closed solution rays.',
    interactionSummary:
      'Slide boundary markers and compare open vs. closed rays on the Inequality Number Line.',
    prerequisiteIds: ['math-m2-4'],
    prerequisites: ['Solving linear equations & signed numbers'],
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'Algebra · Linear Inequalities & Order Reversal',
    buildDiscover: {
      title: 'Explore Solution Rays on the Number Line',
      prompt:
        'Unlike an equation (`x = 3`, a single point), an {{term:inequality|inequality}} like `x ≥ 3` selects an entire **infinite ray** of numbers! Adjust the boundary on the number line below and test points to the left and right.',
      widget: {
        type: 'math-number-line',
        mode: 'inequality',
        min: -8,
        max: 8,
        step: 1,
        initialValue: 2,
        inequalityOp: '>=',
        promptHint: 'Notice: ≥ and ≤ include the boundary dot (closed), whereas > and < exclude it (open).',
      },
    },
    whyItWorks: {
      title: 'Reflection Across Zero Reverses Left-to-Right Order',
      prompt:
        'Look at two plain numbers on a number line: **`2 < 5`** (`2` sits to the left of `5`). Adding `+3` shifts both right together (`5 < 8`, order preserved). Multiplying by `+2` stretches both away from zero (`4 < 10`, order preserved). Now multiply both by **`−1`**: `2` reflects to `−2` and `5` reflects farther left to `−5`! On the number line, **`−2 > −5`**—reflecting across zero swaps left and right, so **multiplying or dividing by any negative number reverses the inequality sign**.',
      formulaReveal: {
        equation: 'If a < b and c < 0,   then   a·c > b·c',
        caption: 'Adding, subtracting, or multiplying by a positive preserves order; multiplying/dividing by a negative reverses order.',
      },
      workedExample: {
        title: 'Solving a Budget Inequality With a Negative Rate',
        problem: 'A transit card starts with $34 and deducts $3 per ride r. How many rides can you take while keeping at least $10 on the card?',
        steps: [
          {
            expression: '34 − 3r ≥ 10   ⇒   −3r ≥ −24',
            explanation: 'Subtract 34 from both sides (subtraction NEVER flips the inequality sign!).',
          },
          {
            expression: 'r ≤ (−24) / (−3)   ⇒   r ≤ 8 rides',
            explanation: 'Dividing both sides by −3 reverses ≥ into ≤. Test r = 9: 34 − 27 = $7 < $10 (too many rides!).',
          },
        ],
        takeaway: 'Always test one simple value (like r = 0 or r = 9) in the ORIGINAL inequality to verify the arrow points the right way!',
      },
      goDeeper: {
        title: 'Alternative Proof Without Memorizing a Rule',
        formula: '−3r ≥ −24   ⇔   24 ≥ 3r   ⇔   8 ≥ r   (i.e., r ≤ 8)',
        body: 'Notice why you never even have to guess! Adding +3r and +24 to both sides of −3r ≥ −24 uses ONLY addition (which preserves ≥) and lands on 24 ≥ 3r, which reads backward as r ≤ 8—proving algebraically why dividing by −3 had to flip the arrow!',
        dimensionalOrEngineeringNote:
          'Interval notation preview: At university, x ≥ 2 is written [2, ∞) with a square bracket for "included," while x > 2 is (2, ∞) with a round parenthesis for "excluded."',
      },
    },
    yourTurn: {
      title: 'Find the Boundary Value of an Inequality',
      prompt:
        'Solve `15 − 2x > 3`. Every number strictly less than what boundary value `B` (`x < B`) satisfies this inequality?',
      mathInput: {
        prompt: 'Enter the boundary value B in the solution x < B:',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        misconceptions: [
          {
            match: '-6',
            feedback: 'Check signs: subtracting 15 gives −2x > −12, and (−12) ÷ (−2) = +6!',
          },
          {
            match: '9',
            feedback: 'Did you add 15 + 3 = 18? Subtract 15 from both sides: 3 − 15 = −12.',
          },
        ],
        hint: 'Subtract 15 from both sides (−2x > −12), then divide by −2 (flipping > to <).',
        fallbackFeedback: 'Subtract 15 to get −2x > −12, then divide both sides by −2.',
        successFeedback: 'Exact! x < 6 (test x = 5: 15 − 10 = 5 > 3 ✓; test x = 7: 15 − 14 = 1, false).',
      },
    },
    applyIt: {
      title: 'Which Step Actually Reverses the Inequality?',
      prompt:
        'Students sometimes flip the inequality sign whenever they *see* a minus sign anywhere in the problem. Test that distinction carefully!',
      quiz: {
        prompt: 'In which operation MUST you reverse the inequality symbol `<` into `>`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Dividing both sides of −4x < 20 by −4 to get x > −5.',
            isCorrect: true,
            feedback: 'Correct! Dividing by a negative number (−4) reflects both sides across zero, reversing < to >.',
          },
          {
            id: 'b',
            label: 'Dividing both sides of 4x < −20 by +4 to get x > −5.',
            isCorrect: false,
            feedback: 'Trap avoided! In 4x < −20, you divide by POSITIVE 4, so the order stays x < −5 (test x = −6: −24 < −20 ✓).',
          },
          {
            id: 'c',
            label: 'Subtracting 9 from both sides of x + 9 < 4 to get x > −5.',
            isCorrect: false,
            feedback: 'Subtracting 9 slides both sides 9 units left without flipping left-to-right order: x < −5.',
          },
          {
            id: 'd',
            label: 'Adding −3 to both sides of x + 3 < 10 to get x > 7.',
            isCorrect: false,
            feedback: 'Adding a negative number is just a leftward shift; order stays x < 7.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Loop Termination & Guard Conditions',
        bridgeTitle: 'Off-by-One Bugs Come From `<` vs. `<=`',
        explanation: 'In programming, writing `while i < n` vs. `while i <= n` determines whether the boundary index executes—the exact open vs. closed boundary distinction.',
      },
    ],
  }),

  // M2.6
  buildMathCourseLesson({
    id: 'math-m2-6',
    courseCode: 'M2.6',
    unitId: 'math-m2',
    title: 'The Coordinate Plane & Constant Rate of Change (Slope)',
    centralQuestion:
      'How do two numbers (x, y) pin down any point in flat space—and why does rise ÷ run measure the exact same steepness between ANY two points on a line?',
    observableOutcome:
      'Plot ordered pairs across all four quadrants and compute positive, negative, zero, and undefined slopes as Δy / Δx.',
    interactionSummary:
      'Adjust slope m and intercept b in the Coordinate Plane Lab to see the rise/run right triangle scale uniformly.',
    prerequisiteIds: ['math-m2-5'],
    prerequisites: ['Signed arithmetic & ratios'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra & Functions · Coordinates & Slope Formula',
    buildDiscover: {
      title: 'Watch the Rise-Over-Run Triangle Along a Straight Line',
      prompt:
        'Adjust {{term:slope|slope}} `m` from negative through `0` to positive in the graph lab below. Watch the dashed `run` and `rise` triangle: every `+1` step right changes height by `m`!',
      widget: {
        type: 'math-linear-lab',
        mode: 'slope-intercept',
        initialM: 1.5,
        initialB: 1,
        promptHint: 'Test m = 1.5 (rises right), m = 0 (horizontal flat), and m = −1.5 (falls right).',
      },
    },
    whyItWorks: {
      title: 'How Descartes Freed Motion From Frozen Greek Geometry',
      prompt:
        'Ancient Greek geometers refused to divide unlike quantities such as distance by time—they could compare two lengths, which kept them trapped in static snapshots and Zeno’s motion paradoxes. **René Descartes** shattered that wall in 1637 by crossing a horizontal `x`-axis with a vertical `y`-axis so changing quantities trace visible paths `(x, y)`. Between any two points `(x₁, y₁)` and `(x₂, y₂)`, horizontal run is `Δx = x₂ − x₁` and vertical rise is `Δy = y₂ − y₁`. Along a straight line, similar step triangles guarantee **`m = Δy / Δx`** stays constant everywhere—turning **steepness** directly into physical **speed** on a distance-versus-time graph!',
      formulaReveal: {
        equation: 'm = Δy / Δx = (y₂ − y₁) / (x₂ − x₁)     (for x₂ ≠ x₁)',
        caption: 'Positive m climbs (forward speed); negative m falls (returning); m = 0 stands still; Δx = 0 is vertical (undefined slope).',
      },
      workedExample: {
        title: 'Computing Slope With Signed Coordinates',
        problem: 'Find the slope of the line passing through (−2, 7) and (4, −5).',
        steps: [
          {
            expression: 'Δy = −5 − 7 = −12     and     Δx = 4 − (−2) = 6',
            explanation: 'Subtract in the SAME order (point 2 minus point 1) for both y and x.',
          },
          {
            expression: 'm = Δy / Δx = −12 / 6 = −2',
            explanation: 'For every 1 unit step right, y drops by 2 units. (Swapping point order gives +12 / −6 = −2—identical!)',
          },
        ],
        takeaway: 'You can pick either point as Point 2, as long as you subtract x and y in the exact same order!',
      },
      goDeeper: {
        title: 'Slope Carries Physical Rate Units',
        formula: 'Units of slope = (Units of y-axis) / (Units of x-axis)',
        body: 'In science, slope is almost never a bare number: on a distance (m) vs. time (s) graph, slope has units of m/s (velocity). On a voltage (V) vs. current (A) graph, slope has units of V/A = ohms (electrical resistance)!',
        dimensionalOrEngineeringNote:
          'Why is a vertical line’s slope undefined rather than 0? On x = 3, Δx = 0 and Δy ≠ 0, giving Δy / 0—division by zero!',
      },
    },
    yourTurn: {
      title: 'Calculate the Exact Slope Between Two Points',
      prompt:
        'A mountain tramway rises from station A at `(−1, 3)` km to station B at `(3, 5)` km. What is the slope `m` of the cable?',
      mathInput: {
        prompt: 'Compute m = (5 − 3) / (3 − (−1)):',
        placeholder: 'e.g. 1/2 or 0.5',
        acceptedAnswers: ['1/2', '0.5'],
        misconceptions: [
          {
            match: '2',
            feedback: '2 is run ÷ rise (Δx / Δy = 4 / 2). Slope is always vertical rise over horizontal run (Δy / Δx)!',
          },
          {
            match: '1',
            feedback: 'Watch the negative x-coordinate: 3 − (−1) = 3 + 1 = 4, not 2!',
          },
        ],
        hint: 'Rise Δy = 5 − 3 = 2; Run Δx = 3 − (−1) = 4.',
        fallbackFeedback: 'Divide vertical change (5 − 3) by horizontal change (3 − (−1)).',
        successFeedback: 'Exact! Δy / Δx = 2 / 4 = 1/2 (0.5).',
      },
    },
    applyIt: {
      title: 'Horizontal Zero Slope vs. Vertical Undefined Slope',
      prompt:
        'Compare the line `y = 4` (every point has height 4) against the line `x = 4` (every point has horizontal position 4).',
      quiz: {
        prompt: 'Which statement accurately contrasts the slopes of y = 4 and x = 4?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'y = 4 is horizontal with slope 0 (0/Δx), while x = 4 is vertical with undefined slope (Δy/0).',
            isCorrect: true,
            feedback: 'Crystal clear! Zero rise over nonzero run equals 0; nonzero rise over zero run divides by 0 (undefined).',
          },
          {
            id: 'b',
            label: 'Both lines have slope 4 because the constant 4 appears in both equations.',
            isCorrect: false,
            feedback: 'In y = 0x + 4, 4 is the y-intercept while the coefficient of x (the slope) is 0!',
          },
          {
            id: 'c',
            label: 'y = 4 is vertical with undefined slope, while x = 4 is horizontal with slope 0.',
            isCorrect: false,
            feedback: 'Test two points on y = 4, such as (0, 4) and (5, 4): height stays constant at 4, forming a flat horizontal line.',
          },
          {
            id: 'd',
            label: 'Both lines have slope 0 because neither equation contains both x and y.',
            isCorrect: false,
            feedback: 'On x = 4, points like (4, 0) and (4, 10) stack straight vertically with Δx = 0.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Galileo’s Ramps & Kepler’s Harmony Line',
        bridgeTitle: 'From Descartes’ Steepness to The Clockwork Universe',
        explanation:
          'Explore how Galileo’s rolling balls curve upward on a distance-time graph and how Kepler’s Third Law snaps every planet onto one straight T² = a³ line!',
        targetLessonId: 'phys-c-7-5',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Instantaneous Derivative',
        bridgeTitle: 'Slope Is the Seed of Differential Calculus',
        explanation: 'In Subtopic M7 (Calculus), you will shrink Δx → 0 on curved graphs so this exact slope formula becomes the derivative!',
        targetLessonId: 'math-derivative',
      },
    ],
  }),

  // M2.7
  buildMathCourseLesson({
    id: 'math-m2-7',
    courseCode: 'M2.7',
    unitId: 'math-m2',
    title: 'Linear Functions Across Tables, Graphs & Equations',
    centralQuestion:
      'How can you write the exact equation of any straight line from a table, a graph, or just two data points?',
    observableOutcome:
      'Move fluently among slope-intercept form (y = mx + b), point-slope form, value tables, and x/y intercepts.',
    interactionSummary:
      'Link equation parameters directly to the value table and coordinate graph in the Linear Function Lab.',
    prerequisiteIds: ['math-m2-6'],
    prerequisites: ['Slope Δy / Δx'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Algebra & Functions · Slope-Intercept & Point-Slope Forms',
    buildDiscover: {
      title: 'Connect Equation, Table, and Graph Live',
      prompt:
        'Change `m` and `b` in the linked representation lab below. Notice how `b` is always the output right at `x = 0` (where the line crosses the `y`-axis), while `m` is the constant `Δy` column difference!',
      widget: {
        type: 'math-linear-lab',
        mode: 'slope-intercept',
        initialM: -1.5,
        initialB: 6,
        promptHint: 'With m = −1.5 and b = 6, trace where the line crosses y = 0 (the x-intercept at x = 4)!',
      },
    },
    whyItWorks: {
      title: 'Three Equivalent Lenses on Every Straight Line',
      prompt:
        'Every non-vertical line can be written in three handy forms depending on what clues you start with: **(1) Slope-Intercept `y = mx + b`** when you know rate `m` and start `b` at `x = 0`; **(2) Point-Slope `y − y₁ = m(x − x₁)`** when you know slope `m` and *any* point `(x₁, y₁)` (even far from `x = 0`—just rearranging `m = (y − y₁)/(x − x₁)`!); and **(3) Standard Form `Ax + By = C`**, where setting `x = 0` or `y = 0` gives both axis intercepts instantly.',
      formulaReveal: {
        equation: 'y = mx + b     ⇔     y − y₁ = m(x − x₁)',
        caption: 'Point-slope form builds the line directly from any anchor point (x₁, y₁) and rate of change m.',
      },
      workedExample: {
        title: 'Finding a Line Equation From Two Data Points',
        problem: 'Boiling point of water drops linearly with altitude near sea level: 100 °C at 0 km and 93 °C at 2 km. Write T(h) and find T at 3 km.',
        steps: [
          {
            expression: 'm = (93 − 100) / (2 − 0) = −7 / 2 = −3.5 °C/km,   b = 100',
            explanation: 'Compute slope ΔT / Δh = −3.5 °C/km; since T(0) = 100, the vertical intercept b is 100.',
          },
          {
            expression: 'T(h) = −3.5h + 100   ⇒   T(3) = −3.5(3) + 100 = 89.5 °C',
            explanation: 'Substitute h = 3 km to predict the boiling point on a 3 km mountain peak.',
          },
        ],
        takeaway: 'When x = 0 isn’t given in the problem, plug m and one point into y − y₁ = m(x − x₁) and expand!',
      },
      goDeeper: {
        title: 'Parallel vs. Perpendicular Slopes',
        formula: 'Parallel: m₁ = m₂     |     Perpendicular: m₁ · m₂ = −1   (m₂ = −1 / m₁)',
        body: 'Two distinct lines never cross (parallel) if and only if they tilt at the exact same slope m₁ = m₂. Rotating a rise/run triangle by 90° swaps rise and run and flips one sign, turning Δy/Δx into −Δx/Δy—so perpendicular lines always have negative-reciprocal slopes!',
        dimensionalOrEngineeringNote:
          'Calculus preview: Point-slope form y = f(x₀) + m(x − x₀) is the exact tangent-line approximation formula you will use constantly in university calculus!',
      },
    },
    yourTurn: {
      title: 'Write a Line Equation From Slope and a Point',
      prompt:
        'A line has slope `m = 3` and passes through the point `(2, 11)`. Write its formula in terms of `x` (i.e. the right-hand side of `y = ...`).',
      mathInput: {
        prompt: 'Enter the expression for y (passing through (2, 11) with slope 3):',
        placeholder: 'e.g. 3x + 5',
        mode: 'algebraic',
        acceptedAnswers: ['3x + 5', '11 + 3(x - 2)'],
        misconceptions: [
          {
            match: '3x + 11',
            feedback: '11 is the height at x = 2, not at x = 0! Step back two units (11 − 3×2 = 5) or expand 11 + 3(x − 2).',
          },
          {
            match: '3x - 5',
            feedback: 'Test x = 2: 3(2) − 5 = 1, not 11! Check the sign when expanding 11 + 3(x − 2) = 3x + 5.',
          },
        ],
        hint: 'Use point-slope form: y = 11 + 3(x − 2), or solve 11 = 3(2) + b for b.',
        fallbackFeedback: 'Plug x = 2 into your expression to verify it outputs y = 11.',
        successFeedback: 'Exact! At x = 2, 3(2) + 5 = 11, and every +1 step adds +3.',
        keypad: ['x', '+', '-', '(', ')'],
      },
    },
    applyIt: {
      title: 'Finding Perpendicular Trajectories & Intercepts',
      prompt:
        'In a robot warehouse grid, aisle A follows `y = (2/3)x + 4`. A cross-aisle B must intersect aisle A at a `90°` right angle.',
      quiz: {
        prompt: 'What must be the slope of cross-aisle B so it is perpendicular to y = (2/3)x + 4?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '−3/2, the negative reciprocal of +2/3 (since (2/3)(−3/2) = −1).',
            isCorrect: true,
            feedback: 'Spot on! Rotating rise = +2, run = +3 by 90° gives rise = −3, run = +2, so m = −3/2.',
          },
          {
            id: 'b',
            label: '+2/3, because crossing lines share the same steepness.',
            isCorrect: false,
            feedback: 'Equal slopes (+2/3) make the aisles parallel so they never cross at all!',
          },
          {
            id: 'c',
            label: '−2/3, obtained by negating the slope without flipping the fraction.',
            isCorrect: false,
            feedback: '−2/3 reflects the line across the x-axis, crossing +2/3 at an oblique angle rather than 90°.',
          },
          {
            id: 'd',
            label: '+3/2, obtained by flipping the fraction while keeping it positive.',
            isCorrect: false,
            feedback: 'Two lines that both rise to the right (positive slopes) can never meet at 90°!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Constant-Velocity Position Graphs',
        bridgeTitle: 'x(t) = v·t + x₀ Is Slope-Intercept Form',
        explanation: 'Every constant-velocity motion equation in kinematics is literally y = mx + b with velocity v as slope and initial position x₀ as intercept.',
      },
    ],
  }),

  // M2.8
  buildMathCourseLesson({
    id: 'math-m2-8',
    courseCode: 'M2.8',
    unitId: 'math-m2',
    title: 'Systems of Linear Equations: Where Two Lines Meet',
    centralQuestion:
      'When a problem has TWO unknowns and TWO constraints, how do substitution, elimination, and geometry pinpoint the single pair (x, y) that satisfies both?',
    observableOutcome:
      'Solve 2×2 linear systems graphically, by substitution, and by linear elimination, and classify intersecting, parallel, and coincident systems.',
    interactionSummary:
      'Adjust two lines in the Linear System Intersection Lab to watch the intersection point move and collapse when slopes match.',
    prerequisiteIds: ['math-m2-7'],
    prerequisites: ['Linear equations & slope-intercept form'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra · Systems of Two Linear Equations',
    buildDiscover: {
      title: 'Steer Two Lines to See Where Both Equations Hold True',
      prompt:
        'Adjust slopes `m₁, m₂` and intercept `b₁` in the system lab below. Every point on the teal line satisfies Equation 1; every point on the coral line satisfies Equation 2; **only their green intersection `(x, y)` satisfies both simultaneously!**',
      widget: {
        type: 'math-matrix-vector-lab',
        mode: 'linear-system',
        promptHint: 'First read the intersection at m₁ = 1, b₁ = 1 and m₂ = −0.5, b₂ = 4; then set m₁ = −0.5 to make them parallel!',
      },
    },
    whyItWorks: {
      title: 'Substitution Replaces; Elimination Cancels by Balance',
      prompt:
        'Algebra gives two exact tools that work even when the intersection has messy fractions: **(1) Substitution**: isolate one variable (e.g. `y = 2x + 1`) and plug that expression into the other equation so only `x` remains; **(2) Elimination**: since both sides of Equation 2 are equal, adding a multiple of Equation 2 to Equation 1 keeps the balance level while canceling one variable completely!',
      formulaReveal: {
        equation: '{ x + y = 10,  x − y = 4 }   ⇒   Add equations:  2x = 14  ⇒  x = 7, y = 3',
        caption: 'Adding or subtracting balanced equations eliminates one unknown in a single clean step.',
      },
      workedExample: {
        title: 'Solving a Mixture System by Elimination',
        problem: 'A café sells 2 coffees and 3 muffins for $19, and 4 coffees and 1 muffin for $18. Find the price of 1 coffee (c) and 1 muffin (m).',
        steps: [
          {
            expression: 'Multiply Eq 1 by −2:  −4c − 6m = −38;   add Eq 2 (4c + m = 18)  ⇒  −5m = −20  ⇒  m = $4',
            explanation: 'Scaling Eq 1 by −2 creates −4c, which cancels +4c when added to Eq 2.',
          },
          {
            expression: '4c + 4 = 18   ⇒   4c = 14   ⇒   c = $3.50',
            explanation: 'Substitute m = 4 back into Eq 2 (and check in Eq 1: 2(3.50) + 3(4) = 7 + 12 = $19 ✓).',
          },
        ],
        takeaway: 'Use Substitution when a variable is already isolated (y = ...); use Elimination when both equations are in standard form Ax + By = C.',
      },
      goDeeper: {
        title: 'Preview of Linear Algebra: Matrix Form A·x = b',
        formula: 'det(A) = a₁b₂ − a₂b₁ ≠ 0   ⇔   Unique intersection (x, y)',
        body: 'In Subtopic M8 (Linear Algebra), you will write any 2×2 system as a single matrix equation A·v = b. Notice that a₁b₂ − a₂b₁ = 0 happens precisely when a₁/b₁ = a₂/b₂—meaning the two lines have the exact same slope (parallel or identical)!',
        dimensionalOrEngineeringNote:
          'Degree-of-freedom rule: Determining N independent unknowns uniquely generally requires N independent equations—from 3D GPS trilateration to circuit mesh analysis.',
      },
    },
    yourTurn: {
      title: 'Solve a 2×2 System for x',
      prompt:
        'Use elimination or substitution to find the exact value of `x` in the system `3x + 2y = 16` and `x − 2y = 4`.',
      mathInput: {
        prompt: 'Enter the value of x that solves { 3x + 2y = 16,  x − 2y = 4 }:',
        placeholder: 'e.g. 5',
        acceptedAnswers: ['5'],
        misconceptions: [
          {
            match: '0.5',
            feedback: '0.5 is the value of y (since 5 − 2(0.5) = 4)! The prompt asks for x.',
          },
          {
            match: '6',
            feedback: 'Add both equations directly: (3x + x) + (2y − 2y) = 16 + 4 → 4x = 20!',
          },
        ],
        hint: 'Notice +2y and −2y are already opposites! Add the two equations straight down.',
        fallbackFeedback: 'Add (3x + 2y) + (x − 2y) = 16 + 4 so y cancels immediately.',
        successFeedback: 'Clean elimination! Adding gives 4x = 20 → x = 5 (and y = 0.5).',
      },
    },
    applyIt: {
      title: 'Geometric Meaning of an Inconsistent System',
      prompt:
        'An engineer sets up the system `2x − y = 3` and `4x − 2y = 10` and eliminates `x` to obtain `0 = 4`. What does that tell her geometrically?',
      quiz: {
        prompt: 'What does the result 0 = 4 mean for the lines 2x − y = 3 and 4x − 2y = 10?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The lines are parallel with identical slope m = 2 and different y-intercepts (−3 vs. −5), so they never intersect.',
            isCorrect: true,
            feedback: 'Exact! Rewriting gives y = 2x − 3 and y = 2x − 5: parallel tracks with zero common points.',
          },
          {
            id: 'b',
            label: 'The two equations describe the exact same line, giving infinitely many intersection points.',
            isCorrect: false,
            feedback: 'Coincident lines produce an always-true statement like 0 = 0 (which would require 4x − 2y = 6, not 10).',
          },
          {
            id: 'c',
            label: 'The lines intersect at the point (0, 4) on the y-axis.',
            isCorrect: false,
            feedback: 'Testing (0, 4) in 2x − y = 3 gives −4 = 3 (false). 0 = 4 is a contradiction proving no (x, y) works.',
          },
          {
            id: 'd',
            label: 'Elimination failed for this system, so substitution must be used to find (x, y).',
            isCorrect: false,
            feedback: 'Both algebraic methods agree: substituting y = 2x − 3 into 4x − 2y = 10 gives 6 = 10, the same contradiction.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: '2×2 Matrices & Determinants',
        bridgeTitle: 'Linear Systems Grow Into University Linear Algebra',
        explanation: 'Every 3D graphics engine and AI model solves giant systems of linear equations using matrix transformations.',
        targetLessonId: 'math-m8-7',
      },
    ],
  }),
];
