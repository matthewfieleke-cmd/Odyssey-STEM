import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_1_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-1-1',
    courseCode: 'CE1.1',
    unitId: 'ce-m1',
    title: 'Voltage, Current & Closed Loops',
    centralQuestion:
      'Why does a flashlight bulb stay completely dark when touched to a battery’s + terminal with only one wire?',
    observableOutcome:
      'Electric current flows only around an unbroken closed return loop, whereas voltage sits as potential difference across two points even when an open switch blocks all flow.',
    interactionSummary:
      'Open and close the circuit switch and sweep battery voltage on the Signal Bench meter to compare voltage across an open gap against current around a closed loop.',
    prerequisiteIds: [],
    prerequisites: ['Everyday curiosity about batteries and switches'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · Signals, Circuits & Switches',
    buildDiscover: {
      title: 'Probe Voltage Push vs. Closed-Loop Current',
      prompt:
        'Toggle **Circuit Switch** open and closed and adjust battery {{term:voltage|voltage}} on the bench below. Watch how {{term:current|current}} drops to 0 mA everywhere the instant the loop opens—even though full battery voltage still waits across the open switch gap ready to light the indicator lamp!',
      widget: {
        type: 'ce-signal-bench',
        mode: 'closed-loop',
        initialVoltage: 3.3,
        initialR1: 330,
        initialLoopClosed: false,
        goalDescription: 'Compare meter readings with the circuit switch open vs. closed at 3.3 V.',
        promptHint: 'Click Circuit Switch to close and open the loop, then slide Battery Voltage to watch loop current respond live.',
      },
      insightCallout:
        'Voltage is measured ACROSS two points (like height difference), while current flows THROUGH a closed loop (like a continuous bicycle chain).',
    },
    whyItWorks: {
      title: 'Why Every Circuit Needs a Complete Return Path',
      prompt:
        'Charge cannot pile up forever at the end of a dead-end wire. For steady {{term:current|current}} I to light a lamp—or carry a {{term:bit|bit}} of information from one part of a device to another—electrons need both a forward wire and a shared 0 V return wire (called **Ground**) completing the loop:',
      formulaReveal: {
        equation: 'Closed Loop: I = V / R     |     Open Loop (R → ∞): I = 0 A,  V_gap = V_supply',
        caption:
          'Opening a switch makes path resistance effectively infinite, halting current everywhere in the loop while placing full battery voltage across the open gap.',
      },
      workedExample: {
        title: 'Tracing a 3.3 V Battery Pack, Pushbutton & Indicator Lamp',
        problem:
          'A 3.3 V battery pack connects through a 330 Ω indicator lamp back to the battery’s negative (−) Ground wire via a pushbutton switch. Find the loop current when the button is released vs. pressed.',
        steps: [
          {
            expression: 'Button released (open loop): I = 0 mA,  V_switch = 3.3 V',
            explanation: 'With an air gap breaking the return path, zero steady current flows, and all 3.3 V sits across the open button while the lamp stays dark.',
          },
          {
            expression: 'Button pressed (closed loop): I = 3.3 V / 330 Ω = 0.010 A = 10 mA',
            explanation: 'Pressing the switch completes the return path to the battery’s negative (0 V) side, sending an identical 10 mA everywhere around the single loop to light the lamp.',
          },
        ],
        takeaway:
          'First rule on every circuit bench: whenever a lamp or buzzer stays silent, check both battery voltage AND an unbroken return wire!',
      },
      goDeeper: {
        title: 'Charge Conservation Around a Loop & Motherboard Ground Planes',
        formula: 'I_entering = I_leaving   |   V_AB = V_A − V_B',
        body: 'Because electric charge is strictly conserved, the current entering any component in a single loop equals the current leaving it at every instant. Inside laptops and phones, circuit-board designers dedicate an entire flat copper sheet (called a Ground plane) underneath signal wires so every electrical pulse has an unbroken return path right beneath it.',
        dimensionalOrEngineeringNote:
          'Unit check: 1 Volt (J/C) divided by 1 Ohm (V/A) equals 1 Ampere (1 Coulomb of charge passing per second, or ~6.24 × 10¹⁸ electrons/s).',
      },
    },
    yourTurn: {
      title: 'Calculate Loop Current From a 5 V Battery Pack',
      prompt:
        'You wire a 5 V battery pack across a closed test loop with a 250 Ω indicator load back to the battery’s 0 V return wire. How many milliamps (mA) of {{term:current|current}} flow around the loop?',
      mathInput: {
        prompt: 'Enter the closed-loop current in milliamps (mA):',
        correctAnswer: 20,
        tolerance: 0.2,
        unit: 'mA',
        hint: 'Compute I = 5 V / 250 Ω in Amperes, then multiply by 1,000 to convert A to mA.',
        explanation:
          'Clean calculation! I = 5 V / 250 Ω = 0.020 A = 20 mA flowing uniformly through every point of the closed loop.',
      },
    },
    applyIt: {
      title: 'Spot the Missing Return Wire Between Two Battery Boxes',
      prompt:
        'A student connects a handheld button box’s Signal wire to an indicator lamp box, powers each box with its own separate battery, and wonders why pressing the button does nothing.',
      quiz: {
        prompt: 'Which single wire fix completes the circuit so the indicator box can read the button box?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Use a thicker Signal wire so more voltage can squeeze through.',
            isCorrect: false,
            feedback:
              'Wire thickness slightly lowers resistance, but without a return wire there is still no closed loop or shared 0 V baseline.',
          },
          {
            id: 'b',
            label: 'Connect the button box’s negative (0 V Ground) wire to the indicator box’s negative (0 V Ground) wire to complete the return loop.',
            isCorrect: true,
            feedback:
              'Bingo! Voltage is always a difference relative to a shared baseline—connecting both 0 V Ground wires together completes the loop so current and signals can travel between the two boxes.',
          },
          {
            id: 'c',
            label: 'Tie both positive (+) battery terminals together while leaving the negative (0 V) return wires separate.',
            isCorrect: false,
            feedback:
              'Connecting unequal positive batteries can drain one battery into the other, and the two boxes still lack a shared 0 V Ground return wire.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Ohm’s Law & Electron Drift',
        bridgeTitle: 'Dive Deeper Into Circuit Physics',
        explanation: 'Explore how electric fields propagate near light speed while individual copper electrons drift slowly.',
        targetLessonId: 'ee-ohms-law',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-2',
    courseCode: 'CE1.2',
    unitId: 'ce-m1',
    title: 'Resistance, Current Limiting & Thermal Power',
    centralQuestion:
      'Why do processor chips get hot enough to need copper heat pipes and cooling fans when they only move 1s and 0s?',
    observableOutcome:
      'Resistors tame current via Ohm’s Law I = V / R while converting electrical energy into heat at rate P = V · I = I²R = V² / R.',
    interactionSummary:
      'Sweep resistance R and supply voltage V on the Signal Bench to watch current I and thermal dissipation P = V² / R trade off in real time.',
    prerequisiteIds: ['ce-c-1-1'],
    prerequisites: ['Voltage, current, and closed loops (CE1.1)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · Ohm’s Law & Thermal Budgets',
    buildDiscover: {
      title: 'Balance Current Limiting Against Heat Dissipation',
      prompt:
        'Use the Signal Bench in {{term:ohms-law|Ohm’s Law}} meter mode to vary supply {{term:voltage|voltage}} V and load {{term:resistance|resistance}} R. Watch how halving R doubles current I, whereas doubling V quadruples thermal power P = V² / R across circuits that feed {{term:transistor-switch|transistor switches}}!',
      widget: {
        type: 'ce-signal-bench',
        mode: 'ohms-meter',
        initialVoltage: 5,
        initialR1: 500,
        goalDescription: 'Observe how doubling voltage from 2.5 V to 5.0 V quadruples power dissipation.',
        promptHint: 'Compare power P when V = 2.5 V vs. V = 5.0 V at fixed R = 500 Ω.',
      },
      insightCallout:
        'Doubling voltage pushes twice the current AND gives each unit of charge twice the energy—multiplying heat power by 2 × 2 = 4!',
    },
    whyItWorks: {
      title: 'Ohm’s Law Meets Joule Heating',
      prompt:
        'Every collision between moving electrons and vibrating silicon or carbon atoms transfers kinetic energy into heat. Combining {{term:ohms-law|Ohm’s Law}} (I = V / R) with {{term:electric-power|electrical power}} (P = V · I) explains why modern CPUs dropped from 5 V in the 1990s down to ~0.8 V today:',
      formulaReveal: {
        equation: 'I = V / R     and     P = V · I = I²R = V² / R',
        caption:
          'Resistance limits current linearly, while power dissipation scales quadratically with voltage (V²) and current (I²).',
      },
      workedExample: {
        title: 'Sizing a Safe Current-Limiting Resistor for a Status LED',
        problem:
          'A 5.0 V power supply drives a green indicator LED (a tiny solid-state lamp that uses 2.0 V when glowing at a safe target current of 10 mA = 0.010 A). What series resistor R is needed, and how much heat power does R dissipate?',
        steps: [
          {
            expression: 'V_R = V_supply − V_LED = 5.0 V − 2.0 V = 3.0 V',
            explanation: 'The resistor must absorb the remaining 3.0 V between the 5.0 V supply and the 2.0 V LED.',
          },
          {
            expression: 'R = V_R / I = 3.0 V / 0.010 A = 300 Ω',
            explanation: 'A 300 Ω series resistor limits loop current to a crisp, safe 10 mA.',
          },
          {
            expression: 'P_R = V_R · I = 3.0 V × 0.010 A = 0.030 W = 30 mW',
            explanation: '30 mW is well below a standard 125 mW (1/8 W) resistor’s safe heat rating.',
          },
        ],
        takeaway:
          'Circuit designers always check BOTH current (will the LED survive?) and power (will the resistor overheat?).',
      },
      goDeeper: {
        title: 'Why Dropping Chip Supply Voltage Saved Computing From Melting',
        formula: 'P_ratio = (V_new / V_old)² = (0.8 V / 5.0 V)² = 0.0256  (97.4% less energy per resistive/capacitive swing)',
        body: 'Early desktop processors ran on 5.0 V power supplies. Because both resistive heating (V²/R) and wire-charging energy (½ C V²) scale with the SQUARE of voltage, lowering processor voltage from 5.0 V to 0.8 V cuts energy per bit transition nearly forty-fold—allowing smartphones to pack 15 billion tiny switches into your pocket without a fan.',
        dimensionalOrEngineeringNote:
          'Thermal limit: A laptop CPU dissipating 45 W in a 1 cm² silicon die produces a heat flux of 45 W/cm²—hotter per square centimeter than a kitchen hotplate unless spread by a copper vapor chamber!',
      },
    },
    yourTurn: {
      title: 'Check Thermal Power in a 1,000 Ω Resistor',
      prompt:
        'When a closed switch connects a 1,000 Ω (1 kΩ) resistor across a 5 V battery supply (from 5 V down to 0 V), how many milliwatts (mW) of heat power does that resistor dissipate?',
      mathInput: {
        prompt: 'Enter power dissipated in milliwatts (mW):',
        correctAnswer: 25,
        tolerance: 0.5,
        unit: 'mW',
        hint: 'Use P = V² / R = 5² / 1000 in Watts, then multiply by 1,000 for milliwatts.',
        explanation:
          'Spot on! P = 25 / 1000 = 0.025 W = 25 mW—cool and safe for continuous operation.',
      },
    },
    applyIt: {
      title: 'Predict the Impact of Halving Supply Voltage',
      prompt:
        'An electronics designer lowers a circuit’s supply voltage from 3.6 V down to 1.8 V while keeping the resistor R unchanged.',
      quiz: {
        prompt: 'What happens to the heat power P = V² / R dissipated in that termination resistor?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Power drops to half (50%) because voltage was cut in half.',
            isCorrect: false,
            feedback:
              'Current I = V / R drops in half, AND voltage V drops in half—so their product P = V · I drops by ½ × ½!',
          },
          {
            id: 'b',
            label: 'Power stays constant because resistance R did not change.',
            isCorrect: false,
            feedback:
              'With smaller V across the same R, less current flows and each charge loses less energy.',
          },
          {
            id: 'c',
            label: 'Power drops to one-quarter (25%) of its original value because P scales with V².',
            isCorrect: true,
            feedback:
              'Exact quadratic scaling! (1.8 / 3.6)² = (1/2)² = 1/4, slashing heat dissipation by 75%.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'LED Current Limiting',
        bridgeTitle: 'Protect Real LEDs on a Breadboard',
        explanation: 'See what happens to a delicate semiconductor LED when its series resistor is too small.',
        targetLessonId: 'exp-ee-led-circuit',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-3',
    courseCode: 'CE1.3',
    unitId: 'ce-m1',
    title: 'Voltage Dividers: Turning Sensors Into Signals',
    centralQuestion:
      'A computer chip’s input wire can only read voltage—so how can it sense temperature, light, or a joystick knob whose resistance changes?',
    observableOutcome:
      'Two series resistors split supply voltage in proportion to resistance via V_out = V_in · R₂ / (R₁ + R₂), converting physical resistance changes into readable analog voltages.',
    interactionSummary:
      'Adjust top resistor R₁ and bottom sensor resistor R₂ on the Signal Bench divider to steer V_out smoothly between 0 V and V_supply.',
    prerequisiteIds: ['ce-m1-2'],
    prerequisites: ['Ohm’s Law in series loops (CE1.2)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · Sensor Conditioning & Dividers',
    buildDiscover: {
      title: 'Steer Midpoint Voltage With Two Series Resistors',
      prompt:
        'On the **Voltage Divider Sensor** bench below, slide R₁ (top fixed resistor) and R₂ (bottom sensor resistor) to watch how the midpoint tap V_out responds as resistance changes.',
      widget: {
        type: 'ce-signal-bench',
        mode: 'divider-sensor',
        initialVoltage: 5,
        initialR1: 1000,
        initialR2: 1000,
        goalDescription: 'Find the R₂ / R₁ ratio that places V_out at exactly half of V_in, then above 3.5 V.',
        promptHint: 'Set R₁ = R₂ first, then make R₂ three times larger than R₁ and read V_out.',
      },
      insightCallout:
        'Only the RATIO R₂ / (R₁ + R₂) sets V_out: two 1 kΩ resistors and two 100 kΩ resistors both output ½ V_in, though 100 kΩ wastes 100× less battery current!',
    },
    whyItWorks: {
      title: 'Same Series Current, Proportional Voltage Share',
      prompt:
        'When a voltage-measuring input has very high resistance (drawing virtually zero current out the middle tap), the exact same series {{term:current|current}} I = V_in / (R₁ + R₂) flows through both resistors:',
      formulaReveal: {
        equation: 'V_out = I · R₂ = V_in · R₂ / (R₁ + R₂)',
        caption:
          'When R₂ ≫ R₁, V_out approaches V_in; when R₂ ≪ R₁, V_out approaches 0 V; when R₁ = R₂, V_out = ½ V_in.',
      },
      workedExample: {
        title: 'Reading a Light-Sensing Photoresistor on a 3.3 V Supply',
        problem:
          'A photoresistor (a light-sensing resistor) has R₂ = 3 kΩ in bright sun and 27 kΩ in shade, paired with a top resistor R₁ = 3 kΩ on a V_in = 3.3 V supply. Compute V_out in sun vs. shade.',
        steps: [
          {
            expression: 'Bright sun (R₂ = 3 kΩ): V_out = 3.3 V × 3 / (3 + 3) = 1.65 V',
            explanation: 'Equal 3 kΩ resistances split the 3.3 V supply cleanly in half.',
          },
          {
            expression: 'Shade (R₂ = 27 kΩ): V_out = 3.3 V × 27 / (3 + 27) = 3.3 × 0.90 = 2.97 V',
            explanation: 'As R₂ grows to 9× R₁, R₂ claims 90% of the supply voltage—giving a crisp 2.97 V "dark" signal!',
          },
        ],
        takeaway:
          'Pairing any resistive sensor (light, heat, flex, force) with one fixed resistor turns physics into a clean voltage signal.',
      },
      goDeeper: {
        title: 'Divider Loading Error & High-Resistance Inputs',
        formula: 'R₂_effective = (R₂ · R_load) / (R₂ + R_load)   ⇒   Keep R_load ≥ 100 · R₂',
        body: 'The simple divider equation assumes zero current leaks out the V_out tap. If you connect a low-resistance 1 kΩ speaker directly to a 10 kΩ / 10 kΩ divider, the 1 kΩ load sits in parallel with R₂ and drags V_out down from 50% to below 9%! Modern chip inputs have megaohm-to-gigaohm input resistance, leaving sensor dividers undisturbed.',
        dimensionalOrEngineeringNote:
          'Design sweet spot: 10 kΩ to 47 kΩ dividers draw under 0.3 mA from a 3.3 V coin cell while remaining immune to stray board leakage.',
      },
    },
    yourTurn: {
      title: 'Compute Sensor Tap Voltage',
      prompt:
        'A 5.0 V battery feeds a voltage divider with top resistor R₁ = 1 kΩ and a bottom thermistor (temperature-sensing resistor) R₂ = 4 kΩ. Assuming the meter connected at the midpoint draws virtually zero current, what voltage V_out appears at the midpoint?',
      mathInput: {
        prompt: 'Enter V_out in Volts:',
        correctAnswer: 4,
        tolerance: 0.05,
        unit: 'V',
        hint: 'Compute V_out = 5.0 × 4 / (1 + 4).',
        explanation:
          'Spot on! R₂ holds 4 / 5 = 80% of total series resistance, so V_out = 0.80 × 5.0 V = 4.0 V.',
      },
    },
    applyIt: {
      title: 'Choose Resistor Scale for a Coin-Cell Weather Tag',
      prompt:
        'You need V_out = 1.65 V from a 3.3 V coin-cell battery as a halfway reference into a high-resistance voltage-sensing input. Three resistor pairs all give ½ × 3.3 V = 1.65 V.',
      quiz: {
        prompt: 'Which equal resistor pair best preserves battery life while staying practical on a circuit board?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'R₁ = 10 Ω and R₂ = 10 Ω (total 20 Ω).',
            isCorrect: false,
            feedback:
              'At 20 Ω total, 3.3 V / 20 Ω = 165 mA drains a tiny CR2032 coin cell dead in under an hour!',
          },
          {
            id: 'b',
            label: 'R₁ = 47 kΩ and R₂ = 47 kΩ (total 94 kΩ).',
            isCorrect: true,
            feedback:
              'Great engineering tradeoff! 3.3 V / 94 kΩ draws only ~35 microamps—running for months while easily feeding a high-resistance input.',
          },
          {
            id: 'c',
            label: 'Remove R₁ completely and leave the input wire disconnected in mid-air.',
            isCorrect: false,
            feedback:
              'An unconnected ("floating") input wire acts like a tiny antenna, picking up static electricity and room hum unpredictably.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Analog-to-Digital Conversion',
        bridgeTitle: 'Turn Divider Voltages Into Binary Numbers',
        explanation: 'In Subtopic 8, an ADC quantizes your divider’s continuous voltage into crisp N-bit integers.',
        targetLessonId: 'ce-m8-2',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-4',
    courseCode: 'CE1.4',
    unitId: 'ce-m1',
    title: 'Analog Noise vs. Digital Thresholds & Noise Margins',
    centralQuestion:
      'Every copper wire picks up electromagnetic noise—how can computers copy a file a billion times without a single bit blurring?',
    observableOutcome:
      'Digital gates map wide low/high voltage bands separated by a forbidden zone back onto crisp 0 V and VDD rails, erasing accumulated analog noise at every stage.',
    interactionSummary:
      'Inject voltage ripple onto an analog wire on the Signal Bench and watch how digital threshold restoration cleans noisy inputs unless noise crosses the forbidden band.',
    prerequisiteIds: ['ce-m1-3'],
    prerequisites: ['Voltage signals and dividers (CE1.3)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · Digital Abstraction & Noise Margins',
    buildDiscover: {
      title: 'Test Signal Restoration Across the Forbidden Zone',
      prompt:
        'Sweep the noisy signal voltage across the {{term:logic-threshold|digital threshold}} bands below. Notice how any input safely below V_IL snaps cleanly to Logic 0 and any input above V_IH snaps cleanly to Logic 1—restoring a crisp {{term:bit|bit}}!',
      widget: {
        type: 'ce-signal-bench',
        mode: 'digital-threshold',
        initialVoltage: 2.8,
        goalDescription: 'Explore the LOW band, the forbidden middle zone, and the HIGH band.',
        promptHint: 'Drag signal voltage into the forbidden middle band to see why ambiguous voltages break digital guarantees.',
      },
      insightCallout:
        'Photocopying an analog photograph 50 times turns it to gray mush; copying digital bits 50 million times stays 100% identical because every gate re-snaps voltages to fresh rails!',
    },
    whyItWorks: {
      title: 'The Static Discipline: Output Stricter Than Input',
      prompt:
        'Digital hardware stays reliable because every sender promises to output voltages CLOSER to the rails (≤ V_OL for 0, ≥ V_OH for 1) than the receiver demands (≤ V_IL for 0, ≥ V_IH for 1). The safety cushions in between are the {{term:logic-threshold|noise margins}}:',
      formulaReveal: {
        equation: 'NM_H = V_OH − V_IH     and     NM_L = V_IL − V_OL',
        caption:
          'As long as wire interference stays smaller than min(NM_H, NM_L), zero bit errors occur across arbitrarily long chains of gates.',
      },
      workedExample: {
        title: 'Calculating High and Low Noise Margins for a 3.3 V Digital Link',
        problem:
          'A 3.3 V digital logic family guarantees sender outputs V_OL = 0.2 V (max for 0) and V_OH = 3.0 V (min for 1), while receivers accept V_IL = 0.9 V (max for 0) and V_IH = 2.3 V (min for 1). Find NM_L, NM_H, and the forbidden zone width.',
        steps: [
          {
            expression: 'NM_L = V_IL − V_OL = 0.9 V − 0.2 V = 0.7 V',
            explanation: 'A Logic 0 wire can pick up +0.7 V of ground-bounce spikes and still read unambiguously as 0.',
          },
          {
            expression: 'NM_H = V_OH − V_IH = 3.0 V − 2.3 V = 0.7 V',
            explanation: 'A Logic 1 wire can droop by −0.7 V of crosstalk noise and still read unambiguously as 1.',
          },
          {
            expression: 'Forbidden Zone: 0.9 V < V_in < 2.3 V  (width = 1.4 V)',
            explanation: 'Steady signals must never linger between 0.9 V and 2.3 V, only slice briskly through during transitions.',
          },
        ],
        takeaway:
          'Regenerative voltage gain (> 1 slope through the middle) is the secret superpower separating digital logic from passive dividers.',
      },
      goDeeper: {
        title: 'Regenerative Gain & Why Analog Computers Lost to Digital',
        formula: '|dV_out / dV_in| > 1  at switching midpoint  ⇒  Noise attenuation per gate stage',
        body: 'In the 1940s, engineers debated analog electronic integrators versus binary digital machines. Analog voltages represent numbers directly (e.g., 2.417 V = 241.7), so 10 mV of thermal noise permanently corrupts the third decimal digit. By giving logic gates steep voltage gain at the switching threshold, digital circuits sacrifice continuous precision per wire in exchange for unlimited, noise-free composability across billions of gates.',
        dimensionalOrEngineeringNote:
          'High-speed DDR5 and PCIe links use differential wire pairs so external interference hits both wires equally and cancels out at the receiver.',
      },
    },
    yourTurn: {
      title: 'Compute High-Level Noise Margin NM_H',
      prompt:
        'A 1.8 V mobile processor guarantees driver output V_OH = 1.65 V (minimum HIGH output) and receiver threshold V_IH = 1.20 V (minimum HIGH input). What is the high-state {{term:logic-threshold|noise margin}} NM_H in Volts?',
      mathInput: {
        prompt: 'Enter NM_H in Volts:',
        correctAnswer: 0.45,
        tolerance: 0.01,
        unit: 'V',
        hint: 'Subtract the receiver’s minimum HIGH threshold from the sender’s minimum HIGH output: V_OH − V_IH.',
        explanation:
          'Exact! NM_H = 1.65 V − 1.20 V = 0.45 V (450 mV) of guaranteed noise immunity on every HIGH bit.',
      },
    },
    applyIt: {
      title: 'Spot a Mixed-Voltage Interface Hazard',
      prompt:
        'A 1.8 V sensor chip (whose Logic 1 output is V_OH = 1.7 V) is wired straight into an older 5.0 V logic chip whose minimum HIGH input threshold is V_IH = 3.5 V.',
      quiz: {
        prompt: 'What happens when the 1.8 V sensor sends a Logic 1 (1.7 V) to the 5.0 V chip?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It works fine because any positive voltage above 0 V counts as Logic 1.',
            isCorrect: false,
            feedback:
              'Digital inputs do NOT treat 0.1 V or 1.7 V as HIGH on a 5 V chip—the signal must clear V_IH = 3.5 V!',
          },
          {
            id: 'b',
            label: 'It fails! 1.7 V falls below V_IH = 3.5 V (negative noise margin), so a level-shifter circuit is required.',
            isCorrect: true,
            feedback:
              'Spot-on hardware diagnosis! NM_H = 1.7 V − 3.5 V = −1.8 V, leaving the signal stranded below the 5 V receiver’s HIGH threshold.',
          },
          {
            id: 'c',
            label: 'The 1.8 V signal automatically amplifies itself inside the copper wire.',
            isCorrect: false,
            feedback:
              'Passive copper traces only attenuate signals slightly; active transistor level-shifters are needed to translate between voltage domains.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Binary Information Encoding',
        bridgeTitle: 'Clean Bits Enable Reliable Software',
        explanation: 'Once thresholds guarantee error-free 0s and 1s, Computer Science encodes text, audio, and code on top.',
        targetLessonId: 'cs-m2-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-5',
    courseCode: 'CE1.5',
    unitId: 'ce-m1',
    title: 'The MOSFET Switch & NMOS Inverter',
    centralQuestion:
      'Mechanical relays click only a few hundred times per second—how can a solid piece of silicon with zero moving parts flip ON and OFF billions of times a second?',
    observableOutcome:
      'Raising gate voltage above threshold V_th on an NMOS transistor creates an electric-field channel that pulls the output node down to Ground, turning a pull-up circuit into a fast NOT gate (inverter).',
    interactionSummary:
      'Drive the MOSFET gate voltage on the Signal Bench in single-NMOS and inverter topologies to watch the channel close and the output voltage invert.',
    prerequisiteIds: ['ce-m1-4'],
    prerequisites: ['Digital thresholds (CE1.4)', 'Voltage dividers (CE1.3)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · MOSFET Switching & Inversion',
    buildDiscover: {
      title: 'Drive a Silicon MOSFET With Pure Electric Field',
      prompt:
        'Test the {{term:transistor-switch|MOSFET switch}} in Inverter topology below. Raise Gate voltage V_G above threshold V_th: watch the NMOS channel close to Ground and pull Output Y LOW—building a real {{term:not-gate|NOT gate}} with zero moving parts!',
      widget: {
        type: 'ce-signal-bench',
        mode: 'mosfet-switch',
        switchTopology: 'inverter',
        initialGateV: 0,
        goalDescription: 'Sweep Gate voltage from 0 V to 3.3 V to watch V_out invert from HIGH to LOW.',
        promptHint: 'Compare V_out when V_G = 0 V (NMOS open) vs. V_G = 3.3 V (NMOS conducting to Ground).',
      },
      insightCallout:
        'Because an insulating oxide layer separates the Gate from the channel, almost zero steady DC current flows into the Gate—voltage alone flips the switch!',
    },
    whyItWorks: {
      title: 'Pull-Up vs. Pull-Down: How Switching Creates Inversion',
      prompt:
        'An n-channel {{term:transistor-switch|MOSFET}} (NMOS) sits between output Y and Ground (0 V), paired with a pull-up element to VDD. When Input A = 0, the NMOS is an open switch so Y is pulled HIGH (1); when Input A = 1, the NMOS closes a low-resistance path to Ground so Y drops LOW (0):',
      formulaReveal: {
        equation: 'V_GS < V_th ⇒ NMOS OFF (Y = 1)     |     V_GS > V_th ⇒ NMOS ON (Y = 0)   ⇒   Y = NOT A',
        caption:
          'Connecting a voltage-controlled pull-down switch below a pull-up naturally inverts logic levels.',
      },
      workedExample: {
        title: 'Tracing Output Voltage of a Resistor-Pull-Up NMOS Inverter',
        problem:
          'An NMOS transistor (ON resistance R_on = 50 Ω when V_G = 3.3 V; OFF resistance ≈ ∞ when V_G = 0 V) sits below a R_pullup = 4,950 Ω resistor on VDD = 3.3 V. Compute V_out for Input LOW vs. Input HIGH.',
        steps: [
          {
            expression: 'Input LOW (V_G = 0 V < V_th): NMOS OFF ⇒ I = 0,  V_out = 3.3 V (Logic 1)',
            explanation: 'With the bottom switch open, zero current flows through R_pullup and V_out sits right at 3.3 V.',
          },
          {
            expression: 'Input HIGH (V_G = 3.3 V > V_th): V_out = 3.3 × 50 / (4950 + 50) = 0.033 V (Logic 0)',
            explanation: 'With NMOS conducting at 50 Ω, the divider pulls V_out down to 33 mV—deep inside the Logic 0 band!',
          },
        ],
        takeaway:
          'Notice one catch with a resistor pull-up: while Y = 0, steady current 3.3 V / 5 kΩ = 0.66 mA leaks continuously as heat (which Lesson CE1.7 will cure with CMOS!).',
      },
      goDeeper: {
        title: 'Field-Effect Channels & Why Gate Oxide Changed Civilization',
        formula: 'I_G,DC ≈ 0 A (insulated gate capacitor)   |   t_switch ≈ C_gate · V_DD / I_on',
        body: 'In a Metal-Oxide-Semiconductor Field-Effect Transistor, a nanometer-thin dielectric insulator separates the metal gate from lightly doped silicon beneath it. Applying positive gate voltage attracts mobile electrons into a thin conductive inversion channel connecting Source to Drain in picoseconds—allowing one gate output to fan out and drive several downstream gates easily.',
        dimensionalOrEngineeringNote:
          'Modern FinFET and Gate-All-Around (GAA) nanosheet transistors wrap the gate on 3 or 4 sides of the silicon channel so tiny sub-volt signals shut off leakage crisply.',
      },
    },
    yourTurn: {
      title: 'Evaluate Resistive-Load Inverter Static Current',
      prompt:
        'In the resistive-load NMOS inverter above (VDD = 3.3 V, R_pullup + R_on = 5,000 Ω total when NMOS is ON), suppose 1,000 such inverters sit holding Logic 0 at the same time. How many milliamps (mA) of steady DC current do those 1,000 gates waste together?',
      mathInput: {
        prompt: 'Enter total steady DC current for 1,000 ON inverters in mA:',
        correctAnswer: 660,
        tolerance: 5,
        unit: 'mA',
        hint: 'One ON inverter draws 3.3 V / 5000 Ω = 0.00066 A = 0.66 mA; multiply by 1,000.',
        explanation:
          '660 mA for just 1,000 gates! Multiply that by a billion gates and a resistive-load chip would demand 660,000 Amps—proving why engineers invented complementary CMOS (CE1.7)!',
      },
    },
    applyIt: {
      title: 'Predict NMOS Switch State Relative to V_th',
      prompt:
        'An NMOS pull-down transistor has threshold voltage V_th = 0.7 V with its Source tied to 0 V Ground.',
      quiz: {
        prompt: 'What happens at the inverter output Y when Gate input A sits at 0.2 V?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'NMOS turns ON and pulls output Y down to 0 V.',
            isCorrect: false,
            feedback:
              '0.2 V is below V_th = 0.7 V, so no conductive channel forms between Drain and Source.',
          },
          {
            id: 'b',
            label: 'Output Y sits halfway at 1.65 V because 0.2 V is nonzero.',
            isCorrect: false,
            feedback:
              'Below threshold V_th, the NMOS stays cut off with megaohm-to-gigaohm resistance, so the pull-up holds Y near full VDD.',
          },
          {
            id: 'c',
            label: 'NMOS stays OFF (open), so the pull-up holds output Y HIGH (Logic 1).',
            isCorrect: true,
            feedback:
              'Exactly! Input 0.2 V (Logic 0) keeps V_GS < V_th, leaving the pull-down switch open so Y = 1 (NOT 0 = 1).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Semiconductor Doping & Silicon Crystals',
        bridgeTitle: 'Why Group-14 Silicon Makes MOSFETs Possible',
        explanation: 'Explore how covalent crystal bonding lets trace phosphorus and boron atoms create n-type and p-type silicon.',
        targetLessonId: 'chem-bonding',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-6',
    courseCode: 'CE1.6',
    unitId: 'ce-m1',
    title: 'Series NAND & Parallel NOR Transistor Networks',
    centralQuestion:
      'How does wiring two silicon transistor switches in series versus in parallel create multi-input decision gates?',
    observableOutcome:
      'Placing NMOS pull-down switches in series pulls the output LOW only when ALL inputs are 1 (creating NAND), whereas placing them in parallel pulls the output LOW whenever ANY input is 1 (creating NOR).',
    interactionSummary:
      'Switch between Series NAND and Parallel NOR topologies on the Signal Bench to test all four (A, B) input pairs and verify their inverted truth tables.',
    prerequisiteIds: ['ce-m1-5'],
    prerequisites: ['NMOS switch & inverter (CE1.5)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE1 · Transistor Gate Topologies',
    buildDiscover: {
      title: 'Compare Series Pull-Down (NAND) vs. Parallel Pull-Down (NOR)',
      prompt:
        'Explore **Series NAND** and **Parallel NOR** topologies on the {{term:transistor-switch|MOSFET}} bench below. Notice why silicon naturally builds INVERTING {{term:logic-gate|logic gates}} (NAND and NOR) faster and smaller than non-inverting AND or OR!',
      widget: {
        type: 'ce-signal-bench',
        mode: 'mosfet-switch',
        switchTopology: 'nand-series',
        initialGateV: 3.3,
        goalDescription: 'Verify when the pull-down path to Ground conducts in Series NAND vs. Parallel NOR.',
        promptHint: 'Switch between Series NAND and Parallel NOR and check which (A, B) inputs pull Output Y to 0.',
      },
      insightCallout:
        'Series switches to Ground conduct only when A=1 AND B=1, pulling Y to 0—so Y = NOT(A AND B) = NAND! Parallel switches conduct when A=1 OR B=1, pulling Y to 0—so Y = NOT(A OR B) = NOR!',
    },
    whyItWorks: {
      title: 'Why NAND and NOR Are Silicon’s Native Primitives',
      prompt:
        'Because a pull-down network connects output Y to 0 V Ground whenever its switch path conducts, every single-stage transistor gate naturally INVERTS its conduction rule, producing a {{term:truth-table|truth table}} with inverted output:',
      formulaReveal: {
        equation: 'Series Pull-Down: Y = (A · B)′ = NAND(A, B)     |     Parallel Pull-Down: Y = (A + B)′ = NOR(A, B)',
        caption:
          'Building a non-inverting AND gate in silicon actually takes a NAND stage followed by a NOT stage (6 transistors instead of 4!).',
      },
      workedExample: {
        title: 'Tracing All Four Input States of a 2-Input Transistor NOR Gate',
        problem:
          'Two NMOS switches M_A and M_B sit side-by-side in parallel between output Y and Ground beneath a pull-up to VDD. Find Y for (0,0), (0,1), (1,0), and (1,1).',
        steps: [
          {
            expression: '(A, B) = (0, 0): Both M_A and M_B are OPEN ⇒ Y = 1',
            explanation: 'Neither parallel lane conducts to Ground, so the pull-up holds Y HIGH (1).',
          },
          {
            expression: '(0, 1), (1, 0), or (1, 1): At least one NMOS is CLOSED ⇒ Y = 0',
            explanation: 'If either lane (or both lanes) closes to Ground, output Y discharges straight to 0 V.',
          },
        ],
        takeaway:
          'NOR outputs 1 ONLY on (0,0), whereas NAND outputs 0 ONLY on (1,1).',
      },
      goDeeper: {
        title: 'Why Chip Designers Prefer NAND Over NOR in Standard-Cell Libraries',
        formula: 'μ_n ≈ 2.5 × μ_p   ⇒   Series PMOS in NOR must be ~2.5× wider than NMOS',
        body: 'In crystalline silicon, negatively charged electrons move roughly 2.5 times more easily (higher mobility μ_n) than positively charged holes (μ_p) in PMOS transistors. A 2-input CMOS NAND puts fast NMOS transistors in series and slower PMOS transistors in parallel, keeping transistor widths compact; a 2-input NOR puts slower PMOS transistors in series, requiring wider silicon area for equal rise time.',
        dimensionalOrEngineeringNote:
          'NAND flash SSD storage literally stacks strings of series-connected floating-gate transistors—giving "NAND Flash" its name!',
      },
    },
    yourTurn: {
      title: 'Compare Transistor Count: NAND vs. AND',
      prompt:
        'In static CMOS, a 2-input NAND gate takes 4 transistors and a NOT inverter takes 2 transistors. If a chip designer builds 500 non-inverting 2-input AND gates (each made from NAND + NOT) instead of 500 direct NAND gates, how many EXTRA transistors did the non-inverting AND choice cost?',
      mathInput: {
        prompt: 'Enter the extra transistors used across 500 gates:',
        correctAnswer: 1000,
        tolerance: 0,
        unit: 'transistors',
        hint: 'Each AND gate uses 6 transistors vs. 4 for NAND—a difference of 2 transistors per gate across 500 gates.',
        explanation:
          'Exactly 1,000 extra transistors (and extra delay)! That is why synthesis tools rewrite circuits into direct NAND networks whenever possible.',
      },
    },
    applyIt: {
      title: 'Match Physical Switch Wiring to Gate Function',
      prompt:
        'You wire THREE NMOS pull-down switches (controlled by inputs A, B, and C) in SERIES between output Y and Ground.',
      quiz: {
        prompt: 'Which Boolean function does output Y compute?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '3-input AND: Y = A · B · C (outputs 1 only when all three are 1).',
            isCorrect: false,
            feedback:
              'Careful! When A = B = C = 1, all three series switches close to GROUND (0 V), pulling Y down to 0, not 1!',
          },
          {
            id: 'b',
            label: '3-input NOR: Y = (A + B + C)′ (outputs 1 only when all three are 0).',
            isCorrect: false,
            feedback:
              '3-input NOR requires three parallel switches to Ground so any single 1 pulls Y low. With series switches, A=1, B=1, C=0 still leaves the chain open (Y=1).',
          },
          {
            id: 'c',
            label: '3-input NAND: Y = (A · B · C)′ (outputs 0 only when all three inputs are 1).',
            isCorrect: true,
            feedback:
              'Bullseye! All three series NMOS switches must close simultaneously to connect Y to Ground, so Y drops to 0 solely on (1, 1, 1).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Universal NAND Synthesis',
        bridgeTitle: 'Build Every Gate From 4-Transistor NANDs',
        explanation: 'In CE2.5, you will prove that 2-input NAND gates alone can construct NOT, AND, OR, and XOR.',
        targetLessonId: 'ce-m2-5',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m1-7',
    courseCode: 'CE1.7',
    unitId: 'ce-m1',
    title: 'Complementary MOS (CMOS) Duality & Near-Zero Idle Power',
    centralQuestion:
      'How can a smartphone processor pack 15 billion transistors onto one battery without draining it in ten seconds while sitting on your desk?',
    observableOutcome:
      'Pairing a PMOS pull-up network (conducting on 0) with a dual NMOS pull-down network (conducting on 1) ensures one side is always cut off in steady state, eliminating static DC current.',
    interactionSummary:
      'Toggle gate topologies on the Signal Bench to trace how complementary pull-up and pull-down networks steer output Y rail-to-rail without ever shorting VDD to Ground.',
    prerequisiteIds: ['ce-m1-5', 'ce-m1-6'],
    prerequisites: ['NMOS inverter (CE1.5)', 'Series/parallel networks (CE1.6)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE1 · Static CMOS & Dynamic Energy',
    buildDiscover: {
      title: 'Eliminate Static Waste With Complementary Pull-Up / Pull-Down',
      prompt:
        'Inspect the {{term:cmos-duality|CMOS}} switch topologies on the Signal Bench below. Replace the leaky pull-up resistor with a complementary PMOS switch (which closes when Input = 0 and opens when Input = 1) above the NMOS switch (which closes when Input = 1 and opens when Input = 0).',
      widget: {
        type: 'ce-signal-bench',
        mode: 'mosfet-switch',
        switchTopology: 'inverter',
        initialGateV: 3.3,
        cmosPullUp: true,
        allowTopologySwitch: true,
        goalDescription: 'Verify that in both steady states (0 V and 3.3 V), no direct DC path connects VDD to Ground.',
        promptHint: 'Check V_G = 0 V (top ON, bottom OFF) and V_G = 3.3 V (top OFF, bottom ON) — steady current stays 0.00 mA!',
      },
      insightCallout:
        'Frank Wanlass patented {{term:cmos-duality|CMOS}} in 1963: because PMOS and NMOS act as opposite switches, steady-state static current drops by more than a million-fold!',
    },
    whyItWorks: {
      title: 'Dual Networks & Where Chip Power Actually Goes',
      prompt:
        'Every static {{term:cmos-duality|CMOS}} gate pairs dual topologies: wherever NMOS uses SERIES switches to Ground, PMOS uses PARALLEL switches to VDD (and vice versa). Because steady states draw nearly zero current, energy is spent primarily when charging wire capacitance C_L at clock frequency f:',
      formulaReveal: {
        equation: 'N_transistors = 2 · N_inputs     |     P_dynamic = α · C_L · V_DD² · f',
        caption:
          'An N-input static CMOS gate uses N PMOS + N NMOS transistors and consumes dynamic power proportional to activity α, capacitance C_L, V_DD², and clock rate f.',
      },
      workedExample: {
        title: 'Designing the Dual Pull-Up Network for a 2-Input CMOS NAND Gate',
        problem:
          'Given a 2-input NAND pull-down network of two NMOS transistors in SERIES to Ground, determine the exact PMOS pull-up topology to VDD and verify all states avoid short circuits.',
        steps: [
          {
            expression: 'Pull-Down (NMOS): M_nA in SERIES with M_nB → conducts only when A=1 AND B=1',
            explanation: 'When (A,B) = (1,1), the series NMOS chain pulls output Y cleanly to 0 V.',
          },
          {
            expression: 'Dual Pull-Up (PMOS): M_pA in PARALLEL with M_pB → conducts when A=0 OR B=0',
            explanation: 'PMOS turns ON when its gate is 0. If either A=0 or B=0, at least one parallel PMOS conducts to VDD (Y = 1) while the series NMOS chain is broken!',
          },
          {
            expression: 'Total device count: 2 PMOS + 2 NMOS = 4 transistors, 0 DC short paths',
            explanation: 'For every one of the 4 input states, exactly one network conducts and the opposite network is completely open.',
          },
        ],
        takeaway:
          'Series ↔ Parallel duality guarantees rail-to-rail outputs (full 0 V and full VDD) with zero static fight between pull-up and pull-down.',
      },
      goDeeper: {
        title: 'Dynamic Capacitive Energy vs. Subthreshold Leakage in Nanometer Silicon',
        formula: 'E_cycle = C_L · V_DD²   (½ C_L V_DD² lost in PMOS during 0→1, ½ C_L V_DD² lost in NMOS during 1→0)',
        body: 'Each complete 0 → 1 → 0 transition on a wire of capacitance C_L draws Q = C_L · V_DD of charge from the battery, storing ½ C_L V_DD² on the wire while dissipating ½ C_L V_DD² in the PMOS channel, then dumping the stored ½ C_L V_DD² to Ground through the NMOS channel on the way back down. Below 7 nm, quantum tunneling and subthreshold leakage I_leak add a quiet background current that power-gating switches disconnect during sleep mode.',
        dimensionalOrEngineeringNote:
          'That is why an e-reader or smartwatch displaying a static screen sips microwatts: α ≈ 0 transitions/sec means P_dynamic ≈ 0 W!',
      },
    },
    yourTurn: {
      title: 'Size a Complex Static CMOS Gate',
      prompt:
        'How many total MOSFET transistors (PMOS pull-up + NMOS pull-down combined) are inside a single 4-input static {{term:cmos-duality|CMOS}} NAND gate?',
      mathInput: {
        prompt: 'Enter total MOSFET count for a 4-input static CMOS NAND gate:',
        correctAnswer: 8,
        tolerance: 0,
        unit: 'transistors',
        hint: 'Static CMOS uses 1 PMOS + 1 NMOS per input: 2 × 4 inputs.',
        explanation:
          '8 transistors total: 4 NMOS in series to Ground paired with 4 PMOS in parallel to VDD.',
      },
    },
    applyIt: {
      title: 'Why Your Phone Heats Up Recording 4K Video vs. Reading Text',
      prompt:
        'The exact same 15 billion CMOS transistors sit inside your phone whether you are reading a static e-book page or encoding 60 fps 4K video.',
      quiz: {
        prompt: 'According to P_dynamic = α · C_L · V_DD² · f, why does 4K video heat the phone dramatically while reading a static page barely warms it?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'While reading text, physical switches mechanically detach from the battery.',
            isCorrect: false,
            feedback:
              'Display refresh and memory retention remain powered—there are no mechanical relays clicking open inside silicon.',
          },
          {
            id: 'b',
            label: 'CMOS gates spend energy almost exclusively when switching states (high activity α and boosted clock f during 4K video).',
            isCorrect: true,
            feedback:
              'Spot on! Static CMOS blocks DC current when signals stay steady (α ≈ 0), whereas 4K video flips billions of capacitances billions of times per second while DVFS boosts f and V_DD.',
          },
          {
            id: 'c',
            label: 'Logic 0 bits use zero power, and e-books contain mostly 0 bits whereas video contains mostly 1 bits.',
            isCorrect: false,
            feedback:
              'In static CMOS, holding a steady 1 and holding a steady 0 BOTH draw near-zero static current—it is the 0↔1 transitions that burn energy!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'VLSI Power Wall & Accelerators',
        bridgeTitle: 'Follow Dynamic Power to the Modern Power Wall',
        explanation: 'In CE8.6, you will see how P = α C V² f halted 10 GHz single-core clocks and sparked multicore and AI accelerators.',
        targetLessonId: 'ce-m8-6',
      },
    ],
  }),
];
