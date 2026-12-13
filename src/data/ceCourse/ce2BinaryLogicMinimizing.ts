import type { Lesson } from '../../types/curriculum';
import { expCeVaultLockLesson } from '../lessons/explorer/expCeVaultLock';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_2_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-m2-1',
    courseCode: 'CE2.1',
    unitId: 'ce-m2',
    title: 'Unsigned Binary, Place Weights & Hexadecimal Nibbles',
    centralQuestion:
      'Why do hardware engineers write memory addresses like 0xA5 instead of 32-digit strings of 1s and 0s or base-10 decimals?',
    observableOutcome:
      'An N-bit unsigned register encodes 2ᴺ integers (0 to 2ᴺ − 1) using powers of two, and grouping bits into 4-bit nibbles maps 1-to-1 onto hexadecimal digits 0–F.',
    interactionSummary:
      'Toggle individual bits in 8-bit mode on the Bits & Gate Lab to watch powers of two sum into decimal and snap cleanly into two hexadecimal nibbles.',
    prerequisiteIds: ['ce-m1-4'],
    prerequisites: ['Digital 0 and 1 voltage thresholds (CE1.4)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE2 · Binary & Hexadecimal Encoding',
    buildDiscover: {
      title: 'Toggle 8-Bit Place Weights & Two Hex Nibbles',
      prompt:
        'Flip the 8 {{term:bit|bits}} (weights 128, 64, 32, 16, 8, 4, 2, 1) on the bench below. Watch how the upper four bits control the left {{term:hexadecimal|hexadecimal}} digit and the lower four bits control the right hex digit independently!',
      widget: {
        type: 'ce-bits-gate-lab',
        mode: 'bit-width',
        bitWidth: 8,
        initialValue: 165,
        goalDescription: 'Inspect 165 (1010_0101₂ = 0xA5), then build 255 (0xFF) and 42 (0x2A).',
        promptHint: 'Toggle bits in the upper nibble (bits 7..4) and watch ONLY the first hex digit change!',
      },
      insightCallout:
        'Decimal 165 mixes both halves of a byte, whereas {{term:hexadecimal|0xA5}} splits cleanly at the 4-bit boundary: A₁₆ = 10 = 1010₂ and 5₁₆ = 0101₂!',
    },
    whyItWorks: {
      title: 'Positional Powers of Two & 4-Bit Nibble Grouping',
      prompt:
        'Because 16 = 2⁴, every single {{term:hexadecimal|hexadecimal}} character (0–9, then A=10, B=11, C=12, D=13, E=14, F=15) compresses exactly 4 {{term:binary|binary}} wires with zero carries crossing nibble boundaries:',
      formulaReveal: {
        equation: 'Value = ∑ bᵢ · 2ⁱ  (i = 0 .. N−1)     |     Max Unsigned = 2ᴺ − 1',
        caption:
          '8 bits (1 byte) span 0 .. 255 (0x00 .. 0xFF); 16 bits span 0 .. 65,535; 32 bits span ~4.29 billion.',
      },
      workedExample: {
        title: 'Converting Hardware Register Value 0x3C Into Binary and Decimal',
        problem:
          'A sensor status register reads 0x3C on a logic analyzer. Expand 0x3C into its 8-bit binary wire pattern and unsigned decimal value.',
        steps: [
          {
            expression: 'Upper nibble: 3₁₆ = 0011₂   |   Lower nibble: C₁₆ = 12 = 8 + 4 = 1100₂',
            explanation: 'Each hex digit expands independently into 4 bits without dividing by 16.',
          },
          {
            expression: 'Concatenate byte: 0011_1100₂',
            explanation: 'Bits 5, 4, 3, and 2 are HIGH (1); bits 7, 6, 1, and 0 are LOW (0).',
          },
          {
            expression: 'Decimal sum: 32 + 16 + 8 + 4 = 60  (or 3 × 16 + 12 = 60)',
            explanation: 'Both binary place weights and base-16 weights confirm 0x3C = 60.',
          },
        ],
        takeaway:
          'Hexadecimal is human shorthand for binary wires—every two hex digits equal exactly one 8-bit byte.',
      },
      goDeeper: {
        title: 'Bitmasking, Alignment & Why Byte Boundaries Rule Hardware',
        formula: 'Bit k mask = 1 << k = 2ᵏ   |   Address mod 16 = 0 ⇔ Last hex digit is 0',
        body: 'Hardware datasheets specify control registers in hexadecimal because bitfields align directly to nibbles: checking whether bit 7 is set simply tests `(reg & 0x80) != 0`, and checking whether a memory pointer is 16-byte cache-aligned simply checks whether its last hex digit is `0`. Trying to spot bit alignment in base-10 (where 10 = 2 × 5 mixes prime factor 5) hides the underlying wire geometry.',
        dimensionalOrEngineeringNote:
          'Storage prefixes: 1 KiB = 2¹⁰ = 1,024 bytes, 1 MiB = 2²⁰ = 1,048,576 bytes, and a 32-bit address bus addresses 2³² = 4 GiB of RAM.',
      },
    },
    yourTurn: {
      title: 'Decode Hexadecimal Register 0xB4 to Decimal',
      prompt:
        'A logic probe captures byte `0xB4` on an 8-bit data bus (remember: A=10, B=11, C=12). What unsigned decimal integer does `0xB4` represent?',
      mathInput: {
        prompt: 'Enter the unsigned decimal value of 0xB4:',
        correctAnswer: 180,
        tolerance: 0,
        hint: 'Multiply the upper hex digit B (11) by 16 and add the lower hex digit 4: 11 × 16 + 4.',
        explanation:
          'Spot on! 0xB4 = 11 × 16 + 4 = 176 + 4 = 180 (binary 1011_0100₂ = 128 + 32 + 16 + 4).',
      },
    },
    applyIt: {
      title: 'Max Unsigned Capacity of a 12-Bit Sensor Register',
      prompt:
        'Many microcontroller temperature and voltage sensors store readings as unsigned 12-bit integers.',
      quiz: {
        prompt: 'What is the exact unsigned integer range of a 12-bit binary register?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '0 to 4,096 (for 4,097 total values).',
            isCorrect: false,
            feedback:
              'Watch the zero! Because 0000_0000_0000₂ uses the first pattern for 0, the highest pattern of all 1s is 2¹² − 1, not 2¹².',
          },
          {
            id: 'b',
            label: '0 to 4,095 (2¹² = 4,096 distinct values, hex 0x000 to 0xFFF).',
            isCorrect: true,
            feedback:
              'Exact! 2¹² = 4,096 patterns starting at 0 reach a maximum of 4,095 (three full hex F nibbles: 0xFFF).',
          },
          {
            id: 'c',
            label: '1 to 1,200.',
            isCorrect: false,
            feedback:
              'Each added bit doubles capacity exponentially (2¹⁰ = 1,024 → 2¹¹ = 2,048 → 2¹² = 4,096), starting at 0.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'ASCII & Binary Data Encoding',
        bridgeTitle: 'See How Bytes Encode Text & Colors',
        explanation: 'In Computer Science, the exact same 8-bit hex bytes represent UTF-8 text characters and RGB pixels (#FF8800).',
        targetLessonId: 'cs-m2-2',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m2-2',
    courseCode: 'CE2.2',
    unitId: 'ce-m2',
    title: 'Signed Integers & Two’s Complement',
    centralQuestion:
      'How can wires that only carry 0 V and 3.3 V represent negative numbers so that adding −1 uses the exact same hardware as adding +1?',
    observableOutcome:
      'Giving the most significant bit a negative weight (−2ᴺ⁻¹) while keeping lower bits positive lets an N-bit register encode −2ᴺ⁻¹ .. +(2ᴺ⁻¹ − 1) with one unique zero and unified addition/subtraction.',
    interactionSummary:
      'Explore 4-bit and 8-bit bit patterns on the Bits & Gate Lab to compare unsigned vs. signed two’s complement values and test why all-ones always equals −1.',
    prerequisiteIds: ['ce-m2-1'],
    prerequisites: ['Unsigned binary place weights (CE2.1)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE2 · Signed Two’s Complement Arithmetic',
    buildDiscover: {
      title: 'Turn All Bits ON and Discover Why 1111₂ Equals −1',
      prompt:
        'Open the Bits & Gate Lab in 4-bit mode below. Compare how the exact same 4 wires (`1111₂` or `1000₂`) decode as Unsigned versus Signed {{term:twos-complement|Two’s Complement}}!',
      widget: {
        type: 'ce-bits-gate-lab',
        mode: 'bit-width',
        bitWidth: 4,
        initialValue: 15,
        goalDescription: 'Compare 1111₂ (unsigned 15 vs. signed −1) and 1000₂ (unsigned 8 vs. signed −8).',
        promptHint: 'Set bits to 1111₂, then add 0001₂ mentally: 1111₂ + 0001₂ wraps to 0000₂—just like −1 + 1 = 0!',
      },
      insightCallout:
        'Naive sign-magnitude (`1000₂ = −0`) wastes a code on "negative zero" and breaks ordinary adders. {{term:twos-complement|Two’s complement}} makes `1111₂ + 0001₂ = 0000₂` work automatically!',
    },
    whyItWorks: {
      title: 'Negative Top Weight & Invert-Plus-One Negation',
      prompt:
        'In N-bit {{term:twos-complement|two’s complement}}, bit N−1 carries weight **−2ᴺ⁻¹** instead of +2ᴺ⁻¹, while bits N−2 down to 0 keep positive weights +2ⁱ. Because `x + (~x) = 1111...1₂ = −1`, negating any integer is simply **invert every bit and add 1**:',
      formulaReveal: {
        equation: 'Signed Value = −b_(N−1) · 2ᴺ⁻¹ + ∑ bᵢ · 2ⁱ     |     −x = (~x) + 1',
        caption:
          '4-bit signed spans −8 (`1000₂`) to +7 (`0111₂`); 8-bit signed spans −128 (`0x80`) to +127 (`0x7F`).',
      },
      workedExample: {
        title: 'Encoding −5 in 4-Bit Two’s Complement and Verifying 7 + (−5) = +2',
        problem:
          'Convert −5 into 4-bit two’s complement, check its weighted bit sum, and add it to +7 (`0111₂`).',
        steps: [
          {
            expression: '+5 = 0101₂  →  Invert bits: 1010₂  →  Add 1: 1011₂',
            explanation: 'Flipping every bit of 0101₂ gives 1010₂, and adding 1 yields 1011₂.',
          },
          {
            expression: 'Check weights of 1011₂: −8 + 0 + 2 + 1 = −5',
            explanation: 'The top bit contributes −8 while bits 1 and 0 add +2 + 1 = +3, confirming −5.',
          },
          {
            expression: '0111₂ (+7) + 1011₂ (−5) = (1)0010₂ → keep 4 bits: 0010₂ = +2',
            explanation: 'A plain unsigned 4-bit adder outputs 0010₂ (+2) without needing a separate subtractor circuit!',
          },
        ],
        takeaway:
          'Two’s complement won every modern CPU (x86, ARM, RISC-V) because one adder circuit handles positive and negative integers identically.',
      },
      goDeeper: {
        title: 'Modular Ring Arithmetic (mod 2ᴺ) & Sign Extension',
        formula: '(2ᴺ − x) ≡ −x  (mod 2ᴺ)   |   Sign-Extend 1011₂ (−5) to 8 bits → 1111_1011₂ (−5)',
        body: 'Like a 16-hour clock face where stepping 5 clicks backward from 0 lands on 16 − 5 = 11 (`1011₂`), N-bit hardware naturally computes modulo 2ᴺ. When widening a signed 4-bit value into an 8-bit register, hardware copies the sign bit into all new upper slots (**sign extension**: `1011₂` → `1111_1011₂` = −128 + 64 + 32 + 16 + 8 + 2 + 1 = −5) so the exact signed value stays unchanged.',
        dimensionalOrEngineeringNote:
          'Watch out for the asymmetric minimum: in 8-bit two’s complement, −128 (`1000_0000₂`) has no +128 twin, so negating −128 wraps back to −128!',
      },
    },
    yourTurn: {
      title: 'Decode Signed 8-Bit Byte 1111_1100₂',
      prompt:
        'An 8-bit signed {{term:twos-complement|two’s complement}} accelerometer register holds `1111_1100₂` (hex `0xFC`). What negative integer does that byte represent?',
      mathInput: {
        prompt: 'Enter the signed decimal value of 1111_1100₂:',
        correctAnswer: -4,
        tolerance: 0,
        hint: 'Either invert bits (0000_0011 = 3) and add 1 to get magnitude 4 (so −4), or compute −128 + 64 + 32 + 16 + 8 + 4.',
        explanation:
          'Spot on! Inverting `1111_1100₂` gives `0000_0011₂` (3), plus 1 = 4, so `1111_1100₂` = −4.',
      },
    },
    applyIt: {
      title: 'Sign-Extend a 4-Bit Negative Number to 8 Bits',
      prompt:
        'A CPU loads the 4-bit signed number `1101₂` (−3) into an 8-bit register and must preserve its signed value −3.',
      quiz: {
        prompt: 'Which 8-bit pattern represents −3 in 8-bit two’s complement?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '0000_1101₂ (pad upper bits with zeros).',
            isCorrect: false,
            feedback:
              'Zero-extending turns the sign bit into 0, changing −3 into +13 (8 + 4 + 1)! Zero-extension only works for unsigned numbers.',
          },
          {
            id: 'b',
            label: '1000_1101₂ (copy the sign bit to bit 7 only).',
            isCorrect: false,
            feedback:
              '1000_1101₂ equals −128 + 13 = −115! Every new upper bit must copy the original sign bit.',
          },
          {
            id: 'c',
            label: '1111_1101₂ (copy the sign bit 1 across all four upper bits).',
            isCorrect: true,
            feedback:
              'Exact sign extension! −128 + 64 + 32 + 16 + 8 + 4 + 0 + 1 = −128 + 125 = −3.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Hardware Subtraction in One Adder',
        bridgeTitle: 'Watch A − B Run Inside an Adder',
        explanation: 'In CE3.4, your ALU will invert B with XOR gates and inject Carry-In = 1 to compute A + (~B + 1) = A − B.',
        targetLessonId: 'ce-m3-4',
      },
    ],
  }),

  // CE2.3 — Merged Explorer Lab in exact pedagogical sequence!
  expCeVaultLockLesson,

  buildCeCourseLesson({
    id: 'ce-m2-4',
    courseCode: 'CE2.4',
    unitId: 'ce-m2',
    title: 'Truth Tables, Black-Box Gate Probing & XOR Parity',
    centralQuestion:
      'Given an unlabeled 2-input chip on a circuit board, how many input probes prove its identity—and why is XOR the ultimate difference detector?',
    observableOutcome:
      'Testing all 2² = 4 input rows uniquely identifies any 2-input combinational gate, with XOR outputting 1 on odd-parity rows (01 and 10) to detect bit differences and errors.',
    interactionSummary:
      'Probe all four (A, B) input pairs on the Mystery Gate bench to fill its truth table and identify the hidden silicon gate.',
    prerequisiteIds: ['exp-ce-vault-lock'],
    prerequisites: ['AND, OR, and NOT interlocks (CE2.3)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE2 · Truth Tables & Parity Gates',
    buildDiscover: {
      title: 'Deduce the Hidden Gate by Exhaustive Probing',
      prompt:
        'Test all four `(A, B)` input combinations on the Mystery Gate bench below to uncover its complete {{term:truth-table|truth table}}. Pay special attention to how {{term:xor-gate|XOR}} differs from {{term:or-gate|OR}} on input `(1, 1)`!',
      widget: {
        type: 'ce-bits-gate-lab',
        mode: 'mystery-gate',
        mysteryGate: 'XOR',
        goalDescription: 'Probe (0,0), (0,1), (1,0), and (1,1) to identify the mystery gate.',
        promptHint: 'Check `(1, 1)` carefully—that single row distinguishes OR (1), XOR (0), and NAND (0)!',
      },
      insightCallout:
        'Testing just `(0,0)` and `(0,1)` is a classic trap: both OR and {{term:xor-gate|XOR}} output `0` then `1`, only diverging when you test `(1,1)`!',
    },
    whyItWorks: {
      title: '16 Possible 2-Input Functions & XOR’s Parity Superpower',
      prompt:
        'A 2-input {{term:truth-table|truth table}} has 4 rows, and each row can output 0 or 1—meaning there are 2⁴ = 16 possible 2-input Boolean functions in the universe! Among them, {{term:xor-gate|XOR}} (`A ⊕ B`) acts as a **controllable inverter** and **even/odd parity checker**:',
      formulaReveal: {
        equation: 'A ⊕ B = A·B′ + A′·B     |     x ⊕ 0 = x,   x ⊕ 1 = x′,   x ⊕ x = 0',
        caption:
          'Holding one input at 0 passes x unchanged; holding it at 1 inverts x; XORing identical bits cancels to 0.',
      },
      workedExample: {
        title: 'Using XOR Parity to Catch a Cosmic-Ray Bit Flip in RAM',
        problem:
          'A satellite memory stores 3 data bits D₂D₁D₀ = `101₂` alongside an even-parity bit P = D₂ ⊕ D₁ ⊕ D₀. Compute P when written, then check what happens if a cosmic ray flips D₁ from 0 to 1 (`111₂`).',
        steps: [
          {
            expression: 'Write time: P = 1 ⊕ 0 ⊕ 1 = (1 ⊕ 0) ⊕ 1 = 1 ⊕ 1 = 0',
            explanation: 'Because 101₂ already has an even number of ones (two), P = 0 is stored alongside 101₂.',
          },
          {
            expression: 'Read check after bit flip (111₂, P=0): Error = 1 ⊕ 1 ⊕ 1 ⊕ 0 = 1',
            explanation: 'XORing all 4 bits outputs 1 (odd total ones!), instantly alerting the CPU that a bit flipped!',
          },
        ],
        takeaway:
          'One chain of XOR gates protects server ECC RAM, RAID storage drives, USB packets, and cryptography.',
      },
      goDeeper: {
        title: 'Double-Exponential Function Growth & Self-Inverse XOR Encryption',
        formula: 'Rows = 2ᴺ  ⇒  Functions(2)=16, Functions(3)=256, Functions(4)=65,536   |   (M ⊕ K) ⊕ K = M',
        body: 'Because XOR is associative and every bit is its own inverse (`K ⊕ K = 0`), XORing a message byte M with a secret key byte K scrambles M into `C = M ⊕ K`, and XORing C with K a second time recovers `(M ⊕ K) ⊕ K = M ⊕ 0 = M` cleanly! Hardware stream ciphers and RAID-5 disk recovery (rebuilding a failed hard drive by XORing the remaining drives) rely directly on this self-inverse property.',
        dimensionalOrEngineeringNote:
          'Exhaustive black-box testing takes 2ᴺ vectors: trivial at N = 4 (16 nanoseconds at 1 GHz), impossible at N = 64 (2⁶⁴ ≈ 1.8 × 10¹⁹ vectors = 584 years at 1 GHz!).',
      },
    },
    yourTurn: {
      title: 'Count Distinct 3-Input Boolean Functions',
      prompt:
        'A 3-input {{term:truth-table|truth table}} has 2³ = 8 rows, and when designing a custom 3-input gate you can choose 0 or 1 independently for each of those 8 output slots. How many distinct 3-input Boolean functions exist?',
      mathInput: {
        prompt: 'Enter 2⁸ (the number of distinct 3-input Boolean functions):',
        correctAnswer: 256,
        tolerance: 0,
        hint: 'Multiply 2 by itself 8 times: 2⁴ × 2⁴ = 16 × 16.',
        explanation:
          '256 distinct 3-input logic functions! Every single one corresponds to an 8-bit lookup table (which is literally how FPGA chips work!).',
      },
    },
    applyIt: {
      title: 'Use XOR as a Programmable Hardware Inverter',
      prompt:
        'In an ALU subtractor, engineers feed data bit B and control signal `SUB` into a 2-input {{term:xor-gate|XOR gate}}: `B_effective = B ⊕ SUB`.',
      quiz: {
        prompt: 'How does `B_effective = B ⊕ SUB` behave when `SUB = 0` versus `SUB = 1`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'When SUB = 0 it forces B_effective = 0; when SUB = 1 it passes B unchanged.',
            isCorrect: false,
            feedback:
              'That describes an AND gate (`B · SUB`), not an XOR gate!',
          },
          {
            id: 'b',
            label: 'When SUB = 0 it passes B unchanged; when SUB = 1 it inverts B into ~B.',
            isCorrect: true,
            feedback:
              'Genius hardware trick! `B ⊕ 0 = B` for normal addition, and `B ⊕ 1 = ~B` to invert every bit of B for two’s complement subtraction!',
          },
          {
            id: 'c',
            label: 'When SUB = 1 it forces B_effective = 1 regardless of B.',
            isCorrect: false,
            feedback:
              'Forcing 1 when SUB = 1 describes an OR gate (`B + SUB`). Remember 1 ⊕ 1 = 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Cryptography & Ciphers',
        bridgeTitle: 'From Caesar Shifts to Modern XOR Stream Ciphers',
        explanation: 'Modern encryption replaces alphabet shifts with bitwise XOR against cryptographic keystreams.',
        targetLessonId: 'exp-cs-caesar-cipher',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m2-5',
    courseCode: 'CE2.5',
    unitId: 'ce-m2',
    title: 'Universal NAND Synthesis & De Morgan’s Hardware Law',
    centralQuestion:
      'If a silicon factory could stamp out ONLY 2-input NAND gates, could you still build an entire PlayStation or MacBook processor?',
    observableOutcome:
      'De Morgan’s laws (A · B)′ = A′ + B′ and (A + B)′ = A′ · B′ make {NAND} (and {NOR}) functionally complete, allowing NOT, AND, OR, and XOR to be built from one repeated 4-transistor cell.',
    interactionSummary:
      'Wire 2-input NAND gates together on the NAND Builder bench to synthesize NOT, AND, and OR gates and verify their truth tables.',
    prerequisiteIds: ['ce-m1-6', 'ce-m2-4'],
    prerequisites: ['Transistor NAND/NOR (CE1.6)', 'Truth tables (CE2.4)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE2 · Functional Completeness & De Morgan',
    buildDiscover: {
      title: 'Build NOT, AND, and OR Using Exclusively NAND Bricks',
      prompt:
        'Use the NAND Builder bench below to construct target {{term:logic-gate|logic gates}} out of pure 2-input NANDs. Discover how tying a NAND’s inputs together makes {{term:not-gate|NOT}}, and how inverting inputs BEFORE a NAND turns it into {{term:or-gate|OR}}!',
      widget: {
        type: 'ce-bits-gate-lab',
        mode: 'nand-builder',
        goalDescription: 'Build NOT (1 NAND), AND (2 NANDs), and OR (3 NANDs) and check all 4 rows.',
        promptHint: 'To get A OR B from NANDs, apply De Morgan: A + B = ((A′) · (B′))′ = NAND(NAND(A,A), NAND(B,B))!',
      },
      insightCallout:
        'The Apollo Guidance Computer that landed astronauts on the Moon in 1969 was built out of 5,600 identical 3-input NOR chips—proving one universal gate can fly a spacecraft!',
    },
    whyItWorks: {
      title: 'De Morgan’s Law: Break the Bar, Change the Sign',
      prompt:
        'Augustus De Morgan’s duality law explains how inversion swaps AND (`·`) with OR (`+`). Pushing an inversion bubble through a gate flips its body shape from AND to OR while bubbling its inputs:',
      formulaReveal: {
        equation: '(A · B)′ = A′ + B′     and     (A + B)′ = A′ · B′     ⇒     A + B = NAND(A′, B′)',
        caption:
          'NOT(A) = NAND(A, A) [1 gate];  AND(A, B) = NOT(NAND(A, B)) [2 gates];  OR(A, B) = NAND(NOT A, NOT B) [3 gates].',
      },
      workedExample: {
        title: 'Converting Two-Level AND-OR Logic Into Pure NAND-NAND Hardware',
        problem:
          'Show that the Sum-of-Products circuit F = (A · B) + (C · D) (two AND gates feeding an OR gate) uses the exact same 3 gates when every gate is replaced with a 2-input NAND!',
        steps: [
          {
            expression: 'Double-negate F:  F = ((A · B) + (C · D))′′',
            explanation: 'Inverting a Boolean signal twice leaves its truth table 100% unchanged.',
          },
          {
            expression: 'Apply De Morgan to inner bar: ((A · B)′ · (C · D)′)′',
            explanation: 'Breaking the inner sum `+` under a bar turns it into a product `·` of `(A · B)′` and `(C · D)′`.',
          },
          {
            expression: 'Read off gates: F = NAND( NAND(A, B),  NAND(C, D) )',
            explanation: 'Three 4-transistor NAND gates compute (A·B) + (C·D) directly—saving 6 transistors over AND-OR!',
          },
        ],
        takeaway:
          'Every two-level AND-OR expression converts directly into an equivalent, faster two-level NAND-NAND circuit!',
      },
      goDeeper: {
        title: 'Why {AND, OR} Alone Cannot Build a Computer Without Inversion',
        formula: 'Monotone property of {AND, OR}: if A=0, B=0 ⇒ output=0  and  never flips 1 → 0 as inputs rise',
        body: 'AND and OR are monotone functions: raising an input from 0 to 1 can never cause an AND/OR network’s output to drop from 1 to 0! Therefore no pile of AND and OR gates—no matter how huge—can ever build a NOT gate or an XOR gate (`1 ⊕ 1 = 0`). Because NAND combines conjunction WITH inversion in one 4-transistor cell, `{NAND}` crosses that barrier and achieves universal functional completeness.',
        dimensionalOrEngineeringNote:
          'Gate-array ASICs pre-fabricate millions of identical NAND cells on silicon wafers so custom chips only need custom top metal wiring.',
      },
    },
    yourTurn: {
      title: 'Count NAND Gates Needed for an OR Gate',
      prompt:
        'Using exclusively 2-input NAND gates, what is the minimum number of 2-input NAND gates required to build a 2-input {{term:or-gate|OR gate}} `F = A + B`?',
      mathInput: {
        prompt: 'Enter the minimum number of 2-input NAND gates for A + B:',
        correctAnswer: 3,
        tolerance: 0,
        unit: 'gates',
        hint: 'Use 1 NAND for A′ = NAND(A,A), 1 NAND for B′ = NAND(B,B), and 1 final NAND(A′, B′).',
        explanation:
          'Exactly 3 NAND gates! `NAND(NAND(A,A), NAND(B,B)) = ((A′)·(B′))′ = A + B` by De Morgan’s law.',
      },
    },
    applyIt: {
      title: 'Apply De Morgan’s Law to Active-Low Safety Signals',
      prompt:
        'An elevator controller must halt (`Halt = 1`) if DoorOpen = 1 OR Overweight = 1: `Halt = DoorOpen + Overweight`. Which De Morgan expression is 100% equivalent?',
      quiz: {
        prompt: 'Select the Boolean expression strictly equal to `DoorOpen + Overweight` across all 4 input states:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(DoorOpen′ + Overweight′)′',
            isCorrect: false,
            feedback:
              'Applying De Morgan to `(DoorOpen′ + Overweight′)′` flips `+` to `·`, giving `DoorOpen · Overweight` (AND, not OR!).',
          },
          {
            id: 'b',
            label: 'DoorOpen′ · Overweight′',
            isCorrect: false,
            feedback:
              '`DoorOpen′ · Overweight′` equals `(DoorOpen + Overweight)′`—that is SafeToMove, the exact opposite of Halt!',
          },
          {
            id: 'c',
            label: '(DoorOpen′ · Overweight′)′  — i.e., NOT( DoorClosed AND WeightOK )',
            isCorrect: true,
            feedback:
              'Crystal clear! Halting when DoorOpen OR Overweight is identical to halting whenever NOT(both DoorClosed AND WeightOK).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'All-NAND Half-Adder',
        bridgeTitle: 'Build Arithmetic Out of 5 NAND Gates',
        explanation: 'In CE3.1, you will see how 5 NAND gates synthesize both Sum and Carry of a 1-bit Half-Adder.',
        targetLessonId: 'ce-half-adder',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m2-6',
    courseCode: 'CE2.6',
    unitId: 'ce-m2',
    title: 'Sum-of-Products Synthesis From Truth Tables',
    centralQuestion:
      'Is there a guaranteed, mechanical recipe that turns ANY truth table you can dream up into a working hardware circuit?',
    observableOutcome:
      'Writing one AND minterm for each truth-table row where output = 1 and ORing those minterms together constructs a canonical two-level Sum-of-Products (SOP) circuit for any Boolean specification.',
    interactionSummary:
      'Test gate combinations on the Logic Gate bench to see how individual row detectors (minterms) combine via OR into a complete custom truth table.',
    prerequisiteIds: ['ce-m2-4', 'ce-m2-5'],
    prerequisites: ['Truth tables (CE2.4)', 'De Morgan & NAND synthesis (CE2.5)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE2 · Canonical Sum-of-Products Synthesis',
    buildDiscover: {
      title: 'Turn Truth-Table Rows Into Row-Detector AND Gates',
      prompt:
        'Explore single gates and truth-table rows on the {{term:logic-gate|Logic Gate}} bench below. Notice the master recipe: every row where Output = 1 gets its own {{term:and-gate|AND}} detector (inverting any variable that is 0 in that row), and one final {{term:or-gate|OR gate}} combines them!',
      widget: {
        type: 'logic-gate',
        mode: 'single-gates',
        initialA: 1,
        initialB: 0,
        showTruthTable: true,
        promptHint: 'Toggle A and B and verify how A·B′ detects exclusively row (1,0) while A′·B detects exclusively row (0,1).',
      },
      insightCallout:
        'XOR’s truth table has two `1` rows: `(0,1)` and `(1,0)`. Row `(0,1)` gives minterm `A′·B`; row `(1,0)` gives minterm `A·B′`; ORing them yields `A ⊕ B = A′·B + A·B′` automatically!',
    },
    whyItWorks: {
      title: 'Canonical Minterms & Two-Level Hardware Guaranteed Delay',
      prompt:
        'A **minterm** mₖ is an N-input AND product that outputs `1` on row k of the {{term:truth-table|truth table}} and `0` on all other `2ᴺ − 1` rows. Summing (ORing) the minterms where `F = 1` guarantees exact truth-table reproduction in just TWO gate levels (AND → OR, or NAND → NAND):',
      formulaReveal: {
        equation: 'F(A, B, C) = ∑ mₖ  (for all rows k where F = 1)',
        caption:
          'In each minterm, write X if input X = 1 in row k, or X′ if input X = 0 in row k.',
      },
      workedExample: {
        title: 'Synthesizing a 3-Sensor Majority Voter Circuit V(A, B, C)',
        problem:
          'Spacecraft flight computers run 3 identical processors (A, B, C) and pass whichever bit wins a 2-out-of-3 majority vote. Write the canonical Sum-of-Products equation for Majority(A, B, C).',
        steps: [
          {
            expression: 'Rows with ≥ 2 ones: 011₂ (m₃), 101₂ (m₅), 110₂ (m₆), 111₂ (m₇)',
            explanation: 'List all 4 rows out of 8 where at least two inputs equal 1.',
          },
          {
            expression: 'Write each minterm: A′BC,  AB′C,  ABC′,  ABC',
            explanation: 'Complement the single 0 variable in rows 3, 5, and 6; leave all uncomplemented in row 7.',
          },
          {
            expression: 'V(A, B, C) = A′BC + AB′C + ABC′ + ABC',
            explanation: 'Four 3-input AND gates feeding one 4-input OR gate build a working Triple-Modular-Redundancy voter!',
          },
        ],
        takeaway:
          'You never have to guess a circuit: Truth Table → Minterms → Sum of Products always works on the first try (and CE2.7 will shrink those 4 terms down to 3 smaller gates!).',
      },
      goDeeper: {
        title: 'Programmable Logic Arrays (PLAs) & FPGA Lookup Tables (LUTs)',
        formula: 'Two-Level Delay = t_inv + t_AND + t_OR  (constant O(1) depth for bounded fan-in)',
        body: 'Canonical Sum-of-Products proved that ANY combinational function—from a 7-segment LED numeral decoder to a CPU opcode decoder—flattens into two logic stages: an AND plane followed by an OR plane. Modern Field-Programmable Gate Arrays (FPGAs) go one step further, storing the 2⁶ = 64 output bits of any 6-input truth table directly inside tiny 64-bit SRAM Lookup Tables (6-LUTs) wired across reconfigurable routing tracks.',
        dimensionalOrEngineeringNote:
          'Triple Modular Redundancy (TMR) voters let SpaceX Dragon and Mars rovers survive radiation bit-flips mid-flight without rebooting.',
      },
    },
    yourTurn: {
      title: 'Count AND Minterms Before Simplification',
      prompt:
        'A 3-input alarm circuit `F(A, B, C)` outputs `1` on rows `m₁ (001₂)`, `m₂ (010₂)`, `m₄ (100₂)`, `m₅ (101₂)`, and `m₇ (111₂)` (and `0` on the remaining 3 rows). How many 3-input AND minterm gates appear in the unsimplified canonical Sum-of-Products circuit?',
      mathInput: {
        prompt: 'Enter the number of 3-input AND minterm gates:',
        correctAnswer: 5,
        tolerance: 0,
        unit: 'gates',
        hint: 'Canonical Sum-of-Products creates exactly one AND minterm gate per truth-table row where F = 1.',
        explanation:
          'Exactly 5 minterm AND gates (feeding one 5-input OR gate)—one for each `1` row in the truth table.',
      },
    },
    applyIt: {
      title: 'Write the Exact Minterm for Binary Row 5 (101₂)',
      prompt:
        'In a 3-input {{term:truth-table|truth table}} ordered `(A, B, C)`, row 5 has `A = 1, B = 0, C = 1`.',
      quiz: {
        prompt: 'Which canonical minterm m₅ outputs `1` ONLY when `(A, B, C) = (1, 0, 1)`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A + B′ + C',
            isCorrect: false,
            feedback:
              '`A + B′ + C` is an OR sum (maxterm style) that outputs 1 on 7 out of 8 rows!',
          },
          {
            id: 'b',
            label: 'A′ · B · C′',
            isCorrect: false,
            feedback:
              '`A′ · B · C′` outputs 1 when A=0, B=1, C=0 (row 2 = 010₂), the bitwise inverse of 101₂.',
          },
          {
            id: 'c',
            label: 'A · B′ · C',
            isCorrect: true,
            feedback:
              'Spot on! When A=1, B=0 (so B′=1), and C=1, `1 · 1 · 1 = 1`; any other input row zeros at least one factor.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Karnaugh Map Minimization',
        bridgeTitle: 'Shrink Minterm Circuits Automatically Next',
        explanation: 'In CE2.7, Gray-code Karnaugh maps merge adjacent minterms to slash gate and transistor counts.',
        targetLessonId: 'ce-m2-7',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m2-7',
    courseCode: 'CE2.7',
    unitId: 'ce-m2',
    title: 'Boolean Minimization & Karnaugh Maps',
    centralQuestion:
      'Canonical Sum-of-Products works, but often wastes half its gates—how can a visual 2×4 Gray-code map spot every redundant wire instantly?',
    observableOutcome:
      'Arranging truth-table cells in Gray-code order so neighboring squares differ by 1 bit lets power-of-two rectangles (sizes 1, 2, 4, 8) eliminate every variable that changes inside a group.',
    interactionSummary:
      'Click cells on the interactive 3-variable Karnaugh Map in the Architecture Lab to watch prime-implicant groups form and compare literal savings against canonical SOP.',
    prerequisiteIds: ['ce-m2-6'],
    prerequisites: ['Sum-of-Products minterms (CE2.6)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE2 · Karnaugh Maps & Gate Minimization',
    buildDiscover: {
      title: 'Click Minterms on the Live 3-Variable Karnaugh Map',
      prompt:
        'Toggle cells on the 3-variable {{term:karnaugh-map|Karnaugh Map}} below (initially loaded with our 2-out-of-3 Majority Voter `m₃, m₅, m₆, m₇`). Watch how grouping pairs of adjacent `1` cells cancels the changing variable and shrinks `A′BC + AB′C + ABC′ + ABC` down to `AB + BC + AC`!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'kmap-3var',
        initialMinterms: [3, 5, 6, 7],
        promptHint: 'Notice columns are ordered 00, 01, 11, 10 (Gray code!)—try filling a 2×2 block of four 1s to see TWO variables cancel!',
      },
      insightCallout:
        'Why are K-map columns labeled `00, 01, 11, 10` instead of `00, 01, 10, 11`? Because in **Gray code**, every neighbor—including wrapping left-to-right from `10` back to `00`—differs by ONLY ONE bit!',
    },
    whyItWorks: {
      title: 'The Adjacency Cancellation Law: X·Y + X·Y′ = X',
      prompt:
        'Whenever two {{term:truth-table|truth-table}} minterms agree on all variables except one variable Y (one has `Y`, the neighbor has `Y′`), factoring gives `X·(Y + Y′) = X · 1 = X`. On a {{term:karnaugh-map|Karnaugh Map}}, each doubling of rectangle size (`1 → 2 → 4 → 8` cells) cancels one more variable:',
      formulaReveal: {
        equation: 'X · Y + X · Y′ = X · (Y + Y′) = X     |     Group of 2ᵏ cells cancels k variables',
        caption:
          'In a 3-variable K-map: 1 cell = 3 literals, pair of 2 = 2 literals, quad of 4 = 1 literal, all 8 = constant 1.',
      },
      workedExample: {
        title: 'Minimizing F(A, B, C) = ∑ m(0, 2, 4, 6) Using Wraparound Adjacency',
        problem:
          'Minimize the 3-input circuit that outputs 1 on all four even rows: m₀ (000₂), m₂ (010₂), m₄ (100₂), and m₆ (110₂).',
        steps: [
          {
            expression: 'Plot on K-map: (A=0, BC=00), (A=0, BC=10), (A=1, BC=00), (A=1, BC=10)',
            explanation: 'All four 1s sit in the leftmost column (BC = 00) and rightmost column (BC = 10).',
          },
          {
            expression: 'Wrap left & right edges into one 4-cell quad!',
            explanation: 'Because BC = 00 and BC = 10 differ only in B, the left and right edges of a K-map touch cylinder-style.',
          },
          {
            expression: 'Keep only unchanging variable: A changes (0/1), B changes (0/1), C stays 0 ⇒ F = C′',
            explanation: 'Four 3-input AND gates + one 4-input OR gate collapse to a SINGLE 2-transistor NOT gate F = C′!',
          },
        ],
        takeaway:
          'Overlapping `1` cells across multiple big groups (like m₇ in Majority = AB + BC + AC) is encouraged—bigger rectangles mean fewer inputs per gate!',
      },
      goDeeper: {
        title: 'Quine–McCluskey, Espresso Heuristics & Glitch-Free Hazard Covers',
        formula: 'Hazard-free cover: add consensus term X·Z whenever X·Y + Y′·Z switches Y (1→0)',
        body: 'Maurice Karnaugh invented K-maps at Bell Labs in 1953 for 3 to 4 variables; beyond 5 variables, industrial EDA synthesis tools (like UC Berkeley’s Espresso and Synopsys Design Compiler) use algorithmic implicant expansion and covering matrices across thousands of variables. Interestingly, in asynchronous safety circuits, engineers sometimes intentionally KEEP one "redundant" overlapping K-map loop to bridge propagation-delay glitches when a single variable flips between two separate groups!',
        dimensionalOrEngineeringNote:
          'Cutting Majority(A,B,C) from 12 canonical SOP literals down to 6 literals (`AB + BC + AC`) halves gate input capacitance and cuts circuit area nearly in half.',
      },
    },
    yourTurn: {
      title: 'Predict Remaining Literals in a 4-Cell K-Map Quad',
      prompt:
        'On a 3-variable {{term:karnaugh-map|Karnaugh Map}} for `F(A, B, C)`, you circle a valid 2×2 rectangle containing **4** adjacent `1` cells (and there are no other `1`s on the map). How many variables remain in the simplified expression for `F`?',
      mathInput: {
        prompt: 'Enter the number of variables left in a 4-cell group of a 3-variable K-map:',
        correctAnswer: 1,
        tolerance: 0,
        unit: 'variable',
        hint: 'A group of 2² = 4 cells cancels k = 2 changing variables out of the 3 total variables (3 − 2 = 1).',
        explanation:
          'Just 1 variable! In a 3-variable K-map, a 4-cell quad cancels 2 variables, leaving a single literal like `A`, `B′`, or `C′`.',
      },
    },
    applyIt: {
      title: 'Simplify Adjacent Minterms Algebraically & Visually',
      prompt:
        'A truth table for `F(A, B, C)` has `1`s ONLY at `m₅ (101₂ = A·B′·C)` and `m₇ (111₂ = A·B·C)`.',
      quiz: {
        prompt: 'What is the minimum Sum-of-Products expression for `F = A·B′·C + A·B·C`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'F = A + C',
            isCorrect: false,
            feedback:
              '`A + C` is an OR gate that outputs 1 on 6 rows (such as 100₂), whereas our pair is only 2 cells!',
          },
          {
            id: 'b',
            label: 'F = A · C',
            isCorrect: true,
            feedback:
              'Clean cancellation! Between 101₂ and 111₂, only B flips (0 → 1) while A=1 and C=1 stay fixed: `A·C·(B′ + B) = A·C`.',
          },
          {
            id: 'c',
            label: 'F = B',
            isCorrect: false,
            feedback:
              'B is the variable that CHANGES between m₅ (B=0) and m₇ (B=1), so B is the exact variable that cancels out!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Combinational Adders & ALU Design',
        bridgeTitle: 'Use Minimized Equations to Build Arithmetic Hardware',
        explanation: 'Next in Subtopic 3, minimized carry and sum equations build multi-bit adders, MUXes, and a 4-bit ALU.',
        targetLessonId: 'ce-half-adder',
      },
    ],
  }),
];
