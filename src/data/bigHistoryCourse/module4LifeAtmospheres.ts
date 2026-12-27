import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';

export const BH_MODULE_4_LESSONS: Lesson[] = [
  buildBigHistoryLesson({
    id: 'bh-c-4-1',
    unitId: 'bh-u4',
    courseCode: 'BH4.1',
    title: 'Rusting the Oceans: Banded Iron & the Great Oxidation',
    subtitle: 'Nobody was alive with a breathalyzer 2.5 billion years ago—so how can striped red-and-black rock prove Earth’s air once lacked oxygen?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 4 · Great Oxidation Event',
    centralQuestion: 'How can rocks preserve direct chemical proof of an ancient oxygen-free atmosphere that later turned breathable?',
    interactionSummary: 'Inspect a polished Banded Iron Formation specimen, test two explanations for Earth’s air history, and request sulfur-isotope & detrital pyrite data.',
    observableOutcome: 'Explain how Banded Iron Formations (BIFs), detrital pyrite, and sulfur-isotope signatures (Δ³³S) pinpoint the ~2.4 Gyr-ago Great Oxidation Event.',
    prerequisiteIds: ['bh-c-3-5'],
    prerequisites: ['BH3.5 Granite Countertop vs. Sidewalk Curbstone'],
    learningObjectives: [
      'Read Banded Iron Formations (BIFs) as ocean-scale rust precipitated when photosynthetic cyanobacteria released O₂.',
      'Explain why rounded river pebbles of iron pyrite (fool’s gold) and UV-driven sulfur isotopes (Δ³³S) require <0.001% modern O₂.',
      'Connect the rise of free oxygen to both the ozone UV shield and complex aerobic life.',
    ],
    investigateTitle: 'Inspect a 2.5-Billion-Year-Old Striped Rock Slab',
    investigatePrompt:
      'Examine this polished Banded Iron Formation (BIF) slab—the very type of 2.5-billion-year-old rock that supplies most of the iron ore mined for modern steel! Choose a hypothesis about ancient Earth’s air, then request the decisive geochemical test.',
    investigateCallout:
      'Dissolved iron (Fe²⁺) travels freely through oxygen-FREE ocean water—but the instant free O₂ appears, it turns into insoluble rust (Fe₂O₃) and sinks to the seafloor!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'bif-photo',
      specimenLabel: 'Banded Iron Formation (BIF · ~2.5 Gyr ago) · Paleoatmosphere Lab',
      dataKind: 'direct-measurement',
      visualCaption: 'Alternating crimson jasper/hematite (Fe₂O₃) and dark silver-gray magnetite (Fe₃O₄) bands record ancient dissolved ocean iron rusting out.',
      initialObservation:
        'Billions of tons of layered Banded Iron Formations formed between 2.7 and 1.8 billion years ago—and virtually vanished from the rock record afterward.',
      hypotheses: [
        {
          id: 'always-oxygen',
          label: 'Hypothesis A: Earth Always Had Today’s 21% Oxygen Air',
          summary: 'Earth’s atmosphere started out breathable from day one, and BIFs are just ordinary rusted beach sand.',
        },
        {
          id: 'anoxic-to-oxic',
          label: 'Hypothesis B: Early Air Lacked O₂ Until Microbes Oxygenated Earth (~2.4 Gyr ago)',
          summary: 'Early oceans held huge dissolved iron until photosynthetic cyanobacteria released O₂, rusting the seas and transforming the sky.',
        },
      ],
      evidenceRecords: [
        {
          id: 'red-color-check',
          label: 'Observe red iron-oxide color in the rock',
          sourceType: 'direct-measurement',
          summary: 'The red stripes are indeed oxidized hematite (Fe₂O₃).',
          finding: 'Incomplete alone! Red hematite also forms in modern deserts—so you need a chemical marker that ONLY survives when free oxygen is absent.',
          discriminates: false,
        },
        {
          id: 'mif-sulfur-pyrite',
          label: 'Disappearance of Detrital Pyrite & Mass-Independent Sulfur Isotopes (Δ³³S) at 2.4 Gyr ago',
          sourceType: 'direct-measurement',
          datingMethod: 'Uranium–lead (U–Pb) dating of interbedded volcanic ash + Farquhar (2000) Δ³³S sulfur-isotope mass spectrometry',
          summary: 'In rocks OLDER than 2.4 Gyr, riverbeds preserve unrusted fool’s-gold (pyrite) pebbles and strong Δ³³S anomalies produced ONLY when solar UV reaches the ground without an O₂/O₃ ozone layer. After 2.33 Gyr ago, BOTH vanish globally and never return!',
          finding: 'Decisive! You cannot preserve Δ³³S UV-sulfur anomalies or river-rolled pyrite under modern oxygen—Earth’s air crossed from <0.001% present O₂ into an oxygenated world around 2.4–2.33 Gyr ago.',
          discriminates: true,
          supportsHypothesisId: 'anoxic-to-oxic',
          refutesHypothesisId: 'always-oxygen',
        },
      ],
      decisiveRecordId: 'mif-sulfur-pyrite',
    },
    explainTitle: 'Microbes Rebuilt Earth’s Sky Before Animals Ever Existed',
    explainPrompt:
      'Oxygenic photosynthesis (splitting H₂O with sunlight to release O₂) was invented by tiny cyanobacteria more than 2.5 billion years ago. For hundreds of millions of years, dissolved ocean iron and volcanic gases soaked up that oxygen—laying down the world’s giant iron mines—until oxygen finally accumulated in the sky around 2.4 Gyr ago.',
    formulaEquation: '6 CO₂ + 6 H₂O + sunlight  →  C₆H₁₂O₆ + 6 O₂   |   4 Fe²⁺ + O₂ + 4 H₂O  →  2 Fe₂O₃↓ + 8 H⁺',
    formulaCaption: 'First life rusted Earth’s oceans; only once those iron sinks filled could free O₂ build an atmosphere and protective ozone (O₃) shield.',
    workedExample: {
      title: 'Worked Example: Why Δ³³S Acts as an Ancient Ozone Switch',
      problem: 'Why did mass-independent sulfur fractionation (Δ³³S ≠ 0) stop abruptly once atmospheric O₂ crossed ~10⁻⁵ of present atmospheric level (PAL)?',
      steps: [
        {
          expression: 'Below 10⁻⁵ PAL O₂: No stratospheric O₃ shield → harsh UV (<220 nm) splits volcanic SO₂',
          explanation: 'UV photolysis scrambles ³²S, ³³S, and ³⁴S isotopes differently from ordinary mass-dependent chemistry, imprinting Δ³³S in seafloor minerals.',
        },
        {
          expression: 'Above 10⁻⁵ PAL O₂: Ozone layer forms → blocks <220 nm UV → Δ³³S drops permanently to 0',
          explanation: 'A single isotopic threshold locks down the timing of atmospheric oxygenation across South Africa, Australia, and Canada simultaneously!',
        },
      ],
      takeaway: 'Isotopes turn ancient rocks into chemical time capsules of air nobody ever breathed.',
    },
    professorNoteTitle: 'The Lomagundi Excursion, "Whiffs" & Multi-Step Oxygenation',
    professorNoteFormula: 'Archean O₂ < 10⁻⁵ PAL  →  Great Oxidation (~2.4–2.1 Gyr ago): ~1–10% PAL  →  ~0.6 Gyr ago: Modern ~21%',
    professorNoteBody:
      'Atmospheric oxygenation was not a single instantaneous jump to today’s 21% O₂. Trace molybdenum and rhenium enrichments in 2.5 Gyr-old Mount McRae Shales point to transient "whiffs" of O₂ before the permanent disappearance of UV-driven sulfur anomalies (mass-independent fractionation, MIF-S) at ~2.33 Gyr ago (Luo et al., 2016), followed by a billion-year mid-Proterozoic plateau (~0.1–10% of present atmospheric level, PAL) before a second Neoproterozoic rise enabled large, metabolically hungry animals.',
    professorNoteValidity:
      'Iron-mining connection: Roughly 80–90% of the steel in modern skyscrapers, bridges, and railways is smelted from Paleoproterozoic Banded Iron Formations precipitated by ancient microbes!',
    quizTitle: 'Check Your Paleoatmosphere Evidence',
    quizPrompt: 'A geologist discovers 2.8-billion-year-old river conglomerate containing shiny, unrusted pebbles of iron pyrite (FeS₂) and strong Δ³³S sulfur anomalies.',
    quizQuestion: 'What does that rock layer tell you about Earth’s atmosphere 2.8 billion years ago?',
    quizOptions: [
      {
        id: 'a',
        label: 'Free atmospheric oxygen was virtually absent (<10⁻⁵ of today’s level), allowing pyrite to survive river transport and UV light to split sulfur gases',
        isCorrect: true,
        feedback:
          'Bullseye! Under modern oxygen-rich air, river-tumbled pyrite rapidly rusts away and the ozone layer stops Δ³³S photolysis—so both clues independently confirm an anoxic Archean sky.',
      },
      {
        id: 'b',
        label: 'Earth’s atmosphere contained twice as much oxygen as today',
        isCorrect: false,
        feedback:
          'High oxygen rapidly oxidizes exposed pyrite into rust and builds a thick ozone shield that eliminates Δ³³S anomalies.',
      },
      {
        id: 'c',
        label: 'Rocks cannot preserve any chemical clue about ancient gases',
        isCorrect: false,
        feedback:
          'Mineral redox states (pyrite vs. hematite) and sulfur isotope anomalies provide quantitative upper and lower bounds on ancient atmospheric O₂.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Sulfur-Isotope Mass Spectrometry & Rock Layers',
      whatItEstablishes:
        'Earth’s atmosphere lacked significant free O₂ prior to ~2.45 billion years ago and crossed 0.001% of today’s oxygen level permanently by ~2.33 billion years ago.',
      datingMethod:
        '{{term:radiometric-dating|Uranium–lead (U–Pb) zircon dating}} of volcanic ash beds interlayered with South African and Australian {{term:great-oxidation|Banded Iron Formations}} and shales.',
      whatRemainsUncertain:
        'Exact timing of the first origin of oxygenic photosynthesis (estimates span ~3.0–2.5 billion years ago) and exact mid-Proterozoic O₂ levels remain actively researched.',
      sources: [
        {
          citation: 'Farquhar, J., Bao, H. & Thiemens, M. (2000), Atmospheric Influence of Earth’s Earliest Sulfur Cycle',
          institutionOrJournal: 'Science 289(5480), 756–758',
          url: 'https://doi.org/10.1126/science.289.5480.756',
        },
        {
          citation: 'Lyons, T. W., Reinhard, C. T. & Planavsky, N. J. (2014), The rise of oxygen in Earth’s early ocean and atmosphere',
          institutionOrJournal: 'Nature 506, 307–315',
          url: 'https://doi.org/10.1038/nature13068',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Oxidation–Reduction (Redox) Chemistry',
        bridgeTitle: 'Iron Rusting Is Electron Transfer',
        explanation: 'Connect Banded Iron Formations to redox reactions and oxidation states in Chemistry.',
        targetLessonId: 'chem-c-6-7',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-4-2',
    unitId: 'bh-u4',
    courseCode: 'BH4.2',
    title: 'Shared Ancestry & How Tiny Cells Built Complex Bodies',
    subtitle: 'For more than three billion years, every organism on Earth was microscopic—how did life scale up to forests and animals?',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 4 · Deep Biosphere & Endosymbiosis',
    centralQuestion: 'Why did Earth remain exclusively microbial for ~80% of its history before complex animals burst onto the scene?',
    interactionSummary: 'Explore the Planetary → Complex Life timeline bands, placing the Cambrian Radiation before checking fossil and genetic anchors.',
    observableOutcome: 'Link endosymbiosis (mitochondria/chloroplasts) and rising oxygen to the long delay before macroscopic animal life.',
    prerequisiteIds: ['bh-c-4-1'],
    prerequisites: ['BH4.1 Banded Iron & the Great Oxidation'],
    learningObjectives: [
      'Use the zoom timeline to see how long microbial life preceded macroscopic animals.',
      'Explain the endosymbiotic evidence (double membranes + circular bacterial DNA) inside our own mitochondria.',
      'Connect universal genetic code and ribosomal RNA trees to shared common ancestry (LUCA).',
    ],
    investigateTitle: 'Place the Cambrian Explosion on Earth’s 4.6-Billion-Year Clock',
    investigatePrompt:
      'Switch to the 4.6 Gyr Planetary scale below and place where complex shelled animals (the Cambrian Radiation) first appear! Notice how late complex animals arrive compared to Earth’s first oceans and the Great Oxidation.',
    investigateCallout:
      'For over 3 BILLION years after life began, Earth’s oceans teemed with single-celled microbes—no fish, no trees, no insects, and no dinosaurs.',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'planetary',
      challengeEventId: 'cambrian-radiation',
      highlightEventIds: ['jack-hills-zircons', 'great-oxidation', 'cambrian-radiation'],
    },
    explainTitle: 'Cooperation Inside Cells Unlocked Multi-Cellular Energy',
    explainPrompt:
      'Roughly 1.8–2.0 billion years ago, an archaeal host cell engulfed an oxygen-breathing bacterium—and instead of digesting it, kept it as an internal power plant (mitochondria). Later, another lineage engulfed a photosynthetic cyanobacterium (chloroplasts). Every plant, fungus, and animal cell today still carries tiny circular bacterial genomes inside those organelles!',
    formulaEquation: 'Aerobic Respiration (~30–32 ATP / glucose)  vs.  Fermentation (2 ATP / glucose)  ≈  15× Energy Leap',
    formulaCaption: 'Mitochondria plus rising free oxygen multiplied cellular energy budgets ~15-fold—funding large genomes, nerves, and muscles.',
    workedExample: {
      title: 'Worked Example: Measuring the Microbial Majority of Earth History',
      problem: 'Stromatolite fossils and carbon isotopes show microbial life by at least ~3.5 Gyr ago, while Cambrian animals appear at ~0.54 Gyr ago. What percentage of life’s history on Earth had ZERO visible animals?',
      steps: [
        {
          expression: 'Duration of purely microbial/microscopic biosphere ≈ 3.5 − 0.54 = 2.96 Gyr',
          explanation: 'Nearly three billion years passed between early microbial mats and the Cambrian radiation.',
        },
        {
          expression: 'Share of life’s history = 2.96 / 3.50 ≈ 85% (and Ediacaran fronds only add ~0.04 Gyr)',
          explanation: 'Complex multicellular animals occupy only the final ~15% of Earth’s living story.',
        },
      ],
      takeaway: 'Every human cell is a living fossil of ancient microbial partnership.',
    },
    professorNoteTitle: 'Universal Genetic Code, LUCA & Asgard Archaea',
    professorNoteFormula: '16S/18S rRNA Phylogeny  +  Asgard Archaeon + α-Proteobacterium → Eukaryogenesis',
    professorNoteBody:
      'Why do biologists conclude all Earth life shares a Last Universal Common Ancestor (LUCA)? Because bacteria, archaea, oak trees, and humans use the same 4-letter nucleic acid alphabet, the same triplet codon dictionary (with minor lineage tweaks), left-handed (L) amino acids, and homologous ATP-synthase rotors. Recent cultivation of deep-sea Asgard archaea (Prometheoarchaeum) directly revealed the actin-like tendrils that likely bridged ancient archaeal–bacterial symbiosis.',
    professorNoteValidity:
      'Dating caveat: Molecular-clock estimates for the earliest animal divergences often predate the first mineralized Cambrian fossils (~539 Myr ago) by 50–150 Myr because soft-bodied microscopic ancestors rarely fossilize.',
    quizTitle: 'Verify Endosymbiosis Evidence',
    quizPrompt: 'Biologist Lynn Margulis famously argued that mitochondria inside animal cells descended from free-living bacteria.',
    quizQuestion: 'Which observation inside your own cells provides the strongest direct evidence for that ancient merger?',
    quizOptions: [
      {
        id: 'a',
        label: 'Mitochondria carry their own circular bacterial-style DNA, bacterial-type ribosomes, and double membranes, and divide independently inside our cells',
        isCorrect: true,
        feedback:
          'Exactly right! Mitochondrial DNA sequences cluster directly inside the α-proteobacteria branch of the tree of life—confirming an ancient endosymbiotic merger.',
      },
      {
        id: 'b',
        label: 'Mitochondria are made of iron granite crystals instead of carbon molecules',
        isCorrect: false,
        feedback:
          'Mitochondria are lipid-and-protein organic organelles, not mineral crystals; their bacterial genome and ribosomes prove their evolutionary history.',
      },
      {
        id: 'c',
        label: 'Only humans have mitochondria while plants and fungi do not',
        isCorrect: false,
        feedback:
          'Almost all eukaryotes—plants, fungi, protists, and animals alike—inherited mitochondria from the same ancient common ancestor!',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Comparative Genomics, Microscopy & Fossil Layers',
      whatItEstablishes:
        'All known cellular life shares a common biochemical ancestry, and eukaryotic mitochondria/chloroplasts originated via bacterial endosymbiosis.',
      datingMethod:
        '{{term:radiometric-dating|Uranium–lead (U–Pb) volcanic ash brackets}} on fossil strata plus genetic molecular clocks.',
      whatRemainsUncertain:
        'Whether the very first origin of self-replicating life (~4.1–3.8 billion years ago) occurred at alkaline deep-sea hydrothermal vents or wet–dry surface hot-spring ponds remains actively investigated.',
      competingInterpretations: [
        {
          claim: 'Warm surface hydrothermal fields (wet–dry cycling pools) driving RNA polymerization',
          supportLevel: 'Active debate',
          evidenceSummary: 'Laboratory wet–dry cycles readily link nucleotides into RNA chains without water-driven hydrolysis.',
        },
        {
          claim: 'Alkaline deep-sea hydrothermal vents (e.g., Lost City) driving proton-gradient metabolism',
          supportLevel: 'Active debate',
          evidenceSummary: 'Natural mineral proton gradients mirror universal cellular chemiosmotic energy conservation.',
        },
      ],
      sources: [
        {
          citation: 'Sagan [Margulis], L. (1967), On the origin of mitosing cells',
          institutionOrJournal: 'Journal of Theoretical Biology 14(3), 225–274',
          url: 'https://doi.org/10.1016/0022-5193(67)90079-3',
        },
        {
          citation: 'Imachi, H. et al. (2020), Isolation of an archaeon at the prokaryote–eukaryote interface',
          institutionOrJournal: 'Nature 577, 519–525',
          url: 'https://doi.org/10.1038/s41586-019-1916-6',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'DNA Codons & Shared Genetic Code',
        bridgeTitle: 'Decode the Universal Genetic Alphabet',
        explanation: 'Explore how all organisms translate the same DNA triplet code into proteins in Biology.',
        targetLessonId: 'bio-code-of-life',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-4-3',
    unitId: 'bh-u4',
    courseCode: 'BH4.3',
    title: 'A 2-Centimeter Clay Layer That Ended an Era',
    subtitle: 'Contingency in Big History: how a thin dark stripe of Italian clay revealed the 66-million-year-old asteroid that cleared the stage for mammals.',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 4 · K–Pg Extinction & Contingency',
    centralQuestion: 'How did geologists trace the abrupt extinction of non-avian dinosaurs to a single 10-kilometer asteroid impact?',
    interactionSummary: 'Inspect the Gubbio K–Pg boundary clay and iridium spike, test gradual climate drift vs. catastrophic impact, and examine shocked quartz and Chicxulub crater data.',
    observableOutcome: 'Evaluate converging geological clues (iridium, shocked quartz, microtektites, Chicxulub crater) and weigh Deccan volcanism proportionally.',
    prerequisiteIds: ['bh-c-4-2'],
    prerequisites: ['BH4.2 Shared Ancestry & Complex Cells'],
    learningObjectives: [
      'Explain why iridium (rare in Earth’s crust, enriched in asteroids) spikes 30×–100× globally at 66.02 Myr ago.',
      'Connect shocked quartz, impact spherules, and the buried Chicxulub crater to an exact instantaneous boundary.',
      'Understand historical contingency: without that single impact, mammalian and human evolution would likely have taken a very different course.',
    ],
    investigateTitle: 'Investigate the Dark Stripe Between Two Worlds',
    investigatePrompt:
      'In Gubbio, Italy, pale Cretaceous limestone packed with diverse marine plankton ends abruptly at a 2-centimeter dark clay seam. Right above it, almost all those species vanish! Pick a hypothesis and request the geochemical tests.',
    investigateCallout:
      'Iridium is a siderophile element (just like gold in Unit 2!)—most of Earth’s iridium sank into the core, whereas primitive asteroids remain rich in it.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'kt-iridium',
      specimenLabel: 'Gubbio Cretaceous–Paleogene (K–Pg · 66.02 Myr ago) · Iridium & Shock Profile',
      dataKind: 'direct-measurement',
      visualCaption: 'Global boundary clay shows a 30×–100× iridium spike directly between diverse Cretaceous plankton below and impoverished Paleogene survivors above.',
      initialObservation:
        'Non-avian dinosaurs, ammonites, and ~75% of Earth’s species disappear from the fossil record right at the 66 Myr-ago Cretaceous–Paleogene (K–Pg) boundary.',
      hypotheses: [
        {
          id: 'slow-cooling-only',
          label: 'Hypothesis A: Slow Multi-Million-Year Climate Cooling Only',
          summary: 'Sea levels and temperatures drifted gradually over millions of years without any sudden global catastrophe.',
        },
        {
          id: 'asteroid-impact',
          label: 'Hypothesis B: Giant Asteroid Impact Triggered Sudden Impact Winter',
          summary: 'A ~10 km asteroid slammed into Earth, blanketing the sky in dust and sulfur aerosols and collapsing food webs within years.',
        },
      ],
      evidenceRecords: [
        {
          id: 'bone-gap',
          label: 'Count dinosaur skeletons in one Montana hillside',
          sourceType: 'direct-measurement',
          summary: 'T. rex and Triceratops fossils vanish below a thin clay seam.',
          finding: 'Confirms local disappearance, but fossil gaps alone cannot prove whether extinction took 5 years or 500,000 years (Signor–Lipps effect).',
          discriminates: false,
        },
        {
          id: 'iridium-shocked-chicxulub',
          label: 'Global Iridium Spike + Shocked Quartz + 180 km Chicxulub Crater (Yucatán)',
          sourceType: 'direct-measurement',
          datingMethod: 'Argon–argon (⁴⁰Ar/³⁹Ar) on impact glass + uranium–lead (U–Pb) volcanic ash zircons (66.021 ± 0.011 Myr ago)',
          summary: 'Over 100 sites worldwide show a 30–100× iridium spike plus planar shocked quartz (requiring >10 gigapascals, or ~100,000× air pressure, of hypervelocity shock), thickening toward the buried 180 km Chicxulub crater in Mexico whose melt rock dates to the exact same 66.02 Myr-ago horizon.',
          finding: 'Decisive! Neither gradual cooling nor ordinary volcanoes produce global planar shocked quartz and spherule layers thickening radially toward a synchronously dated 180 km crater.',
          discriminates: true,
          supportsHypothesisId: 'asteroid-impact',
          refutesHypothesisId: 'slow-cooling-only',
        },
      ],
      decisiveRecordId: 'iridium-shocked-chicxulub',
    },
    explainTitle: 'Contingency: History Is Not Inevitable',
    explainPrompt:
      'Had that 10-kilometer carbonaceous asteroid crossed Earth’s orbit just 30 minutes earlier or later, it would have missed our planet completely—or hit deep ocean instead of sulfur-rich Yucatán limestone! Mammalian radiation (and eventually primates and humans) depended on a contingent cosmic collision.',
    formulaEquation: 'E_impact = ½ m v²  ≈  ½ (1.5 × 10¹⁵ kg)(20,000 m/s)²  ≈  3 × 10²³ J  (≈ 10⁸ megatons TNT)',
    formulaCaption: 'Vaporizing sulfur-rich Yucatán evaporite rock injected reflective aerosols high into the stratosphere, plunging Earth into dark impact winter.',
    workedExample: {
      title: 'Worked Example: Estimating the Asteroid’s Diameter From Global Iridium',
      problem: 'In 1980, Luis and Walter Alvarez measured ~10 ng of excess iridium per cm² across Earth’s entire 5.1 × 10¹⁸ cm² surface. If carbonaceous chondrites contain ~500 ng of iridium per gram, roughly how massive was the asteroid?',
      steps: [
        {
          expression: 'Total global iridium ≈ (10 ng/cm²) × (5.1 × 10¹⁸ cm²) ≈ 5.1 × 10¹⁹ ng = 5.1 × 10¹⁰ g',
          explanation: 'Integrate the thin global clay fallout across Earth’s whole surface area.',
        },
        {
          expression: 'Asteroid mass ≈ (5.1 × 10¹⁰ g) / (5 × 10⁻⁷ g Ir/g rock) ≈ 1 × 10¹⁷ g = 10¹⁴–10¹⁵ kg → ~10 km wide!',
          explanation: 'A decade BEFORE Chicxulub was linked to the boundary, pure geochemical conservation predicted a ~10 km impactor!',
        },
      ],
      takeaway: 'Quantitative back-of-the-envelope conservation turns a 2-cm clay layer into a testable global prediction.',
    },
    professorNoteTitle: 'Proportional Weighing: Chicxulub Impact vs. Deccan Traps Volcanism',
    professorNoteFormula: 'Chicxulub Impact = 66.021 ± 0.011 Myr ago  |  Deccan Main Eruptions: ~66.3–65.5 Myr ago',
    professorNoteBody:
      'High-precision uranium–lead (U–Pb) and argon–argon (⁴⁰Ar/³⁹Ar) chronologies show massive flood-basalt eruptions in India (the Deccan Traps) overlapped the Cretaceous–Paleogene (K–Pg) boundary, releasing CO₂ and SO₂ both before and after impact. Most marine micropaleontology and climate-coupled modeling (Hull et al., 2020) concludes Chicxulub was the primary sudden kill mechanism, while Deccan outgassing either pre-stressed ecosystems or aided post-impact climate recovery—a textbook model of proportional scholarly debate.',
    professorNoteValidity:
      'Biological nuance: Not all dinosaurs went extinct! One feathered theropod lineage survived the K–Pg bottleneck—giving rise to every modern bird (~11,000 living species).',
    quizTitle: 'Evaluate Converging Evidence',
    quizPrompt: 'Why was finding planar shocked quartz in the {{term:k-pg-boundary|K–Pg clay layer}} so important alongside the iridium anomaly?',
    quizQuestion: 'What does shocked quartz prove that iridium alone could not easily distinguish?',
    quizOptions: [
      {
        id: 'a',
        label: 'Ultra-high hypervelocity shock pressures (>10 gigapascals, ~100,000× air pressure) that occur during cosmic impacts, ruling out slow cosmic dust accumulation or ordinary volcanism',
        isCorrect: true,
        feedback:
          'Exactly right! Multiple independent lines of evidence (extraterrestrial iridium + hypervelocity shocked quartz + dated 180 km crater) narrow down the cause far more tightly than any single clue.',
      },
      {
        id: 'b',
        label: 'That dinosaurs built quartz temples before disappearing',
        isCorrect: false,
        feedback:
          'Shocked quartz has microscopic planar deformation lamellae created exclusively by extreme shockwave pressures during hypervelocity impacts or nuclear blasts.',
      },
      {
        id: 'c',
        label: 'That Earth’s gravity temporarily turned off 66 Myr ago',
        isCorrect: false,
        feedback:
          'Gravity never turned off—it pulled the asteroid inward at ~20 km/s and rained molten impact glass spherules back down across the globe!',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Iridium Geochemistry, Ocean Crater Drilling & Radiometric Dating',
      whatItEstablishes:
        'A ~10–12 km asteroid struck Yucatán 66.02 million years ago, coinciding within millennia with the global {{term:k-pg-boundary|Cretaceous–Paleogene (K–Pg) mass extinction}}.',
      datingMethod:
        '{{term:radiometric-dating|Argon–argon (⁴⁰Ar/³⁹Ar) dating}} of Chicxulub impact glass beads and {{term:radiometric-dating|uranium–lead (U–Pb) dating}} of interbedded volcanic ash (Renne et al. 2013).',
      whatRemainsUncertain:
        'Exact quantitative share of ecosystem pre-stressing or post-impact climate buffering attributable to concurrent Deccan Traps flood volcanism in India.',
      competingInterpretations: [
        {
          claim: 'Chicxulub impact as primary abrupt extinction driver',
          supportLevel: 'Strong consensus',
          evidenceSummary: 'Synchronous global iridium and shocked-quartz layer, exact marine plankton collapse horizon, and international ocean-drilling crater peak-ring core.',
        },
        {
          claim: 'Deccan Traps volcanism acting as major secondary stressor or press–pulse amplifier',
          supportLevel: 'Active debate',
          evidenceSummary: 'High-precision uranium–lead zircon ages show huge Indian lava pulses bracketing 66.0 million years ago; carbon-cycle modeling actively tests their exact contribution.',
        },
      ],
      sources: [
        {
          citation: 'Alvarez, L. W., Alvarez, W., Asaro, F. & Michel, H. V. (1980), Extraterrestrial Cause for the Cretaceous–Tertiary Extinction',
          institutionOrJournal: 'Science 208(4448), 1095–1108',
          url: 'https://doi.org/10.1126/science.208.4448.1095',
        },
        {
          citation: 'Hull, P. M. et al. (2020), On impact and volcanism across the Cretaceous–Paleogene boundary',
          institutionOrJournal: 'Science 367(6475), 266–272',
          url: 'https://doi.org/10.1126/science.aay5055',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Kinetic Energy & Collisions',
        bridgeTitle: 'Why Velocity Squared Dominates Impact Energy',
        explanation: 'Connect ½mv² asteroid impact energy to momentum and collisions in Physics.',
        targetLessonId: 'phys-c-3-6',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-4-4',
    unitId: 'bh-u4',
    courseCode: 'BH4.4',
    badgeLabel: 'Transfer Case',
    title: 'Ancient Forests & Coal Seams Beneath Antarctica',
    subtitle: 'Explorers hauling sleds across frozen Antarctica discovered 250-million-year-old coal seams and Glossopteris fern leaves—what combination of evidence explains them?',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 4 · Unit Transfer Case',
    centralQuestion: 'How do paleomagnetism and leaf fossils work together to tell whether Antarctica moved, Earth’s climate warmed, or BOTH?',
    interactionSummary: 'Test continental drift vs. warmer greenhouse climate by examining Antarctic Glossopteris coal beds, fossil tree rings, and paleomagnetic latitude locks.',
    observableOutcome: 'Combine biological proxy evidence (coal & growth rings) with geophysical evidence (paleomagnetism) to separate plate motion from climate change.',
    prerequisiteIds: ['bh-c-4-3'],
    prerequisites: ['BH4.3 A 2-Centimeter Clay Layer'],
    learningObjectives: [
      'Separate two distinct hypotheses for polar fossils: continental drift vs. global greenhouse warmth.',
      'Explain how paleomagnetic inclination measures ancient latitude independently of climate.',
      'Interpret wide seasonal growth rings in Antarctic fossil wood as evidence of polar daylight cycles inside a warm greenhouse world.',
    ],
    investigateTitle: 'Transfer Puzzle: Subtropical-Looking Coal Under 2 km of Ice',
    investigatePrompt:
      'In 1912, Robert Falcon Scott’s ill-fated polar party hauled 16 kg of heavy Glossopteris leaf fossils from the Transantarctic Mountains—refusing to abandon the rocks even while starving! Why were lush swamp forests growing in Antarctica 250–90 million years ago? Test the two mechanisms!',
    investigateCallout:
      'Notice the investigative skill: sometimes TWO real mechanisms (moving continents AND warmer past climates) both operate—and paleomagnetism separates them!',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'plate-stripes',
      specimenLabel: 'Antarctic Transantarctic Coal & Paleomagnetic Latitude Test',
      dataKind: 'direct-measurement',
      visualCaption: 'Paleomagnetic dip angles in volcanic rocks plus seasonal fossil wood rings distinguish tropical-latitude drift from warm high-latitude polar forests.',
      initialObservation:
        'Thick Permian coal seams and Cretaceous fossil tree trunks sit locked beneath Antarctica’s modern ice sheets at 80°–85° South.',
      hypotheses: [
        {
          id: 'equator-only',
          label: 'Hypothesis A: Antarctica Sat at the Equator',
          summary: 'Antarctica drifted all the way from the sunny tropical equator to the South Pole since the Cretaceous.',
        },
        {
          id: 'high-lat-greenhouse',
          label: 'Hypothesis B: High-Latitude Gondwana + Warm Ice-Free Greenhouse Climate',
          summary: 'Antarctica was already near the South Pole (65°–80° S), but high atmospheric CO₂ kept polar summers warm enough for lush seasonal forests.',
        },
      ],
      evidenceRecords: [
        {
          id: 'coal-carbon-content',
          label: 'Verify that Antarctic black rock burns as plant-derived coal',
          sourceType: 'direct-measurement',
          summary: 'Confirms dense ancient vegetation accumulated in swampy basins.',
          finding: 'Proves ancient plants grew there—but cannot by itself distinguish an equatorial swamp from a warm polar forest!',
          discriminates: false,
        },
        {
          id: 'paleomag-tree-rings',
          label: 'Steep Paleomagnetic Inclination + Distinct Polar Winter Growth Rings in Fossil Wood',
          sourceType: 'direct-measurement',
          datingMethod: 'Paleomagnetic dip angle (tan I = 2 tan λ) + Cretaceous marine sediment core (Klages et al. 2020)',
          summary: 'Steep magnetic dip angles lock Cretaceous Antarctica at ~75°–82° S (already near the South Pole!), while fossil tree trunks display sharp annual dormancy rings caused by months of dark polar winter—yet thriving in warm ~12 °C mean annual temperatures.',
          finding: 'Decisive! Paleomagnetism proves Antarctica was ALREADY polar; fossil wood rings plus sediment pollen confirm a warm, ice-free greenhouse Earth (CO₂ > 1,000 parts per million) where polar rainforests survived 4 months of winter darkness.',
          discriminates: true,
          supportsHypothesisId: 'high-lat-greenhouse',
          refutesHypothesisId: 'equator-only',
        },
      ],
      decisiveRecordId: 'paleomag-tree-rings',
    },
    explainTitle: 'Two Independent Clues Unlock Both Latitude and Climate',
    explainPrompt:
      'In the Permian (~260 Myr ago), Antarctica sat slightly farther north (~60°–75° S) joined to India, Australia, Africa, and South America in Gondwana—explaining why identical Glossopteris leaves span all five southern continents! By the mid-Cretaceous (~90 Myr ago), Antarctica was already at the South Pole yet clothed in temperate rainforest because high volcanic CO₂ prevented polar ice caps.',
    formulaEquation: 'tan(I) = 2 · tan(λ_paleo)   (Magnetic Dip Angle Locks Ancient Latitude)',
    formulaCaption: 'Steep magnetic dip in ancient lavas measures paleolatitude directly—independent of whether the climate was icy or warm.',
    workedExample: {
      title: 'Worked Example: Reading Paleolatitude From Magnetic Inclination',
      problem: 'A 90-million-year-old volcanic basalt layer in West Antarctica preserves a steep magnetic inclination I = −82° (pointing nearly straight up, as near the South Magnetic Pole). Estimate its paleolatitude λ.',
      steps: [
        {
          expression: 'tan(λ) = tan(82°) / 2 ≈ 7.115 / 2 = 3.558',
          explanation: 'Use the geocentric axial dipole equation linking magnetic dip angle to latitude.',
        },
        {
          expression: 'λ = arctan(3.558) ≈ 74.3° South — deep inside the Antarctic Circle!',
          explanation: 'Therefore, finding fossil roots and pollen in nearby 90 Myr-old sediment cores proves the South Pole itself was once ice-free and forested.',
        },
      ],
      takeaway: 'Never guess one cause when two independent proxies let you measure geography and climate separately.',
    },
    professorNoteTitle: 'West Antarctic Cretaceous Rainforest Core (Polarstern 2020)',
    professorNoteFormula: 'Mid-Cretaceous (~90 Myr ago) CO₂ ≈ 1,120–1,680 ppm  |  West Antarctica Mean Annual Temp ≈ 12 °C',
    professorNoteBody:
      'In 2020, Klages et al. recovered a remarkably preserved 90-million-year-old forest soil core—complete with intact tree roots, conifer pollen, and flowering-plant spores—from the Amundsen Sea shelf at paleolatitude ~82° S. Coupled climate simulations showed that even with zero ice sheet, sustaining ~12 °C mean annual temperatures through 4 months of polar night required atmospheric CO₂ roughly 3×–4× pre-industrial levels (1,120–1,680 {{term:ppm-ppb|parts per million}}).',
    professorNoteValidity:
      'Distinction reminder: Permian Glossopteris dispersal across five now-separated continents DOES prove Gondwana plate motion; Cretaceous polar trees at 82° S additionally prove dramatic CO₂-driven greenhouse climate swings.',
    quizTitle: 'Transfer Check: Separating Latitude From Climate',
    quizPrompt: 'Fossil roots and temperate rainforest pollen are drilled from 90-million-year-old sediment at paleolatitude 82° South (confirmed by paleomagnetism).',
    quizQuestion: 'What does combining BOTH measurements establish?',
    quizOptions: [
      {
        id: 'a',
        label: 'Antarctica was already near the South Pole, yet Earth’s mid-Cretaceous greenhouse atmosphere kept polar latitudes warm enough for forests',
        isCorrect: true,
        feedback:
          'Exactly right! Paleomagnetism pins down latitude (polar), while fossil roots and pollen pin down environment (warm, ice-free temperate forest).',
      },
      {
        id: 'b',
        label: 'The fossils must have been dropped by 19th-century whalers',
        isCorrect: false,
        feedback:
          'Intact root networks embedded in buried 90-million-year-old seafloor soil strata are strictly in situ—not modern surface debris.',
      },
      {
        id: 'c',
        label: 'Antarctica was located directly on the equator 90 million years ago',
        isCorrect: false,
        feedback:
          'An equatorial rock has near-horizontal magnetic inclination (~0°), whereas 82° S paleomagnetic dip locks Antarctica deep inside the polar circle.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Seafloor Sediment Drilling, Fossil Pollen & Paleomagnetism',
      whatItEstablishes:
        'Antarctica was linked to Gondwana in the Permian (Glossopteris) and remained at high polar latitude while hosting ice-free temperate rainforests ~90 million years ago.',
      datingMethod: 'Microscopic ocean plankton fossils, ancient pollen analysis, and rock magnetic dip angle.',
      whatRemainsUncertain:
        'Exact mechanisms allowing warm polar winters without frost damage (such as high-latitude cloud feedbacks) remain actively refined in climate models.',
      sources: [
        {
          citation: 'Klages, J. P. et al. (2020), Temperate rainforests near the South Pole during peak Cretaceous warmth',
          institutionOrJournal: 'Nature 580, 81–86',
          url: 'https://doi.org/10.1038/s41586-020-2148-5',
        },
        {
          citation: 'Natural History Museum London — Captain Scott’s Glossopteris Fossils Collection',
          institutionOrJournal: 'Natural History Museum Archives',
          url: 'https://www.nhm.ac.uk/discover/antarctica-fossils.html',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Modern Atmospheric CO₂ & Climate',
        bridgeTitle: 'Compare Ancient Greenhouse Earth to Modern CO₂ Shifts',
        explanation: 'See how today’s century-scale CO₂ rise compares to geological timescales in Unit 8.',
        targetLessonId: 'bh-c-8-2',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-4-5',
    unitId: 'bh-u4',
    courseCode: 'BH4.5',
    badgeLabel: 'Notice From Home',
    title: 'A Green Leaf & a Rusty Iron Nail',
    subtitle: 'Put a backyard leaf next to an orange-brown rusty nail—you are holding the exact two halves of the 2.4-billion-year-old Great Oxidation in your hand.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 4 · Everyday Noticing',
    centralQuestion: 'How do a living leaf and a spot of rust outside your home connect you directly to 2.4-billion-year-old planetary history?',
    interactionSummary: 'Inspect chloroplasts, free atmospheric O₂, and iron-oxide rust in an at-home specimen connecting modern redox chemistry to the Great Oxidation.',
    observableOutcome: 'Recognize everyday plant photosynthesis and metal rusting as the ongoing planetary oxygen cycle.',
    prerequisiteIds: ['bh-c-4-4'],
    prerequisites: ['BH4.4 Ancient Forests Beneath Antarctica'],
    learningObjectives: [
      'Trace the green chloroplasts inside any leaf back to engulfed cyanobacteria.',
      'Connect iron rust (Fe₂O₃) on an outdoor nail directly to the chemistry of 2.5 Gyr-old Banded Iron Formations.',
      'Appreciate why Earth’s 21% O₂ atmosphere is an actively maintained biological artifact, not a permanent given.',
    ],
    investigateTitle: 'Inspect Both Halves of the Great Oxidation at Home',
    investigatePrompt:
      'Click markers 1–3 on the leaf-and-nail specimen below. Every time metal rusts outdoors—or a candle flame burns—you are witnessing the reactive power of an atmosphere continuously rebuilt by photosynthetic life.',
    investigateCallout:
      'Without plants, algae, and ocean cyanobacteria continually pumping out fresh O₂, reactions with volcanic gases and exposed iron rocks would strip free oxygen from Earth’s air within a few million years!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'rusty-nail-and-leaf',
      objectTitle: 'A Green Leaf & a Rusty Iron Nail',
      dataKind: 'direct-measurement',
      specimenCaption: 'Click points 1–3 to connect everyday plant chloroplasts, free O₂, and oxidized iron rust.',
      atHomePrompt:
        'Next time you spot rust on an outdoor fence post, bike chain, or damp nail next to green grass, pause for three seconds: the green blades house descendants of ancient cyanobacteria pumping O₂ into the sky, and the orange rust is the exact same Fe₂O₃ chemical reaction that created Earth’s 2.5-billion-year-old Banded Iron Formations!',
      clues: [
        {
          id: 'leaf-chloroplast',
          label: 'Green Leaf & Endosymbiotic Chloroplasts',
          xPct: 28,
          yPct: 48,
          timescale: '~2.5 Gyr ago cyanobacteria · ~1.5 Gyr ago endosymbiosis',
          detail: 'Inside every green leaf cell sit dozens of chloroplasts—descendants of free-living cyanobacteria engulfed by an ancestral plant cell over a billion years ago.',
          evidenceToLookFor: 'Hold a thin leaf up to sunlight: chlorophyll absorbs red and blue photons to split water molecules and vent O₂ through microscopic leaf pores.',
        },
        {
          id: 'invisible-o2',
          label: 'The 21% Free O₂ Bridge Between Them',
          xPct: 52,
          yPct: 47,
          timescale: 'Maintained continuously for ~500 Myr',
          detail: 'Free O₂ is so chemically reactive that it is a prime "biosignature" astronomers search for on exoplanets—because only continuous biological output keeps it at 21%.',
          evidenceToLookFor: 'Notice that wood, paper, and iron all burn or corrode readily in Earth air—proof of high chemical disequilibrium.',
        },
        {
          id: 'nail-rust',
          label: 'Orange-Brown Iron Oxide Rust (Fe₂O₃·nH₂O)',
          xPct: 77,
          yPct: 49,
          timescale: 'Same chemistry as 2.4 Gyr-old Banded Iron',
          detail: 'Exposed iron surrenders electrons to dissolved O₂ and water, forming flaky iron oxide—mirroring how photosynthetic O₂ rusted Archean oceans.',
          evidenceToLookFor: 'Notice how bare iron outdoors rusts fast in damp air unless shielded by paint, oil, or a chromium alloy skin.',
        },
      ],
    },
    explainTitle: 'Oxygen Is a Living Planetary Signature',
    explainPrompt:
      'Mars has rusty red dust on its surface, yet almost zero free O₂ left in its thin air—its oxygen got locked into rock. Earth stays rich in free O₂ ONLY because land plants and marine phytoplankton replace the entire atmosphere’s oxygen roughly every few thousand years.',
    formulaEquation: 'Atmospheric O₂ Mass (~1.2 × 10¹⁸ kg) / Net Biospheric Flux  →  Active Biological Disequilibrium',
    formulaCaption: 'Every breath you take links modern plant leaves to ancient microbial innovation.',
    workedExample: {
      title: 'Worked Example: Why Organic Carbon Burial Is Needed for Net O₂ Accumulation',
      problem: 'When a dead leaf rots in air, bacteria consume the exact same O₂ the leaf produced while growing. How did Earth ever build up a permanent 21% O₂ reservoir?',
      steps: [
        {
          expression: 'Photosynthesis: CO₂ + H₂O → CH₂O + O₂  |  Decay: CH₂O + O₂ → CO₂ + H₂O (net 0)',
          explanation: 'If 100% of dead organic matter rots back with oxygen, atmospheric O₂ cannot rise.',
        },
        {
          expression: 'Burial of ~0.1–1% of dead biomass in anoxic mud/coal locks carbon away → leaves surplus O₂ in the sky!',
          explanation: 'Every mole of buried ancient carbon (including coal and organic shale!) matches a mole of free O₂ left behind in the biosphere.',
        },
      ],
      takeaway: 'Earth’s breathable air exists precisely because ancient sediments buried a tiny fraction of dead organic carbon out of reach of decay.',
    },
    professorNoteTitle: 'Organic Carbon Burial & Exoplanet Biosignatures',
    professorNoteFormula: 'Net O₂ Production  =  F_burial(C_org) + (15/8)·F_burial(FeS₂) − F_weathering − F_volcanic',
    professorNoteBody:
      'Long-term atmospheric O₂ is controlled by the geological carbon and sulfur burial balance, not merely gross annual photosynthesis (which nearly cancels respiration). Because O₂ and CH₄ react rapidly with each other, detecting simultaneous O₂ + CH₄ chemical disequilibrium in a rocky exoplanet’s JWST transmission spectrum is considered one of astrobiology’s strongest potential biosignatures—though false positives from UV water photolysis must always be ruled out.',
    professorNoteValidity:
      'Misconception check: Burning all known fossil fuels would NOT exhaust Earth’s 21% breathable O₂ supply (O₂ would dip by <1%), though the matching CO₂ jump dramatically alters Earth’s radiative energy balance.',
    quizTitle: 'Field Check: Why Earth Keeps Its Oxygen',
    quizPrompt: 'Suppose all photosynthetic organisms (plants, algae, cyanobacteria) vanished permanently while Earth’s volcanoes and rock weathering continued.',
    quizQuestion: 'What would gradually happen to Earth’s 21% atmospheric oxygen over geological time?',
    quizOptions: [
      {
        id: 'a',
        label: 'Free O₂ would gradually disappear as it reacted with exposed iron minerals, buried organic rock, and volcanic gases',
        isCorrect: true,
        feedback:
          'Exactly right! Free oxygen is too chemically reactive to persist forever on its own—Earth’s breathable sky is continuously maintained by living photosynthesis and carbon burial.',
      },
      {
        id: 'b',
        label: 'Oxygen would double because rust releases oxygen back into the sky',
        isCorrect: false,
        feedback:
          'Rusting CONSUMES free oxygen from air and locks it into solid iron oxide minerals rather than releasing it.',
      },
      {
        id: 'c',
        label: 'Oxygen would stay fixed at 21% forever because gases never react with rocks',
        isCorrect: false,
        feedback:
          'Chemical weathering of iron- and sulfur-bearing minerals constantly draws down O₂ unless life replenishes it.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Atmospheric O₂/N₂ Monitoring & Sedimentary Carbon Isotope Budgets',
      whatItEstablishes:
        'Atmospheric O₂ is sustained in strong chemical disequilibrium by oxygenic photosynthesis coupled with geological burial of organic carbon and pyrite.',
      whatRemainsUncertain:
        'Exact negative feedback loops that kept atmospheric O₂ within the narrow ~15–30% habitable-fire window across the last 400 million years remain actively modeled.',
      sources: [
        {
          citation: 'Catling, D. C. & Kasting, J. F. (2017), Atmospheric Evolution on Inhabited and Lifeless Worlds',
          institutionOrJournal: 'Cambridge University Press',
          url: 'https://doi.org/10.1017/9781139020558',
        },
        {
          citation: 'Scripps O₂ Program — Direct Atmospheric O₂/N₂ Precision Measurements',
          institutionOrJournal: 'Scripps Institution of Oceanography',
          url: 'https://scrippso2.ucsd.edu/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Human Origins & Collective Learning',
        bridgeTitle: 'Next Unit: How Humans Evolved, Crossed Oceans & Shared Knowledge',
        explanation: 'Enter deep human history—starting 315,000 years ago across Africa.',
        targetLessonId: 'bh-c-5-1',
      },
    ],
  }),
];
