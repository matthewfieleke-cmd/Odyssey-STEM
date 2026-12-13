import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

export const MODULE_5_GROWTH_DEVELOPMENT: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-5-1',
    unitId: 'bio-u5',
    courseCode: 'B5.1',
    title: 'How One Egg Knows Front From Back',
    subtitle: 'Chemical concentration gradients (morphogens) and positional information that sculpt an embryo',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-4 · Developmental Biology',
    centralQuestion:
      'A fertilized robin egg starts as one single cell—when it divides into thousands of identical-DNA cells, how does each cell know whether to become a beak, a wing, or a tail feather?',
    interactionSummary:
      'Inspect morphogen concentration gradients turning on sharp body-plan gene thresholds across an embryo and growing shoot.',
    observableOutcome:
      'Explain how smoothly varying chemical concentration gradients activate sharp, distinct gene-expression zones without a central controller.',
    prerequisiteIds: ['bio-c-4-2'],
    prerequisites: ['Differential gene expression via transcription factors (B4.3)'],
    learningObjectives: [
      'Explain how a diffusing chemical signal (morphogen) gives cells positional coordinates along a body axis',
      'Show how threshold binding affinities turn a smooth gradient into crisp tissue boundaries (French-flag model)',
      'Recognize shared developmental toolkit genes (like Hox genes) patterning body axes across diverse animals',
    ],
    investigateTitle: 'Inspect Positional Signals Across a Developing Axis',
    investigatePrompt:
      'Tap each zone in this {{term:development-tropism|morphogen}} diagram. Cells do not need a tiny architect telling each one where to go—they read the local concentration of a diffusing chemical signal to switch specific {{term:dna|DNA}} genes on or off.',
    investigateCallout:
      'Smooth chemical gradients + sharp DNA binding thresholds = crisp stripes, limbs, and leaf patterns built from identical genomes.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'morphogen-tropism-svg',
      specimenTitle: 'Positional Chemical Gradients & Asymmetric Growth',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Embryonic & Meristematic Scale: ~100 µm – 5 mm',
      caption:
        'Local concentration differences of signaling molecules (morphogens in embryos; auxin in plant shoots) tell identical-DNA cells what fate to adopt.',
      hotspots: [
        {
          id: 'high-zone',
          label: 'High-Signal Source Zone',
          xPct: 26,
          yPct: 48,
          scaleNote: 'Concentration > Threshold 1',
          observation:
            'Cells near the chemical source receive a strong signal, activating low-affinity anterior ("head") or growth-triggering genes.',
          biologicalRole: 'Establishes the primary polarity axis (front vs. back, shoot tip vs. root base).',
        },
        {
          id: 'mid-zone',
          label: 'Intermediate Zone',
          xPct: 50,
          yPct: 54,
          scaleNote: 'Threshold 2 < C < Threshold 1',
          observation:
            'Farther away, dilution lowers signal concentration, switching off Zone 1 genes while turning on Zone 2 ("trunk/thorax") genes.',
          biologicalRole: 'Carves a smooth diffusion gradient into clean, reproducible tissue compartments.',
        },
        {
          id: 'low-zone',
          label: 'Low-Signal Distal Zone',
          xPct: 76,
          yPct: 48,
          scaleNote: 'Concentration < Threshold 2',
          observation:
            'Cells far from the source follow posterior or default gene programs—or elongate differently across opposite sides of a stem.',
          biologicalRole: 'Allows a small toolkit of conserved signaling pathways to sculpt eyes, wings, petals, and roots.',
        },
      ],
      analogyLimit:
        'Lewis Wolpert’s "French flag" gradient model captures threshold reading cleanly, yet real embryos add cross-repressing gene networks that sharpen noisy boundaries.',
    },
    explainTitle: 'Local Rules Generate Global Form',
    explainPrompt:
      'Every complex organism—from a sprouting bean to a songbird—builds itself from the bottom up through self-organizing chemical gradients, cell division, and mechanical folding.',
    formulaEquation: 'C(x) = C₀ · (1/2)^(x / L_half)   (Exponential Morphogen Decay)',
    formulaCaption:
      'As a morphogen diffuses away from its source and slowly breaks down, its concentration halves over each characteristic step L_half.',
    workedExample: {
      title: 'Reading Two Thresholds Along an Embryo Axis',
      problem:
        'A morphogen starts at C₀ = 100 units at x = 0 and halves every 100 µm. Gene A turns on above 50 units; Gene B turns on between 25 and 50 units. Where do the borders sit?',
      steps: [
        {
          expression: 'At x = 100 µm (1 half-length): C = 100 ÷ 2 = 50 units',
          explanation: 'Cells from 0 to 100 µm stay above 50 units and express Gene A.',
        },
        {
          expression: 'At x = 200 µm (2 half-lengths): C = 50 ÷ 2 = 25 units',
          explanation: 'Cells from 100 to 200 µm express Gene B—turning one smooth gradient into crisp body bands.',
        },
      ],
      takeaway: 'Cells never measure millimeters with a ruler; they measure local molecule concentration with receptor proteins.',
    },
    professorNoteTitle: 'Deep Homology: Shared Toolkit Genes Across 600 Million Years',
    professorNoteFormula: 'Hox Cluster Colinearity: 3′ (Anterior) → 5′ (Posterior)',
    professorNoteBody:
      'One of the greatest discoveries of evolutionary developmental biology ("evo-devo") is that fruit flies, mice, robins, and humans all pattern their head-to-tail body axes using the exact same family of Hox transcription factor genes—and trigger eye development with homologous Pax6 regulators. Animal diversity arose largely by rewiring switches around this conserved toolkit.',
    professorNoteValidity:
      'Passive diffusion is supplemented in many tissues by active receptor-mediated transport and cross-inhibiting feedback loops that scale boundaries to embryo size.',
    practiceTitle: 'Calculate Morphogen Concentration Down an Axis',
    practicePrompt:
      'A head-patterning morphogen starts at C₀ = 80 units at the front tip (x = 0) and halves in concentration every 100 µm. What is its concentration at x = 300 µm?',
    mathInput: {
      prompt: 'Enter the morphogen concentration at x = 300 µm (in units):',
      correctAnswer: '10',
      tolerance: 0.01,
      unit: 'units',
      hint: 'Count how many 100 µm half-lengths fit into 300 µm (300 ÷ 100 = 3 halvings), then halve 80 three times: 80 → 40 → 20 → ?',
      explanation:
        'Three 100 µm steps halve C₀ = 80 three times: 80 × (1/2)³ = 80 ÷ 8 = 10 units.',
      misconceptions: [
        {
          value: '20',
          feedback: '20 units is the concentration at x = 200 µm (two halvings). Halve once more to reach x = 300 µm!',
        },
        {
          value: '26.7',
          feedback: 'Rather than dividing 80 by 3, halve the concentration at each 100 µm step: 80 → 40 → 20 → 10.',
        },
      ],
    },
    quizTitle: 'Predict the Result of Moving a Morphogen Source',
    quizPrompt:
      'In a classic chick-wing experiment, researchers graft a tiny bead soaked in the morphogen Sonic hedgehog (normally made only on the pinky side of a limb bud) onto the opposite thumb side too.',
    quizQuestion: 'What limb anatomy develops from having morphogen sources on BOTH sides of the wing bud?',
    quizOptions: [
      {
        id: 'mirror-digits',
        label: 'A mirror-image set of extra digits forms because local cells read the high concentration as a second pinky-side signal',
        isCorrect: true,
        feedback:
          'Correct. Cells respond strictly to local morphogen concentration rather than global coordinates, producing a classic mirror duplication of digits.',
      },
      {
        id: 'no-wing',
        label: 'The embryo deletes the wing completely because two sources cancel each other to zero',
        isCorrect: false,
        feedback:
          'Chemical concentrations add together rather than canceling; adding a second source creates a second high-concentration zone.',
      },
      {
        id: 'dna-rewrite',
        label: 'The bead rewrites the chick’s genome into a mammal genome',
        isCorrect: false,
        feedback:
          'Morphogens alter which existing chick genes switch on—they never mutate or replace DNA sequences.',
      },
      {
        id: 'no-effect',
        label: 'Nothing changes because every cell already memorized its digit number inside the fertilized egg',
        isCorrect: false,
        feedback:
          'Limb bud cells remain responsive to local chemical cues; Saunders & Tickle’s graft experiments proved positional plasticity.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Embryonic Graft Experiments & Fluorescent Morphogen Imaging',
      whatItEstablishes:
        'Classic tissue-grafting experiments (Spemann–Mangold, Saunders & Tickle) and live GFP-tagged Bicoid/Sonic-hedgehog imaging directly confirm concentration-dependent positional gene activation.',
      whatRemainsUncertain:
        'How embryos scale morphogen gradients accurately across naturally varying egg sizes remains an active biophysics research topic.',
      analogyLimit:
        'Saying a morphogen "tells" a cell what to become is shorthand; its local concentration simply shifts receptor binding and transcription factor occupancy.',
      sources: [
        {
          citation: 'Wolpert, L. (1969). Positional information and the spatial pattern of cellular differentiation.',
          institutionOrJournal: 'Journal of Theoretical Biology',
          url: 'https://www.sciencedirect.com/science/article/abs/pii/S0022519369800779',
        },
        {
          citation: 'Carroll, S. B. (2008). Evo-Devo and an Expanding Evolutionary Synthesis.',
          institutionOrJournal: 'Cell',
          url: 'https://www.cell.com/fulltext/S0092-8674(08)00817-9',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Homologous Vertebrate Limbs',
        bridgeTitle: 'Why Hands, Bat Wings & Whale Flippers Share Bones',
        explanation:
          'In Unit 7 you will see how tweaking the timing of these exact limb-bud morphogens reshapes one five-digit plan into hands, wings, and flippers.',
        targetLessonId: 'bio-c-7-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-5-2',
    unitId: 'bio-u5',
    courseCode: 'B5.2',
    title: 'How Plants Bend Toward Light Without Eyes (Auxin)',
    subtitle: 'Recreating Darwin’s and Boysen-Jensen’s controlled tip-cap experiments on plant phototropism',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-3 · Plant Hormones & Controls',
    centralQuestion:
      'Set a bean seedling beside a sunny window and within hours its stem curves smoothly toward the glass—which part senses the light, and which part actually bends?',
    interactionSummary:
      'Predict shoot bending angles across uncovered, clear-cap, opaque-cap, and lower-collar controls, then inspect replicate trial data.',
    observableOutcome:
      'Interpret classic phototropism control experiments to separate light sensing at the shoot tip from auxin-driven elongation on the shaded stem side.',
    prerequisiteIds: ['bio-c-5-1'],
    prerequisites: ['Turgor-driven expansion (B1.2) and chemical gradients (B5.1)'],
    learningObjectives: [
      'Explain why an opaque tip cap halts bending while a clear glass cap bends normally (controlling for cap weight)',
      'Explain why an opaque collar around the bending zone still allows full bending toward light',
      'Connect shaded-side auxin accumulation to cell-wall loosening and faster turgor-driven elongation',
    ],
    investigateTitle: 'Run Darwin’s Tip-Cap & Hormone Barrier Controls',
    investigatePrompt:
      'In 1880 Charles and Francis Darwin tested {{term:development-tropism|phototropism}} across four treatments receiving side light for 6 hours. Predict which shoots bend—and remember how {{term:turgor-pressure|turgor pressure}} stretches plant walls!',
    investigateCallout:
      'Covering only the top 2 mm tip with black foil blinds the whole shoot—even though bending happens lower down! A chemical messenger (auxin) travels down from tip to stem.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'morphogen-tropism-svg',
      experimentTitle: 'Shoot Bending Angle Toward Side Light Across Control Treatments (6 h)',
      dataKind: 'simulated-model',
      dataSourceNote:
        'Simulated phototropism dataset calibrated to Darwin (1880) and Boysen-Jensen (1913) seedling trials (n = 5 shoots per group).',
      question: 'Which pair of results proves that the SHOOT TIP senses light while LOWER STEM CELLS do the bending?',
      predictionOptions: [
        {
          id: 'opaque-tip-stops',
          label: 'Opaque tip cap stops bending (~2°), while clear tip cap (~44°) AND opaque lower-stem collar (~44°) both bend strongly',
          isSupported: true,
          feedback:
            'Supported! Clear cap rules out cap weight, opaque tip proves light sensing happens at the apex, and opaque lower collar proves shaded lower cells bend via a downward signal.',
        },
        {
          id: 'collar-stops',
          label: 'Opaque collar on the lower stem stops bending because bending cells must see light directly',
          isSupported: false,
          feedback:
            'Even when the bending zone wears light-proof foil, the exposed tip still senses light and sends auxin down the shaded flank.',
        },
        {
          id: 'any-cap-stops',
          label: 'Both clear and opaque caps prevent bending because touching the tip injures the plant',
          isSupported: false,
          feedback:
            'Darwin’s transparent glass cap control bent ~44°, proving darkness—not cap weight—stopped the opaque-capped shoots.',
        },
      ],
      metricLabel: 'Stem Curvature Toward Light',
      unit: 'deg',
      treatments: [
        {
          id: 'intact-ctrl',
          label: 'Uncovered Shoot (Control)',
          isControl: true,
          setupSummary: 'Intact seedling lit from the right side for 6 hours.',
          replicates: [42, 48, 45, 51, 44],
          unit: 'deg',
          modelPrediction: 46,
          interpretation: 'Strong curve toward light as shaded-side cells elongate faster than lit-side cells.',
        },
        {
          id: 'clear-cap',
          label: 'Clear Glass Cap on Tip',
          setupSummary: 'Transparent cap over top 2 mm apex; controls for physical cap touch/weight.',
          replicates: [40, 46, 43, 47, 42],
          unit: 'deg',
          modelPrediction: 44,
          interpretation: 'Matches uncovered shoots—physical cap weight does not block bending.',
        },
        {
          id: 'opaque-tip',
          label: 'Opaque Foil Cap on Tip',
          setupSummary: 'Light-proof cap covers only top 2 mm apex; lower stem stays lit.',
          replicates: [1, 3, 0, 4, 2],
          unit: 'deg',
          modelPrediction: 2,
          interpretation: 'Grows nearly straight (~2°)! Blinding the tip blocks the downward bending signal.',
        },
        {
          id: 'opaque-collar',
          label: 'Opaque Collar on Lower Stem',
          setupSummary: 'Tip stays exposed to side light; lower bending zone wrapped in foil.',
          replicates: [41, 45, 43, 48, 44],
          unit: 'deg',
          modelPrediction: 44,
          interpretation: 'Bends ~44° inside a dark sleeve—proving a mobile hormone (auxin) drives curvature!',
        },
      ],
      revisionPrompt:
        'Think about geometry: to make a stem curve right toward a sunny window, must the shaded left side elongate FASTER or SLOWER than the lit right side?',
      analogyLimit:
        'Plants do not "want" sunlight; blue-light phototropin receptors shift PIN auxin carriers so higher auxin acidifies and loosens shaded cell walls.',
    },
    explainTitle: 'Asymmetric Auxin and Acid-Growth Elongation',
    explainPrompt:
      'Frits Went (1926) captured the tip’s mobile messenger in agar blocks and named it auxin. Side light steers auxin down the shaded flank, loosening cell walls so turgor stretches shaded cells longer.',
    formulaEquation: 'Auxin_shaded > Auxin_lit → H⁺ Wall Loosening → L_shaded > L_lit → Stem Curves to Light',
    formulaCaption:
      'Because shaded-side cells grow longer while lit-side cells stay shorter, simple geometry bends the stem smoothly toward the window.',
    workedExample: {
      title: 'Gelatin vs. Impermeable Mica Barrier',
      problem:
        'Boysen-Jensen placed water-permeable gelatin vs. an impermeable mica flake on the shaded side below a shoot tip. Gelatin allowed bending; shaded-side mica stopped it. Why?',
      steps: [
        {
          expression: 'Water-permeable gelatin → bending continues (~44°)',
          explanation: 'Proves the downward signal is a water-soluble chemical rather than a solid nerve wire.',
        },
        {
          expression: 'Mica barrier on shaded side → bending halts (~2°)',
          explanation: 'Proves the growth-promoting hormone travels down specifically along the SHADED side of the stem.',
        },
      ],
      takeaway: 'Each experimental control rules out one rival idea until only mobile shaded-side auxin remains.',
    },
    professorNoteTitle: 'Why the Same Hormone Makes Stems Curve Up and Roots Curve Down',
    professorNoteFormula: 'High Auxin → ↑ Shoot Cell Elongation  |  ↓ Root Cell Elongation',
    professorNoteBody:
      'Auxin demonstrates a universal signaling rule: a hormone’s effect depends on the receiving tissue’s receptors. In a horizontal seedling, gravity settles starch statoliths so auxin pools along the lower side of both shoot and root. Extra auxin speeds elongation on the lower shoot flank (curving the stem UP) while inhibiting elongation on the lower root flank (curving the root DOWN into damp soil)!',
    professorNoteValidity:
      'Shoot elongation peaks near micromolar auxin levels; high synthetic auxin doses (such as 2,4-D herbicides) overstimulate abnormal growth and kill broadleaf weeds.',
    practiceTitle: 'Quantify the Tip-Blinding Effect from Trial Data',
    practicePrompt:
      'In the experiment above, uncovered control shoots bent by a mean of 46° toward side light, whereas shoots wearing an opaque foil tip cap bent by only 2°. By how many degrees did blinding the 2 mm shoot tip reduce stem curvature?',
    mathInput: {
      prompt: 'Enter the curvature reduction caused by the opaque tip cap (in degrees):',
      correctAnswer: '44',
      tolerance: 0.1,
      unit: 'deg',
      hint: 'Subtract the mean curvature of the opaque-tip group (2°) from the uncovered control group (46°).',
      explanation:
        '46° (uncovered control) − 2° (opaque tip cap) = 44° reduction in phototropic bending—while the clear glass cap bent 44°, ruling out cap weight.',
      misconceptions: [
        {
          value: '2',
          feedback: '2° is the residual angle of the opaque-tip group itself; subtract 2° from 46° to find the reduction.',
        },
        {
          value: '48',
          feedback: 'Subtract rather than add: 46° − 2° = 44°.',
        },
      ],
    },
    quizTitle: 'Predict Off-Center Auxin Block Curvature in Darkness',
    quizPrompt:
      'You snip off the light-sensing tip of a dark-grown oat shoot and place a tiny agar block containing auxin on the LEFT half of the cut stump in pitch darkness.',
    quizQuestion: 'Which way will the shoot curve over the next few hours?',
    quizOptions: [
      {
        id: 'curve-right',
        label: 'It curves to the RIGHT because left-side cells receive auxin and elongate faster than right-side cells',
        isCorrect: true,
        feedback:
          'Correct. Faster elongation along the left flank makes the left side the longer outer arc, pushing the shoot tip rightward in total darkness.',
      },
      {
        id: 'curve-left',
        label: 'It curves to the LEFT because auxin shrinks the cells underneath the agar block',
        isCorrect: false,
        feedback:
          'In shoot stems, auxin promotes wall loosening and cell elongation rather than shrinkage.',
      },
      {
        id: 'straight',
        label: 'It stays completely straight because auxin only works when sunlight hits the agar block',
        isCorrect: false,
        feedback:
          'Light only steers auxin sideways in an intact tip; once auxin is placed asymmetrically, differential growth happens in total darkness.',
      },
      {
        id: 'wilts',
        label: 'Auxin blocks osmosis so the left side shrivels immediately',
        isCorrect: false,
        feedback:
          'Auxin activates proton pumps that loosen walls so osmotic turgor expands the cells cleanly.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Darwin (1880), Went (1926) & Live Fluorescent Auxin Biosensors',
      whatItEstablishes:
        'Classic barrier controls and modern fluorescent auxin reporters (DR5/DII-VENUS) directly visualize auxin accumulating on the shaded stem flank within 15 minutes of side light.',
      whatRemainsUncertain:
        'Exact phosphorylation links between blue-light phototropin receptors and PIN3 auxin-transporter movement remain actively studied.',
      analogyLimit:
        'Auxin is often nicknamed a "growth hormone," yet depending on tissue and dose it inhibits root elongation and lateral bud outgrowth.',
      sources: [
        {
          citation: 'Darwin, C. & Darwin, F. (1880). The Power of Movement in Plants.',
          institutionOrJournal: 'Darwin Online',
          url: 'https://darwin-online.org.uk/EditorialIntroductions/Freeman_ThePowerofMovementinPlants.html',
        },
        {
          citation: 'Fankhauser, C. & Christie, J. M. (2015). Plant Phototropic Growth.',
          institutionOrJournal: 'Current Biology',
          url: 'https://www.cell.com/current-biology/fulltext/S0960-9822(15)00270-5',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Hormonal vs. Neural Signaling',
        bridgeTitle: 'Slow Chemical Messengers vs. Fast Nerves',
        explanation:
          'Plants coordinate without nerves using hormones like auxin; in Unit 6 you will compare slow hormones against millisecond animal action potentials.',
        targetLessonId: 'bio-c-6-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-5-3',
    unitId: 'bio-u5',
    courseCode: 'B5.3',
    title: 'Seasonal Clocks, Dormancy & Life Cycles',
    subtitle: 'How buds know winter has truly passed, how seeds count chill hours, and how fungi time spore release',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-4 · Developmental Transitions',
    centralQuestion:
      'Why doesn’t a sugar maple tree burst its leaf buds open during a freak warm 18 °C afternoon in January?',
    interactionSummary:
      'Inspect environmental sensors and hormonal ratio switches gating winter dormancy and fungal fruiting transitions.',
    observableOutcome:
      'Explain how organisms combine astronomical or seasonal clocks (day length, cumulative chill hours) with hormone ratios to time life-cycle transitions safely.',
    prerequisiteIds: ['bio-c-5-1', 'bio-c-5-2'],
    prerequisites: ['Gene regulation (B4.3) and hormonal signaling (B5.2)'],
    learningObjectives: [
      'Explain why temperate trees count cumulative winter chilling hours and spring day length before opening buds',
      'Trace how falling abscisic acid (ABA) and rising gibberellin unlock seed and bud dormancy',
      'Compare seasonal timing gates across plants, birds, and bracket fungi fruiting after rain',
    ],
    investigateTitle: 'Inspect Seasonal Timing Switches Across Kingdoms',
    investigatePrompt:
      'Tap each checkpoint below. Opening leaves during a brief January thaw would freeze a maple’s new shoots in February; releasing spores in a dry spell wastes a fungus’s reproduction. Internal {{term:development-tropism|developmental}} clocks prevent fatal false starts.',
    investigateCallout:
      'Organisms use two-key safety locks: reliable seasonal clocks (chilling hours or night length) must open the gate BEFORE warm spring weather can trigger growth.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'feedback-loop-svg',
      specimenTitle: 'Developmental Timing & Hormone-Gated Transitions',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Seasonal & Life-Cycle Regulation Across Kingdoms',
      caption:
        'Environmental sensors (cumulative winter chill, night length, moisture) shift hormone ratios to unlock irreversible life-stage transitions.',
      hotspots: [
        {
          id: 'cue-sensor',
          label: 'Chilling & Day-Length Sensor',
          xPct: 24,
          yPct: 48,
          scaleNote: 'Counts 0–7 °C chill hours + night length',
          observation:
            'Sugar maple and apple buds must log ~800–1,200 cold hours (0–7 °C) to silence dormancy genes before warm spring days can open buds.',
          biologicalRole: 'Prevents suicidal leaf-out during brief mid-winter warm spells.',
        },
        {
          id: 'hormone-switch',
          label: 'ABA / Gibberellin Ratio Switch',
          xPct: 50,
          yPct: 48,
          scaleNote: '↓ ABA brake · ↑ Gibberellin gas pedal',
          observation:
            'Prolonged winter chill breaks down dormancy-holding abscisic acid (ABA) while spring warmth boosts growth-promoting gibberellin.',
          biologicalRole: 'Coordinates thousands of bud or seed cells to awaken together.',
        },
        {
          id: 'fungi-fruit',
          label: 'Fungal Fruiting Gate',
          xPct: 76,
          yPct: 48,
          scaleNote: 'Hidden mycelium → spore bracket',
          observation:
            'Bracket fungi stay hidden as wood-digesting threads until soaking rain and cool air trigger tough spore-dropping fans.',
          biologicalRole: 'Releases millions of spores precisely when forest air is humid enough for germination.',
        },
      ],
      analogyLimit:
        'Calling winter dormancy "tree sleep" hides active molecular bookkeeping: chilled cells steadily add epigenetic marks that silence dormancy genes hour by hour.',
    },
    explainTitle: 'Two-Key Safety Locks Filter Noisy Weather',
    explainPrompt:
      'Day-to-day temperature bounces wildly, whereas cumulative winter chill and Earth’s orbital day length march forward predictably. Combining both signals protects seeds, buds, and migrating birds.',
    formulaEquation: 'Budburst ON  ⇔  (Chill Hours ≥ H_min)  AND  (Gibberellin / ABA > Threshold)',
    formulaCaption:
      'Requiring both a completed winter chill quota and warm spring hormone activation filters out mid-winter false alarms.',
    workedExample: {
      title: 'Why Day Length Guides Robin Migration Better Than One Warm Day',
      problem:
        'An American robin wintering in the south experiences a warm 22 °C day in January, yet waits until March to migrate north. Why rely on day length first?',
      steps: [
        {
          expression: 'March 20 day length = 12.0 h every year (astronomical clock)',
          explanation: 'Earth’s axial tilt guarantees photoperiod never gets fooled by a freak winter warm front.',
        },
        {
          expression: 'Spring temperature then fine-tunes final nesting week',
          explanation: 'Combining photoperiod with local warmth aligns hatching with peak spring caterpillars.',
        },
      ],
      takeaway: 'Evolution built biological calendars around Earth’s most reliable physical clock: seasonal day length.',
    },
    professorNoteTitle: 'Epigenetic Memory: How Cells Remember Winter Passed',
    professorNoteFormula: 'Weeks at 4 °C → Histone Methylation Silences Dormancy Repressor Genes',
    professorNoteBody:
      'How does a plant meristem with no brain remember how many cold weeks have elapsed? In flowering plants (`FLC` vernalization) and tree buds (`DAM` genes), cold temperatures slowly recruit chromatin-modifying proteins that chemically tag and silence dormancy-maintaining DNA regions. Even after temperatures warm up in April, dividing cells inherit that silenced chromatin state—a cellular memory of winter.',
    professorNoteValidity:
      'Rapid climate warming can cause phenological mismatch if photoperiod-cued birds arrive after temperature-cued insects and buds have already peaked.',
    practiceTitle: 'Calculate Nights Needed to Satisfy a Chilling Quota',
    practicePrompt:
      'An apple orchard variety requires 1,000 cumulative chilling hours between 0 °C and 7 °C before its flower buds can open in spring. If autumn/winter nights stay in that chilling band for an average of 8 hours per night (and days are warmer), how many nights are needed to unlock dormancy?',
    mathInput: {
      prompt: 'Enter the number of chilled nights needed:',
      correctAnswer: '125',
      tolerance: 0.1,
      unit: 'nights',
      hint: 'Divide the total required chilling quota (1,000 hours) by the chilled hours logged per night (8 hours/night).',
      explanation:
        '1,000 chilling hours ÷ 8 hours/night = 125 nights (~4 months of winter), explaining why apple trees struggle to flower properly in frost-free tropical climates!',
      misconceptions: [
        {
          value: '41.7',
          feedback: '41.7 divides 1,000 by 24 hours/day, but only 8 hours each night sit inside the 0–7 °C chilling window (1,000 ÷ 8 = 125).',
        },
        {
          value: '8000',
          feedback: 'Divide total hours by hours per night rather than multiplying: 1,000 ÷ 8 = 125 nights.',
        },
      ],
    },
    quizTitle: 'Explain Why Refrigerated Apple Seeds Sprout Better',
    quizPrompt:
      'Seeds taken straight from an October apple fail to sprout in warm moist soil, whereas seeds kept damp in a 4 °C fridge for 8 weeks sprout at 90% within days of moving to warmth.',
    quizQuestion: 'What adaptive mechanism explains why refrigerated apple seeds sprouted readily?',
    quizOptions: [
      {
        id: 'stratification',
        label: 'Cold chilling broke hormonal dormancy (lowering ABA relative to gibberellin), preventing fall-dropped seeds from sprouting right before lethal winter frost',
        isCorrect: true,
        feedback:
          'Correct. Cold stratification ensures seeds dropped on mild October days wait safely until winter has genuinely passed.',
      },
      {
        id: 'freeze-crack',
        label: 'The 4 °C refrigerator froze water solid and cracked the seed coats open',
        isCorrect: false,
        feedback:
          'Pure water freezes at 0 °C, not 4 °C; cool moist chilling shifts internal hormone balances enzymatically.',
      },
      {
        id: 'dark-fridge',
        label: 'Apple seeds can only photosynthesize inside dark refrigerators',
        isCorrect: false,
        feedback:
          'Photosynthesis requires light and green leaves; cold chilling satisfies a dormancy-breaking timer.',
      },
      {
        id: 'extra-starch',
        label: 'Cold air pumped extra starch fuel into the seeds',
        isCorrect: false,
        feedback:
          'All seed starch came from the parent tree; chilling simply unlocked the hormonal gate to use it.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Controlled Chilling Chambers & Chromatin Profiling',
      whatItEstablishes:
        'Growth-chamber chilling/photoperiod experiments and histone-methylation assays directly map how plants count winter weeks before releasing dormancy.',
      whatRemainsUncertain:
        'How orchard varieties and wild northern forests will adapt to shrinking winter chill hours in warming climates is actively studied worldwide.',
      analogyLimit:
        'Plants do not "feel" cold with nerves; temperature directly shifts protein stability and chromatin-remodeling rates inside bud cells.',
      sources: [
        {
          citation: 'Bastow, R. et al. (2004). Vernalization requires epigenetic silencing of FLC by histone methylation.',
          institutionOrJournal: 'Nature',
          url: 'https://www.nature.com/articles/nature02269',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Seasonal Food-Web Timing',
        bridgeTitle: 'Timing Mismatches in Changing Ecosystems',
        explanation:
          'When spring warms earlier, mismatches between tree budburst, caterpillars, and nesting robins ripple straight through Unit 8 food webs.',
        targetLessonId: 'bio-c-8-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-5-4',
    unitId: 'bio-u5',
    courseCode: 'B5.4',
    badgeLabel: 'Mystery Case',
    title: 'Twin Oaks Sculpted by Wind (Touch Growth)',
    subtitle: 'Why two genetically identical clonal saplings build completely different trunks—and how mechanical stress guides wood growth',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-4 · Thigmomorphogenesis',
    centralQuestion:
      'Two genetically identical oak clones are planted together: one on a windy ridge grows short and thick-trunked, while its twin inside a calm greenhouse grows tall and spindly—what signal reshaped it?',
    interactionSummary:
      'Weigh competing wind-sway vs. sunlight explanations for twin trees and choose the controlled flexing experiment that isolates mechanical touch.',
    observableOutcome:
      'Explain thigmomorphogenesis (mechanical touch remodeling) and calculate why small increases in trunk radius dramatically boost storm resistance.',
    prerequisiteIds: ['bio-c-3-3', 'bio-c-4-4', 'bio-c-5-2'],
    prerequisites: ['Cambium wood growth (B3.3), plasticity (B4.5), plant hormones (B5.2)'],
    learningObjectives: [
      'Recognize why ridge vs. greenhouse comparisons confound wind sway with UV sunlight and dry air',
      'Predict how gently flexing a calm greenhouse sapling for 60 seconds daily alters trunk height and width',
      'Calculate how bending stiffness scales with the fourth power of trunk radius (r⁴)',
    ],
    investigateTitle: 'Investigate the Stocky Ridge Oak vs. Spindly Greenhouse Twin',
    investigatePrompt:
      'Compare a windswept ridge oak against its genetically identical clone inside a calm greenhouse. Because the ridge differs in wind, sunlight, AND humidity, two hypotheses fit at first—pick one, then choose the decisive {{term:development-tropism|thigmomorphogenesis}} test!',
    investigateCallout:
      'Inside a calm greenhouse with identical light and water, gently flexing a sapling for 60 seconds a day triggers Ca²⁺ waves and ethylene that build a shorter, thicker trunk!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'tree-fence-photo',
      specimenTitle: 'Mechanical Sway Remodeling (Thigmomorphogenesis)',
      dataKind: 'direct-measurement',
      scaleLabel: 'Whole-Organism Biomechanics · Cambium Stress Response',
      caption:
        'Trees sense mechanical bending and contact pressure, steering cambium wood growth where structural stress is highest.',
      hotspots: [
        {
          id: 'thick-base',
          label: 'Reinforced Lower Trunk',
          xPct: 48,
          yPct: 74,
          scaleNote: 'Thicker radial wood rings under sway',
          observation:
            'Wind-swayed trees invest more carbon in radial trunk thickening and root flare than in risky upward height.',
          biologicalRole: 'Prevents catastrophic trunk snapping during storms.',
        },
        {
          id: 'top-crown',
          label: 'Shorter Compact Crown',
          xPct: 48,
          yPct: 24,
          scaleNote: 'Reduced apical elongation',
          observation:
            'Repeated bending lowers shoot-tip gibberellin while boosting radial cambium division.',
          biologicalRole:
            'Reduces wind-drag leverage—explaining why tightly staked street trees often snap once stakes are removed!',
        },
      ],
      mysteryPrompt:
        'A ridge tree experiences BOTH strong wind sway AND brighter UV light + drier air than its greenhouse twin. Pick a hypothesis, then select the decisive controlled experiment.',
      explanations: [
        {
          id: 'wind-sway',
          label: 'Hypothesis A: Mechanical flexing itself triggers shorter, thicker trunk growth',
          summary:
            'Predicts gently flexing greenhouse saplings 60 s/day—with identical light and water—produces shorter, thicker trunks.',
          consistentWithInitialData: true,
        },
        {
          id: 'dry-light',
          label: 'Hypothesis B: Brighter UV light and dry ridge air stunt height while wind sway has zero effect',
          summary:
            'Predicts flexing saplings inside a calm, humid greenhouse causes zero difference compared to untouched neighbors.',
          consistentWithInitialData: true,
        },
        {
          id: 'wind-sandpaper',
          label: 'Hypothesis C: Wind physically breaks off the top bud every week',
          summary: 'Contradicted by intact unbroken terminal buds on windswept ridge trees.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'greenhouse-flex',
          label: 'Keep two matched clonal groups in the SAME greenhouse and gently flex one group by hand for 60 seconds daily',
          whatItMeasures: 'Isolates mechanical bending as the single changed variable.',
          observedOutcome:
            'Flexed saplings grow ~25% shorter with ~20% wider trunks than untouched greenhouse twins!',
          distinguishes: true,
          interpretation:
            'Decisive! Jaffe (1973) and Telewski proved stretch-activated Ca²⁺ channels sense sway directly.',
        },
        {
          id: 'measure-wind',
          label: 'Place a wind-speed meter on the outdoor ridge',
          whatItMeasures: 'Outdoor gust speed.',
          observedOutcome: 'Logs 40 km/h gusts.',
          distinguishes: false,
          interpretation: 'Confirms wind exists, but still confounds wind with outdoor UV light and dry air.',
        },
        {
          id: 'weigh-leaves',
          label: 'Count acorns on both young saplings',
          whatItMeasures: 'Seed output.',
          observedOutcome: 'Both young saplings have zero acorns.',
          distinguishes: false,
          interpretation: 'Does not isolate which environmental cue reshaped trunk geometry.',
        },
      ],
      analogyLimit:
        'Calling thigmomorphogenesis "trees lifting weights" is a helpful biomechanics parallel, though plants use cell-wall stretch channels and hormones rather than muscles.',
    },
    explainTitle: 'How Plants Sense Mechanical Force Without Nerves',
    explainPrompt:
      'Every breeze that bends a branch opens stretch-activated Ca²⁺ ion channels in cell membranes within seconds, switching on touch-inducible TCH genes and thickening wood where strain peaks.',
    formulaEquation: 'Beam Bending Stiffness  I = (π / 4) · r⁴   (Scales with Radius⁴!)',
    formulaCaption:
      'Because cylindrical beam stiffness grows with the FOURTH power of trunk radius (r⁴), even a modest gain in trunk width multiplies storm resistance dramatically.',
    workedExample: {
      title: 'Why Biosphere 2’s Windless Indoor Trees Toppled Over',
      problem:
        'Inside Arizona’s enclosed Biosphere 2 glass domes (zero wind), trees grew fast and tall—then collapsed under their own weight! How much stiffer is a wind-swayed trunk whose radius is 20% wider (1.2×)?',
      steps: [
        {
          expression: 'Stiffness ratio = (1.2)⁴ = 1.2 × 1.2 × 1.2 × 1.2 = 2.07×',
          explanation: 'Just 20% extra radius more than DOUBLES resistance to bending and buckling!',
        },
        {
          expression: 'Zero indoor wind → zero sway cue → thin, weak trunks',
          explanation: 'Arborists likewise stake street trees loosely so gentle sway builds tapered, storm-ready wood.',
        },
      ],
      takeaway: 'Fourth-power geometry explains why wind-triggered radial thickening is a structural superpower.',
    },
    professorNoteTitle: 'Stretch-Activated Channels & Touch Genes (TCH)',
    professorNoteFormula: 'Membrane Strain → Ca²⁺ Spike (<1 s) → Calmodulin / TCH Genes → ↑ Ethylene, ↓ Gibberellin',
    professorNoteBody:
      'Janet Braam and Ronald Davis discovered in 1990 that simply misting Arabidopsis plants with water or gently touching leaves turned on calmodulin calcium-sensor genes (`TCH1–TCH4`) within 10–30 minutes and yielded stockier plants. Trees apply this exact mechanosensing loop in vascular cambium to lay down reaction wood wherever wind or leaning loads concentrate strain.',
    professorNoteValidity:
      'Deeply shaded forest-floor saplings with scarce sugars often prioritize upward shade-avoidance stretching over radial thickening despite light breezes.',
    practiceTitle: 'Calculate the r⁴ Stiffness Gain of Doubling Trunk Radius',
    practicePrompt:
      'As a windswept oak matures, its lower trunk radius doubles from r = 1 unit to r = 2 units (2× wider). Because cylindrical bending stiffness scales as r⁴, by what factor does its bending stiffness multiply?',
    mathInput: {
      prompt: 'Enter the stiffness multiplication factor when radius doubles:',
      correctAnswer: '16',
      tolerance: 0.01,
      unit: '×',
      hint: 'Raise the radius multiplier (2) to the fourth power: 2⁴ = 2 × 2 × 2 × 2.',
      explanation:
        'Because bending moment of inertia I = (π/4)r⁴ scales with r⁴, doubling trunk radius multiplies structural stiffness by 2⁴ = 16 times!',
      misconceptions: [
        {
          value: '2',
          feedback: 'Stiffness is not linear in radius—raise 2 to the fourth power (2⁴).',
        },
        {
          value: '4',
          feedback: '2² = 4 is the cross-sectional area increase, whereas bending stiffness scales as r⁴ = 2⁴ = 16!',
        },
        {
          value: '8',
          feedback: '2³ = 8 is cube scaling; multiply by 2 one more time for the fourth power (2⁴ = 16).',
        },
      ],
    },
    quizTitle: 'Spot the Confounder in a Touch-Growth Experiment',
    quizPrompt:
      'A student tests whether daily brushing makes bean stems sturdier by placing 10 brushed seedlings on a sunny south windowsill and 10 untouched seedlings in a dim hallway.',
    quizQuestion: 'What flaw prevents her experiment from testing mechanical touch?',
    quizOptions: [
      {
        id: 'confounded-light',
        label: 'Light intensity is confounded with brushing—dim hallway beans stretch tall and pale from shade alone even without touch differences',
        isCorrect: true,
        feedback:
          'Correct. Both brushed and untouched seedlings must sit side by side in identical light, temperature, and water so touch is the sole independent variable.',
      },
      {
        id: 'too-many-beans',
        label: 'Ten seedlings per group is too many replicates for a valid plant study',
        isCorrect: false,
        feedback:
          'Ten replicates per treatment is good experimental practice—the flaw is mismatched lighting.',
      },
      {
        id: 'beans-blind',
        label: 'Common bean plants lack touch sensors and only respond to sunlight',
        isCorrect: false,
        feedback:
          'Common bean (Phaseolus vulgaris) was one of Mark Jaffe’s original 1973 species demonstrating strong thigmomorphogenesis!',
      },
      {
        id: 'woody-only',
        label: 'Only woody oak trees respond to mechanical flexing',
        isCorrect: false,
        feedback:
          'Both herbaceous crops (beans, tomatoes) and woody trees exhibit strong touch-induced stem thickening.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Controlled Mechanical Flexing & Calcium Imaging',
      whatItEstablishes:
        'Jaffe (1973), Braam & Davis (1990), and Telewski’s forestry trials proved isolated daily flexing alters TCH gene expression, height, and wood stiffness.',
      whatRemainsUncertain:
        'How plants weigh competing shade-avoidance cues (stretch up!) against wind cues (stay compact!) simultaneously remains an active research question.',
      analogyLimit:
        'Trees do not consciously brace for storms; local cell-wall strain directly gates ion channels that rebalance growth hormones.',
      sources: [
        {
          citation: 'Braam, J. & Davis, R. W. (1990). Rain-, wind-, and touch-induced expression of calmodulin genes in Arabidopsis.',
          institutionOrJournal: 'Cell',
          url: 'https://www.cell.com/cell/fulltext/0092-8674(90)90587-5',
        },
        {
          citation: 'Telewski, F. W. (2006). A unified hypothesis of mechanoperception in plants.',
          institutionOrJournal: 'American Journal of Botany',
          url: 'https://bsapubs.onlinelibrary.wiley.com/doi/10.3732/ajb.93.10.1466',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Torque & Structural Bending',
        bridgeTitle: 'Biomechanics of the Fourth Power of Radius',
        explanation:
          'Trees reinforce trunk radius because beam stiffness scales as r⁴—the exact structural mechanics engineers use in columns and bridges.',
        targetLessonId: 'phys-c-2-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-5-5',
    unitId: 'bio-u5',
    courseCode: 'B5.5',
    badgeLabel: 'Everyday Biology',
    title: 'Dark vs. Sunlit Bean Seedlings (Light Switches)',
    subtitle: 'Reading etiolation, protective hooks, and phytochrome switches on a kitchen windowsill',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-4 · Photomorphogenesis',
    centralQuestion:
      'Sprout one wet bean seed in a dark cupboard and its twin on a sunny windowsill for 7 days—why does the dark one grow into a tall pale hook while the sunlit one stays short, sturdy, and green?',
    interactionSummary:
      'Inspect side-by-side photographs of dark-grown and sunlit bean seedlings and map four visible differences to phytochrome light switches.',
    observableOutcome:
      'Explain dark soil-escape growth (etiolation) vs. sunlit greening (de-etiolation) as light-triggered gene switching.',
    prerequisiteIds: ['bio-c-2-3', 'bio-c-5-2'],
    prerequisites: ['Seed starch respiration (B2.3) and plant light sensing (B5.2)'],
    learningObjectives: [
      'Identify the four traits of dark growth (etiolation): tall stem, protective apical hook, pale color, and folded leaves',
      'Explain how each dark trait helps a buried seed reach daylight before stored starch runs out',
      'Explain how red light flips phytochrome (P_r → P_fr) to trigger uncurling and green chlorophyll synthesis',
    ],
    investigateTitle: 'Compare Dark-Sprouted vs. Sunlit Bean Seedlings',
    investigatePrompt:
      'Tap all four markers on these matched common bean seedlings. Every difference between left and right comes from light acting as developmental information flipping {{term:dna|DNA}} switches!',
    investigateCallout:
      'The pale dark-grown bean is not "sick"—it is running an underground soil-escape program: skip useless chlorophyll in the dark, tuck fragile leaves in a hook, and race upward to daylight!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'bean-dark-photo',
      specimenTitle: 'Dark-Grown (Etiolated) vs. Sunlit Common Bean Seedlings',
      dataKind: 'direct-measurement',
      scaleLabel: 'Day 7 Post-Germination · Matched Seed Lot & Water',
      caption: 'Left: dark-cupboard bean (etiolated). Right: sunny windowsill bean (green de-etiolated).',
      hotspots: [
        {
          id: 'hook',
          label: 'Protective Apical Hook',
          xPct: 31,
          yPct: 32,
          scaleNote: 'Curved elbow shields fragile shoot tip',
          observation: 'The dark sprout tucks delicate young leaves safely backward behind a bent stem hook.',
          biologicalRole: 'Pushes upward through rough soil grains without tearing the growing tip.',
        },
        {
          id: 'pale-stem',
          label: 'Tall Pale Stem',
          xPct: 33,
          yPct: 54,
          scaleNote: '~3× taller · zero green chlorophyll',
          observation: 'Cells stretch rapidly lengthwise while plastids pause as pale yellow etioplasts.',
          biologicalRole: 'Saves scarce seed ATP by skipping chlorophyll until the shoot actually reaches light.',
        },
        {
          id: 'green-leaves',
          label: 'Expanded Green Leaves',
          xPct: 68,
          yPct: 40,
          scaleNote: 'Phytochrome switch ON',
          observation: 'Once red/blue photons hit photoreceptors, the hook opens, leaves fan flat, and chlorophyll forms.',
          biologicalRole: 'Shifts the seedling from burning seed starch to making fresh sugar from air CO₂.',
        },
        {
          id: 'sturdy-stem',
          label: 'Compact Sturdy Stem',
          xPct: 68,
          yPct: 58,
          scaleNote: 'Light slows stem stretching',
          observation: 'Shorter yet sturdier and heavier in dry organic mass than its dark-grown twin.',
          biologicalRole: 'Once in open daylight, wide solar-panel leaves beat risky extra height.',
        },
      ],
      dailyLifePrompt:
        'Windowsill check: sprout two damp beans on paper towels—one in a dark cupboard, one by a window—for 5 days, then move the pale sprout into light and watch it turn green in a single day!',
      analogyLimit:
        'White grocery-store mung bean sprouts are not a colorless species—growers raise them in dark rooms to harvest tender, elongated etiolated stems!',
    },
    explainTitle: 'Light as Pure Information (Phytochrome Switch)',
    explainPrompt:
      'In Unit 2 sunlight acted as ENERGY for sugar building. Here, even a brief flash of dim red light—too faint to make sugar—acts as pure INFORMATION telling a buried sprout it broke through soil.',
    formulaEquation: 'P_r (Inactive Dark Form)  +  660 nm Red Light  ⇌  P_fr (Active Greening Switch)',
    formulaCaption:
      'Phytochrome is a reversible molecular light switch: red daylight flips it ON (P_fr), halting rapid stem stretching and switching on hundreds of greening genes.',
    workedExample: {
      title: 'Why Commercial Bean Sprouts Are Grown in Pitch Darkness',
      problem:
        'Sprout farms rinse mung beans in warm, pitch-dark rooms for 5 days. What happens if someone accidentally leaves the room lights on?',
      steps: [
        {
          expression: 'Dark room → phytochrome stays P_r → long, tender, pale stems',
          explanation: 'Etiolation keeps stems crisp and pale with tiny folded yellow leaves.',
        },
        {
          expression: 'Lights left ON → P_r flips to P_fr → short, fibrous, green leafy shoots',
          explanation: 'De-etiolation halts hypocotyl stretching and matures tough green leaves within hours!',
        },
      ],
      takeaway: 'Every bag of crunchy grocery bean sprouts is a live demonstration of dark-mode plant development.',
    },
    professorNoteTitle: 'Pre-Loaded Etioplasts Enable Rapid Sunrise Greening',
    professorNoteFormula: 'Protochlorophyllide (Yellow) + Light + POR Enzyme → Chlorophyll a (Green)',
    professorNoteBody:
      'Dark-grown shoots do not wait until sunrise to build plastid machinery from zero: they stock pale etioplasts with crystalline membrane lattices and a light-activated enzyme (`POR`) holding a yellow chlorophyll precursor. The instant morning photons strike the emerging shoot, `POR` reduces that precursor into green chlorophyll while nuclear `P_fr` degrades `PIF` growth factors—turning the shoot green within hours.',
    professorNoteValidity:
      'Many conifers (such as pine seedlings) carry an extra light-independent enzyme that synthesizes chlorophyll even in complete darkness.',
    practiceTitle: 'Compare Dark-Mode vs. Sunlit Stem Stretching',
    practicePrompt:
      'After 7 days on identical damp paper towels, a dark-cupboard bean seedling stretched to 15 cm tall searching for light, while its sunlit windowsill twin grew a sturdy 5 cm stem with broad green leaves. How many times taller did the dark-grown stem stretch?',
    mathInput: {
      prompt: 'Enter the height ratio (dark stem height ÷ sunlit stem height):',
      correctAnswer: '3',
      tolerance: 0.05,
      unit: '×',
      hint: 'Divide the dark-grown seedling’s height (15 cm) by the sunlit seedling’s height (5 cm).',
      explanation:
        '15 cm ÷ 5 cm = 3× taller—using water uptake into cell vacuoles to race upward through soil while burning stored seed starch.',
      misconceptions: [
        {
          value: '10',
          feedback: '10 cm is the height difference (15 − 5); divide 15 by 5 to find how many times taller it grew.',
        },
        {
          value: '0.33',
          feedback: 'Divide dark height by sunlit height (15 ÷ 5 = 3), not sunlit by dark.',
        },
      ],
    },
    quizTitle: 'Predict Effect of Brief Daily Red-Light Pulses',
    quizPrompt:
      'A dark-cupboard bean seedling receives just 5 minutes of dim red LED light (660 nm) per day—far too little energy to make measurable sugar—and stays in darkness the other 23 h 55 min.',
    quizQuestion: 'How will its shape compare to a sibling kept in 24-hour total darkness?',
    quizOptions: [
      {
        id: 'de-etiolate',
        label: 'Its hook opens, stem stretching slows, and leaves start expanding because red light flipped phytochrome into active P_fr',
        isCorrect: true,
        feedback:
          'Correct. Phytochrome responds to low-energy red photons as a developmental signal, switching off the underground escape program.',
      },
      {
        id: 'no-effect',
        label: 'Nothing changes because 5 minutes of dim light cannot make enough sugar to alter growth',
        isCorrect: false,
        feedback:
          'Photomorphogenesis is triggered directly by photoreceptor signaling, not photosynthetic sugar output.',
      },
      {
        id: 'taller',
        label: 'Red light makes the stem stretch twice as fast as complete darkness',
        isCorrect: false,
        feedback:
          'Red light inhibits dark stem stretching once the seedling senses open daylight.',
      },
      {
        id: 'burns',
        label: 'Dim red light immediately kills dark-grown bean cells',
        isCorrect: false,
        feedback:
          'Gentle red light is the natural signal announcing daylight at the soil surface.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Red/Far-Red Action Spectroscopy & Phytochrome Mutants',
      whatItEstablishes:
        'Borthwick & Hendricks’s photoreversibility trials (1952) and Arabidopsis phyB mutants establish phytochrome as the master developmental light switch.',
      whatRemainsUncertain:
        'How phytochrome doubles as a cellular thermometer (`P_fr` reverts faster on hot nights) in warming climates is actively studied.',
      analogyLimit:
        'Phytochrome forms no camera image; it measures red-to-far-red light ratios to tell open sky from soil or leaf shade.',
      sources: [
        {
          citation: 'Quail, P. H. (2002). Phytochrome photosensory signalling networks.',
          institutionOrJournal: 'Nature Reviews Molecular Cell Biology',
          url: 'https://www.nature.com/articles/nrm728',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Common Bean Across Three Scales',
        bridgeTitle: 'Bring the Common Bean Into Your Capstone Notebook',
        explanation:
          'You now know the bean’s osmosis, seed respiration, polygenic traits, and light switches—ready for the Unit 8 Capstone!',
        targetLessonId: 'bio-c-8-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-5-6',
    unitId: 'bio-u5',
    courseCode: 'B5.6',
    badgeLabel: 'Developmental Sculpting',
    title: 'Metamorphosis & Apoptosis: Sculpting Tadpoles and Fingers',
    subtitle: 'How one hormone remodels an entire frog body—and how clean programmed cell death carves separate human digits',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-4 · Cellular Differentiation & Apoptosis',
    centralQuestion:
      'How does one tadpole turn into a lung-breathing, four-legged frog without changing its DNA—and why did your own hands start out webbed like paddles in the womb?',
    interactionSummary:
      'Inspect how tissue-specific hormone receptors and programmed cell death (apoptosis) sculpt developing limbs and metamorphosing bodies.',
    observableOutcome:
      'Explain how systemic hormones trigger opposite fates in different tissues (tail resorption vs. leg growth) and how apoptosis cleanly carves organs.',
    prerequisiteIds: ['bio-c-5-1', 'bio-c-5-3'],
    prerequisites: ['Morphogen gradients (B5.1) and hormonal life-cycle switches (B5.3)'],
    learningObjectives: [
      'Explain how a single hormone (thyroxine) drives cell division in frog leg buds while triggering cell death in tail cells',
      'Distinguish tidy programmed cell death (apoptosis, recycling parts cleanly) from messy injury cell death (necrosis)',
      'Explain how embryonic limb paddles carve separate fingers and toes by removing webbing zones via apoptosis',
    ],
    investigateTitle: 'Inspect Body Remodeling by Growth + Clean Subtraction',
    investigatePrompt:
      'Building a body is like both clay modeling (adding cells via {{term:mitosis-meiosis|mitosis}}) AND marble carving (cleanly removing temporary cells via apoptosis). Tap each zone to see how one bloodstream signal sculpts opposite outcomes!',
    investigateCallout:
      'Your own fingers were not grown out like five separate twigs—your embryonic hand grew as a flat mitten-like paddle, and programmed cell death neatly dissolved the four webbing strips between them!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'morphogen-tropism-svg',
      specimenTitle: 'Hormonal Metamorphosis & Apoptotic Tissue Sculpting',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Tadpole-to-Frog Remodeling & Vertebrate Digit Separation',
      caption:
        'Identical genomes produce contrasting tissue fates: growth in limb buds alongside clean caspase-driven disassembly in temporary webbing and tadpole tails.',
      hotspots: [
        {
          id: 'limb-growth',
          label: 'Growing Hind-Limb Bud (Mitosis ON)',
          xPct: 26,
          yPct: 48,
          scaleNote: 'Thyroid hormone → rapid proliferation',
          observation:
            'When thyroid hormone rises in a tadpole’s blood, limb-bud cells activate growth genes to build bone, muscle, and nerves.',
          biologicalRole: 'Constructs jumping legs for life on land from previously tiny dormant buds.',
        },
        {
          id: 'digit-carving',
          label: 'Interdigital Webbing Zones (Apoptosis ON)',
          xPct: 50,
          yPct: 54,
          scaleNote: 'BMP4 signal → clean webbing removal',
          observation:
            'In chick, mouse, and human embryos, cells in the four strips between developing finger rays switch on caspase enzymes and neatly package themselves for recycling; ducks block this step to keep webbed feet!',
          biologicalRole: 'Sculpts free, independent digits without spilling toxic contents or causing inflammation.',
        },
        {
          id: 'tail-resorb',
          label: 'Tadpole Tail Resorption (Nutrient Recycling)',
          xPct: 76,
          yPct: 48,
          scaleNote: 'Same hormone → programmed disassembly',
          observation:
            'Tail muscle cells respond to the exact same thyroid hormone by activating apoptosis, allowing immune scavengers to recycle amino acids into the growing froglet.',
          biologicalRole: 'Reclaims valuable protein and ATP from larval organs no longer needed on land.',
        },
      ],
      analogyLimit:
        'Calling apoptosis "cell suicide" sounds tragic, yet it is a healthy, tightly regulated construction tool essential for carving fingers, pruning extra brain synapses, and eliminating DNA-damaged cells.',
    },
    explainTitle: 'Adding by Mitosis, Carving by Apoptosis',
    explainPrompt:
      'Development balances cell addition against programmed cell removal. Unlike messy injury (necrosis), apoptosis neatly dices internal proteins with caspase enzymes and recycles every nutrient without swelling.',
    formulaEquation: 'Net Tissue Cell Count  ΔN = N_mitosis (Added) − N_apoptosis (Sculpted Away)',
    formulaCaption:
      'Blocking BMP apoptosis signals between embryonic digits leaves webbed feet in ducks and bats, whereas activating BMP carves free fingers in humans and chickens.',
    workedExample: {
      title: 'Why Ducks Have Webbed Feet While Chickens Have Separate Toes',
      problem:
        'Chicken and duck embryos both form identical paddle-shaped foot buds at first. How does a single developmental switch give chickens separate toes and ducks swimming paddles?',
      steps: [
        {
          expression: 'Chick foot paddle: BMP4 active in interdigital zones → apoptosis removes webbing',
          explanation: 'Cells between the toe bones dismantle cleanly, leaving separate scratching toes.',
        },
        {
          expression: 'Duck foot paddle: Gremlin protein blocks BMP4 → webbing cells survive!',
          explanation: 'Experimentally adding Gremlin beads to a chick foot produces a duck-like webbed chick foot!',
        },
      ],
      takeaway: 'Evolution reshapes animal limbs simply by toggling where and when embryonic apoptosis runs.',
    },
    professorNoteTitle: 'Why Blocking Apoptosis Contributes to Cancer',
    professorNoteFormula: 'DNA Damage → p53 Guardian → Caspase Cascade (Apoptosis)',
    professorNoteBody:
      'Sydney Brenner, H. Robert Horvitz, and John Sulston won the 2002 Nobel Prize by tracing every single cell division in the transparent roundworm C. elegans: out of 1,090 somatic cells born, exactly 131 undergo programmed apoptosis on schedule to wire its nervous system and body. In adult humans, the tumor-suppressor protein p53 triggers that same apoptotic pathway whenever a cell suffers unrepairable DNA damage—explaining why tumors often carry broken p53 plus runaway mitosis.',
    professorNoteValidity:
      'Plants also use programmed cell death—for example, hollowing out dead xylem water pipes (Unit 3) and sealing leaf-drop abscission zones each autumn.',
    practiceTitle: 'Count Webbing Zones Carved Out of a Five-Fingered Limb Paddle',
    practicePrompt:
      'A human embryonic hand starts as one continuous flat paddle with 5 parallel cartilage finger rays arranged side by side from thumb to pinky. How many separate interdigital webbing zones between adjacent fingers must undergo apoptosis to free all 5 fingers?',
    mathInput: {
      prompt: 'Enter the number of interdigital webbing zones removed per hand:',
      correctAnswer: '4',
      tolerance: 0.01,
      unit: 'zones',
      hint: 'Count the spaces between 5 fingers arranged in a row (thumb–index, index–middle, middle–ring, ring–pinky).',
      explanation:
        'Between 5 adjacent finger rays sit 5 − 1 = 4 interdigital webbing zones; caspase-driven apoptosis clears those 4 strips cleanly by week 8 of human development.',
      misconceptions: [
        {
          value: '5',
          feedback: 'There are 5 fingers, so there are 5 − 1 = 4 spaces (webbing strips) between adjacent fingers!',
        },
        {
          value: '8',
          feedback: 'Count for a single five-fingered hand paddle (4 interdigital spaces per hand).',
        },
      ],
    },
    quizTitle: 'Predict Tadpole Fate When Thyroid Hormone Is Blocked',
    quizPrompt:
      'In a classic developmental experiment, tadpoles swim in pond water containing a compound that blocks thyroid gland hormone synthesis while food and warmth remain ideal.',
    quizQuestion: 'What happens to these tadpoles over the following months?',
    quizOptions: [
      {
        id: 'giant-tadpole',
        label: 'They keep growing into giant swimming tadpoles that neither sprout full legs nor resorb their tails because the coordinating thyroxine signal never arrives',
        isCorrect: true,
        feedback:
          'Correct. Without thyroid hormone activating limb mitosis and tail apoptosis genes, metamorphosis pauses while larval growth continues.',
      },
      {
        id: 'tail-only',
        label: 'Their tails vanish immediately while legs fail to grow because apoptosis needs no signal',
        isCorrect: false,
        feedback:
          'Tadpole tail apoptosis is actively triggered by rising thyroid hormone rather than happening spontaneously.',
      },
      {
        id: 'instant-frog',
        label: 'They turn into tiny adult frogs twice as fast to escape the blocker',
        isCorrect: false,
        feedback:
          'Adding exogenous thyroxine accelerates metamorphosis into tiny froglets, whereas blocking thyroxine halts metamorphosis.',
      },
      {
        id: 'turn-fish',
        label: 'Their frog DNA mutates back into fish DNA',
        isCorrect: false,
        feedback:
          'Hormone blockers only alter gene expression timing; the tadpole’s frog DNA sequence stays completely intact.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'C. elegans Cell Lineage Tracing, Chick/Duck Limb Beads & Amphibian Endocrinology',
      whatItEstablishes:
        'Gudernatsch’s thyroid metamorphosis experiments, Zou & Niswander’s BMP/Gremlin chick-duck webbing experiments, and Horvitz & Sulston’s C. elegans lineage maps directly prove regulated apoptosis sculpts animal anatomy.',
      whatRemainsUncertain:
        'Harnessing regenerative blastema signals (like axolotl salamanders regrowing whole limbs without scarring) for human medicine remains an exciting frontier.',
      analogyLimit:
        'Apoptosis is not cellular breakdown from starvation—cells actually spend ATP to package their fragments neatly so neighboring tissue stays unharmed.',
      sources: [
        {
          citation: 'Zou, H. & Niswander, L. (1996). Requirement for BMP signaling in interdigital apoptosis and scale formation.',
          institutionOrJournal: 'Science (AAAS)',
          url: 'https://www.science.org/doi/10.1126/science.272.5262.738',
        },
        {
          citation: 'Tata, J. R. (2006). Amphibian metamorphosis as a model for the developmental actions of thyroid hormone.',
          institutionOrJournal: 'Molecular and Cellular Endocrinology',
          url: 'https://www.sciencedirect.com/science/article/abs/pii/S0303720705003990',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Endocrine Broadcast Signaling',
        bridgeTitle: 'How Hormones Coordinate Whole Bodies in Unit 6',
        explanation:
          'Next in Unit 6, see how bloodstream hormones team up with fast nerve wires to regulate temperature, blood sugar, and oxygen delivery.',
        targetLessonId: 'bio-c-6-1',
      },
    ],
  }),
];
