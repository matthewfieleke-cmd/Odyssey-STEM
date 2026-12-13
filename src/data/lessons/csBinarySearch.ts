import type { Lesson } from '../../types/curriculum';

export const csBinarySearchLesson: Lesson = {
  id: 'cs-binary-search',
  subjectId: 'cs',
  unitId: 'cs-m5',
  track: 'course',
  courseCode: 'CS5.3',
  badgeLabel: 'CS5.3 · Billion-Row Search Lab',
  centralQuestion:
    'How can an algorithm locate one target inside a billion sorted entries in at most thirty comparisons—and why can no comparison search ever beat O(log n)?',
  interactionSummary:
    'Step through the low/mid/high invariant side-by-side against linear scan, switch targets (including absent keys), and prove the logarithmic bound.',
  observableOutcome:
    'Maintain the binary search invariant `[low, high]` without off-by-one or midpoint-overflow bugs and prove the `⌊log₂ n⌋ + 1` worst-case comparison bound.',
  prerequisiteIds: ['cs-c-4-2'],
  title: 'Why Binary Search Beats Brute Force at Billion-Row Scale',
  subtitle: 'How can you find one person’s name in a sorted directory of 1,000,000,000 people in at most 30 guesses?',
  durationMinutes: 7,
  difficulty: 'Intermediate',
  standardsTag: 'AP CS A & Algorithms · O(log n) Binary Search Invariants',
  prerequisites: ['CS5.2 31-Card Binary Search Discovery', 'Sorted arrays & powers of 2'],
  learningObjectives: [
    'Contrast linear scanning O(n) with logarithmic halving O(log₂ n).',
    'Maintain the binary search invariant [low, high] cleanly on present and absent keys.',
    'Explain why comparison-based search cannot beat Ω(log₂ n) in the worst case.',
  ],
  steps: [
    {
      id: 'cs-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Why Order Is a Superpower',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'When you look up "Orbit" in a thick paper dictionary, you never start reading on page 1—you flip straight toward the middle.',
        basicPrinciple:
          'Because the pages are arranged in alphabetical order—just like a {{term:sorted-array|sorted array}}—looking at one middle entry tells you immediately whether your target sits to the left or the right. That single check lets {{term:binary-search|binary search}} throw away half the remaining items in one move.',
        diagramId: 'cs',
        diagramCaption:
          'Checking the middle element of an ordered list eliminates half of the search space in a single comparison.',
      },
    },
    {
      id: 'cs-s1',
      phase: 'Interactive Exploration',
      title: 'Trace the `[low, high]` Invariant Against Linear Scan',
      prompt:
        'A {{term:sorted-array|sorted archive}} of `1,000,000,000` records takes **31.7 years** to scan linearly at 1 check/second, yet {{term:binary-search|binary search}} finishes in **≤ 30 checks**! Switch targets below—including right-edge `137` and absent `50`—and step through `low`, `mid`, and `high` to watch our {{term:invariant|loop invariant}} trap the answer.',
      insightCallout:
        'Invariant promise: If `target` exists anywhere in the array, its index ALWAYS lies inside `[low, high]`. When `low > high`, `target` is proven absent!',
      widget: {
        type: 'algorithm-trace',
        array: [4, 9, 15, 22, 31, 40, 52, 63, 71, 84, 92, 99, 108, 121, 137],
        target: 99,
        compareLinear: true,
        allowTargetChange: true,
        promptHint: 'Step through target 99, then switch to 50 (absent!) to watch low cross past high in 4 steps.',
      },
      professorNote: {
        title: 'Engineering Nuance: Joshua Bloch’s Famous Midpoint Overflow Bug',
        formula: 'Safe midpoint:   mid = low + (high − low) // 2',
        body: 'In fixed-width 32-bit languages like C, C++, and Java, writing `(low + high) / 2` overflows past `2³¹ − 1` (~2.14 billion) into a negative integer when searching large arrays! Writing `low + (high - low) / 2` computes the exact same mathematical midpoint without ever exceeding `high`.',
        dimensionalOrEngineeringNote:
          'Hardware nuance: On tiny arrays (n < 32), linear scan can match binary search on modern CPUs because sequential reads avoid branch-prediction stalls.',
      },
    },
    {
      id: 'cs-s2',
      phase: 'Formalize & Connect',
      title: 'Logarithms Are Repeated Halving',
      prompt:
        'Each comparison shrinks the remaining window `high − low + 1` to at most half its previous size. Counting how many halvings collapse `n` items down to `0` defines the base-2 {{term:logarithm|logarithm}}:',
      formulaReveal: {
        equation: 'Worst-Case Comparisons = ⌊log₂(n)⌋ + 1   →   O(log n)',
        caption: 'Because 2³⁰ ≈ 1.07 billion, at most 30 midpoint checks conquer one billion sorted records.',
      },
      workedExample: {
        title: 'Proving Termination & Absent-Key Correctness for n = 15',
        problem:
          'Trace the loop invariant `I(low, high)` while searching for `50` (absent) in the 15-element sorted array `[4, 9, 15, 22, 31, 40, 52, 63, 71, 84, 92, 99, 108, 121, 137]`.',
        steps: [
          {
            expression: '[0, 14] → mid = 7 (A[7] = 63 > 50)  ⇒  high = mid − 1 = 6  (window shrinks 15 → 7)',
            explanation: 'Because A is sorted and 50 < 63, indices 7..14 are all > 50; invariant holds on [0, 6].',
          },
          {
            expression: '[0, 6] → mid = 3 (22 < 50) ⇒ [4, 6] → mid = 5 (40 < 50) ⇒ [6, 6] → mid = 6 (52 > 50)',
            explanation: 'Writing `low = mid + 1` and `high = mid − 1` strictly decreases window size at every step.',
          },
          {
            expression: 'high becomes 5 < low = 6  ⇒  empty window [6, 5]  ⇒  return −1 in 4 = ⌊log₂ 15⌋ + 1 checks',
            explanation: 'Since `target` could ONLY live inside `[low, high]` and `[6, 5]` is empty, `50` cannot exist anywhere in `A`!',
          },
        ],
        takeaway:
          'Writing `low = mid` instead of `low = mid + 1` risks an infinite loop on 1–2 element windows; excluding `mid` after checking `A[mid] != target` guarantees termination!',
      },
      professorNote: {
        title: 'Decision-Tree Lower Bound & Why No Comparison Search Beats Ω(log₂ n)',
        formula: '2^h ≥ n + 1 outcomes   ⇒   Worst-Case Height h ≥ ⌈log₂(n + 1)⌉',
        body: 'Model any comparison-based search algorithm as a binary decision tree where each internal node asks `< / >` and each leaf returns one of the `n + 1` possible answers (indices `0..n−1` or `"absent"`). A binary tree of height `h` has at most `2^h` leaves, so distinguishing `n + 1` outcomes forces `2^h ≥ n + 1`, meaning `h ≥ ⌈log₂(n + 1)⌉`—proving binary search is information-theoretically optimal!',
        dimensionalOrEngineeringNote:
          'Model assumption: O(log n) requires O(1) random access (contiguous arrays). On a singly linked list, walking to `mid` takes O(n) steps, degrading binary search to O(n)!',
      },
    },
    {
      id: 'cs-s3',
      phase: 'Your Turn',
      title: 'Doubling a Million-Item Sorted Archive',
      prompt:
        'Suppose binary search takes at most **20 comparisons** in the worst case on a sorted archive of `1,000,000` records. Next year the archive **doubles** to `2,000,000` sorted records. How many worst-case comparisons does binary search need now?',
      mathInput: {
        prompt: 'Enter worst-case comparisons for 2,000,000 sorted items (given 20 for 1,000,000):',
        placeholder: 'e.g. 21',
        acceptedAnswers: ['21'],
        hint: 'What happens on the VERY FIRST midpoint comparison on 2,000,000 items? Half of 2,000,000 is 1,000,000!',
        misconceptions: [
          {
            match: '40',
            feedback: '40 is linear scaling (doubling input doubles work)! Binary search cuts 2,000,000 in half on step #1, leaving the 20-step 1,000,000-item problem (`1 + 20 = 21`)!',
          },
        ],
        fallbackFeedback: '1 midpoint split cuts 2,000,000 down to 1,000,000 (which takes 20 steps): 1 + 20 = 21 comparisons.',
        successFeedback: 'Brilliant—just `21` comparisons! Doubling input size adds `+1` step (`log₂(2n) = 1 + log₂ n`).',
      },
    },
    {
      id: 'cs-s4',
      phase: 'Mastery Challenge',
      title: 'Binary Search on the Answer (Monotonic Predicates)',
      prompt:
        'Binary search works on **more** than just stored arrays! Suppose a factory tests integer conveyor speeds `s` from `1` to `1,000`: any speed below the minimum safe threshold fails (`False`), and every speed at or above it succeeds (`True`), forming `[F, F, …, F, T, T, …, T]`. How fast can we find the exact first `True` speed?',
      quiz: {
        prompt: 'Why can binary search find the minimum valid speed in ~10 tests instead of 1,000?',
        allowRetry: true,
        options: [
          {
            id: 'mono',
            label: 'Because `[F, …, F, T, …, T]` is monotonic: testing `mid` immediately rules out everything ≤ `mid` (if `False`) or everything > `mid` (if `True`)!',
            isCorrect: true,
            feedback:
              '1st-year university unlock ("Binary Search on the Answer")! Anytime a yes/no test transitions once from False to True, binary search finds the exact threshold in O(log R) tests!',
          },
          {
            id: 'unsorted',
            label: 'It cannot—binary search only works on arrays of integers stored in RAM.',
            isCorrect: false,
            feedback:
              'You never even have to allocate the array! Evaluating `can_finish(mid)` on the fly behaves identically to indexing a virtual sorted `[0, 0, …, 1, 1]` array.',
          },
          {
            id: '500',
            label: 'It takes 500 tests because booleans only have two values.',
            isCorrect: false,
            feedback:
              '`⌈log₂(1000)⌉ = 10` halvings narrow `[1, 1000]` down to a single exact integer threshold in 10 checks!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'cs',
      targetConcept: 'Recursion & the Call Stack',
      bridgeTitle: 'Next: Solving Self-Similar Problems with Recursion',
      explanation:
        'Express binary search and divide-and-conquer algorithms cleanly using base cases and recursive call frames.',
      targetLessonId: 'cs-m5-4',
    },
    {
      targetSubjectId: 'math',
      targetConcept: 'Logarithms & Bisection Method',
      bridgeTitle: 'Mathematics: Continuous Root Finding via Bisection',
      explanation:
        'Calculus applies this exact halving invariant (Intermediate Value Theorem) to trap continuous roots f(x) = 0.',
      targetLessonId: 'math-derivative',
    },
  ],
};
