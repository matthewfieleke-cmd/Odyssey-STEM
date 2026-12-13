import type { Lesson } from '../../types/curriculum';
import { ceHalfAdderLesson } from '../lessons/ceHalfAdder';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_3_LESSONS: Lesson[] = [
  // CE3.1 — Merged Flagship Lab in exact pedagogical sequence!
  ceHalfAdderLesson,

  buildCeCourseLesson({
    id: 'ce-m3-2',
    courseCode: 'CE3.2',
    unitId: 'ce-m3',
    title: 'Full Adders & Multi-Bit Ripple-Carry Addition',
    centralQuestion:
      'How do you chain 1-bit adders side by side so carries ripple from the ones column all the way across a 32-bit or 64-bit number?',
    observableOutcome:
      'A Full-Adder sums three 1-bit inputs (A, B, C_in) into Sum = A ⊕ B ⊕ C_in and C_out = A·B + C_in·(A ⊕ B), chaining N stages into an N-bit ripple-carry adder.',
    interactionSummary:
      'Toggle A, B, and Carry-In on the Full-Adder Compute Probe to watch Sum and Carry-Out update across all 8 input states.',
    prerequisiteIds: ['ce-half-adder'],
    prerequisites: ['1-bit Half-Adder (CE3.1)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE3 · Full Adders & Carry Chains',
    buildDiscover: {
      title: 'Test All Three Inputs of a Live Full-Adder',
      prompt:
        'Explore the {{term:full-adder|Full-Adder}} on the Compute Probe below. Toggle `A`, `B`, and `C_in` (incoming carry from the previous column) and notice what happens when TWO inputs are 1 (`Sum = 0, C_out = 1`) versus ALL THREE inputs are 1 (`1 + 1 + 1 = 3 = 11₂`: `Sum = 1, C_out = 1`)!',
      widget: {
        type: 'ce-compute-probe',
        mode: 'full-adder',
        initialA: 1,
        initialB: 1,
        initialSel: 1,
        goalDescription: 'Verify (1, 1, 0) → 10₂ (2) and (1, 1, 1) → 11₂ (3) on the Full-Adder.',
        promptHint: 'Flip C_in between 0 and 1 while A = 1 and B = 0 to watch a carry propagate!',
      },
      insightCallout:
        'Two {{term:half-adder|Half-Adders}} plus one {{term:or-gate|OR gate}} build a complete {{term:full-adder|Full-Adder}}—and chaining 64 of them adds 64-bit numbers!',
    },
    whyItWorks: {
      title: 'Generate vs. Propagate: How Carries Travel Across Columns',
      prompt:
        'A {{term:full-adder|Full-Adder}} raises `C_out = 1` whenever at least 2 of its 3 inputs are `1` (the exact 2-out-of-3 Majority voter from CE2.6!). Rewriting `C_out` separates **Carry Generate** (`A · B = 1` creates a brand-new carry) from **Carry Propagate** (`A ⊕ B = 1` passes an incoming carry straight through):',
      formulaReveal: {
        equation: 'Sum = A ⊕ B ⊕ C_in     |     C_out = (A · B) + C_in · (A ⊕ B)',
        caption:
          'In an N-bit ripple-carry chain, C_out of bit i wires directly into C_in of bit i + 1.',
      },
      workedExample: {
        title: 'Tracing a 4-Bit Ripple-Carry Addition: 0111₂ (7) + 0001₂ (1)',
        problem:
          'Trace every carry wire C₁, C₂, C₃, C₄ when adding A = `0111₂` (7) and B = `0001₂` (1) with initial C₀ = 0.',
        steps: [
          {
            expression: 'Bit 0: 1 + 1 + 0 = 10₂  ⇒  S₀ = 0,  C₁ = 1 (Generated at bit 0)',
            explanation: 'Both A₀ and B₀ are 1, generating carry C₁ = 1 into column 1.',
          },
          {
            expression: 'Bits 1 & 2: 1 + 0 + 1 = 10₂  ⇒  S₁ = 0, C₂ = 1  →  S₂ = 0, C₃ = 1',
            explanation: 'Columns 1 and 2 have A ⊕ B = 1, so the carry ripples like falling dominoes into C₃.',
          },
          {
            expression: 'Bit 3: 0 + 0 + 1 = 01₂  ⇒  S₃ = 1,  C₄ = 0  ⇒  Result = 1000₂ (8)',
            explanation: 'Column 3 absorbs C₃ = 1 cleanly, settling on 1000₂ = 8 after 4 stage delays!',
          },
        ],
        takeaway:
          'Worst-case ripple delay occurs when a carry born at bit 0 propagates through all N stages (`0111...1 + 0000...1`).',
      },
      goDeeper: {
        title: 'Linear Ripple O(N) Delay vs. Carry-Lookahead O(log N) Trees',
        formula: 't_ripple = N · t_carry   vs.   t_CLA ≈ 2 · log₂(N) · t_gate',
        body: 'If one Full-Adder carry stage takes 40 ps, a naive 64-bit ripple-carry adder needs 64 × 40 ps = 2,560 ps (2.56 ns)—limiting a CPU below 400 MHz! Modern processors compute Generate `Gᵢ = Aᵢ·Bᵢ` and Propagate `Pᵢ = Aᵢ⊕Bᵢ` for all 64 bits simultaneously in 1 gate delay, then use a Carry-Lookahead or Kogge–Stone tree to resolve all 64 carries in log₂(64) = 6 levels (~240 ps), over 10× faster.',
        dimensionalOrEngineeringNote:
          'Area-speed tradeoff: Tiny ultra-low-power IoT microcontrollers still use compact 16-bit or 32-bit ripple-carry adders to save silicon area and leakage.',
      },
    },
    yourTurn: {
      title: 'Calculate Worst-Case Ripple Delay Across 32 Bits',
      prompt:
        'Suppose each 1-bit {{term:full-adder|Full-Adder}} has a carry-in-to-carry-out {{term:propagation-delay|propagation delay}} of `25` picoseconds (ps). How many picoseconds does a worst-case carry ripple take across a 32-bit ripple-carry adder?',
      mathInput: {
        prompt: 'Enter the 32-stage worst-case ripple delay in picoseconds (ps):',
        correctAnswer: 800,
        tolerance: 0,
        unit: 'ps',
        hint: 'Multiply 32 sequential stages by 25 ps per stage.',
        explanation:
          '800 ps (0.8 ns)! Every extra bit adds another 25 ps of domino delay unless carry-lookahead logic is added.',
      },
    },
    applyIt: {
      title: 'Identify Which Input Pair Propagates an Incoming Carry',
      prompt:
        'At bit position 5 of an adder, an incoming carry `C₅ = 1` arrives from bit 4. Neither bit 5 input generates a carry on its own (`A₅ · B₅ = 0`), yet bit 5 still outputs `C₆ = 1`!',
      quiz: {
        prompt: 'Which `(A₅, B₅)` input state propagates `C₅ = 1` into `C₆ = 1` without generating one by itself?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A₅ = 0 and B₅ = 0',
            isCorrect: false,
            feedback:
              'When A₅ = 0 and B₅ = 0, `0 + 0 + 1 = 01₂`: bit 5 absorbs (kills) the carry, outputting S₅ = 1 and C₆ = 0.',
          },
          {
            id: 'b',
            label: 'Exactly one of A₅ or B₅ is 1 (i.e., A₅ ⊕ B₅ = 1: either 0,1 or 1,0).',
            isCorrect: true,
            feedback:
              'Exact! When `A₅ ⊕ B₅ = 1`, adding `C₅ = 1` produces `1 + 0 + 1 = 10₂`, passing `C₆ = 1` onward to bit 6!',
          },
          {
            id: 'c',
            label: 'A₅ = 1 and B₅ = 1',
            isCorrect: false,
            feedback:
              '`A₅ = 1, B₅ = 1` GENERATES a carry (`A₅ · B₅ = 1`) even when `C₅ = 0`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Logarithmic Scaling',
        bridgeTitle: 'Same O(log N) Halving Idea in Silicon Trees',
        explanation: 'Carry-lookahead trees shrink O(N) linear chains into O(log₂ N) tree depth—mirroring CS divide-and-conquer!',
        targetLessonId: 'cs-binary-search',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-5',
    courseCode: 'CE3.3',
    unitId: 'ce-m3',
    title: 'Binary Overflow & Bit-Width Sizing: Where Did the 4 Go?',
    centralQuestion:
      'When a 2-bit adder computes 3 + 1 (`11₂ + 01₂`), the sum wires read `00₂` (zero!)—where did the 4 go, and how do engineers prevent catastrophic wraparound?',
    observableOutcome:
      'Fixed N-bit registers wrap modulo 2ᴺ when a result exceeds capacity, surfacing unsigned overflow via Carry-Out and signed overflow when same-sign operands produce an opposite-sign sum; sizing for M states requires N = ⌈log₂(M)⌉ bits.',
    interactionSummary:
      'Add 3 + 1 on the 2-Bit Adder Overflow bench to see Carry-Out escape the 2-bit register, then size a hardware counter wide enough to count up to 20 without wrapping.',
    prerequisiteIds: ['ce-m3-2', 'ce-m2-2'],
    prerequisites: ['Ripple-carry adders (CE3.2)', 'Two’s complement range (CE2.2)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE3 · Overflow Flags & Bit-Width Engineering',
    buildDiscover: {
      title: 'Catch the Escaping 4s Bit & Size a Rollover-Proof Counter',
      prompt:
        'On the Adder & Overflow Lab below, add `3 + 1` (`11₂ + 01₂`) in the 2-bit adder to watch bit 2 (`Carry-Out = 1`, weight 4) spill past the 2-bit register leaving `00₂`! Then switch to the Counter Design tab and pick the minimum {{term:bit|bit}} width that counts cleanly from 0 to 20.',
      widget: {
        type: 'ce-adder-overflow',
        initialTab: 'two-bit-adder',
        initialA: 3,
        initialB: 1,
        targetMaxCount: 20,
        promptHint: 'First inspect 3 + 1 in the 2-bit adder, then open Counter Design and test 4 bits (max 15) vs. 5 bits (max 31).',
      },
      insightCallout:
        'In 1996, the Ariane 5 rocket self-destructed 37 seconds after launch because a 64-bit velocity number overflowed a 16-bit signed integer (max +32,767)!',
    },
    whyItWorks: {
      title: 'Unsigned Carry Flag (C) vs. Signed Overflow Flag (V) & Bit-Width Law',
      prompt:
        'Hardware adders never "know" whether software intends unsigned or signed {{term:twos-complement|two’s complement}} numbers—so CPUs compute TWO separate status flags simultaneously, while hardware architects size registers using the ceiling base-2 logarithm:',
      formulaReveal: {
        equation: 'Unsigned Overflow: C = C_N     |     Signed Overflow: V = C_(N−1) ⊕ C_N     |     Bits Needed = ⌈log₂(Max + 1)⌉',
        caption:
          'Signed overflow V triggers ONLY when two positives sum to a negative or two negatives sum to a positive.',
      },
      workedExample: {
        title: 'Distinguishing Unsigned Carry From Signed Overflow in 4-Bit Addition',
        problem:
          'Evaluate both flags C (unsigned overflow) and V (signed overflow) on two 4-bit additions: Case 1: `0111₂ + 0001₂` and Case 2: `1111₂ + 0001₂`.',
        steps: [
          {
            expression: 'Case 1 (0111₂ + 0001₂ = 1000₂, C₄ = 0): Unsigned 7+1=8 (OK, C=0); Signed (+7)+(+1)=−8 (OVERFLOW, V=1!)',
            explanation: 'Two positive 4-bit numbers (+7 and +1) crossed +7 into negative sign bit 1000₂ (−8), firing V = 1 while C = 0.',
          },
          {
            expression: 'Case 2 (1111₂ + 0001₂ = (1)0000₂, C₄ = 1): Unsigned 15+1=0 (OVERFLOW, C=1!); Signed (−1)+(+1)=0 (OK, V=0)',
            explanation: 'Unsigned 15 + 1 wrapped modulo 16 (C = 1), whereas signed (−1) + (+1) = 0 is 100% exact (V = 0)!',
          },
          {
            expression: 'Sizing to count 0..20 (21 states): 2⁴ = 16 < 21 ≤ 32 = 2⁵  ⇒  N = 5 bits',
            explanation: '4 bits cap out at 15, so 5 bits (0..31) are the minimum register width to reach 20.',
          },
        ],
        takeaway:
          'Adding a positive and a negative number can NEVER cause signed overflow (`V = 0` always when input signs differ)!',
      },
      goDeeper: {
        title: 'Saturating Arithmetic in DSPs & Why C_(N−1) ⊕ C_N Works',
        formula: 'V = A_(N−1)·B_(N−1)·S_(N−1)′ + A_(N−1)′·B_(N−1)′·S_(N−1) = C_(N−1) ⊕ C_N',
        body: 'Why does a single XOR gate `C_(N−1) ⊕ C_N` detect signed overflow? When two positive numbers (`A_(N−1)=0, B_(N−1)=0`) carry INTO the sign bit (`C_(N−1)=1`) without carrying out (`C_N=0`), the sum flips negative; when two negative numbers (`1, 1`) fail to carry into the sign bit (`C_(N−1)=0`) while carrying out (`C_N=1`), the sum flips positive! Audio and GPU shaders often add MUXes on V to **saturate** (clamp to max volume/white instead of wrapping to loud static/black).',
        dimensionalOrEngineeringNote:
          'Unix’s classic 32-bit signed `time_t` seconds counter reaches 2³¹ − 1 = 2,147,483,647 on January 19, 2038—which is why modern OSes migrated to 64-bit timestamps.',
      },
    },
    yourTurn: {
      title: 'Size a Hardware Packet-Length Register',
      prompt:
        'A network router header needs an unsigned binary field capable of representing every packet length from `0` bytes up to `1,500` bytes inclusive (`1,501` distinct values). What is the MINIMUM number of {{term:bit|bits}} required?',
      mathInput: {
        prompt: 'Enter minimum bit width N so 2ᴺ − 1 ≥ 1500:',
        correctAnswer: 11,
        tolerance: 0,
        unit: 'bits',
        hint: 'Check powers of two: 2¹⁰ = 1,024 (max 1,023—too small!) and 2¹¹ = 2,048 (max 2,047).',
        explanation:
          '11 bits! 10 bits only reach 1,023, whereas 11 bits span 0 .. 2,047, comfortably holding 1,500-byte Ethernet frames.',
      },
    },
    applyIt: {
      title: 'Detect Signed Two’s Complement Overflow',
      prompt:
        'A 4-bit {{term:alu|ALU}} (signed range −8 to +7) runs four signed {{term:twos-complement|two’s complement}} additions.',
      quiz: {
        prompt: 'Which of these 4-bit signed additions triggers the Signed Overflow flag `V = 1`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(+6) + (−5) = +1   (0110₂ + 1011₂)',
            isCorrect: false,
            feedback:
              'Opposite-sign operands can NEVER overflow signed bounds—their sum always lands strictly between the two inputs (+1 fits easily in −8..+7).',
          },
          {
            id: 'b',
            label: '(+5) + (+4) = +9 → wraps to −7   (0101₂ + 0100₂ = 1001₂)',
            isCorrect: true,
            feedback:
              'Caught it! Two positive inputs (`0101₂` and `0100₂`) summed to +9 > +7, flipping the sign bit to `1001₂` (−7) and setting V = 1.',
          },
          {
            id: 'c',
            label: '(−3) + (−4) = −7   (1101₂ + 1100₂ = 1001₂)',
            isCorrect: false,
            feedback:
              '−7 (`1001₂`) still fits inside the 4-bit signed range −8 .. +7! (−4) + (−5) = −9 would overflow, but −7 is valid.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Logarithms & Exponential Capacity',
        bridgeTitle: 'Why Bit Sizing Is Inverse Exponential Growth',
        explanation: 'Every extra bit doubles state space (2ᴺ), so inverting that curve uses base-2 logarithms.',
        targetLessonId: 'exp-math-paper-fold',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m3-4',
    courseCode: 'CE3.4',
    unitId: 'ce-m3',
    title: 'Two’s Complement Subtraction (A + ~B + 1) in One Adder',
    centralQuestion:
      'Why build a separate hardware subtractor chip when four XOR gates and one Carry-In wire turn your adder into a subtractor on command?',
    observableOutcome:
      'Feeding B through XOR gates controlled by SUB (`B ⊕ SUB`) and wiring `C_in = SUB` makes one ripple-carry adder compute `A + B` when `SUB = 0` and `A + (~B) + 1 = A − B` when `SUB = 1`.',
    interactionSummary:
      'Switch the 4-bit ALU Probe between ADD and SUB to verify how inverting B and injecting Carry-In = 1 performs exact binary subtraction.',
    prerequisiteIds: ['ce-m3-2', 'ce-m2-2', 'ce-m2-4'],
    prerequisites: ['Full-Adder chain (CE3.2)', 'Two’s complement (CE2.2)', 'XOR controllable inverter (CE2.4)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE3 · Unified Adder-Subtractor Architecture',
    buildDiscover: {
      title: 'Run ADD and SUB Inside the Same 4-Bit Adder',
      prompt:
        'Select `SUB` on the 4-bit {{term:alu|ALU}} Compute Probe below and test `A = 6, B = 2` as well as `A = 3, B = 5`. Watch how the hardware never uses a "borrow" circuit—it computes `A + (~B) + 1` in {{term:twos-complement|two’s complement}}!',
      widget: {
        type: 'ce-compute-probe',
        mode: 'alu-4bit',
        initialA: 6,
        initialB: 2,
        initialOp: 'SUB',
        goalDescription: 'Verify 6 − 2 = 4 (0100₂), 5 − 5 = 0 (Zero flag = 1!), and 3 − 5 = −2 (1110₂).',
        promptHint: 'Toggle between ADD and SUB and check what happens when A equals B!',
      },
      insightCallout:
        'Look where the `+ 1` of `~B + 1` comes from for free: the rightmost {{term:full-adder|Full-Adder}} had an unused `C₀` wire—wiring `C₀ = SUB` injects `+ 1` with ZERO extra adder stages!',
    },
    whyItWorks: {
      title: 'One Control Wire Reconfigures the Entire Adder',
      prompt:
        'Combine two discoveries we already proved: (1) in {{term:twos-complement|two’s complement}}, `−B = (~B) + 1`, and (2) an {{term:xor-gate|XOR gate}} gives `Bᵢ ⊕ 0 = Bᵢ` and `Bᵢ ⊕ 1 = ~Bᵢ`. Wiring `SUB` into every Bᵢ XOR gate AND into initial `C₀` unifies addition and subtraction:',
      formulaReveal: {
        equation: 'Result = A + (B ⊕ SUB) + SUB   ⇒   SUB=0: A + B   |   SUB=1: A + (~B) + 1 = A − B',
        caption:
          'An N-bit unified adder-subtractor needs only N extra 2-input XOR gates and zero extra Full-Adders.',
      },
      workedExample: {
        title: 'Bit-by-Bit Hardware Trace of 6 − 2 = 4 on a 4-Bit Adder-Subtractor',
        problem:
          'Trace A = `0110₂` (6), B = `0010₂` (2), and `SUB = 1` through the 4-bit adder-subtractor.',
        steps: [
          {
            expression: 'XOR stage (SUB = 1): B ⊕ 1111₂ = ~0010₂ = 1101₂',
            explanation: 'The four XOR gates invert every bit of B from 0010₂ into 1101₂.',
          },
          {
            expression: 'Inject C₀ = SUB = 1:  0110₂ + 1101₂ + 1',
            explanation: 'Note that 1101₂ + 1 = 1110₂ (−2 in 4-bit two’s complement).',
          },
          {
            expression: '4-bit sum: 0110₂ + 1110₂ = (1)0100₂  ⇒  Result = 0100₂ (+4)',
            explanation: 'Discarding the modulo-16 carry leaves 0100₂ = +4, and Carry-Out = 1 indicates no borrow occurred!',
          },
        ],
        takeaway:
          'Even CPU comparison instructions (`CMP A, B` for `if a < b`) simply run `A − B` in this exact subtractor and inspect the output flags!',
      },
      goDeeper: {
        title: 'How Hardware Comparisons (A == B and A < B) Piggyback on Subtraction',
        formula: 'A == B ⇔ ZeroFlag Z = 1     |     Signed (A < B) ⇔ (N_flag ⊕ V_flag) = 1',
        body: 'Processors rarely build dedicated magnitude-comparator trees for `if (a < b)`. Instead, `CMP` or `SLT` (Set Less Than in RISC-V/MIPS) executes `Diff = A − B` in the ALU! If `Diff == 0`, the Zero flag `Z = 1` proves `A == B`. For signed numbers, `A < B` holds even across signed overflow whenever `NegativeFlag ⊕ OverflowFlag = 1`—turning subtraction into universal comparison.',
        dimensionalOrEngineeringNote:
          'On a 64-bit ALU, reusing the 64-bit carry-lookahead adder for `ADD`, `SUB`, `CMP`, and `SLT` cuts arithmetic silicon area nearly in half.',
      },
    },
    yourTurn: {
      title: 'Trace the Inverted B + C₀ Input Value',
      prompt:
        'In a 4-bit unified adder-subtractor running `SUB = 1` with `A = 5 (0101₂)` and `B = 3 (0011₂)`, the four XOR gates compute `~B` (`1100₂`, unsigned value 12) and `C₀` adds `1`. What unsigned integer (0..15) equals `(B ⊕ 1111₂) + C₀` before adding `A`?',
      mathInput: {
        prompt: 'Enter the 4-bit unsigned value of (~0011₂) + 1:',
        correctAnswer: 13,
        tolerance: 0,
        hint: '~0011₂ = 1100₂ = 12, then add C₀ = 1 → 12 + 1 = 13 (which is 16 − 3, or −3 mod 16!).',
        explanation:
          'Exactly 13 (`1101₂`)! Adding A = 5 gives `5 + 13 = 18 ≡ 2 (mod 16)`, which is `5 − 3 = 2`!',
      },
    },
    applyIt: {
      title: 'Spot the Common Adder-Subtractor Wiring Bug',
      prompt:
        'A student builds a 4-bit adder-subtractor using `B ⊕ SUB` on all four B inputs, but accidentally ties `C₀ = 0` permanently instead of `C₀ = SUB`.',
      quiz: {
        prompt: 'When `SUB = 1`, what wrong formula will the student’s buggy circuit compute?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It will compute A + B instead of A − B.',
            isCorrect: false,
            feedback:
              'Because the XOR gates still invert B into `~B` when `SUB = 1`, it does not compute `A + B`.',
          },
          {
            id: 'b',
            label: 'It will compute A − B − 1 (always off by −1, since A + ~B lacks the +1 of two’s complement!).',
            isCorrect: true,
            feedback:
              'Sharp debugging! Without `C₀ = 1`, `~B` is one’s complement (`−B − 1`), so `6 − 2` outputs `3` instead of `4` every single time.',
          },
          {
            id: 'c',
            label: 'It will compute B − A.',
            isCorrect: false,
            feedback:
              'Computing `B − A` would require inverting A rather than B (`~A + B + 1`).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Conditional Branching on Zero',
        bridgeTitle: 'See How Subtraction Powers CPU If-Statements',
        explanation: 'In CE6.5, your CPU subtracts registers to set the Zero flag and jump on JZ / JNZ instructions.',
        targetLessonId: 'ce-m6-5',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m3-5',
    courseCode: 'CE3.5',
    unitId: 'ce-m3',
    title: 'Multiplexers (MUX): Digital Data Steering Switches',
    centralQuestion:
      'When an ALU computes ADD, AND, and XOR all at the same time, how does hardware pick JUST the one answer the instruction asked for?',
    observableOutcome:
      'A 2ⁿ-to-1 Multiplexer routes exactly one of 2ⁿ data inputs to output Y according to n binary select bits (`Y = S′·D₀ + S·D₁`), acting as the universal traffic switch of digital datapaths.',
    interactionSummary:
      'Toggle data inputs D₀, D₁ and Select wire S on the 2-to-1 MUX Compute Probe to steer signals cleanly onto output Y.',
    prerequisiteIds: ['ce-m2-6'],
    prerequisites: ['Sum-of-Products gates (CE2.6)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE3 · Multiplexers & Datapath Routing',
    buildDiscover: {
      title: 'Steer Two Live Channels Through a 2-to-1 MUX',
      prompt:
        'Test the 2-to-1 {{term:multiplexer|Multiplexer (MUX)}} on the Compute Probe below. Hold `S = 0` and toggle `D₀` and `D₁`: notice output `Y` ignores `D₁` completely and mirrors `D₀`! Now flip `S = 1` and watch `Y` switch allegiance to `D₁`.',
      widget: {
        type: 'ce-compute-probe',
        mode: 'mux-2to1',
        initialA: 1,
        initialB: 0,
        initialSel: 0,
        goalDescription: 'Verify that S = 0 routes D₀ to Y while S = 1 routes D₁ to Y.',
        promptHint: 'Flip Select S between 0 and 1 to steer whichever input channel you want onto Y.',
      },
      insightCallout:
        'Hardware executes branches differently from software: gates often compute BOTH paths in parallel, and a {{term:multiplexer|MUX}} selects the winning wire in picoseconds!',
    },
    whyItWorks: {
      title: 'Gate-Level Selector Equation & Scaling to Wide Buses',
      prompt:
        'Inside a 2-to-1 {{term:multiplexer|MUX}}, `S′` enables an AND gate on `D₀`, `S` enables an AND gate on `D₁`, and an OR gate merges them. Generalizing: **n** select wires choose among **2ⁿ** inputs, and stacking **W** MUXes in parallel switches an entire W-bit bus at once:',
      formulaReveal: {
        equation: '2-to-1 MUX: Y = S′ · D₀ + S · D₁     |     n Select Bits → 2ⁿ Data Inputs',
        caption:
          '1 select bit steers 2 inputs; 2 select bits steer 4 inputs; 5 select bits steer all 32 registers of a RISC-V CPU!',
      },
      workedExample: {
        title: 'Building a 4-to-1 Multiplexer Tree From Three 2-to-1 MUX Bricks',
        problem:
          'Show how three 2-to-1 MUXes controlled by a 2-bit selector `S₁S₀` route four inputs `D₀, D₁, D₂, D₃` to one output `Y`, and trace `S₁S₀ = 10₂`.',
        steps: [
          {
            expression: 'Stage 1 (controlled by S₀): M_low picks between (D₀, D₁);  M_high picks between (D₂, D₃)',
            explanation: 'When S₀ = 0, M_low outputs D₀ and M_high outputs D₂.',
          },
          {
            expression: 'Stage 2 (controlled by S₁): M_final picks between (M_low, M_high)',
            explanation: 'When S₁ = 1, M_final selects M_high’s wire—delivering D₂ (`10₂` = channel 2) to Y!',
          },
        ],
        takeaway:
          'In general, a 2ⁿ-to-1 MUX tree can always be built from `(2ⁿ − 1)` simple 2-to-1 MUX cells!',
      },
      goDeeper: {
        title: 'Shannon Expansion: Why a MUX Is Also a Universal Programmable Gate',
        formula: 'F(A, B) = A′ · F(0, B) + A · F(1, B)   ⇒   4-to-1 MUX wired to truth table = any 2-input gate!',
        body: 'Look closely at a 4-to-1 MUX with select inputs `(A, B)` and four data pins `D₀..D₃`: if you wire `D₀, D₁, D₂, D₃` to constants `0, 1, 1, 0`, the MUX outputs `A ⊕ B` (an XOR gate)! Wire them to `0, 0, 0, 1` and it becomes an AND gate! That is literally how every FPGA Lookup Table (LUT) works: SRAM cells hold the truth-table bits on `D₀..D_(2ⁿ−1)`, and a MUX tree selects the addressed bit.',
        dimensionalOrEngineeringNote:
          'CMOS transmission-gate MUXes build a 2-to-1 selector in as few as 4 to 6 transistors with sub-15 ps switching delay.',
      },
    },
    yourTurn: {
      title: 'Count Select Wires for a 32-Register File Read Port',
      prompt:
        'An ARM64 or RISC-V processor has `32` general-purpose registers (`x0` through `x31`). When an instruction reads source register `rs1`, a {{term:multiplexer|MUX}} selects 1 register out of those 32. How many binary Select bits are needed?',
      mathInput: {
        prompt: 'Enter the number of select bits n so 2ⁿ = 32:',
        correctAnswer: 5,
        tolerance: 0,
        unit: 'bits',
        hint: 'Count powers of two: 2¹=2, 2²=4, 2³=8, 2⁴=16, 2⁵=32.',
        explanation:
          '5 select bits! That is why every register specifier field (`rd`, `rs1`, `rs2`) in a 32-bit RISC-V instruction is exactly 5 bits wide.',
      },
    },
    applyIt: {
      title: 'Program a 4-to-1 MUX Into a Custom Logic Gate',
      prompt:
        'A 4-to-1 {{term:multiplexer|MUX}} uses `(A, B)` as its 2-bit select input (`00→D₀, 01→D₁, 10→D₂, 11→D₃`) and has its data inputs wired to fixed voltages: `D₀ = 1, D₁ = 1, D₂ = 1, D₃ = 0`.',
      quiz: {
        prompt: 'Which logic gate does output Y now implement as a function of `(A, B)`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'OR gate (A + B)',
            isCorrect: false,
            feedback:
              'An OR gate outputs `0` on `(0,0)` and `1` on `(1,1)`—the exact opposite at the two endpoints!',
          },
          {
            id: 'b',
            label: 'NOR gate ((A + B)′)',
            isCorrect: false,
            feedback:
              'A NOR gate outputs `1` ONLY on `(0,0)` (`D₀=1, D₁=0, D₂=0, D₃=0`).',
          },
          {
            id: 'c',
            label: 'NAND gate ((A · B)′)',
            isCorrect: true,
            feedback:
              'Nailed it! Output Y is 1 for (0,0), (0,1), and (1,0), and drops to 0 solely on (1,1)—the exact truth table of 2-input NAND!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'CPU Datapath Multiplexing',
        bridgeTitle: 'Watch MUXes Steer Operands & Jump Targets in a CPU',
        explanation: 'In Subtopic 6, MUXes choose between register values vs. immediate constants and PC+1 vs. branch targets.',
        targetLessonId: 'ce-m6-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m3-6',
    courseCode: 'CE3.6',
    unitId: 'ce-m3',
    title: 'Decoders (n-to-2ⁿ) & One-Hot Address Selection',
    centralQuestion:
      'When the CPU asks for memory row #5 out of 1,024 rows, how do 10 address wires wake up ONLY row #5 while keeping all 1,023 other rows asleep?',
    observableOutcome:
      'An n-to-2ⁿ binary decoder converts an n-bit binary index into 2ⁿ mutually exclusive "one-hot" output lines (`Yₖ = 1` iff input = k), driving RAM wordlines and CPU opcode decoders.',
    interactionSummary:
      'Toggle the 2-bit binary address on the 2-to-4 Decoder Compute Probe to watch the active one-hot output line jump cleanly across Y₀, Y₁, Y₂, and Y₃.',
    prerequisiteIds: ['ce-m3-5'],
    prerequisites: ['Minterms (CE2.6)', 'Multiplexer selection (CE3.5)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE3 · Address Decoders & One-Hot Control',
    buildDiscover: {
      title: 'Step Through One-Hot Outputs on a 2-to-4 Decoder',
      prompt:
        'Test all four 2-bit addresses (`00, 01, 10, 11`) on the 2-to-4 Decoder Probe below. Notice the **one-hot invariant**: at every instant, EXACTLY ONE output wire (`Y₀..Y₃`) is `1` and all other wires stay strictly `0`!',
      widget: {
        type: 'ce-compute-probe',
        mode: 'decoder-2to4',
        initialA: 1,
        initialB: 0,
        goalDescription: 'Verify how each 2-bit input activates its matching one-hot output wire.',
        promptHint: 'Compare Decoder (1 binary code → 2ⁿ one-hot lines) against {{term:multiplexer|MUX}} (2ⁿ data lines → 1 selected output).',
      },
      insightCallout:
        'Look inside an n-to-2ⁿ decoder: its 2ⁿ output gates are literally ALL `2ⁿ` canonical AND minterms (`A′B′, A′B, AB′, AB`) standing side by side!',
    },
    whyItWorks: {
      title: 'One-Hot Decoding Powers Every Memory Array & Opcode Table',
      prompt:
        'While a {{term:multiplexer|MUX}} funnels many sources onto one wire, a **Decoder** fans an n-bit {{term:binary|binary}} address out onto `2ⁿ` enable lines (optionally gated by an `Enable` pin `E` so larger decoders tile cleanly):',
      formulaReveal: {
        equation: 'Yₖ = E · mₖ(A_(n−1) .. A₀)   ⇒   ∑ Yₖ = E  (at most one output HIGH)',
        caption:
          '2-to-4 decoder: Y₀ = A₁′A₀′,  Y₁ = A₁′A₀,  Y₂ = A₁A₀′,  Y₃ = A₁A₀.',
      },
      workedExample: {
        title: 'Using Chip-Select Decoding to Map Four 1 KiB RAM Chips Into 4 KiB',
        problem:
          'A retro 12-bit address bus `A₁₁..A₀` (4,096 bytes) connects to four 1,024-byte RAM chips (Chip 0 .. Chip 3). How do a 2-to-4 decoder and the 12 address wires divide up the address space?',
        steps: [
          {
            expression: 'Lower 10 wires A₉..A₀ → wired in parallel to all four 1 KiB chips (2¹⁰ = 1,024 bytes each)',
            explanation: 'Inside whichever chip is enabled, A₉..A₀ picks the exact byte offset 0..1023.',
          },
          {
            expression: 'Upper 2 wires A₁₁A₁₀ → feed a 2-to-4 Decoder driving Chip Enable (CE₀..CE₃)',
            explanation: '00 enables Chip 0 (0x000..0x3FF); 01 → Chip 1 (0x400..0x7FF); 10 → Chip 2; 11 → Chip 3!',
          },
        ],
        takeaway:
          'Upper address bits pick WHICH chip or peripheral wakes up; lower address bits pick WHICH register inside it!',
      },
      goDeeper: {
        title: 'Hierarchical Row/Column Decoding Inside Gigabyte DRAM Chips',
        formula: 'Flat 30-bit decoder = 2³⁰ (1 billion) lines!   vs.   2D split: 2¹⁵ rows + 2¹⁵ cols = 65,536 lines',
        body: 'If a 1 GiB RAM chip (`2³⁰` bytes) used a single flat 30-to-2³⁰ decoder, it would need over a BILLION separate wordline wires! Instead, memory architects arrange cells in a 2D square matrix: a 15-to-32,768 Row Decoder activates one horizontal wordline, and a 15-to-32,768 Column Decoder/MUX selects from the vertical bitlines—slashing decoder gates from 1,073,741,824 down to just 65,536!',
        dimensionalOrEngineeringNote:
          'Seven-segment clock displays combine a 4-bit binary input with decoder/OR planes to light segments `a..g` for digits 0–9.',
      },
    },
    yourTurn: {
      title: 'Count Wordlines Driven by a 10-Bit Row Decoder',
      prompt:
        'An SRAM cache array feeds a 10-bit row index `A₉..A₀` into a `10-to-2¹⁰` row decoder (with `Enable = 1`). How many distinct wordlines does that decoder drive, knowing that exactly ONE wordline turns ON per read?',
      mathInput: {
        prompt: 'Enter the total number of output wordlines (2¹⁰):',
        correctAnswer: 1024,
        tolerance: 0,
        unit: 'wordlines',
        hint: 'Compute 2¹⁰ = 2⁵ × 2⁵ = 32 × 32.',
        explanation:
          '1,024 wordlines! Ten address wires select 1 exact row out of 1,024 with zero bus contention.',
      },
    },
    applyIt: {
      title: 'Decode Active Output Line From Binary Input',
      prompt:
        'A `3-to-8` address decoder has `Enable = 1` and receives 3-bit address `A₂A₁A₀ = 110₂`.',
      quiz: {
        prompt: 'Which output line(s) among `Y₀ .. Y₇` are HIGH (`1`)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Y₁, Y₂, and Y₄ are HIGH while the others are LOW.',
            isCorrect: false,
            feedback:
              'A decoder is strictly one-hot—only ONE output turns ON when Enable = 1!',
          },
          {
            id: 'b',
            label: 'Only Y₆ is HIGH (since 110₂ = 4 + 2 + 0 = 6), and all other seven outputs are 0.',
            isCorrect: true,
            feedback:
              'Exact! Binary `110₂` equals decimal 6, driving `Y₆ = A₂·A₁·A₀′ = 1` while `Y₀..Y₅` and `Y₇` stay `0`.',
          },
          {
            id: 'c',
            label: 'Only Y₃ is HIGH (reading the bits backward as 011₂).',
            isCorrect: false,
            feedback:
              'With most-significant bit `A₂ = 1` (weight 4) and `A₁ = 1` (weight 2), `110₂ = 6`, not 3!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'RAM Arrays & Memory-Mapped I/O',
        bridgeTitle: 'Wire Decoders Straight Into RAM & Peripherals',
        explanation: 'In CE5.1 and CE8.1, decoders wake up RAM rows and memory-mapped LED/sensor addresses.',
        targetLessonId: 'ce-m5-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m3-7',
    courseCode: 'CE3.7',
    unitId: 'ce-m3',
    title: 'Inside an Arithmetic Logic Unit (ALU) & Status Flags',
    centralQuestion:
      'How do adders, bitwise gates, and multiplexers snap together into a single ALU block that executes arithmetic, logic, and comparisons at an opcode’s command?',
    observableOutcome:
      'An ALU computes candidate operations (ADD/SUB, AND, OR, XOR, SLT) in parallel across N-bit buses, uses an opcode-driven MUX to select Result, and derives status flags Z, N, C, and V directly from the output wires.',
    interactionSummary:
      'Drive two 4-bit operands and cycle through ADD, SUB, AND, OR, XOR, and SLT opcodes on the 4-bit ALU Compute Probe while inspecting live status flags.',
    prerequisiteIds: ['ce-m3-4', 'ce-m3-5', 'ce-c-3-5'],
    prerequisites: ['Adder-Subtractor (CE3.4)', 'Multiplexers (CE3.5)', 'Overflow flags (CE3.3)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE3 · Complete ALU & Flag Generation',
    buildDiscover: {
      title: 'Command All Six Operations of a Live 4-Bit ALU',
      prompt:
        'Put everything from Subtopic 3 together on the 4-bit {{term:alu|ALU}} Compute Probe below! Test `ADD`, `SUB`, `AND`, `OR`, `XOR`, and `SLT` (Set Less Than) on different `(A, B)` pairs and watch how the `Zero (Z)` and overflow/sign indicators respond.',
      widget: {
        type: 'ce-compute-probe',
        mode: 'alu-4bit',
        initialA: 5,
        initialB: 5,
        initialOp: 'XOR',
        goalDescription: 'Find at least two different operations/inputs that raise the Zero flag Z = 1.',
        promptHint: 'Try A = 5, B = 5 under SUB and XOR, then try A = 2, B = 6 under SLT!',
      },
      insightCallout:
        'Why do x86 and ARM compilers often write `XOR R0, R0` to clear a register to zero? Because `x ⊕ x = 0` in the {{term:alu|ALU}} with compact encoding and `Z = 1`!',
    },
    whyItWorks: {
      title: 'Parallel Functional Units + Output MUX + Zero NOR Gate',
      prompt:
        'Inside an {{term:alu|ALU}}, inputs `A` and `B` fan out simultaneously to the adder-subtractor AND to bitwise `AND / OR / XOR` banks. A multi-bit {{term:multiplexer|MUX}} controlled by `ALUOp` chooses which unit’s N-bit bus becomes `Result`, while a wide **NOR gate** across all result bits computes the `Zero` flag:',
      formulaReveal: {
        equation: 'Result = MUX_ALUOp(A±B, A&B, A|B, A⊕B, SLT)     |     ZeroFlag Z = (R_(N−1) + ··· + R₁ + R₀)′',
        caption:
          'Z = NOR(all Result bits) outputs 1 if and only if EVERY single bit of Result equals 0!',
      },
      workedExample: {
        title: 'Tracing ALU Execution of RISC-V SLT (Set Less Than) on A = −3, B = +2',
        problem:
          'In 4-bit signed two’s complement, A = `1101₂` (−3) and B = `0010₂` (+2). Trace how the ALU computes `SLT(A, B)` (which outputs `0001₂` if A < B, else `0000₂`).',
        steps: [
          {
            expression: 'Internal subtraction: A − B = 1101₂ + (~0010₂ + 1) = 1101₂ + 1110₂ = (1)1011₂ (−5)',
            explanation: 'The internal subtractor computes −3 − 2 = −5 (`1011₂`), with sign bit N = 1 and overflow V = 0.',
          },
          {
            expression: 'Less-than bit: LT = N ⊕ V = 1 ⊕ 0 = 1',
            explanation: 'Because N ⊕ V = 1, signed A (−3) is strictly less than signed B (+2).',
          },
          {
            expression: 'Zero-extend LT into 4-bit bus: Result = 0001₂  (Z = 0)',
            explanation: 'The ALU MUX routes `000 || LT` = `0001₂` onto Result, ready to feed a branch or register!',
          },
        ],
        takeaway:
          'You have just built the complete combinational brain of a CPU—only one ingredient is still missing: **memory** to hold results from one step to the next!',
      },
      goDeeper: {
        title: 'Barrel Shifters, Critical-Path Dominators & Flag Forwarding',
        formula: 't_ALU = max(t_AdderSub + t_SLT,  t_Logic,  t_Shifter) + t_MUX',
        body: 'In a real 64-bit RISC-V or ARM processor, the ALU also includes a logarithmic **barrel shifter** (6 stages of 2-to-1 MUXes shifting an entire 64-bit word by 0..63 positions in a single cycle!). Even though bitwise `AND/OR/XOR` finishes in 1 gate delay (~15 ps), the ALU’s clock cycle must accommodate the slowest active path—typically the 64-bit carry tree plus final MUX and Zero-flag NOR reduction.',
        dimensionalOrEngineeringNote:
          'Power optimization: Modern ALUs gate (freeze) operand transitions into unused heavy units like hardware multipliers when `ALUOp` only needs `ADD` or `XOR`.',
      },
    },
    yourTurn: {
      title: 'Evaluate Bitwise Masking Inside a 4-Bit ALU',
      prompt:
        'A program wants to isolate ONLY the lower two bits of `A = 13 (1101₂)` by running `AND` in the 4-bit {{term:alu|ALU}} with mask `B = 3 (0011₂)`. What decimal value (`0..15`) appears on `Result`?',
      mathInput: {
        prompt: 'Enter the decimal result of 1101₂ AND 0011₂:',
        correctAnswer: 1,
        tolerance: 0,
        hint: 'AND bit-by-bit: (1·0)(1·0)(0·1)(1·1) = 0001₂.',
        explanation:
          'Exact! `1101₂ & 0011₂ = 0001₂ = 1`—bitwise AND clears masked-0 positions while preserving masked-1 positions.',
      },
    },
    applyIt: {
      title: 'Which Single Gate Computes the Zero Flag Across 64 Bits?',
      prompt:
        'After an {{term:alu|ALU}} produces its 64-bit output `R₆₃..R₀`, the CPU’s `Zero` status flag `Z` must equal `1` when `Result == 0` (all 64 bits are 0) and `0` if ANY bit is `1`.',
      quiz: {
        prompt: 'Which logic function across all 64 result wires (`R₆₃ .. R₀`) computes `Z`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '64-input AND gate: R₆₃ · R₆₂ · ··· · R₀',
            isCorrect: false,
            feedback:
              '64-input AND outputs 1 when all bits are 1 (`0xFFFF_FFFF_FFFF_FFFF` = −1), not when all bits are 0!',
          },
          {
            id: 'b',
            label: '64-input NOR gate: (R₆₃ + R₆₂ + ··· + R₀)′',
            isCorrect: true,
            feedback:
              'Bullseye! OR checks whether ANY bit is 1, and inverting it (NOR) outputs 1 if and only if every single bit is 0.',
          },
          {
            id: 'c',
            label: '64-input XOR tree: R₆₃ ⊕ R₆₂ ⊕ ··· ⊕ R₀',
            isCorrect: false,
            feedback:
              'XOR computes odd/even parity—for example, two 1 bits (`00..0011₂` = 3) would XOR to 0 even though Result ≠ 0!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Sequential Flip-Flops & Registers',
        bridgeTitle: 'Next Subtopic: Give Your ALU a Memory!',
        explanation: 'Combinational ALUs forget their output the instant inputs change—Subtopic 4 adds feedback latches and clocked registers.',
        targetLessonId: 'ce-c-4-1',
      },
    ],
  }),
];
