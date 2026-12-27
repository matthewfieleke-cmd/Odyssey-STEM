import type { MathInputQuestion } from '../../types/curriculum';

export interface BigHistoryPracticeSpec {
  title: string;
  prompt: string;
  questionPrompt: string;
  correctAnswer: number | string;
  acceptedAnswers?: string[];
  tolerance?: number;
  unit?: string;
  hint: string;
  explanation: string;
  misconceptions?: {
    value: string;
    feedback: string;
  }[];
}

export function toBigHistoryMathInput(spec: BigHistoryPracticeSpec): MathInputQuestion {
  return {
    prompt: spec.questionPrompt,
    placeholder: undefined,
    acceptedAnswers: spec.acceptedAnswers ?? [String(spec.correctAnswer)],
    tolerance: spec.tolerance ?? 0.05,
    unitSuffix: spec.unit,
    hint: spec.hint,
    misconceptions: spec.misconceptions?.map((m) => ({
      match: m.value,
      feedback: m.feedback,
    })),
    successFeedback: spec.explanation,
    fallbackFeedback: `Not quite yet — ${spec.hint}`,
  };
}

/**
 * Handcrafted, junior-high-friendly quantitative "Your Turn" practice challenges
 * for all 40 Big History course lessons (`bh-c-1-1` through `bh-c-8-5`).
 * Every problem is solvable directly on the built-in calculator keypad (`+`, `−`, `×`, `/`, `%`, `=`)
 * and pairs a clean numeric calculation with selectable domain units.
 */
