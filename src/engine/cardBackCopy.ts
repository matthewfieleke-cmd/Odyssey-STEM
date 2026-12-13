/**
 * Curated, complete-thought rear-card inscriptions and adaptive typography sizing
 * for Odyssey's 3D Spatial Room tablets (all 60 Subtopics + all 424+ Lessons).
 *
 * Design guarantees:
 *   1. Every card back reads as a complete, relevant, helpful sentence or question
 *      (never a mid-word "..." cutoff or an awkward mechanical fragment).
 *   2. Zero raw markdown backticks or glossary token braces leak onto 3D card backs.
 *   3. Every inscription stays within <= 148 characters so it fits comfortably inside
 *      both compact mobile (166×103..128px) and desktop (224×152px) 3D cards with zero
 *      line-clamp truncation.
 */

export const MAX_CARD_BACK_CHARS = 148;

/**
 * Strips inline glossary tokens (`{{id|label}}`), code backticks, and markdown emphasis
 * while preserving scientific notation (`E = Δmc²`, `1 − T_C / T_H`, `O(n log n)`).
 */
export function stripCardBackMarkup(raw: string): string {
  return raw
    .replace(/\{\{[^|}]+?\|([^}]+)\}\}/g, '$1')
    .replace(/\{\{([^}]+)\}\}/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Concise, high-signal 1-sentence topic previews for 3D Subtopic card backs whose
 * full syllabus summary exceeds compact tablet capacity.
 */
