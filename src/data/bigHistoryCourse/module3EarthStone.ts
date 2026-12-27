import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';
import { BIG_HISTORY_PRACTICE_BY_ID, toBigHistoryMathInput } from './bigHistoryPractice';

const MODEL_LESSON_BH32: Lesson = {
  id: 'bh-c-3-2',
  subjectId: 'bighistory',
  unitId: 'bh-u3',
  track: 'course',
  courseCode: 'BH3.2',
  badgeLabel: 'Model Lesson',
  centralQuestion: 'Do the seashells in these city steps mean the city was once underwater?',
  interactionSummary:
    'Inspect a weathered limestone step photo with clickable fossil & tool-mark hotspots, propose a hypothesis, request Atlanta bedrock & Bedford 1884–1889 quarry records, separate two nested histories, and choose how to test whether the city’s own ground was ever a sea.',
  observableOutcome:
    'Separate where a rock formed (~335 Myr ago Mississippian Indiana sea) from how human transport brought it to an inland city (1884–1889 rail masonry), and identify in-place bedrock as the true test of local paleogeography.',
  prerequisiteIds: ['bh-c-3-1'],
  prerequisites: ['BH3.1 Meteorites & Zircons'],
  title: 'Do the Seashells in These City Steps Mean the City Was Once Underwater?',
  subtitle:
    'You walk up the steps of the Georgia State Capitol in inland Atlanta and spot marine crinoids and ribbed shells locked in the stone. Don’t jump to a single story—investigate two nested histories.',
  durationMinutes: 9,
  difficulty: 'Foundational',
  standardsTag: 'Big History · Unit 3 · Model Investigative Lesson (Geological vs. Human Provenance)',
  learningObjectives: [
    'Observe both biological clues (crinoid rings, brachiopods, ooids) and human clues (sawn corners, tooling grooves) on a single stone step.',
    'Explain why marine fossils in cut masonry prove where the ROCK formed—not where the building’s city stood.',
    'Use geological maps and 19th-century quarry/rail archives to reconstruct two separate histories at two wildly different timescales.',
    'Specify what evidence (in-place local bedrock or deep drill core) actually tests whether a city’s own region was ever beneath a sea.',
  ],
  steps: [
    {
      id: 'bh-c-3-2-s1',
      phase: 'Build & Discover',
      title: 'Examine the Step Before Naming an Explanation',
      prompt:
        'You are standing on the pale stone steps of the Georgia State Capitol in Atlanta—more than 350 kilometers inland from the Atlantic Ocean and ~320 meters above sea level. Click markers 1–4 on this close-up specimen to log what you actually see, then propose a working hypothesis.',
      insightCallout:
        'Great historical investigators separate DIRECT OBSERVATION ("I see marine shell fragments AND a straight sawn corner") from INFERENCE ("this city used to be underwater").',
      widget: {
        type: 'bh-stone-step-lab',
        mode: 'inspect-and-propose',
      },
    },
    {
      id: 'bh-c-3-2-s2',
      phase: 'Request Evidence',
      title: 'Test Both Halves: Local Bedrock vs. Quarry & Rail Archives',
      prompt:
        'Now put your hypothesis on trial. Request the geological and historical records below, state your verdict on the city steps, and choose which evidence would actually test whether Atlanta’s own region was ever beneath an ocean.',
      insightCallout:
        'Watch carefully: if you conclude the city itself was underwater from the steps alone, ask yourself—which piece of evidence actually tells you WHERE the shells lived?',
      widget: {
        type: 'bh-stone-step-lab',
        mode: 'request-and-reconstruct',
      },
    },
    {
      id: 'bh-c-3-2-s3',
      phase: 'Why It Works',
      title: 'Two Nested Histories Inside One Everyday Block',
      prompt:
        'Every quarried building stone combines at least two independent timelines: its geological formation in deep time and its human extraction, transport, and construction in recent centuries. Confusing the two turns real fossils into a false conclusion about local geography.',
      formulaReveal: {
        equation: 'Object History = Formation Provenance (~335 Myr ago, Indiana Sea)  +  Transport Provenance (1884–1889 Rail to Atlanta)',
        caption: 'Marine fossils tell you the rock’s ancient environment; local bedrock maps and shipping ledgers tell you whether the rock formed in place or traveled.',
      },
      workedExample: {
        title: 'Worked Example: Checking Two Timescales Side by Side',
        problem: 'Compare the age of the Salem Limestone fossils (~335 million years) with the age of the Capitol steps in Atlanta (built 1884–1889, ~137 years ago).',
        steps: [
          {
            expression: 'History 1 (Geological): ~335,000,000 yr ago in southern Indiana’s Mississippian sea',
            explanation: 'Crinoids, bryozoans, and rolled calcite ooids accumulated in warm shallow tidal shoals far from Atlanta.',
          },
          {
            expression: 'History 2 (Human): 1884–1889 CE — quarried near Bedford, IN & shipped ~650 km by rail',
            explanation: 'Steam channeling machines and 19th-century railroads moved ~335 Myr-old marine strata onto Atlanta’s ~450–500 Myr-old metamorphic Piedmont gneiss bedrock.',
          },
          {
            expression: 'Scale Ratio: 335,000,000 / 137 ≈ 2.45 million× longer in the ground than on the stairway',
            explanation: 'The fossils are real, the ancient sea is real—but the sea belonged to southern Indiana, not downtown Atlanta’s basement rock!',
          },
        ],
        takeaway: 'Always check whether an object is IN SITU (in place) or TRANSPORTED before assigning its history to the spot where you found it.',
      },
      professorNote: {
        title: 'Stratigraphic Context (In Situ vs. Ex Situ) Across Geology & Archaeology',
        formula: 'Local Paleogeography Test  ⇔  In-Situ Bedrock Outcrop / Deep Drill Core (Not Veneer Masonry)',
        body: 'In both field geology and archaeology, provenance is meaningless without stratigraphic context. Salem ("Indiana") Limestone—a remarkably uniform, freestone-working Mississippian calcarenite—was shipped by rail to build the Georgia State Capitol (1884–1889), the Empire State Building, and the Pentagon. Atlanta itself rests on the Piedmont Province (Atlanta Group biotite gneiss, schist, and amphibolite metamorphosed during Appalachian mountain building ~450–300 Myr ago), whereas Georgia’s Coastal Plain marine sediments begin ~150 km southeast below the Fall Line.',
        dimensionalOrEngineeringNote:
          'Nuance check: The Piedmont’s metamorphic protoliths DID originally include ancient marine sediments >450 Myr ago before deep burial and recrystallization destroyed any shells—so testing Atlanta’s deep ocean history requires studying metamorphic geochemistry in local bedrock, NOT Mississippian fossils in imported Indiana steps!',
      },
      howWeKnow: {
        dataKind: 'archival-record',
        dataLabel: 'Geological Bedrock Mapping + 1884–1889 Capitol & Quarry Archives',
        whatItEstablishes:
          'The Georgia State Capitol’s exterior masonry and steps are Mississippian Salem Limestone (~335 million years old) quarried near Bedford, Indiana and shipped by rail in 1884–1889 onto Atlanta’s fossil-free metamorphic Piedmont bedrock.',
        datingMethod:
          'Mississippian index-fossil dating tied to {{term:radiometric-dating|uranium–lead (U–Pb) volcanic ash beds}} (~335 million years ago) plus dated Georgia State Capitol Commission contracts (1884–1889 CE).',
        whatRemainsUncertain:
          'Without an incised quarry-bench mark on an individual replaced or weathered tread, pinpointing the exact Bedford quarry pit for one specific step requires petrographic micro-facies matching against archived bench samples.',
        competingInterpretations: [
          {
            claim: 'Fossiliferous limestone steps are imported Indiana Salem Limestone resting on local metamorphic Piedmont bedrock',
            supportLevel: 'Strong consensus',
            evidenceSummary: 'Independently confirmed by Georgia Geologic Survey bedrock maps, Indiana Geological Survey petrography, and 1884–1889 Capitol Commission contracts.',
          },
          {
            claim: 'Steps are carved from an in-place local Atlanta seafloor outcrop',
            supportLevel: 'Minority / disputed',
            evidenceSummary: 'Refuted by local Piedmont metamorphic bedrock geology (zero Mississippian limestone in Atlanta) and documentary railroad shipping records.',
          },
        ],
        sources: [
          {
            citation: 'Indiana Geological & Water Survey — Salem Limestone (Indiana Limestone) Stratigraphy & Building Stone History',
            institutionOrJournal: 'Indiana University / IGWS',
            url: 'https://igws.indiana.edu/Limestone',
          },
          {
            citation: 'Higgins, M. W. et al. (1988), The Structure, Stratigraphy, Tectonostratigraphy, and Evolution of the Southernmost Part of the Appalachian Orogen (Atlanta Piedmont Bedrock)',
            institutionOrJournal: 'U.S. Geological Survey Professional Paper 1475',
            url: 'https://doi.org/10.3133/pp1475',
          },
          {
            citation: 'Georgia Archives — State Capitol Construction & Commission Records (1884–1889)',
            institutionOrJournal: 'University System of Georgia / Georgia Archives',
            url: 'https://www.georgiaarchives.org/',
          },
        ],
      },
    },
    {
      id: 'bh-c-3-2-s3-calc',
      phase: 'Your Turn',
      title: BIG_HISTORY_PRACTICE_BY_ID['bh-c-3-2'].title,
      prompt: BIG_HISTORY_PRACTICE_BY_ID['bh-c-3-2'].prompt,
      mathInput: toBigHistoryMathInput(BIG_HISTORY_PRACTICE_BY_ID['bh-c-3-2']),
    },
    {
      id: 'bh-c-3-2-s4',
      phase: 'Apply It',
      title: 'Test the Reasoning in a New City',
      prompt:
        'Suppose you visit a museum in Denver, Colorado (1,600 meters elevation) and notice ammonite fossils embedded in the polished marble floor tiles inside the lobby.',
      quiz: {
        prompt: 'Which question should you answer FIRST before concluding Denver was once under an ocean?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Were those fossil tiles cut from IN-PLACE local Colorado bedrock, or imported from an overseas quarry—and what does local Denver bedrock actually contain?',
            isCorrect: true,
            feedback:
              'Masterful transfer! First distinguish transported building stone from in-place local bedrock. (Fun twist: Denver’s actual local Pierre Shale bedrock DOES hold Cretaceous ammonites from the Western Interior Seaway—but you can only prove that from local outcrops or drill cores, never from lobby tiles!)',
          },
          {
            id: 'b',
            label: 'How many footsteps walk across the lobby floor every Tuesday?',
            isCorrect: false,
            feedback:
              'Foot traffic polishes stone surfaces, but it tells you nothing about where the stone originally formed or what lies beneath the city.',
          },
          {
            id: 'c',
            label: 'Whether the museum’s gift shop also sells fossil replicas',
            isCorrect: false,
            feedback:
              'Gift-shop items are transported commerce—just like imported floor tiles, they cannot establish local paleogeography without in-place geological bedrock evidence.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Everyday Object Capstone',
      bridgeTitle: 'Trace a Limestone Step Across 3 Timescales in the Capstone',
      explanation: 'Combine stellar calcium, Mississippian crinoids, and 1880s railroads inside Lesson BH8.5.',
      targetLessonId: 'bh-c-8-5',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Calcium Carbonate & Acid Fizz Test',
      bridgeTitle: 'Why Limestone Fizzes in Vinegar',
      explanation: 'Connect calcite shell chemistry (CaCO₃) to acid–carbonate reactions in Chemistry.',
      targetLessonId: 'chem-c-6-5',
    },
  ],
  howWeKnow: {
    dataKind: 'archival-record',
    dataLabel: 'Geological Bedrock Mapping + 1884–1889 Capitol & Quarry Archives',
    whatItEstablishes:
      'The Georgia State Capitol’s exterior masonry and steps are Mississippian Salem Limestone (~335 million years old) quarried near Bedford, Indiana and shipped by rail in 1884–1889 onto Atlanta’s fossil-free metamorphic Piedmont bedrock.',
    datingMethod:
      'Mississippian index-fossil dating tied to {{term:radiometric-dating|uranium–lead (U–Pb) volcanic ash beds}} (~335 million years ago) plus dated Capitol Commission contracts (1884–1889 CE).',
    whatRemainsUncertain:
      'Pinpointing the exact individual Bedford quarry bench for one unmarked step tread without micro-facies matching.',
    sources: [
      {
        citation: 'Indiana Geological & Water Survey — Salem Limestone Stratigraphy & Building Stone History',
        institutionOrJournal: 'Indiana University / IGWS',
        url: 'https://igws.indiana.edu/Limestone',
      },
      {
        citation: 'Higgins, M. W. et al. (1988), Southernmost Part of the Appalachian Orogen (Atlanta Bedrock)',
        institutionOrJournal: 'U.S. Geological Survey Professional Paper 1475',
        url: 'https://doi.org/10.3133/pp1475',
      },
    ],
  },
};

export const BH_MODULE_3_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-3-1',
    unitId: 'bh-u3',
    courseCode: 'BH3.1',
    title: 'Meteorites & Zircons: Clocking a 4.54-Billion-Year Planet',
    subtitle: 'Earth’s plate tectonics erased our earliest crust—so how did geochemists measure Earth’s exact birthday?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 3 · Radiometric Chronology',
    centralQuestion: 'If Earth’s oldest rocks have been melted and recycled, how can anyone know Earth is 4.54 billion years old?',
    interactionSummary: 'Inspect Clair Patterson’s lead–lead (Pb–Pb) meteorite isochron and 4.404 Gyr-old Jack Hills zircons to separate rock recycling from planetary formation age.',
    observableOutcome: 'Explain why primitive meteorites and uranium–lead (U–Pb) zircon crystals provide independent, tamper-resistant planetary clocks.',
    prerequisiteIds: ['bh-c-2-5'],
    prerequisites: ['BH2.6 Stainless-Steel Spoon & Gold Ring'],
    learningObjectives: [
      'Explain why uranium–lead (U–Pb) dating inside zircon crystals resists resetting and self-checks for lead loss.',
      'Understand why primitive meteorites preserve Earth’s Solar System starting clock (4.567 Gyr ago).',
      'Read oxygen isotope ratios (δ¹⁸O) in 4.404 Gyr-old Jack Hills zircons as evidence for early liquid water.',
    ],
    investigateTitle: 'Investigate the Missing First Half-Billion Years',
    investigatePrompt:
      'The oldest intact rock formations on Earth’s surface are ~4.03 billion years old (Acasta Gneiss, Canada). Does that mean Earth itself is only 4.03 billion years old, or did earlier crust get recycled? Pick a hypothesis and request the geochemical clock!',
    investigateCallout:
      'Zircon (ZrSiO₄) crystals readily lock uranium into their crystal lattice when they form while rejecting lead—making every crystal a sealed twin hourglass.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'zircon-isochron',
      specimenLabel: 'Patterson Lead–Lead (Pb–Pb) Meteorite Isochron & Jack Hills Zircon Clock',
      dataKind: 'direct-measurement',
      visualCaption: 'Iron meteorites, stony chondrites, and modern Earth ocean sediments all fall on a single 4.55 Gyr straight isochron line.',
      initialObservation:
        'No intact continental rock slab older than ~4.03 billion years has been found on Earth’s dynamic surface.',
      hypotheses: [
        {
          id: 'earth-is-4-0',
          label: 'Hypothesis A: Earth Formed 4.03 Billion Years Ago',
          summary: 'The oldest surviving rock outcrop directly dates the birth of our planet.',
        },
        {
          id: 'older-recycled',
          label: 'Hypothesis B: Earth Is ~4.54 Gyr Old & Recycled Earlier Crust',
          summary: 'Earth formed alongside primitive meteorites (~4.567 Gyr ago), and plate tectonics destroyed most Hadean crust except tough zircon grains.',
        },
      ],
      evidenceRecords: [
        {
          id: 'sediment-thickness',
          label: 'Measure total thickness of Grand Canyon sedimentary layers',
          sourceType: 'direct-measurement',
          summary: 'Exposed layers span ~1.75 billion years back to Vishnu Schist.',
          finding: 'Incomplete! Sedimentary stacks only record local deposition intervals and contain vast missing erosion gaps (unconformities).',
          discriminates: false,
        },
        {
          id: 'patterson-isochron-zircons',
          label: 'Patterson (1956) Meteorite Pb–Pb Isochron + Jack Hills 4.404 Gyr Zircons',
          sourceType: 'direct-measurement',
          datingMethod: '²³⁸U→²⁰⁶Pb (4.468 Gyr half-life) & ²³⁵U→²⁰⁷Pb (0.704 Gyr half-life) dual mass spectrometry',
          summary: 'Canyon Diablo iron meteorite sets initial Solar System lead ratios; chondrites and Earth ocean sediments align along a 4.55 ± 0.05 Gyr isochron, and microscopic Jack Hills zircons in Western Australia clock 4.404 Gyr ago with elevated oxygen-18 ratios (δ¹⁸O) showing cool liquid water.',
          finding: 'Decisive! Earth’s lead isotopes lie directly on the 4.55 Gyr Solar System meteorite isochron, and 4.404 Gyr zircons prove solid crust and liquid water existed 370 Myr BEFORE the oldest surviving intact rock slab.',
          discriminates: true,
          supportsHypothesisId: 'older-recycled',
          refutesHypothesisId: 'earth-is-4-0',
        },
      ],
      decisiveRecordId: 'patterson-isochron-zircons',
    },
    explainTitle: 'Two Independent Uranium Clocks Inside One Grain of Sand',
    explainPrompt:
      'Uranium-238 decays to Lead-206 with a half-life of 4.468 billion years, while Uranium-235 decays to Lead-207 in 0.704 billion years. Because both clocks tick inside the exact same zircon crystal, if any lead ever leaked out during reheating, the two clocks immediately disagree—alerting geologists instead of fooling them! (Reminder: in Unit 3–8 we use standard {{term:deep-time-units|Gyr, Myr, and kyr}} shorthand.)',
    formulaEquation: 'N_daughter / N_parent = exp(λ · t) − 1   (Checked simultaneously by ²³⁸U/²⁰⁶Pb & ²³⁵U/²⁰⁷Pb)',
    formulaCaption: 'Concordant dual {{term:radiometric-dating|uranium–lead (U–Pb)}} ages self-verify closed-system integrity across billions of years.',
    workedExample: {
      title: 'Worked Example: Reading One Half-Life of Uranium-238',
      problem: 'A tiny Jack Hills zircon crystal contains roughly equal numbers of remaining ²³⁸U atoms and radiogenic ²⁰⁶Pb atoms (ratio 1 : 1). What is its age?',
      steps: [
        {
          expression: '²⁰⁶Pb / ²³⁸U = 1.0  →  exp(λ · t) − 1 = 1  →  exp(λ · t) = 2',
          explanation: 'Half of the original ²³⁸U atoms have decayed into ²⁰⁶Pb.',
        },
        {
          expression: 't = t₁/₂(²³⁸U) = 4.468 billion years (cross-checked via ²³⁵U → ²⁰⁷Pb)',
          explanation: 'Almost exactly one half-life of ²³⁸U has ticked away since Earth formed!',
        },
      ],
      takeaway: 'Radioactive decay ticks at a quantum nuclear rate unaffected by heat, pressure, or weathering—and dual U–Pb clocks catch any leakage.',
    },
    professorNoteTitle: 'Why Clair Patterson Also Discovered Global Lead Pollution',
    professorNoteFormula: 'Oldest Meteorite Solids = 4.5673 ± 0.00016 Gyr ago  |  Earth ≈ 4.54 ± 0.05 Gyr ago  |  Jack Hills Zircons = 4.404 ± 0.008 Gyr ago',
    professorNoteBody:
      'When Clair Patterson built the first ultra-clean laboratory at Caltech in the early 1950s to measure sub-microgram lead in meteorites, every ordinary lab sample came back contaminated with modern lead! Tracking down that contamination led him to prove leaded gasoline had raised atmospheric lead orders of magnitude above pre-industrial Greenland ice cores—a classic example of deep-time precision uncovering a present-day public-health crisis.',
    professorNoteValidity:
      'Method boundary: Uranium–lead (U–Pb) dating measures the crystallization age of an igneous mineral (like zircon), NOT the younger age when erosion later buried that recycled zircon grain inside a sedimentary sandstone.',
    quizTitle: 'Check Your Radiometric Clock Reasoning',
    quizPrompt: 'A geologist finds a 4.4-billion-year-old zircon crystal embedded inside a 3.0-billion-year-old Australian sandstone conglomerate.',
    quizQuestion: 'What does that pairing tell you about the history of the zircon and the sandstone?',
    quizOptions: [
      {
        id: 'a',
        label: 'The zircon crystallized in 4.4 Gyr-old magma, eroded out of its parent rock, and was later buried in 3.0 Gyr-old river sand—proving crust existed by 4.4 Gyr ago',
        isCorrect: true,
        feedback:
          'Sharp geological thinking! A detrital mineral grain is always older than (or equal in age to) the sedimentary rock that later trapped it.',
      },
      {
        id: 'b',
        label: 'The radiometric clock must be broken because nothing in a rock can be older than the rock itself',
        isCorrect: false,
        feedback:
          'Sedimentary rocks are made of recycled pieces of OLDER rocks—just like a new brick wall can reuse bricks salvaged from a 200-year-old building!',
      },
      {
        id: 'c',
        label: 'Earth must be only 3.0 billion years old',
        isCorrect: false,
        feedback:
          'You cannot recycle a 4.4-billion-year-old crystal unless the planet and its solid crust already existed 4.4 Gyr ago!',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Meteorite & Microscopic Zircon Mass Spectrometry',
      whatItEstablishes:
        'Solar System solids condensed 4.567 billion years ago, Earth accreted by ~4.54 billion years ago, and liquid water interacted with solid crust by at least 4.404 billion years ago.',
      datingMethod:
        '{{term:radiometric-dating|Lead–lead (Pb–Pb) meteorite isochron}} (Patterson 1956) and ion-microprobe {{term:radiometric-dating|uranium–lead (U–Pb) dating}} plus {{term:stable-isotopes|oxygen isotope ratios (δ¹⁸O)}} on Jack Hills zircons (Wilde et al. 2001).',
      whatRemainsUncertain:
        'Whether Hadean Earth had global oceans with isolated volcanic islands or extensive granitic continents 4.4 billion years ago remains actively debated.',
      sources: [
        {
          citation: 'Wilde, S. A., Valley, J. W., Peck, W. H. & Graham, C. M. (2001), Evidence from detrital zircons for the existence of continental crust and oceans on the Earth 4.4 Gyr ago',
          institutionOrJournal: 'Nature 409, 175–178',
          url: 'https://doi.org/10.1038/35051550',
        },
        {
          citation: 'Connelly, J. N. et al. (2012), The Absolute Chronology and Thermal Processing of Solids in the Solar Protoplanetary Disk',
          institutionOrJournal: 'Science 338(6107), 651–655',
          url: 'https://doi.org/10.1126/science.1226919',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Provenance & Context in Stone Steps',
        bridgeTitle: 'Next: Do Seashells in City Steps Mean the City Was Underwater?',
        explanation: 'Apply the same distinction between rock formation age and transport history to our Model Lesson.',
        targetLessonId: 'bh-c-3-2',
      },
    ],
  }),

  MODEL_LESSON_BH32,

  buildBigHistoryLesson({
    id: 'bh-c-3-3',
    unitId: 'bh-u3',
    courseCode: 'BH3.3',
    title: 'Magnetic Tape on the Ocean Floor: Proving Moving Continents',
    subtitle: 'For fifty years geologists mocked continental drift because coastlines could be coincidence—until Cold War ships towed magnetometers across the Atlantic.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 3 · Plate Tectonics',
    centralQuestion: 'What ocean-floor evidence finally turned Alfred Wegener’s rejected "continental drift" into modern plate tectonics?',
    interactionSummary: 'Compare coastline jigsaw matching against symmetric mid-ocean magnetic stripes and basalt ages to identify the decisive mechanism.',
    observableOutcome: 'Explain how symmetric seafloor magnetic reversals prove new oceanic crust forms at ridges and spreads outward.',
    prerequisiteIds: ['bh-c-3-2'],
    prerequisites: ['BH3.2 Do the Seashells in These City Steps Mean the City Was Underwater?'],
    learningObjectives: [
      'Explain why Wegener’s 1912 hypothesis stalled without a physical mechanism or ocean-floor data.',
      'Interpret symmetric normal/reversed magnetic stripes across mid-ocean ridges as a geological tape recorder.',
      'Connect plate tectonics to mountain ranges, earthquakes, mineral veins, and long-term climate stability.',
    ],
    investigateTitle: 'Investigate Mirror-Image Stripes on the Atlantic Floor',
    investigatePrompt:
      'In the 1960s, marine geophysicists mapped magnetic intensity across the Mid-Atlantic Ridge and found zebra-like bands of normal and reversed polarity—identical mirror images on the east and west sides! Pick a hypothesis and request the test.',
    investigateCallout:
      'Hot lava cooling below the Curie temperature (~580 °C for magnetite) locks in the direction of Earth’s magnetic field like magnetic recording tape.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'plate-stripes',
      specimenLabel: 'Reykjanes / Mid-Atlantic Ridge Magnetic Anomaly Profile',
      dataKind: 'direct-measurement',
      visualCaption: 'Symmetric alternating dark (normal) and pale (reversed) magnetic basalt bands mirror one another across the central spreading ridge.',
      initialObservation:
        'South America and Africa fit like puzzle pieces and share identical 250 Myr-old land reptile fossils (Mesosaurus), yet oceanic bedrock is dense solid basalt.',
      hypotheses: [
        {
          id: 'sunken-land-bridges',
          label: 'Hypothesis A: Fixed Continents + Sunken Land Bridges',
          summary: 'Continents never moved horizontally; ancient land bridges once connected Africa and South America before sinking beneath the sea.',
        },
        {
          id: 'seafloor-spreading',
          label: 'Hypothesis B: Seafloor Spreading & Mobile Tectonic Plates',
          summary: 'New basalt continuously erupts at mid-ocean ridges, records periodic magnetic reversals, and pushes continents apart.',
        },
      ],
      evidenceRecords: [
        {
          id: 'coastline-fit',
          label: 'Compare modern shoreline shapes on a world atlas',
          sourceType: 'direct-measurement',
          summary: 'Brazil and West Africa match closely along their continental shelves.',
          finding: 'Suggestive clue—but critics spent 50 years arguing visual coastline matching alone did not explain HOW solid rock continents could plow through ocean floor.',
          discriminates: false,
        },
        {
          id: 'tharp-heezen-rift-valley',
          label: 'Marie Tharp & Bruce Heezen’s Cold War Sonar Profiles (1952–1957): The 40,000-Mile Mid-Ocean Rift Valley',
          sourceType: 'direct-measurement',
          datingMethod: 'Precision echo-sounder bathymetry + co-located submarine earthquake epicenter mapping',
          summary: 'Barred as a woman from boarding 1950s research ships, cartographer Marie Tharp hand-plotted six transatlantic sonar profiles in New York and discovered a continuous V-shaped rift valley splitting the crest of the Mid-Atlantic Ridge—initially dismissed by Bruce Heezen as "girl talk" until earthquake epicenters lined up directly inside her rift!',
          finding: 'Revealed the physical seam where Earth’s oceanic crust is actively pulling apart—transforming the "flat, featureless" ocean floor into a globe-spanning 65,000 km volcanic ridge system.',
          discriminates: true,
          supportsHypothesisId: 'seafloor-spreading',
          refutesHypothesisId: 'sunken-land-bridges',
        },
        {
          id: 'vine-matthews-glomar',
          label: 'Vine–Matthews–Morley Magnetic Stripes + Glomar Challenger Deep-Sea Drill Cores (1968)',
          sourceType: 'direct-measurement',
          datingMethod: 'Ship-towed magnetometry + potassium–argon (K–Ar) radiometric dating & microfossil ages of drilled seafloor basalts',
          summary: 'Symmetric magnetic stripes match the dated terrestrial reversal timescale, and Glomar Challenger drill cores proved ocean crust is 0 Myr old at the ridge crest and grows symmetrically older with distance—never exceeding ~180–200 Myr anywhere on Earth!',
          finding: 'Decisive! Fixed sunken continents would have ancient 2–4 Gyr ocean floors; instead, ocean floors are conveyor belts born at ridges and recycled at subduction trenches.',
          discriminates: true,
          supportsHypothesisId: 'seafloor-spreading',
          refutesHypothesisId: 'sunken-land-bridges',
        },
      ],
      decisiveRecordId: 'vine-matthews-glomar',
    },
    explainTitle: 'Continents Ride on Conveyor Belts Moving at Fingernail Speed',
    explainPrompt:
      'Today GPS receivers measure North America and Europe drifting apart at ~2.5 cm/year—about as fast as your fingernails grow. Multiply 2.5 cm/year by 180 million years and you open the entire 4,500-kilometer Atlantic Ocean!',
    formulaEquation: 'Distance = v_spread × t  ≈  (2.5 cm/yr) × (1.8 × 10⁸ yr)  =  4,500 km',
    formulaCaption: 'Imperceptible yearly motion accumulates over deep geological time to split supercontinents, raise the Himalayas, and rearrange ocean currents.',
    workedExample: {
      title: 'Worked Example: Checking Atlantic Opening Rate With a Magnetic Stripe',
      problem: 'A dated 40-million-year-old magnetic stripe lies 500 km east of the Mid-Atlantic Ridge axis (and its twin lies 500 km west). What is the full spreading rate?',
      steps: [
        {
          expression: 'Half-spreading rate = 500 km / 40 Myr = 12.5 km/Myr = 1.25 cm/yr',
          explanation: 'Each side moves 1.25 cm away from the central ridge axis per year.',
        },
        {
          expression: 'Full spreading rate = 2 × 1.25 cm/yr = 2.5 cm/yr (matches modern GPS!)',
          explanation: 'Deep-time magnetic geology and real-time satellite GPS agree to the millimeter.',
        },
      ],
      takeaway: 'Independent methods—deep-sea drilling, paleomagnetism, and space-age GPS—lock plate tectonics together.',
    },
    professorNoteTitle: 'Why Plate Tectonics Matters for Habitability & Human History',
    professorNoteFormula: 'CaSiO₃ + CO₂  ⇌  CaCO₃ + SiO₂   (Carbonate–Silicate Thermostat over ~10⁵–10⁶ yr)',
    professorNoteBody:
      'Why did Wegener’s 1912 continental drift wait 50 years for vindication? Only Cold War submarine warfare drove navies to fund sonar bathymetry and seafloor magnetometers—and even then, cartographer Marie Tharp (barred from ships until 1968) had to hand-draft six Atlantic echo-sounder transects in 1952–1953 to uncover the V-shaped Mid-Atlantic Rift Valley before Bruce Heezen and Howard Foster’s earthquake epicenter map proved the rift was alive! Plate tectonics also stabilizes Earth’s climate: subduction volcanoes return CO₂ to the atmosphere while mountain uplift weathers silicate rock, keeping liquid oceans habitable over billions of years.',
    professorNoteValidity:
      'Active research frontier: Geologists actively debate when modern subduction-driven plate tectonics began—estimates range from ~3.8 Gyr ago to ~1.0 Gyr ago, with strong evidence for mobile-lid tectonics by at least ~3.0–2.5 Gyr ago.',
    quizTitle: 'Check Your Plate-Tectonic Evidence',
    quizPrompt: 'Oceanographers drill basalt bedrock from the floor of the Atlantic and Pacific Oceans.',
    quizQuestion: 'Why is the oldest intact oceanic crust on Earth only ~200 million years old, whereas continental crust reaches ~4.0 billion years?',
    quizOptions: [
      {
        id: 'a',
        label: 'Dense basaltic oceanic plates continuously subduct back into the mantle at deep ocean trenches, while lighter granitic continents float',
        isCorrect: true,
        feedback:
          'Exactly right! Ocean floors are constantly created at mid-ocean ridges and recycled at subduction zones—whereas buoyant continental crust survives for billions of years.',
      },
      {
        id: 'b',
        label: 'Earth’s oceans did not contain any liquid water until 200 million years ago',
        isCorrect: false,
        feedback:
          'Jack Hills zircons prove liquid oceans existed by ~4.4 Gyr ago—the WATER is ancient, while the oceanic basalt FLOOR beneath it gets recycled!',
      },
      {
        id: 'c',
        label: 'Seawater dissolves radiometric isotopes in rocks older than 200 million years',
        isCorrect: false,
        feedback:
          'Radiometric clocks in continental marine rocks date cleanly back >3.5 billion years; oceanic crust is genuinely young because of tectonic recycling.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Marine Magnetometry, Deep-Sea Drilling & GPS Tracking',
      whatItEstablishes:
        'Oceanic crust forms at spreading ridges, records geomagnetic polarity reversals symmetrically, and moves continents at measurable cm/yr GPS velocities.',
      datingMethod:
        '{{term:radiometric-dating|Potassium–argon and argon–argon volcanic rock dating}}, ocean microfossil layers, and continuous satellite GPS tracking.',
      whatRemainsUncertain:
        'Exact onset timing of global modern-style plate tectonics (~3.2 billion years ago vs. a later transition) remains actively investigated.',
      competingInterpretations: [
        {
          claim: 'Mobile-lid plate tectonics operating by ~3.0–3.2 billion years ago',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Supported by paired metamorphic belts, diamond inclusion geochemistry, and paleomagnetic drift rates.',
        },
        {
          claim: 'Stagnant-lid or episodic heat-pipe regime persisting longer before modern cold subduction',
          supportLevel: 'Active debate',
          evidenceSummary: 'Explores how hotter Archean mantle temperatures affected oceanic plate strength and buoyancy.',
        },
      ],
      sources: [
        {
          citation: 'Heezen, B. C., Tharp, M., & Ewing, M. (1959), The Floors of the Oceans: I. The North Atlantic',
          institutionOrJournal: 'Geological Society of America Special Paper 65 / Lamont-Doherty Earth Observatory',
          url: 'https://doi.org/10.1130/SPE65-p1',
        },
        {
          citation: 'Vine, F. J. & Matthews, D. H. (1963), Magnetic Anomalies Over Oceanic Ridges',
          institutionOrJournal: 'Nature 199, 947–949',
          url: 'https://doi.org/10.1038/199947a0',
        },
        {
          citation: 'Maxwell, A. E. et al. (1970), Deep Sea Drilling in the South Atlantic (DSDP Leg 3)',
          institutionOrJournal: 'Science 168(3935), 1047–1059',
          url: 'https://doi.org/10.1126/science.168.3935.1047',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Magnetic Fields & Dipoles',
        bridgeTitle: 'How Earth Generates Its Magnetic Field',
        explanation: 'Link geomagnetic polarity locking in cooling basalt to electromagnetism in Physics.',
        targetLessonId: 'phys-c-6-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-3-4',
    unitId: 'bh-u3',
    courseCode: 'BH3.4',
    badgeLabel: 'Transfer Case',
    title: 'A Giant Granite Boulder Sitting on Limestone Soil',
    subtitle: 'Apply your stone-step provenance reasoning to a natural puzzle: a 50-ton pink granite boulder resting in the middle of a flat Midwestern limestone farm field.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 3 · Unit Transfer Case',
    centralQuestion: 'When you find a rock that does NOT match the bedrock beneath it, how do you distinguish human transport from an Ice-Age glacier?',
    interactionSummary: 'Compare local volcanic eruption, human hauling, and Pleistocene glacial transport using mineral age, scratch striations, and regional bedrock maps.',
    observableOutcome: 'Carry in-situ vs. transported reasoning from urban architecture to Ice-Age glacial erratics.',
    prerequisiteIds: ['bh-c-3-3'],
    prerequisites: ['BH3.3 Magnetic Tape on the Ocean Floor'],
    learningObjectives: [
      'Transfer the provenance question ("formed here vs. moved here") to natural landscapes.',
      'Distinguish Ice-Age glacial erratics from human monuments and local bedrock outcrops.',
      'Read bedrock scratch marks (glacial striations) and mineral provenance maps together.',
    ],
    investigateTitle: 'Transfer Puzzle: The Out-of-Place 50-Ton Boulder',
    investigatePrompt:
      'Walking across a flat farm in Illinois or Ohio—where local bedrock is 350-million-year-old gray limestone—you encounter a house-sized, rounded pink granite boulder. No quarry road or crane marks exist, and hundreds more dot nearby hills. Choose a hypothesis and test it!',
    investigateCallout:
      'Just like the Atlanta Capitol steps, mismatched rock + bedrock proves TRANSPORT—now your job is to identify the transporter (railroad vs. river vs. kilometer-thick glacier)!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'zircon-isochron',
      specimenLabel: 'Midwestern Glacial Erratic · Bedrock & Zircon Provenance Test',
      dataKind: 'direct-measurement',
      visualCaption: 'Uranium–lead (U–Pb) zircon ages inside the pink granite boulder clock 1.1–2.7 Gyr ago—matching the Canadian Shield 600 km north, not the local 350 Myr-old limestone beneath the field.',
      initialObservation:
        'A 50-ton rounded pink granite boulder sits atop flat soil underlain entirely by Paleozoic marine limestone.',
      hypotheses: [
        {
          id: 'local-volcano',
          label: 'Hypothesis A: Remnant of a Local Volcano',
          summary: 'Magma erupted right here in the farm field, leaving a single granite boulder behind.',
        },
        {
          id: 'laurentide-glacier',
          label: 'Hypothesis B: Plucked & Carried 600 km by an Ice-Age Glacier',
          summary: 'The Laurentide Ice Sheet scraped ancient granite off the Canadian Shield and dropped it when ice melted ~15,000 years ago.',
        },
      ],
      evidenceRecords: [
        {
          id: 'boulder-weight',
          label: 'Weigh the boulder (~50 metric tons)',
          sourceType: 'direct-measurement',
          summary: 'Far too heavy for an ordinary creek or windstorm to roll across flat prairie.',
          finding: 'Rules out wind and small streams—but alone does not distinguish a local igneous root from a continental ice sheet.',
          discriminates: false,
        },
        {
          id: 'canadian-shield-striations',
          label: 'Zircon U–Pb Match to Canadian Shield + North-South Bedrock Striations & Till',
          sourceType: 'direct-measurement',
          datingMethod: 'Uranium–lead (U–Pb) zircon provenance + cosmic-ray beryllium-10 (¹⁰Be) exposure dating (~14–18 kyr ago)',
          summary: 'Digging beneath the boulder shows it sits loosely on unsorted clay/gravel till (no volcanic feeder pipe!), its 2.6 Gyr-old zircons match Ontario granite 600 km north, and exposed limestone bedrock nearby bears parallel north-south scrape grooves.',
          finding: 'Decisive! No volcanic root exists—the Laurentide Ice Sheet carried Canadian Shield boulders hundreds of kilometers south and dropped them during deglaciation.',
          discriminates: true,
          supportsHypothesisId: 'laurentide-glacier',
          refutesHypothesisId: 'local-volcano',
        },
      ],
      decisiveRecordId: 'canadian-shield-striations',
    },
    explainTitle: 'Same Provenance Logic, Different Transporter',
    explainPrompt:
      'In Model Lesson BH3.2, fossils + sawn corners + bedrock mismatch + shipping ledgers pointed to a 19th-century railroad. Here, ancient granite + rounded edges + unsorted till + bedrock scrape grooves point to a 2-kilometer-thick Pleistocene ice sheet. The core method is identical: compare the object’s origin signature against the ground underneath.',
    formulaEquation: 'Erratic History = 2.6 Gyr-old Canadian Shield Magma  +  ~15 kyr ago Laurentide Glacial Transport',
    formulaCaption: 'One boulder in a park links Archean continental assembly to the end of the last Ice Age.',
    workedExample: {
      title: 'Worked Example: Dating When the Ice Sheet Dropped the Boulder',
      problem: 'Zircons inside the erratic date to 2.6 Gyr ago, while cosmic-ray-produced Beryllium-10 (¹⁰Be) in its top quartz surface dates to 15,200 years ago. Why do the two clocks differ by 2.6 billion years?',
      steps: [
        {
          expression: 'U–Pb zircon clock = 2.6 Gyr ago (when the granite crystallized underground in Canada)',
          explanation: 'Measures the rock’s original geological birth—History 1.',
        },
        {
          expression: 'Cosmogenic ¹⁰Be clock = 15.2 kyr ago (when melting ice first exposed the boulder to sky cosmic rays)',
          explanation: 'Measures when the boulder landed in the farm field and became uncovered—History 2!',
        },
      ],
      takeaway: 'Different physical clocks date different events in the exact same stone.',
    },
    professorNoteTitle: 'Louis Agassiz, Cosmogenic Nuclide Dating & Pleistocene Paleoclimate',
    professorNoteFormula: 'N(¹⁰Be) ≈ (P₀ / λ) · [1 − exp(−λ · t_exposure)]   (P₀ ≈ 4 atoms · g⁻¹ · yr⁻¹ at sea level)',
    professorNoteBody:
      'Before Louis Agassiz proposed the Ice Age theory in 1837, erratic boulders perched high on Alpine slopes and across northern Europe were widely attributed to catastrophic biblical floods or drifting icebergs. Today, cosmogenic nuclide dating (¹⁰Be and ²⁶Al formed when cosmic rays spall oxygen/silicon atoms in quartz) lets paleoclimatologists map ice-sheet retreat century by century across North America and Eurasia.',
    professorNoteValidity:
      'Field check: If a boulder was previously exposed BEFORE glaciation ("inheritance") or later rotated by farmers clearing fields, ¹⁰Be exposure ages can scatter—so geologists sample multiple undisturbed boulders along the same moraine ridge.',
    quizTitle: 'Transfer Check: Two Clocks in One Stone',
    quizPrompt: 'A cosmogenic ¹⁰Be surface test on an Illinois granite boulder reads 16,000 years, while U–Pb dating of zircons inside it reads 1.8 billion years.',
    quizQuestion: 'Do these two dates contradict each other?',
    quizOptions: [
      {
        id: 'a',
        label: 'No—they date two different events: granite crystallization 1.8 Gyr ago and ice-sheet meltout exposing the boulder to the sky 16,000 years ago',
        isCorrect: true,
        feedback:
          'Spot on! Recognizing WHICH event each physical clock measures prevents false paradoxes across geology and archaeology.',
      },
      {
        id: 'b',
        label: 'Yes—one of the two laboratories must have made a 100,000-fold arithmetic error',
        isCorrect: false,
        feedback:
          'Neither lab erred! U–Pb clocks crystal birth deep underground, whereas cosmogenic ¹⁰Be starts ticking only once the rock sits uncovered beneath cosmic rays.',
      },
      {
        id: 'c',
        label: 'Yes—granite can only ever be 16,000 years old everywhere on Earth',
        isCorrect: false,
        feedback:
          'Canadian Shield granites are billions of years old; only their exposure on Midwestern moraines occurred at the close of the last Ice Age.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Geologic Mapping, Zircon Dating & Cosmic-Ray Exposure Clocks',
      whatItEstablishes:
        'Continental ice sheets up to 3 km thick covered much of Canada and the northern US during the peak of the last Ice Age (~26,000–19,000 years ago), carrying Canadian Shield boulders hundreds of kilometers south.',
      datingMethod:
        'Cosmic-ray beryllium-10 (¹⁰Be) surface exposure dating on glacial boulders plus {{term:radiometric-dating|radiocarbon dating}} on ancient lake-bottom sediments.',
      whatRemainsUncertain:
        'Sub-century timing of rapid meltwater pulses during abrupt ice-sheet retreat (such as Meltwater Pulse 1A) continues to be refined.',
      sources: [
        {
          citation: 'Dalton, A. S. et al. (2020), An updated radiocarbon-based ice margin chronology for the last deglaciation of the North American Ice Sheet Complex',
          institutionOrJournal: 'Quaternary Science Reviews 234, 106223',
          url: 'https://doi.org/10.1016/j.quascirev.2020.106223',
        },
        {
          citation: 'Ullman, D. J. et al. (2015), Laurentide ice-sheet instability during the Last Deglaciation (¹⁰Be moraine chronology)',
          institutionOrJournal: 'Quaternary Science Reviews 118, 224–239',
          url: 'https://doi.org/10.1016/j.quascirev.2015.03.005',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Ice-Age Sea Level & Human Migration',
        bridgeTitle: 'How Those Same Ice Sheets Lowered Global Oceans',
        explanation: 'See how water locked inside Pleistocene ice sheets exposed land bridges for early human migrations in Unit 5.',
        targetLessonId: 'bh-c-5-2',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-3-5',
    unitId: 'bh-u3',
    courseCode: 'BH3.5',
    badgeLabel: 'Notice From Home',
    title: 'Granite Countertop vs. Sidewalk Curbstone',
    subtitle: 'Look closely at two stones you walk past or touch every week—crystal texture tells you whether rock cooled from magma or settled in water.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 3 · Everyday Noticing',
    centralQuestion: 'How can your bare eyes tell a magma-cooled granite slab from a water-laid sedimentary stone?',
    interactionSummary: 'Inspect interlocking crystals, quartz/feldspar flecks, sedimentary bedding, and shell grains in a side-by-side home stone specimen.',
    observableOutcome: 'Distinguish igneous interlocking texture from sedimentary grain/bedding texture in real-world buildings and sidewalks.',
    prerequisiteIds: ['bh-c-3-4'],
    prerequisites: ['BH3.4 A Giant Granite Boulder Sitting on Limestone Soil'],
    learningObjectives: [
      'Identify coarse interlocking crystals (quartz, feldspar, mica) as evidence of slow underground magma cooling.',
      'Identify layered bedding and fossil or sand grains as evidence of surface water/wind sedimentation.',
      'Remember to ask whether any urban stone is local bedrock or imported architectural stone.',
    ],
    investigateTitle: 'Compare Two Everyday Building Stones Side by Side',
    investigatePrompt:
      'Click markers 1–4 on the specimen comparison below. Once you learn the difference between interlocking crystals and cemented grains, every lobby wall, countertop, and curbstone becomes a readable geological field guide.',
    investigateCallout:
      'Crystals grow large (millimeters wide) only when magma cools SLOWLY over tens of thousands of years deep underground—lava erupted at the surface cools too fast and looks glassy or fine-grained!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'granite-vs-curbstone',
      objectTitle: 'Speckled Granite vs. Layered Sedimentary Curbstone',
      dataKind: 'direct-measurement',
      specimenCaption: 'Click clues 1–4 to compare magma-cooled igneous crystals with water-deposited sedimentary strata.',
      atHomePrompt:
        'Next time you see a kitchen countertop, bank facade, or street curb, lean in 20 cm and look at the texture: do you see interlocking shiny flecks with zero layers (igneous granite cooled deep underground) or sandy/shelly grains arranged in subtle stripes (sedimentary limestone/sandstone laid down in ancient water)? Then ask: was this quarried nearby or shipped from another continent?',
      clues: [
        {
          id: 'granite-crystals',
          label: 'Interlocking Pink, Glassy & Black Crystals',
          xPct: 24,
          yPct: 44,
          timescale: '10⁴–10⁵ yr underground cooling',
          detail: 'Pink/white feldspar, translucent gray quartz, and shiny dark biotite mica grew right up against each other with zero pore space as deep magma slowly cooled.',
          evidenceToLookFor: 'Tilt your head in sunlight—flat crystal cleavage faces flash like tiny mirrors inside granite.',
        },
        {
          id: 'granite-no-fossils',
          label: 'Zero Fossils Inside Igneous Granite',
          xPct: 33,
          yPct: 65,
          timescale: '>700 °C magma origin',
          detail: 'Molten silicate magma at 700–900 °C destroys organic shells—so genuine granite never contains seashells.',
          evidenceToLookFor: 'If someone sells "fossil granite," check closely: it is almost certainly polished limestone or marble!',
        },
        {
          id: 'sed-bedding',
          label: 'Parallel Bedding Planes',
          xPct: 68,
          yPct: 42,
          timescale: 'Ancient rivers, beaches, or shallow seas',
          detail: 'Subtle horizontal layers record shifting currents or seasonal pulses depositing sand, mud, or shell fragments grain by grain.',
          evidenceToLookFor: 'Look along weathered building facades and park steps for thin parallel lines where rain etches softer layers slightly faster.',
        },
        {
          id: 'sed-shells',
          label: 'Rounded Grains & Fossil Rings',
          xPct: 80,
          yPct: 56,
          timescale: 'Millions of years + human quarrying',
          detail: 'Separate grains cemented by calcite or silica preserve ancient shells—remembering Model Lesson BH3.2, always check whether the block is local or shipped!',
          evidenceToLookFor: 'Use a phone camera zoomed to 3× macro on pale limestone steps to spot millimeter-wide crinoid rings.',
        },
      ],
    },
    explainTitle: 'Crystal Size Is a Built-In Cooling Speedometer',
    explainPrompt:
      'Texture records thermal history directly. Slow underground cooling lets atoms diffuse into big visible crystals (granite); rapid volcanic eruption freezes tiny invisible crystals (basalt/obsidian); surface weathering and water transport sort broken grains and shells into layers (sandstone/limestone).',
    formulaEquation: 'Cooling Rate ∝ 1 / Crystal Size   |   Sedimentary Grain Roundness ∝ Transport Distance',
    formulaCaption: 'Without a single lab instrument, crystal size and grain shape reveal whether a stone came from a magma chamber or an ancient riverbed.',
    workedExample: {
      title: 'Worked Example: Reading a Polished Dark Countertop vs. Pale Limestone Step',
      problem: 'You inspect a kitchen countertop with 8-mm interlocking dark-and-light crystals and zero layers, next to a pale garden paver full of tiny round grains and a shell fragment. Classify both.',
      steps: [
        {
          expression: '8-mm interlocking crystals, no layers → Plutonic Igneous (Granite / Gabbro)',
          explanation: 'Formed kilometers underground in a slowly cooling magma body later exposed by uplift and erosion.',
        },
        {
          expression: 'Cemented grains + shell fragment → Sedimentary (Limestone / Calcarenite)',
          explanation: 'Formed at Earth’s surface in liquid water, then quarried and cut for human architecture.',
        },
      ],
      takeaway: 'Every urban walk is a free geology field trip—if you read texture and remember provenance.',
    },
    professorNoteTitle: 'Why "Commercial Granite" Doesn’t Always Match Geological Granite',
    professorNoteFormula: 'QAPF Classification: Quartz (20–60%) + Alkali Feldspar + Plagioclase',
    professorNoteBody:
      'In the stone-masonry trade, any hard silicate slab that takes a mirror polish (including gabbro, anorthosite, and high-grade metamorphic gneiss) is often marketed as "granite." Geologists distinguish true igneous granite (randomly oriented interlocking crystals) from metamorphic gneiss (wavy light-and-dark foliation bands compressed under mountain-building shear—like the Piedmont bedrock beneath Atlanta!).',
    professorNoteValidity:
      'Field tip: Wavy swirling stripes of black-and-white crystals in a countertop usually mean you are looking at high-grade metamorphic gneiss or migmatite—rock heated nearly to melting inside an ancient mountain root.',
    quizTitle: 'Field Check: Reading Stone Texture',
    quizPrompt: 'On a city walk, you notice a curbstone full of 5-millimeter interlocking pink, glassy-gray, and black sparkling crystals with no visible layers or shells.',
    quizQuestion: 'What does that crystal texture tell you about how the rock originally formed?',
    quizOptions: [
      {
        id: 'a',
        label: 'It cooled slowly deep underground from molten magma (igneous granite) long before uplift and quarrying',
        isCorrect: true,
        feedback:
          'Exactly right! Coarse, randomly interlocked crystals require slow underground cooling so mineral grains have time to grow millimeters across.',
      },
      {
        id: 'b',
        label: 'It formed from coral shells piled on a beach last century',
        isCorrect: false,
        feedback:
          'Coral beaches cement into layered calcareous limestone—not coarse interlocking quartz-feldspar-mica crystals.',
      },
      {
        id: 'c',
        label: 'It cooled in two seconds from a surface lava flow',
        isCorrect: false,
        feedback:
          'Seconds-fast surface cooling produces glassy obsidian or microscopic basalt crystals, not 5-millimeter interlocking grains.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Optical Petrography & Experimental Magma-Cooling Kinetics',
      whatItEstablishes:
        'Crystal size and interlocking fabric directly record magma cooling rate, while bedding and bioclastic grains record surface aqueous sedimentation.',
      whatRemainsUncertain:
        'Commercial stone slabs often carry trade names rather than quarry coordinates, so tracing a countertop’s exact quarry requires supplier provenance records.',
      sources: [
        {
          citation: 'USGS — Building Stones of Our Nation’s Capital (Field Guide to Urban Geology)',
          institutionOrJournal: 'U.S. Geological Survey General Interest Publication',
          url: 'https://pubs.usgs.gov/gip/stones/',
        },
        {
          citation: 'Marshak, S. (2019), Earth: Portrait of a Planet (Igneous & Sedimentary Textures)',
          institutionOrJournal: 'W. W. Norton & Company',
          url: 'https://wwnorton.com/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Ancient Atmospheres Trapped in Rock',
        bridgeTitle: 'Next Unit: How Rocks Record an Atmosphere Nobody Breathed',
        explanation: 'Discover how 2.4-billion-year-old rusty striped ironstone proves microbes transformed Earth’s air.',
        targetLessonId: 'bh-c-4-1',
      },
    ],
  }),
];
