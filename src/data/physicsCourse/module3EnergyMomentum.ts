import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_3_ENERGY_MOMENTUM: Lesson[] = [
  // P3.1
  buildPhysicsCourseLesson({
    id: 'phys-c-3-1',
    courseCode: 'P3.1',
    unitId: 'phys-m3',
    title: 'Systems & Energy Stores: Drawing the Accounting Boundary',
    subtitle: 'Why energy never vanishes—and how moving your dashed system boundary changes whether gravity counts as stored potential or external work.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS3-1 · Open vs. Closed Systems & Energy Bookkeeping',
    prerequisiteIds: ['phys-c-2-6'],
    prerequisites: ['Forces & weight mg (P2.5)'],
    centralQuestion: 'Why must a physicist choose what sits INSIDE the system boundary before writing an energy equation?',
    interactionSummary: 'Switch among Cart Only (Open), Cart + Earth, and Cart + Earth + Track (Closed) in the Energy Bar Lab while toggling track friction.',
    observableOutcome: 'Distinguish open vs. closed systems and track kinetic, gravitational potential, and thermal energy bars in joules (J).',
    buildDiscover: {
      title: 'Switch the System Boundary on a Rolling Ramp',
      prompt:
        'In the {{term:work-energy|System Boundary & Energy Lab}}, drag **Cart Height** from `10 m` down to `2 m` with **Track Friction: ON**, then click all three **System** buttons (`Cart Only`, `Cart + Earth`, `Cart + Earth + Track`). Watch when **PE (`mgh`)** appears and when `KE + PE + Thermal` stays 100% locked at `196 J`!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'energy-system',
        initialHeightM: 10,
      },
      insightCallout:
        'A single lone cart CANNOT own "gravitational potential energy" by itself—potential energy lives in the interaction pair between Cart AND Earth!',
    },
    whyItWorks: {
      title: 'Open Systems Trade Work; Closed Systems Conserve Total Joules',
      prompt:
        '**Energy** (measured in **joules**, `1 J = 1 N·m`) is nature’s universal accounting currency. Crossing your chosen dashed boundary is **external {{term:work-energy|work}} (`W_ext`)**; staying inside simply shifts joules between kinetic (`K`), potential (`U`), and microscopic thermal (`ΔE_th`) accounts:',
      equation: 'ΔE_system = ΔK + ΔU + ΔE_thermal = W_external',
      equationCaption: 'Include every interacting partner inside a closed boundary (W_ext = 0) and total system energy never changes by a single joule!',
      workedExample: {
        title: 'Two Valid Ways to Account for a 2 kg Falling Ball',
        problem: 'A 2.0 kg ball drops 10 m from rest in vacuum (g = 9.8 m/s²). Account for its 196 J of final kinetic energy using (a) System = {Ball Only}, and (b) System = {Ball + Earth}.',
        steps: [
          {
            expression: 'Open System {Ball Only}: ΔU = 0 ,  W_gravity = (+19.6 N)(10 m) = +196 J = ΔK',
            explanation: 'Earth sits OUTSIDE the boundary, so gravity acts as an external force pumping +196 J of work into the ball.',
          },
          {
            expression: 'Closed System {Ball + Earth}: W_ext = 0 ,  ΔK + ΔU_g = (+196 J) + (−196 J) = 0',
            explanation: 'Earth sits INSIDE the boundary, so gravitational potential energy U_g converts internally into K (never count BOTH W_grav and ΔU_g at once!).',
          },
        ],
        takeaway: 'Never double-count gravity: either put Earth outside (count W_grav) OR put Earth inside (count U_g = mgh)—never both!',
      },
      goDeeper: {
        title: 'Noether’s Theorem: Why Energy Is Conserved Across the Universe',
        formula: 'Time-Translation Symmetry (Lagrangian ∂L/∂t = 0)   ⇒   dE_total / dt = 0',
        body: 'In 1915, mathematician Emmy Noether proved one of the deepest theorems in all science: every conservation law springs from a symmetry of nature. Because the fundamental laws of physics are identical today, yesterday, and tomorrow (time-translation invariance), total energy in an isolated system is guaranteed mathematically to stay constant!',
        dimensionalOrEngineeringNote:
          'Check joule units: 1 J = 1 N · m = 1 kg · m² / s²—about the energy needed to lift a small 102-gram apple one meter straight up.',
      },
    },
    yourTurn: {
      title: 'Balance the Closed-System Energy Ledger',
      prompt: 'Inside an isolated **`{Cart + Earth + Track}`** system starting with **`500 J`** of total energy, the cart reaches the bottom with **`360 J`** of kinetic energy and **`0 J`** of potential energy. How many joules became **thermal energy (`ΔE_th`)** warming the wheels and track?',
      mathInput: {
        prompt: 'Enter thermal energy generated in joules (J):',
        correctAnswer: 140,
        acceptedAnswers: ['140', '140.0'],
        unit: 'J',
        hint: 'In a closed system (W_ext = 0), K_f + U_f + E_th = 500 J → 360 + 0 + E_th = 500.',
        explanation: 'Exact bookkeeping! 500 J − 360 J = 140 J shifted from macroscopic motion into microscopic thermal vibrations.',
        misconceptions: [
          {
            value: '860',
            feedback: 'Total energy stays fixed at 500 J—subtract final kinetic energy 360 J from initial 500 J rather than adding them.',
          },
          {
            value: '0',
            feedback: 'If thermal energy were 0 J, kinetic energy would have to equal the full 500 J! The missing 500 − 360 = 140 J warmed the track.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Avoid the Classic Gravity Double-Count Trap',
      prompt: 'A student defines their system as **`{Skier + Earth}`** on a frictionless snowy slope and writes `ΔK + ΔU_g = W_gravity`.',
      quizPrompt: 'What mistake did the student make in their energy equation?',
      options: [
        {
          id: 'a',
          label: 'Kinetic energy cannot change on a frictionless slope',
          isCorrect: false,
          feedback: 'On a frictionless slope, potential energy U_g converts directly into growing kinetic energy K!',
        },
        {
          id: 'b',
          label: 'They double-counted gravity as BOTH internal potential energy ΔU_g AND external work W_gravity',
          isCorrect: true,
          feedback: 'Sharp eye! Because Earth is INSIDE {Skier + Earth}, gravity is an internal interaction already represented by ΔU_g, so W_ext = 0.',
        },
        {
          id: 'c',
          label: 'Normal force from the frictionless ramp does positive work on the skier',
          isCorrect: false,
          feedback: 'Normal force points strictly perpendicular (90°) to the ramp motion, so it does zero work (cos 90° = 0).',
        },
        {
          id: 'd',
          label: 'Gravitational potential energy only exists in outer space',
          isCorrect: false,
          feedback: 'U_g = mgh applies right on Earth’s surface whenever the object + Earth pair is included in the system.',
        },
      ],
    },
  }),

  // P3.2
  buildPhysicsCourseLesson({
    id: 'phys-c-3-2',
    courseCode: 'P3.2',
    unitId: 'phys-m3',
    title: 'Mechanical Work (W = F d cos θ): When Forces Transfer Joules',
    subtitle: 'Why holding a 100 kg barbell motionless overhead burns your muscles out while doing ZERO physics work on the barbell!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 3.2 Mechanical Work & Dot Product Sign',
    prerequisiteIds: ['phys-c-3-1'],
    prerequisites: ['Energy in joules (P3.1)', 'Force vectors (P2.2)'],
    centralQuestion: 'When does a force add joules (+W), remove joules (−W), or transfer zero joules (W = 0) to a moving object?',
    interactionSummary: 'Adjust Force F and Distance d in the Work & Power Lab and test how force angle θ controls positive, zero, and negative work.',
    observableOutcome: 'Compute mechanical work W = F · d · cos θ and identify positive (speeding), zero (perpendicular or zero displacement), and negative (braking) work.',
    buildDiscover: {
      title: 'Transfer Joules Across Force × Distance',
      prompt:
        'In the {{term:work-energy|Work & Power Lab}}, slide **Force `F` to `30 N`** and **Distance `d` to `8 m`** to transfer **`240 J`** of mechanical work. Notice both ingredients are mandatory: if `d = 0 m` (pushing a brick wall that never budges), zero joules enter the wall!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'work-power',
      },
      insightCallout:
        'Why do your muscles tire holding a heavy suitcase still? Microscopic muscle fibers twitch and relax internally (converting ATP into body heat), even though macroscopic suitcase displacement d = 0 gives W_on_suitcase = 0 J!',
    },
    whyItWorks: {
      title: 'Only the Component Parallel to Motion Does Work',
      prompt:
        'When a constant force `F` acts at angle `θ` relative to {{term:displacement|displacement}} `d`, only the parallel projection `F cos θ` pushes along the path—multiplying newtons by meters to transfer joules:',
      equation: 'W = F · d · cos θ     (cos 0° = +1 ,  cos 90° = 0 ,  cos 180° = −1)',
      equationCaption: '+W adds energy (θ < 90°); 0 J steers without changing speed (θ = 90°); −W drains energy like brakes (θ > 90°).',
      workedExample: {
        title: 'Pulling an Airport Rolling Suitcase With a Tilted Strap',
        problem: 'You pull a suitcase 20 m along a flat concourse using a strap tension F = 50 N angled at θ = 60° above horizontal (cos 60° = 0.50), against 15 N of backward wheel friction. Find net work.',
        steps: [
          {
            expression: 'W_strap = (50 N)(20 m) cos 60° = 1,000 × 0.50 = +500 J',
            explanation: 'Only the +25 N horizontal half of the 50 N strap pull advances the bag forward.',
          },
          {
            expression: 'W_friction = (15 N)(20 m) cos 180° = −300 J   ⇒   W_net = +500 − 300 = +200 J',
            explanation: 'Backward friction (180°) drains 300 J into heat, leaving +200 J net gain in suitcase kinetic energy.',
          },
        ],
        takeaway: 'Perpendicular forces—normal force on a flat floor, string tension in a circle, or circular gravity—always do ZERO work (cos 90° = 0)!',
      },
      goDeeper: {
        title: 'Line Integrals & Area Under Force–Position F_x(x) Curves',
        formula: 'W = ∫ F⃗ · dr⃗ = ∫_{x₁}^{x₂} F_x(x) dx',
        body: 'Just as displacement equals the area under v(t), work done by a position-varying force—such as stretching a spring where F(x) grows linearly with x, or escaping Earth’s 1/r² gravity—equals the signed area under the F_x-versus-x graph! Vectorially, F⃗ · dr⃗ is the scalar dot product projecting force onto each infinitesimal step dr⃗.',
        dimensionalOrEngineeringNote:
          'Although torque τ = r × F (N·m) and work W = F · d (J = N·m) share identical base units kg·m²/s², torque is a vector cross product (perpendicular lever arm) while work is a scalar dot product (parallel displacement).',
      },
    },
    yourTurn: {
      title: 'Compute Braking Work Done by Runway Arrestor Cables',
      prompt: 'An aircraft carrier tailhook cable pulls **backward (`θ = 180°`, so `cos 180° = −1`)** with an average force of **`120 kN`** across **`80 m`** of deck to stop a landing jet. How many **kilojoules (`kJ`)** of signed work does the cable do on the jet?',
      mathInput: {
        prompt: 'Enter signed work W in kilojoules (kJ):',
        correctAnswer: -9600,
        acceptedAnswers: ['-9600', '-9600.0'],
        unit: 'kJ',
        hint: 'Multiply 120 kN × 80 m × (−1) because backward force opposes forward displacement!',
        explanation: 'Spot on! W = (120 kN)(80 m)(−1) = −9,600 kJ (−9.6 megajoules drained cleanly out of the jet’s kinetic energy).',
        misconceptions: [
          {
            value: '9600',
            feedback: '9,600 kJ is the magnitude, but since the cable pulls opposite the forward roll (180°), work done ON the jet is negative (−9600 kJ)!',
          },
          {
            value: '1.5',
            feedback: 'Multiply force × distance (120 × 80 × −1), don’t divide 120 ÷ 80!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Does Gravity Do Work on a Circular Satellite?',
      prompt: 'A weather satellite coasts in a **perfectly circular orbit** around Earth at a constant speed of `7.5 km/s`.',
      quizPrompt: 'How much mechanical work does Earth’s gravity do on the satellite over one orbit, and why?',
      options: [
        {
          id: 'a',
          label: 'Large positive work because gravity is strong and distance is huge',
          isCorrect: false,
          feedback: 'If gravity did positive work, the satellite’s kinetic energy and speed would climb continuously instead of staying constant at 7.5 km/s!',
        },
        {
          id: 'b',
          label: 'Negative work that cancels out only after completing a full 360° loop',
          isCorrect: false,
          feedback: 'In a circle (unlike an ellipse), work is zero over EVERY tiny arc, not merely summed around a full loop.',
        },
        {
          id: 'c',
          label: 'Exactly zero work at every instant because inward gravity is perpendicular (90°) to tangent velocity',
          isCorrect: true,
          feedback: 'Spot on! Because radial gravity makes θ = 90° with circular motion at every point, cos 90° = 0—steering direction without changing speed!',
        },
        {
          id: 'd',
          label: 'Zero work because Earth’s gravity vanishes in outer space',
          isCorrect: false,
          feedback: 'Gravity is strong in orbit (~8–9 m/s² in LEO)—work vanishes because θ = 90°, not because F = 0!',
        },
      ],
    },
  }),

  // P3.3
  buildPhysicsCourseLesson({
    id: 'phys-c-3-3',
    courseCode: 'P3.3',
    unitId: 'phys-m3',
    title: 'Kinetic Energy (K = ½mv²) & the Speed-Squared Braking Law',
    subtitle: 'Why driving twice as fast (60 mph vs. 30 mph) quadruples your emergency stopping distance from 12 meters to 48 meters!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 3.3 Work–Kinetic Energy Theorem',
    prerequisiteIds: ['phys-c-3-2'],
    prerequisites: ['Mechanical work W = Fd cos θ (P3.2)', 'v² = v₀² + 2aΔx (P1.7)'],
    centralQuestion: 'Why does kinetic energy depend on speed SQUARED (v²) rather than just speed v—and what does that mean on wet highways?',
    interactionSummary: 'Track KE (½mv²) vs. speed v on the Energy Lab ramp and prove that doubling speed requires four times the height or braking distance.',
    observableOutcome: 'Apply K = ½mv² and the Work–Kinetic Energy Theorem W_net = ΔK to calculate speeds and stopping distances.',
    buildDiscover: {
      title: 'See Speed Squared Inside the Energy Lab',
      prompt:
        'In the {{term:work-energy|Energy Bar Lab}} (`m = 2 kg`), compare **`h = 7.5 m`** (dropped `2.5 m`, `KE = 49 J`, `v ≈ 7.0 m/s`) against **`h = 0 m`** (dropped `10 m`—`4×` the drop, `KE = 196 J`, `v = 14.0 m/s`). Quadrupling energy only **doubled** speed because `K` scales with **`v²`**!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'energy-system',
        initialHeightM: 10,
      },
      insightCallout:
        'In the 1720s, Émilie du Châtelet dropped brass balls into soft potter’s clay: doubling impact speed carved a crater FOUR times as deep—confirming ½mv² experimentally!',
    },
    whyItWorks: {
      title: 'The Work–Energy Theorem Unites F = ma with v²',
      prompt:
        'Multiply `v² − v₀² = 2 a d` through by `½ m` and substitute `F_net = m a`: out pops `F_net · d = ½mv² − ½mv₀²`! Net {{term:work-energy|work}} done on any rigid object equals its exact change in **kinetic energy**:',
      equation: 'K = ½ m v²     and     W_net = ΔK = ½ m v_f² − ½ m v_i²',
      equationCaption: 'Kinetic energy K is always ≥ 0 regardless of travel direction (squaring −v gives +v²!).',
      workedExample: {
        title: 'Emergency Highway Braking at 15 m/s vs. 30 m/s',
        problem: 'A 1,000 kg car locks its brakes with −8,000 N of backward tire friction. Compare stopping distance from v₁ = 16 m/s versus v₂ = 32 m/s (2× faster).',
        steps: [
          {
            expression: 'At 16 m/s: K₁ = ½(1,000)(16)² = 128,000 J  ⇒  −8,000 d₁ = −128,000  ⇒  d₁ = 16 m',
            explanation: 'Brakes must remove 128 kJ via negative work W = −f · d₁.',
          },
          {
            expression: 'At 32 m/s (2× speed): K₂ = ½(1,000)(32)² = 512,000 J (4× K₁!)  ⇒  d₂ = 64 m (4× d₁!)',
            explanation: 'Doubling speed quadruples kinetic energy, forcing brakes to skid FOUR times farther!',
          },
        ],
        takeaway: 'Every +40% bump in highway speed (e.g., 50 mph → 70 mph) roughly DOUBLES kinetic crash energy (1.4² ≈ 1.96)!',
      },
      goDeeper: {
        title: 'Relativistic Kinetic Energy Near the Speed of Light',
        formula: 'K_rel = (γ − 1) m c² ,   γ = 1 / √(1 − v²/c²)   →   ½ m v² + (3/8) m v⁴/c² + …',
        body: 'Why can’t a particle accelerator push a proton past c = 3.0 × 10⁸ m/s by simply adding more megajoules of work? Einstein showed exact kinetic energy is (γ − 1)mc², whose Taylor expansion begins with Newton’s ½mv² at low speeds (v ≪ c) and diverges to ∞ as v → c—so added work boosts energy and momentum without ever crossing light speed!',
        dimensionalOrEngineeringNote:
          'Even for the International Space Station at 7,670 m/s, relativistic correction to ½mv² is less than 5 parts in 10¹⁰.',
      },
    },
    yourTurn: {
      title: 'Compute Kinetic Energy of a Sprinting Cheetah',
      prompt: 'A **`50 kg`** cheetah sprints across open grassland at **`20 m/s`**. How many **kilojoules (`kJ`)** of kinetic energy does it carry? (`1 kJ = 1,000 J`)',
      mathInput: {
        prompt: 'Enter kinetic energy K in kilojoules (kJ):',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0'],
        unit: 'kJ',
        hint: 'Compute K = ½ × 50 kg × (20 m/s)² in joules first, then divide by 1,000 for kilojoules.',
        explanation: 'Spot on! K = 0.5 × 50 × 400 = 10,000 J = 10 kJ.',
        misconceptions: [
          {
            value: '10000',
            feedback: '10,000 J is exact in joules! Divide by 1,000 to report in kilojoules (10 kJ).',
          },
          {
            value: '20',
            feedback: 'Don’t forget the ½ factor in K = ½mv²! 0.5 × 50 × 400 = 10,000 J = 10 kJ.',
          },
          {
            value: '0.5',
            feedback: 'Remember to SQUARE the speed (20² = 400), not just multiply ½ × 50 × 20 = 500 J!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Mass vs. Speed Trade-Off in Kinetic Energy',
      prompt: 'Truck A has mass `4,000 kg` and travels at `10 m/s`. Sports Car B has mass `1,000 kg` (`¼` the mass) and travels at `30 m/s` (`3×` the speed).',
      quizPrompt: 'Which vehicle carries MORE kinetic energy, and by what factor?',
      options: [
        {
          id: 'a',
          label: 'Truck A has more kinetic energy because 4× mass beats 3× speed',
          isCorrect: false,
          feedback: 'That compares m·v (momentum: 40,000 vs. 30,000), not kinetic energy ½mv² where speed is SQUARED (3² = 9×)!',
        },
        {
          id: 'b',
          label: 'Both carry the exact same 200 kJ of kinetic energy',
          isCorrect: false,
          feedback: 'Compute each: Truck A has ½(4,000)(100) = 200 kJ, while Car B has ½(1,000)(900) = 450 kJ.',
        },
        {
          id: 'c',
          label: 'Car B has 3× as much kinetic energy as Truck A',
          isCorrect: false,
          feedback: 'Factor check: (1/4 mass) × (3² speed) = 9/4 = 2.25×, not 3×.',
        },
        {
          id: 'd',
          label: 'Sports Car B has 2.25× as much kinetic energy (450 kJ vs. 200 kJ) because speed is squared',
          isCorrect: true,
          feedback: 'Exact! Tripling speed multiplies K by 3² = 9 while ¼ mass divides by 4, giving 9/4 = 2.25× more energy (450 kJ vs. 200 kJ).',
        },
      ],
    },
  }),

  // P3.4
  buildPhysicsCourseLesson({
    id: 'phys-c-3-4',
    courseCode: 'P3.4',
    unitId: 'phys-m3',
    title: 'Gravitational Potential Energy & Conservation of Energy',
    subtitle: 'Why three wildly different frictionless water slides of the same vertical height launch swimmers at the exact same bottom speed!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 3.4 Conservation of Mechanical Energy',
    prerequisiteIds: ['phys-c-3-3'],
    prerequisites: ['System boundaries (P3.1)', 'Kinetic energy ½mv² (P3.3)'],
    centralQuestion: 'How does conservation of energy bypass messy curved-track force geometry in a single line of algebra?',
    interactionSummary: 'Scrub roller-coaster height h up and down in the Energy Lab with Friction OFF vs. ON to watch mgh trade joule-for-joule with ½mv².',
    observableOutcome: 'Solve curved-path speed and max-height problems using K_i + U_gi = K_f + U_gf + ΔE_th, and prove path-shape independence.',
    buildDiscover: {
      title: 'Trade Height (mgh) for Speed (½mv²)',
      prompt:
        'Keep **Assumption: Frictionless** active in the {{term:work-energy|Energy Lab}} (`m = 2 kg`, `h₀ = 10 m`, `Total = 196 J`). Slide **`h` to `0 m`** to reach **`v = 14.0 m/s`**; then toggle **Track Friction: ON** (`49 J` lost to thermal heat) and watch bottom speed drop to **`12.12 m/s`**!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'energy-system',
        initialHeightM: 10,
      },
      insightCallout:
        'Try solving a loop-the-loop roller coaster with F = ma alone—normal force changes angle at every centimeter! Conservation of energy solves bottom speed in ONE line.',
    },
    whyItWorks: {
      title: 'Path Shape Vanishes—Only Vertical Δh Matters',
      prompt:
        'Near Earth’s surface, lifting mass `m` by vertical height `h` stores **gravitational potential energy `U_g = m g h`**. Along any frictionless ramp or pendulum arc, normal/tension forces are perpendicular (`W = 0`), locking mechanical energy `E_mech = K + U_g` constant:',
      equation: '½ m v_i² + m g h_i = ½ m v_f² + m g h_f + ΔE_thermal     (frictionless: v = √(2 g Δh))',
      equationCaption: 'In frictionless descent from rest, mass m cancels on both sides: v = √(2 g Δh) depends ONLY on vertical drop Δh!',
      workedExample: {
        title: 'Pendulum Bob Speed at the Bottom of Its Swing',
        problem: 'A 3.0 kg wrecking-ball model is pulled aside until its center sits Δh = 1.6 m higher than the bottom of its arc, then released from rest (g = 9.8 m/s², negligible air drag). Find its speed at the bottom.',
        steps: [
          {
            expression: 'm g h_i = ½ m v_f²   ⇒   v_f = √(2 g Δh)',
            explanation: 'String tension is perpendicular to the circular arc (zero work!), and mass m = 3.0 kg cancels cleanly.',
          },
          {
            expression: 'v_f = √(2 × 9.8 m/s² × 1.6 m) = √31.36 = 5.6 m/s',
            explanation: 'Exact bottom speed found in two lines without ever integrating sin θ along the circular swing!',
          },
        ],
        takeaway: 'Choose h = 0 wherever convenient (floor, table, lowest point)—only height DIFFERENCES Δh carry physical meaning.',
      },
      goDeeper: {
        title: 'Conservative Vector Fields & Planetary U(r) = −GMm / r',
        formula: 'F⃗ = −∇U     |     Planetary scale: U_g(r) = −G M m / r   (ΔU ≈ m g Δh when Δh ≪ R_E)',
        body: 'Gravity and ideal springs are called conservative forces because work done between A and B is path-independent (∮ F⃗ · dr⃗ = 0), allowing F⃗ = −dU/dx. Over thousands of kilometers of altitude where g weakens as 1/r², flat-Earth mgh upgrades to U_g(r) = −GMm/r, set to zero at r → ∞.',
        dimensionalOrEngineeringNote:
          'Remember: energy is a scalar, so v = √(2gΔh) gives bottom SPEED regardless of ramp exit angle—launch angle still shapes subsequent 2D trajectory!',
      },
    },
    yourTurn: {
      title: 'Calculate Frictionless Roller-Coaster Drop Speed',
      prompt: 'A coaster car crests a hill virtually at rest (`v_i ≈ 0 m/s`) and plunges **`Δh = 20 m`** vertically down a frictionless track (use **`g = 10 m/s²`** for crisp mental math, or `9.8 m/s²` within tolerance). What speed does it reach at the bottom?',
      mathInput: {
        prompt: 'Enter bottom speed v = √(2 g Δh) in m/s:',
        correctAnswer: 20,
        acceptedAnswers: ['20', '20.0', '19.8'],
        tolerance: 0.25,
        unit: 'm/s',
        hint: 'Use v = √(2 × g × 20): with g = 10 m/s², √400 = 20 m/s (or with g = 9.8, √392 ≈ 19.8 m/s—both accepted!).',
        explanation: 'Awesome! Setting mgh = ½mv² gives v = √(2gΔh) ≈ 19.8–20.0 m/s (~72 km/h) regardless of coaster mass!',
        misconceptions: [
          {
            value: '400',
            feedback: '400 (or 392) is v²! Take the square root √400 = 20 m/s.',
          },
          {
            value: '14',
            feedback: 'Don’t forget the factor of 2 from clearing ½ in ½mv²: v = √(2 · g · h), not √(g · h)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Three Frictionless Slides Racing to the Pool',
      prompt: 'Three swimmers of different masses start from rest at the exact same `12 m` platform height down three frictionless slides: Slide A drops steeply right away, Slide B is a straight ramp, and Slide C winds in gentle S-curves.',
      quizPrompt: 'Compare their **speeds** right as they splash into the pool at the bottom (`h = 0 m`):',
      options: [
        {
          id: 'a',
          label: 'All three swimmers enter the water at the exact same speed v = √(2gh)',
          isCorrect: true,
          feedback: 'Spot on! Conservation of energy mgh = ½mv² cancels mass m and ignores path slope—Slide A finishes EARLIER in time, but all three tie in final speed!',
        },
        {
          id: 'b',
          label: 'Slide A gives the highest final speed because its initial slope is steepest',
          isCorrect: false,
          feedback: 'Steeper early slope gets Swimmer A to high speed SOONER (winning elapsed time), but Slide B and C catch up to the exact same √(2gh) by the bottom!',
        },
        {
          id: 'c',
          label: 'The heaviest swimmer reaches the highest bottom speed',
          isCorrect: false,
          feedback: 'Both mgh and ½mv² scale linearly with mass m, so m cancels out completely on frictionless slides.',
        },
        {
          id: 'd',
          label: 'Slide C gives the lowest speed because longer distance always drains potential energy',
          isCorrect: false,
          feedback: 'Without friction, longer path length has gentler downhill force over longer distance, yielding the exact same work mgh!',
        },
      ],
    },
  }),

  // P3.5
  buildPhysicsCourseLesson({
    id: 'phys-c-3-5',
    courseCode: 'P3.5',
    unitId: 'phys-m3',
    title: 'Mechanical Power (P = W / Δt = F · v): Joules Per Second',
    subtitle: 'Walking and sprinting up the same flight of stairs take nearly the same mechanical work—why does sprinting leave you gasping?',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS3 · Power Rate in Watts & Instantaneous F·v',
    prerequisiteIds: ['phys-c-3-4'],
    prerequisites: ['Work & potential energy mgh (P3.4)'],
    centralQuestion: 'How do watts (power) differ from joules (energy)—and why does driving twice as fast against air drag demand EIGHT times the engine power?',
    interactionSummary: 'Hold Force and Distance fixed in the Work & Power Lab while halving Time t to watch watts double while joules stay constant.',
    observableOutcome: 'Compute average power P = W / Δt and instantaneous power P = F · v in watts (1 W = 1 J/s), and distinguish power from total energy.',
    buildDiscover: {
      title: 'Halve Time & Watch Power Double',
      prompt:
        'In the {{term:work-energy|Work & Power Lab}}, set **`Force F = 40 N`** and **`Distance d = 10 m`** (`Work = 400 J`). Compare **`Time t = 8 s`** (`50 W`) against **`Time t = 2 s`** (`200 W`): identical `400 J` of work, **four times the power**!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'work-power',
      },
      insightCallout:
        'Your home electric bill charges for kilowatt-HOURS (power × time = total energy!), NOT kilowatts—a 1 kW toaster running 1 hour equals 3.6 megajoules!',
    },
    whyItWorks: {
      title: 'Rate of Energy Flow: P = ΔE / Δt = F · v',
      prompt:
        '**Power (`P`)** measures how fast energy is transferred or transformed, in **watts (`1 W = 1 J/s`)**. Substituting `W = F · Δx` into `W / Δt` gives the sleek vehicle-engineering shortcut **`P = F · v`**:',
      equation: 'P_avg = W / Δt = ΔE / Δt     and     P_inst = F · v cos θ     (1 W = 1 J/s)',
      equationCaption: 'James Watt defined 1 mechanical horsepower ≈ 746 W so mine owners could compare steam engines directly against draft horses!',
      workedExample: {
        title: 'Stair-Climb Power Test & Highway v³ Drag Wall',
        problem: 'A 60 kg athlete sprints up a Δh = 5.0 m staircase in Δt = 3.0 s (use g = 9.8 m/s²). Find average mechanical power output.',
        steps: [
          {
            expression: 'Work lifting self: W = m g Δh = (60 kg)(9.8 m/s²)(5.0 m) = 2,940 J',
            explanation: 'Walking slowly in 30 s would require this exact same 2,940 J of gravitational work.',
          },
          {
            expression: 'Power: P = 2,940 J / 3.0 s = 980 W   (≈ 1.31 horsepower!)',
            explanation: 'Delivering 2,940 J in just 3.0 s demands nearly a full kilowatt of leg power.',
          },
        ],
        takeaway: 'At steady speed v, P = F · v explains bike gears: climbing a steep hill at fixed leg power P trades lower speed v for huge tire force F!',
      },
      goDeeper: {
        title: 'The Cubic Aerodynamic Drag Law: P_drag ∝ v³',
        formula: 'F_drag = ½ ρ C_d A v²   ⇒   P_drag = F_drag · v = ½ ρ C_d A v³',
        body: 'Why do electric cars lose highway range rapidly above 110 km/h, and why did raising the Bugatti Veyron’s top speed by 15% require an extra 200 horsepower? Because aerodynamic drag force grows with v², and engine power multiplies drag force by one MORE factor of v—making highway wind power scale with speed CUBED (2³ = 8× power to double speed)!',
        dimensionalOrEngineeringNote:
          'Unifying Physics & EE: mechanical P = F·v (N · m/s = J/s = W) and electrical P = V·I (J/C · C/s = J/s = W) measure the exact same physical watt.',
      },
    },
    yourTurn: {
      title: 'Calculate Steady Towing Power Using P = F · v',
      prompt: 'A winch cable pulls a ski-lift chair up a slope at a steady speed of **`v = 4.0 m/s`** with **`2,500 N`** of parallel tension. How many **kilowatts (`kW`)** of mechanical power does the winch deliver? (`1 kW = 1,000 W`)',
      mathInput: {
        prompt: 'Enter mechanical power P in kilowatts (kW):',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0'],
        unit: 'kW',
        hint: 'Multiply F · v = 2,500 N × 4.0 m/s to get watts, then divide by 1,000 for kilowatts.',
        explanation: 'Right on! P = F · v = 2,500 N × 4.0 m/s = 10,000 W = 10 kW.',
        misconceptions: [
          {
            value: '10000',
            feedback: '10,000 W is exact in watts! Divide by 1,000 to report in kilowatts (10 kW).',
          },
          {
            value: '0.625',
            feedback: 'Multiply F × v (2,500 × 4.0), don’t divide 2,500 ÷ 4.0!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Crane A vs. Crane B Lifting Identical Steel Beams',
      prompt: 'Crane A lifts a `2,000 kg` steel beam `15 m` straight up at steady speed in `10 s`. Crane B lifts an identical `2,000 kg` beam the exact same `15 m` in `30 s`.',
      quizPrompt: 'Compare the mechanical work `W` and power `P` delivered to the beams by Crane A vs. Crane B:',
      options: [
        {
          id: 'a',
          label: 'Crane A does 3× as much work and delivers 3× as much power',
          isCorrect: false,
          feedback: 'Both cranes lift the exact same mass m = 2,000 kg through the exact same height Δh = 15 m, so W = mgh is identical!',
        },
        {
          id: 'b',
          label: 'Both cranes do the exact same work W = mgh, while Crane A delivers 3× the power',
          isCorrect: true,
          feedback: 'Spot on! Identical mgh joules delivered in 1/3 the time (10 s vs. 30 s) triples Crane A’s power output (P = W / Δt).',
        },
        {
          id: 'c',
          label: 'Both cranes do the same work AND deliver the same power',
          isCorrect: false,
          feedback: 'Finishing the same work 3× faster requires 3× higher joules-per-second power.',
        },
        {
          id: 'd',
          label: 'Crane B does more work because its cable pulls upward for 3× longer',
          isCorrect: false,
          feedback: 'Mechanical work is force × DISTANCE (mgh), not force × time!',
        },
      ],
    },
  }),

  // P3.6
  buildPhysicsCourseLesson({
    id: 'phys-c-3-6',
    courseCode: 'P3.6',
    unitId: 'phys-m3',
    title: 'Linear Momentum (p = mv) & Impulse (J = F Δt)',
    subtitle: 'Why airbags, crumple zones, and bending your knees all save bones using one equation: stretch impact time Δt to slash peak force!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-PS2-3 · Momentum–Impulse Theorem & Crash Engineering',
    prerequisiteIds: ['phys-c-2-5'],
    prerequisites: ['Newton’s Second & Third Laws (P2.2, P2.4)'],
    centralQuestion: 'Why does bouncing a ball back transfer TWICE the impulse of catching it dead—and how do airbags cut crash forces tenfold?',
    interactionSummary: 'Inspect Cart 2’s impulse J₂ = Δp₂ in the Collision Lab when switching from sticky inelastic catches to bouncy elastic rebounds.',
    observableOutcome: 'Compute vector momentum p = mv and impulse J = F_avg Δt = Δp, accounting carefully for sign reversals during rebounds.',
    buildDiscover: {
      title: 'Compare Catch vs. Bounce Impulse in the Lab',
      prompt:
        'In the {{term:momentum-impulse|Collision & Momentum Lab}}, set **`m₁ = 2 kg`**, **`v₁ = 6 m/s`**, **`m₂ = 2 kg`**, **`v₂ = 0 m/s`**. Toggle between **inelastic** (sticks: `J₂ = 6 N·s`) and **elastic** (bounces clean: **`J₂ = 12 N·s`—double the impulse!**).',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'impulse-collision',
        initialMass1Kg: 2,
        initialVel1Ms: 6,
        initialMass2Kg: 2,
        initialVel2Ms: 0,
      },
      insightCallout:
        'Pelton hydroelectric waterwheels use curved U-shaped buckets specifically to bounce water jets 180° backward—doubling Δp and harvesting nearly twice the force of flat paddles!',
    },
    whyItWorks: {
      title: 'Force × Time Changes Momentum (F_avg Δt = m v_f − m v_i)',
      prompt:
        '**Linear {{term:momentum-impulse|momentum}} (`p = m v`, in `kg·m/s`)** is a signed vector tracking mass in motion. Multiplying `ΣF = m (Δv / Δt)` by `Δt` defines **impulse (`J`, in `N·s`)**—showing how stretching stop time `Δt` slashes average impact force `F_avg` for the same `Δp`:',
      equation: 'p = m · v     and     J = F_avg · Δt = Δp = m v_f − m v_i',
      equationCaption: '1 N·s = 1 kg·m/s. Watch rebound signs: going from +10 m/s to −10 m/s gives Δv = −20 m/s, NEVER zero!',
      workedExample: {
        title: 'Rigid Dashboard vs. Deploying Airbag Stop Force',
        problem: 'A 70 kg passenger’s upper body/head equivalency (say m = 50 kg torso) slows from +16 m/s to 0 m/s (`Δp = −800 kg·m/s`). Compare average stopping force on (a) a hard dash (`Δt = 0.02 s`) vs. (b) an airbag + seatbelt (`Δt = 0.20 s`).',
        steps: [
          {
            expression: 'Hard dash (0.02 s): F_avg = −800 / 0.02 = −40,000 N   (severe injury)',
            explanation: 'Tiny stopping time concentrates the entire −800 N·s impulse into a 40 kN spike.',
          },
          {
            expression: 'Airbag + belt (0.20 s, 10× longer): F_avg = −800 / 0.20 = −4,000 N   (10× gentler!)',
            explanation: 'Exact same Δp = −800 kg·m/s spread over 10× longer Δt cuts peak force by 90%!',
          },
        ],
        takeaway: 'Follow-through in tennis/baseball maximizes J by extending Δt; padded helmets minimize F_peak by extending Δt at fixed Δp!',
      },
      goDeeper: {
        title: 'Time-Varying Crash Pulses: Impulse as ∫ F(t) dt',
        formula: 'J⃗ = ∫_{t₁}^{t₂} F⃗(t) dt = p⃗_f − p⃗_i',
        body: 'During a real bat-ball or car-barrier impact lasting milliseconds, contact force F(t) rises from zero to a sharp peak and falls back to zero. The exact impulse equals the area under the force–time F(t) curve; engineered aluminum honeycomb crumple zones flatten that sharp spike into a wide, low plateau of equal area.',
        dimensionalOrEngineeringNote:
          'Compare twin integrals: Area under F(x) vs. position = ΔK (work/energy); Area under F(t) vs. time = Δp (impulse/momentum)!',
      },
    },
    yourTurn: {
      title: 'Watch the Sign on a Rebounding Tennis Ball!',
      prompt: 'A **`0.50 kg`** rubber ball strikes a wall horizontally at **`v_i = +12 m/s`** and rebounds straight back at **`v_f = −8 m/s`**. What is the **magnitude** of the impulse `|J| = |Δp|` delivered by the wall in `N·s`?',
      mathInput: {
        prompt: 'Enter impulse magnitude |Δp| in N·s:',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0', '-10', '-10.0'],
        unit: 'N·s',
        hint: 'Include the minus sign on rebound velocity: Δv = (−8) − (+12) = −20 m/s, then multiply by 0.50 kg!',
        explanation: 'Spot on! Δp = 0.50 kg × (−8 − 12) m/s = −10 kg·m/s, so impulse magnitude is 10 N·s (6 N·s to stop + 4 N·s to launch back!).',
        misconceptions: [
          {
            value: '2',
            feedback: 'Classic sign trap! You subtracted 12 − 8 = 4 instead of (−8) − (+12) = −20 m/s! Stopping takes 6 N·s and reversing takes ANOTHER 4 N·s = 10 N·s.',
          },
          {
            value: '20',
            feedback: '20 m/s is the velocity change |Δv|; multiply by mass m = 0.50 kg to get 10 N·s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Dropping Identical Eggs onto Concrete vs. a Thick Foam Pad',
      prompt: 'Two identical raw eggs drop from the exact same `2.0 m` height and come to complete rest (`v_f = 0`): Egg A hits bare concrete and shatters; Egg B lands on a thick foam cushion and survives intact.',
      quizPrompt: 'Compare the total **impulse (`Δp`)** and **average stopping force (`F_avg`)** experienced by Egg A vs. Egg B during impact:',
      options: [
        {
          id: 'a',
          label: 'Egg A experiences a much larger impulse AND a much larger force than Egg B',
          isCorrect: false,
          feedback: 'Both identical eggs hit at the exact same √(2gh) speed and stop at v_f = 0, so Δp = 0 − mv_impact is IDENTICAL for both!',
        },
        {
          id: 'b',
          label: 'Egg B experiences a larger impulse because it stays in contact with the foam longer',
          isCorrect: false,
          feedback: 'Longer Δt on foam is balanced by much smaller F_avg so their product J = F_avg · Δt = Δp matches Egg A!',
        },
        {
          id: 'c',
          label: 'Both eggs experience the exact same impulse Δp, while foam stretches Δt to slash F_avg on Egg B',
          isCorrect: true,
          feedback: 'Textbook crash physics! Same mass and same Δv fix identical impulse J = Δp; stretching stop time Δt 20× cuts peak shell force 20×!',
        },
        {
          id: 'd',
          label: 'Both eggs feel the same average force, but concrete delivers it over more area',
          isCorrect: false,
          feedback: 'Concrete neither stretches Δt nor cushions area—it stops Egg A in ~1 ms with a huge destructive F_avg spike.',
        },
      ],
    },
  }),

  // P3.7
  buildPhysicsCourseLesson({
    id: 'phys-c-3-7',
    courseCode: 'P3.7',
    unitId: 'phys-m3',
    title: '1D Collisions: Elastic Bounce vs. Inelastic Stick',
    subtitle: 'Why Newton’s cradle steel spheres swap speeds cleanly while coupling freight cars lock together and turn kinetic energy into heat!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 1 · 4.3 Conservation of Linear Momentum in Collisions',
    prerequisiteIds: ['phys-c-3-6'],
    prerequisites: ['Momentum & impulse (P3.6)', 'Kinetic energy ½mv² (P3.3)'],
    centralQuestion: 'Why is total momentum ALWAYS conserved in isolated crashes even when clay squishes and kinetic energy drops?',
    interactionSummary: 'Test unequal masses and head-on speeds in the 1D Collision Lab, comparing conserved momentum (p) against lost vs. preserved kinetic energy (K).',
    observableOutcome: 'Solve 1D perfectly inelastic (coupled) and elastic collisions using m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′ and quantify dissipated kinetic energy.',
    buildDiscover: {
      title: 'Compare Elastic vs. Inelastic Crashes',
      prompt:
        'In the {{term:momentum-impulse|1D Collision Lab}}, set **`m₁ = 3 kg`**, **`v₁ = +4 m/s`**, **`m₂ = 1 kg`**, **`v₂ = 0 m/s`** (`p = +12`, `KE = 24 J`). Toggle **inelastic** (`v′ = +3 m/s`, `6 J` lost to heat) vs. **elastic** (`v₁′ = +2 m/s`, `v₂′ = +6 m/s`, **`0 J` lost**)—notice **`p = 12 → 12`** in BOTH!',
      widget: {
        type: 'physics-energy-momentum',
        mode: 'impulse-collision',
        initialMass1Kg: 3,
        initialVel1Ms: 4,
        initialMass2Kg: 1,
        initialVel2Ms: 0,
      },
      insightCallout:
        'Try equal masses (m₁ = m₂ = 2 kg, v₂ = 0) in Elastic mode: Cart 1 stops dead (v₁′ = 0) and hands 100% of its velocity to Cart 2—the exact pool-table cue-ball shot!',
    },
    whyItWorks: {
      title: 'Equal & Opposite Impulses Lock Total Momentum Constant',
      prompt:
        'During any isolated collision, Cart 1 and Cart 2 push each other with `F₁₂ = −F₂₁` for the **exact same contact millisecond `Δt`**, guaranteeing `Δp₁ + Δp₂ = 0` regardless of denting, sound, or heat! Only **elastic** bounces ALSO preserve `ΣK`:',
      equation: 'Always: m₁ v₁ + m₂ v₂ = m₁ v₁′ + m₂ v₂′     |     Stick (inelastic): v_f = (m₁ v₁ + m₂ v₂) / (m₁ + m₂)',
      equationCaption: 'Elastic collisions conserve BOTH Σp and ΣK; inelastic collisions conserve Σp while converting some K into heat/deformation.',
      workedExample: {
        title: 'Railroad Boxcar Coupling Yard Impact',
        problem: 'A 6,000 kg boxcar rolling east at +4.0 m/s couples and locks onto a 2,000 kg stationary flatcar (0 m/s). Find (a) their shared final velocity, and (b) kinetic energy converted to heat/sound.',
        steps: [
          {
            expression: 'p_i = (6,000)(4.0) + 0 = 24,000 kg·m/s   ⇒   v_f = 24,000 / (6,000 + 2,000) = +3.0 m/s',
            explanation: 'Momentum conservation gives coupled final velocity immediately.',
          },
          {
            expression: 'K_i = ½(6,000)(16) = 48 kJ ,  K_f = ½(8,000)(9) = 36 kJ   ⇒   K_lost = 12 kJ',
            explanation: 'Exactly 25% (12 kJ) dissipated into coupler spring friction and metallic clang!',
          },
        ],
        takeaway: 'Never set ½m₁v₁² = ½(m₁ + m₂)v_f² across a sticky collision—always use momentum first across the impact!',
      },
      goDeeper: {
        title: 'Relative Speed Reversal in 1D Elastic Collisions',
        formula: 'Elastic shortcut: v₁ − v₂ = −(v₁′ − v₂′)     (Coefficient of restitution e = 1)',
        body: 'Combining Σp conservation with quadratic ½mv² conservation normally requires messy factoring—until you divide the difference-of-squares K equation by the linear p equation! Out pops a magical linear rule: in every 1D elastic collision, relative speed of approach equals relative speed of separation (coefficient of restitution e = |v₂′ − v₁′| / |v₁ − v₂| = 1).',
        dimensionalOrEngineeringNote:
          'Subatomic proton–proton and gas-molecule collisions can be genuinely 100% elastic (e = 1); macroscopic steel bearings reach e ≈ 0.95.',
      },
    },
    yourTurn: {
      title: 'Head-On Sticky Clay Collision (Watch Negative Signs!)',
      prompt: 'Glider A (**`2.0 kg`**) moves right at **`+5.0 m/s`** while Glider B (**`3.0 kg`**) moves **left at `−5.0 m/s`** on a frictionless air track. They collide head-on and stick together. What is their signed final velocity **`v_f`** in `m/s`?',
      mathInput: {
        prompt: 'Enter signed final velocity v_f in m/s:',
        correctAnswer: -1,
        acceptedAnswers: ['-1', '-1.0'],
        unit: 'm/s',
        hint: 'Add signed momenta: p_total = (2.0)(+5.0) + (3.0)(−5.0) = +10 − 15 = −5.0 kg·m/s, then divide by total mass 5.0 kg!',
        explanation: 'Nailed the vector signs! p_total = 10 − 15 = −5.0 kg·m/s; dividing by (2.0 + 3.0) = 5.0 kg gives v_f = −1.0 m/s (drifting left!).',
        misconceptions: [
          {
            value: '5',
            feedback: 'Glider B moves LEFT (−5.0 m/s), so their momenta subtract (+10 − 15 = −5 kg·m/s) rather than adding to +25!',
          },
          {
            value: '1',
            feedback: '1.0 m/s is the speed, but heavier Glider B (3 kg moving left at −5 m/s) carried more leftward momentum, so v_f = −1.0 m/s!',
          },
          {
            value: '0',
            feedback: 'Equal speeds do NOT cancel momentum when masses differ: 2(+5) + 3(−5) = −5 kg·m/s, giving v_f = −1.0 m/s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Ballistic Pendulums Require Two Separate Laws',
      prompt: 'A fast clay pellet embeds into a hanging wooden block (`Stage 1: sticky impact`), and then the combined block+pellet swings upward to height `h` (`Stage 2: smooth swing`).',
      quizPrompt: 'Which conservation laws hold during Stage 1 vs. Stage 2 to relate initial pellet speed `v₀` to swing height `h`?',
      options: [
        {
          id: 'a',
          label: 'Mechanical energy is conserved in BOTH Stage 1 and Stage 2, so ½m_pellet v₀² = (m + M)gh directly',
          isCorrect: false,
          feedback: 'Trap! Embedding the pellet into wood is a perfectly INELASTIC crash that converts most of K_i into heat inside the wood during Stage 1!',
        },
        {
          id: 'b',
          label: 'Linear momentum is conserved in BOTH Stage 1 and Stage 2',
          isCorrect: false,
          feedback: 'During Stage 2’s upward swing, external Earth gravity slows the block down to rest, so upward momentum is NOT conserved!',
        },
        {
          id: 'c',
          label: 'Neither momentum nor mechanical energy holds in either stage',
          isCorrect: false,
          feedback: 'Each stage obeys its exact matching law when split at the post-impact instant!',
        },
        {
          id: 'd',
          label: 'Conserve linear momentum across Stage 1 (impact) to find coupled v_after, then conserve mechanical energy across Stage 2 (swing) to find h',
          isCorrect: true,
          feedback: 'University mechanics mastery! Momentum bridges the sticky crash (m v₀ = (m + M) v_after), and mechanical energy bridges the frictionless swing (½(m + M)v_after² = (m + M)gh).',
        },
      ],
    },
  }),

  // P3.8
  buildPhysicsCourseLesson({
    id: 'phys-c-3-8',
    courseCode: 'P3.8',
    unitId: 'phys-m3',
    title: 'Torque (τ = r F sin θ), Angular Momentum (L = Iω) & Recoil',
    subtitle: 'Why door handles sit far from hinges, how figure skaters triple spin speed without pushing the ice, and how rockets fly in vacuum.',
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'AP Physics 1 · Units 7–8 Rotational Dynamics & Conservation Synthesis',
    prerequisiteIds: ['phys-c-3-4', 'phys-c-3-7'],
    prerequisites: ['Energy conservation (P3.4)', 'Momentum conservation (P3.7)'],
    centralQuestion: 'What governs spinning balance and rotation—and how do energy, linear momentum, and angular momentum form physics’ complete conservation trio?',
    interactionSummary: 'Balance unequal masses at inverse lever arms in the Torque Lab and apply L = Iω and zero-momentum recoil.',
    observableOutcome: 'Compute torque τ = r F sin θ for rotational equilibrium, apply conservation of angular momentum I₁ω₁ = I₂ω₂, and solve vacuum rocket recoil.',
    buildDiscover: {
      title: 'Balance Heavy Close Mass Against Light Far Mass',
      prompt:
        'In the {{term:torque|Torque & Rotational Balance Lab}}, notice `4 kg` at `1.5 m` (`τ_L = 58.8 N·m`) balances `3 kg` at `2.0 m` (`τ_R = 58.8 N·m`)! Now set **Left Mass = `6 kg` at `1.0 m`** and find the **Right Lever Arm `r`** that balances **`2 kg`** cleanly (`6 × 1.0 = 2 × 3.0`)!',
      widget: {
        type: 'physics-force-lab',
        mode: 'circular-torque',
      },
      insightCallout:
        'Pushing straight INTO a door hinge (r = 0) or radially along the door edge (θ = 0°, sin 0° = 0) produces ZERO torque regardless of how hard you shove!',
    },
    whyItWorks: {
      title: 'Lever Arms Twist (τ = rF sin θ) & Pulled-In Arms Spin Faster (L = Iω)',
      prompt:
        '{{term:torque|Torque (`τ`)}} is rotational twist (`r F sin θ`, in `N·m`). When net external torque is zero (`Στ_ext = 0`), **{{term:angular-momentum|angular momentum}} `L = I · ω`** stays strictly conserved—where **rotational inertia `I = ∑ m r²`** measures how far mass sits from the spin axis:',
      equation: 'τ = r · F sin θ     |     Στ_ext = 0  ⇒  I₁ ω₁ = I₂ ω₂     (I ∝ m r²)',
      equationCaption: 'Pulling outstretched arms inward shrinks r (dropping I), forcing angular speed ω to jump automatically with zero external push!',
      workedExample: {
        title: 'Spinning Ice Skater & Vacuum Thruster Recoil',
        problem: '(a) A skater spins at ω₁ = 2.0 rev/s with arms out (I₁ = 4.5 kg·m²), then tucks arms in so I₂ = 1.5 kg·m². Find ω₂. (b) On frictionless ice at rest, a 60 kg astronaut throws a 3 kg wrench west (−20 m/s). Find recoil v.',
        steps: [
          {
            expression: 'Angular momentum: (4.5)(2.0 rev/s) = (1.5) ω₂   ⇒   ω₂ = 6.0 rev/s   (3× faster spin!)',
            explanation: 'Cutting rotational inertia I to 1/3 triples ω (while the skater’s muscle work pulling arms inward supplies the extra ½Iω² rotational KE!).',
          },
          {
            expression: 'Linear recoil (p_total = 0): (3 kg)(−20 m/s) + (60 kg) v_astro = 0   ⇒   v_astro = +1.0 m/s (east)',
            explanation: 'Rockets accelerate in airless space the exact same way—pushing off their own departing exhaust gas!',
          },
        ],
        takeaway: 'Nature’s 3-pillar vault: isolated systems conserve Total Energy (E), Linear Momentum (p⃗ = mv⃗), and Angular Momentum (L⃗ = r⃗ × p⃗ = Iω⃗)!',
      },
      goDeeper: {
        title: 'Moment of Inertia Shapes: Why Solid Cylinders Beat Hollow Hoops Down Ramps',
        formula: 'K_total = ½ m v² + ½ I ω²     (Hoop: I = m R²  vs.  Solid disk: I = ½ m R²)',
        body: 'Race a hollow metal hoop (all mass out at rim R, I = mR²) against a solid disk (I = ½mR²) of ANY mass or radius down the same ramp without slipping (ω = v/R): mgh splits into translational ½mv² PLUS rotational ½Iω²! Because the hoop diverts a full half of its energy into spinning its heavy rim (v = √(gh)), the solid disk always wins at v = √(4gh/3)!',
        dimensionalOrEngineeringNote:
          'Kepler’s Second Law (planets sweep equal areas in equal times, speeding up at perihelion) is pure conservation of angular momentum L = m r v_⊥ = constant since central gravity exerts zero torque!',
      },
    },
    yourTurn: {
      title: 'Balance a Mechanic’s Wrench Torque',
      prompt: 'A rusted lug nut requires **`90 N·m`** of torque to loosen. If you pull perpendicular (`θ = 90°`, `sin 90° = 1`) at the end of a **`0.60 m`** long breaker-bar wrench, how many **newtons (`N`)** of force must you apply?',
      mathInput: {
        prompt: 'Enter required perpendicular force F in newtons (N):',
        correctAnswer: 150,
        acceptedAnswers: ['150', '150.0'],
        unit: 'N',
        hint: 'Solve τ = r · F → 90 N·m = 0.60 m × F → F = 90 / 0.60.',
        explanation: 'Clean leverage! F = 90 N·m / 0.60 m = 150 N (whereas a stubby 0.15 m wrench would demand 600 N!).',
        misconceptions: [
          {
            value: '54',
            feedback: 'You multiplied 90 × 0.60 instead of dividing! Since τ = r × F, solve F = τ / r = 90 ÷ 0.60 = 150 N.',
          },
          {
            value: '90',
            feedback: '90 N would only produce 90 N·m on a 1.0 m wrench; divide 90 N·m by r = 0.60 m.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Collapsing Star Core → Millisecond Pulsar Spin-Up',
      prompt: 'When a massive star’s iron core collapses inward into a dense neutron star without losing mass, its radius `R` shrinks dramatically while zero external torque acts on the core.',
      quizPrompt: 'What happens to the star core’s rotational inertia `I` (`∝ M R²`) and spin rate `ω` during the collapse?',
      options: [
        {
          id: 'a',
          label: 'Rotational inertia I drops sharply, so conservation of angular momentum (L = Iω) spins ω up dramatically',
          isCorrect: true,
          feedback: 'Astrophysics ace! Shrinking R by ~1,000× cuts I ∝ R² by ~1,000,000×, whipping a month-long stellar rotation up into a pulsar spinning hundreds of times per SECOND!',
        },
        {
          id: 'b',
          label: 'Both I and ω stay constant because mass M did not change',
          isCorrect: false,
          feedback: 'Rotational inertia I = ∑mr² depends on WHERE mass is located relative to the spin axis, not mass M alone!',
        },
        {
          id: 'c',
          label: 'Rotational inertia I increases as density rises, slowing the star’s spin to a crawl',
          isCorrect: false,
          feedback: 'Packing mass closer to the spin axis (smaller r) DECREASES rotational inertia I ∝ mr², speeding rotation up.',
        },
        {
          id: 'd',
          label: 'Angular momentum L drops to zero because gravity pulls radially inward',
          isCorrect: false,
          feedback: 'Radial inward forces pass straight through the center axis (lever arm r_⊥ = 0, τ = 0), leaving angular momentum L strictly conserved!',
        },
      ],
    },
  }),
];
