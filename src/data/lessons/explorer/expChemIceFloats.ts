import type { Lesson } from '../../../types/curriculum';

export const expChemIceFloatsLesson: Lesson = {
  id: 'exp-chem-ice-floats',
  subjectId: 'chemistry',
  unitId: 'chem-u2',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Why Ice Floats (and Saves Fish)',
  subtitle: 'Cool liquid water down to −10°C and watch hydrogen bonds lock molecules into an open hexagonal crystal.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · NGSS MS-PS1-4 States of Matter & Density',
  prerequisites: ['Solid vs. Liquid basics'],
  learningObjectives: [
    'Explain why almost all solids sink in their own liquid—except water.',
    'Connect hydrogen bonding to the open hexagonal crystal lattice of ice.',
    'Relate volume expansion to lower density and upward buoyancy.',
  ],
  steps: [
    {
      id: 'exp-chem-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: The Weirdest Solid on Earth',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Drop a solid chunk of candle wax into melted wax and it sinks—yet ice cubes bob right to the top of your drink!',
        basicPrinciple:
          'Usually, freezing packs molecules tighter so {{term:density|density}} goes up. Water breaks the rule: {{term:hydrogen-bond|hydrogen bonds}} push freezing H₂O molecules outward into an open six-sided {{term:crystal-lattice|crystal lattice}} full of empty space.',
        diagramId: 'exp-ice-floats',
        diagramCaption:
          'Liquid water molecules tumble right next to each other; frozen ice locks into roomy hexagons with empty space inside.',
      },
    },
    {
      id: 'exp-chem-s1',
      phase: 'The Intuition Trap',
      title: 'What If Ice Sank Like Solid Rock?',
      prompt:
        'Imagine a winter lake where freezing water became DENSER than liquid water—so ice sank straight to the bottom every frosty night.',
      quiz: {
        prompt: 'What would happen to fish in that lake by mid-winter?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'They would swim safely in warm water at the top',
            isCorrect: false,
            feedback:
              'Because freezing cold air hits the surface, every new layer of surface ice would sink and stack up from the bottom until the ENTIRE lake froze solid!',
          },
          {
            id: 'b',
            label: 'The lake would freeze solid from the bottom up—trapping all aquatic life!',
            isCorrect: true,
            feedback:
              'Spot on! Floating ice acts like a protective winter blanket on top, keeping liquid 4°C water safe underneath for fish and frogs.',
          },
          {
            id: 'c',
            label: 'Nothing would change for the lake ecosystem',
            isCorrect: false,
            feedback:
              'Without a floating insulating lid of ice, lakes and polar oceans would lose heat relentlessly and freeze solid from bottom to top!',
          },
        ],
      },
    },
    {
      id: 'exp-chem-s2',
      phase: 'Playable Mission Toy',
      title: 'Freeze Water Molecule by Molecule',
      prompt:
        'Slide the temperature down from 20°C to −10°C. Watch density peak right at 4°C—then watch the molecules snap apart into an open hexagon at 0°C!',
      widget: {
        type: 'ice-lattice',
        initialTempC: 16,
        promptHint:
          'Lab Check: Compare 4°C (densest liquid) against −5°C (open hexagonal ice crystal).',
      },
    },
    {
      id: 'exp-chem-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Same Mass + Bigger Volume = Lower Density',
      prompt:
        'When water freezes into a hexagonal {{term:crystal-lattice|crystal lattice}}, the same number of molecules takes up 9% more space. That drops {{term:density|density}} from 1.00 to 0.917 g/cm³, so {{term:buoyancy|buoyancy}} lifts ice to the top!',
      formulaReveal: {
        equation: 'Density = Mass ÷ Volume (0.917 < 1.000 g/cm³)',
        caption: 'Because {{term:hydrogen-bond|hydrogen bonds}} create hollow microscopic rings, ice expands—and even cracks full glass bottles left in a freezer!',
      },
      workedExample: {
        title: 'Worked Example: Why 92% of an Iceberg Hides Underwater',
        problem: 'Pure ice I_h at 0 °C has density ρ_ice = 0.9167 g/cm³, while cold freshwater has ρ_water = 0.9998 g/cm³ (and seawater ~1.025 g/cm³). Find the submerged volume fraction and freezing volume expansion.',
        steps: [
          {
            expression: 'Expansion: V_ice / V_water = ρ_water / ρ_ice = 0.9998 / 0.9167 = 1.0907 (+9.1%)',
            explanation: 'Mass is strictly conserved during freezing, so an 8.3% drop in density forces a 9.1% jump in volume.',
          },
          {
            expression: 'Buoyancy balance: ρ_water V_sub g = ρ_ice V_total g  ⇒  V_sub / V_total = 0.9167 / 0.9998 = 91.7%',
            explanation: 'In freshwater, 91.7% of an ice block sits below the waterline (and ~89.4% in denser salty ocean water).',
          },
        ],
        takeaway: 'Archimedes’ principle translates microscopic hydrogen-bond geometry directly into the submerged fraction of a polar iceberg.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Goldilocks Chemistry for Life',
        targetSubjectId: 'bighistory',
        summary:
          'During ancient "Snowball Earth" freezes, floating sea ice insulated the deep oceans beneath—preserving early life on our planet!',
      },
      professorNote: {
        title: 'Tetrahedral Ice I_h, Negative Clapeyron Slope & Pauling Residual Entropy',
        formula: 'dP/dT = ΔH_fus / (T ΔV_fus) < 0   |   S₀ = R ln(3/2) ≈ 3.37 J·mol⁻¹·K⁻¹',
        body: 'Water reaches maximum liquid density at 3.98 °C (0.99997 g/cm³) before expanding slightly toward 0 °C (0.99984 g/cm³) as transient tetrahedral H-bond clusters proliferate. Because freezing expands volume (ΔV_fus > 0 on freezing, ΔV_fus < 0 on melting), the Clausius–Clapeyron slope dP/dT of water’s solid–liquid boundary is negative—meaning high pressure depresses ice’s melting point! Even at T → 0 K, hexagonal ice I_h retains Pauling’s residual entropy S₀ = R ln(3/2) from disordered proton orientations obeying the Bernal–Fowler ice rules.',
        dimensionalOrEngineeringNote:
          'Phase-diagram scope: Floating holds for ambient-pressure hexagonal ice I_h (<200 MPa); at gigapascal pressures (such as inside icy moons like Ganymede), water collapses into denser polymorphs (ice III, V, VI, VII) that sink in liquid water.',
      },
    },
    {
      id: 'exp-chem-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: The Exploding Water Bottle Mystery',
      prompt:
        'You fill a sealed plastic water bottle to the very brim with 100 g of liquid water and leave it in the freezer overnight. By morning, the bottle bulges and cracks!',
      quiz: {
        prompt: 'Did the water inside GAIN mass when it froze into ice?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Yes—freezing added extra ice weight inside the sealed bottle',
            isCorrect: false,
            feedback:
              'Nothing could enter the sealed bottle! The mass stayed exactly 100 g—only the VOLUME expanded.',
          },
          {
            id: 'b',
            label: 'No! Mass stayed 100 g, but the open hexagonal crystal took up ~9% more volume!',
            isCorrect: true,
            feedback:
              'Chemistry champion! Same 100 g of water molecules, ~9% bigger volume as hydrogen bonds locked them into roomy hexagons—pushing right through the bottle walls!',
          },
          {
            id: 'c',
            label: 'No—cold air shrank the bottle around smaller ice',
            isCorrect: false,
            feedback:
              'If ice got smaller, there would be extra headroom at the top—instead, water expands dramatically as it freezes!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Polar Covalent Bonds (δ+ / δ−)',
      bridgeTitle: 'Why Does Water Form Hydrogen Bonds in the First Place?',
      explanation:
        'Oxygen pulls shared electrons much harder than Hydrogen, creating the polar charges that make hydrogen bonds possible.',
      targetLessonId: 'chem-bonding',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Surviving Freezing Climates',
      bridgeTitle: 'How Animals Survive When Winter Takes Over',
      explanation:
        'While chemistry saves fish under frozen lakes, see how land creatures adapt through natural selection during an Ice Age.',
      targetLessonId: 'exp-bio-ice-age-creature',
    },
  ],
};
