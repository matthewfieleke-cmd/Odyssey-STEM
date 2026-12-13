import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_6_EM_ATOMS_CAPSTONE: Lesson[] = [
  // P6.1 — Electric Charge & Coulomb's Law (Quiz correct: b)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-1',
    unitId: 'phys-m6',
    courseCode: 'P6.1',
    title: 'Electric Charge & Coulomb’s Inverse-Square Law',
    subtitle: 'Why opposite charges attract, like charges repel, and doubling distance drops force to one-quarter.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'P6-Coulomb',
    prerequisiteIds: ['phys-c-2-5'],
    prerequisites: ['Newton’s Third Law equal-and-opposite force pairs'],
    centralQuestion: 'What happens to the electric force between two charges when you move them twice or three times farther apart?',
    interactionSummary: 'Flip charge signs and slide separation r in the Coulomb Field Lab to verify the sharp 1/r² inverse-square falloff.',
    observableOutcome: 'Predict attraction vs. repulsion and scale electric forces using F_e = k|q₁q₂| / r².',
    buildDiscover: {
      title: 'Test the Inverse-Square Falloff',
      prompt: 'In the Coulomb Lab, compare the {{term:electromagnetism|electric}} force at `r = 1.0 m` vs. `r = 2.0 m`. Doubling separation cuts force to **one-quarter (`¼`)**—and flipping one sign switches repulsion into attraction!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'coulomb-field',
        initialCharge: 2,
      },
      insightCallout: 'Gravity (GMm/r²) only pulls mass together, whereas electricity (kq₁q₂/r²) both attracts AND repels—and is 10³⁹ times stronger inside atoms!',
    },
    whyItWorks: {
      title: 'Charge Conservation & Ratio Scaling',
      prompt: 'Rubbing a balloon on hair never creates charge—it transfers negative electrons (`−e`), leaving hair equally positive (`+e`). By {{term:net-force|Newton’s Third Law}}, even unequal charges (`+1 μC` and `−10 μC`) pull on **each other** with the exact same force magnitude!',
      equation: 'F_e = k · |q₁ · q₂| / r²   (k ≈ 8.99 × 10⁹ N·m²/C²)',
      equationCaption: 'Coulomb’s Law for point charges in Coulombs [C] separated by r [m]',
      workedExample: {
        title: 'Scale Both Charge and Distance',
        problem: 'Two charges exert F₀ = 12 N on each other. You double q₁ and halve separation r. Find the new force.',
        steps: [
          {
            expression: 'Charge factor = 2 × 1 = 2;  Distance factor = 1 / (½)² = 4',
            explanation: 'Force is proportional to each charge and inversely proportional to r².',
          },
          {
            expression: 'F_new = 12 N × 2 × 4 = 96 N (8× stronger!)',
            explanation: 'Ratio scaling gives the exact answer without touching 8.99 × 10⁹.',
          },
        ],
        takeaway: 'Every solid chair and floor supports your weight via Coulomb repulsion between outer atomic electrons!',
      },
      goDeeper: {
        title: 'Quantization of Charge & Vacuum Permittivity',
        body: 'Robert Millikan’s oil-drop experiment proved every free charge in nature comes in integer multiples of the elementary charge e = 1.602 × 10⁻¹⁹ C. In university electromagnetism, we write k = 1/(4πε₀), where vacuum permittivity ε₀ ≈ 8.85 × 10⁻¹² C²/(N·m²) links force lines directly to spherical surface area 4πr².',
        formula: 'q = n · e   |   F_e = |q₁ · q₂| / (4π ε₀ r²)',
        dimensionalOrEngineeringNote: 'One full Coulomb is enormous (~6.24 × 10¹⁸ electrons); everyday static sparks involve microcoulombs (10⁻⁶ C) or nanocoulombs (10⁻⁹ C).',
      },
    },
    yourTurn: {
      title: 'Triple the Separation Distance',
      prompt: 'Two charged spheres repel with `36 N` of force when `r = 1.0 m` apart. What is the repulsive force in **Newtons (`N`)** if you move them to `r = 3.0 m` apart?',
      mathInput: {
        prompt: 'Enter the new electric force in Newtons:',
        correctAnswer: 4,
        acceptedAnswers: ['4', '4.0'],
        tolerance: 0.05,
        unit: 'N',
        hint: 'Tripling distance divides force by 3² = 9: compute 36 ÷ 9.',
        explanation: 'Exact! Because F_e ∝ 1/r², tripling r divides force by 9: 36 N / 9 = 4 N.',
        misconceptions: [
          {
            value: '12',
            feedback: 'Distance r is SQUARED in Coulomb’s Law (1/3² = 1/9), so divide 36 by 9 rather than 3!',
          },
          {
            value: '108',
            feedback: 'Moving charges farther apart weakens their force rather than multiplying it.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why a Charged Balloon Clings to a Neutral Wall',
      prompt: 'After rubbing a rubber balloon on a wool sweater so the balloon carries net negative charge, you press it against an electrically **neutral** plaster wall—and it sticks!',
      quizPrompt: 'How can a negatively charged balloon feel a net attraction toward a wall whose total charge is zero?',
      options: [
        {
          id: 'a',
          label: 'Neutral walls contain zero protons and zero electrons until touched',
          isCorrect: false,
          feedback: 'Neutral matter is packed with trillions of protons and electrons in equal numbers—not empty of charge!',
        },
        {
          id: 'b',
          label: 'The balloon nudges wall electrons slightly deeper, leaving closer positive nuclei whose 1/r² attraction beats the farther repulsion',
          isCorrect: true,
          feedback: 'Spot on! Induced polarization shifts opposite charges slightly closer than like charges, and 1/r² makes the closer attraction win!',
        },
        {
          id: 'c',
          label: 'Static charge temporarily cancels Earth’s gravity around the balloon',
          isCorrect: false,
          feedback: 'Gravity still pulls the balloon downward; static attraction presses the balloon against the wall so static friction holds it up.',
        },
        {
          id: 'd',
          label: 'Like charges attract whenever one object is an electrical insulator',
          isCorrect: false,
          feedback: 'Like charges ALWAYS repel—insulators simply polarize locally without letting electrons flow away.',
        },
      ],
    },
  }),

  // P6.2 — Electric Fields (Quiz correct: c)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-2',
    unitId: 'phys-m6',
    courseCode: 'P6.2',
    title: 'Electric Fields: How Space Transmits Force',
    subtitle: 'Replacing mysterious "action at a distance" with a real directional field filling the room.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P6-ElectricField',
    prerequisiteIds: ['phys-c-6-1'],
    prerequisites: ['Coulomb’s Law and vector force direction'],
    centralQuestion: 'How does one charge push another across empty space—and why do negative electrons accelerate opposite to field arrows?',
    interactionSummary: 'Flip source charge Q between + and − in the Field Lab and trace how E = F / q maps force per Coulomb across space.',
    observableOutcome: 'Determine electric field direction (outward from +, inward to −) and calculate vector force F = qE on positive or negative charges.',
    buildDiscover: {
      title: 'Map Force per Unit Positive Charge',
      prompt: 'Toggle source charge `Q` between `+` and `−` in the {{term:electromagnetism|Electric Field}} Lab. By universal convention, field arrows `E` point the way a tiny **positive** test charge gets pushed: **outward** from `+` and **inward** toward `−`!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'coulomb-field',
        initialCharge: 3,
      },
      insightCallout: 'Source charge Q creates the field E everywhere around it—waiting in space whether or not a second charge steps in!',
    },
    whyItWorks: {
      title: 'Fields Carry Ripples at Light Speed',
      prompt: 'Dividing Coulomb’s Law by test charge `q` defines local field strength `E = F / q = k|Q|/r²`. Michael Faraday pictured field lines threading space; James Clerk Maxwell proved that wiggling a charge sends electric-and-magnetic ripples racing outward at `c`—revealing what **light** is!',
      equation: 'E = F / q   [N/C = V/m]   |   F_vec = q · E_vec',
      equationCaption: 'Electric field definition and force on any charge q (sign flips direction for q < 0)',
      workedExample: {
        title: 'Force on a Negative Ion in a Thundercloud',
        problem: 'Beneath a storm cloud, the electric field points straight UPWARD with E = 10,000 N/C. Find the force on a q = −0.002 C hailstone.',
        steps: [
          {
            expression: '|F| = |q| · E = 0.002 C × 10,000 N/C = 20 N',
            explanation: 'Multiply charge magnitude in Coulombs by field strength in N/C.',
          },
          {
            expression: 'Direction: straight DOWNWARD (opposite upward E because q < 0)',
            explanation: 'Positive charges ride WITH E arrows; negative charges get pulled AGAINST E arrows!',
          },
        ],
        takeaway: 'Always check the sign of q: F = qE flips 180° whenever the particle is negatively charged!',
      },
      goDeeper: {
        title: 'Gauss’s Law & Faraday Cage Shielding',
        body: 'Gauss’s Law (∮ E · dA = Q_enclosed / ε₀) proves that total electric flux leaving any closed surface depends solely on the net charge trapped inside! Inside a hollow metal car or airplane skin (a Faraday Cage), mobile surface electrons instantly shift until the interior electric field cancels to zero—shielding passengers from lightning.',
        formula: 'Φ_E = ∮ E · dA = Q_enclosed / ε₀',
        dimensionalOrEngineeringNote: 'Dry air ionizes into a glowing lightning channel whenever E exceeds dielectric breakdown (~3 × 10⁶ N/C = 3 MV/m).',
      },
    },
    yourTurn: {
      title: 'Calculate Electric Force From Field Strength',
      prompt: 'An electrostatic paint sprayer creates a `2,500 N/C` electric field at the nozzle. What force magnitude in **Newtons (`N`)** acts on a charged paint droplet carrying `q = 0.004 C`?',
      mathInput: {
        prompt: 'Enter electric force magnitude in Newtons:',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0'],
        tolerance: 0.05,
        unit: 'N',
        hint: 'Multiply charge q = 0.004 C by field strength E = 2,500 N/C.',
        explanation: 'Spot on! F = q · E = 0.004 C × 2,500 N/C = 10 N—guiding paint droplets smoothly onto metal car panels.',
        misconceptions: [
          {
            value: '625000',
            feedback: 'You divided E by q; multiply Coulombs times Newtons-per-Coulomb so Coulombs cancel (0.004 × 2500 = 10 N)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Electron Released Between Parallel Plates',
      prompt: 'A positively charged top metal plate sits above a negatively charged bottom metal plate, producing a uniform electric field `E` pointing straight **DOWNWARD**.',
      quizPrompt: 'If a free electron (q = −e) is released from rest halfway between the plates, how does it move?',
      options: [
        {
          id: 'a',
          label: 'It accelerates straight DOWNWARD along the electric field arrows',
          isCorrect: false,
          feedback: 'Field arrows show force on a POSITIVE proton; negative electrons experience force opposite to E!',
        },
        {
          id: 'b',
          label: 'It drifts at constant speed because uniform E means zero acceleration',
          isCorrect: false,
          feedback: 'Uniform E produces a constant nonzero force F = −eE, which causes constant upward acceleration (F = ma)!',
        },
        {
          id: 'c',
          label: 'It accelerates straight UPWARD toward the positive plate, opposite to E',
          isCorrect: true,
          feedback: 'Exact! F = (−e)E points upward—attracted to the positive top plate and repelled by the negative bottom plate.',
        },
        {
          id: 'd',
          label: 'Gravity outweighs the electric force and pulls the electron to the bottom plate',
          isCorrect: false,
          feedback: 'Because an electron’s mass is tiny (9.1 × 10⁻³¹ kg), even a gentle 1 V/m field beats gravity on it by ~10¹¹ times!',
        },
      ],
    },
  }),

  // P6.3 — Electric Potential, Voltage & Ohm's Law (Quiz correct: d)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-3',
    unitId: 'phys-m6',
    courseCode: 'P6.3',
    title: 'Electric Potential, Voltage & Ohm’s Law',
    subtitle: 'Understanding voltage as energy per Coulomb pushing already-present wire electrons through resistance.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'P6-OhmsLaw',
    prerequisiteIds: ['phys-c-6-2', 'phys-c-3-5'],
    prerequisites: ['Electric field E and mechanical power (Watts = J/s)'],
    centralQuestion: 'How do Voltage (Volts), Current (Amps), and Resistance (Ohms) work together to deliver electrical power?',
    interactionSummary: 'Adjust battery voltage V and resistances in the Circuit Lab to observe current I = V / R and power P = V · I.',
    observableOutcome: 'Distinguish voltage (J/C) from current (C/s), apply Ohm’s Law V = IR, and compute Joule heating power P = VI = I²R.',
    buildDiscover: {
      title: 'Voltage Pushes; Resistance Pushes Back',
      prompt: 'Tune battery voltage `V` in the {{term:electromagnetism|Circuit}} Lab. Copper wires are already full of mobile electrons—the battery acts like an energy pump (`1 Volt = 1 Joule per Coulomb`), driving current `I = V / R` around a closed loop!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'circuits-sp',
        initialVoltage: 12,
      },
      insightCallout: 'Multiplying Volts (J/C) × Amps (C/s) cancels Coulombs cleanly—leaving Joules per second (Watts of power)!',
    },
    whyItWorks: {
      title: 'Ohm’s Law & High-Voltage Grid Efficiency',
      prompt: 'Just as height `h` gives gravitational potential energy `mgh`, electric potential difference `ΔV` gives {{term:work-energy|potential energy}} `q·ΔV`. Collisions inside a resistor convert that electrical energy into thermal warmth at rate `P = I²R`!',
      equation: 'I = ΔV / R   [A = V/Ω]   |   P = ΔV · I = I² · R = ΔV² / R',
      equationCaption: 'Ohm’s Law and electrical power dissipation [Watts]',
      workedExample: {
        title: 'Why Transmission Towers Step Up Voltage 10×',
        problem: 'Compare cable heat waste (P_loss = I²R_wire) delivering 1,000 W through a 2 Ω power line at 100 V vs. 1,000 V.',
        steps: [
          {
            expression: 'At 100 V: I = 1000 / 100 = 10 A → P_loss = 10² × 2 = 200 W wasted',
            explanation: 'High current wastes 20% of the power heating the overhead cable.',
          },
          {
            expression: 'At 1,000 V: I = 1000 / 1000 = 1 A → P_loss = 1² × 2 = 2 W wasted!',
            explanation: 'Raising voltage 10× cuts current 10× and slashes I²R cable loss 100×!',
          },
        ],
        takeaway: 'That I²R law is why regional grids transmit electricity at hundreds of kilovolts before stepping down to 120 V at home.',
      },
      goDeeper: {
        title: 'Material Resistivity & Electron Drift Speed',
        body: 'A wire’s resistance grows with length L and shrinks with cross-sectional area A via R = ρL/A, where resistivity ρ separates copper (1.7 × 10⁻⁸ Ω·m) from glass (~10¹² Ω·m). Surprisingly, individual electrons drift at fractions of a millimeter per second—lights turn on instantly because the electric field propagates near c!',
        formula: 'R = ρ · L / A   |   I = n · A · v_drift · e',
        dimensionalOrEngineeringNote: 'Check units of V·I: (J/C)·(C/s) = J/s = Watt—confirming electrical power matches mechanical power from Module 3.',
      },
    },
    yourTurn: {
      title: 'Size a Current-Limiting Resistor',
      prompt: 'An indicator circuit drops `ΔV = 6.0 V` across a protective resistor to hold current at `I = 0.020 A` (`20 mA`). What resistance `R` in **Ohms (`Ω`)** is required?',
      mathInput: {
        prompt: 'Enter resistance R in Ohms:',
        correctAnswer: 300,
        acceptedAnswers: ['300', '300.0'],
        tolerance: 0.5,
        unit: 'Ω',
        hint: 'Use R = ΔV / I = 6.0 V ÷ 0.020 A.',
        explanation: 'Exact! R = 6.0 V / 0.020 A = 300 Ω—a classic current-limiting resistor on electronics breadboards.',
        misconceptions: [
          {
            value: '0.12',
            feedback: 'You multiplied V × I (which gives 0.12 Watts of power!); divide 6.0 by 0.020 to get Ohms.',
          },
          {
            value: '30',
            feedback: 'Check the decimal place: 6.0 ÷ 0.20 = 30, so 6.0 ÷ 0.020 = 300 Ω.',
          },
        ],
      },
    },
    applyIt: {
      title: 'What Does a Dead Battery Run Out Of?',
      prompt: 'After hours powering a camping lantern, an alkaline battery goes "dead" and the bulb dims out.',
      quizPrompt: 'Physically, what ran out inside the battery?',
      options: [
        {
          id: 'a',
          label: 'All the electrons inside the copper wires were consumed and destroyed by the bulb',
          isCorrect: false,
          feedback: 'Charge is strictly conserved! Every single electron entering the bulb exits the other side back into the wire.',
        },
        {
          id: 'b',
          label: 'The resistor used up the protons flowing out of the positive terminal',
          isCorrect: false,
          feedback: 'Solid protons stay locked in the copper crystal lattice; only mobile conduction electrons circulate.',
        },
        {
          id: 'c',
          label: 'Resistance dropped to zero so voltage was no longer needed',
          isCorrect: false,
          feedback: 'Zero resistance would cause huge current; instead, the chemical reaction driving ΔV reached equilibrium.',
        },
        {
          id: 'd',
          label: 'Reactant chemical energy ran down, so the battery can no longer maintain potential difference ΔV to pump existing electrons',
          isCorrect: true,
          feedback: 'Spot on! Wires stay just as full of electrons as before, just like water pipes when a water pump turns off.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Kirchhoff’s Laws & Node Voltage',
        bridgeTitle: 'Dive Deeper Into Circuit Engineering',
        explanation: 'Electrical Engineering expands Ohm’s Law into multi-loop sensor dividers, op-amps, and AC filters.',
        targetLessonId: 'ee-c-1-1',
      },
    ],
  }),

  // P6.4 — Series vs. Parallel Circuits (Quiz correct: a)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-4',
    unitId: 'phys-m6',
    courseCode: 'P6.4',
    title: 'Series vs. Parallel Circuits & Household Breakers',
    subtitle: 'Why opening a second parallel branch lowers total resistance and draws MORE battery current.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P6-SeriesParallel',
    prerequisiteIds: ['phys-c-6-3'],
    prerequisites: ['Ohm’s Law (I = V/R) and electrical power (P = VI)'],
    centralQuestion: 'Why does plugging both a toaster and an electric kettle into one kitchen outlet trip the breaker?',
    interactionSummary: 'Toggle between Series and Parallel in the Circuit Lab and compare equivalent resistance R_eq and total source current.',
    observableOutcome: 'Compute R_eq for series (R₁ + R₂) and parallel (1/R_eq = 1/R₁ + 1/R₂) circuits and diagnose overload currents.',
    buildDiscover: {
      title: 'One Narrow Road vs. Two Open Lanes',
      prompt: 'Set `R₁ = 6 Ω`, `R₂ = 6 Ω`, and `V = 12 V` in the {{term:electromagnetism|Circuit}} Lab. Flip from **Series** (`R_eq = 12 Ω`, `1.0 A`) to **Parallel** (`R_eq = 3 Ω`, `4.0 A`)—opening a second branch **quadruples** total power!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'circuits-sp',
        initialVoltage: 12,
      },
      insightCallout: 'Adding a parallel resistor is like opening another checkout lane at a grocery store: overall bottleneck resistance DROPS!',
    },
    whyItWorks: {
      title: 'Charge & Energy Conservation in Loops',
      prompt: 'In **Series**, identical current flows through every element while voltages split (`ΔV = V₁ + V₂`). In **Parallel**, every appliance gets the full `120 V` wall voltage independently while branch currents add (`I_total = I₁ + I₂`) on the main feed wire!',
      equation: 'Series: R_eq = R₁ + R₂   |   Parallel: 1 / R_eq = 1 / R₁ + 1 / R₂',
      equationCaption: 'Equivalent resistance laws from Kirchhoff’s loop and junction conservation',
      workedExample: {
        title: 'Two Asymmetric Parallel Branches',
        problem: 'Connect R₁ = 6 Ω and R₂ = 12 Ω in parallel across a 12 V battery. Find R_eq and total battery current I_total.',
        steps: [
          {
            expression: '1 / R_eq = 1/6 + 1/12 = 3/12 = 1/4 → R_eq = 4.0 Ω',
            explanation: 'Notice R_eq (4 Ω) is smaller than even the smaller branch (6 Ω)!',
          },
          {
            expression: 'I_total = 12 V / 4.0 Ω = 3.0 A  (check: 2.0 A + 1.0 A = 3.0 A)',
            explanation: 'Branch currents sum cleanly at the battery junction.',
          },
        ],
        takeaway: 'Household outlets wire appliances in parallel so each gets 120 V—and breakers sit in series to cap total I_total!',
      },
      goDeeper: {
        title: 'Kirchhoff’s Rules & Internal Battery Sag',
        body: 'Gustav Kirchhoff formalized two exact conservation laws for any circuit network: ∑I_in = ∑I_out at any node (conservation of electric charge) and ∑ΔV = 0 around any closed loop (conservation of energy). Real batteries also have small internal series resistance r_int, so terminal voltage sags as V_term = ε − I·r_int under heavy parallel loads.',
        formula: '∑ I_in = ∑ I_out   |   V_terminal = ε − I · r_internal',
        dimensionalOrEngineeringNote: 'A 15 A household breaker sits in SERIES with the hot wire so opening that single switch cuts current to every parallel outlet on the line.',
      },
    },
    yourTurn: {
      title: 'Find Parallel Equivalent Resistance',
      prompt: 'Three identical `15 Ω` heating strips are wired in **parallel** across a car’s rear-window defroster. What is their combined **equivalent resistance `R_eq`** in **Ohms (`Ω`)**?',
      mathInput: {
        prompt: 'Enter parallel equivalent resistance R_eq in Ohms:',
        correctAnswer: 5,
        acceptedAnswers: ['5', '5.0'],
        tolerance: 0.05,
        unit: 'Ω',
        hint: '1/R_eq = 1/15 + 1/15 + 1/15 = 3/15 = 1/5, then invert to find R_eq!',
        explanation: 'Spot on! Three identical 15 Ω lanes in parallel carry 3× the current of one lane, cutting R_eq to 15 / 3 = 5 Ω.',
        misconceptions: [
          {
            value: '45',
            feedback: '45 Ω is the SERIES sum (15 + 15 + 15); in parallel, three identical branches divide R by 3!',
          },
          {
            value: '0.2',
            feedback: '0.2 Ω⁻¹ is 1/R_eq! Remember to take the reciprocal at the end: R_eq = 1 / 0.2 = 5 Ω.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Adding a Second Lamp in Parallel',
      prompt: 'Lamp A glows steadily across an ideal `12 V` power supply. You clip an identical Lamp B in **parallel** across the same `12 V` terminals.',
      quizPrompt: 'What happens to Lamp A’s brightness and the total current drawn from the 12 V supply?',
      options: [
        {
          id: 'a',
          label: 'Lamp A stays just as bright as before, while total supply current DOUBLES',
          isCorrect: true,
          feedback: 'Exact! Both parallel branches still see the full 12 V independently, so Lamp A keeps its current while the supply delivers 2× total current.',
        },
        {
          id: 'b',
          label: 'Lamp A dims to half brightness because the supply’s fixed current splits in half',
          isCorrect: false,
          feedback: 'Ideal voltage sources maintain constant VOLTAGE (12 V), not constant current—current rises whenever R_eq drops!',
        },
        {
          id: 'c',
          label: 'Lamp A burns twice as brightly because equivalent resistance dropped in half',
          isCorrect: false,
          feedback: 'Total current doubles because half goes to A and half goes to B—Lamp A itself still has 12 V across its own R.',
        },
        {
          id: 'd',
          label: 'Unscrewing Lamp B later will also extinguish Lamp A',
          isCorrect: false,
          feedback: 'Breaking one bulb kills a SERIES string; parallel branches stay completely independent.',
        },
      ],
    },
  }),

  // P6.5 — Magnetism & Lorentz Force (Quiz correct: b)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-5',
    unitId: 'phys-m6',
    courseCode: 'P6.5',
    title: 'Magnetism, Moving Charges & Electric Motors',
    subtitle: 'How electric currents create magnetic fields—and sideways magnetic forces spin every EV motor.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P6-Magnetism',
    prerequisiteIds: ['phys-c-6-3'],
    prerequisites: ['Electric current I and centripetal circular motion'],
    centralQuestion: 'Why does a steady magnetic field ignore a stationary charge yet bend a moving charge into a circle?',
    interactionSummary: 'Explore coil turns N and magnetic field B in the Magnetic Lab to connect currents, electromagnets, and sideways Lorentz forces.',
    observableOutcome: 'Calculate magnetic force F = qvB sin θ and F = ILB sin θ, and explain why steady magnetic forces steer without changing speed.',
    buildDiscover: {
      title: 'Moving Charges Make—and Feel—Magnetism',
      prompt: 'Inspect the coil and magnet in the {{term:electromagnetism|Magnetic}} Lab. In 1820 Hans Christian Ørsted noticed a wire current twitching a nearby compass: **moving charges** generate magnetic fields `B`, and `B` pushes sideways on moving charges!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'magnetic-induction',
      },
      insightCallout: 'Snap a bar magnet in half and you get TWO complete N–S magnets—because magnetism comes from aligned electron spins and current loops!',
    },
    whyItWorks: {
      title: 'Sideways Force Steers Particles & Spins Motors',
      prompt: 'Magnetic force `F = qvB sin θ` acts **only when `v ≠ 0`** and points strictly **perpendicular** (`90°`) to both {{term:velocity|velocity}} and `B`! Because perpendicular force never pushes forward or backward, a steady magnetic field bends particles into {{term:centripetal-acceleration|circles}} without changing their kinetic energy—while pushing opposite sides of a current loop to create motor {{term:torque|torque}}!',
      equation: 'F_mag = |q| · v · B · sin(θ)   |   F_wire = I · L · B · sin(θ)',
      equationCaption: 'Magnetic Lorentz force [N] on a moving charge or current-carrying wire in Tesla [T]',
      workedExample: {
        title: 'Force on an EV Motor Winding Wire',
        problem: 'A straight L = 0.20 m copper bar inside an electric car motor carries I = 50 A perpendicular (90°) to a B = 0.80 T magnet. Find F_wire.',
        steps: [
          {
            expression: 'sin(90°) = 1.0 (wire is perpendicular to magnetic field lines)',
            explanation: 'Perpendicular orientation maximizes sideways push.',
          },
          {
            expression: 'F_wire = 50 A × 0.20 m × 0.80 T × 1.0 = 8.0 N',
            explanation: 'Multiply by hundreds of coil turns around a rotor and you get tire-spinning motor torque!',
          },
        ],
        takeaway: 'Electric motors, audio loudspeakers, and Earth’s aurora shield all run on perpendicular Lorentz forces.',
      },
      goDeeper: {
        title: 'Cyclotron Orbits & Ampère’s Law',
        body: 'Setting perpendicular magnetic force qvB equal to centripetal m·v²/r yields cyclotron radius r = mv/(|q|B)—how CERN’s Large Hadron Collider steers protons around a 27 km ring and mass spectrometers weigh isotopes! Meanwhile, Ampère’s Law (B_solenoid = μ₀nI) sets electromagnet strength from turns-per-meter n and current I.',
        formula: 'r_orbit = (m · v) / (|q| · B)   |   B_solenoid = μ₀ · (N / L) · I',
        dimensionalOrEngineeringNote: '1 Tesla = 1 N / (A·m) = 1 kg / (C·s); Earth’s field is ~50 μT, while hospital MRI superconducting coils reach 1.5–3.0 T.',
      },
    },
    yourTurn: {
      title: 'Magnetic Push on a Speaker Voice Coil',
      prompt: 'A `L = 2.5 m` coil of wire wound inside a loudspeaker sits perpendicular (`θ = 90°`) to a `B = 0.40 T` permanent magnet and carries `I = 3.0 A` of audio current. What magnetic force in **Newtons (`N`)** pushes the speaker cone?',
      mathInput: {
        prompt: 'Enter magnetic force F_wire in Newtons:',
        correctAnswer: 3,
        acceptedAnswers: ['3', '3.0'],
        tolerance: 0.05,
        unit: 'N',
        hint: 'Use F_wire = I · L · B = 3.0 A × 2.5 m × 0.40 T.',
        explanation: 'Exact! F = 3.0 × 2.5 × 0.40 = 3.0 N—vibrating the speaker cone back and forth with the music waveform!',
        misconceptions: [
          {
            value: '0',
            feedback: 'sin(90°) = 1 (maximum force!), not 0—force only drops to 0 when current flows parallel (0°) to B.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Two Cases Where Magnetic Force Vanishes',
      prompt: 'A physicist fires protons (`+e`) inside a uniform magnetic field `B` pointing due **North**.',
      quizPrompt: 'In which situation does the magnetic field exert ZERO magnetic force on the proton?',
      options: [
        {
          id: 'a',
          label: 'When the proton flies due East (perpendicular to North B)',
          isCorrect: false,
          feedback: 'Moving East is 90° to North, giving sin(90°) = 1 and maximum sideways magnetic force!',
        },
        {
          id: 'b',
          label: 'Either when the proton sits at rest (v = 0) OR when it flies straight North/South parallel to B (θ = 0° or 180°)',
          isCorrect: true,
          feedback: 'Spot on! F = qvB sin θ equals zero whenever speed v = 0 OR when velocity aligns parallel/antiparallel to B (sin 0° = 0)!',
        },
        {
          id: 'c',
          label: 'Whenever the particle is negatively charged instead of positively charged',
          isCorrect: false,
          feedback: 'Negative electrons feel the exact same force magnitude |q|vB sin θ—simply pushed in the opposite perpendicular direction.',
        },
        {
          id: 'd',
          label: 'When the proton flies straight upward at 90° to horizontal North B',
          isCorrect: false,
          feedback: 'Upward motion is also 90° perpendicular to North B, so the proton feels full sideways deflection.',
        },
      ],
    },
  }),

  // P6.6 — Electromagnetic Induction (Quiz correct: c)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-6',
    unitId: 'phys-m6',
    courseCode: 'P6.6',
    title: 'Electromagnetic Induction: Generators & Faraday’s Law',
    subtitle: 'Why a stationary magnet inside a coil makes 0 Volts—yet spinning it lights an entire city.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P6-Induction',
    prerequisiteIds: ['phys-c-6-5'],
    prerequisites: ['Magnetic fields B and conservation of energy'],
    centralQuestion: 'How do wind turbines, hydro dams, and wireless phone chargers generate voltage without batteries?',
    interactionSummary: 'Set magnet speed to 0 vs. fast motion and vary turns N in the Induction Lab to verify ε = −N ΔΦ/Δt.',
    observableOutcome: 'Calculate induced EMF from changing magnetic flux (|ε| = N|ΔΦ/Δt|) and use Lenz’s Law to connect generator drag to energy conservation.',
    buildDiscover: {
      title: 'Only CHANGING Magnetic Flux Makes Voltage',
      prompt: 'In the {{term:electromagnetism|Induction}} Lab, set **Magnet Speed = `0`**—even a strong magnet inside `100` coil turns induces **`0.0 V`**! Now raise speed and turns `N` to watch Faraday’s induced voltage jump to life!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'magnetic-induction',
      },
      insightCallout: 'Motors and generators are mirror twins: feed current in to get spin (motor), or spin the coil to get voltage out (generator)!',
    },
    whyItWorks: {
      title: 'Faraday’s Law & Lenz’s Pushback',
      prompt: 'Magnetic flux `Φ_B = B·A·cos θ` counts field lines threading a loop. Changing `B`, loop area `A`, or tilt `θ` over time induces voltage `ε`. That minus sign (**Lenz’s Law**) guarantees the induced current’s own magnetic field **opposes** the motion—requiring mechanical {{term:work-energy|work}} to generate electricity!',
      equation: 'ε = −N · (ΔΦ_B / Δt)   |   Φ_B = B · A · cos(θ)   [Wb = T·m²]',
      equationCaption: 'Faraday–Lenz Law of Electromagnetic Induction [Volts]',
      workedExample: {
        title: 'Spinning Generator Coil Pulse',
        problem: 'A 200-turn generator coil sees magnetic flux rise from 0.01 Wb to 0.05 Wb in Δt = 0.04 s. Find average induced voltage |ε|.',
        steps: [
          {
            expression: 'ΔΦ_B / Δt = (0.05 − 0.01) Wb / 0.04 s = 1.0 Wb/s',
            explanation: 'Compute the rate of flux change per single loop (1 Wb/s = 1 Volt).',
          },
          {
            expression: '|ε| = 200 × 1.0 V = 200 V',
            explanation: '200 series turns multiply the induced EMF two hundred times!',
          },
        ],
        takeaway: 'Grid transformers, EV regenerative brakes, induction cooktops, and wireless chargers all run on ΔΦ_B / Δt.',
      },
      goDeeper: {
        title: 'Maxwell’s Synthesis: Self-Sustaining Light Waves',
        body: 'Faraday showed a changing magnetic field creates a curling electric field (∮ E·dl = −dΦ_B/dt). Maxwell added the missing symmetry: a changing electric field also creates a magnetic field! Once launched, E and B regenerate each other leapfrog-style across empty space at c = 1/√(μ₀ε₀) = 2.998 × 10⁸ m/s.',
        formula: 'c = 1 / √(μ₀ · ε₀) ≈ 3.00 × 10⁸ m/s',
        dimensionalOrEngineeringNote: 'Grid transformers step AC voltage as V₂/V₁ = N₂/N₁ because alternating current continuously varies Φ_B; steady DC induces 0 V across a transformer!',
      },
    },
    yourTurn: {
      title: 'Calculate Induced Coil Voltage',
      prompt: 'A wireless charger’s `N = 50` turn receiver coil experiences a magnetic flux change of `ΔΦ_B = 0.008 Wb` in `Δt = 0.02 s`. What is the magnitude of the induced voltage `|ε|` in **Volts (`V`)**?',
      mathInput: {
        prompt: 'Enter induced voltage magnitude |ε| in Volts:',
        correctAnswer: 20,
        acceptedAnswers: ['20', '20.0'],
        tolerance: 0.1,
        unit: 'V',
        hint: 'Compute ΔΦ_B / Δt = 0.008 / 0.02 = 0.4 V per turn, then multiply by N = 50 turns.',
        explanation: 'Exact! |ε| = 50 × (0.008 Wb / 0.02 s) = 50 × 0.4 V = 20 V.',
        misconceptions: [
          {
            value: '0.4',
            feedback: '0.4 V is the voltage induced in a SINGLE loop; multiply by N = 50 turns to get 20 V!',
          },
          {
            value: '0.008',
            feedback: 'Divide flux change 0.008 Wb by time 0.02 s and multiply by 50 turns.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Cranking a Hand Generator Gets Harder Under Load',
      prompt: 'You spin a classroom hand-crank generator easily while its wires are disconnected (open circuit). The moment your partner clips a bright headlight bulb across the wires, the crank suddenly feels **much harder to turn**!',
      quizPrompt: 'Why does lighting the bulb immediately make the generator crank physically harder to spin?',
      options: [
        {
          id: 'a',
          label: 'Electricity flowing in the bulb makes the plastic handle sticky with static charge',
          isCorrect: false,
          feedback: 'Low-voltage current loops stay inside the copper circuit rather than building static charge on the insulated handle.',
        },
        {
          id: 'b',
          label: 'Spinning coils lose their mass when disconnected and gain mass when connected',
          isCorrect: false,
          feedback: 'The copper rotor’s mass never changes between open and closed circuit.',
        },
        {
          id: 'c',
          label: 'Closing the circuit lets induced current flow, and Lenz’s Law creates an opposing magnetic torque so your muscle work pays for the bulb’s light',
          isCorrect: true,
          feedback: 'Spot on! Open circuit = Voltage with I = 0 (no magnetic pushback); closed circuit = current flows and opposes spin, conserving energy!',
        },
        {
          id: 'd',
          label: 'A stationary magnet inside the coil locks the gears in place permanently',
          isCorrect: false,
          feedback: 'Lenz pushback is proportional to spin speed—stop cranking and the opposing magnetic force immediately drops to zero.',
        },
      ],
    },
  }),

  // P6.7 — Quantum Energy Levels, Starlight Spectra & Nuclear Energy (Quiz correct: d)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-7',
    unitId: 'phys-m6',
    courseCode: 'P6.7',
    title: 'Quantum Spectra, Starlight Barcodes & E = mc²',
    subtitle: 'How quantized electron rungs decode distant star chemistry—and nuclear fusion powers starlight.',
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'P6-AtomicSpectra',
    prerequisiteIds: ['phys-c-5-8', 'phys-c-6-2'],
    prerequisites: ['Photon energy (E = hf = hc/λ) and electrostatic attraction'],
    centralQuestion: 'How do dark lines in starlight reveal a star’s exact chemical elements across light-years—and what powers the star’s core?',
    interactionSummary: 'Toggle Hydrogen, Helium, Sodium, and Iron spectral barcodes in the Spectroscopy Lab until every absorption line in the mystery star matches.',
    observableOutcome: 'Connect discrete spectral lines to quantized electron jumps (ΔE = hc/λ), identify stellar elements, and relate core fusion to E = Δmc².',
    buildDiscover: {
      title: 'Match the Cosmic Barcode of a Mystery Star',
      prompt: 'Open the **Starlight Spectroscopy Lab**. Toggle **H**, **He**, **Na**, and **Fe** overlays against the mystery star’s dark {{term:quantum-spectra|absorption lines}}. Every element absorbs and emits a unique wavelength fingerprint!',
      widget: {
        type: 'physics-em-atoms',
        mode: 'star-spectra',
        mysteryStar: 'vega-h',
        promptHint: 'Line up the dark vertical absorption lines with each element’s exact reference wavelengths (nm).',
      },
      insightCallout: 'Helium was discovered in sunlight spectra in 1868—27 years before anyone isolated helium gas on Earth!',
    },
    whyItWorks: {
      title: 'Quantized Electron Rungs & Stellar Fusion',
      prompt: 'Electrons bound inside atoms behave as standing matter waves—permitted **only** on discrete energy rungs `E_n` (never in between!). Jumping down emits a photon `ΔE = hc / λ`; cool outer star gas absorbs those exact wavelengths from the hot core’s glow, while nuclear fusion deep inside converts tiny mass loss `Δm` into starlight via `E = Δmc²`!',
      equation: 'ΔE = E_high − E_low = h · f = (1240 eV·nm) / λ   |   E_rest = m · c²',
      equationCaption: 'Quantized atomic photon transitions and Einstein mass–energy equivalence',
      workedExample: {
        title: 'Hydrogen’s Famous Red Balmer Line',
        problem: 'A hydrogen electron drops from rung E₃ = −1.51 eV down to E₂ = −3.40 eV. Find ΔE and emitted wavelength λ.',
        steps: [
          {
            expression: 'ΔE = (−1.51 eV) − (−3.40 eV) = 1.89 eV',
            explanation: 'Energy gap between quantized rungs n = 3 and n = 2.',
          },
          {
            expression: 'λ = 1240 eV·nm / 1.89 eV ≈ 656 nm (glowing H-alpha red!)',
            explanation: 'That exact 656 nm crimson glow paints star-forming nebulae across our galaxy.',
          },
        ],
        takeaway: 'Spectroscopy reads composition (line positions), velocity (Doppler shift), and stellar fuel from a single beam of light!',
      },
      goDeeper: {
        title: 'Bohr’s Hydrogen Formula, de Broglie Waves & Fusion',
        body: 'Louis de Broglie realized an electron’s matter wavelength λ = h/p fits whole standing waves around a nucleus only at energies E_n = −13.6 eV / n²! Meanwhile, in the Sun’s 15-million-K core, fusing four protons into one helium-4 nucleus sheds 0.7% of their mass—releasing ΔE = Δm·c² so 4 million tons of mass become sunlight every second.',
        formula: 'E_n = −13.6 eV / n²   |   λ_deBroglie = h / (m · v)',
        dimensionalOrEngineeringNote: 'Check mc² units: kg · (m/s)² = kg·m²/s² = Joules—matching ½mv² kinetic energy dimensions identically!',
      },
    },
    yourTurn: {
      title: 'Photon Wavelength From an Atomic Jump',
      prompt: 'Using the handy quantum shortcut `λ = 1240 eV·nm / ΔE`, find the emitted photon wavelength in **nanometers (`nm`)** when an excited atom drops across an energy gap of `ΔE = 2.48 eV`.',
      mathInput: {
        prompt: 'Enter emitted wavelength λ in nm:',
        correctAnswer: 500,
        acceptedAnswers: ['500', '500.0'],
        tolerance: 1,
        unit: 'nm',
        hint: 'Divide 1240 eV·nm by ΔE = 2.48 eV.',
        explanation: 'Spot on! λ = 1240 / 2.48 = 500 nm—a bright cyan-green spectral emission line right in the middle of visible light!',
        misconceptions: [
          {
            value: '3075',
            feedback: 'Divide 1240 by 2.48 rather than multiplying—larger energy jumps produce SHORTER wavelengths!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Compare Two Atomic Rung Jumps',
      prompt: 'Inside a glowing hydrogen gas tube, Transition X emits a **red** photon (`656 nm`), while Transition Y emits a **violet** photon (`410 nm`).',
      quizPrompt: 'Why does hydrogen emit discrete lines instead of a continuous smear, and which transition dropped across a LARGER energy gap ΔE?',
      options: [
        {
          id: 'a',
          label: 'Continuous orbits smear into lines via air refraction; 656 nm red had the larger energy jump because 656 > 410',
          isCorrect: false,
          feedback: 'Even in vacuum space telescopes, atomic spectra are sharp lines, and larger λ in the denominator of hc/λ means SMALLER ΔE!',
        },
        {
          id: 'b',
          label: 'Electrons spiral smoothly inward; both transitions released identical energy because both are hydrogen',
          isCorrect: false,
          feedback: 'Smooth classical spiraling would emit a continuous rainbow smear and collapse every atom in nanoseconds!',
        },
        {
          id: 'c',
          label: 'Only nuclei emit visible light; red 656 nm comes from nuclear fission',
          isCorrect: false,
          feedback: 'Nuclear jumps emit high-energy MeV gamma rays; visible 400–700 nm lines come from outer eV electron transitions.',
        },
        {
          id: 'd',
          label: 'Bound electrons occupy quantized standing-wave energy levels, and the 410 nm violet jump released a LARGER energy gap ΔE = hc/λ',
          isCorrect: true,
          feedback: 'Exact! Quantized rungs enforce discrete lines, and shorter wavelength (410 nm < 656 nm) corresponds to a bigger downward energy jump!',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Lise Meitner & Nuclear Fission',
        bridgeTitle: 'Next: Kungälv, December 1938 — How a Snowy Walk Solved the Splitting of Uranium!',
        explanation: 'Step inside the nucleus with Lise Meitner and Otto Frisch to see Coulomb repulsion overpower nuclear surface tension and unleash E = Δmc².',
        targetLessonId: 'phys-c-6-7b',
      },
    ],
  }),

  // P6.7B — Historical Dilemma: Lise Meitner & Nuclear Fission (1938)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-7b',
    unitId: 'phys-m6',
    courseCode: 'P6.7B',
    title: 'Lise Meitner & Nuclear Fission: Liquid Drops & E = Δmc² (1938)',
    subtitle: 'December 1938: Exiled from Nazi Germany in snowy Sweden, Lise Meitner receives a baffled letter from Berlin—how could a gentle neutron turn Uranium into Barium?',
    durationMinutes: 8,
    difficulty: 'Honors',
    standardsTag: 'Historical Nuclear Physics · Liquid-Drop Fission & Mass-Energy Equivalence',
    prerequisiteIds: ['phys-c-6-1', 'phys-c-6-7'],
    prerequisites: ['Coulomb electrostatic repulsion (P6.1)', 'Atomic & nuclear structure (P6.7)'],
    centralQuestion: 'Why does nudging a Uranium-235 nucleus with one slow neutron split it into two violently recoiling lighter elements—and where does the 200 MeV of energy come from if zero protons or neutrons vanish?',
    interactionSummary: 'Commit to a prediction on Otto Hahn’s baffling 1938 Barium clue, then stretch Uranium-235, Uranium-238, and Iron-56 in the Liquid-Drop Fission Barrier Lab to track Δm · c².',
    observableOutcome: 'Explain nuclear fission via competing short-range strong surface tension and long-range proton Coulomb repulsion, and compute released kinetic energy E = Δm · c² (1 u = 931.5 MeV) from mass defect.',
    buildDiscover: {
      title: 'Kungälv Snowy Walk (Dec 1938) — Predict the Barium Mystery First!',
      prompt:
        'Five months after fleeing Nazi Berlin, physicist **Lise Meitner** sat on a snowy tree trunk in Kungälv, Sweden with her nephew **Otto Frisch**, reading a baffled letter from Berlin chemist **Otto Hahn**: bombarding **Uranium (`Z = 92` protons)** with slow neutrons kept producing **Barium (`Z = 56` protons)**! Theorists insisted nuclei were too stiff to crack. Lock in your prediction, then stretch the **Liquid-Drop Nucleus**!',
      widget: {
        type: 'physics-historical-lab',
        mode: 'meitner-fission',
        initialDeformation: 0.78,
      },
      insightCallout:
        'Compare ²³⁵U + Slow n, ²³⁸U + Slow n, and our ⁵⁶Fe Control (26 protons): Iron-56 sits at peak nuclear stability (42 MeV hill), whereas bloated 92-proton ²³⁵U has just a 5.7 MeV peak—once past α = 0.45, proton repulsion rolls potential energy downhill to thin the neck before it snaps (scission) at α = 0.68!',
    },
    whyItWorks: {
      title: 'Why Energy Drops Before the Split: Barrier Peak vs. Scission + E = Δmc²',
      prompt:
        'In Niels Bohr’s **liquid-drop model**, **`Z`** counts positive **protons** and **`A`** counts total **nucleons** (protons + neutrons). Short-range **strong attraction** acts like surface tension pulling the drop spherical, while long-range **Coulomb repulsion (`P6.1`)** among **`Z = 92` protons** pushes outward. Watch the 3 stages of **fission** (the whole splitting process): **(1) Uphill (`α: 0 → 0.45`)**—stretching increases surface area up to the **`5.7 MeV` barrier peak**; **(2) Downhill Neck-Thinning (`α: 0.45 → 0.68`)**—past that peak, electric repulsion between the two proton-rich lobes *already overpowers* the weakening waist, so potential energy drops downhill *before* splitting while pulling the neck thinner; **(3) Scission (`α = 0.68`)**—the exact instant the neck snaps into `¹⁴¹Ba (56p)` + `⁹²Kr (36p)` + `3n`, converting **`Δm ≈ 0.215 u`** of missing rest mass into kinetic energy:',
      equation: 'E_fission  =  Δm · c²  =  (m_before − m_after) × (931.5 MeV / u)   ≈   0.215 u × 931.5  ≈  200 MeV',
      equationCaption: '1 atomic mass unit (u) = 1.6605 × 10⁻²⁷ kg ↔ 931.5 MeV via E = mc². 200 MeV per atom is ~50,000,000× a burning carbon chemical bond (~4 eV)!',
      workedExample: {
        title: 'Meitner’s Snowy-Walk Calculation: Checking Coulomb Push Against E = Δmc²',
        problem:
          'In one thermal fission event, ²³⁵U (235.0439 u) absorbs 1 neutron (1.0087 u) and splits into ¹⁴¹Ba + ⁹²Kr + 3 neutrons with combined rest mass 235.8379 u. Find (a) total nucleons before vs. after, (b) missing mass Δm in atomic mass units (u), and (c) released energy E in MeV (use 1 u · c² = 931.5 MeV).',
        steps: [
          {
            expression: '(a) Nucleon count:  Before = 235 + 1 = 236   |   After = 141 + 92 + 3 = 236  (Zero nucleons destroyed!)',
            explanation: 'Protons (92 = 56 + 36) and total nucleons (236) are 100% conserved—nothing disappears as particles!',
          },
          {
            expression: '(b) Δm = (235.0439 + 1.0087) − 235.8379 = 236.0526 − 235.8379 = 0.2147 u',
            explanation: 'Medium-sized nuclei (Ba, Kr) sit deeper in the nuclear binding well, so their bound assembly has 0.09% less rest mass.',
          },
          {
            expression: '(c) E = 0.2147 u × 931.5 MeV/u ≈ 200.0 MeV',
            explanation: 'Meitner also computed Coulomb electrostatic repulsion k(56e)(36e)/r_touch ≈ 200 MeV—both independent laws agreed to the number!',
          },
        ],
        takeaway: 'In Einstein’s E = mc², mass is not "stuff that counts protons"—rest mass includes potential binding energy! Dropping into a more tightly bound nuclear state sheds rest mass Δm as kinetic energy.',
      },
      goDeeper: {
        title: 'Why Frisch Named It "Fission" From Biology—and Element 109 Meitnerium',
        formula: 'Chain Reaction Multiplier:   1 slow neutron in  →  2.4 neutrons out  (Moderated to sustain k_eff = 1.000 in power reactors)',
        body: 'Returning to Copenhagen in January 1939, Otto Frisch asked American biologist William Arnold what biologists call a single living cell pinching and dividing in two—"binary fission," Arnold replied, coining "nuclear fission" in Meitner and Frisch’s landmark February 11, 1939 Nature paper! Because Nazi racial laws had forced Meitner’s name off Hahn’s December 1938 chemistry paper and wartime isolation clouded Stockholm deliberations, the 1944 Nobel Prize in Chemistry went solely to Hahn. Meitner later refused an invitation to work on the Manhattan Project atomic bomb at Los Alamos ("I will have nothing to do with a bomb!"), and in 1997 physicists permanently honored her on the periodic table with **Element 109: Meitnerium (Mt)**.',
        dimensionalOrEngineeringNote:
          'Why can’t natural Uranium ore (99.3% ²³⁸U, 0.7% ²³⁵U) explode on its own? As you saw in the lab’s ²³⁸U tab, slow neutrons give ²³⁸U only 4.8 MeV of excitation—below its 6.2 MeV fission barrier!',
      },
    },
    yourTurn: {
      title: 'Compute Nuclear Fission Energy From Mass Defect',
      prompt:
        'In a particular Uranium-235 fission pathway (producing Xenon-140, Strontium-94, and 2 neutrons), the total rest mass of the outgoing fragments and neutrons is **`Δm = 0.200 u`** *less* than the incoming `²³⁵U + neutron`. Using **`1 u · c² = 931.5 MeV`**, how much **energy (`E`)** in **MeV** is released (round to the nearest whole MeV)?',
      mathInput: {
        prompt: 'Enter released fission energy E in MeV (nearest whole number):',
        correctAnswer: 186,
        acceptedAnswers: ['186', '186.3'],
        tolerance: 0.5,
        unit: 'MeV',
        hint: 'Multiply Δm × 931.5 MeV/u = 0.200 × 931.5.',
        explanation: 'Exact! E = 0.200 u × 931.5 MeV/u = 186.3 MeV (186 MeV)—carried away primarily as kinetic energy of the two mutually repelling daughter nuclei!',
        misconceptions: [
          {
            value: '931.5',
            feedback: '931.5 MeV is the energy of a full 1.000 u mass defect; multiply by Δm = 0.200 u (one-fifth of 931.5 ≈ 186.3 MeV)!',
          },
          {
            value: '4658',
            feedback: 'You divided 931.5 by 0.200 instead of multiplying! Use E = Δm × 931.5 = 0.200 × 931.5 = 186.3 MeV.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Splitting Iron-56 Cannot Power a Nuclear Reactor',
      prompt: 'Iron-56 (`Z = 26, A = 56`) sits near the very peak of nuclear binding stability (`~8.8 MeV` binding energy per nucleon, tighter than both light Hydrogen-2 and heavy Uranium-235).',
      quizPrompt: 'What happens if an engineer tries to generate clean electricity by splitting Iron-56 nuclei into smaller halves?',
      options: [
        {
          id: 'a',
          label: 'Splitting ⁵⁶Fe ABSORBS net energy instead of releasing it: with only 26 protons, nuclear surface tension dominates Coulomb repulsion, and two lighter halves weigh MORE than ⁵⁶Fe (Δm < 0)!',
          isCorrect: true,
          feedback: 'Nuclear physics mastery! Energy is released only when moving TOWARD the Iron-56 stability peak—fusing light nuclei below Iron (stars, P6.7) or fissioning bloated heavy nuclei like Uranium-235 above Iron!',
        },
        {
          id: 'b',
          label: 'Splitting ⁵⁶Fe releases ~50 MeV per atom—about one-quarter of Uranium-235 because 56 is roughly one-quarter of 235',
          isCorrect: false,
          feedback: 'Fragments lighter than ⁵⁶Fe are LESS tightly bound per nucleon, so their combined rest mass exceeds ⁵⁶Fe—you have to PAY energy to split iron!',
        },
        {
          id: 'c',
          label: 'Splitting ⁵⁶Fe destroys 2 protons so electric charge is no longer conserved',
          isCorrect: false,
          feedback: 'Electric charge Z and total nucleon number A are strictly conserved in every strong nuclear reaction.',
        },
        {
          id: 'd',
          label: 'Iron-56 cannot absorb or scatter neutrons because iron is magnetic',
          isCorrect: false,
          feedback: 'Atomic ferromagnetism comes from outer 3d electrons and has zero ability to block uncharged neutrons from reaching the nucleus.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Supernovae & Heavy Element Forging',
        bridgeTitle: 'Where Did Earth’s Uranium-235 Come From Before 1938?',
        explanation: 'Because fusion inside stars stops releasing energy at Iron-56, every Uranium atom Meitner studied was forged in neutron-star mergers billions of years before Earth formed!',
        targetLessonId: 'bighistory-stars',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Hahn–Meitner Dec 1938 Correspondence (Churchill Archives, Cambridge) & Meitner–Frisch Nature Letter (Feb 11, 1939)',
      whatItEstablishes:
        'Preserved letters between Berlin and Stockholm show Hahn & Strassmann proved chemically on Dec 19, 1938 that neutron-bombarded uranium yielded barium isotopes while asking Meitner if she could find any physical explanation; Meitner & Frisch derived the liquid-drop Coulomb scission mechanism and ~200 MeV mass-defect release over Christmas week in Kungälv, and Frisch measured the massive 200 MeV ionization pulses in Copenhagen on Jan 13, 1939.',
      datingMethod: 'Dated Berlin–Stockholm letters (Dec 19–28, 1938), Naturwissenschaften (Jan 6, 1939), and Nature 143, 239–240 (Feb 11, 1939).',
      whatRemainsUncertain:
        'Historians accessed unsealed 1944–1946 Nobel Archive reports in the 1990s confirming wartime interdisciplinary blind spots between the Chemistry and Physics Nobel committees prevented proper joint recognition of Meitner’s decisive theoretical synthesis.',
      sources: [
        {
          citation: 'Meitner, L. & Frisch, O. R. (1939), Disintegration of Uranium by Neutrons: a New Type of Nuclear Reaction',
          institutionOrJournal: 'Nature 143, 239–240 (11 February 1939)',
          url: 'https://doi.org/10.1038/143239a0',
        },
        {
          citation: 'Sime, R. L. (1996), Lise Meitner: A Life in Physics (based on the Meitner Papers, Churchill College Archives, Cambridge)',
          institutionOrJournal: 'University of California Press',
          url: 'https://www.ucpress.edu/books/lise-meitner/paper',
        },
      ],
    },
  }),

  // P6.8 — COURSE CAPSTONE: Floating Odyssey Field Station (Quiz correct: a)
  buildPhysicsCourseLesson({
    id: 'phys-c-6-8',
    unitId: 'phys-m6',
    courseCode: 'P6.8',
    badgeLabel: 'Course Capstone',
    title: 'Capstone: Engineer a Floating Odyssey Field Station',
    subtitle: 'Predict hull draft before launch, guarantee 0.25 m wave clearance, and prove the Equal-Mass Dual-Hull law.',
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'P6-Capstone-FieldStation',
    prerequisiteIds: ['phys-c-4-3', 'phys-c-4-4', 'phys-c-6-4'],
    prerequisites: ['Archimedes’ buoyancy (F_b = ρgV_sub)', 'Density & hull footprint geometry', 'Sensor station power budgets'],
    centralQuestion: 'How do you size an autonomous marine research buoy so its electronics stay safely above waves—and why do narrow and wide hulls of equal mass displace identical water volume?',
    interactionSummary: 'Tune hull width and payload (L = 2.0 m, H = 0.80 m, shell = 40 kg), lock in your predicted waterline before testing in fresh vs. salt water, and verify the Dual-Hull tab.',
    observableOutcome: 'Predict floating draft d = m / (ρ·L·W) within ±0.03 m, maintain ≥ 0.25 m freeboard, and prove equal-mass floating hulls displace identical water volume.',
    buildDiscover: {
      title: 'Predict Waterline First, Then Launch!',
      prompt: 'Your Odyssey Field Station (`L = 2.0 m`, wall `H = 0.80 m`, shell `40 kg`) needs **`≥ 0.25 m` freeboard** above {{term:hydrostatic-pressure|water}}. Use {{term:archimedes-principle|Archimedes’ Principle}} (`V_sub = m/ρ`) to set your **Predicted Waterline**, click **Test Hull**, then explore the **Dual-Hull** tab!',
      widget: {
        type: 'physics-buoyancy-capstone',
        initialTab: 'design-test',
        hullLengthM: 2.0,
        hullHeightM: 0.80,
        hullShellMassKg: 40,
        minFreeboardM: 0.25,
        initialWidthM: 1.0,
        initialPayloadKg: 760,
        promptHint: 'Total mass = 40 + payload; V_sub = m_total / ρ; draft d = V_sub / (2.0 × W); freeboard = 0.80 − d.',
      },
      insightCallout: 'Baseline check: 40 + 760 = 800 kg in freshwater (1000 kg/m³) → V_sub = 0.80 m³ → draft d = 0.40 m, leaving 0.40 m safe freeboard!',
    },
    whyItWorks: {
      title: 'Uniting Mechanics, Fluids & Field Electronics',
      prompt: 'Floating equilibrium (`ΣF_y = 0`) demands upward {{term:archimedes-principle|buoyant force}} match total {{term:net-force|weight}}: `ρ_water g V_sub = m_total g`. Notice `g` cancels—your buoy floats at the **exact same waterline** on Mars or Earth, while denser ocean saltwater (`1025 kg/m³`) lifts it higher!',
      equation: 'V_sub = (m_shell + m_payload) / ρ_water   |   d = V_sub / (L · W)   |   Freeboard = H − d ≥ 0.25 m',
      equationCaption: 'Complete naval buoyancy, draft, and deck-clearance equations',
      workedExample: {
        title: 'Equal-Mass Narrow vs. Wide Hulls (800 kg Total)',
        problem: 'Compare Hull A (W = 0.80 m) and Hull B (W = 1.60 m), both L = 2.0 m and m_total = 800 kg in freshwater (1000 kg/m³).',
        steps: [
          {
            expression: 'V_sub = 800 kg / 1000 kg/m³ = 0.80 m³ for BOTH hulls!',
            explanation: 'Equal floating mass requires identical displaced water volume.',
          },
          {
            expression: 'd_A = 0.80 / (2.0 × 0.80) = 0.50 m;  d_B = 0.80 / (2.0 × 1.60) = 0.25 m',
            explanation: 'Doubling hull width halves draft depth while displacing the exact same 0.80 m³!',
          },
        ],
        takeaway: 'Deeper draft does NOT mean more displaced water—always multiply draft by footprint area L × W!',
      },
      goDeeper: {
        title: 'Metacentric Roll Stability & Plimsoll Load Lines',
        body: 'Floating high enough is only half of naval engineering—a tall narrow buoy can still capsize in ocean swells! Wide hulls raise the "metacenter" above the center of gravity so any wave tilt creates a restoring torque τ that rights the deck automatically, while painted Plimsoll hull lines mark safe drafts from tropical rivers to winter North Atlantic seas.',
        formula: 'GM = BM − BG > 0   (BM = I_waterplane / V_sub)',
        dimensionalOrEngineeringNote: 'Check draft units: kg / [(kg/m³)·m·m] = kg / (kg/m) = meters—dimensional checks from Lesson P1.1 still guard our final capstone!',
      },
    },
    yourTurn: {
      title: 'Maximum Safe Battery & Sensor Payload',
      prompt: 'Your hull (`L = 2.0 m`, `W = 1.0 m`, height `H = 0.80 m`, empty shell `40 kg`) must keep at least `0.25 m` of freeboard (`d_max = 0.55 m`) in freshwater (`ρ = 1000 kg/m³`). What is the **maximum safe instrument payload mass** in **kilograms (`kg`)**?',
      mathInput: {
        prompt: 'Enter maximum safe payload mass in kg:',
        correctAnswer: 1060,
        acceptedAnswers: ['1060', '1060.0'],
        tolerance: 1,
        unit: 'kg',
        hint: 'Max V_sub = 2.0 × 1.0 × 0.55 = 1.10 m³ → 1100 kg total mass; don’t forget to subtract the 40 kg hull shell!',
        explanation: 'Capstone calculation nailed! Max total mass = 1000 × (2.0 × 1.0 × 0.55) = 1100 kg; subtracting the 40 kg shell leaves 1060 kg of solar batteries and ocean sensors!',
        misconceptions: [
          {
            value: '1100',
            feedback: 'So close! 1100 kg is the TOTAL floating mass—subtract the 40 kg hull shell to get 1060 kg payload.',
          },
          {
            value: '1560',
            feedback: '1560 kg + 40 kg = 1600 kg puts draft at 0.80 m with ZERO freeboard—waves would wash right over the electronics!',
          },
        ],
      },
    },
    applyIt: {
      title: 'The Equal-Mass Dual-Hull Verdict',
      prompt: 'Two floating research buoys—narrow **Hull A** (`W = 0.80 m`) and wide **Hull B** (`W = 1.60 m`)—have the **exact same total mass** and float calmly side by side in the same freshwater lake.',
      quizPrompt: 'Which statement comparing Hull A and Hull B is strictly TRUE?',
      options: [
        {
          id: 'a',
          label: 'Narrow Hull A floats deeper than wide Hull B, yet BOTH displace the exact same volume and weight of water',
          isCorrect: true,
          feedback: 'Physics course mastered! Equal floating mass requires equal buoyant force (m·g) and equal displaced volume (V_sub = m/ρ), spread deeper on a narrower footprint!',
        },
        {
          id: 'b',
          label: 'Narrow Hull A displaces twice as much water because its draft d is twice as deep',
          isCorrect: false,
          feedback: 'Hull A’s draft is twice as deep, yet its width is half as wide—so L × W × d gives the exact same displaced volume!',
        },
        {
          id: 'c',
          label: 'Wide Hull B experiences a larger upward buoyant force because water pressure pushes across twice the bottom area',
          isCorrect: false,
          feedback: 'Hull B has twice the bottom area at HALF the depth (half the gauge pressure ρgd), so upward force P × Area equals the exact same weight m·g!',
        },
        {
          id: 'd',
          label: 'Moving both buoys from freshwater into denser ocean saltwater makes both sink deeper',
          isCorrect: false,
          feedback: 'Higher ρ_water requires LESS submerged volume V_sub = m/ρ to support the same weight, so both hulls ride higher in saltwater!',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Solar Instrumentation & Sensor Conditioning',
        bridgeTitle: 'Power & Filter Your Buoy’s Ocean Sensors',
        explanation: 'Design the op-amp thermistor front-end and solar bus powering your floating Odyssey station in Electrical Engineering.',
        targetLessonId: 'ee-c-6-8',
      },
      {
        targetSubjectId: 'ce',
        targetConcept: 'Field Station Hardware Bench',
        bridgeTitle: 'Wire the Digital Logger Inside Your Hull',
        explanation: 'Digitize temperature and battery readings into RAM on the Computer Engineering Capstone bench.',
        targetLessonId: 'ce-c-6-7',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Field Station Software Pipeline',
        bridgeTitle: 'Analyze Buoy Telemetry in Software',
        explanation: 'Write the anomaly-detection algorithm processing live telemetry from your floating Odyssey Field Station.',
        targetLessonId: 'cs-c-5-9',
      },
    ],
  }),
];
