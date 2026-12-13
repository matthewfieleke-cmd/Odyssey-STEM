import type { Lesson } from '../../types/curriculum';
import { expMathPaperFoldLesson } from '../lessons/explorer/expMathPaperFold';
import { buildMathCourseLesson } from './lessonFactory';

export const M5_EXPONENTIALS_LOGS_LESSONS: Lesson[] = [
  // M5.1 — Merged Explorer Mission in exact sequence
  expMathPaperFoldLesson,

  // M5.2
  buildMathCourseLesson({
    id: 'math-m5-2',
    courseCode: 'M5.2',
    unitId: 'math-m5',
    title: 'Compound Growth & Discovering Euler’s Number e',
    centralQuestion:
      'If a bank pays 100% annual interest compounded every month, every second, or continuously, does your money blow up to infinity—or settle onto one famous number?',
    observableOutcome:
      'Model discrete and continuous compound growth A = P(1 + r/n)^{nt} → P·e^{rt} and explain why (1 + 1/n)ⁿ converges to Euler’s constant e ≈ 2.71828.',
    interactionSummary:
      'Slide base b onto e ≈ 2.72 in the Exponential & Logarithm Explorer to compare continuous growth against base-2 and base-3 curves.',
    prerequisiteIds: ['exp-math-paper-fold'],
    prerequisites: ['Exponential doubling y = y₀ · 2ⁿ'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Compound Interest & Euler’s Constant e',
    buildDiscover: {
      title: 'Compare Base b = 2, Euler’s e ≈ 2.72, and b = 3',
      prompt:
        'In the Exponential Explorer below, slide base `b` across `2.0`, `2.7` (`e`), and `3.0` while toggling the mirror curve `log_b(x)`. Watch how {{term:exponential-growth|exponential growth}} passes cleanly through `(0, 1)` and `(1, b)` for every positive base!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 2.7,
        initialA: 1,
        promptHint: 'Notice at x = 0 every bˣ equals 1, and at x = 1 the height equals the base b itself!',
      },
    },
    whyItWorks: {
      title: 'Why Splitting Interest Finer Hits a Ceiling at e ≈ 2.71828',
      prompt:
        'Start with `$1` at `100%` nominal rate (`r = 1`) for `1` year: compounding **once** gives `(1 + 1)¹ = $2.00`; **quarterly** (`4` times at `25%`) gives `(1 + 1/4)⁴ ≈ $2.441`; **daily** (`365` times) gives `(1 + 1/365)³⁶⁵ ≈ $2.7146`. Why doesn’t `n → ∞` explode? Because while the exponent `n` grows, each step’s boost `1/n` shrinks at the exact matching pace—settling onto **Euler’s number `e ≈ 2.7182818...`**! For any rate `r` over time `t`, continuous compounding obeys **`A(t) = P · e^{rt}`**.',
      formulaReveal: {
        equation: 'e = lim_{n→∞} (1 + 1/n)ⁿ ≈ 2.71828     |     Continuous Growth:  A(t) = P · e^{rt}',
        caption: 'Discrete compounding A = P(1 + r/n)^{nt} smoothly approaches P · e^{rt} as compounding intervals shrink.',
      },
      workedExample: {
        title: 'Annual vs. Continuous Compounding Over 10 Years',
        problem: 'Compare $1,000 invested at r = 8% (0.08) for t = 10 years compounded (a) once per year vs. (b) continuously.',
        steps: [
          {
            expression: '(a) Annual (n = 1):   A = 1000(1 + 0.08)¹⁰ = 1000(2.1589) ≈ $2,158.92',
            explanation: 'Each year multiplies the balance by 1.08 ten times in succession.',
          },
          {
            expression: '(b) Continuous:       A = 1000 · e^{0.08 × 10} = 1000 · e^{0.8} ≈ 1000(2.2255) = $2,225.54',
            explanation: 'Instantaneous reinvestment adds $66.62 over annual compounding—finite, predictable, and bounded!',
          },
        ],
        takeaway: 'Compounding infinitely often adds a modest bonus over annual compounding, never infinite wealth!',
      },
      goDeeper: {
        title: 'Jacob Bernoulli’s 1683 Discovery & Why Calculus Loves Base e',
        formula: 'd/dx (eˣ) = eˣ     and     eˣ = 1 + x + x²/2! + x³/3! + …',
        body: 'Jacob Bernoulli discovered e in 1683 while studying compound interest—decades before Leonhard Euler named the constant e! Base e is the natural language of science because y = eˣ is the ONLY curve (up to scaling) whose instantaneous slope at every point x equals its exact height y at that point.',
        dimensionalOrEngineeringNote:
          'Rule of 70 shortcut: Because ln(2) ≈ 0.693, a quantity growing continuously at r% per year doubles in roughly 70 / r years!',
      },
    },
    yourTurn: {
      title: 'Compute Continuous Bacterial Growth',
      prompt:
        'A culture of `500` bacteria grows continuously according to `N(t) = 500 · e^{0.2t}`, where `t` is measured in hours. How many bacteria are present at **`t = 5` hours** (round to the nearest whole bacterium, or enter `500*e`)?',
      mathInput: {
        prompt: 'Evaluate N(5) = 500 · e^{0.2 × 5}:',
        placeholder: 'e.g. 1359 or 500*e',
        unitSuffix: 'bacteria',
        tolerance: 1.5,
        acceptedAnswers: ['500*e', '1359', '1359.14'],
        misconceptions: [
          {
            match: '1000',
            feedback: '1000 treats e¹ as 2 instead of Euler’s constant e ≈ 2.71828: multiply 500 × 2.71828!',
          },
          {
            match: '500',
            feedback: '500 is the initial count N(0) = 500 · e⁰; at t = 5 hours the exponent is 0.2 × 5 = 1, giving 500 · e¹!',
          },
        ],
        hint: 'Notice 0.2 × 5 = 1, so N(5) = 500 · e¹ ≈ 500 × 2.7183.',
        fallbackFeedback: 'Simplify the exponent 0.2 × 5 = 1 first, then multiply 500 by e ≈ 2.71828.',
        successFeedback: 'Spot on! 0.2 × 5 = 1, so N(5) = 500 · e ≈ 1,359 bacteria.',
        keypad: ['e', '*', '.'],
      },
    },
    applyIt: {
      title: 'The Compounding Frequency Myth',
      prompt:
        'A promotional poster claims: *"If we compound your 100% interest every microsecond instead of once a year, $100 will turn into millions by December 31!"*',
      quiz: {
        prompt: 'What actually happens to $100 at 100% nominal annual interest over 1 year if compounded every microsecond?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It approaches $100 · e ≈ $271.83, because shrinking step size 1/n balances the growing exponent n.',
            isCorrect: true,
            feedback: 'Exactly right! Even continuous compounding caps 1-year growth at 100% nominal rate to a factor of e ≈ 2.71828.',
          },
          {
            id: 'b',
            label: 'It grows past $1,000,000 because raising any number > 1 to a millionth power explodes.',
            isCorrect: false,
            feedback: 'Watch the base: it is (1 + 0.000001)^{1,000,000}, not 2^{1,000,000}! Because the base hugs 1, the product converges to e.',
          },
          {
            id: 'c',
            label: 'It collapses back to $100.00 because 1/n rounds down to zero interest per microsecond.',
            isCorrect: false,
            feedback: '1⁰ is 1, and (1 + 1/n)ⁿ is an indeterminate 1^∞ limit whose binomial expansion 1 + n(1/n) + … exceeds 2.718!',
          },
          {
            id: 'd',
            label: 'It stops at exactly $200.00 regardless of how many compounding periods are used.',
            isCorrect: false,
            feedback: '$200 is simple 1-period interest; earning interest on earlier interest lifts the total from $200 up to $271.83.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Atmospheric Pressure & Thermal Boltzmann Factors',
        bridgeTitle: 'Euler’s Constant Appears Wherever Change Is Proportional to State',
        explanation: 'Barometric pressure P(h) = P₀ · e^{−h/H} and capacitor voltage both follow base-e laws automatically.',
      },
    ],
  }),

  // M5.3
  buildMathCourseLesson({
    id: 'math-m5-3',
    courseCode: 'M5.3',
    unitId: 'math-m5',
    title: 'Exponential Decay, Half-Life & Cooling Curves',
    centralQuestion:
      'If half of a radioactive sample decays in 5,730 years, why doesn’t the remaining half vanish completely in the next 5,730 years?',
    observableOutcome:
      'Model exponential decay N(t) = N₀ · (1/2)^{t / T_{1/2}} = N₀ · e^{−kt} and Newton cooling curves with horizontal asymptotes.',
    interactionSummary:
      'Slide base b below 1.0 (e.g., b = 0.5) in the Exponential Explorer to observe repeated halving and horizontal asymptote behavior.',
    prerequisiteIds: ['math-m5-2'],
    prerequisites: ['Exponential growth & exponents'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Exponential Decay & Half-Life',
    buildDiscover: {
      title: 'Flip Growth Into Decay by Sliding Base b Below 1',
      prompt:
        'Drag base `b` down to **`0.5`** in the Exponential Explorer below! Compare `x = 0, 1, 2, 3`: each unit step to the right **halves** the remaining amount (`1 → 0.5 → 0.25 → 0.125`), hugging the horizontal {{term:asymptote|asymptote}} `y = 0` without crossing negative!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 0.5,
        initialA: 2,
        promptHint: 'At a = 2 and b = 0.5: f(0) = 2, f(1) = 1, f(2) = 0.5, f(3) = 0.25!',
      },
    },
    whyItWorks: {
      title: 'Half of a Half Is a Quarter—Never Zero!',
      prompt:
        'In **exponential decay**, a fixed *fraction* of the **current remaining amount** disappears per equal time step—not a fixed number of grams! Every **half-life `T_{1/2}`** multiplies what is left by `1/2`: after `1` half-life `50%` remains; after `2` half-lives `25%` remains; after `3` half-lives `12.5%` remains. Written in half-life units or continuous decay rate `k`: **`N(t) = N₀ · (1/2)^{t / T_{1/2}} = N₀ · e^{−kt}`**. For hot coffee cooling toward room temperature `T_env`, the *temperature gap* `(T − T_env)` decays exponentially: **`T(t) = T_env + (T₀ − T_env) · e^{−kt}`**!',
      formulaReveal: {
        equation: 'N(t) = N₀ · (1/2)^{t / T_{1/2}} = N₀ · e^{−kt}     where   k = ln(2) / T_{1/2}',
        caption: 'Count how many half-lives n = t / T_{1/2} have elapsed, then multiply N₀ by (1/2)ⁿ.',
      },
      workedExample: {
        title: 'Carbon-14 Radiometric Dating of Ancient Charcoal',
        problem: 'Living wood holds 16 g of a reference Carbon-14 standard (T_{1/2} = 5,730 years). An archaeological campfire sample holds 2 g. How old is the campfire?',
        steps: [
          {
            expression: '2 / 16 = 1/8 = (1/2)³   ⇒   exactly 3 half-lives have elapsed!',
            explanation: 'Track the halving chain: 16 g → 8 g (1st) → 4 g (2nd) → 2 g (3rd).',
          },
          {
            expression: 't = 3 × 5,730 years = 17,190 years old',
            explanation: 'Three elapsed half-lives of 5,730 years date the hearth to 17,190 years ago.',
          },
        ],
        takeaway: 'Equal time intervals multiply the remaining fraction by a constant factor—the hallmark of memoryless first-order decay!',
      },
      goDeeper: {
        title: 'Memoryless Quantum Tunneling & RC Circuit Discharge',
        formula: 'P(survive additional Δt | survived t) = e^{−k·Δt}   (independent of age t!)',
        body: 'Why does an individual Carbon-14 nucleus follow exponential decay? Quantum tunneling gives every unstable nucleus the exact same probability per second k·dt of decaying regardless of how long it has already existed—nuclei do not "age"! When trillions of independent atoms obey that memoryless rule, the macroscopic count follows N₀·e^{−kt} with mathematical certainty.',
        dimensionalOrEngineeringNote:
          'Identical math across disciplines: Capacitor voltage V(t) = V₀·e^{−t/(RC)} in EE and drug bloodstream clearance in medicine obey the exact same half-life equation!',
      },
    },
    yourTurn: {
      title: 'Medicine Half-Life in the Bloodstream',
      prompt:
        'A patient receives **`240` mg** of pain medication whose bloodstream half-life is **`4` hours**. How many milligrams remain active in the bloodstream after **`12` hours**?',
      mathInput: {
        prompt: 'Compute remaining mg after 12 hours (T_{1/2} = 4 hr, N₀ = 240 mg):',
        placeholder: 'e.g. 30',
        unitSuffix: 'mg',
        acceptedAnswers: ['30'],
        misconceptions: [
          {
            match: '0',
            feedback: 'Losing 50% does not mean losing 120 mg every 4 hours! Each 4-hour period halves what is CURRENTLY left: 240 → 120 → 60 → 30.',
          },
          {
            match: '60',
            feedback: '60 mg is after 2 half-lives (8 hours). At 12 hours, 12 ÷ 4 = 3 half-lives have elapsed!',
          },
        ],
        hint: 'First count how many 4-hour half-lives fit inside 12 hours: n = 12 / 4 = 3.',
        fallbackFeedback: '12 hours is 3 half-lives; halve 240 three times: 240 × (1/2)³.',
        successFeedback: 'Exact! Three 4-hour half-lives halve 240 → 120 → 60 → 30 mg.',
      },
    },
    applyIt: {
      title: 'Newton’s Law of Cooling & Shifted Asymptotes',
      prompt:
        'A mug of tea at **`90 °C`** is placed in a **`20 °C`** kitchen (`70 °C` initial temperature gap above the room). After `10` minutes, the tea cools to **`55 °C`** (cutting the gap above room temperature in half, to `35 °C`).',
      quiz: {
        prompt: 'What temperature will the tea reach after ANOTHER 10 minutes (at t = 20 minutes)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '37.5 °C, because the 35 °C gap above the 20 °C room halves again to 17.5 °C (20 + 17.5).',
            isCorrect: true,
            feedback: 'Brilliant physical reasoning! It is the temperature DIFFERENCE above the room (T − 20) that halves every 10 minutes: 70 → 35 → 17.5 °C above 20 °C.',
          },
          {
            id: 'b',
            label: '20 °C, because losing 35 °C in the first 10 minutes means losing another 35 °C next.',
            isCorrect: false,
            feedback: 'As the tea approaches room temperature, heat flow slows down! Linear subtraction would even predict −15 °C at 30 minutes—colder than the kitchen!',
          },
          {
            id: 'c',
            label: '27.5 °C, from halving the raw Celsius number 55 °C ÷ 2 directly.',
            isCorrect: false,
            feedback: '0 °C is just freezing water, not the room’s equilibrium! At t = 10 min, 90 ÷ 2 would have been 45 °C, not 55 °C—always halve the gap above 20 °C.',
          },
          {
            id: 'd',
            label: '45.0 °C, averaging 55 °C and 35 °C.',
            isCorrect: false,
            feedback: 'Halve the 35 °C excess temperature above the 20 °C kitchen: 20 + 35/2 = 37.5 °C.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Radiometric Dating of Earth & Fossils',
        bridgeTitle: 'Half-Lives Clock Deep Time',
        explanation: 'Carbon-14 (5,730 yr) dates human history while Uranium-238 (4.47 billion yr) clocks meteorites and Earth’s crust!',
      },
      {
        targetSubjectId: 'ee',
        targetConcept: 'RC Time Constants τ = RC',
        bridgeTitle: 'Capacitors Discharge Along Exact Exponential Curves',
        explanation: 'Every camera flash and timing circuit relies on exponential voltage decay V₀·e^{−t/τ}.',
      },
    ],
  }),

  // M5.4
  buildMathCourseLesson({
    id: 'math-m5-4',
    courseCode: 'M5.4',
    unitId: 'math-m5',
    title: 'Logarithms: Running Exponential Growth in Reverse',
    centralQuestion:
      'We know 2⁵ = 32, so how do you solve for the unknown time x when 2ˣ = 50—what mathematical operation undoes an exponent?',
    observableOutcome:
      'Translate fluently between exponential form bʸ = x and logarithmic form y = log_b(x), and explain why y = log_b(x) reflects y = bˣ across y = x.',
    interactionSummary:
      'Toggle y = log_b(x) alongside y = bˣ across the mirror line y = x in the Exponential & Logarithm Explorer.',
    prerequisiteIds: ['math-m5-3'],
    prerequisites: ['Exponents & inverse functions'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Algebra II · Definition & Graph of Logarithms',
    buildDiscover: {
      title: 'Reflect y = bˣ Across the Mirror Line y = x',
      prompt:
        'In the Exponential & Logarithm Explorer below, set **`b = 2`** and **`a = 1`** and make sure **`Show inverse log_b(x)`** is active! Notice how `(0, 1)` on `2ˣ` swaps coordinates to **`(1, 0)`** on `log₂(x)`, `(1, 2)` swaps to **`(2, 1)`**, and the horizontal asymptote `y = 0` becomes the **vertical asymptote `x = 0`**!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 2,
        initialA: 1,
        promptHint: 'Read log₂(8) as a plain-English question: "What exponent on base 2 produces 8?" → 3!',
      },
    },
    whyItWorks: {
      title: 'A Logarithm Is Literally an Exponent!',
      prompt:
        'Addition has subtraction; multiplication has division; squaring has square roots. What undoes raising a fixed base `b` to an unknown power? A **{{term:logarithm|logarithm}}**! Read **`log_b(x)`** aloud as a question: ***"What exponent must I put on base `b` to get `x`?"*** Thus **`y = log_b(x)`** and **`bʸ = x`** say the *exact same sentence*! Because `bʸ > 0` for every real `y`, the domain of `log_b(x)` is strictly **`x > 0`** (with vertical asymptote `x = 0`). Two special bases have shorthand names: **common log `log(x) = log₁₀(x)`** and **natural log `ln(x) = log_e(x)`**.',
      formulaReveal: {
        equation: 'y = log_b(x)   ⇔   bʸ = x     (for b > 0, b ≠ 1, and x > 0)',
        caption: 'Inverse cancellation identities:  log_b(bˣ) = x   and   b^{log_b(x)} = x.',
      },
      workedExample: {
        title: 'Evaluating Exact Logs & Solving Exponential Time Equations',
        problem: '(a) Evaluate log₃(81) and log₂(1/8) without a calculator. (b) Solve e^{0.5t} = 10 for exact time t.',
        steps: [
          {
            expression: '(a) 3⁴ = 81 ⇒ log₃(81) = 4     |     2⁻³ = 1/8 ⇒ log₂(1/8) = −3',
            explanation: 'Fractions between 0 and 1 correspond to negative exponents, so their logs are negative!',
          },
          {
            expression: '(b) e^{0.5t} = 10  ⇒  ln(e^{0.5t}) = ln(10)  ⇒  0.5t = ln(10)  ⇒  t = 2·ln(10) ≈ 4.605',
            explanation: 'Applying natural log ln(·) to both sides peels the variable 0.5t cleanly down out of the exponent!',
          },
        ],
        takeaway: 'Whenever the unknown sits trapped up in an exponent, taking the matching logarithm brings it down to ground level!',
      },
      goDeeper: {
        title: 'Why Logarithms Grow Impossibly Slowly & Power Binary Search',
        formula: '2¹⁰ ≈ 10³   ⇒   2²⁰ ≈ 10⁶   ⇒   2³⁰ ≈ 10⁹   ⇒   log₂(1,000,000,000) ≈ 29.9',
        body: 'Because exponential curves skyrocket vertically, their reflection across y = x—the logarithm—climbs astonishingly slowly to the right! If you double a search space from 1 billion items to 2 billion items, log₂(N) increases by ONLY +1 single step (from 30 to 31). That inverse geometry is the entire reason computer databases can look up any record on Earth in microseconds.',
        dimensionalOrEngineeringNote:
          'Domain check: log_b(0) and log_b(−4) have NO real value because no real power bʸ of a positive base b can ever equal 0 or a negative number!',
      },
    },
    yourTurn: {
      title: 'Solve a Logarithmic Equation by Rewriting in Exponential Form',
      prompt:
        'Solve **`log₂(x − 3) = 4`** for `x` by translating the logarithm back into its equivalent base-2 exponential statement.',
      mathInput: {
        prompt: 'Enter the solution x for log₂(x − 3) = 4:',
        placeholder: 'e.g. 19',
        acceptedAnswers: ['19'],
        misconceptions: [
          {
            match: '16',
            feedback: '16 is 2⁴, which equals (x − 3)! Add 3 to both sides to finish solving for x.',
          },
          {
            match: '11',
            feedback: 'Careful: base 2 raised to power 4 is 2⁴ = 16, not 2 × 4 = 8! So x − 3 = 16.',
          },
        ],
        hint: 'Rewrite log₂(x − 3) = 4 in exponential form: x − 3 = 2⁴.',
        fallbackFeedback: 'Convert to x − 3 = 2⁴ = 16, then add 3.',
        successFeedback: 'Exact! x − 3 = 2⁴ = 16 gives x = 19, and checking log₂(19 − 3) = log₂(16) = 4 confirms it.',
      },
    },
    applyIt: {
      title: 'Estimating Non-Integer Logarithms by Bracketing Powers',
      prompt:
        'Even without a calculator, you can bracket any logarithm tightly between consecutive whole-number exponents!',
      quiz: {
        prompt: 'Between which two consecutive integers does log₂(50) lie, and why?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Between 5 and 6, because 2⁵ = 32 < 50 < 64 = 2⁶ (so log₂(50) ≈ 5.64).',
            isCorrect: true,
            feedback: 'Spot on! Since y = log₂(x) increases strictly with x, 32 < 50 < 64 guarantees 5 < log₂(50) < 6.',
          },
          {
            id: 'b',
            label: 'Between 24 and 26, because 50 divided by 2 equals 25.',
            isCorrect: false,
            feedback: 'Logarithms undo exponentiation (2ʸ = 50), not multiplication by 2!',
          },
          {
            id: 'c',
            label: 'Between 7 and 8, because 7² = 49 is just below 50.',
            isCorrect: false,
            feedback: '49 = 7² has exponent 2 on base 7 (that brackets √50, not log₂(50), where 2 is the fixed base!).',
          },
          {
            id: 'd',
            label: 'Between 1 and 2, because 10¹ < 50 < 10².',
            isCorrect: false,
            feedback: '1 < log₁₀(50) < 2 is true for base 10, whereas log₂(50) uses base 2 (powers 2, 4, 8, 16, 32, 64).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'O(log n) Binary Search & Balanced Trees',
        bridgeTitle: 'Every Halving Algorithm Counts a Base-2 Logarithm',
        explanation: 'Halving N items down to 1 takes log₂(N) comparisons—the direct computational twin of 2ᵏ = N!',
        targetLessonId: 'cs-binary-search',
      },
    ],
  }),

  // M5.5
  buildMathCourseLesson({
    id: 'math-m5-5',
    courseCode: 'M5.5',
    unitId: 'math-m5',
    title: 'Logarithm Laws: Turning Multiplication Into Addition',
    centralQuestion:
      'Before electronic calculators existed, how did astronomers and Apollo engineers multiply 8-digit numbers in seconds using two sliding wooden rulers?',
    observableOutcome:
      'Derive and apply the Product, Quotient, Power, and Change-of-Base logarithm laws from exponent rules, avoiding false log(A + B) splits.',
    interactionSummary:
      'Verify log_b(x·y) = log_b(x) + log_b(y) and power-rule scaling on the Exponential & Logarithm Explorer.',
    prerequisiteIds: ['math-m5-4'],
    prerequisites: ['Definition of logarithms & exponent laws'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Precalculus · Algebraic Laws of Logarithms & Change of Base',
    buildDiscover: {
      title: 'Check Why Exponents Add When Inputs Multiply',
      prompt:
        'Set **`b = 2`** in the Explorer below and inspect `log₂(x)` at `x = 2` (height `1`), `x = 4` (height `2`), and their product `x = 8` (height `3 = 1 + 2`)! Because logarithms *are* exponents, multiplying inputs **adds** their logarithm heights!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 2,
        initialA: 1,
        promptHint: 'Compare log₂(2) + log₂(4) = 1 + 2 = 3 = log₂(2 × 4)!',
      },
    },
    whyItWorks: {
      title: 'Every Log Law Is an Exponent Law Written Backwards!',
      prompt:
        'Never memorize logarithm laws as random tricks—derive all four directly from exponent laws! Let `u = log_b(A)` (`bᵘ = A`) and `v = log_b(B)` (`bᵛ = B`): **(1) Product Law**: `A·B = bᵘ·bᵛ = b^{u+v}` ⇒ **`log_b(AB) = log_b(A) + log_b(B)`**; **(2) Quotient Law**: `A/B = b^{u−v}` ⇒ **`log_b(A/B) = log_b(A) − log_b(B)`**; **(3) Power Law**: `Aᵖ = (bᵘ)ᵖ = b^{p·u}` ⇒ **`log_b(Aᵖ) = p · log_b(A)`**; **(4) Change of Base**: solving `bʸ = x` with `ln` gives `y·ln(b) = ln(x)` ⇒ **`log_b(x) = ln(x) / ln(b)`**! Warning: there is **NO** sum rule for `log_b(A + B)`!',
      formulaReveal: {
        equation: 'log_b(AB) = log_b(A) + log_b(B)   |   log_b(Aᵖ) = p·log_b(A)   |   log_b(x) = ln(x) / ln(b)',
        caption: 'Logs step every operation down one tier: powers → multiplication, multiplication → addition!',
      },
      workedExample: {
        title: 'Combining Logs & Solving Continuous Doubling Time',
        problem: '(a) Combine log₆(9) + log₆(4) into a single exact integer. (b) Solve 3ˣ = 20 using natural logs.',
        steps: [
          {
            expression: '(a) log₆(9) + log₆(4) = log₆(9 × 4) = log₆(36) = 2   (since 6² = 36)',
            explanation: 'Neither log₆(9) nor log₆(4) is rational alone, yet their sum collapses to log₆(36) = 2!',
          },
          {
            expression: '(b) ln(3ˣ) = ln(20)  ⇒  x · ln(3) = ln(20)  ⇒  x = ln(20) / ln(3) ≈ 2.7268',
            explanation: 'The Power Law pulls x out front as a multiplier, giving the Change-of-Base formula automatically.',
          },
        ],
        takeaway: 'Always check domain restrictions (arguments > 0) after combining logarithms to solve an equation!',
      },
      goDeeper: {
        title: 'John Napier’s 1614 Tables, Slide Rules & Underflow Prevention in AI',
        formula: 'ln(p₁ · p₂ · … · p₁₀₀₀) = ∑_{i=1}^{1000} ln(pᵢ)   (Log-Likelihood in Machine Learning)',
        body: 'John Napier spent 20 years computing logarithm tables so Johannes Kepler could calculate planetary orbits by adding instead of multiplying—doubling the working lifetime of astronomers! Four centuries later, modern AI and statistical models still sum log-probabilities ∑ ln(pᵢ) because multiplying 1,000 tiny probabilities like 0.01¹⁰⁰⁰ underflows 64-bit computer memory to 0.0, whereas 1,000 × ln(0.01) ≈ −4,605.17 is effortless!',
        dimensionalOrEngineeringNote:
          'Classic algebra trap: ln(A) / ln(B) = log_B(A), NEVER ln(A − B) or ln(A / B)!',
      },
    },
    yourTurn: {
      title: 'Collapse Two Logarithms With the Product Law',
      prompt:
        'Evaluate **`log₁₀(25) + log₁₀(4)`** as a single exact integer without approximating decimals.',
      mathInput: {
        prompt: 'Compute the exact value of log₁₀(25) + log₁₀(4):',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        misconceptions: [
          {
            match: '100',
            feedback: '25 × 4 = 100 is the combined argument INSIDE log₁₀(100); now evaluate what power of 10 gives 100!',
          },
          {
            match: '29',
            feedback: 'Adding logs multiplies their inside arguments (25 × 4 = 100), rather than adding 25 + 4!',
          },
        ],
        hint: 'Use log₁₀(A) + log₁₀(B) = log₁₀(A × B) = log₁₀(25 × 4).',
        fallbackFeedback: 'Combine into log₁₀(25 × 4) = log₁₀(100) and evaluate the power of 10.',
        successFeedback: 'Clean! log₁₀(25) + log₁₀(4) = log₁₀(100) = 2 because 10² = 100.',
      },
    },
    applyIt: {
      title: 'Spotting Genuine Identities vs. Classic Logarithm Traps',
      prompt:
        'Assume `x > 0` and `y > 0`. Three of the four equations below are tempting algebra traps that fail almost everywhere.',
      quiz: {
        prompt: 'Which ONE equation below is a universally valid logarithm identity for all x > 0, y > 0?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'ln(x³ / √y) = 3·ln(x) − ½·ln(y), applying the quotient and power rules.',
            isCorrect: true,
            feedback: 'Exact! Quotient turns division into subtraction, and powers 3 and 1/2 pull down as coefficients.',
          },
          {
            id: 'b',
            label: 'ln(x + y) = ln(x) + ln(y), distributing ln across addition.',
            isCorrect: false,
            feedback: 'Test x = y = 1: ln(2) ≈ 0.693, whereas ln(1) + ln(1) = 0 + 0 = 0! ln(x) + ln(y) equals ln(x · y), never ln(x + y).',
          },
          {
            id: 'c',
            label: 'ln(x) / ln(y) = ln(x − y), turning a ratio of logs into subtraction.',
            isCorrect: false,
            feedback: 'ln(x) − ln(y) = ln(x / y), whereas ln(x) / ln(y) is the change-of-base formula log_y(x)!',
          },
          {
            id: 'd',
            label: '[ln(x)]³ = 3·ln(x), pulling an outer power on the whole logarithm out front.',
            isCorrect: false,
            feedback: 'Distinguish ln(x³) = 3·ln(x) (power on the input x) from [ln(x)]³ = ln(x)·ln(x)·ln(x)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Information Theory & Shannon Bits',
        bridgeTitle: 'Independent Surprises Add Because Probabilities Multiply',
        explanation: 'Claude Shannon chose −log₂(p) to measure information in bits specifically because log₂(p₁·p₂) = log₂(p₁) + log₂(p₂)!',
      },
    ],
  }),

  // M5.6
  buildMathCourseLesson({
    id: 'math-m5-6',
    courseCode: 'M5.6',
    unitId: 'math-m5',
    title: 'Logarithmic Scales in Science: pH, Decibels & Magnitudes',
    centralQuestion:
      'Why does a magnitude-7 earthquake release ~32× more energy (and shake the ground 10× higher) than a magnitude-6 quake instead of just being 17% stronger?',
    observableOutcome:
      'Interpret base-10 logarithmic scales (decibels, pH, seismic magnitude) where each +1 unit step represents a ×10 (or ÷10) multiplicative jump.',
    interactionSummary:
      'Compare base-10 exponential jumps against compressed log₁₀ ticks to translate differences on log scales into true physical ratios.',
    prerequisiteIds: ['math-m5-5'],
    prerequisites: ['Base-10 logarithms & powers of 10'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Science & Precalculus · Decibels, pH & Logarithmic Axes',
    buildDiscover: {
      title: 'Compress Giant ×10 Jumps Into Evenly Spaced Steps',
      prompt:
        'Slide base `b` up toward **`3.5`** in the Explorer below and watch `y = log_b(x)` compress huge horizontal jumps along `x` into calm, equal vertical steps along `y`. On a **base-10 (`log₁₀`) scale**, `1 → 10 → 100 → 1,000,000` sit at neat integer ticks `0, 1, 2, 6`!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 3.5,
        initialA: 1,
        promptHint: 'Every equal vertical step Δy = +1 on a log curve multiplies the horizontal physical intensity x by b!',
      },
    },
    whyItWorks: {
      title: 'Additive Steps on a Log Scale Mean Multiplicative Ratios in Reality!',
      prompt:
        'Human ears hear sound intensities spanning **`1` to `1,000,000,000,000` (`10¹²`)**, and water acidity `[H⁺]` spans **`10⁰` to `10⁻¹⁴` M**. Plotting those raw numbers linearly squashes `99.9%` of data onto zero! Scientists compress them with `log₁₀`: **(1) Sound Decibels**: **`β = 10 · log₁₀(I / I₀)` dB** (every **`+10 dB`** multiplies sound intensity by **`10×`**; `+30 dB` multiplies by **`10³ = 1,000×`**!); **(2) Chemistry pH**: **`pH = −log₁₀([H⁺])`** (because of the minus sign, dropping from `pH 6` to `pH 4` means **`10² = 100×` MORE `[H⁺]` acid**!); **(3) Seismic Amplitude**: each `+1` Richter/moment step means **`10×`** ground amplitude (and `10^{1.5} ≈ 31.6×` radiated energy!).',
      formulaReveal: {
        equation: 'Decibels: β = 10·log₁₀(I / I₀)     |     Acidity: pH = −log₁₀[H⁺]     |     Ratio: 10^{Δ(log)}',
        caption: 'To compare two log-scale readings, SUBTRACT the readings to get Δ, then raise 10 to that power!',
      },
      workedExample: {
        title: 'Comparing Acoustic Intensity & Ocean Acidity Shifts',
        problem: '(a) How many times more intense is a 90 dB subway train than a 60 dB conversation? (b) How does [H⁺] compare between lemon juice (pH 2) and black coffee (pH 5)?',
        steps: [
          {
            expression: '(a) Δβ = 90 − 60 = 30 dB = 3 × (10 dB)   ⇒   I₂ / I₁ = 10^{30/10} = 10³ = 1,000×',
            explanation: 'Subtract decibels (30 dB), divide by 10 to get bels (3.0), and raise 10³ = 1,000 times the acoustic power!',
          },
          {
            expression: '(b) [H⁺]_{lemon} / [H⁺]_{coffee} = 10⁻² / 10⁻⁵ = 10³ = 1,000× more acidic',
            explanation: 'Three pH units lower means three powers of 10 higher hydrogen-ion concentration.',
          },
        ],
        takeaway: 'Never divide two decibel or pH numbers (90/60 = 1.5× is completely wrong)—subtract them in the exponent of 10!',
      },
      goDeeper: {
        title: 'Weber–Fechner Law & Linearizing Power Laws on Log–Log Plots',
        formula: 'y = C · xᵖ   ⇒   log₁₀(y) = log₁₀(C) + p · log₁₀(x)   (straight line of slope p!)',
        body: 'Why do human ears and eyes perceive brightness and loudness logarithmically? The 19th-century Weber–Fechner law showed that sensory neurons respond to fractional changes ΔI / I rather than raw differences ΔI—whose integral is literally C·ln(I)! Even better, plotting BOTH axes logarithmically ("log–log plot") turns any power law y = C·xᵖ (such as Kepler’s T² ∝ a³ or Kleiber’s animal metabolic scaling M^{3/4}) into a crisp straight line whose slope equals the exponent p!',
        dimensionalOrEngineeringNote:
          'Small-change warning: Ocean pH dropping from 8.1 to 8.0 sounds tiny ("only 0.1"), yet 10^{0.1} ≈ 1.26—a 26% surge in H⁺ acidity!',
      },
    },
    yourTurn: {
      title: 'Compare Sound Energy Across Decibels',
      prompt:
        'A quiet library measures **`40` dB**, while a front-row rock concert speaker measures **`100` dB** (`β = 10 · log₁₀(I / I₀)`). How many **times** greater is the rock speaker’s sound intensity `I` than the library’s?',
      mathInput: {
        prompt: 'Enter the intensity ratio I_concert / I_library:',
        placeholder: 'e.g. 1000000 or 10^6',
        acceptedAnswers: ['1000000', '10^6', '1e6'],
        misconceptions: [
          {
            match: '2.5',
            feedback: '100 ÷ 40 = 2.5 treats decibels as a linear ruler! Subtract 100 − 40 = 60 dB = 6 ten-dB steps, so I multiplies by 10⁶.',
          },
          {
            match: '60',
            feedback: '60 dB is the difference 10·log₁₀(I₂/I₁) = 60; divide by 10 to get log₁₀(I₂/I₁) = 6, then compute 10⁶!',
          },
        ],
        hint: '100 dB − 40 dB = 60 dB = six +10 dB steps, so the ratio is 10^{60/10}.',
        fallbackFeedback: 'Set 10 · log₁₀(ratio) = 100 − 40 = 60, divide by 10, and raise 10 to that power.',
        successFeedback: 'Exact! Six +10 dB steps multiply acoustic power by 10⁶ = 1,000,000 times—which is why hearing protection matters!',
        keypad: ['10^', '0'],
      },
    },
    applyIt: {
      title: 'Reading Semi-Log vs. Linear Graphs Critically',
      prompt:
        'An epidemiologist plots daily case counts on a **semi-log chart** (vertical axis `log₁₀(cases)`, horizontal axis `time t` in days) and observes a **perfectly straight upward-sloping line**.',
      quiz: {
        prompt: 'What does a straight upward line on a log-y vs. linear-t chart tell you about actual daily cases?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Cases are growing EXPONENTIALLY (multiplying by a constant factor per week), because log₁₀(y₀·bᵗ) = log₁₀(y₀) + t·log₁₀(b).',
            isCorrect: true,
            feedback: 'Spot on! Taking log₁₀ of an exponential y = y₀·bᵗ turns it into a linear function of t whose slope measures the growth rate!',
          },
          {
            id: 'b',
            label: 'Cases are growing linearly by adding the exact same fixed number of people every day.',
            isCorrect: false,
            feedback: 'Linear growth y = mt + b bends downward and flattens out when plotted on a logarithmic vertical axis!',
          },
          {
            id: 'c',
            label: 'Growth is slowing down and approaching a horizontal carrying-capacity ceiling.',
            isCorrect: false,
            feedback: 'Approaching a ceiling would flatten the semi-log curve to slope 0; a steady positive slope means unabated exponential doubling!',
          },
          {
            id: 'd',
            label: 'Cases are following a quadratic parabola y = a·t².',
            isCorrect: false,
            feedback: 'A power law y = a·t² looks straight on a log–log plot (both axes log), whereas semi-log straightens exponentials y = y₀·bᵗ!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Acids, Bases & pH Titration',
        bridgeTitle: 'Every pH Unit Is a Tenfold Factor in [H₃O⁺]',
        explanation: 'Understanding −log₁₀([H⁺]) makes buffer chemistry and acid-base neutralization completely transparent.',
      },
      {
        targetSubjectId: 'ee',
        targetConcept: 'Bode Plots & −3 dB Filter Cutoffs',
        bridgeTitle: 'Engineers Plot Filter Gain in Decibels',
        explanation: 'In EE Module 4, −3 dB corresponds to 10^{−0.3} ≈ 0.501—the exact half-power frequency of an RC filter!',
      },
    ],
  }),

  // M5.7
  buildMathCourseLesson({
    id: 'math-m5-7',
    courseCode: 'M5.7',
    unitId: 'math-m5',
    title: 'Geometric Sequences & Infinite Convergent Series',
    centralQuestion:
      'How can adding infinitely many positive numbers—1/2 + 1/4 + 1/8 + 1/16 + …—stop at an exact finite total of 1 instead of growing forever?',
    observableOutcome:
      'Distinguish arithmetic (+d) from geometric (×r) sequences, derive finite geometric sums Sₙ = a(1 − rⁿ)/(1 − r), and determine when infinite series converge (|r| < 1).',
    interactionSummary:
      'Set decay ratios |r| < 1 in the Exponential Explorer to see terms shrink geometrically and accumulate to S_∞ = a / (1 − r).',
    prerequisiteIds: ['math-m5-6'],
    prerequisites: ['Exponents & common ratios'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'Precalculus & Calculus Prep · Geometric Series & Convergence',
    buildDiscover: {
      title: 'Watch Geometric Terms Shrink Fast Enough to Trap Their Sum!',
      prompt:
        'Set **`a = 1`** and **`b = 0.5`** in the Explorer below to inspect the sequence `1, 1/2, 1/4, 1/8, …`. Imagine cutting a `1 × 1` unit square in half (`1/2`), then cutting the leftover half in half (`+1/4`), then `+1/8`: every new slice fits *inside* the leftover corner of the `1 × 1` square!',
      widget: {
        type: 'math-function-explorer',
        mode: 'exp-log',
        initialBase: 0.5,
        initialA: 1,
        promptHint: 'Partial sums 1/2, 3/4, 7/8, 15/16, 31/32 leave just (1/2)ⁿ remaining to reach 1!',
      },
    },
    whyItWorks: {
      title: 'Multiply by r and Subtract—Watch the Middle Terms Telescope Away!',
      prompt:
        'In a **geometric sequence** `a, ar, ar², …, ar^{n−1}`, each term multiplies the previous by common ratio `r`. How do we add `n` terms **`Sₙ = a + ar + ar² + … + ar^{n−1}`** in one stroke? Multiply the whole row by `r` (`r·Sₙ = ar + ar² + … + arⁿ`) and **subtract**: every middle term cancels cleanly, leaving `(1 − r)Sₙ = a − arⁿ`, so **`Sₙ = a(1 − rⁿ) / (1 − r)`** (for `r ≠ 1`)! Now let `n → ∞`: whenever **`|r| < 1`**, the tail `rⁿ → 0` vanishes, leaving the crisp infinite sum **`S_∞ = a / (1 − r)`**! If `|r| ≥ 1`, the terms do not shrink properly and the series **diverges**.',
      formulaReveal: {
        equation: 'Finite:  Sₙ = a(1 − rⁿ) / (1 − r)     |     Infinite (|r| < 1):  ∑_{k=0}^∞ a·rᵏ = a / (1 − r)',
        caption: 'Zeno’s Dichotomy resolved: 1/2 + 1/4 + 1/8 + … has a = 1/2, r = 1/2 ⇒ S_∞ = (1/2) / (1 − 1/2) = 1!',
      },
      workedExample: {
        title: 'Proving 0.999… = 1 & Summing Bouncing-Ball Distance',
        problem: '(a) Write the repeating decimal 0.333… as an infinite geometric series. (b) Sum 12 + 4 + 4/3 + 4/9 + … to infinity.',
        steps: [
          {
            expression: '(a) 0.333… = 3/10 + 3/100 + 3/1000 + …   (a = 3/10, r = 1/10)  ⇒  S_∞ = (3/10)/(9/10) = 1/3',
            explanation: 'By the exact same formula, 0.999… = (9/10)/(1 − 1/10) = (9/10)/(9/10) = 1—literally equal to 1, with zero gap!',
          },
          {
            expression: '(b) a = 12,  r = 4 / 12 = 1/3  (|r| < 1)   ⇒   S_∞ = 12 / (1 − 1/3) = 12 / (2/3) = 18',
            explanation: 'Because |1/3| < 1, infinitely many shrinking terms converge cleanly to 18.',
          },
        ],
        takeaway: 'Shrinking terms alone are not enough in general calculus—geometric ratios |r| < 1 guarantee fast exponential shrinkage!',
      },
      goDeeper: {
        title: 'Warning Preview From University Calculus: The Harmonic Series Trap!',
        formula: '1 + 1/2 + 1/3 + 1/4 + 1/5 + … = +∞   (diverges even though 1/n → 0!)',
        body: 'Students often guess that ANY infinite sum whose terms approach zero must add to a finite number. Not true! Nicole Oresme proved around 1350 that the Harmonic Series ∑ (1/n) diverges to +∞ by grouping terms: 1/3 + 1/4 > 2/4 = 1/2, and 1/5 + 1/6 + 1/7 + 1/8 > 4/8 = 1/2, adding infinitely many +1/2 blocks! Geometric series converge for |r| < 1 because rⁿ shrinks exponentially rather than sluggishly like 1/n.',
        dimensionalOrEngineeringNote:
          'Economics & Finance: Present value of a perpetual bond and the macroeconomic fiscal multiplier 1 / (1 − MPC) are both S_∞ = a / (1 − r)!',
      },
    },
    yourTurn: {
      title: 'Sum an Infinite Convergent Geometric Series',
      prompt:
        'Compute the exact infinite sum **`S_∞ = 10 + 5 + 2.5 + 1.25 + …`**, where each term is half the previous term (`a = 10`, `r = 0.5`).',
      mathInput: {
        prompt: 'Evaluate S_∞ = a / (1 − r) for a = 10 and r = 0.5:',
        placeholder: 'e.g. 20',
        acceptedAnswers: ['20'],
        misconceptions: [
          {
            match: '18.75',
            feedback: '18.75 is the 4-term partial sum S₄! Keep going to infinity using S_∞ = 10 / (1 − 0.5).',
          },
          {
            match: '15',
            feedback: '15 is just the first two terms 10 + 5; divide a = 10 by (1 − 0.5) = 0.5!',
          },
        ],
        hint: 'Use S_∞ = a / (1 − r) = 10 / (1 − 0.5).',
        fallbackFeedback: 'Substitute a = 10 and r = 0.5 into S_∞ = a / (1 − r).',
        successFeedback: 'Exact! 10 / 0.5 = 20: notice 10 + 10(1/2 + 1/4 + 1/8 + …) = 10 + 10(1) = 20!',
      },
    },
    applyIt: {
      title: 'Testing Convergence Before Using a / (1 − r)',
      prompt:
        'A student blindly plugs `a = 1` and `r = 2` into `S_∞ = a / (1 − r)` for the infinite sum `1 + 2 + 4 + 8 + 16 + …` and writes: *"1 + 2 + 4 + 8 + … = 1 / (1 − 2) = −1!"*',
      quiz: {
        prompt: 'Where did the student’s algebra break down?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'S_∞ = a / (1 − r) holds ONLY when |r| < 1 so that lim_{n→∞} rⁿ = 0; for r = 2, 2ⁿ → +∞ so the sum diverges!',
            isCorrect: true,
            feedback: 'Spot on! In Sₙ = (1 − 2ⁿ)/(1 − 2) = 2ⁿ − 1, dropping the giant 2ⁿ term when r = 2 threw away infinity!',
          },
          {
            id: 'b',
            label: 'They should have used S_∞ = a / (r − 1) = +1 whenever r > 1.',
            isCorrect: false,
            feedback: 'Adding 1 + 2 + 4 + 8 + … grows past every finite bound (+∞); neither −1 nor +1 is its real sum!',
          },
          {
            id: 'c',
            label: 'The formula a / (1 − r) works only when the common ratio r is negative.',
            isCorrect: false,
            feedback: 'It works for BOTH positive and negative ratios as long as −1 < r < 1 (for instance r = +1/2 or r = −1/2)!',
          },
          {
            id: 'd',
            label: 'The first term a must be strictly less than 1 for an infinite series to converge.',
            isCorrect: false,
            feedback: 'a can be 1,000,000 and the series still converges as long as |r| < 1 (just as you saw with a = 10, r = 0.5 → 20)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Amortized Dynamic Array Resizing & Tree Nodes',
        bridgeTitle: 'Geometric Sums Prove O(n) Dynamic Array Cost',
        explanation: 'Doubling an array costs n + n/2 + n/4 + … ≤ 2n copies total—proved directly with S_∞ = 1 / (1 − 1/2) = 2!',
      },
    ],
  }),
];
