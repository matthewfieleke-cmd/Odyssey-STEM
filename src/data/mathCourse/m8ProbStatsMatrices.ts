import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M8_PROB_STATS_MATRICES_LESSONS: Lesson[] = [
  // M8.1
  buildMathCourseLesson({
    id: 'math-m8-1',
    courseCode: 'M8.1',
    unitId: 'math-m8',
    title: 'Distributions, Skew & Mean vs. Median Sensitivity',
    centralQuestion:
      'If one billionaire walks into a coffee shop of nine teachers, the "average" customer wealth jumps past $100 million—why did the mean lie while the median stayed rock-steady?',
    observableOutcome:
      'Compute mean and median, explain outlier sensitivity via balance-point physics vs. rank order, and read right-skewed vs. symmetric distributions.',
    interactionSummary:
      'Drag an extreme outlier value in the Mean vs. Median Data Lab to watch the mean chase the outlier while the median stays anchored.',
    prerequisiteIds: ['math-m7-8', 'math-m1-5'],
    prerequisites: ['Arithmetic averages & ordering numbers'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Statistics & Data Science · Center, Skew & Outlier Robustness',
    buildDiscover: {
      title: 'Drag One Outlier Far Right—Watch Mean vs. Median!',
      prompt:
        'In the Data Lab below (`[12, 14, 15, 16, 18]`), drag the highlighted rightmost point all the way up toward **`60`**! Watch the **mean** slide steadily upward like a seesaw fulcrum chasing heavy torque, while the **median (`15`)** does not budge a millimeter!',
      widget: {
        type: 'math-data-lab',
        mode: 'mean-median',
        initialValues: [12, 14, 15, 16, 18],
        movableIndex: 4,
        minValue: 10,
        maxValue: 60,
        unitLabel: '$k',
        promptHint: 'In right-skewed data (income, home prices), Mean > Median because the right tail pulls the mean!',
      },
    },
    whyItWorks: {
      title: 'Balance Fulcrum (Mean) vs. Middle Rank (Median)',
      prompt:
        'Two summaries of "typical" answer two different questions: **(1) Mean `x̄ = (1/n) ∑ xᵢ`** is the **physical center of mass** where signed deviations balance (`∑(xᵢ − x̄) = 0`)—every dollar added to *any* point pulls `x̄` by `+1/n`; **(2) Median** sorts the data and picks the **middle rank** (or average of the two middle ranks when `n` is even)—it cares *only* which side of the middle a point sits on, making it **robust (resistant) to outliers**! Therefore, on **symmetric** data `Mean ≈ Median`; on **right-skewed** data (incomes, home prices, reaction times) **`Mean > Median`**; on **left-skewed** data **`Mean < Median`**.',
      formulaReveal: {
        equation: 'Mean:  x̄ = (1/n) ∑_{i=1}^n xᵢ     |     Right-Skewed:  Mean > Median     |     Symmetric:  Mean ≈ Median',
        caption: 'Report (Mean + SD) for symmetric data, and (Median + IQR) for skewed data or datasets with outliers!',
      },
      workedExample: {
        title: 'Comparing Startup Salaries With One Founder Outlier',
        problem: 'Five employees at a small studio earn $50k, $55k, $60k, $65k, and $270k. Compute both the mean and the median salary.',
        steps: [
          {
            expression: 'Mean x̄ = (50 + 55 + 60 + 65 + 270) / 5 = 500 / 5 = $100k',
            explanation: 'Four out of five employees earn BELOW the $100k mean because the single $270k outlier added +$42k to the average!',
          },
          {
            expression: 'Sorted:  50,  55,  [60],  65,  270   ⇒   Median = $60k',
            explanation: 'The 3rd of 5 ordered values ($60k) accurately reflects what a typical team member earns.',
          },
        ],
        takeaway: 'Whenever someone quotes an "average" price or salary without specifying mean vs. median, ask about skew!',
      },
      goDeeper: {
        title: 'Calculus Connection: Mean Minimizes Squared Error; Median Minimizes Absolute Error!',
        formula: 'min_c ∑ (xᵢ − c)²  ⇒  c = Mean x̄       vs.       min_c ∑ |xᵢ − c|  ⇒  c = Median',
        body: 'Now that you know derivatives (M7.6), look why Mean and Median behave so differently! Differentiating squared error E(c) = ∑(xᵢ − c)² gives E′(c) = −2∑(xᵢ − c) = 0 ⇒ c = (1/n)∑xᵢ (the Mean—squaring huge outlier distances panics and drags c toward outliers!). Differentiating absolute distance L(c) = ∑|xᵢ − c| gives −1 for every point right of c and +1 for every point left of c, balancing at zero ONLY when equal counts of points sit left and right—the Median!',
        dimensionalOrEngineeringNote:
          'Image denoising: "Median filters" erase dead white/black camera pixels cleanly without blurring sharp edges, whereas mean averaging smears outliers!',
      },
    },
    yourTurn: {
      title: 'Find the Median of an Even-Sized Dataset With an Outlier',
      prompt:
        'Six neighborhood homes sold for **`$280k, $300k, $310k, $330k, $350k, $1,950k`**. What is the **median** sale price (in `$k`, averaging the 3rd and 4th sorted values)?',
      mathInput: {
        prompt: 'Compute the median of [280, 300, 310, 330, 350, 1950]:',
        placeholder: 'e.g. 320',
        unitSuffix: '$k',
        acceptedAnswers: ['320'],
        misconceptions: [
          {
            match: '586.67',
            feedback: '$586.7k is the MEAN (pulled sky-high by the $1,950k mansion)! For median of 6 sorted values, average the 3rd ($310k) and 4th ($330k).',
          },
          {
            match: '310',
            feedback: 'With an even count n = 6, both the 3rd ($310k) and 4th ($330k) values share the middle—average them!',
          },
        ],
        hint: 'For 6 sorted numbers, average the two middle values: (310 + 330) / 2.',
        fallbackFeedback: 'Average the 3rd and 4th sorted prices: (310 + 330) / 2.',
        successFeedback: 'Spot on! Median = (310 + 330)/2 = $320k, completely unmoved by the $1,950k outlier (whereas mean is $586.7k!).',
      },
    },
    applyIt: {
      title: 'Diagnosing Skew Direction From Summary Statistics Alone',
      prompt:
        'A hospital emergency room reports that patient wait times last month had a **median of `22` minutes** and a **mean of `47` minutes**.',
      quiz: {
        prompt: 'What can you conclude about the shape of the ER wait-time distribution?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Right-skewed: half of patients waited ≤ 22 min, while a long right tail of multi-hour waits pulled the mean up to 47 min.',
            isCorrect: true,
            feedback: 'Exact data literacy! Wait times cannot drop below 0 min on the left, while occasional 3–5 hour surges create a long right tail pulling Mean >> Median.',
          },
          {
            id: 'b',
            label: 'Left-skewed, because the median (22 min) sits to the left of 30 minutes.',
            isCorrect: false,
            feedback: 'Skew is named after the direction of the LONG TAIL! Mean (47) > Median (22) means the tail stretches to the RIGHT.',
          },
          {
            id: 'c',
            label: 'Symmetric bell curve centered around 34.5 minutes.',
            isCorrect: false,
            feedback: 'On any symmetric bell curve, the mean and median are virtually equal—a 25-minute gap proves strong asymmetry!',
          },
          {
            id: 'd',
            label: 'More than 75% of patients waited longer than 47 minutes.',
            isCorrect: false,
            feedback: 'Actually the opposite: since the median is 22 min, 50% of patients waited 22 min or LESS, so well OVER half waited less than the 47 min mean!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'p50 / p99 Server Latency Telemetry',
        bridgeTitle: 'Why Cloud Engineers Track Median (p50) & Tail (p99) Instead of Mean Latency',
        explanation: 'Web response times are heavily right-skewed, so engineers monitor median p50 alongside p99 tail latency!',
      },
    ],
  }),

  // M8.2
  buildMathCourseLesson({
    id: 'math-m8-2',
    courseCode: 'M8.2',
    unitId: 'math-m8',
    title: 'Spread, Standard Deviation, Sampling & Bias',
    centralQuestion:
      'Two cities both have an average temperature of 20 °C—yet one wears T-shirts all year while the other freezes at −10 °C in winter and bakes at 50 °C in summer! How do we measure spread—and why can 2 million biased survey responses lose to 1,000 random ones?',
    observableOutcome:
      'Compute variance σ² and standard deviation σ = √[(1/n)∑(xᵢ − μ)²], compare IQR vs. σ, and distinguish random sampling error from systematic selection/survivorship bias.',
    interactionSummary:
      'Stretch and compress dataset spread in the Data Spread Lab while comparing standard deviation σ and interquartile range IQR.',
    prerequisiteIds: ['math-m8-1'],
    prerequisites: ['Mean, median & quartiles'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Statistics · Standard Deviation, IQR & Sampling Bias',
    buildDiscover: {
      title: 'Keep the Center Fixed While Stretching Spread!',
      prompt:
        'Explore the Spread Lab below (`[18, 19, 20, 21, 22]`): drag an outer point away from `20` and watch **Standard Deviation `σ`** and range react! Center (`20 °C`) alone hides half the story—**spread** measures predictability vs. volatility!',
      widget: {
        type: 'math-data-lab',
        mode: 'spread',
        initialValues: [14, 18, 20, 22, 26],
        movableIndex: 4,
        minValue: 10,
        maxValue: 40,
        unitLabel: '°C',
        promptHint: 'Notice adding a constant +5 to EVERY number shifts the mean by +5 while keeping standard deviation σ unchanged!',
      },
    },
    whyItWorks: {
      title: 'Root-Mean-Square Distance From the Mean—and Why Randomness Beats Raw Size',
      prompt:
        'Why can’t we measure spread by averaging `(xᵢ − μ)`? Because positive and negative deviations always cancel to `0`! Squaring them gives **Variance `σ² = (1/n) ∑ (xᵢ − μ)²`** (or `s² = [1/(n−1)] ∑ (xᵢ − x̄)²` for a sample), and taking the square root restores the original units (**°C, meters, dollars**): **Standard Deviation `σ = √σ²`**! (For skewed data, **IQR = `Q₃ − Q₁`** spans the middle `50%` robustly.) Equally vital: before trusting *any* `x̄` or `σ`, check **how the sample was gathered**! In 1936, *Literary Digest* polled **2.4 million** car/telephone owners and got the election backwards by 19 points, while George Gallup polled **50,000 randomly chosen** voters and nailed it—because a huge `n` shrinks random noise (`∝ 1/√n`) yet **never shrinks systematic sampling bias**!',
      formulaReveal: {
        equation: 'Population SD:  σ = √[ (1/n) ∑ (xᵢ − μ)² ]       |       Shift rule:  SD(X + c) = SD(X),   SD(aX) = |a|·SD(X)',
        caption: 'Random sampling makes a small sample representative; voluntary response and survivorship bias corrupt any sample size!',
      },
      workedExample: {
        title: 'Computing Population Standard Deviation Step-by-Step',
        problem: 'Compute the mean μ, variance σ², and standard deviation σ of the 4 battery lifetimes [7, 9, 11, 13] hours.',
        steps: [
          {
            expression: 'μ = (7 + 9 + 11 + 13) / 4 = 10 hr   ⇒   Deviations (xᵢ − μ):  −3,  −1,  +1,  +3',
            explanation: 'Notice −3 − 1 + 1 + 3 = 0 (always a built-in arithmetic check on your mean!).',
          },
          {
            expression: 'σ² = [ (−3)² + (−1)² + 1² + 3² ] / 4 = (9 + 1 + 1 + 9)/4 = 5 hr²   ⇒   σ = √5 ≈ 2.236 hr',
            explanation: 'Average the squared deviations (variance = 5 hr²), then take √5 to return to hours!',
          },
        ],
        takeaway: 'Adding +10 hours to every battery shifts μ → 20 hr while leaving deviations (−3, −1, +1, +3) and σ = √5 hr identical!',
      },
      goDeeper: {
        title: 'Abraham Wald’s Returning Bombers & Why Sample Variance Divides by (n − 1)',
        formula: 'Sample Variance (Bessel’s Correction):   s² = [ 1 / (n − 1) ] ∑_{i=1}^n (xᵢ − x̄)²',
        body: 'Two classic statistical insights every university student should carry for life: (1) Why does sample variance divide by (n − 1) instead of n? Because the sample mean x̄ sits closer to the sample points than the unknown true mean μ does, making ∑(xᵢ − x̄)² slightly too small on average; dividing by (n − 1) ("degrees of freedom") makes E[s²] = σ² exact! (2) During WWII, the military wanted to armor the wing sections of returning bombers riddled with bullet holes—until statistician Abraham Wald pointed out SURVIVORSHIP BIAS: armor the engine and cockpit spots with ZERO holes on returning planes, because planes hit there never made it home to be counted!',
        dimensionalOrEngineeringNote:
          'Units check: Variance σ² has squared units (dollars², m²), which is why engineers and scientists report σ in the original physical units!',
      },
    },
    yourTurn: {
      title: 'Compute Exact Population Standard Deviation',
      prompt:
        'Find the population standard deviation **`σ`** of the dataset **`[2, 6, 6, 6, 10]`** (first verify `μ = 6`).',
      mathInput: {
        prompt: 'Compute σ = √[ (1/5) ∑ (xᵢ − 6)² ] for [2, 6, 6, 6, 10]:',
        placeholder: 'e.g. 2.53 or sqrt(6.4)',
        tolerance: 0.02,
        acceptedAnswers: ['sqrt(6.4)', 'sqrt(32/5)', '2.5298', '2.53'],
        misconceptions: [
          {
            match: '6.4',
            feedback: '6.4 = 32/5 is the VARIANCE σ²! Take the square root √6.4 ≈ 2.53 to get standard deviation σ.',
          },
          {
            match: '1.6',
            feedback: '1.6 = (4 + 0 + 0 + 0 + 4)/5 is Mean Absolute Deviation; standard deviation squares (−4)² + (+4)² = 32, divides by 5 (= 6.4), then takes √6.4!',
          },
        ],
        hint: 'Deviations from μ = 6 are −4, 0, 0, 0, +4; square and average: (16 + 0 + 0 + 0 + 16)/5 = 6.4, then take √6.4.',
        fallbackFeedback: 'Compute σ² = (16 + 0 + 0 + 0 + 16) / 5 = 6.4, then take the square root.',
        successFeedback: 'Exact! Variance σ² = 32/5 = 6.4, so σ = √6.4 ≈ 2.53.',
        keypad: ['sqrt(', ')', '/', '.'],
      },
    },
    applyIt: {
      title: 'Spotting Sampling Bias vs. Sample Size',
      prompt:
        'To estimate what percentage of city residents support building new bike lanes, an online newspaper posts an open click-in poll on its cycling column and receives **`45,000` responses (`88%` in favor)**, while a university researcher calls a **simple random sample of `800` city addresses (`54%` in favor)**.',
      quiz: {
        prompt: 'Which estimate is far more trustworthy for the whole city, and why?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The 800-resident random sample, because voluntary click-in polls suffer severe self-selection bias that 45,000 clicks cannot cure.',
            isCorrect: true,
            feedback: 'Spot on! Readers of a cycling column who volunteer to click are systematically unrepresentative; an unbiased random sample of 800 has margin of error ~±3.5%!',
          },
          {
            id: 'b',
            label: 'The 45,000-response online poll, because 45,000 is more than 50× larger than 800.',
            isCorrect: false,
            feedback: 'More biased data just gives a more precise measure of the WRONG population—exactly like the 2.4-million Literary Digest fiasco!',
          },
          {
            id: 'c',
            label: 'Average the two percentages (88% + 54%)/2 = 71% to combine all 45,800 responses.',
            isCorrect: false,
            feedback: 'Mixing a biased sample with a random sample contaminates the unbiased estimate!',
          },
          {
            id: 'd',
            label: 'Neither can work unless at least 10% of the entire city population is surveyed.',
            isCorrect: false,
            feedback: 'Like tasting a well-stirred pot of soup with one spoonful, margin of error (~1/√n) depends on sample size n = 800, NOT city population size!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Controlled Replicate Trials & Natural Variation',
        bridgeTitle: 'Separating Real Treatment Signal From Biological Noise σ',
        explanation: 'Every experiment in Biology compares difference between group means against within-group standard deviation!',
      },
    ],
  }),

  // M8.3
  buildMathCourseLesson({
    id: 'math-m8-3',
    courseCode: 'M8.3',
    unitId: 'math-m8',
    title: 'Combinatorics: Permutations, Combinations & Sample Spaces',
    centralQuestion:
      'Why does shuffling just 52 playing cards create 52! ≈ 8 × 10⁶⁷ orderings—more than all the atoms on Earth—and when do we divide out duplicate arrangements?',
    observableOutcome:
      'Apply the Multiplication Principle, factorials n!, permutations P(n, k) = n!/(n−k)!, and combinations C(n, k) = n!/[k!(n−k)!] to compute discrete probabilities.',
    interactionSummary:
      'Inspect compound sample spaces in the Sample Space & Probability Lab to connect systematic counting to exact theoretical probabilities.',
    prerequisiteIds: ['math-m8-2'],
    prerequisites: ['Fractions & multiplication'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Probability & Discrete Math · Permutations, Combinations & Sample Spaces',
    buildDiscover: {
      title: 'Map Equally Likely Outcomes in a Sample Space Grid!',
      prompt:
        'Explore the Sample Space Lab below! Counting probability accurately starts with one ironclad rule: every cell in your **sample space `Ω`** must be **equally likely** (for two dice, `(1, 2)` and `(2, 1)` are **2 distinct cells** out of `6 × 6 = 36`, which is why sum `7` (`6/36`) beats sum `12` (`1/36`) six-to-one!).',
      widget: {
        type: 'math-spinner-lab',
        mode: 'sample-space',
        initialWinSectors: 1,
        initialTotalSectors: 6,
        promptHint: 'Notice two independent 6-option choices multiply to 6 × 6 = 36 ordered pairs!',
      },
    },
    whyItWorks: {
      title: 'Order Matters (Permutations) vs. Order Ignored (Combinations)',
      prompt:
        'Every counting formula grows from the **Multiplication Principle**: if Step 1 has `n₁` choices and Step 2 has `n₂` choices, the sequence has `n₁ × n₂` outcomes. Filling **`k` ordered slots** from `n` distinct items without replacement gives `n × (n − 1) × … × (n − k + 1)` = **Permutation `P(n, k) = n! / (n − k)!`** (with `0! = 1`!). Now what if **order does NOT matter**—like choosing a `k`-person committee or a 5-card poker hand? Every unordered group of `k` people was counted **`k!` times** in `P(n, k)` (once per internal seating shuffle!), so divide by `k!` to get the **Combination ("n choose k")**: **`C(n, k) = n! / [ k! (n − k)! ]`**!',
      formulaReveal: {
        equation: 'Ordered:  P(n, k) = n! / (n − k)!       |       Unordered:  C(n, k) = (n choose k) = n! / [ k! (n − k)! ]',
        caption: 'Symmetry identity: C(n, k) = C(n, n − k)—choosing k items to take equals choosing (n − k) items to leave behind!',
      },
      workedExample: {
        title: 'Podium Medals (Ordered) vs. Lab Team (Unordered)',
        problem: 'From 10 finalists: (a) how many Gold–Silver–Bronze podiums are possible? (b) how many 3-person lab teams can be formed?',
        steps: [
          {
            expression: '(a) Order matters (Gold ≠ Silver):   P(10, 3) = 10 × 9 × 8 = 720 podiums',
            explanation: '10 choices for Gold, 9 remaining for Silver, 8 remaining for Bronze.',
          },
          {
            expression: '(b) Order does NOT matter ({A,B,C} = {C,B,A}):   C(10, 3) = 720 / 3! = 720 / 6 = 120 teams',
            explanation: 'Divide 720 ordered podiums by 3! = 6 ways the same 3 students can swap medals!',
          },
        ],
        takeaway: 'Ask one question first: "If Alice and Bob swap places, is that a NEW outcome?" Yes → Permutation; No → Combination!',
      },
      goDeeper: {
        title: 'Pascal’s Triangle, the Binomial Theorem & Cryptographic Key Spaces',
        formula: '(a + b)ⁿ = ∑_{k=0}^n C(n, k) · a^{n−k} bᵏ',
        body: 'Why do the exact same numbers C(n, k) appear in probability, Pascal’s Triangle, AND algebra’s Binomial Theorem? Expanding (a + b)ⁿ = (a + b)(a + b)…(a + b) picks either a or b from each of the n brackets; the coefficient of a^{n−k}bᵏ counts how many ways you can choose WHICH k brackets contribute a "b"—which is literally C(n, k)! Setting a = b = 1 proves instantly that ∑_{k=0}^n C(n, k) = 2ⁿ (total subsets of an n-element set!).',
        dimensionalOrEngineeringNote:
          'Password math: An 8-character password from 62 symbols (a–z, A–Z, 0–9) WITH repetition has 62⁸ ≈ 2.18 × 10¹⁴ possibilities!',
      },
    },
    yourTurn: {
      title: 'Count Unordered Combinations C(8, 3)',
      prompt:
        'A satellite payload has room for **`3` science instruments** chosen from **`8` candidate proposals** (order of selection does not matter). How many distinct 3-instrument payloads **`C(8, 3)`** are possible?',
      mathInput: {
        prompt: 'Compute C(8, 3) = (8 × 7 × 6) / (3 × 2 × 1):',
        placeholder: 'e.g. 56',
        acceptedAnswers: ['56'],
        misconceptions: [
          {
            match: '336',
            feedback: '336 = 8 × 7 × 6 is P(8, 3), which treats {Cam, Radar, Spectrometer} in different orders as different payloads! Divide 336 by 3! = 6.',
          },
          {
            match: '24',
            feedback: '8 × 3 = 24 is not how subsets scale; compute (8 × 7 × 6) / (3 × 2 × 1) = 56!',
          },
        ],
        hint: 'Write the top 3 factors 8 × 7 × 6 = 336, and divide by 3! = 6.',
        fallbackFeedback: 'Evaluate (8 × 7 × 6) / (3 × 2 × 1).',
        successFeedback: 'Exact! (8 × 7 × 6) / 6 = 56 distinct 3-instrument teams.',
      },
    },
    applyIt: {
      title: 'Galileo’s Famous Dice Puzzle & Complement Probability',
      prompt:
        'You flip a fair coin **`4` times** in a row (`2⁴ = 16` equally likely `H/T` sequences). What is the exact probability of getting **at least one Head**?',
      quiz: {
        prompt: 'What is P(at least 1 Head in 4 fair coin flips), and what is the fastest way to compute it?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '15/16, using the Complement Rule 1 − P(zero Heads) = 1 − P(TTTT) = 1 − (1/2)⁴.',
            isCorrect: true,
            feedback: 'Cleanest trick in probability! "At least one" is the exact opposite of "none at all" (TTTT = 1/16), giving 1 − 1/16 = 15/16 instantly!',
          },
          {
            id: 'b',
            label: '4/2 = 200%, from adding 1/2 + 1/2 + 1/2 + 1/2 across the 4 flips.',
            isCorrect: false,
            feedback: 'A probability can NEVER exceed 1 (100%)! P(A or B) = P(A) + P(B) holds ONLY for mutually exclusive (non-overlapping) events!',
          },
          {
            id: 'c',
            label: '4/16 = 1/4, counting C(4, 1) = 4 outcomes.',
            isCorrect: false,
            feedback: '4/16 is the probability of EXACTLY 1 Head; "at least 1" includes 1, 2, 3, or 4 Heads (4 + 6 + 4 + 1 = 15/16)!',
          },
          {
            id: 'd',
            label: '4/5, counting the 5 totals {0, 1, 2, 3, 4 Heads} as equally likely.',
            isCorrect: false,
            feedback: 'Those 5 head counts are NOT equally likely: 2 Heads occurs in C(4,2) = 6 ways while 0 Heads occurs in only C(4,0) = 1 way!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'NP-Hard Combinatorial Explosion (Traveling Salesperson)',
        bridgeTitle: 'Why Brute-Forcing n! Permutations Defeats Supercomputers',
        explanation: 'Even at n = 25 cities, 25! ≈ 1.55 × 10²⁵ routes takes millennia to check one by one!',
      },
    ],
  }),

  // M8.4
  buildMathCourseLesson({
    id: 'math-m8-4',
    courseCode: 'M8.4',
    unitId: 'math-m8',
    title: 'Conditional Probability & Updating Beliefs With Bayes’ Theorem',
    centralQuestion:
      'If a rare condition affects 1% of people and you test positive on a "95% accurate" screening test, why is your actual chance of having the condition closer to ~16% than 95%?',
    observableOutcome:
      'Distinguish P(A | B) from P(B | A), test independence P(A ∩ B) = P(A)P(B), and apply Bayes’ Theorem via natural-frequency cohorts and symbolic formulas.',
    interactionSummary:
      'Adjust Base Rate, Sensitivity, and False-Positive Rate on the 1,000-Person Bayes Cohort Grid to see True Positives vs. False Alarms visually.',
    prerequisiteIds: ['math-m8-3'],
    prerequisites: ['Sample spaces, fractions & percentages'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Probability & AI · Conditional Probability & Bayes’ Theorem',
    buildDiscover: {
      title: 'Solve the Base-Rate Paradox Visually on 1,000 People!',
      prompt:
        'Look at the **`1,000-Person` {{term:bayes-theorem|Bayes}} Cohort Grid** below (`Base rate = 2%`, `Sensitivity = 95%`, `False-positive = 5%`): out of `1,000` people, `20` have the condition (`19` emerald True Positives), while out of `980` healthy people, `5%` trigger **`49` amber False Alarms**! So `19 / (19 + 49) ≈ 27.9%`! Now slide **`Base rate`** from `2%` up to `20%` and watch `P(Cond | +)` surge!',
      widget: {
        type: 'math-matrix-vector-lab',
        mode: 'bayes-grid',
        initialBaseRatePct: 2,
        initialSensitivityPct: 95,
        initialFalsePositivePct: 5,
        promptHint: 'Notice why P(+ | Cond) = 95% is TOTALLY different from P(Cond | +) = 27.9%!',
      },
    },
    whyItWorks: {
      title: 'Conditioning Zooms the Denominator Into the Observed World B!',
      prompt:
        '**{{term:conditional-probability|Conditional probability}} `P(A | B)`** ("probability of `A` *given* `B` happened") restricts your sample space strictly to `B`: **`P(A | B) = P(A ∩ B) / P(B)`**! Rearranging gives `P(A ∩ B) = P(A) · P(B | A) = P(B) · P(A | B)` (when `A` and `B` are **independent**, `P(B | A) = P(B)` so `P(A ∩ B) = P(A)P(B)`). Dividing by `P(B)` gives **{{term:bayes-theorem|Bayes’ Theorem}}**: **`P(A | B) = [ P(B | A) · P(A) ] / [ P(B | A)P(A) + P(B | ¬A)P(¬A) ]`**! Why do human instincts miss rare-event tests ("Base-Rate Neglect")? We confuse `P(+ | Sick) = 95%` with `P(Sick | +)`—forgetting that `5%` false positives across a **huge healthy majority `P(¬A)`** can outnumber true positives from a **tiny sick minority `P(A)`**!',
      formulaReveal: {
        equation: 'P(A | B) = P(A ∩ B) / P(B)  =  [ P(B | A) · P(A) ] / [ P(B | A)P(A) + P(B | ¬A)P(¬A) ]',
        caption: 'Foolproof mental method: convert percentages into a concrete 1,000- or 10,000-person tree first!',
      },
      workedExample: {
        title: 'Bayesian Spam Filter & Follow-Up Confirmation Testing',
        problem: '1% of incoming emails contain a phishing link. A scanner flags 90% of phishing emails (+ | Phish = 0.90) and mistakenly flags 9% of safe emails (+ | Safe = 0.09). Find P(Phish | Flagged).',
        steps: [
          {
            expression: 'Out of 1,000 emails:   10 Phish → 0.90(10) = 9 True Flags     |     990 Safe → 0.09(990) = 89.1 False Flags',
            explanation: 'Split 1,000 emails by base rate (10 vs. 990) first, then count flagged emails in each group.',
          },
          {
            expression: 'P(Phish | Flagged) = 9 / (9 + 89.1) = 9 / 98.1 = 1 / 10.9 ≈ 9.17%',
            explanation: 'Total flagged = 98.1, of which 9 are genuinely phishing (~9.2%—up 9× from the 1% prior, yet still >90% false alarms!).',
          },
        ],
        takeaway: 'And look what happens if a SECOND independent test also comes back positive: the new prior starts at 9.17% instead of 1%, pushing posterior confidence past 50% and then >90%!',
      },
      goDeeper: {
        title: 'Thomas Bayes, Alan Turing at Bletchley Park & Modern AI Reasoning',
        formula: 'Posterior Odds  =  Likelihood Ratio [ P(E | H) / P(E | ¬H) ]  ×  Prior Odds [ P(H) / P(¬H) ]',
        body: 'Written in odds form, Bayes’ Theorem is stunningly clean: evidence E multiplies your Prior Odds by the Likelihood Ratio ("Bayes factor")! Alan Turing used sequential Bayesian log-odds ("banburismus", measured in decibans!) at Bletchley Park during WWII to crack Nazi Enigma settings daily, and today every self-driving car’s Kalman/particle filter and every probabilistic AI model updates beliefs continuously via Bayes’ rule as noisy sensor readings arrive.',
        dimensionalOrEngineeringNote:
          'Prosecutor’s Fallacy warning: "Only 1 in 10,000 innocent people match this trace [P(Match | Innocent) = 0.0001]" is NOT "99.99% chance the suspect is guilty" when a database of 5,000,000 people was searched (~500 innocent matches expected)!',
      },
    },
    yourTurn: {
      title: 'Compute Posterior Probability Using a 1,000-Item Cohort',
      prompt:
        'In a semiconductor fab, **`10%`** of test wafers (`100` out of `1,000`) have a micro-crack. An optical scanner catches **`80%`** of cracked wafers (`80` True Positives) and falsely flags **`20%`** of the `900` good wafers (`180` False Positives). If a wafer is flagged, what is **`P(Cracked | Flagged)`** as a decimal or fraction (`80 / 260`)?',
      mathInput: {
        prompt: 'Compute P(Cracked | Flagged) = True Positives / Total Flagged:',
        placeholder: 'e.g. 4/13 or 0.308',
        tolerance: 0.005,
        acceptedAnswers: ['4/13', '80/260', '0.3077', '0.308'],
        misconceptions: [
          {
            match: '0.8',
            feedback: '0.80 is P(Flagged | Cracked), the inverse conditional! Divide the 80 cracked flags by ALL 80 + 180 = 260 flagged wafers.',
          },
          {
            match: '0.444',
            feedback: '80 / 180 = 4/9 is the POSTERIOR ODDS (True Positives : False Positives); probability divides by total flagged 80 / (80 + 180) = 80/260!',
          },
        ],
        hint: 'Total flagged = 80 (cracked) + 180 (good) = 260. Divide 80 by 260!',
        fallbackFeedback: 'Divide True Positives (80) by Total Flagged (80 + 180 = 260).',
        successFeedback: 'Spot on! Out of 260 flagged wafers, 80 are truly cracked: 80/260 = 4/13 ≈ 30.8%.',
        keypad: ['/', '.'],
      },
    },
    applyIt: {
      title: 'Why Physicians Order a Second Independent Confirmation Test',
      prompt:
        'Suppose a patient’s first screening test lifted their probability of having a rare condition from a `1%` prior up to a **`20%` posterior**. The doctor immediately runs a **second, independent test** with `95%` sensitivity and `5%` false-positive rate, and it ALSO comes back positive.',
      quiz: {
        prompt: 'How should Bayes’ Theorem incorporate the second positive test?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Use the updated 20% posterior from Test 1 as the NEW prior: 0.20(0.95) / [0.20(0.95) + 0.80(0.05)] = 0.19 / 0.23 ≈ 82.6%!',
            isCorrect: true,
            feedback: 'Bayesian updating in action! Yesterday’s posterior (20%) becomes today’s prior, so a second independent positive jumps confidence from 20% straight to 82.6%!',
          },
          {
            id: 'b',
            label: 'Keep using the original 1% population base rate, leaving the probability stuck at 20% forever.',
            isCorrect: false,
            feedback: 'Ignoring Test 1 throws away real evidence! Once Test 1 passed, the patient is already in the 20%-risk subgroup.',
          },
          {
            id: 'c',
            label: 'Add 20% + 20% = 40% across the two positive tests.',
            isCorrect: false,
            feedback: 'Conditional probabilities update multiplicatively via likelihood ratios, never by adding posteriors!',
          },
          {
            id: 'd',
            label: 'Multiply 95% × 95% = 90.25%, ignoring the prior probability completely.',
            isCorrect: false,
            feedback: '0.95² is P(both + | Sick), which still swaps the direction of conditioning without weighing false positives!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Probabilistic AI, Robotics SLAM & Spam Filters',
        bridgeTitle: 'Bayes’ Rule Turns Noisy Sensor Clues Into Coherent World Models',
        explanation: 'Autonomous robots fuse LiDAR, camera, and wheel odometry every 10 ms via sequential Bayesian updating!',
      },
    ],
  }),

  // M8.5
  buildMathCourseLesson({
    id: 'math-m8-5',
    courseCode: 'M8.5',
    unitId: 'math-m8',
    title: 'Random Variables, Expected Value & the Law of Large Numbers',
    centralQuestion:
      'A single spin of a roulette wheel is completely unpredictable—so how can an insurance company or casino predict its year-end profit across 1,000,000 plays to within 0.1%?',
    observableOutcome:
      'Define discrete random variables X, compute expected value E[X] = ∑ xᵢ pᵢ and variance Var(X), apply linearity E[aX + bY] = aE[X] + bE[Y], and avoid the Gambler’s Fallacy.',
    interactionSummary:
      'Run 10 vs. 1,000 simulated trials in the Spinner Probability Lab to watch noisy short-run frequencies lock onto theoretical probability.',
    prerequisiteIds: ['math-m8-4'],
    prerequisites: ['Probability distributions & weighted averages'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'University Probability · Random Variables, Expected Value & Law of Large Numbers',
    buildDiscover: {
      title: 'Run 10 Spins vs. 1,000 Spins—Watch Chaos Settle Onto Theory!',
      prompt:
        'In the Spinner Lab below, run a small batch of spins first (notice wild swings away from the theoretical sector fraction!), then fire **`1,000` spins**! Individual spins stay memoryless, yet the **long-run average proportion** converges tightly toward theoretical probability **`p`**!',
      widget: {
        type: 'math-spinner-lab',
        mode: 'spinner',
        initialWinSectors: 2,
        initialTotalSectors: 8,
        promptHint: 'Notice coins and spinners have ZERO memory: after 5 losses in a row, the next spin STILL has exact chance 2/8 = 25%!',
      },
    },
    whyItWorks: {
      title: 'Probability-Weighted Center of Mass E[X] & Linearity',
      prompt:
        'A **random variable `X`** assigns a numerical payoff to each random outcome, with probability mass function `pᵢ = P(X = xᵢ)` (`∑ pᵢ = 1`). Its **Expected Value `μ = E[X] = ∑ xᵢ · pᵢ`** is the **long-run average per trial** guaranteed as `n → ∞` by Jakob Bernoulli’s **Law of Large Numbers** (`x̄ₙ → E[X]`). Two facts every quantitative thinker should know: **(1) `E[X]` does NOT have to be a possible single-trial outcome** (for one fair die, `E[X] = 3.5`!); **(2) Linearity of Expectation**: **`E[aX + bY] = aE[X] + bE[Y]`** holds **ALWAYS—even when `X` and `Y` are dependent!** (Whereas `Var(X + Y) = Var(X) + Var(Y)` requires independence.)',
      formulaReveal: {
        equation: 'E[X] = ∑ xᵢ · P(X = xᵢ)       |       Linearity:  E[aX + bY] = a·E[X] + b·E[Y]     |     Var(X) = E[X²] − (E[X])²',
        caption: 'Fair game check: a bet or contract is mathematically "fair" when net expected gain E[Net] = 0.',
      },
      workedExample: {
        title: 'Pricing a Device Warranty Plan via Expected Value',
        problem: 'Out of 1,000 laptops, 970 need $0 repair (p = 0.97), 25 need a $200 screen repair (p = 0.025), and 5 need an $800 motherboard replacement (p = 0.005). Find the insurer’s expected payout E[X] per policy.',
        steps: [
          {
            expression: 'E[X] = ($0)(0.97) + ($200)(0.025) + ($800)(0.005) = $0 + $5 + $4 = $9.00 per policy',
            explanation: 'Multiply each payout by its exact probability and sum.',
          },
          {
            expression: 'If the warranty sells for $29, net E[Profit] = $29 − $9 = +$20/policy  ⇒  ~$20,000 across 1,000 laptops',
            explanation: 'Any single customer gets -$29, +$171, or +$771, yet the insurer averages +$20.00 across thousands of policies!',
          },
        ],
        takeaway: 'Insurance pools variance: the customer trades a small negative expected value (−$20) to eliminate catastrophic $800 tail risk!',
      },
      goDeeper: {
        title: 'Continuous Random Variables Unite Calculus Integrals With Probability!',
        formula: 'Continuous PDF f(x) ≥ 0:   ∫_{−∞}^∞ f(x) dx = 1     and     E[X] = ∫_{−∞}^∞ x · f(x) dx',
        body: 'Look how Calculus (M7.7) and Probability fuse into a single theory at university! When a random variable X is continuous (like exact bus arrival time or electron position), probabilities become areas under a Probability Density Function f(x): P(a ≤ X ≤ b) = ∫_a^b f(x) dx, and discrete sums ∑ xᵢ pᵢ turn directly into definite integrals E[X] = ∫ x·f(x) dx!',
        dimensionalOrEngineeringNote:
          'Gambler’s Fallacy warning: The Law of Large Numbers works by SWAMPING early streaks with millions of future independent flips—coins never "self-correct" or "owe" Tails after 10 Heads!',
      },
    },
    yourTurn: {
      title: 'Compute Net Expected Value of a Carnival Game',
      prompt:
        'You pay **`$5`** to play a game where you roll one fair 6-sided die: rolling a **`6`** (`p = 1/6`) pays you **`$24`** total (`+$19` net), rolling **`4` or `5`** (`p = 2/6`) pays **`$6`** total (`+$1` net), and rolling **`1, 2,` or `3`** (`p = 3/6`) pays **`$0`** (`−$5` net). What is your **net expected profit `E[Net]`** per game in dollars?',
      mathInput: {
        prompt: 'Compute E[Payout] − $5 = [24(1/6) + 6(2/6) + 0(3/6)] − 5:',
        placeholder: 'e.g. 1',
        unitSuffix: '$',
        acceptedAnswers: ['1', '+1'],
        misconceptions: [
          {
            match: '6',
            feedback: '$6 is the expected gross payout 24(1/6) + 6(2/6) = 4 + 2 = $6; subtract the $5 entry fee to get net profit!',
          },
          {
            match: '5',
            feedback: 'Weight each payout by its die probability (1/6, 2/6, 3/6) rather than averaging (24 + 6 + 0)/3 = 10!',
          },
        ],
        hint: 'Expected gross payout = 24(1/6) + 6(2/6) + 0(3/6) = 4 + 2 + 0 = $6; now subtract the $5 ticket cost!',
        fallbackFeedback: 'Calculate (24 × 1/6) + (6 × 2/6) + (0 × 3/6) − 5.',
        successFeedback: 'Spot on! Gross E[Payout] = $4 + $2 + $0 = $6, minus the $5 ticket leaves E[Net] = +$1.00 in your favor!',
        keypad: ['-', '.'],
      },
    },
    applyIt: {
      title: 'Testing the Law of Large Numbers vs. the Gambler’s Fallacy',
      prompt:
        'A verified fair coin (`p = 0.5`) has just landed **Heads `8` times in a row** (`HHHHHHHH`). Two friends debate Flip #9 and the next `992` flips.',
      quiz: {
        prompt: 'Which prediction about Flip #9 and the 1,000-flip proportion is mathematically accurate?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Flip #9 STILL has exact 50% chance of Heads; across 1,000 total flips, the early +8 Head surplus gets diluted (e.g. ~504/1000 = 50.4%) rather than "canceled out."',
            isCorrect: true,
            feedback: 'Brilliant clarity! Independent trials have zero memory—the expected total Heads after 8 Heads + 992 fair flips is 8 + 496 = 504 (50.4% → 50%), NOT 500!',
          },
          {
            id: 'b',
            label: 'Flip #9 has >50% chance of Tails because the Law of Large Numbers forces Tails to catch up.',
            isCorrect: false,
            feedback: 'That is the Gambler’s Fallacy—a copper coin has no memory of its previous 8 landings!',
          },
          {
            id: 'c',
            label: 'Flip #9 has >50% chance of Heads because the coin is on a "hot streak."',
            isCorrect: false,
            feedback: 'For a verified fair coin, 8 Heads happens 1 in 2⁸ = 256 sets by pure chance, leaving Flip #9 at 50/50.',
          },
          {
            id: 'd',
            label: 'Across the remaining 992 flips, expected Tails is 500 and expected Heads is 492 so the total hits 500/500.',
            isCorrect: false,
            feedback: 'Over the remaining 992 fair flips, E[Heads] = E[Tails] = 496! Ratios converge (504/1000 → 0.5), NOT raw count differences!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Randomized Algorithms (Randomized Quicksort & Monte Carlo)',
        bridgeTitle: 'Linearity of Expectation Proves O(n log n) Expected Quicksort Runtime',
        explanation: 'Even though pivot comparisons are dependent, Linearity of Expectation sums pairwise comparison probabilities effortlessly!',
      },
    ],
  }),

  // M8.6
  buildMathCourseLesson({
    id: 'math-m8-6',
    courseCode: 'M8.6',
    unitId: 'math-m8',
    title: 'The Normal Distribution, Z-Scores & Confidence Margins',
    centralQuestion:
      'Why does the exact same bell-shaped curve emerge everywhere—from human heights and measurement noise to sums of dice rolls—and why does cutting polling error in half require FOUR times as many people?',
    observableOutcome:
      'Standardize normal values with Z-scores Z = (x − μ)/σ, apply the 68–95–99.7 empirical rule, and use the Central Limit Theorem standard error SE = σ/√n for 95% confidence intervals.',
    interactionSummary:
      'Increase sample size n in the Sampling & Margin Lab to watch sample-mean scatter tighten according to 1/√n.',
    prerequisiteIds: ['math-m8-5'],
    prerequisites: ['Mean, standard deviation & square roots'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Statistics · Normal Distribution, Z-Scores & Central Limit Theorem',
    buildDiscover: {
      title: 'Watch Sample Averages Cluster Into a Tight Bell as n Grows!',
      prompt:
        'Explore the Sample Size Lab below! Even when single measurements bounce around widely with standard deviation `σ`, averaging **`n`** independent measurements squeezes the **Standard Error `SE = σ / √n`** tighter and tighter—and by the **Central Limit Theorem**, sample means follow a Normal bell curve!',
      widget: {
        type: 'math-data-lab',
        mode: 'sample-size',
        initialValues: [42, 46, 50, 54, 58],
        minValue: 30,
        maxValue: 70,
        unitLabel: 'pts',
        promptHint: 'Because √n sits in the denominator of σ / √n, multiplying sample size n by 4 cuts error in HALF!',
      },
    },
    whyItWorks: {
      title: 'Z-Scores Measure Distance in SD Units; √n Governs Precision!',
      prompt:
        'Why do sums of dozens of tiny independent genetic or physical nudges always form Carl Friedrich Gauss’s **Normal Distribution `N(μ, σ)`** (`f(x) = [1/(σ√(2π))] e^{−½((x−μ)/σ)²}`)? Because of the **Central Limit Theorem (CLT)**: for *almost any* underlying distribution with finite variance, the average `X̄` of `n` independent samples approaches **`N(μ, σ / √n)`**! Convert any value `x` into universal **standard deviation units** via its **Z-score `Z = (x − μ) / σ`**, and every Normal curve obeys the **68–95–99.7 Rule**: **`~68%`** within `±1σ`, **`~95%`** within `±2σ` (`±1.96σ`), and **`~99.7%`** within `±3σ`! Thus a **95% Confidence Interval** for an unknown mean `μ` is simply **`x̄ ± 1.96 · (s / √n)`**.',
      formulaReveal: {
        equation: 'Z = (x − μ) / σ     |     68% (±1σ) · 95% (±2σ) · 99.7% (±3σ)     |     95% CI:  x̄ ± 1.96 · (σ / √n)',
        caption: 'Standard Error of the sample mean:  SE(X̄) = σ / √n  (halving margin of error requires 4× sample size n!).',
      },
      workedExample: {
        title: 'Comparing Two Exam Scores via Z-Scores & Computing a 95% Poll Margin',
        problem: '(a) Maya scores 86 on Chemistry (μ = 74, σ = 6) and 90 on History (μ = 82, σ = 8). On which exam did she stand out further? (b) Find the ±2·SE margin of error for n = 400 sensors if σ = 10 mV.',
        steps: [
          {
            expression: '(a) Z_Chem = (86 − 74)/6 = +2.0 SD (top ~2.5%!)     vs.     Z_Hist = (90 − 82)/8 = +1.0 SD (top ~16%)',
            explanation: 'Even though 86 < 90 in raw points, +2.0 standard deviations above the mean beats +1.0 SD!',
          },
          {
            expression: '(b) SE = σ / √n = 10 / √400 = 10 / 20 = 0.5 mV   ⇒   ~95% Margin ≈ ±2(0.5) = ±1.0 mV',
            explanation: 'Averaging 400 noisy ±10 mV readings slashes uncertainty 20-fold down to ±0.5 mV SE!',
          },
        ],
        takeaway: 'Raw deviations (x − μ) cannot be compared across different scales until divided by spread σ!',
      },
      goDeeper: {
        title: 'Why Particle Physicists Demand "5 Sigma" (5σ) Before Claiming a New Particle',
        formula: 'P(|Z| ≥ 5) ≈ 5.7 × 10⁻⁷   (roughly 1 in 1.74 million chance of random background fluctuation!)',
        body: 'When CERN physicists announced the discovery of the Higgs Boson in 2012, why wasn’t a 95% (2σ, 1-in-20 false alarm) confidence level good enough? Because collider experiments scan thousands of energy bins ("look-elsewhere effect")—at 2σ (5% false positive), scanning 1,000 empty bins guarantees ~50 fake "discoveries"! Demanding Z ≥ 5.0 (five standard deviations above expected background) crushes random false-alarm risk below 1 in 3.5 million one-sided!',
        dimensionalOrEngineeringNote:
          'What "95% confidence" truly means: Across 100 repeated random samples, ~95 of the constructed intervals [x̄ − 1.96·SE, x̄ + 1.96·SE] capture the fixed true parameter μ!',
      },
    },
    yourTurn: {
      title: 'Standardize With a Z-Score & Apply Symmetry',
      prompt:
        'Adult hummingbird masses in a reserve follow a Normal distribution with mean **`μ = 3.2` g** and standard deviation **`σ = 0.4` g**. What is the **Z-score** of a hummingbird weighing **`4.0` g**?',
      mathInput: {
        prompt: 'Compute Z = (4.0 − 3.2) / 0.4:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2', '+2', '2.0'],
        misconceptions: [
          {
            match: '0.8',
            feedback: '0.8 g is the raw difference (4.0 − 3.2); divide by σ = 0.4 g to express it in dimensionless SD units!',
          },
          {
            match: '-2',
            feedback: '4.0 g is ABOVE the mean 3.2 g, so Z = (4.0 − 3.2)/0.4 is positive (+2.0)!',
          },
        ],
        hint: 'Subtract the mean (4.0 − 3.2 = 0.8) and divide by σ = 0.4.',
        fallbackFeedback: 'Evaluate (4.0 − 3.2) / 0.4.',
        successFeedback: 'Exact! Z = +2.0—by the 95% rule (±2σ leaves 5% total in both tails, 2.5% per tail), this bird is in the heaviest ~2.5%!',
      },
    },
    applyIt: {
      title: 'The Square-Root Law of Precision (SE = σ / √n)',
      prompt:
        'An astronomy team averages **`n = 25`** telescope exposures to reduce random detector noise, achieving a margin of error of **`±6` millimagnitudes**. They want to tighten the margin of error by a factor of `3` down to **`±2` millimagnitudes**.',
      quiz: {
        prompt: 'How many total exposures n must they average to cut the margin of error from ±6 down to ±2 (one-third as wide)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'n = 225 exposures (9× as many), because cutting σ/√n by 3 requires √n to triple (3² = 9 × 25 = 225).',
            isCorrect: true,
            feedback: 'Spot on! Check √225 = 15 = 3 × √25 = 3 × 5: tripling √n requires multiplying n by 3² = 9!',
          },
          {
            id: 'b',
            label: 'n = 75 exposures (3× as many), assuming error shrinks linearly as 1/n.',
            isCorrect: false,
            feedback: 'At n = 75, √75 ≈ 8.66 only cuts error by √3 ≈ 1.73× (to ±3.46), not 3×!',
          },
          {
            id: 'c',
            label: 'n = 50 exposures (adding 25 more exposures).',
            isCorrect: false,
            feedback: 'Doubling n only shrinks error by √2 ≈ 1.41×; you need 9 × 25 = 225 exposures!',
          },
          {
            id: 'd',
            label: 'n = 625 exposures (squaring 25 directly).',
            isCorrect: false,
            feedback: '625 = 25² would multiply √n by 5× (cutting error from ±6 to ±1.2); 9 × 25 = 225 cuts error by 3×.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Oversampling & Signal-to-Noise Ratio Improvement',
        bridgeTitle: 'Averaging 4ⁿ ADC Samples Gains n Extra Bits of Resolution',
        explanation: 'Digital oscilloscopes average 16 = 4² waveforms to shrink thermal noise by √16 = 4× (+2 bits of precision)!',
      },
    ],
  }),

  // M8.7 — Referenced by M2.8!
  buildMathCourseLesson({
    id: 'math-m8-7',
    courseCode: 'M8.7',
    unitId: 'math-m8',
    title: 'Matrices as 2D Linear Transformations & Determinants',
    centralQuestion:
      'Most people meet a 2×2 matrix as a dry spreadsheet of four numbers—what happens when you see it as a machine that stretches, shears, and rotates all of 2D space, and what geometric secret does its determinant ad − bc reveal?',
    observableOutcome:
      'Interpret 2×2 matrix multiplication Av as mapping basis vectors î → [a; c] and ĵ → [b; d], compute matrix products, and interpret det(A) = ad − bc as signed area scaling and invertibility.',
    interactionSummary:
      'Tap Shear, Rotate 90°, Scale, and Collapse presets or slide entries [a, b; c, d] in the 2×2 Matrix Transformation Lab.',
    prerequisiteIds: ['math-m8-6', 'math-m6-7', 'math-m2-8'],
    prerequisites: ['2D vectors & linear systems'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'University Linear Algebra · Linear Transformations, Matrices & Determinants',
    buildDiscover: {
      title: 'Warp the 2D Coordinate Grid & Watch Area Scale by det(A)!',
      prompt:
        'Click **`Shear`**, **`Rotate 90°`**, **`Scale 1.5×`**, and **`Collapse (det=0)`** in the {{term:linear-transformation|Linear Transformation}} Lab below! Watch where the unit basis vectors **`î = (1, 0)`** (column 1 `[a; c]`) and **`ĵ = (0, 1)`** (column 2 `[b; d]`) land—and watch the shaded unit square morph into a parallelogram of exact signed area **`{{term:determinant|det(A)}} = ad − bc`**!',
      widget: {
        type: 'math-matrix-vector-lab',
        mode: 'matrix-transform',
        initialMatrix: [1.5, 0.5, 0, 1],
        promptHint: 'Notice on Shear [1, 1; 0, 1] the square tilts into a slanted parallelogram of base 1, height 1 → det = 1.00!',
      },
    },
    whyItWorks: {
      title: 'Columns Are Landing Spots of î and ĵ; Determinant Is Area Scaling!',
      prompt:
        'Here is the single cleanest insight in all of **Linear Algebra**: a `2×2` matrix **`A = [a, b; c, d]`** is a **linear transformation** (grid lines stay parallel and evenly spaced, origin `(0,0)` stays fixed) whose **first column `[a; c]`** is where `î = [1; 0]` lands and whose **second column `[b; d]`** is where `ĵ = [0; 1]` lands! Therefore any vector `v = x·î + y·ĵ` automatically lands at **`A·v = x[a; c] + y[b; d] = [ax + by; cx + dy]`**! Even better, the **{{term:determinant|Determinant}} `det(A) = ad − bc`** measures **how much `A` scales EVERY 2D area**: **(1) `|det(A)|`** = area multiplier; **(2) `det(A) < 0`** = space flipped inside-out like a mirror reflection; **(3) `det(A) = 0`** = all of 2D space squashed flat onto a 1D line (or point)—which is **why `Ax = b` has a unique inverse `A⁻¹` iff `det(A) ≠ 0`**!',
      formulaReveal: {
        equation: '[a  b ; c  d] [x ; y] = [ax + by ; cx + dy]       |       det(A) = ad − bc   (Invertible  ⇔  det(A) ≠ 0)',
        caption: 'Matrix composition AB applies B FIRST, then A—and areas multiply cleanly: det(AB) = det(A) · det(B)!',
      },
      workedExample: {
        title: 'Constructing a 90° Rotation Matrix & Testing Invertibility',
        problem: '(a) Write the 2×2 matrix R that rotates every vector 90° counterclockwise, and apply it to v = [3; 1]. (b) Find the area of a radius-2 circle after applying A = [3, 1; 0, 2].',
        steps: [
          {
            expression: '(a) î = [1; 0] rotates to [0; 1] (Col 1)  and  ĵ = [0; 1] rotates to [−1; 0] (Col 2)  ⇒  R = [0, −1; 1, 0],  Rv = [−1; 3]',
            explanation: 'No memorization needed: just track where î and ĵ land! Check det(R) = (0)(0) − (−1)(1) = +1 (pure rotation preserves area!).',
          },
          {
            expression: '(b) Original circle area = π(2)² = 4π   |   det(A) = (3)(2) − (1)(0) = 6   ⇒   Transformed ellipse area = 6 × 4π = 24π',
            explanation: 'Every shape in the plane scales its area by the exact same factor |det(A)| = 6!',
          },
        ],
        takeaway: 'Notice AB ≠ BA in general (rotating then reflecting ≠ reflecting then rotating)—matrix multiplication is non-commutative!',
      },
      goDeeper: {
        title: 'Eigenvectors (Av = λv) & Multivariable Jacobian Determinants',
        formula: 'Eigenvector equation:  A v = λ v   ⇔   det(A − λI) = 0',
        body: 'In 1st-year university linear algebra, two superpowers build directly on det(A): (1) EIGENVECTORS are the special axes v that do NOT get knocked off their own line by A—they merely stretch by scalar eigenvalue λ (Av = λv, found by solving det(A − λI) = 0!), powering Google’s original PageRank, Principal Component Analysis (PCA), and quantum energy levels Hψ = Eψ; (2) In multivariable calculus, when a curved coordinate map warps tiny squares differently at every point, its local derivative matrix (the Jacobian J) scales tiny area patches dA by |det(J)|!',
        dimensionalOrEngineeringNote:
          '3D Graphics GPUs: Every vertex in a 3D video game is transformed 60+ times per second by 4×4 homogeneous matrices handling rotation, scaling, translation, and perspective projection in one pipeline!',
      },
    },
    yourTurn: {
      title: 'Compute Area Scaling via the Determinant',
      prompt:
        'A triangle has area **`5` square units**. After applying the linear transformation **`A = [4, 1 ; 2, 3]`** (`a = 4, b = 1, c = 2, d = 3`) to every point of the triangle, what is the **exact area** of the transformed triangle?',
      mathInput: {
        prompt: 'Compute |det(A)| × 5 where det([4, 1; 2, 3]) = 4(3) − 1(2):',
        placeholder: 'e.g. 50',
        unitSuffix: 'sq units',
        acceptedAnswers: ['50'],
        misconceptions: [
          {
            match: '10',
            feedback: '10 is det(A) = 4(3) − 1(2) = 10 (the area multiplier for a 1×1 unit square)! Multiply 10 by the original triangle’s area of 5.',
          },
          {
            match: '70',
            feedback: 'Determinant SUBTRACTS bc from ad: 4(3) − 1(2) = 12 − 2 = 10 (not 12 + 2 = 14!), then 10 × 5 = 50.',
          },
        ],
        hint: 'First compute det(A) = ad − bc = 4(3) − 1(2) = 10, then multiply by the original area 5.',
        fallbackFeedback: 'Multiply |4(3) − 1(2)| = 10 by the starting area 5.',
        successFeedback: 'Spot on! det(A) = 12 − 2 = 10 scales every 2D area 10-fold, turning area 5 into 50 square units.',
      },
    },
    applyIt: {
      title: 'Geometric Meaning of Zero Determinant (Singular Matrix)',
      prompt:
        'Consider the matrix **`M = [2, 6 ; 1, 3]`**, whose second column `[6; 3]` is `3×` its first column `[2; 1]`, giving **`det(M) = 2(3) − 6(1) = 0`**.',
      quiz: {
        prompt: 'What happens geometrically to the entire 2D plane under M, and why does M have NO inverse M⁻¹?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Both î and ĵ land on the same line y = ½x, squashing all of 2D space onto a 1D line (zero area)—infinitely many inputs collide onto each point, so no inverse can undo it!',
            isCorrect: true,
            feedback: 'Pure geometric mastery! Once 2D space collapses onto a 1D line, information is irreversibly lost (e.g. [3; −1] and [0; 0] both map to [0; 0]), making M non-invertible!',
          },
          {
            id: 'b',
            label: 'Every vector stays frozen in place without moving.',
            isCorrect: false,
            feedback: 'Keeping every vector fixed is the Identity Matrix I = [1, 0; 0, 1], which has det(I) = +1, not 0!',
          },
          {
            id: 'c',
            label: 'Every shape rotates 180° around the origin while keeping its original area.',
            isCorrect: false,
            feedback: 'A 180° rotation [−1, 0; 0, −1] preserves area and has det = (−1)(−1) = +1!',
          },
          {
            id: 'd',
            label: 'The plane reflects across the y-axis, flipping orientation.',
            isCorrect: false,
            feedback: 'A mirror reflection [−1, 0; 0, 1] flips orientation so det = −1 (fully invertible: reflecting twice restores everything!).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: '3D Graphics Shaders & Neural Network Matrix Multiplication',
        bridgeTitle: 'GPUs Were Invented Specifically to Multiply Matrices in Parallel',
        explanation: 'Both 3D polygon rendering and Transformer LLMs spend >95% of their compute executing dense matrix-vector products Av!',
      },
    ],
  }),

  // M8.8
  buildMathCourseLesson({
    id: 'math-m8-8',
    courseCode: 'M8.8',
    unitId: 'math-m8',
    title: 'University Capstone: Modeling Change, Uncertainty & Linear Systems',
    centralQuestion:
      'When real engineers launch an autonomous spacecraft or model climate and epidemiology, how do Calculus (rates & integrals), Linear Algebra (state vectors & matrices), and Probability (noise & Bayes) work together as ONE unified toolkit?',
    observableOutcome:
      'Synthesize differential equations dy/dt = ky, definite-integral accumulation, linear state-transition matrices, and probabilistic uncertainty margins on authentic university modeling challenges.',
    interactionSummary:
      'Integrate rate curves in the FTC Accumulator Lab and combine calculus, linear algebra, and statistical bounds across a multi-part synthesis challenge.',
    prerequisiteIds: ['math-m8-7', 'math-m7-8'],
    prerequisites: ['Calculus (M7), Vectors/Matrices (M6.7, M8.7) & Probability/Stats (M8.4–M8.6)'],
    durationMinutes: 8,
    difficulty: 'Honors',
    standardsTag: '1st-Year University Capstone · Differential Equations, Linear Systems & Uncertainty',
    buildDiscover: {
      title: 'Meet Differential Equations: When Rate Depends on Current State!',
      prompt:
        'Select **`Exp`** in the FTC & Rate Lab below! Notice how `y(t) = y₀·e^{kt}` solves the fundamental **differential equation `dy / dt = k · y`** ("instantaneous rate of change is proportional to current amount")—uniting Exponentials (`M5`), Derivatives (`M7`), and Continuous Accumulation in one equation!',
      widget: {
        type: 'math-calculus-lab',
        mode: 'ftc-accumulator',
        curveFamily: 'exp',
        initialX: 2.0,
        lowerBound: 0,
        upperBound: 3,
        promptHint: 'You began in M1.1 grouping pebbles by 10s—and now you can read differential equations, integrals, matrices, and Bayes fluently!',
      },
    },
    whyItWorks: {
      title: 'The Three Pillars of University STEM Working as One',
      prompt:
        'Step back and admire the complete mathematical arc you have climbed from `M1` to `M8`! Every 1st-year university science, engineering, economics, or computer science course rests on **three interlocking pillars** built atop functions, algebra, and trigonometry: **(1) Calculus (`dy/dt`, `∫ f dt`)** models **continuous change & accumulation**—including differential equations like **`dy/dt = k·y ⇒ y(t) = y₀·e^{kt}`** and logistic ceilings **`dy/dt = k·y(1 − y/K)`**; **(2) Linear Algebra (`x_{n+1} = A·xₙ`, `det A`)** tracks **multi-variable state vectors** evolving simultaneously; **(3) Probability & Statistics (`Bayes`, `E[X]`, `σ/√n`)** quantifies **noisy sensors and honest uncertainty** around those deterministic models!',
      formulaReveal: {
        equation: 'Change: dy/dt = f(y, t)     |     Multi-State: x_{k+1} = A x_k     |     Uncertainty: x̂ ± z·(σ/√n)  &  Bayes',
        caption: 'No real system uses just one branch: a spacecraft Kalman filter runs calculus + matrices + Bayes on every single clock tick!',
      },
      workedExample: {
        title: 'Autonomous Probe Descent: Calculus + Sensor Averaging + Linear Transform',
        problem: 'A Mars probe decelerates with v(t) = 60 − 12t m/s until hover (v = 0). (a) Find exact stopping time t* and descent distance ∫_0^{t*} v(t) dt. (b) Four altimeter pulses have noise σ = 1.6 m; find the SE of their average.',
        steps: [
          {
            expression: '(a) Hover: 60 − 12t* = 0  ⇒  t* = 5 s   |   Δy = ∫_0^5 (60 − 12t) dt = [ 60t − 6t² ]_0^5 = 300 − 150 = 150 m',
            explanation: 'Algebra finds t* = 5 s, and FTC Part 2 integrates changing velocity to exact 150 m altitude drop!',
          },
          {
            expression: '(b) Averaging n = 4 independent pulses:   SE = σ / √4 = 1.6 m / 2 = 0.8 m   (95% margin ≈ ±1.6 m)',
            explanation: 'Statistical averaging halves radar noise right before touchdown!',
          },
        ],
        takeaway: 'Knowing WHY each formula works lets you choose and combine tools calmly on problems you have never seen before.',
      },
      goDeeper: {
        title: 'Where Your University Journey Goes Next: Multivariable Calculus, ODEs & Linear Algebra',
        formula: 'Matrix Exponential for Coupled Linear ODEs:   dx/dt = A x   ⇒   x(t) = e^{At} x(0)',
        body: 'In your next university courses, the walls between M6, M7, and M8 dissolve completely! Coupled springs, AC circuits, quantum states, and predator-prey populations obey vector differential equations dx/dt = A·x—whose exact solution x(t) = e^{At}x(0) plugs a MATRIX A directly into Euler’s exponential series I + At + (At)²/2! + … and uses complex eigenvalues λ = α ± iω (M4.6 + M6.4 + M8.7) to separate exponential damping e^{αt} from sinusoidal oscillation cos(ωt)!',
        dimensionalOrEngineeringNote:
          'Capstone mindset: Always check limiting cases (t = 0, t → ∞), dimensional units, and sign sanity on every equation you write!',
      },
    },
    yourTurn: {
      title: 'Capstone Check 1: Solve an Initial-Value Differential Equation',
      prompt:
        'A clean-energy grid battery charges at an instantaneous rate **`P(t) = dE/dt = 6t + 4` megawatts** (`MJ/s`) starting with **`E(0) = 10` MJ** at `t = 0`. How many **total megajoules `E(3)`** are stored in the battery at **`t = 3` seconds** (`10 + ∫_0^3 (6t + 4) dt`)?',
      mathInput: {
        prompt: 'Compute E(3) = 10 + ∫_0^3 (6t + 4) dt:',
        placeholder: 'e.g. 49',
        unitSuffix: 'MJ',
        acceptedAnswers: ['49'],
        misconceptions: [
          {
            match: '39',
            feedback: '39 MJ is the NEW energy added ∫_0^3 (6t + 4) dt = [3t² + 4t]_0^3 = 27 + 12 = 39 MJ! Don’t forget to add the initial E(0) = 10 MJ!',
          },
          {
            match: '32',
            feedback: '22 is the instantaneous power P(3) = 6(3) + 4 = 22 MW; integrate 6t + 4 → 3t² + 4t = 39 MJ and add E(0) = 10 MJ!',
          },
        ],
        hint: 'Integrate ∫_0^3 (6t + 4) dt = [3t² + 4t]_0^3 = 27 + 12 = 39, then add initial charge E(0) = 10.',
        fallbackFeedback: 'Apply Net Change: E(3) = E(0) + [3t² + 4t]_0^3 = 10 + (27 + 12).',
        successFeedback: 'Exact! E(3) = E(0) + ∫_0^3 P(t) dt = 10 + (27 + 12) = 49 MJ.',
      },
    },
    applyIt: {
      title: 'Capstone Check 2: Reading a Logistic Differential Equation Without Solving It!',
      prompt:
        'Ecologists model an island seal population `P(t)` with the **logistic differential equation** **`dP / dt = 0.2 P (1 − P / 500)`**, starting from `P(0) = 40` seals.',
      quiz: {
        prompt: 'Using derivative, algebra, and limit reasoning TOGETHER, how does P(t) behave over time?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Grows nearly exponentially at first (when P ≪ 500), hits fastest growth dP/dt at the inflection point P = 250, then levels off smoothly at horizontal asymptote P = 500 (where dP/dt = 0)!',
            isCorrect: true,
            feedback: 'Complete university synthesis! Roots of 0.2P(1 − P/500) = 0 give equilibria P = 0 and P = 500; vertex of quadratic P(1 − P/500) gives peak growth rate right at halfway P = 250!',
          },
          {
            id: 'b',
            label: 'Grows exponentially forever past 500 because 0.2P has a positive growth constant 0.2.',
            isCorrect: false,
            feedback: 'Watch the factor (1 − P/500): as P → 500, (1 − P/500) → 0, braking dP/dt smoothly down to zero!',
          },
          {
            id: 'c',
            label: 'Reaches its fastest growth rate right at P = 500 seals.',
            isCorrect: false,
            feedback: 'At P = 500, (1 − 500/500) = 0 so growth rate dP/dt = 0 (flat ceiling)! Peak rate maximizes the downward parabola 0.2P(1 − P/500) halfway at P = 250!',
          },
          {
            id: 'd',
            label: 'Hits P = 500 and then immediately oscillates like a sine wave between 0 and 500.',
            isCorrect: false,
            feedback: 'First-order scalar autonomous ODEs dP/dt = f(P) cannot oscillate across an equilibrium where dP/dt = 0—the slope flattens asymptotically onto 500!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Newtonian Mechanics, Waves & Fields',
        bridgeTitle: 'You Now Speak the Full Mathematical Language of University Physics',
        explanation: 'Every equation in Physics—from F = dp/dt and orbital ellipses to wave interference—uses the tools you mastered in M1–M8!',
        targetLessonId: 'physics-orbit',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Algorithms, Graphics & Machine Learning Foundations',
        bridgeTitle: 'Logarithms, Matrices, Gradients & Bayes Power Modern Computing',
        explanation: 'Your M5–M8 foundations connect directly to O(log n) algorithms, GPU shaders, gradient descent, and probabilistic AI!',
        targetLessonId: 'cs-binary-search',
      },
    ],
  }),
];