export const SUBTOPIC_CARD_BACK_COPY: Record<string, string> = {
  // Mathematics
  'math-m1':
    'Build visual mastery of place value, fractions, ratios, percentages, negative numbers, exponents, and primes.',
  'math-m2':
    'Turn patterns into algebraic rules, balance multi-step equations and inequalities, and intersect linear systems.',
  'math-m3':
    'Explore angle proofs, polygon dissection, Eratosthenes’ Earth measurement, similarity, circles, and 3D scaling.',
  'math-m4':
    'Map functions, transformations, and inverses, then unlock quadratic parabolas, factoring, and polynomial roots.',
  'math-m5':
    'Connect rapid doubling and continuous growth e to half-life decay, logarithms, pH/decibel scales, and infinite series.',
  'math-m6':
    'Link right-triangle ratios and radian arc length to the unit circle, sinusoidal waves, and 2D vector dot products.',
  'math-mc':
    'Relive calculus’s 2,000-year birth—from Zeno’s paradoxes and Archimedes’ polygons to Newton’s fluxions and Leibniz’s dy/dx.',
  'math-m7':
    'Master limits, continuity, derivative rules, optimization, Riemann sums, and the Fundamental Theorem of Calculus.',
  'math-m8':
    'Unite distributions, Bayes’ Theorem, Normal Z-scores, and 2×2 matrix transformations into one modeling toolkit.',

  // Computer Science
  'cs-m1':
    'Think like an algorithm designer by crafting unambiguous recipes, tracing state step-by-step, and spotting edge cases.',
  'cs-m2':
    'See how binary bits encode text, images, Caesar/XOR ciphers, Boolean logic, and finite floating-point arithmetic.',
  'cs-m3':
    'Write clean Python functions, loops, conditionals, and unit tests while tracing variables and memory frames.',
  'cs-m4':
    'Compare dynamic arrays, linked lists, stacks, queues, and O(1) hash dictionaries—and learn when each shines.',
  'cs-m5':
    'Contrast linear vs. binary search, trace recursion on the call stack, and benchmark O(n²) vs. O(n log n) sorting.',
  'cs-m6':
    'Model hierarchies and networks with trees, binary heaps, BFS/DFS traversals, and Dijkstra’s shortest-path algorithm.',
  'cs-m7':
    'Tackle greedy choices, memoized dynamic programming, backtracking, finite state machines, P vs. NP, and Turing’s halting limit.',
  'cs-m8':
    'Debug by bisection, validate dirty boundary data, exploit CPU caches, trace TCP/HTTP packets, and ship the Field Station.',

  // Computer Engineering
  'ce-m1':
    'Turn noisy analog voltages into crisp digital 1s and 0s using noise margins and complementary CMOS transistor switches.',
  'ce-m2':
    'Master binary, hex, and two’s complement numbers, then simplify Boolean truth tables into minimal hardware gate networks.',
  'ce-m3':
    'Wire Half-Adders, ripple-carry subtractors, multiplexers, and decoders into a complete status-flagged Arithmetic Logic Unit.',
  'ce-m4':
    'Add clocked feedback to build D flip-flops, registers, timing-safe F_max paths, counters, and hardware state machines.',
  'ce-m5':
    'Organize RAM arrays, compare SRAM vs. DRAM, share tri-state buses safely, and encode stored-program CPU instructions.',
  'ce-m6':
    'Wire datapath and control logic into a working single-cycle CPU, then trace branches, loops, and compiled machine code.',
  'ce-m7':
    'Accelerate processors with 5-stage forwarded pipelines, branch prediction, associative caches, virtual memory, and parallelism.',
  'ce-m8':
    'Connect memory-mapped sensors, Nyquist ADCs, PWM timers, and interrupts to engineer and debug the Odyssey Field Station.',

  // Electrical Engineering
  'ee-m1':
    'Explore closed current loops, voltage between two points, Ohm’s Law, V² power limits, Wh batteries, and safe multimeter probing.',
  'ee-m2':
    'Analyze series/parallel networks, Kirchhoff’s laws, loaded voltage dividers, Thévenin equivalents, and DC circuit faults.',
  'ee-m3':
    'Build intuition for capacitor and inductor energy storage, RC/RL time constants, flyback protection, and switch debouncing.',
  'ee-m4':
    'Decode AC sinusoids, RMS power, phase shifts, and complex impedance across RC low-pass/high-pass filters and RLC resonance.',
  'ee-m5':
    'Design with diodes, LED ballasts, rectifiers, MOSFET power switches, op-amp feedback buffers, transformers, and DC motors.',
  'ee-m6':
    'Combine sensor conditioning, decibel SNR, Nyquist anti-aliasing, and 2^N ADC quantization in the Lake Station Capstone.',

  // Physics
  'phys-m1':
    'Master SI units, Fermi estimation, uncertainty, reference frames, motion graphs x(t)/v(t)/a(t), and 2D projectile free fall.',
  'phys-m2':
    'Connect inertia, free-body diagrams, F = ma, Newton’s Third Law, friction, and thrust to Mars landers and orbital motion.',
  'phys-m3':
    'Track work, kinetic and potential energy, power, impulse, momentum collisions, torque, and angular momentum conservation.',
  'phys-m4':
    'Link density, hydrostatic pressure, and Archimedes’ buoyancy to molecular temperature, calorimetry, and Carnot’s heat limit.',
  'phys-m5':
    'Explore springs, pendulums, Harrison’s sea chronometer, wave speed v = fλ, Doppler shifts, Snell’s Law, and photons.',
  'phys-m6':
    'Build from Coulomb forces, circuits, and Faraday induction to starlight spectra, Meitner’s nuclear fission, and the Capstone.',
  'phys-m7':
    'Relive the Scientific Revolution from Galileo’s ramps, pendulums, and projectile arcs to Kepler’s three laws of Mars.',

  // Chemistry
  'chem-m1':
    'Connect macroscopic phenomena, particle motion, and symbols across phase changes, density, mixtures, and mass conservation.',
  'chem-m2':
    'Build atoms, isotopes, and ions from protons, neutrons, and electrons, then use valence trends to predict chemical formulas.',
  'chem-m3':
    'See how ionic, covalent, and metallic bonds, 3D VSEPR geometry, and polarity govern boiling points and material properties.',
  'chem-m4':
    'Balance chemical equations by conserving atoms and charge, count particles via moles, and solve limiting-reactant yields.',
  'chem-m5':
    'Connect molecular collisions to PV = nRT gas laws, solubility curves, molarity dilutions, electrolytes, and precipitation.',
  'chem-m6':
    'Explore activation energy, catalysts, dynamic Le Chatelier equilibrium, logarithmic pH, redox cells, and the Lake Capstone.',

  // Biology
  'bio-u1':
    'Compare cells across kingdoms, test Pasteur’s swan-neck flasks, measure osmosis, and uncover how organelles evolved.',
  'bio-u2':
    'Trace how enzymes, photosynthesis, ¹³C carbon isotopes, and cellular respiration power living matter across light and dark.',
  'bio-u3':
    'Investigate how plants balance water loss and CO₂ intake, pull water up tall trunks, record tree rings, and thrive in deserts.',
  'bio-u4':
    'Decode DNA-to-protein translation, compare mitosis and meiosis, link Pott’s soot study to mutation, and trace inheritance.',
  'bio-u5':
    'See how chemical gradients, plant auxin signals, winter chill counters, and programmed cell death sculpt one cell into a body.',
  'bio-u6':
    'Trace negative feedback loops, hormone vs. nerve signaling, hummingbird torpor, and hemoglobin oxygen delivery under exercise.',
  'bio-u7':
    'Simulate natural selection, genetic drift, limb homology, antibiotic resistance, cavefish eye loss, and moth camouflage.',
  'bio-u8':
    'Connect decomposers, Humboldt’s mountain biomes, keystone predators, carrying capacity, and John Snow’s cholera map.',

  // Big History
  'bh-u3':
    'Read radiometric clocks, seismic waves, and seafloor stripes to reconstruct how Earth’s shifting crust formed and aged.',
  'bh-u4':
    'Trace early life’s chemical signatures, oxygen’s planetary transformation, mass extinctions, and evolutionary radiations.',
  'bh-u5':
    'Explore fossil, genetic, and archaeological clues showing how collective learning let humans adapt across every continent.',
  'bh-u6':
    'Compare independent cradles of farming through ancient seeds, isotopes, and domestication traits across six continents.',
  'bh-u7':
    'Examine how surpluses, writing systems, trade networks, and disease reshaped early cities and linked distant hemispheres.',
  'bh-u8':
    'Trace coal, oil, synthetic nitrogen, and climate records—then connect one everyday object across cosmic and human scales.',
};

