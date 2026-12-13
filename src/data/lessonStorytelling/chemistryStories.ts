import { LessonNarrativeRegistry } from './types';

export const CHEMISTRY_LESSON_STORIES: LessonNarrativeRegistry = {
  'chem-bonding': {
    storyTitle: 'How Poisonous Green Gas and Explosive Metal Become Popcorn Salt',
    storyHook:
      'Drop shiny sodium metal into water and it hisses into violent flames; inhale pale-green chlorine gas and it sears lung tissue. Yet let those two dangerous elements meet inside a flask, wait for the bright yellow flash to settle, and out falls harmless white crystals you sprinkle on hot buttered popcorn: table salt!',
    contextWhyItMatters:
      'Chemical bonding explains why 118 elements combine into millions of medicines, plastics, minerals, and living tissues with completely new personalities.',
    basicsPlainLanguage:
      'Atoms care deeply about their outermost ring of electrons. Metals with one lonely outer electron gladly hand it over to nonmetals hungry for one last electron—forming oppositely charged ions that lock into salt crystals (*ionic bonding*). When two electron-hungry nonmetals meet instead, neither lets go, so they *share* outer pairs between them into sturdy molecules (*covalent bonding*).',
    foundationalPrinciples: [
      {
        title: 'Valence Shell Stability Drive',
        explanation:
          'Chemical bonds form when transferring or sharing outer valence electrons lowers total electrostatic potential energy compared to isolated atoms.',
      },
      {
        title: 'Electron Transfer Creates Ionic Lattices',
        explanation:
          'Large electronegativity gaps (typically metal + nonmetal) transfer electrons into cations and anions held together in 3D crystal lattices.',
      },
      {
        title: 'Shared Pairs Build Covalent Molecules',
        explanation:
          'Nonmetals with similar electron pull share one, two, or three electron pairs into directional molecules with distinct shapes and properties.',
      },
    ],
    storyResolution:
      'Moving a single outer electron from sodium to chlorine transforms reactive metal and toxic gas into peaceful Na⁺ and Cl⁻ ions locked in table salt.',
  },
  'exp-chem-ice-floats': {
    storyTitle: 'Why Lakes Freeze From the Top Down Instead of Killing Every Fish',
    storyHook:
      'Melt solid candle wax, solid iron, or solid butter and drop a solid chunk back into its own liquid: every single one sinks straight to the bottom because solids pack atoms tighter than liquids! Water breaks that rule right before your eyes in every iced drink—and if ice sank like wax, winter lakes would freeze solid from the riverbed up, ending complex freshwater life on Earth.',
    contextWhyItMatters:
      'Hydrogen bonding between bent water molecules shapes Earth’s climate, ocean currents, frost weathering of mountains, and cellular biochemistry.',
    basicsPlainLanguage:
      'Each V-shaped water molecule has a slightly negative oxygen elbow and two slightly positive hydrogen hands that grab neighbor molecules gently. In liquid water, molecules tumble close together in a crowded dance; cool down to 0 °C and those hydrogen-bond hands lock into stiff, open six-sided hexagonal rings with ~9% extra empty space inside—making solid ice lighter per liter than liquid water!',
    foundationalPrinciples: [
      {
        title: 'Bent Polarity Enables Hydrogen Bonds',
        explanation:
          'Oxygen’s strong electron pull plus bent geometry creates partial charges (δ⁻ on O, δ⁺ on H) that attract neighboring water molecules strongly.',
      },
      {
        title: 'Open Hexagonal Crystal Lattice',
        explanation:
          'Freezing locks four hydrogen-bonded neighbors in tetrahedral geometry, creating open hexagonal channels that expand volume by ~9%.',
      },
      {
        title: 'Insulating Ice Lid Over 4 °C Deep Water',
        explanation:
          'Floating surface ice insulates liquid water underneath (which peaks in density at 4 °C), preserving aquatic ecosystems all winter.',
      },
    ],
    storyResolution:
      'Every floating ice cube is a macroscopic monument to tiny V-shaped molecules locking arms into open six-sided rings.',
  },
  'chem-c-1-1': {
    storyTitle: 'Three Pairs of Glasses for Looking at One Glass of Water',
    storyHook:
      'Hold up a clear glass of fizzing sparkling water. Your eyes see rising bubbles (*macroscopic*); a molecular animator sees bent H₂O and linear CO₂ jostling apart (*submicroscopic*); and a chemist writes CO₂(aq) ⇌ CO₂(g) (*symbolic*). Beginners struggle in chemistry whenever someone switches glasses without warning!',
    contextWhyItMatters:
      'Johnstone’s Triangle—translating fluently among lab observations, particle drawings, and chemical formulas—is the master key to all chemistry.',
    basicsPlainLanguage:
      'Single isolated molecules are neither "wet" nor "fizzy"—wetness, color, and boiling only emerge when trillions of particles interact together! Every time you write a symbol on paper, pause to picture both what you would see in the beaker and what tiny spheres are doing underneath.',
    foundationalPrinciples: [
      {
        title: 'Macroscopic Properties Emerge From Crowds',
        explanation:
          'Melting point, viscosity, and color belong to bulk collections of particles—a single gold atom is not shiny yellow!',
      },
      {
        title: 'Submicroscopic Particle Models Explain Why',
        explanation:
          'Spacing, motion, and bonding among atoms, ions, and molecules cause every visible change in the beaker.',
      },
      {
        title: 'Symbolic Shorthand Encodes Exact Counts',
        explanation:
          'Formulas, phase tags like (s)/(l)/(g)/(aq), and balanced equations compress particle architecture into universal notation.',
      },
    ],
    storyResolution:
      'Keep all three lenses—beaker, particles, and symbols—focused together and chemistry stops feeling like secret code.',
  },
  'chem-c-1-2': {
    storyTitle: 'Brass Trumpets, Pure Gold Rings, and Rusty Nails',
    storyHook:
      'A jeweler, a plumber, and a chemist examine three shiny solids: pure copper wire, brass trumpet tubing, and blue-green copper carbonate mineral. Brass looks just as uniform as copper, yet you can vary its zinc recipe freely—whereas copper carbonate breaks if you alter a single atom ratio!',
    contextWhyItMatters:
      'Classifying elements, compounds, and mixtures tells you immediately whether simple physical filtering can separate a sample or whether chemical bonds must break.',
    basicsPlainLanguage:
      'An *element* contains just one kind of atom (like pure Cu or O₂). A *compound* chemically bonds two or more elements in a fixed, unchangeable ratio (like H₂O, always 2:1). A *mixture* blends different substances without bonding them together—either visibly patchy (*heterogeneous*, like granite or salad) or blended uniformly (*homogeneous* solution/alloy, like saltwater or brass).',
    foundationalPrinciples: [
      {
        title: 'Fixed Bonded Ratios Define Compounds',
        explanation:
          'Water is strictly H₂O everywhere in the universe, with properties completely distinct from hydrogen and oxygen gases.',
      },
      {
        title: 'Variable Composition Marks Mixtures',
        explanation:
          'Sweet tea, air, and brass alloys retain adjustable proportions and can be separated physically without breaking covalent or ionic bonds.',
      },
      {
        title: 'Diatomic Elements Are Still Pure Elements',
        explanation:
          'Paired molecules of identical atoms (H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂) are pure elements, never compounds!',
      },
    ],
    storyResolution:
      'Ask two particle questions—"Are all particles identical?" and "Does each particle hold more than one element?"—and every sample sorts itself cleanly.',
  },
  'chem-c-1-3': {
    storyTitle: 'Perfume Crossing a Quiet Room Without a Breeze',
    storyHook:
      'Uncork a tiny vial of peppermint oil in the far corner of a still classroom and wait thirty seconds: students in the front row smell mint! Nobody waved a fan, yet invisible molecules ricocheted off billions of air neighbors at hundreds of meters per second to cross the room.',
    contextWhyItMatters:
      'Particle motion explains compressibility in hydraulic lines, gas cylinders, crystal rigidity, and phase behavior.',
    basicsPlainLanguage:
      'Atoms never sit frozen still: in *solids*, particles vibrate tightly in locked seats (keeping fixed shape and volume); in *liquids*, neighbors stay touching while sliding past one another (keeping fixed volume while flowing to match container shape); in *gases*, particles fly far apart across mostly empty space (expanding to fill and compress inside any container!).',
    foundationalPrinciples: [
      {
        title: 'Empty Space Separates Gases From Condensed Phases',
        explanation:
          'Syringes compress gases easily because gas molecules sit ~10 diameters apart in empty space, whereas touching liquid/solid particles resist squeezing.',
      },
      {
        title: 'Thermal Motion Competes Against Attraction',
        explanation:
          'Solid, liquid, or gas state reflects whether kinetic jiggling (set by temperature) loses to, balances, or overwhelms intermolecular attractions.',
      },
      {
        title: 'Nothing Sits Between Gas Molecules!',
        explanation:
          'Between nitrogen and oxygen molecules in room air sits pure empty vacuum—not "thinner air"!',
      },
    ],
    storyResolution:
      'Fixed shape, flowing volume, or compressible expansion all boil down to how closely neighbors touch and how freely they trade places.',
  },
  'chem-c-1-4': {
    storyTitle: 'Reading Between the Painted Lines on a Glass Burette',
    storyHook:
      'Hold a laboratory graduated cylinder at eye level and notice how water curves into a U-shaped smile—the meniscus—hugging the glass walls. Read the top rim from standing height and your dosage is off; crouch to eye level at the bottom of the curve and even estimate one careful digit between ticks!',
    contextWhyItMatters:
      'Pharmaceutical compounding, environmental water testing, and analytical titrations depend on glassware selection and honest significant digits.',
    basicsPlainLanguage:
      'Wide kitchen-style beakers have coarse ±5% paint marks meant only for rough holding; tall narrow graduated cylinders, volumetric flasks, and burettes measure liquid volumes precisely! In chemistry, you record every certain tick mark *plus one estimated digit* between ticks—so anyone reading "24.35 mL" immediately knows how fine your instrument was.',
    foundationalPrinciples: [
      {
        title: 'Eye-Level Bottom-of-Meniscus Reading',
        explanation:
          'Read aqueous curves horizontally at the lowest center point of the meniscus to eliminate parallax error.',
      },
      {
        title: 'Certain Digits Plus One Estimated Digit',
        explanation:
          'An analog scale marked every 0.1 mL is recorded to ±0.01–0.05 mL; digital balances already include their uncertain final digit.',
      },
      {
        title: 'Weakest-Link Propagation in Calculations',
        explanation:
          'Multiplying/dividing rounds to the fewest significant figures; adding/subtracting rounds to the coarsest decimal place.',
      },
    ],
    storyResolution:
      'Every digit in a chemist’s notebook carries an honest promise about the glass or balance that measured it.',
  },
  'chem-c-1-5': {
    storyTitle: 'Spotting Fool’s Gold on a Prospector’s Riverbank',
    storyHook:
      'During the 1849 California Gold Rush, glittering brassy cubes of pyrite fooled exhausted miners every week—earning the nickname "Fool’s Gold." Yet a prospector with a small pocket scale and a water cup could unmask pyrite in thirty seconds flat without chemicals!',
    contextWhyItMatters:
      'Separating *intensive* properties (independent of amount) from *extensive* properties identifies unknown solids, battery state-of-charge, and purity.',
    basicsPlainLanguage:
      'Mass and volume alone are *extensive*—a big chunk of pyrite can easily weigh the same as a small nugget of real gold. Divide mass by volume (d = m / V), however, and size cancels out completely! Pyrite always clocks in around 5.0 g/cm³ while pure gold packs a whopping 19.3 g/cm³—nearly four times heavier for the exact same splash of displaced water.',
    foundationalPrinciples: [
      {
        title: 'Intensive vs. Extensive Distinction',
        explanation:
          'Mass, volume, and heat capacity scale with sample size (extensive); density, melting point, and boiling point identify the substance regardless of size (intensive).',
      },
      {
        title: 'Slope of Mass vs. Volume Equals Density',
        explanation:
          'Plotting masses and volumes of several pebbles of the same pure mineral yields a straight line through (0,0) whose slope is d.',
      },
      {
        title: 'Displacement Unlocks Irregular Solids',
        explanation:
          ' ΔV = V_final − V_initial in a graduated cylinder measures exact solid volume provided the sample sinks completely without dissolving or trapping air bubbles.',
      },
    ],
    storyResolution:
      'Brassy color can bluff your eyes, but nineteen grams per cubic centimeter never lies—intensive ratios expose impostors instantly.',
  },
  'chem-c-1-7': {
    storyTitle: 'Turning Muddy, Salty Beach Sand Into Clean Salt and Pure Drinking Water',
    storyHook:
      'Suppose a shipwreck survival challenge hands you one bucket holding wet beach sand, iron filings, dissolved sea salt, and muddy twigs—plus a magnet, coffee filter, pot, and curved cool lid. In what exact order do you rescue both dry clean salt *and* fresh drinking water?',
    contextWhyItMatters:
      'Water treatment plants, petroleum refineries, recycling centers, and pharmaceutical purifications all chain physical property differences step by step.',
    basicsPlainLanguage:
      'Every separation tool exploits *one* physical property difference: a magnet grabs magnetic iron; a filter paper traps big insoluble sand grains while letting tiny dissolved salt ions slip right through the pores; and gentle boiling (*distillation*) lifts volatile water into pure steam that condenses clean on a cool lid while high-melting salt crystals stay behind in the pot!',
    foundationalPrinciples: [
      {
        title: 'Match Each Tool to One Property Contrast',
        explanation:
          'Filtration exploits *particle size / solubility*; distillation exploits *boiling point*; chromatography exploits *surface affinity vs. solvent solubility*.',
      },
      {
        title: 'Dissolved Ions Pass Straight Through Filter Paper!',
        explanation:
          'Ordinary filter pores are thousands of times wider than hydrated Na⁺ and Cl⁻ ions—filtering saltwater yields equally salty filtrate!',
      },
      {
        title: 'Sequence Order Matters',
        explanation:
          'Pull dry magnetic iron first (or before drying), add water to dissolve salt away from insoluble sand, filter sand out, then distill water from salt.',
      },
    ],
    storyResolution:
      'No chemical bond needed to break—matching magnetism, solubility, particle size, and boiling point untangles messy mixtures cleanly.',
  },
  'chem-c-1-8': {
    storyTitle: 'Why Burning Wood Gets Lighter While Rusting Steel Wool Gets *Heavier*!',
    storyHook:
      'Weigh a dry campfire log, burn it to gray ash on an open grate, and 95% of its mass seems to have vanished into thin air! Now weigh a pad of iron steel wool on a pan balance, touch a battery to make it glow into dark rust, and watch the pan tip *heavier*! In 1774, Antoine and Marie-Anne Lavoisier sealed reactions inside glass flasks and solved both mysteries at once.',
    contextWhyItMatters:
      'Conservation of mass transformed mystical alchemy into modern quantitative chemistry and anchors every chemical equation.',
    basicsPlainLanguage:
      'Chemical reactions neither create nor destroy a single atom! Wood gets lighter on an open grate only because invisible CO₂ and H₂O gases float away into the sky; steel wool gets heavier on an open pan because invisible oxygen atoms from room air *latch onto* iron to form solid Fe₂O₃! Seal the glass jar tight so zero gas escapes or enters, and total mass stays rock-constant down to the microgram.',
    foundationalPrinciples: [
      {
        title: 'Strict Atom & Mass Conservation',
        explanation:
          'In every chemical reaction, total mass of all reactants equals total mass of all products because atoms only swap partners.',
      },
      {
        title: 'Open vs. Closed System Accounting',
        explanation:
          'Apparent mass drops on an open balance signal escaping gas products; apparent mass gains signal invisible atmospheric O₂, CO₂, or H₂O joining the solid.',
      },
      {
        title: 'Gas Has Real Mass!',
        explanation:
          'Invisible carbon dioxide and oxygen weigh grams per liter—trapping fizz inside a rigid sealed bottle keeps total balance mass completely unchanged.',
      },
    ],
    storyResolution:
      'Once you remember invisible gases have real weight, burning logs and rusting iron both bow to Lavoisier’s unbreakable conservation law.',
  },
  'chem-c-2-1': {
    storyTitle: 'Ernest Rutherford’s Gold Foil Surprise—"Like a Cannon Shell Bouncing Off Tissue Paper!"',
    storyHook:
      'In 1909, Ernest Rutherford asked his students Marsden and Geiger to fire tiny positive alpha particles at gold foil hammered thinner than soap film, expecting every particle to zip straight through diffuse "plum-pudding" atoms. Almost all passed straight through empty space—except 1 in 8,000 ricocheted violently backward! A stunned Rutherford gasped it was like firing a 15-inch naval shell at tissue paper and having it bounce back and hit you.',
    contextWhyItMatters:
      'Nuclear-and-electron architecture explains why atoms are 99.9999999999% empty space in volume yet concentrate 99.97% of their mass in a pinpoint nucleus.',
    basicsPlainLanguage:
      'If you inflated one atom to the size of a giant soccer stadium, its entire heavy core (*nucleus* of positive protons and neutral neutrons) would be a single marble resting on the center grass dot—weighing almost the whole stadium! Meanwhile, feather-light negative *electrons* (~1/1836 of a proton’s mass) buzz through the vast empty bleachers creating the atom’s outer size and chemical surface.',
    foundationalPrinciples: [
      {
        title: 'Pinpoint Heavy Nucleus, Vast Electron Cloud',
        explanation:
          'Protons (+1 charge, ~1 u) and neutrons (0 charge, ~1 u) pack nuclear mass into ~10⁻¹⁵ m while light electrons (−1 charge) span ~10⁻¹⁰ m.',
      },
      {
        title: 'Electrostatic Attraction Holds Electrons In',
        explanation:
          'Negative electron clouds stay bound around positive nuclei by Coulomb attraction while nuclear strong force binds protons together.',
      },
      {
        title: 'Neutral Atoms Match Electrons to Protons',
        explanation:
          'An electrically neutral atom always contains identical counts of protons (+) and electrons (−) so net charge sums to zero.',
      },
    ],
    storyResolution:
      'Most alpha particles sailed through empty bleachers while rare direct hits bounced off that dense center marble—revealing the nuclear atom.',
  },
  'chem-c-2-2': {
    storyTitle: 'Why Medieval Alchemists Could Never Brew Gold Over a Furnace',
    storyHook:
      'For centuries, brilliant alchemists boiled, distilled, and roasted lead (82 protons) hoping some clever acid recipe would turn it into glittering gold (79 protons). They discovered nitric acid, phosphorus, and porcelain along the way—yet never made a microgram of gold, because ordinary flames only tickle outer electrons!',
    contextWhyItMatters:
      'Atomic number Z is the unforgeable passport stamp of every element across the periodic table.',
    basicsPlainLanguage:
      'What makes carbon *carbon* and gold *gold*? One single integer: **atomic number Z**, the exact count of protons inside the nucleus! Strip an electron off carbon, add two neutrons, or bond it into diamond, graphite, or DNA—as long as the nucleus holds 6 protons, it is 100% carbon. Change 6 protons to 7, and you have crossed the border into nitrogen!',
    foundationalPrinciples: [
      {
        title: 'Proton Count Z Defines Element Identity Uniquely',
        explanation:
          'Every atom with Z = 79 protons is gold (Au); no two elements ever share Z, and chemical reactions never alter Z.',
      },
      {
        title: 'Mass Number A Counts Nucleons Only (Z + N)',
        explanation:
          'Integer mass number A = protons + neutrons in a specific nucleus (so neutrons N = A − Z).',
      },
      {
        title: 'Nuclide Notation ᴬ_Z X Decodes Instantly',
        explanation:
          'In ¹⁴₆C, bottom-left Z = 6 gives 6 protons (carbon) and top-left A = 14 gives 14 − 6 = 8 neutrons.',
      },
    ],
    storyResolution:
      'Proton count Z sits locked inside the nuclear vault—giving every square on the periodic table an unshakeable identity.',
  },
  'chem-c-2-3': {
    storyTitle: 'Why Chlorine’s Atomic Mass Is 35.45 When Half a Neutron Cannot Exist',
    storyHook:
      'Look closely at chlorine’s square on the periodic table: atomic mass **35.45**. Beginners reasonably protest: "Hold on—if protons and neutrons each weigh about 1 unit and you can’t chop a neutron in half, how can chlorine have .45 of a particle?"',
    contextWhyItMatters:
      'Isotopes enable radiocarbon archaeological dating, ice-core paleothermometers, medical PET scans, and forensic origin tracing.',
    basicsPlainLanguage:
      'Atoms of the exact same element (same protons Z!) can carry slightly different numbers of neutral neutrons—twin siblings of slightly different weight called *isotopes*. In every scoop of sea salt on Earth, about 75.8% of chlorine atoms weigh 35 (¹⁷p + 18n) and 24.2% weigh 37 (¹⁷p + 20n). No single atom weighs 35.45—just like no family has 2.4 children—35.45 is the abundance-weighted average!',
    foundationalPrinciples: [
      {
        title: 'Same Protons, Different Neutrons, Same Chemistry',
        explanation:
          'Isotopes share Z and identical electron configurations (so virtually identical chemical bonding) while differing in neutron count N and mass A.',
      },
      {
        title: 'Weighted Average Over Natural Abundances',
        explanation:
          'Average atomic mass = Σ (fraction_i × isotopic mass_i), pulling closer to whichever isotope is most abundant in nature.',
      },
      {
        title: 'Mass Spectrometry Weighs Isotopic Fingerprints',
        explanation:
          'Deflecting ionized beams through magnets separates ³⁵Cl⁺ and ³⁷Cl⁺ into distinct peaks whose heights reveal exact percent abundances.',
      },
    ],
    storyResolution:
      'Three parts chlorine-35 blended with one part chlorine-37 averages right to 35.45—turning decimal atomic weights into natural isotope censuses.',
  },
  'chem-c-2-4': {
    storyTitle: 'Why subtracting a Negative Electron Makes an Atom *Positive*!',
    storyHook:
      'Every brain hiccups once on this sign flip: "Wait—calcium *lost* two particles, so why do we write **Ca²⁺** with a plus sign instead of minus?!" Picture paying off two negative debts from your ledger: losing negativity leaves you net *positive*!',
    contextWhyItMatters:
      'Ions fire every thought across your brain’s neurons (Na⁺/K⁺), contract your heartbeat (Ca²⁺), and carry charge inside lithium-ion batteries.',
    basicsPlainLanguage:
      'Remember the nuclear vault: protons (+1) stay locked inside the nucleus during all chemistry! Atoms become charged *ions* strictly by gaining or losing outer *negative* electrons. Lose negative electrons and leftover protons win → positive **cation** (like Na⁺, Mg²⁺). Gain extra negative electrons and electrons outnumber protons → negative **anion** (like Cl⁻, O²⁻).',
    foundationalPrinciples: [
      {
        title: 'Protons Never Move in Ion Formation!',
        explanation:
          'Creating Ca²⁺ from neutral Ca (20p, 20e⁻) removes 2 *electrons* (leaving 20p, 18e⁻)—changing protons to 22 would turn calcium into titanium!',
      },
      {
        title: 'Net Charge Formula q = Z − (# of e⁻)',
        explanation:
          'Fewer electrons than protons yields a positive cation; extra electrons beyond Z yield a negative anion.',
      },
      {
        title: 'Dramatically Different Chemical Personality',
        explanation:
          'Neutral sodium metal (Na, 11e⁻) explodes in water, whereas sodium cation (Na⁺, 10e⁻) swims peacefully inside chicken noodle soup and human blood!',
      },
    ],
    storyResolution:
      'Keep protons bolted down and count negative electrons leaving or arriving—ionic charges will never trip you up again.',
  },
  'chem-c-2-5': {
    storyTitle: 'Concert Stadium Rows That Fill From the Stage Outward',
    storyHook:
      'Open the gates to an amphitheater with 2 VIP chairs in Row 1, 8 chairs in Row 2, and outer terraces beyond: fans naturally grab front-row seats closest to the stage before climbing to higher rows—and the folks sitting in the very outermost occupied row are the only ones who high-five passersby in the aisle!',
    contextWhyItMatters:
      'Valence electrons in the outermost shell dictate every bond count, ion charge, and periodic family resemblance.',
    basicsPlainLanguage:
      'Electrons arrange around the nucleus in quantized energy shells (2 in the tiny innermost shell, up to 8 in the second shell, and 8 valence slots across main-group rows). Inner *core* electrons sit shielded deep inside; only the outermost **valence electrons** bump into neighbor atoms and participate in chemical bonding!',
    foundationalPrinciples: [
      {
        title: 'Shell Filling From Lowest Energy Outward',
        explanation:
          'For main-group elements (Z ≤ 20), shells populate 2, 8, 8… outward so carbon (Z = 6) sits at (2, 4) with 4 valence electrons and sodium (Z = 11) sits at (2, 8, 1) with 1.',
      },
      {
        title: 'Valence Electrons Drive All Bonding',
        explanation:
          'Atoms sharing the same outer valence count exhibit strikingly similar bond counts and ion charges regardless of how many full core shells sit underneath.',
      },
      {
        title: 'Full-Shell Noble Gas Calm (Octet / Duet)',
        explanation:
          'Helium (2) and neon/argon (8 outer valence e⁻) have filled outer shells that neither crave nor shed electrons easily, explaining their chemical inertness.',
      },
    ],
    storyResolution:
      'Count the outermost row of seats and you immediately know how many hands an atom holds out to the chemical world.',
  },
  'chem-c-2-6': {
    storyTitle: 'Dmitri Mendeleev’s Solitaire Card Game That Predicted Unborn Elements',
    storyHook:
      'On a snowy February day in 1869 with a train waiting outside, Russian professor Dmitri Mendeleev wrote 63 known elements onto cards and laid them out by atomic weight and repeating chemical habits. Where no known element fit the pattern under aluminum and silicon, he boldly left *blank spaces*—predicting the exact density, oxide formula, and low melting point of gallium six years before a French chemist held the shiny liquid metal in his warm hand!',
    contextWhyItMatters:
      'The Periodic Table is science’s greatest cheat sheet—turning 118 elements from memorization torture into an organized map of valence families.',
    basicsPlainLanguage:
      'Horizontal rows (*periods*) add one new electron shell; vertical columns (*groups/families*) line up elements with the **exact same number of outer valence electrons**! Group 1 alkali metals (Li, Na, K) all hold 1 loose valence electron and fizz vigorously in water; Group 17 halogens (F, Cl, Br) all hold 7 valence electrons hungry for 1 more; Group 18 noble gases sit serene at a full 8.',
    foundationalPrinciples: [
      {
        title: 'Vertical Groups Share Valence Count & Chemistry',
        explanation:
          'Main-group column number reveals outer valence electrons directly (1, 2, 13→3, 14→4, 15→5, 16→6, 17→7, 18→8 except He=2).',
      },
      {
        title: 'Horizontal Periods Mark Occupied Principal Shells',
        explanation:
          'Row 2 elements fill the n = 2 shell; stepping down to Row 3 opens the larger n = 3 shell.',
      },
      {
        title: 'Metal-Metalloid-Nonmetal Staircase Geography',
        explanation:
          'Conductive, malleable metals dominate the left/center; insulating/molecular nonmetals occupy the upper right; semiconductor metalloids (Si, Ge) straddle the diagonal staircase.',
      },
    ],
    storyResolution:
      'Mendeleev’s solitaire worked because repeating chemical habits were secretly counting 1-to-8 outer valence shells row after row.',
  },
  'chem-c-2-7': {
    storyTitle: 'Why Adding More Particles Across a Row Actually *Shrinks* the Atom!',
    storyHook:
      'Walk right across Row 2 from lithium (3 protons, 3 electrons) to neon (10 protons, 10 electrons). Almost everyone guesses neon must be fatter—after all, you packed seven extra protons and seven extra electrons inside! Measure them with X-ray diffraction: neon is *less than half as wide* as lithium!',
    contextWhyItMatters:
      'Atomic radius, ionization energy, and electronegativity trends let you predict reactivity, metallic character, and bond polarity directly from table coordinates.',
    basicsPlainLanguage:
      'Why does neon shrink? Across a single row, every new electron goes into the *exact same* shell distance (offering poor shielding against its shell-mates) while the nucleus gains +1 extra proton pull—cinching the whole cloud tighter inward like a drawstring bag! Step *down* a column instead and you add an entire new outer onion layer, puffing size bigger and making outer electrons easier to pluck off.',
    foundationalPrinciples: [
      {
        title: 'Effective Nuclear Charge Pulls Across a Period',
        explanation:
          'Moving left → right adds nuclear protons into the same principal shell, *shrinking* atomic radius and *raising* ionization energy and electronegativity.',
      },
      {
        title: 'Added Shells & Shielding Expand Down a Group',
        explanation:
          'Moving top → bottom adds higher principal shells shielded by inner core electrons, *enlarging* radius and lowering electron-removal cost.',
      },
      {
        title: 'Fluorine Peak vs. Cesium/Francium Corner',
        explanation:
          'Small, unshielded upper-right nonmetals (peaking at F) pull electrons fiercely; large lower-left alkali metals surrender outer electrons effortlessly.',
      },
    ],
    storyResolution:
      'Two simple physical levers—nuclear drawstring pull across rows and extra onion shells down columns—predict every periodic trend without rote lists.',
  },
  'chem-c-2-8': {
    storyTitle: 'Balancing Charge Seesaws So Crystal Salt Never Sparks Your Tongue',
    storyHook:
      'Magnesium ions carry a **+2** charge and chloride ions carry a **−1** charge. Why is ocean magnesium salt always **MgCl₂**—never MgCl or Mg₂Cl? Because a spoonful of unbalanced net charge would explode apart with lightning-bolt repulsion before it ever reached your spoon!',
    contextWhyItMatters:
      'Charge neutrality predicts accurate formulas for minerals, ceramics, fertilizers, antacids, and battery cathodes.',
    basicsPlainLanguage:
      'Every macroscopic ionic compound must balance total positive charge against total negative charge to **exact zero**! One Mg²⁺ (+2) needs *two* Cl⁻ (−1 + −1 = −2) to balance to zero → MgCl₂. Two Al³⁺ (+6 total) pair cleanly with three O²⁻ (−6 total) → Al₂O₃, always simplified to lowest whole-number crystal ratios!',
    foundationalPrinciples: [
      {
        title: 'Strict Zero Net Charge Rule',
        explanation:
          'Sum of cation charges plus sum of anion charges in every formula unit must equal zero: a·(+q₊) + b·(−q₋) = 0.',
      },
      {
        title: 'Lowest Whole-Number Empirical Ratio',
        explanation:
          'Because ionic solids form continuous 3D lattices rather than isolated pairs, Ca²⁺ with O²⁻ writes as CaO (1:1), never Ca₂O₂.',
      },
      {
        title: 'Parentheses Bundle Polyatomic Ion Teams',
        explanation:
          'Covalently bonded ion groups like NO₃⁻, SO₄²⁻, and OH⁻ travel as intact bundles: pairing Ca²⁺ with two hydroxides writes Ca(OH)₂, never CaOH₂!',
      },
    ],
    storyResolution:
      'Read group charges off the periodic table, balance pluses and minuses to zero, and hundreds of ionic formulas write themselves effortlessly.',
  },
  'chem-c-3-1': {
    storyTitle: 'Why Solid Table Salt Blocks Electricity Until a Drop of Water Hits It',
    storyHook:
      'Touch two lightbulb wires to a dry mound of pure table salt on your desk: the bulb stays stone dark, even though salt is packed wall-to-wall with trillions of charged Na⁺ and Cl⁻ ions! Pour pure distilled water (also dark on its own!) onto that salt mound and *bam*—the lightbulb blazes bright!',
    contextWhyItMatters:
      'Mobile ion conduction explains electrolytes in sports drinks, car batteries, electroplating baths, and why wet hands near outlets are hazardous.',
    basicsPlainLanguage:
      'Electric current requires *both* charge *and* freedom to move! In dry solid NaCl, strong 3D electrostatic cages lock every Na⁺ and Cl⁻ rigidly in place (which also makes salt crystals brittle when hammered and super high-melting at 801 °C). Dissolve or melt the crystal and ions break free to drift toward opposite electrodes, completing the circuit!',
    foundationalPrinciples: [
      {
        title: '3D Lattice Strength Sets High Melting Point',
        explanation:
          'Every cation attracts *all* surrounding anions omnidirectionally, demanding hundreds of degrees to melt.',
      },
      {
        title: 'Brittle Cleavage Under Like-Charge Shift',
        explanation:
          'Striking an ionic crystal slides one atomic plane half a step so + faces + and − faces −, snapping the crystal cleanly along flat faces.',
      },
      {
        title: 'Mobile Ions Required for Conduction',
        explanation:
          'Solid ionic crystals insulate (locked ions); molten or aqueous (aq) states conduct strongly via mobile migrating cations and anions.',
      },
    ],
    storyResolution:
      'Dry salt has plenty of charge with zero mobility; pure water has mobility with almost zero ions—put them together and mobile electrolytes light the lamp.',
  },
  'chem-c-3-2': {
    storyTitle: 'Sharing Two Electrons Like Two Hands Clasped Warmly in Winter',
    storyHook:
      'When two chlorine atoms bump into each other, both are one electron shy of a full 8-electron shell—and neither atom is weak enough to let its twin steal an electron outright! Instead of fighting a losing tug-of-war, both overlap their outer clouds and *share* one pair right between their positive nuclei.',
    contextWhyItMatters:
      'Covalent networks and discrete molecules form atmospheric gases, fuels, medicines, DNA, plastics, and quartz rock.',
    basicsPlainLanguage:
      'Shared negative electrons sit right between two positive nuclei, pulling *both* nuclei inward like electrostatic glue! Sharing 1 pair makes a flexible single bond (F–F), sharing 2 pairs makes a shorter, stronger double bond (O=O), and sharing 3 pairs locks nitrogen gas (N≡N) into one of the toughest triple bonds in Earth’s sky—all guided by Lewis octet counting.',
    foundationalPrinciples: [
      {
        title: 'Mutual Nuclear Attraction to Shared Pairs',
        explanation:
          'A covalent bond stabilizes at the sweet-spot internuclear distance where electron-nucleus attraction balances nucleus-nucleus repulsion.',
      },
      {
        title: 'Single, Double, and Triple Bond Order',
        explanation:
          'Higher bond order (1 → 2 → 3 shared pairs) pulls nuclei *closer* together (shorter length) and requires *more* energy to snap.',
      },
      {
        title: 'Strong Inside Molecules, Gentle Between Neighbors',
        explanation:
          'Discrete molecular substances like CO₂ or sugar melt/boil easily because heating only separates neighbor molecules without breaking strong internal covalent bonds!',
      },
    ],
    storyResolution:
      'Count total valence electrons, link atoms with shared pairs to complete octets (2 for H), and Lewis structures reveal hidden molecular skeletons.',
  },
  'chem-c-3-3': {
    storyTitle: 'Why Hammering Copper Makes a Bowl While Hammering Salt Makes Dust',
    storyHook:
      'Strike a salt crystal with a blacksmith’s hammer and it shatters into powder; strike a warm copper nugget with that exact same hammer and it flattens smoothly into a gleaming bowl or stretches into kilometers of flexible wire! What keeps metal atoms from snapping apart when whole layers slide?',
    contextWhyItMatters:
      'Metallic bonding gives bridges ductile toughness, power grids electrical conductivity, and cookware rapid thermal response.',
    basicsPlainLanguage:
      'Metal atoms have low hold on their outer valence electrons, so instead of hoarding or transferring them to nonmetals, trillions of positive metal cores pool their outer electrons into one shared, mobile **"sea of delocalized electrons"** flowing freely throughout the entire solid! Slide one layer of positive cores sideways with a hammer and the flexible electron glue glides right along—zero like-charge shatter!',
    foundationalPrinciples: [
      {
        title: 'Delocalized Electron Sea Glue',
        explanation:
          'Positive metal cations sit immersed in a shared pool of mobile valence electrons rather than rigid directional bonds.',
      },
      {
        title: 'Malleability & Ductility Without Fracture',
        explanation:
          'Sliding atomic planes retain continuous electrostatic cushioning from the mobile electron sea, letting metals bend and draw into wire.',
      },
      {
        title: 'Solid-State Electrical & Thermal Conductivity',
        explanation:
          'Unlike ionic solids that must melt or dissolve first, solid metals conduct electricity and heat immediately via free-moving electrons.',
      },
    ],
    storyResolution:
      'That mobile sea of shared electrons explains in one stroke why metals shine, conduct while solid, and bend gracefully under a hammer.',
  },
  'chem-c-3-5': {
    storyTitle: 'Why CO₂ and H₂O Both Have Three Atoms, Yet Only One Bends Into a Magnet!',
    storyHook:
      'Draw carbon dioxide (O=C=O) and water (H–O–H) flat on notebook paper and both look like simple three-atom lines! Yet hold a charged static wand near a thin stream of water from a burette and the stream bends dramatically sideways—whereas liquid CO₂ (under pressure) ignores it completely! Why did water bend in 3D while CO₂ stayed ruler-straight?',
    contextWhyItMatters:
      '3D VSEPR geometry determines whether greenhouse gases absorb infrared heat, whether oils mix with water, and how enzymes recognize keys.',
    basicsPlainLanguage:
      'Electron groups around a central atom—*both* bonded neighbor atoms *and* invisible unshared lone pairs!—repel each other in 3D space to get as far apart as possible (**VSEPR**). Carbon in O=C=O has 2 electron groups (0 lone pairs on C), spreading 180° linear so its two opposite C=O tugs cancel to zero! Oxygen in H₂O has **4** electron groups (2 bonds + 2 lone pairs!), pushing into a 3D tetrahedron that leaves the atoms **bent (~104.5°)** so its bond tugs add up into a strong net dipole!',
    foundationalPrinciples: [
      {
        title: 'Count Total Electron Domains (Bonds + Lone Pairs)',
        explanation:
          '2 domains → linear (180°); 3 → trigonal planar (120°); 4 → tetrahedral (109.5°, becoming trigonal pyramidal ~107° with 1 lone pair or bent ~104.5° with 2).',
      },
      {
        title: 'Invisible Lone Pairs Still Push Atoms Aside!',
        explanation:
          'Forgetting lone pairs on central O or N is the #1 shape mistake—lone pairs occupy real 3D space and bend molecular geometry!',
      },
      {
        title: 'Vector Cancellation Decides Whole-Molecule Polarity',
        explanation:
          'Symmetric shapes (linear CO₂, tetrahedral CCl₄) cancel polar bonds into *nonpolar* molecules; asymmetric shapes (bent H₂O, pyramidal NH₃) stay *polar*!',
      },
    ],
    storyResolution:
      'Two silent lone pairs on oxygen bend water from 180° to 104.5°—preventing dipole cancellation and giving liquid water its extraordinary powers.',
  },
  'chem-c-3-6': {
    storyTitle: 'How Geckos Walk Upside Down Across Polished Glass Ceilings',
    storyHook:
      'A tokay gecko sprints effortlessly upside down across clean window glass with zero glue, zero suction cups (it works in vacuum!), and zero hooks! Its toe pads sprout millions of microscopic hairs so close to the glass that fleeting sloshes of electrons between neutral molecules hold its entire body weight aloft.',
    contextWhyItMatters:
      'Intermolecular Forces (IMFs) explain why methane is gas, water is liquid, candle wax is solid, and "like dissolves like" cleans grease or salt.',
    basicsPlainLanguage:
      'Never confuse strong bonds *inside* a molecule with gentle sticky attractions *between* neighbor molecules (**IMFs**)! Every molecule has temporary sloshing-cloud attractions (**London dispersion**, growing stronger in bigger, longer molecules with more electrons—how geckos stick and wax stays solid!). Permanent polar molecules add **dipole-dipole** attraction, and N–H, O–H, or F–H bonds unlock super-sticky **hydrogen bonding**—raising boiling points dramatically!',
    foundationalPrinciples: [
      {
        title: 'Boiling Overcomes IMFs, Never Covalent Bonds!',
        explanation:
          'Stronger attractions *between* neighbor molecules demand higher thermal energy (higher boiling point) for molecules to escape into gas.',
      },
      {
        title: 'Three-Tier IMF Hierarchy & Electron Cloud Size',
        explanation:
          'At comparable size: London dispersion (all molecules) < dipole-dipole (polar) < hydrogen bonding (H covalently bonded directly to N, O, or F); huge electron clouds make dispersion dominant in heavy oils/waxes!',
      },
      {
        title: '"Like Dissolves Like" Energetic Handshake',
        explanation:
          'Polar water welcomes polar/ionic solutes via H-bonds/ion-dipoles while squeezing nonpolar oil droplets apart into a separate layer.',
      },
    ],
    storyResolution:
      'Tiny water (18 g/mol) boils at +100 °C while heavier methane (16 g/mol) boils at −161 °C—all thanks to intermolecular hydrogen bonds.',
  },
  'chem-c-3-7': {
    storyTitle: 'Why Diamond Cuts Steel While Pencil Graphite Rubs Onto Paper—Both Pure Carbon!',
    storyHook:
      'Hold a glittering diamond engagement ring beside a soft gray #2 pencil lead: burn either one in pure oxygen and both turn 100% into CO₂—they are made of the *exact same pure carbon atoms*! How can identical atoms build both the hardest gemstone on Earth and slippery black flakes?',
    contextWhyItMatters:
      'Connecting microscopic bonding architecture to bulk melting point, hardness, solubility, and conductivity is the core predictive skill of materials science.',
    basicsPlainLanguage:
      'Architecture dictates behavior across four crystal families: **covalent networks** (diamond’s 3D C–C cage, quartz SiO₂) link every atom by tough covalent bonds (ultra-high MP, insoluble, insulating—except layered graphite’s delocalized ring electrons!); **ionic lattices** melt high and conduct *only* melted/dissolved; **metals** conduct as *solids* and bend; and **molecular solids** (sugar, dry ice) melt/sublime at low temperatures without conducting.',
    foundationalPrinciples: [
      {
        title: 'Four Distinct Solid Architectures',
        explanation:
          'Distinguish covalent network, ionic lattice, metallic solid, and discrete molecular solid before predicting any bulk property.',
      },
      {
        title: 'Conductivity Diagnostic Matrix',
        explanation:
          'Conducts as solid → metal (or graphite); conducts *only* molten/(aq) → ionic; conducts in neither state → molecular (low MP) or covalent network (very high MP).',
      },
      {
        title: 'Carbon Allotrope Proof',
        explanation:
          'Diamond’s 3D tetrahedral sp³ network locks all 4 valence e⁻ rigidly; graphite stacks flat hexagonal sheets with mobile e⁻ and weak dispersion between sliding layers.',
      },
    ],
    storyResolution:
      'Three simple bench checks—melting range, water solubility, and solid vs. aqueous conductivity—unmask invisible atomic architecture every time.',
  },
  'chem-c-3-8': {
    storyTitle: 'Four Unlabeled White Powders Found on the Lab Bench',
    storyHook:
      'Imagine four identical-looking white crystalline jars whose paper labels peeled off in humidity: table salt (NaCl), table sugar (C₁₂H₂₂O₁₁), candle paraffin shavings, and crushed quartz sand (SiO₂). Tasting lab unknowns is strictly forbidden—yet three clean five-minute tests name all four with 100% certainty!',
    contextWhyItMatters:
      'Deductive evidence elimination turns bonding theory into practical forensic, geological, and quality-control laboratory work.',
    basicsPlainLanguage:
      'Watch how each clue eliminates suspects: stir in water → salt and sugar dissolve (polar/ionic), while nonpolar wax and covalent-network sand sink/float undissolved! Dip a conductivity probe into the two clear solutions → salt lights up bright (mobile ions!), sugar stays dark (intact neutral molecules!). Warm the two insolubles gently on a 100 °C hotplate → wax melts into clear oil (weak dispersion IMFs), while quartz sand laughs at 1,700 °C!',
    foundationalPrinciples: [
      {
        title: 'Eliminate Hypotheses Systematically',
        explanation:
          'Pair solubility in polar vs. nonpolar solvent, gently heated melting behavior, and solid vs. solution electrical conductivity to isolate bonding class.',
      },
      {
        title: 'Dissolving Without Ionizing (Sugar vs. Salt)',
        explanation:
          'Polar sugar molecules dissolve readily via hydrogen bonds with water yet release *zero* free ions, testing non-conductive.',
      },
      {
        title: 'Refractory Insoluble Signature of Networks',
        explanation:
          'Insolubility in all solvents combined with ultra-high melting point and non-conduction pinpoints covalent network solids like SiO₂.',
      },
    ],
    storyResolution:
      'Four identical white powders, zero guesswork—structure-property logic turns a mystery shelf into an open-and-shut case.',
  },
  'chem-c-4-1': {
    storyTitle: 'Two Cups of Water vs. One Cup of Hair-Bleach Hydrogen Peroxide!',
    storyHook:
      'Suppose a thirsty friend asks for "two waters" (**2 H₂O**) and a careless waiter instead changes the tiny subscript number to serve **H₂O₂**! Changing the big number in front (*coefficient*) just brings a second glass of safe drinking water; changing the tiny subscript rewrites the covalent molecule itself into stinging antiseptic!',
    contextWhyItMatters:
      'Separating coefficients (how many separate packets) from subscripts (how atoms bond inside each packet) prevents the #1 mistake in balancing equations.',
    basicsPlainLanguage:
      'Read chemical notation like grocery bags: a **subscript** tells you what is stapled inside *each* bag (H₂O has 2 H and 1 O bonded together; Mg(NO₃)₂ has 1 Mg plus 2 whole NO₃ bundles = 2 N and 6 O). A front **coefficient** like **3 H₂O** simply puts 3 separate water molecules on the table—multiplying every atom count inside by 3 without altering what water is!',
    foundationalPrinciples: [
      {
        title: 'Subscripts Define Substance Identity (Hands Off!)',
        explanation:
          'Altering H₂O to H₂O₂ or CO₂ to CO invents a completely different chemical with different toxicity and reactivity.',
      },
      {
        title: 'Coefficients Count Separate Formula Units',
        explanation:
          'Front coefficient k multiplies every atom in the formula: 3 Ca(OH)₂ contains 3 Ca, 6 O, and 6 H atoms total.',
      },
      {
        title: 'Parentheses Multiply Subscripts Cleanly',
        explanation:
          'A subscript outside parentheses multiplies every element *inside* the parentheses only: Al₂(SO₄)₃ holds 2 Al, 3 S, and 12 O.',
      },
    ],
    storyResolution:
      'Keep your hands off subscripts once formulas are true, adjust front coefficients freely, and you’ll never turn drinking water into bleach.',
  },
  'chem-c-4-2': {
    storyTitle: 'Catching the Artist Who Made Atoms Appear Out of Thin Air',
    storyHook:
      'Look at a textbook cartoon showing one H₂ pair plus one O₂ pair turning into just *one* H₂O molecule—wait a second! Where did the second red oxygen sphere vanish? Calling out broken particle drawings trains your eyes to enforce conservation of mass visually before touching algebra.',
    contextWhyItMatters:
      'Particle-level stoichiometry prevents confusing "excess leftover reactant" with "wrong chemical equation."',
    basicsPlainLanguage:
      'Every colored sphere entering the reaction box *must* appear in the exit box—same count of white H spheres, same count of red O spheres! Two H₂ molecules (4 white spheres) plus one O₂ molecule (2 red spheres) rearrange cleanly into **two** H₂O molecules. And if someone threw in an extra O₂ molecule at the start? It simply floats untouched in the product box as leftover spectator O₂!',
    foundationalPrinciples: [
      {
        title: 'Sphere-for-Sphere Atom Inventory',
        explanation:
          'Count every element color in the "before" and "after" boxes—zero spheres may vanish, appear, or change color.',
      },
      {
        title: 'Respect True Diatomic & Bonded Shapes',
        explanation:
          'Draw 2 H₂ as two separate bonded pairs (OO + OO), never a four-atom chain (OOOO); draw 2 H₂O as two separate bent trios.',
      },
      {
        title: 'Leftover Unreacted Molecules Float Intact',
        explanation:
          'Real reaction vessels often start with non-stoichiometric mixes; excess reactant molecules remain unchanged alongside products.',
      },
    ],
    storyResolution:
      'When your particle boxes account for every single sphere—bonded products plus untouched leftovers—stoichiometry becomes visual common sense.',
  },
  'chem-c-4-3': {
    storyTitle: 'Assembling Bicycles From Two-Wheel Packs and Frames Without Spare Parts',
    storyHook:
      'A bike factory receives tires packed in shrink-wrapped pairs and pedals packed in sets of two. Ordering 1 frame + 1 tire-pair + 1 pedal-pair builds 1 complete bike cleanly; similarly, when CH₄ methane burns on a kitchen stove with O₂ pairs, balancing finds the smallest whole-number recipe that leaves zero orphan atoms!',
    contextWhyItMatters:
      'Balanced chemical equations are the legal contracts of industrial reactors, airbag inflators, rocket propellants, and cellular respiration.',
    basicsPlainLanguage:
      'Keep formulas sacred—adjust **only front coefficients**! A smooth habit saves minutes: balance elements that appear in just *one* reactant and *one* product first (like C and H in fuel combustion), treat intact polyatomic ion bundles like (SO₄) as single units when they stay unbroken on both sides, and save pure single elements like O₂ for dead last so adjusting them never messes up anything else!',
    foundationalPrinciples: [
      {
        title: 'Equal Atom Tallies Per Element Across the Arrow',
        explanation:
          'CH₄ + 2 O₂ → CO₂ + 2 H₂O puts 1 C, 4 H, and 4 O on *both* sides in lowest whole-number coefficients.',
      },
      {
        title: 'Save Free Elements (Like O₂) for Last',
        explanation:
          'Adjusting front coefficient on pure O₂, N₂, or Fe changes only one element tally, finishing combustion equations cleanly (clear ½ fractions by doubling all coefficients!).',
      },
      {
        title: 'Reduce to Lowest Whole-Number Ratio',
        explanation:
          '2 H₂ + 1 O₂ → 2 H₂O is standard balanced form; 4 : 2 : 4 is chemically true yet reducible by dividing through by 2.',
      },
    ],
    storyResolution:
      'Tackling unique elements first, polyatomic bundles together, and pure O₂ last turns trial-and-error frustration into a calm three-step routine.',
  },
  'chem-c-4-4': {
    storyTitle: 'Why Bakers Buy Eggs by the Dozen and Chemists Count Atoms by the "Super-Dozen"',
    storyHook:
      'Try asking a hardware clerk to count out 10,000 tiny brass washers one by one and you’ll stand there till midnight! Instead, the clerk weighs 10 washers, then scoops washers onto a scale! Atoms are so unimaginably tiny that a single sip of water holds 600,000,000,000,000,000,000,000 molecules—so chemists invented a giant counting bundle called **the mole**!',
    contextWhyItMatters:
      'Avogadro’s mole bridges invisible single-atom counts to everyday laboratory gram scales.',
    basicsPlainLanguage:
      'Just as "1 pair = 2," "1 dozen = 12," and "1 ream of paper = 500 sheets," **1 mole = 6.022 × 10²³ items** (Avogadro’s number N_A)! Why that strange-looking number? Because nature rigged it brilliantly: stack 6.022 × 10²³ carbon-12 atoms (each weighing 12 atomic mass units) onto an ordinary kitchen scale and they weigh **exactly 12.00 grams**!',
    foundationalPrinciples: [
      {
        title: 'Pure Counting Unit N = n · N_A',
        explanation:
          'One mole of *anything*—electrons, H₂O molecules, or NaCl formula units—means 6.022 × 10²³ items.',
      },
      {
        title: 'Equal Moles Mean Equal Particle Counts, *Not* Equal Grams!',
        explanation:
          '1 dozen bowling balls and 1 dozen ping-pong balls both hold 12 balls while weighing wildly different kilograms—just like 1 mol Pb (207 g) vs. 1 mol He (4 g)!',
      },
      {
        title: 'Subscripts Scale cleanly to Mole Ratios Inside Formulas',
        explanation:
          '1 mole of H₂O molecules automatically contains 2 moles of H atoms and 1 mole of O atoms (3 moles of total atoms!).',
      },
    ],
    storyResolution:
      'Stop fearing 6.022 × 10²³—treat "mole" as "chemist’s mega-dozen" designed so periodic-table numbers read directly in grams!',
  },
  'chem-c-4-5': {
    storyTitle: 'Counting Trillions of Molecules With Only a Digital Gram Balance',
    storyHook:
      'Suppose a headache tablet synthesis demands *equal numbers* of salicylic acid molecules and acetic anhydride molecules. You own zero atomic tweezers or particle counters—only a $30 digital gram balance! How do you scoop out matching molecule counts?',
    contextWhyItMatters:
      'Molar mass M (grams per mole) is the daily translation dictionary used in every wet lab, pharmacy, and battery factory on Earth.',
    basicsPlainLanguage:
      'Look up each element’s atomic weight on the periodic table and add up every atom in the formula: H₂O = 2(1.008) + 16.00 = **18.02 g/mol**, while CO₂ = 12.01 + 2(16.00) = **44.01 g/mol**! Pour 18.02 g of water into Cup A and let 44.01 g of dry ice sit in Cup B: even though Cup B weighs more than twice as much, *both cups hold the exact same 1.00 mole of molecules*!',
    foundationalPrinciples: [
      {
        title: 'Formula Sum Equals Grams Per Mole (M)',
        explanation:
          'Summing atomic masses across all atoms in a formula gives molar mass M in g/mol numerically identical to molecular mass in u.',
      },
      {
        title: 'Two-Way Mass-Mole Bridge n = m / M',
        explanation:
          'Divide sample grams m by molar mass M to get moles n; multiply desired moles n by M to get grams to weigh on the balance (m = n · M).',
      },
      {
        title: 'Mass Percent Composition Check',
        explanation:
          'Element mass % = (mass of element in 1 mol compound / M_compound) × 100% stays constant across every pure sample.',
      },
    ],
    storyResolution:
      'Molar mass turns every digital balance into an atom counter—weigh grams, divide by g/mol, and count moles cleanly.',
  },
  'chem-c-4-6': {
    storyTitle: 'Why You Can Never Convert Grams Straight Across an Equation Without Crossing the Mole Bridge!',
    storyHook:
      'In **2 H₂ + O₂ → 2 H₂O**, a rushed student sees the "2 : 1" front numbers and mixes 20 grams of hydrogen with 10 grams of oxygen—then wonders why tons of unburned hydrogen gas are left over! Balanced equations count *molecules and moles*, never raw grams!',
    contextWhyItMatters:
      'Stoichiometry sizes life-support oxygen scrubbers on spacecraft (LiOH absorbing astronaut CO₂), airbag sodium azide charges, and concrete kilns.',
    basicsPlainLanguage:
      'Think of a balanced equation as a sandwich recipe written strictly in *counts* (2 slices bread + 1 slice cheese → 1 sandwich), even though bread and cheese slices weigh different grams! To predict product grams from reactant grams, always walk the three-step **Mole Bridge**: **Grams A → Moles A (÷ M_A) → Moles B (× coeff ratio B/A) → Grams B (× M_B)**.',
    foundationalPrinciples: [
      {
        title: 'Coefficients Give Exact Mole-to-Mole Ratios',
        explanation:
          'In N₂ + 3 H₂ → 2 NH₃, every 3 moles of H₂ consumed produce exactly 2 moles of NH₃ (conversion factor: 2 mol NH₃ / 3 mol H₂).',
      },
      {
        title: 'Never Multiply Coefficients Directly Onto Grams!',
        explanation:
          'Because 1 mol H₂ weighs 2 g while 1 mol O₂ weighs 32 g, mass ratios differ starkly from coefficient count ratios—always cross in moles!',
      },
      {
        title: 'Total Mass In Still Equals Total Mass Out',
        explanation:
          '4.03 g H₂ (2 mol) + 32.00 g O₂ (1 mol) = 36.03 g H₂O (2 mol): moles can change (3 mol gas → 2 mol water), yet total grams never flinch!',
      },
    ],
    storyResolution:
      'Grams → Moles → Mole Ratio → Grams: cross the Mole Bridge faithfully and chemical recipes scale cleanly from milligrams to freight trains.',
  },
  'chem-c-4-7': {
    storyTitle: 'Eight Hot Dogs, Six Buns, and Why Extra Ketchup Can’t Make Seven!',
    storyHook:
      'Open the picnic cooler: one pack holds **8 hot dogs** and one bag holds **6 buns**. How many complete hot-dog-in-bun meals can you serve? **Six**—and 2 lonely hot dogs sit left over on the plate! Notice a trap here: 8 > 6, yet having *fewer* starting grams doesn’t automatically decide who runs out first when recipes call for 2 slices of bread per 1 patty!',
    contextWhyItMatters:
      'Industrial chemists deliberately make the cheap reactant (like air O₂) *excess* so 100% of an expensive pharmaceutical or platinum precursor reacts completely.',
    basicsPlainLanguage:
      'Whenever two reactants are mixed together, convert both to moles and ask: **"How much product could each reactant build if the other were unlimited?"** Whichever reactant runs out first is the **limiting reactant**—it shuts down the factory and sets the true maximum (*theoretical*) yield! Meanwhile, part of the **excess reactant** floats untouched at the end.',
    foundationalPrinciples: [
      {
        title: 'Smaller *Possible Product* Identifies the Limiter',
        explanation:
          'Never guess the limiting reactant from raw starting grams or raw moles alone—divide moles by stoichiometric coefficient (n_i / ν_i) or compute product moles from each!',
      },
      {
        title: 'Limiting Reactant Governs All Products & Consumed Amounts',
        explanation:
          'Once the limiting reactant hits zero, the reaction stops dead regardless of how much excess partner remains.',
      },
      {
        title: 'Leftover Excess = Initial − Consumed',
        explanation:
          'Use the limiting reactant’s mole ratio to calculate how much partner actually reacted, then subtract from initial partner amount.',
      },
    ],
    storyResolution:
      'Check how many finished sandwiches each ingredient can build—the smallest stack wins the truth and leaves exact leftovers on the plate.',
  },
  'chem-c-4-8': {
    storyTitle: 'Why Cookie Batter Stuck to the Mixing Bowl Means 22 Cookies Instead of 24',
    storyHook:
      'Your recipe math promises *exactly* 24 chocolate-chip cookies from your flour and butter (*theoretical yield*). Yet some dough clings to the wooden spoon, one cookie crumbles sticking to the pan, and you pull **22** whole cookies onto the cooling rack (*actual yield*). In real flasks, side reactions, reversible equilibria, and filter transfers take that exact toll!',
    contextWhyItMatters:
      'Percent yield drives green chemistry, drug synthesis cost, and diagnosing whether wet crystals were weighed before drying.',
    basicsPlainLanguage:
      '**Theoretical yield** is the 100% ceiling calculated on paper from your limiting reactant. **Actual yield** is what you physically weigh on the lab scale after isolating and purifying your product. Divide actual by theoretical times 100% to score **percent yield**—and if a student ever reports *108% yield*, you immediately know residual water or impurity is still hiding in the wet crystals!',
    foundationalPrinciples: [
      {
        title: 'Percent Yield = (Actual / Theoretical) × 100%',
        explanation:
          'Both actual and theoretical yields must be expressed in matching units (both grams or both moles of the *same* product).',
      },
      {
        title: 'Honest Ceiling of 100% for Pure Product',
        explanation:
          'Side reactions, incomplete equilibrium, and transfer losses keep true purified yield ≤ 100%; >100% diagnoses trapped solvent or unwashed byproduct!',
      },
      {
        title: 'Multi-Step Yield Multiplication',
        explanation:
          'Three sequential 80%-yield steps deliver 0.80 × 0.80 × 0.80 = 51.2% overall—explaining why drug chemists prize short, high-yielding routes.',
      },
    ],
    storyResolution:
      'Comparing paper theoretical ceiling against real scale recovery tells chemists how cleanly a reaction ran—and catches wet filter cakes instantly.',
  },
  'chem-c-5-1': {
    storyTitle: 'Billions of Invisible Tennis Balls Drumming Inside a Bike Tire',
    storyHook:
      'Squeeze a pumped-up bicycle tire with your thumb: it feels springy and firm as solid rubber, even though inside sits nothing but invisible air! What is pushing outward so steadily against every square millimeter of inner tube?',
    contextWhyItMatters:
      'Kinetic Molecular Theory (KMT) turns gas pressure and Kelvin temperature from dial numbers into vivid microscopic collisions.',
    basicsPlainLanguage:
      'Trillions of gas molecules zoom around inside the tire at ~500 meters per second, ricocheting elastically off the rubber walls billions of times each microsecond—that steady drumroll of impacts per area *is* gas pressure! Notice something astonishing: at the same Kelvin temperature, light helium atoms zoom fast while heavy xenon atoms lumber slower so *both carry the exact same average kinetic energy* (∝ T)!',
    foundationalPrinciples: [
      {
        title: 'Wall Collisions Create Macroscopic Pressure',
        explanation:
          'Gas pressure rises whenever particles strike walls *more frequently* (more moles n or smaller volume V) or *harder/faster* (higher Kelvin T).',
      },
      {
        title: 'Kelvin Temperature Tracks Average Kinetic Energy',
        explanation:
          'Average translational kinetic energy KE_avg = (3/2)k_B T depends *strictly on absolute temperature T (in K)*, identical across H₂, N₂, and CO₂ at 300 K!',
      },
      {
        title: 'Lighter Gas Molecules Move Faster at Equal T',
        explanation:
          'Because ½mv² matches at equal T, low-molar-mass H₂ or He zips several times faster than heavy O₂ or SF₆.',
      },
    ],
    storyResolution:
      'Every PSI on a tire gauge is the tireless drumbeat of elastic molecular ricochets powered by Kelvin thermal motion.',
  },
  'chem-c-5-2': {
    storyTitle: 'Why Sealed Bagged Chips Puff Like Pillows Driving Up a Mountain Pass',
    storyHook:
      'Pack a sealed bag of potato chips at sea level and drive up a 3,000-meter mountain pass: the bag swells taut as a drum without adding a single crumb or breath of air! Leave a basketball outside on a frosty winter night instead and it goes noticeably soft by morning—always measured in **Kelvins**, because gas volume doesn’t shrink to zero at 0 °C icy weather!',
    contextWhyItMatters:
      'PV = nRT unifies scuba tank safety, weather balloons, internal combustion engines, and gas stoichiometry.',
    basicsPlainLanguage:
      'Squeeze volume smaller at fixed T and collisions crowd up (**P ↑ as V ↓**, Boyle’s law); warm a flexible balloon in hot water and faster impacts push walls outward (**V ↑ proportional to Kelvin T**, Charles’s law); pump in more moles n and pressure/volume climbs proportionally. One master equation holds every gas law inside it: **PV = nRT**!',
    foundationalPrinciples: [
      {
        title: 'Mandatory Absolute Kelvin Scale (K = °C + 273.15)',
        explanation:
          'Warming a gas from 20 °C (293 K) to 40 °C (313 K) raises pressure by 313/293 (+6.8%), *never* 2×! Plugging Celsius into gas laws causes wild errors and negative volumes.',
      },
      {
        title: 'Ideal Gas Law PV = nRT & Combined P₁V₁/T₁ = P₂V₂/T₂',
        explanation:
          'Match gas constant R units carefully (R = 0.08206 L·atm/(mol·K) pairs liters, atmospheres, moles, and kelvins).',
      },
      {
        title: 'High-Pressure / Low-T Real-Gas Limits',
        explanation:
          'Gases behave most ideally at low pressure and high temperature where particle volume and sticky IMFs stay negligible.',
      },
    ],
    storyResolution:
      'Convert Celsius to Kelvin first every single time, and PV = nRT predicts mountain chip bags, scuba tanks, and weather balloons seamlessly.',
  },
  'chem-c-5-3': {
    storyTitle: 'Both Salt and Sugar Vanish Crystal-Clear in Water—Yet Secretly Do Opposite Things!',
    storyHook:
      'Stir one spoonful of white salt into Cup A and one spoonful of white sugar into Cup B: both disappear completely into crystal-clear, colorless liquid that passes untouched through filter paper! Look with submicroscopic glasses, however, and Cup A split every pair apart while Cup B kept every 45-atom molecule 100% intact!',
    contextWhyItMatters:
      'Distinguishing *ionic dissociation* from *molecular dispersion* controls osmotic pressure in IV drips, freezing-point road de-icing, and solution conductivity.',
    basicsPlainLanguage:
      'When ionic **NaCl(s)** hits water, polar water molecules surround and pull the lattice apart into **two separate hydrated ions** per unit: Na⁺(aq) (hugged by negative O elbows!) and Cl⁻(aq) (hugged by positive H hands!). When covalent **C₁₂H₂₂O₁₁(s)** sugar hits water, water hydrogen-bonds around each whole neutral molecule, lifting intact molecules apart from neighbors *without* breaking a single covalent bond!',
    foundationalPrinciples: [
      {
        title: 'Ionic Dissociation Multiplies Free Particle Count',
        explanation:
          '1 mol NaCl(s) yields 2 mol aqueous ions (1 Na⁺ + 1 Cl⁻); 1 mol CaCl₂(s) yields **3 mol** ions (1 Ca²⁺ + 2 Cl⁻—never "Cl₂²⁻"!).',
      },
      {
        title: 'Non-Electrolyte Molecules Disperse Intact',
        explanation:
          '1 mol glucose or sucrose dissolves into 1 mol neutral hydrated molecules with zero free ions.',
      },
      {
        title: 'Ion-Dipole Orientation Shells',
        explanation:
          'Water’s δ⁻ oxygen faces positive cations (Na⁺) while water’s δ⁺ hydrogens point inward toward negative anions (Cl⁻).',
      },
    ],
    storyResolution:
      'Clear doesn’t mean identical—counting whether 1 mole split into 2 or 3 hydrated ions versus 1 intact molecule unlocks solution behavior.',
  },
  'chem-c-5-4': {
    storyTitle: 'Why Warm Soda Goes Flat Fast While Hot Tea Dissolves Extra Sugar!',
    storyHook:
      'Ever notice a quirky contradiction in your own kitchen? Heating iced tea into hot tea lets you dissolve *way more* solid sugar before grains pile up on the bottom—yet leaving cold fizzy cola out in warm summer sun drives dissolved CO₂ gas *out* of the liquid until it tastes completely flat!',
    contextWhyItMatters:
      'Opposite temperature solubility rules for solids vs. gases explain thermal river pollution suffocating trout, rock-candy crystallization, and deep-sea "bends."',
    basicsPlainLanguage:
      'Every solvent has a **saturation ceiling** at a given temperature where dissolving and recrystallizing balance. Most *solids* dissolve better in hotter water because extra thermal energy helps pull crystal lattices apart. *Gases* do the exact opposite: gas molecules are already free, so heating gives dissolved O₂ or CO₂ extra kinetic punch to escape out of the liquid into the air—while higher gas pressure above the liquid pushes more gas *in* (why soda cans hiss when popped open!).',
    foundationalPrinciples: [
      {
        title: 'Unsaturated, Saturated, and Supersaturated States',
        explanation:
          'Below the solubility curve all solute dissolves; *on* the curve dynamic equilibrium holds with excess solid; carefully cooled *above* the curve triggers rapid crystallization on a seed!',
      },
      {
        title: 'Opposite Thermal Trends: Solids Up, Gases Down',
        explanation:
          'Warming water boosts solubility of most ionic/molecular solids while *lowering* dissolved O₂ and CO₂ gas solubility.',
      },
      {
        title: 'Henry’s Law Pressure Push for Gases',
        explanation:
          'Dissolved gas concentration grows proportionally with partial pressure of that gas above the liquid—releasing pressure triggers effervescent fizz.',
      },
    ],
    storyResolution:
      'Hot water frees solid crystals yet kicks restless gas molecules into the air—explaining sweet hot tea and cold fizzy soda in one breath.',
  },
  'chem-c-5-5': {
    storyTitle: 'Why You Top Up to the 1.00-Liter Line Instead of Dumping In 1.00 Liter of Water',
    storyHook:
      'Watch a rookie chemist try to make 1.00 M salt solution: they weigh 1.00 mole of salt into a beaker and pour **1.00 L of pure water** on top—ending up at 1.02 liters total and the *wrong* concentration! Seasoned chemists dissolve in half the water inside a narrow-necked volumetric flask first, swirl, and top up carefully until the *final solution* kisses the 1.000 L mark.',
    contextWhyItMatters:
      'Molarity (M = mol / L_solution) lets chemists dispense exact moles of reactant simply by measuring milliliters of liquid!',
    basicsPlainLanguage:
      'Sweetness of lemonade depends on the *ratio* of lemon-sugar moles per liter of finished drink (**Molarity M = n / V_L**). Pour half your pitcher into a small cup: did the taste get half as sweet? No! Concentration *M* stayed identical while moles *n* split in half because volume *V* halved!',
    foundationalPrinciples: [
      {
        title: 'Moles Per Liter of *Total Solution* (M = n / V_L)',
        explanation:
          'Always convert milliliters to liters (÷ 1000) and divide moles of solute by final *solution* volume, never added solvent volume alone.',
      },
      {
        title: 'Volume Times Molarity Dispenses Exact Moles (n = M · V_L)',
        explanation:
          'Pipetting 25.0 mL (0.0250 L) of 0.200 M solution delivers precisely 0.00500 mol of solute.',
      },
      {
        title: 'Individual Ion Molarity Multiplies by Subscript!',
        explanation:
          'In 0.30 M Na₂SO₄(aq), sulfate [SO₄²⁻] = 0.30 M while sodium ion concentration [Na⁺] = **0.60 M**!',
      },
    ],
    storyResolution:
      'Dissolve first, top up to the total-solution calibration line last, and every milliliter poured carries a known count of moles.',
  },
  'chem-c-5-6': {
    storyTitle: 'Stretching One Can of Frozen Orange Concentrate Into a Whole Pitcher',
    storyHook:
      'Dump one small frozen can of orange concentrate into a pitcher and add three cans of plain cold water. How much actual orange pulp and vitamin C is swimming in the full pitcher compared to the tiny starting can? **The exact same amount**—spread across four times the volume at one-quarter the intensity!',
    contextWhyItMatters:
      'Diluting concentrated stock solutions (M₁V₁ = M₂V₂) saves shelf space and enables serial dilutions across pharmacology and microbiology.',
    basicsPlainLanguage:
      'Adding pure water adds *zero* extra solute moles—so **moles before dilution equals moles after dilution** (n₁ = n₂ → **M₁V₁ = M₂V₂**)! Notice V₂ is the *final total volume* after mixing, so turning 50 mL of 6.0 M stock into 300 mL of 1.0 M solution means adding ~250 mL of water (and with concentrated acids, always **Add Acid slowly to Water** so heat disperses safely into cool bulk water!).',
    foundationalPrinciples: [
      {
        title: 'Solute Moles Stay Invariant (M₁V₁ = M₂V₂)',
        explanation:
          'Use M₁V₁ = M₂V₂ *strictly* for solvent-only dilutions (never blindly across non-1:1 chemical titrations without mole ratios!).',
      },
      {
        title: 'V₂ Means Final Total Volume, Not Added Water Alone',
        explanation:
          'Diluting 10 mL tenfold to V₂ = 100 mL requires adding ~90 mL of water up to the 100 mL volumetric mark, not 100 mL on top of 10 mL!',
      },
      {
        title: 'Evaporation Reverses Dilution',
        explanation:
          'Letting pure water evaporate shrinks V₂ while keeping nonvolatile solute moles fixed, *raising* molarity until saturation.',
      },
    ],
    storyResolution:
      'Same oranges in a bigger pitcher: lock n₁ = n₂ in mind and stock dilutions become effortless mental math.',
  },
  'chem-c-5-7': {
    storyTitle: 'Why Vinegar Glows Dimly on a Conductivity Tester While Saltwater Blazes!',
    storyHook:
      'Dip a lightbulb conductivity probe into 0.1 M hydrochloric acid (HCl) or saltwater: **blazing bright**! Dip into 0.1 M sugar water: **completely dark**! Now dip into 0.1 M kitchen vinegar (acetic acid) at the *exact same concentration*: a gentle **dim orange glow**! Why did vinegar stop halfway?',
    contextWhyItMatters:
      'Strong, weak, and non-electrolytes govern blood buffers, battery internal resistance, and acid strength vs. concentration.',
    basicsPlainLanguage:
      'Conductivity counts how many *free mobile ions* actually swim in solution right now! **Strong electrolytes** (soluble salts like NaCl, strong acids like HCl/HNO₃) dissociate ~100% into ions (one-way arrow →). **Weak electrolytes** (weak acids/bases like acetic acid CH₃COOH or NH₃) keep ~99% of their molecules intact while only ~1% ionize in reversible equilibrium (⇌), producing a dim glow! **Non-electrolytes** (sugar, ethanol) make zero ions.',
    foundationalPrinciples: [
      {
        title: 'Percent Ionization Separates Strong From Weak',
        explanation:
          '"Strong" vs. "weak" describes *completeness of ionization* (100% → vs. partial ⇌), *never* diluted vs. concentrated molarity!',
      },
      {
        title: 'Three-Tier Particle Diagrams',
        explanation:
          'Strong electrolyte shows 100% separated hydrated ions; weak electrolyte shows mostly intact molecules plus a tiny handful of ions; non-electrolyte shows 100% intact molecules.',
      },
      {
        title: 'Insoluble Ionic Solids Barely Conduct Despite Ionic Bonds',
        explanation:
          'Even though AgCl(s) or CaCO₃(s) is ionic, ultra-low solubility puts almost zero mobile ions into water.',
      },
    ],
    storyResolution:
      'One bulb test peeks straight into the beaker: dark = intact molecules, dim = 1% reversible ionizers, bright = 100% free ions.',
  },
  'chem-c-5-8': {
    storyTitle: 'Two Crystal-Clear Liquids Meet and Instant Snow Falls Inside the Beaker!',
    storyHook:
      'Pour water-clear potassium iodide solution into water-clear lead(II) nitrate solution: before the first drop hits the bottom, brilliant canary-yellow "snow" billows across the beaker! Meanwhile, two silent ion types swim right past the action without changing a hair.',
    contextWhyItMatters:
      'Precipitation stoichiometry removes toxic heavy metals from wastewater, softens hard tap water, and measures chloride in oceanography.',
    basicsPlainLanguage:
      'Before mixing, four hydrated ions swim freely: Pb²⁺, NO₃⁻, K⁺, and I⁻. When Pb²⁺ bumps into two I⁻ ions, their crystal attraction beats water’s pull, snapping into insoluble solid **PbI₂(s)** precipitate! Meanwhile K⁺ and NO₃⁻ stay dissolved unchanged before and after (**spectator ions**)—canceling out to leave the clean **net ionic equation**: Pb²⁺(aq) + 2 I⁻(aq) → PbI₂(s)!',
    foundationalPrinciples: [
      {
        title: 'Net Ionic Equations Highlight Real Bond Action',
        explanation:
          'Crossing out unchanged aqueous spectator ions reveals the exact ion partnership driving precipitation (or H⁺ + OH⁻ → H₂O neutralization).',
      },
      {
        title: 'Moles From M · V Feed Limiting-Reactant Math',
        explanation:
          'Initial ion moles n = M · V_L from each bottle determine which precipitating ion runs out first, while remaining ions divide by *combined* V₁ + V₂.',
      },
      {
        title: 'Always Soluble Benchmarks (Na⁺, K⁺, NH₄⁺, NO₃⁻)',
        explanation:
          'Alkali metal cations, ammonium, and nitrate salts stay soluble in water—making them reliable spectator partners.',
      },
    ],
    storyResolution:
      'Strip away the spectators and combine M·V with limiting reactants: solution chemistry merges everything you built in Chapters 3, 4, and 5.',
  },
  'chem-c-6-1': {
    storyTitle: 'Debunking the Famous Myth That "Breaking Bonds Releases Energy!"',
    storyHook:
      'Pull two strong fridge magnets apart with your fingers: did pulling them apart shoot energy *out*, or did it cost your muscles effort while letting them *snap together* released a sharp *clack*? Every year students hear "breaking ATP bonds releases energy" and get chemistry completely upside down!',
    contextWhyItMatters:
      'Enthalpy ΔH accounting powers chemical hand warmers, cold instant injury packs, jet fuels, and metabolic biochemistry.',
    basicsPlainLanguage:
      'Memorize four golden words: **Breaking costs; making pays!** Pulling bonded atoms *apart* **always absorbs energy** (+); letting new stronger bonds *snap together* **always releases energy** (−)! Whether an overall reaction warms your hands (**exothermic**, ΔH < 0) or chills the beaker (**endothermic**, ΔH > 0) simply depends on whether new product bonds pay back *more* energy than breaking old reactant bonds cost!',
    foundationalPrinciples: [
      {
        title: 'Bond Breaking Is Endothermic (+); Bond Forming Is Exothermic (−)',
        explanation:
          'Snapping a stable chemical bond *never* releases energy on its own; energy release comes strictly when weaker reactants rearrange into *stronger, lower-energy* product bonds!',
      },
      {
        title: 'System vs. Thermometer Surroundings Sign',
        explanation:
          'Exothermic (ΔH < 0) sheds chemical potential energy from molecules *into* surrounding water/air, making the thermometer *climb*; endothermic (ΔH > 0) steals surrounding heat so the beaker feels *cold*!',
      },
      {
        title: 'Reaction Coordinate Hill & Drop',
        explanation:
          'Net ΔH = E_products − E_reactants ≈ Σ(bonds broken) − Σ(bonds formed).',
      },
    ],
    storyResolution:
      'ATP and campfire wood power work not because breaking a bond squirts magic energy, but because weaker bonds trade into much stronger C=O and O–H bonds!',
  },
  'chem-c-6-2': {
    storyTitle: 'Why a Solid Flour Sack Sits Safe While Airborne Flour Dust Explodes!',
    storyHook:
      'Hold a lit match to a compact pile of white wheat flour in a bowl and it barely chars brown. Blow that exact same spoonful of flour into a fine mist suspended in air near a candle flame inside a grain silo—and a fireball roars across the chamber! Same flour, same oxygen, wildly different reaction speed!',
    contextWhyItMatters:
      'Collision theory lets engineers speed up sluggish industrial syntheses and slow down food spoilage, battery degradation, and runaway hazards.',
    basicsPlainLanguage:
      'Molecules can’t react across a room by telepathy—they must physically **collide**, hit in the **right 3D orientation**, and smash hard enough to clear a minimum energy hurdle! Raise concentration/pressure or grind solids into fine powder (more exposed surface area!) and collision frequency jumps; raise temperature and not only do particles collide slightly more often, a *vastly larger fraction* clear the energy hurdle!',
    foundationalPrinciples: [
      {
        title: 'Three Requirements for Productive Collisions',
        explanation:
          'Reactant particles must (1) collide, (2) align reactive atoms properly in 3D, and (3) collide with kinetic energy ≥ activation barrier E_a.',
      },
      {
        title: 'Concentration & Surface Area Multiply Frequency',
        explanation:
          'Higher molarity, higher gas pressure, and finer solid particle size pack more collisions into every second.',
      },
      {
        title: 'Temperature Exponentially Boosts High-Energy Tail',
        explanation:
          'Warming by just 10 °C often doubles reaction rate primarily because the Maxwell-Boltzmann tail of molecules exceeding E_a surges dramatically!',
      },
    ],
    storyResolution:
      'Grinding solid flour into airborne mist exposed millions of times more surface area to oxygen collisions—turning slow char into an instant flash.',
  },
  'chem-c-6-3': {
    storyTitle: 'Why This Paper Notebook Isn’t Bursting Into Flames Right Now!',
    storyHook:
      'Right now, cellulose paper or cotton clothing next to you sits bathed in 21% oxygen gas—and turning paper + O₂ into CO₂ + H₂O is massively exothermic! Why doesn’t every library on Earth spontaneously burst into flames at 20 °C without waiting for a match?',
    contextWhyItMatters:
      'Activation energy E_a keeps fuels, batteries, and human cells stable until triggered—while catalysts (car converters, enzymes) carve low-energy mountain tunnels.',
    basicsPlainLanguage:
      'Even rolling downhill to a lower valley requires pushing a boulder over a starting **hilltop** first (**activation energy E_a**—stretching and partially breaking old bonds in a fleeting transition state!). A match supplies initial heat to push the first molecules over E_a; even cleverer, a **catalyst** (like platinum in car exhaust or amylase in saliva) opens an alternative pathway with a **lower hilltop E_a** without getting used up or changing start/end valleys (ΔH)!',
    foundationalPrinciples: [
      {
        title: 'Activation Barrier E_a Controls Rate, Not ΔH!',
        explanation:
          'Huge E_a makes even strongly exothermic reactions (diamond → graphite, paper + O₂) kinetically frozen at room temperature.',
      },
      {
        title: 'Catalysts Lower E_a in *Both* Directions Without Shifting ΔH',
        explanation:
          'A catalyst provides an alternative lower-energy transition state, speeding forward and reverse rates equally while regenerating intact at the end.',
      },
      {
        title: 'Uncatalyzed vs. Catalyzed Profile Invariants',
        explanation:
          'Reactant energy, product energy, and net ΔH stay 100% identical with a catalyst—only peak barrier height drops.',
      },
    ],
    storyResolution:
      'Thank activation barriers that libraries don’t self-ignite—and thank enzyme catalysts for carving tunnels low enough to digest lunch at 37 °C!',
  },
  'chem-c-6-4': {
    storyTitle: 'A Packed Mall Store Whose Headcount Stays Steady at 200 Shoppers All Afternoon',
    storyHook:
      'Count shoppers inside a busy department store at 1:00 p.m.: 200 people. Count again at 2:00 p.m.: still 200 people! Did everyone freeze like mannequins for an hour? No—ten shoppers walked *in* the front revolving door every minute while ten shoppers walked *out*! Drop a broken crystal into a saturated jar and watch its jagged corners heal smooth at constant weight—proof atoms never stopped moving!',
    contextWhyItMatters:
      'Dynamic chemical equilibrium governs reversible ammonia synthesis, ocean carbonate buffering, hemoglobin oxygen transport, and rechargeable batteries.',
    basicsPlainLanguage:
      'Reversible reactions (A ⇌ B) run down a two-way street: as reactant A builds product B, rising [B] starts reacting *backward* into A! Eventually **forward rate equals reverse rate** (both non-zero!), locking macroscopic concentrations steady. Careful: **equal rates NEVER requires equal amounts**—an equilibrium constant **K ≫ 1** means mostly products at balance, whereas **K ≪ 1** means mostly reactants!',
    foundationalPrinciples: [
      {
        title: 'Equal Forward & Reverse Rates (Both Non-Zero!)',
        explanation:
          'At dynamic equilibrium, microscopic forward and reverse reactions continue ceaselessly at matching rates so macroscopic concentrations plateau constant.',
      },
      {
        title: 'Constant Amounts ≠ Equal Amounts!',
        explanation:
          'Equilibrium means d[A]/dt = 0 (flat horizontal lines on concentration vs. time), *not* [reactants] = [products]!',
      },
      {
        title: 'Magnitude of K Reveals Favored Side',
        explanation:
          'In K = [products]^p / [reactants]^r (omitting pure solids and pure liquids!), K ≫ 1 favors products at equilibrium while K ≪ 1 favors reactants.',
      },
    ],
    storyResolution:
      'Calm macroscopic stillness hides tireless two-way traffic—where matching forward and reverse rates hold the balance steady.',
  },
  'chem-c-6-5': {
    storyTitle: 'Nudging a Balanced Seesaw—and Watching Chemistry Push Right Back!',
    storyHook:
      'In 1909, Fritz Haber faced a cruel tug-of-war feeding the world with synthetic fertilizer (**N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) + heat**): heating speeds up sluggish N≡N bond breaking, yet run *too* hot and equilibrium pushes ammonia *backward* apart! Squeezing 4 gas moles down into 2 gas moles at 200 atmospheres nudged nature forward onto ammonia’s side.',
    contextWhyItMatters:
      'Le Chatelier’s Principle lets chemical engineers, oceanographers, and physicians predict instantly how disturbed equilibria respond.',
    basicsPlainLanguage:
      'Disturb a system resting at equilibrium and it shifts in whichever direction **partially counteracts your disturbance**: dump in extra reactant → shifts right to consume some; drain off product → shifts right to make more; squeeze gas volume smaller (higher P) → shifts toward **fewer gas moles**; add heat (raise T) → shifts in the **endothermic** direction (treating "heat" like a reactant or product—the *only* change that alters K itself!).',
    foundationalPrinciples: [
      {
        title: 'Concentration & Pressure Shifts Keep K Constant',
        explanation:
          'Adding reactant, removing product, or compressing toward fewer gas moles shifts reaction quotient Q back toward unchanged K.',
      },
      {
        title: 'Temperature Shifts Change K Directly',
        explanation:
          'Warming favors the endothermic direction (raising K for endothermic, lowering K for exothermic).',
      },
      {
        title: 'Catalysts & Inert Gases at Fixed V Cause *Zero* Shift!',
        explanation:
          'Adding a catalyst reaches the *exact same* equilibrium faster without shifting amounts; adding unreactive argon at constant rigid volume leaves partial pressures untouched.',
      },
    ],
    storyResolution:
      'Treat heat as a product in exothermic reactions and count gas moles across ⇌: Le Chatelier turns industrial reactor tuning into clean intuition.',
  },
  'chem-c-6-6': {
    storyTitle: 'Why pH 3 Lemon Juice Is *One Hundred Times* More Acidic Than pH 5 Black Coffee!',
    storyHook:
      'Compare black coffee (pH 5) to fresh lemon juice (pH 3): "5 minus 3 is only 2 steps," someone shrugs, expecting twice the tartness. Taste both straight and pucker up—every single pH unit is a **power of ten**, making pH 3 **10 × 10 = 100 times** higher in hydronium H₃O⁺ ions!',
    contextWhyItMatters:
      'Logarithmic pH governs human blood survival (7.35–7.45!), soil crop fertility, coral reef calcification, and acid-base neutralization.',
    basicsPlainLanguage:
      'In Brønsted-Lowry terms, an **acid donates H⁺** protons and a **base accepts H⁺** protons (or furnishes OH⁻ in water). Because [H⁺] spans 14 orders of magnitude from 1 M battery acid to 10⁻¹⁴ M drain cleaner, Sørensen compressed powers of ten onto **pH = −log₁₀[H⁺]**! Watch the minus sign: **more [H⁺] means LOWER pH** (< 7 acidic, 7.00 neutral at 25 °C, > 7 basic), and mixing acid + base neutralizes H⁺ + OH⁻ → H₂O!',
    foundationalPrinciples: [
      {
        title: 'Inverse Tenfold Scale: −1 pH Unit = 10× [H⁺]',
        explanation:
          'Because pH = −log₁₀[H⁺], dropping from pH 6 to pH 3 multiplies [H⁺] by **1,000×**; diluting a strong acid 10× with water raises pH by +1 unit toward 7.',
      },
      {
        title: 'Proton Donor vs. Proton Acceptor & Water Autoionization',
        explanation:
          'At 25 °C, [H⁺][OH⁻] = 1.0 × 10⁻¹⁴ (so pH + pOH = 14.00): raising [H⁺] automatically pushes [OH⁻] down proportionally.',
      },
      {
        title: 'pH ≠ Intrinsic Acid Strength Alone!',
        explanation:
          'A very dilute strong acid (10⁻⁵ M HCl, pH 5) can have higher pH than a concentrated weak acid (1 M vinegar, pH ~2.4)—concentration and K_a both matter!',
      },
    ],
    storyResolution:
      'Respect the minus sign and powers of ten in −log[H⁺], and a single number from 0 to 14 tells the whole proton story.',
  },
  'chem-c-6-7': {
    storyTitle: 'Dropping Dull Copper Wire Into Clear Silver Nitrate—and Growing Glittering Silver Trees!',
    storyHook:
      'Coil bare orange copper wire into a jar of colorless silver nitrate solution and watch magic unfold in minutes: delicate, sparkling needles of pure metallic silver sprout like frost branches off the wire while the clear water slowly turns sapphire blue! No flame, no battery—just silent electron robbery.',
    contextWhyItMatters:
      'Oxidation-reduction (redox) drives every phone battery, hydrogen fuel cell, photosynthesis electron chain, rust prevention, and metal smelting.',
    basicsPlainLanguage:
      'Remember **OIL RIG**: **Oxidation Is Loss** of electrons (oxidation state goes *up*: Cu⁰ → Cu²⁺ + 2e⁻, turning water blue!), and **Reduction Is Gain** of electrons (charge/oxidation state *reduces* downward: 2 Ag⁺ + 2e⁻ → 2 Ag⁰ silver needles!). Oxidation and reduction are inseparable dance partners—electrons can never vanish into water without an acceptor catching every single one! Separate the two halves into connected beakers with a wire and salt bridge, and those traveling electrons power your phone (**galvanic cell**)!',
    foundationalPrinciples: [
      {
        title: 'OIL RIG: Electron Loss Always Equals Electron Gain',
        explanation:
          'Oxidation raises oxidation number via e⁻ loss; reduction lowers oxidation number via e⁻ gain—balanced redox equations conserve *both* atoms and total charge!',
      },
      {
        title: 'Oxidation-State Bookkeeping Rules',
        explanation:
          'Pure elements = 0 (O₂, Cu, Fe); monatomic ions = ion charge; combined O usually −2, H usually +1—summing to overall molecule/ion charge.',
      },
      {
        title: 'Separating Half-Reactions Creates Batteries',
        explanation:
          'Routing spontaneous redox electron transfer through an external wire from anode (oxidation) to cathode (reduction) converts ΔG directly into electrical work.',
      },
    ],
    storyResolution:
      'Sparkling silver needles + sapphire Cu²⁺ water = two electrons handed cleanly from copper to two silver ions—the beating heart of electrochemistry.',
  },
  'chem-c-6-8': {
    storyTitle: 'Investigating the Mystery Fish Stress at Odyssey Lake',
    storyHook:
      'Early one August heatwave, rangers at Odyssey Lake bring three urgent water bottles to your field bench: shallow cove water is warm and cloudy after runoff from an old mine trail, pH has drifted down, and trout are gasping near cool spring inlets. Every tool from your entire chemistry journey steps up to solve one real ecosystem puzzle!',
    contextWhyItMatters:
      'Environmental and analytical chemistry weaves particle models, molarity, gas solubility, precipitation stoichiometry, pH, and redox into actionable stewardship.',
    basicsPlainLanguage:
      'Look how six chapters click together on one lake table: warm water holds *less* dissolved O₂ gas (gas solubility vs. T); acid mine runoff oxidized pyrite into H⁺, lowering logarithmic pH; titrating or precipitating metal ions uses M · V = moles across balanced net ionic equations; and limestone (CaCO₃) neutralizes excess H⁺ via Le Chatelier carbonate equilibrium!',
    foundationalPrinciples: [
      {
        title: 'Multi-Lens Particle + Symbolic Diagnosis',
        explanation:
          'Connect field observations (turbidity, conductivity, pH, temperature) directly to aqueous ion inventories and gas solubility curves.',
      },
      {
        title: 'Quantitative Titration & Precipitation Stoichiometry',
        explanation:
          'Use n = M · V_L and balanced ionic mole ratios to determine exact pollutant concentrations and treatment dosages without overdosing.',
      },
      {
        title: 'Coupled Acid-Base, Gas, and Equilibrium Dynamics',
        explanation:
          'Account simultaneously for logarithmic [H⁺] shifts, temperature-driven O₂ degassing, and carbonate buffering capacity.',
      },
    ],
    storyResolution:
      'From unseen atoms and bonding shapes to moles, molarity, equilibrium, and pH—you now read a drop of lake water in all three languages of chemistry.',
  },
};
