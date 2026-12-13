import type { Lesson } from '../../../types/curriculum';

export const expMathPaperFoldLesson: Lesson = {
  id: 'exp-math-paper-fold',
  subjectId: 'math',
  unitId: 'math-m5',
  track: 'course',
  courseCode: 'M5.1',
  badgeLabel: 'M5.1 · Exponential Doubling Lab',
  centralQuestion:
    'Why does repeatedly doubling a thin 0.1 mm sheet of paper rocket past Mount Everest at fold 27 and reach the Moon at fold 42?',
  interactionSummary:
    'Fold a 0.1 mm sheet from 0 to 42 times in the interactive Paper-Fold simulator and compare exponential doubling against linear stacking.',
  observableOutcome:
    'Contrast additive linear growth against multiplicative exponential growth y = y₀ · 2ⁿ and explain why the final doubling equals half the total.',
  prerequisiteIds: ['math-m4-8'],
  title: 'Can 42 Paper Folds Reach the Moon?',
  subtitle: 'Watch a tiny 0.1 mm sheet of paper double its way past Mount Everest and straight into space.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'Algebra II · Exponential Doubling y = y₀ · 2ⁿ',
  prerequisites: ['Exponents & powers of 2', 'Functions & growth'],
  learningObjectives: [
    'Contrast steady linear growth (+1) against explosive exponential doubling (×2).',
    'Calculate stack thickness using exponents: thickness = 0.1 mm × 2ⁿ.',
    'Explain why the final single doubling step covers half the entire distance.',
  ],
  steps: [
    {
      id: 'exp-math-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Adding vs. Doubling',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Imagine folding a regular sheet of notebook paper in half over and over—could a thin paper stack ever reach outer space?',
        basicPrinciple:
          'In {{term:linear-growth|linear growth}}, you add the same small amount each time. In {{term:exponential-growth|exponential growth}}, you multiply by 2 on every single fold—so an {{term:exponent|exponent}} turns tiny numbers into giant ones fast.',
        diagramId: 'exp-paper-fold',
        diagramCaption:
          'Adding +1 climbs slowly like stairs, while doubling (×2) rockets upward after just a few steps.',
      },
    },
    {
      id: 'exp-math-s1',
      phase: 'The Intuition Trap',
      title: 'Make Your Gut Guess First!',
      prompt:
        'A sheet of paper is just 0.1 mm thick. If you magically folded it in half 42 times, how tall do you think the stack would be?',
      quiz: {
        prompt: 'Trust your first instinct—how tall is 42 folds?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'About as tall as a kitchen table (~1 meter)',
            isCorrect: false,
            feedback:
              'That is the classic linear-brain trap! Adding 42 sheets gives only 4.2 mm, and even 10 folds is already 10 cm—doubling 32 more times explodes way past a table.',
          },
          {
            id: 'b',
            label: 'As tall as a 3-story house (~10 meters)',
            isCorrect: false,
            feedback:
              'Good guess, and you actually pass a house way earlier—at just 17 folds! You still have 25 more doublings left to go.',
          },
          {
            id: 'c',
            label: 'Tall enough to reach the Moon (~384,400 km)!',
            isCorrect: true,
            feedback:
              'Spot on! At 42 folds, 2⁴² ≈ 4.4 trillion layers × 0.1 mm ≈ 439,800 km—stretching right past the Moon!',
          },
          {
            id: 'd',
            label: 'About the height of Mount Everest (~8.8 km)',
            isCorrect: false,
            feedback:
              'You actually pass Mount Everest at fold 27! With 15 more doublings after Everest, the stack gets 32,768 times taller than that.',
          },
        ],
      },
    },
    {
      id: 'exp-math-s2',
      phase: 'Playable Mission Toy',
      title: 'Fold Your Way to the Moon',
      prompt:
        'Tap + or slide from 0 to 42 folds. Notice how quiet the first 10 folds look—then watch what happens after fold 27!',
      widget: {
        type: 'paper-fold',
        initialFolds: 0,
        paperThicknessMm: 0.1,
        promptHint:
          'Mission Goal: Compare Fold 41 vs. Fold 42. Notice that one single fold takes you from halfway to the Moon all the way there!',
      },
    },
    {
      id: 'exp-math-s3',
      phase: 'The "Aha!" Reveal',
      title: 'The Secret Power of Doubling',
      prompt:
        'Every single {{term:doubling-time|doubling step}} adds as much height as every previous fold combined! That is why {{term:exponential-growth|exponential growth}} always fools human intuition.',
      formulaReveal: {
        equation: 'Height = 0.1 mm × 2ⁿ',
        caption: 'At n = 42 folds, the {{term:exponent|exponent}} produces 4,398,046,511,104 layers—over 439,000 km tall.',
      },
      workedExample: {
        title: 'Worked Example: Checking Mount Everest (Fold 27) vs. the Moon (Fold 42)',
        problem: 'Using t₀ = 0.1 mm = 10⁻⁴ m, compute the exact stack height after 27 folds and after 42 folds.',
        steps: [
          {
            expression: 'n = 27:  h₂₇ = 10⁻⁴ m × 2²⁷ = 10⁻⁴ × 134,217,728 m ≈ 13.42 km',
            explanation: '2²⁷ exceeds 1.34 × 10⁸, already 1.5× taller than Mount Everest (8.85 km)!',
          },
          {
            expression: 'n = 42:  h₄₂ = 10⁻⁴ m × 2⁴² = 10⁻⁴ × 4.398 × 10¹² m ≈ 439,805 km',
            explanation: 'Because 2¹⁵ = 32,768, fifteen additional folds multiply Everest height by >32,000—passing Earth–Moon mean distance (384,400 km).',
          },
        ],
        takeaway: 'In any base-2 exponential process, 2ⁿ = 1 + 2⁰ + 2¹ + … + 2ⁿ⁻¹ + 1: the single final doubling contributes half the entire cumulative total.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Exponential Innovation',
        targetSubjectId: 'bighistory',
        summary:
          'Human {{term:collective-learning|collective learning}} and computer chip power (Moore’s Law) follow the same doubling curve—looking slow for centuries, then transforming the planet in decades.',
      },
      professorNote: {
        title: 'Britney Gallivan’s Physical Folding Theorem & Geometric Limits',
        formula: 'L_min = (π t / 6) · (2ⁿ + 4) · (2ⁿ − 1)',
        body: 'In reality, you cannot fold a real notebook sheet 42 times because each fold loses paper length to the rounded outer bend radius. High-school student Britney Gallivan derived the exact closed-form minimum strip length L_min needed to fold a sheet of thickness t in a single direction n times (and proved it experimentally by folding a 1.2 km roll of tissue paper 12 times in 2002).',
        dimensionalOrEngineeringNote:
          'Growth-law boundary: Unbounded exponential models (y = y₀ · 2ⁿ) always hit a physical conservation or resource ceiling—in real systems they transition to logistic (S-curve) saturation or hit geometric/thermodynamic limits.',
      },
    },
    {
      id: 'exp-math-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: The Return Trip Twist',
      prompt:
        'Your 42-fold paper tower just touched the Moon! Now your mission commander wants the stack to reach the Moon AND back to Earth (twice the distance).',
      quiz: {
        prompt: 'How many total folds do you need to go from Earth to the Moon AND back?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '84 folds (double the folds)',
            isCorrect: false,
            feedback:
              'Whoa—84 folds is linear thinking! Doubling the number of folds multiplies the height by 4 trillion again, shooting straight out of our solar system.',
          },
          {
            id: 'b',
            label: '43 folds (just ONE more fold!)',
            isCorrect: true,
            feedback:
              'Boss defeated! Because every single fold multiplies the entire stack by 2, adding just 1 fold (42 → 43) doubles the height for the full round trip!',
          },
          {
            id: 'c',
            label: '60 folds',
            isCorrect: false,
            feedback:
              'Way too high! Every extra fold doubles the total height—so you do not need 18 more folds just to multiply by 2.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'cs',
      targetConcept: 'Logarithmic Halving',
      bridgeTitle: 'Binary Search Runs Exponential Growth in Reverse',
      explanation:
        'Folding 42 times reaches 4 trillion layers—which means Binary Search can search 4 trillion sorted items in only 42 checks!',
      targetLessonId: 'cs-binary-search',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Deep Time & Scale',
      bridgeTitle: 'Visualizing Huge Numbers Across Space and Time',
      explanation:
        'Human brains struggle with huge scales—whether 42 paper folds or 13.8 billion years on the Cosmic Calendar.',
      targetLessonId: 'exp-bighistory-cosmic-calendar',
    },
  ],
};
