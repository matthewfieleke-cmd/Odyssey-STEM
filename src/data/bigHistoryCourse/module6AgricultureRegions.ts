import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';

export const BH_MODULE_6_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-6-1',
    unitId: 'bh-u6',
    courseCode: 'BH6.1',
    title: 'Microscopic Scars on Charred Grass: Tracking Domestication',
    subtitle: 'How can an archaeologist tell whether 10,000-year-old burnt wheat seeds in a village hearth were gathered wild or deliberately farmed?',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 6 · Archaeobotany & Domestication',
    centralQuestion: 'What microscopic physical clue inside a charred grain tells wild harvesting from domesticated farming?',
    interactionSummary: 'Inspect wild smooth abscission scars vs. domesticated jagged threshing scars, test sudden-invention vs. protracted-selection hypotheses, and read Fuller’s archaeobotanical timeline.',
    observableOutcome: 'Explain how non-shattering rachis scars track a gradual 2,000–3,000-year co-evolution between humans and cereals.',
    prerequisiteIds: ['bh-c-5-5'],
    prerequisites: ['BH5.5 A Kitchen Knife & Four Borrowed Words'],
    learningObjectives: [
      'Distinguish smooth wild shattering scars from jagged domesticated non-shattering rachis scars.',
      'Explain why sickle harvesting accidentally selected for mutant non-shattering plants over millennia.',
      'Correct the myth that farming was a sudden overnight "Eureka!" invention.',
    ],
    investigateTitle: 'Inspect Wild vs. Domesticated Cereal Anatomy',
    investigatePrompt:
      'Wild grasses evolved to SHATTER their seed heads when ripe so wind scatters seeds on the ground—terrible for a harvester, great for the wild plant! Compare the two microscopic rachis scars below, pick a hypothesis about how fast domestication happened, and request the archaeobotanical record.',
    investigateCallout:
      'When early foragers cut stalks with stone sickles and replanted what stayed in their baskets, they unintentionally bred non-shattering cereals that could no longer survive without human farmers!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'rachis-seeds',
      specimenLabel: 'Archaeobotanical Microscopy · Wild vs. Domesticated Rachis Scars',
      dataKind: 'direct-measurement',
      visualCaption: 'Wild cereals detach cleanly along a smooth natural abscission line; domesticated cereals tear off with a jagged scar during human threshing.',
      initialObservation:
        'Archaeologists recover thousands of charred barley, emmer, and einkorn spikelet bases from 11,500–8,000-year-old Southwest Asian villages.',
      hypotheses: [
        {
          id: 'overnight-invention',
          label: 'Hypothesis A: Sudden One-Generation Invention',
          summary: 'A single brilliant village invented farming and switched from 100% wild to 100% domesticated wheat within 50 years.',
        },
        {
          id: 'protracted-coevolution',
          label: 'Hypothesis B: Slow Multi-Millennial Co-Evolution',
          summary: 'Foragers cultivated wild stands for thousands of years, and non-shattering traits crept gradually from <5% to >90% across 2,000–3,000 years.',
        },
      ],
      evidenceRecords: [
        {
          id: 'grindstone-presence',
          label: 'Find stone grinding mortars inside a 12,000-year-old house',
          sourceType: 'direct-measurement',
          summary: 'Grindstones prove people processed wild grass seeds and nuts into flour.',
          finding: 'Ambiguous! Mobile hunter-gatherers used grinding stones for wild seeds >20,000 years BEFORE domestication began.',
          discriminates: false,
        },
        {
          id: 'fuller-rachis-curve',
          label: 'Radiocarbon (¹⁴C) Time-Series of Jagged vs. Smooth Rachis Scars Across 40+ Sites (Fuller et al. 2014)',
          sourceType: 'direct-measurement',
          datingMethod: 'Accelerator mass spectrometry radiocarbon (¹⁴C) on charred cereal chaff (~11,500–8,000 years ago)',
          summary: 'Across Southwest Asia (and independently in Yangtze rice!), jagged non-shattering scars rise slowly from ~5% at 10,500 years ago to ~50% at 9,500 years ago and >90% only after 8,500 years ago—taking 2,000–3,000 years!',
          finding: 'Decisive! Domestication was a slow, largely unconscious ecological partnership unfolding across roughly 100 human generations.',
          discriminates: true,
          supportsHypothesisId: 'protracted-coevolution',
          refutesHypothesisId: 'overnight-invention',
        },
      ],
      decisiveRecordId: 'fuller-rachis-curve',
    },
    explainTitle: 'Farming Was a Co-Evolutionary Partnership, Not a Single Switch',
    explainPrompt:
      'A mutant cereal stalk that fails to shatter normally dies out in the wild because its seeds fall right at its feet. Yet the moment humans began reaping stalks with flint sickles and sowing harvested grain, those rare non-shattering mutants were disproportionately carried home and planted—slowly reshaping both plant genes and human villages.',
    formulaEquation: 'Wild Grass (Smooth Shattering Scar)  +  2,500 yr Human Harvesting  →  Domesticated Crop (Jagged Torn Scar)',
    formulaCaption: 'Microscopic plant scars turn burnt kitchen trash into a quantitative evolutionary graph.',
    workedExample: {
      title: 'Worked Example: Counting Human Generations During Cereal Domestication',
      problem: 'If non-shattering wheat took ~2,500 years to rise from 10% to 90% in Southwest Asia, how many 25-year human generations passed during that transition?',
      steps: [
        {
          expression: 'Generations = 2,500 yr / 25 yr per generation = 100 human generations!',
          explanation: 'No individual farmer in 9,500 BCE woke up thinking "I am launching the Neolithic Revolution"—change was virtually invisible within any single lifetime.',
        },
        {
          expression: 'Selection coefficient s ≈ 0.002–0.005 per year (comparable to natural selection!)',
          explanation: 'Quantitative population genetics on archaeobotanical data proves early domestication unfolded at nearly natural-selection speed.',
        },
      ],
      takeaway: 'Big historical transitions often emerge slowly from tiny, repeated everyday habits.',
    },
    professorNoteTitle: 'Parallel Protracted Domestication Curves Across Continents',
    professorNoteFormula: 'Fixation Timescale: Wheat/Barley (~2.5–3 kyr)  |  Yangtze Rice (~2–3 kyr)  |  Mesoamerican Maize (~3–4 kyr)',
    professorNoteBody:
      'Dorian Fuller et al. (2014) demonstrated a remarkable cross-continental parallel: charred spikelet bases from both Fertile Crescent wheat/barley and Lower Yangtze rice (Oryza sativa) exhibit similarly protracted 2,000–3,000-year curves for loss of shattering and seed-size enlargement. Parallel seed-enlargement trajectories also appear in Mesoamerican squash/maize, Andean quinoa, and West African pearl millet—showing domestication was an emergent ecological process worldwide.',
    professorNoteValidity:
      'Preservation note: Tubers (yams, manioc, potatoes) rarely char cleanly like cereal chaff, so archaeologists track tropical root-crop domestication using microscopic silica phytoliths, starch grains trapped on stone tools, and modern crop genomics.',
    quizTitle: 'Check Your Archaeobotanical Reasoning',
    quizPrompt: 'An excavation layer dated to 9,800 years ago yields 40% jagged (non-shattering) and 60% smooth (wild shattering) barley rachis bases.',
    quizQuestion: 'What does that 40 / 60 mix tell you about the community living there?',
    quizOptions: [
      {
        id: 'a',
        label: 'They were actively cultivating and harvesting barley partway through the multi-millennial transition toward full domestication',
        isCorrect: true,
        feedback:
          'Exactly right! An intermediate 40% non-shattering frequency is the classic fingerprint of protracted pre-domestication cultivation in action.',
      },
      {
        id: 'b',
        label: 'They could not have eaten any grain because 60% of the plants were wild',
        isCorrect: false,
        feedback:
          'People harvested and ate wild cereals for millennia; a rising jagged-scar percentage tracks ongoing selection during harvesting and sowing.',
      },
      {
        id: 'c',
        label: 'The seeds must have been imported from a modern 20th-century supermarket',
        isCorrect: false,
        feedback:
          'Modern supermarket barley is ~100% non-shattering and would radiocarbon-date to the present, not 9,800 years ago.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Charred Plant Archaeology, Electron Microscopy & Radiocarbon Dating',
      whatItEstablishes:
        'Physical domestication of cereals (loss of seed shattering, larger grains) unfolded gradually over 2,000–3,000 years in multiple independent regions.',
      datingMethod:
        'Direct {{term:radiometric-dating|radiocarbon (¹⁴C) dating}} of charred cereal grains and spikelet bases calibrated against tree-ring records.',
      whatRemainsUncertain:
        'Exact social triggers motivating initial pre-domestication cultivation (Younger Dryas climate stress vs. Holocene abundance and feasting rituals) remain actively debated.',
      sources: [
        {
          citation: 'Fuller, D. Q. et al. (2014), Convergent evolution and parallelism in plant domestication revealed by an expanding archaeological record',
          institutionOrJournal: 'PNAS 111(17), 6147–6152',
          url: 'https://doi.org/10.1073/pnas.1308937110',
        },
        {
          citation: 'Allaby, R. G. et al. (2017), Geographic mosaics and changing rates of cereal domestication',
          institutionOrJournal: 'Philosophical Transactions of the Royal Society B 372, 20160429',
          url: 'https://doi.org/10.1098/rstb.2016.0429',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Artificial & Natural Selection',
        bridgeTitle: 'See How Selection Reshapes Traits Over Generations',
        explanation: 'Compare unconscious human harvesting selection to natural selection in Biology.',
        targetLessonId: 'exp-bio-ice-age-creature',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-6-2',
    unitId: 'bh-u6',
    courseCode: 'BH6.2',
    title: 'Independent Cradles: Wheat, Rice, Maize, Sorghum & Potatoes',
    subtitle: 'Farming did not radiate outward from one single homeland—at least ten separate regions across five continents independently domesticated their own local species.',
    durationMinutes: 8,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 6 · Global Centers of Agriculture',
    centralQuestion: 'How do genetics and radiocarbon prove farming started independently in China, Mesoamerica, the Andes, Africa, and New Guinea—not just the Middle East?',
    interactionSummary: 'Zoom to the 12 kyr Holocene timeline, place independent Yangtze rice & Balsas maize domestication, and compare regional crop toolkits.',
    observableOutcome: 'Place major independent centers of agriculture in time and connect each to its wild botanical ancestors.',
    prerequisiteIds: ['bh-c-6-1'],
    prerequisites: ['BH6.1 Microscopic Scars on Charred Grass'],
    learningObjectives: [
      'Place Fertile Crescent wheat (~11.5 kyr ago) and independent Yangtze rice & Mesoamerican maize (~9 kyr ago) on the 12 kyr timeline.',
      'Explain why genetically unrelated wild local species (teosinte, wild rice, wild tubers, sorghum) prove independent invention.',
      'Recognize New Guinea Highlands taro/banana farming (~7–9 kyr ago) and Sahelian sorghum alongside classic river valleys.',
    ],
    investigateTitle: 'Map Independent Agricultural Starts Across the Last 12,000 Years',
    investigatePrompt:
      'Use the 12 kyr Holocene timeline below to place independent Yangtze rice & Mesoamerican maize domestication BEFORE checking the dated anchor. Notice how closely multiple unconnected continents began domesticating local plants after Earth warmed into the stable Holocene!',
    investigateCallout:
      'No human crossed between China and Mexico 9,000 years ago—yet BOTH regions domesticated completely different local wild grasses independently!',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'holocene-history',
      challengeEventId: 'yangtze-mesoamerica-farming',
      highlightEventIds: ['fertile-crescent-farming', 'yangtze-mesoamerica-farming', 'uruk-cuneiform'],
    },
    explainTitle: 'One Stable Climate Window, Ten Regional Paths',
    explainPrompt:
      'Before 11,700 years ago, wild Ice-Age climate whiplash made multi-century farming nearly impossible. Once Earth entered the unusually warm, steady Holocene epoch, societies on five continents independently began domesticating whatever useful wild plants and animals lived around them: wheat/barley/sheep in Southwest Asia; rice/millet/pigs in China; maize/squash/beans in Mesoamerica; potatoes/quinoa/llamas in the Andes; sorghum/yams/millet in Africa; taro/bananas in New Guinea.',
    formulaEquation: 'Holocene Climate Stability (~11.7 kyr ago)  +  Local Wild Species  +  Human Choice  →  10+ Distinct Farm Systems',
    formulaCaption: 'Agriculture was not a single blueprint—wet-paddy rice, highland potato terraces, and rain-fed milpa maize created vastly different ecologies and societies.',
    workedExample: {
      title: 'Worked Example: How Genomics Proves Maize Was Domesticated Locally in Mexico',
      problem: 'Wild teosinte has tiny 6–12-kernel hard-cased spikes that look almost nothing like modern corn on the cob. How did geneticists prove maize came from Balsas River Valley teosinte (~9 kyr ago)?',
      steps: [
        {
          expression: 'DNA microsatellite & genome comparison across >1,000 wild grass populations',
          explanation: 'Every maize variety worldwide branches directly out of one wild lowland teosinte population (Zea mays ssp. parviglumis) in southwestern Mexico.',
        },
        {
          expression: 'Starch grains & phytoliths on Xihuatoxtla grinding stones dated ~8,700 years ago (Piperno et al. 2009)',
          explanation: 'Microscopic archaeological residue matches the exact geographic cradle predicted by plant DNA!',
        },
      ],
      takeaway: 'When independent botany, genomics, and dated archaeology point to the same valley, regional origin becomes rock solid.',
    },
    professorNoteTitle: 'Why Did Multiple Unconnected Regions Shift After ~11.7 kyr ago?',
    professorNoteFormula: 'Pleistocene Oxygen-Isotope Swings (Abrupt)  →  Holocene Plateau (~11.7 kyr ago–Present, Stable)',
    professorNoteBody:
      'Peter Richerson, Robert Boyd, and Robert Bettinger (2001) famously argued that agriculture was "impossible during the Pleistocene and mandatory in the Holocene"—because glacial CO₂ (~190 parts per million) starved C3 plant productivity and rapid millennial cold snaps disrupted nascent cultivation. Yet archaeologists also emphasize wide timing lags (~11.5 kyr ago in Southwest Asia vs. ~5–4 kyr ago in Eastern North America and West Africa), showing local ecology and cultural choices mattered just as much as global climate.',
    professorNoteValidity:
      'Terminology note: Researchers today count 10–14 independent centers of domestication (including Eastern North America’s squash/sunflower/goosefoot complex and Amazonian manioc/peach palm) rather than only 3 or 4.',
    quizTitle: 'Check Your Global Agriculture Evidence',
    quizPrompt: 'Suppose someone claims farmers from ancient Mesopotamia traveled across the ocean to teach Mesoamericans how to grow maize.',
    quizQuestion: 'Which biological evidence immediately refutes that single-origin diffusion claim?',
    quizOptions: [
      {
        id: 'a',
        label: 'Maize descends genetically from wild Mexican teosinte (absent in Eurasia) and appears alongside native squash and beans ~9,000 years ago with zero Eurasian wheat or livestock',
        isCorrect: true,
        feedback:
          'Exactly right! Completely independent native wild ancestors plus zero shared crops or animals prove Mesoamerican farming developed independently.',
      },
      {
        id: 'b',
        label: 'Mesopotamian farmers did not know how to grow any grass crops',
        isCorrect: false,
        feedback:
          'Mesopotamian and Levantine farmers domesticated wheat and barley (both grasses)—they simply had zero contact with the Americas and no access to Mexican teosinte.',
      },
      {
        id: 'c',
        label: 'Maize is actually a marine seaweed rather than a land plant',
        isCorrect: false,
        feedback:
          'Maize (Zea mays) is a terrestrial C4 tropical grass domesticated from wild Balsas River Valley teosinte.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Crop Genomics, Plant-Residue Microscopy & Radiocarbon Dating',
      whatItEstablishes:
        'At least ten independent geographic centers domesticated local plants and animals across Asia, the Americas, Africa, and New Guinea during the Holocene.',
      datingMethod:
        '{{term:radiometric-dating|Radiocarbon (¹⁴C) dating}} on charred plant remains plus starch/silica-body residue dating and plant-DNA bottleneck modeling.',
      whatRemainsUncertain:
        'Exact early dates for tropical root-crop and tree-crop cultivation (Amazonia, New Guinea, West Africa) where humid soils rapidly destroy charred seeds.',
      sources: [
        {
          citation: 'Piperno, D. R. et al. (2009), Starch grain and phytolith evidence for early ninth millennium B.P. maize from the Central Balsas River Valley, Mexico',
          institutionOrJournal: 'PNAS 106(13), 5019–5024',
          url: 'https://doi.org/10.1073/pnas.0812525106',
        },
        {
          citation: 'Larson, G. et al. (2014), Current perspectives and the future of domestication studies',
          institutionOrJournal: 'PNAS 111(17), 6139–6146',
          url: 'https://doi.org/10.1073/pnas.1323964111',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Geography, Species & Human Choice',
        bridgeTitle: 'Next: Why Farming Took Such Different Forms',
        explanation: 'Compare how local animals, crops, and geography interacted with human decisions across continents.',
        targetLessonId: 'bh-c-6-3',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-6-3',
    unitId: 'bh-u6',
    courseCode: 'BH6.3',
    title: 'Geography, Species & Choice: Why Farming Was Not One Script',
    subtitle: 'Eurasia had horses, oxen, and an east–west climate belt; the Andes had llamas and vertical mountain zones; New Guinea grew taro without grain silos—explore how environment and choices interacted.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 6 · Geography, Contingency & Agency',
    centralQuestion: 'How did local wild species, continental orientation, AND human cultural choices produce strikingly different agricultural societies?',
    interactionSummary: 'Compare strict geographic determinism against geography-plus-human-choice models using evidence from Andean nixtamalization, polyculture, and pastoralism.',
    observableOutcome: 'Weigh geographic endowments alongside human innovation without falling into simplistic determinism.',
    prerequisiteIds: ['bh-c-6-2'],
    prerequisites: ['BH6.2 Independent Cradles of Agriculture'],
    learningObjectives: [
      'Identify real geographic asymmetries (available domesticable large mammals, east–west vs. north–south climate bands).',
      'Recognize ingenious human agricultural engineering (Mesoamerican milpa + nixtamalization, Andean freeze-dried chuño & terrace zones, Sahelian mixed herding).',
      'Explain why historians reject rigid geographic determinism while respecting ecological constraints.',
    ],
    investigateTitle: 'Test Geography-Only vs. Geography + Human Choice',
    investigatePrompt:
      'Compare two ways historians explain why Eurasia developed plow-and-livestock grain states while the Americas built vast cities like Tenochtitlan and Cusco without horses or iron plows. Choose a working hypothesis and request the comparative historical evidence!',
    investigateCallout:
      'Geography dealt different starting cards (e.g., wild horses went extinct in the Pleistocene Americas), but human societies played those cards with extraordinary creativity!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'sourdough-photo',
      specimenLabel: 'Comparative Agrarian Systems · Eurasian Grain vs. Mesoamerican Milpa & Andean Terraces',
      dataKind: 'archival-record',
      visualCaption: 'Cereal-based Eurasian baking represents just ONE regional agricultural solution; Mesoamerican maize-beans-squash polyculture and Andean altitude-zoned terraces solved nutrition and soil fertility differently.',
      initialObservation:
        'Before 1492, Eurasia had wheat, rice, cattle, sheep, pigs, and horses across a wide east–west latitude belt, whereas the Americas had maize, potatoes, beans, squash, and Andean camelids across a long north–south axis.',
      hypotheses: [
        {
          id: 'strict-determinism',
          label: 'Hypothesis A: Strict Geographic Determinism',
          summary: 'Geography alone mechanically dictated every outcome—regions without draft animals could never support dense cities or complex engineering.',
        },
        {
          id: 'constraints-plus-agency',
          label: 'Hypothesis B: Ecological Constraints + Human Innovation & Choices',
          summary: 'Local species and climate axes shaped available options, while human chemistry, crop breeding, and political choices produced diverse dense societies.',
        },
      ],
      evidenceRecords: [
        {
          id: 'mammal-inventory',
          label: 'Catalog wild Pleistocene-surviving large mammals (>45 kg) per continent',
          sourceType: 'direct-measurement',
          summary: 'Eurasia retained ~13 major domesticable herd mammals (cattle, horses, sheep, goats, pigs, camels); the Americas retained mainly llamas/alpacas after Pleistocene megafauna extinctions.',
          finding: 'Establishes a genuine biological asymmetry—but does NOT tell you what cities or technologies societies without draft horses actually built!',
          discriminates: false,
        },
        {
          id: 'chinampas-nixtamal-chuño',
          label: 'Archaeological Record of Chinampas, Nixtamalization Chemistry & Andean Vertical Archipelagos',
          sourceType: 'archival-record',
          datingMethod: 'Archaeological excavations + ethnohistorical records (1500 BCE–1500 CE)',
          summary: 'Without plows or horses, Mesoamericans invented nixtamalization (alkaline lime soaking that unlocks bioavailable niacin/amino acids in maize!) and chinampa raised-lake gardens yielding multiple harvests/year to feed >200,000 people in Tenochtitlan; Andeans freeze-dried potatoes into storable chuño across 4,000-m altitude zones; meanwhile, many societies with farmable land deliberately chose mixed foraging or mobile pastoralism.',
          finding: 'Decisive! Geography sets real biological boundaries (like lack of draft horses and Old World herd zoonoses), yet human chemical, agronomic, and political choices built flourishing, radically different civilizations.',
          discriminates: true,
          supportsHypothesisId: 'constraints-plus-agency',
          refutesHypothesisId: 'strict-determinism',
        },
      ],
      decisiveRecordId: 'chinampas-nixtamal-chuño',
    },
    explainTitle: 'Geography Deals the Deck; Human Choices Play the Hand',
    explainPrompt:
      'Jared Diamond famously highlighted real biogeographic differences: crops spread faster east–west across similar day lengths in Eurasia than north–south across tropical barriers in the Americas, and Eurasia’s crowd livestock incubated zoonotic diseases (smallpox, measles). Yet historians and anthropologists emphasize that geography is never destiny: human societies invented chemical food processing (nixtamalization, sourdough fermentation), irrigation, and vastly different political institutions in similar environments.',
    formulaEquation: 'Historical Outcome  =  (Local Ecology & Species)  ×  (Contingency)  ×  (Human Choices & Institutions)',
    formulaCaption: 'Ignoring geography misses real material limits; ignoring human agency misses why neighboring valleys often built completely different worlds.',
    workedExample: {
      title: 'Worked Example: Why Nixtamalization Prevented Pellagra in Mesoamerica',
      problem: 'Untreated maize locks Vitamin B3 (niacin) in bound chemical complexes. When maize spread to Europe and the US South in the 1700s–1800s WITHOUT traditional Mesoamerican lime soaking, deadly pellagra outbreaks followed. Why?',
      steps: [
        {
          expression: 'Mesoamerican chemistry (~1500 BCE): Boil maize in wood-ash or slaked lime Ca(OH)₂',
          explanation: 'Alkaline pH hydrolyzes hemicellulose hulls and releases bound niacin and tryptophan—turning maize + beans into a complete protein diet.',
        },
        {
          expression: 'Cultural omission in 1800s Europe/US: Adopted the CROP but left behind the KNOWLEDGE',
          explanation: 'Crops do not work by biology alone—culinary and chemical collective learning is half the technology!',
        },
      ],
      takeaway: 'Human cultural knowledge transforms raw wild biology into livable civilization.',
    },
    professorNoteTitle: 'Debating Geographic Determinism in World History',
    professorNoteFormula: 'East–West Axis (Shared Photoperiod/Climate)  vs.  Andean Vertical Ecological Complementarity',
    professorNoteBody:
      'Modern historical scholarship balances biogeography (Diamond 1997) with deep critiques from archaeologists and historians (e.g., McNeill, Graeber & Wengrow, Scott) who point out that early grain states were neither automatic nor universally preferred—many communities cultivated crops seasonally, built egalitarian towns, or resisted centralized grain taxation. Giving both ecological constraints and institutional agency proportional weight produces far sharper historical explanations.',
    professorNoteValidity:
      'Causal discipline: Whenever an explanation claims "Geography forced X," check for a counterexample in a similar climate zone that made a different institutional choice.',
    quizTitle: 'Check Your Causal Reasoning',
    quizPrompt: 'When maize was brought from Mexico to parts of Europe and Africa without the traditional Mesoamerican process of soaking kernels in alkaline lime (nixtamalization), communities relying heavily on corn suffered vitamin deficiency (pellagra).',
    quizQuestion: 'What does this historical episode demonstrate about agriculture?',
    quizOptions: [
      {
        id: 'a',
        label: 'A crop’s real-world success depends on BOTH plant genetics AND culturally accumulated processing knowledge—not biology alone',
        isCorrect: true,
        feedback:
          'Exactly right! Food systems pair biological species with chemical and culinary collective learning (like nixtamalization for maize or sourdough fermentation for wheat).',
      },
      {
        id: 'b',
        label: 'Maize cannot grow in soil outside Mexico',
        isCorrect: false,
        feedback:
          'Maize grew abundantly across Europe, Africa, and Asia—the bottleneck was cultural omission of alkaline lime processing, not soil fertility.',
      },
      {
        id: 'c',
        label: 'Geography alone dictates human nutrition without any role for cooking technology',
        isCorrect: false,
        feedback:
          'Alkaline cooking chemistry directly altered the nutritional value of the exact same grain—proving human technological choices matter immensely.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Comparative Archaeology, Biogeography & Nutritional Chemistry',
      whatItEstablishes:
        'Continental differences in wild domesticable species and climate axes created real ecological asymmetries, while human agronomic and chemical innovations (nixtamalization, chinampas, terraces) built diverse complex societies.',
      whatRemainsUncertain:
        'Historians continue to debate the relative causal weight of biogeography versus contingent institutional and political choices in long-run Eurasian vs. American trajectories.',
      competingInterpretations: [
        {
          claim: 'Biogeographic endowments (mammal species, east–west axis, disease pools) played a decisive foundational role',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Explains real pre-1492 asymmetries in draft power, pack animals, and Old World zoonotic pathogens.',
        },
        {
          claim: 'Institutional choices, trade networks, and cultural engineering weigh equally heavily against rigid determinism',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Demonstrated by massive non-plow cities (Tenochtitlan, Teotihuacan, Cusco) and varied political systems within identical climates.',
        },
      ],
      sources: [
        {
          citation: 'Katz, S. H., Hediger, M. L. & Valleroy, L. A. (1974), Traditional Maize Processing Techniques in the New World',
          institutionOrJournal: 'Science 184(4138), 765–773',
          url: 'https://doi.org/10.1126/science.184.4138.765',
        },
        {
          citation: 'Smith, B. D. (2001), Low-Level Food Production (Why Societies Mixed Foraging & Farming)',
          institutionOrJournal: 'Journal of Archaeological Research 9, 1–43',
          url: 'https://doi.org/10.1023/A:1009436110049',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Acids, Bases & pH Chemistry',
        bridgeTitle: 'How Alkaline pH Unlocks Nutrients in Nixtamalization',
        explanation: 'Connect wood-ash and lime Ca(OH)₂ cooking chemistry to pH and bases in Chemistry.',
        targetLessonId: 'chem-c-6-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-6-4',
    unitId: 'bh-u6',
    courseCode: 'BH6.4',
    badgeLabel: 'Transfer Case',
    title: 'Why Rich Coastal Societies Delayed Farming',
    subtitle: 'If farming was obviously "better," why did prosperous Pacific Northwest and Japanese Jōmon communities live in settled villages for thousands of years WITHOUT full-time cereal farming?',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 6 · Unit Transfer Case',
    centralQuestion: 'What does skeletal and archaeological evidence reveal about the real trade-offs of early farming?',
    interactionSummary: 'Compare the "inevitable progress" myth against bioarchaeological bone/tooth records and salmon/acorn resource economics.',
    observableOutcome: 'Evaluate why communities sometimes chose rich foraging or low-level food production over full-time grain farming.',
    prerequisiteIds: ['bh-c-6-3'],
    prerequisites: ['BH6.3 Geography, Species & Choice'],
    learningObjectives: [
      'Read bioarchaeological evidence (stature, enamel hypoplasia, dental cavities, joint wear) comparing early farmers and foragers.',
      'Explain why salmon-rich Pacific Northwest and Jōmon chestnut-shellfish societies built permanent towns without intensive cereal fields.',
      'Replace simplistic "progress ladders" with trade-off analysis (calories per hectare vs. labor, diet variety, and crowd disease).',
    ],
    investigateTitle: 'Transfer Puzzle: Settled Towns With Pottery—Yet No Grain Fields',
    investigatePrompt:
      'In Jōmon Japan (~14,000–3,000 yr ago) and the Pacific Northwest coast of North America, people lived in permanent wooden towns, carved monumental art, stored abundant seasonal food, and knew neighboring crops—yet did NOT switch to full-time grain agriculture for millennia! Test why.',
    investigateCallout:
      'Early farming supported MORE people per square kilometer—but often at the cost of harder work, narrower diets, tooth decay, and crowd infections!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'rachis-seeds',
      specimenLabel: 'Bioarchaeology & Resource Economics · Settled Foragers vs. Early Farmers',
      dataKind: 'direct-measurement',
      visualCaption: 'Comparing skeletal stature, dental caries, and labor hours reveals why farming was a trade-off rather than an effortless upgrade for individual health.',
      initialObservation:
        'Several coastal and temperate forest societies stayed non-agricultural (or managed orchards/clams without grain fields) long after knowing about crops.',
      hypotheses: [
        {
          id: 'ignorant-of-plants',
          label: 'Hypothesis A: They Simply Didn’t Understand How Seeds Grow',
          summary: 'Non-farming communities lacked the basic botanical observation that planted seeds sprout.',
        },
        {
          id: 'rational-tradeoffs',
          label: 'Hypothesis B: Rich Local Ecosystems & Real Costs of Early Farming',
          summary: 'Foragers knew plant biology intimately (tending chestnut groves and clam gardens), but intense cereal farming brought harder toil, famine risk, and worse individual nutrition.',
        },
      ],
      evidenceRecords: [
        {
          id: 'pottery-presence',
          label: 'Note that Jōmon communities invented some of the world’s earliest ceramic pottery (~16,000 years ago)',
          sourceType: 'direct-measurement',
          summary: 'Proves sedentary storage and complex craft technology existed thousands of years before wet-rice farming reached Japan (~3,000 years ago).',
          finding: 'Refutes the myth that pottery and permanent villages only appear AFTER farming—and invites us to check skeletal health!',
          discriminates: false,
        },
        {
          id: 'bioarchaeology-skeletal',
          label: 'Bioarchaeological Stature, Dental Caries & Enamel Stress + Managed Groves/Clam Gardens',
          sourceType: 'direct-measurement',
          datingMethod: 'Skeletal health records & carbon/nitrogen stable isotope (δ¹³C, δ¹⁵N) diet reconstruction across global transitions',
          summary: 'Across early Neolithic Europe, the Levant, and Mesoamerica, switching to starchy cereals coincided with a ~5–10 cm drop in average adult height, sharp spikes in dental cavities, anemia, and knee/spine wear. Meanwhile, Jōmon communities actively managed chestnut orchards and Pacific Northwest nations engineered intertidal clam gardens—high return for less drudgery!',
          finding: 'Decisive! People understood plant and marine management deeply; delaying full-time grain farming in salmon- and nut-rich environments was a sensible ecological choice, not ignorance.',
          discriminates: true,
          supportsHypothesisId: 'rational-tradeoffs',
          refutesHypothesisId: 'ignorant-of-plants',
        },
      ],
      decisiveRecordId: 'bioarchaeology-skeletal',
    },
    explainTitle: 'More People Per Hectare, Harder Life Per Person (At First)',
    explainPrompt:
      'Why did farming eventually spread across most of the globe if early farmers were shorter and worked longer hours? Because agriculture multiplied carrying capacity by 10×–100× per square kilometer! Once farming populations grew denser, they could outnumber neighbors and sustain permanent villages—even when individual well-being initially dipped.',
    formulaEquation: 'Carrying Capacity: Foraging (~0.1–1 person/km²)  →  Early Farming (~10–50 people/km²)',
    formulaCaption: 'Population density skyrocketed with farming, reshaping demography, property, and eventually cities—even though early farmers paid real health and labor costs.',
    workedExample: {
      title: 'Worked Example: Reading Tooth Cavities & Stature as Economic Evidence',
      problem: 'A skeletal collection from 10,000 years ago (foragers) shows 1% tooth cavities and 172 cm mean male height; a collection from 7,000 years ago in the same valley (wheat farmers) shows 12% cavities and 164 cm height. What happened?',
      steps: [
        {
          expression: 'Cavity jump (1% → 12%) + high starch wear → Diet shifted heavily to sticky carbohydrate grains',
          explanation: 'Oral bacteria ferment cereal starches into enamel-eroding acid.',
        },
        {
          expression: 'Stature drop (172 cm → 164 cm) → Less protein diversity + childhood crowd infections',
          explanation: 'Bioarchaeology lets historians measure living standards directly from bones—even before writing existed!',
        },
      ],
      takeaway: 'Historical transitions are almost always trade-offs, never simple one-way "progress" arrows.',
    },
    professorNoteTitle: 'The Osteological Paradox & Regional Variation in Agricultural Health',
    professorNoteFormula: 'Nitrogen Isotopes (δ¹⁵N, Protein Level)  +  Carbon Isotopes (δ¹³C, Plant Type)  +  Tooth Enamel Stress Lines',
    professorNoteBody:
      'Bioarchaeologists (Larsen 2014; Cohen & Armelagos) documented widespread health declines at many agricultural transitions, yet caution against the "Osteological Paradox" (Wood et al. 1992): skeletons showing healed stress lesions belonged to people who SURVIVED childhood illness, whereas acute epidemics kill without marking bone. Moreover, in some regions (like wet-rice Southeast Asia), early health impacts were milder than in maize-monoculture zones—underscoring regional diversity.',
    professorNoteValidity:
      'Analytical guard: Avoid romanticizing either foraging or farming; both entailed genuine risks (seasonal hunger vs. crowd epidemics and inequality).',
    quizTitle: 'Transfer Check: Weighing Historical Trade-offs',
    quizPrompt: 'Archaeologists find that early farming populations grew rapidly in numbers even while average adult stature fell by several centimeters compared to earlier foragers.',
    quizQuestion: 'How can a population grow FASTER while individual adult height decreases?',
    quizOptions: [
      {
        id: 'a',
        label: 'Starchy cereal surpluses and settled villages allowed shorter birth intervals and far higher population density per hectare, even with narrower nutrition and more infections',
        isCorrect: true,
        feedback:
          'Sharp demographic reasoning! Higher calorie yield per hectare plus sedentism raises total fertility and population density even when individual nutritional diversity drops.',
      },
      {
        id: 'b',
        label: 'Shorter people automatically live 300 years longer than taller people',
        isCorrect: false,
        feedback:
          'Reduced stature during early farming reflects childhood nutritional/infectious stress rather than longer lifespans.',
      },
      {
        id: 'c',
        label: 'Because early farmers stopped having children completely',
        isCorrect: false,
        feedback:
          'Quite the opposite—archaeological cemetery age profiles show sharp increases in infant/juvenile shares, confirming higher birth rates ("Neolithic Demographic Transition").',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Bioarchaeology, Stable Isotope Diet Analysis & Ethnoecology',
      whatItEstablishes:
        'Rich coastal/forest societies (Jōmon, Pacific Northwest) maintained sedentary communities without full grain farming, and early agricultural transitions frequently traded higher carrying capacity against narrower diets and crowd stress.',
      datingMethod:
        'Direct bone-collagen {{term:radiometric-dating|radiocarbon (¹⁴C) dating}} plus carbon and nitrogen {{term:stable-isotopes|stable isotope diet analysis}}.',
      whatRemainsUncertain:
        'Interpreting lesion frequencies across the Osteological Paradox and reconstructing exact mortality rates among prehistoric populations.',
      sources: [
        {
          citation: 'Larsen, C. S. (2014), Bioarchaeology: Interpreting Behavior from the Human Skeleton (Agricultural Transitions)',
          institutionOrJournal: 'Cambridge University Press',
          url: 'https://doi.org/10.1017/CBO9781139020398',
        },
        {
          citation: 'Crawford, G. W. (2011), Advances in Understanding Early Agriculture in Japan (Jōmon Management)',
          institutionOrJournal: 'Current Anthropology 52(S4), S331–S345',
          url: 'https://doi.org/10.1086/658369',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Everyday Bread & Deep History',
        bridgeTitle: 'Notice 10,000 Years of Domestication in a Loaf of Bread',
        explanation: 'Inspect a crusty sourdough loaf right on your table in Lesson BH6.5.',
        targetLessonId: 'bh-c-6-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-6-5',
    unitId: 'bh-u6',
    courseCode: 'BH6.5',
    badgeLabel: 'Notice From Home',
    title: 'A Loaf of Sourdough Bread',
    subtitle: 'Cut open a slice of crusty bread: the spongy air pockets, golden wheat head, and wild grass beside it hold 11,000 years of genetics, microbiology, and chemistry.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 6 · Everyday Noticing',
    centralQuestion: 'What physical clues inside an ordinary loaf of bread reveal ancient plant hybridization, microbial fermentation, and modern nitrogen chemistry?',
    interactionSummary: 'Click 4 clues on the sourdough-and-wheat photographic specimen to trace wild grass ancestors, gluten polyploidy, yeast CO₂ bubbles, and Maillard crust chemistry.',
    observableOutcome: 'Read an ordinary slice of bread across cosmic, botanical, microbial, and industrial timescales.',
    prerequisiteIds: ['bh-c-6-4'],
    prerequisites: ['BH6.4 Why Rich Coastal Societies Delayed Farming'],
    learningObjectives: [
      'Compare plump non-shattering domesticated wheat ears with slender wild grass spikelets.',
      'Explain how bread wheat’s 6-set (hexaploid) genome resulted from rare natural hybridization in ancient farm fields.',
      'Connect airy sourdough crumb bubbles to wild yeast and lactic-acid bacteria co-domesticated alongside bakers.',
    ],
    investigateTitle: 'Inspect Four Histories Inside One Loaf of Bread',
    investigatePrompt:
      'Click numbered markers 1–4 on this close-up specimen of a sliced sourdough loaf beside domesticated wheat ears and wild grass. Notice how your morning toast connects Fertile Crescent fields, accidental genetic hybridization, and living microbes!',
    investigateCallout:
      'Bread wheat (Triticum aestivum) is a biological accident of farming itself: ~8,500 years ago near the Caspian Sea, domesticated emmer wheat crossed naturally with wild goatgrass (Aegilops tauschii), giving bread its stretchy gluten!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'sourdough-photo',
      objectTitle: 'A Loaf of Sourdough Bread & Wheat Ears',
      dataKind: 'direct-measurement',
      specimenCaption: 'Click points 1–4 to inspect air-pocket fermentation, caramelized crust, plump non-shattering wheat ears, and wild grass ancestors.',
      atHomePrompt:
        'Next time you slice a loaf of crusty bread, look closely at the stretchy holes inside the crumb: those bubbles were inflated by CO₂ exhaled by yeast (Saccharomyces cerevisiae) trapped inside stretchy gluten proteins that only appeared after emmer wheat hybridized with wild goatgrass ~8,500 years ago!',
      clues: [
        {
          id: 'bread-crumb',
          label: 'Spongy Air Pockets (Yeast CO₂ + Gluten Network)',
          xPct: 62,
          yPct: 72,
          timescale: '~8.5 kyr-ago wheat hybrid + ancient Egyptian/Levantine baking',
          detail: 'Hexaploid bread wheat carries the D-genome from wild goatgrass, producing elastic glutenin proteins that trap yeast CO₂ bubbles instead of collapsing into flat crackers.',
          evidenceToLookFor: 'Pull apart a warm slice—stretchy strands show gluten elasticity, while tart flavor comes from Lactobacillus bacteria.',
        },
        {
          id: 'bread-crust',
          label: 'Caramelized Golden Crust (Maillard Chemistry & Hearth Fire)',
          xPct: 67,
          yPct: 48,
          timescale: '>400 kyr-ago controlled fire + ~14 kyr-ago earliest flatbreads',
          detail: 'Above ~140 °C, wheat sugars and amino acids undergo Maillard browning—making grain calories easier to digest and tastier. Charred flatbread crumbs at Shubayqa 1 (Jordan) actually predate farming at ~14,400 years ago!',
          evidenceToLookFor: 'Notice how dark-amber crust tastes dramatically richer than pale uncooked dough—heat unlocks hundreds of flavor molecules.',
        },
        {
          id: 'domesticated-wheat',
          label: 'Plump, Non-Shattering Wheat Ears',
          xPct: 29,
          yPct: 64,
          timescale: '~11.5–8.5 kyr-ago Fertile Crescent domestication',
          detail: 'Packed tightly with large starch-rich grains that cling firmly to the stalk until threshed—completely dependent on human farmers to sow them.',
          evidenceToLookFor: 'Compare a plump golden wheat head to thin wild roadside grass—10,000 years of selection multiplied grain mass dramatically.',
        },
        {
          id: 'wild-grass',
          label: 'Slender Wild Grass Spikelets',
          xPct: 22,
          yPct: 80,
          timescale: 'Miocene grass evolution (~20 Myr ago)',
          detail: 'Small seeds, brittle shattering stems, and long awns built to drill seeds into wild soil without human help—the starting material foragers first gathered.',
          evidenceToLookFor: 'Rub a ripe wild roadside grass head in late summer—watch how effortlessly it shatters apart in your fingers!',
        },
      ],
    },
    explainTitle: 'Even Bread Predates Farming—and Reshaped Human Society',
    explainPrompt:
      'In 2018, archaeologists at Shubayqa 1 in northeastern Jordan identified charred flatbread crumbs made from wild einkorn and club-rush tubers dated to ~14,400 years ago—3,000 years BEFORE full cereal domestication! Hunger for reliable bread and porridge may have helped motivate early cultivation itself.',
    formulaEquation: 'Emmer Wheat (AABB, 28 chr)  ×  Wild Goatgrass (DD, 14 chr)  →  Bread Wheat (AABBDD, 42 chr)',
    formulaCaption: 'A rare natural cross in early Caspian/Near Eastern farm fields gave humanity stretchy, high-rising bread.',
    workedExample: {
      title: 'Worked Example: Counting the Layers of History Inside One Breakfast Slice',
      problem: 'List three genuinely different timescales physically present in one slice of modern sourdough bread.',
      steps: [
        {
          expression: 'Cosmic/Geo (>4.54 Gyr): Carbon, oxygen, phosphorus forged in ancient stars; soil minerals weathered from rock',
          explanation: 'Every starch and gluten molecule reuses stellar nuclei assembled before Earth existed.',
        },
        {
          expression: 'Botanical/Agri (~11.5–8.5 kyr ago): Domesticated emmer × goatgrass hybridization + wild yeast fermentation',
          explanation: 'Verified by charred rachis scars, Shubayqa 1 bread crumbs, and hexaploid wheat genomics.',
        },
        {
          expression: 'Industrial (~1913–Present): ~50% of nitrogen atoms in modern flour proteins come from Haber–Bosch factories!',
          explanation: 'We will explore that astonishing 20th-century nitrogen story in Unit 8—and trace bread in the Capstone!',
        },
      ],
      takeaway: 'Once you know what clues to look for, breakfast becomes a museum exhibit spanning 13.8 billion years.',
    },
    professorNoteTitle: 'Shubayqa 1 Natufian Bread & Hexaploid Wheat Phylogenomics',
    professorNoteFormula: 'Triticum turgidum (4x = 28) + Aegilops tauschii (2x = 14) → T. aestivum (6x = 42, ~8.5–9 kyr ago)',
    professorNoteBody:
      'Arranz-Otaegui et al. (2018) used scanning electron microscopy (SEM) on charred amorphous food matrices from a 14,400-year-old Natufian hunter-gatherer fireplace at Shubayqa 1 to identify milled wild cereal starch cell walls and fermentation-like air voids—pushing breadmaking millennia prior to agriculture. Genomic sequencing of bread wheat’s D-subgenome traces its critical elasticity genes to a narrow hybridization bottleneck near the southern Caspian coast.',
    professorNoteValidity:
      'Provenance limit (previewing Capstone BH8.5): Examining a supermarket loaf reveals its deep botanical and chemical heritage, but CANNOT tell you which specific farms grew the blended flour without mill traceability records or Sr/O isotopes.',
    quizTitle: 'Field Check: Reading Bread Across Scales',
    quizPrompt: 'Archaeologists found 14,400-year-old charred flatbread crumbs made from WILD grains at Shubayqa 1 in Jordan.',
    quizQuestion: 'Why was finding bread made from wild grain 3,000 years before farming such a revealing discovery?',
    quizOptions: [
      {
        id: 'a',
        label: 'It shows intensive grain grinding and baking began among hunter-gatherers BEFORE full domestication—and may have encouraged later cereal farming',
        isCorrect: true,
        feedback:
          'Exactly right! Culinary practices and seed processing evolved first, creating strong incentives to tend and eventually domesticate wild cereals.',
      },
      {
        id: 'b',
        label: 'It proves wheat cannot grow in the wild without modern tractors',
        isCorrect: false,
        feedback:
          'Wild einkorn and barley still grow abundantly across hillsides in Southwest Asia today—foragers harvested thick natural stands long before planting fields.',
      },
      {
        id: 'c',
        label: 'It proves yeast did not exist until the 19th century',
        isCorrect: false,
        feedback:
          'Wild yeasts and lactic-acid bacteria live naturally on grain husks and in the air, driving sourdough fermentation for thousands of years.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Electron-Microscopy Plant Archaeology, Wheat Genomics & Radiocarbon',
      whatItEstablishes:
        'Wild-grain breadmaking dates back at least 14,400 years (Shubayqa 1), and modern bread wheat arose from natural hybridization between domesticated emmer and wild goatgrass ~8,500–9,000 years ago.',
      datingMethod:
        'Direct {{term:radiometric-dating|radiocarbon (¹⁴C) dating}} on Shubayqa 1 charred food remains plus plant-genome family-tree dating.',
      whatRemainsUncertain:
        'Whether the 14,400-year-old Shubayqa flatbread was an everyday staple or a labor-intensive special feasting food remains open.',
      sources: [
        {
          citation: 'Arranz-Otaegui, A. et al. (2018), Archaeobotanical evidence reveals the origins of bread 14,400 years ago in northeastern Jordan',
          institutionOrJournal: 'PNAS 115(31), 7925–7930',
          url: 'https://doi.org/10.1073/pnas.1801071115',
        },
        {
          citation: 'Marcussen, T. et al. (2014), Ancient hybridizations among the ancestral genomes of bread wheat',
          institutionOrJournal: 'Science 345(6194), 1250092',
          url: 'https://doi.org/10.1126/science.1250092',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Cities, Grain Rations & Writing',
        bridgeTitle: 'Next Unit: How Grain Accounting Invented Writing',
        explanation: 'Follow stored barley and wheat straight into Uruk’s 5,200-year-old proto-cuneiform clay tablets.',
        targetLessonId: 'bh-c-7-1',
      },
    ],
  }),
];
