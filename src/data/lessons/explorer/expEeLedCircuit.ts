import type { Lesson } from '../../../types/curriculum';

export const expEeLedCircuitLesson: Lesson = {
  id: 'exp-ee-led-circuit',
  subjectId: 'ee',
  unitId: 'ee-u1',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Don’t Blow the LED!',
  subtitle: 'Swap resistors and test series vs. parallel wiring to hit the safe LED glow zone without popping it.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · Circuits, Resistors & Current Limiting',
  prerequisites: ['Simple Battery Loops'],
  learningObjectives: [
    'Explain why an LED needs a current-limiting resistor to prevent burning out.',
    'Calculate safe resistance using Ohm’s Law: I = (V_battery − V_LED) / R.',
    'Compare how series vs. parallel resistors change total resistance and current.',
  ],
  steps: [
    {
      id: 'exp-ee-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Why Tiny Lights Need Brakes',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'If you hook a tiny {{term:led|LED}} straight to a 9-volt battery, it flashes for a split second—and pops permanently!',
        basicPrinciple:
          'A battery pushes {{term:current|electric current}} hard, and an LED offers almost zero resistance on its own. Adding a {{term:resistor|resistor}} acts like a safety speed bump, slowing current into the bright, safe zone.',
        diagramId: 'exp-led-resistor',
        diagramCaption:
          'A resistor protects the LED by holding electric current inside a safe 6–25 mA window.',
      },
    },
    {
      id: 'exp-ee-s1',
      phase: 'The Intuition Trap',
      title: 'Bigger Number = More Current or Less?',
      prompt:
        'Your 9V circuit currently has a 100 Ω resistor and your LED just POPPED from too much current (70 mA). You want to cut the current down to a safe ~15 mA.',
      quiz: {
        prompt: 'Which resistor should you swap in to save the next LED?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A smaller resistor (like 50 Ω)',
            isCorrect: false,
            feedback:
              'Careful! Lower resistance removes the speed bump—so EVEN MORE current rushes through and blows the LED faster!',
          },
          {
            id: 'b',
            label: 'A larger resistor (like 470 Ω)',
            isCorrect: true,
            feedback:
              'Bingo! Bigger Ohms = stronger brake on current. Jumping from 100 Ω to 470 Ω cuts current down to a crisp, safe 14.9 mA!',
          },
          {
            id: 'c',
            label: 'Remove the resistor completely',
            isCorrect: false,
            feedback:
              'With zero resistor, there is nothing left to limit current—instant smoke!',
          },
        ],
      },
    },
    {
      id: 'exp-ee-s2',
      phase: 'Playable Mission Toy',
      title: 'Tune the Circuit Without Popping the LED',
      prompt:
        'Swap resistors with + / − to land in the green SAFE GLOW zone. Then switch between 2 in Series and 2 in Parallel to see what happens!',
      widget: {
        type: 'led-resistor',
        supplyVoltage: 9,
        ledForwardVoltage: 2,
        initialResistance: 100,
        promptHint:
          'Challenge: Find a resistor that glows safely as 1 Resistor, then test what happens when you put 2 of them in Parallel!',
      },
    },
    {
      id: 'exp-ee-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Series Adds Speed Bumps; Parallel Opens Lanes',
      prompt:
        'In a {{term:series-circuit|series circuit}}, two resistors line up in one lane, doubling resistance and cutting current in half. In a {{term:parallel-circuit|parallel circuit}}, two side-by-side lanes cut total resistance in half—doubling current!',
      formulaReveal: {
        equation: 'I = (V_battery − V_LED) / R_total',
        caption: 'Using {{term:ohms-law|Ohm’s Law}}, 7V ÷ 470 Ω = 14.9 mA—right in the middle of the safe LED window.',
      },
      workedExample: {
        title: 'Worked Example: Sizing Both Resistance and Wattage for a 9 V Red LED',
        problem: 'Drive a red LED (V_f = 2.0 V, target I = 15 mA) from a 9.0 V battery. Find the nearest standard E12 resistor and check whether a ¼ W (250 mW) resistor stays thermally safe.',
        steps: [
          {
            expression: 'V_R = V_battery − V_LED = 9.0 V − 2.0 V = 7.0 V',
            explanation: 'By Kirchhoff’s Voltage Law around the single loop, the resistor must absorb the remaining 7.0 V.',
          },
          {
            expression: 'R = 7.0 V / 0.015 A = 466.7 Ω  ⇒  pick standard 470 Ω (I = 14.9 mA)',
            explanation: 'Rounding slightly up to 470 Ω keeps current safely below 15 mA.',
          },
          {
            expression: 'P_R = V_R · I = 7.0 V × 0.0149 A = 0.104 W (104 mW < 250 mW)',
            explanation: 'Power dissipation is under half the 250 mW rating, giving a comfortable >2× thermal safety margin.',
          },
        ],
        takeaway: 'Every real component choice checks TWO constraints: electrical operating point (I, V) and thermal power rating (P = I²R).',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Lighting the Modern World',
        targetSubjectId: 'bighistory',
        summary:
          'Efficient semiconductor {{term:led|LEDs}} use 85% less energy than old incandescent bulbs—helping humanity power cities with far less planetary heat.',
      },
      professorNote: {
        title: 'Shockley Diode Exponential & Load-Line Stabilization',
        formula: 'I = I_S [ exp(V_D / (n V_T)) − 1 ]   |   r_d = dV_D/dI ≈ n V_T / I',
        body: 'An LED is a p–n junction whose forward current grows exponentially with voltage (thermal voltage V_T = k_B T / q ≈ 25.85 mV at 300 K, ideality factor n ≈ 1.5–2). Above V_f, its incremental dynamic resistance r_d collapses to just a few ohms, so tiny battery fluctuations or thermal warming (dV_f/dT ≈ −2 mV/K) cause thermal runaway unless an external series resistor (or active constant-current driver) enforces a stable load-line intersection.',
        dimensionalOrEngineeringNote:
          'Efficiency note: Dropping 7 V across a resistor to run a 2 V LED wastes 7/9 ≈ 78% of battery energy as heat; high-power LED lighting uses inductive buck converters (switch-mode current regulators) to achieve >90% efficiency.',
      },
    },
    {
      id: 'exp-ee-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: Emergency Resistor Hack',
      prompt:
        'You only have 1,000 Ω (1kΩ) resistors in your toolkit, and one 1kΩ resistor makes your LED glow too dim (7 mA—barely visible). You want around 14 mA!',
      quiz: {
        prompt: 'How should you wire TWO 1,000 Ω resistors together to double the current?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Wire them side-by-side in PARALLEL (500 Ω total)',
            isCorrect: true,
            feedback:
              'Circuit hero! Two 1,000 Ω lanes in parallel act like a single 500 Ω resistor, doubling current cleanly to 14 mA!',
          },
          {
            id: 'b',
            label: 'Wire them end-to-end in SERIES (2,000 Ω total)',
            isCorrect: false,
            feedback:
              'Series stacks both speed bumps in a single path (2,000 Ω), cutting current in HALF to an even dimmer 3.5 mA!',
          },
          {
            id: 'c',
            label: 'It is impossible to get less than 1,000 Ω from 1,000 Ω parts',
            isCorrect: false,
            feedback:
              'Surprising trick of parallel wiring: opening a second lane ALWAYS lowers total resistance below any single branch!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ee',
      targetConcept: 'Drift Velocity & Fields',
      bridgeTitle: 'Level Up: Why Lights Turn On Instantly',
      explanation:
        'Explore the flagship Electrical Engineering lab to see why LEDs light up near light speed even when electrons creep slowly.',
      targetLessonId: 'ee-ohms-law',
    },
    {
      targetSubjectId: 'physics',
      targetConcept: 'Opposing Forces & Balance',
      bridgeTitle: 'Push vs. Opposition Everywhere in Nature',
      explanation:
        'Voltage pushing against resistance mirrors rocket thrust pushing against Mars gravity!',
      targetLessonId: 'exp-physics-mars-lander',
    },
  ],
};
