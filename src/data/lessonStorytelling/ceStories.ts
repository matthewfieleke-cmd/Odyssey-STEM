import type { LessonNarrativeRegistry } from './types';

export const CE_LESSON_STORIES: LessonNarrativeRegistry = {
  // ===================== CE1: SIGNALS, THRESHOLDS & CMOS TRANSISTORS =====================
  'ce-c-1-1': {
    storyTitle: 'Why a Flashlight Bulb Stays Dark on One Wire',
    storyHook:
      'Touch the metal base of a tiny bulb straight to the `+` bump of a fresh AA battery with no second wire back to `−`: even though `+` is brimming with electrical push, the filament stays pitch-dark! Electricity isn’t a garden hose spraying electrons into open air—it moves like a taut bicycle chain that only turns when the entire loop connects back home.',
    contextWhyItMatters:
      'Every flashlight, USB cable, and computer circuit requires both a forward wire and a shared return loop (called Ground) before any electricity or information can travel.',
    basicsPlainLanguage:
      'A battery creates VOLTAGE (`V`, electrical push between two points) that drives CURRENT (`I`, charge flowing around a path). Open a switch anywhere along the path and current drops to zero EVERYWHERE around the loop instantly—while the full battery voltage sits patiently across the open switch gap waiting for the bridge to close.',
    foundationalPrinciples: [
      {
        title: 'Current Demands an Unbroken Return Loop',
        explanation:
          'Charge cannot pile up endlessly at a dead end; without a closed path back to the battery’s negative (−) terminal, steady current is strictly zero.',
      },
      {
        title: 'Voltage Sits Across Points, Current Flows Through Paths',
        explanation:
          'Full battery voltage exists right across an open switch even when current is zero, just like water pressure behind a closed faucet.',
      },
      {
        title: 'Shared Ground Gives Devices a Common Zero Baseline',
        explanation:
          'Two battery-powered boxes cannot exchange electrical signals until their 0 V negative (Ground) wires are connected together.',
      },
    ],
    storyResolution:
      'Every electrical circuit—and every digital 1 and 0—begins as a closed loop pairing a forward wire with an unbroken Ground return.',
  },

  'ce-m1-2': {
    storyTitle: 'Why Pocket Processors Don’t Melt Your Hand',
    storyHook:
      'Wire a delicate green LED straight across a 5-volt USB port with no resistor and—POP!—a bright orange flash burns it out in milliseconds! Yet drop a 300-ohm resistor in line and it glows coolly for ten years. Meanwhile, desktop CPUs in the late 1990s grew hot enough to fry an egg until engineers slashed chip voltage from `5.0 V` down to `0.8 V`.',
    contextWhyItMatters:
      'Ohm’s Law (`I = V / R`) and quadratic thermal power (`P = V² / R`) govern every resistor value, battery budget, and cooling heatsink in modern electronics.',
    basicsPlainLanguage:
      'Resistance (`R`, in Ohms `Ω`) acts like controlled friction that limits current (`I = V / R`) while turning electrical energy into heat (`P = V · I = V² / R`). Notice the square on `V²`: doubling voltage pushes twice as much current AND gives each electron twice the energy, multiplying heat by FOUR!',
    foundationalPrinciples: [
      {
        title: 'Resistance Tames Current Linearly via Ohm’s Law',
        explanation:
          'Doubling series resistance cuts loop current cleanly in half (`I = V / R`), protecting delicate pins and LEDs.',
      },
      {
        title: 'Thermal Power Scales With Voltage Squared',
        explanation:
          'Because `P = V² / R`, cutting supply voltage in half slashes heat dissipation to one-quarter (`25%`) of its former value.',
      },
      {
        title: 'Every Hardware Part Has Both Current and Watt Limits',
        explanation:
          'Safe circuit design checks that pin current stays within milliamp ratings and component heat stays below thermal limits.',
      },
    ],
    storyResolution:
      'Mastering `I = V / R` and `P = V² / R` explains both how a tiny resistor saves an LED and how sub-volt silicon fits supercomputers into pockets.',
  },

  'ce-m1-3': {
    storyTitle: 'Teaching a Voltage-Only Chip How to Feel Heat and Light',
    storyHook:
      'A computer chip’s input wire is completely blind to temperature, sunlight, and joystick tilt—the ONLY physical quantity it knows how to read is voltage! So how does your phone automatically brighten its screen when you step outdoors? Engineers pair a light-sensitive resistor with one ordinary fixed resistor in a tug-of-war over the supply voltage.',
    contextWhyItMatters:
      'Resistive voltage dividers turn temperature sensors, light sensors, force pads, battery gauges, and analog joysticks into readable voltages on virtually every gadget.',
    basicsPlainLanguage:
      'Stack resistor `R₁` on top of sensor `R₂` between `V_in` and Ground (`0 V`) and tap the wire right between them (`V_out`). Because the same series current flows through both, `R₂` claims its exact proportional share of total resistance: `V_out = V_in · R₂ / (R₁ + R₂)`. When `R₁ = R₂`, `V_out` sits dead-center at half of `V_in`!',
    foundationalPrinciples: [
      {
        title: 'Resistance Ratios Steer Midpoint Voltage',
        explanation:
          'Only the relative share `R₂ / (R₁ + R₂)` sets unloaded `V_out`—bigger `R₂` pulls `V_out` upward toward `V_in`.',
      },
      {
        title: 'Higher Resistor Scales Save Battery Current',
        explanation:
          'Two `47 kΩ` resistors give the exact same `½ V_in` midpoint as two `47 Ω` resistors while wasting `1,000×` less current.',
      },
      {
        title: 'High-Resistance Inputs Avoid Dragging Dividers Down',
        explanation:
          'Modern voltage-sensing inputs draw nearly zero current from the midpoint tap, preserving the pure unloaded divider ratio.',
      },
    ],
    storyResolution:
      'Two resistors in series translate heat, light, and motion into clean analog voltages that circuits can measure.',
  },

  'ce-m1-4': {
    storyTitle: 'Why Copying a Song a Million Times Never Adds Static',
    storyHook:
      'Photocopy a paper photograph 30 times in a row, or dub an old analog cassette tape 30 times, and static snow swallows the picture completely. Yet stream a digital song across noisy Wi-Fi, 14 internet routers, and 10 billion noisy copper chip wires, and every single note arrives 100% bit-for-bit identical to the studio recording!',
    contextWhyItMatters:
      'Digital voltage thresholds and positive noise margins are the physical magic that lets billions of imperfect analog transistors compute with zero accumulated error.',
    basicsPlainLanguage:
      'Instead of letting `2.41 V` and `2.42 V` mean different numbers, digital logic defines wide safety zones: anything below `V_IL` counts as `0`, anything above `V_IH` counts as `1`, and a **forbidden gap** sits in between. Even better, every gate outputs crisp rail voltages (`0 V` or `VDD`), **erasing** whatever wire noise accumulated on the previous hop!',
    foundationalPrinciples: [
      {
        title: 'Wide Threshold Bands Absorb Everyday Wire Noise',
        explanation:
          'Small voltage ripples inside the LOW or HIGH band never flip the interpreted `0` or `1` logic state.',
      },
      {
        title: 'Outputs Must Be Stricter Than Inputs (Noise Margins)',
        explanation:
          'Guaranteeing `V_OH > V_IH` and `V_OL < V_IL` creates positive safety cushions `NM_H` and `NM_L` on every connection.',
      },
      {
        title: 'Regenerative Gates Scrub Signals Clean Every Hop',
        explanation:
          'Unlike passive wires that only lose quality, active logic gates restore degraded voltages back to full rails at every stage.',
      },
    ],
    storyResolution:
      'Trading continuous analog precision for two regenerated voltage bands makes trillion-operation computing rock-solid.',
  },

  'ce-m1-5': {
    storyTitle: 'A Switch With Zero Moving Parts That Flips in Picoseconds',
    storyHook:
      'Early electromechanical computers clicked thousands of physical brass relays open and shut—loud, hot, and doomed whenever a moth got trapped between contacts! To reach gigahertz speeds, physicists needed a switch carved out of solid silicon crystal that opens and closes purely by electric field in ten trillionths of a second.',
    contextWhyItMatters:
      'The MOSFET transistor is humanity’s most manufactured invention—more than `10²²` MOSFETs have been fabricated, forming every CPU, GPU, and RAM chip.',
    basicsPlainLanguage:
      'An NMOS transistor sits like an electronic drawbridge between Output `Y` and `0 V` Ground. When Gate input `A` is LOW (`0 V`), the bridge stays open so a pull-up holds `Y` HIGH (`1`). Raise Gate `A` above threshold `V_th`, and its electric field attracts a thin channel of electrons that snaps `Y` straight down to `0 V`—building a solid-state **NOT gate (inverter)**!',
    foundationalPrinciples: [
      {
        title: 'Gate Electric Fields Control Conduction Without Contact',
        explanation:
          'An ultra-thin oxide insulator blocks steady gate current while letting gate voltage summon or banish a conductive channel.',
      },
      {
        title: 'Threshold Voltage Divides Cutoff From Conduction',
        explanation:
          'Below `V_th` the NMOS acts like an open gap; above `V_th` it closes a low-resistance path to Ground.',
      },
      {
        title: 'Pulling Down Against a Pull-Up Naturally Inverts Signals',
        explanation:
          'Input `0` leaves output `Y` pulled HIGH (`1`), while input `1` yanks output `Y` LOW (`0`), giving `Y = NOT A`.',
      },
    ],
    storyResolution:
      'One microscopic field-effect drawbridge turns voltage into an ultra-fast solid-state switch and logic inverter.',
  },

  'ce-m1-6': {
    storyTitle: 'Two Drawbridges in a Row vs. Side-by-Side',
    storyHook:
      'Picture a castle moat leading to Ground (`0 V`): put two drawbridges **end-to-end in series** and BOTH guards must lower their bridges before Output drains to `0`; put two drawbridges **side-by-side in parallel** and EITHER guard lowering a bridge drains Output to `0`! That simple geometry turns silicon switches into decision-making logic gates.',
    contextWhyItMatters:
      'Series and parallel transistor topologies explain why inverting **NAND** and **NOR** gates are smaller, faster, and more fundamental in silicon than AND or OR.',
    basicsPlainLanguage:
      'Wire two NMOS pull-down switches in **series** to Ground: output `Y` drops to `0` ONLY when `A = 1 AND B = 1`, which gives `Y = NOT(A AND B) = NAND`! Wire two NMOS switches in **parallel** to Ground: `Y` drops to `0` whenever `A = 1 OR B = 1`, giving `Y = NOT(A OR B) = NOR`! Non-inverting `AND` actually requires a `NAND` plus an extra `NOT` stage.',
    foundationalPrinciples: [
      {
        title: 'Series Pull-Downs Create Inverting NAND Logic',
        explanation:
          'Every series transistor must conduct simultaneously to pull output `Y` to `0`, making `(1,1) → 0` and all else `1`.',
      },
      {
        title: 'Parallel Pull-Downs Create Inverting NOR Logic',
        explanation:
          'Any single conducting parallel branch discharges `Y` to `0`, leaving `Y = 1` solely when all inputs are `0`.',
      },
      {
        title: 'Silicon Naturally Computes Inverted Primitives First',
        explanation:
          'A 2-input CMOS NAND takes 4 transistors, whereas a non-inverting 2-input AND takes 6 transistors (`NAND + NOT`).',
      },
    ],
    storyResolution:
      'Arranging transistor channels in series and parallel turns elementary circuit geometry directly into NAND and NOR decisions.',
  },

  'ce-m1-7': {
    storyTitle: 'Frank Wanlass’s 1963 Trick That Saved Battery Life Forever',
    storyHook:
      'In our simple resistor-pull-up inverter, holding a `0` burned steady battery current 24/7—multiply that tiny leak across 15 billion phone transistors and your smartphone battery would vaporize in milliseconds! In 1963, Frank Wanlass realized he could replace the leaky top resistor with an *upside-down twin transistor* that shuts OFF whenever the bottom switch turns ON.',
    contextWhyItMatters:
      'Complementary MOS (`CMOS`) cut idle chip current by over a million-fold, making wristwatches, smartphones, laptops, and billion-transistor processors physically possible.',
    basicsPlainLanguage:
      'CMOS pairs two opposite teammates: **NMOS** (bottom, conducts on `1`) and **PMOS** (top, conducts on `0`). In an inverter, `Input = 0` closes top PMOS to `VDD` while opening bottom NMOS; `Input = 1` opens top PMOS while closing bottom NMOS to `Ground`. In EVERY steady state, one switch is wide open—so steady DC current is virtually **zero**!',
    foundationalPrinciples: [
      {
        title: 'PMOS and NMOS Conduct on Opposite Logic Levels',
        explanation:
          'PMOS pulls cleanly up to `VDD` when driven by `0`, while NMOS pulls cleanly down to `Ground` when driven by `1`.',
      },
      {
        title: 'Series-Parallel Duality Prevents VDD-to-Ground Shorts',
        explanation:
          'Pairing series NMOS with parallel PMOS (or parallel NMOS with series PMOS) ensures exactly one network conducts per input state.',
      },
      {
        title: 'CMOS Spends Energy Primarily During Switching Transitions',
        explanation:
          'With near-zero static current, active chip power follows `P = α · C_L · V_DD² · f`—proportional to how often wires flip.',
      },
    ],
    storyResolution:
      'Complementary PMOS/NMOS duality gives digital chips crisp rail-to-rail signals while sipping near-zero idle power.',
  },

  // ===================== CE2: BINARY, BOOLEAN ALGEBRA & GATE MINIMIZATION =====================
  'ce-m2-1': {
    storyTitle: 'Why Hardware Engineers Speak Hexadecimal Instead of Decimal',
    storyHook:
      'Stare at a 32-wire memory address written in raw binary—`00101011110001001111000010100101`—and your eyes blur instantly! Try converting it to decimal (`734,326,949`) and all connection to individual wires disappears. Group those exact same 32 wires into neat bundles of 4 (`0x2BC4_F0A5`), and suddenly every single character maps cleanly to 4 physical copper traces!',
    contextWhyItMatters:
      'Hexadecimal (`0x00..0xFF`) is the universal language of memory maps, color codes, network packets, debuggers, and machine opcodes.',
    basicsPlainLanguage:
      'In unsigned binary, wire `i` carries power-of-two weight `2ⁱ` (`1, 2, 4, 8, 16, 32, 64, 128`), so `N` bits count from `0` up to `2ᴺ − 1` (`0..255` for 1 byte). Because `16 = 2⁴`, every 4-bit **nibble** (`0000₂ .. 1111₂`) translates directly into one **hexadecimal** digit (`0–9`, then `A=10 .. F=15`) without ever affecting neighboring nibbles!',
    foundationalPrinciples: [
      {
        title: 'Each Added Bit Doubles Unsigned Range',
        explanation:
          'An `N`-bit unsigned register represents `2ᴺ` integers spanning `0` through `2ᴺ − 1`.',
      },
      {
        title: 'Four Binary Bits Equal Exactly One Hex Digit',
        explanation:
          'Splitting bytes into upper and lower 4-bit nibbles converts binary ↔ hex on sight with zero long division.',
      },
      {
        title: 'Hex Preserves Bit Boundaries That Decimal Hides',
        explanation:
          'Bitmasks (`0x80`, `0x0F`) and power-of-two alignments remain immediately visible in base-16.',
      },
    ],
    storyResolution:
      'Positional powers of two let wires count exponentially, while hexadecimal packs every 4 wires into one crisp symbol.',
  },

  'ce-m2-2': {
    storyTitle: 'How Rolling an Odometer Backward Solved Negative Numbers',
    storyHook:
      'Early computer pioneers tried representing `−5` by sticking a `1` sign bit in front of `5` (`1101₂` in sign-magnitude)—and discovered two headaches: `1000₂` wasted a code on `"negative zero"`, and ordinary adders computed `(+5) + (−5) ≠ 0`! Then engineers noticed a car odometer at `0000`: roll it one click backward and `9999 + 0001` wraps right back to `0000`!',
    contextWhyItMatters:
      'Every modern CPU (`x86-64`, `ARM64`, `RISC-V`) uses **Two’s Complement** for signed integers so one adder handles positives, negatives, and subtraction identically.',
    basicsPlainLanguage:
      'In `N`-bit **Two’s Complement**, keep all lower bit weights positive (`1, 2, 4...`) and make ONLY the leftmost bit weight **negative (`−2ᴺ⁻¹`)**—so in 4 bits, `1000₂ = −8` and `1111₂ = −8 + 4 + 2 + 1 = −1`! To negate any number (`+5 → −5`), simply **invert every bit and add 1** (`0101₂ → 1010₂ + 1 = 1011₂ = −5`).',
    foundationalPrinciples: [
      {
        title: 'Most-Significant Bit Carries Negative Weight',
        explanation:
          'Giving bit `N−1` weight `−2ᴺ⁻¹` spans `−2ᴺ⁻¹` to `+(2ᴺ⁻¹ − 1)` with a single unique `0000₂` zero.',
      },
      {
        title: 'Bitwise Invert Plus One Negates Any Value',
        explanation:
          'Because `x + (~x) = 1111₂ = −1`, rearranging gives `−x = (~x) + 1` in hardware.',
      },
      {
        title: 'Sign Extension Preserves Value When Widening Registers',
        explanation:
          'Copying the sign bit into upper slots (`1011₂ → 1111_1011₂`) keeps `−5` equal to `−5` across wider buses.',
      },
    ],
    storyResolution:
      'Two’s complement turns modular wraparound into seamless signed arithmetic with zero extra adder circuitry.',
  },

  'exp-ce-vault-lock': {
    storyTitle: 'Two Museum Keys, One Laser Beam, Zero Software Crashes',
    storyHook:
      'A national museum vault must unlock ONLY when Curator A turns her keycard AND Chief B scans his fingerprint—AND ONLY while the infrared laser alarm beam is completely undisturbed (`0`)! Instead of relying on software that could freeze or crash, engineers wire physical logic gates so the steel bolt obeys that rule at the speed of electricity.',
    contextWhyItMatters:
      'Hardware combinational interlocks guard medical radiation beams, elevator doors, spacecraft thrusters, and CPU safety checks with mathematical certainty.',
    basicsPlainLanguage:
      'Three elementary gates act as decision bricks: **AND** outputs `1` only when ALL inputs are `1`; **OR** outputs `1` when AT LEAST ONE input is `1`; and **NOT** flips `0 ↔ 1`. Passing quiet Laser `C = 0` through a NOT gate turns "no danger" into `1`, so `(A AND B) AND (NOT C)` unlocks the vault in exactly 1 of the 8 truth-table rows!',
    foundationalPrinciples: [
      {
        title: 'AND Enforces Simultaneous Security Credentials',
        explanation:
          'Any `0` input to an AND gate vetoes the output immediately, forcing every required condition to hold at once.',
      },
      {
        title: 'NOT Converts Safe Quiet Lines Into Active Permits',
        explanation:
          'Inverting `Alarm = 0` into `Safe = 1` lets safety-clear signals gate downstream AND logic cleanly.',
      },
      {
        title: 'Exhaustive Truth Tables Prove Every Edge Case',
        explanation:
          'Checking all `2³ = 8` binary rows proves 100% that no unexpected switch combination unlocks during an alarm.',
      },
    ],
    storyResolution:
      'Three humble gates wired as `(A · B) · C′` enforce an unbreakable hardware safety contract across every possible input state.',
  },

  'ce-m2-4': {
    storyTitle: 'Cracking Mystery Silicon & Catching Cosmic-Ray Bit Flips',
    storyHook:
      'High above Earth, an energetic cosmic ray slams into a satellite’s memory chip and silently flips a `0` bit into a `1`. How can simple hardware catch that single invisible error out of billions of bits instantly? The hero is **XOR (`Exclusive-OR`)**—the gate that shouts `1` whenever two bits disagree and cancels identical bits to `0`!',
    contextWhyItMatters:
      'Truth-table probing verifies unknown logic blocks, while XOR gates power binary addition, ECC server memory, RAID disk recovery, and encryption.',
    basicsPlainLanguage:
      'A 2-input circuit has `2² = 4` input rows (`00, 01, 10, 11`), so testing all 4 rows unmasks any mystery gate completely. While **OR** outputs `1` on `(1,1)`, **XOR (`A ⊕ B`)** outputs `1` ONLY when its inputs **differ** (`01` and `10`)—making it both a **1-bit parity checker** and a **programmable inverter** (`x ⊕ 0 = x`, `x ⊕ 1 = ~x`)!',
    foundationalPrinciples: [
      {
        title: 'Exhaustive Row Probing Uniquely Identifies Combinational Gates',
        explanation:
          'Testing partial inputs can confuse OR with XOR; checking all `2ᴺ` rows leaves zero ambiguity.',
      },
      {
        title: 'XOR Computes Odd Parity and Bitwise Difference',
        explanation:
          'Chaining XOR across a word outputs `1` whenever an odd number of bits are `1`, catching any single-bit flip.',
      },
      {
        title: 'Control Bit Plus XOR Creates a Switchable Inverter',
        explanation:
          'Holding control `SUB = 0` passes `B` unchanged; flipping `SUB = 1` inverts `B` into `~B` on demand.',
      },
    ],
    storyResolution:
      'Complete truth tables remove all guesswork, and XOR’s difference-detecting symmetry unlocks arithmetic, parity, and cryptography.',
  },

  'ce-m2-5': {
    storyTitle: 'Flying Apollo 11 to the Moon Using Only One Kind of Gate',
    storyHook:
      'When MIT engineers built the Apollo Guidance Computer that steered Neil Armstrong and Buzz Aldrin onto the lunar surface in 1969, integrated circuits were brand-new and risky. Rather than gambling on ten fragile chip types, they built the ENTIRE spacecraft computer out of **5,600 identical 3-input NOR gates**—proving one universal gate can compute anything!',
    contextWhyItMatters:
      'De Morgan’s laws let chip factories optimize one tiny 4-transistor **NAND** cell to perfection and tile billions of copies into any processor.',
    basicsPlainLanguage:
      '**NAND** (`NOT-AND`) is **functionally complete**: tie both inputs of a NAND together to get **NOT** (`1` gate); follow NAND with that NOT to get **AND** (`2` gates); or invert both inputs *before* a NAND to get **OR** (`3` gates)! Why does inverting inputs turn NAND into OR? Because **De Morgan’s Law** guarantees `(A′ · B′)′ = A + B`!',
    foundationalPrinciples: [
      {
        title: 'NAND Alone Can Synthesize Every Boolean Function',
        explanation:
          'Constructing NOT, AND, and OR from 2-input NANDs proves `{NAND}` (and `{NOR}`) is universally complete.',
      },
      {
        title: 'De Morgan’s Law Swaps AND With OR Under Inversion',
        explanation:
          'Breaking an inversion bar flips `·` to `+` (and `+` to `·`): `(A · B)′ = A′ + B′` and `(A + B)′ = A′ · B′`.',
      },
      {
        title: 'Two-Level AND-OR Converts Directly Into NAND-NAND',
        explanation:
          'Double-negating any Sum-of-Products circuit turns both the AND layer and the OR layer into fast 4-transistor NANDs.',
      },
    ],
    storyResolution:
      'De Morgan’s duality lets one humble 4-transistor NAND brick build everything from lunar landers to modern GPUs.',
  },

  'ce-m2-6': {
    storyTitle: 'The Guaranteed Recipe From Any Truth Table to Working Silicon',
    storyHook:
      'When SpaceX’s Dragon spacecraft hurtles through Earth’s radiation belts, three identical flight computers calculate every thruster burn and feed a hardware **Majority Voter** (`output 1 whenever at least 2 of 3 computers output 1`). You don’t need a flash of genius to invent that voter circuit—there is a mechanical recipe that turns *any* truth table into gates on the first try!',
    contextWhyItMatters:
      'Canonical Sum-of-Products (`SOP`) synthesis is the algorithmic bridge from behavioral truth-table specs to physical gate netlists and FPGA lookup tables.',
    basicsPlainLanguage:
      'Scan down your truth table and circle every row where `Output = 1`. Build one AND **minterm** detector for each circled row (writing `A` where `A = 1` and `A′` where `A = 0` so that AND gate fires *exclusively* on its own row), then wire all those AND outputs into one final **OR gate**! The circuit matches your truth table 100% guaranteed.',
    foundationalPrinciples: [
      {
        title: 'Each Minterm Detects One Exact Input Combination',
        explanation:
          'Complementing `0`-valued inputs makes minterm `mₖ` output `1` on row `k` and `0` on all other `2ᴺ − 1` rows.',
      },
      {
        title: 'ORing Active Minterms Reproduces Any Truth Table',
        explanation:
          'Summing all `1`-rows builds a complete two-level (`AND → OR`) circuit with predictable two-stage gate delay.',
      },
      {
        title: 'Canonical Synthesis Decouples Specification From Optimization',
        explanation:
          'First prove correctness via canonical minterms, then shrink redundant gates systematically in the minimization pass.',
      },
    ],
    storyResolution:
      'Truth Table → Row Minterms → Sum-of-Products guarantees that any finite Boolean rule compiles straight into two levels of hardware.',
  },

  'ce-m2-7': {
    storyTitle: 'Maurice Karnaugh’s 1953 Folding Map That Shrinks Circuits on Sight',
    storyHook:
      'In 1953 at Bell Labs, physicist Maurice Karnaugh grew tired of pages of error-prone Boolean algebra just to shave expensive switches out of telephone exchanges. He rearranged truth-table rows onto a clever 2D grid where neighboring squares differ by *only one bit*—turning messy algebra into a visual game of spotting power-of-two rectangles!',
    contextWhyItMatters:
      'Gate minimization slashes silicon area, input capacitance, dynamic power, and manufacturing cost across billions of standard cells.',
    basicsPlainLanguage:
      'Whenever two adjacent cells like `A·B·C` and `A·B·C′` both equal `1`, variable `C` changed (`1` vs `0`) without changing the answer—meaning **`C` doesn’t matter** (`A·B·(C + C′) = A·B`)! Ordering **Karnaugh Map** columns in **Gray code (`00, 01, 11, 10`)** puts every 1-bit neighbor side-by-side (even wrapping around the edges!) so pairs cancel 1 variable and quads cancel 2!',
    foundationalPrinciples: [
      {
        title: 'Gray-Code Ordering Places One-Bit Neighbors Side-by-Side',
        explanation:
          'Labeling columns `00, 01, 11, 10` ensures horizontal, vertical, and wraparound neighbors differ in strictly 1 variable.',
      },
      {
        title: 'Power-of-Two Rectangles Cancel Changing Variables',
        explanation:
          'Grouping `2ᵏ` adjacent `1`s (`1, 2, 4, 8`) eliminates all `k` variables that flip inside the loop, keeping only fixed literals.',
      },
      {
        title: 'Largest Overlapping Groups Yield Smallest Hardware Gates',
        explanation:
          'Sharing `1` cells across maximal prime-implicant rectangles minimizes both gate count and inputs per gate.',
      },
    ],
    storyResolution:
      'Karnaugh maps turn algebraic factoring `X·Y + X·Y′ = X` into instant geometric intuition for lean, fast silicon.',
  },

  // ===================== CE3: ADDERS, MULTIPLEXERS & ALU DESIGN =====================
  'ce-half-adder': {
    storyTitle: 'Teaching Dumb Silicon Switches How to Add One Plus One',
    storyHook:
      'Crack open a calculator or processor chip under an electron microscope and you won’t find a tiny mathematician scribbling sums—only silent switches that know `0 V` and `0.8 V`. Yet in 1937, 21-year-old MIT graduate student Claude Shannon showed that wiring just **two logic gates** to the same pair of input wires makes `1 + 1` light up `10₂` (`two`) automatically!',
    contextWhyItMatters:
      'The 1-bit Half-Adder is the exact genesis point where Boolean logic becomes real arithmetic inside every CPU, GPU, and neural engine.',
    basicsPlainLanguage:
      'Write out all four 1-bit sums: `0+0=00`, `0+1=01`, `1+0=01`, and `1+1=10₂` (`Carry = 1` in the twos place, `Sum = 0` in the ones place). Look at the `Sum` column (`0, 1, 1, 0`)—that’s an **XOR** gate! Look at the `Carry` column (`0, 0, 0, 1`)—that’s an **AND** gate! Put XOR and AND side-by-side on wires `A` and `B`, and physical voltage obeys arithmetic.',
    foundationalPrinciples: [
      {
        title: 'XOR Computes Ones-Place Addition Modulo Two',
        explanation:
          'Unlike OR (which stays `1` on `1+1`), `A ⊕ B` wraps cleanly back to `0` when both inputs are `1`.',
      },
      {
        title: 'AND Detects Overflow Into the Twos Column',
        explanation:
          '`Carry = A · B` fires `1` exclusively when `1 + 1` spills a two (`2¹`) into the next place column.',
      },
      {
        title: 'Higher Columns Require a Third Carry-In Wire',
        explanation:
          'Bit 0 needs only two inputs (`Half-Adder`), while bits `1..N−1` must also add incoming carries (`Full-Adder`).',
      },
    ],
    storyResolution:
      'One XOR gate plus one AND gate bridge logic and arithmetic forever—computing `2·Carry + Sum = A + B` in picoseconds.',
  },

  'ce-m3-2': {
    storyTitle: 'Chaining Domino Carries Across 64 Bits of Math',
    storyHook:
      'Remember adding `79 + 1` on paper in elementary school? `9 + 1` writes `0` and carries `1` into the tens column, where `7 + 0 + 1` becomes `8` (`80`). To scale our 1-bit Half-Adder up to a 64-bit supercomputer adder, every column after the ones place needs a third front door to welcome carries arriving from its neighbor on the right!',
    contextWhyItMatters:
      'Chained Full-Adders (and their logarithmic Carry-Lookahead cousins) perform every integer addition, memory address calculation, and PC increment in a CPU.',
    basicsPlainLanguage:
      'A **Full-Adder** sums three single bits (`A`, `B`, and `C_in`) into `Sum = A ⊕ B ⊕ C_in` (odd parity: `1` when one OR all three inputs are `1`) and `C_out = A·B + C_in·(A ⊕ B)` (majority vote: `1` whenever at least TWO inputs are `1`). Wiring `C_out` of column `i` into `C_in` of column `i+1` builds an `N`-bit **Ripple-Carry Adder**!',
    foundationalPrinciples: [
      {
        title: 'Full-Adders Sum Three Bits Into Two Weighted Wires',
        explanation:
          'Two Half-Adders and an OR gate evaluate `A + B + C_in ∈ {0, 1, 2, 3}` as `00₂, 01₂, 10₂, 11₂`.',
      },
      {
        title: 'Columns Either Generate, Propagate, or Kill Carries',
        explanation:
          '`A·B = 1` generates a brand-new carry; `A ⊕ B = 1` propagates an incoming `C_in` onward; `0,0` kills carries.',
      },
      {
        title: 'Ripple Delay Scales With Bit Width Unless Lookahead Steps In',
        explanation:
          'Worst-case ripple traverses all `N` stages (`O(N)`), motivating `O(log₂ N)` parallel-prefix trees in gigahertz CPUs.',
      },
    ],
    storyResolution:
      'Tiling identical 3-input Full-Adders turns 1-bit switch logic into 8-, 32-, and 64-bit arithmetic engines.',
  },

  'ce-c-3-5': {
    storyTitle: 'Where Did the 4 Go? The $370 Million Ariane 5 Overflow Lesson',
    storyHook:
      'On June 4, 1996, Europe’s brand-new Ariane 5 rocket roared skyward—and veer-exploded 37 seconds later because software squeezed a 64-bit sideways velocity number into a **16-bit signed register** (max `+32,767`), wrapping `+32,768` into a giant negative number that yanked the rocket nozzles sideways! On our 2-bit bench, `3 + 1` (`11₂ + 01₂`) similarly reads `00₂` when the `4`s bit spills out the top!',
    contextWhyItMatters:
      'Hardware overflow flags (`C` and `V`) and logarithmic bit-width sizing (`⌈log₂ M⌉`) prevent silent wraparound bugs in rockets, medical pumps, and bank ledgers.',
    basicsPlainLanguage:
      'An `N`-bit register only has `N` flip-flops—any bit `N+1` falls off the cliff unless caught! Hardware raises **Carry (`C = C_N`)** when *unsigned* math wraps past `2ᴺ − 1`, and raises **Overflow (`V = C_(N−1) ⊕ C_N`)** when two same-sign *two’s complement* numbers wrap into the opposite sign (`+7 + +1 = −8` in 4 bits). To hold `0..Max` safely, size `N = ⌈log₂(Max + 1)⌉` bits!',
    foundationalPrinciples: [
      {
        title: 'Fixed-Width Registers Compute Modulo Two-to-the-N',
        explanation:
          'When `3 + 1 = 100₂` meets a 2-bit register, the `4`s bit exits on `Carry-Out`, leaving `00₂` in the sum wires.',
      },
      {
        title: 'Unsigned Carry Differs From Signed Overflow',
        explanation:
          'In 4 bits, `1111₂ + 0001₂` overflows unsigned (`15+1→0, C=1`) while succeeding cleanly as signed (`−1+1=0, V=0`)!',
      },
      {
        title: 'Ceiling Base-Two Logarithms Size Safe Registers',
        explanation:
          'Counting `M` states without rollover requires `N` bits satisfying `2ᴺ ≥ M` (e.g., counting `0..20` needs `5` bits, `2⁵ = 32`).',
      },
    ],
    storyResolution:
      'Watching `C` and `V` flags—and sizing registers with `2ᴺ ≥ M`—ensures no carried bit ever vanishes silently again.',
  },

  'ce-m3-4': {
    storyTitle: 'Four XOR Gates Turn an Adder Into a Subtractor for Free',
    storyHook:
      'Suppose your boss asks you to add subtraction (`A − B`) to a 64-bit adder chip. Building a whole second 64-bit "borrow-subtractor" circuit next to the adder would double silicon area! Then you remember `A − B = A + (−B) = A + (~B + 1)`—and spot an unused `Carry-In` wire sitting right on bit 0 of your existing adder!',
    contextWhyItMatters:
      'Unified adder-subtractors power every CPU’s `ADD`, `SUB`, `NEG`, `CMP`, and `SLT` instructions inside one shared arithmetic block.',
    basicsPlainLanguage:
      'Pass each bit of `B` through a 2-input **XOR gate** controlled by wire `SUB`, and tie the adder’s rightmost `C₀` wire to `SUB` as well! When `SUB = 0`, `B ⊕ 0 = B` and `C₀ = 0`, computing **`A + B`**. Flip `SUB = 1`, and the XORs invert `B` into `~B` while `C₀ = 1` injects the `+ 1`—computing **`A + (~B) + 1 = A − B`** in the exact same Full-Adders!',
    foundationalPrinciples: [
      {
        title: 'Subtraction Rewrites Into Two’s Complement Addition',
        explanation:
          'Computing `A + (~B) + 1` eliminates dedicated borrow chains completely.',
      },
      {
        title: 'XOR Plus Initial Carry-In Reconfigures Hardware Live',
        explanation:
          'One control bit `SUB` flips all `N` bits of `B` AND supplies `+1` on `C₀` with zero extra adder delay stages.',
      },
      {
        title: 'Hardware Comparisons Reuse Subtraction Flags',
        explanation:
          'Instructions like `CMP` and `BEQ/BLT` simply subtract `A − B` and inspect `Zero`, `Negative`, and `Overflow` flags.',
      },
    ],
    storyResolution:
      'Pairing XOR controllable inverters with `C₀ = SUB` gives one adder circuit mastery over addition, subtraction, and comparison.',
  },

  'ce-m3-5': {
    storyTitle: 'The Digital Railroad Switch Steering Traffic at Gigahertz Speed',
    storyHook:
      'Inside a CPU, the adder computes `A + B`, the AND bank computes `A & B`, and the XOR bank computes `A ^ B` *all at the exact same picosecond*! How does only the ONE result your instruction asked for reach the destination register? Meet the **Multiplexer (`MUX`)**—the railroad track switch of digital hardware.',
    contextWhyItMatters:
      'Multiplexers steer register reads, immediate constants, ALU outputs, memory writebacks, and branch targets across every datapath.',
    basicsPlainLanguage:
      'A `2-to-1 MUX` takes two data wires (`D₀`, `D₁`) and one **Select** wire (`S`): when `S = 0`, output `Y` mirrors `D₀`; when `S = 1`, output `Y` mirrors `D₁` (`Y = S′·D₀ + S·D₁`). Scale it up and **`n` select bits choose 1 winner out of `2ⁿ` inputs** (`5` select bits pick `1` register out of `32`!), while `64` MUXes side-by-side switch an entire 64-bit highway at once.',
    foundationalPrinciples: [
      {
        title: 'Select Bits Exponentially Scale Input Channels',
        explanation:
          'Just `n` binary select wires steer `2ⁿ` input channels (`2` bits → `4` channels, `5` bits → `32` channels).',
      },
      {
        title: 'Hardware Computes Candidates in Parallel Then Selects',
        explanation:
          'Functional units run concurrently while a fast output MUX picks the active opcode’s bus.',
      },
      {
        title: 'Fixed-Input MUXes Double as Programmable Lookup Tables',
        explanation:
          'Wiring truth-table `0/1` bits to `D₀..D_(2ⁿ−1)` turns a `2ⁿ-to-1` MUX into an FPGA Lookup Table (`LUT`).',
      },
    ],
    storyResolution:
      'Multiplexers turn rigid point-to-point wires into reconfigurable gigahertz data highways.',
  },

  'ce-m3-6': {
    storyTitle: 'Waking Up Mailbox #638 While a Million Neighbors Stay Asleep',
    storyHook:
      'Imagine a post office wall with `1,024` locked mailboxes: when the CPU asks to read Mailbox #638 (`1001111110₂`), if even *two* doors swung open onto the shared hallway wire at once, their contents would smash together! Somehow just `10` binary address wires must unlock Door #638 and keep all `1,023` other doors bolted shut.',
    contextWhyItMatters:
      'Binary `n-to-2ⁿ` decoders drive every SRAM/DRAM memory wordline, CPU opcode table, and memory-mapped peripheral chip-select.',
    basicsPlainLanguage:
      'An **`n-to-2ⁿ` Decoder** is the exact structural mirror of a MUX: feed in an `n`-bit binary number `k`, and output wire `Yₖ` turns **`1`** while all other `2ⁿ − 1` output wires stay strictly **`0`** (**one-hot encoding**)! Inside, a decoder is simply all `2ⁿ` canonical AND minterms standing side-by-side.',
    foundationalPrinciples: [
      {
        title: 'One-Hot Outputs Guarantee Mutual Exclusion',
        explanation:
          'When enabled, strictly ONE output wire `Yₖ` asserts `1`, preventing multi-row collisions in memory and buses.',
      },
      {
        title: 'Decoders Expand Compact Addresses Exponentially',
        explanation:
          '`10` binary wires drive `1,024` wordlines; `2D` row+column decoders scale effortlessly to gigabyte RAM arrays.',
      },
      {
        title: 'Upper Address Decoders Partition System Memory Maps',
        explanation:
          'Decoding high address bits selects *which* chip (Flash, RAM, or GPIO) wakes up while low bits pick the internal offset.',
      },
    ],
    storyResolution:
      'One-hot binary decoders turn compact binary indices into laser-precise hardware enable lines.',
  },

  'ce-m3-7': {
    storyTitle: 'Snapping Adders, Logic & MUXes Into One Thinking ALU',
    storyHook:
      'Every piece of combinational math and logic is now sitting on your workbench: a unified two’s complement adder-subtractor, bitwise `AND / OR / XOR` banks, comparison logic, and a multi-channel output MUX. Bolt them into one V-shaped silicon block controlled by `ALUOp`, and you have forged the **Arithmetic Logic Unit (`ALU`)**—the calculating heart of every processor!',
    contextWhyItMatters:
      'Every math expression, array index, bitmask, and conditional `if` test in software passes straight through the CPU’s ALU and status flags.',
    basicsPlainLanguage:
      'Operands `A` and `B` enter the **ALU** and feed arithmetic and bitwise units in parallel; `ALUOp` steers the output **MUX** to pick the requested `Result` (`ADD, SUB, AND, OR, XOR, SLT`). Simultaneously, a wide **NOR gate** checks all result wires (`Z = 1` iff every bit of `Result` is `0`), alongside Sign (`N`), Carry (`C`), and Overflow (`V`) flags!',
    foundationalPrinciples: [
      {
        title: 'Opcode-Driven Multiplexing Unifies Arithmetic and Logic',
        explanation:
          'One clean `ALUOp` control bus selects among addition, subtraction, bitwise ops, shifts, and comparisons.',
      },
      {
        title: 'Wide NOR Reduction Computes the Zero Status Flag',
        explanation:
          '`Z = (R_(N−1) + ··· + R₀)′` outputs `1` if and only if all `N` result bits equal `0`.',
      },
      {
        title: 'Combinational ALUs Still Need External Memory to Sequence Steps',
        explanation:
          'Because ALU outputs vanish the instant inputs change, sequential registers (Subtopic 4) are needed to hold results.',
      },
    ],
    storyResolution:
      'The ALU crowns combinational logic—ready to team up with clocked memory to become a programmable computer.',
  },

  // ===================== CE4: FLIP-FLOPS, TIMING PATHS & STATE MACHINES =====================
  'ce-c-4-1': {
    storyTitle: 'Teaching Forgetful Logic Gates How to Remember Forever',
    storyHook:
      'Every circuit in Subtopics 1–3 had total amnesia: release the input switch and the output forgets instantly! How can memoryless gates remember whether you pressed `"Start"` ten minutes ago? Wire two NOT gates in a tight circle—Output 1 into Input 2, and Output 2 right back into Input 1—and suddenly the loop locks itself into one of two stable memories!',
    contextWhyItMatters:
      'Cross-coupled bistable feedback is the physical mechanism behind every CPU register, L1/L2/L3 SRAM cache cell, and hardware status latch.',
    basicsPlainLanguage:
      'Two inverters biting each other’s tails have TWO self-reinforcing states: `(Q=1, Q̄=0)` and `(Q=0, Q̄=1)`. Replacing plain NOT gates with 2-input **NOR** gates adds `Set (S)` and `Reset (R)` handles: pulse `S = 1` briefly to tip the loop into `Q = 1`, return `(S=0, R=0)`, and feedback holds `Q = 1` indefinitely while power stays on!',
    foundationalPrinciples: [
      {
        title: 'Closed Inverting Feedback Creates Two Stable Equilibria',
        explanation:
          'Even-numbered inverter loops reinforce `0 → 1 → 0` or `1 → 0 → 1`, storing `1` bit of state continuously.',
      },
      {
        title: 'Set and Reset Pulses Tip the Bistable Loop',
        explanation:
          '`S=1, R=0` writes `1`; `S=0, R=1` writes `0`; `S=0, R=0` remembers the prior state.',
      },
      {
        title: 'Asserting Set and Reset Together Triggers a Race Hazard',
        explanation:
          'Driving `S=1, R=1` on a NOR latch forces both outputs to `0` and races unpredictably upon release—cured by gated D inputs.',
      },
    ],
    storyResolution:
      'Looping an output wire back to an earlier input crosses the historic boundary from memoryless logic into sequential memory.',
  },

  'ce-m4-2': {
    storyTitle: 'Why a Revolving Door Fails Where a Spaceship Airlock Succeeds',
    storyHook:
      'Suppose you wire a counter `x ← x + 1` through a simple level-sensitive latch that stays wide open for the entire 5-nanosecond HIGH half of the clock: `x` races around the adder `0 → 1 → 2 → 3...` twenty-five times in a single pulse! To tame feedback loops, engineers placed TWO opposite-phase latches back-to-back like a **spaceship double airlock**.',
    contextWhyItMatters:
      'Edge-triggered **D Flip-Flops** synchronize billions of transistors across every CPU, GPU, and FPGA so state advances cleanly one step per clock edge.',
    basicsPlainLanguage:
      'While `CLK = 0`, the front **Leader** door is open (watching `D`) while the back **Follower** door is bolted shut (holding old `Q`). At the exact instant `CLK` rises `0 → 1`, the Leader slams shut—freezing a crisp snapshot of `D`—right as the Follower opens to display it! Wiggling `D` between rising edges does nothing at all.',
    foundationalPrinciples: [
      {
        title: 'Transparent Latches Pass Signals Throughout a Clock Level',
        explanation:
          'Level-sensitive latches act like open windows while enabled, allowing multi-hop race-through inside feedback loops.',
      },
      {
        title: 'Leader–Follower Airlocks Capture State Only on Clock Edges',
        explanation:
          'Opposite-phase latches ensure no continuous path ever connects `D` straight through to `Q`.',
      },
      {
        title: 'Edge Triggering Slices Continuous Time Into Discrete Cycles',
        explanation:
          'Every rising `0 → 1` edge cleanly advances `State_k → State_(k+1)` regardless of mid-cycle combinational glitches.',
      },
    ],
    storyResolution:
      'The rising-edge D flip-flop acts like a picosecond camera shutter, turning chaotic analog time into orderly digital clock cycles.',
  },

  'ce-m4-3': {
    storyTitle: 'Keeping One Clean Heartbeat Across Billions of Flip-Flops',
    storyHook:
      'Inside a 4 GHz processor, the master clock beats 4 billion times a second on EVERY register—yet register `R5` might need to hold your game score untouched for ten million cycles before updating! Beginners try putting an AND switch on `R5`’s clock wire—and accidentally create phantom glitch ticks that corrupt `R5`!',
    contextWhyItMatters:
      'Load-enabled multi-bit registers (`PC, IR, SP, R0..R31`) form the synchronous storage backbone of every processor datapath.',
    basicsPlainLanguage:
      'Line up `N` D flip-flops on the **exact same clean `CLK` wire**, and place a **2-to-1 MUX** right in front of each `D` input controlled by `Load`: when `Load = 0`, the MUX loops old `Q` right back into `D` (`recirculating hold`); when `Load = 1`, the MUX feeds `Data_In` into `D` to capture fresh bits on the next rising clock edge!',
    foundationalPrinciples: [
      {
        title: 'Parallel Flip-Flops Bundle Bits Into Word Registers',
        explanation:
          '`N` edge-triggered D flip-flops clocked together store and output an entire `N`-bit word simultaneously.',
      },
      {
        title: 'Recirculating Input MUXes Enable Selective Updates',
        explanation:
          '`D = Load ? Data_In : Q` holds stored bits across millions of clock edges until `Load = 1`.',
      },
      {
        title: 'Keeping Clock Trees Pure Prevents Skew and False Edges',
        explanation:
          'Routing `Load` to the D-input MUX rather than gating `CLK` with raw AND logic eliminates glitch-induced corruption.',
      },
    ],
    storyResolution:
      'Pairing D flip-flops with recirculating MUXes lets every register dance to one synchronized clock while updating strictly on command.',
  },

  'ce-m4-4': {
    storyTitle: 'Why Your Laptop Runs at 4 GHz Instead of 400 GHz',
    storyHook:
      'Think of two relay runners (`Register A` and `Register B`) snapping batons on every click of a metronome: when the metronome clicks, Runner A has to react (`t_clk-q`), sprint across the longest obstacle course of logic gates (`t_logic,max`), and plant the baton firmly in Runner B’s hand (`t_setup`) *before* the next click! Click the metronome too fast, and Runner B grabs empty air!',
    contextWhyItMatters:
      'Static Timing Analysis (`STA`) and critical-path optimization determine the maximum safe clock frequency (`f_max`) of every commercial chip.',
    basicsPlainLanguage:
      'Signals aren’t infinitely fast—charging each CMOS gate takes picoseconds (**propagation delay**). Between consecutive rising clock edges (`T_clk = 1 / f`), the **single slowest path** on the entire chip (**Critical Path**) must satisfy `T_clk ≥ t_clk-q + t_logic,max + t_setup`. Any leftover cushion (`T_clk − T_min`) is positive **Timing Slack**!',
    foundationalPrinciples: [
      {
        title: 'Slowest Register-to-Register Path Dictates Max Clock Rate',
        explanation:
          'Speeding up already-fast paths never raises `f_max`; only shortening the critical path shrinks `T_min`.',
      },
      {
        title: 'Three Delays Sum Into Minimum Clock Period',
        explanation:
          'Launch `t_clk-q`, worst-case combinational `t_logic,max`, and capture `t_setup` must all fit inside `T_clk`.',
      },
      {
        title: 'Positive Timing Slack Guards Against Heat and Voltage Droop',
        explanation:
          'Production silicon requires `Slack ≥ 0` across worst-case hot temperature and low-voltage operating corners.',
      },
    ],
    storyResolution:
      'Every gigahertz rating on a CPU box is ultimately `1 / T_min` along that chip’s tightest critical path.',
  },

  'ce-m4-5': {
    storyTitle: 'The Bug That Fails Even at 1 Hz—and Balancing on a Razor’s Edge',
    storyHook:
      'Imagine celebrating when your newly fabricated $5 million test chip arrives from the foundry—only to see it glitch at `1 GHz`. You dial the lab clock down to `100 MHz`, then `1 MHz`, then `1 click per second`... and it STILL fails! Meanwhile, what happens when an outside human button press flips at the *exact picosecond* the clock shutter clicks?',
    contextWhyItMatters:
      'Hold-time closure prevents silicon spin failures, and two-flip-flop synchronizers prevent asynchronous inputs from crashing multi-clock systems.',
    basicsPlainLanguage:
      '**Setup** checks the *slowest* path to the *next* clock edge (so slowing `T_clk` fixes setup bugs), whereas **Hold (`t_ccq + t_cd,min ≥ t_hold + t_skew`)** checks that a *super-fast* wire doesn’t overwrite a neighbor on the **SAME** clock edge (`T_clk` isn’t even in the equation—fixed by adding tiny delay buffers!). For asynchronous external pins that inevitably violate setup/hold (`metastability`), **two flip-flops in series** give a full cycle to settle cleanly!',
    foundationalPrinciples: [
      {
        title: 'Hold Constraints Guard Same-Edge Fast Paths Independently of Clock Speed',
        explanation:
          'Because `T_clk` cancels out on the same edge, lowering frequency never cures a hold violation—silicon delay buffers do.',
      },
      {
        title: 'Violating Setup or Hold Can Trap a Latch Halfway (Metastability)',
        explanation:
          'Asynchronous inputs occasionally land right on the unstable midpoint voltage `V_M`, lingering briefly undecided.',
      },
      {
        title: 'Two-Flip-Flop Synchronizers Boost Reliability Exponentially',
        explanation:
          'Giving `FF1` one full clock period before `FF2` samples raises Mean Time Between Failures (`exp(T_clk/τ)`) to billions of years.',
      },
    ],
    storyResolution:
      'Closing both slow setup paths and fast hold paths—while quarantining outside signals through 2-FF synchronizers—makes synchronous chips bulletproof.',
  },

  'ce-m4-6': {
    storyTitle: 'Why Every Quartz Wristwatch Vibrates at Exactly 32,768 Hz',
    storyHook:
      'Pop the back off a $15 digital watch or check your laptop’s motherboard Real-Time Clock crystal and you’ll find a tiny quartz tuning fork vibrating at a weirdly specific number: **32,768 times per second**! Why not a neat round `10,000` or `50,000`? Because `32,768 = 2¹⁵`—and every bit of a binary counter cuts frequency cleanly in half!',
    contextWhyItMatters:
      'Synchronous binary counters generate precision clock prescalers, stopwatch timers, PWM waveforms, and sequential memory addresses (`PC + 1`).',
    basicsPlainLanguage:
      'Loop an `N`-bit register’s output `Q` through a `+1` adder back to `D` (`Q_next = (Q + 1) mod 2ᴺ`). Watch each bit column as it counts `0000 → 0001 → 0010...`: `Q₀` toggles at `f / 2`, `Q₁` at `f / 4`, `Q₂` at `f / 8`, and bit `14` of a 15-bit counter divides `32,768 Hz` down to an exact **`1.000 Hz`** once-per-second tick!',
    foundationalPrinciples: [
      {
        title: 'Feedback Incrementers Count Modulo Two-to-the-N',
        explanation:
          'All `N` flip-flops share one master clock so `0111₂ → 1000₂` and `1111₂ → 0000₂` transition simultaneously without ripple glitches.',
      },
      {
        title: 'Each Counter Bit Halves Signal Frequency',
        explanation:
          'Output bit `Qₖ` completes one cycle every `2ᵏ⁺¹` clocks, acting as an ultra-low-power hardware frequency divider.',
      },
      {
        title: 'Terminal-Count Clear MUXes Build Custom Moduli',
        explanation:
          'Detecting state `M − 1` (like `9 = 1001₂`) and synchronously loading `0` creates exact base-10 or custom-period timers.',
      },
    ],
    storyResolution:
      'One register plus a `+1` loop keeps perfect time from sub-nanosecond CPU cycles all the way up to calendar seconds.',
  },

  'ce-m4-7': {
    storyTitle: 'A Brain With Zero Software: Hardware Finite State Machines',
    storyHook:
      'Before a CPU can run its very first instruction, *something* has to sequence `Step 1: Fetch → Step 2: Decode → Step 3: Execute`! If that controller needed a smaller CPU inside it, you’d have infinite turtles all the way down! Instead, sequential controllers are pure **Hardware Finite State Machines (`FSMs`)** built from one State Register and two blocks of gates.',
    contextWhyItMatters:
      'Hardware FSMs orchestrate traffic lights, USB/PCIe link handshakes, DDR memory controllers, cache coherence engines, and CPU control units.',
    basicsPlainLanguage:
      'Any `M`-state hardware controller splits into three clean pieces: (1) a clocked **State Register** holding current state `S_t` (`⌈log₂ M⌉` flip-flops), (2) **Next-State gates** computing `S_(t+1) = δ(S_t, Inputs)`, and (3) **Output gates** (`Moore`: outputs depend ONLY on `S_t`, glitch-free; `Mealy`: outputs depend on `S_t` and live `Inputs`, reacting 1 cycle faster)!',
    foundationalPrinciples: [
      {
        title: 'State Registers Decouple Past History Into Finite Codes',
        explanation:
          'Instead of remembering infinite input history, `K` flip-flops summarize everything needed into one of `2ᴷ` states.',
      },
      {
        title: 'Next-State and Output Blocks Are Pure Combinational Truth Tables',
        explanation:
          'Once state codes are assigned, both logic clouds synthesize mechanically via Sum-of-Products and K-maps.',
      },
      {
        title: 'Moore Trades Latency for Glitch-Free Synchronous Outputs',
        explanation:
          'Moore outputs change cleanly only on clock edges, whereas Mealy outputs respond immediately to input changes.',
      },
    ],
    storyResolution:
      'Combining a clocked State Register with K-map logic builds self-sequencing hardware controllers with zero software required.',
  },

  // ===================== CE5: MEMORY ARRAYS, BUSES & INSTRUCTION SETS =====================
  'ce-m5-1': {
    storyTitle: 'Why Slot #1,000,000 Is Just as Fast to Reach as Slot #0',
    storyHook:
      'In 1950s computer rooms, spinning reels of magnetic tape took 45 seconds of loud rewinding to reach a record at the far end of the reel! Engineers dreamed of a memory grid where jumping to address `#999,999` took the *exact same nanosecond* as reading address `#0`—giving birth to **Random-Access Memory (`RAM`)**.',
    contextWhyItMatters:
      'Every array lookup, variable read, stack frame, and pixel framebuffer relies on `O(1)` matrix-decoded Random-Access Memory.',
    basicsPlainLanguage:
      'Arrange memory cells in `2ᴬ` horizontal rows of `W`-bit words. Feed an `A`-bit **Address** into a one-hot decoder to raise ONE horizontal **wordline**, connecting that single row’s `W` cells onto `W` vertical **bitlines** for reading or writing! Adding just `1` extra wire to the address bus **doubles** total rows (`10` wires = `1K`, `20` = `1M`, `30` = `1G`).',
    foundationalPrinciples: [
      {
        title: 'Address Decoders Deliver Constant-Time Random Access',
        explanation:
          'Any address `0 .. 2ᴬ − 1` activates its wordline in identical gate delay regardless of numeric position.',
      },
      {
        title: 'Address Width Scales Exponentially While Word Width Scales Linearly',
        explanation:
          'Total bits equal `2ᴬ × W`—each added address pin doubles capacity, while data pins set parallel transfer width.',
      },
      {
        title: 'Addresses Name Locations Whereas Data Holds Contents',
        explanation:
          'Keeping pointer indices (`Addr`) distinct from stored values (`Mem[Addr]`) underpins all low-level programming.',
      },
    ],
    storyResolution:
      'Wordline decoders intersecting vertical bitlines turn dense silicon grids into instant-access numbered mailboxes.',
  },

  'ce-m5-2': {
    storyTitle: 'Flip-Flops, Leaky Buckets, and Quantum Vaults: Why Computers Need Three Memories',
    storyHook:
      'Students always ask a brilliant question: *"If CPU cache SRAM answers in 1 nanosecond while main DRAM takes 60 nanoseconds, why not build all 16 GB of laptop RAM out of SRAM?"* Do the transistor math (`824 billion` SRAM transistors!) and you’d have a $5,000 chip the size of a dinner plate—and unplugging it would STILL erase your files!',
    contextWhyItMatters:
      'Understanding **6T SRAM**, **1T1C DRAM**, and **3D NAND Flash** explains why every phone and server combines L1/L2/L3 caches, DDR RAM, and NVMe SSDs.',
    basicsPlainLanguage:
      'Three physical cell designs split the job: **6-Transistor SRAM** locks bits in fast cross-coupled inverters (`~1 ns`, bulky—used for on-chip **Caches**); **1-Transistor-1-Capacitor DRAM** stores charge in tiny deep trenches (`~10×` denser for **Main RAM**, though reading drains the bucket and leakage needs refresh every `64 ms`); and **NAND Flash** tunnels electrons into insulated traps that survive years with power OFF (**SSDs**)!',
    foundationalPrinciples: [
      {
        title: 'Six-Transistor SRAM Wins Speed Without Refresh Overhead',
        explanation:
          'Active bistable feedback delivers sub-nanosecond L1/L2 cache hits as long as supply voltage stays applied.',
      },
      {
        title: 'One-Capacitor DRAM Packs Gigabyte Density via Periodic Refresh',
        explanation:
          'Shrinking each bit to `1T + 1C` enables affordable 16–128 GB main memory, managed by sense-amp writeback and 64 ms refresh.',
      },
      {
        title: 'Floating-Gate NAND Flash Retains Terabytes With Zero Power',
        explanation:
          'Quantum-tunneled trapped charge stores OS and user files non-volatilely across microsecond block accesses.',
      },
    ],
    storyResolution:
      'Layering fast SRAM caches in front of dense DRAM and non-volatile Flash gives computers the illusion of memory that is simultaneously fast, huge, cheap, and permanent.',
  },

  'ce-m5-3': {
    storyTitle: 'Walkie-Talkie Etiquette on Copper Wires & Multi-Port Register Hubs',
    storyHook:
      'Give eight kids walkie-talkies tuned to Channel 1 and have two kids hold down `TALK` at the exact same time—all anyone hears is screeching static! Worse, on a circuit board, if Chip A drives a shared wire to `3.3 V` while Chip B drives that same wire to `0 V`, a direct short circuit roasts both output transistors!',
    contextWhyItMatters:
      'Tri-state (`Hi-Z`) arbitration protects external I/O buses, while dual-read / single-write **Register Files** feed two operands into a CPU’s ALU every single clock tick.',
    basicsPlainLanguage:
      'External shared buses use **Tri-State Buffers** with THREE modes: `1`, `0`, and **`Hi-Z` (`High-Impedance` = electrically unplugged!)** so all listeners stay unplugged while ONE talker drives the bus. Inside the CPU core, the **Register File** uses two independent **MUX trees** to read `Rs1` and `Rs2` simultaneously in ~150 ps, plus a one-hot decoder to write `Rd` on the clock edge!',
    foundationalPrinciples: [
      {
        title: 'High-Impedance Disconnects Idle Drivers From Shared Buses',
        explanation:
          'Turning off both PMOS and NMOS output switches (`Hi-Z`) lets multiple chips time-share external pins without shorting.',
      },
      {
        title: 'One-Hot Arbitration Prevents Destructive Bus Contention',
        explanation:
          'Guaranteeing at most one active `OutputEnable` at every instant avoids `VDD`-to-`Ground` shoot-through.',
      },
      {
        title: 'Multi-Port Register Files Support Simultaneous Dual Reads and Writes',
        explanation:
          'Combinational dual-MUX read ports supply two ALU inputs immediately while clocked `Load` logic commits `Rd`.',
      },
    ],
    storyResolution:
      'Clean bus arbitration outside the core and multi-port MUX fabrics inside the core keep data flowing at full clock speed without collisions.',
  },

  'ce-m5-4': {
    storyTitle: 'Rewiring ENIAC Took Three Days—Until Recipes Became Numbers in RAM',
    storyHook:
      'In 1945, programming the room-sized ENIAC meant engineers stood in front of giant black switchboards for **three exhausting days** unplugging and replugging hundreds of physical patch cables just to solve one new equation! Then Turing, von Neumann, Eckert, and Mauchly sparked a revolution: what if the *program instructions themselves* were stored as binary numbers inside fast memory?',
    contextWhyItMatters:
      'The stored-program concept lets one mass-produced chip switch from editing video to flying a drone or running Python in microseconds without touching a screwdriver.',
    basicsPlainLanguage:
      'In a **Von Neumann stored-program** computer, instructions (`ADD, LOAD, JZ`) are encoded as ordinary binary numbers sitting in numbered RAM mailboxes right alongside your data! A register called the **Program Counter (`PC`)** points to the current instruction mailbox, fetches it into the **Instruction Register (`IR`)**, and executes it—while modern CPUs split L1 into separate Instruction and Data caches (**Modified Harvard**) so fetches never wait on data loads!',
    foundationalPrinciples: [
      {
        title: 'Instructions and Data Are Both Binary Numbers in Memory',
        explanation:
          'Hardware distinguishes code from data purely by context: fetches via `PC` decode as instructions, `LOAD/STORE` addresses treat bytes as data.',
      },
      {
        title: 'Stored Programs Enable Compilers and Operating Systems',
        explanation:
          'Because code is data, a compiler program can write brand-new machine-code bytes into RAM and jump `PC` to run them.',
      },
      {
        title: 'Split L1 Harvard Caches Cure the Single-Port Bottleneck',
        explanation:
          'Separate L1 Instruction and Data caches let pipelined cores fetch the next instruction on the exact same cycle a `LOAD` reads data.',
      },
    ],
    storyResolution:
      'Turning hardware wiring into replaceable numbers in memory transformed fixed calculators into universal computers.',
  },

  'ce-m5-5': {
    storyTitle: 'The Sacred Treaty Between Software Compilers and Silicon Hardware',
    storyHook:
      'How can a game compiled in 2019 run flawlessly on both an Intel laptop and an AMD desktop whose internal transistor layouts look completely different—or an iPhone app run 3× faster on a brand-new Apple M-series chip without changing a single byte of the app? Both sides honor computing’s most important treaty: the **Instruction Set Architecture (`ISA`)**!',
    contextWhyItMatters:
      'Understanding ISAs (`RISC-V`, `ARM64`, `x86-64`) vs. microarchitecture explains binary compatibility, bitfield limits, and hardware/software co-design.',
    basicsPlainLanguage:
      'The **ISA** defines the exact binary dictionary between compilers and silicon: how many registers exist, how memory addresses work, and which exact bit slices inside a 32-bit instruction word hold the **Opcode** (what to do), **`Rd` / `Rs1` / `Rs2`** (which registers), and **Immediate** (small built-in constant). Hardware wires peel those bit slices straight into decoders—zero text parsing required!',
    foundationalPrinciples: [
      {
        title: 'ISAs Decouple Binary Software From Internal Microarchitecture',
        explanation:
          'Chipmakers can redesign pipelines, caches, and transistor nodes freely as long as every ISA opcode preserves its contract.',
      },
      {
        title: 'Fixed Bitfield Positions Wire Straight Into Hardware MUXes',
        explanation:
          'Keeping `Rd`, `Rs1`, and `Rs2` in consistent bit slots lets the Register File begin reading operands in parallel with opcode decoding.',
      },
      {
        title: 'Finite Instruction Widths Trade Off Opcodes, Registers, and Immediates',
        explanation:
          'In a 32-bit RISC word, spending 5 bits each on 32 registers plus opcode bits leaves 12–20 bits for immediate constants.',
      },
    ],
    storyResolution:
      'A crisp binary ISA contract lets software last for decades while silicon microarchitectures reinvent themselves every year.',
  },

  'ce-m5-6': {
    storyTitle: 'Cash in Hand (`#5`) vs. Key to Locker #5 (`[5]`)',
    storyHook:
      'Every assembly programmer remembers their first hilarious bug: writing `LOAD R1, [5]` when they meant `MOVI R1, #5`, and wondering why `R1` suddenly held `247` instead of `5`! One instruction handed `R1` a literal `$5` bill right out of the instruction word; the other handed RAM the *key to Mailbox #5* and grabbed whatever mystery number was parked inside!',
    contextWhyItMatters:
      'Addressing modes—especially `Base + Offset` (`Mem[Rs1 + Offset]`)—are how C pointers, Python lists, object fields, and stack variables work in silicon.',
    basicsPlainLanguage:
      'Modern RISC **Load/Store** machines keep operand rules super clean: **Immediate** packs small constants right inside the instruction (`#5`); **Register** uses fast CPU registers (`R2`); and ONLY `LOAD` and `STORE` touch RAM using **Base + Offset (`Mem[Rs1 + Offset]`)**, where the ALU adds pointer register `Rs1` plus byte `Offset` (`index × sizeof(item)`)!',
    foundationalPrinciples: [
      {
        title: 'Immediate Mode Embeds Small Constants With Zero RAM Traffic',
        explanation:
          'Constants like `+1` or `+4` ride inside the instruction word itself, saving a separate data-memory fetch.',
      },
      {
        title: 'Load/Store Discipline Restricts ALU Math to Fast Registers',
        explanation:
          'Keeping arithmetic register-to-register while isolating RAM access to `LOAD/STORE` streamlines pipelined execution.',
      },
      {
        title: 'Base Plus Byte Offset Powers Every Array and Struct',
        explanation:
          'Computing `EffectiveAddr = Reg[Rs1] + Offset` in the ALU accesses `struct.field` and `array[i]` (scaled by byte size!) cleanly.',
      },
    ],
    storyResolution:
      'Immediate, Register, and Base+Offset addressing modes give machine instructions effortless reach across constants, registers, and gigabytes of RAM.',
  },

  'ce-m5-7': {
    storyTitle: 'Leaving a Trail of Breadcrumb Return Addresses in RAM',
    storyHook:
      'When `main()` calls `drawScene()`, which calls `drawTree()`, which calls `drawBranch()` recursively 8 levels deep, the CPU only has **one** `Program Counter` and **one** set of registers! How does `drawBranch()` know the exact line inside its parent `drawBranch()`—and eventually `main()`—to jump back to without getting hopelessly lost?',
    contextWhyItMatters:
      'The hardware **Stack Pointer (`SP`)** makes nested function calls, local variables, interrupt handlers, and recursion physically possible.',
    basicsPlainLanguage:
      'Hardware reserves one register—the **Stack Pointer (`SP`)**, starting near the top of RAM and growing **downward**—to manage a Last-In, First-Out (`LIFO`) pile of **stack frames**! Before making a nested `CALL`, a function **PUSHes** (`SP ← SP − 4; Mem[SP] ← ReturnAddr`) its return bookmark and saved registers onto RAM; when finished, it **POPs** them back in reverse order and executes **`RET`**!',
    foundationalPrinciples: [
      {
        title: 'LIFO Stack Ordering Matches Nested Call-and-Return Perfectly',
        explanation:
          'Because the most recently called inner function is always the first to finish, a LIFO stack unwinds arbitrarily deep calls cleanly.',
      },
      {
        title: 'Private Stack Frames Enable Arbitrary Recursion',
        explanation:
          'Decrementing `SP` gives every recursive activation its own isolated RAM slice for arguments, locals, and return address.',
      },
      {
        title: 'Unbounded Growth Collides Into Stack Overflow Guards',
        explanation:
          'Missing base cases march `SP` downward until hitting an unmapped OS guard page or heap boundary.',
      },
    ],
    storyResolution:
      'One register (`SP`) plus `Base+Offset` RAM turns flat linear memory into a recursive call tree of unlimited depth.',
  },

  // ===================== CE6: BUILDING & PROGRAMMING A SINGLE-CYCLE CPU =====================
  'ce-m6-1': {
    storyTitle: 'Connecting Five Familiar Bricks Into a Thinking Processor',
    storyHook:
      'Take a step back and look at your workbench: you already built an Adder/ALU, Multiplexers, Flip-Flop Registers, Decoders, and RAM! None of them is "smart" alone—yet connect those exact five bricks in one clocked circle steered by three 2-to-1 MUXes, and the circuit wakes up able to run **any computable program in the universe**!',
    contextWhyItMatters:
      'Seeing the entire CPU datapath on one diagram demystifies processors forever—from tiny $0.50 microcontrollers to 16-core workstation chips.',
    basicsPlainLanguage:
      '`PC` feeds **Instruction Memory** → instruction bits land in `IR` → register fields select operands from the **Register File** → **ALU** computes the math or RAM address → **Data Memory** reads/writes on loads/stores → and a **Writeback MUX** loops either the ALU answer or RAM data right back into the Register File while `PC` advances!',
    foundationalPrinciples: [
      {
        title: 'Closed Datapath Loops Feed Results Back Into Registers',
        explanation:
          'Routing ALU and Data Memory outputs back to the Register File write port lets each instruction build on prior steps.',
      },
      {
        title: 'Three Strategic Multiplexers Reconfigure One Shared Highway',
        explanation:
          '`ALUSrc` (`Rs2` vs `Imm`), `MemToReg` (`ALU` vs `RAM`), and `PCSrc` (`PC+1` vs `Target`) let one datapath run every instruction.',
      },
      {
        title: 'Datapath Provides Muscle While Control Provides Direction',
        explanation:
          'Separating data-carrying buses/registers from control enable wires keeps processor design modular and verifiable.',
      },
    ],
    storyResolution:
      'Five hardware blocks linked by three MUXes transform humble gates and flip-flops into a complete general-purpose CPU.',
  },

  'ce-m6-2': {
    storyTitle: 'Slowing a Gigahertz Heartbeat Down to Three Human Steps',
    storyHook:
      'At `3 GHz`, your CPU completes three billion instruction cycles in the single second it takes you to blink! Slow that blur down a billion-fold with a lab microscope, and every single instruction—from adding two numbers to rendering a 3D frame—beats in the exact same calm, three-step rhythm: **Fetch, Decode, Execute**.',
    contextWhyItMatters:
      'Register-Transfer Level (`RTL`) micro-stepping is how chip architects write SystemVerilog/VHDL and verify processor correctness cycle by cycle.',
    basicsPlainLanguage:
      '1. **FETCH (`IR ← Mem[PC]; PC ← PC + 1`)**: grab the instruction at `PC` and bump the bookmark to the next line. 2. **DECODE**: peel the Opcode and read `Rs1, Rs2` out of the Register File. 3. **EXECUTE & WRITEBACK**: compute inside the ALU, touch Data RAM if needed, and latch the result into `Rd` (or jump `PC`) on the active clock edge!',
    foundationalPrinciples: [
      {
        title: 'Instruction Fetch Runs Identically Before Decoding Exists',
        explanation:
          'Every cycle begins with `IR ← Mem[PC]` and speculative `PC + 1` before hardware even knows which opcode arrived.',
      },
      {
        title: 'Register-Transfer Notation Captures Exact Clocked Updates',
        explanation:
          'Expressions like `Reg[rd] ← ALU(A, B)` specify both the combinational source path and the edge-triggered destination register.',
      },
      {
        title: 'Architectural State Commits Cleanly at Cycle Boundaries',
        explanation:
          'Intermediate wires settle mid-cycle while `PC`, Registers, and RAM commit deterministically on the clock edge.',
      },
    ],
    storyResolution:
      'Micro-stepping `FETCH → DECODE → EXECUTE` reveals that every software program is an orderly parade of register transfers.',
  },

  'ce-m6-3': {
    storyTitle: 'Pulling Back the Curtain on the Wizard Inside the Control Unit',
    storyHook:
      'When students first see `RegWrite`, `MemWrite`, `ALUSrc`, and `PCSrc` lighting up in exact choreography for every instruction, they often suspect a tiny hidden program is running inside the **Control Unit**. Pull back the curtain like Dorothy in Oz—and you discover the "wizard" is just a plain **combinational truth table** made of AND and OR gates!',
    contextWhyItMatters:
      'Synthesizing hardwired Control Units proves there is zero circular magic in computing—pure gates decode binary opcodes into datapath control lines.',
    basicsPlainLanguage:
      'Make a table with one row per instruction type (`R-Type, LOAD, STORE, BRANCH`) and one column per control wire (`RegWrite, ALUSrc, MemWrite, MemToReg, Branch`). Fill in `1`, `0`, or `X` (`Don’t Care`, like `MemToReg` during `STORE` since `RegWrite = 0` anyway!), then wire simple OR/AND equations like `RegWrite = IsRType + IsLoad` and `MemWrite = IsStore`!',
    foundationalPrinciples: [
      {
        title: 'Control Units Are Combinational Decoders From Opcode to Enables',
        explanation:
          'Opcode bitfields feed AND/OR logic directly to assert MUX selects and write-enable strobes.',
      },
      {
        title: 'Strict Write-Enable Discipline Protects Registers and RAM',
        explanation:
          '`MemWrite` asserts ONLY on `STORE`, and `RegWrite` asserts ONLY on register-producing instructions (`ALU` / `LOAD`).',
      },
      {
        title: 'Don’t-Care Entries Shrink Control Gate Complexity',
        explanation:
          'Whenever a write-enable is `0`, upstream MUX selects become `X` don’t-cares that simplify K-map equations.',
      },
    ],
    storyResolution:
      'A handful of minterm gates turns binary opcodes into the conductor’s baton orchestrating the entire CPU datapath.',
  },

  'ce-m6-4': {
    storyTitle: 'Why LOAD Is the Marathon Runner Holding Back the Whole Single-Cycle Team',
    storyHook:
      'Watch a `LOAD` instruction sprint across a single-cycle CPU: it has to fetch from Instruction Memory, read base register `Rs1`, add `Base + Offset` in the ALU, wait on Data Memory, AND steer the loaded word back into `Rd`—touching **every single major block on the chip** in series! Meanwhile, poor fast `ADD` finishes early and taps its foot waiting for `LOAD`’s slow clock!',
    contextWhyItMatters:
      'Analyzing `LOAD` vs. `STORE` vs. `ADD` paths reveals why non-pipelined single-cycle CPUs suffer low `f_max` and directly motivates 5-stage pipelining (`CE7.2`).',
    basicsPlainLanguage:
      'In a single-cycle CPU (`CPI = 1`), the clock period `T_clk` cannot speed up on `ADD` cycles and stretch on `LOAD` cycles—one crystal oscillator sets `T_clk` for *all* instructions! Because `LOAD` traverses all 5 sequential delays (`IMem + RegRead + ALU + DMem + RegWriteSetup`), `LOAD` dictates `T_min` for the entire processor.',
    foundationalPrinciples: [
      {
        title: 'LOAD Traverses All Five Datapath Blocks in Series',
        explanation:
          'Fetching the instruction, reading `Rs1`, computing `EA`, reading Data RAM, and setting up `Rd` sum into worst-case `T_LOAD`.',
      },
      {
        title: 'STORE Uses Both Register Read Ports and Skips Writeback',
        explanation:
          '`STORE` reads `Rs1` (address base) and `Rs2` (payload to write) in parallel while holding `RegWrite = 0`.',
      },
      {
        title: 'Fixed Single-Cycle Clocks Penalize Fast Instructions',
        explanation:
          'Every `ADD` and `BEQ` pays the full `T_LOAD` clock period until pipelining slices those 5 blocks apart.',
      },
    ],
    storyResolution:
      'Tracing `LOAD` and `STORE` completes data movement across RAM—and spotlights the exact critical-path bottleneck that pipelining will shatter.',
  },

  'ce-m6-5': {
    storyTitle: 'How One Tiny AND Gate Gives Silicon the Power to Choose',
    storyHook:
      'In 1843, Ada Lovelace realized what separated Charles Babbage’s Analytical Engine from every mechanical calculator before it: the machine could *change which card it read next based on the result of its own math*! Inside a modern CPU, that world-changing leap—every `if`, `else`, and game collision check—boils down to **one 2-input AND gate** wired to the `PC` MUX!',
    contextWhyItMatters:
      'Conditional branching (`BEQ, BNE, JZ, BLT`) turns straight-line calculators into Turing-complete decision-making computers.',
    basicsPlainLanguage:
      'To test `if (R1 == R2)`, the ALU subtracts `R1 − R2`: if they match, the difference is `0` and the ALU’s **`Zero` flag (`Z`)** jumps to `1`! Wire `PCSrc = Branch AND Zero` into the 2-to-1 MUX feeding `PC`: when `PCSrc = 1`, `PC` loads `BranchTarget` instead of `PC + 1`, leaping straight to the chosen code path!',
    foundationalPrinciples: [
      {
        title: 'Subtraction Plus Zero Detection Evaluates Equality in Hardware',
        explanation:
          '`R1 − R2 == 0` raises `Zero = 1` in one ALU pass without needing separate equality circuitry.',
      },
      {
        title: 'One AND Gate Steers the Program Counter Multiplexer',
        explanation:
          '`PCSrc = Branch · Condition` chooses cleanly between sequential `PC + step` and `PC + Offset`.',
      },
      {
        title: 'Compilers Invert High-Level Conditions to Hop Over Skipped Blocks',
        explanation:
          'High-level `if (a == b)` compiles to `BNE a, b, SkipIf` so true cases fall straight into the body.',
      },
    ],
    storyResolution:
      'Feeding the ALU’s Zero/Sign flags back into the `PC` MUX gives pure silicon the power to make decisions.',
  },

  'ce-m6-6': {
    storyTitle: 'Six Instructions in RAM Performing a Billion Calculations',
    storyHook:
      'If a CPU could only jump *forward*, a 1,000-line program could execute at most 1,000 instructions before hitting the bottom and halting! Flip the branch offset **negative** so `PC` jumps **backward** to an earlier address (`Target < PC`), and just 3 tiny instructions in RAM can sum a million pixels, search a database, or simulate a galaxy!',
    contextWhyItMatters:
      'Backward conditional branches implement every `while`, `for`, and array scan in machine code—and exhibit `99%+` predictability exploited by hardware branch predictors.',
    basicsPlainLanguage:
      'A machine-code loop initializes a counter/pointer register, runs the body instructions, updates the counter (`SUBI R1, R1, #1`), and executes a backward branch (`JNZ LoopTop`). As long as `R1 ≠ 0` (`Z = 0`), `PC` rewinds to `LoopTop`; the exact cycle `R1` hits `0` (`Z = 1`), `JNZ` falls through and exits cleanly!',
    foundationalPrinciples: [
      {
        title: 'Negative Branch Offsets Create Repeating Hardware Loops',
        explanation:
          'Rewinding `PC` to `LoopTop` lets compact static code execute millions of dynamic instructions.',
      },
      {
        title: 'Dynamic Instruction Count Multiplies Body Size by Iterations',
        explanation:
          'Performance depends on total dynamic instructions executed (`Setup + N × Body`), not static file length.',
      },
      {
        title: 'Loop-Closing Branches Are Taken Almost Every Time',
        explanation:
          'An `N`-iteration loop takes its backward branch `N − 1` times and falls through only once (`(N−1)/N` taken rate).',
      },
    ],
    storyResolution:
      'Backward conditional branches unleash boundless repetitive computation from tiny footprints of instruction memory.',
  },

  'ce-m6-7': {
    storyTitle: 'From Human Python & C Down to Raw Hex Bytes—Zero Black Boxes Left',
    storyHook:
      'When you type `while n > 0: total += n; n -= 1`, there are NO variable names like `total` and NO `while` keywords anywhere inside silicon! How does human prose become voltages flipping `R0` and `PC`? A **Compiler, Assembler, and Linker** relay-team lowers your thoughts step-by-step down into the exact binary opcodes your CPU executes.',
    contextWhyItMatters:
      'Tracing code through compilation, register allocation, and label resolution unites Computer Science software with Computer Engineering silicon.',
    basicsPlainLanguage:
      '1. The **Compiler** translates expressions and control flow into assembly instructions while assigning hot variables to fast CPU registers (`total → R0, n → R1`, spilling extras onto `[SP]`). 2. A two-pass **Assembler** records label addresses (`Loop: → 0x08`) in a symbol table and packs opcodes + PC-relative byte offsets into binary `.o` files. 3. The **Linker** stitches libraries into your final executable!',
    foundationalPrinciples: [
      {
        title: 'Register Allocation Maps Named Variables Onto Hardware Registers',
        explanation:
          'Keeping active loop variables inside `R0..R31` avoids slow RAM traffic, spilling onto `[SP + offset]` only when registers fill.',
      },
      {
        title: 'Two-Pass Assemblers Turn Human Labels Into Numeric Offsets',
        explanation:
          'Pass 1 measures byte addresses of all labels (including forward jumps); Pass 2 encodes `Target − PC` into bitfields.',
      },
      {
        title: 'One ISA Supports Every Programming Language Equally',
        explanation:
          'Once compiled or JIT-translated to machine hex, C, Rust, Swift, and Python loops execute on the exact same ALU and registers.',
      },
    ],
    storyResolution:
      'You have bridged the entire chasm from a 3.3 V battery loop to compiled software running on a processor you understand wire-by-wire.',
  },

  // ===================== CE7: PIPELINING, CACHES, VIRTUAL MEMORY & PARALLELISM =====================
  'ce-m7-1': {
    storyTitle: 'Bursting the "Megahertz Myth" With the Iron Law of Performance',
    storyHook:
      'Around 2002, shoppers stared baffled as a `1.6 GHz` laptop finished video renders faster than a rival `2.4 GHz` desktop! How could fewer clock ticks per second win the race? Because clock rate (`GHz`) is only how fast a runner’s feet patter—you ALSO have to measure how far each stride carries them (`CPI`) and how many strides the route takes (`Instructions`)!',
    contextWhyItMatters:
      'The **Iron Law (`Time = IC × CPI × T_clk`)** is the master compass used by every CPU, GPU, and compiler team to evaluate real-world speedups.',
    basicsPlainLanguage:
      'True execution time in seconds equals **Dynamic Instructions (`IC`) × Cycles Per Instruction (`CPI`) × Seconds Per Cycle (`T_clk = 1 / f`)**. Better algorithms and compilers shrink `IC`; pipelining, branch predictors, and caches shrink `CPI`; and faster circuits/transistors shrink `T_clk`—only their **product** tells the truth!',
    foundationalPrinciples: [
      {
        title: 'Three Multiplicative Knobs Govern Total Execution Time',
        explanation:
          '`Time = IC × CPI × T_clk` proves that improving one factor fails if it inflates another factor by more.',
      },
      {
        title: 'Clock Frequency Alone Never Measures Processor Speed',
        explanation:
          'Comparing `GHz` across different microarchitectures ignores massive differences in `CPI` and `IC`.',
      },
      {
        title: 'Workload Instruction Mix Determines Weighted Average CPI',
        explanation:
          'Overall `CPI = ∑ (Fractionᵢ × CPIᵢ)` weights ALU, memory-stall, and branch penalties by how often each runs.',
      },
    ],
    storyResolution:
      'Every architectural invention in Subtopic 7 targets a specific term of the Iron Law to slash wall-clock execution time.',
  },

  'ce-m7-2': {
    storyTitle: 'Henry Ford’s Laundry Room Inside a 5-Stage RISC Processor',
    storyHook:
      'Suppose you have 4 loads of laundry (`Wash 30m → Dry 30m → Fold 30m`): waiting for Load 1 to be completely folded before putting Load 2 in the washer wastes **6 hours**! Start Load 2 washing the instant Load 1 moves to the dryer, and clean folded laundry emerges **every 30 minutes**! That exact assembly line—**Pipelining**—multiplies CPU throughput nearly five-fold.',
    contextWhyItMatters:
      'Every modern microprocessor—from $1 Cortex-M chips to supercomputers—uses instruction pipelining to achieve gigahertz clock speeds at `CPI ≈ 1`.',
    basicsPlainLanguage:
      'Stand four clocked pipeline register walls (`IF/ID`, `ID/EX`, `EX/MEM`, `MEM/WB`) between our 5 CPU blocks (**`IF` Fetch · `ID` Decode · `EX` Execute · `MEM` Data Access · `WB` Writeback**). Now `T_clk` shrinks from the sum of all 5 blocks down to just the **slowest single stage** (`+ t_reg`), while **5 consecutive instructions fly in overlap**—graduating 1 finished instruction per short tick!',
    foundationalPrinciples: [
      {
        title: 'Pipelining Multiplies Throughput Rather Than Single-Op Latency',
        explanation:
          'One isolated instruction still takes 5 stages, yet overlapping 5 instructions finishes 1 instruction every `T_pipe`.',
      },
      {
        title: 'Slowest Pipeline Stage Plus Register Overhead Sets T_pipe',
        explanation:
          'Balanced stage delays maximize speedup; one slow unbalanced stage bottlenecks every stage’s shared clock.',
      },
      {
        title: 'Control Signals and Destination IDs Travel Alongside Data',
        explanation:
          '`ID/EX → EX/MEM → MEM/WB` carry each instruction’s `Rd` and `RegWrite` tags so Cycle 5 writes to the right register.',
      },
    ],
    storyResolution:
      'Slicing a single-cycle datapath into 5 overlapped stages achieves both a multi-gigahertz clock (`T_pipe`) and `1` completion per cycle.',
  },

  'ce-m7-3': {
    storyTitle: 'Passing the Baton Straight Across the Track: Hardware Forwarding',
    storyHook:
      'Our 5-stage assembly line hits an urgent snag on `ADD R1, R2, R3` followed immediately by `SUB R4, R1, R5`: `SUB` reaches the ALU in Cycle 4, while `ADD` won’t write the new `R1` into the Register File until Cycle 5! Must `SUB` slam on the brakes for 2 wasted bubble cycles? Look closer: `ADD` ALREADY computed the exact sum at the end of Cycle 3—sitting right in `EX/MEM`!',
    contextWhyItMatters:
      'Hardware **Forwarding (Bypassing)** eliminates the vast majority of Read-After-Write (`RAW`) stalls, preserving near-ideal `CPI` on real dependent code.',
    basicsPlainLanguage:
      'Instead of waiting for `R1` to trek all the way to `WB` and back, **Bypass Wires + MUXes** route fresh results directly from `EX/MEM` (or `MEM/WB`) straight back into the ALU’s front doors—giving **0 stall cycles** on back-to-back math! Only **`LW R1` immediately followed by `ADD ..., R1`** (**Load-Use Hazard**) still needs **1 bubble** (because `LW`’s data leaves RAM at the end of Cycle 4), which compilers fill by reordering an independent instruction!',
    foundationalPrinciples: [
      {
        title: 'EX-to-EX and MEM-to-EX Bypassing Cure ALU Data Hazards',
        explanation:
          'Forwarding MUXes hand freshly computed values straight to the next instruction’s `EX` stage with zero stall cycles.',
      },
      {
        title: 'Youngest In-Flight Producer Wins Forwarding Priority',
        explanation:
          'If both `EX/MEM` and `MEM/WB` target `R1`, `EX/MEM` forwards because it holds the most recent update.',
      },
      {
        title: 'Immediate Load-Use Dependencies Require One Stall Bubble',
        explanation:
          'Because `LW` produces data at the end of `MEM`, hardware inserts 1 `NOP` bubble (unless compiler scheduling separates them).',
      },
    ],
    storyResolution:
      'Teaming a 1-cycle Load-Use Hazard Unit with EX/MEM bypass MUXes keeps pipelined execution both 100% accurate and blazingly fast.',
  },

  'ce-m7-4': {
    storyTitle: 'Crystal-Ball Silicon: Guessing 98% of Forks in the Road Before Arriving',
    storyHook:
      'Imagine driving a bullet train at 200 mph into a fork in the tracks where the dispatcher won’t tell you `"Left or Right"` until 3 seconds AFTER you pass the switch! Stop at every fork (`1 out of every 5 instructions` is a branch!) and your bullet train crawls. Guess the right track **98% of the time**—with an instant rewind button for the rare 2% wrong guesses—and you fly full speed!',
    contextWhyItMatters:
      'Dynamic **Branch Prediction** (`BTB + 2-bit counters + TAGE`) is essential for keeping modern 14-to-20-stage superscalar pipelines fed.',
    basicsPlainLanguage:
      'During `IF`, a **Branch Target Buffer (`BTB`)** + **2-Bit Saturating Counter** guesses immediately whether a branch will jump and where. When the guess is **right** (`95–99%` of the time!), the pipeline loses **0 cycles**! When `EX` catches a **misprediction**, hardware simply **flushes** the wrong-path instructions in `IF/ID` into harmless `NOP` bubbles (safe because they haven’t touched `MEM` or `WB` yet!) and redirects `PC`.',
    foundationalPrinciples: [
      {
        title: 'Early Pipeline Speculation Is Safe Before State Commit',
        explanation:
          'Because `MEM` and `WB` sit at the end of the pipeline, wrong-path instructions in `IF/ID` vanish cleanly by zeroing their write enables.',
      },
      {
        title: 'Two-Bit Hysteresis Counters Resist Single-Exit Loop Glitches',
        explanation:
          'Requiring two consecutive misses to flip prediction cuts nested-loop boundary mispredictions in half compared to 1-bit memory.',
      },
      {
        title: 'Branch CPI Penalty Multiplies Frequency, Miss Rate, and Depth',
        explanation:
          '`ΔCPI = f_br × m_br × Penalty` explains why deeper pipelines invest heavily in >98%-accurate predictors.',
      },
    ],
    storyResolution:
      'Speculative execution backed by clean pipeline flushes turns control-flow forks from constant roadblocks into rare hiccups.',
  },

  'ce-m7-5': {
    storyTitle: 'Keeping the 20 Books You Actually Read Right on Your Desk',
    storyHook:
      'If a 4 GHz CPU (`0.25 ns` per tick) had to walk out to main DDR5 RAM (`~50 ns` = **200 clock ticks**!) for every single instruction and variable, your powerhouse chip would spend **99.5% of its life frozen waiting on RAM**! Yet programs have a wonderful habit: they re-read what they just touched (**temporal locality**) and read neighboring array items next (**spatial locality**).',
    contextWhyItMatters:
      'CPU **Caches (`Tag · Index · Offset`)** and **Average Memory Access Time (`AMAT`)** are often the #1 factor separating fast production code from slow code.',
    basicsPlainLanguage:
      'Park a small, 1-cycle `32–64 KiB` **L1 SRAM Cache** right beside the ALU that fetches 64-byte **cache lines** at a time! Hardware slices every memory address into three fields: **Byte Offset** (*which byte inside the 64B line*), **Index** (*which shelf row in L1 to check*), and **Tag** (*is the right RAM block sitting on that shelf?*). At `97%` hits (`1` cycle) and `3%` misses (`100` cycles), **`AMAT = 1 + 0.03 × 100 = 4` cycles** instead of `100`!',
    foundationalPrinciples: [
      {
        title: 'Multi-Byte Cache Lines Harvest Spatial Locality Automatically',
        explanation:
          'One cold miss on `array[0]` pulls all 64 contiguous bytes into L1, turning `array[1..15]` into instant 1-cycle hits.',
      },
      {
        title: 'Offset, Index, and Tag Partition Every Physical Address',
        explanation:
          '`Index` selects one SRAM row in `O(1)`, `Tag` verifies block identity, and `Offset` picks the exact byte.',
      },
      {
        title: 'High Hit Rates Collapse Average Memory Access Time',
        explanation:
          'Lowering `MissRate` in `AMAT = t_hit + MissRate × t_penalty` bridges the 200× speed chasm between CPU cores and DRAM.',
      },
    ],
    storyResolution:
      'Exploiting temporal and spatial locality in hardware SRAM lets gigabytes of slow DRAM feel almost as fast as registers.',
  },

  'ce-m7-6': {
    storyTitle: 'Curing Cache Ping-Pong & Giving Every App Its Own Private Universe',
    storyHook:
      'Two mysteries puzzle every systems student: First, how can alternating between *just two variables* (`A` and `B`) get a **0% cache hit rate** inside an almost empty direct-mapped cache? Second, open a debugger on Chrome and Spotify simultaneously—both apps use memory address `0x0040_1000`, yet neither overwrites the other! Two sister hardware tables solve both.',
    contextWhyItMatters:
      '**Set-Associative Caches** eliminate conflict thrashing, while **Virtual Memory (`Page Tables + TLB`)** powers process security, multitasking OSes, and cloud isolation.',
    basicsPlainLanguage:
      '1. **N-Way Set Associativity** gives each cache `Set` **`N` side-by-side parking spots** (evicting the Least Recently Used, `LRU`) so two variables sharing the same `Index` stop kicking each other out! 2. **Virtual Memory** lets every app use clean private **Virtual Page Numbers (`VPN`)**, which the CPU’s **TLB** translates in ~1 cycle into isolated **Physical RAM Frames (`PFN`)** while passing the 12-bit `Page Offset` straight through!',
    foundationalPrinciples: [
      {
        title: 'Set Associativity Eliminates Ping-Pong Conflict Misses',
        explanation:
          'Providing `N` parallel ways per set lets up to `N` addresses with identical `Set Index` coexist without thrashing.',
      },
      {
        title: 'Page Tables Isolate Processes Into Private Address Spaces',
        explanation:
          'Unmapped or read-only pages trigger immediate hardware Page Faults, preventing buggy apps from corrupting neighbors or the OS.',
      },
      {
        title: 'Translation Lookaside Buffers Cache Hot Page Mappings',
        explanation:
          'Because page tables live in RAM, an on-chip set-associative **TLB** caches recent `VPN → PFN` translations at 1-cycle speed.',
      },
    ],
    storyResolution:
      'Set-associative ways cure cache collisions while hardware MMU/TLB translation gives every program safe, isolated memory.',
  },

  'ce-m7-7': {
    storyTitle: 'Why 100 Painters Still Have to Wait Two Hours for the Primer to Dry',
    storyHook:
      'At a 1967 conference, mainframe architect Gene Amdahl wrote down a one-line fraction that stunned supercomputer optimists: if **10%** of your program has to run step-by-step in sequence (`1 − p = 0.10`), then even if you buy **10,000 processor cores** that finish the other 90% in zero seconds, your program STILL takes 10% of its old time—capping speedup forever below **10×**!',
    contextWhyItMatters:
      '**Amdahl’s Law**, **SIMD vector lanes**, and **Big.LITTLE multicore** architecture govern modern CPU, GPU, and supercomputer scaling.',
    basicsPlainLanguage:
      'Modern chips parallelize `p` two ways: **SIMD** (1 instruction driving 4–16 math lanes in lockstep on pixel/audio vectors) and **Multicore** (independent cores with hardware **cache coherence**). Either way, **Amdahl’s Law** sets overall speedup at `S = 1 / ((1 − p) + p / N)`: as core count `N` grows huge, `p / N → 0` and the unparallelized serial bottleneck `1 − p` rules everything!',
    foundationalPrinciples: [
      {
        title: 'Unparallelized Serial Fractions Bound Maximum Speedup',
        explanation:
          'No matter how large `N` grows, `S ≤ 1 / (1 − p)`—so shrinking `1 − p` unlocks far more gain than blindly doubling cores.',
      },
      {
        title: 'SIMD Amortizes Instruction Fetch Across Wide Data Vectors',
        explanation:
          'One decoded vector instruction drives 4, 8, or 16 ALU lanes simultaneously on contiguous array data.',
      },
      {
        title: 'Heterogeneous Big.LITTLE Designs Attack Both Terms Together',
        explanation:
          'High-IPC Performance cores crush the `(1 − p)` serial tail while dense Efficiency/GPU cores crush parallel `p / N` workloads.',
      },
    ],
    storyResolution:
      'Amdahl’s Law teaches every computer engineer where to spend transistors: accelerate the common case and relentlessly shrink serial bottlenecks.',
  },

  // ===================== CE8: EMBEDDED I/O, POWER WALL & HARDWARE CAPSTONE =====================
  'ce-m8-1': {
    storyTitle: 'Secret Trapdoor Addresses That Flip Real-World Pins and Motors',
    storyHook:
      'Search the entire ARM64 or RISC-V instruction manual from cover to cover and you won’t find a single `BLINK_LED`, `SPIN_DRONE_PROP`, or `READ_THERMOMETER` opcode! How does software locked inside a silicon core reach out and touch the physical world? Hardware engineers wire **secret trapdoor addresses** into the memory map!',
    contextWhyItMatters:
      '**Memory-Mapped I/O (`MMIO`)** and serial buses (`I²C, SPI, UART`) connect every microcontroller and SoC to cameras, screens, sensors, Wi-Fi, and SSDs.',
    basicsPlainLanguage:
      'When the CPU executes `STORE` to normal address `0x2000_0000`, the address decoder routes the byte to **SRAM**. When it executes the exact same `STORE` to **`0x4002_0014` (`MMIO`)**, the decoder routes the bits to a **GPIO output register** wired to physical package pins! For external sensor chips, shift registers serialize bytes onto 2-wire **I²C** or 4-wire **SPI** buses.',
    foundationalPrinciples: [
      {
        title: 'Address Decoders Unify Memory and Peripheral Control',
        explanation:
          'Mapping hardware control/status registers into reserved addresses lets standard `LOAD/STORE` instructions drive any peripheral.',
      },
      {
        title: 'MMIO Registers Require Volatile and Uncacheable Access',
        explanation:
          'Because external hardware changes status bits asynchronously, compilers (`volatile`) and caches must never elide live MMIO reads.',
      },
      {
        title: 'Serial Buses Trade Wire Count for High-Speed Shift Framing',
        explanation:
          'I²C shares 2 open-drain wires across addressed sensors while SPI streams full-duplex megabits over 4 wires.',
      },
    ],
    storyResolution:
      'Memory-Mapped I/O and serial shift buses let a tiny RISC instruction set command everything from a single LED to a Mars rover.',
  },

  'ce-m8-2': {
    storyTitle: 'Why Helicopter Blades Spin Backward on Video—and Slicing Reality Into Bits',
    storyHook:
      'Film a spinning helicopter rotor at 30 frames per second and watch a weird illusion: as the blades speed up, they appear on screen to slow down, freeze, and spin **backward**! If a medical heart monitor or aircraft wing sensor makes that exact sampling mistake (**aliasing**), software can NEVER tell the fake slow wave apart from reality!',
    contextWhyItMatters:
      'Every microphone, camera, ECG monitor, SDR radio, and weather station relies on **N-bit ADC quantization** and **Nyquist–Shannon anti-aliased sampling**.',
    basicsPlainLanguage:
      'Turning smooth analog voltage into digital numbers crosses two bridges: 1. **Quantization (`N` bits)**: an ADC slices `0 .. V_ref` into `2ᴺ` rungs of height `ΔV = V_ref / 2ᴺ` (using hardware binary search in a SAR ADC!). 2. **Sampling (`f_s` Hz)**: **Nyquist’s Theorem** proves you MUST sample strictly faster than **twice the highest signal frequency (`f_s > 2 · f_max`)**—with an analog low-pass filter blocking higher noise beforehand!',
    foundationalPrinciples: [
      {
        title: 'Bit Depth Sets Voltage Step Precision Exponentially',
        explanation:
          'Each added ADC bit doubles rungs (`2ᴺ`) and halves quantization rounding step `ΔV = V_ref / 2ᴺ`.',
      },
      {
        title: 'Sampling Above Twice Max Frequency Prevents Aliasing',
        explanation:
          'Violating `f_s > 2 · f_max` folds high-frequency waves down into indistinguishable false low-frequency aliases.',
      },
      {
        title: 'Analog Anti-Aliasing Filters Must Precede Digital Sampling',
        explanation:
          'Once aliased into discrete numbers, folded frequencies cannot be separated in software—filtering must happen in analog first.',
      },
    ],
    storyResolution:
      'Pairing an analog anti-aliasing filter with `f_s > 2·f_max` and `2ᴺ` quantization rungs captures continuous nature faithfully in binary.',
  },

  'ce-m8-3': {
    storyTitle: 'Flickering 20,000 Times a Second to Dim Lights Coolly & Endless Ring Buffers',
    storyHook:
      'Try dimming a bright 10-watt bike headlight to 50% using a series resistor and the resistor gets burning hot wasting half your battery as heat! Instead, flip a digital MOSFET switch `100% ON` and `100% OFF` **20,000 times a second** (`50%` of each cycle ON): your eye sees smooth 50% brightness while the cool switch wastes almost **zero watts**!',
    contextWhyItMatters:
      'Hardware **PWM timers** drive every EV motor, drone rotor, and OLED dimmer, while **power-of-two Ring Buffers** log sensor streams indefinitely in tiny SRAM.',
    basicsPlainLanguage:
      '1. **Pulse-Width Modulation (`PWM`)**: a hardware counter compares `Count < Duty` on every tick to synthesize `V_avg = Duty × V_DD` efficiently. 2. **Circular Ring Buffers**: instead of crashing tight embedded SRAM with growing lists, write incoming samples into a fixed `2ᵏ`-slot array and wrap the index in 1 ALU cycle using bitwise AND: **`head = (head + 1) & (2ᵏ − 1)`**!',
    foundationalPrinciples: [
      {
        title: 'Rapid Full-Rail Switching Synthesizes Efficient Analog Averages',
        explanation:
          'Because an ideal switch burns `0 W` when OFF (`I=0`) and ~`0 W` when ON (`V≈0`), PWM controls power without resistive heat.',
      },
      {
        title: 'Circular Ring Buffers Bound Streaming Memory to O(1) Space',
        explanation:
          'Overwriting oldest history (or handing off via `head/tail`) lets microcontrollers run non-stop for years without heap fragmentation.',
      },
      {
        title: 'Power-of-Two Capacities Turn Modulo Into One-Cycle Bitmasks',
        explanation:
          'Sizing buffers to `2ᵏ` (`64, 256, 1024`) replaces multi-cycle integer division `% 2ᵏ` with `(idx + 1) & (2ᵏ − 1)`.',
      },
    ],
    storyResolution:
      'Hardware timer PWM and bitmasked ring buffers let lean digital chips control smooth analog power and log endless streams effortlessly.',
  },

  'ce-m8-4': {
    storyTitle: 'Stop Asking "Are We There Yet?" 10,000 Times a Second—Use a Doorbell!',
    storyHook:
      'Imagine expecting a package delivery and sprinting to open your front door every 2 seconds all day long—you get zero homework done, collapse exhausted by noon, and STILL miss a courier who knocked while you tied your shoe! Installing a **doorbell** lets you sleep peacefully until the exact instant someone presses the button. In silicon, that doorbell is a **Hardware Interrupt (`IRQ`)**!',
    contextWhyItMatters:
      'Interrupt-driven sleep turns 2-day battery drains into **10-year coin-cell sensors** while guaranteeing microsecond reaction to urgent safety faults.',
    basicsPlainLanguage:
      'Instead of burning 100% CPU power spinning in a `while(!ready)` **polling** loop, the processor executes `WFI` (*Wait For Interrupt* deep sleep at ~`2 μA`). When a sensor crosses a threshold, an edge flip-flop latches `IRQ = 1`: in ~12 clock cycles, hardware pushes `PC` + flags onto the Stack, jumps via the **Vector Table** to your short **ISR**, clears the pending latch, and goes right back to sleep!',
    foundationalPrinciples: [
      {
        title: 'Edge Latches Catch Microsecond Events Between Instructions',
        explanation:
          'Hardware pending flip-flops capture brief spikes that periodic software polling loops would miss.',
      },
      {
        title: 'Interrupt Vectoring Injects Atomic Hardware Context Saves',
        explanation:
          'Saving `PC` and flags automatically lets an ISR preempt `main()` cleanly between any two instructions and return seamlessly.',
      },
      {
        title: 'ISRs Must Stay Short and Clear Their Pending Latch',
        explanation:
          'Forgetting to clear the peripheral’s pending bit re-triggers the ISR immediately on return in an infinite interrupt storm.',
      },
    ],
    storyResolution:
      'Hardware interrupts let embedded processors sleep 99.99% of the time yet spring into action within nanoseconds of a real-world event.',
  },

  'ce-m8-5': {
    storyTitle: 'Finding One Broken Link in an 8-Stage Board With Just Three Touches',
    storyHook:
      'Every hardware engineer knows the sinking feeling: you power up a brand-new prototype board for the first time, heat up the temperature sensor... and the output display stays stone-dead! Rookies start randomly unsoldering parts for six hours; veteran engineers touch a voltmeter/scope probe to **three Test Points** and point straight at the broken chip in 90 seconds!',
    contextWhyItMatters:
      'Half-splitting PCB test points (`TPs`) and silicon JTAG scan chains turn intimidating multi-stage hardware mysteries into deterministic `O(log₂ N)` science.',
    basicsPlainLanguage:
      'First run **Rule 0** (`Power rails good? Ground connected? Reset released? Clock ticking?`). Then treat your signal chain (`Sensor → Divider → Filter → ADC → CPU → Bus → Driver → LED`) like a sorted array and **probe the middle Test Point (`TP4`) first**! Good signal at `TP4`? Stages `1..4` are innocent—jump to `TP6`! Bad signal at `TP4`? Jump to `TP2`! `⌈log₂ N⌉` probes isolate the exact culprit.',
    foundationalPrinciples: [
      {
        title: 'Verify Power, Ground, Reset, and Clock Before Anything Else',
        explanation:
          'Checking baseline rails and oscillators in 30 seconds resolves half of all dead-board bring-up mysteries immediately.',
      },
      {
        title: 'Midpoint Probing Halves Suspect Hardware Stages Each Step',
        explanation:
          'Binary half-splitting across `N` causal stages pinpoints the failing boundary (`TP_(k−1)` good, `TP_k` bad) in `⌈log₂ N⌉` probes.',
      },
      {
        title: 'Design-for-Testability Builds Observability In Upfront',
        explanation:
          'Placing PCB test pads and internal JTAG scan chains turns invisible internal nodes into measurable checkpoints.',
      },
    ],
    storyResolution:
      'Observability plus binary half-splitting makes debugging real circuit boards calm, fast, and surgical.',
  },

  'ce-m8-6': {
    storyTitle: 'The 2005 Day Clock Speeds Hit a Wall of Fire—and AI Silicon Was Born',
    storyHook:
      'In 2001, chipmakers confidently predicted `10 GHz` single-core laptop CPUs by 2006! Instead, Intel abruptly canceled its 4 GHz flagship in 2004 because power density inside the chip approached a **nuclear reactor core** (`>100 W/cm²`)! **Dennard voltage scaling had hit quantum leakage limits**—triggering the Multicore, Dark Silicon, and AI Accelerator revolution we live in today.',
    contextWhyItMatters:
      'Cubic DVFS power (`P ∝ V²·f ≈ f³`) and wire-movement energy explain why modern Apple/NVIDIA/Google chips surround CPUs with GPUs, NPUs, and Systolic Arrays.',
    basicsPlainLanguage:
      'Below ~`0.7 V`, MOSFETs leak current even when OFF, freezing voltage drops. Pushing clock `f` higher now requires raising `V_DD` too—making power explode **cubically (`1.5×` speed ≈ `3.4×` heat!)**, while running **2 cores at `0.8×` clock/voltage** cuts heat in **half**! Even bigger: fetching a number from DRAM costs **1,000× more energy** than multiplying it, so **AI Systolic Arrays** pass numbers neighbor-to-neighbor with zero instruction-fetch waste!',
    foundationalPrinciples: [
      {
        title: 'Ending Voltage Scaling Created the Gigahertz Power Wall',
        explanation:
          'Once subthreshold leakage halted `V_DD` reductions, cranking `f` drove `P = α·C·V²·f` past air- and pocket-cooling limits.',
      },
      {
        title: 'Voltage-Frequency Scaling Rewards Parallelism Over Turbo Clocks',
        explanation:
          'Lowering `V` and `f` by `20%` cuts dynamic watts nearly in half (`0.8³ = 0.512`), letting parallel cores do more work per joule.',
      },
      {
        title: 'Domain-Specific Accelerators Slash Data-Movement Overhead',
        explanation:
          'Video blocks and AI systolic arrays eliminate per-op instruction decode and DRAM round-trips for `20×–100×` energy efficiency.',
      },
    ],
    storyResolution:
      'Understanding `P = α·C·V²·f` and data-movement energy reveals why 21st-century chips evolve into symphony orchestras of specialized silicon accelerators.',
  },

  'ce-c-6-7': {
    storyTitle: 'Your Hardware Engineering Sign-Off: The Autonomous Odyssey Field Station',
    storyHook:
      'Helicopter crews drop your solar-powered Odyssey Field Station onto a remote mountain ridge 80 miles from the nearest wall outlet: through freezing nights and summer wildfire smoke, its thermistors, ADC, CPU core, SRAM ring buffer, interrupt latch, and watchdog timer must collaborate autonomously without losing a single critical alert!',
    contextWhyItMatters:
      'Co-designing analog sensing, digital logic, computer architecture, memory budgets, and fault verification is the crowning skill of a university computer engineer.',
    basicsPlainLanguage:
      'Watch every subtopic snap into one living machine: **Subtopic 1**’s sensor divider feeds **Subtopic 8**’s anti-aliased **ADC** → **Subtopics 2–6**’s **CPU & ALU** compare readings against thresholds and index a power-of-two **SRAM ring buffer** → **Subtopic 4 & 8**’s **edge interrupt latch** wakes the radio instantly on hazards while `WFI` sleep and **Subtopic 7**’s fast memory hierarchy keep average power in microwatts!',
    foundationalPrinciples: [
      {
        title: 'End-to-End Co-Design Balances Precision, Memory, and Watts',
        explanation:
          'ADC bit width, sampling cadence, power-of-two SRAM capacity, and sleep duty cycle must close simultaneously with safety margin.',
      },
      {
        title: 'Interrupts Plus Static Ring Buffers Guarantee Field Reliability',
        explanation:
          'Fixed-size circular buffers prevent out-of-memory crashes while latched hardware IRQs catch spikes during microamp sleep.',
      },
      {
        title: 'Layered Verification Proves Every Boundary From Volts to Code',
        explanation:
          'Test-point half-splitting, ECC parity, and hardware watchdog timers keep autonomous systems trustworthy in harsh environments.',
      },
    ],
    storyResolution:
      'From a single closed battery loop to pipelined caches, virtual memory, and an autonomous Field Station—you now see the entire computer from sand to software.',
  },
};
