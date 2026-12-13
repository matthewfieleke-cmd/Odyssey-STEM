import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_2_FORCES_INTERACTIONS: Lesson[] = [
  // P2.1
  buildPhysicsCourseLesson({
    id: 'phys-c-2-1',
    courseCode: 'P2.1',
    unitId: 'phys-m2',
    title: 'Inertia & Newton’s First Law: Why Motion Needs Zero Force',
    subtitle: 'Why Voyager 1 has coasted past 24 billion kilometers at 17 km/s with its main engines shut off since 1980.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS2-2 · Inertia & Balanced Forces (ΣF = 0)',
    prerequisiteIds: ['phys-c-1-6'],
    prerequisites: ['Velocity & acceleration (P1.6)'],
    centralQuestion: 'Does keeping an object moving at steady velocity require a continuous forward push, or zero net force?',
    interactionSummary: 'Balance rightward and leftward pushes in the Force Lab to verify that ΣF = 0 produces zero acceleration—sustaining either rest OR steady cruising.',
    observableOutcome: 'State Newton’s First Law (ΣF = 0 ⇔ a = 0) and explain why everyday sliding objects stop only because hidden friction opposes them.',
    buildDiscover: {
      title: 'Balance Opposing Pushes to Zero Net Force',
      prompt:
        'In the Force Lab, set **Push Right = `12 N`** and slide **Push Left** up to **`12 N`** so {{term:net-force|Net Force}} hits `0 N`. Notice **Accel = `0 m/s²`**: balanced forces mean **constant {{term:velocity|velocity}}**—if the block was already gliding at `5 m/s`, it keeps gliding at `5 m/s` forever!',
      widget: {
        type: 'physics-force-lab',
        mode: 'fbd-net-force',
        initialMassKg: 4,
        initialRightForceN: 12,
        initialLeftForceN: 4,
      },
      insightCallout:
        'Aristotle thought motion naturally dies out unless pushed; Galileo rolled bronze spheres down polished ramps and realized friction—not nature—was the hidden brake!',
    },
    whyItWorks: {
      title: 'Forces Change Velocity—They Do Not Sustain It',
      prompt:
        '{{term:inertia|Inertia}} is matter’s built-in resistance to changing velocity, measured quantitatively by **mass (`m`, in `kg`)**. Whenever all external pushes and pulls cancel to zero {{term:net-force|net force}}, acceleration is identically zero:',
      equation: 'ΣF = 0   ⇔   a = 0   ⇔   v = constant (rest OR steady straight-line cruise)',
      equationCaption: 'Steady highway driving at 100 km/h uses engine thrust strictly to cancel 100% of backward air drag and rolling resistance.',
      workedExample: {
        title: 'Cruising Cargo Elevator Cable Tension',
        problem: 'A 500 kg freight elevator rises upward at a steady 2.5 m/s (g = 9.8 m/s²). How hard must the steel cable pull upward while cruising?',
        steps: [
          {
            expression: 'Steady velocity v = +2.5 m/s  ⇒  acceleration a = 0 m/s²  ⇒  ΣF_y = 0',
            explanation: 'Constant upward velocity requires ZERO net force—NOT extra upward pull!',
          },
          {
            expression: 'F_cable − m g = 0  ⇒  F_cable = (500 kg)(9.8 m/s²) = 4,900 N',
            explanation: 'Cable tension equals downward weight (4,900 N); it only exceeds 4,900 N during the brief startup when speeding up.',
          },
        ],
        takeaway: 'Never confuse velocity with net force: steady motion at 1,000 m/s and sitting parked at 0 m/s both have ΣF = 0.',
      },
      goDeeper: {
        title: 'Newton’s First Law Defines Inertial Reference Frames',
        formula: 'ΣF⃗ = 0  ⇒  dv⃗ / dt = 0   (holds ONLY in non-accelerating inertial frames)',
        body: 'Why isn’t Newton’s First Law just a trivial special case of F = ma with F = 0? Because F = ma only works inside an inertial reference frame! When a bus slams its brakes, an unstrapped backpack slides forward along the aisle with zero horizontal force touching it—proving the braking bus is a non-inertial (accelerating) frame.',
        dimensionalOrEngineeringNote:
          'Automotive seatbelts and cargo tie-downs exist purely to supply the backward force required to decelerate passengers at the same rate as the vehicle frame.',
      },
    },
    yourTurn: {
      title: 'Balance Drag on a Steady-Speed Cyclist',
      prompt: 'A cyclist and bike (total mass `75 kg`) cruise along a flat road at a **constant `9.0 m/s`** against **`45 N`** of backward wind and rolling drag. How many newtons of forward drive force must the rear tire supply?',
      mathInput: {
        prompt: 'Enter the forward drive force in newtons (N):',
        correctAnswer: 45,
        acceptedAnswers: ['45', '45.0'],
        unit: 'N',
        hint: 'Constant 9.0 m/s means a = 0 m/s², so ΣF = F_forward − 45 N = 0.',
        explanation: 'Spot on! Constant velocity means ΣF = 0, so forward tire push must match backward drag at 45 N (mass 75 kg and speed 9.0 m/s are distractors!).',
        misconceptions: [
          {
            value: '675',
            feedback: '675 comes from multiplying mass 75 × speed 9.0 (that is momentum p = mv, in kg·m/s, not force!). Constant velocity needs ΣF = 0, so F = 45 N.',
          },
          {
            value: '0',
            feedback: 'NET force is 0 N, which means the cyclist’s forward push must equal the 45 N backward drag so they cancel to zero.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Deep-Space Thruster Cutoff',
      prompt: 'In empty interstellar space far from any stars or planets, a probe fires its thruster to reach `12,000 m/s` and then shuts the engine completely OFF.',
      quizPrompt: 'What happens to the probe’s speed after the thruster shuts off?',
      options: [
        {
          id: 'a',
          label: 'It gradually coasts to a stop once the thruster push wears off',
          isCorrect: false,
          feedback: 'Force is not "stored fuel" inside an object—in frictionless vacuum, motion never wears off on its own.',
        },
        {
          id: 'b',
          label: 'It continues in a straight line at a constant 12,000 m/s indefinitely',
          isCorrect: true,
          feedback: 'Exactly! With zero external forces in empty space (ΣF = 0), inertia keeps velocity locked at 12,000 m/s forever.',
        },
        {
          id: 'c',
          label: 'It immediately drops to 0 m/s the instant thrust vanishes',
          isCorrect: false,
          feedback: 'Shutting off thrust drops ACCELERATION to 0 m/s², leaving the existing 12,000 m/s velocity untouched.',
        },
        {
          id: 'd',
          label: 'It keeps accelerating slowly because it already has momentum',
          isCorrect: false,
          feedback: 'Momentum keeps velocity steady when ΣF = 0; gaining more speed requires an ongoing net force.',
        },
      ],
    },
  }),

  // P2.2
  buildPhysicsCourseLesson({
    id: 'phys-c-2-2',
    courseCode: 'P2.2',
    unitId: 'phys-m2',
    title: 'Free-Body Diagrams & Newton’s Second Law (a = ΣF / m)',
    subtitle: 'How isolating one object’s force arrows turns tangled ropes, pushes, and weights into one universal prediction engine.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS2-1 · Free-Body Diagrams & F_net = m·a',
    prerequisiteIds: ['phys-c-2-1'],
    prerequisites: ['Inertia & balanced forces (P2.1)'],
    centralQuestion: 'How do multiple forces combine on one object, and how does mass control the resulting acceleration?',
    interactionSummary: 'Vary Push Right, Push Left, and Mass m on the live Free-Body Diagram bench to verify a = ΣF / m in newtons per kilogram.',
    observableOutcome: 'Draw clean free-body diagrams including only forces acting ON the chosen object, and solve a = ΣF / m across horizontal and vertical axes.',
    buildDiscover: {
      title: 'Test Force vs. Mass in the Live FBD Lab',
      prompt:
        'Keep **Mass `m = 4 kg`**, **Push Right = `20 N`**, and **Push Left = `4 N`** on the {{term:free-body-diagram|Free-Body Diagram}} bench: `ΣF = +16 N` accelerates the block at **`+4.0 m/s²`**. Now double **Mass `m` to `8 kg`** and watch acceleration cut cleanly in half to **`+2.0 m/s²`**!',
      widget: {
        type: 'physics-force-lab',
        mode: 'fbd-net-force',
        initialMassKg: 4,
        initialRightForceN: 20,
        initialLeftForceN: 4,
      },
      insightCallout:
        'Golden FBD Rule: draw ONLY external forces acting ON your chosen object—never include "velocity" or "m·a" as extra force arrows!',
    },
    whyItWorks: {
      title: 'Net Force Drives Acceleration; Mass Resists It',
      prompt:
        'One **newton (`1 N = 1 kg·m/s²`)** is the net push needed to accelerate `1 kg` by `1 m/s²`. Summing every external vector arrow on a {{term:free-body-diagram|free-body diagram}} gives {{term:net-force|net force}} `ΣF`, which divides by mass `m` to set {{term:acceleration|acceleration}}:',
      equation: 'a = ΣF / m     ⇔     ΣF = m · a     (1 N = 1 kg · m/s²)',
      equationCaption: 'Acceleration ALWAYS points in the exact direction of net force ΣF—even when velocity points the other way!',
      workedExample: {
        title: 'Two Tugboats Pulling a 2,000 kg Harbor Barge',
        problem: 'Tugboat A pulls east with +5,000 N while water drag and Tugboat B pull west with −2,600 N total on a 2,000 kg barge. Find the barge’s acceleration.',
        steps: [
          {
            expression: 'ΣF_x = (+5,000 N) + (−2,600 N) = +2,400 N (east)',
            explanation: 'Sum all horizontal forces acting ON the barge using + east / − west signs.',
          },
          {
            expression: 'a_x = ΣF_x / m = +2,400 N / 2,000 kg = +1.2 m/s² (east)',
            explanation: 'Divide net force by barge mass: speed toward the east changes by +1.2 m/s every second.',
          },
        ],
        takeaway: 'Vertical forces (upward buoyancy and downward gravity) cancel to ΣF_y = 0 independently while horizontal ΣF_x drives a_x.',
      },
      goDeeper: {
        title: 'Component-by-Component Vector Independence & dp/dt',
        formula: 'ΣF_x = m a_x ,   ΣF_y = m a_y     |     General form: ΣF⃗ = dp⃗ / dt',
        body: 'Because ΣF⃗ = ma⃗ is a vector equation, perpendicular axes never mix: horizontal forces change only horizontal velocity, and vertical forces change only vertical velocity. Newton originally wrote the Second Law as ΣF⃗ = d(mv⃗)/dt, which reduces to m·a⃗ whenever system mass m stays constant—and generalizes seamlessly to rockets shedding exhaust mass!',
        dimensionalOrEngineeringNote:
          'Check every FBD arrow’s physical agent ("Earth pulls block", "floor pushes block", "rope pulls block"); if you cannot name the external object exerting a force, erase that arrow.',
      },
    },
    yourTurn: {
      title: 'Solve Upward Rocket Sled Acceleration',
      prompt: 'A **`5.0 kg`** vertical test probe fires an upward thruster of **`+79 N`** against downward Earth weight **`−49 N`**. What is its upward acceleration **`a`**?',
      mathInput: {
        prompt: 'Enter upward acceleration a in m/s²:',
        correctAnswer: 6,
        acceptedAnswers: ['6', '+6', '6.0'],
        unit: 'm/s²',
        hint: 'First find net upward force ΣF = 79 N − 49 N = 30 N, then divide by mass 5.0 kg.',
        explanation: 'Nailed it! ΣF = 79 − 49 = +30 N upward, so a = 30 N / 5.0 kg = +6.0 m/s².',
        misconceptions: [
          {
            value: '15.8',
            feedback: 'You divided thrust 79 N ÷ 5.0 kg without subtracting downward gravity (−49 N) on the free-body diagram first!',
          },
          {
            value: '30',
            feedback: '30 N is the upward NET FORCE (ΣF). Divide 30 N by mass m = 5.0 kg to get acceleration in m/s².',
          },
        ],
      },
    },
    applyIt: {
      title: 'Which Arrows Belong on a Tossed Ball’s FBD?',
      prompt: 'After leaving a pitcher’s hand, a baseball arcs upward and rightward toward home plate (ignore air drag for this clean check).',
      quizPrompt: 'Which free-body diagram correctly shows ALL forces acting ON the baseball mid-flight?',
      options: [
        {
          id: 'a',
          label: 'Two arrows: a rightward "force of the throw" and downward gravity',
          isCorrect: false,
          feedback: 'Once fingers lose contact with the ball, the pitcher’s hand exerts ZERO force on it—rightward motion continues by pure inertia!',
        },
        {
          id: 'b',
          label: 'Three arrows: forward velocity v, upward lift, and downward gravity',
          isCorrect: false,
          feedback: 'Velocity v is a description of motion, NEVER a force arrow on a free-body diagram.',
        },
        {
          id: 'c',
          label: 'One single arrow: downward gravitational force F_g from Earth',
          isCorrect: true,
          feedback: 'Masterful! With air drag neglected and the hand no longer touching the ball, Earth’s downward gravity is the ONLY force acting on it.',
        },
        {
          id: 'd',
          label: 'Zero arrows at the top of the arc because vertical velocity reaches zero',
          isCorrect: false,
          feedback: 'Earth’s gravity F_g = mg pulls downward with the exact same strength throughout ascent, peak, and descent.',
        },
      ],
    },
  }),

  // P2.3 (Model Lesson: phys-c-2-4 preserved ID!)
  buildPhysicsCourseLesson({
    id: 'phys-c-2-4',
    courseCode: 'P2.3',
    badgeLabel: 'Model Lesson',
    unitId: 'phys-m2',
    title: 'Moving Right While Accelerating Left: The Reversing Cart',
    subtitle: 'Run our signature 2 kg cart experiment, pause right at v = 0, and crush the #1 misconception in introductory physics.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-PS2-1 · Opposing Velocity and Net Force Vectors',
    prerequisiteIds: ['phys-c-2-2'],
    prerequisites: ['Newton’s Second Law a = ΣF/m (P2.2)', 'v(t) graph slopes (P1.6)'],
    centralQuestion: 'How can a cart move rightward while the only horizontal force pulls it leftward—and why doesn’t it stay parked when velocity hits zero?',
    interactionSummary: 'Sketch your v(t) prediction on the 2 kg Reversing Cart workbench, pause at t = 3.0 s (v = 0), resume into leftward reversal, and test early force release.',
    observableOutcome: 'Predict turnaround time t_turn = v₀ / |a|, explain why v = 0 with F ≠ 0 reverses motion, and contrast continuous force with early force cutoff.',
    buildDiscover: {
      title: 'Predict, Pause at t = 3.0 s, & Test Early Release',
      prompt:
        'A **`2 kg`** cart starts moving **right at `+3.0 m/s`** while a fan pulls **left with `−2.0 N`**. Pick your `v(t)` graph prediction, click **Run Experiment** (auto-pauses at `t = 3.0 s` where `v = 0`!), then switch to **Tab 2 (Release Force Early)** to see what happens if the fan shuts off at `t = 1.5 s`!',
      widget: {
        type: 'physics-cart-reversal',
        massKg: 2,
        initialVelocityMs: 3,
        leftForceN: 2,
        defaultReleaseTimeS: 1.5,
      },
      insightCallout:
        'At t = 3.0 s, green velocity v = 0 m/s for an instant, yet red net force (−2 N) and v(t) slope (−1 m/s²) never flinch—pulling the cart smoothly into leftward motion!',
    },
    whyItWorks: {
      title: 'One Unbroken Slope Straight Through v = 0',
      prompt:
        '{{term:net-force|Net force}} sets **how {{term:velocity|velocity}} changes (`dv/dt`)**, never which way the cart already happens to be moving. A constant `−2.0 N` pull on `2.0 kg` produces constant {{term:acceleration|acceleration}} `a = −1.0 m/s²`, subtracting `1.0 m/s` every second seamlessly through zero:',
      equation: 'a = F_net / m = −2 N / 2 kg = −1.0 m/s²   ⇒   v(t) = +3.0 − 1.0 t',
      equationCaption: 'From 0–3 s (v > 0, a < 0) the cart slows down rightward; past 3 s (v < 0, a < 0) the exact same force speeds it up leftward!',
      workedExample: {
        title: 'Turnaround Distance & Early-Cutoff Coasting Speed',
        problem: 'For the 2 kg cart (v₀ = +3.0 m/s, F = −2.0 N), find (a) maximum rightward position x_max at turnaround, and (b) final velocity if the force shuts off early at t = 1.5 s.',
        steps: [
          {
            expression: 'Turnaround (v = 0 at t = 3.0 s): x_max = (3.0)(3.0) + ½(−1.0)(3.0)² = 9.0 − 4.5 = +4.5 m',
            explanation: 'The cart glides +4.5 m right before reversing back toward x = 0 m at t = 6.0 s.',
          },
          {
            expression: 'Force shut off at t = 1.5 s: v(1.5) = +3.0 + (−1.0)(1.5) = +1.5 m/s forever!',
            explanation: 'Once F drops to 0 N, a = 0 m/s² and the cart coasts rightward at +1.5 m/s without ever turning around.',
          },
        ],
        takeaway: 'A constant force opposing initial velocity acts like an invisible spring/gravity boomerang: slow down → momentary zero → reverse!',
      },
      goDeeper: {
        title: 'Phase-Space Trajectory & Non-Conservative Friction Contrast',
        formula: 'Constant F: W = F Δx (reversible turnaround)   vs.   Kinetic Friction: f_k = −μ_k N · sgn(v)',
        body: 'Notice the crucial difference when you toggle Track Friction ON in the lab: a fan or gravity keeps pulling −2 N even at v = 0, driving reversal; kinetic friction, by contrast, only opposes relative sliding and vanishes once v = 0 (unless an active pull exceeds static grip). Distinguishing active conservative forces from passive dissipative friction prevents endless sign errors in mechanics.',
        dimensionalOrEngineeringNote:
          'This exact 1D equation governs vertical ball tosses (g = −9.8 m/s²), magnetic eddy-current brakes, and spacecraft retro-burns.',
      },
    },
    yourTurn: {
      title: 'Predict Turnaround Time for a Faster Launch',
      prompt: 'Suppose the **`2.0 kg`** frictionless cart is launched **right at `v₀ = +6.0 m/s`** against a steady **`−3.0 N` leftward fan force**. At what time **`t`** (in seconds) does the cart momentarily reach `v = 0` and reverse?',
      mathInput: {
        prompt: 'Enter turnaround time t in seconds (s):',
        correctAnswer: 4,
        acceptedAnswers: ['4', '4.0'],
        unit: 's',
        hint: 'First compute acceleration a = −3.0 N / 2.0 kg = −1.5 m/s², then solve 0 = +6.0 − 1.5 t.',
        explanation: 'Exact! Acceleration is a = −3.0 / 2.0 = −1.5 m/s², taking t = 6.0 / 1.5 = 4.0 s to bleed off all +6.0 m/s of rightward velocity.',
        misconceptions: [
          {
            value: '2',
            feedback: 'You divided v₀ = 6.0 by force 3.0 N without dividing force by mass m = 2.0 kg first! Acceleration is −1.5 m/s², so t = 6.0 / 1.5 = 4.0 s.',
          },
          {
            value: '3',
            feedback: '3.0 s was for v₀ = +3 m/s and a = −1 m/s²; here a = −3.0 N / 2.0 kg = −1.5 m/s² from v₀ = +6.0 m/s, giving t = 4.0 s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Cutting Off the Leftward Force Before Turnaround',
      prompt: 'In our `2 kg` cart experiment (`v₀ = +3.0 m/s`, `a = −1.0 m/s²`), an experimenter switches the leftward fan **OFF at `t = 2.0 s`** on the frictionless track.',
      quizPrompt: 'What does the cart do for all times AFTER `t = 2.0 s`?',
      options: [
        {
          id: 'a',
          label: 'It still finishes slowing to a stop at t = 3.0 s from leftover braking',
          isCorrect: false,
          feedback: 'Braking stops the exact instant net force hits zero—there is no "leftover deceleration" without force!',
        },
        {
          id: 'b',
          label: 'It immediately reverses and glides leftward at −1.0 m/s',
          isCorrect: false,
          feedback: 'At t = 2.0 s, v = +3.0 − 2.0 = +1.0 m/s (still moving right!), and zero force cannot flip its sign.',
        },
        {
          id: 'c',
          label: 'It speeds back up to its original +3.0 m/s',
          isCorrect: false,
          feedback: 'Velocity has no "memory" of +3.0 m/s; with ΣF = 0, it keeps whatever velocity it had at t = 2.0 s.',
        },
        {
          id: 'd',
          label: 'It coasts rightward forever at a steady +1.0 m/s',
          isCorrect: true,
          feedback: 'Bullseye! At t = 2.0 s its velocity is +3.0 + (−1.0)(2.0) = +1.0 m/s, and shutting off the fan locks a = 0 m/s² thereafter.',
        },
      ],
    },
  }),

  // P2.4 (phys-c-2-5 preserved ID!)
  buildPhysicsCourseLesson({
    id: 'phys-c-2-5',
    courseCode: 'P2.4',
    unitId: 'phys-m2',
    title: 'Newton’s Third Law: Equal & Opposite Force Pairs',
    subtitle: 'When a 90-ton locomotive bumps a tiny 1-gram June bug, which one feels the bigger impact force? Prepare for a surprise.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS2-1 · Action–Reaction Interaction Pairs',
    prerequisiteIds: ['phys-c-2-2'],
    prerequisites: ['Free-body diagrams & a = ΣF/m (P2.2)'],
    centralQuestion: 'If every push creates an equal and opposite push back, why don’t all forces in the universe cancel out to zero motion?',
    interactionSummary: 'Push an 8 kg skater and a 2 kg skater apart in the Third-Law Inspector to compare equal forces against 4:1 accelerations.',
    observableOutcome: 'Identify true Third-Law force pairs (F_AonB = −F_BonA acting on different objects) and explain why unequal masses suffer wildly unequal accelerations.',
    buildDiscover: {
      title: 'Compare Forces vs. Accelerations on Two Skaters',
      prompt:
        'Slide the **Spring Push Force** in the Third-Law Inspector from `8 N` up to `32 N`. Both the **`8 kg` Heavy Skater** and **`2 kg` Light Skater** feel the **exact same force** (`−32 N` and `+32 N`)—yet the `2 kg` skater shoots away at **`4×` the acceleration**!',
      widget: {
        type: 'physics-force-lab',
        mode: 'third-law',
      },
      insightCallout:
        'Why don’t F_AonB and F_BonA cancel? Because they live on TWO DIFFERENT free-body diagrams! Only forces acting on the SAME object can cancel.',
    },
    whyItWorks: {
      title: 'One Interaction, Two Equal Ends, Different Masses',
      prompt:
        'Forces never appear alone: every force is one half of a two-body interaction (`A` pushes `B` while `B` pushes `A` back simultaneously, with identical strength and opposite direction). Dividing that shared force magnitude `F` by each object’s own mass explains the bug-vs-train puzzle:',
      equation: 'F_A on B = −F_B on A     ⇒     |a_light| / |a_heavy| = m_heavy / m_light',
      equationCaption: 'The June bug and locomotive feel IDENTICAL impact force F—the bug splatters because F / 0.001 kg is huge while F / 90,000 kg is tiny!',
      workedExample: {
        title: 'Astronaut Pushing Off a Heavy Satellite',
        problem: 'During a spacewalk, an 80 kg astronaut pushes a 400 kg satellite eastward with +160 N. Find the force and acceleration experienced by each.',
        steps: [
          {
            expression: 'F_on_satellite = +160 N (east)   ⇒   a_sat = +160 / 400 = +0.40 m/s²',
            explanation: 'The massive 400 kg satellite accelerates gently eastward.',
          },
          {
            expression: 'F_on_astronaut = −160 N (west)   ⇒   a_astro = −160 / 80 = −2.0 m/s²',
            explanation: 'Equal −160 N reaction push accelerates the 5× lighter astronaut 5× faster (−2.0 m/s² westward)!',
          },
        ],
        takeaway: 'Every swimmer, sprinter, bird wing, and rocket moves forward by pushing water, track, air, or exhaust backward!',
      },
      goDeeper: {
        title: 'Third-Law Symmetry Seeds Conservation of Momentum',
        formula: 'F_12 + F_21 = 0   ⇒   dp₁/dt + dp₂/dt = d(p₁ + p₂)/dt = 0',
        body: 'Newton’s Third Law is far deeper than contact mechanics—it expresses translational symmetry of empty space! Because F_1on2(t) = −F_2on1(t) at every microsecond of a collision, integrating both forces over contact time Δt guarantees Δp₁ = −Δp₂, proving that isolated collisions strictly conserve total momentum (Module 3).',
        dimensionalOrEngineeringNote:
          'Swap-the-nouns test for true Third-Law pairs: the partner of "Earth’s gravity pulls book down" is ALWAYS "Book’s gravity pulls Earth up"—NEVER the table’s normal force!',
      },
    },
    yourTurn: {
      title: 'Compute Recoil Acceleration of a Heavy Cart',
      prompt: 'A compressed spring between a **`10 kg` cart** and a **`2.0 kg` cart** pushes the `2.0 kg` cart rightward at **`+15 m/s²`**. What is the magnitude of the **`10 kg` cart’s** leftward acceleration?',
      mathInput: {
        prompt: 'Enter the 10 kg cart’s acceleration magnitude in m/s²:',
        correctAnswer: 3,
        acceptedAnswers: ['3', '3.0', '-3', '-3.0'],
        unit: 'm/s²',
        hint: 'First find the spring force F = (2.0 kg)(15 m/s²) = 30 N; by the Third Law, that exact 30 N pushes the 10 kg cart!',
        explanation: 'Spot on! F = (2.0 kg)(15 m/s²) = 30 N on both carts, so the 10 kg cart accelerates at 30 N / 10 kg = 3.0 m/s² leftward.',
        misconceptions: [
          {
            value: '15',
            feedback: 'The FORCES (30 N) are equal, not the accelerations! A 5× heavier cart accelerates at 1/5 the rate: 15 ÷ 5 = 3.0 m/s².',
          },
          {
            value: '30',
            feedback: '30 N is the shared interaction force between the carts; divide 30 N by the heavy cart’s 10 kg mass.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Spot the True Newton’s Third-Law Partner',
      prompt: 'A heavy physics textbook rests motionlessly on a flat wooden desk.',
      quizPrompt: 'Earth’s gravity pulls downward on the textbook with `20 N`. What is the exact Newton’s Third-Law reaction partner to that `20 N` gravitational pull?',
      options: [
        {
          id: 'a',
          label: 'The textbook’s own gravity pulling upward on the entire planet Earth with 20 N',
          isCorrect: true,
          feedback: 'Bravo! Swap the two actors ("Earth pulls book down" ↔ "Book pulls Earth up"): same gravitational interaction, two different objects!',
        },
        {
          id: 'b',
          label: 'The wooden desk pushing upward on the textbook with a 20 N normal force',
          isCorrect: false,
          feedback: 'Classic trap! Upward normal force and downward weight both act on the SAME book (First/Second Law balance)—if you yank the desk away, gravity stays while normal force vanishes!',
        },
        {
          id: 'c',
          label: 'The textbook pressing downward on the wooden desk with 20 N',
          isCorrect: false,
          feedback: 'That contact push pairs with "desk pushes book up"—both are contact forces, whereas gravity pairs with gravity.',
        },
        {
          id: 'd',
          label: 'Air pressure pressing downward on the top cover of the textbook',
          isCorrect: false,
          feedback: 'Air pressure is a separate fluid-contact interaction with the atmosphere, unrelated to Earth–book gravitation.',
        },
      ],
    },
  }),

  // P2.5 (phys-c-2-6 preserved ID!)
  buildPhysicsCourseLesson({
    id: 'phys-c-2-6',
    courseCode: 'P2.5',
    unitId: 'phys-m2',
    title: 'Mass, Weight, Normal Force & Inclined Ramps',
    subtitle: 'Why a bathroom scale lies whenever an elevator accelerates—and why tilting a ramp shrinks normal force while pulling downhill.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 2.5 Apparent Weight, Normal Force & Inclines',
    prerequisiteIds: ['phys-c-2-2'],
    prerequisites: ['Free-body diagrams & ΣF = ma (P2.2)'],
    centralQuestion: 'Why isn’t normal force always equal to mg—and what does a bathroom scale actually measure?',
    interactionSummary: 'Inspect vertical F_N and F_g balance in the Force Lab and analyze elevator apparent weight plus tilted ramp components.',
    observableOutcome: 'Distinguish invariant mass (kg) from local weight (mg), compute elevator apparent weight F_N = m(g + a_y), and resolve ramp gravity into mg sin θ and mg cos θ.',
    buildDiscover: {
      title: 'Inspect Normal Force & Weight on the FBD Bench',
      prompt:
        'Vary **Mass `m`** from `1 kg` to `10 kg` in the {{term:free-body-diagram|Force Lab}} and watch upward {{term:normal-force|Normal Force (`F_N`)}} adjust automatically to match downward Weight (`F_g = mg`) on a flat, non-accelerating floor. What happens when the floor itself accelerates upward or tilts?',
      widget: {
        type: 'physics-force-lab',
        mode: 'fbd-net-force',
        initialMassKg: 6,
        initialRightForceN: 0,
        initialLeftForceN: 0,
      },
      insightCallout:
        'A bathroom scale NEVER reads your weight mg directly—it reads how hard its spring pushes UP on your shoes (the normal force F_N)!',
    },
    whyItWorks: {
      title: 'Elevator Apparent Weight & Ramp Vector Split',
      prompt:
        '**Mass (`m`, kg)** counts matter and stays identical on Earth, Mars, or in orbit; **weight (`F_g = mg`, N)** is local {{term:gravity|gravitational pull}}. Applying `ΣF = ma` vertically in an elevator—or tilted along a frictionless ramp of angle `θ`—shows how {{term:normal-force|normal force}} adapts:',
      equation: 'Elevator: F_N = m(g + a_y)     |     Ramp: F_∥ = m g sin θ ,  F_N = m g cos θ',
      equationCaption: 'Accelerating upward (a_y > 0) makes you feel heavier; at θ = 0° cos 0° = 1 (F_N = mg), and at θ = 90° sin 90° = 1 (pure free fall!).',
      workedExample: {
        title: 'Scale Reading in an Upward-Accelerating Elevator',
        problem: 'A 60 kg student stands on a scale (calibrated in newtons) as an elevator accelerates upward at a_y = +2.2 m/s² (use g = 9.8 m/s²). What does the scale read?',
        steps: [
          {
            expression: 'ΣF_y = F_N − m g = m a_y   ⇒   F_N = m (g + a_y)',
            explanation: 'Upward normal force must BOTH support weight mg AND provide +m·a_y upward acceleration!',
          },
          {
            expression: 'F_N = 60 kg × (9.8 + 2.2) m/s² = 60 × 12.0 = 720 N   (vs. 588 N at rest)',
            explanation: 'The student feels ~22% heavier during upward acceleration; if the cable snapped (a_y = −g), F_N = 0 N (weightlessness!).',
          },
        ],
        takeaway: 'Check θ → 0° on every ramp problem: sin 0° = 0 (zero downhill slide) and cos 0° = 1 (F_N = mg) instantly catches swapped trig functions!',
      },
      goDeeper: {
        title: 'Rotating Axes Parallel & Perpendicular to an Incline',
        formula: 'a_downhill = F_∥ / m = (m g sin θ) / m = g sin θ   (mass m cancels!)',
        body: 'Why rotate x and y axes to align with a tilted ramp? Because the crate is constrained to slide strictly along the ramp surface (a_⊥ = 0)! Only gravity needs to be split into sin θ and cos θ components, immediately revealing Galileo’s ramp secret: slowing free fall down to g sin θ let him time gravity with water clocks before stopwatches existed.',
        dimensionalOrEngineeringNote:
          'On Mars (g = 3.72 m/s²) an astronaut’s 80 kg suit has only 298 N of weight, yet still carries all 80 kg of horizontal inertia when stopping or turning corners!',
      },
    },
    yourTurn: {
      title: 'Downhill Acceleration on a 30° Ice Ramp',
      prompt: 'A sled (`m = 40 kg`) glides down a frictionless **`30°`** icy slope where `sin 30° = 0.50` and **`g = 9.8 m/s²`**. What is its downhill acceleration in `m/s²`?',
      mathInput: {
        prompt: 'Enter downhill acceleration a = g sin(30°) in m/s²:',
        correctAnswer: 4.9,
        acceptedAnswers: ['4.9', '4.90'],
        unit: 'm/s²',
        hint: 'Mass cancels out: multiply g = 9.8 m/s² by sin(30°) = 0.50.',
        explanation: 'Clean! Downhill pull mg sin(30°) divided by m leaves a = 9.8 × 0.50 = 4.9 m/s²—half of vertical free fall.',
        misconceptions: [
          {
            value: '196',
            feedback: '196 N is the downhill FORCE (40 × 9.8 × 0.5 = 196 N). Divide by mass 40 kg to get acceleration: 196 / 40 = 4.9 m/s².',
          },
          {
            value: '8.5',
            feedback: '8.5 m/s² used cos(30°) ≈ 0.866 instead of sin(30°) = 0.50! Check θ = 0°: downhill acceleration must vanish on flat ground, so use sin θ.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Braking at the Top Floor in an Elevator',
      prompt: 'An elevator is moving **UPWARD**, and as it approaches the 20th floor it **slows down** smoothly to a stop.',
      quizPrompt: 'While the upward-moving elevator is slowing down, how does a bathroom scale reading `F_N` compare to your normal weight `mg`?',
      options: [
        {
          id: 'a',
          label: 'F_N > mg because the elevator is still moving upward',
          isCorrect: false,
          feedback: 'Scale readings depend on ACCELERATION a_y, not velocity direction! Moving up while slowing down means a_y points DOWNWARD.',
        },
        {
          id: 'b',
          label: 'F_N < mg because acceleration points downward while braking upward motion',
          isCorrect: true,
          feedback: 'Spot on! Slowing down while moving upward gives negative a_y, so F_N = m(g + a_y) drops below mg—that brief "light stomach" feeling at the top floor!',
        },
        {
          id: 'c',
          label: 'F_N = mg because gravity g did not change',
          isCorrect: false,
          feedback: 'True weight mg stays fixed, but the scale reads normal force F_N, which drops whenever the floor accelerates downward underneath you.',
        },
        {
          id: 'd',
          label: 'F_N = 0 N whenever an elevator brakes',
          isCorrect: false,
          feedback: 'F_N hits 0 N only in pure free fall (a_y = −9.8 m/s²); gentle elevator braking (~1–2 m/s²) merely trims F_N by 10–20%.',
        },
      ],
    },
  }),

  // P2.6 (Integrated Explorer Lab: exp-physics-mars-lander!)
  buildPhysicsCourseLesson({
    id: 'exp-physics-mars-lander',
    courseCode: 'P2.6',
    track: 'explorer',
    badgeLabel: 'P2.6 · Explorer Lab',
    unitId: 'phys-m2',
    title: 'Powered Descent on Mars: Thrust vs. Gravity',
    subtitle: 'Pilot a 1,000 kg spacecraft through Mars’s final 300 meters and see why matching gravity is a recipe for a 30 m/s crash.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS2-2 · Net Braking Force & Retro-Burn Kinematics',
    prerequisiteIds: ['phys-c-2-4', 'phys-c-2-6'],
    prerequisites: ['Reversing motion & braking (P2.3)', 'Weight on planets (P2.5)'],
    centralQuestion: 'How do rocket engines balance upward thrust against Martian gravity so a falling lander touches down gently instead of crashing?',
    interactionSummary: 'Tune Upward Thrust and Burn Start Altitude in the Mars Lander simulator to brake a 1,000 kg capsule to ≤ 5.5 m/s without floating back into space.',
    observableOutcome: 'Explain why upward thrust must EXCEED downward weight mg to brake a descending craft, and calculate minimum retro-burn altitude using F_net = T − mg.',
    buildDiscover: {
      title: 'Pilot the Mars Retro-Burn Touchdown',
      prompt:
        'Your `1,000 kg` lander plunges downward at `30 m/s` toward Mars (`F_g = 3,720 N`). Adjust **Upward {{term:thrust|Thrust}}** and **Burn Altitude** (try **`6,200 N`** starting near **`200 m`**), then tap **Test Descent**! Watch the Force Tug-of-War bars show why {{term:net-force|net force}} must point **UP** to brake downward {{term:velocity|velocity}}.',
      widget: {
        type: 'mars-lander',
        initialThrust: 3400,
        initialBurnAltitude: 160,
        promptHint: 'Notice at 3,400 N (< 3,720 N) the lander still speeds UP downward! Raise thrust above 3,720 N (around 6,200 N near 200 m) for a feather-soft landing.',
      },
      insightCallout:
        'If upward thrust merely EQUALS Mars weight (3,720 N), net force is ZERO—so {{term:inertia|inertia}} keeps the lander plunging at 30 m/s straight into the crater!',
    },
    whyItWorks: {
      title: 'Upward Net Force Subtracts Downward Speed',
      prompt:
        'On Mars (`g_Mars = 3.72 m/s²`), {{term:gravity|gravity}} pulls a `1,000 kg` craft down with `3,720 N`. Firing upward {{term:thrust|thrust}} `T > 3,720 N` creates an upward {{term:net-force|net force}} and upward {{term:acceleration|acceleration}} `a` that bleeds off downward speed over burn height `h`:',
      equation: 'F_net = T − m g_Mars = m · a     and     0 = v₀² − 2 a h',
      equationCaption: 'At T = 6,200 N, F_net = +2,480 N gives a = +2.48 m/s² upward—needing h = 30² / (2 × 2.48) ≈ 181.5 m to stop!',
      workedExample: {
        title: 'Computing Exact Suicide-Burn Trigger Altitude',
        problem: 'A 1,000 kg Mars lander falls at v₀ = 30 m/s downward. If its retro-engines deliver T = 6,720 N against Mars weight 3,720 N, find the minimum burn altitude h to reach v = 0 m/s right at the surface.',
        steps: [
          {
            expression: 'F_net = 6,720 N − 3,720 N = +3,000 N   ⇒   a = 3,000 N / 1,000 kg = +3.0 m/s²',
            explanation: 'Upward net force opposes downward motion, trimming 3.0 m/s of descent speed every second (10 s burn).',
          },
          {
            expression: '0 = (30)² − 2(3.0) h   ⇒   6 h = 900   ⇒   h = 150 m',
            explanation: 'Igniting below 150 m impacts hard; igniting right near 150–165 m lands softly at ≤ 5.5 m/s!',
          },
        ],
        takeaway: 'Every automated planetary lander (Perseverance, Chang’e, Falcon 9 boosters) pairs radar altimeters with Newton’s Second Law in real time.',
      },
      goDeeper: {
        title: 'Variable-Mass Dynamics & the Tsiolkovsky Rocket Equation',
        formula: 'Δv = v_exhaust · ln( m₀ / m_f ) − g · t_burn',
        body: 'In a real powered descent, blasting hot propellant downward continuously shrinks spacecraft mass m(t), causing upward acceleration T/m(t) to climb even at fixed thrust while gravity steals g·t_burn of "gravity loss." That is why flight computers favor late, high-thrust burns rather than hovering wastefully high above the surface.',
        dimensionalOrEngineeringNote:
          'Constant-mass F = ma stays accurate within ~5% when burned propellant Δm is small compared to dry lander mass m₀ and thin Martian atmospheric drag (~610 Pa) is negligible.',
      },
    },
    yourTurn: {
      title: 'Calculate Upward Braking Acceleration on Mars',
      prompt: 'A **`1,000 kg`** Mars capsule (`F_g = 3,720 N` downward) fires its retro-rockets upward with **`5,720 N`** of thrust. What is its upward braking acceleration in `m/s²`?',
      mathInput: {
        prompt: 'Enter upward acceleration a = (T − F_g) / m in m/s²:',
        correctAnswer: 2,
        acceptedAnswers: ['2', '+2', '2.0'],
        unit: 'm/s²',
        hint: 'Subtract downward Mars weight 3,720 N from upward thrust 5,720 N, then divide by 1,000 kg.',
        explanation: 'Mission ace! F_net = 5,720 − 3,720 = +2,000 N upward; dividing by 1,000 kg gives +2.0 m/s² of braking acceleration.',
        misconceptions: [
          {
            value: '5.72',
            feedback: 'Don’t forget Mars gravity pulling downward with 3,720 N! Subtract 5,720 − 3,720 = 2,000 N before dividing by 1,000 kg.',
          },
          {
            value: '2000',
            feedback: '2,000 N is the upward NET FORCE. Divide by lander mass 1,000 kg to find acceleration in m/s².',
          },
        ],
      },
    },
    applyIt: {
      title: 'What If Thrust Equals Gravity Mid-Fall?',
      prompt: 'While falling downward toward Mars at `25 m/s`, a `1,000 kg` lander throttles its engines to **exactly `3,720 N`** (matching Mars’s `3,720 N` downward pull).',
      quizPrompt: 'What happens to the lander immediately after setting thrust to `3,720 N`?',
      options: [
        {
          id: 'a',
          label: 'It stops instantly in mid-air and hovers safely above the ground',
          isCorrect: false,
          feedback: 'Equal forces give ΣF = 0, which stops ACCELERATION—not existing 25 m/s downward velocity! Hovering requires reaching v = 0 FIRST.',
        },
        {
          id: 'b',
          label: 'It slows down gradually and touches down gently',
          isCorrect: false,
          feedback: 'Slowing downward motion requires an UPWARD net force (T > 3,720 N); at T = 3,720 N, acceleration is zero.',
        },
        {
          id: 'c',
          label: 'It keeps descending at a constant 25 m/s straight into a hard crash',
          isCorrect: true,
          feedback: 'Sharp physics instinct! Balanced forces (ΣF = 0) lock velocity at its current 25 m/s downward—braking demands T > 3,720 N!',
        },
        {
          id: 'd',
          label: 'It reverses upward and climbs back toward orbit',
          isCorrect: false,
          feedback: 'Climbing back upward would require T > 3,720 N sustained long enough to erase 25 m/s downward speed and accelerate up.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Orbital Free Fall (P2.8)',
        bridgeTitle: 'Next Stop: Stay Up Forever Without Burning Fuel',
        explanation:
          'Retro-thrusters fight gravity head-on using fuel; in P2.8 you will see how sideways velocity lets satellites fall around a planet forever with engines off.',
        targetLessonId: 'physics-orbit',
      },
      {
        targetSubjectId: 'ee',
        targetConcept: 'Solar & Battery Spacecraft Power',
        bridgeTitle: 'Powering Mars Rovers After Touchdown',
        explanation:
          'Once safely on Martian soil, solar arrays and lithium battery buses budget watts carefully through dusty afternoons.',
        targetLessonId: 'ee-c-5-4',
      },
    ],
  }),

  // P2.7 (phys-c-2-7 preserved ID!)
  buildPhysicsCourseLesson({
    id: 'phys-c-2-7',
    courseCode: 'P2.7',
    unitId: 'phys-m2',
    title: 'Static vs. Kinetic Friction: Grip, Thresholds & Skids',
    subtitle: 'Why pushing a heavy couch takes a harder shove to break loose than to keep sliding—and why anti-lock brakes stop cars shorter than locked skids!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 2.6 Static Inequality vs. Kinetic Friction',
    prerequisiteIds: ['phys-c-2-6'],
    prerequisites: ['Normal force F_N (P2.5)'],
    centralQuestion: 'Why does static friction use an inequality (f_s ≤ μ_s F_N), and how does rolling tire grip actually propel a car forward?',
    interactionSummary: 'Ramp Push Right smoothly in the Friction Lab to watch static friction match your push newton-for-newton until breaking loose into kinetic sliding.',
    observableOutcome: 'Distinguish adaptive static friction (f_s ≤ μ_s F_N) from kinetic sliding friction (f_k = μ_k F_N) and compute breakaway vs. sliding acceleration.',
    buildDiscover: {
      title: 'Find the Exact Static Breakaway Threshold',
      prompt:
        'In the {{term:friction|Static & Kinetic Friction Lab}} (`m = 5 kg`, `F_N = 49 N`, `μ_s = 0.40`), slowly slide **Push Right** from `5 N` to `15 N` and then past **`20 N`**. Notice below `19.6 N` static friction matches your push exactly (`Net Force = 0 N`)—then above `19.6 N` the block breaks loose and accelerates!',
      widget: {
        type: 'physics-force-lab',
        mode: 'friction-block',
        initialMassKg: 5,
        initialRightForceN: 12,
        initialFrictionMu: 0.4,
      },
      insightCallout:
        'Never plug μ_s F_N blindly into equations! If μ_s F_N = 20 N and you push gently with 8 N, static friction is ONLY 8 N—otherwise a 20 N friction push would launch the crate backward across the room!',
    },
    whyItWorks: {
      title: 'Microscopic Interlocking Peaks: Static Grip Beats Sliding Skid',
      prompt:
        'At the atomic scale, "smooth" surfaces look like jagged mountain ranges whose contact peaks weld slightly until sheared apart. Pressing harder together (larger {{term:normal-force|normal force `F_N`}}) multiplies contact grip, with static peak `μ_s` almost always exceeding sliding `μ_k`:',
      equation: 'Static: f_s ≤ μ_s F_N     |     Kinetic (sliding): f_k = μ_k F_N     (μ_s > μ_k)',
      equationCaption: 'Static friction prevents relative slipping (enabling walking & rolling tires!); kinetic friction opposes active sliding.',
      workedExample: {
        title: 'Does the 10 kg Crate Move—and How Fast If Shoved Harder?',
        problem: 'A 10 kg crate sits on a level warehouse floor (F_N = 98 N, μ_s = 0.50, μ_k = 0.30). Find friction for (a) a 35 N push, and (b) acceleration for a 69 N push.',
        steps: [
          {
            expression: 'f_s,max = μ_s F_N = 0.50 × 98 N = 49 N  ⇒  At 35 N push (< 49 N): f_s = 35 N, a = 0 m/s²',
            explanation: '35 N cannot break the 49 N static threshold, so static friction matches 35 N and the crate stays put.',
          },
          {
            expression: 'At 69 N push (> 49 N): slides!  f_k = 0.30 × 98 = 29.4 N  ⇒  a = (69 − 29.4) / 10 = 3.96 m/s²',
            explanation: 'Once sliding starts, friction drops to kinetic f_k = 29.4 N, giving rapid +3.96 m/s² acceleration.',
          },
        ],
        takeaway: 'Anti-lock brakes (ABS) pulse brake pressure rapidly to keep tires rolling at the rolling-contact static peak μ_s rather than skidding at weaker μ_k!',
      },
      goDeeper: {
        title: 'Amontons’ Area Independence & Angle of Repose tan θ_c = μ_s',
        formula: 'Ramp breakaway angle: m g sin θ_c = μ_s (m g cos θ_c)   ⇒   tan θ_c = μ_s',
        body: 'Why doesn’t apparent surface area A appear in f = μ F_N? Turning a brick onto its narrow edge shrinks apparent area, which increases local pressure P = F_N / A proportionally, flattening microscopic asperities until the TRUE microscopic contact area ends up nearly unchanged! Tilting a board until a block just slips gives μ_s = tan θ_c directly with zero scales needed.',
        dimensionalOrEngineeringNote:
          'Soft, sticky racing slicks violate strict area independence because viscoelastic rubber conforms into road texture, boosting effective μ_s above 1.2.',
      },
    },
    yourTurn: {
      title: 'Calculate Kinetic Friction Force During a Slide',
      prompt: 'A **`20 kg`** curling stone slides across rough ice (`g = 9.8 m/s²`, so **`F_N = 196 N`**) with coefficient of kinetic friction **`μ_k = 0.10`**. What magnitude of kinetic friction force opposes its slide?',
      mathInput: {
        prompt: 'Enter kinetic friction f_k in newtons (N):',
        correctAnswer: 19.6,
        acceptedAnswers: ['19.6', '19.60'],
        tolerance: 0.1,
        unit: 'N',
        hint: 'Multiply μ_k = 0.10 by normal force F_N = 196 N.',
        explanation: 'Spot on! f_k = μ_k F_N = 0.10 × 196 N = 19.6 N (giving a gentle braking acceleration of −0.98 m/s²).',
        misconceptions: [
          {
            value: '2',
            feedback: 'You multiplied μ_k (0.10) by mass (20 kg) instead of normal force F_N = m·g = 196 N!',
          },
          {
            value: '196',
            feedback: '196 N is the vertical normal force F_N; multiply by μ_k = 0.10 to find horizontal kinetic friction.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Which Way Does Static Friction Push Your Car Tires?',
      prompt: 'A rear-wheel-drive car accelerates **EASTWARD** away from a green stoplight without spinning or skidding its tires.',
      quizPrompt: 'Which force actually pushes the car EASTWARD, and in what direction?',
      options: [
        {
          id: 'a',
          label: 'Kinetic friction from the road pushing westward against the car',
          isCorrect: false,
          feedback: 'Rolling without skidding means the bottom tire patch is momentarily stationary against the asphalt (static, not kinetic!), and a westward net force could never accelerate the car east.',
        },
        {
          id: 'b',
          label: 'The car’s internal engine pushing directly on its own chassis',
          isCorrect: false,
          feedback: 'Internal forces cancel by Newton’s Third Law—park the same revving car on frictionless wet ice and it goes nowhere!',
        },
        {
          id: 'c',
          label: 'Normal force from the flat road tilting eastward',
          isCorrect: false,
          feedback: 'On a flat horizontal road, normal force points strictly straight up (perpendicular to the pavement).',
        },
        {
          id: 'd',
          label: 'Static friction from the road pushing EASTWARD on the tire contact patch',
          isCorrect: true,
          feedback: 'Brilliant! Spinning tires try to shove the road pavement WESTWARD; by Newton’s Third Law, static road grip pushes the tires EASTWARD!',
        },
      ],
    },
  }),

  // P2.8 (Integrated Flagship Lab: physics-orbit!)
  buildPhysicsCourseLesson({
    id: 'physics-orbit',
    courseCode: 'P2.8',
    track: 'flagship',
    badgeLabel: 'P2.8 · Flagship Lab',
    unitId: 'phys-m2',
    title: 'Centripetal Force, Universal Gravitation & Orbits',
    subtitle: 'Fire Newton’s mountain-top cannonball to discover why astronauts float in 89% gravity—falling around Earth every 92.4 minutes without fuel.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 3.1 Centripetal Acceleration & Universal Gravitation',
    prerequisiteIds: ['phys-c-1-8', 'phys-c-2-6'],
    prerequisites: ['2D projectile motion (P1.8)', 'Newton’s Second Law (P2.2)'],
    centralQuestion: 'Why does a satellite stay in orbit around Earth without ever running out of fuel or falling straight into the ground?',
    interactionSummary: 'Fire Newton’s Cannonball from 400 km altitude across suborbital (5.5 km/s), circular (7.67 km/s), elliptical (9.3 km/s), and escape (11.2 km/s) speeds.',
    observableOutcome: 'Equate centripetal force mv²/r with universal gravitation GMm/r² to derive orbital speed v = √(GM/r) and explain weightlessness as perpetual free fall.',
    buildDiscover: {
      title: 'Fire Newton’s Mountain-Top Cannonball',
      prompt:
        'At `400 km` altitude, Earth’s {{term:gravity|gravity}} is still **89% as strong** as under your shoes! Test all four presets in Newton’s Cannonball Lab: `5.5 km/s` (crashes), **`7.67 km/s`** (circular {{term:orbit|orbit}}—{{term:free-fall|free fall}} matching Earth’s curve!), `9.3 km/s` (ellipse), and `11.2 km/s` ({{term:escape-velocity|escape velocity}}).',
      widget: {
        type: 'physics-sim',
        initialVelocity: 7.67,
        altitudeKm: 400,
        showVectors: true,
        promptHint: 'Watch the green tangent velocity arrow stay perpendicular to the red inward gravity arrow in circular orbit at 7.67 km/s!',
      },
      insightCallout:
        'There is NO "centrifugal outward force" on an orbiting satellite—only inward gravity supplying the {{term:centripetal-acceleration|centripetal acceleration}} v²/r needed to bend straight-line inertia into a circle!',
    },
    whyItWorks: {
      title: 'Inward Gravity Supplies Centripetal Bending (mv²/r = GMm/r²)',
      prompt:
        'Bending speed `v` around a circle of radius `r` requires inward {{term:centripetal-acceleration|centripetal acceleration}} **`a_c = v² / r`**. Setting `m a_c` equal to Newton’s inverse-square {{term:gravity|gravitational pull}} **`F_g = G M m / r²`** cancels satellite mass `m` cleanly:',
      equation: 'm v² / r = G M m / r²   ⇒   v_orbit = √(G M / r)     (v_esc = √2 · v_orbit)',
      equationCaption: 'Higher orbits (larger r) actually travel SLOWER—and a feather orbits at the exact same 7.67 km/s as a 420-ton space station!',
      workedExample: {
        title: 'ISS Orbital Speed & 92.4-Minute Period at 400 km Altitude',
        problem: 'Using Earth’s gravitational parameter μ = GM = 3.986 × 10⁵ km³/s² and mean radius R_E = 6,371 km, find the circular speed and period of the International Space Station at altitude h = 400 km.',
        steps: [
          {
            expression: 'r = 6,371 + 400 = 6,771 km   ⇒   v_orbit = √(398,600 / 6,771) = 7.673 km/s',
            explanation: 'Always measure orbital radius r from Earth’s CENTER (R_E + h), never altitude h alone!',
          },
          {
            expression: 'Period T = 2π r / v_orbit = 2π(6,771 km) / 7.673 km/s = 5,545 s ≈ 92.4 min',
            explanation: 'ISS crews witness ~15.5 sunrises every day while coasting unpowered in perpetual free fall.',
          },
        ],
        takeaway: 'Astronauts float because both crew and cabin floor fall together at 8.69 m/s²—zero normal force, NOT zero gravity!',
      },
      goDeeper: {
        title: 'Elliptical Orbits, Kepler’s Third Law & the Vis-Viva Equation',
        formula: 'v² = G M ( 2 / r − 1 / a )     |     Kepler III: T² = (4π² / G M) · a³',
        body: 'Firing prograde slightly faster than v_orbit creates an ellipse of semi-major axis a governed by the vis-viva equation v² = GM(2/r − 1/a). Because specific orbital energy ε = −GM/(2a) is negative for bound orbits, upper-atmosphere drag paradoxically makes decaying satellites SPEED UP as they drop to lower r! Setting a → ∞ (ε = 0) yields escape speed v_esc = √(2GM/r) = √2 · v_orbit.',
        dimensionalOrEngineeringNote:
          'Exact closed Keplerian ellipses assume a spherical central mass M ≫ m, zero atmospheric drag, and non-relativistic speeds v ≪ c.',
      },
    },
    yourTurn: {
      title: 'Quadrupling Orbital Radius Around Earth',
      prompt: 'A low satellite orbits at radius `r₁` with circular speed **`8.0 km/s`**. A second navigation satellite orbits **`4×` farther from Earth’s center** (`r₂ = 4 r₁`). What is the higher satellite’s circular orbital speed in `km/s`?',
      mathInput: {
        prompt: 'Enter v₂ = √(GM / 4r₁) in km/s:',
        correctAnswer: 4,
        acceptedAnswers: ['4', '4.0'],
        unit: 'km/s',
        hint: 'Since v_orbit = √(GM / r), multiplying r by 4 divides speed by √4 = 2!',
        explanation: 'Spot on! Because orbital speed scales as 1/√r, quadrupling radius r cuts circular speed in half: 8.0 / √4 = 4.0 km/s.',
        misconceptions: [
          {
            value: '2',
            feedback: '2 km/s divided by 4 instead of √4! Remember v² ∝ 1/r, so taking the square root divides v by √4 = 2 (8.0 ÷ 2 = 4.0 km/s).',
          },
          {
            value: '16',
            feedback: 'Higher orbits move SLOWER, not faster, because gravity weakens as 1/r²! Divide 8.0 km/s by √4 = 2.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Single Forward Engine Burn in Circular Orbit',
      prompt: 'A spacecraft coasts in a circular orbit at `7.67 km/s`. The pilot fires the engine forward briefly, boosting speed to `9.0 km/s` (below `10.85 km/s` escape speed), then cuts the engine.',
      quizPrompt: 'What trajectory does the spacecraft follow after the engine shuts off?',
      options: [
        {
          id: 'a',
          label: 'An elliptical orbit that rises to a higher apogee on the opposite side of Earth and loops right back through the burn point',
          isCorrect: true,
          feedback: 'Orbital mechanics pro! A single prograde burn makes the burn spot perigee (closest, fastest) and lifts the opposite side—circularizing up high requires a SECOND burn at apogee (Hohmann transfer).',
        },
        {
          id: 'b',
          label: 'Immediately a larger circular orbit centered on Earth',
          isCorrect: false,
          feedback: 'Every closed unpowered orbit must pass back through the last point where the engine fired—one burn alone always makes an ellipse!',
        },
        {
          id: 'c',
          label: 'It escapes Earth’s gravity permanently into interplanetary space',
          isCorrect: false,
          feedback: 'At 9.0 km/s (< 10.85 km/s escape velocity), total orbital energy is still negative, so Earth pulls it back around.',
        },
        {
          id: 'd',
          label: 'It spirals inward and re-enters the atmosphere',
          isCorrect: false,
          feedback: 'Deorbiting requires firing RETROGRADE (braking below 7.67 km/s) to drop perigee into the atmosphere.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Derivatives & Tangent Vectors',
        bridgeTitle: 'Orbital Velocity Points Along the Tangent Line',
        explanation:
          'At every instant, satellite velocity points along the geometric tangent dr/dt while inward gravity curves the path without changing circular speed.',
        targetLessonId: 'math-derivative',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Gravity Ignites Stars & Sculpts Solar Systems',
        bridgeTitle: 'One Law From Falling Apples to Threshold 2 Stars',
        explanation:
          'Universal gravitation collapsed primordial hydrogen clouds into the first stars and locked Earth into its 4.56-billion-year habitable orbit.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),
];
