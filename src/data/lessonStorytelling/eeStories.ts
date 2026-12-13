import { LessonNarrativeRegistry } from './types';

export const EE_LESSON_STORIES: LessonNarrativeRegistry = {
  'ee-ohms-law': {
    storyTitle: 'Why the Longer Garden Hose Trickles',
    storyHook:
      'Turn a backyard faucet higher and water surges faster through a short, wide hose. Swap in fifty meters of kinked, narrow tubing and that same faucet pressure barely produces a trickle. In 1827, German schoolteacher Georg Simon Ohm noticed electricity behaves the exact same way inside metal wires—and his peers initially dismissed his discovery as too simple to be true.',
    contextWhyItMatters:
      'Every phone charger, toaster heating coil, and microchip trace obeys this three-way tug-of-war. Once you feel how push, flow, and opposition lock together, circuits stop looking like mysterious spaghetti.',
    basicsPlainLanguage:
      'Voltage is the electrical push between two points, current is how much charge actually flows each second, and resistance is how tightly the pathway squeezes against that flow. Double the push and flow doubles; double the squeeze and flow drops in half.',
    foundationalPrinciples: [
      {
        title: 'Push Drives Flow',
        explanation:
          'Current never moves on its own; a voltage difference between two points provides the electrical pressure that sets charges in motion.',
      },
      {
        title: 'Opposition Throttles Current',
        explanation:
          'For a fixed voltage source, raising resistance restricts how many coulombs can pass per second according to I = V / R.',
      },
      {
        title: 'Linearity Has Real-World Boundaries',
        explanation:
          'Precision resistors keep constant resistance across normal operating ranges, whereas glowing filaments and semiconductors shift resistance as they heat or turn on.',
      },
    ],
    storyResolution:
      'Just like faucet pressure and hose friction set water flow, voltage divided by resistance predicts the exact current flowing through any ohmic branch before you ever flip the switch.',
  },
  'exp-ee-led-circuit': {
    storyTitle: 'The Three-Millisecond Pop on the Workbench',
    storyHook:
      'Almost every electronics beginner remembers their first tiny red LED: touch its two legs straight across a 9-volt battery expecting a cheerful glow, and instead you get one blinding orange flash, a faint click, and the smell of warm plastic. Without a partner to hold back the rush, the LED drinks itself to destruction in milliseconds.',
    contextWhyItMatters:
      'Indicator lights, car brake lamps, and phone backlights all rely on current-limiting design so delicate semiconductor junctions shine for years instead of popping instantaneously.',
    basicsPlainLanguage:
      'Once an LED reaches its turn-on voltage—around two volts—it stops acting like a brake and lets almost unlimited current surge through. Placing a resistor in the same single-file loop forces the leftover battery voltage to drop safely across the resistor, capping the current to a gentle trickle.',
    foundationalPrinciples: [
      {
        title: 'Single-Loop Current Sharing',
        explanation:
          'Components wired in series carry the exact same current because every electron leaving the battery must pass through both parts.',
      },
      {
        title: 'Leftover Voltage Headroom',
        explanation:
          'The series resistor absorbs the difference between supply voltage and the LED forward drop: V_R = V_supply − V_LED.',
      },
      {
        title: 'Safe Current Budgeting',
        explanation:
          'Choosing R = (V_supply − V_LED) / I_target locks the loop current safely around 10 to 20 milliamps where brightness is crisp without overheating.',
      },
    ],
    storyResolution:
      'That humble resistor beside every workbench LED is not wasting battery life by accident—it is standing guard, soaking up excess voltage so the diode glows steadily instead of burning out.',
  },
  'ee-c-1-1': {
    storyTitle: 'Counting Marbles Packed Head-to-Tail in Copper',
    storyHook:
      'Flip a wall switch on the far side of a long hallway and the ceiling lamp lights up instantaneously. Yet if you could paint a single electron blue inside that copper wire, you would watch it inch forward slower than a garden snail—barely a fraction of a millimeter per second.',
    contextWhyItMatters:
      'Separating how fast a signal wave travels from how much charge crosses a boundary each second prevents one of the deepest misconceptions in physics and electronics.',
    basicsPlainLanguage:
      'A copper wire is already packed wall-to-wall with mobile electrons before you ever connect a battery. Flipping the switch sends an electric push racing down the line at nearly light speed so every electron steps forward together, and electric current simply counts how many coulombs of charge cross a checkpoint each second.',
    foundationalPrinciples: [
      {
        title: 'Current as Flow Rate',
        explanation:
          'One ampere means one coulomb of charge—roughly 6.24 quintillion elementary charges—passes a wire cross-section every second (I = ΔQ / Δt).',
      },
      {
        title: 'Pre-Filled Conductor Pipe',
        explanation:
          'Appliances respond immediately because the electric field nudges electrons already waiting inside the lamp filament, not because charges sprint from the wall socket.',
      },
      {
        title: 'Conventional Flow Bookkeeping',
        explanation:
          'Engineers track positive charge direction by convention; negative electrons drifting left produce the exact same circuit math as positive charge moving right.',
      },
    ],
    storyResolution:
      'Your ceiling lamp shines right away not because electrons race through empty copper, but because the whole packed column shifts together the instant the switch closes.',
  },
  'ee-c-1-2': {
    storyTitle: 'Why Songbirds Perch Safely on High-Voltage Lines',
    storyHook:
      'After a summer storm, a sparrow lands casually on an uninsulated 13,000-volt distribution line, preens its feathers, and flies away unharmed. Yet if a kite string bridged that wire to a grounded steel pole, sparks would erupt immediately.',
    contextWhyItMatters:
      'Knowing that voltage only exists *between two points* is essential for safe probing, battery design, and circuit debugging.',
    basicsPlainLanguage:
      'Think of voltage like height difference on a hillside. Standing on a flat high plateau feels calm because your left foot and right foot sit at the same elevation; water and charge only rush when one end sits higher than the other. Voltage measures how much electrical energy each coulomb gains or loses moving from point A to point B.',
    foundationalPrinciples: [
      {
        title: 'Two-Point Potential Difference',
        explanation:
          'Asking for the voltage "through" a wire makes no physical sense; voltage is always measured across two terminals (V_AB = V_A − V_B).',
      },
      {
        title: 'Energy Per Unit Charge',
        explanation:
          'One volt equals one joule of energy transferred for every coulomb of charge that moves between two nodes (V = ΔE / Q).',
      },
      {
        title: 'Equal Potential Means Zero Push',
        explanation:
          'Both feet of the perched bird rest at nearly identical potential on the same conductor, leaving almost zero voltage difference across its body.',
      },
    ],
    storyResolution:
      'The sparrow survives effortlessly because 13,000 volts relative to distant dirt creates virtually zero volts between two claws an inch apart on the same wire.',
  },
  'ee-c-1-3': {
    storyTitle: 'Thick Jumper Cables vs. Hair-Thin Toaster Wire',
    storyHook:
      'Try cranking a dead car engine on a freezing morning using thin speaker wire and the insulation melts in seconds. Mechanics reach for wrist-thick copper jumper cables instead, while your kitchen toaster deliberately routes wall current through a long, skinny nichrome ribbon.',
    contextWhyItMatters:
      'Every trace on a circuit board and every transmission line across a continent is sized by balancing geometry and material resistivity.',
    basicsPlainLanguage:
      'Resistance measures how hard it is for charge to push through a material. Longer paths add more collisions along the way, wider paths open extra parallel lanes for electrons, and different materials—from silver and copper to carbon and rubber—naturally hold onto their electrons loosely or tightly.',
    foundationalPrinciples: [
      {
        title: 'Geometry Shapes Opposition',
        explanation:
          'Resistance grows directly with length L and shrinks inversely with cross-sectional area A according to R = ρL / A.',
      },
      {
        title: 'Material Resistivity Signature',
        explanation:
          'Intrinsic resistivity ρ separates low-loss conductors like copper from deliberate heaters like nichrome and barriers like glass.',
      },
      {
        title: 'Conductance Dual Perspective',
        explanation:
          'Conductance G = 1 / R expresses how easily current flows in siemens, making parallel pathway math intuitive and clean.',
      },
    ],
    storyResolution:
      'Thick, short copper jumper cables minimize R = ρL / A so starter current surges freely, whereas thin, long nichrome strips maximize controlled resistance to toast your bread.',
  },
  'ee-c-1-4': {
    storyTitle: 'The Quarter-Watt Resistor That Turned Brown',
    storyHook:
      'A student builds a perfectly working 12-volt circuit with a 100-ohm resistor—voltage and current match the textbook to three decimal places. Thirty seconds later, a curl of acrid smoke rises from the breadboard because nobody checked how fast electrical energy was turning into heat.',
    contextWhyItMatters:
      'Circuits rarely fail from bad Ohm’s law math alone; they fail thermally when tiny packages cannot shed watts fast enough.',
    basicsPlainLanguage:
      'Voltage tells you energy per charge and current tells you charges per second. Multiply them together and you get power—joules of energy converted into heat, light, or motion every single second. Even a modest current across a modest voltage can bake a miniature component whose surface is too small to cool off.',
    foundationalPrinciples: [
      {
        title: 'Rate of Energy Conversion',
        explanation:
          'Electrical power P = V · I measures watts (joules per second) delivered by a source or dissipated as heat in a load.',
      },
      {
        title: 'Squared-Current Heating Penalty',
        explanation:
          'Substituting Ohm’s law yields P = I²R = V² / R, showing that doubling current quadruples resistive heating.',
      },
      {
        title: 'Thermal Derating Margin',
        explanation:
          'Reliable hardware operates resistors well below their maximum watt rating—typically 50% or less—so ambient warmth never pushes them past failure.',
      },
    ],
    storyResolution:
      'Twelve volts across 100 ohms dumps 1.44 watts of heat—nearly six times what a tiny quarter-watt resistor can shed—explaining the smoke before a multimeter ever touches the board.',
  },
  'ee-c-1-5': {
    storyTitle: 'Why a Tiny Smartwatch Dies Before a Camping Lantern',
    storyHook:
      'A backpacker carries a palm-sized rechargeable lantern and a sleek smartwatch into the mountains. Both run LEDs and wireless chips, yet one dies on night two while the other shines all week—and a cheap voltage converter warms the pocket even when the lamp is dimmed.',
    contextWhyItMatters:
      'From electric vehicles to medical implants, battery runtime and power-supply efficiency govern weight, heat, and real-world usability.',
    basicsPlainLanguage:
      'Power is how fast you sip energy right now; energy is the total size of your canteen over time. A battery stores a fixed reservoir of watt-hours, and every imperfect regulator spills part of that reservoir as waste heat before it ever reaches useful work.',
    foundationalPrinciples: [
      {
        title: 'Power Integrated Over Time',
        explanation:
          'Total energy consumed equals average power multiplied by duration (E = P · t), commonly tracked in joules or watt-hours.',
      },
      {
        title: 'Conversion Efficiency Ratio',
        explanation:
          'Efficiency η = P_useful / P_input reveals what fraction of source power reaches the load versus escaping as waste heat (P_loss = P_in − P_out).',
      },
      {
        title: 'Duty-Cycle Runtime Leverage',
        explanation:
          'Sleeping sensors for 99% of each second slashes average power draw dramatically even if brief radio bursts draw hundreds of milliamps.',
      },
    ],
    storyResolution:
      'Stretching battery life comes down to two levers: trimming average watts across sleep-and-wake cycles and choosing high-efficiency converters that stop warming your pocket.',
  },
  'ee-c-1-6': {
    storyTitle: 'Sea Level on a Schematic Map—and the Prefix That Froze a Timer',
    storyHook:
      'Two hikers argue over a ridge: one calls it 300 meters high from valley camp, the other calls it 1,800 meters above sea level—yet both agree on the 300-meter climb! Meanwhile in a lab, swapping "10 mF" for "10 µF" freezes a blink circuit for sixteen minutes. Mastering zero-volt ground flags and powers-of-1,000 prefixes makes every schematic crystal clear.',
    contextWhyItMatters:
      'Schematics rely on a shared 0 V ground reference to label node voltages cleanly, and SI prefixes span fifteen orders of magnitude without decimal-point disasters.',
    basicsPlainLanguage:
      'Because only voltage *differences* push current, we can plant a "0 V ground" flag on any convenient wire; moving that flag shifts single-node labels up or down together without changing a single current! And pairing prefixes—like dividing volts by kilohms to get milliamps directly—turns long strings of zeros into effortless mental math.',
    foundationalPrinciples: [
      {
        title: 'Ground Sets Schematic Sea Level',
        explanation:
          'Labeling a single node "+5 V" means "5 V above the chosen 0 V reference node"; shifting ground leaves every component drop V_A − V_B unchanged.',
      },
      {
        title: 'Powers-of-Thousand Prefix Ladder',
        explanation:
          'Standard engineering prefixes step cleanly by factors of 1,000: kilo (10³), milli (10⁻³), micro (10⁻⁶), nano (10⁻⁹), and pico (10⁻¹²).',
      },
      {
        title: 'Natural kΩ · mA = V Pairing',
        explanation:
          'Multiplying kilohms (10³) by milliamperes (10⁻³) cancels the powers of ten automatically to give volts with zero calculator clutter.',
      },
    ],
    storyResolution:
      'Plant a clear 0 V reference flag and pair kilohms with milliamps, and schematics become an unambiguous map you can read at a glance.',
  },
  'ee-c-1-8': {
    storyTitle: 'The Blown Multimeter Fuse Everyone Remembers Once',
    storyHook:
      'Every university electronics lab keeps a jar of spare 10-amp glass fuses at the front desk. Why? Because sooner or later, a student finishes measuring current, leaves the red probe plugged into the ammeter jack, and touches both probes across a battery to check its voltage—creating a dead short through the meter.',
    contextWhyItMatters:
      'Correct meter placement lets you observe live circuits safely without disturbing the very voltages and currents you want to measure.',
    basicsPlainLanguage:
      'A voltmeter peeks from the sidelines: you touch its two probes *across* a component, and its huge internal resistance draws almost zero current. An ammeter acts like a turnstile: you must break the wire open so all loop current walks *through* the meter’s near-zero internal resistance.',
    foundationalPrinciples: [
      {
        title: 'Parallel Voltage Probing',
        explanation:
          'Voltmeters connect across two nodes with megaohms of internal resistance so they sample potential difference without stealing loop current.',
      },
      {
        title: 'Series Current Interception',
        explanation:
          'Ammeters insert in series inside a broken branch with milliohms of internal resistance so they count flow without dropping voltage.',
      },
      {
        title: 'Short-Circuit Hazard Awareness',
        explanation:
          'Placing a low-resistance ammeter directly across a voltage source invites destructive surge current limited only by wire and fuse resistance.',
      },
    ],
    storyResolution:
      'Remembering "across for push, inline for flow" protects both your readings and the lab’s fuse jar every time you pick up probes.',
  },
  'ee-c-2-1': {
    storyTitle: 'When Two Batteries Push Into the Same Crossroads',
    storyHook:
      'On a satellite power bus, a 12-volt solar array feeds a central node from the left while a 6-volt backup battery feeds that exact same node from the right. Suddenly neither resistor is simply in series or in parallel! How do university engineers and SPICE simulators untangle multi-source webs without breaking a sweat?',
    contextWhyItMatters:
      'Nodal analysis and superposition unlock every linear circuit—from audio mixers summing four microphones to SPICE engines solving million-transistor chips.',
    basicsPlainLanguage:
      'You have two clean superpowers whenever simple series-parallel rules get stuck. First, *Nodal Analysis*: label the unknown crossroads voltage V_A and require all branch currents leaving V_A to sum to zero. Second, *Superposition*: silence all sources except one at a time (turning off voltage sources into plain wires), find each source’s contribution, and add them up!',
    foundationalPrinciples: [
      {
        title: 'Unknown Node Voltages as Master Variables',
        explanation:
          'Expressing every resistor current as (V_node − V_neighbor) / R turns KCL at each non-reference node into clean, systematic algebra.',
      },
      {
        title: 'Linear Superposition Additivity',
        explanation:
          'In any linear resistor network, total voltage or current equals the algebraic sum of the responses caused by each independent source acting alone.',
      },
      {
        title: 'Zeroing Sources Properly (0 V = Wire, 0 A = Open)',
        explanation:
          'Deactivating an ideal voltage source sets its drop to 0 V (short wire), whereas deactivating a current source sets its flow to 0 A (open break)—and power I²R never superposes linearly!',
      },
    ],
    storyResolution:
      'Whether you balance outgoing currents at V_A or add one source’s push at a time, multi-battery crossroads yield to calm, mechanical steps.',
  },
  'ee-c-2-2': {
    storyTitle: 'One Tollbooth Lane vs. Opening Five Side-by-Side',
    storyHook:
      'Picture holiday traffic approaching a bridge. Put three tollbooths one after another on a single-lane road and every driver slows down three times. Put those same three booths side-by-side across separate lanes—even if one lane is slow and bumpy—and total highway flow speeds up.',
    contextWhyItMatters:
      'Almost every real circuit network reduces step-by-step into combinations of single-file series chains and side-by-side parallel branches.',
    basicsPlainLanguage:
      'Resistors in series force current through one obstacle after another, so their resistances simply add up larger than the biggest piece. Resistors in parallel open extra side-by-side escape routes between the same two nodes, so combined resistance always drops *smaller* than the smallest branch.',
    foundationalPrinciples: [
      {
        title: 'Series Obstacles Accumulate',
        explanation:
          'Single-file resistors carry identical current and sum directly: R_eq = R₁ + R₂ + … > max(R_i).',
      },
      {
        title: 'Parallel Escape Routes Relieve Squeeze',
        explanation:
          'Branches sharing the exact same two endpoint nodes split current and add conductances: 1/R_eq = 1/R₁ + 1/R₂ + … < min(R_i).',
      },
      {
        title: 'Node-Pair Verification First',
        explanation:
          'Never guess series or parallel from visual drawing orientation; trace whether two parts share one exclusive middle wire or both endpoint nodes.',
      },
    ],
    storyResolution:
      'Even adding a high-resistance parallel path opens one more tollbooth lane, lowering total opposition below the easiest path already open.',
  },
  'ee-c-2-3': {
    storyTitle: 'No Cars Vanish Inside a Highway Interchange',
    storyHook:
      'Stand on an overpass above a busy cloverleaf junction for one minute. If 45 cars enter from the north and west ramps combined, and there is no parking garage hidden inside the concrete, how many cars must exit down the south and east ramps? Exactly 45.',
    contextWhyItMatters:
      'Kirchhoff’s Current Law (KCL) is the foundation of nodal circuit simulators like SPICE that analyze millions of transistors on modern processors.',
    basicsPlainLanguage:
      'Metal wire junctions cannot hoard piles of loose electrons like a warehouse. Every microamp of current flowing into a circuit node must immediately flow back out along the other attached branches, making junctions completely leak-free.',
    foundationalPrinciples: [
      {
        title: 'Charge Conservation at Nodes',
        explanation:
          'At every circuit node, the sum of incoming currents equals the sum of outgoing currents: ΣI_in = ΣI_out.',
      },
      {
        title: 'Current Divider Proportion',
        explanation:
          'When current splits across parallel resistors, the lower-resistance branch naturally claims the larger share of current.',
      },
      {
        title: 'Signed Algebraic Consistency',
        explanation:
          'Assigning arrow directions upfront works smoothly—a negative solved current simply means charge flows opposite your guessed arrow.',
      },
    ],
    storyResolution:
      'Because wire junctions have zero storage space for net charge, accounting for every milliamp at a node is as airtight as counting cars through an interchange.',
  },
  'ee-c-2-4': {
    storyTitle: 'Hiking a Mountain Loop Back to Your Tent',
    storyHook:
      'Start at your campsite at dawn, scramble 600 meters up an east ridge, traverse 200 meters higher to the summit, descend 500 meters through pine woods, and walk the final trail back to your exact tent stake. Without looking at an altimeter, how steep was that last stretch? It *had* to drop 300 meters.',
    contextWhyItMatters:
      'Kirchhoff’s Voltage Law (KVL) guarantees energy conservation around every closed electrical loop, letting you solve hidden component drops effortlessly.',
    basicsPlainLanguage:
      'Voltage works just like elevation on a hike. Walk around any closed circuit loop—climbing up across batteries and stepping down across load resistors—and by the time you return to the exact node where you started, all rises and drops must balance to zero.',
    foundationalPrinciples: [
      {
        title: 'Zero Net Elevation Around Any Loop',
        explanation:
          'Around every closed circuit path, the algebraic sum of voltage rises and drops is identically zero: ΣV_loop = 0.',
      },
      {
        title: 'Path-Independent Node Potential',
        explanation:
          'Because every node has a single well-defined potential at an instant, two different paths between node A and node B always register the exact same net voltage.',
      },
      {
        title: 'Polarity Sign Discipline',
        explanation:
          'Stepping from minus to plus counts as a rise; stepping with current from plus to minus through a resistor counts as an IR drop.',
      },
    ],
    storyResolution:
      'Return to your starting tent stake and net elevation change is always zero—giving you an unbreakable ledger for every voltage in any closed circuit.',
  },
  'ee-c-2-5': {
    storyTitle: 'Tapping Halfway Up a Two-Resistor Ladder',
    storyHook:
      'Suppose your microcontroller runs on a 5-volt supply, but an analog dial needs a clean 2.5-volt reference point. Instead of buying a second battery, engineers stack two identical resistors between 5 volts and ground and tap the middle rung.',
    contextWhyItMatters:
      'Volume knobs, joystick potentiometers, thermistor bridges, and voltage-sense pins all start from the voltage divider.',
    basicsPlainLanguage:
      'When two resistors sit in series across a supply with nothing draining current from the middle wire, both carry the exact same current. Each resistor claims a share of the total voltage proportional to its share of the total resistance.',
    foundationalPrinciples: [
      {
        title: 'Proportional Resistance Share',
        explanation:
          'In an unloaded two-resistor chain, the tap voltage wrt ground is V_out = V_in · R₂ / (R₁ + R₂).',
      },
      {
        title: 'Ratio Controls Voltage, Scale Sets Drain',
        explanation:
          '1 kΩ + 1 kΩ and 100 kΩ + 100 kΩ both split V_in in half, while the larger pair sips 100 times less battery current.',
      },
      {
        title: 'Unloaded Tap Assumption',
        explanation:
          'The simple divider formula holds strictly only while negligible current is drawn out of the middle node.',
      },
    ],
    storyResolution:
      'Two series resistors act like a clean proportional ruler for voltage—provided whatever listens at the middle tap sips almost zero current.',
  },
  'ee-c-2-6': {
    storyTitle: 'Why Did My 3-Volt Divider Sag to 2 Volts?',
    storyHook:
      'This happens on real breadboards every single day: a designer calculates a crisp 3.0-volt divider from a 5-volt rail using two 10 kΩ-scale resistors, measures a perfect 3.00 V with a multimeter, and then connects a 10 kΩ load—only to watch the output sag mysteriously down to 2.0 volts!',
    contextWhyItMatters:
      'Divider loading explains why you can never power a motor, speaker, or heavy chip from a passive resistor divider.',
    basicsPlainLanguage:
      'Connecting a load from the middle tap to ground sneaks a third resistor in parallel with the bottom resistor. Parallel paths shrink the bottom half’s effective resistance, pulling the tug-of-war downward and dragging the tap voltage lower than unloaded math predicted.',
    foundationalPrinciples: [
      {
        title: 'Parallel Bottom Collapse',
        explanation:
          'Attaching load R_L replaces bottom resistor R₂ with the smaller parallel combination R₂ ∥ R_L = (R₂·R_L)/(R₂ + R_L).',
      },
      {
        title: 'Stiff-Divider Ten-to-One Rule',
        explanation:
          'Keeping R_L at least 10× larger than R₂ limits loading sag below roughly 10%; 100× keeps it within ~1%.',
      },
      {
        title: 'Signal Reference vs. Power Rail',
        explanation:
          'Passive dividers excel at feeding high-impedance ADC or op-amp inputs, whereas real power rails require active regulators or buffers.',
      },
    ],
    storyResolution:
      'The output sagged because your load quietly teamed up in parallel with the bottom resistor—a surprise you can now spot and prevent in seconds.',
  },
  'ee-c-2-7': {
    storyTitle: 'Headlights Dimming When the Starter Motor Cranks',
    storyHook:
      'Sit in a parked car at night with the headlights shining against a garage wall, then twist the key to crank the engine. Right as the starter roars, the headlights visibly dip yellow—even though a car battery has "12 V" stamped boldly on its case.',
    contextWhyItMatters:
      'Thévenin equivalence lets engineers collapse sprawling power networks, solar panels, and sensor stages into one ideal source plus one honest series resistance.',
    basicsPlainLanguage:
      'No real battery or signal source is infinitely stiff. Inside every source hides an unavoidable internal resistance in series with its ideal voltage. Under light load, almost zero voltage drops inside the battery; yank a huge current and internal I·R_s steals volts before they ever reach the terminals.',
    foundationalPrinciples: [
      {
        title: 'Open-Circuit Voltage Plus Series Resistance',
        explanation:
          'Any linear two-terminal network simplifies externally to one Thévenin voltage V_th in series with one equivalent resistance R_th.',
      },
      {
        title: 'Terminal Sag Under Load',
        explanation:
          'Delivered terminal voltage falls linearly with load current: V_term = V_th − I_load · R_th.',
      },
      {
        title: 'Stiff Voltage vs. Matched Power Transfer',
        explanation:
          'Power supplies aim for tiny R_th ≪ R_L to hold voltage steady, while RF antennas match R_L = R_th to extract maximum signal power.',
      },
    ],
    storyResolution:
      'Cranking draws hundreds of amps across the battery’s internal milliohms, explaining both dimming headlights and how complex networks simplify to two numbers.',
  },
  'ee-c-2-8': {
    storyTitle: 'Finding One Broken Wire Without Guessing Blindly',
    storyHook:
      'A stage technician faces a dead audio mixer ten minutes before curtain call. An amateur starts desoldering parts at random; a seasoned troubleshooter clips the black probe to ground, takes three methodical voltage readings along the signal chain, and points to one cracked solder joint in forty seconds.',
    contextWhyItMatters:
      'Systematic fault diagnosis turns stressful hardware failures into calm, logical detective work.',
    basicsPlainLanguage:
      'Every circuit fault leaves a distinct fingerprint. An *open* fault (a snapped wire or blown fuse) blocks current so zero volts drop across good resistors while the full supply voltage piles up right across the break. A *short* fault bridges two nodes with near-zero volts across the short and heavy current everywhere upstream.',
    foundationalPrinciples: [
      {
        title: 'Full Supply Across an Open Break',
        explanation:
          'In a dead series loop, I = 0 makes healthy resistors read 0 V drop while the open gap itself sustains the entire supply voltage.',
      },
      {
        title: 'Collapsed Voltage Across a Short',
        explanation:
          'A shorted component forces near-zero voltage between its own pins while starving parallel branches or blowing upstream protection.',
      },
      {
        title: 'Half-Split Diagnostic Search',
        explanation:
          'Probing the midpoint of a chain cuts the suspect region in half with each measurement rather than testing components one by one.',
      },
    ],
    storyResolution:
      'Seeing full battery voltage sitting quietly across a switch or fuse isn’t a contradiction—it’s the smoking gun pointing straight at an open break.',
  },
  'ee-c-3-1': {
    storyTitle: 'A Stretched Rubber Membrane Inside a Water Pipe',
    storyHook:
      'Cut open a capacitor and you find something startling: the two wire leads never touch at all! Between two wide metal foils sits an insulating sheet—so how on earth can electricity ever interact with a component that has an open gap inside?',
    contextWhyItMatters:
      'Capacitors smooth power rails, time oscillators, sense touchscreens, and store camera-flash bursts on virtually every circuit board.',
    basicsPlainLanguage:
      'Imagine a flexible rubber diaphragm stretched across a water pipe. Water cannot cross the rubber, yet pushing water into the left side bulges the membrane and pushes an equal amount out the right side! Similarly, piling positive charge onto one capacitor plate repels charge off the opposite plate across the electric field, building voltage smoothly over time.',
    foundationalPrinciples: [
      {
        title: 'Charge Proportional to Voltage',
        explanation:
          'Stored charge Q on the plates scales with voltage across them via Q = C · V, where capacitance C grows with plate area and thin gap spacing.',
      },
      {
        title: 'Current From Changing Voltage',
        explanation:
          'Current flows only while voltage is changing (I = C · dV/dt); once DC voltage settles flat, a capacitor blocks steady current like an open switch.',
      },
      {
        title: 'Voltage Continuity Memory',
        explanation:
          'Because changing voltage instantly would demand infinite current, capacitor voltage cannot jump instantaneously.',
      },
    ],
    storyResolution:
      'Even with an insulator between its plates, a capacitor passes dynamic surges effortlessly while holding steady DC voltage like a springy reservoir.',
  },
  'ee-c-3-2': {
    storyTitle: 'How a Coin-Cell Camera Charges a Blinding Flash',
    storyHook:
      'A disposable film camera runs on a modest 1.5-volt AA battery that could barely warm your fingertip. Press the charge button, listen to that rising high-pitched whine for five seconds, and press the shutter: a blinding xenon flash freezes an entire room in daylight.',
    contextWhyItMatters:
      'Capacitors excel at sipping energy slowly over seconds and unleashing huge peak power in microseconds—from defibrillators to spot welders.',
    basicsPlainLanguage:
      'As you pack more charge onto a capacitor, each new bit of charge has to be pushed uphill against the voltage already sitting there. That rising effort means stored energy grows with the *square* of voltage: doubling voltage packs four times the joules.',
    foundationalPrinciples: [
      {
        title: 'Quadratic Voltage Leverage',
        explanation:
          'Stored electrostatic energy follows E = ½CV², so boosting 3 V up to 300 V multiplies stored energy ten-thousand-fold for the same capacitor.',
      },
      {
        title: 'Power Compression in Time',
        explanation:
          'Charging 5 joules over 5 seconds takes just 1 watt, whereas releasing those same 5 joules in 1 millisecond delivers 5,000 watts of peak flash power.',
      },
      {
        title: 'High-Voltage Bleeder Safety',
        explanation:
          'Large high-voltage capacitors retain dangerous stored joules long after power is unplugged unless discharged safely through a bleeder resistor.',
      },
    ],
    storyResolution:
      'By pumping charge slowly up to hundreds of volts and releasing ½CV² in a millisecond, a tiny battery punches thousands of times above its continuous watt rating.',
  },
  'ee-c-3-3': {
    storyTitle: 'Filling an Auditorium When Everyone Wants an Empty Row',
    storyHook:
      'Open the doors to an empty theater and the first hundred guests rush straight in with zero hesitation. Ten minutes later, when ninety percent of seats are taken, latecomers slow to a crawl hunting for the last scattered spots.',
    contextWhyItMatters:
      'The RC time constant τ = RC sets the heartbeat of timers, debouncers, audio fades, and high-speed digital wire delays.',
    basicsPlainLanguage:
      'When an empty capacitor starts charging through a resistor, the full supply voltage pushes across the resistor so current surges fast. As the capacitor fills up, its rising voltage pushes back, shrinking the voltage left across the resistor and slowing the flow into a graceful exponential curve.',
    foundationalPrinciples: [
      {
        title: 'One Universal Time Constant',
        explanation:
          'The product τ = R · C (ohms times farads equals seconds) sets the natural clock speed of any resistor-capacitor pair.',
      },
      {
        title: 'The 63% and Five-Tau Milestones',
        explanation:
          'In 1τ a step response covers 63.2% of the remaining gap; by 3τ it reaches 95%, and by 5τ (>99.3%) engineers treat settling as complete.',
      },
      {
        title: 'Shrinking Driving Headroom',
        explanation:
          'At every instant I(t) = (V_target − V_C(t)) / R, explaining physically why charging starts steep and flattens smoothly.',
      },
    ],
    storyResolution:
      'Multiply resistance by capacitance once and you immediately know whether your circuit settles in nanoseconds or lingers for seconds.',
  },
  'ee-c-3-4': {
    storyTitle: 'Sketching the Oscilloscope Screen Before Flipping the Switch',
    storyHook:
      'Experienced test engineers play a quiet game before powering up a new board: they sketch with a pencil on a sticky note what the oscilloscope trace *should* start at, end at, and curve like. If the screen shows a corner where a smooth curve belonged, they catch the bug immediately.',
    contextWhyItMatters:
      'Boundary-value thinking lets you sanity-check complex transient circuits in five seconds without solving differential equations first.',
    basicsPlainLanguage:
      'You can anchor almost any switching waveform using just three snapshots: right after the switch flips, a capacitor keeps its old voltage; after a long wait, a DC-settled capacitor acts like an open gap; and between those two endpoints, it glides smoothly with time constant τ = R_th · C.',
    foundationalPrinciples: [
      {
        title: 'Instantaneous Continuity Anchor (t = 0⁺)',
        explanation:
          'Because V_C(0⁺) = V_C(0⁻), an uncharged capacitor momentarily acts like a 0 V wire drop the instant a step arrives.',
      },
      {
        title: 'Steady-State Open-Circuit Anchor (t → ∞)',
        explanation:
          'Once charging finishes, capacitor current drops to zero, letting simple DC divider math give the final asymptote V_final.',
      },
      {
        title: 'Thévenin Resistance Sets Decay Rate',
        explanation:
          'The curve bridges V_initial to V_final exponentially using τ = R_th · C seen from the capacitor terminals.',
      },
    ],
    storyResolution:
      'Start point, finish line, and characteristic pace—those three anchors let you read transient waveforms like plain sentences.',
  },
  'ee-c-3-5': {
    storyTitle: 'A Heavy Iron Paddlewheel Spinning Inside a Pipe',
    storyHook:
      'Wind a simple copper wire into a coil around an iron core and something remarkable happens: even though a DC ohmmeter reads nearly zero ohms of wire resistance, try shoving a sudden surge of current through that coil and it pushes right back!',
    contextWhyItMatters:
      'Inductors power buck/boost voltage converters, wireless chargers, stereo crossovers, and electric motors.',
    basicsPlainLanguage:
      'Moving current wraps a magnetic field around a coil. Changing that current forces the magnetic field to expand or collapse, which induces a voltage that resists the change—just like a heavy iron flywheel inside a water pipe takes effort to spin up and refuses to stop on a dime.',
    foundationalPrinciples: [
      {
        title: 'Magnetic Flux Inertia',
        explanation:
          'Induced voltage opposes any rate of change of current via V_L = L · dI/dt; steady unchanging DC passes with zero inductive drop.',
      },
      {
        title: 'Current Continuity Memory',
        explanation:
          'Dual to capacitors holding voltage steady, inductor current cannot jump instantaneously without generating huge voltage spikes.',
      },
      {
        title: 'Magnetic Field Energy Storage',
        explanation:
          'An inductor stores kinetic-like magnetic energy E = ½LI² in the space and core surrounding its windings.',
      },
    ],
    storyResolution:
      'Where a capacitor acts like a stretchy spring storing voltage, an inductor acts like a heavy flywheel preserving smooth current.',
  },
  'ee-c-3-6': {
    storyTitle: 'Why Bigger Resistance Makes an Inductor Settle Faster',
    storyHook:
      'Students fresh from RC circuits almost always fall into the same trap: they increase series resistance expecting an inductor coil to charge *slower*, then stare in disbelief when the oscilloscope shows the current settling *faster*!',
    contextWhyItMatters:
      'Fuel injectors, solenoid valves, and stepper-motor drivers use this exact RL physics to snap actuators open and closed crisply.',
    basicsPlainLanguage:
      'In an RL circuit, the inductor starts out resisting sudden motion while the resistor sets the final speed limit I_final = V / R. Raising resistance lowers that final current ceiling—and with a much lower target speed to reach, the magnetic flywheel gets up to full speed in less time (τ = L / R).',
    foundationalPrinciples: [
      {
        title: 'Ratio Time Constant τ = L / R',
        explanation:
          'More inductance adds magnetic inertia (longer τ), whereas larger resistance dissipates magnetic energy faster and lowers target current (shorter τ).',
      },
      {
        title: 'Open-to-Wire Step Transition',
        explanation:
          'At t = 0⁺ an unenergized inductor blocks sudden current like an open gap; as t → ∞ its voltage decays to 0 V like a plain wire.',
      },
      {
        title: 'Initial Slope Fixed by Supply',
        explanation:
          'Right at turn-on, initial rate dI/dt = V / L depends only on voltage and inductance—hitting a smaller V/R ceiling sooner when R is larger.',
      },
    ],
    storyResolution:
      'Seeing τ = L / R physically—inertia divided by braking friction—turns a classic exam surprise into rock-solid engineering intuition.',
  },
  'ee-c-3-7': {
    storyTitle: 'Why Unplugging a Vacuum Cleaner Sparks More Than Plugging It In',
    storyHook:
      'Yank the cord of a running shop-vac out of a wall socket in a dim garage and a crisp blue arc snaps across the brass prongs—much brighter than when you plugged it in. On microcontrollers, that exact same magnetic reflex silently assassinates unprotected relay transistors.',
    contextWhyItMatters:
      'Every relay coil, solenoid, motor winding, and ignition coil requires a safe current return path when switched off.',
    basicsPlainLanguage:
      'Remember our heavy spinning flywheel: while current flows through a coil, magnetic energy ½LI² is spinning full tilt. Snap a switch open and try to force current to zero in a microsecond, and dI/dt skyrockets—making the coil generate hundreds of volts to blast across whatever air gap or silicon transistor stands in the way. A humble flyback diode gives that current a gentle circular ramp to coast down safely.',
    foundationalPrinciples: [
      {
        title: 'Abrupt Interruption Multiplies Voltage',
        explanation:
          'Because V_L = L · dI/dt, forcing a steady coil current to stop in near-zero time produces a massive inductive voltage spike.',
      },
      {
        title: 'Flyback Freewheeling Path',
        explanation:
          'Wiring a reverse-biased diode across the coil stays invisible while powered, then conducts immediately at turn-off to clamp voltage safely.',
      },
      {
        title: 'Clamp Voltage vs. Release Speed',
        explanation:
          'Clamping gently at ~0.7 V protects switches completely, while adding a Zener or resistor trades slightly higher clamp voltage for faster magnetic release.',
      },
    ],
    storyResolution:
      'One ten-cent flyback diode gives trapped magnetic energy a safe exit ramp, saving relays and transistors from self-inflicted lightning.',
  },
  'ee-c-3-8': {
    storyTitle: 'One Button Press That Registered Forty-Seven Purchases',
    storyHook:
      'Wire a crisp metal pushbutton directly into a fast digital counter, press it *once* firmly with your thumb, and read the screen: 47 counts! Meanwhile, across the board, a chip reboots randomly even though the benchtop power supply meter reads a rock-solid 5.00 volts.',
    contextWhyItMatters:
      'Switch debouncing and local bypass decoupling bridge the gap between clean textbook schematics and reliable real-world hardware.',
    basicsPlainLanguage:
      'Microscopically, springy metal contacts bounce like a dropped basketball for several milliseconds before settling, and long power wires have tiny inductance that chokes nanosecond current gulps from fast chips. Small RC filters smooth mechanical chatter, and tiny ceramic capacitors parked right beside chip pins act like local water cups for instant sips.',
    foundationalPrinciples: [
      {
        title: 'Mechanical Contact Bounce',
        explanation:
          'Physical switches chatter open and closed over 1–10 ms; an RC filter plus Schmitt-trigger hysteresis collapses chatter into one clean edge.',
      },
      {
        title: 'Trace Inductance Rail Droop',
        explanation:
          'Even centimeters of copper trace have enough inductance L_trace that rapid digital current spikes (dI/dt) cause local voltage dips unless bypassed.',
      },
      {
        title: 'Local Decoupling Reservoir',
        explanation:
          'Placing a 0.1 µF ceramic capacitor millimeters from IC power pins supplies nanosecond charge locally before the distant regulator can react.',
      },
    ],
    storyResolution:
      'Those mysterious "extra" 0.1 µF capacitors sprinkled next to every microchip on Earth are local reservoirs keeping fast digital logic calm and glitch-free.',
  },
  'ee-c-4-1': {
    storyTitle: 'Spinning a Magnet Past a Coil Sixty Times Every Second',
    storyHook:
      'Trace the copper wires behind your kitchen outlet all the way back to a hydroelectric dam or wind turbine and you find giant magnets spinning steadily in a circle. Project circular motion onto a strip of moving paper and out rolls the purest shape in engineering: the sine wave.',
    contextWhyItMatters:
      'Power grids, radio carriers, musical tones, and medical imaging signals are all built from sinusoidal building blocks.',
    basicsPlainLanguage:
      'Unlike DC battery current that marches steadily one way, alternating current sloshes smoothly forward and backward. Amplitude tells you how tall each peak climbs, frequency tells you how many full back-and-forth cycles finish each second (in hertz), and period T = 1 / f is simply how long one cycle takes.',
    foundationalPrinciples: [
      {
        title: 'Reciprocal Frequency and Period',
        explanation:
          'A 50 Hz grid completes one cycle every 20 ms, while a 1 kHz audio tone completes one cycle every 1 ms (T = 1 / f).',
      },
      {
        title: 'Peak vs. Peak-to-Peak Clarity',
        explanation:
          'Amplitude V_p measures zero-to-peak height, whereas oscilloscope cursors often measure full trough-to-crest swing V_pp = 2V_p.',
      },
      {
        title: 'Angular Radian Rate',
        explanation:
          'Writing v(t) = V_p sin(ωt) uses ω = 2πf in radians per second because each full cycle sweeps 2π radians of generator rotation.',
      },
    ],
    storyResolution:
      'Every sine wave on a screen is a spinning wheel unrolled across time—linking amplitude, period, and frequency in one clean picture.',
  },
  'ee-c-4-2': {
    storyTitle: 'What "120 Volts AC" Really Hides at the Crest',
    storyHook:
      'Plug an oscilloscope through an isolation transformer into a standard "120 V" North American wall outlet and beginners gasp: the waveform swings all the way up to +170 volts and down to −170 volts! Why isn’t the outlet labeled 170 volts—or zero volts, since its average is zero?',
    contextWhyItMatters:
      'Insulation ratings depend on peak voltage, while heater wattage and electricity bills depend on Root-Mean-Square (RMS) heating equivalence.',
    basicsPlainLanguage:
      'Even when current reverses direction, P = I²R is always positive—electrons scrubbing left heat a toaster coil just as warmly as electrons scrubbing right! RMS voltage asks a fair, practical question: *what steady DC battery voltage would warm this exact resistor at the exact same average rate?*',
    foundationalPrinciples: [
      {
        title: 'Equal Heating Equivalence',
        explanation:
          'A 120 V_rms AC sine wave delivers the exact same average resistive heating power (P_avg = V_rms² / R) as a steady 120 V DC source.',
      },
      {
        title: 'Square, Average, Root',
        explanation:
          'For pure sinusoids, squaring sin²(ωt) averages to ½, giving V_rms = V_peak / √2 ≈ 0.707 · V_peak (so 120 × √2 ≈ 170 V peak).',
      },
      {
        title: 'Waveform Shape Matters',
        explanation:
          'The √2 factor belongs strictly to pure sine waves; square waves and pulsed dimmer waveforms require true-RMS meters.',
      },
    ],
    storyResolution:
      'Wall outlets quote 120 V or 230 V RMS so lightbulb wattages match DC math cleanly—while engineers remember the √2 taller peaks when sizing insulation.',
  },
  'ee-c-4-3': {
    storyTitle: 'Two Swings Moving Identically, Half a Beat Apart',
    storyHook:
      'Watch two children on side-by-side playground swings pumping to the exact same height at the exact same rhythm—except child B hits the top peak a quarter-beat after child A. If you tried to hook a rigid bar between them, their timing offset would matter enormously!',
    contextWhyItMatters:
      'Phase shift unlocks noise-canceling headphones, directional Wi-Fi antennas, power-grid efficiency, and stereo sound localization.',
    basicsPlainLanguage:
      'Two waves of the same frequency can line up crest-to-crest (in phase), sit crest-to-trough so they cancel out (180° out of phase), or lead and lag anywhere in between. Measuring that time offset as a fraction of a full 360° cycle lets us compare timing cleanly at any frequency.',
    foundationalPrinciples: [
      {
        title: 'Time Delay Mapped to Degrees',
        explanation:
          'A time offset Δt across period T corresponds to phase angle φ = 360° · (Δt / T) or 2π · (Δt / T) radians.',
      },
      {
        title: 'Leading vs. Lagging Convention',
        explanation:
          'On a time axis where earlier events sit further left, the waveform reaching its peak earlier in time *leads* the later one.',
      },
      {
        title: 'Constructive vs. Destructive Summing',
        explanation:
          'Adding two equal-amplitude sine waves doubles the peak at 0° phase shift and cancels completely to silence at 180°.',
      },
    ],
    storyResolution:
      'Noise-canceling earbuds listen to cabin roar and play the exact same wave shifted 180°—turning phase math into quiet calm.',
  },
  'ee-c-4-4': {
    storyTitle: 'Frequency-Smart Gatekeepers for Alternating Current',
    storyHook:
      'Inside a two-way loudspeaker cabinet, bass drums and shimmering cymbals arrive mixed together on the exact same pair of copper wires. Without a single microchip or battery inside the box, heavy bass routes solely to the big woofer while crisp treble routes solely to the tiny tweeter.',
    contextWhyItMatters:
      'Capacitive and inductive reactance let circuits sort signals by frequency automatically.',
    basicsPlainLanguage:
      'Resistors treat every frequency equally, but capacitors and inductors care deeply how fast current sloshes back and forth. Rapid high-frequency sloshing passes easily across a capacitor before its plates ever fill up, while slow DC gets blocked. Inductors do the exact opposite: gentle low-frequency waves glide right through, while rapid reversals hit magnetic inertia.',
    foundationalPrinciples: [
      {
        title: 'Capacitive Reactance Shrinks With Frequency',
        explanation:
          'X_C = 1 / (2πfC) approaches infinity at DC (open) and drops toward zero ohm for high frequencies, with current leading voltage by 90°.',
      },
      {
        title: 'Inductive Reactance Grows With Frequency',
        explanation:
          'X_L = 2πfL vanishes at DC (short wire) and climbs linearly with frequency, with voltage leading current by 90°.',
      },
      {
        title: 'Pythagorean Impedance Magnitude',
        explanation:
          'Because resistive and reactive drops sit 90° out of phase, series impedance combines via |Z| = √(R² + X²), never plain R + X.',
      },
    ],
    storyResolution:
      'Put an inductor before the woofer and a capacitor before the tweeter, and frequency-dependent reactance sorts an entire orchestra passively.',
  },
  'ee-c-4-5': {
    storyTitle: 'Muffling High-Pitched Hiss While Keeping Warm Bass',
    storyHook:
      'Roll down the car window at a stoplight near an outdoor concert: crisp hi-hat cymbals vanish behind brick buildings while the deep bassline thumps effortlessly down the block. An RC low-pass filter recreates that exact frequency-selective curtain inside two tiny parts.',
    contextWhyItMatters:
      'Low-pass filters strip radio interference off sensor wires, smooth PWM motor drives, and prevent aliasing before analog-to-digital conversion.',
    basicsPlainLanguage:
      'Picture a voltage divider where the top half is a fixed resistor R and the bottom half to ground is a capacitor C. Slow waves see the capacitor as an open gate, so full signal reaches the output. Fast high-frequency hiss sees the capacitor as an easy shortcut straight to ground, shunting the noise away.',
    foundationalPrinciples: [
      {
        title: 'Frequency-Dependent Divider Action',
        explanation:
          'Gain |V_out / V_in| = 1 / √(1 + (f / f_c)²) stays near 1 below cutoff and rolls off at −20 dB per tenfold frequency rise above cutoff.',
      },
      {
        title: 'The −3 dB Half-Power Corner',
        explanation:
          'At cutoff frequency f_c = 1 / (2πRC), reactance X_C equals R, output amplitude sits at 1/√2 ≈ 70.7% (half power), and phase lags by 45°.',
      },
      {
        title: 'Noise Smoothing vs. Step Lag Trade-Off',
        explanation:
          'Lowering f_c scrubs away more high-frequency ripple at the direct cost of slower time-domain settling (τ = RC).',
      },
    ],
    storyResolution:
      'One resistor and one capacitor to ground form an automatic frequency sieve whose exact corner sits cleanly at 1 / (2πRC).',
  },
  'ee-c-4-6': {
    storyTitle: 'Passing a Tiny Heartbeat Wave While Blocking Steady Offset',
    storyHook:
      'An electrocardiogram electrode on a patient’s chest picks up a 1-millivolt heartbeat riding atop a drifting 300-millivolt skin-chemistry DC offset. Amplify both by a thousand directly and the amplifier slams against its ceiling—unless you let the wave hop across a series capacitor first.',
    contextWhyItMatters:
      'AC coupling lets audio stages, biomedical amplifiers, and oscilloscope "AC mode" strip away DC offsets while passing clean dynamic waves.',
    basicsPlainLanguage:
      'Swap the resistor and capacitor from a low-pass filter—putting C in the series path and R down to ground—and their roles flip! Steady DC piles up harmlessly on the capacitor plates and stops cold, while rapid AC wiggles push and pull right across to the resistor output.',
    foundationalPrinciples: [
      {
        title: 'DC Blocking, High-Frequency Passing',
        explanation:
          'With C in series and R to ground, gain |H(f)| = (f / f_c) / √(1 + (f / f_c)²) is zero at DC and approaches 1 well above f_c.',
      },
      {
        title: 'Shared Corner Formula, Opposite Passband',
        explanation:
          'The −3 dB corner still lands at f_c = 1 / (2πRC) where X_C = R, now marking the lowest frequency passed cleanly without droop.',
      },
      {
        title: 'Bias Re-Centering Downstream',
        explanation:
          'Blocking upstream DC lets the next amplifier stage establish its own clean center bias voltage independently.',
      },
    ],
    storyResolution:
      'Swapping two parts turns a noise smoother into a DC blocker—letting delicate millivolt signals ride cleanly from stage to stage.',
  },
  'ee-c-4-7': {
    storyTitle: 'Two Photographs of the Exact Same Sculpture',
    storyHook:
      'Look at a cylinder from the side and you see a rectangle; walk ninety degrees around to the top and you see a circle. Neither view contradicts the other—they are two perspectives on one physical object. Circuits have that exact dual personality across time and frequency.',
    contextWhyItMatters:
      'Switching seamlessly between step-response settling time τ and cutoff frequency f_c lets engineers design communications and control hardware twice as fast.',
    basicsPlainLanguage:
      'Whether you test an RC network by snapping a sudden step switch (time lens) or sweeping smooth sine tones from bass to treble (frequency lens), the exact same RC product governs both! A circuit sluggish to sudden jumps is *guaranteed* to muffle high frequencies; a circuit nimble enough for sharp edges *must* let wide bandwidth through.',
    foundationalPrinciples: [
      {
        title: 'Exact Bridge f_c = 1 / (2πτ)',
        explanation:
          'Time constant τ = RC and −3 dB corner f_c = 1/(2πRC) are strict reciprocals scaled by 2π—knowing one determines the other completely.',
      },
      {
        title: 'Rise Time vs. Bandwidth Inverse Law',
        explanation:
          'In first-order systems, 10%–90% step rise time obeys t_r ≈ 2.2τ ≈ 0.35 / f_c: sharper edges always demand wider bandwidth.',
      },
      {
        title: 'Sharp Corners Pack High Harmonics',
        explanation:
          'Rounding off a square wave’s sharp corners in time is physically identical to stripping away its high-frequency harmonics.',
      },
    ],
    storyResolution:
      'Time settling and frequency filtering are never separate topics—they are two lenses focused on the exact same RC physics.',
  },
  'ee-c-4-8': {
    storyTitle: 'Tuning One Radio Station Out of a Crowded Sky',
    storyHook:
      'Right now, dozens of FM radio stations, cellular towers, and weather broadcasts are washing simultaneously across the room where you sit. How does a vintage crystal radio with zero batteries pluck *one* singer’s voice cleanly out of all those overlapping waves?',
    contextWhyItMatters:
      'RLC resonance powers radio tuners, NFC tap-to-pay cards, quartz clock oscillators, and wireless toothbrush chargers.',
    basicsPlainLanguage:
      'Pair a springy capacitor with a flywheel inductor and energy sloshes rhythmically back and forth between electric and magnetic fields—just like a pendulum trading height for speed! At one magic resonant frequency where capacitive and inductive reactances match and cancel each other out, tiny nudges build tall, selective oscillations while off-tune frequencies get ignored.',
    foundationalPrinciples: [
      {
        title: 'Reactance Cancellation at f₀',
        explanation:
          'Resonance occurs when X_L = X_C, yielding f₀ = 1 / (2π√(LC)) where reactive oppositions cancel and pure resistance remains.',
      },
      {
        title: 'Quality Factor Q Sets Selectivity',
        explanation:
          'Low loss resistance produces high Q = f₀ / BW, creating a tall, narrow frequency peak that rejects neighboring channels sharply.',
      },
      {
        title: 'Ringing vs. Damping Balance',
        explanation:
          'In the time domain, high-Q circuits ring like a struck bell after a pulse, whereas critical damping settles briskly without overshoot.',
      },
    ],
    storyResolution:
      'Matching capacitor springiness to inductor inertia creates an electromagnetic tuning fork that listens intently to 1/(2π√(LC)) and tunes out the rest of the sky.',
  },
  'ee-c-5-1': {
    storyTitle: 'A Spring-Loaded Check Valve in a Water Line',
    storyHook:
      'Slide batteries backward into a cheap flashlight and nothing much happens beyond darkness; slide batteries backward into a delicate $400 field instrument without protection and smoke curls out of the main chip. One tiny striped cylinder—a silicon diode—prevents the disaster.',
    contextWhyItMatters:
      'Diodes steer currents in chargers, solar arrays, logic clamp circuits, and LED displays.',
    basicsPlainLanguage:
      'Think of a silicon diode like a spring-loaded one-way check valve in a water pipe. Push forward gently below about 0.7 volts and the spring stays shut; push forward past 0.7 volts and the flap swings wide open, holding a steady ~0.7 V toll across itself. Push backward and the valve slams shut against reverse flow.',
    foundationalPrinciples: [
      {
        title: 'Asymmetric One-Way Conduction',
        explanation:
          'Current flows from anode to cathode under forward bias and drops to negligible leakage under normal reverse bias (until breakdown).',
      },
      {
        title: 'The ~0.7 V Silicon Knee',
        explanation:
          'Above threshold, exponential junction physics holds forward silicon diode voltage tightly around 0.6–0.7 V across wide current changes (Schottky ~0.3 V, LEDs ~1.8–3.3 V).',
      },
      {
        title: 'External Current Limiting Still Required',
        explanation:
          'Because an open diode drops almost fixed voltage regardless of current, surrounding series resistance must always set safe loop current.',
      },
    ],
    storyResolution:
      'That painted band on the cathode marks the exit door of a spring-loaded electrical check valve—blocking backward mistakes automatically.',
  },
  'ee-c-5-2': {
    storyTitle: 'Turning Back-and-Forth Wall Waves Into Steady Laptop Power',
    storyHook:
      'Every phone brick and laptop charger solves the same puzzle: power companies ship alternating sine waves because AC transforms cleanly across cities, yet silicon microchips strictly demand calm, one-way DC voltage.',
    contextWhyItMatters:
      'Bridge rectification and reservoir smoothing form the front door of nearly every AC-to-DC power supply.',
    basicsPlainLanguage:
      'Four diodes arranged in a diamond—a full-wave bridge—act like automatic traffic directors that flip every negative AC half-cycle upright so all bumps point positive. Then a reservoir capacitor sits across the output like a water barrel: each bump tops the barrel back up to peak, and the load sips steadily from the barrel between bumps.',
    foundationalPrinciples: [
      {
        title: 'Full-Wave Bridge Steering',
        explanation:
          'During each half-cycle, two diagonal diodes conduct in series (costing ~2 × 0.7 V = 1.4 V drop) so load current always flows one way.',
      },
      {
        title: 'Doubled Ripple Frequency (2f)',
        explanation:
          'Flipping negative lobes upright doubles refill rate from 60 Hz to 120 Hz (or 50 Hz to 100 Hz), cutting discharge gap time in half.',
      },
      {
        title: 'Reservoir Ripple Estimate',
        explanation:
          'Peak-to-peak droop between refills follows V_ripple ≈ I_load / (f_ripple · C): heavier load current needs bigger capacitance to stay flat.',
      },
    ],
    storyResolution:
      'Four steering diodes plus one reservoir capacitor turn sloshing wall current into a steady DC lake with predictable, controllable ripple.',
  },
  'ee-c-5-3': {
    storyTitle: 'Letting a Whisper-Weak Chip Command a Hungry Motor',
    storyHook:
      'A modern microcontroller pin can safely push about 10 milliamps—barely enough to light a dim status LED. Connect a 2-amp water pump straight to that pin and the chip dies on the spot. How does a fragile brain command heavy muscle?',
    contextWhyItMatters:
      'Transistor switches bridge billions of low-power logic gates to motors, heaters, headlights, and power grids.',
    basicsPlainLanguage:
      'A transistor acts like a motorized water valve controlled by a feather-light lever. Applying a tiny control voltage or trickle current at the control pin (Gate on a MOSFET, Base on a BJT) swings a heavy main channel wide open between Supply, Load, and Ground—letting amps surge through the load without ever stressing the brain chip.',
    foundationalPrinciples: [
      {
        title: 'Small Control Governs Large Load Path',
        explanation:
          'A logic-level MOSFET switches amps from Drain to Source using virtually zero steady Gate current once its gate capacitance charges.',
      },
      {
        title: 'Fully Off vs. Fully Saturated Low Loss',
        explanation:
          'Efficient switches snap crisply between cutoff (I = 0, zero watts) and full turn-on (tiny V_DS = I·R_DS(on), minimal heat), avoiding wasteful half-open states.',
      },
      {
        title: 'Low-Side Ground-Referenced Simplicity',
        explanation:
          'Placing an N-channel MOSFET or NPN switch between load and ground lets a standard 3.3 V or 5 V logic pin drive the control terminal cleanly.',
      },
    ],
    storyResolution:
      'By keeping the control lever separate from the main floodgate, one fingernail-sized MOSFET lets tiny logic pins boss motors around effortlessly.',
  },
  'ee-c-5-4': {
    storyTitle: 'Balancing on the Steep Middle Slope to Magnify a Whisper',
    storyHook:
      'A vinyl record stylus or dynamic microphone generates tiny millivolt ripples far too weak to move a speaker cone. If a transistor switch only slams full-off or full-on, it turns music into harsh buzzsaw clicks—so how do we make a giant, faithful shadow of a tiny wave?',
    contextWhyItMatters:
      'Linear amplification underpins radio receivers, studio preamps, fiber-optic links, and ultrasound scanners.',
    basicsPlainLanguage:
      'Instead of slamming our water valve completely shut or completely wide open, we gently park ("bias") the valve right in its sensitive middle zone. From that balanced resting spot, tiny millivolt wiggles on the input lever make smooth, ten-times-larger voltage swings at the output—until swinging too far hits the floor or supply ceiling ("clipping").',
    foundationalPrinciples: [
      {
        title: 'DC Bias Establishes Headroom',
        explanation:
          'Biasing parks the resting output near mid-supply so both positive and negative AC swings have equal room before clipping.',
      },
      {
        title: 'Small-Signal Voltage Gain',
        explanation:
          'Around the operating point, incremental output swing mirrors input swing scaled by voltage gain A_v = Δv_out / Δv_in.',
      },
      {
        title: 'Supply Rails Bound Every Amplifier',
        explanation:
          'Amplifiers never invent energy out of thin air; they sculpt DC power-supply current into a larger copy of the input waveform within rail limits.',
      },
    ],
    storyResolution:
      'Park a transistor in its active middle region and DC supply energy gets sculpted into a clean, enlarged replica of the faintest microphone whisper.',
  },
  'ee-c-5-5': {
    storyTitle: 'How Negative Feedback Cures the Sagging Divider Forever',
    storyHook:
      'Remember the heartbreak of watching a clean 3.0-volt resistor divider sag down to 2.0 volts the instant you connected a load? In 1927, Harold Stephen Black sketched a radical idea on a ferryboat newspaper: take an amplifier with absurdly huge gain and loop part of its output *backward* to watch and correct itself.',
    contextWhyItMatters:
      'Operational amplifiers (op-amps) with negative feedback are the universal Swiss-army blocks of precision analog electronics.',
    basicsPlainLanguage:
      'An op-amp stares continuously at its two input pins (+ and −) with virtually infinite input resistance—sipping zero current from your delicate divider! With negative feedback wired from output back to (−), the op-amp works tirelessly so (−) matches (+) almost identically, pushing whatever heavy load current is needed from its own power pins.',
    foundationalPrinciples: [
      {
        title: 'High Input Z, Low Output Z Buffering',
        explanation:
          'A unity-gain follower (V_out wired to V_−) draws near-zero input current from fragile sensors while driving heavy downstream loads stiffly.',
      },
      {
        title: 'Negative Feedback Enforces V_− ≈ V_+',
        explanation:
          'When closed-loop negative feedback operates within supply rails, massive open-loop gain drives the differential error (V_+ − V_−) toward zero.',
      },
      {
        title: 'Gain Set Purely by Resistor Ratios',
        explanation:
          'In a non-inverting stage, closed-loop gain A_v = 1 + R_f / R_g depends on stable external resistor ratios rather than finicky silicon temperature drift.',
      },
    ],
    storyResolution:
      'Insert an op-amp buffer after your 3.0-volt divider and the output holds rock-solid at 3.00 V—negative feedback shoulders the load automatically.',
  },
  'ee-c-5-6': {
    storyTitle: 'Why Power Lines Cross Mountains at 500,000 Volts',
    storyHook:
      'In the 1880s "War of the Currents," Thomas Edison’s low-voltage DC stations couldn’t send electricity much further than a mile without copper cables thicker than tree trunks. Nikola Tesla and George Westinghouse won the continent with a device containing zero moving parts: two coils sharing one iron ring.',
    contextWhyItMatters:
      'Transformers make continental power grids possible and provide life-saving galvanic isolation inside medical and consumer chargers.',
    basicsPlainLanguage:
      'Feed alternating current into a primary coil and its pulsing magnetic flux threads straight through a shared iron core into a secondary coil. More turns on the secondary step voltage *up*; fewer turns step voltage *down*. Because a passive iron ring cannot create watts, stepping voltage up 100× shrinks current 100×—slashing I²R wire heating by ten thousand!',
    foundationalPrinciples: [
      {
        title: 'Turns Ratio Scales AC Voltage',
        explanation:
          'Time-varying flux links both coils equally per turn, so V_s / V_p = N_s / N_p—and steady DC produces zero transformer output because dΦ/dt = 0.',
      },
      {
        title: 'Power Conservation Flips Current',
        explanation:
          'In an ideal transformer P_in = P_out (V_p·I_p = V_s·I_s), meaning stepping voltage up by k steps current down by 1/k.',
      },
      {
        title: 'I²R Grid Transmission Payoff',
        explanation:
          'Dropping line current 100× via high-voltage step-up cuts transmission heat loss (I²R_line) by a factor of 10,000 over long distances.',
      },
    ],
    storyResolution:
      'Stepping voltage sky-high for the highway and back down at your street pole lets modest wires carry gigawatts across entire countries.',
  },
  'ee-c-5-7': {
    storyTitle: 'Why a Stalled Power Drill Draws Ten Times Its Spinning Current',
    storyHook:
      'Run a cordless drill freely in the air and its battery stays cool, sipping maybe 2 amps. Jam the drill bit hard into a knot of oak so the chuck stalls dead still, and suddenly 25 amps surge through the handle—warming the grip in seconds!',
    contextWhyItMatters:
      'Understanding back-EMF unifies motors, regenerative EV braking, wind generators, and overcurrent motor protection.',
    basicsPlainLanguage:
      'Here is the secret every motor shares: a spinning motor *is simultaneously acting as a generator*! As the rotor spins through magnets, its wires generate a reverse voltage ("back-EMF") that pushes back against the battery. Spin fast in free air and back-EMF nearly matches battery voltage, sipping little current; jam the shaft to zero RPM and back-EMF vanishes, leaving only bare copper winding resistance.',
    foundationalPrinciples: [
      {
        title: 'Back-EMF Scales With Speed',
        explanation:
          'Spinning rotor conductors cut magnetic flux to generate E_back = k_e · ω proportional to shaft angular speed.',
      },
      {
        title: 'Net Armature Current Equation',
        explanation:
          'Winding current obeys I = (V_supply − E_back) / R_winding, peaking dangerously at stall (ω = 0) when E_back = 0.',
      },
      {
        title: 'Motor-Generator Symmetry',
        explanation:
          'Torque scales with current (τ = k_t · I); spin the shaft externally so E_back > V_supply and current reverses to recharge the battery.',
      },
    ],
    storyResolution:
      'Motors and generators aren’t cousins—they are the exact same copper-and-magnet machine trading speed for voltage and torque for current.',
  },
  'ee-c-6-1': {
    storyTitle: 'Teaching Cold Silicon to Feel Warmth, Light, and Strain',
    storyHook:
      'A microcontroller understands only voltages and binary numbers—it has no fingers to feel bathwater, no eyes to spot sunrise, and no ears to hear wind. Yet your phone screen dims smoothly in a dark bedroom and a digital kitchen scale weighs a single coffee bean.',
    contextWhyItMatters:
      'Transducers are the sensory organs of every robot, weather station, medical monitor, and spacecraft.',
    basicsPlainLanguage:
      'A sensor translates a real physical quantity—temperature, stretch, pressure, or light—into a changing electrical property like resistance, capacitance, or tiny voltage. Because raw resistance cannot enter a chip pin directly, we pair resistive sensors with divider or bridge networks that convert ohms cleanly into volts.',
    foundationalPrinciples: [
      {
        title: 'Physical-to-Electrical Transduction',
        explanation:
          'Thermistors shift resistance with temperature, strain gauges shift resistance slightly with stretch, and photodiodes generate current proportional to light.',
      },
      {
        title: 'Excitation Converts Resistance to Voltage',
        explanation:
          'Placing a resistive sensor in a reference divider or Wheatstone bridge turns ΔR changes into measurable node-voltage changes.',
      },
      {
        title: 'Sensitivity, Range, and Self-Heating',
        explanation:
          'Passing too much excitation current through a temperature sensor warms the sensor itself, corrupting the very reading you wanted.',
      },
    ],
    storyResolution:
      'Every smart machine touches the physical world through transducers that translate heat, force, and light into honest voltages.',
  },
  'ee-c-6-2': {
    storyTitle: 'Stretching a Whisper Across the Full Measuring Ruler',
    storyHook:
      'Suppose a bridge sensor changes from 2.495 V to 2.505 V across freezing-to-boiling water—just a 10-millivolt span—and you feed it straight into a 0-to-5 V converter. Ninety-nine percent of your ruler sits completely unused while your whole thermometer crowds into two tiny ticks!',
    contextWhyItMatters:
      'Analog conditioning maximizes measurement precision before noisy irreversibilities of digitization occur.',
    basicsPlainLanguage:
      'Good analog front-ends tailor raw sensor signals to fit the converter’s full input window like a custom suit: subtract away dead baseline offset, amplify the useful span with a high-impedance op-amp so it fills most of the 0-to-V_ref scale, and low-pass filter out high-frequency junk.',
    foundationalPrinciples: [
      {
        title: 'Buffer First to Prevent Loading',
        explanation:
          'High-impedance op-amp or instrumentation inputs read delicate sensor bridges without dragging their voltage down.',
      },
      {
        title: 'Offset Shift Plus Gain Scaling',
        explanation:
          'Linear conditioning V_out = G · (V_sensor − V_offset) + V_bias maps the physical min–max span cleanly inside the ADC’s safe voltage rails.',
      },
      {
        title: 'Headroom Against Rail Clipping',
        explanation:
          'Leaving a small safety margin inside 0 V and V_ref ensures extreme readings never saturate flat against the supply rails.',
      },
    ],
    storyResolution:
      'By subtracting dead baseline and stretching the active span across the full ruler, analog conditioning unlocks every bit of converter precision.',
  },
  'ee-c-6-3': {
    storyTitle: 'Hearing a Whisper Across a Roaring Factory Floor',
    storyHook:
      'Run a delicate sensor cable right alongside a heavy factory motor power cord and watch the readout jump wildly—even when the sensor sits in calm, still water. Worse yet, cranking up a simple amplifier makes *both* the sensor signal and the motor hum ten times louder together!',
    contextWhyItMatters:
      'Signal-to-Noise Ratio (SNR) determines whether faint scientific, audio, and wireless measurements succeed or drown in static.',
    basicsPlainLanguage:
      'Amplification alone never cleans up noise already mixed into your wire; what matters is how tall the true signal stands compared to background fuzz (SNR). Engineers beat noise at the source using twisted-pair differential wires (so magnetic interference hits both wires equally and gets subtracted out), shielding, filtering out unused frequencies, and averaging.',
    foundationalPrinciples: [
      {
        title: 'SNR Beats Raw Amplitude',
        explanation:
          'Signal-to-Noise Ratio SNR_dB = 20 log₁₀(V_signal,rms / V_noise,rms) measures clarity; blind gain amplifies signal and in-band noise equally.',
      },
      {
        title: 'Common-Mode Rejection via Differential Pairs',
        explanation:
          'Twisting two signal wires together exposes both equally to stray fields so a differential amplifier subtracts out shared interference.',
      },
      {
        title: 'Bandwidth Trimming & Averaging',
        explanation:
          'Low-pass filtering blocks out-of-band noise before sampling, and averaging N independent readings shrinks random white noise by √N.',
      },
    ],
    storyResolution:
      'Clean measurements come not from shouting louder after the static arrives, but from rejecting common-mode pickup and narrowing noise bandwidth early.',
  },
  'ee-c-6-4': {
    storyTitle: 'Why Wagon Wheels Spin Backward in Old Movies',
    storyHook:
      'Watch a stagecoach sprint across the desert in a 24-frame-per-second Western film: as the horses gallop faster, the spoked wooden wheels appear to slow down, freeze still, and then spin *backward*! Digital samplers fall for the exact same optical illusion whenever they blink too slowly.',
    contextWhyItMatters:
      'Every digital audio recorder, SDR radio, vibration analyzer, and digital oscilloscope obeys the Nyquist sampling theorem.',
    basicsPlainLanguage:
      'An analog-to-digital converter takes discrete snapshots in time like a camera strobe. If a wave wiggles faster than two snapshots per cycle, the connect-the-dots points masquerade indistinguishably as a slower phantom wave ("aliasing")—and once recorded, no software on Earth can tell the impostor from a real bass note!',
    foundationalPrinciples: [
      {
        title: 'Strict Two-Sample-Per-Cycle Floor',
        explanation:
          'To capture highest frequency f_max without aliasing, sampling rate must satisfy f_s > 2 · f_max (meaning Nyquist limit f_N = f_s / 2).',
      },
      {
        title: 'Irreversible Frequency Folding',
        explanation:
          'Any tone above f_s / 2 folds back into the baseband (e.g., 900 Hz sampled at 1,000 Hz impersonates |900 − 1000| = 100 Hz forever).',
      },
      {
        title: 'Analog Anti-Alias Filter Before Sampling',
        explanation:
          'Because software cannot undo aliasing after digitization, an analog low-pass filter *must* remove frequencies above f_s / 2 prior to the ADC.',
      },
    ],
    storyResolution:
      'Snapshot cameras and ADCs alike need more than two looks per cycle—plus an analog bouncer at the door—to keep fast waves from wearing slow disguises.',
  },
  'ee-c-6-5': {
    storyTitle: 'Measuring Height Against a Staircase of Fixed Steps',
    storyHook:
      'Suppose a school nurse measures everyone’s height using a wall chart painted only in whole-foot stripes: 4 ft, 5 ft, 6 ft. Two cousins who differ by five inches get written down identically, and a growing child seems to jump a whole foot overnight on one birthday.',
    contextWhyItMatters:
      'ADC bit depth and reference voltage govern the finest detail a digital controller or audio studio can resolve.',
    basicsPlainLanguage:
      'Where sampling chops continuous *time* into snapshots, quantization chops continuous *voltage* onto a staircase of 2ᴺ numbered steps. Each extra binary bit cuts every stair riser in half—so a 12-bit converter slices a 3.3-volt ruler into 4,096 sub-millivolt steps instead of coarse jumps.',
    foundationalPrinciples: [
      {
        title: 'Exponential Step Count 2ᴺ',
        explanation:
          'An N-bit ADC divides its reference range V_ref into 2ᴺ codes with step size (1 LSB) ΔV = V_ref / 2ᴺ.',
      },
      {
        title: 'Six Decibels Per Bit Rule',
        explanation:
          'Each additional bit halves quantization rounding error, boosting ideal quantization SNR by roughly 6.02 dB.',
      },
      {
        title: 'Noise Floor Realism',
        explanation:
          'Buying a 24-bit ADC adds zero real accuracy if 10 millivolts of unshielded power-supply hum swamp the lowest 12 bits in static.',
      },
    ],
    storyResolution:
      'Bit depth sets your digital ruler’s finest tick mark ΔV = V_ref / 2ᴺ—most powerful when paired with quiet analog conditioning that fills the staircase.',
  },
  'ee-c-6-6': {
    storyTitle: 'Designing a Wildlife Collar That Must Last Two Winters',
    storyHook:
      'An ecologist asks you to build a solar-free sensor tag light enough for a migratory goose: she wants microvolt accuracy, megahertz sampling speed, *and* two years of runtime on a coin cell. Pick all three naive maximums and the battery dies before the goose leaves the pond.',
    contextWhyItMatters:
      'Real engineering lives inside tight iron triangles connecting bandwidth, precision, power budget, and cost.',
    basicsPlainLanguage:
      'Every extra sample per second burns switching energy, and wide bandwidth lets in more thermal noise that fights precision. Smart system designers ask what the physics *actually* requires: pond temperature drifts over minutes, not microseconds—so sampling briefly twice a minute and sleeping deeply in between wins both precision and multi-year battery life!',
    foundationalPrinciples: [
      {
        title: 'Match Bandwidth to Physical Dynamics',
        explanation:
          'Over-specifying megahertz bandwidth for a slow thermal or barometric signal wastes milliwatts and invites unnecessary broadband noise.',
      },
      {
        title: 'Speed, Resolution, and Power Trade-Off',
        explanation:
          'Faster clocks and lower-noise analog stages draw higher bias currents; sleep duty-cycling slashes average power dramatically.',
      },
      {
        title: 'End-to-End Error Budgeting',
        explanation:
          'Balance sensor drift, op-amp offset, reference stability, and ADC bits together rather than gold-plating one link alongside a weak link.',
      },
    ],
    storyResolution:
      'Great instrumentation isn’t about maxing every datasheet column—it’s about fitting speed, noise floor, and microamps seamlessly to the real world.',
  },
  'ee-c-6-7': {
    storyTitle: 'Isolating a Lying Sensor Chain Block by Block',
    storyHook:
      'A weather tower starts reporting that a sunlit summer meadow is −40 °C! Is the thermistor wire snapped outside, did the op-amp rail out, did the 3.3 V reference sag, or is a firmware formula overflowing? Guessing means climbing the tower four times; block-boundary testing nails it on the ground.',
    contextWhyItMatters:
      'Mixed analog-digital systems dominate modern products; isolating faults cleanly at block interfaces is an indispensable engineering superpower.',
    basicsPlainLanguage:
      'Treat a complete instrument as a relay race of four clean handoffs: Sensor → Analog Conditioner → ADC + Reference → Digital Code. By checking expected voltage or injecting a known test voltage right at the middle handoff, you instantly clear half the chain and corner the culprit.',
    foundationalPrinciples: [
      {
        title: 'Verify Power Rails and Ground First',
        explanation:
          'Before chasing subtle gain math, confirm supply voltage, ground continuity, and ADC V_ref—a sagging V_ref inflates every digital code falsely!',
      },
      {
        title: 'Known-Input Injection & Half-Split',
        explanation:
          'Feeding a known mid-scale DC voltage into the ADC input immediately separates analog front-end faults from ADC/software bugs.',
      },
      {
        title: 'Symptom-to-Mechanism Signatures',
        explanation:
          'Pinned 0 or max codes point to rail saturation or open sensors; aliased phantom tones point to missing analog filtering; noisy jitter points to ground loops or unbypassed rails.',
      },
    ],
    storyResolution:
      'Testing clean interface handoffs turns a baffling multi-domain mystery into three calm measurements and one decisive fix.',
  },
  'ee-c-6-8': {
    storyTitle: 'Qualifying the Odyssey Lake Station Before the Storm',
    storyHook:
      'Out on Odyssey Lake, an automated water-conductivity buoy starts firing false salinity alarms every time its bilge pump clicks on—right before an autumn storm rolls in. Every concept from this course—buffered dividers, RC time constants, Nyquist sampling, ADC bits, and solar milliwatts—converges on one live 3-trace workbench.',
    contextWhyItMatters:
      'Capstone synthesis proves you don’t just know isolated formulas—you can qualify and defend a complete mixed-signal scientific instrument.',
    basicsPlainLanguage:
      'Follow one conductivity reading from water to radio alert: an op-amp buffer prevents downstream loading; an RC filter around τ = 0.50 s crushes brief 0.15 s pump glitches while letting real storm runoff cross threshold under 1.50 s; and a 10-bit ADC at 5 Hz delivers 0.013 mS/cm precision on just 9.55 mW!',
    foundationalPrinciples: [
      {
        title: 'Timescale Separation Crushes Glitches',
        explanation:
          'Choosing τ ≈ 0.50 s sits cleanly between the 0.15 s pump spike (rejected below threshold) and the 1.50 s event detection deadline.',
      },
      {
        title: 'Physical-Unit Quantization Verification',
        explanation:
          'Upgrading from 8-bit (0.0516 mS/cm) to 10-bit (0.0129 mS/cm) satisfies the ≤ 0.050 mS/cm water-chemistry spec with nearly 4× margin.',
      },
      {
        title: 'Simultaneous Multi-Spec Margin Defense',
        explanation:
          'Sampling at 5 Hz (T_s = 0.20 s) keeps total station power at 9.55 mW—well inside the 15.0 mW solar budget while confirming real events rapidly.',
      },
    ],
    storyResolution:
      'From electron push in copper all the way to verified storm telemetry over choppy water, you can model, tune, and defend every stage of a real electrical system.',
  },
};
