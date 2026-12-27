/**
 * Bespoke, plain-language upfront goals for every interactive Build & Discover slide
 * across Electrical Engineering (48), Physics (48), Chemistry (48), and Biology (50).
 *
 * Each goal tells the learner immediately *what* they are trying to discover, isolate,
 * measure, balance, or prove before touching the controls, kept crisp for zero-scroll mobile.
 */
export const EE_PHYS_CHEM_BIO_EXPLORE_GOALS: Record<string, string> = {
  // ── ELECTRICAL ENGINEERING (48 interactive steps) ───────────────────────────
  'ee-c-1-1-s1':
    'Discover how steady electric current depends on a closed loop—and watch charge flow respond when you tune source voltage and resistance.',
  'ee-c-1-2-s1':
    'Move the black ground clip across nodes to discover why voltage is always a difference between two points rather than an absolute number.',
  'ee-c-1-3-s1':
    'Hold voltage steady while stepping resistance upward to verify how Ohm’s Law makes current drop in exact inverse proportion.',
  'ee-ohms-law-s1':
    'Compare the instant electric signal wave against slow-moving electrons to see why lights switch on immediately even though charges drift slowly.',
  'ee-c-1-4-s1':
    'Double the voltage across a resistor to discover why heat power quadruples (V²/R) and can quickly push a component past its wattage rating.',
  'ee-c-1-5-s1':
    'Track steady electrical power running over time to connect instantaneous watts (W) directly to total accumulated energy in joules (J).',
  'ee-c-1-6-s1':
    'Relocate the ground reference clip to create negative node voltages without moving a single physical wire in the circuit.',
  'ee-c-1-8-s1':
    'Predict and test all four multimeter hookups to learn why voltmeters connect in parallel while ammeters must break into the series loop.',
  'ee-c-2-2-s1':
    'Compare two identical 1 kΩ resistors in series versus parallel to see why series adds resistance while parallel opens a second lane and cuts it in half.',
  'ee-c-2-3-s1':
    'Measure branch currents entering and leaving a parallel junction to verify Kirchhoff’s Current Law: every milliamp entering must exit.',
  'ee-c-2-4-s1':
    'Walk around a complete circuit loop summing voltage rises and drops to verify Kirchhoff’s Voltage Law always settles to exactly zero.',
  'ee-c-2-1-s1':
    'Solve the circuit by finding node voltages first, then discover how every branch current falls out automatically from voltage differences.',
  'ee-c-2-5-s1':
    'Adjust the two series resistors to dial a chosen fraction of the supply voltage using a simple voltage divider.',
  'ee-c-2-6-s1':
    'Connect a load resistor to the divider to see its output sag from 3.00 V to 2.00 V—then redesign the divider to hold within ±5%.',
  'ee-c-2-7-s1':
    'Verify that a complex resistor network behaves identically to a single Thévenin voltage source and one series resistance at its terminals.',
  'ee-c-2-8-s1':
    'Probe voltages and currents across the board to diagnose all three hidden bench faults (open wire, short, or drifted resistor).',
  'ee-c-3-1-s1':
    'Close the RC circuit switch to watch charging current start at its peak and taper smoothly to zero as capacitor voltage climbs to supply.',
  'ee-c-3-2-s1':
    'Adjust capacitance and voltage to compare energy stored safely in the capacitor’s electric field against heat burned in the resistor.',
  'ee-c-3-3-s1':
    'Change R and C to move the 1τ = RC milestone across the scope and see capacitor voltage always reach 63% of its target at t = 1τ.',
  'ee-c-3-4-s1':
    'Compare the smooth capacitor voltage curve against the sharp resistor jump to see why a capacitor refuses instantaneous voltage changes.',
  'ee-c-3-5-s1':
    'Step-test an inductor on the oscilloscope to see how its magnetic field resists sudden jumps in current the way a capacitor resists voltage jumps.',
  'ee-c-3-6-s1':
    'Double the resistance in an RL circuit to discover why higher resistance makes an inductive curve settle twice as fast (τ = L/R).',
  'ee-c-3-7-s1':
    'Switch off an inductive coil with and without a flyback diode to see how clamping tames a dangerous inductive kickback spike.',
  'ee-c-3-8-s1':
    'Tune an RC filter’s time constant so a bouncy mechanical switch settles cleanly without feeling sluggish to a human press.',
  'ee-c-4-1-s1':
    'Measure period T and peak-to-peak swing on the live AC waveform to connect time per cycle directly to frequency f = 1/T.',
  'ee-c-4-2-s1':
    'Compare peak voltage against RMS voltage on the AC bench to see why a 120 V wall outlet actually swings up to ±170 V.',
  'ee-c-4-3-s1':
    'Compare input and output traces on the dual-channel scope to measure how much an RC stage shifts a sine wave’s phase lag in degrees.',
  'ee-c-4-4-s1':
    'Sweep AC frequency upward to watch capacitive reactance X_C shrink and locate the exact crossover frequency where X_C equals R.',
  'ee-c-4-5-s1':
    'Sweep across the Bode plot to locate the −3 dB corner frequency where a low-pass filter passes slow signals and attenuates fast noise.',
  'ee-c-4-6-s1':
    'Flip to high-pass mode to strip out slow DC drift while letting fast AC signal swings pass straight through.',
  'ee-c-4-7-s1':
    'Adjust a pulse’s duration in time and watch its frequency spectrum spread or narrow to see time and frequency move in opposite lockstep.',
  'ee-c-4-8-s1':
    'Locate the sharp RLC resonant peak where inductive and capacitive reactances cancel—then adjust R to tame the ringing.',
  'ee-c-5-1-s1':
    'Sweep voltage across a silicon diode to locate its ~0.7 V forward knee and confirm it blocks current cleanly in reverse.',
  'exp-ee-led-circuit-s1':
    'Choose a series resistor that lights the LED brightly without pushing current past its safe limit and popping the bulb.',
  'ee-c-5-2-s1':
    'Compare half-wave rectification, full-wave rectification, and capacitor smoothing to turn oscillating AC into steady DC power.',
  'ee-c-5-3-s1':
    'Sweep a transistor from fully OFF through half-ON to fully ON to see why switching cleanly at the extremes stays cool while half-ON overheats.',
  'ee-c-5-4-s1':
    'Amplify a small input signal while watching the supply rails to spot the exact gain where the output clips flat.',
  'ee-c-5-5-s1':
    'Insert an op-amp unity-gain buffer between a weak voltage divider and a heavy load to cure voltage sag with negative feedback.',
  'ee-c-5-6-s1':
    'Adjust transformer turns ratio to trade higher voltage for lower current—or lower voltage for higher current—while conserving power.',
  'ee-c-5-7-s1':
    'Add mechanical load to the spinning motor shaft to watch RPM drop, back-EMF shrink, and armature current rise to supply extra torque.',
  'ee-c-6-1-s1':
    'Adjust the physical sensor input to calibrate how real-world units (like °C or pressure) map cleanly onto sensor volts.',
  'ee-c-6-2-s1':
    'Tune amplifier gain and offset so a weak sensor signal uses the full 0–3.30 V range without clipping against the ceiling.',
  'ee-c-6-3-s1':
    'Adjust filter cutoff and comparator hysteresis to ignore brief noise glitches while responding reliably to real sustained steps.',
  'ee-c-6-4-s1':
    'Lower the sampling rate below twice the signal frequency to catch aliasing disguising a fast wave as a fake slow wave.',
  'ee-c-6-5-s1':
    'Add ADC resolution bits one at a time to watch each extra bit cut the staircase quantization step size cleanly in half.',
  'ee-c-6-6-s1':
    'Balance power, noise, and bandwidth sliders to find component values that land inside the feasible engineering design window.',
  'ee-c-6-7-s1':
    'Use binary-search probing from the midpoint of the circuit board to isolate the hidden fault in the fewest measurements.',
  'ee-c-6-8-s1':
    'Tune and qualify all four engineering specifications on the 3-trace buoy workbench so every signal passes inspection.',

  // ── PHYSICS (48 interactive steps) ──────────────────────────────────────────
  'phys-c-1-1-s1':
    'Compare coarse centimeter ticks against millimeter ticks to see why every real measurement carries a clear unit and precision limit.',
  'phys-c-1-2-s1':
    'Switch between 1 cm and 0.1 cm graduations on the rod to see how finer scale markings shrink measurement uncertainty.',
  'phys-c-1-3-s1':
    'Match the observer car’s speed to the moving train so the train appears motionless—discovering that velocity always depends on reference frame.',
  'phys-c-1-4-s1':
    'Scrub time forward on the position graph x(t) to distinguish total distance traveled from net displacement when a cart reverses.',
  'phys-c-1-5-s1':
    'Vary initial velocity and acceleration to see how the steepness (slope) of the position graph x(t) directly builds the velocity graph v(t).',
  'phys-c-1-6-s1':
    'Test negative acceleration on a cart already moving left to see why negative acceleration can make an object speed up rather than slow down.',
  'phys-c-1-7-s1':
    'Measure the shaded area trapped beneath the velocity graph v(t) to discover that it equals the exact displacement Δx.',
  'phys-c-1-8-s1':
    'Toggle vacuum against real air drag to discover why a feather and bowling ball fall together in vacuum yet separate in air.',
  'phys-c-2-1-s1':
    'Adjust opposing horizontal pushes until net force hits zero to verify that balanced forces keep velocity completely unchanged.',
  'phys-c-2-2-s1':
    'Vary net force and cart mass on the free-body bench to discover how acceleration grows with force and shrinks with mass (a = F_net/m).',
  'phys-c-2-4-s1':
    'Predict what happens if the push shuts off at t = 3.0 s—then test it to verify an object coasts at constant velocity without needing a push.',
  'phys-c-2-5-s1':
    'Push two ice skaters of different masses apart to see that they feel equal and opposite forces yet experience very different accelerations.',
  'phys-c-2-6-s1':
    'Inspect gravity and normal force on the surface bench to see how a solid floor adjusts its upward support force to match the load.',
  'exp-physics-mars-lander-s1':
    'Time and throttle the lander’s retro-rocket burn to touch down gently on Mars before fuel runs out or impact speed gets too high.',
  'phys-c-2-7-s1':
    'Slowly increase the horizontal pull on the crate to find the exact static-friction breakaway threshold—and watch friction drop once it slides.',
  'physics-orbit-s1':
    'Adjust launch speed from Newton’s mountain cannon to discover the exact speed where falling around Earth turns into a circular orbit.',
  'phys-c-3-1-s1':
    'Switch the system boundary around the rolling cart and ramp to see how energy transfers across a boundary versus staying conserved inside.',
  'phys-c-3-2-s1':
    'Vary push force and distance to measure how mechanical work (W = F·d) transfers exact joules of energy into the moving sled.',
  'phys-c-3-3-s1':
    'Double the cart’s speed in the energy lab to discover why kinetic energy quadruples (½mv²) and makes braking distances four times longer.',
  'phys-c-3-4-s1':
    'Release the coaster from different heights to watch gravitational potential energy (mgh) trade cleanly into kinetic energy (½mv²) with a fixed total.',
  'phys-c-3-5-s1':
    'Lift the same load in half the time to see why power doubles even though the total work done in joules stays identical.',
  'phys-c-3-6-s1':
    'Compare a soft catch against a rebound bounce to see how reversing velocity requires a larger impulse (F·Δt) and change in momentum.',
  'phys-c-3-7-s1':
    'Compare elastic and inelastic collisions to verify that total momentum stays conserved in both while kinetic energy is lost in sticky crashes.',
  'phys-c-3-8-s1':
    'Slide heavy and light masses along the seesaw arm until opposite torques (r × F) cancel and the beam balances level.',
  'phys-c-4-1-s1':
    'Drop mystery blocks into water (1,000 kg/m³) to discover how density—mass packed per unit volume—predicts sinking versus floating.',
  'phys-c-4-2-s1':
    'Dive from the surface down to 30 meters to measure how the weight of overhead water adds ~1 atm of pressure every 10 meters.',
  'phys-c-4-3-s1':
    'Vary block density below and above water’s density to discover why the submerged fraction equals the ratio ρ_object / ρ_fluid.',
  'phys-c-4-4-s1':
    'Connect a hull’s floating fraction directly to its waterline draft depth to see how loading cargo pushes the boat deeper to displace more water.',
  'phys-c-4-5-s1':
    'Mix 1 kg of hot water with 4 kg of cold water to see why the final temperature lands much closer to the heavier cold water than the midpoint.',
  'phys-c-4-6-s1':
    'Track kilojoules leaving the hot block and entering the cold water to verify that thermal energy always flows spontaneously from hot to cold.',
  'phys-c-4-7-s1':
    'Mix materials with different specific heats in the calorimeter to see how water absorbs far more joules per degree than metal.',
  'phys-c-4-8-s1':
    'Add steady heat from ice to steam and spot why temperature stalls flat at 0 °C and 100 °C while energy breaks bonds during phase changes.',
  'phys-c-4-9-s1':
    'Predict whether a frictionless steam engine can reach 100% efficiency, then vary Kelvin reservoirs T_H and T_C to uncover Carnot’s 1 − T_C/T_H ceiling.',
  'phys-c-5-1-s1':
    'Stretch and compress the spring to verify Hooke’s Law: the restoring pull grows linearly with displacement and always points back to equilibrium.',
  'phys-c-5-2-s1':
    'Change hanging mass and spring stiffness to discover which slider speeds up oscillation frequency and why amplitude does not change the period.',
  'phys-c-5-2b-s1':
    'Predict how ocean wave pitching affects a gravity pendulum versus Harrison’s H4 spring balance wheel, then convert Greenwich time offset into ship longitude.',
  'phys-c-5-3-s1':
    'Adjust source frequency and medium wave speed to discover how medium sets speed v while source sets frequency f—fixing wavelength λ = v/f.',
  'phys-c-5-4-s1':
    'Compare pitch (frequency) against loudness (amplitude), then move the sound source to hear wavefront bunching create the Doppler shift.',
  'phys-c-5-5-s1':
    'Shift two overlapping waves into and out of phase to watch constructive crests double up while inverted waves cancel each other flat.',
  'phys-c-5-6-s1':
    'Aim the light ray at the mirror and measure angles from the perpendicular normal line to confirm angle of incidence equals angle of reflection.',
  'phys-c-5-7-s1':
    'Bend light between air and glass—then sweep past the critical angle to trap the beam completely inside via total internal reflection.',
  'phys-c-5-8-s1':
    'Send white light through the glass prism to see why violet slows slightly more than red and bends sharply enough to fan out a rainbow.',
  'phys-c-6-1-s1':
    'Double the distance between two electric charges to discover why Coulomb’s force drops to one-fourth (inverse-square law).',
  'phys-c-6-2-s1':
    'Move the test charge around the source charge to map the electric field vector—force per unit positive charge—at every point in space.',
  'phys-c-6-3-s1':
    'Adjust battery voltage and resistor ohms to see voltage push current forward while resistance holds it back in the same loop.',
  'phys-c-6-4-s1':
    'Compare bulbs wired on one narrow series road against two parallel lanes to see why parallel bulbs shine independently at full voltage.',
  'phys-c-6-5-s1':
    'Send current through the wire and sweep charges through a magnetic field to see that magnetism is created and felt only by moving charges.',
  'phys-c-6-6-s1':
    'Hold the magnet still inside the coil versus plunging it through to prove that only CHANGING magnetic flux induces voltage.',
  'phys-c-6-7-s1':
    'Compare the mystery star’s dark absorption lines against known element spectra to identify which atoms sit in its atmosphere.',
  'phys-c-6-7b-s1':
    'Predict how 92-proton repulsion reshapes a Uranium-235 liquid drop, then stretch it over the 5.7 MeV barrier peak to neck-snap (scission) and verify E = Δm·c².',
  'phys-c-6-8-s1':
    'Predict the loaded hull’s exact waterline draft using Archimedes’ Principle first, then launch the boat to test your engineering prediction.',
  'phys-c-7-1-s1':
    'Step the bronze ball down Galileo’s ramp while weighing water from his leaking bucket to verify 1, 4, 9, 16-inch time-squared motion and string ratios.',
  'phys-c-7-2-s1':
    'Combine steady horizontal coasting with 1–4–9–16 vertical fall to trace Galileo’s parabola and contrast it against Aristotle’s sharp-corner myth.',
  'phys-c-7-3-s1':
    'Stretch a virtual taut string around two focal pins to verify r₁ + r₂ = 2a and watch an ellipse collapse smoothly to a circle at e = 0.',
  'phys-c-7-3-s1b':
    'Test centered and off-center Greek circles against Tycho Brahe’s Mars ledger to expose the 8-arcminute crisis that Kepler’s ellipse solved.',
  'phys-c-7-4-s1':
    'Compare equal-time perihelion and aphelion sector wedges to verify that a faster short radius sweeps the exact same area as a slower long radius.',
  'phys-c-7-5-s1':
    'Race the planets around the Sun and switch Descartes’ graph from T vs. a to T² vs. a³ to snap the entire solar system onto one slope-1 line.',

  // ── CHEMISTRY (48 interactive steps) ────────────────────────────────────────
  'chem-c-1-1-s1':
    'Slide water from −20 °C to 120 °C to connect what your eyes see, how H₂O particles move underneath, and how chemical symbols record it.',
  'chem-c-1-2-s1':
    'Discover which sequence of physical steps isolates iron filings (Fe), sand (SiO₂), and table salt (NaCl) from one mixed beaker into three pure samples.',
  'chem-c-1-3-s1':
    'Switch between solid (−15 °C), liquid (25 °C), and gas (115 °C) to compare how tightly molecules pack and how freely they move in each state.',
  'chem-c-1-4-s1':
    'Weigh each sample and dip it into the graduated cylinder to measure mass and water-displacement volume with honest significant digits.',
  'chem-c-1-5-s1':
    'Measure each unknown solid’s mass, displaced volume, and water float test to identify the hidden material from its density (m/V).',
  'exp-chem-ice-floats-s1':
    'Cool the pond water from 20 °C past 4 °C down to −6 °C to discover why hydrogen bonds push ice into an open, less-dense lattice that floats.',
  'chem-c-1-7-s1':
    'Run the four separation steps in the right order—magnet, water, filter, evaporation—to rescue pure iron, sand, and salt cleanly.',
  'chem-c-1-8-s1':
    'Count every atom on the reactant and product pans before and after the reaction to verify conservation of mass in a sealed container.',
  'chem-c-2-1-s1':
    'Add protons, neutrons, and electrons one by one to assemble a stable, electrically neutral carbon-12 atom from scratch.',
  'chem-c-2-2-s1':
    'Adjust protons, neutrons, and electrons separately to discover which single particle count defines an element’s identity on the periodic table.',
  'chem-c-2-3-s1':
    'Compare chlorine-35 and chlorine-37 side by side to see how isotopes share the exact same chemical behavior while differing in mass.',
  'chem-c-2-4-s1':
    'Remove outer electrons from neutral magnesium until it becomes a Mg²⁺ cation, watching net charge flip without touching the nucleus.',
  'chem-c-2-5-s1':
    'Fill electrons from the innermost shell outward to discover why outer-shell (valence) electrons control how an atom bonds.',
  'chem-c-2-6-s1':
    'Step across rows and down columns of the periodic table to connect each row to shell count and each main column to valence electrons.',
  'chem-c-2-7-s1':
    'Compare moving across Row 2 against moving down Column 1 to see why atoms shrink across a period yet grow larger down a group.',
  'chem-c-2-8-s1':
    'Inspect main-group elements to discover how distance from the nearest noble gas predicts each group’s preferred ion charge.',
  'chem-c-3-1-s1':
    'Test Sample X’s electrical conductivity as a solid crystal versus dissolved in water to discover why ionic lattices only conduct when ions move freely.',
  'chem-c-3-2-s1':
    'Compare electron sharing in water (H₂O) versus carbon dioxide (CO₂) to see how single and double covalent bonds satisfy each atom’s octet.',
  'chem-c-3-3-s1':
    'Probe Sample Z’s conductivity, malleability, and melting point to recognize the mobile electron-sea signature of metallic bonding.',
  'chem-bonding-s1':
    'Change electronegativity difference between two bonded atoms to watch shared electrons shift from nonpolar to polar covalent to full ionic transfer.',
  'chem-c-3-5-s1':
    'Compare CO₂, H₂O, and NH₃ in 3D to discover how unshared lone pairs bend molecular shapes and stop bond dipoles from canceling.',
  'chem-c-3-6-s1':
    'Compare CH₄, CO₂, NH₃, and H₂O to discover why hydrogen bonding boosts water’s boiling point to 100 °C while similar-sized molecules stay gases.',
  'chem-c-3-7-s1':
    'Compare melting point, solubility, and conductivity across Samples X, Y, Z, and W to separate all four solid bonding families.',
  'chem-c-3-8-s1':
    'Run all four diagnostic bench tests on Unknown W and compare it to Y (sucrose) to crack its hidden bonding class.',
  'chem-c-4-1-s1':
    'Step the front coefficient on H₂O from 1 to 3 to see why balancing changes molecule counts without ever altering chemical subscripts.',
  'chem-c-4-2-s1':
    'Adjust front coefficients on N₂ + H₂ → NH₃ until every nitrogen and hydrogen tally matches in lowest whole numbers.',
  'chem-c-4-3-s1':
    'Balance methane combustion (CH₄ + O₂ → CO₂ + H₂O) by balancing C, then H, and pure O₂ last until all three atom counts turn green.',
  'chem-c-4-4-s1':
    'Compare 2 molecules against 2 moles of H₂ reacting with O₂ to see why balanced coefficients work identically at single-molecule and lab scales.',
  'chem-c-4-5-s1':
    'Compare molecule counts against molar masses in methane combustion to see why total grams stay equal even when molecule weights differ.',
  'chem-c-4-6-s1':
    'Set the balanced 1 : 3 : 2 ammonia equation to read off exact mole-to-mole conversion ratios directly from the coefficients.',
  'chem-c-4-7-s1':
    'React 6 H₂ with 5 O₂ to discover which ingredient runs out first—and why the larger pile (H₂) still limits the reaction.',
  'chem-c-4-8-s1':
    'Find the maximum ammonia yield allowed by the limiting reactant to anchor your 100% theoretical ceiling before measuring real percent yield.',
  'chem-c-5-1-s1':
    'Shrink chamber volume and raise temperature to see how faster, more frequent particle collisions against the walls drive up gas pressure.',
  'chem-c-5-2-s1':
    'Double moles n or double volume V on the gas gauge to verify quantitatively how PV = nRT links pressure, volume, moles, and temperature.',
  'chem-c-5-3-s1':
    'Dissolve NaCl, KNO₃, and sucrose in water to compare ionic compounds splitting into free ions against neutral molecules staying intact.',
  'chem-c-5-4-s1':
    'Sweep water temperature from 0 °C to 60 °C to see KNO₃ solubility skyrocket while table salt (NaCl) barely changes.',
  'chem-c-5-5-s1':
    'Adjust dissolved solute moles and solution volume to discover how molarity (M = n/V) controls both concentration and color intensity.',
  'chem-c-5-6-s1':
    'Add pure water to the concentrated solution to verify that solute moles stay constant (M₁V₁ = M₂V₂) while concentration drops.',
  'chem-c-5-7-s1':
    'Measure all five salt standards to discover why ion concentration and ion charge drive electrical conductivity linearly upward.',
  'chem-c-5-8-s1':
    'Test mystery runoff Sample B to see why conductivity alone cannot name the salt—and how selective precipitation identifies the exact ion.',
  'chem-c-6-1-s1':
    'Toggle exothermic against endothermic profiles to see how product energy height determines whether a reaction warms or cools its beaker.',
  'chem-c-6-2-s1':
    'Raise temperature from 15 °C to 65 °C to see reaction speed jump because more collisions clear the unchanged activation barrier Eₐ.',
  'chem-c-6-3-s1':
    'Add a catalyst and compare curves to discover that catalysts speed reactions by lowering the barrier Eₐ without changing net enthalpy ΔH.',
  'chem-c-6-4-s1':
    'Predict and watch surface ions swap continuously across a saturated NaCl crystal to see that equilibrium means equal opposite rates—not frozen motion.',
  'chem-c-6-5-s1':
    'Lock in your three predictions and add pure water to watch dilution break rate balance and trigger a Le Chatelier shift until equilibrium returns.',
  'chem-c-6-6-s1':
    'Sweep pH from 3 to 7 to 11 to see how every 1-unit step changes [H₃O⁺] by 10× while pH + pOH stays locked at 14.',
  'chem-c-6-7-s1':
    'Trigger the Zn → Cu²⁺ reaction to watch two electrons leave solid zinc and plate dissolved blue copper ions out as solid metal.',
  'chem-c-6-8-s1':
    'Build a NaCl conductivity calibration curve, measure Lake Sample A, and test CaCl₂ to see why different salts produce different slopes.',

  // ── BIOLOGY (50 interactive steps) ──────────────────────────────────────────
  'bio-c-1-1-s1':
    'Inspect bacterial, yeast, plant, and animal cells side by side using four microscope checks—size, nucleus, chloroplasts, and cell wall—to spot shared and unique parts.',
  'bio-c-1-2-s1':
    'Predict how potato cores change mass across pure water and sugar solutions, then compare replicate trials to see osmosis in action.',
  'bio-c-1-3-s1':
    'Inspect cubes growing from width 1 to 4 to discover why interior volume outgrows surface area and forces living cells to stay microscopic.',
  'bio-c-1-4-s1':
    'Inspect the pond Paramecium and test hypotheses to discover how a wall-less microbe avoids bursting in fresh water.',
  'bio-c-1-5-s1':
    'Tap all four landmarks in living Elodea leaf cells to see why green chloroplasts crowd the edges around a giant water-filled central vacuole.',
  'bio-c-1-6-s1':
    'Compare free-living bacteria against mitochondria and chloroplasts to hunt for double membranes, circular DNA, and 70S ribosome clues of endosymbiosis.',
  'bio-c-2-1-s1':
    'Inspect enzyme catalysis and ATP coupling to see how living cells run uphill chemistry at mild body temperature without boiling.',
  'bio-c-2-2-s1':
    'Zoom into a maple spoon and test sapling mass trials to discover whether a tree’s solid wood comes from soil, water, or air CO₂.',
  'bio-c-2-2-s2':
    'Trace heavy carbon-13 atoms from CO₂ gas through leaves into wood cellulose to prove directly where plant dry mass originates.',
  'bio-c-2-2-s3':
    'Follow fallen wood through fungi and microbes to discover how decomposers return locked carbon back into atmospheric CO₂.',
  'bio-c-2-3-s1':
    'Compare dry mass in dark-grown versus sunlit bean seedlings to discover why plants respire stored seed food before sunlight takes over.',
  'bio-c-2-4-s1':
    'Inspect the ghost-white Indian pipe flower and test hypotheses to discover how a plant with zero chlorophyll survives in deep forest shade.',
  'bio-c-2-5-s1':
    'Compare gas production across four yeast controls to verify which ingredients fuel fermentation and prove the bubbles come from living cells.',
  'bio-c-2-6-s1':
    'Inspect leaf pigments against the light spectrum to discover why plants absorb red and blue light strongly while reflecting green.',
  'bio-c-3-1-s1':
    'Explore a maple leaf cross-section to see how waterproof cuticle, green mesophyll, veins, and guard-cell pores solve the gas-versus-water trade-off.',
  'bio-c-3-2-s1':
    'Test what pulls water upward through a cut maple shoot to discover how leaf evaporation generates suction all the way down the xylem.',
  'bio-c-3-3-s1':
    'Inspect tree rings and the living cambium sheath to discover where new wood grows outward each spring and why rings record past weather.',
  'bio-c-3-4-s1':
    'Compare noon versus midnight CO₂ uptake in a desert cactus to discover how CAM plants open pores only in cool night air to save water.',
  'bio-c-3-5-s1':
    'Inspect a tree growing around a steel railing to verify that trees add new wood outward in rings rather than lifting old bark upward.',
  'bio-c-3-6-s1':
    'Trace water and dissolved minerals entering a root tip to see how root hairs expand area while the Casparian strip filters what enters xylem.',
  'bio-code-of-life-s1':
    'Edit bases along the live DNA strand to see how transcription and codon translation turn a single mutation into a changed protein shape.',
  'bio-c-4-1-s1':
    'Compare DNA replication, mitosis, and meiosis side by side to see how body cells make identical copies while gametes halve chromosomes.',
  'bio-c-4-2-s1':
    'Compare leaf and root cells carrying the exact same DNA to discover how gene switches turn different protein recipes ON in different tissues.',
  'bio-c-4-3-s1':
    'Compare single-gene Mendelian crosses against multi-gene traits to see why some traits split in crisp ratios while others form smooth bell curves.',
  'bio-c-4-4-s1':
    'Investigate genetically identical hydrangeas blooming pink and blue to discover how soil pH reshapes traits without altering DNA.',
  'bio-c-4-5-s1':
    'Inspect variegated leaves and family traits to separate nuclear inheritance, organelle DNA, and environmental effects.',
  'bio-c-5-1-s1':
    'Inspect chemical signal gradients across a developing axis to see how cells read their position and choose specialized fates.',
  'bio-c-5-2-s1':
    'Run Darwin’s grass-tip and foil-cap controls to discover which exact part of a seedling senses light and sends the bending hormone downward.',
  'bio-c-5-3-s1':
    'Compare day-length and temperature cues across kingdoms to see how organisms use reliable seasonal clocks to time flowering and migration.',
  'bio-c-5-4-s1':
    'Compare a windswept ridge oak with its sheltered greenhouse twin to discover how mechanical wind stress cues thicker, sturdier wood.',
  'bio-c-5-5-s1':
    'Compare dark-sprouted and sunlit seedlings to see how light switches off rapid blind stretching and turns on green leaf expansion.',
  'bio-c-5-6-s1':
    'Inspect developing paws and metamorphosis to discover how organisms sculpt final body shapes using both cell growth and programmed removal.',
  'bio-c-6-1-s1':
    'Trace sensor, control center, and effector around a negative feedback loop to see how the body corrects disturbances back toward a set point.',
  'bio-c-6-2-s1':
    'Compare post-meal blood glucose curves across trials to see how insulin and glucagon push blood sugar back into a safe band.',
  'bio-c-6-3-s1':
    'Inspect a firing neuron and synapse to trace how an electrical impulse becomes a chemical neurotransmitter signal across the gap.',
  'bio-c-6-4-s1':
    'Investigate a cold, motionless hummingbird at 2:00 AM to discover how controlled nightly torpor saves fuel when nectar is unavailable.',
  'bio-c-6-5-s1':
    'Compare reflexes, hormones, and seasonal rhythms across timescales to see why bodies pair fast nerve loops with slower chemical controls.',
  'bio-c-6-6-s1':
    'Adjust working-muscle CO₂ and acidity to discover how the Bohr effect makes hemoglobin release extra oxygen right where muscles need it most.',
  'exp-bio-ice-age-creature-s1':
    'Tune herd traits across five freezing Ice Age generations to discover how natural selection shifts a population toward traits that survive.',
  'bio-c-7-1-s1':
    'Compare human, whale, bat, and dog forelimbs bone by bone to spot the shared ancestral pattern reshaped for grasping, swimming, flying, and running.',
  'bio-c-7-2-s1':
    'Adjust drought pressure, heritability, and variation over 10 generations to watch Galápagos finch beak sizes evolve in real time.',
  'bio-c-7-3-s1':
    'Simulate 10 generations under antibiotic selection to discover why resistant bacteria survive and take over—without drugs creating the mutation.',
  'bio-c-7-4-s1':
    'Investigate blind cavefish and test hypotheses to discover why energy-hungry eyes shrink away over generations in total darkness.',
  'bio-c-7-5-s1':
    'Flip forest bark from soot-dark to clean-lichen across generations to watch natural selection reverse peppered moth color frequencies.',
  'bio-c-8-1-s1':
    'Inspect white-rot fungi dismantling a fallen log to see how specialized enzymes unlock tough wood lignin back into forest soil nutrients.',
  'bio-c-8-2-s1':
    'Investigate five robins spacing out across a park lawn to discover how territory defense and food density shape animal behavior.',
  'bio-c-8-3-s1':
    'Trace energy flow across four trophic levels to see why only ~10% moves upward each step—and how removing a top predator cascades downward.',
  'bio-c-8-4-s1':
    'Analyze Robert Paine’s sea star removal experiment to discover how one keystone predator prevents mussels from crowding out an entire tidepool.',
  'bio-c-8-6-s1':
    'Compare Paramecium growth under low versus doubled food supply to discover how resource limits set an ecosystem’s carrying capacity K.',
  'bio-c-8-5-s1':
    'Pick a real organism, connect its cells, body systems, and ecosystem role, and draft a testable field question for your capstone notebook.',
  'bio-c-1-1b-s1':
    'Predict whether boiled broth spoils in an open swan-neck flask, then compare upright, tilted, sealed, and broken-neck controls over 30 days.',
  'bio-c-4-2b-s1':
    'Predict whether coal-soot cancer reflects internal humors or chemical mutagenesis, then compare unwashed London sweeps against daily-wash Danish guilds.',
  'bio-c-8-3b-s1':
    'Predict how climbing 1,000 meters reshapes mountain temperature and plant zones, then ascend Chimborazo from 0 m to 5,917 m under 1802 vs. +2 °C warming.',
  'bio-c-8-6b-s1':
    'Predict whether Soho cholera spread by miasma air or drinking water, then test the Broad Street pump handle and compare 300,000 mixed-street waterworks houses.',
};
