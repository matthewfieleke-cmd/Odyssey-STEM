import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';

export const BH_MODULE_7_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-7-1',
    unitId: 'bh-u7',
    courseCode: 'BH7.1',
    title: 'Accounting Before Poetry: Uruk’s Proto-Cuneiform Tablets',
    subtitle: 'Most people imagine writing was invented for myths or love poems—inspect a 5,200-year-old clay tablet from Uruk and see what the earliest writers actually wrote.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 7 · Early Writing & Administration',
    centralQuestion: 'Why did humanity’s earliest known writing system begin as grain receipts and labor ledgers rather than stories?',
    interactionSummary: 'Inspect a proto-cuneiform clay tablet visual, choose between literary vs. administrative origin hypotheses, and examine the Cuneiform Digital Library Initiative (CDLI) census of Uruk IV–III.',
    observableOutcome: 'Explain how dense urban surpluses created external memory pressures that drove the invention of accounting scripts.',
    prerequisiteIds: ['bh-c-6-5'],
    prerequisites: ['BH6.5 A Loaf of Sourdough Bread'],
    learningObjectives: [
      'Read numerical impressions and commodity pictographs on proto-cuneiform tablets.',
      'Explain why >85% of the ~5,000 earliest Uruk tablets are administrative receipts (barley, beer, sheep, labor).',
      'Compare independent writing/recording inventions (Mesopotamian cuneiform, Egyptian hieroglyphs, Shang oracle bones, Maya glyphs, Andean khipu).',
    ],
    investigateTitle: 'Inspect a 5,200-Year-Old Clay Tablet From Uruk',
    investigatePrompt:
      'Around 3200 BCE, Uruk in southern Iraq swelled to ~40,000 residents—far too many strangers to remember who owed how many bushels of barley! Inspect this proto-cuneiform tablet specimen, pick a hypothesis about what the earliest texts say, and request the archival breakdown.',
    investigateCallout:
      'The earliest human name ever recorded in writing wasn’t a king or poet—it was "Kushim," a Mesopotamian accountant signing off on ~29,086 measures of barley for brewing beer!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'cuneiform-photo',
      specimenLabel: 'Uruk IV–III Proto-Cuneiform Tablet (c. 3200–3000 BCE)',
      dataKind: 'archival-record',
      visualCaption: 'Impressed circular/crescent number punches and reed-stylus commodity boxes track rations and livestock—long before literary epics were written down.',
      initialObservation:
        'Roughly 5,000 baked and sun-dried clay tablets were unearthed from rubbish fills in Uruk’s Eanna temple precinct (~3200–3000 BCE).',
      hypotheses: [
        {
          id: 'poetry-first',
          label: 'Hypothesis A: Invented Primarily for Epics, Myths & Royal Speeches',
          summary: 'Early scribes invented writing to preserve spoken poetry and royal biographies.',
        },
        {
          id: 'accounting-first',
          label: 'Hypothesis B: Invented Primarily for Urban Accounting & External Memory',
          summary: 'Managing grain storage, livestock herds, and labor rations across tens of thousands of people exceeded human memory, spurring numeric tallies.',
        },
      ],
      evidenceRecords: [
        {
          id: 'gilgamesh-date',
          label: 'Check the archaeological date of the earliest written Gilgamesh epic poems',
          sourceType: 'archival-record',
          summary: 'Earliest Sumerian Bilgamesh literary tablets date to ~2100 BCE—a FULL 1,100 YEARS after Uruk’s first tablets!',
          finding: 'Strongly suggests literature came much later—now let’s check what the actual 3200 BCE Uruk tablets contain.',
          discriminates: false,
        },
        {
          id: 'cdli-uruk-corpus',
          label: 'Cuneiform Digital Library Initiative (CDLI) Census of All ~5,000 Uruk IV–III Tablets',
          sourceType: 'archival-record',
          datingMethod: 'Stratigraphic context of Eanna IVa–III levels (~3200–3000 BCE)',
          summary: 'Over 85% of the entire Uruk archaic corpus are economic ledgers tracking barley rations, beer, sheep, textiles, and work crews (complete with mathematical totals on the back!); the remaining ~15% are lexical word lists used to train new accountants. Zero myths or royal histories appear.',
          finding: 'Decisive! In Mesopotamia, writing grew directly out of clay accounting tokens and sealed bullae to manage urban surpluses—full phonetic literature emerged centuries later.',
          discriminates: true,
          supportsHypothesisId: 'accounting-first',
          refutesHypothesisId: 'poetry-first',
        },
      ],
      decisiveRecordId: 'cdli-uruk-corpus',
    },
    explainTitle: 'External Memory Scaled Collective Learning Beyond Oral Recall',
    explainPrompt:
      'Human spoken language is hundreds of thousands of years old—stories and oral histories thrived everywhere without ink. Writing emerged independently in at least four regions (Mesopotamia ~3200 BCE, Egypt ~3200 BCE, Shang China ~1250 BCE, Mesoamerica ~600 BCE—plus knotted Andean khipus!) for different immediate needs: barley ledgers in Uruk, royal labels in Egypt, divination oracle bones in China, and dynastic calendars in Mesoamerica.',
    formulaEquation: 'Oral Memory (Limited by Human Lifespan)  →  Written Archive (Exact Transmission Across Millennia)',
    formulaCaption: 'Once symbols broke free from commodity tallies via the rebus principle (representing spoken sounds), writing could record law, astronomy, math, and poetry.',
    workedExample: {
      title: 'Worked Example: How the Rebus Principle Turned Accounting Into Full Language',
      problem: 'You can draw a picture of a barley stalk or a sheep—but how do you write an abstract verb or a person’s name like "Enlil-ti" ("Enlil makes live")?',
      steps: [
        {
          expression: 'In Sumerian, the word for "arrow" (ti) sounded identical to the word for "life" (ti)',
          explanation: 'Scribes borrowed the easy-to-draw arrow sign purely for its SOUND /ti/!',
        },
        {
          expression: 'Combining sound signs (syllables) + meaning signs (determinatives) unlocked full spoken language',
          explanation: 'A practical bookkeeping tool accidentally created humanity’s most powerful amplifier of collective learning!',
        },
      ],
      takeaway: 'Technologies invented for narrow bookkeeping often unlock transformative side effects centuries later.',
    },
    professorNoteTitle: 'Why Comparing Four Independent Scripts Prevents Over-Generalization',
    professorNoteFormula: 'Uruk (Accounting)  |  Egypt (Royal Tags & Tombs)  |  Anyang/Shang (Divination)  |  Andes (3D Khipu Cords)',
    professorNoteBody:
      'While Denise Schmandt-Besserat and Hans Nissen proved Mesopotamian cuneiform grew from administrative accounting, Egyptologists (Dreyer, Tomb U-j at Abydos ~3250 BCE) find early Egyptian glyphs on elite royal grave tags, and Shang Chinese oracle bones (~1250 BCE) record royal divination (though perishable bamboo administrative ledgers may have rotted away!). Meanwhile, the Inca administered a 10-million-person empire without paper ink using knotted cotton/camelid khipu cords—a reminder that "civilization" does not require one single script format.',
    professorNoteValidity:
      'Preservation bias alert: Baked clay tablets survive 5,000 years in Iraqi soil, whereas birch bark, palm leaves, bamboo slips, and textile khipus decay rapidly—so surviving archives always bias what we see first!',
    quizTitle: 'Check Your Archival Evidence Reasoning',
    quizPrompt: 'Suppose a historian says: "Because the oldest surviving Chinese writing (~1250 BCE) is carved on ox bones and turtle shells for royal divination, Shang people definitely never kept everyday administrative records."',
    quizQuestion: 'What key methodological caution should you apply to that claim?',
    quizOptions: [
      {
        id: 'a',
        label: 'Preservation bias! Bone and baked clay survive millennia, whereas perishable bamboo slips or silk brushes (which the Shang pictogram for "book" 冊 actually depicts!) rot in soil',
        isCorrect: true,
        feedback:
          'Brilliant archival skepticism! The very Shang character for "document" (冊) shows tied bamboo strips—proving perishable records existed even when only bone survived.',
      },
      {
        id: 'b',
        label: 'Shang people had no spoken language until 1250 BCE',
        isCorrect: false,
        feedback:
          'Every human society had fully complex spoken language tens of thousands of years before writing; Shang oracle-bone script was already a mature writing system.',
      },
      {
        id: 'c',
        label: 'Baked clay tablets cannot preserve numbers',
        isCorrect: false,
        feedback:
          'Over 85% of Uruk’s clay tablets are numerical accounting ledgers with sophisticated base-60 and grain-measure arithmetic.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Excavated Clay Archives (Cuneiform Digital Library) & Script Analysis',
      whatItEstablishes:
        'Over 85% of Uruk IV–III proto-cuneiform tablets (~3200–3000 BCE) are administrative accounting records; writing emerged independently in at least four regions worldwide.',
      datingMethod: 'Eanna Temple stratigraphic sequencing cross-checked with radiocarbon and Mesopotamian synchronisms.',
      whatRemainsUncertain:
        'Because early proto-cuneiform was logographic (word/concept signs without phonetic endings), scholars still debate whether 100% of Uruk IV scribes spoke Sumerian or a multilingual mix.',
      sources: [
        {
          citation: 'Nissen, H. J., Damerow, P. & Englund, R. K. (1993), Archaic Bookkeeping: Early Writing and Techniques of Economic Administration in the Ancient Near East',
          institutionOrJournal: 'University of Chicago Press',
          url: 'https://press.uchicago.edu/ucp/books/book/chicago/A/bo3637360.html',
        },
        {
          citation: 'Cuneiform Digital Library Initiative (CDLI) — Open Archive of Proto-Cuneiform Tablets',
          institutionOrJournal: 'UCLA / Max Planck Institute / University of Oxford',
          url: 'https://cdli.earth/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Information Encoding & Symbols',
        bridgeTitle: 'From Clay Tallies to Binary Data',
        explanation: 'Compare ancient base-60 accounting symbols with binary representation in Computer Science.',
        targetLessonId: 'cs-c-3-1',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-7-2',
    unitId: 'bh-u7',
    courseCode: 'BH7.2',
    title: 'Three Cities, Three Blueprints: Uruk, Mohenjo-daro & Teotihuacan',
    subtitle: 'Did living in a dense ancient city always require a god-king and a giant palace? Compare three city plans and let the bricks answer.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 7 · Comparative Urbanism & Choices',
    centralQuestion: 'How do street grids, drainage pipes, and housing footprints reveal radically different ways ancient cities governed themselves?',
    interactionSummary: 'Compare excavated layouts of Uruk, Mohenjo-daro, and Teotihuacan to test whether urban density automatically forces despotic monarchy.',
    observableOutcome: 'Read architectural layouts as evidence of political institutions, public infrastructure, and collective governance.',
    prerequisiteIds: ['bh-c-7-1'],
    prerequisites: ['BH7.1 Accounting Before Poetry'],
    learningObjectives: [
      'Compare temple-centered Uruk, sanitation-engineered Mohenjo-daro (Indus), and apartment-compound Teotihuacan (Mexico).',
      'Explain why archaeologists look at housing equality, palaces, and drainage—not just monuments—to infer governance.',
      'Recognize that human societies solved urban coordination through multiple institutional forms.',
    ],
    investigateTitle: 'Read Politics Directly From Three Excavated Street Plans',
    investigatePrompt:
      'Compare the schematic plans of three great ancient cities: Uruk (Iraq, ~3100 BCE), Mohenjo-daro (Pakistan, ~2500 BCE), and Teotihuacan (Mexico, ~400 CE). Did every large city need an autocratic palace at its center? Test the evidence!',
    investigateCallout:
      'Architecture is frozen politics: where a city spends its stone, bricks, and labor—on a single royal tomb, covered street sewers, or spacious multi-family apartments—shows whose priorities shaped it.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'city-plans',
      specimenLabel: 'Comparative Urban Archaeology · Uruk, Mohenjo-daro & Teotihuacan',
      dataKind: 'archival-record',
      visualCaption: 'Three independent urban traditions: Uruk’s canal-fed temple districts, Mohenjo-daro’s baked-brick indoor baths & covered sewers without royal palaces, and Teotihuacan’s vast grid of stuccoed apartment compounds.',
      initialObservation:
        'Each of these three cities housed 40,000–125,000 people—yet their street plans and public buildings look remarkably different.',
      hypotheses: [
        {
          id: 'one-urban-template',
          label: 'Hypothesis A: One Universal "Despotic King" Urban Template',
          summary: 'Any city over 30,000 people inevitably produces a supreme monarch with giant royal palaces, royal tombs, and impoverished huts.',
        },
        {
          id: 'diverse-governance',
          label: 'Hypothesis B: Multiple Institutional Solutions to Dense City Life',
          summary: 'Cities organized labor and infrastructure in diverse ways—including civic councils, shared public sanitation, and collective apartment housing.',
        },
      ],
      evidenceRecords: [
        {
          id: 'population-size',
          label: 'Estimate total population (~40,000 in Uruk & Mohenjo-daro; ~100,000+ in Teotihuacan)',
          sourceType: 'reconstruction',
          summary: 'All three were true metropolises drawing food and craft goods from broad hinterlands.',
          finding: 'Confirms comparable urban scale—so any difference in palaces or housing cannot be blamed merely on tiny village size!',
          discriminates: false,
        },
        {
          id: 'indus-teotihuacan-excavations',
          label: 'Excavated House Plans, Covered Sewers (Mohenjo-daro) & Apartment Compounds (Teotihuacan)',
          sourceType: 'direct-measurement',
          datingMethod: 'Architectural stratigraphy, standardized brick ratios (1:2:4), and obsidian/ceramic workshops',
          summary: 'Mohenjo-daro maintained standardized weights, 1:2:4 kiln-baked bricks, indoor wells, and covered brick street drains across neighborhoods—with ZERO undisputed royal palace, warrior statues, or royal treasure tombs! Similarly, after ~250 CE Teotihuacan halted giant pyramid building and housed most of its ~100,000 residents in ~2,000 spacious, stuccoed, multi-family stone apartment compounds.',
          finding: 'Decisive! Dense urban coordination did NOT follow one deterministic autocratic script—collective civic institutions and public-goods investment appeared early across multiple continents.',
          discriminates: true,
          supportsHypothesisId: 'diverse-governance',
          refutesHypothesisId: 'one-urban-template',
        },
      ],
      decisiveRecordId: 'indus-teotihuacan-excavations',
    },
    explainTitle: 'Cities Are Experiments in Living Together',
    explainPrompt:
      'When tens of thousands of strangers crowd together, every city must solve the same physical problems: food transport, clean water, waste removal, dispute resolution, and craft coordination. What makes human history endlessly fascinating is that Uruk, Mohenjo-daro, and Teotihuacan solved those exact same problems with strikingly different political choices.',
    formulaEquation: 'Urban Coordination = Physical Infrastructure (Water, Grain, Drains)  +  Institutional Choice (Kings, Temples, or Councils)',
    formulaCaption: 'Excavating ordinary houses and drains tells us far more about daily life than staring only at monuments.',
    workedExample: {
      title: 'Worked Example: Inferring Standardization Without Deciphered Writing',
      problem: 'The Indus Valley script remains undeciphered today. How do archaeologists STILL know Mohenjo-daro and Harappa (600 km apart!) shared tightly coordinated civic standards?',
      steps: [
        {
          expression: 'Standardized brick ratio 1 : 2 : 4 (height : width : length) across >500,000 km²',
          explanation: 'Builders across hundreds of kilometers manufactured bricks to identical engineering proportions.',
        },
        {
          expression: 'Chert cube balance weights follow exact binary/decimal ratios (1, 2, 4, 8, 16, 32, 64…)',
          explanation: 'Physical weights and covered street drains prove wide regional coordination—even before we can read a single Indus sentence!',
        },
      ],
      takeaway: 'Material artifacts—bricks, drains, weights, and house footprints—speak powerfully even when texts are silent.',
    },
    professorNoteTitle: 'Collective Action Theory in Ancient Urbanism (Blanton, Fargher & Kenoyer)',
    professorNoteFormula: 'Gini Proxy (House Floor-Area Inequality)  +  Public-Goods Investment Ratio',
    professorNoteBody:
      'Comparative archaeologists (Blanton & Fargher; Kohler et al. 2017; Green 2021) now quantify wealth inequality across ancient cities using Gini coefficients of excavated residential house footprints. Cities like Teotihuacan (house-area Gini ~0.12–0.20) and Mohenjo-daro exhibit dramatically lower material inequality and higher broad public-goods infrastructure than autocratic palace-centered regimes—though scholars remain rightly cautious about Indus politics until its short sign system is better understood.',
    professorNoteValidity:
      'Epistemic honesty: Saying Mohenjo-daro shows "no clear royal palace" does NOT prove it was a modern democracy—social hierarchies (e.g., ritual or merchant elites) can exist without colossal palaces or gilded tombs.',
    quizTitle: 'Check Your Comparative Urbanism Reasoning',
    quizPrompt: 'An excavator uncovers a 4,000-year-old city with uniform covered brick street drains running past hundreds of similar-sized houses, standardized trade weights, and no obvious royal palace or giant war reliefs.',
    quizQuestion: 'What is the most careful, evidence-backed conclusion?',
    quizOptions: [
      {
        id: 'a',
        label: 'The city achieved sophisticated civic coordination and broad public infrastructure—likely through more collective or council-based governance rather than monument-centered autocracy, though invisible social ranks remain possible',
        isCorrect: true,
        feedback:
          'Balanced, rigorous archaeology! You read what the bricks and drains positively establish while remaining honest about what architecture alone cannot rule out.',
      },
      {
        id: 'b',
        label: 'No complex society could possibly exist without a giant royal palace, so the city must have been built by accident',
        isCorrect: false,
        feedback:
          'Standardized weights, 1:2:4 bricks, and citywide street sewers prove deliberate, skilled urban planning—just not organized around a single monarch’s palace.',
      },
      {
        id: 'c',
        label: 'Every single resident had identical wealth and zero disagreements',
        isCorrect: false,
        feedback:
          'Lower material inequality in architecture does not automatically prove zero status differences or conflict; careful scholars state both what evidence shows and what stays unknown.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Excavated Urban Architecture, Metrology & Gini Footprint Analysis',
      whatItEstablishes:
        'Ancient metropolises solved urban life through strikingly varied political and architectural forms—from Uruk’s temple bureaucracy to Mohenjo-daro’s public sanitation and Teotihuacan’s apartment compounds.',
      datingMethod: 'Stratigraphic excavations, ceramic seriation, and radiocarbon dating (~3100 BCE–550 CE).',
      whatRemainsUncertain:
        'Because the Indus script remains undeciphered and Teotihuacan left few dynastic texts, the exact political mechanics (councils, merchant guilds, or rotating offices) remain actively investigated.',
      sources: [
        {
          citation: 'Green, A. S. (2021), Killing the Priest-King: Addressing Egalitarianism in the Indus Civilization',
          institutionOrJournal: 'Journal of Archaeological Research 29, 153–202',
          url: 'https://doi.org/10.1007/s10814-020-09147-9',
        },
        {
          citation: 'Froese, T., Gershenson, C. & Manzanilla, L. R. (2014), Can Government Be Self-Organized? A Mathematical Model of the Collective Social Organization of Ancient Teotihuacan',
          institutionOrJournal: 'PLOS ONE 9(10), e109966',
          url: 'https://doi.org/10.1371/journal.pone.0109966',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Long-Distance Trade Networks',
        bridgeTitle: 'Next: Follow Cargo Across the Bronze-Age Mediterranean',
        explanation: 'See how cities depended on fragile, thousands-of-kilometers-long trade networks in Lesson BH7.3.',
        targetLessonId: 'bh-c-7-3',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-7-3',
    unitId: 'bh-u7',
    courseCode: 'BH7.3',
    title: 'The Uluburun Shipwreck & Fragile Bronze-Age Networks',
    subtitle: 'Bronze requires 90% copper + 10% tin—two metals almost never found in the same mountain! Dive onto a 3,300-year-old shipwreck off Turkey to see ancient globalization.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 7 · Trade Networks & Interdependence',
    centralQuestion: 'How does one sunken ship’s cargo prove ancient Mediterranean empires were tightly interdependent—and vulnerable to systemic collapse?',
    interactionSummary: 'Inspect the Uluburun shipwreck’s multi-continental cargo map and lead/tin isotope provenance to see why Bronze Age empires needed far-flung trade.',
    observableOutcome: 'Use isotope provenance of archaeological cargo to trace long-distance trade networks and explain systemic fragility.',
    prerequisiteIds: ['bh-c-7-2'],
    prerequisites: ['BH7.2 Three Cities, Three Blueprints'],
    learningObjectives: [
      'Explain the geological bottleneck of bronze (copper in Cyprus vs. tin in Afghanistan/Central Asia/Cornwall).',
      'Read the Uluburun shipwreck (~1320 BCE) as a frozen snapshot of 10-region Late Bronze Age commerce.',
      'Connect tightly coupled trade dependence to the Late Bronze Age Collapse (~1200–1150 BCE).',
    ],
    investigateTitle: 'Inspect a Sunken Time Capsule From 1320 BCE',
    investigatePrompt:
      'In 1982, a sponge diver off Uluburun, Turkey spotted strange "metal biscuits with ears" 44 meters underwater. Excavators recovered 10 TONS of copper ingots + 1 TON of tin ingots—the EXACT 10:1 recipe for bronze—plus Baltic amber, Nubian ebony, Egyptian scarabs (including Nefertiti’s!), and Canaanite resin jars! Test what this proves.',
    investigateCallout:
      'Lead and tin isotope ratios act like geological DNA—matching a sunken metal bar straight back to the specific mine shaft that smelted it 3,300 years ago!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'shipwreck-cargo',
      specimenLabel: 'Uluburun Late Bronze Age Shipwreck (c. 1320 BCE · Bodrum Museum)',
      dataKind: 'direct-measurement',
      visualCaption: 'One 15-meter cedar merchant vessel carried raw materials sourced from Cyprus, Central Asia, Egypt, Nubia, the Levant, and northern Europe.',
      initialObservation:
        'Late Bronze Age palaces in Mycenaean Greece, Hittite Anatolia, and Egypt all forged thousands of bronze tools and weapons despite lacking local tin mines.',
      hypotheses: [
        {
          id: 'self-sufficient-kingdoms',
          label: 'Hypothesis A: Self-Sufficient Isolated Kingdoms',
          summary: 'Each Bronze Age palace mined all its own metals locally and traded only trivial luxury trinkets.',
        },
        {
          id: 'interdependent-network',
          label: 'Hypothesis B: Tightly Coupled Long-Distance Trade System',
          summary: 'Core strategic metals (copper + tin) required multi-thousand-kilometer supply chains linking distant mines, ports, and diplomatic courts.',
        },
      ],
      evidenceRecords: [
        {
          id: 'nefertiti-scarab',
          label: 'Find Queen Nefertiti’s gold scarab aboard the wreck',
          sourceType: 'archival-record',
          summary: 'Helps pin the ship’s sinking to after ~1330 BCE and confirms Egyptian links.',
          finding: 'Fascinating elite artifact—yet one gold scarab alone could be a private souvenir rather than proof of bulk strategic trade.',
          discriminates: false,
        },
        {
          id: 'isotope-cu-sn-cargo',
          label: 'Lead/Tin Isotope Fingerprinting of 10 Tons Cu + 1 Ton Sn Ingots (Pulak / Berger et al. 2019)',
          sourceType: 'direct-measurement',
          datingMethod: 'Tree-ring dating (dendrochronology, ~1320 BCE) + lead and tin isotope mass-spectrometry provenance',
          summary: 'Lead isotopes match the 354 oxhide copper ingots directly to Cyprus (Apliki mines), while tin isotope & trace-element signatures match Central Asian / Taurus / European tin deposits thousands of km away—enough bulk alloy aboard ONE ship to equip an entire city’s workshops!',
          finding: 'Decisive! Late Bronze Age economies were deeply interdependent across continents—explaining why disrupted trade, drought, and migrations triggered a cascading regional collapse ~1200 BCE.',
          discriminates: true,
          supportsHypothesisId: 'interdependent-network',
          refutesHypothesisId: 'self-sufficient-kingdoms',
        },
      ],
      decisiveRecordId: 'isotope-cu-sn-cargo',
    },
    explainTitle: 'Geology Forced Ancient Globalization—and Created Systemic Risk',
    explainPrompt:
      'Plate tectonics scattered copper and tin ores across different continents. To stay in the Bronze Age, Mycenae, Hatti, Egypt, and Babylon HAD to maintain diplomatic letters (like the Amarna Letters!) and maritime supply chains. When multi-decade Eastern Mediterranean drought (recorded in pollen and cave stalagmites), rebellion, and raids disrupted those links around 1200 BCE, palaces collapsed together—pushing survivors to adopt locally abundant IRON instead!',
    formulaEquation: 'Bronze (90% Cu + 10% Sn → Rare Far-Flung Ores)  →  Post-Collapse Pivot to Locally Abundant Iron Ore',
    formulaCaption: 'When a fragile international alloy supply chain broke, metallurgy shifted toward iron—reshaping warfare, farming plows, and empires.',
    workedExample: {
      title: 'Worked Example: Calculating How Much Bronze One Sunken Ship Held',
      problem: 'The Uluburun wreck carried ~10,000 kg of Cypriot copper and ~1,000 kg of tin. At a 10 : 1 ratio, how many 2-kg bronze plows or swords could that single 15-meter boat supply?',
      steps: [
        {
          expression: 'Total bronze alloy mass = 10,000 kg Cu + 1,000 kg Sn = 11,000 kg (11 metric tons)',
          explanation: 'The exact metallurgical alloy ratio was loaded together aboard one merchant ship!',
        },
        {
          expression: '11,000 kg / 2 kg per implement = 5,500 bronze tools or weapons from ONE voyage',
          explanation: 'Bulk industrial trade—not just royal gifts—bound Bronze Age societies together.',
        },
      ],
      takeaway: 'Interconnected networks multiply prosperity AND transmit shocks across entire regions.',
    },
    professorNoteTitle: 'Tin Isotope Provenance & Multi-Causal Late Bronze Age Collapse',
    professorNoteFormula: 'Tin (δ¹²⁴Sn) & Lead (²⁰⁶Pb/²⁰⁴Pb) Isotope Fingerprinting  +  Oxygen-Isotope (δ¹⁸O) Cave-Stalagmite Megadrought Proxies (~1250–1100 BCE)',
    professorNoteBody:
      'Modern archaeometallurgy (Berger et al., 2019; Powell et al., 2022) used tin isotopes on Uluburun ingots to show roughly two-thirds came from Taurus/Anatolian deposits and one-third from Central Asia (Uzbekistan/Tajikistan), crossing >3,000 km before reaching the Mediterranean! Meanwhile, paleoclimate cores (Kaniewski et al., 2013) document a severe Eastern Mediterranean megadrought right around 1200 BCE—supporting Eric Cline’s "systems collapse" synthesis (drought + earthquakes + disrupted trade + Sea Peoples migrations) over any single-cause story.',
    professorNoteValidity:
      'Historical nuance: Collapse was NOT total extinction—Egypt survived (weakened), Phoenician coastal trading cities actually flourished afterward, and iron metallurgy expanded rapidly.',
    quizTitle: 'Check Your Network-History Reasoning',
    quizPrompt: 'Why did the disruption of Eastern Mediterranean trade networks around 1200 BCE accelerate the switch from bronze to iron tools?',
    quizQuestion: 'Which geological and economic contrast explains that shift?',
    quizOptions: [
      {
        id: 'a',
        label: 'Bronze required combining copper with rare, distant tin along long trade routes, whereas iron ore existed locally across almost every Mediterranean region once smelting improved',
        isCorrect: true,
        feedback:
          'Exactly right! Geology made bronze inherently dependent on long-distance trade, so network disruption created powerful incentives to perfect local iron smelting.',
      },
      {
        id: 'b',
        label: 'Iron melts at a much lower temperature than bronze in an open campfire',
        isCorrect: false,
        feedback:
          'Iron actually requires HIGHER furnace temperatures (~1,200–1,500 °C) and trickier carburizing than bronze (~950 °C)—it won out because iron ore was locally abundant when tin trade faltered!',
      },
      {
        id: 'c',
        label: 'All copper on Earth ran out completely in 1200 BCE',
        isCorrect: false,
        feedback:
          'Copper remained plentiful (we still use millions of tons today!); it was the fragile copper + distant tin supply chain that broke during the Bronze Age collapse.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Underwater Excavation (Institute of Nautical Archaeology), Isotope Provenance & Paleoclimate Cores',
      whatItEstablishes:
        'By ~1320 BCE, Mediterranean maritime vessels carried multi-ton bulk shipments of copper and distant tin sourced across thousands of kilometers.',
      datingMethod:
        'Tree-ring dating (dendrochronology) on cedar hull/dunnage + Egyptian royal synchronisms + {{term:stable-isotopes|lead and tin isotope provenance}}.',
      whatRemainsUncertain:
        'The Uluburun ship’s exact intended final port (likely a Mycenaean Greek palace) and the precise triggering order of drought, raids, and rebellions around 1200 BCE.',
      sources: [
        {
          citation: 'Pulak, C. (1998), The Uluburun Shipwreck: An Overview',
          institutionOrJournal: 'International Journal of Nautical Archaeology 27(3), 188–224',
          url: 'https://doi.org/10.1111/j.1095-9270.1998.tb00803.x',
        },
        {
          citation: 'Powell, W. et al. (2022), Tin from Uluburun shipwreck shows small-scale commodity exchange fueled mineral supply chains',
          institutionOrJournal: 'Science Advances 8(48), eabq3766',
          url: 'https://doi.org/10.1126/sciadv.abq3766',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'First Truly Global Exchange Network',
        bridgeTitle: 'Next: How Bolivian Silver Connected the Americas, Europe & Ming China',
        explanation: 'Transfer your trade-network lens from the Bronze Age to the post-1492 global world in Lesson BH7.4.',
        targetLessonId: 'bh-c-7-4',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-7-4',
    unitId: 'bh-u7',
    courseCode: 'BH7.4',
    badgeLabel: 'Transfer Case',
    title: 'Why Potosí Silver Changed Taxes in Ming China',
    subtitle: 'After 1492, the world’s separate hemispheres snapped together for the first time since the Ice Age—follow silver mined at 4,000 meters in Bolivia across the Pacific to Manila and China.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 7 · Unit Transfer Case (First Global Network)',
    centralQuestion: 'How do Spanish shipping logs, Ming tax decrees, and Andean ice cores together document the birth of the first truly global economy?',
    interactionSummary: 'Connect Potosí silver mining, the 1571 Manila Galleons, and Ming China’s Single Whip silver tax to explain the 16th-century global web.',
    observableOutcome: 'Explain how oceanic reconnection fused biological (Columbian Exchange) and economic (silver-silk) circuits across every inhabited continent.',
    prerequisiteIds: ['bh-c-7-3'],
    prerequisites: ['BH7.3 The Uluburun Shipwreck'],
    learningObjectives: [
      'Trace the 1571 Manila Galleon link connecting Andean/Mexican silver directly to Ming Chinese porcelain and silk.',
      'Combine human documentary archives with Quelccaya Andean ice-core lead/bismuth pollution records.',
      'Understand the twin impact of post-1492 reconnection: catastrophic Old World pathogen mortality in the Americas + global crop and monetary transformation.',
    ],
    investigateTitle: 'Transfer Puzzle: Why Did Bolivian Silver Coins Pile Up in Ming China?',
    investigatePrompt:
      'In 1571, Spanish galleons began sailing directly from Acapulco (Mexico) across the Pacific to Manila (Philippines), trading mountains of Potosí silver for Chinese silk, porcelain, and tea. Why did half of all American silver end up in China rather than staying in Spain? Test the two explanations!',
    investigateCallout:
      'You can literally see the 1572 Potosí silver-smelting boom frozen inside a Peruvian glacier: ice cores show a sudden spike in smelter lead and bismuth dust!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'shipwreck-cargo',
      specimenLabel: '1571 Manila Galleon & Potosí–Ming Global Silver Circuit',
      dataKind: 'archival-record',
      visualCaption: 'For the first time in human history, a single trade circuit linked the Americas, Europe, Africa, and East Asia continuously around the entire planet.',
      initialObservation:
        'Between 1550 and 1800, Spanish silver "pieces of eight" minted in Bolivia and Mexico became accepted currency across Asia, Europe, and Africa.',
      hypotheses: [
        {
          id: 'european-conquest-china',
          label: 'Hypothesis A: Spain Conquered China Militarily',
          summary: 'Silver flowed to China because Spanish armies conquered Ming cities and paid garrison troops there.',
        },
        {
          id: 'ming-demand-and-arbitrage',
          label: 'Hypothesis B: Ming Fiscal Demand for Silver + Global Price Arbitrage',
          summary: 'Ming China switched taxes to silver (Single Whip Reform) while producing coveted silk and porcelain—making silver worth ~2× more in China than in Europe/Americas.',
        },
      ],
      evidenceRecords: [
        {
          id: 'potosi-ice-core',
          label: 'Quelccaya Ice Core (Peru) Lead & Bismuth Smelting Spike (Uglietti et al. 2015)',
          sourceType: 'direct-measurement',
          datingMethod: 'Annual glacier ice-layer counting + trace-metal mass spectrometry (~1545–1600 CE)',
          summary: 'Shows an abrupt jump in atmospheric lead, antimony, and bismuth pollution starting in 1545–1572 when forced Indigenous mita labor and mercury amalgamation scaled up Potosí silver output.',
          finding: 'Independently confirms massive Andean industrial-scale silver production—now let’s check WHY it flowed across the Pacific!',
          discriminates: false,
        },
        {
          id: 'single-whip-manila-ledgers',
          label: 'Ming "Single Whip" Tax Edicts + Manila Galleon Customs Ledgers (Flynn & Giráldez 1995)',
          sourceType: 'archival-record',
          datingMethod: 'Contemporaneous Ming fiscal statutes (~1570s) & Seville/Manila port manifests',
          summary: 'Spain never conquered China; instead, Ming China (with ~150+ million people and the world’s largest manufacturing economy) consolidated taxes into silver bullion. Because silver traded at ~6:1 against gold in China versus ~12:1 in Europe, merchants earned huge profits shipping Potosí/Mexican silver across the Pacific to Manila to buy Chinese silk and porcelain!',
          finding: 'Decisive! Global trade after 1571 was driven by mutual regional asymmetries—Andean silver mines, Ming fiscal demand, and oceanic navigation fused the planet into one connected web.',
          discriminates: true,
          supportsHypothesisId: 'ming-demand-and-arbitrage',
          refutesHypothesisId: 'european-conquest-china',
        },
      ],
      decisiveRecordId: 'single-whip-manila-ledgers',
    },
    explainTitle: 'The Birth of One Planetary Network—With Immense Human Costs',
    explainPrompt:
      'Historians Dennis Flynn and Arturo Giráldez mark 1571 (the founding of Manila) as the birth of true global trade: every populated continent was now permanently linked. Yet this reconnection also unleashed the tragic demographic shock of the Columbian Exchange (Old World smallpox, measles, and forced labor killing an estimated 80–90% of Indigenous Americans in many regions) and expanded the transatlantic slave trade—proving global integration reshaped power and suffering unequally.',
    formulaEquation: 'Potosí / Zacatecas Silver  ⇄  Manila Galleons  ⇄  Ming Silk & Porcelain  +  Columbian Crop/Pathogen Exchange',
    formulaCaption: 'One global system connected a Bolivian mountain, a Chinese tax collector, an Irish potato farmer, and a West African port.',
    workedExample: {
      title: 'Worked Example: Why Silver Flowed Eastward via Arbitrage',
      problem: 'In 1590, 1 ounce of gold bought ~12 ounces of silver in Spain/Mexico, but only ~6 ounces of silver in Ming China. What happened when a merchant sailed 12 oz of silver to Manila?',
      steps: [
        {
          expression: 'In Manila/China: 12 oz silver bought 2 oz worth of Chinese silk/gold (double purchasing power!)',
          explanation: 'China’s huge population and silver-based tax system made silver far scarcer and more valuable there.',
        },
        {
          expression: 'Result: Continuous trans-Pacific & Eurasian silver flow + rapid spread of sweet potatoes/maize in China',
          explanation: 'New World crops (sweet potatoes, maize, peanuts) simultaneously entered China via the same Manila ports, helping double China’s population over the next two centuries!',
        },
      ],
      takeaway: 'Economic history, ecological exchange, and atmospheric chemistry all converge on the exact same historical turning point.',
    },
    professorNoteTitle: 'The 1610 "Orbis Spike" Debate & Columbian Mortality Estimates',
    professorNoteFormula: 'Antarctic Law Dome Ice Core CO₂ Dip (~7–10 parts per million, 1520–1610 CE)  |  Pre-1492 Americas Pop: ~40–65 million',
    professorNoteBody:
      'Koch et al. (2019) estimated that post-1492 Indigenous mortality (~55 million deaths across the Americas) caused ~56 million hectares of former farmland and managed savanna to regrow into forest—potentially pulling ~7–10 parts per million (ppm) of CO₂ out of Earth’s atmosphere by 1610 CE (the "Orbis Spike" seen in Antarctic ice cores). Other paleoclimatologists argue volcanic eruptions and Little Ice Age ocean cooling also drove that CO₂ dip—illustrating how Earth-system science and human history now intersect directly.',
    professorNoteValidity:
      'Uncertainty check: Pre-1492 Indigenous population estimates span ~40–65 million (with wider scholarly bounds from ~20 million to ~100 million) because census records did not exist before epidemics arrived ahead of European observers.',
    quizTitle: 'Transfer Check: Connecting Distant Archives',
    quizPrompt: 'A Peruvian glacier ice core reveals a sudden jump in airborne lead and bismuth pollution starting in the mid-1500s—centuries before the European Industrial Revolution.',
    quizQuestion: 'What historical process left that chemical fingerprint in high-altitude Andean ice?',
    quizOptions: [
      {
        id: 'a',
        label: 'Intensive colonial silver smelting and refining at Potosí (Bolivia), driven by global Spanish and Ming Chinese silver demand',
        isCorrect: true,
        feedback:
          'Exactly right! Natural ice archives and human port ledgers independently verify the global scale of 16th-century Andean silver metallurgy.',
      },
      {
        id: 'b',
        label: '16th-century coal-burning steam locomotives climbing the Andes',
        isCorrect: false,
        feedback:
          'Steam locomotives were not invented until the early 1800s—the 1545–1572 spike aligns directly with Potosí’s wind-furnace and mercury-amalgamation silver boom.',
      },
      {
        id: 'c',
        label: 'Modern tourists dropping coins on the glacier in 1990',
        isCorrect: false,
        feedback:
          'Annual dust/isotope layers in the Quelccaya ice core seal each year’s snowfall chronologically, locking the trace-metal spike cleanly into the 1545–1600 layers.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Fiscal & Maritime Port Archives + Andean/Antarctic Ice-Core Chemistry',
      whatItEstablishes:
        'After 1571, American silver (Potosí/Zacatecas) and Asian goods (silk/porcelain) forged the first permanent global trade web alongside profound biological and demographic shocks.',
      datingMethod: 'Contemporaneous Spanish/Ming fiscal archives + annual-layer Quelccaya glacier ice-core mass spectrometry.',
      whatRemainsUncertain:
        'Exact pre-1492 Americas population totals (~40–65 million central range) and the precise share of the 1610 CO₂ dip driven by reforestation versus volcanic/oceanic cooling.',
      sources: [
        {
          citation: 'Flynn, D. O. & Giráldez, A. (1995), Born with a "Silver Spoon": The Origin of World Trade in 1571',
          institutionOrJournal: 'Journal of World History 6(2), 201–221',
          url: 'https://www.jstor.org/stable/20078638',
        },
        {
          citation: 'Uglietti, C. et al. (2015), Widespread pollution of the South American atmosphere predates the industrial revolution by 240 y',
          institutionOrJournal: 'PNAS 112(8), 2349–2354',
          url: 'https://doi.org/10.1073/pnas.1421119112',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Columbian Exchange in Your Kitchen',
        bridgeTitle: 'Notice the Post-1492 World in a Tomato, Pepper & Coin',
        explanation: 'Inspect everyday kitchen groceries reshaped by that exact global reconnection in Lesson BH7.5.',
        targetLessonId: 'bh-c-7-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-7-5',
    unitId: 'bh-u7',
    courseCode: 'BH7.5',
    badgeLabel: 'Notice From Home',
    title: 'A Tomato, a Chili Pepper & a Coin',
    subtitle: 'Imagine Italian marinara without tomatoes, Sichuan or Indian curry without chili peppers, or Irish history without potatoes—none of those existed there before 1492!',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 7 · Everyday Noticing',
    centralQuestion: 'How does one dinner plate containing tomatoes, chili peppers, and a pocket coin condense 500 years of global reconnection?',
    interactionSummary: 'Click 3 clues on the tomato, chili pepper, and stamped coin specimen to trace New World botany, Old World cuisines, and minted trade currencies.',
    observableOutcome: 'Recognize how post-1492 global networks invented modern "traditional" cuisines worldwide.',
    prerequisiteIds: ['bh-c-7-4'],
    prerequisites: ['BH7.4 Why Potosí Silver Changed Taxes in Ming China'],
    learningObjectives: [
      'Trace tomatoes and chili peppers back to their Indigenous American domestication centers.',
      'Explain why "traditional" cuisines (Italian tomato sauce, Korean kimchi with chili, West African cassava) are actually post-1492 global fusions.',
      'Connect stamped metal coins to state trust, standardized weights, and global bullion circuits.',
    ],
    investigateTitle: 'Inspect Three Everyday Relics of Global Reconnection',
    investigatePrompt:
      'Click markers 1–3 below to uncover why a tomato, a chili pepper, and a metal coin could never have shared one table in Europe, Asia, or Africa before 1492.',
    investigateCallout:
      'Every time you eat pizza with tomato sauce, spicy Sichuan tofu, or fries made from Andean potatoes, you are tasting the Columbian Exchange!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'tomato-pepper-coin',
      objectTitle: 'A Tomato, a Chili Pepper & a Stamped Coin',
      dataKind: 'archival-record',
      specimenCaption: 'Click clues 1–3 to trace Indigenous American plant domestication and global currency networks.',
      atHomePrompt:
        'Look at your dinner tonight and sort the ingredients into "pre-1492 Old World" (wheat, rice, garlic, onions, beef, chicken, black pepper) vs. "pre-1492 Americas" (tomatoes, potatoes, chili peppers, corn, chocolate, vanilla, peanuts, beans). Almost every modern meal is a Columbian Exchange mash-up!',
      clues: [
        {
          id: 'clue-tomato',
          label: 'Tomato (Wild Andes → Domesticated Mexico)',
          xPct: 22,
          yPct: 50,
          timescale: 'Domesticated Mesoamerica · Reached Italy 1540s',
          detail: 'Wild ancestor Solanum pimpinellifolium evolved in western South America before Mesoamerican farmers bred plump fruit (*tomatl*). Europeans initially distrusted it as a nightshade until southern Italian cooks embraced it in the 17th–18th centuries.',
          evidenceToLookFor: 'Notice that Renaissance paintings before 1500 NEVER show a single tomato—nor did ancient Roman cookbooks!',
        },
        {
          id: 'clue-chili',
          label: 'Chili Pepper (Capsicum · Americas → Global Spice)',
          xPct: 51,
          yPct: 50,
          timescale: '~6,000 yr Americas · Spread via Portuguese ships 1500s',
          detail: 'Portuguese maritime traders carried Mesoamerican chili peppers directly to Goa (India), Southeast Asia, and East Asia in the 1500s—transforming Thai, Indian, Hungarian, Korean, and Sichuan cuisines within generations!',
          evidenceToLookFor: 'Before 1500, heat in Asian and European cooking came from black pepper, ginger, or Sichuan peppercorns—never red chili!',
        },
        {
          id: 'clue-coin',
          label: 'Stamped Metal Coin (Standardized Trust & Trade)',
          xPct: 80,
          yPct: 50,
          timescale: '~600 BCE Lydia/China/India → 1571 Silver Global Standard',
          detail: 'Invented independently around 600 BCE to certify metal weight without re-weighing at every stall, coins later linked Potosí silver to Ming taxes and modern global currencies.',
          evidenceToLookFor: 'Feel the reeded (ridged) edge on a quarter or euro coin—originally invented to stop people from shaving precious silver off the rim!',
        },
      ],
    },
    explainTitle: 'What We Call "Traditional" Is Often Surprisingly Recent',
    explainPrompt:
      'History changes what you notice because it reveals how young many "ancient traditions" really are. Tomatoes in Naples, chilies in India and Korea, potatoes in Ireland, horses on the Great Plains, and coffee in Colombia all crossed oceans only within the last 500 years—evidence of how fast human networks recombine plants and ideas once connected.',
    formulaEquation: 'Regional Crops (6,000–11,000 yr isolated)  +  Post-1492 Ocean Routes  →  Modern Global Cuisines',
    formulaCaption: 'Every kitchen pantry is a living catalog of botanical geography and maritime trade history.',
    workedExample: {
      title: 'Worked Example: Spotting an Anachronism in a Historical Movie',
      problem: 'A movie set in ancient Rome (100 CE) shows a senator eating spaghetti with rich red tomato sauce and roasted potatoes. What two botanical facts immediately give away the anachronism?',
      steps: [
        {
          expression: 'Tomatoes (Mesoamerica) & Potatoes (Andes) were strictly New World plants until ~1520–1570 CE',
          explanation: 'No Roman emperor ever saw a tomato, potato, chili pepper, or chocolate bar.',
        },
        {
          expression: 'Same rule in reverse: Ancient Inca & Aztec farmers had zero wheat, horses, cattle, or coffee before 1492',
          explanation: 'Checking hemisphere origins turns every historical film or dinner table into an instant evidence test!',
        },
      ],
      takeaway: 'Knowing deep agricultural geography transforms everyday food into a crisp historical compass.',
    },
    professorNoteTitle: 'Botanical Genetics & Herbariums of the Columbian Exchange',
    professorNoteFormula: 'Oldest Preserved European Tomato Specimen: En Tibi Herbarium (Italy, c. 1558 CE)',
    professorNoteBody:
      'Botanists and historians cross-check written cookbooks against physical dried plant specimens pressed in 16th-century Renaissance herbariums (like the 1558 *En Tibi* herbarium in Leiden, whose tomato DNA was sequenced by Andel et al. in 2022, tracing it straight back to Mesoamerican landraces!). Similarly, phytolith and starch evidence verifies chili pepper (Capsicum) domestication across the Americas by ~6,000 years ago.',
    professorNoteValidity:
      'Nuance check: One pre-1492 Pacific crop exception DID cross an ocean early—sweet potatoes (Ipomoea batatas), native to South America, reached Polynesia by ~1000–1200 CE via Polynesian voyaging canoes!',
    quizTitle: 'Field Check: Tracing Ingredients Across Hemispheres',
    quizPrompt: 'Which meal could a chef in Europe or Asia have cooked in the year 1400 CE—BEFORE transoceanic Columbian reconnection?',
    quizQuestion: 'Pick the only historically possible 1400 CE Old World menu:',
    quizOptions: [
      {
        id: 'a',
        label: 'Wheat flatbread, lentil stew seasoned with black pepper, garlic, onions, and olive oil',
        isCorrect: true,
        feedback:
          'Exactly right! Wheat, lentils, black pepper (India), garlic, onions, and olives were all connected across Eurasia and Africa centuries before 1492.',
      },
      {
        id: 'b',
        label: 'Tomato-basil pasta with roasted potatoes and spicy red chili oil',
        isCorrect: false,
        feedback:
          'Tomatoes, potatoes, and red chili peppers were ALL strictly native to the Americas—none reached Eurasia until the 1500s!',
      },
      {
        id: 'c',
        label: 'Hot chocolate sweetened with vanilla and paired with peanut-butter corn tortillas',
        isCorrect: false,
        feedback:
          'Cacao (chocolate), vanilla, peanuts, and maize (corn) are all Indigenous American domesticates unknown in Eurasia before 1492.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: '16th-Century Herbarium Genomics, Cookbooks & Maritime Logs',
      whatItEstablishes:
        'Tomatoes, chili peppers, potatoes, maize, and cacao originated in the Americas and transformed Old World diets only after 1492, while Eurasian wheat, coffee, and livestock reshaped the Americas.',
      datingMethod: 'Dated Renaissance herbarium specimens (e.g., 1558 *En Tibi*), ancient plant DNA, and port shipping archives.',
      whatRemainsUncertain:
        'Exact mechanisms of pre-Columbian sweet-potato arrival in Polynesia (~1000–1200 CE: human Polynesian round-trip voyaging vs. rare natural seed rafting) remain discussed, though linguistic (*kumara* / *kuumala*) and human DNA evidence strongly support human contact.',
      sources: [
        {
          citation: 'Crosby, A. W. (1972 / 2003), The Columbian Exchange: Biological and Cultural Consequences of 1492',
          institutionOrJournal: 'Praeger / Greenwood Publishing',
          url: 'https://www.bloomsbury.com/',
        },
        {
          citation: 'van Andel, T. et al. (2022), Sixteen-century tomato genome from the En Tibi herbarium',
          institutionOrJournal: 'BMC Biology 20, 148',
          url: 'https://doi.org/10.1186/s12915-022-01336-6',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Industrial Energy & Modern Earth Systems',
        bridgeTitle: 'Next Unit: Unlocking Buried Sunlight & Reading Today’s Atmosphere',
        explanation: 'Enter our final unit—from coal-fired steam engines to Mauna Loa CO₂ and your 3-timescale Capstone.',
        targetLessonId: 'bh-c-8-1',
      },
    ],
  }),
];
