import type { Lesson } from '../../../types/curriculum';

export const expBigHistoryCosmicCalendarLesson: Lesson = {
  id: 'exp-bighistory-cosmic-calendar',
  subjectId: 'bighistory',
  unitId: 'bh-u1',
  track: 'explorer',
  courseCode: 'BH1.1',
  badgeLabel: 'Explorer Entry',
  centralQuestion:
    'If all 13.8 billion years of cosmic history were squeezed into one calendar year, when would Earth, dinosaurs, and humans show up?',
  interactionSummary:
    'Scrub across Carl Sagan’s 365-day Cosmic Calendar from January 1 (Big Bang) to December 31 (Today) and calculate how many human years pack into a single cosmic second.',
  observableOutcome:
    'Locate Earth (Sep 2), dinosaurs (Dec 25), and Homo sapiens (Dec 31 at 11:49 PM) on the Cosmic Calendar and compute deep-time ratios.',
  prerequisiteIds: [],
  title: 'The Cosmic Calendar',
  subtitle: 'Squeeze 13.8 billion years of cosmic history into a single year—and find where YOU show up.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'Big History · Unit 1 · Deep Time & Cosmic Scale',
  prerequisites: ['Months of the Year'],
  learningObjectives: [
    'Compress 13.8 billion years onto a 365-day Cosmic Calendar (1 day ≈ 37.8 million years).',
    'Locate key cosmic thresholds: Big Bang (Jan 1), Earth (Sep 2), Dinosaurs (Dec 25), Humans (Dec 31).',
    'Appreciate how recent human civilization is within deep cosmic time.',
  ],
  steps: [
    {
      id: 'exp-bh-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Shrinking 13.8 Billion Years',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Human brains can easily picture one calendar year—so astronomer Carl Sagan squeezed the entire 13.8-billion-year universe into January 1 through December 31!',
        basicPrinciple:
          'On this {{term:cosmic-calendar|Cosmic Calendar}}, every single day represents 37.8 million years of {{term:deep-time|deep time}}. Watching where Earth, dinosaurs, and {{term:homo-sapiens|Homo sapiens}} land reveals just how young humanity really is.',
        diagramId: 'exp-cosmic-calendar',
        diagramCaption:
          'Two-thirds of the entire Cosmic Year pass before Earth is even born on September 2!',
      },
    },
    {
      id: 'exp-bh-s1',
      phase: 'Predict First',
      title: 'When Do Humans Show Up on the Calendar?',
      prompt:
        'If the Big Bang happens at midnight on January 1 and right now is midnight at the end of December 31, when do the first modern humans (Homo sapiens) appear?',
      quiz: {
        prompt: 'Take your best guess before scrubbing the calendar:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Sometime in October or November',
            isCorrect: false,
            feedback:
              'Way too early! In October, Earth only had single-celled ocean microbes—not even jellyfish or trees yet!',
          },
          {
            id: 'b',
            label: 'Around December 15',
            isCorrect: false,
            feedback:
              'Even December 15 is 600 million years ago—still before dinosaurs, flowers, or land animals!',
          },
          {
            id: 'c',
            label: 'On December 31 at ~11:49 PM—roughly 11 minutes before midnight!',
            isCorrect: true,
            feedback:
              'Mind-blowing, right?! Because 1 Cosmic Minute equals 26,256 years, all ~300,000 years of Homo sapiens fit into the final ~11.4 minutes of New Year’s Eve—and all of recorded history (~5,500 years) fits in the last ~13 seconds!',
          },
        ],
      },
    },
    {
      id: 'exp-bh-s2',
      phase: 'Build & Discover',
      title: 'Scrub Through 13.8 Billion Years',
      prompt:
        'Slide or tap the months from January 1 to December 31, then jump straight to Sep 2, Dec 25, and Dec 31 to feel the true scale of deep time.',
      widget: {
        type: 'cosmic-calendar',
        initialDayOfYear: 1,
        promptHint:
          'Notice how empty January–August look before Earth forms—and how packed the final week of December is!',
      },
    },
    {
      id: 'exp-bh-s3',
      phase: 'Why It Works',
      title: 'Every Second Holds Centuries of History',
      prompt:
        'Because 13.8 billion years squeeze into 365 days, each Cosmic Second equals 438 real years! Dinosaurs ruled from Dec 25 until a {{term:extinction-event|mass extinction}} asteroid hit on Dec 30—opening the door for mammals and {{term:homo-sapiens|Homo sapiens}}.',
      formulaReveal: {
        equation: '1 Cosmic Day ≈ 37.8M yrs · 1 Cosmic Second ≈ 438 yrs',
        caption: 'The entire history of science, electricity, computers, and spaceflight unfolds in the very last 1 second of the {{term:cosmic-calendar|Cosmic Calendar}}.',
      },
      workedExample: {
        title: 'Worked Example: Placing Homo sapiens (~300,000 yr) on December 31',
        problem: 'Using a 13.8-billion-year universe mapped evenly onto one 365-day year (525,600 minutes; 31,536,000 seconds), calculate when Homo sapiens (~300,000 yr ago, Jebel Irhoud fossils) appears.',
        steps: [
          {
            expression: '1 Cosmic Minute = 13.8 × 10⁹ yr / 525,600 min ≈ 26,256 yr/min',
            explanation: 'Divide cosmic age by the exact number of minutes in a 365-day year.',
          },
          {
            expression: 't_sapiens = 300,000 yr / 26,256 yr/min ≈ 11.43 minutes before midnight',
            explanation: 'Subtracting 11 min 26 s from 12:00:00 AM places modern human origins at 11:48:34 PM on December 31.',
          },
          {
            expression: '1 Cosmic Second = 13.8 × 10⁹ / 31,536,000 ≈ 437.6 yr/s',
            explanation: 'All of written history (~5,500 yr) spans 5,500 / 437.6 ≈ 12.6 Cosmic Seconds!',
          },
        ],
        takeaway: 'Exact unit scaling keeps deep-time analogies quantitatively faithful—older books quoting "11:52 PM" (~8 min) used the earlier 200,000-year fossil estimate.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · All 8 Subjects in One Story',
        targetSubjectId: 'math',
        summary:
          'Physics and Chemistry built stars and planets (Jan–Sep), Biology bloomed across oceans (Sep–Dec), and Math, CS, and Engineering exploded in the final heartbeat of Dec 31!',
      },
      professorNote: {
        title: 'Why Big History Needs Both Calendars & Zoomable Scales',
        formula: 'Cosmic Age = 13.787 ± 0.020 billion yr  |  Calendar Day = (Time / 13.79 billion yr) × 365 days',
        body: 'Because the Cosmic Calendar treats every million years as the exact same width, it tells the unvarnished truth about deep time: Earth did not exist until September 2, and single-celled microbes had the planet to themselves for nearly three billion years! The flip side is that all of human history gets squished into the final seconds of December 31—which is why in the next lesson (BH1.2) we add zoomable bands to inspect human centuries clearly too.',
        dimensionalOrEngineeringNote:
          'How the dates are anchored: Earth’s birthday (4.54 billion years ago → Sep 2) and the dinosaur-ending asteroid (66 million years ago → Dec 30) come from radioactive rock clocks, while the 13.79-billion-year cosmic age comes from the Planck satellite’s map of Big Bang light.',
      },
    },
    {
      id: 'exp-bh-s3-calc',
      phase: 'Your Turn',
      title: 'Clocking Written History in Cosmic Seconds',
      prompt:
        'On the Cosmic Calendar, 1 Cosmic Second equals 438 real human years. Humans invented the earliest cuneiform writing roughly 5,256 years ago.',
      mathInput: {
        prompt: 'How many Cosmic Seconds long is 5,256 years of written history? (Compute 5256 / 438)',
        placeholder: undefined,
        acceptedAnswers: ['12', '12.0'],
        tolerance: 0.2,
        unitSuffix: 's',
        hint: 'Divide 5,256 real years by 438 years per Cosmic Second: 5256 / 438 =',
        misconceptions: [
          {
            match: '2302128',
            feedback: 'Divide instead of multiplying—each Cosmic Second packs 438 years inside it!',
          },
        ],
        successFeedback:
          'Exact! 5,256 / 438 = 12 seconds—every pyramid, empire, symphony, and computer chip fits inside the last 12 seconds of New Year’s Eve!',
        fallbackFeedback: 'Not quite yet — compute 5256 / 438 = on the calculator keypad.',
      },
    },
    {
      id: 'exp-bh-s4',
      phase: 'Apply It',
      title: 'An Entire Lifetime in Cosmic Time',
      prompt:
        'Remember: 1 Cosmic Second equals about 438 human years. Compare that scale to an entire 80-year human lifespan.',
      quiz: {
        prompt: 'Roughly how long is an entire 80-year human lifetime on the Cosmic Calendar?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'About 1 full Cosmic Day',
            isCorrect: false,
            feedback:
              'One Cosmic Day is 37.8 MILLION years—that is roughly half a million human lifetimes packed together!',
          },
          {
            id: 'b',
            label: 'Less than a fifth of a single second (~0.18 seconds—faster than a blink!)',
            isCorrect: true,
            feedback:
              'Cosmic navigator! 80 ÷ 438 ≈ 0.18 seconds—yet in that brief flash, humans learned to split atoms, decode DNA, and explore Mars!',
          },
          {
            id: 'c',
            label: 'About 10 Cosmic Minutes',
            isCorrect: false,
            feedback:
              'Ten Cosmic Minutes is more than 260,000 years—almost the entire existence of our entire species!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Zooming Across 13.8 Billion Years',
      bridgeTitle: 'Next Up: Zoom Into Nested Timescales (BH1.2)',
      explanation:
        'Use our interactive 6-band zoomable timeline to step cleanly from 13.8 billion years down to a 100-year human lifetime.',
      targetLessonId: 'bh-c-1-1',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Stellar Nucleosynthesis',
      bridgeTitle: 'How Ancient Stars Forged Your Body (BH2.1)',
      explanation:
        'Explore the flagship Big History timeline to see how dying stars forged the iron in your blood before Sep 2.',
      targetLessonId: 'bighistory-stars',
    },
    {
      targetSubjectId: 'math',
      targetConcept: 'Exponential vs. Linear Scales',
      bridgeTitle: 'Why Huge Scales Trick Human Intuition',
      explanation:
        'Whether folding paper 42 times or compressing 13.8 billion years, math gives our brains superpowers to see huge scales clearly.',
      targetLessonId: 'exp-math-paper-fold',
    },
  ],
  howWeKnow: {
    dataKind: 'reconstruction',
    dataLabel: 'Linear Scale Compression Anchored to Radiometric & Big Bang Light Ages',
    whatItEstablishes:
      'Compressing 13.79 billion years onto 365 days faithfully illustrates that two-thirds of cosmic time preceded Earth and Homo sapiens (~315,000 years ago) appeared ~11.4 minutes before New Year’s midnight.',
    datingMethod:
      'Planck 2018 {{term:cmb-radiation|Cosmic Microwave Background}} age (13.787 billion years), Patterson {{term:radiometric-dating|lead–lead meteorite dating}} of Earth (4.54 billion years ago), Chicxulub {{term:radiometric-dating|argon–argon impact dating}} (66.02 million years ago), and Jebel Irhoud {{term:luminescence-dating|thermoluminescence dating}} of heated flint (315,000 years ago).',
    whatRemainsUncertain:
      'Early human evolutionary split and exact Homo sapiens mosaic emergence dates carry roughly ±30,000-year uncertainties, shifting our species’ Cosmic Calendar arrival by roughly ±1 minute.',
    sources: [
      {
        citation: 'Planck Collaboration (2020), Planck 2018 results VI: Cosmological parameters',
        institutionOrJournal: 'Astronomy & Astrophysics 641, A6',
        url: 'https://doi.org/10.1051/0004-6361/201833910',
      },
      {
        citation: 'Hublin, J.-J. et al. (2017), New fossils from Jebel Irhoud, Morocco and the pan-African origin of Homo sapiens',
        institutionOrJournal: 'Nature 546, 289–292',
        url: 'https://doi.org/10.1038/nature22336',
      },
    ],
  },
};
