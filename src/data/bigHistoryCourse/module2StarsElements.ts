import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';
import { bigHistoryStarsLesson } from '../lessons/bigHistoryStars';

export const BH_MODULE_2_LESSONS: Lesson[] = [
  bigHistoryStarsLesson,
  buildBigHistoryLesson({
    id: 'bh-c-2-1',
    unitId: 'bh-u2',
    courseCode: 'BH2.2',
    title: 'Why the Big Bang Stopped at Mass-7',
    subtitle: 'If the early universe was blazing hot for three minutes, why didn’t it cook up the carbon, silicon, and iron that build Earth?',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 2 · Big Bang Nucleosynthesis',
    centralQuestion: 'How do we know heavy elements were NOT made in the Big Bang itself?',
    interactionSummary: 'Compare pristine ancient halo stars against our younger Sun to test whether heavy elements existed from t = 0 or built up across generations.',
    observableOutcome: 'Explain the mass-5/mass-8 nuclear bottleneck and interpret primordial light-element abundances.',
    prerequisiteIds: ['bighistory-stars'],
    prerequisites: ['BH2.1 Goldilocks Conditions: How Stars Forged the Atoms in Your Body'],
    learningObjectives: [
      'Distinguish primordial Big Bang nuclei (¹H, ⁴He, trace ²H/⁷Li) from stellar heavy elements.',
      'Explain how rapid cosmic cooling plus unstable mass-5 and mass-8 nuclei halted primordial fusion.',
      'Use ultra-metal-poor halo star spectra as fossil samples of early cosmic gas.',
    ],
    investigateTitle: 'Investigate Two Generations of Starlight',
    investigatePrompt:
      'Compare the dark absorption lines of an ancient Milky Way halo star with our 4.6-billion-year-old Sun. Choose a hypothesis first, then request the measurement that separates primordial chemistry from stellar enrichment.',
    investigateCallout:
      'Old low-mass stars live for >13 billion years and preserve the chemical recipe of the gas cloud they were born from in their outer atmospheres.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'stellar-spectrum',
      specimenLabel: 'High-Resolution Stellar Spectroscopy · Ancient Halo Star vs. Sun',
      dataKind: 'direct-measurement',
      visualCaption: 'Ancient halo star SMSS J0313 shows virtually no iron lines ([Fe/H] < −7.1), whereas our younger Sun displays thousands of iron, calcium, and carbon lines.',
      initialObservation:
        'Earth and our Sun contain abundant carbon, oxygen, silicon, and iron—yet our universe began in a superheated nuclear fireball.',
      hypotheses: [
        {
          id: 'all-elements-bbn',
          label: 'Hypothesis A: All Elements Formed in the Big Bang',
          summary: 'The Big Bang forged the whole periodic table at once, so every star—old or young—should have roughly similar iron levels.',
        },
        {
          id: 'stars-built-metals',
          label: 'Hypothesis B: Big Bang Made H & He; Stars Built the Rest',
          summary: 'The earliest stars formed from nearly pure H/He gas, and heavy elements accumulated only after successive stellar generations died.',
        },
      ],
      evidenceRecords: [
        {
          id: 'solar-meteorite-assay',
          label: 'Chemical assay of Earth’s crust and Solar System meteorites',
          sourceType: 'direct-measurement',
          summary: 'Meteorites contain ~2% elements heavier than helium (O, C, Fe, Si, Mg, etc.).',
          finding: 'Ambiguous alone! Measuring one 4.6-billion-year-old Solar System cannot tell you whether iron was already present 13.5 billion years ago.',
          discriminates: false,
        },
        {
          id: 'halo-star-quasar-spectra',
          label: 'Spectra of Ancient Halo Stars (SMSS J0313) & High-Redshift Pristine Gas Clouds',
          sourceType: 'direct-measurement',
          datingMethod: 'Keck/VLT high-dispersion spectroscopy of z > 3 quasar absorption systems & old halo stars',
          summary: 'Ancient halo stars have less than one ten-millionth of the Sun’s iron fraction, and pristine z ≈ 3 intergalactic gas clouds show ~75% H, ~25% ⁴He, trace deuterium, and zero detectable carbon or iron.',
          finding: 'Decisive! Heavy elements were virtually absent in early cosmic gas and rose steadily across cosmic time as stars lived and died.',
          discriminates: true,
          supportsHypothesisId: 'stars-built-metals',
          refutesHypothesisId: 'all-elements-bbn',
        },
      ],
      decisiveRecordId: 'halo-star-quasar-spectra',
    },
    explainTitle: 'The Missing Stepping Stones at Mass 5 and Mass 8',
    explainPrompt:
      'During the first three minutes, protons and neutrons fused swiftly into Helium-4 (2p + 2n). Try adding one more proton or neutron (mass 5) or slamming two Helium-4 nuclei together (mass 8 = ⁸Be), and the nucleus falls apart in less than 10⁻¹⁶ seconds! Before triple-collisions could bridge the gap, cosmic expansion cooled the plasma below fusion temperature.',
    formulaEquation: 'Big Bang (~3 min): ¹H (~75%) + ⁴He (~25%) + trace ²H, ³He, ⁷Li  |  No C, O, Si, or Fe',
    formulaCaption: 'The universe emerged from the Big Bang chemically simple—waiting hundreds of millions of years for gravity to build dense stellar furnaces.',
    workedExample: {
      title: 'Worked Example: Why Only Dense Stellar Cores Bridge Mass-8',
      problem: 'Beryllium-8 (⁴He + ⁴He) decays back apart in τ ≈ 8 × 10⁻¹⁷ s. Why can a red giant’s core assemble ¹²C via 3 ⁴He → ¹²C while the expanding Big Bang could not?',
      steps: [
        {
          expression: 'Big Bang at t = 3 min: density ρ ≈ 10⁻⁵ g/cm³ and falling rapidly',
          explanation: 'In sparse, fast-cooling primordial gas, a third ⁴He nucleus almost never hits an ephemeral ⁸Be before it decays.',
        },
        {
          expression: 'Red giant core: ρ ≈ 10⁵ g/cm³ (10 billion× denser) sustained for 10⁸ years',
          explanation: 'Inside a hot (~10⁸ K), dense, gravity-confined core, the resonant 7.65 MeV Hoyle state lets a third ⁴He fuse with ⁸Be to lock in stable ¹²C.',
        },
      ],
      takeaway: 'Gravity-confined stars provided the long, dense furnace needed to cross the mass-8 barrier.',
    },
    professorNoteTitle: 'Heavy Hydrogen as an Early-Universe Thermometer',
    professorNoteFormula: 'Early Gas Ratio: ~2.5 Heavy Hydrogen (²H) atoms for every 100,000 regular Hydrogen atoms',
    professorNoteBody:
      'Heavy hydrogen (deuterium, 1 proton + 1 neutron) is so fragile that stars only destroy it—never make more! So measuring how much deuterium survives in untouched distant gas clouds lets astronomers independently weigh how much ordinary matter existed in the early universe, matching the Planck microwave sky map to within 1%. Meanwhile, ancient stars contain slightly less lithium-7 than predicted—a real puzzle scientists are still investigating.',
    professorNoteValidity:
      'Subtle clue: Even the ultra-ancient iron-free star SMSS J0313 contains a tiny pinch of carbon and magnesium—suggesting it formed from gas brushed by a single faint first-generation supernova.',
    quizTitle: 'Check Your Nucleosynthesis Logic',
    quizPrompt: 'Astronomers discover a newly cataloged gas cloud 12 billion light-years away containing virtually zero iron or carbon, just hydrogen, ~25% helium, and deuterium.',
    quizQuestion: 'What does that measurement tell us about that gas cloud?',
    quizOptions: [
      {
        id: 'a',
        label: 'It is pristine early-universe gas not yet polluted by supernova explosions from stars',
        isCorrect: true,
        feedback:
          'Exactly right! Gas showing ~75% H, ~25% He, and trace deuterium with zero heavy elements preserves the direct chemical fingerprint of Big Bang Nucleosynthesis.',
      },
      {
        id: 'b',
        label: 'It must be the wreckage of thousands of exploded Earth-like planets',
        isCorrect: false,
        feedback:
          'Rocky planets are made of silicon, oxygen, iron, and magnesium—planet wreckage would produce strong heavy-element absorption lines, not pure H and He.',
      },
      {
        id: 'c',
        label: 'Its iron atoms decayed back into hydrogen over 12 billion years',
        isCorrect: false,
        feedback:
          'Iron-56 is one of the most stable nuclei in nature and does not radioactively decay into hydrogen.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Quasar & Halo-Star Absorption Spectroscopy',
      whatItEstablishes:
        'Early cosmic gas consisted almost purely of hydrogen and ~25% helium-4; heavy elements increased over billions of years through stellar nucleosynthesis.',
      datingMethod: 'Spectroscopic lookback redshift (z ≈ 3–4 quasar clouds) & stellar evolutionary tracks.',
      whatRemainsUncertain:
        'True zero-metal Population III stars have not yet been directly observed, and the cosmological Lithium-7 abundance deficit remains under study.',
      sources: [
        {
          citation: 'Keller, S. C. et al. (2014), A single low-energy, iron-poor supernova as the source of metals in the star SMSS J031300.36-670839.3',
          institutionOrJournal: 'Nature 506, 463–466',
          url: 'https://doi.org/10.1038/nature12990',
        },
        {
          citation: 'Cooke, R. J. et al. (2018), One Percent Determination of the Primordial Deuterium Abundance',
          institutionOrJournal: 'The Astrophysical Journal 855(2), 102',
          url: 'https://doi.org/10.3847/1538-4357/aaab53',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Atomic Number & Isotopes',
        bridgeTitle: 'Protons Define the Element',
        explanation: 'Connect nuclear fusion to how proton count builds the periodic table in Chemistry.',
        targetLessonId: 'chem-c-2-1',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-2-2',
    unitId: 'bh-u2',
    courseCode: 'BH2.3',
    title: 'How Stars Cook Carbon & Oxygen',
    subtitle: 'Gravity crushes hydrogen clouds into fusion furnaces—turning light gas into the building blocks of biology and rock.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 2 · Stellar Fusion',
    centralQuestion: 'How do we know stars are actually fusing nuclei inside their hidden cores when we can only see their surfaces?',
    interactionSummary: 'Test gravitational contraction vs. nuclear fusion by requesting solar neutrino detections and aged red-giant surface spectra.',
    observableOutcome: 'Explain how solar neutrinos and stellar spectra directly verify core nuclear fusion.',
    prerequisiteIds: ['bh-c-2-1'],
    prerequisites: ['BH2.2 Why the Big Bang Stopped at Mass-7'],
    learningObjectives: [
      'Explain why Lord Kelvin’s gravitational-contraction Sun could shine for only ~30 million years—far younger than Earth’s rocks.',
      'Interpret solar neutrino detections and red-giant dredge-up spectra as direct evidence of stellar fusion.',
      'Trace the sequence H → He → C, O inside Sun-like and massive stars.',
    ],
    investigateTitle: 'What Keeps a Star Shining for Billions of Years?',
    investigatePrompt:
      'In the 1860s, physicist Lord Kelvin calculated that gravity squeezing the Sun could power sunlight for at most ~30 million years—yet geologists already found fossils and rocks hundreds of millions of years old! Test which evidence proves nuclear fusion powers stars.',
    investigateCallout:
      'Photons take ~100,000 years to random-walk out of the Sun’s core, but ghostlike neutrinos fly straight out in 2 seconds and reach Earth in 8 minutes!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'stellar-spectrum',
      specimenLabel: 'Solar Neutrinos & Stellar Surface Spectra',
      dataKind: 'direct-measurement',
      visualCaption: 'Every step of proton–proton fusion emits neutrinos that escape the solar core directly, while aging red giants dredge freshly fused carbon and technetium up to their visible surfaces.',
      initialObservation:
        'Our Sun radiates 3.83 × 10²⁶ watts steadily and Earth’s geologic record proves sunlight has warmed oceans for at least 4 billion years.',
      hypotheses: [
        {
          id: 'kelvin-contraction',
          label: 'Hypothesis A: Slow Gravitational Squeezing',
          summary: 'The Sun shines by slowly shrinking under gravity, converting gravitational energy into heat without nuclear reactions.',
        },
        {
          id: 'core-fusion',
          label: 'Hypothesis B: Core Nuclear Fusion (E = mc²)',
          summary: 'Extreme core pressure fuses 4 protons into ⁴He, converting ~0.7% of mass into energy and releasing neutrinos.',
        },
      ],
      evidenceRecords: [
        {
          id: 'surface-temp',
          label: 'Measure the Sun’s surface temperature (~5,778 K)',
          sourceType: 'direct-measurement',
          summary: 'Optical blackbody spectrum confirms a ~5,778 K glowing photosphere.',
          finding: 'Ambiguous! Surface temperature tells you how fast heat leaves the Sun, not what deep engine replenishes it.',
          discriminates: false,
        },
        {
          id: 'neutrinos-technetium',
          label: 'Underground Solar Neutrino Detectors (SNO / Borexino) & Red-Giant Technetium Lines',
          sourceType: 'direct-measurement',
          datingMethod: 'Real-time particle physics detection + stellar spectroscopy (Merrill 1952)',
          summary: 'Underground detectors catch ~6.5 × 10¹⁰ solar proton–proton fusion neutrinos per cm² per second arriving straight from the Sun’s core, and red-giant stars show absorption lines of radioactive technetium (half-life ~200,000 years—impossible unless freshly fused inside the star!).',
          finding: 'Decisive! Neutrinos directly image active fusion in the Sun’s core today, and short-lived technetium proves live element creation inside aging stars.',
          discriminates: true,
          supportsHypothesisId: 'core-fusion',
          refutesHypothesisId: 'kelvin-contraction',
        },
      ],
      decisiveRecordId: 'neutrinos-technetium',
    },
    explainTitle: 'Mass Defect Powers Stars for Billions of Years',
    explainPrompt:
      'Four hydrogen nuclei weigh 0.7% MORE than the single Helium-4 nucleus they fuse into. By Einstein’s E = Δm·c², fusing just 600 million tons of hydrogen per second keeps our Sun shining for 10 billion years—and later, helium fusion builds the carbon and oxygen in your cells.',
    formulaEquation: '4 ¹H  →  ⁴He + 2 e⁺ + 2 ν_e + 26.7 MeV   (Δm / m ≈ 0.007)',
    formulaCaption: 'Converting just 0.7% of hydrogen mass to energy yields ~100 million times more energy per kilogram than burning coal.',
    workedExample: {
      title: 'Worked Example: Why Chemical Burning Could Never Power the Sun',
      problem: 'If the Sun (mass ≈ 2 × 10³⁰ kg) were pure coal (~3 × 10⁷ J/kg), how long could it shine at 3.83 × 10²⁶ W compared to hydrogen fusion (~6 × 10¹⁴ J/kg)?',
      steps: [
        {
          expression: 'Coal lifetime ≈ (2 × 10³⁰ × 3 × 10⁷) / (3.83 × 10²⁶) ≈ 1.6 × 10¹¹ s ≈ 5,000 years',
          explanation: 'Chemical bonds would burn out in just five millennia—barely the age of written history!',
        },
        {
          expression: 'Fusion of core 10% H ≈ (0.1 × 2 × 10³⁰ × 6 × 10¹⁴) / (3.83 × 10²⁶) ≈ 10¹⁰ years',
          explanation: 'Nuclear binding energy stretches stellar lifetimes to billions of years—long enough for rocky planets and complex life to evolve.',
        },
      ],
      takeaway: 'Stellar fusion provides both the long steady clock and the chemical ingredients for biological history.',
    },
    professorNoteTitle: 'Catching Ghost Particles Straight From the Sun’s Core',
    professorNoteFormula: '60+ billion solar neutrinos pass through your thumbnail every single second',
    professorNoteBody:
      'Sunlight takes roughly 100,000 years to bounce its way from the Sun’s center to the surface—but tiny ghostlike particles called neutrinos zip straight through solid rock and reach Earth in 8 minutes! Underground labs in Canada (SNO) and Italy (Borexino) caught these neutrinos and confirmed both the Sun’s main hydrogen-fusion chain and a secondary carbon-assisted chain that dominates heavier stars.',
    professorNoteValidity:
      'Mass rule: Gas balls lighter than ~8% of our Sun’s mass (brown dwarfs) never get hot enough to sustain hydrogen fusion, while stars heavier than ~8 Suns keep fusing all the way to iron.',
    quizTitle: 'Verify Core Fusion Evidence',
    quizPrompt: 'In 1952 astronomer Paul Merrill spotted spectral lines of radioactive Technetium-99 (half-life ~211,000 years) in the atmosphere of billion-year-old red giant stars.',
    quizQuestion: 'Why was finding Technetium in an ancient star a smoking gun for active stellar nucleosynthesis?',
    quizOptions: [
      {
        id: 'a',
        label: 'Any technetium present when the star formed billions of years ago would have long since decayed—so the star MUST be forging it right now',
        isCorrect: true,
        feedback:
          'Bullseye! Because 211,000 years is tiny compared to a billion-year star, seeing technetium proves elements are actively synthesized inside stars and dredged up to their surfaces.',
      },
      {
        id: 'b',
        label: 'Technetium is the main ingredient left over from the Big Bang',
        isCorrect: false,
        feedback:
          'The Big Bang produced no elements heavier than lithium—and even if it had, technetium would have decayed completely within a few million years.',
      },
      {
        id: 'c',
        label: 'Technetium proves red giant stars are colder than Earth’s oceans',
        isCorrect: false,
        feedback:
          'Red giants still have ~3,000–4,000 K surfaces and >100 million K cores; technetium is a chemical clock proving recent slow neutron capture (the s-process) inside the star.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Underground Neutrino Physics & Stellar Spectroscopy',
      whatItEstablishes:
        'Direct solar neutrino measurements—from both proton–proton fusion and the carbon–nitrogen–oxygen (CNO) cycle—plus short-lived technetium in red giants confirm that {{term:nuclear-fusion|nuclear fusion}} powers stars and builds heavier elements.',
      whatRemainsUncertain:
        'Exact heavy-element abundance inside the Sun’s core (comparing solar-quake readings against 3D surface spectra) continues to be refined with carbon–nitrogen–oxygen (CNO) neutrino precision.',
      sources: [
        {
          citation: 'Borexino Collaboration (2020), Experimental evidence of neutrinos produced in the CNO fusion cycle in the Sun',
          institutionOrJournal: 'Nature 587, 577–582',
          url: 'https://doi.org/10.1038/s41586-020-2934-0',
        },
        {
          citation: 'Merrill, P. W. (1952), Spectroscopic Observations of Stars of Class S (Technetium Discovery)',
          institutionOrJournal: 'The Astrophysical Journal 116, 21',
          url: 'https://doi.org/10.1086/145589',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Conservation of Energy & Mass-Energy',
        bridgeTitle: 'Energy Transformations Across Scales',
        explanation: 'Connect nuclear energy release to energy conservation principles in Physics.',
        targetLessonId: 'phys-c-3-1',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-2-3',
    unitId: 'bh-u2',
    courseCode: 'BH2.4',
    title: 'The Iron Wall & Exploding Stars',
    subtitle: 'Why ordinary fusion hits a brick wall at iron—and how dying stars blast carbon, oxygen, calcium, and iron back into space.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 2 · Supernovae & Iron Peak',
    centralQuestion: 'If elements stay trapped inside stellar cores, how did oxygen and iron ever reach the cloud that formed Earth?',
    interactionSummary: 'Explore the cosmic zoom timeline from Cosmic Dawn to Solar System accretion, connecting multiple supernova generations to planet formation.',
    observableOutcome: 'Explain why iron-peak fusion absorbs energy, triggering core-collapse supernovae that seed rocky planets.',
    prerequisiteIds: ['bh-c-2-2'],
    prerequisites: ['BH2.3 How Stars Cook Carbon & Oxygen'],
    learningObjectives: [
      'Explain why fusing nuclei past the iron-nickel peak consumes rather than releases energy.',
      'Trace how core-collapse and Type Ia supernovae disperse heavy elements into star-forming clouds.',
      'Connect our 4.54-billion-year-old Solar System to 9+ billion years of prior stellar recycling.',
    ],
    investigateTitle: 'Map the 9-Billion-Year Gap Between First Stars and Earth',
    investigatePrompt:
      'Use the cosmic timeline below to inspect the gap between Cosmic Dawn (~13.6 billion years ago) and Earth’s accretion (~4.54 billion years ago). Place "First Stars & Galaxies" on the cosmic scale and compare it against Earth’s arrival.',
    investigateCallout:
      'Massive stars (>8 solar masses) burn through their entire lives in just 3–30 million years—allowing hundreds of supernova generations before Earth formed.',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'cosmic',
      challengeEventId: 'first-stars',
      highlightEventIds: ['recombination-cmb', 'first-stars', 'earth-formation'],
    },
    explainTitle: 'When Gravity Wins: Core Collapse Seeds the Galaxy',
    explainPrompt:
      'Inside a massive star, concentric fusion shells build up helium, carbon, neon, oxygen, and silicon—until silicon fuses into Nickel-56 (which decays to Iron-56). Because iron-group nuclei sit at the peak of nuclear binding stability, fusing them further ABSORBS energy. Within a fraction of a second, outward pressure vanishes, the core collapses at ~25% light speed, rebounds in a neutrino-driven shockwave, and blasts freshly forged elements across space.',
    formulaEquation: 'Light Nuclei Fusion (→ Fe/Ni): Releases Energy   |   Past Fe/Ni: Absorbs Energy → Core Collapse',
    formulaCaption: 'Supernova remnants like Cassiopeia A glow in X-ray emission lines of oxygen, silicon, sulfur, calcium, and iron flying outward at thousands of km/s.',
    workedExample: {
      title: 'Worked Example: Counting Supernova Generations Before Earth',
      problem: 'A 20-solar-mass star lives only ~10 million years (0.01 billion years) before exploding as a core-collapse supernova. How many such rapid stellar lifecycles could fit into the ~9.0 billion years between Cosmic Dawn and Solar System birth?',
      steps: [
        {
          expression: 'Generations = 9.0 billion yr / 0.01 billion yr = 900 possible rapid cycles',
          explanation: 'Even allowing ~100 million years for gas clouds to cool and re-collapse, dozens of stellar generations recycled galactic gas before our Sun ignited.',
        },
        {
          expression: 'Solar heavy-element mass fraction Z_⊙ ≈ 0.014–0.02 (up from 0.000 after the Big Bang)',
          explanation: 'That ~2% enrichment was all gravity needed to condense rocky planets like Earth around our young Sun!',
        },
      ],
      takeaway: 'Earth is not first-generation matter—it is chemically enriched galactic dust recycled through ancient explosions.',
    },
    professorNoteTitle: 'Binding Energy Peak (⁶²Ni vs. ⁵⁶Fe) & Type Ia Contributions',
    professorNoteFormula: 'B/A (⁶²Ni) = 8.795 MeV/nucleon  |  B/A (⁵⁶Fe) = 8.790 MeV/nucleon',
    professorNoteBody:
      'While iron-56 has the lowest mass per nucleon, nickel-62 holds the highest binding energy per nucleon; hydrostatic silicon burning ends primarily in doubly-magic ⁵⁶Ni, whose radioactive decay chain (⁵⁶Ni → ⁵⁶Co → ⁵⁶Fe) powers supernova light curves for months. Roughly half of the iron in Earth’s core and your hemoglobin came from core-collapse supernovae of massive stars, and the other half from thermonuclear Type Ia explosions of white dwarfs.',
    professorNoteValidity:
      'Observational anchor: X-ray telescopes (Chandra, XRISM) directly measure the spatial shells of O, Si, S, Ca, and Fe inside young supernova remnants such as Cassiopeia A (~340 years old).',
    quizTitle: 'Check Your Supernova Reasoning',
    quizPrompt: 'Consider the oxygen you just inhaled and the iron in your blood.',
    quizQuestion: 'Why does a massive star’s core suddenly collapse once silicon burning builds an iron-nickel core?',
    quizOptions: [
      {
        id: 'a',
        label: 'Fusing iron-group nuclei consumes energy instead of releasing it, abruptly removing the thermal pressure holding up gravity',
        isCorrect: true,
        feedback:
          'Exactly right! Once core reactions turn endothermic at the iron-nickel binding-energy peak, radiation and thermal support collapse in milliseconds, driving a supernova explosion.',
      },
      {
        id: 'b',
        label: 'Iron is magnetically attracted to the center of the Milky Way and pulls the star apart',
        isCorrect: false,
        feedback:
          'At billions of Kelvin, iron is an ionized plasma far above its Curie temperature—gravity and the loss of nuclear energy generation cause core collapse, not magnetism.',
      },
      {
        id: 'c',
        label: 'Iron turns directly into dark energy and pushes the star outward peacefully',
        isCorrect: false,
        feedback:
          'Iron does not convert into dark energy; core collapse rebounds via nuclear degeneracy pressure and an intense burst of neutrinos.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'X-Ray Remnant Spectroscopy & Supernova 1987A Neutrinos',
      whatItEstablishes:
        'Core-collapse supernovae produce massive neutrino bursts (caught from SN 1987A) and eject multi-solar-mass shells of O, Si, Ca, and Fe observed directly in X-rays.',
      datingMethod: 'Historical light curves, remnant expansion kinematics, and ⁵⁶Ni/⁴⁴Ti gamma-ray decay lines.',
      whatRemainsUncertain:
        'Exact 3D neutrino-turbulence mechanics determining which high-mass stars explode versus collapse quietly into black holes are actively modeled.',
      sources: [
        {
          citation: 'Burbidge, E. M., Burbidge, G. R., Fowler, W. A. & Hoyle, F. (1957), Synthesis of the Elements in Stars (B²FH)',
          institutionOrJournal: 'Reviews of Modern Physics 29(4), 547–650',
          url: 'https://doi.org/10.1103/RevModPhys.29.547',
        },
        {
          citation: 'Hwang, U. & Laming, J. M. (2012), A Chandra X-Ray Survey of Ejecta in the Cassiopeia A Supernova Remnant',
          institutionOrJournal: 'The Astrophysical Journal 746(2), 130',
          url: 'https://doi.org/10.1088/0004-637X/746/2/130',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Goldilocks Conditions & Thresholds 1–3',
        bridgeTitle: 'Explore the Flagship Stardust Timeline',
        explanation: 'Revisit the flagship Big History lesson tracing how dying stars seeded every chemical threshold.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-2-4',
    unitId: 'bh-u2',
    courseCode: 'BH2.5',
    badgeLabel: 'Transfer Case',
    title: 'Catching Gold Being Forged (GW170817)',
    subtitle: 'For 60 years astronomers debated where the heaviest elements like gold and platinum come from—until August 17, 2017.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 2 · Unit Transfer Case',
    centralQuestion: 'How did gravitational waves plus infrared spectroscopy catch a neutron-star merger forging heavy r-process elements?',
    interactionSummary: 'Compare ordinary supernovae vs. binary neutron-star mergers using multi-messenger observations of GW170817.',
    observableOutcome: 'Explain how combining two independent messengers (spacetime ripples + kilonova spectra) solved an astrophysical origin puzzle.',
    prerequisiteIds: ['bh-c-2-3'],
    prerequisites: ['BH2.4 The Iron Wall & Exploding Stars'],
    learningObjectives: [
      'Explain why rapid neutron capture (r-process) requires extreme free-neutron densities.',
      'Analyze how GW170817’s gravitational-wave chirp plus red kilonova spectrum identified newly forged heavy elements.',
      'Distinguish what GW170817 proved from what remains open about galactic gold budgets.',
    ],
    investigateTitle: 'Transfer Puzzle: Where Do Gold & Platinum Come From?',
    investigatePrompt:
      'Normal core-collapse supernovae make plenty of oxygen and iron, yet computer models struggled to produce enough gold and uranium. On August 17, 2017, LIGO/Virgo detected a 100-second gravitational-wave chirp from two colliding neutron stars 130 million light-years away. Request the follow-up evidence!',
    investigateCallout:
      'Multi-messenger astronomy combines completely independent physical channels—spacetime waves AND light spectra—to nail down one event.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'stellar-spectrum',
      specimenLabel: 'GW170817 / AT 2017gfo · Kilonova Optical-Infrared Spectrum',
      dataKind: 'direct-measurement',
      visualCaption: 'Days after the binary neutron-star merger, the fading fireball turned strikingly red and showed broad absorption troughs matching freshly synthesized strontium and lanthanide (rare-earth) atoms.',
      initialObservation:
        'A burst of gravitational waves and gamma rays arrived from galaxy NGC 4993, followed by a rapidly fading optical/infrared glow ("kilonova").',
      hypotheses: [
        {
          id: 'iron-only-explosion',
          label: 'Hypothesis A: Ordinary Iron-Group Explosion',
          summary: 'The merger only threw out iron and nickel like a small ordinary supernova, with no heavy r-process elements.',
        },
        {
          id: 'r-process-kilonova',
          label: 'Hypothesis B: Neutron-Rich r-Process Forge (Lanthanides & Gold-Group)',
          summary: 'Tidal debris packed with free neutrons rapidly built heavy lanthanides, strontium, platinum, and gold, blanketing blue light.',
        },
      ],
      evidenceRecords: [
        {
          id: 'host-galaxy-photo',
          label: 'Visible photograph of the host galaxy NGC 4993',
          sourceType: 'direct-measurement',
          summary: 'Locates the event in an old elliptical galaxy ~130 million light-years away.',
          finding: 'Helpful context, but galaxy location alone cannot reveal which specific elements formed inside the explosion.',
          discriminates: false,
        },
        {
          id: 'vlt-xshooter-kilonova',
          label: 'VLT X-Shooter Infrared Spectra & Reddening Light Curve (Watson et al. 2019)',
          sourceType: 'direct-measurement',
          datingMethod: 'Time-series optical/near-IR spectroscopy 1–10 days post-merger (Aug 2017)',
          summary: 'The ejecta shifted rapidly from blue to deep infrared because heavy lanthanide atoms have millions of electron transitions that block blue photons; detailed line modeling directly identified freshly forged strontium (Z = 38) alongside ~0.05 solar masses of r-process ejecta.',
          finding: 'Decisive! An ordinary iron-nickel fireball stays blue-white for weeks; only neutron-rich r-process heavy elements produce this red lanthanide opacity and strontium signature.',
          discriminates: true,
          supportsHypothesisId: 'r-process-kilonova',
          refutesHypothesisId: 'iron-only-explosion',
        },
      ],
      decisiveRecordId: 'vlt-xshooter-kilonova',
    },
    explainTitle: 'Neutron-Star Collisions Forge the Bottom of the Periodic Table',
    explainPrompt:
      'To build nuclei heavier than iron, atoms must capture neutrons faster than radioactive decay breaks them apart (the r-process). When two city-sized neutron stars spiral together and collide, they fling out neutron-rich debris that assembles hundreds of Earth-masses of heavy elements—including gold, platinum, and uranium—in seconds.',
    formulaEquation: 'Fe-seed + rapid neutron capture (n_n > 10²⁰ cm⁻³)  →  Sr, Lanthanides, Pt, Au, U',
    formulaCaption: 'GW170817 alone forged an estimated several Earth-masses of gold and platinum-group metals in a single cosmic collision.',
    workedExample: {
      title: 'Worked Example: Why Lanthanide Opacity Turns a Kilonova Red',
      problem: 'Lanthanide atoms (elements 57–71) have open f-electron shells giving ~100× higher photon opacity than iron. How does that change what telescopes observe?',
      steps: [
        {
          expression: 'High opacity κ ≈ 10 cm²/g blocks short-wavelength blue/UV light',
          explanation: 'Photons scatter millions of times before escaping, shifting the emergent glow into near-infrared wavelengths.',
        },
        {
          expression: 'Observed transition: Blue (day 1) → Deep Red/IR (days 3–10) + Sr II absorption',
          explanation: 'This exact color shift matched theoretical kilonova predictions published years before GW170817 happened!',
        },
      ],
      takeaway: 'Independent physical predictions confirmed by new instruments turn astrophysical inference into direct observation.',
    },
    professorNoteTitle: 'Multi-Messenger Constraints & Remaining Galactic Gold Debate',
    professorNoteFormula: 'Ejected Mass ≈ 0.04–0.06 Suns  |  Speed ≈ 0.1–0.3 c  |  Gamma/Gravity Delay = +1.74 s over 130 million light-years',
    professorNoteBody:
      'GW170817 simultaneously proved that gravitational waves travel at light speed c to 1 part in 10¹⁵ and confirmed neutron-star mergers as prolific rapid neutron-capture (r-process) factories. Yet chemical-evolution models of ultra-metal-poor halo stars still debate whether neutron-star mergers occur fast enough in the earliest galaxy—or whether rare magnetorotational ("collapsar") supernovae also supply a major fraction of cosmic gold.',
    professorNoteValidity:
      'Epistemic precision: GW170817 directly identified strontium (Sr II) spectroscopically and lanthanides via opacity; gold (Au) itself is inferred from the validated r-process yield curve rather than an isolated single gold line.',
    quizTitle: 'Transfer Check: Proportional Scientific Honesty',
    quizPrompt: 'A popular headline claims "GW170817 proved 100% of all gold in the universe comes exclusively from neutron-star mergers."',
    quizQuestion: 'What is the more accurate, evidence-backed scientific statement?',
    quizOptions: [
      {
        id: 'a',
        label: 'GW170817 directly confirmed neutron-star mergers are major rapid neutron-capture (r-process) factories, while the exact share versus rare collapsar supernovae remains actively investigated',
        isCorrect: true,
        feedback:
          'Nuanced and accurate! Good historical science distinguishes what an observation solidly proves (mergers forge huge r-process yields) from quantitative fractions still being refined.',
      },
      {
        id: 'b',
        label: 'GW170817 showed that gold is actually forged inside our own Sun’s core every day',
        isCorrect: false,
        feedback:
          'Our Sun lacks both the temperature and extreme free-neutron flux required for r-process synthesis; all gold on Earth predates the Solar System.',
      },
      {
        id: 'c',
        label: 'No heavy elements were detected at all—only hydrogen gas',
        isCorrect: false,
        feedback:
          'Very Large Telescope spectra directly detected freshly synthesized strontium and strong lanthanide infrared opacity matching r-process predictions.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Gravitational-Wave + Optical/Infrared Spectroscopy',
      whatItEstablishes:
        'Binary neutron-star mergers synthesize substantial quantities of heavy rapid neutron-capture (r-process) elements—including strontium, lanthanides, and gold-group nuclei.',
      datingMethod: 'Observed directly on August 17, 2017 (light traveled ~130 million years from galaxy NGC 4993).',
      whatRemainsUncertain:
        'Exact fraction of Milky Way gold produced by neutron-star mergers versus rare jet-driven supernovae (collapsars) in the early galaxy.',
      competingInterpretations: [
        {
          claim: 'Binary neutron-star mergers are the dominant r-process source',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Directly verified by GW170817 ejecta mass (~0.05 solar masses) and merger rate estimates.',
        },
        {
          claim: 'Rare jet-driven supernovae (collapsars) contribute a significant early-universe share',
          supportLevel: 'Active debate',
          evidenceSummary: 'Helps explain heavy-element enrichment seen in very ancient halo stars formed before many binary neutron stars had time to spiral together.',
        },
      ],
      sources: [
        {
          citation: 'Abbott, B. P. et al. (2017), Multi-messenger Observations of a Binary Neutron Star Merger',
          institutionOrJournal: 'The Astrophysical Journal Letters 848(2), L12',
          url: 'https://doi.org/10.3847/2041-8213/aa91c9',
        },
        {
          citation: 'Watson, D. et al. (2019), Identification of strontium in the merger of two neutron stars',
          institutionOrJournal: 'Nature 574, 497–500',
          url: 'https://doi.org/10.1038/s41586-019-1676-3',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Heavy Transition Metals & Alloys',
        bridgeTitle: 'Why Gold Resists Rusting',
        explanation: 'Connect nuclear origin to gold’s relativistic electron structure and chemical nobility in Chemistry.',
        targetLessonId: 'chem-c-2-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-2-5',
    unitId: 'bh-u2',
    courseCode: 'BH2.6',
    badgeLabel: 'Notice From Home',
    title: 'A Stainless-Steel Spoon & a Gold Ring',
    subtitle: 'Look in your kitchen drawer: two everyday metals sitting side by side were born in completely different cosmic catastrophes.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 2 · Everyday Noticing',
    centralQuestion: 'How do two ordinary metal objects in your home point to different dying-star environments before Earth existed?',
    interactionSummary: 'Inspect three clues on a stainless-steel spoon and gold ring to connect alloy chemistry, supernova iron, and rapid neutron-capture (r-process) gold.',
    observableOutcome: 'Explain the distinct cosmic and human-metallurgical histories combined inside everyday kitchen metals.',
    prerequisiteIds: ['bh-c-2-4'],
    prerequisites: ['BH2.5 Catching Gold Being Forged (GW170817)'],
    learningObjectives: [
      'Identify iron, chromium, and nickel in stainless steel as supernova-forged iron-peak elements.',
      'Contrast iron-peak supernovae with neutron-star-merger rapid neutron-capture (r-process) gold.',
      'Recognize both deep-time atomic origins and 20th-century human metallurgy in one everyday object.',
    ],
    investigateTitle: 'Inspect Two Cosmic Histories in One Drawer',
    investigatePrompt:
      'Click markers 1–3 on the specimen diagram below to compare the atomic and metallurgical stories behind stainless steel and gold jewelry.',
    investigateCallout:
      'Every metal utensil carries TWO nested histories: where its atoms were forged (>4.6 billion years ago) and how humans mined, smelted, and alloyed them (last ~150 years).',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'steel-spoon-gold-ring',
      objectTitle: 'Stainless-Steel Spoon & Gold Ring',
      dataKind: 'reconstruction',
      specimenCaption: 'Click points 1–3 to compare iron-peak supernova metallurgy with heavy rapid neutron-capture (r-process) gold.',
      atHomePrompt:
        'Pick up a stainless-steel spoon next time you set the table and look for the stamp "18/8" or "18/10" on the back of the handle: that means 18% chromium and 8–10% nickel mixed into ~72% iron—all iron-peak elements forged in ancient supernovae and engineered into rust-resistant steel only in the early 1900s!',
      clues: [
        {
          id: 'spoon-iron',
          label: 'Iron Body (Fe, Z = 26)',
          xPct: 28,
          yPct: 50,
          timescale: '>4.6 billion yr stellar · ~1913 CE alloy',
          detail: 'Iron makes up ~72% of stainless steel and ~32% of planet Earth by mass—synthesized primarily in Type Ia and core-collapse supernovae.',
          evidenceToLookFor: 'Test with a fridge magnet: some stainless grades (430) stick strongly while 18/8 (304) barely sticks due to its nickel-stabilized crystal structure.',
        },
        {
          id: 'spoon-chromium',
          label: 'Chromium & Nickel Shield (18/10 Stamp)',
          xPct: 52,
          yPct: 50,
          timescale: 'Supernova iron-peak + 20th-c. metallurgy',
          detail: 'Adding ≥10.5% chromium forms a 2-nanometer invisible Cr₂O₃ oxide skin that stops Earth’s biologically produced oxygen from rusting the iron beneath.',
          evidenceToLookFor: 'Look on the underside of flatware handles for "18/10" or "18/8" alloy markings.',
        },
        {
          id: 'gold-ring',
          label: 'Gold Band (Au, Z = 79)',
          xPct: 80,
          yPct: 50,
          timescale: '>4.6 billion yr neutron-star collision',
          detail: 'Gold is ~100 million times rarer in Earth’s crust than iron because building Z = 79 required catastrophic neutron-rich collisions like GW170817, then hydrothermal veins to concentrate it near Earth’s surface.',
          evidenceToLookFor: 'Gold’s warm yellow gleam never tarnishes in air—and its rarity reflects how rarely the cosmos builds rapid neutron-capture (r-process) nuclei.',
        },
      ],
    },
    explainTitle: 'Cosmic Rarity Explains Everyday Value',
    explainPrompt:
      'Why is iron cheap enough for spoons and bridges while gold is measured in grams? Ultimately because of nuclear physics: fusing light nuclei naturally piles up at the iron-nickel binding peak, whereas jumping past iron to gold requires rare neutron-rich catastrophes.',
    formulaEquation: 'Crustal Abundance Ratio: Iron (~50,000 ppm) / Gold (~0.004 ppm) ≈ 1.25 × 10⁷',
    formulaCaption: 'Measured in {{term:ppm-ppb|parts per million (ppm)}}, iron is over ten million times more abundant in Earth’s crust than gold—a direct echo of stellar nucleosynthesis yields plus planetary core segregation.',
    workedExample: {
      title: 'Worked Example: Why Earth’s Surface Has Even Less Gold Than the Whole Planet',
      problem: 'Gold is "siderophile" (iron-loving), so when young molten Earth formed its iron core ~4.5 billion years ago, >99% of Earth’s gold sank 2,900 km down into the core. Why is ANY gold left in surface mines?',
      steps: [
        {
          expression: 'Core segregation (~4.5 billion years ago) stripped gold from the early silicate mantle',
          explanation: 'Liquid iron droplets scavenged gold and platinum as they sank to Earth’s center.',
        },
        {
          expression: 'Late Veneer meteorite bombardment (~4.4–3.8 billion years ago) re-dusted Earth’s crust',
          explanation: 'Chondritic impacts after core closure delivered a tiny mantle veneer of gold and platinum—verified by tungsten-182 isotope anomalies!',
        },
      ],
      takeaway: 'Every gold ring links neutron-star mergers, planetary core formation, late asteroid impacts, and human mining.',
    },
    professorNoteTitle: 'Why Any Gold Is Left Near Earth’s Surface',
    professorNoteFormula: 'Early Core Sinking (~4.5 billion yr ago)  +  Late Meteorite Dusting (~4.4–3.8 billion yr ago)  →  Surface Gold Mines',
    professorNoteBody:
      'Because gold dissolves easily in liquid iron, almost all of young Earth’s gold sank into our planet’s iron core 4.5 billion years ago! Geologists proved how accessible gold returned by measuring tiny tungsten-182 isotope clues in 3.8-billion-year-old Greenland rocks: after Earth’s core finished sealing, a late shower of meteorites ("the Late Veneer") re-dusted the outer planet with fresh gold and platinum.',
    professorNoteValidity:
      'Geology bonus: Even after meteorites dusted the mantle, plate tectonics and superheated underground water had to concentrate trace gold 1,000-fold into quartz veins before humans could mine it.',
    quizTitle: 'Field Check: Cosmic Origins in Everyday Metals',
    quizPrompt: 'Compare an iron frying pan and a gold earring.',
    quizQuestion: 'Why is iron vastly more abundant in our Solar System than gold?',
    quizOptions: [
      {
        id: 'a',
        label: 'Stellar fusion naturally builds abundant iron-peak nuclei in common supernovae, whereas gold requires rare rapid-neutron-capture events like neutron-star mergers',
        isCorrect: true,
        feedback:
          'Exactly right! Cosmic element abundances directly mirror nuclear stability and how frequently different stellar explosions occur.',
      },
      {
        id: 'b',
        label: 'Gold evaporates into outer space whenever a planet has liquid oceans',
        isCorrect: false,
        feedback:
          'Gold is one of the densest, least volatile metals (boiling point ~2,970 °C)—it sinks inward rather than evaporating away.',
      },
      {
        id: 'c',
        label: 'Humans invented iron atoms in the 1800s while gold is naturally occurring',
        isCorrect: false,
        feedback:
          'Humans alloy steel from mined iron ore, but every iron atom itself was forged in stars long before Earth formed.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Meteorite Mass Spectrometry & Tungsten-182 Geochemistry',
      whatItEstablishes:
        'Solar System iron-to-gold ratios match supernova vs. rapid neutron-capture (r-process) yields, and tungsten-182 isotope signatures in 3.8-billion-year-old rocks support late meteorite replenishment of accessible crustal gold.',
      datingMethod: 'Radioactive hafnium-182 to tungsten-182 isotope clocks on 3.8-billion-year-old Isua rocks in Greenland.',
      whatRemainsUncertain:
        'Whether Late Veneer impacts came mainly from a few large Moon-sized bodies or many smaller chondritic planetesimals remains modeled.',
      sources: [
        {
          citation: 'Willbold, M., Elliott, T. & Moorbath, S. (2011), The tungsten isotopic composition of the Earth’s mantle before the terminal bombardment',
          institutionOrJournal: 'Nature 477, 195–198',
          url: 'https://doi.org/10.1038/nature10399',
        },
        {
          citation: 'Lodders, K. (2003), Solar System Abundances and Condensation Temperatures of the Elements',
          institutionOrJournal: 'The Astrophysical Journal 591(2), 1220–1247',
          url: 'https://doi.org/10.1086/375492',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Dating Earth & Reading Stone',
        bridgeTitle: 'Next Unit: How Rocks Clock a 4.54-Billion-Year Planet',
        explanation: 'Move from stellar elements to meteorites, ancient zircons, and the fossil city-step investigation.',
        targetLessonId: 'bh-c-3-1',
      },
    ],
  }),
];
