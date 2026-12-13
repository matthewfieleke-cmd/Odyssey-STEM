import type { LessonNarrativeRegistry } from './types';

export const CS_LESSON_STORIES: LessonNarrativeRegistry = {
  // ===========================================================================
  // CS1: ALGORITHMIC THINKING & EXACT INSTRUCTIONS (7 lessons)
  // ===========================================================================
  'cs-c-1-1': {
    storyTitle: 'The Peanut-Butter Robot Disaster in the Kitchen',
    storyHook:
      'Tell a human friend “Put peanut butter on the bread” and you get lunch. Tell a literal-minded kitchen robot those exact words and it sets the unopened glass jar squarely on top of the plastic bread bag! Humans quietly fill in dozens of unspoken assumptions; computers have zero common sense.',
    contextWhyItMatters:
      'Every autopilot, medical pump, and search engine begins by translating vague human goals into unambiguous actions whose steps and stopping rules leave nothing to guesswork.',
    basicsPlainLanguage:
      'An algorithm is a step-by-step recipe so specific that two independent machines following it on the same input must perform the exact same operations and halt with the exact same output. Subjective hints like “season to taste” or “near the wall” fail in software—every instruction needs a concrete operation on known state plus a guaranteed stopping rule.',
    foundationalPrinciples: [
      {
        title: 'Unambiguous Steps Leave Zero Room for Guesswork',
        explanation:
          'Replace vague words like “big” or “close” with measurable rules such as “temperature > 30” or “advance 1 tile.”',
      },
      {
        title: 'Machines Execute What You Wrote, Never What You Meant',
        explanation:
          'Most bugs are not hardware glitches—they are literal executions of instructions that forgot an unspoken human assumption.',
      },
      {
        title: 'Finite Termination Separates Algorithms From Endless Loops',
        explanation:
          'Saying “lather, rinse, repeat” without specifying a count or stopping condition traps a literal machine forever.',
      },
    ],
    storyResolution:
      'Spelling out “unscrew lid, scoop 15 grams, spread across face-up slice” transforms wishful thinking into a real algorithm any processor can run reliably.',
  },

  'cs-m1-2': {
    storyTitle: 'Swapping Two Full Mugs Without a Third Empty Cup',
    storyHook:
      'Hold hot coffee in your left mug and orange juice in your right mug. Pour the coffee straight into the right mug to “swap” them and you ruin both drinks at once! Beginner programmers hit that exact disaster writing `a = b` followed by `b = a`—overwriting `a`’s original value before saving it in a temporary third cup.',
    contextWhyItMatters:
      'Hand-tracing how program state changes line by line over time is the single most reliable superpower for reading, writing, and debugging code.',
    basicsPlainLanguage:
      'A running program maintains a live snapshot of memory called STATE—the current value inside every variable box plus which line executes next. Statements run top-to-bottom in sequence: `score = score + 5` reads the old number in `score`, adds `5`, and writes the new result back into `score`, which is why swapping two variables requires `temp = a; a = b; b = temp`.',
    foundationalPrinciples: [
      {
        title: 'Program State Captures Memory at One Moment',
        explanation:
          'Knowing what every variable holds right before line k runs completely determines what line k will produce next.',
      },
      {
        title: 'Sequential Order Reshapes the Final Outcome',
        explanation:
          'Doubling a value and then adding 10 produces a different state from adding 10 first and doubling afterward.',
      },
      {
        title: 'Overwriting Destroys Previous Values Permanently',
        explanation:
          'Assigning a new value into a variable erases whatever lived there unless you copied it into another variable first.',
      },
    ],
    storyResolution:
      'Setting an empty third mug (`temp`) on the counter lets coffee and juice trade places cleanly—and trace tables make every hidden state transition crystal clear.',
  },

  'cs-m1-3': {
    storyTitle: 'Why Mars Rovers Cannot Wait Twenty Minutes for a Joystick',
    storyHook:
      'Radio signals traveling at the speed of light take up to twenty-two minutes to cross from Earth to Mars. If Perseverance rolls toward a jagged crater rim, NASA engineers cannot yank a joystick in time—the rover must inspect live camera sensors itself and decide `IF cliff_ahead: brake_and_turn() ELSE: drive_forward()` on the spot!',
    contextWhyItMatters:
      'Conditional branching turns rigid scripts into adaptive software that responds intelligently to live sensor readings, user clicks, and unexpected hazards.',
    basicsPlainLanguage:
      'Without conditionals, a program is a blindfolded march that repeats the exact same moves even if a wall moves one step closer. An `if / elif / else` branch evaluates a True-or-False question against current state and steers execution down the first matching track—checking specific urgent cases before broader fallback cases.',
    foundationalPrinciples: [
      {
        title: 'Live Sensing Beats Hard-Coded Blind Sequences',
        explanation:
          'Checking a condition before acting lets one compact rule navigate thousands of layouts it has never seen before.',
      },
      {
        title: 'Mutually Exclusive Chains Pick Only the First Match',
        explanation:
          'In an `if / elif / else` ladder, placing `score >= 90` before `score >= 80` prevents top scores from being mislabeled.',
      },
      {
        title: 'Every Decision Boundary Needs Explicit Tie Handling',
        explanation:
          'Deciding carefully between `<` and `<=` at exact threshold values prevents silent off-by-one classification bugs.',
      },
    ],
    storyResolution:
      'Armed with sensor-driven `if / else` rules, a rover—and your code—steers safely around obstacles millions of kilometers from home.',
  },

  'cs-m1-4': {
    storyTitle: 'Grace Hopper’s Midnight Loop & the Runaway Sorcerer’s Broom',
    storyHook:
      'In the classic tale of the Sorcerer’s Apprentice, an enchanted broom is ordered to fetch pails of river water—yet nobody taught the apprentice the stopping spell, flooding the entire castle! Early mainframe pioneers watched million-dollar computers suffer the exact same fate whenever a loop forgot to move closer to its exit condition.',
    contextWhyItMatters:
      'Loops let ten lines of code process ten billion records, and termination variants ensure your app never freezes a user’s phone or server.',
    basicsPlainLanguage:
      'Copy-pasting `move()` a hundred times breaks the instant a hallway changes to 101 tiles. A loop repeats one clean block of work while a condition holds—and every safe loop pairs its repeating body with a progress step (like `remaining = remaining - 1`) that pushes a measurable quantity strictly toward the stopping boundary.',
    foundationalPrinciples: [
      {
        title: 'One Parametric Loop Replaces Copy-Paste Clutter',
        explanation:
          'Expressing a repeating pattern once keeps programs tiny and works identically for ten items or ten million items.',
      },
      {
        title: 'Every Safe Loop Needs Strict Progress Toward Exit',
        explanation:
          'A counter or distance must shrink on every single iteration so the loop condition is guaranteed to become False.',
      },
      {
        title: 'Zero-Iteration Cases Must Skip Cleanly',
        explanation:
          'Checking the loop condition before the first step ensures already-finished tasks do zero unnecessary work.',
      },
    ],
    storyResolution:
      'Pairing every repeating spell with a shrinking variant gives you the full power of automation with zero castle floods.',
  },

  'cs-m1-5': {
    storyTitle: 'How Airbus & NASA Build Million-Part Craft Without Losing Their Minds',
    storyHook:
      'No single human being on Earth knows how to smelt titanium fan blades, write flight-control laws, AND weave cockpit displays from scratch. Yet airplanes cross oceans safely every minute because engineers split overwhelming systems into self-contained black boxes—when the pilot presses the brakes, they don’t need to know hydraulic fluid chemistry!',
    contextWhyItMatters:
      'Decomposition and abstraction let teams build operating systems, games, and web platforms without drowning in a million tangled lines of code.',
    basicsPlainLanguage:
      'Decomposition breaks one giant problem into 3 to 5 smaller, single-purpose helpers (like `parse_input`, `compute_stats`, `format_report`). Abstraction hides *how* a helper works behind a clear name and input/output contract—so you can call `sort(prices)` or upgrade its engine tomorrow without rewriting the rest of your program.',
    foundationalPrinciples: [
      {
        title: 'Divide Big Problems Into Single-Job Helpers',
        explanation:
          'A 10-line helper that does one clear job is dramatically easier to read, test, and reuse than a 300-line monolith.',
      },
      {
        title: 'Abstraction Separates What From How',
        explanation:
          'Callers rely only on a helper’s inputs and promised output, ignoring the internal details hidden inside.',
      },
      {
        title: 'Fix Once and Improve Everywhere Automatically',
        explanation:
          'Eliminating duplicated logic into one named helper means a single bug fix or speedup upgrades every caller at once.',
      },
    ],
    storyResolution:
      'Stacking small, trustworthy building blocks lets ordinary human minds construct extraordinarily capable software systems.',
  },

  'cs-m1-6': {
    storyTitle: 'Crossing the International Date Line Turned an F-22 Squadron Upside-Down',
    storyHook:
      'In February 2007, six brand-new F-22 Raptor jets flew west from Hawaii toward Japan. The exact instant they crossed the 180th meridian—where longitude flips from `+179.9°` to `-179.9°`—every navigation computer on all six jets crashed simultaneously! Thousands of sunny-day flight hours over Nevada never tested that single boundary seam.',
    contextWhyItMatters:
      'Hunting deliberately for counterexamples and boundary edge cases catches catastrophic bugs in seconds before real users ever encounter them.',
    basicsPlainLanguage:
      'Showing ten examples where your rule works never proves it is bug-free—yet finding **one single counterexample** immediately proves a flaw! Bugs hide predictably at boundaries: empty lists (`[]`), single items (`[x]`), zero, negative numbers, ties/duplicates, and fencepost endpoints (where posts from 10 to 15 inclusively equal `15 - 10 + 1 = 6`, not `5`!).',
    foundationalPrinciples: [
      {
        title: 'One Counterexample Disproves a Universal Claim',
        explanation:
          'Ten thousand passing sunny-day examples cannot save an algorithm that crashes on a single valid empty input.',
      },
      {
        title: 'Bugs Cluster Around Boundaries and Extremes',
        explanation:
          'Always probe empty (`n = 0`), single (`n = 1`), negative values, duplicates, and exact `<` versus `<=` endpoints.',
      },
      {
        title: 'Fencepost Intervals Require Plus-One Care',
        explanation:
          'Counting integers from `a` through `b` inclusively spans `b - a + 1` items, just like 5 fence sections need 6 posts.',
      },
    ],
    storyResolution:
      'Thinking like a friendly adversary—testing `180°`, `[]`, and `-10` on purpose—turns fragile prototypes into flight-grade software.',
  },

  'cs-m1-7': {
    storyTitle: 'Why a $327-Million Mars Orbiter Burned Up Over Pounds vs. Newtons',
    storyHook:
      'In September 1999, NASA’s Mars Climate Orbiter fired its thrusters to enter orbit—and instead plunged straight into the Martian atmosphere and disintegrated. Both software teams wrote bug-free arithmetic, yet Lockheed’s module output thruster impulse in **pound-seconds** while JPL’s navigation module assumed **newton-seconds** (`4.45×` smaller)!',
    contextWhyItMatters:
      'Clear preconditions/postconditions and loop invariants let teams prove WHY code works and prevent catastrophic misunderstandings between components.',
    basicsPlainLanguage:
      'A **specification** is a binding contract between caller and function: *Preconditions* state what must be true of inputs (units, types, non-empty), and *Postconditions* state what is guaranteed of the output. Inside a loop, a **loop invariant** is a truth that holds before the first step and after every single step—proving mathematically that when the loop stops, your answer must be right!',
    foundationalPrinciples: [
      {
        title: 'Contracts Define Preconditions and Postconditions',
        explanation:
          'Explicitly stating allowed inputs, units, and promised outputs prevents silent mismatches across team boundaries.',
      },
      {
        title: 'Loop Invariants Explain Why Code Works',
        explanation:
          'If `best` equals the max of `items[0..i]` at start and stays true after step `i + 1`, it MUST hold the global max at `n`.',
      },
      {
        title: 'Impossible Parity Invariants Save Wasted Search',
        explanation:
          'Checking what NEVER changes—like domino color parity on a mutilated chessboard—proves impossibility without brute force.',
      },
    ],
    storyResolution:
      'Writing crisp contracts and tracking invariants upgrades programming from crossing your fingers to engineering you can prove.',
  },

  // ===========================================================================
  // CS2: BITS, ENCODINGS, CRYPTOGRAPHY & LOGIC (7 lessons)
  // ===========================================================================
  'cs-m2-1': {
    storyTitle: 'Leibniz’s 1703 Coins & Why Silicon Prefers Two States Over Ten',
    storyHook:
      'Early engineers tried building ten-voltage decimal computers (`0V, 1V, 2V, …, 9V`), only to watch tiny heat fluctuations blur `6V` into `7V` and scramble every sum! Gottfried Wilhelm Leibniz had already spotted the cure back in 1703: drop ten fragile levels in favor of two unmistakable states—**Switch OFF (`0`) and Switch ON (`1`)**.',
    contextWhyItMatters:
      'Binary place value explains how physical ON/OFF transistors store every number, photo, song, and program in modern computing.',
    basicsPlainLanguage:
      'Base-10 uses column weights `1, 10, 100, 1000` because we have ten fingers. Binary (base-2) uses the exact same place-value idea with `2` instead of `10`: columns double moving left (`1, 2, 4, 8, 16, 32, 64, 128`). Flipping on `8 + 4 + 1` writes `13` as `1101₂`, and adding just `1` extra bit doubles how many distinct patterns (`2ⁿ`) you can represent!',
    foundationalPrinciples: [
      {
        title: 'Two Voltage States Maximize Physical Reliability',
        explanation:
          'Distinguishing completely OFF from completely ON tolerates electrical noise far better than ten narrow voltage steps.',
      },
      {
        title: 'Each Binary Column Doubles in Positional Weight',
        explanation:
          'Reading right to left (`1, 2, 4, 8, 16, …`), any non-negative integer is a unique sum of powers of two.',
      },
      {
        title: 'Every Additional Bit Doubles Capacity (`2ⁿ`)',
        explanation:
          'Eight bits (1 byte) form `2⁸ = 256` distinct patterns (`0..255`), while 32 bits surpass four billion.',
      },
    ],
    storyResolution:
      'From Morse-like ON/OFF switches emerges a rock-solid number system capable of counting from zero to galaxies.',
  },

  'cs-m2-2': {
    storyTitle: 'Why the Exact Same Byte Can Be the Letter “A”, the Number 65, or Deep Red',
    storyHook:
      'Peek under a microscope at computer memory holding `01000001` and ask what it “really” is. A calculator says `65`; a text editor prints capital `"A"`; a paint app lights up a dark-red subpixel; a music player moves a speaker cone! Bits carry zero inherent meaning until humans agree on a shared codebook.',
    contextWhyItMatters:
      'Understanding UTF-8 Unicode and RGB pixels demystifies mojibake text glitches, image file sizes, and how every medium becomes numbers.',
    basicsPlainLanguage:
      'To store text, **ASCII** assigned numbers `0–127` to English characters (`65 = "A"`, `97 = "a"`), and **UTF-8** brilliantly extended it to 150,000+ global scripts and emoji (`🚀`) using 1 byte for English and 2–4 bytes for wider symbols. To store images, screens mix **Red, Green, and Blue** light intensities (`0–255`, 1 byte each = 3 bytes per pixel) across millions of tiny dots.',
    foundationalPrinciples: [
      {
        title: 'Context Determines What Raw Bits Mean',
        explanation:
          'Identical bit patterns represent integers, characters, colors, or machine instructions depending solely on file type.',
      },
      {
        title: 'UTF-8 Preserves ASCII While Spanning All Languages',
        explanation:
          'Variable-width encoding keeps 7-bit English text compact at 1 byte per character while supporting every human script.',
      },
      {
        title: 'Continuous Sights and Sounds Require Discretization',
        explanation:
          'Cameras and microphones sample real-world light and air pressure onto finite grids of numbers (`pixels` and `Hz`).',
      },
    ],
    storyResolution:
      'Once humanity agreed on UTF-8 and RGB standards, one universal stream of `0`s and `1`s united libraries, cinema, and global conversation.',
  },

  'exp-cs-caesar-cipher': {
    storyTitle: 'Julius Caesar’s Secret Dispatches & Al-Kindi’s Codebreaking Breakthrough',
    storyHook:
      'Two thousand years ago, Roman couriers galloped past enemy scouts carrying messages that looked like nonsense—“KHOOR”—until Caesar’s generals slid every letter three places back in the alphabet to read “HELLO.” For nine centuries substitution ciphers seemed unbreakable, until ninth-century Baghdad polymath **Al-Kindi** counted letter frequencies!',
    contextWhyItMatters:
      'Caesar’s cipher introduces encryption keys, modular wrap-around math, brute-force keyspaces, and statistical cryptanalysis.',
    basicsPlainLanguage:
      'Arrange `A–Z` (`0–25`) around a circular wheel. Encrypting with key `+k` shifts each letter `k` steps forward, wrapping past `Z` back to `A` via `(pos + k) % 26`; decrypting shifts `k` steps backward. Why is it insecure today? First, a computer tests all `25` possible shifts in microseconds; second, because English uses `E`, `T`, and `A` constantly, the most common ciphertext letter immediately gives away the shift!',
    foundationalPrinciples: [
      {
        title: 'Symmetric Encryption Pairs Forward and Inverse Keys',
        explanation:
          'Shifting by `+k` and shifting by `−k` (mod 26) invert each other cleanly so authorized readers recover every letter.',
      },
      {
        title: 'Tiny Keyspaces Fall Instantly to Brute Force',
        explanation:
          'With only 25 non-trivial shifts, even a human—let alone a GHz processor—can check every candidate key.',
      },
      {
        title: 'Fixed Substitutions Leak Statistical Fingerprints',
        explanation:
          'Mapping every `"E"` to the exact same cipher symbol lets Al-Kindi’s frequency counting crack longer messages effortlessly.',
      },
    ],
    storyResolution:
      'Al-Kindi’s insight launched a thousand-year arms race that led directly to exponential keyspaces and public-key cryptography.',
  },

  'cs-m2-4': {
    storyTitle: 'Locking a Secret Inside a Glass Room Full of Eavesdroppers',
    storyHook:
      'For two millennia, cryptography had an impossible catch-22: before Alice in Tokyo and your browser in New York could communicate privately, they first had to share a secret key—yet every fiber-optic router in between could listen in! In 1976–1977, Diffie, Hellman, Rivest, Shamir, and Adleman stunned the world by splitting “lock” and “unlock” into **two different keys**.',
    contextWhyItMatters:
      'Every `https://` padlock, online bank login, software update signature, and encrypted chat message relies on 256-bit keyspaces and public-key trapdoors.',
    basicsPlainLanguage:
      'First, modern symmetric ciphers like AES use **256-bit keys** (`2²⁵⁶ ≈ 10⁷⁷` possibilities—roughly as many keys as atoms in the observable universe!), defeating brute force forever. Second, **public-key cryptography** uses *one-way mathematical trapdoors* (like multiplying two giant primes vs. factoring their product): anyone can snap shut your **public lock**, while only your **private key** opens it!',
    foundationalPrinciples: [
      {
        title: 'Exponential Keyspaces Defeat Brute-Force Search',
        explanation:
          'Every extra key bit doubles attacker work, making `2¹²⁸` and `2²⁵⁶` physically unsearchable even across cosmic timescales.',
      },
      {
        title: 'One-Way Trapdoors Separate Locking From Unlocking',
        explanation:
          'Computing forward is milliseconds-fast for everyone, while reversing without the private trapdoor secret is intractable.',
      },
      {
        title: 'Security Must Rest on Keys, Never Secret Code',
        explanation:
          'Kerckhoffs’s Principle states open, peer-reviewed algorithms stay secure even when attackers know every line of code.',
      },
    ],
    storyResolution:
      'Combining fast public-key handshakes with 256-bit symmetric encryption lets billions of strangers transact safely across public Wi-Fi every second.',
  },

  'cs-m2-5': {
    storyTitle: 'How 21-Year-Old Claude Shannon Wired Philosophy Into Electrical Switches',
    storyHook:
      'In 1854, self-taught mathematician George Boole reduced human logical reasoning (`AND`, `OR`, `NOT`) to simple `0`-and-`1` algebra—and for eighty years it sat quietly on library shelves. Then in 1937, 21-year-old MIT master’s student **Claude Shannon** realized switches in **series** ARE `AND` and switches in **parallel** ARE `OR`, igniting the digital age!',
    contextWhyItMatters:
      'Truth tables and De Morgan’s laws prevent subtle logic bugs in `if` conditions, database filters, and hardware circuits.',
    basicsPlainLanguage:
      '`AND` requires **both** inputs True; `OR` requires **at least one** True; `NOT` flips True ↔ False. A **truth table** checks all `2ⁿ` input combinations so no corner case hides. And watch out when negating conditions: **De Morgan’s Law** proves `not (A and B)` is equivalent to `(not A) or (not B)`—negating flips `and` ↔ `or`!',
    foundationalPrinciples: [
      {
        title: 'Truth Tables Prove Equivalence Exhaustively',
        explanation:
          'Two boolean expressions with identical `True`/`False` outputs across all `2ⁿ` rows are 100% interchangeable.',
      },
      {
        title: 'De Morgan’s Negation Flips AND Into OR',
        explanation:
          'Saying “NOT (weekend AND sunny)” means “either it is NOT the weekend, OR it is NOT sunny”—never `not A and not B`.',
      },
      {
        title: 'Inclusive OR Differs From Everyday Speech',
        explanation:
          'In programming and math, `A or B` evaluates to `True` when both `A` and `B` are `True` (unlike exclusive `XOR`).',
      },
    ],
    storyResolution:
      'Mastering truth tables and De Morgan’s flip makes tricky negations and multi-part `if` guards effortless and bug-free.',
  },

  'cs-m2-6': {
    storyTitle: 'Why `9 Hours After 8 O’Clock` Equals `5` — Not `17`',
    storyHook:
      'Ask a first-grader `8 + 9` and they say `17`. Ask anyone glancing at a bedroom wall clock what time it is 9 hours after 8 o’clock and they immediately say **5 o’clock**! Without realizing it, humans perform **modulo wrap-around arithmetic** every single day—and computers use that exact pair of operations (`//` and `%`) everywhere.',
    contextWhyItMatters:
      'Integer division (`//`) and modulo (`%`) power circular buffers, hash table buckets, 2D game grids, time formatting, and credit-card check digits.',
    basicsPlainLanguage:
      'When dividing whole numbers `a` by `b`, **`a // b`** counts how many *complete groups* of `b` fit (`130 // 60 == 2` whole minutes), while **`a % b`** gives the *leftover remainder* (`130 % 60 == 10` leftover seconds). Because `i % N` always lands cleanly inside `0 .. N - 1`, `(index + 1) % N` wraps smoothly past the end of a list right back to `0`!',
    foundationalPrinciples: [
      {
        title: 'Quotient and Remainder Reconstruct Every Integer',
        explanation:
          'For any positive divisor `b`, `(a // b) * b + (a % b)` always equals `a` with `0 <= (a % b) < b`.',
      },
      {
        title: 'Modulo Creates Seamless Circular Wrap-Around',
        explanation:
          'Stepping `(i + 1) % n` cycles `0, 1, …, n - 1, 0` forever without ever crashing past the end of an array.',
      },
      {
        title: 'Flat Indexes Map Cleanly Onto 2D Grids',
        explanation:
          'On a grid with `W` columns, flat tile `k` sits at `row = k // W` and `col = k % W` in `O(1)` arithmetic.',
      },
    ],
    storyResolution:
      'With `//` and `%` in your toolkit, clocks, ring buffers, hash buckets, and 2D game boards snap into one unified pattern.',
  },

  'cs-m2-7': {
    storyTitle: 'When `0.1 + 0.2 != 0.3` & a Patriot Battery Missed by Half a Kilometer',
    storyHook:
      'In February 1991, an air-defense computer ran continuously for 100 hours, counting tenths of a second (`0.1 s`) in binary. Because `1/10` in base-2 is an infinite repeating fraction (`0.0001100110011…₂`), cutting it off at 24 bits introduced a microscopic `0.000000095`-second drift per tick—which snowballed over 100 hours into a **0.34-second radar error** (`600 meters` off target)!',
    contextWhyItMatters:
      'Knowing how finite bits cause integer overflow and floating-point rounding drift prevents million-dollar financial, physics, and aerospace bugs.',
    basicsPlainLanguage:
      'Real hardware uses fixed-width boxes (like 8, 32, or 64 bits), creating two famous traps: **(1) Integer Overflow**—just like a 3-digit odometer rolling `999 + 1 → 000`, an unsigned 8-bit integer wraps `255 + 1 → 0`! **(2) Binary Float Rounding**—just as base-10 cannot write `1/3` cleanly (`0.3333…`), base-2 cannot write `0.1` cleanly, so `0.1 + 0.2` equals `0.30000000000000004`!',
    foundationalPrinciples: [
      {
        title: 'Fixed-Width Integers Wrap Around Past Their Ceiling',
        explanation:
          'When a fixed `n`-bit counter passes its maximum value, carry bits drop off the left edge like a car odometer.',
      },
      {
        title: 'Only Power-of-Two Denominators Terminate in Binary',
        explanation:
          'Fractions like `0.5` (`1/2`) and `0.25` (`1/4`) are exact in IEEE-754 floats, whereas `0.1` (`1/10`) repeats infinitely.',
      },
      {
        title: 'Compare Floats by Tolerance and Store Money as Cents',
        explanation:
          'Test `abs(a - b) < 1e-9` instead of `a == b` on floats, and represent currency as exact integer cents (`1099` for `$10.99`).',
      },
    ],
    storyResolution:
      'Respecting finite-bit physics keeps rockets on trajectory, bank ledgers exact to the penny, and scientific simulations trustworthy.',
  },

  // ===========================================================================
  // CS3: PROGRAMMING FOUNDATIONS IN PYTHON (7 lessons)
  // ===========================================================================
  'cs-m3-1': {
    storyTitle: 'Why `"5" + "5"` Equals `"55"` — and Why `x = x + 1` Is Not Bad Algebra',
    storyHook:
      'Show a math teacher the line `x = x + 1` and they might cross it out in red ink: *“Subtract `x` from both sides—`0 = 1` is impossible!”* Show a web checkout form `"25" + "5"` without converting text to integers and it charges a horrified shopper **`$255`** instead of `$30`!',
    contextWhyItMatters:
      'Mastering two-step assignment (`=`) versus equality (`==`) and explicit data types (`int`, `float`, `str`, `bool`) eliminates the most common beginner bugs.',
    basicsPlainLanguage:
      'In Python, single `=` means **evaluate the right-hand side completely first, then store that result under the variable name on the left**; double `==` asks a True/False equality question without changing anything. Every value also carries a strict **type**: `5 + 5` adds integers (`10`), `"5" + "5"` glues text strings (`"55"`), and Python raises a helpful `TypeError` rather than guessing if you mix `"5" + 5`.',
    foundationalPrinciples: [
      {
        title: 'Assignment Evaluates Right Side Before Updating Left',
        explanation:
          'In `x = x + 1`, Python reads the current value of `x`, computes `+ 1`, and binds `x` to the new value.',
      },
      {
        title: 'Single Equals Mutates Binding While Double Equals Queries',
        explanation:
          'Keeping `=` (command to store) distinct from `==` (boolean comparison) prevents accidental state overwrites.',
      },
      {
        title: 'Data Types Govern What Operators Mean',
        explanation:
          'Always convert raw user text explicitly via `int(...)` or `float(...)` before performing arithmetic.',
      },
    ],
    storyResolution:
      'Once you read `=` as a right-to-left arrow and treat types with care, every line of Python behaves with total predictability.',
  },

  'cs-m3-2': {
    storyTitle: 'The Bouncer Who Checks Whether Anyone Is in Line Before Asking Their Name',
    storyHook:
      'Imagine asking a theater usher: “Tell me the first person in line’s ticket number!” when the lobby is completely empty—crash! Now watch how Python’s `and` acts like a smart bouncer: in `if len(queue) > 0 and queue[0] == "VIP":`, the moment `len(queue) > 0` is `False`, Python **skips evaluating `queue[0]` altogether**!',
    contextWhyItMatters:
      'Short-circuit evaluation and early-return guard clauses prevent `IndexError` and `ZeroDivisionError` crashes across production codebases.',
    basicsPlainLanguage:
      'Python evaluates `A and B` strictly left-to-right: if `A` is already `False`, the whole `and` MUST be `False`, so Python **short-circuits** and never runs `B`! Similarly, in `A or B`, if `A` is already `True`, `B` is skipped. Putting safety checks FIRST (`len(xs) > 0 and xs[0] > 10`, or `d != 0 and n / d > 2`) shields dangerous operations cleanly.',
    foundationalPrinciples: [
      {
        title: 'Guard Clauses Must Precede Dangerous Operations',
        explanation:
          'Checking `len(items) > 0` on the left of `and` protects `items[0]` on the right from ever crashing on `[]`.',
      },
      {
        title: 'Short-Circuiting Skips Unnecessary Right-Hand Work',
        explanation:
          '`False and anything` stops immediately with `False`; `True or anything` stops immediately with `True`.',
      },
      {
        title: 'Early Returns Flatten Deeply Nested Arrow Code',
        explanation:
          'Handling invalid or empty cases right at the top of a function leaves the main logic clean and unindented.',
      },
    ],
    storyResolution:
      'Ordering guards left-to-right turns crash-prone expressions into calm, self-protecting code.',
  },

  'cs-m3-3': {
    storyTitle: 'Ten-Year-Old Gauss, 100 Slates & Python’s Lazy Billion-Number `range()`',
    storyHook:
      'When young Carl Friedrich Gauss’s teacher asked the class to add `1 + 2 + 3 + … + 100`, classmates hunched over slates adding row by row while Gauss paired `(1 + 100) × 50 = 5,050` in seconds! In Python, `for` loops automate row-by-row **accumulators** across messy real-world lists where no neat shortcut formula exists.',
    contextWhyItMatters:
      'The `for` loop + accumulator pattern (`total`, `count`, `best`) powers 80% of everyday data analysis, game scoring, and sensor filtering.',
    basicsPlainLanguage:
      'A definite `for` loop visits every item in a collection or `range(start, stop)`—where **`start` is included and `stop` is excluded** (`range(0, 5)` yields `0, 1, 2, 3, 4`, exact length `5 - 0 = 5`!). Pairing a `for` loop with an initialized accumulator (`total = 0` before the loop, `total = total + x` inside, `return total` **after** the loop finishes!) cleanly aggregates any dataset.',
    foundationalPrinciples: [
      {
        title: 'Half-Open Ranges Keep Length Math Effortless',
        explanation:
          'In `range(a, b)`, excluding `b` means `len(range(a, b)) == b - a` and `range(0, 3)` joins seamlessly with `range(3, 7)`.',
      },
      {
        title: 'Accumulators Initialize Before and Return After',
        explanation:
          'Accidentally indenting `return` inside a `for` loop exits on iteration #1 instead of inspecting the full list!',
      },
      {
        title: 'Lazy Ranges Generate Values On Demand in O(1) RAM',
        explanation:
          '`range(1_000_000_000)` stores only `(start, stop, step)` instead of allocating a billion numbers in memory.',
      },
    ],
    storyResolution:
      'Mastering half-open `range()` and three-step accumulators lets you summarize millions of observations in four clean lines.',
  },

  'cs-m3-4': {
    storyTitle: 'Folding a Newspaper to the Moon & the Unsolved `3n + 1` Mystery',
    storyHook:
      'How many times must you fold a `0.1 mm`-thick sheet of paper in half before the stack reaches the Moon (`384,400 km`)? You don’t know the fold count upfront—so you write `while thickness < moon_distance: thickness = thickness * 2` and watch it arrive in **42 folds**! Yet change the update rule slightly to Collatz’s `3n + 1`, and nobody on Earth can prove it always stops!',
    contextWhyItMatters:
      '`while` loops handle every situation—binary search, Newton’s square-root solver, network retries, and game loops—where iteration count isn’t known in advance.',
    basicsPlainLanguage:
      'Use `for` when iterating over a known sequence; use **`while condition:`** when repeating *until* a dynamic goal is reached. Repeatedly halving `n = n // 2` shrinks a billion to zero in ~30 steps (`log₂ n`), and using inequality guards like `while fuel > 0:` instead of brittle `while fuel != 0:` prevents overshooting into an infinite loop!',
    foundationalPrinciples: [
      {
        title: 'Choose While When Iteration Count Depends on Live Progress',
        explanation:
          'Convergence loops, interactive prompts, and pointer searches run until their condition turns `False`.',
      },
      {
        title: 'Repeated Halving Finishes in Logarithmic Steps',
        explanation:
          'Dividing `n // 2` on each pass reaches `0` in `⌊log₂ n⌋ + 1` iterations—turning billions into ~30 ticks.',
      },
      {
        title: 'Inequality Guards Prevent Exact-Equality Overshoot',
        explanation:
          'Subtracting `2` from odd `9` skips right past `0` to `-1`, so `while x > 0:` terminates safely where `x != 0` loops forever!',
      },
    ],
    storyResolution:
      'Guarding `while` loops with safe inequalities and shrinking variants unlocks logarithmic halving without runaway freezes.',
  },

  'cs-m3-5': {
    storyTitle: 'Shouting a Price Across the Bakery vs. Handing It to the Cash Register',
    storyHook:
      'Ask a bakery clerk the price of a croissant: if they **shout “Four dollars!” at the ceiling** (`print(4)`) and hand your cash register an empty receipt (`None`), your register crashes trying to compute `None * 3` (`TypeError`)! Confusing `print()` with `return` is the single biggest rite-of-passage bug in Python.',
    contextWhyItMatters:
      'Pure functions that accept parameters and `return` real values can be chained together, reused anywhere, and verified automatically by unit tests.',
    basicsPlainLanguage:
      '`print(x)` only displays text on a human’s screen and hands back `None` to Python; **`return x`** immediately exits the function and hands the actual value `x` back to the caller expression (so `tax(subtotal(3, 4.0))` composes just like math `f(g(x))`!). Keeping calculation functions **pure** (no `print` or global side effects inside) makes them effortless to combine and test.',
    foundationalPrinciples: [
      {
        title: 'Return Hands Values to Code While Print Talks to Humans',
        explanation:
          'A function without an explicit `return` value always evaluates to `None`, breaking any downstream calculation.',
      },
      {
        title: 'Return Exits the Function Immediately',
        explanation:
          'Any lines placed directly underneath an unconditional `return` in the same block are dead, unreachable code.',
      },
      {
        title: 'Pure Functions Compose Like Lego Bricks',
        explanation:
          'Functions whose output depends solely on their parameters can be nested, tested, and cached with zero surprises.',
      },
    ],
    storyResolution:
      'Returning real values from pure helpers turns isolated snippets into composable building blocks.',
  },

  'cs-m3-6': {
    storyTitle: 'Why Hotel Room #302 in Paris Never Opens Room #302 in Tokyo',
    storyHook:
      'Imagine if naming a loop variable `i` inside your `draw_button()` helper silently overwrote the variable `i` inside `calculate_payroll()` ten files away—software teams of more than two people would collapse into chaos by lunchtime! Call frames give every function call its own private, soundproof hotel room.',
    contextWhyItMatters:
      'Understanding local call-frame scope versus global state eliminates spooky action-at-a-distance bugs and prepares you for recursion.',
    basicsPlainLanguage:
      'Every time a function is called, Python pushes a fresh **call frame** onto the **call stack** holding that call’s parameters and local variables. A local `total` inside `helper()` lives in its own isolated box—it cannot corrupt `total` in `main()`, and the entire frame vanishes cleanly the instant `helper()` returns! Passing inputs as parameters and outputs via `return` beats mutating globals every time.',
    foundationalPrinciples: [
      {
        title: 'Each Function Call Gets Its Own Isolated Call Frame',
        explanation:
          'Local variables created inside a function exist only during that call and never collide with identically named locals elsewhere.',
      },
      {
        title: 'Frames Push on Call and Pop Cleanly on Return',
        explanation:
          'Even if a function calls another function (or itself recursively!), each active call preserves its own independent locals.',
      },
      {
        title: 'Explicit Parameters Beat Hidden Global Mutation',
        explanation:
          'Passing data openly through arguments and return values makes data flow visible right at the call site.',
      },
    ],
    storyResolution:
      'Local scope lets thousands of engineers write `x`, `i`, and `result` across millions of lines without ever stepping on one another’s toes.',
  },

  'cs-m3-7': {
    storyTitle: 'Margaret Hamilton’s Apollo Flight Tests That Saved the Moon Landing',
    storyHook:
      'Three minutes before Apollo 11 touched down on the Moon in July 1969, a radar switch flooded the tiny lunar computer with `1201 / 1202` overload alarms! Astronauts landed safely instead of aborting ONLY because software director **Margaret Hamilton** insisted on relentless automated priority & edge-case tests for “impossible” hardware switch combinations.',
    contextWhyItMatters:
      'Automated unit tests verify your helpers in milliseconds on every edit—catching regressions immediately before users ever see them.',
    basicsPlainLanguage:
      'Manual testing—typing one happy input into `print()` and eyeballing the terminal—forgets edge cases the next time you edit code. An **automated unit test** calls your pure function across a permanent checklist of `(inputs, expected_output)` pairs (normal case, empty `[]`, single item, negatives, ties) and asserts `actual == expected` in milliseconds!',
    foundationalPrinciples: [
      {
        title: 'Automated Assertions Never Get Tired or Forget',
        explanation:
          'Running a 6-case test suite after every refactor verifies in 5 ms that fixing one feature didn’t break three others.',
      },
      {
        title: 'Small Pure Helpers Make Testing Effortless',
        explanation:
          'Decomposing logic into `return`-based functions lets you test tricky math directly without clicking through UI menus.',
      },
      {
        title: 'Every Discovered Bug Becomes a Permanent Regression Test',
        explanation:
          'Turning each real-world failure into a new test case ensures the exact same bug can never sneak back in twice.',
      },
    ],
    storyResolution:
      'Like Margaret Hamilton’s Apollo team, pairing modular helpers with automated edge-case tests lets you ship software with calm confidence.',
  },

  // ===========================================================================
  // CS4: LINEAR & HASH DATA STRUCTURES (7 lessons)
  // ===========================================================================
  'cs-c-3-1': {
    storyTitle: 'Why Street Mile-Markers Start at Mile `0` — Not Mile `1`',
    storyHook:
      'Stand right at the starting line of a marathon: how many miles have you run so far? **Zero!** Computer pioneer Edsger Dijkstra pointed out that an array index isn’t an ordinal rank (“1st”), it is a **memory offset**—how many element-steps away from the starting address an item sits—making `address(i) = base + i × size` instant `O(1)` math!',
    contextWhyItMatters:
      'Contiguous arrays and Python lists underpin every collection in computing—knowing what costs `O(1)` versus `O(n)` prevents dramatic slowdowns.',
    basicsPlainLanguage:
      'A list stores elements side-by-side in contiguous memory slots numbered `0` to `n - 1` (plus convenient negative index `-1` for the last item). Jumping straight to `items[500_000]` or `.append(x)` at the back takes **`O(1)` constant time** regardless of list size—whereas inserting or popping at the front (`pop(0)`) forces all `n - 1` remaining elements to slide over in **`O(n)` time**!',
    foundationalPrinciples: [
      {
        title: 'Zero-Based Offsets Enable Instant O(1) Random Access',
        explanation:
          'Hardware computes `base_address + i * slot_bytes` in one arithmetic step without walking through `0 .. i - 1`.',
      },
      {
        title: 'Back Append Is Amortized O(1) via Geometric Doubling',
        explanation:
          'Doubling underlying array capacity when full spreads occasional resize copies to ~2 constant operations per `.append()`.',
      },
      {
        title: 'Front/Middle Insertions Cost O(n) Element Shifts',
        explanation:
          'Inserting or deleting at index `0` shifts every subsequent element by one slot, turning loops of `pop(0)` into `O(n²)`!',
      },
    ],
    storyResolution:
      'Seeing a list as numbered adjacent lockers explains instantly why `items[i]` and `.append()` fly while `pop(0)` drags.',
  },

  'cs-m4-2': {
    storyTitle: 'Pulling Out Jenga Blocks Beneath Your Own Feet: Mutating While Iterating',
    storyHook:
      'Watch a programmer loop `for x in scores: if x < 0: scores.remove(x)` on `[-5, -9, 10]`: removing `-5` at index `0` slides `-9` backward into index `0` while the loop pointer advances to index `1`—**skipping right over `-9` and leaving negative garbage behind**! Pulling blocks out of the list you are currently walking across shifts the floor underneath your feet.',
    contextWhyItMatters:
      'Building a fresh result list (`map` / `filter` pattern) avoids skipped-element bugs and preserves the caller’s original dataset intact.',
    basicsPlainLanguage:
      'Never add or remove items in-place inside a `for x in items:` loop over `items`! Instead, create a brand-new output list (`clean = []`), inspect each element cleanly, and `clean.append(...)` the transformed or surviving items. Non-destructive transformations run in clean **`O(n)`** time (whereas repeated `.remove()` inside a loop both skips neighbors AND degrades to `O(n²)`!).',
    foundationalPrinciples: [
      {
        title: 'Never Mutate a Collection’s Length While Iterating It',
        explanation:
          'Deleting at index `i` shifts index `i + 1` down into `i`, causing the advancing loop cursor to skip the next item!',
      },
      {
        title: 'Build Fresh Output Lists Non-Destructively',
        explanation:
          'Appending kept or transformed items into `out = []` runs in linear `O(n)` time and leaves input data untouched.',
      },
      {
        title: 'Slicing Creates Independent Shallow Copies',
        explanation:
          'Expressions like `items[a:b]` allocate a new list of length `b - a` safely separated from the original slice.',
      },
    ],
    storyResolution:
      'Building a fresh output list keeps your footing rock-steady, your runtime `O(n)`, and your caller’s input data safe.',
  },

  'cs-m4-3': {
    storyTitle: 'Two Keys to the Same Shared Fridge vs. Buying a Second Fridge',
    storyHook:
      'Write `team_b = team_a` in Python, append `"Zara"` to `team_b`, and print `team_a`—surprise, `"Zara"` magically appeared inside `team_a` too! Even worse, create a `3 × 3` game board with `grid = [[0] * 3] * 3`, set `grid[0][0] = 9`, and watch **all three rows** turn into `[9, 0, 0]` simultaneously!',
    contextWhyItMatters:
      'Distinguishing variable references (aliasing) from independent copies—and mutable lists/dicts from immutable ints/strings/tuples—prevents baffling state-corruption bugs.',
    basicsPlainLanguage:
      'Variables in Python are **sticky-note labels** attached to objects in memory, not physical boxes. Writing `b = a` sticks a second label onto the **exact same list object** (*aliasing*, checked with `a is b`, whereas `a == b` checks equal contents!). Mutating a **mutable** object (`list`, `dict`, `set`) via either label affects both; **immutable** values (`int`, `float`, `str`, `tuple`) cannot be altered in-place at all, making them safe dictionary keys!',
    foundationalPrinciples: [
      {
        title: 'Assignment Copies the Reference Arrow, Never the Object',
        explanation:
          '`b = a` creates two aliases pointing to one shared list; use `a[:]` or `list(a)` when you want a separate shallow copy.',
      },
      {
        title: 'In-Place Mutation Differing From Rebinding',
        explanation:
          '`b.append(4)` mutates the shared object seen by `a`, whereas `b = b + [4]` rebinds `b` to a brand-new list!',
      },
      {
        title: 'Immutability Protects Values From Silent Aliasing Bugs',
        explanation:
          'Strings, numbers, and tuples never change in-place, so sharing references to them is 100% side-effect free.',
      },
    ],
    storyResolution:
      'Drawing arrows from variable names to heap objects turns Python’s spookiest aliasing puzzles into crystal-clear diagrams.',
  },

  'cs-m4-4': {
    storyTitle: 'Spring-Loaded Cafeteria Trays & How `Ctrl+Z` Rewinds Time',
    storyHook:
      'Stack clean trays into a spring-loaded cafeteria dispenser: whichever tray went in **last** sits right on top and comes back out **first**! Type three words in a document, hit `Ctrl+Z`, and your editor pops your most recent action first—and every compiler uses that exact **Last-In, First-Out (`LIFO`)** stack to verify nested `{ [ ( ) ] }` brackets!',
    contextWhyItMatters:
      'Stacks power Undo/Redo history, browser Back navigation, expression evaluators, syntax bracket checkers, and function call stacks.',
    basicsPlainLanguage:
      'A **Stack** restricts access to **one end only**—the **top**: `push` (`stack.append(x)`) places an item on top in `O(1)`, and `pop` (`stack.pop()`) removes and returns the top item in `O(1)`. Why does that solve nested brackets `"([{}])"`? Because the *most recently opened* bracket (`{`) MUST be closed *first* (`}`)—a pure LIFO rule!',
    foundationalPrinciples: [
      {
        title: 'Last-In First-Out Reverses Nested History',
        explanation:
          'Restricting operations to `.append()` and `.pop()` at the end of a list guarantees `O(1)` push, pop, and peek.',
      },
      {
        title: 'Innermost Openers Must Match First',
        explanation:
          'Pushing opening brackets and popping on closing brackets catches both mismatched pairs `"(]"` and unclosed leftovers `"(()"`.',
      },
      {
        title: 'Restricting Operations Strengthens Guarantees',
        explanation:
          'Hiding arbitrary middle-index edits turns a general list into a disciplined, bug-resistant LIFO timeline.',
      },
    ],
    storyResolution:
      'Two `O(1)` operations—`push` and `pop`—give software time-traveling Undo buttons and rock-solid syntax parsers.',
  },

  'cs-m4-5': {
    storyTitle: 'The Bakery Ticket Line — and Why `list.pop(0)` Freezes Busy Servers',
    storyHook:
      'Imagine a coffee shop using a **stack** instead of a line: the person who walked in two seconds ago gets served immediately while the customer who arrived at 8:00 AM starves forever! Fairness demands a **First-In, First-Out (`FIFO`) Queue**—yet implementing a 100,000-item queue with `list.pop(0)` secretly forces 5 billion memory shifts!',
    contextWhyItMatters:
      'FIFO queues ensure fair request scheduling, smooth out traffic bursts between fast producers and slower workers, and drive Breadth-First Search.',
    basicsPlainLanguage:
      'A **Queue** adds newcomers at the **back** (`enqueue`) and serves from the **front** (`dequeue`), preserving arrival order (`FIFO`). On a plain array, `pop(0)` shifts every remaining element left (`O(n)` per pop → `O(n²)` total!). Real queues (`collections.deque` or circular ring buffers using `(head + 1) % cap`) move a `head` index without shifting elements, making both enqueue and dequeue **`O(1)`**!',
    foundationalPrinciples: [
      {
        title: 'First-In First-Out Guarantees Arrival Fairness',
        explanation:
          'Every enqueued task advances steadily toward the front without ever being starved by newer arrivals.',
      },
      {
        title: 'Naive Array Front-Pop Triggers O(n²) Shifting',
        explanation:
          'Calling `list.pop(0)` inside a loop slides `n - 1` elements on every dequeue; circular pointers (`deque`) run in `O(1)`.',
      },
      {
        title: 'Queues Absorb Bursty Producer–Consumer Spikes',
        explanation:
          'Buffering sudden traffic spikes in a bounded queue lets backend workers process tasks smoothly without dropping requests.',
      },
    ],
    storyResolution:
      'Advancing a `head` pointer instead of sliding the whole line turns a sluggish `O(n²)` bottleneck into instant `O(1)` fairness.',
  },

  'cs-m4-6': {
    storyTitle: 'Finding Your Coat Among 50,000 Parkas in One Step Instead of One Hour',
    storyHook:
      'After a stadium concert, imagine an attendant tossing 50,000 black coats onto one unnumbered floor pile: checking whether Ticket `#38419` is there takes scanning thousands of coats (`O(n)`). Now number 50,000 hooks and hang each coat directly at hook `hash(ticket) % 50000`—walking straight to **one exact hook** checks membership in **`O(1)` constant time**!',
    contextWhyItMatters:
      'Switching `x in seen_list` (`O(n)`) to `x in seen_set` (`O(1)`) routinely accelerates sluggish 30-second scripts by 10,000× into 3-millisecond code!',
    basicsPlainLanguage:
      'A **Set (`set`)** stores **unique** items in a **hash table**: a mathematical `hash(x)` function scrambles each item into a bucket index so `add`, `remove`, and `x in s` run in **`O(1)` expected time** regardless of whether `s` holds 10 items or 10,000,000! Duplicates are ignored automatically, and set operations (`&` intersection, `|` union, `-` difference) express multi-group logic in one readable line.',
    foundationalPrinciples: [
      {
        title: 'Hashing Turns Linear Scans Into O(1) Bucket Jumps',
        explanation:
          'Computing `hash(x) % buckets` jumps straight to one tiny slot instead of comparing against every stored item.',
      },
      {
        title: 'Looping Membership Over a List Hides an O(n²) Trap',
        explanation:
          'Checking `x in my_list` inside an `n`-step loop performs `n²` comparisons; converting to `set(my_list)` first runs in `O(n)`.',
      },
      {
        title: 'Set Elements Must Be Immutable so Hashes Never Drift',
        explanation:
          'If a stored key mutated after insertion, its `hash()` would change and strand it in the wrong bucket forever!',
      },
    ],
    storyResolution:
      'One five-letter upgrade—`set()`—is the highest-leverage performance superpower in practical programming.',
  },

  'cs-m4-7': {
    storyTitle: 'Counting a Million Election Ballots in One Pass & Defeating Two-Sum',
    storyHook:
      'Suppose you must tally 1,000,000 write-in votes OR find two prices in a 100,000-item catalog that add up to a `$50` gift card. Nested loops compare `5,000,000,000` pairs—stalling for minutes—whereas a **Dictionary (`dict`)** remembers every price seen so far (`seen[price] = idx`) and checks whether its partner `50 - price` already walked past in **one `O(1)` pass**!',
    contextWhyItMatters:
      'Dictionaries (`Hash Maps`) power JSON APIs, database caches, word-frequency counters, graph adjacency lists, and memoization.',
    basicsPlainLanguage:
      'A **Dictionary (`dict`)** upgrades a `set` by pairing each unique `key` with an associated `value` (`scores["Maya"] = 98`) in **`O(1)` average lookup, insert, and update**. What if two different keys accidentally hash to the same bucket index (*a hash collision*)? Real hash tables store short chains or probe open slots—and automatically resize when ~2/3 full so buckets stay `O(1)` short!',
    foundationalPrinciples: [
      {
        title: 'Key–Value Hashing Delivers O(1) Associative Lookup',
        explanation:
          'Mapping meaningful keys (`user_id`, `word`) directly to values eliminates brittle parallel arrays and linear searches.',
      },
      {
        title: 'Complement Lookups Collapse O(n²) Pairs Into O(n)',
        explanation:
          'Asking `if (target - x) in seen_dict:` replaces an entire inner search loop with a single constant-time hash check.',
      },
      {
        title: 'Load-Factor Resizing Tames Hash Collisions',
        explanation:
          'Because pigeons exceed pigeonholes (collisions are inevitable!), tables double bucket capacity to keep average probes `O(1)`.',
      },
    ],
    storyResolution:
      'From tallying Shakespeare’s vocabulary in one sweep to caching database queries, `dict` is the Swiss-army workhorse of software engineering.',
  },

  // ===========================================================================
  // CS5: SEARCHING, SORTING & ASYMPTOTIC COMPLEXITY (7 lessons)
  // ===========================================================================
  'cs-m5-1': {
    storyTitle: 'Why a Clever Algorithm on a Raspberry Pi Crushes Brute Force on a Supercomputer',
    storyHook:
      'Pit a $35 pocket computer running an `O(n)` single-pass algorithm against a $10-million supercomputer running `1,000×` faster clock speed on an `O(n²)` nested-loop algorithm for `n = 10,000,000` items. The pocket computer finishes in **10 milliseconds** while the supercomputer grinds for **28 hours**! Wall-clock seconds change with hardware; **growth curves (`Big-O`)** reveal destiny.',
    contextWhyItMatters:
      'Asymptotic Big-O analysis predicts before deployment whether your feature will stay instant or melt down when traffic grows 100×.',
    basicsPlainLanguage:
      'Instead of timing milliseconds on one laptop, **Big-O notation** counts how operation count scales as input size `n` grows large—dropping constant multipliers (`3n + 5 → O(n)`) and keeping only the fastest-growing dominant term (`n² + 100n → O(n²)`). Notice **Linear Search** on unsorted data: in the worst case (item at the end or absent), you MUST check all `n` items (`O(n)`).',
    foundationalPrinciples: [
      {
        title: 'Growth Rate Dominates Hardware Constant Multipliers',
        explanation:
          'When `n` multiplies by `10×`, `O(n)` work grows `10×` while `O(n²)` work explodes by **`100×`**—soon dwarfing any faster CPU.',
      },
      {
        title: 'Drop Leading Constants and Lower-Order Terms',
        explanation:
          'At `n = 1,000,000`, `0.5 n²` (`5 × 10¹¹`) completely eclipses `500 n` (`5 × 10⁸`), making `O(n²)` the true bottleneck.',
      },
      {
        title: 'Unsorted Search Cannot Beat Linear Ω(n) Worst Case',
        explanation:
          'Without structural order or a hash index, skipping even one uninspected slot risks missing the target.',
      },
    ],
    storyResolution:
      'Reading code through Big-O lenses lets you spot `O(n²)` time bombs at `n = 20` long before `n = 1,000,000` wakes you up at 3 AM.',
  },

  'cs-c-4-2': {
    storyTitle: 'Thirty-One Cosmic Cards & Five Magical Reveals',
    storyHook:
      'Lay thirty-one Big History milestone cards face-down in chronological order—from the Big Bang (`-13.8B` years) to the Internet (`1991`)—and bet a friend you can locate ANY target year on the table by flipping over **at most 5 cards**! On an unsorted table you would lose almost every round; on a sorted table you **cannot lose**!',
    contextWhyItMatters:
      'Experiencing binary halving with your own hands builds unshakeable physical intuition for logarithms (`2⁵ − 1 = 31`) before writing pointer code.',
    basicsPlainLanguage:
      'Flip the exact middle card `#15` (`0`-indexed) of `31` sorted cards: if you found it, celebrate; otherwise, sorted order guarantees your target CANNOT hide on the wrong side—eliminating `16` cards (`1` inspected + `15` ruled out!) in a single peek! What remains? Exactly `15` cards → flip middle `#7` → `7` remain → `3` → `1`! Five reveals conquer `2⁵ - 1 = 31` cards every time.',
    foundationalPrinciples: [
      {
        title: 'Middle Peeks Maximize Worst-Case Elimination',
        explanation:
          'Testing the center splits `2k + 1` sorted items into two symmetric `k`-item halves, guaranteeing half vanish either way.',
      },
      {
        title: 'Every Extra Reveal Doubles Searchable Capacity',
        explanation:
          '`k` reveals conquer `2ᵏ - 1` sorted cards: `5` reveals → `31`, `10` reveals → `1,023`, `20` reveals → `1,048,575`!',
      },
      {
        title: 'The Search Interval Carries an Unbreakable Invariant',
        explanation:
          'If the target exists anywhere in the array, it is guaranteed to sit inside the active `[lo .. hi]` window at every step.',
      },
    ],
    storyResolution:
      'Five calm flips across 31 cosmic cards reveal the mathematical magic inside `log₂ n`—now ready to scale to a billion rows.',
  },

  'cs-binary-search': {
    storyTitle: 'Finding One Name in a Billion-Row Directory & the Bug That Hid in Java for 9 Years',
    storyHook:
      'Scanning a billion sorted records one by one at a human pace takes thirty-one years; binary search nails it in **30 steps**! Yet in 2006, Joshua Bloch revealed that standard library binary search written by world-famous computer scientists contained a ticking integer-overflow bug—`(lo + hi) // 2` overflowed 32-bit integers when arrays grew past a billion items (`lo + (hi - lo) // 2` fixes it)!',
    contextWhyItMatters:
      'Exact `lo / mid / hi` boundary updates (`mid + 1` and `mid - 1`), preprocessing trade-offs, and decision-tree lower bounds sit at the core of university algorithms.',
    basicsPlainLanguage:
      'Maintain `[lo, hi]` inclusively (`lo = 0, hi = n - 1`) while `lo <= hi`: check `mid = lo + (hi - lo) // 2`. If `arr[mid] < target`, move `lo = mid + 1` (since `mid` was already checked!); if `arr[mid] > target`, move `hi = mid - 1`. Notice the engineering trade-off: sorting an unsorted array takes `O(n log n)`—wasted for **1** search (`O(n)` linear wins), yet huge profit across **thousands** of queries!',
    foundationalPrinciples: [
      {
        title: 'Exclude the Tested Midpoint to Guarantee Termination',
        explanation:
          'Updating `lo = mid + 1` and `hi = mid - 1` strictly shrinks `hi - lo` on every step so `lo <= hi` never loops forever.',
      },
      {
        title: 'Doubling a Dataset Costs Only One Extra Comparison',
        explanation:
          'Because `log₂(2n) = 1 + log₂(n)`, growing from 500 million to 1 billion sorted items adds literally `1` loop iteration.',
      },
      {
        title: 'Amortize O(n log n) Sorting Across Repeated Queries',
        explanation:
          'Sort once upfront when answering many lookups; stick with `O(n)` linear scan for a one-off search on raw unsorted data.',
      },
    ],
    storyResolution:
      'Thirty clean halvings—paired with crisp `mid ± 1` invariants—turn planet-scale sorted datasets into microsecond lookups.',
  },

  'cs-m5-4': {
    storyTitle: 'Two Mirrors Facing Each Other — and Why You Always Need a Back Wall',
    storyHook:
      'Hold a hand mirror in front of a bathroom mirror without a stopping depth and reflections tunnel into infinity! In code, a function calling *itself* without a **base case** blasts thousands of frames onto the call stack until `RecursionError: maximum recursion depth exceeded` slams the brakes—yet WITH a base case, self-similar problems melt into 4 poetic lines!',
    contextWhyItMatters:
      'Recursion unlocks Merge Sort, Quicksort, tree/DOM traversals, compilers, backtracking solvers, and fractals.',
    basicsPlainLanguage:
      'A **recursive function** solves a problem of size `n` using two mandatory parts: **(1) Base Case**—an immediate, non-recursive answer for the smallest input (`n == 0` or `len <= 1`), and **(2) Recursive Step**—calling itself on a **strictly smaller** input (`n - 1` or `n // 2`) and combining the returned result. Each active call waits patiently on its own call-stack frame (`CS3.6`) until the base case unwinds upward!',
    foundationalPrinciples: [
      {
        title: 'Every Recursive Function Requires a Non-Recursive Base Case',
        explanation:
          'Without an immediate stopping branch for `n == 0` or empty input, calls stack up until memory overflows.',
      },
      {
        title: 'Recursive Calls Must Shrink Strictly Toward the Base Case',
        explanation:
          'Passing `n - 1` or slicing `items[:mid]` guarantees reaching the base case in a finite number of frames.',
      },
      {
        title: 'Call Stack Depth Equals Space Complexity O(depth)',
        explanation:
          'Linear `n - 1` recursion holds `O(n)` frames in RAM simultaneously, while halving `n // 2` holds only `O(log n)` frames.',
      },
    ],
    storyResolution:
      'Trusting the smaller recursive call—anchored by a rock-solid base case—prepares you to split and conquer sorting next.',
  },

  'cs-m5-5': {
    storyTitle: 'How Card Players Sort a Poker Hand vs. Scanning the Whole Table Every Time',
    storyHook:
      'Deal thirteen playing cards to a friend and watch their hands: nobody scans all remaining cards 13 times (`Selection Sort`)—instead, humans pick up one new card at a time and slide it just far enough left into their already-sorted fan (`Insertion Sort`)! If the deck was *almost* sorted already, Insertion Sort finishes nearly instantly in **`O(n)`**, while Selection Sort stays **`Θ(n²)`** blind!',
    contextWhyItMatters:
      'Comparing Selection Sort and Insertion Sort builds intuition for quadratic `n(n - 1)/2` loops AND why real standard libraries still use Insertion Sort on tiny subarrays!',
    basicsPlainLanguage:
      '**Selection Sort** repeatedly scans the entire unsorted tail to find its minimum, always performing `n(n - 1) / 2 = Θ(n²)` comparisons even if the input was already sorted! **Insertion Sort** grows a sorted prefix one element at a time, stopping its inner slide the instant `arr[j] <= key`—so while reversed data still costs `O(n²)`, already-sorted or nearly-sorted streams run in **`O(n)` linear time**!',
    foundationalPrinciples: [
      {
        title: 'Triangular Nested Loops Scale Quadratically as n²/2',
        explanation:
          'Summing `(n - 1) + (n - 2) + … + 1 = n(n - 1)/2` means `10×` more items trigger **`100×`** more worst-case comparisons.',
      },
      {
        title: 'Adaptive Insertion Sort Rewards Nearly-Sorted Data',
        explanation:
          'Stopping the inner shift early when order already holds drops best-case runtime from `O(n²)` all the way to `O(n)`.',
      },
      {
        title: 'In-Place O(1) Extra Space Wins on Tiny Arrays (`n ≤ 32`)',
        explanation:
          'Python’s Timsort uses Insertion Sort inside small chunks because tiny constant overhead beats recursive splitting at small `n`.',
      },
    ],
    storyResolution:
      'Quadratic sorts shine on small or nearly-sorted hands—and hit a brick wall at `n = 100,000` that only Divide-and-Conquer can smash through.',
  },

  'cs-m5-6': {
    storyTitle: 'John von Neumann’s 1945 Breakthrough: Merging Two Sorted Stacks at a Glance',
    storyHook:
      'Place two already-alphabetized stacks of 500 exam papers side by side on a desk. To merge them into one sorted 1,000-paper stack, you NEVER scan deep inside either pile—you only compare the **two top sheets** (`O(1)`!) and move the smaller one! In 1945, **John von Neumann** combined recursive halving with that linear two-pointer merge to smash `O(n²)` down to **`O(n log n)`**!',
    contextWhyItMatters:
      '`O(n log n)` sorting (Merge Sort, Timsort, Heapsort, Quicksort) sorts a million records **50,000× faster** than `O(n²)`—and mathematically achieves the comparison-sort speed limit!',
    basicsPlainLanguage:
      '**Merge Sort** splits an array in half recursively down to size-1 lists (`log₂ n` levels deep; a 1-item list is trivially sorted!), then merges pairs of sorted halves back up using two front pointers in **`O(n)`** total work per level. Multiplying **`log₂ n` levels × `O(n)` work per level** yields **`Θ(n log n)`** guaranteed on EVERY input—sorted, random, or adversarial!',
    foundationalPrinciples: [
      {
        title: 'Two Sorted Lists Merge in Strictly Linear O(n) Time',
        explanation:
          'Comparing only the current front of Left vs. Right advances one pointer on every comparison with zero backtracking.',
      },
      {
        title: 'Logarithmic Levels Times Linear Level Work Gives O(n log n)',
        explanation:
          'At `n = 1,000,000`, `20` tree levels × `1,000,000` merges = `~2 × 10⁷` steps instead of `O(n²)`’s `5 × 10¹¹` steps!',
      },
      {
        title: 'Information Theory Proves Ω(n log n) Is Optimal',
        explanation:
          'Distinguishing all `n!` possible permutations via yes/no comparisons requires tree height `≥ log₂(n!) = Θ(n log n)`.',
      },
    ],
    storyResolution:
      'Von Neumann’s `O(n log n)` divide-and-conquer blueprint remains undefeated eighty years later inside Python’s own `sorted()`.',
  },

  'cs-m5-7': {
    storyTitle: 'Apollo 11’s 4-Kilobyte RAM Budget vs. Trading Megabytes for Speed',
    storyHook:
      'Apollo 11 flew astronauts to the Moon with just **3,840 bytes** (`~4 KB`) of erasable RAM—smaller than a single smartphone emoji icon! On tiny embedded chips, spending zero extra memory (`O(1)` space) is survival; on a cloud server with `64 GB` of RAM, spending **`O(n)` hash-set memory** routinely buys a **10,000× speedup** (`O(n²)` → `O(n)`)!',
    contextWhyItMatters:
      'Weighing Time Complexity against Auxiliary Space Complexity lets engineers consciously trade cheap RAM for speed—or conserve memory on tight hardware.',
    basicsPlainLanguage:
      '**Auxiliary Space Complexity** counts extra working memory beyond the input itself: an in-place loop counter uses `O(1)` space, recursive Merge Sort allocates `O(n)` merge buffers, and building a `seen = set()` lookup table costs `O(n)` space to slash duplicate detection from `O(n²)` time down to `O(n)` time. Neither extreme is “always better”—match the trade-off to your hardware!',
    foundationalPrinciples: [
      {
        title: 'Extra Memory Often Buys Dramatic Time Speedups',
        explanation:
          'Precomputing a hash table, lookup array, or memo cache trades `O(n)` RAM to eliminate repeated `O(n)` inner scans.',
      },
      {
        title: 'Auxiliary Space Includes Hidden Call-Stack Frames',
        explanation:
          'Even if a recursive function creates zero lists, `d` active stack frames consume `O(d)` real RAM simultaneously.',
      },
      {
        title: 'Hardware Constraints Dictate the Right Trade-Off',
        explanation:
          'Heart-pacemaker microcontrollers prize `O(1)` space predictability, while web search indexes trade gigabytes for millisecond latency.',
      },
    ],
    storyResolution:
      'Treating Time and Space as two dials on one engineering dashboard turns algorithm selection into a clear, deliberate choice.',
  },

  // ===========================================================================
  // CS6: TREES, HEAPS & GRAPH ALGORITHMS (7 lessons)
  // ===========================================================================
  'cs-m6-1': {
    storyTitle: 'Folders Inside Folders & How Compilers Know `3 + 4 * 5` Equals `23` Without Parentheses',
    storyHook:
      'Open your laptop’s file explorer: `Projects/` holds `Odyssey/`, which holds `src/` and `logs/`, which hold `.csv` files. Try storing arbitrary nesting inside a flat 1D array and it tangles immediately—yet represent it as a **Tree** (one **root** branching down to **leaves** with zero loops) and every subfolder IS a smaller tree obeying the exact same 3-line recursive rule!',
    contextWhyItMatters:
      'File systems, webpage HTML (`DOM`), JSON documents, compiler Abstract Syntax Trees (`AST`), and AI decision trees are all hierarchical trees.',
    basicsPlainLanguage:
      'A **Tree** is a connected hierarchy of `V` nodes and **`E = V - 1` edges** with one **root** at depth `0`, parent → child links, **leaves** (zero children), and **no cycles** (a unique path from root to every node). Walking a tree recursively in **post-order** computes children *before* their parent—how `du` totals folder megabytes and compilers evaluate `3 + (4 * 5)`!',
    foundationalPrinciples: [
      {
        title: 'Every Subtree Is a Smaller Tree of the Same Kind',
        explanation:
          'Structural self-similarity means one compact base-case-for-leaves + loop-over-children function handles any tree depth.',
      },
      {
        title: 'Connected Acyclic Trees Satisfy E = V − 1 Exactly',
        explanation:
          'Every node except the single root has one parent edge—adding any edge creates a cycle; cutting any edge splits the tree.',
      },
      {
        title: 'Traversal Order Controls Parent Versus Child Timing',
        explanation:
          'Pre-order visits parents first (cloning outlines); post-order finishes children first (deleting directories or summing sizes).',
      },
    ],
    storyResolution:
      'Once you see trees, nested folders, HTML tags, and mathematical expressions snap into one clean recursive picture.',
  },

  'cs-m6-2': {
    storyTitle: 'Why Feeding Sorted Numbers Into a Naive Search Tree Turns It Into a Slow Noodle',
    storyHook:
      'Sorted arrays search in `O(log n)` yet cost `O(n)` shifts whenever a new customer signs up; hash tables insert in `O(1)` yet scramble order so you cannot ask *“Find all orders between 10:00 and 10:15!”* **Binary Search Trees (`BSTs`)** promise BOTH dynamic inserts AND sorted order—until someone inserts `10, 20, 30, …, 1000` in sorted order and accidentally builds a 1,000-step right-leaning chain!',
    contextWhyItMatters:
      'Balanced search trees (`AVL`, `Red–Black`, and database `B+ Trees`) power SQL range indexes, financial order books, and OS schedulers.',
    basicsPlainLanguage:
      'In a **BST**, **every key anywhere in `node.left` is `< node.key` and every key anywhere in `node.right` is `> node.key`**. Searching or inserting walks one root-to-leaf path in **`O(height)`** time—and an **in-order walk (`Left → Node → Right`)** visits keys in strictly sorted order! Self-balancing rotations (`AVL` / `Red–Black` / `B+ Trees`) keep `height = O(log n)` even on sorted inputs.',
    foundationalPrinciples: [
      {
        title: 'The BST Ordering Invariant Applies to Entire Subtrees',
        explanation:
          'Checking only immediate children is a trap—every descendant on the left of `40` must stay strictly `< 40`.',
      },
      {
        title: 'Runtime Scales With Tree Height, Not Automatically log n',
        explanation:
          'A balanced tree has `height ≈ log₂ n`, whereas sorted insertions into an unbalanced BST degrade to `height = n - 1`.',
      },
      {
        title: 'Ordered Trees Beat Hash Tables on Range and Neighbor Queries',
        explanation:
          'Hashing destroys key order, whereas balanced BSTs and B+ trees answer `[lo, hi]` range queries in `O(log n + k)` worst-case time.',
      },
    ],
    storyResolution:
      'Keeping ordered trees balanced delivers dynamic `O(log n)` updates AND instant sorted range scans in one structure.',
  },

  'cs-m6-3': {
    storyTitle: 'Emergency-Room Triage & Packing a Tree Inside a Pointer-Free Array',
    storyHook:
      'If a hospital emergency room used a strict FIFO grocery line, a heart-attack patient arriving behind twelve sprained ankles would wait hours! Yet re-sorting 10,000 waiting tasks from scratch on every arrival wastes millions of comparisons. In 1964, J. W. J. Williams invented the **Binary Heap**: an array-packed triage tree that always knows `#1` urgency in `O(1)` and updates in `O(log n)`!',
    contextWhyItMatters:
      'Binary heaps power OS CPU schedulers, discrete-event simulators, Top-K streaming analytics, Huffman compression, and Dijkstra’s GPS router.',
    basicsPlainLanguage:
      'A **Binary Min-Heap** keeps a **complete binary tree** (levels filled left-to-right with zero gaps) obeying one sleek rule: **every parent `≤` its children** (so the global minimum ALWAYS sits at `heap[0]`!). Because there are no gaps, we throw away node pointers and store it in a **plain array** where index `i`’s children live at **`2i + 1` and `2i + 2`** and parent lives at **`(i - 1) // 2`**!',
    foundationalPrinciples: [
      {
        title: 'Partial Heap Order Beats Full Sorting When Only Min Matters',
        explanation:
          'Siblings need no left-vs-right order; maintaining only `parent ≤ child` guarantees `O(1)` min peek and `O(log n)` bubble/sift.',
      },
      {
        title: 'Complete Tree Shape Eliminates All Node Pointers',
        explanation:
          'Packing levels densely into a contiguous array turns tree navigation into cache-friendly `2i + 1` integer arithmetic.',
      },
      {
        title: 'Complete Binary Trees Can Never Skew',
        explanation:
          'Filling every level completely before starting the next guarantees exact height `⌊log₂ n⌋` on every possible insertion order.',
      },
    ],
    storyResolution:
      'By doing *just enough* ordering inside a flat array, Binary Heaps serve urgency in `O(log n)`—and unlock fast Dijkstra routing.',
  },

  'cs-m6-4': {
    storyTitle: 'Euler’s Seven Bridges of Königsberg & Why Sparse Maps Save a Terabyte of RAM',
    storyHook:
      'In 1736, citizens of Königsberg challenged Leonhard Euler to walk across all seven city river bridges **exactly once**. Euler realized street lengths and island shapes didn’t matter at all—shrinking the city into **4 dots (`vertices`) and 7 lines (`edges`)** proved no such walk existed because odd-degree islands trap walkers, founding **Graph Theory**!',
    contextWhyItMatters:
      'Road maps, airline flights, social networks, web hyperlinks, circuit boards, and course prerequisites are all graphs `G = (V, E)`.',
    basicsPlainLanguage:
      'A **Graph `G = (V, E)`** connects vertices `V` via edges `E`—directed (one-way) or undirected (two-way), weighted (travel minutes) or unweighted. How should we store 1,000,000 intersections where each corner meets ~3 roads? A `V × V` **adjacency matrix** wastes `10¹²` mostly-zero cells (`~1 TB`!), whereas an **adjacency list** (`dict` mapping each node to its real neighbor list) uses lean **`Θ(V + E)`** memory!',
    foundationalPrinciples: [
      {
        title: 'Graphs Abstract Relationships Into Vertices and Edges',
        explanation:
          'Stripping away irrelevant geometry reveals universal algorithms that solve maps, molecules, and social webs identically.',
      },
      {
        title: 'Undirected Degrees Always Sum to Twice the Edge Count',
        explanation:
          'Euler’s Handshaking Lemma (`∑ deg(v) = 2E`) proves every undirected edge contributes two adjacency-list entries.',
      },
      {
        title: 'Adjacency Lists Dominate Sparse Real-World Networks',
        explanation:
          'When `E` is proportional to `V` rather than `V²`, adjacency lists iterate neighbors in `O(deg(u))` instead of scanning `V` zeros.',
      },
    ],
    storyResolution:
      'Representing networks as `dict`-backed adjacency lists sets the stage to explore million-node worlds in milliseconds.',
  },

  'cs-m6-5': {
    storyTitle: 'Six Degrees of Separation & Pond Ripples That Never Miss a Shortcut',
    storyHook:
      'Toss a pebble into still water and circular ripples expand in lockstep: 1 meter out, then 2 meters out, then 3 meters out. **Breadth-First Search (`BFS`)** sends that exact expanding wave across a graph—discovering everyone `1` hop away, then `2` hops away, then `3` hops away—guaranteeing that the **very first wave** to touch your destination found a fewest-hop route!',
    contextWhyItMatters:
      'BFS finds shortest unweighted routes in peer-to-peer networks, social-graph degrees, chess/puzzle move solvers, and web crawlers in `O(V + E)` time.',
    basicsPlainLanguage:
      'BFS combines three familiar tools: an **adjacency list** (`CS6.4`), a **FIFO Queue** (`CS4.5`) so wave `d` finishes completely before wave `d + 1` begins, and a **`visited` Set** (`CS4.6`) marked **on enqueue** so cycles (`A ↔ B`) never trap you in an infinite loop! Recording `parent[neighbor] = current` leaves a clean breadcrumb trail to reconstruct the exact winning path.',
    foundationalPrinciples: [
      {
        title: 'FIFO Queue Order Enforces Layer-by-Layer Waves',
        explanation:
          'Serving earlier-discovered vertices first guarantees `dist = 0, 1, 2, …` monotonically, proving unweighted shortest-path optimality.',
      },
      {
        title: 'Marking Visited on Enqueue Defeats Graph Cycles',
        explanation:
          'Adding each vertex to `visited` the moment it enters the queue ensures every vertex and edge is processed at most once (`O(V + E)`).',
      },
      {
        title: 'Unweighted Hop Count Differs From Weighted Travel Time',
        explanation:
          'BFS treats every edge as cost `1`—when roads have wildly different speeds or lengths, you need Dijkstra’s algorithm (`CS6.7`)!',
      },
    ],
    storyResolution:
      'A FIFO queue plus a `visited` set turns ripple geometry into a linear-time shortest-hop navigator.',
  },

  'cs-m6-6': {
    storyTitle: 'Theseus’s Ball of Yarn in the Minotaur’s Maze & Circular Spreadsheet Traps',
    storyHook:
      'In Greek myth, Ariadne handed Theseus a ball of yarn to navigate the Labyrinth: walk boldly all the way down one passage until hitting a dead end or your own yarn trail, then rewind to the last unexplored fork! Swap BFS’s FIFO queue for a **LIFO Stack** (or recursion) and ripples transform into **Depth-First Search (`DFS`)**!',
    contextWhyItMatters:
      'DFS powers circular-dependency detection in spreadsheets/compilers, `npm`/`pip` topological build ordering, maze exploration, and network bridge analysis.',
    basicsPlainLanguage:
      'DFS plunges deep along one path before backtracking—so while its first arrival at a goal does **not** guarantee fewest hops, it shines at uncovering **graph structure** in `O(V + E)` time! Tracking 3 states (`UNVISITED`, `VISITING` currently on the active call stack, and `DONE`) spots a **directed cycle** the instant an edge points back to a `VISITING` ancestor—and reversing post-order on a cycle-free DAG produces a **Topological Sort**!',
    foundationalPrinciples: [
      {
        title: 'Swapping Queue for Stack Flips Breadth Into Depth',
        explanation:
          'LIFO order explores the newest neighbor immediately, plunging down one branch in `O(path_depth)` stack space.',
      },
      {
        title: 'Active-Stack Back-Edges Prove Directed Cycles',
        explanation:
          'Distinguishing `VISITING` (active ancestor → real cycle!) from `DONE` (shared diamond node → harmless!) prevents false alarms.',
      },
      {
        title: 'DAG Post-Order Reversal Yields Topological Order',
        explanation:
          'Finishing every dependency before recording a task guarantees valid prerequisite schedules for compilers and build systems.',
      },
    ],
    storyResolution:
      'With BFS for fewest hops and DFS for cycles and dependency order, unweighted graphs hold zero secrets—now let’s add road weights!',
  },

  'cs-m6-7': {
    storyTitle: 'Edsger Dijkstra’s Twenty-Minute Café Napkin That Guides Every GPS on Earth',
    storyHook:
      'One morning in 1956 in Amsterdam, 26-year-old programmer **Edsger Dijkstra** sat down for coffee with his fiancée—without a pencil or scrap of paper—wondering how to demonstrate the new ARMAC computer by finding the fastest rail route between Rotterdam and Groningen. In **twenty minutes in his head**, he conceived the weighted shortest-path algorithm running inside every phone and router today!',
    contextWhyItMatters:
      'Google Maps/Apple Maps navigation, internet OSPF packet routing, flight itineraries, and game-AI pathfinding (`A*`) all build directly on Dijkstra’s algorithm.',
    basicsPlainLanguage:
      'When roads carry positive travel times (`weights ≥ 0`), fewer hops can be slower (`1` 60-minute traffic jam vs. `3` 5-minute highway hops = `15` min!). **Dijkstra’s algorithm** replaces BFS’s plain FIFO queue with a **Min-Heap Priority Queue (`CS6.3`)** ordered by `dist[u]` so far: always pop the **closest unsettled node `u`** next and **relax** its outgoing edges (`if dist[u] + w < dist[v]: dist[v] = dist[u] + w`) in **`O((V + E) log V)`** time!',
    foundationalPrinciples: [
      {
        title: 'Settling Minimum Tentative Distance First Is Safe When Weights ≥ 0',
        explanation:
          'Because no future detour over non-negative roads can ever subtract time, the closest frontier node’s distance is final!',
      },
      {
        title: 'Edge Relaxation Incrementally Tightens Upper Bounds',
        explanation:
          'Testing `dist[u] + weight(u, v) < dist[v]` replaces an old route whenever going through `u` discovers a faster shortcut.',
      },
      {
        title: 'Negative Edge Weights Break Dijkstra’s Greedy Guarantee',
        explanation:
          'If edges can be negative (like energy rebates or arbitrage), an already-settled node could shrink later—requiring Bellman–Ford!',
      },
    ],
    storyResolution:
      'Twenty minutes at an Amsterdam café table fused Graphs, Sets, and Binary Heaps into the navigator guiding humanity every day.',
  },

  // ===========================================================================
  // CS7: ALGORITHM PARADIGMS & THEORY OF COMPUTATION (7 lessons)
  // ===========================================================================
  'cs-m7-1': {
    storyTitle: 'Why Cashiers Make Optimal US Change Blindfolded — Yet Fail on `1¢, 3¢, 4¢` Coins',
    storyHook:
      'Hand any cashier `30¢` in US coins (`25¢, 10¢, 5¢, 1¢`) and they grab the biggest coin that fits (`25¢`, then `5¢` = `2` coins) without thinking ahead—optimal every single time! Now visit an island minting **`1¢, 3¢, and 4¢`** coins and ask for **`6¢`**: grabbing `4¢` first traps you into `4 + 1 + 1` (**3 coins**) when `3 + 3` needed only **2 coins**!',
    contextWhyItMatters:
      'Knowing when a fast Greedy rule is mathematically guaranteed optimal—and how to spot greedy traps with counterexamples—prevents shipping subtly broken optimizers.',
    basicsPlainLanguage:
      'A **Greedy Algorithm** commits to the locally best-looking step right now and never reconsiders earlier choices. Sometimes greedy wins gloriously—like sorting meetings by **earliest finish time** to fit the maximum non-overlapping talks in one room, or David Huffman’s compression trees! Other times an early greedy grab blocks a better global combination—so always demand an **exchange proof** or test small counterexamples first.',
    foundationalPrinciples: [
      {
        title: 'Tempting Local Choices Can Block Global Optima',
        explanation:
          'Grabbing `4¢` on `[1, 3, 4]` for `6¢` proves fast greedy heuristics fail whenever choices interact non-trivially.',
      },
      {
        title: 'Exchange Arguments Prove When Greedy Succeeds',
        explanation:
          'Earliest-finish scheduling is optimal because swapping any first talk for an earlier-finishing talk never shrinks remaining room time.',
      },
      {
        title: 'Counterexample First, Dynamic Programming When Greedy Breaks',
        explanation:
          'Test candidate greedy rules against small adversarial inputs (`CS1.6`); a single failure tells you to reach for DP (`CS7.2–7.3`).',
      },
    ],
    storyResolution:
      'Spotting the `[1, 3, 4]` greedy trap sharpens your algorithmic radar—and sets up Dynamic Programming to conquer what greedy cannot.',
  },

  'cs-m7-2': {
    storyTitle: 'Why Naive `fib(50)` Takes Hours Computing `fib(2)` Billions of Times — Until Sticky Notes Arrive',
    storyHook:
      'Ask naive recursive `fib(30)` for the 30th Fibonacci number and watch it execute **2,692,537** function calls just to compute 31 numbers; ask for `fib(50)` and your laptop fans roar for minutes doing `40,730,022,147` redundant calls! Add a 3-line dictionary cache (`memo = {}`) and **`fib(50)` finishes in 0.00003 seconds**!',
    contextWhyItMatters:
      'Memoization turns unusable `O(2ⁿ)` recursive explosions into instant `O(n)` or `O(n²)` solutions across route planning, economics, compilers, and AI.',
    basicsPlainLanguage:
      'Unlike Merge Sort (`CS5.6`)—whose left and right halves never overlap—`fib(n)` asks for `fib(n - 1)` AND `fib(n - 2)`, and `fib(n - 1)` immediately asks for `fib(n - 2)` *all over again* (*overlapping subproblems*). **Top-Down Memoization** checks `if n in memo: return memo[n]` at entry and saves `memo[n] = ans` before returning—guaranteeing each unique subproblem runs **at most once**!',
    foundationalPrinciples: [
      {
        title: 'Overlapping Subproblems Cause Exponential Re-Work',
        explanation:
          'Without caching, shared subtrees duplicate across branches until `n` unique states explode into `O(φⁿ)` calls.',
      },
      {
        title: 'Memoization Bounds Runtime by Unique States Times Transition Work',
        explanation:
          'Caching inside a hash map (`CS4.7`) collapses `fib(n)` to `(n + 1)` unique states × `O(1)` addition = `Θ(n)`.',
      },
      {
        title: 'Only Pure Functions Can Be Cached Safely',
        explanation:
          'Memoization relies on identical inputs always producing identical outputs without hidden external side effects.',
      },
    ],
    storyResolution:
      'Remembering past answers in a dictionary tames exponential trees into calm polynomial time.',
  },

  'cs-m7-3': {
    storyTitle: 'Richard Bellman’s Bottom-Up Table That Defeats Every Coin System & Spellcheck Typo',
    storyHook:
      'When mathematician **Richard Bellman** developed multi-stage optimization in the 1950s, he flipped top-down recursion upside-down: instead of starting at `target = 6` and recursing downward on the call stack, why not solve `amount = 0`, then `1`, then `2`, …, up to `6` in a clean array—so every smaller subproblem answer is **already waiting in the table**?',
    contextWhyItMatters:
      'Bottom-up Dynamic Programming (`DP`) powers spellcheckers (`edit distance`), DNA genome alignment, speech/text decoders, knapsack resource allocation, and finance.',
    basicsPlainLanguage:
      '**Bottom-Up DP** fills an array (`dp[0 .. target]`) iteratively from base case `dp[0] = 0` upward using Bellman’s recurrence `dp[amt] = min(1 + dp[amt - c])` across all valid coins `c <= amt`. At `amt = 6` on `[1, 3, 4]`, DP checks *all three* last-coin options (`c = 1, 3, 4`), sees `1 + dp[3] = 2` beats `1 + dp[2] = 3`, and nails the global optimum with **zero call-stack frames**!',
    foundationalPrinciples: [
      {
        title: 'Optimal Substructure Builds Big Answers From Optimal Smaller Answers',
        explanation:
          'If `6¢` uses last coin `3¢`, the remaining `3¢` MUST itself use the optimal minimum coins `dp[3]`.',
      },
      {
        title: 'Bottom-Up Ordering Solves Dependencies Before Dependents',
        explanation:
          'Iterating `amt = 1 .. target` ensures `dp[amt - c]` is 100% finalized before `dp[amt]` ever reads it—with zero recursion risk.',
      },
      {
        title: 'Rolling Variables Shrink Space When Only Recent States Matter',
        explanation:
          'Whenever `dp[i]` reads only `dp[i - 1]` and `dp[i - 2]`, two variables achieve `O(1)` space instead of an `O(n)` table.',
      },
    ],
    storyResolution:
      'Four clean steps—State, Base Case, Transition, Order—turn once-intimidating Dynamic Programming puzzles into systematic table fills.',
  },

  'cs-m7-4': {
    storyTitle: 'Solving 8-Queens & Sudoku by Chopping Dead Limbs Off the Search Tree',
    storyHook:
      'How many ways can you place 8 chess queens on an `8 × 8` board? Over **4.4 billion**—and a `9 × 9` Sudoku grid has `6.67 × 10²¹` valid completions! Yet a 15-line Python **backtracking** solver cracks hard Sudokus in milliseconds because the instant two queens share a diagonal in Row 1, it **prunes all `262,144` doomed boards underneath** without ever generating them!',
    contextWhyItMatters:
      'Backtracking with constraint pruning powers puzzle solvers, timetabling, microchip SAT verification, and game-playing search engines.',
    basicsPlainLanguage:
      '**Backtracking** runs Depth-First Search (`CS6.6`) over a tree of partial choices using the clean **`Choose → Explore → Unchoose`** loop: place one tentative move, check constraints immediately (**pruning** and returning early if already invalid!), recurse on the next slot, and **undo** the move on return so sibling branches start fresh.',
    foundationalPrinciples: [
      {
        title: 'Early Constraint Checks Prune Exponential Subtrees at Once',
        explanation:
          'Detecting a conflict `k` levels above the leaves skips all `bᵏ` completions underneath in a single constant-time check.',
      },
      {
        title: 'Choose, Explore, and Symmetrically Unchoose Mutable State',
        explanation:
          'Undoing `path.pop()` or resetting `board[r][c] = 0` on return prevents dead-end branches from polluting sibling searches.',
      },
      {
        title: 'Most-Constrained-First Ordering Multiplies Pruning Power',
        explanation:
          'Branching on the Sudoku cell with the fewest legal digits left triggers dead ends high near the root instead of deep at the leaves.',
      },
    ],
    storyResolution:
      'Pruning dead branches high on the trunk lets clean recursive solvers tame combinatorial search spaces.',
  },

  'cs-m7-5': {
    storyTitle: 'Subway Turnstiles, Trillion-Byte Scanners & Why Regex Cannot Count Nested Brackets',
    storyHook:
      'A mechanical iron subway turnstile has zero RAM sticks and zero CPUs, yet it implements a flawless computer program with **two states** (`LOCKED` and `UNLOCKED`) reacting to `Coin` and `Push`! Now try using a pure Finite State Machine (classic regex) to validate arbitrarily nested `((((...))))` HTML or JSON—and watch the **Pigeonhole Principle** prove it mathematically impossible!',
    contextWhyItMatters:
      'Finite State Machines (`DFAs`) power network protocol engines (`TCP`), UI state machines, compiler tokenizers, and linear-time regex scanners (`RE2`) unaffected by ReDoS attacks.',
    basicsPlainLanguage:
      'A **Deterministic Finite Automaton (`DFA`)** holds a finite set of states, one start state, accepting states, and a transition table `(state, symbol) → next_state`. Processing an `n`-character stream takes **`O(n)` time and `O(1)` memory**! Why can’t a `k`-state DFA match arbitrary `(`ᵐ`)`ᵐ? Because `k + 1` opening parens must revisit some state twice, confusing two different nesting depths—requiring a **Stack** (`CS4.4`)!',
    foundationalPrinciples: [
      {
        title: 'Fixed Finite States Deliver O(n) Time in O(1) Memory',
        explanation:
          'Tracking `even` vs. `odd` parity or protocol states never allocates growing arrays even on endless gigabyte streams.',
      },
      {
        title: 'DFAs and Regular Expressions Define Identical Pattern Power',
        explanation:
          'Kleene’s Theorem connects visual state diagrams directly to regular expressions used in text search and compiler lexers.',
      },
      {
        title: 'Unbounded Recursive Nesting Exceeds Finite Memory',
        explanation:
          'By the Pigeonhole Principle, matching arbitrarily deep nested brackets requires upgrading from `O(1)` states to a stack.',
      },
    ],
    storyResolution:
      'Pairing an `O(1)`-memory DFA lexer with a stack-based tree parser explains the clean architecture inside every modern compiler.',
  },

  'cs-m7-6': {
    storyTitle: 'Why Checking a Jigsaw Puzzle Takes Seconds While Solving It Takes Hours (`P vs. NP`)',
    storyHook:
      'Hand anyone a completed `100 × 100` Sudoku grid—or two giant prime numbers claiming `p × q = N`—and a computer **verifies** the answer in a millisecond (`O(n)`). Now erase the grid (or hand over `N` alone) and ask the computer to **find** the answer from scratch: suddenly the fastest known exact methods explode exponentially! Does *easy to verify* guarantee *easy to solve*—or is discovery fundamentally harder?',
    contextWhyItMatters:
      'Recognizing `NP-Complete` problems saves engineers from months of doomed exact-algorithm quests and underpins public-key cryptography and the $1,000,000 Clay Millennium Prize.',
    basicsPlainLanguage:
      '**`P`** is the class of problems *solvable* from scratch in polynomial time (`O(nᵏ)`, like sorting or Dijkstra). **`NP`** ("Nondeterministic Polynomial"—**NOT** "Not Polynomial"!) is the class where a proposed solution certificate can be **verified** in polynomial time (`P ⊆ NP`!). **`NP-Complete`** problems (Cook–Levin 1971: `SAT`, `Traveling Salesperson`, `Graph Coloring`) are the hardest problems in `NP`: solve **any ONE** in polynomial time and **ALL** of `NP` collapses into `P`!',
    foundationalPrinciples: [
      {
        title: 'NP Means Fast to Verify, Never Not-Polynomial',
        explanation:
          'Every problem solvable in polynomial time (`P`) is trivially verifiable in polynomial time (`P ⊆ NP`).',
      },
      {
        title: 'NP-Complete Problems Share One Universal Fate via Reductions',
        explanation:
          'Thousands of routing, scheduling, packing, and logic puzzles translate into one another in polynomial time.',
      },
      {
        title: 'Switch From Exact Miracles to Approximations and Solvers',
        explanation:
          'When a task is `NP-Complete`, smart engineers deploy guaranteed approximations, heuristics, pruning, or SAT/ILP solvers.',
      },
    ],
    storyResolution:
      'Knowing the map of `P`, `NP`, and `NP-Complete` separates routine tasks from $1,000,000 frontiers—and right beyond `NP` lies one final wall.',
  },

  'cs-m7-7': {
    storyTitle: '23-Year-Old Alan Turing’s 1936 Paper That Invented Modern Computing — and Proved Its Absolute Limit',
    storyHook:
      'Nine years *before* the first general electronic computer was wired together, 23-year-old Cambridge student **Alan Turing** imagined a simple machine reading symbols off a paper tape. In a single breathtaking 1936 paper, Turing invented the **Universal Stored-Program Computer** (*code is just data!*)—and used a 6-line self-referential paradox to prove that **no program can ever decide whether every program halts**!',
    contextWhyItMatters:
      'Turing universality explains why one chip runs games, Python, and AI—while the Halting Problem explains why compilers, type checkers, and antivirus scanners must make conservative trade-offs.',
    basicsPlainLanguage:
      'Suppose someone claims to have written `halts(program, input)` returning `True` or `False` accurately for ALL programs. Write a mischievous 6-line program `paradox(p)`: if `halts(p, p)` returns `True`, loop forever; if `False`, `return "HALT"` immediately! Now run **`paradox(paradox)`**: whichever answer `halts` gives, `paradox` does the **exact opposite**—contradiction! Thus `halts` is **Undecidable** (no algorithm exists even given infinite centuries!).',
    foundationalPrinciples: [
      {
        title: 'Treating Code as Data Creates Universal Computers',
        explanation:
          'Storing instructions in memory as ordinary bits lets one Universal Machine simulate every compiler, OS, and app.',
      },
      {
        title: 'Diagonal Self-Reference Proves Universal Halting Undecidable',
        explanation:
          'Feeding a contrarian wrapper its own source text breaks every hypothetical universal termination oracle.',
      },
      {
        title: 'Static Analyzers Must Choose Soundness Trade-Offs',
        explanation:
          'By Rice’s Theorem, compilers like Rust and TypeScript stay safe by conservatively rejecting ambiguous code rather than promising impossible omniscience.',
      },
    ],
    storyResolution:
      'Turing’s twin legacy—boundless universality paired with honest mathematical humility—crowns the theoretical heart of Computer Science.',
  },

  // ===========================================================================
  // CS8: SYSTEMS, NETWORKS & FIELD STATION CAPSTONE (7 lessons)
  // ===========================================================================
  'cs-m8-1': {
    storyTitle: 'Grace Hopper’s Moth in Relay #70 & Finding 1 Bad Commit in 1,024 with 10 Checks',
    storyHook:
      'On September 9, 1947, Harvard Mark II engineers traced a faulty trigonometric run stage-by-stage down to **Panel F, Relay #70**—where they pulled out an actual moth taped into computing history’s most famous logbook! Today, when a 100,000-line codebase breaks after 1,024 commits, senior engineers never guess: they run **`git bisect`** (binary search across history) and isolate the exact guilty commit in **10 runs**!',
    contextWhyItMatters:
      'Scientific debugging—reproducing on minimal input, bisecting state to the earliest divergence, and locking fixes in with adversarial regression tests—turns stressful outages into calm 5-minute investigations.',
    basicsPlainLanguage:
      'A wrong final output (`avg = 50.0`) is merely the late *symptom* of an earlier *state divergence* (like writing `or` instead of `and` inside a filter stage). Check state halfway through your pipeline or commit history: if the midpoint state is still 100% right, the first half is innocent; if already wrong, the bug happened earlier—halving your search space on every single check!',
    foundationalPrinciples: [
      {
        title: 'Separate Late Symptoms From Earliest State Divergence',
        explanation:
          'Bugs infect program state at one specific first step `k*`; trace backward to `k*` instead of patching downstream outputs.',
      },
      {
        title: 'Minimize Failing Inputs Before Stepping Through Code',
        explanation:
          'Shrinking a 10,000-row crash down to a 2-row minimal reproducer makes the root cause jump out in seconds.',
      },
      {
        title: 'Bisect Pipelines and Commit Histories in O(log N) Checks',
        explanation:
          'Inspecting midpoint snapshots cuts 1,024 suspects down to 1 in 10 checks—binary search (`CS5.3`) applied to engineering!',
      },
    ],
    storyResolution:
      'Armed with input shrinking and state bisection, no bug in any multi-stage system can hide for more than a handful of halvings.',
  },

  'cs-m8-2': {
    storyTitle: 'How a `-999°C` Disconnected Sensor Probe Made an Oasis Look Colder Than Pluto',
    storyHook:
      'Many weather probes transmit `-999.0` whenever a cable shakes loose in high wind. One summer afternoon, an automated dashboard averaged `[24.0, 24.5, -999.0, 25.0]` blindly without validating physical bounds—triggering an emergency blizzard alert for **`-231.4°C`** in the middle of July! Untrusted external data must NEVER cross into core math uncleaned.',
    contextWhyItMatters:
      'Parsing and validating dirty text/JSON at the outer system boundary prevents corrupted analytics, `"10" < "2"` string-sort bugs, and SQL/command injection vulnerabilities.',
    basicsPlainLanguage:
      'Build a **hard outer shell around a clean typed core**: right at the system entry gate, strip whitespace, ignore blank/comment lines, convert `"12"` → `int` and `"18.5"` → `float` (so `"10"` never sorts alphabetically before `"2"`!), quarantine physically impossible `-999.0°C` glitches while preserving real `-15.0°C` winter cold, and represent missing windows explicitly as `None` (`null`) rather than `0.0°C`!',
    foundationalPrinciples: [
      {
        title: 'Parse Untrusted Text Into Validated Types at the Border',
        explanation:
          'Once boundary parsers convert messy strings into validated `[int, float]` records, downstream algorithms stay clean and fast.',
      },
      {
        title: 'Domain Validation Preserves Extremes While Quarantining Glitches',
        explanation:
          'Enforcing Earth physics (`-90°C <= temp <= 60°C`) drops `-999.0` disconnect codes without deleting real sub-zero winter data.',
      },
      {
        title: 'Never Overload Zero to Mean Missing Data',
        explanation:
          '`0.0°C` is freezing water, not an outage—use explicit `None` / `null` so absence of data is never confused with a measurement.',
      },
    ],
    storyResolution:
      'Guarding the front gate with clean parsing and physical schema checks keeps every inner calculation trustworthy.',
  },

  'cs-m8-3': {
    storyTitle: 'Why Walking to the Warehouse for Every Screw Makes One `O(n)` Loop 20× Slower Than Another',
    storyHook:
      'Imagine two carpenters each driving `1,000` screws (`Θ(n)`): Carpenter A grabs a box of **8 screws at a time** onto their workbench (`1 second` reach), while Carpenter B walks down three flights of stairs to the basement warehouse (`4 minutes`!) for **every single screw**! Modern CPUs face that exact `80×` speed gap between **L1 Cache (`~1 ns`)** and **Main RAM (`~80 ns`)**.',
    contextWhyItMatters:
      'Understanding 64-byte CPU cache lines and spatial locality explains why contiguous arrays, NumPy/PyTorch tensors, and row-major loops crush pointer-chased linked lists by 10–25×.',
    basicsPlainLanguage:
      'When your CPU reads one 8-byte float at `array[0]`, silicon hardware automatically pulls an entire **64-byte cache line (`8` adjacent floats!)** into blazing-fast L1 cache—and sequential stride triggers hardware prefetching! Scanning a contiguous array row-by-row gets ~87.5%+ L1 cache hits, whereas jumping across scattered linked-list pointers stalls ~80 ns on RAM cache misses at almost every node!',
    foundationalPrinciples: [
      {
        title: 'Memory Latency Spans Five Orders of Magnitude',
        explanation:
          'Registers (`~0.3 ns`) and L1 cache (`~1 ns`) outrun Main RAM (`~80 ns`) and SSDs (`~50,000 ns`) by massive physical factors.',
      },
      {
        title: 'Sixty-Four-Byte Cache Lines Reward Spatial Locality',
        explanation:
          'Packing elements contiguously in arrays/vectors brings 8 neighboring 64-bit values into L1 cache on a single fetch.',
      },
      {
        title: 'Big-O Picks the Growth Curve While Locality Wins Constants',
        explanation:
          'First beat `O(n²)` with `O(n log n)` or `O(n)`; then lay data out contiguously so hardware executes that `O(n)` at peak silicon speed.',
      },
    ],
    storyResolution:
      'Peeking beneath Python into 64-byte cache lines bridges software algorithms directly to real silicon performance.',
  },

  'cs-m8-4': {
    storyTitle: 'How Two ATMs Depositing `$10` Each Turned `$100` Into `$110` — Vanishing `$10` Into Thin Air',
    storyHook:
      'At `12:00:00.001`, Alice deposits `$10` at an ATM while her paycheck auto-deposits `$10` into the same `$100` account on another CPU core. Both threads read `balance = 100` before either writes back, both add `10`, and both write **`110`**—vaporizing `$10` with zero errors in the logs! Welcome to **concurrency and race conditions**.',
    contextWhyItMatters:
      'Every multi-core app, web server, database transaction, and ticket-booking engine must prevent race conditions and deadlocks.',
    basicsPlainLanguage:
      'Even a tiny line like `bal = bal + 10` compiles into three non-atomic CPU steps: **`Read` → `Modify` → `Write`**. When two concurrent threads interleave on **shared mutable state**, updates get lost unless protected by a **Mutex Lock / Atomic Transaction** (allowing only one thread into the critical section at a time) OR redesigned around **immutable message queues**. And when locking two resources (`Account #3` and `#7`), ALWAYS lock in **one global order (`#3` then `#7`)** so two threads never freeze in circular **deadlock**!',
    foundationalPrinciples: [
      {
        title: 'Read-Modify-Write Is Three Interruptible Hardware Steps',
        explanation:
          'Without atomicity or a lock, two threads can read the same stale value and overwrite each other’s updates silently.',
      },
      {
        title: 'Races Require Concurrency Plus Shared Mutable State',
        explanation:
          'Serializing access with mutex/ACID locks—or eliminating shared mutation via message passing—prevents race corruption.',
      },
      {
        title: 'Consistent Global Lock Ordering Prevents Circular Deadlock',
        explanation:
          'Acquiring multiple locks strictly from smallest ID to largest ID makes circular Thread-A-waits-for-B-waits-for-A freezes impossible.',
      },
    ],
    storyResolution:
      'Respecting atomicity, lock ordering, and Amdahl’s serial bottleneck turns multi-core processors from chaos traps into reliable engines.',
  },

  'cs-m8-5': {
    storyTitle: 'Postcards Sliced Into Numbered Envelopes Racing Under Oceans in 40 Milliseconds',
    storyHook:
      'Imagine mailing a 30-page novel to Tokyo by tearing out every page into a separate postcard: Postcard `#14` flies via Seattle, `#15` routes around a broken undersea cable via London, `#16` gets lost in a storm and is re-mailed, and Tokyo reassembles Pages `1..30` in exact order in **120 milliseconds**! That is **Vint Cerf and Bob Kahn’s TCP/IP internet** running beneath every click.',
    contextWhyItMatters:
      'Tracing how DNS, IP packets, TCP reliability, TLS encryption, HTTP status codes (`200 / 400 / 500`), and server validation cooperate demystifies full-stack engineering.',
    basicsPlainLanguage:
      'Five clean layers team up on every web request: **DNS** translates domain names to IP addresses; **IP** hops packets best-effort across router graphs (`CS6.7`); **TCP** numbers packets, acknowledges arrivals, and retransmits drops (while **UDP** skips retries for live video/gaming!); **TLS** locks the channel (`CS2.4`); and **HTTP** delivers requests to your server’s **`Request → Validate (400) → Storage → Format → 200 JSON`** pipeline!',
    foundationalPrinciples: [
      {
        title: 'Layered Protocols Isolate Physical Wires From App Logic',
        explanation:
          'Web code speaks clean HTTP/JSON while TCP/IP transparently heals packet drops and reroutes around fiber cuts underneath.',
      },
      {
        title: 'Fail Fast at Validation With Clear HTTP Status Contracts',
        explanation:
          'Rejecting malformed ranges (`start > end`) immediately with `400 Bad Request` protects databases and distinguishes client typos from `500` server bugs.',
      },
      {
        title: 'Idempotent Request Keys Make Network Retries Safe',
        explanation:
          'Attaching a unique `request_id` ensures retrying a timed-out payment returns the original receipt instead of double-charging.',
      },
    ],
    storyResolution:
      'Seeing all five network and server layers snap together connects bits, cryptography, graphs, and validation into one living internet.',
  },

  'cs-m8-6': {
    storyTitle: 'Why `"Expected Rows Minus Actual Rows"` Missed an Hour-Long Satellite Blackout',
    storyHook:
      'A weather team expected `60` once-per-minute readings between `00:00` and `00:59`. Their naive health check saw `len(rows) == 60` and reported *“100% healthy—zero missing minutes!”*—never realizing radio retries had sent `00:01`..`00:30` **twice each** while a solar storm wiped out `00:31`..`00:59` completely! Counting row length gets fooled by duplicates; indexing unique minutes in a **`set`** never blinks.',
    contextWhyItMatters:
      'Combining `O(1)` hash sets for exact gap checks with B+ tree indexes for `[start, end]` range queries is how real time-series storage engines stay both fast and exact.',
    basicsPlainLanguage:
      'To find every missing timestamp in `[start_min, end_min]` (`end_min - start_min + 1` inclusive minutes!), insert all observed minutes into `seen = set()` once (`O(R)`), then step `for m in range(start_min, end_min + 1):` checking `m not in seen` (`O(W)`). Total runtime is **`O(R + W)` linear time** (down from `O(R · W)` nested scans!), duplicates vanish harmlessly, and `missing` comes out naturally sorted!',
    foundationalPrinciples: [
      {
        title: 'Index First in O(R) to Answer W Queries in O(R + W)',
        explanation:
          'Building `seen = set()` upfront eliminates scanning all `R` rows on every minute inside the observation window.',
      },
      {
        title: 'Set Deduplication Defeats Retry Counting Illusions',
        explanation:
          'Testing membership per expected minute catches every gap even when duplicate transmissions inflate raw row counts.',
      },
      {
        title: 'Consistent Return Shapes Keep Modular Callers Crash-Free',
        explanation:
          'Returning `[0, None, None, None]` on empty windows preserves 4-tuple unpacking contracts across every caller.',
      },
    ],
    storyResolution:
      'With `O(R + W)` gap detection and clean return contracts mastered, you are ready to step into the Captain’s chair for the University Capstone.',
  },

  'cs-c-5-9': {
    storyTitle: 'Storm Over Odyssey Ridge: Building & Battle-Testing Real Telemetry Software',
    storyHook:
      'High on Odyssey Ridge, a blizzard batters an autonomous climate station: radio bursts arrive **out of order**, retry echoes **duplicate timestamps**, ice blackouts leave **missing minutes** and **empty query windows**, and night temperatures plunge **below zero** (`-18.4°C`). First you will engineer the station’s verified Python software—then you will flip into **Red-Team Adversarial Tester** to invent tiny CSVs that break four flawed implementations!',
    contextWhyItMatters:
      'The Capstone unites every pillar of Computer Science—specifications, Python guards, non-destructive lists, `O(1)` hash sets, `O(n log n)` sorting, and adversarial test suites—inside one authentic engineering studio.',
    basicsPlainLanguage:
      'Your Field Station architecture cleanly separates three verified responsibilities: **`sort_readings`** orders `[minute, temp]` logs non-destructively in `O(n log n)`; **`interval_stats`** computes inclusive `[count, min, max, avg]` in `O(n)` while returning `[0, None, None, None]` on empty windows and handling all-negative temperatures via `vals[0]`; and **`find_missing_minutes`** pinpoints outages in `O(R + W)` via `seen = set()`.',
    foundationalPrinciples: [
      {
        title: 'Match Every Function to Its Right Data Structure and Big-O',
        explanation:
          'Non-destructive `sorted()` (`O(n log n)`), single-pass guarded stats (`O(n)`), and `set`-indexed gap checks (`O(R + W)`) each earn their keep.',
      },
      {
        title: 'Defend Boundaries Against Scrambled, Empty, and Negative Data',
        explanation:
          'Inclusive `<=`, explicit `len == 0 → None` guards, and `vals[0]` min/max initialization defeat real-world field hazards.',
      },
      {
        title: 'Multi-Case Adversarial Test Suites Prove Engineering Rigor',
        explanation:
          'Because empty-window and all-negative-window cases are mutually exclusive, disciplined verification combines compact orthogonal tests.',
      },
    ],
    storyResolution:
      'From a literal Peanut-Butter Robot on Day 1 to verified algorithms, computational theory, and resilient field-station software—welcome to 1st-year university Computer Science mastery!',
  },
};
