import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M1_NUMBER_SENSE_LESSONS: Lesson[] = [
  // M1.1 — Preserves external ID 'math-c-1-1'
  buildMathCourseLesson({
    id: 'math-c-1-1',
    courseCode: 'M1.1',
    unitId: 'math-m1',
    title: 'Positional Numbers & Why Zero Changed Everything',
    centralQuestion:
      'How do just ten symbols (0–9) let us write any quantity in the universe—and why does a single zero shift every other digit’s value?',
    observableOutcome:
      'Decompose any whole or decimal number by base-10 place value and explain why zero acts as an essential positional placeholder.',
    interactionSummary:
      'Bundle and unbundle powers of ten on the Base-10 Place-Value Workbench to see how position multiplies digit value.',
    prerequisiteIds: [],
    prerequisites: ['Everyday counting'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Number Sense · Base-10 Positional Structure',
    buildDiscover: {
      title: 'Bundle Ones Into Tens, Hundreds, and Thousands',
      prompt:
        'Adjust the {{term:place-value|place-value}} columns below. Watch what happens when any single column reaches 10: ten ones trade cleanly into 1 ten, and an empty column leaves a `0` so higher digits stay in their proper column.',
      widget: {
        type: 'math-place-value',
        mode: 'base10',
        initialNumber: 204,
        promptHint: 'Compare 204 and 24. Without the 0 in the tens column, 2 hundreds collapses into 2 tens!',
      },
    },
    whyItWorks: {
      title: 'Every Step Left Multiplies by 10',
      prompt:
        'Roman numerals needed new symbols (`I`, `V`, `X`, `L`, `C`, `D`, `M`) as numbers grew, making multiplication painful. Positional {{term:place-value|place value}} solved this with one rule: moving a digit one column left multiplies its value by 10, moving one column right divides by 10, and `0` holds any empty column open.',
      formulaReveal: {
        equation: '3,052 = 3 × 10³ + 0 × 10² + 5 × 10¹ + 2 × 10⁰',
        caption: 'Each digit multiplies a power of 10 determined purely by its column position.',
      },
      workedExample: {
        title: 'Comparing Two Digits Across Columns',
        problem: 'In the number 4,040, how many times greater is the value of the left 4 than the right 4?',
        steps: [
          {
            expression: 'Left 4 = 4 × 1,000 = 4,000   |   Right 4 = 4 × 10 = 40',
            explanation: 'Read each 4 by its column weight: thousands versus tens, held apart by the zero in the hundreds column.',
          },
          {
            expression: '4,000 ÷ 40 = 100 = 10²',
            explanation: 'Two columns to the left multiplies the digit’s value by 10 × 10 = 100.',
          },
        ],
        takeaway: 'Every shift of k columns to the left multiplies a digit’s value by 10ᵏ; every shift right (including past the decimal point) divides by 10ᵏ.',
      },
      goDeeper: {
        title: 'Why Computers Use Base-2 With the Exact Same Rule',
        formula: '1011₂ = 1×2³ + 0×2² + 1×2¹ + 1×2⁰ = 8 + 0 + 2 + 1 = 11₁₀',
        body: 'Ten is convenient for humans because we have ten fingers, not because 10 is mathematically unique. Electronic circuits have two reliable switch states (off = 0, on = 1), so computers use base-2 positional notation where each step left doubles the column weight.',
        dimensionalOrEngineeringNote:
          'Historical milestone: Indian mathematicians (including Brahmagupta in 628 CE) treated zero both as a positional placeholder and as a number with its own arithmetic rules.',
      },
    },
    yourTurn: {
      title: 'Write a Expanded Quantity in Standard Form',
      prompt:
        'A stadium sensor logs 5 ten-thousands, 0 thousands, 7 hundreds, 0 tens, and 9 ones. Write the exact number in standard digits.',
      mathInput: {
        prompt: 'Enter the number for 5×10,000 + 7×100 + 9:',
        placeholder: 'e.g. 50709',
        acceptedAnswers: ['50709'],
        misconceptions: [
          {
            match: '579',
            feedback: 'Dropping the zeros slides 5 ten-thousands down into 5 hundreds! Keep a 0 in every empty place-value column.',
          },
          {
            match: '5079',
            feedback: 'Check the tens column—there are 0 tens between 7 hundreds and 9 ones.',
          },
        ],
        hint: 'Fill five columns from ten-thousands down to ones: [5][0][7][0][9].',
        fallbackFeedback: 'Check each of the five place-value columns from 10,000 down to 1.',
        successFeedback: 'Exact! Both zeros hold the thousands and tens columns open so 5 stays worth 50,000.',
      },
    },
    applyIt: {
      title: 'Extending Place Value Right of the Decimal Point',
      prompt:
        'If moving one column left multiplies by 10, moving one column right divides by 10 (`1 → 0.1 → 0.01`). Use that symmetry to compare two decimal measurements.',
      quiz: {
        prompt: 'Which measurement represents a larger thickness: 0.4 m or 0.385 m?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '0.4 m, because 4 tenths equals 400 thousandths, which exceeds 385 thousandths.',
            isCorrect: true,
            feedback: 'Spot on! Aligning place values shows 0.400 > 0.385—tenths outweigh hundredths and thousandths.',
          },
          {
            id: 'b',
            label: '0.385 m, because 385 is a much larger whole number than 4.',
            isCorrect: false,
            feedback: 'Whole-number length misleads after a decimal point: 385 is counting tiny thousandths, whereas 4 is counting tenths (400 thousandths).',
          },
          {
            id: 'c',
            label: 'They are equal once rounded because 385 rounds up to 400.',
            isCorrect: false,
            feedback: 'Rounding approximates a number, but exact comparison shows 0.400 m is 0.015 m (15 mm) thicker than 0.385 m.',
          },
          {
            id: 'd',
            label: '0.385 m, because having more decimal digits always adds extra precision and size.',
            isCorrect: false,
            feedback: 'Extra digits to the right measure finer subdivisions (thousandths), not larger units.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Binary Positional Numbers',
        bridgeTitle: 'Bits Are Base-2 Place Value',
        explanation: 'Every integer in a computer CPU uses the exact positional idea you just mastered, swapping powers of 10 for powers of 2.',
        targetLessonId: 'ce-half-adder',
      },
    ],
  }),

  // M1.2
  buildMathCourseLesson({
    id: 'math-m1-2',
    courseCode: 'M1.2',
    unitId: 'math-m1',
    title: 'Fractions on the Number Line & Common Units',
    centralQuestion:
      'Why can’t you add 1/2 + 1/3 to get 2/5—and how does subdividing a number line reveal their exact sum?',
    observableOutcome:
      'Locate fractions on a number line, generate equivalent fractions, and add or subtract fractions by finding a common subdivision unit.',
    interactionSummary:
      'Subdivide fraction strips into finer equal parts until 1/2 and 1/3 snap onto the exact same grid lines.',
    prerequisiteIds: ['math-c-1-1'],
    prerequisites: ['Place value & division'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Number Sense · Equivalent Fractions & Common Denominators',
    buildDiscover: {
      title: 'Align 1/2 and 1/3 on One Shared Grid',
      prompt:
        'Tap the subdivision buttons (`−` / `+` or `2` through `12`) below until **both** `1/2` and `1/3` land cleanly on whole grid ticks. Notice why halves and thirds cannot be counted together until they share the same slice size!',
      widget: {
        type: 'math-fraction-strip',
        mode: 'add-unlike',
        firstNum: 1,
        firstDen: 2,
        secondNum: 1,
        secondDen: 3,
        initialSubdivision: 4,
        promptHint: 'Try 5 parts, then 6 parts, then 12 parts. Which subdivisions align both strips?',
      },
    },
    whyItWorks: {
      title: 'You Can Only Add Quantities That Share the Same Unit',
      prompt:
        'Just as `2 meters + 3 centimeters` is not `5` of anything until you convert meters into centimeters (`200 cm + 3 cm`), a denominator names the **unit size** (`1/b`) while the numerator counts how many of those units you have. Multiplying top and bottom by the same nonzero number (`k/k = 1`) cuts finer slices without changing total length.',
      formulaReveal: {
        equation: 'a/b + c/d = (a·d + b·c) / (b·d)',
        caption: 'Rewriting both {{term:fraction|fractions}} over a common denominator counts pieces of identical size.',
      },
      workedExample: {
        title: 'Combining Two Trail Segments: 3/4 km + 5/6 km',
        problem: 'Find the exact total distance of 3/4 km plus 5/6 km in simplest form.',
        steps: [
          {
            expression: 'LCM(4, 6) = 12   ⇒   3/4 = 9/12   and   5/6 = 10/12',
            explanation: 'Twelfths is the coarsest grid on which both fourths (×3) and sixths (×2) align cleanly.',
          },
          {
            expression: '9/12 + 10/12 = 19/12 km  (or 1 7/12 km)',
            explanation: 'Count the twelve-ths directly: 9 + 10 = 19 twelfths, while the unit size (/12) stays unchanged.',
          },
        ],
        takeaway: 'Adding numerators AND denominators (getting 8/10) is impossible here—3/4 alone is already 0.75, plus 5/6 (0.83) must exceed 1.5!',
      },
      goDeeper: {
        title: 'Rational Numbers Fill the Number Line Densely',
        formula: 'Between any p/q and r/s sits their average: (p/q + r/s) / 2',
        body: 'Unlike whole numbers—where nothing sits between 3 and 4—fractions are dense on the number line: zoom in between any two distinct fractions and infinitely many finer fractions sit inside the gap.',
        dimensionalOrEngineeringNote:
          'Sanity check: Adding numerators and denominators (a+c)/(b+d) actually produces the "mediant," which always lies strictly BETWEEN a/b and c/d—so it can never be their sum!',
      },
    },
    yourTurn: {
      title: 'Compute an Exact Fraction Difference',
      prompt:
        'A carpenter trims `2/5` of an inch off a board that is `3/4` of an inch thick. How thick is the remaining board?',
      mathInput: {
        prompt: 'Compute 3/4 − 2/5 (enter a fraction like a/b or decimal):',
        unitSuffix: 'in',
        acceptedAnswers: ['7/20', '0.35'],
        misconceptions: [
          {
            match: '1/-1',
            feedback: 'Never subtract denominators! Convert fourths and fifths to twentieths first.',
          },
          {
            match: '1/20',
            feedback: 'Check the converted numerators: 3/4 = 15/20 and 2/5 = 8/20, then subtract 15 − 8.',
          },
        ],
        hint: 'Use common denominator 20: 3/4 = 15/20 and 2/5 = 8/20.',
        fallbackFeedback: 'Convert both fractions to twentieths (/20) and subtract the numerators.',
        successFeedback: 'Clean work! 15/20 − 8/20 = 7/20 in (0.35 in).',
      },
    },
    applyIt: {
      title: 'Catching the Denominator-Addition Mistake by Estimation',
      prompt:
        'A classmate claims that `1/2 + 2/3 = 3/5`. Without even finding a common denominator, how can number-line sense prove `3/5` cannot be right?',
      quiz: {
        prompt: 'Why is 1/2 + 2/3 = 3/5 immediately impossible on a number line?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because 2/3 is already 0.667, and adding 1/2 must exceed 1, whereas 3/5 is only 0.6.',
            isCorrect: true,
            feedback: 'Brilliant benchmark reasoning! Starting above 1/2 and adding another 1/2 must land past 1 (at 7/6), never shrink down to 0.6.',
          },
          {
            id: 'b',
            label: 'Because two fractions with odd and even denominators never have an exact sum.',
            isCorrect: false,
            feedback: 'Every pair of fractions has an exact sum; 1/2 + 2/3 equals 3/6 + 4/6 = 7/6.',
          },
          {
            id: 'c',
            label: 'Because adding two proper fractions always produces another proper fraction less than 1.',
            isCorrect: false,
            feedback: 'Two proper fractions larger than 1/2 (or averaging above 1/2) always sum to more than 1 whole.',
          },
          {
            id: 'd',
            label: 'Because you must multiply 1 × 2 on top and 2 × 3 on bottom to add fractions.',
            isCorrect: false,
            feedback: 'Multiplying tops and bottoms computes the product (1/2 × 2/3 = 2/6), not the sum!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Parallel Conductances',
        bridgeTitle: 'Adding Reciprocal Rates in Circuits',
        explanation: 'Parallel resistors combine via 1/R_eq = 1/R₁ + 1/R₂—using the exact common-denominator addition you just practiced.',
        targetLessonId: 'ee-ohms-law',
      },
    ],
  }),

  // M1.3
  buildMathCourseLesson({
    id: 'math-m1-3',
    courseCode: 'M1.3',
    unitId: 'math-m1',
    title: 'Multiplying & Dividing Fractions Visually',
    centralQuestion:
      'Why does multiplying two proper fractions make the answer smaller—and why does dividing by 1/4 multiply by 4?',
    observableOutcome:
      'Interpret fraction multiplication as taking a part of a part (area grid) and fraction division as counting how many divisor-sized scoops fit inside the dividend.',
    interactionSummary:
      'Overlap horizontal and vertical fraction strips to see why numerators and denominators multiply, and count fractional scoops.',
    prerequisiteIds: ['math-m1-2'],
    prerequisites: ['Equivalent fractions'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Number Sense · Fraction Multiplication & Reciprocal Division',
    buildDiscover: {
      title: 'Take a Fraction of a Fraction on a Unit Grid',
      prompt:
        'Step through the `1 × 1` unit square below—or adjust either fraction—to see why taking `2/3` of `3/4` leaves `6` doubly-shaded cells out of `12` (`1/2`).',
      widget: {
        type: 'math-fraction-strip',
        mode: 'multiply',
        firstNum: 2,
        firstDen: 3,
        secondNum: 3,
        secondDen: 4,
        initialSubdivision: 12,
        promptHint: 'Notice 4 columns × 3 rows = 12 equal cells in the whole, with 2 × 3 = 6 doubly shaded cells!',
      },
    },
    whyItWorks: {
      title: 'Part-of-a-Part Area & Counting Fractional Scoops',
      prompt:
        'Multiplying `(a/b) × (c/d)` splits a `1 × 1` unit square into `b × d` tiny rectangles and selects an `a × c` block of them. Meanwhile, `A ÷ (c/d)` asks: *"How many scoops of size `c/d` fit inside `A`?"* Since `d` unit-fractions `(1/d)` fit inside every `1` whole, `A × d` tells how many `1/d` pieces you have, and dividing by `c` groups them into scoops of size `c/d`!',
      formulaReveal: {
        equation: '(a/b) × (c/d) = (a·c)/(b·d)     and     (a/b) ÷ (c/d) = (a/b) × (d/c)',
        caption: 'Dividing by a nonzero fraction equals multiplying by its reciprocal because d/c counts how many c/d units fit in 1 whole.',
      },
      workedExample: {
        title: 'Serving 3/8-Liter Bottles From a 3/4-Liter Pitcher',
        problem: 'How many 3/8-liter trail bottles can be filled from 3/4 liter of water?',
        steps: [
          {
            expression: '(3/4) ÷ (3/8) = (3/4) × (8/3)',
            explanation: 'Each 1 liter holds 8/3 bottles of size 3/8 L, so multiply 3/4 L by the reciprocal 8/3.',
          },
          {
            expression: '(3 × 8) / (4 × 3) = 24 / 12 = 2 bottles',
            explanation: 'Cancel the shared factor 3 and divide 8 by 4: two 3/8-liter bottles equal 6/8 = 3/4 liter!',
          },
        ],
        takeaway: '“Invert and multiply” is not a magic trick—d/c is literally the number of (c/d)-sized pieces inside 1 whole!',
      },
      goDeeper: {
        title: 'Multiplicative Inverses Unify Multiplication and Division',
        formula: 'x ÷ y = x · y⁻¹   for every y ≠ 0',
        body: 'In higher algebra and university calculus, division disappears as a separate operation: dividing by any nonzero quantity y is simply multiplying by its multiplicative inverse y⁻¹ (whose product with y is 1). That is why zero has no reciprocal—no number multiplied by 0 can ever recover 1.',
        dimensionalOrEngineeringNote:
          'Units check: (3/4 liters) ÷ (3/8 liters/bottle) cancels liters and flips 1/(1/bottle) into bottles!',
      },
    },
    yourTurn: {
      title: 'Count Fractional Cuts in a Workshop',
      prompt:
        'A 3D-printer filament spool has `5/2` meters left (`2.5 m`). Each gear print uses `5/8` meter of filament. How many complete gears can you print?',
      mathInput: {
        prompt: 'Compute (5/2) ÷ (5/8):',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        misconceptions: [
          {
            match: '25/16',
            feedback: '25/16 comes from multiplying (5/2) × (5/8). Here we are dividing how many 5/8 m pieces fit in 5/2 m!',
          },
          {
            match: '1/4',
            feedback: '1/4 flips the dividend instead of the divisor! Since 5/2 m is larger than 5/8 m, more than 1 gear fits.',
          },
        ],
        hint: 'Rewrite 5/2 as 20/8, or multiply (5/2) × (8/5).',
        fallbackFeedback: 'Multiply 5/2 by the reciprocal 8/5 and cancel the 5s.',
        successFeedback: 'Exact! (5/2) × (8/5) = 8/2 = 4 gears (since 4 × 5/8 = 20/8 = 5/2 m).',
      },
    },
    applyIt: {
      title: 'When Does Multiplication Shrink vs. Grow?',
      prompt:
        'In elementary school, multiplying whole numbers like `3 × 4` seemed to "always make things bigger." How does scaling by fractions refine that rule?',
      quiz: {
        prompt: 'For a positive quantity Q, when does multiplying Q × r produce a result smaller than Q?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Whenever 0 < r < 1, because you are taking strictly less than one full copy of Q.',
            isCorrect: true,
            feedback: 'Exactly! Multiplication is scaling: r > 1 stretches Q, r = 1 preserves Q, and 0 < r < 1 shrinks Q.',
          },
          {
            id: 'b',
            label: 'Whenever r is written as a fraction with a numerator and denominator.',
            isCorrect: false,
            feedback: 'Improper fractions like r = 5/3 are greater than 1 and stretch Q to a larger value!',
          },
          {
            id: 'c',
            label: 'Never—multiplying two positive numbers must always increase the starting value.',
            isCorrect: false,
            feedback: 'Try half of 10: 10 × (1/2) = 5, which is smaller than 10.',
          },
          {
            id: 'd',
            label: 'Whenever the denominator of r is an even number.',
            isCorrect: false,
            feedback: 'Parity does not control scaling; r = 3/2 has an even denominator yet enlarges Q by 50%.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Dimensional Analysis',
        bridgeTitle: 'Canceling Units Like Fraction Factors',
        explanation: 'Converting m/s to km/h multiplies by (1 km / 1000 m) × (3600 s / 1 h)—canceling units just like common factors in fractions.',
      },
    ],
  }),

  // M1.4
  buildMathCourseLesson({
    id: 'math-m1-4',
    courseCode: 'M1.4',
    unitId: 'math-m1',
    title: 'Ratios, Unit Rates & Proportional Scaling',
    centralQuestion:
      'How do you tell whether a paint mix, recipe, or map scale is changing proportionally rather than shifting by addition?',
    observableOutcome:
      'Distinguish multiplicative scaling from additive differences, compute unit rates, and solve proportional equations cleanly.',
    interactionSummary:
      'Scale linked paint bars together by the same multiplier to see how every proportional batch keeps the exact same ratio and unit rate.',
    prerequisiteIds: ['math-m1-3'],
    prerequisites: ['Fraction multiplication & division'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Proportional Reasoning · Unit Rates & Constant of Proportionality',
    buildDiscover: {
      title: 'Scale Both Paint Bars Without Changing the Shade',
      prompt:
        'Slide the batch multiplier below for our `3 : 2` cobalt paint mix (`3 mL blue pigment : 2 mL white base`). Watch both {{term:ratio|ratio}} bars grow by the **same multiplier** while the pigment per 1 mL of white base stays locked at `1.5`.',
      widget: {
        type: 'math-ratio-tape',
        mode: 'ratio',
        leftLabel: 'Blue Pigment',
        rightLabel: 'White Base',
        baseLeft: 3,
        baseRight: 2,
        initialScale: 2,
        unitLeft: 'mL',
        unitRight: 'mL',
        promptHint: 'Try Scale ×1, ×3, and ×5: Blue Pigment ÷ White Base always stays 1.5, so the cobalt color never shifts!',
      },
    },
    whyItWorks: {
      title: 'Proportional Relationships Multiply—They Never Just Add',
      prompt:
        'If a `4 cm × 6 cm` photo has `2 cm` **added** to each side (`6 cm × 8 cm`), the image visibly distorts because `6/4 = 1.5` changed to `8/6 ≈ 1.33`. True {{term:proportion|proportional}} scaling multiplies both quantities by the same factor `s`, keeping their **unit rate** `k = y / x` constant everywhere.',
      formulaReveal: {
        equation: 'y = k · x   (where k = y / x)',
        caption: 'In a proportional relationship, both amounts scale by the same multiplier, so the unit rate k stays constant and 0 in always gives 0 out.',
      },
      workedExample: {
        title: 'Unit-Rate Method: Solar Charging',
        problem: 'A portable solar panel stores 18 watt-hours (Wh) in 12 minutes. At the same rate, how much energy does it store in 30 minutes?',
        steps: [
          {
            expression: 'Unit rate k = 18 Wh ÷ 12 min = 1.5 Wh/min',
            explanation: 'Divide output by input to find how much energy arrives in 1 single minute.',
          },
          {
            expression: 'Energy in 30 min = 1.5 Wh/min × 30 min = 45 Wh',
            explanation: 'Scale the 1-minute unit rate by 30 minutes (minutes cancel, leaving Wh).',
          },
        ],
        takeaway: 'Finding the 1-unit rate first turns every proportion problem into one division followed by one multiplication.',
      },
      goDeeper: {
        title: 'Proportions Are Straight Lines Through the Origin (0, 0)',
        formula: 'f(c · x) = c · f(x)   ⇒   f(0) = 0',
        body: 'In algebra and linear algebra, proportional laws y = kx are the exact 1D linear maps! Notice why a taxi fare with a $4 base fee (y = 2x + 4) is linear but NOT proportional: doubling miles from 5 to 10 changes the fare from $14 to $24 rather than doubling it to $28.',
        dimensionalOrEngineeringNote:
          'Map scale example: 1 : 25,000 is dimensionless—1 cm on paper represents 25,000 cm (250 m) on the ground.',
      },
    },
    yourTurn: {
      title: 'Scale a Laboratory Electrolyte Mix',
      prompt:
        'A battery electrolyte recipe uses `14 grams` of lithium salt for every `35 mL` of solvent. How many grams of lithium salt are needed for `50 mL` of solvent at the exact same concentration?',
      mathInput: {
        prompt: 'Enter the grams of salt needed for 50 mL:',
        placeholder: 'e.g. 20',
        unitSuffix: 'g',
        acceptedAnswers: ['20'],
        misconceptions: [
          {
            match: '29',
            feedback: '29 g comes from adding +15 (since 35 + 15 = 50). Concentration requires multiplicative scaling, not adding +15!',
          },
          {
            match: '125',
            feedback: 'You inverted the unit rate (35/14 × 50). Salt is smaller than solvent: 14 / 35 = 0.4 g per mL.',
          },
        ],
        hint: 'Find the unit rate first: 14 g ÷ 35 mL = 2/5 = 0.4 g/mL, then multiply by 50 mL.',
        fallbackFeedback: 'Simplify 14/35 to 2/5 g per mL, then multiply by 50 mL.',
        successFeedback: 'Exact! 14/35 = 0.4 g/mL, and 0.4 × 50 mL = 20 g.',
      },
    },
    applyIt: {
      title: 'Spotting True Proportionality vs. Fixed Offsets',
      prompt:
        'A relationship is proportional only when **0 in gives 0 out** and **doubling the first amount always doubles the second** (keeping the unit rate constant).',
      quiz: {
        prompt: 'In which situation does doubling the first amount ALWAYS double the second amount?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The weight of uniform copper wire when you cut twice as many meters.',
            isCorrect: true,
            feedback: 'Spot on! Zero meters weighs 0 g, and every meter adds the exact same weight—so doubling the length always doubles the mass, keeping grams per meter constant.',
          },
          {
            id: 'b',
            label: 'An online order’s total cost when every order adds a flat $6 shipping fee.',
            isCorrect: false,
            feedback: 'That flat $6 fee breaks proportionality! If each item is $10, 1 item costs $16, but 2 items cost $26—not double $16 ($32)—and 0 items still starts at $6.',
          },
          {
            id: 'c',
            label: 'A square patio’s area when you double the length of each side.',
            isCorrect: false,
            feedback: 'Try numbers! A 2 m × 2 m patio has area 4 m², but doubling each side to 4 m × 4 m jumps the area to 16 m²—four times larger, not double!',
          },
          {
            id: 'd',
            label: 'Your older sister’s age compared to yours if she is 3 years older.',
            isCorrect: false,
            feedback: 'Ages grow by adding the same years, not multiplying! When you are 3 she is 6 (double), but when your age doubles to 6 she is 9—not 12!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Molarity & Stoichiometry',
        bridgeTitle: 'Chemical Recipes Scale by Mole Ratios',
        explanation: 'Every balanced chemical equation is a strict proportional recipe among numbers of molecules.',
        targetLessonId: 'chem-bonding',
      },
    ],
  }),

  // M1.5
  buildMathCourseLesson({
    id: 'math-m1-5',
    courseCode: 'M1.5',
    unitId: 'math-m1',
    title: 'Percentages & the +20% / −20% Asymmetry Trap',
    centralQuestion:
      'If a stock or price rises by 20% and then drops by 20%, why don’t you end up back where you started?',
    observableOutcome:
      'Model percent increases and decreases as single multiplicative growth factors (1 ± r) and chain compound percentage changes accurately.',
    interactionSummary:
      'Test successive percentage increases and decreases on the Percent-Change Workbench to watch how the reference base shifts.',
    prerequisiteIds: ['math-m1-4'],
    prerequisites: ['Ratios & decimals'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Proportional Reasoning · Multiplicative Percent Factors',
    buildDiscover: {
      title: 'Test Successive Percentage Shifts on a 100-Unit Bar',
      prompt:
        'Explore the percent-change model below. Notice that "percent" literally means **per hundred** (`/100`), and every percent change multiplies the **current** base rather than adding a fixed dollar amount.',
      widget: {
        type: 'math-ratio-tape',
        mode: 'percent-change',
        leftLabel: 'Original Base',
        rightLabel: 'Adjusted Value',
        baseLeft: 100,
        baseRight: 120,
        initialScale: 20,
        unitLeft: '$',
        unitRight: '$',
        promptHint: 'If $100 grows +20% to $120, notice that 20% of the NEW $120 base is $24—not $20!',
      },
    },
    whyItWorks: {
      title: 'Why Percent Changes Multiply',
      prompt:
        'Every percent change multiplies the **current** amount rather than adding a fixed dollar figure. Raising $100 by 20% (**× 1.20**) gives $100 plus a $20 gain (**$120**). Cutting that new price by 20% (**× 0.80**) takes 20% off the original $100 (−$20, canceling the gain) **and** 20% off the $20 gain itself (−$4), leaving **$96**.',
      formulaReveal: {
        equation: 'New = Start × (1 ± r)',
        caption:
          'Write the percent as a decimal r (20% = 0.20): use + to grow and − to drop. Chaining both gives (1 + r)(1 − r) = 1 − r + r − r² = 1 − r²: the +r and −r cancel, leaving an extra −r² cut taken from the gain (0.20 × 0.20 = 0.04, leaving 0.96).',
      },
      workedExample: {
        title: 'Reversing a Discount to Recover Original Price',
        problem: 'After a 25% clearance discount, a telescope costs $180. What was its original price before the sale?',
        steps: [
          {
            expression: '0.75 × Original = $180',
            explanation: 'A 25% discount off the unknown original price leaves 75% (multiplier 0.75) of Original—do NOT add 25% of $180!',
          },
          {
            expression: 'Original = $180 ÷ 0.75 = $240',
            explanation: 'Divide by the multiplier 0.75 (3/4). Check: 25% of $240 is $60, and $240 − $60 = $180.',
          },
        ],
        takeaway: 'Always identify WHICH quantity is the 100% reference base before multiplying or dividing.',
      },
      goDeeper: {
        title: 'Algebraic Symmetry Breakdown: Difference of Squares',
        formula: '(1 + r)(1 − r) = 1 − r + r − r² = 1 − r²',
        body: 'Expanding the two multipliers distributes (1 − r) across both 1 and +r: 1·(1 − r) + r·(1 − r) = 1 − r + r − r² = 1 − r². The middle terms −r and +r cancel, leaving only the extra cut −r² (fraction r taken off the gain r). For ±10% (r = 0.10), 1 − 0.10² = 0.99 (−1%). For ±50% (r = 0.50), 1 − 0.50² = 0.75 (−25%), so undoing a 50% drop (× 0.5) requires a +100% gain (× 2)!',
        dimensionalOrEngineeringNote:
          'Finance terminology: To avoid confusion between relative percent change and absolute shifts in rates, economists call a change from 4% to 6% "+200 basis points (+2 percentage points)" vs. a "+50% relative increase."',
      },
    },
    yourTurn: {
      title: 'Chain Two Percentage Changes',
      prompt:
        'A reservoir holds `500` megaliters of water. Spring snowmelt increases its volume by `30%`, and summer evaporation then reduces that new volume by `20%`. How many megaliters remain?',
      mathInput: {
        prompt: 'Compute 500 × 1.30 × 0.80:',
        placeholder: 'e.g. 520',
        unitSuffix: 'ML',
        acceptedAnswers: ['520'],
        misconceptions: [
          {
            match: '550',
            feedback: '550 ML comes from naively adding +30% − 20% = +10%. Multiply the factors instead: 1.30 × 0.80 = 1.04!',
          },
        ],
        hint: 'First 500 × 1.30 = 650 ML; then keep 80% (0.80) of 650 ML.',
        fallbackFeedback: 'Multiply 500 by 1.30, then multiply that result by 0.80.',
        successFeedback: 'Spot on! 1.30 × 0.80 = 1.04 (+4% net), giving 520 ML.',
      },
    },
    applyIt: {
      title: 'Recovering From a 20% Drop',
      prompt:
        'A solar battery’s stored charge drops by `20%` overnight (from `100%` down to `80%`). By what percentage must `80%` increase to get all the way back to `100%`?',
      quiz: {
        prompt: 'What percentage gain restores a 20% loss back to 100%?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '+25%, because multiplying 0.80 (4/5) by its reciprocal 5/4 = 1.25 restores 1.00.',
            isCorrect: true,
            feedback: 'Exact! Gaining 20 units on a base of 80 is 20 / 80 = 1/4 = +25%.',
          },
          {
            id: 'b',
            label: '+20%, because adding 20% cancels subtracting 20%.',
            isCorrect: false,
            feedback: '+20% of 80 only adds 16 units, reaching 96 instead of 100.',
          },
          {
            id: 'c',
            label: '+24%, because 4% was lost in the asymmetry.',
            isCorrect: false,
            feedback: '80 × 1.24 = 99.2, still just shy of 100. Divide 1.00 ÷ 0.80 = 1.25 (+25%).',
          },
          {
            id: 'd',
            label: '+80%, because 80% of the battery remained.',
            isCorrect: false,
            feedback: '+80% of 80 would jump to 144! You only need +20 units out of 80, which is 25%.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Population Growth Factors',
        bridgeTitle: 'Generation-to-Generation Multipliers',
        explanation: 'Population ecologists track finite growth rates λ = 1 + r across seasons using the exact multiplicative percent logic you just mastered.',
      },
    ],
  }),

  // M1.6
  buildMathCourseLesson({
    id: 'math-m1-6',
    courseCode: 'M1.6',
    unitId: 'math-m1',
    title: 'Signed Numbers & Why Negative × Negative Is Positive',
    centralQuestion:
      'What does a negative number measure physically—and why must (−3) × (−4) equal +12 rather than −12?',
    observableOutcome:
      'Add, subtract, multiply, and divide signed numbers using directed number-line jumps, absolute value distance, and distributive symmetry.',
    interactionSummary:
      'Step across zero on the Directed Number Line to see subtraction as adding the opposite and negative multiplication as direction reversal.',
    prerequisiteIds: ['math-m1-5'],
    prerequisites: ['Number line & opposites'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Number Sense · Integers, Absolute Value & Signed Operations',
    buildDiscover: {
      title: 'Step Across Zero With Directed Jumps',
      prompt:
        'Explore starting positions and signed jumps on the number line below. Notice how every number has both a **magnitude** (its {{term:absolute-value|absolute value}} `|x|`, distance from `0`) and a **direction** (`+` right, `−` left).',
      widget: {
        type: 'math-number-line',
        mode: 'jump',
        min: -12,
        max: 12,
        step: 1,
        initialValue: -3,
        secondaryValue: 7,
        promptHint: 'Compare starting at −3 and jumping +7 (lands at +4) vs. jumping −5.',
      },
    },
    whyItWorks: {
      title: 'Multiplying by −1 Flips Direction Across Zero',
      prompt:
        'Subtracting a number is identical to adding its opposite: `a − (−b) = a + b` (removing a $5 debt makes you $5 richer!). And why does `(−3) × (−4) = +12`? Two independent ways make it unmistakable: **(1) Direction**: multiplying by `−1` flips an arrow `180°` across zero, so flipping *twice* points right (`+`) again; **(2) Pattern & Distributive Law**: `−3 × (4 + (−4)) = −3 × 0 = 0`, and since `(−3)(4) = −12`, the second term `(−3)(−4)` **must** be `+12` so `−12 + 12 = 0`!',
      formulaReveal: {
        equation: 'a − b = a + (−b)\n(−a) × (−b) = +ab',
        caption: 'Reversing direction twice restores positive orientation and preserves the distributive law.',
      },
      workedExample: {
        title: 'Ocean Trench Elevation Difference & Rate Reversal',
        problem: '(a) Find the vertical distance from −85 m (submarine) to +15 m (deck). (b) Evaluate (−4)² vs. −4².',
        steps: [
          {
            expression: '(a)  Distance = |15 − (−85)| = |15 + 85| = 100 m',
            explanation: 'Distance between two points x₁ and x₂ on any line is always |x₂ − x₁|.',
          },
          {
            expression: '(b)  (−4)² = (−4)(−4) = +16   whereas   −4² = −(4 × 4) = −16',
            explanation: 'Exponents bind tighter than a leading minus sign unless parentheses enclose the negative base!',
          },
        ],
        takeaway: 'Watch parentheses with exponents: (−4)² squares −4 to get +16, while −4² negates 4² to get −16.',
      },
      goDeeper: {
        title: 'Time-Reversal Symmetry in Kinematics',
        formula: 'Δx = v · Δt   ⇒   (−3 m/s) × (−4 s) = +12 m',
        body: 'Imagine a train moving westward (v = −3 m/s) passing station 0 right now (t = 0). Where was it 4 seconds AGO (Δt = −4 s)? It was 12 meters EAST of the station (+12 m)! Physics relies on (−)×(−) = (+) so a single equation works forward and backward in time.',
        dimensionalOrEngineeringNote:
          'Absolute value warning: |a + b| ≤ |a| + |b| (the Triangle Inequality)—equality holds only when a and b share the same sign.',
      },
    },
    yourTurn: {
      title: 'Evaluate a Signed Expression Carefully',
      prompt:
        'Watch both signs and parentheses! Compute the exact value of `(−3)² − 2 × (−5)`.',
      mathInput: {
        prompt: 'Evaluate (−3)² − 2 × (−5):',
        placeholder: 'e.g. 19',
        acceptedAnswers: ['19'],
        misconceptions: [
          {
            match: '1',
            feedback: 'Check (−3)²: squaring −3 multiplies (−3)(−3) = +9, not −9!',
          },
          {
            match: '-1',
            feedback: 'Subtracting 2 × (−5) means subtracting −10, which adds +10: 9 − (−10) = 9 + 10.',
          },
        ],
        hint: 'First find (−3)² = 9 and 2 × (−5) = −10, then subtract: 9 − (−10).',
        fallbackFeedback: 'Evaluate (−3)² = 9 and 2 × (−5) = −10 first, then compute 9 − (−10).',
        successFeedback: 'Exact! (−3)² = 9 and 2 × (−5) = −10, so 9 − (−10) = 9 + 10 = 19.',
      },
    },
    applyIt: {
      title: 'Distance Between Signed Coordinates',
      prompt:
        'On Mars, afternoon surface temperature reaches `+18 °C` and midnight temperature plunges to `−67 °C`. Which expression always gives the magnitude of the temperature swing?',
      quiz: {
        prompt: 'What is the total temperature drop from +18 °C down to −67 °C?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '85 °C, because 18 − (−67) = 18 + 67 crosses 18 degrees to 0 plus 67 degrees below 0.',
            isCorrect: true,
            feedback: 'Spot on! Crossing zero adds both distances to 0: 18 + 67 = 85 °C.',
          },
          {
            id: 'b',
            label: '49 °C, because |67 − 18| subtracts the smaller number from the larger.',
            isCorrect: false,
            feedback: '67 − 18 treats both temperatures as if they were on the same side of 0 °C!',
          },
          {
            id: 'c',
            label: '−49 °C, because 18 + (−67) combines the two readings directly.',
            isCorrect: false,
            feedback: 'Adding x₁ + x₂ finds the sum, whereas change or distance requires subtraction x₂ − x₁.',
          },
          {
            id: 'd',
            label: '−85 °C, because distance between two numbers on a number line can be negative.',
            isCorrect: false,
            feedback: 'Signed change is −85 °C, while magnitude/drop size |−67 − 18| = +85 °C.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: '1D Velocity & Displacement Vectors',
        bridgeTitle: 'Signs Encode Direction in Physics',
        explanation: 'In physics, + and − along an axis represent opposite spatial directions rather than "more than nothing" vs. "less than nothing."',
      },
    ],
  }),

  // M1.7
  buildMathCourseLesson({
    id: 'math-m1-7',
    courseCode: 'M1.7',
    unitId: 'math-m1',
    title: 'Powers, Roots, Scientific Scale & Prime Building Blocks',
    centralQuestion:
      'Why does any nonzero number to the 0th power equal 1, why do negative exponents make fractions, and how do prime numbers build every integer?',
    observableOutcome:
      'Apply integer exponent laws (including x⁰ = 1 and x⁻ⁿ = 1/xⁿ), express extreme scales in scientific notation, and factor integers into unique primes.',
    interactionSummary:
      'Arrange factor rectangles and power chains to see prime building blocks alongside positive, zero, and negative exponents.',
    prerequisiteIds: ['math-m1-6'],
    prerequisites: ['Signed multiplication & division'],
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Number Sense · Exponent Laws, Scientific Notation & Primes',
    buildDiscover: {
      title: 'Prime vs. Composite: The Tile Rectangle Test',
      prompt:
        'Imagine arranging `n` square tiles into neat, equal rows with none left over. Every complete rectangle reveals a **factor pair** (`rows × columns = n`). A **composite number** like `18` folds into three different rectangles (`1×18`, `2×9`, and `3×6`), whereas a **prime number** like `19` cannot split into equal rows of `2`, `3`, or more—it only fits in **one single row** (`1×19`). Because primes (`2, 3, 5, 7, 11, 13…`) cannot be broken into smaller whole-number factors, they multiply together to build every larger whole number.',
      widget: {
        type: 'math-place-value',
        mode: 'factors',
        initialNumber: 18,
        promptHint:
          'Tap 1 × 18, 2 × 9, or 3 × 6 to view each rectangle for 18, then tap + to see 19 stay in one single row!',
      },
    },
    whyItWorks: {
      title: 'Stepping Down Exponents Divides by the Base',
      prompt:
        'Watch the pattern as powers of `3` step down by `1`: `3³ = 27 → 3² = 9 → 3¹ = 3`. Every step down **divides by 3**! Stepping down one more time forces **`3⁰ = 3 ÷ 3 = 1`**, and stepping below zero gives **`3⁻¹ = 1/3`** and **`3⁻² = 1/9`** (positive fractions, *never* negative numbers!). Combining powers of 10 gives **{{term:scientific-notation|scientific notation}}** `a × 10ⁿ` (`1 ≤ |a| < 10`), letting scientists compare an atom (`10⁻¹⁰ m`) to a galaxy (`10²¹ m`) at a glance.',
      formulaReveal: {
        equation: 'bᵐ · bⁿ = bᵐ⁺ⁿ,     b⁰ = 1  (b ≠ 0),     b⁻ⁿ = 1 / bⁿ',
        caption: 'Exponents turn multiplication into addition of powers and division into subtraction of powers.',
      },
      workedExample: {
        title: 'Comparing Cosmic & Microscopic Scales',
        problem: 'Light travels at 3 × 10⁸ m/s. How far does light travel in a 2-nanosecond (2 × 10⁻⁹ s) computer clock cycle?',
        steps: [
          {
            expression: 'd = (3 × 10⁸ m/s) × (2 × 10⁻⁹ s) = (3 × 2) × 10⁸⁺⁽⁻⁹⁾ m',
            explanation: 'Multiply the leading coefficients (3 × 2) and add the exponents of 10 (8 − 9 = −1).',
          },
          {
            expression: 'd = 6 × 10⁻¹ m = 0.6 m  (60 centimeters)',
            explanation: '10⁻¹ = 1/10, so light travels only 60 cm during one 2 ns processor tick—which is why CPU cores must be tiny!',
          },
        ],
        takeaway: 'Negative exponents mean reciprocal smallness (10⁻⁹ = one billionth), never a negative sign.',
      },
      goDeeper: {
        title: 'Unique Prime Factorization & Why √2 Cannot Be a Fraction',
        formula: 'Every integer N ≥ 2 factors uniquely as p₁^{a₁} · p₂^{a₂} ⋯ p_k^{a_k}',
        body: 'Prime factorization explains why √2 is irrational! If √2 = a/b for whole numbers, squaring gives 2b² = a². Count how many times the prime 2 appears: in a² every prime factor is doubled (an EVEN count of 2s), whereas 2b² adds one extra 2 (an ODD count of 2s)—a contradiction! That forces us to expand the number line from rational fractions to real numbers.',
        dimensionalOrEngineeringNote:
          'Why is 1 excluded from primes? If 1 were prime, 6 = 2×3 = 1×2×3 = 1²×2×3 would break uniqueness of prime factorization.',
      },
    },
    yourTurn: {
      title: 'Evaluate Zero and Negative Exponents',
      prompt:
        'Use the step-down division pattern (`b⁰ = 1` and `b⁻ⁿ = 1/bⁿ`) to find the exact value of `5⁰ + 2⁻²`.',
      mathInput: {
        prompt: 'Compute 5⁰ + 2⁻² (fraction or decimal):',
        placeholder: 'e.g. 5/4 or 1.25',
        acceptedAnswers: ['5/4', '1.25', '1 1/4'],
        misconceptions: [
          {
            match: '0.25',
            feedback: 'Remember 5⁰ = 1, not 0! Dividing 5¹ ÷ 5 gives 1.',
          },
          {
            match: '-3',
            feedback: '2⁻² is a reciprocal fraction (1 / 2² = 1/4), not −4!',
          },
        ],
        hint: '5⁰ = 1, and 2⁻² = 1 / 2² = 1/4 = 0.25.',
        fallbackFeedback: 'Evaluate 5⁰ = 1 and 2⁻² = 1/4, then add them.',
        successFeedback: 'Exact! 5⁰ + 2⁻² = 1 + 1/4 = 5/4 (1.25).',
      },
    },
    applyIt: {
      title: 'Orders of Magnitude in Scientific Notation',
      prompt:
        'A human red blood cell has diameter `8 × 10⁻⁶ m`, while a hydrogen atom has diameter `1 × 10⁻¹⁰ m`. How many times wider is the red blood cell than the hydrogen atom?',
      quiz: {
        prompt: 'Compute the scale ratio (8 × 10⁻⁶ m) ÷ (1 × 10⁻¹⁰ m):',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '80,000 times wider (8 × 10⁴), because (−6) − (−10) = +4.',
            isCorrect: true,
            feedback: 'Spot on! Subtracting the denominator exponent gives 8 × 10⁻⁶⁻⁽⁻¹⁰⁾ = 8 × 10⁴ = 80,000.',
          },
          {
            id: 'b',
            label: '8 × 10⁻¹⁶ times wider, from adding the exponents −6 and −10.',
            isCorrect: false,
            feedback: 'Adding exponents multiplies the two lengths; dividing subtracts the denominator exponent: −6 − (−10) = +4.',
          },
          {
            id: 'c',
            label: '32 times wider, from multiplying 8 by the difference of 10 and 6.',
            isCorrect: false,
            feedback: 'Each step of 1 in the exponent of 10 multiplies by 10, not adds 1—four orders of magnitude is 10⁴ = 10,000!',
          },
          {
            id: 'd',
            label: '0.0008 times wider (8 × 10⁻⁴), from computing 6 − 10 = −4.',
            isCorrect: false,
            feedback: 'A cell (10⁻⁶ m) is much larger than an atom (10⁻¹⁰ m), so the ratio must be much greater than 1!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Cosmic & Atomic Orders of Magnitude',
        bridgeTitle: 'Powers of 10 Span the Universe',
        explanation: 'Scientific notation lets astronomers and chemists navigate 40 orders of magnitude without drowning in zeros.',
        targetLessonId: 'exp-bighistory-cosmic-calendar',
      },
    ],
  }),
];
