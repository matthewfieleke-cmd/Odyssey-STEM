import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';
import { BIG_HISTORY_PRACTICE_BY_ID, toBigHistoryMathInput } from './bigHistoryPractice';

const CAPSTONE_LESSON_BH85: Lesson = {
  id: 'bh-c-8-5',
  subjectId: 'bighistory',
  unitId: 'bh-u8',
  track: 'course',
  courseCode: 'BH8.5',
  badgeLabel: 'Course Capstone',
  centralQuestion: 'How did one ordinary object from your morning come to exist across cosmic, biological, and human timescales—and what link can you STILL not prove yet?',
  interactionSummary:
    'Choose 1 of 4 everyday objects (Sourdough Bread, Limestone City Step, Tap Water Mug, or Smartphone Copper), build an evidence-backed history across all 3 timescales, avoid unfounded claims, and declare 1 honest evidentiary boundary.',
  observableOutcome:
    'Construct a verified 3-timescale history of an everyday object backed by dating methods and archives, including an explicit honest limit on what current evidence cannot yet establish.',
  prerequisiteIds: ['bh-c-8-4'],
  prerequisites: ['BH8.4 How Synthetic Nitrogen Feeds Billions & Alters Coasts'],
  title: 'Trace One Everyday Object Across Three Timescales',
  subtitle:
    'Return to our opening question: “How did the world I woke up in this morning come to exist, and how could anyone know?” Pick an everyday object, assemble its evidence across scales, and mark one honest boundary where your evidence stops.',
  durationMinutes: 10,
  difficulty: 'Honors',
  standardsTag: 'Big History · Unit 8 · Course Capstone Synthesis',
  learningObjectives: [
    'Connect cosmic/geological, biological/agricultural, and historical/industrial evidence inside a single everyday object.',
    'Reject plausible-sounding but unsupported claims using dating methods and geographic provenance.',
    'Articulate one honest unresolved link—and specify exactly what lab test or historical archive would settle it.',
  ],
  steps: [
    {
      id: 'bh-c-8-5-s1',
      phase: 'Build & Discover',
      title: 'Build Your Three-Timescale Object History',
      prompt:
        'Select ONE everyday object below (a loaf of sourdough bread, a limestone city step, a ceramic mug of tap water, or the copper wire and glass in a smartphone). Select valid evidence-backed links covering all 3 timescales (Cosmic/Geological, Biological/Agricultural, Historical/Industrial), reject any unsupported distractor, and choose ONE honest link you still cannot establish without further lab or archival evidence.',
      insightCallout:
        'A true scholar doesn’t pretend to know every link: marking the exact boundary where your evidence ends—and stating what test would cross it—is the hallmark of scientific and historical honesty.',
      widget: {
        type: 'bh-object-capstone',
        defaultObjectId: 'sourdough-bread',
      },
    },
    {
      id: 'bh-c-8-5-s2',
      phase: 'Why It Works',
      title: 'The Unified Method Behind Every Unit of This Course',
      prompt:
        'Whether you are examining starlight from 13 billion years ago, fossil shells in an Atlanta step, charred grass scars in Jordan, or CO₂ bubbles in Antarctic ice, the same four-question discipline powers all of Big History:',
      formulaReveal: {
        equation: '1. Observe Directly  →  2. Test Competing Hypotheses  →  3. Match the Right Clock  →  4. Mark What Remains Unknown',
        caption: 'Everyday things become legible when you combine physical clocks, historical archives, and honest uncertainty boundaries.',
      },
      workedExample: {
        title: 'Worked Example: Auditing a Three-Timescale Claim for a Tap-Water Mug',
        problem: 'Check whether every link in this mug-of-water story is supported—and identify one genuine remaining open question.',
        steps: [
          {
            expression: 'Link 1 (13.8 Gyr ago): ¹H nuclei formed in Big Bang Nucleosynthesis; ¹⁶O forged in massive stars',
            explanation: 'Backed by primordial deuterium-to-hydrogen (D/H) quasar spectra + stellar X-ray emission lines.',
          },
          {
            expression: 'Link 2 (4.40 Gyr ago): Liquid water weathered rock into clay by the Hadean Eon',
            explanation: 'Backed by elevated oxygen isotope ratios (δ¹⁸O) in 4.404 Gyr old Jack Hills zircons.',
          },
          {
            expression: 'Link 3 (1854–Present): Chlorinated municipal waterworks + kiln ceramics',
            explanation: 'Backed by public-health records (John Snow) & ceramic archaeology.',
          },
          {
            expression: 'Honest Open Link: Exact ratio of asteroid vs. solar-nebula delivery of Earth’s water',
            explanation: 'Actively refined by deuterium-to-hydrogen (D/H) isotope analysis of Bennu and Ryugu asteroid samples!',
          },
        ],
        takeaway: 'Every ordinary morning holds 13.8 billion years of evidence—and live frontiers still waiting to be measured.',
      },
      professorNote: {
        title: 'Consilience Across Independent Disciplines (Whewell & Big History)',
        formula: 'Confidence  ∝  Convergence of Independent Lines of Evidence (Physics × Geology × Biology × Archives)',
        body: 'Nineteenth-century philosopher of science William Whewell coined "consilience"—the jumping together of independent inductions from unrelated fields. Big History’s intellectual strength lies precisely in consilience: when stellar spectroscopy, meteorite radiometry, ice-core chemistry, crop genomics, and port customs ledgers all lock into one mutually checking story across scales, we gain extraordinary warrant for what we know—and crisp clarity about what remains uncertain.',
        dimensionalOrEngineeringNote:
          'Lifelong habit: The next time you encounter a bold claim about the deep past or human history, ask three calm questions—What is the direct observation? What competing explanation was ruled out? And how was the date obtained?',
      },
      howWeKnow: {
        dataKind: 'reconstruction',
        dataLabel: 'Multi-Disciplinary Consilience Synthesis (Cosmology + Geology + Biology + History)',
        whatItEstablishes:
          'Ordinary modern objects combine verifiable material histories across cosmic, planetary, biological, and human industrial timescales, while leaving specific provenance links open until targeted lab or archival tests are run.',
        datingMethod:
          'Combines Planck {{term:cmb-radiation|Cosmic Microwave Background}} cosmology, {{term:radiometric-dating|uranium–lead and argon–argon radiometric dating}}, {{term:radiometric-dating|radiocarbon (¹⁴C) dating}}, tree-ring dating (dendrochronology), and documentary industrial archives.',
        whatRemainsUncertain:
          'Item-level provenance of blended modern commodities (e.g., exact wheat field, copper mine, or single unmarked quarry bench) and deep-time origin fractions (asteroid vs. nebular water share).',
        sources: [
          {
            citation: 'Christian, D. (2018), Origin Story: A Big History of Everything',
            institutionOrJournal: 'Little, Brown and Company',
            url: 'https://www.hachettebookgroup.com/',
          },
          {
            citation: 'Lauretta, D. S. et al. (2024), Asteroid (101955) Bennu sample analysis & early Solar System volatiles',
            institutionOrJournal: 'Meteoritics & Planetary Science / NASA OSIRIS-REx',
            url: 'https://doi.org/10.1111/maps.14227',
          },
        ],
      },
    },
    {
      id: 'bh-c-8-5-s3-calc',
      phase: 'Your Turn',
      title: BIG_HISTORY_PRACTICE_BY_ID['bh-c-8-5'].title,
      prompt: BIG_HISTORY_PRACTICE_BY_ID['bh-c-8-5'].prompt,
      mathInput: toBigHistoryMathInput(BIG_HISTORY_PRACTICE_BY_ID['bh-c-8-5']),
    },
    {
      id: 'bh-c-8-5-s3',
      phase: 'Apply It',
      title: 'Spotting Honest Evidence Boundaries',
      prompt: 'Before completing the Big History course, test the capstone habit one last time.',
      quiz: {
        prompt: 'You hold an unlabeled cotton T-shirt in your hand. Which statement best demonstrates rigorous Big History reasoning?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Its carbon atoms came from ancient stars (>4.6 Gyr), domesticated Gossypium cotton traces to independent ancient centers (~5,000+ yr), and industrial spinning reflects post-1780s mechanization—yet I CANNOT tell which specific farm grew its fibers without supply-chain records or regional isotope testing',
            isCorrect: true,
            feedback:
              'Course mastered! You united three distinct timescales cleanly AND stated the exact boundary where further evidence is required.',
          },
          {
            id: 'b',
            label: 'Because I cannot prove which exact farm grew the cotton, we cannot know anything about cotton’s botanical or cosmic history either',
            isCorrect: false,
            feedback:
              'Uncertainty at one granular link (which specific farm) never erases solidly established evidence at broader timescales (nuclear astrophysics, plant domestication, textile history)!',
          },
          {
            id: 'c',
            label: 'Just by feeling the soft fabric, I can prove with 100% certainty the exact county, harvest year, and supernova that built every atom',
            isCorrect: false,
            feedback:
              'Touch alone cannot determine specific farm provenance or individual stellar source—always match the strength of your claim to what your evidence actually establishes.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Model Lesson: City Stone Steps',
      bridgeTitle: 'Revisit Model Lesson BH3.2: Atlanta’s Limestone Steps',
      explanation: 'See how separating rock-formation history from human transport history launched our provenance toolkit.',
      targetLessonId: 'bh-c-3-2',
    },
    {
      targetSubjectId: 'physics',
      targetConcept: 'Energy, Spectra & Earth Systems',
      bridgeTitle: 'Continue Exploring Physics in Odyssey',
      explanation: 'Deepen the radiative balance, optics, and mechanics behind cosmic and climate evidence.',
      targetLessonId: 'phys-c-1-1',
    },
  ],
  howWeKnow: {
    dataKind: 'reconstruction',
    dataLabel: 'Multi-Disciplinary Consilience Synthesis',
    whatItEstablishes:
      'Every ordinary object combines verifiable cosmic, biological, and human historical evidence alongside identifiable open evidentiary limits.',
    whatRemainsUncertain:
      'Lot-level modern commodity provenance without chain-of-custody records or isotopic matching.',
    sources: [
      {
        citation: 'Christian, D. (2018), Origin Story: A Big History of Everything',
        institutionOrJournal: 'Little, Brown and Company',
        url: 'https://www.hachettebookgroup.com/',
      },
    ],
  },
};

export const BH_MODULE_8_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-8-1',
    unitId: 'bh-u8',
    courseCode: 'BH8.1',
    title: 'Unlocking Buried Sunlight: Why Industrialization Accelerated in Britain',
    subtitle: 'For ten thousand years almost all human work ran on muscle, wind, water, and firewood—what changed when coal-fired steam engines tapped Carboniferous forests?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 8 · Fossil Energy & Industrial Revolution',
    centralQuestion: 'Why did coal-powered industrialization take off in 18th-century Britain rather than equally wealthy Song/Qing China or the Netherlands?',
    interactionSummary: 'Zoom between the 12 kyr Holocene band and the 100 yr Human Lifetime band to see how coal and steam bent human energy and population curves almost vertical.',
    observableOutcome: 'Weigh multiple historical causes (accessible coal geography, high wages, global cotton/capital, scientific culture) proportionally.',
    prerequisiteIds: ['bh-c-7-5'],
    prerequisites: ['BH7.5 A Tomato, a Chili Pepper & a Coin'],
    learningObjectives: [
      'Recognize coal and oil as ~300-million-year-old buried solar energy accumulated by ancient plants and plankton.',
      'Weigh competing historical explanations for Britain’s 18th-century industrial takeoff.',
      'See on the zoom timeline how recently industrialization (~250 yr ago) reshaped daily human life.',
    ],
    investigateTitle: 'Locate the Industrial Inflection on Two Zoom Scales',
    investigatePrompt:
      'Start on the 12 kyr Holocene timeline and locate Coal-Fired Steam Engines (~1776 CE, ~250 yr ago), then zoom into the 100-year Human Lifetime band! Notice how nearly every modern convenience—electricity, antibiotics, railroads, synthetic fertilizer—exploded within the last ~2% of Holocene time.',
    investigateCallout:
      'Coal is literally Carboniferous sunlight stored ~300 million years ago by swamp forests that buried dead carbon before fungi could fully rot it!',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'holocene-history',
      challengeEventId: 'industrial-coal-steam',
      highlightEventIds: ['columbian-exchange', 'industrial-coal-steam', 'keeling-curve-start'],
    },
    explainTitle: 'Breaking the Organic Energy Ceiling',
    explainPrompt:
      'Before 1750, every civilization hit an "organic energy ceiling": growing more firewood meant cutting farmland needed for food. Britain’s shallow coastal coal seams flooded easily—creating an urgent local problem solved by Newcomen’s (1712) and Watt’s (1776) coal-burning steam pumps! Once engines could pump water, spin cotton, and drive locomotives, human energy use jumped more than 10× per person.',
    formulaEquation: 'Solar-Organic Era (~10–20 GJ / person·yr)  →  Fossil-Industrial Era (>100–300 GJ / person·yr)',
    formulaCaption: 'Tapping 300-million-year-old buried Carboniferous forests broke the ancient land-area limit on mechanical power.',
    workedExample: {
      title: 'Worked Example: Why Coal Geography + High Wages Mattered Together',
      problem: 'Early Newcomen steam engines were wildly inefficient (~1% thermal efficiency), burning huge piles of coal. Why were they profitable at British coal mines when they failed elsewhere?',
      steps: [
        {
          expression: 'At British pitheads: Coal cost nearly zero while British urban wages were unusually high',
          explanation: 'Even a 1%-efficient coal pump beat paying dozens of high-wage workers or horses to haul water out of mine shafts!',
        },
        {
          expression: 'Iterative learning (Newcomen → Watt separate condenser → high-pressure rail) cut fuel use >10×',
          explanation: 'Once engineers refined efficiency at coal mines, steam engines became cheap enough to spread worldwide—even where coal was costly.',
        },
      ],
      takeaway: 'Local geography, global trade, high wages, and iterative tinkering worked together—no single magic trait explains industrialization.',
    },
    professorNoteTitle: 'The "Great Divergence" Debate: Allen, Pomeranz, Mokyr & Wrigley',
    professorNoteFormula: 'British Coal Output: 3 million metric tons (1700)  →  15 million tons (1800)  →  225 million tons (1900)',
    professorNoteBody:
      'Economic historians offer complementary, actively debated explanations for the 18th–19th-century Great Divergence between Northwest Europe and East Asia: Kenneth Pomeranz highlights "coal and colonies" (accessible British coal near waterways plus New World ghost-acreage cotton/sugar vs. distant Shanxi coal in China); Robert Allen stresses Britain’s unique high-wage / cheap-coal price ratio; Joel Mokyr emphasizes an "Industrial Enlightenment" connecting artisans and scientists; and Sven Beckert underscores coerced plantation cotton and empire. Good history weighs all four rather than picking one caricature.',
    professorNoteValidity:
      'Geological link: Britain’s accessible coal seams sit near the surface because ~300 Myr ago Carboniferous equatorial swamp basins drifted north via plate tectonics and were later uplifted and eroded!',
    quizTitle: 'Check Your Industrial Energy Reasoning',
    quizPrompt: 'Early 1712 Newcomen steam engines wasted ~99% of their fuel energy as heat, yet British mine owners still built hundreds of them.',
    quizQuestion: 'Why did such an inefficient early engine take off and improve rapidly in 18th-century Britain?',
    quizOptions: [
      {
        id: 'a',
        label: 'At British coal-mine pitheads, waste coal was virtually free while labor/horse costs were high—creating a profitable niche where engineers could iterate toward Watt’s far more efficient engines',
        isCorrect: true,
        feedback:
          'Exactly right! Early technologies rarely start out universally superior—they survive in a specific local niche and improve through cumulative engineering.',
      },
      {
        id: 'b',
        label: 'Because 18th-century British engineers had already discovered nuclear fission',
        isCorrect: false,
        feedback:
          'Nuclear fission was discovered in 1938—the Industrial Revolution was powered by burning chemical energy stored in Carboniferous coal.',
      },
      {
        id: 'c',
        label: 'Because no other region on Earth had any waterwheels, merchants, or skilled artisans',
        isCorrect: false,
        feedback:
          'Qing China, Mughal India, and the Dutch Republic had vast merchant networks and skilled artisans; Britain’s distinctive coal-plus-wages-plus-Atlantic niche lowered the barrier to early steam adoption.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Industrial Patent Archives, Coal-Output Ledgers & Wage Series',
      whatItEstablishes:
        'Coal-fired steam power broke the pre-industrial organic energy ceiling in 18th–19th-century Britain, multiplying mechanical energy per capita and reshaping global production.',
      datingMethod: 'Contemporaneous Boulton & Watt records, British parliamentary coal statistics, and historical wage/price series.',
      whatRemainsUncertain:
        'Economic historians actively debate the relative weights of coal geography, high wages, colonial cotton/capital, and scientific culture in triggering the Industrial Revolution.',
      competingInterpretations: [
        {
          claim: 'High wages + cheap accessible coal + colonial Atlantic trade (Allen; Pomeranz)',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Quantified via comparative London/Beijing/Amsterdam wage-to-energy price ratios and New World cotton/sugar land equivalents.',
        },
        {
          claim: 'Scientific culture & skilled artisan "Industrial Enlightenment" (Mokyr; Jacob)',
          supportLevel: 'Substantial evidence',
          evidenceSummary: 'Documents dense collaboration among instrument makers, chemists, and engineers turning atmospheric pressure science into condensers.',
        },
      ],
      sources: [
        {
          citation: 'Allen, R. C. (2009), The British Industrial Revolution in Global Perspective',
          institutionOrJournal: 'Cambridge University Press',
          url: 'https://doi.org/10.1017/CBO9780511816680',
        },
        {
          citation: 'Pomeranz, K. (2000), The Great Divergence: China, Europe, and the Making of the Modern World Economy',
          institutionOrJournal: 'Princeton University Press',
          url: 'https://press.princeton.edu/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Work, Power & Heat Engines',
        bridgeTitle: 'How Heat Engines Convert Fuel Into Mechanical Work',
        explanation: 'Connect steam engine efficiency to work, energy, and thermodynamics in Physics.',
        targetLessonId: 'phys-c-4-4',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-8-2',
    unitId: 'bh-u8',
    courseCode: 'BH8.2',
    title: 'Ice Cores, Mauna Loa & Falling δ¹³C: Reading the Modern Atmosphere',
    subtitle: 'How do tiny air bubbles frozen in Antarctica and an infrared analyzer atop a Hawaiian volcano prove modern CO₂ came from burned fossil carbon?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 8 · Earth-System Measurements',
    centralQuestion: 'How can scientists tell whether the post-1850 CO₂ jump came from volcanoes, warming oceans, or burned fossil fuels?',
    interactionSummary: 'Inspect the 800,000-year Antarctic EPICA ice core + Mauna Loa Keeling Curve and test natural-volcano vs. fossil-carbon hypotheses using carbon-13/carbon-12 (δ¹³C) and radiocarbon (¹⁴C) isotopes.',
    observableOutcome: 'Explain how overlapping ice-core/Mauna Loa measurements plus falling carbon-13 ratios (δ¹³C) and radiocarbon (¹⁴C, the "Suess effect") identify fossil-fuel carbon directly.',
    prerequisiteIds: ['bh-c-8-1'],
    prerequisites: ['BH8.1 Unlocking Buried Sunlight'],
    learningObjectives: [
      'Read the seamless overlap between Antarctic Law Dome ice bubbles and Charles Keeling’s direct Mauna Loa record.',
      'Explain why ancient plant-derived coal/oil is depleted in ¹³C and completely free of ¹⁴C—imprinting an unmistakable isotopic signature on today’s air.',
      'Compare today’s >425 parts per million (ppm) level and century-scale rate against 800,000 years of Ice-Age cycles (180–280 ppm).',
    ],
    investigateTitle: 'Trace the Source of the Post-1850 Atmospheric Spike',
    investigatePrompt:
      'For 800,000 years across eight full Ice Ages, atmospheric CO₂ oscillated neatly between 180 and 280 parts per million (ppm). Since 1850 it has rocketed past 425 ppm! Could underground volcanoes have caused that jump instead of burned coal, oil, and gas? Request the isotope fingerprint test!',
    investigateCallout:
      'Just like a dye marker in a river, carbon isotopes (¹²C, ¹³C, ¹⁴C) and their ratio (δ¹³C) label whether extra CO₂ came from deep volcanic rock or ancient photosynthetic plants!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'keeling-ice-core',
      specimenLabel: 'Antarctic EPICA Dome C Ice Core (800 kyr) + Mauna Loa Keeling Curve (1958–Present)',
      dataKind: 'direct-measurement',
      visualCaption: 'Direct infrared measurements atop Mauna Loa (3,397 m) splice seamlessly onto trapped Antarctic ice-bubble records spanning 800,000 years.',
      initialObservation:
        'Atmospheric CO₂ climbed from ~280 parts per million (ppm) in 1800 to 315 ppm (1958) to >425 ppm today—faster than any shift in the 800,000-year ice-core archive.',
      hypotheses: [
        {
          id: 'volcano-outgassing',
          label: 'Hypothesis A: Natural Volcanic Outgassing',
          summary: 'Volcanoes quietly increased eruptions over the past century, adding mantle CO₂ to the air.',
        },
        {
          id: 'fossil-fuel-carbon',
          label: 'Hypothesis B: Burned Ancient Plant Carbon (Coal, Oil, Gas)',
          summary: 'Combusting hundreds of gigatons of buried fossil organic carbon transferred light, radiocarbon-dead plant carbon into the sky.',
        },
      ],
      evidenceRecords: [
        {
          id: 'seasonal-sawtooth',
          label: 'Zoom in on Mauna Loa’s annual ±6 ppm spring–autumn sawtooth wave',
          sourceType: 'direct-measurement',
          summary: 'Shows Northern Hemisphere forests inhaling CO₂ each summer and exhaling it each winter.',
          finding: 'Beautiful proof of Earth’s living biosphere breathing—but the rising multi-decade TREND needs an isotopic source test!',
          discriminates: false,
        },
        {
          id: 'suess-c13-o2-drop',
          label: 'Falling Atmospheric Carbon-13 Ratio (δ¹³C) + Diluting ¹⁴C (Suess Effect) + Measured O₂ Drop + Volcanic Budget',
          sourceType: 'direct-measurement',
          datingMethod: 'Continuous Scripps & U.S. NOAA gas chromatography & isotope mass spectrometry (1958–present)',
          summary: 'Three independent fingerprints lock together: (1) Plants prefer lighter ¹²C over ¹³C, and atmospheric δ¹³C is falling in lockstep with CO₂ rise (volcanic CO₂ is heavier in ¹³C!); (2) Fossil fuels are millions of years old so they contain ZERO ¹⁴C, diluting air ¹⁴C; (3) Atmospheric O₂ is dropping by the exact stoichiometric ratio required by combustion (C + O₂ → CO₂), while total global volcanoes emit only ~1% of human annual CO₂!',
          finding: 'Decisive! Carbon isotopes, falling O₂, and direct volcanic flux budgets independently prove the post-1850 CO₂ surge comes from combusting ancient fossil organic carbon.',
          discriminates: true,
          supportsHypothesisId: 'fossil-fuel-carbon',
          refutesHypothesisId: 'volcano-outgassing',
        },
      ],
      decisiveRecordId: 'suess-c13-o2-drop',
    },
    explainTitle: 'Four Independent Checks Confirm the Fossil-Carbon Fingerprint',
    explainPrompt:
      'Science never relies on just one graph. To verify that human fossil combustion drove the 280 → 425+ ppm climb, atmospheric chemists cross-checked: (1) global fuel-extraction ledgers, (2) falling δ¹³C (plant signature), (3) falling ¹⁴C (millions-of-years-old carbon signature), and (4) matching O₂ consumption measured by Ralph Keeling’s Scripps O₂ Program.',
    formulaEquation: 'ΔCO₂ (+145 ppm since 1800)  +  δ¹³C Falling (−2‰)  +  ¹⁴C Diluted  +  Stoichiometric O₂ Drop',
    formulaCaption: 'Every molecule of burned coal or oil leaves both a mass balance and a two-isotope chemical signature in the air.',
    workedExample: {
      title: 'Worked Example: Comparing Annual Human vs. Volcanic CO₂ Emissions',
      problem: 'Global volcanic eruptions (land + seafloor combined) emit roughly 0.3–0.5 gigatons (Gt) of CO₂ per year, while global fossil fuel combustion emits ~37 Gt CO₂ per year. What is the ratio?',
      steps: [
        {
          expression: 'Ratio = 37 Gt / 0.4 Gt ≈ 90× to 100× larger than all volcanoes on Earth combined',
          explanation: 'Humanity’s annual fossil-fuel flux rivals an entire geological volcanic province!',
        },
        {
          expression: 'About half (~45–50%) stays in air; ~25% dissolves into oceans (acidification) & ~25% enters land plants',
          explanation: 'Ocean pH monitoring directly confirms the marine uptake half of the global carbon budget.',
        },
      ],
      takeaway: 'Isotopic chemistry turns the atmosphere into a self-auditing accounting ledger.',
    },
    professorNoteTitle: 'Why Ice-Core Bubbles Overlap Direct Mauna Loa Measurements Seamlessly',
    professorNoteFormula: 'Law Dome (Antarctica) High-Accumulation Firn Core: Δt_gas ≈ 10–30 yr resolution (1958–1978 overlap)',
    professorNoteBody:
      'Skeptics once asked whether air trapped inside Antarctic ice cores could be trusted compared to modern flask instruments. Glaciologists tested this directly at Law Dome, Antarctica—where high snowfall seals air bubbles in just ~30 years—producing a 20-year direct overlap (1958–1978) where ice-bubble CO₂ matched Charles Keeling’s Mauna Loa South Pole flask measurements to within ~1 ppm, validating the entire 800,000-year EPICA archive.',
    professorNoteValidity:
      'Earth-system scale note: Earth HAS seen >425 ppm CO₂ in deep geological history (e.g., ~3 million years ago in the Mid-Pliocene, when sea levels stood ~10–20 m higher, and >1,000 ppm in Unit 4’s Cretaceous)—what is unprecedented in human history is the 10×–100× SPEED of our century-scale jump.',
    quizTitle: 'Check Your Atmospheric Isotope Logic',
    quizPrompt: 'Someone argues that the 50% rise in atmospheric CO₂ since 1800 came from underwater volcanoes rather than fossil fuels.',
    quizQuestion: 'Which pair of direct measurements refutes the volcanic explanation?',
    quizOptions: [
      {
        id: 'a',
        label: 'Atmospheric δ¹³C is shifting toward lighter plant-derived ¹²C while atmospheric O₂ drops stoichiometrically—and total global volcanic CO₂ is ~100× smaller than annual human emissions',
        isCorrect: true,
        feedback:
          'Exactly right! Volcanic gas carries heavier mantle ¹³C and does NOT consume atmospheric O₂ by combustion; isotopes and mass balance lock in fossil organic carbon.',
      },
      {
        id: 'b',
        label: 'Volcanoes never emit any carbon dioxide gas at all',
        isCorrect: false,
        feedback:
          'Volcanoes DO emit ~0.3–0.5 Gt CO₂/yr (crucial for Earth’s multi-million-year thermostat in Unit 3!)—that flux is simply ~100× too small and isotopically wrong to explain our modern surge.',
      },
      {
        id: 'c',
        label: 'Antarctic ice cores cannot trap air bubbles',
        isCorrect: false,
        feedback:
          'Compacted snow traps real ancient atmospheric bubbles whose 1958–1978 overlap matches direct South Pole and Mauna Loa instruments to ~1 ppm.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Mauna Loa Infrared Gas Analysis, Ice Cores & Isotope Mass Spectrometry',
      whatItEstablishes:
        'Atmospheric CO₂ has risen from ~280 {{term:ppm-ppb|parts per million (ppm)}} in 1800 past 425 ppm today—exceeding 800,000 years of ice-core bounds—and {{term:stable-isotopes|carbon-13 isotope ratios (δ¹³C)}}, {{term:radiometric-dating|radiocarbon (¹⁴C)}}, and oxygen budgets prove fossil-fuel combustion is the dominant source.',
      datingMethod: 'Annual-layer ice-core chronology (Antarctic Law Dome and EPICA cores) + continuous direct monitoring since 1958.',
      whatRemainsUncertain:
        'Future natural land-and-ocean carbon sink efficiency (whether warming soils or oceans absorb less than today’s ~50% fraction later this century) carries significant modeling spread.',
      sources: [
        {
          citation: 'Lüthi, D. et al. (2008), High-resolution carbon dioxide concentration record 650,000–800,000 years before present (EPICA Dome C)',
          institutionOrJournal: 'Nature 453, 379–382',
          url: 'https://doi.org/10.1038/nature06949',
        },
        {
          citation: 'NOAA Global Monitoring Laboratory / Scripps CO₂ Program — Mauna Loa & δ¹³C Records',
          institutionOrJournal: 'NOAA / UC San Diego',
          url: 'https://gml.noaa.gov/ccgg/trends/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Distinguishing Climate Causes',
        bridgeTitle: 'Next: How Scientists Separate Greenhouse Trapping From Solar Changes',
        explanation: 'Apply the exact same distinguishing-evidence logic to vertical atmospheric temperature fingerprints.',
        targetLessonId: 'bh-c-8-3',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-8-3',
    unitId: 'bh-u8',
    courseCode: 'BH8.3',
    title: 'Separating Cause From Noise: Greenhouse vs. Solar Fingerprints',
    subtitle: 'Surface thermometers show Earth has warmed ~1.2 °C since 1880—how do atmospheric physicists prove whether that warmth comes from a brighter Sun or infrared-trapping gases?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 8 · Attribution & Radiative Fingerprints',
    centralQuestion: 'What single vertical atmospheric measurement predicts OPPOSITE outcomes for solar brightening versus greenhouse-gas trapping?',
    interactionSummary: 'Compare vertical temperature profiles (troposphere vs. stratosphere) using weather-balloon radiosondes and satellite solar-irradiance data.',
    observableOutcome: 'Explain why tropospheric warming paired with stratospheric cooling uniquely fingerprints greenhouse-gas radiative trapping.',
    prerequisiteIds: ['bh-c-8-2'],
    prerequisites: ['BH8.2 Ice Cores, Mauna Loa & Falling δ¹³C'],
    learningObjectives: [
      'Contrast predictions of increased solar output (whole atmosphere warms) against added greenhouse gases (lower air warms while upper stratosphere cools).',
      'Read direct satellite total solar irradiance (TSI) measurements since 1978.',
      'Distinguish solidly established radiative attribution from genuinely uncertain regional climate-feedback ranges.',
    ],
    investigateTitle: 'Find the Diagnostic Test Between Sun and Greenhouse Gases',
    investigatePrompt:
      'Both a brighter Sun AND higher greenhouse gases would warm Earth’s surface—so a backyard thermometer alone cannot separate them! Look at the vertical atmospheric fingerprint diagram below, pick a hypothesis, and request the upper-atmosphere test.',
    investigateCallout:
      'Think of a blanket on your bed: adding a thicker blanket makes the space UNDER the blanket warmer while the air ABOVE the blanket gets cooler because less heat escapes upward!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'climate-fingerprints',
      specimenLabel: 'Vertical Atmospheric Attribution · Radiosonde & Satellite Fingerprint',
      dataKind: 'direct-measurement',
      visualCaption: 'Solar brightening warms BOTH the lower troposphere and upper stratosphere; added CO₂ traps infrared heat low, warming the troposphere while cooling the stratosphere.',
      initialObservation:
        'Global mean surface temperature has risen by ~1.2 °C since the late 19th century, alongside shrinking mountain glaciers and warming oceans.',
      hypotheses: [
        {
          id: 'brighter-sun',
          label: 'Hypothesis A: A Brighter Sun Caused Modern Warming',
          summary: 'Extra sunlight pouring into the top of Earth’s atmosphere heated all atmospheric layers from top to bottom.',
        },
        {
          id: 'greenhouse-trapping',
          label: 'Hypothesis B: Added Greenhouse Gases Trapped Outgoing Infrared Heat',
          summary: 'Rising CO₂ and CH₄ block outgoing thermal infrared in the lower atmosphere—warming the troposphere while letting the stratosphere cool.',
        },
      ],
      evidenceRecords: [
        {
          id: 'surface-thermometer',
          label: 'Check global land & ocean surface thermometer records (+1.2 °C since 1880)',
          sourceType: 'direct-measurement',
          summary: 'Confirms strong, sustained warming near Earth’s surface.',
          finding: 'Establishes THAT Earth is warming—but surface temperature alone rises under either a brighter Sun or stronger greenhouse trapping!',
          discriminates: false,
        },
        {
          id: 'stratosphere-cooling-tsi',
          label: 'Weather-Balloon & Satellite Stratospheric Temperature + Satellite Solar Irradiance (TSI)',
          sourceType: 'direct-measurement',
          datingMethod: 'Satellite microwave sounding units (MSU), radiosondes, & space solar radiometers (1978–present)',
          summary: 'Direct spaceborne radiometers show Total Solar Irradiance has been flat-to-slightly declining since 1978 while Earth warmed fastest—AND radiosondes/satellites observe the upper stratosphere COOLING markedly right as the lower troposphere warms (plus faster nighttime and winter warming!).',
          finding: 'Decisive! A brighter Sun would warm the stratosphere and show rising satellite irradiance; observed stratospheric cooling + flat solar output uniquely match greenhouse radiative physics.',
          discriminates: true,
          supportsHypothesisId: 'greenhouse-trapping',
          refutesHypothesisId: 'brighter-sun',
        },
      ],
      decisiveRecordId: 'stratosphere-cooling-tsi',
    },
    explainTitle: 'The Same Scientific Logic Across Every Unit of Big History',
    explainPrompt:
      'Look at the pattern you have now mastered: whether testing dust vs. redshift (Unit 1), local bedrock vs. imported steps (Unit 3), or Sun vs. CO₂ (Unit 8), the decisive move is ALWAYS finding an observation where two hypotheses predict OPPOSITE signs. Stratospheric cooling vs. warming is that clean, opposite-sign test.',
    formulaEquation: 'ΔF_CO₂ ≈ 5.35 · ln(C / C₀) W/m²   (Doubling CO₂ adds ~3.7 W/m² radiative forcing)',
    formulaCaption: 'First estimated by Svante Arrhenius in 1896 and confirmed by modern satellite infrared spectra measuring less outgoing radiation specifically in CO₂’s 15-μm band.',
    workedExample: {
      title: 'Worked Example: Computing Radiative Forcing From 280 ppm to 425 ppm',
      problem: 'Using Myhre’s radiative-forcing formula ΔF = 5.35 · ln(C / C₀), calculate the extra trapped infrared power per square meter from CO₂ alone between 1800 (280 ppm) and today (425 ppm).',
      steps: [
        {
          expression: 'ln(425 / 280) = ln(1.518) ≈ 0.417',
          explanation: 'CO₂’s logarithmic absorption bands saturate gradually, yet still trap substantial extra energy.',
        },
        {
          expression: 'ΔF ≈ 5.35 × 0.417 ≈ +2.23 W/m² across every square meter of Earth’s surface',
          explanation: 'Multiplied across Earth’s 5.1 × 10¹⁴ m² surface, that continuous energy imbalance explains >90% going into warming Earth’s oceans!',
        },
      ],
      takeaway: 'Laboratory infrared quantum mechanics, space satellites, and ocean heat buoys agree independently.',
    },
    professorNoteTitle: 'What Is Settled vs. What Remains Uncertain in Climate Science',
    professorNoteFormula: 'Equilibrium Climate Sensitivity (ECS): Likely 2.5–4.0 °C per CO₂ doubling (UN IPCC AR6)',
    professorNoteBody:
      'Rigorous attribution distinguishes solid physics from genuine uncertainty. Direct satellite spectra (Harries et al., 2001) observe reduced outgoing Earth radiance specifically at CO₂ and CH₄ absorption wavelengths, and Santer et al. (2023) detected the tropospheric-warming / stratospheric-cooling fingerprint at >5σ statistical significance. Meanwhile, cloud-feedback behavior (how low subtropical marine stratocumulus clouds respond to warming) and ice-sheet collapse rates remain genuine, actively researched uncertainties—alongside the biggest uncertainty of all: future human energy choices.',
    professorNoteValidity:
      'Nuance check: Stratospheric ozone depletion (from chlorofluorocarbons, CFCs, curbed by the 1987 Montreal Protocol) ALSO cooled the lower stratosphere between 1979–2000; upper-stratospheric cooling continues even as ozone recovers, isolating CO₂’s direct radiative cooling.',
    quizTitle: 'Check Your Attribution Logic',
    quizPrompt: 'Satellites observe that Earth’s lower atmosphere (troposphere) is warming while its upper atmosphere (stratosphere) is cooling, and nighttime lows are warming slightly faster than daytime highs.',
    quizQuestion: 'Why does that vertical pattern rule out an increase in sunlight as the primary driver?',
    quizOptions: [
      {
        id: 'a',
        label: 'Extra incoming sunlight would warm BOTH upper and lower layers (and mainly daytime highs), whereas greenhouse gases trap outgoing thermal heat low—warming the bottom while cooling the top',
        isCorrect: true,
        feedback:
          'Bullseye! Vertical opposite-sign fingerprints separate greenhouse trapping from solar output cleanly—backed independently by flat satellite Total Solar Irradiance (TSI) records.',
      },
      {
        id: 'b',
        label: 'Because sunlight never passes through the stratosphere on its way to Earth’s surface',
        isCorrect: false,
        feedback:
          'Sunlight passes straight through the stratosphere first (where ozone absorbs solar UV)—so brighter sunlight directly heats the stratosphere too!',
      },
      {
        id: 'c',
        label: 'Because greenhouse gases freeze the oceans solid',
        isCorrect: false,
        feedback:
          'Over 90% of Earth’s excess trapped heat energy is currently absorbed by the oceans, driving measured ocean warming and thermal sea-level rise.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Satellite Infrared Spectroscopy, Solar Radiometry & Weather Balloons (Radiosondes)',
      whatItEstablishes:
        'Tropospheric warming paired with stratospheric cooling, direct 15-micrometer outgoing-infrared reductions, and flat post-1978 solar irradiance firmly attribute modern warming to human-emitted greenhouse gases.',
      datingMethod: 'Continuous global instrumental records (1880–present) and satellite radiometry (1978–present).',
      whatRemainsUncertain:
        'Exact cloud-feedback sensitivity (Equilibrium Climate Sensitivity, 2.5–4.0 °C likely warming per CO₂ doubling), regional precipitation extremes, and long-term West Antarctic ice-sheet instability thresholds.',
      sources: [
        {
          citation: 'IPCC Sixth Assessment Report (AR6, 2021), Working Group I: Human Influence on the Climate System',
          institutionOrJournal: 'Intergovernmental Panel on Climate Change',
          url: 'https://www.ipcc.ch/report/ar6/wg1/',
        },
        {
          citation: 'Santer, B. D. et al. (2023), Exceptional stratospheric contribution to human fingerprints on atmospheric temperature',
          institutionOrJournal: 'PNAS 120(20), e2300758120',
          url: 'https://doi.org/10.1073/pnas.2300758120',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Infrared Radiation & Energy Balance',
        bridgeTitle: 'Connect Planetary Energy Balance to Thermal Physics',
        explanation: 'Explore heat transfer, radiation, and energy conservation in Physics.',
        targetLessonId: 'phys-c-4-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-8-4',
    unitId: 'bh-u8',
    courseCode: 'BH8.4',
    badgeLabel: 'Transfer Case',
    title: 'How Synthetic Nitrogen Feeds Billions & Alters Coasts',
    subtitle: 'Air is 78% nitrogen, yet plants cannot breathe N₂ directly—discover the 1913 chemical breakthrough inside half the protein atoms in your body and its unexpected Earth-system footprint.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 8 · Unit Transfer Case (Earth Systems & Trade-offs)',
    centralQuestion: 'How do isotope records and coastal ocean sensors reveal BOTH the lifesaving bounty and ecological spillover of the Haber–Bosch nitrogen revolution?',
    interactionSummary: 'Analyze nitrogen-cycle budgets and coastal hypoxia dead-zone measurements to weigh modern human Earth-system trade-offs cleanly.',
    observableOutcome: 'Apply Earth-system mass-balance and trade-off reasoning beyond CO₂ to humanity’s transformation of the global nitrogen cycle.',
    prerequisiteIds: ['bh-c-8-3'],
    prerequisites: ['BH8.3 Greenhouse vs. Solar Fingerprints'],
    learningObjectives: [
      'Explain why N₂’s triple bond limited pre-industrial agriculture until Haber–Bosch ammonia synthesis (1913).',
      'Estimate how synthetic nitrogen supports nearly half of Earth’s ~8 billion people.',
      'Connect excess fertilizer runoff to algal blooms and coastal low-oxygen dead zones—showing why Big History teaches trade-offs, not slogans.',
    ],
    investigateTitle: 'Transfer Puzzle: Why Does a River Mouth Lose Oxygen Each Summer?',
    investigatePrompt:
      'Every summer, a vast low-oxygen "dead zone" opens in the Gulf of Mexico where the Mississippi River meets the sea—and similar zones appear off Europe and East Asia. Apply your Earth-system evidence skills to trace what is driving it!',
    investigateCallout:
      'Human Haber–Bosch factories now convert MORE atmospheric N₂ into reactive nitrogen every year than all natural land ecosystems and lightning on Earth combined!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'keeling-ice-core',
      specimenLabel: 'Global Reactive Nitrogen Budget & Nitrogen Isotope (δ¹⁵N) Records',
      dataKind: 'direct-measurement',
      visualCaption: 'Industrial Haber–Bosch synthesis (~120 million metric tons, or teragrams, of nitrogen per year) doubled Earth’s terrestrial reactive nitrogen flow—feeding billions while leaking nitrate into rivers and coastal waters.',
      initialObservation:
        'Global crop yields tripled after 1950 while human population rose from 2.5 to >8 billion—accompanied by seasonal low-oxygen blooms at major agricultural river deltas.',
      hypotheses: [
        {
          id: 'natural-ocean-upwelling',
          label: 'Hypothesis A: Unrelated Deep-Ocean Salt Change',
          summary: 'Summer coastal low-oxygen zones occur purely from deep ocean salt shifts with no connection to inland farms.',
        },
        {
          id: 'haber-bosch-runoff',
          label: 'Hypothesis B: Excess Synthetic Nitrogen Runoff Fueling Algal Decay',
          summary: 'Unused farm nitrate washes down rivers, triggers explosive surface algae blooms, and when algae sink and rot, bacteria consume bottom-water oxygen.',
        },
      ],
      evidenceRecords: [
        {
          id: 'summer-water-temp',
          label: 'Measure warm summer surface water temperatures at the river delta',
          sourceType: 'direct-measurement',
          summary: 'Warm water holds slightly less dissolved O₂ and stratifies river plumes.',
          finding: 'Contributes seasonally, but warm water alone existed for millennia before the giant post-1960 dead zones appeared!',
          discriminates: false,
        },
        {
          id: 'river-nitrate-d15n',
          label: 'U.S. Geological Survey (USGS) River Nitrate Gauges + Sediment Core Diatom & δ¹⁵N Records (1900–Present)',
          sourceType: 'direct-measurement',
          datingMethod: 'Continuous river nutrient gauges + lead-210 (²¹⁰Pb)-dated coastal sediment cores (Rabalais et al.)',
          summary: 'Mississippi River nitrate flux tripled between 1955 and 1985 right alongside Midwest Haber–Bosch fertilizer application; coastal dead-zone area tracks spring river nitrate load year by year, and lead-210 (²¹⁰Pb)-dated seafloor mud cores prove severe recurring hypoxia emerged only after mid-20th-century synthetic fertilization!',
          finding: 'Decisive! Synthetic nitrogen simultaneously enabled modern food abundance for ~4 billion people AND doubled reactive nitrogen flows across Earth’s rivers and coasts.',
          discriminates: true,
          supportsHypothesisId: 'haber-bosch-runoff',
          refutesHypothesisId: 'natural-ocean-upwelling',
        },
      ],
      decisiveRecordId: 'river-nitrate-d15n',
    },
    explainTitle: 'Humanity as a Geological & Biogeochemical Force',
    explainPrompt:
      'In 1909–1913, Fritz Haber and Carl Bosch used high pressure (~200 atm), high heat (~450 °C), and iron catalysts to crack atmospheric N₂ into liquid ammonia (NH₃). Vaclav Smil calculated that without Haber–Bosch nitrogen, roughly half of today’s global population could not be fed on existing cropland! Yet because ~40–50% of applied fertilizer leaks into waterways and air (as N₂O), managing nitrogen precision is one of the defining engineering challenges of the 21st century.',
    formulaEquation: 'N₂(g) + 3 H₂(g)  ⇌  2 NH₃(g)   (Iron Catalyst, ~450 °C, ~200 atm · ~120 million metric tons N / yr)',
    formulaCaption: 'One industrial chemical reaction now rivals all natural terrestrial nitrogen-fixing bacteria on planet Earth.',
    workedExample: {
      title: 'Worked Example: Tracing Nitrogen Atoms Inside Your Own Body',
      problem: 'Every protein and DNA base contains nitrogen. If roughly 50% of nitrogen entering global food crops today comes from Haber–Bosch factories, what does that imply about an average person alive today?',
      steps: [
        {
          expression: 'Natural biological fixation (~100 million tons N/yr on land) + Haber–Bosch (~120 million tons N/yr)',
          explanation: 'Industrial chemistry now supplies roughly half of the bioavailable nitrogen entering human food webs.',
        },
        {
          expression: 'Result: Roughly 40–50% of the nitrogen atoms in your muscles and DNA passed through a 20th-century steel reactor!',
          explanation: 'Even your own biology is now physically woven into modern industrial history—and precision agriculture/wetland buffers can keep that nitrogen on crops instead of coastal waters.',
        },
      ],
      takeaway: 'Modern Earth-system choices are rarely "good vs. bad"—they are high-stakes engineering trade-offs we can measure and improve.',
    },
    professorNoteTitle: 'The Anthropocene Concept & Stratigraphic Markers',
    professorNoteFormula: 'Anthropocene Proxies: Nitrogen Isotopes (δ¹⁵N) + ¹⁴C/²³⁹Pu Fallout + Fly Ash + Plastics + Concrete',
    professorNoteBody:
      'Because humans now move more sediment than all rivers, double reactive nitrogen, and reshape atmospheric CO₂, geologists actively debated formalizing a new "Anthropocene" epoch starting around ~1950 CE ("The Great Acceleration"). In 2024, the International Union of Geological Sciences (IUGS) voted NOT to adopt it as a formal geological epoch on the official chronostratigraphic chart—arguing human planetary transformation is a diachronous *event* stretching from early agriculture and 1492 through industrialization rather than one sharp 1952 golden-spike horizon. Both camps agree completely on the scale of modern human planetary impact!',
    professorNoteValidity:
      'Engineering solution note: Split fertilizer timing, cover crops, legume rotations, and restored river wetlands can cut agricultural nitrate runoff by 30–50% without sacrificing crop yields.',
    quizTitle: 'Transfer Check: Navigating Real Earth-System Trade-offs',
    quizPrompt: 'A student hears that Haber–Bosch nitrogen fertilizer causes coastal dead zones and proposes banning all synthetic nitrogen worldwide tomorrow.',
    quizQuestion: 'What critical evidence-based trade-off must be weighed before making that choice?',
    quizOptions: [
      {
        id: 'a',
        label: 'Synthetic nitrogen currently supports food production for roughly half of humanity—so solving coastal runoff requires precision application, cover crops, wetland buffers, and nitrogen recycling rather than an abrupt unreplaced ban',
        isCorrect: true,
        feedback:
          'Thoughtful systems thinking! Big History trains you to hold BOTH realities at once—the immense human benefit of synthetic nitrogen AND the measurable ecological spillovers that better engineering can curb.',
      },
      {
        id: 'b',
        label: 'Plants can easily breathe N₂ gas directly through their leaves without bacteria or fertilizers',
        isCorrect: false,
        feedback:
          'The N≡N triple bond is one of the strongest covalent bonds in chemistry; plants rely entirely on nitrogen-fixing microbes, lightning, or synthetic fertilizers.',
      },
      {
        id: 'c',
        label: 'Nitrogen runoff has zero measurable effect on rivers or coastal waters',
        isCorrect: false,
        feedback:
          'U.S. Geological Survey (USGS) gauges and lead-210 (²¹⁰Pb)-dated coastal sediment cores directly tie surging spring river nitrate to seasonal coastal hypoxia.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'U.S. Geological Survey River Gauges, Lead-210 Sediment Cores & UN Food/Agriculture Balances',
      whatItEstablishes:
        'Haber–Bosch ammonia synthesis (~120 million metric tons of nitrogen per year) now feeds roughly half of humanity while doubling terrestrial reactive nitrogen flows and driving seasonal coastal low-oxygen dead zones where runoff concentrates.',
      datingMethod: '{{term:radiometric-dating|Lead-210 (²¹⁰Pb)-dated}} marine/lake sediment cores (1900–present) & continuous U.S. Geological Survey and NOAA water-quality monitoring.',
      whatRemainsUncertain:
        'Whether "Anthropocene" should remain an informal planetary event or ever receive formal stratigraphic status (voted down as a formal epoch by the International Union of Geological Sciences in 2024).',
      sources: [
        {
          citation: 'Erisman, J. W. et al. (2008), How a century of ammonia synthesis changed the world',
          institutionOrJournal: 'Nature Geoscience 1, 636–639',
          url: 'https://doi.org/10.1038/ngeo325',
        },
        {
          citation: 'Galloway, J. N. et al. (2008), Transformation of the Nitrogen Cycle: Recent Trends, Questions, and Potential Solutions',
          institutionOrJournal: 'Science 320(5878), 889–892',
          url: 'https://doi.org/10.1126/science.1136674',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Chemical Equilibrium & Haber–Bosch',
        bridgeTitle: 'Explore Haber–Bosch Equilibrium & Catalysts in Chemistry',
        explanation: 'See how Le Chatelier’s principle and iron catalysts make ammonia synthesis work in Chemistry.',
        targetLessonId: 'chem-c-6-4',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Course Capstone Synthesis',
        bridgeTitle: 'Final Step: Build Your Own 3-Timescale Everyday Object History',
        explanation: 'Put all 8 units together in Course Capstone BH8.5.',
        targetLessonId: 'bh-c-8-5',
      },
    ],
  }),

  CAPSTONE_LESSON_BH85,
];
