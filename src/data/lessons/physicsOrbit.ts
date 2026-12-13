import type { Lesson } from '../../types/curriculum';

export const physicsOrbitLesson: Lesson = {
  id: 'physics-orbit',
  subjectId: 'physics',
  unitId: 'phys-u1',
  title: "Why Orbits Never Fall: Newton's Cannonball",
  subtitle: 'Astronauts on the International Space Station float effortlessly—yet Earth’s gravity up there is still nearly 90% as strong as on your living room floor.',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'AP Physics 1 · Universal Gravitation & Orbits',
  prerequisites: ['Velocity vectors', 'Centripetal acceleration a = v²/r'],
  learningObjectives: [
    'Debunk the "zero gravity in space" myth by recognizing orbit as perpetual free fall.',
    'Experiment with launch speed to distinguish suborbital, circular, elliptical, and escape trajectories.',
    'Derive circular orbital velocity v = √(GM/r) by balancing centripetal acceleration with gravity.',
  ],
  steps: [
    {
      id: 'phys-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Falling Around a Curved Earth',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'When you toss a baseball horizontally, gravity bends its path downward until it hits the ground—throw it harder, and it lands farther away.',
        basicPrinciple:
          'Earth is round, so its surface curves gently downward beneath you every kilometer you travel. If you launch something sideways fast enough, {{term:gravity|gravity}} still pulls it into continuous {{term:free-fall|free fall}}, yet Earth’s surface drops away at the exact same rate—creating a closed {{term:orbit|orbit}}.',
        diagramId: 'physics',
        diagramCaption:
          'A slow throw hits the ground; a super-fast horizontal launch falls continuously around Earth’s curve.',
      },
    },
    {
      id: 'phys-s1',
      phase: 'Curiosity Hook',
      title: 'The 90% Gravity Surprise',
      prompt:
        'At 400 km above Earth, the International Space Station experiences {{term:gravity|gravitational pull}} equal to 89% of surface gravity. If gravity is pulling the astronauts downward almost as hard as it pulls you right now, why don’t they plummet straight into the ocean?',
      insightCallout:
        'Isaac Newton solved this in 1687 with a thought experiment: place an enormous cannon atop a mountain above the atmosphere and fire horizontally faster and faster.',
      widget: {
        type: 'physics-sim',
        initialVelocity: 5.5,
        altitudeKm: 400,
        showVectors: true,
        promptHint: 'Fire the cannon at 5.5 km/s first, then increase speed toward 7.7 km/s to see Earth curve away underneath.',
      },
      professorNote: {
        title: "Professor's Note: Free Fall and the Equivalence Principle",
        body: 'Astronauts feel "weightless" not because gravity disappeared, but because both the astronaut and the station floor fall at the exact same gravitational acceleration (g ≈ 8.69 m/s²). Einstein later elevated this observation into the Equivalence Principle—the bedrock of General Relativity.',
      },
    },
    {
      id: 'phys-s2',
      phase: 'Predict First',
      title: 'What Keeps the Station Up?',
      prompt:
        'Before tuning the cannon into a perfect circle, commit to your intuition: why does the Space Station stay 400 km above Earth day after day?',
      quiz: {
        prompt: 'Which explanation accurately describes why the ISS stays in orbit?',
        allowRetry: true,
        options: [
          {
            id: 'no-gravity',
            label: 'It sits outside Earth’s gravitational field in zero-gravity space.',
            isCorrect: false,
            feedback:
              'Gravity extends infinitely with 1/r²! Even at the Moon (384,000 km away), Earth’s gravity is strong enough to hold an entire moon in orbit.',
          },
          {
            id: 'thrusters',
            label: 'Continuous rocket engines push upward to cancel Earth’s gravity.',
            isCorrect: false,
            feedback:
              'Rockets only fire briefly to reach orbital speed (and tiny reboosts for upper-atmosphere drag). In orbit, the station coasts with engines off.',
          },
          {
            id: 'falling-sideways',
            label: 'It is continuously falling toward Earth, while moving sideways so fast that Earth’s surface curves away at the exact same rate.',
            isCorrect: true,
            feedback:
              'Exactly right! Orbit is literally perpetual free fall that keeps missing the planet.',
          },
          {
            id: 'centrifugal-force',
            label: 'A mysterious outward antigravity force appears whenever an object leaves the atmosphere.',
            isCorrect: false,
            feedback:
              'There is no outward physical force acting on the satellite—only inward gravity bending the satellite’s straight-line inertia into a closed curve.',
          },
        ],
      },
    },
    {
      id: 'phys-s3',
      phase: 'Interactive Exploration',
      title: 'Explore All Four Orbital Regimes',
      prompt:
        'Test four distinct launch velocities from 400 km altitude in Newton’s Cannonball lab: (1) Suborbital (~5.5 km/s), (2) Circular {{term:orbit|orbit}} (~7.67 km/s), (3) Elliptical orbit (~9.3 km/s), and (4) {{term:escape-velocity|escape velocity}} (≥ 10.85 km/s). Watch the velocity and gravity vectors as the satellite swings around Earth.',
      widget: {
        type: 'physics-sim',
        initialVelocity: 7.67,
        altitudeKm: 400,
        showVectors: true,
        promptHint: 'Compare 7.67 km/s (circular), 9.4 km/s (elliptical—notice it speeds up near Earth!), and 11.0 km/s (escape).',
      },
      professorNote: {
        title: 'Formal Derivation of Circular & Escape Velocities',
        formula: 'mv² / r = GMm / r²  ⇒  v_circ = √(GM / r)  |  v_esc = √(2GM / r) = √2 · v_circ',
        body: 'Notice that the satellite’s mass m cancels cleanly on both sides! A feather and a 420-ton space station need the exact same orbital speed at the same altitude. Setting total mechanical energy E = ½mv² − GMm/r = 0 yields escape velocity—always exactly √2 (≈ 1.414×) times circular speed.',
        dimensionalOrEngineeringNote:
          'At 400 km above Earth’s mean radius (r = 6,371 + 400 = 6,771 km, μ = GM = 398,600.4 km³/s²), v_circ = √(μ/r) ≈ 7.673 km/s (~17,160 mph), giving a Keplerian period T = 2πr / v_circ ≈ 92.4 minutes (using equatorial R_eq = 6,378 km shifts T to ~92.6 min).',
      },
    },
    {
      id: 'phys-s4',
      phase: 'Formalize & Connect',
      title: 'One Law for Apples and Planets',
      prompt:
        'Newton’s masterstroke was realizing that the same {{term:gravity|gravitational acceleration}} pulling an apple downward bends the Moon’s path into an {{term:orbit|orbit}}. Circular orbit occurs precisely when {{term:centripetal-acceleration|centripetal acceleration}} matches local gravity:',
      formulaReveal: {
        equation: 'v_orbit = √(G · M / r)',
        caption: 'Orbital speed depends only on the central body’s mass M and orbital radius r—never on the satellite’s mass.',
      },
      workedExample: {
        title: 'Worked Example: Computing ISS Speed, Period & Elliptical Perigee Speed',
        problem: 'Using Earth’s gravitational parameter μ = GM = 3.986 × 10⁵ km³/s² and mean radius R_E = 6,371 km, find (a) circular speed and period at h = 400 km, and (b) speed at perigee if apogee is raised to 1,200 km.',
        steps: [
          {
            expression: 'r = 6,371 + 400 = 6,771 km  ⇒  v_circ = √(398,600 / 6,771) = 7.673 km/s',
            explanation: 'Balancing v²/r = μ/r² eliminates satellite mass m immediately.',
          },
          {
            expression: 'T = 2πr / v_circ = 2π(6,771) / 7.673 = 5,545 s = 92.4 min',
            explanation: 'Equivalently, Kepler’s Third Law T = 2π√(a³/μ) yields the exact same 92.4-minute orbit.',
          },
          {
            expression: 'a = (6,771 + 7,571) / 2 = 7,171 km  ⇒  v_p = √(μ(2/r_p − 1/a)) = 7.884 km/s',
            explanation: 'By the vis-viva equation, a +211 m/s prograde burn at 400 km lifts the opposite side of the orbit by 800 km!',
          },
        ],
        takeaway: 'Specific orbital energy ε = −μ / (2a) depends solely on the semi-major axis a, linking circular, elliptical, and escape trajectories into one equation.',
      },
      insightCallout:
        'Notice the counterintuitive result in the denominator: higher orbits (larger r) actually travel SLOWER! The ISS whips around Earth at 7.7 km/s, whereas the distant Moon glides along at just 1.0 km/s.',
      professorNote: {
        title: 'The Vis-Viva Equation & Perturbation Regimes',
        formula: 'v² = GM ( 2/r − 1/a )   |   ε = ½v² − GM/r = −GM / (2a)',
        body: 'The vis-viva equation is energy conservation for any conic-section two-body orbit: bound ellipses have a > 0 (ε < 0), parabolic escape has a → ∞ (ε = 0), and hyperbolic flybys have a < 0 (ε > 0). The negative heat-capacity-like sign of ε explains the orbital paradox: atmospheric drag removes energy, shrinking a and making the satellite speed UP as it spirals inward.',
        dimensionalOrEngineeringNote:
          'Model boundaries: Exact closed Keplerian ellipses require a spherical central body (ignoring Earth’s J₂ equatorial bulge, which precesses orbital planes by ~5°/day in LEO), negligible satellite mass (m ≪ M), zero atmospheric drag, and v ≪ c (ignoring General Relativistic apsidal precession).',
      },
    },
    {
      id: 'phys-s5',
      phase: 'Mastery Challenge',
      title: 'The Spacewalk Rendezvous Puzzle',
      prompt:
        'Suppose a spacecraft is in a perfectly circular orbit at 7.67 km/s. The pilot fires the main engine forward for 10 seconds, increasing speed to 8.8 km/s, and then cuts the engine. What shape is the new orbit?',
      quiz: {
        prompt: 'Boosting speed above circular velocity (but below escape speed 10.85 km/s) produces:',
        allowRetry: true,
        options: [
          {
            id: 'higher-circle',
            label: 'Immediately a higher circular orbit centered on Earth.',
            isCorrect: false,
            feedback:
              'A single burn always brings you right back to the exact point where you fired the engine! You need a SECOND burn at the far side (Hohmann transfer) to circularize.',
          },
          {
            id: 'ellipse',
            label: 'An elliptical orbit whose highest point (apogee) rises on the opposite side of Earth, while still dipping back through the burn point.',
            isCorrect: true,
            feedback:
              'Precisely! The burn point becomes perigee (closest, fastest point), and excess kinetic energy lifts the opposite side of the orbit into a higher apogee.',
          },
          {
            id: 'escape',
            label: 'It escapes Earth’s gravity permanently into deep space.',
            isCorrect: false,
            feedback:
              'Total energy is still negative below 10.85 km/s—Earth’s gravity will slow the spacecraft at apogee and pull it back around.',
          },
          {
            id: 'crash',
            label: 'It spirals immediately into Earth’s atmosphere.',
            isCorrect: false,
            feedback:
              'Slowing down (retrograde burn) lowers the opposite side into the atmosphere to deorbit; speeding up raises the opposite side higher!',
          },
        ],
      },
      professorNote: {
        title: 'Kepler’s Second Law & Angular Momentum',
        formula: 'L = m · r · v_⊥ = constant',
        body: 'In an elliptical orbit, gravity exerts zero torque around Earth’s center, so angular momentum is strictly conserved. That forces the spacecraft to accelerate at perigee (small r, large v) and glide slowly at apogee (large r, small v).',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'math',
      targetConcept: 'Derivatives & Curvature',
      bridgeTitle: 'Velocity Is the Tangent Vector of an Orbit',
      explanation:
        'At every instant along an orbit, velocity points strictly along the tangent line dr/dt while gravity accelerates perpendicular to bend the curve.',
      targetLessonId: 'math-derivative',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Gravity Ignites Stars & Forms Planets',
      bridgeTitle: 'The Same Gravity Built Our Solar System',
      explanation:
        'Universal gravitation collapsed hydrogen clouds into Threshold 2 stars and sculpted dusty disks into Earth’s 4.56-billion-year stable orbit.',
      targetLessonId: 'bighistory-stars',
    },
    {
      targetSubjectId: 'cs',
      targetConcept: 'Numerical Integration Algorithms',
      bridgeTitle: 'Runge-Kutta & Symplectic Integrators Simulate Spacecraft',
      explanation:
        'The live orbit simulator runs 4th-order Runge-Kutta (RK4) for short-horizon accuracy; over million-year solar-system integrations, astrophysicists switch to symplectic integrators (Störmer–Verlet / Wisdom–Holman) to preserve phase-space volume and prevent secular energy drift.',
      targetLessonId: 'cs-binary-search',
    },
  ],
};
