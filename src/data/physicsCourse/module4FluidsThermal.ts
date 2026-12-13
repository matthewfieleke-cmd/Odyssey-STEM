import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_4_FLUIDS_THERMAL: Lesson[] = [
  // P4.1
  buildPhysicsCourseLesson({
    id: 'phys-c-4-1',
    courseCode: 'P4.1',
    unitId: 'phys-m4',
    title: 'Density (ρ = m / V) & Material Fingerprints',
    subtitle: 'How Archimedes caught a dishonest royal goldsmith in a bathtub without scratching King Hiero’s crown.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS1 · Intensive Property ρ = m / V & Displacement Volume',
    prerequisiteIds: ['phys-c-1-1'],
    prerequisites: ['SI mass & volume units (P1.1)'],
    centralQuestion: 'Why does cutting a solid copper bar in half cut mass and volume in half yet leave density completely unchanged?',
    interactionSummary: 'Slide Block Density across 200 to 1,800 kg/m³ in the Density & Floating Lab to compare light pine, ice, water, and dense stone.',
    observableOutcome: 'Calculate mass, volume, or density ρ = m / V (converting cleanly between g/cm³ and kg/m³) and distinguish intrinsic material density from bulk hollow density.',
    buildDiscover: {
      title: 'Test Material Densities Against Water (1,000 kg/m³)',
      prompt:
        'Slide **Block Density (`ρ = m / V`)** in the {{term:hydrostatic-pressure|Density & Floating Lab}} from `600 kg/m³` (seasoned oak) up to `900 kg/m³` (ice), `1,000 kg/m³` (fresh water), and `1,500 kg/m³` (brick). Watch the submerged percentage track `ρ_block / ρ_water`!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'density-buoyancy',
        initialDensity: 600,
      },
      insightCallout:
        'Unit-conversion goldmine: 1 g/cm³ equals 1,000 kg/m³ (because 1 m³ holds a MILLION cubic centimeters: 100 × 100 × 100 = 10⁶ cm³)!',
    },
    whyItWorks: {
      title: 'Mass Packed Per Cubic Meter (ρ = m / V)',
      prompt:
        'Mass `m` and volume `V` are *extensive* (double the sample, double both), so their ratio **density (`ρ`, Greek letter *rho*)** cancels sample size completely—acting as a pure material fingerprint (`water = 1,000 kg/m³`, `aluminum = 2,700 kg/m³`, `gold = 19,300 kg/m³`):',
      equation: 'ρ = m / V     ⇔     m = ρ · V     (1 g/cm³ = 1,000 kg/m³)',
      equationCaption: 'Submerging any irregular crown or rock completely underwater displaces an overflow volume V_water equal to its exact solid volume!',
      workedExample: {
        title: 'Testing a Suspected "Pure Gold" Medal by Water Displacement',
        problem: 'An antique medal has mass m = 386 g and pushes up a graduated cylinder’s water level by ΔV = 35.0 cm³. Could it be solid pure gold (ρ_gold = 19.3 g/cm³)?',
        steps: [
          {
            expression: 'ρ_medal = m / V = 386 g / 35.0 cm³ = 11.03 g/cm³   (= 11,030 kg/m³)',
            explanation: 'Divide measured mass by displaced water volume.',
          },
          {
            expression: '11.03 g/cm³ ≪ 19.3 g/cm³   (matches silver/lead alloy, NOT pure gold!)',
            explanation: 'Pure 386 g gold would occupy only 386 / 19.3 = 20.0 cm³—the extra 15 cm³ exposes cheaper lighter metal inside!',
          },
        ],
        takeaway: 'Carving hollow air space inside dense steel lowers AVERAGE bulk density m_total / V_outer below 1,000 kg/m³!',
      },
      goDeeper: {
        title: 'Atomic Mass vs. Crystal Lattice Spacing Sets ρ',
        formula: 'ρ = (Z · M_molar) / (N_A · a_cell³)',
        body: 'Why is osmium (22.6 g/cm³) more than twenty times denser than liquid water, and why does solid ice (0.917 g/cm³) expand to become LESS dense than 4 °C liquid water (1.000 g/cm³)? Macroscopic density reflects two microscopic numbers: nuclear mass per atom AND how tightly chemical bonds pack atoms together. Freezing water locks H₂O into open hexagonal hydrogen-bond rings ~9% roomier than liquid water!',
        dimensionalOrEngineeringNote:
          'Without ice’s anomalous ρ_ice < ρ_water floating lid, winter lakes would freeze solid from the bottom up, wiping out temperate freshwater ecosystems.',
      },
    },
    yourTurn: {
      title: 'Calculate Mass of an Aluminum Aerospace Spar',
      prompt: 'Solid aluminum has density **`ρ = 2,700 kg/m³`**. What is the mass (in **`kg`**) of a machined aluminum wing beam whose solid volume is **`V = 0.020 m³`** (`20 liters`)?',
      mathInput: {
        prompt: 'Enter mass m = ρ · V in kilograms (kg):',
        correctAnswer: 54,
        acceptedAnswers: ['54', '54.0'],
        unit: 'kg',
        hint: 'Multiply density 2,700 kg/m³ by volume 0.020 m³.',
        explanation: 'Spot on! m = (2,700 kg/m³)(0.020 m³) = 54 kg (whereas solid steel of equal volume at 7,850 kg/m³ would weigh 157 kg!).',
        misconceptions: [
          {
            value: '540',
            feedback: 'Check the decimal place on 0.020: 2,700 × 0.02 = 54 kg (0.20 m³ would be 540 kg).',
          },
          {
            value: '135000',
            feedback: 'You divided ρ / V instead of multiplying! Check units: (kg/m³) × m³ cancels m³ to give kg.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Slicing a Uniform Granite Core in Two',
      prompt: 'A geologist saws a uniform `6.0 kg` cylindrical core of solid granite (`ρ = 2,750 kg/m³`) into a small `1.5 kg` piece and a large `4.5 kg` piece.',
      quizPrompt: 'How does the density of the small `1.5 kg` piece compare to the density of the `4.5 kg` piece?',
      options: [
        {
          id: 'a',
          label: 'The 1.5 kg piece has 1/3 the density of the 4.5 kg piece',
          isCorrect: false,
          feedback: 'Having 1/3 the mass comes with having 1/3 the volume—so their ratio m / V stays unchanged!',
        },
        {
          id: 'b',
          label: 'Both pieces have the exact same density of 2,750 kg/m³',
          isCorrect: true,
          feedback: 'Exactly! Density is an intensive property: Quartering both mass (1.5 kg) and volume (¼ V) cancels the ¼ top and bottom.',
        },
        {
          id: 'c',
          label: 'The 1.5 kg piece has 3× higher density because its mass is packed into smaller space',
          isCorrect: false,
          feedback: 'Smaller volume holds proportionally smaller mass—atomic spacing inside the granite crystal did not change when sawed.',
        },
        {
          id: 'd',
          label: 'Their densities add up to 2,750 kg/m³ (687.5 and 2,062.5 kg/m³)',
          isCorrect: false,
          feedback: 'Masses and volumes add when pieces combine, NEVER intensive ratios like density or temperature!',
        },
      ],
    },
  }),

  // P4.2
  buildPhysicsCourseLesson({
    id: 'phys-c-4-2',
    courseCode: 'P4.2',
    unitId: 'phys-m4',
    title: 'Hydrostatic Pressure (P = P₀ + ρgh) & Hydraulic Lift',
    subtitle: 'Why diving 10 meters into a narrow backyard well pops your eardrums just as hard as diving 10 meters in the Pacific Ocean!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 2 / Univ Fluids · Hydrostatics & Pascal’s Principle',
    prerequisiteIds: ['phys-c-4-1'],
    prerequisites: ['Density ρ (P4.1)', 'Force & area'],
    centralQuestion: 'Why does underwater pressure depend strictly on vertical depth h rather than lake width—and how does hydraulic fluid multiply force?',
    interactionSummary: 'Lower the depth probe from 0 m to 30 m in the Hydrostatic Pressure Lab to watch gauge pressure ρgh add ~1 atm every 10.3 m of water.',
    observableOutcome: 'Compute gauge pressure ρgh and absolute pressure P₀ + ρgh in pascals (Pa = N/m²), and apply Pascal’s hydraulic ratio F₂/A₂ = F₁/A₁.',
    buildDiscover: {
      title: 'Dive From Surface (1 atm) Down to 30 Meters',
      prompt:
        'Slide **Probe Depth (`h`)** in the {{term:hydrostatic-pressure|Hydrostatic Pressure Lab}} from `0 m` (`101.3 kPa = 1.00 atm`) to **`10 m`** (`~199 kPa ≈ 2 atm`) and **`20 m`** (`~3 atm`). Every ~`10.3 m` of fresh water stacks **one entire extra atmosphere** of overhead weight onto every square centimeter!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'fluid-pressure',
        initialDepthM: 10,
      },
      insightCallout:
        'Pascal’s Barrel Bust (1646): Blaise Pascal poured a single mug of water down a tall, hair-thin vertical tube sealed into a wooden wine barrel—height h alone spiked ρgh enough to burst the barrel staves!',
    },
    whyItWorks: {
      title: 'Fluid Column Weight Per Area + Pascal’s Multiplier',
      prompt:
        '**Pressure (`P = F / A`, in pascals `1 Pa = 1 N/m²`)** measures perpendicular squeeze per square meter. A vertical fluid column of area `A` and depth `h` has volume `A·h`, mass `ρAh`, and weight `ρAhg`—dividing by `A` cancels area and adds atop surface atmospheric pressure `P₀ ≈ 101.3 kPa`:',
      equation: 'P_abs = P₀ + ρ g h     (P_gauge = ρ g h)     |     Hydraulics: F₁ / A₁ = F₂ / A₂',
      equationCaption: 'Gauge pressure (tire gauges!) reads excess ρgh above P₀; absolute pressure includes the 101.3 kPa blanket of air above the lake.',
      workedExample: {
        title: 'Submersible Window Force & Hydraulic Garage Lift',
        problem: '(a) Find gauge pressure at h = 20 m in fresh water (ρ = 1,000 kg/m³, g = 9.8 m/s²). (b) In a hydraulic jack with piston areas A₁ = 2 cm² and A₂ = 40 cm², what input push F₁ lifts an F₂ = 12,000 N car?',
        steps: [
          {
            expression: 'P_gauge = (1,000 kg/m³)(9.8 m/s²)(20 m) = 196,000 Pa = 196 kPa',
            explanation: 'Adding P₀ = 101.3 kPa gives P_abs = 297.3 kPa (~2.93 atmospheres).',
          },
          {
            expression: 'Pascal’s Principle: F₁ = F₂ · (A₁ / A₂) = 12,000 N × (2 / 40) = 600 N',
            explanation: '20× area ratio multiplies force 20×—while conserving energy W₁ = W₂ by pushing piston 1 twenty times farther (d₁ = 20 d₂)!',
          },
        ],
        takeaway: 'Hydraulics multiply FORCE, never ENERGY: gaining 20× force always costs 20× stroke distance (F₁d₁ = F₂d₂).',
      },
      goDeeper: {
        title: 'Differential Hydrostatic Gradient dP/dy = −ρg & Continuity/Bernoulli Preview',
        formula: 'dP / dh = ρ g     |     Moving ideal fluid (Bernoulli): P + ½ ρ v² + ρ g y = constant',
        body: 'In compressible fluids like Earth’s atmosphere where air density ρ ∝ P drops with altitude, integrating dP/dy = −ρg yields an exponential barometer curve P(y) = P₀ exp(−y / H) with scale height H ≈ 8.5 km rather than a straight line! Once a fluid starts flowing smoothly along a pipe (A₁v₁ = A₂v₂), faster constrictions trade static pressure P for dynamic ½ρv² (Bernoulli’s equation).',
        dimensionalOrEngineeringNote:
          'Check units of ρgh: (kg/m³)(m/s²)(m) = kg/(m·s²) = (kg·m/s²)/m² = N/m² = Pa!',
      },
    },
    yourTurn: {
      title: 'Calculate Underwater Gauge Pressure in kPa',
      prompt: 'A diver swims **`15 m`** below the surface of a freshwater mountain lake (`ρ = 1,000 kg/m³`, **`g = 9.8 m/s²`**). What is the **gauge pressure (`P_gauge = ρgh`)** in **kilopascals (`kPa`)**? (`1 kPa = 1,000 Pa`)',
      mathInput: {
        prompt: 'Enter gauge pressure P_gauge in kPa:',
        correctAnswer: 147,
        acceptedAnswers: ['147', '147.0'],
        unit: 'kPa',
        hint: 'Compute 1,000 × 9.8 × 15 in pascals, then divide by 1,000 for kilopascals.',
        explanation: 'Spot on! P_gauge = 1,000 × 9.8 × 15 = 147,000 Pa = 147 kPa (total absolute pressure is 147 + 101.3 = 248.3 kPa).',
        misconceptions: [
          {
            value: '248.3',
            feedback: '248.3 kPa is ABSOLUTE pressure (P₀ + ρgh)! Gauge pressure asks strictly for the water contribution ρgh = 147 kPa.',
          },
          {
            value: '147000',
            feedback: '147,000 is in pascals (Pa); divide by 1,000 to report in kilopascals (147 kPa).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Three Differently Shaped Vases Filled to Equal Height',
      prompt: 'Three flat-bottomed glass vases have the **exact same circular base area `A`** and are filled with water to the **exact same vertical depth `h = 25 cm`**: Vase 1 flares wide like a funnel (holding 3 liters), Vase 2 is straight (1 liter), and Vase 3 necks narrow near the top (0.4 liters).',
      quizPrompt: 'Compare the downward water pressure `P` at the bottom glass base inside the three vases:',
      options: [
        {
          id: 'a',
          label: 'Vase 1 has the highest bottom pressure because it holds 3 liters of water',
          isCorrect: false,
          feedback: 'Slanted outward walls in Vase 1 push upward to support the extra flared water—only vertical depth h sets bottom pressure!',
        },
        {
          id: 'b',
          label: 'Vase 3 has the highest bottom pressure because the narrow neck squeezes the water',
          isCorrect: false,
          feedback: 'Open to the same air at height h = 25 cm, narrow neck walls push downward on the water while keeping bottom pressure equal to P₀ + ρgh.',
        },
        {
          id: 'c',
          label: 'All three vases have the exact same bottom pressure P = P₀ + ρgh',
          isCorrect: true,
          feedback: 'Hydrostatic Paradox conquered! Because ρ, g, and vertical depth h = 0.25 m match identically, bottom pressure is identical across all three vases!',
        },
        {
          id: 'd',
          label: 'Bottom pressure is zero in all three because the water is stationary',
          isCorrect: false,
          feedback: 'Static fluids exert full hydrostatic pressure P₀ + ρgh from gravity stacking fluid layers.',
        },
      ],
    },
  }),

  // P4.3
  buildPhysicsCourseLesson({
    id: 'phys-c-4-3',
    courseCode: 'P4.3',
    unitId: 'phys-m4',
    title: 'Archimedes’ Principle & Buoyant Force (F_B = ρ_fluid V_sub g)',
    subtitle: 'Why a solid 1-liter lead brick and a solid 1-liter aluminum brick feel the EXACT same upward buoyant push when fully dunked!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 2 · Archimedes’ Principle & Apparent Submerged Weight',
    prerequisiteIds: ['phys-c-4-2'],
    prerequisites: ['Hydrostatic pressure P = P₀ + ρgh (P4.2)'],
    centralQuestion: 'Where does upward buoyant force actually come from microscopically—and why does it care about FLUID density rather than object density when submerged?',
    interactionSummary: 'Compare floating vs. sunken blocks in the Density & Floating Lab and trace how deeper bottom pressure minus shallower top pressure creates Archimedes’ lift.',
    observableOutcome: 'Apply F_B = ρ_fluid · V_sub · g to compute submerged apparent weight (mg − F_B) and floating submerged fraction (ρ_obj / ρ_fluid).',
    buildDiscover: {
      title: 'Explore Floating Fraction vs. Full Submergence',
      prompt:
        'In the {{term:archimedes-principle|Density & Floating Lab}}, set **Block Density = `900 kg/m³`** (ice: floats with **`90%` submerged**!) and then **`1,400 kg/m³`** (sinks to **`100%` submerged**). Notice once `100%` submerged, making the block even denser (`1,800 kg/m³`) increases weight `mg` without adding a single newton of extra buoyant lift!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'density-buoyancy',
        initialDensity: 900,
      },
      insightCallout:
        'Why do ~90% of an ocean iceberg hide below the waves? Because ρ_ice (917 kg/m³) ÷ ρ_seawater (1,025 kg/m³) ≈ 0.895 (89.5% submerged)!',
    },
    whyItWorks: {
      title: 'Deeper Bottom Push Minus Shallower Top Push',
      prompt:
        'For a submerged cube of height `h` and face area `A`, upward bottom pressure exceeds downward top pressure by `ΔP = ρ_fluid g h`. Multiplying by `A` gives `ΔP · A = ρ_fluid (A h) g`—proving {{term:archimedes-principle|Archimedes’ Principle}} from pure hydrostatics:',
      equation: 'F_B = ρ_fluid · V_submerged · g     |     Floating (F_B = m_obj g): V_sub / V_total = ρ_obj / ρ_fluid',
      equationCaption: 'Buoyant force ALWAYS equals the weight of the displaced FLUID—using ρ_fluid, never ρ_object!',
      workedExample: {
        title: 'Hoisting a Submerged Granite Block on a Rope',
        problem: 'A solid granite block has volume V = 0.010 m³ (10 liters) and mass m = 27 kg (ρ_granite = 2,700 kg/m³). How hard must a rope pull upward to hold it completely underwater in fresh water (ρ_w = 1,000 kg/m³, g = 9.8 m/s²)?',
        steps: [
          {
            expression: 'Weight in air: F_g = (27 kg)(9.8 m/s²) = 264.6 N   |   F_B = (1,000)(0.010)(9.8) = 98.0 N',
            explanation: 'Pushing aside 10 L (10 kg) of water generates 98.0 N of upward buoyant help.',
          },
          {
            expression: 'Rope tension (apparent weight): T = F_g − F_B = 264.6 N − 98.0 N = 166.6 N',
            explanation: 'The boulder feels 98 N (~10 kg) lighter while submerged—until it breaks the surface into air!',
          },
        ],
        takeaway: 'Fully submerged objects share V_sub = V_total (same V → same F_B!); floating objects adjust V_sub so F_B matches their weight mg.',
      },
      goDeeper: {
        title: 'The Classic Boat-Anchor-in-a-Pond Riddle',
        formula: 'In boat (floating): V_disp = m_anchor / ρ_water   >   Dropped to bottom (sunk): V_disp = m_anchor / ρ_iron',
        body: 'Physicist George Gamow loved asking: you sit in a rowboat on a small swimming pool holding a heavy solid iron anchor, then toss the anchor overboard so it sinks to the pool floor—does the pool’s water level rise, stay the same, or FALL? While riding IN the boat, the heavy anchor forces the hull to displace its FULL WEIGHT of water (m/ρ_water, ~7.8× its volume!); once sunk on the bottom, it displaces only its tiny solid volume (m/ρ_iron)—so the pool water level DROPS!',
        dimensionalOrEngineeringNote:
          'Contrast a melting floating ice cube in fresh water: while floating it displaces m_ice / ρ_water, and once melted into liquid water its volume IS m_ice / ρ_water—so water level stays dead flat!',
      },
    },
    yourTurn: {
      title: 'Calculate Upward Buoyant Force on a Submerged ROV',
      prompt: 'An underwater camera drone of total volume **`V = 0.050 m³`** (`50 liters`) is **completely submerged** in fresh lake water (**`ρ_water = 1,000 kg/m³`**, **`g = 9.8 m/s²`**). What upward buoyant force **`F_B`** (in **`N`**) acts on the drone?',
      mathInput: {
        prompt: 'Enter upward buoyant force F_B in newtons (N):',
        correctAnswer: 490,
        acceptedAnswers: ['490', '490.0'],
        unit: 'N',
        hint: 'Multiply ρ_water (1,000 kg/m³) × V_sub (0.050 m³) × g (9.8 m/s²).',
        explanation: 'Spot on! Displacing 0.050 m³ (50 kg) of fresh water creates F_B = 50 kg × 9.8 m/s² = 490 N of upward lift.',
        misconceptions: [
          {
            value: '50',
            feedback: '50 kg is the MASS of displaced water! Multiply by g = 9.8 m/s² to convert displaced mass into buoyant force in newtons (490 N).',
          },
          {
            value: '49',
            feedback: 'Check decimal placement: 1,000 × 0.050 = 50 kg, and 50 × 9.8 = 490 N (0.005 m³ would be 49 N).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Submerged Lead Brick vs. Submerged Aluminum Brick',
      prompt: 'Brick L (solid lead, `11.3 kg`) and Brick A (solid aluminum, `2.7 kg`) are machined to the **exact same outer dimensions (`1.0 liter` each)** and lowered on strings until **both sit completely underwater** at mid-depth in a tank.',
      quizPrompt: 'Compare the upward buoyant force `F_B` exerted by the water on Brick L versus Brick A:',
      options: [
        {
          id: 'a',
          label: 'Brick L feels ~4.2× larger buoyant force because lead is much heavier',
          isCorrect: false,
          feedback: 'Lead has larger downward weight mg and needs larger string tension T, but WATER pushes purely according to displaced water volume (1.0 L for both)!',
        },
        {
          id: 'b',
          label: 'Brick A feels a larger buoyant force because aluminum is closer to floating',
          isCorrect: false,
          feedback: 'Both sink when released and both push aside the exact same 1.0 liter of water.',
        },
        {
          id: 'c',
          label: 'whichever brick hangs deeper in the tank feels noticeably larger buoyant force',
          isCorrect: false,
          feedback: 'Because water is nearly incompressible, top-to-bottom pressure DIFFERENCE ΔP = ρ_water g h_brick stays identical at 0.5 m or 2.0 m depth!',
        },
        {
          id: 'd',
          label: 'Both bricks experience the exact same 9.8 N upward buoyant force because both displace 1.0 L of water',
          isCorrect: true,
          feedback: 'Archimedes gold star! F_B = ρ_water V_sub g = (1,000)(0.001 m³)(9.8) = 9.8 N on BOTH 1-liter bricks!',
        },
      ],
    },
  }),

  // P4.4
  buildPhysicsCourseLesson({
    id: 'phys-c-4-4',
    courseCode: 'P4.4',
    unitId: 'phys-m4',
    title: 'Floating Steel Hulls: Draft Depth, Freeboard & Seawater Lift',
    subtitle: 'Why cargo ships paint Plimsoll load lines on their hulls—and ride measurably higher when steaming from a freshwater river out into salty ocean.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-ETS1 · Naval Architecture, Draft & Reserve Freeboard',
    prerequisiteIds: ['phys-c-4-3'],
    prerequisites: ['Archimedes’ Principle (P4.3)'],
    centralQuestion: 'How do hull footprint area (L × W), cargo mass M, and water salinity determine exact waterline draft d and storm-safe deck freeboard?',
    interactionSummary: 'Explore floating draft behavior in the Density & Floating Lab and build the exact hull equations you will engineer in Capstone P6.8.',
    observableOutcome: 'Calculate box-barge draft d = M_total / (ρ_water · L · W) and reserve freeboard (H − d) across freshwater and seawater.',
    buildDiscover: {
      title: 'Connect Floating Percentage to Hull Draft Depth',
      prompt:
        'Test bulk densities from `400 kg/m³` (`40%` draft, `60%` dry wall above water!) up to `850 kg/m³` (`85%` draft, dangerously low rim!) in the {{term:archimedes-principle|Floating Lab}}. A hollow steel barge works identically: loading cargo raises bulk density `M_total / (L·W·H)` and sinks the hull deeper until displaced water matches `M_total`!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'density-buoyancy',
        initialDensity: 500,
      },
      insightCallout:
        'In 1876 Samuel Plimsoll passed British law requiring painted waterline marks ("TF" Tropical Fresh, "S" Summer Salt) so greedy owners couldn’t overload ships into sinking when entering less-buoyant rivers!',
    },
    whyItWorks: {
      title: 'Draft Depth Balances Weight; Freeboard Guards Against Waves',
      prompt:
        'For a rectangular barge of length `L`, width `W`, wall height `H`, and total mass `M = m_hull + m_cargo`, submerged volume is `V_sub = L · W · d` (where **`d` is draft** below the waterline). Setting `ρ_water V_sub g = M g` cancels `g` cleanly:',
      equation: 'Draft: d = M_total / (ρ_water · L · W)     |     Freeboard = H − d',
      equationCaption: 'Widening hull width W spreads the same displaced water volume across larger area L·W, making draft d SHALLOWER!',
      workedExample: {
        title: 'River-to-Ocean Draft Shift of a Research Barge',
        problem: 'A rectangular barge (L = 5.0 m, W = 2.0 m, wall height H = 1.0 m) has total loaded mass M = 6,150 kg. Compare its draft d and freeboard in (a) fresh river water (1,000 kg/m³) vs. (b) salty seawater (1,025 kg/m³).',
        steps: [
          {
            expression: 'Fresh river: d_fresh = 6,150 / (1,000 × 5.0 × 2.0) = 0.615 m   ⇒   Freeboard = 0.385 m',
            explanation: 'Displaces 6.15 m³ across 10 m² footprint.',
          },
          {
            expression: 'Salty ocean: d_salt = 6,150 / (1,025 × 10) = 0.600 m   ⇒   Freeboard = 0.400 m (+1.5 cm higher!)',
            explanation: 'Denser seawater supplies 6,150 kg of lift in just 6.00 m³, lifting the deck 1.5 cm higher out of the waves!',
          },
        ],
        takeaway: 'Equal-mass hulls of DIFFERENT widths displace the EXACT SAME liters of water (M / ρ), just spread at different depths d!',
      },
      goDeeper: {
        title: 'Metacentric Height & Why Top-Heavy Ships Capsize',
        formula: 'Righting torque: τ_restore = M g · GM · sin φ     (stable when Metacenter M sits ABOVE Center of Gravity G)',
        body: 'Floating (`d < H`) is not enough—a narrow, top-heavy hull flips upside down in the first wave! When a wide hull rolls slightly by angle φ, the submerged wedge shifts outward toward the tipped side, moving the upward buoyant force line so it creates a restoring torque back upright as long as the geometric metacenter M stays above the ship’s center of mass G.',
        dimensionalOrEngineeringNote:
          'Container ships pump seawater ballast into deep bottom tanks whenever upper decks carry tall stacks, keeping G low and GM safely positive.',
      },
    },
    yourTurn: {
      title: 'Size Freeboard on a Floating Lake Platform',
      prompt: 'A floating dock pontoon has length **`L = 4.0 m`**, width **`W = 2.0 m`**, total wall height **`H = 0.80 m`**, and total loaded mass **`M = 2,400 kg`** in fresh water (**`ρ = 1,000 kg/m³`**). What is its dry **deck freeboard (`H − d`)** above the waterline in meters?',
      mathInput: {
        prompt: 'Enter reserve freeboard (H − d) in meters (m):',
        correctAnswer: 0.5,
        acceptedAnswers: ['0.5', '0.50', '.5'],
        unit: 'm',
        hint: 'First find submerged draft d = 2,400 / (1,000 × 4.0 × 2.0) = 0.30 m, then subtract from wall height H = 0.80 m!',
        explanation: 'Naval engineer approved! Footprint L·W = 8.0 m², so draft d = 2.4 m³ / 8.0 m² = 0.30 m, leaving H − d = 0.80 − 0.30 = 0.50 m of safe freeboard.',
        misconceptions: [
          {
            value: '0.3',
            feedback: '0.30 m is the submerged DRAFT d below the waterline! Subtract d from total wall height H = 0.80 m to get freeboard above water (0.50 m).',
          },
          {
            value: '2.4',
            feedback: '2.4 m³ is the displaced water VOLUME; divide by footprint area (4.0 × 2.0 = 8.0 m²) for draft d = 0.30 m, then compute 0.80 − 0.30.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Steaming From the Mississippi River Out Into the Gulf of Mexico',
      prompt: 'A fully loaded grain freighter steams out of fresh Mississippi River water (`ρ = 1,000 kg/m³`) into salty Gulf of Mexico seawater (`ρ = 1,025 kg/m³`) with no change in cargo mass.',
      quizPrompt: 'How do the upward buoyant force `F_B` and submerged draft `d` change once the ship settles in salty seawater?',
      options: [
        {
          id: 'a',
          label: 'Buoyant force F_B stays equal to ship weight Mg, while draft d decreases so the ship rides higher',
          isCorrect: true,
          feedback: 'Spot on! Since the ship floats in equilibrium in both waters, F_B = Mg stays identical—denser seawater simply delivers that exact weight in ~2.4% less submerged volume!',
        },
        {
          id: 'b',
          label: 'Buoyant force F_B increases permanently by 2.5% while draft d stays unchanged',
          isCorrect: false,
          feedback: 'If F_B stayed 2.5% larger than Mg, the ship would accelerate upward into the sky! Rising slightly shrinks V_sub until F_B = Mg again.',
        },
        {
          id: 'c',
          label: 'The ship sinks deeper in salty seawater because salt adds weight around the hull',
          isCorrect: false,
          feedback: 'Saltier, denser water pushes UP harder per liter (like floating effortlessly in the Dead Sea), lifting the hull higher!',
        },
        {
          id: 'd',
          label: 'Both buoyant force F_B and draft d stay completely unchanged',
          isCorrect: false,
          feedback: 'With ρ rising from 1,000 to 1,025 kg/m³, d = M / (ρ A) drops by ~2.4%.',
        },
      ],
    },
  }),

  // P4.5
  buildPhysicsCourseLesson({
    id: 'phys-c-4-5',
    courseCode: 'P4.5',
    unitId: 'phys-m4',
    title: 'Temperature, Ideal Gas & Microscopic Kinetic Theory',
    subtitle: 'Why a tiny 1,200 °C sparkler speck barely stings skin while a lukewarm bathtub holds thousands of times more thermal energy!',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-PS3-2 · Temperature vs. Thermal Energy & Ideal Gas Law',
    prerequisiteIds: ['phys-c-3-3'],
    prerequisites: ['Kinetic energy ½mv² (P3.3)'],
    centralQuestion: 'What is the microscopic difference between temperature T (kelvins) and total thermal energy—and why do sealed bike tires gain pressure in summer sun?',
    interactionSummary: 'Mix unequal masses of hot and cold water in the Thermal Equilibrium Lab to see why temperature averages weighted by particle count.',
    observableOutcome: 'Convert Celsius to Kelvin (T_K = T_C + 273.15), distinguish average per-particle kinetic energy from total thermal energy, and apply PV = nRT.',
    buildDiscover: {
      title: 'Mix 1 kg Hot With 4 kg Cold & Watch Equilibrium',
      prompt:
        'In the {{term:thermal-heat|Thermal Equilibrium Mixer}}, set **Hot Water = `1 kg` at `80 °C`** and **Cold Water = `4 kg` at `20 °C`**. Final temperature settles at **`32 °C`** (much closer to `20 °C` than `50 °C`!) because total thermal energy scales with **both temperature AND total number of molecules**!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'thermal-mixing',
      },
      insightCallout:
        'Physicists never say an object "contains heat": objects store INTERNAL (thermal) energy; HEAT (Q) means strictly energy crossing a boundary from hot to cold!',
    },
    whyItWorks: {
      title: 'Kelvin Temperature Tracks Average Molecular Jiggle',
      prompt:
        'At **absolute zero (`0 K = −273.15 °C`)**, classical thermal jiggling hits its floor. Absolute **{{term:thermal-heat|temperature}} `T` (in kelvins)** measures **average** translational kinetic energy per molecule—driving gas wall collisions encapsulated by the **Ideal Gas Law**:',
      equation: 'T (K) = T (°C) + 273.15     |     Ideal Gas: P · V = N k_B T = n R T',
      equationCaption: 'Always convert °C to Kelvins BEFORE doing gas ratios: going from 20 °C (293 K) to 40 °C (313 K) raises pressure by 313/293 (+6.8%), NEVER 2×!',
      workedExample: {
        title: 'Sealed Car Tire Warming on Hot Highway Asphalt',
        problem: 'A rigid car tire (constant V and n) holds absolute pressure P₁ = 300 kPa on a cool morning at 7 °C. What does its absolute pressure reach after highway driving warms the air inside to 47 °C?',
        steps: [
          {
            expression: 'Convert to Kelvin FIRST: T₁ = 7 + 273 = 280 K   ,   T₂ = 47 + 273 = 320 K',
            explanation: 'Using raw Celsius (47 / 7 = 6.7×!) would give a wildly wrong answer because 0 °C is NOT zero molecular motion.',
          },
          {
            expression: 'Gay-Lussac ratio (P₂ / P₁ = T₂ / T₁): P₂ = 300 kPa × (320 / 280) = 342.9 kPa',
            explanation: 'Faster molecules hit tire walls harder and more often, boosting absolute pressure by ~14.3%.',
          },
        ],
        takeaway: 'At identical temperature T, light Helium atoms (4 u) must zip 2.8× faster than heavy Nitrogen molecules (28 u) to match equal ½mv²!',
      },
      goDeeper: {
        title: 'Boltzmann’s Equipartition: ½ m ⟨v²⟩ = (3/2) k_B T',
        formula: '⟨K_trans⟩ = (3/2) k_B T     ⇒     v_rms = √( 3 R T / M_molar )',
        body: 'Ludwig Boltzmann connected macroscopic pressure P and temperature T directly to Newton’s mechanics of colliding gas spheres: each translational direction (x, y, z) stores ½k_BT of average kinetic energy per molecule (where k_B = 1.38 × 10⁻²³ J/K). At room temperature (293 K), air molecules around your face are actually whizzing between collisions at ~500 m/s—faster than the speed of sound!',
        dimensionalOrEngineeringNote:
          'This explains why Earth lost lightweight primordial H₂ gas to space (high v_rms exceeded 11.2 km/s in the upper thermosphere) while retaining heavier N₂ and O₂.',
      },
    },
    yourTurn: {
      title: 'Sealed Gas Cylinder Pressure Ratio (Remember Kelvin!)',
      prompt: 'A rigid steel nitrogen tank holds an absolute pressure of **`200 kPa`** in an ice bath at **`0 °C`** (`273 K`). It is heated in an oven to **`273 °C`** (`546 K`). What is the new absolute pressure inside the rigid tank in `kPa`?',
      mathInput: {
        prompt: 'Enter final absolute pressure P₂ in kPa:',
        correctAnswer: 400,
        acceptedAnswers: ['400', '400.0'],
        unit: 'kPa',
        hint: 'Since T₁ = 273 K and T₂ = 273 + 273 = 546 K (exact 2× absolute Kelvin temperature!), pressure at fixed V doubles!',
        explanation: 'Spot on! Converting to Kelvin shows T₂ / T₁ = 546 K / 273 K = 2.0, doubling absolute pressure from 200 kPa to 400 kPa.',
        misconceptions: [
          {
            value: '200',
            feedback: 'Heating a sealed rigid tank from 273 K to 546 K speeds molecules up so wall pressure doubles to 400 kPa!',
          },
          {
            value: '546',
            feedback: '546 K is the final temperature in kelvins; multiply initial pressure 200 kPa by the Kelvin ratio (546 / 273 = 2).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Hydrogen vs. Oxygen Molecules in the Same Room',
      prompt: 'A sealed flask at room temperature (`295 K`) contains a mixture of light **hydrogen gas (`H₂`, molar mass `2 g/mol`)** and `16×` heavier **oxygen gas (`O₂`, molar mass `32 g/mol`)** in thermal equilibrium.',
      quizPrompt: 'Compare the average translational kinetic energy and root-mean-square speed of the `H₂` vs. `O₂` molecules:',
      options: [
        {
          id: 'a',
          label: 'Both gases have identical average molecular speeds, so O₂ has 16× higher kinetic energy',
          isCorrect: false,
          feedback: 'Thermal equilibrium equalizes TEMPERATURE (average kinetic energy ½mv²), NOT speed!',
        },
        {
          id: 'b',
          label: 'Both gases share the exact same average translational kinetic energy, so lighter H₂ moves 4× faster on average',
          isCorrect: true,
          feedback: 'Kinetic-theory bullseye! Equal T locks equal ⟨½mv²⟩ = (3/2)k_BT; since H₂ has 1/16 the mass of O₂, √16 = 4× higher speed keeps ½mv² equal!',
        },
        {
          id: 'c',
          label: 'Heavier O₂ molecules settle to a lower temperature than H₂ at the bottom of the flask',
          isCorrect: false,
          feedback: 'Collisions rapidly equalize temperature T across all species in thermal contact.',
        },
        {
          id: 'd',
          label: 'H₂ has 16× higher average kinetic energy because small molecules jiggle easier',
          isCorrect: false,
          feedback: 'Equipartition grants the exact same (3/2)k_BT average translational kinetic energy to every ideal gas molecule at temperature T.',
        },
      ],
    },
  }),

  // P4.6
  buildPhysicsCourseLesson({
    id: 'phys-c-4-6',
    courseCode: 'P4.6',
    unitId: 'phys-m4',
    title: 'Heat Transfer: Conduction, Convection & T⁴ Radiation',
    subtitle: 'Why a 20 °C tile bathroom floor feels freezing beside a 20 °C wool rug—and how a vacuum thermos defeats all three pathways at once.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'NGSS MS-PS3-3 · Thermal Conductivity, Buoyant Plumes & Blackbody Radiation',
    prerequisiteIds: ['phys-c-4-5'],
    prerequisites: ['Temperature & heat flow (P4.5)', 'Buoyancy (P4.3)'],
    centralQuestion: 'How does heat cross solids, fluids, and empty outer space—and why do your skin nerves mistake high conductivity for low temperature?',
    interactionSummary: 'Inspect heat-transfer quantities in the Thermal Lab and compare Fourier conduction against Stefan–Boltzmann T⁴ radiation.',
    observableOutcome: 'Distinguish conduction, convection, and electromagnetic radiation, compute conductive heat rate P = k A ΔT / L, and apply T⁴ radiation scaling.',
    buildDiscover: {
      title: 'Track Kilojoules Crossing From Hot to Cold',
      prompt:
        'Adjust **Hot Temp** and **Cold Temp** in the {{term:thermal-heat|Thermal Lab}} and watch `Energy transferred hot → cold` climb whenever `ΔT` widens. Now ask: what controls *how fast* (`J/s = watts`) those kilojoules cross a windowpane, a boiling pot, or `150 million km` of empty vacuum from the Sun?',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'thermal-mixing',
      },
      insightCallout:
        'Touch metal and wood in the same room: both sit at ~21 °C, yet metal’s conductivity k is ~400× higher than wood—draining warmth from your 33 °C fingertips so fast your nerves shout "COLD!"',
    },
    whyItWorks: {
      title: 'Three Mechanisms: Collisions, Plumes, & Infrared Waves',
      prompt:
        '**Conduction** passes jiggle atom-to-atom through solids (`P_cond = k A ΔT / L`); **convection** carries warm, expanded low-density fluid upward in buoyant plumes; and **{{term:thermal-heat|thermal radiation}}** shines electromagnetic waves across pure vacuum according to the **Stefan–Boltzmann `T⁴` law**:',
      equation: 'Conduction: P = k · A · ΔT / L     |     Radiation: P_rad = ε σ A T⁴   (T in Kelvins!)',
      equationCaption: 'Doubling wall thickness L halves conductive heat loss; doubling absolute Kelvin temperature T multiplies radiated power by 2⁴ = 16×!',
      workedExample: {
        title: 'Heat Loss Through a Cabin Window vs. Glowing Stove Element',
        problem: '(a) A single glass pane (area A = 2.0 m², thickness L = 0.005 m, k = 0.80 W/(m·K)) separates a 20 °C room from a 0 °C yard (ΔT = 20 K). Find conduction watts. (b) If an iron poker’s Kelvin temperature doubles from 400 K to 800 K, how does P_rad change?',
        steps: [
          {
            expression: 'Window conduction: P = (0.80)(2.0)(20) / 0.005 = 32 / 0.005 = 6,400 W!',
            explanation: 'Thin bare glass leaks kilowatts (trapping a stagnant air/argon gap in double-pane windows slashes k ~30×!).',
          },
          {
            expression: 'Glowing poker radiation: P₂ / P₁ = (800 K / 400 K)⁴ = 2⁴ = 16× radiated power!',
            explanation: 'Extreme T⁴ sensitivity is why space telescopes and James Webb sunshields radiate heat passively into deep space.',
          },
        ],
        takeaway: 'A Dewar vacuum thermos blocks conduction + convection with a vacuum gap, and blocks T⁴ infrared radiation with silvered mirror walls!',
      },
      goDeeper: {
        title: 'Wien’s Displacement Law: Why Hotter Stars Shift Red → White → Blue',
        formula: 'λ_peak · T = 2.898 × 10⁻³ m · K',
        body: 'Not only does total radiated power climb as T⁴, the peak wavelength λ_peak shifts inversely with Kelvin temperature! Your 310 K body glows invisibly in mid-infrared (~9.3 μm, seen by thermal rescue cameras); a 3,000 K filament glows warm red-orange; our 5,778 K Sun peaks at ~500 nm visible green-yellow; and scorching 25,000 K Rigel blazes ultraviolet-blue!',
        dimensionalOrEngineeringNote:
          'Spacecraft overheating is a real engineering hazard in cold vacuum: with zero air for conduction or convection, astronauts and satellites can dump waste heat ONLY via εσAT⁴ radiators (or water sublimation).',
      },
    },
    yourTurn: {
      title: 'Compute Conductive Heat Rate Across an Insulated Wall',
      prompt: 'A cooler’s foam lid has area **`A = 0.50 m²`**, thickness **`L = 0.020 m`**, and thermal conductivity **`k = 0.030 W/(m·K)`**. Outside air is `30 °C` and inside ice is `10 °C` (**`ΔT = 20 K`**). At what rate **`P`** (in **watts, `W`**) does heat conduct through the lid?',
      mathInput: {
        prompt: 'Enter conductive heat transfer rate P in watts (W):',
        correctAnswer: 15,
        acceptedAnswers: ['15', '15.0'],
        unit: 'W',
        hint: 'Plug into P = k · A · ΔT / L = (0.030 × 0.50 × 20) ÷ 0.020.',
        explanation: 'Clean calculation! Numerator 0.030 × 0.50 × 20 = 0.30, divided by thickness 0.020 m = 15 W (trapped air pockets inside foam slash k!).',
        misconceptions: [
          {
            value: '0.006',
            feedback: 'You multiplied by thickness L = 0.020 m instead of dividing! Thinner walls leak MORE heat, so L sits in the denominator: 0.30 ÷ 0.020 = 15 W.',
          },
          {
            value: '30',
            feedback: 'Don’t forget area A = 0.50 m² in the numerator: (0.030 × 0.50 × 20) / 0.020 = 15 W.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Cooling Avionics Inside Orbiting Vacuum',
      prompt: 'On the International Space Station orbiting in the near-perfect vacuum of space, onboard computers generate `4 kW` of continuous waste heat.',
      quizPrompt: 'How do the station’s external cooling panels shed that `4 kW` of heat into space?',
      options: [
        {
          id: 'a',
          label: 'Natural buoyant convection of space air rising off the hot panels',
          isCorrect: false,
          feedback: 'Vacuum has virtually zero air molecules AND microgravity eliminates buoyant rise—convection is doubly impossible outside!',
        },
        {
          id: 'b',
          label: 'Direct thermal conduction into the cold −270 °C vacuum surrounding the hull',
          isCorrect: false,
          feedback: 'Vacuum has no matter to collide with the hull—empty space is actually the ultimate conductive INSULATOR!',
        },
        {
          id: 'c',
          label: 'Infrared electromagnetic radiation (P = εσAT⁴) emitted from wide radiator wings',
          isCorrect: true,
          feedback: 'Space-systems bullseye! Electromagnetic radiation needs zero medium, so wide white radiator panels beam infrared photons straight into deep space.',
        },
        {
          id: 'd',
          label: 'Pumping heat into solar panels to turn thermal energy directly back into electricity',
          isCorrect: false,
          feedback: 'Photovoltaic solar panels actually lose efficiency when hot—ammonia radiator loops sits separately edge-on to sunlight to radiate IR away!',
        },
      ],
    },
  }),

  // P4.7
  buildPhysicsCourseLesson({
    id: 'phys-c-4-7',
    courseCode: 'P4.7',
    unitId: 'phys-m4',
    title: 'Specific Heat Capacity (Q = m c ΔT) & Calorimetry',
    subtitle: 'Why dry beach sand scorches your bare feet at 50 °C while ocean waves beside it stay cool at 22 °C under identical noon sunshine!',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-PS3-4 · Specific Heat Capacity & Calorimetry Conservation',
    prerequisiteIds: ['phys-c-4-5'],
    prerequisites: ['Temperature vs. heat Q (P4.5)'],
    centralQuestion: 'Why does liquid water soak up 5× more joules per kilogram than rock or sand for each 1 °C temperature rise—and how do we solve mixing puzzles?',
    interactionSummary: 'Test hot-to-cold mass ratios in the Specific Heat Mixer and verify energy conservation Q_gained + Q_lost = 0.',
    observableOutcome: 'Use Q = m c ΔT to compute heating/cooling joules and solve insulated two-body calorimetry equilibrium temperatures.',
    buildDiscover: {
      title: 'Test Mass-Weighted Mixing in the Calorimeter',
      prompt:
        'In the {{term:thermal-heat|Specific Heat Mixer}}, set **Hot Water = `2 kg` at `90 °C`** and **Cold Water = `2 kg` at `10 °C`** (`T_eq = 50 °C` midpoint, `334.9 kJ` transferred). Now raise **Cold Water to `5 kg`** and see `T_eq` pull strongly down to **`32.9 °C`**!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'thermal-mixing',
      },
      insightCallout:
        'Water’s specific heat c = 4,186 J/(kg·°C) is ~9× higher than iron (450 J/kg·°C): dropping a red-hot 1 kg iron horseshoe into 1 kg of cool water barely warms the water while quenching the iron dramatically!',
    },
    whyItWorks: {
      title: 'Thermal Inertia (m · c) & Zero-Leak Mixing Balance',
      prompt:
        '**Specific heat capacity (`c`, in `J/(kg·°C)`)** is the joule price tag to warm `1 kg` of a substance by `1 °C` (with no phase change). Inside an insulated calorimeter (`Q_net = 0`), heat gained by the cold partner plus signed heat lost by the hot partner sums to zero:',
      equation: 'Q = m · c · ΔT = m · c · (T_f − T_i)     |     Insulated mix: m₁ c₁ (T_f − T₁) + m₂ c₂ (T_f − T₂) = 0',
      equationCaption: 'ΔT in °C equals ΔT in Kelvins (a 10 °C rise IS a 10 K rise!) because Celsius and Kelvin step sizes are identical.',
      workedExample: {
        title: 'Quenching a Hot Copper Block in Cool Water',
        problem: 'A 0.50 kg copper block (c_Cu = 390 J/kg·°C) at 120 °C is plunged into 0.50 kg of water (c_w = 4,186 J/kg·°C) at 20 °C inside an insulated cup. Find final equilibrium temperature T_f.',
        steps: [
          {
            expression: 'Heat capacities m·c:  Copper = (0.50)(390) = 195 J/°C  ,  Water = (0.50)(4,186) = 2,093 J/°C',
            explanation: 'Equal 0.50 kg masses have a >10:1 mismatch in thermal inertia m·c!',
          },
          {
            expression: '195(T_f − 120) + 2,093(T_f − 20) = 0  ⇒  2,288 T_f = 65,260  ⇒  T_f = 28.5 °C',
            explanation: 'Copper plunges 91.5 °C while water warms only 8.5 °C—pulled >10× closer to water’s starting 20 °C!',
          },
        ],
        takeaway: 'Equilibrium temperature T_f is ALWAYS the m·c-weighted average: (m₁c₁T₁ + m₂c₂T₂) / (m₁c₁ + m₂c₂)!',
      },
      goDeeper: {
        title: 'Hydrogen Bonding & Dulong–Petit Molar Heat Capacity (3R)',
        formula: 'Simple crystal solids: C_molar ≈ 3 R ≈ 24.9 J / (mol · K)',
        body: 'Why do heavy metals like lead (128 J/kg·K) and gold (129 J/kg·K) have such tiny specific heats per kilogram compared to aluminum (900 J/kg·K) and water (4,186 J/kg·K)? Per ATOM, most room-temperature solids store the exact same 3k_BT of 3D spring vibrations—so heavier lead atoms pack fewer atoms into 1 kilogram! Liquid water tops the chart because transient hydrogen-bond networks absorb extra potential energy as they flex.',
        dimensionalOrEngineeringNote:
          'That high c_water moderates Earth’s coastal climates (San Francisco vs. inland desert) and makes water unbeatable inside car radiators and liquid-cooled AI data centers.',
      },
    },
    yourTurn: {
      title: 'Energy Required to Heat Bathwater',
      prompt: 'How many **kilojoules (`kJ`)** of heat energy are needed to warm **`2.0 kg`** of liquid water (**`c = 4.2 kJ/(kg·°C)`**) from **`20 °C`** up to **`70 °C`**?',
      mathInput: {
        prompt: 'Enter heat energy Q in kilojoules (kJ):',
        correctAnswer: 420,
        acceptedAnswers: ['420', '420.0', '418.6', '419'],
        tolerance: 2,
        unit: 'kJ',
        hint: 'Multiply m (2.0 kg) × c (4.2 kJ/kg·°C) × ΔT (70 − 20 = 50 °C).',
        explanation: 'Spot on! Q = 2.0 kg × 4.2 kJ/(kg·°C) × 50 °C = 420 kJ (418.6 kJ using exact 4.186—both accepted!).',
        misconceptions: [
          {
            value: '588',
            feedback: 'You used T_f = 70 °C instead of temperature CHANGE ΔT = 70 − 20 = 50 °C!',
          },
          {
            value: '210',
            feedback: 'Don’t forget mass m = 2.0 kg: 2.0 × 4.2 × 50 = 420 kJ.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Equal-Mass Aluminum vs. Lead Blocks on Identical Burners',
      prompt: 'A `1.0 kg` block of aluminum (`c_Al = 900 J/kg·°C`) and a `1.0 kg` block of lead (`c_Pb = 130 J/kg·°C`) both start at `20 °C` and absorb the **exact same `9,000 J`** of heat with zero phase change.',
      quizPrompt: 'Which block reaches a HIGHER final temperature, and why?',
      options: [
        {
          id: 'a',
          label: 'Aluminum reaches a higher temperature because its specific heat capacity c is nearly 7× larger',
          isCorrect: false,
          feedback: 'Larger c means it costs MORE joules per °C—so aluminum warms LESS (`ΔT = 9,000 / 900 = +10 °C` to 30 °C)!',
        },
        {
          id: 'b',
          label: 'Both blocks reach the exact same temperature because both absorbed 9,000 J',
          isCorrect: false,
          feedback: 'Equal heat Q ≠ equal ΔT when specific heats c differ by nearly 7×!',
        },
        {
          id: 'c',
          label: 'Aluminum stays cooler only because it reflects heat internally',
          isCorrect: false,
          feedback: 'The prompt specifies both blocks absorbed all 9,000 J—the difference comes purely from ΔT = Q / (mc).',
        },
        {
          id: 'd',
          label: 'Lead reaches a much higher temperature (~89 °C vs. 30 °C) because low specific heat c requires far fewer joules per °C',
          isCorrect: true,
          feedback: 'Exact! ΔT_Pb = 9,000 / 130 ≈ +69.2 °C (reaching ~89.2 °C), whereas high-thermal-inertia aluminum rises only +10 °C to 30 °C!',
        },
      ],
    },
  }),

  // P4.8 — Focused purely on Latent Heat & Phase-Change Plateaus (Q = m L)
  buildPhysicsCourseLesson({
    id: 'phys-c-4-8',
    courseCode: 'P4.8',
    unitId: 'phys-m4',
    title: 'Phase-Change Plateaus & Latent Heat (Q = m L)',
    subtitle: 'Why roaring stove flames never push boiling pasta water past 100 °C—and why 100 °C steam packs 5× the burn energy of 100 °C water!',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'AP Physics 2 · Latent Heat of Fusion & Vaporization (Q = m L)',
    prerequisiteIds: ['phys-c-4-7'],
    prerequisites: ['Specific heat Q = mcΔT (P4.7)', 'Kelvin scale (P4.5)'],
    centralQuestion: 'Where do thousands of kilojoules hide when melting ice at 0 °C or boiling water at 100 °C refuses to rise in temperature by even a tenth of a degree?',
    interactionSummary: 'Scrub Heat Energy Added from 0 to 3,200 kJ in the Phase-Change Plateau Lab to observe the flat 0 °C melting and giant 100 °C boiling plateaus.',
    observableOutcome: 'Distinguish temperature-changing sensible heat (Q = mcΔT) from bond-breaking latent heat (Q = m L_f and Q = m L_v) across multi-stage heating curves.',
    buildDiscover: {
      title: 'Scrub Across the 0 °C & 100 °C Flat Plateaus',
      prompt:
        'Slide **Heat Energy Added (`Q`)** across `0 → 3,200 kJ` in the {{term:thermal-heat|Latent Heat & Phase-Change Lab}} (`1 kg H₂O`). Watch the thermometer stall dead flat at **`0 °C`** (`334 kJ` to melt ice) and then stall for a **massive `2,260 kJ` plateau at `100 °C`** while liquid turns into steam!',
      widget: {
        type: 'physics-thermal-fluid',
        mode: 'phase-change',
      },
      insightCallout:
        'Why is a 100 °C steam burn so much worse than 100 °C liquid water? Before cooling a single degree, 1 gram of condensing steam dumps 2,260 J of latent heat onto skin—5.4× more energy than cooling 100 °C liquid water all the way to 0 °C!',
    },
    whyItWorks: {
      title: 'Breaking Intermolecular Bonds Without Speeding Molecules Up',
      prompt:
        'Recall that thermometer temperature measures average molecular **kinetic energy**. During a phase transition, added heat **`Q = m · L`** goes 100% into **molecular potential energy**—snapping rigid ice hydrogen-bond cages at `0 °C` (`L_f`) or ripping liquid water molecules completely free into gas at `100 °C` (`L_v`) while locking `ΔT = 0`:',
      equation: 'Phase Transition (ΔT = 0):   Q = m · L     (Water: L_f = 334 kJ/kg at 0 °C,  L_v = 2,260 kJ/kg at 100 °C)',
      equationCaption: 'Vaporizing 1 kg of 100 °C water requires 6.8× more energy than melting 1 kg of 0 °C ice because boiling separates molecules completely!',
      workedExample: {
        title: 'Two-Stage Heating: Melting 0 °C Ice Into 20 °C Iced Tea',
        problem: 'Find the total heat absorbed when 0.50 kg of 0 °C ice melts completely and warms to 20 °C liquid water (L_f = 334 kJ/kg, c_water = 4.186 kJ/(kg·°C)).',
        steps: [
          {
            expression: 'Stage 1 (melt at 0 °C):  Q₁ = m · L_f = (0.50 kg)(334 kJ/kg) = 167.0 kJ',
            explanation: 'All 167 kJ breaks the solid ice crystal lattice while temperature stays pinned at 0 °C.',
          },
          {
            expression: 'Stage 2 (warm 0 → 20 °C):  Q₂ = m c ΔT = (0.50)(4.186)(20) = 41.9 kJ   ⇒   Q_total = 208.9 kJ',
            explanation: 'Nearly 80% of the cooling power of ice cubes in a drink comes from melting L_f rather than warming 0 °C meltwater!',
          },
        ],
        takeaway: 'Never lump a phase change into one mcΔT formula—always sum piecewise: warm solid + melt (mL_f) + warm liquid + boil (mL_v)!',
      },
      goDeeper: {
        title: 'Evaporative Sweating & James Watt’s Separate Steam Condenser',
        formula: 'Evaporating 1 L of sweat removes ~2,420 kJ of body heat — even when desert air exceeds 37 °C!',
        body: 'Because pulling H₂O molecules out of liquid into vapor absorbs ~2,260–2,420 kJ/kg of latent heat, human sweating cools marathon runners even when outdoor desert air is hotter than human blood! In 1765 Glasgow, instrument maker James Watt measured this exact giant latent heat of steam with chemist Joseph Black—realizing early Newcomen mine engines wasted 75% of their coal re-boiling cold cylinder walls on every stroke, inspiring Watt’s separate condenser and setting the stage for Sadi Carnot in P4.9!',
        dimensionalOrEngineeringNote:
          'Specific heat c has units J/(kg·K) because temperature changes; latent heat L has units J/kg (no K!) because temperature stays constant during the transition.',
      },
    },
    yourTurn: {
      title: 'Calculate Latent Heat to Boil Water Into Steam',
      prompt: 'A kettle holds **`0.50 kg`** of liquid water already at its boiling point of **`100 °C`** (`L_v = 2,260 kJ/kg`). How many **kilojoules (`kJ`)** of heat are required to boil all `0.50 kg` completely into `100 °C` steam?',
      mathInput: {
        prompt: 'Enter latent heat Q in kilojoules (kJ):',
        correctAnswer: 1130,
        acceptedAnswers: ['1130', '1,130', '1130.0'],
        unit: 'kJ',
        hint: 'Use Q = m · L_v = 0.50 kg × 2,260 kJ/kg (no ΔT multiplier because temperature stays at 100 °C!).',
        explanation: 'Spot on! Q = (0.50 kg)(2,260 kJ/kg) = 1,130 kJ—over five times the energy needed to warm that same half-kilogram of water from 0 °C all the way to 100 °C!',
        misconceptions: [
          {
            value: '167',
            feedback: '167 kJ uses L_f = 334 kJ/kg (melting ice at 0 °C). Boiling at 100 °C uses L_v = 2,260 kJ/kg: 0.50 × 2,260 = 1,130 kJ!',
          },
          {
            value: '113000',
            feedback: 'Do not multiply by 100 °C! Latent heat Q = m · L_v occurs at constant temperature (ΔT = 0), so 0.50 × 2,260 = 1,130 kJ.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Cranking Up the Stove Under Boiling Pasta Water',
      prompt: 'A pot of pasta water at sea level (`1 atm`) is already at a rolling boil (`100 °C`). Hoping to cook the pasta faster by making the water hotter (`115 °C`), a cook turns the gas burner from medium to maximum flame.',
      quizPrompt: 'What actually happens to the open pot of boiling water when the flame doubles?',
      options: [
        {
          id: 'a',
          label: 'The liquid water stays pinned at 100 °C while boiling into steam twice as fast (only a sealed pressure cooker raises the boiling temperature!)',
          isCorrect: true,
          feedback: 'Exact! At 1 atm every extra joule per second goes straight into latent heat Q = m·L_v (faster steam bubbles), keeping liquid T locked at 100 °C until the pot boils dry!',
        },
        {
          id: 'b',
          label: 'The liquid water quickly climbs to 115 °C and cooks the pasta in half the time',
          isCorrect: false,
          feedback: 'Open water at 1 atm cannot stay liquid above 100 °C—raising the boiling temperature requires trapping steam pressure inside a sealed pressure cooker!',
        },
        {
          id: 'c',
          label: 'The water cools down slightly because larger bubbles stir cooler room air downward',
          isCorrect: false,
          feedback: 'Rising steam bubbles sit in phase equilibrium with 100 °C liquid water throughout the pot.',
        },
        {
          id: 'd',
          label: 'Boiling stops briefly while the extra heat warms the pot handle',
          isCorrect: false,
          feedback: 'Doubling heat flux dQ/dt immediately doubles vaporization rate dm/dt = (dQ/dt) / L_v at 100 °C.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Sadi Carnot & the Heat-Engine Ceiling',
        bridgeTitle: 'Next: Why Couldn’t 1824 Steam Engines Turn 100% of That Steam Heat Into Work?',
        explanation: 'Step into post-Waterloo Paris with 28-year-old Sadi Carnot to uncover nature’s unbreakable Kelvin ceiling on every engine.',
        targetLessonId: 'phys-c-4-9',
      },
    ],
  }),

  // P4.9 — Historical Dilemma: Sadi Carnot & the Ideal Heat Engine (1824)
  buildPhysicsCourseLesson({
    id: 'phys-c-4-9',
    courseCode: 'P4.9',
    unitId: 'phys-m4',
    title: 'Sadi Carnot & the 1824 Steam-Engine Ceiling (η_max = 1 − T_C / T_H)',
    subtitle: 'It is 1824 in post-Waterloo Paris: British coal engines are out-pumping French mines two-to-one—is there no limit to turning heat into work?',
    durationMinutes: 8,
    difficulty: 'Honors',
    standardsTag: 'Historical Thermodynamics · Second Law & Carnot Efficiency Ceiling',
    prerequisiteIds: ['phys-c-4-5', 'phys-c-4-8'],
    prerequisites: ['Absolute Kelvin temperature (P4.5)', 'Steam boiling & latent heat (P4.8)'],
    centralQuestion: 'Even if engineers built a completely frictionless, leak-free steam engine, why can it NEVER convert 100% of boiler heat into mechanical work?',
    interactionSummary: 'Commit to a prediction on 1824 steam efficiency, then vary hot boiler T_H and cold condenser T_C across Ideal Carnot, 1824 Cornish Steam, and an impossible 100%-Work claim.',
    observableOutcome: 'Apply Carnot’s efficiency ceiling η_max = 1 − T_C / T_H (in Kelvin) to compute maximum mechanical work W_max and mandatory rejected heat Q_C.',
    buildDiscover: {
      title: 'Paris 1824: Predict the Frictionless Steam Limit First!',
      prompt:
        'After Napoleon’s defeat, 28-year-old French military engineer **Sadi Carnot** visited British-built high-pressure Cornish steam engines to learn why Britain’s coal power was outpacing France. Engineers assumed only **friction and leaky pipes** kept engines below `100%` efficiency. Lock in your prediction below—then test `T_H`, `T_C`, and the **`100%` Work Claim**!',
      widget: {
        type: 'physics-historical-lab',
        mode: 'carnot-engine',
        initialThK: 600,
        initialTcK: 300,
      },
      insightCallout:
        'Carnot’s waterwheel breakthrough: high water on a plateau cannot spin a millwheel unless there is a LOWER level for it to fall into—and heat at T_H cannot perform cyclic work without falling into a colder sink T_C!',
    },
    whyItWorks: {
      title: 'Only the Kelvin Temperature Ratio Sets Nature’s Ceiling',
      prompt:
        'In his 1824 monograph *Reflections on the Motive Power of Fire*, Carnot proved two thunderbolt truths: **(1)** No cyclic engine operating between hot temperature **`T_H`** and cold sink **`T_C`** can ever beat a reversible engine, regardless of whether it runs on steam, air, or helium; and **(2)** When Lord Kelvin later anchored absolute temperature (`K = °C + 273.15`), Carnot’s reversible cycle (`ΔS_total = −Q_H/T_H + Q_C/T_C = 0`) locked maximum efficiency to one clean ratio:',
      equation: 'η_max  =  W_max / Q_H  =  1 − (T_C / T_H)     [T_H and T_C MUST be in Kelvin!]',
      equationCaption: 'Reaching η_max = 100% would require either T_C = 0 K (impossible!) or T_H = ∞. Every real engine satisfies η_real < 1 − T_C / T_H.',
      workedExample: {
        title: 'Why High-Pressure Cornish Steam Crushed Early Low-Pressure Boilers',
        problem:
          'Compare Carnot’s theoretical ceiling when condensing into T_C = 300 K (27 °C) cooling water for: (a) an atmospheric 100 °C boiler (T_H = 373 K), versus (b) a high-pressure superheated boiler at T_H = 600 K (327 °C) absorbing Q_H = 1,000 kJ.',
        steps: [
          {
            expression: '(a) Low-pressure 373 K boiler:  η_max = 1 − (300 K / 373 K) = 1 − 0.804 = 19.6%',
            explanation: 'Even a frictionless miracle engine could extract at most 196 kJ of work per 1,000 kJ of coal heat!',
          },
          {
            expression: '(b) High-pressure 600 K boiler:  η_max = 1 − (300 K / 600 K) = 50.0%   ⇒   W_max = 500 kJ,  Q_C = 500 kJ',
            explanation: 'Raising boiler temperature T_H more than DOUBLED the theoretical work ceiling—explaining British Cornish steam supremacy!',
          },
        ],
        takeaway: 'Always convert Celsius to Kelvin (+273.15) BEFORE dividing T_C / T_H—dividing °C gives nonsensical answers (and negative efficiencies below 0 °C)!',
      },
      goDeeper: {
        title: 'A 600-Copy Book Rescued From Obscurity After Carnot’s Death at 36',
        formula: 'First Law: Q_H = W + Q_C   (Conservation)     |     Second Law: Q_C / Q_H ≥ T_C / T_H   (Entropy Arrow)',
        body: 'In 1824, Carnot self-funded 600 copies of Reflections on the Motive Power of Fire—the only book he ever published. Practically no working steam builder read it, and in 1832 Carnot tragically died of cholera in Paris at age 36 (most of his personal papers were burned to stop contagion!). Two years later, fellow École Polytechnique engineer Émile Clapeyron translated Carnot’s prose into P–V indicator graphs, where young William Thomson (Lord Kelvin) and Rudolf Clausius rediscovered it in the 1840s—founding the Second Law of Thermodynamics and modern jet, turbine, and power-grid engineering.',
        dimensionalOrEngineeringNote:
          'Curious irony: Carnot in 1824 still pictured heat as an indestructible fluid ("caloric"), yet his reversible-cycle logic was so airtight that Clausius needed only replace conserved heat with conserved energy (Q_C = Q_H − W) to derive modern entropy!',
      },
    },
    yourTurn: {
      title: 'Calculate Carnot’s Efficiency Ceiling (%)',
      prompt: 'A concentrated-solar heat engine absorbs sunlight at **`T_H = 750 K`** and rejects exhaust heat to a desert cooling loop at **`T_C = 300 K`**. What is its theoretical **maximum Carnot efficiency (`η_max`)** in **percent (`%`)**?',
      mathInput: {
        prompt: 'Enter maximum Carnot efficiency η_max in percent (%):',
        correctAnswer: 60,
        acceptedAnswers: ['60', '60.0', '60%'],
        unit: '%',
        hint: 'Compute (1 − T_C / T_H) × 100% = (1 − 300 / 750) × 100% = (1 − 0.40) × 100%.',
        explanation: 'Exact! η_max = 1 − (300 K / 750 K) = 1 − 0.40 = 60%—meaning at least 40% of absorbed solar heat must exit to the 300 K cold loop.',
        misconceptions: [
          {
            value: '40',
            feedback: '40% is T_C / T_H (the minimum fraction REJECTED as waste heat to the cold sink!). Subtract from 100%: 100% − 40% = 60% work ceiling.',
          },
          {
            value: '0.6',
            feedback: '0.60 is the decimal ratio—multiply by 100 to enter as a percentage (60%).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Modern Combined-Cycle Turbines vs. Ocean-Thermal Claims',
      prompt: 'An inventor pitches a "Zero-Fuel Ship" that sucks in warm `27 °C` (`300 K`) tropical seawater, turns **100% of its thermal energy** into propeller shaft work with **no colder sink**, and drops ice blocks off the stern.',
      quizPrompt: 'Why do marine engineers reject this machine immediately using Sadi Carnot’s 1824 discovery?',
      options: [
        {
          id: 'a',
          label: 'Without a colder reservoir T_C < T_H to accept rejected heat (T_C = T_H gives η_max = 1 − 1 = 0%), extracting cyclic work from a single-temperature ocean violates the Second Law of Thermodynamics',
          isCorrect: true,
          feedback: 'Carnot would applaud! A single reservoir has T_C = T_H ⇒ η_max = 0% (Kelvin–Planck statement of the Second Law). Real Ocean Thermal Energy Conversion (OTEC) plants must pump 4 °C (277 K) abyssal water up from 1 km depth just to reach η_max ≈ 7.7%!',
        },
        {
          id: 'b',
          label: 'Seawater at 27 °C contains zero molecular thermal kinetic energy',
          isCorrect: false,
          feedback: 'The ocean holds trillions of megajoules of thermal energy relative to 0 K—the barrier is the Second Law requirement of a temperature DIFFERENCE (T_H > T_C), not lack of energy!',
        },
        {
          id: 'c',
          label: 'Salt corrosion lowers Carnot’s theoretical ceiling below 1 − T_C / T_H',
          isCorrect: false,
          feedback: 'Carnot proved η_max = 1 − T_C / T_H depends solely on the two reservoir Kelvin temperatures, independent of working fluid or materials.',
        },
        {
          id: 'd',
          label: 'It violates the First Law of Conservation of Energy',
          isCorrect: false,
          feedback: 'Turning ocean heat into equal joules of propeller work + cold ice actually obeys the First Law (ΔE = 0)—it is the SECOND Law (Carnot/entropy) that forbids it!',
        },
      ],
    },
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Sadi Carnot (1824), Réflexions sur la puissance motrice du feu (Bachelier, Paris)',
      whatItEstablishes:
        'Carnot introduced the reversible four-step cycle (two isotherms + two adiabats) and proved by contradiction that if any engine beat the reversible cycle, coupling it backward as a heat pump would create perpetual motion.',
      datingMethod: 'Original June 12, 1824 Académie des Sciences presentation record + Clapeyron (1834) & Thomson/Clausius (1848–1850) thermodynamic synthesis.',
      whatRemainsUncertain:
        'Because most of Carnot’s post-1824 notebooks were destroyed during the 1832 Paris cholera epidemic, historians learned only from a surviving 1878 manuscript fragment that Carnot had already privately abandoned caloric fluid and calculated the mechanical equivalent of heat (~370 kgf·m/kcal) before his death!',
      sources: [
        {
          citation: 'Carnot, S. (1824), Reflections on the Motive Power of Fire — ed. & trans. E. Mendoza (Dover / Manchester University Press)',
          institutionOrJournal: 'Académie des Sciences Paris / Dover Classics of Science',
          url: 'https://store.doverpublications.com/products/9780486446417',
        },
        {
          citation: 'Fox, R. (1986), Sadi Carnot: Reflexions on the Motive Power of Fire — A Critical Edition with the Surviving Manuscripts',
          institutionOrJournal: 'Manchester University Press',
          url: 'https://manchesteruniversitypress.co.uk/',
        },
      ],
    },
  }),
];