export const BIG_HISTORY_PRACTICE_BY_ID: Record<string, BigHistoryPracticeSpec> = {
  // ── Unit 1: Cosmic Light & Deep Time ─────────────────────────────────────
  'bh-c-1-1': {
    title: 'How Long Before Earth Existed?',
    prompt:
      'The universe is about 13.8 billion years old, and Earth formed about 4.54 billion years ago.',
    questionPrompt: 'How many billion years passed between the Big Bang and Earth’s birth?',
    correctAnswer: 9.26,
    acceptedAnswers: ['9.26', '9.3', '9.25'],
    tolerance: 0.1,
    unit: 'billion yr',
    hint: 'Subtract Earth’s age from the age of the universe: 13.8 − 4.54.',
    explanation:
      'Exact! 13.8 − 4.54 = 9.26 billion years—roughly two-thirds of cosmic history happened before Earth even existed!',
    misconceptions: [
      {
        value: '18.34',
        feedback: 'Careful—subtract Earth’s 4.54-billion-year age from 13.8 billion years instead of adding them!',
      },
    ],
  },
  'bh-c-1-2': {
    title: 'Clocking Starlight Travel Time',
    prompt:
      'The bright star Rigel in Orion sits about 860 light-years away from Earth, and each light-year equals 1 year of lookback time.',
    questionPrompt:
      'If light from Rigel hits your eyes in the year 2025, roughly what year CE did that starlight leave Rigel?',
    correctAnswer: 1165,
    acceptedAnswers: ['1165', '1160', '1166'],
    tolerance: 10,
    unit: 'yr',
    hint: 'Subtract Rigel’s 860-year light travel time from 2025: 2025 − 860.',
    explanation:
      'Spot on! 2025 − 860 = 1165 CE—the photons entering your eye tonight left Rigel over 860 years ago!',
  },
  'bh-c-1-3': {
    title: 'Measuring Cosmic Stretch (Redshift)',
    prompt:
      'In a lab, hydrogen absorbs red light at 656 nm. In a distant galaxy, that same dark barcode line sits at 748 nm.',
    questionPrompt: 'How many nanometers (Δλ) did expanding space stretch that hydrogen line?',
    correctAnswer: 92,
    acceptedAnswers: ['92', '91.9'],
    tolerance: 0.5,
    unit: 'nm',
    hint: 'Subtract the lab rest wavelength from the observed wavelength: 748 − 656.',
    explanation:
      'Nice work! 748 − 656 = 92 nm redward—a 14% stretch (z = 92 / 656 ≈ 0.14) across every atomic line in that galaxy.',
  },
  'bh-c-1-4': {
    title: 'Cooling the Cosmic Afterglow',
    prompt:
      'The universe’s glowing fog cooled from 3,000 K at 380,000 years old down to 2.725 K today as space stretched.',
    questionPrompt:
      'Divide 3000 by 2.725 (round to the nearest whole number) to find how many times space has stretched since then:',
    correctAnswer: 1101,
    acceptedAnswers: ['1101', '1100'],
    tolerance: 5,
    unit: '×',
    hint: 'Use the keypad to compute 3000 / 2.725 =',
    explanation:
      'Exact! 3,000 / 2.725 ≈ 1,101×—every direction of space has stretched over a thousandfold since that ancient glow was released.',
  },
  'bh-c-1-5': {
    title: 'Comparing Hot and Cool Star Temperatures',
    prompt:
      'In Orion, blue-white Rigel has a surface temperature of 12,000 K while orange-red Betelgeuse is about 3,600 K.',
    questionPrompt: 'How many kelvins hotter is Rigel’s surface than Betelgeuse’s surface?',
    correctAnswer: 8400,
    acceptedAnswers: ['8400'],
    tolerance: 50,
    unit: 'K',
    hint: 'Subtract Betelgeuse’s temperature from Rigel’s: 12000 − 3600.',
    explanation:
      'Exactly right! 12,000 − 3,600 = 8,400 K hotter—which is why Rigel shines piercing blue-white while cooler Betelgeuse glows amber-red.',
  },

  // ── Unit 2: Stars & the Origins of Elements ──────────────────────────────
  'bh-c-2-1': {
    title: 'Counting the Big Bang’s Helium Fraction',
    prompt:
      'Three minutes after the Big Bang, every 16 nuclear particles included 4 locked into one Helium-4 nucleus and 12 left as Hydrogen.',
    questionPrompt: 'What percentage of the early universe’s ordinary mass became Helium-4? (Compute 4 / 16 × 100)',
    correctAnswer: 25,
    acceptedAnswers: ['25'],
    tolerance: 0.5,
    unit: '%',
    hint: 'Divide 4 by 16, then multiply by 100: 4 / 16 × 100 =',
    explanation:
      'Spot on! 4 / 16 = 0.25 = 25% helium and 75% hydrogen by mass—matching pristine distant gas clouds to within a fraction of a percent.',
  },
  'bh-c-2-2': {
    title: 'Fusion’s Energy Payoff Over Coal',
    prompt:
      'If our Sun burned like solid coal, it would run out of fuel in 6,000 years. Nuclear fusion powers the Sun for 10,000,000,000 years (10 billion years).',
    questionPrompt:
      'A star shines for 10 billion years and has already burned for 4.6 billion years. How many billion years of steady sunshine remain?',
    correctAnswer: 5.4,
    acceptedAnswers: ['5.4'],
    tolerance: 0.1,
    unit: 'billion yr',
    hint: 'Subtract the Sun’s current age from its total main-sequence lifetime: 10 − 4.6.',
    explanation:
      'Right on! 10 − 4.6 = 5.4 billion years of steady hydrogen fusion left before the Sun swells into a red giant.',
  },
  'bh-c-2-3': {
    title: 'How Many Supernova Generations Before Earth?',
    prompt:
      'A massive 20-solar-mass star lives only 0.01 billion years (10 million years) before exploding, and 9.0 billion years passed between the first stars and Earth’s birth.',
    questionPrompt: 'Divide 9.0 by 0.01 to find how many massive-star lifetimes could fit back-to-back before Earth formed:',
    correctAnswer: 900,
    acceptedAnswers: ['900'],
    tolerance: 5,
    unit: 'generations',
    hint: 'Compute 9 / 0.01 = on the calculator keypad.',
    explanation:
      '9 / 0.01 = 900 consecutive massive-star lifetimes—more than enough stellar furnaces to stock the periodic table before Earth accreted!',
  },
  'bh-c-2-4': {
    title: 'Catching Gold 130 Million Light-Years Away',
    prompt:
      'In 2017 (event GW170817), gravitational waves and gamma rays from two colliding neutron stars traveled 130 million light-years and arrived just 1.7 seconds apart.',
    questionPrompt:
      'If two colliding neutron stars eject 0.05 solar masses of heavy elements and 10% of that is gold & platinum, what fraction of a solar mass is gold & platinum? (Compute 0.05 × 0.1)',
    correctAnswer: 0.005,
    acceptedAnswers: ['0.005'],
    tolerance: 0.0005,
    unit: 'M☉',
    hint: 'Multiply 0.05 × 0.1 = on the keypad.',
    explanation:
      '0.05 × 0.1 = 0.005 solar masses—still more than 1,600 Earth masses of precious heavy metals forged in a single kilonova collision!',
  },
  'bh-c-2-5': {
    title: 'Counting Heavy Elements in Stainless Steel',
    prompt:
      'A 50-gram stainless-steel kitchen spoon is 72% iron, 18% chromium, and 10% nickel—all forged inside ancient stars and supernovae.',
    questionPrompt: 'How many grams of stellar iron are in that 50-gram spoon? (Compute 50 × 0.72)',
    correctAnswer: 36,
    acceptedAnswers: ['36'],
    tolerance: 0.5,
    unit: 'g',
    hint: 'Multiply the spoon’s mass by 72%: 50 × 0.72 =',
    explanation:
      'Exact! 50 × 0.72 = 36 g of iron—forged inside exploding stars billions of years before your kitchen existed.',
  },

  // ── Unit 3: Earth, Stone & Provenance ────────────────────────────────────
  'bh-c-3-1': {
    title: 'Reading a Uranium-to-Lead Half-Life Clock',
    prompt:
      'Uranium-238 decays into Lead-206 with a half-life of 4.47 billion years. Imagine a fresh zircon crystal starts with 1,000 atoms of Uranium-238 and zero lead.',
    questionPrompt: 'After exactly 1 half-life (4.47 billion years), how many Uranium-238 atoms remain undecayed?',
    correctAnswer: 500,
    acceptedAnswers: ['500'],
    tolerance: 1,
    unit: 'atoms',
    hint: 'One half-life cuts the remaining parent atoms cleanly in half: 1000 / 2.',
    explanation:
      'Spot on! After 1 half-life, 1,000 / 2 = 500 Uranium-238 atoms remain alongside 500 newly formed Lead-206 atoms—a crisp 1 : 1 ratio!',
  },
  'bh-c-3-2': {
    title: 'Comparing Rock Age vs. Building Age',
    prompt:
      'The marine Salem Limestone in Atlanta’s Capitol steps formed 335 million years (335,000,000 yr) ago, while quarrymen cut and installed those steps in 1889 (about 136 years ago).',
    questionPrompt:
      'If a freight train hauled those stone blocks 650 km from Bedford, Indiana to Atlanta at 50 km/h, how many hours did the rail journey take?',
    correctAnswer: 13,
    acceptedAnswers: ['13'],
    tolerance: 0.2,
    unit: 'hours',
    hint: 'Divide distance by train speed: 650 / 50 =',
    explanation:
      '13 hours by rail in the 1880s moved 335-million-year-old Indiana seashells onto Atlanta’s metamorphic bedrock—two totally separate histories in one step!',
  },
  'bh-c-3-3': {
    title: 'Calculating Seafloor Spreading Speed',
    prompt:
      'A 40-million-year-old magnetic stripe lies 500 km east of the Mid-Atlantic Ridge, and its mirror-image twin lies 500 km west (1,000 km total separation).',
    questionPrompt:
      'Divide 1000 km by 40 Myr to find how many kilometers the Atlantic Ocean widened per million years:',
    correctAnswer: 25,
    acceptedAnswers: ['25'],
    tolerance: 0.5,
    unit: 'km/Myr',
    hint: 'Compute 1000 / 40 = on the keypad (note: 25 km/Myr = 2.5 cm/yr, about fingernail-growth speed!).',
    explanation:
      'Exact! 1,000 / 40 = 25 km per million years (2.5 cm/yr)—roughly as fast as your fingernails grow, yet enough to open an entire ocean!',
  },
  'bh-c-3-4': {
    title: 'Clocking an Ice-Sheet Conveyor Belt',
    prompt:
      'An Ice-Age glacier carried a 200-ton pink granite boulder 600 km south from Canada onto flat Ohio limestone farmland.',
    questionPrompt:
      'If the ice sheet crept southward at 0.2 km per year (200 m/yr), how many years did the boulder’s 600 km ride take?',
    correctAnswer: 3000,
    acceptedAnswers: ['3000'],
    tolerance: 20,
    unit: 'yr',
    hint: 'Divide total distance by yearly speed: 600 / 0.2 =',
    explanation:
      'Exact! 600 / 0.2 = 3,000 years riding silently inside a mile-thick river of ice before melting onto limestone farmland.',
  },
  'bh-c-3-5': {
    title: 'Crystal Size & Cooling Speed',
    prompt:
      'Deep underground granite cools slowly enough for quartz and feldspar crystals to grow 8 mm wide, while surface basalt lava quenches so fast its crystals stay 0.2 mm wide.',
    questionPrompt: 'How many times wider is an 8 mm granite crystal than a 0.2 mm basalt crystal?',
    correctAnswer: 40,
    acceptedAnswers: ['40'],
    tolerance: 0.5,
    unit: '×',
    hint: 'Divide the granite crystal width by the basalt crystal width: 8 / 0.2 =',
    explanation:
      '40× wider! Slow underground insulation lets atoms migrate into big interlocking crystals you can spot on a kitchen countertop without a microscope.',
  },

  // ── Unit 4: Life & Lost Atmospheres ──────────────────────────────────────
  'bh-c-4-1': {
    title: 'How Long Ocean Iron Absorbed Oxygen',
    prompt:
      'Cyanobacteria started making oxygen around 2.7 billion years ago, yet Banded Iron Formations rusted out of oceans until about 1.8 billion years ago.',
    questionPrompt: 'For how many billion years did Banded Iron Formations lock away early oxygen?',
    correctAnswer: 0.9,
    acceptedAnswers: ['0.9'],
    tolerance: 0.05,
    unit: 'Gyr',
    hint: 'Subtract the end time from the start time: 2.7 − 1.8 =',
    explanation:
      '0.9 billion years (900 million years!) of ocean rusting built the giant iron-ore bands we mine for steel today.',
  },
  'bh-c-4-2': {
    title: 'Microbial Dominance Across Earth History',
    prompt:
      'Microbial life appeared by 3.5 billion years ago, while complex shelled animals (the Cambrian Radiation) arrived only 0.54 billion years ago.',
    questionPrompt:
      'How many billion years of Earth’s biological history passed with ONLY microscopic life before Cambrian animals appeared?',
    correctAnswer: 2.96,
    acceptedAnswers: ['2.96', '3.0', '3'],
    tolerance: 0.06,
    unit: 'Gyr',
    hint: 'Subtract 0.54 from 3.5: 3.5 − 0.54 =',
    explanation:
      'Almost 3 billion years (2.96 Gyr—about 85% of life’s entire history!) belonged exclusively to microbes before endosymbiosis powered complex animals.',
  },
  'bh-c-4-3': {
    title: 'Measuring the K–Pg Iridium Spike',
    prompt:
      'Normal Cretaceous limestone contains about 0.3 parts per billion (ppb) of iridium, while the 2-centimeter K–Pg clay layer spikes to 30 ppb.',
    questionPrompt: 'How many times higher is the iridium concentration in the K–Pg clay layer than in normal rock?',
    correctAnswer: 100,
    acceptedAnswers: ['100'],
    tolerance: 1,
    unit: '×',
    hint: 'Divide the clay layer’s concentration by the background level: 30 / 0.3 =',
    explanation:
      '100× higher! That global 100-fold iridium jump—paired with shocked quartz and the 180-km Chicxulub crater—nailed the 66 Myr ago asteroid impact.',
  },
  'bh-c-4-4': {
    title: 'Antarctica’s Greenhouse Past vs. Today',
    prompt:
      'Fossil rainforest pollen shows West Antarctica averaged about +12 °C during the mid-Cretaceous (~90 Myr ago), compared with about −28 °C today.',
    questionPrompt: 'How many degrees Celsius warmer was Cretaceous West Antarctica than today? (Compute 12 − −28 or 12 + 28)',
    correctAnswer: 40,
    acceptedAnswers: ['40'],
    tolerance: 1,
    unit: '°C',
    hint: 'Find the full temperature span from −28 °C up to +12 °C: 12 + 28 =',
    explanation:
      '40 °C warmer! High Cretaceous CO₂ and open ocean currents kept polar forests lush even near the South Pole.',
  },
  'bh-c-4-5': {
    title: 'Oxygen Locked in Rust',
    prompt:
      'Today’s atmosphere is 21% oxygen (O₂), maintained by buried plant carbon that didn’t rot. In a sealed jar of 500 mL of air, 21% is oxygen.',
    questionPrompt: 'How many milliliters of oxygen gas are inside 500 mL of ordinary air? (Compute 500 × 0.21)',
    correctAnswer: 105,
    acceptedAnswers: ['105'],
    tolerance: 1,
    unit: 'mL',
    hint: 'Multiply total air volume by 21%: 500 × 0.21 =',
    explanation:
      '105 mL of pure oxygen! Every rusty nail shows how hungrily atmospheric O₂ reacts—proving life must constantly replenish it.',
  },

  // ── Unit 5: Human Origins & Shared Knowledge ─────────────────────────────
  'bh-c-5-1': {
    title: 'Testing Carbon-14’s Dating Limit',
    prompt:
      'Carbon-14 has a half-life of 5,730 years and stops working after roughly 10 half-lives (~57,300 years). Jebel Irhoud fossils date to 315,000 years ago.',
    questionPrompt:
      'How many thousand years (kyr) older are the Jebel Irhoud fossils (315 kyr) than Carbon-14’s ~57 kyr upper limit?',
    correctAnswer: 258,
    acceptedAnswers: ['258'],
    tolerance: 2,
    unit: 'kyr',
    hint: 'Subtract Carbon-14’s 57 kyr limit from 315 kyr: 315 − 57 =',
    explanation:
      '258 kyr beyond Carbon-14’s reach! That is why archaeologists used thermoluminescence on burned flints and electron-spin resonance on teeth instead.',
  },
  'bh-c-5-2': {
    title: 'Crossing the Open Sea to Australia',
    prompt:
      'Even at Ice-Age low sea level 65,000 years ago, voyagers reaching Sahul (Australia–New Guinea) had to cross at least 70 km of open ocean.',
    questionPrompt:
      'If a paddled bamboo raft averages 3.5 km/h across a 70 km strait, how many hours are voyagers out on open water?',
    correctAnswer: 20,
    acceptedAnswers: ['20'],
    tolerance: 0.5,
    unit: 'hours',
    hint: 'Divide crossing distance by paddling speed: 70 / 3.5 =',
    explanation:
      '20 full hours of intentional open-water navigation—far too purposeful for accidental driftwood, proving early maritime planning!',
  },
  'bh-c-5-3': {
    title: 'Comparing Early Americas Site Dates',
    prompt:
      'Archaeologists dated Clovis spearpoints to ~13.0 kyr ago and White Sands human footprints in New Mexico to ~22.0 kyr ago.',
    questionPrompt:
      'How many thousand years (kyr) earlier are the White Sands footprints than the 13.0 kyr Clovis sites?',
    correctAnswer: 9,
    acceptedAnswers: ['9', '9.0'],
    tolerance: 0.5,
    unit: 'kyr',
    hint: 'Subtract 13 from 22: 22 − 13 =',
    explanation:
      '9,000 years earlier! Independent dating of pollen and quartz grains alongside seeds showed humans arrived in the Americas well before Clovis.',
  },
  'bh-c-5-4': {
    title: 'Network Size & Rare Master Crafters',
    prompt:
      'Suppose only 1 in 1,000 people masters a delicate tool craft. Mainland Australia had ~300,000 connected people, while isolated Tasmania had ~4,000.',
    questionPrompt:
      'About how many master crafters of that skill live in a connected network of 300,000 people? (Compute 300000 / 1000)',
    correctAnswer: 300,
    acceptedAnswers: ['300'],
    tolerance: 1,
    unit: 'people',
    hint: 'Divide population size by 1,000: 300000 / 1000 =',
    explanation:
      '300 specialists vs. only 4 in an isolated population of 4,000! Collective learning depends on network size, not individual brainpower.',
  },
  'bh-c-5-5': {
    title: 'Tracing Trade Distances Behind Everyday Words',
    prompt:
      'The word "tea" traveled by sea from Fujian, China (~10,000 km to Europe), while "chai" traveled overland along Silk Road routes (~7,000 km).',
    questionPrompt:
      'If a caravan covers 35 km per day along a 7,000 km overland trade route, how many travel days is the full journey?',
    correctAnswer: 200,
    acceptedAnswers: ['200'],
    tolerance: 2,
    unit: 'days',
    hint: 'Divide total overland distance by daily travel distance: 7000 / 35 =',
    explanation:
      '200 travel days across Asia! Everyday words like tea, chai, and sugar carry fossilized maps of ancient ocean and caravan routes.',
  },

  // ── Unit 6: Regional Origins of Agriculture ──────────────────────────────
  'bh-c-6-1': {
    title: 'Counting Generations of Crop Domestication',
    prompt:
      'Microscopic rachis scars show non-shattering domesticated wheat took about 2,500 years to rise from 10% to 90% in Southwest Asia.',
    questionPrompt:
      'At 25 years per human generation, how many human generations did that gradual 2,500-year shift span?',
    correctAnswer: 100,
    acceptedAnswers: ['100'],
    tolerance: 1,
    unit: 'generations',
    hint: 'Divide total years by years per generation: 2500 / 25 =',
    explanation:
      '100 human generations! Domestication wasn’t an overnight "eureka" moment—it unfolded slowly across centuries of harvesting choices.',
  },
  'bh-c-6-2': {
    title: 'From Wild Teosinte to Maize',
    prompt:
      'Wild Mexican teosinte grows tiny spikes with only 10 hard kernels, whereas a modern ear of domesticated corn holds around 600 kernels.',
    questionPrompt: 'How many times more kernels does a 600-kernel ear of corn hold than a 10-kernel teosinte spike?',
    correctAnswer: 60,
    acceptedAnswers: ['60'],
    tolerance: 1,
    unit: '×',
    hint: 'Divide 600 by 10: 600 / 10 =',
    explanation:
      '60× more kernels per ear! Thousands of years of Mesoamerican seed selection transformed wild grass into one of Earth’s most productive crops.',
  },
  'bh-c-6-3': {
    title: 'Unlocking Niacin With Nixtamalization',
    prompt:
      'Untreated corn locks away Vitamin B3 (niacin). Cooking maize with wood ash or lime releases about 85% of that niacin—providing 1.7 mg per serving instead of 0.2 mg.',
    questionPrompt:
      'How many times more bioavailable niacin does nixtamalized corn deliver? (Compute 1.7 / 0.2)',
    correctAnswer: 8.5,
    acceptedAnswers: ['8.5'],
    tolerance: 0.2,
    unit: '×',
    hint: 'Divide 1.7 by 0.2 on the calculator keypad.',
    explanation:
      '8.5× more usable niacin! Indigenous Mesoamerican food chemistry prevented pellagra long before modern nutrition existed.',
  },
  'bh-c-6-4': {
    title: 'Comparing Carrying Capacity',
    prompt:
      'Rich foraging landscapes often support about 0.5 people per km², whereas early farming villages supported around 25 people per km².',
    questionPrompt: 'How many times higher is a farming density of 25 people/km² than a foraging density of 0.5 people/km²?',
    correctAnswer: 50,
    acceptedAnswers: ['50'],
    tolerance: 1,
    unit: '×',
    hint: 'Divide 25 by 0.5: 25 / 0.5 =',
    explanation:
      '50× higher population density—even though early farmers often worked longer hours and faced new tooth-decay and disease trade-offs!',
  },
  'bh-c-6-5': {
    title: 'Counting Chromosomes in Bread Wheat',
    prompt:
      'Modern bread wheat formed when 28-chromosome domesticated emmer wheat crossed naturally with a 14-chromosome wild goatgrass ~8,500 years ago.',
    questionPrompt: 'How many total chromosomes does bread wheat carry when those two sets combine? (Compute 28 + 14)',
    correctAnswer: 42,
    acceptedAnswers: ['42'],
    tolerance: 0.5,
    unit: 'chromosomes',
    hint: 'Add the two parent chromosome sets: 28 + 14 =',
    explanation:
      '42 chromosomes (6 sets of 7)! That accidental ancient hybrid gave bread wheat the stretchy gluten proteins that trap sourdough bubbles.',
  },

  // ── Unit 7: Cities, Writing & Connected Worlds ───────────────────────────
  'bh-c-7-1': {
    title: 'Auditing an Uruk Barley Ration Tablet',
    prompt:
      'An Uruk clay accounting tablet from ~3100 BCE tracks barley rations for a work crew: 36 workers each receive 2 liters of barley per day.',
    questionPrompt: 'How many liters of barley must the temple storehouse issue to that crew in 5 days? (Compute 36 × 2 × 5)',
    correctAnswer: 360,
    acceptedAnswers: ['360'],
    tolerance: 1,
    unit: 'L',
    hint: 'Multiply workers × daily liters × days: 36 × 2 × 5 =',
    explanation:
      '360 liters! Managing grain rations for 40,000 strangers pushed Mesopotamian accountants to invent writing centuries before poetry.',
  },
  'bh-c-7-2': {
    title: 'Comparing Ancient City Drainage Grids',
    prompt:
      'In Mohenjo-daro (~2500 BCE), covered brick street drains linked neighborhood houses across a planned city covering 250 hectares (~2.5 km²).',
    questionPrompt:
      'If a residential quarter holds 80 houses and each house connects to the street drain with 4 meters of brick channel, how many meters of house drain is that?',
    correctAnswer: 320,
    acceptedAnswers: ['320'],
    tolerance: 1,
    unit: 'm',
    hint: 'Multiply 80 houses by 4 meters each: 80 × 4 =',
    explanation:
      '320 meters of coordinated neighborhood brick plumbing—showing civic engineering did not require giant royal palaces!',
  },
  'bh-c-7-3': {
    title: 'Casting Bronze From the Uluburun Shipwreck',
    prompt:
      'The 1300 BCE Uluburun wreck carried 10,000 kg of Cypriot copper and 1,000 kg of tin—11,000 kg of raw bronze alloy in the ideal 10 : 1 ratio.',
    questionPrompt: 'How many 2-kilogram bronze tools or plowshares could 11,000 kg of bronze cast? (Compute 11000 / 2)',
    correctAnswer: 5500,
    acceptedAnswers: ['5500'],
    tolerance: 10,
    unit: 'tools',
    hint: 'Divide total bronze mass (10000 + 1000 = 11000 kg) by 2 kg per tool: 11000 / 2 =',
    explanation:
      '5,500 heavy bronze tools from a single ship! When Late Bronze Age trade snapped, societies pivoted to locally available iron ore.',
  },
  'bh-c-7-4': {
    title: 'Calculating the Manila Galleon Silver Arbitrage',
    prompt:
      'In 1590, 1 ounce of gold bought 12 ounces of silver in Mexico, whereas in Ming China just 6 ounces of silver bought 1 full ounce of gold.',
    questionPrompt:
      'If a merchant shipped 120 ounces of Mexican silver to Manila and traded it at 6 : 1 for gold, how many ounces of gold did they get?',
    correctAnswer: 20,
    acceptedAnswers: ['20'],
    tolerance: 0.5,
    unit: 'oz',
    hint: 'Divide 120 ounces of silver by 6 ounces per ounce of gold: 120 / 6 =',
    explanation:
      '20 ounces of gold—doubling their original 10-ounce gold value! That 2× price gap drove the first truly global trans-Pacific silver trade.',
  },
  'bh-c-7-5': {
    title: 'Before and After 1492',
    prompt:
      'Tomatoes were domesticated in the Americas around 500 BCE (~2,500 years ago), yet only reached Italian cookbooks after 1550 CE (~475 years ago).',
    questionPrompt:
      'Roughly how many years were tomatoes eaten in the Americas BEFORE reaching Europe? (Compute 2500 − 475)',
    correctAnswer: 2025,
    acceptedAnswers: ['2025', '2000'],
    tolerance: 30,
    unit: 'yr',
    hint: 'Subtract 475 from 2500: 2500 − 475 =',
    explanation:
      'Over 2,000 years! Post-1492 ocean voyages stitched separate hemispheres’ crops into the "traditional" cuisines we love today.',
  },

  // ── Unit 8: Energy, Earth Systems & Capstone ─────────────────────────────
  'bh-c-8-1': {
    title: 'Measuring Britain’s Coal Explosion',
    prompt:
      'British coal output jumped from 3 million tons (Mt) in 1700 to 225 million tons (Mt) in 1900 as steam engines unlocked buried Carboniferous sunlight.',
    questionPrompt: 'How many times larger was British coal output in 1900 than in 1700? (Compute 225 / 3)',
    correctAnswer: 75,
    acceptedAnswers: ['75'],
    tolerance: 1,
    unit: '×',
    hint: 'Divide 1900 output by 1700 output: 225 / 3 =',
    explanation:
      'A 75-fold leap in just two centuries! Tapping subterranean fossil fuel broke the old limit of annual surface sunlight and timber.',
  },
  'bh-c-8-2': {
    title: 'Weighing Fossil Fuel vs. Volcanic CO₂',
    prompt:
      'All of Earth’s volcanoes emit about 0.4 gigatons (Gt) of CO₂ per year, while modern human fossil-fuel burning emits about 36 Gt of CO₂ per year.',
    questionPrompt: 'How many times more CO₂ do human fossil fuels emit each year than all volcanoes combined? (Compute 36 / 0.4)',
    correctAnswer: 90,
    acceptedAnswers: ['90'],
    tolerance: 2,
    unit: '×',
    hint: 'Divide 36 by 0.4: 36 / 0.4 =',
    explanation:
      '90× more CO₂ than all of Earth’s volcanoes combined—confirmed independently by falling plant-signature ¹³C and zero-¹⁴C fossil carbon in air!',
  },
  'bh-c-8-3': {
    title: 'Tracking the Atmospheric CO₂ Climb',
    prompt:
      'Antarctic ice cores show pre-industrial CO₂ held steady near 280 ppm for millennia; Mauna Loa measurements now exceed 425 ppm.',
    questionPrompt: 'How many parts per million (ppm) has atmospheric CO₂ risen since 1800? (Compute 425 − 280)',
    correctAnswer: 145,
    acceptedAnswers: ['145'],
    tolerance: 2,
    unit: 'ppm',
    hint: 'Subtract the pre-industrial baseline from today’s level: 425 − 280 =',
    explanation:
      '+145 ppm (more than a 50% rise!), warming the lower atmosphere while cooling the upper stratosphere—the unmistakable greenhouse fingerprint.',
  },
  'bh-c-8-4': {
    title: 'Counting People Fed by Synthetic Nitrogen',
    prompt:
      'Roughly 50% of the nitrogen atoms inside global food crops today come from the industrial Haber–Bosch process.',
    questionPrompt: 'Out of 8.0 billion people on Earth today, roughly how many billion are fed thanks to synthetic nitrogen? (Compute 8 × 0.5)',
    correctAnswer: 4,
    acceptedAnswers: ['4', '4.0'],
    tolerance: 0.2,
    unit: 'billion',
    hint: 'Take 50% of 8.0 billion: 8 × 0.5 =',
    explanation:
      'About 4 billion people—showing how one twentieth-century chemical breakthrough simultaneously transformed global food supply and coastal runoff.',
  },
  'bh-c-8-5': {
    title: 'Spanning Three Timescales in One Object',
    prompt:
      'A single glass of tap water holds hydrogen forged 13.8 billion years ago (13,800 Myr), oceans collected ~4.0 billion years ago (4,000 Myr), and pipes laid 50 years ago.',
    questionPrompt:
      'How many billion years older are the hydrogen atoms in your tap water (13.8 Gyr) than Earth’s oceans (4.0 Gyr)?',
    correctAnswer: 9.8,
    acceptedAnswers: ['9.8'],
    tolerance: 0.1,
    unit: 'Gyr',
    hint: 'Subtract the ocean age from the Big Bang hydrogen age: 13.8 − 4.0 =',
    explanation:
      '9.8 billion years older! Every ordinary object on your desk weaves cosmic, geological, biological, and human timescales together.',
  },
};
