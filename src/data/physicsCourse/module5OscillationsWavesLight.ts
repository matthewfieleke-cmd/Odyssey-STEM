import type { Lesson } from '../../types/curriculum';
import { buildPhysicsCourseLesson } from './lessonFactory';

export const MODULE_5_OSCILLATIONS_WAVES_LIGHT: Lesson[] = [
  // P5.1 — Springs, Hooke's Law & Elastic Energy (Quiz correct: b)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-1',
    unitId: 'phys-m5',
    courseCode: 'P5.1',
    title: 'Springs, Hooke’s Law & Elastic Potential Energy',
    subtitle: 'Why a stretched spring always pulls back toward center—turning force into rhythm.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'P5-HookesLaw',
    prerequisiteIds: ['phys-c-2-2', 'phys-c-3-4'],
    prerequisites: ['Newton’s Second Law (F = ma)', 'Conservation of mechanical energy'],
    centralQuestion: 'What kind of force makes an object bounce back and forth instead of flying away forever?',
    interactionSummary: 'Adjust spring stiffness k and mass m in the Spring SHM Lab to watch restoring force F = −kx pull opposite to displacement.',
    observableOutcome: 'Apply Hooke’s Law (F = −kx) and elastic potential energy (U_s = ½kx²) to predict stretch, force, and launch speed.',
    buildDiscover: {
      title: 'Stretch and Feel the Pull Back',
      prompt: 'Vary stiffness `k` and mass `m` in the Spring Lab. Whenever {{term:displacement|displacement}} `x` points right (`+`), the {{term:hookes-law|Hooke’s Law}} restoring force `F_s = −kx` pulls left (`−`), dragging the mass back through equilibrium!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'spring-shm',
      },
      insightCallout: 'That minus sign in F_s = −kx is the secret behind every vibration in nature: pull right, and the spring pulls left!',
    },
    whyItWorks: {
      title: 'Trading Stretch Energy for Speed',
      prompt: 'Because spring force grows linearly from `0` to `kx`, the average force during a stretch is `½kx`—storing elastic {{term:work-energy|potential energy}} `U_s = ½kx²`. At the endpoints (`x = ±A`), speed hits `0` while acceleration peaks; at the center (`x = 0`), force hits `0` while speed peaks!',
      equation: 'F_s = −k · x   |   U_s = ½ · k · x²',
      equationCaption: 'Hooke’s Law restoring force [N] and elastic potential energy [J]',
      workedExample: {
        title: 'Spring-Loaded Cart Speed',
        problem: 'A spring (k = 100 N/m) compressed by x = 0.20 m launches a 0.50 kg cart along a frictionless track. Find the launch speed.',
        steps: [
          {
            expression: 'U_s = ½ × 100 × (0.20)² = 2.0 J',
            explanation: 'Compute the elastic energy stored in the compressed coil.',
          },
          {
            expression: '½(0.50)v² = 2.0 J → v² = 8.0 → v ≈ 2.83 m/s',
            explanation: 'All stored elastic energy converts into kinetic energy as the spring crosses x = 0.',
          },
        ],
        takeaway: 'Doubling compression x quadruples stored energy (2² = 4×) and doubles the cart’s launch speed!',
      },
      goDeeper: {
        title: 'Atomic Bonds Are Microscopic Springs',
        body: 'Near equilibrium, the smooth potential-energy valley between any two bonded atoms in a crystal expands by Taylor’s theorem as U(x) ≈ U₀ + ½k_eff·x². That universal parabolic valley explains why steel beams, quartz watch crystals, and air molecules all obey Hooke’s Law for small vibrations.',
        formula: 'U(x) ≈ U(x₀) + ½ · (d²U / dx²) · (x − x₀)²',
        dimensionalOrEngineeringNote: 'Stiffness k has units N/m = kg/s²; exceeding a metal’s elastic yield limit bends the lattice permanently.',
      },
    },
    yourTurn: {
      title: 'Compute Stored Spring Energy',
      prompt: 'An archery bow behaves like a stiff spring with `k = 400 N/m`. How many **Joules (`J`)** of elastic potential energy are stored when you draw the string back by `x = 0.50 m`?',
      mathInput: {
        prompt: 'Enter elastic potential energy U_s in Joules:',
        correctAnswer: 50,
        acceptedAnswers: ['50', '50.0'],
        tolerance: 0.1,
        unit: 'J',
        hint: 'Use U_s = ½ · k · x² = 0.5 × 400 × (0.50)².',
        explanation: 'Exact! U_s = 0.5 × 400 N/m × 0.25 m² = 50 J—ready to convert into the arrow’s kinetic energy on release.',
        misconceptions: [
          {
            value: '200',
            feedback: '200 N is the restoring FORCE (k·x); multiply by ½·x to find stored energy ½kx²!',
          },
          {
            value: '100',
            feedback: 'Don’t forget the ½ factor in U_s = ½kx²: 0.5 × 400 × 0.25 = 50 J.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Where Is Acceleration Greatest?',
      prompt: 'A glider oscillates smoothly without friction between `x = −A` and `x = +A` on an ideal horizontal spring.',
      quizPrompt: 'At which position is the magnitude of the glider’s acceleration GREATEST?',
      options: [
        {
          id: 'a',
          label: 'At the center equilibrium point x = 0, where speed is highest',
          isCorrect: false,
          feedback: 'At x = 0 the spring is unstretched (F_s = 0), so instantaneous acceleration is zero even though speed is at its peak!',
        },
        {
          id: 'b',
          label: 'At the turnaround endpoints x = +A and x = −A, even though v = 0 there',
          isCorrect: true,
          feedback: 'Spot on! Since a = −(k/m)x, acceleration peaks where stretch |x| is largest—just like the reversing cart in Module 2!',
        },
        {
          id: 'c',
          label: 'Halfway between center and endpoint (x = ±½A)',
          isCorrect: false,
          feedback: 'At half-amplitude, restoring force is only half its maximum value, so acceleration is only half of peak.',
        },
        {
          id: 'd',
          label: 'Acceleration stays constant everywhere during the cycle',
          isCorrect: false,
          feedback: 'Spring force changes continuously with position x, so acceleration varies sinusoidally rather than staying constant.',
        },
      ],
    },
  }),

  // P5.2 — Simple Harmonic Motion, Period & Pendulums (Quiz correct: c)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-2',
    unitId: 'phys-m5',
    courseCode: 'P5.2',
    title: 'Frequency, Period & Simple Harmonic Motion',
    subtitle: 'Why pulling a spring twice as far does not change how many seconds one bounce takes.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P5-SHMPeriod',
    prerequisiteIds: ['phys-c-5-1'],
    prerequisites: ['Hooke’s Law restoring force (F = −kx)'],
    centralQuestion: 'What sets the natural beat (period T and frequency f) of a vibrating spring or swinging pendulum?',
    interactionSummary: 'Vary mass m and stiffness k in the Spring SHM Lab to verify T = 2π√(m/k) and frequency f = 1/T.',
    observableOutcome: 'Convert between period T [s] and frequency f [Hz], and predict how mass, stiffness, or pendulum length scales T.',
    buildDiscover: {
      title: 'Tune the Beat With Mass and Stiffness',
      prompt: 'Watch `Period T` (seconds per cycle) and `Frequency f` (cycles per second, **Hz**) in the {{term:waves-oscillations|oscillation}} lab. Quadruple mass `m` while holding `k` steady—notice `T` doubles rather than quadrupling!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'spring-shm',
      },
      insightCallout: 'Pulling twice as far doubles travel distance AND doubles restoring force—so each cycle finishes in the exact same period T!',
    },
    whyItWorks: {
      title: 'Why Clocks Keep Steady Time',
      prompt: 'Whenever {{term:net-force|net force}} is proportional to `−x`, motion traces a pure sine wave whose period `T` is **independent of amplitude**. Mass adds inertia (slowing the beat in the numerator), while spring stiffness adds snap (speeding it up in the denominator).',
      equation: 'f = 1 / T   [Hz]   |   T_spring = 2π√(m / k)   |   T_pend = 2π√(L / g)',
      equationCaption: 'Frequency–period reciprocity and natural SHM periods',
      workedExample: {
        title: 'Car Suspension Bounce Period',
        problem: 'A corner suspension spring (k = 16,000 N/m) supports m = 400 kg. Find period T and frequency f (use π ≈ 3.14).',
        steps: [
          {
            expression: 'T = 2π√(400 / 16000) = 2π√(0.025) ≈ 6.28 × 0.158 ≈ 0.99 s',
            explanation: 'Ratio m/k sits inside the square root, giving nearly one second per bounce.',
          },
          {
            expression: 'f = 1 / 0.99 s ≈ 1.01 Hz',
            explanation: 'Frequency is simply the reciprocal of period.',
          },
        ],
        takeaway: 'High stiffness k and small mass m create rapid high-Hz vibrations; heavy mass or long pendulums swing slowly.',
      },
      goDeeper: {
        title: 'Differential Equations & Driven Resonance',
        body: 'Combining Newton’s Second Law (m·d²x/dt² = −kx) yields d²x/dt² + ω²x = 0 with angular frequency ω = √(k/m), solved by x(t) = A cos(ωt + φ). If an external push matches natural frequency f₀ = ω/(2π), energy pumps in every cycle—creating resonance in bridges, swings, and radio circuits.',
        formula: 'd²x / dt² + (k / m) · x = 0   →   ω = √(k / m) = 2πf',
        dimensionalOrEngineeringNote: 'Check units inside √(m/k): √[kg / (kg/s²)] = √(s²) = seconds—dimensional analysis confirms the square root!',
      },
    },
    yourTurn: {
      title: 'Calculate Oscillation Period from Frequency',
      prompt: 'A tuning fork’s steel prongs vibrate in simple harmonic motion at frequency `f = 250 Hz`. How many **seconds (`s`)** does one complete vibration take?',
      mathInput: {
        prompt: 'Enter period T in seconds:',
        correctAnswer: 0.004,
        acceptedAnswers: ['0.004', '.004'],
        tolerance: 0.0001,
        unit: 's',
        hint: 'Period is the reciprocal of frequency: T = 1 / f = 1 / 250.',
        explanation: 'Spot on! T = 1 / 250 Hz = 0.004 s (4 milliseconds per vibration).',
        misconceptions: [
          {
            value: '250',
            feedback: '250 Hz is cycles per second; divide 1 by 250 to find seconds per cycle!',
          },
          {
            value: '0.04',
            feedback: 'Watch your decimal place: 1 / 25 = 0.04, so 1 / 250 = 0.004 s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Scaling Mass on a Space Station Scale',
      prompt: 'Because astronauts float weightlessly in orbit, NASA measures an astronaut’s mass by strapping them to a spring chair (`k` fixed) and timing one oscillation period `T`.',
      quizPrompt: 'If Cargo Crate B makes the spring chair oscillate with TWICE the period (2T) of Cargo Crate A, how does Crate B’s mass compare to Crate A’s?',
      options: [
        {
          id: 'a',
          label: 'Crate B has half the mass of Crate A',
          isCorrect: false,
          feedback: 'Less mass means less inertia and a SHORTER period, not twice the period.',
        },
        {
          id: 'b',
          label: 'Crate B has 2 times the mass of Crate A',
          isCorrect: false,
          feedback: 'Doubling mass inside T = 2π√(m/k) only multiplies period by √2 ≈ 1.41, not 2!',
        },
        {
          id: 'c',
          label: 'Crate B has 4 times the mass of Crate A',
          isCorrect: true,
          feedback: 'Exact! Squaring both sides of T ∝ √m shows m ∝ T², so 2× period reveals 2² = 4× the mass—even in zero apparent weight!',
        },
        {
          id: 'd',
          label: 'Spring period cannot measure mass in orbit where apparent weight is zero',
          isCorrect: false,
          feedback: 'T_spring = 2π√(m/k) depends on inertial mass m and spring constant k—gravity g does not appear at all!',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'John Harrison & the Longitude Chronometer',
        bridgeTitle: 'Next: Why Gravity Pendulums Wrecked Fleets at Sea—and How a Spring Watch Conquered Longitude!',
        explanation: 'Apply T_spring vs. T_pendulum directly to the deadliest ocean-navigation crisis of the 18th century.',
        targetLessonId: 'phys-c-5-2b',
      },
    ],
  }),

  // P5.2B — Historical Dilemma: John Harrison & the Marine Chronometer (1714–1760s)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-2b',
    unitId: 'phys-m5',
    courseCode: 'P5.2B',
    title: 'John Harrison’s Chronometer: Conquering Ocean Longitude (15°/hr)',
    subtitle: 'October 1707: Four warships wreck off the Isles of Scilly because sailors cannot find east–west longitude—and every pendulum clock goes haywire on a rolling deck!',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Historical Mechanics & Navigation · Harmonic Timekeeping & Rotational Longitude',
    prerequisiteIds: ['phys-c-5-1', 'phys-c-5-2'],
    prerequisites: ['Hooke’s Law restoring force (P5.1)', 'Spring vs. pendulum period T (P5.2)'],
    centralQuestion: 'Why does comparing local solar noon against a pitch-immune Greenwich spring watch reveal your exact east–west longitude across an empty ocean?',
    interactionSummary: 'Commit to a 15°/hr longitude prediction, then test Harrison’s H4 balance-spring watch against a gravity pendulum across 25° Atlantic storm rolls on the 81-day Jamaica trial.',
    observableOutcome: 'Calculate east–west longitude Δλ = 15°/hr · Δt from Greenwich time offset at local solar noon, and explain why a balanced torsional spring oscillator (T = 2π√(I/κ)) stays immune to ship pitch while a gravity pendulum (T = 2π√(L/g)) fails.',
    buildDiscover: {
      title: '1761 Atlantic Trial to Jamaica — Predict Your Ship’s Longitude First!',
      prompt:
        'After the 1707 Scilly disaster killed nearly 2,000 sailors, Britain’s **1714 Longitude Act** offered £20,000 to anyone who could pinpoint ocean longitude within `0.5°` (`~30` nautical miles) after a six-week voyage to the West Indies. Self-taught Yorkshire carpenter **John Harrison** realized **time IS longitude**—if a clock can survive pitching waves! Lock in your prediction below, then compare **Harrison’s H4 Spring Watch** against a **Gravity Pendulum** in a storm!',
      widget: {
        type: 'physics-historical-lab',
        mode: 'harrison-chronometer',
        initialRollDeg: 14,
        initialLocalNoonGmtHours: 17.0,
      },
      insightCallout:
        'Look at the two period equations side by side: gravity g sits right inside a pendulum’s denominator T = 2π√(L/g), whereas a balanced spiral spring T = 2π√(I/κ) has NO g anywhere—waves cannot fool it!',
    },
    whyItWorks: {
      title: 'Earth Spins 15° Every Hour — Turning Seconds Into Miles',
      prompt:
        'Finding north–south **latitude** at sea is easy (just measure the height of Polaris or the noon Sun). East–west **longitude** stumped humanity for millennia because a rotating sphere looks identical at every meridian—unless you carry the **home time** of your starting port! Because Earth completes one `360°` eastward rotation every `24 hours`, meridians sweep beneath the Sun at a rock-steady **`15°` per hour** (`1°` every `4 minutes`):',
      equation: 'ω_Earth = 360° / 24 hr = 15° / hr     ⇒     Δλ = (12:00 − t_GMT,noon) × (15° / hr)',
      equationCaption: 'Negative Δλ = West of Greenwich (local noon arrives AFTER 12:00 GMT); positive Δλ = East of Greenwich (local noon arrives BEFORE 12:00 GMT).',
      workedExample: {
        title: 'HMS Deptford Arrives at Port Royal, Jamaica (November 1761)',
        problem:
          'After 81 stormy days at sea aboard HMS Deptford, John Harrison’s son William observes the Sun peak at local 12:00 noon while the pocket-sized H4 chronometer reads 17:07:12 GMT (5.120 hours past Greenwich noon). (a) What longitude does H4 report? (b) H4 lost just 5.1 seconds over 81 days—how many degrees of error was that?',
        steps: [
          {
            expression: '(a)  Δt = 12.000 − 17.120 = −5.120 hr   ⇒   λ = −5.120 hr × 15°/hr = −76.8°  (76.8° West!)',
            explanation: 'Matches Port Royal, Jamaica’s true longitude (76.84° W) almost to the harbor entrance!',
          },
          {
            expression: '(b)  5.1 s ÷ (3,600 s / 15°) = 5.1 s ÷ 240 s/° = 0.021° error  (≈ 1.2 nautical miles at 18° N!)',
            explanation: 'Well inside Parliament’s 0.5° (~30 nautical mile) prize threshold—proving mechanical sea timekeeping worked!',
          },
        ],
        takeaway: 'At the equator, 4 minutes of clock drift puts a ship 1° = 60 nautical miles (111 km) off course—which is why even a 10-second-per-day pendulum error meant deadly reefs after two months!',
      },
      goDeeper: {
        title: 'Astronomers vs. the Clockmaker & Harrison’s Bimetallic Strip',
        formula: 'Thermal Compensation:   Brass (α ≈ 19×10⁻⁶ /K) bonded to Steel (α ≈ 11×10⁻⁶ /K) bends with ΔT to tune spring length!',
        body: 'Why did Harrison have to fight the Board of Longitude for decades—until King George III personally intervened in 1773 ("By God, Harrison, I will see you righted!")? Royal Astronomers led by Nevil Maskelyne wanted navigation controlled by elite star tables ("lunar distances"—measuring the Moon’s angle against background stars through 4 hours of grueling spherical trigonometry), dismissing a provincial carpenter’s "box of tricks"! Meanwhile, moving from chilly England to tropical Jamaica warmed steel balance springs, weakening stiffness κ and slowing watches down—so Harrison invented the **bimetallic strip** (riveting high-expansion brass to low-expansion steel so temperature changes automatically bent curb pins to shorten the active spring)!',
        dimensionalOrEngineeringNote:
          'Modern GPS satellites are Harrison’s direct heirs: every GPS satellite carries rubidium/cesium atomic clocks, because light travels 300 meters in 1 microsecond (1 μs clock error = 300 m map error)!',
      },
    },
    yourTurn: {
      title: 'Pinpoint Your Ship’s Longitude From Greenwich Time',
      prompt:
        'Sailing west across the Atlantic, your navigator sights the Sun at its highest point (**`12:00` local solar noon**) at the exact instant your Harrison marine chronometer reads **`15:20 GMT`** (`3` hours and `20` minutes = **`3.333...` hours** past `12:00` Greenwich noon). How many **degrees West** of Greenwich is your ship?',
      mathInput: {
        prompt: 'Enter ship longitude in degrees West (°W):',
        correctAnswer: 50,
        acceptedAnswers: ['50', '50.0', '-50'],
        unit: '°',
        hint: '3 hours × 15°/hr = 45°, plus 20 minutes (= 1/3 hour) × 15°/hr = 5° → 45° + 5°!',
        explanation: 'Dead-on navigation! 3 hr 20 min = (10/3) hr × 15°/hr = 50° West longitude (every 4 minutes past Greenwich noon equals 1° West).',
        misconceptions: [
          {
            value: '45',
            feedback: '45° accounts for the 3 full hours (3 × 15°), so don’t forget the extra 20 minutes (1/3 hour × 15° = +5° → 50°)!',
          },
          {
            value: '48',
            feedback: 'Watch sexagesimal minutes: 20 minutes is 20/60 = 1/3 of an hour (0.333 hr, NOT 0.20 hr!), so (3 + 1/3) × 15° = 50°.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Sailing East Into the Indian Ocean',
      prompt: 'A research vessel sails into the Indian Ocean. When the Sun peaks at **`12:00` local solar noon**, the ship’s precision Greenwich atomic chronometer reads **`08:00 GMT`** (`4.0` hours *before* Greenwich reaches noon).',
      quizPrompt: 'What is the research vessel’s longitude, and why could a pendulum clock never have delivered that fix reliably in heavy seas?',
      options: [
        {
          id: 'a',
          label: '60° East longitude (local noon arrived 4 hr × 15°/hr earlier than Greenwich), and a pendulum’s period T = 2π√(L/g) drifts whenever wave accelerations alter effective g',
          isCorrect: true,
          feedback: 'Master navigator! Because Earth rotates eastward, places EAST of Greenwich meet solar noon earlier (08:00 GMT → 4 × 15° = 60° E), and only a gravity-independent oscillator keeps time on rolling waves!',
        },
        {
          id: 'b',
          label: '60° West longitude, because 08:00 is less than 12:00',
          isCorrect: false,
          feedback: 'Meeting noon BEFORE London (08:00 GMT) means your ship sits closer to sunrise—60° EAST of Greenwich!',
        },
        {
          id: 'c',
          label: '120° East longitude, from multiplying 08:00 GMT directly by 15°/hr',
          isCorrect: false,
          feedback: 'Always take the time DIFFERENCE from 12:00 Greenwich noon: 12:00 − 08:00 = 4.0 hours × 15°/hr = 60° East.',
        },
        {
          id: 'd',
          label: '60° East longitude, and a heavier lead pendulum bob would have eliminated sea-roll drift since mass cancels gravity',
          isCorrect: false,
          feedback: 'In T = 2π√(L/g), bob mass m cancels out while effective gravity g_eff stays right in the formula—so heavier bobs drift just as badly on pitching decks!',
        },
      ],
    },
    howWeKnow: {
      dataKind: 'archival-record',
      dataLabel: 'Royal Observatory Greenwich Archives — Board of Longitude Papers (1714–1773) & H1–H4 Sea Trials',
      whatItEstablishes:
        'Original Board of Longitude sea-trial logs confirm H4 lost just 5.1 seconds on the 81-day 1761 voyage to Jamaica (and 39.2 seconds on the 1764 Barbados rematch—3× better than the 1714 Act’s half-degree standard), and Captain James Cook praised Larcum Kendall’s K1 copy of H4 ("our trusty friend the Watch") across his 1772–1775 Pacific voyage.',
      datingMethod: 'Dated Parliamentary Statute 12 Anne c. 15 (1714), HMS Deptford ship logbooks (1761–1762), and surviving working H1–H4 timekeepers at Greenwich.',
      whatRemainsUncertain:
        'Both chronometers and lunar-distance tables actually coexisted for nearly a century because handmade H4-style watches initially cost ~£450 (~30% of a small ship!) until Thomas Earnshaw and John Arnold industrialized marine chronometers in the 1780s–1800s.',
      sources: [
        {
          citation: 'Cambridge Digital Library — Papers of the Board of Longitude (RGO 14), Royal Observatory Greenwich',
          institutionOrJournal: 'University of Cambridge / National Maritime Museum',
          url: 'https://cudl.lib.cam.ac.uk/collections/longitude',
        },
        {
          citation: 'Sobel, D. (1995) & Andrewes, W. J. H. ed. (1996), The Quest for Longitude: Proceedings of the Longitude Symposium, Harvard University',
          institutionOrJournal: 'Collection of Historical Scientific Instruments, Harvard University',
          url: 'https://chsi.harvard.edu/',
        },
      ],
    },
  }),

  // P5.3 — Traveling Waves: v = f · λ (Quiz correct: d)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-3',
    unitId: 'phys-m5',
    courseCode: 'P5.3',
    title: 'Traveling Waves: Speed, Frequency & Wavelength',
    subtitle: 'How energy crosses an entire ocean while each water molecule mostly bobs in place.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'P5-WaveEquation',
    prerequisiteIds: ['phys-c-5-2'],
    prerequisites: ['Frequency f and period T'],
    centralQuestion: 'When you shake a taut rope twice as fast, why does the wavelength cut in half instead of the wave traveling faster?',
    interactionSummary: 'Vary frequency f in the Traveling Wave Lab and watch crests pack closer together while wave speed v = f·λ reflects the medium.',
    observableOutcome: 'Apply v = f·λ and distinguish wave propagation speed (set by the medium) from local particle motion.',
    buildDiscover: {
      title: 'Medium Sets Speed; Source Sets Frequency',
      prompt: 'In the Traveling Wave Lab, watch the {{term:waves-oscillations|wave}} crest glide right while an individual particle bobs locally. Raise frequency `f` and check how wavelength `λ` responds to satisfy `v = f · λ`!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'traveling-sound',
        initialFrequencyHz: 2,
      },
      insightCallout: 'A wave transports ENERGY and INFORMATION across space without hauling matter from source to receiver!',
    },
    whyItWorks: {
      title: 'One Wavelength Every Period',
      prompt: 'During one full oscillation period `T`, a wave crest advances by exactly one crest-to-crest spacing (`λ`). Dividing distance by time gives {{term:velocity|wave speed}} `v = λ / T = f · λ`—true for stadium waves, guitar strings, earthquakes, sound, and light!',
      equation: 'v = f · λ   |   λ = v / f',
      equationCaption: 'Universal wave speed equation [m/s = Hz · m]',
      workedExample: {
        title: 'Concert Pitch Wavelength in Room Air',
        problem: 'An orchestra oboe plays concert A at f = 440 Hz in room air where sound travels at v = 343 m/s. Find wavelength λ.',
        steps: [
          {
            expression: 'λ = v / f = 343 m/s ÷ 440 s⁻¹',
            explanation: 'Divide the medium’s wave speed by source frequency.',
          },
          {
            expression: 'λ ≈ 0.78 m (78 cm from compression to compression)',
            explanation: 'Seconds cancel cleanly, leaving meters per cycle.',
          },
        ],
        takeaway: 'Inside the same medium (constant v), doubling frequency ALWAYS halves wavelength.',
      },
      goDeeper: {
        title: 'Mechanical Wave Speed Comes From Tension & Inertia',
        body: 'Why can’t shaking a string faster make the pulse outrun previous pulses? Newton’s laws on a small string segment prove wave speed is set purely by restoring tension F_T divided by linear mass density μ = m/L: v = √(F_T/μ). Tighter strings and lighter strings carry waves faster.',
        formula: 'v_string = √(F_T / μ)   |   y(x, t) = A · sin(kx − ωt)',
        dimensionalOrEngineeringNote: 'Check √(N / (kg/m)) = √((kg·m/s²)·m/kg) = √(m²/s²) = m/s; that is why tuning pegs adjust string tension!',
      },
    },
    yourTurn: {
      title: 'Find Ocean Swell Speed',
      prompt: 'Standing on a pier, you watch ocean crests spaced `λ = 14 m` apart pass pilings at frequency `f = 0.50 Hz` (one crest every 2 seconds). What is the wave speed `v` in **m/s**?',
      mathInput: {
        prompt: 'Enter wave speed v in m/s:',
        correctAnswer: 7,
        acceptedAnswers: ['7', '7.0'],
        tolerance: 0.05,
        unit: 'm/s',
        hint: 'Multiply frequency by wavelength: v = f · λ = 0.50 Hz × 14 m.',
        explanation: 'Nice! v = 0.50 s⁻¹ × 14 m = 7.0 m/s—one 14-meter wavelength passes every 2 seconds.',
        misconceptions: [
          {
            value: '28',
            feedback: 'You divided 14 by 0.50! Since f = 0.50 cycles/s (T = 2 s), multiply 14 × 0.50 = 7 m/s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Crossing Into Shallow Coastal Water',
      prompt: 'Ocean swells generated by a distant storm keep a constant frequency `f` as they travel from deep water (`v = 12 m/s`) onto a shallow sandbar (`v = 6 m/s`).',
      quizPrompt: 'What happens to the swell’s wavelength λ when it slows from 12 m/s to 6 m/s?',
      options: [
        {
          id: 'a',
          label: 'Wavelength doubles so energy stays spread out',
          isCorrect: false,
          feedback: 'Slower crests cover LESS distance during each period T, so crests cannot spread farther apart.',
        },
        {
          id: 'b',
          label: 'Wavelength stays identical while frequency cuts in half',
          isCorrect: false,
          feedback: 'Wave crests cannot vanish at the sandbar boundary—every incoming crest continues onward at the same frequency f!',
        },
        {
          id: 'c',
          label: 'Both wavelength and frequency double simultaneously',
          isCorrect: false,
          feedback: 'Doubling both f and λ would multiply wave speed v = f·λ by 4 instead of cutting it in half.',
        },
        {
          id: 'd',
          label: 'Wavelength cuts in half, bunching crests closer together until they steepen and break',
          isCorrect: true,
          feedback: 'Spot on! Since λ = v / f with fixed f, halving speed v halves λ—explaining why surf piles up steeply near beaches!',
        },
      ],
    },
  }),

  // P5.4 — Sound Waves, Decibels & the Doppler Shift (Quiz correct: a)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-4',
    unitId: 'phys-m5',
    courseCode: 'P5.4',
    title: 'Sound Waves, Decibels & the Doppler Shift',
    subtitle: 'Why an ambulance siren drops sharply in pitch the instant it races past your sidewalk.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'P5-SoundDoppler',
    prerequisiteIds: ['phys-c-5-3'],
    prerequisites: ['Traveling wave relation (v = f·λ)'],
    centralQuestion: 'How do pitch and loudness differ physically—and why does motion shift a wave’s observed frequency?',
    interactionSummary: 'Explore pressure wave frequency and spacing in the Sound Wave Lab to connect pitch to f, loudness to amplitude, and Doppler shift to relative motion.',
    observableOutcome: 'Relate pitch to frequency, decibels to intensity, and calculate or predict Doppler shifts for moving sources.',
    buildDiscover: {
      title: 'Pitch vs. Loudness & Moving Wave Fronts',
      prompt: 'Adjust frequency `f` in the Sound Lab. Air molecules oscillate back and forth longitudinally: **frequency** sets musical pitch, **amplitude** sets pressure swing (loudness), and an approaching source squeezes {{term:waves-oscillations|wavelengths}} shorter!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'traveling-sound',
        initialFrequencyHz: 4,
      },
      insightCallout: 'A racing siren chases its own forward sound crests—packing them closer together (higher pitch ahead, lower pitch behind)!',
    },
    whyItWorks: {
      title: 'Motion Reshapes Crest Spacing',
      prompt: 'Air fixes sound speed `v` (~`343 m/s` at `20 °C`) regardless of how fast the horn moves. When a source approaches at `v_s`, each new crest starts closer behind the previous one (`λ_obs = (v − v_s)/f_s`), raising the pitch you hear!',
      equation: 'f_obs = f_s · [ v / (v ∓ v_s) ]   (− approaching, + receding)',
      equationCaption: 'Classical Doppler shift for a moving sound source and stationary listener',
      workedExample: {
        title: 'Train Horn Approaching a Crossing',
        problem: 'A train approaches at v_s = 34.3 m/s (10% of sound speed v = 343 m/s) blowing a 450 Hz horn. Find f_obs.',
        steps: [
          {
            expression: 'v − v_s = 343 − 34.3 = 308.7 m/s (0.90 v)',
            explanation: 'Approaching motion subtracts v_s in the denominator, compressing crests by 10%.',
          },
          {
            expression: 'f_obs = 450 × (343 / 308.7) = 450 / 0.90 = 500 Hz',
            explanation: 'You hear a noticeably higher 500 Hz note until the locomotive passes!',
          },
        ],
        takeaway: 'From police radar to astronomical galaxy redshift, Doppler shifts turn waves into remote speedometers.',
      },
      goDeeper: {
        title: 'Logarithmic Decibels & Sonic Shock Cones',
        body: 'Human ears detect pressure powers spanning a trillion-to-one ratio! Sound level β = 10 log₁₀(I / I₀) compresses that range into decibels (dB), where every +10 dB means 10× more intensity (W/m²). And when v_s exceeds sound speed v (Mach > 1), crests pile into a conical sonic boom.',
        formula: 'β = 10 · log₁₀(I / I₀)   [dB,  I₀ = 10⁻¹² W/m²]',
        dimensionalOrEngineeringNote: 'Adding 20 dB (say 60 dB conversation → 80 dB city traffic) multiplies acoustic energy flux by 10² = 100×!',
      },
    },
    yourTurn: {
      title: 'Tenfold Intensity on the Decibel Scale',
      prompt: 'One violin produces a sound level of `70 dB` at your seat. If **10 identical violins** play together (`10×` total sound intensity), what is the new sound level in **dB**?',
      mathInput: {
        prompt: 'Enter combined sound level in dB:',
        correctAnswer: 80,
        acceptedAnswers: ['80', '80.0'],
        tolerance: 0.1,
        unit: 'dB',
        hint: 'Every factor of 10× in intensity adds +10 dB (since 10·log₁₀(10) = 10).',
        explanation: 'Exact! Multiplying intensity by 10 adds +10 dB on the logarithmic scale: 70 dB + 10 dB = 80 dB.',
        misconceptions: [
          {
            value: '700',
            feedback: 'Decibels are logarithmic, not linear—700 dB would vaporize rock! Multiply intensity by 10 → add +10 dB.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Reading Motion From Distant Starlight',
      prompt: 'An astrophysicist observes hydrogen light from a distant spiral galaxy and finds every spectral line shifted to a **longer wavelength** (redshifted) than hydrogen in an Earth lab.',
      quizPrompt: 'What does this systematic shift to longer wavelengths tell us about the galaxy?',
      options: [
        {
          id: 'a',
          label: 'The galaxy is receding away from Earth, stretching emitted light crests apart',
          isCorrect: true,
          feedback: 'Correct! Receding motion stretches wavelengths longer (lower frequency = redshift)—Edwin Hubble’s key evidence for cosmic expansion!',
        },
        {
          id: 'b',
          label: 'The galaxy is rushing toward Earth at high speed',
          isCorrect: false,
          feedback: 'Approaching galaxies compress light waves to SHORTER, bluer wavelengths (blueshift), not longer redder ones.',
        },
        {
          id: 'c',
          label: 'Light travels slower in deep space around that galaxy than near Earth',
          isCorrect: false,
          feedback: 'Light speed in vacuum is universally constant (c = 3.0 × 10⁸ m/s) everywhere in space.',
        },
        {
          id: 'd',
          label: 'The galaxy contains helium instead of hydrogen',
          isCorrect: false,
          feedback: 'Helium has a completely different spacing barcode; shifting hydrogen’s exact pattern uniformly indicates Doppler motion.',
        },
      ],
    },
  }),

  // P5.5 — Superposition, Interference & Standing Waves (Quiz correct: b)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-5',
    unitId: 'phys-m5',
    courseCode: 'P5.5',
    title: 'Superposition, Interference & Standing Waves',
    subtitle: 'How noise-canceling headphones add extra sound to create silence—and strings form musical harmonics.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P5-Interference',
    prerequisiteIds: ['phys-c-5-3'],
    prerequisites: ['Wavelength λ and phase of a wave'],
    centralQuestion: 'How can adding two real waves together produce zero motion—and why do guitar strings ring only at specific notes?',
    interactionSummary: 'Sweep phase offset Δφ from 0° to 180° in the Interference Lab to watch constructive doubling flip into destructive cancellation.',
    observableOutcome: 'Apply superposition to predict constructive (ΔL = mλ) vs. destructive (ΔL = (m + ½)λ) interference and standing-wave harmonics.',
    buildDiscover: {
      title: 'Cancel a Wave With an Inverted Twin',
      prompt: 'Drag **Phase Shift `Δφ`** in the {{term:interference-optics|Interference}} Lab from `0°` (crests align → `2×` height!) to `180°` (crest meets trough → flat zero line!). That exact `180°` anti-wave powers active noise-canceling headphones!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'interference',
      },
      insightCallout: 'Billiard balls bounce apart when they collide, whereas waves pass right through each other and add algebraically: y = y₁ + y₂!',
    },
    whyItWorks: {
      title: 'Path Difference & Standing Harmonics',
      prompt: 'When two in-phase sources travel paths differing by whole wavelengths (`ΔL = mλ`), crests reinforce; off by half-wavelengths (`(m + ½)λ`), they cancel. On a clamped string of length `L`, reflected waves lock into **standing {{term:waves-oscillations|harmonics}}** whenever `n` half-wavelengths fit cleanly (`L = n · λ/2`)!',
      equation: 'Constructive: ΔL = m · λ   |   Destructive: ΔL = (m + ½) · λ   |   λ_n = 2L / n',
      equationCaption: 'Two-source path interference and standing-wave wavelengths on a string (n = 1, 2, 3…)',
      workedExample: {
        title: 'Fundamental Wavelength on a Guitar String',
        problem: 'A guitar string clamped at both ends has vibrating length L = 0.65 m. Find its fundamental (n = 1) and 2nd-harmonic (n = 2) wavelengths.',
        steps: [
          {
            expression: 'n = 1: λ₁ = 2(0.65) / 1 = 1.30 m',
            explanation: 'One gentle arch (half a wavelength) spans from bridge to nut.',
          },
          {
            expression: 'n = 2: λ₂ = 2(0.65) / 2 = 0.65 m (f₂ = 2f₁, one octave higher!)',
            explanation: 'Halving wavelength doubles frequency, creating musical overtones.',
          },
        ],
        takeaway: 'Interference fringes and standing nodes are the unmistakable signature of wave behavior—from acoustics to quantum electrons!',
      },
      goDeeper: {
        title: 'Young’s Double-Slit & Acoustic Beats',
        body: 'In 1801 Thomas Young shone light through two narrow slits separated by d and observed alternating bright and dark bands at d sin θ = mλ—proving light behaves as a wave! When two slightly different frequencies f₁ and f₂ overlap in time, interference waxes and wanes at f_beat = |f₁ − f₂|.',
        formula: 'd · sin(θ) = m · λ   |   f_beat = |f₁ − f₂|',
        dimensionalOrEngineeringNote: 'Energy never vanishes in destructive interference—dark/quiet nodes redirect wave energy into neighboring bright/loud antinodes.',
      },
    },
    yourTurn: {
      title: 'Find Path Difference in Wavelengths',
      prompt: 'Two speakers emit identical `λ = 0.80 m` tones in phase. A listener stands `4.00 m` from Speaker A and `5.60 m` from Speaker B. How many **whole wavelengths (`m`)** is the path difference `ΔL / λ`?',
      mathInput: {
        prompt: 'Enter path difference in wavelengths (ΔL / λ):',
        correctAnswer: 2,
        acceptedAnswers: ['2', '2.0'],
        tolerance: 0.05,
        unit: 'λ',
        hint: 'First subtract distances ΔL = 5.60 − 4.00 = 1.60 m, then divide by λ = 0.80 m.',
        explanation: 'Spot on! ΔL = 1.60 m = 2 × 0.80 m (2 whole wavelengths), producing loud constructive reinforcement!',
        misconceptions: [
          {
            value: '1.6',
            feedback: '1.60 m is ΔL in meters; divide 1.60 m by λ = 0.80 m to express it in wavelengths (2 λ)!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Create a Quiet Dead Spot',
      prompt: 'Two synchronized lab speakers emit pure `λ = 1.0 m` sound waves. You stand `3.0 m` from Speaker 1 and slide Speaker 2 backward along the same line until the tone cancels to a quiet node.',
      quizPrompt: 'Which distance from Speaker 2 produces the FIRST destructive cancellation at your ear?',
      options: [
        {
          id: 'a',
          label: '3.0 m (ΔL = 0 m)',
          isCorrect: false,
          feedback: 'Equal distances give ΔL = 0, lining crests right on top of crests for maximum constructive loudness.',
        },
        {
          id: 'b',
          label: '3.5 m (ΔL = 0.5 m = ½λ)',
          isCorrect: true,
          feedback: 'Exact! Delaying Speaker 2 by half a wavelength (0.5 m) shifts its crests onto Speaker 1’s troughs for destructive cancellation!',
        },
        {
          id: 'c',
          label: '4.0 m (ΔL = 1.0 m = 1λ)',
          isCorrect: false,
          feedback: 'A full 1.0 m delay brings crests right back in step with the next crest—constructive interference again!',
        },
        {
          id: 'd',
          label: '5.0 m (ΔL = 2.0 m = 2λ)',
          isCorrect: false,
          feedback: 'Any whole-number multiple of λ (1λ, 2λ, 3λ) reinforces rather than cancels.',
        },
      ],
    },
  }),

  // P5.6 — Light Rays & Law of Reflection (Quiz correct: c)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-6',
    unitId: 'phys-m5',
    courseCode: 'P5.6',
    title: 'Light Rays, Plane Mirrors & the Law of Reflection',
    subtitle: 'Why optics measures every angle from the perpendicular normal—and why a half-height mirror shows all of you.',
    durationMinutes: 5,
    difficulty: 'Foundational',
    standardsTag: 'P5-Reflection',
    prerequisiteIds: ['phys-c-5-3'],
    prerequisites: ['Wave propagation and geometry of angles'],
    centralQuestion: 'Why do mirrors form sharp images while white paper scatters light—and how tall must a full-length mirror really be?',
    interactionSummary: 'Sweep incident angle θ₁ in the Optics Lab and verify that reflected rays always match θ₁ across the perpendicular normal.',
    observableOutcome: 'Measure angles from the surface normal, apply θ_r = θ_i, and locate virtual images behind plane mirrors.',
    buildDiscover: {
      title: 'Measure Angles From the Normal Line',
      prompt: 'Sweep the incoming ray angle `θ₁` in the {{term:interference-optics|Optics}} Lab. Notice that opticians always measure `θ₁` from the dashed `90°` **perpendicular normal**—and the reflected beam always exits at `θ_r = θ₁` on the opposite side!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'reflection-refraction',
        initialAngleDeg: 35,
      },
      insightCallout: 'Polished glass and matte white paper BOTH obey θ_r = θ_i locally—paper just has microscopic fibers tilted in every direction!',
    },
    whyItWorks: {
      title: 'Virtual Images & Fermat’s Least-Time Path',
      prompt: 'Light reflecting at equal angles takes the **shortest possible path** from object to mirror to eye. Your visual cortex projects incoming rays straight backward behind the glass, forming an upright **virtual image** at equal distance `d_i = d_o` behind the mirror!',
      equation: 'θ_reflected = θ_incident   |   d_image = d_object',
      equationCaption: 'Law of Specular Reflection (angles measured from the 90° surface normal)',
      workedExample: {
        title: 'Minimum Height of a Full-Body Mirror',
        problem: 'A 1.80 m tall student stands in front of a vertical wall mirror. What minimum mirror height shows shoes to top of head?',
        steps: [
          {
            expression: 'Foot ray hits mirror halfway between floor and eyes; head ray hits halfway between eyes and crown',
            explanation: 'Because θ_r = θ_i, each bounce bisects the vertical gap.',
          },
          {
            expression: 'H_min = ½ × 1.80 m = 0.90 m (at ANY standing distance!)',
            explanation: 'Stepping back shrinks both your apparent size and the mirror’s visual angle equally.',
          },
        ],
        takeaway: 'If a mirror looks too short to show your shoes, backing up never helps—only hanging it at the right height or using ½ your height works!',
      },
      goDeeper: {
        title: 'Parabolic Mirrors & Telescopes',
        body: 'Curve a mirror into a parabola y = x²/(4f) and the local normal tilts smoothly across the dish so every incoming ray parallel to the axis reflects through one exact focal point f! That eliminates glass color blur (chromatic aberration) in Hubble, James Webb, and radio dishes.',
        formula: '1 / d_o + 1 / d_i = 1 / f   (curved mirror equation)',
        dimensionalOrEngineeringNote: 'Corner-cube retroreflectors join three 90° mirrors so laser ranging pulses to the Moon bounce 180° back to Earth within millimeters.',
      },
    },
    yourTurn: {
      title: 'Convert Glancing Angle to Incidence Angle',
      prompt: 'A laser beam skims toward a flat mirror at `20°` measured above the **mirror surface itself**. What is the **angle of reflection `θ_r`** (measured properly from the perpendicular normal) in **degrees**?',
      mathInput: {
        prompt: 'Enter angle of reflection θ_r from the normal in degrees:',
        correctAnswer: 70,
        acceptedAnswers: ['70', '70.0'],
        tolerance: 0.1,
        unit: '°',
        hint: 'First find θ_i from the 90° normal: θ_i = 90° − 20°, then apply θ_r = θ_i.',
        explanation: 'Exact! Since the normal is 90° to the mirror, θ_i = 90° − 20° = 70°, so θ_r = 70°.',
        misconceptions: [
          {
            value: '20',
            feedback: '20° is the glancing angle from the flat glass; optics defines θ_i and θ_r from the 90° normal (90° − 20° = 70°)!',
          },
          {
            value: '140',
            feedback: '140° is the total angle between incoming and outgoing beams (θ_i + θ_r); θ_r alone is 70°.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Walking Toward a Plane Mirror',
      prompt: 'You stand `3.0 m` in front of a flat dressing-room mirror and walk `1.0 m` closer (so you are now `2.0 m` from the glass).',
      quizPrompt: 'How far are you now from your own virtual image, and how did the distance between you and your image change?',
      options: [
        {
          id: 'a',
          label: '2.0 m from your image (closed the gap by 1.0 m)',
          isCorrect: false,
          feedback: '2.0 m is your distance to the glass surface; your virtual image sits another 2.0 m BEHIND the glass!',
        },
        {
          id: 'b',
          label: '6.0 m from your image (unchanged)',
          isCorrect: false,
          feedback: '6.0 m was your initial separation (3.0 m + 3.0 m) before you stepped forward.',
        },
        {
          id: 'c',
          label: '4.0 m from your image (walking 1.0 m closer shrank the person-to-image gap by 2.0 m!)',
          isCorrect: true,
          feedback: 'Spot on! Because d_image = d_object, both you AND your reflection step 1.0 m toward the glass—closing the gap from 6.0 m to 4.0 m!',
        },
        {
          id: 'd',
          label: '3.0 m from your image because the image stays fixed behind the wall',
          isCorrect: false,
          feedback: 'Virtual image distance tracks object distance continuously (d_i = d_o = 2.0 m → 2.0 + 2.0 = 4.0 m).',
        },
      ],
    },
  }),

  // P5.7 — Refraction, Snell's Law & Fiber Optics (Quiz correct: d)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-7',
    unitId: 'phys-m5',
    courseCode: 'P5.7',
    title: 'Refraction, Snell’s Law & Fiber-Optic Trapping',
    subtitle: 'Why a straw looks bent in water—and how undersea glass fibers guide internet lasers across oceans.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P5-SnellRefraction',
    prerequisiteIds: ['phys-c-5-6'],
    prerequisites: ['Surface normal angles and wave speed'],
    centralQuestion: 'Why does light bend at an air–glass boundary—and how can clear glass trap 100% of a laser beam inside?',
    interactionSummary: 'Adjust angle θ₁ and refractive indices n₁, n₂ in the Optics Lab, then reverse from glass to air to trigger Total Internal Reflection.',
    observableOutcome: 'Compute optical speed v = c/n, apply Snell’s Law (n₁ sin θ₁ = n₂ sin θ₂), and find critical angles for total internal reflection.',
    buildDiscover: {
      title: 'Slow Light Down to Bend It—or Trap It!',
      prompt: 'Send light from Air (`n₁ = 1.00`) into Glass (`n₂ = 1.50`) in the {{term:interference-optics|Refraction}} Lab: slowing down bends the ray **toward** the normal. Now reverse (`Glass → Air`) above `42°` to witness **Total Internal Reflection**!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'reflection-refraction',
        initialAngleDeg: 45,
      },
      insightCallout: 'Like a wagon axle rolling diagonally from pavement onto sand, the side hitting slower medium first lags behind—pivoting the path!',
    },
    whyItWorks: {
      title: 'Index of Refraction & Critical Angle',
      prompt: 'Inside matter, light slows to `v = c / n` (`n ≥ 1`). Matching wave fronts smoothly across the interface enforces **Snell’s Law**. When exiting from higher `n₁` toward lower `n₂` past `sin θ_c = n₂ / n₁`, no refracted angle exists (`sin θ₂ > 1`)—so 100% reflects inside!',
      equation: 'n = c / v   |   n₁ · sin(θ₁) = n₂ · sin(θ₂)   |   sin(θ_c) = n₂ / n₁',
      equationCaption: 'Refractive index, Snell’s Law, and critical angle for Total Internal Reflection (n₁ > n₂)',
      workedExample: {
        title: 'Refraction From Air Into Water',
        problem: 'Sunlight in air (n₁ = 1.00) strikes calm water (n₂ = 1.33) at θ₁ = 53.1° (sin 53.1° = 0.80). Find θ₂.',
        steps: [
          {
            expression: '1.00 × 0.80 = 1.33 × sin(θ₂) → sin(θ₂) ≈ 0.60',
            explanation: 'Higher refractive index requires a smaller sine value.',
          },
          {
            expression: 'θ₂ = arcsin(0.60) ≈ 36.9° (bent 16.2° closer to normal)',
            explanation: 'Entering slower water bends the ray steeply downward.',
          },
        ],
        takeaway: 'Slowing down (low n → high n) bends TOWARD the normal; speeding up (high n → low n) bends AWAY.',
      },
      goDeeper: {
        title: 'Thin Lenses & Undersea Optical Fibers',
        body: 'Curving two glass surfaces shapes Snell’s Law bending so parallel rays converge at focal length 1/f = (n − 1)(1/R₁ − 1/R₂)—the Lensmaker’s Equation behind eyeglasses and cameras! Meanwhile, hair-thin silica fibers clad in lower-n glass carry terabits per second across continents via lossless TIR.',
        formula: '1 / f = (n − 1) · (1 / R₁ − 1 / R₂)',
        dimensionalOrEngineeringNote: 'Refractive index n = c/v is dimensionless (m/s ÷ m/s): air ≈ 1.0003, water ≈ 1.33, crown glass ≈ 1.52, diamond ≈ 2.42.',
      },
    },
    yourTurn: {
      title: 'Light Speed Inside Optical Glass',
      prompt: 'Vacuum light speed is `c = 3.0 × 10⁸ m/s` (`300,000 km/s`). How fast does a laser pulse travel inside glass with refractive index `n = 1.5`, expressed in **thousands of km/s** (e.g., enter `300` for `300,000 km/s`)?',
      mathInput: {
        prompt: 'Enter speed in glass (in thousands of km/s):',
        correctAnswer: 200,
        acceptedAnswers: ['200', '200.0'],
        tolerance: 1,
        unit: '×10³ km/s',
        hint: 'Divide vacuum speed 300 (thousand km/s) by refractive index n = 1.5.',
        explanation: 'Exact! v = c / n = 300,000 km/s ÷ 1.5 = 200,000 km/s (two-thirds of vacuum light speed!).',
        misconceptions: [
          {
            value: '450',
            feedback: 'Nothing outruns vacuum light speed c! Divide 300 by 1.5 instead of multiplying.',
          },
        ],
      },
    },
    applyIt: {
      title: 'When Can Total Internal Reflection Happen?',
      prompt: 'An optical engineer designs a laser waveguide to trap light by Total Internal Reflection (`100%` bounce with zero mirror coating).',
      quizPrompt: 'Which two conditions are BOTH required to achieve Total Internal Reflection?',
      options: [
        {
          id: 'a',
          label: 'Light travels from low n (air) into high n (glass) at θ₁ = 0°',
          isCorrect: false,
          feedback: 'Entering higher n bends rays toward the normal, so θ₂ is always smaller than 90°—light always enters!',
        },
        {
          id: 'b',
          label: 'Light travels from low n (air) into high n (diamond) past 45°',
          isCorrect: false,
          feedback: 'TIR never happens going from low index into high index; diamond traps light only when rays try to EXIT diamond back into air!',
        },
        {
          id: 'c',
          label: 'Light travels from high n into low n strictly below the critical angle (θ₁ < θ_c)',
          isCorrect: false,
          feedback: 'Below θ_c, most of the beam refracts out into the second medium instead of reflecting 100% internally.',
        },
        {
          id: 'd',
          label: 'Light travels from higher n₁ toward lower n₂ at an incident angle greater than θ_c = arcsin(n₂/n₁)',
          isCorrect: true,
          feedback: 'Spot on! Only moving from slower high-n core toward faster low-n cladding above θ_c forces 100% Total Internal Reflection!',
        },
      ],
    },
  }),

  // P5.8 — Dispersion, EM Spectrum & Photons (Quiz correct: a)
  buildPhysicsCourseLesson({
    id: 'phys-c-5-8',
    unitId: 'phys-m5',
    courseCode: 'P5.8',
    title: 'Dispersion, the EM Spectrum & Photon Energy',
    subtitle: 'Why glass prisms split sunlight into rainbows—and why UV sunburns skin while bright red light cannot.',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'P5-EMSpectrum',
    prerequisiteIds: ['phys-c-5-7'],
    prerequisites: ['Snell’s Law refraction and wave equation (c = fλ)'],
    centralQuestion: 'How are radio waves, visible colors, and X-rays all one phenomenon—yet interact with matter so differently?',
    interactionSummary: 'Test slight refractive-index shifts in the Optics Lab to model chromatic dispersion, then link frequency f to photon energy E = hf.',
    observableOutcome: 'Explain prism rainbows via dispersion n(λ), order the electromagnetic spectrum, and apply E = hf = hc/λ.',
    buildDiscover: {
      title: 'Why Violet Bends More Sharply Than Red',
      prompt: 'In glass, short-wavelength violet (`400 nm`, `n ≈ 1.53`) slows slightly more than red (`700 nm`, `n ≈ 1.51`). Nudge index `n₂` in the {{term:interference-optics|Optics}} Lab to see how tiny index differences fan white sunlight into a spectrum!',
      widget: {
        type: 'physics-wave-optics',
        mode: 'reflection-refraction',
        initialAngleDeg: 55,
      },
      insightCallout: 'Isaac Newton proved prisms don’t stain white light—they separate colors that were already traveling together!',
    },
    whyItWorks: {
      title: 'One Electromagnetic Family, Quantized in Photons',
      prompt: 'From **Radio → Microwave → Infrared → Visible (`400–700 nm`) → UV → X-ray → Gamma**, every {{term:electromagnetism|electromagnetic}} wave zips through vacuum at `c = 3.0 × 10⁸ m/s`. Yet light arrives in discrete {{term:quantum-spectra|photon}} packets `E = hf`: one UV photon packs enough energy to snap a DNA bond while millions of red photons cannot!',
      equation: 'c = f · λ = 3.0 × 10⁸ m/s   |   E_photon = h · f = h · c / λ',
      equationCaption: 'Vacuum light speed and Planck–Einstein photon energy (h ≈ 6.63 × 10⁻³⁴ J·s)',
      workedExample: {
        title: 'Frequency of 500 nm Cyan-Green Sunlight',
        problem: 'Sunlight peaks near λ = 500 nm (5.0 × 10⁻⁷ m). Find its oscillation frequency f and single-photon energy.',
        steps: [
          {
            expression: 'f = (3.0 × 10⁸ m/s) / (5.0 × 10⁻⁷ m) = 6.0 × 10¹⁴ Hz',
            explanation: '600 trillion electromagnetic cycles strike your eye each second.',
          },
          {
            expression: 'E = (6.63 × 10⁻³⁴ J·s)(6.0 × 10¹⁴ s⁻¹) ≈ 4.0 × 10⁻¹⁹ J (≈ 2.5 eV)',
            explanation: 'Just right to trigger retinal cone cells without damaging tissue!',
          },
        ],
        takeaway: 'Shorter wavelength λ ALWAYS means higher frequency f and higher energy per photon!',
      },
      goDeeper: {
        title: 'Einstein’s Photoelectric Effect & Wave–Particle Duality',
        body: 'Classical wave theory predicted bright dim-red light should eventually knock electrons off metal, yet experiments showed zero electrons below a threshold frequency f₀ regardless of brightness! Einstein explained why in 1905: one electron absorbs one photon (K_max = hf − Φ), launching quantum mechanics.',
        formula: 'K_max = h · f − Φ_work   (1 eV = 1.602 × 10⁻¹⁹ J)',
        dimensionalOrEngineeringNote: 'Planck’s constant h has units Joule-seconds (kg·m²/s)—the exact same dimensions as angular momentum!',
      },
    },
    yourTurn: {
      title: 'Find FM Radio Wavelength',
      prompt: 'An FM station broadcasts electromagnetic waves at `f = 100 MHz` (`1.0 × 10⁸ Hz`) traveling at `c = 3.0 × 10⁸ m/s`. What is the **wavelength `λ`** of each radio wave in **meters (`m`)**?',
      mathInput: {
        prompt: 'Enter FM radio wavelength λ in meters:',
        correctAnswer: 3,
        acceptedAnswers: ['3', '3.0'],
        tolerance: 0.05,
        unit: 'm',
        hint: 'Divide c = 3.0 × 10⁸ m/s by f = 1.0 × 10⁸ Hz.',
        explanation: 'Spot on! λ = (3.0 × 10⁸) / (1.0 × 10⁸) = 3.0 m—which is why car FM antennas are roughly a quarter-wavelength (~0.75 m) long!',
        misconceptions: [
          {
            value: '0.33',
            feedback: 'Flip the fraction: λ = c / f = 3 / 1 = 3.0 m, not f / c.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Compare X-Rays and Radio Waves in Space',
      prompt: 'A supernova blast emits a burst of **radio waves** and **X-rays** simultaneously across empty interstellar vacuum.',
      quizPrompt: 'How do the vacuum speeds and photon energies of the X-rays and radio waves compare?',
      options: [
        {
          id: 'a',
          label: 'Both travel at the exact same speed c, while each X-ray photon carries millions of times more energy than a radio photon',
          isCorrect: true,
          feedback: 'Exact! Vacuum speed c is identical across the entire EM spectrum, while E = hf gives high-frequency X-rays vastly greater photon energy!',
        },
        {
          id: 'b',
          label: 'X-rays arrive years earlier because higher-energy photons travel faster than c in vacuum',
          isCorrect: false,
          feedback: 'Every massless photon—from radio to gamma—travels through vacuum at the exact universal speed limit c.',
        },
        {
          id: 'c',
          label: 'Radio waves have shorter wavelengths and higher photon energy than X-rays',
          isCorrect: false,
          feedback: 'Radio waves are meters to kilometers long (lowest photon energy), whereas X-rays are atom-scale (~0.1 nm).',
        },
        {
          id: 'd',
          label: 'Radio waves require air to travel, whereas X-rays can cross vacuum',
          isCorrect: false,
          feedback: 'Sound requires matter, whereas ALL electromagnetic waves (including radio from Mars rovers!) travel freely across vacuum.',
        },
      ],
    },
  }),
];