/**
 * Handcrafted, complete 1-sentence curiosity hooks for lessons whose full
 * slide-1 central question and subtitle both exceed 148 characters.
 */
export const LESSON_CARD_BACK_COPY: Record<string, string> = {
  // Mathematics
  'math-m2-6':
    'How do coordinates (x, y) pin down any 2D point—and why does rise ÷ run measure the exact same slope between any two points on a line?',
  'math-m2-8':
    'With two unknowns and two constraints, how do substitution, elimination, and intersecting lines pinpoint the pair (x, y) that satisfies both?',
  'math-m3-2':
    'How do polygon area formulas come from slicing rectangles—and why can equal perimeters enclose very different areas?',
  'math-m3-3b':
    'How did Eratosthenes (~240 BCE) measure the entire Earth’s circumference to within ~1% using two solstice shadows and paced distance?',
  'math-m3-6':
    'Why do the leg squares of any right triangle equal its hypotenuse square—unlocking distance between any two 2D points?',
  'math-m4-5':
    'Where does the Quadratic Formula x = (−b ± √(b² − 4ac)) / (2a) come from—and how does completing one square solve every quadratic?',
  'math-m5-2':
    'If 100% interest compounds every second instead of once a year, does your money blow up—or settle onto Euler’s number e?',
  'math-m5-6':
    'Why does a magnitude-7 earthquake release ~32× more energy—and shake the ground 10× higher—than a magnitude-6 quake?',
  'math-m6-1':
    'Why do all 30° right triangles share the exact same side ratios—and how do sine, cosine, and tangent turn angles into lengths?',
  'math-m6-2':
    'Why is 360° a human calendar convention, while measuring angles by arc length over radius (radians) makes calculus natural?',
  'math-m6-5':
    'Why does cos²(θ) + sin²(θ) = 1 for every angle—and how do angle-addition identities unlock exact trig values and wave interference?',
  'math-m6-6':
    'How do the Law of Sines and Law of Cosines extend right-triangle trigonometry to every triangle in surveying and navigation?',
  'math-m6-7':
    'Why can’t you add a 200 km/h flight and a 50 km/h crosswind directly—and what geometric secret does the dot product reveal?',
  'math-mc-1':
    'If crossing half a room, then half the remainder forever takes infinitely many steps, why does the total time converge to 2 seconds?',
  'math-mc-2':
    'At one frozen instant (Δt = 0) a flying arrow moves zero distance (Δx = 0)—how can it still have a well-defined speed?',
  'math-mc-3':
    'How did 23-year-old Isaac Newton invent flowing fluxions during the 1666 plague and link a falling apple to the Moon’s orbit?',
  'math-mc-4':
    'How did Leibniz independently invent calculus in Paris—and why did his dy/dx and ∫ notation win despite the Royal Society feud?',
  'math-mc-5':
    'After Archimedes packed triangles into a parabola, what visual breakthrough revealed that tangent slopes and areas are inverses?',
  'math-m7-2':
    'What happens when left and right limits disagree at a jump—and what guarantees a continuous curve must cross zero?',
  'math-m7-4':
    'Instead of expanding difference-quotient limits from scratch each time, what patterns govern power and exponential derivatives?',
  'math-m7-6':
    'At a thrown ball’s peak or a minimum-metal can design, why must tangent slope equal zero—and how does concavity tell peak from valley?',
  'math-m7-7':
    'When velocity changes every millisecond, how do shrinking Riemann rectangles capture the exact total distance under a curve?',
  'math-m7-8':
    'Tangent slopes zoom in locally while curved areas sum globally—why does the Fundamental Theorem make them exact inverses?',
  'math-m8-1':
    'When one billionaire enters a café of nine teachers, why does the mean skyrocket while the median stays rock-steady?',
  'math-m8-2':
    'How does standard deviation measure spread—and why can 1,000 random survey responses beat 2,000,000 biased ones?',
  'math-m8-3':
    'Why does shuffling 52 cards create 52! ≈ 8 × 10⁶⁷ orderings—and when must we divide out duplicate arrangements?',
  'math-m8-4':
    'If a condition affects 1% of people, why does a positive result on a "95% accurate" test mean only a ~16% true probability?',
  'math-m8-5':
    'One roulette spin is unpredictable—so how does Expected Value let casinos and insurers predict million-trial totals to 0.1%?',
  'math-m8-6':
    'Why does the Normal bell curve emerge from summed random noise—and why does halving poll error require 4× the sample size?',
  'math-m8-7':
    'How does a 2×2 matrix stretch, shear, and rotate all of 2D space—and what area secret does its determinant ad − bc measure?',
  'math-m8-8':
    'How do Calculus, Linear Algebra, and Probability lock together to guide spacecraft and model noisy real-world systems?',

  // Computer Science
  'cs-m2-7':
    'Why can adding +1 flip a fixed-width integer negative—and why does 0.1 + 0.2 == 0.3 evaluate to False in binary floating point?',
  'cs-m4-5':
    'How do web servers, print spoolers, and video buffers guarantee fair First-In, First-Out order without O(n) array-shifting costs?',
  'cs-m4-7':
    'How do hash dictionaries look up millions of keys in O(1) expected time—and what happens when two keys collide?',
  'cs-m5-1':
    'Why do we measure algorithms by Big-O growth curves like O(n) rather than raw seconds—and why must unsorted search check all n items?',
  'cs-c-4-2':
    'How can binary halving find any year among 31 sorted cards in at most 5 reveals—and why does shuffling break the guarantee?',
  'cs-m5-4':
    'How can a function call itself without looping forever—and how do call-stack frames unwind to assemble the answer?',
  'cs-m5-5':
    'Why do Selection Sort and Insertion Sort both cost O(n²) worst-case—yet Insertion Sort finishes in O(n) on nearly sorted data?',
  'cs-m5-6':
    'How did John von Neumann break the O(n²) sorting barrier to O(n log n) in 1945—sorting a million items in under a second?',
  'cs-m6-1':
    'Why can’t flat lists model nested folders, HTML DOM trees, or math syntax—and how does tree recursion mirror self-similar structure?',
  'cs-m6-2':
    'How do Binary Search Trees keep dynamic data searchable in O(log n)—and why does sorted insertion collapse an unbalanced BST to O(n)?',
  'cs-m6-3':
    'How does a Binary Heap always surface the most urgent item in O(1) and update in O(log n) inside a plain flat array?',
  'cs-m6-4':
    'How do we represent billion-edge road and social networks in RAM without wasting 99.99% of memory in an adjacency matrix?',
  'cs-m6-5':
    'How does pairing a FIFO queue with a visited set guarantee finding the fewest-hop path across an unweighted graph in O(V + E) time?',
  'cs-m6-6':
    'What changes when Depth-First Search swaps BFS’s queue for a stack—unlocking cycle detection and topological dependency order?',
  'cs-m6-7':
    'When fewer hops take longer than a multi-hop highway, how does Dijkstra’s algorithm guarantee the fastest weighted route?',
  'cs-m7-1':
    'When does picking the best local choice at every step guarantee the global optimum—and when does a greedy rule fall into a trap?',
  'cs-m7-2':
    'Why does naive fib(30) make 2.69 million calls for 31 inputs—and how does memoization collapse O(2ⁿ) time down to O(n)?',
  'cs-m7-4':
    'How does backtracking search solve constraint puzzles like Sudoku by pruning impossible branches before generating them?',
  'cs-m7-5':
    'How do Finite State Machines scan gigabytes in O(n) time using O(1) memory—and what nested pattern can no FSM ever recognize?',
  'cs-m7-6':
    'Why can a computer verify a solved Sudoku in O(n) milliseconds while finding that solution from scratch appears exponential (P vs. NP)?',
  'cs-m7-7':
    'How did Alan Turing prove that no universal bug-checker can ever decide whether every possible program halts or loops forever?',
  'cs-m8-1':
    'How does binary bisection (git bisect) isolate one broken commit among 1,000 changes in just 10 targeted checks?',
  'cs-m8-2':
    'Why must resilient software validate untrusted inputs at the outer boundary before a single −999°C sensor glitch corrupts math?',
  'cs-m8-3':
    'When main RAM is 320× slower than a 4 GHz CPU add, how do 64-byte cache lines and spatial locality keep processors fed?',
  'cs-m8-5':
    'What happens across DNS, TCP packets, and HTTP in the 40 milliseconds between tapping a button and receiving data back?',
  'cs-m8-6':
    'How do you detect every missing minute across scrambled, duplicate sensor logs in linear O(R + W) time?',
  'cs-c-5-9':
    'Engineer O(n log n) / O(R + W) telemetry software for lossy field logs—and craft adversarial tests that expose subtle bugs.',

  // Computer Engineering
  'ce-m1-5':
    'Mechanical relays click hundreds of times a second—how does a solid-state silicon MOSFET switch billions of times per second?',
  'ce-c-3-5':
    'When a 2-bit adder computes 3 + 1 and outputs 00₂, where did the 4 go—and how do engineers prevent binary overflow wraparound?',
  'ce-m3-7':
    'How do adders, logic gates, and multiplexers unite into one ALU that runs math and comparisons at an opcode’s command?',
  'ce-c-4-1':
    'Combinational gates forget the instant inputs release—how can cross-coupled feedback let pure logic gates remember a bit?',
  'ce-m4-3':
    'When a GHz clock ticks on every flip-flop every nanosecond, how does a Load-Enable loop hold register R1 steady for 1,000 cycles?',
  'ce-m4-5':
    'What happens when an asynchronous button press changes right on a 2 GHz clock edge—and how do two flip-flops tame metastability?',
  'ce-m4-6':
    'How does a 32,768 Hz watch crystal divide down to an exact 1-second tick—and step a CPU’s Program Counter through memory?',
  'ce-m5-1':
    'How do row decoders and wordlines organize millions of bit cells so any RAM address reads or writes in a single cycle?',
  'ce-m5-3':
    'Driving 3.3 V and 0 V onto the same wire shorts a chip—how do tri-state Hi-Z buffers let 16 modules share one data bus safely?',
  'ce-m5-4':
    'Early computers took days of rewiring just to switch tasks—how did storing instructions in memory alongside data change everything?',
  'ce-m5-5':
    'How can different Intel and AMD chips run the exact same binary—and how does an ISA pack opcodes and registers into 32 bits?',
  'ce-m5-6':
    'How do ISA addressing modes tell the CPU whether an operand is a literal constant, a register value, or an array slot in RAM?',
  'ce-m5-7':
    'When a function calls itself recursively 10 times, how does the hardware Stack Pointer remember every return address cleanly?',
  'ce-m6-3':
    'Is there hidden software inside a CPU’s Control Unit—or is opcode decoding just a combinational truth table driving wires?',
  'ce-m6-5':
    'How does pairing ALU status flags with branch logic give silicon hardware the power to execute if/else decisions?',
  'ce-m6-6':
    'How does jumping the Program Counter backward turn five machine instructions into a billion-iteration hardware loop?',
  'ce-m7-2':
    'Just as overlapping Washer → Dryer → Folder speeds up laundry, how does a 5-stage instruction pipeline multiply CPU throughput?',
  'ce-m7-3':
    'When SUB needs R1 in Cycle 4 before ADD writes R1 in Cycle 5, how does hardware forwarding bypass stale register reads?',
  'ce-m7-4':
    'When a pipeline fetches instructions past an unresolved branch, how do branch prediction and flushes keep execution exact?',
  'ce-m7-6':
    'How do set-associative caches prevent conflict thrashing—and how does TLB virtual memory isolate every app’s address space?',
  'ce-m8-1':
    'With no special LED or motor opcode, how do ordinary memory LOAD and STORE instructions control real-world hardware peripherals?',
  'ce-m8-2':
    'What two laws—Nyquist sampling rate and 2^N bit quantization—govern turning continuous analog sensor waves into digital bits?',
  'ce-m8-3':
    'How does a digital ON/OFF pin dim an LED to 37% via PWM—and how does a tiny 8 KB ring buffer log 24 hours of data?',
  'ce-m8-4':
    'Should a sensor node burn battery polling 10,000 times a second—or sleep at 2 µW until a hardware interrupt wire wakes it?',
  'ce-m8-5':
    'When a newly built 8-stage hardware board powers up dead, how does half-split probing isolate the fault in just 3 checks?',
  'ce-m8-6':
    'Why did CPU clock speeds stall near ~4–5 GHz due to P = αCV²f heat—sparking multi-core chips, GPUs, and AI accelerators?',
  'ce-c-6-7':
    'Integrate Nyquist ADCs, clocked registers, ALU alerts, and ring-buffer RAM into one verified autonomous Field Station.',

  // Electrical Engineering
  'ee-c-1-5':
    'Why does a 2,000 mAh 12 V pack store more energy than a 2,000 mAh phone cell—and how does duty cycling stretch battery life?',

  // Physics
  'phys-c-6-7b':
    'Exiled in snowy Sweden (Dec 1938), how did Lise Meitner & Otto Frisch prove a slow neutron splits Uranium and unleashes E = Δmc²?',

  // Big History
  'bh-c-6-2':
    'How do seeds, genes, and radiocarbon prove farming arose independently across China, the Americas, Africa, and New Guinea?',
  'bh-c-8-5':
    'Trace one everyday object from your morning across cosmic, biological, and human timescales—and mark where evidence stops.',
};

