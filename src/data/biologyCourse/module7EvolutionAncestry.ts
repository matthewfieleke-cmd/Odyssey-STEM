import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

export const EXP_BIO_ICE_AGE_COURSE_LESSON: Lesson = buildBiologyLesson({
  id: 'exp-bio-ice-age-creature',
  unitId: 'bio-u7',
  track: 'explorer',
  courseCode: 'B7.1',
  badgeLabel: 'Explorer Lab',
  title: 'Natural Selection in an Ice Age',
  subtitle: 'Adjust inherited fur, body size, and snow camouflage to see how cold and predators filter a population over 5 generations',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'NGSS MS-LS4-4 · HS-LS4-2 · Natural Selection & Adaptation',
  centralQuestion:
    'Arctic foxes wear snow-white winter coats while desert foxes stay small with giant heat-dumping ears—if neither animal chose its outfit, how did populations match their habitats?',
  interactionSummary:
    'Tune inherited fur thickness, body size, and snow camouflage in the Ice Age herd simulator to keep at least 70 individuals thriving by Generation 5.',
  observableOutcome:
    'Explain how environmental pressures filter heritable traits across generations without individuals choosing to rewrite their own DNA.',
  prerequisiteIds: ['bio-c-1-3', 'bio-c-4-3'],
  prerequisites: ['Surface-area-to-volume scaling (B1.3) and inherited trait variation (B4.4)'],
  learningObjectives: [
    'Explain how cold temperatures and visual predators filter inherited traits across generations',
    'Connect fur insulation, Bergmann’s body-size rule (A/V scaling), and snow camouflage to survival rates',
    'Refute the myth that individual animals evolve on purpose by wishing for thicker fur',
  ],
  investigateTitle: 'Guide a Herd Through Five Freezing Generations',
  investigatePrompt:
    'Temperatures plunge from 8 °C to −25 °C while snow blankets 98% of the tundra! Adjust inherited {{term:trait|traits}}—Fur, Body Size, and Snow {{term:camouflage|camouflage}}—so {{term:natural-selection|natural selection}} leaves at least 70 survivors by Generation 5.',
  investigateCallout:
    'Individuals never rewrite their DNA mid-life; helpful {{term:adaptation|adaptations}} spread because better-insulated, better-hidden parents survive more often and leave more offspring!',
  investigateWidget: {
    type: 'creature-evo',
    initialFur: 2,
    initialSize: 2,
    initialCamo: 1,
    promptHint: 'Goal: Keep the Gen 5 herd above the Safe Survival Line (70 creatures)!',
  },
  explainTitle: 'Environment Writes the Rules of Survival',
  explainPrompt:
    'Thick fur slows heat loss, compact larger bodies shrink the {{term:surface-area-to-volume|surface-area-to-volume ratio}}, and white coats hide prey on snow. None of these traits is "best forever"—each wins only when the habitat rewards it.',
  formulaEquation: 'Standing Variation + Environmental Filter + Heritability = Adaptation',
  formulaCaption:
    'Over generations, {{term:natural-selection|natural selection}} shifts population averages toward whichever inherited {{term:adaptation|adaptations}} survive and reproduce best in the current habitat.',
  workedExample: {
    title: 'Bergmann’s Rule: Why Larger Ice-Age Mammals Retain Heat Better',
    problem:
      'Model a mammal’s core as a cube of side L. Compare skin-area-to-volume ratio (A/V = 6/L) when linear body size doubles from L = 1 unit to L = 2 units.',
    steps: [
      {
        expression: 'Small body (L = 1): A = 6, V = 1  ⇒  A/V = 6.0',
        explanation: 'High skin area per unit volume dumps heat rapidly—great in a hot desert, costly in −25 °C snow.',
      },
      {
        expression: 'Doubled body (L = 2): A = 24, V = 8  ⇒  A/V = 3.0 (cut in half!)',
        explanation: 'Heat-making volume jumps 8× while heat-losing skin rises only 4×, explaining bulky polar bears and woolly mammoths.',
      },
    ],
    takeaway: 'Simple geometry (A/V = 6/L) links Unit 1 cell scaling directly to Unit 7 Ice Age evolution!',
  },
  professorNoteTitle: 'Genetic Adaptation vs. Seasonal Coat Plasticity',
  professorNoteFormula: 'Population Allele Shift (Generations)  vs.  Hormonal Molt (Within One Year)',
  professorNoteBody:
    'Real Arctic foxes and snowshoe hares combine both evolutionary adaptation AND developmental plasticity! Across thousands of generations, natural selection favored alleles that trigger a seasonal hormone switch when autumn daylight shortens—replacing brown summer fur with hollow white winter fur inside one animal’s lifetime. Today, conservation geneticists track whether molting switches can evolve fast enough as snow seasons shorten.',
  professorNoteValidity:
    'Natural selection only filters traits that already exist in the gene pool; if snow melts too abruptly and zero brown-coat alleles remain, small populations risk extinction.',
  practiceTitle: 'Calculate Surface-to-Volume Heat Retention (Bergmann’s Rule)',
  practicePrompt:
    'For a cube-modeled mammal of linear body scale L, heat-losing skin area divided by heat-generating volume equals A/V = 6 / L. If an Ice Age lineage evolves from L = 1 unit to L = 3 units (3× larger linear dimensions), what does its A/V ratio drop to?',
  mathInput: {
    prompt: 'Enter the new surface-to-volume ratio A/V at L = 3:',
    correctAnswer: '2',
    tolerance: 0.05,
    unit: '1/unit',
    hint: 'Substitute L = 3 into A/V = 6 / L (or compute A = 6 × 3² = 54 and V = 3³ = 27, then divide 54 ÷ 27).',
    explanation:
      'At L = 3, surface area A = 6 × 9 = 54 and volume V = 27, so A/V = 54 ÷ 27 = 2 (a 3× lower heat-loss surface per unit of warm body mass than L = 1!).',
    misconceptions: [
      {
        value: '18',
        feedback: 'Divide 6 by L = 3 rather than multiplying 6 × 3: bigger bodies have LOWER surface area per unit volume!',
      },
      {
        value: '3',
        feedback: 'A/V = 3 was for L = 2 (6 ÷ 2 = 3). Plug in L = 3: 6 ÷ 3 = 2!',
      },
    ],
  },
  quizTitle: 'Predict What Happens After a Sudden Global Thaw',
  quizPrompt:
    'Your snow-white, thick-furred herd thrived through the Ice Age! Ten thousand years later, glaciers melt away into a warm 26 °C dark-brown pine forest.',
  quizQuestion: 'Which individuals in the herd now hold the survival advantage?',
  quizOptions: [
    {
      id: 'darker-thinner',
      label: 'Individuals born with darker, thinner coats now blend against dark forest soil and avoid overheating at 26 °C',
      isCorrect: true,
      feedback:
        'Correct. Fitness always depends on the match between trait and current environment—when snow turns to dark warm woods, selection flips direction!',
    },
    {
      id: 'white-forever',
      label: 'Still the giant snow-white ones because white fur is universally superior in every climate',
      isCorrect: false,
      feedback:
        'Bright white fur stands out like a beacon against dark brown forest mud and traps dangerous excess heat at 26 °C.',
    },
    {
      id: 'willpower',
      label: 'Adult white animals consciously rewrite their sperm and egg DNA overnight to make brown babies',
      isCorrect: false,
      feedback:
        'Animals cannot edit their own germline DNA by willpower; population shifts come from differential survival of existing variants.',
    },
    {
      id: 'no-selection',
      label: 'Predators and temperature stop affecting survival once glaciers melt',
      isCorrect: false,
      feedback:
        'Forest predators and summer heat still act as strong selective filters favoring dark camouflage and heat dissipation.',
    },
  ],
  howWeKnow: {
    dataKind: 'simulated-model',
    dataLabel: 'Mammalian Coat Polymorphism Studies (Mills et al., 2018)',
    whatItEstablishes:
      'Field tracking and genome sequencing of snowshoe hares, Arctic foxes, and deer mice (`Agouti` and `Mc1r` genes) confirm rapid predation-driven selection on coat color and insulation.',
    whatRemainsUncertain:
      'Whether wild winter-white populations harbor enough standing genetic variation in molt timing to keep pace with rapid modern snow loss is actively monitored.',
    analogyLimit:
      'Unlike instant button clicks in a simulator, real natural selection cannot summon helpful mutations on demand—it filters only existing heritable variation.',
    sources: [
      {
        citation: 'Mills, L. S. et al. (2018). Winter color polymorphisms identify global hot spots for evolutionary rescue from climate change.',
        institutionOrJournal: 'Science (AAAS)',
        url: 'https://www.science.org/doi/10.1126/science.aan8097',
      },
    ],
  },
  connections: [
    {
      targetSubjectId: 'biology',
      targetConcept: 'DNA Mutations & Proteins',
      bridgeTitle: 'Where New Coat Variants Come From',
      explanation:
        'Single-letter edits in pigment genes (like Mc1r) build the raw coat-color variation that Ice Age predators filter.',
      targetLessonId: 'bio-code-of-life',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Quantitative Finch Evolution',
      bridgeTitle: 'Measure Heritability & Drift Next',
      explanation:
        'Next in Unit 7, step from visual Ice Age traits to homologous skeletons and Peter & Rosemary Grant’s finch equation R = h²S.',
      targetLessonId: 'bio-c-7-2',
    },
  ],
});

