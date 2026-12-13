import type { Lesson } from '../../types/curriculum';
import { buildEeCourseLesson } from './lessonFactory';

export const EE_MODULE_6_LESSONS: Lesson[] = [
  buildEeCourseLesson({
    id: 'ee-c-6-1',
    courseCode: 'E6.1',
    unitId: 'ee-m6',
    title: 'Sensors, Transfer Curves & Live-Zero Calibration',
    subtitle: 'Translating water conductivity, heat, and pressure into honest, self-checking voltages',
    durationMinutes: 6,
    difficulty: 'Foundational',
    standardsTag: 'EE-6.1 Sensor Transfer Functions & Live-Zero Offset',
    prerequisiteIds: ['ee-c-2-5', 'ee-c-5-5'],
    prerequisites: ['Voltage dividers and op-amp buffering'],
    centralQuestion:
      'A water-quality probe outputs volts, not numbers—how does a linear transfer curve convert volts back into physical units while catching snapped cables automatically?',
    interactionSummary:
      'Explore a calibrated sensor transfer curve V = V_offset + S · κ on the measurement bench and invert measured volts into conductivity.',
    observableOutcome:
      'Invert linear sensor equations x = (V_sensor − V_offset) / S and explain live-zero open-wire fault detection.',
    buildDiscover: {
      title: 'Map Physical Units Onto Sensor Volts',
      prompt:
        'Vary physical input on the Sensor Conditioning bench (`V_sensor = 0.20 V + 0.25 · κ`). Check how sensitivity `S` sets slope, while the `0.20 V` baseline offset guarantees a healthy probe never reads `0.00 V`!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'sensor-conditioning',
        promptHint:
          'Verify both ends of the measurement window stay cleanly inside 0 V to 3.30 V without saturating the ADC!',
      },
      insightCallout:
        'Setting 0 mS/cm to 0.20 V (“live zero”) is a classic safety trick: if a fish bites through the cable and V drops to 0.00 V, software flags a hardware fault immediately!',
    },
    whyItWorks: {
      title: 'Offset + Slope Calibration & Inverse Readout',
      prompt:
        'Two-point calibration against known chemical standards fixes zero offset `V_offset` and sensitivity `S`, letting firmware invert every voltage sample cleanly.',
      equation: 'V_sensor = V_offset + S · κ     ⇔     κ = (V_sensor − V_offset) / S',
      equationCaption: 'Forward transduction equation and inverse physical readout formula',
      workedExample: {
        title: 'Baseline vs. Salt-Runoff Surge on the Odyssey Lake Probe',
        problem:
          'Using V_sensor = 0.20 V + (0.25 V per mS/cm) · κ, compute probe output at calm lake baseline (2.0 mS/cm) and storm salt surge (6.0 mS/cm).',
        steps: [
          {
            expression: 'Calm baseline (2.0 mS/cm): V = 0.20 + 0.25(2.0) = 0.70 V',
            explanation: 'Steady healthy lake voltage well above the 0.20 V live-zero floor.',
          },
          {
            expression: 'Runoff surge (6.0 mS/cm): V = 0.20 + 0.25(6.0) = 1.70 V  (+1.00 V step!)',
            explanation: 'Produces a crisp +1.00 V step that you will qualify in Capstone E6.8!',
          },
        ],
        takeaway:
          'Never guess what a sensor voltage means—write down its transfer curve, units of S, and valid voltage window first.',
      },
      goDeeper: {
        title: 'Two-Point Calibration & Industrial 4–20 mA Current Loops',
        formula: 'S = (V₂ − V₁) / (κ₂ − κ₁),     I_loop = 4 mA + 16 mA · (x / x_max)',
        body: 'In factories and dams where cables stretch hundreds of meters, engineers transmit sensor readings as a regulated current between 4 mA (0% reading) and 20 mA (100% reading) instead of voltage! By KCL, current is identical at both ends of a long resistive cable regardless of I·R wire drop—and 0 mA instantly announces a broken wire.',
        dimensionalOrEngineeringNote:
          'Unit check: Subtracting V_offset [V] leaves volts, and dividing [V] by sensitivity [V / (mS/cm)] cancels volts to yield [mS/cm].',
      },
    },
    yourTurn: {
      title: 'Convert Sensor Voltage Into Lake Conductivity',
      prompt:
        'Invert the Odyssey Lake probe equation to decode a live voltmeter reading.',
      mathInput: {
        prompt:
          'The Odyssey Lake conductivity probe obeys `V_sensor = 0.20 + 0.25 · κ` (with `V_sensor` in `V` and `κ` in `mS/cm`). When your buffered voltmeter reads `1.70 V`, what is the water’s conductivity `κ` in `mS/cm`?',
        correctAnswer: 6,
        acceptedAnswers: ['6', '6.0'],
        unit: 'mS/cm',
        hint: 'Subtract the 0.20 V zero-offset first (1.70 − 0.20 = 1.50 V), then divide by 0.25 V/(mS/cm).',
        explanation:
          'Exact! κ = (1.70 − 0.20) / 0.25 = 1.50 / 0.25 = 6.0 mS/cm.',
        misconceptions: [
          {
            value: '6.8',
            feedback:
              '6.8 mS/cm divided 1.70 by 0.25 without subtracting the 0.20 V live-zero offset first!',
          },
          {
            value: '0.625',
            feedback:
              'Check the inverse algebra: solve 0.20 + 0.25·κ = 1.70 by subtracting 0.20 and dividing by 0.25.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Catch a Severed Underwater Probe Cable',
      prompt:
        'At 3:00 AM during a storm, the lake station reads `V_sensor = 0.000 V` continuously on its `V = 0.20 + 0.25·κ` conductivity channel.',
      quizPrompt: 'How should well-engineered station software interpret 0.000 V?',
      options: [
        {
          id: 'a',
          label: 'Log a scientific discovery of negative water conductivity (−0.80 mS/cm)',
          isCorrect: false,
          feedback:
            'Electrical conductivity of water can never be negative—blind formula plugging masks broken hardware!',
        },
        {
          id: 'b',
          label: 'Report normal distilled rainwater (0.00 mS/cm)',
          isCorrect: false,
          feedback:
            'Even pure 0.00 mS/cm water outputs the 0.20 V live-zero baseline when the sensor is powered and connected.',
        },
        {
          id: 'c',
          label: 'Flag a Sensor / Open-Wire Hardware Fault because 0.00 V falls below the 0.20 V live-zero minimum',
          isCorrect: true,
          feedback:
            'Smart engineering! Reserving 0.00–0.15 V as an out-of-range fault band separates broken wires from clean water automatically.',
        },
        {
          id: 'd',
          label: 'Trigger a high-salinity chemical spill alarm immediately',
          isCorrect: false,
          feedback:
            'High salinity drives V_sensor UP toward 1.70–2.70 V, not down to 0.00 V.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Ion Concentration & Lake Water Calibration',
        bridgeTitle: 'Same Lake Probe, Two Scientific Lenses',
        explanation:
          'Chemistry C6.8 explains why dissolved ions carry charge in water; EE E6.1–E6.8 builds the analog and digital instrument that measures it reliably.',
        targetLessonId: 'chem-c-6-8',
      },
    ],
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-2',
    courseCode: 'E6.2',
    unitId: 'ee-m6',
    title: 'Analog Front-End Conditioning & Dynamic Range',
    subtitle: 'Scaling weak sensor spans to fill your ADC’s voltage window without clipping the ceiling',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.2 Signal Conditioning, Span Scaling & Rail Headroom',
    prerequisiteIds: ['ee-c-6-1', 'ee-c-5-5'],
    prerequisites: ['Sensor curves and op-amp feedback'],
    centralQuestion:
      'If a temperature probe varies only from 0.10 V to 0.50 V, why throw away 85% of a 3.30 V digitizer’s resolution when an op-amp front end can stretch it cleanly?',
    interactionSummary:
      'Tune gain and offset on the Sensor Conditioning bench so weak sensor signals span ~85–90% of the 3.30 V ADC window with safe anti-clipping margin.',
    observableOutcome:
      'Select Analog Front-End (AFE) gain G so conditioned signals maximize ADC dynamic range while respecting V_ref headroom.',
    buildDiscover: {
      title: 'Stretch Weak Signals Without Hitting the 3.30 V Ceiling',
      prompt:
        'Use the Sensor Conditioning bench to scale a narrow sensor output with an {{term:op-amp-feedback|op-amp front end}}. Watch how higher gain unlocks finer digital detail—right up until excessive gain slams flat against the `3.30 V` ADC ceiling!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'sensor-conditioning',
        promptHint:
          'Aim to use ~85–90% of the 0–3.30 V span so extreme field readings still have ~0.30 V of anti-clipping headroom.',
      },
      insightCallout:
        'Stretching a 0.40 V sensor span by 6× before digitization gives you 6× more ADC staircase codes—equivalent to adding ~2.6 free bits of precision!',
    },
    whyItWorks: {
      title: 'Four Jobs of an Analog Front End (AFE)',
      prompt:
        'Between raw cable and microcontroller pin, an AFE **(1)** buffers high sensor impedance, **(2)** shifts/scales voltage into `[0, V_ref]`, **(3)** low-pass filters noise, and **(4)** clamps ESD voltage spikes.',
      equation: 'V_ADC_in = G · (V_sensor − V_shift),     0 V < V_min ≤ V_max < V_ref',
      equationCaption: 'Linear AFE conditioning mapped strictly inside the ADC reference window',
      workedExample: {
        title: 'Checking Gain Headroom on Our 0.20–2.70 V Lake Probe (V_ref = 3.30 V)',
        problem:
          'Across 0–10 mS/cm, the lake probe outputs 0.20 V to 2.70 V. Compare Gain = 2.0× versus a Gain = 1.0× unity buffer.',
        steps: [
          {
            expression: 'Gain = 2.0×: V_max = 2 × 2.70 V = 5.40 V > 3.30 V  →  clips everything above 5.8 mS/cm!',
            explanation: 'Blind amplification blinds the instrument during strong runoff events.',
          },
          {
            expression: 'Gain = 1.0× buffer: spans 0.20 V to 2.70 V cleanly inside 3.30 V (0.60 V margin)',
            explanation: 'Zero loading error and full 0–10 mS/cm range preserved!',
          },
        ],
        takeaway:
          'More gain helps ONLY while worst-case peak signal plus tolerance stays safely below V_ref.',
      },
      goDeeper: {
        title: 'Instrumentation Amplifiers & Common-Mode Rejection (CMRR)',
        formula: 'V_out = G · (V₊ − V₋) + A_cm · V_cm,     CMRR_dB = 20 · log₁₀(G / |A_cm|)',
        body: 'Precision bridges (strain gauges, ECG leads) output microvolt differences riding on several volts of shared 60 Hz hum. A 3-op-amp Instrumentation Amplifier buffers both wires with gigohm impedance and rejects shared common-mode hum by 80–120 dB (10,000× to 1,000,000×) while amplifying only the true differential sensor signal!',
        dimensionalOrEngineeringNote:
          'Outdoor cable protection: Clamp diodes to 3.3 V and GND plus a series resistor prevent static sparks from punching through thin CMOS ADC gates.',
      },
    },
    yourTurn: {
      title: 'Pick Conditioning Gain With 0.30 V Safety Margin',
      prompt:
        'Calculate the clean integer gain that fills a 3.30 V ADC up to 3.00 V at full scale.',
      mathInput: {
        prompt:
          'A temperature sensor outputs `0.10 V` to `0.50 V`. Using `V_cond = G · V_sensor` into a `3.30 V` ADC, what gain `G` brings the `0.50 V` maximum cleanly up to `3.00 V` (leaving `0.30 V` anti-clipping headroom)?',
        correctAnswer: 6,
        acceptedAnswers: ['6', '6.0'],
        hint: 'Solve G × 0.50 V = 3.00 V.',
        explanation:
          'Exact! Gain G = 3.00 V / 0.50 V = 6.0× maps [0.10 V, 0.50 V] onto [0.60 V, 3.00 V]—using >90% of the ADC range safely!',
        misconceptions: [
          {
            value: '6.6',
            feedback:
              '6.6× hits 3.30 V with zero headroom—we targeted 3.00 V at 0.50 V input so component tolerances never clip.',
          },
          {
            value: '10',
            feedback:
              '10× tries to reach 5.00 V and clips flat at 3.30 V for every reading above 0.33 V!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Spot Ceiling Saturation in Storm Telemetry',
      prompt:
        'A coastal anemometer climbs smoothly during rising winds (`1.8 V`, `2.6 V`, `3.2 V`), then draws a razor-flat horizontal line at `3.300 V` for ten minutes during peak gusts before dropping back down.',
      quizPrompt: 'What caused that razor-flat 3.300 V plateau?',
      options: [
        {
          id: 'a',
          label: 'Hurricane gusts held an exact constant wind speed to three decimal places for ten minutes',
          isCorrect: false,
          feedback:
            'Natural turbulent wind always fluctuates; a dead-flat ceiling right at V_ref is an unmistakable electrical saturation signature.',
        },
        {
          id: 'b',
          label: 'The analog conditioning gain is too high for peak gusts, saturating the 3.30 V ADC full-scale ceiling',
          isCorrect: true,
          feedback:
            'Exact! Lowering AFE gain slightly (or raising V_ref where supported) restores visibility into peak storm gusts.',
        },
        {
          id: 'c',
          label: 'The ADC bit depth is too high',
          isCorrect: false,
          feedback:
            'Higher bit depth makes voltage steps finer; it never caps the maximum measurable voltage.',
        },
        {
          id: 'd',
          label: 'An anti-aliasing capacitor disconnected ground',
          isCorrect: false,
          feedback:
            'An open shunt capacitor removes filtering rather than clamping peak gusts smoothly at 3.300 V.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-3',
    courseCode: 'E6.3',
    unitId: 'ee-m6',
    title: 'Electrical Noise, Glitches & Signal-to-Noise Ratio (SNR)',
    subtitle: 'Using timescale separation and decibel SNR to squash brief motor spikes while catching real events',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.3 SNR in Decibels & Impulsive Glitch Filtering',
    prerequisiteIds: ['ee-c-4-7', 'ee-c-6-2'],
    prerequisites: ['Dual-domain RC filters and AFE conditioning'],
    centralQuestion:
      'When a nearby bilge pump injects a +1.50 V, 0.15 s spike onto your sensor wire, why does raw thresholding trigger false alarms—and how does an RC time constant defeat it?',
    interactionSummary:
      'Compare brief interference pulses against sustained physical steps on the tradeoffs bench and quantify RC spike attenuation and SNR.',
    observableOutcome:
      'Compute SNR_dB = 20·log₁₀(V_sig / V_noise) and filtered pulse peak ΔV_out = ΔV_in · (1 − e^(−t_p/τ)).',
    buildDiscover: {
      title: 'Separate Brief Glitches From Sustained Steps',
      prompt:
        'Explore noise amplitude and {{term:time-constant|RC time constant}} `τ` on the System Tradeoffs bench. Watch how raising `τ` boosts {{term:signal-to-noise|signal-to-noise ratio (SNR)}} and crushes brief `0.15 s` spikes while letting sustained water-quality steps climb cleanly past threshold!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'system-tradeoffs',
        promptHint:
          'Compare τ = 0.05 s (spike blasts past threshold!) against τ = 0.50 s (spike gets squashed by 74%!).',
      },
      insightCallout:
        'A spike of duration t_p only charges an RC filter to (1 − e^(−t_p/τ)) of its raw height—when τ = 0.50 s and t_p = 0.15 s, only 26% of the spike gets through!',
    },
    whyItWorks: {
      title: 'Decibel SNR & Two-Layer Glitch Immunity',
      prompt:
        'Amplifying a noisy wire boosts signal and in-band noise equally! True clarity comes from raising `SNR_dB` via analog RC filtering (`τ > t_spike`) paired with multi-sample digital confirmation.',
      equation: 'SNR_dB = 20 · log₁₀(V_sig / V_noise),     ΔV_spike,out = ΔV_in · (1 − e^(−t_p / τ))',
      equationCaption: 'Voltage signal-to-noise ratio in decibels and RC attenuation of a rectangular glitch',
      workedExample: {
        title: 'Crushing a +1.50 V, 0.15 s Pump Glitch With τ = 0.50 s',
        problem:
          'On a 0.70 V baseline with a 1.25 V alarm threshold, a pump injects +1.50 V for t_p = 0.15 s (raw peak = 2.20 V!). Check the peak after an RC filter with τ = 0.50 s.',
        steps: [
          {
            expression: 'ΔV_out = 1.50 V × (1 − e^(−0.15 / 0.50)) = 1.50 × 0.259 = +0.39 V',
            explanation: '74% of the spike height is shaved off before reaching the ADC!',
          },
          {
            expression: 'V_peak,filtered = 0.70 V + 0.39 V = 1.09 V < 1.25 V alarm threshold',
            explanation: 'Zero false alarms—while a sustained +1.00 V step still reaches 1.70 V cleanly!',
          },
        ],
        takeaway:
          'Pick τ long compared to interference glitches, yet short compared to your required event detection deadline.',
      },
      goDeeper: {
        title: 'Johnson–Nyquist Thermal Noise & √N Averaging',
        formula: 'v_n,rms = √(4 · k_B · T · R · Δf),     σ_avg = σ_sample / √N',
        body: 'Even inside a shielded vault with zero motors nearby, thermal agitation of electrons inside any resistor R generates white hiss proportional to √(R · Δf) (for 10 kΩ across 10 kHz at 300 K, v_n ≈ 1.3 µV_rms). Narrowing analog filter bandwidth Δf shrinks noise in hardware, and averaging N independent ADC samples shrinks uncorrelated random noise by √N in firmware!',
        dimensionalOrEngineeringNote:
          'Why 20·log₁₀ instead of 10·log₁₀? Power scales as V², so 10·log₁₀(P_sig / P_noise) = 10·log₁₀((V_sig / V_noise)²) = 20·log₁₀(V_sig / V_noise)!',
      },
    },
    yourTurn: {
      title: 'Compute Signal-to-Noise Ratio in Decibels',
      prompt:
        'Convert a 10-to-1 voltage signal-to-noise ratio into decibels.',
      mathInput: {
        prompt:
          'Your conditioned sensor signal measures `V_sig = 0.50 V_rms`, while residual background noise on the wire measures `V_noise = 0.05 V_rms` (`V_sig / V_noise = 10`). What is `SNR_dB = 20 · log₁₀(V_sig / V_noise)` in `dB`?',
        correctAnswer: 20,
        acceptedAnswers: ['20', '20.0'],
        unit: 'dB',
        hint: 'Since V_sig / V_noise = 0.50 / 0.05 = 10 and log₁₀(10) = 1, multiply 20 × 1.',
        explanation:
          'Exact! A 10× voltage ratio (100× power ratio) equals 20 × log₁₀(10) = 20 dB SNR (and 100× voltage ratio equals 40 dB).',
        misconceptions: [
          {
            value: '10',
            feedback:
              '10 dB used 10·log₁₀—because electrical power scales with V², voltage ratios always use 20·log₁₀(V_sig / V_noise) = 20 dB!',
          },
          {
            value: '200',
            feedback:
              'Take log₁₀(10) = 1 before multiplying by 20: 20 × 1 = 20 dB.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Diagnose Why Baseline τ = 0.05 s Fails on the Lake Buoy',
      prompt:
        'A rushed prototype uses `R = 5 kΩ` and `C = 10 µF` (`τ = 0.05 s`) on the `0.70 V` lake probe (`1.25 V` alarm threshold). Every time a nearby pump creates a `+1.50 V`, `0.15 s` spike, a false salinity alarm fires!',
      quizPrompt: 'Why did τ = 0.05 s fail to stop the 0.15 s spike?',
      options: [
        {
          id: 'a',
          label: 'Because RC low-pass filters amplify positive voltage spikes',
          isCorrect: false,
          feedback:
            'Passive RC filters never amplify; the failure happened because the filter charged too quickly.',
        },
        {
          id: 'b',
          label: 'Because t_p = 0.15 s equals 3τ (3 × 0.05 s), giving the capacitor time to charge 95% of the way up (+1.43 V → 2.13 V total, blasting past 1.25 V!)',
          isCorrect: true,
          feedback:
            'Pinpoint quantitative diagnosis! When τ is shorter than the glitch width, the filter tracks the glitch almost to full height—raising τ to ~0.50 s cures it!',
        },
        {
          id: 'c',
          label: 'Because 10 µF capacitors block DC baseline voltage',
          isCorrect: false,
          feedback:
            'In a low-pass filter C connects to ground, passing the 0.70 V DC baseline undisturbed.',
        },
        {
          id: 'd',
          label: 'Because SNR_dB is independent of filter bandwidth',
          isCorrect: false,
          feedback:
            'Narrowing filter bandwidth (increasing τ) directly reduces high-frequency noise and spike amplitude.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-4',
    courseCode: 'E6.4',
    unitId: 'ee-m6',
    title: 'Sampling, Nyquist’s Speed Limit & Anti-Aliasing',
    subtitle: 'Why slow digital snapshots turn a fast vibration into an irreversible phantom slow wave',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.4 Nyquist Theorem f_s > 2·f_max & Anti-Aliasing',
    prerequisiteIds: ['ee-c-4-1', 'ee-c-4-5'],
    prerequisites: ['Sinusoids and RC low-pass filters'],
    centralQuestion:
      'What happens when an ADC takes snapshots of a sine wave slower than twice per cycle—and why is software powerless to fix it afterward?',
    interactionSummary:
      'Drag sampling rate f_s below 2·f_signal on the Sampling & Aliasing bench to watch high-frequency waves masquerade as slow phantom waves.',
    observableOutcome:
      'Apply Nyquist’s criterion (f_s > 2·f_max), compute folded alias frequencies, and place analog anti-aliasing filters ahead of the ADC.',
    buildDiscover: {
      title: 'Catch a Fast Wave Wearing a Slow Disguise',
      prompt:
        'Open the Sampling & Aliasing bench (`f_s = 12 Hz`). Lower {{term:adc-sampling|sampling rate}} `f_s` below `2 · f_signal` and watch the sampled dots trace a convincing fake low-frequency wave—just like wagon wheels spinning backward on film!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'sampling-aliasing',
        initialSampleHz: 12,
        promptHint:
          'Notice that once digitized, the aliased dots are 100% identical to samples of a true slow wave—only an analog filter BEFORE the sampler prevents aliasing!',
      },
      insightCallout:
        'Nyquist’s Speed Limit: To reconstruct every wiggle up to f_max without phantom aliases, you MUST sample strictly faster than 2 · f_max!',
    },
    whyItWorks: {
      title: 'Nyquist Folding & Analog Anti-Aliasing First',
      prompt:
        'Any tone above the Nyquist frequency `f_N = f_s / 2` folds into `[0, f_s / 2]` at `|f_sig − k·f_s|`. Therefore an analog {{term:filter-cutoff|low-pass anti-aliasing filter}} must sit *ahead* of the ADC pin.',
      equation: 'f_Nyquist = f_s / 2,     Require f_s > 2 · f_max,     f_alias = |f_sig − round(f_sig / f_s) · f_s|',
      equationCaption: 'Nyquist limit, minimum sampling rate, and baseband alias folding formula',
      workedExample: {
        title: 'Why Digital Audio Chose 44.1 kHz for 20 kHz Human Hearing',
        problem:
          'Human ears hear up to f_max = 20 kHz. Why do audio CDs sample at 44.1 kHz instead of 20 kHz or 40.0 kHz?',
        steps: [
          {
            expression: 'Nyquist floor: 2 × 20 kHz = 40.0 kHz minimum (f_N = 22.05 kHz at 44.1 kHz)',
            explanation: 'Sampling at 20 kHz would fold 19 kHz cymbals straight into a 1 kHz whistle!',
          },
          {
            expression: 'Transition margin: 20.0 kHz → 22.05 kHz gives analog filters 2.05 kHz to roll off',
            explanation: 'Real analog RC/active filters slope gradually rather than dropping like a vertical cliff.',
          },
        ],
        takeaway:
          'Practical engineers sample at 5×–10× f_max for control/telemetry loops so simple analog RC anti-aliasing filters have plenty of room to attenuate noise.',
      },
      goDeeper: {
        title: 'Impulse-Train Multiplication & Spectral Replicas',
        formula: 'X_s(f) = f_s · ∑_{k=−∞}^∞ X(f − k · f_s)',
        body: 'In Fourier analysis, multiplying a continuous signal x(t) by a comb of sampling impulses copies its entire spectrum around every integer multiple k·f_s! If X(f) extends past ±f_s/2, neighboring spectral copies overlap (“alias”) additively—destroying high and low frequencies into an inseparable sum.',
        dimensionalOrEngineeringNote:
          'Step-latency bonus: On event detectors like our Lake Station, sampling rate f_s = 1/T_s also caps worst-case sample wait time between threshold crossing and alarm!',
      },
    },
    yourTurn: {
      title: 'Predict the Phantom Alias Frequency',
      prompt:
        'Calculate the false frequency recorded when an un-filtered vibration exceeds the Nyquist limit.',
      mathInput: {
        prompt:
          'A `9 Hz` pump vibration enters an ADC without an anti-aliasing filter while sampling at `f_s = 10 Hz` (Nyquist limit `5 Hz`). What phantom alias frequency (in `Hz`) appears in the digital data?',
        correctAnswer: 1,
        acceptedAnswers: ['1', '1.0'],
        unit: 'Hz',
        hint: 'Compute |f_sig − f_s| = |9 Hz − 10 Hz|.',
        explanation:
          'Exact! 9 Hz sampled at 10 Hz slips 36° backward each snapshot, producing an unmistakable 1 Hz phantom sine wave (|9 − 10| = 1 Hz).',
        misconceptions: [
          {
            value: '9',
            feedback:
              'Because 9 Hz exceeds f_s / 2 = 5 Hz, 10 snapshots/second cannot represent 9 Hz—it folds below 5 Hz to |9 − 10| = 1 Hz!',
          },
          {
            value: '5',
            feedback:
              '5 Hz is the Nyquist limit (f_s / 2); the 9 Hz tone reflects across 5 Hz down to 5 − (9 − 5) = 1 Hz.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Specify an ECG Heart-Monitor Sampling Chain',
      prompt:
        'A hospital ECG waveform contains diagnostic QRS heart-spike detail up to `f_max = 150 Hz`, plus stray `50 kHz` fluorescent-lamp interference in the room.',
      quizPrompt:
        'Which architecture captures the 150 Hz ECG faithfully without aliasing the 50 kHz room noise?',
      options: [
        {
          id: 'a',
          label: 'Sample straight at 150 Hz with no analog filter, then run a digital low-pass filter in Python',
          isCorrect: false,
          feedback:
            '150 Hz fails Nyquist (needs > 300 Hz), and 50 kHz noise will already alias into fake heart rhythms before Python ever sees a number!',
        },
        {
          id: 'b',
          label: 'Place an analog low-pass filter near ~150–200 Hz BEFORE the ADC, and sample at 500–1,000 Hz',
          isCorrect: true,
          feedback:
            'Spot on! Sampling at 500–1,000 Hz comfortably clears the 300 Hz Nyquist floor, while the analog filter crushes 50 kHz interference before digitization.',
        },
        {
          id: 'c',
          label: 'Sample at 75 Hz after an analog high-pass filter',
          isCorrect: false,
          feedback:
            '75 Hz is half of f_max instead of > 2·f_max, and high-pass filtering passes the 50 kHz interference straight into the sampler!',
        },
        {
          id: 'd',
          label: 'Keep f_s = 100 Hz and upgrade from a 10-bit ADC to a 24-bit ADC',
          isCorrect: false,
          feedback:
            'Extra voltage bits refine vertical step size; they never cure time-domain aliasing when f_s < 2·f_max.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-5',
    courseCode: 'E6.5',
    unitId: 'ee-m6',
    title: 'ADC Bit Depth & Quantization Staircases',
    subtitle: 'Slicing continuous volts into 2^N binary codes—and translating millivolts into physical accuracy',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.5 ADC Quantization ΔV = V_ref / 2^N',
    prerequisiteIds: ['ee-c-6-2', 'ee-c-6-4'],
    prerequisites: ['AFE span conditioning and Nyquist sampling'],
    centralQuestion:
      'When an ADC rounds continuous analog voltage onto a binary staircase, how many bits are needed to meet a real scientific accuracy spec?',
    interactionSummary:
      'Step ADC resolution across 6, 8, 10, and 12 bits on the quantization bench and watch both ΔV_LSB and physical Δκ_LSB halve with every added bit.',
    observableOutcome:
      'Compute 2^N levels, voltage step ΔV = V_ref / 2^N, and physical resolution Δx = ΔV / S to select minimum qualifying bit depth.',
    buildDiscover: {
      title: 'Watch Every Extra Bit Cut Staircase Steps in Half',
      prompt:
        'Open the {{term:adc-sampling|ADC Quantization}} bench at `6` bits (`64` coarse steps) and step through `8`, `10`, and `12` bits. Check why `8` bits (`0.0516 mS/cm`) *barely misses* a `≤ 0.050 mS/cm` lake spec while `10` bits (`0.0129 mS/cm`) passes cleanly!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'adc-quantization',
        initialBits: 6,
        promptHint:
          'Every +1 binary bit doubles 2^N codes and cuts rounding error in half!',
      },
      insightCallout:
        'Never guess bit depth by gut feel: convert ΔV_LSB = V_ref / 2^N all the way into °C, pascals, or mS/cm using sensor sensitivity S!',
    },
    whyItWorks: {
      title: 'From Binary Codes to Physical Engineering Units',
      prompt:
        'An `N`-bit ADC maps `[0, V_ref]` onto `2^N` integer steps. Dividing `ΔV_LSB` by conditioned sensitivity `S` reveals the smallest physical change the computer can tell apart.',
      equation: 'Levels = 2^N,     ΔV_LSB = V_ref / 2^N,     Δκ_LSB = ΔV_LSB / S',
      equationCaption: 'ADC code count, voltage step size (1 LSB), and physical unit step size',
      workedExample: {
        title: 'Testing 8-Bit vs. 10-Bit on the 3.30 V Lake Probe (S = 0.25 V per mS/cm)',
        problem:
          'Check which bit depth satisfies Δκ_LSB ≤ 0.050 mS/cm with V_ref = 3.30 V.',
        steps: [
          {
            expression: '8-bit (256 codes): ΔV = 3.30 / 256 = 12.89 mV  →  Δκ = 0.01289 / 0.25 = 0.0516 mS/cm (FAILS!)',
            explanation: 'Misses the 0.050 mS/cm requirement by 0.0016 mS/cm!',
          },
          {
            expression: '10-bit (1,024 codes): ΔV = 3.30 / 1,024 = 3.22 mV  →  Δκ = 0.00322 / 0.25 = 0.0129 mS/cm (PASSES!)',
            explanation: '4× finer than 8-bit, passing with nearly 4× accuracy margin.',
          },
        ],
        takeaway:
          'Two extra bits shrink staircase steps by 2² = 4×—turning a borderline failure into rock-solid instrument margin.',
      },
      goDeeper: {
        title: 'Quantization SNR (6.02 dB/Bit) & Effective Number of Bits (ENOB)',
        formula: 'e_q,rms = ΔV_LSB / √12,     SQNR_max = 6.02 · N + 1.76 dB',
        body: 'Modeling uniform ±½ LSB rounding error gives RMS quantization noise ΔV_LSB / √12, so a full-scale sine wave achieves 6.02 dB higher dynamic range per added bit (98 dB for 16-bit CD audio!). Real datasheets report ENOB (Effective Number of Bits) after accounting for internal thermal noise and nonlinearity—remind yourself never to pay for 24 bits if analog board noise already swamps bit 12!',
        dimensionalOrEngineeringNote:
          'Reference accuracy warning: An ADC is only as accurate as V_ref—if your “3.30 V” rail sags by 5%, every 12-bit reading is still off by 5%!',
      },
    },
    yourTurn: {
      title: 'Count Total Codes in a 10-Bit ADC',
      prompt:
        'Compute the exact number of discrete staircase levels produced by a 10-bit converter.',
      mathInput: {
        prompt:
          'A microcontroller’s built-in `10`-bit ADC maps `0 V` through `V_ref` onto binary integers from `0` to `2^10 − 1`. How many total discrete levels (`2^10`) does this `10`-bit ADC have?',
        correctAnswer: 1024,
        acceptedAnswers: ['1024'],
        hint: 'Multiply 2 by itself 10 times (2⁸ = 256, 2⁹ = 512, 2¹⁰ = ?).',
        explanation:
          'Exact! 2¹⁰ = 1,024 discrete codes (numbered 0 through 1,023), slicing 3.30 V into 3.22 mV steps.',
        misconceptions: [
          {
            value: '1000',
            feedback:
              '1,000 is 10³—binary converters double levels with each bit, so 2¹⁰ = 1,024!',
          },
          {
            value: '20',
            feedback:
              '20 is 10 × 2—raise 2 to the 10th power (2¹⁰ = 1,024).',
          },
          {
            value: '512',
            feedback:
              '512 is 2⁹ (9-bit)—double once more for 10 bits: 1,024!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Compare Adding Bits vs. Lowering V_ref',
      prompt:
        'A low-voltage thermocouple conditioner outputs `0.00 V` to `1.00 V` max. Currently it feeds a `10`-bit ADC using `V_ref = 4.00 V` (`ΔV_LSB = 3.91 mV`).',
      quizPrompt:
        'Without changing the analog amplifier, how much finer does ΔV_LSB become if you upgrade to a 12-bit ADC AND switch V_ref to a precision 2.00 V reference?',
      options: [
        {
          id: 'a',
          label: '8× finer (0.488 mV step): +2 bits gives 4× more codes and halving V_ref cuts step size another 2×',
          isCorrect: true,
          feedback:
            'Spot on! ΔV_new = 2.00 V / 4,096 = 0.488 mV versus 4.00 V / 1,024 = 3.906 mV—an 8× precision boost while keeping 1.00 V safely below 2.00 V!',
        },
        {
          id: 'b',
          label: '2× finer because 12 bits is only 20% larger than 10 bits',
          isCorrect: false,
          feedback:
            'Each bit doubles resolution exponentially (2² = 4×), and halving V_ref doubles resolution again (4 × 2 = 8×).',
        },
        {
          id: 'c',
          label: 'Coarser because lowering V_ref shrinks the staircase',
          isCorrect: false,
          feedback:
            'Packing 4,096 steps across 2.00 V instead of 1,024 steps across 4.00 V makes every individual step 8× smaller and more precise!',
        },
        {
          id: 'd',
          label: 'Unusable because a 1.00 V max signal will clip a 2.00 V reference',
          isCorrect: false,
          feedback:
            '1.00 V sits comfortably at half of the 2.00 V reference with a full 1.00 V of headroom.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-6',
    courseCode: 'E6.6',
    unitId: 'ee-m6',
    title: 'Engineering Tradeoffs: Speed vs. Accuracy vs. Power',
    subtitle: 'Locating the feasible design window where spike rejection, latency, accuracy, and milliwatts all pass',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.6 Multi-Constraint System Optimization',
    prerequisiteIds: ['ee-c-6-3', 'ee-c-6-4', 'ee-c-6-5'],
    prerequisites: ['Glitch filtering, sampling, and ADC resolution'],
    centralQuestion:
      'Heavier filtering kills spikes yet slows alarms, and faster sampling speeds alarms yet drains batteries—how do engineers satisfy four competing constraints at once?',
    interactionSummary:
      'Tune τ, sample rate f_s, and ADC bits simultaneously on the System Tradeoffs bench to map the feasible multi-spec sweet spot.',
    observableOutcome:
      'Solve coupled inequality constraints across τ, f_s, bit depth, and milliwatt power budget and defend design margins.',
    buildDiscover: {
      title: 'Map the Feasible Design Window',
      prompt:
        'Adjust filter `τ`, sample rate `f_s`, and ADC bits on the System Tradeoffs bench. Watch how cranking `f_s` sky-high blows the {{term:electric-power|power budget}}, while cranking `τ` too high misses the `1.50 s` detection deadline!',
      widget: {
        type: 'ee-measurement-adc',
        mode: 'system-tradeoffs',
        promptHint:
          'Real engineering isn’t maximizing one slider—it’s finding the sweet spot where ALL FOUR specs stay green with healthy safety margin!',
      },
      insightCallout:
        'Spike rejection puts a FLOOR on τ (≥ 0.35 s); event latency puts a CEILING on τ (≤ 0.80 s). Inside [0.35 s, 0.80 s] lies your winning filter window!',
    },
    whyItWorks: {
      title: 'Simultaneous Inequality Fences Define Valid Designs',
      prompt:
        'Each system requirement carves out half the parameter space. A qualified instrument lives inside the intersection of all four inequalities simultaneously.',
      equation: 'τ_spike ≤ τ ≤ τ_deadline,     N ≥ N_accuracy,     P_base + P_adc(N) + k · f_s ≤ P_budget',
      equationCaption: 'Coupled design window bounding time constant, bit depth, and sampling wake-up power',
      workedExample: {
        title: 'Checking Buoy Power at 5 Hz vs. 12.5 Hz (15.0 mW Solar Budget)',
        problem:
          'Using station power P = 4.50 + 0.85·f_s + 0.20·(N − 6) mW, compare (A) 10-bit at 5 Hz against (B) 12-bit at 12.5 Hz.',
        steps: [
          {
            expression: 'Design A (10-bit, 5 Hz): P = 4.50 + 0.85(5) + 0.20(4) = 9.55 mW ≤ 15.0 mW (PASS!)',
            explanation: '36% power margin for cloudy winter weeks, and 0.20 s sample spacing easily beats 1.50 s!',
          },
          {
            expression: 'Design B (12-bit, 12.5 Hz): P = 4.50 + 0.85(12.5) + 0.20(6) = 16.33 mW > 15.0 mW (FAIL!)',
            explanation: 'Waking the radio/ADC 12.5 times/s drains the battery overnight.',
          },
        ],
        takeaway:
          'After every parameter tweak, re-verify ALL specs—fixing latency by tripling f_s can silently bankrupt your battery budget.',
      },
      goDeeper: {
        title: 'Pareto Frontiers & Worst-Case Corner Margining',
        formula: 'Margin_% = ((Spec_limit − Measured_value) / Spec_limit) × 100%',
        body: 'In multi-objective optimization, designs where you cannot improve latency without worsening noise or power form the Pareto frontier. Because real capacitors vary ±10% and batteries lose capacity at −10 °C, production engineers never park right on a boundary fence (e.g., 14.99 mW vs 15.00 mW)—they center inside the feasible box with 20–40% margin on every wall!',
        dimensionalOrEngineeringNote:
          'Notice how k · f_s has units [mJ/sample] × [samples/s] = [mJ/s] = [mW]: every ADC/CPU wake-up costs a fixed packet of microjoules!',
      },
    },
    yourTurn: {
      title: 'Solve Maximum Sampling Rate Under a Power Cap',
      prompt:
        'Calculate the highest sampling frequency a solar sensor node can afford.',
      mathInput: {
        prompt:
          'A remote sensor node’s power consumption obeys `P = 4.5 + 0.8 · f_s` (in `mW`, with `f_s` in `Hz`) and must stay `≤ 12.5 mW`. What is the maximum allowed sampling rate `f_s` in `Hz`?',
        correctAnswer: 10,
        acceptedAnswers: ['10', '10.0'],
        unit: 'Hz',
        hint: 'Subtract the 4.5 mW base sleep power from 12.5 mW first (leaving 8.0 mW for sampling), then divide by 0.8 mW/Hz.',
        explanation:
          'Exact! Dynamic sampling budget is 12.5 − 4.5 = 8.0 mW, and 8.0 mW / (0.8 mW/Hz) = 10 Hz max.',
        misconceptions: [
          {
            value: '15.6',
            feedback:
              '15.6 Hz divided 12.5 by 0.8 without subtracting the 4.5 mW continuous sleep baseline first!',
          },
          {
            value: '8',
            feedback:
              '8.0 mW is the available dynamic power—divide 8.0 mW by 0.8 mW/Hz to get 10 Hz.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Defend τ = 0.50 s In a Design Review',
      prompt:
        'During design sign-off, a teammate asks: *"Why stop at `τ = 0.50 s`? Wouldn’t `τ = 2.50 s` make the buoy five times more immune to electrical spikes?"*',
      quizPrompt: 'Which quantitative answer best defends τ = 0.50 s?',
      options: [
        {
          id: 'a',
          label: 'Because τ = 2.50 s would consume 5× more battery milliwatts in the resistor',
          isCorrect: false,
          feedback:
            'Passive RC low-pass filtering draws virtually zero steady DC current into a buffered ADC pin; power is not what breaks at τ = 2.50 s.',
        },
        {
          id: 'b',
          label: 'Because capacitors larger than 25 µF do not exist in electronics',
          isCorrect: false,
          feedback:
            'Millifarad and farad supercapacitors exist readily; component existence is not the bottleneck.',
        },
        {
          id: 'c',
          label: 'Because τ = 0.50 s already holds the 0.15 s glitch safely below threshold (0 false alarms), whereas τ = 2.50 s slows the real salinity step past the 1.50 s detection deadline!',
          isCorrect: true,
          feedback:
            'Crisp, numbers-first engineering defense! Once false alarms hit 0 with margin, over-filtering only hurts event response time.',
        },
        {
          id: 'd',
          label: 'Because increasing τ causes high-frequency Nyquist aliasing',
          isCorrect: false,
          feedback:
            'Larger τ lowers cutoff frequency f_c = 1/(2πτ), which REDUCES aliasing rather than causing it—the real penalty is missing the 1.50 s step deadline.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-7',
    courseCode: 'E6.7',
    unitId: 'ee-m6',
    title: 'System-Level Fault Diagnosis: Half-Split Probing',
    subtitle: 'Using midpoint test points to corner analog, filter, rail, or digital bugs in ⌈log₂ N⌉ probes',
    durationMinutes: 6,
    difficulty: 'Intermediate',
    standardsTag: 'EE-6.7 Half-Split Mixed-Signal Troubleshooting',
    prerequisiteIds: ['ee-c-2-8', 'ee-c-6-6'],
    prerequisites: ['DC fault signatures and multi-stage measurement chains'],
    centralQuestion:
      'When an 8-stage sensor-to-radio board displays garbage, how can you guarantee isolating the broken stage in at most 3 signal measurements instead of desoldering parts at random?',
    interactionSummary:
      'Probe midpoint nodes on the Fault Diagnosis bench, state what each reading rules out, and isolate hidden faults without guesswork.',
    observableOutcome:
      'Verify rails first, apply half-split probing (⌈log₂ N⌉ steps) across mixed-signal chains, and separate analog hardware faults from firmware bugs.',
    buildDiscover: {
      title: 'Eliminate Half the Board With Every Probe',
      prompt:
        'Open the Fault Diagnosis bench (`faultType: high-rsource`). Always check `V_supply` and `GND` rails first (Step 0!), then probe the **midpoint node** so a single voltmeter reading clears half the suspect chain immediately!',
      widget: {
        type: 'ee-dc-circuit',
        mode: 'fault-diagnosis',
        initialVs: 9,
        initialR1: 1000,
        initialR2: 1000,
        faultType: 'high-rsource',
        promptHint:
          'Notice how checking the supply terminal under load immediately catches a weak battery/regulator before you blame downstream resistors!',
      },
      insightCallout:
        'Half of all “baffling firmware/ADC bugs” on real lab benches turn out to be a sagging power rail, tripped current limit, or missing ground jumper!',
    },
    whyItWorks: {
      title: 'Binary Search Applied to Physical Hardware',
      prompt:
        'In a linear chain `Stage 1 → Stage 2 → … → Stage N`, probing between Stage `N/2` and `N/2 + 1` tells you immediately whether the signal died upstream or downstream.',
      equation: 'Step 0: Verify V_CC, V_ref & GND,     Max Signal Probes = ⌈log₂(N_stages)⌉',
      equationCaption: 'Power-first rule and logarithmic half-split probe count',
      workedExample: {
        title: 'Hardware vs. Firmware Blame in Two Probes',
        problem:
          'Chain: [1. Lake Probe] → [2. Op-Amp Buffer] → [3. RC Filter] → [4. ADC + Firmware]. Screen stays stuck at 0.00 mS/cm in 2.0 mS/cm water (expected 0.70 V).',
        steps: [
          {
            expression: 'Probe #1 at Op-Amp out (middle) = 0.70 V  →  Stages 1 & 2 are 100% healthy!',
            explanation: 'Cuts 4 suspects down to 2 without touching a soldering iron.',
          },
          {
            expression: 'Probe #2 at MCU ADC pin = 0.70 V  →  RC filter is healthy; bug isolated to Stage 4!',
            explanation: 'Proves wrong ADC pin mux or firmware math in 30 seconds!',
          },
        ],
        takeaway:
          'Before touching a probe, state aloud what a normal vs. abnormal reading will rule out.',
      },
      goDeeper: {
        title: 'Information Gain (1 Bit/Probe) & Design-for-Testability (DFT)',
        formula: 'I_gain = −∑ p_i log₂(p_i) ≤ 1 bit per binary pass/fail test',
        body: 'By Claude Shannon’s information theory, locating 1 fault among N equally likely stages requires log₂(N) bits of information—and only a 50/50 midpoint split extracts a full 1.0 bit per probe! That is why production PCBs place exposed gold Test Points (TP1, TP2, …) at every block boundary and build JTAG boundary-scan chains into dense BGA chips.',
        dimensionalOrEngineeringNote:
          'Watch out for feedback loops: inside a closed feedback loop, an error propagates all the way around—break the loop or inject a known DC test voltage to isolate forward vs. feedback blocks.',
      },
    },
    yourTurn: {
      title: 'Count Maximum Half-Split Probes for 8 Stages',
      prompt:
        'Calculate how many midpoint signal probes guarantee isolating 1 faulty block in an 8-stage instrument.',
      mathInput: {
        prompt:
          'After verifying power and ground rails, you troubleshoot a serial `8`-stage analog-to-telemetry chain (`S1 → S2 → … → S8`) using optimal half-split probing (`⌈log₂ 8⌉`). At most how many signal probes are needed to pinpoint the faulty stage?',
        correctAnswer: 3,
        acceptedAnswers: ['3'],
        unit: 'probes',
        hint: 'Each probe cuts the suspect list in half: 8 → 4 → 2 → 1.',
        explanation:
          'Exact! log₂(8) = 3 probes cut 8 suspects → 4 → 2 → 1, saving more than half the work of sequential probing.',
        misconceptions: [
          {
            value: '4',
            feedback:
              '4 is 8 / 2—after Probe #1 narrows it to 4 stages, Probe #2 narrows 4 → 2, and Probe #3 narrows 2 → 1 (only 3 probes total!).',
          },
          {
            value: '8',
            feedback:
              '8 probes checks every stage one by one; half-split binary search needs only log₂(8) = 3!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Pinpoint the Broken Stage From Two Readings',
      prompt:
        'On our 4-stage buoy board (`[1. Probe] → [2. Op-Amp Buffer] → [3. RC Filter] → [4. ADC]`), `+5.0 V` and `GND` rails test good. You measure `0.70 V` at the Probe output, and `0.00 V` at the Op-Amp Buffer output.',
      quizPrompt: 'What have these measurements proven?',
      options: [
        {
          id: 'a',
          label: 'The underwater conductivity probe is dead and needs replacement',
          isCorrect: false,
          feedback:
            'Measuring a clean 0.70 V at the Probe output proved Stage 1 is working properly!',
        },
        {
          id: 'b',
          label: 'The firmware calibration slope S = 0.25 is miscoded',
          isCorrect: false,
          feedback:
            'Firmware cannot cause 0.00 V at an upstream analog op-amp output pin.',
        },
        {
          id: 'c',
          label: 'The fault lies at Stage 2 (open op-amp input trace, miswired feedback, damaged op-amp, or shorted Stage 2/3 node)',
          isCorrect: true,
          feedback:
            'Surgical isolation! Healthy signal enters Stage 2 (0.70 V) and vanishes at Stage 2’s output (0.00 V) despite good +5 V power.',
        },
        {
          id: 'd',
          label: 'The ADC bit depth is set to 8 bits instead of 10 bits',
          isCorrect: false,
          feedback:
            'ADC resolution registers inside Stage 4 do not pull Stage 2’s analog output down to 0.00 V.',
        },
      ],
    },
  }),

  buildEeCourseLesson({
    id: 'ee-c-6-8',
    courseCode: 'E6.8',
    unitId: 'ee-m6',
    badgeLabel: 'Course Capstone · E6.8',
    title: 'Capstone: Qualify the Odyssey Lake Station Readout',
    subtitle: 'Condition, filter, sample, and digitize a live conductivity buoy to crush glitches and beat the alarm deadline',
    durationMinutes: 7,
    difficulty: 'Honors',
    standardsTag: 'EE-6.8 Full Mixed-Signal Instrument Qualification',
    prerequisiteIds: ['ee-c-2-6', 'ee-c-4-7', 'ee-c-5-5', 'ee-c-6-1', 'ee-c-6-3', 'ee-c-6-5', 'ee-c-6-6'],
    prerequisites: ['Buffered dividers, RC filters, sensors, glitches, ADC bits, and system tradeoffs'],
    centralQuestion:
      'Can you tune a complete sensor-to-digital buoy readout so it rejects a +1.50 V pump glitch, catches a real salinity surge within 1.50 s, resolves ≤ 0.050 mS/cm, and draws ≤ 15.0 mW?',
    interactionSummary:
      'Inspect the failing baseline on the 3-trace Lake Station workbench, tune R, C, ADC bits, sample period, threshold, and confirmation count until all 4 specs turn green, and defend your margins.',
    observableOutcome:
      'Qualify all four Odyssey Lake Station specifications simultaneously and verify agreement between hand equations and live 3-trace waveforms.',
    buildDiscover: {
      title: 'Qualify All Four Specs on the 3-Trace Buoy Workbench',
      prompt:
        'In the baseline setup (`R = 5 kΩ`, `C = 10 µF`, `6`-bit ADC), the `t = 2.0 s` pump glitch triggers a **FALSE ALARM**! Tune `R`, `C`, `ADC bits`, `T_s`, `threshold`, and `confirmation samples` until **all 4 requirements turn green**, then test the **Defend Design** tab!',
      widget: {
        type: 'ee-lake-readout-capstone',
        initialTab: 'workbench',
        promptHint:
          'Target τ = R·C ≈ 0.50 s (e.g., R = 20 kΩ, C = 25 µF), upgrade to a 10-bit ADC (0.013 mS/cm), and sample at T_s = 0.20 s (5 Hz, ~9.55 mW)!',
      },
      insightCallout:
        'Watch all three traces together: raw sensor spikes to 2.20 V, your RC filter holds it near 1.09 V (< threshold), and the real t = 5.0 s surge triggers ALARM in < 0.90 s!',
    },
    whyItWorks: {
      title: 'Six Modules Converging in One Field Instrument',
      prompt:
        'Your qualified buoy unites reference nodes & power (M1), op-amp loading isolation (M2 & M5), exponential `τ = R·C` (M3), filter bandwidth `f_c = 1/(2πτ)` (M4), and calibrated Nyquist/ADC budgeting (M6).',
      equation: 'τ = R·C = 0.50 s,     Δκ = 3.30 / (2¹⁰ · 0.25) = 0.0129 mS/cm,     P = 9.55 mW ≤ 15.0 mW',
      equationCaption: 'Qualified Odyssey Lake Station design equations with verified safety margins',
      workedExample: {
        title: 'Hand-Verifying All Four Qualifying Margins (R = 20 kΩ, C = 25 µF, 10-Bit, 5 Hz)',
        problem:
          'Confirm mathematically that τ = 0.50 s, threshold = 1.25–1.30 V, 10-bit ADC, and f_s = 5 Hz pass every requirement.',
        steps: [
          {
            expression: 'Timing: Spike peaks at 0.70 + 1.50(1 − e^(−0.30)) = 1.09 V (0 false alarms); step crosses 1.25 V in ~0.40 s + sample confirm < 0.90 s ≤ 1.50 s!',
            explanation: 'Both Spec 1 (glitch immunity) and Spec 2 (detection speed) pass with wide margin.',
          },
          {
            expression: 'Precision & Power: Δκ = 3.30 / (1,024 × 0.25) = 0.0129 ≤ 0.050 mS/cm; P = 4.50 + 0.85(5) + 0.80 = 9.55 ≤ 15.0 mW!',
            explanation: 'Both Spec 3 (accuracy) and Spec 4 (solar power budget) pass with >35% margin.',
          },
        ],
        takeaway:
          'When first-principles hand math and live oscilloscope waveforms agree across every boundary, your engineering design is field-ready.',
      },
      goDeeper: {
        title: 'End-to-End Error & Latency Budgeting in Mixed-Signal Systems',
        formula: 't_detect = τ · ln(ΔV_step / (V_final − V_thresh)) + N_confirm · T_s,     σ_total = √(σ_sensor² + σ_AFE² + σ_ADC²)',
        body: 'First-year university instrumentation courses formalize what you just built: total system latency sums analog filter rise time plus discrete confirmation delay, while total measurement uncertainty combines independent sensor calibration drift, op-amp input offset, reference tolerance, and ADC quantization in root-sum-square (RSS).',
        dimensionalOrEngineeringNote:
          'Congratulations on completing all 48 Electrical Engineering labs—from your first closed loop to a complete, verified environmental telemetry station!',
      },
    },
    yourTurn: {
      title: 'Verify Your Qualifying RC Time Constant',
      prompt:
        'Calculate the exact time constant τ of the qualifying R = 20 kΩ, C = 25 µF anti-glitch filter.',
      mathInput: {
        prompt:
          'In your qualified Odyssey Lake Station front end, `R = 20 kΩ` (`20,000 Ω`) feeds `C = 25 µF` (`0.000025 F`). What is the filter time constant `τ = R · C` in seconds (`s`)?',
        correctAnswer: 0.5,
        acceptedAnswers: ['0.5', '0.50', '.5', '1/2'],
        unit: 's',
        hint: 'Multiply 20,000 Ω × 0.000025 F (or kΩ × µF gives milliseconds: 20 × 25 = 500 ms = ? s).',
        explanation:
          'Exact! 20 kΩ × 25 µF = 500 ms = 0.50 s (corresponding to f_c = 1/(2π × 0.50) ≈ 0.32 Hz)—right inside the winning window!',
        misconceptions: [
          {
            value: '500',
            feedback:
              '500 is in milliseconds (20 kΩ × 25 µF = 500 ms)—divide by 1,000 to report τ in seconds (0.5 s).',
          },
          {
            value: '0.05',
            feedback:
              '0.05 s was the failing R = 5 kΩ, C = 10 µF baseline! 20 × 25 = 500 ms = 0.50 s.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Final Sign-Off Review: Reject or Approve an 8-Bit Downgrade?',
      prompt:
        'Right before manufacturing, a purchasing manager suggests swapping your `10`-bit ADC (`3.30 V` ref) down to a cheaper `8`-bit ADC while keeping `R = 20 kΩ`, `C = 25 µF`, and `f_s = 5 Hz`, claiming *"It saves 0.40 mW and still meets all four specs!"*',
      quizPrompt: 'Using your exact bench numbers, how do you rule on this change request?',
      options: [
        {
          id: 'a',
          label: 'Approve—8 bits yields 0.0129 mS/cm resolution and passes all four specs',
          isCorrect: false,
          feedback:
            '0.0129 mS/cm is the 10-bit resolution (1,024 codes); 8-bit has 4× fewer codes (256)!',
        },
        {
          id: 'b',
          label: 'Reject—switching to 8 bits makes the +1.50 V spike trigger false alarms',
          isCorrect: false,
          feedback:
            'Spike rejection is set by the τ = 0.50 s analog filter ahead of the ADC; 8 bits fails a different spec.',
        },
        {
          id: 'c',
          label: 'Approve—saving 0.40 mW is required because 10-bit at 5 Hz exceeds 15.0 mW',
          isCorrect: false,
          feedback:
            '10-bit at 5 Hz draws only 9.55 mW—already 5.45 mW safely below the 15.0 mW budget!',
        },
        {
          id: 'd',
          label: 'Reject—an 8-bit ADC at 3.30 V has Δκ = 3.30 / (256 × 0.25) = 0.0516 mS/cm, violating the ≤ 0.050 mS/cm accuracy requirement for a trivial 0.40 mW savings',
          isCorrect: true,
          feedback:
            'Masterful engineering sign-off! You defended the instrument’s scientific accuracy with exact quantitative evidence.',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Calibration Curve & Unknown Lake Water Conductivity',
        bridgeTitle: 'Complete the Odyssey Lake Station Across Disciplines',
        explanation:
          'Chemistry C6.8 calibrated the dissolved-ion conductivity curve; here in EE E6.8 you engineered the mixed-signal instrument that measures it reliably in storms.',
        targetLessonId: 'chem-c-6-8',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Field Station Telemetry & Threshold Alerting',
        bridgeTitle: 'Handing Verified Digital Samples to Station Software',
        explanation:
          'Once your analog front end and 10-bit ADC deliver clean, anti-aliased samples, Computer Science telemetry pipelines log and broadcast alerts across the network.',
        targetLessonId: 'cs-c-5-9',
      },
    ],
  }),
];
