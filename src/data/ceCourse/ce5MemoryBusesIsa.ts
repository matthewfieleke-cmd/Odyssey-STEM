import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_5_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-m5-1',
    courseCode: 'CE5.1',
    unitId: 'ce-m5',
    title: 'Addressed Memory Arrays (2ᴬ × W RAM): Wordlines & Read/Write',
    centralQuestion:
      'One register stores 1 number—how do you organize millions of bit cells into a numbered grid where any slot can be read or overwritten in a single cycle?',
    observableOutcome:
      'An A-bit address decoder drives 2ᴬ horizontal wordlines across W vertical bitlines, creating a 2ᴬ × W Random-Access Memory whose access time is independent of address location.',
    interactionSummary:
      'Select 3-bit addresses (0..7), toggle 8-bit data bytes, and pulse Write/Read on the 8×8 RAM bench to inspect live wordline selection.',
    prerequisiteIds: ['ce-m4-3', 'ce-m3-6'],
    prerequisites: ['Load-enabled registers (CE4.3)', 'One-hot binary decoders (CE3.6)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · Addressable RAM Organization',
    buildDiscover: {
      title: 'Read and Write Numbered Slots on a Live 8×8 RAM Grid',
      prompt:
        'Explore the `8 × 8` {{term:register-memory|RAM array}} (`A = 3` address bits → `2³ = 8` rows of `W = 8`-bit bytes) below. Choose an address (`000₂ .. 111₂`), enter a byte, click **Write**, then jump to any other address to verify **random access**—slot 7 is just as fast to reach as slot 0!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'ram-8x8',
        initialBits: 42,
        goalDescription: 'Write distinct bytes into addresses 2 and 6, then read both back.',
        promptHint: 'Watch how the 3-to-8 address decoder wakes up ONLY the selected horizontal wordline during Read or Write!',
      },
      insightCallout:
        'Never confuse **Address** (which mailbox number, `0..7`) with **Data** (what 8-bit letter sits inside that mailbox): `Mem[5] = 0` means mailbox #5 is full of the number zero!',
    },
    whyItWorks: {
      title: 'Address Width Sets Row Count (2ᴬ); Word Width Sets Column Count (W)',
      prompt:
        'A `2ᴬ × W` {{term:register-memory|RAM}} combines an `A-to-2ᴬ` one-hot decoder with `2ᴬ` rows of `W` storage cells sharing `W` vertical {{term:sram-dram|bitlines}}. Adding just **1 extra wire** to the address bus **doubles** total memory capacity:',
      formulaReveal: {
        equation: 'Total Bits = 2ᴬ × W     |     Total Bytes = 2ᴬ × (W / 8)',
        caption:
          'A = 10, W = 8 → 1 KiB;  A = 20, W = 8 → 1 MiB;  A = 30, W = 8 → 1 GiB;  A = 34, W = 8 → 16 GiB!',
      },
      workedExample: {
        title: 'Sizing Address and Data Pins on a 64 KiB Microcontroller SRAM Block',
        problem:
          'An embedded Cortex-M microcontroller integrates a 64 KiB (`65,536`-byte) SRAM organized as `16,384` words of `32` bits (`4` bytes per word). How many word-address wires `A` and data wires `W` enter the SRAM macro?',
        steps: [
          {
            expression: 'Data bus width: W = 32 bits (4 bytes read or written in parallel)',
            explanation: 'Each read or write transfers a full 32-bit word across 32 vertical bitlines.',
          },
          {
            expression: 'Word count: 65,536 bytes ÷ 4 bytes/word = 16,384 words = 2¹⁴',
            explanation: 'Since 2¹⁰ = 1,024, 16 × 1,024 = 2⁴ × 2¹⁰ = 2¹⁴.',
          },
          {
            expression: 'Address bus width: A = 14 word-address wires (plus 4 byte-enable strobes)',
            explanation: 'Just 14 address wires select any 32-bit word out of 16,384!',
          },
        ],
        takeaway:
          'Exponential decoder scaling (`2ᴬ`) is why 34 thin copper traces on a motherboard can pinpoint 17 billion individual bytes!',
      },
      goDeeper: {
        title: 'Differential Bitlines & Sense Amplifiers Inside Real Memory Arrays',
        formula: 'ΔV_bitline ≈ 50–100 mV  →  Cross-coupled Sense Amp snaps to full V_DD in ~150 ps',
        body: 'In a tall memory column shared by 512 or 1,024 cells, the vertical bitline wire has huge capacitance compared to one tiny memory cell! Waiting for a microscopic cell transistor to discharge that entire wire from `1.0 V` all the way to `0 V` would take nanoseconds. Instead, RAM columns run **paired differential bitlines (`BL` and `BL̄`)** precharged to identical voltage: as soon as the selected cell nudges `BL` down by just ~80 mV relative to `BL̄`, a bistable **Sense Amplifier** at the bottom snaps the pair rail-to-rail!',
        dimensionalOrEngineeringNote:
          'Why "Random-Access"? In the 1950s, magnetic tape required winding past slots 0..998 sequentially (`O(N)`) to reach slot 999, whereas matrix RAM reaches any address in constant `O(1)` time.',
      },
    },
    yourTurn: {
      title: 'Calculate Capacity of a 12-Address-Bit Byte-Wide RAM',
      prompt:
        'A retro game console cartridge contains an SRAM chip with `A = 12` address pins (`A₁₁..A₀`) and an `8-bit` (`1-byte`) data bus. How many **bytes** does that SRAM chip hold in total?',
      mathInput: {
        prompt: 'Enter total capacity in bytes (2¹²):',
        correctAnswer: 4096,
        tolerance: 0,
        unit: 'bytes',
        hint: '2¹⁰ = 1,024 bytes (1 KiB); double twice for 2¹¹ = 2,048 and 2¹² = 4,096.',
        explanation:
          '4,096 bytes (4 KiB)! Every additional address pin doubles capacity (`A=13 → 8,192`, `A=14 → 16,384`).',
      },
    },
    applyIt: {
      title: 'Distinguish Address Wire Changes From Data Wire Changes',
      prompt:
        'A hardware designer upgrades a memory module from `16 MiB` (`2²⁴ × 8`) to `64 MiB` (`2²⁶ × 8`), keeping the data width at `8` bits per address.',
      quiz: {
        prompt: 'How many extra **address** pins and **data** pins are required for this 4× capacity upgrade?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '4× as many address pins (from 24 up to 96 address pins) and 0 extra data pins.',
            isCorrect: false,
            feedback:
              '96 address pins would address `2⁹⁶` bytes—more bytes than atoms in the solar system! Each single address pin doubles capacity.',
          },
          {
            id: 'b',
            label: 'Just 2 extra address pins (from 24 to 26, since 2² = 4×) and 0 extra data pins.',
            isCorrect: true,
            feedback:
              'Spot on! `2²⁶ = 4 × 2²⁴`, so adding just 2 address wires quadruples addressable rows while the 8-bit data bus stays unchanged.',
          },
          {
            id: 'c',
            label: '0 extra address pins and 24 extra data pins.',
            isCorrect: false,
            feedback:
              'Widening data to 32 bits (`2²⁴ × 32`) would transfer 4 bytes at once, whereas `2²⁶ × 8` keeps 8-bit data words across 4× as many addresses.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'O(1) Array Indexing & Hash Buckets',
        bridgeTitle: 'Physical Wordlines Give Arrays O(1) Lookup',
        explanation: 'Python list indexing `arr[i]` runs in O(1) time precisely because this hardware decoder jumps straight to `base + i`!',
        targetLessonId: 'cs-c-3-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-2',
    courseCode: 'CE5.2',
    unitId: 'ce-m5',
    title: 'Inside 6T SRAM vs. 1T1C DRAM & Non-Volatile Flash',
    centralQuestion:
      'If CPU cache SRAM is 50× faster than main DRAM, why doesn’t Apple or Intel build all 16 GB of laptop memory out of SRAM?',
    observableOutcome:
      '6-transistor SRAM uses bistable cross-coupled inverters for sub-nanosecond speed at bulky cell area, 1-transistor-1-capacitor DRAM packs ~10× denser main memory at the cost of destructive reads and 64 ms refresh, and floating-gate Flash retains bits without power.',
    interactionSummary:
      'Inspect addressed RAM cells on the Memory & Clock bench while comparing the physical cell tradeoffs that split computing into L1/L2 SRAM, DDR5 DRAM, and NVMe NAND Flash.',
    prerequisiteIds: ['ce-m5-1', 'ce-c-4-1'],
    prerequisites: ['Addressed RAM arrays (CE5.1)', 'Cross-coupled bistable latches (CE4.1)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · Physical Memory Technologies',
    buildDiscover: {
      title: 'Compare How Bits Physically Live Inside SRAM, DRAM & Flash',
      prompt:
        'Interact with the addressed memory cells on the **8-Slot × 8-Bit Addressable RAM** bench below. As you read and write bytes, compare the two rival silicon cell inventions behind {{term:sram-dram|SRAM vs. DRAM}}: **6 transistors** locked in an active feedback loop (SRAM) versus **1 tiny capacitor bucket** gated by **1 transistor** (DRAM)!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'ram-8x8',
        initialBits: 170,
        goalDescription: 'Write alternating bit patterns (0xAA = 1010_1010₂) and inspect wordline/bitline access.',
        promptHint: 'Ask: what happens to a tiny DRAM capacitor when you share its charge onto a long vertical bitline during a Read?',
      },
      insightCallout:
        'Reading a {{term:sram-dram|1T1C DRAM}} cell **destroys** its stored charge! Every single DRAM read must immediately write the amplified bit BACK into the cell—plus refresh every row ~16 times per second before charge leaks away!',
    },
    whyItWorks: {
      title: 'The Fundamental Density–Speed–Volatility Triangle',
      prompt:
        'No single physical device wins speed, density, endurance, AND non-volatility simultaneously—so every computer layers three specialized silicon technologies into a {{term:register-memory|memory hierarchy}}:',
      formulaReveal: {
        equation: '6T SRAM: ~0.5–2 ns (no refresh)   |   1T1C DRAM: ~50–80 ns (t_refresh ≤ 64 ms)   |   NAND Flash: ~25–80 μs (non-volatile)',
        caption:
          '16 GiB of 6T SRAM would require ~820 billion transistors—bigger and pricier than an entire GPU!',
      },
      workedExample: {
        title: 'Comparing Transistor Budget & Refresh Overhead for 16 GiB of Memory',
        problem:
          'Compare the transistor count required to build `16 GiB` (`16 × 2³⁰ ≈ 1.718 × 10¹⁰` bytes = `1.374 × 10¹¹` bits) out of 6T SRAM versus 1T1C DRAM.',
        steps: [
          {
            expression: '16 GiB in 1T1C DRAM: 1.374 × 10¹¹ bits × 1 transistor/bit ≈ 137.4 billion transistors + trench capacitors',
            explanation: 'Fits cleanly across a handful of compact DDR5 / LPDDR5X chips costing ~$40.',
          },
          {
            expression: '16 GiB in 6T SRAM: 1.374 × 10¹¹ bits × 6 transistors/bit ≈ 824.6 billion transistors!',
            explanation: 'Including wider SRAM routing rules (~8–12× area per bit), 16 GiB of SRAM would span multiple reticle-limit dies costing thousands of dollars!',
          },
        ],
        takeaway:
          'Computers get BOTH SRAM speed and DRAM capacity by keeping hot working sets in megabytes of on-chip SRAM cache backed by gigabytes of DRAM (Subtopic 7!).',
      },
      goDeeper: {
        title: 'Destructive Charge Sharing in DRAM & Quantum Tunneling in 3D NAND Flash',
        formula: 'V_sense = V_precharge + (C_cell / (C_cell + C_bitline)) · (V_cell − V_precharge)',
        body: 'Robert Dennard invented the 1T1C DRAM cell in 1966: opening the access transistor shares `C_cell ≈ 15 fF` with `C_bitline ≈ 150 fF`, deflecting bitline voltage by less than `100 mV` while draining the cell—so the sense amplifier automatically restores full rail charge (`Row Activation + Precharge`). Meanwhile, SSD **3D NAND Flash** traps electrons via Fowler–Nordheim quantum tunneling inside an insulated charge-trap layer stacked >200 layers tall, holding data for years with zero battery power (at the cost of finite ~3,000–10,000 block erase cycles).',
        dimensionalOrEngineeringNote:
          'DRAM refresh typically steals only ~2–4% of total memory bus bandwidth (`8,192` refresh commands spread across every `64 ms` window).',
      },
    },
    yourTurn: {
      title: 'Compare Transistor Ratio Between 6T SRAM and 1T1C DRAM',
      prompt:
        'A CPU designer allocates silicon budget for a `1 MiB` (`8,388,608` bits) on-chip L2 cache using standard **6T** {{term:sram-dram|SRAM}} cells instead of **1T1C** DRAM cells. How many times MORE transistors per bit does 6T SRAM use compared to 1T1C DRAM?',
      mathInput: {
        prompt: 'Enter the transistor-per-bit ratio (6T SRAM ÷ 1T DRAM):',
        correctAnswer: 6,
        tolerance: 0,
        unit: '×',
        hint: 'A standard SRAM cell uses 6 MOSFETs (2 cross-coupled CMOS inverters + 2 wordline access NMOS) vs. 1 access MOSFET in DRAM.',
        explanation:
          '6× as many transistors per bit ( ~50.3 million MOSFETs for just 1 MiB of SRAM!), which buys sub-nanosecond access with zero refresh pauses.',
      },
    },
    applyIt: {
      title: 'Match Each Memory Layer to Its Physical Mechanism',
      prompt:
        'You unplug your desktop computer completely from the wall outlet for a month, then plug it back in and press Power.',
      quiz: {
        prompt: 'Why are your saved photos still intact on the SSD while your open RAM variables and CPU caches started empty?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because SSDs contain a hidden coin-cell battery that refreshes DRAM every 64 ms.',
            isCorrect: false,
            feedback:
              'Consumer NVMe SSDs need zero battery power on the shelf—their bits are stored non-volatilely!',
          },
          {
            id: 'b',
            label: 'Because NAND Flash traps electrons inside an insulated quantum-tunneling gate (non-volatile), whereas SRAM feedback loops and DRAM capacitors lose charge without VDD.',
            isCorrect: true,
            feedback:
              'Exact physical distinction! Volatile SRAM and DRAM trade persistence for trillions-of-cycles endurance and nanosecond speed, while non-volatile Flash holds trapped charge without power.',
          },
          {
            id: 'c',
            label: 'Because SRAM is non-volatile and only DRAM forgets when unplugged.',
            isCorrect: false,
            feedback:
              'Both 6T SRAM and 1T1C DRAM are **volatile**—the word "Static" in SRAM only means it needs no periodic refresh *while power stays ON*!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Capacitors & Electric Fields',
        bridgeTitle: 'Every DRAM Bit Is a Microscopic Capacitor',
        explanation: 'DRAM stores 1s and 0s as electric field energy ½CV² inside deep cylindrical silicon trenches.',
        targetLessonId: 'ee-c-3-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-3',
    courseCode: 'CE5.3',
    unitId: 'ce-m5',
    title: 'Shared Buses, Tri-State Drivers (Hi-Z) & Multi-Port Register Files',
    centralQuestion:
      'If two gates connect to the same copper wire and one drives HIGH (3.3 V) while the other drives LOW (0 V), the chip shorts out—so how can 16 modules share one data bus safely?',
    observableOutcome:
      'Tri-state buffers add a third High-Impedance (`Hi-Z`, electrically disconnected) state alongside `0` and `1` for shared buses, while CPU Register Files combine decoded write enables with dual MUX read ports (`rs1`, `rs2`) to feed two ALU operands simultaneously.',
    interactionSummary:
      'Use the selector Compute Probe to compare multiplexed point-to-point routing inside chips against shared bus arbitration rules.',
    prerequisiteIds: ['ce-m5-1', 'ce-m3-5', 'ce-m3-6'],
    prerequisites: ['RAM bitlines (CE5.1)', 'Multiplexers (CE3.5)', 'One-hot decoders (CE3.6)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · Bus Architecture & Register Files',
    buildDiscover: {
      title: 'Arbitrate Who Drives a Shared Wire Without Contention',
      prompt:
        'Test channel selection on the **2-to-1 Multiplexer** Compute Probe below. Compare the two ways hardware lets multiple units talk over one wire: (1) inside a CPU core, a **{{term:multiplexer|MUX}}** picks one talker cleanly; (2) across external pins (like I²C, SPI, or RAM data pins), **{{term:tri-state-bus|tri-state buffers}}** disconnect idle talkers into **High-Impedance (`Hi-Z`)**!',
      widget: {
        type: 'ce-compute-probe',
        mode: 'mux-2to1',
        initialA: 1,
        initialB: 0,
        initialSel: 1,
        goalDescription: 'Observe clean single-winner selection and contrast against two drivers fighting on one wire.',
        promptHint: 'Remember: `Hi-Z` is NOT a third logic number—it means "both pull-up PMOS and pull-down NMOS are turned OFF (open switch)!"',
      },
      insightCallout:
        '**Bus contention** (`Driver A = 1` fighting `Driver B = 0` on the same wire) creates a direct PMOS-to-NMOS short circuit from VDD to Ground, heating the chip and leaving an invalid ~1.6 V voltage in the forbidden zone!',
    },
    whyItWorks: {
      title: 'Tri-State Bus Invariant vs. Multi-Port CPU Register Files',
      prompt:
        'On a shared {{term:tri-state-bus|tri-state bus}}, a one-hot decoder guarantees **at most ONE** `OutputEnable` is `1` per cycle. Meanwhile, inside a CPU’s **Register File**, instructions like `ADD R1, R2, R3` must read **TWO** registers (`R2` and `R3`) and write **ONE** register (`R1`) in the **same clock cycle**!',
      formulaReveal: {
        equation: 'Tri-State: Out = OE ? Data : Hi-Z  (∑ OEᵢ ≤ 1)     |     RegFile: 2 Read MUXes + 1 Write Decoder',
        caption:
          'Two independent read MUX trees let `ADD R1, R2, R2` or `ADD R1, R2, R3` fetch both ALU operands in parallel in ~150 ps!',
      },
      workedExample: {
        title: 'Tracing Simultaneous Dual-Read + Single-Write in a 4-Register File',
        problem:
          'A CPU has four 8-bit registers `R0=10, R1=20, R2=30, R3=40` and executes `ADD R1, R2, R3` (`R1 ← R2 + R3`). Trace the two read ports during the cycle and the write port at the rising clock edge.',
        steps: [
          {
            expression: 'Combinational Read Port A (Select = 10₂ → R2): outputs 30 into ALU_A',
            explanation: 'Read MUX A immediately steers R2’s 8 wires to ALU input A without needing a clock edge.',
          },
          {
            expression: 'Combinational Read Port B (Select = 11₂ → R3): outputs 40 into ALU_B  ⇒  ALU computes 70',
            explanation: 'Simultaneously, Read MUX B steers R3 (40) to ALU input B, so the ALU outputs 30 + 40 = 70.',
          },
          {
            expression: 'Rising Clock Edge (RegWrite = 1, WriteAddr = 01₂): Decoder sets Load₁ = 1 ⇒ R1 ← 70',
            explanation: 'Only R1’s Load-Enable is 1 at CLK ↑, updating R1 to 70 while R0, R2, and R3 stay untouched!',
          },
        ],
        takeaway:
          'Reads from a Register File are **combinational** (instant via MUXes); writes are **synchronous** (edge-triggered via decoder + Load)!',
      },
      goDeeper: {
        title: 'Why On-Chip Silicon Abandoned Internal Tri-State Buses for MUX Fabrics',
        formula: 'External PCB pins: Tri-state saves package pins   |   Internal VLSI: MUXes avoid floating Hi-Z capacitance & contention',
        body: 'In 1980s microprocessors, internal buses used tri-state drivers to save metal routing tracks. Today, modern chips boast 12 to 18 layers of copper interconnect above the transistors! Chip architects now ban internal tri-state buses in favor of explicit **multiplexer fabrics** and point-to-point AXI/NoC links: MUXes can never suffer accidental shoot-through short circuits during power-up, never leave wires floating in `Hi-Z`, and are 100% analyzable by Static Timing Analysis.',
        dimensionalOrEngineeringNote:
          'External bidirectional pins (like DDR5 DQ data lines and USB/I²C pins) still rely on tri-state / open-drain transceivers because package pins are scarce!',
      },
    },
    yourTurn: {
      title: 'Count Wires Saved by Sharing an External Data Bus',
      prompt:
        'Suppose `8` peripheral sensor chips on a circuit board each produce a `16-bit` reading for a microcontroller. Wiring separate 16-bit point-to-point buses from all 8 sensors would take `8 × 16 = 128` data traces. Using {{term:tri-state-bus|tri-state}} outputs onto ONE shared 16-bit data bus (selected by existing chip-select lines), how many data traces are saved?',
      mathInput: {
        prompt: 'Enter the number of PCB data traces saved (128 − 16):',
        correctAnswer: 112,
        tolerance: 0,
        unit: 'traces',
        hint: 'Subtract the 16 shared data traces from the 128 separate point-to-point traces.',
        explanation:
          '112 copper traces saved! All 8 chips share the same 16 wires cleanly as long as 7 sit in Hi-Z while 1 speaks.',
      },
    },
    applyIt: {
      title: 'Diagnose Bus Contention vs. Floating Bus',
      prompt:
        'On a shared 8-bit {{term:tri-state-bus|tri-state bus}}, Module A’s `OutputEnable_A` and Module B’s `OutputEnable_B` are accidentally both set to `1` during the same clock cycle while Module A outputs `0xFF` and Module B outputs `0x00`.',
      quiz: {
        prompt: 'What physically happens on those 8 shared copper wires?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The bus cleanly computes the bitwise OR (0xFF) with zero extra current.',
            isCorrect: false,
            feedback:
              'Push-pull CMOS drivers do NOT act like peaceful OR gates—Module A’s PMOS pulls strongly to VDD while Module B’s NMOS pulls strongly to Ground!',
          },
          {
            id: 'b',
            label: 'Bus contention! Module A’s pull-up transistors fight Module B’s pull-down transistors directly from VDD to Ground, spiking current and producing indeterminate voltages.',
            isCorrect: true,
            feedback:
              'Exact hardware failure mode! One-hot arbitration (`∑ OEᵢ ≤ 1`) is mandatory on every push-pull tri-state bus.',
          },
          {
            id: 'c',
            label: 'Both drivers automatically enter High-Impedance (Hi-Z) to protect themselves.',
            isCorrect: false,
            feedback:
              'Standard CMOS output stages have no automatic contention detector—they fight until enable logic changes or drivers degrade.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Single-Cycle CPU Datapath',
        bridgeTitle: 'Wire Your Register File Directly Into the ALU',
        explanation: 'In CE6.1, this exact 2-read / 1-write Register File forms the central hub of our working processor.',
        targetLessonId: 'ce-m6-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-4',
    courseCode: 'CE5.4',
    unitId: 'ce-m5',
    title: 'The Von Neumann Stored-Program Architecture',
    centralQuestion:
      'Early 1940s computers took three days of unplugging hundreds of patch cables just to switch from artillery math to weather math—what single idea made computers general-purpose?',
    observableOutcome:
      'Encoding instructions as binary numbers stored in the exact same addressable memory as data lets one fixed CPU hardware circuit become a calculator, flight controller, or web browser simply by loading new bytes into RAM.',
    interactionSummary:
      'Step through a stored binary program in RAM on the CPU Stepper bench to see the Program Counter fetch instructions as ordinary numbers from memory.',
    prerequisiteIds: ['ce-m5-1', 'ce-m4-7', 'ce-m3-7'],
    prerequisites: ['Addressable RAM (CE5.1)', 'Hardware FSMs (CE4.7)', 'ALU operations (CE3.7)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · Stored-Program Concept & Von Neumann vs. Harvard',
    buildDiscover: {
      title: 'Watch Memory Hold Both Instructions and Data as Plain Bytes',
      prompt:
        'Open the CPU Stepper bench below (**Single-Stepping Addition** program). Look at the Instruction Memory panel before stepping: instructions sit at numbered slots (`0, 1, 2...`) as ordinary {{term:binary|binary}} numbers! Click **Next Micro-Step** to see the **Program Counter (`PC`)** fetch slot 0 into the **Instruction Register (`IR`)**—demonstrating the {{term:von-neumann-isa|Von Neumann stored-program}} breakthrough!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'single-add',
        goalDescription: 'Step through FETCH → DECODE → EXECUTE and notice that RAM holds the program itself!',
        promptHint: 'Ask: how does RAM tell an instruction byte apart from a data byte? (Hint: it doesn’t—only WHICH cycle fetches it decides!)',
      },
      insightCallout:
        'Inside RAM, the byte `0x15` could mean the integer `21`, the ASCII code `NAK`, OR a machine instruction—hardware treats it as an **instruction** when addressed by `PC` during `FETCH`, and as **data** when addressed during `LOAD/STORE`!',
    },
    whyItWorks: {
      title: 'Code === Data: Why Compilers, Operating Systems & Bootloaders Exist',
      prompt:
        'Articulated by Alan Turing (Universal Machine, 1936) and John von Neumann, J. Presper Eckert, and John Mauchly (EDVAC report, 1945), the {{term:von-neumann-isa|stored-program architecture}} unites five subsystems—**ALU, Control Unit, Registers (`PC, IR`), Memory, and I/O**—and makes **programs manipulable as data** (so a compiler outputs bytes into RAM, and the CPU immediately jumps `PC` there to run them!):',
      formulaReveal: {
        equation: 'IR ← Mem[PC]     (Instruction Fetch)     vs.     Reg ← Mem[Addr]     (Data Load)',
        caption:
          'Unified Von Neumann memory shares one address space; split Harvard caches separate Instruction Fetch from Data Load/Store so both happen in the same cycle!',
      },
      workedExample: {
        title: 'Comparing Von Neumann Bottleneck Cycles vs. Split Harvard Fetch+Load',
        problem:
          'Suppose a CPU executes `100` instructions, and `30` of those instructions are `LOAD` or `STORE` data accesses. Compare total memory-port accesses on a single-port **Von Neumann** memory versus separate **Harvard** Instruction + Data memories.',
        steps: [
          {
            expression: 'Single-port Von Neumann: 100 instruction fetches + 30 data accesses = 130 sequential RAM cycles',
            explanation: 'On the 30 LOAD/STORE instructions, instruction fetch and data access must take turns on the single memory port ("the Von Neumann bottleneck").',
          },
          {
            expression: 'Split Harvard I-Mem + D-Mem: max(100 fetches, 30 data) = 100 cycles (overlap!)',
            explanation: 'Separate Instruction Cache (I-Cache) and Data Cache (D-Cache) allow fetching instruction k+1 on the exact same cycle instruction k loads data!',
          },
        ],
        takeaway:
          'Modern laptops use the best of **both** worlds: unified Von Neumann main DRAM outside the core + split Harvard L1 I-Cache and L1 D-Cache right inside the core!',
      },
      goDeeper: {
        title: 'W⊕X (Write XOR Execute) Hardware Security Against Code-Injection Exploits',
        formula: 'Page Permission Rule:  NOT (Writable AND Executable)   [NX / XD Hardware Bit]',
        body: 'Storing code and user data in the same unified RAM unlocked compilers and dynamic libraries—but also created computer security’s most infamous vulnerability: **buffer-overflow code injection**, where an attacker sends malicious machine-code bytes into a network input buffer and tricks `PC` into jumping into that data array! Modern CPUs enforce a hardware **No-Execute (`NX` / `W⊕X`)** bit in Virtual Memory page tables so data pages trigger a hardware fault if `PC` ever tries to fetch instructions from them.',
        dimensionalOrEngineeringNote:
          'John Backus coined the term "Von Neumann bottleneck" in his 1977 Turing Award lecture to describe CPU cores starving while waiting on the narrow bridge to main RAM.',
      },
    },
    yourTurn: {
      title: 'Quantify the Von Neumann Single-Port Memory Traffic',
      prompt:
        'A simple microcontroller with a single-port {{term:von-neumann-isa|Von Neumann}} memory runs a loop of `40` single-word instructions, `12` of which also read or write a data word in RAM. How many total memory accesses occur across one run of those 40 instructions?',
      mathInput: {
        prompt: 'Enter total single-port RAM accesses (fetches + data loads/stores):',
        correctAnswer: 52,
        tolerance: 0,
        unit: 'accesses',
        hint: 'Every one of the 40 instructions requires 1 instruction fetch, plus 12 extra data accesses.',
        explanation:
          '52 total memory accesses (`40` instruction fetches + `12` data transfers)—which is why pipelined CPUs split L1 into I-Cache and D-Cache!',
      },
    },
    applyIt: {
      title: 'WhyModern CPUs Combine Unified DRAM With Split L1 Caches',
      prompt:
        'A student asks: "Is an Apple M-series or AMD Ryzen processor a Von Neumann machine or a Harvard machine?"',
      quiz: {
        prompt: 'Which architectural answer accurately describes modern desktop and mobile CPUs?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Pure Harvard all the way to main RAM—programs and data sit on physically separate DDR5 sticks.',
            isCorrect: false,
            feedback:
              'If main RAM were strictly split, unused program RAM could never hold large photo/video datasets and an OS loader could not write compiled code into RAM easily!',
          },
          {
            id: 'b',
            label: 'Modified Harvard / Unified hybrid: unified Von Neumann main DRAM & L2/L3 cache for flexibility, paired with split Harvard L1 Instruction & L1 Data caches for 1-cycle pipelined bandwidth.',
            isCorrect: true,
            feedback:
              'Spot-on modern computer architecture! Software enjoys one unified address space while the core pipeline fetches instructions and data simultaneously every cycle.',
          },
          {
            id: 'c',
            label: 'Pure single-port Von Neumann with no split caches.',
            isCorrect: false,
            feedback:
              'Without split L1 I-Cache and D-Cache, every LOAD or STORE instruction would stall instruction fetch!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Universal Turing Machines',
        bridgeTitle: 'Turing’s 1936 Paper Predicted Stored Programs',
        explanation: 'Alan Turing’s Universal Machine proved mathematically that encoding machine tables on the data tape lets one machine simulate all others.',
        targetLessonId: 'cs-m7-6',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-5',
    courseCode: 'CE5.5',
    unitId: 'ce-m5',
    title: 'Instruction Set Architecture (ISA): Opcodes & Binary Encoding',
    centralQuestion:
      'How do AMD and Intel design completely different internal silicon layouts yet both run the exact same compiled `.exe` binary—and how are instructions packed into bitfields?',
    observableOutcome:
      'An Instruction Set Architecture (ISA) defines the programmer-visible contract—registers, memory model, and fixed bitfield encodings (`Opcode | Rd | Rs1 | Rs2 / Immediate`)—decoupling software binaries from microarchitectural hardware implementation.',
    interactionSummary:
      'Inspect encoded instruction words inside the Instruction Register (`IR`) on the CPU Stepper bench to see how bit slices wire straight into decoder and register-select pins.',
    prerequisiteIds: ['ce-m5-4', 'ce-m2-1'],
    prerequisites: ['Stored-program architecture (CE5.4)', 'Binary & hex bitfields (CE2.1)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · ISA Contract & Instruction Bitfields',
    buildDiscover: {
      title: 'Slice an Instruction Word Into Opcode and Register Fields',
      prompt:
        'Inspect the instructions on the CPU Stepper bench below (**Single-Stepping Addition** program). Notice how each instruction word inside `IR` is NOT parsed as ASCII text like `"ADD"`—fixed wire slices of `IR` feed the **Opcode** straight to the Control Unit and the **Register IDs** straight to the Register File MUXes according to the {{term:von-neumann-isa|Instruction Set Architecture (ISA)}}!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'single-add',
        goalDescription: 'Step FETCH → DECODE and trace how IR bitfields split into Opcode, destination register, and source operand.',
        promptHint: 'Notice how keeping register fields in fixed bit positions lets the Register File start reading BEFORE the Control Unit even finishes decoding!',
      },
      insightCallout:
        '**ISA vs. Microarchitecture**: the {{term:von-neumann-isa|ISA}} (like ARM64, RISC-V, or x86-64) is the *steering wheel & pedal contract*; **microarchitecture** (cache sizes, pipeline stages, clock speed) is the *engine under the hood*!',
    },
    whyItWorks: {
      title: 'Bitfield Budgets: Opcode Width vs. Register & Immediate Width',
      prompt:
        'Inside a fixed-width instruction word (such as 16-bit embedded thumb or 32-bit RISC-V/ARM64), every bit is precious real estate! Allocating `k` bits to the **Opcode** supports `2ᵏ` instruction types; allocating `r` bits per **Register field** addresses `2ʳ` registers; remaining bits hold a signed/unsigned **Immediate** constant:',
      formulaReveal: {
        equation: '32-Bit R-Type:  [ funct / Opcode : 17 bits | Rd : 5b | Rs1 : 5b | Rs2 : 5b ]     |     I-Type: [ Imm : 12b | Rs1 : 5b | Op : 10b | Rd : 5b ]',
        caption:
          'In 32-bit RISC-V / ARM64, 5-bit register fields address 2⁵ = 32 registers, while I-type instructions pack a 12-bit signed constant (−2048 .. +2047) right inside the instruction!',
      },
      workedExample: {
        title: 'Decoding a 16-Bit Educational CPU Instruction Word 0x29C0',
        problem:
          'Suppose a compact 16-bit ISA defines `[15:12] Opcode (4 bits)`, `[11:9] Rd (3 bits)`, `[8:6] Rs1 (3 bits)`, and `[5:0] Signed Immediate (6 bits)`, where Opcode `0010₂` means `ADDI Rd, Rs1, Imm`. Decode hex instruction `0x29C5`.',
        steps: [
          {
            expression: 'Expand 0x29C5 to 16 bits:  0010_1001_1100_0101₂',
            explanation: 'Convert each hex nibble: 2→0010, 9→1001, C→1100, 5→0101.',
          },
          {
            expression: 'Slice fields: Op = 0010₂ (ADDI) | Rd = 100₂ (R4) | Rs1 = 111₂ (R7) | Imm = 000101₂ (+5)',
            explanation: 'Group bits [15:12], [11:9], [8:6], and [5:0] directly along the ISA boundary.',
          },
          {
            expression: 'Decoded assembly:  ADDI R4, R7, #5   (R4 ← R7 + 5)',
            explanation: 'Zero string parsing needed—copper wires simply peel bits [11:9] to Rd and [8:6] to Rs1!',
          },
        ],
        takeaway:
          'That is why you cannot pack a full 32-bit constant inside a single 32-bit instruction—if the constant took all 32 bits, there would be 0 bits left for the Opcode!',
      },
      goDeeper: {
        title: 'RISC Fixed-Length Instructions vs. CISC Variable-Length x86 Instructions',
        formula: 'RISC (ARM64 / RISC-V): fixed 4-byte instructions (PC + 4)   vs.   CISC (x86-64): 1 to 15 bytes per instruction!',
        body: 'In 1980s **CISC** (Complex Instruction Set Computer, like x86), memory was expensive, so instructions varied from 1 byte (`RET`) to 15 bytes to pack code tightly—forcing modern Intel/AMD decoders to burn huge silicon power just figuring out where instruction #2 starts! **RISC** (Reduced Instruction Set Computer, pioneered by Patterson & Hennessy—ARM64 and RISC-V) makes every standard instruction an exact **4 bytes (32 bits)** so a superscalar CPU can slice and decode 6 to 8 instructions in parallel every single clock cycle!',
        dimensionalOrEngineeringNote:
          'To load a full 32-bit constant in 32-bit RISC-V, compilers pair two instructions: `LUI` (Load Upper 20 Immediate bits) + `ADDI` (add lower 12 bits).',
      },
    },
    yourTurn: {
      title: 'Calculate Remaining Immediate Bits in a 16-Bit ISA',
      prompt:
        'You design a custom `16-bit` microcontroller {{term:von-neumann-isa|ISA}} for an I-type instruction containing: a `4-bit` Opcode, a `3-bit` destination register `Rd` (selecting `R0..R7`), and a `3-bit` source register `Rs1`. How many bits remain inside the 16-bit instruction word for the **Immediate** constant field?',
      mathInput: {
        prompt: 'Enter the remaining Immediate field width in bits:',
        correctAnswer: 6,
        tolerance: 0,
        unit: 'bits',
        hint: 'Subtract Opcode (4) + Rd (3) + Rs1 (3) from the 16-bit instruction width.',
        explanation:
          '6 bits remain (`16 − 4 − 3 − 3 = 6`), allowing a signed immediate range of `−32` to `+31` (`−2⁵` to `2⁵ − 1`).',
      },
    },
    applyIt: {
      title: 'ISA Compatibility vs. Microarchitecture Evolution',
      prompt:
        'A game compiled in 2018 for the `ARMv8-A (ARM64)` {{term:von-neumann-isa|ISA}} runs unmodified—and 3× faster—on a brand-new 2026 smartphone chip with wider pipelines and larger caches.',
      quiz: {
        prompt: 'Why did the 2018 binary run without recompiling despite the completely redesigned 2026 chip internals?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because both chips must have the exact same transistor layout, pipeline depth, and cache size.',
            isCorrect: false,
            feedback:
              'The 2026 chip has completely different pipeline width, branch predictors, and cache sizes—that is its microarchitecture!',
          },
          {
            id: 'b',
            label: 'Because both chips uphold the same ARM64 ISA binary contract (opcodes, register architectural state, and memory semantics) while upgrading the microarchitecture underneath.',
            isCorrect: true,
            feedback:
              'Foundational computer engineering insight! Cleanly separating the ISA contract from microarchitecture lets hardware innovate for decades without breaking existing software.',
          },
          {
            id: 'c',
            label: 'Because machine code is stored as English assembly strings that the CPU translates at boot.',
            isCorrect: false,
            feedback:
              'Compiled binaries contain raw binary opcode bytes, not ASCII assembly strings!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Compiling High-Level Code to Machine Hex',
        bridgeTitle: 'See Python Loops Compile Into ISA Opcodes',
        explanation: 'In CE6.7, you will trace high-level expressions straight down to assembly mnemonics and binary hex words.',
        targetLessonId: 'ce-m6-7',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-6',
    courseCode: 'CE5.6',
    unitId: 'ce-m5',
    title: 'Addressing Modes: Immediate, Register & Load/Store',
    centralQuestion:
      'Sometimes an instruction wants the literal number `5`, sometimes register `R2`, and sometimes `array[i]` out in RAM—how does the ISA specify WHERE an operand lives?',
    observableOutcome:
      'Addressing modes specify operand locations cleanly: Immediate embeds constants inside the instruction (`#5`), Register reads fast CPU registers (`R2`), and Base+Offset Load/Store computes `Mem[Rs1 + Offset]` in the ALU to access arrays and structs.',
    interactionSummary:
      'Step through the Memory → ALU → Memory program on the CPU Stepper bench to contrast register-to-register ALU execution against RAM Load and Store transfers.',
    prerequisiteIds: ['ce-m5-5', 'ce-m5-1'],
    prerequisites: ['ISA bitfields (CE5.5)', 'Addressed RAM (CE5.1)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE5 · Addressing Modes & Load/Store Discipline',
    buildDiscover: {
      title: 'Contrast LOAD, ADD, and STORE on the Live CPU Bench',
      prompt:
        'Step through the **Memory → ALU → Memory (Sensor Offset)** program on the CPU Stepper bench below! Watch how modern RISC **Load/Store** architectures enforce a clean rule: arithmetic (`ADD`, `SUB`) operates **only on CPU registers** (or immediates), while ONLY explicit `LOAD` and `STORE` instructions touch RAM!',
      widget: {
        type: 'ce-cpu-stepper',
        programId: 'load-add-store',
        goalDescription: 'Step LOAD from RAM into registers, ADD inside the ALU, and STORE the sum back to RAM.',
        promptHint: 'Contrast `MOVI R1, #5` (value IS 5) against `LOAD R1, [5]` (value comes from RAM mailbox #5!).',
      },
      insightCallout:
        'Mixing up **Immediate (`#5`)** and **Direct/Memory (`[5]`)** is the #1 assembly bug: `#5` hands you a `$5` bill directly; `[5]` hands you the *locker key to Locker #5* so you fetch whatever cash sits inside!',
    },
    whyItWorks: {
      title: 'Why Base + Displacement (`Mem[Reg + Offset]`) Runs Every Array & Struct',
      prompt:
        'Look how the CPU’s existing {{term:alu|ALU}} computes memory addresses for `LOAD Rd, Offset(Rs1)`: the ALU simply **adds** base pointer `Rs1` plus signed `Offset`! That single addressing mode handles C/Python structs (`Offset` = field byte offset) AND array loops (`Rs1` = element pointer):',
      formulaReveal: {
        equation: 'Immediate: Op = Imm   |   Register: Op = Reg[r]   |   Base+Offset: EffectiveAddr = Reg[Rs1] + SignExt(Offset)',
        caption:
          'For 32-bit (4-byte) int arrays starting at base R1, element A[0] is 0(R1), A[1] is 4(R1), A[2] is 8(R1), and A[k] sits at R1 + 4·k!',
      },
      workedExample: {
        title: 'Computing Byte Addresses of a 32-Bit Integer Array in Byte-Addressed RAM',
        problem:
          'Modern CPUs are **byte-addressed** (each RAM address holds 1 byte = 8 bits), so each 32-bit (`4-byte`) integer spans 4 consecutive byte addresses. If register `R1 = 0x1000` points to `scores[0]`, what effective byte address holds `scores[6]`, and what RISC-V load fetches it into `R2`?',
        steps: [
          {
            expression: 'Byte offset of index 6:  6 elements × 4 bytes/element = 24 bytes (0x18)',
            explanation: 'Never forget `× sizeof(element)`! Skipping by +1 byte instead of +4 bytes would read halfway across two integers.',
          },
          {
            expression: 'Effective Address:  EA = R1 + 24 = 0x1000 + 0x0018 = 0x1018',
            explanation: 'The ALU adds base register 0x1000 and sign-extended immediate 24.',
          },
          {
            expression: 'Instruction:  LW R2, 24(R1)     (R2 ← Mem32[R1 + 24])',
            explanation: 'One clean Base+Offset Load instruction computes the address in EX and reads RAM in MEM!',
          },
        ],
        takeaway:
          'Pointers in C/C++/Rust and object references in Python/Java are literally just integers held in `Rs1` for Base+Offset addressing!',
      },
      goDeeper: {
        title: 'PC-Relative Addressing (`PC + Offset`) & Position-Independent Code',
        formula: 'Branch / Jump Target = PC + SignExt(Offset)   ⇒   Code relocates anywhere in RAM without rewriting!',
        body: 'What if `IF` statements and shared libraries (`.dll` / `.so`) hardcoded absolute jump addresses like `JMP 0x0040_1080`? Whenever the OS loaded that library at a different base address (or randomized addresses via **ASLR** for security), every jump would break! Instead, branches use **PC-Relative Addressing** (`Target = PC + Offset`—"jump 16 bytes forward from right here"), making compiled functions self-contained and relocatable anywhere in virtual memory.',
        dimensionalOrEngineeringNote:
          'Endianness note: ARM64, RISC-V, and x86-64 are **Little-Endian**—storing 32-bit `0x12345678` at `0x1000` places least-significant byte `0x78` at `0x1000` and `0x12` at `0x1003`!',
      },
    },
    yourTurn: {
      title: 'Compute Effective Byte Address for a 64-Bit Array Element',
      prompt:
        'On a 64-bit byte-addressed processor, each 64-bit (`8-byte`) floating-point number occupies `8` bytes. Base register `R1` holds decimal address `1000` (`&temps[0]`). What decimal byte address does the CPU access to load `temps[5]` (`Mem[R1 + 5 × 8]`)?',
      mathInput: {
        prompt: 'Enter the decimal byte address of temps[5]:',
        correctAnswer: 1040,
        tolerance: 0,
        hint: 'Multiply element index 5 by 8 bytes per 64-bit element, then add base address 1000.',
        explanation:
          '1040! `temps[0]` sits at 1000..1007, `temps[1]` at 1008..1015, ..., and `temps[5]` starts right at `1000 + 40 = 1040`.',
      },
    },
    applyIt: {
      title: 'Trace Immediate vs. Direct vs. Indirect Memory Reads',
      prompt:
        'Register `R1` currently holds `4`, RAM slot `Mem[4]` holds `99`, and RAM slot `Mem[10]` holds `42`.',
      quiz: {
        prompt: 'What value ends up inside `R2` after executing `LOAD R2, 6(R1)` (Base+Offset: `R2 ← Mem[R1 + 6]`)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'R2 = 10  (the sum R1 + 6 itself)',
            isCorrect: false,
            feedback:
              '`R2 ← R1 + 6 = 10` is `ADDI R2, R1, #6` (Immediate ALU addition), whereas `LOAD` uses `10` as a RAM address!',
          },
          {
            id: 'b',
            label: 'R2 = 105  (Mem[4] + 6 = 99 + 6)',
            isCorrect: false,
            feedback:
              'Base+Offset adds the offset to `R1` BEFORE going to RAM (`Mem[4 + 6]`), rather than adding 6 after loading `Mem[4]`.',
          },
          {
            id: 'c',
            label: 'R2 = 42  (Effective Address = 4 + 6 = 10, then Mem[10] = 42)',
            isCorrect: true,
            feedback:
              'Exact datapath trace! The ALU computes Effective Address `4 + 6 = 10`, and Data Memory returns `Mem[10] = 42` into `R2`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Contiguous Arrays & Memory Indexing',
        bridgeTitle: 'Hardware Base+Offset Explains Zero-Indexed Arrays',
        explanation: 'Arrays start at index 0 in C, Python, and Rust so element 0 needs zero offset (`base + 0 × size`)!',
        targetLessonId: 'cs-c-3-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m5-7',
    courseCode: 'CE5.7',
    unitId: 'ce-m5',
    title: 'Hardware Stack Pointer (SP), Procedure Calls & Return Addresses',
    centralQuestion:
      'When function `main()` calls `f()`, and `f()` calls `f()` recursively 10 times, how does the CPU remember all 10 exact places to jump back to with only ONE set of registers?',
    observableOutcome:
      'A dedicated Stack Pointer (`SP`) register tracks a Last-In, First-Out region of RAM (conventionally growing downward: `SP ← SP − word` on PUSH, `SP ← SP + word` on POP), saving return addresses and local variables across nested and recursive function calls.',
    interactionSummary:
      'Simulate stack frame pushes and pops in upper RAM addresses (`7, 6, 5...`) on the 8×8 RAM bench to trace how LIFO ordering unwinds nested calls cleanly.',
    prerequisiteIds: ['ce-m5-6'],
    prerequisites: ['Base+Offset Load/Store (CE5.6)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE5 · Hardware Call Stack & Calling Conventions',
    buildDiscover: {
      title: 'Push and Pop Return Bookmarks at the Top of RAM',
      prompt:
        'Use the **8-Slot × 8-Bit Addressable RAM** bench below as a live {{term:hardware-stack|Hardware Call Stack}}! Start `SP` at the top slot (`Address 7`), write a caller’s return address there (**PUSH**), decrement to `Address 6` for a nested call’s return address, and then read them back in reverse order `6 → 7` (**POP**)!',
      widget: {
        type: 'ce-memory-clock',
        mode: 'ram-8x8',
        initialBits: 24,
        goalDescription: 'Push two return addresses at slots 7 and 6, then pop slot 6 before slot 7 (LIFO!).',
        promptHint: 'Why does the hardware stack start at HIGH RAM addresses and grow DOWNWARD? Because static/heap data starts at LOW addresses and grows UPWARD!',
      },
      insightCallout:
        'A single `ReturnAddress` register works for 1 call (`main → f`), and immediately breaks if `f` calls `g` (overwriting `main`’s return address!). Backing registers with a RAM {{term:hardware-stack|Stack}} makes recursion possible in silicon!',
    },
    whyItWorks: {
      title: 'CALL, RET & Stack Frame Allocation via SP Arithmetic',
      prompt:
        'There is no special "stack chip" inside a computer—the {{term:hardware-stack|hardware stack}} is ordinary RAM indexed by one agreed-upon register (`SP`: `x2` in RISC-V, `sp` in ARM64, `rsp` in x86-64). Every function prologue decrements `SP` to carve out its **stack frame**, and its epilogue restores `SP` before jumping back:',
      formulaReveal: {
        equation: 'PUSH X:  SP ← SP − 4;  Mem[SP] ← X     |     POP Rd:  Rd ← Mem[SP];  SP ← SP + 4',
        caption:
          'CALL Target saves `PC_next` (via Link Register RA or Stack) and sets `PC ← Target`; RET sets `PC ← saved PC_next`!',
      },
      workedExample: {
        title: 'Tracing Stack Pointer SP Across a Recursive Call factorial(2) → factorial(1)',
        problem:
          'On a 32-bit RISC-V system, `SP` starts at `0x8000`. Each non-leaf call allocates a `16-byte` stack frame (`ADDI SP, SP, −16`) to save return address `RA` and argument `n`. Trace `SP` through `factorial(2)` calling `factorial(1)` and returning.',
        steps: [
          {
            expression: 'Enter factorial(2):  SP ← 0x8000 − 16 = 0x7FF0   (saves caller RA & n=2 at 0x7FF0..0x7FFC)',
            explanation: 'factorial(2) reserves 16 bytes so its return address back to main() is safe before calling factorial(1).',
          },
          {
            expression: 'Enter factorial(1):  SP ← 0x7FF0 − 16 = 0x7FE0   (base case returns 1; restores SP ← 0x7FF0)',
            explanation: 'The inner call gets its own private 16-byte frame right below 0x7FF0, then pops back to 0x7FF0.',
          },
          {
            expression: 'Exit factorial(2):  reloads main’s RA from Mem[0x7FFC], restores SP ← 0x8000, executes RET!',
            explanation: 'SP returns to the exact starting byte 0x8000 with zero memory leaked!',
          },
        ],
        takeaway:
          'When infinite recursion forgets a base case, `SP` marches downward until it collides with the heap or hits a guard page—triggering a hardware **Stack Overflow** exception!',
      },
      goDeeper: {
        title: 'Caller-Saved vs. Callee-Saved ABI Conventions & Leaf-Function Link Registers',
        formula: 'Leaf function (calls nobody): keeps return address in Link Register RA ⇒ 0 RAM stack traffic!',
        body: 'In x86, every `CALL` instruction pushes the return address onto RAM automatically. ARM64 (`BL` — Branch with Link) and RISC-V (`JAL ra, target`) are even cleverer: `CALL` writes `PC + 4` into a ultra-fast CPU **Link Register (`RA / LR`)** in 0 RAM cycles! If the called function is a "leaf" (never calls another function), it executes and jumps back via `JR RA` without touching RAM once; only if it calls a deeper function does it push `RA` onto `[SP]`!',
        dimensionalOrEngineeringNote:
          'Application Binary Interface (ABI) rule: ARM64 and RISC-V require `SP` to stay 16-byte aligned (`SP mod 16 == 0`) so 128-bit vector loads never straddle cache lines.',
      },
    },
    yourTurn: {
      title: 'Track Stack Pointer SP Across Nested Pushes and Pops',
      prompt:
        'On a 32-bit processor where the {{term:hardware-stack|stack}} grows **downward** by `4` bytes per 32-bit `PUSH` (and rises by `+4` bytes per `POP`), `SP` starts at decimal address `4000`. A routine executes **5** `PUSH` operations followed by **2** `POP` operations. What decimal address does `SP` hold now?',
      mathInput: {
        prompt: 'Enter the current decimal value of SP:',
        correctAnswer: 3988,
        tolerance: 0,
        hint: '5 pushes subtract 5 × 4 = 20 bytes (4000 → 3980), and 2 pops add back 2 × 4 = 8 bytes.',
        explanation:
          '3988! Net stack depth is `5 − 2 = 3` words (`12` bytes) on the stack: `4000 − 12 = 3988`.',
      },
    },
    applyIt: {
      title: 'Why Recursive Hardware Functions Need Stack Frames',
      prompt:
        'In RISC-V / ARM64, calling a function writes the return address into the single **Link Register (`RA`)**. Suppose recursive function `fib(n)` calls `fib(n−1)` WITHOUT saving `RA` onto the RAM `[SP]` stack first.',
      quiz: {
        prompt: 'What exact bug occurs when `fib` tries to return to `main()`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The ALU forgets how to add integers.',
            isCorrect: false,
            feedback:
              'Combinational ALU operations are unaffected; the bug is in control-flow return addresses!',
          },
          {
            id: 'b',
            label: 'The inner call `JAL fib` overwrites `RA` with the address inside `fib`, destroying `main()`’s return address and trapping the CPU in an infinite return loop!',
            isCorrect: true,
            feedback:
              'Spot-on systems debugging! Any non-leaf function MUST push `RA` onto `[SP]` before making a nested `JAL/BL` call, then pop `RA` before returning.',
          },
          {
            id: 'c',
            label: 'The Program Counter resets to address 0.',
            isCorrect: false,
            feedback:
              '`RET` (`JR RA`) jumps to whatever address sits in `RA`—which now points back inside `fib` rather than `0` or `main`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Stacks & Recursion Call Trees',
        bridgeTitle: 'Connect Software Call Stacks to Physical SP Hardware',
        explanation: 'Every recursion frame you traced in CS5.1 is physically allocated by `SP ← SP − frameSize` in RAM!',
        targetLessonId: 'cs-m5-1',
      },
    ],
  }),
];
