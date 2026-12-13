import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS8: Systems, Networks & Field Station Capstone (7 lessons: cs-m8-1 .. cs-m8-6, cs-c-5-9)
 * Level: 1st-Year University Systems & Software Engineering — adversarial testing & bisection,
 * boundary parsing/validation, memory hierarchy & CPU cache locality, concurrency & race conditions,
 * internet protocols (DNS/TCP/HTTP), storage range/gap indexing, and the Odyssey Field Station Capstone.
 */
export const CS8_SYSTEMS_CAPSTONE_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m8-1',
    courseCode: 'CS8.1',
    unitId: 'cs-m8',
    title: 'Adversarial Testing & Debugging by Bisection (git bisect)',
    centralQuestion:
      'How do senior engineers shrink a 10,000-row production failure or 1,000-commit regression down to the exact offending line in 10 checks instead of guessing?',
    interactionSummary:
      'Step through a 4-stage sensor pipeline in the Python debugger to pinpoint the exact first line (`or` vs. `and`) where program state diverges.',
    observableOutcome:
      'Design partition-and-boundary test suites and locate root-cause bugs systematically via input minimization and state/commit bisection (`O(log n)`).',
    prerequisiteIds: ['cs-m7-7', 'cs-binary-search', 'cs-m3-7'],
    prerequisites: ['CS7.7 Computability Limits', 'CS5.3 Binary Search', 'CS3.7 Unit Testing'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Systematic Testing, Delta Debugging & Bisection',
    buildDiscover: {
      title: 'Pinpoint the Exact First Divergent Line in a Pipeline',
      prompt:
        'Random print-guessing wastes hours; **{{term:testing-debugging|debugging by bisection}}** applies binary search (`CS5.3`) to your own program! Below, `rows = [[10, 20], [11, 30], [15, 100]]` should average readings in `[10, 12]` (`expected = 25.0`), yet outputs `50.0`. Step through to catch the **exact first line** where state diverges!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `rows = [[10, 20], [11, 30], [15, 100]]
kept = []
for row in rows:
    if row[0] >= 10 or row[0] <= 12:
        kept.append(row[1])
avg = sum(kept) / len(kept)
print(kept, avg)`,
        pauseBeforeStep: 10,
        predictQuestion:
          'On `row = [15, 100]`, line 4 evaluates `row[0] >= 10 or row[0] <= 12`. Why is `100` about to sneak into `kept`?',
        predictOptions: [
          {
            id: 'or-bug',
            label: 'Because `15 >= 10` is `True`, `or` makes the whole condition `True` for EVERY number on Earth! Interval checks require `and`, not `or`!',
            isCorrect: true,
            feedback:
              'Root cause nailed (`CS2.5` Boolean logic)! Changing `or` to `and` fixes `kept` to `[20, 30]` and `avg` to `25.0`—and adding `[15, 100]` as a permanent regression test locks it in forever!',
          },
          {
            id: 'avg-bug',
            label: '`sum(kept) / len(kept)` computed the wrong arithmetic mean.',
            isCorrect: false,
            feedback:
              '`avg` did its math accurately on `kept = [20, 30, 100]` (`150 / 3 = 50.0`)—the late symptom appeared at `avg`, while the root-cause infection happened earlier at `or`!',
          },
        ],
        promptHint: 'Separate the late symptom (wrong avg 50.0) from the earliest state divergence (kept appending 100 on line 5)!',
      },
      insightCallout:
        'A wrong output is just the *final symptom*—scientific debugging bisects backward to the **earliest step `k*` where actual state ≠ expected state**!',
    },
    whyItWorks: {
      title: 'The 5-Step Scientific Debugging Loop & `git bisect`',
      prompt:
        'Whether hunting a bug across 8 pipeline stages, 10,000 CSV rows, or 1,024 Git commits, **{{term:testing-debugging|bisection}}** cuts diagnostic work logarithmically:',
      formulaReveal: {
        equation: 'Reproduce  →  Minimize Input  →  Bisect to First Divergence (⌈log₂ N⌉ checks)  →  Fix Root Cause  →  Add Regression Test',
        caption: 'git bisect tests the middle commit between "last known good" and "broken HEAD", isolating 1 guilty commit among 1,024 in 10 runs!',
      },
      workedExample: {
        title: 'Equivalence Partitioning + Boundary Value Suite Design',
        problem:
          'Design a compact, high-power test suite for `interval_stats(readings, start, end)` without writing 500 redundant sunny-day tests.',
        steps: [
          {
            expression: 'Boundaries (`start == end`, readings right ON `start` and `end`, empty window `count == 0`, empty dataset `[]`)',
            explanation: 'Off-by-one (`<` vs `<=`) and `ZeroDivisionError` bugs cluster overwhelmingly on exact boundaries!',
          },
          {
            expression: 'Adversarial Structure (unsorted timestamps, duplicate minutes, all-negative winter temps `-15.0°C`)',
            explanation: 'Catches hidden assumptions like "input arrives sorted" or initializing `max_temp = 0`!',
          },
        ],
        takeaway:
          'As Edsger Dijkstra warned, testing proves the presence of bugs, never their absence—so choose adversarial boundary cases engineered to break hidden assumptions!',
      },
      goDeeper: {
        title: 'Property-Based Fuzzing (QuickCheck & Hypothesis): Letting Computers Invent Counterexamples',
        formula: 'Assert Invariant ∀ random x:  decode(encode(x)) == x   →   Auto-Shrinks Failing Input to Minimal Case!',
        body: 'Hand-written unit tests check the 5–10 edge cases you *remembered* to think of. In 1999, Koen Claessen and John Hughes created **QuickCheck** (and Python’s **Hypothesis** library), launching **property-based testing**: you state a universal law (e.g., *"for ANY list of pairs, `sort_readings(xs)` has the same length as `xs` and non-decreasing minutes"*), and the framework hammers your function with hundreds of nasty generated inputs (`NaN`, `-0.0`, Unicode emojis, duplicates, empty slices)—then runs automated **delta-debugging bisection** to shrink any 500-item crash down to the smallest 2-element counterexample!',
        dimensionalOrEngineeringNote:
          'Coverage trap: `100%` line coverage does NOT mean bug-free! `return a / b` achieves `100%` line coverage on `(10, 2)` while still crashing on `(10, 0)`!',
      },
    },
    yourTurn: {
      title: 'Count `git bisect` Test Runs Across Commit History',
      prompt:
        'Your app passed all tests 2 weeks ago at Commit `#0`, and fails today at Commit **`#512`**. Assuming one commit introduced the regression, how many midpoint test runs (`log₂ 512`) does `git bisect` need to pinpoint the exact guilty commit?',
      mathInput: {
        prompt: 'Exact number of midpoint halvings to narrow 512 commits down to 1:',
        placeholder: 'e.g. 9',
        acceptedAnswers: ['9'],
        hint: 'Recall powers of 2: `2⁸ = 256`, `2⁹ = 512`!',
        misconceptions: [
          {
            match: '256',
            feedback: '`256` is the FIRST midpoint commit tested (`512 / 2`); halving repeatedly `512 → 256 → 128 → … → 1` takes only `9` runs!',
          },
        ],
        fallbackFeedback: 'Compute log₂(512) = 9 midpoint checks.',
        successFeedback: 'Just `9` automated test runs instead of inspecting `512` commits by hand! Logarithmic halving saves the day again.',
      },
    },
    applyIt: {
      title: 'Catch the Classic `max_temp = 0` Initialization Trap',
      prompt:
        'A student initializes `max_temp = 0` before looping over temperature readings (`if t > max_temp: max_temp = t`). It passes 20 summer tests (`[18.2, 24.5, 21.0]`). Which single adversarial test input immediately exposes the bug?',
      quiz: {
        prompt: 'Pick the minimal counterexample dataset that breaks `max_temp = 0`:',
        allowRetry: true,
        options: [
          {
            id: 'pos',
            label: 'A sorted list of 1,000 positive summer temperatures `[10.0, 10.1, ..., 45.0]`.',
            isCorrect: false,
            feedback:
              'Any list containing at least one positive reading overwrites `0` and hides the bug completely!',
          },
          {
            id: 'neg',
            label: 'An Arctic winter window containing ONLY negative temperatures like `[[-12.4], [-8.0]]` — where `max_temp = 0` falsely reports `0°C` instead of `-8.0°C`!',
            isCorrect: true,
            feedback:
              'Bullseye! Always initialize `max_val = items[0]` (after guarding `len(items) == 0`) or `-float("inf")`, never an arbitrary `0`!',
          },
          {
            id: 'zero',
            label: '`[[0.0, 5.0]]` containing zero and five.',
            isCorrect: false,
            feedback:
              '`5.0 > 0` still updates `max_temp` to `5.0`, masking the bug!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Parsing & Validating Dirty Data at System Boundaries',
        bridgeTitle: 'Next: Guarding the Outer Gate — Parsing & Cleaning Messy Real-World Data!',
        explanation:
          'Stop corrupted CSV text, blank lines, and disconnected `-999°C` sensor spikes at the system boundary before they touch core logic.',
        targetLessonId: 'cs-m8-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m8-2',
    courseCode: 'CS8.2',
    unitId: 'cs-m8',
    title: 'Parsing & Validating Dirty Data at System Boundaries',
    centralQuestion:
      'Why do resilient systems parse and validate untrusted strings into clean typed records at the outer boundary—and how does one `-999.0°C` probe glitch corrupt downstream math if let inside?',
    interactionSummary:
      'Implement a defensive Python CSV parser + physical-range validator that cleans `" 12 , 18.5 "`, skips comments/blanks, and drops `-999.0°C` glitches.',
    observableOutcome:
      'Apply the "Parse, Don’t Guess" boundary pattern—stripping whitespace, skipping comments/empty lines, converting types before sorting, and enforcing physical domain bounds.',
    prerequisiteIds: ['cs-m8-1', 'cs-m3-1'],
    prerequisites: ['CS8.1 Adversarial Testing', 'CS3.1 Types & Conversion'],
    difficulty: 'Intermediate',
    standardsTag: '1st-Year University CS · Defensive Parsing, Schema Validation & System Boundaries',
    buildDiscover: {
      title: 'Build a Boundary Parser & Sensor Glitch Shield in Python',
      prompt:
        'Real telemetry logs arrive messy: extra spaces (`" 12 , 18.5 "`), blank lines, `#` comments, and `-999.0` disconnect codes! Complete `parse_valid_rows(lines)` below so it strips whitespace, skips empty/`"#"` lines, converts `[int(minute), float(temp)]`, and keeps only physically possible Earth air temperatures (`-90.0 <= temp <= 60.0`)!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def parse_valid_rows(lines):
    clean = []
    for raw in lines:
        s = raw.strip()
        if s == "" or s[0] == "#":
            pass
        else:
            parts = s.split(",")
            minute = int(parts[0].strip())
            temp = float(parts[1].strip())
            # Append [minute, temp] ONLY if -90.0 <= temp <= 60.0
            pass
    return clean`,
        editorHint:
          'Replace the second `pass` with:\n            if temp >= -90.0 and temp <= 60.0:\n                clean.append([minute, temp])',
        functionTest: {
          fnName: 'parse_valid_rows',
          cases: [
            {
              label: 'Cleans spaces, skips blank/#, drops -999 glitch, keeps -12.5 winter temp',
              args: [['# station log', '  10 , 14.2 ', '   ', '11,-999.0', '12, -12.5']],
              expected: [
                [10, 14.2],
                [12, -12.5],
              ],
            },
            {
              label: 'Drops +250.0 wire-short spike',
              args: [['1, 250.0', '2, 19.0']],
              expected: [[2, 19.0]],
            },
            { label: 'All comments/blanks → []', args: [['  ', '# header']], expected: [] },
          ],
        },
        promptHint: 'Filter physical domain bounds (-90.0 <= temp <= 60.0) right at ingestion so -12.5°C survives and -999.0°C is quarantined!',
      },
      insightCallout:
        'Hard shell, clean core: once `parse_valid_rows` converts dirty strings into validated `[int, float]` records at the border, **every inner algorithm stays simple, typed, and bug-free**!',
    },
    whyItWorks: {
      title: 'Lexicographic String Trap & "Parse, Don’t Re-Check Everywhere"',
      prompt:
        'Why parse {{term:data-encoding|serialized text (`CSV / JSON`)}} into typed domain values *immediately* upon entry instead of passing raw strings around?',
      formulaReveal: {
        equation: 'Dirty External Bytes/Text  ──[ Parse + Validate at Boundary ]──▶  Trusted Typed Domain Records',
        caption: 'Sorting raw strings puts "10" BEFORE "2" (ASCII "1" < "2"!) — always convert to int/float BEFORE comparing or aggregating!',
      },
      workedExample: {
        title: 'How One Unfiltered `-999.0` Sentinel Destroys an Entire Day’s Science',
        problem:
          'Four sensor readings arrive: `[14.2, 14.5, -999.0, 14.8]` (hardware sends `-999.0` when a probe wire shakes loose). Compare blind averaging vs. boundary validation.',
        steps: [
          {
            expression: 'Blind average: `(14.2 + 14.5 - 999.0 + 14.8) / 4 = -238.875°C` (colder than liquid nitrogen on Pluto!).',
            explanation: 'Python sees `-999.0` as an ordinary `float`—only explicit domain schema validation knows Earth’s air never hits `-999°C`!',
          },
          {
            expression: 'Validated boundary (`-90 <= t <= 60`): quarantines `-999.0` → averages `[14.2, 14.5, 14.8]` → `14.5°C` (+ logs `1` sensor fault!).',
            explanation: 'Notice we keep `-12.5°C`! Rejecting `t < 0` would be a bug that deletes real winter data.',
          },
        ],
        takeaway:
          'SQL injection, XSS browser attacks, Mars Climate Orbiter unit mismatches, and corrupted analytics pipelines ALL happen when untrusted external input crosses a system boundary unvalidated!',
      },
      goDeeper: {
        title: 'Security Boundaries & SQL Injection: Never Concatenate Untrusted Input Into Code!',
        formula: 'Vulnerable: `"SELECT * FROM users WHERE name = \'" + raw + "\'"`   vs.   Safe Parameterized Query `("... WHERE name = ?", [raw])`',
        body: 'The exact same boundary principle that protects weather stations from `-999.0` protects banks and hospitals from hackers! When a web app glues untrusted user text directly into a SQL or shell command string (`"SELECT ... WHERE user = \'" + input + "\'"`), an attacker typing `\' OR \'1\'=\'1` tricks the database parser into treating **user data as executable control logic** (`CS7.7` code-as-data turned against you!). Parameterized queries (`?` placeholders) and strict boundary schema validators (like TypeScript `zod` or Python `Pydantic`) keep untrusted data strictly separated from code instructions.',
        dimensionalOrEngineeringNote:
          'Production CSV nuance: Real CSVs can contain quoted commas like `"Portland, OR",18.6`—so production code uses Python’s standard `csv` reader or JSON schemas rather than naive `.split(",")` when text fields can contain commas!',
      },
    },
    yourTurn: {
      title: 'Predict Lexicographic String Sorting vs. Integer Sorting',
      prompt:
        'Suppose a student forgets `int(...)` and calls `sorted(["10", "2", "100", "9"])` on raw string timestamps! Because strings compare character-by-character from left to right (`"1" < "2" < "9"`), which number’s string lands **LAST** (at index `3`)?',
      mathInput: {
        prompt: 'Which value (10, 2, 100, or 9) lands LAST when sorted alphabetically as strings?',
        placeholder: 'e.g. 9',
        acceptedAnswers: ['9', '"9"'],
        hint: 'Compare first characters `"1"`, `"1"`, `"2"`, `"9"`: `"9"` has the largest first character!',
        misconceptions: [
          {
            match: '100',
            feedback: '`100` is numerically largest, yet as a string `"100"` starts with `"1"`, placing `["10", "100", "2", "9"]` with `"9"` at the very end!',
          },
        ],
        fallbackFeedback: 'Alphabetically `["10", "100", "2", "9"]` puts `"9"` last because `"9" > "2" > "1"`.',
        successFeedback: '`"9"` lands after `"100"`! Anyone who has seen files sorted `chapter1, chapter10, chapter2, chapter9` has witnessed unparsed string sorting in the wild!',
      },
    },
    applyIt: {
      title: 'Representing Missing Values Cleanly (`None` vs. `0`)',
      prompt:
        'When a sensor station was offline between minutes `20` and `25` (`0` valid readings in window), why must `interval_stats` return `None` (`null` in JSON) for the average temperature rather than returning `0.0`?',
      quiz: {
        prompt: 'Why is overloading `0.0` as "no data" a classic scientific & systems bug?',
        allowRetry: true,
        options: [
          {
            id: 'ambig',
            label: 'Because `0.0°C` is the real physical freezing point of water! Returning `0.0` makes a power outage indistinguishable from a freezing winter morning, whereas `None` / `null` explicitly encodes absence of data.',
            isCorrect: true,
            feedback:
              'Golden data-modeling rule: never use an in-band domain number (`0`) to represent "missing"—use an explicit `None` / `Option` type!',
          },
          {
            id: 'faster',
            label: '`None` takes half as many CPU cycles to add as `0.0`.',
            isCorrect: false,
            feedback:
              'You cannot add `None + 5` (`TypeError`, which actually helps catch bugs early!)—the core reason is semantic unambiguity between `0°C` and "no measurement".',
          },
          {
            id: 'crash',
            label: 'Floating-point hardware cannot store `0.0`.',
            isCorrect: false,
            feedback:
              'IEEE-754 floats store `0.0` exact to every bit—the danger is confusing real `0.0°C` measurements with missing windows!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Memory Hierarchy, CPU Cache Lines & Data Locality',
        bridgeTitle: 'Next: Under the Hood of Silicon — Why Two `O(n)` Loops Can Differ in Speed by 20×!',
        explanation:
          'Big-O counts instructions, yet modern CPUs spend most of their time waiting on RAM—meet CPU caches and spatial locality!',
        targetLessonId: 'cs-m8-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m8-3',
    courseCode: 'CS8.3',
    unitId: 'cs-m8',
    title: 'Memory Hierarchy, CPU Cache Lines & Data Locality',
    centralQuestion:
      'If a 4 GHz CPU executes an addition in 0.25 nanoseconds while fetching one byte from main RAM takes ~80 nanoseconds (320× slower!), how do computers avoid sitting idle 99% of the time?',
    interactionSummary:
      'Explore memory trade-offs and 64-byte CPU cache-line footprint in the Space & Locality Lab.',
    observableOutcome:
      'Compare register, L1/L2/L3 cache, RAM, and SSD latencies, and explain why contiguous array scans (`spatial locality`) beat pointer-chased structures by 10–20× DESPITE identical `O(n)` Big-O.',
    prerequisiteIds: ['cs-m8-2', 'cs-c-3-1', 'cs-m5-7'],
    prerequisites: ['CS8.2 Boundary Parsing', 'CS4.1 Contiguous Arrays', 'CS5.7 Space Complexity'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Computer Architecture, Cache Hierarchy & Locality',
    buildDiscover: {
      title: 'Measure Memory Footprint & 64-Byte CPU Cache Lines',
      prompt:
        'Big-O (`CS5.1`) treats every memory read as `1` equal step—yet in real silicon, **L1 Cache (`~1 ns`) is ~80× faster than Main RAM (`~80 ns`)**! Whenever your CPU reads `array[0]`, hardware automatically pulls an entire **64-byte {{term:memory-locality|cache line}}** (`8` adjacent 64-bit numbers!) into L1 cache at once. Drag `n` in the Space & Cache Lab below!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'space-tradeoff',
        initialN: 4096,
        promptHint: 'Inspect how many 64-byte CPU cache lines hold n contiguous items vs. scattered heap allocations!',
      },
      insightCallout:
        'Scanning a contiguous array gets `7` "free" L1 cache hits after every `1` cache-line fetch (`87.5%+` hit rate + hardware prefetching), whereas chasing scattered pointers misses cache on almost EVERY hop!',
    },
    whyItWorks: {
      title: 'Temporal & Spatial Locality Across the Storage Pyramid',
      prompt:
        'Physics imposes a fundamental trade-off: **tiny memory close to the CPU core is blazing fast; huge memory far away takes longer for signals to travel**. Every computer bridges that gap with a pyramid of caches exploiting **{{term:memory-locality|locality}}**:',
      formulaReveal: {
        equation: 'Registers (~0.3 ns)  →  L1/L2 Cache (~1–4 ns, KB–MB)  →  Main RAM (~80 ns, GB)  →  NVMe SSD (~50,000 ns, TB)',
        caption: 'Spatial Locality = reading nearby addresses soon (contiguous arrays); Temporal Locality = reusing the same address soon (tight loop counters).',
      },
      workedExample: {
        title: 'Why Row-by-Row Matrix Sums Run ~10× Faster Than Column-by-Column Sums',
        problem:
          'A `4096 × 4096` matrix of 8-byte floats (`128 MB`, larger than L3 cache) is stored in **row-major order** (`row 0` contiguous in memory, then `row 1`, …). Compare summing row-by-row vs. column-by-column: BOTH execute `16,777,216` additions (`Θ(N²)`).',
        steps: [
          {
            expression: 'Row-by-row (`grid[r][c]` with `c` inner): steps `+8 bytes` sequentially → utilizes `8 / 8` floats per 64-byte cache line!',
            explanation: 'Hardware prefetcher predicts sequential stride `+1` and loads the next cache line BEFORE the CPU even asks for it!',
          },
          {
            expression: 'Column-by-column (`grid[r][c]` with `r` inner): jumps `+32,768 bytes` on every step → `1` float used, `7` floats wasted, evicting cache lines before reuse!',
            explanation: 'Identical `Θ(N²)` Big-O, identical arithmetic—yet `8×` more RAM stalls make column-wise ~10× slower in C, Rust, NumPy, and Java!',
          },
        ],
        takeaway:
          'Big-O chooses the right **asymptotic class** (`O(n log n)` vs. `O(n²)`); **cache locality** chooses the winning layout inside that class (contiguous arrays, B-trees, NumPy vectors, ECS game engines)!',
      },
      goDeeper: {
        title: 'Why Python `sum(list)` loses 50× to `numpy.sum(array)` — Boxing & Pointer Indirection',
        formula: 'Python `list`: Contiguous Pointers → Scattered 28-Byte `PyObject`s     vs.     NumPy `ndarray`: Raw Contiguous `float64`s!',
        body: 'Now you can understand the secret behind **NumPy, PyTorch, and GPU tensors**! In pure Python, `[1.0, 2.0, 3.0]` stores a contiguous array of *pointers*, where each pointer chases a separate 28-byte heap-allocated `PyFloatObject` (type tag + refcount + value)—causing pointer indirection + type-checking overhead on every element. A **NumPy array** packs raw 8-byte IEEE-754 `float64` numbers shoulder-to-shoulder in one flat C buffer, letting the CPU load **8 numbers per 64-byte cache line** and add **4 to 8 numbers in a single clock cycle** using **SIMD** (*Single Instruction, Multiple Data*) vector registers!',
        dimensionalOrEngineeringNote:
          'Human-timescale analogy: If `1 CPU cycle (0.3 ns)` = **1 second**, then L1 cache = **3 seconds**, Main RAM = **4 minutes**, NVMe SSD = **2 days**, and a cross-continent network packet (`50 ms`) = **5 YEARS**!',
      },
    },
    yourTurn: {
      title: 'Pack 64-Bit Floats Into One 64-Byte CPU Cache Line',
      prompt:
        'A standard x86/ARM CPU cache line transfers **`64` bytes** at once between RAM and L1 cache, and each `float64` number occupies **`8` bytes**. How many contiguous `float64` numbers ride into L1 cache together inside **one single 64-byte cache line**?',
      mathInput: {
        prompt: 'Compute 64 bytes / 8 bytes per float64:',
        placeholder: 'e.g. 8',
        acceptedAnswers: ['8'],
        hint: 'Divide `64` bytes per cache line by `8` bytes per `float64`.',
        misconceptions: [
          {
            match: '1',
            feedback: 'CPU hardware never fetches a lone 8-byte float by itself—it always pulls a full `64`-byte aligned block (`64 / 8 = 8` floats)!',
          },
        ],
        fallbackFeedback: '64 bytes ÷ 8 bytes/float = 8 contiguous float64 values per cache line.',
        successFeedback: '8 numbers per fetch! Reading `[0]` brings `[1..7]` into fast L1 cache automatically—that is spatial locality in one number.',
      },
    },
    applyIt: {
      title: 'Why Singly Linked Lists Lose to Contiguous Arrays in Practice',
      prompt:
        'Both iterating through a `1,000,000`-element contiguous array (`vector` / `ArrayList`) and iterating through a `1,000,000`-node singly linked list scattered across the heap have **`Θ(n)` linear Big-O time**. Why does the contiguous array typically finish **10× to 25× faster** on modern hardware?',
      quiz: {
        prompt: 'Identify the architectural reason contiguous `Θ(n)` beats pointer-chased `Θ(n)`:',
        allowRetry: true,
        options: [
          {
            id: 'cache',
            label: 'Contiguous elements pack densely into 64-byte cache lines with predictable sequential stride (triggering hardware prefetching), whereas each `node.next` pointer jump stalls ~80 ns on random RAM cache misses!',
            isCorrect: true,
            feedback:
              'Spot on! Even Bjarne Stroustrup (creator of C++) famously demonstrated benchmarks where contiguous `std::vector` crushes `std::list` because of cache locality!',
          },
          {
            id: 'bigo',
            label: 'Linked list traversal is actually `O(n²)` while array traversal is `O(n)`.',
            isCorrect: false,
            feedback:
              'Both execute `n` steps (`Θ(n)`)—the 10–25× gap comes from the ~80× hardware latency multiplier between L1 cache hits and RAM cache misses!',
          },
          {
            id: 'binary',
            label: 'Summing an unsorted array uses binary search to skip elements.',
            isCorrect: false,
            feedback:
              'Summing every element must touch all `n` elements (`Ω(n)`); contiguous layout makes each touch ~1 ns instead of ~80 ns!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Concurrency, Race Conditions & Locks',
        bridgeTitle: 'Next: Multi-Core Power & Its Trap — Concurrency & Race Conditions!',
        explanation:
          'Modern chips pack 8 to 128 CPU cores—see how two threads updating one shared variable can silently lose money without a lock!',
        targetLessonId: 'cs-m8-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m8-4',
    courseCode: 'CS8.4',
    unitId: 'cs-m8',
    title: 'Concurrency, Race Conditions & Mutual Exclusion',
    centralQuestion:
      'How can two CPU threads each add `+$10` to a `$100` bank account and end up with `$110` instead of `$120`—even when every single line of code looks right?',
    interactionSummary:
      'Step through an interleaved vs. mutex-serialized two-thread `balance = balance + 10` simulation to watch a Lost Update race condition happen live.',
    observableOutcome:
      'Explain why `x = x + 1` is a 3-step `Read → Modify → Write` sequence, diagnose race conditions on shared mutable state, and protect critical sections with locks/atomics without causing deadlock.',
    prerequisiteIds: ['cs-m8-3', 'cs-m1-2', 'cs-m4-3'],
    prerequisites: ['CS8.3 Memory Hierarchy', 'CS1.2 Program State', 'CS4.3 Shared Mutability'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Concurrency, Race Conditions, Locks & Deadlock',
    buildDiscover: {
      title: 'Watch Two Interleaved Threads Lose `$10` in Plain Sight',
      prompt:
        '`balance = balance + 10` looks like *one* step in Python, yet on the CPU it is **THREE** separate steps: **(1) Read `balance` into a register**, **(2) Add `10`**, **(3) Write back to `balance`**! Step through `interleaved_race()` vs. `locked_serial()` below to see a **{{term:concurrency-race|race condition}}** vaporize `$10`!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def interleaved_race(initial):
    bal = initial
    # Thread A reads bal (100) BEFORE Thread B finishes:
    reg_a = bal
    # OS switches! Thread B ALSO reads bal (still 100!):
    reg_b = bal
    bal = reg_a + 10
    bal = reg_b + 10
    return bal

def locked_serial(initial):
    bal = initial
    reg_a = bal
    bal = reg_a + 10
    reg_b = bal
    bal = reg_b + 10
    return bal

print(interleaved_race(100), locked_serial(100))`,
        pauseBeforeStep: 10,
        predictQuestion:
          'In `interleaved_race(100)`, BOTH `reg_a` and `reg_b` read `100` before either wrote back! What will `interleaved_race(100)` return vs. `locked_serial(100)`?',
        predictOptions: [
          {
            id: '110-120',
            label: '`110` vs. `120`! Thread B overwrote Thread A’s `110` with its own stale `100 + 10 = 110` — a classic "Lost Update" race condition!',
            isCorrect: true,
            feedback:
              'Chillingly clear! Nothing crashed, no exception fired, and `$10` vanished purely because two threads interleaved inside a non-atomic Read–Modify–Write!',
          },
          {
            id: '120-120',
            label: '`120` and `120` — addition is commutative so thread order never matters.',
            isCorrect: false,
            feedback:
              'Math addition is commutative when done one after another (`locked_serial`), NOT when both threads read the same stale `100` before writing!',
          },
        ],
        promptHint: 'Look at line 6: reg_b reads 100 BEFORE line 7 writes 110!',
      },
      insightCallout:
        'A **{{term:concurrency-race|race condition}}** requires TWO ingredients at once: **(1) Concurrency** + **(2) Shared Mutable State**. Remove EITHER (use a **Mutex Lock / Atomic** OR use **Immutable Message Passing**) and the race disappears!',
    },
    whyItWorks: {
      title: 'Atomicity, Mutex Locks & Deadlock Lock-Ordering',
      prompt:
        'An operation is **atomic** if no other thread can observe or interrupt it halfway through. A **Mutex (`Mutual Exclusion Lock`)** ensures at most ONE thread enters a critical section at a time—while careless multi-lock acquisition creates a new hazard called **{{term:concurrency-race|deadlock}}**:',
      formulaReveal: {
        equation: 'Critical Section:  lock.acquire()  →  Read–Modify–Write  →  lock.release()     [Serializes Concurrent Updates]',
        caption: 'Deadlock Prevention: If Thread 1 locks (A then B) and Thread 2 locks (B then A), they freeze forever — ALWAYS acquire locks in a single global order (min ID → max ID)!',
      },
      workedExample: {
        title: 'Transferring `$50` Between Account `#7` and Account `#3` Without Deadlock',
        problem:
          'Alice transfers `$50` from `#7 → #3` at the exact microsecond Bob transfers `$20` from `#3 → #7`. How do we lock both accounts without freezing?',
        steps: [
          {
            expression: 'Broken (`lock(from)` then `lock(to)`): Alice holds `#7` waiting for `#3` WHILE Bob holds `#3` waiting for `#7` → **DEADLOCK**!',
            explanation: 'Circular wait: neither thread can ever advance or release the lock the other needs.',
          },
          {
            expression: 'Safe Global Order (`first, second = min(a, b), max(a, b)`): BOTH Alice and Bob try locking **`#3` first, then `#7`**!',
            explanation: 'Whoever grabs `#3` first cleanly acquires `#7`, completes the transfer, and releases both so the second thread runs right after!',
          },
        ],
        takeaway:
          'Database ACID transactions, airline seat booking (preventing double-selling Seat `14A`!), OS kernels, and multi-core web servers all rely on atomic transactions, mutexes, or immutable queues!',
      },
      goDeeper: {
        title: 'Therac-25 & Amdahl’s Law: Life-Critical Concurrency & Parallel Speedup Limits',
        formula: 'Amdahl’s Law:   Max Speedup(P cores)  =  1 / ( S  +  (1 − S) / P )   ≤   1 / S  (Serial Fraction Bottleneck!)',
        body: 'Two university-level lessons every systems engineer remembers for life: **(1) Safety**: In the mid-1980s, a subtle shared-variable race condition in the **Therac-25** medical radiation machine caused operator edits typed within an 8-second window to bypass hardware-replaced software safety checks—turning concurrency verification (and Rust’s compile-time *fearless concurrency* ownership rules!) into a core pillar of software engineering. **(2) Amdahl’s Law** (Gene Amdahl, 1967): If `S = 10%` of your program must run serially (e.g., inside a single global lock), even **1,000,000 CPU cores** can NEVER speed your program up by more than `1 / 0.10 = 10×`!',
        dimensionalOrEngineeringNote:
          'Why concurrency bugs are called "Heisenbugs": Adding a `print()` statement changes thread timing just enough to make a 1-in-10,000 race condition vanish during debugging—only to reappear in production!',
      },
    },
    yourTurn: {
      title: 'Apply Amdahl’s Law to Multi-Core Speedup',
      prompt:
        'Suppose **`20%`** (`S = 0.20`) of a program’s work is strictly sequential (inside a single lock), while the remaining `80%` parallelizes across **infinite** CPU cores (`(1 - S) / ∞ → 0`). By Amdahl’s Law `Max Speedup = 1 / S`, what is the **maximum possible speedup multiplier** (`1 / 0.20`) even with infinite cores?',
      mathInput: {
        prompt: 'Compute maximum speedup 1 / 0.20:',
        placeholder: 'e.g. 5',
        acceptedAnswers: ['5', '5x', '5.0'],
        hint: 'Divide `1` by the serial fraction `0.20` (`1 / 0.20 = 5`).',
        misconceptions: [
          {
            match: '80',
            feedback: '`80%` is the parallelizable portion; the `20%` serial portion still takes `0.20` of original runtime (`1 / 0.20 = 5×` max speedup)!',
          },
        ],
        fallbackFeedback: 'Apply Amdahl’s ceiling: 1 / 0.20 = 5× maximum speedup.',
        successFeedback: '5× ceiling—even on a million-core supercomputer! Keeping critical sections tiny (or lock-free/sharded) shrinks `S` so cores actually scale.',
      },
    },
    applyIt: {
      title: 'Prevent Double-Booking the Last Concert Ticket',
      prompt:
        'Only **`1`** front-row ticket remains (`seats_left == 1`). Two fans click **Buy** within 0.2 milliseconds on two web-server threads. Both run `if seats_left > 0:` before either executes `seats_left = seats_left - 1`. What happens without an atomic transaction or row lock, and how do you fix it?',
      quiz: {
        prompt: 'Diagnose the Time-of-Check to Time-of-Use (TOCTOU) race and its fix:',
        allowRetry: true,
        options: [
          {
            id: 'atomic',
            label: 'Without atomicity, BOTH threads pass `seats_left > 0`, selling 2 tickets for 1 chair (`seats_left = -1`)! Fix by executing the check-and-decrement inside ONE atomic database transaction / mutex lock.',
            isCorrect: true,
            feedback:
              'Spot on! In SQL, `UPDATE events SET seats_left = seats_left - 1 WHERE id = 42 AND seats_left > 0` makes the check + decrement one indivisible atomic step!',
          },
          {
            id: 'sleep',
            label: 'Add `time.sleep(0.1)` before decrementing so threads never collide.',
            isCorrect: false,
            feedback:
              'Adding `sleep()` actually WIDENS the race window between `if seats_left > 0` and decrementing, making double-booking even worse!',
          },
          {
            id: 'impossible',
            label: 'Web servers only handle one user per second so two requests never overlap.',
            isCorrect: false,
            feedback:
              'Production servers handle thousands of concurrent requests simultaneously across multiple threads and machines!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Internet Protocols: Packets, DNS, TCP/IP & HTTP',
        bridgeTitle: 'Next: Crossing the Planet in Milliseconds — How the Internet Actually Works!',
        explanation:
          'Follow a request from your browser through DNS, TCP packets, HTTP validation, storage, and JSON response.',
        targetLessonId: 'cs-m8-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m8-5',
    courseCode: 'CS8.5',
    unitId: 'cs-m8',
    title: 'How the Internet Works: Packets, DNS, TCP/IP & HTTP Pipelines',
    centralQuestion:
      'What actually happens in the 40 milliseconds between clicking a button in an app and receiving clean JSON back across an unreliable global network of routers?',
    interactionSummary:
      'Send Valid, Empty-Window, Invalid-Range, and Blank-Station HTTP requests through the live 5-Stage Server Pipeline Tracer.',
    observableOutcome:
      'Explain layered internet encapsulation (`DNS → IP Packets → TCP Reliability → TLS Encryption → HTTP Status Contracts`) and trace server request validation (`200` vs. `400`).',
    prerequisiteIds: ['cs-m8-4', 'cs-m2-4', 'cs-m6-7'],
    prerequisites: ['CS8.4 Concurrency', 'CS2.4 Public-Key Crypto', 'CS6.7 Shortest-Path Routing'],
    difficulty: 'Intermediate',
    standardsTag: '1st-Year University CS · Network Protocol Stack & HTTP API Architecture',
    buildDiscover: {
      title: 'Trace Valid, Empty & Rejected HTTP Requests End-to-End',
      prompt:
        'Once **{{term:network-protocol|DNS, TCP/IP, and TLS}}** deliver your request to a server, clean backend architecture runs a crisp pipeline: **`Request → Validate → Storage Query → Format → HTTP Response`**. Click all 4 scenarios (**Valid Query**, **Empty Window**, **Invalid Range**, **Blank Station**) below and watch where bad requests get stopped!',
      widget: {
        type: 'cs-request-trace',
        initialStation: 'north-ridge',
        initialStart: 10,
        initialEnd: 14,
        promptHint: 'Compare HTTP 200 (with data), HTTP 200 (empty count=0, average_c=null), and HTTP 400 (fast validation rejection before touching storage)!',
      },
      insightCallout:
        'Notice Stage 2 (**Validate**): an upside-down window `start=20, end=10` returns **HTTP `400 Bad Request`** immediately—saving database load and telling the client *exactly* what to fix!',
    },
    whyItWorks: {
      title: 'Layered Abstraction: How 5 Protocols Cooperate on Every Click',
      prompt:
        'No single engineer holds everything from subsea laser pulses to React JSON in their head at once—the internet scales to billions of devices through **layered {{term:network-protocol|protocol abstraction}}**:',
      formulaReveal: {
        equation: 'DNS (Name → IP)  →  IP (Best-Effort Packet Hops)  →  TCP (Sequence #s, ACKs & Retries)  →  TLS (`CS2.4` Lock)  →  HTTP (`GET`/`POST` + JSON)',
        caption: 'HTTP Status Families: 2xx = Success (200 OK), 4xx = Client Input Error (400 Bad Request, 404 Not Found), 5xx = Server Crash/Bug (500)!',
      },
      workedExample: {
        title: 'Reassembling Out-of-Order Packets Over Unreliable Wires',
        problem:
          'A `3,000`-byte weather report splits into `3` IP packets (`#1, #2, #3`). Router congestion drops `#2` and delivers `#3` before `#1`. How does TCP hand HTTP a clean, ordered JSON string?',
        steps: [
          {
            expression: 'IP Layer (Best-Effort): routes each packet independently across dynamic graph hops (`CS6.7`) — fast, stateless, zero delivery guarantee!',
            explanation: 'Keeping core internet routers stateless (Vint Cerf & Bob Kahn’s 1974 **End-to-End Principle**) lets cables fail and reroute mid-conversation!',
          },
          {
            expression: 'TCP Layer (At Endpoints): sees `#1` and `#3`, notices gap `#2` (`timeout / duplicate ACK`), retransmits `#2`, and sorts `#1 + #2 + #3` in order!',
            explanation: 'By the time HTTP reads the socket, out-of-order and dropped packets are 100% healed transparently!',
          },
        ],
        takeaway:
          'Notice how our entire CS course converges inside one web click: **Bits &UTF-8 (`CS2.2`) + Public-Key TLS (`CS2.4`) + Graph Routing (`CS6.7`) + Boundary Validation (`CS8.2`)**!',
      },
      goDeeper: {
        title: 'Idempotency & Retries: Why Clicking "Refresh" Doesn’t Charge Your Credit Card Twice!',
        formula: 'Idempotent Operation:  Applying f(x) Once  ==  Applying f(x) k Times  (Safe to Retry on Timeout!)',
        body: 'Suppose your phone sends `"Pay $50"` over spotty Wi-Fi, the server charges `$50`, and the confirmation `ACK` packet drops in a tunnel! Your app times out—did the payment succeed or fail (*The Two Generals Problem*)? If the app blindly sends a brand-new `"Pay $50"` POST, you get charged **$100**! Production APIs (Stripe, AWS, banks) solve this with **Idempotency Keys**: the client attaches one unique `request_id = "req_98a7"` (`CS4.7` hash table on the server!). `GET /readings` is naturally **idempotent** (reading data 3 times changes nothing); attaching `request_id` makes `POST /charge` idempotent too—if `"req_98a7"` arrives a second time on retry, the server returns the cached receipt without charging again!',
        dimensionalOrEngineeringNote:
          'Speed-of-light floor: Light in glass fiber travels at `~200,000 km/s`—so a New York ↔ Tokyo round trip (`~22,000 km`) physically CANNOT take less than `110 ms`, which is why Content Delivery Networks (CDNs) cache assets near users!',
      },
    },
    yourTurn: {
      title: 'Distinguish HTTP `200`, `400`, and `500` Status Codes',
      prompt:
        'A mobile app sends `GET /readings?station=north-ridge&start=25&end=10` (an invalid backwards window where `start > end`). Which numeric HTTP status code (`200`, `400`, or `500`) should the server’s validation stage return?',
      mathInput: {
        prompt: 'Enter the 3-digit HTTP status code for malformed/invalid client input (200, 400, or 500):',
        placeholder: 'e.g. 400',
        acceptedAnswers: ['400'],
        hint: '`200` = valid request succeeded; `400` = client sent invalid request parameters; `500` = server crashed unexpectedly.',
        misconceptions: [
          {
            match: '500',
            feedback: '`500` means YOUR server crashed with an unhandled bug! When the caller sends invalid parameters (`start > end`), return `400` (`Bad Request`).',
          },
          {
            match: '200',
            feedback: 'Returning `200 OK` on an impossible `start=25, end=10` hides a bug in the client’s code—return `400` so the caller sees the invalid range immediately!',
          },
        ],
        fallbackFeedback: 'Invalid client input parameters return HTTP `400` (Bad Request).',
        successFeedback: 'HTTP `400`! Clear `200` vs. `400` vs. `500` contracts let monitoring dashboards distinguish user typos from real server outages instantly.',
      },
    },
    applyIt: {
      title: 'TCP vs. UDP: Reliability vs. Live Latency',
      prompt:
        'TCP guarantees 100% ordered delivery by pausing to retransmit any dropped packet, whereas **UDP** sends lightweight packets with **zero retransmission delay**. Which pairing best matches real internet engineering?',
      quiz: {
        prompt: 'Match TCP vs. UDP to Banking/Web APIs vs. Live 60-fps Video Calls / Multiplayer Games:',
        allowRetry: true,
        options: [
          {
            id: 'both-udp',
            label: 'Use UDP for bank wire transfers and source-code downloads so bytes arrive faster even if 2% vanish.',
            isCorrect: false,
            feedback:
              'Dropping 1 byte of a bank transfer or `.zip` binary corrupts the entire payload!',
          },
          {
            id: 'match',
            label: 'Use reliable TCP (or QUIC streams) for web APIs, banking, and file downloads where every byte matters; use low-latency UDP for live voice/video/gaming where waiting 200 ms for an old dropped frame freezes the live stream!',
            isCorrect: true,
            feedback:
              'Spot on! In a live Zoom call or game, a frame from 250 ms ago is already obsolete—skipping straight to the newest frame beats freezing!',
          },
          {
            id: 'dns-tcp',
            label: 'IP routers refuse to carry UDP packets across fiber-optic cables.',
            isCorrect: false,
            feedback:
              'Both TCP and UDP ride directly inside standard IP packets across the exact same routers!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Storage Engines, Range Queries & Gap Detection',
        bridgeTitle: 'Next: Inside the Storage Stage — `O(R + W)` Gap Detection & Database Indexes!',
        explanation:
          'Write the high-speed Python storage helpers that power interval analytics and outage gap detection right before the Capstone!',
        targetLessonId: 'cs-m8-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m8-6',
    courseCode: 'CS8.6',
    unitId: 'cs-m8',
    title: 'Storage Engines, Range Queries & O(R + W) Gap Detection',
    centralQuestion:
      'How do you detect every missing minute across a telemetry window `[start, end]` in linear `O(R + W)` time—completely immune to scrambled rows and duplicate retries?',
    interactionSummary:
      'Implement set-accelerated `find_missing_minutes(readings, start_min, end_min)` in Python and pass scrambled, duplicate, and out-of-window tests.',
    observableOutcome:
      'Combine `O(1)` hash-set indexing with inclusive interval scans to achieve `O(R + W)` gap detection, and explain how databases accelerate `[start, end]` range queries with B+ tree indexes.',
    prerequisiteIds: ['cs-m8-5', 'cs-m4-6', 'cs-m6-2'],
    prerequisites: ['CS8.5 Internet Pipelines', 'CS4.6 Sets & Hashing', 'CS6.2 Search Trees'],
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Storage Indexing, Range Queries & Modular Contracts',
    buildDiscover: {
      title: 'Code `O(R + W)` Set-Indexed Gap Detection in Python',
      prompt:
        'Radio retries create **duplicate minutes**, network delays **scramble arrival order**, and solar storms drop **missing minutes**! Naive nested-loop gap checking scans all `R` readings for each of `W` window minutes (`O(R · W)`). Build `seen = set()` once (`CS4.6`) below to solve `find_missing_minutes` in **`O(R + W)` linear time**!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def find_missing_minutes(readings, start_min, end_min):
    seen = set()
    for row in readings:
        seen.add(row[0])
    missing = []
    # Loop m from start_min to end_min INCLUSIVE and append if m not in seen:
    pass
    return missing`,
        editorHint:
          'Replace `pass` with:\n    for m in range(start_min, end_min + 1):\n        if m not in seen:\n            missing.append(m)',
        functionTest: {
          fnName: 'find_missing_minutes',
          cases: [
            {
              label: 'Scrambled + duplicate minute 10 in [10, 14] → [13]',
              args: [[[14, 18.6], [10, 17.2], [10, 17.2], [12, 17.9], [11, 17.5]], 10, 14],
              expected: [13],
            },
            {
              label: 'Empty dataset [] in [5, 7] → [5, 6, 7]',
              args: [[], 5, 7],
              expected: [5, 6, 7],
            },
            {
              label: 'Out-of-window rows [1, 99] ignored cleanly in [10, 11] → []',
              args: [[[1, 9.0], [10, 15.0], [11, 15.2], [99, 20.0]], 10, 11],
              expected: [],
            },
          ],
        },
        promptHint: 'Watch the inclusive upper bound: range(start_min, end_min + 1)!',
      },
      insightCallout:
        'Three bugs defeated in 7 lines: **(1)** `seen = set()` ignores duplicates automatically, **(2)** `O(1)` lookup avoids `O(R · W)` slowdowns, and **(3)** stepping `m` upward guarantees `missing` comes out **already sorted**!',
    },
    whyItWorks: {
      title: 'Hash Set vs. B+ Tree Index: Matching Indexes to Query Shapes',
      prompt:
        'Look at how two {{term:data-structure|storage index structures}} from earlier modules team up inside real time-series databases (PostgreSQL, InfluxDB, SQLite):',
      formulaReveal: {
        equation: 'Exact Timestamp / Gap Lookup: Hash Set O(1)     |     Range Query [start, end] on N Rows: B+ Tree O(log N + K)',
        caption: 'Inclusive Fencepost Count: [start_min, end_min] contains (end_min − start_min + 1) integer minutes — never end_min − start_min!',
      },
      workedExample: {
        title: 'Why `"Expected Count − len(rows)"` Fails Silently on Real Telemetry',
        problem:
          'A junior developer checks whether `[10, 12]` (`3` minutes) has missing data by testing `if len(rows_in_window) == 3: return "No gaps!"`. Construct a 3-row input that fools their check!',
        steps: [
          {
            expression: 'Feed `rows_in_window = [[10, 17.2], [10, 17.2], [12, 17.9]]` (minute `10` sent twice on retry; minute `11` missing!).',
            explanation: '`len(rows_in_window)` equals `3`, yet minute `11` is 100% MISSING because duplicate minute `10` masked the gap!',
          },
          {
            expression: 'With `seen = {10, 12}`, `11 not in seen` catches missing minute `11` every single time!',
            explanation: 'Good data-structure choice (`set` of unique timestamps) makes code simultaneously faster AND immune to duplicate-row bugs.',
          },
        ],
        takeaway:
          'With `sort_readings`, `interval_stats`, and `find_missing_minutes` crystal clear, you have every building block ready for the University Capstone (`CS8.7`)!',
      },
      goDeeper: {
        title: 'Write-Ahead Logs (WAL) & B+ Trees: How Databases Never Lose Data When Power Cuts Out',
        formula: 'Append-Only WAL on Disk (Sequential O(1))  +  B+ Tree Page Index (O(log_B N))  =  ACID Durability + Speed',
        body: 'How does PostgreSQL or SQLite answer `SELECT AVG(temp) FROM readings WHERE minute BETWEEN 1000 AND 1060` across **100,000,000** rows in `0.2 ms`—and survive someone yanking the power cord mid-write? Two classic CS ideas work in tandem: **(1)** an append-only **Write-Ahead Log (WAL)** writes every incoming row sequentially to disk first (`spatial locality`, `CS8.3`—so crash recovery simply replays the log!), and **(2)** a **B+ Tree index** (`CS6.2`) jumps to `minute = 1000` in **4 page reads** (`log₂₅₆ 100,000,000 ≈ 3.3`) and scans forward along linked leaf pages to `1060` in `O(log N + K)` time!',
        dimensionalOrEngineeringNote:
          'Fencepost check (`CS1.6`): Window `[10, 15]` spans minutes `10, 11, 12, 13, 14, 15`—that is `15 − 10 + 1 = 6` minutes, which is why Python’s half-open `range` needs `range(start, end + 1)`!',
      },
    },
    yourTurn: {
      title: 'Fencepost Count & Outage Percentage',
      prompt:
        'Across the inclusive 1-hour observation window **`[0, 59]`** (`59 - 0 + 1 = 60` total minutes), `find_missing_minutes(readings, 0, 59)` returns **`9`** missing minutes. What **percentage** of the hour was missing?',
      mathInput: {
        prompt: 'Enter the missing outage percentage (9 out of 60 minutes):',
        placeholder: 'e.g. 15',
        unitSuffix: '%',
        acceptedAnswers: ['15', '15%', '15.0'],
        hint: 'Compute `(9 / 60) × 100 = 15%`.',
        misconceptions: [
          {
            match: '9',
            feedback: '`9` is the raw count of missing minutes; divide `9 / 60 × 100` to express it as a percentage (`15%`)!',
          },
        ],
        fallbackFeedback: 'Compute (9 / 60) × 100 = 15%.',
        successFeedback: 'Exactly `15%` outage (`9 / 60`)! And notice why `[0, 59]` has `59 - 0 + 1 = 60` inclusive minutes.',
      },
    },
    applyIt: {
      title: 'Consistent Return Shapes Across Empty & Non-Empty Queries',
      prompt:
        'When `interval_stats(readings, start, end)` finds zero readings in `[start, end]`, why is returning the 4-element list **`[0, None, None, None]`** much cleaner API design than returning the string **`"Empty interval"`**?',
      quiz: {
        prompt: 'Evaluate consistent return contracts (`[int, float|None, float|None, float|None]`) vs. mixed string returns:',
        allowRetry: true,
        options: [
          {
            id: 'str-fast',
            label: 'Python raises a syntax error if a function has two `return` statements.',
            isCorrect: false,
            feedback:
              'Multiple `return` statements (like early guard clauses, `CS3.2`) are completely valid and idiomatic Python!',
          },
          {
            id: 'contract',
            label: 'Callers can safely unpack `count, lo, hi, avg = interval_stats(...)` on EVERY call without crashing on a surprise 14-character string!',
            isCorrect: true,
            feedback:
              'Clean modular contract! Predictable return types keep callers simple and eliminate cascading `ValueError` / `TypeError` crashes.',
          },
          {
            id: 'zero',
            label: 'Returning `[0, 0, 0, 0]` is better because `0` never confuses callers.',
            isCorrect: false,
            feedback:
              'As we saw in `CS8.2`, `0°C` is a real freezing temperature—`[0, None, None, None]` keeps both the shape consistent AND absence explicit!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'University Capstone: Odyssey Field Station Software',
        bridgeTitle: 'Final Capstone (CS8.7): Build & Battle-Test the Odyssey Field Station Software!',
        explanation:
          'Put your entire Computer Science journey to the test—engineer the 3-function station suite AND craft adversarial datasets that catch 4 subtle bugs!',
        targetLessonId: 'cs-c-5-9',
      },
    ],
  }),

  // ==========================================================================
  // CAPSTONE LESSON (CS8.7 — preserved ID 'cs-c-5-9' for cross-subject links!)
  // ==========================================================================
  buildCsCourseLesson({
    id: 'cs-c-5-9',
    courseCode: 'CS8.7',
    unitId: 'cs-m8',
    badgeLabel: 'CS8.7 · University Capstone',
    title: 'Capstone: Build & Battle-Test the Odyssey Field Station Software',
    centralQuestion:
      'Can you engineer verified `O(n log n)` / `O(R + W)` telemetry software for scrambled, lossy `minute,temperature_c` logs—AND craft adversarial test datasets that expose subtle bugs in other engineers’ code?',
    interactionSummary:
      'Write, debug, and verify the 3-function Python Field Station suite across 6 edge-case checks, then switch to the Adversarial Tester to break 4 buggy implementations.',
    observableOutcome:
      'Deliver verified, non-destructive Python software for chronological ordering, inclusive interval statistics, and set-indexed gap detection, and construct minimal counterexample test suites.',
    prerequisiteIds: ['cs-m8-6'],
    prerequisites: ['CS8.6 Storage & Gap Detection'],
    durationMinutes: 8,
    difficulty: 'Honors',
    standardsTag: '1st-Year University CS · Full-Curriculum Software & Verification Capstone',
    buildDiscover: {
      title: 'Part 1 — Engineer, Debug & Verify the Field Station Suite',
      prompt:
        'Welcome to the **Odyssey Field Station Capstone**! Remote alpine sensors beam back `minute,temperature_c` rows with **scrambled order, duplicate retries, missing outage minutes, empty windows, and sub-zero temperatures**. In **1. Code & Verify** below, try clicking **Load Buggy Draft to Debug** to watch real edge-case tests fail—then repair all three functions (`sort_readings`, `interval_stats`, `find_missing_minutes`) until **6 / 6 automated checks pass**!',
      widget: {
        type: 'cs-field-station',
        initialTab: 'code-runner',
        promptHint: 'Click Load Buggy Draft to inspect classic off-by-one, ZeroDivisionError, and max=0 bugs — then pass all 6 / 6 tests!',
      },
      insightCallout:
        'Look at what lives inside your 25 lines of clean Python: **invariants & edge cases (`CS1`)**, **Boolean guards (`CS2–CS3`)**, **non-destructive lists & `O(1)` sets (`CS4`)**, **`O(n log n)` sorting (`CS5`)**, and **boundary contracts (`CS8`)**!',
    },
    whyItWorks: {
      title: 'Full-Stack Complexity & Correctness Audit of Your Capstone',
      prompt:
        'A university-level software engineer doesn’t just say *"it passed my sample run"*—they can state the **exact complexity, memory contract, and invariants** of every function in their system:',
      formulaReveal: {
        equation: 'sort_readings: O(n log n) non-destructive  |  interval_stats: O(n) inclusive + None guard  |  find_missing_minutes: O(R + W) set-indexed',
        caption: 'Total Pipeline Guarantee: Handles empty logs, negative temperatures, duplicate timestamps, and scrambled packets without mutating caller data!',
      },
      workedExample: {
        title: 'Four Classic Bugs Defeated by Your Capstone Architecture',
        problem:
          'Audit why naive implementations fail in the field while your verified 3-function design holds firm.',
        steps: [
          {
            expression: 'Bug A (Assumes Sorted) & Bug B (`< end` Off-by-One): defeated by `sorted(readings)` + explicit `start <= m and m <= end`!',
            explanation: '`sorted()` returns a fresh list (`CS4.3` non-destructive) and `<=` preserves exact boundary observations (`CS1.6`).',
          },
          {
            expression: 'Bug C (`len == 0` Crash) & Bug D (Duplicates / `max = 0`): defeated by `[0, None, None, None]` guard, `vals[0]` init, and `seen = set()`!',
            explanation: 'Initializing `lo = hi = vals[0]` handles `-25.0°C` polar nights, and `seen = set()` prevents duplicate retries from masking missing minutes!',
          },
        ],
        takeaway:
          'Clean contracts + matched data structures + adversarial boundary verification = software other scientists and engineers can stake missions on!',
      },
      goDeeper: {
        title: 'Scaling Your Field Station From 1,000 Rows to 10 Billion Planetary Readings',
        formula: 'Pre-Sorted Log + Binary Search (`bisect_left` / B+ Tree):  Interval Query Drops From O(N) Scan to O(log N + K)!',
        body: 'What changes if Odyssey scales from **1 station logging 1 hour** to **10,000 stations logging every second for 10 years** (`3 × 10¹²` rows)? Notice how every module you mastered unlocks the next scale tier: **(1)** Once `sort_readings` orders a partition, **Binary Search (`CS5.3`)** jumps straight to `start_min` in `~30` comparisons instead of scanning millions of earlier rows; **(2)** Pre-computing prefix sums / segment trees (`CS6.1`–`CS7.3`) answers *any* `[start, end]` sum or min/max query in **`O(log N)`** time even across decade-wide windows; and **(3)** Partitioning stations across servers with **idempotent HTTP APIs (`CS8.5`)** and **cache-friendly columnar arrays (`CS8.3`)** powers real planetary observatories like NOAA and NASA!',
        dimensionalOrEngineeringNote:
          'Cross-discipline Odyssey bridge: Pair this software pipeline with **EE (`E6.8` sensor conditioning)**, **CE (`CE6.8` embedded CPU firmware)**, **Chemistry (`C6.8` probe calibration)**, and **Physics (`P6.8` buoy station)**!',
      },
    },
    yourTurn: {
      title: 'Part 2 — Switch to Adversarial Tester & Break 4 Buggy Solutions!',
      prompt:
        'Now flip hats from builder to **adversarial verifier**! In **2. Invent Test Dataset** below, craft custom `minute,temperature_c` CSV inputs and `[start_min, end_min]` windows to expose hidden flaws in 4 other implementations (**Bug A: Assumes Sorted**, **Bug B: Off-by-One End**, **Bug C: Empty-Window Crash**, **Bug D: Duplicates / All-Negative Temps**). Then answer the test-suite design question below!',
      widget: {
        type: 'cs-field-station',
        initialTab: 'adversarial-tester',
        promptHint: 'Test scrambled rows, a reading right on end_min, an empty [start, end] window, and all-negative temps + duplicate timestamps!',
      },
      quiz: {
        prompt: 'Why can NO single `(CSV, start_min, end_min)` test run simultaneously expose BOTH "Bug C (Empty-Window Crash)" AND "Bug D (All-Negative Temps in Window)"?',
        allowRetry: true,
        options: [
          {
            id: 'mut-excl',
            label: 'Because a single query window `[start_min, end_min]` cannot simultaneously contain `0` readings (empty) AND `≥ 1` negative readings — proving why real software requires a multi-case TEST SUITE!',
            isCorrect: true,
            feedback:
              'Master-level insight! One adversarial non-empty case catches Bugs A + B + D at once, and a second empty-window query catches Bug C—2 surgical tests expose all 4 bugs!',
          },
          {
            id: 'neg-zero',
            label: 'Because Python treats negative floats as empty lists.',
            isCorrect: false,
            feedback:
              '`[-12.5]` has `len == 1` (non-empty); "0 items in window" and "negative items in window" are mutually exclusive partitions (`CS8.1`)!',
          },
          {
            id: 'sorted',
            label: 'Because CSV text cannot contain minus signs.',
            isCorrect: false,
            feedback:
              '`float("-12.5")` parses negative temperatures cleanly—you simply need two distinct test cases in your suite!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Course Synthesis: Defend Your Engineering Trade-Offs',
      prompt:
        'At design review, a teammate asks: *"Our sensor hardware spec says 1 packet arrives every 60 seconds in order—why did you spend extra lines sorting with `sorted()`, building a `set` for missing minutes, and returning `[0, None, None, None]` on empty windows?"* Which response reflects 1st-year university Computer Science mastery?',
      quiz: {
        prompt: 'Select the strongest systems & algorithmic justification:',
        allowRetry: true,
        options: [
          {
            id: 'style',
            label: 'More data structures always make code look more impressive in code review.',
            isCorrect: false,
            feedback:
              'Good engineering adds zero gratuitous complexity—every structure here solves a concrete failure mode or scaling bottleneck!',
          },
          {
            id: 'mastery',
            label: 'Real networks reorder and duplicate packets (`CS8.5`), outages create empty windows where `None` prevents confusing "no data" with `0°C` (`CS8.2`), `sorted()` preserves caller data (`CS4.3`), and `set` guarantees `O(R + W)` gap detection immune to duplicates (`CS4.6`, `CS8.6`)!',
            isCorrect: true,
            feedback:
              'Computer Science curriculum complete! From a Peanut-Butter Robot (`CS1.1`) and Caesar wheels (`CS2.3`) through Python, Hash Tables, Merge Sort, Dijkstra, Dynamic Programming, Turing’s Halting Problem, and Systems Architecture—congratulations!',
          },
          {
            id: 'brute',
            label: 'Using `set` changes sorting from `O(n log n)` to `O(1)` for all inputs.',
            isCorrect: false,
            feedback:
              'Comparison sorting still requires `Ω(n log n)` (`CS5.6`); `set` specifically accelerates membership and gap detection from `O(R · W)` to `O(R + W)`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Computer Engineering: Transistors, Logic Gates & Building a CPU',
        bridgeTitle: 'Explore Computer Engineering: Build the Silicon CPU That Runs Your Code!',
        explanation:
          'Drop beneath assembly and cache lines to wire MOSFET switches, binary adders, flip-flops, and an 8-bit stored-program processor.',
        targetLessonId: 'ce-half-adder',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Mathematics: Discrete Math, Calculus, Bayes & Linear Algebra',
        bridgeTitle: 'Explore Mathematics: Logarithms, Proofs, Probability & Matrices Behind CS',
        explanation:
          'Deepen the mathematical foundations powering cryptography, graphics engines, machine learning, and complexity analysis.',
        targetLessonId: 'math-c-1-1',
      },
    ],
  }),
];