function distillFallbackSentence(text: string): string {
  if (text.length <= MAX_CARD_BACK_CHARS) return text;

  const dashParts = text.split(/\s*[—–]\s*/);
  if (dashParts.length === 2) {
    const [left, right] = dashParts;
    if (
      /^(what|how|why|can|when|where|which|who|should|is)\b/i.test(right) &&
      /[.?!]$/.test(right) &&
      right.length >= 42 &&
      right.length <= MAX_CARD_BACK_CHARS
    ) {
      return right.charAt(0).toUpperCase() + right.slice(1);
    }
    if (left.length >= 45 && left.length <= MAX_CARD_BACK_CHARS - 1) {
      const cleanLeft = left.replace(/[,;:]$/, '').trim();
      const needsQuestion = /^(what|how|why|can|when|where|which|who|should|is|do|does)\b/i.test(
        cleanLeft
      );
      if (/[.?!]$/.test(cleanLeft)) return cleanLeft;
      return needsQuestion ? `${cleanLeft}?` : `${cleanLeft}.`;
    }
  }

  // Sentence split fallback without ellipsis
  const sentences = text.match(/[^.?!]+[.?!]/g);
  if (sentences && sentences[0] && sentences[0].trim().length <= MAX_CARD_BACK_CHARS) {
    return sentences[0].trim();
  }

  // Clean word-boundary clause fallback ending with period (never mid-word or "...")
  const slice = text.slice(0, MAX_CARD_BACK_CHARS - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const base = (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-—–]+$/, '').trim();
  return /[.?!]$/.test(base) ? base : `${base}.`;
}

