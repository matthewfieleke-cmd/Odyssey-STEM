import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_1_MEASUREMENT_MOTION: Lesson[] = [
  // P1.1
  buildPhysicsCourseLesson({
    id: 'phys-c-1-1',
    courseCode: 'P1.1',
    unitId: 'phys-m1',
    title: 'SI Units, Scale Estimation & Dimensional Checks',
    subtitle: 'Why a bare number without a unit lost a $125 million Mars orbiter—and how unit algebra catches algebra mistakes instantly.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS2 · SI Base Units & Dimensional Consistency',
    prerequisiteIds: [],
    prerequisites: ['Multiplying & dividing fractions'],
    centralQuestion: 'Why is a physical measurement meaningless without its unit, and how do units cancel like algebraic fractions?',
    interactionSummary: 'Compare coarse centimeter vs. millimeter rulers on the Measurement Lab bench and convert speeds cleanly into SI meters per second.',
    observableOutcome: 'Convert everyday units into SI base units (m, kg, s) and use dimensional consistency to spot impossible formulas before plugging in numbers.',
    buildDiscover: {
      title: 'Inspect the Ruler Scale & Unit Labels',
      prompt:
        'Toggle between **1 cm ticks** and **0.1 cm (mm) ticks** on the {{term:measurement-uncertainty|Measurement Lab}} bench. Notice how every physical reading pairs a number with an explicit unit (`cm`)—without that unit, nobody knows whether `12` means 12 millimeters, 12 centimeters, or 12 kilometers!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'units-uncertainty',
      },
      insightCallout:
        'In 1999, NASA’s Mars Climate Orbiter burned up because one software team sent thruster impulse in pound-seconds while navigation software read the bare numbers as newton-seconds!',
    },
    whyItWorks: {
      title: 'Units Cancel Exactly Like Algebra Fractions',
      prompt:
        'Scientists worldwide anchor mechanics on three SI base units: **meters (`m`)** for length, **kilograms (`kg`)** for mass, and **seconds (`s`)** for time. Multiply by conversion ratios equal to `1` so unwanted {{term:measurement-uncertainty|units}} cancel on top and bottom:',
      equation: 'v (m/s) = v (km/h) × (1,000 m / 1 km) × (1 h / 3,600 s) = v / 3.6',
      equationCaption: 'Dividing kilometers-per-hour by 3.6 cancels km and h cleanly, leaving pure meters per second.',
      workedExample: {
        title: 'Converting a 72 km/h City Highway Speed into m/s',
        problem: 'A cyclist sprints downhill at 72 km/h. How many meters does the bike cover every single second?',
        steps: [
          {
            expression: '72 (km / h) × (1,000 m / 1 km) = 72,000 m / h',
            explanation: 'Kilometers cancel top and bottom, leaving meters traveled per hour.',
          },
          {
            expression: '(72,000 m / h) × (1 h / 3,600 s) = 20 m/s',
            explanation: 'Hours cancel next (shortcut: 72 ÷ 3.6 = 20 m/s—two school-bus lengths every second!).',
          },
        ],
        takeaway: 'Treat units as algebraic symbols: you can only add or equate terms whose units match identically.',
      },
      goDeeper: {
        title: 'Dimensional Analysis Catches Broken Formulas Early',
        formula: '[x] = L   |   [v · t] = (L / T) · T = L   |   [½ a · t²] = (L / T²) · T² = L',
        body: 'Before plugging numbers into any physics equation, check the dimensions of each term using Length (L), Mass (M), and Time (T). If someone writes x = v · t² by mistake, its right side has units (m/s)·s² = m·s, which cannot equal meters—proving the exponent is wrong in two seconds!',
        dimensionalOrEngineeringNote:
          'Dimensional consistency is necessary but not sufficient: unit checks cannot catch a missing dimensionless factor like ½ in ½at² or 2π in pendulum period.',
      },
    },
    yourTurn: {
      title: 'Convert Highway Cruise Speed to SI m/s',
      prompt: 'A train glides down a straight track at **90 km/h**. Convert its speed into SI **meters per second (`m/s`)**.',
      mathInput: {
        prompt: 'Enter the train’s speed in m/s:',
        correctAnswer: 25,
        acceptedAnswers: ['25', '25.0'],
        unit: 'm/s',
        hint: 'Multiply by 1,000 m/km and divide by 3,600 s/h—which is the exact same as dividing 90 by 3.6.',
        explanation: 'Spot on! 90 km/h ÷ 3.6 = 25 m/s (90,000 meters divided by 3,600 seconds).',
        misconceptions: [
          {
            value: '324',
            feedback: 'You multiplied 90 × 3.6! Since 1 hour is 3,600 seconds (larger than 1,000 meters), m/s is a smaller number than km/h: divide 90 ÷ 3.6.',
          },
          {
            value: '900',
            feedback: 'Check both conversions: 1 km = 1,000 m on top AND 1 h = 3,600 s on the bottom, so divide 90 by 3.6.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Spot the Dimensionally Impossible Formula',
      prompt: 'A classmate tries to remember the formula for distance `d` (in meters) using acceleration `a` (`m/s²`) and time `t` (`s`).',
      quizPrompt: 'Which candidate formula is GUARANTEED to be physically wrong by unit checking alone?',
      options: [
        {
          id: 'a',
          label: 'd = ½ a t²',
          isCorrect: false,
          feedback: 'Check the units: (m/s²) × s² cancels s² cleanly and leaves meters (m), so this formula is dimensionally valid.',
        },
        {
          id: 'b',
          label: 'd = a / t',
          isCorrect: true,
          feedback: 'Caught it! Dividing m/s² by s gives m/s³, which is rate of change of acceleration ("jerk"), never meters of distance.',
        },
        {
          id: 'c',
          label: 'd = v₀ t + ½ a t²',
          isCorrect: false,
          feedback: 'Both terms simplify to meters: (m/s)·s = m and (m/s²)·s² = m, so adding them is completely consistent.',
        },
        {
          id: 'd',
          label: 'd = v_avg · t',
          isCorrect: false,
          feedback: 'Multiplying meters per second (m/s) by seconds (s) cancels seconds and yields meters (m).',
        },
      ],
    },
  }),

  // P1.2
  buildPhysicsCourseLesson({
    id: 'phys-c-1-2',
    courseCode: 'P1.2',
    unitId: 'phys-m1',
    title: 'Measurement Precision, Uncertainty (±) & Honest Digits',
    subtitle: 'Why scientists report 12.4 ± 0.05 cm instead of copying eight meaningless calculator decimals.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS2 · Instrument Resolution & Relative Uncertainty',
    prerequisiteIds: ['phys-c-1-1'],
    prerequisites: ['SI units (P1.1)', 'Percentages'],
    centralQuestion: 'How do two measurements disagree slightly yet still agree within experimental uncertainty?',
    interactionSummary: 'Switch between 1 cm and 0.1 cm ruler graduations to watch absolute (±Δx) and percentage uncertainty shrink tenfold.',
    observableOutcome: 'Read instrument uncertainty honestly, compute percentage uncertainty (Δx / x) × 100%, and judge whether two lab measurements overlap.',
    buildDiscover: {
      title: 'Compare Centimeter vs. Millimeter Resolution',
      prompt:
        'Flip between **1 cm ticks** and **0.1 cm (mm) ticks** on the metal rod. Watch how finer graduations tighten {{term:measurement-uncertainty|measurement uncertainty}} from `12 ± 0.5 cm` (`±4.2%`) down to `12.4 ± 0.05 cm` (`±0.4%`)!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'units-uncertainty',
      },
      insightCallout:
        'Precision means tight, repeatable readings (small ± spread); accuracy means landing close to the true value (no bent or mis-zeroed ruler!).',
    },
    whyItWorks: {
      title: 'Absolute vs. Relative (Percentage) Uncertainty',
      prompt:
        'An analog scale can typically be read to **half its smallest tick mark** (`±½` division). Comparing error size `Δx` against the measured value `x` reveals **relative {{term:measurement-uncertainty|uncertainty}}**:',
      equation: 'Relative Uncertainty (%) = (Δx / x) × 100%',
      equationCaption: 'Being off by ±1 cm is huge on a 2 cm screw (50%), but tiny across a 100 m soccer pitch (0.01%).',
      workedExample: {
        title: 'Do Two Lab Groups Agree on Gravity?',
        problem: 'Group A measures a table width as 80.0 ± 0.4 cm. Find the percentage uncertainty, and check if Group B’s reading of 80.6 ± 0.4 cm agrees.',
        steps: [
          {
            expression: 'Relative Uncertainty = (0.4 cm / 80.0 cm) × 100% = 0.5%',
            explanation: 'Divide absolute uncertainty Δx = 0.4 cm by measured length 80.0 cm.',
          },
          {
            expression: 'Group A: [79.6, 80.4] cm   vs.   Group B: [80.2, 81.0] cm',
            explanation: 'Their uncertainty intervals overlap between 80.2 cm and 80.4 cm—so the two teams agree within experimental uncertainty!',
          },
        ],
        takeaway: 'Never write extra calculator digits beyond what your least precise measurement actually supports.',
      },
      goDeeper: {
        title: 'Propagating Independent Uncertainties in Products',
        formula: 'Δz / z = √( (Δx / x)² + (Δy / y)² )',
        body: 'When you multiply or divide two independent measurements—such as computing speed v = d / t—random upward and downward errors partially cancel rather than always stacking worst-case. University labs combine fractional uncertainties in quadrature (like a right triangle’s hypotenuse), dominated by whichever instrument has the largest percentage error.',
        dimensionalOrEngineeringNote:
          'Quadrature rules only reduce random scatter; a systematic zero-offset error (like a stopwatch starting 0.2 s late every trial) shifts every reading one way and must be calibrated out.',
      },
    },
    yourTurn: {
      title: 'Calculate Percentage Uncertainty',
      prompt: 'You time a pendulum’s 10-swing interval as **20.0 ± 0.2 s**. What is the **percentage uncertainty** of your timing?',
      mathInput: {
        prompt: 'Enter the relative uncertainty in percent (%):',
        correctAnswer: 1,
        acceptedAnswers: ['1', '1.0', '1%'],
        unit: '%',
        hint: 'Divide Δt = 0.2 s by t = 20.0 s, then multiply by 100%.',
        explanation: 'Clean work! (0.2 / 20.0) × 100% = 0.01 × 100% = 1% relative uncertainty.',
        misconceptions: [
          {
            value: '0.01',
            feedback: '0.01 is the fractional uncertainty before converting to a percentage—multiply by 100 to express it in %.',
          },
          {
            value: '0.2',
            feedback: '0.2 s is the absolute uncertainty in seconds; divide 0.2 by 20.0 and multiply by 100 for percentage uncertainty.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Precision vs. Systematic Calibration Bias',
      prompt: 'A digital kitchen scale has a sticky tare spring that adds `+15 g` to every object, yet weighing the same apple five times gives `195.1 g, 195.0 g, 195.1 g, 195.0 g, 195.1 g` (true mass: `180.0 g`).',
      quizPrompt: 'How would an experimental physicist describe this set of five measurements?',
      options: [
        {
          id: 'a',
          label: 'High accuracy and high precision',
          isCorrect: false,
          feedback: 'Accuracy checks closeness to the true 180.0 g value—here every reading is systematically 15 g too high!',
        },
        {
          id: 'b',
          label: 'High accuracy, but low precision',
          isCorrect: false,
          feedback: 'It is the exact reverse: the readings cluster within ±0.05 g of each other (high precision), yet miss 180.0 g by +15 g.',
        },
        {
          id: 'c',
          label: 'High precision, but low accuracy due to systematic offset',
          isCorrect: true,
          feedback: 'Exactly! Tight repeatability (±0.05 g) shows high precision, while the constant +15 g zero-error causes low accuracy until re-zeroed.',
        },
        {
          id: 'd',
          label: 'Low precision and low accuracy caused by random noise',
          isCorrect: false,
          feedback: 'Random noise would scatter readings wildly up and down; clustering tightly around 195.05 g proves high precision.',
        },
      ],
    },
  }),

  // P1.3
  buildPhysicsCourseLesson({
    id: 'phys-c-1-3',
    courseCode: 'P1.3',
    unitId: 'phys-m1',
    title: 'Reference Frames & Relative Velocity',
    subtitle: 'How your teacup sits completely still at 0 km/h on a bullet train racing past trees at 300 km/h.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS2 · Inertial Reference Frames & Relative Motion',
    prerequisiteIds: ['phys-c-1-2'],
    prerequisites: ['Signed numbers (+ and −)', 'SI speed m/s (P1.1)'],
    centralQuestion: 'Why is there no single answer to "How fast is it moving?" until you name the observer’s reference frame?',
    interactionSummary: 'Slide both the Train Speed and Observer Car Speed in the Reference Frame Lab to make a moving train appear stationary or even drift backward.',
    observableOutcome: 'Compute 1D relative velocity v_rel = v_obj − v_obs with proper +/− signs and explain why smooth inertial frames share identical physics.',
    buildDiscover: {
      title: 'Match Speeds & Make the Train Stand Still',
      prompt:
        'Set the **Train Speed** to `+12 m/s` in the {{term:reference-frame|Reference Frame}} Lab, then slide the **Observer Car Speed** from `0 m/s` up to `+12 m/s` and past it to `+16 m/s`. Watch when the train looks motionless—and when it appears to glide *backward*!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'reference-frames',
        initialV0: 12,
        initialFrameSpeed: 4,
      },
      insightCallout:
        'When a faster highway car passes you on the left, glancing at the train beside you can briefly trick your brain into thinking YOUR car is rolling backward!',
    },
    whyItWorks: {
      title: 'Subtract the Observer’s Velocity Vector',
      prompt:
        'Choose east/right as positive (`+`) and west/left as negative (`−`). The {{term:velocity|velocity}} of an object measured from an observer’s {{term:reference-frame|reference frame}} subtracts the observer’s ground velocity from the object’s ground velocity:',
      equation: 'v_rel = v_object − v_observer',
      equationCaption: 'Same-direction motion shrinks relative speed; head-on opposite motion (− − = +) adds their speeds!',
      workedExample: {
        title: 'Same-Lane Overtake vs. Opposite-Track Pass',
        problem: 'Train A travels east (+18 m/s). Find Train A’s velocity as seen from (1) Car B driving east (+13 m/s), and (2) Train C heading west (−12 m/s).',
        steps: [
          {
            expression: 'From Car B (east): v_rel = (+18) − (+13) = +5 m/s (gently pulling ahead east)',
            explanation: 'Moving in the same direction subtracts magnitudes.',
          },
          {
            expression: 'From Train C (west): v_rel = (+18) − (−12) = +30 m/s (whizzing past east!)',
            explanation: 'Subtracting a negative velocity adds magnitudes—why oncoming trains blur past so fast.',
          },
        ],
        takeaway: 'Every velocity requires two labels: which object is moving, and relative to which observer.',
      },
      goDeeper: {
        title: 'Galilean Invariance & Einstein’s Light-Speed Surprise',
        formula: 'a_rel = dv_rel / dt = a_object − 0 = a_object   (for constant v_observer)',
        body: 'Notice what happens if you take the rate of change of v_rel = v_obj − v_obs when the observer cruises at constant velocity: the constant v_obs drops out completely, leaving identical accelerations in both frames! Galileo realized no mechanical experiment inside a smooth, windowless ship can detect steady velocity—until Einstein discovered at v near c = 3.0 × 10⁸ m/s that light speed stays invariant for all observers.',
        dimensionalOrEngineeringNote:
          'Classical v_rel = v_obj − v_obs is accurate to better than 1 part in 10¹⁴ at everyday highway and aircraft speeds (v ≪ c).',
      },
    },
    yourTurn: {
      title: 'Head-On Drone Closing Velocity',
      prompt: 'Drone A flies right at **`+14 m/s`** relative to the ground, while Camera Drone B flies left at **`−6 m/s`** relative to the ground. What is Drone A’s velocity relative to Camera Drone B?',
      mathInput: {
        prompt: 'Enter v_rel = v_A − v_B in m/s:',
        correctAnswer: 20,
        acceptedAnswers: ['20', '+20', '20.0'],
        unit: 'm/s',
        hint: 'Watch the minus-a-negative sign: (+14) − (−6).',
        explanation: 'Nailed it! (+14 m/s) − (−6 m/s) = +20 m/s—approaching head-on adds their closing speeds.',
        misconceptions: [
          {
            value: '8',
            feedback: 'Watch the direction sign on Drone B! Drone B moves LEFT (−6 m/s), so (+14) − (−6) adds to +20 m/s rather than subtracting.',
          },
          {
            value: '-20',
            feedback: 'The magnitude 20 m/s is right, but from Drone B’s viewpoint (heading left), Drone A is rushing rightward (+20 m/s).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Dropping an Apple Inside a Smoothly Cruising Jet',
      prompt: 'You sit in a passenger jet cruising smoothly in a straight line at `250 m/s` (`900 km/h`) and release a walnut from chest height.',
      quizPrompt: 'Where does the walnut land inside the cabin?',
      options: [
        {
          id: 'a',
          label: 'It slams into the back wall of the cabin at 250 m/s',
          isCorrect: false,
          feedback: 'Before you let go, the walnut was ALREADY moving forward at 250 m/s along with your hand and the cabin air!',
        },
        {
          id: 'b',
          label: 'It lands several seats behind you because gravity cancels horizontal speed',
          isCorrect: false,
          feedback: 'Vertical gravity pulls straight down without erasing the walnut’s existing 250 m/s forward motion.',
        },
        {
          id: 'c',
          label: 'It floats weightlessly in mid-air because the plane is high up',
          isCorrect: false,
          feedback: 'At cruising altitude (10 km), Earth’s gravity is still 99.7% as strong as on the ground!',
        },
        {
          id: 'd',
          label: 'Straight down into your lap, just as if the plane were parked at the gate',
          isCorrect: true,
          feedback: 'Exactly! In your steady inertial cabin frame, the walnut starts with zero horizontal relative velocity and falls straight down.',
        },
      ],
    },
  }),

  // P1.4
  buildPhysicsCourseLesson({
    id: 'phys-c-1-4',
    courseCode: 'P1.4',
    unitId: 'phys-m1',
    title: 'Distance vs. Signed Displacement & Average Velocity',
    subtitle: 'Why an Olympic swimmer finishes a 100-meter out-and-back race with 2.0 m/s average speed—and 0.0 m/s average velocity!',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'AP Physics 1 · 1.1 Scalars vs. Vectors in 1D Motion',
    prerequisiteIds: ['phys-c-1-3'],
    prerequisites: ['Reference frames & sign conventions (P1.3)'],
    centralQuestion: 'Why does physics separate pedometer footsteps (distance) from straight-line start-to-finish change (displacement)?',
    interactionSummary: 'Explore positive and negative initial velocities on the synchronized x(t) & v(t) lab to compare path length with net position change.',
    observableOutcome: 'Distinguish scalar distance from signed vector displacement Δx = x_f − x_i, and contrast average speed with average velocity.',
    buildDiscover: {
      title: 'Test Forward vs. Reversing Journeys on x(t)',
      prompt:
        'In the Synchronized Motion Lab, set **`v₀ = +4 m/s`**, **`a = −2 m/s²`**, and slide **Probe `t`** from `0 s` to `2 s` and then `4 s`. Watch `x(t)` climb to `+4 m` at `t = 2 s` and return right back to `x = 0 m` at `t = 4 s`—total footsteps `8 m`, net {{term:displacement|displacement}} `0 m`!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'motion-graphs',
        initialV0: 4,
        initialAccel: -2,
      },
      insightCallout:
        'Scalars (distance, speed, mass, temperature) carry magnitude only; vectors (displacement, velocity, acceleration, force) carry BOTH magnitude and direction!',
    },
    whyItWorks: {
      title: 'Start-to-Finish Arrow vs. Total Footsteps',
      prompt:
        '{{term:displacement|Displacement}} `Δx` cares only about where you **ended** (`x_f`) minus where you **started** (`x_i`), ignoring detours in between. Dividing `Δx` by elapsed time `Δt` defines **average {{term:velocity|velocity}}**:',
      equation: 'Δx = x_f − x_i     and     v_avg = Δx / Δt = (x_f − x_i) / Δt',
      equationCaption: 'Average speed = (total path distance) / Δt is always ≥ 0, whereas average velocity v_avg = Δx / Δt carries + or − direction.',
      workedExample: {
        title: 'Jogging East to a Mailbox and Halfway Back West',
        problem: 'Starting at x_i = 0 m, you jog 60 m east (+60 m) in 12 s, then jog 20 m back west to x_f = +40 m in 8 s (20 s total). Compare average speed and average velocity.',
        steps: [
          {
            expression: 'Total distance = 60 m + 20 m = 80 m   ⇒   Average speed = 80 m / 20 s = 4.0 m/s',
            explanation: 'Your shoes covered 80 meters of pavement regardless of turning around.',
          },
          {
            expression: 'Δx = +40 m − 0 m = +40 m   ⇒   v_avg = +40 m / 20 s = +2.0 m/s (east)',
            explanation: 'Net position changed by +40 m east over 20 s, so average velocity is +2.0 m/s.',
          },
        ],
        takeaway: 'Average velocity equals average speed ONLY when motion never reverses direction.',
      },
      goDeeper: {
        title: 'Triangle Inequality in 2D & 3D Vector Displacement',
        formula: '|Δr⃗| = √( Δx² + Δy² ) ≤ Total Arc Length s',
        body: 'In two or three dimensions, displacement becomes a straight vector arrow Δr⃗ pointing directly from initial coordinates (x_i, y_i) to final coordinates (x_f, y_f). Because a straight line is the shortest path between two points in flat space, the magnitude of average velocity |v⃗_avg| never exceeds average path speed.',
        dimensionalOrEngineeringNote:
          'GPS navigation apps report both quantities side-by-side: "as-the-crow-flies" straight-line displacement vs. actual road-network driving distance.',
      },
    },
    yourTurn: {
      title: 'Compute Signed Average Velocity',
      prompt: 'A rover starts at **`x_i = +10 m`**, drives forward to `+35 m`, and then backs up to finish at **`x_f = −15 m`** after **`10 s`** total. What is its signed **average velocity (`v_avg`)**?',
      mathInput: {
        prompt: 'Enter v_avg in m/s (include a minus sign if leftward/negative):',
        correctAnswer: -2.5,
        acceptedAnswers: ['-2.5', '-5/2'],
        unit: 'm/s',
        hint: 'Only start (+10 m) and finish (−15 m) matter for Δx = x_f − x_i = −15 − 10!',
        explanation: 'Spot on! Δx = (−15 m) − (+10 m) = −25 m; dividing by 10 s gives v_avg = −2.5 m/s.',
        misconceptions: [
          {
            value: '2.5',
            feedback: 'Check the direction sign! Finishing at −15 m after starting at +10 m is a net move of −25 m (leftward), so v_avg = −2.5 m/s.',
          },
          {
            value: '7.5',
            feedback: '7.5 m/s is the average SPEED (25 m forward + 50 m back = 75 m ÷ 10 s). Average VELOCITY uses net Δx = x_f − x_i = −25 m!',
          },
        ],
      },
    },
    applyIt: {
      title: 'One Full Lap on a 400-Meter Track',
      prompt: 'A sprinter blasts around a 400-meter oval track in `50.0 s`, crossing the exact starting line where the race began.',
      quizPrompt: 'Which pair correctly states the sprinter’s average speed and average velocity for the full lap?',
      options: [
        {
          id: 'a',
          label: 'Average speed = 8.0 m/s; average velocity = 0.0 m/s',
          isCorrect: true,
          feedback: 'Bullseye! Total distance is 400 m (400 / 50 = 8.0 m/s), while x_f = x_i gives Δx = 0 m and v_avg = 0.0 m/s.',
        },
        {
          id: 'b',
          label: 'Average speed = 8.0 m/s; average velocity = +8.0 m/s',
          isCorrect: false,
          feedback: 'Because the runner curved all the way back to the exact starting point, net displacement Δx is zero, not 400 m.',
        },
        {
          id: 'c',
          label: 'Average speed = 0.0 m/s; average velocity = 0.0 m/s',
          isCorrect: false,
          feedback: 'Speed counts all 400 meters of footsteps along the oval, so average speed is 400 m / 50 s = 8.0 m/s.',
        },
        {
          id: 'd',
          label: 'Average speed = 4.0 m/s; average velocity = −4.0 m/s',
          isCorrect: false,
          feedback: 'Check both definitions: 400 m ÷ 50 s = 8.0 m/s speed, and returning to the start gives Δx = 0 m.',
        },
      ],
    },
  }),

  // P1.5
  buildPhysicsCourseLesson({
    id: 'phys-c-1-5',
    courseCode: 'P1.5',
    unitId: 'phys-m1',
    title: 'Position–Time Graphs: Velocity Is the Slope',
    subtitle: 'Why an upward-sloping x(t) curve is NOT a picture of a physical hill—and how steepness reveals exact speedometer readings.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'AP Physics 1 · 1.2 Representing Motion with x(t) Slopes',
    prerequisiteIds: ['phys-c-1-4'],
    prerequisites: ['Displacement & average velocity (P1.4)', 'Slope = rise / run'],
    centralQuestion: 'How do you read an object’s instantaneous direction, rest pauses, and speed directly from the slope of its x(t) graph?',
    interactionSummary: 'Compare flat, straight-tilted, and curving x(t) graphs side-by-side with their matching v(t) readouts in the Motion Lab.',
    observableOutcome: 'Read instantaneous velocity as the tangent slope dx/dt of a position–time graph without confusing graph height with physical altitude.',
    buildDiscover: {
      title: 'Watch x(t) Slope Drive the v(t) Graph',
      prompt:
        'Set **`Accel a = 0 m/s²`** in the Motion Lab and vary **`Initial v₀`** from `+4` down to `0` and `−3 m/s`. Then raise **`a = +2 m/s²`** and scrub **Probe `t`**: notice that wherever `x(t)` bends steeper upward, {{term:velocity|velocity}} `v(t)` climbs higher!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'motion-graphs',
        initialV0: 2,
        initialAccel: 0,
      },
      insightCallout:
        'Graph-as-picture alert: the horizontal axis is TIME, not ground! Even if a cart rolls on a dead-level hallway floor, its x(t) graph tilts upward whenever it moves right.',
    },
    whyItWorks: {
      title: 'Rise Is Meters (Δx), Run Is Seconds (Δt)',
      prompt:
        'On a position–time graph, vertical **rise** is {{term:displacement|displacement}} `Δx` and horizontal **run** is time `Δt`. So graph {{term:slope|slope}} IS {{term:velocity|velocity}}—positive slope moves forward, zero (flat) slope rests still, and negative slope moves backward:',
      equation: 'v = slope of x(t) = Δx / Δt     (instantaneous: v = dx / dt)',
      equationCaption: 'When x(t) curves, instantaneous velocity at moment t equals the slope of the tangent line kissing the curve at t.',
      workedExample: {
        title: 'Reading Three Segments of a Delivery Bot’s x(t) Log',
        problem: 'A hallway robot’s x(t) graph runs straight from x = 2 m (at t = 0 s) to x = 14 m (at t = 4 s), stays flat at x = 14 m from t = 4–6 s, then drops straight to x = 6 m at t = 8 s. Find v on each interval.',
        steps: [
          {
            expression: '0–4 s: v = (14 − 2) / (4 − 0) = +3.0 m/s   |   4–6 s: v = (14 − 14) / 2 = 0 m/s',
            explanation: 'Steady upward slope means constant +3 m/s forward; flat horizontal line means parked at x = 14 m.',
          },
          {
            expression: '6–8 s: v = (6 − 14) / (8 − 6) = −8 / 2 = −4.0 m/s',
            explanation: 'Steeper downward slope means faster return trip (−4 m/s backward).',
          },
        ],
        takeaway: 'Two x(t) lines crossing means the two objects share the SAME POSITION at that moment—NOT the same velocity!',
      },
      goDeeper: {
        title: 'Shrinking Secant Chords to the Derivative dx/dt',
        formula: 'v(t) = lim(Δt → 0) [ x(t + Δt) − x(t) ] / Δt = dx / dt',
        body: 'Isaac Newton and Gottfried Leibniz invented differential calculus specifically to answer a physics riddle: if an apple speeds up continuously, how do you compute speed at one single instant t when Δt = 0 would divide 0 by 0? Zooming closer and closer to t makes smooth curves look locally straight, converging to a unique tangent-line slope dx/dt.',
        dimensionalOrEngineeringNote:
          'Digital motion sensors approximate dx/dt using centered finite differences [x(t + Δt) − x(t − Δt)] / (2Δt) at 50–200 Hz sampling rates.',
      },
    },
    yourTurn: {
      title: 'Read Velocity from a Linear x(t) Segment',
      prompt: 'Between **`t = 2.0 s`** and **`t = 7.0 s`**, a skater’s position graph moves in a straight line from **`x = +18 m`** down to **`x = +3 m`**. What is the skater’s signed velocity during this interval?',
      mathInput: {
        prompt: 'Enter the velocity v = Δx / Δt in m/s:',
        correctAnswer: -3,
        acceptedAnswers: ['-3', '-3.0'],
        unit: 'm/s',
        hint: 'Compute rise Δx = 3 − 18 = −15 m, then divide by run Δt = 7 − 2 = 5 s.',
        explanation: 'Exact! Δx / Δt = (3 − 18) m / (7 − 2) s = −15 / 5 = −3 m/s.',
        misconceptions: [
          {
            value: '3',
            feedback: '3 m/s is the speed, but position decreased from +18 m down to +3 m—include the minus sign (−3 m/s) for negative slope!',
          },
          {
            value: '-2.14',
            feedback: 'Divide by the time CHANGE Δt = 7 − 2 = 5 s, not by final time t = 7 s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Crossing Lines on a Position–Time Graph',
      prompt: 'On a single `x(t)` graph, Cyclist A has a steep straight line and Cyclist B has a gentler straight line. At `t = 5.0 s`, their two lines intersect at `x = 40 m`.',
      quizPrompt: 'What is physically true at the exact instant `t = 5.0 s`?',
      options: [
        {
          id: 'a',
          label: 'Both cyclists momentarily have the exact same velocity',
          isCorrect: false,
          feedback: 'Velocity is SLOPE, not height! Cyclist A’s line is steeper at t = 5.0 s, so Cyclist A is moving faster as it passes B.',
        },
        {
          id: 'b',
          label: 'Cyclist A is passing Cyclist B at position x = 40 m while moving faster',
          isCorrect: true,
          feedback: 'Spot on! Sharing (t = 5 s, x = 40 m) means they are side-by-side at 40 m, while A’s steeper slope means higher velocity.',
        },
        {
          id: 'c',
          label: 'Both cyclists have come to a momentary stop',
          isCorrect: false,
          feedback: 'A stop requires a flat horizontal slope (Δx/Δt = 0); both lines tilt upward through the intersection.',
        },
        {
          id: 'd',
          label: 'Their paths crossed at a 90° street corner',
          isCorrect: false,
          feedback: 'Remember: the horizontal axis is time t, not east-west ground! Both cyclists are moving along the same 1D road.',
        },
      ],
    },
  }),

  // P1.6
  buildPhysicsCourseLesson({
    id: 'phys-c-1-6',
    courseCode: 'P1.6',
    unitId: 'phys-m1',
    title: 'Acceleration (a = Δv/Δt): Speeding Up, Braking & Sign Rules',
    subtitle: 'Why negative acceleration does NOT always mean slowing down—and how three controls in every car accelerate you.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'AP Physics 1 · 1.3 Velocity Change & Acceleration Sign Discipline',
    prerequisiteIds: ['phys-c-1-5'],
    prerequisites: ['Velocity & x(t) slope (P1.5)'],
    centralQuestion: 'When does a negative acceleration actually make an object speed UP?',
    interactionSummary: 'Test all four combinations of +/− initial velocity v₀ and +/− acceleration a on the Motion Lab to discover the universal sign rule.',
    observableOutcome: 'Compute acceleration a = Δv / Δt and determine whether an object speeds up or slows down by comparing the signs of v and a.',
    buildDiscover: {
      title: 'Test Negative Acceleration on a Leftward-Moving Cart',
      prompt:
        'In the Motion Lab, set **`Initial v₀ = −2 m/s`** (moving left) and **`Accel a = −2 m/s²`** (also left), then scrub **Probe `t`** from `0 s` to `2 s`. Watch `v` go from `−2 m/s` to `−6 m/s`: negative {{term:acceleration|acceleration}} made the cart **speed up** leftward!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'motion-graphs',
        initialV0: -2,
        initialAccel: -2,
      },
      insightCallout:
        'Drop the word "deceleration" when doing vector math! Same signs on v and a (+/+ or −/−) ALWAYS speed up; opposite signs (+/− or −/+) ALWAYS slow down.',
    },
    whyItWorks: {
      title: 'Acceleration Is the Slope of Velocity v(t)',
      prompt:
        '{{term:acceleration|Acceleration}} `a` measures how many meters-per-second your {{term:velocity|velocity}} changes **each second** (`(m/s)/s = m/s²`). Visually, `a` is the {{term:slope|slope}} of the `v(t)` graph and controls curvature of `x(t)`:',
      equation: 'a = Δv / Δt = (v_f − v_i) / Δt     (units: m/s²)',
      equationCaption: 'Same sign (v · a > 0) = speeding up; opposite sign (v · a < 0) = braking toward v = 0.',
      workedExample: {
        title: 'Braking Forward vs. Accelerating in Reverse',
        problem: 'Compare (A) a bike moving east at +12 m/s that brakes to +2 m/s in 5 s, and (B) an elevator starting at −1 m/s downward that reaches −9 m/s downward in 4 s.',
        steps: [
          {
            expression: 'Bike A: a = (+2 − 12) / 5 = −2.0 m/s²   (v > 0, a < 0 → opposite signs → slows down)',
            explanation: 'Velocity points east (+), acceleration points west (−), shaving off 2 m/s of speed every second.',
          },
          {
            expression: 'Elevator B: a = (−9 − (−1)) / 4 = −2.0 m/s²   (v < 0, a < 0 → same signs → speeds up!)',
            explanation: 'Exact same a = −2.0 m/s², yet because v is also negative, the elevator speeds up from 1 m/s to 9 m/s!',
          },
        ],
        takeaway: 'Never judge speeding up vs. slowing down from the sign of a alone—always check whether a agrees with or opposes v.',
      },
      goDeeper: {
        title: 'Curvature of x(t) & the Second Derivative d²x/dt²',
        formula: 'a(t) = dv / dt = d²x / dt²   (concave-up smile when a > 0; concave-down frown when a < 0)',
        body: 'Because velocity is the first derivative dx/dt, acceleration is the second derivative d²x/dt²—which measures the concavity (bending) of the x(t) curve! Whenever a > 0, the x(t) parabola opens upward like a smile; whenever a < 0, x(t) bends downward like a frown, regardless of whether the cart is currently climbing or descending that curve.',
        dimensionalOrEngineeringNote:
          'Smartphone MEMS accelerometers sense acceleration in g-units (1 g ≈ 9.8 m/s²); automotive crash sensors trigger airbags around 25–50 g (~250–500 m/s²).',
      },
    },
    yourTurn: {
      title: 'Calculate Signed Braking Acceleration',
      prompt: 'A sprinter moving right at **`v_i = +10 m/s`** crosses the finish tape and slows smoothly to **`v_f = +2 m/s`** over **`4.0 s`**. What is the sprinter’s signed acceleration?',
      mathInput: {
        prompt: 'Enter a = (v_f − v_i) / Δt in m/s²:',
        correctAnswer: -2,
        acceptedAnswers: ['-2', '-2.0'],
        unit: 'm/s²',
        hint: 'Subtract final minus initial: (2 − 10) m/s, then divide by 4.0 s.',
        explanation: 'Right on! (2 − 10) / 4.0 = −8 / 4.0 = −2 m/s² (pointing left against rightward velocity to brake).',
        misconceptions: [
          {
            value: '2',
            feedback: 'Watch final minus initial! Since velocity dropped from +10 to +2 m/s, Δv = −8 m/s, making a = −2 m/s².',
          },
          {
            value: '-2.5',
            feedback: 'The runner slowed to +2 m/s, not 0 m/s! Use Δv = 2 − 10 = −8 m/s divided by 4.0 s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnosing Motion from Signs Alone',
      prompt: 'At `t = 2.0 s`, a telemetry probe reports instantaneous velocity **`v = −8.0 m/s`** and instantaneous acceleration **`a = +3.0 m/s²`**.',
      quizPrompt: 'What is the probe doing at `t = 2.0 s`?',
      options: [
        {
          id: 'a',
          label: 'Moving in the positive direction and speeding up',
          isCorrect: false,
          feedback: 'Direction of motion is set strictly by velocity v = −8.0 m/s, so it is moving in the NEGATIVE direction right now.',
        },
        {
          id: 'b',
          label: 'Moving in the negative direction and speeding up',
          isCorrect: false,
          feedback: 'To speed up in the negative direction, acceleration would also have to be negative (same sign as v).',
        },
        {
          id: 'c',
          label: 'Moving in the negative direction and slowing down',
          isCorrect: true,
          feedback: 'Spot on! Negative v means moving in the − direction, while positive a opposes that motion—shrinking speed toward 0.',
        },
        {
          id: 'd',
          label: 'Instantaneously at rest and about to move right',
          isCorrect: false,
          feedback: 'It is moving at 8.0 m/s in the − direction right now; it would take another 8/3 ≈ 2.67 s of +3 m/s² to reach rest.',
        },
      ],
    },
  }),

  // P1.7
  buildPhysicsCourseLesson({
    id: 'phys-c-1-7',
    courseCode: 'P1.7',
    unitId: 'phys-m1',
    title: 'Area Under v(t) & Constant-Acceleration Kinematics',
    subtitle: 'How the green shaded rectangle + triangle under v(t) unlocks the most famous equation in mechanics without memorization.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 1.4 Kinematic Equations from Graph Geometry',
    prerequisiteIds: ['phys-c-1-6'],
    prerequisites: ['Acceleration a = Δv/Δt (P1.6)', 'Area of rectangles & triangles'],
    centralQuestion: 'Why does the geometric area trapped under a velocity–time graph equal exact displacement Δx = v₀t + ½at²?',
    interactionSummary: 'Inspect the green shaded trapezoid under v(t) in the Motion Lab and verify that rectangle (v₀t) + triangle (½at²) matches x(t) to the millimeter.',
    observableOutcome: 'Derive and apply Δx = v₀t + ½at² and v² = v₀² + 2aΔx using the signed area under v(t).',
    buildDiscover: {
      title: 'Measure the Green Area Under v(t)',
      prompt:
        'Set **`Initial v₀ = 2 m/s`**, **`Accel a = 2 m/s²`**, and **`Probe t = 4.0 s`** in the Motion Lab. Look at the shaded green region under `v(t)`: a bottom rectangle of `2 × 4 = 8 m` plus a top triangle of `½ × 4 × 8 = 16 m` totals **`24 m`**—matching `x = 24 m` at the bottom readout!',
      widget: {
        type: 'physics-motion-graph',
        mode: 'motion-graphs',
        initialV0: 2,
        initialAccel: 2,
      },
      insightCallout:
        'Why is there a ½ in ½at²? Because as velocity climbs steadily from v₀ to v₀ + at, the extra gain forms a TRIANGLE of base t and height a·t!',
    },
    whyItWorks: {
      title: 'Rectangle (Steady Coasting) + Triangle (Extra Gain)',
      prompt:
        'Multiplying height (`m/s`) by width (`s`) on a `v(t)` graph cancels seconds and leaves **meters** (`Δx`). Splitting the trapezoid under `v(t) = v₀ + at` into a rectangle plus a triangle derives the master kinematic equation visually:',
      equation: 'Δx = v₀ · t + ½ a · t²     and     v² = v₀² + 2 a Δx',
      equationCaption: 'Areas above the v = 0 axis add positive Δx; areas dipped below v = 0 subtract negative Δx.',
      workedExample: {
        title: 'Runway Takeoff Roll of a Light Aircraft',
        problem: 'A plane starts at v₀ = 10 m/s and accelerates steadily at a = +3.0 m/s² for t = 8.0 s. How far down the runway does it travel?',
        steps: [
          {
            expression: 'Rectangle (coasting at v₀): v₀ · t = (10 m/s)(8.0 s) = 80 m',
            explanation: 'Distance covered if the plane had simply held its initial 10 m/s.',
          },
          {
            expression: 'Triangle (extra gain): ½ a t² = ½ (3.0 m/s²)(8.0 s)² = 96 m  ⇒  Δx = 80 + 96 = 176 m',
            explanation: 'Adding the triangle of gained velocity gives total displacement Δx = 176 m (reaching v = 34 m/s).',
          },
        ],
        takeaway: 'When time t is unknown, eliminate t = (v − v₀)/a to get the time-free workhorse v² = v₀² + 2aΔx.',
      },
      goDeeper: {
        title: 'Definite Integrals Generalize Area to Curved v(t)',
        formula: 'Δx = ∫₀ᵗ v(τ) dτ     (Fundamental Theorem of Calculus: dx/dt = v  ⇔  Δx = ∫ v dt)',
        body: 'Rectangles and triangles require constant acceleration (straight-line v(t)). When a rocket’s acceleration varies continuously as fuel burns, university physics slices the curved v(t) graph into infinitely many thin vertical strips of width dt and sums their signed areas via the definite Riemann integral—the exact inverse operation of taking the slope!',
        dimensionalOrEngineeringNote:
          'Warning: Δx = v₀t + ½at² and v² = v₀² + 2aΔx are valid ONLY across intervals where acceleration a is constant.',
      },
    },
    yourTurn: {
      title: 'Compute Acceleration Distance from Rest',
      prompt: 'An electric go-kart starts from rest (**`v₀ = 0 m/s`**) and accelerates steadily at **`a = 4.0 m/s²`** for **`5.0 s`**. What displacement **`Δx`** does it cover?',
      mathInput: {
        prompt: 'Enter Δx in meters (m):',
        correctAnswer: 50,
        acceptedAnswers: ['50', '50.0'],
        unit: 'm',
        hint: 'Since v₀ = 0, use Δx = ½ · a · t² = 0.5 × 4.0 × 5.0².',
        explanation: 'Awesome! Δx = ½(4.0)(25) = 50 m (equivalently, average velocity 10 m/s × 5.0 s = 50 m).',
        misconceptions: [
          {
            value: '100',
            feedback: 'Don’t forget the ½ triangle factor! At t = 5 s final speed is 20 m/s, so AVERAGE speed from 0 to 20 m/s is 10 m/s: ½(4)(25) = 50 m.',
          },
          {
            value: '20',
            feedback: '20 m/s is the final VELOCITY (v = a·t = 4 × 5). Multiply average velocity (10 m/s) by 5 s—or compute ½(4)(5²)—for distance.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Signed Area When v(t) Crosses Below Zero',
      prompt: 'A drone’s `v(t)` graph lies ABOVE the time axis with area `+18 m` from `0–3 s`, then dips BELOW the time axis with area `−6 m` from `3–5 s`.',
      quizPrompt: 'Compare the drone’s net displacement `Δx` and total distance traveled over `0–5 s`:',
      options: [
        {
          id: 'a',
          label: 'Net displacement = +24 m; total distance = 24 m',
          isCorrect: false,
          feedback: 'Area below the v = 0 axis represents motion in the negative direction, so it subtracts from net displacement!',
        },
        {
          id: 'b',
          label: 'Net displacement = +12 m; total distance = 12 m',
          isCorrect: false,
          feedback: 'Net displacement is indeed +12 m, but total distance counts footsteps both ways (18 m forward + 6 m back = 24 m).',
        },
        {
          id: 'c',
          label: 'Net displacement = −12 m; total distance = 24 m',
          isCorrect: false,
          feedback: 'Since the positive forward area (+18 m) is larger than the negative return area (−6 m), net displacement is +12 m.',
        },
        {
          id: 'd',
          label: 'Net displacement = +12 m; total distance = 24 m',
          isCorrect: true,
          feedback: 'Spot on! Signed integral gives Δx = (+18) + (−6) = +12 m, while unsigned path length sums |18| + |−6| = 24 m.',
        },
      ],
    },
  }),

  // P1.8
  buildPhysicsCourseLesson({
    id: 'phys-c-1-8',
    courseCode: 'P1.8',
    unitId: 'phys-m1',
    title: 'Free Fall, Air Drag & 2D Projectile Independence',
    subtitle: 'Why Apollo 15’s hammer and feather hit Lunar dust together—and why a horizontally fired bullet drops at the exact same rate as a dropped one.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 1.5 Free Fall, Drag & 2D Vector Kinematics',
    prerequisiteIds: ['phys-c-1-6', 'phys-c-1-7'],
    prerequisites: ['Kinematic equations (P1.7)'],
    centralQuestion: 'Why do all masses fall identically in vacuum, when does air drag create terminal velocity, and how does horizontal motion pair with vertical free fall?',
    interactionSummary: 'Drop a 5 kg sphere beside a 0.2 kg ball in the Free-Fall Lab, toggling Vacuum vs. Real Air Drag to watch their trajectories match or split.',
    observableOutcome: 'Solve 1D free-fall and 2D horizontal-launch projectile problems using g = 9.8 m/s², and explain terminal velocity when drag balances weight.',
    buildDiscover: {
      title: 'Toggle Vacuum vs. Real Air Drag',
      prompt:
        'Scrub **Elapsed Time (`t`)** in the {{term:free-fall|Free-Fall}} Lab while in **Vacuum** first: the `5.0 kg` sphere and `0.2 kg` ball fall locked side-by-side! Now click **Air Drag: ON** and scrub again to see why everyday intuition gets fooled by air resistance.',
      widget: {
        type: 'physics-motion-graph',
        mode: 'free-fall',
      },
      insightCallout:
        'Even at the very peak of an upward toss where vertical velocity hits v_y = 0 for an instant, downward gravitational acceleration stays a_y = −9.8 m/s²—never zero!',
    },
    whyItWorks: {
      title: 'Universal g = 9.8 m/s² & Perpendicular Vector Independence',
      prompt:
        'Near Earth’s surface in vacuum, {{term:gravity|gravity}} accelerates every object downward at **`g ≈ 9.8 m/s²`**. Even better, Galileo discovered **2D independence**: launching a ball sideways at `v_x` gives steady horizontal coasting (`x = v_x · t`) while vertical motion undergoes pure {{term:free-fall|free fall}}:',
      equation: 'x(t) = v_x · t     and     y(t) = h − ½ g · t²     (g ≈ 9.8 m/s²)',
      equationCaption: 'Horizontal speed v_x changes WHERE a projectile lands, never HOW LONG it takes to drop height h!',
      workedExample: {
        title: 'Supply Capsule Dropped from a Moving Cliff-Top Drone',
        problem: 'A rescue drone flying horizontally at v_x = 15 m/s at height h = 19.6 m releases a medical kit. Find (a) fall time to the ground, and (b) horizontal range.',
        steps: [
          {
            expression: 'Vertical drop: 0 = 19.6 − ½(9.8)t²  ⇒  4.9 t² = 19.6  ⇒  t = √4 = 2.0 s',
            explanation: 'Vertical fall time depends ONLY on height h = 19.6 m (identical to dropping straight from rest!).',
          },
          {
            expression: 'Horizontal coast: x = v_x · t = (15 m/s)(2.0 s) = 30 m',
            explanation: 'With zero horizontal air drag, the kit coasts 15 m forward every second while falling.',
          },
        ],
        takeaway: 'Perpendicular x and y motions share only one clock variable t—foreshadowing how super-fast sideways launches become orbits in Module 2!',
      },
      goDeeper: {
        title: 'General 2D Launch Angles & Quadratic Air Drag Terminal Speed',
        formula: 'v_0x = v₀ cos θ ,  v_0y = v₀ sin θ   |   Terminal speed: ½ ρ_air C_d A v_t² = m g',
        body: 'Launching at angle θ above horizontal splits initial velocity into independent components v_0x = v₀ cos θ and v_0y = v₀ sin θ, tracing a symmetric parabola whose range R = (v₀² sin 2θ)/g peaks at 45° in vacuum. In real air, upward drag ½ρC_dAv² grows with speed squared until it balances downward weight mg, locking skydivers into constant terminal speed (~55 m/s belly-to-Earth).',
        dimensionalOrEngineeringNote:
          'Vacuum projectile parabolas hold well for dense, slow objects (steel shotput); baseballs and badminton shuttlecocks lose 30–75% of vacuum range to aerodynamic drag.',
      },
    },
    yourTurn: {
      title: 'Horizontal Table-Roll Projectile Range',
      prompt: 'A steel marble rolls horizontally off a **`4.9 m`** high balcony at **`v_x = 6.0 m/s`** (use **`g = 9.8 m/s²`**, ignore air drag). How far horizontally from the balcony base does it land?',
      mathInput: {
        prompt: 'Enter horizontal landing distance x in meters (m):',
        correctAnswer: 6,
        acceptedAnswers: ['6', '6.0'],
        unit: 'm',
        hint: 'First find fall time from 4.9 = ½(9.8)t² → t = 1.0 s, then multiply x = v_x · t.',
        explanation: 'Bullseye! Dropping 4.9 m takes t = √(2 × 4.9 / 9.8) = 1.0 s, and coasting at 6.0 m/s for 1.0 s lands at x = 6.0 m.',
        misconceptions: [
          {
            value: '1',
            feedback: '1.0 s is the fall TIME! Multiply horizontal speed v_x = 6.0 m/s by t = 1.0 s to get horizontal landing distance.',
          },
          {
            value: '29.4',
            feedback: 'Don’t multiply height 4.9 m × speed 6.0 m/s! Solve 4.9 = 4.9 t² for time t = 1.0 s first, then x = 6.0 × 1.0 = 6.0 m.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Acceleration at the Exact Peak of a Vertical Toss',
      prompt: 'You toss a baseball straight upward at `+19.6 m/s`. At `t = 2.0 s`, it reaches its highest point where vertical velocity is momentarily `v_y = 0 m/s`.',
      quizPrompt: 'What is the baseball’s acceleration at that exact peak instant (`t = 2.0 s`)?',
      options: [
        {
          id: 'a',
          label: '9.8 m/s² downward (−9.8 m/s²)',
          isCorrect: true,
          feedback: 'Yes! Earth’s gravity never switches off at the peak—if a were zero when v = 0, the baseball would hover frozen in mid-air forever!',
        },
        {
          id: 'b',
          label: '0 m/s² because the ball has momentarily stopped moving',
          isCorrect: false,
          feedback: 'Classic intuition trap! Velocity is zero for an instant, but velocity is CHANGING from upward (+) to downward (−) at −9.8 m/s².',
        },
        {
          id: 'c',
          label: '9.8 m/s² upward (+9.8 m/s²)',
          isCorrect: false,
          feedback: 'Once the ball leaves your hand, nothing pushes it upward—only downward gravity acts throughout the entire flight.',
        },
        {
          id: 'd',
          label: 'It flips suddenly from −9.8 m/s² to +9.8 m/s² after the peak',
          isCorrect: false,
          feedback: 'With upward defined as +, downward gravity stays a constant −9.8 m/s² on the way up, at the peak, AND on the way down.',
        },
      ],
    },
  }),
];
