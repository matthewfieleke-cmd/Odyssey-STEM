import type { Lesson } from '../../types/curriculum';
import { buildEeCourseLesson } from './lessonFactory';

export const EE_MODULE_5_LESSONS: Lesson[] = [
  buildEeCourseLesson({
    id: 'ee-c-5-1',
    courseCode: 'E5.1',
    unitId: 'ee-m5',
    title: 'Silicon Diodes: One-Way Valves & the 0.7 V Threshold',
    subtitle: 'Why p–n junctions disobey Ohm’s straight line to enforce directional current',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'EE-5.1 Diode I-V & Forward Drop V_f',
    prerequisiteIds: ['ee-c-2-3', 'ee-c-4-1'],
    prerequisites: ['Kirchhoff’s laws and AC waveforms'],
    centralQuestion:
      'What happens when a component blocks reverse current like a check valve yet clamps near 0.7 V once forward current flows?',
    interactionSummary:
      'Sweep source voltage across a silicon diode and series resistor on the devices bench to observe reverse blocking and the 0.7 V forward knee.',
    observableOutcome:
      'Compute forward diode loop current I = (V_s − V_f) / R and diagnose reverse-bias cutoff.',
    buildDiscover: {
      title: 'Probe a Silicon Diode’s 0.7 V Conduction Knee',
      prompt:
        'Use the Diode & Rectifier bench to sweep `V_in` across a {{term:diode-semiconductor|silicon diode}} and series {{term:resistor|resistor}}. Watch how virtually zero current flows below `0.7 V`, while above `0.7 V` the diode holds steady near `0.7 V` and the resistor sets the current.',
      widget: {
        type: 'ee-devices-energy',
        mode: 'diode-rectifier',
        initialVin: 5.0,
        promptHint:
          'Compare V_in = 0.4 V vs 5.0 V—once forward-conducting, a silicon diode drops ~0.7 V across a wide range of currents.',
      },
      insightCallout:
        'Never connect a diode or LED straight across a stiff voltage source with no resistor: above V_f, tiny extra volts trigger runaway current!',
    },
    whyItWorks: {
      title: 'The Constant-Drop Engineering Model',
      prompt:
        'For everyday circuit design, a forward-biased silicon diode (`V_anode − V_cathode ≥ 0.7 V`) acts like a fixed `0.7 V` drop, while a reverse-biased diode acts like an open switch (`I ≈ 0`).',
      equation: 'I = (V_s − V_f) / R   (for V_s > V_f),     I ≈ 0   (reverse biased)',
      equationCaption: 'Piecewise-linear diode model (V_f ≈ 0.7 V silicon, ~0.3 V Schottky)',
      workedExample: {
        title: 'Protecting a Circuit From a Backwards 9 V Battery',
        problem:
          'A designer places a silicon diode in series with a 9.0 V battery clip. Compare normal insertion (+9 V) driving a 830 Ω load against accidental reverse insertion (−9 V).',
        steps: [
          {
            expression: 'Normal (+9.0 V): V_load = 9.0 − 0.7 = 8.3 V  →  I = 8.3 V / 830 Ω = 10 mA',
            explanation: 'Forward bias subtracts a modest 0.7 V toll and powers the circuit cleanly.',
          },
          {
            expression: 'Reversed (−9.0 V): Cathode sits +9 V above Anode  →  I ≈ 0 A, V_load = 0 V',
            explanation: 'Reverse bias blocks current completely, saving downstream chips from destruction.',
          },
        ],
        takeaway:
          'Always check diode polarity first: only when the circuit tries to push current from anode to cathode above V_f does the diode turn ON.',
      },
      goDeeper: {
        title: 'Shockley’s Exponential p–n Junction Equation',
        formula: 'I_D = I_S · (exp(V_D / (n · V_T)) − 1),     V_T = k_B T / q ≈ 25.85 mV',
        body: 'Inside a silicon p–n junction, thermal diffusion against a built-in electric field creates an exponential current-voltage law. Because V_T ≈ 26 mV at room temperature, increasing V_D by just 60 mV multiplies current roughly tenfold—explaining why forward drop stays clustered near 0.65–0.75 V across milliamps to amps.',
        dimensionalOrEngineeringNote:
          'Low-voltage tip: Schottky metal-semiconductor diodes lower V_f to ~0.3 V, cutting wasted diode heat P = V_f · I more than in half on 3.3 V battery rails.',
      },
    },
    yourTurn: {
      title: 'Compute Loop Current With a 0.7 V Diode Drop',
      prompt:
        'Calculate the forward current when a silicon diode and series resistor share a 5.0 V supply.',
      mathInput: {
        prompt:
          'A `5.0 V` DC source feeds a forward-biased silicon diode (`V_f = 0.7 V`) in series with a `430 Ω` resistor. How many milliamperes (`mA`) of current flow around the loop?',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0'],
        unit: 'mA',
        hint: 'Subtract the 0.7 V diode drop from 5.0 V first to find the resistor voltage (4.3 V), divide by 430 Ω, and convert A to mA.',
        explanation:
          'Exact! The resistor sees V_R = 5.0 V − 0.7 V = 4.3 V, so I = 4.3 V / 430 Ω = 0.010 A = 10 mA.',
        misconceptions: [
          {
            value: '11.6',
            feedback:
              '11.6 mA comes from 5.0 V / 430 Ω—remember to subtract the diode’s 0.7 V forward drop before dividing by R!',
          },
          {
            value: '0.01',
            feedback:
              '0.01 A is right in amperes—multiply by 1,000 to express the current in milliamperes (mA).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Cut Reverse-Protection Power Loss on a Solar Buoy',
      prompt:
        'A 3.3 V solar battery rail draws 0.50 A continuously through a series reverse-polarity diode.',
      quizPrompt:
        'Why do power engineers pick a Schottky diode (V_f ≈ 0.30 V) over a standard silicon diode (V_f ≈ 0.70 V) here?',
      options: [
        {
          id: 'a',
          label: 'Because a standard silicon diode cannot block reverse voltage at 3.3 V',
          isCorrect: false,
          feedback:
            'Standard silicon diodes easily block 50 V to 1,000 V in reverse—blocking capability is not the issue at 3.3 V.',
        },
        {
          id: 'b',
          label: 'Because dropping 0.30 V instead of 0.70 V cuts wasted heat from 0.35 W to 0.15 W and leaves 0.40 V more headroom for the 3.3 V electronics',
          isCorrect: true,
          feedback:
            'Spot on! P = V_f · I drops from 0.70 × 0.50 = 0.35 W down to 0.30 × 0.50 = 0.15 W while preserving precious low-voltage battery margin.',
        },
        {
          id: 'c',
          label: 'Because Schottky diodes conduct equally well in both directions',
          isCorrect: false,
          feedback:
            'A bidirectional part would fail to protect against a reversed battery! Schottky diodes still block reverse current like a check valve.',
        },
        {
          id: 'd',
          label: 'Because Schottky diodes eliminate the need for a ground return wire',
          isCorrect: false,
          feedback:
            'Every circuit still requires a closed current loop back to the battery negative terminal.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'exp-ee-led-circuit',
    courseCode: 'E5.2',
    unitId: 'ee-m5',
    track: 'explorer',
    badgeLabel: 'Explorer Lab · E5.2',
    title: 'Don’t Blow the LED! Current Limiting & Load Lines',
    subtitle: 'Size series and parallel ballast resistors so semiconductor LEDs glow brightly without popping',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'EE-5.2 LED Forward Voltage, Ballast Resistors & Wattage',
    prerequisiteIds: ['ee-c-5-1', 'ee-c-2-2'],
    prerequisites: ['Silicon diodes and series/parallel resistors'],
    centralQuestion:
      'Why does connecting a 2 V LED straight to a 9 V battery pop it instantly—and how do series or parallel resistors lock current inside the safe glow zone?',
    interactionSummary:
      'Swap resistor values and toggle single, series, and parallel wiring on the LED circuit bench to land inside the 6–25 mA safe glow window.',
    observableOutcome:
      'Size an LED current-limiting resistor R = (V_s − V_LED) / I, check resistor wattage, and predict series vs. parallel current shifts.',
    buildDiscover: {
      title: 'Tune the Circuit Without Popping the LED',
      prompt:
        'Hooked to `9 V` with only `100 Ω`, this `2.0 V` {{term:led|LED}} slams `70 mA` through the junction and pops! Swap {{term:resistor|resistors}} to land inside the green safe glow zone (`6–25 mA`), then toggle **2 in {{term:series-circuit|Series}}** vs. **2 in {{term:parallel-circuit|Parallel}}**.',
      widget: {
        type: 'led-resistor',
        supplyVoltage: 9,
        ledForwardVoltage: 2,
        initialResistance: 100,
        promptHint:
          'Find a single resistor that glows safely around ~15 mA (try 470 Ω), then observe how wiring two in parallel doubles the current!',
      },
      insightCallout:
        'An LED’s forward voltage depends on semiconductor bandgap energy: infrared ~1.2 V, red ~2.0 V, green/blue/white ~3.0–3.3 V!',
    },
    whyItWorks: {
      title: 'Subtract V_LED First, Then Apply Ohm’s Law',
      prompt:
        'Once conducting, the LED clamps at `V_LED`. By KVL, the series resistor must absorb the remaining voltage `V_R = V_s − V_LED`, setting loop {{term:current|current}} cleanly by {{term:ohms-law|Ohm’s Law}}.',
      equation: 'I = (V_s − V_LED) / R_total,     P_R = (V_s − V_LED) · I',
      equationCaption: 'LED ballast current equation and series-resistor heat check',
      workedExample: {
        title: 'Sizing Both Ohms and Wattage for a 9 V Red Indicator',
        problem:
          'Drive a red LED (V_LED = 2.0 V, target I ≈ 15 mA) from a 9.0 V battery using a standard ¼ W (250 mW) resistor.',
        steps: [
          {
            expression: 'V_R = 9.0 − 2.0 = 7.0 V  →  R = 7.0 V / 0.015 A = 467 Ω (pick standard 470 Ω → 14.9 mA)',
            explanation: 'Rounding slightly up to 470 Ω holds current safely inside the bright 15 mA target.',
          },
          {
            expression: 'P_R = 7.0 V × 0.0149 A = 0.104 W = 104 mW < 250 mW rating',
            explanation: 'Under half the ¼ W thermal limit—cool and reliable for continuous operation.',
          },
        ],
        takeaway:
          'Every real LED design checks two numbers: loop current I for LED survival and resistor heat P_R for thermal safety.',
      },
      goDeeper: {
        title: 'Dynamic Resistance, Thermal Runaway & Constant-Current Drivers',
        formula: 'r_d = dV_LED / dI ≈ n V_T / I  (few Ω),     dV_LED / dT ≈ −2 mV/K',
        body: 'Above threshold, an LED’s incremental slope resistance r_d is just 2–5 Ω, and warming the junction lowers V_LED by ~2 mV/°C. Without a series resistor (whose steep load line dominates r_d), a slightly warm LED draws more current, heats further, and destroys itself in thermal runaway.',
        dimensionalOrEngineeringNote:
          'Efficiency note: Dropping 7 V in a resistor to power a 2 V LED wastes 78% of battery energy as heat; high-power LED flashlights use inductive buck constant-current drivers (>90% efficient).',
      },
    },
    yourTurn: {
      title: 'Size a 5 V USB Indicator Resistor',
      prompt:
        'Calculate the exact series resistance needed for a green LED on a 5.0 V USB rail.',
      mathInput: {
        prompt:
          'You power a green LED (`V_LED = 2.0 V`) from a `5.0 V` supply and want `15 mA` (`0.015 A`) of current. What series resistance `R` (in `Ω`) should you choose?',
        correctAnswer: 200,
        acceptedAnswers: ['200', '200.0'],
        unit: 'Ω',
        hint: 'First subtract V_LED from V_s: V_R = 5.0 − 2.0 = 3.0 V. Then divide 3.0 V by 0.015 A.',
        explanation:
          'Spot on! The resistor absorbs 5.0 V − 2.0 V = 3.0 V, so R = 3.0 V / 0.015 A = 200 Ω.',
        misconceptions: [
          {
            value: '333',
            feedback:
              '333 Ω divides the full 5.0 V by 0.015 A—subtract the LED’s 2.0 V drop first so V_R = 3.0 V!',
          },
          {
            value: '133',
            feedback:
              '133 Ω divides the LED’s 2.0 V drop by 0.015 A instead of the resistor’s 3.0 V drop.',
          },
          {
            value: '0.2',
            feedback:
              '3.0 V / 15 mA = 0.2 kΩ, which equals 200 Ω—be sure to convert mA to 0.015 A when solving in ohms!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Emergency Toolkit Resistor Hack',
      prompt:
        'On a `9 V` battery with a `2 V` LED (`7 V` across the resistor network), your parts kit ONLY contains `1,000 Ω` (`1 kΩ`) resistors. One `1 kΩ` resistor gives `7 mA` (too dim); you want `14 mA`.',
      quizPrompt:
        'How should you wire TWO 1,000 Ω resistors together to double the LED current cleanly to 14 mA?',
      options: [
        {
          id: 'a',
          label: 'Wire both 1,000 Ω resistors end-to-end in series (2,000 Ω total)',
          isCorrect: false,
          feedback:
            'Series adds resistances to 2,000 Ω, cutting current in half to an even dimmer 3.5 mA!',
        },
        {
          id: 'b',
          label: 'Bypass both resistors with a bare jumper wire (0 Ω total)',
          isCorrect: false,
          feedback:
            'Zero resistance removes current limiting completely and pops the LED on contact!',
        },
        {
          id: 'c',
          label: 'Wire the two 1,000 Ω resistors side-by-side in parallel (500 Ω equivalent)',
          isCorrect: true,
          feedback:
            'Circuit hero! Two 1,000 Ω paths in parallel halve the equivalent resistance to 500 Ω, giving 7 V / 500 Ω = 14 mA—and splitting the heat evenly across both parts!',
        },
        {
          id: 'd',
          label: 'Flip the LED backwards so its forward voltage doubles to 4 V',
          isCorrect: false,
          feedback:
            'Reversing an LED blocks current completely (0 mA) rather than increasing brightness.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Drift Velocity & Fields',
        bridgeTitle: 'Why LEDs Light Instantly Despite Slow Electrons',
        explanation:
          'Connect LED current limiting back to E1.4 to see how a near-light-speed electric field starts photon emission across the junction immediately.',
        targetLessonId: 'ee-ohms-law',
      },
      {
        targetSubjectId: 'physics',
        targetConcept: 'Opposing Forces & Balance',
        bridgeTitle: 'Push vs. Opposition Across Engineering',
        explanation:
          'Balancing battery push against series resistance mirrors balancing rocket thrust against gravity in Mars Lander!',
        targetLessonId: 'exp-physics-mars-lander',
      },
    ],
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-2',
    courseCode: 'E5.3',
    unitId: 'ee-m5',
    title: 'Bridge Rectifiers, Capacitor Smoothing & Ripple',
    subtitle: 'Folding 60 Hz AC upright and coasting across the gaps with a reservoir capacitor',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-5.3 Full-Wave Bridge Rectification & Ripple Voltage',
    prerequisiteIds: ['ee-c-5-1', 'ee-c-3-3', 'ee-c-4-2'],
    prerequisites: ['Diodes, RC discharge, and RMS AC voltage'],
    centralQuestion:
      'How do four diodes and one capacitor turn an oscillating AC wall waveform into steady DC—and what sets the tiny sawtooth ripple left behind?',
    interactionSummary:
      'Toggle smoothing capacitance on the rectifier bench to watch pulsating rectified crests flatten into DC with measurable sawtooth ripple.',
    observableOutcome:
      'Explain full-wave 120 Hz pulse folding and compute peak-to-peak ripple ΔV_ripple ≈ I_load / (f_ripple · C).',
    buildDiscover: {
      title: 'Fold AC Upright & Smooth the Gaps',
      prompt:
        'Open the Diode & Rectifier bench with `V_in = 9.0 V`. Toggle the smoothing {{term:capacitor|reservoir capacitor}} ON and watch pulsating bumps turn into nearly flat DC with a small sawtooth dip between recharge peaks.',
      widget: {
        type: 'ee-devices-energy',
        mode: 'diode-rectifier',
        initialVin: 9.0,
        promptHint:
          'Notice two physical effects: diode drops lower the DC ceiling below V_peak, and larger capacitance shrinks the coasting sag between peaks.',
      },
      insightCallout:
        'A 4-diode bridge flips negative half-cycles upright so a 60 Hz wall wave refills the capacitor 120 times per second—cutting coasting time in half!',
    },
    whyItWorks: {
      title: 'Charge Drain Between Refill Peaks Sets Ripple',
      prompt:
        'Between crests (time `Δt ≈ 1 / f_ripple`), the load pulls charge `ΔQ ≈ I_load · Δt` out of `C`, causing voltage sag `ΔV = ΔQ / C`.',
      equation: 'V_DC,peak ≈ V_AC,peak − 2·V_f,     ΔV_ripple ≈ I_load / (f_ripple · C)',
      equationCaption: 'Full-wave bridge peak output (two series diode drops per half-cycle) and sawtooth ripple',
      workedExample: {
        title: 'Checking Ripple on a 60 Hz Full-Wave Bench Supply',
        problem:
          'A 60 Hz full-wave bridge rectifier (f_ripple = 120 Hz) powers a 240 mA load with a 1,000 µF (0.001 F) smoothing capacitor.',
        steps: [
          {
            expression: 'Convert to base SI: I_load = 0.240 A,  f_ripple = 120 Hz,  C = 0.001 F',
            explanation: 'Full-wave rectification doubles 60 Hz line frequency to 120 refills/second.',
          },
          {
            expression: 'ΔV_ripple ≈ 0.240 / (120 × 0.001) = 0.240 / 0.12 = 2.0 V_pp',
            explanation: 'A downstream voltage regulator chip trims that sawtooth down to millivolts.',
          },
        ],
        takeaway:
          'Heavier load current increases ripple proportionally; larger capacitance or higher switching frequency shrinks ripple proportionally.',
      },
      goDeeper: {
        title: 'Narrow Diode Surge Currents & Conduction Angle',
        formula: 'I_diode,peak ≈ I_load · (T_ripple / Δt_charge) ≫ I_load',
        body: 'Because the reservoir capacitor stays near V_peak most of the cycle, the bridge diodes are reverse-biased 85–90% of the time and conduct only in brief, high-current spikes right near the AC crests! Power diodes and filter capacitor ESR must be rated for these repetitive surge currents, not just average I_load.',
        dimensionalOrEngineeringNote:
          'Modern USB chargers rectify mains AC first and switch at ~100 kHz, letting f_ripple = 100,000 Hz shrink the output capacitor from soda-can size to fingernail size!',
      },
    },
    yourTurn: {
      title: 'Estimate Peak-to-Peak Ripple Voltage',
      prompt:
        'Calculate the ripple voltage on a full-wave bridge power supply.',
      mathInput: {
        prompt:
          'A `60 Hz` full-wave bridge rectifier (`f_ripple = 120 Hz`) supplies `0.12 A` (`120 mA`) to an audio preamp and uses a `2,000 µF` (`0.002 F`) reservoir capacitor. What is `ΔV_ripple` in volts?',
        correctAnswer: 0.5,
        acceptedAnswers: ['0.5', '0.50', '1/2'],
        unit: 'V',
        hint: 'Compute I_load / (f_ripple · C) = 0.12 / (120 × 0.002).',
        explanation:
          'Exact! 120 Hz × 0.002 F = 0.24 A/V, and 0.12 A / 0.24 = 0.50 V peak-to-peak ripple.',
        misconceptions: [
          {
            value: '1',
            feedback:
              '1.0 V used 60 Hz instead of 120 Hz—a full-wave bridge flips negative half-cycles upright so refills happen at 2 × 60 = 120 Hz!',
          },
          {
            value: '500',
            feedback:
              'Convert 120 mA to 0.12 A (or 2,000 µF to 0.002 F) so milliamps and microfarads are in matching SI units.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose Sudden 60 Hz Hum in a Bench Supply',
      prompt:
        'An aging audio amplifier powered by a 60 Hz full-wave bridge supply suddenly develops loud mains hum, and an oscilloscope shows ripple tripled and dropped from 120 Hz pulses to 60 Hz pulses.',
      quizPrompt: 'Which component failure explains both symptoms simultaneously?',
      options: [
        {
          id: 'a',
          label: 'One diode in the 4-diode bridge failed open, turning the full-wave 120 Hz rectifier into a half-wave 60 Hz rectifier with a drying filter capacitor',
          isCorrect: true,
          feedback:
            'Sharp diagnosis! Losing one half-cycle drops refill rate from 120 Hz to 60 Hz (doubling sag time), and aging electrolytic capacitance loss magnifies ripple further.',
        },
        {
          id: 'b',
          label: 'The wall outlet frequency changed from 60 Hz to 30 Hz',
          isCorrect: false,
          feedback:
            'Utility grid frequency is locked tightly across the continent within hundredths of a hertz.',
        },
        {
          id: 'c',
          label: 'The smoothing capacitor doubled its capacitance',
          isCorrect: false,
          feedback:
            'Larger capacitance reduces ripple rather than increasing it and never changes pulse frequency.',
        },
        {
          id: 'd',
          label: 'The load stopped drawing current',
          isCorrect: false,
          feedback:
            'At zero load current (I_load = 0), ΔV_ripple drops toward 0 V rather than growing!',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-3',
    courseCode: 'E5.4',
    unitId: 'ee-m5',
    title: 'Transistors as Cool Electronic Switches',
    subtitle: 'Controlling heavy 12 V amps from a tiny 3.3 V logic pin while wasting almost zero heat',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-5.4 BJT/MOSFET Cutoff & Saturation Switching',
    prerequisiteIds: ['ee-c-5-1', 'ee-c-3-7'],
    prerequisites: ['Diodes and inductive flyback protection'],
    centralQuestion:
      'A microcontroller pin can only source 10 mA at 3.3 V—how can it switch a 12 V, 2 A heater or pump cleanly without overheating?',
    interactionSummary:
      'Drive a transistor between cutoff (OFF) and saturation (ON) on the workbench and compare load power against tiny switch dissipation.',
    observableOutcome:
      'Contrast cutoff, half-on, and saturated transistor states and compute conduction heat P_on = I_D² · R_DS(on) or V_CE(sat) · I_C.',
    buildDiscover: {
      title: 'Why Extremes Stay Cool While Half-On Gets Hot',
      prompt:
        'Open the Transistor Switch & Amplifier bench. Toggle control input from fully OFF (`I = 0`) to fully ON (saturated, `V_drop ≈ 0.2 V` or tiny `R_DS(on)`) and compare against parking halfway in between!',
      widget: {
        type: 'ee-devices-energy',
        mode: 'transistor-switch-amp',
        initialVin: 3.3,
        promptHint:
          'Check P_switch = V_switch · I_load: zero current (OFF) gives 0 W, tiny V_switch (ON) gives ~0.1 W, while half-voltage × half-current burns watts of heat!',
      },
      insightCallout:
        'A logic-level {{term:mosfet-transistor|MOSFET}} acts like a voltage-controlled switch whose ON resistance R_DS(on) can be under 0.02 Ω—requiring virtually zero steady gate current!',
    },
    whyItWorks: {
      title: 'BJT Current Drive vs. MOSFET Gate-Voltage Drive',
      prompt:
        'An NPN BJT needs continuous base current `I_B > I_C / β` to stay saturated (`V_CE(sat) ≈ 0.2 V`). An N-channel MOSFET turns its channel into a low resistor `R_DS(on)` whenever gate-to-source voltage `V_GS` exceeds threshold cleanly.',
      equation: 'P_BJT(on) = V_CE(sat) · I_C,     P_MOSFET(on) = I_D² · R_DS(on)',
      equationCaption: 'Conduction heat dissipated inside a saturated BJT vs. an enhancement-mode MOSFET',
      workedExample: {
        title: 'Saturated vs. Half-On Switching a 12 V, 0.50 A Lamp',
        problem:
          'Compare transistor heat when fully saturated (V_CE = 0.20 V, I_C = 0.50 A) versus half-on (V_CE = 6.0 V, I_C = 0.25 A).',
        steps: [
          {
            expression: 'Fully ON: P_transistor = 0.20 V × 0.50 A = 0.10 W  (lamp gets 11.8 V × 0.50 A = 5.9 W)',
            explanation: '98.3% of battery power reaches the lamp; the transistor stays cool.',
          },
          {
            expression: 'Half-ON: P_transistor = 6.0 V × 0.25 A = 1.50 W  (15× hotter inside the transistor!)',
            explanation: 'Dimming a heavy load by holding a transistor half-on wastes huge heat—engineers use fast PWM switching instead!',
          },
        ],
        takeaway:
          'To dim LEDs or throttle motors efficiently, snap the MOSFET fully ON and fully OFF thousands of times per second (Pulse-Width Modulation) instead of lingering half-on.',
      },
      goDeeper: {
        title: 'Gate Capacitance & High-Frequency Switching Losses',
        formula: 'P_total = I_D² · R_DS(on) + ½ C_oss V_DS² f_sw + Q_g V_GS f_sw',
        body: 'Even though an insulated MOSFET gate draws zero DC current, charging and discharging its gate capacitance Q_g (and crossing the high-V, high-I transition region every cycle) costs a packet of energy per switch transition. Above ratusan of kilohertz, transition loss overtakes I²R_DS(on) conduction loss!',
        dimensionalOrEngineeringNote:
          'Hardware rule: Always place a 10 kΩ pull-down resistor from MOSFET gate to ground so the load stays safely OFF while a microcontroller boots up with floating pins.',
      },
    },
    yourTurn: {
      title: 'Compute MOSFET Conduction Heat',
      prompt:
        'Check whether a small MOSFET needs a heatsink when switching a 2.0 A heater.',
      mathInput: {
        prompt:
          'A logic-level N-MOSFET with `R_DS(on) = 0.03 Ω` switches a `2.0 A` heater fully ON. How many watts of heat (`P = I² · R_DS(on)`) are dissipated inside the MOSFET?',
        correctAnswer: 0.12,
        acceptedAnswers: ['0.12', '.12', '0.120'],
        unit: 'W',
        hint: 'Square the 2.0 A drain current first (2.0² = 4.0), then multiply by 0.03 Ω.',
        explanation:
          'Exact! P = (2.0 A)² × 0.03 Ω = 4.0 × 0.03 = 0.12 W—barely warm without any heatsink!',
        misconceptions: [
          {
            value: '0.06',
            feedback:
              '0.06 W multiplied I × R_DS(on) (which is the 0.06 V drop across the MOSFET!)—multiply by I one more time for power I²R = 0.12 W.',
          },
          {
            value: '24',
            feedback:
              '24 W would be power delivered to a 12 V heater load, not the tiny heat wasted inside the 0.03 Ω MOSFET switch.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Wire a 12 V Solenoid Valve to a 3.3 V Microcontroller',
      prompt:
        'A remote lake sampler uses a `3.3 V` microcontroller pin to switch a `12 V`, `400 mA` inductive valve coil.',
      quizPrompt:
        'Which circuit topology switches the 12 V valve reliably without damaging either the microcontroller or the transistor?',
      options: [
        {
          id: 'a',
          label: 'Wire the 12 V valve coil directly between +12 V and the 3.3 V microcontroller pin',
          isCorrect: false,
          feedback:
            'Both +12 V rail overvoltage and 400 mA current + inductive kickback will destroy the 3.3 V microcontroller pin immediately.',
        },
        {
          id: 'b',
          label: 'Use a low-side N-MOSFET whose source ties to shared GND, gate connects to the 3.3 V pin (with pull-down), drain drives the valve to +12 V, and a flyback diode sits across the coil',
          isCorrect: true,
          feedback:
            'Textbook actuator driver! Shared ground lets 3.3 V V_GS turn the MOSFET crisply ON, and the flyback diode clamps turn-off inductive kickback at 12.7 V.',
        },
        {
          id: 'c',
          label: 'Use a passive 12 V-to-3.3 V voltage divider to power the 400 mA valve',
          isCorrect: false,
          feedback:
            'A resistive divider collapses under 400 mA loading and cannot be toggled cleanly by a 10 mA logic pin.',
        },
        {
          id: 'd',
          label: 'Use a low-side MOSFET with no flyback diode and leave the 12 V battery negative disconnected from logic ground',
          isCorrect: false,
          feedback:
            'Without a shared ground reference V_GS is undefined, and omitting the flyback diode exposes the MOSFET drain to a destructive voltage spike at turn-off!',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-4',
    courseCode: 'E5.5',
    unitId: 'ee-m5',
    title: 'Transistors as Amplifiers: Biasing, Gain & Clipping',
    subtitle: 'Parking in the active middle region so millivolt waves become volt waves without flat-topping',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-5.5 Small-Signal Active Gain & Rail Headroom',
    prerequisiteIds: ['ee-c-5-3', 'ee-c-4-6'],
    prerequisites: ['Transistor switching and AC coupling'],
    centralQuestion:
      'If switching avoids the middle region, why do analog amplifiers deliberately bias a transistor halfway between 0 V and V_CC?',
    interactionSummary:
      'Bias the transistor workbench in its linear active region, raise AC input amplitude, and observe clean voltage gain until the waveform clips against the supply rails.',
    observableOutcome:
      'Compute linear voltage gain A_v = ΔV_out / ΔV_in, choose mid-rail DC bias for symmetric headroom, and diagnose rail clipping.',
    buildDiscover: {
      title: 'Amplify Small Waves Within the Supply Window',
      prompt:
        'Switch the Transistor bench to **Amplifier** mode (`V_in ≈ 1.5 V`). Feed a small wiggle and watch magnified output swings—then push amplitude too far to see flat-topped clipping against `0 V` and `V_CC`!',
      widget: {
        type: 'ee-devices-energy',
        mode: 'transistor-switch-amp',
        initialVin: 1.5,
        promptHint:
          'An amplifier sculpts energy from its DC power supply—its output can never rise above V_CC or drop below ground!',
      },
      insightCallout:
        'Amplifiers do not violate conservation of energy: a tiny microphone signal modulates a valve that shapes a much larger copy out of DC battery power.',
    },
    whyItWorks: {
      title: 'DC Bias Sets Symmetric Headroom; Slope Sets Gain',
      prompt:
        'Setting the resting DC output (`Q-point`) halfway between `0 V` and `V_CC` gives positive crests and negative troughs equal room (`±V_CC / 2`) before hitting either rail.',
      equation: 'A_v = ΔV_out / ΔV_in,     V_out(t) = V_bias + A_v · v_in(t)   ∈ [0, V_CC]',
      equationCaption: 'Small-signal linear gain around DC bias point V_bias with supply-rail clamping',
      workedExample: {
        title: 'Checking Clipping on a +5.0 V Microphone Preamp',
        problem:
          'An amplifier on a single +5.0 V rail is biased at V_bias = 2.5 V with gain A_v = 10. Test v_in = 0.15 V_peak vs. 0.40 V_peak.',
        steps: [
          {
            expression: 'At 0.15 V_peak: V_out swings 2.5 ± 1.5 V  →  [1.0 V, 4.0 V] (unclipped!)',
            explanation: 'Stays comfortably inside the 0 V to 5.0 V rails.',
          },
          {
            expression: 'At 0.40 V_peak: 2.5 ± 4.0 V tries [−1.5 V, +6.5 V]  →  clips flat at 0 V and 5.0 V!',
            explanation: 'Exceeding the ±2.5 V headroom flattens both crests and troughs into harsh distortion.',
          },
        ],
        takeaway:
          'Maximum unclipped input peak equals available one-sided rail headroom divided by |A_v|.',
      },
      goDeeper: {
        title: 'Transconductance g_m & Why Bare Transistor Gain Drifts',
        formula: 'g_m = dI_C / dV_BE = I_C / V_T,     A_v = −g_m · R_C = −(I_C · R_C) / V_T',
        body: 'In a common-emitter BJT stage, small-signal slope transconductance g_m depends inversely on thermal voltage V_T = k_B T / q (and MOSFET gain varies across wafers). Because open-loop transistor gain drifts with temperature and distorts large swings, precision instrumentation wraps high gain inside negative feedback—our next lesson!',
        dimensionalOrEngineeringNote:
          'Audio connection: Electric guitar overdrive pedals intentionally push diode/transistor stages into soft clipping to generate warm odd and even harmonics.',
      },
    },
    yourTurn: {
      title: 'Find Maximum Unclipped Input Peak',
      prompt:
        'Calculate the largest input sine-wave peak an amplifier can accept before hitting the rails.',
      mathInput: {
        prompt:
          'A single-supply amplifier (`0 V` to `5.0 V` ideal rail-to-rail) is biased right at the midpoint `V_bias = 2.5 V` with voltage gain `A_v = 20`. What is the maximum unclipped input peak `V_in,peak` in millivolts (`mV`)?',
        correctAnswer: 125,
        acceptedAnswers: ['125', '125.0'],
        unit: 'mV',
        hint: 'Available swing from 2.5 V to either 0 V or 5.0 V is 2.5 V. Divide 2.5 V by gain 20, then convert volts to millivolts (× 1,000).',
        explanation:
          'Exact! ±2.5 V output headroom ÷ 20 = 0.125 V = 125 mV peak input before hitting 0 V and 5.0 V.',
        misconceptions: [
          {
            value: '250',
            feedback:
              '250 mV divided the full 5.0 V peak-to-peak span by 20—that gives peak-to-peak input (250 mV_pp), whereas peak amplitude from midpoint is half of that: 125 mV!',
          },
          {
            value: '0.125',
            feedback:
              '0.125 V is right in volts—multiply by 1,000 to report the answer in millivolts (mV).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose One-Sided Bottom Clipping',
      prompt:
        'On an oscilloscope, a `0–10 V` single-supply amplifier displays rounded, clean upper crests reaching `+7.5 V`, while every bottom trough is chopped flat right at `0.0 V`.',
      quizPrompt: 'What is the root cause—and how should you fix it?',
      options: [
        {
          id: 'a',
          label: 'The oscilloscope probe is set to 10× attenuation',
          isCorrect: false,
          feedback:
            'A 10× probe scales the entire vertical waveform uniformly; it never chops only the bottom troughs flat.',
        },
        {
          id: 'b',
          label: 'The input frequency is above the RC cutoff frequency',
          isCorrect: false,
          feedback:
            'Linear filtering shrinks sine amplitude smoothly on both halves without creating flat-bottomed clipping.',
        },
        {
          id: 'c',
          label: 'The power supply voltage is 20 V instead of 10 V',
          isCorrect: false,
          feedback:
            'A higher supply rail gives MORE upward headroom; it does not explain premature floor clipping.',
        },
        {
          id: 'd',
          label: 'The DC bias Q-point sits too low (too close to 0 V); re-biasing near +5.0 V restores symmetric ±5 V headroom',
          isCorrect: true,
          feedback:
            'Spot on! Biasing near +2.5 V on a 10 V rail leaves only 2.5 V downward swing vs 7.5 V upward swing—centering at 5.0 V fixes asymmetric clipping immediately.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-5',
    courseCode: 'E5.6',
    unitId: 'ee-m5',
    badgeLabel: 'Solves E2.6 · E5.6',
    title: 'Op-Amps & Negative Feedback: Solving E2.6 Loading',
    subtitle: 'Trading raw 100,000× gain for zero-loading buffers and exact resistor-ratio amplification',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'EE-5.6 Op-Amp Golden Rules, Buffers & Non-Inverting Gain',
    prerequisiteIds: ['ee-c-2-6', 'ee-c-5-4'],
    prerequisites: ['Loaded voltage dividers (E2.6) and active amplifiers'],
    centralQuestion:
      'Remember how our 3.00 V divider in E2.6 collapsed to 2.00 V under a 1 kΩ load? How does an op-amp buffer hold 3.000 V rock-steady while drawing virtually zero current from the divider?',
    interactionSummary:
      'Test Voltage Follower (Buffer) and Non-Inverting Amplifier configurations on the op-amp bench to verify zero divider sag and exact (1 + R_f/R_g) gain.',
    observableOutcome:
      'Apply the two ideal op-amp golden rules under negative feedback to design unity-gain buffers and precision non-inverting amplifiers.',
    buildDiscover: {
      title: 'Cure Divider Sag With Negative Feedback',
      prompt:
        'Open the Op-Amp & Feedback bench (`V_in = 3.0 V`). Test **Buffer** mode (`Gain = 1`) and **Non-Inverting** mode (`Gain = 1 + R_f / R_g`). Watch {{term:op-amp-feedback|op-amp negative feedback}} supply full load current from its own power pins while drawing ~`0 µA` from the delicate input!',
      widget: {
        type: 'ee-devices-energy',
        mode: 'opamp-feedback',
        initialVin: 3.0,
        promptHint:
          'Compare E2.6’s sagging passive divider against the buffered divider: V_out locks onto 3.00 V regardless of the 1 kΩ load!',
      },
      insightCallout:
        'Negative feedback turns an op-amp’s messy 100,000× raw gain into a precision servant whose closed-loop gain depends ONLY on passive resistor ratios!',
    },
    whyItWorks: {
      title: 'Two Golden Rules Under Negative Feedback',
      prompt:
        'When an op-amp isn’t rail-saturated and its output feeds back to its inverting (`−`) pin: **(1)** virtually zero current enters `V₊` or `V₋`, and **(2)** the output drives whatever voltage makes `V₋ = V₊`.',
      equation: 'V_out = V_in   (Buffer),     V_out = V_in · (1 + R_f / R_g)   (Non-Inverting)',
      equationCaption: 'Ideal closed-loop voltage follower and non-inverting amplifier equations',
      workedExample: {
        title: 'Passive Brute Force vs. Op-Amp Buffer on E2.6’s 3.00 V Divider',
        problem:
          'Compare feeding a 1 kΩ load from a 6 V supply using (A) 100 Ω / 100 Ω brute-force resistors vs. (B) 10 kΩ / 10 kΩ resistors + unity-gain op-amp buffer.',
        steps: [
          {
            expression: 'Unbuffered 100 Ω/100 Ω: V_out = 2.857 V (4.8% error), battery drain = 31.4 mA',
            explanation: 'Burns 10× extra battery current and still droops under load!',
          },
          {
            expression: '10 kΩ/10 kΩ + Buffer: V_out = 3.000 V (0.0% error), total drain ≈ 0.30 + 3.00 = 3.3 mA',
            explanation: 'Pinpoint 3.000 V accuracy at nearly one-tenth the battery drain!',
          },
        ],
        takeaway:
          'Buffers decouple circuit stages cleanly—letting you design sensors, dividers, filters, and ADCs one block at a time without mutual loading.',
      },
      goDeeper: {
        title: 'Loop Gain & the Gain-Bandwidth Product (GBW)',
        formula: 'A_CL = A_OL / (1 + A_OL · β)  →  1 / β = 1 + R_f / R_g   (when A_OL · β ≫ 1)',
        body: 'With feedback fraction β = R_g / (R_g + R_f) = 0.20 and open-loop gain A_OL = 100,000, closed-loop gain is 100,000 / (1 + 20,000) = 4.99975—within 0.005% of 5.000 even if A_OL varies by 50%! Internally, op-amps roll off at −20 dB/decade so Gain × Bandwidth = GBW is constant (e.g., a 1 MHz op-amp at 10× gain has a 100 kHz bandwidth).',
        dimensionalOrEngineeringNote:
          'Never confuse the + and − inputs: wiring feedback to V₊ instead of V₋ creates POSITIVE feedback (a Schmitt-trigger comparator that snaps straight to the supply rails)!',
      },
    },
    yourTurn: {
      title: 'Choose R_f for Exact 5.0× Non-Inverting Gain',
      prompt:
        'Size the feedback resistor to scale a 0.50 V sensor cleanly up to 2.50 V.',
      mathInput: {
        prompt:
          'You build a non-inverting op-amp amplifier with `R_g = 10 kΩ` from `V₋` to ground and want closed-loop voltage gain `A_v = 5.0` (`0.50 V → 2.50 V`). What feedback resistor `R_f` (in `kΩ`) from `V_out` to `V₋` achieves `5.0×` gain?',
        correctAnswer: 40,
        acceptedAnswers: ['40', '40.0'],
        unit: 'kΩ',
        hint: 'Use 1 + R_f / R_g = 5.0, so R_f / 10 kΩ = 4.0.',
        explanation:
          'Exact! Gain = 1 + 40 kΩ / 10 kΩ = 1 + 4 = 5.0×, turning 0.50 V into a crisp, low-impedance 2.50 V output.',
        misconceptions: [
          {
            value: '50',
            feedback:
              'Watch out for the “1 +” in non-inverting gain! R_f = 50 kΩ gives 1 + 50/10 = 6.0× gain (3.00 V), not 5.0×.',
          },
          {
            value: '2',
            feedback:
              'R_f = 2 kΩ gives 1 + 2/10 = 1.2× gain—solve R_f / 10 kΩ = 5 − 1 = 4.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Protect an RC Filter From Downstream Loading',
      prompt:
        'An engineer designs a precision `R = 20 kΩ`, `C = 25 µF` low-pass filter (`τ = 0.50 s`), then wires its output straight into an old chart recorder whose input resistance is only `5 kΩ` to ground.',
      quizPrompt:
        'What goes wrong without an op-amp buffer—and how does inserting a unity-gain follower fix it?',
      options: [
        {
          id: 'a',
          label: 'Without a buffer, the 5 kΩ load forms a divider with 20 kΩ (shrinking DC signal to 20% and cutting Thévenin R to 4 kΩ so τ shrinks 5×!); a unity-gain buffer restores 100% DC level and exact τ = 0.50 s',
          isCorrect: true,
          feedback:
            'Brilliant Thévenin + op-amp synthesis! The 20 kΩ || 5 kΩ = 4 kΩ parallel equivalent ruins both amplitude and cutoff until the buffer isolates them.',
        },
        {
          id: 'b',
          label: 'Nothing goes wrong because the 25 µF capacitor blocks DC loading',
          isCorrect: false,
          feedback:
            'In a low-pass filter, C goes to ground in parallel with the load—the 5 kΩ load still pulls DC current straight through the 20 kΩ series resistor!',
        },
        {
          id: 'c',
          label: 'A unity-gain buffer multiplies the voltage by 20× to compensate',
          isCorrect: false,
          feedback:
            'A unity-gain follower has exact gain 1.0×; it fixes the problem by presenting near-infinite input impedance to the filter.',
        },
        {
          id: 'd',
          label: 'The 5 kΩ load makes τ five times SLOWER (2.50 s)',
          isCorrect: false,
          feedback:
            'Parallel loading lowers effective Thévenin resistance from 20 kΩ down to 4 kΩ, making τ five times FASTER (0.10 s), not slower!',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-6',
    courseCode: 'E5.7',
    unitId: 'ee-m5',
    title: 'Transformers & High-Voltage Grid Efficiency',
    subtitle: 'Trading AC voltage for current via shared magnetic flux—and cutting power-line heat loss 100×',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-5.7 Ideal Transformer Ratios & Transmission Efficiency',
    prerequisiteIds: ['ee-c-3-5', 'ee-c-4-2', 'ee-c-1-4'],
    prerequisites: ['Inductors, RMS AC voltage, and electrical power'],
    centralQuestion:
      'How do two coils wound on an iron core step 120 V AC down to 12 V AC with 98% efficiency—and why do continental power grids step voltage UP to 500,000 V?',
    interactionSummary:
      'Vary turns ratio N₂/N₁ on the transformer bench to verify V₂/V₁ = N₂/N₁ and I₁/I₂ = N₂/N₁ while power stays conserved.',
    observableOutcome:
      'Compute transformer voltages and currents from turns ratios and quantify I²R transmission loss savings at high voltage.',
    buildDiscover: {
      title: 'Trade Voltage for Current Like a Magnetic Gearbox',
      prompt:
        'Open the Transformer & Motor bench (`120 V` AC). Adjust the {{term:transformer-induction|transformer}} turns ratio `N₂ / N₁` and verify that stepping voltage down `10×` lets the secondary supply `10×` more current at the exact same wattage (`V₁ · I₁ = V₂ · I₂`)!',
      widget: {
        type: 'ee-devices-energy',
        mode: 'transformer-motor',
        initialVin: 120,
        promptHint:
          'Remember Faraday’s law: only CHANGING magnetic flux induces secondary voltage—steady DC batteries induce 0 V after turn-on!',
      },
      insightCallout:
        'AC won the historic 1890s War of the Currents because passive transformers made stepping grid voltage up and down effortless and reliable!',
    },
    whyItWorks: {
      title: 'Turns Ratio & the 100× High-Voltage Grid Advantage',
      prompt:
        'Delivering power `P` at `10×` higher line voltage requires `10×` less current `I = P / V`—which slashes cable heating `P_loss = I² · R_line` by `10² = 100×`!',
      equation: 'V₂ / V₁ = N₂ / N₁ = I₁ / I₂,     P_line_loss = (P_delivered / V_line)² · R_line',
      equationCaption: 'Ideal transformer scaling and inverse-square dependence of transmission loss on voltage',
      workedExample: {
        title: 'Shipping 120 kW Over a 2 Ω Cable at 1.2 kV vs. 12 kV',
        problem:
          'Compare cable heat wasted delivering 120 kW across R_line = 2.0 Ω at 1,200 V versus stepping up 10× to 12,000 V.',
        steps: [
          {
            expression: 'At 1.2 kV: I = 120,000 / 1,200 = 100 A  →  P_loss = 100² × 2.0 = 20,000 W (16.7% lost!)',
            explanation: 'Heavy current cooks the transmission cable.',
          },
          {
            expression: 'At 12 kV: I = 120,000 / 12,000 = 10 A  →  P_loss = 10² × 2.0 = 200 W (only 0.17% lost!)',
            explanation: 'Stepping voltage up 10× cuts wasted cable heat 100× on the exact same copper!',
          },
        ],
        takeaway:
          'Power plants step voltage up to hundreds of kilovolts for long-haul travel, then pole and charger transformers step it safely back down for homes.',
      },
      goDeeper: {
        title: 'Reflected Impedance & Galvanic Safety Isolation',
        formula: 'Z_in = V₁ / I₁ = (N₁ / N₂)² · Z_load',
        body: 'Looking into the primary coil, a secondary load Z_load looks multiplied by the SQUARE of the turns ratio (N₁/N₂)²! Audio and RF engineers use transformers for impedance matching, while hospital isolation transformers (1:1 turns) sever direct copper paths to earth ground so touching a single live wire cannot complete a shock loop.',
        dimensionalOrEngineeringNote:
          'Never connect a DC battery across an AC transformer primary: once flux stops changing, V₂ drops to 0 V and primary current shoots up to V_DC / R_wire!',
      },
    },
    yourTurn: {
      title: 'Find Primary Current From Secondary Load',
      prompt:
        'Use turns ratio and power conservation to calculate primary wall current.',
      mathInput: {
        prompt:
          'An ideal `10:1` step-down transformer (`N₁ = 1,000` turns on `120 V_rms`, `N₂ = 100` turns on `12 V_rms`) powers a `12 V`, `2.0 A_rms` (`24 W`) halogen lamp on its secondary. How many amperes (`A_rms`) of current `I₁` flow in the `120 V` primary coil?',
        correctAnswer: 0.2,
        acceptedAnswers: ['0.2', '0.20', '.2', '1/5'],
        unit: 'A',
        hint: 'Secondary power is 12 V × 2.0 A = 24 W. Ideal power conservation V₁ · I₁ = 24 W gives I₁ = 24 W / 120 V.',
        explanation:
          'Exact! Stepping voltage down 10× (120 V → 12 V) means primary current is 10× smaller than secondary current: 2.0 A / 10 = 0.20 A.',
        misconceptions: [
          {
            value: '20',
            feedback:
              '20 A multiplied by 10 instead of dividing! If 120 V drew 20 A (2,400 W) to feed a 24 W lamp, conservation of energy would be violated.',
          },
          {
            value: '2',
            feedback:
              'Current is NOT equal on both sides of a step-down transformer—POWER (V × I = 24 W) is conserved, so 120 V needs only 0.2 A.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Phone Chargers Shrunk From Heavy Bricks to Tiny Cubes',
      prompt:
        'Thirty years ago, a `15 W` wall adapter contained a heavy `60 Hz` iron transformer the size of a fist. Today a `65 W` USB-C charger fits in two fingers.',
      quizPrompt:
        'What electrical engineering trick allowed modern power supplies to shrink transformer cores so dramatically?',
      options: [
        {
          id: 'a',
          label: 'Modern chargers eliminated magnetic induction and use simple voltage-divider resistors from 120 V down to 5 V',
          isCorrect: false,
          feedback:
            'Dropping 115 V at 3 A in a resistor would burn 345 W of incandescent heat and offer zero safety isolation from mains!',
        },
        {
          id: 'b',
          label: 'They rectify 60 Hz AC to DC first, chop it with fast MOSFETs at ~100,000 Hz, and pass high-frequency pulses through a tiny ferrite transformer before rectifying back to DC',
          isCorrect: true,
          feedback:
            'Spot on! By Faraday’s law V = N·dΦ/dt, switching >1,500× faster induces the required voltage with tiny peak magnetic flux—shrinking core volume dramatically while keeping galvanic isolation!',
        },
        {
          id: 'c',
          label: 'Wall outlets now deliver 5 V DC instead of 120 V AC',
          isCorrect: false,
          feedback:
            'Household wall outlets still supply 120 V / 230 V AC at 60 / 50 Hz.',
        },
        {
          id: 'd',
          label: 'Tiny chargers violate V₁I₁ = V₂I₂ to multiply energy inside silicon',
          isCorrect: false,
          feedback:
            'No circuit ever creates energy; switch-mode converters simply transfer packets of energy more frequently per second.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-5-7',
    courseCode: 'E5.8',
    unitId: 'ee-m5',
    title: 'DC Motors, Back-EMF & Regenerative Braking',
    subtitle: 'Why a free-spinning motor sips current, a jammed shaft gulps amps, and coasting recharges batteries',
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'EE-5.8 Electromechanical Conversion & Back-EMF',
    prerequisiteIds: ['ee-c-5-6', 'ee-c-5-3'],
    prerequisites: ['Magnetic induction and MOSFET switching'],
    centralQuestion:
      'Why does a DC motor pull its largest, hottest current when jammed completely still—and sip only a fraction of that current when spinning fast?',
    interactionSummary:
      'Load a spinning DC motor on the energy bench from no-load cruise down to full stall while tracking speed, back-EMF, current, and efficiency.',
    observableOutcome:
      'Compute motor armature current I = (V_s − E_back) / R_arm, separate mechanical power from copper heat, and explain regenerative braking.',
    buildDiscover: {
      title: 'Load the Shaft & Watch Back-EMF Push Back',
      prompt:
        'With **DC Motor Back-EMF** selected on the workbench (`12 V`), spin freely first, then add shaft load toward stall: as speed drops, {{term:back-emf|back-EMF}} falls, unleashing extra current and torque automatically!',
      widget: {
        type: 'ee-devices-energy',
        mode: 'transformer-motor',
        initialVin: 12,
        promptHint:
          'At top free speed, E_back nearly matches 12 V so I is tiny. At stall (0 RPM), E_back = 0 V and current surges to V_s / R_arm!',
      },
      insightCallout:
        'Every electric motor IS simultaneously a generator: spinning coils through magnets always induces an opposing voltage E_back proportional to speed!',
    },
    whyItWorks: {
      title: 'Where Every Watt Goes Inside a Motor',
      prompt:
        'Multiplying `V_s = E_back + I · R_arm` by `I` splits input electrical power `V_s · I` cleanly into useful mechanical shaft power `E_back · I` plus copper winding heat `I² · R_arm`!',
      equation: 'I = (V_s − E_back) / R_arm,     P_mech = E_back · I,     P_heat = I² · R_arm',
      equationCaption: 'Motor armature circuit law and electrical-to-mechanical power balance',
      workedExample: {
        title: 'Cruising Efficiency vs. Jammed Stall on a 12 V Motor (R_arm = 2.0 Ω)',
        problem:
          'Compare motor current, shaft power, and copper heat when cruising (E_back = 10.0 V) versus jammed at 0 RPM (E_back = 0 V).',
        steps: [
          {
            expression: 'Cruising: I = (12 − 10) / 2.0 = 1.0 A  →  P_mech = 10 W, P_heat = 2 W (83.3% efficient!)',
            explanation: '10 W of the 12 W battery draw turns the wheels; only 2 W warms the windings.',
          },
          {
            expression: 'Stalled (0 RPM): I = (12 − 0) / 2.0 = 6.0 A  →  P_mech = 0 W, P_heat = 72 W (36× hotter!)',
            explanation: 'Zero motion means 100% of electrical input turns straight into destructive winding heat.',
          },
        ],
        takeaway:
          'Always size motor fuses, MOSFETs, and current limiters for startup/stall surge—and shut power off promptly if a robot mechanism jams!',
      },
      goDeeper: {
        title: 'Torque-Speed Duality (k_t = k_e) & Regenerative Braking',
        formula: 'τ_motor = k · I,     E_back = k · ω     (exact same constant k in SI units: N·m/A ≡ V·s/rad!)',
        body: 'Lorentz force on current-carrying wires (τ = k·I) and Faraday induction on moving wires (E_back = k·ω) share the exact same geometric flux constant k! When an electric car coasts downhill so fast (or lowers effective drive voltage via PWM) that E_back > V_s, current reverses sign (I < 0): mechanical braking torque slows the wheels while pumping electrical power BACK into the battery pack.',
        dimensionalOrEngineeringNote:
          'Unit check: 1 N·m / A = 1 (J/rad) / (C/s) = 1 (J/C) · s/rad = 1 V / (rad/s)—confirming k_t = k_e by pure conservation of energy!',
      },
    },
    yourTurn: {
      title: 'Compute Cruising Armature Current',
      prompt:
        'Calculate how much current a spinning robot motor draws once back-EMF builds up.',
      mathInput: {
        prompt:
          'A `24 V` robot drive motor has winding resistance `R_arm = 3.0 Ω`. At steady cruising speed, its spinning rotor generates `E_back = 18 V`. How many amperes (`A`) of current `I` does the motor draw?',
        correctAnswer: 2,
        acceptedAnswers: ['2', '2.0'],
        unit: 'A',
        hint: 'Find the net voltage across the winding resistance (V_s − E_back = 24 − 18 = 6 V) and divide by R_arm = 3.0 Ω.',
        explanation:
          'Exact! Net voltage pushing current through R_arm is 24 V − 18 V = 6 V, so I = 6 V / 3.0 Ω = 2.0 A (delivering 36 W mechanical shaft power vs 12 W heat).',
        misconceptions: [
          {
            value: '8',
            feedback:
              '8 A is the stalled 0-RPM current (24 V / 3.0 Ω)—while spinning, the 18 V back-EMF opposes the supply so only 6 V remains across R_arm!',
          },
          {
            value: '6',
            feedback:
              '6 V is the net voltage V_s − E_back—divide 6 V by R_arm = 3.0 Ω to find current in amperes.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Room Lights Dip Briefly When a Big Motor Starts',
      prompt:
        'When an air-conditioner compressor or vacuum cleaner switches ON, nearby lamps on the same household branch circuit dim for ~0.2 seconds and then return to normal brightness.',
      quizPrompt: 'Which sequence of physical events causes that momentary dip and recovery?',
      options: [
        {
          id: 'a',
          label: 'At t = 0⁺ the stationary rotor has E_back = 0 V, pulling high stall inrush current that drops extra I·R_wire volts along the house wiring until the rotor spins up and E_back throttles current back down',
          isCorrect: true,
          feedback:
            'Complete physical chain! Zero initial speed → zero back-EMF → brief 5–6× inrush current → temporary line-drop sag → spin-up restores normal voltage.',
        },
        {
          id: 'b',
          label: 'Stationary motors generate maximum back-EMF at startup and absorb light from nearby bulbs',
          isCorrect: false,
          feedback:
            'Back-EMF is proportional to rotational speed ω, so at rest (ω = 0) back-EMF is strictly zero.',
        },
        {
          id: 'c',
          label: 'The utility substation turns off 60 Hz power whenever a household switch closes',
          isCorrect: false,
          feedback:
            'The grid stays live continuously; the local dip comes from Ohm’s law across your home’s copper branch wiring resistance.',
        },
        {
          id: 'd',
          label: 'Motor winding resistance R_arm starts near 0 Ω when cold and increases 10× within 0.2 seconds',
          isCorrect: false,
          feedback:
            'Copper motor windings warm only slightly in 0.2 s (that happens in tungsten bulb filaments at 2,500 °C, whereas motors throttle current via magnetic back-EMF!).',
        },
      ],
    },
  }),
];
