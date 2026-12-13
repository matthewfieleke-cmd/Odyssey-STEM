import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

export const BIO_CODE_OF_LIFE_COURSE_LESSON: Lesson = buildBiologyLesson({
  id: 'bio-code-of-life',
  unitId: 'bio-u4',
  track: 'flagship',
  courseCode: 'B4.1',
  badgeLabel: 'Flagship Lab',
  title: 'The Code of Life: From DNA to Protein Folding',
  subtitle: 'Each nucleated human cell holds ~6.2 billion DNA base pairs—yet swapping one single letter can reshape a folded protein',
  durationMinutes: 7,
  difficulty: 'Foundational',
  standardsTag: 'NGSS HS-LS1-1 · AP Biology 6.4 · Central Dogma & Mutations',
  centralQuestion: 'How does a 4-letter DNA alphabet build 3D protein machines—and why can swapping a single letter (GAG → GUG) deform red blood cells?',
  interactionSummary: 'Mutate a live 12-base DNA strand letter by letter and watch mRNA codons, amino acid chemistry, and 3D protein folding react instantly.',
  observableOutcome: 'Transcribe DNA triplets into mRNA codons, translate codons into amino acids, and explain why 4³ = 64 triplets encode 20 amino acids.',
  prerequisiteIds: ['bio-c-1-1', 'bio-c-2-1'],
  prerequisites: ['Cells & ribosomes (B1.1) and folded protein enzymes (B2.1)'],
  learningObjectives: [
    'Transcribe a DNA template strand into complementary mRNA codons (using U in place of T)',
    'Calculate why 3-letter codons (4³ = 64) are the minimum length able to encode 20 amino acids + STOP',
    'Predict how swapping GAG → GUG replaces water-loving Glu with hydrophobic Val in sickle-cell hemoglobin',
  ],
  investigateTitle: 'Mutate a Live DNA Strand & Watch Folding Shift',
  investigatePrompt:
    'Click any {{term:dna|DNA}} letter below to mutate it and watch {{term:mrna|mRNA}} {{term:codon|codons}}, {{term:amino-acid|amino acids}}, and protein folding update live! Try mutating base #5 (`T → A`) to trigger the `GAG → GUG` {{term:hydrophobic|hydrophobic}} sickle-cell swap, then try base #6 (`C → T`) for a silent wobble swap.',
  investigateCallout:
    'Each nucleated human cell holds a diploid genome of `~6.2 billion` base pairs—yet changing ONE letter in β-globin (`GAG → GUG`) swaps charged Glu for oily {{term:hydrophobic|hydrophobic}} Valine!',
  investigateWidget: {
    type: 'bio-system',
    initialDna: 'TACCTCTTACTG',
    allowMutation: true,
    highlightMutantIndex: 4,
    promptHint: 'Tap base #5 (T → A) to turn mRNA codon #2 from GAG (Glu) into GUG (Val), or tap base #6 (C → T) for silent GAA (Glu)!',
  },
  explainTitle: 'The Central Dogma: Sequence Shapes Chemistry',
  explainPrompt:
    '{{term:dna|DNA}} keeps master instructions safe in the nucleus; {{term:mrna|mRNA}} carries a working copy to ribosomes; and 3-letter {{term:codon|codons}} string polar, charged, and {{term:hydrophobic|hydrophobic}} {{term:amino-acid|amino acids}} that fold into 3D shape.',
  formulaEquation: 'DNA (3′→5′) ⟶ mRNA (5′→3′) ⟶ Amino Acid Chain ⟶ 3D Protein',
  formulaCaption: 'Reading 4 bases in non-overlapping {{term:codon|codons}} of 3 yields `4³ = 64` words—enough for all 20 {{term:amino-acid|amino acids}} plus STOP signals.',
  workedExample: {
    title: 'Tracing the Sickle-Cell Point Mutation (GAG → GUG)',
    problem: 'Trace transcription and translation of hemoglobin β-globin codon #6 when template DNA 3′-CTC-5′ mutates at its middle letter to 3′-CAC-5′.',
    steps: [
      { expression: 'Normal: DNA 3′-CTC-5′ → mRNA 5′-GAG-3′ → Glu (water-loving)', explanation: 'C pairs with G and T pairs with A; negatively charged Glutamic Acid sits happily in blood water.' },
      { expression: 'Mutant: DNA 3′-CAC-5′ → mRNA 5′-GUG-3′ → Val (oily hydrophobic)', explanation: 'Exposed nonpolar Valine sticks to neighboring hemoglobin molecules at low O₂, stiffening cells into sickles.' },
    ],
    takeaway: 'One DNA letter change can swap side-chain water affinity and remodel an entire cell’s behavior.',
  },
  professorNoteTitle: 'Why Triplets Beat Pairs—and Buffer Mistakes',
  professorNoteFormula: '4¹ = 4   |   4² = 16 (< 20)   |   4³ = 64 (≥ 20 + STOP)',
  professorNoteBody:
    'Physicist George Gamow reasoned from pure math that 2-letter codons (4² = 16) could never name 20 amino acids, forcing at least 3-letter triplets (4³ = 64). Because 61 codons map onto 20 amino acids plus 3 STOP signals, the genetic code has built-in error tolerance: third-letter "wobble" mutations (like GAG → GAA) frequently encode the exact same amino acid!',
  professorNoteValidity:
    'Nearly universal across Bacteria, Archaea, plants, and animals—powerful evidence that all life shares one common ancestor.',
  practiceTitle: 'Count All Possible 3-Letter Genetic Codons',
  practicePrompt:
    '`mRNA` uses an alphabet of `4` chemical letters (`A`, `U`, `C`, `G`) read in `3-letter` triplets (`codons`), where any of the 4 letters can sit in slot 1, slot 2, and slot 3 (`4 × 4 × 4`). How many **distinct 3-letter codons** exist in the genetic code?',
  mathInput: {
    prompt: 'Enter total distinct 3-letter codons (4³):',
    correctAnswer: 64,
    tolerance: 0.1,
    unit: 'codons',
    hint: 'Multiply 4 choices for letter 1 × 4 choices for letter 2 × 4 choices for letter 3.',
    explanation: '64 codons! 61 specify the 20 amino acids (with helpful redundancy) and 3 (UAA, UAG, UGA) signal STOP.',
    misconceptions: [
      { value: '12', feedback: '4 + 4 + 4 (or 4 × 3) is 12; independent positions multiply: 4 × 4 × 4 = 64!' },
      { value: '16', feedback: '16 is 4² (2-letter pairs, too few for 20 amino acids!). Multiply by 4 once more for 3-letter triplets.' },
    ],
  },
  quizTitle: 'Substitution vs. Single-Letter Deletion',
  quizPrompt: 'Compare swapping 1 DNA base near the start of a 300-amino-acid enzyme gene against DELETING 1 DNA base near the start.',
  quizQuestion: 'Why is deleting 1 single DNA base almost always far more destructive than substituting 1 base?',
  quizOptions: [
    {
      id: 'frameshift',
      label: 'Deleting 1 base shifts the 3-letter reading frame for every codon downstream (a frameshift), scrambling the rest of the protein',
      isCorrect: true,
      feedback: 'Correct! Because ribosomes read non-overlapping triplets with no spaces, losing 1 letter shifts every triplet after it and usually hits an early STOP.',
    },
    {
      id: 'divisible-10',
      label: 'Ribosomes refuse to bind any mRNA strand whose total length is not divisible by 10',
      isCorrect: false,
      feedback: 'Ribosomes start at AUG and step 3 bases at a time regardless of total strand length.',
    },
    {
      id: 'milder',
      label: 'Deleting 1 base is milder because it only trims one-third of one amino acid',
      isCorrect: false,
      feedback: 'You cannot build a third of an amino acid—the ribosome pulls the next base over, corrupting every codon downstream!',
    },
    {
      id: 'blocks-u',
      label: 'Deleting 1 DNA base stops RNA polymerase from inserting Uracil (U)',
      isCorrect: false,
      feedback: 'Transcription still runs smoothly; the reading-frame disaster strikes during triplet translation on the ribosome.',
    },
  ],
  howWeKnow: {
    dataKind: 'direct-measurement',
    dataLabel: 'Triplet Frameshift Genetics & Hemoglobin Crystallography',
    whatItEstablishes: 'Crick & Brenner’s 1961 viral frameshift trials, Nirenberg’s codon-decoding tubes, and Ingram’s sickle-cell peptide analysis proved the triplet code and Glu→Val swap.',
    whatRemainsUncertain: 'Predicting how flexible disordered protein regions dance and partner inside crowded living cells remains an active structural-biology frontier.',
    analogyLimit: 'Unlike rigid computer code, eukaryotic cells can splice one mRNA transcript in alternative ways to build multiple related proteins from one gene.',
    sources: [
      {
        citation: 'Crick, F. H. C., Barnett, L., Brenner, S., & Watts-Tobin, R. J. (1961). General nature of the genetic code for proteins.',
        institutionOrJournal: 'Nature',
        url: 'https://www.nature.com/articles/1921227a0',
      },
      {
        citation: 'Ingram, V. M. (1957). Gene mutations in human haemoglobin: the chemical difference between normal and sickle cell haemoglobin.',
        institutionOrJournal: 'Nature',
        url: 'https://www.nature.com/articles/180326a0',
      },
    ],
  },
  connections: [
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Polar vs. Nonpolar Molecules',
      bridgeTitle: 'Water Polarity Drives Protein Folding',
      explanation: 'Polar water molecules push greasy nonpolar amino-acid side chains inward, folding linear chains into 3D shapes.',
      targetLessonId: 'chem-bonding',
    },
    {
      targetSubjectId: 'cs',
      targetConcept: 'Fixed-Length Digital Codes',
      bridgeTitle: 'DNA as a 2-Bit-Per-Base Block Code',
      explanation: '4 bases carry 2 bits each, so a 3-letter codon is a 6-bit codeword (2⁶ = 64 states).',
      targetLessonId: 'cs-binary-search',
    },
  ],
});

