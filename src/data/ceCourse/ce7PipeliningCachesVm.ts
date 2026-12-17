import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_7_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-m7-1',
    courseCode: 'CE7.1',
    unitId: 'ce-m7',
    title: 'The Iron Law of Processor Performance: Instructions × CPI × T_clk',
    centralQuestion:
      'Chip A runs at 4.0 GHz while Chip B runs at 3.0 GHz—why did Chip B finish compiling your project faster than Chip A?',
    observableOutcome:
      'True processor wall-clock time is the product of three coupled factors—Dynamic Instruction Count (`IC`), Cycles Per Instruction (`CPI`), and Clock Period (`T_clk = 1 / f`)—explaining why megahertz/gigahertz alone never measures real performance.',
    interactionSummary:
      'Adjust critical-path delays and target clock speed on the Timing Path bench to see how shortening `T_clk` interacts with cycle count in the Iron Law.',
    prerequisiteIds: ['ce-m6-4', 'ce-m6-6', 'ce-m4-4'],
    prerequisites: ['Single-cycle CPU timing (CE6.4)', 'Dynamic instruction count (CE6.6)', 'Clock frequency (CE4.4)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE7 · Iron Law of CPU Performance',
    buildDiscover: {
      title: 'Connect Clock Period T_clk to Total Program Execution Time',
      prompt:
        'Explore clock period `T_clk` and frequency `f` on the **Timing Path** analyzer below. Notice how shortening `T_clk` speeds up each individual tick—yet if doing so doubles **Cycles Per Instruction (`CPI`)** or **Instruction Count (`IC`)**, your program actually slows down! That three-way tug-of-war is computer architecture’s **Iron Law**.',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'timing-path',
        promptHint: 'Keep all three knobs in view: Algorithms/Compilers shrink IC; Pipelines/Caches shrink CPI; Circuit/Process shrinks T_clk!',
      },
      insightCallout:
        'In the early 2000s ("The Megahertz Myth"), a `2.0 GHz` processor routinely lost benchmarks to a `1.4 GHz` processor whose wider pipeline and lower miss penalty achieved a dramatically lower `CPI`!',
    },
    whyItWorks: {
      title: 'Dimensional Cancellation Proves the Iron Law',
      prompt:
        'Watch the units cancel cleanly across software, microarchitecture (`{{term:pipelining-hazards|pipeline}}` + `{{term:direct-mapped-cache|caches}}`), and VLSI circuits:',
      formulaReveal: {
        equation: 'CPU Time = Instructions × CPI × T_clk = (Instructions × CPI) / f_clk',
        caption:
          '[Instructions / Program] × [Cycles / Instruction] × [Seconds / Cycle] = [Seconds / Program]!',
      },
      workedExample: {
        title: 'Benchmarking 4.0 GHz Chip A Against 3.0 GHz Chip B on the Same Binary',
        problem:
          'A benchmark executes `IC = 1.2 × 10⁹` (`1.2` billion) instructions on the same ISA. Chip A runs at `f_A = 4.0 GHz` with average `CPI_A = 2.0` (deep pipeline with heavy stall penalties). Chip B runs at `f_B = 3.0 GHz` with average `CPI_B = 1.2` (wider execution + larger L2 cache). Which chip wins, and by what speedup?',
        steps: [
          {
            expression: 'Time_A = (1.2 × 10⁹ × 2.0) / (4.0 × 10⁹ Hz) = 2.4 / 4.0 = 0.60 seconds',
            explanation: 'Chip A needs 2.4 billion cycles at 4 billion cycles/sec → 0.60 s.',
          },
          {
            expression: 'Time_B = (1.2 × 10⁹ × 1.2) / (3.0 × 10⁹ Hz) = 1.44 / 3.0 = 0.48 seconds',
            explanation: 'Chip B needs only 1.44 billion cycles at 3 billion cycles/sec → 0.48 s!',
          },
          {
            expression: 'Speedup(B over A) = Time_A / Time_B = 0.60 / 0.48 = 1.25× (25% faster!)',
            explanation: 'Despite a 25% lower GHz sticker number, Chip B finishes 25% faster because CPI dropped by 40%!',
          },
        ],
        takeaway:
          'Never compare two processors by `GHz` or `IPC` (`1 / CPI`) in isolation—**wall-clock execution time** is the sole honest scoreboard!',
      },
      goDeeper: {
        title: 'Weighted Average CPI Breakdown by Instruction Mix',
        formula: 'CPI_avg = ∑ (Fraction_i × CPI_i)     |     IPC = 1 / CPI  (> 1.0 on Superscalar CPUs!)',
        body: 'Architects profile real workloads by weighting each instruction class: if a program is `50%` ALU (`1` cycle), `30%` Load/Store (`2` cycles average with cache misses), and `20%` Branches (`1.5` cycles with mispredicts), then `CPI_avg = 0.5(1) + 0.3(2) + 0.2(1.5) = 1.40`. Modern **superscalar** cores (Apple M4, AMD Zen 5) fetch, decode, and retire up to 6–8 instructions in parallel per clock, pushing `CPI` down below `0.3` (`IPC > 3` instructions per clock)!',
        dimensionalOrEngineeringNote:
          'RISC vs. CISC nuance: An x86 binary may execute 15% fewer macro-instructions (`IC`) than RISC-V by fusing Load+Add, yet decode into a similar number of internal micro-ops!',
      },
    },
    yourTurn: {
      title: 'Compute Wall-Clock Time Using the Iron Law',
      prompt:
        'A program executes `6` billion (`6 × 10⁹`) dynamic instructions on a `3.0 GHz` (`3 × 10⁹` cycles/s) processor whose {{term:pipelining-hazards|pipeline}} and cache hierarchy achieve an average `CPI = 1.5`. How many **seconds** does the program take to finish?',
      mathInput: {
        prompt: 'Enter total CPU execution time in seconds:',
        correctAnswer: 3,
        tolerance: 0.01,
        unit: 's',
        hint: 'Multiply 6 billion instructions × 1.5 CPI = 9 billion cycles, then divide by 3 billion cycles/second.',
        explanation:
          'Exactly 3.0 seconds! `(6 × 10⁹ × 1.5) / (3 × 10⁹) = 9 / 3 = 3 s`.',
      },
    },
    applyIt: {
      title: 'Evaluate a Compiler Optimization Tradeoff',
      prompt:
        'A compiler flag `-O2` replaces slow multi-cycle `LOAD` instructions with register reuse: total dynamic instructions `IC` drops by `20%` (to `0.80 × IC`), AND average `CPI` drops from `2.0` to `1.5`, on the exact same `3.0 GHz` hardware (`T_clk` unchanged).',
      quiz: {
        prompt: 'What happens to total CPU execution time?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Execution time stays unchanged because clock speed (3.0 GHz) did not change.',
            isCorrect: false,
            feedback:
              'Clock frequency `f` is only 1 of the 3 Iron Law factors—shrinking `IC` and `CPI` speeds up the program dramatically on the exact same chip!',
          },
          {
            id: 'b',
            label: 'New time is 0.80 × (1.5 / 2.0) = 0.60× of original time (a 1.67× speedup!).',
            isCorrect: true,
            feedback:
              'Exact Iron Law math! Fewer instructions (`0.80×`) AND fewer cycles per instruction (`0.75×`) compound multiplicatively: `0.80 × 0.75 = 0.60` (40% less time)!',
          },
          {
            id: 'c',
            label: 'Execution time increases because registers are slower than RAM.',
            isCorrect: false,
            feedback:
              'CPU registers are the fastest storage on the entire die (~50–200× faster than main DRAM)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Asymptotic Big-O Complexity',
        bridgeTitle: 'Big-O Shrinks IC; Architecture Shrinks CPI & T_clk',
        explanation: 'Replacing Bubble Sort O(n²) with Merge Sort O(n log n) slashes `IC` by millions, multiplying hardware gains!',
        targetLessonId: 'cs-m3-5',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-2',
    courseCode: 'CE7.2',
    unitId: 'ce-m7',
    title: '5-Stage Instruction Pipelining (IF · ID · EX · MEM · WB)',
    centralQuestion:
      'Doing 4 loads of laundry one-after-another takes 8 hours, while overlapping Washer → Dryer → Folder finishes in 3.5 hours—how do we assembly-line a CPU?',
    observableOutcome:
      'Inserting four pipeline registers (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) slices the single-cycle datapath into 5 balanced stages (`IF, ID, EX, MEM, WB`), keeping 5 instructions in flight simultaneously to shrink `T_clk` toward `T_single / 5` while maintaining ideal `CPI ≈ 1`.',
    interactionSummary:
      'Step through the 5-stage RISC pipeline diagram in the Architecture Lab (with forwarding active) to watch five consecutive instructions overlap across IF, ID, EX, MEM, and WB.',
    prerequisiteIds: ['ce-m7-1', 'ce-m6-4'],
    prerequisites: ['Iron Law of Performance (CE7.1)', '5-block LOAD datapath (CE6.4)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE7 · Classic 5-Stage RISC Pipeline',
    buildDiscover: {
      title: 'Watch Five Instructions Fly in Overlap Across IF · ID · EX · MEM · WB',
      prompt:
        'Open the **5-Stage RISC {{term:pipelining-hazards|Pipeline}}** Lab below (**Hardware Forwarding ON**). Look down any vertical clock column once the pipeline fills at Cycle 5: Instruction 1 is in **WB**, Instruction 2 is in **MEM**, Instruction 3 is in **EX**, Instruction 4 is in **ID**, and Instruction 5 is in **IF**—graduating **1 finished instruction every short clock tick**!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'pipeline-5stage',
        initialProgram: 'alu-hazard',
        initialForwarding: true,
        promptHint: 'Read horizontally to see 1 instruction’s 5-cycle latency; read vertically to see 5 instructions overlapping in 1 cycle!',
      },
      insightCallout:
        '**Latency vs. Throughput**: {{term:pipelining-hazards|pipelining}} NEVER makes a single instruction’s start-to-finish latency shorter (in fact register overhead makes 1 instruction slightly longer!), yet it multiplies **instruction throughput** by nearly `K×`!',
    },
    whyItWorks: {
      title: 'Pipeline Stage Balance, Fill Overhead & Throughput Speedup',
      prompt:
        'When we slice a single-cycle datapath (`T_single`) into `K = 5` stages separated by clocked pipeline registers (`t_reg = t_clk-q + t_setup`), the new clock period is dictated by the **slowest single stage** plus `t_reg`, and `N` instructions take `K + (N − 1)` cycles (`K` cycles to fill the pipe, then `1` completion per cycle):',
      formulaReveal: {
        equation: 'T_pipe = max(t_IF, t_ID, t_EX, t_MEM, t_WB) + t_reg     |     Ideal Cycles(N) = K + (N − 1)',
        caption:
          'As N → millions of instructions, (5 + N − 1) / N → 1.000 CPI at a ~3.5×–4.5× faster clock frequency!',
      },
      workedExample: {
        title: 'Calculating Real Pipeline Speedup Over our 800 ps Single-Cycle CPU',
        problem:
          'Recall `CE6.4`’s single-cycle CPU with stage delays `IF = 200 ps, ID = 100 ps, EX = 200 ps, MEM = 250 ps, WB = 50 ps` (`T_single = 800 ps`, `1.25 GHz`). Add pipeline registers (`t_reg = 30 ps` per stage) and compute `T_pipe`, `f_pipe`, single-instruction latency, and steady-state throughput speedup.',
        steps: [
          {
            expression: 'Slowest stage = MEM (250 ps)  ⇒  T_pipe = 250 ps + 30 ps = 280 ps  (f_pipe = 3.57 GHz)',
            explanation: 'All 5 stages must tick to the same clock, so the 250 ps MEM stage + 30 ps register overhead sets T_pipe = 280 ps.',
          },
          {
            expression: 'Single-instruction latency: 5 stages × 280 ps = 1,400 ps  (up from 800 ps)',
            explanation: 'One isolated instruction takes 1.40 ns from IF to WB due to stage padding and 5 register hops.',
          },
          {
            expression: 'Steady-state Throughput Speedup = T_single / T_pipe = 800 ps / 280 ps = 2.86× faster!',
            explanation: 'Across billions of instructions (CPI = 1), one instruction finishes every 280 ps instead of every 800 ps!',
          },
        ],
        takeaway:
          'Notice two limits to "infinite stages": (1) **unbalanced stages** (`250 ps` vs `50 ps`), and (2) fixed **pipeline register overhead `t_reg`** (plus sharper branch/data hazards in deeper pipes!).',
      },
      goDeeper: {
        title: 'Why Pipeline Registers Must Carry BOTH Data AND Control Signals Forward',
        formula: 'ID/EX → EX/MEM → MEM/WB carry {Rd_id, RegWrite, MemWrite, MemToReg} alongside data!',
        body: 'Beginners often forget a crucial detail when wiring `MEM/WB`: during Cycle 5, when Instruction 1 reaches `WB` (`Reg[Rd] ← Data`), `IF/ID` is currently decoding **Instruction 4**! If the Register File’s `WriteAddr` wire came straight from `IF/ID`’s `Rd` field, Instruction 1’s sum would overwrite **Instruction 4’s** destination register! Every pipeline wall (`ID/EX`, `EX/MEM`, `MEM/WB`) must carry Instruction 1’s `Rd` tag and control bits (`RegWrite`, `MemToReg`) step-by-step down the assembly line with its data.',
        dimensionalOrEngineeringNote:
          'Why did Intel’s 31-stage Pentium 4 eventually lose to 14-to-19-stage Core architectures? Beyond ~16 stages, `t_reg` overhead and branch-flush penalties outweigh smaller logic slices!',
      },
    },
    yourTurn: {
      title: 'Count Total Clock Cycles for N Instructions in an Ideal 5-Stage Pipeline',
      prompt:
        'An ideal `5-stage` ({{term:pipelining-hazards|IF, ID, EX, MEM, WB}}) pipeline starts completely empty and executes `20` independent `ADD` instructions with zero stalls (`Cycles = K + N − 1`). How many total clock cycles elapse until the 20th instruction finishes `WB`?',
      mathInput: {
        prompt: 'Enter total clock cycles for 20 instructions in a 5-stage pipeline:',
        correctAnswer: 24,
        tolerance: 0,
        unit: 'cycles',
        hint: 'Instruction 1 finishes at the end of Cycle 5, and the remaining 19 instructions finish 1 per cycle: 5 + 19.',
        explanation:
          '24 clock cycles (`5 + 20 − 1 = 24`)—compared to `20 × 5 = 100` cycles if run non-overlapped!',
      },
    },
    applyIt: {
      title: 'Explain Why Unbalanced Stage Delays Cap Pipeline Speedup',
      prompt:
        'You divide `1,000 ps` of combinational logic into `4` pipeline stages (`t_reg = 0 ps` ideal registers), where Stages 1, 2, and 3 take `150 ps` each and Stage 4 takes `550 ps` (`150 + 150 + 150 + 550 = 1,000 ps`).',
      quiz: {
        prompt: 'What is the steady-state throughput speedup of this unbalanced 4-stage pipeline over the 1,000 ps single-cycle version?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '4.0× speedup, because there are 4 pipeline stages.',
            isCorrect: false,
            feedback:
              '`K×` speedup ONLY occurs when all `K` stages have equal `250 ps` delay! Here Stage 4 needs `550 ps`.',
          },
          {
            id: 'b',
            label: '1,000 ps / 550 ps ≈ 1.82× speedup, because the shared pipeline clock period T_pipe is bottlenecked by the slowest 550 ps stage!',
            isCorrect: true,
            feedback:
              'Spot on! Every pipeline register ticks on the same master clock, so Stages 1–3 sit idle for 400 ps every cycle waiting on Stage 4.',
          },
          {
            id: 'c',
            label: '1,000 ps / 150 ps ≈ 6.67× speedup, set by the fastest stage.',
            isCorrect: false,
            feedback:
              'Clocking at 150 ps would cause catastrophic setup-time violations inside the 550 ps Stage 4!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Pipeline Data Hazards & Forwarding',
        bridgeTitle: 'What If Instruction 2 Needs Instruction 1’s Result Right Now?',
        explanation: 'Next in CE7.3, we break ideal independence and wire hardware bypass paths to rescue `CPI`!',
        targetLessonId: 'ce-m7-3',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-3',
    courseCode: 'CE7.3',
    unitId: 'ce-m7',
    title: 'Data Hazards (RAW), Pipeline Stalls & Hardware Forwarding',
    centralQuestion:
      'In `ADD R1, R2, R3` followed immediately by `SUB R4, R1, R5`, `SUB` enters `EX` in Cycle 4 while `ADD` won’t write `R1` into the Register File until Cycle 5—how do we keep `SUB` from using stale `R1`?',
    observableOutcome:
      'Read-After-Write (RAW) data hazards occur when a consumer instruction needs an operand still in flight; **Hardware Forwarding (Bypassing)** routes fresh results directly from `EX/MEM` or `MEM/WB` back into `ALU` inputs with `0` stalls for ALU-to-ALU dependencies and just `1` unavoidable stall bubble for a Load-Use hazard.',
    interactionSummary:
      'Toggle Hardware Forwarding OFF vs. ON across ALU Data Hazard (RAW) and Load-Use Hazard (LW→ADD) on the 5-Stage Pipeline Lab to watch stall bubbles disappear (or shrink from 2 bubbles to 1)!',
    prerequisiteIds: ['ce-m7-2'],
    prerequisites: ['5-stage IF·ID·EX·MEM·WB pipeline (CE7.2)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE7 · Data Hazards, Bypassing & Load-Use Interlocks',
    buildDiscover: {
      title: 'Toggle Hardware Forwarding ON and Watch Stall Bubbles Vanish!',
      prompt:
        'In the 5-Stage {{term:pipelining-hazards|Pipeline}} Lab below, start on **ALU Data Hazard (RAW)** with Forwarding OFF: notice `SUB R4, R1, R5` stalls waiting for `ADD` to finish `WB`! Now click **Enable Hardware Forwarding**: `ADD`’s result already exists at the output of `EX` at the end of Cycle 3—so a bypass MUX hands it straight to `SUB`’s `EX` stage in Cycle 4 (`0` stalls!). Then click **Load-Use Hazard (LW→ADD)** and test why even Forwarding still leaves `1` bubble!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'pipeline-5stage',
        initialProgram: 'alu-hazard',
        initialForwarding: false,
        promptHint: 'Compare CPI on ALU Data Hazard (Forwarding OFF vs ON), then click Load-Use Hazard (LW→ADD) and inspect why LW’s data isn’t ready until the end of MEM!',
      },
      insightCallout:
        'Why can’t Forwarding eliminate ALL bubbles on `LW R1, 0(R2)` → `ADD R3, R1, R4`? Because `LW` doesn’t pull `R1` out of Data Cache until the end of **Cycle 4 (`MEM`)**, whereas `ADD` wanted `R1` at the start of **Cycle 4 (`EX`)**—hardware cannot send data backward in time!',
    },
    whyItWorks: {
      title: 'EX-to-EX Bypassing, MEM-to-EX Bypassing & The Load-Use Hazard Unit',
      prompt:
        'A **Forwarding Unit** compares source registers in `ID/EX` (`Rs1_EX, Rs2_EX`) against destination registers sitting ahead in `EX/MEM` and `MEM/WB` (ignoring `R0`), steering 3-to-1 bypass {{term:multiplexer|MUXes}} right in front of the {{term:alu|ALU}}:',
      formulaReveal: {
        equation: 'Forward_EX = (EX/MEM.RegWrite) · (EX/MEM.Rd ≠ 0) · (EX/MEM.Rd == ID/EX.Rs)     |     Load-Use Stall = 1 cycle',
        caption:
          'If BOTH EX/MEM and MEM/WB wrote the same register (e.g., R1 = R1+1; R1 = R1+2; R4 = R1+3), EX/MEM wins priority because it holds the NEWEST value of R1!',
      },
      workedExample: {
        title: 'Eliminating a 1-Cycle Load-Use Bubble via Compiler Instruction Scheduling',
        problem:
          'Consider computing `a = b + c; d = e − f;` where `b, c, e, f` live in RAM:\nNaive order: `LW R1, b` → `LW R2, c` → `ADD R3, R1, R2` *(stalls 1 cycle waiting on R2!)* → `LW R4, e` → `LW R5, f` → `SUB R6, R4, R5` *(stalls 1 cycle waiting on R5!)*. Reorder instructions with Forwarding enabled to achieve **0 stalls**!',
        steps: [
          {
            expression: 'Naive schedule with Forwarding: 6 instructions + 2 Load-Use bubbles = 8 issue slots',
            explanation: 'ADD immediately follows LW R2, and SUB immediately follows LW R5—triggering two 1-cycle Load-Use stalls.',
          },
          {
            expression: 'Hoist LW R4, e between LW R2 and ADD!  (LW R1 → LW R2 → LW R4 → ADD R3,R1,R2 → LW R5 → ...)',
            explanation: 'Even better: `LW R1, b; LW R2, c; LW R4, e; ADD R3, R1, R2; LW R5, f;` (and place `SW R3, a` before `SUB R6, R4, R5`)!',
          },
          {
            expression: 'Scheduled result: independent work fills the MEM latency slot ⇒ 0 bubbles, exact same math!',
            explanation: 'Compilers (`gcc -O2`) and Out-of-Order hardware schedulers reorder independent loads to hide Load-Use latency automatically!',
          },
        ],
        takeaway:
          'When hardware stalling (`Hazard Detection Unit`) teams up with Forwarding (`Bypass MUXes`), programs always produce the **exact same architectural answer** as a single-cycle CPU—only 3×–4× faster!',
      },
      goDeeper: {
        title: 'How Hardware Actually Inserts a Pipeline "Bubble" (NOP)',
        formula: 'Stall Cycle:  Freeze PC (PCWrite = 0)  +  Freeze IF/ID (IF/ID.Write = 0)  +  Zero ID/EX Control Bits (RegW=0, MemW=0)',
        body: 'How do silicon gates physically "pause" the back half of a pipeline while letting the front half drain? On a Load-Use hazard (`ID/EX.MemRead == 1` and `ID/EX.Rd` matches `IF/ID.Rs1` or `Rs2`), the **Hazard Detection Unit** does three surgical things on one clock edge: (1) sets `PCWrite = 0` and `IF/ID.Write = 0` so `ADD` stays parked in `ID` for 1 extra cycle, and (2) MUXes all zeros into `ID/EX`’s control signals (`RegWrite = 0, MemWrite = 0`)—injecting a harmless **NOP bubble** into `EX` while `LW` finishes `MEM`!',
        dimensionalOrEngineeringNote:
          'Out-of-Order (OoO) execution (Tomasulo’s algorithm + Register Renaming) lets modern cores look 200+ instructions ahead to run independent instructions while a cache-missing `LW` waits!',
      },
    },
    yourTurn: {
      title: 'Compare Cycle Counts With vs. Without Hardware Forwarding',
      prompt:
        'Look at the 4-instruction **ALU Data Hazard (RAW)** program on the 5-stage {{term:pipelining-hazards|pipeline}} bench (`ADD R1, R2, R3` → `SUB R4, R1, R5` → `AND R6, R1, R7` → `OR R8, R4, R6`). With **Hardware Forwarding ON** (`0` ALU-to-ALU stalls), how many total clock cycles (`5 + 4 − 1`) does that 4-instruction sequence take to finish `WB`?',
      mathInput: {
        prompt: 'Enter total clock cycles with Hardware Forwarding ON:',
        correctAnswer: 8,
        tolerance: 0,
        unit: 'cycles',
        hint: 'With 0 stall bubbles on ALU-to-ALU dependencies, 4 instructions in a 5-stage pipeline take 5 + (4 − 1) cycles.',
        explanation:
          'Just 8 cycles (CPI = 2.0 including pipeline fill, or 1.0 steady-state)—saving all 4 stall cycles that occurred without forwarding!',
      },
    },
    applyIt: {
      title: 'Spot the Unavoidable 1-Cycle Load-Use Hazard',
      prompt:
        'Assume a classic 5-stage RISC pipeline (`IF · ID · EX · MEM · WB`) with **full EX/MEM and MEM/WB hardware forwarding enabled**.',
      quiz: {
        prompt: 'Which two-instruction pair STILL requires **1 stall bubble** despite full hardware forwarding?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'ADD R1, R2, R3   followed immediately by   SUB R4, R1, R5',
            isCorrect: false,
            feedback:
              '`ADD` computes `R1` by the end of `EX` (Cycle 3), so `EX/MEM → ALU` forwarding delivers `R1` to `SUB` at the start of Cycle 4 with 0 stalls!',
          },
          {
            id: 'b',
            label: 'LW R1, 0(R2)   followed immediately by   ADD R4, R1, R5',
            isCorrect: true,
            feedback:
              'Classic Load-Use hazard! `LW` only retrieves `R1` from Data Cache at the end of `MEM` (Cycle 4), one cycle too late for `ADD`’s un-stalled `EX` stage in Cycle 4—forcing 1 bubble so `MEM/WB → ALU` forwarding catches it in Cycle 5!',
          },
          {
            id: 'c',
            label: 'LW R1, 0(R2)   followed by   XOR R8, R9, R3   followed by   ADD R4, R1, R5',
            isCorrect: false,
            feedback:
              'Because the independent `XOR` sits in between, `LW` finishes `MEM` right in time to forward `MEM/WB → ALU` into `ADD` with 0 stalls!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'DAG Topological Scheduling',
        bridgeTitle: 'Instruction Scheduling Is Topological Graph Ordering',
        explanation: 'Compilers model RAW dependencies as a DAG and schedule independent nodes across Load-Use latency slots!',
        targetLessonId: 'cs-m6-5',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-4',
    courseCode: 'CE7.4',
    unitId: 'ce-m7',
    title: 'Control Hazards, Branch Flushes & Dynamic Branch Prediction',
    centralQuestion:
      'When a 5-stage pipeline fetches a branch in Cycle 1, it doesn’t know which way to jump until `EX`—what happens to the wrong-way instructions it already let in behind the branch?',
    observableOutcome:
      'Control hazards arise when `PC_next` depends on an unresolved branch; pipelines speculate (`Predict Not-Taken` or dynamic `BTB + 2-bit saturating counters`), executing at `0` penalty when right and **flushing** mispredicted instructions into harmless `NOP` bubbles only when wrong.',
    interactionSummary:
      'Select Control Hazard (Branch) on the 5-Stage Pipeline Lab to inspect wrong-path instruction flushes vs. fast speculative execution.',
    prerequisiteIds: ['ce-m7-3', 'ce-m6-6'],
    prerequisites: ['Pipeline hazards & bubbles (CE7.3)', 'Backward loop branches (CE6.6)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE7 · Speculative Execution & Branch Prediction',
    buildDiscover: {
      title: 'Inspect Wrong-Path Speculation & Pipeline Flushes',
      prompt:
        'Click **Control Hazard (Branch)** on the 5-Stage {{term:pipelining-hazards|Pipeline}} Lab below (and toggle **2-Bit Branch Predictor** ON vs. OFF)! Watch what happens right after `BNE R1, R0, Loop`: the fetcher guesses an address immediately to keep the pipeline full; if `EX` proves that guess wrong, the CPU **flushes (`FLUSH`)** the speculative instructions before they ever touch `MEM` or `WB`!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'pipeline-5stage',
        initialProgram: 'branch-loop',
        initialForwarding: true,
        promptHint: 'Notice WHY flushing is 100% safe: instructions in IF and ID have NOT written to RAM (`MEM`) or Registers (`WB`) yet!',
      },
      insightCallout:
        'Why do modern CPUs use **2-bit saturating counters** (`Strongly Taken ↔ Weakly Taken ↔ Weakly Not-Taken ↔ Strongly Not-Taken`) instead of 1-bit "last outcome" memory? Because a 1-bit predictor gets tricked **TWICE** on every nested loop exit + re-entry, whereas a 2-bit predictor requires **two misses in a row** before changing its mind!',
    },
    whyItWorks: {
      title: 'Calculating Branch CPI Penalty & Why Predictor Accuracy Is King',
      prompt:
        'A correctly predicted branch with a **Branch Target Buffer (`BTB`)** costs **0 extra cycles**! A mispredicted branch flushes all stages ahead of branch resolution (`Penalty` cycles). Across a program where fraction `f_br` of instructions are branches and misprediction rate is `m_br`:',
      formulaReveal: {
        equation: 'CPI_effective = CPI_base + f_br × m_br × MispredictPenalty',
        caption:
          'On a modern 16-stage pipeline (Penalty = 14 cycles, f_br = 20%), cutting misprediction rate m_br from 10% to 2% drops branch stall CPI from +0.28 down to +0.056!',
      },
      workedExample: {
        title: 'Comparing Static Predict-Not-Taken Against Dynamic 96% Branch Prediction',
        problem:
          'In a loop-heavy program, `20%` (`0.20`) of dynamic instructions are conditional branches, `80%` of which are **taken**, and branch resolution in `EX` flushes `2` instructions (`Penalty = 2` cycles) on a mispredict (`CPI_base = 1.0`). Compare `CPI` for **Static Predict-Not-Taken** vs. a **96%-accurate Dynamic 2-Bit Predictor**.',
        steps: [
          {
            expression: 'Static Predict-Not-Taken: wrong whenever branch IS taken (m_br = 80% = 0.80)',
            explanation: 'CPI_static = 1.0 + 0.20 × 0.80 × 2 = 1.0 + 0.32 = 1.32 CPI (32% slowdown!).',
          },
          {
            expression: 'Dynamic 2-Bit Predictor (96% accurate ⇒ m_br = 4% = 0.04):',
            explanation: 'CPI_dynamic = 1.0 + 0.20 × 0.04 × 2 = 1.0 + 0.016 = 1.016 CPI (nearly ideal 1.00!).',
          },
        ],
        takeaway:
          'Accurate branch prediction is what lets modern out-of-order CPUs speculate 150+ instructions ahead down chains of `5 to 10` branches before the first branch even resolves!',
      },
      goDeeper: {
        title: 'TAGE Predictors, Return Address Stacks & Spectre Side-Channel Security',
        formula: 'BTB predicts WHERE to jump in IF   |   TAGE / Correlating Predictor predicts WHETHER to jump',
        body: 'In Cycle 1 (`IF`), the CPU hasn’t even decoded the instruction yet—so how can it jump on Cycle 2? A hardware cache called the **Branch Target Buffer (`BTB`)** indexed by `PC` remembers *"PC 0x4018 is a branch whose target is 0x4004"*, while a **TAGE** (Tagged Geometric History Length) predictor hashes the last ~100 global branch outcomes (`101101...`) to achieve `>99%` accuracy! In 2018, researchers discovered **Spectre**: even though flushed wrong-path instructions roll back register writes, they can leave subtle timing footprints in L1 Data Cache—inspiring modern hardware speculation fences!',
        dimensionalOrEngineeringNote:
          'For function returns (`RET`), CPUs push call sites onto a dedicated 16-to-32-entry hardware **Return Address Stack (RAS)** inside the predictor, predicting `RET` targets with >99.5% accuracy!',
      },
    },
    yourTurn: {
      title: 'Calculate Effective CPI With Branch Mispredictions',
      prompt:
        'A processor has `CPI_base = 1.0`, `25%` (`0.25`) of executed instructions are branches, its dynamic branch predictor achieves `92%` accuracy (`8% = 0.08` misprediction rate), and each misprediction flushes `10` pipeline cycles (`Penalty = 10`). What is the resulting `CPI_effective`?',
      mathInput: {
        prompt: 'Enter CPI_effective (to 2 decimal places):',
        correctAnswer: 1.2,
        tolerance: 0.01,
        unit: 'CPI',
        hint: 'Compute 1.0 + (0.25 × 0.08 × 10) = 1.0 + 0.20.',
        explanation:
          '1.20 CPI! Notice how even an 8% miss rate adds `0.20` CPI when pipeline flush penalty is 10 cycles—driving relentless innovation in neural/TAGE branch predictors.',
      },
    },
    applyIt: {
      title: 'Why 2-Bit Saturating Counters Beat 1-Bit Predictors on Nested Loops',
      prompt:
        'An inner loop runs `10` iterations (`9` times Taken, `1` time Not-Taken on exit) inside an outer loop that repeats `100` times.',
      quiz: {
        prompt: 'On each repeat of the inner loop (after the first warmup), how many mispredictions does a **1-bit predictor** suffer vs. a **2-bit saturating counter** (starting in Strongly Taken)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Both suffer 1 misprediction per 10-iteration inner loop.',
            isCorrect: false,
            feedback:
              'Look at what happens to a 1-bit predictor on iteration 1 of the NEXT outer-loop pass: exiting flipped its 1 bit to "Predict Not-Taken", so it misses AGAIN when re-entering the loop!',
          },
          {
            id: 'b',
            label: 'The 1-bit predictor suffers 2 mispredictions (on exit AND on re-entry: 80% accuracy), while the 2-bit predictor suffers only 1 misprediction (stepping Strongly Taken → Weakly Taken on exit, so re-entry still predicts Taken: 90% accuracy)!',
            isCorrect: true,
            feedback:
              'Classic computer architecture proof! Hysteresis in the 2-bit counter cuts loop-boundary mispredictions literally in half.',
          },
          {
            id: 'c',
            label: 'The 2-bit predictor suffers 0 mispredictions because it counts to 10.',
            isCorrect: false,
            feedback:
              'A standard 2-bit saturating counter only tracks 4 states (`00, 01, 10, 11`), so it still misses once on the 10th exit iteration (unless paired with a specialized loop-count predictor).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Branchless vs. Branchy Hot Loops',
        bridgeTitle: 'Why Random Unsorted Branches Slow Down Software',
        explanation: 'Sorting an array before filtering (`if x > 128`) can speed up C++/Rust loops 3× purely by turning 50/50 coin-flip branches into predictable runs!',
        targetLessonId: 'cs-m8-2',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-5',
    courseCode: 'CE7.5',
    unitId: 'ce-m7',
    title: 'Direct-Mapped CPU Caches (Tag · Index · Offset) & AMAT',
    centralQuestion:
      'Main DDR5 RAM takes ~200 clock cycles to answer—how does a tiny 32 KB L1 SRAM cache guess 97% of what the CPU wants in 1 to 4 cycles?',
    observableOutcome:
      'Programs exhibit **temporal locality** (reusing recent addresses) and **spatial locality** (accessing nearby bytes); caches exploit both by fetching multi-byte blocks (`2ᵇ` bytes) and slicing each address into `Tag | Index | Byte Offset` to achieve `AMAT = HitTime + MissRate × MissPenalty` near L1 speed.',
    interactionSummary:
      'Compare Sequential Array and Tight Loop address traces on the Direct-Mapped Cache Simulator to watch Tag, Index, Offset, cold misses, spatial hits, and live AMAT.',
    prerequisiteIds: ['ce-m5-2', 'ce-m7-1'],
    prerequisites: ['SRAM vs. DRAM speeds (CE5.2)', 'Iron Law CPI impact (CE7.1)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE7 · Cache Organization, Locality & AMAT',
    buildDiscover: {
      title: 'Trace Tag · Index · Offset Hits & Misses Live',
      prompt:
        'Explore the {{term:direct-mapped-cache|Direct-Mapped Cache}} Simulator below (starting on **Sequential Array [0, 1, 2, 3, 4, 5, 6, 7]**). Watch what happens on the very first read `0`: **Cold Miss**—the cache fetches the entire 4-byte block (`0..3`) from slow RAM! Now watch the next 3 sequential reads (`1, 2, 3`): **Hit, Hit, Hit** in `1` cycle each!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'cache-direct',
        initialCachePreset: 'spatial-array',
        promptHint: 'Compare Sequential Array (75% hit rate from 4-byte blocks) against Tight Loop (75% hit rate from repeated reuse) and watch AMAT plummet!',
      },
      insightCallout:
        'Every memory address is sliced into three hardware bitfields: **Offset** (`b` bits: *which byte inside the block*), **Index** (`s` bits: *which cache row*), and **Tag** (`A − s − b` bits: *is the right memory block currently parked in this row?*)!',
    },
    whyItWorks: {
      title: 'Address Bit-Slicing Equations & Average Memory Access Time (AMAT)',
      prompt:
        'Given an `A`-bit byte address, a {{term:direct-mapped-cache|direct-mapped cache}} holding `2ˢ` lines (blocks) of `2ᵇ` bytes each checks **1 exact row** (`Index`) in ~1 ns: if `Valid == 1` AND `StoredTag == AddressTag`, it’s a **Cache Hit**! Otherwise it’s a **Cache Miss** paying `MissPenalty` cycles:',
      formulaReveal: {
        equation: 'Offset = log₂(BlockBytes)   |   Index = log₂(NumLines)   |   Tag = AddrBits − Index − Offset   |   AMAT = t_hit + MissRate × t_penalty',
        caption:
          'Example: 32-bit address, 32 KiB direct-mapped cache (`2¹⁵` B) with 64-byte (`2⁶` B) lines → `2⁹ = 512` lines ⇒ Offset = 6b, Index = 9b, Tag = 17b!',
      },
      workedExample: {
        title: 'Computing AMAT & Bit-Slicing for a 32 KiB L1 Cache With 64-Byte Lines',
        problem:
          'A CPU has a `1-cycle` L1 cache hit time and a `100-cycle` RAM miss penalty. Compute **AMAT** when L1 hit rate is `97%` (`MissRate = 3% = 0.03`) versus having NO cache (`100` cycles every access), and explain why row-major array scans hit `15 / 16` (`93.75%`) even on brand-new data.',
        steps: [
          {
            expression: 'AMAT = 1 + 0.03 × 100 = 1 + 3 = 4.0 cycles   (vs. 100 cycles without cache → 25× faster!)',
            explanation: 'Even though 3% of accesses take 101 cycles, the 97% 1-cycle hits pull the average down to 4.0 cycles!',
          },
          {
            expression: 'Spatial locality on 4-byte ints in 64-byte lines: 64 ÷ 4 = 16 ints fetched per cold miss!',
            explanation: 'Element 0 misses and pulls all 64 bytes into L1; elements 1..15 are guaranteed spatial HITS (15/16 = 93.75%)!',
          },
        ],
        takeaway:
          'Adding a fast L2 (`~10 cycles`) and L3 (`~35 cycles`) cache between L1 and DRAM shrinks `t_penalty` recursively (`AMAT = t_L1 + MR_L1 × (t_L2 + MR_L2 × t_RAM)`)!',
      },
      goDeeper: {
        title: 'Write-Through vs. Write-Back + Dirty Bits on STORE Instructions',
        formula: 'Cache Line Total Bits = Valid (1b) + Dirty (1b) + Tag (t bits) + Data (8 × 2ᵇ bits)',
        body: 'Reads are easy—what happens when the CPU executes `STORE` to a cached address? A **Write-Through** cache updates both L1 SRAM and main RAM immediately—simple, but floods the memory bus! Almost all high-speed CPUs use **Write-Back** caches instead: `STORE` updates ONLY the fast L1 SRAM line in 1 cycle and sets a 1-bit **`Dirty = 1`** flag on that row. Main DRAM is updated ONLY later if that dirty cache line ever gets evicted to make room for another block—collapsing 1,000 loop counter updates into 1 single RAM write!',
        dimensionalOrEngineeringNote:
          'Why don’t the lowest `b` Offset bits pick the cache row (`Index`)? If Offset bits were used as Index, neighboring bytes `A[0], A[1], A[2]` would map to *different* cache rows instead of sharing one spatial block!',
      },
    },
    yourTurn: {
      title: 'Slice a 32-Bit Address Into Tag, Index, and Offset',
      prompt:
        'A `32-bit` byte-addressed processor uses a direct-mapped cache containing `1,024` lines (`2¹⁰` lines), where each cache line holds a `64-byte` (`2⁶`-byte) block (`64 KiB` total data capacity). How many bits wide is the **Tag** field?',
      mathInput: {
        prompt: 'Enter the Tag width in bits (32 − Index − Offset):',
        correctAnswer: 16,
        tolerance: 0,
        unit: 'bits',
        hint: 'Offset = log₂(64) = 6 bits; Index = log₂(1024) = 10 bits; subtract both from 32.',
        explanation:
          '16 bits! Every 32-bit address splits cleanly into `[31:16] 16-bit Tag | [15:6] 10-bit Index | [5:0] 6-bit Byte Offset`.',
      },
    },
    applyIt: {
      title: 'Why Row-Major Matrix Traversal Runs 10× Faster Than Column-Major in C/Python/NumPy',
      prompt:
        'A `4096 × 4096` matrix of 4-byte integers (`64 MiB` total, much larger than cache) is stored row-by-row in contiguous memory (`M[row][col]`). Loop A sums `M[r][c]` scanning across each row (`c` inner loop); Loop B sums `M[r][c]` jumping down each column (`r` inner loop, stride = `16,384` bytes).',
      quiz: {
        prompt: 'Both loops execute the exact same 16.7 million additions (`IC` identical!). Why does Loop A finish ~10× faster than Loop B?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because the ALU adds horizontal numbers faster than vertical numbers.',
            isCorrect: false,
            feedback:
              'The ALU takes 1 cycle regardless—the massive gap comes entirely from memory stall cycles in `CPI`!',
          },
          {
            id: 'b',
            label: 'Loop A exploits spatial locality (15 hits per 16-int 64-byte cache line), whereas Loop B strides by 16 KiB per step—evicting cache lines before ever using their remaining 15 integers!',
            isCorrect: true,
            feedback:
              'Software-hardware mastery! Loop B suffers nearly a 100% cache miss rate (plus power-of-two conflict aliasing!), turning a 4-cycle AMAT into a 100-cycle stall fest.',
          },
          {
            id: 'c',
            label: 'Because compilers delete column-major loops.',
            isCorrect: false,
            feedback:
              'Standard compilers preserve your exact traversal order unless polyhedral loop-interchange optimizations are explicitly triggered.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Cache-Friendly Arrays vs. Linked Lists',
        bridgeTitle: 'Physical 64-Byte Cache Lines Explain CS8.2 Benchmarks',
        explanation: 'Now you know the exact Tag·Index·Offset hardware behind CS8.2’s contiguous-array speedup!',
        targetLessonId: 'cs-m8-2',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-6',
    courseCode: 'CE7.6',
    unitId: 'ce-m7',
    title: 'Set-Associative Caches, Conflict Thrashing & Virtual Memory (TLB)',
    centralQuestion:
      'Why can two tiny variables cause a 0% hit rate in an almost-empty direct-mapped cache—and how can Chrome and Spotify both use address `0x0040_0000` without overwriting each other?',
    observableOutcome:
      'N-way set-associative caches allow each `Set Index` to hold `N` blocks in parallel (eliminating ping-pong conflict misses via LRU), while **Virtual Memory** translates per-process Virtual Page Numbers (`VPN`) into Physical Frame Numbers (`PFN`) via Page Tables cached inside a hardware **Translation Lookaside Buffer (`TLB`)**.',
    interactionSummary:
      'Run the Conflict Thrash [0, 16, 0, 16, 0, 16] trace on the Cache Simulator to witness a 0% hit-rate ping-pong disaster when two addresses share the same Index—proving why N-way associativity and TLBs exist!',
    prerequisiteIds: ['ce-m7-5'],
    prerequisites: ['Direct-mapped caches & AMAT (CE7.5)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE7 · Set Associativity, Virtual Memory & TLBs',
    buildDiscover: {
      title: 'Witness Ping-Pong Conflict Thrashing & Cure It With Associativity',
      prompt:
        'Inspect **Conflict Thrash [0, 16, 0, 16, 0, 16]** on the Cache Simulator below! Even though the program alternates between **just 2 addresses** (`0` and `16`) and 3 out of 4 cache lines sit completely empty, both addresses map to `Line 0` with different Tags (`0` vs `1`)—evicting each other on **every single access (`0%` hit rate!)**!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'cache-direct',
        initialCachePreset: 'conflict-thrash',
        promptHint: 'Imagine letting each Set hold TWO blocks side-by-side (2-way Set-Associative): Tag 0 and Tag 1 coexist peacefully at Set 0 for a 75%+ hit rate!',
      },
      insightCallout:
        'Computer architects classify all cache misses into the **Three Cs**: **Compulsory** (first-ever cold read), **Capacity** (working set bigger than whole cache), and **Conflict** (two active blocks colliding on the same Set—cured by **N-way Set Associativity**)!',
    },
    whyItWorks: {
      title: 'N-Way Set Associativity + Virtual-to-Physical Page Translation (MMU & TLB)',
      prompt:
        'In an **N-way Set-Associative Cache**, `NumSets = NumLines / N`, and `N` tag comparators check all `N` ways of the selected Set in parallel (evicting the **Least Recently Used, `LRU`** way on a miss). Meanwhile, the CPU’s **Memory Management Unit (`MMU`)** gives every app isolated {{term:virtual-memory|Virtual Memory}} (`4 KiB = 2¹²` pages) translated at ~1-cycle speed by a set-associative **TLB**:',
      formulaReveal: {
        equation: 'Virtual Addr = [ VPN | PageOffset (12b) ]  →[TLB / PageTable]→  Physical Addr = [ PFN | PageOffset (12b) ]',
        caption:
          'Notice the 12-bit Page Offset (`0..4095` inside a 4 KiB page) is NEVER translated—it passes straight through unchanged!',
      },
      workedExample: {
        title: 'Translating Virtual Address 0x0040_3A7C Through a 4 KiB Page Table / TLB',
        problem:
          'On a system with `4 KiB` (`2¹² = 4,096`-byte) pages, Process A accesses virtual address `0x0040_3A7C`. The TLB maps Process A’s `VPN = 0x00403` to physical RAM frame `PFN = 0x1F802` (`Permissions: R/W, NX=1`). Compute the exact physical RAM address.',
        steps: [
          {
            expression: 'Split at 12-bit (3-hex-digit) page boundary:  VPN = 0x00403   |   PageOffset = 0xA7C',
            explanation: 'Since 2¹² = 16³, the lowest 3 hex digits (0xA7C) are the byte offset inside the 4 KiB page!',
          },
          {
            expression: 'TLB Hit (1 cycle):  VPN 0x00403  →  PFN 0x1F802',
            explanation: 'Meanwhile, Process B’s VPN 0x00403 maps to a completely different PFN (e.g. 0x09114)—total isolation!',
          },
          {
            expression: 'Concatenate Physical Address:  0x1F802_A7C',
            explanation: 'Zero addition needed—the 12-bit offset 0xA7C wires straight onto the lower 12 bits of the physical address!',
          },
        ],
        takeaway:
          'Virtual Memory solves three giant OS problems in one stroke: **process isolation/security**, **relocation** (every app sees clean contiguous addresses), and **demand paging**!',
      },
      goDeeper: {
        title: 'VIPT (Virtually Indexed, Physically Tagged) L1 Caches & Multi-Level Page Walks',
        formula: '48-bit x86-64 / ARM64 Virtual Address = 4 × 9-bit Page-Table Levels + 12-bit Offset (Radix Tree!)',
        body: 'Why not use a single flat array for a 48-bit Page Table? Because `2³⁶` entries × 8 bytes = `512 GiB` of page table *per process*! Instead, x86-64, ARM64, and RISC-V Sv48 use a sparse **4-level radix tree** (`9 + 9 + 9 + 9 + 12 = 48` bits) walked in hardware only on rare **TLB misses** (`<0.1%` of accesses). Even cooler: L1 caches use the untranslated 12-bit `PageOffset` bits to **index the SRAM set (`VIPT`)** *at the exact same picosecond* the TLB translates `VPN → PFN` for the Tag check—hiding TLB latency completely!',
        dimensionalOrEngineeringNote:
          'Modern L1 caches are typically **8-way** set-associative (`32–64 KiB`), while L2/L3 caches use **12-to-16-way** associativity.',
      },
    },
    yourTurn: {
      title: 'Count Sets in an 8-Way Set-Associative Cache',
      prompt:
        'A `64 KiB` (`65,536`-byte) L1 data cache uses `64-byte` cache lines (`1,024` lines total) organized as an **8-way set-associative** cache (`8` lines per set). How many **Sets** does this cache have?',
      mathInput: {
        prompt: 'Enter the number of cache Sets (1024 lines ÷ 8 ways):',
        correctAnswer: 128,
        tolerance: 0,
        unit: 'sets',
        hint: 'Divide 1,024 total cache lines by 8 lines per set.',
        explanation:
          '128 sets (`2⁷` sets, so `Set Index = 7` bits instead of `10` bits, and up to `8` colliding addresses can share any set without thrashing)!',
      },
    },
    applyIt: {
      title: 'Explain Process Isolation Under Virtual Memory',
      prompt:
        'A buggy C program in Process A accidentally dereferences a wild pointer `*(int *)0x0000_0000 = 99;` (a NULL pointer write) while your web browser is running in Process B.',
      quiz: {
        prompt: 'How do the CPU’s MMU / TLB and Operating System protect Process B and the OS kernel instantly?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Hardware writes 99 into physical RAM address 0, overwriting the OS kernel.',
            isCorrect: false,
            feedback:
              'That only happens on tiny bare-metal microcontrollers WITHOUT an MMU! Modern OSes leave virtual page 0 unmapped (`Valid = 0`).',
          },
          {
            id: 'b',
            label: 'The MMU checks Process A’s page table, sees virtual page 0 marked Invalid/Unmapped (`V = 0`), blocks the write in hardware, and raises a Page Fault exception (`SIGSEGV`) halting only Process A!',
            isCorrect: true,
            feedback:
              'Exact hardware-OS teamwork! Process A cannot even NAME a physical frame belonging to Process B unless the OS explicitly mapped it into Process A’s page table.',
          },
          {
            id: 'c',
            label: 'The compiler scans RAM every clock cycle in software.',
            isCorrect: false,
            feedback:
              'Software checks on every load/store would slow programs down dramatically—the hardware TLB enforces page permissions in parallel on every single cycle!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Concurrency, Processes & Threads',
        bridgeTitle: 'Virtual Page Tables Separate Processes From Threads',
        explanation: 'In CS8, processes have separate Page Tables (isolated memory), whereas threads inside one process share the same Page Table!',
        targetLessonId: 'cs-m8-4',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m7-7',
    courseCode: 'CE7.7',
    unitId: 'ce-m7',
    title: 'Multicore Parallelism, SIMD Lanes & Amdahl’s Law',
    centralQuestion:
      'If 90% of a video encoder can run across 1,000 processor cores in parallel, why can’t it ever run more than 10× faster overall?',
    observableOutcome:
      'Data-level SIMD vector lanes and thread-level Multicore processors accelerate parallelizable work (`p`), yet overall speedup is strictly bounded by **Amdahl’s Law** `S = 1 / ((1 − p) + p / N) ≤ 1 / (1 − p)` due to the sequential bottleneck (`1 − p`).',
    interactionSummary:
      'Sweep Parallelizable Fraction `p` and Core Count `N` on the Amdahl’s Law Analyzer to watch speedup curve toward its horizontal serial-fraction ceiling `1 / (1 − p)`.',
    prerequisiteIds: ['ce-m7-1', 'ce-m7-6'],
    prerequisites: ['Iron Law of Performance (CE7.1)', 'Shared memory & caches (CE7.6)'],
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'CE7 · Amdahl’s Law, SIMD & Cache Coherence',
    buildDiscover: {
      title: 'Test Why 64 Cores Cannot Beat a Stubborn 10% Serial Bottleneck',
      prompt:
        'Explore the {{term:amdahls-law|Amdahl’s Law}} Parallel Speedup Lab below. Set Parallel Fraction `p = 80%` and drag Core Count `N` from `2` up to `64`: watch speedup flatten right underneath **`5.0×`**! Now nudge `p` from `90%` (`10×` ceiling) to `99%` (`100×` ceiling) to see why parallel architects obsess over shrinking the serial `1 − p` tail!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'amdahl-law',
        initialParallelFraction: 0.8,
        promptHint: 'Compare adding more cores at p = 80% vs. optimizing code to raise p from 80% to 95% at 16 cores!',
      },
      insightCallout:
        'Gene Amdahl’s 1967 insight applies to *every* hardware optimization (caches, GPUs, AI NPUs, instructions): **make the common case fast**, and remember your maximum possible speedup is bounded by the fraction you DIDN’T speed up!',
    },
    whyItWorks: {
      title: 'Amdahl’s Law + Two Orthogonal Flavors of Hardware Parallelism',
      prompt:
        'When fraction `p` of original execution time is sped up by factor `N` while fraction `(1 − p)` remains sequential, normalized new time is `(1 − p) + p / N`. Modern chips attack `p` at two complementary levels—**SIMD** (1 instruction driving 4–16 ALU lanes in lockstep) and **Multicore / SIMT** (independent cores sharing coherent caches):',
      formulaReveal: {
        equation: 'Speedup(p, N) = 1 / ((1 − p) + p / N)     |     lim_(N→∞) Speedup = 1 / (1 − p)',
        caption:
          'At p = 50%, infinite cores give at most 2× speedup; at p = 90%, at most 10×; at p = 99%, at most 100×!',
      },
      workedExample: {
        title: 'Evaluating an 8-Lane SIMD Vector Upgrade on an Image Filter',
        problem:
          'In an image-processing pipeline, `80%` (`p = 0.80`) of CPU time is spent inside pixel-brightness loops that vectorize cleanly across an `8-lane` (`256-bit AVX2` / `NEON`) **SIMD** unit (`N = 8`), while `20%` (`1 − p = 0.20`) is spent parsing file headers serially. Find the actual speedup and the theoretical infinite-lane ceiling.',
        steps: [
          {
            expression: 'New normalized time = (1 − 0.80) + (0.80 / 8) = 0.20 + 0.10 = 0.30',
            explanation: 'The parallel 80% shrinks 8× to 10%, leaving the untouched 20% header parser as TWO-THIRDS of remaining runtime!',
          },
          {
            expression: 'Actual Speedup = 1 / 0.30 = 3.33×   |   Infinite-N Ceiling = 1 / 0.20 = 5.00×',
            explanation: '8 SIMD lanes achieve 3.33× overall speedup, already two-thirds of the absolute 5.0× ceiling!',
          },
        ],
        takeaway:
          'Once `p / N` becomes smaller than `1 − p`, doubling hardware cores yields tiny diminishing returns unless you parallelize the serial bottleneck first!',
      },
      goDeeper: {
        title: 'Cache Coherence (MESI Protocol) & Why Heterogeneous Big.LITTLE Cores Win',
        formula: 'MESI Cache States:  Modified · Exclusive · Shared · Invalid   (hardware snooping keeps cores consistent!)',
        body: 'Two profound consequences follow from {{term:amdahls-law|Amdahl’s Law}}: First, when Core 0 and Core 1 both cache shared variable `counter` in their private L1 caches and Core 0 writes `counter = 5`, hardware **Cache Coherence (`MESI` snooping)** automatically invalidates Core 1’s stale copy (and warns programmers against *false sharing*—packing two independent thread counters into the same 64-byte cache line!). Second, because the `1 − p` serial phase hates slow cores while the `p` parallel phase loves many efficient cores, Apple Silicon, Intel, and ARM pair **a few giant Performance ("Big") cores** (crushing `1 − p`!) with **many compact Efficiency ("LITTLE") cores + GPU/NPU lanes** (crushing `p`!).',
        dimensionalOrEngineeringNote:
          'SIMD efficiency: One 512-bit `AVX-512` instruction fetches and decodes **1** instruction instead of **16**, slashing front-end decode energy while computing 16 `float32` operations in 1 cycle!',
      },
    },
    yourTurn: {
      title: 'Compute Exact Multicore Speedup From Amdahl’s Law',
      prompt:
        'A scientific simulation spends `75%` (`p = 0.75`) of its runtime in a matrix kernel that scales cleanly across `N = 3` processor cores, while the remaining `25%` (`1 − p = 0.25`) runs serially on 1 core. According to {{term:amdahls-law|Amdahl’s Law}}, what overall speedup `S` does the 3-core run achieve?',
      mathInput: {
        prompt: 'Enter overall speedup S:',
        correctAnswer: 2,
        tolerance: 0.02,
        unit: '×',
        hint: 'Compute new time = 0.25 + (0.75 / 3) = 0.25 + 0.25 = 0.50, then S = 1 / 0.50.',
        explanation:
          'Exactly 2.0× speedup! New time is `0.25 (serial) + 0.25 (parallel on 3 cores) = 0.50` of original runtime.',
      },
    },
    applyIt: {
      title: 'Why Heterogeneous CPUs Pair Big Performance Cores With Many Efficiency Cores',
      prompt:
        'A chip architect has a fixed silicon budget of `16` small Efficiency-core equivalents. One giant out-of-order **Performance core** uses `4` area units and runs serial code **2× faster** than an Efficiency core (`1` area unit).',
      quiz: {
        prompt: 'For real everyday workloads containing BOTH serial UI threads (`1 − p`) and parallel background/render tasks (`p`), why does **1 Big Core + 12 Efficiency Cores** beat **16 identical Efficiency Cores**?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because Amdahl’s Law says parallel cores never speed up any program.',
            isCorrect: false,
            feedback:
              'Parallel cores massively accelerate high-`p` workloads like rendering and ML—it’s the serial `1 − p` phase where tiny cores struggle!',
          },
          {
            id: 'b',
            label: 'Because the fast Big Core halves the `1 − p` serial bottleneck that 15 idle small cores cannot help with, while all cores still team up on heavy parallel `p` bursts!',
            isCorrect: true,
            feedback:
              'Modern SoC design in one sentence! Attacking `(1 − p)` with high-IPC Big cores AND `p/N` with dense E-cores/GPUs beats homogeneous designs on both snappiness and battery life.',
          },
          {
            id: 'c',
            label: 'Because Efficiency cores lack an ALU.',
            isCorrect: false,
            feedback:
              'Efficiency cores implement the exact same full ISA and ALUs—just with narrower pipelines and higher energy efficiency per watt!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Rational Functions & Horizontal Asymptotes',
        bridgeTitle: 'Amdahl’s Ceiling Is a Rational Horizontal Asymptote',
        explanation: 'Notice that S(N) = 1 / ((1 − p) + p/N) is a rational curve whose limit as N → ∞ is the horizontal asymptote y = 1 / (1 − p)!',
        targetLessonId: 'math-m5-6',
      },
    ],
  }),
];
