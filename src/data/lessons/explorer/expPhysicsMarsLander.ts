import type { Lesson } from '../../../types/curriculum';

export const expPhysicsMarsLanderLesson: Lesson = {
  id: 'exp-physics-mars-lander',
  subjectId: 'physics',
  unitId: 'phys-u2',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Land the Mars Lander',
  subtitle: 'Balance Mars gravity and rocket thrust to brake a falling spacecraft for a feather-soft touchdown.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · NGSS MS-PS2-2 Net Force & Motion',
  prerequisites: ['Gravity basics'],
  learningObjectives: [
    'Distinguish downward velocity from upward braking net force.',
    'Explain why thrust must exceed gravity (not just equal it) to slow a falling lander.',
    'Tune thruster force and burn start altitude to achieve a soft touchdown.',
  ],
  steps: [
    {
      id: 'exp-phys-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Winning the Gravity Tug-of-War',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'NASA’s Perseverance rover fell toward Mars faster than a race car—so a rocket backpack had to fire upward to slow it down!',
        basicPrinciple:
          'Falling objects keep moving downward because of {{term:inertia|inertia}}. To slow down a lander’s downward {{term:velocity|velocity}}, upward rocket {{term:thrust|thrust}} must push harder than Mars’s {{term:gravity|gravity}} so the {{term:net-force|net force}} points UP.',
        diagramId: 'exp-mars-lander',
        diagramCaption:
          'When upward thrust beats downward gravity, the upward net force acts like brakes on a falling craft.',
      },
    },
    {
      id: 'exp-phys-s1',
      phase: 'The Intuition Trap',
      title: 'What Happens When Thrust EQUALS Gravity?',
      prompt:
        'Your 1,000 kg Mars lander is falling at 30 m/s downward, and Mars pulls down with 3,720 N. You fire your thruster upward with EXACTLY 3,720 N.',
      quiz: {
        prompt: 'What happens to your falling lander right away?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It stops instantly in mid-air and hovers',
            isCorrect: false,
            feedback:
              'Classic physics trap! Equal forces give ZERO net force—which stops ACCELERATION, not existing motion. Your lander still has 30 m/s of downward inertia!',
          },
          {
            id: 'b',
            label: 'It keeps falling at a steady 30 m/s and crashes!',
            isCorrect: true,
            feedback:
              'Genius physics instinct! Balanced forces mean zero net force—so the lander keeps cruising straight down at 30 m/s. To BRAKE, thrust must EXCEED 3,720 N!',
          },
          {
            id: 'c',
            label: 'It shoots straight back into space',
            isCorrect: false,
            feedback:
              'To reverse direction and rise upward, upward thrust has to be much stronger than 3,720 N—not merely equal to it.',
          },
        ],
      },
    },
    {
      id: 'exp-phys-s2',
      phase: 'Playable Mission Toy',
      title: 'Pilot the Mars Retro-Burn',
      prompt:
        'Adjust Upward Thrust and Burn Altitude using + / −, then tap Test Descent. Land softly at 5.5 m/s or slower without floating back into space!',
      widget: {
        type: 'mars-lander',
        initialThrust: 3400,
        initialBurnAltitude: 160,
        promptHint:
          'Pilot Hint: Try thrust around 6,200 N starting near 210 m—then watch the Force Tug-of-War bars!',
      },
    },
    {
      id: 'exp-phys-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Net Force Changes Velocity—Not Speed Alone',
      prompt:
        'When {{term:thrust|thrust}} is stronger than {{term:gravity|gravity}}, the upward {{term:net-force|net force}} steadily subtracts downward {{term:velocity|velocity}} every second until the lander touches Mars gently.',
      formulaReveal: {
        equation: 'F_net = Thrust − Gravity = m × a',
        caption: 'On Mars (g = 3.72 m/s²), a 1,000 kg craft feels 3,720 N downward—so 6,200 N of thrust gives +2,480 N of upward braking force.',
      },
      workedExample: {
        title: 'Worked Example: Computing Exact Retro-Burn Altitude on Mars',
        problem: 'A 1,000 kg Mars lander descends at v₀ = −30 m/s (downward). With constant upward thrust T = 6,200 N against Mars weight W = 3,721 N, what minimum altitude h is needed to brake to v = 0 m/s?',
        steps: [
          {
            expression: 'F_net = 6,200 N − 3,721 N = +2,479 N  ⇒  a = F_net / m = +2.48 m/s²',
            explanation: 'Positive (upward) net force opposes the negative (downward) velocity.',
          },
          {
            expression: 'v² = v₀² + 2 a Δy  ⇒  0 = (−30)² + 2(2.48)(−h)',
            explanation: 'Apply constant-acceleration work–energy kinematics over downward displacement Δy = −h.',
          },
          {
            expression: 'h = 900 / 4.96 ≈ 181.5 m   (burn duration Δt = 30 / 2.48 ≈ 12.1 s)',
            explanation: 'Igniting below 181.5 m hits Mars fast; igniting right near 182–210 m yields a controlled soft touchdown.',
          },
        ],
        takeaway: 'Kinematics turns Newton’s Second Law into a predictive flight-computer trigger altitude.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Crossing Interplanetary Space',
        targetSubjectId: 'bighistory',
        summary:
          'Using Newton’s laws, human {{term:collective-learning|collective learning}} sent robotic explorers across 225 million km to land safely on another world.',
      },
      professorNote: {
        title: 'Variable-Mass Dynamics & the Tsiolkovsky Rocket Equation',
        formula: 'm(t) dv/dt = −v_e (dm/dt) − m(t) g   ⇒   Δv = v_e ln(m₀ / m_f) − g t_burn',
        body: 'In a real powered descent, expelling propellant continuously reduces spacecraft mass m(t), causing upward acceleration to climb at fixed thrust and adding a gravity-loss term −g·t_burn. That is why real Mars landers (Curiosity, Perseverance) execute a late, high-thrust "suicide burn" or throttleable sky-crane to minimize gravity losses while maintaining closed-loop radar guidance.',
        dimensionalOrEngineeringNote:
          'Validity check: Constant-mass F = ma is accurate to within ~5% only when burned propellant mass Δm ≪ m₀ and atmospheric drag is negligible compared to thrust (Mars surface pressure is ~0.6% of Earth’s, ~610 Pa).',
      },
    },
    {
      id: 'exp-phys-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: Landing on Heavy Earth',
      prompt:
        'Earth’s gravity pulls more than 2.6× harder than Mars (9,800 N on the same 1,000 kg lander). You keep your Mars thruster setting at 6,200 N while falling toward Earth.',
      quiz: {
        prompt: 'What happens during your Earth descent with 6,200 N of thrust?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It still slows down gently, just a little later',
            isCorrect: false,
            feedback:
              'Check the net force: 6,200 N up minus 9,800 N down leaves 3,600 N STILL pulling downward—so it actually keeps speeding up!',
          },
          {
            id: 'b',
            label: 'It keeps accelerating downward and crashes harder!',
            isCorrect: true,
            feedback:
              'Mission ace! Because Earth’s 9,800 N gravity beats 6,200 N thrust, net force points DOWN—the craft actually gains speed until impact unless you add parachutes or stronger engines!',
          },
          {
            id: 'c',
            label: 'It floats away because 6,200 N is a big number',
            isCorrect: false,
            feedback:
              'Big numbers only matter compared to gravity! Since 6,200 N is smaller than Earth’s 9,800 N pull, gravity still wins.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'physics',
      targetConcept: 'Orbital Free Fall',
      bridgeTitle: 'Level Up: Stay in Orbit Without Engines',
      explanation:
        'Ready for Newton’s Cannonball? See how sideways speed lets spacecraft fall around a planet forever.',
      targetLessonId: 'physics-orbit',
    },
    {
      targetSubjectId: 'math',
      targetConcept: 'Rate of Change (Velocity)',
      bridgeTitle: 'Acceleration Is the Slope of Velocity',
      explanation:
        'Changing velocity second by second connects Mars retro-burns straight to derivatives in Mathematics.',
      targetLessonId: 'math-derivative',
    },
  ],
};
