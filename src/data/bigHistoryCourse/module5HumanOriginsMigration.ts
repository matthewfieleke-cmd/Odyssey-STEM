import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';

export const BH_MODULE_5_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-5-1',
    unitId: 'bh-u5',
    courseCode: 'BH5.1',
    title: 'Pan-African Mosaic: Reading 315,000-Year-Old Fossils at Jebel Irhoud',
    subtitle: 'Textbooks once pointed to a single East African "Garden of Eden" 200,000 years ago—until heated flints in Morocco pushed our story back across the whole continent.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 5 · Human Origins & Pan-African Evolution',
    centralQuestion: 'How did new dates from Morocco replace the "single-valley cradle" story with a pan-African mosaic of early Homo sapiens?',
    interactionSummary: 'Zoom into the 350 kyr Human Deep Time timeline, place Jebel Irhoud before checking thermoluminescence and electron-spin resonance (ESR) dates, and compare fossil morphology across Africa.',
    observableOutcome: 'Interpret thermoluminescence dating and explain how multiple interconnected African populations shaped Homo sapiens.',
    prerequisiteIds: ['bh-c-4-5'],
    prerequisites: ['BH4.5 A Green Leaf & a Rusty Iron Nail'],
    learningObjectives: [
      'Place Jebel Irhoud (~315 kyr ago) on the 350 kyr Human Deep Time scale.',
      'Explain how thermoluminescence (TL) dates the last time an ancient human campfire heated a stone flint.',
      'Contrast single-origin valley models with multi-regional pan-African gene flow.',
    ],
    investigateTitle: 'Predict Where Our Species Begins on a 350,000-Year Timeline',
    investigatePrompt:
      'Switch to the 350 kyr Human Deep Time band below and place the earliest known Homo sapiens fossils (Jebel Irhoud, Morocco) BEFORE checking the dated anchor. Notice how much human history unfolded BEFORE farming (~11.5 kyr ago)!',
    investigateCallout:
      'For over 95% of Homo sapiens’ existence, every human being on Earth lived as a mobile forager, navigator, storyteller, and toolmaker—long before cities or farms!',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'human-deep',
      challengeEventId: 'jebel-irhoud',
      highlightEventIds: ['jebel-irhoud', 'madjedbebe-sahul', 'white-sands-footprints', 'fertile-crescent-farming'],
    },
    explainTitle: 'Mosaic Evolution Across Connected African Landscapes',
    explainPrompt:
      'At Jebel Irhoud (Morocco), fossils dated to 315 ± 34 kyr ago combine modern-looking human faces and teeth with elongated archaic braincases—found alongside Middle Stone Age Levallois blades and burnt gazelle bones. Together with fossils from Omo Kibish (Ethiopia, ~233 kyr ago) and Florisbad (South Africa, ~260 kyr ago), they show Homo sapiens evolved across a continent-wide network of shifting African climates.',
    formulaEquation: 'Homo sapiens Duration (~315,000 yr)  ≈  27× Longer Than Agriculture (~11,500 yr)',
    formulaCaption: 'Our biology, language capacity, and cooperative habits evolved across hundreds of millennia of African and global foraging.',
    workedExample: {
      title: 'Worked Example: Why Radiocarbon (¹⁴C) Could NOT Date Jebel Irhoud',
      problem: 'Carbon-14 has a half-life of 5,730 years. After ~10 half-lives (~57,000 years), less than 0.1% of original ¹⁴C remains—below detection limits. How did archaeologists date 315,000-year-old flints instead?',
      steps: [
        {
          expression: 'Age check: 315,000 yr / 5,730 yr ≈ 55 half-lives → zero measurable ¹⁴C left',
          explanation: 'Radiocarbon hits its physical ceiling around ~50,000 years ago.',
        },
        {
          expression: 'Thermoluminescence (TL): Campfire heat (>400 °C) zeroed trapped electrons in flint ~315 kyr ago',
          explanation: 'Reheating the flint in a dark lab releases light proportional to the radiation dose absorbed since that ancient campfire—independently cross-checked by uranium-series and electron-spin resonance (ESR) dating on a human tooth!',
        },
      ],
      takeaway: 'Every timescale demands a clock matched to its age range—and two independent clocks build real confidence.',
    },
    professorNoteTitle: 'Structured Pan-African Ancestry & Archaic Admixture',
    professorNoteFormula: 'Thermoluminescence (flints) = 315 ± 34 kyr ago  |  Electron-Spin Resonance (tooth) = 286 ± 32 kyr ago',
    professorNoteBody:
      'Periodic orbital ("Milankovitch") monsoons transformed today’s Sahara Desert into lakes and savanna corridors roughly every ~20,000–100,000 years, repeatedly connecting and isolating North, East, West, and Southern African populations (Scerri et al., 2018). Whole-genome reconstructions (Ragsdale et al., 2023) similarly point to deeply structured, weakly migrating African stem populations merging over hundreds of millennia rather than a single isolated birthplace.',
    professorNoteValidity:
      'Taxonomic boundary: Paleontologists note that Jebel Irhoud’s elongated neurocranium represents an early stem/transitional Homo sapiens morphology—globular modern braincases appear clearly only after ~150–100 kyr ago.',
    quizTitle: 'Check Your Human Origins Evidence',
    quizPrompt: 'An archaeologist excavates a 280,000-year-old African cave hearth with stone tools and animal bones.',
    quizQuestion: 'Why would sending a sample to a standard radiocarbon (¹⁴C) laboratory fail to give a valid age?',
    quizOptions: [
      {
        id: 'a',
        label: 'Radiocarbon has a 5,730-year half-life and decays below measurable levels past ~50,000 years—requiring luminescence (TL/OSL), electron-spin resonance (ESR), or volcanic argon–argon dating instead',
        isCorrect: true,
        feedback:
          'Exactly right! Matching the physical clock to the target age range is one of the first checks every archaeologist and geologist makes.',
      },
      {
        id: 'b',
        label: 'Because carbon atoms did not exist on Earth 280,000 years ago',
        isCorrect: false,
        feedback:
          'Stable carbon-12 has existed since before Earth formed; only radioactive carbon-14 decays away rapidly on a 5,730-year half-life.',
      },
      {
        id: 'c',
        label: 'Because stone tools are too heavy to fit inside a laboratory mass spectrometer',
        isCorrect: false,
        feedback:
          'Mass spectrometers need only milligrams of sample—and stone tools lack organic carbon anyway, while even burnt bone loses measurable ¹⁴C past ~50 kyr.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Luminescence Dating, Tooth-Enamel Clocks & Ancient DNA',
      whatItEstablishes:
        'Early Homo sapiens anatomy and Middle Stone Age toolkits were already present in North Africa by ~315,000 ± 34,000 years ago, supporting a pan-African mosaic origin.',
      datingMethod:
        '{{term:luminescence-dating|Thermoluminescence (TL)}} on 14 heated flint tools plus uranium-series and {{term:luminescence-dating|electron-spin resonance (ESR)}} dating on human tooth enamel (Richter et al. 2017).',
      whatRemainsUncertain:
        'Exact contributions of unsampled "ghost" African archaic lineages and precise divergence timing of modern globular skull traits remain actively researched.',
      sources: [
        {
          citation: 'Hublin, J.-J. et al. (2017), New fossils from Jebel Irhoud, Morocco and the pan-African origin of Homo sapiens',
          institutionOrJournal: 'Nature 546, 289–292',
          url: 'https://doi.org/10.1038/nature22336',
        },
        {
          citation: 'Richter, D. et al. (2017), The age of the hominin fossils from Jebel Irhoud, Morocco, and the origins of the Middle Stone Age',
          institutionOrJournal: 'Nature 546, 293–296',
          url: 'https://doi.org/10.1038/nature22335',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Genetics & Population Ancestry',
        bridgeTitle: 'How DNA Records Ancient Migrations',
        explanation: 'Connect fossil morphology to genetic inheritance and mutation clocks in Biology.',
        targetLessonId: 'bio-code-of-life',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-5-2',
    unitId: 'bh-u5',
    courseCode: 'BH5.2',
    title: 'Ice-Age Sea Crossings: How Humans Reached Australia (65,000 Years Ago)',
    subtitle: 'Even when Ice-Age glaciers lowered global oceans by 100 meters, deep ocean trenches still separated Asia from Australia—meaning early humans built boats.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 5 · Global Dispersals & Maritime Skill',
    centralQuestion: 'No 65,000-year-old wooden raft has survived rot—so how can archaeologists prove Pleistocene humans deliberately crossed open ocean?',
    interactionSummary: 'Inspect Ice-Age sea-level bathymetry across Sunda, Wallacea, and Sahul, weigh land-bridge vs. watercraft hypotheses, and examine Madjedbebe sand-grain luminescence (OSL) dates.',
    observableOutcome: 'Use bathymetry plus archaeological site dates to infer vanished perishable technologies like early watercraft.',
    prerequisiteIds: ['bh-c-5-1'],
    prerequisites: ['BH5.1 Pan-African Mosaic'],
    learningObjectives: [
      'Read sea-floor bathymetry maps showing why Wallacea remained deep open water even at −120 m glacial sea level.',
      'Understand Optically Stimulated Luminescence (OSL) dating of buried sand grains.',
      'Weigh active scholarly debate transparently (~65 kyr ago at Madjedbebe vs. ~50–55 kyr ago sediment-mixing critiques).',
    ],
    investigateTitle: 'Investigate the Missing Boats of Wallacea',
    investigatePrompt:
      'Wood rots in tropical climates within centuries, so we have ZERO intact 65,000-year-old rafts. Yet stone axes, ground ochre, and hearths appear at Madjedbebe in northern Australia! Test whether people walked across a dry land bridge or crossed open sea.',
    investigateCallout:
      'Absence of a preserved wooden boat is NOT absence of boats—when physical geography makes walking impossible, arrival itself becomes indirect proof of maritime technology!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'migration-sea-level',
      specimenLabel: 'Sunda–Wallacea–Sahul Bathymetry & Madjedbebe (Northern Australia)',
      dataKind: 'reconstruction',
      visualCaption: 'At Pleistocene low sea levels (~−80 to −120 m), Sunda and Sahul expanded dramatically—yet Wallacea’s deep ocean trenches still forced >70 km open-water crossings.',
      initialObservation:
        'Humans established lasting populations across Sahul (Australia and New Guinea) tens of thousands of years ago, alongside deep-sea tuna fishing in Timor by ~42 kyr ago.',
      hypotheses: [
        {
          id: 'walked-land-bridge',
          label: 'Hypothesis A: Walked Across a Dry Ice-Age Land Bridge',
          summary: 'Lower Ice-Age sea levels completely drained the sea between Indonesia and Australia so humans simply walked over.',
        },
        {
          id: 'deliberate-watercraft',
          label: 'Hypothesis B: Deliberate Open-Sea Voyaging in Watercraft',
          summary: 'Deep tectonic ocean trenches never dried out, requiring planned multi-stage crossings of >70 km across open sea.',
        },
      ],
      evidenceRecords: [
        {
          id: 'sunda-shelf-exposure',
          label: 'Confirm Java and Borneo were connected to mainland Asia during Ice Ages',
          sourceType: 'direct-measurement',
          summary: 'Shallow Sunda shelf (<100 m deep) did indeed become dry savanna grassland.',
          finding: 'True for Sunda—but that only gets travelers to Bali or Borneo, NOT across Wallacea into Australia!',
          discriminates: false,
        },
        {
          id: 'wallace-trench-bathymetry',
          label: 'Sonar Ocean-Floor Bathymetry (Wallacea Trenches) + Madjedbebe Sand-Grain Luminescence (OSL) & Wallace’s Line Fauna',
          sourceType: 'direct-measurement',
          datingMethod: 'Sonar bathymetry + single-grain quartz Optically Stimulated Luminescence (OSL, Clarkson et al. 2017) + ancient DNA',
          summary: 'Tectonic trenches along Wallace’s Line drop 1,000–7,000 meters deep—never dry even at maximum −120 m glacial drop. That is why Asian tigers and elephants never crossed into Australia (leaving marsupials unique to Sahul), while humans crossed at least 8–10 island straits, including a >70 km ocean gap!',
          finding: 'Decisive! Both ocean bathymetry and the biogeographic wall of Wallace’s Line prove early humans built seaworthy watercraft and navigated across open ocean.',
          discriminates: true,
          supportsHypothesisId: 'deliberate-watercraft',
          refutesHypothesisId: 'walked-land-bridge',
        },
      ],
      decisiveRecordId: 'wallace-trench-bathymetry',
    },
    explainTitle: 'Biogeography + Bathymetry Reveal Lost Perishable Technology',
    explainPrompt:
      'Archaeologists rarely find organic bamboo rafts, woven ropes, or wooden digging sticks from 50,000 years ago because microbes decompose them. Yet combining geology (sea-floor depth), biology (why placental mammals stopped at Wallace’s Line), and archaeology (Madjedbebe axes and Timor pelagic fish bones) proves early Homo sapiens possessed sophisticated planning, language, and seafaring.',
    formulaEquation: 'Max Glacial Sea-Level Drop (~120 m)  ≪  Wallacea Trench Depth (>1,000 m)  →  Watercraft Mandatory',
    formulaCaption: 'When physical geography blocks every dry-land path, human arrival is hard proof of maritime engineering.',
    workedExample: {
      title: 'Worked Example: Estimating Crossing Time Across a 70 km Strait',
      problem: 'Suppose a bamboo raft paddled at ~3 km/h crosses a 70 km open-water strait between Timor and the exposed Sahul shelf. How long are voyagers at sea?',
      steps: [
        {
          expression: 'Crossing time = 70 km / 3 km/h ≈ 23 hours (nearly a full day and night on open ocean)',
          explanation: 'Crossing out of sight of land—or targeting smoke/cloud cues—required fresh water containers, coordinated paddling, and group planning.',
        },
        {
          expression: 'Demographic modeling (Bradshaw et al., 2019): Viable founding population required hundreds of people',
          explanation: 'Computer demography shows a single accidental castaway raft could not establish Sahul’s thriving Aboriginal and Papuan populations—crossings were intentional and repeated.',
        },
      ],
      takeaway: 'Early modern humans were skilled navigators and planners long before farming or metal tools existed.',
    },
    professorNoteTitle: 'Proportional Honesty: The 65 kyr vs. 50–55 kyr Madjedbebe Debate',
    professorNoteFormula: 'OSL Age = Equivalent Radiation Dose (D_e) / Environmental Dose Rate (D_r)',
    professorNoteBody:
      'Single-grain Optically Stimulated Luminescence (OSL) at Madjedbebe (Clarkson et al., 2017) dated the lowest artifact-bearing sand horizon to ~65 ± 6 kyr ago. However, several specialists (O’Connell et al., 2018) argued that termite bioturbation or downward sand movement could have lowered ~50 kyr-old stone tools into older ~65 kyr-old sand, noting that mitochondrial/genomic divergence of non-African lineages clusters tightly around ~50–60 kyr ago. Both groups agree humans reached Sahul by deliberate ocean voyages at least 50,000 years ago—illustrating healthy scientific scrutiny over precision limits.',
    professorNoteValidity:
      'Method boundary: OSL dates the last time quartz sand grains saw sunlight BEFORE burial—so archaeologists must carefully verify whether artifacts and enclosing sand grains were deposited together or mixed later.',
    quizTitle: 'Check Your Indirect-Evidence Reasoning',
    quizPrompt: 'A skeptic says: "We have never found a 50,000-year-old boat in Southeast Asia, so Ice-Age humans must have walked to Australia."',
    quizQuestion: 'Which pair of facts directly refutes the walking-only claim?',
    quizOptions: [
      {
        id: 'a',
        label: 'Sonar depth maps show >1,000-meter-deep trenches in Wallacea stayed flooded even at −120 m glacial sea level, AND wood decays rapidly in tropical climates',
        isCorrect: true,
        feedback:
          'Exactly right! Deep bathymetry rules out a land bridge (also confirmed by Wallace’s Line animals!), while rapid tropical decay explains why bamboo/wood rafts leave no direct fossils.',
      },
      {
        id: 'b',
        label: 'Australia was physically attached to Antarctica 50,000 years ago',
        isCorrect: false,
        feedback:
          'Australia rifted away from Antarctica over 35 million years ago—long before Homo sapiens evolved.',
      },
      {
        id: 'c',
        label: 'Oceans were completely frozen solid along the tropical Indonesian equator',
        isCorrect: false,
        feedback:
          'Even during peak Ice Ages, tropical Indonesian sea-surface temperatures stayed warm (~24–26 °C), never freezing over.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Buried Sand-Grain Luminescence Dating, Seafloor Sonar & Ancient DNA',
      whatItEstablishes:
        'Homo sapiens crossed multiple deep-water straits across Wallacea to settle Sahul (Australia and New Guinea) using watercraft at least 50,000–65,000 years ago.',
      datingMethod:
        'Single-grain {{term:luminescence-dating|Optically Stimulated Luminescence (OSL)}} on buried quartz sand plus ancient-DNA family-tree timing.',
      whatRemainsUncertain:
        'Whether initial arrival at Madjedbebe occurred ~65,000 years ago or closer to ~50,000–55,000 years ago remains actively debated among Australian archaeologists.',
      competingInterpretations: [
        {
          claim: 'Human occupation of northern Australia by ~65,000 ± 6,000 years ago (Madjedbebe sand dating)',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Tight stratigraphic band of ground-edge axes, ochre, and hearths bracketed by coherent single-grain luminescence sequences.',
        },
        {
          claim: 'Initial Sahul arrival closer to ~50,000–55,000 years ago due to potential sandy-deposit vertical mixing',
          supportLevel: 'Active debate',
          evidenceSummary: 'Aligns more closely with main Out-of-Africa genetic divergence (~50,000–60,000 years ago) and other Sahul sites dated ~47,000–50,000 years ago.',
        },
      ],
      sources: [
        {
          citation: 'Clarkson, C. et al. (2017), Human occupation of northern Australia by 65,000 years ago',
          institutionOrJournal: 'Nature 547, 306–310',
          url: 'https://doi.org/10.1038/nature22968',
        },
        {
          citation: 'O’Connell, J. F. et al. (2018), When did Homo sapiens first reach Southeast Asia and Sahul?',
          institutionOrJournal: 'PNAS 115(34), 8482–8490',
          url: 'https://doi.org/10.1073/pnas.1808385115',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Ice Sheets & Sea-Level Change',
        bridgeTitle: 'Link Back to Glacial Erratics & Melting Ice Sheets',
        explanation: 'The exact water locked inside Unit 3’s Laurentide Ice Sheet lowered global sea level by ~120 meters.',
        targetLessonId: 'bh-c-3-4',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-5-3',
    unitId: 'bh-u5',
    courseCode: 'BH5.3',
    title: 'Footprints in Lake Otero & the Peopling of the Americas',
    subtitle: 'How fossilized teenage footprints in New Mexico—and a sharp scientific debate over aquatic seeds—show how self-correcting evidence works.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 5 · Peopling of the Americas & Cross-Dating',
    centralQuestion: 'How do archaeologists test whether an astonishing early date is real or skewed by a "hard-water reservoir" error?',
    interactionSummary: 'Zoom to White Sands (~22 kyr ago) on the Human Deep Time axis and inspect how independent pollen and quartz luminescence (OSL) tests answered hard-water ¹⁴C critiques.',
    observableOutcome: 'Explain how independent dating methods resolve reservoir-effect doubts in archaeology.',
    prerequisiteIds: ['bh-c-5-2'],
    prerequisites: ['BH5.2 Ice-Age Sea Crossings'],
    learningObjectives: [
      'Place White Sands footprints (~21–23 kyr ago) relative to Last Glacial Maximum ice sheets and Clovis points (~13 kyr ago).',
      'Explain the hard-water radiocarbon reservoir effect in aquatic plants.',
      'See scientific critique in action: how adding terrestrial conifer pollen + quartz OSL strengthened the chronology.',
    ],
    investigateTitle: 'Place White Sands Relative to the Last Ice Age',
    investigatePrompt:
      'Use the 350 kyr Human Deep Time timeline below to place the White Sands human footprints in New Mexico BEFORE checking the dated anchor. Notice they predate the melting of the North American ice-free corridor (~14 kyr ago)!',
    investigateCallout:
      'When extraordinary archaeological dates appear, skeptics IMMEDIATELY ask: could the clock itself be biased? Testing with two completely different clocks is how science earns trust.',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'human-deep',
      challengeEventId: 'white-sands-footprints',
      highlightEventIds: ['madjedbebe-sahul', 'white-sands-footprints', 'fertile-crescent-farming'],
    },
    explainTitle: 'How Independent Clocks Answered the Hard-Water Critique',
    explainPrompt:
      'For decades, "Clovis First" held that humans entered the Americas only ~13,500 years ago. In 2021, human footprints pressed into ancient Lake Otero mud at White Sands, New Mexico were dated to ~21–23 kyr ago using submerged ditch-grass (Ruppia) seeds. Critics immediately warned that lake water dissolves ancient limestone—making submerged plants look thousands of years too old! In 2023, the team returned and dated wind-blown LAND pine pollen (which breathes air, not lake water!) PLUS buried quartz sand via {{term:luminescence-dating|Optically Stimulated Luminescence (OSL)}}—and BOTH converged on ~21–23 kyr ago.',
    formulaEquation: 'Aquatic Ruppia ¹⁴C (~22 kyr ago)  +  Land Pine Pollen ¹⁴C (~22.8 kyr ago)  +  Quartz OSL (~21.5 kyr ago)',
    formulaCaption: 'Three physically independent clocks—immune to the same error source—converged on human presence during the Last Glacial Maximum.',
    workedExample: {
      title: 'Worked Example: Why Submerged Lake Plants Can Skew Radiocarbon Old',
      problem: 'Ancient marine limestone contains zero remaining ¹⁴C ("dead carbon"). If an aquatic weed absorbs 25% of its carbon from dissolved limestone bicarbonate instead of modern air, how does its apparent radiocarbon age shift?',
      steps: [
        {
          expression: 'Remaining ¹⁴C fraction drops to 0.75 of atmospheric level at t = 0',
          explanation: 'The living plant starts its clock already missing 25% of its radiocarbon!',
        },
        {
          expression: 'Apparent offset = −8,033 × ln(0.75) ≈ +2,311 years too old!',
          explanation: 'By switching to wind-blown terrestrial pine pollen (which gets 100% of its carbon from air) and quartz OSL (which uses no carbon at all), Pigati et al. (2023) tested and bypassed the hard-water bias.',
        },
      ],
      takeaway: 'Good scientists welcome tough methodological criticism—and answer it with independent physical clocks.',
    },
    professorNoteTitle: 'Coastal Kelp Highway vs. Ice-Free Corridor & Ongoing Chronological Scrutiny',
    professorNoteFormula: 'Monte Verde (Chile): ~14.5 kyr ago  |  Cooper’s Ferry (Idaho): ~16 kyr ago  |  White Sands (NM): ~21–23 kyr ago',
    professorNoteBody:
      'Even prior to White Sands, South American sites like Monte Verde II (~14.5 kyr ago) had already dismantled the rigid "Clovis First" paradigm, favoring a Pacific coastal "Kelp Highway" dispersal from Beringia before the inland Laurentide–Cordilleran ice-free corridor opened (~14 kyr ago). While Pigati et al. (2023) answered the aquatic-seed critique with terrestrial pollen and OSL, some geochronologists still ask whether older pollen could have been reworked from eroding lakeshore banks—a live example of ongoing scientific verification.',
    professorNoteValidity:
      'Evidence hygiene: Ancient DNA from Native American ancestors shows deep divergence from Siberian/East Asian populations between ~25–20 kyr ago ("Beringian Standstill"), broadly compatible with pre-Clovis coastal entry.',
    quizTitle: 'Check Your Cross-Dating Logic',
    quizPrompt: 'Critics worried that the original 2021 White Sands dates on submerged Ruppia lake seeds might be artificially old due to dissolved limestone in lake water.',
    quizQuestion: 'Why did dating terrestrial pine pollen AND quartz sand grains (OSL) directly address that objection?',
    quizOptions: [
      {
        id: 'a',
        label: 'Pine trees take carbon strictly from atmospheric air (not lake limestone), and quartz OSL does not use radiocarbon at all—eliminating the same failure mode',
        isCorrect: true,
        feedback:
          'Exactly right! Independent clocks that cannot share the same systematic error are the gold standard for verifying contested historical dates.',
      },
      {
        id: 'b',
        label: 'Because pine pollen grows underwater faster than ditch-grass',
        isCorrect: false,
        feedback:
          'Pine trees grow on dry land and breathe atmospheric CO₂—that is precisely why wind-blown pine pollen avoids aquatic hard-water carbon.',
      },
      {
        id: 'c',
        label: 'Because quartz sand contains living DNA from the people who made the footprints',
        isCorrect: false,
        feedback:
          'Quartz sand is inorganic SiO₂; OSL measures trapped radiation energy accumulated since sunlight last bleached the buried sand grains.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Radiocarbon (Pollen & Seeds) + Buried Sand-Grain Luminescence',
      whatItEstablishes:
        'Human tracks impressed in ancient Lake Otero sediments are bracketed by three independent methods converging on ~21,000–23,000 years ago, confirming pre-Clovis presence in North America.',
      datingMethod:
        '{{term:radiometric-dating|Radiocarbon (¹⁴C) dating}} on aquatic seeds and land conifer pollen plus quartz {{term:luminescence-dating|Optically Stimulated Luminescence (OSL)}} (Bennett et al. 2021; Pigati et al. 2023).',
      whatRemainsUncertain:
        'Whether any trace reworked older pollen could slightly bias pollen dates, and the exact migration routes from Beringia into the interior before ~16,000 years ago, remain actively researched.',
      competingInterpretations: [
        {
          claim: 'Human presence in New Mexico during the Last Glacial Maximum (~21,000–23,000 years ago)',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Supported by convergent aquatic seeds, land conifer pollen radiocarbon, and quartz luminescence ages bracketing unmistakable human footprints.',
        },
        {
          claim: 'Later initial entry south of the ice sheets (~16,000–18,000 years ago) with potential older reworked sediment or pollen at Lake Otero',
          supportLevel: 'Active debate',
          evidenceSummary: 'Notes sparse stone-tool assemblages in the Americas between 22,000 and 16,000 years ago compared to abundant sites after 16,000 years ago.',
        },
      ],
      sources: [
        {
          citation: 'Bennett, M. R. et al. (2021), Evidence of humans in North America during the Last Glacial Maximum',
          institutionOrJournal: 'Science 373(6562), 1528–1531',
          url: 'https://doi.org/10.1126/science.abg7586',
        },
        {
          citation: 'Pigati, J. S. et al. (2023), Independent age estimates resolve the controversy of ancient human footprints at White Sands',
          institutionOrJournal: 'Science 382(6666), 73–75',
          url: 'https://doi.org/10.1126/science.adh5007',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Collective Learning & Isolation',
        bridgeTitle: 'Next: Why Shared Networks Keep Complex Skills Alive',
        explanation: 'See how rising post-Ice-Age seas created a natural experiment in human collective learning.',
        targetLessonId: 'bh-c-5-4',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-5-4',
    unitId: 'bh-u5',
    courseCode: 'BH5.4',
    badgeLabel: 'Transfer Case',
    title: 'Why Island Isolation Changed Toolkit Complexity',
    subtitle: 'When melting glaciers flooded Bass Strait ~10,000 years ago, Tasmania became cut off from mainland Australia—revealing why human cleverness lives in NETWORKS, not just solo brains.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 5 · Unit Transfer Case (Collective Learning)',
    centralQuestion: 'What happens to cumulative human knowledge when a community gets cut off from larger exchange networks?',
    interactionSummary: 'Compare environmental determinism vs. cultural-network size models for Holocene Tasmanian archaeological toolkits.',
    observableOutcome: 'Explain how population connectivity sustains cumulative culture (collective learning) and weigh competing archaeological interpretations honestly.',
    prerequisiteIds: ['bh-c-5-3'],
    prerequisites: ['BH5.3 Footprints in Lake Otero'],
    learningObjectives: [
      'Define collective learning: preserving, teaching, and recombining knowledge across generations and networks.',
      'Analyze the Tasmanian archaeological record alongside competing explanations (demographic isolation vs. adaptive coastal ecology).',
      'Transfer network-size reasoning to modern science, languages, and endangered crafts.',
    ],
    investigateTitle: 'Transfer Puzzle: Vanishing Bone Tools After Rising Seas',
    investigatePrompt:
      'When Ice-Age glaciers melted ~10,000 years ago, rising oceans flooded the land bridge linking Tasmania to mainland Australia, isolating ~4,000 Tasmanians for ten millennia. Archaeologists excavated Tasmanian middens showing bone awls and scale-fish eating disappeared ~3,800 years ago while mainland toolkits grew more varied. Test the two explanations!',
    investigateCallout:
      'Every single Tasmanian had the exact same human brain capacity as anyone on the mainland—the difference was NOT biology, it was ecology, choices, and network scale!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'migration-sea-level',
      specimenLabel: 'Holocene Bass Strait Flood & Archaeological Toolkit Comparison',
      dataKind: 'archival-record',
      visualCaption: 'Rising post-glacial seas cut Bass Strait (~10 kyr ago), creating a long-term comparison between a ~4,000-person island network and a ~300,000+ continental network.',
      initialObservation:
        'Tasmanian Aboriginal people thrived across 10,000 years of isolation with effective watercraft, fire-stick farming, and ~24 tool types, yet mid-Holocene strata show bone needles and scale-fish dropping out of the record.',
      hypotheses: [
        {
          id: 'individual-brain-diff',
          label: 'Hypothesis A: Individual Intelligence Differed',
          summary: 'Islanders had simpler tools because individual brains changed biologically after isolation.',
        },
        {
          id: 'network-and-ecology',
          label: 'Hypothesis B: Network Size & Local Ecological Trade-offs',
          summary: 'Smaller isolated networks lose rare high-skill techniques more easily by chance—and local cold-water ecology (seals/shellfish vs. scale fish) also shifted incentives.',
        },
      ],
      evidenceRecords: [
        {
          id: 'modern-learning-speed',
          label: 'Historical & ethnographic record of rapid technological adoption after contact',
          sourceType: 'archival-record',
          summary: 'When new tools and ideas crossed Bass Strait again, Tasmanians mastered and adapted them immediately—identical individual cognitive ability.',
          finding: 'Refutes any biological brain-difference claim—all Homo sapiens share the same cognitive hardware.',
          discriminates: false,
        },
        {
          id: 'henrich-vs-taylor-archaeology',
          label: 'Archaeological Stratigraphy (Rocky Cape) + Cultural Transmission & Ecological Modeling',
          sourceType: 'reconstruction',
          datingMethod: 'Radiocarbon-dated shell middens (~8,000–3,500 years ago) + Henrich (2004) & Read/Vaesen critiques',
          summary: 'In small isolated populations (~4,000 people), if a complex skill has even slight copying error, lucky masters are rarer so multi-step crafts can drift away (Henrich 2004). Simultaneously, archaeologists (Taylor, Vaesen) show Tasmanians deliberately pivoted toward higher-calorie seals, muttonbirds, and abalone when cold-water energy budgets favored terrestrial/shellfish foraging.',
          finding: 'Decisive against biological determinism! Both demographic network scale AND deliberate ecological trade-offs shaped the toolkit—highlighting why human outcomes combine geography, network size, and human choices.',
          discriminates: true,
          supportsHypothesisId: 'network-and-ecology',
          refutesHypothesisId: 'individual-brain-diff',
        },
      ],
      decisiveRecordId: 'henrich-vs-taylor-archaeology',
    },
    explainTitle: 'Human Knowledge Lives in the Network Between Brains',
    explainPrompt:
      'Why can modern humans build jet engines and antibiotics when our brains are no larger than our ancestors’ 100,000 years ago? Because of COLLECTIVE LEARNING: symbolic language lets each generation store, teach, critique, and recombine inventions across millions of connected minds instead of starting from scratch.',
    formulaEquation: 'Cumulative Complexity  ∝  (Network Size × Exchange Fidelity × Ecological Utility)',
    formulaCaption: 'No single human knows how to mine ore, smelt steel, and code software alone—civilization is a distributed memory across generations.',
    workedExample: {
      title: 'Worked Example: Why Connected Networks Preserve Rare Specialists',
      problem: 'Suppose 1 in 1,000 people invents or masters a subtle precision craft (like making laminated bowstrings or optical lenses). Compare how many masters exist in an isolated community of 500 vs. a trading network of 50,000.',
      steps: [
        {
          expression: 'Isolated band of 500: expected masters = 0.5 → one bad winter can erase the craft completely',
          explanation: 'Even with equal individual talent, small isolated groups face high random cultural drift.',
        },
        {
          expression: 'Connected network of 50,000: expected masters = 50 → apprentices cross-train and recombine ideas',
          explanation: 'Exchange networks protect rare skills against local loss AND let two specialists combine inventions!',
        },
      ],
      takeaway: 'Connectivity—not solitary genius—is the real superpower of Homo sapiens.',
    },
    professorNoteTitle: 'Proportional Debate: The "Tasmanian Effect" in Cultural Evolution',
    professorNoteFormula: 'Δz̄ = −α + β · [γ + ln(N_eff)]   (Henrich 2004 Cultural Treadmill Model)',
    professorNoteBody:
      'Joseph Henrich’s famous 2004 model showed mathematically that below a critical effective population size N_eff, imperfect social learning can erode complex crafts—sparking a huge literature in cultural evolution. Subsequent archaeologists and anthropologists (e.g., Vaesen et al. 2016; Rebe Taylor) cautioned against reading Tasmania as passive "decline," emphasizing that archaeological preservation, rising kelp-forest seal abundance, and cultural food taboos also explain why bone points and scale-fishing ceased ~3,800 years ago while Tasmanians actively thrived.',
    professorNoteValidity:
      'Scholarly discipline: Never reduce a complex human society to one deterministic equation—test demographic network models alongside local ecology and cultural choices.',
    quizTitle: 'Transfer Check: Collective Learning in Action',
    quizPrompt: 'Consider why an endangered craft or language with only 12 elderly speakers left is vastly more fragile than one shared by 10 million people.',
    quizQuestion: 'Which Big History principle best explains that difference?',
    quizOptions: [
      {
        id: 'a',
        label: 'Collective learning depends on network size and intergenerational transmission—small isolated networks can lose complex knowledge rapidly even when every individual is equally capable',
        isCorrect: true,
        feedback:
          'Spot on! Shared knowledge is a property of connected social networks across generations, which is why exchange links and preservation archives matter so deeply.',
      },
      {
        id: 'b',
        label: 'Smaller groups automatically evolve smaller brains within two generations',
        isCorrect: false,
        feedback:
          'Human biological brain capacity does not shrink in two generations; cultural loss is a network-transmission and social phenomenon, not biological.',
      },
      {
        id: 'c',
        label: 'Human knowledge is stored strictly inside DNA rather than learned socially',
        isCorrect: false,
        feedback:
          'Languages, toolmaking, cooking, and science are passed culturally through teaching, imitation, and records—not encoded in genes!',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Excavated Shell-Midden Layers & Cultural-Evolution Modeling',
      whatItEstablishes:
        'Rising Holocene seas isolated Tasmania ~10,000 years ago; Tasmanian Aboriginal communities thrived across 10 millennia while mid-Holocene bone points and scale-fish disappeared from sites like Rocky Cape.',
      datingMethod: '{{term:radiometric-dating|Radiocarbon dating}} of Tasmanian coastal shell middens (Jones 1978; Bowdler) and Bass Strait sea-level maps.',
      whatRemainsUncertain:
        'The relative weight of demographic network isolation (Henrich 2004) versus deliberate ecological/cultural dietary shifts (Taylor; Vaesen et al. 2016) remains actively debated.',
      competingInterpretations: [
        {
          claim: 'Reduced effective population size increased loss of hard-to-copy techniques',
          supportLevel: 'Active debate',
          evidenceSummary: 'Formalized by Henrich (2004) cultural-treadmill math and tested in laboratory social-learning experiments.',
        },
        {
          claim: 'Adaptive ecological & cultural choices (higher-return seals/shellfish + cultural taboos)',
          supportLevel: 'Active debate',
          evidenceSummary: 'Highlighted by Vaesen et al. (2016) and Tasmanian archaeological re-analyses questioning whether toolkit simplicity implied any survival handicap.',
        },
      ],
      sources: [
        {
          citation: 'Henrich, J. (2004), Demography and Cultural Evolution: How Adaptive Cultural Processes Can Produce Maladaptive Losses',
          institutionOrJournal: 'American Antiquity 69(2), 197–214',
          url: 'https://doi.org/10.2307/4128416',
        },
        {
          citation: 'Vaesen, K. et al. (2016), Population size does not explain past changes in cultural complexity',
          institutionOrJournal: 'PNAS 113(16), E2241–E2247',
          url: 'https://doi.org/10.1073/pnas.1520288113',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Everyday Tools & Shared Words',
        bridgeTitle: 'Notice Cumulative Culture Right in Your Own Kitchen',
        explanation: 'Inspect how one kitchen knife and four everyday food words preserve thousands of years of shared knowledge.',
        targetLessonId: 'bh-c-5-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-5-5',
    unitId: 'bh-u5',
    courseCode: 'BH5.5',
    badgeLabel: 'Notice From Home',
    title: 'A Kitchen Knife & Four Borrowed Words',
    subtitle: 'Look at a knife on your counter and say "sugar, coffee, tomato, tea" aloud—you are using cumulative inventions and linguistic fossils from four continents.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 5 · Everyday Noticing',
    centralQuestion: 'How do ordinary tools and words you use every day preserve evidence of prehistoric innovation and long-distance human contact?',
    interactionSummary: 'Inspect hafted blade lineage and four loanwords (sugar, coffee, tomato, tea) to trace human migration and collective learning.',
    observableOutcome: 'Read everyday tools and loanwords as historical archives of contact and cumulative engineering.',
    prerequisiteIds: ['bh-c-5-4'],
    prerequisites: ['BH5.4 Why Island Isolation Changed Toolkit Complexity'],
    learningObjectives: [
      'Trace the hafted blade (sharp edge + attached handle) back to Stone Age composite tools.',
      'Use comparative linguistics (loanwords like sugar, coffee, tomato, tea) as historical evidence of trade routes.',
      'Notice how "tea" vs. "chai" maps directly onto maritime vs. overland Silk Road contact!',
    ],
    investigateTitle: 'Inspect Cumulative Culture on Your Kitchen Counter',
    investigatePrompt:
      'Click markers 1–3 below to uncover how an everyday cutting blade and the names of ordinary groceries preserve millennia of human invention and cross-continental exchange.',
    investigateCallout:
      'Language itself is an archaeological archive: whenever a word travels with a crop or tool, its sound preserves the route it took!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'kitchen-knife-words',
      objectTitle: 'A Kitchen Knife & Four Borrowed Words',
      dataKind: 'archival-record',
      specimenCaption: 'Click clues 1–3 to connect Stone Age hafting, metallurgy, and global loanword routes.',
      atHomePrompt:
        'Next time you make tea, coffee, or salsa, notice the words on your grocery labels: "tea" (from coastal Hokkien Min Chinese tê carried by Dutch/British ships) vs. "chai" (from northern Chinese chá carried overland along the Silk Road!). Even the sound of a single syllable maps ancient geography.',
      clues: [
        {
          id: 'knife-edge',
          label: 'Sharp Cutting Edge (3.3 Myr Lineage)',
          xPct: 24,
          yPct: 48,
          timescale: '3.3 Myr-ago stone flakes → Iron Age → modern steel',
          detail: 'Deliberately shaped cutting edges began with flaked stone tools in East Africa >3 million years ago—steel simply swapped high-carbon iron alloy for flint.',
          evidenceToLookFor: 'Notice the microscopic wedge bevel on any knife blade—the exact same mechanical principle as a knapped obsidian blade.',
        },
        {
          id: 'knife-handle',
          label: 'Hafted Handle (~300–500 kyr-ago Composite Innovation)',
          xPct: 54,
          yPct: 48,
          timescale: 'Middle Stone Age composite engineering',
          detail: 'Joining two different materials (blade + handle + rivets/adhesive) multiplies leverage and protects fingers—one of humanity’s earliest multi-part inventions.',
          evidenceToLookFor: 'Count how many everyday objects in your kitchen (knives, spatulas, pans) combine two materials via rivets, bolts, or glue.',
        },
        {
          id: 'loanwords',
          label: 'Four Linguistic Fossils: Sugar, Coffee, Tomato, Tea',
          xPct: 82,
          yPct: 52,
          timescale: 'Last ~2,500–500 years of trade',
          detail: 'Sugar ← Sanskrit śarkarā → Persian → Arabic sukkar; Coffee ← Ethiopian Kaffa → Arabic qahwa → Turkish kahve; Tomato ← Nahuatl tomatl (Mexico); Tea ← coastal Min Chinese tê vs. overland chá/chai!',
          evidenceToLookFor: 'Look up the etymology of any spice in your cupboard—almost every spice name maps an ancient ocean or caravan route.',
        },
      ],
    },
    explainTitle: 'Words and Tools Carry Embedded Maps of Contact',
    explainPrompt:
      'Historical linguists use systematic sound shifts and loanwords just like geologists use index fossils. When English, French, Spanish, and Dutch say "tea / thé / té / thee" (from coastal Fujian *tê*) while Russian, Hindi, Persian, Swahili, and Turkish say "chai / chāy / çay" (from northern Mandarin *chá*), that single consonant split literally draws the maritime vs. overland trade map of the 17th century!',
    formulaEquation: 'Maritime Route (Fujian Min *tê*) → Tea / Thé / Té   |   Overland Silk Road (*chá*) → Chai / Çay',
    formulaCaption: 'One syllable in your morning mug records whether the leaf reached your language by sea or by caravan.',
    workedExample: {
      title: 'Worked Example: Tracing "Sugar" Across Four Languages',
      problem: 'Track how Sanskrit "śarkarā" (gritty crystallized cane sugar, first refined in India ~2,500 yr ago) morphed into English "sugar."',
      steps: [
        {
          expression: 'Sanskrit śarkarā (India) → Middle Persian šakar → Arabic sukkar (Islamic Agricultural Revolution)',
          explanation: 'Cane-refining technology spread westward across Persia and the Mediterranean.',
        },
        {
          expression: 'Arabic sukkar → Medieval Latin succarum → Old French sucre → English sugar',
          explanation: 'Each sound shift tracks a documented historical relay of botanical and chemical know-how!',
        },
      ],
      takeaway: 'Every everyday vocabulary word is a tiny breadcrumb of collective learning.',
    },
    professorNoteTitle: 'Comparative Linguistics as Independent Historical Evidence',
    professorNoteFormula: 'Proto-Indo-European *kʷékʷlos → Wheel / Cycle / Chakra (Shared ~5.5–6 kyr-ago Innovation)',
    professorNoteBody:
      'When unrelated language families share a nearly identical word for a crop or technology (a loanword), it dates contact AFTER that technology was invented. Conversely, when sister languages in the same family share regular, rule-governed sound cognates (like Grimm’s Law linking Latin *pater* and English *father*, or Sanskrit *cakra* and English *wheel*), linguists reconstruct shared ancestral vocabularies—cross-checked directly against ancient DNA and radiocarbon-dated archaeology.',
    professorNoteValidity:
      'Caution against false cognates: Accidental similarities happen by chance (e.g., Mbabaram *dog* and English *dog* are completely unrelated!). True linguistic relationships require systematic sound correspondences across core vocabulary.',
    quizTitle: 'Field Check: Reading a Word as Evidence',
    quizPrompt: 'English, Dutch, and French use variants of "tea" (from coastal Fujian Hokkien *tê*), whereas Persian, Hindi, Russian, and Swahili use variants of "chai" (from northern Mandarin *chá*).',
    quizQuestion: 'What historical pattern does that global split in one everyday word reflect?',
    quizOptions: [
      {
        id: 'a',
        label: 'Languages that first received tea via Dutch/European maritime shipping from Fujian ports borrowed *tê*, while overland Silk Road and Indian Ocean links borrowed *chá*',
        isCorrect: true,
        feedback:
          'Exactly right! (Even Portugal is the exception that proves the rule: Portuguese ships traded through Cantonese-speaking Macau instead of Fujian, so Portuguese says *chá*!)',
      },
      {
        id: 'b',
        label: 'Tea plants grow only in England and Russia',
        isCorrect: false,
        feedback:
          'Camellia sinensis is native to Southwest China and adjacent highlands—both words trace back to different Chinese dialects at different trading gateways.',
      },
      {
        id: 'c',
        label: 'Loanwords are completely random and never preserve geographic trade routes',
        isCorrect: false,
        feedback:
          'When combined with shipping logs and botanical records, loanwords trace specific ports and overland corridors with remarkable precision.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Comparative Historical Linguistics & Early Modern Trade Archives',
      whatItEstablishes:
        'Systematic sound correspondences and documented loanword paths (e.g., *tê* vs. *chá*, *śarkarā* → *sugar*) provide independent historical evidence of trade corridors and technological diffusion.',
      whatRemainsUncertain:
        'Deep language-family trees beyond ~8,000–10,000 years lose statistical signal because rapid vocabulary turnover erases regular sound correspondences.',
      sources: [
        {
          citation: 'World Atlas of Language Structures (WALS Online) — Chapter 138: Tea (*cha* vs. *te* global distribution)',
          institutionOrJournal: 'Max Planck Institute for Evolutionary Anthropology',
          url: 'https://wals.info/chapter/138',
        },
        {
          citation: 'Harmand, S. et al. (2015), 3.3-million-year-old stone tools from Lomekwi 3, West Turkana, Kenya',
          institutionOrJournal: 'Nature 521, 310–315',
          url: 'https://doi.org/10.1038/nature14464',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Independent Origins of Farming',
        bridgeTitle: 'Next Unit: Why Did Farming Begin Differently Around the World?',
        explanation: 'Discover how charred grass scars and genetics trace wheat, rice, maize, sorghum, and potatoes.',
        targetLessonId: 'bh-c-6-1',
      },
    ],
  }),
];
