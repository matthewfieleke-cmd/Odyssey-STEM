import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS4: Data Structures: Lists, Stacks, Queues & Hash Tables (7 lessons: cs-c-3-1, cs-m4-2 .. cs-m4-7)
 * Level: High School Honors → Early University — memory layout, aliasing, LIFO/FIFO & O(1) hashing.
 */
export const CS4_DATA_STRUCTURES_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-3-1',
    courseCode: 'CS4.1',
    unitId: 'cs-m4',
    title: 'Lists & Contiguous Arrays: Why Indexing Starts at Zero',
    centralQuestion:
      'How can a computer jump straight to item #500,000 of a list in the exact same single instant as item #0—and why do indices start at `0`?',
    interactionSummary:
      'Manipulate an interactive indexed list (`append`, slice, index, and boundary checks) and see how base-address + offset arithmetic gives O(1) random access.',
    observableOutcome:
      'Index and slice 0-based lists safely (`0` to `len - 1`, negative indices `-1`) and explain why contiguous memory gives `O(1)` lookup by index.',
    prerequisiteIds: ['cs-m3-7'],
    prerequisites: ['CS3.7 Modular Programs & Unit Tests'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · Contiguous Arrays & 0-Based Indexing',
    buildDiscover: {
      title: 'Explore 0-Based Indexing & Contiguous Slots Live',
      prompt:
        'Instead of inventing `temp0, temp1, temp2, …`, a **{{term:data-structure|list (dynamic array)}}** lines items up side-by-side in numbered memory slots starting at `0`. Experiment with the list sandbox below—notice what index the **last** item always has when length is `n`!',
      widget: {
        type: 'cs-data-structure',
        mode: 'list',
        initialItems: ['17.2', '18.0', '16.8', '19.4'],
        promptHint: 'Add and inspect items: notice valid positive indices run from 0 through len(items) - 1!',
      },
      insightCallout:
        'Index `i` simply means "how many slots to step forward from the starting address"—so the very first item sits `0` steps from the start!',
    },
    whyItWorks: {
      title: 'Pointer-Offset Arithmetic Gives O(1) Direct Jumps',
      prompt:
        'Because an array stores uniform slots contiguously in RAM starting at `base_addr`, the CPU never counts `0, 1, 2, …` to reach `items[i]`—it multiplies in **one instruction**:',
      formulaReveal: {
        equation: 'Address(items[i]) = base_addr + i × slot_size     →     O(1) constant time!',
        caption: 'Valid indices: `0 .. len(items) − 1` (or `items[-1] == items[len(items) - 1]` for the last element).',
      },
      workedExample: {
        title: 'Computing Exact RAM Addresses & Slice Lengths',
        problem:
          'An array of 8-byte pointers starts at RAM address `1000` with `items = ["HQ", "Ridge", "Valley", "Relay", "Summit"]` (`len == 5`). Find: 1) the RAM address of `items[3]`, and 2) `items[1:4]`.',
        steps: [
          {
            expression: 'Address(items[3]) = 1000 + 3 × 8 = 1024   (direct arithmetic jump — zero scanning!)',
            explanation: 'Notice `items[0]` sits right at `1000 + 0 × 8 = 1000`—zero wasted `- 1` adjustment!',
          },
          {
            expression: 'Half-open slice `items[1:4]` → `["Ridge", "Valley", "Relay"]`   (length = 4 − 1 = 3)',
            explanation: 'Just like `range(1, 4)`, slicing includes index `1` and stops right before index `4`!',
          },
        ],
        takeaway:
          'Arrays give `O(1)` lookup by index and `O(1)` amortized `.append()` at the end, whereas inserting/deleting at index `0` shifts all `n` items (`O(n)`).',
      },
      goDeeper: {
        title: 'Dynamic Array Doubling: How Python’s `.append()` Achieves Amortized `O(1)` Time',
        formula: 'Resize at capacities 1, 2, 4, 8, …, n  →  Total copies = 1 + 2 + 4 + … + n < 2n  ⇒  O(1) per append!',
        body: 'Wait—if an array must sit in one contiguous block of RAM, what happens when the block next door is occupied and you call `.append()`? Python allocates a brand-new block roughly **2× larger** and copies the pointers over! Copying sounds slow (`O(n)`), yet because capacities double (`4 → 8 → 16 → 32 …`), expensive copies happen exponentially rarely: across `n` appends, total work is `n` normal writes plus `< 2n` copy operations = `< 3n` total steps, averaging **constant `O(1)` amortized time** per append!',
        dimensionalOrEngineeringNote:
          'Pitfall: Calling `items.pop(0)` or `items.insert(0, x)` at the FRONT of a million-item Python `list` shifts 999,999 elements (`O(n)`)—use a queue (`CS4.5`) for front removals!',
      },
    },
    yourTurn: {
      title: 'Compute Contiguous RAM Address & Slice Length',
      prompt:
        'Suppose `readings = [10, 20, 30, 40, 50, 60, 70]` (`7` items). What integer equals `readings[-1] + len(readings[2:5])`?',
      mathInput: {
        prompt: 'Evaluate readings[-1] + len(readings[2:5]):',
        placeholder: 'e.g. 73',
        acceptedAnswers: ['73'],
        hint: '`readings[-1]` is the last element (`70`), and half-open slice `readings[2:5]` holds indices 2, 3, 4 (`5 - 2 = 3` items).',
        misconceptions: [
          {
            match: '74',
            feedback: 'Half-open slice `[2:5]` excludes index `5`, so its length is `5 - 2 = 3` (not 4): `70 + 3 = 73`.',
          },
        ],
        fallbackFeedback: '`readings[-1]` = 70; `readings[2:5]` = `[30, 40, 50]` has length `3`; `70 + 3 = 73`.',
        successFeedback: 'Spot on—`73`! Half-open slices `xs[a:b]` always have exact length `b - a` when `0 <= a <= b <= len(xs)`.',
      },
    },
    applyIt: {
      title: 'Why `items[len(items)]` Crashes',
      prompt:
        'A list `planets` contains `8` strings (`len(planets) == 8`). A student writes `planets[8]` to get Neptune. Why does Python raise `IndexError: list index out of range`?',
      quiz: {
        prompt: 'Why is index `8` invalid when `len(planets) == 8`?',
        allowRetry: true,
        options: [
          {
            id: 'zero-to-7',
            label: 'Because 8 items starting at offset `0` occupy indices `0, 1, 2, 3, 4, 5, 6, 7` — the last valid index is `len(planets) - 1 = 7` (or `planets[-1]`).',
            isCorrect: true,
            feedback:
              'Exact mental model! Offset `8` points one slot PAST the end of the 8-element block.',
          },
          {
            id: 'max7',
            label: 'Python lists can hold at most 7 items.',
            isCorrect: false,
            feedback:
              'Python lists easily hold millions of items; `8` items simply use offsets `0` through `7`.',
          },
          {
            id: 'str',
            label: 'Strings cannot be stored inside lists.',
            isCorrect: false,
            feedback:
              'Lists can hold any Python type (`str`, `int`, nested `list`, `dict`).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Safe List Transforms vs. Mid-Loop Mutation',
        bridgeTitle: 'Next: Transforming & Filtering Lists Without Skipping Items',
        explanation:
          'See the notorious bug that happens when you delete from a list while iterating forward over it!',
        targetLessonId: 'cs-m4-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-2',
    courseCode: 'CS4.2',
    unitId: 'cs-m4',
    title: 'Transforming & Filtering Lists Safely',
    centralQuestion:
      'Why does removing bad items from a list *while* looping forward over that same list silently skip consecutive bad items?',
    interactionSummary:
      'Step through the classic mid-loop `.pop(i)` bug on `[-2, -5, 10]` to watch `-5` slip into index `0` unchecked, then build a clean output list.',
    observableOutcome:
      'Implement map (transform) and filter patterns into a fresh output list without mutating a sequence mid-iteration.',
    prerequisiteIds: ['cs-c-3-1'],
    prerequisites: ['CS4.1 Lists & 0-Based Indexing'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-14 · Map, Filter & Safe Iteration',
    buildDiscover: {
      title: 'Catch the Notorious Mid-Loop Deletion Bug in Motion',
      prompt:
        'Suppose `nums = [-2, -5, 10]` and we want to remove every negative number. Watch what happens when buggy code deletes from `nums` **while** looping forward—as soon as `-2` at index `0` is removed, `-5` slides left into index `0` while the loop steps forward to index `1`!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `nums = [-2, -5, 10]
clean = []
for x in nums:
    if x >= 0:
        clean.append(x)

buggy = [-2, -5, 10]
for x in buggy:
    if x < 0:
        buggy.remove(x)
print(clean, buggy)`,
        pauseBeforeStep: 11,
        predictQuestion:
          'On pass 1 of the second loop, `buggy.remove(-2)` shrank `buggy` to `[-5, 10]` (sliding `-5` into index `0`!). Now the loop advances to index `1` (`10`). What ends up inside `clean` vs. `buggy`?',
        predictOptions: [
          {
            id: 'skipped',
            label: '`clean` is `[10]` (100% right), whereas `buggy` is `[-5, 10]` — `-5` slipped right under the loop’s feet and survived!',
            isCorrect: true,
            feedback:
              'Every veteran engineer has been bitten by this! Never saw off the tree branch you are walking across—filter into a fresh `clean = []` list instead!',
          },
          {
            id: 'both-10',
            label: 'Both `clean` and `buggy` equal `[10]`.',
            isCorrect: false,
            feedback:
              'Because the loop iterator advances from index `0` to index `1` right as `-5` shifts left into index `0`, `-5` is never inspected!',
          },
        ],
        promptHint: 'Watch buggy shrink on line 10 so index 1 points to 10 instead of -5!',
      },
      insightCallout:
        'Never mutate the length of a list while iterating forward over it—build a new list of kept/transformed items in `O(n)` time.',
    },
    whyItWorks: {
      title: 'Map & Filter: The Two Universal Collection Pipelines',
      prompt:
        'Nearly all data processing decomposes into three crystal-clear patterns over a {{term:data-structure|list}}: **Filter** (keep matching items), **Map** (transform each item), and **Reduce** (fold into one summary):',
      formulaReveal: {
        equation: 'Map: [f(x) for each x] (len = n)   |   Filter: [x where P(x)] (len ≤ n)   →   Both O(n) time!',
        caption: 'Reading from immutable input `xs` while appending to a fresh `out = []` prevents index-shift bugs AND preserves the caller’s original list.',
      },
      workedExample: {
        title: 'Chaining Filter → Map Cleanly Without Mutating Input',
        problem:
          'Given Celsius readings `raw = [20, -999, 25, -999]` where `-999` marks a dead sensor, produce Fahrenheit readings for valid sensors without altering `raw`.',
        steps: [
          {
            expression: 'Initialize `out = []`; loop `for c in raw:` → `if c != -999: out.append(c * 9 / 5 + 32)`',
            explanation: 'Combines filter (`c != -999`) and map (`c * 9/5 + 32`) in a single `O(n)` pass!',
          },
          {
            expression: 'Result: `out == [68.0, 77.0]` while `raw` remains `[20, -999, 25, -999]` untouched.',
            explanation: 'Consecutive `-999` entries (`[-999, -999]`) are handled effortlessly with zero skipped elements.',
          },
        ],
        takeaway:
          'Leaving input collections untouched ("non-destructive transforms") makes functions dramatically safer to compose.',
      },
      goDeeper: {
        title: 'From Lisp (1958) to Google MapReduce & Spark: Scaling Map + Filter to Petabytes',
        formula: '1,000 Servers × Local(Filter + Map)  →  Shuffle/Reduce  =  Cluster-Scale Data Processing',
        body: 'John McCarthy introduced `map` and `filter` in Lisp in 1958, and decades later Jeff Dean and Sanjay Ghemawat realized that pure, non-mutating `Map` and `Reduce` steps have a superpower: because transforming row #1 never mutates row #2, you can split 100 terabytes of web pages across 10,000 machines in parallel with zero coordination locks! Modern SQL (`WHERE` = filter, `SELECT` = map, `GROUP BY` = reduce), Pandas, and Apache Spark all run on this exact foundation.',
        dimensionalOrEngineeringNote:
          'In-place exception: On memory-constrained microcontrollers where `O(n)` extra RAM is unavailable, engineers use a two-pointer write index (`write_i`) in `O(n)` time and `O(1)` space rather than `.remove()` inside a loop (`O(n²)`!).',
      },
    },
    yourTurn: {
      title: 'Trace a Combined Filter + Transform Pass',
      prompt:
        'Trace this non-destructive loop:\n```python\nxs = [3, -1, 4, 0, 5]\nout = []\nfor x in xs:\n    if x > 0:\n        out.append(x * 10)\n```\nWhat does `sum(out)` equal?',
      mathInput: {
        prompt: 'Compute sum(out):',
        placeholder: 'e.g. 120',
        acceptedAnswers: ['120'],
        hint: 'Only strictly positive numbers (`3, 4, 5`) pass `x > 0`, becoming `[30, 40, 50]`. Add `30 + 40 + 50`.',
        misconceptions: [
          {
            match: '110',
            feedback: '`-1` was filtered out by `if x > 0:`, so `-10` was never appended! Sum `30 + 40 + 50 = 120`.',
          },
        ],
        fallbackFeedback: '`out` becomes `[30, 40, 50]`; `30 + 40 + 50 = 120`.',
        successFeedback: '120 on the nose! Filter (`x > 0`) + Map (`x * 10`) + Reduce (`sum`) in one crystal-clear pass.',
      },
    },
    applyIt: {
      title: 'Hidden Cost of Repeated `.remove()`',
      prompt:
        'Even if you loop backward so indices don’t skip, calling `items.remove(val)` or `items.pop(i)` inside a loop on a `100,000`-item list is painfully slow compared to building `clean = []` with `.append()`. Why?',
      quiz: {
        prompt: 'Why is repeated mid-list deletion `O(n²)` while filtering into a new list is `O(n)`?',
        allowRetry: true,
        options: [
          {
            id: 'shift',
            label: 'Deleting from the middle of a contiguous array shifts up to `n` subsequent elements left on EVERY deletion (`n × n = O(n²)`), whereas `.append()` writes to the end in `O(1)`!',
            isCorrect: true,
            feedback:
              'Hardware-level insight! Appending to `clean` touches each item once (`100,000` ops) instead of shifting billions of slots.',
          },
          {
            id: 'sort',
            label: '`.remove()` re-sorts the entire list alphabetically after every deletion.',
            isCorrect: false,
            feedback:
              'Lists preserve insertion order and never auto-sort; the `O(n)` cost per deletion comes from sliding contiguous elements left to close the gap.',
          },
          {
            id: 'disk',
            label: '`.remove()` writes a backup file to the hard drive on each call.',
            isCorrect: false,
            feedback:
              'Python lists live purely in RAM; array element shifting is the bottleneck.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'References, Aliasing & Mutability',
        bridgeTitle: 'Next: Why `b = a` on Lists Does NOT Copy the List!',
        explanation:
          'Uncover the mental model of object references vs. copies so shared lists never mutate behind your back.',
        targetLessonId: 'cs-m4-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-3',
    courseCode: 'CS4.3',
    unitId: 'cs-m4',
    title: 'References, Aliasing & Mutability: Labels vs. Boxes',
    centralQuestion:
      'Why does `b = a` followed by `b.append(99)` secretly add `99` to `a` as well—while `y = x` followed by `y = y + 1` leaves integer `x` completely untouched?',
    interactionSummary:
      'Step through Python aliasing (`b = a`) vs. shallow slice copying (`c = a[:]`) to watch shared list objects mutate in memory.',
    observableOutcome:
      'Distinguish mutable objects (`list`, `dict`, `set`) from immutable values (`int`, `str`, `tuple`), detect aliasing bugs, and copy collections intentionally.',
    prerequisiteIds: ['cs-m4-2'],
    prerequisites: ['CS4.2 Safe List Transforms'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · References, Aliasing & Mutability',
    buildDiscover: {
      title: 'Two Sticky-Note Labels Pointing to One Shared List',
      prompt:
        'In Python, variables are **sticky-note labels (references)** attached to objects in memory—not sealed cardboard boxes! Writing `alias = roster` attaches a **second label to the exact same list** (**{{term:aliasing-mutability|aliasing}}**), whereas `copy = roster[:]` builds a fresh list. Step through and predict `len(roster)`!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `roster = ["Ada", "Alan"]
alias = roster
backup = roster[:]
alias.append("Grace")
backup.append("Edsger")
print(roster, backup)`,
        pauseBeforeStep: 4,
        predictQuestion:
          '`alias.append("Grace")` just mutated the list that BOTH `alias` and `roster` point to, and next `backup.append("Edsger")` mutates the separate slice copy. What will `roster` hold?',
        predictOptions: [
          {
            id: 'grace',
            label: '`["Ada", "Alan", "Grace"]` — `alias` and `roster` share the exact same list in RAM, while `backup` is an independent copy!',
            isCorrect: true,
            feedback:
              'Mental model locked in! Assignment (`=`) NEVER copies a list or dictionary in Python—it only copies the reference arrow!',
          },
          {
            id: 'unchanged',
            label: '`["Ada", "Alan"]` — modifying `alias` only affects `alias`.',
            isCorrect: false,
            feedback:
              '`alias = roster` pointed both names at the single list object in memory, so `.append("Grace")` is visible through both names!',
          },
        ],
        promptHint: 'Compare `alias = roster` (shared object) against `backup = roster[:]` (new list copy)!',
      },
      insightCallout:
        'Integers and strings are immutable (`x = x + 1` creates a new integer object); lists, sets, and dicts are mutable in place!',
    },
    whyItWorks: {
      title: 'Mutability, Identity (`is`) vs. Value Equality (`==`)',
      prompt:
        'Understanding **{{term:aliasing-mutability|mutability and aliasing}}** explains half of all mysterious state bugs in Python, Java, and JavaScript:',
      formulaReveal: {
        equation: 'Immutable: int, float, bool, str, tuple     |     Mutable in-place: list, dict, set',
        caption: 'Passing a `list` into `def helper(xs):` hands `helper` a reference to the caller’s list—mutating `xs.sort()` mutates the caller’s list!',
      },
      workedExample: {
        title: 'The Classic `[[0] * 3] * 3` 2D Grid Aliasing Trap!',
        problem:
          'A student creates a 3 × 3 tic-tac-toe board with `grid = [[0, 0, 0]] * 3` and sets `grid[0][1] = 1`. Why do ALL THREE rows suddenly show `[0, 1, 0]`?!',
        steps: [
          {
            expression: '`[[0, 0, 0]] * 3` builds a list of 3 references all pointing to the SINGLE inner row!',
            explanation: '`grid[0]`, `grid[1]`, and `grid[2]` are aliases of the exact same 3-element list in RAM.',
          },
          {
            expression: 'Safe fix: build 3 distinct row lists in a `for` loop (`for _ in range(3): grid.append([0, 0, 0])`)!',
            explanation: 'Now each iteration allocates a brand-new `[0, 0, 0]` list in memory—updating row 0 leaves rows 1 and 2 untouched!',
          },
        ],
        takeaway:
          'Prefer non-mutating `sorted(xs)` over in-place `xs.sort()` inside helper functions unless the function’s contract explicitly promises in-place mutation.',
      },
      goDeeper: {
        title: 'Why Passing References Is Fast—and Why Immutability Powers Safe Concurrency & Dict Keys',
        formula: 'Passing 10,000,000-item list to `f(data)` copies ONE 8-byte pointer (`O(1)`), NOT 80 MB of data!',
        body: 'Why didn’t Python’s designers just copy every list automatically on assignment or function call? Imagine passing a 10-million-row dataset to a helper `average(rows)`: copying 80 megabytes on every helper call would grind your computer to a halt! Reference semantics gives `O(1)` zero-copy passing, while immutable types like `str` and `tuple` give the best of both worlds: safe to share freely across functions and threads, AND safe to use as hash-table keys because their hash value can never change behind the dictionary’s back!',
        dimensionalOrEngineeringNote:
          'Shallow vs. deep copy: `xs[:]` or `list(xs)` copies the outer list (`shallow copy`); nested lists inside still share references unless copied recursively (`copy.deepcopy`).',
      },
    },
    yourTurn: {
      title: 'Trace Shared vs. Rebound References',
      prompt:
        'Trace carefully—watching the difference between `.append()` (in-place mutation!) and `= [...]` (rebinding a label to a brand-new list!):\n```python\na = [1, 2]\nb = a\nb.append(3)\nb = [10, 20]\nb.append(30)\n```\nWhat does `sum(a)` equal at the end?',
      mathInput: {
        prompt: 'Compute sum(a) at the end of those 5 lines:',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        hint: '`b.append(3)` mutates shared `a` to `[1, 2, 3]`. Then `b = [10, 20]` peels label `b` off onto a brand-new list—so `b.append(30)` does NOT touch `a`!',
        misconceptions: [
          {
            match: '3',
            feedback: 'Before `b` was rebound on line 4, line 3 (`b.append(3)`) mutated the list shared with `a`, turning `a` into `[1, 2, 3]` (`sum = 6`)!',
          },
          {
            match: '60',
            feedback: '`60` is `sum(b)`! Line 4 (`b = [10, 20]`) pointed `b` at a brand-new list, leaving `a` pointing at `[1, 2, 3]` (`sum = 6`).',
          },
        ],
        fallbackFeedback: 'Line 3 mutates `a` to `[1, 2, 3]`; line 4 detaches `b` onto `[10, 20]`; `sum(a) = 1 + 2 + 3 = 6`.',
        successFeedback: 'Brilliant trace (`6`)! Distinguishing `.append()` (mutates the object) from `b = ...` (moves the sticky note) means aliasing can never fool you.',
      },
    },
    applyIt: {
      title: 'Protect Caller Data Inside a Median Function',
      prompt:
        'You write `def median(scores):` and need the numbers in ascending order. If a caller passes `my_grades = [88, 72, 95]` and expects `my_grades` to stay in chronological quiz order `[88, 72, 95]` afterward, which line should `median` use?',
      quiz: {
        prompt: 'Choose the implementation that avoids surprising the caller via aliasing:',
        allowRetry: true,
        options: [
          {
            id: 'sorted',
            label: '`ordered = sorted(scores)` — allocates a sorted copy and leaves the caller’s `my_grades` list in its original order!',
            isCorrect: true,
            feedback:
              'Polite, defensive engineering! Built-in `sorted(scores)` returns a new list without mutating `scores` in place.',
          },
          {
            id: 'sort',
            label: '`scores.sort()` — sorts `scores` in place and returns `None`.',
            isCorrect: false,
            feedback:
              'Because `scores` aliases the caller’s `my_grades` list, `scores.sort()` permanently scrambles the caller’s chronological quiz order!',
          },
          {
            id: 'alias',
            label: '`ordered = scores` followed by `ordered.sort()`.',
            isCorrect: false,
            feedback:
              '`ordered = scores` only creates an alias to the exact same list, so `ordered.sort()` STILL mutates `my_grades`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Stacks (LIFO): Undo History & Bracket Matching',
        bridgeTitle: 'Next: Restricting Access Order Unlocks Superpowers — Meet the Stack (LIFO)',
        explanation:
          'See how pressing Ctrl+Z (Undo), Back buttons, and syntax bracket checkers all run on Last-In, First-Out stacks.',
        targetLessonId: 'cs-m4-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-4',
    courseCode: 'CS4.4',
    unitId: 'cs-m4',
    title: 'Stacks (LIFO): Undo Buttons, Back History & Bracket Matching',
    centralQuestion:
      'How do one-end `push` and `pop` operations power Ctrl+Z Undo/Redo, browser Back buttons, and compiler bracket checkers in `O(1)` time per step?',
    interactionSummary:
      'Type edits, press Undo and Redo in the interactive dual-stack simulator, and watch why a brand-new edit clears the Redo stack.',
    observableOutcome:
      'Implement a Last-In, First-Out (`LIFO`) stack using list `.append()` and `.pop()`, trace Undo/Redo state, and validate nested parentheses.',
    prerequisiteIds: ['cs-m4-3'],
    prerequisites: ['CS4.3 References & Mutability'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · LIFO Stacks & Nested Structure Matching',
    buildDiscover: {
      title: 'Drive a Live Undo / Redo Dual-Stack Engine',
      prompt:
        'A **{{term:stack-queue|stack}}** works like a spring-loaded stack of cafeteria trays: you only ever **push** onto the top and **pop** the most recent item off the top (**Last-In, First-Out — LIFO**). Type a couple of edits in the simulator below, click **Undo**, then make a brand-new edit and watch what happens to the **Redo stack**!',
      widget: {
        type: 'cs-data-structure',
        mode: 'stack-undo',
        promptHint: 'Add 2 edits → click Undo (moves state to Redo stack) → type a new edit to see Redo clear cleanly!',
      },
      insightCallout:
        'Reversing nested actions requires reversing arrival order—and LIFO reverses order automatically in O(1) time per push/pop!',
    },
    whyItWorks: {
      title: 'O(1) End-of-List Stack Operations & Balanced Delimiters',
      prompt:
        'In Python, the **right end** of a `list` is a ready-made `O(1)` {{term:stack-queue|LIFO stack}} (`stack.append(x)` = push, `stack.pop()` = pop, `stack[-1]` = peek):',
      formulaReveal: {
        equation: 'push(x): stack.append(x)  O(1)   |   pop(): stack.pop()  O(1)   |   Order: Last-In, First-Out',
        caption: 'Never use `stack.pop(0)` for a stack—popping the back end `-1` shifts ZERO elements!',
      },
      workedExample: {
        title: 'Checking Nested Code Brackets `"{[()]}"` vs. `"{[(])}"` with a Stack',
        problem:
          'How does a compiler check in one `O(n)` left-to-right scan whether `"{[(])}"` has properly nested brackets?',
        steps: [
          {
            expression: 'Read `"{"`, `"["`, `"("` → push all openers onto stack: `["{", "[", "("]`',
            explanation: ' The most recently opened inner bracket `"("` sits right on top waiting to close FIRST!',
          },
          {
            expression: 'Next char is `"]"` → pop top `"("` → MISMATCH (`"("` needed `")"`, not `"]"`) → reject immediately!',
            explanation: 'And at the end of a string like `"((()"`, a non-empty stack catches unclosed openers too (`len(stack) == 0` required)!',
          },
        ],
        takeaway:
          'Whenever inner sub-tasks must finish before outer ones resume—Undo history, nested brackets, function call stacks, maze backtracking—use a LIFO stack.',
      },
      goDeeper: {
        title: 'Edsger Dijkstra’s Shunting-Yard & Postfix Calculators: Evaluating Math with Zero Parentheses',
        formula: 'Infix `(3 + 4) * 5`   →   Postfix `3 4 + 5 *`   (Evaluated left-to-right on a single value stack!)',
        body: 'In 1961, Edsger Dijkstra invented the "Shunting-Yard" algorithm (named after switching railroad cars onto a side track) using an operator stack to convert human math expressions like `3 + 4 * 5` into Reverse Polish Notation (`3 4 5 * +`). Why? On a stack machine—like classic HP engineering calculators, the Java Virtual Machine (JVM), WebAssembly, and Python’s own bytecode VM—evaluating `3 4 + 5 *` needs zero parentheses or precedence rules: push `3`, push `4`, `+` pops two and pushes `7`, push `5`, `*` pops two and pushes `35`!',
        dimensionalOrEngineeringNote:
          'Underflow guard: Always check `if len(stack) == 0:` before `stack.pop()` or `stack[-1]`—for instance, when an input starts with a stray closing `")"`.',
      },
    },
    yourTurn: {
      title: 'Evaluate a Stack Sequence',
      prompt:
        'Start with an empty stack `s = []` and run:\n```python\ns.append(10)\ns.append(25)\ns.append(40)\na = s.pop()\ns.append(5)\nb = s.pop()\n```\nWhat does `a + b + s[-1]` evaluate to?',
      mathInput: {
        prompt: 'Compute a + b + s[-1]:',
        placeholder: 'e.g. 70',
        acceptedAnswers: ['70'],
        hint: 'First `s.pop()` pops top `40` (`a = 40`), leaving `[10, 25]`. Next `s.append(5)` makes `[10, 25, 5]`. Second `s.pop()` pops `5` (`b = 5`), leaving `s[-1] = 25`. Add `40 + 5 + 25`.',
        misconceptions: [
          {
            match: '45',
            feedback: 'Remember LIFO pops from the TOP (right end), not the front! `a = 40`, `b = 5`, and remaining top `s[-1] = 25`: `40 + 5 + 25 = 70`.',
          },
        ],
        fallbackFeedback: '`a = 40`, `b = 5`, and `s` is `[10, 25]` so `s[-1] = 25`; `40 + 5 + 25 = 70`.',
        successFeedback: 'Exact LIFO trace (`70`)! You just hand-simulated how WebAssembly and Python’s bytecode VM evaluate instructions.',
      },
    },
    applyIt: {
      title: 'Why Bracket Counting Alone Fails without a Stack',
      prompt:
        'A teammate proposes skipping the stack and simply counting `open_sq == close_sq` and `open_paren == close_paren` to validate `([)]`. What happens?',
      quiz: {
        prompt: 'Test the counter-only idea on `([)]`:',
        allowRetry: true,
        options: [
          {
            id: 'cross',
            label: 'Counts say 1 `"("` == 1 `")"` and 1 `"["` == 1 `"]"`, falsely accepting crossed `([)]`! Only a LIFO stack enforces that inner `"["` must close BEFORE outer `"("`.',
            isCorrect: true,
            feedback:
              'Spot on! Counts forget nesting order; a stack remembers the exact sequence of open scopes.',
          },
          {
            id: 'rejects',
            label: 'Simple integer counters correctly reject `([)]`.',
            isCorrect: false,
            feedback:
              'In `([)]`, every opener has a matching closer somewhere later, so simple counters finish at `0` and miss the crossed nesting!',
          },
          {
            id: 'slow',
            label: 'Counters work accurately, just in `O(n²)` time instead of `O(n)`.',
            isCorrect: false,
            feedback:
              'Both counters and a stack run in `O(n)` time—counters fail on correctness for multiple bracket types!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Queues (FIFO) & Fair Buffering',
        bridgeTitle: 'Next: When LIFO Would Be Deeply Unfair — Meet the Queue (FIFO)',
        explanation:
          'Imagine if a print server or ticket line served the LAST person who arrived first! Switch to First-In, First-Out queues.',
        targetLessonId: 'cs-m4-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-5',
    courseCode: 'CS4.5',
    unitId: 'cs-m4',
    title: 'Queues (FIFO): Fair Scheduling, Print Spoolers & Buffers',
    centralQuestion:
      'How do web servers, printer lines, and streaming video buffers guarantee fair arrival order (`First-In, First-Out`) without paying `O(n)` array-shifting costs?',
    interactionSummary:
      'Enqueue incoming station requests and dequeue them in arrival order in the live FIFO queue simulator.',
    observableOutcome:
      'Contrast FIFO queues against LIFO stacks, trace producer-consumer request buffering, and explain circular-buffer / `deque` `O(1)` enqueue & dequeue.',
    prerequisiteIds: ['cs-m4-4'],
    prerequisites: ['CS4.4 Stacks (LIFO)'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · FIFO Queues & Circular Buffers',
    buildDiscover: {
      title: 'Buffer Bursts of Incoming Requests Fairly (FIFO)',
      prompt:
        'If 50 students hit **Print** during the same second, a stack would starve the first student at the bottom! A **{{term:stack-queue|queue}}** enforces **First-In, First-Out (FIFO)**: items join at the **back (enqueue)** and leave from the **front (dequeue)**. Enqueue and serve requests in the live queue below!',
      widget: {
        type: 'cs-data-structure',
        mode: 'queue-requests',
        promptHint: 'Enqueue several burst requests, then click Serve Next (Dequeue) to verify strict arrival order!',
      },
      insightCallout:
        'Queues decouple fast, bursty producers (user clicks, network packets) from steady-speed consumers (CPUs, printers, video players).',
    },
    whyItWorks: {
      title: 'Why Plain `list.pop(0)` Is `O(n)` & How Circular Ring Buffers Hit `O(1)`',
      prompt:
        'Removing index `0` from a plain contiguous array shifts `n − 1` items left (`O(n)`). Real {{term:stack-queue|FIFO queues}} (like Python’s `collections.deque` or hardware ring buffers) advance `head` and `tail` indices using `% capacity` wrap-around from `CS2.6`!',
      formulaReveal: {
        equation: 'enqueue: buf[tail] = x; tail = (tail + 1) % C  O(1)   |   dequeue: head = (head + 1) % C  O(1)',
        caption: 'Moving the front pointer `head` forward by 1 shifts ZERO elements in memory!',
      },
      workedExample: {
        title: 'Tracing a 4-Slot Circular Ring Buffer (`C = 4`)',
        problem:
          'Start empty with `head = 0, tail = 0, size = 0` on a 4-slot array `[_, _, _, _]`. Enqueue `A, B, C`, dequeue twice (`A, B`), then enqueue `D, E`. Where does `E` land?',
        steps: [
          {
            expression: 'Enqueue A, B, C → `tail = 3`, `[A, B, C, _]` → Dequeue twice → returns `A, B`; `head` moves to `2`!',
            explanation: 'Slots `0` and `1` are now logically free without shifting `C`!',
          },
          {
            expression: 'Enqueue D at `3` (`tail = (3+1)%4 = 0`) → Enqueue E at `(0)` (`tail = 1`) → `[E, _, C, D]`!',
            explanation: 'Modulo `% 4` wrapped `E` seamlessly into slot `0` behind `D`, serving `C, D, E` in exact FIFO order in `O(1)` time!',
          },
        ],
        takeaway:
          'Stack (`LIFO`) explores deep or undoes recent steps; Queue (`FIFO`) preserves arrival fairness and explores graphs wave-by-wave (`CS6.5`).',
      },
      goDeeper: {
        title: 'Little’s Law (`L = λW`): The Universal Queueing Equation Governing Routers, Hospitals & Cloud Servers',
        formula: 'Average Queue Length L  =  Arrival Rate λ  ×  Average Wait Time W',
        body: 'In 1961, MIT operations researcher John Little proved a startlingly general theorem: in ANY steady-state queue—whether packets inside a Cisco internet router, coffee-shop customers, or cloud database queries—the average number of items waiting in the system (`L`) equals the arrival rate (`λ`, items/sec) multiplied by average time spent in the system (`W`). Even more dramatic: when arrival rate `λ` approaches 100% of server capacity `μ`, random bursts cause wait times to skyrocket nonlinearly (`1 / (μ − λ)`), which is why cloud engineers autoscale servers around 70% utilization!',
        dimensionalOrEngineeringNote:
          'Backpressure: When arrivals exceed processing speed indefinitely, bounded queues must reject or shed load ("HTTP 429 Too Many Requests") rather than exhausting all RAM.',
      },
    },
    yourTurn: {
      title: 'Size a Streaming Video Buffer',
      prompt:
        'A video player starts with **12 chunks** buffered in its FIFO queue. Over the next `5` seconds, the network enqueues **3 chunks per second** while the screen dequeues and plays **4 chunks per second**. How many chunks remain in the queue at the end of those `5` seconds?',
      mathInput: {
        prompt: 'Compute remaining buffered chunks after 5 seconds:',
        placeholder: 'e.g. 7',
        acceptedAnswers: ['7'],
        hint: 'Total enqueued = 5 × 3 = 15; total dequeued = 5 × 4 = 20. Compute 12 + 15 − 20.',
        misconceptions: [
          {
            match: '11',
            feedback: 'Net drain is `3 - 4 = -1` chunk **per second** across all **5 seconds** (`-5` total): `12 - 5 = 7` chunks left.',
          },
        ],
        fallbackFeedback: 'Start 12 + (5 × 3 arrived) − (5 × 4 played) = 12 + 15 − 20 = 7 chunks.',
        successFeedback: 'Exactly 7 chunks! And notice that in 7 more seconds at that drain rate, the buffer hits 0 ("rebuffering spinner") unless quality adapts.',
      },
    },
    applyIt: {
      title: 'Stack vs. Queue Selection',
      prompt:
        'Which pair of real-world features matches **(1) a LIFO Stack** and **(2) a FIFO Queue** accurately?',
      quiz: {
        prompt: 'Match the right data structure to each job:',
        allowRetry: true,
        options: [
          {
            id: 'correct',
            label: '(1) Stack: Text-editor Undo & function call frames;  (2) Queue: Customer-support ticket line & audio playback buffer.',
            isCorrect: true,
            feedback:
              'Spot on! Undo reverses your most recent action first (LIFO), while tickets and audio frames must be processed in exact arrival order (FIFO).',
          },
          {
            id: 'swapped',
            label: '(1) Stack: Customer-support ticket line;  (2) Queue: Text-editor Undo button.',
            isCorrect: false,
            feedback:
              'A FIFO Undo button would undo the FIRST word you typed an hour ago instead of the typo you just made 1 second ago!',
          },
          {
            id: 'both-stack',
            label: 'Both use LIFO stacks because stacks never run out of memory.',
            isCorrect: false,
            feedback:
              'Using a LIFO stack for customer tickets would starve early callers whenever new tickets keep arriving!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Hash Sets & Instant O(1) Membership',
        bridgeTitle: 'Next: Checking "Have I Seen X Before?" Among a Million Items in O(1) Time!',
        explanation:
          'Meet hashing—the clever address-calculation trick behind Python sets and dictionaries.',
        targetLessonId: 'cs-m4-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-6',
    courseCode: 'CS4.6',
    unitId: 'cs-m4',
    title: 'Sets & Hashing: Instant O(1) Membership & Deduplication',
    centralQuestion:
      'Why does checking `x in seen_list` get 1,000× slower when `seen` grows 1,000× larger, while `x in seen_set` stays practically instantaneous?',
    interactionSummary:
      'Test live duplicate elimination and `in` membership checks in the Set explorer and compare `O(n)` list scans against `O(1)` hash buckets.',
    observableOutcome:
      'Use Python `set` (`add`, `in`, union `|`, intersection `&`) to deduplicate data and turn `O(n²)` nested membership loops into `O(n)` single passes.',
    prerequisiteIds: ['cs-m4-5', 'cs-m2-6'],
    prerequisites: ['CS4.5 Queues (FIFO)', 'CS2.6 Modulo Arithmetic'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · Hash Sets & O(1) Membership',
    buildDiscover: {
      title: 'Eliminate Duplicates & Test Membership in One Jump',
      prompt:
        'Searching an unsorted `list` checks slot `0, 1, 2, …` one by one (`O(n)`). A **{{term:hash-table|hash set}}** feeds your item into a `hash(x)` formula and takes `% num_buckets` to jump **straight to one bucket** in `O(1)` expected time! Try adding new and duplicate badge IDs in the Set sandbox below.',
      widget: {
        type: 'cs-data-structure',
        mode: 'set',
        initialItems: ['ID-104', 'ID-209', 'ID-104', 'ID-311'],
        promptHint: 'Notice duplicate ID-104 collapses automatically and membership checks jump straight to its hash bucket!',
      },
      insightCallout:
        'Whenever you find yourself writing `if x in seen:` inside a loop, `seen` MUST be a `set`, never a `list`!',
    },
    whyItWorks: {
      title: 'Hash Function → Bucket Index → `O(1)` Lookup',
      prompt:
        'A **{{term:hash-table|hash function}}** turns an immutable value (`"ID-209"`, `42`, `(3, 7)`) into a deterministic integer, and modulo `% M` maps it into an array of `M` buckets:',
      formulaReveal: {
        equation: 'bucket = hash(x) % M     →     Expected `x in my_set` cost = O(1) (independent of n!)',
        caption: 'Checking 100,000 items against a `list` of 100,000 items does ~10¹⁰ checks (minutes); against a `set` it does ~10⁵ bucket jumps (milliseconds)!',
      },
      workedExample: {
        title: 'Turning an `O(n²)` Duplicate Detector into `O(n)` with a Set',
        problem:
          'Given `ids = [40, 12, 99, 12, 7]`, return `True` as soon as any duplicate appears.',
        steps: [
          {
            expression: 'Initialize `seen = set()` *(note: `{}` creates an empty dict, so empty sets use `set()`!)*',
            explanation: 'Allocates an empty hash table in RAM.',
          },
          {
            expression: 'Loop `for x in ids: if x in seen: return True; seen.add(x)` → returns `True` on second `12`!',
            explanation: 'Each `x in seen` and `seen.add(x)` is `O(1)` expected time, so `n` items take `O(n)` total time!',
          },
        ],
        takeaway:
          'Sets trade away element order/indexing (`my_set[0]` is invalid) and a bit of bucket RAM in exchange for `O(1)` membership, `.add()`, and set algebra (`A & B`, `A - B`).',
      },
      goDeeper: {
        title: 'Hash DoS Attacks & Why Python Randomizes `hash("hello")` Every Time Python Starts!',
        formula: 'SipHash + Per-Process Random Seed  →  Defeats Adversarial Collision-Flooding Attacks',
        body: 'Wait—what if an attacker intentionally crafts 50,000 web form strings that all produce the EXACT same `hash(x) % M` bucket? Every lookup would pile into one giant bucket, degrading `O(1)` back to `O(n)` and freezing a web server (`Hash-Collision Denial of Service`, disclosed across major web frameworks in 2011)! Since Python 3.3, Python generates a fresh cryptographic random seed at startup and hashes strings with SipHash—so `"hello"` maps to a predictable bucket *within* your run, yet attackers outside cannot predict which strings will collide!',
        dimensionalOrEngineeringNote:
          'Why lists cannot go inside a `set`: `set.add([1, 2])` raises `TypeError: unhashable type: list`—if a list mutated after insertion, it would sit in the wrong hash bucket! Convert `[1, 2]` to immutable `tuple` `(1, 2)` first.',
      },
    },
    yourTurn: {
      title: 'Trace Set Deduplication & Intersection',
      prompt:
        'Trace these 3 lines of Python:\n```python\na = set([4, 7, 4, 9, 12, 7])\nb = set([9, 12, 15])\nc = a & b\n```\nHere `a & b` is the **intersection** (items present in BOTH `a` and `b`). What does `len(a) + len(c)` evaluate to?',
      mathInput: {
        prompt: 'Compute len(a) + len(c):',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        hint: 'Unique items in `a` are `{4, 7, 9, 12}` (`len(a) == 4`). Items in both `a` and `b` are `{9, 12}` (`len(c) == 2`). Add `4 + 2`.',
        misconceptions: [
          {
            match: '8',
            feedback: 'Remember `set([4, 7, 4, 9, 12, 7])` deduplicates repeated `4` and `7`, so `len(a)` is `4` (not `6`): `4 + 2 = 6`!',
          },
        ],
        fallbackFeedback: '`a = {4, 7, 9, 12}` (length 4) and `c = {9, 12}` (length 2), so `4 + 2 = 6`.',
        successFeedback: 'Spot on—`6`! Set intersection `a & b`, union `a | b`, and difference `a - b` express complex V-diagram logic in one crisp line.',
      },
    },
    applyIt: {
      title: 'Why `{}` Is Not an Empty Set in Python',
      prompt:
        'A student writes `visited = {}` and then calls `visited.add("HQ")`, which crashes with `AttributeError: \'dict\' object has no attribute \'add\'`. Why?',
      quiz: {
        prompt: 'How do you create an empty set vs. a non-empty set in Python?',
        allowRetry: true,
        options: [
          {
            id: 'set-parens',
            label: 'Dictionaries claimed `{}` first historically, so an empty set MUST be written `set()` (while non-empty sets can write `{"HQ", "Ridge"}`).',
            isCorrect: true,
            feedback:
              'Classic Python gotcha! Always write `seen = set()` for an empty set and `{}` for an empty dictionary.',
          },
          {
            id: 'brackets',
            label: 'Empty sets use square brackets `[]`.',
            isCorrect: false,
            feedback:
              '`[]` creates an empty `list`, which uses `.append()` and `O(n)` linear membership scans.',
          },
          {
            id: 'no-empty',
            label: 'Sets in Python must always contain at least one element.',
            isCorrect: false,
            feedback:
              'Empty sets are super common—just construct them with `set()`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Hash Tables (Dictionaries) & Collisions',
        bridgeTitle: 'Next: Attaching Values to Keys — Dictionaries (`dict`) & Collision Handling',
        explanation:
          'Extend hash sets from "Is key K present?" to "What value is stored under key K?" in O(1) expected time.',
        targetLessonId: 'cs-m4-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m4-7',
    courseCode: 'CS4.7',
    unitId: 'cs-m4',
    title: 'Dictionaries (dict), Frequency Maps & Hash Collisions',
    centralQuestion:
      'How does a dictionary attach values to millions of string keys in `O(1)` expected time—and what happens when two different keys land on the exact same hash bucket?',
    interactionSummary:
      'Explore key-value lookups and frequency counting in the Dictionary sandbox, then write a one-pass `word_counts` counter in Python.',
    observableOutcome:
      'Use Python `dict` (`counts.get(k, 0) + 1`, key-value iteration) for `O(n)` frequency tallying and grouping, and explain load factor and collision resolution.',
    prerequisiteIds: ['cs-m4-6'],
    prerequisites: ['CS4.6 Sets & Hashing'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-DA-09 · Hash Tables, Dictionaries & Collisions',
    buildDiscover: {
      title: 'Inspect `O(1)` Key → Value Lookups & Updates',
      prompt:
        'A **{{term:hash-table|dictionary (hash map)}}** stores `(key, value)` pairs inside hash buckets so looking up `station["summit"]` jumps straight to `"summit"`’s bucket in `O(1)` expected time—no matter whether the dictionary holds `5` keys or `5,000,000`! Experiment with key insertions, updates, and lookups below.',
      widget: {
        type: 'cs-data-structure',
        mode: 'dict',
        promptHint: 'Add new keys and update existing keys: notice keys are unique while values can update freely!',
      },
      insightCallout:
        'Counting frequencies across `n` items with nested list scans takes `O(n²)`; a dictionary `counts[x] = counts.get(x, 0) + 1` finishes in ONE `O(n)` pass!',
    },
    whyItWorks: {
      title: 'Collision Resolution & Load Factor (`α = n / M`)',
      prompt:
        'By the **Pigeonhole Principle**, since infinitely many possible strings map into finitely many `M` array buckets, two distinct keys `k₁ ≠ k₂` will occasionally share `hash(k₁) % M == hash(k₂) % M`—a **{{term:hash-table|collision}}**! Hash tables handle collisions cleanly and keep buckets short by resizing when the **load factor** `α = n / M` crosses ~`0.67`:',
      formulaReveal: {
        equation: 'Load Factor α = n / M ≤ 2/3   +   Collision Resolution (Chaining / Probing)   ⇒   O(1) Expected!',
        caption: 'On lookup, the table jumps to `hash(k) % M` AND checks `stored_key == k` so colliding keys never return each other’s values!',
      },
      workedExample: {
        title: 'One-Pass Frequency Counting with `.get(key, 0)`',
        problem:
          'Trace `counts = {}` across `votes = ["Ada", "Alan", "Ada", "Grace", "Ada"]` using `counts[v] = counts.get(v, 0) + 1`.',
        steps: [
          {
            expression: '`"Ada"` (#1): `counts.get("Ada", 0)` returns default `0` → `counts["Ada"] = 1`',
            explanation: '`.get(k, 0)` avoids `KeyError` the very first time a brand-new key appears!',
          },
          {
            expression: 'After all 5 votes: `{"Ada": 3, "Alan": 1, "Grace": 1}` in 5 `O(1)` steps = `O(n)` total!',
            explanation: 'Finding the winner or checking any candidate’s tally afterwards is an instant `O(1)` lookup.',
          },
        ],
        takeaway:
          'Dictionaries are the Swiss-army knife of practical algorithms: frequency maps, `Two-Sum` complement lookups (`target - x in seen`), memoization caches (`CS7.2`), and graph adjacency lists (`CS6.4`) all use `dict`!',
      },
      goDeeper: {
        title: 'Inside CPython’s Compact `dict`: Raymond Hettinger’s 2016 Memory-Saving Breakthrough',
        formula: 'Classic Sparse Table (24 bytes × M)   →   Compact 1-Byte Index Array + Dense Entries (~55% less RAM!)',
        body: 'For 25 years, Python dictionaries stored a sparse array of bulky 24-byte `(hash, key_ptr, val_ptr)` slots that stayed at least 1/3 empty to keep probing collisions rare—wasting memory AND scrambling insertion order. In Python 3.6, core developer Raymond Hettinger separated the sparse bucket indices (just 1-byte integers for small dicts!) from a dense, contiguous `(hash, key, value)` array. That single data-structure insight shrank dictionary RAM usage by ~50%, sped up iteration via CPU cache locality, AND preserved exact key insertion order automatically!',
        dimensionalOrEngineeringNote:
          'Worst-case vs. expected: Hash tables guarantee `O(1)` *expected* time (worst-case `O(n)` if every key collides), whereas balanced search trees (`CS6.2`) guarantee `O(log n)` *worst-case* AND sorted range queries.',
      },
    },
    yourTurn: {
      title: 'Compute Load Factor & Bucket Collisions',
      prompt:
        'Suppose a toy hash table has `M = 5` buckets (`0..4`) and hash rule `bucket = k % 5`. We insert the four keys `12, 7, 20, 17`. Both `12 % 5 == 2`, `7 % 5 == 2`, and `17 % 5 == 2` land in **bucket `2`**! How many keys end up chained inside **bucket `2`**?',
      mathInput: {
        prompt: 'How many of [12, 7, 20, 17] map to bucket 2 under k % 5?',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        hint: 'Compute `k % 5` for each key: `12 % 5 = 2`, `7 % 5 = 2`, `20 % 5 = 0`, `17 % 5 = 2`.',
        misconceptions: [
          {
            match: '1',
            feedback: 'Distinct keys `12, 7, 17` don’t overwrite each other! Because `12 != 7 != 17`, collision handling stores ALL 3 distinct pairs safely.',
          },
        ],
        fallbackFeedback: '`12 % 5 = 2`, `7 % 5 = 2`, `17 % 5 = 2` (while `20 % 5 = 0`), so 3 keys collide in bucket 2.',
        successFeedback: '3 colliding keys (`12, 7, 17`)! Checking `stored_key == k` inside bucket 2 keeps every key’s value 100% distinct.',
      },
    },
    applyIt: {
      title: 'Solve `Two-Sum` in `O(n)` Instead of `O(n²)`',
      prompt:
        'Given an array of `100,000` prices and a gift-card balance `target = 50`, you want to find two indices `(i, j)` whose prices sum to `50` (`prices[i] + prices[j] == 50`). Checking all pairs takes `~5,000,000,000` checks (`O(n²)`). How does a dictionary solve it in **one single `O(n)` pass**?',
      quiz: {
        prompt: 'Choose the `O(n)` hash-table strategy:',
        allowRetry: true,
        options: [
          {
            id: 'comp',
            label: 'Store `seen[price] = index` as you scan; for each `p`, check in `O(1)` whether its complement `50 - p` is already in `seen`!',
            isCorrect: true,
            feedback:
              'Classic interview & systems pattern! Asking "have I already seen `50 - p`?" turns `5 billion` nested checks into `100,000` `O(1)` dictionary lookups!',
          },
          {
            id: 'nested',
            label: 'Put all prices in a list and run two nested `for` loops.',
            isCorrect: false,
            feedback:
              'Two nested loops over `100,000` items still perform `~n² / 2 ≈ 5 billion` comparisons.',
          },
          {
            id: 'sum-all',
            label: 'Compute `sum(prices)` once and divide by `50`.',
            isCorrect: false,
            feedback:
              'Summing the whole array loses information about whether any specific PAIR sums to `50`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Searching, Sorting, Recursion & Big-O Complexity',
        bridgeTitle: 'Next Subtopic (CS5): Algorithms, Binary Search, Recursion & Merge Sort',
        explanation:
          'Now that you know arrays, stacks, queues, sets, and dicts, measure and design algorithms that scale to billions of records!',
        targetLessonId: 'cs-m5-1',
      },
    ],
  }),
];
