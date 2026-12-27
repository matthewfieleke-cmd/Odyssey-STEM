import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson, toBiologyMathInput } from './lessonFactory';

const CAPSTONE_LESSON_B8_6: Lesson = {
  id: 'bio-c-8-5',
  subjectId: 'biology',
  unitId: 'bio-u8',
  track: 'course',
  courseCode: 'B8.6',
  badgeLabel: 'Course Capstone',
  centralQuestion:
    'Can you pick one ordinary living organism—a sugar maple, bean plant, robin, or bracket fungus—connect its cells, whole body, and ecosystem, and design your own biological test?',
  interactionSummary:
    'Assemble a 3-scale Field Notebook for one recurring organism, verify evidence across Cells → Organism → Ecology, and design a controlled follow-up investigation.',
  observableOutcome:
    'Synthesize verified multi-scale explanations across one familiar organism and formulate a testable biological question with controls and replicates.',
  prerequisiteIds: [
    'bio-c-2-2',
    'bio-c-3-5',
    'bio-c-5-5',
    'bio-c-7-1',
    'bio-c-8-1',
    'bio-c-8-2',
    'bio-c-8-3b',
    'bio-c-8-4',
    'bio-c-8-6',
    'bio-c-8-6b',
  ],
  title: 'Field Notebook Capstone: One Organism Across Three Scales',
  subtitle: 'Connect cellular mechanisms, whole-organism physiology, and ecology—and pose your own testable biological question',
  durationMinutes: 7,
  difficulty: 'Honors',
  learningObjectives: [
    'Verify accurate claims across Cells & Molecules, Whole Organism, and Ecosystem scales for one course organism',
    'Reject unsupported claims using evidence from Units 1–8',
    'Design a controlled follow-up field or lab investigation specifying comparison groups and measurable outcomes',
  ],
  prerequisites: ['Biology Units 1–8 (especially Signature Lab B2.2 and Ecology B8.1–B8.5)'],
  standardsTag: 'NGSS HS-LS1 · HS-LS2 · HS-LS4 · Multi-Scale Biological Synthesis',
  steps: [
    {
      id: 'bio-c-8-5-s1',
      phase: 'Build & Discover',
      title: 'Assemble Your 3-Scale Organism Field Notebook',
      prompt:
        'Choose a recurring organism—Sugar Maple, Common Bean, American Robin, or Turkey-Tail Fungus. Check the verified claim at EACH scale ({{term:cell-architecture|cells}}, {{term:homeostasis-feedback|organism}}, and {{term:ecology-decomposers|ecosystem}}), then choose or write your own research question!',
      insightCallout:
        'Thinking like a biologist means holding three lenses at once: molecules and membranes inside cells, coordinated organs in the whole body, and carbon/energy webs outside.',
      widget: {
        type: 'bio-field-notebook-capstone',
        defaultOrganismId: 'sugar-maple',
      },
    },
    {
      id: 'bio-c-8-5-s2',
      phase: 'Why It Works',
      title: 'Connecting Proximate "How" With Ultimate "Why"',
      prompt:
        'Every deep biological explanation links cellular mechanisms ("how it works right now") with ecological and evolutionary history ("why that strategy persisted").',
      formulaReveal: {
        equation: 'Cells & Molecules (10⁻⁹–10⁻⁵ m)  ↔  Whole Organism (10⁻²–10¹ m)  ↔  Ecosystem (10²–10⁷ m)',
        caption:
          'Cellular chemistry explains proximate mechanism, while {{term:natural-selection|natural selection}} and ecology explain ultimate function.',
      },
      workedExample: {
        title: 'One Autumn Sugar Maple Leaf Across All Three Scales',
        problem:
          'Connect a single falling sugar maple leaf across cellular, organismal, and ecosystem scales.',
        steps: [
          {
            expression: 'Cells → Organism: Chlorophyll N reclaimed; photoperiod seals leaf-base abscission zone',
            explanation: 'Units 1–5 explain how the tree rescues leaf nitrogen and plugs xylem pipes before winter freeze.',
          },
          {
            expression: 'Ecosystem: Bracket fungi & worms respire leaf C → CO₂ and release N/P to spring roots',
            explanation: 'Unit 8 closes the carbon and mineral loop feeding robins and next year’s canopy!',
          },
        ],
        takeaway: 'Once you connect scales, no sidewalk leaf, bird, bean, or mushroom ever looks "ordinary" again.',
      },
      professorNote: {
        title: 'Tinbergen’s Four Complementary Questions',
        formula: 'Complete Biology = Mechanism + Development + Ecological Function + Phylogeny',
        body:
          'Nobel laureate Niko Tinbergen showed that asking "why do robins cluster on damp grass?" invites four complementary, non-competing answers: sensory mechanism (visual worm detection), development (learned lawn patches), ecological function (higher kJ/min intake), and evolutionary history (ancestral thrush anatomy). Strong scientific questions state clearly which scale and comparison group they test.',
        dimensionalOrEngineeringNote:
          'Experimental design rule: always pair a manipulated or contrasted group with a matched control, a quantitative metric, and replicates (n ≥ 5).',
      },
      howWeKnow: {
        dataKind: 'direct-measurement',
        dataLabel: 'Multi-Scale Integrative Biology & Tinbergen’s Framework',
        whatItEstablishes:
          'Combining microscopy, isotope tracing, controlled replicate trials, and field surveys builds falsifiable multi-scale explanations across all living kingdoms.',
        whatRemainsUncertain:
          'Forecasting how cellular gene switches, physiology, and food webs respond together to rapid 21st-century climate shifts remains biology’s grandest open frontier.',
        analogyLimit:
          'Dividing life into three tidy scales is a human study tool—in nature, molecules, bodies, and ecosystems interact continuously.',
        sources: [
          {
            citation: 'Tinbergen, N. (1963). On aims and methods of Ethology.',
            institutionOrJournal: 'Zeitschrift für Tierpsychologie / Wiley',
            url: 'https://onlinelibrary.wiley.com/doi/10.1111/j.1439-0310.1963.tb01161.x',
          },
        ],
      },
    },
    {
      id: 'bio-c-8-5-s3',
      phase: 'Your Turn',
      title: 'Plan Sample Size Across a Multi-Scale Field Study',
      prompt:
        'In your Field Notebook Capstone, each of the 4 recurring organisms (Sugar Maple, Common Bean, American Robin, Bracket Fungus) is analyzed across 3 biological scales (Cells, Whole Organism, Ecosystem), with 1 verified core observation per scale. How many verified scale observations span all 4 organisms combined?',
      mathInput: toBiologyMathInput({
        prompt: 'Enter total verified observations across all 4 organisms × 3 scales:',
        correctAnswer: '12',
        tolerance: 0.01,
        unit: 'claims',
        hint: 'Multiply 4 organisms by 3 biological scales per organism (4 × 3).',
        explanation:
          '4 organisms × 3 biological scales = 12 verified multi-scale observations weaving every unit of Odyssey Biology into one connected web!',
        misconceptions: [
          {
            value: '7',
            feedback: 'Multiply 4 organisms × 3 scales (= 12) rather than adding 4 + 3.',
          },
          {
            value: '3',
            feedback: '3 is the number of scales for a single organism; multiply by all 4 recurring organisms (4 × 3 = 12).',
          },
        ],
      }),
    },
    {
      id: 'bio-c-8-5-s4',
      phase: 'Apply It',
      title: 'Final Check: Designing a Testable Biological Investigation',
      prompt:
        'You spot fan-shaped bracket fungi growing thickly along only the damp, shaded north side of a fallen park branch.',
      quiz: {
        prompt: 'Which follow-up plan best demonstrates rigorous biological inquiry?',
        allowRetry: true,
        options: [
          {
            id: 'best-plan',
            label: 'Test whether wood moisture—rather than compass direction itself—drives fruiting by measuring moisture and bracket counts across 10 shaded-south vs. sunlit-north logs',
            isCorrect: true,
            feedback:
              'Correct. You separated a testable physical mechanism (moisture) from a confounded correlation (north compass direction) using matched replicates!',
          },
          {
            id: 'compass-magic',
            label: 'Declare that fungi use magnetic compasses to face north based on that single log',
            isCorrect: false,
            feedback:
              'Drawing a sweeping conclusion from n = 1 log ignores obvious sun and moisture confounders.',
          },
          {
            id: 'only-name',
            label: 'Look up the Latin species name and consider the spatial pattern explained',
            isCorrect: false,
            feedback:
              'Identifying Trametes versicolor is a helpful start, but naming alone never tests why fruiting clustered on one side.',
          },
          {
            id: 'single-photo',
            label: 'Snap one close-up photo without checking other logs or measuring moisture',
            isCorrect: false,
            feedback:
              'Without comparison logs and measurements, rival explanations remain untestable.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'biology',
      targetConcept: 'Wooden Spoon Carbon Signature Lab',
      bridgeTitle: 'Revisit Where Our Carbon Journey Started',
      explanation:
        'From tracing ¹³CO₂ into a wooden spoon in B2.2 to your 3-scale capstone notebook, all 8 units connect into one living story.',
      targetLessonId: 'bio-c-2-2',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Everyday Object Across Deep Time',
      bridgeTitle: 'Extend Your Scales Into Cosmic Deep Time',
      explanation:
        'Trace everyday matter all the way back to stellar nucleosynthesis and planetary history in the Big History Capstone.',
      targetLessonId: 'bh-c-8-5',
    },
  ],
  howWeKnow: {
    dataKind: 'direct-measurement',
    dataLabel: 'Multi-Scale Integrative Biology & Field Investigation Design',
    whatItEstablishes:
      'Connecting cellular mechanisms, organismal feedback, and replicated field tests empowers anyone to investigate living questions systematically.',
    whatRemainsUncertain:
      'Every neighborhood park and soil patch still holds unstudied fungal symbioses and micro-evolutionary dynamics waiting to be tested.',
    analogyLimit:
      'Three neat notebook tabs are a lens for clarity—real cells, bodies, and ecosystems operate as one unbroken continuum.',
    sources: [
      {
        citation: 'Tinbergen, N. (1963). On aims and methods of Ethology.',
        institutionOrJournal: 'Zeitschrift für Tierpsychologie / Wiley',
        url: 'https://onlinelibrary.wiley.com/doi/10.1111/j.1439-0310.1963.tb01161.x',
      },
    ],
  },
};

export const MODULE_8_ECOLOGY_CAPSTONE: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-8-1',
    unitId: 'bio-u8',
    courseCode: 'B8.1',
    title: 'Where Do Last Autumn’s Leaves Go?',
    subtitle: 'How bracket fungi, soil bacteria, and detritivores dismantle dead wood and recycle nutrients to roots',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS2-3 · HS-LS2-4 · Decomposition & Nutrient Cycling',
    centralQuestion:
      'A deciduous forest drops metric tons of dead leaves and branches per hectare every autumn—why aren’t woods buried 50 meters deep in century-old leaves?',
    interactionSummary:
      'Inspect a field specimen of turkey-tail bracket fungus (Trametes versicolor) and white mycelial hyphae digesting a fallen hardwood log.',
    observableOutcome:
      'Explain how fungal decomposers digest wood externally, respire carbon back to air CO₂, and recycle mineral N and P into soil.',
    prerequisiteIds: ['bio-c-2-2', 'bio-c-2-5'],
    prerequisites: ['Carbon mass balance (B2.2) and compost respiration (B2.5)'],
    learningObjectives: [
      'Distinguish spore-dropping fruiting brackets from the vast hidden network of absorptive mycelial hyphae',
      'Explain external fungal digestion via secreted lignin-peroxidase and cellulase enzymes',
      'Calculate steady-state forest litter depth from annual leaf fall divided by decay rate (L = I / k)',
    ],
    investigateTitle: 'Inspect a White-Rot Fungus Dismantling a Fallen Log',
    investigatePrompt:
      'Tap all four markers on this mossy log. Hikers notice the striped brackets, yet the main {{term:ecology-decomposers|decomposers}} work beneath the bark as microscopic threads with huge {{term:surface-area-to-volume|surface-area-to-volume}} reach!',
    investigateCallout:
      'Before white-rot fungi evolved lignin-breaking enzymes ~295 million years ago, dead swamp trees piled up without decaying fully—forming Earth’s Carboniferous coal beds!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'bracket-fungus-photo',
      specimenTitle: 'Turkey-Tail Bracket Fungus (Trametes versicolor) on Hardwood',
      dataKind: 'direct-measurement',
      scaleLabel: 'Field Specimen · Spore Brackets (cm) & Hyphal Mycelium (µm–m)',
      caption:
        'Fan-shaped reproductive brackets emerging from a hidden white mycelial network enzymatically unlocking lignified wood.',
      hotspots: [
        {
          id: 'brackets',
          label: 'Spore-Bearing Brackets',
          xPct: 52,
          yPct: 36,
          scaleNote: 'Reproductive fans',
          observation: 'Underside pores release millions of microscopic wind-carried spores.',
          biologicalRole: 'Colonizes newly fallen branches across the forest.',
        },
        {
          id: 'mycelium',
          label: 'White Mycelial Threads',
          xPct: 52,
          yPct: 68,
          scaleNote: 'Vast absorptive SA/V web',
          observation: 'Fine hyphae thread through wood vessels, secreting enzymes outward and absorbing freed sugars.',
          biologicalRole: 'Main feeding body of the fungus.',
        },
        {
          id: 'bark-moss',
          label: 'Damp Mossy Microhabitat',
          xPct: 22,
          yPct: 34,
          scaleNote: 'Retains water for enzymes',
          observation: 'Moss holds rainwater so extracellular fungal enzymes stay active.',
          biologicalRole: 'Explains why damp forest logs crumble in years while dry desert wood lasts centuries.',
        },
        {
          id: 'soft-wood',
          label: 'Bleached White-Rot Wood',
          xPct: 76,
          yPct: 70,
          scaleNote: 'Lignin oxidized → crumbly humus',
          observation: 'Hard brown lignin breaks down, venting ~75% of carbon as CO₂ and freeing N, P, and K.',
          biologicalRole: 'Refills topsoil nutrients for spring seedlings.',
        },
      ],
      analogyLimit:
        'Calling fungi "garbage collectors" undersells them: without decomposers unlocking mineral nitrogen and phosphorus, every forest would starve its own roots!',
    },
    explainTitle: 'Atoms Cycle Endlessly; Energy Flows One Way',
    explainPrompt:
      'Photosynthesis pulls CO₂ out of air into leaves; fungal and bacterial respiration returns CO₂ to air and mineral ions (`NH₄⁺`, `PO₄³⁻`) to soil, while solar energy exits one-way as heat.',
    formulaEquation: 'Steady-State Litter Mass  M* = Annual Leaf Input (I) / Decay Rate (k)',
    formulaCaption:
      'Warm, wet tropical forests have huge leaf input I yet tiny litter mats M* because fungal decay rate k is so fast!',
    workedExample: {
      title: 'Why Tropical Rainforest Floors Have Thin Leaf Mats',
      problem:
        'Compare steady-state litter M* = I / k when I = 800 g/m²/yr in a hot wet rainforest (k = 2.0/yr) vs. I = 400 g/m²/yr in a cold spruce forest (k = 0.2/yr).',
      steps: [
        {
          expression: 'Rainforest: M* = 800 ÷ 2.0 = 400 g/m² (thin mat)',
          explanation: 'Warm humid fungi digest fallen leaves within months.',
        },
        {
          expression: 'Cold spruce forest: M* = 400 ÷ 0.2 = 2,000 g/m² (5× thicker!)',
          explanation: 'Slow cold enzyme kinetics let undecayed needles pile deep.',
        },
      ],
      takeaway: 'Standing litter depth reflects input divided by microbial speed, not leaf fall alone.',
    },
    professorNoteTitle: 'How Fungal Enzymes Ended the Coal-Swamp Era',
    professorNoteFormula: 'Class II Lignin Peroxidases (~295 Myr ago) → Global Wood Carbon Recycling',
    professorNoteBody:
      'Sequencing 31 fungal genomes (Floudas et al., 2012) dated the evolutionary burst of lignin-degrading peroxidases to the end of the Carboniferous period (~295 million years ago). Once white-rot fungi could crack wood’s tough lignin armor back into CO₂, global coal-swamp burial plunged—proof that microscopic fungal enzymes steer planetary atmosphere chemistry!',
    professorNoteValidity:
      'In flooded oxygen-free peat bogs, white-rot peroxidases stall without O₂—making northern peatlands critical carbon vaults.',
    practiceTitle: 'Calculate Steady-State Woodland Leaf Litter',
    practicePrompt:
      'A temperate sugar-maple woodland drops I = 400 g/m²/yr of autumn leaves, and decomposer fungi/bacteria break down fraction k = 0.5 per year. Using M* = I / k, what steady-state mass of leaf litter (in g/m²) sits on the forest floor?',
    mathInput: {
      prompt: 'Enter steady-state leaf litter mass M* (in g/m²):',
      correctAnswer: '800',
      tolerance: 1,
      unit: 'g/m²',
      hint: 'Divide annual leaf input (400 g/m²/yr) by the annual decay rate constant (0.5 /yr).',
      explanation:
        'M* = 400 ÷ 0.5 = 800 g/m²—at 800 g/m², decomposing half the mat each year (800 × 0.5 = 400 g/m²/yr) exactly balances fresh autumn leaf fall!',
      misconceptions: [
        {
          value: '200',
          feedback: 'Divide by k = 0.5 (400 ÷ 0.5 = 800) rather than multiplying 400 × 0.5!',
        },
        {
          value: '400',
          feedback: '400 g/m² would only hold if k = 1.0/yr; with slower k = 0.5/yr, litter builds to 400 ÷ 0.5 = 800 g/m².',
        },
      ],
    },
    quizTitle: 'Predict Effect of Soil Fungicide on a Forest Plot',
    quizPrompt:
      'Researchers treat an experimental forest-floor plot with a chemical that selectively halts fungal hyphal enzymes while leaving adult trees unharmed at first.',
    quizQuestion: 'What two changes appear over the next few years in that plot?',
    quizOptions: [
      {
        id: 'litter-piles-nutrients-drop',
        label: 'Undecayed dead leaves pile thicker on the ground while available soil mineral nitrogen and phosphorus drop for tree roots',
        isCorrect: true,
        feedback:
          'Correct. Blocking fungal decomposers simultaneously stalls litter breakdown AND cuts off recycled mineral nutrients to plant roots.',
      },
      {
        id: 'leaves-vanish',
        label: 'Dead leaves vanish faster because sunlight evaporates solid cellulose',
        isCorrect: false,
        feedback:
          'Cellulose and lignin require microbial enzymatic breakdown rather than evaporating in sunlight.',
      },
      {
        id: 'extra-nitrogen',
        label: 'Soil mineral nitrogen triples without fungi',
        isCorrect: false,
        feedback:
          'Decomposers mineralize organic leaf nitrogen back into root-usable ammonium and nitrate.',
      },
      {
        id: 'no-effect',
        label: 'Nothing changes because trees recycle dead leaves directly through their bark',
        isCorrect: false,
        feedback:
          'Roots can only absorb dissolved inorganic ions released into soil water by decomposers.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Mesh Litterbag Decay Networks & Fungal Comparative Genomics',
      whatItEstablishes:
        'Global mesh-bag decay experiments and 31-genome fungal phylogenomics quantify climate and enzymatic controls over terrestrial carbon cycling.',
      whatRemainsUncertain:
        'How warming Arctic soils will shift fungal vs. bacterial respiration rates is actively measured at tundra flux towers.',
      analogyLimit:
        'Fungi digest logs to fuel their own ATP and spores—releasing plant nutrients is an ecological byproduct, not charity.',
      sources: [
        {
          citation: 'Floudas, D. et al. (2012). The Paleozoic Origin of Enzymatic Lignin Decomposition Reconstructed from 31 Fungal Genomes.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.1221748',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Wooden Spoon Carbon Loop',
        bridgeTitle: 'Closing the Loop From B2.2',
        explanation:
          'This exact Trametes versicolor pathway returned wooden-spoon carbon to air CO₂ in Lesson B2.2.',
        targetLessonId: 'bio-c-2-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-2',
    unitId: 'bio-u8',
    courseCode: 'B8.2',
    badgeLabel: 'Mystery Case',
    title: 'Why Five Robins Crowd Onto One Damp Patch',
    subtitle: 'Testing competing foraging vs. social-vigilance explanations in an everyday park lawn mystery',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-1 · HS-LS2-8 · Behavioral Ecology',
    centralQuestion:
      'After a morning drizzle, five American robins crowd onto one damp dark-green patch of grass while dry lawn ten steps away sits empty—what is pulling them together?',
    interactionSummary:
      'Inspect foraging robins on damp vs. dry turf, weigh prey-patchiness vs. pure social flocking, and pick the experimental sprinkler + soil-core test.',
    observableOutcome:
      'Apply optimal foraging rate math (kJ/min) and design controlled field tests separating prey abundance from social vigilance.',
    prerequisiteIds: ['bio-c-6-1', 'bio-c-8-1'],
    prerequisites: ['40 °C songbird energy demand (B6.1) and soil decomposers (B8.1)'],
    learningObjectives: [
      'Explain why damp topsoil brings skin-breathing earthworms into a robin’s 2 cm bill reach',
      'Compare prey-density aggregation against social predator-vigilance ("many eyes") hypotheses',
      'Calculate foraging energy intake rate (kJ/min) across rich vs. poor patches',
    ],
    investigateTitle: 'Investigate Five Robins on One Patch of Park Lawn',
    investigatePrompt:
      'Tap all four markers on this park lawn scene. Notice how earthworm {{term:ecology-decomposers|decomposers}} and bird {{term:homeostasis-feedback|thermoregulation}} budgets intersect here—pick a hypothesis and select the decisive field test!',
    investigateCallout:
      'Soil cores + experimental sprinklers prove damp turf holds ~6× more surface worms (primary driver), while flocking adds shared hawk-watch safety as a bonus!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'robins-lawn-photo',
      specimenTitle: 'Patchy Foraging Aggregation of American Robins (Turdus migratorius)',
      dataKind: 'direct-measurement',
      scaleLabel: 'Field Observation · Damp Foreground Turf vs. Dry Background Lawn',
      caption:
        'Five robins probing and scanning inside a 4 m² damp turf patch while adjoining dry sunlit grass holds zero birds.',
      hotspots: [
        {
          id: 'probing',
          label: 'Head-Cocked Probing Robin',
          xPct: 24,
          yPct: 58,
          scaleNote: 'Sharp monocular vision',
          observation: 'Tilts head to focus one eye sharply on tiny soil castings and worm movements.',
          biologicalRole: 'Tests surface prey capture rate directly.',
        },
        {
          id: 'vigilant',
          label: 'Upright Scanning Robin',
          xPct: 38,
          yPct: 48,
          scaleNote: 'Hawk vigilance watch',
          observation: 'Stands tall scanning trees while neighbors probe downward.',
          biologicalRole: 'Suggests shared predator watch ("many-eyes effect") could also encourage grouping.',
        },
        {
          id: 'cluster',
          label: 'Damp Turf Cluster',
          xPct: 64,
          yPct: 56,
          scaleNote: 'Moist topsoil · worms in top 2 cm',
          observation: 'Earthworms breathe through wet skin and surface only where soil is damp.',
          biologicalRole: 'Concentrates high-calorie prey inside moist patches.',
        },
        {
          id: 'dry-empty',
          label: 'Empty Dry Lawn',
          xPct: 78,
          yPct: 28,
          scaleNote: 'Dry crust · worms deep >20 cm',
          observation: 'Same grass 10 m away sits empty because worms retreated deep underground.',
          biologicalRole: 'Natural control zone for soil-core and sprinkler experiments!',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A (damp-soil earthworm hotspot) and Hypothesis B (random social clustering regardless of soil) fit one snapshot. Pick one, then choose the decisive test!',
      explanations: [
        {
          id: 'prey-patch',
          label: 'Hypothesis A: Prey patchiness — damp soil brings worms near the surface, maximizing calories/min',
          summary:
            'Predicts damp cores hold far more surface worms AND watering a random dry patch recruits robins there next morning.',
          consistentWithInitialData: true,
        },
        {
          id: 'social-only',
          label: 'Hypothesis B: Pure social copying — worms are equal everywhere; birds just copy where the first bird lands',
          summary:
            'Predicts equal worm counts in damp and dry cores and random patch locations across mornings.',
          consistentWithInitialData: true,
        },
        {
          id: 'grass-eaters',
          label: 'Hypothesis C: Robins graze green grass blades for cellulose',
          summary: 'Contradicted by bill observations: robins eat worms, insects, and berries—never grass.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'soil-and-sprinkler',
          label: 'Take 10 paired soil cores (damp vs. dry) AND sprinkle 5 random dry plots overnight to test if robins shift',
          whatItMeasures: 'Tests both prey density and causal patch switching.',
          observedOutcome:
            'Damp cores hold 6× more top-3-cm worms, AND robins move onto newly watered plots within 24 hours!',
          distinguishes: true,
          interpretation:
            'Decisive! Moisture-driven worm accessibility sets patch location, with group vigilance as a secondary perk.',
        },
        {
          id: 'sex-ratio',
          label: 'Count male vs. female robins by breast plumage shade',
          whatItMeasures: 'Flock sex ratio.',
          observedOutcome: '3 males, 2 females.',
          distinguishes: false,
          interpretation: 'Does not separate prey density from social copying.',
        },
        {
          id: 'cloud-log',
          label: 'Write down morning cloud cover once',
          whatItMeasures: 'Sky cover.',
          observedOutcome: '40% clouds.',
          distinguishes: false,
          interpretation: 'Cannot explain why birds picked the damp 4 m² patch over dry grass.',
        },
      ],
      analogyLimit:
        'Despite the old folk tale that head-tilting robins "listen" for worms, controlled field trials (Montgomerie & Weatherhead, 1997) proved they hunt mainly by sharp monocular sight!',
    },
    explainTitle: 'Optimal Foraging Meets Cutaneous Worm Respiration',
    explainPrompt:
      'Earthworms breathe O₂ across wet skin (Unit 1 diffusion!), surfacing only in moist turf. Robins defending a 40 °C core concentrate where calorie intake per minute is highest.',
    formulaEquation: 'Intake Rate  R = (N_worms × E_worm) / Time   (kJ / min)',
    formulaCaption:
      'Optimal Foraging Theory predicts animals stay in a patch while intake rate R beats the surrounding landscape average.',
    workedExample: {
      title: 'Damp vs. Dry Patch Intake Rates',
      problem:
        'Each worm yields 2 kJ. Compare catching 1 worm every 2 min on damp grass vs. 1 worm every 12 min on dry grass.',
      steps: [
        {
          expression: 'Damp grass: 2 kJ ÷ 2 min = 1.0 kJ/min',
          explanation: 'Fuels basal metabolism plus chick provisioning.',
        },
        {
          expression: 'Dry grass: 2 kJ ÷ 12 min = 0.17 kJ/min (6× slower)',
          explanation: 'Hunting dry crust costs more hopping energy than it returns.',
        },
      ],
      takeaway: 'Surface bird clusters map hidden underground moisture and invertebrate life.',
    },
    professorNoteTitle: 'The Many-Eyes Effect: Sharing Vigilance Without Starving',
    professorNoteFormula: 'Individual Scan Time ↓  as  Flock Size N ↑,  While Total Hawk Detection ↑',
    professorNoteBody:
      'Behavioral ecologists found a neat synergy when food patches are rich enough to share: a solitary robin must lift its head every few seconds to scan for Cooper’s hawks, cutting feeding time. In a group of five robins, each bird lowers its own head-up scan fraction while at least one pair of eyes stays up—boosting both safety AND worms eaten per minute until competition depletes the patch.',
    professorNoteValidity:
      'When winter freezes topsoil solid, robins switch from territorial worm hunting to nomadic berry-eating flocks.',
    practiceTitle: 'Calculate a Foraging Robin’s Energy Intake Rate',
    practicePrompt:
      'On a rain-soaked lawn patch, an American robin catches 3 earthworms in 4 minutes. If each earthworm provides 2 kilojoules (kJ) of digestible energy, what is the robin’s energy intake rate in kJ per minute?',
    mathInput: {
      prompt: 'Enter the foraging energy intake rate (in kJ/min):',
      correctAnswer: '1.5',
      tolerance: 0.05,
      unit: 'kJ/min',
      hint: 'First find total energy from 3 worms (3 × 2 kJ = 6 kJ), then divide by 4 minutes (6 ÷ 4).',
      explanation:
        'Total energy = 3 worms × 2 kJ/worm = 6 kJ; dividing by 4 minutes gives 6 ÷ 4 = 1.5 kJ/min!',
      misconceptions: [
        {
          value: '6',
          feedback: '6 kJ is total energy over 4 minutes; divide 6 kJ by 4 min to find kJ per minute (1.5 kJ/min)!',
        },
        {
          value: '0.75',
          feedback: '0.75 worms/min is the worm capture rate; multiply by 2 kJ per worm to get 1.5 kJ/min!',
        },
      ],
    },
    quizTitle: 'Predict Robin Distribution During a Dry Week',
    quizPrompt:
      'After 7 hot rainless days, an entire park lawn dries out except for a damp 8-meter ring around a leaky drinking fountain.',
    quizQuestion: 'What pattern will emerge, and what measurement verifies the mechanism?',
    quizOptions: [
      {
        id: 'fountain-hotspot',
        label: 'Robins cluster around the damp fountain ring; paired soil cores confirm far higher top-3-cm worm density there than in dry turf',
        isCorrect: true,
        feedback:
          'Correct. Pairing spatial bird counts with soil-core prey sampling tests resource-driven foraging quantitatively.',
      },
      {
        id: 'even-grid',
        label: 'Robins space out evenly across bone-dry grass regardless of worm depth',
        isCorrect: false,
        feedback:
          'High 40 °C metabolic demand forces birds onto remaining moist prey hotspots or fruiting shrubs.',
      },
      {
        id: 'hibernate',
        label: 'Robins burrow underground to hibernate until rain returns',
        isCorrect: false,
        feedback:
          'Robins never hibernate; they forage daily year-round.',
      },
      {
        id: 'eat-dirt',
        label: 'Robins digest dry quartz sand grains for ATP',
        isCorrect: false,
        feedback:
          'Inorganic sand holds zero chemical energy for cellular respiration.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Sensory Field Experiments & Marginal Value Patch Trials',
      whatItEstablishes:
        'Montgomerie & Weatherhead’s (1997) sensory exclusion trials and Charnov’s patch-residence measurements confirm visual worm hunting and intake-rate optimization.',
      whatRemainsUncertain:
        'How suburban lawn chemicals affect urban songbird chick survival is tracked across thousands of yards via NestWatch.',
      analogyLimit:
        'Robins do not solve fractions in their heads—simple evolved rules ("move on after several misses") approximate optimal foraging math.',
      sources: [
        {
          citation: 'Montgomerie, R. & Weatherhead, P. J. (1997). How robins find worms.',
          institutionOrJournal: 'Animal Behaviour',
          url: 'https://www.sciencedirect.com/science/article/abs/pii/S000334729690411X',
        },
        {
          citation: 'Charnov, E. L. (1976). Optimal foraging, the marginal value theorem.',
          institutionOrJournal: 'Theoretical Population Biology',
          url: 'https://www.sciencedirect.com/science/article/abs/pii/004058097690040X',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'American Robin Capstone Synthesis',
        bridgeTitle: 'Synthesize the Robin Across All Three Scales',
        explanation:
          'Pick the American Robin in Capstone B8.6 to weave its mitochondria, 40 °C homeostasis, homologous wings, and lawn foraging together.',
        targetLessonId: 'bio-c-8-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-3',
    unitId: 'bio-u8',
    courseCode: 'B8.3',
    title: 'Food Webs, 10% Energy Pyramids & Cascades',
    subtitle: 'Why hawks are rare, caterpillars are abundant, and top predators indirectly protect green forests',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-4 · Trophic Pyramids & Cascades',
    centralQuestion:
      'A woodland holds thousands of maples, millions of caterpillars, dozens of robins, and just two Cooper’s hawks—why can’t an ecosystem support as many hawks as caterpillars?',
    interactionSummary:
      'Inspect a four-level trophic energy pyramid and trace indirect top-down cascades from predators down to tree leaves.',
    observableOutcome:
      'Calculate available energy across trophic levels using the ~10% transfer rule and predict three-level trophic cascades.',
    prerequisiteIds: ['bio-c-2-3', 'bio-c-2-4', 'bio-c-8-2'],
    prerequisites: ['Respiration heat loss (B2.3), mycorrhizae (B2.4), foraging (B8.2)'],
    learningObjectives: [
      'Apply the ~10% trophic transfer rule across 4 levels from producers to apex predators',
      'Explain why ~90% of energy is lost at each step (cellular respiration heat + indigestible waste)',
      'Predict indirect trophic cascades ("the enemy of my enemy helps plants") when predators are excluded',
    ],
    investigateTitle: 'Inspect Energy Flow & Trophic Cascades Across Four Levels',
    investigatePrompt:
      'Tap each trophic tier below. Notice how {{term:photosynthesis-respiration|respiration}} heat loss at every step narrows the pyramid sharply upward while {{term:ecology-decomposers|decomposers}} recycle atoms at the base!',
    investigateCallout:
      'Because ~90% of chemical energy turns to heat and waste at every link, supporting 1 kg of hawk requires ~1,000 kg of sunlit plant leaves below!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'trophic-cascade-svg',
      specimenTitle: 'Trophic Energy Pyramid & Three-Level Cascade Network',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Community Scale · ~10% Net Energy Transfer per Step',
      caption:
        'Energy narrows 10-fold per trophic step from producers through herbivores to predators, while top-down predation shields plants.',
      hotspots: [
        {
          id: 'producers',
          label: 'Level 1: Producers (10,000 kJ)',
          xPct: 30,
          yPct: 76,
          scaleNote: 'Maples, beans & grasses',
          observation: 'Capture solar energy into chemical bonds via photosynthesis, fueling the entire web.',
          biologicalRole: 'Base of the energy pyramid; partners with mycorrhizal fungi.',
        },
        {
          id: 'herbivores',
          label: 'Level 2: Herbivores (~1,000 kJ)',
          xPct: 30,
          yPct: 54,
          scaleNote: 'Caterpillars & beetles (~10% transferred)',
          observation: '~90% of eaten leaf energy exits as heat and frass; ~10% builds new caterpillar tissue.',
          biologicalRole: 'Converts plant matter into prey for songbirds.',
        },
        {
          id: 'predators',
          label: 'Levels 3–4: Robins (100 kJ) → Hawks (10 kJ)',
          xPct: 30,
          yPct: 26,
          scaleNote: '0.1% reaches level 4 apex predators',
          observation: 'Tiny energy slice caps hawk numbers, yet hawks & songbirds keep herbivores from stripping forests bare!',
          biologicalRole: 'Exerts top-down trophic cascade protection on trees.',
        },
      ],
      analogyLimit:
        'The "10% rule" is a handy average—warm-blooded birds transfer only ~2–5% (high heating bill!), whereas cold-blooded aquatic insects transfer ~15–20%.',
    },
    explainTitle: 'Thermodynamics Shapes Every Food Web',
    explainPrompt:
      'Every organism burns fuel into irrecoverable heat just to stay alive, guaranteeing upright energy pyramids and limiting food chains to ~4–5 steps.',
    formulaEquation: 'E_n ≈ E_1 × (0.10)^(n − 1)   (Level 1 → 2 → 3 → 4)',
    formulaCaption:
      'Three 10% transfers (0.10³ = 0.001) leave only 1 part in 1,000 of plant energy at trophic level 4.',
    workedExample: {
      title: 'Tracing 100,000 kJ of Maple Leaves Up to Hawks',
      problem:
        'If 100,000 kJ of maple leaves grow in a woodlot, how much new tissue energy reaches Level 4 hawks at 10% efficiency per step?',
      steps: [
        {
          expression: 'Level 2 caterpillars = 10,000 kJ  →  Level 3 robins = 1,000 kJ',
          explanation: 'Each step multiplies available energy by 0.10.',
        },
        {
          expression: 'Level 4 hawks = 1,000 × 0.10 = 100 kJ',
          explanation: 'Explains why one pair of hawks patrols hundreds of hectares of forest!',
        },
      ],
      takeaway: 'Apex predators are rare by thermodynamic law, not coincidence.',
    },
    professorNoteTitle: '"Why Is the World Green?" — Trophic Cascades',
    professorNoteFormula: 'Songbirds (↑)  →  Leaf Caterpillars (↓)  →  Oak Growth (↑)',
    professorNoteBody:
      'Ecologists Hairston, Smith, and Slobodkin famously asked why herbivores don’t eat every forest down to bare dirt. Robert Marquis and Christopher Whelan tested this directly by placing bird-excluding mesh cages over white oak saplings (letting caterpillars in while keeping insect-eating birds out): bird-excluded oaks lost twice as much leaf area and grew smaller shoots the next year—proving birds indirectly help trees grow!',
    professorNoteValidity:
      'Plants are not passive victims either: bitter tannins, caffeine, and nicotine evolved as chemical shields alongside top-down bird predation.',
    practiceTitle: 'Calculate Fourth-Level Energy in a Woodland Pyramid',
    practicePrompt:
      'Suppose sunlit plants (Level 1) store 50,000 kJ of new biomass energy. Assuming a 10% energy transfer at each step (Plants → Caterpillars → Robins → Cooper’s Hawks), how many kJ of energy reach Level 4 Cooper’s Hawks?',
    mathInput: {
      prompt: 'Enter the energy reaching Level 4 hawks (in kJ):',
      correctAnswer: '50',
      tolerance: 0.1,
      unit: 'kJ',
      hint: 'Divide by 10 three times: 50,000 (L1) → 5,000 (L2) → 500 (L3) → ? (L4).',
      explanation:
        '50,000 kJ × 0.10 × 0.10 × 0.10 = 50 kJ at trophic level 4 (0.1% of starting producer energy).',
      misconceptions: [
        {
          value: '500',
          feedback: '500 kJ is Level 3 (Robins); divide by 10 one more time for Level 4 Cooper’s Hawks (50 kJ)!',
        },
        {
          value: '5',
          feedback: 'You divided by 10 four times (Level 5); Level 1 → Level 4 is three transfers (50,000 ÷ 1,000 = 50 kJ).',
        },
      ],
    },
    quizTitle: 'Predict Effect of Bird-Proof Cages Around Oak Saplings',
    quizPrompt:
      'Ecologists place wide-mesh cages over oak saplings that keep insect-eating warblers and robins OUT while allowing leaf-chewing caterpillars free entry.',
    quizQuestion: 'Compared to uncaged control saplings, what happens inside the cages?',
    quizOptions: [
      {
        id: 'cascade-damage',
        label: 'Caterpillar density rises and oak saplings lose roughly twice as much leaf area because removing predators triggers a trophic cascade',
        isCorrect: true,
        feedback:
          'Correct. Marquis & Whelan (1994) measured doubled leaf herbivory and reduced biomass growth inside bird-exclusion cages.',
      },
      {
        id: 'zero-damage',
        label: 'Oak leaves suffer zero damage because songbirds normally chew oak leaves',
        isCorrect: false,
        feedback:
          'Warblers and robins eat caterpillars rather than oak leaves; excluding birds releases caterpillars.',
      },
      {
        id: 'too-small-biomass',
        label: 'Nothing changes because birds weigh less than 1% of the forest so they cannot influence trees',
        isCorrect: false,
        feedback:
          'Small predator biomass routinely exerts powerful top-down control on herbivore numbers.',
      },
      {
        id: 'reverse-pyramid',
        label: 'Energy begins flowing backward from caterpillars into oak leaves',
        isCorrect: false,
        feedback:
          'Energy flow stays strictly one-way; cascades change population densities, not thermodynamics.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Lindeman Lake Budgets (1942) & Marquis–Whelan Bird Exclosures (1994)',
      whatItEstablishes:
        'Ecosystem calorimetry and replicated predator-exclosure cages directly quantify ~10% trophic efficiency and terrestrial cascades.',
      whatRemainsUncertain:
        'Predicting cascade strength inside complex omnivorous webs with warming insect generations remains an active field research area.',
      analogyLimit:
        'Real nature weaves branched food webs rather than single straight chains—robins eat both worms (detritivores) and autumn berries (producers).',
      sources: [
        {
          citation: 'Marquis, R. J. & Whelan, C. J. (1994). Insectivorous birds increase growth of white oak through consumption of leaf-chewing insects.',
          institutionOrJournal: 'Ecology (ESA)',
          url: 'https://esajournals.onlinelibrary.wiley.com/doi/abs/10.2307/1941605',
        },
        {
          citation: 'Lindeman, R. L. (1942). The Trophic-Dynamic Aspect of Ecology.',
          institutionOrJournal: 'Ecology',
          url: 'https://esajournals.onlinelibrary.wiley.com/doi/10.2307/1930126',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Biogeography & Elevation Climate Zones',
        bridgeTitle: 'Next: Climb Mount Chimborazo With Alexander von Humboldt (1802)',
        explanation:
          'Discover how temperature lapse rates stack entire tropical-to-arctic ecosystems onto one Andean volcano—and forecast climate-driven upslope shifts.',
        targetLessonId: 'bio-c-8-3b',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-3b',
    unitId: 'bio-u8',
    courseCode: 'B8.3B',
    badgeLabel: 'Historical Lab',
    title: 'Humboldt on Mount Chimborazo: Elevation & Ecosystems (1802)',
    subtitle: 'How one icy climb in the Andes revealed the lapse-rate blueprint of global biogeography',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-2 · Biogeography, Elevation Lapse Rate & Climate Shifts',
    centralQuestion:
      'Why does climbing 5 kilometers straight up an equatorial volcano carry you through rainforest, oak woods, alpine grass, and polar lichens—as if you walked from Ecuador to the Arctic?',
    interactionSummary:
      'Predict how altitude reshapes equatorial plant zones, then scrub Humboldt’s 1802 Mount Chimborazo Naturgemälde from 0 m to 5,917 m and test a +2 °C warming shift.',
    observableOutcome:
      'Apply the environmental lapse rate T(h) = T₀ − 6.5 °C/km · h to predict mountain biome boundaries and calculate upslope habitat shifts under climate warming.',
    prerequisiteIds: ['bio-c-8-3'],
    prerequisites: ['Ecosystem energy flow and plant productivity (B8.3)'],
    learningObjectives: [
      'Calculate mountain air temperature at altitude h using the moist environmental lapse rate T(h) = T₀ − 6.5 °C/km · h',
      'Explain Humboldt’s elevation-latitude equivalence (~1,000 m climb ≈ 6.5 °C cooling ≈ ~900–1,000 km poleward travel)',
      'Predict how +2 °C regional warming forces cold-adapted mountain biomes and snowlines ~300 m upslope toward shrinking summit area',
    ],
    investigateTitle: 'Mount Chimborazo, June 1802 — Predict the Vertical Biome Map First!',
    investigatePrompt:
      'On June 23, 1802, Prussian naturalist **Alexander von Humboldt** and French botanist **Aimé Bonpland** climbed icy **Mount Chimborazo** (`6,263 m`, then thought the highest peak on Earth) to a world-record `5,917 m` with bleeding feet, brass thermometers, and a fragile mercury barometer. Instead of cataloging plants in isolated Latin lists, Humboldt mapped *where* each plant community lived by temperature and pressure. Lock in your prediction first, then climb Chimborazo!',
    investigateCallout:
      'Watch Humboldt’s *Naturgemälde* come alive: every `1,000 m` upward cools the air by `6.5 °C`, stacking tropical palms, Cinchona cloud forest, páramo grass, and arctic lichens onto one peak!',
    investigateWidget: {
      type: 'bio-historical-lab',
      mode: 'humboldt-chimborazo',
      initialElevationM: 3200,
    },
    explainTitle: 'The Lapse-Rate Equation Connecting Physics to Biogeography',
    explainPrompt:
      'As sun-warmed air parcels rise up a mountain into lower barometric pressure, they expand and cool adiabatically. In moist atmospheres, temperature drops steadily at the **environmental lapse rate (`Γ ≈ 6.5 °C per km`)**—turning altitude into an exact physical thermostat for plant enzymes, frost tolerance, and transpiration!',
    formulaEquation: 'T(h) = T₀ − Γ · h     (Γ ≈ 6.5 °C / km)',
    formulaCaption:
      '`T₀` is sea-level base temperature (`°C`), `h` is elevation in kilometers, and `Γ = 6.5 °C/km` links vertical meters directly to ecosystem zones and snowlines.',
    workedExample: {
      title: 'Predicting Chimborazo’s Timberline & +2 °C Upslope Shift',
      problem:
        'At Chimborazo’s equatorial base (`h = 0 km`), mean temperature is `T₀ = 27 °C`. (a) What is the air temperature at `h = 4.0 km` (`4,000 m`)? (b) If regional climate warms by `+1.3 °C`, how many meters higher must a cold-adapted plant migrate to keep that exact same temperature?',
      steps: [
        {
          expression: 'T(4.0 km) = 27 °C − (6.5 °C/km × 4.0 km) = 27 − 26 = +1.0 °C',
          explanation: 'Just 4 km above tropical palms, near-freezing air limits trees and favors hardy páramo tussock grasses and lichens.',
        },
        {
          expression: 'Δh = ΔT / Γ = 1.3 °C / (6.5 °C/km) = 0.20 km = +200 meters upslope',
          explanation: 'In 2015, botanists resurveying Humboldt’s exact 1802 Chimborazo notes found vegetation zones had shifted >300–500 m upslope!',
        },
      ],
      takeaway:
        'Humboldt unified meteorology, geology, and botany into one quantitative system—inventing isotherms and modern ecosystem science.',
    },
    professorNoteTitle: 'Why Humboldt Challenged Linnaean Silos, Colonial Deforestation & Slavery',
    professorNoteFormula: '1,000 m Elevation Gain (−6.5 °C)  ≈  900–1,000 km Poleward Latitude Shift',
    professorNoteBody:
      'Eighteenth-century European botany was dominated by static Linnaean specimen cabinets organized for imperial trade crops (like Andean Cinchona quinine bark). Traveling 1799–1804 across Spanish America with 42 precision instruments, Humboldt rejected isolated cataloging to draw his 1807 three-foot foldout Naturgemälde ("Painting of Nature")—inspiring young Charles Darwin to board HMS Beagle! At Lake Valencia in 1800, Humboldt also issued history’s first scientific warning of human-induced climate change, documenting how colonial plantation clear-cutting destroyed soil water retention, dried rivers, and altered local climate.',
    professorNoteValidity:
      'Analogy limit between altitude and latitude: while mean temperature at 4,500 m on Chimborazo matches sub-Arctic latitudes, equatorial high mountains experience intense 12-hour year-round sunshine ("summer every day, winter every night") rather than 6-month polar darkness!',
    practiceTitle: 'Your Turn: Calculate High-Andes Air Temperature From the Lapse Rate',
    practicePrompt:
      'Suppose equatorial sea-level air starts at `T₀ = 26 °C` and cools at the standard moist lapse rate of `6.5 °C` per kilometer (`Γ = 6.5 °C/km`). What is the predicted temperature `T(h)` at an elevation of `4 km` (`4,000 m`)?',
    mathInput: {
      prompt: 'Enter the air temperature at 4 km elevation (in °C):',
      correctAnswer: 0,
      tolerance: 0.1,
      unit: '°C',
      hint: 'Multiply 6.5 °C/km × 4 km (= 26 °C cooling), then subtract from T₀ = 26 °C.',
      explanation:
        '26 °C − (6.5 × 4) °C = 0 °C—right at the freezing isotherm on a tropical peak directly on the equator!',
      misconceptions: [
        {
          value: '19.5',
          feedback: '19.5 °C subtracts only 1 km of cooling (26 − 6.5). Multiply 6.5 °C/km by all 4 km of elevation!',
        },
        {
          value: '52',
          feedback: 'Air expands and COOLS as you climb into lower pressure: subtract 6.5 × 4 from 26 °C rather than adding!',
        },
      ],
    },
    quizTitle: 'Apply It: Escalator to Extinction on Warming Mountain Summits',
    quizPrompt:
      'In 2015, ecologist Naia Morueta-Holme and colleagues retraced Humboldt’s exact 1802 path up Chimborazo and compared modern plant limits against his 1802 barometric table.',
    quizQuestion:
      'Why are high-alpine summit species (like Chimborazo’s highest lichens and cushion plants) uniquely endangered when regional temperatures warm by +2 °C?',
    quizOptions: [
      {
        id: 'summit-trap',
        label: 'As isotherms shift hundreds of meters upslope, conical mountain area shrinks toward the peak and summit species run out of higher rock while lower-zone competitors move up',
        isCorrect: true,
        feedback:
          'Exactly right! Ecologists call this the mountain "escalator to extinction": conical geometry squeezes available habitat area as zones climb toward a finite summit.',
      },
      {
        id: 'downslope-freeze',
        label: 'Regional warming makes high mountain peaks 15 °C colder while valleys warm',
        isCorrect: false,
        feedback:
          'Tropical high-altitude glaciers on Chimborazo have retreated dramatically over the past two centuries as freezing isotherms moved upslope.',
      },
      {
        id: 'pressure-doubles',
        label: 'A +2 °C warming doubles barometric air pressure at 5,900 m to sea-level density',
        isCorrect: false,
        feedback:
          'Barometric pressure at 5,900 m (~500 hPa) is governed by the weight of the overlying atmosphere and stays near half of sea-level pressure.',
      },
      {
        id: 'polar-night',
        label: 'Equatorial summits suddenly switch to 6 months of continuous winter darkness like Svalbard',
        isCorrect: false,
        feedback:
          'Photoperiod depends solely on Earth’s 23.5° axial tilt and latitude—Chimborazo at 1.5° S keeps ~12-hour days year-round!',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Humboldt’s 1807 Essai sur la Géographie des Plantes & 2015 Chimborazo Resurvey',
      whatItEstablishes:
        'Pairing Humboldt’s 1802 calibrated barometric/thermometric plant elevations with 2012–2015 field resurveys directly measured >500 m upslope vegetation shifts over 210 years of warming.',
      whatRemainsUncertain:
        'Disentangling regional temperature rise from local grazing, ashfall, and glacier-melt moisture shifts across individual Andean plant species remains active field ecology.',
      analogyLimit:
        'Elevation mimics poleward mean temperature drop, but tropical alpine plants evolve giant rosette insulation against nightly freezes rather than Arctic dormancy for 6-month dark winters.',
      sources: [
        {
          citation: 'von Humboldt, A. & Bonpland, A. (1807). Essai sur la géographie des plantes, accompagné d’un tableau physique des régions équinoxiales.',
          institutionOrJournal: 'Levrault, Schoell et Compagnie, Paris / Biodiversity Heritage Library',
          url: 'https://www.biodiversitylibrary.org/bibliography/9309',
        },
        {
          citation: 'Morueta-Holme, N. et al. (2015). Strong upslope shifts in Chimborazo’s vegetation over two centuries since Humboldt.',
          institutionOrJournal: 'PNAS 112(41), 12741–12745',
          url: 'https://www.pnas.org/doi/10.1073/pnas.1509938112',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Keystone Species & Biodiversity',
        bridgeTitle: 'Next: Robert Paine’s Rocky Tidepool Removal Experiment',
        explanation: 'Move from Humboldt’s physical climate zones to how biological keystone predators structure diversity inside a single habitat zone.',
        targetLessonId: 'bio-c-8-4',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Earth Systems & Anthropocene Climate',
        bridgeTitle: 'Humboldt’s 1800 Lake Valencia Climate Warning',
        explanation: 'Connect Chimborazo’s upslope vegetation shift to global carbon and stratospheric climate fingerprints.',
        targetLessonId: 'bh-c-8-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-4',
    unitId: 'bio-u8',
    courseCode: 'B8.4',
    badgeLabel: 'Field Experiment',
    title: 'Removing One Sea Star Collapses a Coastline',
    subtitle: 'Analyzing Robert Paine’s rocky tidepool removal trials and the discovery of keystone species',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-2 · HS-LS2-6 · Keystone Species & Biodiversity',
    centralQuestion:
      'Fifteen species of barnacles, limpets, algae, and anemones share a rocky Pacific shore. If you remove ONLY ONE predator—the purple ochre sea star—does species diversity rise or crash?',
    interactionSummary:
      'Predict tidepool species richness across intact control vs. sea-star removal plots and inspect Paine’s replicate quadrat counts.',
    observableOutcome:
      'Explain how keystone predators preserve biodiversity by preventing a single dominant competitor (mussels) from monopolizing limited space.',
    prerequisiteIds: ['bio-c-8-3'],
    prerequisites: ['Trophic cascades and competition (B8.3)'],
    learningObjectives: [
      'Predict biodiversity collapse when a keystone predator is removed from a space-limited shore',
      'Explain competitive exclusion as California mussels crowd out barnacles, algae, and grazers',
      'Explain why untouched neighboring control rocks were essential to rule out storm or El Niño effects',
    ],
    investigateTitle: 'Analyze Robert Paine’s Sea Star Removal Experiment',
    investigatePrompt:
      'In 1963 ecologist Robert Paine pried purple sea stars (Pisaster) off designated Washington tidepool rocks while leaving neighboring rocks untouched as controls. Predict what happened to total species diversity!',
    investigateCallout:
      'Surprise: removing the predator CRASHED diversity from 15 species down to ~1–2! Without sea stars eating California mussels, mussels carpeted 95% of the rock and crowded everyone else off.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'trophic-cascade-svg',
      experimentTitle: 'Rocky Shore Species Richness: Intact Control vs. Sea Star Removal (n = 5 plots)',
      dataKind: 'simulated-model',
      dataSourceNote:
        'Simulated quadrat counts calibrated to Paine (1966) Mukkaw Bay intertidal removal results (15 species control → ~1–2 species mussel monoculture).',
      question: 'When predatory sea stars are removed from rocky shore plots for 3 years, what happens to total coexisting species per plot?',
      predictionOptions: [
        {
          id: 'richness-crashes',
          label: 'Species richness CRASHES from ~15 species down to ~1–2 as mussels monopolize rock space',
          isSupported: true,
          feedback:
            'Supported! Sea stars eat competitively dominant California mussels, keeping bare rock open for 14 other barnacle, limpet, chiton, and algal species!',
        },
        {
          id: 'richness-rises',
          label: 'Species richness rises above 20 because prey animals are safe from being eaten',
          isSupported: false,
          feedback:
            'Without sea star predation, fast-growing mussels crowd out weaker space competitors via competitive exclusion!',
        },
        {
          id: 'drops-by-one',
          label: 'Species richness drops only from 15 to 14 (just minus the sea star itself)',
          isSupported: false,
          feedback:
            'Species are tightly coupled—losing one keystone predator triggers competitive exclusion of a dozen neighbors.',
        },
      ],
      metricLabel: 'Coexisting Species per Plot',
      unit: 'species',
      treatments: [
        {
          id: 'intact-ctrl',
          label: 'Intact Neighboring Rocks (Control)',
          isControl: true,
          setupSummary: 'Natural Pisaster sea star density left undisturbed.',
          replicates: [14, 16, 15, 15, 15],
          unit: 'species',
          modelPrediction: 15,
          interpretation: 'Rich 15-species mosaic of barnacles, algae, limpets, chitons, and anemones.',
        },
        {
          id: 'removal-1yr',
          label: 'Sea Stars Removed · Year 1',
          setupSummary: 'Sea stars removed weekly; barnacles and young mussels expand.',
          replicates: [7, 9, 8, 9, 7],
          unit: 'species',
          modelPrediction: 8,
          interpretation: 'Diversity nearly halved within 12 months as algae and sponges get crowded out.',
        },
        {
          id: 'removal-3yr',
          label: 'Sea Stars Removed · Year 3+',
          setupSummary: 'Thick California mussel bed blankets almost 100% of rock.',
          replicates: [1, 2, 1, 2, 2],
          unit: 'species',
          modelPrediction: 1.6,
          interpretation: 'Monoculture collapse! Competitive exclusion wipes out nearly every other species.',
        },
      ],
      revisionPrompt:
        'Why did Paine keep untouched control rocks right next door instead of just comparing one rock before and after? Think about winter storms!',
      analogyLimit:
        'Sea stars are not benevolent "park rangers"—they simply prefer eating calorie-rich mussels, inadvertently freeing space for 14 neighbors.',
    },
    explainTitle: 'Keystone Species Block Competitive Exclusion',
    explainPrompt:
      'Like the central wedge stone at the top of a stone arch, a keystone species (sea stars, sea otters, beavers, wolves) holds an entire community together despite modest biomass.',
    formulaEquation: 'Keystone Leverage = Community Impact / Proportional Biomass  ≫  1',
    formulaCaption:
      'Predator-mediated coexistence prevents one "bully" competitor from monopolizing a limiting resource (bare rock or sunlight).',
    workedExample: {
      title: 'Sea Otters, Sea Urchins & Giant Kelp Forests',
      problem:
        'Along North Pacific coasts where sea otters vanished, lush underwater kelp forests collapsed into bare "urchin barrens." Trace the three-step cascade.',
      steps: [
        {
          expression: 'Otters present → Urchins eaten → Kelp forests shelter 100+ fish/crab species',
          explanation: 'Sea otters act as the keystone predator holding urchin grazing down.',
        },
        {
          expression: 'Otters removed → Urchin boom → Kelp chewed bare → Biodiversity crash',
          explanation: 'Restoring sea otters restores the entire kelp forest ecosystem!',
        },
      ],
      takeaway: 'Protecting biodiversity requires protecting keystone interactions, not just counting individuals.',
    },
    professorNoteTitle: 'How Paine Turned Ecology Into an Experimental Science',
    professorNoteFormula: 'Paired Manipulation + Untouched Control > Passive Observation Alone',
    professorNoteBody:
      'Before Paine’s 1966 Mukkaw Bay experiment, ecologists mostly sketched food webs passively and assumed predators merely shrank prey numbers. By physically prying sea stars off experimental plots alongside matched control plots, Paine proved causal leverage directly in nature—inspiring sea-otter, Yellowstone wolf, and beaver-wetland restoration worldwide.',
    professorNoteValidity:
      'In quiet, muddy bays where mussel larvae rarely settle, Pisaster plays a smaller role—showing keystone status depends on physical habitat context.',
    practiceTitle: 'Quantify Species Lost After Keystone Removal',
    practicePrompt:
      'On Paine’s intact control rocks, an average of 15 intertidal species coexisted stably. On neighboring rocks where Pisaster sea stars were removed, mussel takeover reduced richness to just 2 species. How many species disappeared from the mussel-dominated plots?',
    mathInput: {
      prompt: 'Enter the number of intertidal species lost per plot:',
      correctAnswer: '13',
      tolerance: 0.1,
      unit: 'species',
      hint: 'Subtract the remaining species count (2) from the intact control species count (15).',
      explanation:
        '15 species (control) − 2 species (sea-star removal) = 13 species lost (>85% collapse in local biodiversity caused by removing just 1 keystone predator!).',
      misconceptions: [
        {
          value: '1',
          feedback: 'Removing 1 predator didn’t just reduce the count by 1—mussel takeover crowded out 12 additional neighbors too (15 − 2 = 13)!',
        },
        {
          value: '2',
          feedback: '2 is how many species remained; subtract 2 from 15 to find how many disappeared (13).',
        },
      ],
    },
    quizTitle: 'Identify Why Beavers Qualify as a Keystone Species',
    quizPrompt:
      'A single family of beavers dams a narrow mountain stream, creating terraced ponds inhabited by frogs, trout, dragonflies, herons, and water lilies that could not live in the fast rocky creek.',
    quizQuestion: 'Why do ecologists classify beavers as a keystone species (and ecosystem engineer)?',
    quizOptions: [
      {
        id: 'huge-leverage',
        label: 'Despite tiny biomass compared to the forest, their dams create wetland habitats supporting dozens of species that vanish if beavers are removed',
        isCorrect: true,
        feedback:
          'Correct. Keystone species exert a disproportionately large effect on community diversity relative to their small abundance.',
      },
      {
        id: 'heaviest',
        label: 'Beavers weigh more than all the trees and soil organisms in the watershed combined',
        isCorrect: false,
        feedback:
          'Trees dominate forest biomass; keystone species have high leverage per kilogram, not maximum biomass.',
      },
      {
        id: 'apex-carnivore',
        label: 'Beavers are top carnivores that hunt wolves and hawks',
        isCorrect: false,
        feedback:
          'Beavers are strict herbivores eating bark and plants; keystone roles include habitat engineers as well as predators.',
      },
      {
        id: 'less-frogs',
        label: 'Removing beaver dams increases pond-breeding frog diversity',
        isCorrect: false,
        feedback:
          'Draining beaver ponds eliminates still-water breeding habitat and sharply reduces amphibian diversity.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Paine (1966) Mukkaw Bay Trials & Global Trophic Downgrading Studies',
      whatItEstablishes:
        'Controlled intertidal predator removals and global syntheses (Estes et al., 2011) confirm disproportionate keystone control across oceans, rivers, and forests.',
      whatRemainsUncertain:
        'Identifying hidden microbial and pollinator keystones before habitat loss removes them is an urgent conservation priority.',
      analogyLimit:
        'Not every predator is a keystone—diverse webs often have backup predators that buffer the loss of one species.',
      sources: [
        {
          citation: 'Paine, R. T. (1966). Food Web Complexity and Species Diversity.',
          institutionOrJournal: 'The American Naturalist',
          url: 'https://www.journals.uchicago.edu/doi/10.1086/282400',
        },
        {
          citation: 'Estes, J. A. et al. (2011). Trophic Downgrading of Planet Earth.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.1205106',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Population Carrying Capacity',
        bridgeTitle: 'What Stops Any Population From Growing Forever?',
        explanation:
          'Next in Lesson B8.5, quantify how limited food and space bend exponential growth into logistic S-curves.',
        targetLessonId: 'bio-c-8-6',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-6',
    unitId: 'bio-u8',
    courseCode: 'B8.5',
    badgeLabel: 'Population Ecology',
    title: 'Population Growth & Carrying Capacity (S-Curves)',
    subtitle: 'Why duckweed and microbes start out doubling explosively—and how resource limits level populations into an S-curve',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-1 · Exponential vs. Logistic Growth',
    centralQuestion:
      'In Lesson B7.4 one bacterium doubled toward billions in hours—so why isn’t Earth knee-deep in bacteria, duckweed, or robins?',
    interactionSummary:
      'Predict Paramecium population plateau levels across standard vs. doubled-nutrient microcosms and inspect Georgii Gause’s classic S-curve data.',
    observableOutcome:
      'Distinguish J-shaped exponential growth from S-shaped logistic growth and calculate growth rates using dN/dt = rN(1 − N/K).',
    prerequisiteIds: ['bio-c-8-3', 'bio-c-8-4'],
    prerequisites: ['Exponential doubling (B7.4) and resource competition (B8.4)'],
    learningObjectives: [
      'Explain why populations grow nearly exponentially when N is tiny compared to available food and space',
      'Define carrying capacity (K) and identify density-dependent limits (food, space, waste, disease)',
      'Calculate logistic population growth rate dN/dt = rN(1 − N/K) as N approaches K',
    ],
    investigateTitle: 'Test How Food Supply Sets Carrying Capacity (Gause’s Microcosms)',
    investigatePrompt:
      'In 1934 ecologist Georgii Gause seeded tiny freshwater *Paramecium caudatum* into culture tubes given a fixed daily ration of bacteria food vs. a DOUBLED daily ration. Predict how {{term:carrying-capacity|carrying capacity}} K responds!',
    investigateCallout:
      'Carrying capacity K is not a fixed trait of a species—it is a property of the ENVIRONMENT! Double the daily food supply in an identical tube, and K roughly doubles too.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'trophic-cascade-svg',
      experimentTitle: 'Paramecium caudatum Microcosm Density Across Time & Nutrient Supply (n = 5 tubes)',
      dataKind: 'simulated-model',
      dataSourceNote:
        'Simulated microcosm replicates calibrated to Gause (1934) The Struggle for Existence logistic S-curve trials (cells per mL).',
      question: 'Starting from 5 cells/mL, what happens by Day 12 in standard-food tubes vs. doubled-food tubes?',
      predictionOptions: [
        {
          id: 'scurve-scales-k',
          label: 'Standard tubes level off near K ≈ 200 cells/mL as births match deaths, whereas doubled-food tubes climb to a higher plateau near K ≈ 400 cells/mL',
          isSupported: true,
          feedback:
            'Supported! Early growth looks exponential while food is abundant, then crowding slows division until density stabilizes around resource-determined K!',
        },
        {
          id: 'grow-forever',
          label: 'Both groups keep doubling exponentially past 10,000 cells/mL forever',
          isSupported: false,
          feedback:
            'Finite daily food and dissolved oxygen strictly cap how many cells can divide and survive per milliliter.',
        },
        {
          id: 'same-200',
          label: 'Both groups stop at exactly 200 cells/mL because Paramecium count neighbors and refuse to pass 200',
          isSupported: false,
          feedback:
            'Carrying capacity K shifts directly when limiting resources (daily food supply) are doubled!',
        },
      ],
      metricLabel: 'Population Density',
      unit: 'cells/mL',
      treatments: [
        {
          id: 'day2-early',
          label: 'Standard Food · Day 2 (Early Boom)',
          setupSummary: 'Low crowding (N ≪ K); abundant food per cell.',
          replicates: [26, 31, 28, 30, 25],
          unit: 'cells/mL',
          modelPrediction: 28,
          interpretation: 'Rapid near-exponential doubling while (1 − N/K) ≈ 1.',
        },
        {
          id: 'day12-ctrl',
          label: 'Standard Food · Day 12 Plateau (Control)',
          isControl: true,
          setupSummary: '1× daily bacterial food ration; crowding balances division and mortality.',
          replicates: [194, 206, 198, 204, 198],
          unit: 'cells/mL',
          modelPrediction: 200,
          interpretation: 'S-curve levels smoothly at carrying capacity K ≈ 200 cells/mL (dN/dt ≈ 0).',
        },
        {
          id: 'day12-2x',
          label: 'Doubled Food (2× Ration) · Day 12 Plateau',
          setupSummary: '2× daily food ration in same-size aerated tubes.',
          replicates: [388, 410, 396, 405, 401],
          unit: 'cells/mL',
          modelPrediction: 400,
          interpretation: 'Raising the limiting resource raises K proportionally to ~400 cells/mL!',
        },
      ],
      revisionPrompt:
        'At what population size between N = 0 and N = K (say K = 200) are the MOST new individuals added per day—tiny N = 5, halfway N = 100, or packed N = 200?',
      analogyLimit:
        'Wild populations rarely park smoothly on a flat line at K—weather swings and predator lags often make real populations oscillate around K.',
    },
    explainTitle: 'The Logistic Equation: Putting a Brake on Doubling',
    explainPrompt:
      'Pierre-François Verhulst multiplied exponential growth (`rN`) by an "unused-space fraction" `(1 − N/K)`. When `N` is tiny, `(1 − N/K) ≈ 1` (fast boom); when `N = K`, `(1 − K/K) = 0` (zero net growth!).',
    formulaEquation: 'dN / dt = r · N · (1 − N / K)   (Logistic S-Curve Growth)',
    formulaCaption:
      'Peak net additions per day occur right at the inflection point N = K / 2, where a sizable breeding base meets half-open resources!',
    workedExample: {
      title: 'Checking Growth at Low, Halfway, and Full Carrying Capacity',
      problem:
        'With intrinsic growth rate r = 0.5/day and carrying capacity K = 100 duckweed fronds, compare dN/dt at N = 50 vs. N = 100.',
      steps: [
        {
          expression: 'At halfway (N = 50): dN/dt = 0.5 × 50 × (1 − 50/100) = 12.5 fronds/day',
          explanation: 'Half the pond surface is still open, yielding maximum daily new fronds.',
        },
        {
          expression: 'At capacity (N = 100): dN/dt = 0.5 × 100 × (1 − 100/100) = 0 fronds/day',
          explanation: 'New frond births exactly equal shaded frond deaths—population holds steady at K!',
        },
      ],
      takeaway: 'Density-dependent competition acts as an ecological negative feedback loop stabilizing population size.',
    },
    professorNoteTitle: 'Why Sustainable Fisheries Harvest Near K / 2',
    professorNoteFormula: 'Maximum Recruitment Peak  dN/dt_max = r K / 4   at   N = K / 2',
    professorNoteBody:
      'Notice the quadratic shape of `rN(1 − N/K)`: a tiny remnant population (`N ≪ K`) grows fast per capita (`r`) yet adds very few total babies because `N` is tiny; an unharvested crowded population (`N ≈ K`) also adds near-zero net newcomers because resources are full. Conservation biologists therefore guard wild fish and wildlife stocks safely above `K / 2` so natural replacement stays strong without triggering population collapse.',
    professorNoteValidity:
      'Density-INDEPENDENT shocks (sudden freezes, wildfires, floods) knock populations down regardless of N/K.',
    practiceTitle: 'Calculate Logistic Growth Rate at Half Carrying Capacity',
    practicePrompt:
      'A pond population of duckweed has intrinsic growth rate r = 0.4 per day and pond carrying capacity K = 200 fronds. When the pond is half full at N = 100 fronds, how many new fronds per day (dN/dt = r · N · (1 − N/K)) are added?',
    mathInput: {
      prompt: 'Enter the net growth rate dN/dt at N = 100 (in fronds/day):',
      correctAnswer: '20',
      tolerance: 0.1,
      unit: 'fronds/day',
      hint: 'First compute (1 − 100/200) = 0.5. Then multiply 0.4 × 100 × 0.5!',
      explanation:
        'dN/dt = 0.4 × 100 × (1 − 100/200) = 40 × 0.5 = 20 new fronds per day (half the unrestricted exponential rate of 40 fronds/day!).',
      misconceptions: [
        {
          value: '40',
          feedback: '40 fronds/day is unrestricted exponential growth (r × N = 0.4 × 100); multiply by the crowding brake (1 − 100/200) = 0.5!',
        },
        {
          value: '0',
          feedback: 'dN/dt hits 0 only when N reaches full K = 200; at N = 100 half the pond is still open (20 fronds/day).',
        },
      ],
    },
    quizTitle: 'Distinguish Density-Dependent From Density-Independent Limits',
    quizPrompt:
      'Compare two events in a woodland robin population: (1) crowded nesting territories increase competition for earthworms and spread feather mites faster; (2) a sudden unseasonable April blizzard chills nests across empty and crowded woods alike.',
    quizQuestion: 'How do ecologists classify Factor 1 vs. Factor 2?',
    quizOptions: [
      {
        id: 'dd-vs-di',
        label: 'Food competition and parasite spread are density-dependent (regulate N toward K), whereas the freak blizzard is density-independent (strikes regardless of crowding)',
        isCorrect: true,
        feedback:
          'Correct. Only density-dependent factors strengthen as N rises and relax as N falls—creating the stabilizing negative feedback that sets K.',
      },
      {
        id: 'both-di',
        label: 'Both competition and blizzards are density-independent because birds cannot control weather or worms',
        isCorrect: false,
        feedback:
          'Per-bird worm availability drops directly as more robins crowd onto the same lawn—making food competition strongly density-dependent.',
      },
      {
        id: 'blizzard-dd',
        label: 'Blizzards only snow on crowded forests and skip sparse forests',
        isCorrect: false,
        feedback:
          'Weather fronts sweep across habitats regardless of local bird population density.',
      },
      {
        id: 'k-infinite',
        label: 'Parasites and food shortages increase carrying capacity K to infinity',
        isCorrect: false,
        feedback:
          'Resource scarcity and disease limit population growth rather than expanding K.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Gause (1934) Paramecium Microcosms & Long-Term Wildlife Censuses',
      whatItEstablishes:
        'Controlled protozoan, yeast, and duckweed microcosms plus multi-decade island sheep and harbor-seal censuses confirm density-dependent logistic slowing.',
      whatRemainsUncertain:
        'Predicting time-lagged boom-and-bust cycles (like snowshoe hares and lynx) under shifting winter snow cover remains active population modeling work.',
      analogyLimit:
        'Carrying capacity K is not a concrete wall—overshooting K can degrade browse plants and temporarily lower future K (as seen in island reindeer herds).',
      sources: [
        {
          citation: 'Gause, G. F. (1934). The Struggle for Existence.',
          institutionOrJournal: 'Williams & Wilkins / Biodiversity Heritage Library',
          url: 'https://www.biodiversitylibrary.org/bibliography/4489',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Spatial Epidemiology & Natural Experiments',
        bridgeTitle: 'Next: John Snow & the 1854 Broad Street Cholera Pump',
        explanation:
          'Apply microbial population thinking to human public health: trace how John Snow mapped Soho’s outbreak and ran a 300,000-person waterworks natural experiment!',
        targetLessonId: 'bio-c-8-6b',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-8-6b',
    unitId: 'bio-u8',
    courseCode: 'B8.5B',
    badgeLabel: 'Historical Lab',
    title: 'John Snow & the Broad Street Pump: Spatial Epidemiology (1854)',
    subtitle: 'Defeating miasma theory with door-to-door spatial mapping and a 300,000-person natural experiment',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS2-6 · Disease Ecology, Attack Rates & Natural Experiments',
    centralQuestion:
      'When every authority in 1854 London blamed cholera on foul "miasma" in the air, how did physician John Snow prove invisible contaminated water was the killer—30 years before the bacterium was isolated?',
    interactionSummary:
      'Predict Soho’s door-to-door mortality pattern, test the Broad Street pump handle and brewery/Hampstead anomalies, and compare Southwark vs. Lambeth waterworks rates.',
    observableOutcome:
      'Compute population-standardized Attack Rates and Relative Risk across a natural experiment that isolates drinking water from shared street air, wealth, and elevation.',
    prerequisiteIds: ['bio-c-1-1b', 'bio-c-4-2b', 'bio-c-8-6'],
    prerequisites: ['Microbial biogenesis (B1.1B), Relative Risk (B4.2B), and microbial growth (B8.5)'],
    learningObjectives: [
      'Calculate standardized epidemic Attack Rates (cases per 10,000 households) and Attack-Rate Relative Risk across exposed vs. clean water supplies',
      'Explain how spatial outliers (the 0-death Lion Brewery next door and the fatal Hampstead bottled-water case) falsified airborne miasma theory',
      'Explain why mixed-street water distribution created an unconfounded natural experiment controlling for air, neighborhood poverty, and elevation',
    ],
    investigateTitle: 'Soho, September 1854 — Predict the Outbreak Pattern First!',
    investigatePrompt:
      'On August 31, 1854, a terrifying cholera outbreak struck London’s Golden Square in Soho, killing **616 residents in 10 days**. Parliament’s Board of Health insisted cholera spread via noxious airborne **"miasma"** vapors rising from street filth. Skeptical physician **John Snow** walked Soho knocking on doors—and tracked two rival water companies across South London. Lock in your prediction first, then test both datasets!',
    investigateCallout:
      'Look at why Snow needed **both** proofs: the Soho map pinpointed the Broad Street well (and its `0/70` Brewery exception!), while the **Grand Waterworks Trial (`315 vs. 37.5 per 10,000 houses`)** ruled out every street-level confounder!',
    investigateWidget: {
      type: 'bio-historical-lab',
      mode: 'snow-broad-street',
    },
    explainTitle: 'Attack Rates & Why Mixed Streets Created the Ultimate Natural Experiment',
    explainPrompt:
      'You cannot ethically randomize human families to drink sewage-tainted water. Instead, John Snow spotted a **natural experiment**: across South London, two private water companies had laid pipes down the **exact same streets**, supplying rich and poor neighbors almost at random! In 1852 Lambeth Waterworks moved its intake upstream to clean Thames Ditton, while Southwark & Vauxhall kept drawing sewage-laced Thames water at Battersea.',
    formulaEquation: 'Attack Rate = (Cases / Population) × 10,000   |   RR = AR_polluted / AR_clean',
    formulaCaption:
      'Dividing deaths by total supplied houses (`40,046` vs. `26,107`) revealed `315.4` vs. `37.5` deaths per `10,000` houses—an **`8.4×`** surge caused purely by the water pipe!',
    workedExample: {
      title: 'Snow’s 1854 Table IX Waterworks Attack-Rate Calculation',
      problem:
        'During the first 7 weeks of the 1854 epidemic, Southwark & Vauxhall supplied `40,046` houses and recorded `1,263` cholera deaths; Lambeth supplied `26,107` houses on the same streets and recorded `98` deaths. Compute both Attack Rates per `10,000` houses and the Relative Risk.',
      steps: [
        {
          expression: 'AR_Southwark = (1,263 / 40,046) × 10,000 = 315.4 deaths per 10,000 houses',
          explanation: 'Standardizing per 10,000 houses accounts fairly for Southwark’s larger customer base.',
        },
        {
          expression: 'AR_Lambeth = (98 / 26,107) × 10,000 = 37.5 deaths per 10,000  →  RR = 315.4 / 37.5 = 8.4×',
          explanation: 'Neighbors breathing identical air on the same block suffered 8.4× higher mortality solely from Southwark water!',
        },
      ],
      takeaway:
        'Reverend Henry Whitehead later excavated the Broad Street well—finding a leaking cesspool from #40 Broad Street (where an infant had died of diarrhea) just 3 feet from the pump’s porous brick wall!',
    },
    professorNoteTitle: 'Why Victorian Authorities Resisted Waterborne Theory Until the Great Stink',
    professorNoteFormula: 'Walking-Time Voronoi Catchment: d_time(house, Broad St Pump) < d_time(house, rival pumps)',
    professorNoteBody:
      'Notice the true spatial geometry of Snow’s map: deaths clustered not in a naive Euclidean circle, but inside a walking-time Voronoi polygon—houses slightly closer by crow-flight to Broad Street that faced a dead-end wall walked to Rupert Street pump instead and stayed healthy! Despite Snow’s brilliant data (and Italian anatomist Filippo Pacini’s ignored 1854 microscope sighting of comma-shaped Vibrio cholerae), London’s Board of Health clung to miasma theory because admitting fecal-oral water contamination indicted costly private water utilities and flush-toilet sewage dumping into the Thames—until the 1858 "Great Stink" forced Joseph Bazalgette to build London’s monumental intercepting sewer system!',
    professorNoteValidity:
      'Historical accuracy check: removing the Broad Street pump handle on September 8, 1854 prevented a second wave when #40 Broad Street’s father fell ill, though the initial spike had already begun declining as terrified residents fled Soho.',
    practiceTitle: 'Your Turn: Calculate Epidemic Attack-Rate Ratio Across Water Supplies',
    practicePrompt:
      'During a riverborne outbreak across mixed city blocks, District Pipe A (unfiltered river intake) supplies `10,000` households and records `320` cases (`AR_A = 320` per `10,000`), while District Pipe B (sand-filtered upstream intake on the same streets) supplies `5,000` households and records `20` cases (`AR_B = 40` per `10,000`). What is the **Attack-Rate Relative Risk (`AR_A / AR_B`)**?',
    mathInput: {
      prompt: 'Enter the Attack-Rate Relative Risk (AR_A / AR_B):',
      correctAnswer: 8,
      tolerance: 0.1,
      unit: '×',
      hint: 'First standardize Pipe B per 10,000 households: (20 / 5,000) × 10,000 = 40 per 10,000. Then divide 320 ÷ 40.',
      explanation:
        'Pipe B’s rate is (20 / 5,000) × 10,000 = 40 per 10,000, so Relative Risk = 320 / 40 = 8×—an unmistakable waterborne signature!',
      misconceptions: [
        {
          value: '16',
          feedback: '320 ÷ 20 = 16 compares raw case counts without adjusting for Pipe A serving twice as many households (10,000 vs. 5,000)! Divide standardized rates: 320 ÷ 40.',
        },
        {
          value: '280',
          feedback: '320 − 40 = 280 per 10,000 is the Attributable Risk Difference; divide 320 ÷ 40 for the Relative Risk ratio!',
        },
      ],
    },
    quizTitle: 'Apply It: Modern Outbreak GIS & Confounder Elimination',
    quizPrompt:
      'Modern CDC and WHO outbreak detectives still call spatial dot-maps and natural experiments "shoe-leather epidemiology" in honor of John Snow.',
    quizQuestion:
      'Why was the Broad Street Lion Brewery (where 0 out of 70 workers died right next door to the pump) such a devastating blow to airborne miasma theory?',
    quizOptions: [
      {
        id: 'brewery-control',
        label: 'The 70 brewery workers breathed the exact same central Soho air all day long, yet drank malt liquor and water from the brewery’s own deep well instead of the Broad Street pump',
        isCorrect: true,
        feedback:
          'Spot on! The brewery served as an accidental on-site control group: identical air exposure + different water source = zero cholera!',
      },
      {
        id: 'hops-air-filter',
        label: 'Boiling hops generated ozone that sterilized all street air within a two-mile radius of Soho',
        isCorrect: false,
        feedback:
          'Neighbors living directly across the narrow street from the brewery wall died in droves whenever they fetched drinking water from the Broad Street pump.',
      },
      {
        id: 'altitude-shield',
        label: 'The brewery sat on a 2,000-meter mountain summit far above London’s river fog',
        isCorrect: false,
        feedback:
          'The Lion Brewery stood right on flat Broad Street a few dozen paces from the contaminated pump!',
      },
      {
        id: 'antibiotic-penicillin',
        label: '1854 London breweries added purified pharmaceutical penicillin to every worker’s lunch',
        isCorrect: false,
        feedback:
          'Alexander Fleming did not discover penicillin until 1928—74 years after Snow’s Soho investigation.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Snow (1855) On the Mode of Communication of Cholera (2nd Ed., Table IX & Spot Map)',
      whatItEstablishes:
        'Door-to-door Soho mortality mapping (with Rev. Henry Whitehead’s cesspool excavation) and the 300,000-person Southwark vs. Lambeth household cohort proved fecal-oral waterborne transmission.',
      whatRemainsUncertain:
        'In modern endemic river deltas, forecasting seasonal Vibrio cholerae blooms from copepod plankton cycles and sea-surface temperature remains an active satellite-epidemiology frontier.',
      analogyLimit:
        'Removing one pump handle rarely ends an epidemic single-handedly if transmission is already ebbing; lasting prevention requires municipal water filtration, chlorination, and separated sewage infrastructure.',
      sources: [
        {
          citation: 'Snow, J. (1855). On the Mode of Communication of Cholera, 2nd Edition (much enlarged).',
          institutionOrJournal: 'John Churchill, London / UCLA Fielding School of Public Health Archive',
          url: 'https://www.ph.ucla.edu/epi/snow.html',
        },
        {
          citation: 'Koch, R. (1884). Conferenz zur Erörterung der Cholerafrage (Isolation of Vibrio cholerae).',
          institutionOrJournal: 'Berliner Klinische Wochenschrift / PubMed Central',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7150172/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: '3-Scale Field Notebook Capstone',
        bridgeTitle: 'Synthesize All Eight Units in the Course Capstone',
        explanation:
          'You are ready for Lesson B8.6: unite cells, whole-organism physiology, evolution, and ecology inside your own Field Notebook!',
        targetLessonId: 'bio-c-8-5',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Urban Infrastructure & Public Health',
        bridgeTitle: 'How Clean Water & Sewers Transformed Industrial Cities',
        explanation: 'Connect Snow’s 1854 Soho map to how clean water infrastructure enabled modern urban life expectancy.',
        targetLessonId: 'bh-c-8-5',
      },
    ],
  }),

  CAPSTONE_LESSON_B8_6,
];
