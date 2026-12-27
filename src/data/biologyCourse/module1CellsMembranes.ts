import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

export const MODULE_1_CELLS_MEMBRANES: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-1-1',
    unitId: 'bio-u1',
    courseCode: 'B1.1',
    title: 'Four Kingdoms Under One Lens',
    subtitle: 'Why a bacterium, yeast cell, maple leaf cell, and robin cell all share the same core boundary',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-2 · Cell Theory',
    centralQuestion: 'What physical structures do a bacterium, a fungus, a plant, and an animal share despite looking nothing alike to the naked eye?',
    interactionSummary: 'Inspect scaled micrographs of bacterial, yeast, plant, and animal cells and compare shared vs. kingdom-specific structures.',
    observableOutcome: 'Distinguish universal cellular features (plasma membrane, cytoplasm, DNA, ribosomes) from lineage-specific walls and organelles.',
    prerequisiteIds: [],
    prerequisites: ['Everyday familiarity with plants, animals, mold, and bacteria'],
    learningObjectives: [
      'Identify plasma membranes, genetic material, and ribosomes across all four lineages compared',
      'Compare cell wall chemistry (peptidoglycan, chitin, cellulose) and explain why animal cells lack rigid walls',
      'Estimate volume ratios between prokaryotic (~2 µm) and eukaryotic (~6–50 µm) cells',
    ],
    investigateTitle: 'Inspect Four Living Cells Side by Side',
    investigatePrompt:
      'Tap each cell card in this {{term:cell-architecture|cell comparison}} and apply our **four microscope checks**—size scale, nucleus, chloroplasts, and outer cell wall—while spotting shared {{term:dna|DNA}} and {{term:ribosome|ribosomes}} (tiny protein-making builders).',
    investigateCallout:
      'Every living cell—whether a 2 µm bacterium or a 50 µm maple leaf cell—wraps itself in an oily {{term:cell-membrane-osmosis|plasma membrane}} and builds proteins on {{term:ribosome|ribosomes}}.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'cell-comparison-svg',
      specimenTitle: 'Scaled Cell Comparison Across Four Lineages',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Scale: 2 µm – 50 µm (1 µm = 10⁻⁶ m)',
      caption: 'Comparative cellular blueprint drawn from electron and brightfield microscopy.',
      hotspots: [
        {
          id: 'bact',
          label: 'Bacterium (E. coli)',
          xPct: 14,
          yPct: 50,
          scaleNote: '~2 µm long · prokaryote',
          observation: 'Single circular DNA loop and protein-building ribosomes float freely in watery cytoplasm with no nucleus; a peptidoglycan mesh wall wraps the plasma membrane.',
          biologicalRole: 'Tiny volume lets nutrients diffuse end-to-end in milliseconds and divide every ~20 minutes.',
        },
        {
          id: 'yeast',
          label: 'Baker’s Yeast',
          xPct: 37,
          yPct: 50,
          scaleNote: '~6–8 µm wide · fungal eukaryote',
          observation: 'Membrane-bound nucleus holds DNA alongside ribosomes and mitochondria; a tough chitin cell wall surrounds the plasma membrane, with zero chloroplasts.',
          biologicalRole: 'Single-celled fungus that absorbs dissolved sugars and ferments them into CO₂ and ethanol.',
        },
        {
          id: 'plant',
          label: 'Sugar Maple Leaf Cell',
          xPct: 60,
          yPct: 50,
          scaleNote: '~50 µm wide · plant eukaryote',
          observation: 'Rigid cellulose cell wall encloses a large central water vacuole, nucleus, ribosomes, mitochondria, and green double-membraned chloroplasts.',
          biologicalRole: 'Box-like cellulose wall resists internal water pressure so leaves stay firm without bones.',
        },
        {
          id: 'animal',
          label: 'American Robin Cell',
          xPct: 84,
          yPct: 50,
          scaleNote: '~25 µm wide · animal eukaryote',
          observation: 'Flexible plasma membrane with NO rigid outer wall; prominent nucleus, folded membranes studded with ribosomes, and abundant mitochondria.',
          biologicalRole: 'Lack of a rigid wall lets animal cells flex, crawl, and contract as muscle.',
        },
      ],
      analogyLimit:
        'A cell is often called a "tiny factory," but unlike a factory run by a central manager, cell parts self-assemble through local chemical attraction and thermal collisions.',
    },
    explainTitle: 'Shared Toolkit & Four Quick Microscope Checks',
    explainPrompt:
      'All four kingdoms share a plasma membrane, DNA, watery cytoplasm, and {{term:ribosome|ribosomes}} (protein builders). To tell kingdoms apart under a microscope, run **four quick checks**: (1) **size scale** (~2 µm prokaryote vs. ~8–50 µm {{term:cell-architecture|eukaryote}}), (2) **nucleus**, (3) **green chloroplasts**, and (4) **cell wall** (peptidoglycan, chitin, cellulose, or none).',
    formulaEquation: 'Volume Ratio = (D_large / D_small)³',
    formulaCaption: 'Because volume grows with the cube of diameter, a cell that is 4× wider holds 4³ = 64× more {{term:cell-architecture|cytoplasm}}.',
    workedExample: {
      title: 'Comparing Volume Across Cell Scales',
      problem: 'A spherical yeast cell has diameter 8 µm while a spherical bacterium has diameter 2 µm. How many times larger is the yeast cell’s volume?',
      steps: [
        { expression: 'Diameter ratio = 8 µm / 2 µm = 4', explanation: 'The yeast cell is 4 times wider across.' },
        { expression: 'Volume ratio = 4³ = 64×', explanation: 'Cubing the 4× width ratio shows the yeast cell encloses 64× more internal volume.' },
      ],
      takeaway: 'Eukaryotic cells hold dozens to thousands of times more volume than bacteria, which is why they partition tasks into membrane-bound organelles.',
    },
    professorNoteTitle: 'Universal Core vs. Kingdom Walls',
    professorNoteFormula: 'V_sphere = (4/3)πr³',
    professorNoteBody:
      'Cell theory rests on two foundational discoveries: every living thing is built of one or more cells, and every cell comes from an existing cell dividing. Because lipid bilayers, double-stranded DNA, RNA, and protein-building {{term:ribosome|ribosomes}} appear in Bacteria, Archaea, and Eukarya alike, biologists conclude that the Last Universal Common Ancestor (LUCA) already used this core toolkit over 3.5 billion years ago.',
    professorNoteValidity:
      'Scope note: rare giant bacteria (up to 1 cm) and multinucleate fungal hyphae or muscle fibers bend the simple "one tiny room = one nucleus" rule.',
    practiceTitle: 'Scale Up From Bacterium to Yeast',
    practicePrompt:
      'Suppose a young spherical yeast cell has diameter `6 µm` while a spherical coccus bacterium has diameter `2 µm` (making the yeast `3×` wider). How many times greater is the yeast cell’s **volume** than the bacterium’s?',
    mathInput: {
      prompt: 'Enter the volume ratio (V_yeast / V_bacterium):',
      correctAnswer: 27,
      tolerance: 0.1,
      unit: '×',
      hint: 'First divide diameters (6 ÷ 2 = 3), then cube that linear factor (3 × 3 × 3).',
      explanation: 'Exactly! Width scales by 6 / 2 = 3, so spherical volume scales by 3³ = 27 times.',
      misconceptions: [
        { value: '3', feedback: '3× is the diameter ratio. In 3D space, volume scales as the cube of diameter: 3³!' },
        { value: '9', feedback: '9× is 3² (surface area ratio). Multiply by 3 one more time to get 3D volume!' },
      ],
    },
    quizTitle: 'Identify an Unknown Pond Specimen',
    quizPrompt: 'Use all four microscope checks on a drop of pond water at 400×: a 40 µm cell with a clear nucleus, zero green chloroplasts, and a rigid outer cell wall.',
    quizQuestion: 'Which organism best matches all four checks (size scale, nucleus, chloroplasts, and cell wall)?',
    quizOptions: [
      {
        id: 'bact',
        label: 'A photosynthetic bacterium',
        isCorrect: false,
        feedback: 'Bacteria are tiny (~1–5 µm) with no membrane-bound nucleus, and photosynthetic cyanobacteria carry green chlorophyll pigments.',
      },
      {
        id: 'fungus',
        label: 'A fungal cell (such as a mold or yeast cell)',
        isCorrect: true,
        feedback: 'Correct! Large eukaryotic size (40 µm), a true nucleus, zero chloroplasts, and a tough chitin cell wall nail a fungal cell.',
      },
      {
        id: 'animal',
        label: 'An animal cheek lining cell',
        isCorrect: false,
        feedback: 'Animal cells have a nucleus and lack chloroplasts, but they never have a rigid outer cell wall.',
      },
      {
        id: 'leaf',
        label: 'A sunlit maple leaf palisade cell',
        isCorrect: false,
        feedback: 'Sunlit leaf palisade cells are packed with dozens of bright green chloroplasts to capture light.',
      },
    ],
    howWeKnow: {
      dataKind: 'scientific-reconstruction',
      dataLabel: 'Light & Electron Microscopy Synthesis',
      whatItEstablishes: 'Optical and electron micrographs establish that all cellular life uses ~5–8 nanometer (billionth-of-a-meter) lipid membranes and ~20–30 nm protein-building {{term:ribosome|ribosomes}}, while cell wall chemistry differs by kingdom.',
      whatRemainsUncertain: 'How the very first lipid membranes and genetic polymers coupled together on early Earth remains an active origins-of-life investigation.',
      analogyLimit: 'Calling a plasma membrane a "brick wall" hides its fluid nature—phospholipids drift sideways millions of times per second while protein channels gate ions.',
      sources: [
        {
          citation: 'Alberts, B. et al. (2022). Molecular Biology of the Cell, 7th ed., Ch. 1: Cells, Genomes, and the Diversity of Life.',
          institutionOrJournal: 'W. W. Norton & Company / NCBI Bookshelf',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK21054/',
        },
        {
          citation: 'Milo, R. & Phillips, R. (2015). Cell Biology by the Numbers: How big are cells?',
          institutionOrJournal: 'Garland Science / BioNumbers',
          url: 'https://book.bionumbers.org/how-big-is-a-human-cell/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Biogenesis & Experimental Controls',
        bridgeTitle: 'Next: How Louis Pasteur Proved Cells Only Come From Cells',
        explanation: 'Test how Pasteur’s 1859 S-curved swan-neck flask admitted fresh air while trapping airborne dust spores to refute spontaneous generation.',
        targetLessonId: 'bio-c-1-1b',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'LUCA & Early Life',
        bridgeTitle: 'Deep Time Origin of Cellular Boundaries',
        explanation: 'The shared membrane-and-ribosome core visible in every microscope drop traces directly back to Earth’s earliest microbial ecosystems.',
        targetLessonId: 'bh-c-4-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-1b',
    unitId: 'bio-u1',
    courseCode: 'B1.1B',
    badgeLabel: 'Historical Lab',
    title: 'Louis Pasteur & the Swan-Neck Flask (1859)',
    subtitle: 'Isolating fresh oxygen from airborne dust spores to prove every microbe comes from a parent cell',
    durationMinutes: 8,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-2 · Cell Theory, Biogenesis & Experimental Control',
    centralQuestion:
      'If sealing boiled broth stops microbial growth, how can you prove microbes ride in on invisible dust rather than sprouting spontaneously from fresh air?',
    interactionSummary:
      'Commit to a prediction on Pasteur’s open S-curved flask, then compare intact, tilted, straight-neck, and flame-sealed flasks across 30 days of incubation.',
    observableOutcome:
      'Explain single-variable experimental control and apply exponential cell doubling N(t) = N₀ · 2ⁿ (n = t/g) to explain why N₀ = 0 stays sterile forever.',
    prerequisiteIds: ['bio-c-1-1'],
    prerequisites: ['Universal cell architecture and cell theory (B1.1)'],
    learningObjectives: [
      'Explain why flame-sealing a boiled flask confounded two variables (blocking both fresh air O₂ and dust-borne spores)',
      'Trace how Pasteur’s open S-curved swan-neck admitted O₂ by gas diffusion while trapping micrometer dust spores by gravity',
      'Calculate bacterial population growth N(t) = N₀ · 2ⁿ (where n = t/g) once even a few seed cells (N₀ > 0) enter sterile broth',
    ],
    investigateTitle: '1859 Paris Academy Challenge — Predict the Open Swan-Neck Flask First!',
    investigatePrompt:
      'In 1859 France’s wine and silkworm industries faced ruinous spoilage while naturalist **Félix Pouchet** claimed boiled broth sealed from air stayed clear only because sealing killed air’s "vital force." Chemist **Louis Pasteur** softened a flask neck in a flame and drew it into an open S-curve. Lock in your prediction first, then test all four flasks!',
    investigateCallout:
      'Notice the decisive experimental move: **tilting** the crystal-clear swan-neck flask so broth touches the dusty low bend—and tilting it back—turns the exact same broth cloudy within 48 hours!',
    investigateWidget: {
      type: 'bio-historical-lab',
      mode: 'pasteur-swan-neck',
      initialDays: 14,
    },
    explainTitle: 'Biogenesis & the Law of Single-Variable Control',
    explainPrompt:
      'Cell theory’s third pillar—**biogenesis** (*Omnis cellula e cellula*, "every cell arises from a preexisting cell")—translates directly into binary division math: every generation time `g`, each living parent cell splits into two across `n = t / g` doublings.',
    formulaEquation: 'N(t) = N₀ · 2ⁿ   (n = t / g;  when N₀ = 0,  N(t) = 0 forever!)',
    formulaCaption:
      '`N₀` is initial living seed cells per mL and `n = t / g` is the number of generations. Fresh oxygen cannot create `N₀ ≥ 1` out of `0`!',
    workedExample: {
      title: 'Tilting Pasteur’s Flask Into the S-Bend Dust Trap',
      problem:
        'An upright boiled swan-neck flask (`N₀ = 0`) sits crystal-clear for 30 days. Pasteur then tilts the broth once into the dusty S-bend, picking up `N₀ = 15 cells/mL` with doubling time `g = 2 hours`. What is `N(t)` after `8 hours` (`4` doublings)?',
      steps: [
        {
          expression: 'Number of doublings = t / g = 8 hr / 2 hr = 4 generations',
          explanation: 'Every 2 hours, each bacterium copies its DNA and divides into 2 daughter cells.',
        },
        {
          expression: 'N(8 hr) = 15 × 2⁴ = 15 × 16 = 240 cells/mL (and >6 × 10⁵ by 24 hr!)',
          explanation: 'Once N₀ > 0 enters from the trapped dust, exponential doubling rapidly clouds the broth.',
        },
      ],
      takeaway:
        'Upright (`N₀ = 0`) yields `0 × 2ⁿ = 0` for over a century; one touch of dust (`N₀ > 0`) launches `2ⁿ` growth in identical air!',
    },
    professorNoteTitle: 'Why Wine Spoilage, Silk Blight & Surgical Antisepsis Hinged on 1861',
    professorNoteFormula: 'Diffusion: d_gas ≈ 0.3 nm (passes S-bend)  vs.  Settling: d_spore ≈ 1–5 µm (trapped in dip)',
    professorNoteBody:
      'Economic crisis propelled Pasteur’s basic science: Emperor Napoleon III asked Pasteur to rescue French wine exports turning sour in barrels, while pebrine disease devastated southern France’s silkworms. Once Pasteur proved spoilage and fermentation come from airborne microbes rather than spontaneous chemistry, he invented gentle heat pasteurization (55–60 °C) and inspired British surgeon Joseph Lister (1867) to sterilize surgical instruments and bandages with carbolic acid—slashing hospital ward mortality!',
    professorNoteValidity:
      'Important nuance discovered later by John Tyndall (1876): heat-resistant bacterial endospores (tough resting shells in *Bacillus*) in hay infusions can survive a brief 100 °C boil, requiring 121 °C pressurized autoclaving for complete sterilization.',
    practiceTitle: 'Your Turn: Calculate Microbial Doubling After Snapping the Swan-Neck',
    practicePrompt:
      'A boiled swan-neck flask remains at `0 cells/mL` for weeks. You snap off the glass S-neck so airborne dust seeds the broth with `N₀ = 10 cells/mL`. If the bacteria double once every hour (`g = 1 hr`), how many **cells per mL** are present after `5 hours` (`5` doublings)?',
    mathInput: {
      prompt: 'Enter microbial density N(5 hr) in cells/mL:',
      correctAnswer: 320,
      tolerance: 0.5,
      unit: 'cells/mL',
      hint: 'Compute 2⁵ (= 32) for 5 doublings, then multiply by the initial seed N₀ = 10 cells/mL.',
      explanation:
        '10 × 2⁵ = 10 × 32 = 320 cells/mL! Within 24 hours (2²⁴ ≈ 16.7 million-fold), that invisible 10-cell dust speck turns the entire flask opaque.',
      misconceptions: [
        {
          value: '100',
          feedback: '100 comes from multiplying 10 × 2 × 5 linearly. Binary fission doubles repeatedly: 10 → 20 → 40 → 80 → 160 → 320!',
        },
        {
          value: '32',
          feedback: '2⁵ = 32 is the multiplication factor per initial cell—multiply 32 by the N₀ = 10 starting cells/mL!',
        },
      ],
    },
    quizTitle: 'Apply It: Modern Biosafety & Abiogenesis vs. Biogenesis',
    quizPrompt:
      'Connect Pasteur’s 1861 swan-neck control to modern sterile vaccine manufacturing and origins-of-life chemistry.',
    quizQuestion:
      'Why was leaving the tip of Pasteur’s swan-neck flask WIDE OPEN to room air far more convincing than sealing the glass shut?',
    quizOptions: [
      {
        id: 'single-variable',
        label: 'Keeping the tip open admitted fresh oxygen while blocking only airborne dust—isolating a single variable so critics could not blame missing air',
        isCorrect: true,
        feedback:
          'Exactly right! A sealed flask changed TWO variables at once (blocking air AND dust); the open S-curve changed only ONE variable (dust entry), clinching the proof.',
      },
      {
        id: 'heated-oxygen',
        label: 'The glass S-bend superheated incoming room air to 500 °C all week long',
        isCorrect: false,
        feedback:
          'Once cooled after boiling, the entire flask sat at ordinary room temperature; gravity alone held dust particles in the lower glass curve.',
      },
      {
        id: 'disproves-early-earth',
        label: 'It proved life could never emerge from non-living prebiotic chemistry even over 500 million years on early oxygen-free Earth',
        isCorrect: false,
        feedback:
          'Pasteur refuted rapid spontaneous generation of modern complex microbes in soup over days—not gradual prebiotic chemical evolution over hundreds of millions of years on early Earth!',
      },
      {
        id: 'kills-viruses-vacuum',
        label: 'Curved glass creates an automatic vacuum inside the round bulb',
        isCorrect: false,
        feedback:
          'Because the tip remained open, atmospheric pressure and oxygen equilibrated freely inside the flask.',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Pasteur’s 1861 Mémoire & Surviving Sterile Swan-Neck Flasks (Institut Pasteur)',
      whatItEstablishes:
        'Pasteur’s 1861 controlled series (Paris Courtyard vs. Montanvert Alpine Glacier flasks) proved airborne microbial distribution varies with dust load and established biogenesis (cells arise only from living cells).',
      whatRemainsUncertain:
        'How prebiotic RNA, peptides, and lipid protocells first crossed the threshold into Darwinian replication ~4 billion years ago remains science’s deepest origins frontier.',
      analogyLimit:
        'Biogenesis ("cells only from cells today") governs modern ecosystems and sterile medicine, whereas abiogenesis (life’s earliest chemical origin) investigates hundred-million-year prebiotic chemistry on an oxygen-free early Earth devoid of competing microbes.',
      sources: [
        {
          citation: 'Pasteur, L. (1861). Mémoire sur les corpuscules organisés qui existent dans l’atmosphère: Examen de la doctrine des générations spontanées.',
          institutionOrJournal: 'Annales des Sciences Naturelles / Institut Pasteur Museum',
          url: 'https://www.pasteur.fr/en/institut-pasteur/history',
        },
        {
          citation: 'Lister, J. (1867). On the Antiseptic Principle in the Practice of Surgery.',
          institutionOrJournal: 'The Lancet / PubMed Central',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2310614/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Membranes, Osmosis & Replicate Trials',
        bridgeTitle: 'Next: How Living Cell Membranes Gate Water & Solutes',
        explanation: 'Now that we know every microbe and tissue cell comes from a living parent cell, explore how its plasma membrane controls water balance.',
        targetLessonId: 'bio-c-1-2',
      },
      {
        targetSubjectId: 'biology',
        targetConcept: 'Yeast Fermentation Controls',
        bridgeTitle: 'Pasteur’s Wine & Yeast Metabolism Discovery',
        explanation: 'Connect Pasteur’s sterile broth flasks to how living yeast cells ferment sugar into ethanol and CO₂ in Unit 2.',
        targetLessonId: 'bio-c-2-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-2',
    unitId: 'bio-u1',
    courseCode: 'B1.2',
    title: 'Membranes, Osmosis & Replicate Trials',
    subtitle: 'Why potato cores swell in pure water and shrink in syrup—with real biological spread across replicates',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-3 · Membrane Transport',
    centralQuestion: 'Why does crisp plant tissue go limp in salty water, and why do five matching strips in the same beaker never change by the exact same number?',
    interactionSummary: 'Predict mass change across sucrose concentrations, then inspect 5 replicate potato cores per beaker to separate osmotic trend from natural variation.',
    observableOutcome: 'Explain osmosis across selectively permeable membranes and calculate percent mass change from experimental data.',
    prerequisiteIds: ['bio-c-1-1'],
    prerequisites: ['Plasma membranes and plant cell walls (B1.1)'],
    learningObjectives: [
      'Predict net water movement across a selectively permeable membrane given external solute concentration',
      'Separate genuine treatment effects from natural replicate-to-replicate tissue variation',
      'Compute percent mass change and locate the isotonic crossover point',
    ],
    investigateTitle: 'Predict and Measure Replicate Osmosis Trials',
    investigatePrompt:
      'Five uniform potato cores per beaker sit for 60 minutes in pure water (`0.0 M`) up to concentrated sucrose (`0.6 M`). Predict how {{term:cell-membrane-osmosis|osmosis}} changes their mass before running the replicate trials!',
    investigateCallout:
      'Individual potato strips scatter slightly around the group average, yet the shift from `+13%` swelling in pure water to `−17%` shrinkage in `0.6 M` syrup towers over the scatter.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'membrane-osmosis-svg',
      experimentTitle: 'Potato Core Mass Change Across Sucrose Solutions',
      dataKind: 'simulated-model',
      dataSourceNote: 'Calibrated to introductory plant osmosis labs (n = 5 cores per beaker, 22 °C, 60 min).',
      question: 'What happens to potato core mass as outside sucrose rises from 0.0 M (pure water) to 0.6 M?',
      predictionOptions: [
        {
          id: 'gain-all',
          label: 'Cores gain mass in every beaker because plant cells soak up any liquid',
          isSupported: false,
          feedback: 'Above ~0.27 M sucrose, outside water is more crowded with solute than cell sap, so water flows outward.',
        },
        {
          id: 'shift-sign',
          label: 'Cores gain mass in pure water, cross 0% near 0.27 M, and lose mass at 0.6 M',
          isSupported: true,
          feedback: 'Supported across all replicates! Net water flow flips direction right where outside concentration matches internal cell sap (~0.27 M).',
        },
        {
          id: 'no-change',
          label: 'Rigid cell walls block all water from entering or leaving the cores',
          isSupported: false,
          feedback: 'Cellulose walls have wide open pores; the inner plasma membrane blocks sucrose while letting water cross freely.',
        },
      ],
      metricLabel: 'Mass Change after 60 min',
      unit: '%',
      treatments: [
        {
          id: '0m',
          label: '0.0 M Pure Water (Control)',
          isControl: true,
          setupSummary: '5 potato cores in distilled water; outside solute = 0 M.',
          replicates: [11.8, 13.4, 12.6, 14.1, 12.1],
          unit: '%',
          modelPrediction: 13.0,
          interpretation: 'Water enters vacuoles until cellulose walls push back with firm turgor pressure.',
        },
        {
          id: '0.2m',
          label: '0.2 M Sucrose',
          setupSummary: 'Mildly dilute relative to potato sap (~0.27 M).',
          replicates: [3.2, 4.5, 2.8, 3.9, 4.1],
          unit: '%',
          modelPrediction: 3.7,
          interpretation: 'Smaller gradient means gentler inward water movement (+3.7% mean).',
        },
        {
          id: '0.4m',
          label: '0.4 M Sucrose',
          setupSummary: 'More concentrated than potato cell sap.',
          replicates: [-6.4, -7.8, -5.9, -7.1, -6.8],
          unit: '%',
          modelPrediction: -6.8,
          interpretation: 'Net water exits vacuoles; cores lose turgor and feel bendy.',
        },
        {
          id: '0.6m',
          label: '0.6 M Sucrose',
          setupSummary: 'Strongly concentrated syrup bath.',
          replicates: [-16.2, -18.1, -15.4, -17.5, -16.8],
          unit: '%',
          modelPrediction: -17.0,
          interpretation: 'Strong water loss pulls plasma membranes inward away from the cell walls.',
        },
      ],
      revisionPrompt:
        'Notice how 0.2 M (+3.7%) and 0.4 M (−6.8%) straddle zero—pinpointing the potato’s internal solute level near 0.27 M!',
      analogyLimit:
        'Saying salt "sucks water" is a shortcut: solutes do not pull like magnets; water molecules jiggle randomly both ways, with fewer free water molecules rebounding from the crowded side.',
    },
    explainTitle: 'Selective Permeability and Turgor Balance',
    explainPrompt:
      'Water crosses the membrane rapidly through aquaporin channels (tiny water-channel proteins) toward whichever side has higher dissolved solute concentration, building {{term:turgor-pressure|turgor pressure}} inside walled cells.',
    formulaEquation: '% Mass Change = [ (m_final − m_initial) / m_initial ] × 100%',
    formulaCaption: 'Comparing percent change normalizes slight starting differences between cores; zero net change marks the {{term:cell-membrane-osmosis|isotonic}} point.',
    workedExample: {
      title: 'Computing Percent Mass Gain in Pure Water',
      problem: 'A potato core starts at m_initial = 2.50 g and weighs m_final = 2.80 g after 60 minutes in pure water. What is its percent mass change?',
      steps: [
        { expression: 'Δm = 2.80 g − 2.50 g = +0.30 g', explanation: 'Subtract starting mass from final mass to find water gained.' },
        { expression: '(0.30 / 2.50) × 100% = +12%', explanation: 'Divide by starting mass (2.50 g) so cores of slightly different sizes can be compared fairly.' },
      ],
      takeaway: 'Every crisp vegetable stalk is pressurized from within by water pushing outward against tough cellulose walls.',
    },
    professorNoteTitle: 'Why Biologists Always Run Replicates',
    professorNoteFormula: 's = √[ Σ(x_i − x̄)² / (n − 1) ]',
    professorNoteBody:
      'Living tissues are never stamped out like identical steel bolts: slight differences in cell age, stored starch, and cut edges create natural spread from strip to strip. Measuring 5 replicates per beaker lets you compare the treatment shift (+3.7% vs. −6.8%) against within-beaker spread (~0.7%), proving the osmotic flip is real rather than a fluke of one odd strip.',
    professorNoteValidity:
      'Assumes sucrose does not cross the plasma membrane over 60 minutes; damaged or boiled membranes leak solutes and lose osmotic selectivity.',
    practiceTitle: 'Calculate Percent Mass Gain of a Potato Core',
    practicePrompt:
      'A fresh potato core weighs `2.00 g` before soaking in distilled water and `2.26 g` after 60 minutes. What is its **percent mass gain**?',
    mathInput: {
      prompt: 'Enter the percent mass gain:',
      correctAnswer: 13,
      tolerance: 0.2,
      unit: '%',
      hint: 'Find the mass gained (2.26 − 2.00 = 0.26 g), divide by starting mass 2.00 g, and multiply by 100.',
      explanation: 'Spot on! (2.26 − 2.00) / 2.00 × 100% = (0.26 / 2.00) × 100% = 13%.',
      misconceptions: [
        { value: '0.26', feedback: '0.26 g is the raw gram gain—divide by the 2.00 g initial mass and multiply by 100 to get percent!' },
        { value: '11.5', feedback: 'Divide by the INITIAL mass (2.00 g), not the final mass (2.26 g)!' },
      ],
    },
    quizTitle: 'Diagnose a Wilting Houseplant',
    quizPrompt: 'A gardener accidentally mixes liquid fertilizer at 10× normal strength and waters a bean plant. Within two hours, the leaves droop even though the soil is soaking wet.',
    quizQuestion: 'Why did the plant wilt in wet soil?',
    quizOptions: [
      {
        id: 'drown',
        label: 'Extra water filled the leaves and made them too heavy for the stem',
        isCorrect: false,
        feedback: 'Extra water inside plant cells increases turgor pressure and makes leaves stiffer, not droopy.',
      },
      {
        id: 'hypertonic',
        label: 'Over-concentrated salts in the soil drew water out of the root cells by osmosis, draining leaf turgor pressure',
        isCorrect: true,
        feedback: 'Correct! Salty soil water became more concentrated than root cell sap, reversing osmosis and pulling water out of the plant.',
      },
      {
        id: 'chloroplast',
        label: 'Fertilizer instantly dissolved the plant’s cellulose cell walls',
        isCorrect: false,
        feedback: 'Cellulose walls remain intact; two-hour wilting comes from losing internal water pressure against those walls.',
      },
      {
        id: 'wall-block',
        label: 'Salt glued the outer cell walls shut so neither water nor air could move',
        isCorrect: false,
        feedback: 'Cellulose walls stay porous; it is the living plasma membrane that experiences the reversed osmotic gradient.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Gravimetric Osmometry & Aquaporin Physiology',
      whatItEstablishes: 'Weighing replicate tissue cores and probing single cells directly confirm passive water movement toward higher solute concentrations.',
      whatRemainsUncertain: 'How plants rapidly open and close aquaporin water channels during sudden drought or chilling is still actively studied.',
      analogyLimit: 'Calling a membrane a "kitchen sieve" misses how aquaporin channels pass water single-file via hydrogen bonds while repelling charged ions.',
      sources: [
        {
          citation: 'Taiz, L., Zeiger, E., Møller, I. M., & Murphy, A. (2015). Plant Physiology and Development, 6th ed., Ch. 3: Water and Plant Cells.',
          institutionOrJournal: 'Oxford University Press',
          url: 'https://global.oup.com/academic/product/plant-physiology-and-development-9781605352558',
        },
        {
          citation: 'Agre, P. (2004). Aquaporin Water Channels (Nobel Lecture).',
          institutionOrJournal: 'Nobel Prize in Chemistry',
          url: 'https://www.nobelprize.org/prizes/chemistry/2003/agre/lecture/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Solutions & Molarity',
        bridgeTitle: 'Concentration Gradients Drive Osmosis',
        explanation: 'Osmotic water flow across living root membranes obeys the exact molarity principles studied in solution chemistry.',
        targetLessonId: 'chem-c-5-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-3',
    unitId: 'bio-u1',
    courseCode: 'B1.3',
    title: 'Why Cells Stay Microscopic',
    subtitle: 'Surface-area-to-volume geometry and how folded membranes beat the diffusion bottleneck',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-2 · Geometry & Diffusion',
    centralQuestion: 'Why is a blue whale built from quadrillions of microscopic cells instead of one giant whale-sized cell?',
    interactionSummary: 'Inspect cubic cell scaling from 1× to 4× width and see why internal volume outgrows outer supply membrane.',
    observableOutcome: 'Compute surface-area-to-volume ratios (6/L) and explain how thin shapes, vacuoles, and folded organelles beat diffusion delays.',
    prerequisiteIds: ['bio-c-1-2'],
    prerequisites: ['Membrane transport and cell sizes (B1.1–B1.2)'],
    learningObjectives: [
      'Compute surface area (6L²), volume (L³), and SA/V ratio (6/L) for model cells',
      'Explain why diffusion time grows with distance squared (t ∝ x²), starving oversized spheres',
      'Identify shapes (flat discs, branching neurons, microvilli, central vacuoles) that keep diffusion paths short',
    ],
    investigateTitle: 'Inspect the Geometry Trap of Growing Larger',
    investigatePrompt:
      'Tap each cube model below. As width `L` quadruples from `1` to `4`, watch how hungry interior volume outpaces the outer {{term:surface-area-to-volume|surface-area-to-volume}} supply membrane.',
    investigateCallout:
      'Quadrupling cell width multiplies metabolic volume by `64×` (`4³`) while outer membrane area grows only `16×` (`4²`)—slashing supply-per-unit-volume to one quarter!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'sa-volume-svg',
      specimenTitle: 'Surface-Area-to-Volume Scaling in Living Cells',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Geometric Model: L = 1 µm, 2 µm, 4 µm',
      caption: 'Idealized cubic cells showing why growing organisms divide into many small cells.',
      hotspots: [
        {
          id: 'c1',
          label: 'Small Cell (L = 1)',
          xPct: 14,
          yPct: 50,
          scaleNote: 'SA = 6, V = 1 → SA/V = 6.0',
          observation: 'Every point inside sits within 0.5 µm of the membrane; oxygen arrives in ~1 millisecond.',
          biologicalRole: 'Matches fast-dividing bacteria with rapid nutrient exchange.',
        },
        {
          id: 'c2',
          label: 'Medium Cell (L = 2)',
          xPct: 45,
          yPct: 50,
          scaleNote: 'SA = 24, V = 8 → SA/V = 3.0',
          observation: 'Doubling width cuts SA/V in half and quadruples diffusion time to the center.',
          biologicalRole: 'Still rapid enough for small single-celled eukaryotes.',
        },
        {
          id: 'c4',
          label: 'Oversized Cell (L = 4)',
          xPct: 78,
          yPct: 50,
          scaleNote: 'SA = 96, V = 64 → SA/V = 1.5',
          observation: 'Center sits 4× deeper while 64× more cytoplasm demands oxygen and vents waste.',
          biologicalRole: 'Large cells survive only by dividing, flattening, folding membranes, or filling the middle with a water vacuole.',
        },
      ],
      analogyLimit:
        'Real cells rarely stay plain cubes—neurons stretch into thin wires, red blood cells flatten into discs, and intestinal cells sprout thousands of tiny finger-like folds (microvilli).',
    },
    explainTitle: 'The Square–Cube Law and Folded Membranes',
    explainPrompt:
      'Area grows as `L²` while volume grows as `L³`, and random molecular diffusion time grows with distance squared (`t ∝ x²`). Large organisms stay alive by keeping individual cells tiny and folding membranes inside.',
    formulaEquation: 'SA / V = 6L² / L³ = 6 / L',
    formulaCaption: 'For a cube of side `L`, {{term:surface-area-to-volume|SA/V}} drops inversely with `L` while diffusion delay climbs as `L²`.',
    workedExample: {
      title: 'Diffusion Across 1 µm vs. 1 mm',
      problem: 'Small molecules cross 1 µm of cytoplasm in ~1 millisecond (0.001 s). Since diffusion time scales with distance squared (x²), how long would pure diffusion take across 1,000 µm (1 mm)?',
      steps: [
        { expression: 'Distance ratio = 1,000 µm / 1 µm = 1,000×', explanation: '1 millimeter is 1,000 times wider than a 1 µm bacterium.' },
        { expression: 'Time = 0.001 s × (1,000)² = 1,000 s ≈ 17 minutes!', explanation: 'Waiting 17 minutes for oxygen to reach the middle of one cell would suffocate active tissue.' },
      ],
      takeaway: 'Diffusion is lightning-fast across micrometers and painfully slow across millimeters—explaining both microscopic cells and blood vessels.',
    },
    professorNoteTitle: 'Why Organelles Pack Folded Sheets Inside',
    professorNoteFormula: 't_diffusion ≈ x² / (2D)',
    professorNoteBody:
      'Fick’s diffusion law shows that nutrient delivery depends on membrane area and short travel paths. Eukaryotic cells beat their smaller outer SA/V ratio by packing huge folded membrane sheets indoors—mitochondrial folds (cristae), chloroplast light-catching discs (thylakoids), and endoplasmic reticulum—while protein motors carry cargo actively along internal protein tracks (the cytoskeleton).',
    professorNoteValidity:
      'Applies to passive random-walk diffusion; active cytoplasmic streaming in plant cells and blood circulation bypass the x² delay.',
    practiceTitle: 'Compute the SA:V Ratio of a 3 µm Cube Cell',
    practicePrompt:
      'An idealized cube-shaped cell has side length `L = 3 µm`. Using `SA = 6L²` and `V = L³` (so `SA/V = 6 / L`), what is its **surface-area-to-volume ratio** in `µm⁻¹`?',
    mathInput: {
      prompt: 'Enter SA / V for a cube of side L = 3 µm:',
      correctAnswer: 2,
      tolerance: 0.05,
      unit: 'µm⁻¹',
      hint: 'Surface area is 6 × 3² = 54 µm² and volume is 3³ = 27 µm³ (or divide 6 ÷ 3 directly).',
      explanation: 'Right on! SA = 6(9) = 54 µm² and V = 27 µm³, so SA/V = 54 / 27 = 2 µm⁻¹.',
      misconceptions: [
        { value: '54', feedback: '54 µm² is the surface area alone—divide by the volume (27 µm³) to get SA/V!' },
        { value: '27', feedback: '27 µm³ is the volume alone—compute SA ÷ V = 54 ÷ 27!' },
      ],
    },
    quizTitle: 'How a 50 µm Plant Cell Stays Well Supplied',
    quizPrompt: 'A mature maple leaf cell is 25× wider than a bacterium, yet its chloroplasts exchange CO₂ and O₂ rapidly.',
    quizQuestion: 'Which structural feature keeps diffusion paths short inside a large mature plant cell?',
    quizOptions: [
      {
        id: 'vacuole',
        label: 'A large central water vacuole presses active cytoplasm and chloroplasts into a thin rim right next to the outer membrane',
        isCorrect: true,
        feedback: 'Correct! Filling ~80% of the center with water keeps busy organelles within a couple of micrometers of outside air spaces.',
      },
      {
        id: 'wall-pump',
        label: 'The dead cellulose wall uses ATP motors to pump oxygen inward',
        isCorrect: false,
        feedback: 'Cellulose walls are non-living carbohydrate fibers with zero ATP pumps; gases cross them by passive diffusion.',
      },
      {
        id: 'no-resp',
        label: 'Plant cells stop breathing oxygen completely once they mature',
        isCorrect: false,
        feedback: 'Living plant cells respire continuously day and night and need rapid gas exchange during daylight photosynthesis.',
      },
      {
        id: 'dissolve-mem',
        label: 'Mature leaf cells dissolve their plasma membranes so gases move freely',
        isCorrect: false,
        feedback: 'Dissolving the plasma membrane destroys ion gradients and kills the cell immediately.',
      },
    ],
    howWeKnow: {
      dataKind: 'scientific-reconstruction',
      dataLabel: 'Diffusion Biophysics & 3D Electron Tomography',
      whatItEstablishes: 'Fluorescent tracer tracking and 3D electron tomography directly measure intracellular diffusion speeds and folded organelle membrane areas.',
      whatRemainsUncertain: 'How dense molecular crowding inside living cytoplasm slows bulky protein complexes compared to small ions remains actively researched.',
      analogyLimit: 'Cytoplasm is not plain water—it is a bustling gel ~25% packed with proteins and RNA that slows large molecules.',
      sources: [
        {
          citation: 'Milo, R. & Phillips, R. (2015). Cell Biology by the Numbers: What are the time scales for diffusion in cells?',
          institutionOrJournal: 'Garland Science / BioNumbers',
          url: 'https://book.bionumbers.org/what-are-the-time-scales-for-diffusion-in-cells/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Scaling Laws & Heat Transfer',
        bridgeTitle: 'Geometry Governs Both Cells and Warm-Blooded Animals',
        explanation: 'The exact 6/L surface-to-volume law that limits cell size also explains why tiny shrews and hummingbirds lose body heat much faster than bears.',
        targetLessonId: 'phys-c-4-4',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-4',
    unitId: 'bio-u1',
    courseCode: 'B1.4',
    badgeLabel: 'Mystery Case',
    title: 'The Pond Protist That Never Bursts',
    subtitle: 'Why a wall-less freshwater Paramecium survives pure pond water—and how one experiment settles why',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-3 · Experimental Design',
    centralQuestion: 'A single-celled Paramecium swims in dilute pond water with no rigid cell wall—why doesn’t osmosis burst it, and what test separates two competing explanations?',
    interactionSummary: 'Inspect a wall-less pond microbe with a pulsing vacuole, compare competing hypotheses, and pick the decisive salinity-shift test.',
    observableOutcome: 'Evaluate competing hypotheses when a snapshot fits both, and use salinity-shift data to identify active osmoregulation.',
    prerequisiteIds: ['bio-c-1-2', 'bio-c-1-3'],
    prerequisites: ['Osmosis and cell walls (B1.1–B1.3)'],
    learningObjectives: [
      'Recognize when a single observation leaves two biological explanations viable',
      'Contrast a waterproof-membrane hypothesis against an ATP-driven osmotic bilge-pump hypothesis',
      'Calculate vacuole pumping totals and predict what happens when salinity or ATP changes',
    ],
    investigateTitle: 'Investigate the Wall-Less Pond Microbe',
    investigatePrompt:
      'A freshwater *Paramecium* has no cell wall, yet never bursts in pond water while a star-shaped clear sac pulses every ~8 seconds. Inspect the specimen, then switch to **Test Hypotheses** to separate two explanations for {{term:cell-membrane-osmosis|osmoregulation}}!',
    investigateCallout:
      'When two stories both fit one snapshot, change the suspected cause: raising outside salt shrinks the inward water leak and immediately slows an osmotic pump!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'paramecium-svg',
      specimenTitle: 'Freshwater Paramecium Osmoregulation Puzzle',
      dataKind: 'direct-measurement',
      scaleLabel: '400× Pond Micrograph · ~200 µm Single-Celled Eukaryote',
      caption: 'Wall-less freshwater protist surviving in dilute pond water while an internal contractile vacuole pulses every ~8 s.',
      hotspots: [
        {
          id: 'wall-free',
          label: 'Flexible Membrane (No Wall)',
          xPct: 85,
          yPct: 27,
          scaleNote: 'No cellulose or chitin box',
          observation: 'Bends smoothly past pond debris with no rigid outer wall to resist swelling.',
          biologicalRole: 'Without an active water exit, inward osmosis would rupture the membrane in minutes.',
        },
        {
          id: 'pulse',
          label: 'Pulsing Contractile Vacuole',
          xPct: 14,
          yPct: 68,
          scaleNote: 'Contracts ~7.5 times/min in pond water',
          observation: 'Radial canals fill a clear sphere that snaps shut against the membrane pore.',
          biologicalRole: 'Either bails out leaking pond water OR circulates internal nutrients.',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A and Hypothesis B fit the initial pond sighting. Pick one, then run the follow-up observation that cleanly separates them.',
      explanations: [
        {
          id: 'active-bail',
          label: 'Hypothesis A: Osmotic bilge pump — water leaks in by osmosis and the vacuole bails it out',
          summary: 'Predicts contractions will SLOW DOWN in slightly saltier water because less water leaks inward.',
          consistentWithInitialData: true,
        },
        {
          id: 'waterproof',
          label: 'Hypothesis B: Waterproof membrane — no water leaks in; the vacuole mixes internal food',
          summary: 'Predicts contraction rate will STAY THE SAME when outside salt rises slightly.',
          consistentWithInitialData: true,
        },
        {
          id: 'rigid-wood',
          label: 'Hypothesis C: Hidden rigid cellulose wall prevents swelling',
          summary: 'Ruled out immediately because the cell bends flexibly around obstacles.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'salinity-shift',
          label: 'Move cells into 0%, 0.2%, and 0.5% NaCl solutions and count contractions/min',
          whatItMeasures: 'Pumping rate as the inward osmotic gradient shrinks.',
          observedOutcome: 'Pumping drops from 7.5/min in pond water to 2.1/min in 0.2% NaCl and ~0/min in 0.5% NaCl!',
          distinguishes: true,
          interpretation: 'Decisive! Slowing down as outside salt rises proves the vacuole bails incoming osmotic water (Hypothesis A).',
        },
        {
          id: 'count-more',
          label: 'Watch the same cell in unchanged pond water for 20 more minutes',
          whatItMeasures: 'Baseline stability.',
          observedOutcome: 'Keeps pulsing ~7.5 times/min.',
          distinguishes: false,
          interpretation: 'Both Hypothesis A and B predict steady pulsing if pond water never changes.',
        },
        {
          id: 'stain-dead',
          label: 'Fix and stain dead cells with iodine to view nuclei',
          whatItMeasures: 'Static nuclear shape.',
          observedOutcome: 'Shows large and small nuclei.',
          distinguishes: false,
          interpretation: 'Dead cells cannot reveal live water pumping.',
        },
      ],
      analogyLimit:
        'Unlike a mechanical piston, the contractile vacuole never grabs water directly—proton pumps load ions into the sac so water follows by osmosis before pore expulsion.',
    },
    explainTitle: 'Testing Causes by Changing the Gradient',
    explainPrompt:
      'Strong experimental design asks where two plausible ideas disagree: lowering the osmotic gap between pond and cytoplasm immediately cuts the workload on an active water-bailing organelle.',
    formulaEquation: 'Steady Volume: Water In (osmosis) = Water Expelled (rate × drop volume)',
    formulaCaption: 'In dilute pond water, a *Paramecium* bails out a volume of water equal to its entire body roughly every 15 minutes using {{term:enzyme-atp|ATP}} (the cell’s chemical energy fuel).',
    workedExample: {
      title: 'Comparing Pond Water vs. Brackish Water Pumping',
      problem: 'A Paramecium contracts its vacuole 7.6 times/min in pond water and 1.9 times/min in mildly salty 40 millimolar (mM) NaCl. By what factor did its water-bailing rate drop?',
      steps: [
        { expression: 'Ratio = 7.6 / 1.9 = 4.0× slower', explanation: 'Divide pond rate by brackish rate.' },
        { expression: 'Smaller salt gap → 4× less inward osmosis → 4× less ATP spent bailing', explanation: 'Directly links pumping effort to osmotic water entry.' },
      ],
      takeaway: 'Varying the suspected physical driver turns passive watching into a decisive cause-and-effect experiment.',
    },
    professorNoteTitle: 'Strong Inference in Experimental Biology',
    professorNoteFormula: 'J_net = J_osmotic,in − J_vacuole,out = 0',
    professorNoteBody:
      'Biologist John Platt called this habit "strong inference": list every hypothesis that fits what you see so far, then design one clean test where two rivals predict opposite results. Ion-pump blockers confirm the mechanism—proton pumps pack ions into the vacuole canals so water flows in passively before the sac squeezes shut.',
    professorNoteValidity:
      'Steady balance holds in freshwater and mild salt; sudden transfer into concentrated seawater shrivels freshwater protists rapidly.',
    practiceTitle: 'Count Vacuole Expulsions Over 10 Minutes',
    practicePrompt:
      'In fresh pond water, a *Paramecium*’s contractile vacuole pulses steadily at `7.5 contractions per minute`. How many total contractions does that single cell perform over `10 minutes` to avoid bursting?',
    mathInput: {
      prompt: 'Enter total contractions in 10 minutes:',
      correctAnswer: 75,
      tolerance: 0.1,
      unit: 'contractions',
      hint: 'Multiply 7.5 contractions/minute by 10 minutes.',
      explanation: 'Exactly—75 active expulsions in just 10 minutes, running nonstop for the microbe’s entire life!',
      misconceptions: [
        { value: '0.75', feedback: 'Multiply 7.5 by 10 minutes instead of dividing!' },
      ],
    },
    quizTitle: 'Predict What Happens If ATP Production Stops',
    quizPrompt: 'Suppose you add a harmless-to-membranes chemical that temporarily pauses ATP energy production inside a pond-water Paramecium.',
    quizQuestion: 'Under Hypothesis A (active osmotic bailing), what happens over the next 15 minutes?',
    quizOptions: [
      {
        id: 'shrink',
        label: 'The cell shrivels up because pond water pulls water outward',
        isCorrect: false,
        feedback: 'Fresh pond water is much less salty than cytoplasm, so passive osmosis pushes water inward, not outward.',
      },
      {
        id: 'swell-burst',
        label: 'Vacuole pumping stops while passive water entry continues, causing the cell to swell and burst',
        isCorrect: true,
        feedback: 'Correct! Passive inward osmosis needs zero ATP, whereas bailing water out requires ATP-driven ion pumps.',
      },
      {
        id: 'grow-wall',
        label: 'The cell builds a woody cellulose wall in seconds to protect itself',
        isCorrect: false,
        feedback: 'Paramecia lack plant cell-wall genes and could not build polymers without ATP anyway.',
      },
      {
        id: 'faster',
        label: 'The contractile vacuole beats twice as fast without ATP',
        isCorrect: false,
        feedback: 'Active ion pumping stops when ATP runs out, halting vacuole contractions.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Protist Osmoregulation Microscopy',
      whatItEstablishes: 'Salinity-step experiments and proton-pump inhibitors confirm that contractile vacuoles bail water in direct proportion to inward osmotic gradients.',
      whatRemainsUncertain: 'How stretch-sensitive proteins detect that the vacuole is full and trigger pore opening is still being mapped.',
      analogyLimit: 'No biological pump grabs H₂O molecules one by one—cells always pump ions first and let water follow by osmosis.',
      sources: [
        {
          citation: 'Allen, R. D. & Naitoh, Y. (2002). Osmoregulation and contractile vacuoles of protozoa.',
          institutionOrJournal: 'International Review of Cytology / PubMed',
          url: 'https://pubmed.ncbi.nlm.nih.gov/12088196/',
        },
        {
          citation: 'Platt, J. R. (1964). Strong Inference.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.146.3642.347',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Homeostasis & Negative Feedback',
        bridgeTitle: 'Water Balance From One Cell to Human Kidneys',
        explanation: 'A pond Paramecium defends internal water balance using the same feedback logic your kidneys scale up across two million nephrons.',
        targetLessonId: 'bio-c-6-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-5',
    unitId: 'bio-u1',
    courseCode: 'B1.5',
    title: 'Crisp Lettuce & Living Leaf Cells at 400×',
    subtitle: 'Connecting kitchen-counter crunch to pressurized vacuoles and cell walls under a microscope',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-2 · Micrograph Observation',
    centralQuestion: 'Why does soaking limp celery or lettuce in cold tap water restore its snap in 20 minutes, and what do you see inside one living leaf cell at 400×?',
    interactionSummary: 'Inspect a 400× brightfield micrograph of living Elodea leaf cells and link turgid vacuoles to crisp produce.',
    observableOutcome: 'Identify walls, chloroplasts, and central vacuoles in a real micrograph and compute compound microscope magnification.',
    prerequisiteIds: ['bio-c-1-4'],
    prerequisites: ['Cell boundaries and osmosis (B1.1–B1.4)'],
    learningObjectives: [
      'Locate cell walls, marginal chloroplasts, and the clear central vacuole in a 400× leaf micrograph',
      'Connect macroscopic crunch vs. wilting to microscopic turgor pressure inside millions of walled cells',
      'Compute total compound microscope magnification from eyepiece and objective lenses',
    ],
    investigateTitle: 'Inspect Living Leaf Cells at 400×',
    investigatePrompt:
      'Tap the four markers on this real micrograph of living *Elodea* freshwater leaf cells. Notice why green chloroplasts hug the edges while the clear center holds {{term:turgor-pressure|turgor pressure}}.',
    investigateCallout:
      'That crisp snap when you bite fresh celery is the sound of thousands of water-pressurized {{term:cell-membrane-osmosis|plant vacuoles}} popping at once!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'plant-cell-micrograph',
      specimenTitle: 'Living Elodea Leaf Cells (Brightfield 400×)',
      dataKind: 'direct-measurement',
      scaleLabel: '10× Eyepiece × 40× Objective = 400× · Cells ~50 µm long',
      caption: 'Unstained living leaf cells showing brick-like cellulose walls, green chloroplasts at the rim, and clear central vacuoles.',
      hotspots: [
        {
          id: 'wall',
          label: 'Cellulose Cell Wall',
          xPct: 35,
          yPct: 48,
          scaleNote: 'Rigid outer frame (~1–2 µm thick)',
          observation: 'Sharp rectangular borders separate neighboring cells like bricks.',
          biologicalRole: 'Holds firm against outward water pressure so leaves stay crisp.',
        },
        {
          id: 'chloroplast',
          label: 'Green Chloroplasts',
          xPct: 54,
          yPct: 38,
          scaleNote: '~5 µm green discs along edges',
          observation: 'Cluster along the outer rim rather than floating in the middle.',
          biologicalRole: 'Capture sunlight to build sugars right next to incoming CO₂.',
        },
        {
          id: 'vacuole',
          label: 'Clear Central Vacuole',
          xPct: 62,
          yPct: 56,
          scaleNote: 'Fills ~80% of cell interior',
          observation: 'Looks bright and clear because it holds water and dissolved salts.',
          biologicalRole: 'Hydraulic water tank—drains when greens wilt, refills in cold tap water.',
        },
        {
          id: 'junction',
          label: 'Pectin Wall Junction',
          xPct: 76,
          yPct: 28,
          scaleNote: 'Sticky pectin layer glues neighbor walls',
          observation: 'Neighboring pressurized boxes lock tightly together via a sticky pectin layer (middle lamella).',
          biologicalRole: 'Turns millions of tiny water balloons into one stiff, snappy leaf stalk.',
        },
      ],
      dailyLifePrompt:
        'Kitchen check: soak one limp carrot strip in cold tap water and a matching strip in salted water for 25 minutes—tap water restores stiffness while salt water makes it bendy!',
      analogyLimit:
        'Unlike a sealed water balloon in a cardboard box, living plant cells remodel their walls as they grow and link cytoplasm to neighbors via tiny tunnels (plasmodesmata).',
    },
    explainTitle: 'From Microscope Optics to Kitchen Crunch',
    explainPrompt:
      'Compound light microscopes multiply objective and eyepiece lenses to reveal individual ~50 µm cells—showing why intact membranes are required to pressurize crisp greens.',
    formulaEquation: 'M_total = M_eyepiece × M_objective',
    formulaCaption: 'A `10×` eyepiece paired with a `40×` objective magnifies widths `400×`, making a `50 µm` cell appear `20 mm` (`2 cm`) wide while {{term:turgor-pressure|turgor}} presses outward at `5–10 atm`.',
    workedExample: {
      title: 'Why Salted Salad Dressing Wilts Greens',
      problem: 'Tossing crisp spinach with salty vinaigrette 30 minutes early leaves a limp pile in a puddle of liquid. Trace what happened at 400× scale.',
      steps: [
        { expression: 'Salty film outside > vacuole sap inside', explanation: 'Dissolved salt and vinegar make the leaf-surface droplet much more concentrated than cell vacuoles.' },
        { expression: 'Water exits vacuoles → turgor drops to 0 → leaves sag', explanation: 'Cells stay alive, which is why rinsing and chilling plain wilted greens revives them.' },
      ],
      takeaway: 'Tossing salad right before serving is everyday cellular osmosis in action.',
    },
    professorNoteTitle: 'Why Frozen or Boiled Greens Never Re-Crisp',
    professorNoteFormula: 'Intact Membrane → Turgor > 0  |  Ruptured Membrane → Turgor = 0',
    professorNoteBody:
      'Cold tap water revives wilted raw lettuce because its oily plasma membranes are still intact and hold dissolved salts inside the vacuole. Boiling above 60 °C melts lipid membranes and softens pectin glue, while slow freezing grows sharp ice crystals that puncture membranes—once punctured, solutes leak out and water can never pressurize the cell again.',
    professorNoteValidity:
      'Applies to raw non-woody plant tissues; woody bark and nutshells stay stiff via dead lignin polymers even when dry.',
    practiceTitle: 'Calculate Total Microscope Magnification',
    practicePrompt:
      'To photograph these *Elodea* leaf cells, a student looks through a `10×` eyepiece lens combined with a `40×` high-dry objective lens. What is the **total magnification**?',
    mathInput: {
      prompt: 'Enter total magnification:',
      correctAnswer: 400,
      tolerance: 0.1,
      unit: '×',
      hint: 'Multiply eyepiece magnification (10) by objective magnification (40).',
      explanation: 'Correct! 10× × 40× = 400× total linear magnification.',
      misconceptions: [
        { value: '50', feedback: 'Optical lenses in series multiply (10 × 40) rather than adding (10 + 40)!' },
      ],
    },
    quizTitle: 'Frozen Spinach vs. Fresh Wilted Spinach',
    quizPrompt: 'Limp fresh spinach revives in ice water in 20 minutes, whereas thawed frozen spinach stays limp forever even in ice water.',
    quizQuestion: 'What microscopic change keeps thawed frozen spinach from regaining crunch?',
    quizOptions: [
      {
        id: 'rupture',
        label: 'Ice crystals punctured the plasma and vacuole membranes, so cells leak solutes and cannot rebuild turgor pressure',
        isCorrect: true,
        feedback: 'Correct! Osmotic swelling requires intact selectively permeable membranes; punctured cells cannot trap solutes or hold pressure.',
      },
      {
        id: 'sugar',
        label: 'Freezing turned cellulose cell walls into liquid sugar',
        isCorrect: false,
        feedback: 'Cellulose fibers survive freezing intact; it is the delicate lipid membranes inside that tear.',
      },
      {
        id: 'water-memory',
        label: 'Water molecules lose the ability to cross membranes once frozen',
        isCorrect: false,
        feedback: 'Thawed H₂O molecules are unchanged; the leaf’s torn membranes lost their selective barrier.',
      },
      {
        id: 'chloroplast-only',
        label: 'Freezing erased the green color, and only green pigments hold water',
        isCorrect: false,
        feedback: 'Thawed spinach is still bright green! Clear central vacuoles and membranes—not chlorophyll—generate turgor.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Brightfield Microscopy & Cell Pressure Probes',
      whatItEstablishes: 'Micro-capillary pressure probes inserted into single leaf cells measure +0.5 to +1.0 MPa (~5–10 atmospheres) of internal turgor in crisp leaves and 0 after freeze-thaw membrane rupture.',
      whatRemainsUncertain: 'How stretch receptors in plant membranes trigger rapid drought-defense genes is still being mapped.',
      analogyLimit: '2D micrographs look like flat bricks, whereas real leaf cells are 3D pillows surrounded by air channels for gas diffusion.',
      sources: [
        {
          citation: 'Tomos, A. D. & Leigh, R. A. (1999). The pressure probe: A versatile tool in plant cell physiology.',
          institutionOrJournal: 'Annual Review of Plant Physiology',
          url: 'https://www.annualreviews.org/doi/10.1146/annurev.arplant.50.1.447',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Stomatal Guard Cells',
        bridgeTitle: 'Turgor Pressure Also Opens Leaf Pores',
        explanation: 'In Unit 3 you will see how paired guard cells use this exact osmotic swelling trick to bend open microscopic CO₂ valves.',
        targetLessonId: 'bio-c-3-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-1-6',
    unitId: 'bio-u1',
    courseCode: 'B1.6',
    title: 'Ancient Partners: Mitochondria & Chloroplasts',
    subtitle: 'How engulfed bacteria became the permanent powerhouses and solar panels inside complex cells',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-2 · Endosymbiosis & Organelle Evolution',
    centralQuestion: 'Why do mitochondria and chloroplasts carry their own circular bacterial DNA, bacterial-sized ribosomes, and double membranes inside your cells and plant cells?',
    interactionSummary: 'Inspect organelle clues across free-living bacteria, mitochondria, and chloroplasts to trace the evolutionary partnership of endosymbiosis.',
    observableOutcome: 'Explain the structural and genetic evidence that mitochondria and chloroplasts evolved from engulfed bacteria via endosymbiosis.',
    prerequisiteIds: ['bio-c-1-1', 'bio-c-1-5'],
    prerequisites: ['Prokaryotic vs. eukaryotic cells (B1.1) and leaf chloroplasts (B1.5)'],
    learningObjectives: [
      'List four lines of evidence for endosymbiosis: double membranes, circular DNA, bacterial-sized (70S) ribosomes, and pinching division (binary fission)',
      'Explain why animals AND plants have mitochondria (early engulfment) while only algae and plants added chloroplasts later',
      'Compare oxygen-powered ATP yield with mitochondria against oxygen-free sugar splitting (glycolysis) alone',
    ],
    investigateTitle: 'Spot the Bacterial Fingerprints Inside Eukaryotes',
    investigatePrompt:
      'Tap each card below to compare a free-living bacterium against a mitochondrion and a chloroplast for clues of {{term:endosymbiosis|endosymbiosis}}. Why do both organelles divide on their own and build proteins on bacterial-sized {{term:ribosome|ribosomes}}?',
    investigateCallout:
      'Over 1.5 billion years ago, an ancestral host cell swallowed an oxygen-breathing bacterium without digesting it—gaining a 15× jump in {{term:enzyme-atp|ATP}} yield!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'endosymbiosis-svg',
      specimenTitle: 'Clues to Endosymbiosis: Bacteria, Mitochondria & Chloroplasts',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Organelle Scale: ~1–6 µm (Same size as free-living bacteria!)',
      caption: 'Comparing free-living bacteria with the double-membraned mitochondria and chloroplasts inside eukaryotic cells.',
      hotspots: [
        {
          id: 'free-bact',
          label: 'Free-Living Ancestor Clue',
          xPct: 17,
          yPct: 50,
          scaleNote: '~2 µm · circular DNA · 70S ribosomes',
          observation: 'Free-living bacteria carry naked circular DNA rings, smaller bacterial-sized (70S) protein-building ribosomes, and divide by pinching in two (binary fission).',
          biologicalRole: 'Matches the exact size, ribosome type, and DNA ring still found inside mitochondria and chloroplasts today!',
        },
        {
          id: 'mito-both',
          label: 'Mitochondria (Animals & Plants)',
          xPct: 50,
          yPct: 50,
          scaleNote: '~2 µm · double membrane · own DNA',
          observation: 'Present in yeast, maple leaves, AND robins: the inner folded membrane matches bacterial lipids while the outer membrane came from the host wrapper.',
          biologicalRole: 'Shows mitochondria joined FIRST, before fungi, plants, and animals split apart.',
        },
        {
          id: 'chloro-plant',
          label: 'Chloroplasts (Plants & Algae)',
          xPct: 83,
          yPct: 50,
          scaleNote: '~5 µm · cyanobacterial DNA match',
          observation: 'Double-membraned solar organelles with stacked light-catching discs whose circular DNA groups directly inside photosynthetic cyanobacteria.',
          biologicalRole: 'Joined LATER in a lineage that already had mitochondria—giving plants BOTH organelles!',
        },
      ],
      analogyLimit:
        'Modern mitochondria can no longer live alone outside a cell because over a billion years most of their original genes moved into the host cell’s nucleus.',
    },
    explainTitle: 'Two Mergers That Built Complex Life',
    explainPrompt:
      'Lynn Margulis championed the {{term:endosymbiosis|endosymbiotic theory}} in 1967—once doubted, then proved beyond doubt when DNA sequencing showed mitochondrial and chloroplast DNA match bacteria rather than the cell’s own nucleus!',
    formulaEquation: 'Host + Aerobic Bacterium → All Eukaryotes  ⟶  + Cyanobacterium → Plants',
    formulaCaption: 'Serial {{term:endosymbiosis|endosymbiosis}} explains why plant cells carry BOTH mitochondria and chloroplasts while animal and fungal cells carry mitochondria only.',
    workedExample: {
      title: 'Why Double Membranes Tell an Engulfment Story',
      problem: 'When an ancestral host cell engulfed a bacterium inside a food vesicle without digesting it, how many lipid bilayers ended up wrapping the new organelle?',
      steps: [
        { expression: 'Inner membrane = bacterium’s original plasma membrane', explanation: 'Contains bacterial cardiolipin lipids and ATP-making electron chains.' },
        { expression: 'Outer membrane = host cell’s engulfing vesicle wrapper → 2 membranes total', explanation: '1 + 1 = 2 concentric membranes, still visible in electron micrographs today!' },
      ],
      takeaway: 'Every breath of oxygen you take feeds ancient bacterial partners humming inside trillions of your cells.',
    },
    professorNoteTitle: 'How DNA Sequencing Sealed the Case',
    professorNoteFormula: '70S Organelle Ribosomes (smaller) ≠ 80S Cytosol Ribosomes (larger)',
    professorNoteBody:
      'Beyond double membranes and ~2 µm size, molecular genetics clinched endosymbiosis: mitochondria and chloroplasts replicate by bacterial-style pinching (binary fission), carry circular DNA without protein packaging spools (histones), and build proteins on smaller bacterial-sized 70S {{term:ribosome|ribosomes}}—even sensitive to antibiotics that leave larger 80S host ribosomes untouched! DNA family trees place mitochondria inside Alphaproteobacteria and chloroplasts inside Cyanobacteria.',
    professorNoteValidity:
      'Over evolutionary time, ~95% of ancestral endosymbiont genes transferred to the host nucleus, leaving compact organelle genomes of ~16,000–160,000 DNA letters (16–160 kb).',
    practiceTitle: 'Compare Energy Yield After the Mitochondrial Merger',
    practicePrompt:
      'Splitting one glucose molecule without oxygen in the cytosol yields just `2 ATP`, whereas passing its products into oxygen-breathing mitochondria yields roughly `30 ATP`. How many **times more ATP** per glucose did the cell gain from its mitochondrial partner?',
    mathInput: {
      prompt: 'Enter the ATP yield multiplier (30 ÷ 2):',
      correctAnswer: 15,
      tolerance: 0.1,
      unit: '×',
      hint: 'Divide 30 ATP (with mitochondria) by 2 ATP (without mitochondria).',
      explanation: '15× more usable ATP from every single glucose molecule—the energy windfall that powered large, active multicellular plants and animals!',
      misconceptions: [
        { value: '28', feedback: '28 ATP is the difference (30 − 2); divide 30 by 2 to find how many times greater!' },
      ],
    },
    quizTitle: 'Check Which Cells Carry Mitochondria',
    quizPrompt: 'A student writes: "Animal cells use mitochondria to make ATP, whereas green plant cells have chloroplasts instead of mitochondria."',
    quizQuestion: 'What is flawed about the student’s statement?',
    quizOptions: [
      {
        id: 'plants-have-both',
        label: 'Plant cells have BOTH chloroplasts and mitochondria—chloroplasts make sugars in light, and mitochondria make ATP day and night (especially in roots and at night)',
        isCorrect: true,
        feedback: 'Correct! Mitochondria joined the ancestor of all eukaryotes first; plants added chloroplasts later and still rely on mitochondria 24/7.',
      },
      {
        id: 'animals-chloro',
        label: 'Animal cells also contain green chloroplasts hidden inside their nuclei',
        isCorrect: false,
        feedback: 'Vertebrate and most animal cells never inherited chloroplasts and must eat organic food.',
      },
      {
        id: 'neither-dna',
        label: 'Neither mitochondria nor chloroplasts contain any DNA or membranes',
        isCorrect: false,
        feedback: 'Both organelles carry double membranes and their own circular bacterial-like DNA.',
      },
      {
        id: 'bacteria-both',
        label: 'Bacteria contain both nuclei and mitochondria inside them',
        isCorrect: false,
        feedback: 'Bacteria are prokaryotes (~2 µm) with no nucleus or membrane-bound organelles; mitochondria descended from bacteria.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'DNA Family Trees (Phylogenomics) & Cryo-Electron Microscopy',
      whatItEstablishes: 'Sequencing {{term:ribosome|ribosomal}} RNA genes (Woese, Gray, Doolittle) and high-resolution electron microscopy prove mitochondria and chloroplasts are domesticated bacteria.',
      whatRemainsUncertain: 'Whether the host cell was already a complex archaeon before or during mitochondrial entry remains actively researched via deep-sea Asgard archaea.',
      analogyLimit: 'Calling mitochondria "roommates" understates their integration—neither human cells nor their mitochondria can survive independently today.',
      sources: [
        {
          citation: 'Sagan (Margulis), L. (1967). On the origin of mitosing cells.',
          institutionOrJournal: 'Journal of Theoretical Biology',
          url: 'https://www.sciencedirect.com/science/article/pii/0022519367900793',
        },
        {
          citation: 'Archibald, J. M. (2015). Endosymbiosis and Eukaryotic Cell Evolution.',
          institutionOrJournal: 'Current Biology',
          url: 'https://www.cell.com/current-biology/fulltext/S0960-9822(15)00928-8',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Enzymes & ATP Currency',
        bridgeTitle: 'Next Stop: How ATP Powers Every Cell Machine',
        explanation: 'Now that you know where mitochondria and chloroplasts came from, Unit 2 opens up how enzymes and ATP run living chemistry.',
        targetLessonId: 'bio-c-2-1',
      },
    ],
  }),
];
