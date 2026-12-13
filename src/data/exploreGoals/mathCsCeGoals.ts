/**
 * Bespoke, plain-language upfront goals for every interactive Build & Discover slide
 * across Mathematics (62), Computer Science (57), and Computer Engineering (56).
 *
 * Each goal tells the learner immediately *what* they are trying to discover, build,
 * match, or prove before touching the controls, kept crisp (1 sentence) for zero-scroll mobile.
 */
export const MATH_CS_CE_EXPLORE_GOALS: Record<string, string> = {
  // ── MATHEMATICS (62 interactive steps) ──────────────────────────────────────
  'math-c-1-1-s1':
    'Discover how bundling ten items into the next column—and leaving a zero placeholder when a column is empty—lets just ten digits name any number.',
  'math-m1-2-s1':
    'Find the smallest shared grid size where both 1/2 and 1/3 line up on exact whole tick marks so they can be added together.',
  'math-m1-3-s1':
    'See why taking a fraction of a fraction shrinks the result—shade 3/4 first, then find what 2/3 of that shaded strip equals.',
  'math-m1-4-s1':
    'Discover how multiplying both paint bars by the same scale factor keeps a 3 : 2 cobalt mix—and its exact shade—identical at any batch size.',
  'math-m1-5-s1':
    'Test why raising a price by a percentage and lowering it by the same percentage does not bring you back to where you started.',
  'math-m1-6-s1':
    'Discover how positive and negative jumps across zero combine direction and distance on a single number line.',
  'math-m1-7-s1':
    'Arrange n tiles into equal rows with zero leftovers to see why composite numbers form multiple rectangles while prime numbers only fit in one single row.',
  'math-m2-1-s1':
    'See how each input x and output y from y = mx + b plots as a point (x, y) on the XY graph, turning a table of numbers into one clear visual line.',
  'math-m2-1-s1b':
    'Compare frozen Greek shapes against Descartes’ live Distance-vs-Time graph to see how line steepness (slope) directly measures speed.',
  'math-m2-2-s1':
    'See why splitting one rectangle of width (b + c) into two smaller rectangles ab and ac always keeps the total area identical.',
  'math-m2-3-s1':
    'Isolate the unknown weight x by undoing operations equally on both pans so the balance beam stays perfectly level.',
  'math-m2-4-s1':
    'Find the exact break-even input where two competing cost plans cross and switch which one is the better deal.',
  'math-m2-5-s1':
    'Discover why an inequality shades an entire ray of solutions—and what flips that ray backward when multiplying by a negative.',
  'math-m2-6-s1':
    'Discover how the slope m measures exact vertical rise per 1-unit step right, flipping a line from downhill to flat to uphill.',
  'math-m2-7-s1':
    'Match the equation, data table, and graphed line to see how the exact same slope m and y-intercept b appear in all three views.',
  'math-m2-8-s1':
    'Steer two straight lines to find the single intersection point (x, y) that satisfies both equations at the exact same time.',
  'math-m3-1-s1':
    'Sweep intersecting rays to discover which opposite and adjacent angles stay locked together no matter how you tilt the lines.',
  'math-m3-2-s1':
    'Find which rectangle shape encloses the largest possible area using the exact same 24 meters of fence.',
  'math-m3-3-s1':
    'Discover why multiplying a shape’s side lengths by k multiplies its enclosed area by k² instead of k.',
  'math-m3-3b-s1':
    'Commit to a geometric prediction on Syene’s well and Alexandria’s 7.2° obelisk shadow, then test how arc proportion measures Earth and refutes a flat-Earth Sun.',
  'math-m3-4-s1':
    'See how stacking a flat base of area B straight upward by height h sweeps out the exact 3D volume B · h.',
  'math-m3-5-s1':
    'Zoom a figure up and down to verify that similar shapes keep identical angles while all side lengths scale by one shared factor.',
  'math-m3-6-s1':
    'Resize legs a and b to verify that the areas of the two smaller squares always add up to the exact area on the hypotenuse (a² + b² = c²).',
  'math-m3-7-s1':
    'Test reflections and rotations to verify that rigid motions move a shape without changing a single side length or angle.',
  'math-m4-1-s1':
    'Test input–output mappings to see why a valid function must deliver exactly one unambiguous output for every allowed input.',
  'math-m4-2-s1':
    'Discover how each parameter in a(x − h)² + k independently stretches, flips, or slides the parent parabola y = x².',
  'math-m4-3-s1':
    'See how the factored form (x − r₁)(x − r₂) immediately reveals the exact x-values where a parabola crosses zero.',
  'math-m4-4-s1':
    'Locate the parabola’s turning point and vertical mirror line to see why its vertex always sits halfway between its roots.',
  'math-m4-5-s1':
    'Discover how completing the square locates exact irrational roots even when a quadratic cannot be factored with whole numbers.',
  'math-m4-6-s1':
    'Lift the parabola across the x-axis to see how the discriminant Δ predicts whether the curve has two, one, or zero real crossings.',
  'math-m4-7-s1':
    'Slide three cubic roots together to discover why a single root crosses the x-axis while a repeated squared root bounces off it.',
  'math-m4-8-s1':
    'Discover why dividing near zero shoots a rational curve toward infinity while huge inputs flatten it onto a horizontal ceiling.',
  'exp-math-s2':
    'Discover how many times you must fold a thin sheet of paper in half before exponential doubling reaches all the way to the Moon.',
  'math-m5-2-s1':
    'Compare growth curves for base 2, Euler’s e, and base 3 to see what makes e ≈ 2.718 the natural base of continuous growth.',
  'math-m5-3-s1':
    'Slide the base b below 1 to watch exponential growth flip into exponential decay that shrinks steadily toward zero.',
  'math-m5-4-s1':
    'Reflect an exponential curve across the mirror line y = x to discover how logarithms undo exponentiation.',
  'math-m5-5-s1':
    'Verify why multiplying two powers of the same base turns into adding their exponents—and why logs turn multiplication into addition.',
  'math-m5-6-s1':
    'See how a logarithmic scale packs massive ×10 jumps into equal visual steps so tiny and giant values fit on one chart.',
  'math-m5-7-s1':
    'Watch infinitely many shrinking geometric pieces add up without ever crossing a single finite ceiling.',
  'math-m6-1-s1':
    'Compare opposite, adjacent, and hypotenuse ratios at 30°, 45°, and 60° to see why trig ratios depend only on the angle.',
  'math-m6-2-s1':
    'Rotate around the unit circle to see why an angle measured in radians equals the exact arc length traced along radius 1.',
  'math-m6-3-s1':
    'Sweep an angle through all four quadrants to track how cos(θ) gives the x-coordinate and sin(θ) gives the y-coordinate.',
  'math-m6-4-s1':
    'Adjust amplitude, frequency, and phase to discover how each slider independently reshapes a repeating sine wave.',
  'math-m6-5-s1':
    'Test angles all around the unit circle to verify that cos²(θ) + sin²(θ) stays locked at 1 everywhere.',
  'math-m6-6-s1':
    'Morph a triangle from acute to 90° to obtuse to see how the Law of Cosines adjusts Pythagoras whenever the angle leaves 90°.',
  'math-m6-7-s1':
    'Combine vectors tip-to-tail and check their dot product to spot when two directions align, oppose, or meet at a right angle.',
  'math-m7-1-s1':
    'Zoom in closer and closer to a missing pinhole to discover the limit value a curve approaches even where the point itself is gone.',
  'math-m7-2-s1':
    'Compare a clean curve against a sudden jump to discover the three conditions required for a function to be continuous.',
  'math-s1':
    'Discover why a single frozen instant cannot show speed—and why measuring motion requires comparing two moments in time.',
  'math-s3':
    'Shrink the time gap h closer to zero to watch a two-point secant line collapse smoothly onto the exact tangent slope.',
  'math-s4':
    'Connect the shrinking secant slope directly to the formal derivative limit so you see the exact instantaneous rate of change.',
  'math-m7-4-s1':
    'Test derivative shortcuts across power, trig, and exponential curves to see how each family transforms into its slope function.',
  'math-m7-5-s1':
    'Discover how nested functions multiply their rates of change together via the chain rule when an inner input speeds up or slows down.',
  'math-m7-6-s1':
    'Use the first derivative f′ and second derivative f″ to hunt down exact peaks, valleys, and curve-bending inflection points.',
  'math-m7-7-s1':
    'Increase the number of rectangles n under a curve to watch coarse stair-step approximations lock onto the exact area.',
  'math-m7-8-s1':
    'Slide the right boundary x to discover that the rate at which accumulated area grows equals the curve’s exact height right there.',
  'math-m8-1-s1':
    'Drag a single extreme outlier to the right to see why the mean gets pulled off center while the median holds steady.',
  'math-m8-2-s1':
    'Keep the average fixed while spreading data points outward to see what variance and standard deviation measure that the mean misses.',
  'math-m8-3-s1':
    'Count outcomes in the sample-space grid to connect exact event probability to favorable outcomes divided by all equally likely outcomes.',
  'math-m8-4-s1':
    'Track 1,000 people through a rare-condition test to discover why false positives can outnumber true positives when a condition is rare.',
  'math-m8-5-s1':
    'Compare 10 spins against 1,000 spins to watch noisy short-run luck settle smoothly onto the theoretical expected value.',
  'math-m8-6-s1':
    'Increase sample size n to watch repeated sample averages tighten into a predictable bell curve around the true mean.',
  'math-m8-7-s1':
    'Transform the 2D grid with a matrix A to discover how its columns move the basis vectors and its determinant scales every area.',
  'math-m8-8-s1':
    'Explore how a differential equation links a quantity’s current size directly to its own growth or decay rate at every instant.',
  'math-mc-1-s1':
    'Halve the remaining room distance step by step and compare shrinking time slices against fixed pauses to feel why infinite steps converge to a 2-second limit.',
  'math-mc-1-s1b':
    'Compare Zeno’s slowing catch-up camera against a continuous stadium clock to see Achilles overtake the Tortoise cleanly at t = 10.0 seconds.',
  'math-mc-2-s1':
    'Toggle Zeno’s frozen Δt = 0 frame against shrinking nonzero shutter windows to watch Δx/Δt escape 0/0 and lock onto exact instantaneous speed.',
  'math-mc-2-s1b':
    'Magnify the arrow’s curved trajectory from 1× to 100× until quadratic curvature flattens onto one unmistakable straight tangent slope.',
  'math-mc-3-s1':
    'Flow time t along Galileo’s y = t² ramp while shrinking Newton’s fleeting moment o → 0 to watch instantaneous fluxion speed ẏ = 2t emerge.',
  'math-mc-3-s1b':
    'Test 1/r, 1/r², and 1/r³ gravity laws from Woolsthorpe’s 4.90 m apple drop to the Moon’s 1.36 mm bend to see why only 1/r² closes Kepler ellipses.',
  'math-mc-4-s1':
    'Shrink dx on Leibniz’s characteristic triangle while comparing dy/dx and ∫ y dx against Newton’s dot notation.',
  'math-mc-4-s1b':
    'Step through the 1666–1712 priority feud and adjust linked brass gears to see intermediate du units cancel cleanly in (dy/du)·(du/dx).',
  'math-mc-5-s1':
    'Pack Archimedes’ recursive triangles inside a parabolic arch, then flip the two-line Newton–Leibniz antiderivative switch to hit 32/3 instantly.',
  'math-mc-5-s1b':
    'Sweep the golden boundary wall across three curve families to verify that the area curve’s tangent slope A′(x) always matches curve height f(x).',

  // ── COMPUTER SCIENCE (57 interactive steps) ─────────────────────────────────
  'cs-c-1-1-s1':
    'Guide the rover to the beacon using exact step-by-step commands to see how computers obey literal instructions with zero guesswork.',
  'cs-m1-2-s1':
    'Step through the two-cup swap to spot why overwriting one variable directly destroys its old value—and why a temporary holder fixes it.',
  'cs-m1-3-s1':
    'Test one sensor-guided rover rule across multiple maps to see how a conditional check handles obstacles a fixed command list cannot.',
  'cs-m1-4-s1':
    'Guide the rover to the goal using repeat blocks to see how loops compress long, repetitive instruction lists into clean patterns.',
  'cs-m1-5-s1':
    'Trace how breaking a messy task into named helper functions hides inner details behind clear inputs and outputs.',
  'cs-m1-6-s1':
    'Place a single wall that defeats the rover’s "guaranteed" program to discover how one counterexample disproves a universal claim.',
  'cs-m1-7-s1':
    'Trace the loop step by step to find the invariant rule that stays true on every pass and guarantees the right final answer.',
  'cs-m2-1-s1':
    'Flip 8 binary bit switches on and off to match target decimal numbers using only powers of two.',
  'cs-m2-2-s1':
    'Inspect the raw 0s and 1s behind text characters to see how agreed-upon encodings like ASCII turn plain numbers into letters.',
  'exp-cs-s1':
    'Test shift values and letter frequencies to crack the intercepted Caesar-cipher message back into readable English.',
  'cs-m2-4-s1':
    'Mix public and private colors step by step to see how two strangers agree on a secret key even while an eavesdropper watches.',
  'cs-m2-5-s1':
    'Toggle Boolean inputs across every row of the truth table to verify how AND, OR, and NOT combine true/false conditions.',
  'cs-m2-6-s1':
    'Test integer division (//) and remainder (%) to split total seconds into minutes and wrap smoothly around a circular list.',
  'cs-m2-7-s1':
    'Run 0.1 + 0.2 in live Python to see why binary floating-point rounding causes exact equality checks to surprise programmers.',
  'cs-m3-1-s1':
    'Step through each assignment line to see how Python evaluates the right side first and treats numbers differently from text strings.',
  'cs-m3-2-s1':
    'Run the broken code on an empty list, then add a guard check so the program handles edge cases safely instead of crashing.',
  'cs-m3-3-s1':
    'Trace how an accumulator variable updates only when items pass a filter condition inside a loop.',
  'cs-m3-4-s1':
    'Write and trace a while-loop that repeatedly halves a number until it reaches 1, counting how many halvings it takes.',
  'cs-m3-5-s1':
    'Compare what print() displays on screen versus what return hands back to the caller so another function can use the result.',
  'cs-m3-6-s1':
    'Step through nested function calls to see how separate local frames keep variables with the same name from colliding.',
  'cs-m3-7-s1':
    'Wire two small helper functions together and verify them against unit tests so every stage has one clear job.',
  'cs-c-3-1-s1':
    'Inspect 0-based array indices and slices to discover why index 0 means zero steps from the start of contiguous memory.',
  'cs-m4-2-s1':
    'Watch what happens when you delete items while looping forward through a list—and see why elements silently get skipped.',
  'cs-m4-3-s1':
    'Step through the code to discover why assigning one list variable to another shares the exact same underlying list in memory.',
  'cs-m4-4-s1':
    'Push and pop edits across two stacks to see how Last-In, First-Out (LIFO) ordering powers real Undo and Redo buttons.',
  'cs-m4-5-s1':
    'Enqueue and dequeue incoming requests to see how First-In, First-Out (FIFO) queues smooth out traffic bursts fairly.',
  'cs-m4-6-s1':
    'Test set operations to see how hashing removes duplicates and checks membership in a single step instead of scanning every item.',
  'cs-m4-7-s1':
    'Insert and look up key–value pairs in a dictionary to see how keys jump directly to their stored values in constant time.',
  'cs-m5-1-s1':
    'Scale input size n from 16 to 10,000 to watch how quadratic O(n²) work explodes while O(n log n) and O(log n) stay fast.',
  'cs-c-4-2-s1':
    'Find a target card in the fewest guesses—first sorted, then shuffled—to discover why binary search requires sorted order.',
  'cs-s1':
    'Compare linear scan against binary search step by step to see how halving [low, high] eliminates half the remaining data each check.',
  'cs-m5-4-s1':
    'Trace recursive function frames diving down to the base case and unwinding back up to combine their final answer.',
  'cs-m5-5-s1':
    'Test nearly sorted, random, and reversed inputs to discover how data shape changes the comparison cost of sorting algorithms.',
  'cs-m5-6-s1':
    'Step through the two-pointer merge to see how two already-sorted halves combine into one sorted list in a single linear pass.',
  'cs-m5-7-s1':
    'Compare fast lookup tables against lean loops to observe the classic trade-off between saving time and saving memory.',
  'cs-m6-1-s1':
    'Trace how a tree computes a whole-tree answer by combining smaller results returned from each child subtree.',
  'cs-m6-2-s1':
    'Compare searching a balanced tree against a skewed chain to see why tree height controls search speed.',
  'cs-m6-3-s1':
    'Insert tasks and extract the highest-priority item to watch a binary heap keep the minimum at the root without sorting everything.',
  'cs-m6-4-s1':
    'Build an undirected graph’s neighbor list and verify why summing every node’s degree always equals twice the number of edges.',
  'cs-m6-5-s1':
    'Step through Breadth-First Search (BFS) layer by layer to discover why a queue guarantees the shortest hop count.',
  'cs-m6-6-s1':
    'Step through Depth-First Search (DFS) to see how exploring deeply down one branch first lets you detect cycles and paths.',
  'cs-m6-7-s1':
    'Trace Dijkstra’s edge relaxation step by step to see how picking the closest unsettled node finds shortest weighted paths.',
  'cs-m7-1-s1':
    'Test the greedy coin chooser on non-standard coins to catch the exact moment grabbing the biggest coin fails to give the fewest coins.',
  'cs-m7-2-s1':
    'Compare plain recursion against memoization to watch exponential repeated work collapse into fast table lookups.',
  'cs-m7-3-s1':
    'Build a bottom-up dynamic programming table for coins [1, 3, 4] to guarantee the true minimum coin count every time.',
  'cs-m7-4-s1':
    'Watch backtracking cut off dead-end branches early so the search skips thousands of impossible combinations.',
  'cs-m7-5-s1':
    'Feed input characters into a finite state machine to see how simple state transitions validate patterns and rules.',
  'cs-m7-6-s1':
    'Check a proposed puzzle solution in one fast pass to see the difference between finding an answer and verifying it.',
  'cs-m7-7-s1':
    'Step through Turing’s self-referential paradox to see why no single program can decide whether every arbitrary program halts.',
  'cs-m8-1-s1':
    'Compare expected versus actual values across pipeline stages to locate the exact first line where the bug enters.',
  'cs-m8-2-s1':
    'Harden the sensor parser against blank, out-of-range, and malformed inputs so bad data never corrupts the system.',
  'cs-m8-3-s1':
    'Measure array memory footprint and cache-line alignment to see how data layout changes real hardware speed.',
  'cs-m8-4-s1':
    'Interleave two threads updating one balance to catch a race condition losing money when read–modify–write steps overlap.',
  'cs-m8-5-s1':
    'Send valid, empty, and malformed HTTP requests to trace how status codes separate client errors from successful responses.',
  'cs-m8-6-s1':
    'Replace a slow nested scan with set-based gap detection to find missing timestamps in a single fast pass.',
  'cs-c-5-9-s1':
    'Build, debug, and pass every verification test for your field-station data pipeline before shipping it.',
  'cs-c-5-9-s3':
    'Switch into adversarial tester mode and craft edge-case inputs that expose the hidden flaw in all four buggy implementations.',

  // ── COMPUTER ENGINEERING (56 interactive steps) ─────────────────────────────
  'ce-c-1-1-s1':
    'Open and close the switch while adjusting voltage to discover why current flows only around a complete closed loop.',
  'ce-m1-2-s1':
    'Adjust supply voltage and load resistance to balance safe current flow against resistor heat dissipation.',
  'ce-m1-3-s1':
    'Slide the top and bottom divider resistors to see how their ratio steers the midpoint voltage between 0 V and supply.',
  'ce-m1-4-s1':
    'Sweep a noisy input voltage across threshold bands to discover how digital gates snap messy voltages back to clean 0s and 1s.',
  'ce-m1-5-s1':
    'Raise the MOSFET gate voltage past its threshold to see how an electric field flips a silicon switch ON without drawing gate current.',
  'ce-m1-6-s1':
    'Compare series versus parallel transistor switches to see why silicon naturally builds NAND and NOR gates.',
  'ce-m1-7-s1':
    'Toggle a complementary CMOS inverter to verify why only one transistor path conducts at a time, eliminating idle power waste.',
  'ce-m2-1-s1':
    'Toggle 8 binary bits and watch the two hex digits update to see how every 4-bit nibble maps cleanly to one hexadecimal symbol.',
  'ce-m2-2-s1':
    'Flip all 4 bits ON in two’s complement to discover why the top bit’s negative weight makes 1111₂ represent −1.',
  'exp-ce-s1':
    'Configure the logic gates and inputs on the vault board until the output indicator unlocks to 1.',
  'ce-m2-4-s1':
    'Test all four input combinations (00, 01, 10, 11) to deduce which hidden logic gate sits inside the mystery chip.',
  'ce-m2-5-s1':
    'Wire NAND gates together to prove that NOT, AND, and OR can all be built from a single universal gate type.',
  'ce-m2-6-s1':
    'Match each TRUE row in the truth table to a row-detector AND gate to synthesize any logic circuit from scratch.',
  'ce-m2-7-s1':
    'Group adjacent 1s on the Karnaugh map to discover how combining neighboring minterms eliminates redundant logic gates.',
  'ce-s1':
    'Test all four input pairs on the 1-bit half-adder to see how an XOR gate produces the Sum and an AND gate produces the Carry.',
  'ce-m3-2-s1':
    'Test all eight input combinations of A, B, and Carry-In to see how a full-adder chains into multi-bit addition.',
  'ce-c-3-5-s1':
    'Count past the maximum value of a 2-bit register to spot overflow—and see how adding bits prevents rollover bugs.',
  'ce-m3-4-s1':
    'Switch the 4-bit adder to SUB mode to see how inverting B and adding 1 lets the exact same adder hardware perform subtraction.',
  'ce-m3-5-s1':
    'Flip the select line S while toggling D₀ and D₁ to see how a multiplexer steers one chosen signal onto a shared wire.',
  'ce-m3-6-s1':
    'Step through all four 2-bit addresses to verify that a 2-to-4 decoder activates exactly one matching output line at a time.',
  'ce-m3-7-s1':
    'Test all six ALU operations (ADD, SUB, AND, OR, XOR, SLT) to see how one opcode selector commands a complete arithmetic unit.',
  'ce-c-4-1-s1':
    'Trigger Set and Reset on the feedback latch to see how looping a gate’s output back to its input stores 1 bit of memory.',
  'ce-m4-2-s1':
    'Change input D repeatedly before clicking the Clock to see how a D flip-flop captures data only at the instant of a rising clock edge.',
  'ce-m4-3-s1':
    'Toggle Write Enable while clocking a 4-bit register to control when the register holds its stored word versus loading new data.',
  'ce-m4-4-s1':
    'Crank clock frequency higher until timing slack turns negative to discover how the longest logic path limits CPU speed.',
  'ce-m4-5-s1':
    'Inspect the setup window before the clock edge and hold window after it to see why changing data too close to the edge corrupts a bit.',
  'ce-m4-6-s1':
    'Clock the synchronous counter through rollover to see each higher bit toggle at exactly half the frequency of the bit below it.',
  'ce-m4-7-s1':
    'Step a clocked state register through its sequence to see how stored state bits drive predictable finite-state machine transitions.',
  'ce-m5-1-s1':
    'Select addresses and write bytes into the 8×8 RAM grid to see how address bits pick one row while data lines read or store its word.',
  'ce-m5-2-s1':
    'Read and write bytes while comparing SRAM, DRAM, and Flash to see how transistor count trades speed against density and persistence.',
  'ce-m5-3-s1':
    'Switch bus ownership between units to see why only one transmitter may drive a shared wire at a time without causing contention.',
  'ce-m5-4-s1':
    'Inspect RAM before stepping the CPU to see how stored-program computers hold both machine instructions and data as ordinary bytes.',
  'ce-m5-5-s1':
    'Break a binary instruction word into opcode and register fields to see how the CPU reads what to do and which registers to use.',
  'ce-m5-6-s1':
    'Step through LOAD, ADD, and STORE to see why RISC processors move values between RAM and registers before doing math.',
  'ce-m5-7-s1':
    'Push and pop values at the top of RAM to watch the Stack Pointer (SP) grow downward and restore saved return bookmarks.',
  'ce-m6-1-s1':
    'Trace wires across the five core CPU blocks to see how Fetch, Decode, Execute, Memory, and Writeback connect into one processor.',
  'ce-m6-2-s1':
    'Micro-step one ADD instruction to watch the Program Counter (PC) advance during Fetch while the current instruction completes.',
  'ce-m6-3-s1':
    'Step across LOAD, ADD, and STORE to discover how each opcode flips control signals like RegWrite and MemWrite to steer the datapath.',
  'ce-m6-4-s1':
    'Compare active blocks during LOAD versus STORE to trace how data travels round-trip from RAM into registers, through the ALU, and back.',
  'ce-m6-5-s1':
    'Micro-step the branch-zero program to see how the ALU’s Zero flag lets a jump instruction turn subtraction into an if-statement.',
  'ce-m6-6-s1':
    'Step the countdown loop to see how a backward branch re-runs the same few RAM bytes until the counter hits zero.',
  'ce-m6-7-s1':
    'Trace the executing loop alongside high-level code to see how variables become registers and loops become branch addresses.',
  'ce-m7-1-s1':
    'Adjust clock period, CPI, and instruction count to discover how the Iron Law governs total program execution time.',
  'ce-m7-2-s1':
    'Watch five instructions overlap across IF, ID, EX, MEM, and WB to see how pipelining graduates one finished instruction per tick.',
  'ce-m7-3-s1':
    'Toggle Forwarding ON to eliminate data-hazard stalls, then test load-use to see why one bubble remains when data comes from RAM.',
  'ce-m7-4-s1':
    'Trace a mispredicted branch to see why the CPU speculatively fetches ahead and flushes wrong-path instructions before they commit.',
  'ce-m7-5-s1':
    'Watch a cold miss pull a full 4-byte block into cache so the next three sequential array reads score instant 1-cycle hits.',
  'ce-m7-6-s1':
    'Run the ping-pong conflict workload to see two addresses repeatedly evict each other from the same cache slot—even with empty lines nearby.',
  'ce-m7-7-s1':
    'Drag core count up to 64 while adjusting parallel fraction p to discover how the stubborn serial portion caps parallel speedup.',
  'ce-m8-1-s1':
    'Trace memory-mapped I/O addresses to see how the CPU reads sensors and toggles LEDs using ordinary load and store instructions.',
  'ce-m8-2-s1':
    'Inspect the sensor-to-ADC chain to see how sampling rate and bit resolution turn a smooth analog signal into discrete numbers.',
  'ce-m8-3-s1':
    'Adjust logging cadence and buffer size on tight 32 KB SRAM to balance history length against memory limits in a ring buffer.',
  'ce-m8-4-s1':
    'Compare periodic polling against a latched hardware interrupt to see how interrupts catch brief fault spikes without wasting CPU time.',
  'ce-m8-5-s1':
    'Probe the midpoint test point first along the signal chain to eliminate half the faulty stages in a single measurement.',
  'ce-m8-6-s1':
    'Test raising clock frequency and voltage together to discover why overclocking drives dynamic power up roughly as the cube of frequency.',
  'ce-c-6-7-s1':
    'Commission your complete solar weather station by tracing and balancing every layer from analog sensors and ADC to SRAM and alerts.',
};
