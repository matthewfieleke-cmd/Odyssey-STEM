import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

export const MODULE_6_PHYSIOLOGY_FEEDBACK: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-6-1',
    unitId: 'bio-u6',
    courseCode: 'B6.1',
    title: 'Holding Steady: Negative Feedback Loops',
    subtitle: 'How an American robin stays 40 °C in winter snow and how your body opposes outside disturbances automatically',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-3 · Homeostasis & Feedback',
    centralQuestion:
      'Outside air swings from −10 °C in January to +32 °C in July, yet an American robin holds its core near 40 °C within a single degree—how does a living body push back automatically?',
    interactionSummary:
      'Inspect a four-part negative feedback loop (sensor, setpoint, integrator, opposing effector) across warm-blooded animals and plant stomata.',
    observableOutcome:
      'Trace negative feedback loops step by step and distinguish stabilizing negative feedback from amplifying positive feedback.',
    prerequisiteIds: ['bio-c-1-4', 'bio-c-3-1'],
    prerequisites: ['Osmoregulation (B1.4) and stomatal guard cells (B3.1)'],
    learningObjectives: [
      'Identify sensor, setpoint/integrator, effector, and opposing response inside a physiological feedback loop',
      'Compare endothermic thermoregulation in birds and mammals with stomatal water balance in leaves',
      'Distinguish stabilizing negative feedback from runaway positive feedback (ripening fruit, blood clotting)',
    ],
    investigateTitle: 'Trace a Physiological Negative Feedback Loop',
    investigatePrompt:
      'Tap each station in this {{term:homeostasis-feedback|negative feedback}} control diagram. Notice the minus sign: whenever outside weather pushes internal temperature UP, effectors push it BACK DOWN—and vice versa.',
    investigateCallout:
      'Homeostasis is not frozen stillness—it is active, continuous steering, like keeping a bicycle centered along a narrow lane when crosswinds blow.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'feedback-loop-svg',
      specimenTitle: 'Homeostatic Negative Feedback Control Architecture',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Physiological Systems · Seconds to Minutes',
      caption:
        'Sensor → Integrator/Setpoint → Effector loop continuously opposing deviations in core temperature, blood sugar, or leaf water balance.',
      hotspots: [
        {
          id: 'sensor',
          label: 'Thermoreceptor / Sensor',
          xPct: 24,
          yPct: 48,
          scaleNote: 'Measures error ΔT = T_actual − T_set',
          observation:
            'Temperature-sensitive ion channels in skin and hypothalamus change firing rate whenever core temperature drifts.',
          biologicalRole: 'Measures real internal state continuously rather than guessing outside weather.',
        },
        {
          id: 'integrator',
          label: 'Integrator (Hypothalamus)',
          xPct: 50,
          yPct: 48,
          scaleNote: 'Compares to 37.0 °C (human) or 40.0 °C (robin)',
          observation: 'Computes both the direction (+ or −) and size of the deviation from setpoint.',
          biologicalRole:
            'Recruits heat-saving effectors when chilled (fluffing feathers, shivering) or cooling effectors when hot (sweating, panting).',
        },
        {
          id: 'effector',
          label: 'Opposing Effector Output',
          xPct: 76,
          yPct: 48,
          scaleNote: 'Pushes error back toward 0',
          observation:
            'Shivering burns ATP into warmth; vasodilation and evaporative sweating dump excess heat—and shut OFF automatically once setpoint returns!',
          biologicalRole: 'Prevents wild overshoot in either direction.',
        },
      ],
      analogyLimit:
        'A house thermostat illustrates negative feedback well, except living brains also adjust their own setpoint dynamically (raising it in fever or lowering it in nightly torpor).',
    },
    explainTitle: 'Negative Stabilizes; Positive Amplifies',
    explainPrompt:
      'Negative feedback opposes deviations to hold internal conditions steady, whereas positive feedback amplifies a change in the same direction to rush through a brief one-way event.',
    formulaEquation: 'Error ΔX = X_measured − X_setpoint   →   Response = −k · ΔX',
    formulaCaption:
      'The negative sign (−k) guarantees opposition: positive error (+ΔX, too hot) triggers cooling (−), while negative error (−ΔX, too cold) triggers warming (+).',
    workedExample: {
      title: 'Why One Ripe Banana Ripens the Whole Bowl (Positive Feedback)',
      problem:
        'A ripening banana releases ethylene gas, triggering nearby bananas to ripen faster and emit MORE ethylene. Is this negative or positive feedback?',
      steps: [
        {
          expression: '↑ Ethylene → ↑ Ripening enzymes → ↑↑ Even More Ethylene',
          explanation: 'Output amplifies the original change in the SAME direction (+ sign).',
        },
        {
          expression: 'Classification: Positive feedback cascade',
          explanation: 'Ideal for rapid all-or-nothing finishes (fruit ripening, blood clotting), dangerous if left unchecked on core temperature!',
        },
      ],
      takeaway: 'Checking whether the response opposes (−) or amplifies (+) the stimulus immediately predicts stability vs. cascade.',
    },
    professorNoteTitle: 'Why Tiny Songbirds Pay a Steep Winter Heating Bill',
    professorNoteFormula: 'Heat Loss ∝ Surface Area (L²)   vs.   Heat Production ∝ Mass (L³)',
    professorNoteBody:
      'Unit 1’s surface-area-to-volume ratio directly drives Unit 6 physiology: an 80-gram robin exposes far more heat-leaking skin area per gram of warm tissue than a 70-kilogram human. Defending a 40 °C core in freezing winter air requires intense dawn foraging and fluffing contour feathers to trap an insulating blanket of still air.',
    professorNoteValidity:
      'Real nervous systems add anticipatory feedforward cues—skin cold sensors trigger shivering BEFORE deep core blood temperature even drops!',
    practiceTitle: 'Compute the Hypothalamic Temperature Error Signal',
    practicePrompt:
      'During a summer run, a student’s core body temperature climbs to 38.5 °C while her hypothalamic thermostat setpoint sits at 37.0 °C. How large is the temperature error signal (ΔT = T_measured − T_setpoint) driving sweat glands to cool her down?',
    mathInput: {
      prompt: 'Enter the temperature error ΔT above setpoint (in °C):',
      correctAnswer: '1.5',
      tolerance: 0.05,
      unit: '°C',
      hint: 'Subtract the normal hypothalamic setpoint (37.0 °C) from the measured core temperature (38.5 °C).',
      explanation:
        'ΔT = 38.5 °C − 37.0 °C = +1.5 °C above setpoint, triggering skin vasodilation and evaporative sweating until ΔT returns near 0 °C.',
      misconceptions: [
        {
          value: '38.5',
          feedback: '38.5 °C is the raw temperature; subtract the 37.0 °C setpoint to find the error deviation ΔT.',
        },
        {
          value: '75.5',
          feedback: 'Subtract setpoint from measured temperature (38.5 − 37.0 = 1.5 °C) rather than adding.',
        },
      ],
    },
    quizTitle: 'Diagnose Why Severe Heatstroke Turns Runaway',
    quizPrompt:
      'If dehydration stops sweating on a hot day and core temperature passes 41.5 °C, hotter cells run chemical reactions faster—generating EXTRA internal heat that pushes temperature higher still.',
    quizQuestion: 'Why does severe heatstroke become life-threatening once evaporative cooling fails?',
    quizOptions: [
      {
        id: 'positive-runaway',
        label: 'Once negative-feedback cooling is overwhelmed, heat-accelerated metabolism flips the body into a runaway positive feedback spiral that denatures enzymes',
        isCorrect: true,
        feedback:
          'Correct. Higher temperature speeds exothermic cellular reactions, which raises temperature further—requiring urgent external cooling.',
      },
      {
        id: 'too-cold',
        label: 'Sweating stops because core temperature dropped below 37 °C',
        isCorrect: false,
        feedback:
          'In heatstroke core temperature is dangerously high (>41 °C); cooling fails due to dehydration or extreme humidity.',
      },
      {
        id: 'neg-too-strong',
        label: 'Negative feedback pushed body temperature too far downward',
        isCorrect: false,
        feedback:
          'Negative feedback opposes overheating; runaway warming occurs when negative feedback can no longer keep up.',
      },
      {
        id: 'sensors-deleted',
        label: 'The brain deletes all temperature sensors whenever you exercise',
        isCorrect: false,
        feedback:
          'Hypothalamic sensors stay active during exercise; heatstroke reflects physical cooling limits being exceeded.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Thermal Telemetry & Hypothalamic Electrophysiology',
      whatItEstablishes:
        'Core thermal loggers and preoptic hypothalamic recordings confirm closed-loop negative feedback across endotherms and guard-cell feedback in leaves.',
      whatRemainsUncertain:
        'How specific hypothalamic circuits integrate competing demands (such as dehydration vs. overheating) continues to be mapped with optogenetics.',
      analogyLimit:
        'Homeostasis does not mean rigid constancy—allostasis shifts physiological setpoints proactively between sleep, exercise, and fever.',
      sources: [
        {
          citation: 'Morrison, S. F. & Nakamura, K. (2019). Central Mechanisms for Thermoregulation.',
          institutionOrJournal: 'Annual Review of Physiology',
          url: 'https://www.annualreviews.org/doi/10.1146/annurev-physiol-020518-114546',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Negative Feedback Control Loops',
        bridgeTitle: 'Op-Amps & Living Brains Share Control Math',
        explanation:
          'Electronic feedback amplifiers use the exact same error-subtraction equation (−kΔX) that stabilizes body temperature.',
        targetLessonId: 'ee-c-6-4',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-6-2',
    unitId: 'bio-u6',
    courseCode: 'B6.2',
    title: 'Two Hormones on a Seesaw: Blood Glucose',
    subtitle: 'How antagonistic hormones (insulin and glucagon) keep brain fuel steady after pancakes or an overnight fast',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-3 · Endocrine Homeostasis',
    centralQuestion:
      'Your brain burns glucose nonstop whether you just ate sweet pancakes or slept 8 hours without a bite—how does blood glucose stay near 90 mg/dL in both states?',
    interactionSummary:
      'Predict blood glucose recovery 2 hours after a glucose drink across healthy vs. impaired-insulin groups and inspect replicate clinical curves.',
    observableOutcome:
      'Explain push–pull insulin/glucagon feedback and distinguish missing insulin (Type 1) from blunted receptor response (Type 2).',
    prerequisiteIds: ['bio-c-6-1'],
    prerequisites: ['Cellular respiration (B2.3) and negative feedback (B6.1)'],
    learningObjectives: [
      'Trace how pancreatic beta cells release insulin after meals to store excess glucose as glycogen in liver and muscle',
      'Trace how pancreatic alpha cells release glucagon during fasting to unpack liver glycogen back into blood glucose',
      'Interpret oral glucose tolerance test (OGTT) replicates comparing healthy vs. impaired insulin signaling',
    ],
    investigateTitle: 'Compare Replicate Blood Glucose Curves After a Meal',
    investigatePrompt:
      'In a 75 g oral glucose tolerance test, gut absorption raises blood sugar within 30 minutes. Predict how healthy {{term:homeostasis-feedback|negative feedback}} compares to impaired insulin signaling at 120 minutes!',
    investigateCallout:
      'One hormone pushes only one way—like a gas pedal without a brake. Pairing insulin (stores sugar) with glucagon (releases sugar) lets the pancreas steer tightly from both sides.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'feedback-loop-svg',
      experimentTitle: '75 g Oral Glucose Tolerance Test (n = 5 replicates/group)',
      dataKind: 'simulated-model',
      dataSourceNote:
        'Simulated clinical dataset calibrated to ADA/WHO oral glucose tolerance reference ranges (plasma glucose in mg/dL).',
      question: 'Two hours (120 min) after drinking 75 g of glucose, how do healthy vs. impaired insulin-signaling groups compare?',
      predictionOptions: [
        {
          id: 'returns-baseline',
          label: 'Healthy subjects return near ~104 mg/dL via insulin-driven storage, while impaired insulin signaling stays >200 mg/dL',
          isSupported: true,
          feedback:
            'Supported! Insulin moves GLUT4 channels to muscle/fat membranes and activates liver glycogen storage, restoring normal glucose within 2 hours.',
        },
        {
          id: 'stays-high-all',
          label: 'Both groups stay above 200 mg/dL unless they sprint a marathon',
          isSupported: false,
          feedback:
            'Even at rest in a chair, insulin clears excess blood glucose into liver and muscle glycogen banks.',
        },
        {
          id: 'drops-zero',
          label: 'Healthy insulin drives blood glucose all the way down to 0 mg/dL',
          isSupported: false,
          feedback:
            'Negative feedback turns insulin release down near ~90 mg/dL and releases glucagon if levels dip lower.',
        },
      ],
      metricLabel: 'Plasma Glucose',
      unit: 'mg/dL',
      treatments: [
        {
          id: 'fasting-ctrl',
          label: 'Healthy · Fasting (t = 0 min, Control)',
          isControl: true,
          setupSummary: 'After an 8-hour overnight fast; glucagon releases liver glycogen.',
          replicates: [84, 91, 88, 94, 86],
          unit: 'mg/dL',
          modelPrediction: 89,
          interpretation: 'Steady ~85–95 mg/dL baseline despite 8 hours without food.',
        },
        {
          id: 'healthy-30',
          label: 'Healthy · 30 min Post-Drink',
          setupSummary: 'Gut absorption triggers rapid pancreatic insulin surge.',
          replicates: [134, 148, 141, 152, 139],
          unit: 'mg/dL',
          modelPrediction: 143,
          interpretation: 'Brief post-meal rise; insulin opens cellular uptake channels.',
        },
        {
          id: 'healthy-120',
          label: 'Healthy · 120 min Post-Drink',
          setupSummary: 'Liver and skeletal muscle stored excess glucose as glycogen.',
          replicates: [96, 112, 104, 108, 99],
          unit: 'mg/dL',
          modelPrediction: 104,
          interpretation: 'Negative feedback cleanly restores normal range (<140 mg/dL).',
        },
        {
          id: 'impaired-120',
          label: 'Impaired Insulin · 120 min Post-Drink',
          setupSummary: 'Missing insulin (Type 1) or blunted receptor response (Type 2).',
          replicates: [212, 238, 224, 245, 219],
          unit: 'mg/dL',
          modelPrediction: 228,
          interpretation: 'Glucose stays backed up in blood (>200 mg/dL) instead of entering storage cells.',
        },
      ],
      revisionPrompt:
        'Look at the fasting baseline (~89 mg/dL) after 8 hours asleep: which hormone and organ prevented blood sugar from crashing to zero overnight?',
      analogyLimit:
        'Calling insulin a "key unlocking every cell" applies to GLUT4 in muscle and fat, whereas brain neurons take up glucose without needing insulin.',
    },
    explainTitle: 'Antagonistic Push–Pull Homeostasis',
    explainPrompt:
      'Opposing hormone pairs give fast two-way control: insulin packs post-meal glucose into polymer glycogen chains, and glucagon unpacks liver glycogen back into blood glucose between meals.',
    formulaEquation: 'Post-Meal: ↑ Insulin → Glycogen Storage  |  Fasting: ↑ Glucagon → Liver Glucose Release',
    formulaCaption:
      'Push–pull endocrine control keeps blood glucose safely inside ~70–140 mg/dL so brain neurons never starve and blood vessels avoid sugar damage.',
    workedExample: {
      title: 'Why Sleeping 8 Hours Never Empties Your Bloodstream',
      problem:
        'All 5 liters of adult blood hold only ~4.5 g of dissolved glucose at one moment, yet the brain burns 5 g every single hour! Why doesn’t blood glucose hit zero in 55 minutes?',
      steps: [
        {
          expression: 'Bloodstream (~4.5 g) = delivery highway, NOT the warehouse',
          explanation: 'Without refilling, brain demand alone would drain circulating glucose in under an hour.',
        },
        {
          expression: 'Glucagon taps the liver’s ~100 g glycogen bank steadily all night',
          explanation: 'Liver hepatocytes release free glucose into blood at the exact pace tissues consume it.',
        },
      ],
      takeaway: 'Steady blood glucose reflects balanced flow in vs. flow out, not a stagnant pool.',
    },
    professorNoteTitle: 'Type 1 vs. Type 2 Diabetes: Signal Loss vs. Receptor Resistance',
    professorNoteFormula: 'Type 1: Missing Insulin Signal (β-cells)  |  Type 2: Target Receptor Resistance',
    professorNoteBody:
      'Control engineering clarifies why Type 1 and Type 2 diabetes share high blood sugar yet need different treatments. In Type 1 diabetes, autoimmune loss of pancreatic beta cells removes the insulin signal itself (treated with replacement insulin). In Type 2 diabetes, beta cells still secrete insulin at first, but muscle, fat, and liver signaling pathways respond weakly—a downstream receptor sensitivity failure.',
    professorNoteValidity:
      'After >24 hours of fasting, liver glycogen runs low and hepatocytes switch to gluconeogenesis and ketone production to fuel the brain.',
    practiceTitle: 'Calculate Overnight Liver Glycogen Drawn by the Brain',
    practicePrompt:
      'While you sleep for 8 hours without eating, your brain steadily consumes 5 grams of glucose per hour. Assuming glucagon supplies all of that brain fuel from stored liver glycogen, how many grams of glucose does your liver release for the brain overnight?',
    mathInput: {
      prompt: 'Enter total overnight glucose supplied to the brain (in g):',
      correctAnswer: '40',
      tolerance: 0.1,
      unit: 'g',
      hint: 'Multiply the hourly brain glucose burn rate (5 g/hour) by the 8-hour sleep duration.',
      explanation:
        '5 g/hour × 8 hours = 40 g of glucose unpacked from the liver’s ~100 g glycogen reserve—nearly 9× the entire amount dissolved in blood at any single instant!',
      misconceptions: [
        {
          value: '5',
          feedback: '5 g is only 1 hour of brain consumption; multiply by 8 hours of sleep.',
        },
        {
          value: '1.6',
          feedback: 'Multiply rate × time (5 g/h × 8 h = 40 g) rather than dividing 8 by 5.',
        },
      ],
    },
    quizTitle: 'Predict Effect of Blocking Liver Glucagon Receptors Overnight',
    quizPrompt:
      'Suppose an experimental drug selectively blocks glucagon receptors on liver cells right before an 8-hour fast while leaving insulin completely normal.',
    quizQuestion: 'What happens to blood glucose concentration during the 8-hour fast?',
    quizOptions: [
      {
        id: 'hypoglycemia',
        label: 'Blood glucose drops dangerously low (hypoglycemia) because the liver cannot receive glucagon’s signal to unpack stored glycogen',
        isCorrect: true,
        feedback:
          'Correct. Ongoing brain glucose uptake quickly drains the ~4.5 g blood pool when liver glycogen release is blocked.',
      },
      {
        id: 'spikes-high',
        label: 'Blood glucose spikes above 250 mg/dL because glucagon normally lowers blood sugar',
        isCorrect: false,
        feedback:
          'Insulin lowers high blood sugar after meals, whereas glucagon raises blood sugar during fasting.',
      },
      {
        id: 'muscle-saves',
        label: 'Nothing changes because leg muscles pump free glucose directly into blood',
        isCorrect: false,
        feedback:
          'Skeletal muscle lacks the enzyme glucose-6-phosphatase and keeps its glycogen strictly for its own contractions.',
      },
      {
        id: 'co2-sugar',
        label: 'Insulin converts breathed CO₂ into fresh blood glucose',
        isCorrect: false,
        feedback:
          'Animals cannot fix CO₂ into sugar; fasting glucose comes from liver glycogen breakdown and gluconeogenesis.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Banting & Best (1921), Radioimmunoassays & Continuous Glucose Monitors',
      whatItEstablishes:
        'Pancreatic hormone isolation, clinical OGTT trials, and continuous wearable glucose sensors directly track opposing insulin and glucagon waves across meals and sleep.',
      whatRemainsUncertain:
        'What environmental triggers initiate autoimmune beta-cell loss in Type 1 diabetes remains an active immunology investigation.',
      analogyLimit:
        'Blood sugar control involves more than two hormones—adrenaline, cortisol, and gut incretins (GLP-1) also tune pancreatic secretion.',
      sources: [
        {
          citation: 'Röder, P. V. et al. (2016). Pancreatic regulation of glucose homeostasis.',
          institutionOrJournal: 'Experimental & Molecular Medicine',
          url: 'https://www.nature.com/articles/emm20166',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Cellular Respiration Fuel',
        bridgeTitle: 'Delivering Glucose to Every Mitochondrion',
        explanation:
          'Every gram of blood glucose balanced by insulin and glucagon feeds the mitochondrial ATP pathway from Unit 2.',
        targetLessonId: 'bio-c-2-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-6-3',
    unitId: 'bio-u6',
    courseCode: 'B6.3',
    title: 'Fast Wires vs. Broadcast Mail: Neurons & Hormones',
    subtitle: 'How ion spikes race down axons in milliseconds while hormones coordinate whole bodies over hours',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-2 · Nervous & Endocrine Signaling',
    centralQuestion:
      'An American robin banks away from a swooping hawk in 30 milliseconds yet takes weeks to grow breeding feathers—why do animals run TWO different communication systems?',
    interactionSummary:
      'Inspect an axonal action potential and chemical synapse alongside endocrine broadcast signaling to compare speed, targeting, and ATP cost.',
    observableOutcome:
      'Explain how Na⁺/K⁺ ion channels fire all-or-nothing action potentials, how neurotransmitters cross synapses, and why hormones handle long-term coordination.',
    prerequisiteIds: ['bio-c-1-2', 'bio-c-6-2'],
    prerequisites: ['Membrane ion channels (B1.2) and endocrine hormones (B6.2)'],
    learningObjectives: [
      'Explain how resting voltage (−70 mV) and voltage-gated Na⁺/K⁺ channels generate self-renewing action potentials',
      'Trace signal handoff across a 20 nm chemical synapse via Ca²⁺ influx and neurotransmitter vesicles',
      'Calculate neural conduction delay (t = d / v) and compare against slower bloodstream hormones',
    ],
    investigateTitle: 'Inspect a Firing Neuron and Chemical Synapse',
    investigatePrompt:
      'Tap each station along this neuron. Nerves do NOT send electrons down copper wires—an {{term:action-potential|action potential}} is a domino wave of Na⁺ and K⁺ ions rushing sideways across the cell membrane!',
    investigateCallout:
      'Once local voltage crosses threshold (−55 mV), voltage-gated Na⁺ channels snap open and regenerate a full +30 mV spike all the way down the axon without fading.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'neuron-synapse-svg',
      specimenTitle: 'Axonal Action Potential & Chemical Synapse Transmission',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Membrane Voltage: −70 mV → +30 mV in ~2 ms · Synapse Gap ~20 nm',
      caption:
        'All-or-nothing electrical spike racing down an axon and converting into chemical neurotransmitter packets across a 20 nm synaptic cleft.',
      hotspots: [
        {
          id: 'resting',
          label: 'Resting Membrane (−70 mV)',
          xPct: 22,
          yPct: 48,
          scaleNote: 'Na⁺/K⁺ pumps charge the battery',
          observation:
            'Pumping 3 Na⁺ out and 2 K⁺ in keeps the inside of the resting neuron at −70 mV relative to outside fluid.',
          biologicalRole: 'Stores ready electrostatic energy so the neuron can fire in 1 millisecond.',
        },
        {
          id: 'spike',
          label: 'Action Potential (+30 mV)',
          xPct: 46,
          yPct: 38,
          scaleNote: 'Na⁺ rushes in → K⁺ rushes out',
          observation:
            'Crossing −55 mV opens Na⁺ gates (voltage shoots to +30 mV), then K⁺ gates open to reset voltage back to −70 mV.',
          biologicalRole: 'Travels up to 60–100 m/s along myelin-insulated vertebrate axons without losing height!',
        },
        {
          id: 'synapse',
          label: 'Chemical Synapse (20 nm Gap)',
          xPct: 76,
          yPct: 50,
          scaleNote: 'Vesicles release neurotransmitters',
          observation:
            'Arriving spike opens Ca²⁺ gates, fusing vesicles that release neurotransmitters onto the next cell’s receptors.',
          biologicalRole: 'Acts as a smart switch that can excite, inhibit, or strengthen during learning.',
        },
      ],
      analogyLimit:
        'Calling axons "wires" misses two key facts: ions move radially across the membrane rather than electrons down metal, and chemical synapses compute at every junction.',
    },
    explainTitle: 'Private Fast Wires vs. Body-Wide Broadcasts',
    explainPrompt:
      'Neurons deliver private millisecond pulses to exact muscle fibers (high ATP upkeep), while bloodstream hormones broadcast durable instructions to millions of cells cheaply.',
    formulaEquation: 'Conduction Time  t = d / v_axon   (Myelinated v_axon ≈ 50–100 m/s)',
    formulaCaption:
      'Insulating myelin sheaths let action potentials leap node to node, cutting reaction times down to tens of milliseconds.',
    workedExample: {
      title: 'Why Your Brain Uses 20% of Your Resting Calories',
      problem:
        'Your brain weighs ~2% of your body mass yet burns ~20% of your resting oxygen and ATP. What cellular machine spends most of that energy?',
      steps: [
        {
          expression: 'Each spike lets Na⁺ flow IN and K⁺ flow OUT passively',
          explanation: 'Firing a spike runs downhill down pre-built ion gradients.',
        },
        {
          expression: 'Na⁺/K⁺-ATPase pumps burn ATP nonstop to bail 3 Na⁺ out / 2 K⁺ in',
          explanation: 'Recharging billions of neuronal membranes costs roughly half of all brain ATP!',
        },
      ],
      takeaway: 'Millisecond speed carries a steep energy price—explaining why plants coordinate with hormones instead of brains.',
    },
    professorNoteTitle: 'Frequency Coding: How Fixed-Size Spikes Signal Gentle vs. Strong Touch',
    professorNoteFormula: 'Stimulus Intensity → Spike Rate f (Hz),  NOT Spike Height (+30 mV fixed)',
    professorNoteBody:
      'Alan Hodgkin and Andrew Huxley proved in squid giant axons (1952) that action potentials are "all-or-nothing": brushing your finger with a feather or pressing hard with a rock produces spikes of the EXACT same +30 mV height. Your nervous system encodes intensity by firing RATE—a feather triggers ~10 spikes per second, whereas strong pressure fires ~150 spikes per second across more parallel axons.',
    professorNoteValidity:
      'Tiny local interneurons (like retinal bipolar cells <100 µm long) use smooth graded voltage shifts without spikes because travel distance is microscopic.',
    practiceTitle: 'Calculate Motor Nerve Transit Time to Your Foot',
    practicePrompt:
      'A myelinated motor axon running from your lower spinal cord down to your foot muscles is d = 1.2 meters long and conducts action potentials at v = 60 m/s. How many milliseconds (ms) does one spike take to reach your foot? (Recall 1 s = 1,000 ms.)',
    mathInput: {
      prompt: 'Enter the conduction time down the 1.2 m axon (in ms):',
      correctAnswer: '20',
      tolerance: 0.1,
      unit: 'ms',
      hint: 'First divide distance by speed: 1.2 m ÷ 60 m/s = 0.02 seconds. Then multiply by 1,000 ms/s!',
      explanation:
        't = 1.2 m ÷ 60 m/s = 0.02 s = 20 ms—fast enough to catch your balance on an icy sidewalk before you fall!',
      misconceptions: [
        {
          value: '0.02',
          feedback: '0.02 is the exact time in SECONDS! Multiply 0.02 s × 1,000 to express it in milliseconds (20 ms).',
        },
        {
          value: '50',
          feedback: 'Divide distance by speed (1.2 ÷ 60 = 0.02 s = 20 ms) rather than dividing 60 by 1.2.',
        },
      ],
    },
    quizTitle: 'Predict How Dental Anesthetic Numbs Pain',
    quizPrompt:
      'Local dental anesthetics (like lidocaine) temporarily plug voltage-gated Na⁺ channels along sensory axons in your gum.',
    quizQuestion: 'Why does plugging Na⁺ channels stop pain immediately?',
    quizOptions: [
      {
        id: 'blocks-ap',
        label: 'Without Na⁺ rushing into the axon, the membrane cannot depolarize to fire or propagate action potentials to the brain',
        isCorrect: true,
        feedback:
          'Correct. Blocking Na⁺ influx prevents the rising phase of the action potential, pausing pain transmission reversibly.',
      },
      {
        id: 'destroys-hormones',
        label: 'Lidocaine dissolves all bloodstream hormones inside the mouth',
        isCorrect: false,
        feedback:
          'Lidocaine binds locally to axonal Na⁺ channel pores rather than destroying bloodstream hormones.',
      },
      {
        id: 'infinite-spikes',
        label: 'Plugging Na⁺ channels forces the nerve to fire at infinite speed',
        isCorrect: false,
        feedback:
          'Na⁺ entry creates the spike; blocking Na⁺ gates silences firing completely.',
      },
      {
        id: 'eats-myelin',
        label: 'It permanently strips myelin insulation off every jaw nerve',
        isCorrect: false,
        feedback:
          'Local anesthetics unbind harmlessly within a couple of hours without damaging myelin.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Voltage-Clamp & Patch-Clamp Electrophysiology',
      whatItEstablishes:
        'Hodgkin & Huxley’s (1952) voltage clamp and Neher & Sakmann’s single-channel patch clamp directly measure picoampere ion currents across single Na⁺ and K⁺ channel proteins.',
      whatRemainsUncertain:
        'How billions of plastic synapses coordinate long-term memory consolidation and perception remains a central frontier of neuroscience.',
      analogyLimit:
        'Unlike fixed silicon computer gates, living synapses physically grow, prune, and reweight their chemical sensitivity with experience.',
      sources: [
        {
          citation: 'Hodgkin, A. L. & Huxley, A. F. (1952). A quantitative description of membrane current and its application to conduction and excitation in nerve.',
          institutionOrJournal: 'Journal of Physiology / PMC',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1392413/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'RC Membrane Circuits',
        bridgeTitle: 'Every Axon Obeys RC Circuit Physics',
        explanation:
          'Hodgkin and Huxley modeled the lipid bilayer as a capacitor in parallel with variable ion-channel resistors—linking biology to Electrical Engineering.',
        targetLessonId: 'ee-c-3-1',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-6-4',
    unitId: 'bio-u6',
    courseCode: 'B6.4',
    badgeLabel: 'Mystery Case',
    title: 'Midnight Hummingbird Torpor vs. Hypothermia',
    subtitle: 'Why a healthy 3-gram hummingbird drops from 40 °C to 15 °C overnight—and how to prove its thermostat is still on',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-3 · Adaptive Setpoint Resetting',
    centralQuestion:
      'On a cold mountain night, a 3-gram hummingbird hangs motionless on a branch at 15 °C instead of 40 °C—is it freezing to death, or running an energy-saving night mode?',
    interactionSummary:
      'Compare regulated nocturnal torpor against accidental hypothermia and pick the continuous pre-dawn measurement that separates them.',
    observableOutcome:
      'Distinguish active setpoint lowering (torpor) from homeostatic failure (hypothermia) using defended-floor and spontaneous-rewarming evidence.',
    prerequisiteIds: ['bio-c-6-1', 'bio-c-6-2'],
    prerequisites: ['SA/V heat loss (B1.3) and negative feedback setpoints (B6.1)'],
    learningObjectives: [
      'Explain why a 3-gram hummingbird’s huge surface-area-to-volume ratio risks overnight starvation at 40 °C',
      'Calculate how lowering core temperature shrinks the heat-loss gradient ΔT = T_body − T_air',
      'Identify defended minimum temperature + pre-dawn shivering arousal as proof of regulated torpor',
    ],
    investigateTitle: 'Investigate the Cold Motionless Hummingbird at 2:00 AM',
    investigatePrompt:
      'At 2:00 AM in 10 °C mountain air, a 3 g hummingbird has a 15 °C body temperature. From one snapshot, BOTH lethal hypothermia AND regulated {{term:homeostasis-feedback|torpor}} look identical! Pick a hypothesis and choose the decisive test.',
    investigateCallout:
      'Smart homeostasis is flexible: when holding 40 °C all night would burn more fat than a tiny bird can carry, natural selection dials the thermostat down until dawn!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'feedback-loop-svg',
      specimenTitle: 'Overnight Hummingbird Thermoregulation Puzzle',
      dataKind: 'direct-measurement',
      scaleLabel: '3 g Endotherm · Daytime 40 °C vs. Nighttime 15 °C',
      caption:
        'Separating unregulated thermal collapse (hypothermia) from actively defended setpoint reduction (nocturnal torpor).',
      hotspots: [
        {
          id: 'tiny-mass',
          label: 'Extreme SA/V Ratio (3 g Bird)',
          xPct: 24,
          yPct: 48,
          scaleNote: 'Huge skin area per gram of tissue',
          observation:
            'Staying 40 °C through a 10-hour cold night would burn more nectar fat than the bird’s tiny crop and body can store.',
          biologicalRole: 'Drives strong selection to slash overnight fuel burn by ~85%.',
        },
        {
          id: 'defended-floor',
          label: 'Defended Night Setpoint (~12–15 °C)',
          xPct: 68,
          yPct: 48,
          scaleNote: 'Thermostat dialed down, NOT broken!',
          observation:
            'If night air chills to 5 °C, the torpid bird boosts O₂ burn to hold its core at its ~12 °C safety floor, then shivers back to 40 °C before sunrise.',
          biologicalRole: 'Proves closed-loop negative feedback stays active all night.',
        },
      ],
      mysteryPrompt:
        'Both Hypothesis A (regulated torpor) and Hypothesis B (accidental hypothermia) match a motionless 15 °C bird at 2:00 AM. Select one, then pick the decisive observation.',
      explanations: [
        {
          id: 'torpor',
          label: 'Hypothesis A: Regulated torpor — hypothalamic setpoint lowered deliberately until dawn',
          summary:
            'Predicts the bird defends a ~12 °C floor if air chills further AND rewarms itself to 40 °C before dawn in darkness.',
          consistentWithInitialData: true,
        },
        {
          id: 'hypothermia',
          label: 'Hypothesis B: Accidental hypothermia — thermoregulation failed and the bird is passively freezing',
          summary:
            'Predicts core temperature sinks passively toward air temperature and cannot rewarm without external heat.',
          consistentWithInitialData: true,
        },
        {
          id: 'cold-blooded',
          label: 'Hypothesis C: Hummingbirds are cold-blooded ectotherms day and night',
          summary: 'Contradicted by active 40 °C hovering flight in chilly mountain mornings.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'dawn-and-chill',
          label: 'Track core temperature and O₂ use continuously until 5:30 AM in 6 °C darkness without external warming',
          whatItMeasures: 'Tests floor defense and endogenous pre-dawn rewarming.',
          observedOutcome:
            'Core holds steady at ~12 °C in 6 °C air, then at 5:00 AM internal shivering warms the bird from 12 °C → 40 °C in 25 minutes!',
          distinguishes: true,
          interpretation:
            'Decisive! Passive hypothermia can neither defend a floor nor rewarm spontaneously in cold darkness.',
        },
        {
          id: 'weigh-once',
          label: 'Weigh the bird once at 2:00 AM (3.1 g)',
          whatItMeasures: 'Single-point body mass.',
          observedOutcome: 'Mass is 3.1 g.',
          distinguishes: false,
          interpretation: 'Cannot tell whether the thermostat is active or broken.',
        },
        {
          id: 'measure-beak',
          label: 'Measure beak length with calipers',
          whatItMeasures: 'Flower-feeding anatomy.',
          observedOutcome: 'Bill is 19 mm.',
          distinguishes: false,
          interpretation: 'Unrelated to overnight temperature control.',
        },
      ],
      analogyLimit:
        'Torpor is often called "mini-hibernation," yet hummingbirds rewarm every morning whereas hibernating ground squirrels stay cold for weeks.',
    },
    explainTitle: 'Dynamic Setpoints Solve Overnight Energy Crises',
    explainPrompt:
      'Heat leaks out of an animal in direct proportion to the temperature gap ΔT between its warm body and cold night air. Lowering T_body shrinks ΔT dramatically.',
    formulaEquation: 'Heat Loss Rate  Q̇ = C · (T_body − T_air) = C · ΔT',
    formulaCaption:
      'Dialing T_body down toward T_air slashes conductive heat loss and slows enzymatic ATP burn simultaneously.',
    workedExample: {
      title: 'Comparing Daytime vs. Torpor Heat-Loss Gradients',
      problem:
        'In 10 °C night air, compare ΔT = T_body − T_air if a hummingbird defends 40 °C versus dropping into 15 °C torpor.',
      steps: [
        {
          expression: 'Normothermic (40 °C): ΔT = 40 − 10 = 30 °C gap',
          explanation: 'A steep 30 °C gradient bleeds body heat rapidly across thin skin.',
        },
        {
          expression: 'Torpor (15 °C): ΔT = 15 − 10 = 5 °C gap (6× smaller!)',
          explanation: 'Cutting ΔT from 30 °C to 5 °C slashes overnight fat loss by ~85%.',
        },
      ],
      takeaway: 'Adjusting the setpoint turns survival math from impossible to effortless.',
    },
    professorNoteTitle: 'Fever and Torpor Are Mirror-Image Setpoint Shifts',
    professorNoteFormula: 'Fever: ↑ Setpoint (+2 °C)  |  Torpor: ↓ Setpoint (−25 °C)',
    professorNoteBody:
      'Physiologists separate regulated setpoint shifts from broken homeostasis with one crisp test: does the body actively defend the new temperature? In influenza fever, shivering at 38.5 °C proves your hypothalamus raised its setpoint to ~39.5 °C to slow viral replication. In hummingbird torpor, burning extra O₂ to stay at 12 °C when outside air hits 4 °C proves active regulation at a lowered floor.',
    professorNoteValidity:
      'A 15 °C torpid bird needs ~20 minutes of shivering before it can fly from predators, so fat-rich birds on warm nights often skip torpor.',
    practiceTitle: 'Calculate the Reduced Heat-Loss Gradient in Torpor',
    practicePrompt:
      'On a chilly 8 °C mountain night, an Andean hummingbird lowers its core temperature from 40 °C down to a defended torpor setpoint of 14 °C. What is the remaining temperature difference ΔT = T_body − T_air between the torpid bird and the night air?',
    mathInput: {
      prompt: 'Enter the torpor temperature gradient ΔT (in °C):',
      correctAnswer: '6',
      tolerance: 0.1,
      unit: '°C',
      hint: 'Subtract the outside night air temperature (8 °C) from the bird’s torpid body temperature (14 °C).',
      explanation:
        'ΔT = 14 °C − 8 °C = 6 °C (compared to 40 − 8 = 32 °C if it had stayed normothermic—more than a 5-fold drop in heat-loss gradient!).',
      misconceptions: [
        {
          value: '26',
          feedback: '26 °C is how much the bird cooled from daytime (40 − 14); subtract air temperature from torpid body temperature (14 − 8 = 6 °C).',
        },
        {
          value: '32',
          feedback: '32 °C is the daytime gradient (40 − 8); use the 14 °C torpor body temperature (14 − 8 = 6 °C).',
        },
      ],
    },
    quizTitle: 'Separate Regulated Fever From Unregulated Heatstroke',
    quizPrompt:
      'Hiker A (with the flu) and Hiker B (exhausted in 42 °C desert heat) both have a 39.5 °C core temperature. Hiker A is shivering under a blanket feeling cold; Hiker B is flushed and dizzy.',
    quizQuestion: 'How do their hypothalamic setpoints differ?',
    quizOptions: [
      {
        id: 'setpoint-diff',
        label: 'Hiker A’s setpoint was actively raised to ~40 °C (regulated fever), whereas Hiker B’s setpoint is still 37 °C with overwhelmed cooling (heat stress)',
        isCorrect: true,
        feedback:
          'Correct. Shivering at 39.5 °C shows Hiker A’s hypothalamus is actively pushing temperature up to a raised immune setpoint.',
      },
      {
        id: 'both-broken',
        label: 'Both hikers have identical broken thermostats',
        isCorrect: false,
        feedback:
          'Fever is an immune-regulated setpoint increase, whereas heat exhaustion/stroke is cooling-capacity failure.',
      },
      {
        id: 'b-torpor',
        label: 'Hiker B has entered energy-saving torpor',
        isCorrect: false,
        feedback:
          'Torpor lowers core temperature below normal; overheating at 39.5 °C is the opposite.',
      },
      {
        id: 'a-hypothermic',
        label: 'Hiker A is hypothermic because they feel chilly',
        isCorrect: false,
        feedback:
          'Hiker A feels chilly only because 39.5 °C sits slightly below their newly raised 40 °C fever setpoint.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Open-Flow Respirometry & Infrared Thermography',
      whatItEstablishes:
        'Overnight O₂ respirometry and thermal video of wild Andean hummingbirds confirm defended minimum setpoints (down to ~3.3 °C in black metaltails!) and spontaneous pre-dawn arousal.',
      whatRemainsUncertain:
        'How evening fat sensors in the hummingbird brain decide each night whether to enter torpor is actively researched.',
      analogyLimit:
        'Torpor is not fainting—heart rhythm, breathing, and circadian dawn clocks stay tightly controlled.',
      sources: [
        {
          citation: 'Wolf, B. O. et al. (2020). Extreme and variable torpor among high-elevation Andean hummingbird species.',
          institutionOrJournal: 'Biology Letters (Royal Society)',
          url: 'https://royalsocietypublishing.org/doi/10.1098/rsbl.2020.0428',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Songbird Foraging Budgets',
        bridgeTitle: 'From Overnight Torpor to Robin Lawn Foraging',
        explanation:
          'Larger robins stay near 40 °C all night—driving the intense morning worm hunting you will test in Unit 8.',
        targetLessonId: 'bio-c-8-2',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-6-5',
    unitId: 'bio-u6',
    courseCode: 'B6.5',
    badgeLabel: 'Everyday Biology',
    title: 'Pulse Recovery, Pupil Reflex & Midday Wilt',
    subtitle: 'Observing negative feedback loops in your own body and garden plants across milliseconds, minutes, and hours',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-3 · Everyday Physiology',
    centralQuestion:
      'Why do your pupils shrink in 0.2 seconds in bright sun, why does your heart pound for two minutes AFTER climbing stairs, and why do squash leaves droop at 2 PM yet perk up by dusk?',
    interactionSummary:
      'Compare three everyday feedback loops across millisecond nerve reflexes, minute-scale CO₂/pulse recovery, and hour-scale plant turgor balance.',
    observableOutcome:
      'Identify sensor, timescale, and effector across three observable feedback loops and calculate cardiac output.',
    prerequisiteIds: ['bio-c-6-1', 'bio-c-6-3'],
    prerequisites: ['Negative feedback (B6.1) and neural vs. hormonal speeds (B6.3)'],
    learningObjectives: [
      'Trace the 200 ms neural pupil reflex protecting retinal photoreceptors',
      'Explain why brainstem chemoreceptors track dissolved blood CO₂ (pH) to drive breathing and heart output',
      'Explain reversible afternoon leaf wilt via evaporation temporarily outpacing root uptake',
    ],
    investigateTitle: 'Inspect Three Feedback Loops Across Timescales',
    investigatePrompt:
      'Tap each everyday response below. Notice how natural selection matched each {{term:homeostasis-feedback|negative feedback}} speed—from fast {{term:action-potential|action potentials}} to gradual {{term:turgor-pressure|turgor pressure}} refill—to the urgency of the risk.',
    investigateCallout:
      'Every time you catch your breath on a stair landing or watch a garden plant perk back up at sunset, you are watching live homeostatic recovery!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'neuron-synapse-svg',
      specimenTitle: 'Timescales of Living Feedback: 0.2 Seconds to 2 Hours',
      dataKind: 'direct-measurement',
      scaleLabel: 'Pupil Reflex (~0.2 s) · Stair Pulse (~2 min) · Leaf Wilt (~2 h)',
      caption:
        'Fast neural reflexes shield retinas in split seconds, brainstem sensors clear blood CO₂ over minutes, and osmotic stomata refill leaves over hours.',
      hotspots: [
        {
          id: 'pupil',
          label: 'Pupil Light Reflex (~200 ms)',
          xPct: 24,
          yPct: 48,
          scaleNote: 'Fast neural arc',
          observation:
            'Stepping into bright sun fires retinal sensors → midbrain → iris muscle constriction in ~0.2 seconds.',
          biologicalRole: 'Protects delicate photoreceptors from sudden light overload.',
        },
        {
          id: 'pulse',
          label: 'Post-Stair Pulse & Breathing (~2 min)',
          xPct: 50,
          yPct: 42,
          scaleNote: 'Medulla tracks blood CO₂ / H⁺',
          observation:
            'After climbing stairs, muscle CO₂ lowers blood pH slightly; brainstem sensors keep heart rate and breathing elevated until CO₂ clears.',
          biologicalRole: 'Restores arterial pH (~7.40) and repays muscle oxygen stores.',
        },
        {
          id: 'wilt',
          label: 'Reversible Midday Wilt (~2 h)',
          xPct: 76,
          yPct: 52,
          scaleNote: 'ABA hormone + osmotic refill',
          observation:
            'Hot 2 PM sun evaporates leaf water faster than roots pull it up; cooler dusk slows evaporation so roots refill leaf turgor.',
          biologicalRole: 'Drooping cuts solar heat load and closes stomata without permanent damage.',
        },
      ],
      dailyLifePrompt:
        'Quick self-lab: count your seated wrist pulse for 15 s (×4 = BPM), walk briskly up one flight of stairs, and measure immediately vs. 2 minutes later to watch feedback recovery!',
      analogyLimit:
        'Healthy people at sea level breathe harder after stairs mainly because brainstem sensors detect rising CO₂ (acidic H⁺), not because blood O₂ hit zero!',
    },
    explainTitle: 'Matching Loop Speed to Physical Urgency',
    explainPrompt:
      'Bright sun can bleach retinas in a second (requiring fast nerves), stair exercise dumps CO₂ into blood over minutes (cardiorespiratory loop), and afternoon leaf drying unfolds over hours (stomatal osmosis).',
    formulaEquation: 'Cardiac Output  CO = Heart Rate (BPM) × Stroke Volume (mL/beat)',
    formulaCaption:
      'During stair climbing, sympathetic nerves boost BOTH heart rate and stroke volume—multiplying blood flow up to 4–5× to clear CO₂ and deliver O₂.',
    workedExample: {
      title: 'Why Holding Your Breath Triggers Urgent Drive While O₂ Is Still 96%',
      problem:
        'Forty-five seconds into holding your breath, blood oxygen is still ~96% full, yet your chest feels an intense urge to breathe. What sensor is firing?',
      steps: [
        {
          expression: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ (rising CO₂ acidifies blood)',
          explanation: 'Cells keep making CO₂ every second; trapped CO₂ lowers cerebrospinal fluid pH.',
        },
        {
          expression: 'Brainstem pH sensors fire urgent inhale command',
          explanation: 'Tracking CO₂ build-up warns your brain early—long before O₂ drops dangerously low!',
        },
      ],
      takeaway: 'Your breathing drive is primarily a tight CO₂/pH negative feedback loop.',
    },
    professorNoteTitle: 'Autonomic Push–Pull on the Heart’s Pacemaker',
    professorNoteFormula: 'Sympathetic (Norepinephrine ↑ BPM)  vs.  Parasympathetic Vagus (Acetylcholine ↓ BPM)',
    professorNoteBody:
      'Just like insulin and glucagon steer blood sugar from opposite sides, two branches of your autonomic nervous system steer your heart’s sinoatrial pacemaker beat by beat. Climbing stairs activates sympathetic accelerator fibers; sitting down activates the vagus nerve brake, pulling heart rate exponentially back to baseline.',
    professorNoteValidity:
      'Above 3,000 meters on high mountains, low atmospheric O₂ strongly recruits carotid-artery O₂ sensors alongside brainstem CO₂ sensors.',
    practiceTitle: 'Calculate Resting Cardiac Output',
    practicePrompt:
      'While sitting quietly at rest, an adult’s heart beats at 70 beats per minute (BPM) and pumps 70 mL of blood with each beat (stroke volume). How many milliliters of blood does the heart pump per minute?',
    mathInput: {
      prompt: 'Enter resting cardiac output (in mL/min):',
      correctAnswer: '4900',
      tolerance: 1,
      unit: 'mL/min',
      hint: 'Multiply heart rate (70 beats/min) by stroke volume (70 mL/beat).',
      explanation:
        '70 beats/min × 70 mL/beat = 4,900 mL/min (4.9 liters per minute—nearly your entire body’s blood volume circulated every single minute at rest!).',
      misconceptions: [
        {
          value: '140',
          feedback: 'Multiply 70 × 70 (= 4,900 mL/min) rather than adding 70 + 70.',
        },
        {
          value: '4.9',
          feedback: '4.9 is the volume in LITERS/min! Multiply by 1,000 to enter milliliters per minute (4,900 mL/min).',
        },
      ],
    },
    quizTitle: 'Explain Evening Recovery of a Drooping Squash Plant',
    quizPrompt:
      'At 2:00 PM on a hot sunny day, a backyard squash plant’s broad leaves droop noticeably. By 7:00 PM—with zero extra watering—the exact same leaves stand crisp and upright again.',
    quizQuestion: 'Why did the leaves recover on their own by evening?',
    quizOptions: [
      {
        id: 'evening-turgor',
        label: 'Cooler evening air slowed leaf evaporation below root water uptake, refilling leaf vacuoles and restoring turgor pressure',
        isCorrect: true,
        feedback:
          'Correct. Midday wilt happens when afternoon transpiration briefly outpaces root uptake; once evening slows water loss, moist roots re-pressurize the cells.',
      },
      {
        id: 'new-leaves',
        label: 'The plant grew brand-new leaves in five hours',
        isCorrect: false,
        feedback:
          'New leaves take days to grow; the existing leaves rehydrated osmotically.',
      },
      {
        id: 'cuticle-rain',
        label: 'Waxy upper leaf surfaces drank humidity straight out of dry evening air',
        isCorrect: false,
        feedback:
          'Waxy cuticles block water passage; water refilled upward from damp soil via xylem.',
      },
      {
        id: 'turned-wood',
        label: 'Squash leaves turned into rigid woody bark at sunset',
        isCorrect: false,
        feedback:
          'Soft squash leaves rely strictly on vacuolar water turgor rather than woody lignin.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Capnography, ECG Recovery & Leaf Water-Potential Gauges',
      whatItEstablishes:
        'End-tidal CO₂ monitors, heart-rate recovery curves, and pressure-chamber leaf gauges directly confirm closed-loop negative feedback across everyday physiology.',
      whatRemainsUncertain:
        'Genetic differences in vagal recovery speed and chemoreceptor sensitivity across athletic training states remain actively studied.',
      analogyLimit:
        'Temporary midday wilt differs from permanent drought wilting—if soil dries completely, evening shade alone cannot refill leaf turgor.',
      sources: [
        {
          citation: 'Guyenet, P. G. & Bayliss, D. A. (2015). Neural Control of Breathing and CO₂ Homeostasis.',
          institutionOrJournal: 'Neuron',
          url: 'https://www.cell.com/neuron/fulltext/S0896-6273(15)00675-3',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Living Leaf Cell Turgor',
        bridgeTitle: 'Back to the 400× Leaf Micrograph',
        explanation:
          'Evening squash-leaf recovery is the whole-garden view of the exact vacuolar turgor you inspected at 400× in Unit 1.',
        targetLessonId: 'bio-c-1-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-6-6',
    unitId: 'bio-u6',
    courseCode: 'B6.6',
    badgeLabel: 'Molecular Physiology',
    title: 'Oxygen Delivery & the Hemoglobin Bohr Shift',
    subtitle: 'How red blood cells automatically unload 3× more oxygen right where sprinting muscles need it most',
    durationMinutes: 7,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-2 · HS-LS1-3 · Gas Transport & Allostery',
    centralQuestion:
      'Red blood cells have no nuclei or brains—so how does hemoglobin know to grab O₂ tightly in your lungs yet let go of 3× more O₂ inside a hot, hard-working leg muscle than in a resting arm?',
    interactionSummary:
      'Predict hemoglobin oxygen unloading across lung, resting-tissue, and acidic sprinting-muscle conditions and inspect replicate dissociation measurements.',
    observableOutcome:
      'Explain the Bohr effect (CO₂/H⁺ and heat lowering hemoglobin O₂ affinity) as automatic molecular feedback matching oxygen delivery to cellular respiration.',
    prerequisiteIds: ['bio-c-6-1', 'bio-c-6-5'],
    prerequisites: ['CO₂ blood chemistry (B6.5) and protein shape/function (B4.1)'],
    learningObjectives: [
      'Explain why lungs (high O₂, pH 7.4) load hemoglobin to ~98% saturation while resting tissues unload ~25% of carried O₂',
      'Explain how rising CO₂ (acidic H⁺, pH 7.1) and warmth in sprinting muscle reshape hemoglobin to unload ~75% of its O₂',
      'Calculate mL of O₂ delivered per deciliter of blood across resting vs. sprinting muscle beds',
    ],
    investigateTitle: 'Test How Muscle CO₂ & Acid Reshape Hemoglobin Unloading',
    investigatePrompt:
      'In 1904 Christian Bohr discovered a built-in molecular {{term:homeostasis-feedback|feedback}} marvel: the waste products of hard-working mitochondria (CO₂, H⁺ acid, and heat) tug on hemoglobin’s folded {{term:amino-acid|amino acid}} chains so it releases extra O₂ on the spot! Predict the sprinting unloading fraction below.',
    investigateCallout:
      'Hemoglobin needs no central dispatcher: wherever muscles burn ATP fastest, local CO₂ and H⁺ automatically loosen hemoglobin’s grip on oxygen!',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'feedback-loop-svg',
      experimentTitle: 'Hemoglobin O₂ Unloading Fraction Across Tissue Conditions (n = 5 blood samples)',
      dataKind: 'simulated-model',
      dataSourceNote:
        'Simulated blood-gas physiology dataset calibrated to human oxyhemoglobin dissociation curves (pO₂ = 40 mmHg resting pH 7.4 vs. pO₂ = 20 mmHg, pH 7.1, 39 °C sprinting muscle).',
      question: 'When arterial blood (~98% O₂-saturated) flows through a warm, CO₂-rich sprinting leg muscle (pH 7.1) versus a resting muscle (pH 7.4), how much of its carried O₂ unloads?',
      predictionOptions: [
        {
          id: 'bohr-boost',
          label: 'Unloading jumps from ~25% at rest up to ~75% in sprinting muscle as acidic H⁺ and low local O₂ loosen hemoglobin’s grip (the Bohr shift)',
          isSupported: true,
          feedback:
            'Supported! Resting tissue leaves ~75% O₂ reserve on hemoglobin, whereas acidic, warm, low-pO₂ sprinting capillaries automatically extract ~75% of carried oxygen!',
        },
        {
          id: 'acid-locks',
          label: 'Acidic CO₂ locks oxygen tighter onto hemoglobin so sprinting muscles receive LESS oxygen (only ~5%)',
          isSupported: false,
          feedback:
            'Binding H⁺ and CO₂ stabilizes hemoglobin’s low-affinity T-state, releasing MORE oxygen into active tissues, not less.',
        },
        {
          id: 'always-100',
          label: 'Hemoglobin dumps 100% of its oxygen in every tissue even while you sleep',
          isSupported: false,
          feedback:
            'At rest, venous blood returns ~75% saturated—keeping a built-in safety reserve ready for sudden sprinting!',
        },
      ],
      metricLabel: 'Fraction of Carried O₂ Unloaded',
      unit: '%',
      treatments: [
        {
          id: 'resting-ctrl',
          label: 'Resting Muscle · pH 7.4, 37 °C (Control)',
          isControl: true,
          setupSummary: 'Normal venous pO₂ = 40 mmHg, normal pH 7.40.',
          replicates: [23, 26, 25, 24, 27],
          unit: '%',
          modelPrediction: 25,
          interpretation: 'Unloads ~25% of bound O₂ for basal ATP demand; retains ~75% safety reserve.',
        },
        {
          id: 'moderate-jog',
          label: 'Brisk Jogging · pH 7.25, 38 °C',
          setupSummary: 'Rising CO₂ and H⁺ shift the dissociation curve rightward.',
          replicates: [51, 55, 53, 56, 50],
          unit: '%',
          modelPrediction: 53,
          interpretation: 'Rightward Bohr shift more than doubles oxygen extraction per mL of blood.',
        },
        {
          id: 'sprint-acid',
          label: 'Sprinting Muscle · pH 7.10, 39 °C',
          setupSummary: 'High mitochondrial CO₂, lactic H⁺, warmth, and low local pO₂ (20 mmHg).',
          replicates: [73, 77, 75, 76, 74],
          unit: '%',
          modelPrediction: 75,
          interpretation: 'Unloads ~75% of bound O₂—delivering 3× more O₂ per heartbeat right to sprinting fibers!',
        },
      ],
      revisionPrompt:
        'When that venous blood returns to your lungs and you exhale CO₂, blood pH rises back to 7.4—what happens to hemoglobin’s O₂ affinity inside lung capillaries?',
      analogyLimit:
        'Hemoglobin does not "sense need" consciously—H⁺ ions simply form salt bridges on histidine amino acids that favor the open oxygen-releasing shape.',
    },
    explainTitle: 'The Bohr Effect: Local Chemistry Directs Delivery',
    explainPrompt:
      'Active mitochondria consume O₂ and release CO₂ + heat. CO₂ forms H⁺ ions (`CO₂ + H₂O ⇌ H⁺ + HCO₃⁻`) that bind hemoglobin and nudge it to release extra O₂—then exhaling CO₂ in the lungs flips affinity right back high!',
    formulaEquation: 'Hb(O₂)₄  +  H⁺ (from active muscle CO₂)  ⇌  HbH⁺  +  4 O₂ (Released to Muscle)',
    formulaCaption:
      'Reversible equilibrium: high H⁺ in working muscle pushes the reaction RIGHT (releasing O₂); high O₂ and exhaled CO₂ in lungs push it LEFT (reloading O₂).',
    workedExample: {
      title: 'Multiplying Cardiac Output Gain by Bohr Extraction Gain',
      problem:
        'During hard sprinting, cardiac blood flow increases ~4× AND local hemoglobin O₂ extraction rises 3× (from 25% to 75%). By what total factor does O₂ delivery to muscles increase?',
      steps: [
        {
          expression: 'Blood flow multiplier (4×) × Extraction multiplier (3×) = 12× total O₂ delivery!',
          explanation: 'Pumping faster and unloading smarter multiply together.',
        },
        {
          expression: 'In the lungs: CO₂ exhaled → pH returns to 7.4 → Hb reloads to 98%',
          explanation: 'Reversibility keeps pickup at the lungs nearly complete.',
        },
      ],
      takeaway: 'Cooperative protein folding + local negative feedback boosts muscle O₂ supply >10-fold within seconds.',
    },
    professorNoteTitle: 'Why Fetal Hemoglobin Has Higher O₂ Affinity Than Maternal Blood',
    professorNoteFormula: 'HbF (α₂γ₂) Affinity  >  Adult HbA (α₂β₂) Affinity Across the Placenta',
    professorNoteBody:
      'Across the placenta, a developing fetus must pull oxygen from its mother’s bloodstream rather than air. Human fetuses solve this by expressing gamma-globin chains (`HbF`) instead of adult beta-globin (`HbA`, the same gene mutated in sickle-cell disease from Lesson B4.1!). Because `HbF` binds oxygen slightly more tightly at the exact same pO₂, oxygen flows smoothly from maternal `HbA` onto fetal `HbF`—and that insight inspired modern gene therapies reactivating `HbF` to treat sickle-cell disease!',
    professorNoteValidity:
      'Carbon monoxide (CO) is lethal because it binds hemoglobin ~200× tighter than O₂ AND locks remaining subunits so tightly they cannot unload O₂ to tissues.',
    practiceTitle: 'Calculate Oxygen Volume Unloaded in Sprinting Muscle',
    practicePrompt:
      'Every deciliter (100 mL) of fully oxygenated arterial blood carries 20 mL of bound O₂ gas. When that blood flows through warm, CO₂-rich sprinting leg capillaries and the Bohr shift triggers 75% unloading, how many mL of O₂ are delivered per deciliter of blood?',
    mathInput: {
      prompt: 'Enter the volume of O₂ unloaded per dL in sprinting muscle (in mL):',
      correctAnswer: '15',
      tolerance: 0.1,
      unit: 'mL',
      hint: 'Take 75% (0.75) of the 20 mL carried per deciliter: 20 × 0.75.',
      explanation:
        '20 mL/dL × 0.75 = 15 mL of O₂ delivered per deciliter of blood (3× the 5 mL/dL unloaded in resting tissue at 25%!).',
      misconceptions: [
        {
          value: '5',
          feedback: '5 mL/dL is the resting delivery (25% of 20 mL), or the remaining reserve left on venous blood during sprinting. Compute 75% of 20 mL!',
        },
        {
          value: '75',
          feedback: '75% is the percentage unloaded; multiply 20 mL × 0.75 to find milliliters of O₂.',
        },
      ],
    },
    quizTitle: 'Connect Unit 4 Gene Switching to Placental Oxygen Transfer',
    quizPrompt:
      'Inside the placenta, maternal red blood cells and fetal red blood cells pass close by without mixing, yet oxygen moves reliably from mother to fetus.',
    quizQuestion: 'What molecular difference ensures oxygen transfers from maternal hemoglobin to fetal hemoglobin?',
    quizOptions: [
      {
        id: 'fetal-affinity',
        label: 'Fetal hemoglobin (HbF) uses gamma subunits with higher O₂-binding affinity than adult maternal hemoglobin (HbA), pulling dissolved O₂ onto fetal cells',
        isCorrect: true,
        feedback:
          'Correct. Higher-affinity fetal HbF + maternal CO₂ transfer (double Bohr shift) drives efficient O₂ loading into fetal blood.',
      },
      {
        id: 'fetus-lungs',
        label: 'Fetal lungs breathe amniotic water to make extra oxygen',
        isCorrect: false,
        feedback:
          'Amniotic fluid does not supply breathable O₂; 100% of fetal oxygen arrives across the placenta from maternal blood.',
      },
      {
        id: 'active-o2-pump',
        label: 'ATP-powered oxygen pumps actively push O₂ against its gradient',
        isCorrect: false,
        feedback:
          'No biological membrane has an active O₂ pump—O₂ always moves by passive diffusion aided by hemoglobin affinity.',
      },
      {
        id: 'no-hemoglobin',
        label: 'Maternal blood lacks hemoglobin during pregnancy',
        isCorrect: false,
        feedback:
          'Maternal red blood cells are packed with adult HbA carrying O₂ from her lungs to the placenta.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Christian Bohr’s Blood-Gas Tonometry (1904) & Max Perutz X-Ray Crystallography',
      whatItEstablishes:
        'Blood tonometry curves and Max Perutz’s atomic X-ray structures of T-state (deoxy) vs. R-state (oxy) hemoglobin directly reveal the histidine salt bridges driving the Bohr effect.',
      whatRemainsUncertain:
        'Engineering stable cell-free artificial hemoglobin oxygen carriers for trauma ambulances without nitric-oxide side effects remains an active biomedical challenge.',
      analogyLimit:
        'Calling hemoglobin an "oxygen truck" is useful, except real trucks do not automatically dump 3× more cargo wherever road CO₂ rises!',
      sources: [
        {
          citation: 'Perutz, M. F. (1970). Stereochemistry of cooperative effects in haemoglobin.',
          institutionOrJournal: 'Nature',
          url: 'https://www.nature.com/articles/228726a0',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Hemoglobin Codons & Sickle-Cell Therapy',
        bridgeTitle: 'Revisit the Hemoglobin Gene in Unit 4',
        explanation:
          'Connect hemoglobin’s physiological Bohr shift directly back to the GAG → GUG beta-globin codon mutation in Lesson B4.1!',
        targetLessonId: 'bio-code-of-life',
      },
    ],
  }),
];
