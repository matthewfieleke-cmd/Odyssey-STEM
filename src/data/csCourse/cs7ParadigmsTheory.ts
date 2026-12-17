import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS7: Algorithm Paradigms & Theory of Computation (7 lessons: cs-m7-1 .. cs-m7-7)
 * Level: 1st-Year University CS — greedy choice vs. dynamic programming, memoization,
 * bottom-up DP tables, backtracking & pruning, finite state machines, P vs. NP, and Turing & Halting.
 */
export const CS7_PARADIGMS_THEORY_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m7-1',
    courseCode: 'CS7.1',
    unitId: 'cs-m7',
    title: 'Greedy Algorithms: When Local Best Wins — and When It Fails',
    centralQuestion:
      'When does grabbing the biggest immediate gain at every step guarantee a globally optimal answer—and how can a tiny change in rules make a greedy algorithm fail?',
    interactionSummary:
      'Test coin system `[1, 3, 4]` at amount `6` (`4 + 1 + 1` vs. optimal `3 + 3`) against US `[1, 5, 10, 25]` in the Greedy vs. DP Explorer.',
    observableOutcome:
      'Define the Greedy-Choice Property, construct a counterexample where greedy coin change fails (`[1, 3, 4]` for `6`), and explain why exchange arguments prove when greedy algorithms succeed.',
    prerequisiteIds: ['cs-m6-7'],
    prerequisites: ['CS6.7 Dijkstra’s Shortest Path'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Greedy Algorithms & Exchange Proofs',
    buildDiscover: {
      title: 'Catch a Greedy Algorithm Falling Into a Local Trap',
      prompt:
        'A **{{term:dynamic-programming|greedy algorithm}}** makes the locally best-looking choice right now and **never looks back**. Cashiers make US change (`25¢, 10¢, 5¢, 1¢`) greedily every day and always get the fewest coins! Now switch to coin system **`[1, 3, 4]`** at **Target = `6`** below—watch greedy grab `4` first and get trapped with `4 + 1 + 1` (`3` coins) while optimal uses `3 + 3` (`2` coins)!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'greedy-coins',
        initialN: 6,
        promptHint: 'Compare [1, 3, 4] at Target = 6 (Greedy = 3 coins vs Optimal DP = 2 coins), then switch to US [1, 5, 10, 25]!',
      },
      insightCallout:
        'Fast and tempting ≠ correct! A greedy strategy is only safe when you can PROVE no early greedy pick blocks a better global combination.',
    },
    whyItWorks: {
      title: 'The Greedy-Choice Property & Interval Scheduling',
      prompt:
        'Two ingredients must hold simultaneously for a {{term:dynamic-programming|greedy}} algorithm to guarantee global optimality:',
      formulaReveal: {
        equation: 'Greedy Optimal   ⇔   Greedy-Choice Property (Safe First Move)  +  Optimal Substructure',
        caption: 'Exchange Argument: prove that ANY optimal solution can swap its first step for the greedy choice without making the total result worse.',
      },
      workedExample: {
        title: 'Scheduling Maximum Non-Overlapping Classes in One Lecture Hall',
        problem:
          'Three talks request Room 101: Talk A `[9:00–12:00]`, Talk B `[9:30–10:30]`, Talk C `[10:30–11:30]`. Compare "earliest start time" vs. "earliest finish time".',
        steps: [
          {
            expression: 'Earliest Start (`[9:00–12:00]`): blocks the room for 3 hours → schedules only `1` talk (SUBOPTIMAL!).',
            explanation: 'Starting earliest can hog the resource across multiple shorter talks.',
          },
          {
            expression: 'Earliest Finish (`[9:30–10:30]`, then `[10:30–11:30]`): frees the room soonest → schedules `2` talks (PROVABLY OPTIMAL in `O(n log n)`)!',
            explanation: 'Exchange proof: if any optimal schedule picks a talk finishing at `11:00` first, swapping it for Talk B (`10:30` finish) leaves MORE room for every remaining talk!',
          },
        ],
        takeaway:
          'Dijkstra’s shortest path (non-negative weights), Huffman lossless compression, Kruskal/Prim minimum spanning trees, and earliest-finish scheduling are provably greedy winners!',
      },
      goDeeper: {
        title: 'David Huffman’s 1952 Term Paper: Beating His MIT Professor With a Greedy Tree',
        formula: 'Merge Two Lowest-Frequency Symbols Repeatedly  →  Minimum-Bit Prefix-Free Code (ZIP / JPEG / MP3)',
        body: 'In 1951, MIT information-theory pioneer Robert Fano gave his students a choice: sit for the final exam, or solve an open research problem—finding the most bit-efficient prefix-free binary code for symbol frequencies (where no codeword is a prefix of another, like Morse code without pauses). Top-down splitting kept hitting suboptimal traps (just like `[1, 3, 4]` coins!). Graduate student **David Huffman** was days from giving up when he flipped the problem **bottom-up**: greedily pair the two *least* frequent symbols into a mini-tree and repeat using a min-heap (`CS6.3`) in `O(n log n)` time. An exchange argument proved Huffman’s greedy code beats Fano’s own algorithm on every distribution!',
        dimensionalOrEngineeringNote:
          'Engineering rule of thumb: Test candidate greedy heuristics against small adversarial counterexamples first; if one breaks it, reach for Dynamic Programming (`CS7.2–CS7.3`)!',
      },
    },
    yourTurn: {
      title: 'Test Another Greedy Coin Trap (`[1, 7, 10]` at Target `14`)',
      prompt:
        'A vending machine stocks coins of values **`1¢, 7¢, and 10¢`**, and must dispense **`14¢`** in change. A greedy dispenser grabs `10¢` first, leaving `4¢` (`10 + 1 + 1 + 1 + 1 = 5` coins!). What is the **true minimum number of coins** needed to make `14¢`?',
      mathInput: {
        prompt: 'Minimum number of coins from {1, 7, 10} that sum to 14:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        hint: 'Look at the middle coin `7¢`: `7 + 7 = 14`!',
        misconceptions: [
          {
            match: '5',
            feedback: '`5` coins (`10 + 1 + 1 + 1 + 1`) is the sub-optimal GREEDY trap! Skipping `10¢` lets you use `7¢ + 7¢` (`2` coins).',
          },
        ],
        fallbackFeedback: 'Two `7¢` coins (`7 + 7 = 14`) make `14¢` in just `2` coins.',
        successFeedback: 'Just `2` coins (`7 + 7`) vs. greedy’s `5` coins! One clean counterexample disproves greedy optimality immediately.',
      },
    },
    applyIt: {
      title: 'Pick the Provably Optimal Greedy Rule',
      prompt:
        'An ambulance dispatcher wants a single rescue helicopter to complete the **maximum count** of non-overlapping supply drops today from a list of `(start_time, end_time)` requests. Which greedy sorting rule is guaranteed optimal?',
      quiz: {
        prompt: 'Select the greedy rule backed by a valid exchange argument:',
        allowRetry: true,
        options: [
          {
            id: 'shortest',
            label: 'Always pick the shortest-duration request `(end - start)` first.',
            isCorrect: false,
            feedback:
              'Counterexample: a short `[9:50–10:10]` request straddling `[9:00–10:00]` and `[10:00–11:00]` blocks BOTH and completes `1` instead of `2`!',
          },
          {
            id: 'finish',
            label: 'Sort by earliest `end_time` and greedily accept each request whose `start_time >= last_end_time` — freeing the helicopter as early as possible!',
            isCorrect: true,
            feedback:
              'Spot on! Finishing earliest maximizes remaining calendar time for all subsequent missions—a classic `O(n log n)` greedy theorem.',
          },
          {
            id: 'start',
            label: 'Always pick the earliest `start_time` first.',
            isCorrect: false,
            feedback:
              'An `[8:00–18:00]` all-day flight starts earliest and blocks 10 shorter flights!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Overlapping Subproblems & Memoization',
        bridgeTitle: 'Next: When Greedy Fails — Memoizing Overlapping Subproblems!',
        explanation:
          'When you must explore multiple choices yet keep bumping into the SAME subproblems over and over, caching turns O(2ⁿ) into O(n)!',
        targetLessonId: 'cs-m7-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-2',
    courseCode: 'CS7.2',
    unitId: 'cs-m7',
    title: 'Overlapping Subproblems & Memoization: Taming Exponential Trees',
    centralQuestion:
      'Why does naive recursive `fib(30)` make 2,692,537 function calls when there are only 31 distinct inputs—and how does a 3-line dictionary cache collapse `O(2ⁿ)` to `O(n)`?',
    interactionSummary:
      'Step `n` up to `30` and `35` in the Memoization Lab to watch naive recursive calls explode into millions while memoized lookup stays `2n − 1`.',
    observableOutcome:
      'Identify overlapping subproblems in recursion trees, add top-down dictionary memoization (`memo = {}`), and explain why time drops from exponential `O(φⁿ)` to linear `O(n)`.',
    prerequisiteIds: ['cs-m7-1', 'cs-m5-4', 'cs-m4-7'],
    prerequisites: ['CS7.1 Greedy Algorithms', 'CS5.4 Recursion', 'CS4.7 Dictionaries'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Overlapping Subproblems & Top-Down Memoization',
    buildDiscover: {
      title: 'Watch `O(2ⁿ)` Recursive Duplication Collapse Into `O(n)` Lookups',
      prompt:
        'In Merge Sort (`CS5.6`), splitting `[0..7]` into `[0..3]` and `[4..7]` creates **disjoint** halves that never overlap. In naive `fib(n) = fib(n−1) + fib(n−2)`, `fib(n−1)` ALSO calls `fib(n−2)`, recomputing identical subtrees thousands of times! Select **`n` from `6` up to `30` (and `35`)** below to compare naive calls against **{{term:dynamic-programming|memoized}}** calls!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'dp-memo',
        initialN: 20,
        promptHint: 'Click fib(30): Naive makes 2,692,537 calls while Memoized makes just 59 calls (45,636× speedup)!',
      },
      insightCallout:
        'Memoization = Recursion + `dict` Cache (`CS4.7`): compute each unique subproblem ONCE, then answer every repeat visit in `O(1)`!',
    },
    whyItWorks: {
      title: 'Counting Unique States × Work Per State',
      prompt:
        'Top-down **{{term:dynamic-programming|memoization}}** adds just 3 lines to any pure recursive function (`if n in memo: return memo[n]` and `memo[n] = ans`) and obeys a clean universal runtime formula:',
      formulaReveal: {
        equation: 'Memoized Runtime  =  (# of Unique Subproblem States)  ×  (Non-Recursive Work per State)',
        caption: 'For fib(n): (n + 1 unique inputs 0..n) × O(1) addition = Θ(n) time and Θ(n) cache space (down from O(1.618ⁿ)!).',
      },
      workedExample: {
        title: 'Tracing How `memo` Prunes the `fib(5)` Call Tree',
        problem:
          'Compare naive `fib(5)` (`15` calls) against `fib_memo(5, {})`. Which duplicate subtree gets short-circuited instantly?',
        steps: [
          {
            expression: 'Left dive computes `fib(2)=1`, `fib(3)=2`, `fib(4)=3` and stores `{2: 1, 3: 2, 4: 3}` in `memo`.',
            explanation: 'Going down the left spine computes each value once from base cases `0` and `1`.',
          },
          {
            expression: 'Right branch of root asks for `fib(3)` → `3 in memo` is `True` → returns `2` in `O(1)` WITHOUT expanding `fib(2)` or `fib(1)`!',
            explanation: 'Every right branch hits an already-solved key in `memo`, collapsing a bushy `2ⁿ` binary tree into a thin `O(n)` caterpillar!',
          },
        ],
        takeaway:
          'Divide-and-Conquer solves **independent** subproblems (`Merge Sort`); Dynamic Programming / Memoization solves **overlapping** subproblems (`fib`, shortest paths on DAGs, DNA alignment, LLM KV-cache)!',
      },
      goDeeper: {
        title: 'Why Can Only PURE Functions Be Memoized Safely? (And Python’s `@functools.cache`)',
        formula: 'Pure Function: Same Inputs ⇒ Identical Output (Zero Side Effects)  →  Safe to Cache Forever',
        body: 'Notice a deep link back to `CS3.5`–`CS3.6` (pure functions & scope): memoization ONLY works when a function’s return value depends **exclusively on its arguments**! If `price_seat(row)` secretly reads the current clock or mutates a global list, returning a cached Tuesday answer on Saturday causes a silent bug. When a function IS pure and its arguments are immutable (`int`, `str`, `tuple`), Python’s standard library turns exponential recursion into polynomial DP with a single one-word decorator: `@cache`!',
        dimensionalOrEngineeringNote:
          'Modern AI connection: Every Transformer LLM uses **KV-caching** (memoizing past token attention keys/values) so generating `N` words scales quadratically instead of cubically!',
      },
    },
    yourTurn: {
      title: 'Count Unique Cached Subproblems',
      prompt:
        'Suppose `ways(step)` counts ways to climb a `50`-stair staircase taking `1`, `2`, or `3` steps at a time (`ways(k) = ways(k-1) + ways(k-2) + ways(k-3)` with base cases `0, 1, 2`). Naive recursion makes **trillions** of calls. With `memo = {}`, how many **unique keys** `0, 1, 2, …, 50` will ever be stored in `memo`?',
      mathInput: {
        prompt: 'Exact count of unique integer keys from 0 through 50 inclusive:',
        placeholder: 'e.g. 51',
        acceptedAnswers: ['51'],
        hint: 'Count integers inclusively from `0` to `50`: `50 - 0 + 1 = 51` states!',
        misconceptions: [
          {
            match: '50',
            feedback: 'Watch the `0` base case! Counting `0, 1, 2, …, 50` inclusively gives `50 - 0 + 1 = 51` distinct keys.',
          },
        ],
        fallbackFeedback: 'Integers `0` through `50` inclusive give `50 - 0 + 1 = 51` unique subproblem states.',
        successFeedback: 'Just `51` dictionary entries! Computing two additions for each of `51` states finishes in microseconds instead of centuries.',
      },
    },
    applyIt: {
      title: 'Divide-and-Conquer vs. Memoization',
      prompt:
        'A classmate asks: *"Memoization sped up `fib(n)` by 45,000×—let’s add a `memo` dictionary to Merge Sort (`CS5.6`) so it runs in `O(n)` instead of `O(n log n)`!"* Will memoizing Merge Sort speed it up?',
      quiz: {
        prompt: 'Analyze whether Merge Sort has overlapping subproblems:',
        allowRetry: true,
        options: [
          {
            id: 'yes',
            label: 'Yes — caching halves reduces Merge Sort from `O(n log n)` to `O(n)`.',
            isCorrect: false,
            feedback:
              'Left slice `[0..mid)` and right slice `[mid..n)` never visit the same subarray index range twice, so cache hit rate is `0%`!',
          },
          {
            id: 'no',
            label: 'No! Merge Sort splits into completely DISJOINT left and right subarrays (zero overlap), so `memo` gets zero cache hits and only wastes RAM.',
            isCorrect: true,
            feedback:
              'Bullseye! Memoization shines strictly when recursive branches re-ask the EXACT SAME subproblem repeatedly.',
          },
          {
            id: 'crash',
            label: 'Memoization only works on single-argument functions.',
            isCorrect: false,
            feedback:
              'Multi-argument functions memoize cleanly using tuple keys like `(i, remaining_capacity)`—the real reason is zero subproblem overlap!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Bottom-Up Dynamic Programming Tables',
        bridgeTitle: 'Next: Flipping Recursion Upside-Down Into Bottom-Up DP Tables!',
        explanation:
          'Eliminate call-stack overhead altogether—and defeat the `[1, 3, 4]` greedy coin trap for good—with iterative Dynamic Programming.',
        targetLessonId: 'cs-m7-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-3',
    courseCode: 'CS7.3',
    unitId: 'cs-m7',
    title: 'Bottom-Up Dynamic Programming: Filling Subproblem Tables',
    centralQuestion:
      'How do we solve `[1, 3, 4]` minimum coin change and optimization problems iteratively from smallest to largest—with zero recursion stack overhead?',
    interactionSummary:
      'Implement iterative bottom-up `min_coins(coins, target)` in Python and pass the `[1, 3, 4]` amount-6 counterexample that broke Greedy.',
    observableOutcome:
      'Formulate Bellman’s recurrence relation, order states from base cases upward in a bottom-up `dp` array, and analyze `O(target · |coins|)` time and space.',
    prerequisiteIds: ['cs-m7-2'],
    prerequisites: ['CS7.2 Memoization'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Bottom-Up Dynamic Programming & Bellman Optimality',
    buildDiscover: {
      title: 'Code Bottom-Up `min_coins` to Defeat the `[1, 3, 4]` Trap',
      prompt:
        '**Bottom-up {{term:dynamic-programming|Dynamic Programming (DP)}}** solves smallest subproblems *first* (`dp[0] = 0`, then `dp[1]`, `dp[2]`, …, `dp[target]`) in a plain `for` loop—so every smaller value `dp[amt - c]` is **already sitting ready in the table**! Complete the inner transition below and watch `min_coins([1, 3, 4], 6)` return **`2`** (`3 + 3`)!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def min_coins(coins, target):
    dp = [target + 1] * (target + 1)
    dp[0] = 0
    for amt in range(1, target + 1):
        for c in coins:
            if c <= amt:
                # Update dp[amt] if 1 + dp[amt - c] is smaller!
                pass
    return dp[target]`,
        editorHint:
          'Replace `pass` with:\n                candidate = 1 + dp[amt - c]\n                if candidate < dp[amt]:\n                    dp[amt] = candidate',
        functionTest: {
          fnName: 'min_coins',
          cases: [
            { label: 'Greedy-trap [1, 3, 4] for 6 → 2 (3 + 3)', args: [[1, 3, 4], 6], expected: 2 },
            { label: '[1, 7, 10] for 14 → 2 (7 + 7)', args: [[1, 7, 10], 14], expected: 2 },
            { label: 'US coins [1, 5, 10, 25] for 30 → 2 (25 + 5)', args: [[1, 5, 10, 25], 30], expected: 2 },
            { label: 'Base case target 0 → 0 coins', args: [[1, 3, 4], 0], expected: 0 },
          ],
        },
        promptHint: 'Check all candidate last coins c <= amt and keep the minimum 1 + dp[amt - c]!',
      },
      insightCallout:
        'Look at why DP beats Greedy on `amt = 6`: instead of locking in `c = 4` (`1 + dp[2] = 3`), DP compares `c = 1, 3, 4` and discovers `1 + dp[3] = 1 + 1 = 2`!',
    },
    whyItWorks: {
      title: 'Bellman’s Recurrence & Topological Subproblem Order',
      prompt:
        'Every bottom-up {{term:dynamic-programming|DP}} design answers four crisp engineering questions—**State** (`what is dp[x]?`), **Base Case** (`dp[0]`), **Transition Equation**, and **Evaluation Order** (dependencies before dependents):',
      formulaReveal: {
        equation: 'dp[0] = 0,     dp[amt]  =  min_{c ∈ coins, c ≤ amt} ( 1 + dp[amt − c] )     [Time: O(target · |coins|)]',
        caption: 'Because amt − c < amt for every positive coin c, computing amt = 1, 2, …, target guarantees dp[amt − c] is 100% finished first!',
      },
      workedExample: {
        title: 'Hand-Filling `dp[0..6]` for Coins `[1, 3, 4]`',
        problem:
          'Trace every cell of `dp[0..6]` using `dp[amt] = min(1 + dp[amt - c])` for `coins = [1, 3, 4]`.',
        steps: [
          {
            expression: '`dp[0] = 0`, `dp[1] = 1 + dp[0] = 1`, `dp[2] = 1 + dp[1] = 2`, `dp[3] = min(1+dp[2], 1+dp[0]) = 1`, `dp[4] = 1`',
            explanation: 'Exact coin values `1, 3, 4` each land `1` coin in the table (`1 + dp[0]`).',
          },
          {
            expression: '`dp[5] = min(1+dp[4], 1+dp[2], 1+dp[1]) = 2` (`4+1`),  `dp[6] = min(1+dp[5]=3, 1+dp[3]=2, 1+dp[2]=3) = 2` (`3+3`)!',
            explanation: 'At `amt = 6`, `c = 4` gives `1 + dp[2] = 3` (greedy’s mistake), while `c = 3` gives `1 + dp[3] = 2`!',
          },
        ],
        takeaway:
          'Spellcheck edit distance (Levenshtein), DNA sequence alignment (Needleman–Wunsch), 0/1 Knapsack, and speech recognition (Viterbi) all fill 1D or 2D bottom-up DP tables!',
      },
      goDeeper: {
        title: 'Why Richard Bellman Invented the Name "Dynamic Programming" & Rolling-Space Compression',
        formula: 'When dp[i] Only Reads dp[i−1] and dp[i−2]   ⇒   Shrink O(n) Table Space Down to O(1) Two Variables!',
        body: 'Mathematician **Richard Bellman** coined *Dynamic Programming* at RAND in the 1950s ("programming" in the old military-logistics sense of *optimal multi-stage planning*, like linear programming). Bottom-up tabulation unlocks two major engineering wins over top-down memoization: **(1)** zero function-call or `RecursionError` stack limits even at `n = 1,000,000`, and **(2)** **rolling space optimization**—whenever `dp[i]` only depends on the previous row or previous two states (as in Fibonacci or Climbing Stairs), you can overwrite just two variables (`prev2, prev1 = prev1, prev1 + prev2`) in **`O(1)` extra RAM**!',
        dimensionalOrEngineeringNote:
          'DAG connection (`CS6.6`): Every DP table is secretly a **Directed Acyclic Graph** of subproblems evaluated in **topological order**!',
      },
    },
    yourTurn: {
      title: 'Evaluate a DP Transition Cell by Hand',
      prompt:
        'Using `coins = [1, 3, 4]`, we just filled `dp = [0, 1, 2, 1, 1, 2, 2]` for amounts `0..6`. Now compute **`dp[7]`** using `min(1 + dp[7 - 1], 1 + dp[7 - 3], 1 + dp[7 - 4])`:',
      mathInput: {
        prompt: 'Enter the exact value of dp[7] for coins [1, 3, 4]:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        hint: 'Check all three coins: `1 + dp[6] = 3`, `1 + dp[4] = 1 + 1 = 2`, `1 + dp[3] = 1 + 1 = 2` (`4 + 3 = 7`)!',
        misconceptions: [
          {
            match: '3',
            feedback: '`3` comes from `1 + dp[6]` (`1¢` coin); check `c = 4` (`1 + dp[3] = 2`) and `c = 3` (`1 + dp[4] = 2`)—`4 + 3` makes `7` in `2` coins!',
          },
        ],
        fallbackFeedback: 'Evaluate min(1 + dp[6]=3, 1 + dp[4]=2, 1 + dp[3]=2) = 2 coins (3 + 4 = 7).',
        successFeedback: 'Exactly `2` coins (`3 + 4 = 7`)! Notice how computing `dp[7]` took just 3 table lookups in `O(1)` work.',
      },
    },
    applyIt: {
      title: 'Top-Down Memoization vs. Bottom-Up Tabulation at `n = 50,000`',
      prompt:
        'In Python (where default maximum call-stack depth is `1,000` frames), you need to compute `dp[50_000]` where each state `i` depends on `i - 1`. What happens if you call recursive top-down `solve(50_000)` vs. iterative bottom-up `for i in range(1, 50_001):`?',
      quiz: {
        prompt: 'Compare deep top-down recursion against iterative bottom-up tabulation in Python:',
        allowRetry: true,
        options: [
          {
            id: 'top-crashes',
            label: 'Top-down `solve(50_000)` overflows Python’s ~1,000-frame call stack (`RecursionError`), whereas iterative bottom-up runs in a flat loop using zero call frames!',
            isCorrect: true,
            feedback:
              'Spot on! In production Python, Java, and C++, iterative bottom-up DP avoids call-stack exhaustion on deep linear chains.',
          },
          {
            id: 'same',
            label: 'Adding `@cache` disables the call stack so `solve(50_000)` uses zero stack frames.',
            isCorrect: false,
            feedback:
              'On the first cold call `solve(50_000) → solve(49_999) → …`, all uncached frames still stack up simultaneously and hit `RecursionError`!',
          },
          {
            id: 'bottom-slow',
            label: 'Bottom-up tabulation takes `O(2ⁿ)` time while top-down takes `O(n)`.',
            isCorrect: false,
            feedback:
              'Both visit each unique state once (`O(n)`), and bottom-up usually has a smaller constant factor because array indexing beats hash lookups and function calls!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Backtracking & Pruning',
        bridgeTitle: 'Next: Constraint Puzzles & Pruning Dead Branches Early (Backtracking)!',
        explanation:
          'How do Sudoku solvers, N-Queens, and chess engines search combinatorial trees without testing quadrillions of dead ends?',
        targetLessonId: 'cs-m7-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-4',
    courseCode: 'CS7.4',
    unitId: 'cs-m7',
    title: 'Backtracking & Pruning: Constraint Search Without Brute Force',
    centralQuestion:
      'How does a Sudoku or constraint solver explore combinatorial choices systematically while chopping off impossible subtrees before ever generating them?',
    interactionSummary:
      'Step through a recursive Subset-Sum solver with and without early pruning (`if cur_sum > target: return`) and count saved calls.',
    observableOutcome:
      'Trace the Choose → Explore → Unchoose backtracking template and quantify how early constraint pruning shrinks exponential search trees in practice.',
    prerequisiteIds: ['cs-m7-3', 'cs-m6-6'],
    prerequisites: ['CS7.3 Dynamic Programming', 'CS6.6 Depth-First Search'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Backtracking Search & Constraint Pruning',
    buildDiscover: {
      title: 'Watch Early Pruning Chop Off Impossible Branches Live',
      prompt:
        '**Backtracking** is {{term:bfs-dfs|Depth-First Search}} over an *implicit tree of choices*—and **pruning** cuts off an entire branch the instant a partial choice violates a constraint! Below, we check whether positive weights `[6, 7, 8, 2]` have a subset summing to `target = 8`. Step through and predict how many recursive calls **`if cur > target: return False`** saves!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `weights = [6, 7, 8, 2]
calls = [0]

def can_pack(idx, cur, target):
    calls[0] = calls[0] + 1
    if cur == target:
        return True
    if cur > target or idx == len(weights):
        return False
    if can_pack(idx + 1, cur + weights[idx], target):
        return True
    return can_pack(idx + 1, cur, target)

ans = can_pack(0, 0, 8)
print(ans, calls[0])`,
        pauseBeforeStep: 14,
        predictQuestion:
          'After picking `6` and then trying `+ 7` (`cur = 13 > 8`), line 8 sees `cur > target`! What does returning `False` immediately avoid?',
        predictOptions: [
          {
            id: 'continue',
            label: 'It still tests adding `8` and `2` on top of `13` just in case.',
            isCorrect: false,
            feedback:
              'Since all remaining weights (`8, 2`) are positive, adding more to `13` can NEVER shrink `cur` back down to `8`!',
          },
          {
            id: 'prune',
            label: 'It prunes the ENTIRE subtree below `cur = 13` (skipping `+8` and `+2` extensions) and backtracks to `cur = 6`, soon finding `6 + 2 == 8`!',
            isCorrect: true,
            feedback:
              'Exact pruning insight! Chopping a dead branch at depth `d` eliminates all `2^(n - d)` leaves underneath it in a single check!',
          },
        ],
        promptHint: 'Follow cur = 0 → 6 → 13 (PRUNED!) → 6 + 8 = 14 (PRUNED!) → 6 + 2 = 8 (FOUND True in just 6 calls out of 31)!',
      },
      insightCallout:
        'Pruning at the top of a tree is exponentially powerful: rejecting an invalid move at depth `2` of a depth-`30` tree skips **`2²⁸ = 268,435,456`** doomed leaves at once!',
    },
    whyItWorks: {
      title: 'The `Choose → Explore → Unchoose` Template',
      prompt:
        'When building boards or paths in-place (like Sudoku, N-Queens, or maze routes), {{term:recursion|backtracking}} reuses **one mutable state** cleanly via a symmetric 3-step dance:',
      formulaReveal: {
        equation: 'for choice in valid_choices(state):   apply(choice)  →  backtrack(next)  →  undo(choice)',
        caption: 'Undoing the choice on return restores state byte-for-byte so the next sibling branch starts with a clean board!',
      },
      workedExample: {
        title: 'Why 8-Queens Tests ~2,000 Nodes Instead of `64⁸` (`281 Trillion`)',
        problem:
          'Place 8 chess queens on an `8 × 8` board so no two share a row, column, or diagonal. Compare blind brute force vs. pruned backtracking.',
        steps: [
          {
            expression: 'Blind brute force (`8` queens anywhere on `64` squares): `C(64, 8) = 4,426,165,368` boards; `1` per row (`8⁸`) = `16,777,216` boards.',
            explanation: 'Generating complete 8-queen boards first wastes millions of tests where Row 0 and Row 1 already attack each other!',
          },
          {
            expression: 'Pruned Backtracking (check column/diagonal BEFORE placing Row `r`): visits only **`2,057`** valid partial states (`8,000×` fewer)!',
            explanation: 'If Row 1 Queen clashes with Row 0 Queen, all `8⁶ = 262,144` completions underneath that pair are pruned instantly!',
          },
        ],
        takeaway:
          'Sudoku solvers, crossword generators, circuit routers, SAT solvers, and game-tree Alpha–Beta pruning all rely on backtracking + aggressive early pruning!',
      },
      goDeeper: {
        title: 'Fail-First Heuristics & Modern CDCL SAT Solvers: Solving Million-Variable Chip Verification',
        formula: 'Most-Constrained Variable First ("Minimum Remaining Values")  →  Triggers Pruning Near the Root!',
        body: 'In what order should a Sudoku solver fill empty squares? Humans know instinctively: **never start on a wide-open square with 9 possibilities—pick the square that only has 1 or 2 legal digits left!** In AI and constraint satisfaction, this **Fail-First (Minimum Remaining Values)** heuristic keeps the branching factor near `1` high up in the tree where every pruned branch kills the largest possible subtree. Modern industrial **SAT solvers** (used by Intel, AMD, and Linux package resolvers) supercharge backtracking with *Conflict-Driven Clause Learning (CDCL)*—learning a new logical rule from each dead end so the solver never repeats a similar mistake anywhere else in the tree!',
        dimensionalOrEngineeringNote:
          'Important honesty check: Pruning makes typical instances dramatically faster, yet on adversarial worst-case inputs, general constraint search can still take exponential time (`CS7.6`)!',
      },
    },
    yourTurn: {
      title: 'Quantify Subtree Savings From One Pruned Node',
      prompt:
        'A binary choice tree (`include` vs. `exclude`) has `10` remaining items below your current node (so exploring the full subtree below has `2¹⁰` leaf combinations). Your constraint check detects a conflict **right now** and prunes this branch immediately. How many **leaf combinations** (`2¹⁰`) did that single `return False` skip?',
      mathInput: {
        prompt: 'Compute 2^10 leaf combinations skipped by pruning 10 levels early:',
        placeholder: 'e.g. 1024',
        acceptedAnswers: ['1024', '1,024'],
        hint: 'Recall powers of 2 from CS2 & CS5: `2⁵ = 32`, `2¹⁰ = 1,024`!',
        misconceptions: [
          {
            match: '20',
            feedback: 'Two choices at each of 10 levels multiply (`2 × 2 × … × 2 = 2¹⁰ = 1,024`), not `2 × 10 = 20`!',
          },
        ],
        fallbackFeedback: '2¹⁰ = 1,024 leaf combinations skipped in a single check.',
        successFeedback: '1,024 leaves skipped in 1 nanosecond! Prune 20 levels early and you skip over a million leaves at once.',
      },
    },
    applyIt: {
      title: 'Spot the Classic Mutable-State Backtracking Bug',
      prompt:
        'A student writes recursive backtracking using a shared list `path`: they do `path.append(choice)` and call `dfs(step + 1)`, **forgetting `path.pop()` afterward**. What goes wrong on the next loop iteration?',
      quiz: {
        prompt: 'What happens when `undo(choice)` (`path.pop()`) is omitted?',
        allowRetry: true,
        options: [
          {
            id: 'pollute',
            label: 'Choices from dead-end branches stay stuck inside `path`, polluting every subsequent sibling branch with leftover moves!',
            isCorrect: true,
            feedback:
              'Classic bug (`CS4.3` aliasing & mutability in action)! Either `path.pop()` symmetrically after every recursive call, or pass a fresh immutable copy.',
          },
          {
            id: 'auto',
            label: 'Python automatically rolls back list mutations whenever a recursive function returns.',
            isCorrect: false,
            feedback:
              'Returning pops the local call frame, NOT mutations made to a shared heap list (`CS4.3`)!',
          },
          {
            id: 'syntax',
            label: 'Python raises a `SyntaxError` if `.append()` appears without `.pop()`.',
            isCorrect: false,
            feedback:
              'It runs without syntax errors and silently produces corrupted paths—making the `Choose → Explore → Unchoose` discipline essential!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Finite State Machines & Regular Patterns',
        bridgeTitle: 'Next: Ultra-Fast `O(1)`-Memory Machines — Finite State Automata!',
        explanation:
          'What can a machine compute if we strip its memory down to a tiny fixed set of states with no stack or list at all?',
        targetLessonId: 'cs-m7-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-5',
    courseCode: 'CS7.5',
    unitId: 'cs-m7',
    title: 'Finite State Machines & Regular Patterns',
    centralQuestion:
      'How do network protocols, compilers, and regex engines process gigabytes of streaming input in `O(n)` time using literally `O(1)` bytes of memory—and what pattern can NO finite state machine ever recognize?',
    interactionSummary:
      'Step bitstrings and events through the interactive Even-Parity DFA & Subway Turnstile Finite State Machine tracer.',
    observableOutcome:
      'Trace deterministic finite automata `(Q, Σ, δ, q₀, F)` on input streams, design state machines for protocols/lexers, and prove via the pigeonhole principle why DFAs cannot match arbitrary nested parentheses.',
    prerequisiteIds: ['cs-m7-4', 'cs-m4-4'],
    prerequisites: ['CS7.4 Backtracking', 'CS4.4 Stacks & Bracket Matching'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Finite Automata, Regular Languages & Memory Limits',
    buildDiscover: {
      title: 'Step Input Streams Through Live Finite State Machines',
      prompt:
        'A **{{term:finite-state-machine|Deterministic Finite Automaton (DFA)}}** has a **fixed number of states**, one **start state**, an arrow for every input symbol, and **accepting states**—using **`O(1)` memory** even on a trillion-bit stream! Test `"101001"` (`3` ones → REJECT) vs. `"110110"` (`4` ones → ACCEPT) on the **Even-1s Parity DFA** below, then toggle **Subway Turnstile**!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'fsm-trace',
        promptHint: 'Step 101001 vs 110110 in the Even-1s Parity DFA, and test C P P C in the Subway Turnstile controller!',
      },
      insightCallout:
        'Notice that the Even-1s DFA NEVER stores `count = 472,819`! Remembering just 1 bit (`EVEN` vs. `ODD`) suffices for streams of infinite length!',
    },
    whyItWorks: {
      title: 'The 5-Tuple `(Q, Σ, δ, q₀, F)` & Why Nested Brackets Break DFAs',
      prompt:
        'Formally, a {{term:finite-state-machine|DFA}} is defined by states `Q`, alphabet `Σ`, transition table `δ(state, symbol) → next_state`, start `q₀`, and accept set `F`—running in **`O(n)` time and `O(1)` space**:',
      formulaReveal: {
        equation: 'state ← δ(state, symbol)  for each symbol ∈ stream     [Time: Θ(n),  Memory: Θ(1) = ⌈log₂ |Q|⌉ bits!]',
        caption: 'Kleene’s Theorem: Finite State Machines recognize the EXACT same class of patterns ("Regular Languages") as Regular Expressions!',
      },
      workedExample: {
        title: 'Why NO Finite State Machine Can Match Arbitrary Nested `(((...)))` (`aⁿbⁿ`)',
        problem:
          'Suppose someone claims a `100`-state DFA can check balanced parentheses `(` and `)` of ANY nesting depth without a stack (`CS4.4`). Disprove them in 2 steps!',
        steps: [
          {
            expression: 'Feed `101` opening parens `((...(` into the `100`-state DFA: it visits `102` states (`t = 0..101`).',
            explanation: 'By the **Pigeonhole Principle**, `102` visits into `100` states MUST land on the exact same state `q` at two different depths `i < j`!',
          },
          {
            expression: 'Now feed `i` closing parens `)... )`: since `i` opens and `j` opens reached the IDENTICAL state `q`, the DFA gives the SAME verdict for balanced `(`ⁱ`)`ⁱ and unbalanced `(`ʲ`)`ⁱ!',
            explanation: 'Contradiction! Unbounded nesting requires unbounded memory—specifically a **LIFO Stack** (`Pushdown Automaton`, `CS4.4`)!',
          },
        ],
        takeaway:
          'TCP connection states (`SYN_SENT → ESTABLISHED → FIN_WAIT`), compiler lexical scanners, CPU control units, UI loading states (`idle → loading → success | error`), and fast regex engines (`RE2`) are all Finite State Machines!',
      },
      goDeeper: {
        title: 'Chomsky’s Hierarchy of Machines: How Memory Shapes What Can Be Computed',
        formula: 'O(1) States (DFA / Regex)  ⊂  DFA + Stack (Context-Free Grammar)  ⊂  DFA + Infinite Tape (Turing Machine)',
        body: 'In the 1950s, Stephen Kleene, Michael Rabin, Dana Scott (1976 Turing Award), and Noam Chomsky revealed a breathtaking hierarchy connecting **memory architecture** to **language expressive power**: **(1)** Zero external memory (`DFA`) recognizes *Regular* patterns (compiler tokens like `"3.14"` or email formats); **(2)** Adding ONE LIFO stack (`Pushdown Automaton`) unlocks *Context-Free Grammars* (nested JSON, HTML tags, Python AST syntax); and **(3)** Upgrading the stack to a readable/writable infinite tape unlocks **Turing Machines** (`CS7.7`)—capable of computing everything any supercomputer can compute!',
        dimensionalOrEngineeringNote:
          'Security note (`ReDoS`): Regex engines built on backtracking (`CS7.4`) can stall in `O(2ⁿ)` time on pathological strings, whereas true DFA-based engines (like Google’s `RE2` and Rust’s `regex` crate) guarantee `O(n)` linear scan speed!',
      },
    },
    yourTurn: {
      title: 'Trace a 3-State Modulo-3 DFA',
      prompt:
        'A 3-state DFA `{R0, R1, R2}` starts at `R0` (`0` ones mod 3). Reading `"0"` stays in the same state; reading `"1"` advances `R0 → R1 → R2 → R0` around a 3-cycle, and ONLY `R0` is an accepting state. If we feed `"1011011"` (which contains **`5`** `"1"`s), which state (`0`, `1`, or `2` for `R0/R1/R2`) does it end in?',
      mathInput: {
        prompt: 'Enter the final state number (0 for R0, 1 for R1, or 2 for R2) after reading five 1s:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2', 'R2', 'r2'],
        hint: 'Each `"1"` steps `+1 mod 3`: after `5` ones, `5 % 3 == 2` (`R2`)!',
        misconceptions: [
          {
            match: '0',
            feedback: '`R0` occurs when the count of `"1"`s is a multiple of 3 (`0, 3, 6, …`); `"1011011"` has `5` ones, and `5 % 3 = 2` (`R2`)!',
          },
        ],
        fallbackFeedback: 'Count the five `"1"` bits: `0 → 1 → 2 → 0 → 1 → 2` (`5 % 3 = 2`, state `R2`).',
        successFeedback: 'State `2` (`R2` — rejected because `5` is not divisible by `3`)! Notice how `3` states track `count % 3` forever in `O(1)` memory.',
      },
    },
    applyIt: {
      title: 'Choose the Right Machine: DFA vs. Stack Parser',
      prompt:
        'Your team needs two validators: **(Tool A)** scan a 10 GB server log to match IPv4 addresses (`ddd.ddd.ddd.ddd`), and **(Tool B)** validate arbitrarily deeply nested JSON `{ "a": [ { "b": [] } ] }`. Which theory-backed tool matches each task?',
      quiz: {
        prompt: 'Match fixed-format tokens vs. arbitrary recursive nesting to their exact machine class:',
        allowRetry: true,
        options: [
          {
            id: 'both-dfa',
            label: 'Use pure Finite State Machines (regular expressions) for BOTH Tool A and Tool B.',
            isCorrect: false,
            feedback:
              'By the Pigeonhole Principle, no finite state machine can count arbitrarily deep `{ [ ... ] }` nesting—regex-parsing arbitrary HTML/JSON always breaks on deep nesting!',
          },
          {
            id: 'match',
            label: 'Use an `O(1)`-memory DFA / regex lexer for fixed-depth IPv4 tokens (Tool A), and a Stack / Recursive-Descent parser for nested JSON brackets (Tool B)!',
            isCorrect: true,
            feedback:
              'Spot on! That exact two-stage split—**DFA Lexer → Stack/Tree Parser**—is how every real compiler and JSON parser on Earth is architected!',
          },
          {
            id: 'backtrack',
            label: 'Use exponential backtracking for IPv4 addresses.',
            isCorrect: false,
            feedback:
              'Fixed-depth character patterns run in guaranteed linear `O(n)` time and `O(1)` memory on a DFA!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'P vs. NP & Tractability',
        bridgeTitle: 'Next: Why Are Some Puzzles Easy to Check Yet Seemingly Impossible to Solve Fast (`P vs. NP`)?',
        explanation:
          'Meet the $1,000,000 Millennium Prize question at the heart of cryptography, scheduling, and optimization.',
        targetLessonId: 'cs-m7-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-6',
    courseCode: 'CS7.6',
    unitId: 'cs-m7',
    title: 'Tractability, P vs. NP & Verification vs. Search',
    centralQuestion:
      'Why can a computer verify a solved 100×100 Sudoku or Subset-Sum certificate in milliseconds (`O(n)`), yet finding that solution from scratch seems to require exponential search (`2ⁿ`)?',
    interactionSummary:
      'Step through an `O(n)` polynomial certificate verifier for Subset-Sum and contrast verification speed against `2ⁿ` subset search.',
    observableOutcome:
      'Distinguish polynomial-time solvable problems (`P`), polynomial-time verifiable problems (`NP`), and `NP-Complete` universal hard problems, avoiding the common misconception that "NP means not polynomial".',
    prerequisiteIds: ['cs-m7-5', 'cs-m5-1'],
    prerequisites: ['CS7.5 Finite State Machines', 'CS5.1 Big-O Scaling'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Computational Complexity, P, NP & NP-Completeness',
    buildDiscover: {
      title: 'Verify a Hard Puzzle’s Certificate in `O(n)` Linear Time',
      prompt:
        'Imagine `100` shipping crates: testing all `2¹⁰⁰ ≈ 1.26 × 10³⁰` subsets to hit an exact weight `target = 500` would outlast the Sun! Yet if a friend whispers a **certificate** (which crates to pick), how fast can you **CHECK** their claim? Step through `verify_certificate` below!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `crates = [180, 95, 210, 145, 75, 160]
chosen_indices = [0, 3, 5]
target = 485

total = 0
for idx in chosen_indices:
    total = total + crates[idx]
is_valid = (total == target)
print(total, is_valid)`,
        pauseBeforeStep: 11,
        predictQuestion:
          'Searching all subsets of `n` crates takes up to `2ⁿ` checks. How fast did `verify_certificate` check a proposed solution of `k ≤ n` indices?',
        predictOptions: [
          {
            id: 'poly',
            label: 'Just `O(n)` additions! Checking ONE proposed answer takes linear polynomial time, even when finding it from scratch looks exponential!',
            isCorrect: true,
            feedback:
              'That exact asymmetry—**easy to verify (`NP`) vs. easy to solve from scratch (`P`)**—is the most famous open question in computer science and mathematics!',
          },
          {
            id: 'exp',
            label: 'It still took `O(2ⁿ)` steps to verify the sum.',
            isCorrect: false,
            feedback:
              'Adding up the `3` chosen crates (`180 + 145 + 160 = 485`) took only `3` loop iterations (`O(n)`)!',
          },
        ],
        promptHint: 'Notice: solving vs. verifying! Checking 180 + 145 + 160 == 485 takes 3 additions!',
      },
      insightCallout:
        'Bust the #1 vocabulary myth right now: **`NP` stands for "Nondeterministic Polynomial" (= verifiable in polynomial time), NEVER "Not Polynomial"!** Every problem in `P` is ALSO inside `NP` (`P ⊆ NP`)!',
    },
    whyItWorks: {
      title: '`P`, `NP`, Reductions & `NP-Completeness`',
      prompt:
        'In 1971–1972, **Stephen Cook**, **Leonid Levin**, and **Richard Karp** proved a shocking discovery: thousands of seemingly unrelated hard problems (`Boolean SAT`, `Traveling Salesperson`, `Graph Coloring`, `3D Packing`, `Generalized Sudoku`) are **secretly the exact same problem in disguise** (`NP-Complete`):',
      formulaReveal: {
        equation: 'P  ⊆  NP     |     A ∈ NP-Complete  ⇒  ( Polynomial Algorithm for A   ⇔   P = NP for ALL of NP! )',
        caption: 'Polynomial-time reduction (B ≤_p A): if fast solver for A automatically solves every NP problem B fast, A is NP-Complete!',
      },
      workedExample: {
        title: 'Shortest Path (`P`) vs. Longest Simple Path / Traveling Salesperson (`NP-Complete`)',
        problem:
          'Look how razor-thin the boundary between tractable `P` and `NP-Complete` can be on the exact same road map `G = (V, E)`!',
        steps: [
          {
            expression: 'Shortest Path from `A` to `B` (non-negative weights): **In `P`!** Dijkstra (`CS6.7`) solves `V = 100,000` in milliseconds (`O((V+E) log V)`).',
            explanation: 'Shortest paths have clean optimal substructure without needing to remember the entire set of previously visited cities.',
          },
          {
            expression: 'Visiting EVERY city once under budget `K` (Traveling Salesperson / Hamiltonian Tour): **`NP-Complete`!** No polynomial algorithm is known on Earth!',
            explanation: 'Yet if a driver hands you a proposed 100-city tour, checking that it visits all 100 cities once with sum `≤ K` takes trivial `O(V)` time (`∈ NP`)!',
          },
        ],
        takeaway:
          'When you recognize your real-world problem is `NP-Complete`, you STOP wasting months hunting for an exact `O(n²)` miracle and switch immediately to **approximations, heuristics, pruning (`CS7.4`), or SAT/ILP solvers**!',
      },
      goDeeper: {
        title: 'The $1,000,000 Clay Millennium Prize: What Would Happen Tomorrow If `P = NP`?',
        formula: 'If P = NP:  Every Verifiable Proof & Cryptographic Puzzle Becomes Computationally Easy to Find!',
        body: 'Why do almost all computer scientists suspect **`P ≠ NP`** (that genuine creativity—finding a needle—is fundamentally harder than recognizing the needle once shown to you)? Because if `P = NP` with a practical polynomial exponent, **public-key cryptography (`CS2.4`) and HTTPS digital signatures would collapse overnight** (since verifying a decrypted message or factor `p × q = N` is in `NP`!), while logistics routing, protein design, and even *finding any short mathematical proof* (since checking a formal proof step-by-step is `O(n)`!) could be automated mechanically. Proving `P ≠ NP` (or `P = NP`) carries a **$1,000,000 Clay Mathematics Institute Millennium Prize**!',
        dimensionalOrEngineeringNote:
          'Practical engineering toolkit for `NP-Hard` problems: `2-approximation` algorithms (guaranteed within `≤ 1.5×` optimal on metric TSP!), branch-and-bound pruning, simulated annealing, or solving small `n ≤ 25` exactly.',
      },
    },
    yourTurn: {
      title: 'Classify `P` vs. `NP` Inclusion',
      prompt:
        'Sorting an array (`Merge Sort`, `O(n log n)`), BFS shortest unweighted path (`O(V + E)`), and Binary Search (`O(log n)`) all belong to **`P`**. Since `P ⊆ NP`, how many of those **3** problems ALSO belong to **`NP`**?',
      mathInput: {
        prompt: 'How many of those 3 polynomial-time problems also belong to NP (0, 1, 2, or 3)?',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        hint: 'Remember `P ⊆ NP`: if you can SOLVE a problem from scratch in polynomial time, you can trivially VERIFY an answer in polynomial time too!',
        misconceptions: [
          {
            match: '0',
            feedback: 'Don’t fall for the myth that `NP` means "Not Polynomial"! `P` is a subset of `NP` (`P ⊆ NP`), so ALL `3` problems in `P` are also in `NP`!',
          },
        ],
        fallbackFeedback: 'Because `P ⊆ NP`, all `3` problems in `P` are automatically in `NP` as well.',
        successFeedback: 'All `3`! Never let an interviewer trick you with "`NP` means non-polynomial"—`P` sits completely inside `NP`!',
      },
    },
    applyIt: {
      title: 'Engineering Response When Your Boss Assigns an `NP-Complete` Task',
      prompt:
        'A delivery startup asks you to route a van through `80` customer stops in the **minimum total driving kilometers** and insists: *"Write an exact `O(n²)` algorithm that always finds the #1 shortest tour for any map."* How should a CS-trained engineer respond?',
      quiz: {
        prompt: 'Choose the scientifically accurate, constructive engineering plan:',
        allowRetry: true,
        options: [
          {
            id: 'promise',
            label: 'Promise to invent an exact `O(n²)` Traveling Salesperson algorithm by Friday.',
            isCorrect: false,
            feedback:
              'Finding an exact `O(n²)` algorithm for general TSP would prove `P = NP` and win $1,000,000—never promise the impossible on a sprint deadline!',
          },
          {
            id: 'give-up',
            label: 'Tell them computers can never route delivery vans.',
            isCorrect: false,
            feedback:
              '`NP-Complete` only rules out *fast worst-case exact* polynomial algorithms—near-optimal approximations and industrial solvers route millions of vans daily!',
          },
          {
            id: 'approx',
            label: 'Explain that Traveling Salesperson is `NP-Complete` (no fast exact general algorithm is known), and deliver a fast near-optimal approximation / heuristic (e.g., Christofides + 2-opt local search or OR-Tools solver) within ~1–2% of optimal!',
            isCorrect: true,
            feedback:
              '10/10 real-world engineering! Recognizing `NP-Completeness` channels your energy immediately into practical approximations and solvers.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Alan Turing & The Halting Problem',
        bridgeTitle: 'Next: Beyond Slow — Problems NO Computer Can Ever Solve at All (The Halting Problem)!',
        explanation:
          'Even with infinite time and infinite RAM, Alan Turing proved in 1936 that some questions are mathematically undecidable!',
        targetLessonId: 'cs-m7-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m7-7',
    courseCode: 'CS7.7',
    unitId: 'cs-m7',
    title: 'Alan Turing, Universal Machines & the Halting Problem',
    centralQuestion:
      'Why is it mathematically impossible—even with infinite time and supercomputers—to write a universal bug-checker `halts(program, input)` that tells whether ANY program will finish or loop forever?',
    interactionSummary:
      'Step through Alan Turing’s 6-line self-referential `paradox` program to see why any claimed `halts()` oracle contradicts itself on every possible output.',
    observableOutcome:
      'Explain stored-program universality (code IS data), prove the undecidability of the Halting Problem by diagonal self-reference, and connect it to real compiler and security tool limits.',
    prerequisiteIds: ['cs-m7-6', 'cs-m3-4'],
    prerequisites: ['CS7.6 P vs. NP', 'CS3.4 While Loops & Termination'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Turing Universality & Undecidability',
    buildDiscover: {
      title: 'Step Through Turing’s 6-Line Self-Referential Contradiction',
      prompt:
        'In **1936**—years *before* electronic computers existed!—23-year-old **Alan Turing** proved two earth-shaking truths: **(1)** one **Universal Machine** can simulate *any* other machine because **program code is just text data**, and **(2)** NO program can ever decide for *every* `(code, input)` whether it halts! Watch what happens below if a hypothetical `halts_oracle` claims `paradox(paradox)` will halt (`oracle_says_halts = True`):',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def run_paradox_step(oracle_says_halts):
    # Suppose halts_oracle(paradox, paradox) returned oracle_says_halts:
    if oracle_says_halts:
        actual_behavior = "LOOP_FOREVER"
    else:
        actual_behavior = "HALT_IMMEDIATELY"
    return actual_behavior

case_true = run_paradox_step(True)
case_false = run_paradox_step(False)
print(case_true, case_false)`,
        pauseBeforeStep: 7,
        predictQuestion:
          '`paradox(p)` asks `halts_oracle(p, p)` and deliberately does the **EXACT OPPOSITE**! When fed itself (`paradox(paradox)`), can `halts_oracle` be right in EITHER case (`True` or `False`)?',
        predictOptions: [
          {
            id: 'neither',
            label: 'NEITHER! If the oracle predicts `True` (halts), `paradox` loops forever; if it predicts `False` (loops), `paradox` halts immediately — proving no universal `halts_oracle` can exist!',
            isCorrect: true,
            feedback:
              'Proof by contradiction in 6 lines! Just like Cantor’s diagonal proof and the Liar Paradox ("This statement is false"), feeding `paradox` its own source code breaks any claimed universal predictor!',
          },
          {
            id: 'faster',
            label: 'A faster quantum or AI computer could predict `paradox(paradox)` accurately.',
            isCorrect: false,
            feedback:
              'Speed is not the obstacle—it is a logical contradiction! Whatever boolean `True` or `False` ANY oracle returns, `paradox` reads that boolean and executes the opposite branch!',
          },
        ],
        promptHint: 'Check both possibilities: True → LOOP_FOREVER (wrong!), False → HALT_IMMEDIATELY (wrong!)!',
      },
      insightCallout:
        '`NP-Complete` (`CS7.6`) means *computable, though likely slow (`2ⁿ`)*; **Undecidable** (`CS7.7`) means *no terminating algorithm exists in any universe, even given infinite centuries*!',
    },
    whyItWorks: {
      title: 'Code as Data, Universality & Rice’s Theorem',
      prompt:
        'Before Turing (and Alonzo Church’s lambda calculus), engineers built separate machines for arithmetic, weaving, and ciphers. Turing’s **Universal Turing Machine** introduced the foundation of every modern laptop and phone: **programs are data strings stored in the exact same memory as numbers**—which immediately unlocks compilers, interpreters, OS kernels, AND Turing’s {{term:halting-problem|Halting Problem}} proof:',
      formulaReveal: {
        equation: 'Assume ∀(P, x): H(P, x) ∈ {True, False}  ⇒  D(P): if H(P, P) loop else halt  ⇒  D(D) halts ⇔ ¬D(D) halts  (⊥)',
        caption: 'Church–Turing Thesis: Python, C++, ARM CPUs, and Turing Machines compute the EXACT same set of decidable functions!',
      },
      workedExample: {
        title: 'Why Compilers & Antivirus Scanners Must Choose One Side of Uncertainty',
        problem:
          'By **Rice’s Theorem** (a direct corollary of Halting), NO static analyzer can be 100% exact on *every* program for questions like *"Can line 42 ever divide by zero?"* or *"Is this unknown binary malicious?"*. How do real TypeScript/Rust compilers handle this?',
        steps: [
          {
            expression: 'Option A (Sound / Conservative): Reject ALL unsafe programs + occasionally reject a clever safe program ("false positive").',
            explanation: 'Rust’s borrow checker and TypeScript’s type checker deliberately choose **conservative soundness**: if safety cannot be proven, require an explicit guard!',
          },
          {
            expression: 'Why `halts()` STILL works on 99% of normal code: Turing only disproved a **100% universal** checker on ALL arbitrary `while` programs!',
            explanation: 'Bounded `for` loops (`CS3.3`), Finite State Machines (`CS7.5`), and SQL queries without arbitrary recursion ALWAYS terminate!',
          },
        ],
        takeaway:
          'Understanding computability saves you from building impossible "100% perfect universal bug/malware detectors" and guides how real type systems and linters are designed!',
      },
      goDeeper: {
        title: 'Kurt Gödel (1931) → Alan Turing (1936) → John von Neumann (1945): The Idea That Built Modern Computing',
        formula: 'Gödel’s Unprovable Arithmetic Sentences (1931)  ↔  Turing’s Undecidable Halting Problem (1936)',
        body: 'In 1928, mathematician David Hilbert asked whether mathematics could be placed on autopilot via a mechanical procedure (*Entscheidungsproblem*) deciding the truth of every mathematical statement. First **Kurt Gödel** (1931) encoded logical formulas as numbers to construct true statements no consistent axiom system can prove; then **Alan Turing** (1936) invented a stripped-down paper-tape computer solely to prove Hilbert’s mechanical decider **cannot exist**! Ironically, in proving what machines *cannot* do, Turing’s paper *On Computable Numbers* handed humanity the exact blueprint—**the Universal Stored-Program Computer**—that Turing himself used at Bletchley Park and **John von Neumann** cited when designing modern computer architecture!',
        dimensionalOrEngineeringNote:
          'Why blockchain smart contracts charge "Gas" (Ethereum) or restrict loops (Bitcoin Script): Because you cannot tell in advance whether untrusted user code will loop forever (`Halting Problem`), runtimes enforce a strict finite step meter!',
      },
    },
    yourTurn: {
      title: 'Distinguish Tractable (`P`), Intractable (`NP-Complete`), and Undecidable',
      prompt:
        'Rank these **3** problems from **easiest (`1`) to most impossible (`3`)**: **(A)** Shortest weighted route on a map with non-negative roads (`Dijkstra`), **(B)** Deciding whether *any* arbitrary Python script halts on empty input, **(C)** Traveling Salesperson exact tour under budget `K`. Which problem (`1`, `2`, or `3` in the list `1=A, 2=B, 3=C`) is **completely Undecidable** (unsolvable even in `O(2ⁿ)` time)?',
      mathInput: {
        prompt: 'Enter 1 (for A: Dijkstra), 2 (for B: Halting), or 3 (for C: TSP) for the Undecidable problem:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2', 'B', 'b'],
        hint: 'Dijkstra (1) is `O((V+E) log V)` (`P`); TSP (3) is solvable in finite `O(n² · 2ⁿ)` time (`NP-Complete`); Halting (2) has NO terminating algorithm at all!',
        misconceptions: [
          {
            match: '3',
            feedback: 'TSP (`3`) is `NP-Complete`—hard (`exponential`), yet 100% **decidable** because there are finitely many `n!` tours to check! Problem `2` (Halting) is **Undecidable**!',
          },
        ],
        fallbackFeedback: 'Enter `2` — the Halting Problem (B) is undecidable, whereas Dijkstra (1) is in `P` and TSP (3) is decidable in exponential time.',
        successFeedback: 'Spot on—`2` (Halting)! Keeping `P` (fast), `NP-Complete` (computable in exponential time), and `Undecidable` (impossible in any finite time) crystal clear is peak university CS maturity.',
      },
    },
    applyIt: {
      title: 'Apply Turing’s Theorem to a Startup Pitch',
      prompt:
        'A cybersecurity vendor pitches your engineering team: *"Our static analyzer inspects ANY arbitrary C/Python source file in 1 second with **zero false alarms and zero missed infinite loops**—100% mathematically guaranteed on all possible programs!"* What do you know immediately?',
      quiz: {
        prompt: 'Evaluate the vendor’s "zero false positives AND zero false negatives on all programs" claim:',
        allowRetry: true,
        options: [
          {
            id: 'impossible',
            label: 'Their claim violates Turing’s Halting Problem / Rice’s Theorem! Every real static analyzer MUST trade off between occasional false warnings, missed edge cases, or bounded-depth checks.',
            isCorrect: true,
            feedback:
              'Impossible by mathematical proof! Real tools (Clang Static Analyzer, TypeScript, Rustc) are hugely valuable precisely because they make honest, conservative engineering trade-offs.',
          },
          {
            id: 'gpu',
            label: 'It is possible as long as they run the analyzer on an 8-GPU cluster.',
            isCorrect: false,
            feedback:
              'Undecidability is a logical self-reference barrier, not a hardware speed limit—infinite GPUs still lose to `paradox(paradox)`!',
          },
          {
            id: 'python-only',
            label: 'Turing’s proof only applies to 1936 paper-tape machines, not Python.',
            isCorrect: false,
            feedback:
              'Python is Turing-complete, so Turing’s diagonal `paradox` function runs verbatim in 6 lines of Python!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Software Engineering, Systems & Field Station Capstone',
        bridgeTitle: 'Next Subtopic (CS8): Real-World Systems, Caches, Concurrency, Networks & Capstone!',
        explanation:
          'Bring all 7 modules of foundations, data structures, algorithms, and theory together to engineer rock-solid real-world systems.',
        targetLessonId: 'cs-m8-1',
      },
    ],
  }),
];
