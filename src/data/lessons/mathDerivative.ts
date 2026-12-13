import type { Lesson } from '../../types/curriculum';

export const mathDerivativeLesson: Lesson = {
  id: 'math-derivative',
  subjectId: 'math',
  unitId: 'math-m7',
  track: 'course',
  courseCode: 'M7.3',
  centralQuestion:
    'How can an object have an exact speed at a single frozen instant when speed requires distance divided by elapsed time?',
  interactionSummary:
    'Shrink the secant interval h toward zero on quadratic and sine curves until the secant line locks onto the instantaneous tangent slope.',
  observableOutcome:
    'Define the derivative f′(x) as the limit of secant slopes [f(x + h) − f(x)] / h as h → 0 and evaluate instantaneous rates algebraically.',
  prerequisiteIds: ['math-m7-2'],
  title: 'Why Slope Changes: Discovering the Derivative Visually',
  subtitle: 'How can an object have a speed at a single frozen instant when speed requires distance over time?',
  durationMinutes: 7,
  difficulty: 'Intermediate',
  standardsTag: 'Calculus I · Limit Definition of the Derivative',
  prerequisites: ['Limits & continuity', 'Slope of a secant line'],
  learningObjectives: [
    'Resolve the instantaneous-speed paradox using shrinking secant intervals.',
    'Connect the slope of the tangent line at x to the derivative f′(x).',
    'Predict how curvature changes the value and sign of a derivative.',
  ],
  steps: [
    {
      id: 'math-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: What Is Changing Steepness?',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Glance at a car speedometer while merging onto a highway—it tells you your exact speed right now, even though your speed is changing every split second.',
        basicPrinciple:
          'On a straight ramp, the {{term:slope|slope}} never changes: every step forward lifts you by the exact same height. On a curving hill, however, the steepness shifts smoothly from one inch to the next. Calculus finds that exact local steepness—called the {{term:derivative|derivative}}—by zooming in until the tiny slice of curve behaves like a straight {{term:tangent-line|tangent line}}.',
        diagramId: 'math',
        diagramCaption:
          'A straight ramp has one constant slope; a curving path has a unique local tilt at every spot.',
      },
    },
    {
      id: 'math-s1',
      phase: 'Curiosity Hook',
      title: 'The Frozen Photograph Paradox',
      prompt:
        'A speed camera snaps a crisp photograph of a sprinter accelerating along a track. In that single frozen instant, elapsed time is Δt = 0 seconds and distance moved is Δx = 0 meters. Yet the radar reads 9.4 m/s. How can we measure {{term:slope|steepness}}—or speed—at a single point on a curve like f(x) = ½x²?',
      insightCallout:
        'A straight line has one constant {{term:slope|slope}} everywhere. On a curve, the steepness changes continuously at every single point.',
      widget: {
        type: 'coordinate-graph',
        curve: 'quadratic',
        initialX: 1.5,
        initialH: 1.5,
        showSecant: true,
        showTangent: false,
        promptHint: 'Notice how the dashed secant line bridges two separate points (x and x + h).',
      },
      professorNote: {
        title: "Professor's Note: Zeno's Arrow & Local Linearity",
        body: 'Ancient Greek philosopher Zeno argued that an arrow at any frozen instant occupies a space equal to itself and therefore cannot move. Calculus resolves this by defining instantaneous velocity not as 0/0, but as the unique limit approached by average velocities over arbitrarily tiny time intervals.',
        dimensionalOrEngineeringNote:
          'Modern car speedometers approximate this limit by counting wheel-sensor pulses across ~50 ms intervals—small enough to feel instantaneous, large enough to avoid sensor noise.',
      },
    },
    {
      id: 'math-s2',
      phase: 'Predict First',
      title: 'Commit to an Intuition',
      prompt:
        'Look at the parabola f(x) = ½x². We want the exact slope right at x = 2. Suppose we measure the average slope between x = 2 and x = 2 + h. What happens to our secant slope as we shrink h closer and closer to 0 (say, h = 1 → 0.5 → 0.01)?',
      quiz: {
        prompt: 'What happens to the secant slope (f(2 + h) − f(2)) / h as h shrinks toward 0?',
        allowRetry: true,
        options: [
          {
            id: 'blows-up',
            label: 'It explodes toward infinity because we divide by a tiny number h.',
            isCorrect: false,
            feedback:
              'Good instinct to watch the denominator! Dividing by a tiny h would explode if the numerator stayed fixed—but the vertical rise f(2+h) − f(2) shrinks right alongside h.',
          },
          {
            id: 'zero',
            label: 'It collapses to 0 because both points merge into the same spot.',
            isCorrect: false,
            feedback:
              'Both the rise and the run approach 0, so the ratio looks like 0/0—an indeterminate form, not automatically 0. The curve is still tilted steeply upward at x = 2!',
          },
          {
            id: 'converges',
            label: 'It settles smoothly toward one specific finite number (2.0).',
            isCorrect: true,
            feedback:
              'Exactly right. Because the curve is locally straight when you zoom in, the ratio of shrinking rise to shrinking run stabilizes at the exact tangent slope: 2.0.',
          },
          {
            id: 'constant',
            label: 'It stays identical for every value of h because it is the same curve.',
            isCorrect: false,
            feedback:
              'That is true only for straight lines! Because f(x) = ½x² curves upward, a wider step h reaches steeper ground and produces a larger average slope than a tiny step.',
          },
        ],
      },
    },
    {
      id: 'math-s3',
      phase: 'Interactive Exploration',
      title: 'Collapse the Secant into a Tangent',
      prompt:
        'Use the live graph below. First, drag the step size h all the way down toward 0.05 and watch the dashed {{term:secant-line|secant line}} snap onto the solid {{term:tangent-line|tangent line}}. Then slide x across negative, zero, and positive values to see how the {{term:derivative|derivative}} tracks the curve’s steepness.',
      widget: {
        type: 'coordinate-graph',
        curve: 'quadratic',
        initialX: 2.0,
        initialH: 1.4,
        showSecant: true,
        showTangent: true,
        promptHint: 'Try setting x = 2.0 and sliding h down toward 0.05. Then test x = 0 and x = -2.',
      },
      professorNote: {
        title: 'Formal Algebraic Cancellation for f(x) = ½x²',
        formula: '[½(x + h)² − ½x²] / h = [½(x² + 2xh + h²) − ½x²] / h = x + ½h',
        body: 'Notice why 0/0 disappears! Factoring h out of the numerator cancels the h in the denominator cleanly for all h ≠ 0. Taking the limit as h → 0 leaves simply f′(x) = x.',
        dimensionalOrEngineeringNote:
          'Dimensional check: if x has units of seconds (s) and f(x) has units of meters (m), the quotient [f(x+h) − f(x)] / h has units of m/s—velocity.',
      },
    },
    {
      id: 'math-s4',
      phase: 'Formalize & Connect',
      title: 'The Definition of the Derivative',
      prompt:
        'What you just observed visually is the cornerstone of calculus. Whenever a smooth curve is zoomed in infinitely close around x, it behaves like a straight line with slope f′(x). We write this shrinking-interval process as a {{term:limit|limit}}:',
      formulaReveal: {
        equation: "f′(x) = lim (h → 0) [ f(x + h) − f(x) ] / h",
        caption: 'Instantaneous rate of change: the {{term:limit|limit}} of average rates over vanishing intervals.',
      },
      workedExample: {
        title: 'Worked Example: First-Principles Derivative of h(t) = 5t²',
        problem: 'Prove algebraically that the instantaneous velocity of a rocket at altitude h(t) = 5t² is h′(t) = 10t, and evaluate it at t = 3 s.',
        steps: [
          {
            expression: 'Δh / Δt = [ 5(t + Δt)² − 5t² ] / Δt',
            explanation: 'Write the average velocity over an arbitrary nonzero time window Δt.',
          },
          {
            expression: '= [ 5t² + 10t·Δt + 5(Δt)² − 5t² ] / Δt = 10t + 5Δt  (for Δt ≠ 0)',
            explanation: 'The constant 5t² cancels, allowing clean algebraic division by Δt without ever evaluating 0/0.',
          },
          {
            expression: 'h′(t) = lim (Δt → 0) (10t + 5Δt) = 10t  ⇒  h′(3) = 30 m/s',
            explanation: 'The quadratic remainder 5Δt vanishes linearly as Δt → 0, isolating the exact tangent slope.',
          },
        ],
        takeaway: 'Differentiation extracts the unique linear approximation f(x + h) = f(x) + f′(x)·h + o(h) near x.',
      },
      insightCallout:
        'For f(x) = ½x², the tangent slope at any point x is simply f′(x) = x. At x = −2 the curve falls with slope −2; at x = 0 it bottoms out flat (slope 0); at x = 3 it rises with slope +3.',
      widget: {
        type: 'coordinate-graph',
        curve: 'sine',
        initialX: 0,
        initialH: 0.25,
        showSecant: true,
        showTangent: true,
        promptHint: 'Explore a wave f(x) = 2 sin(x) + 2.5! Where is the tangent slope exactly zero?',
      },
      professorNote: {
        title: 'Local Linearity, Fréchet Derivatives & Pathological Counterexamples',
        formula: 'f(x + h) = f(x) + L(h) + o(‖h‖)   as ‖h‖ → 0',
        body: 'In real analysis and multivariable calculus, differentiability is defined as best linear approximation: the derivative is the bounded linear map L (the Jacobian in ℝⁿ, or Fréchet derivative on Banach spaces) whose residual decays faster than ‖h‖. Continuity does NOT imply differentiability: corners (|x| at 0), vertical tangents (∛x at 0), and even the Weierstrass function—continuous everywhere yet differentiable nowhere—break local linearity.',
        dimensionalOrEngineeringNote:
          'Numerical caution: On finite-precision IEEE-754 floating-point hardware, shrinking h too far causes catastrophic cancellation in f(x+h) − f(x); central differences [f(x+h) − f(x−h)] / (2h) at h ≈ ε_mach¹ᐟ³ (or automatic differentiation via dual numbers) minimize total truncation + roundoff error.',
      },
    },
    {
      id: 'math-s5',
      phase: 'Mastery Challenge',
      title: 'Apply It to a Rocket Launch',
      prompt:
        'Suppose a model rocket’s altitude in meters after t seconds is modeled by h(t) = 5t². Using what you discovered about secant slopes shrinking to a tangent, what is the rocket’s exact instantaneous upward velocity at t = 3 seconds?',
      quiz: {
        prompt: 'Compute the instantaneous velocity h′(3) for h(t) = 5t²:',
        allowRetry: true,
        options: [
          {
            id: '45',
            label: '45 m/s',
            sublabel: 'Computed h(3) = 5(3)²',
            isCorrect: false,
            feedback:
              '45 meters is the rocket’s altitude (position) at t = 3, not its velocity. Check the units: position is in meters, while velocity is meters per second.',
          },
          {
            id: '15',
            label: '15 m/s',
            sublabel: 'Computed average velocity h(3) / 3',
            isCorrect: false,
            feedback:
              '15 m/s is the average velocity across the entire first 3 seconds (from t = 0 to t = 3). Because the rocket is continuously accelerating, its speed right at t = 3 is double that average!',
          },
          {
            id: '30',
            label: '30 m/s',
            sublabel: 'Evaluated limit [5(3+h)² − 5(3)²] / h = 10(3)',
            isCorrect: true,
            feedback:
              'Spot on! Expanding [5(t+h)² − 5t²]/h gives 10t + 5h. As h → 0, h′(t) = 10t, so at t = 3 s the rocket climbs at exactly 30 m/s.',
          },
          {
            id: '10',
            label: '10 m/s',
            sublabel: 'Used the constant acceleration factor 10',
            isCorrect: false,
            feedback:
              '10 m/s² is the rocket’s constant acceleration (the derivative of velocity!). To find velocity at t = 3 s, multiply acceleration by elapsed time: 10 × 3.',
          },
        ],
      },
      professorNote: {
        title: 'Power Rule & Physical Kinematics',
        formula: 'h(t) = ½ a t²  ⇒  v(t) = h′(t) = a t  ⇒  a(t) = v′(t) = a',
        body: 'In physics, h(t) = 5t² corresponds to constant acceleration a = 10 m/s² from rest. Taking the derivative once gives velocity; taking it twice recovers acceleration.',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'physics',
      targetConcept: 'Orbital Velocity & Acceleration',
      bridgeTitle: 'Calculus Powers Orbital Trajectories',
      explanation:
        'Newton invented calculus specifically to prove how an inverse-square gravitational force continuously bends a velocity vector into circular and elliptical orbits.',
      targetLessonId: 'physics-orbit',
    },
    {
      targetSubjectId: 'ee',
      targetConcept: 'Current as Rate of Charge Flow',
      bridgeTitle: 'Electric Current Is a Derivative',
      explanation:
        'Electric current I = dq/dt is literally the instantaneous derivative of electric charge passing through a wire cross-section per second.',
      targetLessonId: 'ee-ohms-law',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Collective Learning & Scientific Revolution',
      bridgeTitle: 'Calculus Accelerated Threshold 8',
      explanation:
        'Newton and Leibniz’s notation let generations of engineers model steam engines, planetary orbits, and electromagnetic waves with precision.',
      targetLessonId: 'bighistory-stars',
    },
  ],
};
