import type { Lesson } from '../../types/curriculum';
import { buildMathCourseLesson } from './lessonFactory';

export const M3_GEOMETRY_SPATIAL_LESSONS: Lesson[] = [
  // M3.1
  buildMathCourseLesson({
    id: 'math-m3-1',
    courseCode: 'M3.1',
    unitId: 'math-m3',
    title: 'Angles, Parallel Transversals & Why Triangle Angles Sum to 180°',
    centralQuestion:
      'Why must the three interior angles of EVERY flat triangle—skinny, wide, or right-angled—always add up to 180°?',
    observableOutcome:
      'Use vertical, supplementary, and alternate-interior angle relationships across parallel lines to prove the 180° triangle sum and polygon angle formulas.',
    interactionSummary:
      'Rotate intersecting rays and parallel transversals in the Geometry Angle Lab to watch vertical and supplementary pairs stay locked.',
    prerequisiteIds: ['math-m2-8'],
    prerequisites: ['Linear equations'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Parallel Lines, Transversals & Triangle Angle Sum',
    buildDiscover: {
      title: 'Sweep Intersecting Rays to Test Angle Invariants',
      prompt:
        'Drag the ray angle in the Geometry Lab below. Notice two rock-solid invariants: adjacent angles along a straight line always sum to **`180°`** (supplementary), and opposite **vertical angles** across an X-intersection are always equal!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'angles',
        initialAngle: 62,
        promptHint: 'Watch θ and 180° − θ trade degrees smoothly while opposite vertical angles match identically.',
      },
    },
    whyItWorks: {
      title: 'A Parallel Line at the Top Vertex Proves A + B + C = 180°',
      prompt:
        'Measuring paper triangles with a protractor only shows `A + B + C ≈ 180°`; geometry **proves** why it *must* be exact! Draw a line through a triangle’s top vertex parallel to its base. A transversal crossing parallel lines forms equal **alternate interior angles** (Z-angles). That copies base angle `A` to the left of top angle `C` and base angle `B` to the right of `C`—assembling `A + C + B` side by side into one flat straight line (`180°`)! Splitting any `n`-sided polygon from one corner into `(n − 2)` triangles immediately gives `(n − 2) × 180°`.',
      formulaReveal: {
        equation: 'Triangle: A + B + C = 180°     |     n-gon Interior Sum = (n − 2) × 180°',
        caption: 'Parallel-line alternate interior angles pack any flat triangle’s three corners onto one straight 180° line.',
      },
      workedExample: {
        title: 'Exterior Angle Shortcut & Polygon Angles',
        problem: '(a) In ΔABC, ∠A = 48° and ∠B = 67°. Find the exterior angle adjacent to ∠C. (b) Find one interior angle of a regular hexagon (n = 6).',
        steps: [
          {
            expression: '(a)  ∠C = 180° − (48° + 67°) = 65°   ⇒   Exterior = 180° − 65° = 115° (= 48° + 67°!)',
            explanation: 'Because both ∠C + Exterior = 180° and ∠C + (A + B) = 180°, any exterior angle equals the sum of the two remote interior angles!',
          },
          {
            expression: '(b)  Sum = (6 − 2) × 180° = 720°   ⇒   Each angle = 720° ÷ 6 = 120°',
            explanation: 'A hexagon splits into 4 triangles (720° total), shared equally across 6 congruent corners.',
          },
        ],
        takeaway: 'Walking all the way around ANY convex polygon turns 360° total—so each exterior turn of a regular n-gon is simply 360°/n (for n = 6: 60° exterior → 120° interior!).',
      },
      goDeeper: {
        title: 'Curved Surfaces Break the Parallel Postulate!',
        formula: 'On a sphere of radius R:   A + B + C = 180° + (Area / R²) · (180°/π) > 180°',
        body: 'Our proof used ONE crucial assumption: Euclid’s Parallel Postulate (a unique parallel line through the top vertex). On curved Earth, start at the North Pole, walk south to the Equator, turn 90° east for a quarter of the globe, and walk north back to the Pole—you just traced a spherical triangle with THREE 90° corners (sum = 270°)!',
        dimensionalOrEngineeringNote:
          'Surveying & GPS: Small backyard triangles look flat (180°), while continental geodetic surveys measure this "spherical excess" directly.',
      },
    },
    yourTurn: {
      title: 'Solve for an Unknown Angle Algebraically',
      prompt:
        'A roof truss forms a triangle whose three interior angles measure `2x°`, `(x + 15)°`, and `75°`. Find the value of `x`.',
      mathInput: {
        prompt: 'Solve 2x + (x + 15) + 75 = 180 for x:',
        placeholder: 'e.g. 30',
        acceptedAnswers: ['30'],
        misconceptions: [
          {
            match: '60',
            feedback: '60° is the measure of angle 2x°, whereas the prompt asks for x itself (3x = 90 → x = 30)!',
          },
          {
            match: '90',
            feedback: '90 is 3x (since 180 − 90 = 90). Divide by 3 to isolate x!',
          },
        ],
        hint: 'Combine terms: 3x + 90 = 180.',
        fallbackFeedback: 'Sum all three angles to 180: 3x + 90 = 180, then solve for x.',
        successFeedback: 'Exact! x = 30 gives angles 60°, 45°, and 75°, which sum to 180°.',
      },
    },
    applyIt: {
      title: 'Why Regular Hexagons Tile a Flat Floor Without Gaps',
      prompt:
        'Beeswax honeycombs and bathroom floors tile flat space using regular polygons meeting corner-to-corner around a `360°` point.',
      quiz: {
        prompt: 'Why can regular hexagons (120° corners) tile a flat plane edge-to-edge while regular pentagons (108° corners) cannot?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Three 120° corners sum to exactly 360°, whereas 3 × 108° = 324° (leaves a gap) and 4 × 108° = 432° (buckles).',
            isCorrect: true,
            feedback: 'Brilliant geometric reasoning! Only equilateral triangles (6×60°), squares (4×90°), and regular hexagons (3×120°) divide 360° evenly.',
          },
          {
            id: 'b',
            label: 'Polygons with an odd number of sides can never tile a flat surface.',
            isCorrect: false,
            feedback: 'Equilateral triangles have 3 sides (odd!), yet 6 × 60° = 360° tiles flat space cleanly.',
          },
          {
            id: 'c',
            label: 'A regular pentagon’s interior angles sum to 720°, exceeding 360°.',
            isCorrect: false,
            feedback: 'A pentagon’s sum is (5 − 2)×180° = 540° (108° each), and tiling depends on whether ONE corner divides 360°.',
          },
          {
            id: 'd',
            label: 'Regular octagons (135°) also tile flat space seamlessly on their own.',
            isCorrect: false,
            feedback: '2 × 135° = 270° leaves a 90° square gap—which is why octagon floor tiles always require small square inserts!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Graphene & Ice Crystal Lattices',
        bridgeTitle: '120° Bond Angles Build Hexagonal Crystals',
        explanation: 'Carbon sp² orbitals sit 120° apart, tiling graphene sheets into the exact 3×120° = 360° hexagonal honeycomb you just proved.',
        targetLessonId: 'exp-chem-ice-floats',
      },
    ],
  }),

  // M3.2
  buildMathCourseLesson({
    id: 'math-m3-2',
    courseCode: 'M3.2',
    unitId: 'math-m3',
    title: 'Area by Dissection & Fixed-Perimeter Optimization',
    centralQuestion:
      'How does every polygon area formula come from slicing and rearranging rectangles—and why can two shapes share the same perimeter yet enclose wildly different areas?',
    observableOutcome:
      'Derive parallelogram, triangle, and trapezoid area formulas by geometric dissection and maximize area for a fixed perimeter.',
    interactionSummary:
      'Reshape a fixed-perimeter loop in the Geometry Lab to watch enclosed area peak sharply when width equals height.',
    prerequisiteIds: ['math-m3-1'],
    prerequisites: ['Rectangle area & perpendicular height'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Dissection Proofs & Perimeter vs. Area',
    buildDiscover: {
      title: 'Reshape 24 Meters of Fence to Maximize Enclosed Area',
      prompt:
        'Adjust the rectangle width below while total perimeter stays locked at `P = 24 m` (`w + h = 12 m`). Watch how skinny rectangles starve enclosed {{term:area|area}} while symmetry maximizes it!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'fixed-perimeter',
        perimeter: 24,
        initialWidth: 2,
        promptHint: 'Compare w = 2 (2 × 10 = 20 m²) against w = 6 (6 × 6 = 36 m²)!',
      },
    },
    whyItWorks: {
      title: 'Every Polygon Formula Reduces to Base × Perpendicular Height',
      prompt:
        'You never need to memorize disconnected area formulas when you see the cuts: **(1) Parallelogram**: slice the overhanging right triangle off one end and slide it to the other—it forms a `b × h` rectangle (`A = b·h`, using *perpendicular* height `h`, never slanted side!); **(2) Triangle**: two identical copies of *any* triangle fit together into a parallelogram of area `b·h`, so one triangle is **`½ b·h`**; **(3) Trapezoid**: average the top and bottom parallel bases times height, **`½(b₁ + b₂)h`**.',
      formulaReveal: {
        equation: 'Parallelogram: A = b·h     |     Triangle: A = ½ b·h     |     Trapezoid: A = ½(b₁ + b₂)h',
        caption: 'Height h is always measured perpendicular (90°) to the chosen base.',
      },
      workedExample: {
        title: 'Why Symmetry Wins Fixed-Perimeter Area',
        problem: 'Prove algebraically why a rectangle with perimeter 24 m (w + h = 12) has maximum area at w = h = 6 m.',
        steps: [
          {
            expression: 'Write width w = 6 − d  and  height h = 6 + d   (sum is still 12 m)',
            explanation: 'Express any rectangle with semi-perimeter 12 in terms of its asymmetry d from 6.',
          },
          {
            expression: 'Area = (6 − d)(6 + d) = 36 − d² ≤ 36 m²',
            explanation: 'Since d² ≥ 0 for every real number d, area is maximized at d = 0 (a 6 m × 6 m square)!',
          },
        ],
        takeaway: 'Perimeter (1D boundary length) does NOT fix area (2D interior space): symmetry maximizes area for a given boundary.',
      },
      goDeeper: {
        title: 'Cavalieri’s Shearing Principle & the Isoperimetric Theorem',
        formula: 'Circle with circumference P = 24 m encloses P²/(4π) ≈ 45.84 m² > 36 m²!',
        body: 'Sliding a deck of cards sideways (shearing) tilts its slanted edges longer (increasing perimeter!) while keeping every horizontal card width and total height identical—preserving area! And if your 24 m fence isn’t restricted to rectangles, bending it into a circle encloses ~45.8 m², the absolute maximum possible in 2D space.',
        dimensionalOrEngineeringNote:
          'Units check: Perimeter sums lengths (m), whereas every area formula multiplies two perpendicular lengths (m × m = m²).',
      },
    },
    yourTurn: {
      title: 'Compute Trapezoid Cross-Section Area',
      prompt:
        'An irrigation canal has a trapezoidal cross-section that is `10 m` wide at the top, `6 m` wide at the flat bottom, and `3 m` deep (perpendicular height). What is its cross-sectional area?',
      mathInput: {
        prompt: 'Compute ½ × (10 + 6) × 3:',
        placeholder: 'e.g. 24',
        unitSuffix: 'm²',
        acceptedAnswers: ['24'],
        misconceptions: [
          {
            match: '48',
            feedback: '48 m² is two copies of the trapezoid pushed together into a (10 + 6) × 3 parallelogram—remember to multiply by ½!',
          },
          {
            match: '180',
            feedback: 'Add the two parallel bases (10 + 6 = 16) to average them (8 m), rather than multiplying 10 × 6 × 3!',
          },
        ],
        hint: 'Average width is (10 + 6)/2 = 8 m; multiply by depth 3 m.',
        fallbackFeedback: 'Use A = ½(b₁ + b₂)h with b₁ = 10, b₂ = 6, and h = 3.',
        successFeedback: 'Exact! Average width 8 m × 3 m depth = 24 m².',
      },
    },
    applyIt: {
      title: 'Slanted Side vs. Perpendicular Height',
      prompt:
        'Two triangles share the exact same horizontal base `b = 8 cm` on the line `y = 0`. Triangle 1 has top vertex at `(4, 5)` and Triangle 2 is leaned far to the right with top vertex at `(20, 5)`.',
      quiz: {
        prompt: 'How do the areas and perimeters of Triangle 1 and Triangle 2 compare?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'They have identical area (½ × 8 × 5 = 20 cm²), while Triangle 2 has a much longer perimeter.',
            isCorrect: true,
            feedback: 'Spot on! Sliding the top vertex parallel to the base keeps perpendicular height h = 5 cm unchanged while stretching the slanted sides.',
          },
          {
            id: 'b',
            label: 'Triangle 2 has a much larger area because its sides stretch all the way out to x = 20.',
            isCorrect: false,
            feedback: 'Longer slanted sides make the triangle thinner vertically so every horizontal slice has the exact same width as Triangle 1!',
          },
          {
            id: 'c',
            label: 'Both area and perimeter stay identical because base and height did not change.',
            isCorrect: false,
            feedback: 'Area stays 20 cm², but stretching the top corner out to x = 20 makes both slanted edges over 20 cm long!',
          },
          {
            id: 'd',
            label: 'Triangle 1 has larger area because symmetric shapes always beat tilted ones.',
            isCorrect: false,
            feedback: 'Symmetry maximizes area when PERIMETER is fixed; here BASE and HEIGHT are fixed at 8 cm and 5 cm.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Quadratic Optimization & Calculus',
        bridgeTitle: '36 − d² Previews Parabola Maxima and Derivatives',
        explanation: 'Finding the peak of A(w) = w(12 − w) = −w² + 12w reappears in Quadratics (M4.4) and Calculus Optimization (M7.6)!',
        targetLessonId: 'math-m4-4',
      },
    ],
  }),

  // M3.3
  buildMathCourseLesson({
    id: 'math-m3-3',
    courseCode: 'M3.3',
    unitId: 'math-m3',
    title: 'Circles, Circumference, Area & Where π Comes From',
    centralQuestion:
      'Why is Circumference ÷ Diameter the exact same number π ≈ 3.14159 for every circle—and why does the same π appear inside Area = πr²?',
    observableOutcome:
      'Explain π as a universal similarity ratio, derive A = πr² by sector rearrangement, and compute arc lengths and sector areas.',
    interactionSummary:
      'Scale geometric radii in the Scale-Area Lab to see why circumference scales with r while area scales with r².',
    prerequisiteIds: ['math-m3-2'],
    prerequisites: ['Proportionality & rectangle area'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Circles, π, Arc Length & Sector Area',
    buildDiscover: {
      title: 'Compare Linear Scaling (×k) Against Area Scaling (×k²)',
      prompt:
        'Adjust the scale factor `k` in the Geometry Lab below. When you double a shape’s radius or side (`k = 2`), its boundary length doubles (`×2`), while its interior area **quadruples (`×4`)**!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'scale-area',
        initialScale: 2,
        promptHint: 'Test k = 2 (area ×4) and k = 3 (area ×9). That explains why pizzas are priced by r², not r!',
      },
    },
    whyItWorks: {
      title: 'Unrolling Pizza Slices Turns a Circle Into a πr × r Rectangle',
      prompt:
        'All circles are geometrically similar, so the ratio **`C / d`** (circumference divided by diameter `d = 2r`) is a single universal constant **`π ≈ 3.14159…`**, giving `C = πd = 2πr`. Why does that *same* `π` govern area? Slice a circle of radius `r` into many thin wedges (like 32 pizza slices) and alternate them point-up, point-down: the bumpy top and bottom each use half the rim (`½ · 2πr = πr`), and the upright side is `r`. As slices get finer, the shape becomes a crisp rectangle of base **`πr`** and height **`r`**, proving **`A = (πr)(r) = πr²`**!',
      formulaReveal: {
        equation: 'C = 2πr     and     A = πr²     (Sector θ/360° takes fraction θ/360 of each)',
        caption: 'Rearranging thin sectors maps half-circumference (πr) × radius (r) into Area = πr².',
      },
      workedExample: {
        title: 'The Classic 16-Inch vs. Two 10-Inch Pizzas Puzzle',
        problem: 'Which gives more pizza: one 16-inch diameter pizza, or two 10-inch diameter pizzas?',
        steps: [
          {
            expression: 'One 16-in (r = 8):   A₁₆ = π(8)² = 64π ≈ 201.1 in²',
            explanation: 'Always halve diameter into radius r BEFORE squaring (r = 8, not 16!).',
          },
          {
            expression: 'Two 10-in (r = 5):   2 × π(5)² = 2 × 25π = 50π ≈ 157.1 in²',
            explanation: 'One 16-inch pizza has 64π vs. 50π—28% MORE pizza than two 10-inch pizzas!',
          },
        ],
        takeaway: 'Always convert diameter d to radius r = d/2 first, and watch units: 2πr has units of length (m), while πr² has units of area (m²).',
      },
      goDeeper: {
        title: 'Archimedes’ Polygon Squeeze & Calculus Preview',
        formula: '3 + 10/71 < π < 3 + 1/7     and     d/dr (πr²) = 2πr',
        body: 'Around 250 BCE, Archimedes trapped a circle between an inscribed 96-sided polygon and a circumscribed 96-sided polygon to bound π between 3.1408 and 3.1429—an early ancestor of limits! Notice too: adding a thin ring dr around a circle adds area ≈ (circumference 2πr)·dr, so the derivative of πr² is 2πr!',
        dimensionalOrEngineeringNote:
          'Exact vs. decimal: Leave answers in terms of π (like 64π) during intermediate algebra so rounding error never accumulates.',
      },
    },
    yourTurn: {
      title: 'Compute Sector Area on a Radar Sweep',
      prompt:
        'A weather radar sweeps a `90°` quarter-circle sector out to a radius of `r = 6 km`. Express or compute the scanned area in `km²` (you can type `9*pi` or a decimal).',
      mathInput: {
        prompt: 'Compute the area of a 90° sector with r = 6 km:',
        placeholder: 'e.g. 9*pi or 28.27',
        unitSuffix: 'km²',
        tolerance: 0.01,
        acceptedAnswers: ['9*pi', '28.2743'],
        misconceptions: [
          {
            match: '3*pi',
            feedback: '3π km is the curved arc length (¼ × 2π × 6). Area uses πr² = 36π, divided by 4!',
          },
          {
            match: '36*pi',
            feedback: '36π km² is the full 360° circle—take 90°/360° = 1/4 of that area!',
          },
        ],
        hint: 'Full circle area is π(6)² = 36π; a 90° sector is 90/360 = 1/4 of the circle.',
        fallbackFeedback: 'Multiply (90/360) × π × 6² (you can enter 9*pi or ~28.27).',
        successFeedback: 'Spot on! (1/4) × π(6²) = 9π ≈ 28.27 km².',
        keypad: ['pi', '*', '/', '.'],
      },
    },
    applyIt: {
      title: 'The Rope-Around-the-Earth Surprise',
      prompt:
        'Tie a rope snugly around a basketball (`r₁`) or around Earth’s equator (`R_Earth ≈ 6,371 km`). Now splice **just `2π ≈ 6.28 meters`** of extra rope into the loop and lift it evenly all the way around (`C_new = C_old + 2π`).',
      quiz: {
        prompt: 'How high above the surface does adding 2π meters of circumference lift the rope on Earth vs. on a basketball?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Exactly 1 meter off BOTH surfaces, because 2π(r + Δr) − 2πr = 2π·Δr is independent of r!',
            isCorrect: true,
            feedback: 'Astonishing and 100% true! Since C = 2πr is linear in r, ΔC = 2π·Δr ⇒ Δr = ΔC/(2π) = 1 m whether r is 12 cm or 6,371 km!',
          },
          {
            id: 'b',
            label: '1 meter off the basketball, but less than a hair’s width off Earth because Earth is huge.',
            isCorrect: false,
            feedback: 'Intuition trap! Subtract 2π(R + Δr) − 2πR: the 2πR cancels out completely, leaving Δr = (2π m)/(2π) = 1 meter!',
          },
          {
            id: 'c',
            label: '√2π meters off both surfaces, because circle formulas depend on r².',
            isCorrect: false,
            feedback: 'Area depends on r², whereas circumference C = 2πr is strictly linear in r.',
          },
          {
            id: 'd',
            label: 'π meters off both surfaces, from dividing 2π by 2.',
            isCorrect: false,
            feedback: 'Dividing 2π by 2 gives the change in diameter (+π? No: d_new = C/π + 2, so Δd = 2 m and Δr = 1 m!).',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Eratosthenes & Spherical Arc Proportion',
        bridgeTitle: 'Next: How Parallel Lines & One Shadow Measured the Whole Earth (~240 BCE)',
        explanation: 'Combine alternate interior Z-angles from M3.1 with circle arc ratios from M3.3 to weigh our planet alongside Eratosthenes.',
        targetLessonId: 'math-m3-3b',
      },
    ],
  }),

  // M3.3B — Historical Dilemma: Eratosthenes Measures the Earth (~240 BCE)
  buildMathCourseLesson({
    id: 'math-m3-3b',
    courseCode: 'M3.3B',
    unitId: 'math-m3',
    title: 'Eratosthenes Measures the Earth: Two Shadows & One Proportion',
    centralQuestion:
      'Around 240 BCE—with no satellites, telescopes, or ocean-crossing ships—how did Alexandria’s chief librarian measure the circumference of the entire Earth to within ~1% using a deep well, one upright stick, and professional walkers?',
    observableOutcome:
      'Combine parallel-line alternate interior Z-angles with circle arc proportion (Δθ / 360° = s / C) to calculate planetary circumference from shadow angles and meridian distance.',
    interactionSummary:
      'Commit to a geometric prediction on Eratosthenes’s Syene-well and Alexandria-obelisk apparatus, vary paced meridian distance s, and test why a third city refutes the flat-Earth nearby-sun rival.',
    prerequisiteIds: ['math-m3-1', 'math-m3-3'],
    prerequisites: ['Parallel-line alternate interior angles (M3.1)', 'Circle circumference & arc ratios (M3.3)'],
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Historical Geometry · Parallel Transversals & Spherical Arc Proportions',
    buildDiscover: {
      title: 'Alexandria & Syene at Solstice Noon (~240 BCE) — Predict First!',
      prompt:
        'A papyrus scroll in the Great Library of Alexandria catches **Eratosthenes’s** eye: in the frontier town of **Syene** (`~800 km` south), at noon on the summer solstice, sunlight shines straight to the water at the bottom of a deep vertical well (`0°` shadow). Yet at the **exact same noon** in **Alexandria**, a vertical obelisk casts a crisp **`7.2°`** shadow! Lock in your geometric prediction below, then test both curved-Earth and flat-Earth hypotheses!',
      widget: {
        type: 'math-eratosthenes-lab',
        initialArcKm: 800,
        initialShadowDeg: 7.2,
      },
      insightCallout:
        'Look at the Z-shape formed by the two parallel sunbeams and the Alexandria–Earth-center line: alternate interior angles copy the 7.2° shadow straight down to Earth’s unreachable core!',
    },
    whyItWorks: {
      title: 'One Proportional Fraction Unlocks the Whole Globe',
      prompt:
        'Notice how **two simple geometric ideas** you just learned in `M3.1` and `M3.3` solve a seemingly impossible planetary measurement! First, because the Sun is ~150 million km away, sunbeams arriving at Syene and Alexandria are parallel to within `0.003°`. Extending Alexandria’s upright obelisk radially down to Earth’s center creates a **transversal** cutting two parallel rays—so Alexandria’s **`7.2°` shadow angle** equals **Earth’s central angle `Δθ`**! Second, because **`7.2°`** is exactly **`1/50` of a full `360°` circle**, the `800 km` (5,000 stadia) walked by Egypt’s royal distance pacers (*bematists*) must be **`1/50` of Earth’s circumference**:',
      formulaReveal: {
        equation: 'Δθ / 360°  =  s / C     ⇒     C  =  s · (360° / Δθ)  =  800 km × (360° / 7.2°)  =  40,000 km',
        caption: 'Arc-to-circumference proportion on a sphere: Earth’s true meridional circumference is 40,008 km!',
      },
      workedExample: {
        title: 'Using Two Meridian Cities on Mars',
        problem:
          'Suppose two Mars rovers sit due north–south along the same meridian separated by arc distance s = 590 km. At solar noon when Rover A sees the Sun directly overhead (0° shadow), Rover B’s vertical mast casts a 10.0° shadow. Find Mars’s circumference C and radius R.',
        steps: [
          {
            expression: 'Circle fraction:  Δθ / 360° = 10.0° / 360° = 1 / 36 of Mars’s full meridian circle',
            explanation: 'By parallel-ray alternate interior angles, the 10.0° mast shadow equals the central angle Δθ at Mars’s core.',
          },
          {
            expression: 'Circumference & Radius:  C = 590 km × 36 = 21,240 km   ⇒   R = C / (2π) ≈ 3,380 km',
            explanation: 'Matches NASA’s measured Martian radius (3,390 km) to better than 0.3% using pure 240 BCE geometry!',
          },
        ],
        takeaway: 'Whenever parallel rays strike a sphere, surface arc distance s divided by angular shadow shift Δθ gives kilometers-per-degree everywhere around that world.',
      },
      goDeeper: {
        title: 'Egyptian Bematists, the Library of Alexandria & Why Columbus Got It Wrong!',
        formula: '5,000 Egyptian stadia × 50 = 250,000 stadia   (1 Attic/Egyptian stadion ≈ 157.5–185 m → 39,375–46,250 km)',
        body: 'Why did this breakthrough happen in Ptolemaic Egypt around 240 BCE? Eratosthenes stood at the crossroads of two Hellenistic institutions: the **Great Library of Alexandria** (collecting travelers’ solstice reports from across the Nile) and Egypt’s professional **bematists**—cadastral surveyors trained from childhood to walk in uniform, counted paces along the flat Nile floodplain for Pharaoh’s tax records! Seventeen centuries later, Christopher Columbus misread Arabic-to-Latin unit conversions (substituting shorter Roman miles for Arabic miles on Posidonius’s and Al-Farghani’s estimates), shrinking Earth on paper by ~25% and convincing himself Asia lay just west of the Canary Islands!',
        dimensionalOrEngineeringNote:
          'Two tiny errors in Eratosthenes’s survey happily canceled out: Alexandria lies slightly west of Syene’s meridian (~3° longitude offset) and Syene sat ~55 km north of the exact 240 BCE Tropic of Cancer.',
      },
    },
    yourTurn: {
      title: 'Measure an Exoplanet With Eratosthenes’s Method',
      prompt:
        'On a spherical rocky moon, two landing beacons sit `450 km` apart along a north–south meridian. When noon sunlight shines straight down a vertical shaft at Beacon 1 (`0°`), a vertical mast at Beacon 2 casts a **`9.0°`** shadow. What is the moon’s full **circumference (`C`)** in **kilometers**?',
      mathInput: {
        prompt: 'Enter the moon’s circumference C in kilometers:',
        unitSuffix: 'km',
        acceptedAnswers: ['18000', '18,000'],
        misconceptions: [
          {
            match: '4050',
            feedback: '4,050 comes from multiplying 450 × 9. Instead, ask how many 9° slices fit in 360° (360 ÷ 9 = 40 slices), then multiply 450 km × 40!',
          },
          {
            match: '40',
            feedback: '40 is the circle multiplier (360° ÷ 9° = 40). Multiply that 40 by the 450 km arc length between the beacons!',
          },
        ],
        hint: 'First find what fraction of 360° a 9.0° angle is: 360° ÷ 9.0° = 40 equal arcs around the moon.',
        fallbackFeedback: 'Compute C = s × (360° / Δθ) = 450 km × (360 / 9) = 450 × 40.',
        successFeedback: '18,000 km! Because 9° is 1/40 of a 360° circle, multiplying the 450 km arc by 40 measures the entire moon cleanly.',
      },
    },
    applyIt: {
      title: 'Modern Geodesy & Breaking the Flat-Earth Degeneracy',
      prompt:
        'A skeptic argues: *"Two cities alone don’t prove Earth is curved—if Earth were a flat plane and a small Sun hovered just `6,334 km` directly above Syene, trigonometry (`tan 7.2° = 800 / 6,334`) would ALSO cast a `7.2°` shadow `800 km` away in Alexandria!"*',
      quiz: {
        prompt: 'Which measurement immediately distinguishes our curved Earth with distant parallel sunbeams from a flat plane under a nearby 6,334 km Sun?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Measure noon shadows at a THIRD city along the meridian (e.g., 1,600 km north): on curved Earth the angle doubles linearly to 14.4°, whereas a flat-Earth close Sun predicts arctan(1,600 / 6,334) = 14.18° (and diverges more at higher latitudes)!',
            isCorrect: true,
            feedback: 'Masterful scientific reasoning! Linear proportionality Δθ ∝ s across three or more latitudes holds ONLY on a circle under parallel rays—and modern GPS geodetic networks use this exact multi-station arc geometry with radio satellites!',
          },
          {
            id: 'b',
            label: 'Use a taller obelisk in Alexandria so the shadow angle grows larger than 7.2°.',
            isCorrect: false,
            feedback: 'By similar right triangles, doubling obelisk height doubles shadow length while keeping the shadow ANGLE fixed at 7.2° in both models!',
          },
          {
            id: 'c',
            label: 'Re-measure the same Alexandria obelisk using meters instead of ancient Greek stadia.',
            isCorrect: false,
            feedback: 'Changing length units does not change dimensionless angles—you need a third latitude station to test linear Δθ ∝ s vs. arctan(s / H)!',
          },
          {
            id: 'd',
            label: 'Wait until midnight on the winter solstice and measure the obelisk’s sunlight shadow.',
            isCorrect: false,
            feedback: 'At midnight the Sun is below the horizon—measuring noon zenith angles across multiple latitudes along a meridian is the decisive geometric test.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Rotational Longitude & 15°/hr Navigation',
        bridgeTitle: 'From Latitude Shadows to Harrison’s Ocean Longitude',
        explanation: 'Sun altitude measures north–south latitude, while John Harrison’s marine chronometer conquered east–west longitude across pitching seas.',
        targetLessonId: 'phys-c-5-2b',
      },
    ],
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Cleomedes’s On the Circular Motions of the Celestial Bodies & Ptolemaic Bematist Surveys',
      whatItEstablishes:
        'Eratosthenes’s original treatise On the Measurement of the Earth was lost with the Library of Alexandria, but astronomer Cleomedes preserved his exact solstice method: 1/50 of a circle (7.2°) across 5,000 paced stadia yields 250,000 stadia.',
      datingMethod: 'Hellenistic textual transmission (Cleomedes, Strabo, Pliny) + Ptolemaic Egyptian royal surveyor itineraries (~240 BCE).',
      whatRemainsUncertain:
        'Historians debate whether Eratosthenes used the 157.5 m Egyptian itinerary stadion (~39,375 km, 1.6% off) or the 185 m Attic stadion (~46,250 km, 15.6% off); either way, his geometric method itself is exact.',
      sources: [
        {
          citation: 'Cleomedes, Lectures on Astronomy (Caelestia / On the Circular Motions of the Celestial Bodies), Book I.7 — trans. Alan C. Bowen & Robert B. Todd (2004)',
          institutionOrJournal: 'University of California Press',
          url: 'https://www.ucpress.edu/books/cleomedes-lectures-on-astronomy/hardcover',
        },
        {
          citation: 'Roller, D. W. (2010), Eratosthenes’ Geography: Fragments Collected and Translated, with Commentary and Additional Material',
          institutionOrJournal: 'Princeton University Press',
          url: 'https://press.princeton.edu/books/hardcover/9780691142678/eratosthenes-geography',
        },
      ],
    },
  }),

  // M3.4
  buildMathCourseLesson({
    id: 'math-m3-4',
    courseCode: 'M3.4',
    unitId: 'math-m3',
    title: '3D Volume, Surface Area & the Square–Cube Scaling Law',
    centralQuestion:
      'How does stacking cross-sections compute 3D volume—and why can an ant carry 20× its own weight while a 10× scaled-up giant ant would collapse?',
    observableOutcome:
      'Compute volumes and surface areas of prisms, cylinders, pyramids, cones, and spheres, and apply k² surface vs. k³ volume scaling.',
    interactionSummary:
      'Stack cross-sectional layers in the 3D Volume Lab to connect base area × height and compare surface-to-volume ratios.',
    prerequisiteIds: ['math-m3-3'],
    prerequisites: ['2D area & circle formulas'],
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'Geometry · 3D Solids & Square–Cube Scaling',
    buildDiscover: {
      title: 'Stack 2D Cross-Sections Into 3D Volume',
      prompt:
        'Adjust prism/cylinder height in the 3D Volume Lab below. Notice how extruding any flat base of area `B` straight upward by height `h` sweeps out **`Volume = B · h`** cubic units!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'volume',
        initialHeight: 4,
        promptHint: 'Each +1 layer adds one more copy of the base area B, while the top & bottom caps stay fixed in surface area.',
      },
    },
    whyItWorks: {
      title: 'Prisms/Cylinders = B·h, Tapered Solids = ⅓ B·h, Scaling = k² vs. k³',
      prompt:
        'Three clean principles organize all of 3D mensuration: **(1) Prisms & Cylinders** stack uniform slices of area `B` across height `h`, so `V = B·h` (for a cylinder, `V = πr²h` and unrolled side wrapper + two caps give `SA = 2πrh + 2πr²`); **(2) Pyramids & Cones** taper linearly to a point, enclosing exactly **one-third** of the matching prism/cylinder (`V = ⅓ B·h`); and **(3) Galileo’s Square–Cube Law**: scaling every length of any 3D object by `k` multiplies **surface area & bone cross-section by `k²`**, while multiplying **volume & mass by `k³`**!',
      formulaReveal: {
        equation: 'Cylinder: V = πr²h     |     Cone/Pyramid: V = ⅓ Bh     |     Scale ×k  ⇒  SA ×k²,  V ×k³',
        caption: 'Surface area grows quadratically (k²) while volume and mass grow cubically (k³).',
      },
      workedExample: {
        title: 'Scaling an Engineering Tank by Factor k = 3',
        problem: 'A model fuel tank uses 2 m² of sheet metal and holds 0.5 m³ of liquid. If every dimension is tripled (k = 3), find the new surface area and volume.',
        steps: [
          {
            expression: 'New Surface Area = 2 m² × 3² = 2 × 9 = 18 m²',
            explanation: 'Every 2D patch of metal scales by k² = 9.',
          },
          {
            expression: 'New Volume = 0.5 m³ × 3³ = 0.5 × 27 = 13.5 m³',
            explanation: '3D interior capacity scales by k³ = 27—storing 27× the fuel with only 9× the metal!',
          },
        ],
        takeaway: 'Large ships, whales, and industrial tanks get high volume per unit surface area (V / SA ∝ k), while tiny cells and radiator fins maximize SA / V!',
      },
      goDeeper: {
        title: 'Why Three Cones Fill One Cylinder: Integral Preview',
        formula: '∫₀ʰ B · (z / h)² dz  =  (B / h²) · (h³ / 3)  =  ⅓ B h',
        body: 'Why is a cone or pyramid ⅓ Bh rather than ½ Bh? In 2D, a triangle’s width grows linearly (z/h), and integrating z gives ½. In 3D, a slice at distance z from the apex has BOTH length and width scaled by (z/h), so slice area grows as (z/h)²—and in calculus, the integral of z² from 0 to 1 is exactly 1/3!',
        dimensionalOrEngineeringNote:
          'Sphere formulas for reference: V = (4/3)πr³ and SA = 4πr² (notice dV/dr = 4πr² = SA!).',
      },
    },
    yourTurn: {
      title: 'Compare Cylinder vs. Cone Capacity',
      prompt:
        'A cylindrical grain silo with base area `B = 15 m²` and height `h = 8 m` is topped by a conical roof of the **same** base `15 m²` and height `3 m`. What is the combined interior volume?',
      mathInput: {
        prompt: 'Compute V_cylinder + V_cone in m³:',
        placeholder: 'e.g. 135',
        unitSuffix: 'm³',
        acceptedAnswers: ['135'],
        misconceptions: [
          {
            match: '165',
            feedback: '165 m³ treats the roof as a full cylinder (15 × 3 = 45). A cone holds ⅓ Bh = ⅓ × 15 × 3 = 15 m³!',
          },
          {
            match: '142.5',
            feedback: 'Remember a cone’s factor is ⅓ Bh, not ½ Bh!',
          },
        ],
        hint: 'Cylinder = 15 × 8 = 120 m³; Cone = (1/3) × 15 × 3 = 15 m³.',
        fallbackFeedback: 'Add Bh for the cylinder (15 × 8) plus ⅓ Bh for the cone (⅓ × 15 × 3).',
        successFeedback: 'Exact! 120 m³ + 15 m³ = 135 m³.',
      },
    },
    applyIt: {
      title: 'Biology & Engineering Under the Square–Cube Law',
      prompt:
        'Suppose a movie monster is created by scaling an ordinary lizard up by a linear factor of `k = 10` in length, width, and height while keeping the same bone material and density.',
      quiz: {
        prompt: 'What happens to the monster’s body weight relative to the cross-sectional strength of its leg bones?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Weight multiplies by 10³ = 1,000 while bone cross-section multiplies by only 10² = 100, making bone stress 10× higher!',
            isCorrect: true,
            feedback: 'Galileo discovered this exact insight in 1638! That is why elephants have thick pillar-like legs compared to gazelles.',
          },
          {
            id: 'b',
            label: 'Both weight and bone strength multiply by 10, so the creature moves identically to a small lizard.',
            isCorrect: false,
            feedback: 'Only 1D lengths scale by 10; cross-sectional area scales by 10² = 100 and 3D mass scales by 10³ = 1,000.',
          },
          {
            id: 'c',
            label: 'Both weight and bone strength multiply by 1,000, preserving the exact strength-to-weight ratio.',
            isCorrect: false,
            feedback: 'Bone strength depends on 2D cross-sectional area (k² = 100), not 3D bone volume!',
          },
          {
            id: 'd',
            label: 'Surface area grows faster than volume, causing the giant creature to lose body heat 10× faster.',
            isCorrect: false,
            feedback: 'It is the reverse: SA/V shrinks by 1/10, so huge animals retain heat (whales/elephants) while tiny shrews lose heat rapidly!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Cell Size Limits & Microvilli',
        bridgeTitle: 'Why Cells Stay Microscopic',
        explanation: 'Cells absorb nutrients through their 2D membrane (k²) to feed their 3D cytoplasm (k³), forcing cells to divide or fold membranes.',
      },
    ],
  }),

  // M3.5
  buildMathCourseLesson({
    id: 'math-m3-5',
    courseCode: 'M3.5',
    unitId: 'math-m3',
    title: 'Similarity, Scale Factors & Indirect Measurement',
    centralQuestion:
      'How did Thales measure the height of the Great Pyramid using only a stick and its shadow—without climbing a single stone?',
    observableOutcome:
      'Verify triangle similarity via AA, SAS, and SSS criteria and solve indirect-measurement problems using proportional ratios.',
    interactionSummary:
      'Scale geometric figures in the Similarity Lab to verify that angles stay invariant while corresponding sides scale by k.',
    prerequisiteIds: ['math-m3-4'],
    prerequisites: ['Proportions & triangle angle sum'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Similarity Criteria & Indirect Measurement',
    buildDiscover: {
      title: 'Zoom Shapes Up and Down Without Changing Angles',
      prompt:
        'Test scale factors in the Geometry Scale Lab below. Two figures are **similar (`~`)** when one is a pure uniform zoom of the other: **all corresponding angles stay identical**, and **every corresponding length multiplies by the same scale factor `k`**!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'scale-area',
        initialScale: 2.5,
        promptHint: 'Notice that zooming a shape by k = 2.5 multiplies every side by 2.5 while keeping every corner angle unchanged.',
      },
    },
    whyItWorks: {
      title: 'Two Matching Angles (AA) Lock Every Side Ratio of a Triangle',
      prompt:
        'For rectangles, matching `90°` angles isn’t enough for similarity (a `1×10` strip is not a zoomed `1×1` square). For **triangles**, however, matching **just two angles (`AA Similarity`)** automatically forces the third angle to match (`180° − A − B`) AND locks every side ratio! Why? Because parallel sunbeams hit both a `2 m` vertical pole and a tall cliff at the exact same angle `θ`, forming two right triangles with identical angles—so `Height / Shadow` is identical for both!',
      formulaReveal: {
        equation: 'ΔABC ~ ΔDEF   ⇔   a/d = b/e = c/f = k     (guaranteed if ∠A = ∠D and ∠B = ∠E)',
        caption: 'AA Similarity: matching two angles in two triangles locks all corresponding side ratios.',
      },
      workedExample: {
        title: 'Indirect Measurement Across a Canyon',
        problem: 'At 3:00 PM, a 1.8 m hiker casts a 1.2 m shadow, while a canyon rim spire casts a 28 m shadow on level ground. How tall is the spire?',
        steps: [
          {
            expression: 'Height / Shadow = 1.8 m / 1.2 m = 1.5',
            explanation: 'Parallel sun rays and 90° vertical uprights prove the two right triangles are similar by AA.',
          },
          {
            expression: 'H_spire = 1.5 × 28 m = 42 m',
            explanation: 'Multiply the spire’s shadow by the exact same height-to-shadow ratio 1.5.',
          },
        ],
        takeaway: 'Match corresponding parts carefully (short leg to short leg, hypotenuse to hypotenuse)—especially when one triangle is flipped or nested!',
      },
      goDeeper: {
        title: 'Similarity Is the Birthplace of Trigonometry',
        formula: 'In ANY right triangle with acute angle θ:   Opposite / Hypotenuse = constant = sin(θ)',
        body: 'Why do sin(30°) = 0.5 and tan(45°) = 1 work on every calculator regardless of how big or small your right triangle is? Because all right triangles with angle θ share 90° and θ, making them similar by AA! Trigonometry is simply a pre-computed table of similarity ratios.',
        dimensionalOrEngineeringNote:
          'Astronomical parallax: Astronomers measure distances to nearby stars using giant skinny triangles whose base is Earth’s orbit diameter (300 million km).',
      },
    },
    yourTurn: {
      title: 'Measure a Tree Using a Mirror on the Ground',
      prompt:
        'You place a small flat mirror on level ground `3 m` from yourself and `15 m` from the base of a redwood tree. Your eyes are `1.6 m` above the ground, and you see the treetop centered in the mirror (equal reflection angles!). How tall is the tree?',
      mathInput: {
        prompt: 'Solve H / 15 = 1.6 / 3 for H:',
        placeholder: 'e.g. 8',
        unitSuffix: 'm',
        acceptedAnswers: ['8'],
        misconceptions: [
          {
            match: '13.6',
            feedback: '13.6 comes from adding +12 m (since 15 − 3 = 12). Similar triangles scale multiplicatively by 15 / 3 = 5!',
          },
          {
            match: '9.6',
            feedback: 'Check the ratio: 15 m ÷ 3 m = 5 (not 6), so multiply 1.6 m × 5.',
          },
        ],
        hint: 'Both right triangles share 90° and the mirror reflection angle (AA!). Scale factor k = 15 / 3 = 5.',
        fallbackFeedback: 'Multiply eye height 1.6 m by the horizontal scale factor (15 m ÷ 3 m = 5).',
        successFeedback: 'Exact! Scale factor k = 5 gives tree height 5 × 1.6 m = 8 m.',
      },
    },
    applyIt: {
      title: 'Watch the Whole Side in Nested Triangles!',
      prompt:
        'In `ΔADE`, a segment `BC` is drawn parallel to the base `DE` with `B` on `AD` and `C` on `AE`. Suppose `AB = 4`, `BD = 6` (so full side `AD = 10`), and `BC = 6`.',
      quiz: {
        prompt: 'What is the length of the base DE in the nested triangle ΔADE?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '15, because full side AD = 4 + 6 = 10 gives scale factor 10/4 = 2.5, and 2.5 × 6 = 15.',
            isCorrect: true,
            feedback: 'Classic trap defeated! BC compares to DE just as small triangle side AB (4) compares to FULL large triangle side AD (10), not BD (6)!',
          },
          {
            id: 'b',
            label: '9, from setting up the ratio DE / 6 = BD / AB = 6 / 4.',
            isCorrect: false,
            feedback: 'Careful! BD = 6 is only the bottom trapezoid piece of the side, NOT a full side of ΔADE. Full side AD = 4 + 6 = 10!',
          },
          {
            id: 'c',
            label: '12, from adding BD = 6 directly to BC = 6.',
            isCorrect: false,
            feedback: 'Parallel segments inside a triangle scale proportionally rather than adding fixed lengths.',
          },
          {
            id: 'd',
            label: '10, matching the length of side AD.',
            isCorrect: false,
            feedback: 'Since AB = 4 and BC = 6, the base is 1.5× the left side, so DE = 1.5 × AD = 15.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Pinhole Cameras & Thin Lenses',
        bridgeTitle: 'Optical Magnification Is Pure AA Similarity',
        explanation: 'Light rays crossing through a lens center form vertical angles, making image height / object height = image distance / object distance.',
      },
    ],
  }),

  // M3.6
  buildMathCourseLesson({
    id: 'math-m3-6',
    courseCode: 'M3.6',
    unitId: 'math-m3',
    title: 'The Pythagorean Theorem & Distance in the Plane',
    centralQuestion:
      'Why do the squares built on the two legs of ANY right triangle equal the square on its hypotenuse—and how does that give the distance between any two points (x₁, y₁) and (x₂, y₂)?',
    observableOutcome:
      'Prove and apply a² + b² = c² (and its converse), solve for legs or hypotenuses, and compute Euclidean distance on the coordinate plane.',
    interactionSummary:
      'Adjust legs a and b in the Pythagorean Square Lab to watch a² + b² match the tilted hypotenuse square c².',
    prerequisiteIds: ['math-m3-5'],
    prerequisites: ['Squares, square roots & coordinates'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Pythagorean Theorem & Coordinate Distance Formula',
    buildDiscover: {
      title: 'Test Right-Triangle Squares Dynamically',
      prompt:
        'Adjust legs `a` and `b` in the Pythagorean Lab below. Notice that `a + b > c` (walking straight diagonally is shorter than walking around the corner!), while the **areas** satisfy **`a² + b² = c²`**!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'pythagorean',
        initialA: 3,
        initialB: 4,
        promptHint: 'Check (3, 4, 5): 9 + 16 = 25 → c = 5! Then test a = 5, b = 12 → c = 13.',
      },
    },
    whyItWorks: {
      title: 'Rearranging Four Right Triangles Inside an (a + b)² Square',
      prompt:
        'Why is `a² + b² = c²` always true? Place **four identical copies** of your `a-b-c` right triangle inside a big square of side `(a + b)` in two ways: **(Way 1)** tuck two pairs into rectangles in opposite corners, leaving two uncovered squares of areas **`a²`** and **`b²`**; **(Way 2)** place one triangle in each of the four corners, leaving one uncovered center square of side `c` (whose corners are `90°` because the two acute angles sum to `90°`!) of area **`c²`**. Same big box minus the same four triangles proves **`a² + b² = c²`**! On a coordinate grid, horizontal leg `Δx = x₂ − x₁` and vertical leg `Δy = y₂ − y₁` immediately give the **Distance Formula**: `d = √((x₂ − x₁)² + (y₂ − y₁)²)`.',
      formulaReveal: {
        equation: 'a² + b² = c²     ⇒     d = √( (x₂ − x₁)² + (y₂ − y₁)² )',
        caption: 'The coordinate distance formula is simply the Pythagorean theorem on horizontal run Δx and vertical rise Δy.',
      },
      workedExample: {
        title: 'Solving for a Missing Leg vs. Coordinate Distance',
        problem: '(a) A 10 m ladder rests with its foot 6 m from a vertical wall. How high up the wall does it reach? (b) Find the distance between (−1, 2) and (3, 5).',
        steps: [
          {
            expression: '(a)  6² + h² = 10²   ⇒   h² = 100 − 36 = 64   ⇒   h = 8 m',
            explanation: '10 m is the hypotenuse c across from 90°, so subtract 6² from 10² to find the missing leg!',
          },
          {
            expression: '(b)  d = √( (3 − (−1))² + (5 − 2)² ) = √( 4² + 3² ) = √25 = 5',
            explanation: 'Horizontal run is 4 and vertical rise is 3, forming a 3-4-5 right triangle of hypotenuse 5.',
          },
        ],
        takeaway: 'Never blindly add the two given numbers—always check which side sits across from the 90° angle (the longest side c)!',
      },
      goDeeper: {
        title: 'Converse Test for Acute, Right, and Obtuse Triangles & 3D Space',
        formula: 'a² + b² = c² (Right 90°)   |   a² + b² > c² (Acute)   |   a² + b² < c² (Obtuse)   |   3D: d = √(Δx² + Δy² + Δz²)',
        body: 'Carpenters square foundations with a 3-4-5 tape measure using the Converse: if a² + b² = c², the corner MUST be 90°! Even better, applying Pythagoras twice inside a 3D box (floor diagonal √(Δx² + Δy²), then vertical Δz) proves 3D Euclidean distance d = √(Δx² + Δy² + Δz²).',
        dimensionalOrEngineeringNote:
          'Common algebra trap: √(a² + b²) ≠ a + b! For a = 3, b = 4, √(9 + 16) = 5, whereas 3 + 4 = 7.',
      },
    },
    yourTurn: {
      title: 'Compute Exact Diagonal Distance on a Map Grid',
      prompt:
        'On a kilometer coordinate grid, Rescue Base is at `(−2, 1)` and a hiker beacon is at `(3, 13)`. What is the straight-line helicopter distance `d` in kilometers?',
      mathInput: {
        prompt: 'Compute d = √((3 − (−2))² + (13 − 1)²):',
        placeholder: 'e.g. 13',
        unitSuffix: 'km',
        acceptedAnswers: ['13'],
        misconceptions: [
          {
            match: '17',
            feedback: '17 km is the city-grid walking distance (5 km east + 12 km north). Helicopter flight follows √(5² + 12²)!',
          },
          {
            match: '169',
            feedback: '169 is d² (25 + 144)—take the square root √169 to get distance in km!',
          },
        ],
        hint: 'Δx = 3 − (−2) = 5 km and Δy = 13 − 1 = 12 km; recognize the 5-12-13 Pythagorean triple!',
        fallbackFeedback: 'Square Δx = 5 (25) and Δy = 12 (144), add to get 169, then take √169.',
        successFeedback: 'Spot on! √(5² + 12²) = √169 = 13 km.',
      },
    },
    applyIt: {
      title: 'Classifying a Triangle From Its Three Side Lengths',
      prompt:
        'A surveyor measures a triangular parcel with side lengths `7 m`, `8 m`, and `11 m`. Is the corner opposite the `11 m` side acute, right, or obtuse?',
      quiz: {
        prompt: 'Compare 7² + 8² against 11² to classify the largest angle:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Obtuse (> 90°), because 7² + 8² = 49 + 64 = 113 < 121 = 11² (the third side stretched wider than 90°).',
            isCorrect: true,
            feedback: 'Exact! At 90°, the hypotenuse would be √113 ≈ 10.63 m; stretching it to 11 m opens the hinge wider than 90°.',
          },
          {
            id: 'b',
            label: 'Acute (< 90°), because 7 + 8 = 15 is greater than 11.',
            isCorrect: false,
            feedback: '7 + 8 > 11 (Triangle Inequality) only proves the three sides can close into a triangle at all—compare squares 49 + 64 vs. 121 for 90°!',
          },
          {
            id: 'c',
            label: 'Right (90°), because 7, 8, 11 is an odd-even-odd integer triple.',
            isCorrect: false,
            feedback: 'Only triples satisfying a² + b² = c² (like 3-4-5, 5-12-13, 8-15-17) form 90° corners; here 113 ≠ 121.',
          },
          {
            id: 'd',
            label: 'Acute (< 90°), because 113 is smaller than 121.',
            isCorrect: false,
            feedback: 'Think of a hinge with arms 7 and 8: opening the hinge WIDER increases c², so c² > a² + b² means obtuse!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Circle Equation & Unit Circle Identity',
        bridgeTitle: '(x − h)² + (y − k)² = r² and cos²θ + sin²θ = 1',
        explanation: 'A circle is all points at distance r from (h, k)—so squaring the Pythagorean distance formula IS the equation of a circle!',
        targetLessonId: 'math-m6-3',
      },
    ],
  }),

  // M3.7
  buildMathCourseLesson({
    id: 'math-m3-7',
    courseCode: 'M3.7',
    unitId: 'math-m3',
    title: 'Rigid Transformations, Symmetry & Congruence',
    centralQuestion:
      'What does it truly mean for two shapes to be “identical” (congruent) when they sit in different places and orientations?',
    observableOutcome:
      'Apply coordinate rules for translations, reflections, and rotations, identify rotational/reflectional symmetries, and distinguish valid congruence shortcuts (SSS, SAS, ASA) from the SSA trap.',
    interactionSummary:
      'Explore reflection axes and rotational symmetries in the Geometry Symmetry Lab.',
    prerequisiteIds: ['math-m3-6'],
    prerequisites: ['Coordinates & distance'],
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Geometry · Isometries, Coordinate Transformations & Congruence',
    buildDiscover: {
      title: 'Test Reflections and Rotations That Preserve Every Length & Angle',
      prompt:
        'Explore symmetry and rigid motions in the Geometry Lab below. **Translations** (slides), **reflections** (mirror flips), and **rotations** (turns) move points without stretching or bending—so every distance and angle stays 100% preserved!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'symmetry',
        initialAngle: 90,
        promptHint: 'Notice how reflections flip orientation (clockwise ↔ counterclockwise), while translations and rotations preserve orientation.',
      },
    },
    whyItWorks: {
      title: 'Congruence Means One Rigid Motion Maps Shape A Onto Shape B',
      prompt:
        'Modern geometry defines **congruence (`≅`)** via **rigid transformations (isometries)**: two figures are congruent if a sequence of translations `(x + a, y + b)`, reflections (across x-axis: `(x, −y)`; y-axis: `(−x, y)`; line `y = x`: `(y, x)`), and rotations (`90°` CCW around origin: `(−y, x)`) carries one figure exactly onto the other! For triangles, **`SSS`**, **`SAS`**, **`ASA`**, and **`AAS`** rigidly lock a unique triangle—whereas **`SSA`** (two sides and a *non-included* angle) can swing into **two** non-congruent triangles!',
      formulaReveal: {
        equation: 'Reflect x-axis: (x, −y)   |   Reflect y-axis: (−x, y)   |   Rotate 90° CCW: (−y, x)',
        caption: 'Every coordinate rigid motion preserves Euclidean distance √(Δx² + Δy²).',
      },
      workedExample: {
        title: 'Chaining Two Reflections Into a Rotation',
        problem: 'Start with vertex P(4, 1). Reflect P across the x-axis, then reflect across the y-axis. What single rotation accomplishes the same move?',
        steps: [
          {
            expression: 'P(4, 1)  →(x-axis)→  P′(4, −1)  →(y-axis)→  P″(−4, −1)',
            explanation: 'Reflecting across the x-axis negates y; reflecting across the y-axis negates x.',
          },
          {
            expression: '(x, y) → (−x, −y)   is an exact 180° rotation around (0, 0)!',
            explanation: 'Flipping orientation twice restores original handedness, turning two perpendicular mirrors into a 180° rotation.',
          },
        ],
        takeaway: 'Any two reflections across intersecting lines equal a rotation by TWICE the angle between the mirrors!',
      },
      goDeeper: {
        title: 'Felix Klein’s Erlangen Program & Chirality in Science',
        formula: 'Isometries preserve lengths + angles     ⊂     Similarities preserve angles',
        body: 'In 1872, mathematician Felix Klein unified all of geometry by asking what stays invariant under transformations! Even more remarkably, in 3D space your left and right hands are congruent by reflection ("chiral" mirror images) yet cannot be superimposed by any 3D rotation—a geometric fact that makes spearmint and caraway molecules smell completely different in your nose!',
        dimensionalOrEngineeringNote:
          'Graphics preview: In Subtopic M8.7, 90° rotation (−y, x) and reflections are represented by 2×2 matrices with determinant ±1.',
      },
    },
    yourTurn: {
      title: 'Rotate a Point 90° Counterclockwise Around the Origin',
      prompt:
        'Triangle vertex `A` sits at `(5, 2)` in Quadrant I. After a `90°` counterclockwise rotation around `(0, 0)` (`(x, y) → (−y, x)`), what is the new **x-coordinate** of `A′`?',
      mathInput: {
        prompt: 'Enter the new x-coordinate after rotating (5, 2) by 90° CCW:',
        placeholder: 'e.g. -2',
        acceptedAnswers: ['-2'],
        misconceptions: [
          {
            match: '2',
            feedback: 'Rotating (5, 2) by 90° counterclockwise swings it into Quadrant II, where x is negative (−2, 5)!',
          },
          {
            match: '-5',
            feedback: '(−5, −2) is a 180° rotation; a 90° turn swaps the magnitudes 5 and 2 to (−2, 5).',
          },
        ],
        hint: 'Imagine turning the L-shape (5 right, 2 up) by 90° CCW: 5 right becomes 5 up, and 2 up becomes 2 left (−2)!',
        fallbackFeedback: 'Apply (x, y) → (−y, x) to (5, 2) and enter the first coordinate.',
        successFeedback: 'Exact! (5, 2) rotates 90° CCW to (−2, 5)—and notice (5, 2)·(−2, 5) = −10 + 10 = 0 (perpendicular!).',
      },
    },
    applyIt: {
      title: 'Why SSA Fails to Guarantee Triangle Congruence',
      prompt:
        'A blueprint specifies only `∠A = 30°`, adjacent side `b = 10 cm`, and opposite side `a = 6 cm` (`SSA`: Angle-Side-Side, where the angle is NOT between the two given sides).',
      quiz: {
        prompt: 'Why is SSA NOT a valid congruence theorem for locking a unique triangle?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Because the 6 cm opposite arm can swing like a compass to intersect the base ray in two places (one acute triangle, one obtuse triangle).',
            isCorrect: true,
            feedback: 'Spot on! Since the perpendicular altitude is 10·sin(30°) = 5 cm < 6 cm < 10 cm, a 6 cm compass arc hits the base ray twice!',
          },
          {
            id: 'b',
            label: 'Because knowing two sides and an angle never provides enough measurements to build any triangle.',
            isCorrect: false,
            feedback: 'If the angle IS trapped between the two sides (SAS), it locks one unique triangle every time!',
          },
          {
            id: 'c',
            label: 'Because SSA produces similar triangles of different scale sizes rather than congruent ones.',
            isCorrect: false,
            feedback: 'AAA produces similar triangles of different sizes; SSA fixes two side lengths (10 and 6) that swing into two genuinely different shapes!',
          },
          {
            id: 'd',
            label: 'Because triangle congruence always requires knowing all three side lengths (SSS).',
            isCorrect: false,
            feedback: 'SAS and ASA both guarantee congruence while knowing only two or even one side length.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Molecular Symmetry & Chirality',
        bridgeTitle: 'Mirror-Image Molecules in Biochemistry',
        explanation: 'Enzymes distinguish left-handed from right-handed amino acids using pure 3D reflection vs. rotation geometry.',
      },
    ],
  }),
];
