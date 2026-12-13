import type { ScholarlyRegistry } from './types';

/**
 * Level-calibrated "Go Deeper" notes across all 58 course lessons in M1–M8
 * (exp-math-paper-fold M5.1 and math-derivative M7.3 carry their own calibrated notes):
 * - M1–M2: Accessible historical & structural depth (zero PhD abstract-algebra jargon).
 * - M3–M5: Honors high-school connections, proofs & physical intuition.
 * - M6–M8: Clear 1st-year university formalization, proofs & engineering validity regimes.
 */
export const MATH_SCHOLARLY_ENRICHMENT: ScholarlyRegistry = {
  // ===================== M1: NUMBER SENSE, FRACTIONS & RATIOS =====================
  'math-c-1-1': {
    seminarTitle: 'Why Base-2 (Binary) & Base-16 Use the Exact Same Place-Value Idea',
    formalEquation: 'Base b expansion:   N = d_k·bᵏ + … + d₂·b² + d₁·b¹ + d₀·1   (with digits 0 ≤ d_i < b)',
    seminarInsight:
      'Humans chose base-10 simply because we have ten fingers! Replace bundling-by-10 with bundling-by-2 (using only 0 and 1, with slots worth 1, 2, 4, 8, 16…) and you invent binary—the native language of every microchip on Earth, where 0 and 1 correspond to a transistor switch being OFF or ON.',
    validityNote:
      'Historical milestone: Indian mathematician Brahmagupta (628 CE) wrote the first complete arithmetic rules treating 0 as a genuine number rather than merely an empty gap.',
  },
  'math-m1-2': {
    seminarTitle: 'Euclid’s Clever Proof That Prime Numbers Never Run Out',
    formalEquation: 'Test number:   N = (p₁ · p₂ · … · p_k) + 1   leaves remainder 1 when divided by every p_i!',
    seminarInsight:
      'Around 300 BCE, Euclid asked whether there could ever be a "largest" prime number. Suppose you list any finite collection of primes p₁, p₂, …, p_k and multiply them all together plus 1: dividing N by ANY prime on your list leaves remainder 1, so N’s prime factors must be brand-new primes missing from your list!',
    validityNote:
      'Digital security: Multiplying two 300-digit primes takes a laptop less than a millisecond, whereas factoring their 600-digit product back apart takes supercomputers millennia (RSA encryption).',
  },
  'math-m1-3': {
    seminarTitle: 'Why Some Fractions Terminate as Decimals While Others Repeat Forever',
    formalEquation: 'Reduced p / q terminates in base-10   ⇔   q = 2ᵃ · 5ᵇ   (only prime factors 2 and 5)',
    seminarInsight:
      'Because 10 = 2 × 5, a reduced fraction p/q turns into a clean terminating decimal if and only if its denominator q is built purely out of 2s and 5s (like 1/8 = 0.125 or 3/20 = 0.15). Any other prime factor—like 3 in 1/3 = 0.333… or 7 in 1/7 = 0.142857…—must cycle through remainders and repeat forever!',
    validityNote:
      'Computer binary surprise: In base-2, only powers of 2 terminate—so simple decimal 0.1 = 1/10 repeats forever in binary floating-point memory, causing 0.1 + 0.2 = 0.30000000000000004!',
  },
  'math-m1-4': {
    seminarTitle: 'Clearing Complex Fractions Using Multiplicative Reciprocals',
    formalEquation: '(a / b) / (c / d)  =  [(a / b) · (d / c)] / [(c / d) · (d / c)]  =  (a · d) / (b · c)',
    seminarInsight:
      'Every nonzero number x has a unique reciprocal 1/x whose product with x equals 1. Writing fraction division (a/b) ÷ (c/d) as a stacked fraction and multiplying both top and bottom by (d/c) turns the bottom cleanly into 1, proving in a single line why dividing by a fraction multiplies by its reciprocal!',
    validityNote:
      'Why dividing by 0 is impossible: Asking for K ÷ 0 (with K ≠ 0) asks "what number multiplied by 0 gives K?"—since 0 × anything = 0, no answer can ever exist!',
  },
  'math-m1-5': {
    seminarTitle: 'Dimensional Analysis: Letting Units Guard Your Calculations',
    formalEquation: '(90 km / 1 hr) × (1,000 m / 1 km) × (1 hr / 3,600 s) = 25 m/s',
    seminarInsight:
      'Chemists, physicists, and aerospace engineers convert units by multiplying by "fancy forms of 1" like (1,000 m / 1 km), treating unit labels (km, hr, s) just like factors in a fraction that cancel diagonally. If your final units come out wrong (say s/m instead of m/s), you catch a flipped ratio BEFORE building hardware!',
    validityNote:
      'Real mission lesson: NASA’s 1999 Mars Climate Orbiter burned up in the Martian atmosphere because one software module output pound-seconds while another expected newton-seconds!',
  },
  'math-m1-6': {
    seminarTitle: 'Why "Negative × Negative = Positive" Preserves the Laws of Arithmetic',
    formalEquation: '0 = (−3) · [4 + (−4)] = (−3)(4) + (−3)(−4) = −12 + (−3)(−4)   ⇒   (−3)(−4) = +12',
    seminarInsight:
      'You never have to take "(−) × (−) = (+)" on faith! Because 4 + (−4) = 0, multiplying (−3) by 0 must equal 0. Expanding (−3)[4 + (−4)] by the distributive law gives −12 + (−3)(−4) = 0—which forces (−3)(−4) to equal +12 so arithmetic stays consistent everywhere!',
    validityNote:
      'Direction reversal intuition: Facing backward (−3 m/s) while running the movie backward in time (−4 s ago) puts you 12 meters AHEAD (+12 m) four seconds ago!',
  },
  'math-m1-7': {
    seminarTitle: 'Fermi Estimation: Back-of-the-Envelope Powers of 10',
    formalEquation: '(a × 10ᵐ) · (b × 10ⁿ) = (a·b) × 10^{m+n}     |     (a × 10ᵐ) / (b × 10ⁿ) = (a/b) × 10^{m−n}',
    seminarInsight:
      'Physicist Enrico Fermi was famous for estimating almost any real-world quantity—like the number of piano tuners in Chicago or cells in a human body (~3 × 10¹³)—within one power of 10 in sixty seconds by multiplying rough 1-digit estimates and adding their exponents of 10!',
    validityNote:
      'Exponent sanity check: Remember 10⁰ = 1 and 10⁻³ = 1/1,000 = 0.001—a negative exponent makes a positive number tiny, NEVER negative!',
  },

  // ===================== M2: ALGEBRAIC THINKING & LINEAR SYSTEMS =====================
  'math-m2-1': {
    seminarTitle: 'François Viète & How Symbolic Letters Unlocked Modern Science',
    formalEquation: 'Sum of first n odd integers:   1 + 3 + 5 + … + (2n − 1) = n²',
    seminarInsight:
      'For over 3,000 years, mathematicians wrote equations out in long prose sentences ("a thing plus five equals twelve"). When François Viète and René Descartes introduced compact letter variables in the late 1500s, patterns that once took pages of words compressed into single visual lines—igniting physics and calculus within one century!',
    validityNote:
      'Counterexample habit: Testing n = 1, 2, 3 is great for spotting an algebraic bug quickly, while proving an identity for ALL n requires general algebraic equivalence.',
  },
  'math-m2-2': {
    seminarTitle: 'Mental Math Secrets Hidden Inside the Distributive Area Model',
    formalEquation: '(a + b)(c + d) = ac + ad + bc + bd       and       (a − b)(a + b) = a² − b²',
    seminarInsight:
      'Mental math pros use the distributive property to multiply two-digit numbers effortlessly: 7 × 98 = 7(100 − 2) = 700 − 14 = 686, and 29 × 31 = (30 − 1)(30 + 1) = 30² − 1² = 899! The exact same 2 × 2 area rectangle expands binomials (x + 3)(x + 5) = x² + 8x + 15 in algebra.',
    validityNote:
      'Sign watch: When distributing a negative factor like −3(2x − 5), distribute (−3) to BOTH terms inside: (−3)(2x) + (−3)(−5) = −6x + 15!',
  },
  'math-m2-3': {
    seminarTitle: 'Al-Khwarizmi’s "al-jabr" & Reversible Inverse Operations',
    formalEquation: 'ax + b = c   ⇔   ax = c − b   ⇔   x = (c − b) / a     (for a ≠ 0)',
    seminarInsight:
      'The English word "algebra" comes directly from al-jabr ("restoration / balancing") in the title of Muhammad ibn Musa al-Khwarizmi’s 820 CE Baghdad handbook! Solving ax + b = c unwraps operations in reverse order—just like taking off your shoes before taking off your socks.',
    validityNote:
      'Built-in self-check: Algebra is the one subject where you never have to guess if your answer is right—plug your x back into the original left and right sides to verify equality!',
  },
  'math-m2-4': {
    seminarTitle: 'No Solution vs. Infinitely Many Solutions (Identities)',
    formalEquation: '0·x = k (k ≠ 0) ⇒ No Solution     |     0·x = 0 ⇒ Identity (All Real x)',
    seminarInsight:
      'When variables appear on both sides of an equation and cancel out completely, the remaining numbers tell a clear geometric story: landing on a contradiction like 4 = 9 means two parallel lines never meet (zero solutions), while landing on 5 = 5 means both sides were identical masks of the exact same line (all real x work)!',
    validityNote:
      'Literal formulas: Rearranging F = ma → a = F/m BEFORE plugging in numbers keeps physics and spreadsheet formulas reusable for every dataset.',
  },
  'math-m2-5': {
    seminarTitle: 'Compound Interval Constraints & Tolerance Engineering',
    formalEquation: '|x − x₀| ≤ ε   ⇔   −ε ≤ x − x₀ ≤ +ε   ⇔   x₀ − ε ≤ x ≤ x₀ + ε',
    seminarInsight:
      'Every machined bolt, bridge beam, and microchip voltage operates inside a two-sided inequality window called a tolerance band: writing |L − 50.0 mm| ≤ 0.02 mm packs both safety walls (49.98 mm ≤ L ≤ 50.02 mm) into one crisp absolute-value inequality!',
    validityNote:
      'Why multiplying by −1 flips "<" to ">": Reflecting the entire number line across 0 swaps left and right—since 2 < 5 lies to the left, its mirror image −2 > −5 lies to the right!',
  },
  'math-m2-6': {
    seminarTitle: 'The Clockwork Universe Breakthrough: Why Ancient Greeks Needed Descartes’ Axes',
    formalEquation: 'Slope as Physical Rate:   m = Δy / Δx   (e.g.,  v = Δd / Δt  in meters/second)',
    seminarInsight:
      'Why did ancient Greek geniuses conquer static geometry yet stumble over everyday motion? Because Euclidean ratios prohibited dividing two unlike quantities—you could divide length by length, never meters by seconds! When René Descartes published La Géométrie in 1637, plotting time along x and distance along y turned speed into geometric steepness (Δd/Δt), directly paving the road to Newton and Leibniz’s calculus.',
    validityNote:
      'Zero vs. Undefined slope: Horizontal flat ground (or standing still on d vs. t) has Δy = 0 so slope m = 0/Δx = 0; a sheer vertical cliff has Δx = 0 so m = Δy/0 is undefined!',
  },
  'math-m2-7': {
    seminarTitle: 'Point-Slope Form: The Cleanest Line Builder for Calculus',
    formalEquation: 'Point-Slope Form:   y − y₁ = m(x − x₁)   ⇒   y = y₁ + m(x − x₁)',
    seminarInsight:
      'Slope-intercept y = mx + b is great when you know x = 0, while Point-Slope form y = y₁ + m(x − x₁) lets you anchor a line at ANY known point (x₁, y₁) immediately! Notice how clear it reads: "start at height y₁ when x = x₁, then add m times your step (x − x₁)"—the exact tangent-line formula you will use in Calculus!',
    validityNote:
      'Perpendicular slopes check: Rotating a rise/run triangle (Δx, Δy) by 90° turns it into (−Δy, Δx), proving why perpendicular lines have negative-reciprocal slopes m₁ · m₂ = −1!',
  },
  'math-m2-8': {
    seminarTitle: 'Gaussian Elimination: How Computers Solve Million-Variable Systems',
    formalEquation: 'Unique Intersection (m₁ ≠ m₂)   |   Parallel (m₁ = m₂, b₁ ≠ b₂)   |   Coincident (m₁ = m₂, b₁ = b₂)',
    seminarInsight:
      'While substitution shines on tiny 2-equation puzzles, scaling and adding rows to eliminate one variable at a time—Gaussian Elimination, already taught in ancient China’s Nine Chapters (~100 BCE)!—scales cleanly to 1,000,000 simultaneous equations in weather forecasting, structural engineering, and circuit simulators.',
    validityNote:
      'Forward bridge to M8.7: In Linear Algebra, a 2 × 2 system writes compactly as A·x = b, and has a unique intersection point precisely when det(A) ≠ 0!',
  },

  // ===================== M3: GEOMETRY, SIMILARITY & SPATIAL REASONING =====================
  'math-m3-1': {
    seminarTitle: 'Euclid’s Fifth Postulate & When Triangle Angles Do NOT Sum to 180°!',
    formalEquation: 'Flat Plane: α + β + γ = 180°     |     Sphere of radius R:  α + β + γ = 180° + (Area / R²)·(180°/π)',
    seminarInsight:
      'Notice how proving α + β + γ = 180° required drawing ONE unique parallel line through the triangle’s top vertex (Euclid’s Parallel Postulate)! On a curved globe like Earth, walk from the North Pole down to the Equator, turn 90° along the Equator for a quarter-Earth, and walk straight back up to the Pole: you just traced a spherical triangle with THREE 90° corners summing to 270°!',
    validityNote:
      'Forward bridge to M3.3B: In two lessons, you will use alternate interior Z-angles across parallel sunbeams alongside Eratosthenes (~240 BCE) to measure the entire Earth!',
  },
  'math-m3-2': {
    seminarTitle: 'Shoelace Coordinate Area & Cavalieri’s Shearing Principle',
    formalEquation: 'Triangle: A = ½ b h     |     Trapezoid: A = ½(b₁ + b₂)h     |     Shear invariance: Δb = 0, Δh = 0 ⇒ ΔA = 0',
    seminarInsight:
      'Picture a neat stack of playing cards: push the stack sideways into a slanted parallelogram or wavy curve without changing the width of any card or the height of the stack, and the cross-sectional area stays 100% identical! That shearing invariance explains why A = b·h depends only on perpendicular height h, never slant length.',
    validityNote:
      'Measurement trap: Always measure height h strictly PERPENDICULAR (90°) to your chosen base b—using a slanted side overestimates true area!',
  },
  'math-m3-3': {
    seminarTitle: 'Archimedes’ 96-Sided Polygon Trap for π (3 10/71 < π < 3 1/7)',
    formalEquation: 'Circumference C = 2πr     |     Sliced Rearranged Sectors:  A = (½ C) · r = (πr) · r = πr²',
    seminarInsight:
      'How did Archimedes pin down π without decimals or trig tables? He trapped a unit circle tightly between an inscribed regular polygon inside and a circumscribed polygon outside, doubling sides from 6 → 12 → 24 → 48 → 96 until the inner and outer perimeters squeezed π between 3.1408 and 3.1429!',
    validityNote:
      'Dimensional check: Remember 2πr has degree 1 in r (length: meters), whereas πr² has degree 2 in r (area: square meters)—dimensions prevent mixing up the two formulas!',
  },
  'math-m3-3b': {
    seminarTitle: 'Egyptian Bematists, Solar Parallax (<0.003°), & Why Columbus Shrank the Globe',
    formalEquation: '5,000 stadia × (360° / 7.2°) = 250,000 stadia     |     Solar ray divergence: arctan(800 / 1.5×10⁸) ≈ 0.0003°',
    seminarInsight:
      'Why did Eratosthenes succeed around 240 BCE in Alexandria? First, the Sun sits ~150 million km away, so rays hitting Syene and Alexandria diverge by only 0.0003°—making Euclid’s parallel-transversal model extraordinarily exact! Second, Ptolemaic Egypt employed professional royal distance pacers (bematists) trained to walk the flat Nile road in uniform calibrated steps for tax surveys. Seventeen centuries later, Christopher Columbus misapplied shorter Roman miles to Arabic mile translations of Al-Farghani, underestimating Earth’s circumference by ~25% and stumbling onto the Americas while expecting Japan!',
    validityNote:
      'Rival-model falsification: With only TWO cities, a flat Earth under a tiny Sun hovering H ≈ 6,333 km overhead also gives arctan(800 / 6333) = 7.2°—adding a THIRD meridian city breaks the tie immediately because linear Δθ ∝ s beats arctan(s / H)!',
  },
  'math-m3-4': {
    seminarTitle: 'Dido’s Isoperimetric Theorem & Why Soap Bubbles Are Spherical',
    formalEquation: 'Isoperimetric Inequality:   4π A ≤ P²   (equality holds ONLY for a circle!)',
    seminarInsight:
      'Among rectangles of fixed perimeter P, algebra A(w) = (P/4)² − (w − P/4)² proves the square wins because (w − P/4)² ≥ 0. Allow curved walls too, and the circle wins among ALL closed loops (enclosing 4/π ≈ 27.3% more area than the square!)—which is why surface tension pulls raindrops and soap bubbles into spheres!',
    validityNote:
      'Preview of Calculus M7.6: Differentiating A(w) = ½Pw − w² gives A′(w) = ½P − 2w = 0 ⇒ w = P/4 in a single step!',
  },
  'math-m3-5': {
    seminarTitle: 'Archimedes’ Tombstone Discovery: Cone + Sphere = Cylinder!',
    formalEquation: 'Prism/Cylinder: V = B·h   |   Pyramid/Cone: V = ⅓ B·h   |   Sphere: V = (4/3)πr³,  SA = 4πr²',
    seminarInsight:
      'Archimedes was so proud of one 3D discovery that he asked for it to be carved onto his tombstone: place a cone, a sphere, and a cylinder of radius r and height h = 2r side by side, and their volumes stand in the exact whole-number ratio 1 : 2 : 3 [(2/3)πr³ : (4/3)πr³ : 2πr³]!',
    validityNote:
      'Cavalieri’s 3D Principle: Any two solids of equal height whose horizontal cross-sectional areas match at every level h enclose the exact same volume!',
  },
  'math-m3-6': {
    seminarTitle: 'Galileo’s Square–Cube Law: Why Ants Lift 20× Their Weight & Elephants Need Pillar Legs',
    formalEquation: 'Scale factor k:   Length′ = k·L     |     Area′ = k²·A     |     Volume/Mass′ = k³·V',
    seminarInsight:
      'Galileo pointed out in 1638 that if you scale a creature up 10× in every linear dimension without changing its proportions, its bone cross-sectional strength grows with Area (10² = 100×) while its body weight grows with Volume (10³ = 1,000×)—crushing its own legs unless bigger animals evolve disproportionately thick bones!',
    validityNote:
      'Biology & Thermal Design: Small cells and desert foxes have huge surface-area-to-volume ratios (k²/k³ = 1/k) for rapid diffusion and cooling, while polar bears minimize 1/k to retain heat!',
  },
  'math-m3-7': {
    seminarTitle: 'Extending Pythagoras to 3D Space & High-Dimensional Data',
    formalEquation: '2D: d = √(Δx² + Δy²)     |     3D Box Diagonal: d = √(Δx² + Δy² + Δz²)',
    seminarInsight:
      'Apply the Pythagorean theorem twice inside a 3D room—first across the floor diagonal √(Δx² + Δy²), then up the vertical wall Δz—and the intermediate square root squares away cleanly to give d = √(Δx² + Δy² + Δz²)! Data scientists use the exact same Euclidean distance √[∑(xᵢ − yᵢ)²] across hundreds of features.',
    validityNote:
      'Algebraic caution: √(a² + b²) NEVER simplifies to a + b (check a = 3, b = 4: √25 = 5 ≠ 7)!',
  },

  // ===================== M4: FUNCTIONS, QUADRATICS & POLYNOMIALS =====================
  'math-m4-1': {
    seminarTitle: 'One-to-One (Injective) Functions & Horizontal Line Test for Inverses',
    formalEquation: 'f⁻¹(f(x)) = x   exists as a function   ⇔   f is one-to-one [f(x₁) = f(x₂) ⇒ x₁ = x₂]',
    seminarInsight:
      'Vertical lines test whether f is a function (1 output per input); HORIZONTAL lines test whether its inverse f⁻¹ is also a function (1 input per output)! Because y = x² hits height 9 twice (at x = −3 and x = +3), we restrict its domain to x ≥ 0 so f⁻¹(x) = √x returns one unambiguous answer.',
    validityNote:
      'Composition order matters: Putting on socks then shoes f(g(x)) is NOT the same as shoes then socks g(f(x))—and undoing (f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹ reverses the order!',
  },
  'math-m4-2': {
    seminarTitle: 'Why Horizontal Shifts Inside f(x − h) Move the Opposite Way From Sign',
    formalEquation: 'y = a · f(x − h) + k     ⇒     old origin (0, 0) relocates to new anchor (h, k)',
    seminarInsight:
      'Why does y = f(x − 3) shift RIGHT to x = +3 instead of left? Because x must be 3 units LARGER to feed the exact same number into f(·): to feed 0 into (x − 3), you need x = +3! Even better, this single transformation template works identically on parabolas, absolute values, square roots, exponentials, and sine waves!',
    validityNote:
      'Parabolic reflector property: Every ray arriving parallel to a parabola’s symmetry axis bounces straight through one single focal point—powering radio telescopes, car headlights, and solar concentrators!',
  },
  'math-m4-3': {
    seminarTitle: 'Why Zero-Product Works Only for Zero—and Vieta’s Root-Coefficient Shortcut',
    formalEquation: 'x² + bx + c = (x − r₁)(x − r₂)   ⇒   r₁ + r₂ = −b   and   r₁ · r₂ = c',
    seminarInsight:
      'Notice why you MUST move everything to equal 0 before factoring: if A·B = 12, A and B could be (3, 4), (2, 6), or (24, 0.5)—infinitely many pairs! Zero is the ONLY number with the Zero-Product Property (A·B = 0 ⇒ A = 0 or B = 0). Expanding (x − r₁)(x − r₂) also gives Vieta’s instant check: roots sum to −b/a and multiply to c/a!',
    validityNote:
      'Never divide an equation by x without checking x = 0: dividing x² = 5x by x throws away the valid root x = 0—factor x(x − 5) = 0 instead!',
  },
  'math-m4-4': {
    seminarTitle: 'Al-Khwarizmi’s Geometric Square & Deriving the Quadratic Formula',
    formalEquation: 'ax² + bx + c = 0   ⇔   (x + b/(2a))² = (b² − 4ac) / (4a²)   ⇔   x = [−b ± √(b² − 4ac)] / (2a)',
    seminarInsight:
      'The Quadratic Formula is NOT a separate rule from completing the square—it IS completing the square performed once and for all with letters a, b, c! Divide ax² + bx + c = 0 by a, split the bx strip into two equal (b/2a)x wings around x², add the missing corner square (b/2a)², and take the square root!',
    validityNote:
      'Vertex shortcut hidden inside the formula: Dropping ±√Δ/(2a) leaves x_vertex = −b/(2a)—the exact midpoint halfway between the two symmetric roots!',
  },
  'math-m4-5': {
    seminarTitle: 'Completing the Square Also Reveals Circle Equations in Analytic Geometry!',
    formalEquation: 'x² − 6x + y² + 8y = 0   ⇔   (x − 3)² + (y + 4)² = 25   (circle center (3, −4), radius 5)',
    seminarInsight:
      'Completing the square reaches far beyond solving 1D quadratics: completing the square in BOTH x and y turns messy expanded equations into crisp circles, ellipses, and hyperbolas, and in university calculus it unlocks trigonometric integrals like ∫ dx / √(4x − x²)!',
    validityNote:
      'Golden Ratio φ: Solving the self-similar proportion x² − x − 1 = 0 via the quadratic formula yields φ = (1 + √5)/2 ≈ 1.61803.',
  },
  'math-m4-6': {
    seminarTitle: 'Complex Numbers as 2D Rotations & Why i² = −1 Makes Physical Sense',
    formalEquation: 'Multiplying by i rotates (a, b) ↦ (−b, a) by +90°   ⇒   two +90° turns = +180° flip = −1!',
    seminarInsight:
      'Stop thinking of i = √(−1) as "fake"! On the 2D complex plane (horizontal real axis, vertical imaginary axis), multiplying by −1 flips a vector 180°. Therefore a square root of −1 is simply a 90° counterclockwise rotation—do it twice and you flip 180° to −1! That 2D rotation geometry makes complex numbers indispensable in AC circuits and quantum physics.',
    validityNote:
      'Real-coefficient symmetry: Whenever a polynomial has purely real coefficients, any non-real roots MUST come in mirror-image conjugate pairs p + qi and p − qi!',
  },
  'math-m4-7': {
    seminarTitle: 'Gauss’s Fundamental Theorem of Algebra & Cubic Bézier Curves in Design',
    formalEquation: 'Every degree-n polynomial (n ≥ 1) factors over ℂ into exactly n linear factors: a_n ∏_{k=1}^n (x − r_k)',
    seminarInsight:
      'Carl Friedrich Gauss proved in 1799 that once you include complex numbers a + bi, you NEVER have to invent another new kind of number: every polynomial of degree n has exactly n roots in ℂ (counting multiplicity)! Meanwhile, every smooth font letter on your screen is drawn with piecewise degree-3 cubic polynomials ("Bézier curves").',
    validityNote:
      'Odd-degree guarantee: Because odd-degree polynomials go to opposite infinities (−∞ and +∞) at their two ends, every odd-degree real polynomial MUST cross the x-axis at least once!',
  },
  'math-m4-8': {
    seminarTitle: 'Removable Holes Are the Direct Algebraic Gateway to Calculus Limits',
    formalEquation: 'For x ≠ c:  [(x − c)·P₁(x)] / [(x − c)·Q₁(x)] = P₁(x) / Q₁(x)   (if Q₁(c) ≠ 0 → hole; if Q₁(c) = 0 → VA)',
    seminarInsight:
      'Mastering removable 0/0 holes vs. nonzero/0 vertical asymptotes prepares you directly for University Calculus (M7.1–M7.3): every single derivative slope lim_{h→0} [f(x+h) − f(x)]/h starts life as a rational-style 0/0 expression whose factor h cancels cleanly to reveal a finite tangent slope!',
    validityNote:
      'Horizontal asymptote myth-buster: A graph can NEVER touch a vertical asymptote (domain forbidden), whereas a graph CAN cross its horizontal asymptote at finite x—HA describes only |x| → ∞!',
  },

  // ===================== M5: EXPONENTIALS, LOGARITHMS & SEQUENCES =====================
  // (M5.1 is exp-math-paper-fold, carrying its own Gallivan Folding Theorem note)
  'math-m5-2': {
    seminarTitle: 'Why Base e ≈ 2.71828 Is the Universal Constant of Continuous Change',
    formalEquation: 'eˣ = lim_{n→∞} (1 + x/n)ⁿ = 1 + x + x²/2! + x³/3! + x⁴/4! + …',
    seminarInsight:
      'Among all exponential bases bˣ, Euler’s base e ≈ 2.7182818… is the unique curve passing through (0, 1) with tangent slope 1—making its instantaneous rate of growth equal to its exact height everywhere (d/dx eˣ = eˣ)! Expanding (1 + x/n)ⁿ via the Binomial Theorem as n → ∞ also reveals its famous factorial series.',
    validityNote:
      'Mental finance rule: The "Rule of 70" estimates doubling time at r% annual growth as ≈ 70 / r years because 100 · ln(2) ≈ 69.31!',
  },
  'math-m5-3': {
    seminarTitle: 'Memoryless First-Order Decay Across Physics, Medicine & Electronics',
    formalEquation: 'dN / dt = −k N   ⇒   N(t) = N₀ e^{−kt}   with   T_{1/2} = ln(2) / k ≈ 0.693 / k',
    seminarInsight:
      'Whenever the rate at which something leaves is directly proportional to how much is currently present—atoms tunneling out of a nucleus, heat flowing out of hot tea, charge draining through a resistor, or medicine filtered by kidneys—the exact same base-e decay curve emerges automatically!',
    validityNote:
      'Practical engineering benchmark: After 5 half-lives, (1/2)⁵ = 1/32 ≈ 3.1% remains; after 10 half-lives, (1/2)¹⁰ = 1/1,024 < 0.1% remains ("practically cleared").',
  },
  'math-m5-4': {
    seminarTitle: 'Inverse Domain-Range Swap & Logarithmic Compression of Giant Numbers',
    formalEquation: 'Domain(bˣ) = (−∞, ∞) = Range(log_b x)     |     Range(bˣ) = (0, ∞) = Domain(log_b x)',
    seminarInsight:
      'Because reflecting across y = x swaps every x and y coordinate, every fact about exponentials translates instantly into a twin fact about logarithms: horizontal asymptote y = 0 becomes vertical asymptote x = 0, y-intercept (0, 1) becomes x-intercept (1, 0), and explosive vertical growth becomes ultra-calm horizontal growth!',
    validityNote:
      'Strict positivity rule: Before solving any equation containing log_b(expr), require expr > 0—discard any candidate algebraic solution that makes an inside argument ≤ 0!',
  },
  'math-m5-5': {
    seminarTitle: 'Isomorphism Between Multiplication and Addition—From Slide Rules to AI Log-Likelihood',
    formalEquation: 'log_b : ((0, ∞), ×)  →  ((−∞, ∞), +)     maps   A × B  ↦  log_b(A) + log_b(B)',
    seminarInsight:
      'Logarithms form a structure-preserving bridge converting positive multiplication into real addition! For 350 years, engineers multiplied numbers mechanically by sliding two logarithmic rulers end-to-end (adding lengths = multiplying values); today, AI language models add log-probabilities ∑ ln P(word_i) so tiny products never underflow to 0.0!',
    validityNote:
      'Top algebra warning: log_b(A + B) has NO simplification—logs split products log(AB) and quotients log(A/B), NEVER sums!',
  },
  'math-m5-6': {
    seminarTitle: 'Straightening Exponential & Power-Law Data With Semi-Log and Log–Log Axes',
    formalEquation: 'Semi-Log (log y vs. x): straightens y = A·bˣ     |     Log–Log (log y vs. log x): straightens y = A·xᵖ',
    seminarInsight:
      'Scientists love logarithmic graph paper because it turns curved mysteries into straight lines you can fit with a ruler! On a semi-log plot (log y vs. linear t), exponential growth y = y₀·e^{kt} becomes a straight line of slope k; on a log–log plot (log y vs. log x), any power law y = C·xᵖ becomes a straight line of slope p!',
    validityNote:
      'Sign & factor check: In decibels β = 10·log₁₀(I/I₀), +3 dB doubles intensity (10^{0.3} ≈ 2.0×) while +10 dB multiplies intensity by 10×!',
  },
  'math-m5-7': {
    seminarTitle: 'Why Geometric Series Converge for |r| < 1 While the Harmonic Series Diverges!',
    formalEquation: '∑_{k=0}^∞ a·rᵏ = lim_{n→∞} a(1 − rⁿ)/(1 − r) = a / (1 − r)   iff   |r| < 1',
    seminarInsight:
      'Defining an infinite sum rigorously as the limit of finite partial sums S_n resolves 2,400-year-old paradoxes like Zeno’s Dichotomy and 0.999… = 1! Crucially, terms shrinking toward zero (a_n → 0) is necessary yet NOT sufficient on its own: 1 + 1/2 + 1/3 + 1/4 + … diverges slowly to +∞, whereas |r| < 1 shrinks exponentially fast.',
    validityNote:
      'Power series preview: Replacing constant r with variable x turns 1/(1 − x) = 1 + x + x² + x³ + … (for |x| < 1) into your very first Taylor series in Calculus II!',
  },

  // ===================== M6: TRIGONOMETRY, PERIODIC WAVES & VECTORS =====================
  'math-m6-1': {
    seminarTitle: 'Scale Invariance, Cofunction Symmetry & Surveying Unreachable Distances',
    formalEquation: 'sin(θ) = cos(90° − θ)     |     tan(θ) = sin(θ) / cos(θ) = Rise / Run = Slope m!',
    seminarInsight:
      'Notice the beautiful connection back to Linear Algebra (M2.6): if a line in the xy-plane makes inclination angle θ with the positive x-axis, its algebraic slope m = Rise / Run is literally tan(θ)! Trigonometry bridges Euclid’s angle world and Descartes’ coordinate slope world seamlessly.',
    validityNote:
      'Boundedness check: Because neither leg of a right triangle can exceed the hypotenuse, 0 ≤ sin(θ) ≤ 1 and 0 ≤ cos(θ) ≤ 1 for all acute angles, whereas tan(θ) can grow arbitrarily large as θ → 90°!',
  },
  'math-m6-2': {
    seminarTitle: 'Small-Angle Approximation sin(θ) ≈ θ (in Radians!) & Pendulum Clocks',
    formalEquation: 'For |θ| ≪ 1 rad:   sin(θ) ≈ θ − θ³/6     and     cos(θ) ≈ 1 − θ²/2',
    seminarInsight:
      'Only when θ is measured in dimensionless radians does sin(θ) ≈ θ hold for small angles (at θ = 0.1 rad ≈ 5.7°, sin(0.1) = 0.09983—accurate to 0.17%!). Physicists rely on sin(θ) ≈ θ to linearize pendulum motion d²θ/dt² = −(g/L)sin(θ) ≈ −(g/L)θ and optical diffraction equations.',
    validityNote:
      'Calculator mode check: Always verify whether an expression expects RADIANS (calculus, ωt, s = rθ) or DEGREES (compass bearings, surveying) before pressing sin/cos!',
  },
  'math-m6-3': {
    seminarTitle: 'Parametric Curves & Periodic Symmetry Relations Around the Unit Circle',
    formalEquation: 'cos(θ + π) = −cos(θ),   sin(θ + π) = −sin(θ),   cos(π/2 − θ) = sin(θ)',
    seminarInsight:
      'Writing x(t) = cos(t), y(t) = sin(t) introduces PARAMETRIC EQUATIONS—letting x and y both depend on an independent time/angle parameter t so curves can loop cleanly around circles and orbits without violating the vertical-line test y = f(x)!',
    validityNote:
      'Inverse trig principal ranges: To make arcsin(y) and arccos(x) single-valued functions, math restricts arcsin to [−π/2, π/2] and arccos to [0, π] (and uses `atan2(y, x)` in code to recover all 4 quadrants!).',
  },
  'math-m6-4': {
    seminarTitle: 'Fourier Decomposition & Constructive vs. Destructive Wave Interference',
    formalEquation: 'y(t) = A sin(ωt + φ) + D     with   ω = 2πf = 2π / T   (rad/s)',
    seminarInsight:
      'Noise-canceling headphones use pure phase-shift math in real time! Microphones sample outside cabin rumble A·sin(ωt) and play an inverted wave shifted by φ = π radians (180°): A·sin(ωt + π) = −A·sin(ωt), summing constructively/destructively to 0 pressure right at your eardrum!',
    validityNote:
      'Horizontal shift extraction: In A·sin(ωt + φ), factor out ω → A·sin[ω(t + φ/ω)] to read the true horizontal time shift t₀ = −φ / ω!',
  },
  'math-m6-5': {
    seminarTitle: 'Euler’s Complex Exponential Formula Unifies Exponentials & Trigonometry',
    formalEquation: 'e^{iθ} = cos(θ) + i·sin(θ)     ⇒     |e^{iθ}|² = cos²(θ) + sin²(θ) = 1',
    seminarInsight:
      'Leonhard Euler discovered in 1748 that raising e to an imaginary angle iθ traces the exact unit circle in the complex plane—producing the most celebrated equation in mathematics at θ = π: e^{iπ} + 1 = 0, linking the five fundamental constants 0, 1, e, i, and π in seven characters!',
    validityNote:
      'Identity vs. Equation: An identity like cos²θ + sin²θ = 1 holds for EVERY θ in the domain, whereas a conditional equation like sin(θ) = 1/2 holds only at specific angles θ = π/6 + 2πk, 5π/6 + 2πk.',
  },
  'math-m6-6': {
    seminarTitle: 'Unified Area Formula A = ½ ab sin(C) & Spherical GPS Navigation',
    formalEquation: 'Triangle Area:  A = ½ a b sin(C)     |     Extended Law of Sines:  a / sin(A) = 2R  (circumdiameter!)',
    seminarInsight:
      'Dropping altitude h = b·sin(C) inside any triangle also upgrades ½(base)(height) into the universal SAS area formula A = ½ab·sin(C) (which peaks at C = 90° where sin 90° = 1)! Moreover, the common Law-of-Sines ratio a / sin(A) = b / sin(B) = c / sin(C) equals 2R—the exact diameter of the unique circle passing through all three vertices!',
    validityNote:
      'Numerical stability tip: When solving an SSS or SAS triangle, find the LARGEST angle first via Law of Cosines (since arccos uniquely distinguishes acute < 90° from obtuse > 90° on [0, 180°]!).',
  },
  'math-m6-7': {
    seminarTitle: 'Orthogonal Vector Projection & Cauchy–Schwarz in ℝⁿ',
    formalEquation: 'proj_v(u) = [ (u · v) / (v · v) ] v       and       |u · v| ≤ ‖u‖ ‖v‖',
    seminarInsight:
      'Beyond finding angles, the dot product splits any vector u cleanly into a component PARALLEL to v [proj_v(u) = ((u·v)/‖v‖²)v] plus a component PERPENDICULAR to v [u − proj_v(u)]! That orthogonal decomposition powers physics inclined-plane forces, linear regression least-squares fitting, and Fourier series.',
    validityNote:
      'Type check: Adding two vectors u + v produces a VECTOR, whereas taking their dot product u · v produces a SCALAR number!',
  },

  // ===================== M7: CALCULUS — LIMITS, DERIVATIVES & INTEGRALS =====================
  // (M7.3 is math-derivative, carrying its own Fréchet / IEEE-754 numerical cancellation note)
  'math-m7-1': {
    seminarTitle: 'Rigorous ε–δ Limit Definition & Why Oscillating Limits Can Fail to Exist',
    formalEquation: 'lim_{x→c} f(x) = L   ⇔   ∀ ε > 0, ∃ δ > 0 :  0 < |x − c| < δ  ⇒  |f(x) − L| < ε',
    seminarInsight:
      'University analysis makes "approaching closely" airtight via the ε–δ challenge: an adversary names how tight the output window ε > 0 must be around L, and you prove a punctured input window 0 < |x − c| < δ traps every output inside it. Functions like sin(1/x) near x = 0 fail this test because they oscillate infinitely between −1 and +1 inside every tiny δ-window!',
    validityNote:
      'Limit Laws require individual limits to exist first: lim(f + g) = lim f + lim g and lim(f/g) = (lim f)/(lim g) (provided lim g ≠ 0).',
  },
  'math-m7-2': {
    seminarTitle: 'Extreme Value Theorem (EVT) & Why Closed Bounded Intervals Guarantee Maxima',
    formalEquation: 'Continuous f on closed bounded [a, b]   ⇒   f attains an absolute max M and absolute min m on [a, b]',
    seminarInsight:
      'Alongside the Intermediate Value Theorem (hitting every intermediate height), continuous functions on closed bounded intervals [a, b] obey Weierstrass’s Extreme Value Theorem: f is GUARANTEED to attain a true highest peak and lowest valley on [a, b]! Leave out an endpoint—like f(x) = 1/x on (0, 1]—and f can climb forever without ever hitting a maximum.',
    validityNote:
      'Continuity vs. Differentiability preview: Every differentiable function MUST be continuous, yet a continuous function with a sharp corner (like |x| at x = 0) is NOT differentiable at that corner!',
  },
  'math-m7-4': {
    seminarTitle: 'Tangent-Line Linearization L(x) = f(a) + f′(a)(x − a)',
    formalEquation: 'Local Linear Approximation near x = a:   f(x) ≈ f(a) + f′(a)(x − a)',
    seminarInsight:
      'Once you can compute f′(a) rapidly with differentiation rules, you get an instant engineering calculator for tough expressions! Want √102 without a calculator? Linearize f(x) = √x at nearby square a = 100 (where f(100) = 10 and f′(100) = 1/(2√100) = 0.05): √102 ≈ 10 + 0.05(2) = 10.10 (true value: 10.09950…—accurate to 0.005%!).',
    validityNote:
      'Radian requirement reminder: d/dx(sin x) = cos x holds ONLY in radians; in degrees, a conversion factor π/180 multiplies every trig derivative!',
  },
  'math-m7-5': {
    seminarTitle: 'Implicit Differentiation & Related Rates in Coupled Physical Systems',
    formalEquation: 'Circle x² + y² = r²   ⇒   d/dx:  2x + 2y · (dy/dx) = 0   ⇒   dy/dx = −x / y',
    seminarInsight:
      'Look what the Chain Rule unlocks immediately: you can find exact tangent slopes on curves like x² + y² = 25 WITHOUT solving for y = ±√(25 − x²)! Differentiate both sides with respect to x treating y = y(x) via the Chain Rule [d/dx(y²) = 2y · dy/dx], giving dy/dx = −x/y (confirming every circle tangent is perpendicular to radius slope y/x!).',
    validityNote:
      'Quotient Rule mnemonic & alternative: (f/g)′ = (f′g − fg′)/g²—or rewrite f · g⁻¹ and apply Product + Chain Rules to check signs!',
  },
  'math-m7-6': {
    seminarTitle: 'Mean Value Theorem (MVT) & Convex Optimization Guarantees',
    formalEquation: 'Mean Value Theorem:  ∃ c ∈ (a, b)  where   f′(c) = [ f(b) − f(a) ] / (b − a)',
    seminarInsight:
      'Lagrange’s Mean Value Theorem proves that if a car averages 110 km/h across a 2-hour toll road, its instantaneous speedometer MUST have hit 110 km/h at some instant c along the trip! Better yet, in university optimization and machine learning, if f″(x) > 0 EVERYWHERE ("strictly convex"), any critical point f′(c) = 0 is automatically the UNIQUE global minimum!',
    validityNote:
      'Closed-interval global optimization checklist: Always evaluate f(x) at (1) interior points where f′(x) = 0, (2) interior points where f′ is undefined, AND (3) interval endpoints x = a and x = b!',
  },
  'math-m7-7': {
    seminarTitle: 'Average Value of a Continuous Function & Integrability Conditions',
    formalEquation: 'Continuous Average Value on [a, b]:   f_avg = [ 1 / (b − a) ] ∫_a^b f(x) dx',
    seminarInsight:
      'How do you compute the average temperature across a continuous 24-hour curve with infinitely many instants? Replace the finite sum (1/n)∑ f(x_i) with (1/(b − a)) ∫_a^b f(x) dx! Geometrically, f_avg is the exact flat rectangle height over width (b − a) that encloses the same signed area as the curve f(x).',
    validityNote:
      'Orientation rule: Reversing integration bounds flips the sign of dx, so ∫_b^a f(x) dx = −∫_a^b f(x) dx!',
  },
  'math-m7-8': {
    seminarTitle: 'u-Substitution (Reverse Chain Rule) & Integration by Parts (Reverse Product Rule)',
    formalEquation: 'u-Sub:  ∫ f(g(x)) g′(x) dx = ∫ f(u) du     |     Parts:  ∫ u dv = u v − ∫ v du',
    seminarInsight:
      'Because FTC proves integration runs differentiation in reverse, EVERY derivative rule from M7.5 flips into a major Calculus II integration technique! Reversing the Chain Rule gives u-Substitution (turning ∫ 2x·cos(x²) dx into ∫ cos(u) du = sin(x²) + C), and reversing the Product Rule (uv)′ = u′v + uv′ gives Integration by Parts!',
    validityNote:
      'Indefinite vs. Definite: An indefinite integral ∫ f(x) dx = F(x) + C is a family of functions differing by +C, whereas a definite integral ∫_a^b f(x) dx = F(b) − F(a) is a single exact number!',
  },

  // ===================== M8: PROBABILITY, STATISTICS & LINEAR ALGEBRA =====================
  'math-m8-1': {
    seminarTitle: 'Quantiles, Simpson’s Paradox & Honest Visual Data Reporting',
    formalEquation: 'Minimizers:   arg min_c ∑ (x_i − c)² = Mean x̄     |     arg min_c ∑ |x_i − c| = Median',
    seminarInsight:
      'Why do statisticians examine full distributions (histograms, boxplots, quantiles p50/p90/p99) rather than a single average? Bimodal distributions (two peaks, like morning and evening rush-hour traffic) can have a mean right in the empty valley between peaks where almost zero observations actually sit!',
    validityNote:
      'Truncated y-axis check: Bar charts whose vertical axis starts at 98 instead of 0 visually exaggerate a 1% nudge into a 300% tower—always check baseline zero on bar heights!',
  },
  'math-m8-2': {
    seminarTitle: 'Chebyshev’s Universal Inequality & Experimental Randomization vs. Confounding',
    formalEquation: 'Chebyshev’s Bound (ANY distribution!):   P(|X − μ| ≥ k·σ) ≤ 1 / k²   (for all k > 1)',
    seminarInsight:
      'Even when a dataset is wildly skewed and NOT bell-shaped, Pafnuty Chebyshev proved that for ANY distribution with finite mean μ and SD σ, at least 1 − 1/k² of all data MUST lie within ±kσ of the mean (≥ 75% within ±2σ, ≥ 89% within ±3σ)! Meanwhile, to prove causation rather than mere correlation, randomized controlled trials assign treatments randomly to balance hidden confounders.',
    validityNote:
      'Correlation ≠ Causation: Ice-cream sales and drowning incidents correlate strongly across months solely because a third confounding variable—summer heat—drives both!',
  },
  'math-m8-3': {
    seminarTitle: 'The Birthday Paradox & Stirling’s Asymptotic Formula for n!',
    formalEquation: 'P(all k birthdays distinct) = (365/365)(364/365)…((366−k)/365) < 0.50  at just k = 23 people!',
    seminarInsight:
      'How many people must be in a room before there is a >50% chance two share a birthday? Not 183—just TWENTY-THREE! Why? Because C(23, 2) = (23 × 22)/2 = 253 pairs of people can match, and by the Complement Rule 1 − P(no match) crosses 50.7% at k = 23! In computer science, this exact "Birthday Bound" (~√N) governs cryptographic hash collisions.',
    validityNote:
      'Why 0! = 1: There is exactly 1 way to arrange an empty set (do nothing!), and setting 0! = 1 makes C(n, n) = n! / (n! · 0!) = 1 work cleanly!',
  },
  'math-m8-4': {
    seminarTitle: 'Law of Total Probability & Naive Bayes Classifiers in Machine Learning',
    formalEquation: 'P(B) = ∑_{i=1}^m P(B | A_i) P(A_i)     ⇒     P(A_k | B) = P(B | A_k) P(A_k) / P(B)',
    seminarInsight:
      'Bayes’ Theorem generalizes effortlessly from 2 hypotheses (Sick vs. Healthy) to m competing hypotheses A₁, …, A_m! Partition the sample space and weight each likelihood P(Evidence | A_i) by its prior P(A_i): the denominator ∑ P(E | A_i)P(A_i) normalizes all updated beliefs so the posterior probabilities sum cleanly back to 1.000.',
    validityNote:
      'Independence vs. Disjointness trap: If P(A) > 0 and P(B) > 0 are mutually exclusive (disjoint, A ∩ B = ∅), they are MAXIMALLY DEPENDENT—knowing A happened forces P(B | A) = 0 ≠ P(B)!',
  },
  'math-m8-5': {
    seminarTitle: 'Variance Addition for Independent Variables & Risk Diversification',
    formalEquation: 'Independent X, Y:   Var(X + Y) = Var(X) + Var(Y)   ⇒   SD( (X₁ + … + X_n)/n ) = σ / √n',
    seminarInsight:
      'Look how Variance explains financial diversification AND sensor averaging in one formula! If you split $100 evenly across n independent assets each with mean return μ and variance σ², your expected return stays μ while variance drops to n·(σ²/n²) = σ²/n (cutting volatility σ by √n without sacrificing expected return!).',
    validityNote:
      'Watch minus signs in variance: For independent X and Y, Var(X − Y) = Var(X) + (−1)²Var(Y) = Var(X) + Var(Y)—uncertainties ADD even when you subtract two noisy measurements!',
  },
  'math-m8-6': {
    seminarTitle: 'De Moivre–Laplace / Central Limit Theorem & Hypothesis p-Values',
    formalEquation: 'CLT:  As n → ∞,   (X̄_n − μ) / (σ / √n)  →  Standard Normal N(0, 1)',
    seminarInsight:
      'Why is the integral ∫_{−∞}^∞ e^{−z²/2} dz = √(2π)? Because squaring the 1D integral turns it into a 2D volume ∫∫ e^{−(x²+y²)/2} dx dy whose circular symmetry integrates effortlessly in polar coordinates r dr dθ! That marriage of Geometry (π), Exponentials (e), and Calculus (∫) normalizes the bell curve powering all statistical inference.',
    validityNote:
      'Statistical vs. Practical Significance: With huge n = 1,000,000, even a tiny trivial effect (say 0.05 IQ points) can cross Z > 2 ("statistically significant")—always report effect size and confidence intervals alongside p-values!',
  },
  'math-m8-7': {
    seminarTitle: 'Inverse Formula A⁻¹ via Determinant & Cramer’s Geometric Rule',
    formalEquation: 'For det(A) = ad − bc ≠ 0:     [a, b ; c, d]⁻¹  =  [ 1 / (ad − bc) ] · [d, −b ; −c, a]',
    seminarInsight:
      'Look at the 1/(ad − bc) factor sitting right in front of the 2 × 2 matrix inverse A⁻¹! Algebraically and geometrically, dividing by det(A) = 0 is impossible for the exact reason squashing 2D space onto a 1D line destroys area and loses information. Even in n × n dimensions, A is invertible if and only if det(A) ≠ 0 (columns are linearly independent)!',
    validityNote:
      'Order of matrix multiplication: To apply transformation B first and transformation A second to vector v, write A(Bv) = (AB)v—matrices read right-to-left like function composition f(g(v))!',
  },
  'math-m8-8': {
    seminarTitle: 'Separable Differential Equations & Eigenvalue Stability of Dynamical Systems',
    formalEquation: 'Separable ODE:  dy / dt = g(t) h(y)   ⇒   ∫ [1 / h(y)] dy = ∫ g(t) dt',
    seminarInsight:
      'You can already solve dy/dt = k·y from scratch using M5 + M7! Divide by y and integrate both sides: ∫ (1/y) dy = ∫ k dt ⇒ ln|y| = kt + C ⇒ y(t) = y₀·e^{kt}! In multi-variable linear systems dx/dt = Ax, stability depends on the eigenvalues λ of A: negative real parts Re(λ) < 0 decay safely to equilibrium, while Re(λ) > 0 grows exponentially unstable!',
    validityNote:
      'Model humility (George Box’s maxim): "All models are approximations, yet crystal-clear mathematical models reveal precisely where approximations hold and where new physics begins."',
  },

  // ===================== MC: THE BIRTH OF CALCULUS (ZENO TO NEWTON & LEIBNIZ) =====================
  'math-mc-1': {
    seminarTitle: 'Cauchy–Weierstrass Partial-Sum Convergence & Zeno’s Supertask Resolution',
    formalEquation: 'S_N = ∑_{k=1}^N a·r^{k−1} = a(1 − r^N)/(1 − r)   ⇒   |S_N − a/(1 − r)| = |a|·|r|^N / |1 − r| < ε',
    seminarInsight:
      'Notice how modern real analysis resolves Zeno without ever claiming an observer counts "to step infinity" one tick at a time: an infinite series ∑ t_k is DEFINED as the unique number L such that for every tolerance ε > 0, all partial sums S_N beyond cutoff N_0 sit within ε of L! Because |r| = 1/2 < 1 decays exponentially, 2 − S_N = 2^{1−N} drops below 10^{−9} seconds by step N = 31!',
    validityNote:
      'Shrinking terms t_k → 0 are NECESSARY for convergence, never SUFFICIENT on their own: contrast Zeno’s geometric halvings ∑ (1/2)^k = 1 against Oresme’s harmonic series ∑ (1/k) = +∞!',
  },
  'math-mc-2': {
    seminarTitle: 'Bishop Berkeley’s "Ghosts of Departed Quantities" & Rigorous ε–δ Limits',
    formalEquation: 'lim_{h→0} [x(t_0 + h) − x(t_0)] / h = v   ⇔   ∀ε > 0  ∃δ > 0 :  0 < |h| < δ  ⇒  |Δx/h − v| < ε',
    seminarInsight:
      'In 1734, philosopher George Berkeley mocked early calculus practitioners for dividing by Δt (treating Δt ≠ 0) and then setting Δt = 0, calling vanishing increments "the ghosts of departed quantities"! Augustin-Louis Cauchy and Karl Weierstrass answered both Zeno and Berkeley permanently with the 0 < |h| < δ inequality: strict 0 < |h| guarantees h is NEVER zero during division, while |Δx/h − v| < ε pins down the exact instantaneous speed!',
    validityNote:
      'Differentiability requires smooth local linearity: a sharp V-corner like |t − 2| has left slope −1 and right slope +1 that never agree as h → 0, even though position is continuous!',
  },
  'math-mc-3': {
    seminarTitle: 'Bertrand’s Theorem & Why Inverse-Square Gravity Uniquely Closes All Bound Orbits',
    formalEquation: 'Radial Orbit ODE (u = 1/r):   d²u / dθ² + u = GM / h²     ⇒     r(θ) = (h²/GM) / (1 + e cos θ)',
    seminarInsight:
      'Why did we see 1/r and 1/r³ orbits precess or destabilize in the Woolsthorpe Moon Lab while 1/r² traced clean closed Kepler ellipses? In 1873 Joseph Bertrand proved a stunning theorem of mechanics: among ALL central power-law forces F(r) ∝ −r^n, ONLY two laws in the entire universe make every bound non-circular orbit close seamlessly onto itself—Hooke’s spring law (F ∝ −r) and Newton’s inverse-square gravity (F ∝ −1/r²)!',
    validityNote:
      'Tiny relativistic twist: Mercury’s perihelion actually precesses by an extra 43 arcseconds per century beyond Newtonian planet tugs—explained in 1915 by Einstein’s General Relativity!',
  },
  'math-mc-4': {
    seminarTitle: 'Differential 1-Forms, Chain-Rule Jacobians & Reverse-Mode Autodiff',
    formalEquation: 'Exterior Differential:   df = (∂f/∂x) dx + (∂f/∂y) dy     |     Jacobian Chain:   D(g ∘ f)(x) = Dg(f(x)) · Df(x)',
    seminarInsight:
      'In multivariable calculus and modern machine learning, Leibniz’s Chain Rule dy/dx = (dy/du)(du/dx) blossoms into matrix multiplication of Jacobian derivatives! When a deep neural network chains 100 layers x → u₁ → u₂ → … → L, backpropagation evaluates Leibniz’s product from output L backward to weights x—training billion-parameter language and vision models via 1676 Paris notation!',
    validityNote:
      'Partial derivative warning: Unlike single-variable (dy/du)(du/dx) = dy/dx, partial derivatives obey the cyclic triple product (∂x/∂y)_z (∂y/∂z)_x (∂z/∂x)_y = −1 (with a minus sign!), so never cancel ∂ symbols blindly!',
  },
  'math-mc-5': {
    seminarTitle: 'Mean Value Theorem Proof of FTC & Stokes’ Grand Higher-Dimensional Unification',
    formalEquation: 'Generalized Stokes’ Theorem:     ∫_Ω dω  =  ∫_{∂Ω} ω     (1D Special Case:  ∫_a^b F′(x) dx = F(b) − F(a))',
    seminarInsight:
      'Look at ∫_a^b F′(x) dx = F(b) − F(a) from 30,000 feet: integrating an interior derivative F′ across the whole interval [a, b] depends ONLY on F at the two boundary endpoints {a, b}! In university vector calculus, Green’s Theorem, Gauss’s Divergence Theorem, and Stokes’ Theorem all generalize this exact miracle to 2D surfaces, 3D volumes, and curved spacetime manifolds: ∫_Ω dω = ∫_{∂Ω} ω!',
    validityNote:
      'Continuity requirement for FTC: F(b) − F(a) holds across [a, b] only when f is continuous (or properly Riemann-integrable without singular blow-ups like 1/x² crossing x = 0 inside [−1, 1])!',
  },
};

