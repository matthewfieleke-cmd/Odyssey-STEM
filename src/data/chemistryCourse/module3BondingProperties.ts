import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_3_LESSONS: Lesson[] = [
  // C3.1
  buildChemistryCourseLesson({
    id: 'chem-c-3-1',
    unitId: 'chem-m3',
    courseCode: 'C3.1',
    title: 'Ionic Crystal Lattices, Brittleness & Mobile-Ion Conduction',
    subtitle: 'See why dry salt crystals block electricity at 25 °C yet blaze bright the moment they dissolve or melt.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-2-8'],
    prerequisites: ['Neutral Ionic Formulas (C2.8)'],
    centralQuestion: 'If dry table salt is 100% packed with charged Na⁺ and Cl⁻ ions, why does a lightbulb stay completely dark on dry salt yet glow brightly in saltwater?',
    interactionSummary: 'Test Unknown X (an ionic crystal) for solid conductivity, water solubility, aqueous conductivity, and melting point.',
    observableOutcome: 'Explain high melting point, brittle fracture, solid insulation, and molten/aqueous conduction from 3D ionic lattices.',
    buildDiscover: {
      title: 'Test Solid vs. Dissolved Conductivity on Sample X',
      prompt:
        'On **Sample X**, click **Test Solid Conductivity**, then **Test Aqueous Conductivity** and **Measure Melting Point**. Diagnose how {{term:ionic-bond|3D ionic lattices}} behave locked vs. free!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'bond-types',
        mysterySampleId: 'sample-x',
      },
      insightCallout:
        'Electric current needs BOTH charge AND freedom to move: solid salt locks ions in cages; dissolving frees them!',
    },
    whyItWorks: {
      title: 'Coulomb Lattice Energy Sets Melting Strength',
      prompt:
        'In an ionic crystal, every cation attracts all surrounding anions according to Coulomb’s electrostatic law:',
      equation: 'E_lattice  ∝  |q_+ · q_−| / (r_+ + r_−)',
      equationCaption: 'Higher ion charges (+2/−2 vs +1/−1) and smaller ion radii lock lattices much tighter and raise melting points!',
      workedExample: {
        title: 'Why Firebrick MgO Melts 2,000 °C Higher Than Table Salt NaCl',
        problem: 'Compare charge product |q_+ · q_−| in NaCl (Na⁺, Cl⁻; MP 801 °C) versus refractory kiln brick MgO (Mg²⁺, O²⁻; MP 2,852 °C).',
        steps: [
          {
            expression: 'NaCl charge product = |(+1)(−1)| = 1',
            explanation: 'Singly charged Na⁺ and Cl⁻ attract strongly enough to require 801 °C to melt.',
          },
          {
            expression: 'MgO charge product = |(+2)(−2)| = 4   (plus smaller radii!)',
            explanation: 'Quadrupling the electrostatic charge product (and packing smaller ions closer) makes MgO lattice energy ~4× stronger!',
          },
        ],
        takeaway: 'Hammering an ionic crystal slides one layer half a step so + faces + and − faces −, cleaving flat brittle faces.',
      },
      goDeeper: {
        title: 'Madelung Constants & Born–Haber Lattice Cycles',
        formula: 'U_Madelung = −(N_A · M · z⁺ z⁻ e²) / (4π ε₀ r₀) · (1 − 1/n)',
        body: 'In a 3D NaCl rock-salt crystal, each Na⁺ touches 6 nearest Cl⁻ neighbors (attracting), sits √2·r₀ from 12 Na⁺ neighbors (repelling), √3·r₀ from 8 Cl⁻, and so on to infinity. Erwin Madelung summed that alternating infinite 3D series to M = 1.7476—proving packing a 3D crystal releases ~75% more electrostatic energy than forming isolated Na⁺Cl⁻ gas pairs!',
        dimensionalOrEngineeringNote: 'Molten salts like NaNO₃/KNO₃ store solar-thermal powerplant heat at 565 °C without boiling or decomposing.',
      },
    },
    yourTurn: {
      title: 'Compare Electrostatic Charge Products',
      prompt:
        'Calcium fluoride (`CaF₂`, fluorite mineral) has `Ca²⁺` and `F⁻` (`|q_+ · q_−| = 2`), whereas aluminum nitride (`AlN`, high-power LED ceramic) pairs **Al³⁺** with **N³⁻**. What is the **magnitude of the charge product `|q_+ · q_−|`** in `AlN`?',
      mathInput: {
        prompt: 'Enter |q_+ · q_−| for Al³⁺ and N³⁻:',
        correctAnswer: 9,
        acceptedAnswers: ['9'],
        tolerance: 0,
        unit: 'charge²',
        hint: 'Multiply the charge magnitudes: |(+3) × (−3)|.',
        explanation: 'Exact! |(+3)(−3)| = 9—nine times the charge product of NaCl, giving AlN extreme lattice hardness and thermal stability!',
        misconceptions: [
          {
            value: '6',
            feedback: 'Coulomb’s law MULTIPLIES the two charges |3 × 3| = 9 rather than adding 3 + 3.',
          },
          {
            value: '0',
            feedback: 'Net charge sum (+3 − 3 = 0) tests formula neutrality; Coulomb attraction multiplies |q_+ · q_−| = 9!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Explain Why Hammered Salt Shatters',
      prompt: 'A geologist taps a cubic halite (`NaCl`) crystal sharply with a rock hammer, and it snaps cleanly along a flat plane instead of denting.',
      quizPrompt: 'What submicroscopic event causes ionic crystals to cleave brittlely under impact?',
      options: [
        {
          id: 'a',
          label: 'Shifting one ion layer by half a spacing aligns + next to + and − next to −, triggering fierce electrostatic repulsion',
          feedback: 'Spot on! Like-charge alignment along the slip plane blasts the two crystal halves cleanly apart.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Hammering forces Cl⁻ ions to give electrons back to Na⁺, creating explosive chlorine gas pockets',
          feedback: 'Mechanical tapping shifts ion positions without reversing redox electron transfer.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Weak London dispersion forces between NaCl molecules peel apart effortlessly',
          feedback: 'NaCl has no discrete molecules—its 3D ionic bonds are strong, yet rigidly intolerant of half-step shear!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Free delocalized electrons rush away from the hammer blow',
          feedback: 'Delocalized electron seas belong to malleable metals, not insulating ionic crystals.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.2
  buildChemistryCourseLesson({
    id: 'chem-c-3-2',
    unitId: 'chem-m3',
    courseCode: 'C3.2',
    title: 'Covalent Electron Sharing, Octets & Bond Order',
    subtitle: 'Build single, double, and triple covalent bonds when two nonmetals refuse to surrender valence electrons.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-2',
    prerequisiteIds: ['chem-c-2-5'],
    prerequisites: ['Electron Shells & Valence Electrons (C2.5)'],
    centralQuestion: 'Why is nitrogen gas N₂ (78% of every breath you take) nearly impossible to tear apart while fluorine gas F₂ snaps at the slightest spark?',
    interactionSummary: 'Inspect shared-electron molecular structures (`H₂O`, `CO₂`, `CH₄`, `NH₃`) on the Bonding Explorer.',
    observableOutcome: 'Count shared vs. lone valence pairs in Lewis structures and relate bond order (1, 2, 3) to bond length and strength.',
    buildDiscover: {
      title: 'Compare Single-Bonded H₂O vs. Double-Bonded CO₂',
      prompt:
        'Toggle between `H₂O`, `CH₄`, `NH₃`, and `CO₂` (`O=C=O`). Notice how nonmetals complete 8-electron octets (`2` for `H`) via {{term:covalent-bond|shared electron pairs}}!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'vsepr-polarity',
        initialPreset: 'co2',
      },
      insightCallout:
        'More shared pairs between two nuclei = higher bond order (single < double < triple) = SHORTER and STRONGER bond!',
    },
    whyItWorks: {
      title: 'Counting Shared Pairs & Bond Order',
      prompt:
        'Each covalent bond line represents `2` shared valence electrons tugged inward by both positive nuclei simultaneously:',
      equation: 'Bond Order  =  (# of shared electron pairs between 2 atoms)',
      equationCaption: 'Single (C–C, 154 pm, 348 kJ/mol) → Double (C=C, 134 pm, 614 kJ/mol) → Triple (C≡C, 120 pm, 839 kJ/mol).',
      workedExample: {
        title: 'Why Atmospheric Nitrogen (N≡N) Wears Triple Armor',
        problem: 'Each nitrogen atom (Group 15) brings 5 valence electrons and needs 3 more to reach an octet of 8. Find the bond order and lone pairs in N₂.',
        steps: [
          {
            expression: 'Total valence e⁻ = 5 + 5 = 10 electrons (5 pairs)',
            explanation: 'Sharing 3 pairs in the middle (`:N≡N:`) lets BOTH nitrogen atoms count 6 shared + 2 lone = 8 octet electrons!',
          },
          {
            expression: 'Bond Order = 3 (triple bond, 945 kJ/mol!)',
            explanation: 'Six shared electrons pull the two N nuclei to 110 pm—making N₂ ultra-stable against casual reaction.',
          },
        ],
        takeaway: 'Melting or boiling a molecular substance like dry ice CO₂ separates neighbor molecules—it NEVER breaks C=O covalent bonds!',
      },
      goDeeper: {
        title: 'Potential Energy Wells & Sigma/Pi Orbital Overlap',
        formula: 'V_Morse(r) = D_e · (1 − exp(−a(r − r_e)))² − D_e',
        body: 'Why do two hydrogen atoms stop approaching at exactly r_e = 74 pm instead of crashing their nuclei together? Far apart, electron–proton attraction lowers potential energy; closer than 74 pm, fierce proton–proton repulsion shoots energy skyward! In quantum orbital terms, the first shared pair forms a head-on σ (sigma) bond along the internuclear axis, while 2nd and 3rd pairs overlap side-by-side above and below the axis as π (pi) bonds.',
        dimensionalOrEngineeringNote: 'Hydrogen only fills the 1st shell (capacity 2), so H always stops at a "duet" (1 single bond, 0 lone pairs), never 8!',
      },
    },
    yourTurn: {
      title: 'Count Total Shared Electrons in Carbon Dioxide',
      prompt:
        'A carbon dioxide molecule has Lewis structure `O=C=O` (two double bonds around central carbon, plus two lone pairs on each oxygen). How many **individual electrons** are actively **shared inside the bonds** of one `CO₂` molecule?',
      mathInput: {
        prompt: 'Enter shared bonding electrons in O=C=O:',
        correctAnswer: 8,
        acceptedAnswers: ['8'],
        tolerance: 0,
        unit: 'electrons',
        hint: 'Count the covalent bond lines in O=C=O (4 lines total) and multiply by 2 electrons per bond line!',
        explanation: 'Exact! Each double bond shares 4 electrons (2 pairs), so two C=O double bonds share 8 bonding electrons (while 8 more sit as oxygen lone pairs = 16 valence e⁻ total).',
        misconceptions: [
          {
            value: '4',
            feedback: '4 is the number of shared PAIRS (bond lines)—each line holds 2 electrons, so 4 × 2 = 8 electrons!',
          },
          {
            value: '16',
            feedback: '16 is the total valence count (bonding + oxygen lone pairs); half of those (8) sit shared in the C=O double bonds.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Rank Carbon–Oxygen Bond Length & Strength',
      prompt: 'Compare the carbon–oxygen bond across methanol (`H₃C–OH`, single), formaldehyde (`H₂C=O`, double), and carbon monoxide (`:C≡O:`, triple).',
      quizPrompt: 'Which molecule has the SHORTEST and STRONGEST carbon–oxygen bond?',
      options: [
        {
          id: 'a',
          label: 'Carbon monoxide (:C≡O:) — bond order 3 pulls C and O closest (113 pm) with highest bond energy (1,072 kJ/mol)',
          feedback: 'Spot on! Three shared electron pairs create the strongest electrostatic glue and tightest internuclear distance.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Methanol (H₃C–OH) — single bonds stretch longest and therefore hold the most spring energy',
          feedback: 'Longer single bonds (bond order 1, 143 pm) have weaker attraction and break at roughly one-third the energy (358 kJ/mol).',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Formaldehyde (H₂C=O) — double bonds are always stronger than crowded triple bonds',
          feedback: 'Triple bonds outpull double bonds despite electron crowding; bond strength climbs 1 < 2 < 3.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'All three C–O bonds have identical length because carbon and oxygen have fixed atomic radii',
          feedback: 'Covalent bond length shrinks substantially as shared bond order rises from 1 (143 pm) → 2 (121 pm) → 3 (113 pm)!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.3
  buildChemistryCourseLesson({
    id: 'chem-c-3-3',
    unitId: 'chem-m3',
    courseCode: 'C3.3',
    title: 'Metallic Bonding & the Delocalized Electron Sea',
    subtitle: 'Explain why solid copper conducts electricity and bends into wire while salt shatters into dust.',
    durationMinutes: 5,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-2-6'],
    prerequisites: ['Periodic Table Architecture (C2.6)'],
    centralQuestion: 'Why can a blacksmith hammer red-hot iron or cold gold leaf thinner than hair without shattering a single bond?',
    interactionSummary: 'Run all four diagnostic bench tests on Sample Z to verify solid-state metallic conduction and insolubility.',
    observableOutcome: 'Connect delocalized valence electron seas to solid conductivity, thermal transfer, luster, malleability, and ductility.',
    buildDiscover: {
      title: 'Probe Metallic Sample Z on the Diagnostic Bench',
      prompt:
        'Select **Sample Z** (`Z`), then test **Solid Conductivity**, **Water Solubility**, and **Melting Point**. Contrast {{term:metallic-bonding|metallic electron-sea conduction}} against ionic Sample X!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'bond-types',
        mysterySampleId: 'sample-z',
      },
      insightCallout:
        'Conducts electricity WHILE SOLID + insoluble in water = unmistakable signature of a delocalized electron sea!',
    },
    whyItWorks: {
      title: 'Non-Directional Electron Cushioning',
      prompt:
        'Metal atoms have low ionization energies, so their outer valence electrons pool into a shared mobile conduction band bathing positive metal cores (`M^{z+}`):',
      equation: 'N_mobile e⁻  =  z_valence · N_atoms     (delocalized across crystal)',
      equationCaption: 'Sliding a plane of M^{z+} cations sideways never triggers +/+ shatter because the mobile electron sea flows right with it!',
      workedExample: {
        title: 'Counting Mobile Conduction Electrons in Aluminum vs. Sodium',
        problem: 'Compare mobile sea electrons contributed per 100 metal atoms in Group 1 sodium (Na, MP 98 °C) vs. Group 13 aluminum (Al, MP 660 °C).',
        steps: [
          {
            expression: 'Sodium (1 valence e⁻):  100 × 1 = 100 sea electrons',
            explanation: 'Soft enough to slice with a butter knife because +1 Na⁺ cores sit in a sparse 1-electron-per-atom sea.',
          },
          {
            expression: 'Aluminum (3 valence e⁻):  100 × 3 = 300 sea electrons',
            explanation: 'Smaller Al³⁺ cores bathed in 3× denser electron glue make aluminum far stiffer and higher-melting (660 °C)!',
          },
        ],
        takeaway: 'Mobile electrons carry charge without moving heavy metal nuclei—so copper wires conduct for decades without wearing out.',
      },
      goDeeper: {
        title: 'Band Theory & Why Alloying Hardens Pure Gold and Iron',
        formula: 'Substitutional (Cu + Zn → Brass)   vs.   Interstitial (Fe + tiny C → Steel)',
        body: 'Pure 24-karat gold and pure iron have uniform rows of identical spheres that glide past each other almost too easily, making pure gold rings bend out of shape. Mixing in slightly differently sized copper/silver atoms (14k/18k gold) or tucking tiny carbon atoms into the gaps between iron spheres (steel!) pins atomic slip planes against sliding—dramatically boosting strength while keeping metallic electron-sea toughness!',
        dimensionalOrEngineeringNote: 'Shiny metallic luster occurs because free conduction-band electrons absorb and immediately re-emit visible photons across all wavelengths.',
      },
    },
    yourTurn: {
      title: 'Pool Valence Electrons Into a Magnesium Wire',
      prompt:
        'Magnesium (`Mg`, Group 2) contributes **2 delocalized valence electrons** per atom into the metallic electron sea. How many **mobile conduction electrons** swim across a tiny nanocluster of **250 magnesium atoms**?',
      mathInput: {
        prompt: 'Enter mobile conduction electrons for 250 Mg atoms:',
        correctAnswer: 500,
        acceptedAnswers: ['500'],
        tolerance: 0,
        unit: 'electrons',
        hint: 'Multiply 250 Mg atoms by 2 valence electrons contributed per Group 2 atom.',
        explanation: 'Spot on! 250 atoms × 2 valence e⁻/atom = 500 delocalized electrons cushioning the 250 Mg²⁺ cores.',
        misconceptions: [
          {
            value: '250',
            feedback: '250 would be for a Group 1 metal like Na; Group 2 magnesium contributes 2 outer electrons per atom!',
          },
          {
            value: '3000',
            feedback: '3,000 counts all 12 electrons per Mg atom—the 10 inner [2, 8] core electrons stay localized around each nucleus!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Distinguish Metallic vs. Ionic Conduction Mechanisms',
      prompt: 'Both a solid **copper wire (`Cu(s)`)** and **molten sodium chloride (`NaCl(l)` at 850 °C)** light up a bulb in a closed DC circuit.',
      quizPrompt: 'How does the submicroscopic charge carrier differ between the copper wire and molten salt?',
      options: [
        {
          id: 'a',
          label: 'In Cu(s), mobile delocalized electrons flow past fixed Cu cations; in NaCl(l), whole Na⁺ and Cl⁻ ions migrate',
          feedback: 'Exact physical distinction! Electronic conduction leaves Cu(s) chemically unchanged, whereas ionic migration triggers electrode reactions.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Both conduct via free Na⁺ and Cu²⁺ cations swimming toward the positive battery terminal',
          feedback: 'Copper’s heavy atomic cores stay vibrating in lattice seats while only light electrons drift; cations move toward the negative cathode.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Both conduct via free electrons, because melting NaCl releases its electrons into a metallic sea',
          feedback: 'Melting NaCl frees intact Na⁺ and Cl⁻ ions—chlorine keeps its captured octet electron!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Cu(s) conducts via moving protons while NaCl(l) conducts via moving neutrons',
          feedback: 'Protons and neutrons stay locked inside atomic nuclei in both materials.',
          isCorrect: false,
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Ohm’s Law & Drift Velocity in Conductors',
        bridgeTitle: 'Delocalized Valence Electrons Power Every Circuit',
        explanation:
          'Copper’s mobile conduction-band electron sea is the exact microscopic charge carrier driven by voltage in electrical engineering.',
        targetLessonId: 'ee-ohms-law',
      },
    ],
  }),

  // C3.4 — Integrated Flagship Lab: Why Atoms Bond (Electronegativity & Bond Polarity)
  buildChemistryCourseLesson({
    id: 'chem-bonding',
    unitId: 'chem-m3',
    track: 'flagship',
    courseCode: 'C3.4',
    badgeLabel: 'C3.4 · Flagship Lab',
    title: 'Why Atoms Bond: Electronegativity & Bond Polarity',
    subtitle: 'Run electron-cloud tug-of-war across the periodic table from pure covalent sharing to polar dipoles and ionic salts.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-2',
    prerequisiteIds: ['chem-c-2-7', 'chem-c-3-1', 'chem-c-3-2'],
    prerequisites: ['Periodic Trends (C2.7)', 'Ionic Lattices (C3.1)', 'Covalent Sharing (C3.2)'],
    centralQuestion: 'Why do two atoms sometimes share electrons 50–50, sometimes create partial δ⁺/δ⁻ poles, and other times rip electrons away into salt ions?',
    interactionSummary: 'Pair elements on the Bond Polarity & Electron Cloud Lab (`H–H`, `C–H`, `H–O`, `H–F`, `Na–Cl`) and watch the shared cloud shift with ΔEN.',
    observableOutcome: 'Compute electronegativity difference ΔEN, assign δ⁺/δ⁻ bond dipoles, and interpret bonding as a continuous spectrum.',
    buildDiscover: {
      title: 'Play Tug-of-War With the Shared Electron Cloud',
      prompt:
        'Click presets `H–H`, `C–H`, `H–O`, `H–F`, and `Na–Cl` (or mix custom atoms!). Watch {{term:electronegativity|electronegativity}} difference `ΔEN` pull the cloud from equal sharing to {{term:dipole|polar δ⁺/δ⁻}} to ionic!',
      widget: {
        type: 'chemistry-lab',
        initialLeftSymbol: 'H',
        initialRightSymbol: 'O',
        allowSelection: true,
      },
      insightCallout:
        'Bonding is a smooth slider, not three walled boxes: ΔEN < 0.4 nonpolar → 0.4–1.8 polar {{term:covalent-bond|covalent}} → >1.8 predominantly {{term:ionic-bond|ionic}}!',
    },
    whyItWorks: {
      title: 'Pauling’s Electronegativity Difference (ΔEN)',
      prompt:
        'Subtract the two bonded atoms’ Pauling electronegativity scores (`F = 3.98` peak, `Na = 0.93` low) to measure how lopsidedly they share electrons:',
      equation: 'ΔEN  =  |EN_A  −  EN_B|',
      equationCaption: 'Higher-EN atom pulls electron density to become δ⁻ (or anion); lower-EN atom becomes δ⁺ (or cation).',
      workedExample: {
        title: 'Classifying C–H (Methane) vs. O–H (Water) vs. Na–Cl (Salt)',
        problem: 'Using EN values H = 2.20, C = 2.55, O = 3.44, Na = 0.93, Cl = 3.16, compute ΔEN and classify C–H, O–H, and Na–Cl.',
        steps: [
          {
            expression: 'C–H: |2.55 − 2.20| = 0.35 (< 0.4 → Nonpolar)   |   O–H: |3.44 − 2.20| = 1.24 (Polar: δ⁻O–Hδ⁺)',
            explanation: 'C–H shares nearly evenly (why oils are nonpolar!), whereas oxygen hogs electrons strongly in O–H.',
          },
          {
            expression: 'Na–Cl: |3.16 − 0.93| = 2.23 (> 1.8 → Ionic: Na⁺ Cl⁻)',
            explanation: 'Chlorine’s pull overwhelms sodium’s loose outer electron, forming an ionic crystal lattice.',
          },
        ],
        takeaway: 'Always point the bond dipole arrow (+→) toward the MORE electronegative atom!',
      },
      goDeeper: {
        title: 'Beyond Simple ΔEN Cutoffs: Fajans’ Rules & the van Arkel–Ketelaar Triangle',
        formula: '% Ionic Character  ≈  (1 − exp(−(ΔEN)² / 4)) × 100%',
        body: 'Why is hydrogen fluoride (HF, ΔEN = 1.78) a polar covalent gas while AlCl₃ (metal + nonmetal) forms covalent dimers, and metallic Cu–Zn has ΔEN ≈ 0 without being covalent? The van Arkel–Ketelaar triangle plots average EN (x-axis: low = metallic, high = covalent) alongside ΔEN (y-axis: high = ionic)! Furthermore, Fajans’ rules explain that tiny, highly charged cations (like Al³⁺ or Be²⁺) polarize bulky anion clouds back into partial covalent sharing.',
        dimensionalOrEngineeringNote: 'Electric dipole moment μ = q · d is measured in Debyes (1 D ≈ 3.336 × 10⁻³⁰ C·m).',
      },
    },
    yourTurn: {
      title: 'Calculate ΔEN for Hydrogen Chloride (H–Cl)',
      prompt:
        'Stomach acid relies on polar covalent **hydrogen chloride (`H–Cl`)**. Given Pauling electronegativities **EN(H) = 2.20** and **EN(Cl) = 3.16**, what is the **electronegativity difference `ΔEN`** across the `H–Cl` bond?',
      mathInput: {
        prompt: 'Enter ΔEN = |3.16 − 2.20|:',
        correctAnswer: 0.96,
        acceptedAnswers: ['0.96', '.96'],
        tolerance: 0.01,
        unit: 'Pauling units',
        hint: 'Subtract 2.20 from 3.16.',
        explanation: 'Spot on! ΔEN = 3.16 − 2.20 = 0.96, placing H–Cl squarely in the polar covalent zone (δ⁺H—Clδ⁻).',
        misconceptions: [
          {
            value: '5.36',
            feedback: 'Subtract the two electronegativities |EN_Cl − EN_H| to measure tug-of-war imbalance rather than adding them!',
          },
          {
            value: '-0.96',
            feedback: 'ΔEN is defined as a positive magnitude |EN_A − EN_B| = +0.96.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Assign Partial Charges on a Carbonyl Group (C=O)',
      prompt: 'Sugars, proteins, and DNA bases all contain **carbonyl bonds (`C=O`)**, where `EN(C) = 2.55` and `EN(O) = 3.44` (`ΔEN = 0.89`).',
      quizPrompt: 'How is electron density distributed across the C=O double bond?',
      options: [
        {
          id: 'a',
          label: 'Polar covalent with δ⁺ on carbon and δ⁻ on oxygen, because oxygen pulls shared electrons stronger',
          feedback: 'Exact! Oxygen’s higher electronegativity (3.44 > 2.55) shifts shared density onto O (δ⁻), leaving C electrophilic (δ⁺).',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Ionic C²⁺ and O²⁻ crystal ions, because double bonds transfer two full electrons',
          feedback: 'Both C and O are nonmetals with ΔEN = 0.89, keeping the C=O bond strongly shared (polar covalent), not ionic.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Polar covalent with δ⁻ on carbon and δ⁺ on oxygen, because carbon sits closer to the center',
          feedback: 'Partial negative δ⁻ always lands on the MORE electronegative atom (oxygen, 3.44).',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Purely nonpolar covalent, because sharing 4 electrons forces a 50–50 split',
          feedback: 'Double bonds can be strongly polar whenever the two bonded elements differ in electronegativity!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.5
  buildChemistryCourseLesson({
    id: 'chem-c-3-5',
    unitId: 'chem-m3',
    courseCode: 'C3.5',
    title: '3D Molecular Shape (VSEPR) & Whole-Molecule Polarity',
    subtitle: 'See why two invisible lone pairs bend water into an electric magnet while linear CO₂ cancels flat to zero.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-bonding'],
    prerequisites: ['Electronegativity & Bond Polarity (C3.4)'],
    centralQuestion: 'Both CO₂ and H₂O contain three atoms with strongly polar bonds—so why is H₂O strongly polar while CO₂ is completely nonpolar?',
    interactionSummary: 'Switch among H₂O, CO₂, CH₄, and NH₃ on the VSEPR Explorer to compare 3D bond angles and vector cancellation.',
    observableOutcome: 'Predict 3D VSEPR geometry (linear, trigonal planar, tetrahedral, pyramidal, bent) and determine whole-molecule polarity.',
    buildDiscover: {
      title: 'Compare Linear CO₂ Against Bent H₂O & Pyramidal NH₃',
      prompt:
        'Click `CO₂`, `CH₄`, `NH₃`, and `H₂O` on the {{term:vsepr-polarity|VSEPR & Polarity Explorer}}. Watch how unshared lone pairs on central `N` and `O` bend the 3D angle and prevent bond dipoles from canceling!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'vsepr-polarity',
        initialPreset: 'h2o',
      },
      insightCallout:
        'Polar bonds ≠ polar molecule! Symmetric 3D shapes (`CO₂` 180°, `CH₄`/`CCl₄` 109.5°) cancel equal pulls to zero!',
    },
    whyItWorks: {
      title: 'Electron-Domain Repulsion & Dipole Vector Sum',
      prompt:
        'Count ALL electron domains on the central atom (each single/double/triple bond = `1` domain; each lone pair = `1` domain). Whole-molecule dipole adds bond arrows as 3D vectors:',
      equation: 'μ_net  =  ∑ μ⃗_bond     (= 0 if symmetric;  ≠ 0 if asymmetric)',
      equationCaption: '2 domains → 180° linear | 3 → 120° trigonal planar | 4 → 109.5° tetrahedral (~107° w/ 1 LP, ~104.5° w/ 2 LP).',
      workedExample: {
        title: 'Why O=C=O Is 180° Straight While H–O–H Bends to 104.5°',
        problem: 'Count electron domains on central C in CO₂ vs. central O in H₂O, and determine net polarity for each.',
        steps: [
          {
            expression: 'CO₂: 2 double-bond domains + 0 lone pairs on C  ⇒  180° Linear',
            explanation: 'Two equal C=O dipoles point 180° opposite (`←C→`) and cancel exactly (`μ_net = 0`, nonpolar!).',
          },
          {
            expression: 'H₂O: 2 single-bond domains + 2 lone pairs on O  ⇒  4 domains (Bent 104.5°)',
            explanation: 'Two plump lone pairs squeeze H–O–H to 104.5°, so both H→O dipoles add upward into a strong net dipole!',
          },
        ],
        takeaway: 'Draw the Lewis structure FIRST—forgetting central lone pairs is the #1 molecular geometry trap!',
      },
      goDeeper: {
        title: 'Why Lone Pairs Squeeze Tetrahedral Angles (109.5° → 107° → 104.5°)',
        formula: 'CH₄ (0 LP): 109.5°   >   NH₃ (1 LP): 107.0°   >   H₂O (2 LP): 104.5°',
        body: 'All three molecules—methane CH₄, ammonia NH₃, and water H₂O—surround their central atom with 4 total electron domains arranged in a tetrahedron! Why does the bond angle tighten by ~2.5° per lone pair? A bonding pair is stretched tightly between TWO positive nuclei, whereas an unshared lone pair is held only by the central nucleus—spreading out wider near the core and shoving neighboring bonds slightly closer together.',
        dimensionalOrEngineeringNote: 'Greenhouse warming depends on 3D geometry: asymmetric stretching and bending modes of CO₂, H₂O, and CH₄ create oscillating dipoles that absorb outgoing Earth infrared radiation.',
      },
    },
    yourTurn: {
      title: 'Predict Bond Angle for Symmetrical BF₃',
      prompt:
        'Boron trifluoride (`BF₃`) has **3 single-bond electron domains** and **0 lone pairs** around central boron, spreading equally in a flat **trigonal planar** circle (`360°` divided evenly among 3 bonds). What is the **F–B–F bond angle** in degrees?',
      mathInput: {
        prompt: 'Enter F–B–F trigonal planar bond angle (°):',
        correctAnswer: 120,
        acceptedAnswers: ['120', '120.0'],
        tolerance: 0.5,
        unit: '°',
        hint: '3 electron domains in a flat plane split 360° into 3 equal slices (360 ÷ 3).',
        explanation: 'Exact! 3 domains with 0 lone pairs spread 120° apart in a flat triangle—canceling all three B–F bond dipoles to 0!',
        misconceptions: [
          {
            value: '107',
            feedback: '107° occurs in NH₃, which has 3 bonds PLUS 1 invisible lone pair (4 domains total); BF₃ has 0 lone pairs on boron!',
          },
          {
            value: '90',
            feedback: '90° divides 360° by 4—three domains maximize separation at 120°!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Test Carbon Tetrachloride (CCl₄) vs. Chloroform (CHCl₃)',
      prompt: 'Central carbon (`4 valence e⁻, 0 lone pairs`) forms 4 tetrahedral bonds (`109.5°`) in both `CCl₄` and `CHCl₃` (`Cl` is much more electronegative than `C` and `H`).',
      quizPrompt: 'Which liquid is NONPOLAR overall, and which is POLAR overall?',
      options: [
        {
          id: 'a',
          label: 'CCl₄ is nonpolar (four identical C–Cl vectors cancel symmetrically); CHCl₃ is polar (lopsided 3 Cl vs 1 H)',
          feedback: 'Spot on! Tetrahedral symmetry cancels four equal pulls in CCl₄, while swapping one Cl for H breaks symmetry in CHCl₃.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Both are strongly polar because every C–Cl bond is polar',
          feedback: 'Four identical C–Cl vectors pointing to the corners of a regular tetrahedron sum to exact vector zero!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'CCl₄ is polar because it has more chlorine atoms; CHCl₃ is nonpolar',
          feedback: 'More identical polar bonds arranged symmetrically actually RESTORE cancellation (μ_net = 0)!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Both are flat 90° squares whose opposite corners cancel',
          feedback: 'Four electron domains spread in 3D at 109.5° (tetrahedral), which beats cramped 90° flat squares!',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.6
  buildChemistryCourseLesson({
    id: 'chem-c-3-6',
    unitId: 'chem-m3',
    courseCode: 'C3.6',
    title: 'Intermolecular Forces & Boiling-Point Gaps',
    subtitle: 'Rank London dispersion, dipole–dipole, and hydrogen bonding to explain a 261 °C boiling gap between CH₄ and H₂O.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-3-5'],
    prerequisites: ['3D Molecular Shape & Polarity (C3.5)'],
    centralQuestion: 'Methane (CH₄, 16 g/mol) and water (H₂O, 18 g/mol) weigh almost the exact same—why does methane boil at −161 °C while water waits until +100 °C?',
    interactionSummary: 'Compare boiling points across CH₄ (−161 °C), CO₂ (−78 °C), NH₃ (−33 °C), and H₂O (+100 °C) on the Explorer.',
    observableOutcome: 'Identify dominant intermolecular forces (IMFs) and predict relative boiling points, vapor pressures, and miscibility.',
    buildDiscover: {
      title: 'Compare Boiling Points Across Four Small Molecules',
      prompt:
        'Click `CH₄`, `CO₂`, `NH₃`, and `H₂O` in order and read **Observable Boiling Point** + **Dominant Attraction**. Watch {{term:intermolecular-forces|intermolecular hydrogen bonds}} launch `H₂O` to `100 °C`!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'vsepr-polarity',
        initialPreset: 'ch4',
      },
      insightCallout:
        'Hydrogen bonding requires H covalently bonded directly to N, O, or F—never C–H alone!',
    },
    whyItWorks: {
      title: 'Three Tiers of Neighbor Stickiness (IMFs)',
      prompt:
        'Boiling overcomes gentle sticky attractions BETWEEN neighbor molecules (5–40 kJ/mol), leaving covalent bonds (350–1,000 kJ/mol) untouched. For similar-sized molecules:',
      equation: 'T_boil :  London Dispersion  <  Dipole–Dipole  <  Hydrogen Bonding',
      equationCaption: 'Warning: in large molecules with huge electron clouds (octane, candle wax), total London dispersion grows strong enough to win!',
      workedExample: {
        title: 'Ranking Ethane (C₂H₆), Fluoromethane (CH₃F), and Methanol (CH₃OH)',
        problem: 'All three molecules have 18 electrons (~30–34 g/mol). Match each to its true boiling point: −89 °C, −78 °C, or +65 °C.',
        steps: [
          {
            expression: 'C₂H₆ (nonpolar, dispersion only) → −89 °C   |   CH₃F (polar C–F, no O–H/N–H/F–H) → −78 °C',
            explanation: 'Notice CH₃F has F, yet all H atoms are bonded to C—so CH₃F has dipole–dipole attraction, NOT H-bonding!',
          },
          {
            expression: 'CH₃OH (has direct –O–H group!) → +65 °C',
            explanation: 'Direct O–H covalent bonding unlocks strong intermolecular hydrogen bonds, jumping boiling point by +143 °C!',
          },
        ],
        takeaway: '"Like dissolves like": polar/H-bonding water mixes with methanol and ethanol, while squeezing nonpolar oil into a separate layer.',
      },
      goDeeper: {
        title: 'Polarizability α & Why Halogen States March From Gas to Liquid to Solid',
        formula: 'F₂ (−188 °C, gas)  <  Cl₂ (−34 °C, gas)  <  Br₂ (+59 °C, liquid)  <  I₂ (+184 °C, solid)',
        body: 'Every halogen pair X–X is 100% nonpolar (ΔEN = 0), yet fluorine is a frigid gas, bromine is a dense red-brown liquid, and iodine forms violet crystals! Fritz London showed in 1930 that quantum zero-point fluctuations create fleeting instantaneous dipoles that induce matching dipoles in neighbors (E_disp ∝ −α² / r⁶). Iodine’s 106-electron cloud is vastly softer and more polarizable (larger α) than fluorine’s tight 18-electron cloud.',
        dimensionalOrEngineeringNote: 'Higher intermolecular attraction means LOWER room-temperature vapor pressure (slower evaporation) and higher surface tension.',
      },
    },
    yourTurn: {
      title: 'Measure the Hydrogen-Bond Boiling Boost',
      prompt:
        'Nonpolar **methane (`CH₄`)** boils at **−161 °C**, whereas hydrogen-bonded **water (`H₂O`)** boils at **+100 °C**. By how many **degrees Celsius (`ΔT`)** is water’s boiling point higher than methane’s?',
      mathInput: {
        prompt: 'Enter boiling-point gap ΔT = 100 − (−161):',
        correctAnswer: 261,
        acceptedAnswers: ['261', '261.5'],
        tolerance: 1,
        unit: '°C',
        hint: 'Subtracting a negative adds magnitudes: (+100) − (−161) = 100 + 161.',
        explanation: 'Spot on! From −161 °C up to 0 °C is 161 degrees, plus 100 more to +100 °C = an astonishing 261 °C jump powered by H-bonds!',
        misconceptions: [
          {
            value: '61',
            feedback: 'Watch the negative sign on −161 °C! Going from −161 °C across zero to +100 °C spans 100 − (−161) = 261 °C.',
          },
          {
            value: '-261',
            feedback: 'Water boils HIGHER than methane, so ΔT = T_water − T_methane = +261 °C.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Explain Constitutional Isomers (Same Formula, 102 °C Gap!)',
      prompt: '**Ethanol (`CH₃CH₂OH`, liquid, boils at `+78 °C`)** and **dimethyl ether (`CH₃–O–CH₃`, gas, boils at `−24 °C`)** have the exact same molecular formula **`C₂H₆O`** and identical molar mass (`46 g/mol`).',
      quizPrompt: 'Why does ethanol boil 102 °C higher than dimethyl ether?',
      options: [
        {
          id: 'a',
          label: 'Ethanol has an –O–H bond that forms strong intermolecular hydrogen bonds; dimethyl ether has only C–O/C–H (dipole–dipole + dispersion)',
          feedback: 'Bullseye! Only H bonded directly to O (or N/F) carries enough concentrated δ⁺ to hydrogen-bond between pure molecules.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Ethanol’s internal covalent O–H bond is harder to snap during boiling than C–O',
          feedback: 'Boiling NEVER snaps covalent bonds—ethanol vapor is still intact CH₃CH₂OH(g)!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Dimethyl ether is linear 180° around oxygen so its dipole cancels completely',
          feedback: 'Oxygen in CH₃–O–CH₃ still has 2 lone pairs (bent ~111°, slightly polar)—it simply lacks an H-bond donor H!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Ethanol forms a 3D ionic lattice in the liquid phase',
          feedback: 'Ethanol is a neutral covalent molecule (non-electrolyte), held in liquid form by hydrogen bonding.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.7
  buildChemistryCourseLesson({
    id: 'chem-c-3-7',
    unitId: 'chem-m3',
    courseCode: 'C3.7',
    title: 'Crystal Architectures: Diamond, Graphite, Salts & Metals',
    subtitle: 'Connect all four solid bonding families to melting point, hardness, solubility, and electrical conduction.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-3-1', 'chem-c-3-3', 'chem-c-3-6'],
    prerequisites: ['Ionic Lattices (C3.1)', 'Metallic Bonding (C3.3)', 'Intermolecular Forces (C3.6)'],
    centralQuestion: 'Diamond and soft pencil graphite are both 100% pure carbon—how does atomic architecture make one the hardest insulator and the other a slippery conductor?',
    interactionSummary: 'Compare ionic (X), polar molecular (Y), metallic (Z), and nonpolar molecular (W) profiles on the lab bench.',
    observableOutcome: 'Classify covalent-network, ionic, metallic, and molecular solids from melting point and solid/aqueous conductivity.',
    buildDiscover: {
      title: 'Contrast All Four Solid Profiles (X, Y, Z, W)',
      prompt:
        'Switch across **X, Y, Z, and W** on the bench and compare melting point + solid vs. aqueous conductivity. Notice how each bonding family leaves a unique property fingerprint!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'unknown-substance-lab',
        mysterySampleId: 'sample-y',
      },
      insightCallout:
        'Molecular solids (`sugar`, `wax`, `dry ice`) melt low (<300 °C); covalent networks (`diamond`, `quartz SiO₂`) demand >1,500 °C!',
    },
    whyItWorks: {
      title: 'The Four-Family Diagnostic Matrix',
      prompt:
        'Ask what must break to melt the solid, and what charge carrier (if any) is free to move:',
      equation: 'T_melt :  Molecular (IMFs)  ≪  Ionic / Metallic  <  Covalent Network (3D bonds)',
      equationCaption: 'Solid conducts → Metal (or graphite) | Only molten/(aq) conducts → Ionic | Neither conducts → Molecular (low MP) or Network (ultra-high MP).',
      workedExample: {
        title: 'Diamond vs. Graphite: Two Allotropes of Pure Carbon',
        problem: 'Explain why diamond insulates and cuts steel while graphite conducts electricity and rubs off smoothly onto paper.',
        steps: [
          {
            expression: 'Diamond: 4 tetrahedral C–C bonds/atom (0 free e⁻) → Insulator, hardest 3D cage',
            explanation: 'Every single carbon valence electron is locked in rigid 3D covalent bonds across the entire gemstone.',
          },
          {
            expression: 'Graphite: 3 planar bonds + 1 delocalized e⁻/atom → Conductive sheets sliding on dispersion!',
            explanation: 'Strong hexagonal graphene sheets conduct along each layer while weak dispersion between sheets lets layers flake onto paper.',
          },
        ],
        takeaway: 'Never guess "covalent = low melting point" until you check whether it is discrete MOLECULES (CO₂) vs. a continuous 3D NETWORK (SiO₂)!',
      },
      goDeeper: {
        title: 'Why CO₂ Is a Cold Gas (−78 °C) While SiO₂ Right Below It Is 1,710 °C Quartz Rock!',
        formula: 'CO₂: discrete O=C=O molecules   vs.   SiO₂: infinite 3D (–Si–O–Si–)ₙ tetrahedral network',
        body: 'Carbon and silicon sit in the exact same Group 14 column—why do you exhale CO₂ gas yet walk on solid SiO₂ beach sand? Small Period 2 carbon overlaps compact 2p orbitals cleanly side-by-side to form strong C=O double bonds in isolated 3-atom molecules. Larger Period 3 silicon has poor side-by-side 3p–2p π overlap, so silicon energetically prefers forming FOUR single Si–O bonds to four surrounding oxygens—locking every atom into one giant macroscopic quartz crystal!',
        dimensionalOrEngineeringNote: 'Single peeled sheets of graphite—graphene (2010 Physics Nobel Prize)—are 1 atom thick yet ~200× stronger by weight than structural steel.',
      },
    },
    yourTurn: {
      title: 'Count Covalent Neighbors in Quartz (SiO₂)',
      prompt:
        'In quartz crystal (`SiO₂`), each silicon atom bonds tetrahedrally to **4 oxygen atoms**, and each oxygen atom bridges between **2 silicon atoms**. Across a tiny quartz cluster containing **25 silicon atoms**, how many **total Si–O single covalent bonds** lock those silicon atoms into the network?',
      mathInput: {
        prompt: 'Enter total Si–O covalent bonds around 25 Si atoms:',
        correctAnswer: 100,
        acceptedAnswers: ['100'],
        tolerance: 0,
        unit: 'bonds',
        hint: 'Every silicon atom forms 4 distinct Si–O bonds (and no Si–Si bonds exist, so every Si–O bond touches exactly one Si atom): 25 × 4.',
        explanation: 'Spot on! Each Si atom anchors 4 distinct Si–O bonds, so 25 × 4 = 100 strong covalent bonds—explaining quartz’s 1,710 °C melting point!',
        misconceptions: [
          {
            value: '50',
            feedback: '50 is the count of oxygen atoms in 25 SiO₂ units—each oxygen forms 2 Si–O bonds (50 × 2 = 100 bonds)!',
          },
          {
            value: '25',
            feedback: 'Each silicon atom forms 4 tetrahedral Si–O bonds, so multiply 25 × 4 = 100.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Classify Silicon Carbide (SiC) From Lab Data',
      prompt: 'Industrial abrasive **carborundum (`SiC`)** melts/sublimes above **2,700 °C**, is completely **insoluble** in water and hexane, and **does not conduct** electricity as a pure crystal.',
      quizPrompt: 'Which solid bonding class matches every piece of lab evidence for SiC?',
      options: [
        {
          id: 'a',
          label: 'Covalent network solid — continuous 3D C–Si covalent bonds require extreme thermal energy to break',
          feedback: 'Exact diagnosis! Ultra-high MP + zero solubility + non-conduction pinpoints a diamond-like covalent network.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Discrete covalent molecular solid held together by dipole–dipole forces',
          feedback: 'Discrete molecular solids melt at low temperatures (<300–400 °C) when gentle IMFs separate.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Ionic crystal lattice of Si⁴⁺ and C⁴⁻ ions',
          feedback: 'C and Si are Group 14 neighbors (ΔEN = 0.65), sharing electrons in a 3D tetrahedral covalent network.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Metallic alloy because silicon has a shiny gray sheen',
          feedback: 'Metals conduct electricity strongly as solids; pure insulating behavior rules out a metallic electron sea.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C3.8
  buildChemistryCourseLesson({
    id: 'chem-c-3-8',
    unitId: 'chem-m3',
    courseCode: 'C3.8',
    title: 'Mystery Substance Lab: Deductive Structure Identification',
    subtitle: 'Solve unlabeled bench unknowns systematically with minimum non-destructive tests.',
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-3-7'],
    prerequisites: ['Crystal Architectures (C3.7)'],
    centralQuestion: 'Four unlabeled jars sit on your lab bench—how do three five-minute physical tests unmask every single formula without tasting or guessing?',
    interactionSummary: 'Investigate Unknowns X, Y, Z, and W using conductivity, water solubility, and melting-point tests to confirm each identity.',
    observableOutcome: 'Deduce unknown bonding classes and chemical identities from multi-property experimental evidence tables.',
    buildDiscover: {
      title: 'Crack Unknown W and Compare Against Y',
      prompt:
        'Select **Sample W**, run all four bench tests, and submit your bonding diagnosis. Then switch to **Sample Y** (`sucrose`) to see how two non-conducting solids separate cleanly by water solubility and melting point!',
      widget: {
        type: 'chem-bonding-mystery',
        mode: 'unknown-substance-lab',
        mysterySampleId: 'sample-w',
      },
      insightCallout:
        'Dissolves in water + ZERO aqueous conductivity = polar covalent molecule (like sugar), NEVER an ionic salt!',
    },
    whyItWorks: {
      title: 'Binary Decision Tree for Unknown Solids',
      prompt:
        'Each binary (yes/no) lab check cuts remaining bonding candidates in half (`2² = 4` classes resolved in 2–3 tests!):',
      equation: 'Tests Needed  ≥  log₂(N_candidates)',
      equationCaption: '1. Solid conducts? (Yes → Metal) | 2. Dissolves & (aq) conducts? (Yes → Soluble Ionic) | 3. Melts < 200 °C? (Yes → Molecular; No → Network).',
      workedExample: {
        title: 'Distinguishing White Powders NaCl vs. Sugar vs. Wax',
        problem: 'Three white solids—NaCl, sucrose (C₁₂H₂₂O₁₁), and paraffin wax (C₂₅H₅₂)—sit unlabeled. Separate their identities in two steps.',
        steps: [
          {
            expression: 'Step 1 (Stir in H₂O): Wax floats undissolved; NaCl & Sucrose dissolve clear',
            explanation: 'Nonpolar hydrocarbon wax lacks dipoles or H-bonds to mix with polar water—identifying Wax immediately!',
          },
          {
            expression: 'Step 2 (Aqueous Probe): NaCl(aq) → Bright!   |   Sucrose(aq) → Dark!',
            explanation: 'NaCl dissociates into mobile Na⁺/Cl⁻ ions; sucrose disperses as intact neutral molecules via –OH hydrogen bonds.',
          },
        ],
        takeaway: 'Evidence-based elimination beats memorizing isolated facts—always cite at least two corroborating properties.',
      },
      goDeeper: {
        title: 'Why Insoluble Ionic Salts Need a Molten Check or Acid/Flame Test',
        formula: 'CaCO₃(s) (marble): insoluble in H₂O, yet ionic (Ca²⁺ + CO₃²⁻)',
        body: 'What if an unknown white rock is insoluble in water—could it be an insoluble ionic mineral like limestone (CaCO₃) or barium sulfate (BaSO₄) rather than covalent-network quartz (SiO₂)? Yes! Lattice energy in +2/−2 salts can exceed hydration energy so few ions enter pure water. Geologists distinguish CaCO₃ from SiO₂ in seconds: a drop of dilute HCl fizzes CO₂ gas off carbonate ions while leaving quartz untouched, or melting/X-ray diffraction confirms the ionic lattice.',
        dimensionalOrEngineeringNote: 'Forensic and pharmaceutical quality-control labs pair melting-point capillaries (pure solids melt sharply within 1–2 °C; impure mixtures melt lower and broader!) with infrared spectroscopy.',
      },
    },
    yourTurn: {
      title: 'Spot Melting-Point Depression in an Impure Aspirin Sample',
      prompt:
        'Pure crystalline **aspirin** melts sharply at **136 °C**. A student’s damp, unwashed synthesis batch begins melting at **127 °C**. By how many **degrees Celsius** is the onset melting point depressed below pure aspirin?',
      mathInput: {
        prompt: 'Enter melting-point depression (136 − 127):',
        correctAnswer: 9,
        acceptedAnswers: ['9', '9.0'],
        tolerance: 0.1,
        unit: '°C',
        hint: 'Subtract the observed impure melting onset (127 °C) from pure aspirin’s 136 °C benchmark.',
        explanation: 'Spot on! Foreign molecules disrupt crystal packing, depressing melting onset by 9 °C and warning the chemist to recrystallize!',
        misconceptions: [
          {
            value: '-9',
            feedback: 'Report the magnitude of the depression below 136 °C as +9 °C.',
          },
          {
            value: '263',
            feedback: 'Subtract 136 − 127 rather than adding the two Celsius temperatures.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Solve Mystery Solid Q From Four Clues',
      prompt: 'Mystery Solid `Q` is a white crystalline powder that: (1) **does NOT conduct** as a dry solid, (2) **dissolves readily** in water, (3) **does NOT conduct** in aqueous solution, and (4) **melts cleanly at 186 °C**.',
      quizPrompt: 'Which bonding architecture and candidate substance match Solid Q?',
      options: [
        {
          id: 'a',
          label: 'Polar covalent molecular solid with –OH groups (such as sucrose, C₁₂H₂₂O₁₁)',
          feedback: 'Open-and-shut case! Water solubility proves polar/H-bonding groups; zero (aq) conduction + 186 °C MP prove neutral molecules.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Soluble ionic crystal lattice (such as potassium bromide, KBr)',
          feedback: 'Any soluble ionic salt releases mobile cations and anions in water, lighting the aqueous conductivity tester brightly!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Nonpolar covalent hydrocarbon solid (such as paraffin wax)',
          feedback: 'Nonpolar hydrocarbons are insoluble in polar water and melt much lower (~55–65 °C).',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '3D covalent network solid (such as crushed quartz, SiO₂)',
          feedback: 'Covalent networks neither dissolve in water nor melt anywhere near a gentle 186 °C!',
          isCorrect: false,
        },
      ],
    },
  }),
];
