import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const MC_BIRTH_OF_CALCULUS_LESSONS: Lesson[] = [
  // =========================================================================
  // MC.1 — Zeno's Halving Room & Achilles: How Infinite Steps Birth the Limit
  // =========================================================================
  buildMathCourseLesson({
    id: 'math-mc-1',
    courseCode: 'MC.1',
    unitId: 'math-mc',
    title: 'Zeno’s Halving Room & Achilles: How Infinite Steps Birth the Limit',
    centralQuestion:
      'If crossing half a room takes 1 second, half of what remains takes 1/2 second, and half of what remains takes 1/4 second forever, why don’t you walk for eternity—and how did Zeno’s riddle give birth to the limit?',
    observableOutcome:
      'Distinguish infinitely many shrinking time steps approaching a finite limit from unbounded divergence, and compute exact geometric overtake limits for Zeno’s room-crossing and Achilles paradoxes.',
    interactionSummary:
      'Step across Zeno’s room halving by halving against the 2.000-second Limit Wall, then switch between Zeno’s catch-up camera and a continuous stadium clock in Achilles vs. the Tortoise.',
    prerequisiteIds: ['math-m5-7', 'math-m2-6'],
    prerequisites: ['Descartes speed-as-slope graphs & geometric ratios'],
    durationMinutes: 8,
    difficulty: 'Foundational',
    standardsTag: 'History & Foundations of Calculus · Zeno’s Dichotomy, Achilles & Finite Limits',
    buildDiscover: {
      title: 'Lab 1A: Cross Zeno’s Colonnade Room Halving by Halving',
      prompt:
        'Around 450 BCE in Elea, **Zeno** posed a riddle that rattled philosophy for two thousand years: to cross a room, you must first cross **half** of it (say in `1 second`), then **half of what’s left** (`1/4` room in `1/2 second`), then **half of what’s left** (`1/8` room in `1/4 second`), without end! Tap **Halve What’s Left** up to `12` steps, then toggle **Fixed 1 s Pauses** to see the exact {{term:limit|limit}} insight that broke Zeno’s spell.',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'zeno-room-halving',
        initialSteps: 4,
      },
      insightCallout:
        'Infinitely many pieces do NOT mean infinite time! Because each halved distance slice takes half as much time (1 + 1/2 + 1/4 + 1/8 + …), total elapsed time presses right up against a finite ceiling—the limit 2.000 seconds—instead of going on forever.',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 1B: Achilles vs. the Tortoise — Expose Zeno’s Camera Trick',
      prompt:
        'Now test Zeno’s most famous race: swift **Achilles (`10 m/s`)** gives a slow **Tortoise (`2 m/s`)** an `80 m` head start. Step through **Zeno Catch-Up Camera** (`Stage 1 → 6`): every time Achilles reaches where the Tortoise *was*, the Tortoise has crawled `1/5` farther! Why does Achilles seem trapped? Switch to **Continuous Real Clock** and press **Run Past 10.0 s**!',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'zeno-achilles-race',
      },
      insightCallout:
        'Zeno’s narrative secretly slows the camera down by 5× on every stage (8 s, then 1.6 s, then 0.32 s…), refusing to let the clock pass t = 10.000 s! Once time flows past that finite limit, Achilles glides smoothly ahead.',
    },
    whyItWorks: {
      title: 'Why Zeno Changed Mathematics Forever: Infinite Sums Can Have Finite Limits',
      prompt:
        'Ancient thinkers instinctively assumed that adding **infinitely many** positive numbers must blow up to infinity. Working through Zeno’s room-crossing proved a revolutionary truth: when each remaining step shrinks by a constant fraction `r` (`|r| < 1`), the partial sums never wander off forever—they crowd arbitrarily close to one exact ceiling called the **{{term:limit|limit}}**! For the room-crossing (`a = 1 s`, `r = 1/2`), after `N` halvings your elapsed time is `2 − (1/2)^{N−1}`, whose gap from `2` vanishes to zero as `N → ∞`:',
      formulaReveal: {
        equation: 'T = 1 + 1/2 + 1/4 + 1/8 + … = lim_{N→∞} [ 2 − (1/2)^{N−1} ] = 2 seconds',
        caption: 'General convergent geometric limit (|r| < 1):  a + ar + ar² + … = a / (1 − r).',
      },
      workedExample: {
        title: 'Pinning Down Achilles’ Exact Overtake Time Both Ways',
        problem:
          'Achilles runs at 10 m/s from 0 m while the Tortoise moves at 2 m/s from an 80 m head start. Show that Zeno’s infinite catch-up series and Descartes’ linear algebra give the exact same overtake time.',
        steps: [
          {
            expression: 'Zeno stages:  t₁ = 80/10 = 8 s,  t₂ = 16/10 = 1.6 s,  t₃ = 0.32 s  (first term a = 8, ratio r = 0.2)',
            explanation: 'Each time Achilles closes the gap, the Tortoise advances 2/10 = 0.2 of that distance, shrinking each time slice by r = 0.2.',
          },
          {
            expression: 'Infinite sum limit:  T = a / (1 − r) = 8 / (1 − 0.2) = 8 / 0.8 = 10.0 seconds   (at x = 10 × 10 = 100 m)',
            explanation: 'Check with algebra: 10t = 80 + 2t ⇒ 8t = 80 ⇒ t = 10.0 s! Infinitely many shrinking intervals finish in 10 seconds flat.',
          },
        ],
        takeaway: 'Zeno’s paradox wasn’t a flaw in motion—it was humanity’s first glimpse that an infinite process can converge to a crisp finite limit!',
      },
      goDeeper: {
        title: 'Why Aristotle Separated “Potential” From “Actual” Infinity for 2,000 Years',
        formula: 'Divergent Harmonic Contrast:   1 + 1/2 + 1/3 + 1/4 + … = +∞   vs.   1 + 1/2 + 1/4 + 1/8 + … = 2',
        body: 'Troubled by Zeno’s paradoxes, Aristotle declared that mathematicians could speak only of "potential infinity" (keep dividing as long as you wish) and never "actual completed infinity." That taboo protected Greek geometry from contradictions—remember Nicole Oresme proved in 1350 that shrinking steps alone aren’t enough, since 1 + 1/2 + 1/3 + 1/4 + … grows past every bound! Only when Cauchy and Weierstrass formalized the limit of partial sums lim_{N→∞} S_N = L did mathematics rigorously tame Zeno’s infinite steps.',
        dimensionalOrEngineeringNote:
          'Unit check on a / (1 − r): ratio r = v_tortoise / v_achilles is dimensionless, so a / (1 − r) keeps the exact units of the first time step a (seconds).',
      },
    },
    yourTurn: {
      title: 'Find the Exact Finite Time Limit Across a Wider Hall',
      prompt:
        'A walker crosses the first **half** of a long marble hall in **`3` seconds**, half of what remains in **`1.5` seconds**, half of what remains in **`0.75` seconds**, and so on (`3 + 1.5 + 0.75 + …`, first term `a = 3`, ratio `r = 0.5`). What exact **limit time** (in seconds) does it take to cross the entire hall?',
      mathInput: {
        prompt: 'Compute the exact finite time limit 3 + 1.5 + 0.75 + … (in seconds):',
        placeholder: 'e.g. 6',
        unitSuffix: 's',
        acceptedAnswers: ['6', '6.0'],
        misconceptions: [
          {
            match: '5.25',
            feedback: '5.25 s is only the sum of the first three halvings (3 + 1.5 + 0.75)! Use the limit formula a / (1 − r) = 3 / (1 − 0.5) to sum ALL infinitely many halvings.',
          },
          {
            match: '3',
            feedback: '3 seconds crosses only the first half of the hall! Crossing at steady speed takes another 3 seconds across all remaining halves combined: 3 / (1 − 0.5) = 6 s.',
          },
        ],
        hint: 'Use T = a / (1 − r) with first step a = 3 s and halving ratio r = 1/2 (or notice half the hall at steady pace takes 3 s!).',
        fallbackFeedback: 'Evaluate 3 / (1 − 0.5) = 3 / 0.5 to find the exact finite limit in seconds.',
        successFeedback: 'Exact! The infinite halving series 3 + 1.5 + 0.75 + … converges to the finite limit 3 / (1 − 0.5) = 6 seconds.',
      },
    },
    applyIt: {
      title: 'Why Zeno’s Room-Crossing Insight Matters to All of Calculus',
      prompt:
        'A friend argues: *"If Zeno splits a walk across a bedroom into infinitely many halfway steps (1/2, 1/4, 1/8, 1/16, …), then finishing infinitely many steps MUST take forever!"*',
      quiz: {
        prompt: 'Which explanation best captures the mathematical breakthrough that resolves Zeno’s room-crossing paradox?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Real rooms are made of large floor tiles, so after four or five steps you stop dividing space and teleport across the gap.',
            isCorrect: false,
            feedback: 'Even in a purely continuous mathematical space with infinitely many subdivisions, the sum of shrinking time intervals still finishes in finite time!',
          },
          {
            id: 'b',
            label: 'Each halved distance slice takes half as much time (1 + 1/2 + 1/4 + …), so the partial sums approach a finite limit (2 s) rather than growing forever.',
            isCorrect: true,
            feedback: 'Spot on! Realizing that an infinite sequence of shrinking intervals converges to a finite limit—rather than taking forever—unlocked infinite series and integral calculus.',
          },
          {
            id: 'c',
            label: 'Adding infinitely many positive numbers always equals infinity in math, proving human eyes merely hallucinate motion.',
            isCorrect: false,
            feedback: 'That was Zeno’s exact Eleatic claim! Convergent geometric series prove that infinitely many positive terms CAN have a finite sum like 2.',
          },
          {
            id: 'd',
            label: 'After step 10, the time slices become negative numbers that subtract away the extra seconds.',
            isCorrect: false,
            feedback: 'Every single time slice (1/2)ⁿ stays strictly positive—they simply shrink exponentially fast so their running total never passes 2.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Limits Visually: Approaching Without Touching',
        bridgeTitle: 'Zeno’s Finite Ceiling Becomes the Formal Limit lim_{x→c} f(x)',
        explanation: 'Every formal limit in University Calculus M7.1 formalizes the exact ceiling intuition discovered in Zeno’s room-crossing.',
        targetLessonId: 'math-m7-1',
      },
      {
        targetSubjectId: 'physics',
        targetConcept: 'Galileo’s Ramps & Water Clock',
        bridgeTitle: 'Measuring Continuous Time With Steady Water Flow',
        explanation: 'Galileo bypassed Zeno’s philosophical traps by weighing steady water flow against rolling spheres in Padua.',
        targetLessonId: 'phys-c-7-1',
      },
    ],
  }),

  // =========================================================================
  // MC.2 — Zeno's Frozen Arrow & the Zero-Over-Zero Motion Crisis
  // =========================================================================
  buildMathCourseLesson({
    id: 'math-mc-2',
    courseCode: 'MC.2',
    unitId: 'math-mc',
    title: 'Zeno’s Frozen Arrow & Why Greek Math Feared Zero Divided by Zero',
    centralQuestion:
      'At a single frozen instant (Δt = 0), a flying arrow moves zero inches (Δx = 0)—so how can it possess an exact speed right then without dividing zero by zero?',
    observableOutcome:
      'Explain why Zeno’s Frozen Arrow paradox stalled mathematical kinematics for two millennia and compute instantaneous speed as the limit of Δx / Δt over shrinking nonzero time windows.',
    interactionSummary:
      'Compare Zeno’s frozen Δt = 0 frame against shrinking strobe-shutter windows on a flying arrow, then zoom 100× into its curved trajectory until curvature flattens into a straight tangent.',
    prerequisiteIds: ['math-mc-1'],
    prerequisites: ['Zeno’s room-crossing & the concept of a finite limit (MC.1)'],
    durationMinutes: 8,
    difficulty: 'Foundational',
    standardsTag: 'History & Foundations of Calculus · Zeno’s Arrow, 0/0 Indeterminacy & Local Linearity',
    buildDiscover: {
      title: 'Lab 2A: Zeno’s Strobe-Shutter Arrow — Escape the 0 / 0 Freeze!',
      prompt:
        'Zeno saved his sharpest weapon for **The Arrow Paradox**: freeze a flying bronze arrow at one single instant (`Δt = 0`). In zero time it moves zero distance (`Δx = 0`), occupying a space equal to itself—just like an arrow sitting motionless on a table! Toggle **Zeno Frozen Instant (`Δt = 0`)** below to hit the `0 / 0` wall, then switch to **Shrinking Shutter (`Δt > 0`)** and tap `Δt = 1s → 0.25s → 0.05s → 0.005s`!',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'zeno-strobe-arrow',
        initialTimeSec: 2.0,
        initialDeltaT: 0.5,
      },
      insightCallout:
        'Look at the speedometer as Δt shrinks from 1.0 s down to 0.005 s: Δx and Δt BOTH approach 0, yet their ratio Δx / Δt refuses to vanish or explode—it locks cleanly onto 18.000 m/s!',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 2B: Zoom 100× Until the Curved Flight Path Turns Straight',
      prompt:
        'Why does `Δx / Δt` settle onto one exact number instead of wobbling forever? Put the arrow’s curved distance-vs.-time graph `x(t) = 3t² + 6t` under the **Optical Linearity Microscope** below and click **`1×` → `5×` → `25×` → `100×`**! Watch what happens to the curved blue arc against the straight gold {{term:tangent-line|tangent}} ramp.',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'zeno-curve-zoom',
        initialTimeSec: 2.0,
        initialZoom: 1,
      },
      insightCallout:
        'Magnifying by 100× shrinks Δt by 100×, which crushes the curved term 3(Δt)² by 10,000×! Up close, every smooth curve behaves like a straight Descartes line with one unmistakable slope.',
    },
    whyItWorks: {
      title: 'Why Zeno Forced Humanity to Invent the Derivative Limit',
      prompt:
        'Now you see **why Zeno is so important**: he proved that you can *never* define instantaneous speed inside one isolated, frozen `Δt = 0` snapshot (`0 / 0` has no meaning—`0 × 5 = 0` and `0 × 999 = 0`!). Because Greek mathematicians refused both `0 / 0` and dividing distance by time, Euclidean geometry stayed frozen in static triangles and circles for nearly 2,000 years. Calculus answers Zeno with a breathtaking pivot: **instantaneous speed is a neighborhood property**—the {{term:limit|limit}} that average speeds `Δx / Δt` approach across shrinking *nonzero* windows `Δt → 0`!',
      formulaReveal: {
        equation: 'v(t₀) = lim_{Δt → 0} [ x(t₀ + Δt) − x(t₀) ] / Δt     (Δt ≠ 0 cancels the 0/0 trap!)',
        caption: 'For x(t) = 3t² + 6t:  Δx / Δt = (6t₀ + 6) + 3·Δt  →  6t₀ + 6  as Δt → 0.',
      },
      workedExample: {
        title: 'Canceling Zeno’s Zero Factor on an Accelerating Arrow',
        problem:
          'An arrow’s position is x(t) = 3t² + 6t meters. Find its exact instantaneous speed right at t₀ = 3 seconds by simplifying Δx / Δt for Δt ≠ 0 before taking the limit Δt → 0.',
        steps: [
          {
            expression: 'x(3) = 3(9) + 18 = 45 m   |   x(3 + Δt) = 3(3 + Δt)² + 6(3 + Δt) = 45 + 24·Δt + 3(Δt)²',
            explanation: 'Compute where the arrow sits at t = 3 s and slightly later at t = 3 + Δt.',
          },
          {
            expression: 'Δx / Δt = [ 24·Δt + 3(Δt)² ] / Δt = 24 + 3·Δt   (valid for every Δt ≠ 0!)   ⇒   lim_{Δt→0} (24 + 3·Δt) = 24 m/s',
            explanation: 'Because Δt ≠ 0 inside the limit, Δt cancels cleanly out of numerator and denominator, leaving 24 m/s as Δt → 0!',
          },
        ],
        takeaway: 'We never divide 0 by 0: we divide nonzero Δx by nonzero Δt first, cancel Δt algebraically, and read off the surviving finite limit!',
      },
      goDeeper: {
        title: 'From Elea to Oxford’s Merton Calculators, Descartes & Modern Physics',
        formula: 'Local Taylor Expansion:   x(t₀ + Δt) = x(t₀) + v(t₀)·Δt + ½ a(t₀)·(Δt)² + …',
        body: 'In the 1330s, medieval scholars at Merton College, Oxford ("the Oxford Calculators") took the first daring step past Aristotle by treating velocity itself as a varying intensity, proving the Mean Speed Theorem that Galileo later tested on wooden ramps. Once René Descartes gave time its own coordinate axis in 1637, Zeno’s arrow riddle transformed into a crisp geometric question: how do you find the tangent slope to a curve at one point? Every differential equation in physics and quantum mechanics descends directly from answering Zeno’s arrow!',
        dimensionalOrEngineeringNote:
          'Even though both numerator Δx (meters) and denominator Δt (seconds) shrink toward 0, their quotient keeps full physical units of meters per second (m/s) all the way to the limit!',
      },
    },
    yourTurn: {
      title: 'Resolve Zeno’s Arrow Speed at t = 4 Seconds',
      prompt:
        'Using the arrow’s flight law **`x(t) = 3t² + 6t`** (in meters), we saw that simplifying `[x(t + Δt) − x(t)] / Δt` for `Δt ≠ 0` gives **`6t + 6 + 3·Δt`**. As the shutter window shrinks to the limit **`Δt → 0`**, what is the arrow’s exact instantaneous speed (in `m/s`) at **`t = 4` seconds**?',
      mathInput: {
        prompt: 'Enter the arrow’s instantaneous speed at t = 4 s (in m/s):',
        placeholder: 'e.g. 30',
        unitSuffix: 'm/s',
        acceptedAnswers: ['30', '30.0'],
        misconceptions: [
          {
            match: '72',
            feedback: '72 meters is the arrow’s total POSITION x(4) = 3(16) + 24 = 72 m! Plug t = 4 into the limit speed formula v(t) = 6t + 6.',
          },
          {
            match: '18',
            feedback: '18 m/s is the average speed 72 m / 4 s across the whole 4-second flight (or the instantaneous speed back at t = 2 s). Evaluate 6(4) + 6!',
          },
          {
            match: '0',
            feedback: '0 would fall right into Zeno’s frozen-frame trap! Taking the limit of 6t + 6 + 3·Δt as Δt → 0 leaves 6(4) + 6 = 30 m/s.',
          },
        ],
        hint: 'Set Δt → 0 in 6t + 6 + 3·Δt to get v(t) = 6t + 6, then substitute t = 4.',
        fallbackFeedback: 'Evaluate v(4) = 6(4) + 6 in meters per second.',
        successFeedback: 'Bullseye! As Δt → 0, the +3·Δt error vanishes, leaving exact instantaneous velocity v(4) = 6(4) + 6 = 30 m/s.',
      },
    },
    applyIt: {
      title: 'How Calculus Defeats Zeno’s Frozen-Frame Argument',
      prompt:
        'Zeno argued: *"At the single instant t = 2 s, no time elapses (Δt = 0), so the arrow moves zero distance (Δx = 0), just like a stationary arrow. Since time is composed of instants, a flying arrow never moves!"*',
      quiz: {
        prompt: 'How does differential calculus rigorously resolve Zeno’s Frozen Arrow paradox?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Calculus defines 0 divided by 0 to equal 1 whenever an object is made of bronze.',
            isCorrect: false,
            feedback: '0 / 0 remains strictly undefined everywhere in mathematics—assigning it 1 would break basic arithmetic immediately!',
          },
          {
            id: 'b',
            label: 'Calculus proves time only jumps forward in discrete 0.1-second ticks so Δt can never shrink below 0.1 s.',
            isCorrect: false,
            feedback: 'Classical calculus models space and time as completely continuous, allowing Δt to shrink smaller than any positive threshold!',
          },
          {
            id: 'c',
            label: 'Instantaneous velocity is defined not inside an isolated Δt = 0 snapshot, but as the unique limit of average speeds Δx / Δt across arbitrarily tiny nonzero windows around t = 2 s.',
            isCorrect: true,
            feedback: 'Crystal clear! Moving vs. resting arrows look identical in one isolated Δt = 0 frame, yet their nearby positions x(2 + Δt) produce completely different limits (18 m/s vs. 0 m/s) as Δt → 0.',
          },
          {
            id: 'd',
            label: 'A flying arrow stretches physically longer in photographs, and calculus measures the length of the wooden shaft.',
            isCorrect: false,
            feedback: 'Motion blur on film comes from a nonzero shutter window Δt > 0—the arrow’s physical shaft length stays constant!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Why Slope Changes: Discovering the Derivative Visually',
        bridgeTitle: 'Shrinking Secant Chords Into Instantaneous Tangents',
        explanation: 'In M7.3 you generalize Zeno’s arrow limit to differentiate any smooth algebraic or trigonometric curve.',
        targetLessonId: 'math-derivative',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Descartes & Speed as Line Steepness',
        bridgeTitle: 'From Descartes’ Straight Ramps to Curving Motion',
        explanation: 'Descartes turned steady speed into straight-line slope in M2.1 & M2.6; calculus zooms in until curved motion becomes locally straight too!',
        targetLessonId: 'math-m2-1',
      },
    ],
  }),

  // =========================================================================
  // MC.3 — Newton's 1666 Plague Year: Flowing Fluxions, the Apple & the Moon
  // =========================================================================
  buildMathCourseLesson({
    id: 'math-mc-3',
    courseCode: 'MC.3',
    unitId: 'math-mc',
    title: 'Newton’s 1666 Plague Year: Flowing Fluxions, the Apple & the Falling Moon',
    centralQuestion:
      'Isolated on his family farm during the 1665–1666 Great Plague, how did 23-year-old Isaac Newton invent flowing "fluxions" and connect a falling apple to the Moon’s orbit to explain Kepler’s ellipses?',
    observableOutcome:
      'Compute Newton’s instantaneous fluxion ẏ from a flowing fluent y(t) via vanishing time moments o → 0, and verify the 1/60² inverse-square gravity ratio linking Earth’s 4.90 m one-second apple fall to the Moon’s 1.36 mm orbital bend.',
    interactionSummary:
      'Shrink Newton’s fleeting moment o → 0 on Galileo’s y = t² ramp speedometer, then test 1/r, 1/r², and 1/r³ gravity laws in the Woolsthorpe Apple-to-Moon Orbit Lab.',
    prerequisiteIds: ['math-mc-2'],
    prerequisites: ['Zeno’s arrow limit (MC.2) & Galileo’s t² ramp law'],
    durationMinutes: 9,
    difficulty: 'Intermediate',
    standardsTag: 'History & Foundations of Calculus · Newton’s Fluxions, Inverse-Square Gravity & Kepler Orbits',
    buildDiscover: {
      title: 'Lab 3A: Woolsthorpe Notebook — Flowing Fluents (y = t²) & Fluxions (ẏ = 2t)',
      prompt:
        'In August 1665, bubonic plague shuttered Cambridge University and sent a quiet student named **Isaac Newton** home to Woolsthorpe Manor. Rather than chopping curves into Zeno’s dead points, Newton pictured curves as paths traced by continuously **flowing quantities** (*fluents*, `y`) moving at instantaneous **speeds** (*fluxions*, `ẏ`)! Press **Flow Time `t`** and **Snap `o → 0.001`** below to watch Galileo’s `1, 4, 9, 16` distance law reveal linear speed `ẏ = 2t`!',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'newton-fluxion-ramp',
        initialTimeSec: 2.0,
        initialDeltaT: 0.4,
      },
      insightCallout:
        'Newton used the letter o for an infinitely brief moment of time: [(t + o)² − t²] / o simplifies to 2t + o, so as moment o vanishes, Galileo’s quadratic distance y = t² yields exact linear speed ẏ = 2t and constant acceleration ÿ = 2!',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 3B: The Orchard Apple & the Falling Moon — Why Only 1/r² Makes Kepler Ellipses',
      prompt:
        'Watching an apple drop in the Woolsthorpe orchard while the Moon hung overhead `60` Earth-radii (`60 Rₑ`) away, Newton asked a staggering question: *Is the Moon falling toward Earth every single second by the exact same gravity pulling this apple—diluted by distance squared* (`60² = 3,600`)? Toggle **`1/r² (Newton)`** vs. **`1/r Test`** and **`1/r³ Test`**, and try **Kepler Ellipse (`0.86×`)**!',
      widget: {
        type: 'math-zeno-newton-lab',
        mode: 'newton-apple-moon',
        initialGravityPower: 2,
      },
      insightCallout:
        'At 1 R_E an apple falls 4.90 m in 1 second. Divided by 60² = 3,600, Newton predicted the Moon must fall 4,900 mm ÷ 3,600 = 1.36 mm below its straight tangent line every second—matching astronomy "pretty nearly" and bending straight inertia into closed Kepler ellipses!',
    },
    whyItWorks: {
      title: 'One Universal Clockwork Law Powered by Differential Calculus',
      prompt:
        'Before 1666, humanity lived in two separate universes: Galileo’s `d = ½gt²` rules governed earthly apples and cannonballs, while Kepler’s three laws governed heavenly planets—with **nobody** knowing *why* planets traced ellipses! Newton’s calculus bridged heaven and Earth in two strokes: **(1) Fluxions** let him track how a force continuously bends velocity vectors instant by instant (`F = m·ÿ`), and **(2) The Moon Test** proved Earth’s gravity reaches all the way across space, weakening with the **square of distance (`1/r²`)**—the unique power law where every bound orbit closes into an exact **Kepler ellipse** with the central body at one focus!',
      formulaReveal: {
        equation: 'Fluent y = tⁿ  ⇒  Fluxion ẏ = n·t^{n−1}     |     g(r) = g_Earth · (R_E / r)²   ⇒   4.90 m / 60² = 1.36 mm/s',
        caption: 'Newton used calculus to prove that an inverse-square force F = GMm / r² mathematically forces ALL THREE of Kepler’s planetary laws!',
      },
      workedExample: {
        title: 'Reproducing Newton’s 1666 Woolsthorpe Apple-to-Moon Calculation',
        problem:
          'At Earth’s surface (distance 1 R_E from Earth’s center), a dropped apple falls d_apple = 4.90 m (4,900 mm) from rest in t = 1.00 s. Assuming gravity weakens as 1/r², how many millimeters does a satellite at r = 10 R_E fall below its straight-line tangent in 1.00 s?',
        steps: [
          {
            expression: 'Inverse-square dilution factor at 10 R_E:   g(10 R_E) / g(1 R_E) = (1 / 10)² = 1 / 100',
            explanation: 'Moving 10× farther from Earth’s center weakens gravitational acceleration by 10² = 100×.',
          },
          {
            expression: '1-second drop below straight tangent:   d = 4,900 mm / 100 = 49.0 mm   (4.90 cm)',
            explanation: 'Since d = ½ g(r) t² with t = 1 s, the 1-second drop scales in direct proportion to local gravity g(r)!',
          },
        ],
        takeaway: 'Orbiting objects never "turn off" gravity—they coast forward horizontally fast enough that Earth’s curved surface drops away beneath their continuous gravitational fall!',
      },
      goDeeper: {
        title: 'Edmond Halley’s 1684 Visit to Cambridge & the Birth of the Principia',
        formula: 'Kepler’s 2nd Law = Angular Momentum dA/dt = ½ r² θ̇ = const   |   1/r² Force  ⇔  Conic Section r(θ) = p / (1 + e cos θ)',
        body: 'Astonishingly, after proving in his twenties that inverse-square gravity produces ellipses, hyperbolas, and parabolas, secretive Newton shoved his papers into a desk drawer for nearly twenty years! In August 1684, astronomer Edmond Halley (of Halley’s Comet fame) traveled to Cambridge and asked Newton what path a planet would follow under a 1/r² force. "An ellipse," Newton replied instantly. "How do you know?" gasped Halley. "Why, I have calculated it!" Halley coaxed and personally financed Newton into publishing the three-volume Philosophiae Naturalis Principia Mathematica (1687)—crowning the Clockwork Universe.',
        dimensionalOrEngineeringNote:
          'Shell Theorem bonus: Newton also invented integral-style spherical slicing to prove a solid sphere pulls external objects exactly as if all its mass sat at its center point!',
      },
    },
    yourTurn: {
      title: 'Test Inverse-Square Gravity at 7 Earth Radii',
      prompt:
        'At `1 R_E` (Earth’s surface), an apple drops **`4.9` meters** (`4,900 mm`) in `1 second`. Using Newton’s inverse-square law `d(r) = 4,900 mm / (r / R_E)²`, how many **millimeters** does a spacecraft at **`r = 7 R_E`** fall toward Earth below its straight-line path during `1 second`?',
      mathInput: {
        prompt: 'Compute the 1-second gravitational drop at r = 7 R_E (in mm):',
        placeholder: 'e.g. 100',
        unitSuffix: 'mm',
        acceptedAnswers: ['100', '100.0'],
        misconceptions: [
          {
            match: '700',
            feedback: '700 mm divided by 7 instead of 7² = 49! Remember gravity weakens with distance SQUARED: 4,900 mm ÷ 49.',
          },
          {
            match: '0.1',
            feedback: '0.1 meters equals 100 millimeters! Report your answer in millimeters (4,900 mm ÷ 49 = 100 mm).',
          },
        ],
        hint: 'Square the distance ratio 7² = 49, then divide 4,900 mm by 49.',
        fallbackFeedback: 'Compute 4,900 / 7² = 4,900 / 49 in millimeters.',
        successFeedback: 'Exact! At 7 R_E, gravity is 7² = 49× weaker, so in 1 second the craft drops 4,900 mm ÷ 49 = 100 mm below its straight tangent.',
      },
    },
    applyIt: {
      title: 'Why Newton Needed Calculus to Complete Galileo and Kepler’s Revolution',
      prompt:
        'Kepler had already discovered *from Tycho’s Mars data* that planets move in ellipses (`P7.3–P7.5`), and Galileo had discovered *from wooden ramps* that falling objects obey `d ∝ t²` (`P7.1–P7.2`).',
      quiz: {
        prompt: 'Why did Isaac Newton have to invent calculus (fluxions) to unite Galileo’s earthly falling apples with Kepler’s planetary ellipses?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because planets travel at one fixed speed along straight polygon edges where simple Distance = Speed × Time applies.',
            isCorrect: false,
            feedback: 'Kepler’s First and Second Laws showed planets speed up near perihelion and slow down near aphelion along continuously curving ellipses!',
          },
          {
            id: 'b',
            label: 'Because along an ellipse, a planet’s distance r, gravitational pull GMm/r², speed, and direction ALL change continuously every instant—requiring differential equations of instantaneous rates.',
            isCorrect: true,
            feedback: 'Brilliant synthesis! Static algebra cannot track a force whose strength and angle shift continuously at every point; Newton’s calculus tracks instantaneous acceleration vectors to prove 1/r² gravity forces Kepler’s three laws.',
          },
          {
            id: 'c',
            label: 'Because Galileo’s ramp experiments were completely wrong on Earth and had to be replaced by linear d = v·t gravity.',
            isCorrect: false,
            feedback: 'Galileo’s d = ½gt² law is the exact local-earth limit of Newton’s universal gravity when altitude changes are tiny compared to Earth’s 6,371 km radius!',
          },
          {
            id: 'd',
            label: 'Because the Moon experiences zero gravitational pull from Earth once it rises above the atmosphere.',
            isCorrect: false,
            feedback: 'Without Earth’s continuous 1.36 mm/s gravitational pull bending its path every second, the Moon would coast off along a straight line into deep space!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Kepler’s Three Planetary Laws',
        bridgeTitle: 'Newton Proves Why Mars Must Obey Kepler’s Ellipse, Area & T² = a³ Laws',
        explanation: 'Explore Kepler’s three empirical Mars breakthroughs in the Clockwork Universe Physics room that Newton derived from 1/r² gravity!',
        targetLessonId: 'phys-c-7-3',
      },
      {
        targetSubjectId: 'physics',
        targetConcept: 'Galileo’s Parabola & Ramps',
        bridgeTitle: 'From Galileo’s Projectile Parabola to Newton’s Orbiting Moon',
        explanation: 'Throw Galileo’s horizontal projectile fast enough over a spherical Earth and its parabolic arc wraps all the way into Newton’s lunar orbit.',
        targetLessonId: 'phys-c-7-2',
      },
    ],
  }),

  // =========================================================================
  // MC.4 — Leibniz's Masterpiece & the Royal Society Feud: dy/dx and ∫
  // =========================================================================
  buildMathCourseLesson({
    id: 'math-mc-4',
    courseCode: 'MC.4',
    unitId: 'math-mc',
    title: 'Leibniz’s Notation & the Royal Society Feud: How dy/dx and ∫ Built Modern Science',
    centralQuestion:
      'While Newton guarded his plague-year notebooks in secrecy, how did German diplomat Gottfried Leibniz independently invent calculus in Paris—and why did his dy/dx and ∫ symbols triumph even after Newton’s Royal Society condemned him?',
    observableOutcome:
      'Interpret Leibniz’s characteristic triangle (dy/dx) and elongated S integral (∫ y dx) geometrically, apply fraction-style unit cancellation in the Chain Rule (dy/dx = dy/du · du/dx), and explain the scientific impact of the Newton–Leibniz priority dispute.',
    interactionSummary:
      'Toggle between Leibniz’s dy/dx & ∫ y dx notation and Newton’s ẏ dots on the Characteristic Triangle Workbench, then step through the 1666–1712 Priority Feud & Linked-Gear Chain Rule lab.',
    prerequisiteIds: ['math-mc-3'],
    prerequisites: ['Newton’s fluxions & shrinking slope ratios (MC.3)'],
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'History & Foundations of Calculus · Leibniz Differentials, Integral Notation & Chain Rule',
    buildDiscover: {
      title: 'Lab 4A: Paris, November 11, 1675 — Leibniz Draws dy/dx & the First ∫ Sign',
      prompt:
        'Ten years after Newton’s secret Woolsthorpe notebooks, polymath diplomat **Gottfried Wilhelm Leibniz** sat by candlelight in Paris studying Blaise Pascal’s tiny right triangle of curve increments (`dx` run, `dy` rise) and tall thin area ribbons (`y · dx`). Toggle between **Leibniz (`dy/dx` & `∫ y dx`)** and **Newton Dots (`ẏ / ẋ`)** while shrinking **`dx`** below!',
      widget: {
        type: 'math-leibniz-ftc-lab',
        mode: 'leibniz-triangle-sum',
        initialX: 1.6,
        initialDx: 0.35,
      },
      insightCallout:
        'Leibniz designed "symbols that think for you": dy/dx visually records tiny rise ÷ tiny run, while stretching the letter S (for Latin Summa, "sum") into ∫ y dx visually records summing thin rectangles of height y and width dx!',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 4B: The Bitter Royal Society Feud & Linked-Gear Chain Rule Bench',
      prompt:
        'Step across the four historical eras (`1666 Plague` → `1675 Paris` → `1684 Print` → `1712 Feud`) to trace how independent genius spiraled into science’s fiercest war—where Royal Society President Isaac Newton **secretly authored** the "impartial" 1712 committee report against Leibniz! Then adjust both brass gear ratios to see why Continental scientists riding **`(dy/du)·(du/dx)`** raced a century ahead.',
      widget: {
        type: 'math-leibniz-ftc-lab',
        mode: 'leibniz-feud-gears',
      },
      insightCallout:
        'Look at the middle gear du: in Leibniz’s notation (dy / du) · (du / dx) = dy / dx, the intermediate differential du and its physical units (turns) cancel right before your eyes just like ordinary fractions!',
    },
    whyItWorks: {
      title: 'Great Notation Is Cognitive Leverage—It Guides Your Next Algebraic Move',
      prompt:
        'Historians now agree beyond doubt: **Newton invented calculus first** (1665–1666), **Leibniz invented it independently** (1673–1676) and **published it first** (1684). Why do almost all modern textbooks, physicists, and AI engineers write `dy/dx` and `∫ f(x) dx` today (reserving Newton’s dots `ẋ, ẍ` mainly for time derivatives in mechanics)? Because Leibniz’s differentials explicitly name **both** the output change *and* the input variable! Whenever three quantities link in a chain `x → u → y`, their small increments multiply `(Δy / Δu) · (Δu / Δx) = Δy / Δx`, passing cleanly in the limit to the **Chain Rule**:',
      formulaReveal: {
        equation: 'dy / dx = (dy / du) · (du / dx)       |       ∫_a^b y dx = lim_{Δx→0} ∑ y · Δx   (∫ = Summa)',
        caption: 'In integration by substitution, writing u = g(x) ⇒ du = g′(x) dx turns ∫ f(g(x)) g′(x) dx into ∫ f(u) du automatically!',
      },
      workedExample: {
        title: 'Using Leibniz’s Self-Canceling Units on a Expanding Oil Ripple',
        problem:
          'A circular ripple’s radius r grows at dr/dt = 3 m/s. Given circle area A = πr² (so dA/dr = 2πr), use Leibniz’s Chain Rule dA/dt = (dA/dr)·(dr/dt) to find how fast area is growing (in m²/s) when r = 5 m (using π ≈ 3.14 or exact π—let’s compute in multiples of π first, then check units!).',
        steps: [
          {
            expression: 'dA / dr = 2πr = 2π(5 m) = 10π m²/m     (rate of area per meter of radius)',
            explanation: 'Notice the geometric meaning: adding a thin ring dr onto circumference 2πr adds area dA ≈ (2πr)·dr!',
          },
          {
            expression: 'dA / dt = (dA / dr) · (dr / dt) = (10π m²/m) × (3 m/s) = 30π m²/s ≈ 94.25 m²/s',
            explanation: 'Meters of radius cancel top and bottom: (m² / m) × (m / s) = m²/s—exact area growth per second!',
          },
        ],
        takeaway: 'If your differential units cancel to the right target unit, your Chain Rule setup is almost impossible to get upside-down!',
      },
      goDeeper: {
        title: 'How Boycotting Leibniz’s dy/dx Froze British Mathematics for a Century',
        formula: 'Euler, Bernoullis, Lagrange & Laplace (dy/dx, ∂u/∂t, ∫)   vs.   18th-Century British Dot Isolation (ẏ)',
        body: 'The human cost of the Royal Society feud was heartbreaking: Leibniz died in Hanover in 1716 virtually alone, with only his secretary attending his funeral while the Royal Court ignored him. Yet national pride backfired on Britain! Loyal British professors refused to touch Continental dy/dx notation for over a hundred years, falling far behind Leonhard Euler, the Bernoullis, Lagrange, and Laplace as Continental mathematicians built partial differential equations, fluid dynamics, and celestial mechanics. Only in the 1810s did young Cambridge reformers (Charles Babbage, John Herschel, and George Peacock) found the "Analytical Society" to bring "the principles of pure d-ism as opposed to the dot-age of the University" back to England!',
        dimensionalOrEngineeringNote:
          'Careful nuance: dy/dx is the single limit lim_{Δx→0} (Δy/Δx), not literally two numbers divided—yet because finite ratios Δy/Δx = (Δy/Δu)(Δu/Δx) obey fraction algebra before taking limits, dy and dx behave cleanly like canceling differentials in single-variable calculus!',
      },
    },
    yourTurn: {
      title: 'Multiply Linked Rates With Leibniz’s Chain Rule',
      prompt:
        'In a clockwork hoist, turning the hand crank `x` spins the middle axle `u` at **`du/dx = 4` turns per crank**, and spinning axle `u` lifts the lantern `y` at **`dy/du = 2.5` meters per turn**. By Leibniz’s Chain Rule **`dy/dx = (dy/du) · (du/dx)`**, how many **meters** does the lantern rise per single hand crank?',
      mathInput: {
        prompt: 'Compute dy/dx = (dy/du) · (du/dx) in meters per crank:',
        placeholder: 'e.g. 10',
        acceptedAnswers: ['10', '10.0'],
        misconceptions: [
          {
            match: '6.5',
            feedback: '6.5 added 4 + 2.5 instead of multiplying! Linked rates multiply so units cancel: (2.5 m/turn) × (4 turns/crank).',
          },
          {
            match: '1.6',
            feedback: '1.6 divided 4 ÷ 2.5 (giving turns² / (m·crank) — scrambled units!). Multiply (2.5 m/turn) × (4 turns/crank) so "turn" cancels!',
          },
        ],
        hint: 'Multiply (2.5 m/turn) × (4 turns/crank) and watch "turns" cancel top and bottom.',
        fallbackFeedback: 'Evaluate (dy/du) × (du/dx) = 2.5 × 4.',
        successFeedback: 'Spot on! (2.5 m/turn) × (4 turns/crank) = 10 meters per crank—intermediate units cancel cleanly.',
      },
    },
    applyIt: {
      title: 'Why Leibniz’s Symbols Triumphed Across World Science',
      prompt:
        'Reflect on both the mathematics and the human story of the Newton–Leibniz priority feud.',
      quiz: {
        prompt: 'Which statement accurately captures both the history of the feud and why science adopted Leibniz’s dy/dx and ∫ notation?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Leibniz copied Newton’s published 1666 textbook word-for-word, and Newton graciously promoted Leibniz’s symbols across London.',
            isCorrect: false,
            feedback: 'Newton never published in 1666, Leibniz discovered his calculus independently in Paris in 1675, and Newton secretly wrote the 1712 Royal Society report condemning Leibniz!',
          },
          {
            id: 'b',
            label: 'Newton’s fluxion dots were mathematically incorrect and produced wrong numeric answers for falling bodies.',
            isCorrect: false,
            feedback: 'Newton’s fluxions and Leibniz’s differentials are 100% mathematically equivalent—Newton solved planetary orbits and mechanics brilliantly with fluxions!',
          },
          {
            id: 'c',
            label: 'Leibniz invented calculus 50 years before Newton was born, so British mathematicians never had an alternative notation.',
            isCorrect: false,
            feedback: 'Newton actually developed his method of fluxions first (1665–1666, roughly a decade before Leibniz’s 1675 Paris manuscripts), though Leibniz published first in 1684.',
          },
          {
            id: 'd',
            label: 'Newton discovered fluxions first in secret while Leibniz discovered calculus independently and published first; dy/dx and ∫ f(x) dx won globally because explicitly naming differentials makes chain-rule cancellation and integration transparent.',
            isCorrect: true,
            feedback: 'Historically accurate and mathematically insightful! Explicit dx and dy symbols let scientists across Europe generalize calculus to multiple variables, differential equations, and physics effortlessly.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Product & Chain Rules: Rates of Linked Systems',
        bridgeTitle: 'From Leibniz’s 1676 Chain Rule to Modern AI Backpropagation',
        explanation: 'In M7.5 you apply dy/dx = (dy/du)(du/dx) to composite waves, exponentials, and deep-learning neural networks!',
        targetLessonId: 'math-m7-5',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Leibniz’s 1703 Binary Arithmetic',
        bridgeTitle: 'The Same Polymath Also Pioneered Modern Binary 0 and 1!',
        explanation: 'Beyond dy/dx and ∫, Leibniz published the 1703 paper on base-2 binary arithmetic that inspired modern digital computing.',
      },
    ],
  }),

  // =========================================================================
  // MC.5 — The 2,000-Year Climax: Archimedes & the Slope–Area Inverse Machine
  // =========================================================================
  buildMathCourseLesson({
    id: 'math-mc-5',
    courseCode: 'MC.5',
    unitId: 'math-mc',
    title: 'The 2,000-Year Climax: Archimedes’ Polygons & Why Slopes and Areas Are Secret Inverses',
    centralQuestion:
      'For nineteen centuries after Archimedes packed triangles into a parabola, nobody suspected curved areas had any connection to tangent slopes—what visual discovery revealed they are exact mathematical inverses?',
    observableOutcome:
      'Compare Archimedes’ geometric exhaustion series (A₀ · 4/3) against antiderivative evaluation F(b) − F(a), and explain visually why the rate of growth of accumulated area dA/dx equals the curve’s current height f(x).',
    interactionSummary:
      'Pack recursive triangles inside Archimedes’ parabolic arch before flipping the 2-line Newton–Leibniz switch, then drive the Synchronized Slope–Area Inverse Machine across three curve families.',
    prerequisiteIds: ['math-mc-4'],
    prerequisites: ['Zeno limits, Newton fluxions & Leibniz ∫ y dx notation (MC.1–MC.4)'],
    durationMinutes: 9,
    difficulty: 'Intermediate',
    standardsTag: 'History & Foundations of Calculus · Archimedes Exhaustion & The Fundamental Theorem of Calculus',
    buildDiscover: {
      title: 'Lab 5A: Syracuse 250 BCE — Struggle With Archimedes’ Triangles, Then Flip the Switch!',
      prompt:
        'Before you witness Newton and Leibniz’s crowning thunderclap, feel what finding **one** curved area cost the greatest genius of antiquity! In Syracuse (~250 BCE), **Archimedes** stuffed `1`, then `3`, then `7`, then `15`, then `31` triangles inside the parabolic arch `y = 4 − x²`. Tap **Pack Next Triangle Layer** below—then press **Flip Newton–Leibniz 2-Line Switch**!',
      widget: {
        type: 'math-leibniz-ftc-lab',
        mode: 'archimedes-polygon-forge',
        initialLayers: 1,
      },
      insightCallout:
        'Archimedes needed 24 brilliant geometric propositions and Zeno-style infinite series (8 + 2 + 1/2 + 1/8 + … = 32/3) just for ONE parabola. Reversing the Power Rule ([4x − x³/3]) solves it—and a million harder curves—in five seconds!',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 5B: The Synchronized Inverse Machine — Watch Area Speed Match Curve Height!',
      prompt:
        'Why on Earth does *undoing a tangent-slope derivative* compute *curved area*? Press **Sweep Wall Across** (or drag the **Golden Sweeper Wall `x`**) on the **Synchronized Inverse Machine** below! Watch the **top blue curve’s height `f(x)`** and the **bottom green area curve’s gold tangent needle `A′(x)`** across `Ramp 2x`, `Parabola x²`, and `Wave sin(x)+1.5`!',
      widget: {
        type: 'math-leibniz-ftc-lab',
        mode: 'ftc-slope-area-machine',
        initialCurve: 'galileo-ramp',
        initialX: 2.0,
      },
      insightCallout:
        'There is the secret of the universe in one glance: nudging the golden wall rightward by dx adds a thin gold ribbon of area dA = f(x)·dx. Divide both sides by dx and you get dA / dx = f(x)—the slope of the area curve IS the height of the original curve!',
    },
    whyItWorks: {
      title: 'One Golden Ribbon Unites 2,100 Years of Human Thought',
      prompt:
        'Step back and marvel at how every single chapter of our story clicks into one master equation—the **{{term:fundamental-theorem-calculus|Fundamental Theorem of Calculus}}**: **(1) Zeno (`MC.1–MC.2`)** taught us how infinite sums and shrinking `0/0` windows converge to exact limits; **(2) Galileo & Descartes (`P7.1, M2.1`)** plotted changing motion on coordinate axes where `speed = slope` and `distance = area`; **(3) Newton & Leibniz (`MC.3–MC.4`)** looked at the leading edge of growing area `A(x) = ∫_a^x f(t) dt` and saw that **`A′(x) = f(x)`**! Therefore, to find total curved area `∫_a^b f(x) dx`, you never need Archimedes’ exhausting polygons—just ask *"Whose derivative is f(x)?"* (an **antiderivative** `F(x)` with `F′ = f`) and subtract the endpoints **`F(b) − F(a)`**!',
      formulaReveal: {
        equation: 'Leading Ribbon:  dA = f(x) dx  ⇒  A′(x) = f(x)     |     Exact Area:  ∫_a^b f(x) dx = F(b) − F(a)   (where F′ = f)',
        caption: 'Example on Galileo’s speed ramp f(t) = 2t: since d/dt(t²) = 2t, distance accumulated from t = 0 to t = 3 is [t²]₀³ = 9 − 0 = 9!',
      },
      workedExample: {
        title: 'Beating Ancient Exhaustion Under y = 3x² in Two Clean Lines',
        problem:
          'Find the exact curved area enclosed under the parabola f(x) = 3x² from x = 0 to x = 4 using Newton and Leibniz’s antiderivative shortcut.',
        steps: [
          {
            expression: 'Ask in reverse:  Whose derivative is 3x²?   Since d/dx (x³) = 3x², our antiderivative is F(x) = x³!',
            explanation: 'Instead of slicing [0, 4] into hundreds of thin triangles or rectangles, reverse the Power Rule in one thought.',
          },
          {
            expression: 'Evaluate endpoints:   ∫_0^4 3x² dx = F(4) − F(0) = 4³ − 0³ = 64 − 0 = 64',
            explanation: 'Check at x = 4 in the machine: at x = 4 the curve height is f(4) = 3(16) = 48, which is the exact growth rate A′(4) of A(x) = x³!',
          },
        ],
        takeaway: 'Differentiation zooms in to turn total accumulation into instantaneous rate; integration zooms out to turn instantaneous rate right back into total net change!',
      },
      goDeeper: {
        title: 'Isaac Barrow’s Geometric Hint & Archimedes’ Lost Palimpsest Manuscript',
        formula: 'Archimedes’ Geometric Series:   A₀ · ∑_{k=0}^∞ (1/4)ᵏ = A₀ / (1 − 1/4) = (4/3) A₀',
        body: 'Two astonishing historical twists bookend this climax! First, in 1906 a scholar in Istanbul discovered the "Archimedes Palimpsest"—a medieval prayer book scraped and written over a 10th-century copy of Archimedes’ lost treatise The Method! Under X-ray and ultraviolet imaging, historians discovered Archimedes had secretly imagined balancing wafer-thin geometric slices on a lever nearly 1,900 years before Leibniz! Second, Newton’s own Cambridge mentor Isaac Barrow actually proved a geometric version of the slope–area theorem in 1670—yet only Newton and Leibniz recognized it as a universal algebraic engine that turns antiderivatives into an instant area calculator.',
        dimensionalOrEngineeringNote:
          'Why F(b) − F(a) works for ANY antiderivative F(x) + C: adding a constant shift +C cancels identically at the two endpoints: [F(b) + C] − [F(a) + C] = F(b) − F(a)!',
      },
    },
    yourTurn: {
      title: 'Use the Two-Line Shortcut on Galileo’s Speed Ramp',
      prompt:
        'A rolling sphere’s speed follows **`v(t) = 2t`** inches per second (whose antiderivative is **`F(t) = t²`**, since `d/dt(t²) = 2t`!). Using **`∫_1^5 2t dt = F(5) − F(1)`**, how many **inches** does the sphere roll between **`t = 1` second** and **`t = 5` seconds**?',
      mathInput: {
        prompt: 'Evaluate ∫₁⁵ 2t dt = 5² − 1² (in inches):',
        placeholder: 'e.g. 24',
        unitSuffix: 'in',
        acceptedAnswers: ['24', '24.0'],
        misconceptions: [
          {
            match: '25',
            feedback: '25 in is F(5) = 5² (the full distance from t = 0 to t = 5)! Because our integral starts at t = 1, subtract F(1) = 1² = 1: 25 − 1 = 24 in.',
          },
          {
            match: '8',
            feedback: '8 is v(5) − v(1) = 10 − 2 (the change in SPEED)! To find accumulated DISTANCE (area under v = 2t), plug into antiderivative F(t) = t²: 5² − 1² = 24 in.',
          },
        ],
        hint: 'Substitute b = 5 and a = 1 into F(t) = t² and subtract: F(5) − F(1) = 5² − 1².',
        fallbackFeedback: 'Compute 5² − 1² = 25 − 1 in inches.',
        successFeedback: 'Triumph! F(5) − F(1) = 25 − 1 = 24 inches—matching Galileo’s odd-number steps 3 + 5 + 7 + 9 = 24 in two effortless lines!',
      },
    },
    applyIt: {
      title: 'Seeing Why Slope and Area Had to Be Secret Inverses All Along',
      prompt:
        'Imagine explaining to an intelligent listener of *The Clockwork Universe* **why** finding tangent slopes and finding curved areas turned out to be exact opposite operations.',
      quiz: {
        prompt: 'Which visual explanation makes it immediately obvious why the derivative of accumulated area A(x) = ∫₀ˣ f(t) dt equals the curve’s height f(x)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because every smooth curve has a constant height everywhere, so its area is always a single flat rectangle Base × Height.',
            isCorrect: false,
            feedback: 'Even when f(x) curves wildly up and down, the local rate of area growth RIGHT at wall position x still equals the current height f(x)!',
          },
          {
            id: 'b',
            label: 'Pushing the right boundary wall x forward by a tiny sliver dx adds a thin vertical ribbon of area dA ≈ f(x)·dx, so the instantaneous rate of area growth dA/dx equals the ribbon’s height f(x).',
            isCorrect: true,
            feedback: 'Pure visual gold! Dividing the new ribbon’s area f(x)·dx by the wall step dx leaves f(x)—proving differentiation undoes area accumulation and turning antiderivatives into our universal area shortcut.',
          },
          {
            id: 'c',
            label: 'Because Archimedes proved that every curved shape in nature has an exact area equal to 4/3 of its bounding triangle.',
            isCorrect: false,
            feedback: 'The 4/3 triangle ratio belongs specifically to quadratic parabolas—sine waves, exponentials, and cubics obey their own antiderivative formulas!',
          },
          {
            id: 'd',
            label: 'Because tangent lines always point straight toward the origin (0, 0) whenever area is positive.',
            isCorrect: false,
            feedback: 'A tangent line’s y-intercept shifts continually along a curve; what matches f(x) is the tangent’s steepness (slope A′(x)) on the accumulated-area graph!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'The Fundamental Theorem of Calculus (Formal University Calculus I)',
        bridgeTitle: 'Step Straight Into University Calculus M7.1–M7.8 With Full Intuition!',
        explanation: 'Now that you own the 2,100-year story and visual mechanics behind limits, dy/dx, and FTC, formal Calculus I in M7 will feel like second nature.',
        targetLessonId: 'math-m7-8',
      },
      {
        targetSubjectId: 'physics',
        targetConcept: 'Kepler’s Third Law & The Clockwork Universe',
        bridgeTitle: 'Calculus Unlocked Celestial Mechanics, Electromagnetism & Modern Engineering',
        explanation: 'Every law in Physics’ Clockwork Universe room—from Galileo’s ramps to Kepler’s harmonies—flows from this single calculus engine.',
        targetLessonId: 'phys-c-7-5',
      },
    ],
  }),
];
