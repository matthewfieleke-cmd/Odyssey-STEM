import type { Lesson } from '../../types/curriculum';

export const bigHistoryStarsLesson: Lesson = {
  id: 'bighistory-stars',
  subjectId: 'bighistory',
  unitId: 'bh-u2',
  track: 'flagship',
  courseCode: 'BH2.1',
  badgeLabel: 'Core Threshold',
  centralQuestion:
    'Where did the carbon in your DNA and the iron in your blood come from when the early universe held almost only hydrogen and helium?',
  interactionSummary:
    'Scrub across all 8 Thresholds of Increasing Complexity on a logarithmic timeline and calculate how stars convert nuclear mass into sunshine.',
  observableOutcome:
    'Explain how Goldilocks Conditions inside stars and supernovae built the periodic table needed for rocky planets and life.',
  prerequisiteIds: ['bh-c-1-5'],
  title: 'Goldilocks Conditions: How Stars Forged the Atoms in Your Body',
  subtitle: 'Take a breath. The iron carrying oxygen in your blood and the carbon in your DNA did not exist after the Big Bang—they were forged inside dying stars.',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'Big History · Unit 2 · Thresholds 1–3 & Stellar Furnaces',
  prerequisites: ['BH1.6 Reading a Patch of Night Sky'],
  learningObjectives: [
    'Navigate a logarithmic 13.8-billion-year timeline to compare cosmic, biological, and human eras.',
    'Explain how Goldilocks Conditions unlock sudden leaps in complexity across Big History thresholds.',
    'Trace how nuclear fusion and supernovae created the periodic table required for planets and life.',
  ],
  steps: [
    {
      id: 'bh-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: How Stardust Became Your Blood',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Every time your heart beats, iron atoms inside your red blood cells carry oxygen—and every single one of those iron atoms was forged inside an ancient star before Earth even existed.',
        basicPrinciple:
          'Right after {{term:big-bang|the Big Bang}}, the young universe contained almost nothing except simple Hydrogen and Helium gas. Only when {{term:goldilocks-conditions|Goldilocks Conditions}} aligned inside massive stars could {{term:nuclear-fusion|nuclear fusion}} and explosive {{term:supernova|supernovae}} cook up the carbon, oxygen, silicon, and iron needed for planets, life, and human {{term:collective-learning|collective learning}}.',
        diagramId: 'bighistory',
        diagramCaption:
          'Primordial Hydrogen and Helium collapsed into stars, whose fusion and explosions seeded the elements of Earth and life.',
      },
    },
    {
      id: 'bh-s1',
      phase: 'Build & Discover',
      title: 'Scrub Across 8 Thresholds of Increasing Complexity',
      prompt:
        'Three minutes after {{term:big-bang|the Big Bang}}, the cosmos held ONLY Hydrogen (~75%), Helium (~25%), and traces of Lithium (neutral atoms formed at Recombination ~380,000 years later). Scrub from Threshold 1 to Threshold 8 to see how {{term:goldilocks-conditions|Goldilocks Conditions}} unlocked new elements, planets, life, and technology.',
      insightCallout:
        'Each new threshold requires the right ingredients AND just-right energy flow—not too cold to react, not too hot to tear structures apart.',
      widget: {
        type: 'cosmic-timeline',
        initialThresholdIndex: 0,
        highlightElements: true,
        promptHint: 'Tap T1 through T8 or drag the slider to watch new elements and complexity unlock.',
      },
      professorNote: {
        title: 'Why the Big Bang Stopped at Hydrogen & Helium',
        formula: '3 min after Big Bang: ~75% Hydrogen + ~25% Helium  |  380,000 yr: Neutral Atoms Form',
        body: 'During the first three minutes, expanding space cooled and thinned so quickly that fusion only had time to assemble Hydrogen, Helium-4, and tiny traces of Lithium before stalling at missing nuclear stepping stones (mass 5 and mass 8). Around 380,000 years later, the universe cooled to ~3,000 K so electrons latched onto nuclei—leaving dark clouds of simple gas waiting for gravity to ignite the first stars.',
        dimensionalOrEngineeringNote:
          'Cross-check: Distant unpolluted gas clouds and the Cosmic Microwave Background independently confirm that the early universe held ~75% hydrogen and ~25% helium before stars existed.',
      },
    },
    {
      id: 'bh-s2',
      phase: 'Predict First',
      title: 'Why Doesn’t Our Sun Forge Gold or Uranium?',
      prompt:
        'Ordinary stars like our Sun fuse Hydrogen into Helium at ~15 million kelvins—and late in life can fuse Helium into Carbon and Oxygen. Why can’t a Sun-sized star forge heavy elements like Iron, Gold, or Uranium?',
      quiz: {
        prompt: 'What Goldilocks Condition is missing inside an ordinary star like our Sun to forge elements heavier than Iron?',
        allowRetry: true,
        options: [
          {
            id: 'not-enough-hydrogen',
            label: 'The Sun ran out of hydrogen too quickly to start making heavier atoms.',
            isCorrect: false,
            feedback:
              'Our Sun actually has enough hydrogen to burn calmly for ~10 billion years! Mass—and the extreme core temperatures/pressures gravity creates—is the true bottleneck.',
          },
          {
            id: 'temperature-and-iron-wall',
            label: 'Fusing heavier nuclei demands billions of kelvins, and fusing Iron actually ABSORBS energy instead of releasing it—requiring catastrophic supernovae and neutron-star mergers.',
            isCorrect: true,
            feedback:
              'Exactly! Nickel-62 holds the highest binding energy per nucleon (8.795 MeV/nucleon), while Iron-56 has the lowest mass per nucleon; massive stars end core fusion with Nickel-56 (which decays to Iron-56). Fusing past iron absorbs energy and triggers core collapse, while neutron-star mergers forge gold and uranium.',
          },
          {
            id: 'no-gravity',
            label: 'Gravity turns off inside stars once Carbon forms.',
            isCorrect: false,
            feedback:
              'Gravity never turns off—in fact, it is gravity crushing a massive star’s core after fuel runs out that triggers the supernova explosion!',
          },
          {
            id: 'wrong-galaxy',
            label: 'Heavy elements only formed inside the Big Bang itself and drifted into our galaxy later.',
            isCorrect: false,
            feedback:
              'Big Bang nucleosynthesis stopped at Hydrogen, Helium, and tiny traces of Lithium. Every atom of carbon, oxygen, iron, and gold came from stellar lifecycles.',
          },
        ],
      },
    },
    {
      id: 'bh-s4',
      phase: 'Why It Works',
      title: 'Goldilocks Conditions Unlock New Thresholds',
      prompt:
        'Big History reveals a unifying pattern running through every subject in this app: complex systems emerge only when fragile ingredients, energy flows, and precise {{term:goldilocks-conditions|Goldilocks Conditions}} align:',
      formulaReveal: {
        equation: 'Ingredients + Goldilocks Conditions + Energy Flow  ⟶  New Complexity',
        caption: 'Stars forge elements via {{term:nuclear-fusion|fusion}} → Planets host water → Molecules replicate → Minds share tools via {{term:collective-learning|collective learning}}.',
      },
      workedExample: {
        title: 'Worked Example: Predicting the Primordial Helium-4 Mass Fraction',
        problem: 'Three minutes after the Big Bang, there was roughly 1 neutron for every 7 protons. If virtually every neutron locked into Helium-4 (2 protons + 2 neutrons), what fraction of cosmic matter became Helium-4?',
        steps: [
          {
            expression: 'Count 2 neutrons + 14 protons = 16 total nuclear particles',
            explanation: 'Double the 1 : 7 ratio so we have enough neutrons to build one complete ⁴He nucleus.',
          },
          {
            expression: '⁴He uses 2n + 2p = 4 particles; remaining 12p stay Hydrogen (¹H)',
            explanation: 'Helium-4 is so tightly bound that it sweeps up nearly every available free neutron.',
          },
          {
            expression: 'Helium share = 4 / 16 = 0.25  (25% He, 75% H by mass)',
            explanation: 'Simple particle counting reproduces the observed ~25% primordial helium measured by telescopes!',
          },
        ],
        takeaway: 'Because cosmic expansion outpaced the mass-5/8 bottlenecks, every heavier element in your body had to await stellar nucleosynthesis.',
      },
      insightCallout:
        'The atoms in your left hand and your right hand likely came from two different ancient {{term:supernova|supernovae}} that exploded billions of years before Earth existed.',
      professorNote: {
        title: 'Measuring Complexity by Energy Flow',
        formula: 'Sun: ~2 erg/(s·g)  |  Plants: ~1,000  |  Human Brain: ~200,000  |  CPU: ~10,000,000',
        body: 'Astrophysicist Eric Chaisson noticed a striking way to compare complexity across stars, plants, brains, and microchips: measure how much energy flows through each gram of matter every second! Gram for gram, your brain processes about 100,000 times more energy per second than the Sun—all without violating the laws of thermodynamics because living systems constantly radiate waste heat away.',
        dimensionalOrEngineeringNote:
          'Limit to keep in mind: High energy flow alone does not guarantee lasting order—a lightning bolt or explosion moves huge energy briefly without building a self-sustaining structure.',
      },
    },
    {
      id: 'bh-s3-calc',
      phase: 'Your Turn',
      title: 'How Much Star Mass Turns Into Pure Light?',
      prompt:
        'When a star fuses hydrogen into helium, 0.7% (0.007) of the fused mass converts directly into radiant energy via E = mc².',
      mathInput: {
        prompt: 'Out of 1,000 kg of hydrogen fused in the Sun’s core, how many kilograms convert directly into energy? (Compute 1000 × 0.007)',
        placeholder: undefined,
        acceptedAnswers: ['7', '7.0'],
        tolerance: 0.1,
        unitSuffix: 'kg',
        hint: 'Multiply 1,000 kg by 0.007 on the calculator keypad: 1000 × 0.007 =',
        misconceptions: [
          {
            match: '70',
            feedback: 'Watch the decimal place—0.7% is 0.007, not 0.07 (which would be 7%)!',
          },
        ],
        successFeedback:
          'Exact! 1,000 × 0.007 = 7 kg of mass transformed directly into sunshine—releasing as much energy as burning hundreds of millions of tons of coal!',
        fallbackFeedback: 'Not quite yet — compute 1000 × 0.007 = on the calculator keypad.',
      },
    },
    {
      id: 'bh-s5',
      phase: 'Apply It',
      title: 'Connect the Entire Curriculum',
      prompt:
        'Suppose you hold a modern smartphone in your hand. Tracing its silicon microchip, copper wires, and lithium battery back across Big History, which sequence of thresholds had to occur in order before that device was physically possible?',
      quiz: {
        prompt: 'Which causal chain accurately traces a smartphone back to cosmic origins?',
        allowRetry: true,
        options: [
          {
            id: 'direct-big-bang',
            label: 'Threshold 1 (Big Bang) created silicon directly, then Threshold 8 invented microchips.',
            isCorrect: false,
            feedback:
              'The Big Bang produced only H, He, and trace Li—no silicon, copper, or oxygen existed until stars lived and died in Threshold 3!',
          },
          {
            id: 'stars-planets-learning',
            label: 'Stars forged Si, Cu, and O (Threshold 3) → Planetary accretion concentrated minerals (Threshold 4) → Collective Learning built math, physics, and logic gates (Thresholds 6–8).',
            isCorrect: true,
            feedback:
              'Masterful synthesis! Every modern circuit unites astrophysics (element creation), chemistry (doped silicon), electrical engineering (fields), computer engineering (logic gates), and human collective learning.',
          },
          {
            id: 'biology-forged-silicon',
            label: 'Early microbes in Threshold 5 fused hydrogen into silicon and copper inside oceans.',
            isCorrect: false,
            feedback:
              'Biological organisms rearrange chemical bonds—they cannot perform nuclear fusion! Nuclei were forged inside stars billions of years earlier.',
          },
          {
            id: 'agriculture-only',
            label: 'Only Threshold 7 (Agriculture) mattered because cities are independent of cosmic chemistry.',
            isCorrect: false,
            feedback:
              'Agriculture and collective learning were crucial for engineering knowledge, but without stellar nucleosynthesis and rocky planet formation, there would be no metals, minerals, or carbon-based humans at all.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Big Bang Nucleosynthesis',
      bridgeTitle: 'Next Up: Why the Big Bang Stopped at Mass-7 (BH2.2)',
      explanation:
        'Inspect ancient halo-star spectra to prove that the early universe started with zero iron or carbon.',
      targetLessonId: 'bh-c-2-1',
    },
    {
      targetSubjectId: 'physics',
      targetConcept: 'Gravity & Nuclear Energy',
      bridgeTitle: 'Gravity Is the Engine of Starlight',
      explanation:
        'The same gravitational law governing Newton’s cannonball compressed primordial hydrogen clouds until fusion ignited Threshold 2.',
      targetLessonId: 'physics-orbit',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Origin of the Periodic Table',
      bridgeTitle: 'Supernovae Stocked the Chemistry Lab',
      explanation:
        'Electronegativity trends and covalent/ionic bonding only became possible once dying stars synthesized 90+ distinct chemical elements.',
      targetLessonId: 'chem-bonding',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Carbon & Genetic Information',
      bridgeTitle: 'Stardust Learned to Copy Itself',
      explanation:
        'Stellar carbon, nitrogen, oxygen, and phosphorus combined on early Earth to form self-replicating DNA and folding proteins.',
      targetLessonId: 'bio-code-of-life',
    },
  ],
  howWeKnow: {
    dataKind: 'direct-measurement',
    dataLabel: 'Quasar Light Spectra, Solar Neutrinos & X-Ray Supernova Remnants',
    whatItEstablishes:
      'Early-universe gas from {{term:big-bang-nucleosynthesis|Big Bang nucleosynthesis}} contained ~75% hydrogen and ~25% helium with virtually no heavy elements; stars and supernovae synthesized carbon, oxygen, silicon, and iron across billions of years before Earth formed.',
    datingMethod:
      'Planck 2018 {{term:cmb-radiation|Cosmic Microwave Background}} age (13.787 billion years), {{term:radiometric-dating|uranium–lead meteorite dating}} (4.567 billion years ago), and starlight spectroscopy.',
    whatRemainsUncertain:
      'The exact relative shares of galactic heavy elements (gold, uranium) forged by rapid neutron capture (the r-process) in neutron-star mergers versus rare collapsing-star supernovae remain actively refined.',
    sources: [
      {
        citation: 'Burbidge, E. M., Burbidge, G. R., Fowler, W. A. & Hoyle, F. (1957), Synthesis of the Elements in Stars (B²FH)',
        institutionOrJournal: 'Reviews of Modern Physics 29(4), 547–650',
        url: 'https://doi.org/10.1103/RevModPhys.29.547',
      },
      {
        citation: 'Planck Collaboration (2020), Planck 2018 results VI: Cosmological parameters',
        institutionOrJournal: 'Astronomy & Astrophysics 641, A6',
        url: 'https://doi.org/10.1051/0004-6361/201833910',
      },
    ],
  },
};
