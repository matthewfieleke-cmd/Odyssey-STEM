import type { Lesson } from '../../types/curriculum';

export const ceHalfAdderLesson: Lesson = {
  id: 'ce-half-adder',
  subjectId: 'ce',
  unitId: 'ce-m3',
  track: 'course',
  badgeLabel: 'CE3.1 · Flagship Lab',
  courseCode: 'CE3.1',
  centralQuestion:
    'A processor is just billions of on/off voltage switches—how can two logic gates wired to the same inputs know that 1 + 1 = 2?',
  observableOutcome:
    'Wiring an XOR gate for the ones-place Sum bit in parallel with an AND gate for the twos-place Carry bit turns binary voltage levels directly into base-2 addition.',
  interactionSummary:
    'Toggle inputs A and B on the live Half-Adder circuit to watch XOR compute Sum and AND compute Carry across all four binary addition cases.',
  prerequisiteIds: ['ce-m2-4', 'ce-m2-6'],
  title: 'How Switches Add Numbers: Building a Half-Adder',
  subtitle:
    'Pair an XOR gate and an AND gate on two shared wires so physical switches compute 0+0, 0+1, 1+0, and 1+1 = 10₂ automatically.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'Digital Logic · Combinational Arithmetic',
  prerequisites: ['Binary place values', 'AND, OR, and XOR truth tables'],
  learningObjectives: [
    'Map binary addition (0+0, 0+1, 1+0, 1+1) onto twos-place Carry and ones-place Sum bits.',
    'Combine an XOR gate and an AND gate in parallel to construct a 1-bit Half-Adder.',
    'Explain why multi-bit columns above bit 0 require a third Carry-In input.',
  ],
  steps: [
    {
      id: 'ce-s1',
      phase: 'Build & Discover',
      title: 'Wire Up the Live 1-Bit Half-Adder',
      prompt:
        'In {{term:binary|binary}}, 1 + 1 equals 10₂ (zero in the ones place, 1 carried to the twos place). Toggle switches A and B on the {{term:half-adder|Half-Adder}} below through all four input pairs and watch how the {{term:xor-gate|XOR gate}} drives Sum while the {{term:and-gate|AND gate}} drives Carry.',
      widget: {
        type: 'logic-gate',
        mode: 'half-adder',
        initialA: 1,
        initialB: 1,
        showTruthTable: true,
        promptHint: 'Test (0,0), (0,1), (1,0), and (1,1) to verify that 2 × Carry + Sum always equals A + B.',
      },
      insightCallout:
        'An OR gate fails on 1 + 1 because 1 OR 1 stays 1 (giving 11₂ = 3!). Replacing OR with {{term:xor-gate|XOR}} wraps the ones bit cleanly back to 0 while AND raises Carry = 1.',
    },
    {
      id: 'ce-s2',
      phase: 'Why It Works',
      title: 'Two Gates, Pure Base-2 Arithmetic',
      prompt:
        'Claude Shannon’s 1937 master’s thesis proved that {{term:boolean-logic|Boolean logic}} maps 1-to-1 onto switching circuits. Splitting two input wires into an {{term:xor-gate|XOR}} and an {{term:and-gate|AND}} gate computes the exact two-bit sum 2·Carry + Sum:',
      formulaReveal: {
        equation: 'Sum = A ⊕ B     |     Carry = A · B',
        caption:
          'XOR computes addition modulo 2 (the 2⁰ ones column) while AND detects overflow into the 2¹ twos column.',
      },
      workedExample: {
        title: 'Synthesizing a Complete Half-Adder From Only 2-Input NAND Gates',
        problem:
          'Because silicon CMOS builds inverting NAND gates with just 4 transistors each, construct both Sum = A ⊕ B and Carry = A · B using exclusively 2-input NAND gates.',
        steps: [
          {
            expression: 'N₁ = NAND(A, B) = (A · B)′',
            explanation: 'A single shared NAND gate immediately produces the inverted Carry signal.',
          },
          {
            expression: 'Carry = NAND(N₁, N₁) = A · B',
            explanation: 'Tying both inputs of a second NAND gate together inverts N₁ back into Carry = A · B.',
          },
          {
            expression: 'N₂ = NAND(A, N₁),  N₃ = NAND(B, N₁)  ⇒  Sum = NAND(N₂, N₃) = A ⊕ B',
            explanation:
              'By De Morgan’s law, NANDing N₂ and N₃ yields A·B′ + A′·B—giving a complete 1-bit Half-Adder in just 5 NAND gates (20 MOSFETs).',
          },
        ],
        takeaway:
          'Five identical 4-transistor NAND cells turn raw silicon switches into a working binary calculator.',
      },
      professorNote: {
        title: 'Generate/Propagate Signals & Parallel-Prefix Adders',
        formula: 'G_i = A_i · B_i,   P_i = A_i ⊕ B_i   ⇒   2 · Carry + Sum = A + B',
        body: 'Every high-speed 64-bit CPU adder actually starts with a Half-Adder at every bit position i! The AND output G_i = A_i · B_i is the Carry-Generate signal, and the XOR output P_i = A_i ⊕ B_i is the Carry-Propagate signal. Feeding all 64 (G_i, P_i) pairs into a Kogge–Stone parallel-prefix tree resolves all 64 carries in log₂(64) = 6 gate levels instead of waiting 64 sequential steps.',
        dimensionalOrEngineeringNote:
          'At a 3 nm process node, a single Half-Adder occupies less than 0.05 square micrometers and switches in ~12 picoseconds while consuming under a femtojoule per addition.',
      },
    },
    {
      id: 'ce-s3',
      phase: 'Your Turn',
      title: 'Weighted Output Check on the Half-Adder',
      prompt:
        'A Half-Adder encodes its two-wire result as the weighted binary value Value = 2·Carry + Sum. If each 2-input NAND gate uses 4 CMOS transistors and our all-NAND Half-Adder uses 5 NAND gates, how many total MOSFET transistors build that Half-Adder?',
      mathInput: {
        prompt: 'Enter the total number of MOSFET transistors in a 5-NAND Half-Adder:',
        acceptedAnswers: ['20'],
        tolerance: 0,
        unitSuffix: 'transistors',
        hint: 'Multiply 5 NAND gates by 4 CMOS transistors (2 PMOS + 2 NMOS) per gate.',
        successFeedback:
          'Exactly 20 transistors! Five 4-transistor CMOS NAND gates compute both Sum and Carry with near-zero static idle current.',
        fallbackFeedback:
          'Not quite yet — multiply 5 NAND gates by 4 CMOS transistors (2 PMOS + 2 NMOS) per gate.',
      },
    },
    {
      id: 'ce-s4',
      phase: 'Apply It',
      title: 'Scaling From Bit 0 to a Multi-Bit Processor',
      prompt:
        'Suppose you wire up an 8-bit adder for two bytes A₇..A₀ and B₇..B₀. Column 0 (the ones place) can use a Half-Adder. Why must Columns 1 through 7 upgrade to a {{term:full-adder|Full-Adder}}?',
      quiz: {
        prompt: 'What third input wire must Columns 1 through 7 accept that a Half-Adder lacks?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A clock pulse wire telling the gates when to start adding.',
            isCorrect: false,
            feedback:
              'Adders are purely combinational circuits—voltages flow through the gates immediately without waiting for a clock edge.',
          },
          {
            id: 'b',
            label: 'A higher power-supply voltage to represent larger place weights like 2⁴ or 2⁷.',
            isCorrect: false,
            feedback:
              'Every bit column uses the exact same physical voltage rails (such as 0 V and 0.8 V); place weight comes from wire position, not higher voltage.',
          },
          {
            id: 'c',
            label: 'A Carry-In wire from the column to its right so it can sum three bits (Aᵢ + Bᵢ + Cᵢₙ).',
            isCorrect: true,
            feedback:
              'Exactly! Whenever column i−1 produces Carry-Out = 1, column i must add three single bits (Aᵢ + Bᵢ + Cᵢₙ), which is precisely what a Full-Adder does.',
          },
          {
            id: 'd',
            label: 'A sign-bit selector wire to switch between even and odd numbers.',
            isCorrect: false,
            feedback:
              'Parity and sign require no special per-column wire—in fact, the exact same Full-Adder chain adds signed two’s complement integers automatically!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ee',
      targetConcept: 'Transistor Switches & Voltage Levels',
      bridgeTitle: 'Electrical Physics Makes Logic Real',
      explanation:
        'Each 1 and 0 in our Half-Adder is physically a voltage rail steered by silicon MOSFET switches obeying Ohm’s law and gate capacitance.',
      targetLessonId: 'ee-ohms-law',
    },
    {
      targetSubjectId: 'cs',
      targetConcept: 'Binary Search & Midpoint Arithmetic',
      bridgeTitle: 'Hardware Adders Execute Every Algorithm',
      explanation:
        'Every time binary search computes mid = (low + high) // 2, chained hardware adders compute that sum in picoseconds.',
      targetLessonId: 'cs-binary-search',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Covalent Silicon Lattices',
      bridgeTitle: 'Group-14 Crystals Built the Silicon Age',
      explanation:
        'Silicon’s four valence electrons form ultra-pure crystals whose conductivity can be doped to fabricate billions of switches.',
      targetLessonId: 'chem-bonding',
    },
  ],
};
