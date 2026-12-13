import type { Lesson } from '../../types/curriculum';
import { expCsCaesarCipherLesson } from '../lessons/explorer/expCsCaesarCipher';
import { buildCsCourseLesson } from './lessonFactory';

/**
 * CS2: Bits, Codes, Cryptography & Boolean Logic (7 lessons: cs-m2-1, cs-m2-2, exp-cs-caesar-cipher, cs-m2-4 .. cs-m2-7)
 * Level: Curious Junior High → Early High School — tactile bits, ciphers, logic & computer arithmetic.
 */
export const CS2_BITS_CRYPTO_LOGIC_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-m2-1',
    courseCode: 'CS2.1',
    unitId: 'cs-m2',
    title: 'Binary & Place Value: Counting with Switches',
    centralQuestion:
      'How can microscopic switches that only know OFF (0) and ON (1) count as high as any decimal number in the universe?',
    interactionSummary:
      'Flip 8 interactive bit switches (`128, 64, 32, 16, 8, 4, 2, 1`) to build target numbers and watch each extra bit double capacity.',
    observableOutcome:
      'Convert between 8-bit unsigned binary and base-10 integers and compute how many distinct patterns `n` bits represent (`2ⁿ`).',
    prerequisiteIds: ['cs-m1-7'],
    prerequisites: ['CS1.7 Specifications & Invariants'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-DA-07 · Binary Place Value & Bit Capacity',
    buildDiscover: {
      title: 'Flip 8 Bit Switches to Build Target Numbers',
      prompt:
        'Everyday base-10 uses columns worth `1, 10, 100, 1000`. Inside a microchip, **{{term:binary-place-value|binary (base-2)}}** uses switches worth `1, 2, 4, 8, 16, 32, 64, 128`. Flip the switches below to build **42**—then see what happens when you turn all 8 switches ON!',
      widget: {
        type: 'cs-binary-logic',
        mode: 'bits',
        initialNumber: 13,
        targetNumber: 42,
        promptHint: 'To build 42, pick the largest power of 2 <= 42 (32), leaving 10 = 8 + 2!',
      },
      insightCallout:
        'Every single whole number from 0 to 255 has ONE unique combination of those 8 switches.',
    },
    whyItWorks: {
      title: 'Doubling Columns & Why n Bits Give 2ⁿ Patterns',
      prompt:
        'Each new bit switch you add on the left doubles the total number of ON/OFF combinations (`1 bit → 2`, `2 bits → 4`, `3 bits → 8`, …, `8 bits = 1 byte → 256`):',
      formulaReveal: {
        equation: 'n bits  →  2ⁿ patterns   (Unsigned range: 0 to 2ⁿ − 1)',
        caption: 'Because 0 uses one pattern (00000000), 8 bits cover 256 numbers from 0 through 255.',
      },
      workedExample: {
        title: 'Converting 8-Bit Binary `01001101` to Base-10 (and Back)',
        problem: 'Find the decimal value of the byte `01001101`.',
        steps: [
          {
            expression: 'Match bits to weights: 0·128 + 1·64 + 0·32 + 0·16 + 1·8 + 1·4 + 0·2 + 1·1',
            explanation: 'Write the doubling weights `128, 64, 32, 16, 8, 4, 2, 1` right above the 8 bits.',
          },
          {
            expression: '64 + 8 + 4 + 1 = 77',
            explanation: 'Notice the rightmost bit (`1`s column) is `1`—in binary, odd numbers ALWAYS end in `1` and even numbers end in `0`!',
          },
        ],
        takeaway:
          'Shifting every bit one slot left (appending `0`) multiplies a binary number by `2`—just like appending `0` in decimal multiplies by `10`!',
      },
      goDeeper: {
        title: 'Why Engineers Chose Two Voltages (0 and 1) Instead of Ten',
        formula: 'Low Voltage (~0 V) = 0     |     High Voltage (~1 V) = 1     (Huge safety margin against noise!)',
        body: 'Early 1940s computers like ENIAC actually tried representing decimal digits 0–9 using ten different electrical states, which made circuits bulky and fragile whenever temperatures or battery voltages drifted slightly. By using just two states—completely OFF vs. fully ON—billions of microscopic transistors can switch billions of times per second without misreading a `0` as a `1`!',
        dimensionalOrEngineeringNote:
          'Quick parity trick: Look only at the rightmost bit (`2⁰ = 1` column) to tell instantly whether any binary integer is odd (`1`) or even (`0`).',
      },
    },
    yourTurn: {
      title: 'Decode a 6-Bit Sensor Code',
      prompt:
        'A weather buoy sends the 6-bit binary wind reading `101010` (columns worth `32, 16, 8, 4, 2, 1` from left to right). What base-10 number did it send?',
      mathInput: {
        prompt: 'Convert binary 101010 to base-10:',
        placeholder: 'e.g. 42',
        acceptedAnswers: ['42'],
        hint: 'Add the column weights where the bit is 1: 32 + 8 + 2.',
        misconceptions: [
          {
            match: '21',
            feedback: '21 is `010101`! Notice `101010` is `010101` shifted one place left—so it is twice 21 = 42.',
          },
        ],
        fallbackFeedback: '1·32 + 0·16 + 1·8 + 0·4 + 1·2 + 0·1 = 32 + 8 + 2 = 42.',
        successFeedback: '42 on the nose! Notice how `010101` (21) shifted left by 1 bit (`101010`) doubled straight to 42.',
      },
    },
    applyIt: {
      title: 'Adding One Extra Wire',
      prompt:
        'A stadium scoreboard currently uses **10 bits** (`2¹⁰ = 1,024` patterns, scoring `0` to `1,023`). If hardware engineers add **just 1 more bit** (for 11 bits total), how many distinct patterns can it represent?',
      quiz: {
        prompt: 'How many bit patterns do 11 bits provide?',
        allowRetry: true,
        options: [
          {
            id: '2048',
            label: '2,048 patterns — every single extra bit DOUBLES the number of patterns (1,024 × 2).',
            isCorrect: true,
            feedback:
              'Exactly! The new bit can be `0` paired with all 1,024 old patterns, OR `1` paired with all 1,024 old patterns: 2 × 1,024 = 2,048.',
          },
          {
            id: '1026',
            label: '1,026 patterns — adding 1 bit adds 2 more numbers.',
            isCorrect: false,
            feedback:
              'Adding a bit multiplies possibilities by 2 rather than adding 2—exponential growth in action!',
          },
          {
            id: '1100',
            label: '1,100 patterns.',
            isCorrect: false,
            feedback:
              'Powers of 2 double at each step: 2¹⁰ = 1,024 → 2¹¹ = 2,048.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Encoding Text & Color',
        bridgeTitle: 'Next: How Do Bits Represent Letters, Emoji & Million-Color Photos?',
        explanation:
          'Numbers are just the start—shared lookup tables turn those exact same bytes into words and images.',
        targetLessonId: 'cs-m2-2',
      },
      {
        targetSubjectId: 'ce',
        targetConcept: 'Hardware Adders & Gates',
        bridgeTitle: 'Computer Engineering: Adding Bits with Physical Gates',
        explanation:
          'See how two logic gates (XOR and AND) physically add binary switches in silicon.',
        targetLessonId: 'ce-half-adder',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m2-2',
    courseCode: 'CS2.2',
    unitId: 'cs-m2',
    title: 'Encoding Text, Emoji & Color: Context Gives Bits Meaning',
    centralQuestion:
      'If memory holds only raw bytes like `01000001`, how does your screen know whether to show the number `65`, the letter `"A"`, or a shade of dark red?',
    interactionSummary:
      'Type live words into the ASCII/Byte inspector to watch every character become 8-bit binary codes and compare ASCII, UTF-8, and 24-bit RGB pixels.',
    observableOutcome:
      'Decode ASCII character bytes, explain how UTF-8 extends 7-bit ASCII to global scripts and emoji, and compute 24-bit RGB pixel storage.',
    prerequisiteIds: ['cs-m2-1'],
    prerequisites: ['CS2.1 Binary & Place Value'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-DA-07 · ASCII, UTF-8 & RGB Encoding',
    buildDiscover: {
      title: 'Inspect the Exact Bits Behind Every Character',
      prompt:
        'A byte in memory has no built-in label—**context and {{term:data-encoding|encoding standards}}** tell software how to interpret it. Type `"Hi!"` or `"AZ09"` into the inspector below and notice how uppercase `"A"` (`65`) and lowercase `"a"` (`97`) differ by just **one single bit** (`+32`)!',
      widget: {
        type: 'cs-binary-logic',
        mode: 'ascii',
        initialText: 'Aa!',
        promptHint: 'Compare "A" (01000001 = 65) and "a" (01100001 = 97) — only the 32s bit flips!',
      },
      insightCallout:
        'The exact same 3 bytes (`67, 65, 84`) spell `"CAT"` in a text editor and paint one dark slate-blue pixel `(R=67, G=65, B=84)` in a photo app!',
    },
    whyItWorks: {
      title: 'Shared Codebooks: ASCII, UTF-8 & 24-Bit RGB Pixels',
      prompt:
        'Without a shared standard, every computer manufacturer in the 1950s read someone else’s text files as garbled nonsense. Modern {{term:data-encoding|digital encoding}} relies on universal agreements:',
      formulaReveal: {
        equation: 'ASCII: 1 byte (0–127)  |  UTF-8: 1–4 bytes (150,000+ chars)  |  RGB Pixel: 3 bytes = 2²⁴ ≈ 16.7M colors',
        caption: 'UTF-8 keeps every classic English ASCII byte identical while using multi-byte sequences for Arabic, Kanji, math symbols, and emoji.',
      },
      workedExample: {
        title: 'Sizing an Uncompressed Photo & Spotting ASCII Case Math',
        problem:
          '1) What character is ASCII byte `01000011` (`67`), and what byte is lowercase `"c"`?  2) How many bytes does a `1,000 × 1,000` (1-megapixel) 24-bit RGB image use before compression?',
        steps: [
          {
            expression: 'Since `"A"` = 65: 65→A, 66→B, 67→`"C"`. Lowercase adds +32: 67 + 32 = 99 (`01100011` = `"c"`).',
            explanation: 'ASCII’s designers deliberately offset lowercase by `32 = 2⁵` so keyboards and programs could toggle case by flipping one bit!',
          },
          {
            expression: '1,000 × 1,000 pixels × 3 bytes/pixel (R, G, B) = 3,000,000 bytes ≈ 3 MB',
            explanation: 'Each pixel blends Red (`0–255`), Green (`0–255`), and Blue (`0–255`), totaling 24 bits (3 bytes) per pixel.',
          },
        ],
        takeaway:
          'Bits are pure patterns; file formats (`.txt`, `.png`, `.mp3`) are promises telling software which codebook to apply.',
      },
      goDeeper: {
        title: 'Ken Thompson & Rob Pike’s Placemat Sketch: How UTF-8 Saved the Global Web',
        formula: '0xxxxxxx = 1-byte ASCII     |     110xxxxx 10xxxxxx = 2-byte     |     11110xxx … = 4-byte Emoji',
        body: 'In September 1992, engineers Ken Thompson and Rob Pike designed UTF-8 on a diner placemat in New Jersey to solve a massive dilemma: 1-byte ASCII (`128` characters) could not write accented names, Chinese, or Hindi, yet switching every English character to 4 bytes would quadruple file sizes and break millions of existing programs. Their prefix code keeps every ASCII byte `0–127` completely unchanged (`0xxxxxxx`), while leading `1`s announce 2-, 3-, or 4-byte Unicode characters—now used by over 98% of all websites on Earth!',
        dimensionalOrEngineeringNote:
          'Mojibake ("garbled text" like `Ã©` instead of `é`) happens whenever UTF-8 multi-byte text is accidentally opened using an older 1-byte codebook.',
      },
    },
    yourTurn: {
      title: 'Compute Uncompressed RGB Pixel Bytes',
      prompt:
        'A tiny game sprite grid measures **10 pixels wide by 10 pixels tall**, and each pixel stores **24-bit RGB color** (`1 byte Red + 1 byte Green + 1 byte Blue = 3 bytes`). How many total bytes do the raw pixels occupy?',
      mathInput: {
        prompt: 'Enter total bytes for a 10 × 10 RGB sprite (3 bytes per pixel):',
        placeholder: 'e.g. 300',
        unitSuffix: 'bytes',
        acceptedAnswers: ['300'],
        hint: 'Multiply total pixels (10 × 10 = 100) by 3 bytes per pixel.',
        misconceptions: [
          {
            match: '2400',
            feedback: '2,400 is the number of BITS (100 × 24 bits)! Divide by 8 bits/byte (or multiply 100 pixels × 3 bytes) to get 300 bytes.',
          },
        ],
        fallbackFeedback: '10 × 10 = 100 pixels; 100 pixels × 3 bytes/pixel = 300 bytes.',
        successFeedback: 'Exactly 300 bytes (2,400 bits)! Formats like PNG then compress repeated color patches to shrink files even further.',
      },
    },
    applyIt: {
      title: 'Why `(255, 255, 0)` Glows Bright Yellow on Screens',
      prompt:
        'On paper, mixing red paint and green paint makes muddy brown. On a phone screen using **additive RGB light**, a pixel stores `(R = 255, G = 255, B = 0)`. What does `(255, 255, 255)` produce?',
      quiz: {
        prompt: 'In 24-bit RGB additive light encoding, what color is `(255, 255, 255)`?',
        allowRetry: true,
        options: [
          {
            id: 'white',
            label: 'Pure bright white — turning Red, Green, and Blue sub-pixels to maximum (255) combines full spectrum light, while `(0, 0, 0)` is black.',
            isCorrect: true,
            feedback:
              'Spot on! Screens emit light rather than absorbing ink, so `(0,0,0)` is all sub-pixels OFF (black) and `(255,255,255)` is full white.',
          },
          {
            id: 'black',
            label: 'Pure black — maximum ink on all three channels blocks all light.',
            isCorrect: false,
            feedback:
              'That is subtractive CMYK printing on white paper; glowing OLED/LCD screens add light from darkness (`(0,0,0)` = black).',
          },
          {
            id: 'gray',
            label: 'Middle gray.',
            isCorrect: false,
            feedback:
              'Middle gray sets all three channels to a medium value like `(128, 128, 128)`, whereas `255` is the maximum 8-bit brightness.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Caesar Cipher & Secret Shifts',
        bridgeTitle: 'Next: What If Adversaries Intercept Your Encoded Bytes?',
        explanation:
          'Once everyone shares the same alphabet codebook, anyone on the wire can read your message—unless encryption scrambles it first.',
        targetLessonId: 'exp-cs-caesar-cipher',
      },
    ],
  }),

  // CS2.3 — Merged Interactive Caesar Cipher Lab (exp-cs-caesar-cipher)
  expCsCaesarCipherLesson,

  buildCsCourseLesson({
    id: 'cs-m2-4',
    courseCode: 'CS2.4',
    unitId: 'cs-m2',
    title: 'Modern Keyspaces & Public-Key Cryptography',
    centralQuestion:
      'How can your browser and a store across the ocean agree on an unbreakable secret key when eavesdroppers can watch every single packet between you?',
    interactionSummary:
      'Step through a toy modular key-exchange simulation in Python where two strangers compute the exact same shared secret from public numbers.',
    observableOutcome:
      'Contrast 25-key Caesar shifts against `2²⁵⁶` symmetric keyspaces and explain the asymmetric lockbox / color-mixing idea behind public-key cryptography.',
    prerequisiteIds: ['exp-cs-caesar-cipher'],
    prerequisites: ['CS2.3 Crack the Caesar Cipher'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 3A-NI-06 · Keyspace Scaling & Public-Key Cryptography',
    buildDiscover: {
      title: 'Watch Two Strangers Build a Shared Secret in Plain View',
      prompt:
        'Caesar’s cipher had two flaws: only `25` keys, AND both people had to whisper the key in person first! In 1976, Diffie and Hellman discovered **{{term:public-key-crypto|public-key exchange}}** using one-way modular clock math (`pow(base, secret) % prime`). Step through the Python code below and check whether Alice and Bob arrive at the **exact same shared key** without ever sending their private secrets!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `p = 23
g = 5
alice_secret = 6
bob_secret = 15
alice_public = (g ** alice_secret) % p
bob_public = (g ** bob_secret) % p
alice_shared = (bob_public ** alice_secret) % p
bob_shared = (alice_public ** bob_secret) % p
print(alice_shared, bob_shared)`,
        pauseBeforeStep: 7,
        predictQuestion:
          '`alice_public` (`8`) and `bob_public` (`19`) crossed the public Wi-Fi openly. `alice_shared` just evaluated `(19 ** 6) % 23 = 2`. What will `bob_shared = (8 ** 15) % 23` equal?',
        predictOptions: [
          {
            id: 'same',
            label: 'Also `2`! Because `(g ** b) ** a` and `(g ** a) ** b` both equal `g ** (a * b) mod p`, they match without revealing `6` or `15`!',
            isCorrect: true,
            feedback:
              'Pure mathematical magic! With a 2,048-bit prime `p` instead of `23`, an eavesdropper seeing `g`, `p`, `alice_public`, and `bob_public` cannot solve backwards for `alice_secret` in a million years!',
          },
          {
            id: 'diff',
            label: 'A completely different number, because `8 ** 15` is not `19 ** 6`.',
            isCorrect: false,
            feedback:
              'Substitute `8 ≡ 5⁶` and `19 ≡ 5¹⁵ (mod 23)`: both sides compute `5^(6 × 15) = 5⁹⁰ mod 23 = 2`!',
          },
        ],
        promptHint: 'Step to the final print statement to watch both strangers land on secret key 2.',
      },
      insightCallout:
        'Mixing two paint colors is effortless; un-mixing green paint back into your exact secret shade of yellow is practically impossible.',
    },
    whyItWorks: {
      title: 'Exponential Keyspaces (`2²⁵⁶`) + One-Way Trapdoors',
      prompt:
        'Modern internet security (HTTPS / TLS—the padlock in your browser) combines **{{term:public-key-crypto|asymmetric public-key math}}** to shake hands with **{{term:encryption|symmetric AES-256}}** to encrypt fast:',
      formulaReveal: {
        equation: 'AES-256 Keyspace = 2²⁵⁶ ≈ 1.16 × 10⁷⁷ keys   |   (gᵃ mod p)ᵇ ≡ (gᵇ mod p)ᵃ ≡ gᵃᵇ (mod p)',
        caption: 'Adding 1 bit to a key makes an attacker work 2× harder while barely slowing down the legitimate user.',
      },
      workedExample: {
        title: 'Why Brute-Forcing a 128-Bit or 256-Bit Key Is Physically Impossible',
        problem:
          'Suppose a futuristic planet-sized supercomputer tests `10¹⁸` (one quintillion) keys **every single second**. Can it brute-force a **128-bit** key (`2¹²⁸ ≈ 3.4 × 10³⁸` keys)?',
        steps: [
          {
            expression: 'Seconds needed: (3.4 × 10³⁸ keys) / (10¹⁸ keys/s) = 3.4 × 10²⁰ seconds',
            explanation: 'Convert seconds to years (`1 year ≈ 3.15 × 10⁷ seconds`).',
          },
          {
            expression: '(3.4 × 10²⁰) / (3.15 × 10⁷) ≈ 1.08 × 10¹³ years ≈ 780× the age of the universe!',
            explanation: 'And a 256-bit key is `2¹²⁸` times larger STILL—comparable to the number of atoms in the observable universe!',
          },
        ],
        takeaway:
          'Real attackers never guess 256-bit keys; they attack weak human passwords (`"password123"`), phishing links, or buggy implementations.',
      },
      goDeeper: {
        title: 'Kerckhoffs’s Principle: Why Secret Algorithms Fail and Open Math Wins',
        formula: 'Security Must Depend ONLY on the Key K — Never on Keeping the Algorithm Secret',
        body: 'In 1883, Dutch cryptographer Auguste Kerckhoffs stated the golden rule of security: design your cipher assuming the enemy already has your complete blueprint and source code! Why? If an app relies on a "secret homemade scramble", one leaked copy breaks security for millions of users at once; with open, battle-tested standards like AES and TLS, thousands of mathematicians try to break the math openly, and each user’s unique random key stays safe.',
        dimensionalOrEngineeringNote:
          'Practical takeaway: Enable multi-factor authentication and long random passphrases—human passwords have far lower entropy than random 256-bit keys.',
      },
    },
    yourTurn: {
      title: 'How Key Bits Multiply Attacker Effort',
      prompt:
        'Suppose a toy cipher uses a **40-bit key** (`2⁴⁰` possibilities), and a lab cluster cracks it in **1 hour**. If we lengthen the key by **just 4 more bits** to a **44-bit key** (`2⁴⁴`), how many hours would that exact same brute-force cluster need?',
      mathInput: {
        prompt: 'Enter the brute-force hours for 44 bits (given 40 bits took 1 hour):',
        placeholder: 'e.g. 16',
        unitSuffix: 'hours',
        acceptedAnswers: ['16'],
        hint: 'Each extra bit doubles the keyspace: 4 extra bits multiply the work by 2⁴ = 2 × 2 × 2 × 2.',
        misconceptions: [
          {
            match: '4',
            feedback: '4 extra bits do not add 4 hours or multiply by 4—each bit doubles the keyspace, so 4 bits multiply by 2⁴ = 16!',
          },
          {
            match: '8',
            feedback: '2³ = 8 (that is 3 extra bits). One more doubling gives 2⁴ = 16 hours!',
          },
        ],
        fallbackFeedback: 'Multiply 1 hour by 2⁴ = 16.',
        successFeedback: '16 hours! Add 20 more bits and 1 hour turns into 2²⁰ hours ≈ 120 years.',
      },
    },
    applyIt: {
      title: 'Public Lock vs. Private Key',
      prompt:
        'Journalist Maya publishes her **public key** openly on her website and keeps her **private key** locked offline on her laptop. If a whistleblower wants to send Maya a confidential document that **only Maya** can read, which key should encrypt it?',
      quiz: {
        prompt: 'Which key locks a message intended exclusively for Maya’s eyes?',
        allowRetry: true,
        options: [
          {
            id: 'maya-pub',
            label: 'Encrypt with Maya’s PUBLIC key — anyone can snap Maya’s open padlock shut, and only Maya’s PRIVATE key can unlock it.',
            isCorrect: true,
            feedback:
              'Exact physical analogy! A public key is like handing out open padlocks with your name on them—anyone can lock a box to you, and only your pocket key opens it.',
          },
          {
            id: 'maya-priv',
            label: 'Ask Maya to email her PRIVATE key over first.',
            isCorrect: false,
            feedback:
              'Never share a private key! Once emailed, eavesdroppers own it too and the whole point of public-key cryptography vanishes.',
          },
          {
            id: 'sender-pub',
            label: 'Encrypt with the whistleblower’s own PUBLIC key.',
            isCorrect: false,
            feedback:
              'If encrypted with the whistleblower’s public key, only the whistleblower’s private key could open it—Maya wouldn’t be able to read it!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Boolean Logic & De Morgan’s Laws',
        bridgeTitle: 'Next: How Do 0s and 1s Make Logical Decisions?',
        explanation:
          'Meet George Boole’s algebra of AND, OR, NOT, and XOR—the exact logic powering both Python conditions and silicon chips.',
        targetLessonId: 'cs-m2-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m2-5',
    courseCode: 'CS2.5',
    unitId: 'cs-m2',
    title: 'Boolean Logic, Truth Tables & De Morgan’s Laws',
    centralQuestion:
      'Why does negating `"A and B"` in English or Python NEVER mean `"not A and not B"`—and how do truth tables prove two conditions are identical?',
    interactionSummary:
      'Toggle Boolean inputs `A` and `B` across `AND`, `OR`, `XOR`, and compound expressions to inspect all 4 rows of the truth table live.',
    observableOutcome:
      'Evaluate compound Boolean expressions with truth tables and apply De Morgan’s laws to negate conditions without logic bugs.',
    prerequisiteIds: ['cs-m2-4'],
    prerequisites: ['CS2.4 Keyspaces & Cryptography'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-12 · Boolean Logic, Truth Tables & De Morgan',
    buildDiscover: {
      title: 'Test Every Combination in a Live Truth Table',
      prompt:
        'In everyday speech, *"You can have soup OR salad"* means pick one (exclusive `XOR`). In programming, **{{term:boolean-expression|inclusive `OR`}}** is True when **either OR both** are True! Toggle `A` and `B` and switch operators (`AND`, `OR`, `XOR`, `A and not B`) below to inspect all `2² = 4` input rows.',
      widget: {
        type: 'cs-binary-logic',
        mode: 'boolean',
        booleanOp: 'OR',
        promptHint: 'Set both A = True and B = True, then switch between OR and XOR to see the crucial row #4 difference!',
      },
      insightCallout:
        'With 2 Boolean variables there are only 4 possible worlds (`FF, FT, TF, TT`)—checking all 4 rows is a 100% complete proof!',
    },
    whyItWorks: {
      title: 'Truth Tables & De Morgan’s Negation Law',
      prompt:
        'Suppose an amusement-park ride requires `tall_enough and seat_buckled`. When must the ride **refuse** to start (`not (A and B)`)? Whenever **either** `not A` **OR** `not B`! Augustus De Morgan formalized this universal {{term:boolean-expression|Boolean}} symmetry:',
      formulaReveal: {
        equation: 'not (A and B)  ⇔  (not A) or (not B)     |     not (A or B)  ⇔  (not A) and (not B)',
        caption: 'Pushing `not` inside parentheses flips every condition AND swaps `and` ↔ `or`!',
      },
      workedExample: {
        title: 'Proving De Morgan’s Law with a 4-Row Truth Table',
        problem: 'Verify that `not (A and B)` matches `(not A) or (not B)` across all 4 input pairs `(A, B)`.',
        steps: [
          {
            expression: '(F, F) → not(F) = T  |  (T or T) = T ✓     (F, T) → not(F) = T  |  (T or F) = T ✓',
            explanation: 'Whenever at least one input is False, `A and B` is False, so both expressions output True.',
          },
          {
            expression: '(T, F) → not(F) = T  |  (F or T) = T ✓     (T, T) → not(T) = F  |  (F or F) = F ✓',
            explanation: 'Only when BOTH A and B are True do both expressions become False—every single row matches!',
          },
        ],
        takeaway:
          'Whenever you negate an `if` guard in code, distribute `not` and flip `and` ↔ `or`—never leave `and` unflipped!',
      },
      goDeeper: {
        title: 'Claude Shannon’s 1937 Master’s Thesis: Bridging George Boole’s Logic to Electrical Switches',
        formula: 'Switches in Series = AND     |     Switches in Parallel = OR',
        body: 'In 1854, self-taught mathematician George Boole showed that logical reasoning could be written as 0/1 equations, a curiosity philosophers studied on paper for eighty years. Then in 1937, 21-year-old MIT student Claude Shannon realized that two telephone relay switches wired in a row (series) only pass electricity if Switch A AND Switch B are closed, while two switches wired side-by-side (parallel) pass electricity if A OR B is closed—founding digital circuit design overnight!',
        dimensionalOrEngineeringNote:
          'XOR superpower: Exclusive-OR (`A ^ B`) is reversible (`(M ^ K) ^ K == M`), making stream encryption and RAID disk recovery work!',
      },
    },
    yourTurn: {
      title: 'Count Rows in a Truth Table',
      prompt:
        'A vault alarm depends on **3 independent sensors** (`door_closed`, `badge_valid`, `pin_correct`), each either `True` or `False`. How many rows are in the complete truth table covering every possible combination of the 3 sensors?',
      mathInput: {
        prompt: 'Enter the number of truth-table rows for 3 Boolean inputs:',
        placeholder: 'e.g. 8',
        acceptedAnswers: ['8'],
        hint: 'Each sensor has 2 choices (True/False): 2 × 2 × 2 = 2³.',
        misconceptions: [
          {
            match: '6',
            feedback: '3 × 2 = 6 adds instead of multiplying choices; 3 independent binary switches create 2 × 2 × 2 = 8 combinations.',
          },
        ],
        fallbackFeedback: 'Compute 2³ = 8 rows (from FFF through TTT).',
        successFeedback: 'Exactly 8 rows! Just like n bits represent 2ⁿ numbers, n Boolean variables have 2ⁿ truth-table rows.',
      },
    },
    applyIt: {
      title: 'Fix a Classic Input-Validation Bug',
      prompt:
        'A game rejects usernames if they are `"admin"` **or** `"guest"`. A developer writes:\n```python\nif role != "admin" or role != "guest":\n    allow_signup()\n```\nWhat happens when someone tries to sign up as `role = "admin"`?',
      quiz: {
        prompt: 'Trace `role = "admin"` through `role != "admin" or role != "guest"`:',
        allowRetry: true,
        options: [
          {
            id: 'always-true',
            label: 'It ALLOWS `"admin"`! `"admin" != "admin"` is False, `"admin" != "guest"` is True, and `False or True` is True—in fact, that condition is True for EVERY string on Earth! It needed `and`.',
            isCorrect: true,
            feedback:
              'De Morgan strikes in real life! `not (role == "admin" or role == "guest")` simplifies to `role != "admin" AND role != "guest"`.',
          },
          {
            id: 'blocks',
            label: 'It blocks `"admin"` cleanly as intended.',
            isCorrect: false,
            feedback:
              'Because no single string can equal `"admin"` AND `"guest"` at the same time, at least one `!=` check is ALWAYS True—making `or` let everyone through!',
          },
          {
            id: 'blocks-guest',
            label: 'It blocks `"admin"` and only lets `"guest"` slip through.',
            isCorrect: false,
            feedback:
              'Both `"admin"` and `"guest"` make one side of the `or` True, so both slip right past!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Integer Division & Modulo Wrap-Around',
        bridgeTitle: 'Next: Clock Arithmetic (`//` and `%`) in Everyday Code',
        explanation:
          'See how quotient and remainder power digital clocks, grid layouts, parity checks, and circular buffers.',
        targetLessonId: 'cs-m2-6',
      },
      {
        targetSubjectId: 'ce',
        targetConcept: 'Hardware Vault Logic Gates',
        bridgeTitle: 'Computer Engineering: Build a Physical 3-Sensor Vault Lock',
        explanation:
          'Wire AND, OR, and NOT gates to unlock a hardware security vault.',
        targetLessonId: 'exp-ce-vault-lock',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m2-6',
    courseCode: 'CS2.6',
    unitId: 'cs-m2',
    title: 'Integer Division (//) & Modulo (%): Clock & Grid Math',
    centralQuestion:
      'How do two tiny operators—integer quotient `//` and remainder `%`—convert seconds into `mm:ss`, wrap circular dials, and map 1D lists onto 2D game boards?',
    interactionSummary:
      'Step through Python `//` and `%` expressions converting raw seconds and wrapping circular array indices without ever going out of bounds.',
    observableOutcome:
      'Use `//` and `%` to split totals into full groups plus leftovers, test divisibility, and map 1D indices to 2D `(row, col)` coordinates.',
    prerequisiteIds: ['cs-m2-5'],
    prerequisites: ['CS2.5 Boolean Logic & De Morgan'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 2-AP-11 · Integer Division & Modular Arithmetic',
    buildDiscover: {
      title: 'Split Seconds & Wrap Around Circular Lists',
      prompt:
        'Float division `/` gives decimals (`135 / 60 = 2.25`), whereas **{{term:modular-arithmetic|integer division `//` and modulo `%`}}** give clean whole groups (`2` minutes) and exact leftovers (`15` seconds)! Step through the Python code below and predict where `next_turn` lands when `player = 3` wraps around a 4-player game!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `total_sec = 135
minutes = total_sec // 60
seconds = total_sec % 60
players = 4
current = 3
next_turn = (current + 1) % players
print(minutes, seconds, next_turn)`,
        pauseBeforeStep: 5,
        predictQuestion:
          'Players are numbered `0, 1, 2, 3`. Right now `current = 3` (the last player). What does `(current + 1) % 4` evaluate to?',
        predictOptions: [
          {
            id: 'zero',
            label: '`0`! Because `4 % 4 == 0`, modulo wraps cleanly from player 3 right back to player 0 with zero `if` statements!',
            isCorrect: true,
            feedback:
              'Cleanest idiom in programming! `(i + 1) % n` steps `0 → 1 → 2 → 3 → 0` forever without ever crashing out of bounds.',
          },
          {
            id: 'four',
            label: '`4`, because `3 + 1` is `4`.',
            isCorrect: false,
            feedback:
              '`4` divided by `4` goes in `1` full time with `0` left over—and `%` returns the REMAINDER (`0`).',
          },
        ],
        promptHint: 'Notice how // extracts whole 60-second bundles while % extracts the leftover 0..59 seconds.',
      },
      insightCallout:
        'Whenever a problem mentions clocks, cycles, "every k-th step", even/odd, or rows & columns, reach for `//` and `%`.',
    },
    whyItWorks: {
      title: 'The Quotient-Remainder Law & 1D-to-2D Grid Coordinates',
      prompt:
        'For any non-negative integer `a` and positive group size `d`, {{term:modular-arithmetic|quotient and remainder}} partition `a` uniquely with remainder strictly inside `0 .. d − 1`:',
      formulaReveal: {
        equation: 'a == (a // d) * d + (a % d)     with     0 ≤ (a % d) < d',
        caption: 'On a grid of width W:  row = index // W   and   col = index % W.',
      },
      workedExample: {
        title: 'Mapping Tile #14 onto a 4-Column Game Board',
        problem:
          'An image sprite sheet stores 20 tiles in a flat 0-indexed list `0..19`, arranged on screen in rows of width `W = 4` columns (`0, 1, 2, 3`). Which `(row, col)` holds tile `index = 14`?',
        steps: [
          {
            expression: 'row = 14 // 4 = 3   (skips 3 full rows of 4 tiles = 12 tiles: 0..3, 4..7, 8..11)',
            explanation: 'Integer division counts how many complete rows of 4 fit before index 14.',
          },
          {
            expression: 'col = 14 % 4 = 2   (check: 3 * 4 + 2 = 14 ✓)',
            explanation: 'Modulo gives the 0-based column offset (`0, 1, 2`) inside row 3!',
          },
        ],
        takeaway:
          'And the inverse formula `index = row * W + col` maps `(3, 2)` right back to `3 * 4 + 2 = 14`!',
      },
      goDeeper: {
        title: 'Check Digits: How `% 10` Catches Typos on Credit Cards & Barcodes',
        formula: 'Valid Code   ⇔   WeightedSum(digits) % 10 == 0',
        body: 'Ever wonder how a website tells you *"Invalid card number"* instantly BEFORE even contacting your bank? Every credit card (via the 1954 Luhn algorithm), book ISBN, and grocery barcode reserves its final digit as a modular check digit chosen so a weighted sum of all digits leaves remainder `0` modulo `10`. Mistyping any single digit changes the sum by `1..9`, guaranteeing `sum % 10 != 0` and catching the typo on the spot!',
        dimensionalOrEngineeringNote:
          'Language nuance: In Python, `-1 % 4 == 3` (always `0..3`, great for wrapping left!), whereas C/Java/JS return `-1` for `-1 % 4`.',
      },
    },
    yourTurn: {
      title: 'Extract Digits with `//` and `%`',
      prompt:
        'In base-10, `n % 10` peels off the rightmost digit (`789 % 10 == 9`), and `n // 10` chops off the rightmost digit (`789 // 10 == 78`). What does `(472 // 10) % 10` evaluate to?',
      mathInput: {
        prompt: 'Compute (472 // 10) % 10:',
        placeholder: 'e.g. 7',
        acceptedAnswers: ['7'],
        hint: 'First compute 472 // 10 = 47, then take the remainder 47 % 10.',
        misconceptions: [
          {
            match: '2',
            feedback: '2 is `472 % 10` (the ones digit). Dividing by `// 10` first shifts `472` down to `47`, so `% 10` grabs the tens digit!',
          },
          {
            match: '4',
            feedback: '4 is `472 // 100` (the hundreds digit); `47 % 10` returns the remainder `7`.',
          },
        ],
        fallbackFeedback: 'Step 1: 472 // 10 = 47. Step 2: 47 % 10 = 7 (the middle tens digit!).',
        successFeedback: 'Spot on—`7`! Combining `// 10` and `% 10` peels off any digit of an integer without converting it to a string.',
      },
    },
    applyIt: {
      title: 'Schedule a Periodic Maintenance Check',
      prompt:
        'A rover runs a loop `for minute in range(1, 101):` and should transmit a battery health ping **every 15 minutes** (at minutes `15, 30, 45, 60, 75, 90`). Which `if` condition triggers on those exact minutes?',
      quiz: {
        prompt: 'Select the exact divisibility check:',
        allowRetry: true,
        options: [
          {
            id: 'mod0',
            label: '`if minute % 15 == 0:` — exact multiples of 15 leave zero remainder!',
            isCorrect: true,
            feedback:
              'Clean and universal! `minute % k == 0` is the standard idiom for "every k-th step".',
          },
          {
            id: 'div0',
            label: '`if minute // 15 == 0:`',
            isCorrect: false,
            feedback:
              '`minute // 15 == 0` is True for minutes `1..14` and False from `15` onward—the exact opposite of periodic pings!',
          },
          {
            id: 'mod15',
            label: '`if minute % 15 == 15:`',
            isCorrect: false,
            feedback:
              'Remember `0 <= (a % 15) < 15`—a remainder modulo 15 can NEVER equal 15! That condition is always False.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Fixed-Width Overflow & Floating-Point 0.1 + 0.2',
        bridgeTitle: 'Next: Why Does `0.1 + 0.2 != 0.3` in Almost Every Computer?',
        explanation:
          'Discover the two famous hardware surprises when infinite real numbers meet finite silicon bits.',
        targetLessonId: 'cs-m2-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-m2-7',
    courseCode: 'CS2.7',
    unitId: 'cs-m2',
    title: 'Finite Bits, Integer Overflow & Why 0.1 + 0.2 ≠ 0.3',
    centralQuestion:
      'Why does adding `+1` to a fixed-width integer roll a spacecraft counter negative, and why does `0.1 + 0.2 == 0.3` evaluate to `False` in Python, Java, and JavaScript?',
    interactionSummary:
      'Step through `0.1 + 0.2` vs `abs(a - b) < 1e-9` and integer-cent accounting in live Python to see why finite binary fractions round.',
    observableOutcome:
      'Explain fixed-width integer overflow and binary floating-point rounding (`1/10` repeating in base-2), and compare floats safely with tolerances or integer cents.',
    prerequisiteIds: ['cs-m2-6'],
    prerequisites: ['CS2.6 Integer Division & Modulo'],
    difficulty: 'Foundational',
    standardsTag: 'CSTA 3A-DA-09 · Overflow & Floating-Point Precision',
    buildDiscover: {
      title: 'Catch `0.1 + 0.2 == 0.3` Red-Handed in Live Python',
      prompt:
        'Try guessing what `0.1 + 0.2 == 0.3` evaluates to before stepping! Because **{{term:floating-point|IEEE-754 floating-point}}** numbers have only 53 bits of binary fraction, `1/10` repeats forever in base-2 just like `1/3 = 0.3333…` repeats forever in base-10. Step through to see the safe fix!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `total = 0.1 + 0.2
exact_match = (total == 0.3)
close_match = abs(total - 0.3) < 0.000001
cents = 10 + 20
print(exact_match, close_match, cents)`,
        pauseBeforeStep: 2,
        predictQuestion:
          'Line 1 computed `total = 0.30000000000000004`. What will `exact_match` (`total == 0.3`) and `close_match` (`abs(total - 0.3) < 0.000001`) evaluate to?',
        predictOptions: [
          {
            id: 'ft',
            label: '`exact_match` is `False`, while `close_match` is `True` (and integer `cents` is exact `30`)!',
            isCorrect: true,
            feedback:
              'Every programmer remembers the day they learn this! Never use `==` on computed floats—use `abs(a - b) < eps` for science, or integer cents (`30`) for money!',
          },
          {
            id: 'tt',
            label: 'Both are `True`, because Python automatically rounds `==` comparisons.',
            isCorrect: false,
            feedback:
              'Python compares the exact stored 64-bit floats: `0.30000000000000004 != 0.3`, so `exact_match` is literally `False`!',
          },
        ],
        promptHint: 'Inspect total in the variable panel right after line 1 runs!',
      },
      insightCallout:
        'Computers are not bad at math—they are storing infinitely many real numbers inside a finite 64-bit box.',
    },
    whyItWorks: {
      title: 'Two Finite-Bit Traps: Odometer Overflow & Base-2 Fractions',
      prompt:
        'When software meets hardware bit widths, two classic {{term:floating-point|representation limits}} appear across languages:',
      formulaReveal: {
        equation: '1/10 in base-2 = 0.0001100110011…₂ (infinite!)   |   Safe float check: |a − b| < ε',
        caption: 'Only fractions whose denominator is a power of 2 (1/2, 1/4, 1/8, …) terminate cleanly in binary.',
      },
      workedExample: {
        title: '8-Bit Odometer Overflow vs. Binary Fractions',
        problem:
          '1) An unsigned 8-bit counter (`0..255`) stands at `255` (`11111111₂`) and adds `+1`. What happens?  2) Does `0.375` (`3/8`) store with zero rounding error in binary?',
        steps: [
          {
            expression: '11111111₂ + 1 = 1_00000000₂ → 9th carry bit drops off → 00000000₂ (wraps to 0!)',
            explanation: 'Like a 3-digit car odometer rolling `999 + 1 → 000`, fixed-width C/Rust/hardware integers wrap or trap on overflow (whereas Python `int` grows dynamically).',
          },
          {
            expression: '0.375 = 3/8 = 0·(1/2) + 1·(1/4) + 1·(1/8) = 0.011₂ (exact in 3 bits!)',
            explanation: 'Because `8 = 2³`, `0.25 + 0.125` has ZERO rounding error (`0.125 + 0.25 == 0.375` is `True`!).',
          },
        ],
        takeaway:
          'Store money as integer cents (`$19.99 → 1999`), check float equality with `abs(a - b) < 1e-9`, and watch 32-bit `2,147,483,647` limits in systems languages.',
      },
      goDeeper: {
        title: 'Ariane 5 & Patriot Missile: When 16-Bit Overflow & Binary `0.1` Drift Cost Millions',
        formula: 'Patriot Clock: 0.1 s × 3,600,000 ticks  →  0.34 s binary rounding drift  (~600 m radar error)',
        body: 'Both finite-bit traps have made engineering history. In 1991, a Patriot missile battery tracked time in tenths of a second (`0.1 s`) using a 24-bit register; over 100 continuous hours, tiny binary truncation of `1/10` accumulated to `0.34 seconds`—shifting radar range predictions by over half a kilometer. Five years later in 1996, Europe’s Ariane 5 rocket converted a 64-bit sideways-velocity float into a 16-bit signed integer (`max 32,767`), triggering an unhandled overflow 37 seconds after liftoff!',
        dimensionalOrEngineeringNote:
          'Python note: Python `int` automatically allocates extra bytes so integers never overflow, while `float` still uses standard 64-bit hardware IEEE-754.',
      },
    },
    yourTurn: {
      title: 'Store Currency Without Rounding Drift',
      prompt:
        'A banking ledger stores balances as **integer cents** so `$0.10` + `$0.20` never suffers binary `0.1 + 0.2` drift. What integer number of cents represents `$14.05`?',
      mathInput: {
        prompt: 'Enter $14.05 as an exact integer number of cents:',
        placeholder: 'e.g. 1405',
        unitSuffix: 'cents',
        acceptedAnswers: ['1405'],
        hint: 'Each dollar is 100 cents: 14 × 100 + 5.',
        misconceptions: [
          {
            match: '145',
            feedback: 'Careful with the zero in `.05`! 14 dollars is 1,400 cents plus 5 cents = 1,405 cents (145 cents is $1.45).',
          },
        ],
        fallbackFeedback: 'Multiply 14 dollars by 100 (= 1400) and add 5 cents = 1405.',
        successFeedback: 'Exact integer `1405`! Payment processors like Stripe pass amounts as integer smallest-currency units (`1405` cents) for this exact reason.',
      },
    },
    applyIt: {
      title: 'Which Binary Fraction Is 100% Exact?',
      prompt:
        'Which of these four decimal numbers can be represented **without any infinite repeating binary bits** in standard base-2 floating point?',
      quiz: {
        prompt: 'Pick the number whose reduced fraction denominator is a pure power of 2:',
        allowRetry: true,
        options: [
          {
            id: '0.625',
            label: '`0.625` — because `5 / 8 = 1/2 + 1/8` (`0.101₂`) uses only powers of 2 in its denominator!',
            isCorrect: true,
            feedback:
              'Sharp eye! `8 = 2³`, so `0.625` terminates in just three binary fractional bits with zero rounding error.',
          },
          {
            id: '0.1',
            label: '`0.1` (`1 / 10`).',
            isCorrect: false,
            feedback:
              'Because `10 = 2 × 5`, the prime factor `5` cannot divide any power of `2`, forcing `1/10` to repeat forever in base-2.',
          },
          {
            id: '0.2',
            label: '`0.2` (`1 / 5`).',
            isCorrect: false,
            feedback:
              '`1 / 5` has prime factor `5` in the denominator, so its binary expansion `0.00110011…₂` repeats endlessly.',
          },
          {
            id: '0.3',
            label: '`0.3` (`3 / 10`).',
            isCorrect: false,
            feedback:
              '`3 / 10` also has factor `5` in the denominator, which is why `0.1 + 0.2` and `0.3` round to slightly different 53-bit patterns!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Python Foundations: Variables & Expressions',
        bridgeTitle: 'Next Subtopic (CS3): Writing Clean, Modular Python Programs',
        explanation:
          'Turn everything you know about state, logic, and loops into real Python functions, call frames, and automated unit tests.',
        targetLessonId: 'cs-m3-1',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Terminating vs. Repeating Fractions',
        bridgeTitle: 'Mathematics: Why Prime Factors Decide Which Decimals Terminate',
        explanation:
          'Compare why 2 and 5 terminate in base-10 while only powers of 2 terminate in base-2.',
        targetLessonId: 'math-m1-3',
      },
    ],
  }),
];