export const MODULE_4_DNA_INHERITANCE: Lesson[] = [
  BIO_CODE_OF_LIFE_COURSE_LESSON,

  buildBiologyLesson({
    id: 'bio-c-4-1',
    unitId: 'bio-u4',
    courseCode: 'B4.2',
    title: 'DNA Replication, Mitosis & Meiosis',
    subtitle: 'How one fertilized cell copies its manual into trillions of body cells—yet halves it to make gametes',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-4 · HS-LS3-1 · Cell Division',
    centralQuestion: 'If a maple leaf cell holds 26 chromosomes, how does a growing root make identical 26-chromosome cells while pollen and ovules carry exactly 13?',
    interactionSummary: 'Compare complementary DNA copying, faithful somatic mitosis (2n → 2n), and chromosome-halving meiosis (2n → n).',
    observableOutcome: 'Explain semiconservative DNA replication, contrast mitosis with meiosis, and compute 2ⁿ independent assortment combinations.',
    prerequisiteIds: ['bio-code-of-life', 'bio-c-3-3'],
    prerequisites: ['DNA base pairing (B4.1) and dividing plant meristems (B3.3)'],
    learningObjectives: [
      'Explain how A–T and C–G base pairing lets each unzipped DNA strand template a faithful copy',
      'Distinguish mitosis (growth & repair: 2n → 2n) from meiosis (gametes: 2n → n with crossing-over)',
      'Compute 2ⁿ gamete combinations from independent chromosome assortment',
    ],
    investigateTitle: 'Inspect DNA Copying, Mitosis & Meiosis',
    investigatePrompt:
      'Tap each step below to see how {{term:dna|DNA}} copies faithfully before {{term:mitosis-meiosis|mitosis}}, and how {{term:mitosis-meiosis|meiosis}} halves chromosome counts while shuffling parental alleles.',
    investigateCallout:
      'Without {{term:mitosis-meiosis|meiosis}} halving chromosomes before fertilization, human chromosome counts would double every generation: `46 → 92 → 184 → 368`!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'gene-switch-svg',
      specimenTitle: 'DNA Copying, Body-Cell Mitosis & Gamete Meiosis',
      dataKind: 'scientific-reconstruction',
      scaleLabel: '2 nm DNA Double Helix → µm Condensed Chromosomes',
      caption: 'Complementary strand copying feeds both identical mitosis and shuffled haploid meiosis.',
      hotspots: [
        {
          id: 'dna-template',
          label: 'Complementary DNA Unzip',
          xPct: 30,
          yPct: 32,
          scaleNote: 'A↔T · C↔G · ~1 error per 10⁹ bases',
          observation: 'Unzipping exposes two matching templates; DNA polymerase proofreads as it builds two identical double helices.',
          biologicalRole: 'Passes an accurate genetic manual to every new daughter cell.',
        },
        {
          id: 'mitosis-copy',
          label: 'Mitosis (2n → 2n Clones)',
          xPct: 50,
          yPct: 52,
          scaleNote: 'Growth, cambium rings & healing',
          observation: 'Copied sister chromatids separate cleanly so both daughter cells inherit all 2n chromosomes.',
          biologicalRole: 'Builds a whole maple tree or human body where leaf, skin, and muscle share the same genome.',
        },
        {
          id: 'meiosis-halve',
          label: 'Meiosis (2n → n Shuffled)',
          xPct: 75,
          yPct: 72,
          scaleNote: 'Eggs, sperm, pollen & ovules',
          observation: 'Maternal and paternal chromosome pairs swap segments (crossing-over) and deal 1 copy per pair into haploid gametes.',
          biologicalRole: 'Keeps species chromosome count steady across generations while making every sibling unique.',
        },
      ],
      analogyLimit:
        'DNA is closer to a conditional recipe book than a rigid architectural blueprint—environment and gene switches shape how recipes play out.',
    },
    explainTitle: 'Exact Body Copies vs. Shuffled Gamete Decks',
    explainPrompt:
      '{{term:mitosis-meiosis|Mitosis}} protects identity inside one body (`2n → 2n`), whereas {{term:mitosis-meiosis|meiosis}} flips an independent maternal-or-paternal coin for every chromosome pair (`2ⁿ` combinations) plus crossing-over!',
    formulaEquation: 'Gamete Combinations = 2ⁿ   (for n homologous pairs)',
    formulaCaption: 'In humans (`n = 23` pairs), `2²³ = 8,388,608` distinct chromosome deals per parent—before crossing-over!',
    workedExample: {
      title: 'Pollen Diversity in Common Bean (2n = 22)',
      problem: 'A bean plant has 2n = 22 chromosomes (n = 11 pairs). Ignoring crossing-over, how many chromosome combinations can its pollen carry?',
      steps: [
        { expression: 'Haploid pair count n = 22 / 2 = 11 pairs', explanation: 'Each pollen grain gets either maternal or paternal copy for each of 11 pairs.' },
        { expression: '2¹¹ = 2,048 distinct pollen combinations', explanation: 'Crossing-over multiplies this even further.' },
      ],
      takeaway: 'Meiosis generates astronomical sibling variety every generation without waiting for new mutations.',
    },
    professorNoteTitle: 'Proofreading Keeps Copying Errors Tiny Yet Non-Zero',
    professorNoteFormula: 'Error rate ≈ 10⁻⁹ per base per division (after proofreading)',
    professorNoteBody:
      'DNA polymerase occasionally slips (~1 in 100,000 letters), but its built-in backspace key (proofreading exonuclease) plus mismatch-repair enzymes fix 99.99% of typos down to ~1 error per billion copied letters. That tiny surviving trickle is low enough to keep tissues healthy, yet supplies the fresh mutations evolution tests over millennia.',
    professorNoteValidity:
      'RNA viruses that skip proofreading mutate ~10,000× faster, explaining why flu vaccines need regular updates.',
    practiceTitle: 'Count Gamete Combinations for 6 Chromosome Pairs',
    practicePrompt:
      'A species of mosquito has diploid chromosome count `2n = 12`, meaning `n = 6` homologous chromosome pairs. Ignoring crossing-over, how many **distinct chromosome combinations** (`2⁶`) can one parent deal into its gametes by independent assortment?',
    mathInput: {
      prompt: 'Enter gamete combinations (2⁶):',
      correctAnswer: 64,
      tolerance: 0.1,
      unit: 'combinations',
      hint: 'Multiply 2 by itself 6 times: 2 × 2 × 2 × 2 × 2 × 2.',
      explanation: '64 distinct gamete deals from just 6 chromosome pairs—and pairing two parents makes 64 × 64 = 4,096 zygote combinations before crossing-over!',
      misconceptions: [
        { value: '12', feedback: '12 is 2 × 6; independent maternal/paternal coin flips multiply as 2⁶ = 64!' },
      ],
    },
    quizTitle: 'What Happens If Gametes Skip Meiosis?',
    quizPrompt: 'In a rare flower error, a diploid bean plant (2n = 22) forms unreduced pollen (22) and an unreduced egg (22) by mitosis, and they fuse.',
    quizQuestion: 'How many chromosomes will the resulting seedling carry?',
    quizOptions: [
      {
        id: 'polyploid',
        label: '4n = 44 chromosomes (doubled genome, called polyploidy—which actually gave rise to modern wheat and strawberries!)',
        isCorrect: true,
        feedback: 'Correct! Fusing 22 + 22 yields 44 chromosomes; polyploid whole-genome doubling is a major speciation route in plants.',
      },
      {
        id: 'twenty-two',
        label: '2n = 22, because fertilization automatically throws away half the DNA',
        isCorrect: false,
        feedback: 'Fertilization adds both gamete sets together; halving must happen beforehand in meiosis.',
      },
      {
        id: 'eleven',
        label: 'n = 11, because mitosis cuts chromosome number in half',
        isCorrect: false,
        feedback: 'Mitosis preserves full 2n count; meiosis is the division that halves 2n down to n.',
      },
      {
        id: 'zero',
        label: '0 chromosomes, because DNA cannot copy without meiosis',
        isCorrect: false,
        feedback: 'DNA copies before every mitosis and meiosis alike.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Meselson–Stahl ¹⁵N Gradients & Live Chromosome Imaging',
      whatItEstablishes: 'Meselson and Stahl (1958) used heavy nitrogen-15 to prove each daughter DNA helix keeps one old strand and builds one new strand.',
      whatRemainsUncertain: 'How paired chromosomes space crossovers evenly so every pair gets at least one stabilizing link is still studied.',
      analogyLimit: 'DNA doubles BEFORE mitosis starts—so dividing cells separate twin copies rather than ripping single genomes in half.',
      sources: [
        {
          citation: 'Meselson, M. & Stahl, F. W. (1958). The replication of DNA in Escherichia coli.',
          institutionOrJournal: 'PNAS',
          url: 'https://www.pnas.org/doi/10.1073/pnas.44.7.671',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Somatic Mutations & Environmental Carcinogenesis',
        bridgeTitle: 'Next: Percivall Pott & the First Environmental Carcinogen (1775)',
        explanation: 'See what happens when external coal-soot chemicals mutate DNA inside dividing somatic skin stem cells—and how epidemiology measures Relative Risk.',
        targetLessonId: 'bio-c-4-2b',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Combinatorics & Powers of Two',
        bridgeTitle: 'Meiosis Runs on Binary Combinatorics',
        explanation: 'Choosing maternal (0) or paternal (1) across n chromosome pairs is identical to counting n-bit binary strings (2ⁿ).',
        targetLessonId: 'math-m8-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-4-2b',
    unitId: 'bio-u4',
    courseCode: 'B4.2B',
    badgeLabel: 'Historical Lab',
    title: 'Percivall Pott & Chimney Sweeps’ Cancer (1775)',
    subtitle: 'How London’s climbing boys overturned humoral medicine and revealed environmental carcinogenesis',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS3-2 · Somatic DNA Mutation, Mitosis & Occupational Epidemiology',
    centralQuestion:
      'How did an 18th-century London surgeon prove an external workplace substance—coal soot—causes cancer years after exposure ends, overturning 2,000 years of humoral theory?',
    interactionSummary:
      'Predict why young former chimney sweeps developed carcinoma years after quitting, then vary soot exposure years and compare 1775 London against Danish daily-washing guilds.',
    observableOutcome:
      'Calculate epidemiological Relative Risk (RR = I_exposed / I_control) and explain why somatic DNA mutations in basal stem cells persist across mitotic cell divisions.',
    prerequisiteIds: ['bio-code-of-life', 'bio-c-4-1'],
    prerequisites: ['DNA mutations (B4.1) and somatic mitosis vs. meiosis (B4.2)'],
    learningObjectives: [
      'Compute epidemiological Relative Risk (RR) comparing disease incidence in an exposed occupational cohort against an unexposed control group',
      'Explain why chemical mutagens (such as coal-tar benzo[a]pyrene) cause long-latency cancer by mutating dividing somatic stem cells during mitosis',
      'Contrast somatic mutations (copied within one person’s body tissues) against germline meiotic mutations (passed to offspring)',
    ],
    investigateTitle: 'St. Bartholomew’s Ward (1775) — Predict the Soot Link First!',
    investigatePrompt:
      'After the 1666 Great Fire of London, builders constructed narrow, twisting `9-inch` coal chimneys—and master sweeps sent poor orphans as young as age `4` ("climbing boys") naked up hot, soot-choked flues. In **1775**, surgeon **Percivall Pott** realized patients with a rare skin carcinoma shared one childhood job. Lock in your prediction first, then test exposure years and Danish hygiene rules!',
    investigateCallout:
      'Notice the two breakthroughs at once: **Relative Risk (`RR = 60×`)** pinpoints coal soot before anyone knew DNA existed, and **Danish daily-bathing guild rules** slash incidence by `>85%`!',
    investigateWidget: {
      type: 'bio-historical-lab',
      mode: 'pott-soot-epidemiology',
      initialExposureYears: 10,
    },
    explainTitle: 'Relative Risk & Why Mitosis Remembers Soot Years Later',
    explainPrompt:
      'Epidemiologists measure how strongly an exposure is linked to disease by dividing incidence in the exposed group (`I_exposed`) by baseline incidence in an unexposed comparison group (`I_control`). Biologically, polycyclic aromatic hydrocarbons (benzo[a]pyrene) in coal soot chemically bind {{term:dna|DNA}} bases (`G → T` transversions) inside basal skin stem cells—and {{term:mitosis-meiosis|mitosis}} faithfully copies those somatic mutations for decades!',
    formulaEquation: 'Relative Risk (RR) = I_exposed / I_control',
    formulaCaption:
      '`RR = 1` means zero added risk; `RR = 60` means the exposed cohort develops the disease at **60 times** the baseline rate of unexposed workers!',
    workedExample: {
      title: 'Quantifying Occupational Relative Risk in 18th-Century Trades',
      problem:
        'Suppose a longitudinal hospital registry tracks 1,000 former London climbing boys (`30` develop soot carcinoma: `I_exposed = 30 / 1,000`) alongside 4,000 unexposed London carpenters and bakers (`2` develop the carcinoma: `I_control = 2 / 4,000 = 0.5 / 1,000`). What is the Relative Risk (`RR`)?',
      steps: [
        {
          expression: 'I_exposed = 30 / 1,000 = 0.030   |   I_control = 2 / 4,000 = 0.0005 (0.5 per 1,000)',
          explanation: 'Convert both cohorts to a common per-1,000 incidence denominator first so different group sizes never distort the comparison.',
        },
        {
          expression: 'RR = 30 / 0.5 = 60×',
          explanation: 'Chimney sweeps faced 60 times the carcinoma risk of unexposed workers—an unmistakable environmental signal!',
        },
      ],
      takeaway:
        'Standardizing incidence rates (`cases / population`) lets observational epidemiology uncover hidden environmental carcinogens across real human workplaces.',
    },
    professorNoteTitle: 'From 9-Inch Georgian Flues to Benzo[a]pyrene & Modern Workplace Safety',
    professorNoteFormula: 'Benzo[a]pyrene → CYP1A1 Epoxide → Guanine DNA Adduct (TP53 G→T Mutation)',
    professorNoteBody:
      'Why Britain in 1775? London’s massive shift from wood to sea-coal collided with narrow post-1666 brick flues and unregulated parish child-apprentice labor. While Denmark’s chimney-sweep guild mandated daily washing and protective clothing—virtually eliminating the cancer—British Parliament resisted full bans on child climbing boys through 1788 and 1834 until Lord Shaftesbury’s 1875 Chimney Sweepers Act finally enforced licensing! In 1915 Yamagiwa reproduced Pott’s discovery experimentally with coal tar, and in 1933 Ernest Kennaway isolated its exact mutagen: benzo[a]pyrene—the same carcinogen later identified in cigarette smoke and diesel exhaust.',
    professorNoteValidity:
      'Somatic vs. Germline boundary: because coal soot mutates somatic epidermal stem cells rather than meiotic germ cells, the cancer develops in the exposed worker (often after a 10–20 year multi-hit latency) and is NOT inherited by their children.',
    practiceTitle: 'Your Turn: Compute Occupational Relative Risk',
    practicePrompt:
      'In a modern occupational health study of unprotected coal-tar pitch roofers, `24` out of `1,000` exposed workers develop skin lesions (`I_exposed = 24` per `1,000`), compared with `3` out of `2,000` unexposed office workers (`I_control = 1.5` per `1,000`). What is the **Relative Risk (`RR`)** for the exposed roofers?',
    mathInput: {
      prompt: 'Enter the Relative Risk RR (I_exposed / I_control):',
      correctAnswer: 16,
      tolerance: 0.1,
      unit: '×',
      hint: 'Both rates are already expressed per 1,000 people: divide I_exposed (24) by I_control (1.5).',
      explanation:
        '24 / 1.5 = 16×! Exposed workers suffer 16 times the baseline incidence—triggering mandatory PPE, ventilation, and chemical substitution.',
      misconceptions: [
        {
          value: '8',
          feedback: '24 ÷ 3 = 8 divides raw case counts without adjusting for the 2× larger control population (2,000 vs. 1,000)! Divide rates per 1,000: 24 ÷ 1.5.',
        },
        {
          value: '22.5',
          feedback: '24 − 1.5 = 22.5 per 1,000 is the Risk Difference; Relative Risk is the ratio 24 ÷ 1.5!',
        },
      ],
    },
    quizTitle: 'Apply It: Somatic Latency & Modern Cancer Prevention',
    quizPrompt:
      'Connect Percivall Pott’s 1775 climbing-boy observations to mitosis (B4.2) and modern environmental oncology (UV sunscreen, asbestos abatement, and smoking cessation).',
    quizQuestion:
      'Why did several of Pott’s patients develop soot carcinoma at age 22 even though they had completely stopped climbing chimneys at age 14?',
    quizOptions: [
      {
        id: 'mitotic-stem-memory',
        label: 'Coal-tar mutagens permanently altered DNA in basal skin stem cells during childhood; mitosis copied those mutations forward until additional hits triggered uncontrolled division',
        isCorrect: true,
        feedback:
          'Correct! Carcinogenesis typically requires multiple accumulated somatic mutations (such as in TP53), so childhood stem-cell DNA damage persists silently through years of mitosis.',
      },
      {
        id: 'meiosis-inherited',
        label: 'Meiosis reversed their childhood skin cells back into unfertilized gametes at age 22',
        isCorrect: false,
        feedback:
          'Skin basal cells divide solely by somatic mitosis (2n → 2n); meiosis occurs only in ovaries and testes to produce gametes.',
      },
      {
        id: 'humoral-bile-delay',
        label: 'Internal black-bile humors always wait until age 21 regardless of workplace chemical exposure',
        isCorrect: false,
        feedback:
          'Danish sweeps of the exact same age who washed off coal soot daily rarely developed the tumor—proving external chemical exposure, not humoral age, drove the risk!',
      },
      {
        id: 'rna-half-life',
        label: 'A single mRNA molecule transcribed at age 10 survived intact in the cytoplasm for 12 years without ever degrading',
        isCorrect: false,
        feedback:
          'Most mRNA transcripts degrade within minutes to hours; long-term cellular memory of chemical mutagens resides in replicated nuclear DNA!',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Pott (1775) Chirurgical Observations & Kennaway (1933) Benzo[a]pyrene Isolation',
      whatItEstablishes:
        'Pott’s 1775 clinical cohort comparison established the first proven environmental cause of human cancer, later traced chemically to benzo[a]pyrene diol-epoxide DNA adducts.',
      whatRemainsUncertain:
        'Predicting why two individuals with similar cumulative carcinogen exposure experience different decades-long latency depends on DNA-repair polymorphisms and clonal stem-cell competition.',
      analogyLimit:
        'High Relative Risk (e.g., RR = 60×) proves strong population causation, yet carcinogenesis is probabilistic rather than a deterministic switch—every reduced year of exposure lowers cumulative mutation probability.',
      sources: [
        {
          citation: 'Pott, P. (1775). Chirurgical Observations Relative to the Cataract, the Polypus of the Nose, the Cancer of the Scrotum, etc.',
          institutionOrJournal: 'Hawes, Clarke & Collins, London / National Library of Medicine',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2073516/',
        },
        {
          citation: 'Phillips, D. H. (1983). Fifty years of benzo(a)pyrene.',
          institutionOrJournal: 'Nature 303, 468–472',
          url: 'https://www.nature.com/articles/303468a0',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Differential Gene Expression',
        bridgeTitle: 'Next: How Regulatory Gene Switches Control Cell Identity',
        explanation: 'Move from damaged growth-control genes in cancer to how healthy regulatory switches specialize identical genomes into leaves, roots, and neurons.',
        targetLessonId: 'bio-c-4-2',
      },
      {
        targetSubjectId: 'biology',
        targetConcept: 'John Snow & Spatial Epidemiology',
        bridgeTitle: 'Forward to 1854 London: John Snow’s Cholera Natural Experiment',
        explanation: 'See how Pott’s cohort comparison evolved into John Snow’s 1854 Broad Street map and mixed-street waterworks Relative Risk proof.',
        targetLessonId: 'bio-c-8-6b',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-4-2',
    unitId: 'bio-u4',
    courseCode: 'B4.3',
    title: 'Same DNA, Different Cells: Gene Switches',
    subtitle: 'How regulatory proteins turn one genome into a green leaf cell, a pale root hair, or a firing neuron',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-1 · HS-LS3-1 · Gene Regulation',
    centralQuestion: 'A maple leaf cell and root hair carry 100% identical DNA—why is one packed with green chloroplasts while the other pumps minerals in the dark?',
    interactionSummary: 'Inspect enhancer switches, transcription factors, and packed chromatin turning genes ON in leaves and OFF in roots.',
    observableOutcome: 'Explain cell specialization through differential gene expression rather than deleting unused DNA.',
    prerequisiteIds: ['bio-c-4-1'],
    prerequisites: ['Central dogma (B4.1) and mitosis (B4.2)'],
    learningObjectives: [
      'Refute the misconception that specialized body cells delete genes they do not use',
      'Explain how transcription-factor proteins bind regulatory switches to transcribe tissue-specific mRNA',
      'Compute active gene counts from total genome size and expression fraction',
    ],
    investigateTitle: 'Compare Gene Switches in Leaf vs. Root Cells',
    investigatePrompt:
      'Tap the switches below. Both cells hold identical {{term:dna|DNA}}, yet {{term:mitosis-meiosis|gene regulation}} opens chlorophyll recipes in leaves while locking them tight in underground roots!',
    investigateCallout:
      'Specialization never tears pages out of the {{term:dna|DNA}} manual—it bookmarks active chapters open for {{term:mrna|mRNA}} copying and spools unused chapters shut!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'gene-switch-svg',
      specimenTitle: 'Differential Gene Expression Across Identical Genomes',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Enhancer Switch · Transcription Factor · RNA Polymerase',
      caption: 'Leaf cell and root cell holding identical nuclear DNA yet expressing distinct mRNA sets.',
      hotspots: [
        {
          id: 'enhancer-on',
          label: 'Leaf Switch ON',
          xPct: 30,
          yPct: 36,
          scaleNote: 'Light-triggered activator proteins',
          observation: 'Activators dock upstream of chlorophyll genes and invite RNA polymerase to copy thousands of mRNAs.',
          biologicalRole: 'Builds solar machinery only where sunlight actually hits.',
        },
        {
          id: 'repressed-off',
          label: 'Silent Gene in Root',
          xPct: 30,
          yPct: 72,
          scaleNote: 'Tightly spooled chromatin',
          observation: 'In root cells, those exact chlorophyll genes stay intact—just wrapped tightly around spool proteins.',
          biologicalRole: 'Saves massive ATP by not building chloroplasts in pitch-dark dirt.',
        },
        {
          id: 'root-on',
          label: 'Root Mineral Pump ON',
          xPct: 74,
          yPct: 72,
          scaleNote: 'Root-specific switches active',
          observation: 'Root activators unlock nitrate-pump and root-hair genes instead.',
          biologicalRole: 'Creates specialized underground organs from the exact same genome.',
        },
      ],
      analogyLimit:
        'Most eukaryotic genes act like smooth dimmer dials controlled by several switches together rather than a single binary wall toggle.',
    },
    explainTitle: 'One Genome, Hundreds of Active Subsets',
    explainPrompt:
      'In 1958, F. C. Steward grew a whole green carrot plant—leaves, flowers, and seeds—from **one single colorless root cell**, proving differentiated cells still keep every gene intact!',
    formulaEquation: 'Cell Type = Shared DNA + Active Transcription Switches',
    formulaCaption: 'Single-cell {{term:mrna|mRNA}} sequencing shows each tissue reads out its own tailored slice of the genome.',
    workedExample: {
      title: 'Bacterial Smart Switches (The Lac Operon)',
      problem: 'E. coli swims in glucose with zero milk sugar (lactose) nearby. Why does it keep its lactose-digesting enzyme genes switched OFF until lactose appears?',
      steps: [
        { expression: 'No lactose → repressor protein blocks lac DNA', explanation: 'Prevents wasting ATP and amino acids on idle enzymes.' },
        { expression: 'Lactose arrives → binds repressor → lifts roadblock!', explanation: 'Within minutes the cell transcribes mRNA and digests the new meal.' },
      ],
      takeaway: 'Every cell saves energy by building proteins only where and when they are needed.',
    },
    professorNoteTitle: 'Why Switch Mutations Reshape Bodies Safely',
    professorNoteFormula: 'Active Genes = f_expressed × Total Genes',
    professorNoteBody:
      'If a mutation breaks an essential structural protein everywhere, the embryo often fails. By contrast, tweaking one tissue enhancer switch changes when or where that gene turns on (say, lengthening bat finger bones without altering spine bones!). Single-cell RNA sequencing now reads active mRNA switches across thousands of cells at once.',
    professorNoteValidity:
      'Rare exceptions do edit body DNA: mature human red blood cells eject their nuclei, and immune B/T cells shuffle antibody gene segments.',
    practiceTitle: 'Calculate Active Genes Inside One Human Cell Type',
    practicePrompt:
      'The human genome contains roughly `20,000` protein-coding genes, and a specialized liver cell actively transcribes about `40%` of them (`housekeeping` + `liver-specific` genes). Roughly how many **protein-coding genes** are switched ON in that liver cell?',
    mathInput: {
      prompt: 'Enter active genes (40% of 20,000):',
      correctAnswer: 8000,
      tolerance: 10,
      unit: 'genes',
      hint: 'Multiply 20,000 genes by 0.40.',
      explanation: '8,000 active genes—while the other ~12,000 (like eye-lens crystallin or feather/hair keratin genes) sit safely spooled shut in the same nucleus!',
      misconceptions: [
        { value: '12000', feedback: '12,000 (60%) are silent—40% active is 20,000 × 0.40 = 8,000!' },
      ],
    },
    quizTitle: 'Cloning a Whole Green Tree From One Root Cell',
    quizPrompt: 'A botanist places one colorless maple root cell on hormone gel, and it divides into a complete green maple sapling with chlorophyll-packed leaves.',
    quizQuestion: 'What does this experiment prove about DNA during cell specialization?',
    quizOptions: [
      {
        id: 'kept-all',
        label: 'The root cell still held intact copies of every leaf and chlorophyll gene—they were simply switched off underground',
        isCorrect: true,
        feedback: 'Correct! Growing green leaves from a root cell proves specialization works by switching genes off and on, never deleting them.',
      },
      {
        id: 'gel-genes',
        label: 'The hormone gel injected new maple leaf DNA into the root cell',
        isCorrect: false,
        feedback: 'Nutrient gel contains sugars, salts, and small hormone signals—zero maple DNA!',
      },
      {
        id: 'reinvented',
        label: 'Random mutations reinvented thousands of photosynthesis genes overnight',
        isCorrect: false,
        feedback: 'Random typos cannot recreate thousands of complex enzymes in days; hormones unlocked existing silent genes.',
      },
      {
        id: 'tiny-leaves',
        label: 'Root cells keep miniature adult leaves folded inside their vacuoles',
        isCorrect: false,
        feedback: 'Leaves are multicellular organs built fresh when shoot-development genes switch on.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Cloning (Steward 1958; Gurdon 1962) & Single-Cell RNA-Seq',
      whatItEstablishes: 'Plant cloning, John Gurdon’s frog nuclear transfer, and single-cell mRNA atlases confirm shared nuclear DNA with tissue-specific gene expression.',
      whatRemainsUncertain: 'Predicting exact expression levels from folded 3D enhancer loops remains a major computational biology challenge.',
      analogyLimit: 'Even "silent" genes occasionally flick open for a stray mRNA molecule—cellular switches are statistical, not rust-welded.',
      sources: [
        {
          citation: 'Gurdon, J. B. (2012). The Egg and the Nucleus: A Battle for Supremacy (Nobel Lecture).',
          institutionOrJournal: 'Nobel Prize in Physiology or Medicine',
          url: 'https://www.nobelprize.org/prizes/medicine/2012/gurdon/lecture/',
        },
        {
          citation: 'Jacob, F. & Monod, J. (1961). Genetic regulatory mechanisms in the synthesis of proteins.',
          institutionOrJournal: 'Journal of Molecular Biology',
          url: 'https://www.sciencedirect.com/science/article/abs/pii/S0022283661800727',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Embryonic Morphogen Gradients',
        bridgeTitle: 'How Developing Embryos Know Which Switch to Flip',
        explanation: 'Unit 5 shows how chemical concentration gradients tell cells whether they sit at the head, tail, shoot, or root.',
        targetLessonId: 'bio-c-5-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-4-3',
    unitId: 'bio-u4',
    courseCode: 'B4.4',
    title: 'Mendelian Ratios & Polygenic Bell Curves',
    subtitle: 'Why flower color splits 3:1 while human height and beak depth form smooth bell curves',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS3-3 · Probability & Quantitative Genetics',
    centralQuestion: 'Why do single-gene traits split into neat 3:1 categories, whereas height and seed weight vary smoothly across a continuous bell curve?',
    interactionSummary: 'Test replicate Pp × Pp flower plots to see finite-sample scatter around 75%, then connect multi-gene inheritance to bell curves.',
    observableOutcome: 'Predict Mendelian cross probabilities, recognize small-sample random scatter, and explain smooth polygenic traits.',
    prerequisiteIds: ['bio-c-4-1', 'bio-c-4-2'],
    prerequisites: ['Meiosis and allele segregation (B4.2)'],
    learningObjectives: [
      'Predict offspring probabilities for monohybrid crosses (Pp × Pp → 75% dominant, Pp × pp → 50%)',
      'Explain why small pods bounce randomly around 3:1 while pooled replicates converge on 75%',
      'Explain how adding many small-effect genes plus environment creates smooth bell curves',
    ],
    investigateTitle: 'Test Replicate Crosses & Polygenic Bell Curves',
    investigatePrompt:
      'Cross two hybrid purple plants (`Pp × Pp`, expected `75%` purple) across 5 plots of 40 seeds each. Predict how real biological probability behaves across {{term:inheritance-plasticity|Mendelian and polygenic}} traits!',
    investigateCallout:
      '`3:1` is a coin-flip forecast, not a rigid quota: individual 40-seed plots bounce from `70%` to `82.5%`, while pooling 200 seeds lands right on `75.5%`!',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'punnett-variation-svg',
      experimentTitle: 'Replicate Flower Crosses (n = 40 seedlings/plot) vs. Polygenic Height',
      dataKind: 'simulated-model',
      dataSourceNote: 'Binomial sampling calibrated to Mendel F₂ crosses (expected 75% for Pp × Pp, 50% for Pp × pp).',
      question: 'Across 5 independent plots of 40 seedlings from Pp × Pp (expected 75% purple), what do the percentages look like?',
      predictionOptions: [
        {
          id: 'exact-75',
          label: 'Every plot hits 75.0% purple (30 purple, 10 white) with zero variation',
          isSupported: false,
          feedback: 'Independent fertilizations act like coin flips—40 flips naturally bounce a few seeds above or below 30.',
        },
        {
          id: 'scatter-around-75',
          label: 'Plots bounce around ~70–83% purple individually while averaging ~75% overall',
          isSupported: true,
          feedback: 'Supported! Small samples show random binomial scatter; large combined totals converge tightly on 75%.',
        },
        {
          id: 'half-purple',
          label: 'Plots average 50% purple because two alleles always split 50:50 in phenotypes',
          isSupported: false,
          feedback: '50% happens in Pp × pp; in Pp × Pp, three of four Punnett boxes (PP, Pp, pP) make purple pigment (75%).',
        },
      ],
      metricLabel: 'Purple-Flowered Seedlings',
      unit: '%',
      treatments: [
        {
          id: 'pp-ctrl',
          label: 'pp × pp White Control',
          isControl: true,
          setupSummary: 'True-breeding white × white check for stray pollen.',
          replicates: [0.0, 0.0, 0.0, 0.0, 0.0],
          unit: '%',
          modelPrediction: 0.0,
          interpretation: 'Confirms zero outside pollen contamination.',
        },
        {
          id: 'testcross',
          label: 'Pp × pp Testcross (Expected 50%)',
          setupSummary: 'Hybrid purple × white (5 plots × 40 seeds).',
          replicates: [45.0, 52.5, 47.5, 55.0, 50.0],
          unit: '%',
          modelPrediction: 50.0,
          interpretation: 'Mean = 50.0% with natural 45–55% plot spread.',
        },
        {
          id: 'f2-cross',
          label: 'Pp × Pp F₂ Cross (Expected 75%)',
          setupSummary: 'Hybrid × hybrid (5 plots × 40 seeds = 200 total).',
          replicates: [70.0, 77.5, 72.5, 82.5, 75.0],
          unit: '%',
          modelPrediction: 75.0,
          interpretation: 'Pooled mean = 75.5%—confirming 3:1 segregation!',
        },
      ],
      revisionPrompt:
        'When 10+ genes each add +1 cm to height (plus sunlight and water differences), discrete steps blend into a smooth bell curve!',
      analogyLimit:
        'Single-gene Punnett squares are clean entry points, but most human and wild traits (height, beak depth, blood pressure) are polygenic across hundreds of genes.',
    },
    explainTitle: 'How Discrete Genes Sum Into Smooth Curves',
    explainPrompt:
      'R. A. Fisher showed in 1918 that {{term:inheritance-plasticity|polygenic inheritance}} is not rival to Mendel—adding dozens of tiny Mendelian `AA/Aa/aa` steps plus environment automatically draws a smooth bell curve!',
    formulaEquation: 'Total Trait Variance: V_P = V_G (genes) + V_E (environment)',
    formulaCaption: '{{term:inheritance-plasticity|Heritability}} `h² = V_A / V_P` measures what fraction of **population variation** comes from additive alleles.',
    workedExample: {
      title: 'Step Classes From 1 Gene vs. 6 Additive Genes',
      problem: '1 additive gene gives 3 height steps (0, 1, or 2 tall alleles). How many steps do k = 6 additive genes produce (2k + 1)?',
      steps: [
        { expression: 'Max tall alleles across 6 diploid genes = 2 × 6 = 12', explanation: 'Offspring can inherit anywhere from 0 up to 12 tall alleles.' },
        { expression: 'Total steps = 12 + 1 = 13 steps', explanation: 'Add slight soil/nutrition differences and 13 steps smooth into one continuous bell curve!' },
      ],
      takeaway: 'Smooth variation is what many discrete Mendelian genes look like when they team up.',
    },
    professorNoteTitle: 'Heritability Measures Population Spread, Never Individual Destiny',
    professorNoteFormula: 'h² = V_A / V_P   (0 ≤ h² ≤ 1)',
    professorNoteBody:
      'Grow genetically varied bean seeds in identical greenhouse pots (tiny V_E), and almost all height differences come from genes (h² near 0.9). Plant those exact same seeds across rocky drought patches and rich loam (huge V_E), and h² drops below 0.4 without a single DNA base changing! Heritability describes variance in a specific group and setting, never a fixed ceiling.',
    professorNoteValidity:
      '3:1 ratios assume unlinked genes, complete dominance, and equal survival of genotypes.',
    practiceTitle: 'Predict Expected Purple Seedlings Across 160 Offspring',
    practicePrompt:
      'You cross two heterozygous purple-flowered pea plants (`Pp × Pp`), where `PP`, `Pp`, and `pP` (`3 out of 4`, or `75%`) bloom purple and `pp` (`25%`) blooms white. Out of `160` total offspring seeds, how many **purple-flowered plants** do you expect on average?',
    mathInput: {
      prompt: 'Enter expected purple seedlings (75% of 160):',
      correctAnswer: 120,
      tolerance: 0.5,
      unit: 'plants',
      hint: 'Multiply 160 total seedlings by 0.75 (or 3/4).',
      explanation: '120 purple (and ~40 white) expected—with real biological runs landing close, say 115–125!',
      misconceptions: [
        { value: '40', feedback: '40 (25%) is the expected white recessive count—purple is 3/4 of 160 = 120!' },
        { value: '80', feedback: '80 (50%) is for Pp × pp; in Pp × Pp, 3 of 4 Punnett squares are purple (120)!' },
      ],
    },
    quizTitle: 'One Small Bean Pod Splits 5 Purple : 3 White',
    quizPrompt: 'A Pp × Pp cross yields a single pod of 8 seeds: 5 grow purple and 3 grow white (62.5% instead of 75%).',
    quizQuestion: 'What is the soundest scientific interpretation?',
    quizOptions: [
      {
        id: 'sample-size',
        label: 'Ordinary coin-flip luck in a tiny sample of 8 seeds—pool many pods together before judging whether 3:1 holds',
        isCorrect: true,
        feedback: 'Correct! In just 8 trials, landing 5:3 instead of 6:2 happens over 20% of the time by pure random chance.',
      },
      {
        id: 'disproved',
        label: 'Mendel’s laws are disproved because 5/8 does not equal 6/8',
        isCorrect: false,
        feedback: 'Probabilities forecast long-run averages, not exact counts in every tiny 8-seed pod.',
      },
      {
        id: 'mutated',
        label: 'One purple allele mutated into white inside that flower',
        isCorrect: false,
        feedback: 'New mutations (~10⁻⁹) are hundreds of millions of times rarer than ordinary 5:3 random segregation.',
      },
      {
        id: 'missing-dna',
        label: 'The 3 white seeds forgot to copy half their chromosomes',
        isCorrect: false,
        feedback: 'All 8 healthy plants are diploid (2n); three fertilizations simply paired p + p.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Mendelian Cross Archives & Modern GWAS',
      whatItEstablishes: 'Genome-wide association studies across hundreds of thousands of people confirm human height is shaped by thousands of small-effect Mendelian variants.',
      whatRemainsUncertain: 'Predicting non-linear gene-by-gene interactions across unfamiliar environments remains an active quantitative-genetics frontier.',
      analogyLimit: 'No trait is "100% genes with zero environment"—every gene requires a living environment to build a body.',
      sources: [
        {
          citation: 'Visscher, P. M., Hill, W. G., & Wray, N. R. (2008). Heritability in the genomics era — concepts and misconceptions.',
          institutionOrJournal: 'Nature Reviews Genetics',
          url: 'https://www.nature.com/articles/nrg2322',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Selection on Finches',
        bridgeTitle: 'Heritability Fuels the Breeder’s Equation in Unit 7',
        explanation: 'In B7.3 you will adjust heritability h² live and watch Galápagos finch beaks evolve across drought generations.',
        targetLessonId: 'bio-c-7-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-4-4',
    unitId: 'bio-u4',
    courseCode: 'B4.5',
    badgeLabel: 'Mystery Case',
    title: 'Clonal Hydrangeas & Phenotypic Plasticity',
    subtitle: 'Why genetically identical shrub cuttings bloom vivid blue in one yard and bright pink next door',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS3-2 · Phenotypic Plasticity',
    centralQuestion: 'Two cuttings clipped from the exact same hydrangea bush share 100% identical DNA—why does one bloom vivid blue under pines while its twin blooms pink beside a concrete walk?',
    interactionSummary: 'Compare soil-plasticity vs. mutation hypotheses on clonal hydrangeas and run a reciprocal common-garden swap.',
    observableOutcome: 'Distinguish phenotypic plasticity from genetic divergence using reciprocal-transplant experiments and heritability logic.',
    prerequisiteIds: ['bio-c-4-2', 'bio-c-4-3'],
    prerequisites: ['Gene switches (B4.3) and trait variance (B4.4)'],
    learningObjectives: [
      'Explain how one genotype produces different phenotypes across environments (phenotypic plasticity)',
      'Design a reciprocal-transplant / common-garden test separating DNA differences from environment',
      'Explain why additive heritability h² equals 0 within a 100% genetically identical clone group',
    ],
    investigateTitle: 'Solve the Identical-Clone Flower Color Puzzle',
    investigatePrompt:
      'Two stem cuttings from ONE hydrangea share `100%` identical {{term:dna|DNA}}, yet one blooms blue and one blooms pink. Inspect the specimen, then switch to **Test Hypotheses** to separate mutation from {{term:inheritance-plasticity|phenotypic plasticity}}!',
    investigateCallout:
      'A visible difference between two places NEVER proves a DNA difference on its own—only growing both in shared soil (**common garden**) separates genes from environment!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'gene-switch-svg',
      specimenTitle: 'Clonal Hydrangea Blue-vs-Pink Mystery',
      dataKind: 'direct-measurement',
      scaleLabel: 'Acidic Pine Soil (pH 5.2) vs. Lime-Rich Walk Soil (pH 6.8)',
      caption: 'Vegetative clones with identical DNA producing blue vs. pink flower sepals across neighboring yards.',
      hotspots: [
        {
          id: 'same-dna',
          label: '100% Identical Clone DNA',
          xPct: 30,
          yPct: 34,
          scaleNote: 'Grown by mitosis from one parent bush',
          observation: 'Both shrubs carry identical pigment synthesis genes and make the same base anthocyanin.',
          biologicalRole: 'Zero genetic variance (V_G = 0) between twin cuttings.',
        },
        {
          id: 'soil-env',
          label: 'Soil pH & Aluminum Ions',
          xPct: 74,
          yPct: 70,
          scaleNote: 'pH 5.2 frees Al³⁺ · pH 6.8 locks Al³⁺',
          observation: 'Acidic soil dissolves aluminum (Al³⁺) that enters vacuoles and turns pink pigment vivid blue!',
          biologicalRole: 'Reversible environmental chemistry reshaping color without changing DNA.',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A (soil plasticity) and Hypothesis B (new DNA mutation) fit seeing one blue bush and one pink bush. Pick one, then run the decisive swap test!',
      explanations: [
        {
          id: 'plasticity',
          label: 'Hypothesis A: Phenotypic plasticity — local soil chemistry flips petal color without altering DNA',
          summary: 'Predicts cuttings from BOTH bushes will bloom blue in pH 5.2 soil and pink in pH 6.8 soil.',
          consistentWithInitialData: true,
        },
        {
          id: 'mutation',
          label: 'Hypothesis B: Somatic mutation — one cutting permanently mutated its pigment gene',
          summary: 'Predicts cuttings from the pink bush will STAY pink even when planted in pH 5.2 acidic soil.',
          consistentWithInitialData: true,
        },
        {
          id: 'bees',
          label: 'Hypothesis C: Bees brush blue vs. pink paint onto open flowers',
          summary: 'Ruled out because bagged unopened buds already show blue vs. pink indoors.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'reciprocal-transplant',
          label: 'Plant fresh cuttings from BOTH bushes side-by-side in pH 5.2 soil and in pH 6.8 soil (reciprocal common garden)',
          whatItMeasures: 'Whether flower color follows parent origin or soil pH.',
          observedOutcome: '100% of cuttings in pH 5.2 bloom blue and 100% in pH 6.8 bloom pink, regardless of parent bush!',
          distinguishes: true,
          interpretation: 'Decisive! Reversible soil tracking eliminates mutation (B) and proves phenotypic plasticity (A).',
        },
        {
          id: 'photo-close',
          label: 'Photograph petals under studio lighting in place',
          whatItMeasures: 'Exact color shade.',
          observedOutcome: 'Confirms blue vs. pink.',
          distinguishes: false,
          interpretation: 'Cannot tell DNA mutation apart from soil chemistry.',
        },
        {
          id: 'leaf-count',
          label: 'Count leaves on both shrubs',
          whatItMeasures: 'Bush vigor.',
          observedOutcome: '~140 leaves each.',
          distinguishes: false,
          interpretation: 'Leaves both color hypotheses equally open.',
        },
      ],
      analogyLimit:
        'Plasticity still relies on genes—pure-white hydrangea varieties lack the base pigment gene and stay white at every soil pH!',
    },
    explainTitle: 'Common Gardens Separate Nature From Nurture',
    explainPrompt:
      'Field biologists test wild differences by bringing seeds or cuttings into one shared **common garden**: differences that vanish were {{term:inheritance-plasticity|plasticity}}, while differences that persist are inherited genetics!',
    formulaEquation: 'Phenotype = f(Genotype, Environment)   [Reaction Norm]',
    formulaCaption: 'When clones share `100%` identical DNA, genetic variance `V_G = 0`, so `100%` of differences come from `V_E`.',
    workedExample: {
      title: 'Mountain Dwarf Yarrow vs. Valley Giant Yarrow',
      problem: 'Alpine yarrow is 15 cm tall on windy peaks; lowland yarrow is 70 cm in valleys. Grown side-by-side in one greenhouse, alpine seeds grow 22 cm and valley seeds grow 68 cm. Plasticity or genetics?',
      steps: [
        { expression: '15 cm → 22 cm in warm greenhouse (+7 cm shift)', explanation: 'Shows modest environmental plasticity when sheltered from mountain cold.' },
        { expression: '22 cm vs. 68 cm gap persists in identical soil!', explanation: 'Proves most of the height gap comes from inherited local adaptation.' },
      ],
      takeaway: 'Most real wild differences blend BOTH inherited alleles and environmental plasticity.',
    },
    professorNoteTitle: 'Chelation Chemistry Inside Hydrangea Vacuoles',
    professorNoteFormula: 'Delphinidin (pink) + Al³⁺ (pH < 5.5 soil) ⇌ Blue Metal Complex',
    professorNoteBody:
      'Hydrangea color is a vivid bridge between soil chemistry and genetics: acidic pine-needle soil frees dissolved Al³⁺ ions, root transporters pump Al³⁺ up to flower vacuoles, and binding between Al³⁺ and delphinidin pigment shifts light reflection from pink to blue. Lime leaches out of concrete walkways, raising pH near 7, locking Al³⁺ in dirt, and turning flowers pink!',
    professorNoteValidity:
      'Color shifts appear on new flower buds over weeks as Al³⁺ accumulates, not instantaneously overnight.',
    practiceTitle: 'Find Heritability Among 100% Identical Clones',
    practicePrompt:
      'Twenty genetically identical strawberry clones (`additive genetic variance V_A = 0`) are planted across sunny and shady beds, producing total berry-weight variance `V_P = 12 g²`. Using `h² = V_A / V_P`, what is the **narrow-sense heritability** `h²` inside this clonal plot?',
    mathInput: {
      prompt: 'Enter heritability h² for identical clones (0 ÷ 12):',
      correctAnswer: 0,
      tolerance: 0.01,
      hint: 'Substitute V_A = 0 into h² = V_A / V_P = 0 / 12.',
      explanation: 'Zero! Because every plant has identical DNA (V_A = 0), 100% of the berry-size differences in this plot come from sunlight and soil micro-environments—selection among clones cannot shift DNA!',
      misconceptions: [
        { value: '1', feedback: 'h² = 1 means 100% of differences come from DNA; here all plants are identical clones (V_A = 0), so h² = 0!' },
        { value: '12', feedback: '12 is total variance V_P; divide V_A (0) by V_P (12)!' },
      ],
    },
    quizTitle: 'Water Fleas That Grow Protective Helmets Near Predators',
    quizPrompt: 'Genetically identical Daphnia water fleas grow round heads in safe pond water, but sprout sharp defensive helmets and tail spines when raised in water scented by predatory midges.',
    quizQuestion: 'What biological principle does this predator-scent response illustrate?',
    quizOptions: [
      {
        id: 'plasticity',
        label: 'Adaptive phenotypic plasticity — chemical predator cues switch on helmet-growth genes in the exact same genome',
        isCorrect: true,
        feedback: 'Correct! Chemical cues flip regulatory switches so Daphnia pay the energy cost of armor only when predators are actually nearby.',
      },
      {
        id: 'directed-mut',
        label: 'Predator scent rewrites the water flea’s DNA base sequence in every cell',
        isCorrect: false,
        feedback: 'DNA letters stay unchanged—offspring returned to clean safe water go right back to round heads!',
      },
      {
        id: 'carved',
        label: 'Predators physically carve helmets onto every baby water flea',
        isCorrect: false,
        feedback: 'Filtered water carrying predator scent alone (with zero predators present!) triggers full helmet growth.',
      },
      {
        id: 'polyploid',
        label: 'Every helmeted water flea doubled its chromosome count by skipping meiosis',
        isCorrect: false,
        feedback: 'Clonal Daphnia keep the exact same diploid chromosome count whether helmeted or round-headed.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Clausen–Keck–Hiesey Transplants & Vacuolar Spectroscopy',
      whatItEstablishes: 'Classic California mountain-to-coast reciprocal transplants (1940) established the gold-standard method for partitioning genes and plasticity.',
      whatRemainsUncertain: 'How long stress-induced chromatin marks persist across generations in wild plants remains actively researched.',
      analogyLimit: 'Plasticity is not limitless—no soil pH can make a hydrangea grow acorns or oak bark.',
      sources: [
        {
          citation: 'Yoshida, K., Mori, M., & Kondo, T. (2009). Blue flower color development by anthocyanins.',
          institutionOrJournal: 'Natural Product Reports / RSC',
          url: 'https://pubs.rsc.org/en/content/articlelanding/2009/np/b800165k',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Wind-Sculpted Twin Oaks',
        bridgeTitle: 'Next Unit: How Wind Reshapes Identical Trees',
        explanation: 'In B5.4 you will test how mechanical wind flexing triggers shorter, thicker trunks in identical oak clones.',
        targetLessonId: 'bio-c-5-4',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-4-5',
    unitId: 'bio-u4',
    courseCode: 'B4.6',
    title: 'Spotted Leaves, Organelle DNA & Sibling Variety',
    subtitle: 'Reading maternal chloroplast stripes on houseplants and 50% allele sharing across full siblings',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS3-2 · Cytoplasmic & Familial Genetics',
    centralQuestion: 'Why does a variegated pothos vine grow razor-sharp white and green wedges on one leaf—and why do full siblings share some traits yet differ by 15 cm in height?',
    interactionSummary: 'Inspect discrete cell-lineage variegation alongside smooth sibling bell curves to read genetics in everyday life.',
    observableOutcome: 'Distinguish maternal chloroplast sorting from nuclear meiotic shuffling and compute haploid chromosome contributions.',
    prerequisiteIds: ['bio-c-4-3', 'bio-c-4-4'],
    prerequisites: ['Endosymbiosis (B1.6), meiosis (B4.2), and plasticity (B4.5)'],
    learningObjectives: [
      'Explain white-and-green leaf sectors via sorting of green vs. pigment-free chloroplasts during mitosis',
      'Connect maternal inheritance of mitochondrial and chloroplast DNA back to egg cytoplasm',
      'Explain why full siblings share ~50% of variable nuclear alleles while inheriting different random halves',
    ],
    investigateTitle: 'Read Genetic Clues in Houseplants & Families',
    investigatePrompt:
      'Tap both patterns below to compare razor-sharp {{term:endosymbiosis|chloroplast DNA}} leaf sectors against smooth {{term:inheritance-plasticity|polygenic}} sibling bell curves.',
    investigateCallout:
      'Every crisp white wedge on a striped houseplant leaf is a visible cell family tree—descendants of one bud cell that inherited only colorless plastids!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'punnett-variation-svg',
      specimenTitle: 'Clonal Leaf Sectors vs. Sibling Bell Curves',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Organelle Sorting & Nuclear Meiotic Recombination',
      caption: 'Sharp clonal sectors from single-gene/plastid shifts versus smooth bell curves across siblings.',
      hotspots: [
        {
          id: 'punnett',
          label: 'Sharp Clonal / Single-Locus Sectors',
          xPct: 26,
          yPct: 50,
          scaleNote: 'Crisp borders along cell lineages',
          observation: 'When a bud cell inherits only mutant white chloroplasts, all its mitotic daughter cells form a sharp white wedge.',
          biologicalRole: 'Survives only because green neighbor patches feed it sucrose through phloem!',
        },
        {
          id: 'bell-curve',
          label: 'Full-Sibling Bell Curve',
          xPct: 74,
          yPct: 50,
          scaleNote: '~50% shared nuclear alleles on average',
          observation: 'Two full siblings draw independent random 23-chromosome halves from Mom and Dad.',
          biologicalRole: 'Creates striking sibling differences in height and features from the exact same two parents.',
        },
      ],
      dailyLifePrompt:
        'Windowsill check: compare a sharp white stripe on a pothos leaf (cell-lineage plastid genetics) with thicker sunny top leaves vs. thinner shady lower leaves on one tree (light plasticity)!',
      analogyLimit:
        'Some streaked flowers and leaves come from harmless plant viruses altering pigment switches rather than plastid DNA mutations.',
    },
    explainTitle: 'Nuclear Meiosis vs. Maternal Organelle Inheritance',
    explainPrompt:
      'Nuclear chromosomes split `50:50` from Mom and Dad via {{term:mitosis-meiosis|meiosis}}, whereas mitochondria and chloroplasts ride almost exclusively inside the large **egg cell’s cytoplasm**—giving maternal inheritance!',
    formulaEquation: 'Diploid Child (2n = 46) = 23 Egg Nuclear + 23 Sperm Nuclear + Egg Organelle DNA',
    formulaCaption: 'Carl Correns discovered in 1909 that variegated branch color followed ONLY the seed-bearing egg branch, never pollen!',
    workedExample: {
      title: 'Why an All-White Cutting Starves on Its Own',
      problem: 'A striped pothos vine sprouts one pure-white stem with zero green patches. Why does it thrive on the vine, yet die if clipped and rooted alone in soil?',
      steps: [
        { expression: 'On parent vine → green leaves ship sucrose via phloem', explanation: 'Green sibling leaves subsidize the chlorophyll-free branch.' },
        { expression: 'Cut and potted alone → 0 chlorophyll → starves once starch runs out', explanation: 'Without green leaves, it cannot fix atmospheric CO₂.' },
      ],
      takeaway: 'A variegated plant is a living partnership where green sectors feed white sectors.',
    },
    professorNoteTitle: 'Mitochondrial Eve & Maternal Lineage Tracing',
    professorNoteFormula: 'mtDNA ≈ 16,569 bp circular ring inherited via maternal egg cytoplasm',
    professorNoteBody:
      'Sperm pack mitochondria in their midpiece to power tail swimming, but fertilized eggs actively tag and recycle sperm mitochondria—leaving human mitochondrial DNA (mtDNA) inherited strictly down maternal lines without meiotic shuffling. Anthropologists use slow ticks in mtDNA alongside paternal Y-chromosomes to map ancient human migrations across every continent!',
    professorNoteValidity:
      'About 80% of flowering plants pass chloroplasts maternally, though conifers like coast redwoods pass chloroplasts paternally in pollen!',
    practiceTitle: 'Count Chromosomes Inherited From Each Parent',
    practicePrompt:
      'Most human body cells are diploid with `2n = 46` nuclear chromosomes. After {{term:mitosis-meiosis|meiosis}} halves chromosome number in egg and sperm, how many **nuclear chromosomes** (`n`) do you inherit from your mother’s egg cell?',
    mathInput: {
      prompt: 'Enter haploid chromosome count n (46 ÷ 2):',
      correctAnswer: 23,
      tolerance: 0.1,
      unit: 'chromosomes',
      hint: 'Divide the diploid human count (46) by 2.',
      explanation: '23 nuclear chromosomes from Mom + 23 nuclear chromosomes from Dad = 46—plus 100% of your circular mitochondrial DNA from Mom’s egg!',
      misconceptions: [
        { value: '46', feedback: '46 is the combined diploid total after egg (23) and sperm (23) fuse!' },
      ],
    },
    quizTitle: 'Sun-vs-Shade Leaves vs. a Razor-Sharp White Leaf Wedge',
    quizPrompt: 'One maple tree has thick small leaves on its sunny south top, broad thin leaves in its shady center, AND one single leaf split down the midrib into half bright green and half creamy white.',
    quizQuestion: 'Which diagnosis gets BOTH patterns right?',
    quizOptions: [
      {
        id: 'both-correct',
        label: 'Crown-wide thick vs. thin leaves reflect light-driven plasticity; the razor-sharp white half-leaf traces a mitotic cell-lineage / plastid mutation',
        isCorrect: true,
        feedback: 'Correct! Smooth gradients across sunny vs. shady branches track environment, while a sharp sector border marks descendants of one mutated bud cell.',
      },
      {
        id: 'two-trees',
        label: 'Two unrelated tree species must have fused down the middle of the trunk',
        isCorrect: false,
        feedback: 'Every healthy tree builds thick sun leaves and thin shade leaves from one genome using light-sensitive gene switches.',
      },
      {
        id: 'sunburn',
        label: 'Both patterns are simple sunburn with zero cellular or genetic cause',
        isCorrect: false,
        feedback: 'Thick sun leaves are healthy adaptations, and sunburn creates blotchy brown dead patches rather than living creamy-white half-leaves.',
      },
      {
        id: 'leaf-meiosis',
        label: 'Leaves run meiosis every morning to shuffle their shapes',
        isCorrect: false,
        feedback: 'Leaves grow strictly by somatic mitosis; meiosis happens only inside reproductive flower parts.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Correns Reciprocal Crosses (1909) & Organelle Sequencing',
      whatItEstablishes: 'Reciprocal crosses between white and green branches and mtDNA sequencing establish maternal cytoplasmic inheritance.',
      whatRemainsUncertain: 'How nuclei and thousands of mitochondria coordinate energy-gene expression as cells age remains a major biomedical research area.',
      analogyLimit: 'Sharing "50% of variable alleles" with a sibling is an average—by random meiotic luck, real full siblings range from ~37% to ~62% shared segments!',
      sources: [
        {
          citation: 'Greiner, S., Sobanski, J., & Bock, R. (2015). Why are most organelle genomes transmitted maternally?',
          institutionOrJournal: 'BioEssays / Wiley',
          url: 'https://onlinelibrary.wiley.com/doi/10.1002/bies.201400110',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Natural Selection on Variation',
        bridgeTitle: 'Sibling Differences Are Evolution’s Raw Fuel',
        explanation: 'Without heritable differences among siblings, natural selection in Unit 7 would have nothing to sort!',
        targetLessonId: 'exp-bio-ice-age-creature',
      },
    ],
  }),
];
