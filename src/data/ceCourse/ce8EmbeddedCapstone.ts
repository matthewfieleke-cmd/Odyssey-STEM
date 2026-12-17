import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_8_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-m8-1',
    courseCode: 'CE8.1',
    unitId: 'ce-m8',
    title: 'Memory-Mapped I/O (MMIO) & Serial Peripheral Buses',
    centralQuestion:
      'A RISC-V or ARM processor has NO `TURN_ON_LED` or `READ_SENSOR` instruction—how do ordinary `LOAD` and `STORE` instructions control motors, screens, and Wi-Fi chips?',
    observableOutcome:
      'Memory-Mapped I/O (`MMIO`) assigns reserved address ranges (decoded by upper address bits, e.g., `0x4000_0000`) to peripheral control/data registers instead of RAM, while serial buses (`I²C`, `SPI`, `UART`) exchange bytes with external sensors over just 2 to 4 wires.',
    interactionSummary:
      'Assemble and trace sensor-to-CPU-to-alert pathways on the Field Station Hardware bench to see how peripheral registers map cleanly into the processor’s address bus.',
    prerequisiteIds: ['ce-m6-4', 'ce-m3-6'],
    prerequisites: ['CPU Load/Store datapath (CE6.4)', 'Address decoders (CE3.6)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE8 · Memory-Mapped I/O & Serial Interfaces',
    buildDiscover: {
      title: 'Wire Real-World Sensors & Actuators Into the Address Map',
      prompt:
        'Open the Field Station Hardware bench below (**1. Assemble & Trace Signal** tab). Trace how external sensors and alert LEDs talk to the CPU: instead of inventing 500 special opcodes for every gadget on Earth, an address decoder maps special addresses (**{{term:adc-quantization|Memory-Mapped I/O, MMIO}}**) directly to hardware pins and peripheral registers!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'assemble-trace',
        initialThresholdC: 30,
        promptHint: 'Adjust the thermal threshold and trace how sensor voltage → ADC register → CPU comparison → LED output latch collaborate!',
      },
      insightCallout:
        'When your C/Rust firmware executes `*(volatile uint32_t *)0x4002_0014 = 1;`, the CPU runs a plain `STORE`—and the address decoder routes `0x4002_0014` to a **GPIO output flip-flop** that lights a physical LED!',
    },
    whyItWorks: {
      title: 'Address-Space Partitioning & Why `volatile` Prevents Compiler Bugs',
      prompt:
        'An upper-bit address decoder splits the 32-bit address map into **Flash (`0x0800_0000`)**, **SRAM (`0x2000_0000`)**, and **MMIO Peripherals (`0x4000_0000` — GPIO, UART, SPI, I²C, Timers)**. For off-chip sensors, shift registers serialize bytes across compact serial buses:',
      formulaReveal: {
        equation: 'Addr ∈ [0x2000_0000..] → SRAM     |     Addr ∈ [0x4000_0000..] → Peripheral Register     |     UART/SPI/I²C: Parallel Byte ↔ Serial Bits',
        caption:
          'SPI (4 wires: SCLK, MOSI, MISO, CS̄) streams tens of Mbps full-duplex; I²C (2 open-drain wires: SDA, SCL) shares up to 127 addressed sensors!',
      },
      workedExample: {
        title: 'Why Polling an MMIO Status Register Without `volatile` Freezes Firmware',
        problem:
          'Firmware waits for a UART button/byte ready bit at MMIO address `0x4000_1000`:\n`while (*status_ptr == 0) { /* wait */ }`\nExplain what an optimizing `-O2` compiler does if `status_ptr` is declared as a normal `uint32_t *` instead of `volatile uint32_t *`, AND why MMIO regions must be marked **Uncacheable**!',
        steps: [
          {
            expression: 'Without `volatile`: Compiler sees zero writes to *status_ptr inside the loop → hoists `LOAD R1, [0x4000_1000]` ONCE before the loop!',
            explanation: 'For ordinary RAM that optimization is brilliant, but for a hardware status pin that flips asynchronously, the CPU spins on stale R1 forever!',
          },
          {
            expression: 'With `volatile` + Uncacheable MMIO page attribute: emits fresh `LOAD` to the peripheral bus on every check!',
            explanation: 'If L1 D-Cache cached `0x4000_1000`, `LOAD` would keep hitting stale `0` in SRAM instead of reading the live UART hardware flip-flop!',
          },
        ],
        takeaway:
          'Two golden rules of MMIO hardware drivers: (1) mark MMIO pointers `volatile` in C/Rust (`read_volatile`/`write_volatile`), and (2) mark MMIO pages **Device / Uncacheable** in the MMU!',
      },
      goDeeper: {
        title: 'Direct Memory Access (DMA): Moving Megabytes While the CPU Sleeps',
        formula: 'Without DMA: CPU executes 1,000,000 LOAD+STORE loops   |   With DMA: 1 setup write, 0 CPU cycles per byte!',
        body: 'Imagine copying 60 frames/sec of 4K camera pixels or NVMe SSD blocks byte-by-byte through CPU `LOAD` and `STORE` instructions—100% of your CPU would burn just shuffling bytes! Instead, SoCs include a **Direct Memory Access (`DMA`) controller**: the CPU writes `(SourceAddr, DestAddr, ByteCount)` into three MMIO registers on the DMA engine, goes to sleep (or runs AI/UI code), and the DMA hardware streams megabytes directly between the peripheral and RAM, firing a single completion interrupt when finished!',
        dimensionalOrEngineeringNote:
          'At `115,200 baud` (`8-N-1` UART: 1 start bit + 8 data bits + 1 stop bit = 10 bits/byte), serial console output transfers `11,520 bytes/sec` (`86.8 μs` per byte).',
      },
    },
    yourTurn: {
      title: 'Calculate Effective Byte Throughput of an 8-N-1 UART Link',
      prompt:
        'A microcontroller debug console sends serial data over **UART** at `115,200` bits per second (`baud`) using standard `8-N-1` framing (`1` start bit + `8` data bits + `1` stop bit = **`10` wire bits per payload byte**). How many **payload bytes per second** can that UART link transmit?',
      mathInput: {
        prompt: 'Enter maximum payload throughput in bytes/second:',
        correctAnswer: 11520,
        tolerance: 0,
        unit: 'bytes/s',
        hint: 'Divide 115,200 wire bits/sec by 10 wire bits per 1 payload byte.',
        explanation:
          '11,520 bytes/second! Framing start/stop bits consume 20% of the wire bits so an asynchronous receiver with no shared clock wire can re-align on every byte.',
      },
    },
    applyIt: {
      title: 'Choose Between SPI and I²C for Board-Level Sensor Design',
      prompt:
        'You are wiring `6` slow environmental sensors (temperature, humidity, pressure, light, battery gauge, real-time clock—each read at `10 Hz`) to a pin-constrained wearable microcontroller with only **2 spare GPIO pins** left.',
      quiz: {
        prompt: 'Which serial peripheral bus fits all 6 sensors onto just 2 microcontroller pins?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Standard 4-wire SPI with individual Chip-Select (CS̄) pins (3 shared wires + 6 CS̄ wires = 9 pins).',
            isCorrect: false,
            feedback:
              'SPI shines at high speed (20–80 MHz displays/flash), but requires 3 shared wires plus 1 dedicated CS̄ pin per peripheral (9 pins total)!',
          },
          {
            id: 'b',
            label: 'I²C (Inter-Integrated Circuit): all 6 sensors share just 2 open-drain wires (`SDA` + `SCL` with pull-up resistors), selected by 7-bit packet addresses!',
            isCorrect: true,
            feedback:
              'Textbook embedded bus choice! I²C trades multi-megahertz SPI throughput for 2-wire multi-drop addressing across dozens of low-rate sensors.',
          },
          {
            id: 'c',
            label: 'A 32-bit parallel memory bus.',
            isCorrect: false,
            feedback:
              'A parallel bus would require dozens of address, data, and chip-select traces!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Pull-Up Resistors & RC Rise Time',
        bridgeTitle: 'Why I²C Needs External Pull-Up Resistors',
        explanation: 'I²C uses open-drain NMOS drivers that only pull LOW—relying on R_pullup (typically 2.2 kΩ–4.7 kΩ) to pull SDA/SCL back HIGH!',
        targetLessonId: 'ee-c-3-1',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m8-2',
    courseCode: 'CE8.2',
    unitId: 'ce-m8',
    title: 'Analog-to-Digital Conversion (ADC), Quantization & Nyquist Sampling',
    centralQuestion:
      'Sound waves, heartbeats, and thermistors vary smoothly in both voltage and time—what two mathematical laws govern turning continuous physics into lossless digital bits?',
    observableOutcome:
      'An N-bit ADC slices `0 .. V_ref` into `2ᴺ` discrete levels of step size `ΔV = V_ref / 2ᴺ` (amplitude **quantization**), while the **Nyquist–Shannon theorem** requires sampling faster than twice the highest signal frequency (`f_s > 2 · f_max`) to prevent high-frequency **aliasing**.',
    interactionSummary:
      'Trace analog sensor conditioning and digital threshold conversion on the Field Station Hardware bench to see how continuous physical readings become discrete binary integers.',
    prerequisiteIds: ['ce-m8-1', 'ce-m1-3'],
    prerequisites: ['MMIO sensor registers (CE8.1)', 'Voltage dividers (CE1.3)'],
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'CE8 · ADC Quantization & Nyquist Sampling',
    buildDiscover: {
      title: 'Digitize a Live Physical Sensor Chain on the Hardware Bench',
      prompt:
        'Explore the sensor-to-{{term:adc-quantization|ADC}} pipeline on the Field Station Hardware bench below (**1. Assemble & Trace Signal** tab). Notice the TWO independent discretizations happening at the analog/digital border: **Quantization** (rounding voltage onto a `2ᴺ`-rung ladder) and **Sampling** (taking snapshots every `T_s = 1 / f_s` seconds)!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'assemble-trace',
        initialThresholdC: 28,
        promptHint: 'Observe how physical °C → Divider Voltage → Discrete ADC Code → Binary Comparison forms an unbroken engineering chain!',
      },
      insightCallout:
        'Ever seen a helicopter’s spinning rotor or car wheel appear to spin **backward** in a 30 fps phone video? That optical illusion IS **aliasing**—sampling slower than `2 × f_max` folds fast motion into a fake slow wave!',
    },
    whyItWorks: {
      title: 'ADC Step Resolution (ΔV) & The Nyquist–Shannon Sampling Bound',
      prompt:
        'Every embedded {{term:adc-quantization|ADC}} subsystem pairs two crisp equations—one for **vertical voltage precision** (`N` bits) and one for **horizontal time rate** (`f_s` Hz, guarded by an analog low-pass **anti-aliasing filter** ahead of the sampler):',
      formulaReveal: {
        equation: 'Step Size ΔV = V_ref / 2ᴺ   (Code = ⌊V_in / ΔV⌋)     |     Nyquist Criterion:  f_sample > 2 · f_max',
        caption:
          'Why is CD audio sampled at 44,100 Hz (44.1 kHz) at 16 bits? Because human hearing tops out at ~20 kHz (`2 × 20 kHz = 40 kHz` + filter margin), and `2¹⁶ = 65,536` steps give 96 dB dynamic range!',
      },
      workedExample: {
        title: 'Computing 12-Bit ADC Resolution & Output Code on a 3.3 V Microcontroller',
        problem:
          'An STM32 / RP2350 microcontroller runs a `12-bit` ADC with reference voltage `V_ref = 3.300 V`. Find the smallest detectable step `ΔV` (1 LSB in millivolts) and the integer ADC code produced when a temperature sensor outputs `V_in = 1.650 V`.',
        steps: [
          {
            expression: 'Levels = 2¹² = 4,096 steps  (codes 0 .. 4095)',
            explanation: 'Each added ADC bit halves ΔV and improves signal-to-quantization-noise ratio by ~6.02 dB.',
          },
          {
            expression: 'ΔV = 3.300 V / 4,096 ≈ 0.0008057 V ≈ 0.806 mV per LSB step',
            explanation: 'Any voltage change smaller than ~0.8 mV sits inside 1 quantization bin.',
          },
          {
            expression: 'At V_in = 1.650 V (exact midpoint): Code = (1.650 / 3.300) × 4096 = 2048',
            explanation: 'Half-scale input produces binary 1000_0000_0000₂ = 2048!',
          },
        ],
        takeaway:
          'Once sampled digitally, **aliasing can NEVER be undone in software**—an analog RC low-pass filter MUST block frequencies above `½ f_s` *before* the ADC pin!',
      },
      goDeeper: {
        title: 'Inside a Successive-Approximation Register (SAR) ADC: Hardware Binary Search!',
        formula: 'SAR ADC resolves N bits in N clock ticks via DAC + Comparator  (Binary Search on Voltage!)',
        body: 'How does a microcontroller’s built-in **SAR ADC** convert `V_in` into a 12-bit integer in microseconds? It literally runs **Binary Search in Silicon**! Cycle 1 tests bit 11 (`1000_0000_0000₂` = `½ V_ref`) on an internal capacitor DAC against `V_in`: if `V_in > ½ V_ref`, it keeps bit 11 = `1`, else clears bit 11 = `0`; Cycle 2 tests bit 10 (`¼` or `¾ V_ref`), homing in on the exact 12-bit code in just **12 comparator ticks** instead of `4,096` linear comparators!',
        dimensionalOrEngineeringNote:
          'Quantization SNR rule of thumb: `SNR_dB ≈ 6.02 · N + 1.76 dB` (`8-bit ≈ 50 dB` walkie-talkie; `16-bit ≈ 98 dB` studio audio; `24-bit ≈ 146 dB` seismic instruments).',
      },
    },
    yourTurn: {
      title: 'Calculate Minimum Nyquist Sampling Rate for an Ultrasonic Sensor',
      prompt:
        'A wildlife field station records bat echolocation calls containing acoustic frequencies up to `f_max = 60` kHz. According to the {{term:adc-quantization|Nyquist–Shannon}} sampling limit (`f_s > 2 · f_max`), what is the strict minimum theoretical sampling rate `f_s` in **kHz**?',
      mathInput: {
        prompt: 'Enter 2 × f_max in kHz:',
        correctAnswer: 120,
        tolerance: 0,
        unit: 'kHz',
        hint: 'Multiply the highest signal frequency 60 kHz by 2.',
        explanation:
          '120 kHz minimum (and practical hardware would sample at ~150–192 kHz so a gentle analog anti-aliasing filter rolls off cleanly above 60 kHz)!',
      },
    },
    applyIt: {
      title: 'Diagnose Aliasing Distortion in a Vibration Logger',
      prompt:
        'An industrial motor has a high-pitched bearing vibration at `900 Hz`. An engineer samples the accelerometer at `f_s = 1,000 Hz` (Nyquist limit `½ f_s = 500 Hz`) with NO analog low-pass filter.',
      quiz: {
        prompt: 'What happens to that 900 Hz vibration inside the recorded digital data?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The ADC automatically deletes all frequencies above 500 Hz cleanly.',
            isCorrect: false,
            feedback:
              'A point sampler has NO idea what wiggled between sample instants—unfiltered high frequencies fold right down into the baseband!',
          },
          {
            id: 'b',
            label: 'Aliasing! The 900 Hz wave folds across f_s (`|900 − 1000| = 100 Hz`), masquerading in the digital log as a fake 100 Hz rumble that software can no longer distinguish from a real 100 Hz signal!',
            isCorrect: true,
            feedback:
              'Exact aliasing math! `cos(2π · 900 · n/1000) = cos(2π · (−100) · n/1000) = cos(2π · 100 · n/1000)`—the samples at 1,000 Hz are mathematically identical to a 100 Hz sine wave!',
          },
          {
            id: 'c',
            label: 'Increasing ADC bit resolution from 12 bits to 24 bits fixes the aliasing at 1,000 Hz.',
            isCorrect: false,
            feedback:
              'More bits shrink vertical voltage rounding (`ΔV`), whereas aliasing is a horizontal *time-sampling* error (`f_s` too slow)!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Binary Search Halving',
        bridgeTitle: 'Every SAR ADC Runs Binary Search in Hardware',
        explanation: 'Your O(log₂ N) binary search invariant from CS3.2 runs inside billions of Successive-Approximation ADCs every microsecond!',
        targetLessonId: 'cs-binary-search',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m8-3',
    courseCode: 'CE8.3',
    unitId: 'ce-m8',
    title: 'Hardware Timers, PWM Duty Cycles & Power-of-Two Ring Buffers',
    centralQuestion:
      'How can a strictly digital ON/OFF pin smoothly dim an LED to 37% brightness without burning energy in a resistor—and how does a tiny 8 KB SRAM log 24 hours of samples without crashing?',
    observableOutcome:
      'Hardware timers compare a synchronous counter against `Period` and `Duty` registers to generate **Pulse-Width Modulation (`PWM`)** (`V_avg = Duty × V_DD` with minimal heat loss), while **Circular Ring Buffers** wrap `head = (head + 1) & (2ᵏ − 1)` to bound streaming memory in `O(1)` space and `1` AND gate.',
    interactionSummary:
      'Explore buffer sizing, sampling intervals, and memory-capacity tradeoffs on the Field Station Hardware 8-Slot Memory Tradeoff tab.',
    prerequisiteIds: ['ce-m4-6', 'ce-m8-2'],
    prerequisites: ['Synchronous counters (CE4.6)', 'ADC sensor streams (CE8.2)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE8 · PWM Actuation & Circular Ring Buffers',
    buildDiscover: {
      title: 'Balance Sampling Rate & Ring-Buffer Retention on Tight SRAM',
      prompt:
        'Explore the **2. 8-Slot Memory Tradeoff** tab on the Field Station Hardware bench below! Adjust sensor logging cadence to feel the real constraint of embedded engineering: there is no "infinite cloud RAM" on a 32 KB solar weather node—every byte of history is budgeted with a **circular ring buffer** paced by a **hardware timer**!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'memory-tradeoff',
        memorySlots: 16,
        promptHint: 'Watch what happens when write pointer `head` reaches the end of the fixed array—it wraps cleanly back to slot 0!',
      },
      insightCallout:
        'Why do embedded engineers ALWAYS size ring buffers to a **power of two** (`16, 64, 256, 1024` slots) instead of `100`? Because modulo `% 100` takes a slow multi-cycle hardware divider, whereas `% 256` is a **1-cycle bitwise AND (`idx & 0xFF`)**!',
    },
    whyItWorks: {
      title: 'PWM Switching Efficiency & Bitmask Modulo Ring Buffers',
      prompt:
        'Why dim a motor or LED with **{{term:adc-quantization|PWM}}** (switching `0 V ↔ 3.3 V` at 20 kHz) instead of a variable series resistor? When a MOSFET is fully OFF (`I = 0`) or fully ON (`V_DS ≈ 0`), transistor heat `P = V_DS · I ≈ 0 W`! Meanwhile, a power-of-two **ring buffer** turns fixed SRAM into an endless sliding window:',
      formulaReveal: {
        equation: 'V_avg = (T_high / T_period) · V_DD = Duty · V_DD     |     NextIndex = (idx + 1) & (2ᵏ − 1)',
        caption:
          '25% PWM duty on 3.3 V delivers 0.825 V average to an LED/motor with >95% power efficiency; `(idx + 1) & 63` wraps 63 → 0 in 1 picosecond!',
      },
      workedExample: {
        title: 'Sizing a Hardware Timer Compare Register for 30% PWM Duty at 20 kHz',
        problem:
          'A `48 MHz` microcontroller timer counts from `0` up to `ARR = 2,399` (`2,400` ticks per period → `48,000,000 / 2,400 = 20 kHz` ultrasonic PWM, silent to human ears!). What value should firmware write to Capture/Compare Register `CCR` so `Pin = HIGH` while `Counter < CCR` for an exact **30% duty cycle**?',
        steps: [
          {
            expression: 'Period ticks = ARR + 1 = 2,400 ticks (0 .. 2,399)',
            explanation: 'Remember 0 counts as the 1st tick, so 0..2399 spans exactly 2,400 clock ticks!',
          },
          {
            expression: 'CCR = 0.30 × 2,400 = 720',
            explanation: 'Counter ticks 0..719 output HIGH (720 ticks); ticks 720..2399 output LOW (1,680 ticks) → 720 / 2400 = 30.0%!',
          },
        ],
        takeaway:
          'Every electric vehicle inverter, drone ESC motor controller, laptop screen backlight, and buck voltage regulator runs on hardware PWM!',
      },
      goDeeper: {
        title: 'Lock-Free Single-Producer / Single-Consumer (SPSC) Interrupt Ring Buffers',
        formula: 'ISR writes buf[head] then updates head;  Main Loop reads buf[tail] then updates tail  (Empty iff head == tail)',
        body: 'When an ADC or UART hardware interrupt fires at 40 kHz while `main()` parses packets in the background, how do they share a buffer without corrupting each other? A **Single-Producer / Single-Consumer (`SPSC`) Ring Buffer** gives `head` ownership exclusively to the producer (ISR) and `tail` ownership exclusively to the consumer (`main()`): `head == tail` means **Empty**, and `((head + 1) & mask) == tail` means **Full**—achieving deterministic `O(1)` streaming with zero heap `malloc` fragmentation!',
        dimensionalOrEngineeringNote:
          'Never call `malloc()` inside safety-critical flight/medical firmware (MISRA-C / NASA JPL Rule): heap fragmentation over months of uptime causes fatal out-of-memory crashes, whereas static ring buffers run forever!',
      },
    },
    yourTurn: {
      title: 'Calculate Effective Average Voltage of a PWM Pin',
      prompt:
        'A `5.0 V` microcontroller PWM timer runs with period `1,000` ticks and high-time compare register `CCR = 650` ticks (`65%` duty cycle). What average DC voltage `V_avg` (in **Volts**) does a low-pass filter or DC motor see across that pin?',
      mathInput: {
        prompt: 'Enter V_avg in Volts:',
        correctAnswer: 3.25,
        tolerance: 0.02,
        unit: 'V',
        hint: 'Multiply duty fraction (650 / 1000 = 0.65) by 5.0 V.',
        explanation:
          '3.25 V! Switching digitally at 65% duty synthesizes a crisp analog 3.25 V average without wasting `1.75 V × I` as heat in a linear resistor.',
      },
    },
    applyIt: {
      title: 'Fast Bitmask Wraparound on a Circular Buffer',
      prompt:
        'An embedded audio driver declares `int16_t ring[64];` (`2⁶ = 64` slots, indices `0..63`) and increments `head` inside a time-critical interrupt handler.',
      quiz: {
        prompt: 'Which C/Rust expression wraps `head + 1` modulo `64` in a single 1-cycle bitwise ALU operation?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(head + 1) & 64',
            isCorrect: false,
            feedback:
              'Careful! `64` in binary is `0100_0000₂`—ANDing with `64` zeros out all lower 6 bits (`(0 + 1) & 64 = 0`)! The mask must be `2⁶ − 1 = 63`.',
          },
          {
            id: 'b',
            label: '(head + 1) & 63    (where 63 = 0x3F = 0011_1111₂)',
            isCorrect: true,
            feedback:
              'Spot on! When `head = 63`, `63 + 1 = 64 (0100_0000₂)`, and `0100_0000₂ & 0011_1111₂ = 0`—wrapping cleanly to slot 0 in 1 ALU cycle!',
          },
          {
            id: 'c',
            label: '(head + 1) | 63',
            isCorrect: false,
            feedback:
              'Bitwise OR with `63` forces all lower 6 bits to `1`, locking the index permanently at `63`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'FIFO Queues & Amortized O(1) Ops',
        bridgeTitle: 'Circular Hardware Buffers Power Software Queues',
        explanation: 'Python’s `collections.deque` and OS network packet queues use this exact head/tail circular buffer design!',
        targetLessonId: 'cs-m4-7',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m8-4',
    courseCode: 'CE8.4',
    unitId: 'ce-m8',
    title: 'Polling vs. Hardware Interrupts (IRQs) & Latched Alerts',
    centralQuestion:
      'Should your processor wake up 10,000 times a second asking "Did the smoke alarm trip yet?"—or sleep at 2 microwatts until a hardware wire taps its shoulder in 12 cycles?',
    observableOutcome:
      'Busy-wait **polling** burns 100% CPU energy and misses brief pulses between checks, whereas **Hardware Interrupts (`IRQs`)** latch transient events in an edge flip-flop, save `PC` + status automatically, vector to an **Interrupt Service Routine (`ISR`)**, and resume seamlessly.',
    interactionSummary:
      'Compare continuous polling tradeoffs against latched threshold alerts on the Field Station Hardware bench to see how hardware catches sub-millisecond spikes.',
    prerequisiteIds: ['ce-m8-1', 'ce-m5-7', 'ce-m4-2'],
    prerequisites: ['MMIO peripherals (CE8.1)', 'Hardware stack & return addresses (CE5.7)', 'Edge flip-flops (CE4.2)'],
    durationMinutes: 6,
    difficulty: 'Honors',
    standardsTag: 'CE8 · Interrupt Controllers, ISRs & Low-Power Sleep',
    buildDiscover: {
      title: 'Catch Transient Spikes With Latched Hardware Alerts',
      prompt:
        'Test threshold detection and memory/power tradeoffs across **2. 8-Slot Memory Tradeoff** and **1. Assemble & Trace Signal** on the Field Station Hardware bench below. Imagine a `50-microsecond` over-current fault spike while your main loop is busy transmitting a `20-millisecond` radio packet: **polling misses the spike completely**, whereas an edge-triggered **{{term:pipelining-hazards|hardware interrupt}} latch** catches it every single time!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'memory-tradeoff',
        initialThresholdC: 32,
        memorySlots: 16,
        promptHint: 'Compare CPU battery life when spinning in `while(!ready)` vs. sleeping in `WFI` (Wait For Interrupt) until an IRQ arrives!',
      },
      insightCallout:
        'An **Interrupt (`IRQ`)** is literally a **hardware-injected function call** that can happen between ANY two machine instructions—which is why the CPU must save `PC`, flags, and caller-saved registers onto the {{term:hardware-stack|Stack}} before running the ISR!',
    },
    whyItWorks: {
      title: 'The 5-Step Hardware Interrupt Lifecycle & ISR Golden Rules',
      prompt:
        'When an enabled peripheral asserts its `IRQ` line into the **Interrupt Controller (`NVIC` / `PLIC`)**, the CPU finishes the current instruction cleanly and executes an atomic hardware sequence:',
      formulaReveal: {
        equation: 'IRQ Sequence:  1. Latch Pending  →  2. Push {PC, Flags}  →  3. PC ← VectorTable[id]  →  4. Run ISR & Clear Flag  →  5. IRET / MRET',
        caption:
          'ARM Cortex-M’s Nested Vectored Interrupt Controller (NVIC) enters a C ISR in just **12 clock cycles** (`250 ns` at 48 MHz)!',
      },
      workedExample: {
        title: 'Comparing Battery Duty Cycle: Polling vs. Interrupt-Driven Sleep on a Coin Cell',
        problem:
          'A wireless door sensor runs on a `220 mAh` CR2032 coin cell. Active CPU polling draws `5.0 mA` continuously. In Interrupt mode (`WFI` deep sleep), the MCU draws `0.002 mA` (`2 μA`) and wakes for `1 ms` at `5.0 mA` only when the door opens (`20` times/day = `0.02 s` active out of `86,400 s`/day!). Compare battery life.',
        steps: [
          {
            expression: 'Continuous Polling (5.0 mA):  220 mAh ÷ 5.0 mA = 44 hours (< 2 days!)',
            explanation: 'Spinning in a `while` loop drains the coin cell dead before the weekend is over!',
          },
          {
            expression: 'Interrupt + Sleep:  I_avg ≈ 0.002 mA + 5.0 mA × (0.02 / 86,400) ≈ 0.002001 mA',
            explanation: 'Because the CPU sleeps 99.99998% of the day, average current is right at 2 microamps!',
          },
          {
            expression: 'Interrupt Battery Life:  220 mAh ÷ 0.002 mA ≈ 110,000 hours (> 10 years, shelf-life limited!)',
            explanation: 'Hardware interrupts turn a 44-hour toy into a 10-year maintenance-free sensor!',
          },
        ],
        takeaway:
          '**ISR Golden Rule**: Keep ISRs **short and non-blocking**—latch/copy the byte into a ring buffer, clear the hardware `InterruptPending` bit, set a flag, and return immediately!',
      },
      goDeeper: {
        title: 'What Happens If an ISR Forgets to Clear the Peripheral’s Pending Latch?',
        formula: 'Forgot `UART->ICR = CLEAR_RX`  ⇒  IRQ stays = 1  ⇒  Infinite Interrupt Storm upon IRET!',
        body: 'Here is one of embedded engineering’s most famous Rite-of-Passage bugs: a student writes a working `Timer_ISR`, sees it run, and notices `main()` **freezes completely**! Why? Because the peripheral’s edge-triggered `InterruptPending` flip-flop stays latched at `1` until software explicitly writes `1` to its **Interrupt Clear Register**! If the ISR returns (`MRET / BX LR`) while `Pending` is still `1`, the Interrupt Controller immediately re-fires the exact same ISR `12` cycles later in an infinite storm!',
        dimensionalOrEngineeringNote:
          'Atomicity hazard: If `main()` reads a 64-bit counter in two 32-bit `LOAD`s while an ISR increments it mid-way, `main()` reads a torn half-old/half-new number unless interrupts are briefly masked or atomic instructions (`LDREX/STREX`, `LR/SC`) are used!',
      },
    },
    yourTurn: {
      title: 'Compute Interrupt Entry Latency in Nanoseconds',
      prompt:
        'An ARM Cortex-M microcontroller running at `f_clk = 100 MHz` (`10 ns` per clock cycle) takes exactly `12` clock cycles from an external `IRQ` pin rising edge to executing the first instruction of your C `ISR`. How many **nanoseconds** is that hardware interrupt latency?',
      mathInput: {
        prompt: 'Enter interrupt entry latency in nanoseconds (ns):',
        correctAnswer: 120,
        tolerance: 0,
        unit: 'ns',
        hint: 'Multiply 12 clock cycles by 10 ns per cycle (at 100 MHz, T_clk = 1 / 10⁸ s = 10 ns).',
        explanation:
          '120 nanoseconds (`0.12 μs`)! In slightly over a tenth of a microsecond, hardware pushes context and begins executing your handler.',
      },
    },
    applyIt: {
      title: 'Diagnose an Infinite Interrupt Storm in Firmware Bring-Up',
      prompt:
        'Your button-press `GPIO_ISR` increments `press_count` and returns, yet pressing the button ONCE causes `press_count` to jump to `4,000,000` in one second while `main()` never executes another line!',
      quiz: {
        prompt: 'Which missing line inside `GPIO_ISR` caused this classic embedded bug?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The ISR forgot to call `sleep(5)` inside the interrupt handler.',
            isCorrect: false,
            feedback:
              'Never call blocking `sleep()` delays inside an ISR—doing so starves all lower/equal-priority interrupts and freezes system responsiveness!',
          },
          {
            id: 'b',
            label: 'The ISR forgot to clear the GPIO peripheral’s latched `InterruptPending` flag before returning, so the NVIC immediately re-entered `GPIO_ISR` on every return!',
            isCorrect: true,
            feedback:
              'Bullseye! Clearing the peripheral’s latched pending bit (`GPIO->EXTI_PR = PIN_MASK`) drops `IRQ` back to `0` so `main()` resumes cleanly (and adding switch-debounce filtering ignores mechanical bounce).',
          },
          {
            id: 'c',
            label: 'The Stack Pointer grew upward instead of downward.',
            isCorrect: false,
            feedback:
              'Hardware pushes/pops the stack symmetrically on entry and return—so without recursion, the ISR repeats cleanly millions of times while `IRQ` stays asserted!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Race Conditions & Mutual Exclusion',
        bridgeTitle: 'ISRs + Main Loop Create True Hardware Concurrency on 1 Core!',
        explanation: 'Even on a single-core microcontroller, an ISR preempting `main()` mid-update triggers the exact race conditions studied in CS8.4!',
        targetLessonId: 'cs-m8-4',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m8-5',
    courseCode: 'CE8.5',
    unitId: 'ce-m8',
    title: 'Systematic Hardware Debugging: Half-Splitting Test Points',
    centralQuestion:
      'A newly soldered 8-stage embedded board stays dead silent when you flip Power ON—how do senior hardware engineers isolate the broken stage in 3 probes instead of guessing for hours?',
    observableOutcome:
      'Treating a multi-stage signal chain (`Power → Sensor → Amplifier → ADC → CPU → Bus → Driver → Actuator`) as an ordered pipeline lets **binary half-splitting** at mid-chain test points (`TP`) isolate a fault across `N` stages in `⌈log₂ N⌉` measurements.',
    interactionSummary:
      'Trace intermediate test points along the sensor-to-alert hardware chain on the Field Station bench to isolate where expected vs. measured signals diverge.',
    prerequisiteIds: ['ce-m8-2', 'ce-m8-4'],
    prerequisites: ['Sensor-to-ADC chain (CE8.2)', 'Latched outputs & alerts (CE8.4)'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'CE8 · Silicon & PCB Fault Isolation',
    buildDiscover: {
      title: 'Probe Mid-Chain Test Points Instead of Guessing Blindly',
      prompt:
        'Inspect the complete signal chain on the Field Station Hardware bench below (**1. Assemble & Trace Signal** tab). Notice how PCB designers place labeled copper **Test Points (`TP1, TP2, TP3...`)** between stages: if the final Alert LED fails to light when the thermistor heats up, **probe the middle test point (`ADC Output`) FIRST** to throw away half the suspects in 5 seconds!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'assemble-trace',
        initialThresholdC: 25,
        promptHint: 'Check: if TP_middle (ADC code) ALREADY updates properly when °C rises, could the thermistor or voltage divider possibly be broken? No—half the board is exonerated instantly!',
      },
      insightCallout:
        '**Rule 0 ("Thou Shalt Check Voltages & Clocks First")**: before opening a logic analyzer or rewriting firmware, verify **VDD rails, Ground continuity, Reset pin inactive, and Oscillator clock ticking**—that 30-second check solves half of all lab bring-up failures!',
    },
    whyItWorks: {
      title: 'Binary Search Applied to Physical Signal Chains & Observability',
      prompt:
        'In an `N`-stage causal chain (`Stage 1 → Stage 2 → ··· → Stage N`) where Input 0 is known good and Output N is broken, probing midpoint `TP_(N/2)` cuts the suspect range in half on every measurement (**observability + controllability**):',
      formulaReveal: {
        equation: 'Probes_max(N stages) = ⌈log₂(N)⌉     |     Fault sits at Stage k  ⇔  TP_(k−1) = GOOD  and  TP_k = BAD',
        caption:
          '8 hardware stages take at most log₂(8) = 3 multimeter/scope probes instead of 8 sequential guesses!',
      },
      workedExample: {
        title: 'Isolating a Silent Audio Amplifier Board Across 8 Stages in 3 Probes',
        problem:
          'An 8-stage board (`1:Mic → 2:Preamp → 3:Filter → 4:ADC → 5:DSP → 6:DAC → 7:PowerAmp → 8:Speaker`) plays zero sound when a 1 kHz tone enters Mic. Trace 3 binary-split oscilloscope probes.',
        steps: [
          {
            expression: 'Probe 1 at TP4 (after Stage 4 ADC): reads clean 1 kHz digital samples!  ⇒  Stages 1..4 GOOD; fault in 5..8!',
            explanation: 'One probe exonerated the microphone, preamp, anti-alias filter, and ADC simultaneously.',
          },
          {
            expression: 'Probe 2 at TP6 (after Stage 6 DAC): reads clean 1 kHz analog sine wave!  ⇒  Stages 5..6 GOOD; fault in 7..8!',
            explanation: 'DSP firmware and DAC conversion are verified working—only PowerAmp (7) and Speaker (8) remain.',
          },
          {
            expression: 'Probe 3 at TP7 (after Stage 7 PowerAmp): reads 0.00 V flatline!  ⇒  Stage 7 PowerAmp is the culprit!',
            explanation: 'TP6 was GOOD and TP7 is BAD, pinpointing Stage 7 (e.g., unpopulated Shutdown pin) in 3 probes!',
          },
        ],
        takeaway:
          'Inside silicon chips with 10 billion hidden transistors where physical oscilloscope probes cannot reach, engineers wire flip-flops into **JTAG Boundary-Scan / Scan Chains** to shift internal test points out serially!',
      },
      goDeeper: {
        title: 'Design for Testability (DFT): Scan Chains & JTAG Inside Commercial CPUs',
        formula: 'Scan Mode:  All 1,000,000 D Flip-Flops rewire into one giant Shift Register (Scan_In → FF₁ → ··· → Scan_Out)!',
        body: 'How does TSMC or Intel test whether transistor #4,812,903,114 inside a sealed processor has a microscopic dust short? During manufacturing test (`ScanEnable = 1`), a MUX on every flip-flop rewires all millions of flip-flops on the chip into **Scan Chains**! Test equipment shifts known bit patterns IN (`Controllability`), pulses the functional clock **1 tick** to capture every combinational cone’s output, and shifts all millions of flip-flop bits OUT (`Observability`) to pinpoint structural stuck-at-0 / stuck-at-1 defects in milliseconds!',
        dimensionalOrEngineeringNote:
          'Oscilloscope probe tip: Always clip your scope probe’s short **Ground spring/lead** to a nearby board GND pad—without a ground clip, a scope probe just displays floating 60 Hz room noise!',
      },
    },
    yourTurn: {
      title: 'Count Maximum Half-Split Probes Across 16 Hardware Stages',
      prompt:
        'A satellite telemetry pipeline has `16` sequential hardware processing stages with accessible test points `TP1 .. TP16`. Assuming a single broken stage and a verified good input, what is the **maximum** number of test-point probes needed using binary half-splitting (`⌈log₂ 16⌉`)?',
      mathInput: {
        prompt: 'Enter the maximum number of binary-split probes for 16 stages:',
        correctAnswer: 4,
        tolerance: 0,
        unit: 'probes',
        hint: 'Each probe halves the suspect stages: 16 → 8 → 4 → 2 → 1.',
        explanation:
          'At most 4 probes (`2⁴ = 16`)—turning a tedious 16-point tear-down into a 2-minute surgical isolation!',
      },
    },
    applyIt: {
      title: 'Interpret a Mid-Chain Test-Point Measurement',
      prompt:
        'On our 4-stage Field Station board (`Stage 1: Thermistor Divider → TP1 → Stage 2: ADC → TP2 → Stage 3: CPU Threshold Logic → TP3 → Stage 4: MOSFET LED Driver`), the Overheat LED stays dark at `50 °C` (`threshold = 30 °C`). You probe the middle test point **`TP2`** (`ADC digital register`) via debugger and read **`0x000` (`0`)**!',
      quiz: {
        prompt: 'Which stages are now the prime suspects, and what should you probe next?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Stages 3 and 4 (CPU threshold code or LED MOSFET driver); probe TP3 next.',
            isCorrect: false,
            feedback:
              'Since `TP2` already reads `0` (`0 °C`), the CPU IS acting faithfully on the `0` it received! The fault happened upstream at Stage 1 or Stage 2.',
          },
          {
            id: 'b',
            label: 'Stages 1 or 2 (Thermistor Divider or ADC); probe `TP1` with a voltmeter next—if `TP1 = 2.6 V` then Stage 2 (ADC config/pin) broke; if `TP1 = 0 V` then Stage 1 (divider/wiring) broke!',
            isCorrect: true,
            feedback:
              'Crisp half-splitting! Two total measurements (`TP2` then `TP1`) isolate the exact faulty subsystem with 100% certainty.',
          },
          {
            id: 'c',
            label: 'Unsolder and replace all four components simultaneously.',
            isCorrect: false,
            feedback:
              'Shotgun part-swapping risks damaging PCB pads and hides what actually failed!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Scientific Debugging & Git Bisect',
        bridgeTitle: 'Same Binary-Search Debugging on Boards & Commits',
        explanation: 'Probing `TP_(N/2)` on a circuit board is the exact hardware twin of `git bisect` and binary-search print debugging in CS!',
        targetLessonId: 'cs-m1-4',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-m8-6',
    courseCode: 'CE8.6',
    unitId: 'ce-m8',
    title: 'The VLSI Power Wall (P = α C V² f), Dennard Scaling & Accelerators',
    centralQuestion:
      'From 1975 to 2004, CPU clock speeds jumped 1,000× (from 3 MHz to 3.8 GHz)—why have clocks stayed stuck near ~4–5 GHz for twenty years, and why did GPUs and AI NPUs take over?',
    observableOutcome:
      'When sub-micron threshold leakage halted **Dennard voltage scaling** around `V_DD ≈ 0.7–0.9 V`, pushing clock `f` higher caused chip power density (`P = α·C·V²·f + V·I_leak`) to exceed ~100 W/cm² cooling limits (**The Power Wall**)—pivoting computing toward multicore, dark silicon, and domain-specific AI/GPU accelerators.',
    interactionSummary:
      'Explore the voltage-frequency-timing envelope on the Timing Path bench to see why cranking frequency demands higher voltage—triggering cubic `P ∝ f³` thermal runaway!',
    prerequisiteIds: ['ce-m1-7', 'ce-m7-7'],
    prerequisites: ['CMOS dynamic power P = αCV²f (CE1.7)', 'Multicore & Amdahl’s Law (CE7.7)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE8 · Dennard Breakdown, Dark Silicon & AI Hardware',
    buildDiscover: {
      title: 'Why Overclocking Triggers Cubic Power Runaway',
      prompt:
        'Open the **Timing Path** analyzer below. Think through what happens when you try to boost a `4 GHz` chip to `6 GHz` (`1.5×` faster `f`): to shrink gate delay `t_logic` by `1.5×` so Slack stays ≥ 0, you ALSO have to raise `V_DD` by ~`1.5×`—multiplying dynamic power `P = α · C · V_DD² · f` by **`1.5² × 1.5 = 3.375×`**!',
      widget: {
        type: 'ce-architecture-lab',
        mode: 'timing-path',
        promptHint: 'Connect CE1.7 (P = α C V² f) with CE4.4 (f_max rises with V): together they create P ∝ V³ ≈ f³!',
      },
      insightCallout:
        '**Moore’s Law** (transistor count doubling) kept going past 2005, while **Dennard Scaling** (lowering `V_DD` at each shrink so power per mm² stayed constant) **died around 2005** because below ~0.7 V, MOSFETs refuse to turn fully OFF (`I_leak` explodes)!',
    },
    whyItWorks: {
      title: 'DVFS Cubic Scaling & Why Domain-Specific Accelerators Win 50× Energy/Op',
      prompt:
        'Look at where a general-purpose out-of-order CPU spends its energy on `ADD` (`~0.1 pJ` for the actual 32-bit adder vs. **`~50 pJ`** for instruction fetch, decode, branch prediction, register renaming, and cache tags—**99.8% overhead!**). A specialized **GPU Tensor Core / AI NPU Systolic Array** amortizes 1 instruction decode across **thousands of Multiply-Accumulate (`MAC`) ops**:',
      formulaReveal: {
        equation: 'P_total = α · C · V_DD² · f + V_DD · I_leak     |     DVFS Turbo Scaling:  f ↑ k×  ⇒  V_DD ↑ k×  ⇒  P_dyn ↑ k³×!',
        caption:
          'Cutting frequency & voltage by just 20% (`0.8×`) cuts dynamic power to `0.8³ = 0.512` (nearly HALF the watts for 80% of the speed—why Efficiency cores rock!).',
      },
      workedExample: {
        title: 'Comparing Energy Efficiency: Two Cores at Half-Clock vs. One Core at Turbo Clock',
        problem:
          'Compare running a parallelizable task on **1 core** at Turbo `(V = 1.0 V, f = 4.0 GHz)` taking `1.0 s` (`10 W`) versus spreading the exact same work across **2 cores** running at `(V = 0.65 V, f = 2.0 GHz)` so it still finishes in the **exact same `1.0 s`**!',
        steps: [
          {
            expression: '2 cores active ⇒ total switching capacitance C doubles (2× C), while f halves (0.5× f) ⇒ C · f product UNCHANGED!',
            explanation: 'Notice `2 × C × 0.5 × f = 1.0 × C · f`—total bit transitions per second are identical!',
          },
          {
            expression: 'Voltage term V² drops to (0.65 / 1.0)² = 0.4225!',
            explanation: 'Because each core only needs 2.0 GHz instead of 4.0 GHz, supply voltage safely drops from 1.0 V to 0.65 V!',
          },
          {
            expression: 'New Power = 10 W × 0.4225 = 4.23 W  (58% less heat for the EXACT same 1.0-second completion time!)',
            explanation: 'That single calculation explains why every phone, laptop, and cloud server switched from 10 GHz uniprocessors to multicore!',
          },
        ],
        takeaway:
          'In the post-Dennard **Dark Silicon** era, a modern SoC packs specialized blocks (ISP camera engine, Video codec, Neural Engine, GPU, CPU) and powers up ONLY the hyper-efficient accelerator needed right now!',
      },
      goDeeper: {
        title: 'Systolic Arrays in Google TPUs & NVIDIA Tensor Cores: Data Reuse Beats Wire Energy',
        formula: '32-bit INT8/FP16 Multiply-Accumulate ≈ 0.2 pJ   vs.   64-bit Off-Chip DRAM Read ≈ 640 pJ  (3,200× more energy!)',
        body: 'Bill Dally and Norman Jouppi highlighted the defining physical fact of 21st-century computer engineering: **moving a number from off-chip DRAM costs >1,000× more energy than doing math on it!** In a **Systolic Array** (invented by H. T. Kung and used in Google TPUs and AI NPUs), a 2D grid of `128 × 128 = 16,384` MAC units passes weights and activations rhythmically neighbor-to-neighbor on every heartbeat—performing `16,384` operations per cycle with **zero** instruction fetches, **zero** register-file lookups, and **zero** intermediate cache round-trips!',
        dimensionalOrEngineeringNote:
          'Thermal envelope anchors: Smartwatch ~`0.3 W`, Smartphone sustained ~`4–5 W`, Fanless laptop ~`12–15 W`, Air-cooled desktop ~`125 W`, Liquid-cooled datacenter AI GPU ~`700–1,200 W`!',
      },
    },
    yourTurn: {
      title: 'Compute DVFS Power Savings When Scaling Both V and f to 80%',
      prompt:
        'A mobile SoC uses Dynamic Voltage and Frequency Scaling (**DVFS**) to step down from `10.0 W` dynamic power (`V = 1.0 V, f = 2.5 GHz`) to `80%` voltage (`V_new = 0.8 V`) and `80%` clock frequency (`f_new = 2.0 GHz`) on the same workload (`α · C` unchanged). How many **Watts** of dynamic power does it draw now (`10 × 0.8² × 0.8`)?',
      mathInput: {
        prompt: 'Enter new dynamic power in Watts:',
        correctAnswer: 5.12,
        tolerance: 0.05,
        unit: 'W',
        hint: 'Multiply 10.0 W × (0.8)² × 0.8 = 10.0 × 0.512.',
        explanation:
          '5.12 W! Giving up just 20% peak clock speed cuts heat dissipation practically in HALF (`48.8%` reduction) thanks to cubic `V² · f` scaling.',
      },
    },
    applyIt: {
      title: 'Why Smartphones Include Dedicated Video & Neural Engines Beside the CPU',
      prompt:
        'A smartphone chip already has `8` general-purpose ARM64 CPU cores capable of running ANY Turing-complete algorithm—including H.265 video decoding and neural-network matrix multiplication.',
      quiz: {
        prompt: 'Why do chip architects still spend precious silicon area adding fixed-function Video Decoders and Systolic AI Accelerators?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because general-purpose CPUs cannot compute multiplication or addition.',
            isCorrect: false,
            feedback:
              'General-purpose CPUs can compute any computable function—they just spend ~99% of their energy per op on general-purpose instruction fetch, decode, branch prediction, and cache movement!',
          },
          {
            id: 'b',
            label: 'Because fixed-function pipelines and systolic arrays eliminate per-op instruction fetch/decode/register-renaming overhead and pass data neighbor-to-neighbor, achieving 20×–100× lower energy per operation inside the phone’s ~4 W thermal budget!',
            isCorrect: true,
            feedback:
              'Spot-on modern architecture insight! Playing a 10-hour movie on a hardware video block sips milliwatts, whereas software CPU decoding would drain the battery hot in ~2 hours.',
          },
          {
            id: 'c',
            label: 'Because specialized accelerators violate P = α C V² f.',
            isCorrect: false,
            feedback:
              'Every CMOS transistor obeys `P = α C V² f`—accelerators slash total switched capacitance `α · C` wasted on control and data movement per useful math operation!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Threshold 8 & Modern Acceleration',
        bridgeTitle: 'Silicon Energy Efficiency Powers Global AI & Science',
        explanation: 'Every modern astronomy telescope, genome sequencer, and AI model rests on post-Dennard specialized silicon.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-7',
    courseCode: 'CE8.7',
    unitId: 'ce-m8',
    title: 'Capstone: Engineer & Verify the Odyssey Field Station Hardware',
    centralQuestion:
      'Can you integrate sensors, ADC quantization, clocked registers, ALU threshold logic, ring-buffer memory budgets, and fault verification into one working autonomous Field Station?',
    observableOutcome:
      'Engineering a complete embedded hardware system unites analog sensor conditioning, N-bit ADC digitization, clocked CPU/FSM threshold evaluation, power-of-two circular SRAM logging, and systematic test-point verification within real power, timing, and memory budgets.',
    interactionSummary:
      'Configure sensor thresholds, trace end-to-end hardware blocks, and balance ring-buffer memory budgets across both tabs of the Odyssey Field Station Hardware bench.',
    prerequisiteIds: ['ce-m8-3', 'ce-m8-4', 'ce-m8-5', 'ce-m8-6'],
    prerequisites: ['ADC & ring buffers (CE8.2–CE8.3)', 'Interrupts & debugging (CE8.4–CE8.5)', 'Power budgets (CE8.6)'],
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'CE8 · Full-Stack Computer Engineering Capstone',
    buildDiscover: {
      title: 'Commission & Verify the Complete Odyssey Field Station',
      prompt:
        'Welcome to your Computer Engineering Capstone! Use both tabs (**1. Assemble & Trace Signal** and **2. 8-Slot Memory Tradeoff**) of the Field Station Hardware bench below to commission an autonomous solar weather & hazard station—tracing every layer you mastered from **Ohm’s Law and {{term:cmos-duality|CMOS}} switches** up through **{{term:adc-quantization|ADC}} digitization, {{term:alu|ALU}} comparisons, {{term:register-memory|SRAM}} ring buffers, and latched hardware alerts**!',
      widget: {
        type: 'ce-field-station-hw',
        initialTab: 'assemble-trace',
        initialThresholdC: 30,
        memorySlots: 32,
        promptHint: 'Verify end-to-end alert triggering in Assemble & Trace, then switch to Memory Tradeoff to budget 24-hour retention!',
      },
      insightCallout:
        'Look back at how far you have traveled: not a single box on a motherboard is a black box anymore—from a `0.8 V` MOSFET channel all the way to `TLB` page tables, `5-stage` bypass MUXes, and `NVIC` interrupts!',
    },
    whyItWorks: {
      title: 'End-to-End Co-Design: Analog → Digital → Architecture → Firmware',
      prompt:
        'Great computer engineers think **across** abstraction layers simultaneously—sizing ADC bits, SRAM ring buffers, clock periods, and sleep duty cycles so every constraint closes with safety margin:',
      formulaReveal: {
        equation: 'Retention = BufferSlots × T_sample     |     Bytes = Slots × ⌈BitsPerSample / 8⌉     |     E_day = P_sleep·T_day + N_wake·E_wake',
        caption:
          'Every architectural knob trades precision, latency, SRAM bytes, and milliwatts against concrete physical budgets!',
      },
      workedExample: {
        title: 'Full Co-Design Sign-Off for a Solar Wildfire-Watch Field Node',
        problem:
          'Your solar node samples 4 channels (Temp, Humidity, Smoke, Battery) as `16-bit` (`2-byte`) values once every `5 seconds` (`12` sample frames/minute) and must retain the last **8 hours** in a power-of-two SRAM ring buffer while keeping average power under `0.1 mW` (`3.3 V`). Size the ring buffer in bytes and verify the architecture.',
        steps: [
          {
            expression: 'Frames in 8 hours: 8 hr × 60 min/hr × 12 frames/min = 5,760 frames',
            explanation: 'Each frame packs 4 channels × 2 bytes = 8 bytes.',
          },
          {
            expression: 'Round up to power-of-two ring capacity: 2¹³ = 8,192 frames × 8 bytes = 65,536 bytes (64 KiB SRAM)',
            explanation: '8,192 slots allow 1-cycle `(head + 1) & 0x1FFF` wraparound and hold 11.37 hours of history!',
          },
          {
            expression: 'Interrupt-driven duty cycle: RTC timer wakes MCU every 5 s for 0.5 ms + analog comparator IRQ wakes instantly on smoke threshold!',
            explanation: 'Sleeping 99.99% of the time keeps average power near ~15 μW (0.015 mW)—6× better than budget while catching smoke in microseconds!',
          },
        ],
        takeaway:
          'Hardware and software are two halves of ONE unified machine—and you now speak both languages fluently.',
      },
      goDeeper: {
        title: 'Hardware Watchdog Timers & ECC Radiation Hardening in Autonomous Systems',
        formula: 'Independent Watchdog Timer (IWDG):  if Firmware fails to "pet" counter within T_timeout ⇒ Hardware Reset!',
        body: 'What if a remote mountain weather station or Mars rover suffers a cosmic-ray single-event upset (`SEU`) that flips a bit in `PC` and hangs software when the nearest human is 100 miles (or 100 million miles!) away? Production embedded systems include TWO autonomous silicon guardians: (1) **SECDED Error-Correcting Code (`ECC`) SRAM** (adding Hamming XOR parity bits so single-bit flips self-heal on every read!), and (2) an **Independent Watchdog Timer (`IWDG`)** clocked by its own separate RC oscillator that pulls the hardware `RESET` line automatically if firmware ever stops checking in!',
        dimensionalOrEngineeringNote:
          'Engineering margin rule: Always leave ≥20–30% headroom in SRAM, flash, CPU cycle budget, and battery energy for field firmware updates and cold-weather battery derating (-20 °C)!',
      },
    },
    yourTurn: {
      title: 'Size SRAM Bytes for a Power-of-Two Telemetry Ring Buffer',
      prompt:
        'Your Odyssey Field Station logs `1,024` (`2¹⁰`) multi-sensor snapshots in a circular {{term:register-memory|SRAM}} ring buffer, where each snapshot stores `4` unsigned 16-bit (`2-byte`) sensor readings (`8` bytes per snapshot). How many **bytes** of SRAM does that ring buffer occupy?',
      mathInput: {
        prompt: 'Enter total ring-buffer size in bytes (1024 × 8):',
        correctAnswer: 8192,
        tolerance: 0,
        unit: 'bytes',
        hint: 'Multiply 1,024 snapshots by 8 bytes per snapshot.',
        explanation:
          '8,192 bytes (exact `8.0 KiB`)—leaving plenty of headroom inside a standard 32 KiB or 64 KiB microcontroller SRAM!',
      },
    },
    applyIt: {
      title: 'System-Level Architecture Sign-Off Review',
      prompt:
        'A teammate proposes saving hardware parts on the wildfire station by: (1) removing the analog anti-aliasing filter before the ADC, (2) polling the smoke sensor in a tight 48 MHz `while(1)` loop with no sleep mode, and (3) allocating log entries with `malloc()` in an unbounded linked list.',
      quiz: {
        prompt: 'Which architectural redesign fixes all three field-deployment hazards cleanly?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Double the CPU clock from 48 MHz to 96 MHz so polling and malloc() run twice as fast.',
            isCorrect: false,
            feedback:
              'Doubling clock speed drains the solar battery even faster (`P ∝ V²f`), leaves heap exhaustion untouched, and still allows high-frequency noise to alias!',
          },
          {
            id: 'b',
            label: 'Add an RC anti-aliasing filter (`f_c < ½ f_s`), use WFI deep sleep woken by a periodic RTC timer + smoke-threshold hardware IRQ, and store samples in a fixed power-of-two static ring buffer + Watchdog timer!',
            isCorrect: true,
            feedback:
              'First-year university Computer Engineering mastery! Clean analog conditioning, microamp interrupt-driven architecture, deterministic O(1) memory, and self-healing reliability.',
          },
          {
            id: 'c',
            label: 'Store all sensor samples exclusively inside CPU registers R0..R15 with no SRAM.',
            isCorrect: false,
            feedback:
              '16 registers hold only 64 bytes total—far too small for multi-hour multi-sensor history!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Odyssey Field Station Software Capstone',
        bridgeTitle: 'Pair Your Hardware Station With Its CS8.7 Software Stack!',
        explanation: 'Connect your physical ADC/IRQ/ring-buffer hardware directly to the query engine and adversarial test suite in CS8.7!',
        targetLessonId: 'cs-c-5-9',
      },
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Electrochemistry & Battery Cells',
        bridgeTitle: 'How Lithium & Solar Chemistry Power Your Field Node',
        explanation: 'Explore the chemical redox reactions inside the battery cells keeping your Field Station alive overnight.',
        targetLessonId: 'chem-c-6-7',
      },
    ],
  }),
];
