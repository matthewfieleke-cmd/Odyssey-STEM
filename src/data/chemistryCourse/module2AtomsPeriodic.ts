import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_2_LESSONS: Lesson[] = [
  // C2.1
  buildChemistryCourseLesson({
    id: 'chem-c-2-1',
    unitId: 'chem-m2',
    courseCode: 'C2.1',
    title: 'Inside the Nuclear Atom: Protons, Neutrons & Electrons',
    subtitle: 'Discover why 99.97% of an atom’s mass sits in a pinpoint nucleus surrounded by vast electron space.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-1-2'],
    prerequisites: ['Elements, Compounds & Mixtures (C1.2)'],
    centralQuestion: 'How can a solid gold ring feel heavy and impenetrable when every gold atom is over 99.9999999999% empty space?',
    interactionSummary: 'Adjust protons, neutrons, and electrons on the Atom Explorer to see where mass and charge reside.',
    observableOutcome: 'Compare the relative charge, mass, and location of protons (+1, 1 u), neutrons (0, 1 u), and electrons (−1, ~1/1836 u).',
    buildDiscover: {
      title: 'Build a Neutral Carbon Atom From Scratch',
      prompt:
        'Slide {{term:atom-subatomic|protons, neutrons, and electrons}} on the Atom Explorer. Watch which sliders sit inside the dense red nucleus and which fill the wide outer rings.',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'atom-builder',
        initialProtons: 6,
        initialNeutrons: 6,
        initialElectrons: 6,
      },
      insightCallout:
        'If a nucleus were a marble on a stadium’s 50-yard dot, the electrons would buzz out in the top bleachers!',
    },
    whyItWorks: {
      title: 'Heavy Nuclear Core vs. Feather-Light Electron Cloud',
      prompt:
        'Protons (`+1`) and neutrons (`0`) each weigh ~`1 u` (atomic mass unit), while an electron (`−1`) weighs only `1/1,836 u`. In any electrically neutral atom:',
      equation: 'q_net = (# of p⁺) − (# of e⁻)  =  0   (neutral atom)',
      equationCaption: 'Equal counts of positive protons and negative electrons cancel to zero net charge.',
      workedExample: {
        title: 'Balancing Subatomic Particles in Neutral Oxygen',
        problem: 'A neutral oxygen atom holds 8 protons and 8 neutrons in its nucleus. How many electrons orbit outside, and what is its approximate mass in u?',
        steps: [
          {
            expression: '# of e⁻ = # of p⁺ = 8 electrons',
            explanation: 'Zero overall charge requires 8 negative electrons (−8) to balance 8 positive protons (+8).',
          },
          {
            expression: 'Approximate mass ≈ 8 p⁺ + 8 n⁰ = 16 u',
            explanation: 'All 8 electrons together weigh less than 0.005 u, so nuclear protons + neutrons dominate mass.',
          },
        ],
        takeaway: 'Nucleus = virtually all the mass; outer electron cloud = virtually all the volume and chemical touch.',
      },
      goDeeper: {
        title: 'Rutherford’s 1909 Gold-Foil Ricochet',
        formula: 'r_atom / r_nucleus  ≈  10⁻¹⁰ m / 10⁻¹⁵ m  =  100,000×',
        body: 'When Ernest Rutherford’s team fired fast positive alpha particles at ultra-thin gold foil, 7,999 out of 8,000 zipped straight through as if nothing were there—until 1 in 8,000 slammed into a tiny, ultra-dense positive nucleus and ricocheted backward! Why don’t your fingers pass through a table? Because the outer negative electron clouds of your hand and the table fiercely repel each other.',
        dimensionalOrEngineeringNote: '1 atomic mass unit (1 u, or 1 Dalton) is defined as exactly 1/12 the mass of one carbon-12 atom (≈ 1.66 × 10⁻²⁷ kg).',
      },
    },
    yourTurn: {
      title: 'Match Electrons in a Neutral Silicon Atom',
      prompt:
        'Every silicon atom at the heart of a computer chip holds **14 protons** and **14 neutrons** in its nucleus. How many **electrons** must surround that nucleus for the silicon atom to be **electrically neutral**?',
      mathInput: {
        prompt: 'Enter electron count for neutral silicon:',
        correctAnswer: 14,
        acceptedAnswers: ['14'],
        tolerance: 0,
        unit: 'electrons',
        hint: 'In a neutral atom (q_net = 0), negative electrons equal positive protons.',
        explanation: 'Exact! 14 negative electrons (−14) balance 14 positive protons (+14) for a net charge of 0.',
        misconceptions: [
          {
            value: '28',
            feedback: '28 is the nuclear mass count (14 protons + 14 neutrons). Neutrality compares electrons against protons only!',
          },
          {
            value: '7',
            feedback: 'Each electron carries −1 charge, so you need a full 14 electrons to balance +14 protons.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Explain Gold-Foil Alpha Scattering',
      prompt: 'Positive alpha particles are fired at a sheet of gold foil only a few hundred atoms thick.',
      quizPrompt: 'Why do >99.9% of the alpha particles pass straight through unbent while a rare few bounce sharply backward?',
      options: [
        {
          id: 'a',
          label: 'Most fly through vast electron-cloud space, while rare direct hits repel off tiny, massive positive nuclei',
          feedback: 'Spot on! Pinpoint concentration of positive charge and mass explains both straight passes and sharp rebounds.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Alpha particles bounce backward whenever they collide head-on with heavy outer electrons',
          feedback: 'An alpha particle is ~7,300× heavier than an electron—hitting an electron barely nudges its path, like a bowling ball hitting agnat!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Gold foil has visible pinhole gaps drilled between groups of solid plum-pudding atoms',
          feedback: 'Even solid, gap-free metallic crystal sheets let alphas pass right through the empty interior of individual atoms.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Neutral neutrons attract positive alpha particles and sling them backward',
          feedback: 'Neutrons carry zero electric charge; backward deflection comes from strong +/+ Coulomb repulsion against nuclear protons.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.2
  buildChemistryCourseLesson({
    id: 'chem-c-2-2',
    unitId: 'chem-m2',
    courseCode: 'C2.2',
    title: 'Atomic Number Z & Mass Number A',
    subtitle: 'Read nuclide symbols fluently and see why proton count Z is an element’s unforgeable passport.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-1'],
    prerequisites: ['Inside the Nuclear Atom (C2.1)'],
    centralQuestion: 'What single number makes a carbon atom carbon—whether it sits inside a sparkling diamond, pencil lead, or exhaled CO₂?',
    interactionSummary: 'Change proton slider Z versus neutron slider N and observe which slider switches the element’s name and symbol.',
    observableOutcome: 'Decode atomic number Z, mass number A = Z + N, and neutron count N = A − Z from nuclear notation.',
    buildDiscover: {
      title: 'Test Which Slider Rewrites Element Identity',
      prompt:
        'Move the **Neutrons** slider first, then move the **Protons (Z)** slider. Notice only proton count `Z` changes the element’s name and symbol!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'atom-builder',
        initialProtons: 7,
        initialNeutrons: 7,
        initialElectrons: 7,
      },
      insightCallout:
        'Every atom in the universe with Z = 6 protons is carbon; bump Z to 7 and it becomes nitrogen instantly!',
    },
    whyItWorks: {
      title: 'Decoding Nuclear Shorthand ᴬ_Z X',
      prompt:
        'Atomic number `Z` counts nuclear protons, while integer mass number `A` sums protons plus neutrons inside one specific nucleus:',
      equation: 'A = Z + N     ⟺     N = A − Z',
      equationCaption: 'Z = protons (element identity); N = neutrons; A = total nucleons (protons + neutrons).',
      workedExample: {
        title: 'Unpacking Sodium-23 (²³₁₁Na)',
        problem: 'Table salt contains sodium-23 nuclei written as ²³₁₁Na. How many protons and neutrons sit inside one ²³₁₁Na nucleus?',
        steps: [
          {
            expression: 'Protons Z = 11',
            explanation: 'Subscript Z = 11 identifies sodium uniquely on the periodic table.',
          },
          {
            expression: 'Neutrons N = A − Z = 23 − 11 = 12 neutrons',
            explanation: 'Subtract 11 protons from 23 total nucleons to reveal 12 neutral neutrons.',
          },
        ],
        takeaway: 'Electrons are NOT included in mass number A—A counts heavy nuclear particles (protons + neutrons) only.',
      },
      goDeeper: {
        title: 'How Henry Moseley Fixed the Periodic Table With X-Rays (1913)',
        formula: '√f_X-ray  ∝  (Z − 1)   (Moseley’s Law)',
        body: 'Early chemists ordered elements by atomic weight, which put argon (39.95) ahead of potassium (39.10) in the wrong chemical family! In 1913, 25-year-old physicist Henry Moseley measured X-ray frequencies emitted by elements and proved nuclear proton count Z steps up cleanly by +1 from element to element—settling argon (Z = 18) before potassium (Z = 19) forever.',
        dimensionalOrEngineeringNote: 'Because chemical flames and acids never alter nuclear Z, medieval alchemists could never turn lead (Z = 82) into gold (Z = 79).',
      },
    },
    yourTurn: {
      title: 'Count Neutrons Inside Phosphorus-31',
      prompt:
        'DNA backbones rely on **phosphorus-31** (`³¹₁₅P`), which has atomic number **Z = 15** and mass number **A = 31**. How many **neutrons** sit inside one `³¹₁₅P` nucleus?',
      mathInput: {
        prompt: 'Enter neutron count N for ³¹₁₅P:',
        correctAnswer: 16,
        acceptedAnswers: ['16'],
        tolerance: 0,
        unit: 'neutrons',
        hint: 'Subtract atomic number Z (15 protons) from mass number A (31 total nucleons): N = 31 − 15.',
        explanation: 'Bullseye! N = A − Z = 31 − 15 = 16 neutrons alongside 15 protons.',
        misconceptions: [
          {
            value: '15',
            feedback: '15 is the proton count Z! Heavier nuclei often carry one or more extra neutrons: 31 − 15 = 16.',
          },
          {
            value: '46',
            feedback: 'A = 31 already sums protons + neutrons together, so subtract 31 − 15 rather than adding!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Identify Two Nuclei With Matching Mass Number',
      prompt: 'Compare radioactive **carbon-14** (`¹⁴₆C`) used in archaeological dating against ordinary **nitrogen-14** (`¹⁴₇N`) in room air.',
      quizPrompt: 'Why are ¹⁴₆C and ¹⁴₇N completely different chemical elements even though both have mass number A = 14?',
      options: [
        {
          id: 'a',
          label: 'Element identity depends strictly on proton count Z (6 vs 7), which sets neutral electron count and bonding',
          feedback: 'Exactly! 6 protons bind 6 electrons (carbon chemistry), whereas 7 protons bind 7 electrons (nitrogen chemistry).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'They are actually isotopes of the same element because mass number A = 14 matches',
          feedback: 'Isotopes must share the SAME proton count Z (different A); same A with different Z are different elements (isobars).',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Nitrogen-14 has 14 neutrons while carbon-14 has 6 neutrons',
          feedback: 'Check N = A − Z: ¹⁴₆C has 8 neutrons (14 − 6) and ¹⁴₇N has 7 neutrons (14 − 7).',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Carbon-14 is solid while individual nitrogen-14 nuclei are gaseous',
          feedback: 'Phase belongs to bulk crowds of molecules, never to an isolated atomic nucleus!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.3
  buildChemistryCourseLesson({
    id: 'chem-c-2-3',
    unitId: 'chem-m2',
    courseCode: 'C2.3',
    title: 'Isotopes & Abundance-Weighted Atomic Mass',
    subtitle: 'Solve why chlorine’s periodic-table mass is 35.45 u even though half a neutron can never exist.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-2'],
    prerequisites: ['Atomic Number Z & Mass Number A (C2.2)'],
    centralQuestion: 'If every proton and neutron weighs ~1 u, why does chlorine’s periodic-table square read 35.45 instead of a whole number?',
    interactionSummary: 'Keep protons locked at Z = 17 while toggling neutrons between 18 (³⁵Cl) and 20 (³⁷Cl) to inspect natural isotopes.',
    observableOutcome: 'Define isotopes and compute abundance-weighted average atomic mass from natural percent abundances.',
    buildDiscover: {
      title: 'Compare Twin Chlorine Isotopes (³⁵Cl vs. ³⁷Cl)',
      prompt:
        'Set `Protons = 17` and `Electrons = 17`, then slide **Neutrons** from `18` to `20`. Watch {{term:isotope|isotope status}} change while chlorine’s element identity and valence shell stay identical!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'isotope-ion',
        initialProtons: 17,
        initialNeutrons: 18,
        initialElectrons: 17,
      },
      insightCallout:
        'No single chlorine atom weighs 35.45 u—just as no family has 2.4 kids! 35.45 u is nature’s weighted average.',
    },
    whyItWorks: {
      title: 'Weighted Average Over Natural Abundances',
      prompt:
        'When an element occurs in nature as a mix of isotopes, multiply each isotopic mass by its decimal abundance fraction (`% ÷ 100`) and add:',
      equation: 'm_avg  =  f₁ · m₁  +  f₂ · m₂  +  …     (where ∑ f_i = 1)',
      equationCaption: 'The average atomic mass always sits closer to whichever isotope is most abundant in nature.',
      workedExample: {
        title: 'Deriving Chlorine’s Famous 35.45 u',
        problem: 'Natural chlorine is ~75.8% ³⁵Cl (34.97 u) and ~24.2% ³⁷Cl (36.97 u). Compute its periodic-table atomic weight.',
        steps: [
          {
            expression: '0.758 × 34.97 u = 26.51 u   |   0.242 × 36.97 u = 8.95 u',
            explanation: 'Convert percentages to decimals (0.758 and 0.242) and weight each isotope’s contribution.',
          },
          {
            expression: 'm_avg = 26.51 u + 8.95 u = 35.46 u (≈ 35.45 u)',
            explanation: 'Because ~3/4 of chlorine atoms are ³⁵Cl, the average lands one-quarter of the way from 35 toward 37.',
          },
        ],
        takeaway: 'Glancing at 12.01 for carbon tells you instantly that >98% of natural carbon is ¹²C with a tiny dash of ¹³C!',
      },
      goDeeper: {
        title: 'How Mass Spectrometers Weigh Individual Atoms',
        formula: 'r_path = (m · v) / (q · B)   (heavier isotopes bend less in a magnet)',
        body: 'Chemists measure exact isotope abundances using a Mass Spectrometer: vaporized atoms are ionized (+1), accelerated through an electric voltage, and steered through a curved magnetic field. Lighter ³⁵Cl⁺ ions curve tightly while heavier ³⁷Cl⁺ ions swing wider onto separate detector strips in a ~3 : 1 intensity ratio!',
        dimensionalOrEngineeringNote: 'Isotopes react nearly identically in chemistry because outer electrons match, yet paleoclimatologists read ¹⁸O/¹⁶O ratios in Antarctic ice cores as ancient thermometers.',
      },
    },
    yourTurn: {
      title: 'Compute Boron’s Weighted Atomic Mass',
      prompt:
        'Natural boron consists of **20%** `¹⁰B` (`10.0 u`) and **80%** `¹¹B` (`11.0 u`). Calculate boron’s **abundance-weighted average atomic mass** in **u**.',
      mathInput: {
        prompt: 'Enter boron’s average atomic mass (u):',
        correctAnswer: 10.8,
        acceptedAnswers: ['10.8', '10.80'],
        tolerance: 0.02,
        unit: 'u',
        hint: 'Compute (0.20 × 10.0) + (0.80 × 11.0).',
        explanation: 'Spot on! (0.20 × 10.0) + (0.80 × 11.0) = 2.0 + 8.8 = 10.8 u, matching boron’s periodic-table box (10.81).',
        misconceptions: [
          {
            value: '10.5',
            feedback: '10.5 u would be an unweighted 50–50 split! Because 80% is ¹¹B, the weighted average pulls closer to 11.0 u.',
          },
          {
            value: '1080',
            feedback: 'Remember to divide percentages by 100 first (use 0.20 and 0.80, or divide 1,080 by 100)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Predict Dominant Isotope From the Periodic Table',
      prompt: 'Copper (`Z = 29`) has two stable natural isotopes: **⁶³Cu** (`62.93 u`) and **⁶⁵Cu** (`64.93 u`). Copper’s periodic-table atomic weight is **63.55 u**.',
      quizPrompt: 'Without touching a calculator, which isotope is more abundant in a copper penny—and why?',
      options: [
        {
          id: 'a',
          label: '⁶³Cu (~69%), because 63.55 u sits much closer to 62.93 u than to 64.93 u',
          feedback: 'Sharp quantitative intuition! Because 63.55 is below the 63.93 midpoint, lighter ⁶³Cu makes up over two-thirds of natural copper.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '⁶⁵Cu (~69%), because heavier isotopes dominate transition metals',
          feedback: 'If ⁶⁵Cu were 69% abundant, the weighted average would sit above 64.3 u rather than at 63.55 u.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '⁶⁴Cu is 100% abundant and weighs 63.55 u due to electron loss',
          feedback: '⁶⁴Cu is unstable and absent in natural copper; 63.55 u blends stable ⁶³Cu and ⁶⁵Cu.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Both are exactly 50.0% abundant',
          feedback: 'A 50–50 blend of 62.93 u and 64.93 u would average to 63.93 u, not 63.55 u.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.4
  buildChemistryCourseLesson({
    id: 'chem-c-2-4',
    unitId: 'chem-m2',
    courseCode: 'C2.4',
    title: 'Ions, Cations, Anions & Net Charge Accounting',
    subtitle: 'Master why losing a negative electron makes an ion positive while nuclear protons stay bolted down.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-2'],
    prerequisites: ['Atomic Number Z & Mass Number A (C2.2)'],
    centralQuestion: 'Why does shiny sodium metal explode on contact with water while sodium ions Na⁺ swim peacefully inside chicken soup and human blood?',
    interactionSummary: 'Keep magnesium’s 12 protons fixed while removing 2 outer electrons to watch neutral Mg become Mg²⁺.',
    observableOutcome: 'Calculate ion charge q = Z − (# of e⁻) and distinguish positive cations from negative anions.',
    buildDiscover: {
      title: 'Turn Neutral Magnesium Into a 2+ Cation',
      prompt:
        'Start with neutral magnesium (`12 p⁺, 12 n⁰, 12 e⁻`). Remove **2 electrons** down to `10 e⁻`—keeping protons bolted at `12`—and watch `Mg²⁺` form a clean full 8-electron shell!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'isotope-ion',
        initialProtons: 12,
        initialNeutrons: 12,
        initialElectrons: 12,
      },
      insightCallout:
        'Never touch protons to make an ion! Changing 12 protons to 14 turns magnesium into silicon instead of Mg²⁺!',
    },
    whyItWorks: {
      title: 'Why Subtracting Negativity Leaves You Positive',
      prompt:
        'Because protons (`+1`) are locked inside the nucleus, atoms form ions solely by losing or gaining outer negative electrons (`−1`):',
      equation: 'q_ion  =  (# of p⁺) − (# of e⁻)  =  Z − N_e',
      equationCaption: 'Lose e⁻ → positive cation (Na⁺, Ca²⁺); gain e⁻ → negative anion (Cl⁻, O²⁻).',
      workedExample: {
        title: 'Counting Electrons in Oxide Anion (O²⁻)',
        problem: 'Oxygen has atomic number Z = 8. How many protons and electrons are in one oxide anion O²⁻ inside rust or sapphire?',
        steps: [
          {
            expression: 'Protons Z = 8 (locked by element identity O)',
            explanation: 'Every oxygen atom or oxide ion always keeps 8 nuclear protons.',
          },
          {
            expression: '−2 = 8 − N_e   ⇒   N_e = 10 electrons',
            explanation: 'Gaining 2 extra negative electrons gives −10 against +8, producing a net 2− anion with a full shell!',
          },
        ],
        takeaway: 'Neutral atom vs. ion is day and night chemically: Cl₂ gas is toxic, while Cl⁻ ion seasons your dinner.',
      },
      goDeeper: {
        title: 'Isoelectronic Families: Different Nuclei Wearing the Same 10-Electron Coat',
        formula: 'O²⁻ (8p) ,  F⁻ (9p) ,  Ne (10p) ,  Na⁺ (11p) ,  Mg²⁺ (12p)   →   all have 10 e⁻!',
        body: 'Notice what happens when O²⁻, F⁻, Na⁺, and Mg²⁺ form ions: every single one lands on the exact same 10-electron arrangement (2 inner, 8 outer) as noble gas neon! Chemists call species with identical electron counts "isoelectronic." Even with matching 10-electron clouds, Mg²⁺ (12 protons) pulls that cloud much tighter inward than O²⁻ (8 protons).',
        dimensionalOrEngineeringNote: 'Every Nerve impulse in your brain fires when voltage-gated protein channels let Na⁺ and K⁺ cations rush across cell membranes.',
      },
    },
    yourTurn: {
      title: 'Count Electrons in an Aluminum Cation (Al³⁺)',
      prompt:
        'Aluminum has atomic number **Z = 13**. When a neutral aluminum atom loses outer electrons to form the **Al³⁺** cation in ruby crystals, how many **electrons** remain on `Al³⁺`?',
      mathInput: {
        prompt: 'Enter electron count in Al³⁺:',
        correctAnswer: 10,
        acceptedAnswers: ['10'],
        tolerance: 0,
        unit: 'electrons',
        hint: 'A 3+ charge means 3 fewer negative electrons than the 13 positive protons (13 − 3).',
        explanation: 'Spot on! 13 protons (+13) minus 10 electrons (−10) gives +3 net charge (Al³⁺), matching neon’s stable 10-electron shell.',
        misconceptions: [
          {
            value: '16',
            feedback: 'Watch the sign flip! Adding 3 negative electrons would make Al³⁻, not Al³⁺—a +3 cation LOST 3 electrons (13 − 3 = 10).',
          },
          {
            value: '13',
            feedback: '13 electrons alongside 13 protons is neutral metallic Al⁰; Al³⁺ gave away 3 outer electrons.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Spot the Subatomic Error',
      prompt: 'A classmate claims: *"To turn neutral calcium (`Z = 20`) into a `Ca²⁺` ion, calcium picks up 2 extra protons from the solution."*',
      quizPrompt: 'Why is that explanation physically impossible in a beaker?',
      options: [
        {
          id: 'a',
          label: 'Nuclear protons stay locked at Z = 20 (22 protons would be titanium!); Ca loses 2 outer electrons to leave 18 e⁻',
          feedback: 'Crystal clear! Ordinary chemistry transfers outer electrons only: 20 p⁺ and 18 e⁻ yields Ca²⁺.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Calcium actually loses 2 neutral neutrons to become positively charged',
          feedback: 'Neutrons carry zero electric charge—changing neutron count makes an isotope, never a charged ion.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Calcium gains 2 negative electrons to reach +2 charge',
          feedback: 'Electrons carry negative (−1) charge, so gaining 2 electrons would produce a 2− charge, not 2+.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Protons can hop freely in water, but calcium only accepts 1 proton to form Ca⁺',
          feedback: 'Free H⁺ (hydronium) transfers in acid-base chemistry never enter another atom’s heavy nucleus!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.5
  buildChemistryCourseLesson({
    id: 'chem-c-2-5',
    unitId: 'chem-m2',
    courseCode: 'C2.5',
    title: 'Electron Shells & Outer Valence Electrons',
    subtitle: 'Populate energy shells 2, 8, 8 outward and see why only outermost valence electrons shake hands in bonding.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-1'],
    prerequisites: ['Inside the Nuclear Atom (C2.1)'],
    centralQuestion: 'Why do lithium (3 e⁻) and sodium (11 e⁻) both fizz fiercely in water while neon (10 e⁻) right next door refuses to react with anything?',
    interactionSummary: 'Click through Li, C, O, F, Ne, Na, Cl, and Ar in Valence Trends mode to compare inner core shells vs. outer valence rings.',
    observableOutcome: 'Determine shell configurations (2, 8, 8) and outer valence electron counts for main-group elements (Z ≤ 20).',
    buildDiscover: {
      title: 'Watch Shells Fill From the Inside Out',
      prompt:
        'Tap `3 Li`, `10 Ne`, `11 Na`, and `17 Cl` on the explorer. Watch inner rings cap at `[2]` then `[2, 8]`, pushing the 11th electron onto a brand-new outer {{term:valence-electron|valence shell}}!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'valence-trends',
        initialProtons: 11,
        initialNeutrons: 12,
        initialElectrons: 11,
      },
      insightCallout:
        'Li [2, 1] and Na [2, 8, 1] behave like chemical siblings because both hold 1 lonely outer valence electron!',
    },
    whyItWorks: {
      title: 'Core Electrons vs. Exposed Valence Electrons',
      prompt:
        'For the first 20 elements, electrons fill shells of capacity `2`, `8`, `8` from lowest energy outward. Subtracting full inner core shells leaves the active outer valence count:',
      equation: 'e⁻_valence  =  Z  −  e⁻_inner core     (neutral atom)',
      equationCaption: 'Noble gases (He = 2; Ne = 2,8; Ar = 2,8,8) hold filled outer shells and resist gaining or losing electrons.',
      workedExample: {
        title: 'Mapping Sulfur’s Shells (Z = 16)',
        problem: 'Neutral sulfur has 16 electrons. Distribute them across shells, count its valence electrons, and predict how many more complete an octet.',
        steps: [
          {
            expression: 'Shells: 2 (inner) + 8 (middle) + 6 (outer) = [2, 8, 6]',
            explanation: 'First 10 electrons fill shells 1 and 2 (`2 + 8 = 10`), leaving `16 − 10 = 6` outer valence electrons.',
          },
          {
            expression: 'Octet gap = 8 − 6 = 2 electrons needed',
            explanation: 'Gaining or sharing 2 electrons completes an 8-electron outer shell (just like oxygen `[2, 6]` above it!).',
          },
        ],
        takeaway: 'Inner core electrons sit tucked away; outer valence electrons dictate bond count and ion charge.',
      },
      goDeeper: {
        title: 'Neon Streetlights & Quantized Energy Rungs',
        formula: 'ΔE_photon = E_higher shell − E_lower shell = h · f',
        body: 'How did Niels Bohr know in 1913 that electrons live in discrete shells instead of spiraling smoothly into the nucleus? When electricity zaps hydrogen or neon gas in a sign tube, it emits razor-sharp color lines rather than a continuous rainbow—each color marks an electron hopping down between two exact, quantized energy rungs!',
        dimensionalOrEngineeringNote: 'Beyond Z = 20 (calcium [2, 8, 8, 2]), the 3rd shell opens 10 extra d-orbital seats to hold up to 18 electrons across transition metals.',
      },
    },
    yourTurn: {
      title: 'Count Valence Electrons in Neutral Phosphorus',
      prompt:
        'Neutral **phosphorus (`Z = 15`)** has 15 total electrons filling shells `[2, 8, ?]`. How many **outer valence electrons** does a neutral phosphorus atom hold?',
      mathInput: {
        prompt: 'Enter outer valence electrons for P (Z = 15):',
        correctAnswer: 5,
        acceptedAnswers: ['5'],
        tolerance: 0,
        unit: 'valence e⁻',
        hint: 'Subtract the two filled inner core shells (2 + 8 = 10) from 15 total electrons.',
        explanation: 'Right on! 15 − (2 + 8) = 5 outer valence electrons in shell 3, matching nitrogen [2, 5] right above it.',
        misconceptions: [
          {
            value: '3',
            feedback: '3 is how many MORE electrons phosphorus wants to reach 8 (forming P³⁻)—its starting neutral valence count is 5!',
          },
          {
            value: '7',
            feedback: 'First shell holds 2 (not 8!), so 15 − 2 − 8 = 5 outer valence electrons.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Predict Chemical Twin Behavior',
      prompt: 'Compare four neutral elements by atomic number: `Be (Z = 4)`, `F (Z = 9)`, `Ne (Z = 10)`, and `Cl (Z = 17)`.',
      quizPrompt: 'Which two elements react most similarly—and what particle feature explains why?',
      options: [
        {
          id: 'a',
          label: 'F [2, 7] and Cl [2, 8, 7] — both have 7 outer valence electrons needing 1 more for an octet',
          feedback: 'Exactly! Both halogens sit one electron shy of a full 8-electron outer shell, forming −1 ions or single bonds.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'F (Z = 9) and Ne (Z = 10) — their atomic masses and proton counts are only 1 apart',
          feedback: 'Being neighbors by +1 proton flips reactive fluorine [2, 7] into completely inert noble gas neon [2, 8]!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Be [2, 2] and Ne [2, 8] — both have an even number of electrons',
          feedback: 'Be readily loses its 2 outer valence electrons to form Be²⁺, whereas Ne has a full octet and forms zero bonds.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Ne (Z = 10) and Cl (Z = 17) — both are room-temperature gases so they form identical salts',
          feedback: 'Being a gas does not mean similar bonding: Cl₂ reacts aggressively with metals, whereas Ne is chemically inert.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.6
  buildChemistryCourseLesson({
    id: 'chem-c-2-6',
    unitId: 'chem-m2',
    courseCode: 'C2.6',
    title: 'Periodic Table Architecture: Periods, Families & Metals',
    subtitle: 'Read Mendeleev’s grid as a live coordinate map of occupied shells and outer valence counts.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-5'],
    prerequisites: ['Electron Shells & Valence Electrons (C2.5)'],
    centralQuestion: 'How did Dmitri Mendeleev predict the density and formula of undiscovered gallium six years before anyone held it?',
    interactionSummary: 'Compare Period 2 vs. Period 3 elements across Groups 1, 2, 14, 17, and 18 on the Periodic Explorer.',
    observableOutcome: 'Extract occupied shell count from Period (row) and outer valence electrons from main-group Column (family).',
    buildDiscover: {
      title: 'Map Rows to Shells and Columns to Valence',
      prompt:
        'Compare `3 Li` vs `11 Na` (Group 1) and `9 F` vs `17 Cl` (Group 17). Notice stepping down a **row (period)** adds 1 shell ring, while staying in a **column (group)** keeps outer valence electrons identical!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'valence-trends',
        initialProtons: 9,
        initialNeutrons: 10,
        initialElectrons: 9,
      },
      insightCallout:
        'For Groups 13–18, just look at the ones digit: Group 14 → 4 valence e⁻, Group 17 → 7 valence e⁻, Group 18 → 8!',
    },
    whyItWorks: {
      title: 'Grid Coordinates Decode Atomic Structure Instantly',
      prompt:
        'Without counting from `Z = 1`, any main-group element’s row and column hand you its shell count and outer valence count:',
      equation: 'Period # = occupied shells     |     Valence e⁻ = Group # (1, 2) or (Group # − 10)',
      equationCaption: 'Metals sit left of the metalloid staircase (losing e⁻); nonmetals sit upper-right (gaining/sharing e⁻).',
      workedExample: {
        title: 'Locating Silicon (Row 3, Group 14) on Sight',
        problem: 'Silicon sits in Period 3, Group 14 along the semiconductor staircase. Find its occupied shell count and outer valence electrons.',
        steps: [
          {
            expression: 'Period 3  ⇒  3 occupied electron shells',
            explanation: 'Stepping down to the 3rd horizontal row means electrons occupy shells 1, 2, and 3.',
          },
          {
            expression: 'Group 14  ⇒  14 − 10 = 4 outer valence electrons',
            explanation: 'Just like carbon above it in Group 14, silicon holds 4 valence electrons `[2, 8, 4]` and forms 4 bonds!',
          },
        ],
        takeaway: 'Vertical columns are chemical families; horizontal rows are shell layers; the diagonal staircase separates metals from nonmetals.',
      },
      goDeeper: {
        title: 'Mendeleev’s Bold Blank Squares (1869 → 1875)',
        formula: 'Predicted "Eka-aluminum" (1871): ρ ≈ 5.9 g/cm³   →   Gallium (1875): ρ = 5.91 g/cm³',
        body: 'When Mendeleev arranged elements by repeating chemical habits, nobody knew gallium (Z = 31) or germanium (Z = 32) existed yet. Instead of forcing arsenic into the wrong column under aluminum, he left fearless blank squares and predicted their properties from surrounding neighbors. When Paul-Émile Lecoq de Boisbaudran isolated gallium in 1875, its density (5.91 g/cm³) and oxide formula (Ga₂O₃) matched Mendeleev’s prediction almost to the decimal!',
        dimensionalOrEngineeringNote: 'Metalloids along the staircase (B, Si, Ge, As, Sb, Te) have tunable intermediate conductivity—enabling doped silicon transistors in every computer.',
      },
    },
    yourTurn: {
      title: 'Read Valence Count From Group Number',
      prompt:
        'Selenium (`Se`), used in solar cells and trace nutrition, sits in **Period 4, Group 16** directly beneath oxygen and sulfur. How many **outer valence electrons** does a neutral selenium atom have?',
      mathInput: {
        prompt: 'Enter valence electrons for Group 16 selenium:',
        correctAnswer: 6,
        acceptedAnswers: ['6'],
        tolerance: 0,
        unit: 'valence e⁻',
        hint: 'For main-group columns 13–18, subtract 10 from the group number (16 − 10).',
        explanation: 'Spot on! Group 16 − 10 = 6 outer valence electrons, matching oxygen and sulfur in the chalcogen family.',
        misconceptions: [
          {
            value: '4',
            feedback: '4 is the Period (row) number, telling you selenium uses 4 shells—its valence electron count comes from Group 16 (6)!',
          },
          {
            value: '16',
            feedback: 'Subtract the 10 transition-metal columns in the middle block: 16 − 10 = 6 outer valence electrons.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Classify Unknown Element X From Table Position',
      prompt: 'Element `X` sits in **Group 2** (left side of the table, Period 4), while Element `Y` sits in **Group 18** (far right column).',
      quizPrompt: 'What contrasting properties should you predict for X and Y?',
      options: [
        {
          id: 'a',
          label: 'X is a conductive alkaline-earth metal with 2 valence e⁻ (forms X²⁺); Y is an unreactive monatomic noble gas',
          feedback: 'Exact periodic fluency! Group 2 metals readily shed 2 valence e⁻, while Group 18 noble gases have full octets.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'X is a brittle nonmetal gas that gains 2 electrons; Y is a reactive halogen forming Y⁻',
          feedback: 'Left-hand Group 2 elements are shiny metals (losing 2 e⁻ → X²⁺), and Group 17 (not 18!) holds the halogens.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Both X and Y have 4 valence electrons because X is in Period 4',
          feedback: 'Period 4 sets shell count (4 shells), whereas Group number sets outer valence electrons (2 for X, 8 for Y).',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'X and Y bond together into XY₂ salt crystals at room temperature',
          feedback: 'Group 18 noble gases have complete valence shells and do not accept electrons from metals to form ordinary salts.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.7
  buildChemistryCourseLesson({
    id: 'chem-c-2-7',
    unitId: 'chem-m2',
    courseCode: 'C2.7',
    title: 'Effective Nuclear Charge, Atomic Radius & Periodic Trends',
    subtitle: 'Understand the surprising drawstring physics that makes neon smaller than lithium despite having more electrons.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-6'],
    prerequisites: ['Periodic Table Architecture (C2.6)'],
    centralQuestion: 'Why does packing 7 extra protons and 7 extra electrons from lithium (Z = 3) across to neon (Z = 10) actually SHRINK the atom in half?',
    interactionSummary: 'Step across Period 2 (Li → C → O → F → Ne) and down Group 1 (Li → Na) to track Z_eff, size, and electron pull.',
    observableOutcome: 'Predict atomic radius, first ionization energy, and electronegativity trends from effective nuclear charge Z_eff and shell count.',
    buildDiscover: {
      title: 'Step Across Row 2 vs. Down Column 1',
      prompt:
        'Click `3 Li → 6 C → 9 F → 10 Ne` across Row 2, then jump to `11 Na` in Row 3. Track how {{term:periodic-trends|effective nuclear pull}} cinches the 2nd shell tighter across a row before Row 3 adds a wider shell!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'valence-trends',
        initialProtons: 3,
        initialNeutrons: 4,
        initialElectrons: 3,
      },
      insightCallout:
        'Across a row → higher nuclear drawstring pull shrinks radius! Down a column ↓ extra onion shells puff radius larger!',
    },
    whyItWorks: {
      title: 'Core Shielding & Effective Nuclear Charge (Z_eff)',
      prompt:
        'Inner core shells shield outer electrons from nuclear pull, while fellow electrons in the SAME outer shell barely shield each other at all:',
      equation: 'Z_eff  ≈  Z  −  S_core     (net inward pull felt by valence e⁻)',
      equationCaption: 'Moving left → right raises Z while S_core stays constant, so Z_eff climbs (+1, +2, …, +8)!',
      workedExample: {
        title: 'Comparing Lithium [2, 1] vs. Fluorine [2, 7] in Row 2',
        problem: 'Estimate effective nuclear charge Z_eff felt by an outer 2nd-shell electron in lithium (Z = 3) versus fluorine (Z = 9).',
        steps: [
          {
            expression: 'Lithium [2, 1]:  Z_eff ≈ 3 − 2 = +1',
            explanation: '2 inner core electrons shield 2 of lithium’s 3 protons, leaving a gentle +1 net inward tug (wide radius: 152 pm).',
          },
          {
            expression: 'Fluorine [2, 7]:  Z_eff ≈ 9 − 2 = +7',
            explanation: 'Still only 2 inner core electrons shield 9 protons! A fierce +7 pull cinches fluorine tight (64 pm) and sky-high in electronegativity.',
          },
        ],
        takeaway: 'Stronger Z_eff + fewer shells (upper-right corner, F) = smallest radius, highest ionization energy, strongest electron pull.',
      },
      goDeeper: {
        title: 'Why Cations Shrink Dramatically and Anions Puff Out',
        formula: 'r(Na⁺) = 102 pm  <  r(Na) = 186 pm     |     r(Cl⁻) = 181 pm  >  r(Cl) = 99 pm',
        body: 'When sodium [2, 8, 1] loses its lone 3rd-shell electron to become Na⁺ [2, 8], it sheds its entire outermost shell AND lets 11 protons pull tighter on 10 remaining electrons—shrinking radius nearly in half! Conversely, when chlorine gains an extra electron to become Cl⁻, added electron–electron repulsion in the 3rd shell puffs the cloud nearly twice as wide.',
        dimensionalOrEngineeringNote: 'Atomic radii are measured in picometers (1 pm = 10⁻¹² m); ionization energy is measured in kilojoules per mole (kJ/mol).',
      },
    },
    yourTurn: {
      title: 'Calculate Effective Nuclear Charge for Oxygen',
      prompt:
        'Neutral **oxygen (`Z = 8`)** has shell arrangement `[2, 6]` (`2` inner core electrons and `6` outer valence electrons). Using `Z_eff ≈ Z − S_core`, what **effective nuclear charge (`Z_eff`)** pulls inward on oxygen’s outer shell?',
      mathInput: {
        prompt: 'Enter Z_eff for oxygen (Z = 8, S_core = 2):',
        correctAnswer: 6,
        acceptedAnswers: ['6', '+6'],
        tolerance: 0,
        unit: 'charge units',
        hint: 'Subtract oxygen’s 2 inner core electrons (S_core = 2) from its 8 nuclear protons (Z = 8).',
        explanation: 'Exact! Z_eff ≈ 8 − 2 = +6, explaining why oxygen pulls shared electrons much harder than carbon (Z_eff ≈ +4).',
        misconceptions: [
          {
            value: '2',
            feedback: '2 is the inner core electron count S_core—subtract 8 − 2 = 6 to get Z_eff!',
          },
          {
            value: '0',
            feedback: 'Fellow valence electrons sit at the same shell distance and do not cancel nuclear pull down to zero!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Rank Atomic Radius & First Ionization Energy',
      prompt: 'Compare three Period 3 elements: **Sodium (`Na, Z = 11`)**, **Silicon (`Si, Z = 14`)**, and **Chlorine (`Cl, Z = 17`)**.',
      quizPrompt: 'Which element has the LARGEST atomic radius and the LOWEST energy cost to remove one electron (ionization energy)?',
      options: [
        {
          id: 'a',
          label: 'Sodium (Na) — lowest Z_eff (+1) in Row 3 holds its lone 3rd-shell electron most loosely and widest',
          feedback: 'Spot on! Weak +1 effective pull makes Na the widest of the three and the easiest to ionize into Na⁺.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Chlorine (Cl) — 17 electrons crowd the 3rd shell and push the atom widest',
          feedback: 'Chlorine’s 17 protons give Z_eff ≈ +7, cinching Cl into the smallest radius with the highest ionization energy of the three!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Silicon (Si) — metalloids always expand larger than both metals and nonmetals',
          feedback: 'Radius shrinks smoothly across Row 3: Na (largest) > Si (middle) > Cl (smallest).',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'All three have identical atomic radii because all three use 3 electron shells',
          feedback: 'Same shell count is only half the story—rising nuclear charge from 11p to 17p pulls that 3rd shell steadily inward!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C2.8
  buildChemistryCourseLesson({
    id: 'chem-c-2-8',
    unitId: 'chem-m2',
    courseCode: 'C2.8',
    title: 'Predicting Neutral Ionic Formulas From Group Charges',
    subtitle: 'Balance positive cations and negative anions to exact zero net charge in lowest whole-number ratios.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-2-4', 'chem-c-2-6'],
    prerequisites: ['Ions & Net Charge (C2.4)', 'Periodic Table Architecture (C2.6)'],
    centralQuestion: 'Why does magnesium pair with chlorine as MgCl₂ while aluminum pairs with oxygen as Al₂O₃—never MgCl or AlO?',
    interactionSummary: 'Inspect Group 1/2/13 cation charges and Group 15/16/17 anion charges to balance ionic formulas to zero net charge.',
    observableOutcome: 'Write charge-neutral empirical formulas for binary and polyatomic ionic compounds.',
    buildDiscover: {
      title: 'Check Group Ion Charges on the Periodic Explorer',
      prompt:
        'Tap `12 Mg` (Group 2 → `Mg²⁺`) and `17 Cl` (Group 17 → `Cl⁻`) on the explorer. See why balancing `+2` against `−1` demands **two** chloride ions for every **one** magnesium ion (`MgCl₂`)!',
      widget: {
        type: 'chem-atom-periodic',
        mode: 'valence-trends',
        initialProtons: 12,
        initialNeutrons: 12,
        initialElectrons: 10,
      },
      insightCallout:
        'Ionic formulas never show charges inside the final formula (`MgCl₂`, not `Mg²⁺Cl⁻₂`), and always reduce to lowest whole numbers (`CaO`, not `Ca₂O₂`)!',
    },
    whyItWorks: {
      title: 'The Zero-Net-Charge Seesaw Rule',
      prompt:
        'Macroscopic crystals cannot hold unbalanced electric charge without flying apart. For compound `C_a A_b` built from cation `+q_+` and anion `−q_−`:',
      equation: 'a · (+q_+)  +  b · (−q_−)  =  0',
      equationCaption: 'Least common multiple of charges sets subscripts a and b in lowest whole-number ratio.',
      workedExample: {
        title: 'Sapphire & Ruby Formula From Al³⁺ and O²⁻',
        problem: 'Group 13 aluminum forms Al³⁺ and Group 16 oxygen forms O²⁻. Find the neutral empirical formula of aluminum oxide.',
        steps: [
          {
            expression: 'Least common multiple of 3 and 2  =  6',
            explanation: 'Balance +6 total positive charge against −6 total negative charge.',
          },
          {
            expression: '2 Al³⁺ (+6) + 3 O²⁻ (−6) = 0   ⇒   Al₂O₃',
            explanation: '2 aluminum ions and 3 oxide ions cancel cleanly to 0 net charge in lowest whole numbers.',
          },
        ],
        takeaway: 'When bundling multiple polyatomic ions (like OH⁻ or NO₃⁻), wrap the team in parentheses: Ca(OH)₂.',
      },
      goDeeper: {
        title: 'Empirical Formula Units vs. Discrete Molecules',
        formula: 'Polyatomic bundles:  NH₄⁺ ,  OH⁻ ,  NO₃⁻ ,  CO₃²⁻ ,  SO₄²⁻ ,  PO₄³⁻',
        body: 'Why must Ca²⁺ plus O²⁻ be reduced to CaO rather than Ca₂O₂, whereas hydrogen peroxide stays H₂O₂? Because H₂O₂ is a discrete 4-atom covalent molecule floating on its own, whereas ionic solids like CaO and NaCl form continuous, billion-ion 3D checkerboards with no isolated pairs—so an ionic formula reports the simplest repeating 1:1 or 2:3 crystal ratio ("formula unit")!',
        dimensionalOrEngineeringNote: 'Transition metals like iron form multiple cations—Roman numerals specify exact charge: iron(II) = Fe²⁺ (FeCl₂), iron(III) = Fe³⁺ (FeCl₃).',
      },
    },
    yourTurn: {
      title: 'Count Chloride Ions Balancing Iron(III)',
      prompt:
        'Water-treatment plants coagulate mud using **iron(III) chloride**, built from **Fe³⁺** cations (`+3` charge) and **Cl⁻** anions (`−1` charge). In the neutral formula `FeCl_x`, what subscript **x** balances a single `Fe³⁺` ion to zero net charge?',
      mathInput: {
        prompt: 'Enter chloride subscript x in FeCl_x:',
        correctAnswer: 3,
        acceptedAnswers: ['3'],
        tolerance: 0,
        unit: 'Cl⁻ ions',
        hint: 'One Fe³⁺ brings +3 charge; each Cl⁻ brings −1 charge. How many −1 charges cancel +3 to 0?',
        explanation: 'Exact! +3 + 3(−1) = 0, giving the neutral ionic formula FeCl₃.',
        misconceptions: [
          {
            value: '1',
            feedback: 'FeCl would leave a net +2 unbalanced charge (+3 − 1 = +2)! You need three Cl⁻ anions.',
          },
          {
            value: '2',
            feedback: 'FeCl₂ pairs with iron(II) Fe²⁺; Roman numeral (III) specifies Fe³⁺, requiring 3 Cl⁻ ions.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Write Calcium Nitrate With Polyatomic Parentheses',
      prompt: 'Fertilizer **calcium nitrate** pairs Group 2 **calcium ions (`Ca²⁺`)** with polyatomic **nitrate ions (`NO₃⁻`)**, where each `NO₃⁻` bundle carries a single `−1` overall charge.',
      quizPrompt: 'Which chemical formula represents neutral calcium nitrate accurately?',
      options: [
        {
          id: 'a',
          label: 'Ca(NO₃)₂ — parentheses show two intact NO₃⁻ bundles balancing one Ca²⁺ (+2 − 2 = 0)',
          feedback: 'Spot on! Parentheses double the entire nitrate ion (giving 1 Ca, 2 N, and 6 O atoms total).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'CaNO₃ — +2 and −1 combine 1:1 without needing extra subscripts',
          feedback: 'CaNO₃ has net +1 unbalanced charge (+2 − 1 = +1); two −1 nitrates are required.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'CaNO₆ — multiply the oxygen subscript 3 × 2 directly without parentheses',
          feedback: 'CaNO₆ only has 1 nitrogen atom instead of 2 intact NO₃⁻ groups!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Ca₂NO₃ — use two calcium ions to match the subscript 3 on oxygen',
          feedback: 'Oxygen’s subscript 3 counts oxygen atoms inside NO₃⁻, NOT the ion’s electric charge (−1)!',
          isCorrect: false,
        },
      ],
    },
  }),
];
