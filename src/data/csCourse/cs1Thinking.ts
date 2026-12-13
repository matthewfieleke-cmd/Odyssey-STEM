import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS1: Computational Thinking & Literal Machines (7 lessons: cs-c-1-1, cs-m1-2 .. cs-m1-7)
 * Level: Curious Junior High entry — crystal-clear plain language, vivid storytelling, zero PhD jargon.
 */
export const CS1_THINKING_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-1-1',
    courseCode: 'CS1.1',
    unitId: 'cs-m1',
    title: 'What Is an Algorithm? Recipes vs. Literal Machines',
    centralQuestion:
      'Why does a recipe that makes complete sense to a friend fail on a computer unless every step is unambiguous and guaranteed to stop?',
    interactionSummary:
      'Program a literal-minded rover around a canyon wall on a 2D grid and watch what happens when one turn command is missing.',
    observableOutcome:
      'Distinguish human common-sense instructions from a finite, unambiguous algorithm that transforms inputs into outputs.',
    prerequisiteIds: [],
    prerequisites: ['Everyday step-by-step problem solving'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-10 · Algorithms & Literal Execution',
    buildDiscover: {
      title: 'Steer the Literal-Minded Rover to the Beacon',
      prompt:
        'Humans fill in missing steps with common sense; a machine obeys only the exact {{term:algorithm|algorithm}} you give it. Run the starter program below to watch the rover slam straight into the rock wall at `(1, 2)`, then edit the command list so it reaches the green beacon at `(3, 1)`!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'program',
        width: 4,
        height: 3,
        start: { x: 0, y: 2, dir: 'E' },
        goal: { x: 3, y: 1 },
        walls: [{ x: 1, y: 2 }],
        initialProgram: ['FORWARD', 'FORWARD', 'FORWARD'],
        promptHint: 'Try turning left first so the rover steps around the rock at (1, 2), then head east to (3, 1)!',
      },
      insightCallout:
        'A computer never guesses what you "meant"—if an instruction is vague or missing, execution follows your literal commands right into the wall.',
    },
    whyItWorks: {
      title: 'Three Rules Every Real Algorithm Must Obey',
      prompt:
        'Named after the 9th-century scholar Al-Khwarizmi, an {{term:algorithm|algorithm}} is more than a rough hint—it is a contract linking valid inputs to a guaranteed result in finitely many exact steps:',
      formulaReveal: {
        equation: 'Valid Input  →  Finite Unambiguous Steps  →  Guaranteed Output',
        caption: 'Every step must have one exact meaning, handle valid inputs cleanly, and eventually halt.',
      },
      workedExample: {
        title: 'Turning a Vague Kitchen Hint into an Algorithm',
        problem:
          'Rewrite the human instruction "Cook the pasta until it feels right, then drain" so an automated kitchen timer robot can execute it reliably.',
        steps: [
          {
            expression: 'Spot the ambiguity: "until it feels right" has no measurable sensor rule.',
            explanation: 'A robot has a clock and a temperature sensor, not human intuition.',
          },
          {
            expression: '1. Heat water until temp_c >= 100 → 2. Drop pasta → 3. Wait 540 seconds → 4. Lift basket.',
            explanation: 'Every step now uses an exact threshold or finite count and is guaranteed to finish.',
          },
        ],
        takeaway:
          'Whenever you translate a human idea into code, hunt down words like "roughly", "until done", or "obviously" and replace them with testable conditions.',
      },
      goDeeper: {
        title: 'Where the Word "Algorithm" Came From: Al-Khwarizmi’s Step-by-Step Arithmetic',
        formula: '9th-Century Baghdad:   Al-Khwarizmi  →  Latin "Algoritmi"  →  "Algorithm"',
        body: 'Around 825 CE in Baghdad’s House of Wisdom, Muhammad ibn Musa al-Khwarizmi wrote a guide showing merchants and astronomers how to add, multiply, and divide any numbers of any length using ten Hindu-Arabic digits (0–9) and mechanical column-by-column rules. When his book reached Europe in Latin translation as "Dixit Algoritmi", his name became the word for any crystal-clear step-by-step procedure!',
        dimensionalOrEngineeringNote:
          'Engineering check: An instruction list that runs forever without stopping is a running process (like a wall clock), not a terminating problem-solving algorithm.',
      },
    },
    yourTurn: {
      title: 'Count Exact Rover Steps',
      prompt:
        'Our rover starts at `(0, 0)` facing **East (`E`)** on an open 5 × 5 grid with zero walls. It executes `FORWARD, FORWARD, TURN_RIGHT, FORWARD`. Adding its final `x` and `y` coordinates (`x + y`) gives what number? *(Note: moving South increases `y` from `0` to `1`.)*',
      mathInput: {
        prompt: 'Compute final (x + y) after FORWARD, FORWARD, TURN_RIGHT, FORWARD from (0, 0) facing East:',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        hint: 'Two steps East moves (0, 0) → (2, 0). Turning right from East faces South; one step South moves (2, 0) → (2, 1). Add 2 + 1.',
        misconceptions: [
          {
            match: '4',
            feedback: 'Remember TURN_RIGHT changes direction in place without moving to a new square! Only the three FORWARD commands change coordinates.',
          },
        ],
        fallbackFeedback: 'Trace step by step: (0,0) E → (1,0) E → (2,0) E → turn right to S at (2,0) → (2,1) S, so x + y = 2 + 1 = 3.',
        successFeedback: 'Exact trace! Keeping track of both position (2, 1) and heading (South) is the heart of thinking like a machine.',
      },
    },
    applyIt: {
      title: 'Spot the Non-Algorithm',
      prompt:
        'Four students propose instructions for finding the tallest tree in a city park of 400 numbered trees. Which proposal is a true {{term:algorithm|algorithm}}?',
      quiz: {
        prompt: 'Select the only unambiguous, finite procedure:',
        allowRetry: true,
        options: [
          {
            id: 'scan',
            label: 'Set best = tree #1; for each tree #2 through #400, if its laser-measured height exceeds best, update best; report best.',
            isCorrect: true,
            feedback:
              'Spot on! Every comparison is exact, every tree is checked once, and the procedure is guaranteed to finish after 399 comparisons.',
          },
          {
            id: 'glance',
            label: 'Stand near the fountain, look around for the most impressive tree, and measure that one.',
            isCorrect: false,
            feedback:
              '"Most impressive" is subjective, and trees behind hills may be hidden from the fountain—two people could pick different winners.',
          },
          {
            id: 'forever',
            label: 'Pick random pairs of trees forever and cross out the shorter one each time.',
            isCorrect: false,
            feedback:
              '"Forever" violates finiteness—without a stopping rule, the procedure never halts to deliver an answer.',
          },
          {
            id: 'guess',
            label: 'Measure the three oldest-looking oak trees and pick whichever is tallest.',
            isCorrect: false,
            feedback:
              'Age appearance is vague, and a redwood or pine might be taller than every oak—the rule fails on valid parks.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Program State & Hand-Tracing',
        bridgeTitle: 'Next: Tracing State Without Guessing',
        explanation:
          'Learn how a machine remembers where it is between steps using a live snapshot called state.',
        targetLessonId: 'cs-m1-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-2',
    courseCode: 'CS1.2',
    unitId: 'cs-m1',
    title: 'Program State: Tracing What Changes Step by Step',
    centralQuestion:
      'Why does swapping two lines of code completely change the result—and how can you predict any program’s behavior by tracking its state table?',
    interactionSummary:
      'Step through a live variable swap in Python and pause midway to predict what each memory box holds before the next line runs.',
    observableOutcome:
      'Construct a line-by-line state table showing how sequential assignment overwrites old values unless saved in a temporary variable.',
    prerequisiteIds: ['cs-c-1-1'],
    prerequisites: ['CS1.1 Algorithms & Literal Execution'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-11 · Program State & Sequential Execution',
    buildDiscover: {
      title: 'The Classic Two-Cup Swap Trap',
      prompt:
        'Suppose `cup_a` holds `"tea"` and `cup_b` holds `"juice"`, and we want to swap them. Watch the {{term:program-state|program state}} below as Python runs line by line—and predict what goes wrong when someone writes `cup_a = cup_b` without a spare cup!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `cup_a = "tea"
cup_b = "juice"
cup_a = cup_b
cup_b = cup_a
print(cup_a, cup_b)`,
        pauseBeforeStep: 3,
        predictQuestion:
          'Line 3 (`cup_a = cup_b`) just copied `"juice"` into `cup_a`. When line 4 (`cup_b = cup_a`) runs next, what will `(cup_a, cup_b)` hold?',
        predictOptions: [
          {
            id: 'both-juice',
            label: 'Both hold "juice"! Overwriting cup_a erased "tea" forever before line 4 could read it.',
            isCorrect: true,
            feedback:
              'Bullseye! Memory boxes hold only one value at a time—copying into cup_a wiped out "tea", so you need a third variable `temp = cup_a` first.',
          },
          {
            id: 'swapped',
            label: 'cup_a holds "juice" and cup_b holds "tea" as intended.',
            isCorrect: false,
            feedback:
              'Look at the live memory snapshot right before line 4: "tea" is completely gone from memory, so line 4 can only copy what cup_a holds NOW ("juice").',
          },
        ],
        promptHint: 'Step forward one line at a time and watch the variable table on the right.',
      },
      insightCallout:
        'A program has no "memory of the past" beyond what is currently stored in its state snapshot right now.',
    },
    whyItWorks: {
      title: 'State Transitions & the Three-Step Temp Swap',
      prompt:
        'At every moment, {{term:program-state|program state}} is the complete snapshot of every variable’s current value plus which line executes next. Each line reads the **current** state and produces the **next** state:',
      formulaReveal: {
        equation: 'State_next = Execute(Line_k, State_current)',
        caption: 'Order matters because Line k+1 sees the updated memory left behind by Line k.',
      },
      workedExample: {
        title: 'Swapping Two Variables Cleanly with a Temporary Variable',
        problem: 'Trace `a = 10`, `b = 99` through `temp = a`, `a = b`, `b = temp` using a state table.',
        steps: [
          {
            expression: 'Start: {a: 10, b: 99}  →  Line 1 (`temp = a`): {a: 10, b: 99, temp: 10}',
            explanation: 'Saving `a` into `temp` backs up `10` before `a` is overwritten.',
          },
          {
            expression: 'Line 2 (`a = b`): {a: 99, b: 99, temp: 10}  →  Line 3 (`b = temp`): {a: 99, b: 10, temp: 10}',
            explanation: 'Now `a` gets `99` and `b` retrieves the saved `10` from `temp`—zero data lost!',
          },
        ],
        takeaway:
          'When a program surprises you, stop guessing in your head and write down the 3-column state table—bugs become visible immediately.',
      },
      goDeeper: {
        title: 'How Checkpoints & Save Files Capture Program State in Games and Spacecraft',
        formula: 'Saved Game File  =  Serialized Snapshot of Current Program State',
        body: 'When you save your progress in a video game—or when NASA puts the Voyager probe into safe mode—the computer writes its critical program state (position, inventory, health, current level) out to storage. Reloading that exact snapshot hours or years later resumes the exact future behavior, because a deterministic program’s next step depends ONLY on its current state and incoming input!',
        dimensionalOrEngineeringNote:
          'Debugging habit: Most beginner bugs happen when we imagine what a variable held two lines ago instead of what it holds right now.',
      },
    },
    yourTurn: {
      title: 'Trace Sequential Updates by Hand',
      prompt:
        'Trace these four lines carefully in order:\n```python\nscore = 5\nbonus = 3\nscore = score + bonus\nbonus = 10\n```\nWhat value is stored inside `score` at the end?',
      mathInput: {
        prompt: 'Enter the final value of score:',
        placeholder: 'e.g. 8',
        acceptedAnswers: ['8'],
        hint: 'Line 3 computes 5 + 3 = 8 using bonus’s value AT LINE 3. Does changing bonus on line 4 retroactively rewrite score?',
        misconceptions: [
          {
            match: '15',
            feedback: 'Assignments in Python are NOT live spreadsheet formulas! Line 3 already finished computing 5 + 3 = 8 before bonus changed to 10 on line 4.',
          },
        ],
        fallbackFeedback: 'At line 3, score = 5 + 3 = 8. Line 4 changes bonus to 10, leaving score untouched at 8.',
        successFeedback: 'Exactly 8! Unlike a spreadsheet formula, `score = score + bonus` computes a snapshot value right when line 3 runs.',
      },
    },
    applyIt: {
      title: 'Why Line Order Changes Bank Balances',
      prompt:
        'A student writes payroll code that applies a `$50` flat bonus and a `2×` holiday multiplier to `pay = 100`. Compare Program A (`pay = pay + 50` then `pay = pay * 2`) against Program B (`pay = pay * 2` then `pay = pay + 50`). What happens?',
      quiz: {
        prompt: 'How do the final values of `pay` compare between Program A and Program B?',
        allowRetry: true,
        options: [
          {
            id: 'diff',
            label: 'Program A produces $300 while Program B produces $250, because each step transforms the state left by the previous line.',
            isCorrect: true,
            feedback:
              'Exactly: (100 + 50) × 2 = 300, whereas (100 × 2) + 50 = 250. Sequential order determines which state gets doubled!',
          },
          {
            id: 'same',
            label: 'Both produce $250 because multiplication always happens before addition.',
            isCorrect: false,
            feedback:
              'Order of operations (PEMDAS) applies inside a SINGLE expression on one line—across separate lines, Python executes strictly top-to-bottom.',
          },
          {
            id: '300both',
            label: 'Both produce $300 because Python reads all lines before running them.',
            isCorrect: false,
            feedback:
              'Python checks syntax first, then executes statements sequentially one line at a time.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Conditionals & Branching',
        bridgeTitle: 'Next: Teaching Programs to Make Decisions',
        explanation:
          'What if the rover does not know ahead of time whether a rock blocks the path? Add sensor-driven decisions.',
        targetLessonId: 'cs-m1-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-3',
    courseCode: 'CS1.3',
    unitId: 'cs-m1',
    title: 'Decisions & Conditionals: Reacting to Live Evidence',
    centralQuestion:
      'How can a single fixed program adapt intelligently to obstacles or inputs that did not even exist when the programmer wrote the code?',
    interactionSummary:
      'Test a conditional `IF_WALL_TURN_RIGHT` rover rule and toggle canyon walls live to verify one program handles both clear and blocked paths.',
    observableOutcome:
      'Trace conditional branches (`if / else`) and design mutually exclusive guards that handle different world states cleanly.',
    prerequisiteIds: ['cs-m1-2'],
    prerequisites: ['CS1.2 Program State & Tracing'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Conditional Control Flow',
    buildDiscover: {
      title: 'One Smart Rule Across Changing Worlds',
      prompt:
        'A blind command list only works on one memorized map. Here the rover uses `IF_WALL_TURN_RIGHT`, a {{term:control-flow|conditional sensor check}}. Run it with the wall at `(1, 1)`—then **click grid cells** to toggle walls on and off and watch how the rover adapts its decision!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'conditional',
        width: 4,
        height: 3,
        start: { x: 0, y: 1, dir: 'E' },
        goal: { x: 1, y: 2 },
        walls: [{ x: 1, y: 1 }],
        initialProgram: ['IF_WALL_TURN_RIGHT', 'FORWARD'],
        allowWallToggle: true,
        promptHint: 'Run with the wall at (1, 1) present, then click (1, 1) to clear the wall and run again!',
      },
      insightCallout:
        'The code itself never changed—the world state changed, steering execution down a different branch.',
    },
    whyItWorks: {
      title: 'Yes/No Guards Fork One Program into Clear Paths',
      prompt:
        'A {{term:control-flow|conditional}} evaluates a True/False question against the current {{term:program-state|state}} and runs **only** the matching branch, skipping the other cleanly:',
      formulaReveal: {
        equation: 'if Condition(state) is True  →  Branch A     else  →  Branch B',
        caption: 'Exactly one path executes on each pass, letting fixed code respond to live data.',
      },
      workedExample: {
        title: 'Ordering Mutually Exclusive Threshold Checks',
        problem:
          'A weather alert system labels wind speeds: `>= 60 km/h` is `"Storm"`, `>= 30 km/h` is `"Breezy"`, otherwise `"Calm"`. Why must we check `>= 60` BEFORE `>= 30` in an `if / elif / else` chain?',
        steps: [
          {
            expression: 'Test wind = 75 against wrong order (`if wind >= 30: "Breezy"` first): 75 >= 30 is True!',
            explanation: 'An `if / elif` chain stops at the FIRST True branch—so 75 km/h would be mislabeled `"Breezy"`!',
          },
          {
            expression: 'Correct order: `if wind >= 60: "Storm"` → `elif wind >= 30: "Breezy"` → `else: "Calm"`',
            explanation: 'Checking the strictest condition first sends 75 to `"Storm"`, 40 to `"Breezy"`, and 12 to `"Calm"`.',
          },
        ],
        takeaway:
          'When conditions overlap (every number ≥ 60 is also ≥ 30), test from most specific to broadest—and always check exact boundary numbers like 30 and 60!',
      },
      goDeeper: {
        title: 'Ada Lovelace’s 1843 Insight: Why Conditional Jumps Separate Computers from Music Boxes',
        formula: 'Music Box = Fixed Sequence     vs.     Computer = State-Dependent Branching',
        body: 'A brass music box or Jacquard weaving loom replays the exact same sequence of pins every single time. In her famous 1843 Notes on Charles Babbage’s Analytical Engine, Ada Lovelace realized that letting a machine inspect the result of a calculation (such as whether a remainder hit zero) and automatically jump to a different instruction card unlocked general-purpose computing!',
        dimensionalOrEngineeringNote:
          'Boundary trap: Confusing `>` with `>=` creates an off-by-one bug right at the threshold (e.g., wind = 60.0 km/h).',
      },
    },
    yourTurn: {
      title: 'Test the Exact Boundary Value',
      prompt:
        'A museum ticket kiosk runs:\n```python\nif age < 12:\n    price = 0\nelif age <= 18:\n    price = 8\nelse:\n    price = 15\n```\nWhat ticket `price` does a visitor with `age = 12` pay?',
      mathInput: {
        prompt: 'Enter price (in dollars) when age = 12:',
        placeholder: 'e.g. 8',
        unitSuffix: '$',
        acceptedAnswers: ['8', '$8'],
        hint: 'Check `12 < 12` first: is 12 strictly less than 12? Then check `12 <= 18`.',
        misconceptions: [
          {
            match: '0',
            feedback: 'Look closely at `<` vs `<=`: `12 < 12` is False, so a 12-year-old skips the free tier and matches `12 <= 18`!',
          },
        ],
        fallbackFeedback: '`12 < 12` is False; `12 <= 18` is True, so `price = 8`.',
        successFeedback: 'Spot on ($8)! Testing the exact boundary number `12` immediately reveals the difference between `<` and `<=`.',
      },
    },
    applyIt: {
      title: 'Diagnose a Broken Thermostat Rule',
      prompt:
        'A greenhouse programmer writes two separate `if` statements instead of `if / elif / else`:\n```python\nstatus = "Normal"\nif temp_c > 30:\n    status = "Cooler ON"\nif temp_c < 15:\n    status = "Heater ON"\nelse:\n    status = "Normal"\n```\nWhat goes wrong on a scorching day when `temp_c = 38`?',
      quiz: {
        prompt: 'Trace `temp_c = 38` through all six lines:',
        allowRetry: true,
        options: [
          {
            id: 'overwritten',
            label: 'First `if` sets `status = "Cooler ON"`, then the second `if` (`38 < 15`) is False so its `else` overwrites `status` back to `"Normal"`!',
            isCorrect: true,
            feedback:
              'Great catch! Because the second `if` is separate, its `else` runs whenever `temp_c >= 15`—silently erasing `"Cooler ON"`! Linking them with `elif` fixes it.',
          },
          {
            id: 'cooler',
            label: 'It stays `"Cooler ON"` because Python stops as soon as the first `if` matches.',
            isCorrect: false,
            feedback:
              'Python only skips later branches when they are connected with `elif`—a brand-new `if` statement on line 4 always runs!',
          },
          {
            id: 'heater',
            label: 'It turns `"Heater ON"` because 38 triggers both conditions.',
            isCorrect: false,
            feedback:
              '`38 < 15` is False, so it enters the `else` block on line 6 rather than line 5.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Loops, Repetition & Invariants',
        bridgeTitle: 'Next: Repeating Actions Safely Without Infinite Loops',
        explanation:
          'Combine conditionals with repetition so ten lines of code can process a million steps.',
        targetLessonId: 'cs-m1-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-4',
    courseCode: 'CS1.4',
    unitId: 'cs-m1',
    title: 'Repetition, Loops & Stopping Guarantees',
    centralQuestion:
      'How do loops let a tiny program perform millions of steps—and how do we guarantee a loop neither stops one step wrong nor runs forever?',
    interactionSummary:
      'Use `REPEAT_2_FORWARD` blocks on the rover grid to reach a distant beacon compactly and count exact iterations.',
    observableOutcome:
      'Compress repeated work with loops, distinguish fencepost counts from interval counts, and verify loop termination.',
    prerequisiteIds: ['cs-m1-3'],
    prerequisites: ['CS1.3 Decisions & Conditionals'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Loops, Iteration & Fencepost Counting',
    buildDiscover: {
      title: 'Compress Long Paths with Repeated Blocks',
      prompt:
        'Writing `FORWARD` a thousand times would be exhausting and brittle. Use `REPEAT_2_FORWARD` and turn commands below to guide the rover from `(0, 2)` around the wall to `(4, 0)` using compact {{term:control-flow|loop}} building blocks!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'loop',
        width: 5,
        height: 3,
        start: { x: 0, y: 2, dir: 'E' },
        goal: { x: 4, y: 0 },
        walls: [{ x: 2, y: 2 }, { x: 2, y: 1 }],
        initialProgram: ['TURN_LEFT', 'REPEAT_2_FORWARD', 'TURN_RIGHT', 'REPEAT_2_FORWARD'],
        promptHint: 'Run the starter path to see where the rover stops at (2, 0), then add one more REPEAT_2_FORWARD to reach (4, 0)!',
      },
      insightCallout:
        'A loop separates HOW MANY times work happens from WHAT work happens on each step.',
    },
    whyItWorks: {
      title: 'Termination Progress & the Classic Fencepost Rule',
      prompt:
        'Every trustworthy {{term:control-flow|loop}} needs two guarantees: a **progress measure** that moves closer to the stopping condition on every single pass, and an exact count of iterations (watching out for **fencepost** boundaries where inclusive endpoints add `+ 1`):',
      formulaReveal: {
        equation: 'Inclusive Count from a to b  =  (b − a) + 1',
        caption: 'Building 40 meters of fence with a post every 10 meters needs (40 / 10) + 1 = 5 posts, not 4!',
      },
      workedExample: {
        title: 'Catching an Off-by-One Fencepost Bug Before Launch',
        problem:
          'A satellite logs one photo per minute from minute `10` through minute `15` **inclusive** (`10, 11, 12, 13, 14, 15`). How many photos are taken, and why does `15 − 10` undercount by 1?',
        steps: [
          {
            expression: 'Intervals (gaps between minutes): 15 − 10 = 5 one-minute gaps',
            explanation: 'Subtraction counts the SPACES between endpoints (`10→11, 11→12, 12→13, 13→14, 14→15`).',
          },
          {
            expression: 'Photos (posts at every minute): (15 − 10) + 1 = 6 photos',
            explanation: 'Including both the starting post (10) and ending post (15) always adds 1 more post than gaps.',
          },
        ],
        takeaway:
          'Half of all loop bugs in software are off-by-one errors (`<` vs `<=`)—always test a tiny 2-step example by hand to verify your count!',
      },
      goDeeper: {
        title: 'Why Software Engineers Love Half-Open Intervals `[start, stop)`',
        formula: 'Half-open [a, b) = {a, a+1, …, b−1}   →   Length is ALWAYS (b − a) with zero +1!',
        body: 'Computer pioneer Edsger W. Dijkstra wrote a famous 1982 memo (EWD831) explaining why ranges should include their lower bound `a` and exclude their upper bound `b`—exactly how Python’s `range(10, 16)` works (`10, 11, 12, 13, 14, 15`). With half-open intervals, the count of items is cleanly `16 − 10 = 6`, and two adjacent windows `[0, 5)` and `[5, 10)` fit together seamlessly without double-counting `5`!',
        dimensionalOrEngineeringNote:
          'Infinite-loop check: If a `while` loop forgets to update the variable inside its condition, the machine repeats that check billions of times per second until killed.',
      },
    },
    yourTurn: {
      title: 'Count the Fenceposts',
      prompt:
        'A highway crew places a reflective milepost marker at **every integer kilometer** from kilometer `20` to kilometer `32` **inclusive** (including a marker at `20` and a marker at `32`). How many markers do they install in total?',
      mathInput: {
        prompt: 'Enter the total number of markers from km 20 through km 32 inclusive:',
        placeholder: 'e.g. 13',
        acceptedAnswers: ['13'],
        hint: 'There are 32 − 20 = 12 kilometer gaps, plus both endpoint posts: (32 − 20) + 1.',
        misconceptions: [
          {
            match: '12',
            feedback: 'Classic fencepost trap! 32 − 20 = 12 counts the GAPS between markers; counting both km 20 and km 32 gives 12 + 1 = 13 markers.',
          },
        ],
        fallbackFeedback: 'Apply the inclusive count formula: (32 − 20) + 1 = 13.',
        successFeedback: 'Nailed it—13 markers! Spotting fenceposts vs. gaps saves hours of debugging off-by-one loop errors.',
      },
    },
    applyIt: {
      title: 'Spot the Infinite Loop',
      prompt:
        'Which of these countdown designs fails to terminate when started with `fuel = 5`?',
      quiz: {
        prompt: 'Identify the loop that runs forever:',
        allowRetry: true,
        options: [
          {
            id: 'up',
            label: 'While `fuel > 0`: print `fuel`, then set `fuel = fuel + 1`.',
            isCorrect: true,
            feedback:
              'Exactly! Starting at 5 and adding +1 produces 6, 7, 8, … moving AWAY from `fuel <= 0`, so the stopping condition is never reached.',
          },
          {
            id: 'down1',
            label: 'While `fuel > 0`: print `fuel`, then set `fuel = fuel - 1`.',
            isCorrect: false,
            feedback:
              'This counts 5, 4, 3, 2, 1, 0 and stops cleanly after 5 iterations because fuel strictly shrinks toward 0.',
          },
          {
            id: 'down2',
            label: 'While `fuel > 0`: print `fuel`, then set `fuel = fuel - 2`.',
            isCorrect: false,
            feedback:
              'Even though fuel jumps 5 → 3 → 1 → −1 (skipping 0), `−1 > 0` is False, so `while fuel > 0` still halts cleanly! (Notice `while fuel != 0` WOULD have looped forever here!)',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Decomposition & Abstraction',
        bridgeTitle: 'Next: Taming Big Problems with Decomposition',
        explanation:
          'How do teams build million-line apps without drowning in detail? Split big problems into named black-box helpers.',
        targetLessonId: 'cs-m1-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-5',
    courseCode: 'CS1.5',
    unitId: 'cs-m1',
    title: 'Decomposition & Abstraction: Taming Complexity',
    centralQuestion:
      'How can human minds that hold only ~4–7 items at once engineer software systems made of millions of lines of code?',
    interactionSummary:
      'Step through a clean two-function Python program to see how helper contracts hide low-level details behind clear names.',
    observableOutcome:
      'Break a messy multi-step problem into single-purpose helper stages with explicit input-output contracts.',
    prerequisiteIds: ['cs-m1-4'],
    prerequisites: ['CS1.4 Loops & Stopping Guarantees'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-13 · Decomposition & Abstraction',
    buildDiscover: {
      title: 'Hide the Mess Behind a Clean Contract',
      prompt:
        'Instead of tangling unit conversion and frost-warning rules into one giant block, this program uses {{term:function-abstraction|decomposition}}: `f_to_c(temp_f)` handles ONLY temperature math, while `frost_alert(temp_f)` uses it like a trusted LEGO brick. Step through and predict what `frost_alert(23)` prints!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def f_to_c(temp_f):
    return (temp_f - 32) * 5 / 9

def frost_alert(temp_f):
    temp_c = f_to_c(temp_f)
    if temp_c <= 0:
        return "FROST"
    return "CLEAR"

print(frost_alert(23))`,
        pauseBeforeStep: 5,
        predictQuestion:
          '`f_to_c(23)` just computed `(23 - 32) * 5 / 9 = -5.0`. What will `frost_alert(23)` return?',
        predictOptions: [
          {
            id: 'frost',
            label: '"FROST" — because temp_c is -5.0, which satisfies temp_c <= 0.',
            isCorrect: true,
            feedback:
              'Clean and modular! Notice how `frost_alert` never needed to care about `- 32` or `* 5 / 9`—it simply trusted `f_to_c`’s contract.',
          },
          {
            id: 'clear',
            label: '"CLEAR" — because 23 is greater than 0.',
            isCorrect: false,
            feedback:
              '`23` was in Fahrenheit! `f_to_c(23)` converted it into `-5.0 °C` before the `<= 0` check ran.',
          },
        ],
        promptHint: 'Watch execution jump cleanly into f_to_c, return -5.0, and resume inside frost_alert.',
      },
      insightCallout:
        'Decomposition splits one hard job into small jobs; abstraction lets you use each finished piece by its contract without re-reading its insides.',
    },
    whyItWorks: {
      title: 'Black-Box Contracts & Independent Testing',
      prompt:
        'Every time you drive a car, you use **{{term:function-abstraction|abstraction}}**: the brake pedal’s contract is "press → slow down", hiding hydraulics and ABS sensors underneath. In software, decomposing a task of size `M × K` into separate helpers reduces tangled interactions into additive pieces:',
      formulaReveal: {
        equation: 'Tangled Monolith: M × K interactions   →   Modular Helpers: M + K contracts',
        caption: 'When each helper has one clear job (Input → Output), you can understand, test, and reuse it in isolation.',
      },
      workedExample: {
        title: 'Decomposing a Messy Receipt Calculator into Three Clean Helpers',
        problem:
          'Split "Given item prices, a coupon code, and a state name, print a formatted receipt" into independent building blocks.',
        steps: [
          {
            expression: '1. `subtotal_after_coupon(prices, code)` → float',
            explanation: 'Computes discounted subtotal purely from numbers; easy to test on `[]` or `"SAVE10"`.',
          },
          {
            expression: '2. `tax_for_state(amount, state)` → float   |   3. `format_receipt(sub, tax)` → str',
            explanation: 'If state tax laws change next year, ONLY helper #2 needs an edit—helpers #1 and #3 stay untouched!',
          },
        ],
        takeaway:
          'Good decomposition obeys the Single-Responsibility Rule: each helper should have only ONE reason to change.',
      },
      goDeeper: {
        title: 'Barbara Liskov & Why Modern Computing Stands on Layers of Abstraction',
        formula: 'Transistors  →  Logic Gates  →  CPU Instructions  →  Python  →  Your App',
        body: 'Turing Award winner Barbara Liskov pioneered data abstraction in the 1970s, showing that large software survives only when modules interact strictly through public contracts (specifications) rather than peeking at each other’s private variables. That exact principle powers the entire computing stack: a Python programmer calls `sorted(names)` without worrying about CPU registers, and the CPU runs instructions without worrying about quantum electron tunneling in silicon!',
        dimensionalOrEngineeringNote:
          'Leaky abstraction warning: Abstractions hide routine detail, yet knowing one layer deeper helps when performance or memory limits suddenly matter.',
      },
    },
    yourTurn: {
      title: 'Count Reusable Changes',
      prompt:
        'Suppose 12 different screens in a weather app need to convert Fahrenheit to Celsius. Team A copy-pastes `(f - 32) * 5 / 9` into all 12 screens; Team B writes one `f_to_c(f)` helper called by all 12 screens. If both teams decide to round every Celsius output to 1 decimal place, how many places in the code must **Team B** edit?',
      mathInput: {
        prompt: 'How many functions must Team B update?',
        placeholder: 'e.g. 1',
        acceptedAnswers: ['1'],
        hint: 'All 12 screens call the single shared helper `f_to_c(f)`.',
        misconceptions: [
          {
            match: '12',
            feedback: '12 edits is Team A’s copy-paste headache (where forgetting screen #9 creates an inconsistent bug)! Team B updates just 1 helper.',
          },
        ],
        fallbackFeedback: 'Because all 12 screens delegate to one shared `f_to_c` function, Team B edits just 1 place.',
        successFeedback: 'Just 1 place! Engineers call this DRY ("Don’t Repeat Yourself")—one source of truth means one fix updates everywhere.',
      },
    },
    applyIt: {
      title: 'Choose the Cleanest Function Contract',
      prompt:
        'You are designing a helper to calculate shipping cost for an online bookstore. Which helper design demonstrates strong {{term:function-abstraction|abstraction}}?',
      quiz: {
        prompt: 'Pick the cleanest, most reusable helper design:',
        allowRetry: true,
        options: [
          {
            id: 'pure',
            label: '`shipping_cost(weight_kg, zone)` takes explicit inputs and returns a numeric dollar amount without touching global variables.',
            isCorrect: true,
            feedback:
              'Textbook abstraction! Explicit inputs and a returned number let you reuse it in checkout, cart previews, and automated tests alike.',
          },
          {
            id: 'global',
            label: '`do_everything()` reads global variables, charges the credit card, emails the user, and prints HTML all inside one 200-line function.',
            isCorrect: false,
            feedback:
              'Bundling pricing math with credit-card charging makes it impossible to preview shipping cost in the shopping cart without charging the customer!',
          },
          {
            id: 'vague',
            label: '`helper1(x, y)` prints the cost to the terminal and returns `None`.',
            isCorrect: false,
            feedback:
              'Printing to the terminal instead of returning the number prevents callers from adding shipping cost to the order total.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Counterexamples & Edge Cases',
        bridgeTitle: 'Next: Disproving Flawed Rules with One Counterexample',
        explanation:
          'Passing three sunny-day examples never proves an algorithm works—learn how one single counterexample exposes a hidden flaw.',
        targetLessonId: 'cs-m1-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-6',
    courseCode: 'CS1.6',
    unitId: 'cs-m1',
    title: 'Counterexamples & Edge Cases: Breaking Flawed Rules',
    centralQuestion:
      'Why can 1,000 passing examples never prove an algorithm is right, while a single counterexample proves beyond doubt that it is broken?',
    interactionSummary:
      'Place a single obstacle on the rover grid to construct a counterexample that breaks a teammate’s "always works" navigation rule.',
    observableOutcome:
      'Construct minimal counterexamples and systematically test boundary edge cases (`0`, negative values, duplicates, empty inputs).',
    prerequisiteIds: ['cs-m1-5'],
    prerequisites: ['CS1.5 Decomposition & Abstraction'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-17 · Counterexamples & Edge-Case Testing',
    buildDiscover: {
      title: 'Break a "Guaranteed" Rover Algorithm with One Wall',
      prompt:
        'A classmate claims: *"My program `IF_WALL_TURN_RIGHT, FORWARD, TURN_LEFT, FORWARD` reaches `(2, 1)` no matter where a single rock sits!"* Run it first on the empty grid (it works!), then **click cell `(1, 0)` or `(2, 1)`** to place a rock that proves their claim false—a {{term:testing-debugging|counterexample}}!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'counterexample',
        width: 3,
        height: 3,
        start: { x: 0, y: 1, dir: 'E' },
        goal: { x: 2, y: 1 },
        walls: [{ x: 1, y: 1 }],
        initialProgram: ['IF_WALL_TURN_RIGHT', 'FORWARD', 'TURN_LEFT', 'FORWARD'],
        allowWallToggle: true,
        promptHint: 'Notice where the rover detours when (1, 1) is blocked: it steps South to (0, 2) and ends at (1, 2) instead of (2, 1)!',
      },
      insightCallout:
        'You do not need a complicated crash—the smallest valid input where Actual Output ≠ Expected Output disproves a universal claim.',
    },
    whyItWorks: {
      title: 'Asymmetry of Proof & the Edge-Case Checklist',
      prompt:
        'An algorithm claims `"For ALL valid inputs x, f(x) is correct."` Logically, universal `"For ALL"` claims have a razor-sharp asymmetry when you hunt for {{term:testing-debugging|edge cases}}:',
      formulaReveal: {
        equation: 'Disprove "∀x P(x)"   ⇔   Exhibit ONE valid x where P(x) is False',
        caption: 'Examples build confidence; one valid counterexample settles the debate immediately.',
      },
      workedExample: {
        title: 'Breaking a "Find Maximum Temperature" Function with Negative Readings',
        problem:
          'A student writes `best = 0` and loops `for t in temps: if t > best: best = t`. It passes `[12, 25, 19]` (`25`) and `[4, 0, 9]` (`9`). Construct a 2-number counterexample!',
        steps: [
          {
            expression: 'Try Arctic winter readings: `temps = [-12, -5]` (expected maximum: `-5`)',
            explanation: 'Test an edge case where EVERY valid number lies below the hardcoded `0`.',
          },
          {
            expression: 'Trace: `-12 > 0` (False), `-5 > 0` (False) → returns `0` (a temperature that never occurred!)',
            explanation: 'Fix: initialize `best = temps[0]` (after guarding `len(temps) > 0`) instead of guessing `0`.',
          },
        ],
        takeaway:
          'Memorize the 5-item Edge-Case Reflex: Empty (`[]`), Single (`[x]`), Zero/Negative (`-5`), Duplicates (`[7, 7]`), and Extreme Order (already sorted / reversed).',
      },
      goDeeper: {
        title: 'Euler, Fermat & How One Counterexample Toppled Centuries-Old Conjectures',
        formula: '27⁵ + 84⁵ + 110⁵ + 133⁵ = 144⁵   (Lander & Parkin, 1966 — 2 lines on a CDC 6600 computer!)',
        body: 'In 1769, Leonhard Euler conjectured that at least `k` fifth powers are required to sum to another fifth power—a claim that stood unbroken for nearly 200 years across millions of hand checks. In 1966, L. J. Lander and T. R. Parkin programmed a CDC 6600 mainframe to search systematically and published one of the shortest math papers in history (two sentences!), exhibiting four fifth powers summing to `144⁵` and refuting Euler in a single line!',
        dimensionalOrEngineeringNote:
          'Real-world stakes: Unchecked boundary inputs (empty sensor arrays, leap-year day 366, negative temperatures) cause the vast majority of production outages.',
      },
    },
    yourTurn: {
      title: 'Break a Flawed "Even Number" Rule',
      prompt:
        'A friend claims: *"Every prime number `p` is odd (`p % 2 == 1`)!"* It works for `3, 5, 7, 11, 13, 17, 19`. Enter the **single prime number** that serves as a counterexample to their claim:',
      mathInput: {
        prompt: 'Enter the unique prime counterexample:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        hint: 'What is the very smallest prime number (divisible only by 1 and itself)?',
        misconceptions: [
          {
            match: '1',
            feedback: 'Careful—by definition, primes have TWO distinct positive divisors, so 1 is not prime! Check the very next integer.',
          },
          {
            match: '9',
            feedback: '9 is odd AND composite (3 × 3 = 9); we want a number that IS prime yet NOT odd!',
          },
        ],
        fallbackFeedback: 'Check the smallest prime: 2 is prime (divisible only by 1 and 2) and even!',
        successFeedback: 'Boom—`2`! Millions of odd primes cannot save the claim once `p = 2` walks into the room.',
      },
    },
    applyIt: {
      title: 'Design a Minimal Edge-Case Suite',
      prompt:
        'You just wrote `average_positive(nums)`, which should return the average of all strictly positive numbers in `nums` (or `0.0` if none are positive). You already tested `[2, 4, 6] → 4.0`. Which additional test set gives the strongest {{term:testing-debugging|edge-case}} coverage?',
      quiz: {
        prompt: 'Pick the test suite that probes real boundary hazards:',
        allowRetry: true,
        options: [
          {
            id: 'edges',
            label: '`[]` (empty list), `[-5, 0, -2]` (zero positive items → division-by-zero guard!), and `[0, 10]` (boundary at exact 0).',
            isCorrect: true,
            feedback:
              'Gold-standard testing! `[]` and `[-5, 0, -2]` test the zero-denominator crash, while `[0, 10]` catches bugs that accidentally count `0` as positive (`>= 0` vs `> 0`)!',
          },
          {
            id: 'sunny',
            label: '`[10, 20, 30]`, `[5, 15, 25]`, and `[100, 200, 300]`.',
            isCorrect: false,
            feedback:
              'All three tests are identical in structure (3 positive numbers) and will completely miss a division-by-zero crash on `[]` or `[-3, 0]`.',
          },
          {
            id: 'huge',
            label: 'One list containing `[1, 1, 1, 1, 1, 1, 1, 1, 1, 1]`.',
            isCorrect: false,
            feedback:
              'Ten positive 1s still never tests `0`, negative numbers, or an empty denominator.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Problem Specifications & Invariants',
        bridgeTitle: 'Next: Turning Fuzzy Questions into Exact Specifications',
        explanation:
          'Wrap up CS1 by learning how invariants and input-output contracts prove an algorithm CAN’T fail.',
        targetLessonId: 'cs-m1-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m1-7',
    courseCode: 'CS1.7',
    unitId: 'cs-m1',
    title: 'Specifications & Invariants: Knowing Why Code Works',
    centralQuestion:
      'If testing can never check all infinitely many inputs, how can we be 100% certain an algorithm works on every valid input?',
    interactionSummary:
      'Step through a running-maximum loop and watch its loop invariant stay true before and after every single element.',
    observableOutcome:
      'Write a clear Input/Output specification and use a loop invariant to explain why an iterative algorithm is guaranteed correct.',
    prerequisiteIds: ['cs-m1-6'],
    prerequisites: ['CS1.6 Counterexamples & Edge Cases'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 3A-AP-15 · Specifications & Loop Invariants',
    buildDiscover: {
      title: 'Watch a Loop Invariant Guard the Right Answer',
      prompt:
        'A **{{term:invariant|loop invariant}}** is a simple promise that stays True after every single step of a loop. Here, the promise is: *"After checking the first `k` items, `best` equals the largest of those `k` items."* Step through the Python code and verify that promise on every pass!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `temps = [14, 22, 9, 27, 18]
best = temps[0]
for i in range(1, len(temps)):
    if temps[i] > best:
        best = temps[i]
print(best)`,
        pauseBeforeStep: 6,
        predictQuestion:
          'After checking `temps[0..2]` (`14, 22, 9`), `best` is `22`. Next is `temps[3] = 27`. What happens to preserve our invariant for `temps[0..3]`?',
        predictOptions: [
          {
            id: 'update',
            label: '`27 > 22` is True, so `best` updates to `27`—keeping `best == max(temps[0..3])` True!',
            isCorrect: true,
            feedback:
              'Spot on! Because the promise starts True at index 0 (`14`) and stays True at every step, when the loop finishes `best` MUST equal the max of the entire list!',
          },
          {
            id: 'stay',
            label: '`best` stays `22` until the end of the loop.',
            isCorrect: false,
            feedback:
              'If `best` stayed `22` after seeing `27`, our invariant (`best == max of items seen so far`) would break right at index 3!',
          },
        ],
        promptHint: 'Notice why initializing best = temps[0] makes the invariant True BEFORE the loop even starts!',
      },
      insightCallout:
        'Tests catch mistakes; an invariant explains WHY no valid input can slip past your logic.',
    },
    whyItWorks: {
      title: 'Start True + Stay True + Stop = Proven Correct',
      prompt:
        'Like dominoes lined up in a row, proving a loop works on a list of *any* length `n >= 1` takes just three crisp checks on its {{term:invariant|loop invariant}}:',
      formulaReveal: {
        equation: 'Initialize (True at k = 1)  +  Maintain (k → k + 1)  +  Terminate (k = n)  ⇒  Correct!',
        caption: 'You never have to test n = 1,000,000 by hand once every single step preserves the invariant.',
      },
      workedExample: {
        title: 'The Chocolate-Bar Invariant Puzzle',
        problem:
          'You have a rectangular chocolate bar made of `24` unit squares (`4 × 6`). Each move picks ONE piece and snaps it along a grid line into two smaller pieces. What is the minimum number of snaps to separate all `24` individual squares?',
        steps: [
          {
            expression: 'Spot the invariant: Every single snap increases `pieces` by exactly `+1`!',
            explanation: 'Start state: `pieces = 1`. After `s` snaps—no matter which piece you pick—`pieces = 1 + s`.',
          },
          {
            expression: 'Goal state: `pieces = 24`  ⇒  1 + s = 24  ⇒  s = 23 snaps (always!)',
            explanation: 'Stacking pieces is forbidden, so NO clever order can beat 23 snaps—and NO clumsy order can take more than 23!',
          },
        ],
        takeaway:
          'Whenever a puzzle or algorithm looks overwhelming, ask: "What quantity changes predictably (or never changes at all) on every single step?"',
      },
      goDeeper: {
        title: 'Preconditions & Postconditions: Tony Hoare’s Contract Model of Software',
        formula: '{ Precondition P }   Code C   { Postcondition Q }',
        body: 'In 1969, computer scientist C. A. R. Hoare introduced "Hoare triples" to turn software reliability into an exact science: if the caller guarantees the Precondition `P` (for example, `len(temps) >= 1`), then running Code `C` is mathematically guaranteed to establish the Postcondition `Q` (`best == max(temps)`). Every modern API specification, type checker, and safety-critical flight controller builds on this contract idea!',
        dimensionalOrEngineeringNote:
          'Contract check: Always state what happens when a precondition fails—e.g., raise an explicit error or return `None` on an empty list `[]`.',
      },
    },
    yourTurn: {
      title: 'Apply the Chocolate-Bar Invariant',
      prompt:
        'Using the exact same rule (each snap splits one piece into two, adding `+1` to the piece count), how many snaps does it take to break a `5 × 7` (`35`-square) chocolate bar into `35` single squares?',
      mathInput: {
        prompt: 'Enter the exact number of snaps for 35 squares:',
        placeholder: 'e.g. 34',
        acceptedAnswers: ['34'],
        hint: 'You start with 1 whole bar and each snap adds +1 piece until you reach 35 pieces.',
        misconceptions: [
          {
            match: '35',
            feedback: 'Close! Remember you already start with 1 whole piece before making your very first snap: 1 + s = 35 → s = 34.',
          },
          {
            match: '10',
            feedback: '10 would require cutting stacked pieces at once; when each snap splits ONE piece, pieces grows by +1 per snap (35 − 1 = 34).',
          },
        ],
        fallbackFeedback: 'Solve 1 + s = 35 → s = 34 snaps.',
        successFeedback: '34 snaps—every single time, in any order! That is the quiet superpower of invariants.',
      },
    },
    applyIt: {
      title: 'Turn a Vague Request into a Precise Specification',
      prompt:
        'A product manager asks: *"Write a function to find the middle score."* Which clarifying specification resolves every ambiguity before you write a line of code?',
      quiz: {
        prompt: 'Choose the complete, unambiguous Input → Output specification:',
        allowRetry: true,
        options: [
          {
            id: 'spec',
            label: 'Input: non-empty list of numeric scores. Output: after sorting ascending, return middle item if length is odd, or average of two middle items if even; raise ValueError if empty.',
            isCorrect: true,
            feedback:
              'Crystal clear! It specifies unsorted inputs, odd vs. even length, and the empty-list precondition up front.',
          },
          {
            id: 'idx',
            label: 'Just return `scores[len(scores) // 2]` without sorting or checking length.',
            isCorrect: false,
            feedback:
              'On `[100, 1, 99]`, `scores[1]` returns `1` (the lowest score!) instead of the median `99`, and `[]` crashes with IndexError.',
          },
          {
            id: 'avg',
            label: 'Return `sum(scores) / len(scores)` and hope nobody passes an empty list.',
            isCorrect: false,
            feedback:
              'That computes the mean rather than the median ("middle score"), and crashes with ZeroDivisionError on `[]`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Bits, Numbers & Binary Place Value',
        bridgeTitle: 'Next Subtopic (CS2): How Computers Store Everything in 0s and 1s',
        explanation:
          'Dive inside the machine to see how switches of 0 and 1 represent numbers, emoji, colors, ciphers, and logic.',
        targetLessonId: 'cs-m2-1',
      },
    ],
  }),
];
