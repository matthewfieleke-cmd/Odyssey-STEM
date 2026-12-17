import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_6_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-m6-1',
    courseCode: 'CE6.1',
    unitId: 'ce-m6',
    title: 'CPU Datapath Anatomy: PC, IR, Register File, ALU & RAM',
    centralQuestion:
      'We have built every piece separately—registers, MUXes, an ALU, and RAM—how do those five blocks wire together into a working processor?',
    observableOutcome:
      'Connecting the Program Counter (`PC`), Instruction Register (`IR`), Register File (`R0..R3`), MUX-steered ALU, and Data Memory in a closed clocked loop forms a complete processor datapath.',
    interactionSummary:
      'Inspect all five interconnected hardware blocks on the CPU Stepper bench and trace how buses and MUXes link instruction memory, registers, and the ALU.',
    prerequisiteIds: ['ce-m5-4', 'ce-m5-3', 'ce-m3-7'],
    prerequisites: ['Von Neumann architecture (CE5.4)', 'Register files (CE5.3)', 'ALU & flags (CE3.7)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Complete Processor Datapath',
    buildDiscover: {
      title: 'Map Every Wire Connecting the Five Core CPU Blocks',
      prompt:
        'Explore the complete CPU datapath on the CPU Stepper bench below (**Single-Stepping Addition** program). Locate all five building blocks you engineered in Subtopics 3–5—`PC`, `IR`, `Register File`, `{{term:alu|ALU}}`, and `{{term:register-memory|RAM}}`—and watch them collaborate across one {{term:fetch-decode-execute|Fetch–Decode–Execute}} cycle!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'single-add',
        goalDescription: 'Identify which block holds the next address (PC), current instruction (IR), working variables (R0..R3), and math engine (ALU).',
        promptHint: 'Step once at a time and watch which wires light up during FETCH vs. DECODE vs. EXECUTE!',
      },
      insightCallout:
        'Think of the **Datapath** as the *muscles and highways* (registers, MUXes, ALU, RAM) and the **Control Unit** as the *conductor* tapping which MUX select and Load-Enable lines turn on!',
    },
    whyItWorks: {
      title: 'Three Crucial Datapath Multiplexers Make One Loop Do Everything',
      prompt:
        'Why doesn’t a CPU need separate wiring for `ADD`, `ADDI`, `LOAD`, and `JMP`? Because three strategic **2-to-1 {{term:multiplexer|MUXes}}** steer traffic inside one shared loop:',
      formulaReveal: {
        equation: 'ALUSrc MUX: (Rs2 vs Imm)   |   Writeback MUX: (ALU_Out vs Mem_Data)   |   PCSrc MUX: (PC+1 vs BranchTarget)',
        caption:
          'Flipping just 3 MUX select wires reconfigures the exact same datapath between arithmetic, memory loads, and jumps!',
      },
      workedExample: {
        title: 'Tracing Which Datapath MUXes Activate for ADD R1, R2, R3 vs. ADDI R1, R2, #9',
        problem:
          'Compare the three datapath MUX settings (`ALUSrc`, `MemToReg`, `PCSrc`) and `RegWrite` when executing register-register `ADD R1, R2, R3` versus immediate `ADDI R1, R2, #9`.',
        steps: [
          {
            expression: 'ADD R1, R2, R3:  ALUSrc = 0 (pick Rs2=R3),  MemToReg = 0 (pick ALU_Out),  PCSrc = 0 (PC+1),  RegWrite = 1',
            explanation: 'Both ALU inputs come from the Register File, the sum loops back into R1, and PC advances by 1.',
          },
          {
            expression: 'ADDI R1, R2, #9: ALUSrc = 1 (pick Imm=#9), MemToReg = 0 (pick ALU_Out),  PCSrc = 0 (PC+1),  RegWrite = 1',
            explanation: 'Flipping ONE single control bit (`ALUSrc = 1`) swaps R3 out for the sign-extended constant #9!',
          },
        ],
        takeaway:
          'Every new instruction in an ISA just asks: "Do we already have a wire path in the datapath, or do we add one MUX input?"',
      },
      goDeeper: {
        title: 'Dedicated PC Incrementer Adder vs. Reusing the Main ALU',
        formula: 'Single-Cycle CPU: Dedicated Adder(PC, +4) runs in parallel with Main ALU(Rs1, OperandB)',
        body: 'In a **single-cycle datapath** (where the entire instruction finishes in one clock tick), the main ALU is busy computing `Rs1 + Rs2` or `Rs1 + Offset`—so architects include a tiny dedicated `+1` (or `+4` byte) incrementer adder right beside `PC` (plus a branch-target adder `PC + Offset`) so `PC_next` computes simultaneously in parallel! In ultra-tiny **multi-cycle** microcontrollers (`CE6.2`), one single ALU is reused across multiple micro-cycles (`Cycle 1: PC ← PC + 1` in ALU, `Cycle 3: R1 ← R2 + R3` in the same ALU) to save area.',
        dimensionalOrEngineeringNote:
          'Register `x0` in RISC-V (and `XZR` in ARM64) is hardwired directly to 0 V Ground—writes to `x0` are discarded, giving a free constant `0` for `MOV` (`ADD Rd, Rs1, x0`) and `NEG` (`SUB Rd, x0, Rs1`)!',
      },
    },
    yourTurn: {
      title: 'Count Architectural State Bits Updated by ADD',
      prompt:
        'In a simple 8-bit educational CPU with an 8-bit `PC`, four 8-bit general registers (`R0..R3`), and a 1-bit `Zero` flag `Z`, suppose `ADD R1, R2, R3` executes (updating `R1`, advancing `PC ← PC + 1`, and updating `Z`, while leaving `R0, R2, R3` unchanged). How many total bits of architectural register state (`R1` + `PC` + `Z`) capture fresh values at that instruction’s completion?',
      mathInput: {
        prompt: 'Enter total updated state bits (8-bit R1 + 8-bit PC + 1-bit Z):',
        correctAnswer: 17,
        tolerance: 0,
        unit: 'bits',
        hint: 'Add 8 bits for R1 + 8 bits for PC + 1 bit for the Zero flag Z.',
        explanation:
          '17 flip-flop bits (`8` in `R1`, `8` in `PC`, and `1` in `Z`) update cleanly while `R0, R2, R3` hold their values via `Load = 0`!',
      },
    },
    applyIt: {
      title: 'Select the Right Writeback MUX Input',
      prompt:
        'Look at the **Writeback (`MemToReg`) MUX** sitting right before the Register File’s `WriteData` input port.',
      quiz: {
        prompt: 'Why is that 2-to-1 Writeback MUX essential in a Load/Store CPU datapath?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because destination registers sometimes receive the ALU’s computed result (ADD/SUB/XOR) and sometimes receive a word fetched from Data Memory (LOAD).',
            isCorrect: true,
            feedback:
              'Exact datapath reasoning! `MemToReg = 0` routes `ALU_Out` into `Rd` for math/logic, while `MemToReg = 1` routes `DataMem_Out` into `Rd` for `LOAD`!',
          },
          {
            id: 'b',
            label: 'Because STORE instructions write Data Memory output into the Program Counter.',
            isCorrect: false,
            feedback:
              '`STORE` writes a register out TO Data Memory (`MemWrite = 1, RegWrite = 0`) and does not write back to any register.',
          },
          {
            id: 'c',
            label: 'To prevent the ALU from overheating during idle cycles.',
            isCorrect: false,
            feedback:
              'The Writeback MUX is a data-routing switch choosing which source feeds the Register File write port.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: '5-Stage Pipelined Datapath',
        bridgeTitle: 'Slice This Exact Datapath Into 5 Pipeline Stages Later',
        explanation: 'In CE7.2, inserting 4 register walls across this exact datapath boosts instruction throughput up to 5×!',
        targetLessonId: 'ce-m7-2',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-2',
    courseCode: 'CE6.2',
    unitId: 'ce-m6',
    title: 'Micro-Stepping Fetch, Decode & Execute',
    centralQuestion:
      'What happens inside the CPU millisecond-by-nanosecond from the instant `PC` points at an instruction to the instant the answer lands in a register?',
    observableOutcome:
      'Every instruction progresses through ordered Register-Transfer Level (RTL) phases—Fetch (`IR ← Mem[PC]; PC ← PC + 1`), Decode (`Opcode, Operands ← slice(IR)`), and Execute/Writeback (`Rd ← ALU(A, B)`).',
    interactionSummary:
      'Micro-step through FETCH, DECODE, and EXECUTE on the CPU Stepper bench while reading the exact RTL state updates at each phase.',
    prerequisiteIds: ['ce-m6-1'],
    prerequisites: ['CPU datapath blocks (CE6.1)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Register-Transfer Level (RTL) Execution',
    buildDiscover: {
      title: 'Micro-Step the Heartbeat of the Processor',
      prompt:
        'Click **Next Micro-Step** repeatedly on the CPU Stepper bench below (**Single-Stepping Addition** program) to watch a single {{term:fetch-decode-execute|Fetch–Decode–Execute}} heartbeat in slow motion. Notice **when** `PC` increments (`PC ← PC + 1`): right during `FETCH`, so `PC` already points to the *next* instruction while the current one executes!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'single-add',
        goalDescription: 'Observe exact state changes in PC, IR, ALU, and Registers across each micro-step.',
        promptHint: 'Check: during FETCH, do R0..R3 change yet? During DECODE, does RAM change? Only EXECUTE commits the result!',
      },
      insightCallout:
        'Hardware engineers describe CPU behavior in crisp **Register-Transfer Level (RTL)** notation (`IR ← Mem[PC]`), where `←` means "loads on the active clock edge"!',
    },
    whyItWorks: {
      title: 'Register-Transfer Level (RTL) Equations of the Instruction Cycle',
      prompt:
        'Writing out the three {{term:fetch-decode-execute|Fetch–Decode–Execute}} phases in RTL strips away all mystery—every line is simply a MUX route plus a register `Load` pulse:',
      formulaReveal: {
        equation: '1. FETCH: IR ← Mem[PC], PC ← PC+1   |   2. DECODE: A ← Reg[rs1], B ← Reg[rs2]   |   3. EXECUTE: Reg[rd] ← ALU(A, B)',
        caption:
          'Notice that Step 1 (FETCH) is 100% IDENTICAL for every instruction in the entire ISA—because the CPU does not know what the instruction IS until Step 2!',
      },
      workedExample: {
        title: 'Full RTL State Trace of Two Consecutive Instructions at PC = 0',
        problem:
          'Starting with `PC = 0, R1 = 0, R2 = 5`, trace `PC`, `IR`, `R1`, and `R2` across Instruction 0 (`LOADI R1, #3`) and Instruction 1 (`ADD R2, R2, R1`).',
        steps: [
          {
            expression: 'Instr 0 FETCH: IR ← Mem[0] ("LOADI R1, #3"),  PC ← 0 + 1 = 1',
            explanation: 'Instruction 0 is latched into IR and PC immediately advances to 1.',
          },
          {
            expression: 'Instr 0 DECODE & EXECUTE: Op = LOADI, Rd = R1, Imm = 3  ⇒  R1 ← 3',
            explanation: 'R1 updates from 0 to 3 while R2 remains 5.',
          },
          {
            expression: 'Instr 1 FETCH → DECODE → EXECUTE: IR ← Mem[1] ("ADD R2, R2, R1"), PC ← 2  ⇒  R2 ← 5 + 3 = 8',
            explanation: 'Instruction 1 reads the freshly updated R1 (3), adds it to R2 (5), and commits R2 = 8!',
          },
        ],
        takeaway:
          'Because FETCH always runs identically before DECODE, even an invalid/unknown opcode gets fetched into `IR` first—and then traps cleanly during DECODE (`Illegal Instruction Exception`)!',
      },
      goDeeper: {
        title: 'Single-Cycle CPI = 1 vs. Multi-Cycle Microcoded FSMs',
        formula: 'Single-Cycle: CPI = 1, T_clk = slowest instruction (LOAD)   |   Multi-Cycle: CPI = 3..5, shorter T_clk',
        body: 'In a **single-cycle CPU**, Fetch, Decode, ALU, Data Memory, and Writeback ripple combinational-style within ONE long clock period (`CPI = 1`), committing `PC` and `Rd` together on the rising clock edge—simple, but `ADD` has to wait for the slow clock period dictated by `LOAD`! In a **multi-cycle CPU**, a {{term:finite-state-controller|hardware FSM}} steps through 3 to 5 fast clock ticks (`Fetch → Decode → Execute → Mem → Writeback`), letting fast `ADD` instructions finish in fewer ticks than `LOAD`—setting the stage for **Pipelining** in Subtopic 7, which achieves BOTH a fast clock AND `CPI ≈ 1`!',
        dimensionalOrEngineeringNote:
          'Verilog & SystemVerilog—the languages engineers write at Apple, NVIDIA, and AMD—are literally executable RTL (`always_ff @(posedge clk) PC <= PC_next;`)!',
      },
    },
    yourTurn: {
      title: 'Track Program Counter Value After Sequential Execution',
      prompt:
        'On a 32-bit RISC-V processor with **byte-addressed** memory where every instruction is `4` bytes wide (`PC ← PC + 4` on sequential instructions), `PC` starts at byte address `100` and executes `7` consecutive arithmetic (`ADD` / `XOR`) instructions with zero branches. What byte address does `PC` hold immediately after the 7th instruction?',
      mathInput: {
        prompt: 'Enter the byte address in PC after 7 sequential 4-byte instructions:',
        correctAnswer: 128,
        tolerance: 0,
        hint: 'Each 4-byte instruction advances PC by +4 bytes: 100 + (7 × 4).',
        explanation:
          '128! Seven sequential 4-byte fetches advance `PC` by `7 × 4 = 28` bytes from `100` to `128`.',
      },
    },
    applyIt: {
      title: 'Why FETCH Cannot Depend on the Current Instruction’s Opcode',
      prompt:
        'A student designing their first CPU tries to wire `PC_increment` during the `FETCH` phase to depend on whether the instruction being fetched is `ADD` or `JUMP`.',
      quiz: {
        prompt: 'Why is it physically impossible for the start of `FETCH` to know whether the instruction at `Mem[PC]` is `ADD` or `JUMP`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because the Program Counter is stored off-chip on the hard drive.',
            isCorrect: false,
            feedback:
              '`PC` is an ultra-fast flip-flop register right inside the CPU core!',
          },
          {
            id: 'b',
            label: 'Because the instruction bits are still sitting inside Memory until `IR ← Mem[PC]` completes—you cannot decode an opcode before fetching it!',
            isCorrect: true,
            feedback:
              'Fundamental causality! During `FETCH`, hardware speculatively computes `PC + 1` (or `PC + 4`); if `DECODE/EXECUTE` later discovers a taken `JUMP/BRANCH`, `PCSrc` overwrites `PC` with the branch target.',
          },
          {
            id: 'c',
            label: 'Because JUMP instructions have no binary opcode.',
            isCorrect: false,
            feedback:
              'Every instruction—including `JUMP`—has a binary opcode; it just hasn’t arrived from memory yet at the start of `FETCH`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Control Hazards & Branch Prediction',
        bridgeTitle: 'Fetching Before Decoding Creates Branch Hazards in Pipelines',
        explanation: 'In CE7.4, you will see how modern CPUs predict branches during FETCH before DECODE even sees the opcode!',
        targetLessonId: 'ce-m7-4',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-3',
    courseCode: 'CE6.3',
    unitId: 'ce-m6',
    title: 'Control Unit Truth Table: Turning Opcodes Into Control Signals',
    centralQuestion:
      'Who pulls the strings on `RegWrite`, `MemWrite`, `ALUSrc`, and `PCSrc`—is there secret software inside the Control Unit, or is it just another truth table?',
    observableOutcome:
      'The Control Unit is pure combinational (or FSM) gate logic whose inputs are the instruction’s `Opcode` bits (plus ALU `Zero` flag) and whose outputs are the datapath’s control wires (`RegWrite`, `ALUSrc`, `ALUOp`, `MemWrite`, `MemToReg`, `PCSrc`).',
    interactionSummary:
      'Step through the Memory → ALU → Memory program on the CPU Stepper bench and watch the Control Unit assert different combinations of write-enables and MUX selects for each opcode.',
    prerequisiteIds: ['ce-m6-2', 'ce-m2-7'],
    prerequisites: ['Fetch–Decode–Execute RTL (CE6.2)', 'Truth-table & K-map synthesis (CE2.7)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Hardwired Control Unit Synthesis',
    buildDiscover: {
      title: 'Watch Opcodes Drive Control Wires Across Different Instructions',
      prompt:
        'Step through the **Memory → ALU → Memory** program on the CPU Stepper bench below (`LOADM` → `ADD` → `STOREM`). Watch the control signals change per instruction: `LOAD` turns `RegWrite = 1, MemWrite = 0`; `ADD` turns `RegWrite = 1, MemWrite = 0, MemToReg = 0`; and `STORE` turns `RegWrite = 0, MemWrite = 1`!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'load-add-store',
        goalDescription: 'Compare which state element gets written on LOAD (Register), ADD (Register), and STORE (RAM).',
        promptHint: 'Check: what catastrophe would happen if a buggy Control Unit left `MemWrite = 1` during an `ADD` instruction?',
      },
      insightCallout:
        'There is **zero magic** inside a CPU Control Unit: write a table with **Opcodes** as rows and **Control Wires** (`RegWrite, ALUSrc, MemWrite...`) as columns, then build each column out of AND/OR gates using Subtopic 2’s Sum-of-Products recipe!',
    },
    whyItWorks: {
      title: 'The Master Single-Cycle Control Truth Table',
      prompt:
        'Every instruction class (`R-Type ALU`, `LOAD`, `STORE`, `BEQ / JZ`) corresponds to one row of a {{term:truth-table|truth table}} mapping `Opcode` → control bits (`X` = **Don’t Care**, which shrinks K-map logic even further!):',
      formulaReveal: {
        equation: 'R-Type: RegW=1, MemW=0   |   LOAD: RegW=1, MemToReg=1, MemW=0   |   STORE: RegW=0, MemW=1, MemToReg=X',
        caption:
          'Why is `MemToReg = X` (Don’t Care) on STORE and BEQ? Because `RegWrite = 0` locks the Register File shut anyway—so it doesn’t matter what sits on WriteData!',
      },
      workedExample: {
        title: 'Synthesizing the Exact Logic Equation for RegWrite Across Four Instruction Classes',
        problem:
          'Suppose a simplified CPU has 4 instruction types decoded onto one-hot wires `IsRType`, `IsLoad`, `IsStore`, and `IsBranch`. Derive the Boolean equations for `RegWrite`, `MemWrite`, and `ALUSrc`.',
        steps: [
          {
            expression: 'RegWrite = IsRType + IsLoad',
            explanation: 'Only R-Type ALU ops and LOAD write a result into a destination register; STORE and BRANCH must keep RegWrite = 0!',
          },
          {
            expression: 'MemWrite = IsStore',
            explanation: 'ONLY a STORE instruction is ever allowed to overwrite Data Memory!',
          },
          {
            expression: 'ALUSrc = IsLoad + IsStore   (selects Offset immediate instead of Rs2)',
            explanation: 'Both LOAD and STORE use the ALU to add `Base + Offset`, whereas R-Type and BEQ compare/combine `Rs1` and `Rs2`!',
          },
        ],
        takeaway:
          'Two OR gates and an opcode decoder just built the control unit of a working RISC processor!',
      },
      goDeeper: {
        title: 'Hardwired RISC Decoders vs. Microcode ROMs in x86 Processors',
        formula: 'Two-Level Decoding: Main Decoder(Opcode) → ALUOp(2 bits) → ALU Decoder(ALUOp, funct) → ALUControl(4 bits)',
        body: 'RISC processors use **two-level hardwired gate decoding**: the Main Decoder inspects the primary `Opcode` to set datapath MUXes and a 2-bit `ALUOp` (`00` = Add for Load/Store, `01` = Subtract for Branch, `10` = check `funct` field for R-type `ADD/SUB/AND/OR/XOR`). By contrast, complex CISC x86 instructions (like string-copy `REP MOVSB` or `CPUID`) look up a sequence of tiny RISC-like micro-operations (`μops`) stored inside an on-chip **Microcode Read-Only Memory (ROM)**—which is why Intel and AMD can ship "microcode updates" in BIOS patches!',
        dimensionalOrEngineeringNote:
          'Hardware safety rule: During reset (`RST = 1`) and pipeline bubbles (`NOP`), forcing `RegWrite = 0` and `MemWrite = 0` guarantees no architectural state can be corrupted!',
      },
    },
    yourTurn: {
      title: 'Count Instructions That Assert RegWrite = 1',
      prompt:
        'A program executes the following `6`-instruction snippet:\n`1. LOAD R1, [0]`\n`2. LOAD R2, [1]`\n`3. ADD R3, R1, R2`\n`4. STORE R3, [2]`\n`5. SUB R1, R3, R1`\n`6. JZ Done` (conditional branch)\nOn how many of those 6 instructions does the Control Unit assert `RegWrite = 1`?',
      mathInput: {
        prompt: 'Enter the number of instructions with RegWrite = 1:',
        correctAnswer: 4,
        tolerance: 0,
        unit: 'instructions',
        hint: 'LOAD, ADD, and SUB write to a destination register; STORE writes to RAM and JZ only updates PC.',
        explanation:
          '4 instructions (`LOAD`, `LOAD`, `ADD`, and `SUB`) assert `RegWrite = 1`, while `STORE` and `JZ` keep `RegWrite = 0`!',
      },
    },
    applyIt: {
      title: 'Diagnose a Stuck-At-1 Control Wire Fault',
      prompt:
        'Suppose a manufacturing defect shorts the `MemToReg` MUX select wire permanently to `1` (`stuck-at-1`, always routing `DataMem_Out` to the Register File write port instead of `ALU_Out`).',
      quiz: {
        prompt: 'Which instructions break and which instructions still work on this defective chip?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'LOAD breaks, while ADD and SUB still work normally.',
            isCorrect: false,
            feedback:
              '`LOAD` already wants `MemToReg = 1`—it is `ADD` and `SUB` (which needed `MemToReg = 0` to write `ALU_Out`) that get hijacked!',
          },
          {
            id: 'b',
            label: 'LOAD, STORE, and BEQ still work, while R-type ALU instructions (ADD, SUB, XOR) break by writing garbage from Data Memory into Rd instead of ALU_Out!',
            isCorrect: true,
            feedback:
              'Master-level fault analysis! `LOAD` naturally uses `MemToReg = 1`, and `STORE`/`BEQ` have `RegWrite = 0` (`MemToReg = X` don’t-care), whereas `ADD/SUB` lose their path from `ALU_Out` to `Rd`!',
          },
          {
            id: 'c',
            label: 'Every instruction overwrites Data Memory.',
            isCorrect: false,
            feedback:
              'Overwriting Data Memory would be `MemWrite` stuck at 1, not `MemToReg` stuck at 1.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Karnaugh Map Don’t-Cares',
        bridgeTitle: 'Control Tables Showcase Don’t-Care Minimization',
        explanation: 'Marking `MemToReg = X` on STORE and BRANCH rows lets K-maps merge bigger rectangles in the Control Unit!',
        targetLessonId: 'ce-m2-7',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-4',
    courseCode: 'CE6.4',
    unitId: 'ce-m6',
    title: 'Executing Memory Loads & Stores Across the Data Bus',
    centralQuestion:
      'Why is `LOAD` the longest critical path in a single-cycle CPU—touching every single block on the chip in one clock tick?',
    observableOutcome:
      'A `LOAD` instruction traverses all five datapath stages in series (`PC → InstrMem → RegFile → ALU → DataMem → RegFile`), whereas `STORE` stops at Data Memory (`Mem[ALU] ← Reg[rs2]`) with `RegWrite = 0`.',
    interactionSummary:
      'Step through `LOAD` and `STORE` on the CPU Stepper bench to trace data flowing from RAM into registers, through the ALU, and back out to RAM.',
    prerequisiteIds: ['ce-m6-3', 'ce-m5-6'],
    prerequisites: ['Control unit signals (CE6.3)', 'Base+Offset addressing (CE5.6)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Memory Datapath & Critical Path Analysis',
    buildDiscover: {
      title: 'Trace Full Round-Trip RAM → ALU → RAM Traffic',
      prompt:
        'Step carefully through the **Memory → ALU → Memory** program on the CPU Stepper bench below. Compare the active datapath blocks on `LOAD` (uses Instruction Fetch + Register Read + Address Calc + Data RAM Read + Register Writeback!) against `STORE` (writes `Rs2` into Data RAM and skips Register Writeback)!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'load-add-store',
        goalDescription: 'Verify final RAM contents after loading operands, adding them, and storing the result.',
        promptHint: 'Notice why `STORE` needs TWO register reads: `Rs1` for the base address AND `Rs2` for the value being stored!',
      },
      insightCallout:
        '`LOAD` is the **slowest marathon runner** in a single-cycle CPU: because `LOAD` touches *Instruction Memory, Register File, ALU, Data Memory, AND Register Writeback* back-to-back, `LOAD` alone sets the minimum clock period `T_clk` for EVERY instruction!',
    },
    whyItWorks: {
      title: 'Why Single-Cycle Clock Period Is Hostage to LOAD',
      prompt:
        'Apply our Static Timing equation from `CE4.4` to the entire single-cycle CPU! Even if `ADD` only needs `InstrMem + RegRead + ALU + RegSetup`, a single-cycle clock cannot change length every cycle—so `T_clk` must fit `LOAD`:',
      formulaReveal: {
        equation: 'T_LOAD = t_PC + t_IMem + t_RegRead + t_ALU + t_DMem + t_MUX + t_RegSetup',
        caption:
          'Compared to T_ADD (which skips t_DMem), single-cycle T_clk is ~30–40% slower on EVERY instruction just to accommodate LOAD!',
      },
      workedExample: {
        title: 'Calculating Single-Cycle CPU F_max From Block Delays',
        problem:
          'Given block delays: `t_IMem = 200 ps`, `t_RegRead = 100 ps`, `t_ALU = 200 ps`, `t_DMem = 250 ps`, and `t_MUX + t_RegSetup = 50 ps` (with negligible `t_PC`), compare the delay of `ADD`, `STORE`, and `LOAD`, and find single-cycle `f_max`.',
        steps: [
          {
            expression: 'ADD path: 200 (IMem) + 100 (Reg) + 200 (ALU) + 50 (WB) = 550 ps',
            explanation: 'R-type instructions bypass Data Memory completely.',
          },
          {
            expression: 'STORE path: 200 (IMem) + 100 (Reg) + 200 (ALU) + 250 (DMem setup) = 750 ps',
            explanation: 'STORE writes Data Memory at the clock edge without needing Register Writeback.',
          },
          {
            expression: 'LOAD path (Critical!): 200 + 100 + 200 + 250 + 50 = 800 ps  ⇒  f_max = 1 / 0.80 ns = 1.25 GHz',
            explanation: 'LOAD sets T_min = 800 ps (1.25 GHz), leaving ADD idling for 250 ps every cycle!',
          },
        ],
        takeaway:
          'Remember that `800 ps` number: in Subtopic 7 (`CE7.2`), slicing those 5 blocks into a **5-stage pipeline** drops `T_clk` to `250 ps` (`4.0 GHz`—more than **3× faster**)!',
      },
      goDeeper: {
        title: 'Sub-Word Byte/Halfword Loads (`LB / LBU / LH`) & Unaligned Access Hardware',
        formula: 'LBU (Load Byte Unsigned): Zero-extend 8→32 bits   |   LB (Load Byte Signed): Sign-extend bit 7→bits 31..8',
        body: 'Text strings (`UTF-8` bytes) and audio samples (`16-bit` PCM) are smaller than a 32/64-bit register! When executing `LB` (Load Byte) or `LBU` (Load Byte Unsigned), an alignment shifter extracts the addressed byte out of the 32-bit RAM word and either **sign-extends** bit 7 (`LB`, preserving negative `int8_t` values) or **zero-extends** (`LBU`, preserving `0..255` unsigned bytes). Similarly, byte-write-enable strobes (`ByteEn[3:0]`) let `SB` (Store Byte) update 1 byte without clobbering its 3 neighbors.',
        dimensionalOrEngineeringNote:
          'Alignment tip: Accessing a 4-byte `int` at an address divisible by 4 (`addr & 3 == 0`) reads a single cache word, whereas crossing a 64-byte cache-line boundary splits into TWO memory accesses!',
      },
    },
    yourTurn: {
      title: 'Compute Single-Cycle Minimum Clock Period T_min',
      prompt:
        'A single-cycle RISC datapath has block delays: Instruction Memory `180 ps`, Register Read `80 ps`, {{term:alu|ALU}} `190 ps`, Data Memory `210 ps`, and Writeback MUX + Register Setup `40 ps`. What is the minimum safe clock period `T_min` (in **picoseconds**) set by the critical `LOAD` instruction?',
      mathInput: {
        prompt: 'Enter single-cycle T_min in picoseconds (ps):',
        correctAnswer: 700,
        tolerance: 0,
        unit: 'ps',
        hint: 'Sum all five sequential delays along the LOAD critical path: 180 + 80 + 190 + 210 + 40.',
        explanation:
          '700 ps (`0.70 ns`, or `f_max ≈ 1.43 GHz`)! Every block along the `LOAD` chain adds directly to `T_min`.',
      },
    },
    applyIt: {
      title: 'Trace Register Reads During a STORE Instruction',
      prompt:
        'Consider the RISC-V / MIPS store instruction `SW R5, 12(R2)` (`Mem[R2 + 12] ← R5`).',
      quiz: {
        prompt: 'Which Register File ports are active during `SW R5, 12(R2)`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '1 Read port (R2) and 1 Write port (R5).',
            isCorrect: false,
            feedback:
              '`SW` copies `R5` OUT to Data Memory—it does NOT overwrite `R5` (`RegWrite = 0`)! Both `R2` and `R5` must be READ.',
          },
          {
            id: 'b',
            label: '2 Read ports (`Rs1 = R2` feeds ALU input A for base address; `Rs2 = R5` feeds Data Memory’s WriteData input) and 0 Write ports (`RegWrite = 0`).',
            isCorrect: true,
            feedback:
              'Spot-on datapath trace! `STORE` is the exact reason I-type/S-type datapaths wire Read Port B (`Rs2`) around the ALU straight to Data Memory’s `WriteData` bus!',
          },
          {
            id: 'c',
            label: '0 Read ports and 0 Write ports, because STORE only uses RAM.',
            isCorrect: false,
            feedback:
              'Without reading `R2` and `R5` from the Register File, Data Memory would have neither the target address nor the value to store!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Critical Path Timing Sign-Off',
        bridgeTitle: 'Apply Static Timing Analysis Directly to CPU Blocks',
        explanation: 'Notice how CE6.4 applies our exact register-to-register `T_min` formula from CE4.4 to a real processor!',
        targetLessonId: 'ce-m4-4',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-5',
    courseCode: 'CE6.5',
    unitId: 'ce-m6',
    title: 'Status Flags & Conditional Branching (JZ / JNZ / BEQ)',
    centralQuestion:
      'Without an `if` statement, a computer is just a player piano reading tape top-to-bottom—how does a single AND gate turn ALU math into hardware decision-making?',
    observableOutcome:
      'Combining the Control Unit’s `Branch` signal with the ALU’s `Zero` flag (`PCSrc = Branch · Zero` for `BEQ/JZ`, or `Branch · Zero′` for `BNE/JNZ`) steers the `PC` MUX between `PC + 1` (fall-through) and `BranchTarget` (jump).',
    interactionSummary:
      'Step through the Zero Flag & Conditional Branch program on the CPU Stepper bench to watch the ALU’s Zero flag decide whether `PC` increments normally or jumps to a new target address.',
    prerequisiteIds: ['ce-m6-3', 'ce-m3-7'],
    prerequisites: ['Control unit signals (CE6.3)', 'ALU Zero flag (CE3.7)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Conditional Branching & Control Flow',
    buildDiscover: {
      title: 'Watch ONE Gate Turn Arithmetic Into an If-Statement',
      prompt:
        'Step through the **Zero Flag & Conditional Branch** program on the CPU Stepper bench below! Watch how subtracting two equal values raises the {{term:alu|ALU}} `Zero (Z)` flag (`Z = 1`), and how the `JZ` (Jump if Zero) instruction checks `Z` to overwrite `PC` instead of stepping to `PC + 1`!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'branch-zero',
        goalDescription: 'Trace how Z = 1 triggers the jump target into PC while Z = 0 falls straight through to PC + 1.',
        promptHint: 'Look at PC right when JZ executes: that single MUX jump is how every `if / else` in Python, C, and Java runs in silicon!',
      },
      insightCallout:
        'Look how tiny the "decision brain" of a computer really is: `PCSrc = Branch AND Zero`—literally **one 2-input AND gate** steering the `PC` {{term:multiplexer|MUX}}!',
    },
    whyItWorks: {
      title: 'Two Flavors of ISA Branching: Flag-Register vs. Compare-and-Branch',
      prompt:
        'Real-world ISAs implement conditional jumps in two sleek ways—both powered by our subtractor from `CE3.4` and {{term:alu|ALU}} flags from `CE3.7`:',
      formulaReveal: {
        equation: 'PCSrc_BEQ = Branch_EQ · Zero     |     PC_next = PCSrc ? BranchTarget : (PC + step)',
        caption:
          'x86 & ARM64 latch architectural NZCV flags (`CMP R1, R2` then `B.EQ label`); RISC-V compares & branches in ONE instruction (`BEQ R1, R2, label`) without a shared flags register!',
      },
      workedExample: {
        title: 'Compiling if (R1 == R2) { R3 = 10; } Into Machine Branch Logic',
        problem:
          'Notice a classic compiler twist: in high-level code we write `if (R1 == R2)` to enter the `if` body, yet in assembly we want to **skip PAST** the `if` body when the condition is **FALSE** (`R1 != R2`)! Trace both cases.',
        steps: [
          {
            expression: 'Addr 0: BNE R1, R2, Addr 2     (ALU computes R1 − R2; jumps to Addr 2 if Zero == 0!)',
            explanation: 'Testing the OPPOSITE condition (`BNE`) skips over the body cleanly when R1 ≠ R2.',
          },
          {
            expression: 'Addr 1: LOADI R3, #10          (If-body: reached ONLY when R1 == R2 made Zero == 1)',
            explanation: 'When R1 == R2, Zero = 1, so `BNE` is NOT taken (`PCSrc = 0`) and `PC` falls through to Addr 1!',
          },
          {
            expression: 'Addr 2: ...                    (Continuation after if-statement)',
            explanation: 'Both paths reunite cleanly at Addr 2!',
          },
        ],
        takeaway:
          'Compilers routinely invert `if (cond)` into `Branch_If_NOT_cond SkipLabel` so the `true` block sits right in the fast fall-through path!',
      },
      goDeeper: {
        title: 'Why RISC-V Dropped Architectural Flag Registers for Out-of-Order Speed',
        formula: 'Flag Register (x86/ARM): every ADD/SUB overwrites NZCV   vs.   RISC-V BEQ/BLT: stateless 1-step compare',
        body: 'In x86, almost every `ADD` and `SUB` overwrites a single central `EFLAGS` register—meaning if a superscalar CPU wants to run 6 `ADD` instructions out of order at the same time, they all fight over that one flags register (requiring complex "flag-renaming" hardware)! RISC-V eliminated the condition-code register completely: `BEQ rs1, rs2, offset` and `BLT rs1, rs2, offset` compare two general registers inside the ALU and steer `PC` in one self-contained, side-effect-free instruction.',
        dimensionalOrEngineeringNote:
          'Branch frequency in real software: On average, **1 out of every 5 to 6 instructions** executed in general-purpose C/Python/web workloads is a branch or jump!',
      },
    },
    yourTurn: {
      title: 'Evaluate PC_next Across a Conditional BEQ Instruction',
      prompt:
        'On a byte-addressed 32-bit RISC-V CPU (`PC` currently equals `200`, sequential fall-through is `PC + 4 = 204`), instruction `BEQ R1, R2, +32` (`Target = PC + 32 = 232`) executes while `R1 = 17` and `R2 = 17`. What byte address is loaded into `PC` at the end of this cycle?',
      mathInput: {
        prompt: 'Enter PC_next when BEQ is taken (R1 == R2 = 17):',
        correctAnswer: 232,
        tolerance: 0,
        hint: 'Since R1 − R2 = 17 − 17 = 0, Zero = 1 and Branch = 1, so PCSrc = 1 selects Target = 200 + 32.',
        explanation:
          '232! `17 − 17 = 0` sets `Zero = 1`, so `PCSrc = Branch · Zero = 1` loads `PC + 32 = 232` into `PC`.',
      },
    },
    applyIt: {
      title: 'Trace Compiler Inversion of an If-Else Block',
      prompt:
        'A compiler translates `if (R1 == 0) { R2 = 1; } else { R2 = 2; }` into assembly starting with a branch instruction right after testing `R1`.',
      quiz: {
        prompt: 'Why must the end of the `then` block (`R2 = 1`) include an **unconditional jump (`JMP EndIf`)** before the `else` block (`R2 = 2`)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because the CPU automatically halts after setting R2 = 1 without a JMP.',
            isCorrect: false,
            feedback:
              'CPUs never halt on their own—without a jump, `PC` always increments straight into the next address!',
          },
          {
            id: 'b',
            label: 'Because without `JMP EndIf`, `PC` would increment straight from `R2 = 1` into the `else` block (`R2 = 2`), overwriting `R2` with `2` even when `R1 == 0`!',
            isCorrect: true,
            feedback:
              'Classic assembly fall-through bug! Hardware knows nothing about curly braces `{}`—`PC` marches forward unless an explicit `JMP EndIf` hops over the `else` instructions.',
          },
          {
            id: 'c',
            label: 'To clear the ALU Zero flag back to 0.',
            isCorrect: false,
            feedback:
              'Unconditional `JMP` does not touch flags; its sole job is hopping `PC` past the `else` block to `EndIf`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Conditionals & Edge-Case Guards',
        bridgeTitle: 'Every Python If/Elif/Else Compiles Into Conditional Jumps',
        explanation: 'The conditional branches you wrote in CS1.6 compile directly into `BNE / BEQ + JMP` instruction pairs.',
        targetLessonId: 'cs-m1-6',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-6',
    courseCode: 'CE6.6',
    unitId: 'ce-m6',
    title: 'Backward Branches: Running Loops in Machine Code',
    centralQuestion:
      'A 5-instruction program can perform a billion additions—how does jumping BACKWARD to an earlier `PC` address create `while` and `for` loops in silicon?',
    observableOutcome:
      'A negative PC-relative branch offset (or target address `< PC`) rewinds the Program Counter to repeat body instructions while decrementing/incrementing a register counter until a termination flag exits the loop.',
    interactionSummary:
      'Step through the Machine-Code Loop program on the CPU Stepper bench to watch `PC` cycle through the loop body until the counter hits zero and exits.',
    prerequisiteIds: ['ce-m6-5'],
    prerequisites: ['Conditional branching & Zero flag (CE6.5)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE6 · Machine-Code Loops & Iteration Counts',
    buildDiscover: {
      title: 'Step a Real Machine-Code Countdown Loop to Completion',
      prompt:
        'Step through the **Machine-Code Loop** program on the CPU Stepper bench below! Watch how just a handful of static bytes in RAM execute **over and over**: each iteration decrements the counter register (`SUBI R1, 1`) and executes a **backward branch (`JNZ 2`)** until `R1` reaches `0` (`Z = 1`) and `PC` finally escapes downward!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'countdown-loop',
        goalDescription: 'Watch PC jump backward when Z = 0, then fall out of the loop the exact cycle R1 hits 0 (Z = 1).',
        promptHint: 'Distinguish **static instruction count** (lines of code in RAM) from **dynamic instruction count** (total instructions executed across all iterations)!',
      },
      insightCallout:
        '**Forward branch** (`Target > PC`) = `if / break` (skipping ahead); **Backward branch** (`Target < PC`) = `while / for` loop (repeating work)!',
    },
    whyItWorks: {
      title: 'Static Code Size vs. Dynamic Instruction Count',
      prompt:
        'In computer architecture performance equations (`CE7.1`), `Instruction Count (IC)` means **dynamic instructions actually retired by the CPU**, NOT how many lines sit in the file! A 3-instruction loop running `N` times executes `3N` dynamic instructions from just 12 bytes of RAM:',
      formulaReveal: {
        equation: 'Dynamic IC = IC_setup + N_iterations × IC_loop_body + IC_epilogue',
        caption:
          'On `N` iterations of a `do-while` (`JNZ LoopTop` at bottom), the backward branch is TAKEN `N − 1` times and NOT-TAKEN `1` time on exit!',
      },
      workedExample: {
        title: 'Counting Exact Dynamic Instructions & Branch Outcomes of a Sum Loop',
        problem:
          'Analyze:\n`0: LOADI R0, #0` (sum = 0)\n`1: LOADI R1, #5` (i = 5)\n`2: Loop: ADD R0, R0, R1`\n`3: SUBI R1, R1, #1`\n`4: JNZ Loop` (jumps to Addr 2 while R1 ≠ 0)\n`5: STORE R0, [0]`\nFind final `R0`, total dynamic instructions executed, and how many times `JNZ` is taken.',
        steps: [
          {
            expression: 'Final R0 = 5 + 4 + 3 + 2 + 1 = 15',
            explanation: 'The loop body runs for R1 = 5, 4, 3, 2, 1 (5 iterations total).',
          },
          {
            expression: 'Dynamic IC = 2 (setup) + 5 × 3 (loop body Add, Sub, JNZ) + 1 (Store) = 18 instructions',
            explanation: 'Just 6 static instructions in RAM execute 18 dynamic instructions!',
          },
          {
            expression: 'JNZ outcomes: Taken 4 times (when R1 = 4, 3, 2, 1), Not-Taken 1 time (when R1 = 0)',
            explanation: 'Notice a loop-closing backward branch is taken `(N − 1) / N` of the time—80% here, and 99.9% for N = 1,000!',
          },
        ],
        takeaway:
          'Because backward branches are almost ALWAYS taken (`99%+` on big loops), early pipelined CPUs predicted every backward branch as **TAKEN** automatically!',
      },
      goDeeper: {
        title: 'Loop Unrolling & Zero-Overhead Hardware Loop Buffers',
        formula: 'Unroll 4×: replaces 4 × (Work + Sub + Branch) = 12 instrs  with  4 × Work + Sub4 + Branch = 6 instrs!',
        body: 'Look at our 3-instruction loop body (`ADD, SUBI, JNZ`): only 1 instruction (`ADD`, 33%!) did the actual sum, while `SUBI` and `JNZ` (67%!) were pure **loop-bookkeeping overhead**! Optimizing compilers (`gcc -O3` / `clang`) perform **Loop Unrolling**—replicating `ADD` 4 or 8 times per iteration and advancing the index by 4—cutting branch overhead by 75% and exposing parallel work for SIMD vector lanes!',
        dimensionalOrEngineeringNote:
          'Modern Intel/AMD/Apple front-ends include a dedicated **Loop Stream Detector (LSD)** that locks tiny hot loops inside a micro-op queue, powering down Instruction Cache fetches completely while the loop spins!',
      },
    },
    yourTurn: {
      title: 'Calculate Total Dynamic Instructions Executed',
      prompt:
        'A program runs `2` setup instructions before entering a `3`-instruction loop body (`LOAD`, `ADD`, `JNZ Loop`) that iterates `10` times, followed by `1` final `STORE` instruction after exiting the loop. How many **dynamic instructions** does the CPU execute in total?',
      mathInput: {
        prompt: 'Enter total dynamic instructions executed:',
        correctAnswer: 33,
        tolerance: 0,
        unit: 'instructions',
        hint: 'Compute 2 (setup) + 10 × 3 (loop iterations) + 1 (final store).',
        explanation:
          '33 dynamic instructions (`2 + 30 + 1 = 33`) executed from just `6` static instructions in memory!',
      },
    },
    applyIt: {
      title: 'Predict Backward-Branch Taken Rate on a 1,000-Element Array Loop',
      prompt:
        'A `for (int i = 0; i < 1000; i++)` array loop compiles with a single conditional backward branch `BNE i, 1000, LoopTop` at the bottom of the loop body (after an initial guard).',
      quiz: {
        prompt: 'Across all 1,000 iterations of the loop body, how many times is that bottom `BNE` branch **TAKEN** vs. **NOT TAKEN**?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '500 times TAKEN and 500 times NOT TAKEN.',
            isCorrect: false,
            feedback:
              'The very first time `BNE` is NOT TAKEN, execution exits the loop completely!',
          },
          {
            id: 'b',
            label: '1,000 times TAKEN and 0 times NOT TAKEN.',
            isCorrect: false,
            feedback:
              'If it were NEVER not-taken (`0` times), the loop would never exit (an infinite loop)! On the 1,000th check (`i == 1000`), it falls through.',
          },
          {
            id: 'c',
            label: '999 times TAKEN (jumping back for iterations 2..1000) and 1 time NOT TAKEN (exiting when i reaches 1000) — a 99.9% taken rate!',
            isCorrect: true,
            feedback:
              'Crystal clear! That 99.9% regularity is why hardware branch predictors guess loop branches with uncanny >99% accuracy.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Loops, Invariants & Off-By-One Errors',
        bridgeTitle: 'Trace Software While-Loops Down to JNZ',
        explanation: 'Every off-by-one bug (`< N` vs. `<= N`) in CS1.7 comes down to whether `BNE/BLE` jumps back one extra cycle!',
        targetLessonId: 'cs-m1-7',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m6-7',
    courseCode: 'CE6.7',
    unitId: 'ce-m6',
    title: 'Compiling High-Level Code Into Assembly & Machine Hex',
    centralQuestion:
      'When you press Run on Python or C code, what chain of translations bridges human variable names and loops down to voltages flipping inside our CPU?',
    observableOutcome:
      'Compilers lower high-level variables, expressions, and structured control flow into register-allocated assembly mnemonics, assemblers encode mnemonics + resolved label offsets into binary object code, and linkers stitch libraries into an executable RAM image.',
    interactionSummary:
      'Trace the compiled machine-code loop on the CPU Stepper bench while mapping each high-level Python/C statement onto its exact sequence of assembly instructions and register allocations.',
    prerequisiteIds: ['ce-m6-6', 'ce-m5-5', 'ce-m5-7'],
    prerequisites: ['Machine-code loops (CE6.6)', 'ISA binary encoding (CE5.5)', 'Stack frames (CE5.7)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE6 · Compiler-to-Silicon Full-Stack Bridge',
    buildDiscover: {
      title: 'Bridge High-Level Code Straight to Executing Silicon',
      prompt:
        'Step through the **Machine-Code Loop** program on the CPU Stepper bench below while reading it through a **compiler’s eyes**: notice how high-level variable names (`total`, `n`) vanish completely—replaced by **register numbers** (`R0`, `R1`)—and how structured indentation (`while n != 0:`) vanishes—replaced by **instruction addresses and branch targets**!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'countdown-loop',
        goalDescription: 'Connect each assembly step back to its high-level variable update and loop condition.',
        promptHint: 'Notice that CPU hardware has NO idea whether the original source language was C, Rust, Swift, or JIT-compiled Python!',
      },
      insightCallout:
        'You just closed the **entire abstraction stack** from Subtopic 1 to Subtopic 6: **Ohm’s Law → MOSFETs → CMOS Gates → Adders/MUXes → Flip-Flops/RAM → ISA/CPU → High-Level Software**!',
    },
    whyItWorks: {
      title: 'The Four-Stage Translation Pipeline: Source → IR → Assembly → Machine Hex',
      prompt:
        'Modern toolchains (`Clang/LLVM`, `GCC`, `Rustc`, `PyPy JIT`) split translation into modular stages so `M` programming languages can target `N` processor {{term:von-neumann-isa|ISAs}} via one shared optimizer:',
      formulaReveal: {
        equation: 'Source (C/Rust) →[Compiler]→ Assembly (.s) →[Assembler]→ Object (.o) →[Linker]→ Executable Binary',
        caption:
          'Register Allocation (graph coloring!) keeps hot variables in R0..R31 and spills excess variables onto `[SP + offset]` stack slots!',
      },
      workedExample: {
        title: 'Two-Pass Assembler Label Resolution & Machine Encoding',
        problem:
          'Show why an **Assembler** needs TWO passes (or backpatching) to translate:\n`0x00: BEQ R1, R0, Done`  (forward jump to `Done`!)\n`0x04: ADD R2, R2, R1`\n`0x08: SUBI R1, R1, #1`\n`0x0C: J 0x00`\n`0x10: Done: STORE R2, 0(R3)`',
        steps: [
          {
            expression: 'Pass 1 (Build Symbol Table): scans addresses → records Done = 0x10',
            explanation: 'When reading line 0x00, `Done` hasn’t appeared yet! Pass 1 counts instruction sizes to map every label to its byte address.',
          },
          {
            expression: 'Pass 2 (Compute PC-Relative Offset): Offset = Target − PC = 0x10 − 0x00 = +16 bytes (+4 words)',
            explanation: 'With `Done = 0x10` in the symbol table, Pass 2 plugs `+16` directly into `BEQ`’s immediate bitfield!',
          },
        ],
        takeaway:
          'Labels (`Loop:`, `Done:`, `main:`) are human conveniences that vanish completely into numeric byte offsets inside the binary!',
      },
      goDeeper: {
        title: 'Register Allocation as Graph Coloring & Ahead-of-Time vs. Bytecode JIT',
        formula: 'Interference Graph: Edge (u, v) iff variables u and v are LIVE at the same time  ⇒  K-color with K CPU registers!',
        body: 'How does LLVM decide which of your 200 C/Rust variables get to live in the 32 ultra-fast CPU registers? Gregory Chaitin proved in 1981 that **Register Allocation** is literally **Graph Coloring**: build a graph with one node per variable and an edge between any two variables needed at the same point in the program; if the graph is 32-colorable, ZERO variables touch slow RAM! Languages like C/Rust compile Ahead-of-Time (AOT) straight to ISA hex, whereas Python/Java compile to portable bytecode first and use an interpreter or Just-In-Time (JIT) compiler to emit native ISA hex for hot loops at runtime.',
        dimensionalOrEngineeringNote:
          'Keeping an inner-loop accumulator in a CPU register (`~0.25 ns`) instead of spilling/reloading to L1/RAM saves `4× to 200×` per operation!',
      },
    },
    yourTurn: {
      title: 'Compute Forward PC-Relative Branch Offset in Bytes',
      prompt:
        'During Pass 2 on a 32-bit RISC-V assembler (`4` bytes per instruction), a branch instruction sits at byte address `0x0040` (`64` decimal) and jumps forward over `5` intervening instructions to label `Exit` at the 6th slot (`64 + 6 × 4 = 88` decimal). What signed byte offset (`Target − PC`) does the assembler encode into the branch instruction?',
      mathInput: {
        prompt: 'Enter the PC-relative byte offset (Target − PC):',
        correctAnswer: 24,
        tolerance: 0,
        unit: 'bytes',
        hint: 'Subtract current PC (64) from label address Exit (88): 88 − 64 = 6 × 4.',
        explanation:
          '+24 bytes! Jumping +24 bytes from `PC = 64` skips `PC+4` (`68`) plus the `5` body instructions (`68, 72, 76, 80, 84`), landing squarely on `Exit` at `88`!',
      },
    },
    applyIt: {
      title: 'What Happens When Live Variables Exceed Physical CPU Registers?',
      prompt:
        'A heavy physics kernel has `45` simultaneously active ("live") floating-point variables inside one loop, while the processor ISA provides `32` floating-point registers.',
      quiz: {
        prompt: 'How does the compiler generate valid machine code when 45 live variables will not fit in 32 registers?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Compilation fails with a "Too Many Variables" syntax error.',
            isCorrect: false,
            feedback:
              'Programs can declare thousands of local variables—compilers handle excess variables automatically!',
          },
          {
            id: 'b',
            label: 'Register spilling: the compiler keeps the hottest ~32 variables in registers and emits STORE/LOAD instructions to spill the remaining ~13 onto the `[SP + offset]` stack frame (which hits L1 cache).',
            isCorrect: true,
            feedback:
              'Textbook compiler-architecture synergy! Spilled variables live safely on the stack frame in L1 Data Cache and swap into registers only around the lines that use them.',
          },
          {
            id: 'c',
            label: 'The CPU dynamically grows 13 extra flip-flop registers in silicon at runtime.',
            isCorrect: false,
            feedback:
              'Silicon register ports are fixed at fabrication (and defined by the 5-bit ISA register field)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Graphs & Hash Symbol Tables',
        bridgeTitle: 'Assemblers Use Hash Tables & Compilers Use Graphs',
        explanation: 'Pass-1 assemblers store label addresses in O(1) hash dicts (CS4.5), and register allocators color interference graphs (CS6)!',
        targetLessonId: 'cs-m4-5',
      },
    ],
  }),
];
