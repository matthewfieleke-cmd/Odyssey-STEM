import type { Lesson } from '../../types/curriculum';
import { buildBigHistoryLesson } from './lessonFactory';
import { expBigHistoryCosmicCalendarLesson } from '../lessons/explorer/expBigHistoryCosmicCalendar';

export const BH_MODULE_1_LESSONS: Lesson[] = [
  expBigHistoryCosmicCalendarLesson,
  buildBigHistoryLesson({
    id: 'bh-c-1-1',
    unitId: 'bh-u1',
    courseCode: 'BH1.2',
    title: 'Zooming Across 13.8 Billion Years',
    subtitle: 'Before explaining how the world you woke up in formed, learn to move cleanly between cosmic, geological, and human timescales.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 1 · Deep-Time Scales',
    centralQuestion: 'How can one timeline hold both the birth of stars and a single human lifetime without hiding either?',
    interactionSummary: 'Zoom from 13.8 billion years down to 100 years, toggle linear vs. log₁₀ scale, and place Earth’s formation before revealing the dated anchor.',
    observableOutcome: 'Place major cosmic, planetary, and human events accurately on both linear and logarithmic scales.',
    prerequisiteIds: ['exp-bighistory-cosmic-calendar'],
    prerequisites: ['BH1.1 The Cosmic Calendar'],
    learningObjectives: [
      'Compare linear and logarithmic projections across 10 orders of magnitude of time.',
      'Explain why human written history disappears on a linear cosmic axis unless you zoom in.',
      'Inspect how different eras require different physical or historical clocks.',
    ],
    investigateTitle: 'Predict First: Where Does Earth Appear on a 13.8-Billion-Year Axis?',
    investigatePrompt:
      'Slide your pin to estimate where Earth formed on the Linear (equal-years) scale and check it against the dated anchor. Then toggle Linear ↔ Log₁₀: Log₁₀ applies the exact same “Powers of Ten” idea to time instead of space—every equal notch right divides time by 10× so crowded eras spread out!',
    investigateCallout:
      'Linear = equal spaces add equal years (human history squashes onto Today). Log₁₀ = Powers of Ten in time (each step ÷10), unpacking every era across the bar.',
    investigateWidget: {
      type: 'bh-zoom-timeline',
      initialBand: 'cosmic',
      challengeEventId: 'earth-formation',
      highlightEventIds: ['recombination-cmb', 'earth-formation', 'keeling-curve-start'],
    },
    explainTitle: 'Why Big History Uses Nested Zoom Bands',
    explainPrompt:
      'Human intuition evolved for seasons and lifetimes (~100 years). Yet the hydrogen in your morning water is 13.8 billion years old, Earth’s rocks formed 4.54 billion years ago, and cities began ~5,200 years ago. Moving across scales requires both proportional comparison and zooming.',
    formulaEquation: 'Time Ratio = t_universe / t_human_history ≈ 13.8 × 10⁹ yr / 5.2 × 10³ yr ≈ 2.65 × 10⁶',
    formulaCaption: 'Cosmic history is more than 2.6 million times longer than all recorded writing—every era needs its own independent clock.',
    workedExample: {
      title: 'Worked Example: Comparing Linear Distance vs. Zoom Band Width',
      problem: 'On a 10-meter linear timeline of 13.8 billion years, how many millimeters wide is the entire ~315,000-year existence of Homo sapiens?',
      steps: [
        {
          expression: 'Fraction of cosmic time = 315,000 / 13,800,000,000 ≈ 2.28 × 10⁻⁵',
          explanation: 'Divide our species’ age by the Planck satellite’s 13.8-billion-year age of the universe.',
        },
        {
          expression: 'Width on 10,000 mm strip = 10,000 mm × 2.28 × 10⁻⁵ ≈ 0.23 mm',
          explanation: 'All of human deep time fits inside the thickness of two sheets of paper—which is why nested zoom bands are indispensable.',
        },
      ],
      takeaway: 'Linear timelines expose the vastness of pre-human time; nested zoom bands and log scales make human agency visible again.',
    },
    professorNoteTitle: 'Matching the Right Clock — & Learning Deep-Time Shorthand',
    professorNoteFormula: '1 kyr = 1 thousand yr (10³)  |  1 Myr = 1 million yr (10⁶)  |  1 Gyr = 1 billion yr (10⁹)',
    professorNoteBody:
      'No single stopwatch can measure both 13.8 billion years and 100 years! Cosmologists read the universe’s age from ancient microwave light, geologists use slow uranium-to-lead radioactive clocks in meteorites and crystals, archaeologists use Carbon-14 and trapped light in buried sand grains for human sites, and historians cross-check written records with tree rings and ice cores. Starting in Unit 3, we also use standard {{term:deep-time-units|deep-time shorthand}}: kyr (thousand years), Myr (million years), and Gyr (billion years)—adding “ago” when naming a date in the past.',
    professorNoteValidity:
      'Clock-matching rule: Always check whether a dating tool fits the event’s age—for example, Carbon-14 decays away too completely to date anything older than ~50,000 years (so it can never date dinosaurs!).',
    quizTitle: 'Check Your Scale Sense',
    quizPrompt: 'Test what zooming across scales reveals about Earth’s place in cosmic time.',
    quizQuestion: 'Roughly what fraction of cosmic history had ALREADY elapsed before Earth and our Solar System even formed?',
    quizOptions: [
      {
        id: 'a',
        label: 'About two-thirds (~67%) of cosmic history—over 9.2 billion years',
        isCorrect: true,
        feedback:
          'Exactly right! Subtracting Earth’s 4.54-billion-year age from the 13.79-billion-year cosmic age leaves ~9.25 billion years during which earlier generations of stars lived, died, and forged Earth’s heavy elements.',
      },
      {
        id: 'b',
        label: 'Almost none (~1%)—Earth formed right alongside the Big Bang',
        isCorrect: false,
        feedback:
          'Check the 13.8-billion-year timeline: Earth could not form right after the Big Bang because the early universe had no silicon, oxygen, or iron until earlier stars forged them.',
      },
      {
        id: 'c',
        label: 'About 99%—Earth appeared only a few million years before humans',
        isCorrect: false,
        feedback:
          'Earth is ~4.54 billion years old—one-third the age of the entire universe—and billions of years older than complex animals or humans.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Cross-Checked Clocks (Big Bang Light, Radiometric Rocks & Written Records)',
      whatItEstablishes:
        'Independent physical clocks—the {{term:cmb-radiation|Cosmic Microwave Background}}, meteorite {{term:radiometric-dating|uranium–lead rock clocks}}, radiocarbon, and documentary records—converge on a coherent 13.79-billion-year sequence.',
      datingMethod:
        'Planck 2018 standard Big Bang cosmology age (13.787 ± 0.020 billion years) anchored alongside {{term:radiometric-dating|uranium–lead radiometric ages}} and calibrated radiocarbon (¹⁴C) archives.',
      whatRemainsUncertain:
        'A ~5–8% discrepancy ("Hubble tension") between expansion rates inferred from early-universe {{term:cmb-radiation|Cosmic Microwave Background}} light and local supernova distance measurements remains an active frontier.',
      competingInterpretations: [
        {
          claim: 'Standard Big Bang cosmology age (~13.79 billion years) anchored by Planck microwave-sky maps',
          supportLevel: 'Strong consensus',
          evidenceSummary: 'Reproduces Cosmic Microwave Background ripples, galaxy-spacing sound waves, and early hydrogen/helium abundances simultaneously.',
        },
        {
          claim: 'Early dark energy or revised early-universe physics resolving the Hubble expansion-rate tension',
          supportLevel: 'Active debate',
          evidenceSummary: 'Explored to reconcile nearby supernova expansion measurements (~73 km/s per 3.26 million light-years) with early-sky estimates (~67.4), shifting cosmic age by a few percent at most.',
        },
      ],
      sources: [
        {
          citation: 'Planck Collaboration (2020), Planck 2018 results VI: Cosmological parameters',
          institutionOrJournal: 'Astronomy & Astrophysics 641, A6',
          url: 'https://doi.org/10.1051/0004-6361/201833910',
        },
        {
          citation: 'Patterson, C. (1956), Age of meteorites and the Earth',
          institutionOrJournal: 'Geochimica et Cosmochimica Acta 10(4), 230–237',
          url: 'https://doi.org/10.1016/0016-7037(56)90036-9',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Cosmic Calendar Compression',
        bridgeTitle: 'Compare With the 365-Day Cosmic Calendar',
        explanation: 'See how compressing 13.8 billion years into one calendar year places Earth on September 2 and humans on December 31.',
        targetLessonId: 'exp-bighistory-cosmic-calendar',
      },
      {
        targetSubjectId: 'physics',
        targetConcept: 'Measurement & Uncertainty',
        bridgeTitle: 'Every Clock Has an Uncertainty Bar',
        explanation: 'Learn how scientists report precision and error bars whenever they measure distance or time.',
        targetLessonId: 'phys-c-1-1',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-1-2',
    unitId: 'bh-u1',
    courseCode: 'BH1.3',
    title: 'Lookback Time: Why Starlight Is Ancient News',
    subtitle: 'Because light travels at a finite speed, looking deeper into space literally means looking backward in time.',
    durationMinutes: 7,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 1 · Finite Speed of Light',
    centralQuestion: 'How can telescopes act as time machines when we can never travel to distant stars?',
    interactionSummary: 'Inspect Orion stars in a deep-sky visual, test two competing hypotheses for star color and distance, and request trigonometric parallax data.',
    observableOutcome: 'Calculate lookback time from distance in light-years and separate intrinsic color from distance.',
    prerequisiteIds: ['bh-c-1-1'],
    prerequisites: ['BH1.2 Zooming Across 13.8 Billion Years'],
    learningObjectives: [
      'Use c = 299,792 km/s to translate astronomical distance into lookback time.',
      'Explain how stellar parallax measures distance without leaving Earth’s orbit.',
      'Distinguish why two bright stars in the same constellation sit at vastly different distances and eras.',
    ],
    investigateTitle: 'Inspect Orion: Are Stars in the Same Constellation Neighbors?',
    investigatePrompt:
      'Inspect the Orion field below. Betelgeuse (orange-red) and Rigel (blue-white) shine side-by-side in our sky with almost identical brightness. Choose a hypothesis first, then request distinguishing astronomical measurements.',
    investigateCallout:
      'A constellation is a 2D projection on our sky, not a 3D cluster—neighboring points of light can be separated by hundreds of light-years.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'night-sky-photo',
      specimenLabel: 'Orion Deep-Sky Field · Astrometric Investigation',
      dataKind: 'direct-measurement',
      visualCaption: 'Betelgeuse (upper left), Orion’s Belt (center), Orion Nebula (below belt), and Rigel (lower right) appear close together in 2D sky angle.',
      initialObservation:
        'Both Betelgeuse and Rigel are among the ten brightest stars in Earth’s night sky and sit inside the same constellation boundary.',
      hotspots: [
        {
          id: 'betelgeuse',
          label: 'Betelgeuse (Red Supergiant)',
          xPct: 39,
          yPct: 22,
          observation: 'Warm orange-red hue (~3,600 K surface) shining steadily at magnitude ~0.5.',
          historyHint: 'Light hitting your eye left Betelgeuse roughly 500–650 years ago—around the era of the Ming Dynasty and European Renaissance.',
        },
        {
          id: 'orion-nebula',
          label: 'Orion Nebula (M42)',
          xPct: 50,
          yPct: 71,
          observation: 'Fuzzy pink-violet cloud of ionized hydrogen gas illuminated by newborn hot stars.',
          historyHint: 'At ~1,344 light-years away, we see M42 as it looked around 680 CE—a stellar nursery forging new planetary disks.',
        },
        {
          id: 'rigel',
          label: 'Rigel (Blue Supergiant)',
          xPct: 61,
          yPct: 81,
          observation: 'Piercing blue-white star (~12,000 K surface) radiating ~120,000 times the Sun’s luminosity.',
          historyHint: 'At ~860 light-years away, Rigel’s light departed around the 1160s CE.',
        },
      ],
      hypotheses: [
        {
          id: 'same-distance',
          label: 'Hypothesis A: Same distance shell',
          summary: 'Bright stars in Orion sit at roughly the same distance from Earth, like pins on a single dome.',
        },
        {
          id: 'staggered-depths',
          label: 'Hypothesis B: Vastly different 3D depths',
          summary: 'The stars lie at widely staggered distances, so their light departed in different human centuries.',
        },
      ],
      evidenceRecords: [
        {
          id: 'apparent-brightness',
          label: 'Apparent visual magnitude catalog (naked-eye brightness)',
          sourceType: 'direct-measurement',
          summary: 'Rigel (mag +0.13) and Betelgeuse (mag +0.50) deliver nearly the same light flux to Earth.',
          finding: 'Ambiguous alone! A fainter nearby star and a vastly more luminous distant star can look equally bright.',
          discriminates: false,
        },
        {
          id: 'hipparcos-parallax',
          label: 'Satellite & Radio-Telescope Trigonometric Parallax (Hipparcos / VLBA)',
          sourceType: 'direct-measurement',
          datingMethod: 'Geometric triangle across Earth’s full 2-AU orbit around the Sun',
          summary: 'Measured angular shifts place Betelgeuse at ~548 light-years (uncertainty ~±100 light-years), Rigel at ~863 light-years, and the Orion Nebula at ~1,344 light-years.',
          finding: 'Decisive! Parallax proves Orion’s stars are staggered across nearly 1,000 light-years of depth—every photon is a time-stamped message from a different century.',
          discriminates: true,
          supportsHypothesisId: 'staggered-depths',
          refutesHypothesisId: 'same-distance',
        },
      ],
      decisiveRecordId: 'hipparcos-parallax',
    },
    explainTitle: 'Distance Divided by Light Speed Equals Lookback Time',
    explainPrompt:
      'Light crosses vacuum at exactly c = 299,792.458 km/s—fast enough to circle Earth 7.5 times per second, yet slow compared to cosmic distances. One light-year is simply the distance light travels in one Julian year (~9.46 × 10¹² km).',
    formulaEquation: 't_lookback = d / c   (1 light-year of distance = 1 year of lookback time)',
    formulaCaption: 'The farther an object lies, the older the snapshot we observe today—making deep-space astronomy a direct observational archive.',
    workedExample: {
      title: 'Worked Example: Lookback Time for the Orion Nebula vs. Andromeda Galaxy',
      problem: 'The Orion Nebula (M42) sits ~1,344 light-years away, whereas the Andromeda Galaxy (M31) sits ~2.54 million light-years away. When did the light we see tonight leave each object?',
      steps: [
        {
          expression: 'M42 lookback: t = 1,344 yr → departed ~680 CE',
          explanation: 'Those photons began their journey during the Tang Dynasty and early Umayyad Caliphate.',
        },
        {
          expression: 'Andromeda lookback: t = 2.54 × 10⁶ yr → departed ~2.54 million years ago',
          explanation: 'That starlight left Andromeda roughly when early Homo toolmakers first appeared in East Africa!',
        },
      ],
      takeaway: 'Every patch of night sky layers multiple historical epochs onto one view.',
    },
    professorNoteTitle: 'Measuring Star Distances With Your Thumb (Parallax)',
    professorNoteFormula: 'Distance (parsecs) = 1 / Parallax Angle (arcseconds)   |   1 parsec ≈ 3.26 light-years',
    professorNoteBody:
      'Hold your thumb out at arm’s length and blink one eye, then the other—your thumb appears to jump against the far wall! Astronomers do the exact same trick using Earth’s orbit: by photographing a nearby star in January and again in July (300 million km apart!), the tiny apparent shift reveals its distance directly by geometry—no guessing required.',
    professorNoteValidity:
      'Measurement honesty: Supergiant stars like Betelgeuse are so huge and bubbly that their bright center wobbles slightly, giving Betelgeuse a ~15% distance uncertainty compared to sharper stars mapped by the Gaia space telescope.',
    quizTitle: 'Apply Lookback Reasoning',
    quizPrompt: 'Suppose a distant galaxy’s light took 10 billion years to reach our telescope.',
    quizQuestion: 'What are astronomers actually seeing in that telescope image tonight?',
    quizOptions: [
      {
        id: 'a',
        label: 'How that galaxy looked 10 billion years ago, when the universe was only ~3.8 billion years old',
        isCorrect: true,
        feedback:
          'Spot on! Because light travels at a finite speed c, a 10-billion-year travel time reveals the galaxy in its youth—letting astronomers watch galaxy evolution directly across cosmic history.',
      },
      {
        id: 'b',
        label: 'How that galaxy looks right now, just dimmed by interstellar dust',
        isCorrect: false,
        feedback:
          'No signal travels instantaneously! Photons emitted today will not arrive here for billions of years; we strictly see the galaxy as it was when those photons departed.',
      },
      {
        id: 'c',
        label: 'A computer simulation—real telescopes cannot collect photons older than Earth',
        isCorrect: false,
        feedback:
          'Photons do not age or decay in empty space! Ground and space telescopes directly capture individual photons that traveled for over 13 billion years.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Astrometric Parallax & Radio Interferometry',
      whatItEstablishes:
        'Stars inside the same constellation lie at vastly different 3D distances, and the finite speed of light makes deep-sky imaging a literal archive of earlier cosmic epochs.',
      datingMethod: 'Very Long Baseline Array (VLBA) radio interferometry and European Space Agency Gaia/Hipparcos trigonometric parallax.',
      whatRemainsUncertain:
        'Betelgeuse’s exact distance (roughly 500–650 light-years) still carries ~15% uncertainty because its huge boiling surface blurs optical position measurements.',
      sources: [
        {
          citation: 'Joyce, M. et al. (2020), Standing on the Shoulders of Giants: New Mass and Distance Estimates for Betelgeuse',
          institutionOrJournal: 'The Astrophysical Journal 902(1), 63',
          url: 'https://doi.org/10.3847/1538-4357/abb8db',
        },
        {
          citation: 'Menten, K. M. et al. (2007), The distance to the Orion Nebula',
          institutionOrJournal: 'Astronomy & Astrophysics 474(2), 515–520',
          url: 'https://doi.org/10.1051/0004-6361:20078247',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Electromagnetic Waves & Light Speed',
        bridgeTitle: 'Why Light Travels at Constant Speed c',
        explanation: 'Explore wave speed, wavelength, and frequency in the Physics optics unit.',
        targetLessonId: 'phys-c-5-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-1-3',
    unitId: 'bh-u1',
    courseCode: 'BH1.4',
    title: 'Stretched Light: Redshift vs. Dusty Space',
    subtitle: 'Distant galaxies look redder than nearby ones—how did astronomers prove space is expanding instead of merely dusty?',
    durationMinutes: 8,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 1 · Cosmological Redshift',
    centralQuestion: 'How do we distinguish expanding space from interstellar dust that merely makes distant stars look redder?',
    interactionSummary: 'Compare laboratory and galaxy absorption lines, pick between two hypotheses, and request multi-line fractional wavelength shifts.',
    observableOutcome: 'Compute redshift z = Δλ / λ₀ and explain why uniform fractional line shifts rule out dust scattering.',
    prerequisiteIds: ['bh-c-1-2'],
    prerequisites: ['BH1.3 Lookback Time'],
    learningObjectives: [
      'Read atomic absorption lines as wavelength rulers rather than vague color tints.',
      'Explain why dust reddens broad color without shifting sharp spectral line wavelengths.',
      'Connect Hubble–Lemaître distance-redshift proportionality to an expanding universe.',
    ],
    investigateTitle: 'Two Explanations for Redder Galaxies',
    investigatePrompt:
      'Look at the spectrum diagram below. Distant galaxies appear shifted toward redder wavelengths. Before accepting cosmic expansion, test whether interstellar dust (which reddens sunsets on Earth!) could produce the same pattern.',
    investigateCallout:
      'Sunset dust scatters blue light away, changing overall brightness across colors—but it NEVER moves an atom’s dark absorption barcode.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'redshift-spectrum',
      specimenLabel: 'Galaxy Spectroscopy · Rest vs. Distant Absorption Lines',
      dataKind: 'direct-measurement',
      visualCaption: 'Hydrogen Balmer absorption lines (Hδ, Hγ, Hβ, Hα) shifted by the exact same fractional amount Δλ / λ₀ = +0.14.',
      initialObservation:
        'Light from distant galaxies contains more red energy relative to blue energy than nearby stars of the same type.',
      hypotheses: [
        {
          id: 'interstellar-dust',
          label: 'Hypothesis A: Intergalactic Dust Scattering',
          summary: 'Dust clouds between galaxies absorb and scatter blue light, leaving galaxies looking redder like a smoky sunset.',
        },
        {
          id: 'expanding-space',
          label: 'Hypothesis B: Metric Expansion Stretching Wavelengths',
          summary: 'Space itself expands while light travels, stretching every photon’s wavelength by the same factor (1 + z).',
        },
      ],
      evidenceRecords: [
        {
          id: 'broad-color-photo',
          label: 'Broadband Red-vs-Blue Color Filter Photometry',
          sourceType: 'direct-measurement',
          summary: 'The distant galaxy is indeed brighter through a red glass filter than through a blue glass filter.',
          finding: 'Ambiguous! Both thick dust reddening and cosmological redshift make broadband images appear redder.',
          discriminates: false,
        },
        {
          id: 'line-ratio-spectroscopy',
          label: 'High-Resolution Hydrogen & Calcium Spectral Line Shifts',
          sourceType: 'direct-measurement',
          datingMethod: 'Precision optical/infrared slit spectroscopy (Slipher, Hubble, Humason, SDSS)',
          summary: 'Every sharp absorption line (410 nm, 434 nm, 486 nm, 656 nm) shifts to longer wavelengths by the IDENTICAL fraction Δλ / λ₀ = 0.14, and supernova light curves stretch in duration by the same (1 + z) factor.',
          finding: 'Decisive! Dust scatters light selectively by wavelength and cannot displace sharp atomic absorption lines or dilate supernova decay times by (1 + z).',
          discriminates: true,
          supportsHypothesisId: 'expanding-space',
          refutesHypothesisId: 'interstellar-dust',
        },
      ],
      decisiveRecordId: 'line-ratio-spectroscopy',
    },
    explainTitle: 'The Barcode Moves Together: z = Δλ / λ₀',
    explainPrompt:
      'In 1929 Edwin Hubble combined Vesto Slipher’s spectral redshifts with Henrietta Swan Leavitt’s Cepheid distance ruler. Farther galaxies showed proportionally larger fractional line shifts—meaning space has been stretching for billions of years, so running the film backward points to a hotter, denser early state.',
    formulaEquation: '1 + z = λ_observed / λ_rest = a(t_now) / a(t_emitted)',
    formulaCaption: 'The cosmological redshift z directly measures how much the universe’s scale factor a(t) stretched since the light was emitted.',
    workedExample: {
      title: 'Worked Example: Measuring Scale-Factor Expansion From Hα',
      problem: 'A laboratory hydrogen lamp absorbs Hα at λ_rest = 656.3 nm. In a distant galaxy spectrum, the exact same Hα line appears at λ_obs = 748.2 nm. Find z and the cosmic stretch factor.',
      steps: [
        {
          expression: 'Δλ = 748.2 nm − 656.3 nm = 91.9 nm',
          explanation: 'Measure the shift of the sharp line center relative to its lab wavelength.',
        },
        {
          expression: 'z = Δλ / λ_rest = 91.9 / 656.3 ≈ 0.140   →   1 + z = 1.140',
          explanation: 'The universe has expanded by 14% in every direction since those photons left that galaxy!',
        },
      ],
      takeaway: 'Spectral lines turn starlight into a precision ruler of cosmic expansion—not just a color impression.',
    },
    professorNoteTitle: 'Cosmological Redshift vs. Tired Light & Time Dilation',
    professorNoteFormula: 'Δt_obs = (1 + z) · Δt_rest   (Type Ia Supernova Light-Curve Stretch)',
    professorNoteBody:
      'Historically, Fritz Zwicky proposed "tired light"—photons losing energy along a static path—as a rival to metric expansion. Decisive falsification came from Type Ia supernovae at high redshift: their intrinsic ~20-day rise-and-fall light curves are observed stretched by the exact factor (1 + z), directly confirming relativistic time dilation of expanding spacetime alongside Tolman surface-brightness dimming.',
    professorNoteValidity:
      'Distinction check: At small z (< 0.1), v ≈ c·z approximates a Doppler shift, but at z > 1 (e.g., JWST galaxies at z ≈ 14), cosmological redshift reflects metric scale-factor growth 1 + z = a₀/a(t), not objects flying faster than light through static space.',
    quizTitle: 'Distinguish Expansion From Dust',
    quizPrompt: 'Imagine a colleague claims a distant galaxy is merely hidden behind a thick brown dust cloud.',
    quizQuestion: 'Which measurement decisively rules out dust and confirms cosmological redshift?',
    quizOptions: [
      {
        id: 'a',
        label: 'Every sharp hydrogen and calcium absorption line shifts redward by the exact same fraction Δλ / λ₀',
        isCorrect: true,
        feedback:
          'Exactly! Dust absorbs and scatters short wavelengths (changing brightness ratios), but it cannot shift an atom’s fixed quantum absorption wavelengths or stretch a supernova’s time duration.',
      },
      {
        id: 'b',
        label: 'The galaxy looks fainter than the Moon when viewed through binoculars',
        isCorrect: false,
        feedback:
          'Faintness alone can be caused by distance, small size, or dust extinction—it cannot separate dust from stretched space.',
      },
      {
        id: 'c',
        label: 'The galaxy’s broadband red filter image has more photons than its blue filter image',
        isCorrect: false,
        feedback:
          'Broadband redness happens with both dust (like red sunsets) and redshift; only precision spectral line shifts separate the two.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Spectroscopic & Supernova Light-Curve Measurements',
      whatItEstablishes:
        'Uniform fractional shifts across atomic lines, combined with (1 + z) time dilation in distant supernovae, establish metric cosmic expansion.',
      datingMethod: 'Spectroscopic redshift + Cepheid / Type Ia supernova distance ladder.',
      whatRemainsUncertain:
        'The physical nature of dark energy driving late-time accelerated expansion (discovered in 1998) remains one of the deepest open questions in physics.',
      sources: [
        {
          citation: 'Hubble, E. (1929), A relation between distance and radial velocity among extra-galactic nebulae',
          institutionOrJournal: 'PNAS 15(3), 168–173',
          url: 'https://doi.org/10.1073/pnas.15.3.168',
        },
        {
          citation: 'Blondin, S. et al. (2008), Time Dilation in Type Ia Supernova Spectra at High Redshift',
          institutionOrJournal: 'The Astrophysical Journal 682(2), 724–736',
          url: 'https://doi.org/10.1086/589568',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Atomic Emission & Absorption Spectra',
        bridgeTitle: 'How Atoms Print Spectral Barcodes',
        explanation: 'See how quantized electron energy levels create unique spectral lines in Physics.',
        targetLessonId: 'phys-c-6-7',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-1-4',
    unitId: 'bh-u1',
    courseCode: 'BH1.5',
    badgeLabel: 'Transfer Case',
    title: 'Reading the 2.725 K Cosmic Afterglow',
    subtitle: 'Carry your evidence-testing skills to a famous 1964 puzzle: mysterious microwave static coming equally from every direction in the sky.',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'Big History · Unit 1 · Unit Transfer Case',
    centralQuestion: 'When engineers detected faint microwave noise from every direction in 1964, how did they rule out Earth, the Sun, and the Milky Way?',
    interactionSummary: 'Test local antenna interference vs. a primordial cosmic afterglow by requesting all-sky isotropy and COBE/FIRAS blackbody spectrum data.',
    observableOutcome: 'Apply hypothesis-eliminating evidence reasoning to explain why the Cosmic Microwave Background (CMB) clinched the hot Big Bang model over Steady State.',
    prerequisiteIds: ['bh-c-1-3'],
    prerequisites: ['BH1.4 Stretched Light'],
    learningObjectives: [
      'Transfer distinguishing-evidence reasoning to the discovery of the Cosmic Microwave Background (CMB).',
      'Explain why an isotropic 2.725 K Planck blackbody spectrum rules out local urban, solar, or Milky Way dust sources.',
      'Connect the 3,000 K → 2.725 K temperature drop to an expansion factor of ~1,100.',
    ],
    investigateTitle: 'Transfer Puzzle: Persistent Static in a New Jersey Horn Antenna',
    investigatePrompt:
      'In 1964, Arno Penzias and Robert Wilson heard a stubborn microwave hiss from their Holmdel horn antenna—day and night, winter and summer, even after scrubbing pigeon droppings off the dish! Pick a working hypothesis, then request the tests that settle its origin.',
    investigateCallout:
      'Notice the transfer skill: just like testing dust vs. redshift, you must ask what measurement predicts DIFFERENT outcomes under each explanation.',
    investigateWidget: {
      type: 'bh-evidence-lab',
      specimenKind: 'cmb-blackbody',
      specimenLabel: 'COBE Satellite All-Sky Microwave Spectrum (1990)',
      dataKind: 'direct-measurement',
      visualCaption: 'Measured microwave brightness across frequencies fits a 2.7255 K blackbody curve so tightly that error bars are smaller than the drawn line.',
      initialObservation:
        'A faint microwave signal equivalent to ~3 K radiates continuously into a radio antenna regardless of where it points.',
      hypotheses: [
        {
          id: 'local-or-steady',
          label: 'Hypothesis A: Local Earth / Milky Way Dust Glow',
          summary: 'The static comes from New York City radio towers, atmospheric moisture, or warm dust scattered along the Milky Way plane.',
        },
        {
          id: 'primordial-afterglow',
          label: 'Hypothesis B: Stretched Afterglow of a Hot Early Universe',
          summary: 'The microwaves are thermal light from a ~3,000 K early plasma stretched 1,100× by cosmic expansion.',
        },
      ],
      evidenceRecords: [
        {
          id: 'single-freq-check',
          label: 'Measure signal strength at one single microwave frequency (4.08 GHz)',
          sourceType: 'direct-measurement',
          summary: 'Antenna reads ~3.5 K antenna temperature at 4.08 GHz.',
          finding: 'Not enough alone! A single frequency point cannot prove whether the radiation follows a thermal blackbody curve.',
          discriminates: false,
        },
        {
          id: 'firas-blackbody-isotropy',
          label: 'All-Sky Uniformity + COBE Satellite Multi-Frequency Blackbody Spectrum',
          sourceType: 'direct-measurement',
          datingMethod: 'Cryogenic space-telescope measurements (COBE 1990, WMAP, Planck satellites)',
          summary: 'The signal is uniform across the entire sky to 1 part in 100,000 (ignoring Earth’s motion)—never peaking toward cities, the Sun, or the Milky Way plane—and matches a 2.7255 ± 0.0006 K thermal blackbody to better than 0.005%.',
          finding: 'Decisive! Neither cities, the Sun, Milky Way dust, nor Steady State starlight can produce an all-sky 2.725 K thermal blackbody—only an opaque hot early universe cooling by ~1,100× expansion can.',
          discriminates: true,
          supportsHypothesisId: 'primordial-afterglow',
          refutesHypothesisId: 'local-or-steady',
        },
      ],
      decisiveRecordId: 'firas-blackbody-isotropy',
    },
    explainTitle: 'The Most Perfect Blackbody Curve Ever Measured',
    explainPrompt:
      'Before 1965, the Steady State model (an eternal, unchanging universe creating new matter) competed seriously with the hot Big Bang model. Detecting the uniform 2.725 K {{term:cmb-radiation|Cosmic Microwave Background (CMB)}}—predicted beforehand by Gamow, Alpher, Herman, and Dicke—decisively settled the debate.',
    formulaEquation: 'T_now = T_recombination / (1 + z)  ≈  3,000 K / 1,100  ≈  2.725 K',
    formulaCaption: 'As space expanded 1,100-fold since neutral atoms formed at ~380,000 years, visible/infrared plasma glow cooled smoothly into microwaves.',
    workedExample: {
      title: 'Worked Example: Inferring the Early Universe’s Expansion Factor From Afterglow Temperature',
      problem: 'Neutral hydrogen becomes transparent to light at T_rec ≈ 3,000 K. Today the COBE satellite measures the Cosmic Microwave Background at T_CMB = 2.725 K. By what factor has space stretched since Recombination?',
      steps: [
        {
          expression: '1 + z = T_rec / T_CMB = 3,000 K / 2.725 K ≈ 1,101',
          explanation: 'Photon wavelengths stretch linearly with scale factor a(t), so blackbody temperature drops inversely with (1 + z).',
        },
        {
          expression: 'Volume expansion = (1,101)³ ≈ 1.33 × 10⁹',
          explanation: 'Every cubic meter of Recombination plasma has expanded into over a billion cubic meters of space today!',
        },
      ],
      takeaway: 'A single precision temperature curve links today’s cold sky directly to a glowing 3,000 K cosmic fog.',
    },
    professorNoteTitle: 'Why an Eternal Unchanging Universe Couldn’t Fake This Glow',
    professorNoteFormula: 'COBE Precision: Matches a 2.7255 K thermal curve to better than 0.005% across the whole sky',
    professorNoteBody:
      'Before 1965, many scientists favored the "Steady State" theory—an eternal universe with no hot beginning. Trying to explain the microwave glow with warm cosmic dust failed because dust leaves lumpy, imperfect color curves concentrated near galaxies. Instead, the COBE satellite measured the cleanest, smoothest heat curve ever recorded in nature—proving the entire universe once glowed evenly like the inside of a hot oven.',
    professorNoteValidity:
      'Sky-cleaning step: Our own Milky Way galaxy DOES glow faintly in microwaves along its dusty band, so space telescopes scan multiple frequencies to cleanly subtract our galaxy and reveal the ancient background behind it.',
    quizTitle: 'Transfer Check: Eliminating Local Explanations',
    quizPrompt: 'Suppose a researcher suggests the 2.725 K signal is emitted by warm dust in our own Solar System’s asteroid belt.',
    quizQuestion: 'Which observation immediately refutes the asteroid-belt explanation?',
    quizOptions: [
      {
        id: 'a',
        label: 'The 2.725 K signal is equally bright in EVERY direction on the sky—not concentrated along the flat plane of the planets',
        isCorrect: true,
        feedback:
          'Exactly right! Dust in the asteroid belt or Milky Way sits in a flat disk and would appear bright along that band, whereas the Cosmic Microwave Background (CMB) is uniform across the whole sky to 1 part in 100,000.',
      },
      {
        id: 'b',
        label: 'Microwaves cannot travel through Earth’s atmosphere at all',
        isCorrect: false,
        feedback:
          'Actually, Penzias and Wilson first detected the Cosmic Microwave Background from the ground in New Jersey—many microwave wavelengths pass readily through clear air.',
      },
      {
        id: 'c',
        label: 'Asteroids are completely invisible at infrared and microwave wavelengths',
        isCorrect: false,
        feedback:
          'Asteroids do radiate thermally in the infrared and submillimeter—they just sit along the ecliptic plane and are far warmer (~150–250 K) than 2.725 K.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Cryogenic Satellite & Ground Radiometry',
      whatItEstablishes:
        'A uniform 2.7255 K thermal {{term:cmb-radiation|Cosmic Microwave Background}} fills the cosmos, proving the universe emerged from a hot, dense, opaque early plasma.',
      datingMethod:
        'Neutral-atom formation (recombination, ~380,000 years after the Big Bang) fixed by atomic cooling physics and the standard Big Bang expansion model.',
      whatRemainsUncertain:
        'Faint swirling polarization patterns from primordial gravitational waves (which would directly test cosmic inflation during the first 10⁻³² seconds) have not yet been detected.',
      sources: [
        {
          citation: 'Penzias, A. A. & Wilson, R. W. (1965), A Measurement of Excess Antenna Temperature at 4080 Mc/s',
          institutionOrJournal: 'The Astrophysical Journal 142, 419–421',
          url: 'https://doi.org/10.1086/148307',
        },
        {
          citation: 'Fixsen, D. J. (2009), The Temperature of the Cosmic Microwave Background',
          institutionOrJournal: 'The Astrophysical Journal 707(2), 916–920',
          url: 'https://doi.org/10.1088/0004-637X/707/2/916',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Thermal Radiation & Blackbody Curves',
        bridgeTitle: 'Temperature Sets Peak Wavelength',
        explanation: 'Review how glowing objects shift wavelength with temperature in Physics.',
        targetLessonId: 'phys-c-4-5',
      },
    ],
  }),

  buildBigHistoryLesson({
    id: 'bh-c-1-5',
    unitId: 'bh-u1',
    courseCode: 'BH1.6',
    badgeLabel: 'Notice From Home',
    title: 'Reading a Patch of Night Sky',
    subtitle: 'Step outside tonight (or explore the specimen right here) and learn what star colors, nebulae, and dark sky tell you.',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'Big History · Unit 1 · Everyday Noticing',
    centralQuestion: 'What cosmic evidence is already visible to your unaided eyes in a single patch of winter night sky?',
    interactionSummary: 'Click 5 clues across the Orion deep-sky photograph to connect star color, lookback time, star-forming gas, and the dark night sky.',
    observableOutcome: 'Identify temperature differences, lookback depths, and Olbers’ dark-sky clue in any clear night sky.',
    prerequisiteIds: ['bh-c-1-4'],
    prerequisites: ['BH1.5 Reading the 2.725 K Afterglow'],
    learningObjectives: [
      'Read star colors directly as surface temperature indicators (cool red vs. hot blue-white).',
      'Recognize why a dark night sky itself is evidence for a finite-age, expanding cosmos.',
      'Spot a naked-eye star-forming nursery (Orion Nebula) and link it to Earth’s own birth.',
    ],
    investigateTitle: 'Explore Five Clues Hidden in One Constellation',
    investigatePrompt:
      'Click every numbered marker on this Orion sky field. Notice how a single glance upward combines stellar surface physics, centuries of lookback time, active star birth, and cosmological expansion.',
    investigateCallout:
      'Even the DARKNESS between the stars is evidence: in an infinitely old, static universe packed with eternal stars, every line of sight would end on a blazing star surface!',
    investigateWidget: {
      type: 'bh-notice-specimen',
      specimenKind: 'night-sky-photo',
      objectTitle: 'A Patch of Night Sky (Orion)',
      dataKind: 'direct-measurement',
      specimenCaption: 'Click points 1–5 to decode surface temperature, lookback time, star nurseries, and why the background sky is dark.',
      atHomePrompt:
        'Next clear evening (especially Nov–Mar in either hemisphere), find Orion’s three-star belt. Compare the warm amber glow of Betelgeuse (upper shoulder) with icy blue-white Rigel (opposite foot), then look just below the belt for the faint fuzzy smudge of the Orion Nebula.',
      clues: [
        {
          id: 'clue-betelgeuse',
          label: 'Betelgeuse (Amber-Red Shoulder)',
          xPct: 39,
          yPct: 22,
          timescale: '~550 yr lookback',
          detail: 'Cool ~3,600 K bloated red supergiant nearing the end of its fuel; its core is actively forging heavier elements.',
          evidenceToLookFor: 'Notice its distinctly warm orange tint even from city suburbs—coolest visible stars glow red-orange.',
        },
        {
          id: 'clue-belt',
          label: 'Orion’s Belt (Alnitak, Alnilam, Mintaka)',
          xPct: 50,
          yPct: 54,
          timescale: '~800–2,000 yr lookback',
          detail: 'Though aligned in a neat row on our sky, Alnilam (middle) sits nearly twice as far away as its two neighbors.',
          evidenceToLookFor: 'Remember that 2D closeness in the sky never proves 3D proximity without parallax.',
        },
        {
          id: 'clue-nebula',
          label: 'Orion Nebula (M42 Star Nursery)',
          xPct: 50,
          yPct: 71,
          timescale: '~1,344 yr lookback',
          detail: 'A giant molecular cloud actively collapsing into new stars and protoplanetary disks—much like the cloud that built our Solar System 4.6 billion years ago.',
          evidenceToLookFor: 'With binoculars or dark skies, the middle "star" of Orion’s sword looks soft and fuzzy rather than pinpoint.',
        },
        {
          id: 'clue-rigel',
          label: 'Rigel (Blue-White Foot)',
          xPct: 61,
          yPct: 81,
          timescale: '~860 yr lookback',
          detail: 'Blazing ~12,000 K blue supergiant burning through its nuclear fuel thousands of times faster than our Sun.',
          evidenceToLookFor: 'Compare Rigel’s crisp blue-white hue side-by-side with Betelgeuse’s amber tint—hotter stars peak at shorter wavelengths.',
        },
        {
          id: 'clue-dark-sky',
          label: 'The Dark Space Between Stars (Olbers’ Paradox)',
          xPct: 82,
          yPct: 34,
          timescale: '13.8-billion-year cosmic horizon',
          detail: 'Why isn’t the night sky blindingly bright? Because the universe has a finite age (~13.8 billion years) and cosmic expansion redshifts the earliest glowing plasma down into invisible microwaves!',
          evidenceToLookFor: 'Every dark patch between stars is actually bathed in 2.725 K microwave light your eyes cannot see.',
        },
      ],
    },
    explainTitle: 'How One Glance Connects Local Stars to Cosmic Expansion',
    explainPrompt:
      'You do not need a mountaintop observatory to read cosmic evidence. Color reveals temperature via Wien’s law (hotter = bluer), fuzzy nebulae reveal active star formation, and the blackness between stars echoes a finite-age expanding universe.',
    formulaEquation: 'λ_peak · T ≈ 2.898 × 10⁻³ m·K   (Wien’s Displacement Law)',
    formulaCaption: 'Doubling a star’s surface temperature halves its peak wavelength, shifting its visual color from ember-red to blue-white.',
    workedExample: {
      title: 'Worked Example: Comparing Peak Wavelengths of Betelgeuse and Rigel',
      problem: 'Using Wien’s Law, compare the peak radiation wavelength of Betelgeuse (T ≈ 3,600 K) and Rigel (T ≈ 12,000 K).',
      steps: [
        {
          expression: 'Betelgeuse: λ_peak = (2.898 × 10⁻³) / 3,600 ≈ 805 nm (near-infrared / red edge)',
          explanation: 'Because its visible tail slopes downward from red to blue, our eyes perceive warm orange-red.',
        },
        {
          expression: 'Rigel: λ_peak = (2.898 × 10⁻³) / 12,000 ≈ 242 nm (ultraviolet / blue edge)',
          explanation: 'Its visible tail slopes upward toward violet-blue, producing Rigel’s striking blue-white gleam.',
        },
      ],
      takeaway: 'Star color is a direct thermometer—even from your backyard.',
    },
    professorNoteTitle: 'Olbers’ Paradox: Why the Night Sky Is Dark',
    professorNoteFormula: 'Finite Cosmic Age (13.8 billion yr)  +  Expanding Space (Redshift)  →  Dark Night Sky',
    professorNoteBody:
      'For centuries astronomers wondered: if the universe were infinitely old and filled everywhere with eternal stars, every direction you looked would eventually hit a star’s surface—making the midnight sky as blindingly bright as the Sun! The fact that night is dark is itself cosmic proof: our universe is only 13.8 billion years old (so far-away starlight hasn’t reached us yet), and expanding space stretches the earliest glowing light into invisible microwaves.',
    professorNoteValidity:
      'Stargazing tip: Your night-vision eye cells barely detect color on dim stars, so star hues stand out most vividly on bright stars like orange Betelgeuse and blue-white Rigel—or through binoculars.',
    quizTitle: 'Field Check: Reading the Night Sky',
    quizPrompt: 'A friend notices one bright star looks distinctly orange-red while another nearby looks crisp blue-white.',
    quizQuestion: 'What is the most direct physical inference you can make from their colors alone?',
    quizOptions: [
      {
        id: 'a',
        label: 'The blue-white star has a significantly hotter surface temperature than the orange-red star',
        isCorrect: true,
        feedback:
          'Exactly! By Wien’s displacement law, hotter thermal radiators peak at shorter (bluer) wavelengths, while cooler stars (~3,000–4,000 K) peak toward the red and near-infrared.',
      },
      {
        id: 'b',
        label: 'The orange-red star must be receding faster than half the speed of light',
        isCorrect: false,
        feedback:
          'Every individual star you see with your naked eye sits inside our Milky Way moving at only tens of km/s—their colors reflect surface temperature, not huge cosmological redshift!',
      },
      {
        id: 'c',
        label: 'The two stars must be orbiting each other at the exact same distance from Earth',
        isCorrect: false,
        feedback:
          'Apparent closeness in the night sky is a 2D line-of-sight projection; trigonometric parallax is needed to measure their true 3D distances.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Direct Optical Photometry & Astrometry',
      whatItEstablishes:
        'Visible star colors map directly to photospheric temperature, M42 hosts active star/planet formation, and night-sky darkness reflects finite cosmic age plus expansion.',
      whatRemainsUncertain:
        'Precise timing of Betelgeuse’s eventual core-collapse supernova (likely within the next ~100,000 years) depends on exact interior carbon-burning stage.',
      sources: [
        {
          citation: 'Harrison, E. R. (1987), Darkness at Night: A Riddle of the Universe',
          institutionOrJournal: 'Harvard University Press',
          url: 'https://www.hup.harvard.edu/books/9780674192713',
        },
        {
          citation: 'ESA Gaia Archive — Orion OB1 & Solar Neighborhood Astrometry',
          institutionOrJournal: 'European Space Agency',
          url: 'https://gea.esac.esa.int/archive/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Forging New Elements Inside Stars',
        bridgeTitle: 'Next Unit: What Happens Inside Stars Like Betelgeuse?',
        explanation: 'Follow the carbon, oxygen, and iron being cooked inside massive stars into Earth’s rocks and your own body.',
        targetLessonId: 'bh-c-2-1',
      },
    ],
  }),
];
