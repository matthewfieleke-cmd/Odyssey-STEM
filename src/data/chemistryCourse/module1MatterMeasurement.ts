import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_1_LESSONS: Lesson[] = [
  // C1.1
  buildChemistryCourseLesson({
    id: 'chem-c-1-1',
    unitId: 'chem-m1',
    courseCode: 'C1.1',
    title: 'Three Views of Matter: Beaker, Particles & Symbols',
    subtitle: 'Translate fluently among lab observations, molecular spacing, and state-labeled chemical formulas.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: [],
    prerequisites: ['Curiosity and everyday arithmetic'],
    centralQuestion: 'When ice melts and boils into steam, why does the formula stay H₂O while every visible property transforms?',
    interactionSummary: 'Sweep water temperature across −30 °C to 140 °C while comparing beaker, particle, and symbolic views.',
    observableOutcome: 'Connect macroscopic observations, particle motion, and symbolic state tags (s), (l), (g), and (aq).',
    buildDiscover: {
      title: 'Sweep Water Across All Three Lenses',
      prompt:
        'Slide temperature from −20 °C to 120 °C on {{term:johnstone-triangle|Johnstone’s Triangle}} bench. Watch how neighbor spacing changes while every molecule stays intact H₂O.',
      widget: {
        type: 'chem-matter-separation',
        mode: 'triplet-phases',
        initialSubstance: 'water',
        initialTempC: 25,
      },
      insightCallout:
        'One isolated H₂O molecule is neither wet nor solid—phases emerge only from how trillions of neighbors pack and move.',
    },
    whyItWorks: {
      title: 'Atoms Inside Molecules vs. Spacing Between Them',
      prompt:
        'Subscripts count bonded atoms inside one molecule, while state tags in parentheses record how whole molecules arrange together:',
      equation: 'H₂O(s)  →  H₂O(l)  →  H₂O(g)',
      equationCaption: 'Formula H₂O stays fixed (2 H : 1 O); only phase tags (s) solid, (l) liquid, and (g) gas change.',
      workedExample: {
        title: 'Counting Atoms Across Five Steam Molecules',
        problem: 'A tiny vapor droplet evaporates into 5 separate H₂O(g) molecules. How many total atoms are floating in that sample?',
        steps: [
          {
            expression: 'Atoms per H₂O molecule = 2 H + 1 O = 3 atoms',
            explanation: 'Subscript 2 applies to hydrogen and an unwritten 1 applies to oxygen inside each bent molecule.',
          },
          {
            expression: 'Total atoms = 5 × 3 = 15 atoms (10 H and 5 O)',
            explanation: 'Boiling spreads the 5 molecules far apart without splitting a single O–H bond.',
          },
        ],
        takeaway: 'Never confuse changing state tags (l) → (g) with breaking internal chemical bonds.',
      },
      goDeeper: {
        title: 'Why Johnstone’s Triangle Unlocks Chemistry',
        formula: 'N_total = k · (a + b)  for  k XₐY_b',
        body: 'In 1982, chemistry educator Alex Johnstone showed why beginners feel overwhelmed: experts effortlessly hop among visible lab changes (macroscopic), invisible moving spheres (submicroscopic), and compact formulas like NaCl(aq) (symbolic) inside a single sentence. Anchoring every symbol to a particle picture prevents memorizing formulas as meaningless letters.',
        dimensionalOrEngineeringNote: 'State tags: (s) crystal solid, (l) pure liquid, (g) gas, and (aq) dissolved in water.',
      },
    },
    yourTurn: {
      title: 'Count Total Atoms in Ice Crystals',
      prompt:
        'A nanoscale frost cluster contains **8** intact water molecules written as `8 H₂O(s)`. How many **total individual atoms** (hydrogen + oxygen combined) sit inside those 8 molecules?',
      mathInput: {
        prompt: 'Enter total atom count in 8 H₂O(s):',
        correctAnswer: 24,
        acceptedAnswers: ['24'],
        tolerance: 0,
        unit: 'atoms',
        hint: 'Each H₂O molecule holds 2 hydrogen atoms + 1 oxygen atom = 3 atoms. Multiply by 8 molecules.',
        explanation: 'Spot on! Each H₂O unit contains 3 bonded atoms (2 H + 1 O), so 8 × 3 = 24 atoms total.',
        misconceptions: [
          {
            value: '16',
            feedback: '16 counts only the hydrogen atoms (8 × 2). Remember to add the 8 oxygen atoms too!',
          },
          {
            value: '10',
            feedback: 'Multiply the front molecule count (8) by the 3 atoms inside each H₂O rather than adding.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose Boiling Bubbles at 100 °C',
      prompt: 'When pure liquid water boils vigorously in a clean kettle, what is inside the rising clear bubbles?',
      quizPrompt: 'Select the accurate submicroscopic and symbolic description of boiling water bubbles:',
      options: [
        {
          id: 'a',
          label: 'Intact H₂O(g) water vapor molecules spaced far apart',
          feedback: 'Correct! Boiling overcomes attractions between H₂O neighbors while keeping covalent O–H bonds intact.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Split H₂(g) and O₂(g) gases from broken water molecules',
          feedback: 'Splitting O–H bonds requires electrolysis or extreme >2,000 °C heat, not gentle 100 °C boiling.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Pure room air created out of heat energy',
          feedback: 'Heat is thermal motion, not matter; once tiny dissolved air escapes early, boiling bubbles are pure steam.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Empty H₂O(s) ice cages floating upward',
          feedback: 'At 100 °C water enters the gas phase H₂O(g), where fast molecules fly freely rather than locking into ice.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.2
  buildChemistryCourseLesson({
    id: 'chem-c-1-2',
    unitId: 'chem-m1',
    courseCode: 'C1.2',
    title: 'Elements, Compounds & Mixtures at the Particle Scale',
    subtitle: 'Classify pure substances and variable mixtures by asking two sharp particle questions.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-1',
    prerequisiteIds: ['chem-c-1-1'],
    prerequisites: ['Three Views of Matter (C1.1)'],
    centralQuestion: 'How can diatomic oxygen gas O₂ be a pure element while brass metal is a mixture and salt NaCl is a compound?',
    interactionSummary: 'Inspect iron filings, quartz sand, and table salt side-by-side in the mixture beaker and test physical separation.',
    observableOutcome: 'Distinguish elements, compounds, homogeneous solutions, and heterogeneous mixtures from particle models.',
    buildDiscover: {
      title: 'Inspect Pure Particles Packed Into One Mixture',
      prompt:
        'Use the magnet, water, filter paper, and heat tools below to see how a {{term:matter-classification|mixture}} separates by physical properties without breaking chemical bonds.',
      widget: {
        type: 'chem-matter-separation',
        mode: 'mixture-separation',
        initialSubstance: 'iron-salt-sand',
      },
      insightCallout:
        'Compounds lock elements in a fixed bonded ratio (SiO₂ is always 1:2); mixtures blend substances in any ratio.',
    },
    whyItWorks: {
      title: 'Fixed Ratios vs. Variable Blending',
      prompt:
        'The Law of Definite Proportions guarantees every pure compound has an unchangeable atom ratio, whereas mixtures vary freely:',
      equation: 'Mass % of X  =  (m_X / m_sample) × 100%',
      equationCaption: 'Constant across every pure compound sample; adjustable in any homogeneous or heterogeneous mixture.',
      workedExample: {
        title: 'Checking Purity by Mass Percentage',
        problem: 'Pure water is always 88.8% oxygen by mass. You decompose a 50.0 g pure water sample completely—how many grams of oxygen emerge?',
        steps: [
          {
            expression: 'm_O = 50.0 g × 0.888 = 44.4 g oxygen',
            explanation: 'Every pure H₂O sample—glacier, raindrop, or lab distilled—carries the exact 88.8% O : 11.2% H mass split.',
          },
          {
            expression: 'm_H = 50.0 g − 44.4 g = 5.6 g hydrogen',
            explanation: 'Hydrogen accounts for the remaining 11.2%, confirming a fixed chemical compound rather than a variable mixture.',
          },
        ],
        takeaway: 'If you can tweak the recipe freely (like sweetening iced tea), you have a mixture, not a compound.',
      },
      goDeeper: {
        title: 'Why Diatomic Gases Trip Up Beginners',
        formula: 'Element: O₂, N₂, Fe   |   Compound: CO₂, H₂O, NaCl',
        body: 'Seven nonmetals travel in bonded twin pairs at room conditions—H₂, N₂, O₂, F₂, Cl₂, Br₂, and I₂. Because both atoms in O₂ have the exact same proton count, O₂ is a pure molecular element, not a compound! A compound requires at least two different elements chemically bonded together.',
        dimensionalOrEngineeringNote: 'Alloys like 70% Cu / 30% Zn brass are solid homogeneous mixtures (solid solutions), so they have no fixed subscript formula.',
      },
    },
    yourTurn: {
      title: 'Compute Pure-Compound Mass Recovery',
      prompt:
        'Pure table salt (`NaCl`) is always **39.3%** sodium by mass anywhere on Earth. How many grams of sodium are chemically locked inside **200 g** of pure `NaCl`? (Round to one decimal place.)',
      mathInput: {
        prompt: 'Enter mass of sodium in 200 g of pure NaCl:',
        correctAnswer: 78.6,
        acceptedAnswers: ['78.6', '79'],
        tolerance: 0.2,
        unit: 'g',
        hint: 'Multiply 200 g by the decimal mass fraction 0.393.',
        explanation: 'Exact! 200 g × 0.393 = 78.6 g of sodium (with 121.4 g of chlorine) in every 200 g sample of pure NaCl.',
        misconceptions: [
          {
            value: '39.3',
            feedback: '39.3 g is the sodium inside 100 g of salt—double it for a 200 g sample!',
          },
          {
            value: '100',
            feedback: 'Although Na and Cl are 1:1 by atom count, Cl atoms are heavier than Na atoms, so Na is 39.3% by mass.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Classify a Particle Box Accurately',
      prompt: 'A sealed glass bulb contains floating `N₂` pairs mixed evenly with single `Ar` atoms and `CO₂` trios.',
      quizPrompt: 'How does a chemist classify the contents of that glass bulb?',
      options: [
        {
          id: 'a',
          label: 'Homogeneous gas mixture of two elements (N₂, Ar) and one compound (CO₂)',
          feedback: 'Spot on! Gases mix uniformly, N₂ and Ar each contain one atom type, and CO₂ bonds carbon to oxygen.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Pure chemical compound with formula N₂ArCO₂',
          feedback: 'N₂, Ar, and CO₂ bounce off one another without bonding into one combined molecule.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Mixture of two compounds (N₂, CO₂) and one element (Ar)',
          feedback: 'Careful: N₂ has two bonded nitrogen atoms of the SAME element, making N₂ a pure diatomic element!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Heterogeneous mixture because three particle shapes are present',
          feedback: 'Gases intermingle uniformly down to the molecular scale, forming a single homogeneous gas phase.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.3
  buildChemistryCourseLesson({
    id: 'chem-c-1-3',
    unitId: 'chem-m1',
    courseCode: 'C1.3',
    title: 'Solids, Liquids, Gases & Phase Transitions',
    subtitle: 'Explain shape, volume, and compressibility from the tug-of-war between thermal motion and particle attraction.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-1-1'],
    prerequisites: ['Three Views of Matter (C1.1)'],
    centralQuestion: 'Why can your thumb squeeze an air-filled syringe to half its volume effortlessly while a water-filled syringe refuses to budge?',
    interactionSummary: 'Compare solid, liquid, and gas particle spacing and relative speed across phase boundaries.',
    observableOutcome: 'Link fixed/variable shape, volume, and compressibility directly to particle contact versus empty space.',
    buildDiscover: {
      title: 'Test Spacing and Speed Across Three Phases',
      prompt:
        'Toggle −15 °C (solid), 25 °C (liquid), and 115 °C (gas). Compare how closely molecules touch in condensed phases versus how much empty space opens up in gas.',
      widget: {
        type: 'chem-matter-separation',
        mode: 'triplet-phases',
        initialSubstance: 'water',
        initialTempC: -15,
      },
      insightCallout:
        'Between gas molecules sits pure empty vacuum—not "thinner air"—which is why gases compress easily!',
    },
    whyItWorks: {
      title: 'Volume Expansion From Liquid to Gas',
      prompt:
        'When 1 mL of liquid water vaporizes at 1 atm, molecules spread ~12 diameters apart across all three dimensions (`12³ ≈ 1,700×` volume!):',
      equation: 'V_gas / V_liquid  ≈  (d_gas / d_liquid)³',
      equationCaption: 'Tripling or multiplying 1D neighbor spacing cubes the 3D volume occupied by the sample.',
      workedExample: {
        title: 'Cubing Particle Distance Into 3D Volume',
        problem: 'If boiling spreads neighboring molecules 10 times farther apart along x, y, and z, by what factor does total sample volume grow?',
        steps: [
          {
            expression: 'Linear spacing ratio = d_gas / d_liquid = 10',
            explanation: 'Along any straight ruler line, neighbor-to-neighbor center distance increases 10-fold.',
          },
          {
            expression: '3D Volume factor = 10 × 10 × 10 = 10³ = 1,000×',
            explanation: 'Space has length, width, and height, so 10× spacing in every direction opens 1,000× the volume!',
          },
        ],
        takeaway: 'Condensed phases (solids and liquids) already touch shoulder-to-shoulder; gases are >99.9% empty space.',
      },
      goDeeper: {
        title: 'Why Temperature Plateaus During Melting and Boiling',
        formula: 'q_phase = m · ΔH_transition   (at constant T)',
        body: 'If you heat crushed ice steadily on a hotplate, the thermometer climbs to 0 °C and then pauses flat until the very last crystal melts! During a phase change, added heat energy goes entirely into stretching intermolecular attractions (potential energy) rather than speeding molecules up (kinetic energy).',
        dimensionalOrEngineeringNote: 'Hydraulic car brakes rely on liquid incompressibility: touching liquid molecules transmit pedal force instantly instead of squishing.',
      },
    },
    yourTurn: {
      title: 'Cube the Spacing Ratio',
      prompt:
        'Suppose compressing a gas pushes molecules **2 times closer** together along every axis (`length`, `width`, and `height` each become `1/2` as large). By what factor does the **3D gas volume shrink**? (Enter the shrink factor, e.g. `4` if 4× smaller.)',
      mathInput: {
        prompt: 'Volume shrink factor when 1D spacing halves:',
        correctAnswer: 8,
        acceptedAnswers: ['8'],
        tolerance: 0,
        unit: '× smaller',
        hint: 'Multiply the 1D factor across all three dimensions: 2 × 2 × 2.',
        explanation: 'Exactly! Halving distance along x, y, and z shrinks 3D volume by 2³ = 8 times.',
        misconceptions: [
          {
            value: '2',
            feedback: '2× is along one single line; volume spans length × width × height (2³).',
          },
          {
            value: '6',
            feedback: 'Cube 2 (2 × 2 × 2 = 8) rather than multiplying 2 × 3!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Explain Flow Without Compressibility',
      prompt: 'Liquid hydraulic oil pours smoothly to fill curved tubing, yet resists compression under tons of force.',
      quizPrompt: 'Which particle model explains why liquids both flow freely AND resist compression?',
      options: [
        {
          id: 'a',
          label: 'Particles stay in close contact with virtually no empty gaps, yet slide past neighbors freely',
          feedback: 'Exact match! Sliding past neighbors lets liquids pour; shoulder-to-shoulder contact resists squeezing.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Particles lock into rigid lattice seats that stretch slightly when poured',
          feedback: 'Locked lattice seats describe solids, which keep their own rigid shape instead of pouring.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Particles sit far apart in vacuum but repel magnetically when squeezed',
          feedback: 'Wide vacuum gaps belong to gases, which compress easily long before electron clouds touch.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Individual atoms flatten into liquid pancakes when melted',
          feedback: 'Atoms and molecules keep their size and internal bonds during melting; only neighbor freedom changes.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.4
  buildChemistryCourseLesson({
    id: 'chem-c-1-4',
    unitId: 'chem-m1',
    courseCode: 'C1.4',
    title: 'Lab Measurement, Meniscus Reading & Significant Figures',
    subtitle: 'Read glassware honestly to one estimated digit and convert SI metric units without losing precision.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-1-1'],
    prerequisites: ['Three Views of Matter (C1.1)'],
    centralQuestion: 'Why do chemists write 25.00 mL for a volumetric pipette but 25 mL for a wide beaker when calculators treat both as 25?',
    interactionSummary: 'Measure mass and water-displacement volume on the lab workbench while tracking significant digits.',
    observableOutcome: 'Read bottom-of-meniscus volumes with one estimated digit and round calculated ratios to honest significant figures.',
    buildDiscover: {
      title: 'Weigh and Displace on the Lab Bench',
      prompt:
        'Test mass and water-displacement volume across samples in the lab bench. Notice every measurement records {{term:significant-figures|certain digits plus one final estimated digit}}.',
      widget: {
        type: 'chem-matter-separation',
        mode: 'density-mystery',
      },
      insightCallout:
        'In chemistry, trailing zeros after a decimal (like 10.0 cm³) are NOT decoration—they prove tenth-milliliter precision!',
    },
    whyItWorks: {
      title: 'Metric Volume Equivalence & Weakest-Link Rounding',
      prompt:
        'One milliliter of liquid occupies the exact same space as one cubic centimeter of solid, and displacement subtracts initial from final meniscus readings:',
      equation: 'ΔV = V_final − V_initial     (1 mL = 1 cm³ = 10⁻³ L)',
      equationCaption: 'Read aqueous curves at eye level at the lowest center point of the U-shaped meniscus.',
      workedExample: {
        title: 'Finding Solid Volume by Water Displacement',
        problem: 'A graduated cylinder marked every 1 mL reads 20.0 mL at the bottom of the meniscus. Dropping in a copper bolt raises it to 28.5 mL. Find ΔV and convert to liters.',
        steps: [
          {
            expression: 'ΔV = 28.5 mL − 20.0 mL = 8.5 mL (= 8.5 cm³)',
            explanation: 'Both readings include 1 estimated tenths digit between 1 mL ticks; subtracting keeps the tenths place.',
          },
          {
            expression: 'V_L = 8.5 mL ÷ 1,000 mL/L = 0.0085 L',
            explanation: 'Leading zeros (0.00...) only place the decimal point, so 0.0085 L still carries 2 significant figures.',
          },
        ],
        takeaway: 'Never claim more precision in an answer than your coarsest measurement actually earned.',
      },
      goDeeper: {
        title: 'Why Water Smiles Upward While Mercury Frowns',
        formula: 'Uncertainty ≈ ±(1/10 to 1/2) of smallest scale division',
        body: 'Polar water molecules cling strongly to polar silicate (SiO₂) glass walls via hydrogen-bond adhesion, pulling the outer rim upward into a concave U-shaped meniscus. Reading from above or below eye level introduces parallax error—shifting your apparent line of sight across the tick marks.',
        dimensionalOrEngineeringNote: 'Multiplying/dividing keeps the fewest significant figures; adding/subtracting keeps the coarsest decimal place.',
      },
    },
    yourTurn: {
      title: 'Calculate Displaced Solid Volume',
      prompt:
        'A graduated cylinder initially reads **15.2 mL** at the bottom of the meniscus. After sliding a quartz pebble gently underwater, the meniscus rises to **23.7 mL**. What is the pebble’s volume in **cm³**?',
      mathInput: {
        prompt: 'Enter pebble volume (cm³):',
        correctAnswer: 8.5,
        acceptedAnswers: ['8.5'],
        tolerance: 0.05,
        unit: 'cm³',
        hint: 'Subtract V_final − V_initial, and remember 1 mL = 1 cm³ exactly.',
        explanation: 'Clean lab technique! 23.7 mL − 15.2 mL = 8.5 mL, which equals 8.5 cm³ to the tenths place.',
        misconceptions: [
          {
            value: '38.9',
            feedback: 'Subtract initial water volume from final total volume rather than adding them together.',
          },
          {
            value: '0.0085',
            feedback: '1 mL equals 1 cm³ directly (1:1)—dividing by 1,000 converts to liters, not cm³!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Pick Honest Glassware & Digits',
      prompt: 'A graduated cylinder has printed lines every **1 mL**, and the bottom of the water meniscus sits halfway between **34 mL** and **35 mL**.',
      quizPrompt: 'How should you record this volume in your lab notebook?',
      options: [
        {
          id: 'a',
          label: '34.5 mL — certain tens and ones digits plus one estimated tenths digit',
          feedback: 'Exactly right! Estimating one digit between the 1 mL marks communicates ±0.1–0.2 mL precision honestly.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: '35 mL — never guess between printed factory lines',
          feedback: 'Rounding away the visible halfway position throws away real information your eyes can resolve.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: '34.500 mL — extra zeros make calculations more accurate',
          feedback: 'Writing thousandths on a 1-mL cylinder falsely claims micrometer precision the glass cannot deliver.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '34.8 mL — read the top rim where water climbs the glass wall',
          feedback: 'Always read the flat center bottom of a concave water meniscus at eye level, never the curved rim.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.5
  buildChemistryCourseLesson({
    id: 'chem-c-1-5',
    unitId: 'chem-m1',
    courseCode: 'C1.5',
    title: 'Density as an Intensive Chemical Fingerprint',
    subtitle: 'Unmask mystery metals and liquids using mass-to-volume ratios that stay constant regardless of sample size.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-1-4'],
    prerequisites: ['Lab Measurement & Significant Figures (C1.4)'],
    centralQuestion: 'How did Gold Rush prospectors unmask glittery "Fool’s Gold" pyrite in thirty seconds using only a pocket scale and a cup of water?',
    interactionSummary: 'Weigh mystery blocks, measure displaced volume, test buoyancy in water, and identify each substance via ρ = m / V.',
    observableOutcome: 'Distinguish intensive properties (density) from extensive properties (mass, volume) and solve ρ = m / V.',
    buildDiscover: {
      title: 'Identify Unknown Solids by Mass-to-Volume Ratio',
      prompt:
        'Select each mystery sample, measure both mass and displaced volume, and test it in water (`1.00 g/cm³`). Watch {{term:density|density}} expose each material’s true identity.',
      widget: {
        type: 'chem-matter-separation',
        mode: 'density-mystery',
      },
      insightCallout:
        'Chop a pure copper bar in half: mass halves and volume halves, so their ratio ρ = m / V stays locked at 8.96 g/cm³!',
    },
    whyItWorks: {
      title: 'Why Size Cancels Out in ρ = m / V',
      prompt:
        'Mass and volume are extensive (they grow with sample size), but dividing them cancels size out into an intensive fingerprint:',
      equation: 'ρ  =  m / V     (units: g/cm³  or  g/mL)',
      equationCaption: 'Objects with ρ < 1.00 g/cm³ float on liquid water; objects with ρ > 1.00 g/cm³ sink.',
      workedExample: {
        title: 'Testing a Glittering River Nugget',
        problem: 'A shiny yellow nugget weighs 38.6 g and displaces 2.0 cm³ of water. Is it real gold (19.3 g/cm³) or Fool’s Gold pyrite (5.0 g/cm³)?',
        steps: [
          {
            expression: 'ρ = 38.6 g ÷ 2.0 cm³ = 19.3 g/cm³',
            explanation: 'Divide measured grams by displaced cubic centimeters to find grams packed into each 1 cm³.',
          },
          {
            expression: '19.3 g/cm³ matches pure Gold (Au)!',
            explanation: 'An equal-sized 2.0 cm³ pyrite cube would have weighed only 10.0 g.',
          },
        ],
        takeaway: 'Color can bluff your eyes, but atomic mass and crystal packing inside ρ = m / V never lie.',
      },
      goDeeper: {
        title: 'Plotting Mass vs. Volume Reveals Density as Slope',
        formula: 'm = ρ · V   (straight line through origin with slope ρ)',
        body: 'In analytical labs, instead of trusting a single pebble, chemists weigh five different-sized pieces of the same alloy and plot Mass (y-axis) against Volume (x-axis). All five points fall on a straight line through (0, 0) whose slope Δm / ΔV averages out random reading noise.',
        dimensionalOrEngineeringNote: '1 g/cm³ equals exactly 1,000 kg/m³ in SI base units because 1 m³ holds 10⁶ cm³ while 1 kg holds 10³ g.',
      },
    },
    yourTurn: {
      title: 'Unmask an Unknown Silver Metal Cylinder',
      prompt:
        'An aerospace technician weighs a shiny metal bolt at **27.0 g**, and water displacement measures **10.0 cm³**. Calculate its density **ρ** in **g/cm³** (identifying lightweight aluminum!).',
      mathInput: {
        prompt: 'Enter metal density ρ (g/cm³):',
        correctAnswer: 2.7,
        acceptedAnswers: ['2.7', '2.70'],
        tolerance: 0.02,
        unit: 'g/cm³',
        hint: 'Divide mass m = 27.0 g by volume V = 10.0 cm³.',
        explanation: 'Nailed it! ρ = 27.0 g / 10.0 cm³ = 2.70 g/cm³, the classic intensive fingerprint of aluminum.',
        misconceptions: [
          {
            value: '270',
            feedback: 'Divide mass by volume (27.0 ÷ 10.0) rather than multiplying m × V.',
          },
          {
            value: '0.37',
            feedback: 'You divided V ÷ m! Density is mass per unit volume: m ÷ V.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Predict Sinking, Floating & Cutting in Half',
      prompt: 'A solid block of maple wood has mass `140 g` and volume `200 cm³` (`ρ = 0.70 g/cm³`). You saw the block cleanly into two smaller pieces.',
      quizPrompt: 'What is the density of ONE smaller piece, and what happens in pure water (1.00 g/cm³)?',
      options: [
        {
          id: 'a',
          label: 'Still 0.70 g/cm³, and it floats with about 70% of its volume submerged',
          feedback: 'Exactly! Density is intensive (unchanged by cutting), and ρ < 1.00 g/cm³ means water buoys it upward.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Drops to 0.35 g/cm³, so it floats twice as high on water',
          feedback: 'Both mass (70 g) and volume (100 cm³) halve together: 70 ÷ 100 is still 0.70 g/cm³!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Still 0.70 g/cm³, but sinks because 70 g is heavier than a drop of water',
          feedback: 'Total grams never decide sinking—only density relative to the surrounding fluid (0.70 < 1.00 g/cm³) decides!',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Doubles to 1.40 g/cm³ because sawing packs wood fibers tighter',
          feedback: 'Sawing splits the sample without compressing its cellular volume; intensive density stays 0.70 g/cm³.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.6 — Integrated Explorer Lab: Why Ice Floats!
  buildChemistryCourseLesson({
    id: 'exp-chem-ice-floats',
    unitId: 'chem-m1',
    track: 'explorer',
    courseCode: 'C1.6',
    badgeLabel: 'C1.6 · Explorer Lab',
    title: 'Why Ice Floats: Hydrogen-Bonded Hexagons & Lake Life',
    subtitle: 'Cool liquid water below 0 °C to watch V-shaped molecules lock into open six-sided rings that expand by 9%.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-3',
    prerequisiteIds: ['chem-c-1-3', 'chem-c-1-5'],
    prerequisites: ['Solids, Liquids & Gases (C1.3)', 'Density Fingerprint (C1.5)'],
    centralQuestion: 'Why does solid water float on liquid water when almost every other solid sinks—and how does that save freshwater life every winter?',
    interactionSummary: 'Cool water from 20 °C down to −10 °C to watch tumbling H₂O molecules snap into open hexagonal ice and form a floating lake roof.',
    observableOutcome: 'Explain ice’s 9% volume expansion and 0.917 g/cm³ density from open hexagonal hydrogen-bonded crystal geometry.',
    buildDiscover: {
      title: 'Freeze the Lake From 20 °C Down to −6 °C',
      prompt:
        'Cool the tank past `4 °C` down to `−6 °C`. Watch {{term:hydrogen-bond|hydrogen bonds}} push molecules into open {{term:crystal-lattice|hexagonal rings}} so {{term:buoyancy|buoyancy}} floats the ice lid on top!',
      widget: {
        type: 'ice-lattice',
        initialTempC: 12,
      },
      insightCallout:
        'Liquid water peaks at 1.000 g/cm³ at 4 °C, then expands at 0 °C into open hexagonal ice at 0.917 g/cm³!',
    },
    whyItWorks: {
      title: 'Same Mass + 9% Wider Cage = Lower Density',
      prompt:
        'Freezing neither adds nor removes a single H₂O molecule, so mass `m` stays fixed while open hexagonal rings push volume `V` up by ~9%:',
      equation: 'ρ_ice = m / (1.09 · V_liquid)  ≈  0.917 g/cm³',
      equationCaption: 'Because ice {{term:density|density}} (0.917 g/cm³) < liquid water (1.000 g/cm³), solid ice floats and insulates 4 °C water underneath.',
      workedExample: {
        title: 'Why Sealing a Full Glass Bottle in the Freezer Cracks It',
        problem: 'You pour 500 mL (500 g) of liquid water at 4 °C into a rigid bottle and freeze it solid (`ρ_ice = 0.917 g/cm³`). What volume does the ice demand?',
        steps: [
          {
            expression: 'Mass stays conserved: m_ice = m_water = 500 g',
            explanation: 'Freezing rearranges hydrogen-bond geometry without creating or destroying H₂O molecules.',
          },
          {
            expression: 'V_ice = m / ρ_ice = 500 g ÷ 0.917 g/cm³ ≈ 545 cm³ (545 mL)',
            explanation: 'Those extra 45 mL of open hexagonal cage space burst sealed glass bottles and split mountain boulders!',
          },
        ],
        takeaway: 'Most solids pack tighter when frozen; water’s four-neighbor hydrogen-bond geometry props open empty hexagonal channels.',
      },
      goDeeper: {
        title: 'Why Lakes Turn Over at 4 °C Before Freezing',
        formula: 'ρ_max(H₂O) = 0.99997 g/cm³ at 3.98 °C',
        body: 'As autumn air chills a lake from 15 °C down to 4 °C, surface water grows denser and sinks—stirring oxygen all the way to the lakebed! Once surface water cools below 4 °C toward 0 °C, incipient hydrogen-bond clusters make it slightly LESS dense, so cold water stays on top and freezes into an insulating ice blanket.',
        dimensionalOrEngineeringNote: 'Archimedes’ principle tells us floating freshwater ice sits ~91.7% underwater with ~8.3% poking above the surface ("the tip of the iceberg").',
      },
    },
    yourTurn: {
      title: 'Predict Frozen Ice Volume',
      prompt:
        'A puddle holds **1,000 mL** (`1,000 g`) of liquid water at 4 °C. When it freezes completely into open hexagonal ice (`V_ice = 1.09 × V_liquid`), how many **milliliters** of space does the ice occupy?',
      mathInput: {
        prompt: 'Enter frozen ice volume (mL):',
        correctAnswer: 1090,
        acceptedAnswers: ['1090', '1090.5', '1091'],
        tolerance: 2,
        unit: 'mL',
        hint: 'Multiply 1,000 mL by 1.09 (a 9% volume expansion upon freezing).',
        explanation: 'Spot on! 1,000 mL expands by ~9% to 1,090 mL while keeping the exact same 1,000 g mass (ρ ≈ 0.917 g/mL).',
        misconceptions: [
          {
            value: '917',
            feedback: '917 g is what 1,000 mL of ice weighs—for a fixed 1,000 g of water, freezing EXPANDS volume above 1,000 mL!',
          },
          {
            value: '1000',
            feedback: 'Mass stays 1,000 g, but locking into hexagonal rings expands volume by 9% to 1,090 mL.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Imagine an Alien Ocean Where Solid Ice Sinks',
      prompt: 'Suppose water behaved like candle wax so solid ice had density `1.10 g/cm³` instead of `0.917 g/cm³`.',
      quizPrompt: 'What would happen to northern lakes during a long sub-zero winter?',
      options: [
        {
          id: 'a',
          label: 'Surface ice sheets would sink to the bottom until the lake froze solid from the bed up',
          feedback: 'Correct! Without an insulating floating ice lid, exposed top water would keep freezing and sinking.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Ice would still float because cold objects always rise in warmer fluids',
          feedback: 'Cold fluids normally sink; floating happens strictly when ρ_solid < ρ_liquid.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Water molecules would split into hydrogen and oxygen gas at 0 °C',
          feedback: 'Changing crystal packing density alters buoyancy, not covalent O–H bond stability.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Lakes would boil faster in summer because denser ice stores extra heat',
          feedback: 'Sinking bottom ice would actually stay shielded from summer sunlight and resist melting!',
          isCorrect: false,
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Aquatic Overwintering & Cellular Life',
        bridgeTitle: 'Floating Ice Shields Earth’s Biosphere',
        explanation:
          'Without water’s open hexagonal ice lattice, lakes and polar seas would freeze from the bottom up and crush complex aquatic ecosystems.',
        targetLessonId: 'bio-c-1-3',
      },
    ],
  }),

  // C1.7 — Unifies Physical vs Chemical Change + Multi-Step Separation Engineering cleanly
  buildChemistryCourseLesson({
    id: 'chem-c-1-7',
    unitId: 'chem-m1',
    courseCode: 'C1.7',
    title: 'Physical Separation vs. Chemical Bond Rearrangement',
    subtitle: 'Chain magnetism, solubility, filtration, and evaporation to isolate pure substances without breaking chemical bonds.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-2',
    prerequisiteIds: ['chem-c-1-2', 'chem-c-1-5'],
    prerequisites: ['Elements, Compounds & Mixtures (C1.2)', 'Density Fingerprint (C1.5)'],
    centralQuestion: 'Why does pouring saltwater through a coffee filter fail to trap a single grain of salt—and how do we recover both pure salt and fresh water?',
    interactionSummary: 'Execute the 4-step separation sequence on Fe + SiO₂ + NaCl and track every substance across particle and symbol views.',
    observableOutcome: 'Design ordered physical separation workflows and contrast physical phase/solubility steps against bond-breaking chemical reactions.',
    buildDiscover: {
      title: 'Rescue Pure Iron, Sand, and Salt in Order',
      prompt:
        'Try clicking **Filter Paper** first on the dry beaker to see why order matters! Then run the winning 4-step physical sequence (`Magnet → Add Water → Filter → Evaporate`).',
      widget: {
        type: 'chem-matter-separation',
        mode: 'mixture-separation',
        initialSubstance: 'iron-salt-sand',
      },
      insightCallout:
        'Dissolved Na⁺ and Cl⁻ ions are ~10,000× smaller than filter-paper pores—they slip straight through with the water!',
    },
    whyItWorks: {
      title: 'Physical Property Contrasts vs. Chemical Reactions',
      prompt:
        'Physical separations sort intact substances by magnetism, solubility, particle size, or boiling point (`NaCl` stays `NaCl`), whereas chemical reactions break and form bonds (`2 Fe + O₂ → 2 FeO`):',
      equation: '% Recovery  =  (m_recovered / m_initial) × 100%',
      equationCaption: 'Summing recovered pure fractions checks how cleanly your physical separation avoided spills or losses.',
      workedExample: {
        title: 'Auditing a Three-Component Mixture Separation',
        problem: 'You start with 25.0 g of dry Fe + SiO₂ + NaCl mixture. After magnet, water-dissolve, filter, and dry steps, you collect 5.0 g Fe, 12.0 g SiO₂, and 7.5 g NaCl. What is your total % recovery?',
        steps: [
          {
            expression: 'm_recovered = 5.0 + 12.0 + 7.5 = 24.5 g',
            explanation: 'Add the dried masses of all three isolated pure components (0.5 g remained stuck to wet filter paper).',
          },
          {
            expression: '% Recovery = (24.5 g ÷ 25.0 g) × 100% = 98.0%',
            explanation: '98.0% recovery confirms clean physical separation with zero chemical transformation.',
          },
        ],
        takeaway: 'Match each separation tool to one physical contrast: filtration uses solubility + size; distillation uses boiling point.',
      },
      goDeeper: {
        title: 'Evaporation vs. Distillation & Spotting True Chemical Change',
        formula: 'Physical: NaCl(aq) → NaCl(s) + H₂O(g)   |   Chemical: 2 NaCl(l) → 2 Na(l) + Cl₂(g)',
        body: 'Open-dish evaporation rescues dry salt crystals while letting steam escape into room air; adding a cooled condenser tube turns it into distillation so you capture pure drinking water too! Notice neither step splits NaCl into explosive sodium metal and green chlorine gas—breaking ionic or covalent bonds into brand-new formulas is the hallmark of a chemical reaction.',
        dimensionalOrEngineeringNote: 'Clues of chemical bond rearrangement include unexpected color shifts, precipitate formation from clear solutions, room-temperature gas fizzing, or heat/light emission.',
      },
    },
    yourTurn: {
      title: 'Compute Salt Mass Percent in a Beach Sample',
      prompt:
        'From a **40.0 g** dry beach sample of sand and sea salt, you dissolve, filter out **31.0 g** of clean dry sand, and evaporate the filtrate to recover **9.0 g** of pure dry `NaCl`. What **mass percent** of the original sample was salt?',
      mathInput: {
        prompt: 'Enter mass percent of NaCl in the 40.0 g sample:',
        correctAnswer: 22.5,
        acceptedAnswers: ['22.5'],
        tolerance: 0.1,
        unit: '%',
        hint: 'Divide recovered salt mass (9.0 g) by total initial mixture mass (40.0 g), then multiply by 100.',
        explanation: 'Exact! (9.0 g ÷ 40.0 g) × 100% = 22.5% NaCl (and 77.5% SiO₂ sand).',
        misconceptions: [
          {
            value: '29',
            feedback: 'You divided 9.0 g by the 31.0 g of sand—always divide by the TOTAL initial mixture mass (40.0 g)!',
          },
          {
            value: '9',
            feedback: '9.0 g is the raw salt mass; divide by 40.0 g × 100% to express it as a percentage.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Separate Physical From Chemical Changes',
      prompt: 'Compare four everyday kitchen events: (1) boiling soup water, (2) dissolving sugar in tea, (3) vinegar fizzing on baking soda, (4) distilling seawater.',
      quizPrompt: 'Which event is a TRUE chemical reaction that forms brand-new bonded molecules?',
      options: [
        {
          id: 'a',
          label: 'Vinegar fizzing on baking soda to produce new CO₂(g), H₂O(l), and sodium acetate',
          feedback: 'Correct! Atoms break old bonds and rearrange into new substances with brand-new formulas.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Boiling soup water because rising steam bubbles appear rapidly',
          feedback: 'Steam bubbles are still intact H₂O(g) molecules—phase changes are physical, not chemical.',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'Dissolving white sugar crystals in tea because the solid vanishes from sight',
          feedback: 'Intact C₁₂H₂₂O₁₁ molecules merely disperse in water and recrystallize unchanged if water evaporates.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: 'Distilling seawater into fresh drinking water and dry salt crystals',
          feedback: 'Distillation separates H₂O and NaCl by their huge boiling-point gap (100 °C vs 1,465 °C) without breaking bonds.',
          isCorrect: false,
        },
      ],
    },
  }),

  // C1.8
  buildChemistryCourseLesson({
    id: 'chem-c-1-8',
    unitId: 'chem-m1',
    courseCode: 'C1.8',
    title: 'Conservation of Mass in Open and Closed Vessels',
    subtitle: 'Solve Lavoisier’s twin mysteries of why burning logs lose weight on a grate while rusting iron gains weight.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'HS-PS1-7',
    prerequisiteIds: ['chem-c-1-7'],
    prerequisites: ['Physical Separation vs. Chemical Change (C1.7)'],
    centralQuestion: 'If chemical reactions never destroy atoms, why does campfire ash weigh far less than the wood while rusted steel wool weighs MORE than fresh steel?',
    interactionSummary: 'Adjust reactant and product counts on the particle repair bench until every single atom is conserved across the arrow.',
    observableOutcome: 'Apply conservation of mass quantitatively across open and sealed reaction vessels.',
    buildDiscover: {
      title: 'Account for Every Atom Before and After Reaction',
      prompt:
        'Use the `+` and `−` steppers on `H₂ + O₂ → H₂O` until every hydrogen and oxygen atom on the left appears on the right—demonstrating {{term:conservation-of-mass|Lavoisier’s Conservation of Mass}}.',
      widget: {
        type: 'chem-stoich-balance',
        mode: 'particle-repair',
        reactionId: 'water-synthesis',
        initialLeftA: 1,
        initialLeftB: 1,
      },
      insightCallout:
        'Invisible gases have real gram weight! Seal the flask so no gas escapes or enters, and the scale never budges.',
    },
    whyItWorks: {
      title: 'Lavoisier’s Closed-System Mass Ledger',
      prompt:
        'Because chemical reactions only swap atomic partners without creating or destroying nuclei, total mass before reaction equals total mass after:',
      equation: '∑ m_reactants  =  ∑ m_products     (sealed system)',
      equationCaption: 'Apparent mass loss on an open scale = escaped gas; apparent mass gain = captured atmospheric gas (like O₂).',
      workedExample: {
        title: 'Weighing Escaped Fizz From an Open vs. Sealed Flask',
        problem: 'In an open beaker weighing 120.0 g (vinegar + cup), you drop 10.0 g of baking soda. After fizzing stops, the open beaker weighs 125.6 g. How much CO₂ gas escaped—and what would a sealed bottle read?',
        steps: [
          {
            expression: 'Total starting mass = 120.0 g + 10.0 g = 130.0 g',
            explanation: 'In a rigid sealed bottle, trapped CO₂ gas stays on the scale, so final mass reads 130.0 g!',
          },
          {
            expression: 'm_CO₂ escaped (open beaker) = 130.0 g − 125.6 g = 4.4 g',
            explanation: 'The "missing" 4.4 g did not vanish—it floated into the room as invisible CO₂(g) molecules.',
          },
        ],
        takeaway: 'Always include invisible reactant and product gases in your mass ledger.',
      },
      goDeeper: {
        title: 'How Antoine & Marie-Anne Lavoisier Ended Alchemy (1774)',
        formula: '4 Fe(s) + 3 O₂(g) → 2 Fe₂O₃(s)   (m_rust = m_Fe + m_O₂)',
        body: 'For a century, chemists believed burning metals released a mystical weightless fire-spirit called "phlogiston." By sealing tin and mercury inside glass retorts and weighing everything to sub-milligram precision with Marie-Anne Paulze Lavoisier’s meticulous lab records, Lavoisier proved heated metals gain the exact mass of oxygen removed from the trapped air!',
        dimensionalOrEngineeringNote: 'Nuclear reactions convert tiny mass defects Δm = ΔE / c², but in ordinary chemical reactions Δm is < 10⁻⁹ g—completely undetectable on any lab balance.',
      },
    },
    yourTurn: {
      title: 'Track Oxygen Captured During Rusting',
      prompt:
        'A pad of pure iron steel wool weighs **28.0 g** on an open dish. After heating in air until it oxidizes completely into dark iron oxide (`Fe₂O₃`), the cooled solid weighs **40.0 g**. How many **grams of oxygen gas (`O₂`)** from the air bonded onto the iron?',
      mathInput: {
        prompt: 'Enter grams of O₂ captured from air:',
        correctAnswer: 12,
        acceptedAnswers: ['12', '12.0'],
        tolerance: 0.05,
        unit: 'g',
        hint: 'Use m_Fe + m_O₂ = m_oxide → subtract 28.0 g of iron from 40.0 g of final oxide.',
        explanation: 'Spot on! 40.0 g − 28.0 g = 12.0 g of invisible atmospheric O₂ latched onto the iron atoms.',
        misconceptions: [
          {
            value: '68',
            feedback: '40.0 g is the final combined oxide mass (iron + oxygen), so subtract 28.0 g from 40.0 g!',
          },
          {
            value: '0',
            feedback: 'Heat energy itself has negligible mass—the extra 12.0 g came from real O₂ atoms in room air!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Predict a Sealed Fizzing Bottle on a Digital Scale',
      prompt: 'You place a rigid, tightly capped plastic soda bottle holding `150.00 g` of water plus an unbroken `3.00 g` antacid tablet on a digital balance (`153.00 g` total), then tip the tablet into the water so it fizzes vigorously inside the sealed bottle.',
      quizPrompt: 'What does the digital scale read once the tablet finishes fizzing inside the sealed, rigid bottle?',
      options: [
        {
          id: 'a',
          label: 'Exactly 153.00 g — every atom stays trapped inside the rigid sealed bottle',
          feedback: 'Correct! Dissolving and converting solid into pressurized CO₂ gas inside a rigid closed vessel conserves mass.',
          isCorrect: true,
        },
        {
          id: 'b',
          label: 'Less than 153.00 g because gases are weightless once they leave liquid water',
          feedback: 'Gases have the exact same atomic mass as the solid atoms that formed them—trapped inside, they push down on the bottle via collisions!',
          isCorrect: false,
        },
        {
          id: 'c',
          label: 'More than 153.00 g because higher gas pressure creates extra gravity',
          feedback: 'Internal gas pressure pushes equally upward on the cap and downward on the floor—net weight stays 153.00 g.',
          isCorrect: false,
        },
        {
          id: 'd',
          label: '150.00 g until you unscrew the cap, then it jumps back to 153.00 g',
          feedback: 'Backwards! It stays 153.00 g while sealed, and DROPS slightly only when you unscrew the cap and let CO₂ hiss out!',
          isCorrect: false,
        },
      ],
    },
  }),
];