export function resolveSubtopicCardBackSummary(subtopic: {
  id: string;
  title: string;
  summary: string;
}): string {
  const curated = SUBTOPIC_CARD_BACK_COPY[subtopic.id];
  if (curated) return curated;
  const cleaned = stripCardBackMarkup(subtopic.summary);
  return distillFallbackSentence(cleaned);
}

function ensureTerminalPunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (/[.?!")]\s*$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

export function resolveLessonCardBackSummary(lesson: {
  id: string;
  title: string;
  subtitle?: string;
  centralQuestion?: string;
}): string {
  const curated = LESSON_CARD_BACK_COPY[lesson.id];
  if (curated) return curated;

  const cq = stripCardBackMarkup(lesson.centralQuestion ?? '');
  const sub = stripCardBackMarkup(lesson.subtitle ?? '');

  if (cq && cq.length <= MAX_CARD_BACK_CHARS) {
    return ensureTerminalPunctuation(cq);
  }
  if (sub && sub.length <= MAX_CARD_BACK_CHARS - 1) {
    return ensureTerminalPunctuation(sub);
  }
  if (sub && sub.length <= MAX_CARD_BACK_CHARS && /[.?!")]\s*$/.test(sub)) {
    return sub;
  }

  const shorter = sub && cq ? (sub.length <= cq.length ? sub : cq) : sub || cq;
  return distillFallbackSentence(shorter);
}

/**
 * Adaptive 4-tier typography scale for the 3D rear monument card face so
 * every complete inscription (up to 148 chars) renders crisply with zero line-clamp
 * across compact phones (166×103..128px) and desktop monitors (224×152px).
 */
export function getCardBackTypographyClass(charLength: number): string {
  if (charLength <= 84) {
    return 'text-[10px] leading-[1.26]';
  }
  if (charLength <= 112) {
    return 'text-[9.2px] leading-[1.23]';
  }
  if (charLength <= 134) {
    return 'text-[8.6px] leading-[1.20]';
  }
  return 'text-[8.1px] leading-[1.17]';
}
