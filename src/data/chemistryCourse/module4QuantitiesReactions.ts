import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_4_LESSONS: Lesson[] = [
  // C4.1
  buildChemistryCourseLesson({
    id: 'chem-c-4-1',
    unitId: 'chem-m4',
    courseCode: 'C4.1',
    title: 'Coefficients vs. Subscripts & Atom Inventories',
    subtitle: 'See why 2 H₂O brings two glasses of drinking water whereas H₂O₂ rewrites the molecule into stinging bleach.',
    durationMinutes: 5,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-2-8', 'chem-c-3-2'],
    prerequisites: ['Neutral Ionic Formulas (C2.8)', 'Covalent Electron Sharing (C3.2)'],
    centralQuestion: 'Why may you freely adjust front coefficients when balancing a reaction, yet NEVER touch a single subscript inside a formula?',
    interactionSummary: 'Step front coefficients on H₂ + O₂ → H₂O and watch every atom count scale proportionally without altering molecular identity.',
    observableOutcome: 'Distinguish stoichiometric coefficients from chemical subscripts and tally atoms accurately across parentheses.',
    buildDiscover: {
      title: 'Step Front Coefficients Without Touching Subscripts',
      prompt:
        'Click `+` on `H₂O` from `1` up to `3` on the {{term:mole-stoichiometry|Stoichiometry Bench}}. Watch the front coefficient multiply BOTH hydrogen and oxygen counts while keeping every molecule pure `H₂O`!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'equation-balancer',
        reactionId: 'water-synthesis',
        initialLeftA: 2,
        initialLeftB: 1,
      },
      insightCallout:
        'Subscripts tell you what is stapled INSIDE each bag (H₂O); front coefficients count HOW MANY separate bags sit on the table!',
    },
    whyItWorks: {
      title: 'The Distributive Atom-Counting Rule',
      prompt:
        'A front coefficient `k` multiplies every element inside the formula, and a subscript `q` outside parentheses multiplies everything inside the parentheses:',
      equation: 'Atoms in  k A_m (BC_n)_q   →   A = k·m ,  B = k·q ,  C = k·n·q',
      equationCaption: 'Changing subscripts invents a different chemical; changing front coefficients scales quantity cleanly.',
      workedExample: {
        title: 'Counting Oxygen Atoms in 3 Ca(NO₃)₂',
        problem: 'Count the total calcium, nitrogen, and oxygen atoms represented by 3 Ca(NO₃)₂.',
        steps: [
          {
            expression: 'Inside 1 Ca(NO₃)₂:  1 Ca ,  2 N ,  2 × 3 = 6 O atoms',
            explanation: 'Outside subscript 2 doubles everything inside (NO₃), giving 2 nitrogens and 6 oxygens per unit.',
          },
          {
            expression: 'Multiply by front 3:  3 Ca ,  6 N ,  18 O atoms (27 total)',
            explanation: 'Front coefficient 3 triples every count across all three separate formula units.',
          },
        ],
        takeaway: 'Hands off subscripts once each chemical formula is written truthfully!',
      },
      goDeeper: {
        title: 'Stoichiometric Matrices & Computerized Reaction Audits',
        formula: 'A · ν = 0   (element-by-species matrix times signed stoichiometric vector)',
        body: 'Chemical engineering simulators audit reactions with hundreds of species by building an Element × Species matrix A where each entry a_{ij} is the subscript atom count of element i in molecule j. Conservation of atoms requires the matrix product A · ν = 0, where ν holds negative coefficients for reactants and positive coefficients for products!',
        dimensionalOrEngineeringNote: 'Hydrated crystals use a centered dot—CuSO₄·5H₂O means 5 intact water molecules trapped per 1 CuSO₄ unit (9 total O atoms per unit!).',
      },
    },
    yourTurn: {
      title: 'Tally Oxygen Atoms Across Parentheses & Coefficient',
      prompt:
        'Aluminum sulfate coagulant is written with a front coefficient of **2** as **`2 Al₂(SO₄)₃`**. How many **oxygen (`O`) atoms** in total sit inside **`2 Al₂(SO₄)₃`**?',
      mathInput: {
        prompt: 'Enter total oxygen atoms in 2 Al₂(SO₄)₃:',
        correctAnswer: 24,
        acceptedAnswers: ['24'],
        tolerance: 0,
        unit: 'O atoms',
        hint: 'Inside 1 Al₂(SO₄)₃ there are 3 × 4 = 12 oxygens; then multiply by the front coefficient 2!',
        explanation: 'Spot on! 4 oxygens per sulfate × 3 sulfates per unit × 2 formula units = 24 oxygen atoms total.',
        misconceptions: [
          {
            value: '12',
            feedback: '12 is the oxygen count inside ONE Al₂(SO₄)₃ unit—multiply by the front coefficient 2 to get 24!',
          },
          {
            value: '9',
            feedback: 'Multiply subscripts across parentheses (4 × 3 = 12, then × 2 = 24) rather than adding 4 + 3 + 2.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Catch the Forbidden Subscript Edit',
      prompt: 'While trying to balance `H₂ + O₂ → H₂O`, a student writes **`H₂ + O₂ → H₂O₂`** and announces: *"2 H and 2 O on both sides—balanced!"*',
      quizPrompt: 'Why must a chemist reject H₂ + O₂ → H₂O₂ as a way to balance water synthesis?',
      options: [
        {
          id: 'a',
          label: 'Altering the subscript changed water (H₂O) into a completely different compound—hydrogen peroxide (H₂O₂)!',
          feedback: 'Exact! Burning H₂ in O₂ makes water (2 H₂ + O₂ → 2 H₂O), not hair-bleach antiseptic H₂O₂.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Subscripts must always be prime numbers like 1 or 3',
          feedback: 'Subscripts can be any positive integer (C₆H₁₂O₆!); they simply cannot be edited to force an equation to balance.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'H₂O₂ has 4 oxygen atoms on the right so atoms are still unequal',
          feedback: 'H₂O₂ does have 2 H and 2 O—the fatal flaw is changing the product’s actual chemical identity!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Coefficients are forbidden in synthesis reactions',
          feedback: 'Front coefficients (`2 H₂ + 1 O₂ → 2 H₂O`) are the ONLY valid way to balance any chemical equation.',
          isCorrect: false,
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Cellular Respiration & Photosynthesis Equations',
        bridgeTitle: '6 CO₂ + 6 H₂O Balances Every Carbon in Glucose',
        explanation:
          'Metabolic pathways obey strict coefficient-versus-subscript atom accounting as cells build and burn C₆H₁₂O₆.',
        targetLessonId: 'bio-c-2-3',
      },
    ],
  }),

  // C4.2
  buildChemistryCourseLesson({
    id: 'chem-c-4-2',
    unitId: 'chem-m4',
    courseCode: 'C4.2',
    title: 'Repairing Particle Diagrams & Charge Balance',
    subtitle: 'Spot missing spheres, diatomic pairs, and unbalanced ion charges visually before touching algebra.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-1'],
    prerequisites: ['Coefficients vs. Subscripts (C4.1)'],
    centralQuestion: 'If a reaction diagram shows equal atom counts on both sides yet creates +2 net charge out of +1, is that reaction physically possible?',
    interactionSummary: 'Repair ammonia synthesis and methane combustion in Particle Repair mode until every element balances cleanly.',
    observableOutcome: 'Enforce simultaneous conservation of every element’s atom count AND net electric charge across reaction arrows.',
    buildDiscover: {
      title: 'Repair Ammonia Synthesis (`N₂ + H₂ → NH₃`)',
      prompt:
        'Select `N₂ + H₂` in Particle Repair mode and adjust the coefficients until both `N` and `H` show green checkmarks (`✓`) in lowest whole numbers!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'particle-repair',
        reactionId: 'ammonia-synthesis',
        initialLeftA: 1,
        initialLeftB: 1,
      },
      insightCallout:
        '1 N₂ (2 N atoms) + 3 H₂ (6 H atoms) rearranges cleanly into 2 NH₃ molecules—zero spheres lost or conjured!',
    },
    whyItWorks: {
      title: 'Dual Conservation: Atoms AND Electric Charge',
      prompt:
        'Every valid chemical or ionic equation must satisfy two unbreakable accounting laws simultaneously:',
      equation: '∑ Atoms_left = ∑ Atoms_right     AND     ∑ q_left = ∑ q_right',
      equationCaption: 'In ionic reactions, balanced atoms with mismatched charge means electrons were lost or conjured illegally!',
      workedExample: {
        title: 'Catching a Charge-Broken Ionic Equation',
        problem: 'Why is Cu(s) + Ag⁺(aq) → Cu²⁺(aq) + Ag(s) UNBALANCED even though 1 Cu and 1 Ag appear on both sides?',
        steps: [
          {
            expression: 'Left charge = 0 + (+1) = +1   ≠   Right charge = (+2) + 0 = +2',
            explanation: 'Copper lost 2 electrons to become Cu²⁺, while a single Ag⁺ only caught 1 electron!',
          },
          {
            expression: 'Fix:  Cu(s) + 2 Ag⁺(aq) → Cu²⁺(aq) + 2 Ag(s)   (Charge: +2 = +2 ✓)',
            explanation: 'Doubling Ag⁺ and Ag balances BOTH atoms (1 Cu, 2 Ag) AND net charge (+2 on each side)!',
          },
        ],
        takeaway: 'Always check total net charge right after checking atom counts whenever ions appear!',
      },
      goDeeper: {
        title: 'Diatomic Elements ("BrINClHOF") & Spectator Leftovers in Particle Boxes',
        formula: '7 Diatomics at STP:  Br₂ , I₂ , N₂ , Cl₂ , H₂ , O₂ , F₂',
        body: 'In particle-box drawings, two traps catch students off guard: (1) drawing 2 H₂ as four atoms stuck in one chain (H₄) instead of two separate H–H pairs, and (2) panicking when unbonded reactant molecules appear in the "after" box! In real flasks, if you start with 4 H₂ + 3 O₂, 4 H₂ + 2 O₂ react into 4 H₂O while the extra 1 O₂ pair floats untouched alongside the products.',
        dimensionalOrEngineeringNote: 'Charge conservation flows directly from conservation of electrons—an electron cannot evaporate into thin water!',
      },
    },
    yourTurn: {
      title: 'Balance Charge in Aluminum + Copper(II) Reaction',
      prompt:
        'Solid aluminum (`Al`, `0` charge) reacts with aqueous `Cu²⁺` ions (`+2` each) to form `Al³⁺` ions (`+3` each) and solid copper (`Cu`, `0` charge): `2 Al(s) + k Cu²⁺(aq) → 2 Al³⁺(aq) + k Cu(s)`. What coefficient **k** makes **total electric charge equal** on both sides (`+6 = +6`)?',
      mathInput: {
        prompt: 'Enter coefficient k on Cu²⁺(aq):',
        correctAnswer: 3,
        acceptedAnswers: ['3'],
        tolerance: 0,
        unit: 'Cu²⁺ ions',
        hint: 'Right side has 2 × (+3) = +6 total charge. Each Cu²⁺ carries +2, so solve k × (+2) = +6!',
        explanation: 'Exact! 3 Cu²⁺ ions carry 3 × (+2) = +6 charge, matching 2 Al³⁺ (+6) on the right while transferring 6 electrons cleanly.',
        misconceptions: [
          {
            value: '2',
            feedback: 'k = 2 gives +4 on the left vs +6 on the right! Match total charge: 3 × (+2) = 2 × (+3) = +6.',
          },
          {
            value: '6',
            feedback: '6 is the total positive charge (+6)—divide +6 by the +2 charge per Cu²⁺ ion to get coefficient k = 3!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Read a Reaction Particle Box With Leftovers',
      prompt: 'A "Before" particle box contains **4 `H₂` pairs** (`8 H` spheres) and **3 `O₂` pairs** (`6 O` spheres). Sparking converts all `4 H₂` into **`4 H₂O`** bent molecules (`8 H` and `4 O` spheres).',
      quizPrompt: 'To satisfy strict atom conservation, what ELSE must sit inside the "After" particle box alongside the 4 H₂O molecules?',
      options: [
        {
          id: 'a',
          label: '1 intact unreacted O₂ diatomic pair (accounting for the remaining 2 oxygen spheres)',
          feedback: 'Spot on! 8 H + 6 O entered; 4 H₂O uses 8 H + 4 O, leaving 2 O still bonded as 1 leftover O₂ pair.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Nothing else — excess oxygen spheres vanish once hydrogen runs out',
          feedback: 'Atoms never vanish! Leftover excess reactant molecules remain floating intact in the vessel.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '2 separate unbonded single O atoms floating apart',
          feedback: 'Unreacted oxygen gas stays paired in its stable O=O diatomic form rather than splitting into free radicals.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'The 4 H₂O molecules turn into 2 H₂O₂ + 2 H₂O to absorb the extra oxygen',
          feedback: 'Excess O₂ in ordinary hydrogen combustion stays unreacted O₂ rather than rewriting product identity.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.3
  buildChemistryCourseLesson({
    id: 'chem-c-4-3',
    unitId: 'chem-m4',
    courseCode: 'C4.3',
    title: 'Systematic Balancing of Chemical Equations',
    subtitle: 'Balance unique elements first, polyatomic ion teams together, and pure O₂ dead last.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-2'],
    prerequisites: ['Repairing Particle Diagrams (C4.2)'],
    centralQuestion: 'Why does saving pure O₂ for dead last turn messy combustion equations from frustrating guesswork into a calm 30-second routine?',
    interactionSummary: 'Balance CH₄ + O₂ → CO₂ + H₂O on the Equation Balancer and verify lowest whole-number coefficients.',
    observableOutcome: 'Balance synthesis, decomposition, replacement, and hydrocarbon combustion equations in lowest whole numbers.',
    buildDiscover: {
      title: 'Balance Kitchen Stove Methane Combustion',
      prompt:
        'Select `CH₄ + O₂` on the **Equation Balancer**. Balance `C` first (`1 CO₂`), `H` second (`2 H₂O`), and pure `O₂` dead last (`2 O₂`)—watching all three element tallies turn green!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'equation-balancer',
        reactionId: 'methane-combustion',
        initialLeftA: 1,
        initialLeftB: 1,
      },
      insightCallout:
        'Why save pure O₂ for last? Changing the front number on pure O₂ adjusts ONLY oxygen without messing up C or H!',
    },
    whyItWorks: {
      title: 'Combustion Balancing & Clearing Half-Fractions',
      prompt:
        'For any hydrocarbon `C_x H_y` burning in `O₂`, carbon goes into `x CO₂`, hydrogen goes into `(y/2) H₂O`, and if `O₂` lands on a `.5` half-fraction, double every coefficient!',
      equation: 'C_x H_y  +  (x + y/4) O₂   →   x CO₂  +  (y/2) H₂O',
      equationCaption: 'Always reduce final coefficients to the smallest set of whole-number integers.',
      workedExample: {
        title: 'Clearing the 7/2 Fraction in Ethane Combustion (C₂H₆ + O₂)',
        problem: 'Balance C₂H₆ + O₂ → CO₂ + H₂O in lowest whole-number coefficients.',
        steps: [
          {
            expression: '1 C₂H₆ + (7/2) O₂  →  2 CO₂ + 3 H₂O   (2×2 + 3×1 = 7 O on right)',
            explanation: '2 carbons make 2 CO₂; 6 hydrogens make 3 H₂O; 7 oxygens on the right need 7/2 O₂ pairs.',
          },
          {
            expression: 'Double everything × 2:   2 C₂H₆ + 7 O₂  →  4 CO₂ + 6 H₂O',
            explanation: 'Check: 4 C = 4 C ✓, 12 H = 12 H ✓, 14 O = 8 + 6 = 14 O ✓ in lowest whole numbers!',
          },
        ],
        takeaway: 'Temporary half-fractions like 7/2 on diatomic O₂ are a chemist’s secret speed-hack—just multiply through by 2 at the end!',
      },
      goDeeper: {
        title: 'Bundling Intact Polyatomic Ions in Double-Replacement Reactions',
        formula: 'Al₂(SO₄)₃ + 3 Ca(OH)₂  →  2 Al(OH)₃ + 3 CaSO₄',
        body: 'Notice oxygen appears in ALL FOUR formulas above! Instead of counting 18 individual oxygen spheres one by one, spot that sulfate (SO₄²⁻) and hydroxide (OH⁻) cross the arrow completely unbroken: 3 sulfates on left → put 3 in front of CaSO₄; 3 calciums → put 3 in front of Ca(OH)₂ (giving 6 hydroxides); 2 aluminums + 6 hydroxides → put 2 in front of Al(OH)₃. Done in 15 seconds!',
        dimensionalOrEngineeringNote: 'Check GCD = 1 at the end: 4 H₂ + 2 O₂ → 4 H₂O is atom-conserved, but standard convention divides by 2 → 2 H₂ + O₂ → 2 H₂O.',
      },
    },
    yourTurn: {
      title: 'Balance Barbecue Propane Combustion',
      prompt:
        'Campfire and grill **propane (`C₃H₈`)** burns cleanly in oxygen: **`1 C₃H₈ + k O₂ → 3 CO₂ + 4 H₂O`**. Count the total oxygen atoms on the right (`3 CO₂ + 4 H₂O`), then enter the whole-number coefficient **k** needed in front of **`O₂`**!',
      mathInput: {
        prompt: 'Enter O₂ coefficient k in C₃H₈ + k O₂ → 3 CO₂ + 4 H₂O:',
        correctAnswer: 5,
        acceptedAnswers: ['5'],
        tolerance: 0,
        unit: 'O₂ molecules',
        hint: 'Right side has (3 × 2) + (4 × 1) = 6 + 4 = 10 oxygen atoms. Divide 10 by 2 atoms per O₂!',
        explanation: 'Nailed it! 3 CO₂ (6 O) + 4 H₂O (4 O) = 10 oxygen atoms, balanced cleanly by k = 5 O₂ molecules.',
        misconceptions: [
          {
            value: '10',
            feedback: '10 is the total number of O ATOMS on the right—each O₂ molecule brings 2 oxygens, so k = 10 ÷ 2 = 5!',
          },
          {
            value: '7',
            feedback: 'Remember CO₂ has TWO oxygens per molecule: (3 × 2) + (4 × 1) = 10 O atoms → 5 O₂.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Balance Iron Thermite / Rust Synthesis',
      prompt: 'Solid iron (`Fe`) reacts with diatomic oxygen gas (`O₂`) to form iron(III) oxide (`Fe₂O₃`).',
      quizPrompt: 'Which equation is balanced in lowest whole-number coefficients?',
      options: [
        {
          id: 'a',
          label: '4 Fe + 3 O₂ → 2 Fe₂O₃   (4 Fe and 6 O on both sides)',
          feedback: 'Exact! Least common multiple of O₂ (2) and O₃ (3) is 6 oxygens → 3 O₂ and 2 Fe₂O₃, requiring 4 Fe.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '2 Fe + O₃ → Fe₂O₃   (convert diatomic oxygen into ozone)',
          feedback: 'Atmospheric oxygen is O₂, not ozone O₃—never rewrite reactant formulas to avoid coefficients!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '8 Fe + 6 O₂ → 4 Fe₂O₃   (lowest whole-number standard form)',
          feedback: 'Every coefficient in 8 : 6 : 4 is divisible by 2, so reduce to 4 : 3 : 2.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '2 Fe + 3 O₂ → 2 FeO₃   (alter product subscript)',
          feedback: 'Iron(III) oxide has formula Fe₂O₃; changing subscripts to FeO₃ invents a nonexistent compound.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.4 — Must include exact 2019 SI Avogadro constant 6.02214076
  buildChemistryCourseLesson({
    id: 'chem-c-4-4',
    unitId: 'chem-m4',
    courseCode: 'C4.4',
    title: 'The Mole & Avogadro’s Counting Bundle',
    subtitle: 'Understand why chemists count invisible atoms in bundles of 6.02214076 × 10²³ so amu scales straight into grams.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-2-3', 'chem-c-4-3'],
    prerequisites: ['Isotopes & Atomic Mass (C2.3)', 'Systematic Balancing (C4.3)'],
    centralQuestion: 'Why did chemists pick the wild-looking number 6.022 × 10²³ for 1 mole instead of a round 10²⁰ or 10²⁵?',
    interactionSummary: 'Scale molecular reaction ratios up from single molecules to full laboratory moles on the Stoichiometry Bench.',
    observableOutcome: 'Convert fluently between moles n and elementary entity counts N using Avogadro’s constant N_A.',
    buildDiscover: {
      title: 'Scale Particle Ratios Up to Macroscopic Moles',
      prompt:
        'Look at balanced `2 H₂ + 1 O₂ → 2 H₂O` on the bench: whether you react **2 molecules** or **2 {{term:mole-stoichiometry|moles}}** (`2 × 6.022 × 10²³` molecules), the `2 : 1 : 2` count ratio is identical!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'equation-balancer',
        reactionId: 'water-synthesis',
        initialLeftA: 2,
        initialLeftB: 1,
      },
      insightCallout:
        '1 dozen = 12 items; 1 mole = 6.022 × 10²³ items—chosen so 1 mole of ¹²C atoms (12 u each) weighs 12.00 grams!',
    },
    whyItWorks: {
      title: 'Counting Entities & Subscript Mole Multipliers',
      prompt:
        'Multiply moles `n` by Avogadro’s constant `N_A` to count individual particles—and remember subscripts count moles of atoms per mole of molecules:',
      equation: 'N  =  n · N_A       (N_A = 6.02214076 × 10²³ mol⁻¹)',
      equationCaption: '1 mol of H₂O molecules contains 1 mol O atoms and 2 mol H atoms (= 3 mol total atoms!).',
      workedExample: {
        title: 'Counting Molecules and Hydrogen Atoms in 0.50 mol CH₄',
        problem: 'A balloon holds 0.50 mol of methane gas (CH₄). How many CH₄ molecules and how many individual H atoms are inside?',
        steps: [
          {
            expression: 'N_CH₄ = 0.50 mol × (6.022 × 10²³ mol⁻¹) = 3.01 × 10²³ molecules',
            explanation: 'Half a mole of anything is half of 6.022 × 10²³, or 3.01 × 10²³ methane molecules.',
          },
          {
            expression: 'n_H = 0.50 mol CH₄ × 4 H/CH₄ = 2.0 mol H atoms (= 1.20 × 10²⁴ H atoms)',
            explanation: 'Each CH₄ carries 4 hydrogen atoms, quadrupling the atom count!',
          },
        ],
        takeaway: 'Equal moles mean equal PARTICLE COUNTS—never equal gram masses (1 dozen bowling balls ≠ 1 dozen ping-pong balls in weight!).',
      },
      goDeeper: {
        title: 'The 2019 SI Redefinition of the Mole via Silicon Crystal Spheres',
        formula: 'N_A = 6.02214076 × 10²³ mol⁻¹   (exact by 2019 SI definition)',
        body: 'Until May 2019, 1 mole was defined as the number of atoms in 0.012 kg of carbon-12, tying Avogadro’s number to a physical metal kilogram artifact in Paris. Metrologists polished ultra-pure ²⁸Si single crystals into the roundest spheres on Earth and used X-ray interferometry to count crystal lattice planes directly—fixing Avogadro’s constant to the exact integer-scaled value 6.02214076 × 10²³ mol⁻¹ forever!',
        dimensionalOrEngineeringNote: 'Notice 1 u × N_A ≈ 1.000 g/mol—that exact bridge is why every atomic weight on the periodic table reads in BOTH u/atom and g/mol!',
      },
    },
    yourTurn: {
      title: 'Count Total Moles of Ions in Dissolved CaCl₂',
      prompt:
        'Each formula unit of **calcium chloride (`CaCl₂`)** contains **1 `Ca²⁺` ion** and **2 `Cl⁻` ions** (`3` ions total per unit). If you dissolve **2.5 moles** of `CaCl₂` completely in water, how many **total moles of free ions** (`Ca²⁺ + Cl⁻` combined) are swimming in the beaker?',
      mathInput: {
        prompt: 'Enter total moles of ions from 2.5 mol CaCl₂:',
        correctAnswer: 7.5,
        acceptedAnswers: ['7.5', '7.50'],
        tolerance: 0.05,
        unit: 'mol ions',
        hint: 'Multiply 2.5 mol CaCl₂ by 3 ions released per formula unit (1 Ca²⁺ + 2 Cl⁻).',
        explanation: 'Spot on! 2.5 mol Ca²⁺ + 5.0 mol Cl⁻ = 7.5 moles of free aqueous ions!',
        misconceptions: [
          {
            value: '5',
            feedback: '5.0 mol counts only the Cl⁻ ions (2.5 × 2)—remember to add the 2.5 mol of Ca²⁺ cations too (total = 7.5 mol)!',
          },
          {
            value: '2.5',
            feedback: 'CaCl₂ splits into 3 ions per formula unit (1 Ca²⁺ + 2 Cl⁻), tripling total mole count in solution.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Compare 1.0 Mole of Helium vs. 1.0 Mole of Lead',
      prompt: 'Cup A holds **1.00 mole of helium gas (`He`, `4.00 g/mol`)** in a balloon, and Cup B holds **1.00 mole of solid lead shot (`Pb`, `207.2 g/mol`)**.',
      quizPrompt: 'How do the atom count and gram mass compare between 1.00 mol He and 1.00 mol Pb?',
      options: [
        {
          id: 'a',
          label: 'Both contain the exact same 6.022 × 10²³ atoms, while Pb weighs 207.2 g vs. 4.00 g for He',
          feedback: 'Crystal clear! One mole fixes the exact count of atoms while each Pb atom weighs ~52× more than each He atom.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Both weigh the same grams, so tiny He must contain 52× more atoms than heavy Pb',
          feedback: 'That confuses "1 gram of each" with "1 mole of each"—equal moles always have equal atom counts!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Lead contains more atoms because solids pack tighter than gases',
          feedback: 'Packing density changes volume (cm³), never how many items are in 1.00 mole!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Helium has 2× as many atoms because all gases are diatomic',
          feedback: 'Noble gases (He, Ne, Ar) travel as single monatomic atoms, NOT diatomic pairs!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.5
  buildChemistryCourseLesson({
    id: 'chem-c-4-5',
    unitId: 'chem-m4',
    courseCode: 'C4.5',
    title: 'Molar Mass (g/mol) & Weighing Invisible Molecules',
    subtitle: 'Turn every digital gram balance into a molecule counter using periodic-table formula weights.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-4'],
    prerequisites: ['The Mole & Avogadro’s Bundle (C4.4)'],
    centralQuestion: 'How does an ordinary $25 digital kitchen or lab balance let you scoop out an exact desired number of trillions of molecules?',
    interactionSummary: 'Compare molecular formulas across CH₄, CO₂, H₂O, and NH₃ while translating between grams and moles.',
    observableOutcome: 'Sum formula molar masses M (g/mol) and convert bidirectionally between mass m (g) and chemical amount n (mol).',
    buildDiscover: {
      title: 'Sum Atomic Weights Across Reaction Formulas',
      prompt:
        'With **`CH₄ + O₂`** (`1 CH₄ + 2 O₂ → 1 CO₂ + 2 H₂O`) selected below, compare molecule counts against {{term:molar-mass|molar masses}} (`CH₄ = 16 g/mol`, `O₂ = 32 g/mol`, `CO₂ = 44 g/mol`, `H₂O = 18 g/mol`)!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'equation-balancer',
        reactionId: 'methane-combustion',
        initialLeftA: 1,
        initialLeftB: 2,
      },
      insightCallout:
        'Check mass conservation in grams: 16 g CH₄ + 2(32 g) O₂ = 80 g in  →  44 g CO₂ + 2(18 g) H₂O = 80 g out!',
    },
    whyItWorks: {
      title: 'The Two-Way Mass–Mole Bridge (n = m / M)',
      prompt:
        'Sum every atom’s periodic-table mass to get molar mass `M` in `g/mol`, then divide grams by `M` to get moles (or multiply moles by `M` to get grams):',
      equation: 'n  =  m / M       ⟺       m  =  n · M',
      equationCaption: 'Units check themselves: g ÷ (g/mol) = mol, and mol × (g/mol) = g!',
      workedExample: {
        title: 'Weighing Out Dry Ice (CO₂) in Moles',
        problem: 'Given C = 12.0 g/mol and O = 16.0 g/mol, how many moles of CO₂ are in a 22.0 g dry-ice pellet?',
        steps: [
          {
            expression: 'M(CO₂) = 12.0 + 2(16.0) = 44.0 g/mol',
            explanation: 'Add 1 carbon plus 2 oxygens to find the mass of 1.00 mole of CO₂.',
          },
          {
            expression: 'n = m / M = 22.0 g ÷ 44.0 g/mol = 0.500 mol CO₂',
            explanation: '22.0 g is half of 44.0 g/mol, so the pellet holds 0.500 mol (3.01 × 10²³ CO₂ molecules).',
          },
        ],
        takeaway: 'Keep units written on every number—if grams don’t cancel, you multiplied when you meant to divide!',
      },
      goDeeper: {
        title: 'Combustion Elemental Analysis: Finding Empirical Formulas of New Drugs',
        formula: 'Mass % E = (a · M_E / M_compound) × 100%',
        body: 'When organic chemists isolate a brand-new rainforest natural product, how do they discover its formula? Burning a tiny 2.00 mg crystal in pure O₂ converts all carbon into CO₂ (weighed in an absorber) and all hydrogen into H₂O! Converting CO₂ grams → C moles and H₂O grams → H moles immediately reveals the lowest whole-number C : H : O empirical ratio.',
        dimensionalOrEngineeringNote: 'Remember M depends on formula subscripts ONLY—never include front balancing coefficients when computing a substance’s molar mass M!',
      },
    },
    yourTurn: {
      title: 'Convert Grams of Water to Moles',
      prompt:
        'Using `H = 1.0 g/mol` and `O = 16.0 g/mol`, pure water (`H₂O`) has molar mass **`M = 18.0 g/mol`**. How many **moles of `H₂O`** are in a **54.0 g** sip of pure water?',
      mathInput: {
        prompt: 'Enter moles of H₂O in 54.0 g:',
        correctAnswer: 3,
        acceptedAnswers: ['3', '3.0', '3.00'],
        tolerance: 0.03,
        unit: 'mol',
        hint: 'Divide sample mass m = 54.0 g by molar mass M = 18.0 g/mol.',
        explanation: 'Exact! n = 54.0 g ÷ 18.0 g/mol = 3.00 moles of H₂O (~1.81 × 10²⁴ water molecules in one sip!).',
        misconceptions: [
          {
            value: '972',
            feedback: '972 came from multiplying 54.0 × 18.0 (giving g²/mol)—divide grams by g/mol so grams cancel!',
          },
          {
            value: '0.33',
            feedback: 'You divided M ÷ m (18 ÷ 54)—use n = m ÷ M (54.0 ÷ 18.0 = 3.00 mol)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Find Which Sample Holds the MOST Molecules',
      prompt: 'Four sealed flasks at your bench each contain **exactly 10.0 grams** of a pure gas: `H₂ (2 g/mol)`, `CH₄ (16 g/mol)`, `N₂ (28 g/mol)`, and `CO₂ (44 g/mol)`.',
      quizPrompt: 'Which 10.0-gram flask contains the GREATEST number of gas molecules?',
      options: [
        {
          id: 'a',
          label: '10.0 g of H₂ (5.0 mol) — smallest molar mass M packs the most moles into 10.0 grams!',
          feedback: 'Sharp reasoning! Because n = m / M, dividing fixed 10.0 g by tiny 2.0 g/mol yields 5.0 moles (far beating 0.23 mol CO₂).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '10.0 g of CO₂ (0.23 mol) — heaviest molar mass means the most molecules',
          feedback: 'Heavier individual molecules mean FEWER of them are needed to reach 10.0 grams!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'All four flasks hold identical molecule counts because all four weigh 10.0 g',
          feedback: 'Equal GRAMS ≠ equal MOLES! Ten grams of ping-pong balls holds far more balls than ten grams of bowling balls.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '10.0 g of CH₄ because each molecule has 5 atoms',
          feedback: 'The question asks for molecule count: 10.0 g CH₄ is only 0.625 mol molecules vs. 5.0 mol H₂ molecules (even in total atoms, 5.0 × 2 = 10 mol H beats 0.625 × 5 = 3.1 mol!).',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.6
  buildChemistryCourseLesson({
    id: 'chem-c-4-6',
    unitId: 'chem-m4',
    courseCode: 'C4.6',
    title: 'Crossing the Mole Bridge: Reaction Stoichiometry',
    subtitle: 'Translate reactant grams into product grams safely via Grams A → Moles A → Moles B → Grams B.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-3', 'chem-c-4-5'],
    prerequisites: ['Systematic Balancing (C4.3)', 'Molar Mass (C4.5)'],
    centralQuestion: 'In 2 H₂ + O₂ → 2 H₂O, why does mixing 20 g of H₂ with 10 g of O₂ fail completely despite the 2 : 1 front ratio?',
    interactionSummary: 'Verify balanced mole ratios on ammonia synthesis (N₂ + 3 H₂ → 2 NH₃) and step across the 3-stage Mole Bridge.',
    observableOutcome: 'Calculate stoichiometric moles and masses across balanced chemical equations using dimensional analysis.',
    buildDiscover: {
      title: 'Lock In the 1 : 3 : 2 Ammonia Recipe (`N₂ + 3 H₂ → 2 NH₃`)',
      prompt:
        'Select `N₂ + H₂` on the Equation Balancer and set `1 N₂ + 3 H₂ → 2 NH₃`. Every **3 moles of H₂** consumed builds **2 moles of NH₃**!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'equation-balancer',
        reactionId: 'ammonia-synthesis',
        initialLeftA: 1,
        initialLeftB: 3,
      },
      insightCallout:
        'Balanced equations speak STRICTLY in moles, never raw grams—always cross the arrow in moles!',
    },
    whyItWorks: {
      title: 'The Three-Step Mole Bridge',
      prompt:
        'To predict substance `B` from substance `A` in `a A → b B`, walk across the balanced coefficient ratio `(b mol B / a mol A)`:',
      equation: 'm_B  =  (m_A / M_A)  ×  (b / a)  ×  M_B',
      equationCaption: 'Step 1: Grams A → Moles A   |   Step 2: Mole Ratio (b / a)   |   Step 3: Moles B → Grams B.',
      workedExample: {
        title: 'Making Rocket Water From 4.0 g of Hydrogen',
        problem: 'In 2 H₂ + O₂ → 2 H₂O, how many grams of O₂ (32.0 g/mol) react completely with 4.0 g of H₂ (2.0 g/mol)?',
        steps: [
          {
            expression: 'n(H₂) = 4.0 g ÷ 2.0 g/mol = 2.0 mol H₂',
            explanation: 'Convert starting grams of H₂ to moles first.',
          },
          {
            expression: 'n(O₂) = 2.0 mol H₂ × (1 mol O₂ / 2 mol H₂) = 1.0 mol O₂  →  32.0 g O₂',
            explanation: '4.0 g H₂ + 32.0 g O₂ = 36.0 g H₂O! Notice 1 : 8 by mass is 2 : 1 by moles!',
          },
        ],
        takeaway: 'Never multiply gram masses directly by coefficients without converting to moles first.',
      },
      goDeeper: {
        title: 'Apollo 13’s Lithium Hydroxide CO₂ Scrubber Stoichiometry',
        formula: '2 LiOH(s) + CO₂(g)  →  Li₂CO₃(s) + H₂O(l)',
        body: 'Three astronauts aboard Apollo 13 exhaled ~3.0 kg (~68 mol) of toxic CO₂ per day inside their crippled Lunar Module. Mission Control engineers used exact 2 : 1 mole-bridge stoichiometry (2 mol LiOH × 23.95 g/mol = 47.9 g LiOH per 44.0 g CO₂) to verify how many hours each square Command Module LiOH canister would keep cabin CO₂ survivable after taping the famous mailbox adapter together!',
        dimensionalOrEngineeringNote: 'Notice moles DO NOT have to stay conserved across an arrow (1 N₂ + 3 H₂ = 4 mol gas → 2 NH₃ = 2 mol gas), whereas total atoms and total grams ALWAYS stay conserved!',
      },
    },
    yourTurn: {
      title: 'Predict Ammonia Moles From Hydrogen Moles',
      prompt:
        'In the balanced Haber synthesis **`N₂ + 3 H₂ → 2 NH₃`**, a reactor consumes **9.0 moles of `H₂`** completely (with plenty of `N₂` available). How many **moles of ammonia (`NH₃`)** are produced?',
      mathInput: {
        prompt: 'Enter moles of NH₃ produced from 9.0 mol H₂:',
        correctAnswer: 6,
        acceptedAnswers: ['6', '6.0', '6.00'],
        tolerance: 0.05,
        unit: 'mol NH₃',
        hint: 'Multiply 9.0 mol H₂ by the balanced mole ratio (2 mol NH₃ / 3 mol H₂).',
        explanation: 'Spot on! 9.0 mol H₂ × (2 mol NH₃ / 3 mol H₂) = 6.0 moles of NH₃.',
        misconceptions: [
          {
            value: '13.5',
            feedback: 'You inverted the mole ratio (× 3/2 instead of × 2/3)—check units so "mol H₂" cancels on the bottom!',
          },
          {
            value: '9',
            feedback: 'Check the front coefficients: 3 moles of H₂ form 2 moles of NH₃ (not 1:1).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Size an Airbag Gas Generator',
      prompt: 'Car airbags inflate in 30 milliseconds via **`2 NaN₃(s) → 2 Na(s) + 3 N₂(g)`**, where sodium azide has molar mass `M(NaN₃) = 65.0 g/mol`.',
      quizPrompt: 'If an airbag igniter decomposes 130.0 g (2.00 mol) of NaN₃, how many moles of N₂ gas inflate the bag?',
      options: [
        {
          id: 'a',
          label: '3.00 moles of N₂(g) — 2.00 mol NaN₃ × (3 mol N₂ / 2 mol NaN₃)',
          feedback: 'Exact! 130.0 g ÷ 65.0 g/mol = 2.00 mol NaN₃, which yields 3.00 mol N₂ (~73 liters at room conditions!).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '2.00 moles of N₂(g) — moles out must always equal starting moles in',
          feedback: '2 moles of solid NaN₃ decompose into 2 mol Na + 3 mol N₂ (5 total product moles—moles are not conserved, atoms are!).',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '195.0 moles of N₂(g) — multiply 130.0 g directly by 3/2',
          feedback: 'Never apply mole ratios directly to raw grams—divide 130.0 g by 65.0 g/mol first!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '1.33 moles of N₂(g) — multiply 2.00 mol by (2 / 3)',
          feedback: 'Put desired species N₂ on top and starting NaN₃ on bottom: × (3 mol N₂ / 2 mol NaN₃) = 3.00 mol.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.7
  buildChemistryCourseLesson({
    id: 'chem-c-4-7',
    unitId: 'chem-m4',
    courseCode: 'C4.7',
    title: 'Limiting Reactants & Unreacted Leftovers',
    subtitle: 'Find which ingredient runs out first and shuts down the reaction factory—even when its starting number looks bigger!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-6'],
    prerequisites: ['Reaction Stoichiometry (C4.6)'],
    centralQuestion: 'In 2 H₂ + O₂ → 2 H₂O, why can 6 molecules of H₂ STILL be the limiting reactant even when you only put in 5 molecules of O₂?',
    interactionSummary: 'Slide starting H₂ and O₂ counts on the Limiting Reactant Bench to track products formed and exact leftovers.',
    observableOutcome: 'Identify the limiting reactant via n_i / ν_i, compute product yield, and determine leftover excess reactant.',
    buildDiscover: {
      title: 'Test 6 H₂ + 5 O₂ on the Limiting Reactant Bench',
      prompt:
        'Slide starting `H₂` to **6** and starting `O₂` to **5**. Watch **H₂** become the {{term:limiting-reactant|limiting reactant}} even though `6 > 5`—because the recipe burns `H₂` twice as fast as `O₂`!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'limiting-reactant',
        reactionId: 'water-synthesis',
        initialLeftA: 6,
        initialLeftB: 5,
      },
      insightCallout:
        '6 H₂ uses only 3 O₂ to build 6 H₂O—leaving 5 − 3 = 2 O₂ molecules floating untouched!',
    },
    whyItWorks: {
      title: 'Reaction Cycles (ξ = min(n_i / ν_i)) Decide the Winner',
      prompt:
        'Divide each reactant’s moles `n_i` by its balanced front coefficient `ν_i` to count how many full reaction cycles each ingredient can fund:',
      equation: 'ξ_max  =  min( n_A / ν_A  ,  n_B / ν_B )',
      equationCaption: 'Smallest cycle count = Limiting Reactant! Multiply ξ_max by product coefficient ν_P to get product moles.',
      workedExample: {
        title: 'Finding Limiter & Leftovers in N₂ + 3 H₂ → 2 NH₃',
        problem: 'You mix 5.0 mol N₂ with 9.0 mol H₂. Identify the limiting reactant, moles of NH₃ formed, and moles of excess reactant left over.',
        steps: [
          {
            expression: 'Cycles:  N₂ gives 5.0 / 1 = 5.0   |   H₂ gives 9.0 / 3 = 3.0  (Smaller → H₂ limits!)',
            explanation: 'Even though 9.0 mol H₂ > 5.0 mol N₂, H₂ is consumed 3× faster and runs out at ξ_max = 3.0 cycles!',
          },
          {
            expression: 'NH₃ formed = 3.0 × 2 = 6.0 mol   |   Leftover N₂ = 5.0 − 3.0(1) = 2.0 mol',
            explanation: '3.0 cycles consume 3.0 mol N₂, leaving 2.0 mol unreacted N₂ in the tank.',
          },
        ],
        takeaway: 'NEVER pick the limiting reactant from smaller raw grams or smaller raw moles—always divide moles by coefficient first!',
      },
      goDeeper: {
        title: 'Extent of Reaction ξ (De Donder’s Universal Variable)',
        formula: 'n_i(ξ) = n_{i,0} + ν_i · ξ     (reactants ν_i < 0 ; products ν_i > 0)',
        body: 'Belgian physicist Théophile De Donder unified all stoichiometry into one clean progress variable called the "extent of reaction" ξ (in moles). As ξ advances from 0 upward, every species changes linearly along n_i(ξ) = n_{i,0} + ν_i·ξ until the first reactant hits n_i = 0 at ξ_max = n_{L,0} / |ν_L|—stopping irreversible reaction progress dead in its tracks!',
        dimensionalOrEngineeringNote: 'Pharmaceutical plants deliberately add a cheap reagent in excess so 99.9% of a costly chiral intermediate is driven completely to product.',
      },
    },
    yourTurn: {
      title: 'Compute Maximum Water Moles From Mixed Gases',
      prompt:
        'A fuel-cell chamber mixes **8.0 moles of `H₂`** with **3.0 moles of `O₂`** according to **`2 H₂ + 1 O₂ → 2 H₂O`**. Check which gas runs out first (`8.0/2 = 4.0` cycles vs `3.0/1 = 3.0` cycles!), then enter the **maximum moles of `H₂O`** formed.',
      mathInput: {
        prompt: 'Enter maximum moles of H₂O formed:',
        correctAnswer: 6,
        acceptedAnswers: ['6', '6.0', '6.00'],
        tolerance: 0.05,
        unit: 'mol H₂O',
        hint: 'O₂ limits at 3.0 cycles (consuming 6.0 mol H₂ and all 3.0 mol O₂) → 3.0 × 2 = 6.0 mol H₂O!',
        explanation: 'Spot on! All 3.0 mol O₂ reacts with 6.0 mol H₂ to form 6.0 mol H₂O (leaving 2.0 mol H₂ unburned).',
        misconceptions: [
          {
            value: '8',
            feedback: '8.0 mol H₂ COULD make 8.0 mol H₂O if you had 4.0 mol O₂—but O₂ runs out after 3.0 mol (making 6.0 mol H₂O)!',
          },
          {
            value: '3',
            feedback: '3.0 is the number of reaction cycles (and O₂ moles)—multiply by H₂O’s front coefficient 2 to get 6.0 mol H₂O!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Count Leftover Molecules After Complete Reaction',
      prompt: 'In **`CH₄ + 2 O₂ → CO₂ + 2 H₂O`**, you seal **3.0 moles of `CH₄`** with **4.0 moles of `O₂`** and ignite the mixture to completion.',
      quizPrompt: 'Which reactant limits the reaction, and what sits inside the flask afterward?',
      options: [
        {
          id: 'a',
          label: 'O₂ limits (4.0/2 = 2.0 cycles) → forms 2.0 mol CO₂, 4.0 mol H₂O, plus 1.0 mol unreacted CH₄',
          feedback: 'Exact accounting! 4.0 mol O₂ burns 2.0 mol CH₄, leaving 3.0 − 2.0 = 1.0 mol excess CH₄ untouched.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'CH₄ limits because 3.0 mol is smaller than 4.0 mol → forms 3.0 mol CO₂',
          feedback: 'Classic raw-moles trap! Because O₂ requires coefficient 2, 3.0 mol CH₄ would need 6.0 mol O₂—so O₂ runs out first!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Both vanish completely to form 3.5 mol CO₂',
          feedback: 'Non-stoichiometric 3 : 4 starting mix cannot consume both reactants when the recipe demands 1 : 2.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'O₂ limits → forms 4.0 mol CO₂ and 4.0 mol H₂O',
          feedback: 'Check the 1 : 2 ratio between CO₂ and O₂: 4.0 mol O₂ produces 2.0 mol CO₂, not 4.0 mol.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C4.8
  buildChemistryCourseLesson({
    id: 'chem-c-4-8',
    unitId: 'chem-m4',
    courseCode: 'C4.8',
    title: 'Theoretical Yield, Actual Recovery & Percent Yield',
    subtitle: 'Score real laboratory product recovery honestly against your limiting-reactant paper ceiling.',
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-4-7'],
    prerequisites: ['Limiting Reactants & Leftovers (C4.7)'],
    centralQuestion: 'Why do real chemical syntheses rarely hit 100.0% recovery—and what mistake happened if a student reports 109% yield?',
    interactionSummary: 'Compute theoretical ceiling on the Limiting Reactant Bench and compare against realistic isolated product yields.',
    observableOutcome: 'Calculate theoretical yield, actual yield, and percent yield, and diagnose causes of <100% and >100% lab yields.',
    buildDiscover: {
      title: 'Anchor Theoretical Yield to the Limiting Reactant',
      prompt:
        'Test `N₂ + H₂` in Limiting Reactant mode (`2 N₂ + 6 H₂ → 4 NH₃`). That maximum `4 NH₃` count is your **100% theoretical ceiling**—real reactors recover a smaller **actual yield**!',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'limiting-reactant',
        reactionId: 'ammonia-synthesis',
        initialLeftA: 2,
        initialLeftB: 6,
      },
      insightCallout:
        'Apparent yield > 100% NEVER means you beat Lavoisier—it means your crystals are still wet with water or impure!',
    },
    whyItWorks: {
      title: 'Scoring Percent Yield & Multi-Step Synthesis',
      prompt:
        'Compare physically isolated pure product (`Actual`) against the stoichiometry ceiling set by the limiting reactant (`Theoretical`) in matching units:',
      equation: '% Yield  =  (Actual Yield / Theoretical Yield) × 100%',
      equationCaption: 'Both numerator and denominator must refer to the SAME product in matching units (g/g or mol/mol).',
      workedExample: {
        title: 'Aspirin Synthesis Recovery Audit',
        problem: 'Stoichiometry from your limiting salicylic acid predicts 5.00 g of pure aspirin (theoretical yield). After filtering and drying, you weigh 4.25 g of white crystals. Compute % yield.',
        steps: [
          {
            expression: 'Ratio = 4.25 g actual ÷ 5.00 g theoretical = 0.850',
            explanation: '0.75 g stayed dissolved in cold rinse water or reacted into minor side products.',
          },
          {
            expression: '% Yield = 0.850 × 100% = 85.0%',
            explanation: '85.0% is a crisp single-step organic crystallization recovery.',
          },
        ],
        takeaway: 'Across multi-step syntheses, fractional yields multiply: two 80% steps give 0.80 × 0.80 = 64% overall!',
      },
      goDeeper: {
        title: 'Green Chemistry’s Atom Economy vs. Percent Yield',
        formula: '% Atom Economy = (M_desired product / ∑ M_all reactants) × 100%',
        body: 'In 1991, chemist Barry Trost pointed out a blind spot in % yield: a reaction can achieve 99% yield yet still dump 80% of its starting reactant mass into toxic waste salts! "Atom Economy" measures what fraction of all reactant atoms end up built into the desired product molecule (synthesis A + B → AB has 100% atom economy!). Modern pharmaceutical synthesis optimizes both high % yield and high atom economy.',
        dimensionalOrEngineeringNote: 'A 10-step drug synthesis averaging 80% per step delivers only 0.80¹⁰ = 10.7% overall yield—driving chemists to invent short catalytic routes!',
      },
    },
    yourTurn: {
      title: 'Calculate Laboratory Percent Yield',
      prompt:
        'Your limiting-reactant calculation predicts a **theoretical yield of `25.0 g`** of pure copper metal, and after filtering, washing, and drying completely in an oven, your scale reads **`21.0 g`** (`actual yield`). What is your **percent yield**?',
      mathInput: {
        prompt: 'Enter percent yield (%):',
        correctAnswer: 84,
        acceptedAnswers: ['84', '84.0'],
        tolerance: 0.2,
        unit: '%',
        hint: 'Divide actual yield (21.0 g) by theoretical yield (25.0 g), then multiply by 100.',
        explanation: 'Exact! (21.0 g ÷ 25.0 g) × 100% = 84.0% yield.',
        misconceptions: [
          {
            value: '119',
            feedback: 'You divided theoretical ÷ actual (25 ÷ 21)! Always put Actual on top and Theoretical ceiling on bottom.',
          },
          {
            value: '0.84',
            feedback: '0.84 is the decimal fraction—multiply by 100 to report percent yield (84%)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose a Suspicious 112% Yield Report',
      prompt: 'A lab partner calculates a theoretical yield of `4.00 g` of white `CaCO₃(s)` precipitate, scrapes the damp paste off the filter paper onto the balance immediately, weighs `4.48 g`, and proudly writes **"112% yield!"**',
      quizPrompt: 'What is the true scientific diagnosis of that 112% yield?',
      options: [
        {
          id: 'a',
          label: 'Residual trapped water (and/or unwashed spectator salt) added ~0.48 g of non-product mass—drying to constant mass will drop it ≤ 100%',
          feedback: 'Spot on! Conservation of mass forbids >100% pure yield; wet filter cakes are the classic culprit.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Adding a catalyst boosted equilibrium recovery past the 100% stoichiometric ceiling',
          feedback: 'Catalysts speed up rates without ever creating extra atoms beyond the limiting reactant.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Some product stayed dissolved in the filtrate, pushing percent yield above 100%',
          feedback: 'Product lost in the filtrate LOWERS actual weighed mass below 100%, never raises it!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Exothermic heat converted into 0.48 g of extra solid calcium atoms',
          feedback: 'Chemical reactions never create matter out of thermal energy.',
          isCorrect: false,
        },
      ],
    },
  }),
];
