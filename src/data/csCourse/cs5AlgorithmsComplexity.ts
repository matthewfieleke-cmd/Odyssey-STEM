import type { Lesson } from '../../types/curriculum';
import { csBinarySearchLesson } from '../lessons/csBinarySearch';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS5: Searching, Sorting, Recursion & Big-O Complexity (7 lessons: cs-m5-1, cs-c-4-2, cs-binary-search, cs-m5-4 .. cs-m5-7)
 * Level: AP CS / 1st-Year University Intro — Big-O growth, 31-card binary search, recursion, O(n²) vs O(n log n) sorting & space trade-offs.
 */
export const CS5_ALGORITHMS_COMPLEXITY_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m5-1',
    courseCode: 'CS5.1',
    unitId: 'cs-m5',
    title: 'Linear Search & Big-O Scaling: Counting Work, Not Wall-Clock Seconds',
    centralQuestion:
      'Why do computer scientists measure algorithms by growth curves like `O(n)` and `O(n²)` instead of stopwatch milliseconds—and why must unsorted search inspect all `n` items in the worst case?',
    interactionSummary:
      'Scale input size `n` from `16` to `10,000` in the Complexity Observatory to watch `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, and `O(n²)` diverge.',
    observableOutcome:
      'Analyze best-case and worst-case step counts of linear search (`O(n)`) and classify dominant asymptotic growth rates (`Big-O`) by dropping constants and lower-order terms.',
    prerequisiteIds: ['cs-m4-7'],
    prerequisites: ['CS4.7 Dictionaries & Hashing'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-15 · Linear Search & Asymptotic Big-O Complexity',
    buildDiscover: {
      title: 'Scale `n` from 16 to 10,000 in the Complexity Observatory',
      prompt:
        'A stopwatch mixes algorithm quality with laptop speed; **{{term:big-o-complexity|Big-O complexity}}** measures **how step count scales when input size `n` grows huge**. Click `n = 16`, `256`, and `10,000` below—watch `O(n)` grow 10× when `n` grows 10×, while `O(n²)` explodes **100×**!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'complexity-scale',
        initialN: 64,
        promptHint: 'Compare O(n) vs O(n²) at n = 10,000: 10,000 steps vs 100,000,000 steps!',
      },
      insightCallout:
        'A faster CPU gives a one-time 2× speedup; switching an `O(n²)` algorithm to `O(n log n)` at `n = 1,000,000` gives a **50,000×** speedup!',
    },
    whyItWorks: {
      title: 'Adversary Lower Bound on Unsorted Data & Dominant Terms',
      prompt:
        'On an **unsorted** list, no unchecked slot gives any clue about any other slot—if you stop after `n − 1` checks, the target could sit in the single uninspected slot! And when simplifying step counts like `T(n) = 3n² + 10n + 40` into {{term:big-o-complexity|Big-O notation}}, the fastest-growing term wins for large `n`:',
      formulaReveal: {
        equation: 'T(n) = c₂n² + c₁n + c₀  ∈  O(n²)     |     Unsorted Worst-Case Search = Θ(n)',
        caption: 'At n = 10,000, 3n² = 300,000,000 dwarfs 10n = 100,000—constants and lower terms fade beside the shape of growth.',
      },
      workedExample: {
        title: 'Classifying Single Loops vs. Nested Loops into Big-O',
        problem:
          'Classify: (A) two consecutive `for` loops each running `n` steps (`n + n`), vs. (B) one `for i in range(n)` loop containing an inner `for j in range(n)` loop (`n × n`).',
        steps: [
          {
            expression: 'Sequential loops (A): `n + n = 2n`  →  drop constant factor `2`  →  `O(n)` linear!',
            explanation: 'Doubling `n` from `5,000` to `10,000` merely doubles total work (`10,000 → 20,000`).',
          },
          {
            expression: 'Nested loops (B): `n × n = n²`  →  `O(n²)` quadratic!',
            explanation: 'Doubling `n` multiplies work by `2² = 4×`; multiplying `n` by `10×` multiplies work by `100×`!',
          },
        ],
        takeaway:
          'Sequential stages ADD (`O(f + g) = O(max(f, g))`); nested loops MULTIPLY (`O(f × g)`).',
      },
      goDeeper: {
        title: 'Formal Definition of `f(n) ∈ O(g(n))` & Why `O`, `Ω`, and `Θ` Answer Three Different Questions',
        formula: 'f(n) ∈ O(g(n))   ⇔   ∃ constants c > 0, n₀ ≥ 1  such that  ∀n ≥ n₀,  0 ≤ f(n) ≤ c · g(n)',
        body: 'In 1st-year university algorithms (Donald Knuth’s standardized Bachmann–Landau notation), `O(g(n))` is an asymptotic UPPER bound ("grows no faster than, up to constant factor `c`"), `Ω(g(n))` is a LOWER bound ("takes at least"), and `Θ(g(n))` ("Theta") sandwiches both (`c₁·g(n) ≤ f(n) ≤ c₂·g(n)`). Be careful not to confuse "worst-case input" with `O(...)`: for linear search, best-case input is `Θ(1)` (target at index 0) and worst-case input is `Θ(n)` (target absent)!',
        dimensionalOrEngineeringNote:
          'When constants DO matter: If `n` is always tiny (`n ≤ 20`), an `O(n²)` algorithm with tiny constant `c = 1` easily beats an `O(n)` algorithm with huge hash-setup overhead `c = 500`.',
      },
    },
    yourTurn: {
      title: 'Predict Quadratic `O(n²)` Scaling',
      prompt:
        'An `O(n²)` duplicate-checking script takes **3 seconds** to process `n = 10,000` customer records. If the dataset grows `4×` larger to `n = 40,000` records, approximately how many seconds will that same `O(n²)` script take?',
      mathInput: {
        prompt: 'Estimated runtime in seconds when n quadruples (4×) for an O(n²) algorithm:',
        placeholder: 'e.g. 48',
        unitSuffix: 'seconds',
        acceptedAnswers: ['48'],
        hint: 'When `n` multiplies by `4`, `n²` multiplies by `4² = 16`. Multiply `3 seconds × 16`.',
        misconceptions: [
          {
            match: '12',
            feedback: '`3 × 4 = 12` is linear `O(n)` scaling! For quadratic `O(n²)`, multiplying `n` by `4` multiplies runtime by `4² = 16` (`3 × 16 = 48` s).',
          },
        ],
        fallbackFeedback: 'Compute 3 seconds × (40,000 / 10,000)² = 3 × 16 = 48 seconds.',
        successFeedback: '48 seconds! And if `n` grew `100×` to `1,000,000`, `3 × 10,000 = 30,000` seconds (~8.3 hours)—whereas `O(n)` hashing finishes in 0.3 seconds!',
      },
    },
    applyIt: {
      title: 'Sort First or Scan Once?',
      prompt:
        'You receive a brand-new **unsorted** file of `1,000,000` log entries and need to check **just once** whether error `"ERR_99"` occurred. A friend suggests sorting the file first (`O(n log n)`) so you can run binary search (`O(log n)`). Should you?',
      quiz: {
        prompt: 'Compare `Sort + 1 Binary Search` vs. `1 Linear Scan`:',
        allowRetry: true,
        options: [
          {
            id: 'linear',
            label: 'No — sorting alone costs `O(n log n)` (~20,000,000 ops), which is MORE work than one `O(n)` linear scan (1,000,000 ops)! Sort first only when answering MANY queries.',
            isCorrect: true,
            feedback:
              'Amortization wisdom! Sorting `n` items pays off handsomely once you run hundreds or thousands of `O(log n)` searches on that sorted structure.',
          },
          {
            id: 'sort',
            label: 'Yes — binary search is `O(log n)`, so sorting first always reduces total work.',
            isCorrect: false,
            feedback:
              'Total cost of sequential steps ADDS: `O(n log n) + O(log n) = O(n log n)`, which loses to a single `O(n)` scan when querying only once!',
          },
          {
            id: 'tie',
            label: 'Both approaches perform the exact same number of comparisons.',
            isCorrect: false,
            feedback:
              'Sorting must inspect every item AND reorder them (`~n log₂ n` comparisons), roughly `20×` more comparisons at `n = 10⁶`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Model Lesson: 31 Big History Cards',
        bridgeTitle: 'Next (Model Lesson): Can You Find One Year Among 31 Cards in 5 Reveals?',
        explanation:
          'Play the 31 Big History cards hands-on to discover binary search—and watch the exact step where shuffling breaks it!',
        targetLessonId: 'cs-c-4-2',
      },
    ],
  }),

  // CS5.2 — Preserved Model Lesson ID ('cs-c-4-2'): 31 Big History Cards Binary Search
  buildCsCourseLesson({
    id: 'cs-c-4-2',
    courseCode: 'CS5.2',
    unitId: 'cs-m5',
    badgeLabel: 'CS5.2 · 31-Card Discovery Lab',
    title: 'Can You Find One Year in Five Reveals?',
    centralQuestion:
      'How can one strategy guarantee finding any year among 31 ordered Big History cards in at most 5 reveals—and where exactly does it break if the deck is shuffled?',
    interactionSummary:
      'Reveal cards from 31 sorted Big History events, discard impossible halves, sync `low/mid/high` with Python, then shuffle the deck to see the invariant break on step 1.',
    observableOutcome:
      'Discover binary search by halving `31 → 15 → 7 → 3 → 1 → 0`, map manual card moves to Python `low/mid/high`, and pinpoint why unsorted data breaks the discard deduction.',
    prerequisiteIds: ['cs-m5-1', 'cs-m3-4'],
    prerequisites: ['CS5.1 Linear Search & Big-O', 'CS3.4 while Loops & Halving'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-15 · Binary Search Discovery & Preconditions',
    buildDiscover: {
      title: 'Play the 31 Ordered Big History Cards — Sync Python — Then Shuffle & Break!',
      prompt:
        'Start in **1. Play 31 Cards**: reveal middle card `#15` first and mark which half can still hold **1947** (First Transistor). Once you find `1947` in `≤ 5` reveals, switch to **2. Side-by-Side Python** to watch `low`, `mid`, and `high` mirror your exact moves, then open **3. Shuffle & Break** to witness the exact comparison where unsorted cards throw away `1947`!',
      widget: {
        type: 'cs-bighistory-search',
        initialPhase: 'discover',
        targetYear: 1947,
        promptHint: 'Flip card #15 first (15 left + 1 revealed + 15 right), then keep halving the surviving interval!',
      },
      insightCallout:
        'Notice the exact numbers: `31 → 15 → 7 → 3 → 1 → 0` — five reveals conquer `2⁵ − 1 = 31` cards with 100% certainty!',
    },
    whyItWorks: {
      title: 'Why `2ᵏ − 1` Cards Fall in Exactly `k` Reveals (Only When Sorted!)',
      prompt:
        'Revealing the exact middle of `2ᵏ − 1` {{term:sorted-array|sorted}} cards leaves one revealed card plus two equal halves of size `(2ᵏ − 2) / 2 = 2ᵏ⁻¹ − 1`:',
      formulaReveal: {
        equation: 'Max cards guaranteed in k reveals = 2ᵏ − 1     (k = 5  →  2⁵ − 1 = 31 cards)',
        caption: 'Each reveal buys 1 bit of directional truth ONLY because chronological order guarantees left < mid < right.',
      },
      workedExample: {
        title: 'Pinpointing Why Shuffling Breaks Step 1',
        problem:
          'In the shuffled deck, `1947` sits secretly at index `4` (left half), while middle card `#15` reveals `1687` (Newton’s Principia). Why does binary search fail right there?',
        steps: [
          {
            expression: 'Step 1 checks `mid = 15`: `1687 < 1947` → assumes EVERY card in `0..15` is `≤ 1687`!',
            explanation: 'That deduction relies 100% on the sorted precondition `cards[0] ≤ … ≤ cards[15]`.',
          },
          {
            expression: 'Sets `low = 16`, discarding `0..15` — throwing `cards[4] == 1947` in the trash on move #1!',
            explanation: 'The loop still terminates in ≤ 5 steps, returning a silently WRONG `-1` ("not found")!',
          },
        ],
        takeaway:
          'Violating an algorithm’s precondition (sorted order) is worse than a loud crash—it produces a fast, confident wrong answer!',
      },
      goDeeper: {
        title: 'Interpolation Search vs. Binary Search: When Humans Beat Pure Halving on Uniform Data',
        formula: 'Binary Search: O(log n) worst-case     |     Interpolation Search on Uniform Keys: O(log log n) average!',
        body: 'When you look up `"Zimmerman"` in a paper phonebook, you don’t open to `"M"` in the middle—you open 95% of the way toward `"Z"`! Computer scientists formalized that intuition as Interpolation Search (`mid = low + ((target - A[low]) * (high - low)) // (A[high] - A[low])`). On uniformly distributed numbers (like evenly spaced timestamps), it averages an astonishing `O(log log n)` (~5 checks for a billion items!), though clustered gaps can degrade its worst case to `O(n)`—making `O(log n)` binary search the rock-solid default when distributions vary.',
        dimensionalOrEngineeringNote:
          'Cross-subject echo: Debugging by bisection (`git bisect` in `CS8.1`) runs this exact 31-card algorithm across commit history to isolate which code change broke a test!',
      },
    },
    yourTurn: {
      title: 'How Many Ordered Cards Can 6 Reveals Guarantee?',
      prompt:
        'Five reveals conquered `2⁵ − 1 = 31` sorted cards (`31 → 15 → 7 → 3 → 1`). What is the **maximum number of sorted cards** where **6 reveals** still guarantee finding any target year in the worst case?',
      mathInput: {
        prompt: 'Compute maximum sorted cards guaranteed in 6 reveals (2⁶ − 1):',
        placeholder: 'e.g. 63',
        acceptedAnswers: ['63'],
        hint: 'Your first reveal checks 1 middle card and leaves at most 31 cards on each side: `31 + 1 + 31 = 2⁶ - 1`.',
        misconceptions: [
          {
            match: '62',
            feedback: 'So close! Don’t forget the 1 middle card you flip on reveal #1 itself: `31 (left) + 1 (middle) + 31 (right) = 63`!',
          },
          {
            match: '64',
            feedback: '`2⁶ = 64` is one card too many (`64` splits into `31 + 1 + 32`, and `32` could take 6 more reveals)! `2⁶ - 1 = 63` is the exact max.',
          },
        ],
        fallbackFeedback: 'Evaluate 2⁶ − 1 = 64 − 1 = 63 cards.',
        successFeedback: 'Exact `63` (`31 + 1 + 31`)! And 10 reveals guarantee `2¹⁰ − 1 = 1,023` cards!',
      },
    },
    applyIt: {
      title: 'Diagnose an Infinite-Loop Binary Search Bug',
      prompt:
        'A student writes Python binary search and updates `low = mid` (instead of `low = mid + 1`) when `cards[mid] < target`. What happens when searching `[10, 20]` (`low = 0, high = 1`) for `target = 20`?',
      quiz: {
        prompt: 'Trace `low = 0, high = 1` with `mid = (0 + 1) // 2 = 0` when `low = mid`:',
        allowRetry: true,
        options: [
          {
            id: 'inf',
            label: '`mid` is `0` (`10 < 20`), and `low = mid` sets `low = 0` again — `[0, 1]` NEVER shrinks, trapping the program in an infinite loop!',
            isCorrect: true,
            feedback:
              'Crucial invariant detail! Since you ALREADY checked `cards[mid] != target`, `mid` itself is ruled out—setting `low = mid + 1` guarantees the window strictly shrinks!',
          },
          {
            id: 'finds',
            label: 'It still finds `20` on the next step because `(0 + 1) // 2` rounds up to `1`.',
            isCorrect: false,
            feedback:
              'Integer division `//` always floors downward (`(0 + 1) // 2 == 0`), so `mid` stays stuck at `0` forever!',
          },
          {
            id: 'crash',
            label: 'It raises an `IndexError` immediately.',
            isCorrect: false,
            feedback:
              'Index `0` is valid; the bug is non-termination because `high - low + 1` fails to decrease.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Billion-Row Binary Search & Lower Bounds',
        bridgeTitle: 'Next: Scaling Binary Search to 1,000,000,000 Records & Monotonic Answers',
        explanation:
          'Formalize the general invariant, Joshua Bloch’s overflow fix, and decision-tree optimality.',
        targetLessonId: 'cs-binary-search',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Thresholds of Increasing Complexity',
        bridgeTitle: 'Big History: Explore the Milestones on Those 31 Cards',
        explanation:
          'Connect chronological Big History thresholds to collective human learning.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),

  // CS5.3 — Merged Flagship Binary Search Lab ('cs-binary-search')
  csBinarySearchLesson,

  buildCsCourseLesson({
    id: 'cs-m5-4',
    courseCode: 'CS5.4',
    unitId: 'cs-m5',
    title: 'Recursion & the Call Stack: Self-Similar Problem Solving',
    centralQuestion:
      'How can a function legally call *itself* without running in circles forever—and what actually happens on the call stack during each recursive dive and unwind?',
    interactionSummary:
      'Step through recursive `power_fast(base, exp)` (`O(log exp)` exponentiation by squaring) in Python to watch stack frames push down to the base case and multiply back up.',
    observableOutcome:
      'Write recursive functions with a guaranteed base case and strictly smaller recursive subproblem, and trace call-stack depth (`O(depth)` space).',
    prerequisiteIds: ['cs-binary-search', 'cs-m3-6'],
    prerequisites: ['CS5.3 Binary Search', 'CS3.6 Scope & Call Frames'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3B-AP-14 · Recursion, Base Cases & Call Stack Depth',
    buildDiscover: {
      title: 'Watch Recursive Frames Dive to the Base Case & Unwind',
      prompt:
        'Instead of multiplying `3` sixteen times (`O(n)`), **{{term:recursion|recursion}}** can compute `3¹⁶` in just **4 squarings** (`(3⁸)²`)! Every recursive function needs **(1) a stopping base case** (`exp == 0 → return 1`) and **(2) a recursive step toward that base case** (`exp // 2`). Step through `fast_pow(2, 5)` below!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def fast_pow(base, exp):
    if exp == 0:
        return 1
    half = fast_pow(base, exp // 2)
    if exp % 2 == 0:
        return half * half
    return half * half * base

print(fast_pow(2, 5))`,
        pauseBeforeStep: 12,
        predictQuestion:
          'The call stack dived `exp = 5 → 2 → 1 → 0` (base case `1`), returned `2` for `exp = 1`, and `4` for `exp = 2`. Now unwinding `exp = 5` (odd, `half = 4`), what does `fast_pow(2, 5)` return?',
        predictOptions: [
          {
            id: '32',
            label: '`32` — `half * half * base` computes `4 * 4 * 2 = 32` as the top frame finishes!',
            isCorrect: true,
            feedback:
              'Cleanest recursive intuition! Each frame pauses at `half = ...` with its own private `exp`, waits for the smaller problem, and finishes on the way back up!',
          },
          {
            id: '16',
            label: '`16`, because `half * half` is `4 * 4 = 16`.',
            isCorrect: false,
            feedback:
              'Since `exp = 5` is odd (`5 % 2 == 1`), `5 // 2 = 2` rounded down one factor of `base`, so line 7 multiplies `* base` (`16 * 2 = 32`)!',
          },
        ],
        promptHint: 'Watch four independent fast_pow frames stack up with exp = 5, 2, 1, 0 and unwind in LIFO order!',
      },
      insightCallout:
        'Recursion is not magic—because every call gets its own independent stack frame (`CS3.6`), `fast_pow(2, 5)` calling `fast_pow(2, 2)` is as ordinary as `f()` calling `g()`!',
    },
    whyItWorks: {
      title: 'The Recursive Leap of Faith & Call-Stack Space Cost',
      prompt:
        'Every valid {{term:recursion|recursive definition}} pairs **induction’s base case** with a **strictly shrinking variant**—and uses `O(max_depth)` RAM on the LIFO call stack:',
      formulaReveal: {
        equation: 'Base Case (stops immediately)  +  Recursive Step on Smaller Input  ⇒  Terminates in O(depth) Stack Space',
        caption: 'Missing or unreachable base case → infinite recursion → `RecursionError: maximum recursion depth exceeded`!',
      },
      workedExample: {
        title: 'Comparing Stack Space of Linear `sum_to(n)` vs. Halving `fast_pow(b, n)`',
        problem:
          'Compare how many simultaneous stack frames sit in RAM at peak depth when `n = 1,024` for: (A) `sum_to(n) = n + sum_to(n - 1)`, vs. (B) `fast_pow(b, n)` calling `fast_pow(b, n // 2)`.',
        steps: [
          {
            expression: 'Linear recursion `n → n − 1 → … → 0`: stacks `1,025` active frames (`O(n)` space — hits Python’s ~1,000 limit!)',
            explanation: 'Simple `- 1` countdowns in Python are cleaner and `O(1)`-space as a `for`/`while` loop!',
          },
          {
            expression: 'Halving recursion `1024 → 512 → … → 1 → 0`: stacks only `11` active frames (`O(log n)` space!)',
            explanation: 'Even at `n = 1,000,000,000`, `fast_pow` uses only ~31 stack frames—and powers RSA cryptography!',
          },
        ],
        takeaway:
          'Recursion shines brightest when problems branch or halve naturally: Merge Sort (`CS5.6`), Trees (`CS6.1`), DFS (`CS6.6`), and Backtracking (`CS7.4`).',
      },
      goDeeper: {
        title: 'Mathematical Induction ↔ Recursion Isomorphism & Tail-Call Optimization',
        formula: 'Proof Base Case P(0) ↔ `if n == 0:`     |     Inductive Step P(k) ⇒ P(k+1) ↔ Recursive Call',
        body: 'In 1st-year university discrete math and CS, proving a recursive function correct IS mathematical induction word-for-word: verify the base case returns the right answer directly, then assume ("inductive hypothesis" / recursive leap of faith) the recursive call obeys its specification on strictly smaller inputs `k < n` and show the combination step produces the right answer for `n`. Functional compilers (Scheme, OCaml) also perform Tail-Call Optimization (reusing the current stack frame when the recursive call is the very last operation), whereas Python intentionally preserves full stack traces for easier debugging!',
        dimensionalOrEngineeringNote:
          'Cryptographic link: Modular exponentiation (`pow(g, secret, prime)` in `CS2.4`) uses this exact `O(log exp)` squaring recurrence to raise numbers to 2,048-bit exponents in milliseconds!',
      },
    },
    yourTurn: {
      title: 'Trace a Recursive Sequence',
      prompt:
        'Trace this clean recursive function by hand from the base case upward:\n```python\ndef mystery(n):\n    if n <= 1:\n        return 2\n    return 3 + mystery(n - 1)\n```\nWhat integer does `mystery(4)` return?',
      mathInput: {
        prompt: 'Evaluate mystery(4):',
        placeholder: 'e.g. 11',
        acceptedAnswers: ['11'],
        hint: 'Start at the base case: `mystery(1) = 2` → `mystery(2) = 5` → `mystery(3) = 8` → `mystery(4) = 3 + 8`.',
        misconceptions: [
          {
            match: '14',
            feedback: 'Watch where the base case stops: `n <= 1` stops at `mystery(1) = 2` (not `mystery(0) = 2`), adding `3` three times: `2 + 3 + 3 + 3 = 11`!',
          },
        ],
        fallbackFeedback: '`mystery(1) = 2`, `mystery(2) = 5`, `mystery(3) = 8`, `mystery(4) = 11`.',
        successFeedback: '11 on the mark! Working upward from `mystery(1) = 2` turns any recursive trace into calm arithmetic.',
      },
    },
    applyIt: {
      title: 'Diagnose a `RecursionError` Crash',
      prompt:
        'A student writes recursive countdown code:\n```python\ndef count_even(n):\n    if n == 0:\n        return 0\n    return 1 + count_even(n - 2)\n```\nIt works great on `count_even(6)` (`3`), then crashes with `RecursionError: maximum recursion depth exceeded` on `count_even(5)`. Why?',
      quiz: {
        prompt: 'What happens when `count_even(5)` runs?',
        allowRetry: true,
        options: [
          {
            id: 'skip-base',
            label: 'Odd `5` steps `5 → 3 → 1 → -1 → -3 …`, skipping right past `n == 0` into negative infinity! Writing `if n <= 0:` guards all inputs.',
            isCorrect: true,
            feedback:
              'Just like `while` loops in `CS3.4`, recursive base cases should guard with `<=` whenever steps jump by more than 1!',
          },
          {
            id: 'limit-5',
            label: 'Python’s call stack only allows 4 nested calls.',
            isCorrect: false,
            feedback:
              'Python allows ~1,000 nested frames; `count_even(5)` blew past all 1,000 frames because `-1, -3, -5, …` never matched `n == 0`.',
          },
          {
            id: 'syntax',
            label: 'Functions are not allowed to subtract `2` inside arguments.',
            isCorrect: false,
            feedback:
              'Any expression is valid as an argument; only the exact `== 0` base case missed odd inputs.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Quadratic Sorting: Selection vs. Insertion Sort',
        bridgeTitle: 'Next: How Do We Create the Sorted Order Binary Search Needs?',
        explanation:
          'Compare Selection Sort and Insertion Sort head-to-head on random, nearly sorted, and reversed arrays.',
        targetLessonId: 'cs-m5-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m5-5',
    courseCode: 'CS5.5',
    unitId: 'cs-m5',
    title: 'Quadratic Sorting: Selection Sort vs. Insertion Sort',
    centralQuestion:
      'Why do both Selection Sort and Insertion Sort cost `O(n²)` in the worst case—yet Insertion Sort finishes almost instantly (`O(n)`) on nearly sorted logs?',
    interactionSummary:
      'Toggle between Mixed, Already Sorted, and Reversed inputs in the Sorting Cost Instrument to compare exact comparison and move counts.',
    observableOutcome:
      'Trace the loop invariants of Selection Sort and Insertion Sort, prove the `n(n − 1)/2` quadratic comparison count, and identify adaptive `O(n)` behavior on nearly sorted data.',
    prerequisiteIds: ['cs-m5-4'],
    prerequisites: ['CS5.4 Recursion & Call Stack'],
    difficulty: 'Intermediate',
    standardsTag: 'AP CS A & Algorithms · Selection & Insertion Sort Invariants',
    buildDiscover: {
      title: 'Test Input Shapes in the Sorting Cost Instrument',
      prompt:
        'Click **Already Sorted** vs. **Reversed (Worst)** in the {{term:sorting-algorithm|sorting}} lab below! Watch **Selection Sort** blindly perform `45` comparisons on 10 items even when the list is *already 100% sorted*, while **Insertion Sort** drops to just `9` comparisons!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'sort-compare',
        promptHint: 'Toggle "Already Sorted" vs "Reversed (Worst)" and compare Selection Sort’s fixed comparisons against Insertion Sort!',
      },
      insightCallout:
        'Selection Sort is blind to existing order (`Θ(n²)` always); Insertion Sort is **adaptive**—doing work proportional only to how out-of-order the input is!',
    },
    whyItWorks: {
      title: 'Two Distinct Loop Invariants & Gauss’s Triangle Sum',
      prompt:
        'Both elementary {{term:sorting-algorithm|sorts}} maintain a sorted prefix `A[0..i−1]` in `O(1)` extra RAM, yet with opposite invariants:',
      formulaReveal: {
        equation: 'Selection Comparisons = (n − 1) + (n − 2) + … + 1 = n(n − 1) / 2  ∈  Θ(n²)',
        caption: 'Insertion Sort: Best case (already sorted) = n − 1 comparisons O(n); Worst case (reversed) = n(n − 1)/2 O(n²).',
      },
      workedExample: {
        title: 'Contrasting Selection vs. Insertion on `[5, 8, 12, 9]`',
        problem:
          'Trace what happens at index `i = 3` (`9`) on the nearly sorted array `[5, 8, 12, 9]` under Insertion Sort vs. Selection Sort.',
        steps: [
          {
            expression: 'Insertion Sort (card-hand style): compares `9 < 12` (shifts `12` right), then `9 > 8` → STOPS early!',
            explanation: 'Invariant: `A[0..i]` holds the original first `i + 1` elements in sorted order. On sorted input, the `while` stops after 1 check per item!',
          },
          {
            expression: 'Selection Sort: scans ALL remaining unsorted slots every single pass (`3 + 2 + 1 = 6` compares always)',
            explanation: 'Invariant: `A[0..i−1]` holds the **globally smallest** `i` items of the entire array (requiring at most `n` swaps total!).',
          },
        ],
        takeaway:
          'Real production hybrid sorts (like Python’s **Timsort**!) actually switch to **Insertion Sort** on tiny subarrays (`n ≤ 32`) and nearly-sorted runs because its constant factor is tiny and cache-friendly!',
      },
      goDeeper: {
        title: 'Inversions & Stability: Why Equal Keys Preserving Relative Order Matters in Spreadsheets',
        formula: 'Insertion Sort Total Shifts  =  Exact Number of Inversions {(i, j) : i < j and A[i] > A[j]}',
        body: 'Define an "inversion" as any out-of-order pair `i < j` with `A[i] > A[j]`. A sorted array has `0` inversions; a reversed array has `n(n−1)/2` inversions. Every adjacent shift in Insertion Sort fixes **exactly one inversion**, giving the exact runtime `Θ(n + I)`! Even better, Insertion Sort (`A[j] > key`, strictly `>`) is **stable**: if you sort students alphabetically by name first and then stably sort by grade, ties in grade stay alphabetized—whereas naive Selection Sort’s long-range swaps scramble tie order!',
        dimensionalOrEngineeringNote:
          'Write-endurance niche: Selection Sort performs at most `n − 1` swaps (`O(n)` writes vs `O(n²)` comparisons), useful only when writing to flash memory is vastly costlier than reading.',
      },
    },
    yourTurn: {
      title: 'Count Exact Selection Sort Comparisons',
      prompt:
        'Selection Sort scans `n − 1` items to place index `0`, then `n − 2` items for index `1`, …, down to `1`, totaling `n(n − 1) / 2` comparisons regardless of input order. How many comparisons does Selection Sort perform on an array of `n = 8` items?',
      mathInput: {
        prompt: 'Compute 8 × (8 − 1) / 2:',
        placeholder: 'e.g. 28',
        acceptedAnswers: ['28'],
        hint: 'Multiply `8 × 7 = 56` and divide by `2` (`7 + 6 + 5 + 4 + 3 + 2 + 1`).',
        misconceptions: [
          {
            match: '64',
            feedback: '`8² = 64` is the loose asymptotic ceiling; the exact triangle sum `(8 × 7) / 2` is roughly half of `n²`: `28`!',
          },
        ],
        fallbackFeedback: 'Evaluate n(n − 1) / 2 = (8 × 7) / 2 = 28 comparisons.',
        successFeedback: 'Exact `28` comparisons! Notice how `n(n − 1)/2 = ½n² − ½n` explains why constant `½` drops out to `Θ(n²)`.',
      },
    },
    applyIt: {
      title: 'Appending One New Reading to an Already-Sorted Log',
      prompt:
        'A field station keeps `50,000` temperature rows sorted by timestamp, and 1 slightly delayed row arrives near the end (`minute 49,998`). If you append it and re-sort, how does **Insertion Sort** behave here?',
      quiz: {
        prompt: 'Why is Insertion Sort ideal for nearly-sorted streams with tiny local disorder?',
        allowRetry: true,
        options: [
          {
            id: 'adaptive',
            label: 'Insertion Sort checks each already-ordered element once (`1` compare) and shifts the single delayed row just `2` slots left — finishing in `O(n)` linear time!',
            isCorrect: true,
            feedback:
              'Spot on! Because only 2 inversions exist, `Θ(n + I)` performs ~50,000 checks instead of Selection Sort’s ~1.25 billion checks!',
          },
          {
            id: 'quadratic',
            label: 'It performs `50,000² / 2 ≈ 1.25 billion` comparisons just like Selection Sort.',
            isCorrect: false,
            feedback:
              'Insertion Sort’s inner `while` stops immediately whenever `A[j] <= key`, hitting `1.25 billion` ONLY on reversed inputs.',
          },
          {
            id: 'unsorted',
            label: 'Insertion Sort fails when new items are smaller than the maximum.',
            isCorrect: false,
            feedback:
              'Insertion Sort sorts ANY array accurately; it simply finishes extra fast when inversions are scarce.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Divide & Conquer: Merge Sort O(n log n)',
        bridgeTitle: 'Next: Breaking the O(n²) Barrier with Merge Sort!',
        explanation:
          'When data is genuinely random at million-row scale, both Selection and Insertion Sort bog down—divide-and-conquer changes everything.',
        targetLessonId: 'cs-m5-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m5-6',
    courseCode: 'CS5.6',
    unitId: 'cs-m5',
    title: 'Divide & Conquer: Merge Sort & the O(n log n) Breakthrough',
    centralQuestion:
      'How did John von Neumann break the `O(n²)` sorting barrier down to `O(n log n)` in 1945—turning an hour of sorting a million items into less than a second?',
    interactionSummary:
      'Step through the two-finger linear `merge(left, right)` algorithm in Python and see how `log₂ n` recursion levels × `O(n)` merge work per level yield `O(n log n)`.',
    observableOutcome:
      'Trace recursive splitting and linear two-pointer merging in Merge Sort, derive `T(n) = 2T(n/2) + O(n) = O(n log n)`, and identify its `O(n)` auxiliary memory trade-off.',
    prerequisiteIds: ['cs-m5-5', 'cs-m5-4'],
    prerequisites: ['CS5.5 Quadratic Sorting', 'CS5.4 Recursion'],
    difficulty: 'Honors',
    standardsTag: 'CSTA 3B-AP-11 · Divide-and-Conquer & O(n log n) Merge Sort',
    buildDiscover: {
      title: 'Step Through the Secret Weapon: Linear Two-Pointer Merge',
      prompt:
        'Suppose two halves `left = [4, 12]` and `right = [7, 9]` are **already sorted**. How fast can you combine them into one sorted list? You only ever compare the **two front cards** (`left[i]` vs `right[j]`)—each comparison places 1 final item in `O(1)`! Step through `merge` below!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def merge(left, right):
    out = []
    i = 0
    j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i = i + 1
        else:
            out.append(right[j])
            j = j + 1
    while i < len(left):
        out.append(left[i])
        i = i + 1
    while j < len(right):
        out.append(right[j])
        j = j + 1
    return out

print(merge([4, 12], [7, 9]))`,
        pauseBeforeStep: 18,
        predictQuestion:
          'After picking `4` (from `left`), `7` (from `right`), and `9` (from `right`), `j` reached `len(right) == 2` so the main `while` ended! What does the cleanup loop `while i < len(left):` do next?',
        predictOptions: [
          {
            id: 'append-12',
            label: 'Appends the remaining sorted tail `12` from `left`, returning `[4, 7, 9, 12]` in linear `O(len(left) + len(right))` time!',
            isCorrect: true,
            feedback:
              'That linear two-finger merge IS the miracle! Splitting down to size-1 base cases (already sorted!) and merging back up sorts `n` items in `O(n log n)`!',
          },
          {
            id: 'drop-12',
            label: 'Stops immediately and returns `[4, 7, 9]`.',
            isCorrect: false,
            feedback:
              'Whichever half still has unmerged items left (`i < len(left)`) is already sorted and greater than everything in `out`, so the cleanup loop appends it cleanly!',
          },
        ],
        promptHint: 'Watch i and j advance monotonically left-to-right without ever backing up!',
      },
      insightCallout:
        '`O(n²)` vs `O(n log n)` at `n = 1,000,000`: `1,000,000,000,000` steps (~16 minutes) collapses to `~20,000,000` steps (**0.02 seconds**)!',
    },
    whyItWorks: {
      title: 'Recursion-Tree Accounting: `log₂ n` Levels × `n` Work per Level',
      prompt:
        '{{term:sorting-algorithm|Merge Sort}} splits an array of size `n` in half recursively until reaching base cases of length `≤ 1` (trivially sorted!), then merges pairs back up:',
      formulaReveal: {
        equation: 'T(n) = 2 T(n / 2) + Θ(n)   ⇒   (log₂ n levels) × (n work/level) = Θ(n log n)',
        caption: 'Guaranteed Θ(n log n) even on adversarial reversed inputs—at the cost of O(n) extra scratch space for `out`.',
      },
      workedExample: {
        title: 'Counting Exact Work Across the Recursion Tree for n = 8',
        problem:
          'Picture sorting `8` items with Merge Sort: trace subarray sizes at each level and sum total merge work.',
        steps: [
          {
            expression: 'Level 0: 1 merge of size 8 (8 moves)  |  Level 1: 2 merges of size 4 (2×4 = 8)  |  Level 2: 4 merges of size 2 (4×2 = 8)',
            explanation: 'Every single level of the tree touches all `8` items once (`8` units of merge work per level)!',
          },
          {
            expression: 'Number of split levels = log₂(8) = 3 levels   →   Total merge work = 8 × 3 = 24 = n log₂ n',
            explanation: 'Generalizing from `8` to any `n`: `log₂ n` levels × `n` work per level = `n log₂ n`!',
          },
        ],
        takeaway:
          'Python’s built-in `sorted()` uses **Timsort** (invented by Tim Peters in 2002), a hybrid of Merge Sort + Insertion Sort that hits `O(n log n)` worst-case AND `O(n)` best-case on real-world data!',
      },
      goDeeper: {
        title: 'Information-Theoretic Sorting Lower Bound: Why NO Comparison Sort Can Beat `Ω(n log n)`!',
        formula: '2^h ≥ n! permutations   ⇒   Worst-Case Comparisons h ≥ log₂(n!) = Θ(n log n)  (Stirling’s Formula)',
        body: 'Could a genius tomorrow invent an `O(n)` general comparison sort? **Mathematically impossible!** An array of `n` distinct items can arrive in `n!` ("n factorial") different input orders, and only ONE permutation unscrambles each one. A decision tree of `< / >` comparisons with height `h` has at most `2^h` leaves, forcing `2^h ≥ n!`. Taking `log₂` and applying Stirling’s approximation (`log₂(n!) ≈ n log₂ n − 1.44n`) proves that EVERY comparison-based sort must perform `Ω(n log n)` comparisons in the worst case—Merge Sort is asymptotically optimal! (Only non-comparison sorts like Counting/Radix Sort reach `O(n + k)` by exploiting small integer ranges.)',
        dimensionalOrEngineeringNote:
          'Merge Sort vs. Quicksort: Quicksort partitions in-place (`O(log n)` stack space, great cache locality, `O(n log n)` average) yet has `O(n²)` worst case on bad pivots; Merge Sort guarantees `O(n log n)` always AND is naturally stable (`<=`).',
      },
    },
    yourTurn: {
      title: 'Compute `n log₂ n` Recursion-Tree Work',
      prompt:
        'Using the recursion-tree formula `levels = log₂(n)` and `n` merge operations per level (`n × log₂(n)`), evaluate `n × log₂(n)` when `n = 1,024` (recall `2¹⁰ = 1,024`, so `log₂(1,024) = 10`):',
      mathInput: {
        prompt: 'Compute n × log₂(n) for n = 1024:',
        placeholder: 'e.g. 10240',
        acceptedAnswers: ['10240', '10,240'],
        hint: 'Since 2¹⁰ = 1,024, there are 10 merge levels, each doing 1,024 operations: 1,024 × 10.',
        misconceptions: [
          {
            match: '1048576',
            feedback: '1,048,576 is `n²` (Selection Sort)! Merge Sort does `1,024 × 10 = 10,240`—already **100×** less work at `n = 1,024`!',
          },
        ],
        fallbackFeedback: 'Multiply n = 1,024 by log₂(1,024) = 10 → 10,240.',
        successFeedback: '10,240 vs. 1,048,576 (`n²`)! Even at just 1,024 items, `O(n log n)` slashes work by two orders of magnitude.',
      },
    },
    applyIt: {
      title: 'Why `left[i] <= right[j]` Uses `<=` Instead of `<`',
      prompt:
        'Look closely at line 6 of `merge(left, right)`: `if left[i] <= right[j]: out.append(left[i])`. What valuable property breaks if a developer carelessly changes `<=` to strict `<`?',
      quiz: {
        prompt: 'What does `<=` preserve when `left[i]` and `right[j]` have equal sort keys?',
        allowRetry: true,
        options: [
          {
            id: 'stable',
            label: 'Sorting stability! Picking from `left` first on ties keeps equal-key records in their original left-to-right input order.',
            isCorrect: true,
            feedback:
              'Subtle and crucial! One character (`<=` vs `<`) decides whether multi-column spreadsheet/database sorts preserve secondary sort order!',
          },
          {
            id: 'crash',
            label: 'Using `<` causes an infinite loop when duplicates exist.',
            isCorrect: false,
            feedback:
              'With `<`, ties enter the `else` branch and advance `j += 1`, so the loop still terminates in `O(n)`—it just swaps the relative order of equal items!',
          },
          {
            id: 'slow',
            label: 'Using `<` degrades Merge Sort from `O(n log n)` to `O(n²)`.',
            isCorrect: false,
            feedback:
              'Time complexity stays `Θ(n log n)` either way; stability is the exact property controlled by `<=`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Space Complexity & Time–Memory Trade-Offs',
        bridgeTitle: 'Next: Time Isn’t the Only Resource — Space Complexity & RAM Trade-Offs',
        explanation:
          'Notice Merge Sort paid O(n) extra memory to win O(n log n) time—generalize how engineers trade space for speed.',
        targetLessonId: 'cs-m5-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m5-7',
    courseCode: 'CS5.7',
    unitId: 'cs-m5',
    title: 'Space Complexity & Time–Memory Trade-Offs',
    centralQuestion:
      'Why is extra memory (`O(1)` vs `O(n)`) just as critical as CPU time—and how does spending a little RAM unlock massive algorithmic speedups?',
    interactionSummary:
      'Scale `n` from `64` to `16,384` in the Time–Memory Trade-Off & Cache Lab to compare `O(n²)`/`O(1)`-space nested scans against `O(n)`/`O(n)`-space hash sets.',
    observableOutcome:
      'Analyze auxiliary space complexity (explicit allocations + call-stack frames) and evaluate engineering trade-offs between time and memory.',
    prerequisiteIds: ['cs-m5-6', 'cs-m4-6'],
    prerequisites: ['CS5.6 Merge Sort', 'CS4.6 Sets & Hashing'],
    difficulty: 'Honors',
    standardsTag: 'CSTA 3B-AP-11 · Auxiliary Space Complexity & Trade-Offs',
    buildDiscover: {
      title: 'Measure the Time–Memory Trade-Off Live',
      prompt:
        'Can you find duplicates in `n` items with **zero extra collections** (`O(1)` space)? Yes—nested loops check all pairs, taking `O(n²)` time! Or spend `O(n)` RAM on a `seen = set()` and finish in `O(n)` time! Scale `n` to `16,384` in the {{term:big-o-complexity|space-tradeoff}} lab below and compare both numbers!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'space-tradeoff',
        initialN: 512,
        promptHint: 'Click n = 16,384: ~256 KB of extra RAM buys a drop from ~134 million checks down to 16,384!',
      },
      insightCallout:
        'Auxiliary space counts ALL extra memory your algorithm allocates beyond the input itself—including temporary lists, hash tables, AND recursive call-stack frames!',
    },
    whyItWorks: {
      title: 'In-Place `O(1)` vs. Auxiliary `O(n)` & Hidden Stack Frames',
      prompt:
        'Every algorithm sits on a Pareto frontier of **Time Complexity** and **{{term:big-o-complexity|Auxiliary Space Complexity}}**:',
      formulaReveal: {
        equation: 'Auxiliary Space = Peak(Heap Allocations + Active Call-Stack Frames)',
        caption: 'In-place iterative Binary Search uses O(1) space (`low, mid, high`), whereas recursive slicing `search(xs[:mid])` accidentally wastes O(n) copy space!',
      },
      workedExample: {
        title: 'Spotting Hidden `O(n)` Allocations Inside Innocent-Looking Code',
        problem:
          'Compare auxiliary space of: (A) summing a million-item list via `total = 0; for x in xs: total += x`, vs. (B) recursive `return xs[0] + rec_sum(xs[1:])`.',
        steps: [
          {
            expression: 'Loop (A): stores only `total` and `x` → `O(1)` constant auxiliary space!',
            explanation: 'Works effortlessly whether `xs` has `10` items or `100,000,000` items.',
          },
          {
            expression: 'Slice recursion (B): `xs[1:]` allocates copies of sizes `(n−1) + (n−2) + … + 1 = O(n²)` time & space!',
            explanation: 'Passing `(xs, idx + 1)` avoids slice copying (`O(n)` stack frames), and an iterative loop drops space all the way to `O(1)`!',
          },
        ],
        takeaway:
          'On a cloud server with 64 GB RAM, spending 5 MB for an `O(n)` hash table is an easy win; on a $1 pacemaker microcontroller with 4 KB RAM, `O(1)` in-place algorithms save the day!',
      },
      goDeeper: {
        title: 'Streaming Sketching (HyperLogLog & Bloom Filters): Counting Billions in Kilobytes!',
        formula: 'Exact `set` of 10⁹ URLs ≈ 64 GB RAM     vs.     HyperLogLog ±1% Cardinality Sketch ≈ 12 KB RAM!',
        body: 'What if `n = 10,000,000,000` daily search queries is TOO huge even for `O(n)` hash-set memory? University & systems CS answers with **probabilistic sublinear-space data structures**: a **Bloom filter** tests set membership in a tiny bit-array with zero false negatives (used by Chrome and databases to skip pointless disk reads), and Philippe Flajolet’s **HyperLogLog** estimates the count of distinct items across billions of events within ~1% error using just **12 kilobytes** (`O(log log n)` space) by tracking the longest run of leading `0` bits seen in hashes!',
        dimensionalOrEngineeringNote:
          'Python slice reminder: `xs[a:b]` allocates a fresh list of length `b - a`—pass integer indices `(low, high)` instead of slicing inside hot recursive loops!',
      },
    },
    yourTurn: {
      title: 'Audit Peak Auxiliary Space',
      prompt:
        'Suppose `n = 1,000`. Algorithm 1 runs 5 sequential `for` loops using only 4 integer variables (`i, lo, hi, best`). Algorithm 2 allocates a frequency dictionary for `1,000` distinct keys (say ~`64` bytes per entry ≈ `64` KB). If `n` grows `10×` to `10,000` distinct keys, by what factor (`1×`, `10×`, `100×`) does **Algorithm 1’s** extra variable memory grow?',
      mathInput: {
        prompt: 'Factor by which O(1)-space Algorithm 1’s extra variable count multiplies when n grows 10×:',
        placeholder: 'e.g. 1',
        acceptedAnswers: ['1', '1x'],
        hint: 'Algorithm 1 STILL uses the exact same 4 integer variables (`i, lo, hi, best`) regardless of whether `n` is 1,000 or 10,000,000!',
        misconceptions: [
          {
            match: '10',
            feedback: '`10×` is how `O(n)`-space Algorithm 2’s dictionary grows! `O(1)` constant auxiliary space multiplies by `1` (zero growth!).',
          },
        ],
        fallbackFeedback: 'Constant `O(1)` space uses the same 4 variables at any `n`, so the growth factor is `1`.',
        successFeedback: 'Factor of `1` (constant `O(1)` space)! Whether `n` is a thousand or a billion, those 4 integers take the exact same bytes.',
      },
    },
    applyIt: {
      title: 'Choose the Right Algorithm for Hardware Constraints',
      prompt:
        'An embedded wearable heart-rate sensor has **only 2 KB of free RAM** and receives an array of `200` pulse intervals already in memory to sort once per minute. Which sorting choice respects both time and tight RAM?',
      quiz: {
        prompt: 'Pick the best engineering match for `n = 200` with `2 KB` free RAM:',
        allowRetry: true,
        options: [
          {
            id: 'insertion',
            label: 'In-place Insertion Sort — uses `O(1)` extra RAM (just 2 loop variables!) and `200² / 2 ≤ 20,000` ops takes microseconds.',
            isCorrect: true,
            feedback:
              'Real-world engineering judgement! At `n = 200` on tiny SRAM, `O(1)` extra memory avoids out-of-memory crashes while running in well under a millisecond.',
          },
          {
            id: 'slice-merge',
            label: 'Recursive Merge Sort allocating fresh left/right slice arrays at every level.',
            isCorrect: false,
            feedback:
              'Allocating `O(n)` extra buffers + stack frames risks exhausting the tight 2 KB SRAM budget when `n = 200` is already tiny enough for in-place sorting.',
          },
          {
            id: 'unsorted',
            label: 'Refuse to sort because sorting always requires `O(n²)` extra memory.',
            isCorrect: false,
            feedback:
              'In-place sorts (Insertion, Selection, Heapsort) require only `O(1)` extra memory!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Trees, Heaps & Graph Algorithms',
        bridgeTitle: 'Next Subtopic (CS6): Beyond Flat Lists — Trees, Priority Heaps & Shortest Graph Paths',
        explanation:
          'What happens when data is hierarchical (folders, HTML, search trees) or networked (roads, routers, social graphs)? Enter 1st-year university data structures!',
        targetLessonId: 'cs-m6-1',
      },
    ],
  }),
];
