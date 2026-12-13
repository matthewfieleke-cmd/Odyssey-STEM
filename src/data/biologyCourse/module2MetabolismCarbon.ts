import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson, toBiologyMathInput } from './lessonFactory';

const MODEL_LESSON_B2_2: Lesson = {
  id: 'bio-c-2-2',
  subjectId: 'biology',
  unitId: 'bio-u2',
  track: 'course',
  courseCode: 'B2.2',
  badgeLabel: 'Signature Lab',
  centralQuestion: 'Where did the carbon atoms in a solid wooden spoon actually come from—and how could one of them return to the air?',
  interactionSummary: 'Zoom from a maple spoon to cellulose fibers, weigh growing saplings against dry soil, trace ¹³CO₂ isotopes into wood, and test fungal decomposition.',
  observableOutcome: 'Distinguish matter inputs (CO₂ and H₂O) from energy input (sunlight), narrow competing hypotheses with mass-balance and isotope data, and trace carbon return via decomposers.',
  prerequisiteIds: ['bio-c-2-1'],
  title: 'Where Did the Carbon in a Wooden Spoon Come From?',
  subtitle: 'Tracing atoms from invisible air into solid maple wood—and back through a fallen forest branch',
  durationMinutes: 7,
  difficulty: 'Intermediate',
  learningObjectives: [
    'Trace solid wood down through growth rings and cell walls to carbon-rich cellulose polymers (C₆H₁₀O₅)ₙ',
    'Use replicate sapling-and-soil dry-mass measurements to rule out soil as the bulk mass source',
    'Interpret ¹³CO₂ isotope-labeling trials separating carbon matter inputs from sunlight energy input',
    'Trace how fungal decomposers return wood carbon to atmospheric CO₂',
  ],
  prerequisites: ['Cells and membranes (Unit 1)', 'Enzymes and ATP energy coupling (B2.1)'],
  standardsTag: 'NGSS HS-LS1-5 · HS-LS1-7 · Carbon & Energy Conservation',
  steps: [
    {
      id: 'bio-c-2-2-s1',
      phase: 'Build & Discover',
      title: 'Zoom Into the Spoon & Weigh a Growing Sapling',
      prompt:
        'Hold a carved maple spoon in mind—dense and solid, nothing like thin air. Zoom down to its cellulose walls, predict where its carbon came from, then switch to **Sapling Mass Trials** to test what {{term:photosynthesis-respiration|photosynthesis}} pulls from soil vs. air.',
      insightCallout:
        'Dry soil lost less than `2 g` while each sapling gained `~480 g` of dry wood—ruling out soil as the main bulk source while leaving water and air open for an isotope test!',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'zoom-and-mass',
      },
    },
    {
      id: 'bio-c-2-2-s2',
      phase: 'Build & Discover',
      title: 'Follow Heavy Carbon-13 Atoms Into Living Wood',
      prompt:
        'Soil mass balance ruled out dirt, but did wood’s carbon come from `H₂O` or `CO₂`? Compare a Control Tree in ordinary air against an Experimental Tree fed heavy carbon (`¹³CO₂`) during {{term:photosynthesis-respiration|photosynthesis}}.',
      insightCallout:
        'Atoms never appear from nowhere: sunlight supplies pure energy (zero mass!), while airborne `CO₂` supplies the carbon skeleton of sugar and wood.',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'isotope-trace',
      },
    },
    {
      id: 'bio-c-2-2-s3',
      phase: 'Build & Discover',
      title: 'How Does Wood Carbon Return to the Sky?',
      prompt:
        'A maple branch falls onto damp forest leaves and sprouts turkey-tail bracket fungi. Build the 3-step chain by which {{term:ecology-decomposers|fungal decomposers}} return wood carbon to atmospheric `CO₂`!',
      insightCallout:
        '{{term:ecology-decomposers|Decomposers}} secrete outside enzymes to digest wood cellulose into sugar, then respire that sugar back into `CO₂` gas and water.',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'decomposer-return',
      },
    },
    {
      id: 'bio-c-2-2-s4',
      phase: 'Why It Works',
      title: 'Atoms Cycle Forever While Energy Flows One Way',
      prompt:
        'Carbon atoms cycle endlessly between airborne `CO₂`, solid wood cellulose, and decomposer breath, whereas energy flows one way from sunlight to chemical bonds to warmth.',
      formulaReveal: {
        equation: '6 CO₂ + 6 H₂O + Light → C₆H₁₂O₆ + 6 O₂ → (C₆H₁₀O₅)ₙ (wood)',
        caption: '{{term:photosynthesis-respiration|Photosynthesis}} locks gaseous carbon into glucose rings that link into tough cellulose walls.',
      },
      workedExample: {
        title: 'Carbon Budget of a 24 g Wooden Fork',
        problem: 'Dry maple wood is ~50% carbon by mass (12 g C in a 24 g fork). Since every 12 g of carbon comes from 44 g of CO₂ gas, how much CO₂ did the tree pull from air?',
        steps: [
          { expression: 'Carbon in fork = 24 g × 0.50 = 12 g C', explanation: 'Half the dry weight of wood is pure carbon.' },
          { expression: 'CO₂ required = 12 g C × (44 g CO₂ / 12 g C) = 44 g CO₂', explanation: 'Oxygen atoms inside CO₂ make the gas 44/12 ≈ 3.67× heavier than the carbon alone.' },
        ],
        takeaway: 'Every wooden spoon, violin, and oak beam is solidified air stitched with water and powered by sunlight.',
      },
      professorNote: {
        title: 'Matter Conservation vs. Energy Flow',
        formula: 'Δm_dry,tree ≈ m_C,fixed + m_H2O,incorporated − m_respired + m_minerals',
        body:
          'Even university students often mix up matter and energy when asked how trees gain weight. Jan Baptist van Helmont’s 1648 willow pot trial proved soil barely shrank, yet he guessed the tree was made purely of water because gases had not yet been weighed. Modern ¹³CO₂ tracer experiments track every atom: carbon comes from air CO₂, hydrogen from H₂O, and sunlight provides energy rather than mass.',
        dimensionalOrEngineeringNote:
          'Soil minerals (N, P, K, Mg) make up ~1% of dry wood mass yet remain essential for chlorophyll, DNA, and enzymes.',
      },
      howWeKnow: {
        dataKind: 'simulated-model',
        dataLabel: 'Mass-Balance & ¹³CO₂ Pulse-Chase Tracing',
        whatItEstablishes: 'Pot mass-balance trials, ¹³C/¹⁴C isotope tracing (Calvin & Benson), and fungal chamber respirometry prove >95% of dry wood carbon comes from air CO₂ and returns as CO₂.',
        whatRemainsUncertain: 'How much fungal-digested forest carbon stays locked in deep mineral soil for centuries versus returning quickly to air remains an active climate question.',
        analogyLimit: 'Saying plants "eat sunlight" is misleading: photons supply energy to drive uphill bond formation, contributing zero carbon atoms to wood.',
        sources: [
          {
            citation: 'Calvin, M. (1962). The Path of Carbon in Photosynthesis (Nobel Lecture).',
            institutionOrJournal: 'Nobel Prize Foundation',
            url: 'https://www.nobelprize.org/prizes/chemistry/1961/calvin/lecture/',
          },
          {
            citation: 'Körner, C. et al. (2005). Carbon flux and growth in mature deciduous forest trees exposed to elevated CO₂.',
            institutionOrJournal: 'Science (AAAS)',
            url: 'https://www.science.org/doi/10.1126/science.1113977',
          },
        ],
      },
    },
    {
      id: 'bio-c-2-2-s5',
      phase: 'Your Turn',
      title: 'Weigh the Air Inside a 48 g Wooden Spoon',
      prompt:
        'A carved dry maple spoon weighs `48 g` and holds `24 g` of pure carbon (`50%` by mass). Using the molar mass ratio `44 g CO₂` per `12 g C`, how many grams of atmospheric `CO₂` did the maple tree pull out of thin air to supply that carbon?',
      mathInput: toBiologyMathInput({
        prompt: 'Enter grams of atmospheric CO₂ required:',
        correctAnswer: 88,
        acceptedAnswers: ['88', '86'],
        tolerance: 2.5,
        unit: 'g CO₂',
        hint: 'Divide 24 g C by 12 g/mol (= 2 moles of C), then multiply by 44 g/mol of CO₂!',
        explanation: 'Incredible—roughly 88 grams (~45 liters!) of invisible atmospheric CO₂ gas was woven into that single 48 g kitchen spoon!',
        misconceptions: [
          { value: '24', feedback: '24 g is the pure carbon mass—multiply by (44 / 12) because each carbon atom arrived attached to two oxygen atoms in CO₂!' },
          { value: '48', feedback: '48 g is the spoon’s wood mass; convert its 24 g of carbon into CO₂ mass using 24 × (44 / 12) = 88 g!' },
        ],
      }),
    },
    {
      id: 'bio-c-2-2-s6',
      phase: 'Apply It',
      title: 'Test a CO₂-Scrubbed Terrarium',
      prompt:
        'A student seals a maple sapling inside a sunlit glass terrarium with moist, mineral-rich soil while a chemical scrubber removes every trace of `CO₂` from the air inside.',
      quiz: {
        prompt: 'What happens to the sapling’s dry mass over the next month?',
        allowRetry: true,
        options: [
          {
            id: 'grows-from-light',
            label: 'It gains normal wood mass because bright sunlight and soil fertilizer supply plenty of material',
            isCorrect: false,
            feedback: 'Sunlight carries zero atoms and soil minerals make up <1% of wood—without CO₂ gas, zero new sugar can be built.',
          },
          {
            id: 'no-net-gain',
            label: 'It cannot build new wood and slowly loses dry mass as cellular respiration consumes stored sugars',
            isCorrect: true,
            feedback: 'Correct! Without airborne CO₂, photosynthesis halts while 24-hour cellular respiration burns stored starch.',
          },
          {
            id: 'switches-soil',
            label: 'Its roots switch to pulling carbon atoms out of water molecules instead',
            isCorrect: false,
            feedback: 'Water (H₂O) contains hydrogen and oxygen only—zero carbon atoms!',
          },
          {
            id: 'heavy-water',
            label: 'It builds normal cellulose wood purely out of hydrogen and oxygen',
            isCorrect: false,
            feedback: 'Cellulose (C₆H₁₀O₅)ₙ requires six carbon atoms in every ring; hydrogen and oxygen alone cannot form wood.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Conservation of Mass & Stoichiometry',
      bridgeTitle: 'Atoms Never Vanish in Biology',
      explanation: 'Every gram of maple wood obeys chemical stoichiometry—tracing isotopes across a tree is conservation of atoms in living form.',
      targetLessonId: 'chem-c-4-1',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Autumn Leaf Decomposition',
      bridgeTitle: 'Scaling One Fallen Branch to a Forest Floor',
      explanation: 'In Unit 8 we scale this fungal decomposition pathway up to an entire autumn woodland.',
      targetLessonId: 'bio-c-8-1',
    },
  ],
  howWeKnow: {
    dataKind: 'simulated-model',
    dataLabel: 'Mass-Balance & ¹³CO₂ Pulse-Chase Tracing',
    whatItEstablishes: 'Gravimetric sapling budgets, ¹³C isotope tracing, and fungal chamber respirometry establish that solid wood carbon enters as atmospheric CO₂ and returns as CO₂.',
    whatRemainsUncertain: 'Long-term persistence fractions of fungal-processed carbon in deep forest soils vary with climate and soil minerals.',
    analogyLimit: 'Saying plants "turn sunlight into wood" confuses energy with matter; photons energize electrons so enzymes stitch CO₂ and H₂O atoms together.',
    sources: [
      {
        citation: 'Calvin, M. (1962). The Path of Carbon in Photosynthesis (Nobel Lecture).',
        institutionOrJournal: 'Nobel Prize Foundation',
        url: 'https://www.nobelprize.org/prizes/chemistry/1961/calvin/lecture/',
      },
      {
        citation: 'Körner, C. et al. (2005). Carbon flux and growth in mature deciduous forest trees exposed to elevated CO₂.',
        institutionOrJournal: 'Science (AAAS)',
        url: 'https://www.science.org/doi/10.1126/science.1113977',
      },
    ],
  },
};

export const MODULE_2_METABOLISM_CARBON: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-2-1',
    unitId: 'bio-u2',
    courseCode: 'B2.1',
    title: 'Enzymes & Rechargeable ATP',
    subtitle: 'How living cells run fast chemistry at gentle body temperature without catching fire',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-6 · Catalysis & Energy Coupling',
    centralQuestion: 'A sugar cube sits unchanged on a plate for years, yet a yeast cell breaks down that exact sugar in seconds at room temperature—how?',
    interactionSummary: 'Inspect an enzyme activation-barrier diagram alongside the rechargeable ATP–ADP cellular battery.',
    observableOutcome: 'Explain how folded enzyme active sites lower activation barriers and how ATP couples released energy to uphill cellular work.',
    prerequisiteIds: ['bio-c-1-5'],
    prerequisites: ['Cellular compartments and membranes (Unit 1)'],
    learningObjectives: [
      'Explain why favorable reactions sit idle at room temperature without enzymes to lower activation barriers',
      'Describe how active-site pockets orient reactants and why extreme heat unfolds (denatures) them',
      'Calculate net energy change when coupling uphill cell work to ATP splitting',
    ],
    investigateTitle: 'Inspect Room-Temperature Catalysis & ATP Coupling',
    investigatePrompt:
      'Tap each station below to see how {{term:enzyme-atp|enzymes and ATP}} team up: folded protein pockets speed slow reactions millions of times, while rechargeable `ATP` pays for uphill building tasks.',
    investigateCallout:
      'Your body recycles roughly your entire body weight in {{term:enzyme-atp|ATP}} every single day—recharging the same small pool of `ADP + P_i` thousands of times!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'enzyme-atp-svg',
      specimenTitle: 'Enzyme Activation Hill & Rechargeable ATP Cycle',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Molecular Scale: ~5 nm Enzyme · ATP Release ≈ −30.5 kJ/mol',
      caption: 'Uncatalyzed vs. enzyme-guided energy hill alongside the ATP/ADP recharge loop.',
      hotspots: [
        {
          id: 'ea-uncat',
          label: 'High Uncatalyzed Hill',
          xPct: 24,
          yPct: 36,
          scaleNote: 'Tall activation barrier (E_a)',
          observation: 'At 25 °C, sugar molecules rarely collide hard enough to bend bonds over this tall hill.',
          biologicalRole: 'Keeps cell molecules from reacting randomly until the right enzyme opens a path.',
        },
        {
          id: 'ea-cat',
          label: 'Enzyme Shortcut Path',
          xPct: 30,
          yPct: 58,
          scaleNote: 'Lowered barrier inside active site',
          observation: 'The enzyme’s 3D pocket holds reactants in exact alignment, cutting the energy hill dramatically.',
          biologicalRole: 'Speeds reactions 10⁶–10¹²× at gentle body temperature without being used up.',
        },
        {
          id: 'atp',
          label: 'ATP Energy Handoff',
          xPct: 77,
          yPct: 48,
          scaleNote: 'ATP + H₂O → ADP + P_i (−30.5 kJ/mol)',
          observation: 'Handing off ATP’s third phosphate releases ~30.5 kJ/mol of usable energy.',
          biologicalRole: 'Powers ion pumps, muscle motion, and building DNA or wood cellulose.',
        },
      ],
      analogyLimit:
        'ATP is not a long-term fuel tank like fat or starch—an active cell holds only a few seconds’ supply of ATP and recharges it nonstop.',
    },
    explainTitle: 'Lowering Hills and Paying Uphill Costs',
    explainPrompt:
      'Cells solve two energy jobs side by side: {{term:enzyme-atp|enzymes}} lower the starting hill for sluggish reactions, while splitting `ATP` pays the energy bill for uphill construction.',
    formulaEquation: 'ΔG_net = ΔG_task + ΔG_ATP < 0',
    formulaCaption: 'An uphill synthesis step (`ΔG_task > 0`) moves forward smoothly when paired on one {{term:enzyme-atp|enzyme}} with `ATP` splitting (`−30.5 kJ/mol`).',
    workedExample: {
      title: 'Trapping Glucose Inside a Cell With ATP',
      problem: 'Tagging glucose with a phosphate costs +14.0 kJ/mol (uphill). Splitting ATP releases −30.5 kJ/mol (downhill). What is the combined ΔG_net?',
      steps: [
        { expression: 'ΔG_net = (+14.0) + (−30.5) kJ/mol', explanation: 'The enzyme hexokinase links both steps into one single handoff.' },
        { expression: 'ΔG_net = −16.5 kJ/mol (downhill!)', explanation: 'Because the total sum is negative, the coupled reaction runs forward reliably.' },
      ],
      takeaway: 'Enzymes never break physics—they pair an uphill job with a bigger ATP drop so total energy still runs downhill.',
    },
    professorNoteTitle: 'Busy Active Sites and Why Extreme Heat Breaks Enzymes',
    professorNoteFormula: 'Rate levels off at V_max when all active sites are full',
    professorNoteBody:
      'Enzyme speed rises with substrate concentration until every active-site pocket is busy at once—just like supermarket checkout lanes hitting full capacity. Because each 3D pocket is held in shape by gentle hydrogen bonds and water-avoiding folds, mild warmth speeds collisions, whereas fevers above 42 °C shake the fold apart (denaturation) and shut catalysis down.',
    professorNoteValidity:
      'Optimal temperature matches habitat: human enzymes peak near 37 °C, while hot-spring bacteria build extra salt bridges to stay folded at 80 °C.',
    practiceTitle: 'Check Whether ATP Can Pay an Uphill Step',
    practicePrompt:
      'Building glutamine from glutamate and ammonia requires `+14.5 kJ/mol` (uphill). When an enzyme couples that step to splitting one `ATP` (`−30.5 kJ/mol`), what is the **net energy change** `ΔG_net` in `kJ/mol`?',
    mathInput: {
      prompt: 'Enter net ΔG_net (include the minus sign):',
      correctAnswer: -16,
      tolerance: 0.2,
      unit: 'kJ/mol',
      hint: 'Add +14.5 and −30.5 together (14.5 − 30.5).',
      explanation: 'Spot on! +14.5 + (−30.5) = −16.0 kJ/mol—negative means the coupled reaction proceeds smoothly!',
      misconceptions: [
        { value: '16', feedback: 'Check the sign! −30.5 outweighs +14.5, making the net change −16 kJ/mol (energy-releasing).' },
        { value: '45', feedback: 'One step costs +14.5 while ATP releases −30.5—add them with their signs (+14.5 − 30.5)!' },
      ],
    },
    quizTitle: 'Why High Fever Turns Dangerous Above 42 °C',
    quizPrompt: 'Warming human cells from 25 °C to 37 °C speeds metabolism up, yet a core fever above 42 °C quickly threatens life.',
    quizQuestion: 'What happens to vital enzymes when temperature climbs too high?',
    quizOptions: [
      {
        id: 'denature',
        label: 'Excess heat shakes apart weak bonds holding the enzyme’s 3D active site, unfolding it so reactants no longer fit',
        isCorrect: true,
        feedback: 'Correct! Once thermal motion unfolds (denatures) the active-site pocket, catalytic speed collapses across essential pathways.',
      },
      {
        id: 'consumed',
        label: 'High heat turns enzymes into sugar so they get eaten up in one reaction',
        isCorrect: false,
        feedback: 'Enzymes are amino-acid proteins, not sugars, and catalysts are unfolded by heat rather than consumed into product.',
      },
      {
        id: 'freeze-atp',
        label: 'Heat freezes ATP solid inside the cytoplasm',
        isCorrect: false,
        feedback: 'ATP remains dissolved in water; protein unfolding and leaky membranes are the real danger of overheating.',
      },
      {
        id: 'cellulose',
        label: 'Heat turns human enzymes into rigid plant cell walls',
        isCorrect: false,
        feedback: 'Proteins unfold into tangled chains when overheated (like a cooked egg white), never into plant cellulose.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Enzyme Rate Assays & X-Ray Protein Structures',
      whatItEstablishes: 'Optical rate assays and atomic X-ray crystal structures show enzymes clasping and straining reactant bonds inside complementary active sites.',
      whatRemainsUncertain: 'Designing brand-new synthetic enzymes from scratch that match natural catalytic speeds remains a cutting-edge protein engineering goal.',
      analogyLimit: 'An enzyme is more flexible than a rigid metal "lock and key"—it flexes snugly around the substrate (induced fit) as bonds rearrange.',
      sources: [
        {
          citation: 'Nelson, D. L. & Cox, M. M. (2021). Lehninger Principles of Biochemistry, 8th ed., Ch. 6: Enzymes.',
          institutionOrJournal: 'Macmillan Learning',
          url: 'https://www.macmillanlearning.com/college/us/product/Lehninger-Principles-of-Biochemistry/p/1319228003',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Activation Energy & Catalysts',
        bridgeTitle: 'Enzymes Follow Chemical Reaction Kinetics',
        explanation: 'Biological enzymes lower activation barriers by the exact physical principles studied in chemical kinetics.',
        targetLessonId: 'chem-c-6-2',
      },
    ],
  }),

  MODEL_LESSON_B2_2,

  buildBiologyLesson({
    id: 'bio-c-2-3',
    unitId: 'bio-u2',
    courseCode: 'B2.3',
    title: 'How a Bean Sprouts in Total Darkness',
    subtitle: 'Why a tall cupboard sprout actually weighs LESS dry than the tiny seed it started from',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-7 · Cellular Respiration',
    centralQuestion: 'A bean buried in a pitch-dark cupboard grows a 15 cm stem in a week—did its dry organic mass go up, stay flat, or go down?',
    interactionSummary: 'Predict oven-dried mass changes in dark-sprouted versus sunlit bean seedlings across 5-seed replicate groups.',
    observableOutcome: 'Distinguish water-swollen fresh weight from dry carbon mass and explain why dark germination loses dry mass via cellular respiration.',
    prerequisiteIds: ['bio-c-2-2'],
    prerequisites: ['Carbon mass balance and photosynthesis (B2.2)'],
    learningObjectives: [
      'Separate wet mass (absorbed water) from oven-dried organic mass in growing plants',
      'Explain why dark-grown sprouts lose dry mass as mitochondria respire stored seed starch into CO₂',
      'Compute remaining dry mass from initial seed reserves and respiratory carbon loss',
    ],
    investigateTitle: 'Weigh Dark-Grown vs. Sunlit Bean Seedlings',
    investigatePrompt:
      'Starting from `0.40 g` dry bean seeds, compare 7-day sprouts grown in pitch darkness against sprouts in bright sun. Predict what {{term:photosynthesis-respiration|cellular respiration}} does to **oven-dried mass** in the dark!',
    investigateCallout:
      'Surprise: the 15 cm dark sprout is heavy with water (`2.6 g` wet), yet oven-drying proves its dry mass **dropped** from `0.40 g` to `0.27 g` as stored starch burned into `CO₂`!',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'bean-dark-photo',
      experimentTitle: '7-Day Common Bean Dry-Mass Budget (0.40 g Starting Seeds)',
      dataKind: 'simulated-model',
      dataSourceNote: 'Calibrated to plant physiology germination dry-mass labs (n = 5 beans per group).',
      question: 'Compared to the 0.40 g starting dry seed, what is the FINAL DRY MASS of a tall 7-day dark-grown sprout?',
      predictionOptions: [
        {
          id: 'gains-dry',
          label: 'Dry mass rises above 0.40 g because it grew a 15 cm stem and roots',
          isSupported: false,
          feedback: 'Water swelled the cells tall, but with zero light for photosynthesis, cellular respiration vented carbon out as CO₂.',
        },
        {
          id: 'loses-dry',
          label: 'Dry mass DROPS below 0.40 g (~0.27 g) because cellular respiration burned seed starch into CO₂ for ATP',
          isSupported: true,
          feedback: 'Supported! Without light to fix new CO₂, building a stem from stored seed starch costs respiratory CO₂ loss.',
        },
        {
          id: 'same-dry',
          label: 'Dry mass stays 0.40 g because seed starch reshapes into stem with zero loss',
          isSupported: false,
          feedback: 'Making ATP to power cell growth oxidizes roughly a third of the seed’s starch into escaping CO₂ gas.',
        },
      ],
      metricLabel: 'Final Dry Mass per Seedling',
      unit: 'g',
      treatments: [
        {
          id: 'seed-baseline',
          label: 'Day 0 Dry Seeds (Baseline Control)',
          isControl: true,
          setupSummary: '5 dormant bean seeds oven-dried before watering.',
          replicates: [0.39, 0.41, 0.40, 0.38, 0.42],
          unit: 'g',
          modelPrediction: 0.40,
          interpretation: 'Starting starch and protein packed into the seed by its parent plant.',
        },
        {
          id: 'dark-7d',
          label: 'Wet + Pitch Darkness (7 Days)',
          setupSummary: '15 cm pale sprouts (2.6 g fresh weight before drying).',
          replicates: [0.26, 0.28, 0.25, 0.29, 0.27],
          unit: 'g',
          modelPrediction: 0.27,
          interpretation: 'Lost ~32% of dry mass! Seed starch powered ATP via respiration, venting 0.13 g as CO₂ + H₂O.',
        },
        {
          id: 'light-7d',
          label: 'Wet + Bright Sunlight (7 Days)',
          setupSummary: 'Sturdy 8 cm green seedlings with open leaves.',
          replicates: [0.54, 0.58, 0.52, 0.56, 0.55],
          unit: 'g',
          modelPrediction: 0.55,
          interpretation: 'Once green leaves opened on Day 4, CO₂ fixation outpaced respiration (+38% net gain).',
        },
      ],
      revisionPrompt:
        'Why did the dark sprout grow nearly TWICE as tall (15 cm vs. 8 cm) on less dry mass? Underground, racing upward to find sunlight before starch runs out is life or death!',
      analogyLimit:
        'Unlike a passive lunchbox, bean cotyledons actively digest their own starch with amylase enzymes and turn green once they break into daylight.',
    },
    explainTitle: 'Plants Respire 24 Hours a Day',
    explainPrompt:
      'Beginners often think "animals respire and plants only photosynthesize." In truth, plants run {{term:photosynthesis-respiration|cellular respiration}} nonstop day and night—and only add photosynthesis when light hits green leaves!',
    formulaEquation: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ (lost to air) + 6 H₂O + ~30 ATP',
    formulaCaption: 'Mitochondrial respiration turns stored seed glucose into {{term:enzyme-atp|ATP}} for growth while breathing carbon out as `CO₂`.',
    workedExample: {
      title: 'Accounting for Wet vs. Dry Weight',
      problem: 'A 7-day dark sprout weighs 2.60 g fresh out of damp soil, but only 0.27 g after gentle oven-drying. How much of its fresh weight was absorbed liquid water?',
      steps: [
        { expression: 'm_water = 2.60 g − 0.27 g = 2.33 g water', explanation: 'Subtract oven-dried organic solids from fresh weight.' },
        { expression: 'Water % = (2.33 / 2.60) × 100% ≈ 90% water!', explanation: 'Nine-tenths of the tall pale stem is water inflating elongated vacuoles.' },
      ],
      takeaway: 'Fresh weight mostly tracks water intake; dry weight reveals whether an organism gained or spent carbon.',
    },
    professorNoteTitle: 'Net Carbon Gain Equals Fixation Minus Respiration',
    professorNoteFormula: 'Δm_dry = m_fixed(light) − m_respired(24h)',
    professorNoteBody:
      'Underground germination is a race against a shrinking carbon bank account: cells absorb water to stretch upward rapidly while mitochondria oxidize stored starch to pay ATP construction bills. Only after green leaves unfold above soil and cross the light compensation point does daytime CO₂ capture exceed 24-hour respiratory CO₂ release.',
    professorNoteValidity:
      'Applies to starch- and oil-storing seeds alike; sealing dark sprouts with a CO₂ sensor directly records rising CO₂ and falling O₂.',
    practiceTitle: 'Track the Dry Carbon Budget of a Dark Sprout',
    practicePrompt:
      'A large lima bean seed starts with `0.85 g` of dry organic mass. Over 8 days in a dark drawer, cellular respiration oxidizes `0.25 g` of its stored starch into escaping `CO₂` and `H₂O` to power stem growth. What **final dry mass** remains in the sprout?',
    mathInput: {
      prompt: 'Enter remaining dry mass in grams:',
      correctAnswer: 0.6,
      acceptedAnswers: ['0.6', '0.60'],
      tolerance: 0.02,
      unit: 'g',
      hint: 'Subtract the 0.25 g respired away from the 0.85 g starting dry seed mass (zero photosynthesis occurs in darkness).',
      explanation: 'Exactly! 0.85 g − 0.25 g = 0.60 g of dry organic matter reshaped into roots, stem, and remaining seed leaves.',
      misconceptions: [
        { value: '1.1', feedback: 'In total darkness zero CO₂ is fixed, so the 0.25 g respired into gas is subtracted (0.85 − 0.25), not added!' },
      ],
    },
    quizTitle: 'A Bean Left in the Dark for Four Weeks',
    quizPrompt: 'Suppose you keep watering the dark cupboard bean and add mineral fertilizer, but never give it light.',
    quizQuestion: 'What happens after 3–4 weeks?',
    quizOptions: [
      {
        id: 'starves',
        label: 'It exhausts its stored seed starch, stops growing, and dies once respiration uses up its carbon reserves',
        isCorrect: true,
        feedback: 'Correct! Water and mineral salts supply zero carbon or energy—without light to fix CO₂, the sprout runs out of fuel.',
      },
      {
        id: 'fertilizer-food',
        label: 'Its roots eat the mineral fertilizer in place of sugar and grow bean pods in the dark',
        isCorrect: false,
        feedback: 'Plant fertilizer holds mineral ions (N, P, K), not organic sugar fuel; bean plants cannot replace photosynthesis with fertilizer.',
      },
      {
        id: 'shrink-seed',
        label: 'Itpacks itself neatly back into a hard dry seed to wait another year',
        isCorrect: false,
        feedback: 'Once sprouted, stem growth cannot reverse or recapture the CO₂ already breathed out.',
      },
      {
        id: 'water-energy',
        label: 'It switches to splitting water pressure into sugar without light',
        isCorrect: false,
        feedback: 'Water has no carbon and cannot supply the energy needed to reduce CO₂.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Dry-Mass Germination & Gas-Sensor Benchmarks',
      whatItEstablishes: 'Oven-dry mass curves and sealed CO₂/O₂ gas sensors confirm 25–40% dry-mass loss during dark seedling emergence.',
      whatRemainsUncertain: 'How seeds fine-tune starch burn rates across fluctuating night soil temperatures varies substantially by crop variety.',
      analogyLimit: 'Mitochondria do not "burn" sugar with open flame—electrons step down protein chains gently so ~38% of released energy is saved as ATP.',
      sources: [
        {
          citation: 'Bewley, J. D. et al. (2013). Seeds: Physiology of Development, Germination and Dormancy, 3rd ed.',
          institutionOrJournal: 'Springer',
          url: 'https://link.springer.com/book/10.1007/978-1-4614-4693-4',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Light Switches in Seedlings',
        bridgeTitle: 'How One Flash of Sunlight Flips Growth Mode',
        explanation: 'In Unit 5 you will see the exact light-sensing switch that tells a pale sprout it finally broke out of the dirt.',
        targetLessonId: 'bio-c-5-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-2-4',
    unitId: 'bio-u2',
    courseCode: 'B2.4',
    badgeLabel: 'Mystery Case',
    title: 'Ghost Pipe & Underground Fungal Carbon Highways',
    subtitle: 'How a pure-white woodland flower thrives with zero chlorophyll by tapping tree-root fungi',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-5 · HS-LS2-3 · Mycoheterotrophy',
    centralQuestion: 'Ghost Pipe (Monotropa uniflora) is a pure waxy-white flowering plant on dark forest floors with zero green chlorophyll—where does it get its carbon?',
    interactionSummary: 'Inspect Ghost Pipe and its fungal root sheath, weigh rotting-leaf vs. living-tree hypotheses, and run the ¹⁴CO₂ canopy tracer test.',
    observableOutcome: 'Use isotope-tracing evidence to distinguish direct litter decay from tapping mycorrhizal fungi connected to living trees.',
    prerequisiteIds: ['bio-c-2-2', 'bio-c-2-3'],
    prerequisites: ['Isotope carbon tracing and respiration (B2.2–B2.3)'],
    learningObjectives: [
      'Explain why a white chlorophyll-free plant must import 100% of its organic carbon',
      'Compare two plausible forest-floor carbon sources (dead leaf litter vs. living tree roots via fungi)',
      'Compute carbon flow along a tree → mycorrhizal fungus → Ghost Pipe chain',
    ],
    investigateTitle: 'Solve the Pure-White Forest Flower Mystery',
    investigatePrompt:
      'Ghost Pipe blooms pure white in deep shade with zero chlorophyll, its roots wrapped in {{term:ecology-decomposers|fungal hyphae}}. Inspect the clues, then switch to **Test Hypotheses** to trace where its {{term:photosynthesis-respiration|photosynthetic}} sugar really originates!',
    investigateCallout:
      'Even a ghost-white plant still runs on sunlight—it siphons sugars underground from mycorrhizal fungi trading with nearby green maple and beech trees!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'bracket-fungus-photo',
      specimenTitle: 'Forest-Floor Fungal Network & Ghost Pipe Carbon Mystery',
      dataKind: 'direct-measurement',
      scaleLabel: 'Woodland Floor · Root Hyphae & ¹⁴CO₂ Isotope Tracing',
      caption: 'Underground fungal threads weave around both decaying leaves and living tree roots.',
      hotspots: [
        {
          id: 'no-chl',
          label: 'Zero Chlorophyll Stems',
          xPct: 52,
          yPct: 36,
          scaleNote: 'Pure white waxy flower stalks',
          observation: 'Zero chlorophyll a or b; stems release CO₂ even at midday.',
          biologicalRole: 'Must import 100% of its sugar carbon from outside.',
        },
        {
          id: 'mycelium',
          label: 'Fungal Root Mantle',
          xPct: 52,
          yPct: 68,
          scaleNote: 'Russula fungal threads wrap every root',
          observation: 'Dense fungal hyphae bridge Ghost Pipe roots into surrounding forest soil.',
          biologicalRole: 'Could either digest rotting leaves OR pipe fresh sugar from nearby green trees.',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A (rotting leaves) and Hypothesis B (living trees via fungi) fit the initial forest sighting. Choose one, then run the decisive isotope tracer!',
      explanations: [
        {
          id: 'saprotroph',
          label: 'Hypothesis A: Rotting-leaf feeder — the root fungus digests dead autumn leaves',
          summary: 'Predicts labeling a nearby green tree with ¹⁴CO₂ will NOT send labeled sugar into Ghost Pipe.',
          consistentWithInitialData: true,
        },
        {
          id: 'mycoheterotroph',
          label: 'Hypothesis B: Tree-network tapper — the fungus pipes fresh sugar from living canopy trees',
          summary: 'Predicts feeding ¹⁴CO₂ to a neighboring tree canopy will show up inside bagged Ghost Pipe stems within days.',
          consistentWithInitialData: true,
        },
        {
          id: 'moonlight',
          label: 'Hypothesis C: Moonlight photosynthesis using white wax',
          summary: 'Ruled out because Ghost Pipe vents net CO₂ under all light conditions.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'tree-tracer',
          label: 'Feed ¹⁴CO₂ gas to a nearby canopy tree (with Ghost Pipe bagged off) and check Ghost Pipe sap 5 days later',
          whatItMeasures: 'Underground carbon flow from living tree leaves → fungus → Ghost Pipe.',
          observedOutcome: 'Strong ¹⁴C-labeled sugar appears inside Ghost Pipe stems within 5 days!',
          distinguishes: true,
          interpretation: 'Decisive! Erik Björkman’s 1960 tracer experiment proved Ghost Pipe taps tree-partnered mycorrhizal fungi (Hypothesis B).',
        },
        {
          id: 'measure-height',
          label: 'Measure stem heights of 30 Ghost Pipe plants',
          whatItMeasures: 'Plant size.',
          observedOutcome: 'Stems average 15 cm tall.',
          distinguishes: false,
          interpretation: 'Height alone cannot tell rotting-leaf carbon from living-tree carbon.',
        },
        {
          id: 'count-seeds',
          label: 'Count dust-like seeds inside dry Ghost Pipe pods',
          whatItMeasures: 'Seed output.',
          observedOutcome: 'Thousands of tiny seeds per pod.',
          distinguishes: false,
          interpretation: 'Shows seedlings start tiny, but leaves the fungus’s carbon source untested.',
        },
      ],
      analogyLimit:
        'Calling Ghost Pipe a "cheater" is vivid shorthand, but plants have no motives—natural selection simply favored losing costly chlorophyll where shady forest fungi offered abundant sugar.',
    },
    explainTitle: 'The Underground Sugar-for-Minerals Trade',
    explainPrompt:
      'Healthy forest trees trade `10–20%` of their sunlit sugar to partner fungi (mycorrhizae) in exchange for scarce soil phosphorus and nitrogen—and Ghost Pipe plugs straight into that living fungal pipeline!',
    formulaEquation: 'Air CO₂ → Tree Leaf → Tree Root → Mycorrhizal Fungus → Ghost Pipe',
    formulaCaption: 'Isotope tracing proves every non-green organism on the forest floor still runs on {{term:photosynthesis-respiration|photosynthesis}}.',
    workedExample: {
      title: 'Tree Sugar Traded Underground',
      problem: 'A mature sugar maple fixes 400 g of glucose on a sunny July day and trades 15% of it to its root mycorrhizal fungi. How many grams of glucose enter the fungal network that day?',
      steps: [
        { expression: 'Fungal share = 400 g × 0.15', explanation: 'Multiply daily glucose fixed by the 15% underground trade fraction.' },
        { expression: '60 g of glucose per day', explanation: 'Enough solar-made sugar from one tree to feed meters of fungal threads and nearby Ghost Pipe clumps!' },
      ],
      takeaway: 'Look beneath any forest and you find an underground market trading sunlit carbon for rock minerals.',
    },
    professorNoteTitle: 'How Isotope Signatures Unmask Soil Diets',
    professorNoteFormula: 'm_fungal = f_trade × m_photosynthesis',
    professorNoteBody:
      'Because forest soil tangles tree-partnered fungi and wood-rotting fungi together at microscopic scales, digging up roots cannot tell who feeds whom. Combining canopy ¹⁴CO₂ / ¹³CO₂ pulse-chase experiments with natural carbon-13 and nitrogen-15 ratios reveals cleanly which woodland orchids and Ghost Pipes tap living tree fungi versus rotting wood.',
    professorNoteValidity:
      'Roughly 400+ flowering plant species (including Ghost Pipe and coralroot orchids) live as full mycoheterotrophs worldwide.',
    practiceTitle: 'Calculate Daily Sugar Traded to Root Fungi',
    practicePrompt:
      'On a bright summer day, a beech tree fixes `250 g` of sugar in its canopy leaves and exports `20%` of that sugar down to its mycorrhizal root fungi. How many **grams of sugar** does that single tree feed into the underground fungal network that day?',
    mathInput: {
      prompt: 'Enter sugar exported to root fungi:',
      correctAnswer: 50,
      tolerance: 0.2,
      unit: 'g',
      hint: 'Compute 20% of 250 g (250 × 0.20).',
      explanation: '50 grams of pure sunlit sugar delivered underground in one day by a single canopy tree!',
      misconceptions: [
        { value: '200', feedback: '200 g (80%) stays with the tree; 20% of 250 g is 250 × 0.20 = 50 g exported to the fungi!' },
      ],
    },
    quizTitle: 'Predict What Clear-Cutting Canopy Trees Does to Ghost Pipe',
    quizPrompt: 'Loggers cut down every living canopy tree around a Ghost Pipe patch, leaving plenty of dead stumps and thick rotting leaves on the ground.',
    quizQuestion: 'Based on the ¹⁴CO₂ tracer discovery, what happens to the Ghost Pipe patch over the next two summers?',
    quizOptions: [
      {
        id: 'thrive',
        label: 'Ghost Pipe grows twice as big because direct sunshine now reaches it',
        isCorrect: false,
        feedback: 'Ghost Pipe has zero chlorophyll to use sunshine, and hot sun dries out its delicate forest-floor stems.',
      },
      {
        id: 'vanish',
        label: 'Ghost Pipe disappears because its partner Russula fungi depend on living tree roots for sugar rather than dead leaves',
        isCorrect: true,
        feedback: 'Correct! Killing the living host trees shuts off the phloem sugar supply to the mycorrhizal fungus that feeds Ghost Pipe.',
      },
      {
        id: 'turn-green',
        label: 'Ghost Pipe switches its deleted chlorophyll genes back on within a week',
        isCorrect: false,
        feedback: 'Ghost Pipe permanently lost functional photosynthesis genes millions of years ago and cannot turn green.',
      },
      {
        id: 'eat-logs',
        label: 'Ghost Pipe turns into a mushroom and digests the tree stumps directly',
        isCorrect: false,
        feedback: 'Ghost Pipe is a flowering plant tied specifically to tree-partnered fungi, not a wood-digesting mushroom.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: '¹⁴CO₂ Canopy Pulse-Chase & Root DNA Barcoding',
      whatItEstablishes: 'Björkman’s 1960 ¹⁴C tracer trial and modern fungal DNA sequencing confirm Ghost Pipe draws carbon exclusively via tree-partnered Russulaceae fungi.',
      whatRemainsUncertain: 'How much net carbon moves from one green tree to another green tree through shared fungi remains hotly debated in forest ecology.',
      analogyLimit: 'Fungal networks are trading partners driven by chemical gradients, not altruistic "forest telephones."',
      sources: [
        {
          citation: 'Björkman, E. (1960). Monotropa hypopitys L. — an epiparasite on tree roots.',
          institutionOrJournal: 'Physiologia Plantarum',
          url: 'https://onlinelibrary.wiley.com/doi/10.1111/j.1399-3054.1960.tb08034.x',
        },
        {
          citation: 'Bidartondo, M. I. (2005). The evolutionary ecology of myco-heterotrophy.',
          institutionOrJournal: 'New Phytologist',
          url: 'https://nph.onlinelibrary.wiley.com/doi/10.1111/j.1469-8137.2005.01429.x',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Forest Food Webs',
        bridgeTitle: 'Every Trophic Link Traces Back to Producers',
        explanation: 'In Unit 8 we measure how energy steps down 10× at each link of woodland food webs.',
        targetLessonId: 'bio-c-8-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-2-5',
    unitId: 'bio-u2',
    courseCode: 'B2.5',
    title: 'Rising Bread Dough & Steaming Compost',
    subtitle: 'How yeast fermentation inflates bread without oxygen while microbial breath warms compost heaps',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-7 · Fermentation & Respiration',
    centralQuestion: 'Why does warm bread dough double in size in an hour—and why does a damp pile of autumn leaves steam on a frosty morning?',
    interactionSummary: 'Compare baker’s yeast CO₂ output across boiled, sugar-free, chilled, and warm flasks to test living fermentation.',
    observableOutcome: 'Contrast anaerobic fermentation (2 ATP + CO₂) with aerobic respiration (~30 ATP + heat) using experimental controls.',
    prerequisiteIds: ['bio-c-2-1', 'bio-c-2-3'],
    prerequisites: ['Enzymes, ATP, and cellular respiration (B2.1–B2.3)'],
    learningObjectives: [
      'Interpret negative controls (boiled yeast and sugar-free water) in a gas-collection experiment',
      'Compare ATP yield per glucose with oxygen (~30 ATP) versus anaerobic fermentation (2 ATP)',
      'Connect steaming compost piles to metabolic heat released when microbes respire leaf carbon',
    ],
    investigateTitle: 'Measure Baker’s Yeast Gas Across Four Controls',
    investigatePrompt:
      'Baker’s yeast is a living single-celled fungus. Predict which flasks collect the most `CO₂` gas in 30 minutes across boiled, sugar-free, cold (`8 °C`), and warm (`35 °C`) {{term:photosynthesis-respiration|fermentation}} trials!',
    investigateCallout:
      'Every airy hole inside a slice of bread is a fossil bubble of `CO₂` exhaled by fermenting yeast—and the `0.1 mL` boiled flask proves living {{term:enzyme-atp|enzymes}} do the work!',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'enzyme-atp-svg',
      experimentTitle: 'Baker’s Yeast CO₂ Collected in 30 Minutes (n = 5 flasks/group)',
      dataKind: 'simulated-model',
      dataSourceNote: 'Calibrated to S. cerevisiae fermentation respirometry assays (30 min collection).',
      question: 'Which flask setup produces rapid CO₂ gas—and what does the boiled-yeast flask test?',
      predictionOptions: [
        {
          id: 'warm-sugar',
          label: 'Live yeast + glucose at 35 °C makes abundant CO₂ (~33 mL), while boiled yeast stays near 0 mL',
          isSupported: true,
          feedback: 'Supported! Intact yeast enzymes rapidly ferment sugar at 35 °C, while boiling unfolds enzymes and rules out non-living fizzing.',
        },
        {
          id: 'boiled-fast',
          label: 'Boiled yeast + glucose makes the most gas because boiling speeds up chemistry',
          isSupported: false,
          feedback: 'Boiling at 100 °C permanently unfolds yeast enzymes and ruptures membranes, dropping gas output to ~0 mL.',
        },
        {
          id: 'no-sugar',
          label: 'Live yeast in plain water matches sugar water because yeast turns water into CO₂',
          isSupported: false,
          feedback: 'Water has zero carbon! Without glucose fuel, yeast barely trickles 1.5 mL from tiny internal reserves.',
        },
      ],
      metricLabel: 'CO₂ Gas Collected in 30 min',
      unit: 'mL',
      treatments: [
        {
          id: 'boiled-ctrl',
          label: 'Boiled Yeast + Glucose (Negative Control)',
          isControl: true,
          setupSummary: 'Yeast boiled 5 min, cooled to 35 °C, then mixed with 5% glucose.',
          replicates: [0.0, 0.2, 0.1, 0.0, 0.1],
          unit: 'mL',
          modelPrediction: 0.1,
          interpretation: 'Proves sugar water does not fizz on its own—living enzymes are essential.',
        },
        {
          id: 'no-sugar-ctrl',
          label: 'Live Yeast + Plain Water (No-Fuel Control)',
          setupSummary: 'Living yeast at 35 °C with zero added sugar.',
          replicates: [1.4, 1.8, 1.2, 1.6, 1.5],
          unit: 'mL',
          modelPrediction: 1.5,
          interpretation: 'Confirms exported CO₂ carbon comes from sugar fuel.',
        },
        {
          id: 'cold-sugar',
          label: 'Live Yeast + Glucose at 8 °C (Fridge)',
          setupSummary: 'Living yeast + 5% glucose chilled in a refrigerator.',
          replicates: [4.2, 5.1, 4.6, 4.9, 4.7],
          unit: 'mL',
          modelPrediction: 4.7,
          interpretation: 'Cold slows molecular collisions ~7×—why bakers retard dough overnight in the fridge!',
        },
        {
          id: 'warm-sugar',
          label: 'Live Yeast + Glucose at 35 °C (Warm Proof)',
          setupSummary: 'Cozy proofing warmth with 5% glucose.',
          replicates: [31.5, 34.2, 32.8, 35.1, 33.4],
          unit: 'mL',
          modelPrediction: 33.4,
          interpretation: 'Fast glycolysis + ethanol fermentation inflate dough with CO₂ bubbles.',
        },
      ],
      revisionPrompt:
        'Inside dense dough, oxygen runs out in minutes—so yeast switches to fermentation (2 ATP/glucose) to keep recycling NAD⁺!',
      analogyLimit:
        'Oven baking evaporates the ethanol and heat-kills the yeast, so finished bread preserves bubble pockets from past metabolism.',
    },
    explainTitle: 'The Oxygen Bonus and Why Compost Heats Up',
    explainPrompt:
      'Without oxygen, {{term:photosynthesis-respiration|fermentation}} extracts just `2 ATP` per glucose (leaving most energy locked in ethanol or lactate). With oxygen, mitochondria unlock `~30 ATP`—and release ~60% of glucose energy as gentle warmth!',
    formulaEquation: 'Fermentation: C₆H₁₂O₆ → 2 Ethanol + 2 CO₂ + 2 ATP',
    formulaCaption: 'Yeast trades lower {{term:enzyme-atp|ATP}} per sugar for rapid survival inside oxygen-poor dough.',
    workedExample: {
      title: 'Why Damp Leaf Piles Steam Without Fire',
      problem: 'Aerobic compost microbes trap ~38% of sugar energy in ATP. What happens to the other 62% inside a 1-meter-tall heap of damp leaves?',
      steps: [
        { expression: 'Heat share = 100% − 38% = 62% released as thermal energy', explanation: 'Every glucose oxidized warms the damp leaves slightly.' },
        { expression: 'Big pile = low SA/V ratio → core warms to 55–65 °C!', explanation: 'Thick outer leaf layers insulate the core so microbial body heat builds up.' },
      ],
      takeaway: 'Rising dough and steaming compost are everyday windows into invisible microbial metabolism.',
    },
    professorNoteTitle: 'Recycling NAD⁺ Keeps Glycolysis Running',
    professorNoteFormula: 'Pyruvate → Ethanol + CO₂ (Yeast)  |  Pyruvate → Lactate (Muscle)',
    professorNoteBody:
      'Splitting glucose into two pyruvates nets 2 ATP quickly, but uses up the cell’s small pool of NAD⁺ electron carriers. When oxygen is scarce—inside bread dough or sprinting human muscle—fermentation hands electrons back to pyruvate (making ethanol + CO₂ in yeast, or lactate in muscle) solely to free up NAD⁺ so those 2 fast ATPs keep flowing.',
    professorNoteValidity:
      'Baker’s yeast peaks near 32–37 °C; compost heaps above 50 °C shift to heat-loving bacteria with reinforced enzymes.',
    practiceTitle: 'Compare Warm Proofing Against Fridge Proofing',
    practicePrompt:
      'In the experiment above, chilled yeast at `8 °C` collected `4.7 mL` of `CO₂` in 30 minutes, while warm yeast at `35 °C` collected `32.9 mL` in one flask. How many **times faster** was `CO₂` production at `35 °C` than at `8 °C`?',
    mathInput: {
      prompt: 'Enter the speed ratio (32.9 ÷ 4.7):',
      correctAnswer: 7,
      tolerance: 0.15,
      unit: '×',
      hint: 'Divide 32.9 mL by 4.7 mL.',
      explanation: '7× faster! Warming from fridge temperature (8 °C) to cozy proofing temperature (35 °C) multiplies enzymatic fermentation rate sevenfold.',
      misconceptions: [
        { value: '28.2', feedback: '28.2 mL is the volume difference (32.9 − 4.7)—divide 32.9 by 4.7 to find the speed multiplier!' },
      ],
    },
    quizTitle: 'Diagnose a Flat Loaf of Bread',
    quizPrompt: 'A home baker stirs yeast into near-boiling water (95 °C) before adding flour and sugar. Two hours later, the dough is completely flat.',
    quizQuestion: 'Which control flask from your experiment explains why the dough failed to rise?',
    quizOptions: [
      {
        id: 'denatured',
        label: 'Like the boiled negative control (0.1 mL), 95 °C water unfolded the yeast’s enzymes and killed the cells before CO₂ could form',
        isCorrect: true,
        feedback: 'Correct! Boiling temperatures denature yeast enzymes permanently, stopping fermentation cold.',
      },
      {
        id: 'oxygen',
        label: 'Hot water drove out dissolved oxygen, and yeast cannot make CO₂ without oxygen',
        isCorrect: false,
        feedback: 'Yeast fermentation is anaerobic—it makes abundant CO₂ bubbles specifically without oxygen!',
      },
      {
        id: 'sugar-gone',
        label: '95 °C water turned the flour’s sugar into solid granite',
        isCorrect: false,
        feedback: 'Sugars stay intact in hot water; only the living yeast proteins were destroyed.',
      },
      {
        id: 'fridge-needed',
        label: 'Yeast only releases CO₂ gas below 10 °C',
        isCorrect: false,
        feedback: 'Warm 35 °C yeast produced 7× more CO₂ than 8 °C chilled yeast.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Pasteur Fermentation Controls & Gas Respirometry',
      whatItEstablishes: 'Louis Pasteur’s boiled-broth controls and modern CO₂ sensors prove fermentation requires living enzymatic cells.',
      whatRemainsUncertain: 'Wild sourdough starter communities blend dozens of yeast and lactic-acid bacterial strains whose flavor partnerships vary from kitchen to kitchen.',
      analogyLimit: 'Calling fermentation "wasteful" ignores speed: per gram of enzyme, glycolysis out-sprints mitochondria when sugar is plentiful.',
      sources: [
        {
          citation: 'Barnett, J. A. (2003). Beginnings of microbiology and biochemistry: the contribution of yeast research.',
          institutionOrJournal: 'Microbiology / PubMed',
          url: 'https://pubmed.ncbi.nlm.nih.gov/12634325/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Domestication & Leavened Bread',
        bridgeTitle: 'How Wild Yeast Reshaped Human Kitchens',
        explanation: 'Early farmers harnessed wild yeast fermentation thousands of years before microscopes revealed the living cells inside dough.',
        targetLessonId: 'bh-c-8-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-2-6',
    unitId: 'bio-u2',
    courseCode: 'B2.6',
    title: 'Why Leaves Look Green & Turn Gold in Autumn',
    subtitle: 'How chlorophyll absorbs red and blue wavelengths—and why trees salvage green pigments before frost',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-5 · Light Absorption & Pigments',
    centralQuestion: 'If sunlight contains a full rainbow of colors, why do healthy summer leaves look bright green—and why do sugar maples blaze gold and crimson every October?',
    interactionSummary: 'Inspect chloroplast pigments in living leaf cells and trace which light wavelengths drive photosynthesis versus bounce to your eyes.',
    observableOutcome: 'Explain leaf color from selective wavelength absorption (blue ~450 nm and red ~660 nm) and autumn nitrogen recycling.',
    prerequisiteIds: ['bio-c-2-2', 'bio-c-2-5'],
    prerequisites: ['Chloroplasts (Unit 1) and photosynthesis carbon fixation (B2.2)'],
    learningObjectives: [
      'Explain why chlorophyll looks green: absorbing blue and red light strongly while reflecting/transmitting green (~550 nm)',
      'Predict why plants grown under pure green light fix far less sugar than under red + blue light',
      'Explain autumn leaf color as active chlorophyll breakdown unmasking yellow carotenoids plus red anthocyanin sunscreens',
    ],
    investigateTitle: 'Inspect Chloroplast Pigments & Reflected Light',
    investigatePrompt:
      'Tap the living chloroplast markers below. Ask a surprisingly counterintuitive question: if a leaf looks green to your eyes, is green light the color **powering** {{term:photosynthesis-respiration|photosynthesis}}—or the leftover light the leaf **bounced away**?',
    investigateCallout:
      'Leaves look green because **chlorophyll** drinks up blue (`~450 nm`) and red (`~660 nm`) photons while reflecting most middle green (`~550 nm`) light back to your eyes!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'plant-cell-micrograph',
      specimenTitle: 'Chloroplast Light Harvesting & Seasonal Pigment Shift',
      dataKind: 'direct-measurement',
      scaleLabel: 'Visible Spectrum: 400 nm (Violet) → 550 nm (Green) → 700 nm (Red)',
      caption: 'Chloroplast discs packed with chlorophyll a/b and yellow-orange carotenoid helper pigments.',
      hotspots: [
        {
          id: 'chl-ab',
          label: 'Chlorophyll a & b (Green)',
          xPct: 54,
          yPct: 38,
          scaleNote: 'Absorbs ~85–90% of blue & red light',
          observation: 'Magnesium-centered pigment rings absorb violet-blue and orange-red photons intensely, reflecting green.',
          biologicalRole: 'Energizes electrons to split H₂O (releasing O₂!) and charge ATP + NADPH for sugar making.',
        },
        {
          id: 'carotenoid',
          label: 'Carotenoid Helpers (Gold)',
          xPct: 35,
          yPct: 48,
          scaleNote: 'Present all summer underneath green',
          observation: 'Yellow-orange pigments (same family as carrots!) absorb blue-green light and quench excess sun glare.',
          biologicalRole: 'Hidden by abundant green chlorophyll in July; unmasked as brilliant gold when chlorophyll is dismantled in October!',
        },
        {
          id: 'anthocyanin',
          label: 'Autumn Vacuole Red Shield',
          xPct: 62,
          yPct: 56,
          scaleNote: 'Dissolved in central vacuole sap',
          observation: 'Sugar maples synthesize red anthocyanins in sunny, chilly October vacuoles while dismantling chlorophyll.',
          biologicalRole: 'Acts as a temporary sunscreen while the tree rescues valuable nitrogen from old leaves back into twigs!',
        },
      ],
      dailyLifePrompt:
        'Look up through a thin maple leaf toward the sky: the glowing yellow-green light passing through is the exact slice of the rainbow its chloroplasts did not absorb.',
      analogyLimit:
        'Deep multi-layered leaves still absorb some green light as photons bounce repeatedly through spongy air spaces—so green light is weakly used, not 0% used.',
    },
    explainTitle: 'Engelmann’s Rainbow Experiment & Autumn Salvage',
    explainPrompt:
      'In 1882, Theodor Engelmann shone a tiny prism rainbow onto a single strand of green algae surrounded by oxygen-seeking bacteria: the bacteria crowded thickest in the **blue** and **red** bands where {{term:photosynthesis-respiration|O₂ release}} peaked!',
    formulaEquation: '% Reflected + Transmitted = 100% − % Absorbed',
    formulaCaption: 'Only absorbed photons can drive {{term:photosynthesis-respiration|photosynthesis}}; reflected wavelengths create the color our eyes see.',
    workedExample: {
      title: 'Comparing Red Light vs. Green Light Absorption',
      problem: 'A thin leaf absorbs 88% of red light (660 nm) but only 15% of green light (550 nm). How much of each color bounces away or passes through unused?',
      steps: [
        { expression: 'Red unused = 100% − 88% = 12%', explanation: 'Nearly nine out of ten red photons power photosynthesis.' },
        { expression: 'Green unused = 100% − 15% = 85%', explanation: 'Most green photons bounce back or pass through—making the leaf look vivid green!' },
      ],
      takeaway: 'Indoor vertical farms glow magenta-purple when engineers use pure red + blue LEDs tailored to chlorophyll’s favorite wavelengths.',
    },
    professorNoteTitle: 'Why Deciduous Trees Dismantle Chlorophyll Before Dropping Leaves',
    professorNoteFormula: 'Chlorophyll (C₅₅H₇₂MgN₄O₅) → 4 Nitrogen atoms rescued per molecule',
    professorNoteBody:
      'Why not drop leaves while they are still green? Every chlorophyll molecule and photosynthesis enzyme is rich in scarce soil nitrogen and magnesium. Before sealing off leaf stems in autumn, a maple tree carefully breaks chlorophyll into colorless pieces and ships >50% of its leaf nitrogen back into branches for next spring’s buds—revealing the yellow carotenoids that were sitting inside chloroplasts all summer!',
    professorNoteValidity:
      'Evergreen needles (spruces, pines) keep tough waxy coats to photosynthesize through mild winter days instead of rebuilding whole canopies yearly.',
    practiceTitle: 'Calculate Reflected & Transmitted Green Light',
    practicePrompt:
      'A spectrometer shines pure `550 nm` green light onto a young spring leaf and measures that `12%` of the photons are absorbed. Assuming `100%` conservation of incoming light, what **percentage** of the green light is reflected or transmitted (making the leaf glow green)?',
    mathInput: {
      prompt: 'Enter percent reflected + transmitted:',
      correctAnswer: 88,
      tolerance: 0.2,
      unit: '%',
      hint: 'Subtract the 12% absorbed fraction from 100%.',
      explanation: 'Exactly! 100% − 12% = 88% of those 550 nm green photons bounce back or shine through to your eyes.',
      misconceptions: [
        { value: '12', feedback: '12% is the absorbed slice—subtract from 100% to find the light reflected and transmitted!' },
      ],
    },
    quizTitle: 'Design a Grow-Light Test for Basil Seedlings',
    quizPrompt: 'Three identical trays of basil receive equal light power under (A) pure blue + red LEDs, (B) full white sunlight LEDs, or (C) pure narrow-band 550 nm green LEDs.',
    quizQuestion: 'Which tray will fix the LEAST sugar and grow slowest?',
    quizOptions: [
      {
        id: 'green-slowest',
        label: 'Tray C (pure 550 nm green LEDs), because chlorophyll reflects and transmits most green photons instead of absorbing them',
        isCorrect: true,
        feedback: 'Correct! Photons that bounce off a leaf cannot energize electrons in chlorophyll, starving Tray C of photosynthetic energy.',
      },
      {
        id: 'green-fastest',
        label: 'Tray C grows fastest because green plants match green light best',
        isCorrect: false,
        feedback: 'A green object looks green precisely because it REJECTS (reflects) green light rather than absorbing it!',
      },
      {
        id: 'red-blue-zero',
        label: 'Tray A dies immediately because leaves cannot absorb red or blue light',
        isCorrect: false,
        feedback: 'Blue (~450 nm) and red (~660 nm) sit right on chlorophyll’s two strongest absorption peaks!',
      },
      {
        id: 'equal',
        label: 'All three trays grow identically because photon color never affects chlorophyll',
        isCorrect: false,
        feedback: 'Engelmann’s spectrum experiment proved photosynthetic O₂ output tracks chlorophyll’s wavelength absorption curve closely.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Action Spectra (Engelmann 1882) & Leaf Spectrophotometry',
      whatItEstablishes: 'Leaf absorption spectra and O₂/CO₂ action spectra match across wavelengths, and nitrogen-15 tracing confirms autumn nutrient resorption into twigs.',
      whatRemainsUncertain: 'Evolutionary debates continue over whether autumn red anthocyanins evolved primarily as photoprotective sunscreens or visual signals to autumn aphids.',
      analogyLimit: 'Chlorophyll is not a solar panel turning light into electricity for wires—it channels photon energy directly into splitting water and charging chemical carriers.',
      sources: [
        {
          citation: 'Lee, D. W. & Gould, K. S. (2002). Why Leaves Turn Red.',
          institutionOrJournal: 'American Scientist',
          url: 'https://www.americanscientist.org/article/why-leaves-turn-red',
        },
        {
          citation: 'Taiz, L. et al. (2015). Plant Physiology and Development, 6th ed., Ch. 7: Photosynthesis: The Light Reactions.',
          institutionOrJournal: 'Oxford University Press',
          url: 'https://global.oup.com/academic/product/plant-physiology-and-development-9781605352558',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Electromagnetic Spectrum & Photons',
        bridgeTitle: 'Photon Energy Sets What Pigments Can Absorb',
        explanation: 'Blue and red visible photons carry just the right quantum energy (E = hf) to boost chlorophyll electrons without snapping covalent bonds like UV does.',
        targetLessonId: 'phys-c-6-7',
      },
    ],
  }),
];
