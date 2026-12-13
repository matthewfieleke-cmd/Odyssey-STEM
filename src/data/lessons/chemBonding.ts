import type { Lesson } from '../../types/curriculum';

export const chemBondingLesson: Lesson = {
  id: 'chem-bonding',
  subjectId: 'chemistry',
  unitId: 'chem-u1',
  title: 'Why Atoms Bond: The Tug-of-War for Electrons',
  subtitle: 'Sodium explodes violently in water and chlorine is a toxic gas—yet together they form ordinary table salt you sprinkle on fries. What changed?',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'AP Chemistry 2.1 · Types of Chemical Bonds',
  prerequisites: ['Protons & valence electrons', 'Periodic table layout'],
  learningObjectives: [
    'Explain chemical bonding as an electrostatic balance of nuclear attraction and electron repulsion.',
    'Predict nonpolar covalent, polar covalent, and ionic bonding from electronegativity difference (ΔEN).',
    'Connect unequal electron sharing (bond polarity) to macroscopic properties like water’s cohesion.',
  ],
  steps: [
    {
      id: 'chem-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: The Atomic Tug-of-War',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Olive oil refuses to mix with water in a bottle, while table salt dissolves effortlessly—both behaviors start with how atoms share their outer electrons.',
        basicPrinciple:
          'When two atoms meet, both positive nuclei pull on the outer {{term:valence-electron|valence electrons}} between them. Each element has its own grip strength called {{term:electronegativity|electronegativity}}: a tie produces a shared {{term:covalent-bond|covalent bond}}, whereas a huge mismatch pulls an electron completely across to form an {{term:ionic-bond|ionic bond}}.',
        diagramId: 'chemistry',
        diagramCaption:
          'Identical atoms share electrons 50/50; mismatched atoms pull the electron pair toward the stronger nucleus.',
      },
    },
    {
      id: 'chem-s1',
      phase: 'Curiosity Hook',
      title: 'One Electron Changes Everything',
      prompt:
        'Pure sodium (Na) is a soft reactive metal; pure chlorine (Cl₂) is a greenish toxic gas. Yet when they meet, a single {{term:valence-electron|valence electron}} leaps across the gap—turning two dangerous elements into stable crystalline salt (NaCl). Why do atoms bond at all, and why do some share electrons while others steal them outright?',
      insightCallout:
        'Every chemical bond is a tug-of-war: each atom’s positively charged nucleus pulls on the negatively charged valence electrons between them.',
      widget: {
        type: 'chemistry-lab',
        initialLeftSymbol: 'Na',
        initialRightSymbol: 'Cl',
        allowSelection: true,
        promptHint: 'Compare Na–Cl with H–H and H–O to see how electronegativity difference reshapes the electron cloud.',
      },
      professorNote: {
        title: "Professor's Note: Quantum Delocalization vs. the 'Octet' Shortcut",
        formula: 'E_bond = ⟨ψ_MO | T̂ + V̂ | ψ_MO⟩ − E_atoms < 0',
        body: 'Introductory shortcuts say atoms "want" full octets. Physically, Ruedenberg’s quantum-mechanical analysis shows that covalent bond formation begins with interatomic electron delocalization—expanding the wavefunction lowers kinetic energy (ΔT < 0)—followed by orbital contraction near both nuclei that lowers electrostatic potential energy in obedience to the quantum virial theorem (ΔE = −ΔT = ½ΔV).',
        dimensionalOrEngineeringNote:
          'Validity check: Classical Coulomb electrostatics alone cannot keep an electron from spiraling into a nucleus; Pauli exclusion and Heisenberg uncertainty set the equilibrium bond length r_e.',
      },
    },
    {
      id: 'chem-s2',
      phase: 'Predict First',
      title: 'Predict the Outcome of the Tug-of-War',
      prompt:
        'Hydrogen (EN = 2.20) bonds with Oxygen (EN = 3.44) inside a water molecule. Oxygen has a substantially stronger pull on bonding electrons, though not as extreme as Chlorine pulling on Sodium (ΔEN = 2.23). What happens to the shared electron pair between H and O?',
      quiz: {
        prompt: 'In an O–H bond (ΔEN = 1.24), how are the bonding electrons distributed?',
        allowRetry: true,
        options: [
          {
            id: 'equal',
            label: 'Shared 50/50 halfway between Hydrogen and Oxygen because both are nonmetals.',
            isCorrect: false,
            feedback:
              'Both are nonmetals so the bond is covalent—not ionic—but equal 50/50 sharing only happens when both atoms have nearly identical electronegativity (like H–H or C–H)!',
          },
          {
            id: 'polar',
            label: 'Shared unequally—pulled closer to Oxygen, giving Oxygen a partial negative charge (δ−) and Hydrogen a partial positive charge (δ+).',
            isCorrect: true,
            feedback:
              'Exactly! That polar tug-of-war gives water molecules tiny electrical poles, letting them stick together via hydrogen bonds and stay liquid at room temperature.',
          },
          {
            id: 'hydrogen-wins',
            label: 'Pulled closer to Hydrogen because Hydrogen is smaller and lighter.',
            isCorrect: false,
            feedback:
              'Oxygen packs 8 protons in a compact valence shell (high effective nuclear charge Z_eff), giving it a much stronger pull (3.44) than Hydrogen’s single proton (2.20).',
          },
          {
            id: 'stripped',
            label: 'Completely stripped away by Oxygen, forming free H⁺ and O²⁻ ions floating separately.',
            isCorrect: false,
            feedback:
              'Hydrogen holds onto its electron far more tightly than Sodium (EN 0.93). The pair remains shared in a covalent molecular orbital, just skewed toward Oxygen.',
          },
        ],
      },
    },
    {
      id: 'chem-s3',
      phase: 'Interactive Exploration',
      title: 'Test Pairs Across the Bonding Spectrum',
      prompt:
        'Pick different element pairs below to measure their Pauling {{term:electronegativity|electronegativity}} difference (ΔEN), inspect their {{term:valence-electron|valence shells}}, and observe the electron density cloud shift continuously from a symmetrical {{term:covalent-bond|covalent bond}} to a full {{term:ionic-bond|ionic bond}}.',
      widget: {
        type: 'chemistry-lab',
        initialLeftSymbol: 'H',
        initialRightSymbol: 'O',
        allowSelection: true,
        promptHint: 'Try H–H (ΔEN = 0.00), C–H (0.35), H–O (1.24), H–F (1.78), and Li–F (3.00)!',
      },
      professorNote: {
        title: 'Pauling’s Percent Ionic Character Continuum',
        formula: '% Ionic Character = 100 · [ 1 − exp(−0.25 · ΔEN²) ]',
        body: 'In reality, there is no cliff at ΔEN = 1.7 where covalent magically snaps into ionic. Linus Pauling showed that bonding is a smooth quantum-mechanical continuum: even NaCl has ~71% ionic character in the gas phase, while H–F sits at ~55%.',
      },
    },
    {
      id: 'chem-s4',
      phase: 'Formalize & Connect',
      title: 'One Spectrum, Three Classic Benchmarks',
      prompt:
        '{{term:electronegativity|Electronegativity}} difference ΔEN = |EN₂ − EN₁| acts as a quick compass along the bonding continuum, revealing when unequal sharing creates a {{term:dipole|bond dipole}}:',
      formulaReveal: {
        equation: 'ΔEN < 0.4 Nonpolar  |  0.4–1.7 Polar Covalent  |  > 1.7 Mostly Ionic (Guideline)',
        caption: 'Treat 1.7 as a soft guideline along a smooth continuum—structure, phase, and polarizing power also govern whether a substance forms discrete molecules or an ionic lattice.',
      },
      workedExample: {
        title: 'Worked Example: Why Gas-Phase H–F (ΔEN = 1.78) Is Molecular, Not a Salt',
        problem: 'Compare H–F (ΔEN = 3.98 − 2.20 = 1.78) with Na–Cl (ΔEN = 3.16 − 0.93 = 2.23) using Pauling’s ionic-character formula and physical phase.',
        steps: [
          {
            expression: 'H–F: %IC_Pauling = 100[1 − exp(−0.25 × 1.78²)] ≈ 55%  (experimental μ/er ≈ 41%)',
            explanation: 'Even though ΔEN slightly exceeds the 1.7 heuristic, H⁺ would be an unshielded bare proton that strongly polarizes F⁻’s electron cloud back into a shared polar covalent σ-bond.',
          },
          {
            expression: 'Na–Cl: %IC_Pauling ≈ 71% (gas)  →  solid 3D rock-salt lattice (Madelung M = 1.748)',
            explanation: 'In the solid state, long-range electrostatic Madelung attraction between alternating Na⁺ and Cl⁻ ions stabilizes a high-melting (801 °C) ionic crystal, whereas HF boils at 19.5 °C as discrete H-bonded molecules.',
          },
        ],
        takeaway: 'Bonding lives on the van Arkel–Ketelaar triangle (covalent–ionic–metallic): ΔEN predicts bond polarity well, while average electronegativity and lattice energy determine bulk structure.',
      },
      insightCallout:
        'This single principle explains why oil (nonpolar C–H bonds) refuses to mix with water (strongly polar O–H bonds)—and why proteins fold inside watery cells!',
      professorNote: {
        title: 'Fajans’ Rules & the van Arkel–Ketelaar Bonding Triangle',
        formula: 'μ = q · r   |   U_lattice = −(N_A M z⁺ z⁻ e²) / (4πε₀ r₀) · (1 − 1/n)',
        body: 'To classify real solids accurately, chemists plot ΔEN against average electronegativity EN_avg (the van Arkel–Ketelaar triangle), separating metallic (low EN_avg, low ΔEN), covalent (high EN_avg, low ΔEN), and ionic (high ΔEN) regimes. Small, highly charged cations (like Al³⁺ or H⁺) distort anion clouds back toward covalency (Fajans’ rules).',
        dimensionalOrEngineeringNote:
          'Units & experimental check: Dipole moments are measured in Debyes (1 D = 3.336 × 10⁻³⁰ C·m); experimental % ionic character μ_obs / (e·r_e) for HF is ~41% (1.82 D at r_e = 91.7 pm), underscoring why ΔEN = 1.7 is only an empirical midpoint.',
      },
    },
    {
      id: 'chem-s5',
      phase: 'Mastery Challenge',
      title: 'Rank the Bond Polarity',
      prompt:
        'Using the Pauling values C (2.55), H (2.20), N (3.04), O (3.44), and F (3.98), which single bond has the LARGEST partial charge separation (strongest bond dipole) without becoming a metal–nonmetal salt?',
      quiz: {
        prompt: 'Which covalent bond below is the most polar?',
        allowRetry: true,
        options: [
          {
            id: 'ch',
            label: 'C–H  (ΔEN = 0.35)',
            isCorrect: false,
            feedback:
              'Carbon and Hydrogen pull almost equally (ΔEN = 0.35)—that is why hydrocarbons like gasoline and cooking oil are nonpolar!',
          },
          {
            id: 'no',
            label: 'N–O  (ΔEN = 0.40)',
            isCorrect: false,
            feedback:
              'Nitrogen and Oxygen are both strongly electronegative neighbors on the periodic table, so their tug-of-war is nearly a tie (ΔEN = 0.40).',
          },
          {
            id: 'hf',
            label: 'H–F  (ΔEN = 1.78)',
            isCorrect: true,
            feedback:
              'Correct! Fluorine is the most electronegative element (3.98), creating an intense polar covalent dipole with Hydrogen (2.20)—note how H–F is a classic exception to the simplistic ΔEN = 1.7 rule because it forms discrete molecular HF rather than an ionic salt.',
          },
          {
            id: 'ff',
            label: 'F–F  (ΔEN = 0.00)',
            isCorrect: false,
            feedback:
              'Even though Fluorine is the strongest electron puller in nature, two identical Fluorine atoms tie perfectly (3.98 − 3.98 = 0.00), making F₂ strictly nonpolar!',
          },
        ],
      },
      professorNote: {
        title: 'Periodic Trend Behind Fluorine’s Dominance',
        body: 'Moving left-to-right across Period 2 adds protons to the nucleus without adding a new shielding shell, shrinking atomic radius and intensifying pull on bonding electrons. That peaks at Fluorine (noble gases like Neon have full shells and rarely form bonds).',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'biology',
      targetConcept: 'Hydrophobic Protein Folding',
      bridgeTitle: 'Bond Polarity Folds Every Protein in Your Body',
      explanation:
        'Water’s polar O–H bonds push nonpolar (hydrophobic) amino acid side chains inward, driving proteins to fold into precise 3D molecular machines.',
      targetLessonId: 'bio-code-of-life',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Threshold 3: Stellar Nucleosynthesis',
      bridgeTitle: 'Stars Forged the Periodic Table First',
      explanation:
        'Before supernovae forged Carbon, Oxygen, Sodium, and Chlorine, the early universe only had Hydrogen and Helium—none of this rich chemistry could exist.',
      targetLessonId: 'bighistory-stars',
    },
    {
      targetSubjectId: 'ee',
      targetConcept: 'Conductors, Insulators & Semiconductors',
      bridgeTitle: 'Valence Band Bonding Controls Electricity',
      explanation:
        'Whether a solid conducts electricity depends on how tightly its chemical bonds lock valence electrons in place.',
      targetLessonId: 'ee-ohms-law',
    },
  ],
};
