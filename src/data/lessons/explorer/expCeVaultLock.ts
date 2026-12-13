import type { Lesson } from '../../../types/curriculum';

export const expCeVaultLockLesson: Lesson = {
  id: 'exp-ce-vault-lock',
  subjectId: 'ce',
  unitId: 'ce-m2',
  track: 'course',
  badgeLabel: 'CE2.3 · Explorer Lab',
  courseCode: 'CE2.3',
  centralQuestion:
    'How can three simple switches wired through AND, OR, and NOT gates guarantee a museum vault unlocks only under one exact safety condition?',
  observableOutcome:
    'Combining AND, OR, and NOT gates translates multi-rule security requirements into a deterministic hardware circuit whose behavior is proven across all 8 rows of its 3-input truth table.',
  interactionSummary:
    'Flip switches A (Keycard), B (Fingerprint), and C (Laser Alarm) on the live Vault Lock board to trace signals through AND and NOT gates until the vault opens with the alarm silent.',
  prerequisiteIds: ['ce-m2-1', 'ce-m2-2'],
  title: 'Combinational Interlocks: Build a Secret Vault Lock',
  subtitle:
    'Wire Keycard, Fingerprint, and Laser Alarm switches through AND and NOT gates to unlock the vault without tripping the alarm.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'Digital Logic · Combinational Security Gates',
  prerequisites: ['Binary 0 and 1 bits', 'Basic switch states'],
  learningObjectives: [
    'Predict outputs of AND, OR, and NOT logic gates from binary 0/1 inputs.',
    'Combine multiple gates to satisfy a compound Boolean security rule.',
    'Verify all 8 input states of a 3-input combinational interlock.',
  ],
  steps: [
    {
      id: 'exp-ce-s1',
      phase: 'Build & Discover',
      title: 'Crack the Hardware Vault Board',
      prompt:
        'A museum vault checks three hardware sensors: Keycard A, Fingerprint B, and Laser Alarm C. Tap switches A, B, and C below and follow the live wires through the {{term:and-gate|AND}} and {{term:not-gate|NOT}} gates to find the ONLY input state that turns VAULT = OPEN while keeping ALARM = OFF.',
      widget: {
        type: 'vault-lock',
        initialA: 0,
        initialB: 0,
        initialC: 1,
        promptHint: 'Mission Goal: Get VAULT = OPEN and ALARM = OFF at the same time.',
      },
      insightCallout:
        'Turning ALL switches ON (1, 1, 1) keeps the door locked because the {{term:not-gate|NOT gate}} flips Laser C = 1 into 0, vetoing the final {{term:and-gate|AND gate}}!',
    },
    {
      id: 'exp-ce-s2',
      phase: 'Why It Works',
      title: 'One Boolean Equation Controls Real Hardware',
      prompt:
        'Only A = 1, B = 1, and C = 0 opens the bolt! By writing {{term:boolean-logic|Boolean logic}} equations first and checking the 8-row {{term:truth-table|truth table}}, engineers guarantee no accidental switch combination can bypass a safety interlock.',
      formulaReveal: {
        equation: 'VaultOpen = (A · B) · (NOT C)',
        caption:
          'Both credentials must be active (A · B = 1) while the laser alarm line is quiet (C = 0 → NOT C = 1).',
      },
      workedExample: {
        title: 'Testing a Night-Guard Override Rule F = ((A · B) + D) · (NOT C)',
        problem:
          'Suppose the museum adds a Night Override switch D wired into an OR gate with (A · B), still guarded by NOT C. Does the vault open when A = 0, B = 0, C = 0, and D = 1?',
        steps: [
          {
            expression: 'Primary pair: A · B = 0 · 0 = 0',
            explanation: 'Neither keycard nor fingerprint is active, so the first AND gate outputs 0.',
          },
          {
            expression: 'Override OR stage: (A · B) + D = 0 + 1 = 1',
            explanation: 'An {{term:or-gate|OR gate}} outputs 1 whenever at least one input is 1, so D = 1 passes HIGH forward.',
          },
          {
            expression: 'Safety interlock: NOT C = NOT(0) = 1  ⇒  F = 1 · 1 = 1 (OPEN)',
            explanation: 'Because the laser beam C is undisturbed (0), NOT C is 1 and the final AND gate unlocks the vault.',
          },
        ],
        takeaway:
          'Parentheses in Boolean equations mirror exact wire connections from one gate output into the next gate input.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Sand to Thinking Silicon',
        targetSubjectId: 'bighistory',
        summary:
          'Silicon atoms forged inside dying stars are etched into microscopic logic gates today—powering Threshold 8’s computing revolution.',
      },
      professorNote: {
        title: 'Exhaustive Truth Tables & CMOS Gate Realization',
        formula: 'Rows = 2³ = 8   |   Active Row: (A, B, C) = (1, 1, 0)',
        body: 'With 3 binary sensors, there are exactly 2³ = 8 possible input combinations—small enough to inspect every single row of the truth table and prove mathematically that only row 110₂ (decimal 6) unlocks the bolt. On a silicon chip, that entire 3-input decision circuit uses fewer than 14 microscopic CMOS transistors and draws almost zero power while waiting.',
        dimensionalOrEngineeringNote:
          'Real-world timing check: The NOT gate on sensor C adds ~20 picoseconds of extra delay, so engineers synchronize mechanical switch inputs before latching critical actuators.',
      },
    },
    {
      id: 'exp-ce-s3',
      phase: 'Your Turn',
      title: 'Count the Exhaustive Security Test Cases',
      prompt:
        'Before certifying the upgraded vault controller with 4 binary switches (Keycard A, Fingerprint B, Laser C, and Night Override D), how many total rows must your {{term:truth-table|truth table}} test to cover every possible switch combination?',
      mathInput: {
        prompt: 'Enter the exact number of truth-table rows for 4 binary inputs:',
        acceptedAnswers: ['16'],
        tolerance: 0,
        unitSuffix: 'rows',
        hint: 'Each added binary switch doubles the combinations: 2⁴ = 2 × 2 × 2 × 2.',
        successFeedback:
          'Spot on! Four binary inputs produce 2⁴ = 16 distinct rows (0000₂ through 1111₂), letting a hardware test bench verify 100% of possible input states.',
        fallbackFeedback:
          'Not quite yet — each added binary switch doubles the combinations: 2⁴ = 2 × 2 × 2 × 2.',
      },
    },
    {
      id: 'exp-ce-s4',
      phase: 'Apply It',
      title: 'Diagnose the Upgraded Security Interlock',
      prompt:
        'Using the upgraded rule VaultOpen = ((A OR D) AND B) AND (NOT C), security wants Fingerprint B to ALWAYS be required even when Night Override D = 1.',
      quiz: {
        prompt: 'Under VaultOpen = ((A OR D) AND B) AND (NOT C), what happens when A = 0, D = 1, B = 0, and C = 0?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The vault opens because Night Override D = 1 bypasses everything.',
            isCorrect: false,
            feedback:
              'Look closely at the parentheses: D = 1 makes (A OR D) = 1, but that result still has to pass through AND B!',
          },
          {
            id: 'b',
            label: 'The vault stays LOCKED because Fingerprint B = 0 blocks the middle AND gate.',
            isCorrect: true,
            feedback:
              'Exact hardware trace! (0 OR 1) = 1, then 1 AND 0 = 0, so requiring B outside the OR gate enforces biometric verification even during an override.',
          },
          {
            id: 'c',
            label: 'The vault stays locked because Laser C = 0 turns NOT C into 0.',
            isCorrect: false,
            feedback:
              'Remember that NOT flips 0 into 1—so C = 0 actually gives NOT C = 1 (safe). It is B = 0 that blocks the bolt.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ee',
      targetConcept: 'Physical Voltage & Resistors',
      bridgeTitle: 'Logic 1s and 0s Are Real Electric Voltages',
      explanation:
        'Every gate output is physically a high or low voltage controlled by transistor switches and current-limiting resistors.',
      targetLessonId: 'exp-ee-led-circuit',
    },
    {
      targetSubjectId: 'ce',
      targetConcept: 'Binary Arithmetic',
      bridgeTitle: 'Next Milestone: Wire Gates Into a Calculator',
      explanation:
        'Once gates can enforce security rules, pairing XOR and AND gates lets switches add binary numbers automatically.',
      targetLessonId: 'ce-half-adder',
    },
  ],
};