export const MODULE_7_EVOLUTION_ANCESTRY: Lesson[] = [
  EXP_BIO_ICE_AGE_COURSE_LESSON,

  buildBiologyLesson({
    id: 'bio-c-7-1',
    unitId: 'bio-u7',
    courseCode: 'B7.2',
    title: 'Why Hands, Bat Wings & Whale Flippers Share Bones',
    subtitle: 'Homologous bone geometry as an unmistakable anatomical signature of shared ancestry',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS4-1 · Common Ancestry & Homology',
    centralQuestion:
      'Why do a human grasping hand, a bat’s thin flying wing, and a whale’s smooth swimming paddle all hide the exact same one-bone, two-bone, wrist, five-digit skeleton inside?',
    interactionSummary:
      'Inspect color-coded forelimb bones across human, bat, whale, and robin skeletons to separate shared ancestry (homology) from convergent function (analogy).',
    observableOutcome:
      'Explain why matching underlying bone series across wildly different mechanical jobs testify to descent with modification from a shared four-limbed ancestor.',
    prerequisiteIds: ['bio-c-5-1', 'exp-bio-ice-age-creature'],
    prerequisites: ['Limb morphogens (B5.1) and natural selection basics (B7.1)'],
    learningObjectives: [
      'Trace the shared humerus → radius/ulna → carpals → five-digit pattern across tetrapod forelimbs',
      'Distinguish homologous structures (shared origin, varied jobs) from analogous structures (separate origins, similar job)',
      'Connect shared bone order to conserved embryonic limb-bud toolkit genes from Unit 5',
    ],
    investigateTitle: 'Compare Four Vertebrate Forelimbs Bone by Bone',
    investigatePrompt:
      'Tap each skeleton below. An engineer designing a solid whale paddle from scratch would never pack five separate finger bones inside blubber—yet {{term:evolution-homology|homologous}} mammalian bones sit right there!',
    investigateCallout:
      'Whale flippers never wiggle separate fingers underwater, yet X-rays reveal all five finger series neatly preserved inside—evolutionary history written in bone.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'homologous-limbs-svg',
      specimenTitle: 'Pentadactyl Forelimb Homology Across Tetrapods',
      dataKind: 'direct-measurement',
      scaleLabel: 'Comparative Osteology · Human, Bat, Whale & Bird Forelimbs',
      caption:
        'Color-coded matching bones (humerus, radius/ulna, carpals, digits) inherited from a Devonian four-limbed ancestor (~375 million years ago).',
      hotspots: [
        {
          id: 'human',
          label: 'Human Arm & Hand',
          xPct: 16,
          yPct: 50,
          scaleNote: '1 humerus · 2 forearm · 5 digits',
          observation: 'Flexible wrist carpals and five separate digits retain the generalized grasping layout.',
          biologicalRole: 'Baseline reference showing the ancestral 1–2–wrist–5 bone sequence.',
        },
        {
          id: 'bat',
          label: 'Bat Wing',
          xPct: 40,
          yPct: 50,
          scaleNote: 'Elongated fingers frame flight skin',
          observation:
            'Same humerus, radius/ulna, and 5 digits—with digits 2–5 stretched ultra-long to support a thin wing membrane.',
          biologicalRole: 'Powered flight built by rescaling mammalian fingers rather than inventing new bones.',
        },
        {
          id: 'whale',
          label: 'Whale Flipper',
          xPct: 65,
          yPct: 50,
          scaleNote: 'Short arm + 5 encased digits',
          observation:
            'Short flattened arm bones connect to five bony fingers sealed smoothly inside a hydrodynamic paddle.',
          biologicalRole: 'Testifies that whales descended from four-legged land mammals.',
        },
        {
          id: 'robin',
          label: 'American Robin Wing',
          xPct: 86,
          yPct: 50,
          scaleNote: 'Fused outer digits anchor feathers',
          observation:
            'Starts with 1 humerus + 2 forearm bones, while outer wrist and digit bones fuse into a stiff feather-carrying strut.',
          biologicalRole: 'Shows birds and bats inherited the same arm, then independently evolved flight surfaces!',
        },
      ],
      analogyLimit:
        'Bat wings and bird wings are homologous AS FORELIMBS (shared tetrapod arm) yet analogous AS WINGS (mammals and dinosaurs evolved flight independently).',
    },
    explainTitle: 'Descent With Modification Leaves Fingerprints',
    explainPrompt:
      'Natural selection never wipes an embryo clean to start from zero—it modifies the bone growth rates and timing of ancestors’ embryos generation by generation.',
    formulaEquation: 'Homology = Shared Ancestor (Same Blueprint)  ≠  Analogy = Convergent Job (Separate Origins)',
    formulaCaption:
      'Fossils (Tiktaalik, Pakicetus), embryonic limb buds, and whole-genome DNA trees independently reconstruct the exact same branching family tree.',
    workedExample: {
      title: 'Homology vs. Analogy in Flying and Swimming',
      problem:
        'Classify (1) bat wing vs. whale flipper, and (2) bat wing vs. dragonfly insect wing.',
      steps: [
        {
          expression: 'Bat wing vs. Whale flipper → HOMOLOGOUS',
          explanation: 'Different jobs (flight vs. swimming), same inherited mammalian 1–2–wrist–5 bone architecture.',
        },
        {
          expression: 'Bat wing vs. Dragonfly wing → ANALOGOUS',
          explanation: 'Same job (flight), completely separate origins (bony vertebrate limb vs. chitin exoskeleton fold).',
        },
      ],
      takeaway: 'Deep structural matches across DIFFERENT lifestyles are the clearest anatomical proof of common ancestry.',
    },
    professorNoteTitle: 'Independent Confirmation From Genomes & Pseudogenes',
    professorNoteFormula: 'Comparative Anatomy + Transitional Fossils + DNA Phylogenies → Identical Tree',
    professorNoteBody:
      'Darwin inferred shared ancestry from bones and embryos a century before DNA sequencing existed. Today, comparing thousands of genes across humans, bats, whales, and birds reproduces that exact anatomical tree—and even uncovers broken air-smelling olfactory receptor pseudogenes and embryonic hind-limb bud remnants inside baleen whales whose ancestors walked on land ~50 million years ago.',
    professorNoteValidity:
      'Isolated genes can occasionally converge (like `Prestin` echolocation proteins in bats and dolphins), so modern phylogenomics compares thousands of loci across whole genomes.',
    practiceTitle: 'Count the Ancestral Pentadactyl Digit Number',
    practicePrompt:
      'The classical vertebrate limb blueprint ("pentadactyl" limb, from Greek penta-) connects 1 upper-arm bone (humerus) and 2 forearm bones (radius & ulna) through wrist bones to how many ancestral digits (fingers/toes) visible inside human hands, bat wings, and whale flippers?',
    mathInput: {
      prompt: 'Enter the ancestral number of digits per pentadactyl limb:',
      correctAnswer: '5',
      tolerance: 0.01,
      unit: 'digits',
      hint: 'Count the digits on a human hand or inside the X-ray of a bat wing / five-fingered whale flipper ("penta-" = ?).',
      explanation:
        'Modern tetrapods inherited a 5-digit (pentadactyl) limb layout (~360 million years ago)—reshaped into 5 grasping human fingers, 5 bat wing digits, and 5 encased whale flipper digits!',
      misconceptions: [
        {
          value: '1',
          feedback: '1 is the upper-arm bone count (humerus); count the distal digits ("penta-" = 5).',
        },
        {
          value: '2',
          feedback: '2 is the forearm bone count (radius + ulna); count the ancestral finger digits (5).',
        },
      ],
    },
    quizTitle: 'Separate Homology From Convergent Analogy in Ocean Swimmers',
    quizPrompt:
      'A dolphin (mammal) and a shark (cartilaginous fish) both have torpedo-shaped bodies, while a dolphin flipper and a human arm share humerus–radius–ulna–wrist–five-finger bones.',
    quizQuestion: 'Which statement accurately distinguishes homology from analogy here?',
    quizOptions: [
      {
        id: 'hom-vs-ana',
        label: 'Dolphin flipper and human arm bones are homologous (shared mammal ancestor); dolphin and shark torpedo bodies are analogous (convergent physics of fast swimming)',
        isCorrect: true,
        feedback:
          'Correct. Water drag independently favored streamlined bodies in fish and marine mammals, while internal finger bones reveal the dolphin’s land-mammal heritage.',
      },
      {
        id: 'shark-relative',
        label: 'Dolphins and sharks are closer relatives than dolphins and humans because both swim in oceans',
        isCorrect: false,
        feedback:
          'Habitat similarity produces convergent body shapes; lungs, warm blood, milk, finger bones, and DNA all place dolphins inside mammals.',
      },
      {
        id: 'independent-wrist',
        label: 'Swimming and typing independently require identical five-fingered wrist skeletons from scratch',
        isCorrect: false,
        feedback:
          'Stiff swimming paddles do not need five separate finger series—their presence inside whale and dolphin flippers reflects inherited history.',
      },
      {
        id: 'shark-fingers',
        label: 'Shark fins contain the exact same five mammalian finger bones as humans',
        isCorrect: false,
        feedback:
          'Sharks are cartilaginous fishes supported by radial fin cartilage rather than tetrapod finger bones.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Comparative Osteology, Tiktaalik/Pakicetus Fossils & Genome Phylogenies',
      whatItEstablishes:
        'Museum skeletons, Devonian-to-Eocene transitional fossils, and genome-wide sequence alignments independently establish tetrapod common ancestry.',
      whatRemainsUncertain:
        'Exact enhancer mutations that stretched embryonic bat fingers into wings over ~50 million years continue to be mapped.',
      analogyLimit:
        'Living species never evolved "from" other living cousins (humans did not evolve from bats or whales)—modern cousins branch from extinct shared ancestors.',
      sources: [
        {
          citation: 'Shubin, N. H., Daeschler, E. B., & Jenkins, F. A. (2006). The pectoral fin of Tiktaalik roseae and the origin of the tetrapod limb.',
          institutionOrJournal: 'Nature',
          url: 'https://www.nature.com/articles/nature04637',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Tree of Life & Deep Time',
        bridgeTitle: 'Place Tetrapods on Earth’s 4-Billion-Year Timeline',
        explanation:
          'See where the water-to-land tetrapod transition sits across deep cosmic and geological history.',
        targetLessonId: 'bh-c-4-4',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-7-2',
    unitId: 'bio-u7',
    courseCode: 'B7.3',
    title: 'Finch Beaks, Heritability & Genetic Drift',
    subtitle: 'Simulating Galápagos finches across 10 generations to test R = h²S and watch small-population genetic drift',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS4-2 · HS-LS4-3 · Quantitative Evolution',
    centralQuestion:
      'When a Galápagos drought wipes out soft small seeds and leaves only tough seeds, how fast do finch beaks shift deeper—and why do tiny flocks wobble randomly even without selection?',
    interactionSummary:
      'Adjust heritability (h²), selection strength, and population size (N) across 10 generations and compare with Peter and Rosemary Grant’s Daphne Major data.',
    observableOutcome:
      'Predict generational trait shifts with the Breeder’s Equation (R = h²S) and contrast directional selection against random genetic drift.',
    prerequisiteIds: ['bio-c-4-3', 'bio-c-7-1'],
    prerequisites: ['Polygenic heritability h² (B4.4) and natural selection (B7.1)'],
    learningObjectives: [
      'Demonstrate that strong selection produces ZERO generational evolution if heritability h² = 0',
      'Apply R = h² × S to predict next-generation beak shifts from drought survivor data',
      'Show how small population size (N = 20) amplifies random genetic drift compared to large flocks (N = 500)',
    ],
    investigateTitle: 'Simulate 10 Generations of Galápagos Finch Beaks',
    investigatePrompt:
      'Test three cases in the simulator: (1) set h² = 0 under strong selection; (2) set h² = 0.74 and step to Gen 10; (3) set selection = 0 and compare N = 20 vs. N = 500 to watch {{term:genetic-drift|genetic drift}} vs. {{term:natural-selection|natural selection}}!',
    investigateCallout:
      'An adult bird’s beak never grows deeper mid-drought—the population mean shifts because deeper-beaked survivors leave a higher share of next year’s chicks!',
    investigateWidget: {
      type: 'bio-evolution-lab',
      scenarioId: 'finch-beak',
      title: 'Medium Ground Finch (Geospiza fortis) Multi-Generation Lab',
      traitName: 'Beak Depth',
      traitUnit: 'mm',
      initialHeritability: 0.74,
      initialSelectionStrength: 0.55,
      initialPopulationSize: 200,
      fieldReferenceLabel: 'Daphne Major Field Benchmark (Grant & Grant, 1977–1978)',
      fieldReferenceSummary:
        'During the 1977 drought, ~85% of finches died; survivors averaged +0.54 mm deeper beaks (h² ≈ 0.74), and 1978 chicks hatched +0.40 mm deeper—matching R = h²S.',
    },
    explainTitle: 'The Breeder’s Equation (R = h²S) & Genetic Drift',
    explainPrompt:
      'Evolutionary response per generation (R) equals narrow-sense heritability (h²) multiplied by the selection differential (S = survivor mean − starting mean), plus random sampling wobble in small populations.',
    formulaEquation: 'R = h² · S   (Evolutionary Shift = Heritability × Selection Differential)',
    formulaCaption:
      'If either heritable variation (h² = 0) OR survival difference (S = 0) vanishes, directional selection R equals zero.',
    workedExample: {
      title: 'Predicting Daphne Major’s 1978 Finch Chicks',
      problem:
        'Pre-drought beaks averaged 9.42 mm; 1977 drought survivors averaged 9.96 mm (S = +0.54 mm). With measured heritability h² = 0.74, how much deeper did next year’s chicks hatch?',
      steps: [
        {
          expression: 'R = 0.74 × (+0.54 mm) = +0.40 mm shift',
          explanation: '74% of the parents’ survival advantage was passed on genetically.',
        },
        {
          expression: 'Predicted chick mean = 9.42 + 0.40 = 9.82 mm',
          explanation: 'Peter and Rosemary Grant’s caliper measurements of 1978 offspring matched ~9.8 mm!',
        },
      ],
      takeaway: 'Evolution makes crisp numerical predictions verified directly in wild populations.',
    },
    professorNoteTitle: 'Why Small Endangered Populations Lose Diversity by Drift',
    professorNoteFormula: 'Drift Fluctuation per Generation ∝ 1 / √N_e',
    professorNoteBody:
      'Flipping a coin 10 times easily yields 80% heads by pure luck, whereas flipping 1,000 times lands very close to 50%. Small biological populations (like 15 island-founder birds or bottlenecked cheetahs) work the same way: random luck in who nests or avoids a storm causes allele frequencies to wander erratically (genetic drift), sometimes fixing mildly harmful alleles and eroding genetic diversity.',
    professorNoteValidity:
      'When heavy El Niño rains returned small soft seeds in 1983, selection flipped negative (S < 0) and shallower beaks won—showing evolution tracks shifting environments dynamically.',
    practiceTitle: 'Predict Beak Shift Using the Breeder’s Equation',
    practicePrompt:
      'In a dry year on a Galápagos island, surviving ground finches have beaks averaging S = 0.60 mm deeper than the pre-drought flock. If parent-offspring beak heritability is h² = 0.75, by how many millimeters (R = h² × S) will the next generation’s average beak depth increase?',
    mathInput: {
      prompt: 'Enter the predicted evolutionary response R (in mm):',
      correctAnswer: '0.45',
      tolerance: 0.01,
      unit: 'mm',
      hint: 'Multiply heritability (h² = 0.75) by the selection differential (S = 0.60 mm).',
      explanation:
        'R = h² × S = 0.75 × 0.60 mm = 0.45 mm increase in mean beak depth in a single generation!',
      misconceptions: [
        {
          value: '0.6',
          feedback: '0.60 mm is S (would require h² = 1.00); multiply 0.60 mm by h² = 0.75!',
        },
        {
          value: '1.35',
          feedback: 'Multiply h² × S (0.75 × 0.60 = 0.45 mm) rather than adding 0.75 + 0.60.',
        },
      ],
    },
    quizTitle: 'Test What Happens When Heritability Is Zero',
    quizPrompt:
      'Pond birds vary widely in pink feather brightness solely because some find more carotenoid-rich shrimp to eat (heritability h² = 0.0). Predators eat all pale birds, leaving only bright pink birds to breed.',
    quizQuestion: 'If offspring grow up with normal average shrimp access, how will their feather brightness compare to the original flock?',
    quizOptions: [
      {
        id: 'unchanged',
        label: 'Unchanged (R = 0 × S = 0) because the diet-driven brightness difference had zero heritable genetic basis',
        isCorrect: true,
        feedback:
          'Correct. Selection on purely environmental differences leaves allele frequencies unchanged in the next generation.',
      },
      {
        id: 'bright-pink',
        label: 'Chicks hatch permanently neon pink even on a zero-shrimp diet',
        isCorrect: false,
        feedback:
          'Dietary pigments eaten by parents do not rewrite gamete DNA sequences.',
      },
      {
        id: 'duller',
        label: 'Chicks evolve dull feathers to hide from predators',
        isCorrect: false,
        feedback:
          'With h² = 0, differential survival produces zero genetic shift in either direction.',
      },
      {
        id: 'drift-huge',
        label: 'Large flocks of 10,000 birds will drift randomly faster than tiny flocks of 10 birds',
        isCorrect: false,
        feedback:
          'Random genetic drift is strongest in tiny populations (N = 10) and weak in large populations.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: '40-Year Daphne Major Finch Study & Whole-Genome Resequencing',
      whatItEstablishes:
        'The Grants’ 40-year banded-bird measurements and genome mapping of beak-shape genes (`ALX1`, `HMGA2`) directly document real-time natural selection in the wild.',
      whatRemainsUncertain:
        'How occasional hybridization between finch species injects fresh adaptive alleles continues to be tracked genomically.',
      analogyLimit:
        'Saying drought "designed" deeper beaks is shorthand—drought simply starved birds unable to crack hard seeds.',
      sources: [
        {
          citation: 'Grant, P. R. & Grant, B. R. (2002). Unpredictable Evolution in a 30-Year Study of Darwin’s Finches.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.1070315',
        },
        {
          citation: 'Lamichhaney, S. et al. (2016). A beak size locus in Darwin’s finches facilitated character displacement during a drought.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.aad8786',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Sampling Variance & Law of Large Numbers',
        bridgeTitle: 'Why Coin-Flip Math Governs Genetic Drift',
        explanation:
          'Small-population genetic drift follows the exact binomial sampling variance studied in probability and statistics.',
        targetLessonId: 'math-m8-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-7-3',
    unitId: 'bio-u7',
    courseCode: 'B7.4',
    title: 'Antibiotic Resistance Evolving in Real Time',
    subtitle: 'Why bacteria do NOT mutate on purpose to beat medicine—and how fast 20-minute doublings amplify rare mutants',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS4-4 · Microbial Evolution & Medicine',
    centralQuestion:
      'When an antibiotic wipes out 99.9% of an infection yet resistant bacteria surge back days later, did the drug TEACH the bacteria to resist—or filter rare mutants already hiding in the crowd?',
    interactionSummary:
      'Simulate bacterial drug tolerance (MIC) under strong vs. zero antibiotic selection and connect to Harvard’s real-time MEGA-plate.',
    observableOutcome:
      'Explain antibiotic resistance via random pre-existing mutations + strong drug selection + rapid exponential bacterial doubling.',
    prerequisiteIds: ['bio-c-1-1', 'bio-c-7-2'],
    prerequisites: ['Prokaryotic division (B1.1) and selection mechanics (B7.3)'],
    learningObjectives: [
      'Separate random pre-existing mutation (before drug exposure) from non-random selection (after drug exposure)',
      'Calculate bacterial doubling growth (N = N₀ · 2ⁿ) to see why one surviving mutant rebuilds a colony in hours',
      'Explain why multi-drug combination therapy blocks resistance far better than a single drug',
    ],
    investigateTitle: 'Simulate Bacterial Resistance Evolution Over 10 Generations',
    investigatePrompt:
      'In a billion-cell E. coli colony, random {{term:dna|DNA}} copying typos already create rare higher-tolerance cells BEFORE medicine touches the dish. Run strong {{term:natural-selection|natural selection}} below, then test setting selection to 0!',
    investigateCallout:
      'Antibiotics never invent resistance genes—they clear away susceptible competitors so rare pre-existing resistant cells inherit the entire nutrient supply!',
    investigateWidget: {
      type: 'bio-evolution-lab',
      scenarioId: 'bacteria-antibiotic',
      title: 'E. coli Antibiotic Tolerance (MIC) Evolution Workbench',
      traitName: 'Drug Tolerance (MIC)',
      traitUnit: 'µg/mL',
      initialHeritability: 0.90,
      initialSelectionStrength: 0.75,
      initialPopulationSize: 400,
      fieldReferenceLabel: 'Baym et al. (2016) Harvard MEGA-Plate Time-Lapse',
      fieldReferenceSummary:
        'Across a 1.2-meter trimethoprim agar gradient, E. coli evolved 1,000× higher antibiotic tolerance in just 11 days through stepwise selection of random mutants.',
    },
    explainTitle: 'Random Mutation First, Non-Random Selection Second',
    explainPrompt:
      'Luria & Delbrück (1943) and Joshua & Esther Lederberg’s velvet replica-plating (1952) proved resistant mutants exist BEFORE ever touching an antibiotic—and 20-minute doublings multiply one survivor explosively.',
    formulaEquation: 'N(n) = N₀ · 2ⁿ   (Exponential Doubling of Surviving Mutants)',
    formulaCaption:
      'Dividing every 20 minutes (3 doublings per hour), a single surviving resistant cell multiplies to 2³⁶ ≈ 68 billion cells in just 12 hours if nutrients hold out!',
    workedExample: {
      title: 'Why Two-Drug Combination Therapy Stops Resistance',
      problem:
        'If random resistance to Drug A occurs in 1 in 10⁸ cells (10⁻⁸) and independent resistance to Drug B also occurs at 10⁻⁸, what fraction of cells spontaneously resists BOTH drugs at once?',
      steps: [
        {
          expression: 'P(A and B) = 10⁻⁸ × 10⁻⁸ = 10⁻¹⁶ (1 in 100 quadrillion)',
          explanation: 'In an infection of 10⁹ bacteria, ~10 cells resist A alone, ~10 resist B alone, and ZERO resist both!',
        },
        {
          expression: 'Giving Drug A + Drug B together clears all cells cleanly',
          explanation: 'This exact probability rule underpins modern tuberculosis and HIV combination therapies.',
        },
      ],
      takeaway: 'Evolutionary math guides life-saving hospital medicine every day.',
    },
    professorNoteTitle: 'Horizontal Gene Transfer & Fitness Cost of Resistance',
    professorNoteFormula: 'Vertical Binary Fission  +  Horizontal Plasmid Conjugation',
    professorNoteBody:
      'Bacteria accelerate evolution even further by passing circular resistance plasmids sideways to neighbors through conjugation pili—even across different bacterial species! Fortunately, running extra drug-efflux pumps often costs ATP when no antibiotic is around; reducing unnecessary antibiotic prescriptions lets faster-dividing susceptible bacteria outcompete resistant strains.',
    professorNoteValidity:
      'Stopping an antibiotic course halfway kills the weakest bacteria while leaving moderately tolerant cells alive to multiply and accumulate stronger mutations.',
    practiceTitle: 'Calculate Exponential Growth of One Resistant Bacterium',
    practicePrompt:
      'Suppose an antibiotic kills every susceptible cell, leaving just N₀ = 1 resistant E. coli bacterium alive in warm broth. If it divides once every 20 minutes for 2 hours (6 doublings total), how many resistant bacteria are present after 2 hours?',
    mathInput: {
      prompt: 'Enter the number of resistant bacteria after 6 doublings:',
      correctAnswer: '64',
      tolerance: 0.1,
      unit: 'cells',
      hint: 'Double 1 six times: 2⁶ = 2 × 2 × 2 × 2 × 2 × 2.',
      explanation:
        '2 hours ÷ 20 min = 6 doublings, so N = 1 × 2⁶ = 64 resistant bacteria—and after 10 hours (30 doublings) it would top 1 billion!',
      misconceptions: [
        {
          value: '12',
          feedback: 'Binary fission doubles exponentially (2⁶ = 64) rather than multiplying 2 × 6 = 12!',
        },
        {
          value: '32',
          feedback: '32 is 5 doublings (2⁵); double one more time for the 6th division at 120 minutes (64)!',
        },
      ],
    },
    quizTitle: 'Correct a Common Superbug Misconception',
    quizPrompt:
      'Someone says: "Whenever someone takes penicillin, bacteria sense the danger and purposefully mutate their DNA to become immune."',
    quizQuestion: 'Which scientific explanation accurately corrects that statement?',
    quizOptions: [
      {
        id: 'filter-mutants',
        label: 'Mutations arise randomly before treatment; penicillin kills susceptible bacteria, leaving rare pre-existing resistant cells to multiply',
        isCorrect: true,
        feedback:
          'Correct. Replica-plating experiments proved resistant colonies already existed on master plates that had never touched penicillin.',
      },
      {
        id: 'human-immune',
        label: 'It is the human patient’s own cells—not the bacteria—that evolve antibiotic resistance',
        isCorrect: false,
        feedback:
          'Bacteria evolve resistance, which is why a resistant bacterial strain can spread to another person who never took the drug.',
      },
      {
        id: 'penicillin-genes',
        label: 'Penicillin molecules carry resistance DNA and inject it into bacteria',
        isCorrect: false,
        feedback:
          'Penicillin is a small molecule that blocks bacterial cell-wall cross-linking; it contains zero DNA.',
      },
      {
        id: 'no-dna-bac',
        label: 'Bacteria have no DNA so resistance is purely an acquired stain',
        isCorrect: false,
        feedback:
          'Bacteria carry chromosomal and plasmid DNA encoding resistance enzymes such as beta-lactamase.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Lederberg Replica Plating (1952) & Harvard MEGA-Plate Video (2016)',
      whatItEstablishes:
        'Velvet-stamp replica plating and giant antibiotic-gradient time-lapse plates directly film pre-existing mutations + step-by-step selection.',
      whatRemainsUncertain:
        'Optimal antibiotic cycling and phage-therapy pairings to reverse hospital multi-drug plasmids remain active clinical trials.',
      analogyLimit:
        'Saying bacteria "outsmart" drugs is just a figure of speech—blind replication errors plus massive population numbers do all the work.',
      sources: [
        {
          citation: 'Baym, M. et al. (2016). Spatiotemporal microbial evolution on antibiotic landscapes.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.aag0822',
        },
        {
          citation: 'Lederberg, J. & Lederberg, E. M. (1952). Replica plating and indirect selection of bacterial mutants.',
          institutionOrJournal: 'Journal of Bacteriology / PMC',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC169282/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Bacterial Peptidoglycan Walls',
        bridgeTitle: 'Why Penicillin Leaves Human Cells Unharmed',
        explanation:
          'Penicillin blocks bacterial cell-wall building from Lesson B1.1—a structure human animal cells never possess.',
        targetLessonId: 'bio-c-1-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-7-4',
    unitId: 'bio-u7',
    courseCode: 'B7.5',
    badgeLabel: 'Mystery Case',
    title: 'Blind Cavefish & Embryonic Eye Remnants',
    subtitle: 'Why eyeless cavefish still begin growing eyes as embryos—and how genetics separates selection from drift',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS4-2 · Vestigial Traits & Selection vs. Drift',
    centralQuestion:
      'Mexican cavefish swim in pitch-black caves with no adult eyes—yet every cavefish embryo STILL starts building an eye before skin covers it! Did eyes vanish by random drift or energy-saving selection?',
    interactionSummary:
      'Compare neutral drift vs. energy-saving selection hypotheses for cavefish eye loss and choose the genetic crossing test that distinguishes them.',
    observableOutcome:
      'Interpret embryonic vestigial eyes as proof of sighted ancestry and see how genetic sign tests separate directional selection from random drift.',
    prerequisiteIds: ['bio-c-5-1', 'bio-c-7-1', 'bio-c-7-2'],
    prerequisites: ['Embryonic morphogens (B5.1), homology (B7.2), drift vs. selection (B7.3)'],
    learningObjectives: [
      'Explain why blind cavefish embryos initiate eye cups (inherited developmental pathway from sighted surface fish)',
      'Compare neutral mutation drift against active selection for neural energy savings and extra taste buds',
      'Calculate metabolic energy saved by shutting down visual brain tissue in food-scarce caves',
    ],
    investigateTitle: 'Investigate the Eyeless Cavefish Mystery',
    investigatePrompt:
      'Blind cave Astyanax mexicanus and sighted surface-stream cousins belong to the SAME species and can interbreed! Both {{term:genetic-drift|genetic drift}} and energy-saving {{term:natural-selection|natural selection}} could explain adult eyelessness—pick one and select the decisive genetic test!',
    investigateCallout:
      'Surprise: inside the very same cavefish genome, directional selection actively shrank costly eyes (12/12 loci negative!) while random drift helped erase dark skin pigment!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'homologous-limbs-svg',
      specimenTitle: 'Vestigial Embryonic Eyes in Mexican Cavefish (Astyanax mexicanus)',
      dataKind: 'direct-measurement',
      scaleLabel: 'Sighted Surface Morph vs. Blind Cave Morph (Interbreeding)',
      caption:
        'Cavefish embryos still form early optic cups at 24 h before heightened Sonic hedgehog signaling halts lens survival and expands jaw taste buds.',
      hotspots: [
        {
          id: 'embryo-eye',
          label: 'Embryonic Eye Rudiment (24 h)',
          xPct: 38,
          yPct: 48,
          scaleNote: 'Starts forming, then regresses',
          observation:
            'Cavefish embryos switch on Pax6 and form an eye cup before lens apoptosis seals it beneath skin.',
          biologicalRole: 'Vestigial developmental proof of descent from sighted surface river fish.',
        },
        {
          id: 'taste-tradeoff',
          label: 'Expanded Taste Buds & Neural Savings',
          xPct: 68,
          yPct: 50,
          scaleNote: '~15% neural energy saved + 3× taste buds',
          observation:
            'Wider Sonic hedgehog signaling shrinks eyes while simultaneously packing 3–4× more food-finding taste buds onto the jaws!',
          biologicalRole: 'Turns eye shutdown into a calorie-saving, food-finding advantage in dark caves.',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A (active selection for energy/taste trade-offs) and Hypothesis B (pure neutral drift in darkness) fit blind adult cavefish. Pick one, then choose the decisive cross!',
      explanations: [
        {
          id: 'selection-tradeoff',
          label: 'Hypothesis A: Active selection — shutting down eyes saved ~15% brain calories and expanded taste buds',
          summary:
            'Predicts all independent eye-size gene loci (QTLs) in cavefish point uniformly in ONE direction (smaller eyes).',
          consistentWithInitialData: true,
        },
        {
          id: 'neutral-drift',
          label: 'Hypothesis B: Pure neutral drift — random eye mutations drifted freely once darkness removed visual benefit',
          summary:
            'Predicts mapped eye loci should show mixed + and − signs by chance rather than 12-for-12 one-way shrinkage.',
          consistentWithInitialData: true,
        },
        {
          id: 'lamarck',
          label: 'Hypothesis C: Non-genetic disuse — raising cavefish eggs in bright sunlight will restore full eyes immediately',
          summary: 'Contradicted by sunlit aquarium rearing: cavefish eggs still hatch and mature completely blind!',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'qtl-sign-test',
          label: 'Cross surface × cavefish to map 12 independent eye-size gene loci and test whether all 12 shift eyes the same way',
          whatItMeasures: 'Orr’s genetic sign test distinguishing directional selection from random drift.',
          observedOutcome:
            '12 out of 12 eye loci shrink eyes uniformly (p < 0.001, directional selection!), whereas pigment loci show mixed signs (drift)!',
          distinguishes: true,
          interpretation:
            'Protas et al. (2007) proved selection actively favored eye regression while drift shaped pigment loss.',
        },
        {
          id: 'darken-tank',
          label: 'Keep adult cavefish in a dark tank for a week',
          whatItMeasures: 'Swimming in darkness.',
          observedOutcome: 'Fish feed normally.',
          distinguishes: false,
          interpretation: 'Cannot separate historical drift from selection.',
        },
        {
          id: 'count-rays',
          label: 'Count tail fin rays on 20 fish',
          whatItMeasures: 'Tail anatomy.',
          observedOutcome: 'Matches surface fish.',
          distinguishes: false,
          interpretation: 'Leaves eye-loss mechanism untested.',
        },
      ],
      analogyLimit:
        'Vestigial embryonic structures are not "pointless mistakes"—early optic tissues help pattern the forebrain and skull before regressing.',
    },
    explainTitle: 'Every Organ Carries a Calorie Price Tag',
    explainPrompt:
      'Photoreceptors and optic brain lobes burn ATP nonstop even in pitch darkness! In food-poor caves where vision yields zero calories, mutations shutting down late eye growth save ~15% of neural energy.',
    formulaEquation: 'Daily Energy Saved = E_neural × Fraction_vision   (p_drift = (1/2)^(k−1) for k loci)',
    formulaCaption:
      'Respirometry + genetic crosses work together: physiology measures the 15% calorie savings, and genetics confirms directional selection.',
    workedExample: {
      title: 'Probability of 12 Independent Loci Shifting One Way by Pure Luck',
      problem:
        'Under pure random drift, each locus is equally likely (1/2) to nudge eye size slightly up or down. What is the chance 12 loci all align in the exact same shrinking direction?',
      steps: [
        {
          expression: 'P = (1/2)¹¹ = 1 / 2,048 ≈ 0.00049 (< 0.05%)',
          explanation: 'Like flipping 12 coins and getting all 12 tails—extremely unlikely by chance alone!',
        },
        {
          expression: 'Pigment loci showed mixed + and − effects',
          explanation: 'Proves the genetic test readily detects drift when drift actually happened!',
        },
      ],
      takeaway: 'Evolutionary biologists test selection vs. drift with mathematical rigor rather than guesswork.',
    },
    professorNoteTitle: 'Rescuing an Adult Cavefish Eye by Lens Transplant',
    professorNoteFormula: 'Surface Embryo Lens → Cavefish Optic Cup = Restored Adult Eye!',
    professorNoteBody:
      'William Jeffery performed an astonishing embryology test: transplanting a tiny healthy lens from a 24-hour surface-fish embryo into a blind cavefish embryo prevented optic-cup degeneration and grew a large, structured adult eye with retina and cornea! That single experiment proved cavefish still carry most downstream eye-building genes intact—evolution simply flipped an upstream switch (`Sonic hedgehog`) that aborts the lens.',
    professorNoteValidity:
      'Separate Mexican caves colonized independently evolved eyelessness through partially different mutations—convergent evolution happening inside one species!',
    practiceTitle: 'Calculate Daily Neural Energy Saved by Losing Vision',
    practicePrompt:
      'In laboratory respirometry (Moran et al., 2015), maintaining eyes and visual brain centers consumes 15% of a young fish’s resting neural energy budget. If a sighted fish’s resting neural budget is 200 joules (J) per day, how many joules per day does a cavefish save in a food-scarce cave by eliminating visual tissue?',
    mathInput: {
      prompt: 'Enter the daily neural energy saved (in J):',
      correctAnswer: '30',
      tolerance: 0.1,
      unit: 'J',
      hint: 'Compute 15% (0.15) of 200 J: 200 × 0.15.',
      explanation:
        '200 J × 0.15 = 30 J saved every single day—a decisive starvation buffer in subterranean caves where food arrives only in rare seasonal floods!',
      misconceptions: [
        {
          value: '170',
          feedback: '170 J is the remaining neural energy spent (200 − 30); enter the 15% energy SAVED (30 J)!',
        },
        {
          value: '15',
          feedback: '15% is the percentage saved on 100 J; double it for a 200 J budget (200 × 0.15 = 30 J).',
        },
      ],
    },
    quizTitle: 'Interpret Sunlit Aquarium Rearing of Cavefish Eggs',
    quizPrompt:
      'Fertilized eggs from blind cavefish are raised from Day 0 under bright aquarium lights, yet every fish still grows up eyeless.',
    quizQuestion: 'What does this controlled rearing result prove?',
    quizOptions: [
      {
        id: 'heritable-dna',
        label: 'Cavefish eyelessness is genetically encoded in inherited DNA rather than a reversible response to growing up in the dark',
        isCorrect: true,
        feedback:
          'Correct. Just like a common-garden test, trait persistence in bright light proves evolved genetic divergence.',
      },
      {
        id: 'wrong-bulbs',
        label: 'Outdoor sunlight would instantly sprout eyes on adult cavefish',
        isCorrect: false,
        feedback:
          'Purebred cavefish remain eyeless under natural sunlight too unless crossed genetically or given embryonic lens grafts.',
      },
      {
        id: 'never-sighted',
        label: 'Cavefish ancestors never had eyes at any point in vertebrate history',
        isCorrect: false,
        feedback:
          'Their 24-hour embryonic eye cups and fertile crosses with sighted surface fish prove sighted ancestry.',
      },
      {
        id: 'cave-bacteria',
        label: 'Cave bacteria eat each fish’s eyes after hatching',
        isCorrect: false,
        feedback:
          'Sterile laboratory water yields the exact same embryonic lens regression.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'QTL Mapping (Protas 2007), Lens Transplants & Respirometry (Moran 2015)',
      whatItEstablishes:
        'Genetic sign tests, embryonic lens grafts, and direct oxygen-consumption measurements establish energy-saving and pleiotropic selection in cavefish eye regression.',
      whatRemainsUncertain:
        'How circadian sleep rhythms rewired across 30 separate Mexican cave populations remains an active neurogenetics research program.',
      analogyLimit:
        'Evolution is never a one-way ladder toward "more complex"—streamlining away costly unused organs is equally adaptive.',
      sources: [
        {
          citation: 'Protas, M. et al. (2007). Regressive evolution in the Mexican cave tetra, Astyanax mexicanus.',
          institutionOrJournal: 'Current Biology',
          url: 'https://www.cell.com/current-biology/fulltext/S0960-9822(07)00894-9',
        },
        {
          citation: 'Moran, D., Softley, R., & Warrant, E. J. (2015). The energetic cost of vision and the evolution of eyeless Mexican cavefish.',
          institutionOrJournal: 'Science Advances (AAAS)',
          url: 'https://www.science.org/doi/10.1126/sciadv.1500363',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Common-Garden Plasticity Tests',
        bridgeTitle: 'Same Logic From Hydrangeas to Cavefish',
        explanation:
          'Raising cavefish in light applies the exact common-garden design that separated soil pH from DNA in Unit 4.',
        targetLessonId: 'bio-c-4-4',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-7-5',
    unitId: 'bio-u7',
    courseCode: 'B7.6',
    badgeLabel: 'Everyday Biology',
    title: 'Peppered Moths & Rapid Urban Selection',
    subtitle: 'How coal soot and Clean Air laws flipped moth camouflage twice—and how to spot standing variation in any city park',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS4-4 · Rapid Contemporary Evolution',
    centralQuestion:
      'Why did dark peppered moths surge above 90% in smoky 19th-century British cities and then plunge back down after Clean Air laws—and why aren’t park pigeons all identical clones?',
    interactionSummary:
      'Simulate bidirectional bird-predation selection on peppered moths across sooty vs. clean lichen bark.',
    observableOutcome:
      'Explain reversible natural selection when human actions alter habitats, and recognize standing genetic variation as a population’s insurance policy.',
    prerequisiteIds: ['bio-c-7-2', 'bio-c-7-3'],
    prerequisites: ['Heritability and directional selection (B7.3–B7.4)'],
    learningObjectives: [
      'Simulate how dark moth frequency rises on soot-darkened bark and reverses once clean air restores pale lichens',
      'Spot standing heritable variation in everyday urban species (pigeon plumage, white clover leaf chevrons)',
      'Explain why preserving genetic diversity lets populations adapt when environments flip back',
    ],
    investigateTitle: 'Simulate Bidirectional Selection on Peppered Moths',
    investigatePrompt:
      'Coal soot blackened oak bark in 1850s England (favoring dark {{term:camouflage|camouflage}}); 1956 Clean Air laws restored pale lichens and reversed {{term:natural-selection|natural selection}}! Test both positive and negative selection in the simulator.',
    investigateCallout:
      'Evolution has no preset goal: when bark turned black, bird predators ate pale moths; when clean air lightened bark again, the exact same birds ate dark moths!',
    investigateWidget: {
      type: 'bio-evolution-lab',
      scenarioId: 'moth-camouflage',
      title: 'Peppered Moth (Biston betularia) Camouflage Selection Lab',
      traitName: 'Wing Darkness Index',
      traitUnit: 'score',
      initialHeritability: 0.85,
      initialSelectionStrength: 0.65,
      initialPopulationSize: 250,
      fieldReferenceLabel: 'Cook & Saccheri (2013) · 50-Year Clean Air Reversal Archive',
      fieldReferenceSummary:
        'After UK Clean Air Acts scrubbed coal soot, dark (carbonaria) moths near Liverpool fell from ~92–94% in 1959 to <5% by 2002 as bird predation favored pale wings again.',
    },
    explainTitle: 'Standing Variation Is Evolutionary Insurance',
    explainPrompt:
      'Selection acts fastest when BOTH variants exist (`p(1 − p)` is large). Because clean rural woods kept pale moths alive during the smoky 1890s, moth populations rebounded rapidly once cities cleaned their air!',
    formulaEquation: 'Δp ∝ s · p · (1 − p)   (Sign of s Flips When Bark Color Flips!)',
    formulaCaption:
      'If genetic diversity ever hits zero (p = 0 or p = 1), p(1 − p) = 0 and rapid adaptation stalls completely.',
    workedExample: {
      title: 'What If Pale Moths Had Gone 100% Extinct in 1900?',
      problem:
        'Suppose 100% of pale alleles had vanished (p_pale = 0) during peak coal smoke. What would happen in 1965 when tree bark turned pale again?',
      steps: [
        {
          expression: 'p_pale = 0  ⇒  p(1 − p) = 0  ⇒  Δp = 0',
          explanation: 'With zero pale alleles left in the gene pool, clean-air selection cannot restore camouflage quickly.',
        },
        {
          expression: 'Standing variation in city parks (pigeons, clover) = resilience',
          explanation: 'Maintaining diverse alleles buffers wild species against future climate and habitat shifts.',
        },
      ],
      takeaway: 'Different colors and shapes within one species are not "imperfections"—they are evolutionary resilience.',
    },
    professorNoteTitle: 'Pinpointing the Exact 1819 Jumping-Gene Mutation',
    professorNoteFormula: 'cortex Intron Transposon Insertion (c. 1819) → Dominant Dark Melanic Wings',
    professorNoteBody:
      'In 2016 Arjen van’t Hof and colleagues sequenced British peppered moth genomes and dated the exact mutation behind industrial melanism to around 1819: a transposable DNA element jumped into the wing-patterning gene `cortex`. Paired with Michael Majerus’s 6-year experiment watching wild robins, tits, and warblers eat moths off tree branches, the peppered moth stands verified from single DNA insertion up to 50-year ecosystem surveys.',
    professorNoteValidity:
      'Cities drive rapid contemporary evolution everywhere—from heat-tolerant urban acorns and clover cyanogenesis shifts to shorter-winged cliff swallows dodging highway traffic.',
    practiceTitle: 'Quantify the Clean-Air Melanic Moth Reversal',
    practicePrompt:
      'In smoke-darkened woods outside Manchester, dark carbonaria peppered moths made up 92% of trapped moths in 1960. Thirty years after Clean Air laws restored pale bark lichens, dark moths made up only 14%. By how many percentage points did the dark moth frequency drop?',
    mathInput: {
      prompt: 'Enter the percentage-point drop in dark moth frequency:',
      correctAnswer: '78',
      tolerance: 0.1,
      unit: 'pts',
      hint: 'Subtract the post-Clean-Air frequency (14%) from the 1960 smoky-era frequency (92%).',
      explanation:
        '92% − 14% = 78 percentage-point decline in just 30 moth generations (~1 generation per year), driven by selective bird predation on lightened bark!',
      misconceptions: [
        {
          value: '14',
          feedback: '14% is the ending frequency; subtract 14 from 92 to find the drop (78 percentage points).',
        },
        {
          value: '106',
          feedback: 'Subtract rather than add: 92 − 14 = 78 percentage points.',
        },
      ],
    },
    quizTitle: 'Explain Why Dark Moths Declined After Clean Air Laws',
    quizPrompt:
      'Between 1960 and 2000, pollution controls cleared black soot off British birch and oak trees, and dark peppered moths dropped from >90% to under 5%.',
    quizQuestion: 'What biological mechanism drove the decline of dark moths?',
    quizOptions: [
      {
        id: 'bird-predation',
        label: 'On restored pale lichen bark, dark moths stood out sharply to insect-eating birds and survived to breed far less often than pale moths',
        isCorrect: true,
        feedback:
          'Correct. Bird predation reversed selective direction once tree bark lightened, shifting allele frequencies back toward pale camouflage.',
      },
      {
        id: 'rain-washed',
        label: 'Clean rain washed black coal dust off dark moths’ wings and turned them white',
        isCorrect: false,
        feedback:
          'Dark wing pigment is genetically encoded by the cortex allele, not soot dust stuck on wings.',
      },
      {
        id: 'moth-choice',
        label: 'Dark female moths chose to lay white eggs once they noticed cleaner air',
        isCorrect: false,
        feedback:
          'Moths cannot edit the alleles inside their eggs; uneven survival against bird predators changed population frequencies.',
      },
      {
        id: 'birds-left',
        label: 'Clean air caused all insect-eating songbirds to vanish',
        isCorrect: false,
        feedback:
          'Songbirds thrived in cleaner air—and their sharp visual hunting drove the moth shift!',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Majerus Bird-Predation Trials (2012) & cortex Genomics (2016)',
      whatItEstablishes:
        'Direct bird-predation measurements on 4,864 moths, 50-year light-trap surveys, and `cortex` genome mapping verify bidirectional natural selection.',
      whatRemainsUncertain:
        'How artificial nighttime LED streetlights alter moth predation by bats vs. daytime birds is an active urban ecology question.',
      analogyLimit:
        'Moths rest mostly under high horizontal canopy twigs rather than posed low on flat trunks—where Majerus confirmed birds still hunt them intensely.',
      sources: [
        {
          citation: 'Cook, L. M., Grant, B. S., Saccheri, I. J., & Mallet, J. (2012). Selective bird predation on the peppered moth.',
          institutionOrJournal: 'Biology Letters (Royal Society)',
          url: 'https://royalsocietypublishing.org/doi/10.1098/rsbl.2011.1136',
        },
        {
          citation: 'van’t Hof, A. E. et al. (2016). The industrial melanism mutation in British peppered moths is a transposable element.',
          institutionOrJournal: 'Nature',
          url: 'https://www.nature.com/articles/nature17951',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Songbird Foraging Ecology',
        bridgeTitle: 'Follow Visual Bird Hunters Into Unit 8 Ecology',
        explanation:
          'Watch how insect- and worm-hunting songbirds connect decomposers, plants, and food webs in Unit 8.',
        targetLessonId: 'bio-c-8-2',
      },
    ],
  }),
];
