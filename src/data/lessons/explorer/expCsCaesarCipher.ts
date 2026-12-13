import type { Lesson } from '../../../types/curriculum';

export const expCsCaesarCipherLesson: Lesson = {
  id: 'exp-cs-caesar-cipher',
  subjectId: 'cs',
  unitId: 'cs-m2',
  track: 'course',
  courseCode: 'CS2.3',
  badgeLabel: 'CS2.3 · Cipher Wheel Lab',
  centralQuestion:
    'How does shifting every letter by a secret key scramble a message—and why can pattern recognition break all 25 Caesar shifts in seconds?',
  interactionSummary:
    'Spin the interactive Caesar cipher wheel to decode an intercepted message using short-word clues and modular wrap-around.',
  observableOutcome:
    'Encrypt and decrypt messages with modular alphabet shifts and explain why a 25-key shift cipher falls quickly to brute force and letter-frequency patterns.',
  prerequisiteIds: ['cs-m2-2'],
  title: 'Crack the Caesar Cipher',
  subtitle: 'Turn an ancient Roman spy wheel to unscramble a secret message using pattern recognition.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: 'CSTA 2-NI-06 · Cybersecurity, Ciphers & Keyspace',
  prerequisites: ['CS2.2 Text & Color Encoding (ASCII, UTF-8 & RGB)'],
  learningObjectives: [
    'Explain how encryption uses a shared shift key to scramble and restore text.',
    'Use short-word clues and letter frequencies to crack a Caesar shift cipher.',
    'Explain why 25 possible keys cannot stop a computer or frequency analyst.',
  ],
  steps: [
    {
      id: 'exp-cs-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Secret Letter Shifts',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Every time you send a private message or sign into an account, {{term:encryption|encryption}} scrambles your words so eavesdroppers on the Wi-Fi network only see gibberish.',
        basicPrinciple:
          'One of history’s earliest {{term:cipher|ciphers}} was used by Julius Caesar to message his field generals: shift every letter forward around the alphabet by a {{term:key-shift|secret key}} number, wrapping around from Z back to A.',
        diagramId: 'exp-caesar-cipher',
        diagramCaption:
          'Shifting C-A-T forward by +3 produces F-D-W; shifting backward by −3 restores C-A-T.',
      },
    },
    {
      id: 'exp-cs-s1',
      phase: 'Playable Mission Toy',
      title: 'Crack the Intercepted Spy Message',
      prompt:
        'A courier dropped the scrambled note `TLLA HA AOL ZLJYLA SHI`! Spin the {{term:cipher|cipher}} wheel with `+` and `−` until English words snap into focus. Notice how the 3-letter word `AOL` gives you a huge {{term:frequency-analysis|pattern clue}}.',
      widget: {
        type: 'caesar-cipher',
        ciphertext: 'TLLA HA AOL ZLJYLA SHI',
        targetShift: 7,
        expectedPlaintext: 'MEET AT THE SECRET LAB',
        promptHint:
          'Spy Clue: Look at the 3-letter word "AOL" — spin the wheel until it turns into "THE"!',
      },
      insightCallout:
        'Because every letter moves together on one rigid wheel, uncovering the shift for a single common word unlocks the entire message at once.',
    },
    {
      id: 'exp-cs-s2',
      phase: 'The "Aha!" Reveal',
      title: 'Wrap-Around Arithmetic & Why 25 Keys Are Too Few',
      prompt:
        'Numbering `A = 0, B = 1, …, Z = 25` turns the alphabet into a 26-hour clock. Encryption adds the {{term:key-shift|key shift}} and wraps around at 26; decryption subtracts the exact same key:',
      formulaReveal: {
        equation: 'Plain = (Cipher − Key) mod 26',
        caption: 'Wrap-around modulo 26 loops smoothly past A (0) back to Z (25) with only 25 non-trivial shift keys.',
      },
      workedExample: {
        title: 'Cracking "AOL" Using Alphabet Positions (0 to 25)',
        problem:
          'We suspect the scrambled 3-letter word "AOL" (`A = 0, O = 14, L = 11`) hides the common English word "THE" (`T = 19, H = 7, E = 4`). Find the secret shift key `k`.',
        steps: [
          {
            expression: 'Compare H (7) → O (14):   14 − 7 = +7',
            explanation: 'Moving from H to O shifts forward by 7 positions along the alphabet.',
          },
          {
            expression: 'Check E (4) + 7 = 11 (L) ✓   and   (T = 19 + 7) mod 26 = 26 mod 26 = 0 (A) ✓',
            explanation: 'All three letters share the exact same +7 shift, wrapping T (19) cleanly past Z (25) to A (0).',
          },
        ],
        takeaway:
          'When every letter uses the same shift, word lengths, doubled letters ("LL" in TLLA → "EE" in MEET), and common words expose the key immediately.',
      },
      professorNote: {
        title: 'Al-Kindi’s 9th-Century Breakthrough: Cracking Codes with Letter Counts',
        formula: 'Non-trivial Caesar keys = 25     vs.     English letter "E" frequency ≈ 12.7%',
        body: 'In 850 CE in Baghdad, the polymath Al-Kindi wrote the world’s oldest surviving guide to codebreaking after realizing that every language has a fingerprint: in English, "E" (~12.7%) and "T" (~9.1%) appear far more often than "Q" or "Z". Even if you swap letters with a scrambled alphabet table instead of a wheel, counting which ciphertext symbol appears most often reveals "E" without testing keys one by one!',
        dimensionalOrEngineeringNote:
          'Security lesson: Never confuse an unfamiliar-looking scramble with real security—a modern phone tests all 25 Caesar shifts in under a microsecond.',
      },
    },
    {
      id: 'exp-cs-s3',
      phase: 'Your Turn',
      title: 'Count the Entire Caesar Keyspace',
      prompt:
        'Shift `0` leaves every letter unchanged (`CAT → CAT`), and shift `26` wraps all the way back to `0` again. How many **genuinely secret** shift keys exist on the 26-letter English alphabet?',
      mathInput: {
        prompt: 'Enter the number of non-zero Caesar shift keys (1 through 25):',
        placeholder: 'e.g. 25',
        acceptedAnswers: ['25'],
        hint: 'Count shifts 1, 2, 3, …, up to 25 (since shift 26 lands right back on shift 0).',
        misconceptions: [
          {
            match: '26',
            feedback: 'Almost! There are 26 total positions, so 1 of them (shift 0) leaves the message completely unscrambled, leaving 25 secret shifts.',
          },
        ],
        fallbackFeedback: 'Subtract the 1 useless no-change shift (shift 0) from the 26 alphabet positions.',
        successFeedback: 'Exactly 25 secret shifts—small enough for a human to check on paper in minutes and a computer to check instantaneously!',
      },
    },
    {
      id: 'exp-cs-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Decode the Field Alert',
      prompt:
        'An expedition scout transmits the 3-letter alert `UWT` encrypted with a forward Caesar shift of `+5` (`A → F`). What word did the scout actually send?',
      quiz: {
        prompt: 'Shift each letter of U-W-T backward by 5 steps:',
        allowRetry: true,
        options: [
          {
            id: 'pro',
            label: 'PRO',
            isCorrect: true,
            feedback:
              'Spot on! Shifting backward by 5 turns U(20) → P(15), W(22) → R(17), and T(19) → O(14), spelling PRO.',
          },
          {
            id: 'zby',
            label: 'ZBY',
            isCorrect: false,
            feedback:
              'Careful—ZBY comes from shifting FORWARD by +5 again instead of reversing the cipher backward by −5!',
          },
          {
            id: 'spy',
            label: 'SPY',
            isCorrect: false,
            feedback:
              'Good spy instinct, but count 5 letters backward from U: T (1), S (2), R (3), Q (4), P (5)—so the first letter must be P.',
          },
          {
            id: 'run',
            label: 'RUN',
            isCorrect: false,
            feedback:
              'Check the shift distance: U to R is only 3 steps back, whereas the scout used a key shift of 5.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'cs',
      targetConcept: 'Keyspace & Public-Key Cryptography',
      bridgeTitle: 'Next: How Do Strangers Share Secrets Across the Open Internet?',
      explanation:
        'See how 256-bit exponential keyspaces and public-key math solve the two fatal flaws of Caesar’s wheel.',
      targetLessonId: 'cs-m2-4',
    },
    {
      targetSubjectId: 'math',
      targetConcept: 'Exponential Keyspace Growth',
      bridgeTitle: 'Why 256 Doublings Defeat Supercomputers',
      explanation:
        'Each extra bit in a cryptographic key doubles the search space—the exact exponential doubling behind 42 paper folds.',
      targetLessonId: 'exp-math-paper-fold',
    },
  ],
};
