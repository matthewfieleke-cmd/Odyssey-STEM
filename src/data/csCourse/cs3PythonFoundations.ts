import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS3: Python Foundations: State, Loops & Functions (7 lessons: cs-m3-1 .. cs-m3-7)
 * Level: High School Foundations — live Python execution, state tables, scope & unit-tested helpers.
 */
export const CS3_PYTHON_FOUNDATIONS_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m3-1',
    courseCode: 'CS3.1',
    unitId: 'cs-m3',
    title: 'Variables, Types & Assignment vs. Mathematical Equality',
    centralQuestion:
      'Why is `x = x + 1` nonsense in algebra class yet the single most common statement in Python—and why does `"12" + "3"` produce `"123"` instead of `15`?',
    interactionSummary:
      'Step through Python type conversions (`str`, `int`, `float`) and assignments to watch right-hand expressions evaluate before updating memory.',
    observableOutcome:
      'Distinguish assignment (`=`) from equality testing (`==`), evaluate expressions across `int`, `float`, `str`, and `bool`, and convert input strings safely.',
    prerequisiteIds: ['cs-m2-7'],
    prerequisites: ['CS2.7 Overflow & Floating-Point'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-11 · Variables, Types & Assignment',
    buildDiscover: {
      title: 'Watch Python Evaluate Right-to-Left & Respect Types',
      prompt:
        'In algebra, `=` states an eternal balance; in Python, single `=` is an **action arrow** (`evaluate right side → store in left name`) that updates {{term:program-state|program state}}! Step through the snippet below and predict the difference between string concatenation (`"12" + "3"`) and integer addition (`int("12") + int("3")`)!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `raw_a = "12"
raw_b = "3"
glued = raw_a + raw_b
added = int(raw_a) + int(raw_b)
added = added + 5
print(glued, added)`,
        pauseBeforeStep: 3,
        predictQuestion:
          'Line 3 just computed `glued = "12" + "3"`. What is `glued`, and what will `added` become after lines 4 and 5 finish?',
        predictOptions: [
          {
            id: 'str-int',
            label: '`glued` is `"123"` (two text strings glued end-to-end), and `added` becomes `20` (`12 + 3 = 15`, then `15 + 5 = 20`).',
            isCorrect: true,
            feedback:
              'Crystal clear! The `+` operator checks the TYPES of its operands: gluing strings vs. summing numbers.',
          },
          {
            id: 'both-15',
            label: 'Both `glued` and `added` start at `15`, because Python sees digits inside `"12"`.',
            isCorrect: false,
            feedback:
              'Quotes mark `"12"` as text characters (`str`), never an `int`—Python refuses to guess unless you call `int(raw_a)` explicitly!',
          },
        ],
        promptHint: 'Watch quotes appear around "123" in the state panel while added stores bare integer 20.',
      },
      insightCallout:
        'Single `=` changes state (`x = 5`); double `==` asks a True/False question (`x == 5`) without changing anything.',
    },
    whyItWorks: {
      title: 'Two-Phase Assignment & Strong Dynamic Typing',
      prompt:
        'Every Python assignment `target = expression` runs in two strict phases, while **strong typing** refuses silent nonsense like `"12" + 3` (`TypeError`):',
      formulaReveal: {
        equation: 'Phase 1: Evaluate RHS in current state   →   Phase 2: Bind LHS name to resulting value',
        caption: 'Because Phase 1 finishes completely before Phase 2, `x = x + 1` reads old `x`, adds 1, and rebinds `x` cleanly.',
      },
      workedExample: {
        title: 'Cleaning User Form Text Before Arithmetic',
        problem:
          'A web form submits `price_str = " 19.50 "` and `qty_str = "2"`. Write the exact Python expressions to compute `total` cleanly.',
        steps: [
          {
            expression: 'price = float(price_str.strip())   # 19.5   |   qty = int(qty_str)   # 2',
            explanation: 'Convert raw text strings into numeric `float` and `int` types at the boundary.',
          },
          {
            expression: 'total = price * qty   # 39.0   (whereas `price_str * 2` would repeat text `" 19.50  19.50 "`!)',
            explanation: 'In Python, `"abc" * 2` repeats a string—another reason explicit `float()`/`int()` conversion is essential!',
          },
        ],
        takeaway:
          'Every value carries a runtime type (`int`, `float`, `str`, `bool`, `None`) that determines which operations are legal and what `+` or `*` means.',
      },
      goDeeper: {
        title: 'Strong vs. Weak Typing: Why Python Raises `TypeError` Instead of Guessing',
        formula: 'Python: `"12" + 3` → TypeError     vs.     JavaScript: `"12" + 3` → `"123"` and `"12" - 3` → `9`!',
        body: 'Programming languages split on how they treat mixed types. "Weakly" (coercive) typed languages like JavaScript try to be polite and guess conversions silently—turning `"12" + 3` into `"123"` while turning `"12" - 3` into `9`, a fertile source of subtle web bugs! Python is dynamically yet STRONGLY typed: variables don’t need type labels up front, yet every object knows its exact type and raises an immediate `TypeError` rather than corrupting data silently.',
        dimensionalOrEngineeringNote:
          'Modern Python codebases add optional type hints (`def area(w: float, h: float) -> float:`) checked before runtime by tools like `mypy` and `pyright`.',
      },
    },
    yourTurn: {
      title: 'Predict String Repetition vs. Integer Multiplication',
      prompt:
        'In Python, `"7" * 3` repeats the character `"7"` three times (`"777"`), and then `int("777") + 1` converts it to an integer and adds `1`. What exact integer does `int("4" * 3) + 8` evaluate to?',
      mathInput: {
        prompt: 'Compute int("4" * 3) + 8:',
        placeholder: 'e.g. 452',
        acceptedAnswers: ['452'],
        hint: 'First `"4" * 3` builds the 3-character string `"444"`. Convert `"444"` to int 444, then add 8.',
        misconceptions: [
          {
            match: '20',
            feedback: '`4 * 3 + 8 = 20` would happen if `4` had no quotes! Because `"4"` is a `str`, `"4" * 3` builds `"444"`, and `444 + 8 = 452`.',
          },
        ],
        fallbackFeedback: '`"4" * 3` → `"444"` → `int("444")` = 444 → `444 + 8` = 452.',
        successFeedback: 'Spot on—`452`! Watching quotes tells you immediately whether `*` means string repetition or numeric multiplication.',
      },
    },
    applyIt: {
      title: 'Assignment vs. Equality Comparison',
      prompt:
        'A beginner tries to check whether `lives` is zero and accidentally writes `lives == 0` on a line by itself when trying to reset `lives` to `0`. What is the exact difference between `lives = 0` and `lives == 0`?',
      quiz: {
        prompt: 'Contrast `lives = 0` with `lives == 0` in Python:',
        allowRetry: true,
        options: [
          {
            id: 'assign-eq',
            label: '`lives = 0` mutates state so `lives` now stores `0`; `lives == 0` evaluates to `True` or `False` without changing `lives` at all.',
            isCorrect: true,
            feedback:
              'Fundamental distinction! And thankfully Python makes `if lives = 0:` a `SyntaxError` so you cannot accidentally overwrite a variable inside an `if` condition.',
          },
          {
            id: 'same',
            label: 'They do the exact same thing outside of an `if` statement.',
            isCorrect: false,
            feedback:
              'Writing `lives == 0` on its own line computes a `bool` and immediately throws that `bool` away, leaving `lives` unchanged!',
          },
          {
            id: 'type',
            label: '`=` compares strings while `==` compares integers.',
            isCorrect: false,
            feedback:
              '`==` compares equality for ALL types (`int`, `str`, `list`), whereas single `=` is always variable assignment.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Branching & Guard Clauses',
        bridgeTitle: 'Next: Clean Branching, Short-Circuit Guards & `if / elif / else`',
        explanation:
          'Combine Boolean expressions with short-circuit evaluation to guard against crashes cleanly.',
        targetLessonId: 'cs-m3-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-2',
    courseCode: 'CS3.2',
    unitId: 'cs-m3',
    title: 'Branching (if / elif / else) & Short-Circuit Guards',
    centralQuestion:
      'How does writing `len(scores) > 0 and sum(scores) / len(scores) >= 80` prevent a division-by-zero crash when `scores` is empty?',
    interactionSummary:
      'Edit and run a live Python `grade_banner(scores)` function in the interactive editor to pass all 4 automated boundary test cases.',
    observableOutcome:
      'Write clean `if / elif / else` chains and use left-to-right short-circuit evaluation (`and` / `or`) to guard unsafe operations.',
    prerequisiteIds: ['cs-m3-1', 'cs-m1-3'],
    prerequisites: ['CS3.1 Variables & Types', 'CS1.3 Conditionals'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Branching & Short-Circuit Evaluation',
    buildDiscover: {
      title: 'Fix the Empty-List Crash Using a Guard Clause',
      prompt:
        'Click **Run & Check Tests** below to watch the starter function crash with `ZeroDivisionError` when `scores` is `[]`! Add a {{term:control-flow|guard clause}} at the top (`if len(scores) == 0: return "NO DATA"`) so all 4 unit tests turn green!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def grade_banner(scores):
    # Add a guard for empty scores [] right here!
    avg = sum(scores) / len(scores)
    if avg >= 90:
        return "HONORS"
    elif avg >= 70:
        return "PASS"
    else:
        return "REVIEW"`,
        editorHint: 'Right above `avg = ...`, add:\n    if len(scores) == 0:\n        return "NO DATA"',
        functionTest: {
          fnName: 'grade_banner',
          cases: [
            { label: 'Honors average [92, 96]', args: [[92, 96]], expected: 'HONORS' },
            { label: 'Boundary 70 [70, 70]', args: [[70, 70]], expected: 'PASS' },
            { label: 'Below 70 [50, 65]', args: [[50, 65]], expected: 'REVIEW' },
            { label: 'Empty list [] guard', args: [[]], expected: 'NO DATA' },
          ],
        },
        promptHint: 'Run first to see Test #4 fail on [], then add the 2-line guard at the top and re-run!',
      },
      insightCallout:
        'Handling invalid or empty cases right at the top ("early-return guard clauses") keeps the main logic flat, readable, and crash-free.',
    },
    whyItWorks: {
      title: 'Left-to-Right Short-Circuiting Protects Dangerous Expressions',
      prompt:
        'Python evaluates `A and B` and `A or B` lazily from **left to right**, stopping the instant the overall truth value is settled:',
      formulaReveal: {
        equation: 'False and (anything)  →  False (skips RHS!)     |     True or (anything)  →  True (skips RHS!)',
        caption: 'Always put the safety guard (`i < len(xs)`, `denom != 0`) on the LEFT side of `and`.',
      },
      workedExample: {
        title: 'Why Guard Order Matters Inside `and`',
        problem:
          'Compare `i < len(items) and items[i] == "KEY"` vs. `items[i] == "KEY" and i < len(items)` when `items = ["A", "B"]` and `i = 2`.',
        steps: [
          {
            expression: 'Safe order: `2 < 2` is False → `and` short-circuits immediately → returns `False` safely!',
            explanation: 'Python never touches `items[2]`, avoiding `IndexError` completely.',
          },
          {
            expression: 'Reversed order: evaluates `items[2]` FIRST → crashes immediately with `IndexError`!',
            explanation: 'The safety check on the right arrived one step too late.',
          },
        ],
        takeaway:
          'Think of `A and B` as a bouncer at a door: `A` checks the ticket before `B` ever lets you step inside.',
      },
      goDeeper: {
        title: 'Flattening "Arrow Code": Edsger Dijkstra & Early-Return Guard Clauses',
        formula: '4-Level Nested `if` Pyramid   →   Flat Top-of-Function Guards + Clean Core Path',
        body: 'In real codebases, beginners often nest `if` inside `if` inside `if` until code drifts 24 spaces to the right ("arrow code"). Professional engineers invert edge conditions into flat early-return guards at the very top of a function (`if not user: return None`, `if amount <= 0: return 0`). Once every invalid state exits early, the remaining lines execute at a single clean indentation level with guaranteed preconditions!',
        dimensionalOrEngineeringNote:
          'Indentation rule: Python uses 4-space indentation blocks to define which statements belong inside `if`, `elif`, or `else`—not decorative formatting!',
      },
    },
    yourTurn: {
      title: 'Trace Short-Circuit Evaluation',
      prompt:
        'Suppose `n = 0`. In Python, `result = (n != 0 and 100 // n > 5)` runs **without** crashing because `n != 0` is `False`. If we instead run:\n```python\nx = 0\ncount = 10\nif x == 0 or (100 // x) > 1:\n    count = count + 5\n```\nWhat is the final value of `count`?',
      mathInput: {
        prompt: 'Enter the final value of count:',
        placeholder: 'e.g. 15',
        acceptedAnswers: ['15'],
        hint: 'Check the left side of `or`: `x == 0` is `True`! Does `True or (...)` ever evaluate `100 // x`?',
        misconceptions: [
          {
            match: '10',
            feedback: '`x == 0` is `True`, so `or` short-circuits to `True` without touching `100 // x`, entering the `if` body and adding 5!',
          },
        ],
        fallbackFeedback: '`x == 0` is True → `or` short-circuits to True → `count = 10 + 5 = 15`.',
        successFeedback: 'Exactly 15! Because the left side of `or` was already `True`, Python skipped `100 // 0` completely.',
      },
    },
    applyIt: {
      title: 'Safely Peek at the First Character',
      prompt:
        'You want to check whether a string `text` starts with `"#"` (a comment line), even when `text` might be the empty string `""` (where `text[0]` crashes with `IndexError`). Which condition is 100% crash-proof?',
      quiz: {
        prompt: 'Choose the safe short-circuit guard:',
        allowRetry: true,
        options: [
          {
            id: 'safe',
            label: '`len(text) > 0 and text[0] == "#"` — empty strings stop safely on the left side!',
            isCorrect: true,
            feedback:
              'Rock solid! When `text == ""`, `len(text) > 0` is `False`, so `text[0]` is never evaluated.',
          },
          {
            id: 'crash1',
            label: '`text[0] == "#" and len(text) > 0`',
            isCorrect: false,
            feedback:
              'Putting `text[0]` first crashes with `IndexError` on `""` before `len(text) > 0` ever runs!',
          },
          {
            id: 'crash2',
            label: '`len(text) > 0 or text[0] == "#"`',
            isCorrect: false,
            feedback:
              'On `""`, `len(text) > 0` is `False`, forcing `or` to evaluate `text[0]`—crashing immediately! (And on `"hello"`, `len > 0` would return `True` even without `"#"`!)',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Definite `for` Loops & Accumulators',
        bridgeTitle: 'Next: Processing Entire Collections with `for` Loops',
        explanation:
          'Step through sequences cleanly with accumulators, counters, and `range()` patterns.',
        targetLessonId: 'cs-m3-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-3',
    courseCode: 'CS3.3',
    unitId: 'cs-m3',
    title: 'Definite for Loops, range() & Accumulator Patterns',
    centralQuestion:
      'Why does initializing `total = 0` inside a loop instead of above it ruin your sum—and why does `range(1, 5)` stop at `4`?',
    interactionSummary:
      'Step through an accumulator loop in Python and trace how `total` and `count` evolve across each item.',
    observableOutcome:
      'Write definite `for` loops over lists and `range(start, stop, step)` using sum, count, and min/max accumulator patterns.',
    prerequisiteIds: ['cs-m3-2', 'cs-m1-4'],
    prerequisites: ['CS3.2 Branching & Guards', 'CS1.4 Loops & Fenceposts'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Definite Loops & Accumulators',
    buildDiscover: {
      title: 'Trace a Filtered Accumulator Step by Step',
      prompt:
        'An **accumulator** initializes a result variable *before* a {{term:control-flow|`for` loop}}, updates it on matching items *inside* the loop, and reads the final answer *after* the loop. Step through below and predict what `(count, total)` hold when the loop finishes!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `readings = [12, -3, 8, 0, 15]
total = 0
count = 0
for r in readings:
    if r > 0:
        total = total + r
        count = count + 1
print(count, total)`,
        pauseBeforeStep: 12,
        predictQuestion:
          'After checking `12`, `-3`, `8`, and `0`, `count` is `2` and `total` is `20`. The final element is `15`. What will `print(count, total)` output?',
        predictOptions: [
          {
            id: '3-35',
            label: '`3 35` — only the three strictly positive readings (`12, 8, 15`) are accumulated!',
            isCorrect: true,
            feedback:
              'Spot on! Initialize outside (`0`), update conditionally inside (`+ r`, `+ 1`), and use the result once the loop finishes.',
          },
          {
            id: '5-32',
            label: '`5 32` — all five items including `-3` and `0` are counted.',
            isCorrect: false,
            feedback:
              'Both `total` and `count` sit indented inside `if r > 0:`, so `-3` and `0` skip both updates cleanly.',
          },
        ],
        promptHint: 'Watch r take each value of readings in order while total and count climb together.',
      },
      insightCallout:
        'Putting `total = 0` INSIDE the `for` loop resets memory on every pass—leaving only the last item!',
    },
    whyItWorks: {
      title: 'Half-Open `range(start, stop)` & the Three-Part Accumulator',
      prompt:
        'Python’s `range(start, stop)` generates integers from `start` up to—**and excluding**—`stop`, so `range(n)` yields the exact `n` valid 0-based indices `0, 1, …, n − 1`:',
      formulaReveal: {
        equation: 'range(a, b)  →  a, a + 1, …, b − 1     (Count = max(0, b − a) iterations)',
        caption: 'Need inclusive `1..n`? Write `range(1, n + 1)` so `n` is included right before `n + 1` stops.',
      },
      workedExample: {
        title: 'Summing `1 + 2 + … + n` with `range` vs. Gauss’s Formula',
        problem: 'Trace `for k in range(1, 6): total = total + k` starting from `total = 0`.',
        steps: [
          {
            expression: 'Values produced by `range(1, 6)`: `1, 2, 3, 4, 5` (stops right before `6`!)',
            explanation: 'Notice `6 - 1 = 5` iterations.',
          },
          {
            expression: 'Running `total`: 0 → 1 → 3 → 6 → 10 → 15   (matches n(n + 1)/2 = 5·6/2 = 15 ✓)',
            explanation: 'Checking a loop against a known small formula is a fast way to verify you didn’t miss `n` with `range(1, n)`!',
          },
        ],
        takeaway:
          'Use `for item in items:` when you only need values; use `for i in range(len(items)):` (or `enumerate(items)`) when you also need positions.',
      },
      goDeeper: {
        title: 'Why `range(1_000_000_000)` Uses Almost Zero Memory in Python 3',
        formula: 'range(0, 10⁹) stores 3 integers (start, stop, step) ≈ 48 bytes — NOT 10⁹ integers in RAM!',
        body: 'In early Python 2, calling `range(100_000_000)` actually built a giant 100-million-item list in RAM before the loop even started! Python 3 redesigned `range` into a lazy sequence object: it remembers only `(start, stop, step)` in ~48 bytes of memory and computes each next integer on the fly as the `for` loop asks for it—an everyday example of trading stored data for tiny on-demand math!',
        dimensionalOrEngineeringNote:
          'Indentation trap: Putting `return total` indented INSIDE the `for` loop exits on the very first element (`i = 0`) instead of finishing the loop!',
      },
    },
    yourTurn: {
      title: 'Predict `range(start, stop, step)`',
      prompt:
        'Trace this 4-line snippet:\n```python\ntotal = 0\nfor k in range(2, 9, 3):\n    total = total + k\n```\nRemember `range(2, 9, 3)` starts at `2`, steps by `+3`, and stops strictly **before** `9`. What is the final value of `total`?',
      mathInput: {
        prompt: 'Compute final total for range(2, 9, 3):',
        placeholder: 'e.g. 15',
        acceptedAnswers: ['15'],
        hint: 'List the numbers starting at 2 adding 3 while < 9: 2, 5, 8 (next would be 11 >= 9, stop!). Sum 2 + 5 + 8.',
        misconceptions: [
          {
            match: '7',
            feedback: '`2 + 5 = 7` stopped one step early! `8` is still strictly less than `9`, so `k = 8` also runs: `2 + 5 + 8 = 15`.',
          },
          {
            match: '26',
            feedback: '`11` is >= `9`, so `range(2, 9, 3)` stops at `8` and never includes `11`.',
          },
        ],
        fallbackFeedback: 'Sequence is 2, 5, 8; sum is 2 + 5 + 8 = 15.',
        successFeedback: 'Spot on—`2 + 5 + 8 = 15`! Stepping through `start, start + step, … < stop` makes `range` effortless.',
      },
    },
    applyIt: {
      title: 'Spot the Early-`return` Bug',
      prompt:
        'A student writes a function to check whether **all** sensor readings in `vals` are positive:\n```python\ndef all_positive(vals):\n    for v in vals:\n        if v <= 0:\n            return False\n        else:\n            return True\n```\nWhat goes wrong when we call `all_positive([5, -9, 12])`?',
      quiz: {
        prompt: 'Trace `all_positive([5, -9, 12])` on the very first iteration (`v = 5`):',
        allowRetry: true,
        options: [
          {
            id: 'first-item',
            label: 'It returns `True` on `v = 5` without EVER checking `-9`! `return True` must be unindented AFTER the entire `for` loop finishes.',
            isCorrect: true,
            feedback:
              'Classic asymmetry! One bad item (`v <= 0`) proves `False` immediately inside the loop, whereas proving `True` for ALL items requires surviving the entire loop first!',
          },
          {
            id: 'false',
            label: 'It returns `False` when it reaches `-9` on the second iteration.',
            isCorrect: false,
            feedback:
              '`return` exits the entire function immediately! On `v = 5`, the `else: return True` exits on pass #1 before `-9` is ever inspected.',
          },
          {
            id: 'crash',
            label: 'It raises a SyntaxError because `return` cannot appear inside a `for` loop.',
            isCorrect: false,
            feedback:
              '`return False` inside the loop is valid and fast—only `else: return True` is in the wrong place!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Indefinite `while` Loops & Convergence',
        bridgeTitle: 'Next: When You Don’t Know Ahead of Time How Many Steps It Takes',
        explanation:
          'Use `while` loops for halving, battery drain, and search problems where iteration count depends on live state.',
        targetLessonId: 'cs-m3-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-4',
    courseCode: 'CS3.4',
    unitId: 'cs-m3',
    title: 'Indefinite while Loops, Halving & Termination',
    centralQuestion:
      'How do you loop when nobody knows in advance whether a process will take 3 steps or 300—and why does repeated halving finish so astonishingly fast?',
    interactionSummary:
      'Write and test a `steps_to_one(n)` halving loop in the interactive Python editor and verify its termination invariant.',
    observableOutcome:
      'Implement `while` loops whose iteration count depends on dynamic state, trace repeated halving (`n = n // 2`), and guarantee termination.',
    prerequisiteIds: ['cs-m3-3'],
    prerequisites: ['CS3.3 Definite for Loops'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Indefinite `while` Loops & Termination',
    buildDiscover: {
      title: 'Code a Repeated-Halving Counter in Python',
      prompt:
        'How many times can you cut an integer `n` in half (`n = n // 2`) while `n > 1`? You don’t know the count up front—making a {{term:control-flow|`while` loop}} the natural tool! Complete `halvings(n)` below (fixing `steps = 0` + updating `n = n // 2`) and click **Run & Test**!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def halvings(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps = steps + 1
    return steps

print(halvings(32), halvings(1024))`,
        editorHint: 'Notice `halvings(32)` returns `5` and `halvings(1024)` returns `10`! Try changing `print` to test `halvings(1000000)` (~19 steps)!',
        functionTest: {
          fnName: 'halvings',
          cases: [
            { label: 'halvings(1) == 0 (base boundary)', args: [1], expected: 0 },
            { label: 'halvings(8) == 3 (8 → 4 → 2 → 1)', args: [8], expected: 3 },
            { label: 'halvings(32) == 5', args: [32], expected: 5 },
            { label: 'halvings(1024) == 10', args: [1024], expected: 10 },
          ],
        },
        promptHint: 'Click Run & Test to verify all 4 cases, and try experimenting with print(halvings(1000000))!',
      },
      insightCallout:
        'Notice that `halvings(1_000_000)` takes only `19` iterations—your first live taste of `⌊log₂ n⌋` logarithmic speed!',
    },
    whyItWorks: {
      title: '`for` vs. `while` & Strict Variant Functions',
      prompt:
        'Choose `for` when iterating over a known collection or count; choose `while` when repeating **until a condition flips False**. To prove a `while` loop halts, identify a non-negative integer measure (a **variant**) that strictly drops on every pass:',
      formulaReveal: {
        equation: 'while Condition(state):   Variant V(state_next) < V(state_curr)  and  V ≥ 0   ⇒   Guaranteed Halt!',
        caption: 'In `while n > 1: n = n // 2`, `n` strictly shrinks (`32 → 16 → 8 → 4 → 2 → 1`) and cannot drop forever above 1.',
      },
      workedExample: {
        title: 'Tracing Euclid’s Greatest Common Divisor (`gcd`) Loop',
        problem: 'Trace `a, b = 48, 18` through `while b != 0: r = a % b; a = b; b = r` to find `gcd(48, 18)`.',
        steps: [
          {
            expression: 'Pass 1: r = 48 % 18 = 12 → (a, b) = (18, 12)   |   Pass 2: r = 18 % 12 = 6 → (a, b) = (12, 6)',
            explanation: 'Notice `b` strictly shrinks (`18 → 12 → 6`) because `a % b < b` is guaranteed!',
          },
          {
            expression: 'Pass 3: r = 12 % 6 = 0 → (a, b) = (6, 0) → `b != 0` is False → returns `a = 6`!',
            explanation: 'In just 3 remainder steps, Euclid’s 2,300-year-old `while` loop finds `gcd(48, 18) = 6`!',
          },
        ],
        takeaway:
          'Before running any `while` loop, point to the exact line inside the body that pushes the loop condition closer to `False`.',
      },
      goDeeper: {
        title: 'The Collatz `3n + 1` Mystery: A 4-Line `while` Loop Mathematicians Still Cannot Prove!',
        formula: 'while n > 1:   n = (n // 2) if n % 2 == 0 else (3 * n + 1)',
        body: 'In 1937, Lothar Collatz wrote a tiny `while` loop: if `n` is even, halve it; if `n` is odd, triple it and add 1 (`3 → 10 → 5 → 16 → 8 → 4 → 2 → 1`). Computers have verified that every starting integer up to `2⁶⁸` (~295 quintillion) eventually reaches `1` and halts—yet because `3n + 1` makes `n` jump UP before falling down, no mathematician on Earth has ever found a decreasing variant function to prove it halts for ALL `n`!',
        dimensionalOrEngineeringNote:
          'Safety belt in production: Real robotics and network loops often include a `max_attempts` cap so unexpected hardware glitches can never hang a system forever.',
      },
    },
    yourTurn: {
      title: 'Count Halving Iterations',
      prompt:
        'Trace `halvings(n)` (`while n > 1: n = n // 2; steps += 1`) starting with `n = 25`. Remember integer division rounds down (`25 // 2 == 12`). How many steps does it take until `n` reaches `1`?',
      mathInput: {
        prompt: 'Enter the exact step count starting from n = 25:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        hint: 'Trace n: 25 → 12 (step 1) → 6 (step 2) → 3 (step 3) → 1 (step 4, loop stops!).',
        misconceptions: [
          {
            match: '5',
            feedback: 'Once `3 // 2` produces `1` on step 4, the condition `n > 1` (`1 > 1`) becomes False and stops immediately—4 steps total!',
          },
        ],
        fallbackFeedback: '25 → 12 → 6 → 3 → 1 takes 4 halving steps (`⌊log₂ 25⌋ = 4`).',
        successFeedback: 'Exactly 4 steps (`⌊log₂ 25⌋ = 4`)! Integer halving always takes `⌊log₂ n⌋` iterations for any `n >= 1`.',
      },
    },
    applyIt: {
      title: 'Why `!=` Can Overshoot into an Infinite Loop',
      prompt:
        'A drone descends `3` meters per tick from `altitude = 10` meters using:\n```python\nwhile altitude != 0:\n    altitude = altitude - 3\n```\nWhat happens in flight?',
      quiz: {
        prompt: 'Trace `altitude` starting at `10` (`10, 7, 4, 1, …`):',
        allowRetry: true,
        options: [
          {
            id: 'overshoot',
            label: '`altitude` steps `10 → 7 → 4 → 1 → -2 → -5 …`, skipping right past `0` and looping forever! Writing `while altitude > 0:` fixes it.',
            isCorrect: true,
            feedback:
              'Crucial engineering habit! Whenever a loop steps by anything other than `±1` (or uses floats), guard with `<` / `>` inequalities rather than exact `!=`.',
          },
          {
            id: 'stops',
            label: 'It stops safely at `1` meter because `1 - 3` is not allowed.',
            isCorrect: false,
            feedback:
              'Integers gladly go negative (`1 - 3 = -2`), and `-2 != 0` is `True`, so the loop never stops!',
          },
          {
            id: 'zero',
            label: 'Python rounds `1 - 3` to `0` so the drone lands.',
            isCorrect: false,
            feedback:
              'Subtraction is exact: `1 - 3 == -2`. Always use `while altitude > 0:` to catch overshoots cleanly.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Functions: `return` vs. `print`',
        bridgeTitle: 'Next: Functions, Parameters & Why `print` Is NOT `return`',
        explanation:
          'Package your loops and conditionals into composable Python functions that pass values cleanly.',
        targetLessonId: 'cs-m3-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-5',
    courseCode: 'CS3.5',
    unitId: 'cs-m3',
    title: 'Functions, Parameters & return vs. print',
    centralQuestion:
      'Why does calling `total = add_tax(50) + 10` crash with `TypeError: NoneType + int` when `add_tax` uses `print()` instead of `return`?',
    interactionSummary:
      'Step through two nearly identical Python functions—one using `print`, one using `return`—to see why `print` hands back `None` to the caller.',
    observableOutcome:
      'Write functions with explicit parameters and `return` values, and distinguish human-facing `print()` side effects from composable return values.',
    prerequisiteIds: ['cs-m3-4', 'cs-m1-5'],
    prerequisites: ['CS3.4 while Loops', 'CS1.5 Decomposition & Abstraction'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-14 · Functions, Parameters & Return Values',
    buildDiscover: {
      title: 'See `print` vs. `return` Side by Side in Memory',
      prompt:
        'This is the #1 stumbling block in introductory Python! `show_double(5)` **prints** `10` to the screen, whereas `give_double(5)` **{{term:function-abstraction|returns}}** `10` to the caller. Step through and predict what variables `a` and `b` actually hold in memory!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def show_double(x):
    print(x * 2)

def give_double(x):
    return x * 2

a = show_double(5)
b = give_double(5) + 3
print(a, b)`,
        pauseBeforeStep: 6,
        predictQuestion:
          '`show_double(5)` just printed `10` and finished without a `return` statement. What value was stored in `a`, and what will `b` become?',
        predictOptions: [
          {
            id: 'none-13',
            label: '`a` is `None` (because functions without `return` always return `None`), while `b` becomes `13` (`10 + 3`)!',
            isCorrect: true,
            feedback:
              'Aha moment unlocked! `print()` paints text on the monitor for human eyes; `return` hands an actual data value back to the calling expression!',
          },
          {
            id: '10-13',
            label: '`a` is `10` and `b` is `13`.',
            isCorrect: false,
            feedback:
              'Look at `a` in the state table: `print(x * 2)` sent `"10"` to the console output log and handed `None` back to `a`!',
          },
        ],
        promptHint: 'Compare the Console Output box (what humans see) with the Variables table (what code receives)!',
      },
      insightCallout:
        '`print` is shouting a number out the window; `return` is handing the part down the assembly line to the next machine.',
    },
    whyItWorks: {
      title: 'Function Signatures, Pure Composition & Early Exit',
      prompt:
        'A {{term:function-abstraction|function}} `def f(p1, p2):` binds caller arguments to parameter names, runs its body, and **immediately exits** the instant `return expr` executes (or returns `None` if execution reaches the bottom):',
      formulaReveal: {
        equation: 'Call f(arg)  →  Bind param = arg  →  return value replaces f(arg) in caller!',
        caption: 'Because `give_double(5)` evaluates to `10`, you can nest `give_double(give_double(5))` → `20`!',
      },
      workedExample: {
        title: 'Composing Pure Functions Like Math Building Blocks',
        problem:
          'Given `def sq(n): return n * n` and `def dist_sq(x1, y1, x2, y2): return sq(x2 - x1) + sq(y2 - y1)`, trace `dist_sq(1, 2, 4, 6)`.',
        steps: [
          {
            expression: 'x2 - x1 = 3 → sq(3) returns 9   |   y2 - y1 = 4 → sq(4) returns 16',
            explanation: 'Each `sq(...)` call evaluates cleanly to an integer and substitutes straight into `+`.',
          },
          {
            expression: '9 + 16 → `dist_sq` returns `25`',
            explanation: 'Had `sq` used `print(n * n)` instead of `return`, `None + None` would have crashed immediately!',
          },
        ],
        takeaway:
          'Keep computation functions **pure** (inputs in, `return` value out, zero `print`s inside), and do `print()` only at the outer user-interface layer.',
      },
      goDeeper: {
        title: 'Pure Functions vs. Side Effects: Why Predictable Code Separates Calculation from I/O',
        formula: 'Pure Function: Same Arguments  ⇒  Identical Return Value + Zero Outside Mutation',
        body: 'Software architects divide code into a "Functional Core" (pure calculation functions whose output depends solely on their parameters) and an "Imperative Shell" (the thin outer layer that reads files, prints to screens, or sends network requests). Pure functions are a joy to debug and parallelize across 16 CPU cores: you can call `dist_sq(1, 2, 4, 6)` once or a million times in any order without worrying about hidden side effects!',
        dimensionalOrEngineeringNote:
          'Unreachable-code check: Any lines written directly below an unconditional `return` inside the same block can never execute!',
      },
    },
    yourTurn: {
      title: 'Trace Nested Function Calls',
      prompt:
        'Trace these two pure functions:\n```python\ndef bump(x):\n    return x + 2\n\ndef scale(x):\n    return bump(x) * 3\n```\nWhat integer does `scale(bump(4))` return?',
      mathInput: {
        prompt: 'Evaluate scale(bump(4)):',
        placeholder: 'e.g. 24',
        acceptedAnswers: ['24'],
        hint: 'Evaluate inside-out: first inner `bump(4)` returns `6`. Then evaluate `scale(6)`, which calls `bump(6)` (`8`) and multiplies by `3`.',
        misconceptions: [
          {
            match: '18',
            feedback: '`scale(4)` is `(4 + 2) * 3 = 18`—remember the outer call is `scale(bump(4))`, so `bump` runs twice (`4 → 6`, then inside `scale(6)` `6 → 8`, `* 3 = 24`)!',
          },
        ],
        fallbackFeedback: 'Inner `bump(4)` → 6; `scale(6)` computes `bump(6) * 3` = `8 * 3` = 24.',
        successFeedback: '24 on the mark! Evaluating nested calls from the innermost parentheses outward works identically to `f(g(4))` in math.',
      },
    },
    applyIt: {
      title: 'Spot Dead Code After `return`',
      prompt:
        'A teammate writes:\n```python\ndef clamp_percent(p):\n    if p > 100:\n        return 100\n    return p\n    if p < 0:\n        return 0\n```\nWhat happens when `clamp_percent(-15)` is called?',
      quiz: {
        prompt: 'What does `clamp_percent(-15)` return, and why?',
        allowRetry: true,
        options: [
          {
            id: 'neg15',
            label: 'It returns `-15`! Unconditional `return p` on line 4 exits the function immediately, making lines 5–6 unreachable dead code.',
            isCorrect: true,
            feedback:
              'Sharp eye! Every guard (`if p > 100:` AND `if p < 0:`) must come BEFORE the final fallback `return p`.',
          },
          {
            id: 'zero',
            label: 'It returns `0` because Python checks all `if` statements in a function.',
            isCorrect: false,
            feedback:
              'Once `return p` executes on line 4, the function frame is popped immediately—lines 5 and 6 never run.',
          },
          {
            id: 'none',
            label: 'It returns `None`.',
            isCorrect: false,
            feedback:
              'Line 4 explicitly returns `p` (`-15`).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Local Scope & Call Frames',
        bridgeTitle: 'Next: Why Two Functions Can Both Name a Variable `x` Without Colliding',
        explanation:
          'Peek inside Python’s call stack frames to see how local scope isolates variables.',
        targetLessonId: 'cs-m3-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-6',
    courseCode: 'CS3.6',
    unitId: 'cs-m3',
    title: 'Variable Scope, Call Frames & Avoiding Global Bugs',
    centralQuestion:
      'If `main` has a variable named `rate = 5` and calls a helper that sets `rate = 99`, why does `main`’s `rate` stay `5` untouched?',
    interactionSummary:
      'Step through a multi-function Python trace to watch independent local call frames open, run in isolation, and vanish on return.',
    observableOutcome:
      'Trace local vs. outer variable scope across function call frames and eliminate fragile global-state dependencies.',
    prerequisiteIds: ['cs-m3-5'],
    prerequisites: ['CS3.5 Functions & Return Values'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-17 · Local Scope & Call Frames',
    buildDiscover: {
      title: 'Watch Local Call Frames Protect Variables from Collisions',
      prompt:
        'Imagine if naming a loop counter `i` inside one helper secretly scrambled `i` inside every other function in a 50,000-line app! Python prevents chaos with **{{term:function-abstraction|local scope}}**: each function call gets its own private scratchpad (**call frame**). Step through and predict what `rate` equals on the final line!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def boost_preview(val):
    rate = 99
    return val + rate

rate = 5
preview = boost_preview(10)
final_total = 10 + rate
print(preview, final_total, rate)`,
        pauseBeforeStep: 5,
        predictQuestion:
          '`boost_preview(10)` just set its local `rate = 99` and returned `109`. Now back at top level, what will `final_total = 10 + rate` compute?',
        predictOptions: [
          {
            id: '15',
            label: '`15`! `rate = 99` lived strictly inside `boost_preview`’s private call frame and vanished on return—outer `rate` is still `5`!',
            isCorrect: true,
            feedback:
              'What happens in a local call frame stays in that call frame! Isolation is why 100 engineers can write functions concurrently without stepping on each other’s variable names.',
          },
          {
            id: '109',
            label: '`109`, because `boost_preview` overwrote `rate` to `99`.',
            isCorrect: false,
            feedback:
              'Assigning `rate = 99` inside `def boost_preview` creates a brand-new LOCAL variable named `rate` rather than overwriting the outer `rate = 5`.',
          },
        ],
        promptHint: 'Watch boost_preview’s local frame appear during the call and disappear right after return!',
      },
      insightCallout:
        'Parameters are the front door into a function; `return` is the back door out—avoid sneaking values through global windows!',
    },
    whyItWorks: {
      title: 'Call Frame Lifecycles & Python’s LEGB Lookup Rule',
      prompt:
        'Every time `f(...)` is called, Python pushes a fresh **activation frame** onto the call stack holding `f`’s parameters and local assignments, and pops it when `f` returns:',
      formulaReveal: {
        equation: 'Name Lookup Order (LEGB):   Local frame  →  Enclosing  →  Global module  →  Built-ins',
        caption: 'Assigning `x = ...` inside a function binds `x` in the Local frame by default, shadowing any outer `x` safely.',
      },
      workedExample: {
        title: 'Diagnosing Python’s Famous `UnboundLocalError`',
        problem:
          'Why does `count = 0` followed by `def tick(): count = count + 1` raise `UnboundLocalError` when `tick()` runs—and what is the clean design fix?',
        steps: [
          {
            expression: 'Python sees `count = ...` inside `tick` → marks `count` as a LOCAL variable for all of `tick`.',
            explanation: 'When `count + 1` tries to read local `count` before it was assigned a value, Python raises `UnboundLocalError`!',
          },
          {
            expression: 'Clean fix: `def tick(count): return count + 1`   →   caller writes `count = tick(count)`',
            explanation: 'Passing state in as a parameter and returning the new state avoids hidden global coupling completely!',
          },
        ],
        takeaway:
          'Constants like `GRAVITY = 9.81` are fine at module top-level (read-only); mutable state should flow explicitly through parameters and return values.',
      },
      goDeeper: {
        title: 'ALGOL 60 & Stack Frames: The Invention That Unlocked Modern Software Engineering',
        formula: 'Call Stack = LIFO Pile of Independent Activation Frames (Parameters + Locals + Return Address)',
        body: 'In early 1950s FORTRAN and assembly code, every variable had a single fixed memory address—meaning two subroutines had to coordinate variable names carefully, and a function could not even call itself! In 1960, ALGOL 60 introduced lexical block scope and dynamic stack frames allocated per call: each invocation gets fresh local storage that disappears automatically on return, enabling both modular team engineering and recursion!',
        dimensionalOrEngineeringNote:
          'Testing win: Functions that avoid mutable globals can be unit-tested in any order with zero "leftover state" from earlier tests.',
      },
    },
    yourTurn: {
      title: 'Trace Shadowed Local Variables',
      prompt:
        'Trace carefully:\n```python\nx = 10\ndef f(a):\n    x = 2\n    return a * x\n\ny = f(4) + x\n```\nWhat integer is stored in `y`?',
      mathInput: {
        prompt: 'Compute y = f(4) + x:',
        placeholder: 'e.g. 18',
        acceptedAnswers: ['18'],
        hint: 'Inside `f(4)`, local `x` is `2`, so `f(4)` returns `4 * 2 = 8`. Outside `f`, global `x` is still `10`. Add `8 + 10`.',
        misconceptions: [
          {
            match: '10',
            feedback: '`8 + 2 = 10` used `f`’s local `x = 2` outside `f`! Once `f(4)` returned `8`, its local `x` vanished and outer `x` was still `10` (`8 + 10 = 18`).',
          },
          {
            match: '50',
            feedback: 'Inside `f(4)`, local `x = 2` shadows outer `x = 10`, so `f(4)` returns `4 * 2 = 8`, not `40`.',
          },
        ],
        fallbackFeedback: '`f(4)` returns `4 * 2 = 8`; outer `x` remains `10`; `8 + 10 = 18`.',
        successFeedback: 'Exactly 18! Local `x = 2` stayed neatly inside `f`’s frame while outer `x = 10` stayed untouched.',
      },
    },
    applyIt: {
      title: 'Refactor Hidden Global State',
      prompt:
        'A game has a buggy global variable `difficulty = 1`. Calling `simulate_preview()` temporarily changes `difficulty = 5` to estimate boss health and forgets to set it back, accidentally making level 1 impossible! What is the cleanest architectural fix?',
      quiz: {
        prompt: 'How should `boss_health` and `simulate_preview` handle `difficulty`?',
        allowRetry: true,
        options: [
          {
            id: 'param',
            label: 'Pass `difficulty` as an explicit parameter `boss_health(difficulty)` so `simulate_preview` simply calls `boss_health(5)` without mutating shared state.',
            isCorrect: true,
            feedback:
              'Cleanest engineering fix! Passing `5` as an argument leaves the player’s actual `difficulty` untouched by construction.',
          },
          {
            id: 'remember',
            label: 'Keep the global variable and hope every developer remembers to reset `difficulty = 1` at the end of every function.',
            isCorrect: false,
            feedback:
              'If an early `return` or exception happens midway through `simulate_preview`, the reset line never runs—leaving global state corrupted!',
          },
          {
            id: 'rename',
            label: 'Copy-paste `boss_health` into five separate functions `boss_health_1` through `boss_health_5`.',
            isCorrect: false,
            feedback:
              'Parameters exist specifically so one function handles any `difficulty` cleanly without duplicating code.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Modular Decomposition & Unit Tests',
        bridgeTitle: 'Next: Building & Unit-Testing Multi-Function Python Programs',
        explanation:
          'Put functions, loops, guards, and automated test cases together in a real Python mini-project.',
        targetLessonId: 'cs-m3-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m3-7',
    courseCode: 'CS3.7',
    unitId: 'cs-m3',
    title: 'Modular Programs & Automated Unit Testing',
    centralQuestion:
      'How do professional engineers change code confidently months later without manually re-typing 50 inputs into the terminal every time?',
    interactionSummary:
      'Complete a two-function Python temperature pipeline in the live editor and watch automated unit tests verify normal and boundary cases in milliseconds.',
    observableOutcome:
      'Compose helper functions into a clean pipeline and verify each helper independently with automated normal, boundary, and empty unit tests.',
    prerequisiteIds: ['cs-m3-6', 'cs-m1-6'],
    prerequisites: ['CS3.6 Scope & Call Frames', 'CS1.6 Counterexamples & Edge Cases'],
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-21 · Modular Design & Unit Testing',
    buildDiscover: {
      title: 'Build & Unit-Test a Clean Two-Helper Pipeline',
      prompt:
        'Below, `clamp_temp(t)` caps raw sensor spikes into the valid physical range `[-50, 60]`, and `clean_average(readings)` averages clamped readings (returning `None` if `readings` is empty `[]`). Fix the bug in `clamp_temp` (it forgot the `-50` lower bound!) so all **4 automated {{term:testing-debugging|unit tests}}** pass!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def clamp_temp(t):
    if t > 60:
        return 60
    # Add the lower-bound guard for t < -50 here!
    return t

def clean_average(readings):
    if len(readings) == 0:
        return None
    total = 0
    for r in readings:
        total = total + clamp_temp(r)
    return round(total / len(readings), 1)`,
        editorHint: 'Inside `clamp_temp(t)`, add:\n    if t < -50:\n        return -50',
        functionTest: {
          fnName: 'clean_average',
          cases: [
            { label: 'Normal readings [10, 20, 30]', args: [[10, 20, 30]], expected: 20 },
            { label: 'High spike clamped [20, 999]', args: [[20, 999]], expected: 40 },
            { label: 'Low spike clamped [-999, -10]', args: [[-999, -10]], expected: -30 },
            { label: 'Empty list [] returns None', args: [[]], expected: null },
          ],
        },
        promptHint: 'Click Run & Test to see Test #3 fail on -999, fix clamp_temp(t) in one place, and watch clean_average heal!',
      },
      insightCallout:
        'Notice you never touched `clean_average`—fixing the small helper `clamp_temp` immediately healed the pipeline!',
    },
    whyItWorks: {
      title: 'The Testing Pyramid: Small Fast Unit Tests First',
      prompt:
        'An automated **{{term:testing-debugging|unit test}}** calls one function with a known input and asserts `actual == expected`. Testing helpers individually pinpoints failures in seconds:',
      formulaReveal: {
        equation: 'assert f(input) == expected     (Normal case + Boundary case + Empty/Error case)',
        caption: 'If `test_clamp_temp` fails while `test_clean_average` fails, you know immediately the bug lives inside `clamp_temp`!',
      },
      workedExample: {
        title: 'Designing a 4-Case Unit Test Table for `clamp_temp(t)`',
        problem: 'Choose the smallest set of test inputs that exercises every branch and exact boundary of `clamp_temp(t)` on `[-50, 60]`.',
        steps: [
          {
            expression: 'Interior + above/below: `clamp_temp(22) == 22`, `clamp_temp(100) == 60`, `clamp_temp(-80) == -50`',
            explanation: 'Covers all three execution paths (`t > 60`, `t < -50`, and normal `return t`).',
          },
          {
            expression: 'Exact boundaries: `clamp_temp(60) == 60` and `clamp_temp(-50) == -50`',
            explanation: 'Verifies boundary values don’t accidentally trigger off-by-one behavior.',
          },
        ],
        takeaway:
          'Every time you fix a bug in real life, turn the input that broke your code into a permanent automated unit test ("regression test") so it can never return.',
      },
      goDeeper: {
        title: 'Margaret Hamilton & Apollo 11: How Defensive Software & Exhaustive Testing Saved the Moon Landing',
        formula: 'Apollo Guidance Computer: Priority Shedding + Exhaustive Simulation Tests → Safe Touchdown!',
        body: 'Minutes before Apollo 11 touched down on the Moon in July 1969, a radar switch flooded the computer with unexpected signals (`1201` and `1202` alarms). Because director of software engineering Margaret Hamilton and her MIT team had decomposed flight tasks into strict priority-isolated modules and battle-tested overload edge cases in simulators, the guidance computer shed low-priority display tasks, kept landing engines running smoothly, and guided Neil Armstrong and Buzz Aldrin safely onto the lunar surface—coining the modern discipline of "Software Engineering"!',
        dimensionalOrEngineeringNote:
          'Continuous Integration (CI): Modern teams run thousands of automated unit tests automatically on every single code commit before merging.',
      },
    },
    yourTurn: {
      title: 'Compute Branch Coverage',
      prompt:
        'A helper `shipping_tier(kg)` has **4 distinct branches** (`kg <= 0` invalid, `kg <= 1` letter, `kg <= 10` parcel, `kg > 10` freight). What is the **minimum number of unit-test calls** required so every one of the 4 branches executes at least once?',
      mathInput: {
        prompt: 'Minimum number of unit tests to execute 4 mutually exclusive branches:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        hint: 'Each single call to `shipping_tier(kg)` can take only ONE mutually exclusive branch.',
        misconceptions: [
          {
            match: '1',
            feedback: 'One call (say `shipping_tier(5)`) executes only the `kg <= 10` branch, leaving the other 3 branches completely untested!',
          },
        ],
        fallbackFeedback: 'With 4 mutually exclusive branches, at least 4 distinct inputs (e.g., `0, 1, 5, 20`) are needed so each branch runs once.',
        successFeedback: 'At least 4 calls! Engineers call checking that every branch ran at least once "100% branch coverage" (a great baseline, plus boundary checks!).',
      },
    },
    applyIt: {
      title: 'Why Helper Tests Beat End-to-End Guessing',
      prompt:
        'A 5-function checkout pipeline (`parse_cart → apply_coupon → calc_tax → calc_shipping → format_total`) outputs `$104.00` instead of `$94.00`. How do unit tests save time compared to only testing the full 5-function pipeline?',
      quiz: {
        prompt: 'What is the primary diagnostic advantage of unit tests on each helper?',
        allowRetry: true,
        options: [
          {
            id: 'pinpoint',
            label: 'Unit tests check each helper’s contract independently, immediately spotlighting which single function (`apply_coupon`) broke instead of hunting through all 5.',
            isCorrect: true,
            feedback:
              'Spot on! When `test_apply_coupon` turns red while the other 4 stay green, you jump straight to the exact 10 lines that need fixing.',
          },
          {
            id: 'faster-cpu',
            label: 'Unit tests make Python multiply numbers faster in production.',
            isCorrect: false,
            feedback:
              'Tests verify correctness during development and deployment; they don’t change how fast Python’s arithmetic instructions execute.',
          },
          {
            id: 'no-edge',
            label: 'With unit tests, you no longer need `if` guards for empty inputs.',
            isCorrect: false,
            feedback:
              'Unit tests verify that your `if` guards ARE present and working—they complement defensive code rather than replacing it!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Data Structures: Lists, Stacks, Queues & Hash Tables',
        bridgeTitle: 'Next Subtopic (CS4): Choosing How to Organize Data in Memory',
        explanation:
          'Single variables hold one item; data structures organize millions of items so the operations you care about run blazingly fast.',
        targetLessonId: 'cs-c-3-1',
      },
    ],
  }),
];
