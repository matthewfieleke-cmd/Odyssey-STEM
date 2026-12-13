import { LessonNarrativeRegistry } from './types';

export const PHYSICS_LESSON_STORIES: LessonNarrativeRegistry = {
  'physics-orbit': {
    storyTitle: 'Isaac Newton’s Cannonball on a Very Tall Mountain',
    storyHook:
      'Picture standing atop a mountain taller than Earth’s atmosphere and firing a cannonball horizontally. Drop a weak charge and it arcs into the sea; pack more gunpowder and it lands halfway around the globe. Fire at just the right blistering speed and something magical happens: the ball falls continuously toward Earth, yet the curved planet drops away beneath it at the exact same rate!',
    contextWhyItMatters:
      'Every GPS satellite guiding your phone, weather satellite tracking hurricanes, and moon circling a planet stays aloft by this exact balance—zero engines required once in orbit.',
    basicsPlainLanguage:
      'Astronauts floating inside the International Space Station are not "beyond Earth’s gravity"—gravity up there is still nearly ninety percent as strong as under your shoes! Orbit is simply sideways speed fast enough that constant downward falling bends into a closed circle or ellipse around the world instead of hitting the ground.',
    foundationalPrinciples: [
      {
        title: 'Orbit Is Continuous Free Fall',
        explanation:
          'Gravity never switches off in space; sideways tangential velocity keeps the falling path missing Earth’s curved surface.',
      },
      {
        title: 'Centripetal Gravity Balance',
        explanation:
          'Circular orbit occurs where gravitational pull GMm/r² supplies the exact inward centripetal force mv²/r, setting v_orbit = √(GM / r).',
      },
      {
        title: 'Altitude Governs Orbital Speed',
        explanation:
          'Higher orbits feel weaker gravity and travel slower with longer periods, whereas firing faster than escape speed √2 · v_orbit opens an unbound path.',
      },
    ],
    storyResolution:
      'Satellites never float because gravity disappeared—they stay up because they race sideways at eight kilometers per second, forever falling *around* the horizon.',
  },
  'exp-physics-mars-lander': {
    storyTitle: 'Seven Minutes of Terror Above Jezero Crater',
    storyHook:
      'When a robotic rover plunges into the thin pink sky of Mars at 20,000 kilometers per hour, radio signals take over ten minutes to reach Earth—meaning mission control cannot touch a joystick! The lander must fire its thrusters autonomously so downward speed kisses zero right as its wheels touch red dust before the fuel tank runs dry.',
    contextWhyItMatters:
      'Rocket descent unites gravity, thrust, net force, acceleration, and fuel budgeting in one high-stakes physical puzzle.',
    basicsPlainLanguage:
      'Hovering or slowing down requires upward engine thrust stronger than Mars’s downward pull of gravity—not merely equal to it! Equal upward thrust only holds your current falling speed steady; you need *extra* upward force to brake downward motion before altitude runs out.',
    foundationalPrinciples: [
      {
        title: 'Braking Demands Upward Net Force',
        explanation:
          'To slow a downward velocity, upward thrust T must *exceed* weight mg so net acceleration a = (T − mg)/m points upward.',
      },
      {
        title: 'Velocity vs. Acceleration Distinction',
        explanation:
          'Cutting thrust so net force equals zero stops *acceleration*, leaving the lander plunging at whatever speed it already had.',
      },
      {
        title: 'Stopping Distance Scales With v²',
        explanation:
          'Waiting too late doubles entry speed into four times the kinetic energy (½mv²) that limited thruster force must scrub away before ground contact.',
      },
    ],
    storyResolution:
      'Soft-landing on Mars proves why physicists track net force and velocity separately: braking a fall takes thrust stronger than weight timed before v² runs out of sky.',
  },
  'phys-c-1-1': {
    storyTitle: 'The $327 Million Spacecraft Lost Over Pounds vs. Newtons',
    storyHook:
      'In September 1999, NASA’s Mars Climate Orbiter approached the Red Planet after a nine-month voyage—and vanished permanently into the upper atmosphere. The culprit wasn’t a broken rocket engine: one software team output thruster impulse in pound-seconds while navigation read those numbers as newton-seconds!',
    contextWhyItMatters:
      'Units and order-of-magnitude Fermi estimates act as a physicist’s built-in radar against impossible formulas and costly blind spots.',
    basicsPlainLanguage:
      'A bare number like "60" means nothing until you attach its physical unit—60 miles per hour, 60 meters per second, or 60 seconds! Treating units like algebraic symbols that multiply and cancel guarantees both sides of an equation speak the same physical language, while powers-of-ten estimates test whether an answer makes common sense.',
    foundationalPrinciples: [
      {
        title: 'Dimensional Homogeneity Law',
        explanation:
          'Valid physical equations can only add, subtract, or equate terms sharing identical base dimensions (length, mass, time).',
      },
      {
        title: 'Unit-Factor Conversion Chains',
        explanation:
          'Multiplying by fractions equal to 1 (such as 1000 m / 1 km) cancels unwanted units cleanly without altering physical magnitude.',
      },
      {
        title: 'Fermi Order-of-Magnitude Sanity',
        explanation:
          'Bounding unknowns within sensible powers of ten catches misplaced decimals and inverted formulas before trusting a calculator.',
      },
    ],
    storyResolution:
      'Carrying units faithfully alongside every number would have flagged the Mars thruster mismatch on day one—turning bookkeeping into mission insurance.',
  },
  'phys-c-1-2': {
    storyTitle: 'Two Stopwatches and a Claimed World Record',
    storyHook:
      'Suppose a friend times your 100-meter dash on a phone thumb-button and announces: "9.578321 seconds—new world record!" Should Olympic officials engrave the medal? Of course not: human thumb reflexes jitter by nearly two-tenths of a second, making those last five decimal places pure fiction.',
    contextWhyItMatters:
      'Every laboratory experiment, clinical trial, and engineering tolerance relies on distinguishing random scatter, systematic bias, and honest uncertainty.',
    basicsPlainLanguage:
      'No physical measurement is infinitely exact. *Precision* describes how tightly repeated readings cluster together; *accuracy* describes how close they land to the true value. Honest science always reports both the best estimate and the ± uncertainty window where reality plausibly sits.',
    foundationalPrinciples: [
      {
        title: 'Random Jitter vs. Systematic Offset',
        explanation:
          'Averaging repeated trials shrinks random scatter (by ~1/√N), whereas a stretched tape measure or unzeroed scale shifts every reading systematically.',
      },
      {
        title: 'Honest Uncertainty Intervals',
        explanation:
          'Two measurements agree scientifically when their x ± Δx uncertainty bars overlap reasonably, even if their central digits differ slightly.',
      },
      {
        title: 'Significant Digits Mirror Instrument Resolution',
        explanation:
          'Report only digits justified by instrument resolution and experimental spread, never raw ten-digit calculator output.',
      },
    ],
    storyResolution:
      'Writing ± uncertainty beside a measurement isn’t admitting weakness—it is the hallmark of honest science that separates real discoveries from thumb jitter.',
  },
  'phys-c-1-3': {
    storyTitle: 'Tossing an Apple Inside a Smooth Bullet Train',
    storyHook:
      'Sit inside a windowless bullet train cruising smoothly at 300 km/h and toss an apple straight up from your palm. Does it slam into the back wall at 300 km/h? No—it drops calmly right back into your open hand, while someone standing on the station platform watches that exact same apple trace a forty-meter forward arc!',
    contextWhyItMatters:
      'Reference frames anchor marine navigation, air-traffic wind correction, collision analysis, and Einstein’s relativity.',
    basicsPlainLanguage:
      'Motion is never measured against "empty space"—you must always pick a reference frame (the train floor, the station platform, or the stars) and declare it at rest. Observers cruising smoothly relative to one another measure different velocities for the apple, yet both measure the *exact same* downward acceleration.',
    foundationalPrinciples: [
      {
        title: 'Velocity Requires an Explicit Observer',
        explanation:
          'Stating a velocity v_AC means velocity of object A *relative to* frame C; switching frames shifts velocity cleanly via v_AC = v_AB + v_BC.',
      },
      {
        title: 'Opposite Sign on Frame Reversal',
        explanation:
          'If the train moves +80 m/s east relative to the ground, the ground moves −80 m/s west relative to the train (v_BA = −v_AB).',
      },
      {
        title: 'Galilean Invariance of Acceleration',
        explanation:
          'All non-accelerating (inertial) frames measure identical accelerations and obey identical laws of mechanics.',
      },
    ],
    storyResolution:
      'Neither passenger nor platform bystander owns the "one true path" of the apple—once you name your reference frame, relative velocity translates cleanly between both.',
  },
  'phys-c-1-4': {
    storyTitle: 'Fourteen Laps Around the Track and Zero Meters From Start',
    storyHook:
      'An Olympic runner sprints a grueling 400-meter oval lap and collapses right across the starting chalk line. Her smartwatch pedometer celebrates 400 meters of effort, yet a physicist smiling beside the track notes her net change in position is *zero* meters!',
    contextWhyItMatters:
      'Confusing total path length with signed net displacement scrambles navigation vectors, work calculations, and wave oscillations.',
    basicsPlainLanguage:
      'Distance is your car’s odometer: it counts every step you took regardless of turns and never decreases. Displacement asks a simpler crow-flies question with a direction sign attached: *where did you finish minus where did you start?* Double back to home plate and distance grows while displacement cancels cleanly back to zero.',
    foundationalPrinciples: [
      {
        title: 'Odometer Distance vs. Arrow Displacement',
        explanation:
          'Total path length d ≥ 0 accumulates every segment walked, whereas signed displacement Δx = x_final − x_initial depends solely on endpoints.',
      },
      {
        title: 'Sign Encodes Physical Direction',
        explanation:
          'On a 1D coordinate axis, Δx = −12 m means 12 meters in the negative axis direction, never "less than zero space."',
      },
      {
        title: 'Triangle Bound |Δx| ≤ Distance',
        explanation:
          'Magnitude of net displacement equals total distance *only* for straight-line motion that never reverses direction.',
      },
    ],
    storyResolution:
      'Your tired legs feel total distance while your map pin tracks signed displacement—keeping both distinct makes motion bookkeeping unambiguous.',
  },
  'phys-c-1-5': {
    storyTitle: 'Reading a Whole Footrace From One Tilted Line',
    storyHook:
      'Hand a coach a single position-versus-time chart of two sprinters and, without watching video, she tells you instantly who jumped early, who ran faster at the halfway mark, where one runner froze in place, and who walked backward after the tape.',
    contextWhyItMatters:
      'Connecting graph slopes to physical rates of change prepares you for calculus, kinematics, and sensor data analysis.',
    basicsPlainLanguage:
      'Plot position vertically against time horizontally and the steepness (slope) of the curve tells your velocity at a glance! A steep upward climb means fast forward motion, a flat horizontal plateau means standing completely still, and a downward slant means moving backward toward or past start.',
    foundationalPrinciples: [
      {
        title: 'Velocity Equals x–t Slope',
        explanation:
          'Average velocity v_avg = Δx / Δt is the chord slope between two times, and instantaneous velocity is the local tangent slope.',
      },
      {
        title: 'Flat Means Stopped, Crossing Means Passing',
        explanation:
          'Where two x(t) curves intersect, two objects share the *same place* at that instant—not necessarily the same speed!',
      },
      {
        title: 'Average Speed vs. Average Velocity',
        explanation:
          'Round-trip average speed (total distance / Δt) stays positive even when round-trip average velocity (Δx / Δt) equals zero.',
      },
    ],
    storyResolution:
      'Once your eyes read steepness as speed and tilt direction as heading, a quiet position graph replays the entire race like a movie.',
  },
  'phys-c-1-6': {
    storyTitle: 'Why You Feel the Elevator Start and Stop, Never the Middle',
    storyHook:
      'Close your eyes inside a smooth skyscraper express elevator. You feel heaviness in your knees for two seconds at the lobby, then thirty floors of eerie calm where you could swear the cab stopped moving, then lightness in your stomach near the observation deck.',
    contextWhyItMatters:
      'Acceleration—not velocity—is what seatbelts restrain, accelerometers measure, and forces directly cause.',
    basicsPlainLanguage:
      'Cruising fast feels identical to standing still; your inner ear only notices when velocity *changes*! Acceleration measures how quickly velocity speeds up, slows down, or bends around a curve each second—and on a velocity-versus-time graph, acceleration is simply the slope.',
    foundationalPrinciples: [
      {
        title: 'Rate of Change of Velocity Vector',
        explanation:
          'Acceleration a = Δv / Δt triggers whenever speed changes *or* direction turns—so a car rounding a corner at steady 50 km/h is accelerating!',
      },
      {
        title: 'Slope of v(t), Curvature of x(t)',
        explanation:
          'Constant non-zero acceleration appears as a straight tilted line on v(t) and a smooth parabola curving upward or downward on x(t).',
      },
      {
        title: 'Zero Velocity Does Not Imply Zero Acceleration',
        explanation:
          'At the exact peak of a straight-up ball toss, instantaneous velocity hits v = 0 while downward gravity acceleration remains a full 9.8 m/s²!',
      },
    ],
    storyResolution:
      'That calm middle stretch of the skyscraper ride was fastest speed with zero acceleration—proving your body senses Δv/Δt, never v itself.',
  },
  'phys-c-1-7': {
    storyTitle: 'Measuring Distance Covered When the Odometer Breaks',
    storyHook:
      'Suppose an antique rally car loses its odometer cable, so the co-driver jots down speedometer readings every ten seconds on graph paper. At the finish checkpoint, can they figure out how far the car traveled? Yes—just color in the paper underneath the velocity curve!',
    contextWhyItMatters:
      'Signed area under a rate curve is the physical heart of integration across physics, engineering, and economics.',
    basicsPlainLanguage:
      'At constant speed, distance is height (speed) times width (time)—literally the area of a rectangle on a v-versus-t chart! Even when speed ramps up or slows down in triangles and curves, slicing time into thin strips shows that total signed area tucked between v(t) and zero equals exact net displacement Δx.',
    foundationalPrinciples: [
      {
        title: 'Signed Area Equals Displacement',
        explanation:
          'On a v–t graph, area above the time axis adds forward Δx while area below v = 0 subtracts backward motion.',
      },
      {
        title: 'Constant-Acceleration Kinematics From Geometry',
        explanation:
          'Splitting a trapezoidal v–t graph into rectangle v₀t plus triangle ½(at)(t) derives Δx = v₀t + ½at² visually without memorization.',
      },
      {
        title: 'Slope Down, Area Up Ladder',
        explanation:
          'Taking slopes steps from x(t) → v(t) → a(t); accumulating signed areas steps cleanly back up a(t) → Δv → Δx.',
      },
    ],
    storyResolution:
      'Kinematics formulas aren’t arbitrary algebra to memorize—they are just rectangles and triangles shaded underneath a velocity graph.',
  },
  'phys-c-1-8': {
    storyTitle: 'A Hammer and a Feather on the Moon—and a Sideways Bullet',
    storyHook:
      'In 1971, Apollo 15 Commander David Scott opened both gloves on the airless Moon—and a falcon feather struck lunar dust at the exact same instant as a heavy geological hammer! Even wilder: fire a ball horizontally across a gym while dropping a second ball straight down from the same height, and both hit the floor with a single simultaneous *clack*!',
    contextWhyItMatters:
      'Separating free fall, air drag, and independent horizontal/vertical motion unlocks sports arcs, skydiving, and ballistic trajectories.',
    basicsPlainLanguage:
      'In vacuum, gravity accelerates every mass downward at g ≈ 9.8 m/s² because heavier pull mg divides by proportionally heavier inertia m. Better still, sideways motion and vertical falling ignore each other completely: horizontal speed stays steady while gravity bends vertical motion into a parabola!',
    foundationalPrinciples: [
      {
        title: 'Mass-Independent Free Fall (a_y = −g)',
        explanation:
          'Gravitational force mg grows with mass while inertia m resists equally, canceling m cleanly in vacuum.',
      },
      {
        title: 'Orthogonal 2D Projectile Independence',
        explanation:
          'Horizontal coasting (x = v_x t) and vertical free fall (Δy = v_y0 t − ½gt²) evolve simultaneously without interfering.',
      },
      {
        title: 'Air Drag Creates Terminal Velocity',
        explanation:
          'In atmosphere, upward drag grows with speed until F_drag balances mg, settling skydivers at steady terminal speed.',
      },
    ],
    storyResolution:
      'Strip away air drag and both Galileo’s Moon drop and 2D parabolic arcs follow one universal downward beat of 9.8 m/s².',
  },
  'phys-c-2-1': {
    storyTitle: 'Why Unbelted Coffee Slides Forward When You Brake',
    storyHook:
      'Set a travel mug on a flat dashboard, tap the brakes for a squirrel, and watch the mug lunge toward the windshield. People casually say "a force threw the coffee forward"—yet nothing touched the mug from behind! For two thousand years after Aristotle, almost everyone misread that exact clue.',
    contextWhyItMatters:
      'Newton’s First Law overturns our everyday friction bias, revealing motion at constant velocity as just as natural and force-free as rest.',
    basicsPlainLanguage:
      'On Earth, sliding hockey pucks eventually stop only because rough surfaces rub backward against them. Smooth ice glides ten times farther; deep space glides forever! Objects need *zero* forward push to keep cruising straight at steady speed—forces are only needed to *change* velocity.',
    foundationalPrinciples: [
      {
        title: 'Zero Net Force Means Constant Velocity',
        explanation:
          'ΣF = 0 holds equally true for a book resting still on a desk (v = 0) and a Voyager probe coasting at 17 km/s between stars.',
      },
      {
        title: 'Mass Quantifies Inertia',
        explanation:
          'Mass (in kilograms) measures how stubbornly an object resists changes to its velocity—whether on Earth or weightless in orbit.',
      },
      {
        title: 'Friction Hid the Natural Coasting State',
        explanation:
          'Pushing a grocery cart at steady speed doesn’t require force "to move"—your push merely cancels floor friction so ΣF = 0.',
      },
    ],
    storyResolution:
      'Nothing threw the coffee forward: the car braked backward underneath it while the mug calmly kept doing what moving objects naturally do—coasting straight ahead.',
  },
  'phys-c-2-2': {
    storyTitle: 'One Tugboat, Two Hulls, and Drawing Only Real Forces',
    storyHook:
      'Ask ten students to draw the forces on a soccer ball flying mid-air long after the kick, and eight draw a phantom forward "Force of the Kick." Meanwhile, watch one harbor tugboat throttle full ahead against a light skiff versus a 5,000-ton gravel barge: same engine push, wildly different pickup!',
    contextWhyItMatters:
      'Free-Body Diagrams paired with Newton’s Second Law (a = ΣF / m) form the master predictive engine of classical mechanics.',
    basicsPlainLanguage:
      'Isolate one object as a dot and draw *only* real pushes or pulls acting on it right now (gravity plus live contacts—never past kicks or velocity!). Sum those arrows into net force ΣF, divide by mass m, and out pops exact instantaneous acceleration!',
    foundationalPrinciples: [
      {
        title: 'Every Force Requires a Live Physical Agent',
        explanation:
          'Include only real interactions acting on the chosen body right now (gravity, normal, tension, friction, thrust)—never velocity.',
      },
      {
        title: 'Net Force Divided by Mass Sets Acceleration',
        explanation:
          'Vector acceleration obeys a = ΣF / m (1 N = 1 kg·m/s²): doubling net force doubles a, while doubling mass halves a.',
      },
      {
        title: 'Independent Horizontal & Vertical Sums',
        explanation:
          'Splitting into a_x = ΣF_x / m and a_y = ΣF_y / m lets vertical balance (a_y = 0) solve normal support while horizontal motion accelerates.',
      },
    ],
    storyResolution:
      'Erase phantom arrows, sum the real forces on one isolated body, divide by m, and Newton’s Second Law predicts motion every time.',
  },
  'phys-c-2-4': {
    storyTitle: 'Sliding Right Across Ice While Wind Pushes Left',
    storyHook:
      'A curling stone glides smoothly *rightward* down an Olympic ice sheet while sweepers brush furiously against ice friction pulling *leftward*. Which way is the net force pointing while the stone is still moving right? Left!',
    contextWhyItMatters:
      'Breaking the false instinct that "motion must point along force" unlocks braking, projectiles, pendulums, and orbits.',
    basicsPlainLanguage:
      'Velocity tells you which way you are currently traveling; net force tells you which way velocity is *being nudged*! Nudge forward with velocity and you speed up; nudge backward against velocity and you keep moving forward while slowing down; nudge sideways perpendicular to velocity and you curve without changing speed.',
    foundationalPrinciples: [
      {
        title: 'Parallel Net Force Speeds Up',
        explanation:
          'When ΣF points along current velocity v, speed increases steadily.',
      },
      {
        title: 'Opposite Net Force Brakes Forward Motion',
        explanation:
          'When ΣF points opposite v (like leftward friction on a rightward stone), the object continues moving forward while slowing down.',
      },
      {
        title: 'Perpendicular Net Force Steers Without Speeding',
        explanation:
          'A force strictly 90° to v bends trajectory direction while leaving instantaneous speed unchanged.',
      },
    ],
    storyResolution:
      'Moving right while accelerating left isn’t a riddle—it happens every single time anything in the universe slows to a gentle stop.',
  },
  'phys-c-2-5': {
    storyTitle: 'When a Mosquito Hits a Freight Train Windshield',
    storyHook:
      'Here is a question that stumps quiz nights everywhere: a tiny 2-milligram mosquito collides head-on with a 4,000-ton freight locomotive. Which feels the *larger* impact force during the collision—the mosquito or the train? Neither! They feel the exact same force down to the last micronewton.',
    contextWhyItMatters:
      'Newton’s Third Law explains walking, swimming, jet propulsion, and why internal pushes can never lift you by your own bootstraps.',
    basicsPlainLanguage:
      'Nature never allows a one-sided push: every force is two halves of a single handshake between object A and object B. Your palm cannot push a wall at 50 newtons without the wall simultaneously pushing your palm backward at 50 newtons. Why did the mosquito splat while the train barely flinched? Same force divided by wildly different masses!',
    foundationalPrinciples: [
      {
        title: 'Equal Magnitude, Opposite Direction Always',
        explanation:
          'Interaction pair F_A on B = −F_B on A holds identically at every instant—even during violent, unequal-mass collisions.',
      },
      {
        title: 'Action-Reaction Pairs Never Cancel on One Body',
        explanation:
          'Because F_A on B acts on B while F_B on A acts on A, they live on *two separate* free-body diagrams and never cancel each other!',
      },
      {
        title: 'Different Masses Create Different Accelerations',
        explanation:
          'Equal force F produces gigantic acceleration F / m_mosquito on tiny mass and imperceptible F / M_train on huge mass.',
      },
    ],
    storyResolution:
      'Forces come strictly in matched handshakes on opposite partners; dramatic differences in motion come from dividing that shared handshake by each partner’s mass.',
  },
  'phys-c-2-6': {
    storyTitle: 'Why a Bathroom Scale Lies Inside a Plunging Elevator',
    storyHook:
      'Stand on a spring bathroom scale inside an elevator: your body still contains every single atom of your 70-kilogram mass, yet as the elevator cables accelerate upward the dial jumps to "85 kg," and in an amusement-park free-fall drop tower the dial drops all the way to *zero*!',
    contextWhyItMatters:
      'Separating invariant mass, gravitational pull mg, and contact normal force N prevents misapplying N = mg on ramps, loops, and elevators.',
    basicsPlainLanguage:
      'A bathroom scale has no magical gravity sensor—it only measures how hard your shoes squeeze its top plate (normal force N)! On flat still ground, N happens to match mg. Accelerate upward, tilt onto a ski slope, or press down on a table, and normal force adjusts instantaneously to whatever squeeze prevents solid surfaces from passing through each other.',
    foundationalPrinciples: [
      {
        title: 'Mass Stays Invariant; Weight Is Gravitational Pull',
        explanation:
          'Mass m (kg) stays 70 kg on Earth, Moon, and orbit; true gravitational weight W = mg (newtons) depends on local g.',
      },
      {
        title: 'Normal Force Adapts to Constraint, Not Dogma',
        explanation:
          'N equals mg *only* in unaccelerated horizontal equilibrium with no extra vertical pushes; on tilt θ, N = mg cos θ, and in vertical acceleration N = m(g + a_y).',
      },
      {
        title: 'Apparent Weight Is Contact Normal Force',
        explanation:
          'Feeling "weightless" in free fall means N = 0 (floor falls with you), even while gravity mg pulls full strength.',
      },
    ],
    storyResolution:
      'Never stamp "N = mg" by reflex—solve perpendicular force balance and watch scales, ski slopes, and loop-the-loops click together cleanly.',
  },
  'phys-c-2-7': {
    storyTitle: 'Why Anti-Lock Brakes Stop Shorter Than Locked Skidding Tires',
    storyHook:
      'Slam old non-ABS brakes on wet asphalt so all four wheels lock up and screech in a skid, and you slide frighteningly far into the intersection. Modern ABS pulses the brakes rapidly to keep tires *rolling without slipping*—and stops meters shorter!',
    contextWhyItMatters:
      'Static versus kinetic friction governs vehicle safety, bolted bridges, walking traction, and conveyor machinery.',
    basicsPlainLanguage:
      'Microscopically, even polished surfaces look like jagged mountain ranges. When two surfaces rest together without sliding (static friction), microscopic peaks settle into valleys and push back precisely hard enough to match your sideways tug—up to a ceiling μ_s·N. Once they break loose and skid across the tops (kinetic friction), grip drops lower to μ_k·N!',
    foundationalPrinciples: [
      {
        title: 'Static Friction Matches Demand Up to μ_s N',
        explanation:
          'Static grip adjusts smartly (0 ≤ f_s ≤ μ_s N): push a heavy sofa gently with 40 N and static friction pushes back 40 N, *not* full μ_s N!',
      },
      {
        title: 'Breakaway Drops to Lower Kinetic Friction',
        explanation:
          'Once sliding starts, kinetic friction f_k = μ_k N acts opposite relative slip with μ_k typically smaller than μ_s.',
      },
      {
        title: 'Rolling Traction Uses Static Grip!',
        explanation:
          'Because the bottom patch of a rolling tire or walking shoe plants momentarily without skidding against pavement, static friction drives cars forward and brakes them shortest.',
      },
    ],
    storyResolution:
      'ABS wins emergency stops because rolling tires harness taller static peaks (μ_s N) instead of surrendering to weaker skidding grip (μ_k N).',
  },
  'phys-c-3-1': {
    storyTitle: 'Drawing the Fence Around Your Bank Account',
    storyHook:
      'Hand twenty dollars from your left pocket into your right pocket: did your personal net worth change? Zero! Hand that same twenty dollars across a counter to a baker: now money crossed your boundary. Energy accounting in physics works by drawing that exact dotted fence first.',
    contextWhyItMatters:
      'Choosing a clear system boundary eliminates double-counting gravity as both "external work" and "potential energy" at the same time.',
    basicsPlainLanguage:
      'Before writing a single energy equation, draw an imaginary fence around your chosen system. Put *just the ball* inside the fence, and Earth’s gravity reaches across the fence to do external work. Put *both the ball and Earth* inside the fence together, and gravity becomes internal potential energy swapped cleanly back and forth with speed!',
    foundationalPrinciples: [
      {
        title: 'Explicit Boundary Prevents Double-Counting',
        explanation:
          'Gravity counts *either* as external work crossing a ball-only boundary *or* as ΔU_g inside a ball+Earth system—never both at once!',
      },
      {
        title: 'Isolated Systems Conserve Total Energy',
        explanation:
          'When zero work or heat crosses the boundary, ΔE_system = ΔK + ΔU + ΔE_thermal = 0.',
      },
      {
        title: 'Friction Warms Shared Surfaces Into E_thermal',
        explanation:
          'Including both sliding block and rough floor inside your system turns kinetic energy loss cleanly into measurable internal thermal energy (+f_k · d).',
      },
    ],
    storyResolution:
      'Draw the dotted system boundary first and energy never vanishes or gets counted twice—every joule either stays inside or steps openly across the fence.',
  },
  'phys-c-3-2': {
    storyTitle: 'Holding Heavy Groceries Still Till Your Arms Burn—For Zero Work!',
    storyHook:
      'Stand frozen at a crosswalk holding two heavy watermelon bags at waist height for five minutes. Your biceps tremble and sweat beads on your forehead, yet a physicist walking past announces cheerfully: "Zero mechanical work done on the melons!" Why?',
    contextWhyItMatters:
      'Mechanical work defines exact energy transfer by forces along motion paths, powering engines, pulleys, and brakes.',
    basicsPlainLanguage:
      'Your muscles burn chemical ATP twitching microscopic fibers internally, *not* transferring energy into the motionless melons—a wooden table could hold those bags all afternoon without eating lunch! Mechanical work happens only when a force pushes *along* (or against) actual displacement: lift upward while moving up adds joules (+Fd), lower gently subtracts joules (−Fd), and carry horizontally perpendicular to upward grip transfers zero.',
    foundationalPrinciples: [
      {
        title: 'Displacement Along the Force Required',
        explanation:
          'Work W = F · d cos θ transfers energy only via the force component parallel to displacement; θ = 90° (like normal force or circular tension) does zero work!',
      },
      {
        title: 'Positive Work Adds, Negative Work Brakes',
        explanation:
          'Forces aligned with motion (cos θ > 0) pump energy in; opposing forces like braking friction (θ = 180°, cos θ = −1) drain energy out.',
      },
      {
        title: 'Area Under F_x(x) Handles Variable Springs',
        explanation:
          'When force varies with position, signed area under the force-versus-position curve gives exact mechanical work.',
      },
    ],
    storyResolution:
      'Separating internal muscle fatigue from mechanical energy transfer W = Fd cos θ clarifies instantaneously which forces speed objects up and which merely steer.',
  },
  'phys-c-3-3': {
    storyTitle: 'Why Driving Twice as Fast Takes Four Times the Runway to Stop',
    storyHook:
      'On a driver-safety track, orange cones mark where a sedan stops from 30 mph: just 14 meters! Then the instructor asks students to stand where they think the exact same car with the exact same brakes will stop from 60 mph. Almost everyone stands around 28 meters—and watches the car barrel straight past their cones to 56 meters!',
    contextWhyItMatters:
      'The v² scaling of kinetic energy governs highway stopping distances, wind-turbine power, meteor craters, and crash engineering.',
    basicsPlainLanguage:
      'Work-energy physics reveals a startling nonlinearity: doubling speed doesn’t double energy of motion—it *quadruples* it (K = ½mv²)! Why? Because while constant brakes slow you from 60 down to 0, you take twice as much *time* traveling at twice the *average speed*, covering 2 × 2 = 4 times the braking distance.',
    foundationalPrinciples: [
      {
        title: 'Work-Energy Theorem ΔK = W_net',
        explanation:
          'Net mechanical work done by all forces on a rigid particle equals its exact change in kinetic energy ½mv_f² − ½mv_i².',
      },
      {
        title: 'Quadratic Speed Penalty',
        explanation:
          'With maximum braking friction f_max fixed, stopping distance d_stop = mv² / (2f_max) grows strictly with the *square* of initial speed.',
      },
      {
        title: 'Scalar Simplicity Ignores Direction',
        explanation:
          'Kinetic energy K ≥ 0 is a pure scalar measured in joules—moving north or east at 20 m/s carries identical ½mv².',
      },
    ],
    storyResolution:
      'Thirty to sixty miles per hour sounds like doubling, yet nature’s ½mv² ledger demands four times the braking distance to scrub that energy away.',
  },
  'phys-c-3-4': {
    storyTitle: 'Every Loop and Twist of a Roller Coaster Solved in One Line',
    storyHook:
      'Look at a steel roller coaster snaking down drops, banking sideways, and climbing camelback hills. Solving speed at the bottom using Newton’s F = ma along every changing curve angle would take pages of calculus—yet conservation of energy answers it on the back of a napkin in five seconds!',
    contextWhyItMatters:
      'Potential-to-kinetic conservation bypasses messy intermediate path geometry in hydro dams, pendulums, pole vaults, and orbits.',
    basicsPlainLanguage:
      'Winching the coaster car up the first lift hill stores gravitational potential energy U_g = mgh like winding a spring. Once over the crest on smooth low-friction rails, total mechanical energy K + U_g stays locked constant: every meter dropped trades height joules straight into ½mv² speed joules—regardless of how steep or curvy the ramp took to get there!',
    foundationalPrinciples: [
      {
        title: 'Path-Independent Height Trade-Off',
        explanation:
          'Without friction losses, ½mv₁² + mgh₁ = ½mv₂² + mgh₂ yields v = √(v₀² + 2gΔh), independent of ramp slope or curves.',
      },
      {
        title: 'Only Height Differences Δh Matter',
        explanation:
          'Just like ground in circuits, you can place h = 0 at ground, rail bottom, or hilltop—physical ΔU_g = mgΔh never changes.',
      },
      {
        title: 'Thermal Loss Accounts for Real Drag',
        explanation:
          'When rail friction and wind drag act over path length L, K_i + U_i = K_f + U_f + E_thermal explains why every following coaster hill must sit slightly shorter than the first.',
      },
    ],
    storyResolution:
      'Roller coasters never climb higher than their first lift hill unless boosted—watching U_g and K trade bars makes every drop transparent.',
  },
  'phys-c-3-5': {
    storyTitle: 'Walking vs. Sprinting Up the Exact Same Stadium Stairs',
    storyHook:
      'You and an Olympic rower carrying identical backpacks both climb from row 1 to row 60 of a stadium. You stroll up in four minutes; she sprints up in twenty-four seconds. At the top railing, who gained more gravitational potential energy? Identical! So why is she gasping ten times harder?',
    contextWhyItMatters:
      'Power—not total energy—sizes crane motors, car transmissions, laser cutters, and human athletic output.',
    basicsPlainLanguage:
      'Energy measures *how much* total work got done; power measures *how fast* each joule was delivered per second (watts = joules / second). A small winch motor geared low can lift the exact same elevator cab as a massive express motor—it just takes ten times longer to reach the penthouse!',
    foundationalPrinciples: [
      {
        title: 'Time Rate of Energy Transfer',
        explanation:
          'Average power P_avg = ΔE / Δt (1 watt = 1 J/s; 1 horsepower ≈ 746 W) separates brisk engines from slow ones doing equal work.',
      },
      {
        title: 'Instantaneous Force-Speed Product P = F · v',
        explanation:
          'Keeping a vehicle moving at steady speed v against drag force F demands continuous engine power P = F · v (climbing steeply as v³ against air drag!).',
      },
      {
        title: 'Gearboxes Trade Force Against Speed',
        explanation:
          'Ideal gears conserve power (F_in · v_in = F_out · v_out): downshifting multiplies hill-climbing force by accepting lower road speed.',
      },
    ],
    storyResolution:
      'Same stairs, same mgh joules, ten times shorter Δt—power explains both why sprinting burns and why bicycles have low hill gears.',
  },
  'phys-c-3-6': {
    storyTitle: 'Catching a Fastball Barehanded vs. Giving With Your Glove',
    storyHook:
      'A 90-mph baseball hurtles toward home plate carrying a fixed amount of momentum. Freeze your bare palm rigid like a brick wall and the sting brings tears to your eyes; let your padded catcher’s mitt drift backward twenty centimeters *with* the ball as it lands, and stopping that exact same pitch feels effortless!',
    contextWhyItMatters:
      'Impulse-momentum physics saves lives every day through crumple zones, airbags, bike helmets, and gymnastic landing mats.',
    basicsPlainLanguage:
      'Momentum p = m · v measures how hard a moving mass is to stop—and unlike scalar energy, its direction sign matters! Changing momentum from p_initial to zero requires a fixed *impulse* J = F_avg · Δt. Stretch stopping time Δt ten times longer with an airbag or soft glove, and peak bone-breaking force F_avg drops ten times smaller!',
    foundationalPrinciples: [
      {
        title: 'Impulse Equals Momentum Change',
        explanation:
          'Rewriting Newton’s Second Law gives J = ∫F dt = F_avg · Δt = Δ(mv), making area under F(t) equal vector momentum change.',
      },
      {
        title: 'Time-Stretching Cuts Peak Force',
        explanation:
          'For an identical Δp crash stop, crumple zones and airbags lengthen collision duration Δt so peak force F_peak drops below injury thresholds.',
      },
      {
        title: 'Bouncing Doubles the Impulse!',
        explanation:
          'Reversing a ball from +mv to −mv changes momentum by Δp = −2mv—delivering *twice* the impulse of sticking dead still at zero!',
      },
    ],
    storyResolution:
      'Airbags never change how much momentum your body must shed in a stop—they stretch milliseconds into tenths of a second so F = Δp/Δt stays survivable.',
  },
  'phys-c-3-7': {
    storyTitle: 'Billiard Balls Click Apart While Wet Clay Thuds Together',
    storyHook:
      'Roll a cue ball straight into a resting eight-ball and *clack*—the cue ball stops dead while the eight-ball shoots forward at full speed. Now throw an identical-mass lump of wet pottery clay into a resting clay lump: *thud*—they stick together and slide forward at half speed! Where did half the kinetic energy disappear?',
    contextWhyItMatters:
      'Distinguishing momentum conservation from kinetic-energy loss unlocks particle-collider tracks, car-crash forensics, and ballistic pendulums.',
    basicsPlainLanguage:
      'During *any* brief collision isolated from outside pushes, Newton’s Third Law guarantees every internal push has an equal-and-opposite partner for the exact same milliseconds—so total vector momentum Σmv is *always* conserved, clay or ivory! Kinetic energy is pickier: bouncy elastic collisions return ½mv², whereas sticky inelastic collisions squish kinetic energy permanently into warm clay and sound.',
    foundationalPrinciples: [
      {
        title: 'Universal Momentum Conservation in Isolated Impacts',
        explanation:
          'Whenever external impulse is negligible during impact, m₁v₁_i + m₂v₂_i = m₁v₁_f + m₂v₂_f holds strictly with direction signs!',
      },
      {
        title: 'Elastic Preserves K; Inelastic Converts K to Heat',
        explanation:
          'Elastic collisions conserve *both* Σp and ΣK; perfectly inelastic collisions stick at shared v_f and maximize lost kinetic energy.',
      },
      {
        title: 'Sign Discipline for Head-On Reversals',
        explanation:
          'A ball moving left at 4 m/s carries −4m momentum; dropping a minus sign ruins collision predictions immediately.',
      },
    ],
    storyResolution:
      'Momentum is the ironclad collision law that never flinches even when clay squishes—telling you final speeds first and letting ½mv² tally the heat.',
  },
  'phys-c-3-8': {
    storyTitle: 'Long Wrenches, Spinning Skaters, and Rockets in Vacuum',
    storyHook:
      'Push a heavy oak door right next to its hinges and it barely budges; push at the handle and it swings easily! Meanwhile, an Olympic figure skater pulls her outstretched arms inward and blurs into a triple-speed spin without touching the ice—just as a deep-space rocket accelerates in pure vacuum with zero air to push against!',
    contextWhyItMatters:
      'Torque, angular momentum conservation, and rocket recoil complete our mechanics toolkit from wrenches and cranes to spacecraft.',
    basicsPlainLanguage:
      'Twisting leverage—torque τ = r F sin θ—multiplies perpendicular force by distance from the pivot. When zero external torque acts, rotational angular momentum L = Iω stays locked constant: tucking mass inward shrinks rotational inertia I so spin speed ω jumps up! And rockets recoil forward in vacuum simply by hurling exhaust momentum backward.',
    foundationalPrinciples: [
      {
        title: 'Torque Multiplies Lever Arm by Perpendicular Force',
        explanation:
          'τ = r F sin θ vanishes when pushing through the hinge (r = 0 or θ = 0°) and balances seesaws and cranes when Στ = 0.',
      },
      {
        title: 'Conservation of Angular Momentum (I₁ω₁ = I₂ω₂)',
        explanation:
          'With zero external torque, pulling mass closer to the spin axis lowers I and proportionally speeds up rotation ω.',
      },
      {
        title: 'Zero-Momentum Vacuum Rocket Recoil',
        explanation:
          'Expelling fast exhaust backward (−m_gas v_gas) propels a spacecraft forward (+M_ship v_ship) with no outside air required.',
      },
    ],
    storyResolution:
      'Lever arms govern twist, pulling arms inward speeds up spin via Iω, and departing exhaust propels rockets across empty space.',
  },
  'phys-c-4-1': {
    storyTitle: 'Archimedes, the Suspected Crown, and the Overflowing Tub',
    storyHook:
      'King Hiero of Syracuse handed a goldsmith pure gold to forge a temple crown, then suspected the smith had secretly alloyed cheaper silver inside while matching the exact weight! Without melting or scratching the royal crown, how could Archimedes expose the fraud?',
    contextWhyItMatters:
      'Density links microscopic atomic packing to planetary layers, battery electrolytes, marine ballasting, and material identification.',
    basicsPlainLanguage:
      'A kilogram of feathers and a kilogram of lead weigh the exact same—until you try stuffing both into a backpack! Density ρ = m / V asks how much mass packs into each cubic centimeter of space. Cut a pure gold bar in half and both mass and volume halve together, leaving density unchanged as an intrinsic material fingerprint.',
    foundationalPrinciples: [
      {
        title: 'Intensive Material Fingerprint ρ = m / V',
        explanation:
          'Density depends on substance and temperature/phase, *never* sample size (water ≈ 1,000 kg/m³ = 1.0 g/cm³; gold ≈ 19.3 g/cm³).',
      },
      {
        title: 'Submerged Water Displacement Measures Irregular Volume',
        explanation:
          'Fully submerging a lumpy crown displaces a measurable volume of water exactly equal to the crown’s solid volume.',
      },
      {
        title: 'Hollow Cavities Lower *Average* Bulk Density',
        explanation:
          'Carving air space inside heavy steel shrinks average m_total / V_outer below water’s density—foreshadowing how steel ships float!',
      },
    ],
    storyResolution:
      'Equal-mass silver takes nearly twice the volume of dense gold, spilling extra bathwater and turning ρ = m/V into history’s most famous eureka.',
  },
  'phys-c-4-2': {
    storyTitle: 'Why a Hoover Dam Base Needs Concrete Thick Enough for a Highway',
    storyHook:
      'Swim two meters down to the bottom of a tiny backyard pool and your ears pop with the *exact same* squeeze you feel two meters down in the middle of the Pacific Ocean! Dams aren’t built thick at the bottom to hold back miles of horizontal lake length—they brace against vertical *depth*.',
    contextWhyItMatters:
      'Hydrostatic pressure governs submarines, scuba physiology, hydraulic brakes, blood-pressure cuffs, and dam engineering.',
    basicsPlainLanguage:
      'Pressure P = F / A measures force spread per unit area—why snowshoes float atop powder where stiletto heels sink! Inside a calm fluid, every deeper layer supports the weight of the fluid column stacked straight above it, adding ρgh smoothly with depth regardless of how wide or narrow the tank walls flare.',
    foundationalPrinciples: [
      {
        title: 'Depth—Never Lake Width—Sets Fluid Pressure',
        explanation:
          'Absolute hydrostatic pressure obeys P = P₀ + ρgh (~1 extra atmosphere for every 10 meters of water depth).',
      },
      {
        title: 'Isotropic Perpendicular Squeeze',
        explanation:
          'At a given depth h, static fluid pushes equally inward from all directions perpendicular to any submerged surface.',
      },
      {
        title: 'Pascal’s Hydraulic Force Multiplier',
        explanation:
          'Enclosed fluid transmits pressure changes ΔP throughout, so pushing small area A₁ lifts heavy car loads on wide piston A₂ (F₂ = F₁ · A₂/A₁) across shorter stroke.',
      },
    ],
    storyResolution:
      'Whether holding back a narrow canyon creek or forty miles of Lake Mead, dam walls thicken toward the riverbed purely because P = P₀ + ρgh climbs linearly with h.',
  },
  'phys-c-4-3': {
    storyTitle: 'Why a Boulder Feels Lighter Underwater Until You Lift It Into Air',
    storyHook:
      'Wading at the lakeshore, you hoist a hefty granite boulder along the sandy bottom with one hand—then try lifting it above the waterline onto the dock and nearly strain your back! Did gravity grow stronger above the water? No: the lake stopped helping you lift.',
    contextWhyItMatters:
      'Archimedes’ buoyancy governs cargo ships, hot-air balloons, submarines, icebergs, and magma rising through Earth’s crust.',
    basicsPlainLanguage:
      'Because fluid pressure climbs with depth (ρgh), water pushes *harder upward* on the deeper bottom of a submerged boulder than downward on its shallower top! Subtract top push from bottom push and out pops Archimedes’ jewel: every fluid buoys an object upward with a force equal to the weight of the *fluid* pushed out of the way.',
    foundationalPrinciples: [
      {
        title: 'Upward Buoyancy Equals Displaced Fluid Weight',
        explanation:
          'F_B = ρ_fluid · V_submerged · g depends on *fluid* density and submerged volume—identical-volume lead and aluminum bricks feel the *exact same* F_B when fully submerged!',
      },
      {
        title: 'Sink, Hover, or Float Criterion',
        explanation:
          'Solid objects sink if ρ_obj > ρ_fluid, hover neutrally if ρ_obj = ρ_fluid, and float partially submerged if ρ_obj < ρ_fluid.',
      },
      {
        title: 'Floating Fraction Equals Density Ratio',
        explanation:
          'At floating equilibrium (F_B = m_obj g), submerged fraction V_sub / V_total = ρ_obj / ρ_fluid—putting ~90% of an iceberg hidden underwater!',
      },
    ],
    storyResolution:
      'Deep pressure beating shallow pressure creates an automatic upward lift equal to displaced water weight—explaining both light lake rocks and hidden icebergs.',
  },
  'phys-c-4-4': {
    storyTitle: 'How 100,000 Tons of Solid Steel Floats Upright Through Storms',
    storyHook:
      'Drop a solid steel bolt into harbor water and it plummets straight to the mud at 7.8 times water’s density. Yet twenty meters away floats an aircraft carrier forged from 100,000 tons of that exact same steel—carrying jets high and dry!',
    contextWhyItMatters:
      'Naval architecture, offshore wind platforms, and field buoys balance draft, reserve freeboard, and roll stability.',
    basicsPlainLanguage:
      'Hammer that steel lump into a wide, hollow bowl and its outer hull pushes aside a vast cavern of heavy seawater long before water ever reaches the top rim! Floating safely requires two checks: enough underwater *draft* volume to match total ship weight, plus a wide beam and low center of gravity so waves roll the hull back upright instead of capsizing it.',
    foundationalPrinciples: [
      {
        title: 'Hull Displacement Sets Draft Depth',
        explanation:
          'A floating vessel settles to draft depth d where displaced water mass ρ_water · A_hull · d equals total ship + cargo mass M_total.',
      },
      {
        title: 'Freeboard Reserve Against Waves',
        explanation:
          'Remaining wall height above waterline (freeboard = H − d) provides safety margin before waves wash aboard and flood internal air space.',
      },
      {
        title: 'Low Center of Mass & Wide Beam Prevent Capsizing',
        explanation:
          'Keeping heavy ballast low while wide hull geometry shifts the center of buoyancy outward during a roll creates a righting torque back to upright.',
      },
    ],
    storyResolution:
      'Ships float not because steel grew light, but because shaped hulls displace their weight in seawater with generous freeboard and righting torque to spare.',
  },
  'phys-c-4-5': {
    storyTitle: 'A White-Hot Sparkler Spark vs. a Lukewarm Bathtub',
    storyHook:
      'On summer nights a 1,200 °C sparkler speck lands harmlessly on a child’s sleeve without burning skin, whereas tipping a 60 °C pot of soup scalds severely—and which melts a bigger snowbank outside: that tiny white-hot spark or a whole lukewarm bathtub?',
    contextWhyItMatters:
      'Separating *temperature* (average per-particle vigor) from *thermal energy* (total summed joules) is foundational to all thermodynamics.',
    basicsPlainLanguage:
      'Temperature is an average speedometer reading per jiggling molecule; thermal energy adds up the kinetic and vibrational joules of *all* molecules combined! One tiny spark has ferocious speed per atom (high T) across very few atoms (tiny E_th), whereas a warm bathtub holds trillions upon trillions of molecules carrying huge total thermal energy—and heat Q always flows spontaneously from higher T to lower T.',
    foundationalPrinciples: [
      {
        title: 'Average Molecular Jiggle vs. Total Summed Joules',
        explanation:
          'Temperature T (kelvins: K = °C + 273.15) tracks average microscopic energy per degree of freedom; thermal energy scales with both T *and* total particle count.',
      },
      {
        title: 'Heat Is Energy *In Transit*, Never Stored Fluid',
        explanation:
          'Objects contain internal/thermal energy, never "stored heat"—heat Q refers strictly to energy crossing a boundary due to ΔT.',
      },
      {
        title: 'Thermal Equilibrium Equalizes T, Not E_th',
        explanation:
          'Touch a hot coin to cool lake water and spontaneous heat flow stops precisely when T_coin = T_lake, even though the lake holds vastly more thermal energy.',
      },
    ],
    storyResolution:
      'Temperature tells which way energy will flow on contact; total thermal energy tells how much snow gets melted along the way.',
  },
  'phys-c-4-6': {
    storyTitle: 'Why Tile Bathroom Floors Feel Freezing Beside a Warm Rug at 20 °C',
    storyHook:
      'Step barefoot out of bed at 6 a.m.: the ceramic bathroom tile feels shockingly icy while the bathmat right beside it feels cozy and warm! Lay a thermometer on both for ten minutes and prepare for a shock—both tile and rug read the *exact same* 20 °C room temperature!',
    contextWhyItMatters:
      'Conduction, convection, and radiation govern home insulation, CPU heatsinks, vacuum thermoses, spacesuits, and planetary climate.',
    basicsPlainLanguage:
      'Your skin nerves don’t measure outside temperature—they measure *how fast heat drains out of your warm 33 °C foot*! Dense tile conducts heat away ten times faster than fluffy air-trapping rug fibers. Heat travels by three distinct mechanisms: neighbor-to-neighbor atomic collisions (*conduction*), rising and sinking warm fluid plumes (*convection*), and infrared light waves crossing even empty vacuum (*radiation*).',
    foundationalPrinciples: [
      {
        title: 'Conduction Rate Scales With k · A · ΔT / L',
        explanation:
          'Metals and stone (high thermal conductivity k) drain skin warmth fast; trapped still air inside wool, foam, or double-pane glass slashes k.',
      },
      {
        title: 'Buoyant Plumes Drive Convection',
        explanation:
          'Warmed fluid expands, drops in density, and rises while cooler fluid sinks—why heaters sit near floors and breezes multiply convective cooling.',
      },
      {
        title: 'Infrared Radiation Crosses Vacuum at T⁴',
        explanation:
          'Every object emits thermal electromagnetic waves (P ∝ εσAT⁴) needing zero medium—blocked inside a thermos bottle by silvered mirror walls alongside vacuum!',
      },
    ],
    storyResolution:
      'A classic vacuum thermos defeats all three pathways at once: vacuum stops conduction and convection, and mirror walls bounce infrared radiation right back.',
  },
  'phys-c-4-7': {
    storyTitle: 'Scorching Dry Beach Sand Next to Refreshingly Cool Ocean Surf',
    storyHook:
      'At 2 p.m. on a sunny July beach, identical sunlight has been baking both the dry quartz sand and the shallow ocean water since dawn. Yet you have to sprint on tiptoes across blistering 50 °C sand to plunge your feet into cool 22 °C waves! Why did the water barely warm up?',
    contextWhyItMatters:
      'Specific heat capacity explains mild coastal climates, engine liquid cooling, cast-iron skillets, and laboratory calorimetry.',
    basicsPlainLanguage:
      'Different substances charge wildly different "joule prices" to raise one kilogram by 1 °C! Because hydrogen bonds between water molecules soak up huge vibrational and rotational energy before letting speeds climb, liquid water has one of the highest specific heats in nature (4,184 J/kg·°C—five times higher than sand or rock and nine times higher than iron!).',
    foundationalPrinciples: [
      {
        title: 'Thermal Inertia Q = m · c · ΔT',
        explanation:
          'High specific heat c means absorbing large heat Q produces only a small temperature rise ΔT = Q / (mc).',
      },
      {
        title: 'Isolated Mixing Calorimetry Balance',
        explanation:
          'Drop hot metal into cool water inside an insulated cup and heat lost equals heat gained (Q_cold + Q_hot = 0), pulling T_final much closer to whichever partner has larger m·c!',
      },
      {
        title: 'Maritime Climate Moderation',
        explanation:
          'Oceans warm slowly all summer and release stored joules slowly all winter, keeping coastal cities far milder than continental deserts.',
      },
    ],
    storyResolution:
      'Water’s huge specific heat c = 4,184 J/(kg·°C) makes both ocean surf refreshing at noon and radiator coolant unbeatable under your car’s hood.',
  },
  'phys-c-4-8': {
    storyTitle: 'Why a Rolling Boil Never Passes 100 °C—Yet Steam Burns Worse Than Boiling Water',
    storyHook:
      'Once sea-level pasta water hits a rolling boil at 100.0 °C, cranking the stove burner twice as high never makes the thermometer climb to 101 °C—it stays pinned dead-flat at 100.0 °C until the pot boils dry! Even stranger: accidentally brush your finger against 100 °C steam above the kettle and the burn is far more severe than touching 100 °C liquid water at the exact same temperature. Where did all those hidden stove joules go?',
    contextWhyItMatters:
      'Latent heat of fusion and vaporization drives thunderstorm updrafts, human sweat cooling, espresso steam wands, and industrial phase-change thermal storage.',
    basicsPlainLanguage:
      'Within a single phase (solid ice, liquid water, or steam vapor), adding heat speeds molecules up and raises temperature via Q = m·c·ΔT. Right at a melting or boiling point, however, every incoming joule gets hijacked to pull intermolecular attractions apart without speeding molecules up at all! That hidden bond-breaking budget is called *latent heat* (Q = m·L)—and when steam condenses back onto cooler skin, it dumps all 2,260 kilojoules per kilogram straight back out before cooling a single degree!',
    foundationalPrinciples: [
      {
        title: 'Flat-Temperature Latent Heat Plateaus (Q = m · L)',
        explanation:
          'Melting 0 °C ice requires L_f = 334 kJ/kg and boiling 100 °C water requires L_v = 2,260 kJ/kg while thermometer readings remain completely flat.',
      },
      {
        title: 'Piecewise Heating Budgets Add Slopes and Plateaus',
        explanation:
          'Turning −10 °C ice into 110 °C steam adds five distinct stages in sequence: warm solid + melt + warm liquid + boil + warm vapor.',
      },
      {
        title: 'Condensation Releases Exact Latent Heat in Reverse',
        explanation:
          'When 1 g of 100 °C steam condenses onto skin into 100 °C liquid, it releases 2,260 J before cooling—over five times more energy than cooling 1 g of 100 °C water down to 0 °C!',
      },
    ],
    storyResolution:
      'Thermometers track average kinetic speed, while latent heat Q = m·L tracks invisible bond potential energy—explaining flat boiling plateaus and steam’s hidden punch.',
  },
  'phys-c-4-9': {
    storyTitle: '1824 Paris: Why Can’t Any Engineer Build a 100% Efficient Steam Engine?',
    storyHook:
      'It is 1824 in Paris, nine years after Waterloo. Twenty-seven-year-old military engineer Sadi Carnot tours workshops watching high-pressure British Cornish steam engines haul three times more coal and water per bushel of fuel than France’s best designs. Mechanics everywhere assume the waste heat pouring into cooling condensers is merely friction and leaky pistons—surely better machining could eventually turn *100%* of furnace heat into mechanical work! Carnot stops and asks a radical question: even in a *frictionless, perfectly insulated* dream engine, is dumping waste heat into a cold sink an unavoidable law of nature?',
    contextWhyItMatters:
      'Carnot’s efficiency ceiling and the Second Law of Thermodynamics set the absolute physical performance limit of every turbine, jet engine, EV power plant, heat pump, and refrigerator.',
    basicsPlainLanguage:
      'Just as a waterwheel cannot spin inside a high mountain lake unless water *falls* to a lower valley below, thermal energy cannot deliver continuous cyclic work from a hot boiler at T_H alone—heat must flow *downhill* toward a colder sink at T_C! Because total entropy (microscopic spreading of energy) can never decrease across a closed cycle, an engine absorbing Q_H at hot absolute temperature T_H is forced to pay an unavoidable exhaust tax Q_C into the cold sink before resetting its piston for the next stroke.',
    foundationalPrinciples: [
      {
        title: 'Absolute Kelvin Ceiling η_max = 1 − T_C / T_H',
        explanation:
          'Maximum theoretical efficiency depends strictly on the absolute Kelvin ratio T_C / T_H (with T in K = °C + 273.15)—independent of whether the working gas is steam, air, or helium.',
      },
      {
        title: 'First Law Conservation vs. Second Law Entropy Tax',
        explanation:
          'Energy conservation fixes W = Q_H − Q_C, while non-decreasing entropy (Q_C / T_C ≥ Q_H / T_H) forbids Q_C = 0 whenever T_C > 0 K.',
      },
      {
        title: 'Why High-Temperature Steam Won the Industrial Age',
        explanation:
          'British Cornish boilers beat low-pressure engines primarily because raising steam pressure raised boiler temperature T_H, widening the Kelvin gap (T_H − T_C) / T_H.',
      },
    ],
    storyResolution:
      'Carnot proved that 100% thermal conversion is outlawed even without friction whenever T_C > 0 K—founding thermodynamics by showing temperature *ratios*, not clever gears, set nature’s ceiling.',
  },
  'phys-c-5-1': {
    storyTitle: 'Robert Hooke’s Secret Anagram Inside Pocket Watches',
    storyHook:
      'In 1676, before publishing how coiled metal balance springs let pocket watches keep accurate time on rolling ships at sea, Robert Hooke hid his discovery inside a Latin anagram: *ceiiinosssttuv*—"As the extension, so the force."',
    contextWhyItMatters:
      'Every vibrating guitar string, skyscraper wind damper, car suspension, and vibrating chemical bond behaves like a Hookean spring near equilibrium.',
    basicsPlainLanguage:
      'Pull a spring twice as far from its relaxed resting length and it pulls back twice as hard toward home; compress it inward and it pushes outward symmetrically! Because restoring force grows steadily from zero up to kx, stored elastic energy equals the triangular area underneath: ½kx².',
    foundationalPrinciples: [
      {
        title: 'Linear Restoring Force F_s = −k · x',
        explanation:
          'Displacement x is measured *from relaxed equilibrium*, spring stiffness k (N/m) measures rigidity, and the minus sign always points back toward x = 0.',
      },
      {
        title: 'Quadratic Elastic Energy U_s = ½kx²',
        explanation:
          'Stretching twice as far stores *four* times the elastic potential energy inside the spring.',
      },
      {
        title: 'Elastic Limit Boundary',
        explanation:
          'Hooke’s linear rule holds cleanly inside a material’s elastic range before overstretching causes permanent plastic bend.',
      },
    ],
    storyResolution:
      'Measure stretch from equilibrium, multiply by stiffness k, and Hooke’s simple linear tug-back sets the stage for every oscillation in physics.',
  },
  'phys-c-5-2': {
    storyTitle: 'Galileo Timing Cathedral Chandeliers With His Own Pulse',
    storyHook:
      'According to legend, young Galileo watched a bronze lamp swinging in Pisa Cathedral after an attendant lit it: wide initial arcs gradually shrank to tiny gentle swings, yet timed against the steady beat of his wrist pulse, *every swing took the exact same time*!',
    contextWhyItMatters:
      'Simple Harmonic Motion (SHM) sets the precision heartbeat of grandfather clocks, quartz wristwatches, seismometers, and atomic clocks.',
    basicsPlainLanguage:
      'Why doesn’t a wider spring pull take longer to finish a cycle? Because pulling twice as far doubles the restoring force at the turnaround, accelerating the mass to twice the peak speed through the middle—distance and speed scale up in exact lockstep so period T stays rock-steady!',
    foundationalPrinciples: [
      {
        title: 'Amplitude-Independent Period',
        explanation:
          'In ideal SHM, mass-spring period T = 2π√(m / k) depends only on inertia m and stiffness k; small-angle pendulum period T = 2π√(L / g) depends on length L and gravity g, *not* bob mass!',
      },
      {
        title: 'Energy Sloshing Between Endpoints and Center',
        explanation:
          'At extreme turnaround (±A), v = 0 and acceleration peaks; slicing through equilibrium (x = 0), net force is zero while speed and K peak!',
      },
      {
        title: 'Reciprocal Frequency f = 1 / T',
        explanation:
          'Heavier mass m or longer pendulum L slows oscillation (longer T, lower f); stiffer spring k speeds it up.',
      },
    ],
    storyResolution:
      'Amplitude sets *how energetic* the swing is while √(m/k) or √(L/g) sets *how fast the clock ticks*—the secret behind every mechanical timepiece.',
  },
  'phys-c-5-2b': {
    storyTitle: 'Fog Off the Isles of Scilly (1707): Why Pendulum Clocks Failed at Sea',
    storyHook:
      'On the stormy night of October 22, 1707, Admiral Sir Cloudesley Shovell’s flagship squadron sailed home toward England in thick Atlantic fog. His navigators could measure *latitude* (north–south) from the Sun or North Star, yet had no way to know *longitude* (east–west)—until four Royal Navy warships smashed onto the rocks of the Isles of Scilly, costing nearly 2,000 lives! Seven years later Parliament offered a £20,000 fortune to anyone who could find longitude within 0.5° at sea. Why did every cathedral-grade pendulum clock go wildly wrong the moment a ship left port—and how could a self-taught Yorkshire carpenter’s pocket watch save the fleet?',
    contextWhyItMatters:
      'Turning precision timekeeping into spatial coordinates underpins marine navigation, aviation waypoints, and modern satellite GPS atomic clocks (where a 1-microsecond clock drift shifts position by 300 meters!).',
    basicsPlainLanguage:
      'Earth spins a full 360° eastward every 24 hours—exactly 15° of longitude per hour (1° every 4 minutes). If you carry a clock locked to home-port Greenwich time aboard your ship and compare it against the moment the Sun crosses your local noon meridian at sea, the time difference Δt immediately reveals how many degrees east or west you have sailed! The catch? You just saw in P5.2 that a pendulum’s beat T = 2π√(L/g) depends directly on downward gravity g—which surges and lurches violently on every pitching ocean wave—whereas a rotary balance wheel governed by a coiled spring ticks according to inertia and spring stiffness alone!',
    foundationalPrinciples: [
      {
        title: 'Earth’s Rotation Converts Time Directly Into Longitude',
        explanation:
          'Because Earth rotates eastward at ω = 360° / 24 hr = 15°/hr, local solar noon occurring Δt hours after Greenwich noon places a ship 15° × Δt west of Greenwich.',
      },
      {
        title: 'Gravity-Free Spring Period T = 2π√(I / κ) vs. Pendulum √(L / g)',
        explanation:
          'Pitching decks alter effective acceleration g_eff and wreck pendulum clocks, while a balanced rotary spring oscillator contains zero g inside its restoring torque.',
      },
      {
        title: 'Cumulative Drift Budgets Over Multi-Month Voyages',
        explanation:
          'At tropical latitudes (1° ≈ 111 km), winning the 0.5° Longitude Prize after a 6-week crossing required keeping total accumulated time error inside 2 minutes (~3 seconds/day).',
      },
    ],
    storyResolution:
      'On its 81-day 1761 sea trial to Jamaica, John Harrison’s spring-driven H4 sea watch drifted by just 5.1 seconds (~0.02° = 2 km)—proving humble mechanical oscillators could out-navigate the Royal Observatory’s astronomers!',
  },
  'phys-c-5-3': {
    storyTitle: 'Fifty Thousand Stadium Fans Doing "The Wave" Without Leaving Their Seats',
    storyHook:
      'Watch "The Wave" race around a packed soccer stadium at 15 meters per second. Did a single fan sprint sideways down the aisle? Not one—every fan simply stood up and sat back down in their own seat while *energy and timing* swept around the bowl!',
    contextWhyItMatters:
      'Separating local medium motion from wave propagation unlocks seismic earthquake waves, ocean swells, ultrasound, and fiber optics.',
    basicsPlainLanguage:
      'A traveling wave carries energy and information without hauling matter along with it—just watch a floating cork bob up and down as lake ripples pass underneath! Wave speed v is dictated by the *medium* (rope tension, air temperature, water properties), while your hand shaking faster at frequency f simply packs shorter wavelengths λ into that fixed travel speed: v = f · λ.',
    foundationalPrinciples: [
      {
        title: 'Universal Wave Link v = f · λ',
        explanation:
          'In one period T = 1/f, a wave crest advances exactly one crest-to-crest wavelength λ, so v = λ / T = f · λ.',
      },
      {
        title: 'Medium Sets Speed; Source Sets Frequency',
        explanation:
          'Shaking a taut rope twice as fast does *not* make pulses travel faster—v stays fixed by tension/density while λ shrinks in half!',
      },
      {
        title: 'Transverse vs. Longitudinal Oscillation',
        explanation:
          'Transverse waves (strings, light) wiggle perpendicular to travel; longitudinal waves (sound compressions) wiggle back-and-forth parallel to travel.',
      },
    ],
    storyResolution:
      'Medium controls speed, source controls rhythm, and wavelength adjusts automatically via λ = v / f while particles stay faithfully near home.',
  },
  'phys-c-5-4': {
    storyTitle: 'Why an Ambulance Siren Drops Pitch Right as It Passes You',
    storyHook:
      'Stand on a sidewalk as an ambulance races toward you and right past: *EEEE-ooooow!* Inside the cab, the driver hears one completely steady siren note the entire trip—so why did the pitch drop dramatically the exact instant the bumper passed your shoes?',
    contextWhyItMatters:
      'Acoustics and the Doppler shift power hospital blood-flow ultrasound, weather radar, police speed guns, and exoplanet discovery.',
    basicsPlainLanguage:
      'Sound is a train of air-pressure compressions spreading outward at ~343 m/s. Frequency sets musical *pitch*; pressure amplitude sets *loudness* (tracked logarithmically in decibels so +10 dB means 10× sound intensity!). When a siren races *toward* you, it chases its own outgoing wave crests, bunching them closer together (higher pitch); racing *away*, it stretches crests farther apart (lower pitch).',
    foundationalPrinciples: [
      {
        title: 'Pitch Is Frequency; Loudness Tracks Logarithmic Intensity',
        explanation:
          'Every +10 dB step multiplies acoustic intensity I (W/m²) by 10× (β = 10 log₁₀(I / I₀)), matching the wide dynamic span of human hearing.',
      },
      {
        title: 'Doppler Crest Bunching Depends on Approach vs. Recession',
        explanation:
          'Closing distance compresses perceived wavelength (f_obs > f_src); receding stretches wavelength (f_obs < f_src)—*velocity direction*, not mere closeness, sets pitch!',
      },
      {
        title: 'Sound Requires Matter and Speeds Up in Stiff Media',
        explanation:
          'Zero air means total silence in vacuum; stiffer media carry sound far faster (~343 m/s in room air, ~1,480 m/s in water, ~5,000 m/s in steel).',
      },
    ],
    storyResolution:
      'Notice carefully: approaching sounds stay steadily high-pitched and receding sounds stay steadily low-pitched—the sudden drop happens right as approach flips to recession.',
  },
  'phys-c-5-5': {
    storyTitle: 'Two Speakers Filling a Room With Loud Lanes and Eerie Quiet Spots',
    storyHook:
      'Connect two loudspeakers three meters apart to the exact same pure 343-hertz tone generator and walk slowly across the front of the room. Instead of smooth even sound, your ears walk through booming loud stripes alternating every half-meter with eerie silent dead spots where *two working speakers add up to silence*!',
    contextWhyItMatters:
      'Superposition, interference, and standing waves build every guitar string harmonic, organ pipe, laser cavity, and gravitational-wave observatory.',
    basicsPlainLanguage:
      'Solid billiard balls bounce off each other when they meet, whereas waves do something astonishing: they pass straight *through* one another while simply adding their heights point-by-point! Where crest meets crest (path difference 0, 1λ, 2λ), sound doubles tall; where crest meets trough (half-wavelength offset ½λ, 1.5λ), compression fills rarefaction to flat calm!',
    foundationalPrinciples: [
      {
        title: 'Linear Superposition & Wave Overlap',
        explanation:
          'Overlapping waves sum displacements algebraically y_net = y₁ + y₂ during overlap, then emerge afterward completely unaltered.',
      },
      {
        title: 'Path Difference Governs Constructive vs. Destructive',
        explanation:
          'In-phase sources reinforce where Δr = mλ (constructive) and cancel where Δr = (m + ½)λ (destructive); close frequencies f₁, f₂ create audible beats at |f₁ − f₂|.',
      },
      {
        title: 'Standing Wave Harmonics Fit Boundary Conditions',
        explanation:
          'A string pinned at both ends of length L traps only wavelengths fitting integer half-loops L = n(λ_n / 2), quantizing musical overtones f_n = n · f₁.',
      },
    ],
    storyResolution:
      'Two sounds making silence proves waves carry signed oscillations—and pinning string ends selects the exact harmonic notes of every musical instrument.',
  },
  'phys-c-5-6': {
    storyTitle: 'Why You Only Need a Half-Height Mirror to See Head-to-Toe',
    storyHook:
      'Before buying a bedroom wall mirror, people often step far back across the shop thinking distance will help squeeze their shoes and hair into a short mirror. Try it at home: step two meters back or ten meters back—if the mirror was an inch too short up close, it stays an inch too short from across the room!',
    contextWhyItMatters:
      'Geometric ray optics designs telescopes, solar concentrators, periscopes, camera viewfinders, and architectural daylighting.',
    basicsPlainLanguage:
      'Light travels in crisp straight rays through uniform air and bounces off smooth mirrors symmetrically: angle in equals angle out, measured from the perpendicular normal line. Light from your shoes hits the mirror strictly *halfway* vertically between floor and eyes on its way to your pupil—so a mirror exactly half your height shows your full body from *any* standing distance!',
    foundationalPrinciples: [
      {
        title: 'Symmetric Law of Reflection θ_i = θ_r',
        explanation:
          'Incident and reflected rays make equal angles *measured from the surface normal* (never the mirror glass itself!).',
      },
      {
        title: 'Specular Mirror vs. Diffuse Reading Light',
        explanation:
          'Microscopically smooth glass preserves parallel ray bundles to form sharp images, whereas rough paper scatters θ_i = θ_r across micro-facets so everyone reads the page without glare.',
      },
      {
        title: 'Symmetric Virtual Image Behind Plane Mirrors',
        explanation:
          'Reflected rays diverge as if coming from an upright virtual image standing equal distance d_i = d_o straight behind the mirror.',
      },
    ],
    storyResolution:
      'Tracing two clean θ_i = θ_r triangles from hair and shoes to your eye settles the mirror debate forever: half your height works at every distance.',
  },
  'phys-c-5-7': {
    storyTitle: 'The "Broken" Straw in Lemonade and Light Trapped Inside Glass Thread',
    storyHook:
      'Drop a straight drinking straw into a glass of lemonade and it looks sharply kinked at the waterline; spearfishermen aiming straight at where a fish *looks* miss high over its back every time! Yet that exact ray-bending trick carries global internet movies inside hair-thin glass fibers across ocean floors.',
    contextWhyItMatters:
      'Refraction and Total Internal Reflection (TIR) power eyeglasses, microscopes, camera lenses, diamond sparkle, and fiber-optic telecommunications.',
    basicsPlainLanguage:
      'Imagine a marching band striding obliquely from fast dry pavement onto slow muddy grass: the musicians hitting mud first slow down while their partners still on pavement stride fast, pivoting the whole line inward toward the perpendicular! Light slows down inside water or glass by factor n = c / v, bending *toward* the normal entering slower media and *away* exiting—until past a critical angle, exiting rays cannot escape at all and reflect 100% back inside!',
    foundationalPrinciples: [
      {
        title: 'Index n = c / v & Snell’s Law n₁ sin θ₁ = n₂ sin θ₂',
        explanation:
          'Entering higher-index (slower) media bends rays *toward* the normal while frequency stays fixed and wavelength shortens (λ = λ₀ / n).',
      },
      {
        title: 'Apparent Shallowness Illusion',
        explanation:
          'Rays leaving an underwater coin bend *away* from the normal entering air, making your brain trace straight lines back to a shallower virtual image.',
      },
      {
        title: 'Total Internal Reflection Only Slow → Fast',
        explanation:
          'Moving from high n₁ (glass/water) toward lower n₂ (air) above critical angle sin θ_c = n₂ / n₁ traps 100% of light inside lossless optical fibers.',
      },
    ],
    storyResolution:
      'Wavefronts slowing in glass explain both why pool bottoms look deceptively shallow and how transoceanic laser pulses bounce millions of times without leaking.',
  },
  'phys-c-5-8': {
    storyTitle: 'Newton’s Second Prism That Proved White Sunlight Holds Every Rainbow Color',
    storyHook:
      'Before 1666, scholars insisted pure sunlight was colorless and glass prisms somehow "stained" white light with color like tinted paint. Locking himself in a darkened bedroom with a pinhole shutter, Isaac Newton placed a *second* prism behind isolated red rays: if glass added stain, red would turn green—instead red stayed pure red, proving all colors lived inside white sunlight all along!',
    contextWhyItMatters:
      'Dispersion and the electromagnetic spectrum unify radio antennas, Wi-Fi, thermal cameras, visible rainbows, UV sunscreen, and medical X-rays.',
    basicsPlainLanguage:
      'Visible colors are a tiny one-octave sliver (~400 nm violet to ~700 nm red) of one vast family of electromagnetic waves that all race through vacuum at the exact same speed c = 3.0 × 10⁸ m/s! Inside glass or raindrops, however, higher-frequency violet slows down slightly more than red (higher n), fanning white sunlight out into a rainbow.',
    foundationalPrinciples: [
      {
        title: 'One Electromagnetic Family at c = f · λ',
        explanation:
          'Radio, microwave, infrared, visible, UV, X-ray, and gamma waves are all oscillating electric/magnetic fields traveling at c in vacuum, differing only in frequency/wavelength.',
      },
      {
        title: 'Chromatic Dispersion n(λ) Splits White Light',
        explanation:
          'Because glass and water exhibit slightly higher refractive index n for shorter-wavelength violet than red, Snell’s law bends violet more strongly through prisms and raindrops.',
      },
      {
        title: 'Photon Energy Climbs With Frequency (E = hf)',
        explanation:
          'Higher-frequency UV and X-ray waves pack enough energy per photon to break molecular bonds, whereas low-frequency radio/Wi-Fi is non-ionizing.',
      },
    ],
    storyResolution:
      'Rainbows and radio towers run on the exact same Maxwellian waves—spanning wavelengths from buildings down to atomic nuclei.',
  },
  'phys-c-6-1': {
    storyTitle: 'Why a Balloon Rubbed on Wool Picks Up Uncharged Paper Bits',
    storyHook:
      'Rub a party balloon briskly against a wool sweater on a dry winter afternoon and touch it near confetti torn from plain notebook paper: neutral paper scraps leap upward across a two-centimeter air gap and cling fast! Wait—if the paper had *zero* net charge, why did Coulomb attraction win?',
    contextWhyItMatters:
      'Electrostatics governs laser printers, powder-coat painting, electrostatic air filters, lightning rods, and protein folding.',
    basicsPlainLanguage:
      'Rubbing never creates charge—it merely scuffs mobile outer electrons off wool onto rubber (leaving wool equally positive and balloon negative). Bring that negative balloon near neutral paper and negative electrons inside the paper shift slightly *farther* away while positive nuclei stay *closer*. Because Coulomb force F = k|q₁q₂|/r² strengthens rapidly at shorter distance r, closer attraction beats slightly farther repulsion!',
    foundationalPrinciples: [
      {
        title: 'Charge Conservation & Electron Transfer',
        explanation:
          'Total net charge stays strictly conserved; everyday charging moves mobile outer electrons while heavy positive atomic nuclei stay put.',
      },
      {
        title: 'Inverse-Square Coulomb Force F = k|q₁q₂| / r²',
        explanation:
          'Like charges repel and opposite charges attract along their line of centers; tripling separation r cuts electric force to 1/9!',
      },
      {
        title: 'Charge Polarization Pulls Neutral Matter',
        explanation:
          'Slight separation of + and − inside a neutral object puts opposite sign closer to the external charge, guaranteeing net attraction via 1/r².',
      },
    ],
    storyResolution:
      'Inverse-square sensitivity to distance turns tiny internal charge shifts inside neutral confetti into an unmistakable upward leap.',
  },
  'phys-c-6-2': {
    storyTitle: 'Michael Faraday’s Invisible Web Filling Empty Space',
    storyHook:
      'How does a proton know an electron is sitting a centimeter away across empty vacuum? Michael Faraday—a self-taught bookbinder’s apprentice with almost zero formal algebra—imagined invisible tension lines radiating through every point of space itself, an insight James Clerk Maxwell later called the deepest physical vision of the century.',
    contextWhyItMatters:
      'The electric field concept replaces spooky instantaneous action-at-a-distance with local physics that powers particle accelerators, capacitors, and light waves.',
    basicsPlainLanguage:
      'Instead of asking how charge A reaches across empty void to grab charge B, think in two clean steps: source charges sculpt an *electric field* E everywhere in the room around them (even when nobody else is there!), and then any visitor charge q placed at a spot simply feels local push F = q · E right where it stands.',
    foundationalPrinciples: [
      {
        title: 'Field Exists Independently of the Test Charge',
        explanation:
          'E = F_on_q / q (in N/C or V/m) is a property of *source* charges and space; doubling test charge q doubles force F while leaving E unchanged!',
      },
      {
        title: 'Positive Test-Charge Direction Convention',
        explanation:
          'Field lines start on + charges and end on − charges; positive q feels F parallel to E, whereas negative electrons accelerate *opposite* E!',
      },
      {
        title: 'Line Density Encodes Field Strength',
        explanation:
          'Crowded field lines indicate intense E; evenly spaced parallel lines between wide capacitor plates indicate uniform E.',
      },
    ],
    storyResolution:
      'Faraday’s field map turns invisible empty space into a visual landscape: arrows show direction for +q (flip for electrons!) and crowding shows strength.',
  },
  'phys-c-6-3': {
    storyTitle: 'Contour Lines on an Electrical Hillside',
    storyHook:
      'Look at a hiker’s topographic map: steep cliffs crowd contour lines tightly together, flat meadows space them wide apart, and streams rush downhill perpendicular to the contours. Electric potential V maps invisible electric fields into that *exact* intuitive hillside!',
    contextWhyItMatters:
      'Connecting field E (steepness) to potential difference ΔV (height drop) bridges physics field theory directly to practical volt-and-amp circuit design.',
    basicsPlainLanguage:
      'Electric field E is hillside slope (volts per meter); electric potential V is elevation (joules per coulomb = volts). Release a positive charge and it rolls "downhill" toward lower V; negative electrons roll "uphill" toward higher V! Inside a resistive wire, battery ΔV tilts the whole hill so charges drift against atomic collisions according to Ohm’s law I = ΔV / R.',
    foundationalPrinciples: [
      {
        title: 'Potential Energy Change ΔU_e = q · ΔV',
        explanation:
          'One volt equals 1 J/C; watch charge sign q carefully—an electron (q < 0) *loses* potential energy and speeds up moving toward *higher* potential +V!',
      },
      {
        title: 'Field Points Downhill Across Equipotentials',
        explanation:
          'In uniform fields ΔV = −E · d: E points from high V to low V perpendicular to equipotential surfaces, strongest where voltage contours crowd closest.',
      },
      {
        title: 'Circuit Link I = ΔV / R',
        explanation:
          'Applying potential difference ΔV across conductor resistance R drives steady current I while turning q·ΔV into warm lattice vibrations.',
      },
    ],
    storyResolution:
      'Measuring E in volts-per-meter makes hillside intuition exact: batteries maintain height ΔV, fields form the slope, and resistors set traffic flow.',
  },
  'phys-c-6-4': {
    storyTitle: 'Why Turning Off the Kitchen Lamp Doesn’t Darken the Living Room—Or Trip the Breaker',
    storyHook:
      'Old holiday string lights wired in a single loop drove families crazy: one burnt bulb plunged all fifty bulbs into darkness! Modern homes wire every outlet so lamps switch independently—yet plug a toaster, hairdryer, and microwave into the *same* outlet strip at once and *click*, the 15-amp breaker trips! Why?',
    contextWhyItMatters:
      'Series vs. parallel power physics explains household wiring, fuse placement, and why thinner extension cords overheat under multi-appliance loads.',
    basicsPlainLanguage:
      'Wire two bulbs in *series* across 120 V and total resistance doubles, starving loop current so both glow dim—and if one opens, the whole loop dies. Wire outlets in *parallel* across 120 V and every appliance gets its full independent 120 V push! Each new appliance opens one *more* parallel path, *lowering* combined resistance and *adding* branch currents on the main wall wire until the breaker steps in before copper inside drywall overheats.',
    foundationalPrinciples: [
      {
        title: 'Parallel Household Rails Hold Constant ΔV',
        explanation:
          'Parallel appliances share full 120 V / 230 V independently while main trunk current sums every active branch: I_total = I₁ + I₂ + ….',
      },
      {
        title: 'Bulb Brightness Follows Actual Dissipated Power P',
        explanation:
          'At fixed parallel V, *smaller* R shines brighter (P = V²/R); in shared series current I, *larger* R shines brighter (P = I²R)!',
      },
      {
        title: 'Series Breakers Guard Against I²R_wire Fire',
        explanation:
          'Circuit breakers sit in *series* on the hot feed wire to open the trunk whenever summed parallel currents exceed safe house-wire thermal ratings.',
      },
    ],
    storyResolution:
      'Plugging in more parallel appliances *lowers* total house resistance and *adds* currents—making the kitchen breaker trip click into complete physical focus.',
  },
  'phys-c-6-5': {
    storyTitle: 'Ørsted’s Compass Needle That Jumped Sideways During a Lecture',
    storyHook:
      'In April 1820, Danish physicist Hans Christian Ørsted closed a battery switch during an evening university lecture and noticed a nearby mariners’ compass twitch—not *toward* or *away* from the copper wire like static charge, but *sideways* perpendicular to the wire! Electricity and magnetism, thought separate since antiquity, were secretly one family.',
    contextWhyItMatters:
      'Magnetic forces on moving charges drive every EV traction motor, loudspeaker cone, MRI magnet, Earth’s aurora shield, and hospital cyclotron.',
    basicsPlainLanguage:
      'Stationary charges ignore magnets completely! Only *moving* charges create magnetic fields (curling in circles around current-carrying wires) and feel magnetic forces. Even stranger, magnetic force F_B = qv × B pushes strictly *sideways* perpendicular to velocity—so a pure magnetic field steers charged particles into circles without ever doing work to speed them up, while current loops inside magnets feel torque spinning electric motors!',
    foundationalPrinciples: [
      {
        title: 'Moving Charges Both Make and Feel Magnetism',
        explanation:
          'Steady currents wrap circular B loops around wires (right-hand thumb rule), and every permanent magnet owes its poles to aligned atomic electron currents (zero isolated magnetic monopoles exist!).',
      },
      {
        title: 'Perpendicular Deflection F = qvB sin θ & I L B sin θ',
        explanation:
          'A charge at rest (v = 0) or moving *parallel* to B (θ = 0° or 180°) feels zero magnetic force; perpendicular motion curves at constant speed (W_mag = 0).',
      },
      {
        title: 'Current Loops Twist Into Electric Motors',
        explanation:
          'Opposite sides of a current-carrying coil inside B feel opposite forces, creating continuous motor torque when commutated or electronically switched.',
      },
    ],
    storyResolution:
      'Ørsted’s sideways twitch launched the electric motor age: moving charges curl magnetic fields around wires and feel sideways steering inside magnets.',
  },
  'phys-c-6-6': {
    storyTitle: 'Why Faraday’s Galvanometer Twitched Only When the Magnet *Moved*',
    storyHook:
      'For ten years after Ørsted showed current makes magnetism, Michael Faraday hunted the reverse prize: using a strong magnet to make electricity. Parking the strongest bar magnet in London inside a copper coil produced *zero* current all day long—until one day in 1831 he noticed the needle twitch *only during the split-second he shoved the magnet in or yanked it out*!',
    contextWhyItMatters:
      'Electromagnetic induction generates virtually 100% of grid turbine electricity, wireless phone charging, induction cooktops, and guitar pickups.',
    basicsPlainLanguage:
      'Coils don’t care how *strong* a steady magnetic field sits through them—they respond strictly to *changing* magnetic flux (ΔΦ_B / Δt)! Shove a magnet in, pull it out, or spin a wire loop inside magnets, and induced voltage springs to life. Even better, Lenz’s law guarantees nature never gives free runaway energy: the induced current always pushes back against whichever motion caused the change!',
    foundationalPrinciples: [
      {
        title: 'Changing Flux—Never Static B—Induces EMF',
        explanation:
          'Faraday’s law |ε| = N · |ΔΦ_B / Δt| (where Φ_B = B A cos θ) wakes up when B changes, loop area A changes, or coil angle θ spins.',
      },
      {
        title: 'Lenz’s Law Enforces Energy Conservation',
        explanation:
          'Induced current creates its own magnetic field *opposing the change in flux*—meaning spinning a loaded generator takes real mechanical muscle or turbine steam!',
      },
      {
        title: 'Spinning Coils Produce Sinusoidal AC Grid Power',
        explanation:
          'Rotating a coil steadily at angular rate ω varies cos(ωt) smoothly, generating alternating voltage automatically.',
      },
    ],
    storyResolution:
      'Every wind turbine, hydro dam, and regenerative EV brake is Faraday’s moving magnet writ large—turning mechanical work into electrical watts.',
  },
  'phys-c-6-7': {
    storyTitle: 'Reading the Chemical Barcode of a Star Quadrillions of Miles Away',
    storyHook:
      'In 1835, philosopher Auguste Comte boldly declared humanity could *never* know what distant stars are made of—after all, nobody can scoop a sample of Sirius into a test tube! Just twenty-four years later, Kirchhoff and Bunsen split starlight through a prism and read stellar elements like supermarket barcodes—even discovering *helium* on the Sun twenty-seven years before anyone found it on Earth!',
    contextWhyItMatters:
      'Quantum energy levels and atomic spectroscopy underpin astrophysics, LED/laser engineering, neon signage, and greenhouse-gas satellite sensing.',
    basicsPlainLanguage:
      'Electrons bound inside an atom cannot orbit on any random ramp height—quantum physics restricts them to fixed staircase steps unique to each element! Jump *down* a stair and the atom fires off one photon carrying the exact stair-gap energy ΔE = hf; shine white starlight through cool outer stellar gas and atoms pluck out those *exact* matching rainbow colors, leaving crisp dark fingerprint lines.',
    foundationalPrinciples: [
      {
        title: 'Quantized Staircase Transitions ΔE = hf = hc / λ',
        explanation:
          'Discrete atomic energy levels allow emission and absorption *only* at exact photon energies matching level differences |E_upper − E_lower|.',
      },
      {
        title: 'Matching Emission & Absorption Barcodes',
        explanation:
          'Hot tenuous gas glows with bright emission lines at the exact wavelengths that cool gas of the *same element* carves out as dark absorption lines.',
      },
      {
        title: 'Doppler Shift of Spectral Lines Tracks Cosmic Speed',
        explanation:
          'When an entire familiar barcode shifts slightly toward red or blue, astronomers measure the exact approach/recession speed of stars and galaxies!',
      },
    ],
    storyResolution:
      'Comte underestimated light: quantized atomic staircases turn every beam of starlight into a chemical passport and speedometer across the cosmos.',
  },
  'phys-c-6-7b': {
    storyTitle: 'December 1938 in Snowy Sweden: How Could a Tiny Neutron Split Uranium in Half?',
    storyHook:
      'In December 1938, physicist Lise Meitner—forced to flee Berlin months earlier to escape Nazi persecution—opened an urgent, bewildered letter in Kungälv, Sweden from her longtime Berlin chemistry partner Otto Hahn. Firing gentle, slow-moving thermal neutrons at heavy Uranium-235 nuclei (`Z = 92` positive protons) was supposed to chip off at most a tiny helium particle or add one neutron. Instead, Hahn’s chemical tests kept finding **Barium (`Z = 56` protons)**—an element with barely *half* of uranium’s protons! Walking through the snowy woods on Christmas Eve with her nephew Otto Frisch, Meitner sat on a fallen tree trunk with scraps of paper: how could a gentle tap cleave nature’s heaviest nucleus in two, and why would the pieces fly apart with *millions* of times more energy than dynamite?',
    contextWhyItMatters:
      'Nuclear fission and mass-defect energy equivalence (E = Δm·c²) explain clean baseload nuclear reactors, why medium elements like Iron-56 (Z = 26 protons) sit at peak nuclear stability, medical radioisotopes, and nuclear nonproliferation.',
    basicsPlainLanguage:
      'Think of a heavy atomic nucleus not as a rigid bag of marbles, but as a quivering **charged liquid drop** where **`Z`** is the proton count! Short-range strong nuclear attraction acts like surface tension pulling neighboring nucleons into a sphere, while **`Z = 92` positive protons** push relentlessly apart via long-range electric repulsion (P6.1). Stretching Uranium-235 climbs a small `5.7 MeV` surface-tension hill (`α = 0.45`); once over that peak, electric repulsion between the two proton-rich lobes already overpowers the middle waist—rolling potential energy *downhill* to pull the neck thinner and thinner until it finally snaps (**scission**, at `α = 0.68`), completing **fission**!',
    foundationalPrinciples: [
      {
        title: 'Barrier Peak (α = 0.45) vs. Scission Neck-Snap (α = 0.68)',
        explanation:
          'Fission is the whole splitting reaction; scission is the snap instant. Past the 5.7 MeV hilltop, 92-proton repulsion beats surface tension so potential energy drops BEFORE the neck snaps!',
      },
      {
        title: 'Mass-Defect Energy Equivalence E = Δm · c²',
        explanation:
          'All 92 protons (56 + 36) and 236 nucleons survive, yet tighter binding in Ba + Kr sheds Δm ≈ 0.215 u of rest mass into ~200 MeV of kinetic energy (1 u·c² = 931.5 MeV).',
      },
      {
        title: 'Why Iron-56 (Z = 26) Is Our Control Alongside U-238 (Z = 92)',
        explanation:
          'Medium Iron-56 has only 26 protons at peak binding stability (a steep 42 MeV hill), proving why only bloated 92-proton nuclei teeter near fission—and why U-238 (4.8 < 6.2 MeV) needs fast neutrons.',
      },
    ],
    storyResolution:
      'On that snowy Swedish walk, Meitner and Frisch calculated both the ~200 MeV Coulomb blast and the matching E = Δmc² mass loss—coining the word "nuclear fission" from cell biology and ushering humanity into the atomic age.',
  },
  'phys-c-6-8': {
    storyTitle: 'Engineering the Floating Odyssey Field Station Before Launch',
    storyHook:
      'Picture lowering an expensive autonomous Odyssey sensor buoy into a choppy mountain lake—only to watch storm waves wash right over the solar electronics because someone guessed the waterline by eye! Real naval engineers predict exact draft before steel ever touches water, and know why two equal-mass hulls of different widths displace the exact same liters of water.',
    contextWhyItMatters:
      'Capstone engineering unites Archimedes’ buoyancy, freshwater vs. ocean density, deck freeboard margins, and sensor payload budgets.',
    basicsPlainLanguage:
      'Floating equilibrium demands upward buoyant lift match total shell-plus-payload weight: V_sub = m_total / ρ_water. Dividing that submerged volume by hull footprint area (L × W) predicts exact draft depth d—leaving wall height H − d as your protective freeboard above waves!',
    foundationalPrinciples: [
      {
        title: 'Predictive Waterline Formula d = m_total / (ρ · L · W)',
        explanation:
          'Total mass and water density fix displaced volume V_sub; wider beam W spreads that volume shallower for safer freeboard H − d ≥ 0.25 m.',
      },
      {
        title: 'Equal-Mass Dual-Hull Law',
        explanation:
          'Any two floating hulls of equal total mass displace the *exact same* volume of water, even though the narrower hull rides deeper.',
      },
      {
        title: 'Freshwater Worst-Case Margin',
        explanation:
          'Because freshwater (1000 kg/m³) is less dense than ocean seawater (1025 kg/m³), passing freeboard spec in freshwater guarantees safety at sea.',
      },
    ],
    storyResolution:
      'Predict first with Archimedes’ law, verify safe freeboard across lakes and seas, and your Odyssey Field Station is ready to power hardware and software.',
  },
  'phys-c-7-1': {
    storyTitle: 'A Grooved Plank, a Lute Player’s Ear, and a Bucket With a Hole',
    storyHook:
      'In 1604 Padua, Galileo Galilei faced a maddening puzzle: dropped stones plummeted far too fast for any clock on Earth to time! So the lute-playing mathematician carved a parchment-lined groove down a gentle wooden plank, sang a crisp musical rhythm while sliding gut frets to catch each "clack" of a rolling bronze ball, and weighed the water trickling out of a small hole in the bottom of a tall bucket—uncovering 1 inch in 1 second, 4 inches in 2 seconds, and 9 inches in 3 seconds!',
    contextWhyItMatters:
      'Galileo’s inclined-plane and water-clock experiment gave birth to quantitative experimental physics—replacing twenty centuries of armchair debate with precision measurement and mathematical square laws.',
    basicsPlainLanguage:
      'Tilting a smooth ramp to a shallow angle dilutes downward gravity without changing its mathematical rhythm. Because steady acceleration adds the exact same extra speed during every beat, total distance from rest grows with time squared (1², 2², 3², 4² = 1, 4, 9, 16 inches), while the distance gained during each individual beat climbs through the odd numbers (1, 3, 5, 7 inches)—echoing the exact integer and square-law harmonies Galileo and his father Vincenzo discovered on weighted lute strings!',
    foundationalPrinciples: [
      {
        title: 'Inclined Ramps Dilute Gravity Cleanly',
        explanation:
          'A ramp tilted at angle θ reduces acceleration to a = g · sin θ, slowing motion enough to measure accurately while preserving the exact t² law of free fall.',
      },
      {
        title: 'Time-Squared Totals & Odd-Number Steps',
        explanation:
          'Under constant acceleration from rest, total distance follows d = k · t² (1, 4, 9, 16) because consecutive odd interval gains (1 + 3 + 5 + 7) always sum to n².',
      },
      {
        title: 'Water-Clock Mass & Musical String Squares',
        explanation:
          'Weighing steady water outflow turned time into grams on a balance scale, while plucking weighted lute strings revealed that doubling musical pitch requires 2² = 4× tension.',
      },
    ],
    storyResolution:
      'A leaking water bucket, gut lute frets, and a bronze sphere proved nature writes falling motion in perfect squares—handing science its very first kinematic law.',
  },
  'phys-c-7-2': {
    storyTitle: 'Inked Bronze Balls Shattering Aristotle’s Two-Thousand-Year Cannonball Myth',
    storyHook:
      'For two millennia, scholars and artillery captains believed Aristotle’s rule that a fired cannonball flies along a straight line until its "violent impetus" runs out and then drops straight down like a stone. Galileo simply inked a warm bronze ball, rolled it off his workshop table, and measured the floor marks—watching two simple rules weave Apollonius’s ancient parabola right through thin air!',
    contextWhyItMatters:
      'Separating 2D motion into independent perpendicular axes powers everything from basketball arcs and fountain jets to spacecraft orbital insertion and electron-beam optics.',
    basicsPlainLanguage:
      'The instant a rolling sphere leaves a level tabletop, two perpendicular motions run simultaneously without interfering at all: horizontally, inertia keeps the ball coasting equal distances during every beat (x = v_x · t); vertically, gravity pulls it downward according to Galileo’s 1, 4, 9, 16 time-squared rule (y_drop = k · t²). Eliminating time t = x / v_x links vertical drop directly to horizontal distance squared: y_drop = (k / v_x²) · x², an exact parabola!',
    foundationalPrinciples: [
      {
        title: 'Perpendicular Motions Run Independently',
        explanation:
          'Horizontal coasting at steady v_x neither delays nor speeds up vertical gravitational acceleration—a horizontally launched ball and a dropped ball hit the floor together.',
      },
      {
        title: 'Linear X Plus Quadratic Y Traces a Parabola',
        explanation:
          'Combining x = v_x · t with y_drop = ½g · t² eliminates time to yield y_drop = (g / 2v_x²) · x², turning a static Greek conic section into a live trajectory.',
      },
      {
        title: 'Continuous Compounding Overturns Impetus',
        explanation:
          'Projectiles never wait for horizontal motion to "expire" before falling—gravity curves the path smoothly from the very first millisecond of flight.',
      },
    ],
    storyResolution:
      'By compounding steady horizontal inertia with vertical time-squared fall, Galileo turned every tossed stone and fountain arc into living analytic geometry.',
  },
  'phys-c-7-3': {
    storyTitle: 'Cosmic Detective Chapter 1: Tycho’s Mars Ledger and the Eight-Arcminute Crisis',
    storyHook:
      'On a windswept Danish island, flamboyant nobleman Tycho Brahe—sporting a prosthetic brass-and-silver nose—spent twenty years logging Mars’s sky positions to an astonishing ±2 arcminutes without a telescope. When young mathematician Johannes Kepler inherited that fiercely guarded ledger in Prague, seventy grueling attempts to fit Mars onto ancient Greek circles left a stubborn 8-arcminute scar—barely a quarter the width of the full Moon—that toppled 2,000 years of astronomy!',
    contextWhyItMatters:
      'Kepler’s First Law replaced philosophical dogma about "perfect heavenly circles" with honest fidelity to measurement error bars—the bedrock ethic of modern science and spaceflight navigation.',
    basicsPlainLanguage:
      'Pin two thumbtacks into a board, loop a taut string of slack length 2a around a pencil, and glide the pencil all the way around: you trace an ellipse, where distances to the two pins always add up to r₁ + r₂ = 2a! Move both pins onto the exact same spot (eccentricity e = 0) and you get a Greek circle. Kepler discovered that every planet traces an ellipse with the physical Sun sitting at ONE focal pin—and nothing at all sitting at the empty second focus!',
    foundationalPrinciples: [
      {
        title: 'Constant Two-Focus String Sum (r₁ + r₂ = 2a)',
        explanation:
          'Every point on an ellipse keeps the sum of its distances to Focus 1 and Focus 2 equal to the major axis 2a, generalizing a circle (e = 0) cleanly.',
      },
      {
        title: 'The Sun Occupies One Physical Focus',
        explanation:
          'Planetary orbits are not centered on the Sun; the Sun sits shifted off-center by c = a · e at one focus, creating closest perihelion a(1 − e) and farthest aphelion a(1 + e).',
      },
      {
        title: 'Error Bars Decide Between Models',
        explanation:
          'Because Tycho’s sightings were trustworthy to ±2 arcminutes, Kepler recognized an 8-arcminute circular mismatch as nature falsifying circular orbits.',
      },
    ],
    storyResolution:
      'Refusing to sweep eight tiny arcminutes under the rug unlocked Chapter 1 of cosmic mechanics: planets travel ellipses with the Sun at one focus.',
  },
  'phys-c-7-4': {
    storyTitle: 'Cosmic Detective Chapter 2: Why Mars Whips Past Perihelion and Lingers at Aphelion',
    storyHook:
      'Cracking Mars’s oval track solved only half of Kepler’s Prague mystery: Tycho’s ledger also showed Mars refusing to keep a steady pace, sprinting briskly whenever it swung near the Sun and dawdling lazily out in the cold dark! Searching for a hidden physical push streaming out from the Sun itself, Kepler shaded imaginary pie wedges from the Sun to Mars—and spotted an exact geometric heartbeat.',
    contextWhyItMatters:
      'Kepler’s Equal-Area Law explains Earth’s unequal season lengths, predicts comet flyby speeds, and directly embodies conservation of angular momentum across astrophysics.',
    basicsPlainLanguage:
      'Draw an imaginary tether from the Sun focus to an orbiting planet and shade the sector wedge it sweeps out over any fixed time window—say, 30 days. Near closest approach (perihelion), the tether is short so the planet sprints across a wide arc, carving a short, fat wedge; near farthest retreat (aphelion), the tether is long so the planet drifts across a narrow arc, carving a long, skinny wedge. Measure both shaded areas and they match identically!',
    foundationalPrinciples: [
      {
        title: 'Constant Areal Sweep Rate (ΔA / Δt = Constant)',
        explanation:
          'A line joining the Sun focus to a planet sweeps out equal geometric areas during equal intervals of time anywhere along its elliptical orbit.',
      },
      {
        title: 'Inverse Radius–Speed Balance at Turning Points',
        explanation:
          'At perihelion and aphelion where motion is perpendicular to r, equal triangle areas ½ r v Δt enforce r_peri · v_peri = r_aph · v_aph.',
      },
      {
        title: 'Central Gravity Conserves Angular Momentum',
        explanation:
          'Because solar gravity pulls straight along the Sun-planet line with zero sideways torque, angular momentum L = m · r · v_⊥ stays strictly constant.',
      },
    ],
    storyResolution:
      'Chapter 2 revealed the Sun was no passive spectator: planets speed up close to the Sun focus and slow down far away so every equal tick of the cosmic clock sweeps equal area.',
  },
  'phys-c-7-5': {
    storyTitle: 'Cosmic Detective Chapter 3: The Ten-Year Hunt for the Music of the Spheres',
    storyHook:
      'Even after publishing Mars’s first two laws in 1609, Kepler felt one grand piece of the Clockwork Universe was still missing: each planet obeyed its own ellipse and equal-area clock, yet nothing linked Mercury’s brisk 88-day lap to Jupiter’s majestic 12-year voyage! Amid war, plague, and personal tragedy, Kepler tested ratios for ten more years—until on May 15, 1618, squaring the periods and cubing the distances made the entire solar system sing one chord!',
    contextWhyItMatters:
      'Kepler’s Third Law (T² ∝ a³) lets astronomers weigh distant stars, exoplanet systems, Jupiter’s moons, and supermassive black holes—and gave Isaac Newton the direct clue for 1/r² universal gravity.',
    basicsPlainLanguage:
      'Why does a planet 4 times farther from the Sun than Earth (a = 4 AU) take 8 Earth years instead of 4 to complete one lap? Because outer planets face a double slowdown: their orbital track is 4 times longer AND weaker solar gravity lets them cruise at only half Earth’s speed (1/√4 = ½), taking 4 ÷ ½ = 8 years! Square the period in years (8² = 64) and cube the average distance in AU (4³ = 64), and T² = a³ holds identically from Mercury out past Saturn—snapping every planet onto a single straight line of slope 1 on Descartes’ T²-vs-a³ graph!',
    foundationalPrinciples: [
      {
        title: 'Universal Harmonic Scaling (T² = a³)',
        explanation:
          'For all bodies orbiting our Sun, orbital period squared (in Earth years) equals semi-major axis cubed (in AU), independent of orbital eccentricity or planet mass.',
      },
      {
        title: 'Wider Tracks Combine With Slower Orbital Speeds',
        explanation:
          'Because orbital circumference scales as a while gravitational cruising speed drops as 1/√a, lap time scales as T ∝ a / (1/√a) = a^(3/2).',
      },
      {
        title: 'Linearizing Power Laws Unlocks Inverse-Square Gravity',
        explanation:
          'Plotting T² against a³ on Descartes’ axes produces a straight line whose slope 4π²/(G · M_star) directly proves 1/r² gravity and weighs the central star.',
      },
    ],
    storyResolution:
      'Descartes’ coordinate slopes, Galileo’s accelerating spheres, and Kepler’s T² = a³ planets converged into one breathtaking Clockwork Universe—ready for Newton to unite Earth and sky.',
  },
};

