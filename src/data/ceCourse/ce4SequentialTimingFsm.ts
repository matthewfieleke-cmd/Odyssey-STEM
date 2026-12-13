import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_4_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-4-1',
    courseCode: 'CE4.1',
    unitId: 'ce-m4',
    title: 'Feedback Bistability & Cross-Coupled Latches',
    centralQuestion:
      'Every gate we built so far forgets its output the picosecond you let go of the input—how can pure logic gates remember a bit after the button is released?',
    observableOutcome:
      'Wiring two inverting gates in a closed feedback loop creates two stable self-reinforcing states (`Q = 0, Q̄ = 1` and `Q = 1, Q̄ = 0`), storing 1 bit of state inside an SR or gated latch.',
    interactionSummary:
      'Drive D and Clock/Enable transitions on the Memory & Clock bench to see how cross-coupled feedback locks a bit into place and holds it steady.',
    prerequisiteIds: ['ce-m1-6', 'ce-m2-5'],
    prerequisites: ['NOR/NAND gates (CE1.6)', 'De Morgan feedback reasoning (CE2.5)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE4 · Bistable Feedback & Latches',
    buildDiscover: {
      title: 'Lock a Bit Into a Self-Reinforcing Feedback Loop',
      prompt:
        'Explore the {{term:flip-flop-clock|latch / flip-flop}} element on the Memory & Clock bench below. Notice the radical topological leap from Subtopic 3: for the first time, a gate’s output wire loops BACK into an earlier gate’s input—turning stateless combinational logic into **sequential memory**!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'd-flipflop',
        initialBits: 0,
        goalDescription: 'Capture a 1 and then change D back to 0 to verify stored state Q stays 1!',
        promptHint: 'Set D = 1, trigger a capture, then flip D back to 0—watch Q refuse to budge!',
      },
      insightCallout:
        'Two NOT gates wired in a circle (`A → NOT → B → NOT → A`) form a **bistable element**: if `A = 1`, `B` becomes `0`, which holds `A = 1` forever as long as power stays on!',
    },
    whyItWorks: {
      title: 'Cross-Coupled NOR/NAND SR Latches & The Forbidden Race State',
      prompt:
        'To let us *change* that two-inverter loop on command, engineers replace the two NOT gates with two 2-input **NOR** gates driven by `Set (S)` and `Reset (R)`. Pulse `S = 1` briefly to force `Q = 1`; return `S = 0, R = 0` and feedback holds `Q` indefinitely:',
      formulaReveal: {
        equation: 'Q_next = (R + Q̄)′     and     Q̄_next = (S + Q)′     |     Hold State: S = 0, R = 0 ⇒ Q_next = Q',
        caption:
          'S=1, R=0 sets Q=1;  S=0, R=1 resets Q=0;  S=0, R=0 remembers Q;  S=1, R=1 is forbidden (forces both Q and Q̄ to 0!).',
      },
      workedExample: {
        title: 'Tracing Set → Hold → Reset on a Cross-Coupled NOR SR Latch',
        problem:
          'Starting from Q = 0, Q̄ = 1, trace the latch outputs through: (1) Set pulse `(S=1, R=0)`, (2) Release `(S=0, R=0)`, and (3) Reset pulse `(S=0, R=1)`.',
        steps: [
          {
            expression: 'Step 1 (S=1, R=0): Q̄ = NOR(1, 0) = 0  →  feeds top NOR: Q = NOR(0, 0) = 1',
            explanation: 'S = 1 forces Q̄ down to 0, which lets the top NOR pull Q up to 1.',
          },
          {
            expression: 'Step 2 (S=0, R=0): Q̄ = NOR(0, 1) = 0  and  Q = NOR(0, 0) = 1 (LATCHED!)',
            explanation: 'Even after S returns to 0, Q = 1 keeps holding Q̄ = 0, remembering the 1 indefinitely!',
          },
          {
            expression: 'Step 3 (S=0, R=1): Q = NOR(1, 0) = 0  →  Q̄ = NOR(0, 0) = 1',
            explanation: 'Pulsing R = 1 clears Q back to 0 and restores Q̄ = 1.',
          },
        ],
        takeaway:
          'Adding a Gated D front-end (`S = D·Enable, R = D′·Enable`) guarantees `S` and `R` can NEVER both equal 1 at the same time!',
      },
      goDeeper: {
        title: 'Three Equilibrium Points on the Voltage-Transfer Curve (2 Stable, 1 Unstable)',
        formula: 'V_out1 = f(V_out2),  V_out2 = f(V_out1)   ⇒   Stable: (0, V_DD), (V_DD, 0);  Unstable: (V_M, V_M)',
        body: 'Plot two CMOS inverter transfer curves mirrored against each other and they intersect at THREE points: `(0 V, VDD)`, `(VDD, 0 V)`, and right in the middle at `(V_M, V_M)` (~½ VDD). Like a marble balanced on the razor peak of a hill between two valleys, `(V_M, V_M)` is unstable—any tiny thermal voltage nudge rolls the circuit rapidly into either clean valley `0` or `1`.',
        dimensionalOrEngineeringNote:
          'Contact-bounce debouncing: Mechanical switches chatter 5–20 times over ~2 milliseconds, which a cross-coupled SR latch cleans into one crisp digital edge.',
      },
    },
    yourTurn: {
      title: 'Count Stable Memory States of K Independent Latches',
      prompt:
        'Each cross-coupled bistable latch has `2` stable states (`0` or `1`). If you line up `6` independent latches side by side on a chip, how many distinct binary states can that 6-latch bank remember while power is applied?',
      mathInput: {
        prompt: 'Enter the number of distinct states stored by 6 latches (2⁶):',
        correctAnswer: 64,
        tolerance: 0,
        unit: 'states',
        hint: 'Compute 2⁶ = 2 × 2 × 2 × 2 × 2 × 2.',
        explanation:
          '64 distinct states! Every added bistable latch doubles the sequential state space of your machine.',
      },
    },
    applyIt: {
      title: 'Why S = 1, R = 1 Is Banned in an SR NOR Latch',
      prompt:
        'In a cross-coupled NOR SR latch, an engineer accidentally asserts `S = 1` and `R = 1` simultaneously, and then drops both inputs to `(S = 0, R = 0)` at the exact same instant.',
      quiz: {
        prompt: 'What goes wrong during and immediately after `(S = 1, R = 1) → (0, 0)`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Nothing goes wrong—the latch cleanly toggles Q to ~Q.',
            isCorrect: false,
            feedback:
              'Toggling requires edge-triggered feedback (like a JK or T flip-flop); a raw SR NOR latch forces BOTH outputs low during (1,1)!',
          },
          {
            id: 'b',
            label: 'During (1,1) both Q and Q̄ are forced to 0 (violating Q̄ = NOT Q), and releasing to (0,0) triggers an unpredictable race between the two gates!',
            isCorrect: true,
            feedback:
              'Exact diagnosis! Whichever NOR gate happens to be a picosecond faster wins the race on release, or the loop briefly oscillates/lingers metastable.',
          },
          {
            id: 'c',
            label: 'A direct short circuit melts VDD to Ground.',
            isCorrect: false,
            feedback:
              'Static CMOS NOR gates never short VDD to Ground on (1,1); the bug is logical ambiguity and a timing race on release.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'RC Time Constants & Transients',
        bridgeTitle: 'Connect Gate Feedback to Capacitor Settling',
        explanation: 'Every latch transition charges tiny node capacitances through MOSFET channel resistances.',
        targetLessonId: 'ee-c-3-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-2',
    courseCode: 'CE4.2',
    unitId: 'ce-m4',
    title: 'Level-Sensitive Latches vs. Edge-Triggered D Flip-Flops',
    centralQuestion:
      'If a latch stays transparent the entire time the clock is HIGH, why doesn’t `x = x + 1` race around the loop 50 times in a single clock pulse?',
    observableOutcome:
      'Pairing a leader D latch (transparent when CLK = 0) in series with a follower D latch (transparent when CLK = 1) builds a rising-edge-triggered D flip-flop that samples D ONLY at the instant `0 → 1`.',
    interactionSummary:
      'Toggle D while CLK is steady vs. trigger rising clock edges on the D Flip-Flop bench to verify edge-only state capture.',
    prerequisiteIds: ['ce-c-4-1'],
    prerequisites: ['Bistable latches (CE4.1)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE4 · Edge-Triggered Synchronous Logic',
    buildDiscover: {
      title: 'Test Camera-Shutter Sampling on a Rising Clock Edge',
      prompt:
        'Flip `D` back and forth several times on the {{term:flip-flop-clock|D Flip-Flop}} bench below WITHOUT clicking the Clock edge: notice `Q` ignores every wiggle! Now pulse the rising `CLK ↑` edge and watch `Q` snap a crisp photograph of `D` at that exact instant.',
      widget: {
        type: 'ce-memory-clock',
        mode: 'd-flipflop',
        initialBits: 0,
        goalDescription: 'Verify that wiggling D between clock edges never alters Q; only a rising edge updates Q.',
        promptHint: 'Change D, click Pulse Clock ↑ to capture, then toggle D again while watching Q stay rock-solid.',
      },
      insightCallout:
        'A transparent latch is like an **open window** while `CLK = 1`; an edge-triggered {{term:flip-flop-clock|D flip-flop}} is like a **double airlock door** that lets exactly ONE state step through per `0 → 1` click!',
    },
    whyItWorks: {
      title: 'The Leader–Follower Airlock Inside Every D Flip-Flop',
      prompt:
        'Wire two opposite-phase gated D latches back to back: while `CLK = 0`, the **Leader** hatch is open (tracking `D`) while the **Follower** hatch is locked (holding old `Q`). At the instant `CLK` rises `0 → 1`, the Leader slams shut (freezing `D`) right as the Follower opens to output that frozen value:',
      formulaReveal: {
        equation: 'At CLK ↑ (0 → 1):  Q(t⁺) = D(t)     |     At all other times:  Q(t⁺) = Q(t)',
        caption:
          'Never can a signal race straight from D to Q and back to D within the same clock cycle!',
      },
      workedExample: {
        title: 'Why x ← x + 1 Succeeds With a D Flip-Flop Yet Fails With a Transparent Latch',
        problem:
          'An inverter feeds `D = Q′` back to input D to toggle 0 → 1 → 0 once per 10 ns clock cycle (5 ns HIGH, 5 ns LOW), where inverter + latch delay is 0.2 ns. Compare a level-high D latch against a rising-edge D flip-flop.',
        steps: [
          {
            expression: 'Transparent Latch (CLK = 1 for 5 ns): toggles every 0.2 ns → ~25 wild oscillations!',
            explanation: 'While CLK stays HIGH for 5 ns, the open window lets `Q → Q′ → D → Q` race uncontrolled around the loop.',
          },
          {
            expression: 'Rising-Edge D Flip-Flop: samples D = Q′ ONCE at CLK ↑, then locks Leader for the full 10 ns',
            explanation: 'Even though D immediately flips to the new Q′ 0.2 ns later, the closed Leader airlock blocks it until the NEXT rising edge!',
          },
        ],
        takeaway:
          'Edge-triggered flip-flops make synchronous digital design sane: time breaks cleanly into discrete `Cycle 0, Cycle 1, Cycle 2...` steps!',
      },
      goDeeper: {
        title: 'Clock Duty Cycle Independence & Why CPUs Standardized on Rising Edges',
        formula: 'State transition function:  S_(k+1) = NextStateLogic(S_k, Inputs_k)  once per rising edge',
        body: 'Because an edge-triggered D flip-flop captures data strictly at the `0 → 1` transition rather than across the high pulse width, synchronous circuits work identically whether the clock stays HIGH for 45% or 55% of the period—and even if you single-step the clock by hand at 1 Hz during lab debugging! High-performance pipelines occasionally use carefully non-overlapping two-phase pulsed latches for picosecond time-borrowing, while 99% of standard RTL compiles to rising-edge D flip-flops.',
        dimensionalOrEngineeringNote:
          'A standard static CMOS rising-edge D flip-flop takes ~24 to 28 transistors (two D latches + clock inverters).',
      },
    },
    yourTurn: {
      title: 'Trace Sequential Updates Across Four Rising Clock Edges',
      prompt:
        'A rising-edge {{term:flip-flop-clock|D flip-flop}} starts at `Q = 0`. Just before four consecutive rising `CLK ↑` edges, input `D` holds the values `1`, then `1`, then `0`, then `1` (and between edges 3 and 4, `D` briefly glitches `0 → 1 → 0 → 1`, settling on `1` well before edge 4). What is `Q` right after the 4th rising edge?',
      mathInput: {
        prompt: 'Enter Q (0 or 1) immediately after the 4th rising edge:',
        correctAnswer: 1,
        tolerance: 0,
        hint: 'Between-edge glitches are ignored by an edge-triggered flip-flop; Q simply captures D’s stable value (1) at edge 4.',
        explanation:
          'Q = 1! Across the four rising edges, Q steps `0 → 1 → 1 → 0 → 1`, completely immune to mid-cycle combinational glitches on D.',
      },
    },
    applyIt: {
      title: 'Explain the Airlock Mechanism of a Leader–Follower D Flip-Flop',
      prompt:
        'Inside a rising-edge {{term:flip-flop-clock|D flip-flop}}, the Leader latch is enabled by `CLK′` and the Follower latch is enabled by `CLK`.',
      quiz: {
        prompt: 'Why can a new change on input `D` while `CLK = 1` NEVER sneak through to output `Q` during that half-cycle?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because while CLK = 1, the Follower latch is locked shut.',
            isCorrect: false,
            feedback:
              'Actually, while `CLK = 1`, the Follower latch is transparent (passing the Leader’s frozen value to Q)—it is the LEADER latch ahead of it that is locked!',
          },
          {
            id: 'b',
            label: 'Because while CLK = 1, CLK′ = 0 locks the front Leader latch shut, blocking new D changes from reaching the Follower.',
            isCorrect: true,
            feedback:
              'Spot-on circuit trace! At `CLK = 1`, the front airlock door (`Leader`, gated by `CLK′ = 0`) is sealed tight.',
          },
          {
            id: 'c',
            label: 'Because a resistor slows D down until CLK falls.',
            isCorrect: false,
            feedback:
              'Relying on slow RC delays would break whenever clock frequency changed—complementary clock gating works at any slow or fast clock speed!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Discrete Variable Assignment Steps',
        bridgeTitle: 'Why Python’s x = x + 1 Doesn’t Loop Infinitely',
        explanation: 'Every step of a software variable trace relies on edge-triggered registers separating "old x" from "new x".',
        targetLessonId: 'cs-m1-3',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-3',
    courseCode: 'CE4.3',
    unitId: 'ce-m4',
    title: 'Multi-Bit Registers & Load-Enable Feedback',
    centralQuestion:
      'The system clock ticks billions of times a second on EVERY flip-flop—how does register R1 keep its number unchanged for 1,000 cycles until an instruction writes to R1?',
    observableOutcome:
      'Placing a 2-to-1 MUX in front of each D flip-flop (`D_ff = Load ? Data_in : Q`) lets an N-bit register share the continuous free-running system clock while updating ONLY on cycles where `Load = 1`.',
    interactionSummary:
      'Toggle 4-bit input switches and Load-Enable on the 4-bit Register bench while pulsing the clock to verify selective synchronous writes.',
    prerequisiteIds: ['ce-m4-2', 'ce-m3-5'],
    prerequisites: ['Edge-triggered D flip-flops (CE4.2)', '2-to-1 Multiplexers (CE3.5)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE4 · Parallel Registers & Synchronous Enable',
    buildDiscover: {
      title: 'Control When a 4-Bit Register Accepts New Data',
      prompt:
        'Experiment with the 4-bit {{term:register-memory|Register}} on the Memory & Clock bench below. Set a new 4-bit input value, keep `Load = 0`, and pulse the clock several times: `Q₃..Q₀` stays untouched! Now set `Load = 1` and click one rising clock edge.',
      widget: {
        type: 'ce-memory-clock',
        mode: 'register-4bit',
        initialBits: 5,
        bitWidth: 4,
        goalDescription: 'Load 1010₂ (10) on a clock edge, then turn Load = 0 and verify clock ticks preserve 1010₂.',
        promptHint: 'Why not just put an AND gate on the Clock wire? Read the insight below after testing Load!',
      },
      insightCallout:
        'Beginners try gating the Clock wire (`CLK_gated = CLK · Load`), which delays the clock edge (**clock skew**) and risks false glitch edges! Putting a {{term:multiplexer|MUX}} on the **D input** keeps every flip-flop on one clean, synchronized clock!',
    },
    whyItWorks: {
      title: 'Recirculating Feedback MUX: Clean Synchronous Design',
      prompt:
        'An N-bit {{term:register-memory|register}} lines up N {{term:flip-flop-clock|D flip-flops}} sharing one common `CLK` wire and one `Load` control wire. Each bit’s front-end 2-to-1 {{term:multiplexer|MUX}} feeds `Q` right back into `D` whenever `Load = 0`:',
      formulaReveal: {
        equation: 'Dᵢ = Load′ · Qᵢ + Load · Inᵢ     ⇒     At CLK ↑:  Q_next = Load ? In : Q',
        caption:
          'A 64-bit CPU register is simply 64 D flip-flops + 64 2-to-1 recirculating MUXes clocked in unison.',
      },
      workedExample: {
        title: 'Tracing a 4-Bit Accumulator Register Across Three Clock Cycles',
        problem:
          'Register R0 starts at `0011₂` (3). Trace R0 after three rising clock edges: Cycle 1 (`In = 1001₂, Load = 0`), Cycle 2 (`In = 1100₂, Load = 1`), Cycle 3 (`In = 0000₂, Load = 0`).',
        steps: [
          {
            expression: 'Cycle 1 ↑ (Load = 0): MUX selects old Q (0011₂) ⇒ R0 stays 0011₂ (3)',
            explanation: 'Even though In = 1001₂ sits at the input, Load = 0 recirculates 0011₂.',
          },
          {
            expression: 'Cycle 2 ↑ (Load = 1): MUX selects In (1100₂) ⇒ R0 updates to 1100₂ (12)',
            explanation: 'With Load = 1 at the rising edge, all 4 flip-flops capture 1100₂ simultaneously.',
          },
          {
            expression: 'Cycle 3 ↑ (Load = 0): MUX selects Q (1100₂) ⇒ R0 holds 1100₂ (12)',
            explanation: 'Dropping Load back to 0 locks 1100₂ safely in R0 while the data bus moves on to other work.',
          },
        ],
        takeaway:
          'Every CPU register (`PC`, `IR`, `SP`, `R0..R31`) uses this exact `Load`-enabled D-flip-flop blueprint.',
      },
      goDeeper: {
        title: 'Shift Registers (SERDES) vs. Parallel-Load Registers & Clock Gating Cells',
        formula: 'Parallel Load: Dᵢ = Inᵢ   |   Shift Right: Dᵢ = Q_(i+1)  (serial ↔ parallel conversion)',
        body: 'Wire a 4-to-1 MUX ahead of each flip-flop and one register can **Hold** (`Qᵢ`), **Parallel Load** (`Inᵢ`), **Shift Left** (`Q_(i−1)`—multiplying by 2!), or **Shift Right** (`Q_(i+1)`—dividing by 2 and serializing bytes onto single-wire USB/SPI links!). When industrial ASICs DO turn off clocks to save dynamic power, they use specialized glitch-free Integrated Clock-Gating (ICG) latch cells carefully balanced by layout tools.',
        dimensionalOrEngineeringNote:
          'CPU registers are the fastest storage in all of computing: zero address-cache miss, ~100 ps read-to-ALU access!',
      },
    },
    yourTurn: {
      title: 'Size Components for a 32-Bit Load-Enabled Register',
      prompt:
        'You design a 32-bit `Program Counter (PC)` {{term:register-memory|register}} with synchronous `Load` enable using standard {{term:flip-flop-clock|D flip-flops}} and 2-to-1 {{term:multiplexer|MUXes}}. How many individual 1-bit D flip-flops are inside that 32-bit register?',
      mathInput: {
        prompt: 'Enter the number of D flip-flops in a 32-bit register:',
        correctAnswer: 32,
        tolerance: 0,
        unit: 'flip-flops',
        hint: 'Each D flip-flop stores exactly 1 bit of the 32-bit word.',
        explanation:
          '32 D flip-flops (paired with 32 2-to-1 MUXes), all triggered on the exact same rising clock edge.',
      },
    },
    applyIt: {
      title: 'Why Naive AND-Gate Clock Gating Causes Hardware Bugs',
      prompt:
        'Instead of putting a 2-to-1 MUX on `D`, a designer wires `CLK_reg = CLK AND Load` directly into a register’s clock pin. Mid-cycle while `CLK = 1`, combinational logic briefly glitches `Load` `0 → 1 → 0`.',
      quiz: {
        prompt: 'What disastrous bug happens at the register’s clock pin during that glitch?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Nothing happens because glitches are shorter than 1 second.',
            isCorrect: false,
            feedback:
              'Silicon flip-flops react in picoseconds—a 100 ps pulse looks like a full, legitimate rising clock edge!',
          },
          {
            id: 'b',
            label: 'While CLK = 1, the Load glitch creates a fake rising edge on CLK_reg, corrupting the register mid-cycle with unsettled garbage!',
            isCorrect: true,
            feedback:
              'Textbook synchronous-design rule! Keeping `CLK` pure and putting `Load` on the D-input MUX completely eliminates false clock edges and clock skew.',
          },
          {
            id: 'c',
            label: 'The AND gate permanently latches Q to 0.',
            isCorrect: false,
            feedback:
              'An AND gate has no state of its own, so it transmits whatever value happens to sit on `D` at the moment of the spurious edge.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Program Counter & CPU Registers',
        bridgeTitle: 'Meet R0..R3, IR, and PC Inside a Live CPU',
        explanation: 'In Subtopic 6, Load-Enable signals (`RegWrite`, `IRWrite`, `PCWrite`) orchestrate every micro-step of the CPU.',
        targetLessonId: 'ce-m6-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-4',
    courseCode: 'CE4.4',
    unitId: 'ce-m4',
    title: 'Propagation Delay, Critical Path & Maximum Clock Speed',
    centralQuestion:
      'Why is my laptop processor rated at ~4 GHz instead of 400 GHz—what physical speed limit sets the fastest safe clock tick?',
    observableOutcome:
      'Between two rising clock edges, signals must emerge from the launch flip-flop (`t_clk-q`), traverse the slowest combinational chain (`t_pd,max` critical path), and arrive `t_setup` before the capture edge: `T_clk ≥ t_clk-q + t_pd,max + t_setup`.',
    interactionSummary:
      'Adjust logic-path delay, clock-to-Q, setup time, and target clock frequency on the Critical Path Timing analyzer to spot positive slack vs. timing violations.',
    prerequisiteIds: ['ce-m4-3', 'ce-m3-2'],
    prerequisites: ['Clocked registers (CE4.3)', 'Ripple-carry gate delays (CE3.2)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE4 · Static Timing Analysis & F_max',
    buildDiscover: {
      title: 'Push Clock Frequency Until the Critical Path Breaks',
      prompt:
        'Open the Critical Path Timing lab below (`timing-path` mode). Crank the target clock frequency (GHz) upward while watching **Timing Slack** (`T_clk − T_min`): see the exact moment the capture register snaps its shutter BEFORE the {{term:propagation-delay|critical path}} finishes!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'timing-path',
        promptHint: 'First raise Clock Frequency until Slack turns negative (VIOLATION!), then lower Logic Delay to restore positive Slack!',
      },
      insightCallout:
        'Speeding up a short, fast path does ZERO good for clock speed—`f_max` is dictated 100% by the **single slowest register-to-register path** on the entire chip!',
    },
    whyItWorks: {
      title: 'The Fundamental Setup Timing Inequality & F_max',
      prompt:
        'Every synchronous path launches from Register A at rising edge `k` and must be captured cleanly at Register B by rising edge `k + 1` (one period `T_clk = 1 / f` later). Three sequential delays eat into your clock budget:',
      formulaReveal: {
        equation: 'T_clk ≥ t_clk-q + t_logic,max + t_setup     ⇒     f_max = 1 / (t_clk-q + t_logic,max + t_setup)',
        caption:
          'Timing Slack = T_clk − (t_clk-q + t_logic,max + t_setup). Chip sign-off requires Slack ≥ 0 across all process/voltage/temperature corners!',
      },
      workedExample: {
        title: 'Computing Maximum Clock Frequency F_max of a Single-Cycle Datapath',
        problem:
          'Between two pipeline registers, `t_clk-q = 40 ps`, the slowest combinational ALU path takes `t_logic,max = 390 ps`, and the capture register requires `t_setup = 70 ps`. Find `T_min`, `f_max` in GHz, and the slack at `f = 1.6 GHz`.',
        steps: [
          {
            expression: 'T_min = 40 ps + 390 ps + 70 ps = 500 ps = 0.50 ns',
            explanation: 'Add launch delay, worst-case combinational propagation delay, and setup margin.',
          },
          {
            expression: 'f_max = 1 / 0.50 ns = 2.00 GHz',
            explanation: 'Since 1 / (0.5 × 10⁻⁹ s) = 2.0 × 10⁹ Hz, the chip can run up to 2.00 GHz.',
          },
          {
            expression: 'At 1.6 GHz: T_clk = 1000 / 1.6 = 625 ps  ⇒  Slack = 625 − 500 = +125 ps (SAFE)',
            explanation: '+125 ps of positive slack cushions manufacturing variation and voltage droop.',
          },
        ],
        takeaway:
          'Notice how cutting `t_logic,max` in half by inserting a pipeline register in the middle nearly DOUBLES `f_max` (Preview of Subtopic 7!).',
      },
      goDeeper: {
        title: 'Static Timing Analysis (STA), PVT Corners & Why Overclockers Use Liquid Nitrogen',
        formula: 't_gate(V_DD, T)  decreases as V_DD ↑  and decreases as Temperature T ↓ (higher carrier mobility)',
        body: 'With 10 billion gates, simulating every input vector to find the slowest path is impossible (`2¹⁰⁰⁰` states!). Instead, industrial Static Timing Analysis (STA) tools like PrimeTime model the chip as a directed acyclic graph (DAG) between flip-flops and compute longest topological paths in `O(V + E)` linear time! Because silicon electron mobility improves at cold temperatures and higher `V_DD`, extreme overclockers cool CPUs to −196 °C to shave `t_logic`—whereas production chips must pass STA at worst-case hot (105 °C), low-voltage corners.',
        dimensionalOrEngineeringNote:
          'Unit anchor: `1 GHz ↔ 1,000 ps (1 ns)` period; `2 GHz ↔ 500 ps`; `4 GHz ↔ 250 ps`—light itself travels only 7.5 cm in vacuum during one 4 GHz cycle!',
      },
    },
    yourTurn: {
      title: 'Compute F_max From Register-to-Register Delays',
      prompt:
        'A sequential stage has flip-flop clock-to-Q delay `t_clk-q = 30 ps`, {{term:propagation-delay|critical-path}} logic delay `t_logic,max = 180 ps`, and {{term:setup-hold-time|setup time}} `t_setup = 40 ps`. What is the maximum safe clock frequency `f_max` in **GHz**?',
      mathInput: {
        prompt: 'Enter f_max in GHz:',
        correctAnswer: 4,
        tolerance: 0.05,
        unit: 'GHz',
        hint: 'First sum T_min = 30 + 180 + 40 = 250 ps, then compute 1,000 ps/ns ÷ 250 ps.',
        explanation:
          'Exact! `T_min = 250 ps = 0.25 ns`, so `f_max = 1 / 0.25 ns = 4.0 GHz`.',
      },
    },
    applyIt: {
      title: 'Optimize the Right Path to Boost Clock Speed',
      prompt:
        'A processor has three parallel combinational paths between registers: Path A (`120 ps`), Path B (`410 ps`), and Path C (`260 ps`), with `t_clk-q + t_setup = 90 ps` on all registers.',
      quiz: {
        prompt: 'Which engineering optimization actually increases the chip’s maximum clock frequency `f_max`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Cut Path A in half from 120 ps down to 60 ps.',
            isCorrect: false,
            feedback:
              'Path A already had +290 ps of spare slack! Path B (`410 ps`) still limits `T_min = 500 ps` (`2.0 GHz`).',
          },
          {
            id: 'b',
            label: 'Optimize critical Path B from 410 ps down to 260 ps (reducing T_min from 500 ps to 350 ps, boosting f_max from 2.0 GHz to 2.86 GHz).',
            isCorrect: true,
            feedback:
              'Spot on! Only shortening the longest path (`max(120, 410, 260)`) reduces `T_min`—until Path B ties Path C at 260 ps!',
          },
          {
            id: 'c',
            label: 'Lower the clock period T_clk in software without changing hardware.',
            isCorrect: false,
            feedback:
              'Running faster than `f_max = 2.0 GHz` makes Slack negative on Path B, causing Register B to latch wrong bits!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'DAG Shortest & Longest Paths',
        bridgeTitle: 'Graph Algorithms Power Chip Timing Sign-Off',
        explanation: 'Static Timing Analysis finds critical paths across millions of gates using DAG traversal in O(V + E) time!',
        targetLessonId: 'cs-m6-6',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-5',
    courseCode: 'CE4.5',
    unitId: 'ce-m4',
    title: 'Setup Time, Hold Time & Synchronizer Metastability',
    centralQuestion:
      'What happens if a human button press flips right at the exact picosecond a 2 GHz clock edge clicks—and why can’t lowering clock speed fix a hold-time bug?',
    observableOutcome:
      'Flip-flops enforce `t_cd,min ≥ t_hold` (independent of clock frequency!) so fast paths never overwrite data mid-shutter, and use two-flip-flop synchronizers so asynchronous external inputs resolve metastability exponentially before entering logic.',
    interactionSummary:
      'Inspect minimum contamination paths vs. hold-time windows on the Timing Path bench to contrast frequency-dependent setup violations against frequency-independent hold violations.',
    prerequisiteIds: ['ce-m4-4', 'ce-c-4-1'],
    prerequisites: ['Setup timing & critical path (CE4.4)', 'Bistable equilibria (CE4.1)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE4 · Hold Time, Skew & Metastability',
    buildDiscover: {
      title: 'Inspect the Shutter Window: Setup Before, Hold After',
      prompt:
        'Use the Timing Path lab below (`timing-path` mode) to inspect all components of the {{term:setup-hold-time|setup and hold window}} around a rising clock edge. Ask yourself: if a wire between two flip-flops is *too fast* (`0` logic gates + clock skew), does slowing the clock down from 2 GHz to 1 MHz save it?',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'timing-path',
        promptHint: 'Compare the Setup equation (contains T_clk!) with the Hold equation (same clock edge—NO T_clk term!).',
      },
      insightCallout:
        'If a prototype chip has a **setup violation**, running it at half clock speed fixes it immediately. If a fabricated chip has a **hold violation**, it fails even at `1 Hz`—the silicon spin is dead on arrival!',
    },
    whyItWorks: {
      title: 'Same-Edge Hold Constraint & The 2-Flip-Flop Synchronizer',
      prompt:
        'At the **same** rising clock edge `k`, Register A launches *new* data (`t_ccq + t_cd,min`) while Register B must hold *old* data steady for {{term:setup-hold-time|hold time}} `t_hold`. Meanwhile, external inputs (keyboards, UART pins, another clock domain) inevitably violate `t_setup / t_hold` occasionally—landing on the latch’s unstable midpoint (**metastability**), which a **2-FF synchronizer** gives a full clock cycle to decay:',
      formulaReveal: {
        equation: 'Hold Rule: t_ccq + t_cd,min ≥ t_hold + t_skew     |     MTBF ∝ exp(t_resolve / τ) / (f_clk · f_data)',
        caption:
          'Notice T_clk does NOT appear in the Hold Rule! And giving a metastable flip-flop one extra clock cycle increases Mean Time Between Failures (MTBF) exponentially!',
      },
      workedExample: {
        title: 'Diagnosing a Shift-Register Hold Violation Caused by Clock Skew',
        problem:
          'Flip-Flop A wires directly into Flip-Flop B (`t_cd,logic = 0 ps`). Each FF has contamination clock-to-Q `t_ccq = 25 ps` and `t_hold = 20 ps`, but clock routing delays FF_B’s clock by `t_skew = 15 ps` after FF_A. Does it work, and how do you fix it?',
        steps: [
          {
            expression: 'Fastest new data arrival at FF_B: t_ccq + t_cd = 25 ps + 0 ps = 25 ps',
            explanation: 'FF_A’s output starts changing 25 ps after FF_A sees the clock.',
          },
          {
            expression: 'Required hold deadline: t_hold + t_skew = 20 ps + 15 ps = 35 ps  ⇒  25 ps < 35 ps (HOLD VIOLATION by −10 ps!)',
            explanation: 'Because FF_B’s clock arrived 15 ps late, new data overwrites D 10 ps before FF_B finishes latching the old bit!',
          },
          {
            expression: 'Fix: Insert one non-inverting buffer (t_cd = 20 ps) on D ⇒ 25 + 20 = 45 ps ≥ 35 ps (FIXED!)',
            explanation: 'Deliberately adding a tiny delay buffer fixes hold violations without hurting short-path f_max!',
          },
        ],
        takeaway:
          'Setup checks the SLOWEST path across consecutive edges; Hold checks the FASTEST path on the SAME edge!',
      },
      goDeeper: {
        title: 'Buridan’s Ass in Silicon: Why Metastability Cannot Be Eliminated, Only Bounded',
        formula: 'MTBF = exp(T_clk / τ) / (T_0 · f_clk · f_async)   (e.g., 1 FF = minutes; 2 FFs in series = >10¹⁵ years!)',
        body: 'In the 1970s, several computer crashes baffled engineers until Chaney and Molnar proved mathematically that NO physical bistable circuit can map a continuous arrival-time variable onto discrete {0, 1} in bounded time with 100% certainty. Placing two D flip-flops back-to-back (`AsyncIn → FF1 → FF2 → Core`) isolates any brief halfway voltage inside `FF1` for a full clock period `T_clk`: since `exp(T_clk / τ)` with `T_clk = 500 ps` and `τ = 12 ps` equals `e⁴¹·⁷ ≈ 1.2 × 10¹⁸`, failure drops to once in billions of years!',
        dimensionalOrEngineeringNote:
          'Clock-Domain Crossing (CDC) rule: Never fan an unsynchronized external wire directly to two different FSM flip-flops—one may read 0 while the other reads 1!',
      },
    },
    yourTurn: {
      title: 'Check Hold-Time Slack on a Fast Register-to-Register Wire',
      prompt:
        'Between two flip-flops on a balanced clock tree (`t_skew = 0 ps`), minimum clock-to-Q contamination delay is `t_ccq = 30 ps`, minimum combinational logic delay is `t_cd,min = 25 ps`, and required {{term:setup-hold-time|hold time}} is `t_hold = 20 ps`. What is the **hold slack** (`(t_ccq + t_cd,min) − t_hold`) in picoseconds?',
      mathInput: {
        prompt: 'Enter hold slack in picoseconds (ps):',
        correctAnswer: 35,
        tolerance: 0,
        unit: 'ps',
        hint: 'Compute (30 + 25) − 20.',
        explanation:
          '+35 ps of positive hold slack! New data arrives at 55 ps, safely after the 20 ps hold window closes.',
      },
    },
    applyIt: {
      title: 'Test Bench Triage: Setup Failure vs. Hold Failure',
      prompt:
        'A newly fabricated test chip fails at its rated `1.0 GHz` clock. When the lab engineer lowers the clock generator down to `100 MHz` (and even `1 MHz`!), the exact same register bit STILL captures the wrong neighbor’s value.',
      quiz: {
        prompt: 'What kind of timing bug is almost certainly happening inside the silicon?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A setup-time violation caused by an overly long ALU critical path.',
            isCorrect: false,
            feedback:
              'Slowing the clock from 1 GHz (1 ns) to 1 MHz (1,000 ns) gives 1,000× more time per cycle—any setup violation would vanish immediately!',
          },
          {
            id: 'b',
            label: 'A hold-time violation (possibly aggravated by clock skew), because hold checks happen on the SAME clock edge independent of T_clk.',
            isCorrect: true,
            feedback:
              'Classic silicon bring-up diagnosis! Because `T_clk` never enters `t_ccq + t_cd ≥ t_hold + t_skew`, lowering clock frequency cannot cure a hold violation.',
          },
          {
            id: 'c',
            label: 'Dynamic power overheating at 1 MHz.',
            isCorrect: false,
            feedback:
              'At 1 MHz, dynamic power `P = α C V² f` is 1,000× lower than at 1 GHz.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Exponential Growth & Decay',
        bridgeTitle: 'Exponential Gain Saves Synchronizers',
        explanation: 'Positive feedback inside a latch amplifies tiny voltage differences as exp(+t/τ), making 2-FF MTBF astronomical.',
        targetLessonId: 'math-m5-5',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-6',
    courseCode: 'CE4.6',
    unitId: 'ce-m4',
    title: 'Synchronous Binary Counters & Frequency Dividers',
    centralQuestion:
      'How does a quartz watch crystal vibrating at 32,768 Hz produce an exact 1-second tick—and how does a CPU’s Program Counter step cleanly through memory?',
    observableOutcome:
      'Wiring an N-bit register’s output `Q` through a `+1` incrementer back into `D` creates a synchronous binary counter cycling modulo 2ᴺ while dividing input clock frequency by `2^(k+1)` on bit `Qₖ`.',
    interactionSummary:
      'Step and run the Synchronous Counter on the Memory & Clock bench to observe modulo-2ᴺ rollover and verify how each higher bit toggles at half the rate of the bit below it.',
    prerequisiteIds: ['ce-m4-3', 'ce-c-3-5'],
    prerequisites: ['Multi-bit registers (CE4.3)', 'Modulo-2ᴺ rollover (CE3.3)'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'CE4 · Synchronous Counters & Prescalers',
    buildDiscover: {
      title: 'Step a Synchronous Counter Through Rollover & Watch Bit Frequencies',
      prompt:
        'Advance the Counter on the Memory & Clock bench below (`counter-rollover` mode). Watch `Q₀` toggle every single clock edge (`÷2`), `Q₁` toggle every 2nd edge (`÷4`), `Q₂` every 4th (`÷8`), and `Q₃` every 8th (`÷16`)—right up to rollover from `1111₂` back to `0000₂`!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'counter-rollover',
        initialBits: 13,
        bitWidth: 4,
        goalDescription: 'Step from 13 (1101₂) past 15 (1111₂) to watch clean synchronous rollover to 0000₂.',
        promptHint: 'Compare how every bit flips AT THE EXACT SAME INSTANT on `1111₂ → 0000₂` because all flip-flops share one clock!',
      },
      insightCallout:
        'Why does every wristwatch quartz crystal vibrate at **32,768 Hz** instead of 10,000 Hz? Because `32,768 = 2¹⁵`—passing it through a 15-bit binary counter outputs an exact **1.000 Hz** once-per-second pulse on `Q₁₄`!',
    },
    whyItWorks: {
      title: 'Register + Incrementer Loop & Exact Power-of-Two Frequency Division',
      prompt:
        'A **synchronous counter** feeds all {{term:flip-flop-clock|D flip-flops}} from one shared system clock, using combinational AND/XOR carry logic (`Qᵢ_next = Qᵢ ⊕ (Q₀ · Q₁ · ··· · Q_(i−1))`) so bit `i` flips if and only if all lower bits are `1`:',
      formulaReveal: {
        equation: 'Q_next = (Q + 1) mod 2ᴺ     |     f(Qₖ) = f_clk / 2ᵏ⁺¹',
        caption:
          'Q₀ divides f_clk by 2; Q₁ divides by 4; Q₂ divides by 8; an N-bit counter rolls over every 2ᴺ clock cycles.',
      },
      workedExample: {
        title: 'Designing a Modulo-10 (BCD Decade) Counter With Synchronous Clear',
        problem:
          'Digital stopwatch seconds digits must count `0, 1, 2, ..., 9` and wrap straight back to `0` on the 10th tick instead of counting to 15. How do you modify a 4-bit synchronous counter to cycle modulo 10?',
        steps: [
          {
            expression: 'Detect terminal state 9 = 1001₂:  TerminalNine = Q₃ · Q₂′ · Q₁′ · Q₀  (or Q₃ · Q₀ since 0..9 never hits >9)',
            explanation: 'An AND gate detects when the counter reaches 9 (`1001₂`).',
          },
          {
            expression: 'Feed Synchronous Clear: D = TerminalNine ? 0000₂ : (Q + 1)',
            explanation: 'On the rising clock edge after 9, the MUX loads `0000₂` cleanly—visiting exactly 10 states (0..9) and dividing clock frequency by 10!',
          },
        ],
        takeaway:
          'Hardware timers, PWM motor controllers, and the CPU’s `PC ← PC + 1` instruction fetcher are all synchronous counters with load/clear MUXes!',
      },
      goDeeper: {
        title: 'Why Synchronous Counters Beat Asynchronous Ripple Counters at High Speed',
        formula: 'Asynchronous ripple counter settle time = N · t_clk-q   vs.   Synchronous output settle = 1 · t_clk-q',
        body: 'You can build a cheap "ripple counter" by wiring `Q₀′` into the CLOCK pin of Flip-Flop 1, `Q₁′` into the clock pin of Flip-Flop 2, and so on—but during `0111₂ → 1000₂`, the outputs ripple through transient false numbers (`0111 → 0110 → 0100 → 0000 → 1000`)! Any decoder watching that bus fires false spikes, and total delay grows as `N · t_clk-q`. Clocking all flip-flops simultaneously from one master clock updates every bit in parallel after just `1 · t_clk-q`.',
        dimensionalOrEngineeringNote:
          'Look closely at formula `2^(k+1)`—in prose we write `2ᵏ⁺¹`: for a 15-stage watch divider (`k = 14`), `32,768 Hz / 2¹⁵ = 1 Hz` while sipping less than 1 microwatt from a watch battery!',
      },
    },
    yourTurn: {
      title: 'Compute Divided Clock Frequency on Counter Bit Q₃',
      prompt:
        'A `48 MHz` crystal oscillator drives a 4-bit synchronous binary counter (`Q₃ Q₂ Q₁ Q₀`). What signal frequency (in **MHz**) appears on the top bit `Q₃`?',
      mathInput: {
        prompt: 'Enter the frequency of Q₃ in MHz:',
        correctAnswer: 3,
        tolerance: 0.01,
        unit: 'MHz',
        hint: 'Q₀ is ÷2 (24 MHz), Q₁ is ÷4 (12 MHz), Q₂ is ÷8 (6 MHz), and Q₃ completes one full 0→1→0 cycle every 16 clocks (÷16).',
        explanation:
          'Spot on! `48 MHz / 16 = 3 MHz`—a 4-bit counter completes one full 16-state rollover cycle (`8` clocks LOW + `8` clocks HIGH on `Q₃`) every 16 ticks.',
      },
    },
    applyIt: {
      title: 'Predict Next State & Carry Enable in a Synchronous Counter',
      prompt:
        'In a 4-bit synchronous up-counter (`Q₃ Q₂ Q₁ Q₀`), bit `k` toggles on the next rising clock edge if and only if all lower bits `Q₀ .. Q_(k−1)` equal `1`. Right now the counter holds `0111₂` (7).',
      quiz: {
        prompt: 'On the very next rising clock edge (`0111₂ → 1000₂`), which flip-flops toggle their outputs?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Only Q₃ toggles from 0 to 1.',
            isCorrect: false,
            feedback:
              'If only Q₃ toggled while Q₂Q₁Q₀ stayed 111, the counter would jump from 7 (`0111₂`) to 15 (`1111₂`)!',
          },
          {
            id: 'b',
            label: 'All four flip-flops toggle simultaneously (Q₀, Q₁, Q₂ flip 1→0 and Q₃ flips 0→1) to output 1000₂ (8).',
            isCorrect: true,
            feedback:
              'Exact! Because Q₀=1, Q₁Q₀=11, and Q₂Q₁Q₀=111, all four stages toggle in unison on the rising clock edge.',
          },
          {
            id: 'c',
            label: 'They flip one after another separated by 1 clock cycle each.',
            isCorrect: false,
            feedback:
              'Every flip-flop shares the exact same rising clock edge, so `0111₂` transitions cleanly to `1000₂` in a single cycle!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Hardware Timers & PWM Duty Cycles',
        bridgeTitle: 'Use Counters to Dim LEDs & Spin Drone Motors',
        explanation: 'In CE8.3, comparing a fast synchronous counter against a threshold register generates precision PWM waveforms.',
        targetLessonId: 'ce-m8-3',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m4-7',
    courseCode: 'CE4.7',
    unitId: 'ce-m4',
    title: 'Hardware Finite State Machines: Moore & Mealy Controllers',
    centralQuestion:
      'How do traffic-light controllers, vending machines, and CPU control units sequence multi-step decisions without running a single line of software?',
    observableOutcome:
      'Any sequential hardware controller decomposes into three clean blocks—a K-bit State Register (`Q`) plus Next-State combinational logic (`Q_next = δ(Q, In)`) and Output logic (`Out = λ(Q)` for Moore, or `λ(Q, In)` for Mealy).',
    interactionSummary:
      'Use the 4-bit State Register bench to step state encodings across clock cycles and trace how combinational next-state logic steers hardware state transitions.',
    prerequisiteIds: ['ce-m4-3', 'ce-m2-7'],
    prerequisites: ['Multi-bit state registers (CE4.3)', 'Combinational K-map synthesis (CE2.7)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE4 · Moore & Mealy Finite State Machines',
    buildDiscover: {
      title: 'Step State Encodings Inside a Clocked State Register',
      prompt:
        'Explore how a multi-bit {{term:register-memory|State Register}} holds the current state code `S₁S₀` (`00 = Green, 01 = Yellow, 10 = Red`) on the Memory & Clock bench below. Every rising clock edge loads `S_next` computed by combinational gates from `(S_current, Sensors)`—forming a complete {{term:finite-state-controller|Hardware Finite State Machine (FSM)}}!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'register-4bit',
        initialBits: 0,
        bitWidth: 4,
        goalDescription: 'Practice stepping state codes 0000 → 0001 → 0010 → 0000 across rising clock edges.',
        promptHint: 'Notice: the Register ONLY remembers which state you are in; pure combinational gates compute which state comes next!',
      },
      insightCallout:
        'A CPU’s `FETCH → DECODE → EXECUTE` control brain IS a {{term:finite-state-controller|hardware FSM}}—proving you do NOT need a smaller computer inside a computer to control it!',
    },
    whyItWorks: {
      title: 'State Encoding & Moore vs. Mealy Output Tradeoffs',
      prompt:
        'To build an M-state {{term:finite-state-controller|FSM}}, pick a binary encoding (`K = ⌈log₂ M⌉` flip-flops, or **one-hot** `M` flip-flops for fast FPGA logic), write the State Transition Table `(CurrentState, Input) → NextState`, and synthesize Next-State + Output gates with K-maps:',
      formulaReveal: {
        equation: 'S_(t+1) = δ(S_t, X_t)     |     Moore: Y_t = λ(S_t)     vs.     Mealy: Y_t = λ(S_t, X_t)',
        caption:
          'Moore outputs depend ONLY on the clocked state register (glitch-free & synchronous); Mealy outputs also read live inputs (reacting 1 cycle sooner, but sensitive to input glitches).',
      },
      workedExample: {
        title: 'Synthesizing Next-State Equations for a "11" Serial Bit-Pattern Detector (Moore FSM)',
        problem:
          'Design a Moore FSM watching serial input bit `X` once per clock to output `Unlock = 1` whenever two consecutive `1`s arrive (`States: S₀=Saw0 [00₂], S₁=SawOne1 [01₂], S₂=SawTwo1s [10₂]`).',
        steps: [
          {
            expression: 'Transitions: From S₀(00): X=0→00, X=1→01  |  From S₁(01): X=0→00, X=1→10  |  From S₂(10): X=0→00, X=1→10',
            explanation: 'Any 0 resets immediately to S₀(00); seeing 1 advances S₀ → S₁ → S₂ and stays in S₂ on extra 1s.',
          },
          {
            expression: 'Next-state logic (with 11₂ don’t-care):  D₁ = X · (Q₁ + Q₀),   D₀ = X · Q₁′ · Q₀′',
            explanation: 'Minimizing the transition table yields two tiny AND/OR gates feeding flip-flops Q₁ and Q₀!',
          },
          {
            expression: 'Moore output logic:  Unlock = Q₁',
            explanation: 'Because only S₂ (`10₂`) has Q₁ = 1, Unlock wires straight to Q₁ with zero extra output gates!',
          },
        ],
        takeaway:
          'Every protocol parser (USB, Ethernet, PCIe), vending machine, and cache controller follows this exact 4-step FSM synthesis recipe.',
      },
      goDeeper: {
        title: 'Dense Binary State Encoding vs. One-Hot State Encoding in FPGAs',
        formula: 'Binary encoding: ⌈log₂ M⌉ flip-flops   vs.   One-Hot encoding: M flip-flops (e.g., 0001, 0010, 0100, 1000)',
        body: 'Suppose an FSM has `M = 16` states. **Binary encoding** uses just `4` flip-flops (`0000₂ .. 1111₂`), minimizing register area on custom ASICs, but decoding each state requires 4-input logic. **One-hot encoding** dedicates `16` flip-flops so exactly one flip-flop is `1` per state (`S₅ ↔ Q₅ = 1`): testing "am I in state 5?" requires ZERO gates (just wire `Q₅`!), letting flip-flop-rich FPGAs hit significantly higher `f_max` clock speeds!',
        dimensionalOrEngineeringNote:
          'Safety-critical aerospace FSMs explicitly route unused binary states (like `11₂` in a 3-state machine) back to `Reset (00₂)` so a radiation bit-flip never traps the controller in a phantom state!',
      },
    },
    yourTurn: {
      title: 'Compare Binary vs. One-Hot Flip-Flop Counts',
      prompt:
        'A DDR memory controller {{term:finite-state-controller|FSM}} has `9` distinct control states. What is the **minimum** number of D flip-flops needed to encode all 9 states using compact binary encoding (`2ᴷ ≥ 9`)?',
      mathInput: {
        prompt: 'Enter minimum flip-flops K so 2ᴷ ≥ 9:',
        correctAnswer: 4,
        tolerance: 0,
        unit: 'flip-flops',
        hint: '3 flip-flops only hold 2³ = 8 states; 4 flip-flops hold 2⁴ = 16 states.',
        explanation:
          '4 flip-flops! `2³ = 8 < 9 ≤ 16 = 2⁴` (with 7 leftover state codes safely routed back to Idle).',
      },
    },
    applyIt: {
      title: 'Choose Moore vs. Mealy for a Glitch-Sensitive Actuator',
      prompt:
        'An FSM output wire drives an asynchronous `WriteEnable` pulse on an external chip where even a 2-nanosecond combinational glitch on `WriteEnable` would overwrite memory.',
      quiz: {
        prompt: 'Why should the engineer design `WriteEnable` as a **Moore** output (or registered output) rather than an unregistered **Mealy** output?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because Moore machines never require a clock signal.',
            isCorrect: false,
            feedback:
              'Both Moore and Mealy hardware FSMs use a clocked state register!',
          },
          {
            id: 'b',
            label: 'Because Moore outputs depend solely on the clocked State Register Q_t, isolating them from mid-cycle input glitches on X_t.',
            isCorrect: true,
            feedback:
              'Spot-on hardware architecture! Mealy outputs (`λ(Q_t, X_t)`) let noisy transitions on `X_t` Combinational-feed straight through to the output pin.',
          },
          {
            id: 'c',
            label: 'Because Mealy machines always require twice as many states as Moore machines.',
            isCorrect: false,
            feedback:
              'Actually it is the reverse: Mealy machines often use FEWER states than Moore machines, trading glitch immunity for 1-cycle-earlier response.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Automata & Regular Languages',
        bridgeTitle: 'Same Finite Automaton in Theory & Silicon',
        explanation: 'Your hardware FSM in CE4.7 is the exact physical twin of the Deterministic Finite Automaton (DFA) in CS7.5!',
        targetLessonId: 'cs-m7-5',
      },
    ],
  }),
];
