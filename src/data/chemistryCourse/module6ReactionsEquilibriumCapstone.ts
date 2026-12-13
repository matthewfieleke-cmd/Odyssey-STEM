import type { Lesson } from '../../types/curriculum';
import { buildChemistryCourseLesson } from './lessonFactory';

export const CHEM_MODULE_6_LESSONS: Lesson[] = [
  // ── C6.1 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-1',
    unitId: 'chem-m6',
    courseCode: 'C6.1',
    title: 'Reaction Enthalpy: Bond Breaking vs. Bond Forming',
    subtitle: 'See why campfires warm your hands while instant cold packs chill on contact.',
    centralQuestion:
      'Breaking chemical bonds always costs energy—so where does the heat of a hand warmer or campfire come from?',
    interactionSummary:
      'Toggle Exothermic and Endothermic profiles in the Kinetics & Energy Workbench to compare reactant and product energy shelves.',
    observableOutcome:
      'Calculate reaction enthalpy (ΔH) from bond energies broken minus formed and connect ΔH sign to surrounding thermometer changes.',
    prerequisiteIds: ['chem-c-3-2', 'chem-c-4-3'],
    prerequisites: [
      'C3.2 Covalent Electron Sharing & Bond Strength',
      'C4.3 Reaction Families: Synthesis to Combustion',
    ],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-4',
    buildDiscover: {
      title: 'Compare Exothermic and Endothermic Energy Shelves',
      prompt:
        'Toggle between Exothermic (`ΔH < 0`) and Endothermic (`ΔH > 0`) reaction {{term:enthalpy|enthalpy}} profiles. Watch whether the product shelf lands lower (releasing heat to the beaker) or higher (pulling heat out of the beaker).',
      widget: {
        type: 'chem-kinetics-ph-redox',
        mode: 'energy-catalyst',
        initialReaction: 'exo',
        promptHint: 'Compare reactant height vs. product height to read the sign of ΔH.',
      },
      insightCallout:
        'Breaking ANY bond absorbs energy (+); forming ANY new bond releases energy (−). Net ΔH is simply the tug-of-war between the two!',
    },
    whyItWorks: {
      title: 'Pay Upfront to Break Bonds; Collect Back When New Bonds Click',
      prompt:
        'When new product bonds are stronger and deeper than old reactant bonds, the reaction pays back MORE energy than you spent breaking reactants (`ΔH < 0`), warming the surrounding water.',
      equation: 'ΔH = ΣD(bonds broken) − ΣD(bonds formed)',
      equationCaption: 'ΔH < 0 exothermic (warms surroundings)  ·  ΔH > 0 endothermic (cools surroundings)',
      workedExample: {
        title: 'Burning Hydrogen Gas (2 H₂ + O₂ → 2 H₂O)',
        problem:
          'Breaking two H–H bonds and one O=O bond costs 1370 kJ, while forming four O–H bonds releases 1854 kJ. Find ΔH.',
        steps: [
          {
            expression: 'ΔH = +1370 kJ − 1854 kJ = −484 kJ',
            explanation: 'Subtract energy released forming product bonds from energy absorbed breaking reactant bonds.',
          },
          {
            expression: 'ΔH = −484 kJ < 0  (Exothermic)',
            explanation: '484 kJ of surplus potential energy leaves the chemical system and heats the surroundings.',
          },
        ],
        takeaway: 'Never say "breaking bonds releases energy"—forming stronger product bonds is what pays out heat!',
      },
      goDeeper: {
        title: 'First Law of Thermodynamics & Constant-Pressure Enthalpy',
        formula: 'ΔH = q_p = H_products − H_reactants',
        body: 'At constant atmospheric pressure, enthalpy change ΔH equals the exact heat q_p exchanged between the chemical system and its surroundings. Notice the sign convention: when the reacting molecules lose chemical potential energy (ΔH < 0), conservation of energy requires the surrounding solvent and thermometer to gain kinetic thermal energy (+q_surr = −ΔH) and warm up.',
        dimensionalOrEngineeringNote:
          'Gas-phase average bond dissociation energies give close estimates of ΔH_rxn; exact thermochemical tables use standard enthalpies of formation ΔH°_f including phase-change contributions.',
      },
    },
    yourTurn: {
      title: 'Calculate Net Reaction Enthalpy (ΔH)',
      prompt:
        'In a gas reaction, breaking all reactant bonds absorbs `920 kJ` and forming all product bonds releases `1170 kJ`. Enter the net reaction enthalpy `ΔH` (include the minus sign if exothermic).',
      mathInput: {
        prompt: 'Reaction enthalpy ΔH:',
        correctAnswer: -250,
        acceptedAnswers: ['-250', '−250', '-250.0'],
        tolerance: 0.5,
        unit: 'kJ',
        hint: 'Compute ΔH = Energy(broken) − Energy(formed) = 920 − 1170.',
        explanation:
          'Spot on! ΔH = 920 − 1170 = −250 kJ. Because forming product bonds released 250 kJ more than breaking reactant bonds cost, 250 kJ of heat warms the surroundings.',
        misconceptions: [
          {
            value: '250',
            feedback:
              'Check the sign! Forming bonds released MORE energy (1170 kJ) than breaking cost (920 kJ), so ΔH = 920 − 1170 = −250 kJ (exothermic).',
          },
          {
            value: '2090',
            feedback:
              'Do not add both magnitudes—breaking absorbs (+920 kJ) while forming releases (−1170 kJ), so compute 920 − 1170.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Cold Pack Thermometer Drop',
      prompt:
        'Squeezing an instant athletic cold pack dissolves ammonium nitrate in water, and the pouch temperature plunges from `22 °C` down to `3 °C`.',
      quizPrompt: 'Which statement accurately links the thermometer drop to chemical energy?',
      options: [
        {
          id: 'a',
          label: 'The process is endothermic (ΔH > 0): separating ions absorbed more energy from the water than hydration released',
          isCorrect: true,
          feedback:
            'Exactly! Heat flowed out of the liquid water into the chemical system (ΔH > 0), cooling the water and your sprained ankle.',
        },
        {
          id: 'b',
          label: 'The process is exothermic (ΔH < 0) because cold energy was released by breaking bonds',
          isCorrect: false,
          feedback:
            'Cold is not a substance; temperature dropped because thermal kinetic energy was absorbed from the water (ΔH > 0).',
        },
        {
          id: 'c',
          label: 'Forming new attractions with water absorbed energy while breaking crystal bonds released energy',
          isCorrect: false,
          feedback:
            'That reverses both signs: separating ions always costs energy (+), and forming ion-water attractions releases energy (−).',
        },
        {
          id: 'd',
          label: 'Total energy was destroyed during dissolving',
          isCorrect: false,
          feedback:
            'Total energy is strictly conserved—thermal kinetic energy from the water simply converted into chemical potential energy.',
        },
      ],
    },
  }),

  // ── C6.2 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-2',
    unitId: 'chem-m6',
    courseCode: 'C6.2',
    title: 'Collision Theory & Reaction Rate Levers',
    subtitle: 'Control how fast reactions run using temperature, concentration, and surface area.',
    centralQuestion:
      'Why does a crushed effervescent tablet fizz violently in warm water while a whole tablet fizzes lazily in ice water?',
    interactionSummary:
      'Sweep temperature from 10 °C to 80 °C in the Kinetics Workbench and watch relative reaction speed multiply while ΔH stays fixed.',
    observableOutcome:
      'Predict how temperature, concentration, and surface area alter effective collision frequency and reaction rate.',
    prerequisiteIds: ['chem-c-6-1'],
    prerequisites: ['C6.1 Reaction Enthalpy: Bond Breaking vs. Bond Forming'],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-5',
    buildDiscover: {
      title: 'Sweep Temperature to Multiply Effective Collisions',
      prompt:
        'Slide Temperature from `15 °C` up to `65 °C` in the Kinetics Workbench. Watch Relative Speed surge upward even though the {{term:activation-energy|activation energy}} barrier (`Eₐ`) and `ΔH` on the curve never move!',
      widget: {
        type: 'chem-kinetics-ph-redox',
        mode: 'energy-catalyst',
        initialReaction: 'exo',
        promptHint: 'Higher temperature gives a much larger fraction of colliding molecules enough energy to clear Eₐ.',
      },
      insightCallout:
        'A collision only reacts if molecules hit with (1) proper 3D orientation AND (2) kinetic energy ≥ Eₐ!',
    },
    whyItWorks: {
      title: 'Why Small Temperature Jumps Cause Huge Speedups',
      prompt:
        'Packing more particles per liter or crushing a solid increases collision frequency, whereas raising temperature boosts BOTH collision frequency and the exponential fraction of molecules energetic enough to clear `Eₐ`.',
      equation: 'Rate = −Δ[Reactant] / Δt  ∝  Z · p · exp(−Eₐ / RT)',
      equationCaption: 'Z = collision frequency  ·  p = orientation factor  ·  exp(−Eₐ/RT) = energetic fraction',
      workedExample: {
        title: 'Computing Average Reaction Rate From Concentration Drop',
        problem:
          'Hydrogen peroxide decomposes so [H₂O₂] drops from 0.80 mol/L to 0.20 mol/L over 30 seconds. Find the average rate of H₂O₂ consumption.',
        steps: [
          {
            expression: '−Δ[H₂O₂] = −(0.20 − 0.80) = +0.60 mol/L',
            explanation: 'Find the positive magnitude of reactant molarity consumed.',
          },
          {
            expression: 'Rate = 0.60 mol/L ÷ 30 s = 0.020 mol/(L·s)',
            explanation: 'Divide molarity change by elapsed time in seconds.',
          },
        ],
        takeaway: 'Reaction rates are always reported as positive quantities in mol/(L·s) (or M/s).',
      },
      goDeeper: {
        title: 'Maxwell–Boltzmann High-Energy Tail & the Arrhenius Equation',
        formula: 'k(T) = A · exp(−Eₐ / RT)',
        body: 'Why does warming a reaction by just 10 °C often double or triple its rate even though average molecular speed rises by less than 2%? Svante Arrhenius showed that the rate constant k depends exponentially on −Eₐ/(RT): warming shifts the Maxwell–Boltzmann speed distribution slightly right, which dramatically multiplies the tiny tail of fast molecules sitting above the activation threshold Eₐ.',
        dimensionalOrEngineeringNote:
          'Thermodynamic spontaneity (ΔH, ΔG) tells you WHERE a reaction wants to go; chemical kinetics (Eₐ, k) tells you HOW FAST it gets there—diamond turning into graphite is favorable yet kinetically frozen at 25 °C!',
      },
    },
    yourTurn: {
      title: 'Compute Average Reaction Rate',
      prompt:
        'During an acid-metal reaction, `[H⁺]` drops from `1.40 M` down to `0.50 M` over `15 seconds`. What is the average rate of `H⁺` consumption in `M/s`?',
      mathInput: {
        prompt: 'Average rate of H⁺ consumption:',
        correctAnswer: 0.06,
        acceptedAnswers: ['0.06', '0.060', '.06'],
        tolerance: 0.002,
        unit: 'M/s',
        hint: 'Subtract 1.40 − 0.50 = 0.90 M consumed, then divide by 15 s.',
        explanation:
          'Exact! Rate = (1.40 − 0.50) M ÷ 15 s = 0.90 ÷ 15 = 0.060 M/s.',
        misconceptions: [
          {
            value: '-0.06',
            feedback:
              'Reaction rate is defined with a minus sign for reactants (−Δ[H⁺]/Δt) so the reported rate is positive (+0.06 M/s).',
          },
          {
            value: '0.9',
            feedback:
              '0.90 M is the total concentration drop—divide by the 15-second time interval to get M/s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Grain Silo Dust Explosions vs. Whole Kernels',
      prompt:
        'A pile of whole wheat kernels burns slowly if lit with a match, yet fine flour dust suspended in air inside a grain silo can ignite with explosive speed.',
      quizPrompt: 'Which collision-theory factor explains why fine flour dust reacts millions of times faster?',
      options: [
        {
          id: 'a',
          label: 'Dividing wheat into microscopic dust exposes vastly greater surface area to surrounding O₂ collisions simultaneously',
          isCorrect: true,
          feedback:
            'Spot on! Oxygen molecules can only collide with surface atoms—dispersed powder turns nearly the entire mass into exposed surface.',
        },
        {
          id: 'b',
          label: 'Grinding wheat changes its chemical formula into a more exothermic fuel',
          isCorrect: false,
          feedback:
            'Grinding is a physical size change; starch’s chemical formula and ΔH per gram stay identical.',
        },
        {
          id: 'c',
          label: 'Flour dust raises the activation energy Eₐ of combustion',
          isCorrect: false,
          feedback:
            'Raising Eₐ would slow combustion down—flour dust speeds rate up via collision frequency Z.',
        },
        {
          id: 'd',
          label: 'Whole wheat kernels cannot react with oxygen at any temperature',
          isCorrect: false,
          feedback:
            'Whole kernels do burn, just far more slowly because oxygen only reaches outer surface layers first.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Fever, Hypothermia & Cellular Enzymes',
        bridgeTitle: 'Why Body Temperature Controls Metabolic Speed',
        explanation:
          'Cold-blooded reptiles move sluggishly on chilly mornings because lower temperature starves biochemical collisions of activation energy.',
        targetLessonId: 'bio-c-2-3',
      },
    ],
  }),

  // ── C6.3 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-3',
    unitId: 'chem-m6',
    courseCode: 'C6.3',
    title: 'Activation Energy & Catalytic Pathways',
    subtitle: 'Carve a lower-energy mountain pass that speeds reactions without altering net ΔH.',
    centralQuestion:
      'How do enzymes in your cells run life-sustaining reactions in milliseconds at 37 °C without getting used up?',
    interactionSummary:
      'Toggle Add Catalyst on both exothermic and endothermic profiles to compare uncatalyzed vs. catalyzed Eₐ barriers and ΔH.',
    observableOutcome:
      'Calculate barrier reduction ΔEₐ from reaction profiles and explain why catalysts leave ΔH and equilibrium yield unchanged.',
    prerequisiteIds: ['chem-c-6-2'],
    prerequisites: ['C6.2 Collision Theory & Reaction Rate Levers'],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-5',
    buildDiscover: {
      title: 'Open the Catalytic Shortcut',
      prompt:
        'Click **Add Catalyst** in the Kinetics Workbench and compare the solid catalyzed curve against the dashed uncatalyzed curve. Check what happens to the peak barrier `Eₐ` versus the net shelf difference `ΔH` when a {{term:catalyst|catalyst}} is present!',
      widget: {
        type: 'chem-kinetics-ph-redox',
        mode: 'energy-catalyst',
        initialReaction: 'endo',
        promptHint: 'Switch between Endothermic and Exothermic with the catalyst on—does ΔH ever budge?',
      },
      insightCallout:
        'A catalyst is like a tunnel bored through a mountain: peak climb Eₐ drops sharply, yet starting and ending elevations (ΔH) stay identical!',
    },
    whyItWorks: {
      title: 'Alternative Mechanism, Regenerated Helper, Equal Two-Way Boost',
      prompt:
        'Catalysts bind reactants into a lower-energy transition pathway and detach unchanged at the end—lowering BOTH forward and reverse barriers by the exact same `ΔEₐ`.',
      equation: 'Eₐ(cat) < Eₐ(uncat)   while   ΔH(cat) = ΔH(uncat)',
      equationCaption: 'Lower barrier speeds up both forward and reverse rates equally without consuming catalyst',
      workedExample: {
        title: 'Reading Activation Energies Off an Endothermic Profile',
        problem:
          'An endothermic reaction has ΔH = +65 kJ/mol and forward uncatalyzed Eₐ = 135 kJ/mol. Adding an enzyme lowers forward Eₐ to 75 kJ/mol. Find the reverse catalyzed Eₐ.',
        steps: [
          {
            expression: 'ΔEₐ = 135 − 75 = 60 kJ/mol barrier reduction',
            explanation: 'The enzyme lowers the transition-state peak by 60 kJ/mol.',
          },
          {
            expression: 'Eₐ,rev(cat) = Eₐ,fwd(cat) − ΔH = 75 − 65 = 10 kJ/mol',
            explanation: 'From the higher product shelf (+65), climbing to the +75 peak costs just 10 kJ/mol.',
          },
        ],
        takeaway: 'On every profile, Eₐ(forward) − Eₐ(reverse) = ΔH whether catalyzed or uncatalyzed!',
      },
      goDeeper: {
        title: 'Transition-State Stabilization & Heterogeneous vs. Homogeneous Catalysis',
        formula: 'k_cat / k_uncat = exp((Eₐ,uncat − Eₐ,cat) / RT)',
        body: 'Because the rate constant scales exponentially with barrier height, trimming Eₐ by just 35 kJ/mol at 25 °C (RT ≈ 2.48 kJ/mol) multiplies reaction speed by exp(35 / 2.48) ≈ 1.3 million times! Enzymes achieve this in homogeneous solution by stabilizing the awkward geometry of the transition state inside a complementary active-site pocket, whereas platinum catalytic converters use solid surface adsorption.',
        dimensionalOrEngineeringNote:
          'Catalytic poisons (such as lead in old gasoline or heavy metals on enzymes) irreversibly clog active sites, shutting down the low-Eₐ pathway even in trace parts-per-million amounts.',
      },
    },
    yourTurn: {
      title: 'Find Forward Catalyzed Activation Energy',
      prompt:
        'An exothermic reaction has `ΔH = −85 kJ/mol` and uncatalyzed `Eₐ = 90 kJ/mol`. Adding a platinum catalyst lowers the transition-state peak by `42 kJ/mol`. What is the new catalyzed `Eₐ`?',
      mathInput: {
        prompt: 'Catalyzed activation energy Eₐ(cat):',
        correctAnswer: 48,
        acceptedAnswers: ['48', '48.0'],
        tolerance: 0.5,
        unit: 'kJ/mol',
        hint: 'Subtract the 42 kJ/mol peak reduction from the original 90 kJ/mol activation barrier.',
        explanation:
          'Spot on! Eₐ(cat) = 90 − 42 = 48 kJ/mol, while ΔH remains −85 kJ/mol.',
        misconceptions: [
          {
            value: '-127',
            feedback:
              '42 kJ/mol subtracts from the activation barrier Eₐ (90 − 42), never from ΔH (−85 kJ/mol).',
          },
          {
            value: '132',
            feedback:
              'A catalyst LOWERS the activation barrier rather than raising it: compute 90 − 42.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Catalase Enzyme in Living Cells',
      prompt:
        'A single molecule of the enzyme catalase decomposes `40,000,000` toxic `H₂O₂` molecules into `H₂O` and `O₂` per second inside your liver (`ΔH = −98 kJ/mol`), and the exact same catalase molecule is still intact afterward.',
      quizPrompt: 'Which statement is true about catalase’s role in this reaction?',
      options: [
        {
          id: 'a',
          label: 'Catalase provides a lower-Eₐ pathway and is regenerated each cycle, while ΔH stays −98 kJ/mol',
          isCorrect: true,
          feedback:
            'Exact! Catalysts lower Eₐ without altering reactant/product enthalpies and emerge unchanged to repeat millions of turnovers.',
        },
        {
          id: 'b',
          label: 'Catalase makes ΔH twice as negative (−196 kJ/mol) to push products downhill',
          isCorrect: false,
          feedback:
            'ΔH depends strictly on H₂O₂ vs. H₂O + O₂ bond energies, never on the enzyme pathway.',
        },
        {
          id: 'c',
          label: 'Catalase heats your liver cells to 120 °C so H₂O₂ collides harder',
          isCorrect: false,
          feedback:
            'High heat would destroy living tissue—enzymes achieve speed at gentle 37 °C by lowering Eₐ.',
        },
        {
          id: 'd',
          label: 'One catalase molecule is permanently consumed for every H₂O₂ molecule broken down',
          isCorrect: false,
          feedback:
            'Consumed substances are reactants; true catalysts are regenerated intact after every reaction cycle.',
        },
      ],
    },
  }),

  // ── MODEL LESSON C6.4 ──────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-4',
    unitId: 'chem-m6',
    courseCode: 'C6.4',
    badgeLabel: 'C6.4 · Model Lesson',
    title: 'Dynamic Crystal Equilibrium: Opposing Rates in Balance',
    subtitle: 'Track dissolving and crystallizing ions to see why macroscopic stillness hides ceaseless motion.',
    centralQuestion:
      'A solid NaCl crystal sits in saturated saltwater at 25 °C and its size never changes—have particles stopped moving, or are two opposing processes racing at equal rates?',
    interactionSummary:
      'Lock your particle prediction, step 1-second intervals watching gold-ringed tracked ions and rate bars, then test Part B’s 3-part Add Water disturbance.',
    observableOutcome:
      'Explain dynamic equilibrium via Rate_forward = Rate_reverse and predict immediate concentration, crystal mass, and restored saturation concentration when water is added with excess solid present.',
    prerequisiteIds: ['chem-c-5-4', 'chem-c-5-6', 'chem-c-6-2'],
    prerequisites: [
      'C5.4 Solubility & Saturation Curves',
      'C5.6 Dilution Conservation (M₁V₁ = M₂V₂)',
      'C6.2 Collision Theory & Reaction Rate Levers',
    ],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-6',
    buildDiscover: {
      title: 'Track Surface Ion Exchange & Disturb With Pure Water',
      prompt:
        'In Part A, lock your prediction and step intervals to watch gold-ringed ions swap across the saturated `NaCl` crystal (`6.15 mol/L` at `25 °C`) in {{term:dynamic-equilibrium|dynamic equilibrium}}. You can also explore Part B ("Add Water") to see how dilution momentarily breaks rate balance!',
      widget: {
        type: 'chem-crystal-equilibrium',
        initialTab: 'dynamic-exchange',
        promptHint: 'Step 3 intervals in Part A, then try Part B to see what adding 50 mL water does!',
      },
      insightCallout:
        'Macroscopic stillness ≠ microscopic rest! Constant crystal mass and constant 6.15 M emerge because Rate(dissolving) = Rate(crystallizing) on average.',
    },
    whyItWorks: {
      title: 'Why Adding Water Shrinks the Crystal Yet Restores 6.15 mol/L',
      prompt:
        'At fixed `25 °C`, ions escape the solid surface at a steady rate (`6/s`), whereas return crystallization depends on dissolved ion crowding (`[NaCl]`). Adding `50 mL` water cuts crowding first (`4.10 M`), slowing crystallization (`4/s`) so net dissolving shrinks the crystal until `[NaCl]` climbs right back to `6.15 M`!',
      equation: 'NaCl(s) ⇌ Na⁺(aq) + Cl⁻(aq)   [Equilibrium: Rate_diss = Rate_cryst]',
      equationCaption: 'Reversible harpoons (⇌) mean equal nonzero forward and reverse rates',
      workedExample: {
        title: 'Mass of Solid Dissolved After Adding 50 mL Pure Water',
        problem:
          'You add 0.050 L of pure water at 25 °C to saturated NaCl(aq) containing plenty of excess solid (saturation = 6.15 mol/L). How many extra moles of solid NaCl dissolve to restore equilibrium?',
        steps: [
          {
            expression: 'Δn = M_sat × ΔV = 6.15 mol/L × 0.050 L = 0.3075 mol',
            explanation: 'Every added liter of water must fill up to 6.15 mol/L to restore Rate_cryst = Rate_diss.',
          },
          {
            expression: 'Δm ≈ 0.3075 mol × 58.44 g/mol ≈ 18.0 g solid shrinks',
            explanation: 'As long as > 18.0 g of solid was sitting on the bottom, final [NaCl] returns to 6.15 M!',
          },
        ],
        takeaway: 'Restoring 6.15 M requires TWO conditions: constant temperature (25 °C) AND excess solid remaining!',
      },
      goDeeper: {
        title: 'Radiotracer Proof of Dynamic Exchange & Solubility Product K_sp',
        formula: 'K_sp = a(Na⁺) · a(Cl⁻)   (since a(solid NaCl) = 1)',
        body: 'Chemists proved saturated crystals never stop exchanging ions by dropping non-radioactive solid PbI₂ into a already-saturated solution spiked with radioactive *I⁻ tracer: total dissolved concentration stayed flat, yet radioactivity steadily appeared inside the solid crystal! Pure solids have constant surface density (activity = 1), so crystal size does not change equilibrium concentration as long as some solid remains.',
        dimensionalOrEngineeringNote:
          'Boundary check: if you pour in so much water that ALL solid dissolves completely before reaching 6.15 M, solid-solution equilibrium vanishes and the solution stays unsaturated (< 6.15 M).',
      },
    },
    yourTurn: {
      title: 'Immediate Diluted Concentration Before Crystal Catches Up',
      prompt:
        'Before extra crystal has time to dissolve, `100 mL` of `6.15 M` saturated `NaCl(aq)` is suddenly mixed with `50 mL` of pure water (`V₂ = 150 mL`). What is the immediate diluted concentration `M₂` right at the instant of mixing?',
      mathInput: {
        prompt: 'Immediate concentration M₂:',
        correctAnswer: 4.1,
        acceptedAnswers: ['4.1', '4.10'],
        tolerance: 0.03,
        unit: 'mol/L',
        hint: 'Use M₂ = (M₁ × V₁) / V₂ = (6.15 × 100) ÷ 150.',
        explanation:
          'Spot on! Immediately upon dilution, M₂ = 615 ÷ 150 = 4.10 mol/L—which slows crystallization below dissolving and triggers net crystal shrinkage back toward 6.15 mol/L.',
        misconceptions: [
          {
            value: '6.15',
            feedback:
              '6.15 mol/L is restored AT THE END after extra solid dissolves; right at the instant water mixes in, volume jumps to 150 mL so M₂ = (6.15 × 100) / 150 = 4.10 mol/L.',
          },
          {
            value: '3.08',
            feedback:
              'Adding 50 mL to 100 mL makes 150 mL total (not 200 mL): divide 615 by 150.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Boundary Test: Pouring In Too Much Water',
      prompt:
        'Suppose `5.0 g` of solid `NaCl` sits at the bottom of saturated saltwater at `25 °C`, and you pour in `2.0 L` of pure water (enough water to dissolve over `700 g` of salt).',
      quizPrompt: 'What is present in the beaker once the system settles at 25 °C?',
      options: [
        {
          id: 'a',
          label: 'All 5.0 g of solid vanishes completely, leaving an unsaturated solution well below 6.15 mol/L',
          isCorrect: true,
          feedback:
            'Brilliant! Without leftover solid to keep supplying ions, dissolving stops once the crystal is gone and [NaCl] cannot reach 6.15 mol/L.',
        },
        {
          id: 'b',
          label: 'Concentration still returns to 6.15 mol/L even after all solid disappears',
          isCorrect: false,
          feedback:
            'Conservation of atoms forbids creating extra Na⁺ and Cl⁻ out of pure water once the 5.0 g crystal is gone.',
        },
        {
          id: 'c',
          label: 'The 5.0 g crystal stays unchanged because equilibrium locks its size forever',
          isCorrect: false,
          feedback:
            'Dilution slashes the return crystallization rate, so ions escape into the 2.0 L of water until the entire crystal is gone.',
        },
        {
          id: 'd',
          label: 'Extra salt precipitates out of pure water to grow a larger crystal',
          isCorrect: false,
          feedback:
            'Precipitation only happens when dissolved ion concentration exceeds 6.15 mol/L (supersaturated).',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Balanced Forces & Dynamic Steady States',
        bridgeTitle: 'Zero Net Change From Equal Opposing Rates',
        explanation:
          'Just as a skydiver at terminal velocity moves rapidly while upward drag equals downward gravity (F_net = 0), dynamic equilibrium holds macroscopically steady via equal opposing rates.',
        targetLessonId: 'phys-c-2-4',
      },
      {
        targetSubjectId: 'biology',
        targetConcept: 'Cellular Homeostasis & Steady State',
        bridgeTitle: 'Living Membranes Maintain Constant Ion Levels Dynamically',
        explanation:
          'Cells keep internal K⁺ steady not by sealing off their membranes, but by balancing continuous leak channels against active pump rates.',
        targetLessonId: 'bio-c-1-5',
      },
    ],
  }),

  // ── C6.5 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-5',
    unitId: 'chem-m6',
    courseCode: 'C6.5',
    title: 'Shifting Equilibrium: Le Chatelier & Reaction Quotient Q',
    subtitle: 'Predict how reversible reactions counteract concentration, pressure, and heat stresses.',
    centralQuestion:
      'Why does squeezing a gas mixture or cooling an exothermic reactor predictably push a reversible reaction toward more product?',
    interactionSummary:
      'Run the 4-stage Add Water disturbance in the Crystal Equilibrium Lab and generalize rate imbalances to Q vs. K across gas and heat shifts.',
    observableOutcome:
      'Compare reaction quotient Q against equilibrium constant K to predict shift direction under concentration, volume/pressure, and temperature stresses.',
    prerequisiteIds: ['chem-c-6-1', 'chem-c-6-4'],
    prerequisites: [
      'C6.1 Reaction Enthalpy: Bond Breaking vs. Bond Forming',
      'C6.4 Dynamic Crystal Equilibrium: Opposing Rates in Balance',
    ],
    difficulty: 'Honors',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-6',
    buildDiscover: {
      title: 'Test All 3 Predictions in the Add-Water Disturbance',
      prompt:
        'Lock in all three predictions in the Add-Water tab and step through the 4 stages. Watch how {{term:le-chatelier|Le Chatelier’s principle}} works mechanically: dilution drops the reverse rate below the forward rate, driving net shift until balance returns!',
      widget: {
        type: 'chem-crystal-equilibrium',
        initialTab: 'add-water',
        promptHint: 'Lock immediate concentration, crystal size, and final concentration, then click Test My 3 Predictions!',
      },
      insightCallout:
        'Equilibrium shifts are never "wishful thinking" by molecules—every shift happens because a disturbance speeds up one opposing rate relative to the other!',
    },
    whyItWorks: {
      title: 'Comparing Current Ratio Q Against Target Balance K',
      prompt:
        'For any reversible reaction `aA + bB ⇌ cC + dD`, the equilibrium constant `K` is the product-to-reactant ratio at balance. Comparing today’s ratio `Q` to `K` tells you instantly which way net reaction runs:',
      equation: 'Q = [C]ᶜ[D]ᵈ / ([A]ᵃ[B]ᵇ)   →   Q < K shifts Right  ·  Q > K shifts Left',
      equationCaption: 'Concentration & pressure change Q (keeping K fixed); ONLY temperature changes K itself!',
      workedExample: {
        title: 'Checking Q vs. K in a Synthesis Reactor (A + B ⇌ C)',
        problem:
          'At 400 K, K = [C] / ([A][B]) = 10.0. Right now a reactor holds [A] = 0.50 M, [B] = 0.40 M, and [C] = 1.20 M. Find Q and the shift direction.',
        steps: [
          {
            expression: 'Q = 1.20 / (0.50 × 0.40) = 1.20 / 0.20 = 6.0',
            explanation: 'Evaluate the reaction quotient Q using current concentrations.',
          },
          {
            expression: 'Q (6.0) < K (10.0)  →  Shifts Right (makes more C)',
            explanation: 'Too little product relative to K means forward collisions outpace reverse collisions.',
          },
        ],
        takeaway: 'Compressing gas favors the side with FEWER gas moles; heating favors the ENDOTHERMIC direction!',
      },
      goDeeper: {
        title: 'Van ’t Hoff Equation & the Industrial Haber–Bosch Compromise',
        formula: 'ln(K₂ / K₁) = −(ΔH° / R) · (1/T₂ − 1/T₁)',
        body: 'In ammonia synthesis, N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) (ΔH° = −92 kJ/mol), cooling increases K (favoring NH₃ yield) because the forward reaction is exothermic, yet cooling below 300 °C freezes the reaction rate! Fritz Haber and Carl Bosch solved this engineering tension by running at ~450 °C over an iron catalyst (for fast kinetics) while compressing to 200 atm (4 gas moles → 2 gas moles) and condensing out liquid NH₃.',
        dimensionalOrEngineeringNote:
          'Adding an inert noble gas at constant volume—or adding a catalyst—changes neither Q nor K, producing zero shift in equilibrium composition.',
      },
    },
    yourTurn: {
      title: 'Compute Reaction Quotient Q',
      prompt:
        'For the isomerization `A(g) ⇌ B(g)` with equilibrium constant `K = [B]/[A] = 4.0`, an engineer injects `[A] = 0.25 M` and `[B] = 2.00 M`. Calculate the current reaction quotient `Q`.',
      mathInput: {
        prompt: 'Reaction quotient Q = [B] / [A]:',
        correctAnswer: 8,
        acceptedAnswers: ['8', '8.0', '8.00'],
        tolerance: 0.05,
        hint: 'Divide current product concentration [B] = 2.00 by reactant concentration [A] = 0.25.',
        explanation:
          'Exact! Q = 2.00 ÷ 0.25 = 8.0. Since Q (8.0) > K (4.0), reverse reactions temporarily outpace forward ones, shifting left to turn excess B back into A.',
        misconceptions: [
          {
            value: '0.125',
            feedback:
              'Remember products go in the numerator and reactants in the denominator: Q = [B] / [A] = 2.00 / 0.25.',
          },
          {
            value: '4',
            feedback:
              '4.0 is the target equilibrium constant K; calculate today’s ratio Q from the injected concentrations 2.00 ÷ 0.25.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Maximizing Yield in Ammonia Synthesis',
      prompt:
        'Consider the exothermic gas equilibrium `N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) + Heat` (`4` gas moles on the left, `2` gas moles on the right).',
      quizPrompt: 'Which disturbance shifts the equilibrium position to the RIGHT to produce a higher fraction of NH₃?',
      options: [
        {
          id: 'a',
          label: 'Compressing the reactor to smaller volume (higher pressure), favoring the 2-mole side over the 4-mole side',
          isCorrect: true,
          feedback:
            'Spot on! Halving volume quadruples [NH₃]² in Q’s numerator while multiplying [N₂][H₂]³ by 16× in the denominator, making Q < K so it shifts right!',
        },
        {
          id: 'b',
          label: 'Heating the reactor from 400 °C to 700 °C',
          isCorrect: false,
          feedback:
            'Because forward reaction is exothermic (+ Heat on right), adding heat drives the endothermic reverse reaction (left).',
        },
        {
          id: 'c',
          label: 'Adding twice as much solid iron catalyst',
          isCorrect: false,
          feedback:
            'Catalysts accelerate forward and reverse rates equally—reaching the exact same equilibrium ratio faster without shifting it.',
        },
        {
          id: 'd',
          label: 'Removing H₂ gas from the vessel',
          isCorrect: false,
          feedback:
            'Removing a reactant slows forward collisions, shifting the reaction left to replenish some H₂.',
        },
      ],
    },
  }),

  // ── C6.6 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-6',
    unitId: 'chem-m6',
    courseCode: 'C6.6',
    title: 'Brønsted–Lowry Acids, Bases & Logarithmic pH',
    subtitle: 'Follow H⁺ proton transfers and see why every 1-unit drop in pH means 10× higher acidity.',
    centralQuestion:
      'Lemon juice sits near pH 2 and black coffee near pH 5—why is lemon juice 1,000 times more acidic than coffee instead of 2.5 times?',
    interactionSummary:
      'Sweep solution pH from 1 to 13 in the Acid–Base Lab while tracking indicator color, H₃O⁺ vs. OH⁻ counts, and powers of 10.',
    observableOutcome:
      'Identify proton donors and acceptors, convert between [H₃O⁺] powers of ten and pH, and compute multi-step acidity ratios.',
    prerequisiteIds: ['chem-c-5-5', 'chem-c-6-4'],
    prerequisites: [
      'C5.5 Molarity: Counting Moles per Liter',
      'C6.4 Dynamic Crystal Equilibrium: Opposing Rates in Balance',
    ],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-6',
    buildDiscover: {
      title: 'Sweep Across the Logarithmic pH Scale',
      prompt:
        'Slide {{term:ph|pH}} from `3.0` (`[H₃O⁺] = 10⁻³ M`) up to `7.0` (Neutral) and `11.0` (`[H₃O⁺] = 10⁻¹¹ M`). Watch how `H₃O⁺` and `OH⁻` trade places while `pH + pOH` stays locked at `14.0` at `25 °C`!',
      widget: {
        type: 'chem-kinetics-ph-redox',
        mode: 'acid-base-ph',
        initialPh: 3.0,
        promptHint: 'Check how much [H₃O⁺] changes every time you move the slider by 1.0 unit.',
      },
      insightCallout:
        'Because pH = −log₁₀[H₃O⁺], each 1-unit step DOWN the pH scale multiplies [H₃O⁺] by 10×!',
    },
    whyItWorks: {
      title: 'Proton Transfers & Water’s 10⁻¹⁴ Ion Product',
      prompt:
        'Brønsted–Lowry acids donate `H⁺` protons to water (forming hydronium `H₃O⁺`), while bases accept `H⁺` (leaving hydroxide `OH⁻`). Even pure water auto-ionizes slightly (`2 H₂O ⇌ H₃O⁺ + OH⁻`), locking `[H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴` at `25 °C`.',
      equation: 'pH = −log₁₀[H₃O⁺]   ·   [H₃O⁺] = 10⁻ᵖᴴ   ·   pH + pOH = 14 (25 °C)',
      equationCaption: 'pH < 7 acidic ([H₃O⁺] > [OH⁻])  ·  pH = 7 neutral  ·  pH > 7 basic ([OH⁻] > [H₃O⁺])',
      workedExample: {
        title: 'Comparing Acidity Across Three pH Units',
        problem:
          'Healthy rain sits near pH 5.6, while severe industrial acid rain was recorded at pH 2.6. How many times greater is [H₃O⁺] in the pH 2.6 rain?',
        steps: [
          {
            expression: 'ΔpH = 5.6 − 2.6 = 3.0 pH units lower',
            explanation: 'Find how many powers of ten separate the two pH readings.',
          },
          {
            expression: '[H₃O⁺] ratio = 10³ = 10 × 10 × 10 = 1000×',
            explanation: 'Three steps of ×10 multiply hydronium ion concentration a thousandfold!',
          },
        ],
        takeaway: 'Neutralizing strong acid with equal moles of strong base runs H₃O⁺(aq) + OH⁻(aq) → 2 H₂O(l).',
      },
      goDeeper: {
        title: 'Temperature Dependence of K_w: Why Neutral Boiling Water Has pH 6.14!',
        formula: 'K_w = [H₃O⁺][OH⁻] = 1.0 × 10⁻¹⁴ (25 °C)  →  5.1 × 10⁻¹³ (100 °C)',
        body: 'Is "neutral" always pH 7.00? Chemical neutrality strictly means [H₃O⁺] = [OH⁻], NOT pH = 7! Because snapping an O–H bond in water auto-ionization (2 H₂O ⇌ H₃O⁺ + OH⁻) is endothermic (ΔH° = +55.8 kJ/mol), heating pure water to 100 °C shifts equilibrium right by Le Chatelier’s principle until [H₃O⁺] = [OH⁻] = 7.2 × 10⁻⁷ M—giving completely neutral pure water a pH of 6.14!',
        dimensionalOrEngineeringNote:
          'Logarithms apply only to dimensionless numbers, so formal thermodynamics defines pH = −log₁₀(a_{H⁺}) relative to a 1 mol/L standard state.',
      },
    },
    yourTurn: {
      title: 'How Many Times More Acidic?',
      prompt:
        'Tomatoes have `pH = 4.0`, while baking-soda water has `pH = 8.0`. How many times higher is `[H₃O⁺]` in tomato juice than in the baking-soda solution?',
      mathInput: {
        prompt: 'Ratio [H₃O⁺]_tomato / [H₃O⁺]_bakingSoda:',
        correctAnswer: 10000,
        acceptedAnswers: ['10000', '10,000', '1e4'],
        tolerance: 1,
        unit: '×',
        hint: 'Count the pH gap (8.0 − 4.0 = 4 units) and raise 10 to that power: 10⁴.',
        explanation:
          'Exact! 10⁻⁴ M ÷ 10⁻⁸ M = 10⁴ = 10,000 times higher hydronium concentration.',
        misconceptions: [
          {
            value: '2',
            feedback:
              'pH is logarithmic, not linear! Going from pH 8 to pH 4 is four ×10 steps (10⁴ = 10,000×), not 8 ÷ 4 = 2×.',
          },
          {
            value: '40',
            feedback:
              'Multiply 10 by itself four times (10 × 10 × 10 × 10 = 10,000), rather than 4 × 10 = 40.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Ocean Acidification From Absorbed CO₂',
      prompt:
        'Since the Industrial Revolution, Earth’s surface oceans have absorbed billions of tons of `CO₂` (`CO₂ + H₂O ⇌ H₂CO₃`), nudging average ocean pH down from `8.2` to `8.1`.',
      quizPrompt: 'Why do marine chemists treat a seemingly tiny 0.1-unit drop from pH 8.2 to 8.1 as a major chemical shift?',
      options: [
        {
          id: 'a',
          label: 'Because pH is logarithmic (10⁰·¹ ≈ 1.26), a 0.1-unit pH drop means roughly a 26% jump in [H₃O⁺] acidity!',
          isCorrect: true,
          feedback:
            'Spot on! 10⁻⁸·¹ / 10⁻⁸·² = 10⁰·¹ ≈ 1.26, representing a ~26% surge in H₃O⁺ ions that strips carbonate needed by coral and shellfish.',
        },
        {
          id: 'b',
          label: 'Because pH 8.1 means seawater has already turned into a strong acid below pH 7',
          isCorrect: false,
          feedback:
            'Seawater at pH 8.1 is still slightly basic (> 7), though shifting rapidly in the acidic direction.',
        },
        {
          id: 'c',
          label: 'Because a drop in pH means [H₃O⁺] decreased by 0.1 mol/L',
          isCorrect: false,
          feedback:
            'Lower pH always means HIGHER [H₃O⁺], not lower.',
        },
        {
          id: 'd',
          label: 'Because CO₂ acts as a strong hydroxide base in water',
          isCorrect: false,
          feedback:
            'Dissolved CO₂ forms carbonic acid (H₂CO₃), which donates H⁺ protons to water.',
        },
      ],
    },
  }),

  // ── C6.7 ───────────────────────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-7',
    unitId: 'chem-m6',
    courseCode: 'C6.7',
    title: 'Oxidation–Reduction (Redox) & Batteries',
    subtitle: 'Follow electrons jumping between atoms to explain rusting, plating, and battery voltage.',
    centralQuestion:
      'When you dip shiny zinc metal into blue CuSO₄ solution, why does reddish solid copper plate onto the strip while the blue color fades?',
    interactionSummary:
      'Trigger the 2-electron Zn → Cu²⁺ transfer in the Redox Lab and inspect both half-reactions alongside beaker color and metal plating.',
    observableOutcome:
      'Assign oxidation states, identify oxidized vs. reduced species, and balance electron counts across redox half-reactions.',
    prerequisiteIds: ['chem-c-2-4', 'chem-c-4-2'],
    prerequisites: [
      'C2.4 Ions: Gaining and Losing Electrons',
      'C4.2 Balancing Chemical Equations Systematically',
    ],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-2',
    buildDiscover: {
      title: 'Trigger the Zn → Cu²⁺ Two-Electron Transfer',
      prompt:
        'Click **Transfer 2 Electrons** in the {{term:redox|redox}} lab. Watch neutral `Zn(s)` shed `2e⁻` into solution as `Zn²⁺(aq)` while blue `Cu²⁺(aq)` grabs those exact `2e⁻` to plate out as reddish `Cu(s)`!',
      widget: {
        type: 'chem-kinetics-ph-redox',
        mode: 'redox-transfer',
        promptHint: 'Compare what happens to Zn’s charge (0 → +2) vs. Cu²⁺’s charge (+2 → 0).',
      },
      insightCallout:
        'OIL RIG: Oxidation Is Loss of electrons (charge goes UP); Reduction Is Gain of electrons (charge reduces DOWN). Neither can happen alone!',
    },
    whyItWorks: {
      title: 'Separate the Half-Reactions With a Wire, and You Have a Battery!',
      prompt:
        'In one beaker, electrons jump directly on the metal strip as heat. Place `Zn | Zn²⁺` and `Cu²⁺ | Cu` in separate half-cells linked by a wire and salt bridge, and those electrons do electrical work on the way!',
      equation: 'Ox: Zn → Zn²⁺ + 2e⁻   |   Red: Cu²⁺ + 2e⁻ → Cu   (E°_cell = +1.10 V)',
      equationCaption: 'Electrons lost in oxidation MUST equal electrons gained in reduction',
      workedExample: {
        title: 'Balancing Electrons in Aluminum + Silver Ion Plating',
        problem:
          'Solid aluminum (Al → Al³⁺ + 3e⁻) reduces silver ions (Ag⁺ + 1e⁻ → Ag). How many Ag⁺ ions react per 1 Al atom?',
        steps: [
          {
            expression: 'Least common multiple of 3e⁻ lost and 1e⁻ gained = 3e⁻',
            explanation: 'Multiply the silver reduction half-reaction by 3 so zero free electrons are left over.',
          },
          {
            expression: 'Al(s) + 3 Ag⁺(aq) → Al³⁺(aq) + 3 Ag(s)',
            explanation: 'Both atoms AND net charge (+3 on left = +3 on right) balance cleanly!',
          },
        ],
        takeaway: 'Always check BOTH atom counts and total charge when balancing ionic redox equations!',
      },
      goDeeper: {
        title: 'Galvanic Cell Potential & Gibbs Free Energy (ΔG° = −nFE°_cell)',
        formula: 'E°_cell = E°_cathode(red) − E°_anode(ox) = (+0.34 V) − (−0.76 V) = +1.10 V',
        body: 'Why do electrons flow spontaneously from zinc (E° = −0.76 V) to copper ions (E° = +0.34 V) rather than backward? Copper’s positively charged nucleus holds valence electrons more tightly than zinc’s, creating a +1.10 V electrical potential difference (voltage). Every mole of Zn oxidized pushes n = 2 moles of electrons across 1.10 V, delivering nFE° ≈ 212 kJ of electrical work!',
        dimensionalOrEngineeringNote:
          'Without a salt bridge allowing counter-ions (like NO₃⁻ or SO₄²⁻) to migrate between half-cells, charge buildup stops battery current in microseconds.',
      },
    },
    yourTurn: {
      title: 'Count Total Electrons Transferred',
      prompt:
        'In the balanced thermite-style redox reaction `2 Al(s) + 3 Cu²⁺(aq) → 2 Al³⁺(aq) + 3 Cu(s)`, how many total electrons (`e⁻`) are transferred from the `2 Al` atoms to the `3 Cu²⁺` ions?',
      mathInput: {
        prompt: 'Total electrons transferred:',
        correctAnswer: 6,
        acceptedAnswers: ['6'],
        tolerance: 0,
        unit: 'e⁻',
        hint: 'Each Al atom loses 3e⁻ (2 × 3), and each Cu²⁺ ion gains 2e⁻ (3 × 2).',
        explanation:
          'Spot on! Two Al atoms lose 2 × 3 = 6 electrons, and three Cu²⁺ ions gain 3 × 2 = 6 electrons.',
        misconceptions: [
          {
            value: '3',
            feedback:
              'One Al atom loses 3e⁻, so TWO Al atoms in the balanced equation transfer 2 × 3 = 6e⁻.',
          },
          {
            value: '5',
            feedback:
              'Do not add 3 + 2; multiply stoichiometry by electrons per ion: 2 × 3e⁻ = 3 × 2e⁻ = 6e⁻.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Sacrificial Zinc Blocks on Steel Ship Hulls',
      prompt:
        'Marine engineers bolt replaceable blocks of zinc metal directly onto steel (`Fe`) ship hulls submerged in salty ocean water. Over months, the zinc blocks corrode away while the steel hull stays shiny and unrusted.',
      quizPrompt: 'How does bolting zinc onto steel protect the iron hull from rusting (Fe → Fe²⁺ + 2e⁻)?',
      options: [
        {
          id: 'a',
          label: 'Zinc is more easily oxidized than iron, so Zn sacrifices its electrons instead of Fe being oxidized',
          isCorrect: true,
          feedback:
            'Exact! Called cathodic protection, zinc acts as a sacrificial anode (Zn → Zn²⁺ + 2e⁻), keeping the iron hull supplied with electrons so it cannot rust.',
        },
        {
          id: 'b',
          label: 'Zinc absorbs all dissolved oxygen out of the entire ocean around the ship',
          isCorrect: false,
          feedback:
            'Open seawater holds vast dissolved O₂; protection comes from electrochemical electron transfer through the touching metals.',
        },
        {
          id: 'c',
          label: 'Iron is oxidized faster when touching zinc, forming a waterproof gas bubble',
          isCorrect: false,
          feedback:
            'Accelerating iron oxidation would destroy the ship hull faster!',
        },
        {
          id: 'd',
          label: 'Zinc turns saltwater into a non-conducting covalent liquid',
          isCorrect: false,
          feedback:
            'Seawater remains a strong ionic electrolyte—which is actually what completes the protective galvanic circuit.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Voltage Sources & Circuit Current',
        bridgeTitle: 'Every Battery Voltage Comes From Redox Chemistry',
        explanation:
          'The 1.5 V alkaline cell or 3.7 V lithium-ion cell powering an EE circuit gets its exact voltage from the redox potential gap between its anode and cathode materials.',
        targetLessonId: 'ee-ohms-law',
      },
    ],
  }),

  // ── COURSE CAPSTONE C6.8 ───────────────────────────────────────────────
  buildChemistryCourseLesson({
    id: 'chem-c-6-8',
    unitId: 'chem-m6',
    courseCode: 'C6.8',
    badgeLabel: 'C6.8 · Capstone',
    title: 'Odyssey Lake Station: Calibration & Analytical Limits',
    subtitle: 'Calibrate a conductivity sensor with NaCl standards, solve Lake Sample A, and confront road-salt CaCl₂.',
    centralQuestion:
      'Your Odyssey Lake Station probe reads 7.02 mS/cm at 25 °C—how do you turn that raw electrical signal into concentration, and what breaks when CaCl₂ enters the lake?',
    interactionSummary:
      'Record NaCl calibration standards to fit κ = 108·M, determine Lake Sample A’s molarity, then switch to Tab 2 to test Mystery Runoff B (CaCl₂).',
    observableOutcome:
      'Build and apply a linear conductivity calibration curve, calculate unknown NaCl-equivalent molarity, and distinguish valid salinity claims from salt-identity assumptions.',
    prerequisiteIds: ['chem-c-5-6', 'chem-c-5-7', 'chem-c-5-8', 'chem-c-6-4'],
    prerequisites: [
      'C5.6 Dilution Conservation (M₁V₁ = M₂V₂)',
      'C5.7 Electrolytes & Ion Conductivity',
      'C5.8 Precipitation & Net Ionic Equations',
      'C6.4 Dynamic Crystal Equilibrium: Opposing Rates in Balance',
    ],
    difficulty: 'Honors',
    durationMinutes: 6,
    standardsTag: 'NGSS-HS-PS1-3',
    buildDiscover: {
      title: 'Calibrate With NaCl Standards & Test Both Lake Samples',
      prompt:
        'Record at least 3 `NaCl` standards in Tab 1 to plot your {{term:calibration-curve|calibration curve}} (`κ = 108 · [NaCl]`), then dip the probe into Lake Sample A (`7.02 mS/cm`). Next, check Tab 2 ("Different Salt") to see `0.030 M CaCl₂` produce the exact same `7.02 mS/cm`!',
      widget: {
        type: 'chem-lake-calibration',
        initialTab: 'nacl-calibration',
        promptHint: 'Record standards → Measure Unknown Sample A → Check Tab 2 for the CaCl₂ runoff twist!',
      },
      insightCallout:
        'Calibration translates sensor physics (mS/cm) into chemical molarity (mol/L)—provided the unknown matches the calibration species!',
    },
    whyItWorks: {
      title: 'Knowing Both an Instrument’s Power and Its Blind Spot',
      prompt:
        'In dilute aqueous solution at `25 °C`, electrical conductivity `κ` scales linearly with concentration (`κ = Λ_m · M`), where molar conductivity `Λ_m` depends on how many ions dissociate and their charges (`108` for `NaCl` vs. `234` for `CaCl₂`).',
      equation: 'κ = Λ_m · M   →   7.02 mS/cm = 108 × (0.065 M NaCl) = 234 × (0.030 M CaCl₂)',
      equationCaption: 'One non-selective sensor reading cannot uniquely fix BOTH molarity and chemical identity',
      workedExample: {
        title: 'Inverting the Calibration Curve & Confirming Ion Identity',
        problem:
          'Using your NaCl calibration slope Λ_m = 108 (mS/cm)/(mol/L), solve κ = 7.02 mS/cm for NaCl-equivalent molarity, then name a wet-chemistry test for Ca²⁺.',
        steps: [
          {
            expression: 'M_eq = κ / Λ_m = 7.02 ÷ 108 = 0.065 mol/L NaCl-eq',
            explanation: 'Divide measured conductivity by the calibrated NaCl slope.',
          },
          {
            expression: 'Add Na₂CO₃(aq): Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s)↓',
            explanation: 'A chalky white precipitate proves Ca²⁺ road salt is present, whereas pure NaCl stays clear!',
          },
        ],
        takeaway: 'Honest analytical reports state "0.065 M NaCl-equivalent" until an ion-selective test confirms species identity!',
      },
      goDeeper: {
        title: 'Kohlrausch’s Law of Independent Migration of Ions & Matrix Effects',
        formula: 'κ = Σᵢ zᵢ² · uᵢ · F · cᵢ   (summed over all mobile ion species i)',
        body: 'Friedrich Kohlrausch discovered that in dilute solutions each ion contributes independently to total conductivity in proportion to its concentration cᵢ, mobility uᵢ, and charge squared zᵢ². Because doubly charged Ca²⁺ carries twice the charge per ion AND releases two Cl⁻ anions per formula unit, 1 mole of CaCl₂ conducts more than twice the current of 1 mole of NaCl—creating classic analytical interference whenever matrix composition shifts.',
        dimensionalOrEngineeringNote:
          'Field conductivity buoys also include a thermistor because water viscosity drops ~2% per °C of warming, raising κ even when ion molarity is completely unchanged!',
      },
    },
    yourTurn: {
      title: 'Solve Unknown Sample From Your Calibration Slope',
      prompt:
        'After a summer rainstorm, your NaCl-calibrated Odyssey buoy (`κ = 108 · M` at `25 °C`) records a diluted lake conductivity of `4.32 mS/cm`. What is its `NaCl`-equivalent concentration in `mol/L`?',
      mathInput: {
        prompt: 'Calibrated NaCl-equivalent molarity:',
        correctAnswer: 0.04,
        acceptedAnswers: ['0.04', '0.040', '.04'],
        tolerance: 0.002,
        unit: 'mol/L',
        hint: 'Divide measured conductivity κ = 4.32 mS/cm by the NaCl calibration slope 108.',
        explanation:
          'Spot on! M_eq = 4.32 ÷ 108 = 0.040 mol/L NaCl-equivalent.',
        misconceptions: [
          {
            value: '466.56',
            feedback:
              'Since κ = 108 · M, divide 4.32 by 108 rather than multiplying.',
          },
          {
            value: '25',
            feedback:
              'Divide κ ÷ slope (4.32 ÷ 108 = 0.040), not slope ÷ κ (108 ÷ 4.32 = 25).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Publishing the Odyssey Lake Environmental Report',
      prompt:
        'Near a winter highway bridge salted with both `NaCl` and `CaCl₂`, your conductivity sensor reads `7.02 mS/cm` at `25 °C`.',
      quizPrompt: 'Which conclusion should your team publish before running ion chromatography or a carbonate precipitation test?',
      options: [
        {
          id: 'a',
          label: 'Report "7.02 mS/cm (0.065 M NaCl-equivalent ionic conductivity)" and run a Ca²⁺-selective test before claiming true molarity',
          isCorrect: true,
          feedback:
            'Exemplary chemistry! You reported exactly what the calibrated probe proved while flagging the CaCl₂ matrix ambiguity.',
        },
        {
          id: 'b',
          label: 'Publish that the cove contains exactly 0.065 mol/L pure NaCl with zero CaCl₂',
          isCorrect: false,
          feedback:
            '0.030 M CaCl₂ or any mixed NaCl + CaCl₂ blend along the tie-line produces the exact same 7.02 mS/cm reading!',
        },
        {
          id: 'c',
          label: 'Discard the 7.02 mS/cm data because conductivity sensors cannot detect dissolved road salts',
          isCorrect: false,
          feedback:
            '7.02 mS/cm is ~50× higher than freshwater baseline—giving rapid, quantitative proof of heavy ionic runoff!',
        },
        {
          id: 'd',
          label: 'Conclude that non-electrolyte antifreeze (ethylene glycol) caused the 7.02 mS/cm spike',
          isCorrect: false,
          feedback:
            'Covalent molecules like ethylene glycol or sucrose do not dissociate into mobile ions and cannot raise conductivity.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Buoyancy & Fluid Density',
        bridgeTitle: 'Floating the Odyssey Lake Station Hull',
        explanation:
          'Dissolved road salts raise water density alongside conductivity, increasing buoyant upthrust on the Physics Capstone sensor hull.',
        targetLessonId: 'phys-c-6-8',
      },
      {
        targetSubjectId: 'ce',
        targetConcept: 'ADC Sampling & Embedded Node',
        bridgeTitle: 'Digitizing the Conductivity Electrode Voltage',
        explanation:
          'The CE Field Station microcontroller converts analog AC current across the lake probe electrodes into digital telemetry.',
        targetLessonId: 'ce-c-6-7',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Telemetry Pipelines & Anomaly Alerts',
        bridgeTitle: 'Streaming & Validating Lake Salinity Records',
        explanation:
          'The CS Capstone software ingests calibrated mS/cm packets, flags winter runoff spikes, and logs environmental time series.',
        targetLessonId: 'cs-c-5-9',
      },
    ],
  }),
];
