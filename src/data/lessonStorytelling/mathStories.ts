import type { LessonNarrativeRegistry } from './types';

export const MATH_LESSON_STORIES: LessonNarrativeRegistry = {
  // =========================================================================
  // M1: Number Sense, Ratios & Proportional Thinking (7 lessons)
  // =========================================================================
  'math-c-1-1': {
    storyTitle: 'The Merchant’s Ambiguous Clay Tablet',
    storyHook:
      'Picture a warehouse scribe in ancient Babylon counting jars of olive oil onto wet clay. He presses two wedges in the hundreds slot, leaves an awkward thumb-sized gap because there are no tens, and presses five wedges for ones. Months later, another clerk squints at the dried clay: did the scribe mean 205 jars, 25 jars, or 2,005?',
    contextWhyItMatters:
      'Every price tag, odometer, and digital computer relies on positional place value, and none of it works unless we have an unmistakable symbol to guard empty columns.',
    basicsPlainLanguage:
      'In a simple tally system, writing five hundred means scratching five hundred marks. Positional numbers are far smarter: we reuse just ten symbols (0 through 9) and let a digit’s column decide whether it counts ones, tens, or hundreds. Zero does double duty—it means “none” on its own, and inside a larger number it props an empty column open so neighboring digits keep their true scale.',
    foundationalPrinciples: [
      {
        title: 'Columns Multiply a Digit’s Worth',
        explanation:
          'Every step one slot leftward multiplies a digit’s value by ten, turning the same symbol “2” into two, twenty, or two hundred.',
      },
      {
        title: 'Zero Locks Empty Slots Open',
        explanation:
          'Placing 0 inside an empty column prevents higher digits from sliding rightward and collapsing into a much smaller number.',
      },
      {
        title: 'Zero Works as an Exact Count',
        explanation:
          'Beyond guarding columns, zero represents an exact quantity of nothing—anchoring the number line and algebraic arithmetic.',
      },
    ],
    storyResolution:
      'Once Indian and Babylonian thinkers gave that empty gap its own crisp symbol—0—no clerk ever confused 205 jars with 25 again, and ten simple digits became enough to write every whole number in the universe.',
  },
  'math-m1-2': {
    storyTitle: 'Two Carpenters Arguing Over Half Plus a Third',
    storyHook:
      'Two cabinetmakers try to splice a half-meter oak trim onto a third-meter walnut trim. An apprentice glances at 1/2 + 1/3, adds tops and bottoms to get 2/5, and announces the combined trim is shorter than the half-meter piece they started with! One look at the workbench proves adding denominators breaks physical reality.',
    contextWhyItMatters:
      'From musical time signatures and machinist gauges to algebraic fractions in calculus, you can only add or compare quantities when they share the exact same unit size.',
    basicsPlainLanguage:
      'A fraction a/b is an exact address on the number line: slice the unit interval from 0 to 1 into b equal steps, then walk a steps from 0. Halves and thirds have different step sizes, so you cannot count them together until you subdivide each half into 3 sixths (3/6) and each third into 2 sixths (2/6)—revealing 5 uniform sixth-sized steps (5/6).',
    foundationalPrinciples: [
      {
        title: 'Denominators Name the Unit Step',
        explanation:
          'The bottom number tells how fine the ruler marks are, while the top number counts how many of those equal marks you travel.',
      },
      {
        title: 'Equivalent Cuts Preserve Location',
        explanation:
          'Multiplying numerator and denominator by the same nonzero integer subdivides the ruler finer without moving the point on the line.',
      },
      {
        title: 'Addition Demands Matching Units',
        explanation:
          'Just as 1 meter plus 1 centimeter is 101 centimeters rather than 2 of anything, fractions add cleanly once converted to a common denominator.',
      },
    ],
    storyResolution:
      'Marking sixth-meter ticks along both trims turns 1/2 + 1/3 into 3/6 + 2/6 = 5/6 meter—visibly longer than a half-meter and safely short of a full meter.',
  },
  'math-m1-3': {
    storyTitle: 'Why Dividing by One-Half Makes the Answer Bigger',
    storyHook:
      'A marathon aid station has 6 liters of electrolyte drink and pours 1/2-liter cups for runners. When a volunteer types 6 ÷ 0.5 into a calculator and sees 12, someone protests: “Wait—doesn’t dividing always shrink a number?” Handing out twelve real half-liter cups settles the mystery on the spot.',
    contextWhyItMatters:
      'Scaling by fractional factors and dividing by rates underpins physics unit conversions, recipe scaling, map projections, and rational algebra.',
    basicsPlainLanguage:
      'Multiplying fractions (a/b) × (c/d) finds a part of a part—like shading a rows out of b and c columns out of d on a unit square to get ac shaded tiles out of bd total tiles. Dividing X ÷ (c/d) asks a measurement question: “How many c/d-sized scoops fit inside X?” Since d unit scoops of size 1/d fit in every whole, dividing by c/d is identical to multiplying by its reciprocal d/c.',
    foundationalPrinciples: [
      {
        title: 'Fraction Multiplication Overlaps Grids',
        explanation:
          'Taking a/b of c/d partitions a 1×1 square into b·d equal rectangles and selects an a×c block, giving ac/(bd).',
      },
      {
        title: 'Division Counts Fitting Copies',
        explanation:
          'Asking for 6 ÷ (1/2) asks how many half-units fit inside 6 wholes—smaller scoops naturally produce a larger count of servings.',
      },
      {
        title: 'Reciprocals Invert Multiplicative Scale',
        explanation:
          'Every nonzero fraction c/d pairs with d/c so their product equals 1, turning every division into multiplication by the reciprocal.',
      },
    ],
    storyResolution:
      'Each liter holds two half-liter cups, so 6 liters hold 6 × 2 = 12 cups—making “invert and multiply” visual common sense rather than a blind rule.',
  },
  'math-m1-4': {
    storyTitle: 'When Adding Two Extra Scoops Ruins the Paint Color',
    storyHook:
      'A muralist mixes her signature cobalt paint using 3 parts blue pigment to 2 parts white base. Wanting a bigger batch, her helper adds 2 extra scoops to each can—making 5 blue and 4 white—and wonders why the wall dries noticeably paler than yesterday’s coat.',
    contextWhyItMatters:
      'Mixing paint, reading map scales, doubling recipes, comparing unit prices, and sizing bicycle gears all stay true only when both quantities multiply together—not when you add a fixed amount.',
    basicsPlainLanguage:
      'Adding the same fixed amount to both ingredients shifts their balance and changes the result. Scaling proportionally multiplies both quantities by the exact same factor (like ×2, ×3, or ×4), keeping the ratio—and the exact shade—identical at any batch size. Dividing one quantity by the other gives the unit rate (how much of the first goes with every 1 unit of the second), letting you compare batches, speeds, or deals at a glance.',
    foundationalPrinciples: [
      {
        title: 'Proportions Scale by Multiplication',
        explanation:
          'Doubling or tripling every ingredient together preserves exact balance, whereas adding equal amounts shifts the ratio toward 1 : 1.',
      },
      {
        title: 'Unit Rates Standardize Comparisons',
        explanation:
          'Dividing cost per gram or kilometers per hour reduces different package sizes to one shared per-unit benchmark.',
      },
      {
        title: 'Proportional Graphs Pierce the Origin',
        explanation:
          'Because zero input yields zero output and every step rises by constant k, y = kx always forms a straight line through (0, 0).',
      },
    ],
    storyResolution:
      'Scaling 3 : 2 by ×2 takes 6 blue and 4 white—not 5 and 4—keeping the 1.5-to-1 blue-to-white ratio and exact cobalt shade identical across the entire mural.',
  },
  'math-m1-5': {
    storyTitle: 'The Storefront “20% Markup, Then 20% Off” Illusion',
    storyHook:
      'A bicycle shop raises a $100 helmet by 20% before summer, then slaps a bright “20% OFF!” sticker on it in August. Customers assume the price is right back at $100—until the register rings up $96 and the shop owner wonders where the missing four dollars went.',
    contextWhyItMatters:
      'Stock market drawdowns, sales tax, inflation, and medical risk reductions routinely fool people who add and subtract percentages instead of multiplying scale factors.',
    basicsPlainLanguage:
      '“Percent” literally means “per hundred,” turning every percentage change into a clean decimal multiplier: +20% multiplies by 1.20, while −20% multiplies by 0.80. Because the second percentage acts on the new, larger $120 base rather than the original $100 base, 20% of $120 removes $24—leaving $100 × 1.20 × 0.80 = $96.',
    foundationalPrinciples: [
      {
        title: 'A Percent Depends on Its Starting Amount',
        explanation:
          '20% is never a fixed dollar amount on its own: 20% of $100 is $20, while 20% of $120 is $24. Always ask, “Percent of what?”',
      },
      {
        title: 'Turn Percent Changes Into Multipliers',
        explanation:
          'Going up 20% keeps 100% and adds 20% (120%, so multiply by 1.20). Going down 20% leaves 80% (multiply by 0.80). Apply two changes in a row by multiplying them together.',
      },
      {
        title: 'Up Then Down by the Same Percent Ends Lower',
        explanation:
          'After a $100 helmet rises 20% to $120, the 20% discount cuts from the bigger $120 price (−$24 instead of −$20), leaving $96. In multiplier form, 1.20 × 0.80 = 0.96—always less than 1.',
      },
    ],
    storyResolution:
      'The missing $4 comes directly from what the 20% discount cuts: it takes 20% off the original $100 (−$20, canceling the markup) and 20% off the $20 markup itself (−$4), leaving $96—which is why equal up-and-down percents always leave less than 100%.',
  },
  'math-m1-6': {
    storyTitle: 'Rewinding a Draining Tank on Film',
    storyHook:
      'Suppose water drains out of a reservoir at −3 liters per minute, and you film the gauge for 4 minutes. Playing the video forward shows a 12-liter loss—but what happens when you run that footage backward in time (−4 minutes)? On screen, the water level climbs steadily upward by +12 liters!',
    contextWhyItMatters:
      'Without negative numbers, you would need separate formulas every time direction flips—moving backward, going below sea level, or owing money. Signed numbers let one single rule handle gains and losses, opposite velocities, and positive or negative charge automatically.',
    basicsPlainLanguage:
      'Think of positive numbers as arrows pointing right from 0 and negative numbers as arrows pointing left. Multiplying by −1 flips any arrow 180° across zero to its exact opposite. Flipping once lands on the negative side, so flipping a negative arrow a second time—(−1) × (−1)—rotates 180° + 180° = 360° right back to +1, keeping the distributive law unbroken.',
    foundationalPrinciples: [
      {
        title: 'Negation Flips Direction Across Zero',
        explanation:
          'Putting a minus sign in front of any number reflects its position symmetrically across 0 without changing its distance |x|.',
      },
      {
        title: 'Subtraction Adds the Opposite Arrow',
        explanation:
          'Rewriting a − b as a + (−b) turns every subtraction problem into vector-style arrow addition on the number line.',
      },
      {
        title: 'Double Reflections Restore Positivity',
        explanation:
          'Both two 180° number-line flips and the distributive law (−a)(b + (−b)) = 0 require negative times negative to equal positive.',
      },
    ],
    storyResolution:
      'Reversing a loss (−4 minutes × −3 L/min = +12 L) matches both physical common sense on rewound film and the ironclad symmetry of algebra.',
  },
  'math-m1-7': {
    storyTitle: 'Weighing a Planet and an Atom on the Same Page',
    storyHook:
      'An astrophysicist writes Earth’s mass next to the mass of a single hydrogen atom. Written out normally, one number trails twenty-four zeros while the other hides behind twenty-six decimal zeros—one misplaced zero ruins the entire orbital calculation.',
    contextWhyItMatters:
      'Prime factorizations, exponent laws, and scientific notation form the compact language of number sense, astronomy, chemistry, cryptography, and order-of-magnitude estimation.',
    basicsPlainLanguage:
      'Picture arranging square tiles into neat, equal rows with none left over. A composite number like 18 folds into three different rectangles (1 × 18, 2 × 9, and 3 × 6), whereas a prime number like 19 refuses every multi-row grid and only fits in one single row (1 × 19)—making primes the unbreakable building blocks that multiply into every whole number (like 18 = 2 × 3²). Exponents count repeated multiplication of those factors (aᵐ · aⁿ = aᵐ⁺ⁿ), stepping backward by division forces a⁰ = 1 and a⁻ⁿ = 1/aⁿ, and powers of ten (a × 10ⁿ) pack giant or microscopic scales onto a single line.',
    foundationalPrinciples: [
      {
        title: 'Prime & Composite Factor Rectangles',
        explanation:
          'Composite numbers arrange into multiple complete rows × columns rectangles, while prime numbers only form a single 1 × n row and uniquely build every integer above 1.',
      },
      {
        title: 'Exponent Laws Count Multiplicative Factors',
        explanation:
          'Multiplying same-base powers adds exponents (aᵐ·aⁿ = aᵐ⁺ⁿ), dividing subtracts them, and stepping down past a¹ naturally reveals a⁰ = 1.',
      },
      {
        title: 'Scientific Scale Separates Precision and Size',
        explanation:
          'Writing a × 10ⁿ keeps significant digits in 1 ≤ a < 10 while the integer exponent n tracks orders of magnitude cleanly.',
      },
    ],
    storyResolution:
      'Writing 5.97 × 10²⁴ kg beside 1.67 × 10⁻²⁷ kg lets the scientist divide Earth’s mass by a hydrogen atom’s mass in two seconds by subtracting exponents: 24 − (−27) = 51 orders of magnitude!',
  },

  // =========================================================================
  // M2: Algebra & Linear Relationships (8 lessons)
  // =========================================================================
  'math-m2-1': {
    storyTitle: 'Counting the 100th Café Table—and Why Descartes Put Motion on a Graph',
    storyHook:
      'A café pushes square tables end-to-end into one long banquet row (1 table seats 4, 2 seat 6, 3 seat 8)—while centuries earlier, ancient Greek geometers stared at rolling stones and flying arrows, rich in frozen circles and triangles yet lacking any axis for flowing time until René Descartes united algebra with XY coordinates.',
    contextWhyItMatters:
      'Variables turn repetitive arithmetic into reusable rules, and Descartes’ XY graphs let science plot changing motion across time—where how steep a line climbs (its slope) reveals real-world rates like speed at a single glance.',
    basicsPlainLanguage:
      'A variable like x or t is simply a labeled input slot in a rule such as y = 2x + 2 or d = 3t. To see the whole rule at once, René Descartes drew a horizontal x-axis (your input, such as tables or elapsed seconds) crossing a vertical y-axis (your output, such as chairs or distance traveled) at (0, 0). Plotting (x, y) pairs turns static Greek geometry into a living picture where a flat line means standing still, a steeper straight line means faster steady speed, and a line curving steeper every second reveals acceleration!',
    foundationalPrinciples: [
      {
        title: 'Variables Generalize Infinite Tables',
        explanation:
          'Replacing a single case with a letter x or t captures infinitely many inputs inside one compact, verifiable rule.',
      },
      {
        title: 'Descartes’ XY Axes Give Time a Home',
        explanation:
          'Unlike frozen ancient Greek shapes, placing inputs or seconds on the horizontal axis and outputs or distance on the vertical axis turns change into a visible curve.',
      },
      {
        title: 'Steepness (Slope) Represents Rate and Speed',
        explanation:
          'On a Distance-vs-Time XY graph, vertical rise divided by horizontal run measures exact speed—so steeper lines mean faster motion and curving lines mean changing speed.',
      },
    ],
    storyResolution:
      'Plugging x = 100 into y = 2x + 2 predicts 202 chairs in two seconds—and Descartes’ coordinate plane turns that exact same steepness idea into the language of motion across physics.',
  },
  'math-m2-2': {
    storyTitle: 'The Mental-Math Shortcut Behind Multiplying 7 × 98 in Two Seconds',
    storyHook:
      'At a hardware counter, a carpenter buys 7 cedar planks at $98 each. Before the clerk finishes typing on the register, she calmly lays down $686—having thought “7 times 100 is 700, minus 7 times 2 is 14.” That everyday mental trick is the engine of all algebraic simplification.',
    contextWhyItMatters:
      'The distributive law a(b + c) = ab + ac is the single bridge connecting multiplication and addition—powering factoring, combining like terms, and polynomial algebra.',
    basicsPlainLanguage:
      'Picture a rectangle of height a split into two widths b and c. Its total area a(b + c) must equal the left sub-rectangle ab plus the right sub-rectangle ac. Running that picture forward expands parentheses—including negative multipliers that flip every inner sign—while running it backward factors out common multipliers and combines like terms such as 3x + 5x = (3 + 5)x = 8x.',
    foundationalPrinciples: [
      {
        title: 'Split Rectangles Prove Distribution',
        explanation:
          'Partitioning one width into b + c shows visually why multiplying the sum equals summing the individual products ab + ac.',
      },
      {
        title: 'Like Terms Share Identical Units',
        explanation:
          'Combining 3x + 5x = 8x uses reverse distribution, whereas 3x and 5x² represent lengths and areas that cannot merge into one term.',
      },
      {
        title: 'Subtracting Groups Flips Every Term',
        explanation:
          'Treating −(2x − 5) as (−1)(2x) + (−1)(−5) = −2x + 5 eliminates the #1 sign error in high-school and college algebra.',
      },
    ],
    storyResolution:
      'Writing 7(100 − 2) = 700 − 14 = 686 uses the exact same area law that simplifies 7(x − 2) = 7x − 14 across every equation in science.',
  },
  'math-m2-3': {
    storyTitle: 'The Apothecary’s Mystery Brass Weight',
    storyHook:
      'On an old brass two-pan balance scale, three identical mystery weights plus 4 grams of sand sit on the left pan, perfectly level with 19 grams of standard brass on the right. How do you uncover one mystery weight without ever letting the beam tip?',
    contextWhyItMatters:
      'Solving an equation is the art of isolating an unknown quantity—whether solving F = ma for acceleration, pricing a loan, or calibrating a sensor.',
    basicsPlainLanguage:
      'An equals sign (=) is not a button meaning “write the answer next”—it declares that both expressions weigh the exact same amount. Sweeping 4 grams off both pans keeps the scale level (3x = 15), and dividing both sides into 3 equal groups isolates x = 5. By undoing operations in reverse order and plugging x = 5 back in to check 3(5) + 4 = 19, you can verify every solution yourself.',
    foundationalPrinciples: [
      {
        title: 'Symmetric Actions Preserve Balance',
        explanation:
          'Adding, subtracting, multiplying, or dividing both sides by the same nonzero value produces an equivalent equation with identical solutions.',
      },
      {
        title: 'Unwrap Operations in Reverse Order',
        explanation:
          'Just like untying shoes before taking off socks, undo outer addition/subtraction before undoing multiplication on x.',
      },
      {
        title: 'Substitution Proves Certainty',
        explanation:
          'Algebra never asks for blind trust—plugging your candidate root back into the original left and right sides confirms equality directly.',
      },
    ],
    storyResolution:
      'Removing 4 grams from each pan and splitting into thirds reveals each mystery weight is 5 grams—al-Khwarizmi’s ninth-century *al-jabr* (“restoration and balancing”) in action.',
  },
  'math-m2-4': {
    storyTitle: 'Membership Card vs. Pay-Per-Visit: When Does It Pay Off?',
    storyHook:
      'A climbing gym offers two deals: Plan A charges $40 up front plus $8 per climb, while Plan B charges $0 up front and $13 per climb. For one afternoon Plan B clearly wins, and for fifty visits Plan A wins—so on which exact visit do both plans cost the same dollar amount?',
    contextWhyItMatters:
      'Comparing two competing rates—electric vs. gas cars, solar panels vs. grid power, two algorithms—always produces an equation with the variable on both sides.',
    basicsPlainLanguage:
      'Setting the two cost formulas equal gives 40 + 8x = 13x. Subtracting 8x from both sides collects every x term onto one pan: 40 = 5x, so x = 8 climbs. Even better, algebra diagnoses impossible or universal cases automatically: if x cancels out leaving 5 = 12, two parallel plans never meet; if it leaves 12 = 12, both plans are secretly identical everywhere.',
    foundationalPrinciples: [
      {
        title: 'Collect Variable Terms on One Side',
        explanation:
          'Subtracting the smaller rate term from both sides gathers the net rate gap (13 − 8 = 5 dollars per visit) against the initial head start.',
      },
      {
        title: 'Translate Prose Into Starting Fee Plus Rate',
        explanation:
          'Separating one-time constants from per-unit rates turns messy word problems into clean linear expressions.',
      },
      {
        title: 'Degenerate Equations Reveal Geometry',
        explanation:
          'Landing on a false statement like 0 = 7 proves no solution exists (parallel lines), while 0 = 0 proves infinitely many solutions.',
      },
    ],
    storyResolution:
      'Each visit on Plan A saves $5 compared to Plan B, so it takes 40 ÷ 5 = 8 visits to earn back the $40 membership fee—making Visit 9 pure savings.',
  },
  'math-m2-5': {
    storyTitle: 'The Cargo Elevator’s Strict Safety Ceiling—and the Sign-Flip Trap',
    storyHook:
      'A freight elevator is rated for at most 1,000 kg. Once a 160 kg operator rolls a pallet jack aboard, how many 35 kg crates can join safely? Unlike an equation with a single answer, reality allows an entire safe range—and hiding inside negative rates is a famous sign-flip trap.',
    contextWhyItMatters:
      'Engineering tolerances, budget caps, battery thresholds, and optimization constraints are almost always inequalities (<, ≤, >, ≥) rather than single-point equalities.',
    basicsPlainLanguage:
      'Solving 160 + 35n ≤ 1000 works just like an equation as long as you add, subtract, or divide by positive numbers, giving an entire shaded ray of solutions n ≤ 24. Why must multiplying or dividing by a negative number flip < into >? Look at 2 < 5 on a number line: multiplying both by −1 reflects them across zero to −2 and −5, reversing left-to-right order into −2 > −5!',
    foundationalPrinciples: [
      {
        title: 'Solutions Span Intervals, Not Single Dots',
        explanation:
          'An inequality marks a boundary point (open circle for <, closed dot for ≤) and shades every valid value along a ray.',
      },
      {
        title: 'Positive Operations Preserve Order',
        explanation:
          'Shifting both points equally or stretching by a positive factor keeps whichever number started farther right still farther right.',
      },
      {
        title: 'Negative Multipliers Mirror the Number Line',
        explanation:
          'Multiplying by a negative reflects the entire number line across zero, reversing which point sits to the right and flipping the sign.',
      },
    ],
    storyResolution:
      'Up to 24 crates ride safely, and picturing a mirror reflection across zero ensures you never forget why −2x < 10 becomes x > −5.',
  },
  'math-m2-6': {
    storyTitle: 'Descartes’ Ceiling Fly, Ancient Greek Motion & What Steepness Means',
    storyHook:
      'For two thousand years, brilliant Greek geometers like Euclid perfected timeless circles and triangles—yet struggled to describe a speeding cart or falling stone because frozen shapes have no clock! Then René Descartes lay watching a fly crawl across his tiled bedroom ceiling and realized two numbers (x, y) could bridge geometry, algebra, and motion forever.',
    contextWhyItMatters:
      'Every Distance-vs-Time speedometer trace, financial chart, Kepler planetary graph, and calculus derivative lives on Descartes’ coordinate plane and reads real-world rates directly from slope.',
    basicsPlainLanguage:
      'An ordered pair (x, y) walks x units horizontally and y units vertically from the origin (0, 0). Between any two points on a line, steepness is measured by slope m = Δy / Δx—vertical rise divided by horizontal run. Because slope inherits units of [y-unit per x-unit], the exact same geometric steepness represents meters per second (speed) on a Distance-vs-Time graph, dollars per hour on a wage chart, or degrees per minute in a chemistry lab!',
    foundationalPrinciples: [
      {
        title: 'Coordinates Bridge Static Shapes and Flowing Change',
        explanation:
          'Assigning horizontal x to inputs (like time) and vertical y to outputs (like distance) turns dynamic motion into a single inspectable curve.',
      },
      {
        title: 'Slope Measures Rise Per Unit Run With Real Units',
        explanation:
          'Computing m = (y₂ − y₁)/(x₂ − x₁) tells how much y changes per +1 step in x—translating steepness directly into speed, unit price, or flow rate.',
      },
      {
        title: 'Four Distinct Steepness Regimes',
        explanation:
          'Lines climb forward (m > 0), descend backward (m < 0), hold still horizontally (m = 0), or stand vertically (Δx = 0, undefined slope).',
      },
    ],
    storyResolution:
      'By marrying Euclid’s geometry to algebra, Descartes gave Galileo, Kepler, and Newton the canvas where steepness became velocity and curvature became acceleration.',
  },
  'math-m2-7': {
    storyTitle: 'Four Different Masks for the Exact Same Candle',
    storyHook:
      'A 20-centimeter beeswax candle burns down smoothly at 2 centimeters per hour. One student records a table of heights, a second sketches a downward-sloping graph, and a third writes h = 20 − 2t—who captured the real physics?',
    contextWhyItMatters:
      'Scientists and data engineers constantly translate between sensor tables, plotted trends, verbal stories, and compact linear models y = mx + b.',
    basicsPlainLanguage:
      'All four views describe the exact same linear function! In slope-intercept form y = mx + b, the y-intercept b = 20 is the starting value at x = 0, and the slope m = −2 is the constant change added every time x increases by 1. In a table with equal Δx steps, constant first differences Δy immediately confirm a relationship is linear rather than curved.',
    foundationalPrinciples: [
      {
        title: 'Intercept Anchors, Slope Drives',
        explanation:
          'In y = mx + b, b pins where the graph crosses the vertical axis at x = 0, while m sets the steady tilt from there.',
      },
      {
        title: 'Constant First Differences Guarantee Linearity',
        explanation:
          'Whenever equally spaced inputs Δx produce identical output steps Δy, the data lie strictly along a straight line.',
      },
      {
        title: 'Point-Slope Starts From Any Known Measurement',
        explanation:
          'Even when x = 0 wasn’t measured, y − y₁ = m(x − x₁) builds the exact line from any observed data point and rate.',
      },
    ],
    storyResolution:
      'Reading b = 20 at t = 0, m = −2 cm/hr along the slope, and the x-intercept at t = 10 hours tells you at a glance when the candle burns out completely.',
  },
  'math-m2-8': {
    storyTitle: 'Rendezvous on Radar: Pinpointing Where Two Paths Cross',
    storyHook:
      'A rescue boat leaves harbor on one straight heading while a drifting weather buoy follows another linear current track. Air-traffic and marine radar don’t guess—they solve both equations simultaneously to find the single coordinate pair (x, y) that satisfies both rules at once.',
    contextWhyItMatters:
      'Supply-and-demand equilibrium, electrical circuit meshes, 3D computer graphics, and university linear algebra all generalize systems of linear equations.',
    basicsPlainLanguage:
      'Each linear equation draws a line of infinitely many (x, y) pairs that make its rule true. Where two lines cross, that single intersection point makes BOTH equations true simultaneously! Algebraically, you can find it by substitution (plugging y = … from one equation into the other) or elimination (scaling and adding equations so one variable vanishes cleanly).',
    foundationalPrinciples: [
      {
        title: 'Intersections Satisfy Every Constraint Together',
        explanation:
          'A system’s solution (x, y) is the geometric crossing point that lands on Line 1 and Line 2 at the exact same time.',
      },
      {
        title: 'Substitution and Elimination Collapse One Unknown',
        explanation:
          'Reducing two equations in two unknowns down to one equation in one unknown unlocks exact coordinates without graph-reading guesswork.',
      },
      {
        title: 'Three Geometric Destinies',
        explanation:
          'Two lines in a plane cross once (different slopes), never cross (parallel, same m, different b), or overlap everywhere (identical line).',
      },
    ],
    storyResolution:
      'Solving the two equations algebraically pinpoints the exact intersection down to the millimeter—laying the foundation for matrix systems Ax = b in university math.',
  },

  // =========================================================================
  // M3: Geometry & Spatial Reasoning (8 lessons)
  // =========================================================================
  'math-m3-1': {
    storyTitle: 'Tearing Off Three Paper Corners to Prove a 2,300-Year-Old Theorem',
    storyHook:
      'Draw any triangle you like—skinny, wide, or lopsided—snip off its three paper corners, and slide their tips together. Every single time, they snap into a dead-straight 180° line! Measuring with a plastic protractor could be off by 0.1°, so how did Euclid prove it is *exactly* 180° forever?',
    contextWhyItMatters:
      'Parallel-line angle invariants power architectural trusses, optical ray tracing, surveying triangulation, and deductive mathematical proof.',
    basicsPlainLanguage:
      'When two lines cross, opposite “vertical” angles share the same 180° supplement and must be equal. Slide a straight line parallel to a triangle’s base right through its top peak: alternate interior Z-angles copy the left and right base angles cleanly up alongside the peak angle, assembling all three corners along one exact 180° straight line!',
    foundationalPrinciples: [
      {
        title: 'Vertical Angles Share a Common Supplement',
        explanation:
          'Crossing lines form linear pairs summing to 180°, forcing opposite angles across the vertex to match identically.',
      },
      {
        title: 'Parallel Transversals Transport Angles Intact',
        explanation:
          'Cutting two parallel lines with one transversal copies corresponding and alternate interior angles without distortion.',
      },
      {
        title: 'Auxiliary Parallel Lines Unlock 180°',
        explanation:
          'Drawing one parallel line through a triangle’s apex gathers α + β + γ into a single straight angle—and extends to (n − 2)·180° for n-gons.',
      },
    ],
    storyResolution:
      'One parallel helper line turns a neat paper-tearing party trick into an airtight logical certainty true for every flat triangle in the cosmos.',
  },
  'math-m3-2': {
    storyTitle: 'Queen Dido’s Fence: Squeezing Maximum Land From Fixed Rope',
    storyHook:
      'Suppose you have 24 meters of garden fencing to enclose a rectangular vegetable bed. A long, skinny 1 m × 11 m strip uses all 24 meters yet holds only 11 square meters of soil—while reshaping that exact same fence into a 6 m × 6 m square more than triples your harvest to 36 square meters!',
    contextWhyItMatters:
      'Dissection invariance explains every area formula from triangles to calculus integrals, while perimeter-versus-area optimization shapes architecture and biology.',
    basicsPlainLanguage:
      'Area counts how many 1×1 unit squares tile a flat surface, whereas perimeter measures boundary fence length. Snipping the overhanging wedge off any slanted parallelogram and sliding it to the opposite side builds a rectangle of the exact same base b and perpendicular height h (A = bh), and splitting any parallelogram diagonally proves every triangle has area ½bh.',
    foundationalPrinciples: [
      {
        title: 'Cut-and-Rearrange Preserves Total Area',
        explanation:
          'Shearing a parallelogram or splitting it into two congruent triangles derives A = bh and A = ½bh from simple rectangles.',
      },
      {
        title: 'Height Must Stand Perpendicular to Base',
        explanation:
          'Tilting a stack of playing cards lengthens its slanted edge without adding paper—only perpendicular altitude h governs area.',
      },
      {
        title: 'Symmetry Maximizes Enclosed Area',
        explanation:
          'Among rectangles of fixed perimeter P, writing width 6 − d and length 6 + d gives area 36 − d², peaking uniquely at the square d = 0.',
      },
    ],
    storyResolution:
      'Perimeter and area vary independently, and balancing dimensions symmetrically squeezes the largest possible interior inside a fixed boundary.',
  },
  'math-m3-3': {
    storyTitle: 'Slicing a Pizza Into Wedges to Turn a Circle Into a Rectangle',
    storyHook:
      'Wrap a string around a soup can, a bicycle wheel, and the Moon’s equator: divide circumference by diameter and the exact same mysterious ratio 3.14159… appears every time. Even wilder—how can a curvy circle with zero straight edges have an exact area formula built out of straight lines?',
    contextWhyItMatters:
      'Circles and π show up everywhere—not just in wheels, gears, and lenses, but in waves, normal bell curves, and planetary orbits.',
    basicsPlainLanguage:
      'By definition, π = C / d, so every circle’s circumference is C = 2πr. Now slice a filled circle into many thin pie wedges and alternate them point-up, point-down like interlocking teeth: as the slices grow thinner, the bumpy top and bottom flatten into a crisp rectangle of height r and width equal to half the circumference (πr), revealing A = r · (πr) = πr²!',
    foundationalPrinciples: [
      {
        title: 'All Circles Are Geometrically Similar',
        explanation:
          'Scaling a circle’s radius by k scales its circumference by k too, locking C / (2r) = π to one universal constant.',
      },
      {
        title: 'Interlocking Sectors Unroll Into r by πr',
        explanation:
          'Rearranging thin sectors trades curved rim arcs for a rectangle of altitude r and base ½C = πr—Archimedes’ preview of integral calculus.',
      },
      {
        title: 'Sectors Scale Linearly With Central Angle',
        explanation:
          'Arc length and pie-slice area simply multiply the full circle’s 2πr and πr² by the fraction θ/360° of a full turn.',
      },
    ],
    storyResolution:
      'Archimedes trapped π between 96-sided polygons and proved that circumference and area share the exact same constant—bridging geometry and limits.',
  },
  'math-m3-3b': {
    storyTitle: '240 BCE in Alexandria: One Shadowless Well and an Impossible Question',
    storyHook:
      'It is noon on the summer solstice around 240 BCE. You are Eratosthenes, chief librarian of Alexandria—a world with no satellites, no telescopes, and no ship that has ever circled the oceans. A traveler’s papyrus scroll reports a strange sight 800 kilometers south in Syene: at exact solstice noon, sunlight shines straight to the bottom of a deep vertical well with zero wall shadow. You step into Alexandria’s courtyard at that exact same noon—and your vertical obelisk casts a sharp 7.2° shadow!',
    contextWhyItMatters:
      'Spherical arc proportion turns local angular measurements and overland distances into planetary geodesy, GPS coordinates, and exoplanet surveying.',
    basicsPlainLanguage:
      'You cannot tunnel to Earth’s molten center with a giant protractor, nor walk a tape measure across unexplored oceans. All you have on your desk are two geometric tools you just mastered: parallel sunbeams arriving from a distant Sun (M3.1) and the rule that any arc along a circle occupies the exact same fraction of total circumference as its central angle occupies of 360° (M3.3), plus Egypt’s royal distance pacers (*bematists*) who have counted the exact steps along the Nile between Syene and Alexandria.',
    foundationalPrinciples: [
      {
        title: 'Parallel Sunbeams Copy Surface Shadows to Earth’s Core',
        explanation:
          'Extending an upright obelisk radially down to Earth’s center forms a transversal across parallel solar rays, matching the surface shadow angle to central angle Δθ.',
      },
      {
        title: 'Spherical Arc Proportion Δθ / 360° = s / C',
        explanation:
          'On any sphere, the overland meridian arc s between two latitudes is the exact same fraction of full circumference C as Δθ is of 360°.',
      },
      {
        title: 'A Third Meridian City Refutes Flat-Earth Rivals',
        explanation:
          'Two cities alone could mimic a flat plane under a close lamp-Sun, whereas a third city checks whether shadow angle Δθ grows linearly with arc s (sphere) or nonlinearly as arctan(s / H) (flat plane).',
      },
    ],
    storyResolution:
      'Recognizing 7.2° as 1/50 of a full 360° circle let Eratosthenes multiply Egypt’s 800-kilometer paced Nile road by 50—landing at 40,000 km, within 0.02% of Earth’s true meridional circumference!',
  },
  'math-m3-4': {
    storyTitle: 'Why a 10× Giant Ant Would Collapse Under Its Own Legs',
    storyHook:
      'Movie monsters routinely scale an ordinary ant or ape up by 10× in every dimension and show it leaping effortlessly over buildings. Galileo realized in 1638 why nature forbids it: scaling height by 10× makes bones 100× stronger in cross-section, yet makes the creature 1,000× heavier!',
    contextWhyItMatters:
      'The Square–Cube Law governs elephant vs. mouse metabolism, spacecraft heat shields, parachute sizing, nanoparticle catalysis, and structural engineering.',
    basicsPlainLanguage:
      'Stacking cross-sectional layers gives prism and cylinder volume V = B·h, while cones and pyramids fill exactly ⅓ of their enclosing box (V = ⅓Bh). Whenever you scale every length of a 3D object by factor k, every surface or cross-sectional area multiplies by k² (two dimensions), whereas volume and mass multiply by k³ (three dimensions).',
    foundationalPrinciples: [
      {
        title: 'Extruded Cross-Sections Stack Into Volume',
        explanation:
          'Sweeping a base of area B straight upward through height h packs B·h unit cubes—and tapering to an apex takes exactly ⅓Bh.',
      },
      {
        title: 'Areas Scale as k², Volumes Scale as k³',
        explanation:
          'Doubling every edge (k = 2) requires 4× the paint for surface area but holds 8× the liquid volume and weight.',
      },
      {
        title: 'Surface-to-Volume Ratios Drive Biology and Heat',
        explanation:
          'Tiny cells and crushed ice have huge surface area per unit volume (∝ 1/k), accelerating heat transfer and diffusion.',
      },
    ],
    storyResolution:
      'Because mass grows as k³ = 1,000 while leg cross-sectional strength grows only as k² = 100, elephants need thick pillar legs while ants walk on spindly straws.',
  },
  'math-m3-5': {
    storyTitle: 'Measuring the Great Pyramid With Nothing But a Walking Stick',
    storyHook:
      'Six centuries before our era, Thales of Miletus stood in the Egyptian desert beside the towering Great Pyramid—impossible to climb straight through its stone core to drop a plumb line. Yet using only his wooden staff and two shadows on the sand, he announced the pyramid’s height to stunned priests.',
    contextWhyItMatters:
      'Geometric similarity powers smartphone camera optics, blueprint scaling, astronomical parallax, and every trigonometric ratio you will meet in Module 6.',
    basicsPlainLanguage:
      'Two figures are *similar* when one is an exact uniform zoom of the other: every matching angle stays identical while every matching side scales by the same factor k. Because sunlight arrives in parallel rays, the ground, upright object, and sunbeam form two right triangles with matching angles (AA similarity)—so Pyramid Height / Pyramid Shadow = Stick Height / Stick Shadow!',
    foundationalPrinciples: [
      {
        title: 'Two Matching Angles Lock Triangle Shape',
        explanation:
          'Since triangle angles sum to 180°, matching just two angles (AA) forces the third angle—and all side ratios—to match.',
      },
      {
        title: 'Corresponding Sides Share One Scale Factor',
        explanation:
          'Whether comparing between triangles or internal height-to-shadow ratios, proportional scaling isolates inaccessible distances cleanly.',
      },
      {
        title: 'Similarity Explains Why Trigonometry Exists',
        explanation:
          'Every 30°–60°–90° triangle is similar to every other one, guaranteeing its opposite-to-hypotenuse ratio is 1/2 at every scale.',
      },
    ],
    storyResolution:
      'Parallel sunbeams turned the desert floor into a proportional calculator—proving geometry can measure stars and monuments you can never touch.',
  },
  'math-m3-6': {
    storyTitle: 'Egyptian Rope-Stretchers and How Twelve Knots Build a Perfect Corner',
    storyHook:
      'Before laser levels existed, ancient builders tied 12 equally spaced knots along a closed loop of rope and staked pegs at spacing 3, 4, and 5. Pulling the rope taut snapped the corner into an unmistakable 90° right angle—why do 3² + 4² = 5² lock perpendicularity forever?',
    contextWhyItMatters:
      'The Pythagorean theorem is the distance engine of our world—powering GPS coordinates, 3D video-game physics, vector magnitudes, and Einstein’s spacetime.',
    basicsPlainLanguage:
      'Pack four copies of a right triangle (legs a, b; hypotenuse c) inside a big (a + b) × (a + b) square in two ways: tilted around the rim they frame an empty c² square; slid into two rectangles they leave empty squares a² and b². Same box, same four triangles—so a² + b² = c²! On a coordinate grid, horizontal leg Δx and vertical leg Δy immediately give distance d = √((x₂ − x₁)² + (y₂ − y₁)²).',
    foundationalPrinciples: [
      {
        title: 'Rearrangement Proves a² + b² = c² Visually',
        explanation:
          'Subtracting four identical ½ab triangles from an (a + b)² square leaves c² in one layout and a² + b² in the other.',
      },
      {
        title: 'The Converse Certifies True Right Angles',
        explanation:
          'Whenever three side lengths satisfy a² + b² = c², the angle opposite c is guaranteed to be an exact 90° corner.',
      },
      {
        title: 'Coordinate Distance Is Hidden Pythagoras',
        explanation:
          'Any slanted segment between (x₁, y₁) and (x₂, y₂) is the hypotenuse of a right triangle with legs |Δx| and |Δy|.',
      },
    ],
    storyResolution:
      'Because 9 + 16 = 25, that 12-knot rope forms a rigid 3-4-5 right triangle—and stretching the same idea to coordinates measures distance in any dimension.',
  },
  'math-m3-7': {
    storyTitle: 'Why Your Left Glove Refuses to Fit Your Right Hand',
    storyHook:
      'Lose your right winter glove in the snow and try sliding your left glove onto your right hand: the fabric lengths and angles match to the millimeter, yet the thumb points backward unless you turn the glove inside out! Why can’t sliding or spinning in flat space ever turn a left footprint into a right one?',
    contextWhyItMatters:
      'Rigid motions (translations, rotations, reflections) define congruence in geometry, crystal symmetry in chemistry, robot kinematics, and conservation laws in physics.',
    basicsPlainLanguage:
      'A *rigid transformation* (isometry) moves every point while preserving all distances and angles—defining geometric *congruence* without memorizing isolated rules. Translations slide every point by vector (Δx, Δy), rotations spin around a center preserving clockwise/counterclockwise orientation, and reflections flip across a mirror line—reversing orientation just like left and right hands!',
    foundationalPrinciples: [
      {
        title: 'Isometries Define Congruence Dynamically',
        explanation:
          'Two shapes are congruent if and only if a chain of translations, rotations, and reflections maps one exactly onto the other.',
      },
      {
        title: 'Coordinate Rules Encode Exact Motions',
        explanation:
          'Reflecting across the y-axis maps (x, y) → (−x, y), while a 90° counterclockwise turn around the origin maps (x, y) → (−y, x).',
      },
      {
        title: 'Reflections Flip Handedness (Orientation)',
        explanation:
          'Slides and spins preserve vertex order, whereas a single mirror reflection reverses clockwise into counterclockwise.',
      },
    ],
    storyResolution:
      'Left and right gloves are reflection-congruent (chiral)—identical in every length and angle, yet separated by a mirror flip that no pure rotation in space can undo.',
  },

  // =========================================================================
  // M4: Functions, Quadratics & Polynomials (8 lessons)
  // =========================================================================
  'math-m4-1': {
    storyTitle: 'The Broken Vending Machine That Dispenses Two Snacks for One Button',
    storyHook:
      'Press button B4 on a reliable vending machine and you know with 100% certainty that pretzels will drop—even if button B5 also holds pretzels. Now imagine pressing B4 and getting pretzels on Tuesday but cold soup on Wednesday with no change inside. That unpredictability breaks the single golden rule of mathematical functions.',
    contextWhyItMatters:
      'Functions f(x) are the central object of modern mathematics, programming, and physics—guaranteeing deterministic outputs and defining valid input domains.',
    basicsPlainLanguage:
      'A *function* assigns each allowed input x in its *domain* to **exactly one** output f(x) in its *range*. Note that f(x) reads “f of x” (output at input x, never f times x!). Graphically, a curve represents y = f(x) precisely when no vertical line x = c pierces it twice, and checking domains catches division-by-zero and negative even-root traps before they crash.',
    foundationalPrinciples: [
      {
        title: 'One Input Yields Exactly One Output',
        explanation:
          'Multiple inputs may share the same output (like y = x² at ±3), but a single input x can never split into two ambiguous outputs.',
      },
      {
        title: 'Vertical Lines Audit Graphs Instantly',
        explanation:
          'If any vertical line x = c hits a curve at two heights y₁ ≠ y₂, that relation fails to be a single-valued function of x.',
      },
      {
        title: 'Domains Guard Against Illegal Operations',
        explanation:
          'Real-valued formulas exclude denominator zeros and negative square-root radicands, defining the exact safe operating interval.',
      },
    ],
    storyResolution:
      'Once every input x maps unambiguously to one output f(x), functions can be chained, graphed, inverted, and differentiated across all of STEM.',
  },
  'math-m4-2': {
    storyTitle: 'Why Replacing x With (x − 3) Slides the Graph Right Instead of Left',
    storyHook:
      'Every algebra student gets ambushed the first time they plot y = (x − 3)²: seeing a minus sign, intuition shouts “Move left to −3!”—yet on screen the parabola’s bottom lands cleanly at +3 on the right! Why do horizontal changes inside f(x − h) always move opposite to the sign?',
    contextWhyItMatters:
      'Audio synthesizers, computer animation rigs, CAD models, and wave physics sculpt thousands of curves by shifting and scaling a handful of parent functions.',
    basicsPlainLanguage:
      'Think of x as a clock! In y = f(x) + k, you add k *outside* after computing f(x), lifting heights straight up (+k) or down (−k). In y = f(x − 3), subtracting 3 *inside* delays the input clock by 3 units: to reach the home event that used to happen at input 0, x now has to climb to +3 so (3 − 3) = 0! Multiplying by −1 reflects across an axis, and scaling stretches or compresses.',
    foundationalPrinciples: [
      {
        title: 'Outside Changes Act Directly on Height y',
        explanation:
          'Adding +k lifts every point vertically by k, and multiplying by a scales vertical distances from the x-axis by |a|.',
      },
      {
        title: 'Inside Changes Delay or Speed Up Input x',
        explanation:
          'Replacing x with (x − h) means x must equal +h to feed 0 into f, sliding the entire curve rightward when h > 0.',
      },
      {
        title: 'One Master Template Unifies Every Family',
        explanation:
          'Writing g(x) = a·f(x − h) + k transforms |x|, x², √x, eˣ, and sin(x) by the exact same geometric rules.',
      },
    ],
    storyResolution:
      'Asking “What x makes the inside equal zero?” turns the horizontal shift from a memorization trap into effortless intuition forever.',
  },
  'math-m4-3': {
    storyTitle: 'Why (x + 3)² Is Never Just x² + 9: The Missing Corner Rectangles',
    storyHook:
      'Suppose you own a square patio of side x meters and extend both its length and width by 3 meters. A hasty contractor buys x² square meters of old tile plus a tiny 3×3 = 9 square-meter patch—and runs embarrassingly short along two huge unpaved L-shaped wings!',
    contextWhyItMatters:
      'Expanding and factoring quadratics unlocks polynomial roots, projectile landing times, algebraic fractions, and completing the square.',
    basicsPlainLanguage:
      'Sketch an (x + 3) by (x + 3) area box: besides the big x² square and the 3×3 = 9 corner, there are TWO rectangular wings of area 3x and 3x, totaling x² + 6x + 9! Running that box in reverse *factors* x² + bx + c = (x + p)(x + q) by finding two numbers with product c and sum b—and then the Zero-Product Property (A·B = 0 ⇒ A = 0 or B = 0) solves the equation in one step.',
    foundationalPrinciples: [
      {
        title: '2×2 Area Boxes Expose Cross-Terms',
        explanation:
          'Multiplying (x + p)(x + q) creates four sub-rectangles—x², px, qx, and pq—explaining why squaring a sum always produces 2px.',
      },
      {
        title: 'Sum-and-Product Unlocks Factoring',
        explanation:
          'Matching p + q = b and p·q = c reverses expansion, while (a − b)(a + b) = a² − b² cancels cross-terms cleanly by symmetry.',
      },
      {
        title: 'Only Zero Has the Zero-Product Superpower',
        explanation:
          'Knowing A·B = 12 leaves infinitely many pairs, whereas A·B = 0 guarantees at least one factor equals zero—provided one side is 0 first!',
      },
    ],
    storyResolution:
      'Drawing that four-pane window makes forgetting the 6x middle term visually impossible and turns factoring into a crisp geometric puzzle.',
  },
  'math-m4-4': {
    storyTitle: 'Galileo’s Cannonball Arc and Reading Peak Height Without Calculus',
    storyHook:
      'Before Galileo rolled bronze balls down inclined planes, scholars thought projectiles flew in straight lines before dropping like a stone. Galileo discovered gravity bends every thrown ball, fountain jet, and suspension cable into one graceful curve—a parabola whose exact peak hides right inside vertex form.',
    contextWhyItMatters:
      'Quadratic optimization finds maximum revenue, peak projectile altitude, minimum braking distance, and parabolic dish focus in antennas and telescopes.',
    basicsPlainLanguage:
      'Because (x − h)² is a square, it can **never be negative**—its smallest possible value is 0 right at x = h! That single fact hands you the peak or valley of f(x) = a(x − h)² + k on a silver platter: if a > 0 the parabola opens upward with minimum height k at (h, k); if a < 0 (like gravity’s −4.9t²), it opens downward with maximum height k at x = h = −b/(2a).',
    foundationalPrinciples: [
      {
        title: 'Non-Negative Squares Pin the Extreme Point',
        explanation:
          'Since (x − h)² ≥ 0 everywhere and equals 0 only at x = h, a(x − h)² + k reaches its exact max or min k at vertex (h, k).',
      },
      {
        title: 'Leading Sign Controls Bowl vs. Arch',
        explanation:
          'Positive a pulls both tails upward toward +∞ (minimum at vertex), while negative a bends them downward (maximum at vertex).',
      },
      {
        title: 'Parabolas Mirror Across x = −b/(2a)',
        explanation:
          'Every parabola is perfectly symmetric around its vertical axis, placing the vertex dead center halfway between any two equal-height points.',
      },
    ],
    storyResolution:
      'Without taking a single derivative, reading vertex (h, k) tells an engineer the exact instant and maximum altitude of any ballistic arc.',
  },
  'math-m4-5': {
    storyTitle: 'Al-Khwarizmi’s Missing Corner Tile—Deriving the Quadratic Formula Forever',
    storyHook:
      'Most students memorize x = (−b ± √(b² − 4ac)) / (2a) like an ancient magic spell whose origin nobody remembers. Yet over a thousand years ago in Baghdad, Muhammad ibn Musa al-Khwarizmi solved quadratics by literally cutting a paper rectangle in half and gluing one missing square corner tile into place!',
    contextWhyItMatters:
      'Completing the square doesn’t just prove the universal quadratic formula—it derives circle equations, Gaussian probability integrals, and inverse Laplace transforms.',
    basicsPlainLanguage:
      'Take x² + bx: think of an x×x square flanked by a b×x strip. Slice that strip into two equal (b/2)×x wings along adjacent edges of the square. Now an L-shaped figure sits almost square—missing only a tiny (b/2) × (b/2) = (b/2)² corner tile! Adding (b/2)² to both sides completes (x + b/2)², and applying that exact move to ax² + bx + c = 0 derives the Quadratic Formula for every a, b, c.',
    foundationalPrinciples: [
      {
        title: 'Halving and Squaring Completes the Corner',
        explanation:
          'Splitting bx into two (b/2)x wings shows geometrically why adding (b/2)² turns x² + bx into the exact square (x + b/2)².',
      },
      {
        title: 'Completing the Square Converts Standard to Vertex Form',
        explanation:
          'Adding and subtracting (b/2)² rewrites any quadratic into a(x − h)² + k while revealing x = −b/(2a) automatically.',
      },
      {
        title: 'One General Proof Solves Infinitely Many Equations',
        explanation:
          'Completing the square once on symbolic ax² + bx + c = 0 produces the Quadratic Formula—solving factorable and messy roots alike.',
      },
    ],
    storyResolution:
      'That scary-looking formula is nothing more than al-Khwarizmi’s missing corner tile solved once and for all with letters instead of numbers.',
  },
  'math-m4-6': {
    storyTitle: 'When a Parabola Misses the Floor—and How √(−1) Saved Quantum Physics',
    storyHook:
      'Sketch y = x² + 1: its lowest point hovers at (0, 1) a full unit above the x-axis, so no real number squared plus 1 ever hits zero. Sixteenth-century Italian algebraists called √(−1) “fictitious” when it popped out of cubic equations—never dreaming electrical engineers and quantum physicists would find nature runs on it!',
    contextWhyItMatters:
      'The discriminant Δ = b² − 4ac diagnoses system stability and damped oscillations, while complex numbers a + bi unify algebra, AC circuits, and waves.',
    basicsPlainLanguage:
      'Inside the quadratic formula sits the *discriminant* Δ = b² − 4ac under the square root. When Δ > 0, ±√Δ gives 2 real x-intercepts; when Δ = 0, the vertex kisses the axis once; when Δ < 0, the parabola misses the real x-axis completely! Defining the imaginary unit i with i² = −1 turns √(−4) into 2i, placing complex numbers a + bi on a 2D plane where every degree-n polynomial has n roots.',
    foundationalPrinciples: [
      {
        title: 'The Discriminant Predicts Crossing Geometry',
        explanation:
          'Checking Δ = b² − 4ac > 0, = 0, or < 0 tells instantly whether a parabola crosses twice, touches tangentially, or floats clear.',
      },
      {
        title: 'Defining i² = −1 Completes Number Systems',
        explanation:
          'Extending real numbers to a + bi follows normal algebra (with i² replaced by −1) and guarantees roots for every polynomial.',
      },
      {
        title: 'Multiplying by i Rotates 90° in 2D',
        explanation:
          'On the complex plane, multiplying 1 → i → −1 → −i → 1 steps 90° counterclockwise each time—making −1 two quarter-turns!',
      },
    ],
    storyResolution:
      'Far from being “imaginary,” complex roots signal oscillatory waves in bridges, RLC circuits, and Schrödinger’s equation across modern science.',
  },
  'math-m4-7': {
    storyTitle: 'Why x⁵ Beats 1,000x⁴ at the Horizon—and Bouncing vs. Crossing Roots',
    storyHook:
      'Compare f(x) = x³ − 100x² near x = 2 and the −100x² term bullies the graph deep underground. Yet zoom out to x = 1,000 and the single leading term x³ towers ten times larger than everything else! Better still, factored roots tell you whether the curve slices through the axis or bounces off it.',
    contextWhyItMatters:
      'Polynomial splines draw every font glyph on your screen and sculpt car bodies, aircraft wings, error-correcting codes, and Taylor approximations.',
    basicsPlainLanguage:
      'In P(x) = aₙxⁿ + … + a₀, zooming far out lets the highest power aₙxⁿ dominate *end behavior*: even degrees send both tails the same way (like x²), while odd degrees send tails opposite ways (like x³). Zooming in near a factored root (x − r)ᵐ, *odd multiplicity* m changes sign and crosses the x-axis, whereas *even multiplicity* m keeps the same sign and kisses/bounces tangentially!',
    foundationalPrinciples: [
      {
        title: 'Highest Power Rules the Far Horizon',
        explanation:
          'For huge |x|, lower-degree terms become negligible rounding dust compared to the leading term’s degree parity and sign.',
      },
      {
        title: 'Root Multiplicity Governs Axis Geometry',
        explanation:
          'Odd powers (x − r)¹, (x − r)³ flip sign across r to cross the axis; even powers (x − r)² stay non-negative locally and bounce.',
      },
      {
        title: 'Degree Caps Real Roots and Bends',
        explanation:
          'A degree-n polynomial has at most n real x-intercepts and at most n − 1 smooth turning points between them.',
      },
    ],
    storyResolution:
      'Combining leading-term end behavior with root multiplicities lets you sketch a 5th-degree curve in ten seconds before touching a graphing tool.',
  },
  'math-m4-8': {
    storyTitle: 'Vertical Cliffs vs. Tiny Pinholes: When Dividing by Zero Splits Two Ways',
    storyHook:
      'Divide 1 by x − 2 as x creeps toward 2—say 2.1, 2.01, 2.0001—and outputs explode past 10, 100, and 10,000 up an invisible vertical wall! Now try (x² − 4)/(x − 2) near x = 2: instead of blowing up, outputs stroll calmly toward 4 and leave just a microscopic missing dot. Why the dramatic difference?',
    contextWhyItMatters:
      'Rational functions model lens optics, enzyme kinetics, gravity wells, resonant audio filters, and directly set up the 0/0 limits of calculus.',
    basicsPlainLanguage:
      'In R(x) = P(x)/Q(x), any x making Q(x) = 0 is excluded from the domain. Factor first! If (x − c) cancels identically from top and bottom (0/0), the graph looks smooth everywhere except a *removable pinhole* at x = c. If (x − c) survives in the denominator (nonzero/0), outputs shoot toward ±∞ along a *vertical asymptote* x = c, while leading degrees govern the *horizontal asymptote* as x → ±∞.',
    foundationalPrinciples: [
      {
        title: 'Uncanceled Denominator Zeros Build Vertical Walls',
        explanation:
          'Dividing a nonzero numerator by tiny values near x = c drives |R(x)| → ∞, creating a vertical asymptote x = c.',
      },
      {
        title: 'Canceled 0/0 Factors Leave Clean Pinholes',
        explanation:
          'When (x − c) divides both numerator and denominator, the simplified curve aims smoothly at one finite height despite being undefined at c.',
      },
      {
        title: 'Degree Competition Sets Horizontal Limits',
        explanation:
          'As |x| → ∞, bottom-heavy fractions approach y = 0, tied degrees approach leading ratio a/b, and top-heavy fractions grow unbounded.',
      },
    ],
    storyResolution:
      'Distinguishing uncanceled ±∞ blow-ups from canceled 0/0 pinholes hands you the exact key Newton and Leibniz used to unlock derivatives in Module 7.',
  },

  // =========================================================================
  // M5: Exponentials, Logarithms & Sequences (7 lessons)
  // =========================================================================
  'exp-math-paper-fold': {
    storyTitle: 'Forty-Two Folds to the Moon',
    storyHook:
      'Hold an ordinary sheet of notebook paper between your fingers—it is thinner than a fingernail, barely a tenth of a millimeter. If someone claimed that folding that single sheet in half forty-two times would build a stack taller than the distance to the Moon, your gut would laugh—until you watch doubling ambush everyday intuition.',
    contextWhyItMatters:
      'Doubling drives compound interest, viral outbreaks, nuclear chain reactions, and computer memory capacities, where early steps look harmless right before exploding past giant landmarks.',
    basicsPlainLanguage:
      'Adding stacks one new sheet each step (1, 2, 3, 4), so progress plods along at a steady pace. Folding multiplies the entire existing stack by two every single time (1, 2, 4, 8, 16). Each new fold adds as much height as every previous fold combined, turning tiny beginnings into astronomical towers surprisingly fast.',
    foundationalPrinciples: [
      {
        title: 'Adding Steps Slowly vs Multiplying Stacks',
        explanation:
          'Repeated addition grows by a fixed step size, whereas repeated multiplication scales the whole current amount on every turn.',
      },
      {
        title: 'Every Doubling Equals All Prior History',
        explanation:
          'Going from 2ⁿ⁻¹ to 2ⁿ adds an amount equal to everything built from the very beginning up to step n − 1.',
      },
      {
        title: 'Quiet Starts Hide Explosive Finishes',
        explanation:
          'Exponential curves look deceptively flat across early steps before shooting nearly straight upward once the base stack grows large.',
      },
    ],
    storyResolution:
      'At fold ten your paper is only as thick as a paperback book, which tricks human intuition—but thirty-two doublings later, multiplying by two over four trillion times carries that humble sheet 440,000 kilometers past the Moon.',
  },
  'math-m5-2': {
    storyTitle: 'Jacob Bernoulli’s Generous Bank and the Surprise Ceiling at 2.71828…',
    storyHook:
      'In 1683 Jacob Bernoulli imagined a dream bank offering 100% annual interest on $1. Paid once a year, you end up with $2.00; compounded monthly, $2.61; compounded every second, do you become infinitely rich? Shockingly, no—the balance hits a brick ceiling at one of nature’s most famous constants: e ≈ 2.71828!',
    contextWhyItMatters:
      'Euler’s number e is the universal base of continuous growth across finance, cell biology, thermodynamics, probability, and differential calculus.',
    basicsPlainLanguage:
      'Splitting 100% interest into n compounding slices per year multiplies your dollar by (1 + 1/n)ⁿ: more slices compound more often, yet each slice adds a tinier fraction 1/n, balancing out at lim (1 + 1/n)ⁿ = e ≈ 2.71828! For any continuous rate r over time t, growth follows P(t) = P₀ · eʳᵗ—whose magic superpower is that its instantaneous growth rate equals r times its current size everywhere.',
    foundationalPrinciples: [
      {
        title: 'Smaller Slices Balance Faster Compounding',
        explanation:
          'As n → ∞, shrinking interest per step (1/n) tames the growing exponent n so (1 + 1/n)ⁿ converges to finite e ≈ 2.71828.',
      },
      {
        title: 'Continuous Growth Follows P₀·eʳᵗ',
        explanation:
          'Whenever cells, heat, or investments change smoothly every instant rather than on calendar ticks, eʳᵗ models the exact trajectory.',
      },
      {
        title: 'Slope Equals Height Exclusively at Base e',
        explanation:
          'Among all exponential bases bˣ, only eˣ has tangent slope exactly 1 at x = 0—making d/dx(eˣ) = eˣ the cleanest law in calculus.',
      },
    ],
    storyResolution:
      'Compounding every nanosecond adds less than a tenth of a cent past daily compounding—revealing e as nature’s built-in speed limit for continuous 100% growth.',
  },
  'math-m5-3': {
    storyTitle: 'Reading an Ice-Age Campfire’s Clock With Carbon-14 Half-Life',
    storyHook:
      'Archaeologists unearth charcoal from an Ice-Age hearth and measure that only 12.5% of its original Carbon-14 atoms remain. Knowing half of any Carbon-14 sample decays every 5,730 years, why didn’t the second 5,730 years wipe out the rest—and how can dead wood whisper its exact age across millennia?',
    contextWhyItMatters:
      'Exponential decay governs radiometric dating, medicine dosages in your bloodstream, Newton’s cooling of hot coffee, and capacitor discharge.',
    basicsPlainLanguage:
      'Radioactive atoms have no memory: each half-life T₁/₂ multiplies *whatever currently remains* by ½—stepping 100% → 50% → 25% → 12.5% → 6.25% in N(t) = N₀ · (½)^(t/T₁/₂), gliding smoothly toward a horizontal asymptote without snapping to zero at 2T₁/₂. For a hot mug cooling in a room of temperature T_env, it is the *temperature gap* ΔT above the room that decays exponentially!',
    foundationalPrinciples: [
      {
        title: 'Half-Lives Halve the Remaining Pool',
        explanation:
          'Two half-lives leave ½ × ½ = ¼ (25%) and three leave ⅛ (12.5%), because decay removes a fixed fraction rather than a fixed gram count.',
      },
      {
        title: 'Discrete Halving Matches Continuous e⁻ᵏᵗ',
        explanation:
          'Writing (½)^(t/T) = e^(−kt) links the decay rate constant k and half-life via the clean bridge T₁/₂ = ln(2)/k ≈ 0.693/k.',
      },
      {
        title: 'Cooling Decays Toward Ambient Equilibrium',
        explanation:
          'Newton’s Law T(t) = T_env + (T₀ − T_env)e⁻ᵏᵗ shows hot objects cool fastest initially and level off at room temperature.',
      },
    ],
    storyResolution:
      'Spotting 12.5% = 1/8 = (1/2)³ reveals the campfire burned exactly three half-lives ago: 3 × 5,730 = 17,190 years before today!',
  },
  'math-m5-4': {
    storyTitle: 'Running the Exponential Movie Backward to Solve for Unknown Time',
    storyHook:
      'Bacteria double every hour according to 2ᵗ. Finding how many cells exist after 5 hours is easy (2⁵ = 32)—but a doctor asks the opposite question: “At what exact time t will the colony hit 50?” Five hours gives 32, six gives 64, and neither division nor a fifth root can free t from an exponent!',
    contextWhyItMatters:
      'Logarithms unlock every unknown time, half-life, compound-interest horizon, and information bit count in science and computer engineering.',
    basicsPlainLanguage:
      'Every operation needs an undo button: subtraction undoes addition, division undoes multiplication, and a **logarithm** undoes exponentiation! The expression log_b(y) simply asks: *“What power of b produces y?”* Since 2⁵ = 32 and 2⁶ = 64, log₂(32) = 5 and log₂(50) ≈ 5.64 hours. Graphically, y = log_b(x) is the mirror reflection of y = bˣ across the diagonal line y = x.',
    foundationalPrinciples: [
      {
        title: 'A Logarithm Is Literally an Exponent',
        explanation:
          'Writing log_b(y) = x is 100% equivalent to bˣ = y—reading “what power of base b lands on y?” demystifies every log expression.',
      },
      {
        title: 'Inverses Cancel Cleanly Both Ways',
        explanation:
          'Feeding bˣ into log_b returns x, and raising b to log_b(x) returns x (for x > 0), freeing variables trapped upstairs.',
      },
      {
        title: 'Mirror Reflection Explains Domain x > 0',
        explanation:
          'Because real powers bˣ always output strictly positive y > 0, swapping x and y restricts log_b(x) to domain (0, ∞) with asymptote x = 0.',
      },
    ],
    storyResolution:
      'Taking log₂ of 2ᵗ = 50 hands the doctor t = log₂(50) ≈ 5 hours 39 minutes—turning guesswork between 32 and 64 into exact algebra.',
  },
  'math-m5-5': {
    storyTitle: 'How Apollo Engineers Flew to the Moon With Two Sliding Wooden Sticks',
    storyHook:
      'Before pocket calculators appeared in the 1970s, astronomers and NASA Apollo engineers multiplied eight-digit orbital numbers in seconds by sliding two engraved rulers past each other! How can physically *adding* two lengths of wood *multiply* two numbers?',
    contextWhyItMatters:
      'Logarithm laws convert products into sums and powers into multipliers—preventing numerical underflow in machine learning and Linearizing power laws on log-log plots.',
    basicsPlainLanguage:
      'Since logarithms are exponents and multiplying same-base powers *adds* exponents (bᵐ · bⁿ = bᵐ⁺ⁿ), the log of a product **must equal the sum of the logs**: log_b(XY) = log_b(X) + log_b(Y)! Likewise, division becomes subtraction, and exponents hop down out front: log_b(Xᵖ) = p·log_b(X) (which is why log(A + B) never splits!). Change-of-base log_b(X) = ln(X)/ln(b) evaluates any base instantly.',
    foundationalPrinciples: [
      {
        title: 'Multiplication Demotes Into Simple Addition',
        explanation:
          'Marking ruler ticks at distances log(X) and log(Y) means sliding them end-to-end lands directly on log(X) + log(Y) = log(XY).',
      },
      {
        title: 'Power Rule Pulls Unknown Exponents Downstairs',
        explanation:
          'Applying ln(Xᵗ) = t·ln(X) converts exponential equations into ordinary one-line linear equations in t.',
      },
      {
        title: 'Sums Inside Logs Never Factor Apart',
        explanation:
          'Because exponent laws govern multiplication rather than addition, log(A + B) has no shortcut—test log₁₀(10 + 10) ≠ 1 + 1 to verify!',
      },
    ],
    storyResolution:
      'John Napier’s 1614 insight—“doubling the work of astronomers’ lives by halving their arithmetic”—still powers modern AI log-likelihood training today.',
  },
  'math-m5-6': {
    storyTitle: 'Why a Magnitude-7 Earthquake Shakes Ten Times Higher Than a Magnitude-6',
    storyHook:
      'When news reports compare a magnitude-6.0 earthquake to a magnitude-7.0 quake, people often assume 7 is only a mild one-sixth bump over 6. In reality, seismographs jump **10 times** higher at 7.0 and **100 times** higher at 8.0—releasing roughly **1,000 times** the destructive energy of the magnitude-6!',
    contextWhyItMatters:
      'Human senses and natural phenomena span trillions-fold ranges, so acoustics (decibels), chemistry (pH), seismology, and astronomy all measure on logarithmic scales.',
    basicsPlainLanguage:
      'On a linear ruler, equal steps add +10; on a **base-10 logarithmic ruler**, each +1 unit step multiplies intensity by **×10** (0.01, 0.1, 1, 10, 100, 1,000)! In acoustics, +10 dB multiplies sound power by 10× (so +30 dB is 10³ = 1,000× louder). In chemistry, pH = −log₁₀[H⁺], so dropping from pH 6 to pH 4 means 10² = 100× higher acidity.',
    foundationalPrinciples: [
      {
        title: 'Additive Steps Encode Multiplicative Jumps',
        explanation:
          'Subtracting two log ratings L₂ − L₁ = Δ immediately reveals an intensity ratio of 10^Δ rather than an additive difference.',
      },
      {
        title: 'Decibels Pack Orders of Magnitude Into Tens',
        explanation:
          'Because β = 10·log₁₀(I/I₀), every +10 dB step represents ×10 intensity, turning +60 dB into a million-fold power jump.',
      },
      {
        title: 'Negative Log Scales Flip Direction in pH',
        explanation:
          'The minus sign in pH = −log₁₀[H⁺] turns tiny molarities like 10⁻³ M into clean positive pH 3, where lower pH means stronger acid.',
      },
    ],
    storyResolution:
      'Knowing +1 log unit means ×10 amplitude (and ~31.6× seismic energy) keeps you from ever misreading decibels, pH meters, or Richter reports again.',
  },
  'math-m5-7': {
    storyTitle: 'Zeno’s Tortoise and Packing Infinitely Many Halves Into One Square',
    storyHook:
      'Ancient Greek philosopher Zeno argued you can never walk across a room: first you must cross ½ the room, then ¼, then ⅛, then 1/16… Since you must complete infinitely many positive steps, shouldn’t the total distance or time blow up to infinity?',
    contextWhyItMatters:
      'Convergent geometric series resolve Zeno’s paradox, price annuities and mortgages, evaluate repeating decimals like 0.999… = 1, and launch Taylor series in calculus.',
    basicsPlainLanguage:
      'Shade a 1 × 1 unit square step by step: ½ fills the left half, ¼ fills half the remaining half, ⅛ fills half of what’s left… After n steps, the unshaded corner is tiny (½)ⁿ, so Sₙ = 1 − (½)ⁿ creeps straight to **1**! Algebraically, multiplying Sₙ = a + ar + … + arⁿ⁻¹ by r and subtracting cancels the entire middle telescope into Sₙ = a(1 − rⁿ)/(1 − r), converging to **S = a/(1 − r)** whenever |r| < 1.',
    foundationalPrinciples: [
      {
        title: 'Multiply-and-Subtract Telescopes Finite Sums',
        explanation:
          'Subtracting r·Sₙ from Sₙ wipes out n − 1 interior terms at once, leaving the exact closed formula a(1 − rⁿ)/(1 − r).',
      },
      {
        title: 'Convergence Hinges Strictly on |r| < 1',
        explanation:
          'When |r| < 1 the tail rⁿ → 0 vanishes as n → ∞ giving a/(1 − r), whereas |r| ≥ 1 fails to shrink and diverges.',
      },
      {
        title: 'Repeating Decimals Are Secret Geometric Series',
        explanation:
          'Writing 0.333… = 3/10 + 3/100 + … with a = 3/10, r = 1/10 yields (3/10)/(9/10) = 1/3—and proves 0.999… = 1 identically!',
      },
    ],
    storyResolution:
      'Both distance and time split into matching geometric series ½ + ¼ + ⅛ + … = 1—so you stroll calmly across the 1-meter room in 1 exact second!',
  },

  // =========================================================================
  // M6: Trigonometry & Vectors (7 lessons)
  // =========================================================================
  'math-m6-1': {
    storyTitle: 'How a Tiny Paper Protractor Measures a Towering Redwood Tree',
    storyHook:
      'Stand 40 meters from the base of a giant California redwood and tilt a sighting tube upward at 60° toward its crown. Without climbing a single branch, you already hold the tree’s exact height—because a 60° right triangle drawn in your notebook has the *exact same side ratios* as the 70-meter triangle in the forest!',
    contextWhyItMatters:
      'Sine, cosine, and tangent convert angles into distances across surveying, robotics, 3D game rendering, force resolution in physics, and celestial navigation.',
    basicsPlainLanguage:
      'By AA similarity (M3.5), every right triangle with acute angle θ is a scaled zoom of every other one—so its side ratios depend **only on θ**, never on triangle size! Relative to θ, **sin(θ) = Opposite / Hypotenuse**, **cos(θ) = Adjacent / Hypotenuse**, and **tan(θ) = Opposite / Adjacent = sin(θ)/cos(θ)** (slope!). Splitting a square and an equilateral triangle hands you exact values at 30°, 45°, and 60°.',
    foundationalPrinciples: [
      {
        title: 'Similarity Locks Ratios to Angle Alone',
        explanation:
          'Doubling a right triangle’s hypotenuse doubles both legs too, canceling the scale factor out of sin(θ), cos(θ), and tan(θ).',
      },
      {
        title: 'Cofunctions Swap Roles Across 90° − θ',
        explanation:
          'What is Opposite to θ is Adjacent to its complementary partner (90° − θ), proving sin(θ) = cos(90° − θ) immediately.',
      },
      {
        title: 'Symmetry Yields Exact 30°–45°–60° Benchmarks',
        explanation:
          'Bisecting a 1×1 square gives 1 : 1 : √2 (45°), and bisecting a 2-2-2 equilateral triangle gives 1 : √3 : 2 (30°, 60°).',
      },
    ],
    storyResolution:
      'Multiplying ground distance 40 m by tan(60°) = √3 ≈ 1.732 reveals the crown rises 69.3 meters above eye level—similarity disguised as trigonometry.',
  },
  'math-m6-2': {
    storyTitle: 'Why Alien Mathematicians Wouldn’t Know 360°—But Would Know 2π Radians',
    storyHook:
      'Dividing a circle into 360 degrees was a charming Babylonian choice inspired by ~360 days in a year and base-60 arithmetic. If we radioed a formula to physicists on another planet, they would never guess “360”—so what is the Universe’s own built-in, unit-free way to measure an angle?',
    contextWhyItMatters:
      'Every calculus derivative of sine and cosine—d/dx(sin x) = cos x—and rotational physics formula (v = rω) works cleanly **only** when angles are measured in radians!',
    basicsPlainLanguage:
      'Wrap a flexible string of length r (one radius) right along a circle’s curved rim: the angle it subtends at the center is **1 radian** (~57.3°). In general, **θ = s / r** (arc length divided by radius—meters over meters cancel, making radians pure numbers!). Since a full circumference is 2πr, one full turn equals 2πr / r = **2π radians**, making **π rad = 180°** the only bridge you ever need.',
    foundationalPrinciples: [
      {
        title: 'One Radian Wraps One Radius Along the Rim',
        explanation:
          'Defining θ = s / r makes arc length effortless—s = rθ—and sector area A = ½r²θ without messy 360° factors.',
      },
      {
        title: 'Half a Circle Anchors Every Conversion',
        explanation:
          'Remembering π radians = 180° converts any benchmark in one glance: π/2 = 90°, π/3 = 60°, π/4 = 45°, and π/6 = 30°.',
      },
      {
        title: 'Unitless Radians Make Calculus Clean',
        explanation:
          'Measuring θ and sin(θ) on the same length-ratio scale ensures sin(θ)/θ → 1 as θ → 0, avoiding awkward π/180 clutter in derivatives.',
      },
    ],
    storyResolution:
      'By measuring angles with the circle’s own radius, radians become universal across planets, physics labs, and all of university calculus.',
  },
  'math-m6-3': {
    storyTitle: 'Riding a Ferris Wheel Past 90°: How One Circle Unlocks Every Angle Forever',
    storyHook:
      'Right-triangle SOH-CAH-TOA hits a wall the moment an angle reaches 90°—you cannot build a right triangle with a 135° or −45° interior corner! Yet a Ferris wheel cabin, AC generator, or planet spins smoothly through 135°, 270°, and 1,000°. How do sine and cosine break free of triangles?',
    contextWhyItMatters:
      'Defining (cos θ, sin θ) on the unit circle extends trigonometry to every real number (−∞, ∞), unlocking periodic waves, Fourier analysis, and rotary motion.',
    basicsPlainLanguage:
      'Draw a circle of **radius r = 1** centered at (0, 0), start at (1, 0), and rotate angle θ counterclockwise (+θ) or clockwise (−θ) to rim point P. Because hypotenuse r = 1, P’s coordinates are literally **(cos θ, sin θ)**! In Quadrant I it matches SOH-CAH-TOA identically; in Quadrants II–IV, x and y signs automatically track negative cosines or sines while symmetry reuses your 30°–45°–60° reference triangles!',
    foundationalPrinciples: [
      {
        title: 'Cosine Is Horizontal x, Sine Is Vertical y',
        explanation:
          'On the unit circle x² + y² = 1, every angle θ lands at (cos θ, sin θ), bounding both outputs cleanly inside [−1, 1].',
      },
      {
        title: 'Reference Triangles Mirror Across Axes',
        explanation:
          'Any special angle like 3π/4 (135°) shares the exact leg lengths of its acute x-axis gap π/4, flipping only quadrant signs (−√2/2, +√2/2).',
      },
      {
        title: 'Rotations Repeat Every Full 2π Turn',
        explanation:
          'Spinning an extra 2πk lands on the exact same rim point, making cos(θ + 2π) = cos(θ) and sin(θ + 2π) = sin(θ) naturally periodic.',
      },
    ],
    storyResolution:
      'One circle of radius 1 transforms sine and cosine from static triangle ratios into continuous coordinates of rotation for any angle in ℝ.',
  },
  'math-m6-4': {
    storyTitle: 'Unrolling a Spinning Wheel Onto Moving Paper Creates Every Musical Wave',
    storyHook:
      'Attach an inked pen to the rim of a spinning bicycle wheel and pull a long strip of paper sideways underneath it at steady speed. As the wheel goes round and round, the pen traces a smooth, undulating ribbon—the exact mathematical wave humming inside guitar strings, ocean tides, Wi-Fi signals, and heartbeats!',
    contextWhyItMatters:
      'Joseph Fourier discovered that *every* complex sound, image, or heat profile can be built by adding pure sine and cosine waves of chosen amplitude, frequency, and phase.',
    basicsPlainLanguage:
      'Plotting the unit circle’s vertical height sin(t) over time creates a wave oscillating around midline D with peak swing **amplitude |A|** in **y = A sin(ω(t − φ)) + D**. Angular frequency **ω** controls how fast the wheel spins, setting cycle **period T = 2π / ω** (faster spin ω means shorter period T!), while **phase shift φ** slides the wave horizontally in time—for instance, cos(t) is simply sin(t + π/2) quarter-turned ahead!',
    foundationalPrinciples: [
      {
        title: 'Amplitude and Midline Frame the Vertical Band',
        explanation:
          'Adding D sets the average equilibrium height, while |A| stretches peaks to D + |A| and troughs to D − |A|.',
      },
      {
        title: 'Period Equals One Full 2π Turn Over ω',
        explanation:
          'One complete wave finishes when inner angle ωt advances by 2π radians, giving exact period T = 2π/ω and frequency f = 1/T.',
      },
      {
        title: 'Cosine Is Sine Shifted by One Quarter-Cycle',
        explanation:
          'Because cos(0) = 1 starts at a peak while sin(0) = 0 starts rising at midline, sine and cosine have identical wave shapes.',
      },
    ],
    storyResolution:
      'Reading A, ω, φ, and D lets engineers model everything from a 440 Hz concert-A tuning fork to the 12.4-hour rhythm of coastal tides.',
  },
  'math-m6-5': {
    storyTitle: 'How Noise-Canceling Headphones Erase Jet Engine Roar With Pure Algebra',
    storyHook:
      'Put on noise-canceling headphones inside a roaring airplane cabin: instead of stuffing thick lead over your ears, tiny speakers *add more sound* into your ear canal—and the cabin suddenly goes quiet! How can adding two loud sound waves equal dead silence?',
    contextWhyItMatters:
      'Pythagorean and angle-addition trig identities simplify calculus integrals, rotate 3D camera worlds, and explain wave constructive/destructive interference.',
    basicsPlainLanguage:
      'Every point (cos θ, sin θ) lies on the unit circle x² + y² = 1, proving **cos²(θ) + sin²(θ) = 1** for every angle θ in the universe! Meanwhile, rotating by α then β combines via **sin(α + β) = sin α cos β + cos α sin β** and **cos(α + β) = cos α cos β − sin α sin β** (never sin α + sin β!). Shifting a wave by π radians (180°) flips sin(ωt + π) = −sin(ωt), canceling A sin(ωt) + (−A sin(ωt)) = 0 into silence!',
    foundationalPrinciples: [
      {
        title: 'Unit Circle Geometry Proves cos²θ + sin²θ = 1',
        explanation:
          'Applying Pythagoras to legs cos θ, sin θ and hypotenuse 1 gives the master identity—and dividing by cos²θ yields 1 + tan²θ = sec²θ.',
      },
      {
        title: 'Trig Functions Are Nonlinear Over Addition',
        explanation:
          'Angle-addition formulas mix sines and cosines accurately—unlocking exact values like cos(15°) = cos(45° − 30°) = (√6 + √2)/4.',
      },
      {
        title: 'Double-Angle Identities Power Calculus',
        explanation:
          'Setting β = α yields sin(2α) = 2 sin α cos α and cos(2α) = cos²α − sin²α, essential for integrating sin²(x) and cos²(x).',
      },
    ],
    storyResolution:
      'Flipping a jet roar’s phase by π radians turns destructive wave interference from magic into a one-line angle-addition identity.',
  },
  'math-m6-6': {
    storyTitle: 'Tunneling Through Samos Mountain From Both Ends—Without a Right Angle',
    storyHook:
      'In the sixth century BCE, engineer Eupalinos dug a 1,036-meter water tunnel straight through Mount Castro from both hillsides simultaneously—and met underground within inches! Real mountains, harbor islands, and GPS satellites almost never line up at a polite 90° corner, so how do surveyors solve *any* oblique triangle?',
    contextWhyItMatters:
      'The Law of Sines and Law of Cosines generalize right-triangle trigonometry to every triangle in navigation, astronomy, civil engineering, and robot arm kinematics.',
    basicsPlainLanguage:
      'Drop one perpendicular altitude h inside *any* triangle! Expressing h from two corners equates b·sin(A) = a·sin(B), proving the **Law of Sines**: **a/sin(A) = b/sin(B) = c/sin(C)**. Applying Pythagoras to the two right sub-triangles proves the **Law of Cosines**: **c² = a² + b² − 2ab·cos(C)**—which is literally the Pythagorean theorem plus a clean −2ab·cos(C) correction term whenever C ≠ 90°!',
    foundationalPrinciples: [
      {
        title: 'Law of Cosines Generalizes Pythagoras Smoothly',
        explanation:
          'At C = 90° (cos 90° = 0) it reduces to a² + b²; acute C < 90° shrinks c², and obtuse C > 90° (cos C < 0) lengthens c².',
      },
      {
        title: 'Law of Sines Pairs Opposite Sides and Angles',
        explanation:
          'Constant ratio a/sin(A) = b/sin(B) = c/sin(C) solves ASA/AAS triangles directly and confirms larger angles face longer sides.',
      },
      {
        title: 'Altitudes Reduce Every Polygon to Right Triangles',
        explanation:
          'One dropped perpendicular derives both laws and gives universal triangle area A = ½ab·sin(C) without needing base height directly.',
      },
    ],
    storyResolution:
      'Armed with Law of Sines and Law of Cosines, surveyors triangulate across oceans, canyons, and starfields without ever needing a 90° corner.',
  },
  'math-m6-7': {
    storyTitle: 'Crosswind Over the Runway—Why 200 km/h East Plus 50 km/h North Isn’t 250',
    storyHook:
      'A bush pilot points her nose due east at 200 km/h airspeed while a steady 50 km/h crosswind blows straight north. Neither 200 + 50 = 250 nor 200 − 50 = 150 gives her true ground speed—because velocities, forces, and electric fields carry **direction** as well as size!',
    contextWhyItMatters:
      'Vectors and the dot product are the working language of Newtonian mechanics, 3D lighting shaders, mechanical work W = F·d, and machine-learning cosine similarity.',
    basicsPlainLanguage:
      'A **vector** v = ⟨vₓ, vᵧ⟩ = ⟨‖v‖ cos θ, ‖v‖ sin θ⟩ packs horizontal and vertical steps together, with Pythagorean length **‖v‖ = √(vₓ² + vᵧ²)**. Vectors add tip-to-tail by adding components! Better yet, the **dot product** **u · v = uₓvₓ + uᵧvᵧ = ‖u‖ ‖v‖ cos(φ)** connects simple arithmetic to exact angle φ—instantly certifying two vectors are **perpendicular (90°) whenever u · v = 0**!',
    foundationalPrinciples: [
      {
        title: 'Components Turn Arrow Addition Into Arithmetic',
        explanation:
          'Resolving vectors into ⟨vₓ, vᵧ⟩ lets you add any chain of forces or velocities cleanly as ⟨uₓ + vₓ, uᵧ + vᵧ⟩.',
      },
      {
        title: 'Dot Product Bridges Algebra and Angle cos(φ)',
        explanation:
          'Derived straight from the Law of Cosines, u · v = uₓvₓ + uᵧvᵧ equals ‖u‖ ‖v‖ cos(φ) in 2D, 3D, or 1,000D AI embedding spaces.',
      },
      {
        title: 'Zero Dot Product Certifies 90° Orthogonality',
        explanation:
          'For nonzero vectors, u · v > 0 means acute alignment, u · v = 0 means exact 90° perpendicularity, and u · v < 0 means obtuse opposition.',
      },
    ],
    storyResolution:
      'Adding ⟨200, 0⟩ + ⟨0, 50⟩ = ⟨200, 50⟩ gives true ground speed √(200² + 50²) ≈ 206.2 km/h and exact crab angle to hold the runway centerline.',
  },

  // =========================================================================
  // M7: Differential & Integral Calculus (8 lessons)
  // =========================================================================
  'math-m7-1': {
    storyTitle: 'The Missing Brick on the Bridge—Aiming Without Ever Stepping on x = 2',
    storyHook:
      'Imagine walking along a smooth stone footbridge whose curve follows f(x) = (x² − 4)/(x − 2) from both shores toward milepost x = 2. Right at x = 2, a single stone is missing (0/0 is undefined!)—yet any child looking from the left and right steps can point to the **exact height y = 4** where that stone belongs!',
    contextWhyItMatters:
      'Every derivative and definite integral in calculus begins as an undefined 0/0 or ∞·0 expression—limits are the rigorous microscope that resolves them.',
    basicsPlainLanguage:
      'The limit **lim_{x→c} f(x) = L** asks a neighborhood question: *“Where do outputs f(x) crowd arbitrarily close as x creeps toward c from **both** sides (x ≠ c)?”* Crucially, the limit ignores what happens right *at* x = c! Because x ≠ 2 inside the limit, (x − 2) is nonzero and cancels cleanly from (x − 2)(x + 2)/(x − 2) = x + 2 → **4**, turning 0/0 from an algebraic dead end into a crisp answer.',
    foundationalPrinciples: [
      {
        title: 'Limits Inspect the Journey, Never the Dot at c',
        explanation:
          'Even if f(c) is undefined or moved to height 99, lim_{x→c} f(x) depends solely on nearby x values approaching c with x ≠ c.',
      },
      {
        title: 'Left and Right Approaches Must Agree',
        explanation:
          'A two-sided limit L exists if and only if approaching from below (x → c⁻) and above (x → c⁺) lock onto the exact same finite L.',
      },
      {
        title: 'Nonzero x − c Unlocks 0/0 Cancellation',
        explanation:
          'Factoring or multiplying by a radical conjugate exposes the shared (x − c) factor responsible for 0/0 and cancels it legitimately.',
      },
    ],
    storyResolution:
      'By separating “approaching c” from “plugging in c,” Cauchy’s limit concept gave Newton and Leibniz’s calculus unshakeable logical bedrock.',
  },
  'math-m7-2': {
    storyTitle: 'Why You Can’t Climb From Sea Level to 1,000 Meters Without Crossing 500',
    storyHook:
      'Hike continuously up a mountain trail starting at 0 meters at 8:00 AM and reaching 1,000 meters at noon. Even if you zigzag, rest, or dip into valleys along the way, must there be at least one exact instant when your boots stood at 500.000 meters? Only if the trail has zero teleportation cliffs!',
    contextWhyItMatters:
      'Continuity guarantees existence of equation roots, numerical bisection convergence, equilibrium prices in economics, and smooth spline engineering.',
    basicsPlainLanguage:
      'A function is **continuous at x = c** when three pieces click together—no pinhole, no jump cliff, no misplaced dot: (1) f(c) is defined, (2) left and right limits agree on L, and (3) **lim_{x→c} f(x) = f(c)**! Once a curve is continuous across [a, b], the **Intermediate Value Theorem (IVT)** guarantees it hits every target height between f(a) and f(b)—trapping roots wherever f(a) and f(b) have opposite signs!',
    foundationalPrinciples: [
      {
        title: 'Continuity Means Limit Equals Function Value',
        explanation:
          'When lim_{x→c} f(x) = f(c), the curve passes right through its expected target dot so limits evaluate by direct substitution.',
      },
      {
        title: 'Mismatched One-Sided Limits Create Step Jumps',
        explanation:
          'Postage rates, digital switches, and phase transitions jump from L⁻ to L⁺ at thresholds, breaking two-sided limits at c.',
      },
      {
        title: 'Sign Changes Trap Roots on Continuous Curves',
        explanation:
          'If continuous f goes from negative f(a) < 0 to positive f(b) > 0, IVT guarantees at least one exact root f(c) = 0 inside (a, b).',
      },
    ],
    storyResolution:
      'Repeatedly halving an interval where continuous f changes sign—the Bisection Method—pins down unfactorable roots like x⁵ + x − 1 = 0 to 15 decimal places in milliseconds.',
  },
  'math-derivative': {
    storyTitle: 'The Speed Camera’s Frozen Split Second',
    storyHook:
      'Imagine a roadside camera snapping a crystal-clear photo of a sprinter accelerating down a track. In that single frozen frame, zero time passes and her shoes move zero inches—yet the radar display confidently flashes 9.4 meters per second. For two thousand years, philosophers wondered how anything could have a speed inside a frozen instant.',
    contextWhyItMatters:
      'Every curving trend in science—from a rocket’s climbing thrust to a fever spiking or a battery draining—changes pace continuously, so we need a clean way to measure steepness right now rather than only on average.',
    basicsPlainLanguage:
      'Start with a straight wheelchair ramp: rise divided by run gives the exact same tilt everywhere. A curving hill has no single tilt, so we pick two nearby points and draw a straight bridge between them. As we slide the second point closer and closer to the first, the curved slice flattens out until that bridge locks onto one unmistakable local steepness.',
    foundationalPrinciples: [
      {
        title: 'Zooming Flattens Smooth Curves',
        explanation:
          'Magnify almost any smooth curve far enough around one spot and its bend fades away, making a tiny neighborhood behave just like a straight ramp.',
      },
      {
        title: 'Average Rates Bracket the Instant',
        explanation:
          'Measuring change across a shrinking window Δt avoids dividing zero by zero while cornering the exact pace at the target moment.',
      },
      {
        title: 'Slope Sign Encodes Direction',
        explanation:
          'A positive tangent slope means the quantity is climbing, a negative slope means it is falling, and zero marks a flat peak or valley.',
      },
    ],
    storyResolution:
      'That trackside camera never divides zero by zero—just like calculus, it measures motion across a vanishingly brief window where the runner’s curving path acts locally straight, turning Zeno’s ancient paradox into everyday engineering.',
  },
  'math-m7-4': {
    storyTitle: 'Growing a Cube by Hair-Thin Paint Coats—and the One Curve Equal to Its Own Slope',
    storyHook:
      'Paint a wafer-thin coat of thickness h onto three meeting faces of an x × x × x wooden cube: the added volume comes from **three** flat square plates of area x²·h (plus tiny edge slivers that vanish faster than h!). In one picture, you just saw why the derivative of x³ is **3x²**!',
    contextWhyItMatters:
      'Differentiation rules turn slow limit algebra into instant mental fluency across polynomials, roots, reciprocals, waves, and exponential models.',
    basicsPlainLanguage:
      'Expanding (x + h)ⁿ reveals **Power Rule d/dx(xⁿ) = n·xⁿ⁻¹**—which works not only for cubes and squares, but also for roots (x^(1/2)) and reciprocals (x⁻¹)! Sums differentiate term-by-term, **d/dx(sin x) = cos x**, **d/dx(cos x) = −sin x**, and remarkably **d/dx(eˣ) = eˣ**—Euler’s exponential is the unique family of curves whose instantaneous growth rate equals its current height at every point!',
    foundationalPrinciples: [
      {
        title: 'Power Rule Covers Roots and Reciprocals Alike',
        explanation:
          'Rewriting √x = x^(1/2) and 1/x² = x⁻² lets n·xⁿ⁻¹ differentiate algebraic expressions without memorizing separate fraction formulas.',
      },
      {
        title: 'Derivatives Respect Sums and Constant Multipliers',
        explanation:
          'Linearity d/dx[af + bg] = af′ + bg′ breaks messy polynomials into bite-sized terms whose standalone constants differentiate to 0.',
      },
      {
        title: 'eˣ Reproduces Itself; Sine Cycles Every 4 Derivatives',
        explanation:
          'Only eˣ equals its own derivative everywhere, while differentiating sin x → cos x → −sin x → −cos x → sin x rotates phase by π/2.',
      },
    ],
    storyResolution:
      'Once proven from the limit definition a single time, these four clean rules differentiate thousands of physics and engineering formulas in seconds.',
  },
  'math-m7-5': {
    storyTitle: 'Gear Trains, Expanding Rectangles & How Neural Networks Learn via the Chain Rule',
    storyHook:
      'Spin Bicycle Gear A 3× faster than the pedals, and Gear B 2× faster than Gear A—every toddler’s gut knows Gear B spins **3 × 2 = 6×** faster! Nearly three centuries after Leibniz wrote dy/dx = (dy/du)·(du/dx), that exact gear-multiplying **Chain Rule** became the backpropagation engine training every modern AI!',
    contextWhyItMatters:
      'Real-world quantities rarely stand alone—composite functions f(g(x)) and multiplied quantities f(x)·g(x) govern waves, thermodynamics, and deep learning.',
    basicsPlainLanguage:
      'Why isn’t (f·g)′ just f′·g′? Picture an expanding f × g rectangle: nudging width by df adds strip **g·df**, and nudging height by dg adds strip **f·dg** (while tiny corner df·dg vanishes!), giving **Product Rule (fg)′ = f′g + fg′**! And for nested functions f(g(x)), the **Chain Rule** differentiates the outer shell at the inner value, then **multiplies by the inner rate**: **d/dx[f(g(x))] = f′(g(x)) · g′(x)**.',
    foundationalPrinciples: [
      {
        title: 'Expanding Rectangles Prove f′g + fg′',
        explanation:
          'Both sides of a product contribute simultaneously: rate of first times second, plus first times rate of second.',
      },
      {
        title: 'Nested Rates Multiply Like Linked Gears',
        explanation:
          'In Leibniz notation dy/dx = (dy/du)(du/dx), outer sensitivity times inner rate propagates change cleanly through any chain of layers.',
      },
      {
        title: 'Quotient Rule Flows Straight From Product + Chain',
        explanation:
          'Differentiating f·(g)⁻¹ recovers (f′g − fg′)/g² automatically—proving advanced rules emerge from two core ideas.',
      },
    ],
    storyResolution:
      'Whether computing d/dx(e⁻³ˣ) = −3e⁻³ˣ or propagating error gradients backward through a 100-layer neural network, the Chain Rule multiplies local rates effortlessly.',
  },
  'math-m7-6': {
    storyTitle: 'Why Soda Cans Have Those Exact Proportions—Finding Peaks Where Tangent Slope Hits Zero',
    storyHook:
      'Toss a ball straight upward: while climbing its velocity is positive (+), while falling its velocity is negative (−), so at the **exact microsecond of maximum height**, its vertical velocity must pass right through **zero**! Calculus turns that simple observation into a universal machine for finding the best possible design.',
    contextWhyItMatters:
      'Calculus optimization minimizes aircraft drag, packaging waste, and AI loss functions while Fermat’s principle of least time explains optical refraction.',
    basicsPlainLanguage:
      'Interior peaks and valleys of a smooth function can occur only at **critical points** where **f′(c) = 0** (flat horizontal tangent!) or f′ is undefined. How do you tell a peak from a valley—or a flat saddle like x³? Check **concavity f″(x)** (the rate at which slope itself bends!): **f″(c) < 0** bends downward like an arch (**local max**), **f″(c) > 0** cups upward like a bowl (**local min**), and sign changes of f″ mark **inflection points**.',
    foundationalPrinciples: [
      {
        title: 'Horizontal Tangents Flag Candidate Extrema',
        explanation:
          'If smooth f′(c) were positive or negative, stepping slightly right or left would beat f(c)—forcing interior extrema to satisfy f′(c) = 0.',
      },
      {
        title: 'Second Derivatives Diagnose Bowl vs. Arch',
        explanation:
          'Negative f″(c) < 0 means slope is dropping from + to − over a peak; positive f″(c) > 0 means slope is rising from − to + through a valley.',
      },
      {
        title: 'Closed Intervals Also Check Boundary Endpoints',
        explanation:
          'On [a, b], global winners live either at interior critical points or right against constraints x = a and x = b.',
      },
    ],
    storyResolution:
      'Setting surface-area derivative A′(r) = 0 solves aluminum-can geometry, riverside fencing, and Snell’s Law of light with one unified workflow.',
  },
  'math-m7-7': {
    storyTitle: 'Tracking a Rocket’s Exact Distance When Its Speed Changes Every Millisecond',
    storyHook:
      'At a steady 60 km/h for 2 hours, distance is just 60 × 2 = 120 km—the area of a flat rectangle on a speed-vs.-time graph. But a Falcon rocket’s speed climbs along a steep curve every millisecond! How do you multiply “rate times time” when the rate refuses to sit still?',
    contextWhyItMatters:
      'Definite integrals ∫ₐᵇ f(x) dx accumulate continuously varying rates into total distance, mechanical work, electric charge, cardiac output, and probability.',
    basicsPlainLanguage:
      'Freeze the rocket’s speed across n tiny time slices of width **Δx = (b − a)/n**: inside each brief slice i, speed barely budges, so distance is a thin rectangle **f(xᵢ*) · Δx**! Summing all n rectangles builds a **Riemann Sum**, and letting **n → ∞ (Δx → 0)** squeezes jagged stair-step error to zero—converging to the exact signed curved area **∫ₐᵇ f(x) dx** (where ∫ is Leibniz’s elongated “S” for *Summa*!).',
    foundationalPrinciples: [
      {
        title: 'Locally Constant Slices Tame Varying Rates',
        explanation:
          'Over a vanishingly brief Δx, any continuous curve acts nearly flat, turning curved accumulation into Σ f(xᵢ*) Δx.',
      },
      {
        title: 'Refining Slice Width Δx → 0 Erases Stair-Step Error',
        explanation:
          'Left, right, and midpoint Riemann sums trap true curved area tighter and tighter until all three converge to one exact integral.',
      },
      {
        title: 'Definite Integrals Track Net Signed Area',
        explanation:
          'Regions above the axis add (+) and regions below subtract (−), so ∫ₐᵇ v(t) dt gives net displacement from start to finish.',
      },
    ],
    storyResolution:
      'By slicing curved reality into thin rectangles and passing to the limit, Riemann integration accumulates any smoothly varying quantity in science.',
  },
  'math-m7-8': {
    storyTitle: 'Newton and Leibniz’s Thunderclap: Why Tangent Slopes and Curved Areas Are Secret Inverses',
    storyHook:
      'For two thousand years after Archimedes, mathematicians treated **tangent slopes** (zooming infinitely far in) and **curved areas** (summing infinitely many slices) as two completely unrelated puzzles. Then in the 1660s–1670s, Isaac Newton and Gottfried Leibniz discovered they are **exact mathematical inverses**—collapsing pages of polygon sums into two lines!',
    contextWhyItMatters:
      'The Fundamental Theorem of Calculus (FTC) is the crown jewel of mathematics—turning integral evaluation into antiderivatives and linking rates to net change.',
    basicsPlainLanguage:
      'Sweep a right wall x across a curve and track accumulated area **A(x) = ∫ₐˣ f(t) dt**. Push that wall tiny distance dx rightward: the newly added area sliver dA is a thin strip of height f(x) and width dx, so **dA / dx = f(x)**—**the derivative of accumulated area IS the curve’s current height (FTC Part 1)**! Consequently, **∫ₐᵇ f(x) dx = F(b) − F(a)** for any antiderivative F′ = f (**FTC Part 2**)!',
    foundationalPrinciples: [
      {
        title: 'Leading-Edge Sliver Proves A′(x) = f(x)',
        explanation:
          'Dividing incremental area strip dA ≈ f(x)·dx by width dx reveals the rate of area accumulation equals boundary height f(x).',
      },
      {
        title: 'Antiderivatives Evaluate Exact Areas Instantly',
        explanation:
          'Instead of summing infinitely many rectangles by hand, finding any F with F′ = f computes ∫ₐᵇ f(x) dx = F(b) − F(a) in one subtraction.',
      },
      {
        title: 'Integrating a Rate Recovers Total Net Change',
        explanation:
          'Integrating velocity F′(t) from a to b yields F(b) − F(a)—final position minus initial position—unifying all of calculus.',
      },
    ],
    storyResolution:
      'Archimedes needed brilliant geometric exhaustion just to find the area under one parabola; armed with F(x) = x³/3, you now solve it in five seconds!',
  },

  // =========================================================================
  // M8: Probability, Statistics & Matrices (8 lessons)
  // =========================================================================
  'math-m8-1': {
    storyTitle: 'A Billionaire Walks Into a Coffee Shop of Nine Teachers',
    storyHook:
      'Nine middle-school teachers sit in a café earning $60,000 a year each. Suddenly a tech billionaire worth $1,000,000,000 a year steps inside to buy an espresso, and a headline trumpets: *“Average Café Customer Makes Over $100 Million!”* Technically the arithmetic mean didn’t miscalculate—so why did it paint a wildly misleading picture?',
    contextWhyItMatters:
      'Choosing between mean and median determines whether economic reports, medical survival times, latency benchmarks, and housing data tell the truth or mislead.',
    basicsPlainLanguage:
      'Think of the **mean** x̄ = (Σxᵢ)/n as the *physical balance fulcrum* of a seesaw: one far-out weight exerts huge torque and drags the fulcrum toward the tail! The **median** simply lines values up in order and picks the middle rank—caring only *that* a point sits on the right, never *how far* out it sits! On symmetric distributions mean ≈ median, while right-skewed data pull **mean > median**.',
    foundationalPrinciples: [
      {
        title: 'Mean Acts as a Torque-Sensitive Fulcrum',
        explanation:
          'Because every data point contributes its exact distance from x̄, a single extreme outlier shifts the arithmetic mean dramatically.',
      },
      {
        title: 'Median Resists Outliers by Rank Alone',
        explanation:
          'Replacing the highest salary of $90k with $1B leaves the middle sorted value untouched, making median ideal for skewed incomes and home prices.',
      },
      {
        title: 'Mean Minus Median Diagnoses Tail Skew',
        explanation:
          'Right-skewed long upper tails pull mean > median, symmetric distributions align mean ≈ median, and left tails pull mean < median.',
      },
    ],
    storyResolution:
      'Reporting the $60,000 median alongside the $100M mean exposes the outlier immediately—turning you into a sharp-eyed reader of real-world statistics.',
  },
  'math-m8-2': {
    storyTitle: 'Two Cities With the Exact Same 20 °C Average—and a Famous 2.4-Million-Vote Poll Disaster',
    storyHook:
      'Coastal San Diego and a continental desert town can share the exact same 20 °C annual mean—yet one wears T-shirts year-round while the other freezes in winter and bakes in summer! Worse still, in 1936 *Literary Digest* polled **2.4 million** Americans and predicted the presidential winner dead wrong, while young George Gallup polled **50,000** randomly and nailed it!',
    contextWhyItMatters:
      'Standard deviation quantifies risk, manufacturing precision, and experimental noise, while random sampling separates valid science from biased big data.',
    basicsPlainLanguage:
      'Measuring spread by raw deviations Σ(xᵢ − μ) always cancels + and − to zero! Squaring deviations makes every distance positive, giving **variance σ²** and root-mean-square typical spread **standard deviation σ = √[Σ(xᵢ − μ)² / N]** in original units. And in data collection, **how** you sample beats **how many**: random sampling eliminates systematic bias, and **randomized controlled experiments** separate true causation from lurking confounders.',
    foundationalPrinciples: [
      {
        title: 'Squaring Deviations Prevents Plus-Minus Cancellation',
        explanation:
          'Taking the square root of average squared distance returns standard deviation σ to original units (°C, meters, dollars).',
      },
      {
        title: 'Unbiased Randomness Beats Biased Millions',
        explanation:
          'Sampling from car-and-telephone registries in 1936 oversampled wealthy voters; a huge biased sample only measures the wrong target more precisely.',
      },
      {
        title: 'Random Assignment Proves Causation Over Correlation',
        explanation:
          'Ice cream sales correlate with sunburns via summer heat (confounder); only randomized experiments balance hidden variables to isolate cause.',
      },
    ],
    storyResolution:
      'Pairing center with spread σ—and insisting on unbiased random design—protects science, medicine, and engineering from costly illusions.',
  },
  'math-m8-3': {
    storyTitle: 'Why Every Fair Shuffle of 52 Cards Has Probably Never Happened Before in Earth’s History',
    storyHook:
      'Riffle-shuffle an ordinary deck of 52 playing cards seven times on your kitchen table. Because 52 choices for the top card times 51 for the second… equals **52! ≈ 8.07 × 10⁶⁷** distinct decks—more than all the atoms making up planet Earth—you are almost certainly holding a card sequence never seen since the dawn of humanity!',
    contextWhyItMatters:
      'Combinatorics (permutations and combinations) underpins cryptographic password strength, statistical mechanics entropy, genetics, and discrete probability.',
    basicsPlainLanguage:
      'By the **Multiplication Principle**, independent stage choices multiply! Arranging k distinct items in a *ranked line* where **order matters** gives **Permutations P(n, k) = n! / (n − k)!** (with 0! = 1). Choosing an *unordered committee or poker hand* of k items collapses all **k!** rearrangements of the same group into one selection—dividing by k! to yield **Combinations C(n, k) = n! / [k!(n − k)!]**!',
    foundationalPrinciples: [
      {
        title: 'Sequential Choices Multiply Sample Spaces',
        explanation:
          'Four independent 10-digit PIN wheels produce 10⁴ = 10,000 codes, explaining how modest lengths create astronomical security spaces.',
      },
      {
        title: 'Dividing by k! Collapses Duplicate Orderings',
        explanation:
          'Every k-person committee was counted k! times as different podium lineups in P(n, k), proving C(n, k) = P(n, k) / k! visually.',
      },
      {
        title: 'Choosing k In Mirrors Leaving n − k Out',
        explanation:
          'Selecting 2 winners from 10 people automatically picks 8 non-winners, guaranteeing symmetry C(n, k) = C(n, n − k).',
      },
    ],
    storyResolution:
      'One crisp question—“Does swapping Alice and Bob change the outcome?”—tells you instantly whether to keep order P(n, k) or divide out k! into C(n, k).',
  },
  'math-m8-4': {
    storyTitle: 'The 95%-Accurate Medical Test Paradox—Why Positive Still Means 84% Healthy',
    storyHook:
      'Suppose a rare condition affects **1 in 100** people, and you take a screening test that catches **95%** of true cases and gives only a **5%** false alarm among healthy people. Your result flashes **POSITIVE**—most people (and even many doctors in famous studies!) panic and guess a 95% chance of disease, when the true probability is **under 16%**!',
    contextWhyItMatters:
      'Bayes’ Theorem is the mathematical law of rational belief updating—powering medical diagnostics, spam filters, autonomous robot localization, and AI.',
    basicsPlainLanguage:
      'Count **1,000 real people** instead of guessing! Only 1% (**10 people**) actually have the condition, yielding ~**9.5 true positives**. Meanwhile, 99% (**990 people**) are healthy—and 5% false alarms among 990 healthy people produce **49.5 false positives**! Out of 9.5 + 49.5 = **59 total positive flags**, only 9.5 are true cases: **9.5 / 59 ≈ 16.1%**! That exact ratio of true positives to *all* positives is **Bayes’ Theorem**.',
    foundationalPrinciples: [
      {
        title: 'Natural Frequency Trees Beat Base-Rate Neglect',
        explanation:
          'Splitting 1,000 people into prevalence branches makes it visually obvious when false alarms from a huge healthy majority outnumber rare true cases.',
      },
      {
        title: 'Conditioning Shrinks the Denominator Universe',
        explanation:
          'P(A | B) = P(A ∩ B) / P(B) zooms our universe strictly onto observed event B, asking what fraction of B also belongs to A.',
      },
      {
        title: 'Repeat Independent Evidence Multiplies Confidence',
        explanation:
          'Feeding 16.1% as the new prior into a second independent test jumps posterior certainty past 78%—how science converges on truth.',
      },
    ],
    storyResolution:
      'Thomas Bayes’ eighteenth-century rule rescues us from base-rate neglect—showing new evidence updates prior odds rather than replacing them.',
  },
  'math-m8-5': {
    storyTitle: 'Unpredictable on One Spin, Clockwork on One Million: How Insurance and Casinos Work',
    storyHook:
      'Watch a single spin of a 38-slot roulette wheel and nobody on Earth can predict where the ivory ball will drop. Yet at midnight on December 31, the casino’s finance team knows its net revenue across a million spins to a fraction of a percent! How does wild short-run randomness crystallize into ironclad long-run certainty?',
    contextWhyItMatters:
      'Expected value E[X] and the Law of Large Numbers govern insurance pricing, financial portfolios, clinical trial sample sizing, and quantum measurements.',
    basicsPlainLanguage:
      'A **random variable X** attaches a numerical payoff to each chance outcome, and its **expected value E[X] = Σ xᵢ · P(xᵢ)** is the probability-weighted center of mass (long-run average per trial—even if E[X] = 3.5 on a fair die never appears on one roll!). By the **Law of Large Numbers**, as independent trials n → ∞, sample average X̄ₙ converges toward E[X]—never by “due” streak magic (Gambler’s Fallacy), but by **dilution over n**!',
    foundationalPrinciples: [
      {
        title: 'Expected Value Weighs Payoffs by Probability',
        explanation:
          'Computing E[X] = Σ xᵢP(xᵢ) prices fair games (E[X] = 0), insurance premiums, and decision trees under uncertainty.',
      },
      {
        title: 'Expectation Is Always Linear—Even When Dependent',
        explanation:
          'Remarkably, E[X + Y] = E[X] + E[Y] holds for ANY random variables, turning complex multi-part sums into one-line calculations.',
      },
      {
        title: 'Large Samples Dilute Early Swings, Never “Cancel” Them',
        explanation:
          'Fair coins have zero memory after 10 heads (still 50/50 next flip!); proportions settle to 0.5 because early surpluses divide by huge n.',
      },
    ],
    storyResolution:
      'Individual randomness and collective predictability coexist peacefully—making E[X] the compass for every rational decision under uncertainty.',
  },
  'math-m8-6': {
    storyTitle: 'Galton’s Pegboard Bell Curve—and Why Cutting Poll Error in Half Needs 4× the Voters',
    storyHook:
      'Drop thousands of steel beads through Sir Francis Galton’s triangular grid of pins: each bead bounces randomly left or right at every peg, yet at the bottom they pile up into one breathtakingly symmetric **bell curve**! Even stranger: if a 1,000-voter poll has a ±3% margin of error, polling 2,000 voters does *not* cut error to ±1.5%—you need **4,000**!',
    contextWhyItMatters:
      'The Normal distribution, Z-scores, and √n standard error form the backbone of scientific error bars, clinical trials, quality control, and particle physics.',
    basicsPlainLanguage:
      'By the **Central Limit Theorem**, summing or averaging many small independent random nudges produces a **Normal bell curve N(μ, σ)**—where **~68%** of values fall within ±1σ, **~95%** within ±2σ, and **~99.7%** within ±3σ! A **Z-score z = (x − μ)/σ** measures any observation in universal SD units, while sample averages tighten with **standard error SE = σ / √n**—imposing the famous **Square-Root Law** where 2× precision demands 4× data!',
    foundationalPrinciples: [
      {
        title: 'Z-Scores Create One Universal Yardstick',
        explanation:
          'Converting (x − μ)/σ compares apples and oranges—exam scores, heights, or astronomical signals—by exact standard deviations from mean.',
      },
      {
        title: '68–95–99.7 Anchors Instant Intuition',
        explanation:
          'Roughly 95% of normal outcomes land inside μ ± 2σ, flagging anything beyond |z| > 3 (or 5σ in physics) as extraordinarily rare by chance.',
      },
      {
        title: 'Precision Scales With √n, Never Linearly With n',
        explanation:
          'Because SE = σ / √n, cutting uncertainty by factor k requires k² times as many independent measurements.',
      },
    ],
    storyResolution:
      'From Galton’s bouncing beads to CERN’s 5σ Higgs boson discovery, the Gaussian bell curve and σ/√n rule how humanity separates signal from noise.',
  },
  'math-m8-7': {
    storyTitle: 'Stop Seeing Four Dry Numbers—Watch a 2×2 Matrix Stretch and Spin All of Space!',
    storyHook:
      'Too many courses introduce a 2×2 matrix as a tedious tax-form table of row-by-column arithmetic. Instead, picture every photo zoom, 3D video-game camera turn, and robotic wrist twist on your screen: one compact 2×2 matrix is a geometric machine that warps the entire 2D plane at once—and one single formula tells if space got crushed flat!',
    contextWhyItMatters:
      'Linear transformations and determinants power 3D graphics engines, quantum operators, multivariable Jacobian integrals, and neural-network weight layers.',
    basicsPlainLanguage:
      'Watch where unit basis arrows **î = ⟨1, 0⟩** and **ĵ = ⟨0, 1⟩** land! In **A = [[a, b], [c, d]]**, Column 1 ⟨a, c⟩ is **literally where î lands**, and Column 2 ⟨b, d⟩ is **where ĵ lands**—so A⟨x, y⟩ = x⟨a, c⟩ + y⟨b, d⟩ moves the whole grid linearly! Meanwhile, the unit 1×1 square morphs into a parallelogram of signed area **det(A) = ad − bc**: if det(A) = 0, space squashes onto a 1D line and A cannot be inverted!',
    foundationalPrinciples: [
      {
        title: 'Matrix Columns Are Transformed Basis Vectors',
        explanation:
          'Asking “Where do ⟨1, 0⟩ and ⟨0, 1⟩ go?” lets you write down rotation, reflection, shear, and scaling matrices with zero memorization.',
      },
      {
        title: 'Determinant ad − bc Measures Signed Area Scale',
        explanation:
          'Every shape’s area multiplies by |det(A)|, while det(A) < 0 signals a mirror flip reversing plane orientation.',
      },
      {
        title: 'Nonzero Determinant Certifies Invertibility',
        explanation:
          'A system Ax = b has a unique reversible solution x = A⁻¹b for every b if and only if det(A) ≠ 0 prevents dimensional collapse.',
      },
    ],
    storyResolution:
      'Seeing matrices as geometric grid transformations—and determinants as area multipliers—turns university Linear Algebra into visual intuition.',
  },
  'math-m8-8': {
    storyTitle: 'Touching Down on Mars: Where Calculus, Matrices, and Bayes Work as One',
    storyHook:
      'During the “seven minutes of terror” as a robotic lander plunges through Mars’s thin atmosphere toward a crater rim, no single branch of math can land it alone: gravity and thrusters obey **calculus**, 3D attitude frames rotate via **matrices**, and noisy radar altimeters update via **probability and Bayes**—all inside the same millisecond loop!',
    contextWhyItMatters:
      'Every frontier in 1st-year university STEM—climate science, quantitative finance, robotics, epidemiology, and AI—synthesizes Differential Equations, Linear Algebra, and Probability.',
    basicsPlainLanguage:
      'Look how far you have climbed from positional zeros in M1.1! **Calculus** models continuous laws where rate depends on current state (**differential equations dy/dt = ky**, solved by y₀eᵏᵗ or logistic carrying capacities); **Linear Algebra** evolves coupled multi-variable vectors via **x_{t+1} = A·x_t**; and **Probability & Statistics** tame sensor noise via **σ/√n** and **Bayes updates** (the exact heart of the Kalman Filter guiding spacecraft!).',
    foundationalPrinciples: [
      {
        title: 'Differential Equations Express Physical Laws Directly',
        explanation:
          'Nature writes laws as relationships between a state y(t) and its derivative dy/dt—connecting M5 exponentials and M7 calculus.',
      },
      {
        title: 'Linear Algebra Scales Models to Many Dimensions',
        explanation:
          'Packing position, velocity, and orientation into state vectors lets matrix equations update coupled systems simultaneously.',
      },
      {
        title: 'Probabilistic Filtering Blends Physics With Noisy Data',
        explanation:
          'Averaging independent sensors (σ/√n) and weighting predictions against measurements via Bayes turns uncertain readings into pinpoint navigation.',
      },
    ],
    storyResolution:
      'From Babylonia’s placeholder zero to spacecraft descent equations, you now command the complete conceptual toolkit of first-year university mathematics!',
  },

  // =========================================================================
  // MC: The Birth of Calculus — Zeno to Newton & Leibniz (5 lessons)
  // =========================================================================
  'math-mc-1': {
    storyTitle: 'Zeno’s Colonnade & Why Halving a Room Forever Still Takes Only Two Seconds',
    storyHook:
      'Around 450 BCE in sun-baked Elea, Zeno asked a deceptively simple question: if crossing half a room takes 1 second, crossing half of what remains takes ½ second, and crossing half of what remains takes ¼ second without end, how can anyone ever reach the far wall—or overtake a crawling tortoise—in finite time?',
    contextWhyItMatters:
      'Working through Zeno’s room-crossing birthed one of humanity’s deepest insights: an infinite process can approach a crisp finite limit rather than going on forever.',
    basicsPlainLanguage:
      'Ancient thinkers equated “infinitely many steps” with “infinite elapsed time.” Yet when you walk at steady speed, each halved distance slice also takes **half as much time**: 1 + ½ + ¼ + ⅛ + … seconds! After N halvings, elapsed time is **2 − (½)ᴺ⁻¹**, pressing ever tighter against a solid ceiling—the **limit 2.000 seconds**! In Achilles vs. the Tortoise, Zeno’s narration secretly slows the clock down by 5× on each catch-up stage so his story never looks past t = 10.0 seconds.',
    foundationalPrinciples: [
      {
        title: 'Infinitely Many Pieces Need Not Take Infinite Time',
        explanation:
          'When each remaining distance step and time interval shrink together by constant ratio r with |r| < 1, their running sum stays permanently bounded.',
      },
      {
        title: 'A Limit Is a Finite Ceiling, Not Endless Wandering',
        explanation:
          'Partial sums Sₙ = 2 − (½)ᴺ⁻¹ leave a gap (½)ᴺ⁻¹ that shrinks smaller than any tiny threshold, locking onto the exact limit 2 seconds.',
      },
      {
        title: 'Zeno’s Catch-Up Camera Freezes Before Overtake Time',
        explanation:
          'Tracking only the moments Achilles reaches the Tortoise’s previous spots restricts time to t < 10.0 s; a continuous clock glides right past 10 s.',
      },
    ],
    storyResolution:
      'Realizing that 1 + ½ + ¼ + ⅛ + … lands on a finite limit of 2 seconds—rather than running on forever—planted the seed for every limit and infinite series in calculus.',
  },
  'math-mc-2': {
    storyTitle: 'Zeno’s Frozen Bronze Arrow & the Two-Millennium Fear of Zero Over Zero',
    storyHook:
      'Zeno’s sharpest riddle froze Greek physics in its tracks for two thousand years: look at a flying bronze arrow at one single instant (Δt = 0). In zero elapsed time it travels zero inches (Δx = 0) and occupies a space equal to itself—just like a motionless arrow on a table! How can an arrow have a speed inside an instant where nothing moves?',
    contextWhyItMatters:
      'Answering Zeno’s Arrow required inventing differential calculus—defining instantaneous velocity not as meaningless 0/0, but as the limit of Δx/Δt over shrinking windows.',
    basicsPlainLanguage:
      'At one isolated Δt = 0 snapshot, Δx/Δt collapses into undefined **0/0**, which is why Euclidean geometry banished motion and clung to static shapes! Calculus breaks Zeno’s spell by opening a tiny **nonzero** shutter window Δt > 0 around t₀: zooming 100× into a smooth curve x(t) flattens its quadratic bend (Δt)² ten-thousand-fold until the path behaves like a straight Descartes ramp whose slope Δx/Δt locks onto one exact instantaneous speed as Δt → 0!',
    foundationalPrinciples: [
      {
        title: 'One Isolated Snapshot Cannot Distinguish Speed From Rest',
        explanation:
          'Inside a single frozen Δt = 0 frame, zero divided by zero is algebraically indeterminate—motion lives in how position relates across nearby instants.',
      },
      {
        title: 'Nonzero Shutter Windows Cancel the Zero Factor Cleanly',
        explanation:
          'Keeping Δt ≠ 0 lets Δt divide out of [x(t₀ + Δt) − x(t₀)] / Δt before passing to the limit Δt → 0, avoiding 0/0 entirely.',
      },
      {
        title: 'Magnification Turns Smooth Curves Locally Straight',
        explanation:
          'Shrinking Δt by 100× crushes curved (Δt)² terms by 10,000×, revealing one unmistakable local tangent steepness right at t₀.',
      },
    ],
    storyResolution:
      'Zeno mattered because he exposed why static arithmetic fails at Δt = 0—forcing thinkers from Descartes to Newton and Leibniz to invent the derivative limit!',
  },
  'math-mc-3': {
    storyTitle: 'Woolsthorpe 1666: How Plague-Year Isolation Connected an Orchard Apple to the Moon',
    storyHook:
      'When bubonic plague closed Cambridge University in 1665, 23-year-old Isaac Newton retreated to his family farm at Woolsthorpe. Watching an apple fall in the orchard while the Moon hung 60 Earth-radii overhead, he wondered: could the Moon be falling toward Earth every single second under the exact same gravity—and why did proving it require a brand-new mathematics of motion?',
    contextWhyItMatters:
      'Newton invented calculus (“flowing fluents and fluxions”) to unite Galileo’s earthly falling bodies with Kepler’s elliptical planetary orbits under one universal 1/r² clockwork law.',
    basicsPlainLanguage:
      'Instead of Zeno’s frozen points, Newton imagined curves traced by continuously **flowing quantities (fluents, y)** moving at instantaneous **speeds (fluxions, ẏ)** over an evanescent moment *o* → 0—turning Galileo’s ramp distance y = t² into speed ẏ = 2t! Testing gravity from Earth’s surface (1 R_E, where an apple drops 4.90 m in 1 s) out to the Moon (60 R_E), diluting by **60² = 3,600** predicts a lunar 1-second drop of **1.36 millimeters**—bending straight inertia into closed **Kepler ellipses**!',
    foundationalPrinciples: [
      {
        title: 'Fluents and Fluxions Track Continuous Motion Directly',
        explanation:
          'Expanding [(t + o)² − t²] / o = 2t + o and letting moment o vanish turns any power curve y = tⁿ into instantaneous rate ẏ = n·tⁿ⁻¹.',
      },
      {
        title: 'Orbiting Is Continuous Falling Around a Curved Earth',
        explanation:
          'Every second the Moon coasts forward tangentially while falling 1.36 mm toward Earth, matching the 4.90 m orchard drop diluted by 60² = 3,600.',
      },
      {
        title: 'Inverse-Square 1/r² Uniquely Closes Kepler Ellipses',
        explanation:
          'Along an eccentric orbit, distance, pull, and angle shift every millisecond; calculus proves 1/r² force alone locks planets into non-precessing Kepler ellipses.',
      },
    ],
    storyResolution:
      'Coaxed into print by Edmond Halley in the 1687 Principia, Newton’s plague-year calculus united heaven and Earth into one predictable Clockwork Universe.',
  },
  'math-mc-4': {
    storyTitle: 'Candlelight in Paris & Fury in London: Leibniz’s dy/dx, ∫, and the Royal Society War',
    storyHook:
      'Because secretive Newton locked his 1666 fluxion papers in a drawer for decades, German diplomat Gottfried Wilhelm Leibniz independently discovered calculus in Paris in November 1675—inventing the iconic dy/dx and elongated-S integral ∫ symbols we still write today! Why did their clash erupt into science’s bitterest feud, and why did Leibniz’s symbols win the world?',
    contextWhyItMatters:
      'Well-chosen mathematical notation acts as cognitive leverage: naming both differentials in dy/dx and ∫ y dx makes the Chain Rule, unit checking, and integration transparent.',
    basicsPlainLanguage:
      'Studying Blaise Pascal’s tiny **characteristic right triangle** on a curve (tiny run **dx**, tiny rise **dy**) and thin vertical area ribbons (**y · dx**), Leibniz crafted symbols that visually explain themselves: **dy/dx** for tangent slope and **∫ y dx** (an elongated *S* for Latin *Summa*) for accumulated ribbon sum! When quantities link like gears x → u → y, writing **dy/dx = (dy/du) · (du/dx)** lets intermediate **du** and physical units cancel like fractions—even after Newton secretly authored the 1712 Royal Society report condemning Leibniz!',
    foundationalPrinciples: [
      {
        title: 'The Characteristic Triangle Encodes Local Slope as dy/dx',
        explanation:
          'Naming infinitesimal rise dy over run dx preserves the visible rise-over-run fraction structure all the way to the tangent limit.',
      },
      {
        title: 'Elongated S (∫ y dx) Records Height Times Thin Width',
        explanation:
          'Writing dx explicitly inside ∫ f(x) dx reminds you every integral sums thin geometric strips of height f(x) and width dx—essential during u-substitution.',
      },
      {
        title: 'Explicit Differentials Make Linked Rates Self-Canceling',
        explanation:
          'In dy/dx = (dy/du)·(du/dx), intermediate gear rates multiply cleanly while British boycott of dy/dx stalled English mathematics for a century.',
      },
    ],
    storyResolution:
      'History honors both co-inventors—Newton’s physical insight and first discovery alongside Leibniz’s independent invention and immortal dy/dx and ∫ language.',
  },
  'math-mc-5': {
    storyTitle: 'From Archimedes’ Exhausting Triangles to the Two-Line Thunderclap That United Calculus',
    storyHook:
      'Around 250 BCE in Syracuse, Archimedes spent 24 virtuosic geometric propositions stuffing infinitely many triangles (1, 3, 7, 15, 31…) inside one parabolic arch just to prove its area equals 32/3. For 1,900 years, nobody dreamed **curved areas** had anything to do with **tangent slopes**—until one golden leading-edge ribbon revealed they are secret inverses!',
    contextWhyItMatters:
      'The Fundamental Theorem of Calculus unites differential and integral calculus into one inverse engine, turning centuries-hard area puzzles into two lines of antiderivative algebra.',
    basicsPlainLanguage:
      'Sweep a vertical golden wall x rightward across any curve f(t) and watch accumulated area **A(x) = ∫₀ˣ f(t) dt** grow. Nudging that wall forward by tiny step **dx** adds one thin vertical ribbon of height f(x) and width dx, so added area is **dA = f(x) · dx**! Divide both sides by dx and witness the miracle: **A′(x) = dA/dx = f(x)**—**the tangent slope of the area curve IS the height of the original curve**! Therefore, finding area reduces to reversing differentiation: **∫ₐᵇ f(x) dx = F(b) − F(a)** wherever F′ = f!',
    foundationalPrinciples: [
      {
        title: 'The Leading-Edge Ribbon Proves dA/dx Equals Height f(x)',
        explanation:
          'Every time the right boundary moves by dx, accumulated area grows at an instantaneous rate equal to the boundary ribbon’s current height f(x).',
      },
      {
        title: 'Differentiation and Integration Undo Each Other Cleanly',
        explanation:
          'Taking derivatives turns total accumulation into instantaneous rate; integrating turns instantaneous rate right back into total net change.',
      },
      {
        title: 'Antiderivatives Replace Infinite Polygon Exhaustion',
        explanation:
          'Instead of summing infinitely many triangles curve by curve like Archimedes, reversing one derivative rule evaluates F(b) − F(a) in seconds.',
      },
    ],
    storyResolution:
      'From Zeno’s 2-second room limit and Frozen Arrow to Newton’s falling Moon and Leibniz’s golden ribbon dA = f(x) dx, the 2,100-year birth of calculus is now yours!',
  },
};

