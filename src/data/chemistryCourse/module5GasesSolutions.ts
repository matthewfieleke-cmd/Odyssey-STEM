import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_5_LESSONS: Lesson[] = [
  // C5.1
  buildChemistryCourseLesson({
    id: 'chem-c-5-1',
    unitId: 'chem-m5',
    courseCode: 'C5.1',
    title: 'Kinetic Molecular Theory & Gas Collisions',
    subtitle: 'See how trillions of elastic wall impacts create steady tire pressure and why lighter gases zoom faster at equal T.',
    durationMinutes: 5,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-1-3', 'chem-c-4-4'],
    prerequisites: ['Solids, Liquids & Gases (C1.3)', 'The Mole (C4.4)'],
    centralQuestion: 'At the exact same room temperature (300 K), why do helium atoms zip around nearly three times faster than oxygen molecules?',
    interactionSummary: 'Adjust moles n, Kelvin temperature T, and piston volume V on the Kinetic Gas Chamber to watch wall collisions.',
    observableOutcome: 'Explain macroscopic gas pressure from elastic particle–wall collisions and connect Kelvin T to average kinetic energy.',
    buildDiscover: {
      title: 'Drive Wall Collisions Inside the Gas Chamber',
      prompt:
        'Sweep **Volume (`V`)** down from `8 L` to `4 L`, then double **Temperature (`T`)** from `300 K` to `600 K` on the {{term:gas-laws|Kinetic Gas Chamber}}. Watch particle velocity arrows and pressure respond!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'gas-pressure',
        initialMoles: 1.0,
        initialTempK: 300,
        initialVolumeL: 8.0,
      },
      insightCallout:
        'At equal Kelvin T, ALL gases share the exact same average kinetic energy—so lighter molecules move faster!',
    },
    whyItWorks: {
      title: 'Average Kinetic Energy & Root-Mean-Square Speed',
      prompt:
        'Absolute Kelvin temperature (`T`) directly measures average translational kinetic energy, which makes molecular speed vary inversely with `√M`:',
      equation: 'KE_avg  =  (3/2) R T     and     v_rms  =  √(3 R T / M)',
      equationCaption: 'Quadrupling Kelvin T doubles molecular speed; a 4× lighter molar mass M moves 2× faster at equal T!',
      workedExample: {
        title: 'Comparing Helium (4 g/mol) vs. Oxygen (32 g/mol) Speeds at 300 K',
        problem: 'In a room-temperature party balloon mix at 300 K, compare average kinetic energy and speed ratio of He (4.0 g/mol) vs. O₂ (32.0 g/mol).',
        steps: [
          {
            expression: 'KE_avg(He) = KE_avg(O₂)   (because both sit at 300 K!)',
            explanation: 'Average kinetic energy depends strictly on Kelvin temperature T, independent of gas identity.',
          },
          {
            expression: 'v_He / v_O₂ = √(32.0 / 4.0) = √8 ≈ 2.83× faster!',
            explanation: 'Because He is 8× lighter per particle, it zips ~2.83× faster to carry the same ½mv²!',
          },
        ],
        takeaway: 'Squeaky helium voices happen because sound waves travel nearly 3× faster through fast-moving He atoms!',
      },
      goDeeper: {
        title: 'Graham’s Law of Effusion & Uranium Isotope Separation',
        formula: 'Rate_A / Rate_B  =  √(M_B / M_A)',
        body: 'Why does a helium party balloon sag overnight while an air-filled balloon stays plump for days? Through microscopic pores in latex rubber ("effusion"), faster He atoms strike pinhole openings √(28/4) ≈ 2.65× more frequently than N₂ molecules! Industrial plants even separate fissile ²³⁵UF₆ (349 g/mol) from ²³⁸UF₆ (352 g/mol) using tiny √(352/349) = 1.0043 speed differences across thousands of stages.',
        dimensionalOrEngineeringNote: 'In √(3RT/M), express R = 8.314 J/(mol·K) and molar mass M in kg/mol (e.g. 0.032 kg/mol for O₂) so m/s emerges cleanly!',
      },
    },
    yourTurn: {
      title: 'Compare H₂ vs. O₂ Molecular Speed Ratio',
      prompt:
        'Hydrogen gas (`H₂`, `M = 2.0 g/mol`) and oxygen gas (`O₂`, `M = 32.0 g/mol`) sit at the same temperature `300 K`. Using `v_H₂ / v_O₂ = √(M_O₂ / M_H₂)`, how many **times faster** do `H₂` molecules move on average than `O₂` molecules?',
      mathInput: {
        prompt: 'Enter speed ratio v_H₂ / v_O₂:',
        correctAnswer: 4,
        acceptedAnswers: ['4', '4.0'],
        tolerance: 0.05,
        unit: '× faster',
        hint: 'Divide M(O₂) / M(H₂) = 32.0 / 2.0 = 16, then take the square root √16!',
        explanation: 'Spot on! H₂ is 16× lighter than O₂, so √16 = 4.0× faster average speed at the exact same temperature!',
        misconceptions: [
          {
            value: '16',
            feedback: '16 is the mass ratio (32 ÷ 2)—because KE = ½mv², take the square root √16 = 4 for speed!',
          },
          {
            value: '1',
            feedback: 'Their average KINETIC ENERGIES match (1:1), which forces 16× lighter H₂ to move 4× faster!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose Halving Volume at Constant Temperature',
      prompt: 'You push a leak-proof syringe piston inward from `10.0 mL` to `5.0 mL` slowly enough that gas temperature stays constant at `298 K`.',
      quizPrompt: 'Why does the gas pressure double inside the syringe?',
      options: [
        {
          id: 'a',
          label: 'Average particle speed stays unchanged (constant 298 K), while crowding into half the volume doubles wall collision frequency per area',
          feedback: 'Exact KMT mechanism! Constant T keeps impact force per hit constant while 2× number density doubles hits per second.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Each gas molecule moves twice as fast at 298 K when squeezed',
          feedback: 'Average molecular speed depends solely on Kelvin temperature (constant 298 K), not container volume!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Individual gas molecules swell to twice their diameter',
          feedback: 'Atomic bond lengths stay constant; only the empty space between molecules shrinks.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Repulsive covalent bonds form between neighboring air molecules',
          feedback: 'At ordinary pressures, ideal gas molecules still sit many diameters apart and interact via brief elastic collisions.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.2
  buildChemistryCourseLesson({
    id: 'chem-c-5-2',
    unitId: 'chem-m5',
    courseCode: 'C5.2',
    title: 'The Ideal Gas Law (PV = nRT) & Absolute Kelvins',
    subtitle: 'Unify Boyle’s, Charles’s, and Avogadro’s gas laws—and never get burned by plugging Celsius into a gas equation.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-5-1'],
    prerequisites: ['Kinetic Molecular Theory (C5.1)'],
    centralQuestion: 'Why does warming a sealed basketball from 20 °C to 40 °C raise its absolute pressure by only ~7% instead of doubling it?',
    interactionSummary: 'Verify quantitative P = nRT / V predictions across moles, volume, and Kelvin temperature on the Gas Chamber.',
    observableOutcome: 'Convert Celsius to Kelvin (K = °C + 273.15) and solve PV = nRT and combined gas-law problems.',
    buildDiscover: {
      title: 'Verify Quantitative PV = nRT on the Chamber Gauge',
      prompt:
        'Set `n = 1.0 mol`, `T = 300 K`, and `V = 5.0 L` (`P = 4.92 atm`). Now double `n` to `2.0 mol` or double `V` to `10.0 L` and check the pressure readout!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'gas-pressure',
        initialMoles: 1.0,
        initialTempK: 300,
        initialVolumeL: 5.0,
      },
      insightCallout:
        '0 °C is NOT zero thermal motion (0 °C = 273.15 K)! Always convert °C → K before touching any gas formula!',
    },
    whyItWorks: {
      title: 'One Equation Rules Every Ideal Gas State',
      prompt:
        'Link pressure `P` (atm), volume `V` (L), gas moles `n` (mol), and absolute temperature `T` (K) through the universal gas constant `R`:',
      equation: 'P V  =  n R T       (R = 0.08206 L·atm·mol⁻¹·K⁻¹)',
      equationCaption: 'At Standard Temperature & Pressure (STP: 273.15 K, 1.00 atm), 1.00 mol of ANY ideal gas occupies 22.4 L!',
      workedExample: {
        title: 'Why 20 °C → 40 °C Adds Only 6.8% Pressure',
        problem: 'A rigid scuba tank holds 3.00 atm of air at 20.0 °C. It warms in the sun to 40.0 °C. Find the new pressure P₂.',
        steps: [
          {
            expression: 'T₁ = 20.0 + 273.15 = 293.15 K   |   T₂ = 40.0 + 273.15 = 313.15 K',
            explanation: 'Convert BOTH temperatures to absolute Kelvins first—never divide 40 °C / 20 °C!',
          },
          {
            expression: 'P₂ = P₁ · (T₂ / T₁) = 3.00 atm × (313.15 / 293.15) = 3.20 atm',
            explanation: 'Kinetic energy rose by 313/293 (+6.8%), raising tank pressure from 3.00 atm to 3.20 atm.',
          },
        ],
        takeaway: 'With fixed n, (P₁V₁)/T₁ = (P₂V₂)/T₂ solves every piston, balloon, and tire problem cleanly.',
      },
      goDeeper: {
        title: 'When Real Gases Deviate: The van der Waals Equation',
        formula: '(P + a(n/V)²) · (V − n b)  =  n R T',
        body: 'Ideal PV = nRT assumes gas molecules are pinpoint dots (zero volume) with zero sticky attractions. Squeeze CO₂ above 50 atm or chill it near dry-ice condensation, and two real-world effects emerge: finite molecular size b reduces free container space (V − nb, pushing P higher at extreme compression), while intermolecular attractions a(n/V)² tug molecules slightly inward right before hitting the wall (pulling P slightly below ideal)!',
        dimensionalOrEngineeringNote: 'Dalton’s Law of Partial Pressures: in a non-reacting mixture, each gas pushes independently so P_total = P₁ + P₂ + … = (n_total)RT/V.',
      },
    },
    yourTurn: {
      title: 'Calculate Gas Volume at STP (22.4 L/mol)',
      prompt:
        'At `0 °C` (`273.15 K`) and `1.00 atm` (`STP`), **1.00 mole** of any ideal gas occupies **`22.4 L`**. What volume in **liters** do **2.50 moles** of nitrogen gas (`N₂`) occupy at `STP`?',
      mathInput: {
        prompt: 'Enter volume of 2.50 mol N₂ at STP (L):',
        correctAnswer: 56,
        acceptedAnswers: ['56', '56.0'],
        tolerance: 0.3,
        unit: 'L',
        hint: 'Multiply 2.50 mol by 22.4 L/mol (or compute nRT/P = 2.50 × 0.08206 × 273.15 / 1.00).',
        explanation: 'Exact! 2.50 mol × 22.4 L/mol = 56.0 L—regardless of whether the gas is N₂, He, or CH₄!',
        misconceptions: [
          {
            value: '22.4',
            feedback: '22.4 L is for 1.00 mole at STP—scale linearly by × 2.50 moles to get 56.0 L!',
          },
          {
            value: '0',
            feedback: 'Watch out for plugging T = 0 °C instead of T = 273.15 K into V = nRT/P!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Check Real-Gas Ideal Behavior Conditions',
      prompt: 'An engineer wants `CO₂(g)` to obey the simple ideal gas law `PV = nRT` within `<0.5%` accuracy.',
      quizPrompt: 'Under which temperature and pressure conditions does a real gas behave MOST ideally?',
      options: [
        {
          id: 'a',
          label: 'High temperature and low pressure — fast molecules sit far apart so particle volume and IMFs become negligible',
          feedback: 'Spot on! Wide spacing makes molecule volume tiny vs. V, and high kinetic energy breezes past sticky IMFs.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Low temperature and high pressure — slow, crowded molecules stay well-organized',
          feedback: 'Low T and high P maximize sticky IMFs and excluded particle volume—pushing the gas right toward condensation!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Strictly at 0 °C and 100 atm',
          feedback: 'At 0 °C and 100 atm, CO₂ actually liquefies completely instead of behaving as an ideal gas!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Only when molar mass exceeds 100 g/mol',
          feedback: 'Light, weakly attracting gases like He and H₂ at low pressure and high T are the closest to ideal.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.3
  buildChemistryCourseLesson({
    id: 'chem-c-5-3',
    unitId: 'chem-m5',
    courseCode: 'C5.3',
    title: 'Ionic Dissociation vs. Molecular Dispersion in Water',
    subtitle: 'Look inside two crystal-clear cups—saltwater and sugar water—to see why one splits into hydrated ions while the other stays whole.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-3-1', 'chem-c-3-6'],
    prerequisites: ['Ionic Lattices (C3.1)', 'Intermolecular Forces (C3.6)'],
    centralQuestion: 'Both table salt and table sugar vanish into crystal-clear water—why does 1 mole of salt yield 2 moles of swimming particles while 1 mole of sugar yields 1?',
    interactionSummary: 'Toggle between NaCl (ionic), KNO₃ (ionic), and Sucrose (molecular) on the Dissolving Explorer.',
    observableOutcome: 'Write accurate aqueous dissolution equations and orient H₂O hydration shells around cations vs. anions.',
    buildDiscover: {
      title: 'Contrast Ionic NaCl vs. Molecular Sucrose in Water',
      prompt:
        'Click **NaCl (Ionic)**, **KNO₃ (Ionic)**, and **Sucrose (Molecular)** on the Dissolving Explorer. Compare **Particle State in Water** and **Dissolving Equation**!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'dissolving-solubility',
        soluteType: 'nacl',
      },
      insightCallout:
        'CaCl₂(s) dissociates into Ca²⁺(aq) + 2 Cl⁻(aq) (3 separate ions)—NEVER into a diatomic "Cl₂²⁻" ion!',
    },
    whyItWorks: {
      title: 'The van ’t Hoff Dissociation Factor (i)',
      prompt:
        'Count how many moles of independent dissolved solute particles emerge per 1 mole of solid formula dissolved (`i`):',
      equation: 'n_particles(aq)  =  i · n_solute       (Sucrose: i = 1,  NaCl: i = 2,  CaCl₂: i = 3)',
      equationCaption: 'Water’s δ⁻ oxygen faces positive cations (Na⁺); water’s δ⁺ hydrogens point inward toward negative anions (Cl⁻).',
      workedExample: {
        title: 'Why CaCl₂ Melts Icy Sidewalks Better Per Mole Than NaCl or Urea',
        problem: 'Compare dissolved particle moles released when 2.0 mol of urea (CO(NH₂)₂, molecular), 2.0 mol NaCl, or 2.0 mol CaCl₂ dissolves in water.',
        steps: [
          {
            expression: 'Urea (i = 1): 2.0 mol   |   NaCl (i = 2): 2.0 × 2 = 4.0 mol ions',
            explanation: 'Covalent urea stays intact; NaCl splits into 2.0 mol Na⁺ + 2.0 mol Cl⁻.',
          },
          {
            expression: 'CaCl₂ (i = 3): 2.0 × 3 = 6.0 mol ions (2.0 Ca²⁺ + 4.0 Cl⁻)',
            explanation: 'Releasing 3× as many solute particles per mole depresses water’s freezing point ~3× further!',
          },
        ],
        takeaway: 'Polyatomic ions stay covalently intact while dissociating from counter-ions: Na₂SO₄(s) → 2 Na⁺(aq) + SO₄²⁻(aq) (i = 3!).',
      },
      goDeeper: {
        title: 'Colligative Properties & Ion-Pairing in Concentrated Brines',
        formula: 'ΔT_f = i · K_f · m_molality     (K_f = 1.86 °C·kg/mol for H₂O)',
        body: 'Freezing-point depression, boiling-point elevation, and osmotic pressure across cell membranes are "colligative" properties—they care about TOTAL dissolved particle concentration regardless of particle identity! In very dilute NaCl, i approaches 2.00; in concentrated 0.5 M saltwater, occasional fleeting Na⁺···Cl⁻ electrostatic encounters reduce the effective van ’t Hoff factor slightly to i ≈ 1.85.',
        dimensionalOrEngineeringNote: 'Hospital IV saline (0.9% w/v NaCl ≈ 0.154 M NaCl ≈ 0.308 Osm/L total ions) matches human blood osmolarity so red blood cells neither swell nor shrivel!',
      },
    },
    yourTurn: {
      title: 'Count Total Dissolved Ion Moles in Na₂SO₄(aq)',
      prompt:
        'Sodium sulfate (**`Na₂SO₄`**) is a soluble ionic salt made of **two `Na⁺` cations** and **one intact `SO₄²⁻` sulfate anion** (`i = 3` ions per formula unit). Dissolving **0.40 moles** of `Na₂SO₄(s)` in water produces how many **total moles of aqueous ions**?',
      mathInput: {
        prompt: 'Enter total moles of ions from 0.40 mol Na₂SO₄:',
        correctAnswer: 1.2,
        acceptedAnswers: ['1.2', '1.20'],
        tolerance: 0.02,
        unit: 'mol ions',
        hint: 'Each Na₂SO₄ releases 3 ions (2 Na⁺ + 1 SO₄²⁻): multiply 0.40 mol × 3.',
        explanation: 'Exact! 0.80 mol Na⁺(aq) + 0.40 mol SO₄²⁻(aq) = 1.20 moles of free hydrated ions.',
        misconceptions: [
          {
            value: '2.8',
            feedback: 'Careful! Sulfate SO₄²⁻ is an intact covalently bonded polyatomic ion—it stays together as 1 SO₄²⁻ ion rather than splitting into S and 4 O ions!',
          },
          {
            value: '0.8',
            feedback: '0.80 mol counts only the Na⁺ ions—add the 0.40 mol of SO₄²⁻ anions for 1.20 mol total!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Orient Water Molecules Around a Hydrated Chloride Anion',
      prompt: 'A single negatively charged **chloride ion (`Cl⁻`)** swims dissolved inside liquid water (`H₂O`, where `O` is `δ⁻` and `H` is `δ⁺`).',
      quizPrompt: 'How do surrounding water molecules orient their Hydration Shell around Cl⁻?',
      options: [
        {
          id: 'a',
          label: 'Water’s partially positive hydrogen ends (δ⁺H) point inward toward the negative Cl⁻ ion via ion–dipole attraction',
          feedback: 'Spot on! Opposite charges attract: δ⁺ hydrogens hug anions (Cl⁻), whereas δ⁻ oxygen elbows hug cations (Na⁺).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Water’s partially negative oxygen elbows (δ⁻O) point inward toward Cl⁻',
          feedback: 'Negative δ⁻ oxygen repels negative Cl⁻—δ⁻O faces positive cations like Na⁺ or Ca²⁺ instead!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Water splits into H⁺ and OH⁻ to form covalent HCl gas bubbles',
          feedback: 'Cl⁻ is the ultra-weak conjugate of strong acid HCl, so it simply sits peacefully hydrated by intact H₂O.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Water molecules point randomly because neutral H₂O feels zero pull from ions',
          feedback: 'Even though H₂O has 0 net charge, its strong permanent dipole interacts powerfully with ions (~15–50 kJ/mol per H₂O!).',
          isCorrect: false,
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Osmosis & Tonicity Across Cell Membranes',
        bridgeTitle: 'Dissolved Ion Counts Drive Cellular Water Flow',
        explanation:
          'Whether NaCl splits into two ions while glucose stays one molecule directly governs osmotic water movement across selectively permeable membranes.',
        targetLessonId: 'bio-c-1-5',
      },
    ],
  }),

  // C5.4
  buildChemistryCourseLesson({
    id: 'chem-c-5-4',
    unitId: 'chem-m5',
    courseCode: 'C5.4',
    title: 'Solubility Curves: Hot Tea Sugar vs. Warm Flat Soda',
    subtitle: 'Solve why heating water dissolves dramatically more KNO₃ crystal yet drives dissolved O₂ and CO₂ gas out into the air.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-5-1', 'chem-c-5-3'],
    prerequisites: ['Kinetic Molecular Theory (C5.1)', 'Ionic vs. Molecular Dissolving (C5.3)'],
    centralQuestion: 'Why does hot water help dissolve extra solid rock candy yet suffocate trout by losing dissolved oxygen gas?',
    interactionSummary: 'Sweep water temperature from 0 °C to 80 °C across NaCl, KNO₃, and Sucrose on the Solubility Explorer.',
    observableOutcome: 'Read saturation curves, predict recrystallization yields on cooling, and apply Henry’s Law + thermal gas solubility.',
    buildDiscover: {
      title: 'Sweep Water Temperature on `KNO₃` vs. `NaCl`',
      prompt:
        'Select **KNO₃ (Ionic)** and drag temperature from `0 °C` (`13.3 g/100g`) up to `60 °C` (`121.3 g/100g`). Then compare flat **NaCl**!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'dissolving-solubility',
        soluteType: 'kno3',
      },
      insightCallout:
        'Solids vs. Gases flip thermal rules: warming water dissolves MORE of most solids, but holds LESS dissolved O₂/CO₂ gas!',
    },
    whyItWorks: {
      title: 'Recrystallization & Henry’s Law for Dissolved Gases',
      prompt:
        'Cooling a hot saturated solid solution precipitates pure crystals above the lower-T ceiling; for gases, dissolved concentration is proportional to partial pressure above the liquid:',
      equation: 'C_gas  =  k_H · P_gas       (Henry’s Law; k_H drops as T rises)',
      equationCaption: 'Popping a pressurized soda can drops P_CO₂ ~400× → C_gas plummets → instant CO₂ fizz!',
      workedExample: {
        title: 'Purifying KNO₃ Crystals by Cooling',
        problem: 'At 60 °C, 100 g of water dissolves 110 g of KNO₃ (below its 121.3 g ceiling). You chill the solution to 0 °C where KNO₃ solubility is 13.3 g / 100 g H₂O. How much pure KNO₃ crystallizes out?',
        steps: [
          {
            expression: 'Stays dissolved at 0 °C = 13.3 g KNO₃',
            explanation: 'Cold 0 °C water can hold at most 13.3 g of KNO₃ in dynamic saturation.',
          },
          {
            expression: 'Precipitated crystals = 110.0 g − 13.3 g = 96.7 g KNO₃(s)',
            explanation: '96.7 g of gleaming pure KNO₃ snows out onto the beaker floor!',
          },
        ],
        takeaway: 'Below the solubility curve = unsaturated; ON the curve with excess solid = saturated; metastably above = supersaturated.',
      },
      goDeeper: {
        title: 'Entropy ΔS Explains the Solid-vs-Gas Thermal Flip',
        formula: 'ΔG_soln = ΔH_soln − T · ΔS_soln',
        body: 'Why do solids and gases respond oppositely to heating? Dissolving an ordered crystal lattice into free swimming particles INCREASES disorder (ΔS > 0, and ΔH is usually endothermic), so raising T makes −TΔS more favorable! Dissolving a free-flying gas into liquid cages TRAPS the gas and DECREASES entropy (ΔS < 0, exothermic ΔH < 0)—so raising T penalizes gas trapping and drives O₂/CO₂ right back into the atmosphere!',
        dimensionalOrEngineeringNote: 'Power-plant cooling water discharged warm into summer rivers lowers dissolved O₂ from ~11 mg/L down below ~5 mg/L—causing thermal hypoxia in cold-water fish.',
      },
    },
    yourTurn: {
      title: 'Apply Henry’s Law to a Pressurized Soda Bottle',
      prompt:
        'At `25 °C`, carbon dioxide has Henry’s constant **`k_H = 0.034 mol/(L·atm)`**. Inside a sealed soda bottle pressurized to **`P_CO₂ = 3.0 atm`**, what is the dissolved `CO₂` concentration in **`mol/L`**? (Give three decimal places.)',
      mathInput: {
        prompt: 'Enter dissolved [CO₂] = k_H · P_CO₂ (mol/L):',
        correctAnswer: 0.102,
        acceptedAnswers: ['0.102', '.102', '0.10'],
        tolerance: 0.003,
        unit: 'mol/L',
        hint: 'Multiply k_H (0.034 mol/(L·atm)) by partial pressure P_CO₂ (3.0 atm).',
        explanation: 'Spot on! 0.034 × 3.0 = 0.102 mol/L (~4.5 g/L of dissolved fizz—which drops ~10,000× once opened to air where P_CO₂ ≈ 0.0004 atm!).',
        misconceptions: [
          {
            value: '0.011',
            feedback: 'You divided k_H ÷ P! Higher gas pressure PUSHES more gas into liquid: multiply 0.034 × 3.0 = 0.102.',
          },
          {
            value: '88.2',
            feedback: 'You divided P ÷ k_H—multiply k_H · P so atm cancels cleanly to leave mol/L!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Keep Carbonated Seltzer Fizzy Longest',
      prompt: 'You want an opened bottle of sparkling water to retain as much dissolved `CO₂(aq)` as possible overnight.',
      quizPrompt: 'Which storage strategy maximizes dissolved CO₂ solubility—and why?',
      options: [
        {
          id: 'a',
          label: 'Cap tightly (keeps P_CO₂ high via Henry’s Law) and refrigerate at 4 °C (cold water holds more dissolved gas)',
          feedback: 'Double win! High headspace CO₂ pressure plus low kinetic escape energy keeps sparkling drinks crisp.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Leave uncapped on a warm sunny counter because heat increases solubility',
          feedback: 'Heat increases SOLID sugar solubility, but rapidly drives dissolved GASES out of solution!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Shake vigorously before opening so kinetic impacts bond CO₂ covalently to H₂O',
          feedback: 'Shaking nucleates gas bubbles on micro-pockets so depressurizing sprays foam everywhere.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Pump pure inert helium into an open cup',
          feedback: 'Henry’s Law depends specifically on the PARTIAL pressure of CO₂ itself, not unrelated helium!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.5
  buildChemistryCourseLesson({
    id: 'chem-c-5-5',
    unitId: 'chem-m5',
    courseCode: 'C5.5',
    title: 'Molarity (M = n / V) & Ion Concentrations',
    subtitle: 'Dispense exact moles of dissolved reactant with a simple volume measurement—and watch ion subscripts multiply!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-5', 'chem-c-5-3'],
    prerequisites: ['Molar Mass (C4.5)', 'Ionic Dissociation (C5.3)'],
    centralQuestion: 'Why do chemists dissolve solute in HALF the water first and top up to the 1.000 L flask line, instead of pouring 1.000 L of water onto dry salt?',
    interactionSummary: 'Adjust solute moles n and solution volume V₁ (with +ΔV = 0) on the Molarity Bench to track M = n / V.',
    observableOutcome: 'Calculate solution molarity M = n / V_L, solute moles n = M · V_L, and individual dissociated ion molarities.',
    buildDiscover: {
      title: 'Explore Moles per Liter on the Molarity Bench',
      prompt:
        'Keep `Add Pure Water (+ΔV) = 0` and adjust **Dissolved Solute (`n`)** and **Initial Volume (`V₁`)**. Watch {{term:solutions-molarity|Molarity `M = n / V`}} and color intensity respond!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'molarity-dilution',
        initialMoles: 1.0,
        initialVolumeL: 0.5,
      },
      insightCallout:
        'Molarity divides by liters of TOTAL FINISHED SOLUTION—never milliliters, and never added water volume alone!',
    },
    whyItWorks: {
      title: 'Molarity Dispenses Moles via Volume (n = M · V_L)',
      prompt:
        'Convert milliliters to liters (`÷ 1,000`), then connect solute moles `n`, solution volume `V_L`, and molar concentration `M`:',
      equation: 'M  =  n_solute / V_solution(L)     ⟺     n_solute  =  M · V_L',
      equationCaption: 'Intensive M stays identical if you pour out half a beaker; extensive moles n cut in half!',
      workedExample: {
        title: 'Preparing 250.0 mL of 0.200 M NaOH & Checking Ion Molarity',
        problem: 'How many grams of NaOH (M = 40.0 g/mol) prepare 250.0 mL of 0.200 M NaOH(aq)? And what is [Cl⁻] in 0.200 M MgCl₂(aq)?',
        steps: [
          {
            expression: 'n(NaOH) = 0.200 mol/L × 0.2500 L = 0.0500 mol  →  2.00 g NaOH',
            explanation: '250.0 mL = 0.2500 L; multiply by 40.0 g/mol, dissolve in ~150 mL water, and top to the 250.0 mL mark.',
          },
          {
            expression: 'In 0.200 M MgCl₂:  [Mg²⁺] = 0.200 M ,  [Cl⁻] = 2 × 0.200 M = 0.400 M',
            explanation: 'Each MgCl₂ releases TWO chloride ions, doubling chloride molarity!',
          },
        ],
        takeaway: 'Convert mL → L FIRST on every solution problem (`250 mL = 0.250 L`)!',
      },
      goDeeper: {
        title: 'Why Molarity Shifts Slightly With Temperature While Molality Stays Fixed',
        formula: 'Molarity M = mol / L_soln (T-dependent)   vs.   Molality m = mol / kg_solvent (T-independent)',
        body: 'Notice a subtle engineering catch: warm an aqueous solution from 20 °C to 60 °C and water expands slightly in volume (~1.5%), causing Molarity M = n / V_L to dip by ~1.5% even though zero molecules left the flask! Volumetric flasks are therefore calibrated specifically at 20 °C ("TC 20 °C"). When studying boiling/freezing shifts across wide temperatures, physical chemists use Molality (moles per kg of solvent mass), because mass never changes with thermal expansion.',
        dimensionalOrEngineeringNote: 'Square brackets [X] are universal shorthand for molar concentration of species X in mol/L.',
      },
    },
    yourTurn: {
      title: 'Calculate Molarity From Milliliters & Moles',
      prompt:
        'A biochemist dissolves **0.150 moles** of glucose into water inside a volumetric flask and tops up to a final solution volume of **500 mL** (`0.500 L`). What is the **molarity (`M`)** of the glucose solution in **`mol/L`**?',
      mathInput: {
        prompt: 'Enter glucose molarity M (mol/L):',
        correctAnswer: 0.3,
        acceptedAnswers: ['0.3', '0.30', '0.300', '.3'],
        tolerance: 0.01,
        unit: 'mol/L',
        hint: 'Convert 500 mL → 0.500 L first, then divide 0.150 mol ÷ 0.500 L.',
        explanation: 'Spot on! 0.150 mol ÷ 0.500 L = 0.300 M glucose.',
        misconceptions: [
          {
            value: '0.0003',
            feedback: 'You divided by 500 mL instead of converting 500 mL → 0.500 L first!',
          },
          {
            value: '0.075',
            feedback: '0.075 came from multiplying 0.150 × 0.500—divide moles by liters (0.150 ÷ 0.500 = 0.300 M)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Find Total Nitrate Ion Concentration [NO₃⁻]',
      prompt: 'An analytical flask holds **`0.15 M Al(NO₃)₃(aq)`**, a strong electrolyte that dissociates completely into `Al³⁺(aq) + 3 NO₃⁻(aq)`.',
      quizPrompt: 'What is the molar concentration of nitrate ions [NO₃⁻] in that solution?',
      options: [
        {
          id: 'a',
          label: '0.45 M — each Al(NO₃)₃ formula unit releases 3 separate NO₃⁻ ions (3 × 0.15 M)',
          feedback: 'Exact! Subscript 3 outside (NO₃)₃ triples the aqueous nitrate concentration relative to parent salt.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '0.15 M — all ions in a 0.15 M salt solution have 0.15 M concentration',
          feedback: '[Al³⁺] is 0.15 M, while [NO₃⁻] is 3 × 0.15 M = 0.45 M.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '0.05 M — the 0.15 M concentration splits evenly three ways among the nitrates',
          feedback: 'Dissociation multiplies ion count rather than dividing it!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '1.35 M — multiply 0.15 M by all 9 oxygen atoms',
          feedback: 'Nitrate NO₃⁻ stays covalently bonded together as an intact polyatomic anion in water.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.6
  buildChemistryCourseLesson({
    id: 'chem-c-5-6',
    unitId: 'chem-m5',
    courseCode: 'C5.6',
    title: 'Stock Solution Dilution (M₁V₁ = M₂V₂)',
    subtitle: 'Stretch concentrated stock reagents to exact working concentrations by conserving dissolved solute moles.',
    durationMinutes: 5,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-5-5'],
    prerequisites: ['Molarity & Ion Concentrations (C5.5)'],
    centralQuestion: 'When you pour plain water into concentrated lemonade, what stays strictly constant in the pitcher and what drops proportionally?',
    interactionSummary: 'Slide +ΔV (Add Pure Water) on the Dilution Bench to verify M₁V₁ = M₂V₂ conservation in real time.',
    observableOutcome: 'Solve stock dilution problems using M₁V₁ = M₂V₂ and distinguish final volume V₂ from added water ΔV.',
    buildDiscover: {
      title: 'Add Pure Water and Watch Solute Moles Hold Steady',
      prompt:
        'Start at `n = 1.00 mol`, `V₁ = 0.50 L` (`M₁ = 2.00 M`), then slide **Add Pure Water (`+ΔV`)** up to `+1.50 L` (`V₂ = 2.00 L`). Check `M₁V₁` vs. `M₂V₂`!',
      widget: {
        type: 'chem-gas-solution',
        mode: 'molarity-dilution',
        initialMoles: 1.0,
        initialVolumeL: 0.5,
      },
      insightCallout:
        'Pure water brings ZERO solute: moles before = moles after (M₁V₁ = M₂V₂), where V₂ = V₁ + V_added!',
    },
    whyItWorks: {
      title: 'Invariance of Solute Moles During Dilution',
      prompt:
        'Because `n₁ = M₁V₁` before adding solvent equals `n₂ = M₂V₂` after mixing, any matching volume units (`mL` on both sides or `L` on both sides) work cleanly:',
      equation: 'M₁ V₁  =  M₂ V₂       (with  V₂ = V₁ + V_water added)',
      equationCaption: 'Lab safety rule for strong acids: ALWAYS "Add Acid slowly to Water" (A&W) so hydration heat disperses safely!',
      workedExample: {
        title: 'Diluting 6.0 M HCl Stock Down to 0.50 M Bench Acid',
        problem: 'What volume V₁ of 6.0 M HCl stock prepares 300 mL of 0.50 M HCl—and approximately how much pure water is needed?',
        steps: [
          {
            expression: 'V₁ = (M₂ · V₂) / M₁ = (0.50 M × 300 mL) ÷ 6.0 M = 25 mL stock',
            explanation: '25 mL of 6.0 M stock holds the exact 0.15 mol HCl needed for 300 mL of 0.50 M product.',
          },
          {
            expression: 'Water needed ≈ V₂ − V₁ = 300 mL − 25 mL = 275 mL water',
            explanation: 'Add 25 mL stock slowly into ~250 mL water, swirl to cool, then top to the 300 mL mark!',
          },
        ],
        takeaway: 'Read questions carefully: "final volume V₂" vs. "how much water ΔV to add" (`ΔV = V₂ − V₁`)!',
      },
      goDeeper: {
        title: 'Serial Tenfold Dilutions in Pharmacology & Environmental Testing',
        formula: 'M_k = M₀ · (V_transfer / V_total)^k     (e.g. 4 steps of 1:10 → 10⁻⁴ × M₀)',
        body: 'Suppose a water-quality chemist needs a 1.0 × 10⁻⁶ M calibration standard starting from a 1.0 M stock bottle. Pipetting 0.001 mL directly into 1.0 L is wildly inaccurate! Instead, chemists run a 10× "serial dilution" chain: pipette 10.0 mL into a 100.0 mL flask (0.1 M), transfer 10.0 mL of THAT into the next 100.0 mL flask (0.01 M), and repeat six crisp, high-precision steps right down to 1.0 × 10⁻⁶ M!',
        dimensionalOrEngineeringNote: 'Never blindly use M₁V₁ = M₂V₂ across a 2:1 chemical reaction like H₂SO₄ + 2 NaOH—reactions require balanced mole ratios (C5.8)!',
      },
    },
    yourTurn: {
      title: 'Calculate Stock Volume Needed for Dilution',
      prompt:
        'You need to prepare **`200 mL`** (`V₂`) of **`0.30 M`** `CuSO₄` solution starting from a **`2.0 M`** stock bottle (`M₁`). How many **milliliters (`V₁`)** of the `2.0 M` stock solution should you pipette out?',
      mathInput: {
        prompt: 'Enter stock volume V₁ needed (mL):',
        correctAnswer: 30,
        acceptedAnswers: ['30', '30.0'],
        tolerance: 0.2,
        unit: 'mL',
        hint: 'Solve (2.0 M)(V₁) = (0.30 M)(200 mL)  →  V₁ = 60 ÷ 2.0.',
        explanation: 'Spot on! V₁ = (0.30 × 200 mL) ÷ 2.0 = 30 mL of 2.0 M stock, diluted with water up to 200 mL total.',
        misconceptions: [
          {
            value: '170',
            feedback: '170 mL is the approximate water added (200 − 30); the stock solution volume V₁ itself is 30 mL!',
          },
          {
            value: '1333',
            feedback: 'Stock is MORE concentrated than 0.30 M, so V₁ must be SMALLER than 200 mL: (0.30 × 200) ÷ 2.0 = 30 mL!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Predict Concentration After Partial Evaporation',
      prompt: 'An uncovered beaker holds **`400 mL`** of **`0.25 M NaCl(aq)`** on a warm windowsill. Over two days, pure water evaporates until the liquid volume shrinks to **`100 mL`** (still well below saturation).',
      quizPrompt: 'What is the new NaCl molarity in the remaining 100 mL?',
      options: [
        {
          id: 'a',
          label: '1.00 M — nonvolatile NaCl moles stay conserved while volume shrinks 4× (0.25 M × 400 / 100)',
          feedback: 'Exact! Evaporation is dilution in reverse: only pure H₂O(g) leaves, concentrating 0.10 mol NaCl into 0.100 L.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Still 0.25 M — salt evaporates into the air alongside the water vapor',
          feedback: 'Ionic NaCl is nonvolatile at room temperature (BP 1,465 °C!); zero salt leaves with the water vapor.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '0.0625 M — shrinking volume by 4× divides molarity by 4',
          feedback: 'Crowding the same moles into 1/4 the volume MULTIPLIES concentration by 4×!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '0.75 M — subtract 100 mL from 400 mL',
          feedback: 'Use M₂ = M₁(V₁/V₂) = 0.25 × (400/100) = 1.00 M.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.7
  buildChemistryCourseLesson({
    id: 'chem-c-5-7',
    unitId: 'chem-m5',
    courseCode: 'C5.7',
    title: 'Strong, Weak & Non-Electrolyte Conductivity',
    subtitle: 'See why 0.10 M saltwater blazes a bulb, 0.10 M vinegar glows dimly, and 0.10 M sugar water stays stone dark.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-5-3', 'chem-c-5-5'],
    prerequisites: ['Ionic Dissociation (C5.3)', 'Molarity (C5.5)'],
    centralQuestion: 'If 0.10 M hydrochloric acid (HCl) and 0.10 M acetic acid (vinegar) have the EXACT same molarity, why does HCl conduct ~75× more current?',
    interactionSummary: 'Compare NaCl and CaCl₂ molar conductivities on the Lake Conductivity Calibration Workbench.',
    observableOutcome: 'Distinguish strong, weak, and non-electrolytes by percent ionization and relate conductivity κ to mobile ion concentration and charge.',
    buildDiscover: {
      title: 'Measure Linear Ion Conductivity (`κ` vs. Molarity)',
      prompt:
        'Click **Measure All 5 Standards** on Tab 1, then peek at **2. Different Salt Challenge (`CaCl₂`)** to see how {{term:electrolyte|electrolyte ion count and charge}} govern conductivity `κ`!',
      widget: {
        type: 'chem-lake-calibration',
        initialTab: 'nacl-calibration',
      },
      insightCallout:
        '"Strong" vs. "Weak" means 100% ionized (→) vs. ~1% reversibly ionized (⇌)—NEVER concentrated vs. dilute!',
    },
    whyItWorks: {
      title: 'Kohlrausch Linear Conductivity in Dilute Solutions',
      prompt:
        'Electrical conductivity `κ` (`mS/cm`) scales linearly with the concentration and charge mobility of actual free ions swimming in water:',
      equation: 'κ  =  Λ_m · α · C_solute     (Strong: α ≈ 1 ;  Weak: α ≪ 1 ;  Non: α = 0)',
      equationCaption: 'α = fraction ionized into free ions; Λ_m = molar conductivity per formula unit.',
      workedExample: {
        title: 'Comparing Free Ion Molarities at 0.10 M',
        problem: 'Rank total free ion concentration across 0.10 M sucrose, 0.10 M acetic acid (α = 0.013), 0.10 M NaCl (α ≈ 1), and 0.10 M CaCl₂ (α ≈ 1).',
        steps: [
          {
            expression: 'Sucrose: 0 M ions (dark)   |   CH₃COOH: ~0.0026 M ions (dim glow!)',
            explanation: '98.7% of acetic acid stays neutral CH₃COOH; only 1.3% splits into H⁺ + CH₃COO⁻.',
          },
          {
            expression: 'NaCl: 0.20 M ions (bright)   |   CaCl₂: 0.30 M ions w/ Ca²⁺ (blazing!)',
            explanation: 'CaCl₂ releases 3 ions per unit including doubly charged Ca²⁺, giving over twice NaCl’s molar conductivity!',
          },
        ],
        takeaway: 'Conductivity probes count ALL mobile ion traffic indiscriminately—bright = strong electrolyte, dim = weak, dark = non-electrolyte.',
      },
      goDeeper: {
        title: 'Grotthuss Proton-Hopping: Why H⁺(aq) Outruns Every Other Ion in Water!',
        formula: 'λ°(H⁺) = 349.8 S·cm²/mol   ≫   λ°(Na⁺) = 50.1 S·cm²/mol',
        body: 'Look at limiting ionic conductivities in water at 25 °C: H⁺ (hydronium H₃O⁺) conducts nearly SEVEN TIMES faster than a sodium ion Na⁺! Instead of one heavy H₃O⁺ ion bulldozing physically across the beaker, Theodor Grotthuss proposed in 1806 a bucket-brigade "proton relay": an excess H⁺ hops across a hydrogen bond onto a neighbor H₂O while that neighbor hands a different H⁺ forward down the chain at lightning speed!',
        dimensionalOrEngineeringNote: 'Ultrapure deionized semiconductor rinse water has tiny residual κ ≈ 0.055 μS/cm strictly from 10⁻⁷ M autoionized H⁺ and OH⁻.',
      },
    },
    yourTurn: {
      title: 'Predict NaCl Solution Conductivity From Slope',
      prompt:
        'At `25 °C`, dilute `NaCl(aq)` follows the linear calibration **`κ = 108 × [NaCl]`** (with `κ` in `mS/cm` and `[NaCl]` in `mol/L`). What conductivity **`κ`** in **`mS/cm`** will a **`0.050 mol/L`** `NaCl` standard read?',
      mathInput: {
        prompt: 'Enter conductivity κ for 0.050 M NaCl (mS/cm):',
        correctAnswer: 5.4,
        acceptedAnswers: ['5.4', '5.40'],
        tolerance: 0.05,
        unit: 'mS/cm',
        hint: 'Multiply molar conductivity slope 108 mS·cm⁻¹·M⁻¹ by 0.050 M.',
        explanation: 'Exact! κ = 108 × 0.050 = 5.40 mS/cm—matching the 0.050 M calibration point on your graph!',
        misconceptions: [
          {
            value: '2160',
            feedback: 'You divided 108 ÷ 0.050—multiply slope × molarity (108 × 0.050 = 5.4 mS/cm)!',
          },
          {
            value: '54',
            feedback: 'Check decimal place: 0.050 is 1/20 of 1.0 M, so 108 ÷ 20 = 5.4 mS/cm.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Distinguish Weak Acid From Dilute Strong Acid',
      prompt: 'Bottle A is labeled **`1.0 M HF(aq)`** (hydrofluoric acid, `~2.6%` ionized in water), and Bottle B is labeled **`0.0010 M HCl(aq)`** (hydrochloric acid, `100%` ionized in water).',
      quizPrompt: 'Which statement accurately classifies "strong/weak" versus "concentrated/dilute" for Bottles A and B?',
      options: [
        {
          id: 'a',
          label: 'Bottle A is a concentrated WEAK electrolyte (mostly intact HF); Bottle B is a dilute STRONG electrolyte (100% H⁺ + Cl⁻)',
          feedback: 'Mastery distinction! Molarity sets concentrated vs. dilute; completeness of dissociation sets strong vs. weak.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Bottle A is a strong electrolyte because 1.0 M is 1,000× higher than 0.0010 M',
          feedback: 'Even at 1.0 M, >97% of HF molecules stay covalently bonded together in reversible equilibrium!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Bottle B turns into a weak electrolyte when diluted with water',
          feedback: 'Diluting HCl actually keeps it 100% dissociated into H⁺ and Cl⁻—it remains a strong electrolyte at any dilution.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Neither conducts electricity because acids are covalent gases when pure',
          feedback: 'Upon dissolving in water, polar HCl ionizes completely via proton transfer to H₂O → H₃O⁺ + Cl⁻!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C5.8
  buildChemistryCourseLesson({
    id: 'chem-c-5-8',
    unitId: 'chem-m5',
    courseCode: 'C5.8',
    title: 'Solution Stoichiometry, Precipitation & Net Ionic Equations',
    subtitle: 'Cross out silent spectator ions and combine n = M · V with limiting reactants to predict precipitates and titrations.',
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'HS-PS1-2',
    prerequisiteIds: ['chem-c-4-7', 'chem-c-5-5'],
    prerequisites: ['Limiting Reactants (C4.7)', 'Molarity (C5.5)'],
    centralQuestion: 'When two water-clear salt solutions mix and instant yellow snow precipitates, what happened to the OTHER two ions in the beaker?',
    interactionSummary: 'Compare NaCl vs. CaCl₂ ion inventories and apply n = M · V_L across balanced net ionic equations.',
    observableOutcome: 'Write balanced molecular, complete ionic, and net ionic equations and solve solution stoichiometry / titration problems.',
    buildDiscover: {
      title: 'Spot Why Ion Identity Matters Beyond Raw Conductivity',
      prompt:
        'Open **2. Different Salt Challenge (`CaCl₂`)** and click **Measure Mystery Runoff Sample B**. See how selective precipitation (e.g. `Ca²⁺ + CO₃²⁻ → CaCO₃(s)` or `Ag⁺ + Cl⁻ → AgCl(s)`) isolates target ions while {{term:electrolyte|spectator ions}} swim unchanged!',
      widget: {
        type: 'chem-lake-calibration',
        initialTab: 'different-salt',
      },
      insightCallout:
        'Alkali cations (Na⁺, K⁺), ammonium (NH₄⁺), and nitrate (NO₃⁻) salts are ALWAYS soluble—making them classic spectator ions!',
    },
    whyItWorks: {
      title: 'Net Ionic Action & M · V Solution Stoichiometry',
      prompt:
        'Cross out aqueous spectator ions unchanged on both sides, and feed `n = M · V_L` directly into mole-ratio stoichiometry:',
      equation: 'Pb²⁺(aq) + 2 I⁻(aq)  →  PbI₂(s)     (K⁺ and NO₃⁻ spectators canceled!)',
      equationCaption: 'After mixing V₁ + V₂, divide any remaining aqueous ion moles by COMBINED total volume (V₁ + V₂)!',
      workedExample: {
        title: 'Titrating Stomach Acid HCl With Diprotic Ba(OH)₂',
        problem: 'What volume of 0.100 M Ba(OH)₂(aq) completely neutralizes 50.0 mL of 0.120 M HCl(aq)? (Net ionic: H⁺ + OH⁻ → H₂O)',
        steps: [
          {
            expression: 'n(H⁺) = 0.120 mol/L × 0.0500 L = 0.00600 mol H⁺',
            explanation: 'Strong acid HCl supplies 0.00600 mol H⁺ requiring 0.00600 mol OH⁻.',
          },
          {
            expression: 'n(Ba(OH)₂) = 0.00600 ÷ 2 = 0.00300 mol  →  V = 0.00300 / 0.100 = 0.0300 L (30.0 mL)',
            explanation: 'Each Ba(OH)₂ delivers TWO OH⁻ ions, cutting required base volume in half!',
          },
        ],
        takeaway: 'Notice blind M₁V₁ = M₂V₂ would have guessed 60.0 mL (2× wrong!)—always include the 2 : 1 reaction mole ratio!',
      },
      goDeeper: {
        title: 'Gravimetric Chloride Analysis & Mohr Oceanographic Titrations',
        formula: 'Ag⁺(aq) + Cl⁻(aq)  →  AgCl(s)     (K_sp = 1.8 × 10⁻¹⁰ at 25 °C)',
        body: 'Before electronic sensors existed, oceanographers standardized global seawater salinity to four significant figures via silver nitrate titration! Because AgCl’s solubility product K_sp = [Ag⁺][Cl⁻] is a minuscule 1.8 × 10⁻¹⁰, over 99.999% of chloride precipitates out right at the equivalence point—turning a trace chromate indicator brick-red (Ag₂CrO₄) on the very next drop of excess Ag⁺!',
        dimensionalOrEngineeringNote: 'For strong acid + strong base neutralization (HCl + NaOH, HNO₃ + KOH), the net ionic equation is ALWAYS the identical H⁺(aq) + OH⁻(aq) → H₂O(l) with ΔH° = −55.8 kJ/mol!',
      },
    },
    yourTurn: {
      title: 'Precipitate Silver Chloride From Seawater',
      prompt:
        'In **`Ag⁺(aq) + Cl⁻(aq) → AgCl(s)`** (`1 : 1` mole ratio), how many **milliliters** of **`0.200 M AgNO₃(aq)`** are required to precipitate all chloride from **`40.0 mL`** of **`0.150 M NaCl(aq)`**?',
      mathInput: {
        prompt: 'Enter volume of 0.200 M AgNO₃ needed (mL):',
        correctAnswer: 30,
        acceptedAnswers: ['30', '30.0'],
        tolerance: 0.2,
        unit: 'mL',
        hint: 'Moles Cl⁻ = 0.150 M × 40.0 mL = 6.00 mmol → needs 6.00 mmol Ag⁺ → divide 6.00 mmol by 0.200 M!',
        explanation: 'Spot on! 6.00 mmol Cl⁻ reacts 1:1 with 6.00 mmol Ag⁺, delivered cleanly by 6.00 ÷ 0.200 = 30.0 mL of AgNO₃(aq).',
        misconceptions: [
          {
            value: '53.3',
            feedback: '0.200 M AgNO₃ is MORE concentrated than 0.150 M NaCl, so you need LESS than 40.0 mL: (0.150 × 40.0) ÷ 0.200 = 30.0 mL!',
          },
          {
            value: '0.03',
            feedback: '0.0300 is in LITERS—convert to milliliters (× 1,000 = 30.0 mL) to match the requested unit!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Identify the True Net Ionic Equation',
      prompt: 'Clear aqueous **sodium carbonate (`Na₂CO₃(aq)`)** mixes with clear aqueous **calcium chloride (`CaCl₂(aq)`)**, instantly forming cloudy white chalk precipitate **`CaCO₃(s)`**.',
      quizPrompt: 'Which equation is the properly balanced NET IONIC equation for this reaction?',
      options: [
        {
          id: 'a',
          label: 'Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)   (Na⁺ and Cl⁻ canceled as unchanged spectator ions)',
          feedback: 'Exact! Only Ca²⁺ and CO₃²⁻ change bonding state; 2 Na⁺(aq) and 2 Cl⁻(aq) remain dissolved before and after.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Na⁺(aq) + Cl⁻(aq) → NaCl(s)',
          feedback: 'Table salt NaCl is highly soluble in water (~6.15 M) and stays completely dissociated as spectator ions!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Na₂CO₃(s) + CaCl₂(s) → CaCO₃(aq) + 2 NaCl(aq)',
          feedback: 'All phase tags are backwards: reactants started (aq) and CaCO₃ precipitated as insoluble (s)!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Ca²⁺(aq) + C⁴⁺(aq) + 3 O²⁻(aq) → CaCO₃(s)',
          feedback: 'Carbonate CO₃²⁻ travels as a single intact covalently bonded polyatomic anion in water.',
          isCorrect: false,
        },
      ],
    },
  }),
];
