import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_7_CLOCKWORK_UNIVERSE: Lesson[] = [
  // P7.1 — Galileo's Ramps, Water Clock & the Time-Squared Law
  buildPhysicsCourseLesson({
    id: 'phys-c-7-1',
    courseCode: 'P7.1',
    unitId: 'phys-m7',
    title: 'Galileo’s Ramps, Water Clock & the Time-Squared Law',
    subtitle: 'How a leaking water bucket, musical lute beats, and a grooved wooden ramp revealed 1 s → 1 in, 2 s → 4 in, 3 s → 9 in.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS2-1 · Uniform Acceleration, Time-Squared Scaling & Harmonic Ratios',
    prerequisiteIds: ['phys-c-1-8'],
    prerequisites: ['Motion graphs & free fall (P1.6–P1.8)'],
    centralQuestion: 'Without a stopwatch, how did Galileo prove that a rolling ball covers distance proportional to time squared (1, 4, 9, 16 inches)?',
    interactionSummary: 'Step a bronze sphere down Galileo’s ramp while weighing water from a leaking bucket, then switch to Plucked String Ratios to see how musical intervals echo square-law physics.',
    observableOutcome: 'Explain how gentle ramps dilute gravity, use a water clock to measure elapsed time by weight, and predict total distance d = k·t² alongside odd-number interval gains (1, 3, 5, 7).',
    buildDiscover: {
      title: 'Roll the Bronze Ball & Weigh the Leaking Water Bucket',
      prompt:
        'In 1604 Padua, objects in {{term:free-fall|free fall}} dropped far too fast for any pendulum or hourglass to time. Keep **Gentle Groove (`1×`, `3.5°`)** and step from `1` through `4` beats: watch total distance hit **`1 in`, `4 in`, `9 in`, `16 in`** (`d = t²`) while the **leaking bucket with a hole in its base** pours exactly `15 g` of water per beat into the scale cup! Then switch to **Plucked String Ratios** to test why Galileo’s lute-player ear spotted integer and square laws everywhere in nature.',
      widget: {
        type: 'physics-galileo-lab',
        mode: 'ramp-water-strings',
        initialTiltScale: 1,
        initialBeat: 3,
      },
      insightCallout:
        'Look at the bronze fret spacing along the ramp: during each new 1-second musical beat, the ball covers 1, then 3, then 5, then 7 inches—and consecutive odd numbers always sum to a perfect square (1 + 3 + 5 = 9 = 3²)!',
    },
    whyItWorks: {
      title: 'Why Constant Acceleration Produces Odd Steps and Time Squared',
      prompt:
        'A smooth ramp tilts {{term:gravity|gravity}} so only a gentle fraction (`a = g·sin θ`) pulls along the groove—slowing the motion down without changing its mathematical law. Because {{term:velocity|velocity}} grows steadily with time (`v = a·t`), average speed over `[0, t]` is half the final speed (`½a·t`), multiplying by `t` to give **time squared**:',
      equation: 'd(t) = k · t²   where   k = ½ a     (t = 1, 2, 3, 4 s  ⇒  d = 1k, 4k, 9k, 16k)',
      equationCaption: 'Doubling the water mass collected from Galileo’s bucket (2× time) quadruples the distance rolled (4× distance); tripling time multiplies distance by 9.',
      workedExample: {
        title: 'Weighing Water Grams to Check the Square Law',
        problem: 'On a gentle ramp, a bronze ball rolls 3.0 inches while 90 grams of water trickle out of Galileo’s bottom-hole bucket. How far down the same ramp does the ball roll from rest while 270 grams of water pour into the cup?',
        steps: [
          {
            expression: 'Time ratio:  t₂ / t₁ = (270 g water) / (90 g water) = 3',
            explanation: 'Because water flows through the small hole at a steady rate, 3× the collected water mass means exactly 3× the elapsed time.',
          },
          {
            expression: 'Distance ratio:  d₂ = d₁ · (t₂ / t₁)² = (3.0 in) × 3² = (3.0 in) × 9 = 27.0 in',
            explanation: 'Distance scales with time SQUARED—tripling elapsed time multiplies total distance by 3² = 9, reaching 27.0 inches.',
          },
        ],
        takeaway: 'Galileo never needed to know what "one modern second" was—comparing ratios of water weights proved d₂ / d₁ = (m_water,2 / m_water,1)² to better than a tenth of a pulse beat!',
      },
      goDeeper: {
        title: 'Vincenzo Galilei’s Lute Strings & the Birth of Experimental Square Laws',
        formula: 'f₂ / f₁ = √(T₂ / T₁)   ⇔   T₂ / T₁ = (f₂ / f₁)²   (4× string tension for a 2:1 octave)',
        body: 'Before Galileo timed rolling spheres, he helped his father Vincenzo Galilei—a renowned lutenist and music theorist—test Pythagoras’s ancient legend about musical harmony. Hanging lead weights from identical lute strings, they discovered that raising a note by one octave (2× frequency) did NOT take 2× the hanging weight, as Greek lore claimed—it required 4× the weight (2²), and a 3:2 fifth required 9:4 the weight! That musical square law trained Galileo both to sing rock-steady half-second rhythms while sliding gut frets along his ramp and to expect nature’s laws to speak in squares.',
        dimensionalOrEngineeringNote:
          'Galileo kept his water reservoir tall and wide so water height barely dropped during a 4-second run, keeping hydrostatic outflow rate nearly constant across every trial.',
      },
    },
    yourTurn: {
      title: 'Predict Distance on the Fifth Water-Clock Beat',
      prompt: 'On Galileo’s `5°` grooved ramp, a bronze ball released from rest rolls `1 inch` by `1 s`, `4 inches` by `2 s`, `9 inches` by `3 s`, and `16 inches` by `4 s` (`d = 1 · t²`). How many **total inches** from the top has the ball rolled by **`t = 5` seconds**?',
      mathInput: {
        prompt: 'Enter total distance rolled from rest at t = 5 s (in inches):',
        correctAnswer: 25,
        acceptedAnswers: ['25', '25.0'],
        unit: 'in',
        hint: 'Follow d = t²: at t = 1, 2, 3, 4 s the totals are 1², 2², 3², 4² inches—or add the next odd step (+9 in) onto 16 in.',
        explanation: 'Bravo! At t = 5 s, total distance is 5² = 25 inches (adding the fifth odd-number gain, +9 inches, onto 16 inches gives 16 + 9 = 25 inches).',
        misconceptions: [
          {
            value: '9',
            feedback: '9 inches is the extra distance gained DURING the 5th second alone (between t = 4 s and t = 5 s). Add 16 + 9 (or compute 5²) for total distance from the top!',
          },
          {
            value: '5',
            feedback: '5 inches would be steady constant speed (d = 1·t). Because gravity keeps accelerating the ball every beat, total distance follows t² = 5² = 25 in.',
          },
          {
            value: '20',
            feedback: 'Watch the pattern 1, 4, 9, 16: the gaps grow as +3, +5, +7, so the next gap is +9 (giving 16 + 9 = 25 in, i.e., 5²).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Ramps and a Leaking Bucket Changed Science Forever',
      prompt: 'Historians call Galileo’s inclined-plane and water-clock workbench in *The Clockwork Universe* one of the greatest turning points between ancient philosophy and modern physics.',
      quizPrompt: 'Why did Galileo roll bronze balls down a gentle grooved ramp while weighing water from a bottom-hole bucket instead of simply dropping stones off a high tower?',
      options: [
        {
          id: 'a',
          label: 'Gentle ramps slowed gravity’s acceleration down without changing its t² law, and weighing steady water flow gave sub-pulse timing accuracy',
          isCorrect: true,
          feedback: 'Spot on! Tilting the ramp diluted g to g·sin θ so a 4-second run could be heard and measured cleanly, while a sensitive balance weighed water mass to fractions of a tenth of a second.',
        },
        {
          id: 'b',
          label: 'Rolling on wood eliminated acceleration completely so the ball traveled equal inches during every second',
          isCorrect: false,
          feedback: 'A tilted ramp still produces constant nonzero acceleration—the ball rolled 1, 3, 5, 7 inches in successive seconds rather than equal distances.',
        },
        {
          id: 'c',
          label: 'Free-falling stones follow a linear d ∝ t rule in air, whereas only wooden ramps produce a d ∝ t² curve',
          isCorrect: false,
          feedback: 'Vertical free fall is the exact θ = 90° limit of Galileo’s ramp (sin 90° = 1) and obeys the very same d = ½g·t² time-squared law!',
        },
        {
          id: 'd',
          label: 'Water clocks only worked when water dripped at an accelerating t² rate through the bottom hole',
          isCorrect: false,
          feedback: 'The whole trick of Galileo’s tall bucket was keeping water flow STEADY (grams ∝ t), so squaring the measured water weight directly tested d ∝ t².',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Descartes’ Distance-vs-Time Graph & Curving Slope',
        bridgeTitle: 'Galileo’s Ramp Is a Rising Parabola on Descartes’ Graph',
        explanation:
          'Plot Galileo’s (1 s, 1 in), (2 s, 4 in), and (3 s, 9 in) table on Descartes’ Distance-vs-Time axes and you see a curve whose steepness (speed) grows steadily every second.',
        targetLessonId: 'math-m2-1',
      },
    ],
  }),

  // P7.2 — Galileo's Parabola: Compounding Coasting & Falling
  buildPhysicsCourseLesson({
    id: 'phys-c-7-2',
    courseCode: 'P7.2',
    unitId: 'phys-m7',
    title: 'Galileo’s Parabola: Compounding Coasting & Falling',
    subtitle: 'How rolling an inked bronze sphere off a table shattered Aristotle’s 2,000-year cannonball myth and unveiled an exact parabola.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS2-1 · Independence of Perpendicular Motions & Parabolic Trajectories',
    prerequisiteIds: ['phys-c-7-1'],
    prerequisites: ['Galileo’s time-squared law d ∝ t² (P7.1)'],
    centralQuestion: 'What curved path emerges when steady horizontal coasting combines simultaneously with Galileo’s 1, 4, 9, 16 vertical fall—and why was Aristotle wrong?',
    interactionSummary: 'Roll a bronze ball off Galileo’s workbench table across equal horizontal columns and 1–4–9–16 vertical drop lines, comparing the true parabola against Aristotle’s sharp-corner impetus myth.',
    observableOutcome: 'Combine x = v_x·t and y_drop = k·t² by eliminating time t to prove y_drop = (k / v_x²)·x², explaining why projectiles trace smooth parabolas.',
    buildDiscover: {
      title: 'Trace Equal Horizontal Steps Against 1–4–9–16 Vertical Fall',
      prompt:
        'Keep **Horizontal Speed = `2 in/beat`** and step through `t = 0` to `t = 4` beats. Look at the background grid: horizontally, {{term:inertia|inertia}} carries the ball equal `2 in` columns every beat (`2, 4, 6, 8 in`), while vertically {{term:gravity|gravity}} pulls it down **`1, 4, 9, 16 in`**! Toggle **Aristotle’s Myth** on to compare Galileo’s true parabola against the 2,000-year belief that cannonballs fly straight until their "impetus" runs out and then drop straight down.',
      widget: {
        type: 'physics-galileo-lab',
        mode: 'compound-parabola',
        initialHorizontalStep: 2,
        initialBeat: 4,
      },
      insightCallout:
        'Galileo inked warm bronze balls and rolled them off an elevated table onto the floor: sideways motion neither slowed down vertical gravity nor died out mid-air—both rules ran simultaneously and independently!',
    },
    whyItWorks: {
      title: 'Eliminating Time Reveals Apollonius’s Ancient Parabola',
      prompt:
        'The ancient Greeks (especially Apollonius of Perga) knew the **parabola** purely as a static slice through a geometric cone—never imagining a flying stone traced one! Galileo unlocked **compound motion**: horizontal {{term:inertia|inertia}} keeps sideways {{term:velocity|velocity}} steady (`x = v_x · t`) while vertical {{term:free-fall|free fall}} obeys `y_drop = k · t²` independently:',
      equation: 't = x / v_x    ⇒    y_drop = k · (x / v_x)² = (k / v_x²) · x²   (an exact parabola!)',
      equationCaption: 'Doubling horizontal distance x out from the table edge always quadruples vertical drop y_drop—no matter how fast the ball launches sideways.',
      workedExample: {
        title: 'Predicting Floor Impact from Table Launch Speed',
        problem: 'A bronze sphere rolls horizontally off a 16-inch-tall workbench at v_x = 15 inches per beat, while vertical drop obeys y_drop = 1.0 · t² inches. How many beats does the fall take, and how far horizontally from the table leg does the ball land?',
        steps: [
          {
            expression: 'Vertical fall:  16 in = 1.0 · t²   ⇒   t = √16 = 4 beats',
            explanation: 'Fall time depends ONLY on table height (16 in) and vertical gravity—horizontal speed 15 in/beat does not change fall time at all!',
          },
          {
            expression: 'Horizontal coasting:  x = v_x · t = (15 in/beat) × (4 beats) = 60 in',
            explanation: 'During those 4 beats in the air, steady horizontal inertia carries the sphere 4 × 15 = 60 inches out across the workshop floor.',
          },
        ],
        takeaway: 'A second ball dropped straight down from the table edge at the exact instant the rolling ball leaves the table hits the floor with a single simultaneous "clack" at t = 4 beats!',
      },
      goDeeper: {
        title: 'Why Artillery Gunners Before Galileo Aimed by Guesswork',
        formula: 'Range on level ground:  R = (v₀² / g) · sin(2θ)   ⇒   maximum range at θ = 45°',
        body: 'Renaissance artillery manuals drew cannonball trajectories as a straight diagonal line ending in an abrupt circular corner and a vertical plummet—Aristotle’s "violent motion" followed by "natural motion." In his 1638 masterpiece *Two New Sciences*, Galileo proved that because horizontal coasting and vertical t² fall never take turns—they compound at every instant—every unresisted projectile traces a symmetric parabola, immediately proving that 45° maximizes horizontal range and that complementary angles like 30° and 60° land at the exact same spot.',
        dimensionalOrEngineeringNote:
          'Check units in y_drop = (k / v_x²) · x²: [in/s²] / [in²/s²] · [in²] = [1/in] · [in²] = inches, confirming dimensional consistency.',
      },
    },
    yourTurn: {
      title: 'Compute Vertical Drop Along Galileo’s Table Trajectory',
      prompt: 'A bronze ball rolls horizontally off Galileo’s workbench at **`12 in/beat`** while vertical drop follows **`y_drop = 1 · t²`** inches. When the ball has coasted for **`t = 4` beats** (reaching `x = 48 in` horizontally), how many inches has it dropped **vertically** below the tabletop?',
      mathInput: {
        prompt: 'Enter vertical drop y_drop at t = 4 beats (in inches):',
        correctAnswer: 16,
        acceptedAnswers: ['16', '16.0'],
        unit: 'in',
        hint: 'Vertical fall ignores the 12 in/beat horizontal speed completely: just evaluate y_drop = 1 · t² at t = 4.',
        explanation: 'Exact! Vertical motion runs independently of horizontal speed: at t = 4 beats, y_drop = 1 · 4² = 16 inches.',
        misconceptions: [
          {
            value: '48',
            feedback: '48 inches is the HORIZONTAL distance coasted (12 in/beat × 4 beats). Vertical drop depends only on t² = 4² = 16 in!',
          },
          {
            value: '4',
            feedback: '4 inches would be linear falling (y = t); Galileo proved vertical drop grows with time squared, 4² = 16 in.',
          },
          {
            value: '8',
            feedback: 'Watch out for 2 × 4 = 8 versus 4² = 4 × 4 = 16 inches!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Galileo vs. Aristotle on Flying Projectiles',
      prompt: 'Two bronze balls sit at the edge of a level tabletop: Ball A is flicked fast horizontally off the edge at the exact instant Ball B is released from rest to drop straight down.',
      quizPrompt: 'Ignoring air drag, what do Galileo’s compound-motion law and parabola tell us about Ball A and Ball B?',
      options: [
        {
          id: 'a',
          label: 'Ball A flies horizontally with zero drop until its sideways push wears out, hitting the floor much later than Ball B',
          isCorrect: false,
          feedback: 'That is Aristotle’s impetus myth! Gravity begins pulling Ball A downward at 1, 4, 9, 16 inches from the very first instant it leaves the table.',
        },
        {
          id: 'b',
          label: 'Both balls hit the floor at the exact same instant because Ball A’s steady horizontal coasting leaves its t² vertical fall unchanged',
          isCorrect: true,
          feedback: 'Spot on! Horizontal inertia (x = v_x·t) and vertical gravity (y = ½g·t²) act along perpendicular axes independently, so both balls pass every 1–4–9–16 vertical mark together.',
        },
        {
          id: 'c',
          label: 'Ball A hits the floor sooner because its higher total speed pulls it toward the ground faster',
          isCorrect: false,
          feedback: 'Higher horizontal speed stretches the parabola wider horizontally (larger x = v_x·t), without speeding up vertical acceleration at all.',
        },
        {
          id: 'd',
          label: 'Ball A traces a circular arc because all natural trajectories curve with constant radius',
          isCorrect: false,
          feedback: 'Combining x ∝ t with y ∝ t² gives y ∝ x²—a parabola whose curvature flattens out as speed builds, not a circle!',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Quadratic Functions & Parabolic Graphs (y = ax²)',
        bridgeTitle: 'Every Tossed Ball Graphs a Live Quadratic Equation in Air',
        explanation:
          'Galileo turned the parabola from a frozen Greek cone-slice into the living path of y = ax² whenever horizontal time x and squared fall t² combine.',
        targetLessonId: 'math-m4-2',
      },
    ],
  }),

  // P7.3 — Kepler's First Law: Tycho's Mars Ledger & Elliptical Orbits (TWO Interactive Labs!)
  buildPhysicsCourseLesson({
    id: 'phys-c-7-3',
    courseCode: 'P7.3',
    unitId: 'phys-m7',
    durationMinutes: 8,
    title: 'Kepler’s First Law: Tycho’s Mars Ledger & Elliptical Orbits',
    subtitle: 'Chapter 1 of the Cosmic Detective Story: how an 8-arcminute Mars clue toppled 2,000 years of perfect Greek circles.',
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-ESS1-4 · Kepler’s First Law, Elliptical Foci & Observational Precision',
    prerequisiteIds: ['physics-orbit', 'phys-c-7-2'],
    prerequisites: ['Orbital mechanics basics (P2.8)', 'Galileo’s curves of motion (P7.2)'],
    centralQuestion: 'What geometric curve do planets actually trace around the Sun, and why did an error smaller than a quarter of the Moon’s width force Kepler to abandon circles?',
    interactionSummary: 'Explore TWO hands-on labs: first stretch a virtual two-pin taut string (r₁ + r₂ = 2a) to build an ellipse from a circle, then fit circles vs. an ellipse against Tycho Brahe’s Mars sightings.',
    observableOutcome: 'Define an ellipse via two foci with constant distance sum r₁ + r₂ = 2a, state Kepler’s First Law (Sun at one focus), and explain how Tycho’s ±2-arcminute precision exposed the 8-arcminute circular-orbit failure.',
    buildDiscover: {
      title: 'Lab 1A: Draw an Ellipse with Two Pins and a Taut String',
      prompt:
        'Before testing Mars, feel what an **ellipse** actually is! Slide **Eccentricity `e`** all the way down to **`0.00`**: both focal pins merge at the center and the taut string traces a classic **Greek circle**. Now pull **`e` up to `0.50`** and scrub **Planet Angle `θ`**: watch `r₁` (Sun-to-planet) and `r₂` (planet-to-empty-focus) trade lengths while their total string sum **`r₁ + r₂ = 2a`** stays rock-solid!',
      widget: {
        type: 'physics-kepler-lab',
        mode: 'ellipse-pins',
        initialEccentricity: 0.5,
      },
      insightCallout:
        'Kepler’s First Law: every planet’s orbit is an ellipse with the Sun sitting at ONE focus—and nothing at all sitting at the other (empty) focus!',
    },
    extraDiscover: {
      idSuffix: 's1b',
      title: 'Lab 1B: Fit Greek Circles vs. Kepler’s Ellipse to Tycho’s Mars Data',
      prompt:
        'In Prague in 1600, Johannes Kepler inherited Danish nobleman **Tycho Brahe’s** treasure: 20 years of naked-eye Mars sightings accurate to **`±2 arcminutes`** (`1/30` of a degree!). Start on **1. Centered Circle** (`~321 arcmin` error), switch to **2. Best Off-Center Circle**—where after 70 grueling attempts Kepler got down to **`8.0 arcminutes`**, still `4×` bigger than Tycho’s error bar!—and finally click **3. Kepler Ellipse (`e = 0.093`)** to watch every Mars sighting lock cleanly onto the curve.',
      widget: {
        type: 'physics-kepler-lab',
        mode: 'tycho-mars-fit',
      },
      insightCallout:
        '"Upon these eight minutes alone," Kepler wrote in Astronomia Nova (1609), "I have yet built the foundation for a complete reformation of astronomy!"',
    },
    whyItWorks: {
      title: 'From Two Thousand Years of Circles to One Focal Law',
      prompt:
        'From Plato and Ptolemy through Copernicus, astronomers insisted heavenly bodies must move on combinations of perfect circles. An **ellipse** with semi-major axis `a` and **eccentricity `e = c / a`** (`0 ≤ e < 1`, where `c` is each focus’s offset from center) generalizes the circle cleanly—keeping the sum of distances to both foci constant along the entire {{term:orbit|orbit}}:',
      equation: 'r₁ + r₂ = 2a ,    r_peri = a(1 − e) ,    r_aph = a(1 + e)    (Circle is e = 0)',
      equationCaption: 'Earth’s orbit (e = 0.017) and Mars’s orbit (e = 0.093) look nearly circular to the naked eye—only the Sun’s off-center focal shift c = a·e betrayed the truth to Tycho’s brass quadrants.',
      workedExample: {
        title: 'Mars’s Closest and Farthest Distances from the Sun',
        problem: 'Mars orbits the Sun on an ellipse with semi-major axis a = 1.524 AU and eccentricity e = 0.093. Calculate Mars’s closest distance (perihelion), farthest distance (aphelion), and total taut-string length 2a.',
        steps: [
          {
            expression: 'r_peri = a(1 − e) = 1.524 × (1 − 0.093) = 1.524 × 0.907 = 1.382 AU',
            explanation: 'At perihelion, Mars passes on the same side of center as the Sun focus, trimming distance by a·e = 0.142 AU.',
          },
          {
            expression: 'r_aph = a(1 + e) = 1.524 × (1 + 0.093) = 1.524 × 1.093 = 1.666 AU   (Sum = 3.048 AU = 2a)',
            explanation: 'At aphelion on the opposite end, Mars lies 1.666 AU from the Sun—a 20% swing in solar distance that made circular Mars models fail!',
          },
        ],
        takeaway: 'Notice why Tycho chose Mars for Kepler: among the naked-eye planets outside Mercury, Mars has the largest eccentricity (e = 0.093 vs. Venus 0.007 and Earth 0.017)!',
      },
      goDeeper: {
        title: 'Why 8 Arcminutes Was Too Small to Fake and Too Big to Ignore',
        formula: '1° = 60 arcminutes (60′)   ⇒   8′ = 0.133° ≈ ¼ diameter of the full Moon (30′)',
        body: 'Hold your pinky fingernail out at arm’s length: it spans roughly 1 degree (60 arcminutes). Eight arcminutes is barely one-eighth of your pinky nail! A lesser mathematician would have shrugged off 8 arcminutes as measurement noise and kept ancient circular dogma intact. Instead, Kepler honored Tycho Brahe’s lifelong craftsmanship—knowing Tycho’s giant mural quadrant at Uraniborg never missed by 8 arcminutes—threw away five years of circular calculations, and discovered that nature builds orbits from ellipses with the physical Sun at one focus.',
        dimensionalOrEngineeringNote:
          'Polar equation of Kepler’s ellipse measured directly from the Sun focus: r(θ) = a(1 − e²) / (1 + e·cos θ), which reduces to r(θ) = a when e = 0.',
      },
    },
    yourTurn: {
      title: 'Use the Two-Pin Taut-String Rule (r₁ + r₂ = 2a)',
      prompt: 'An asteroid orbits the Sun on an ellipse with semi-major axis **`a = 5.0 AU`**, so the taut-string distance sum to both foci is **`r₁ + r₂ = 2a = 10.0 AU`**. At an instant when the asteroid is **`r₁ = 3.6 AU`** from the Sun focus, how far (**`r₂`**) is it from the **empty focus**?',
      mathInput: {
        prompt: 'Enter distance r₂ to the empty focus (in AU):',
        correctAnswer: 6.4,
        acceptedAnswers: ['6.4', '6.40'],
        tolerance: 0.02,
        unit: 'AU',
        hint: 'Along every point of an ellipse, r₁ + r₂ = 2a = 10.0 AU. Subtract r₁ = 3.6 AU from 10.0 AU.',
        explanation: 'Spot on! Because r₁ + r₂ = 2a = 10.0 AU everywhere on the ellipse, r₂ = 10.0 − 3.6 = 6.4 AU.',
        misconceptions: [
          {
            value: '1.4',
            feedback: 'You subtracted 5.0 − 3.6 = 1.4 AU, using semi-major axis a = 5.0 AU instead of the full major-axis string sum 2a = 10.0 AU!',
          },
          {
            value: '3.6',
            feedback: 'r₂ = r₁ = 5.0 AU only happens at the top and bottom co-vertices (or everywhere on a circle, where r₁ = r₂ = a). Subtract 3.6 from 2a = 10.0 AU.',
          },
          {
            value: '5',
            feedback: '5.0 AU is the semi-major axis a (average distance). Total string length across both focal segments is 2a = 10.0 AU, so r₂ = 10.0 − 3.6 = 6.4 AU.',
          },
        ],
      },
    },
    applyIt: {
      title: 'The Detective Lesson of Kepler’s 8 Arcminutes',
      prompt: 'In Chapter 1 of Kepler’s Mars investigation, his best off-center circular model agreed with Tycho Brahe’s observations to within `8 arcminutes` (`0.133°`).',
      quizPrompt: 'Why did that tiny 8-arcminute mismatch revolutionize physics and astronomy?',
      options: [
        {
          id: 'a',
          label: 'Because Tycho’s instruments were accurate to ±2 arcminutes, proving 8 arcminutes was a real physical failure of circular orbits rather than random error',
          isCorrect: true,
          feedback: 'Exactly! Knowing Tycho’s observational uncertainty (±2′) was 4× smaller than the 8′ model discrepancy gave Kepler the empirical courage to discard 2,000 years of circular orbits.',
        },
        {
          id: 'b',
          label: 'Because Mars’s orbit has an extreme eccentricity near e = 0.90 that looks like a flat cigar to the naked eye',
          isCorrect: false,
          feedback: 'Mars’s eccentricity is only e = 0.093—its path is less than 0.5% narrower than a circle, while its Sun focus shifts off-center by 9.3%!',
        },
        {
          id: 'c',
          label: 'Because Kepler placed the Sun at one focus and a massive dark companion star at the second focus to pull Mars outward',
          isCorrect: false,
          feedback: 'The second focus of a planetary ellipse is completely empty space—only the single Sun focus exerts gravitational pull!',
        },
        {
          id: 'd',
          label: 'Because Copernicus had already replaced all circles with ellipses fifty years earlier',
          isCorrect: false,
          feedback: 'Copernicus moved the Sun near the center in 1543, yet he still clung strictly to uniform circular orbits and epicycles; Kepler introduced ellipses in 1609.',
        },
      ],
    },
  }),

  // P7.4 — Kepler's Second Law: Equal Areas in Equal Times
  buildPhysicsCourseLesson({
    id: 'phys-c-7-4',
    courseCode: 'P7.4',
    unitId: 'phys-m7',
    durationMinutes: 6,
    title: 'Kepler’s Second Law: Equal Areas in Equal Times',
    subtitle: 'Chapter 2 of the Cosmic Detective Story: why planets whip fast past perihelion and drift slowly through aphelion.',
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-ESS1-4 · Kepler’s Equal-Area Law & Angular Momentum Conservation',
    prerequisiteIds: ['phys-c-7-3'],
    prerequisites: ['Kepler’s First Law & elliptical foci (P7.3)'],
    centralQuestion: 'If planets do not travel at constant speed around their ellipses, what hidden geometric quantity DOES stay strictly constant every single day?',
    interactionSummary: 'Animate a planet around an eccentric orbit while comparing two equal-duration shaded sector wedges—short & wide near perihelion vs. long & skinny near aphelion.',
    observableOutcome: 'State Kepler’s Second Law (dA/dt = constant), compare orbital speeds across perihelion and aphelion using r_peri·v_peri = r_aph·v_aph, and connect equal areas to conservation of angular momentum.',
    buildDiscover: {
      title: 'Compare Perihelion & Aphelion Wedges in the Equal-Area Lab',
      prompt:
        'Click **`Play Orbit`** with **Eccentricity `e = 0.50`** and watch the live planet speed up as it dives around the **Sun focus** and linger lazily out near **aphelion**! Now compare the two shaded **`0.10 yr`** wedges: **Wedge A (Perihelion)** has a short radius arm `r` so it sweeps a **wide angle**, whereas **Wedge B (Aphelion)** has a long radius arm `r` so it sweeps a **skinny angle**—yet **Area A = Area B** down to the last decimal!',
      widget: {
        type: 'physics-kepler-lab',
        mode: 'equal-areas',
        initialEccentricity: 0.5,
      },
      insightCallout:
        'Kepler actually discovered this Equal-Area Law FIRST while wrestling with Mars’s changing seasonal speeds—realizing the Sun itself must be driving planetary motion more strongly up close than far away!',
    },
    whyItWorks: {
      title: 'Short Arm × Fast Arc = Long Arm × Slow Arc',
      prompt:
        'Over a small time slice `Δt`, the Sun-to-planet line of length `r` and perpendicular speed `v_⊥` sweeps out a thin triangle of base `v_⊥·Δt` and height `r`, giving area `ΔA ≈ ½ r · v_⊥ · Δt`. Because the Sun’s {{term:gravity|gravity}} pulls purely inward along the radius line, it exerts **zero twisting torque**, locking areal sweep rate constant across the entire {{term:orbit|orbit}}:',
      equation: 'ΔA / Δt = ½ r · v_⊥ = constant    ⇒    r_peri · v_peri = r_aph · v_aph',
      equationCaption: 'At perihelion and aphelion velocity is 100% perpendicular to r: if aphelion is 3× farther from the Sun than perihelion, aphelion speed is exactly 1/3 as fast!',
      workedExample: {
        title: 'Why Northern-Hemisphere Winter Is Shorter Than Summer',
        problem: 'Earth passes perihelion in early January at r_peri = 0.983 AU with orbital speed v_peri = 30.29 km/s, and passes aphelion in early July at r_aph = 1.017 AU. Find Earth’s orbital speed at July aphelion.',
        steps: [
          {
            expression: 'r_peri · v_peri = (0.983 AU) × (30.29 km/s) = 29.775 AU·km/s',
            explanation: 'Evaluate the conserved radius-times-speed product right at January perihelion.',
          },
          {
            expression: 'v_aph = 29.775 / 1.017 AU = 29.28 km/s',
            explanation: 'Because Earth is 3.4% farther from the Sun in July, it cruises 1.01 km/s slower—making northern summer ~4.7 days longer than northern winter!',
          },
        ],
        takeaway: 'Even Earth’s subtle e = 0.017 eccentricity shows up right on your wall calendar: autumn/winter (Sep equinox → Mar equinox) lasts ~179 days, while spring/summer lasts ~186 days!',
      },
      goDeeper: {
        title: 'Newton’s Proof: Equal Areas Is Pure Angular Momentum Conservation',
        formula: 'L = m · r · v_⊥   ⇒   dA / dt = L / (2m) = constant   whenever   τ_Sun = r⃗ × F⃗_grav = 0',
        body: 'Seventy-eight years after Kepler published his Equal-Area Law from Mars data, Isaac Newton stunned the Royal Society by proving geometrically that ANY central force pointing straight toward (or away from) one fixed focal point automatically sweeps out equal areas in equal times! Just like a spinning figure skater pulling her arms inward spins faster because angular momentum L = m·r·v_⊥ cannot change without external torque, a planet diving closer to the Sun (smaller r) MUST speed up (larger v_⊥) to sweep the exact same area every hour.',
        dimensionalOrEngineeringNote:
          'Areal velocity has dimensions [Length² / Time] (such as AU²/yr or km²/s), matching angular momentum per unit mass L / m.',
      },
    },
    yourTurn: {
      title: 'Calculate Aphelion Speed from Perihelion Speed',
      prompt: 'A comet on an elliptical orbit whips past **perihelion** at **`r_peri = 1.0 AU`** moving at **`v_peri = 36 km/s`**. Using **`r_peri · v_peri = r_aph · v_aph`**, how fast is the comet moving when it reaches **aphelion** at **`r_aph = 4.0 AU`**?',
      mathInput: {
        prompt: 'Enter aphelion orbital speed v_aph (in km/s):',
        correctAnswer: 9,
        acceptedAnswers: ['9', '9.0'],
        unit: 'km/s',
        hint: 'At 4× farther distance from the Sun (4.0 AU vs. 1.0 AU), orbital speed must drop to 1/4 of 36 km/s so r·v stays equal to 36 AU·km/s.',
        explanation: 'Nailed it! Since r_peri·v_peri = (1.0)(36) = 36, at r_aph = 4.0 AU we get v_aph = 36 / 4.0 = 9 km/s—short arm × fast speed equals long arm × slow speed!',
        misconceptions: [
          {
            value: '144',
            feedback: '144 km/s comes from multiplying 36 × 4—planets move SLOWER, not faster, when farther from the Sun at aphelion! Divide 36 ÷ 4.',
          },
          {
            value: '36',
            feedback: 'Constant 36 km/s only happens on a circle (e = 0). On an ellipse with 4× distance swing, speed drops by 4× to keep swept area equal.',
          },
          {
            value: '18',
            feedback: '18 km/s divides by 2 (as in √4 = 2 for separate circular orbits); along ONE single elliptical orbit, v_aph / v_peri = r_peri / r_aph = 1/4, giving 9 km/s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Reading Equal-Time Orbital Wedges',
      prompt: 'Suppose an astronomer shades two 30-day sector wedges swept out by the Sun-to-Mars line: **Wedge P** during the 30 days around perihelion and **Wedge A** during the 30 days around aphelion.',
      quizPrompt: 'Which comparison between Wedge P (perihelion) and Wedge A (aphelion) is guaranteed by Kepler’s Second Law?',
      options: [
        {
          id: 'a',
          label: 'Mars travels the exact same arc distance in kilometers along the rim of Wedge P and Wedge A',
          isCorrect: false,
          feedback: 'Equal arc distance would mean constant speed! Mars actually covers a much longer arc in kilometers during the 30 days near perihelion.',
        },
        {
          id: 'b',
          label: 'Wedge P is shorter and wider while Wedge A is longer and narrower, and both shaded wedges enclose the exact same area',
          isCorrect: true,
          feedback: 'Spot on! Near perihelion the shorter Sun-Mars radius sweeps a wider angle at higher speed, balancing the long, skinny, slow aphelion wedge to give identical area.',
        },
        {
          id: 'c',
          label: 'Wedge A has a larger area because Mars sits farther from the Sun and moves faster at aphelion',
          isCorrect: false,
          feedback: 'Mars moves SLOWEST at aphelion, and that reduced speed compensates identically for the longer radius arm so Area A = Area P.',
        },
        {
          id: 'd',
          label: 'Equal areas are swept around the geometric center of the ellipse rather than around the Sun focus',
          isCorrect: false,
          feedback: 'Crucial distinction: equal areas hold ONLY when the radius line is drawn from the physical Sun focus (where central gravity acts), not from the empty center!',
        },
      ],
    },
  }),

  // P7.5 — Kepler's Third Law: Cosmic Harmony & Planetary Scaling (T² = a³)
  buildPhysicsCourseLesson({
    id: 'phys-c-7-5',
    courseCode: 'P7.5',
    unitId: 'phys-m7',
    durationMinutes: 7,
    title: 'Kepler’s Third Law: Cosmic Harmony & Planetary Scaling',
    subtitle: 'Chapter 3 Finale: how ten more years of searching bound Mercury through Saturn into one universal law, T² = a³.',
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-ESS1-4 · Kepler’s Harmonic Law (T² ∝ a³) & Linearization',
    prerequisiteIds: ['phys-c-7-4'],
    prerequisites: ['Kepler’s First & Second Laws (P7.3–P7.4)'],
    centralQuestion: 'How does one planet’s orbital year compare with another planet’s—and why do outer planets take even longer than their wider laps alone would suggest?',
    interactionSummary: 'Race Mercury through Saturn plus a draggable Test World around the Sun while toggling Descartes’ XY graph between curved T vs. a and the razor-straight T² = a³ line.',
    observableOutcome: 'Apply T² = a³ (in Earth years and AU) to predict orbital periods or semi-major axes, explain why outer planets combine longer paths with slower speeds, and linearize power laws on coordinate axes.',
    buildDiscover: {
      title: 'Race the Solar System & Linearize T² = a³ on Descartes’ Graph',
      prompt:
        'Click **`Play Race`** to watch Mercury, Venus, Earth, Mars, Jupiter, Saturn, and your emerald **Test World** orbit together! On the right-hand **Descartes XY graph**, start on **`Curved: T vs a`** and drag **Test World Distance `a`** from `1.00 AU` out to **`4.00 AU`**: notice orbital period jumps to **`8.00 yr`** (`8² = 64 = 4³`). Now click **`Straight Line: T² vs a³`** to watch every planet in the solar system snap onto a single line of **slope `= 1.00`**!',
      widget: {
        type: 'physics-kepler-lab',
        mode: 'harmonic-third-law',
        initialCustomAu: 2.52,
      },
      insightCallout:
        'First & Second Laws describe ONE planet along its own ellipse; Kepler’s Third Law (Harmonices Mundi, 1619) united ALL planets around the Sun into a single clockwork family!',
    },
    whyItWorks: {
      title: 'Double Whammy: Outer Worlds Have Longer Laps AND Slower Speeds',
      prompt:
        'Why doesn’t a planet at `4 AU` simply take `4 years` instead of `8 years`? If all planets orbited at Earth’s `29.8 km/s` speed, a `4×` wider {{term:orbit|orbit}} (`circumference ∝ a`) would indeed take `4 years`. Yet weaker solar {{term:gravity|gravity}} (`F ∝ 1/a²`) also forces outer planets to cruise slower (`v ∝ 1/√a`)! Combining **`4×` longer path** divided by **`½×` slower speed** gives **`8×` the period** (`a / (1/√a) = a^(3/2)`):',
      equation: 'T² / a³ = constant     (Around our Sun in yr and AU:   T² = a³   ⇔   T = √(a³))',
      equationCaption: 'Earth sits at a = 1 AU, T = 1 yr (1² = 1³ = 1); Jupiter at a = 5.20 AU takes T = √(5.20³) = √140.6 = 11.86 Earth years!',
      workedExample: {
        title: 'Sizing Saturn’s Distance from Its 29.46-Year Cycle',
        problem: 'Ancient skywatchers knew Saturn takes T = 29.46 Earth years to return to the same constellation, long before anyone knew the kilometer scale of space. Use Kepler’s Third Law to find Saturn’s semi-major axis a in AU.',
        steps: [
          {
            expression: 'T² = (29.46 yr)² = 867.9 yr²',
            explanation: 'Square Saturn’s orbital period measured in Earth years.',
          },
          {
            expression: 'a³ = T² = 867.9   ⇒   a = ∛867.9 ≈ 9.54 AU',
            explanation: 'Take the cube root: Saturn orbits 9.54 times farther from the Sun than Earth (within 0.4% of modern radar ranging!).',
          },
        ],
        takeaway: 'Simply timing orbital periods with a calendar let astronomers draw an exact scale blueprint of the entire solar system in AU!',
      },
      goDeeper: {
        title: 'How Descartes’ Slope + Galileo’s Acceleration + Kepler’s T² = a³ Gave Newton Universal Gravity',
        formula: 'a_centripetal = v² / r = (2πr / T)² / r = 4π²r / T²  ──(T² ∝ r³)──▶  a_grav ∝ 1 / r² !',
        body: 'Here the entire *Clockwork Universe* story snaps together! Take Galileo’s insight that force drives acceleration, express circular centripetal acceleration as v²/r = 4π²r/T², and substitute Kepler’s Third Law T² = k·r³ into the denominator: you get a_grav = 4π²r / (k·r³) = (4π²/k) · (1/r²)! Kepler’s 3/2 power law IS the direct mathematical signature of Newton’s inverse-square law of universal gravitation F = G·M_Sun·m / r²—turning the constant T²/a³ = 4π²/(G·M_central) into a cosmic scale that weighs stars, Jupiter via its moons, and our Milky Way’s supermassive black hole.',
        dimensionalOrEngineeringNote:
          'Geostationary weather satellites use T² ∝ a³ around Earth: setting T = 23 h 56 min (one sidereal day) places their orbit at r ≈ 42,164 km from Earth’s center.',
      },
    },
    yourTurn: {
      title: 'Predict an Outer Asteroid’s Orbital Period',
      prompt: 'Astronomers spot a newly discovered minor planet orbiting our Sun at average semi-major axis **`a = 4.0 AU`**. Using Kepler’s Third Law **`T² = a³`** (with `a` in `AU` and `T` in Earth years), how many **Earth years (`T`)** does one full orbit take?',
      mathInput: {
        prompt: 'Enter orbital period T in Earth years (yr):',
        correctAnswer: 8,
        acceptedAnswers: ['8', '8.0'],
        unit: 'yr',
        hint: 'First cube the distance: a³ = 4³ = 4 × 4 × 4 = 64. Then take the square root of T² = 64 to find T!',
        explanation: 'Magnificent! Since a³ = 4³ = 64, we have T² = 64, so T = √64 = 8 Earth years (4× longer lap at ½× Earth’s orbital speed).',
        misconceptions: [
          {
            value: '64',
            feedback: '64 is T² (period SQUARED = 4³ = 64 yr²)! Take the square root √64 to get orbital period T = 8 yr.',
          },
          {
            value: '4',
            feedback: 'T = 4 yr would only happen if outer planets traveled just as fast as Earth; because orbital speed drops as 1/√4 = ½, the 4× wider lap takes 8 yr.',
          },
          {
            value: '16',
            feedback: 'Watch the exponents in T² = a³: cube 4 first (4³ = 64), then take the square root (√64 = 8 yr).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Uniting Descartes, Galileo & Kepler in the Clockwork Universe',
      prompt: 'On the right side of the Cosmic Harmony lab, switching Descartes’ graph from `T vs. a` to `T² vs. a³` transforms a steepening curve into a straight line of slope `1.00` passing through `(0, 0)`.',
      quizPrompt: 'What physical truth does that universal straight line T² = (1.00)·a³ reveal about all planets orbiting our Sun?',
      options: [
        {
          id: 'a',
          label: 'Every planet feels the same solar gravitational field (F ∝ 1/r²), so outer planets travel both wider paths AND slower speeds regardless of their own mass',
          isCorrect: true,
          feedback: 'Masterful synthesis! Because T² / a³ = 4π² / (G·M_Sun) depends ONLY on the Sun’s mass—not the planet’s mass—tiny Mars and giant Jupiter fall onto the exact same slope-1 line.',
        },
        {
          id: 'b',
          label: 'Heavier planets like Jupiter sit farther out solely because gravity pulls massive planets more weakly per kilogram',
          isCorrect: false,
          feedback: 'Just as Galileo showed on Earth, gravitational acceleration g = GM_Sun/r² per kilogram at distance r is independent of the orbiting planet’s mass!',
        },
        {
          id: 'c',
          label: 'Kepler’s Third Law holds only for perfect circles (e = 0) and breaks down as soon as an orbit is elliptical',
          isCorrect: false,
          feedback: 'Remarkably, T² = a³ depends ONLY on semi-major axis a and holds identically whether eccentricity is e = 0 (circle) or e = 0.97 (Halley’s Comet)!',
        },
        {
          id: 'd',
          label: 'Planets orbiting a star 4× more massive than our Sun would still lie on the exact same T² = 1.00 · a³ line in yr² and AU³',
          isCorrect: false,
          feedback: 'Around a 4× more massive star, stronger gravity makes orbits faster: T² / a³ = 1 / (M_star / M_Sun) = 0.25, cutting the Descartes line’s slope to 0.25!',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'The Coordinate Plane & Constant Slope',
        bridgeTitle: 'Descartes’ Slope Measures the Mass of a Star',
        explanation:
          'Plotting T² on the vertical y-axis against a³ on the horizontal x-axis turns Kepler’s power law into a straight line whose slope 4π²/(GM_star) weighs the central star!',
        targetLessonId: 'math-m2-6',
      },
    ],
  }),
];
