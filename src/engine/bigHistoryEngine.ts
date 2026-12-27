import type { BhHotspot, BhTimelineBandId, EvidenceDataKind } from '../types/curriculum';

export interface TimelineBandSpec {
  id: BhTimelineBandId;
  label: string;
  shortLabel: string;
  maxYearsAgo: number;
  minYearsAgo: number;
  description: string;
}

export interface BigHistoryTimelineEvent {
  id: string;
  label: string;
  yearsAgo: number;
  bandIds: BhTimelineBandId[];
  datingMethod: string;
  evidenceSummary: string;
  uncertainty: string;
  sourceLabel: string;
}

export const TIMELINE_BANDS: TimelineBandSpec[] = [
  {
    id: 'cosmic',
    label: 'Cosmic Scale (13.8 billion yr → Today)',
    shortLabel: '13.8B yr',
    maxYearsAgo: 13_800_000_000,
    minYearsAgo: 0,
    description: 'From the hot early universe and first stars to the formation of our Solar System.',
  },
  {
    id: 'planetary',
    label: 'Planetary Scale (4.6 billion yr → Today)',
    shortLabel: '4.6B yr',
    maxYearsAgo: 4_600_000_000,
    minYearsAgo: 0,
    description: 'Earth’s formation, earliest oceans, atmospheric oxygenation, and ancient seas.',
  },
  {
    id: 'complex-life',
    label: 'Complex Life (540 million yr → Today)',
    shortLabel: '540M yr',
    maxYearsAgo: 540_000_000,
    minYearsAgo: 0,
    description: 'Cambrian animals, Mississippian limestone seas, coal forests, and mass extinctions.',
  },
  {
    id: 'human-deep',
    label: 'Human Deep Time (350 thousand yr → Today)',
    shortLabel: '350k yr',
    maxYearsAgo: 350_000,
    minYearsAgo: 0,
    description: 'Pan-African Homo sapiens origins, global dispersals, cave art, and Ice-Age sea crossings.',
  },
  {
    id: 'holocene-history',
    label: 'Farming, Cities & Networks (12 thousand yr → Today)',
    shortLabel: '12k yr',
    maxYearsAgo: 12_000,
    minYearsAgo: 0,
    description: 'Independent centers of agriculture, early cities, writing, trade routes, and industrialization.',
  },
  {
    id: 'human-lifetime',
    label: 'One Human Lifetime (100 yr → Today)',
    shortLabel: '100 yr',
    maxYearsAgo: 100,
    minYearsAgo: 0,
    description: 'The Great Acceleration: Mauna Loa CO₂ monitoring, synthetic nitrogen, and modern Earth systems.',
  },
];

export const BIG_HISTORY_TIMELINE_EVENTS: BigHistoryTimelineEvent[] = [
  {
    id: 'recombination-cmb',
    label: 'Cosmic Microwave Background Released',
    yearsAgo: 13_787_000_000,
    bandIds: ['cosmic'],
    datingMethod: 'Standard Big Bang model fit to Planck 2018 Cosmic Microwave Background sky maps',
    evidenceSummary: '2.725 K thermal afterglow emitted ~380,000 years after the Big Bang when hot plasma cooled enough for neutral hydrogen and helium atoms to form.',
    uncertainty: '±20 million years; a slight mismatch between nearby and early-universe expansion measurements remains actively investigated.',
    sourceLabel: 'Planck Collaboration (2018), A&A 641, A6',
  },
  {
    id: 'first-stars',
    label: 'First Stars & Galaxies (Cosmic Dawn)',
    yearsAgo: 13_600_000_000,
    bandIds: ['cosmic'],
    datingMethod: 'Spectroscopic galaxy redshift (z ≈ 10–14) measured with the James Webb Space Telescope (JWST)',
    evidenceSummary: 'James Webb Space Telescope spectrographs confirmed distant galaxies such as JADES-GS-z14-0 shining within ~290 million years of the Big Bang.',
    uncertainty: 'The exact birth time of the very first heavy-element-free stars (~100–250 million years after the Big Bang) has not yet been directly imaged.',
    sourceLabel: 'Carniani et al. (2024), Nature 633',
  },
  {
    id: 'earth-formation',
    label: 'Solar System & Earth Accretion',
    yearsAgo: 4_540_000_000,
    bandIds: ['cosmic', 'planetary'],
    datingMethod: 'Uranium–lead and lead–lead radiometric dating of oldest meteorite grains and Canyon Diablo iron meteorites',
    evidenceSummary: 'Lead isotope ratios in primitive meteorites lock the oldest Solar System solids to 4.567 billion years ago and Earth to ~4.54 billion years ago.',
    uncertainty: '±50 million years for the final giant-impact timing of Earth’s core formation.',
    sourceLabel: 'Patterson (1956), Geochim. Cosmochim. Acta 10',
  },
  {
    id: 'jack-hills-zircons',
    label: 'Oldest Known Crustal Zircons (Liquid Water)',
    yearsAgo: 4_404_000_000,
    bandIds: ['planetary'],
    datingMethod: 'Uranium–lead radiometric dating + oxygen isotope ratios (δ¹⁸O) in Jack Hills zircons (Western Australia)',
    evidenceSummary: 'Elevated heavy oxygen (δ¹⁸O) in 4.404-billion-year-old zircon crystals indicates early rock interacted with cool liquid water near Earth’s surface.',
    uncertainty: 'These zircons are eroded grains recycled into younger 3.0-billion-year-old rock; how much of early Earth was ocean remains debated.',
    sourceLabel: 'Wilde et al. (2001), Nature 409',
  },
  {
    id: 'great-oxidation',
    label: 'Great Oxidation Event (Banded Iron & Sulfur Shift)',
    yearsAgo: 2_400_000_000,
    bandIds: ['planetary'],
    datingMethod: 'Uranium–lead dating of volcanic ash layers + disappearance of UV-driven sulfur isotope anomalies (Δ³³S)',
    evidenceSummary: 'Loss of unrusted river pyrite and sulfur isotope anomalies shows free atmospheric oxygen rose above 1/100,000th of today’s level.',
    uncertainty: 'Brief "whiffs" of oxygen may have occurred 2.5–2.7 billion years ago; oxygen levels fluctuated for over a billion years afterward.',
    sourceLabel: 'Farquhar et al. (2000), Science 289; Lyons et al. (2014), Nature 506',
  },
  {
    id: 'cambrian-radiation',
    label: 'Cambrian Animal Radiation (Burgess Shale)',
    yearsAgo: 539_000_000,
    bandIds: ['planetary', 'complex-life'],
    datingMethod: 'Uranium–lead volcanic ash dates bracketing early burrow fossils and Burgess Shale soft-bodied fossils',
    evidenceSummary: 'Rapid appearance of mineralized shells, compound eyes, and major animal body plans across marine rock layers.',
    uncertainty: 'DNA molecular-clock estimates suggest soft-bodied animal ancestors branched off tens of millions of years before shells appeared.',
    sourceLabel: 'Erwin et al. (2011), Science 334',
  },
  {
    id: 'salem-limestone-sea',
    label: 'Mississippian Shallow Sea Deposits Indiana Salem Limestone',
    yearsAgo: 335_000_000,
    bandIds: ['complex-life'],
    datingMethod: 'Index-fossil matching anchored to radiometrically dated volcanic ash beds',
    evidenceSummary: 'A warm tropical shallow sea over present-day southern Indiana accumulated sea-lily stems (crinoids), shell fragments, and tiny calcite spheres (ooids).',
    uncertainty: 'Deposition spanned several million years during the Mississippian period (~338–331 million years ago).',
    sourceLabel: 'Indiana Geological & Water Survey — Salem Limestone Stratigraphy',
  },
  {
    id: 'kpg-asteroid',
    label: 'Chicxulub Asteroid Impact & Cretaceous–Paleogene Extinction',
    yearsAgo: 66_020_000,
    bandIds: ['complex-life'],
    datingMethod: 'Argon–argon (⁴⁰Ar/³⁹Ar) dating of impact glass + uranium–lead dating of volcanic ash at the iridium clay boundary',
    evidenceSummary: 'Global iridium-rich clay, shocked quartz, glassy impact droplets, and the 180 km Yucatán crater coincide with non-avian dinosaur extinction.',
    uncertainty: 'The exact extra stress added by simultaneous Deccan Traps volcanic eruptions in India continues to be quantified with new rock cores.',
    sourceLabel: 'Alvarez et al. (1980), Science 208; Renne et al. (2013), Science 339',
  },
  {
    id: 'jebel-irhoud',
    label: 'Earliest Known Homo sapiens Fossils (Jebel Irhoud)',
    yearsAgo: 315_000,
    bandIds: ['human-deep'],
    datingMethod: 'Thermoluminescence (heat-released glow) on burned flints + electron-spin resonance on tooth enamel',
    evidenceSummary: 'Modern facial anatomy paired with elongated braincases in Morocco reveals pan-African Homo sapiens origins.',
    uncertainty: '±34,000 years; fossils show gradual mosaic evolution across Africa rather than a single abrupt origin in one valley.',
    sourceLabel: 'Hublin et al. (2017), Nature 546',
  },
  {
    id: 'madjedbebe-sahul',
    label: 'Human Voyages Across Wallacea to Australia (Madjedbebe)',
    yearsAgo: 65_000,
    bandIds: ['human-deep'],
    datingMethod: 'Single-grain optically stimulated luminescence (last sunlight exposure on buried quartz sand) around stone tools',
    evidenceSummary: 'Ground-edge axes and ochre in northern Australia imply deliberate open-water crossings of >70 km even at low Ice-Age sea level.',
    uncertainty: '±6,000 years; some archaeologists debate whether sand mixing could make the oldest human layer closer to ~50,000–55,000 years ago.',
    sourceLabel: 'Clarkson et al. (2017), Nature 547',
  },
  {
    id: 'white-sands-footprints',
    label: 'Ice-Age Human Footprints in New Mexico (White Sands)',
    yearsAgo: 22_000,
    bandIds: ['human-deep'],
    datingMethod: 'Radiocarbon (¹⁴C) dating of ditch-grass seeds and pine pollen + quartz sand luminescence bracketing the tracks',
    evidenceSummary: 'Fossilized footprints in ancient Lake Otero mud confirm human presence south of North American ice sheets during the Last Glacial Maximum.',
    uncertainty: 'Early aquatic seed dates drew hard-water scrutiny; 2023 pine-pollen and quartz luminescence follow-ups converged on ~21,000–23,000 years ago.',
    sourceLabel: 'Bennett et al. (2021), Science 373; Pigati et al. (2023), Science 382',
  },
  {
    id: 'fertile-crescent-farming',
    label: 'Early Wheat & Barley Cultivation (Fertile Crescent)',
    yearsAgo: 11_500,
    bandIds: ['human-deep', 'holocene-history'],
    datingMethod: 'Radiocarbon (¹⁴C) dating on charred cereal grains and non-shattering grain stems',
    evidenceSummary: 'Gradual multi-thousand-year transition from wild harvesting to non-shattering domesticated emmer and einkorn wheat across Southwest Asia.',
    uncertainty: 'Domestication was protracted (~2,000–3,000 years), not a sudden single-generation invention.',
    sourceLabel: 'Fuller et al. (2014), PNAS 111(17)',
  },
  {
    id: 'yangtze-mesoamerica-farming',
    label: 'Independent Rice (Yangtze) & Maize (Balsas) Domestication',
    yearsAgo: 9_000,
    bandIds: ['holocene-history'],
    datingMethod: 'Radiocarbon (¹⁴C) dating on rice stems, microscopic starch grains, plant silica (phytoliths), and DNA clocks',
    evidenceSummary: 'Farmers in China’s Yangtze basin domesticated rice while Mesoamerican foragers transformed wild teosinte grass into maize.',
    uncertainty: 'Early wetland management and garden tending leave sparse traces before full crop changes locked in.',
    sourceLabel: 'Piperno et al. (2009), PNAS 106; Fuller et al. (2009), Science 323',
  },
  {
    id: 'uruk-cuneiform',
    label: 'Proto-Cuneiform Accounting Tablets (Uruk)',
    yearsAgo: 5_200,
    bandIds: ['holocene-history'],
    datingMethod: 'Temple excavation layers anchored by radiocarbon dating and Mesopotamian king-list records',
    evidenceSummary: 'Over 85% of the earliest clay tablets track barley rations, livestock, and labor—administrative accounting came centuries before literature.',
    uncertainty: 'The exact spoken language behind the earliest Uruk picture-signs is inferred to be Sumerian, though signs did not yet spell full grammar.',
    sourceLabel: 'Nissen, Damerow & Englund (1993), Archaic Bookkeeping; Cuneiform Digital Library',
  },
  {
    id: 'columbian-exchange',
    label: 'Columbian Exchange Reconnects Hemispheres (1492 CE)',
    yearsAgo: 534,
    bandIds: ['holocene-history'],
    datingMethod: 'Contemporaneous ship logs, colonial tax archives, skeletal studies, and ancient pathogen DNA',
    evidenceSummary: 'Transatlantic voyages moved maize, potatoes, tomatoes, silver, horses, and Old World pathogens, reshaping global populations and ecosystems.',
    uncertainty: 'Pre-1492 Indigenous population estimates for the Americas span ~40–65 million, producing wide ranges for mortality totals.',
    sourceLabel: 'Crosby (1972), The Columbian Exchange; Koch et al. (2019), Quat. Sci. Rev. 207',
  },
  {
    id: 'industrial-coal-steam',
    label: 'Coal-Fired Steam Engines & Industrial Transition (~1776 CE)',
    yearsAgo: 250,
    bandIds: ['holocene-history'],
    datingMethod: 'Patent records (Boulton & Watt), British coal-output ledgers, and ice-core methane/CO₂ rise',
    evidenceSummary: 'Separate-condenser steam engines unlocked deep coal seams for continuous mechanical power independent of rivers or muscle.',
    uncertainty: 'Historians weigh coal geography, high wages, colonial cotton/capital, and scientific culture differently.',
    sourceLabel: 'Allen (2009), The British Industrial Revolution in Global Perspective; Wrigley (2010)',
  },
  {
    id: 'keeling-curve-start',
    label: 'Mauna Loa Direct CO₂ Measurements Begin (Keeling Curve, 1958)',
    yearsAgo: 68,
    bandIds: ['human-lifetime'],
    datingMethod: 'Continuous infrared gas analyzer measurements at Mauna Loa Observatory (3,397 m elevation)',
    evidenceSummary: 'Documented both Earth’s annual Northern Hemisphere plant breathing cycle and the rise from 315 parts per million (ppm) in 1958 past 425 ppm.',
    uncertainty: 'Instrument precision is ±0.1 ppm; future century trajectories depend on human energy policy choices.',
    sourceLabel: 'Scripps Institution of Oceanography / NOAA Global Monitoring Laboratory',
  },
  {
    id: 'gw170817-kilonova',
    label: 'Neutron-Star Merger Kilonova Observed (GW170817, 2017)',
    yearsAgo: 9,
    bandIds: ['human-lifetime'],
    datingMethod: 'Gravitational-wave timing (LIGO/Virgo) + optical/infrared kilonova light spectra (Aug 17, 2017)',
    evidenceSummary: 'Directly caught two colliding neutron stars forging heavy rapid-neutron-capture (r-process) elements including strontium and gold-group atoms.',
    uncertainty: 'The exact share of galactic gold forged by neutron-star mergers vs. rare extreme supernovae continues to be refined.',
    sourceLabel: 'Abbott et al. (2017), ApJL 848; Watson et al. (2019), Nature 574',
  },
];

export function formatYearsAgo(yearsAgo: number): string {
  if (yearsAgo <= 0.5) return 'Today';
  if (yearsAgo >= 1_000_000_000) {
    return `${(yearsAgo / 1_000_000_000).toFixed(2)} billion yr ago`;
  }
  if (yearsAgo >= 1_000_000) {
    const myr = yearsAgo / 1_000_000;
    return `${myr >= 100 ? Math.round(myr) : myr.toFixed(1)} million yr ago`;
  }
  if (yearsAgo >= 10_000) {
    return `${Math.round(yearsAgo / 1_000).toLocaleString()} thousand yr ago`;
  }
  if (yearsAgo >= 1_000) {
    return `${(yearsAgo / 1_000).toFixed(1)} thousand yr ago`;
  }
  return `${Math.round(yearsAgo)} yr ago`;
}

/**
 * Projects `yearsAgo` onto [0, 100] (left = oldest, right = today) within a timeline band.
 */
export function computeTimelinePosition(
  yearsAgo: number,
  bandId: BhTimelineBandId,
  mode: 'linear' | 'log' = 'linear'
): number {
  const band = TIMELINE_BANDS.find((b) => b.id === bandId) ?? TIMELINE_BANDS[0];
  const clamped = Math.max(band.minYearsAgo, Math.min(band.maxYearsAgo, yearsAgo));
  if (mode === 'linear') {
    const fracFromPast = 1 - clamped / Math.max(1, band.maxYearsAgo);
    return Math.round(fracFromPast * 1000) / 10;
  }
  // Log scale: log10(yearsAgo + 1) mapped from maxYearsAgo (left = 0%) to 0 (right = 100%)
  const logMax = Math.log10(band.maxYearsAgo + 1);
  const logVal = Math.log10(clamped + 1);
  const fracFromPast = 1 - logVal / Math.max(0.0001, logMax);
  return Math.round(fracFromPast * 1000) / 10;
}

/**
 * Inverse of `computeTimelinePosition`: converts a [0, 100] bar percentage back into years ago
 * so the interactive pin displays the live date on both Linear and Log₁₀ (Powers of Ten) scales.
 */
export function computeYearsAgoFromPosition(
  pct: number,
  bandId: BhTimelineBandId,
  mode: 'linear' | 'log' = 'linear'
): number {
  const band = TIMELINE_BANDS.find((b) => b.id === bandId) ?? TIMELINE_BANDS[0];
  const clampedPct = Math.max(0, Math.min(100, pct));
  const fracFromToday = 1 - clampedPct / 100;
  if (mode === 'linear') {
    return Math.max(0, fracFromToday * band.maxYearsAgo);
  }
  const logMax = Math.log10(band.maxYearsAgo + 1);
  return Math.max(0, Math.pow(10, fracFromToday * logMax) - 1);
}

/**
 * Compact axis label formatter for timeline ruler ticks and live pin badges.
 */
export function formatCompactYearsAgo(yearsAgo: number): string {
  if (yearsAgo <= 0.5) return 'Today';
  if (yearsAgo >= 1_000_000_000) {
    const val = yearsAgo / 1_000_000_000;
    const rounded = val >= 10 ? Math.round(val * 10) / 10 : Math.round(val * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}B`;
  }
  if (yearsAgo >= 1_000_000) {
    const val = yearsAgo / 1_000_000;
    const rounded = Math.round(val * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}M`;
  }
  if (yearsAgo >= 1_000) {
    const val = yearsAgo / 1_000;
    const rounded = Math.round(val * 10) / 10;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}k`;
  }
  return `${Math.round(yearsAgo)} yr`;
}

export interface TimelineAxisTick {
  pct: number;
  yearsAgo: number;
  label: string;
  /** True when this tick should render a text label without crowding adjacent ticks on mobile. */
  showLabel: boolean;
}

/**
 * Generates ruler ticks for the active zoom band and scale mode:
 * - `linear`: 5 evenly spaced calendar steps (0%, 25%, 50%, 75%, 100%)
 * - `log`: every power-of-10 decade (10^k years ago) from the band max down to Today,
 *   showing non-overlapping decade labels so learners visibly see Powers of Ten in time.
 */
export function getTimelineAxisTicks(
  bandId: BhTimelineBandId,
  mode: 'linear' | 'log' = 'linear'
): TimelineAxisTick[] {
  const band = TIMELINE_BANDS.find((b) => b.id === bandId) ?? TIMELINE_BANDS[0];

  if (mode === 'linear') {
    const fracs = [0, 0.25, 0.5, 0.75, 1];
    return fracs.map((f) => {
      const yearsAgo = (1 - f) * band.maxYearsAgo;
      return {
        pct: Math.round(f * 1000) / 10,
        yearsAgo,
        label: formatCompactYearsAgo(yearsAgo),
        showLabel: true,
      };
    });
  }

  const maxExp = Math.floor(Math.log10(Math.max(10, band.maxYearsAgo)));
  const ticks: TimelineAxisTick[] = [];

  for (let exp = maxExp; exp >= 1; exp--) {
    const yearsAgo = Math.pow(10, exp);
    if (yearsAgo > band.maxYearsAgo) continue;
    const pct = computeTimelinePosition(yearsAgo, bandId, 'log');
    ticks.push({
      pct,
      yearsAgo,
      label: formatCompactYearsAgo(yearsAgo),
      showLabel: false,
    });
  }

  // Always include Today at 100%
  ticks.push({
    pct: 100,
    yearsAgo: 0,
    label: 'Today',
    showLabel: true,
  });

  // Select evenly spaced non-overlapping labels (at least ~16% apart for clean 390px mobile fit)
  let lastLabeledPct = -999;
  for (let i = 0; i < ticks.length - 1; i++) {
    const tick = ticks[i];
    const distFromPrev = tick.pct - lastLabeledPct;
    const distFromToday = 100 - tick.pct;
    if (distFromPrev >= 16 && distFromToday >= 14) {
      tick.showLabel = true;
      lastLabeledPct = tick.pct;
    }
  }

  return ticks;
}

export function evaluateTimelinePlacement(
  placedPct: number,
  actualYearsAgo: number,
  bandId: BhTimelineBandId,
  mode: 'linear' | 'log' = 'linear'
): { withinTolerance: boolean; actualPct: number; diffPct: number; feedback: string } {
  const actualPct = computeTimelinePosition(actualYearsAgo, bandId, mode);
  const diffPct = Math.abs(placedPct - actualPct);
  const withinTolerance = diffPct <= 11;
  const band = TIMELINE_BANDS.find((b) => b.id === bandId) ?? TIMELINE_BANDS[0];

  if (withinTolerance) {
    return {
      withinTolerance: true,
      actualPct,
      diffPct: Math.round(diffPct * 10) / 10,
      feedback: `Spot on! Placed within ${Math.round(diffPct)}% of the dated anchor (${formatYearsAgo(actualYearsAgo)}) on the ${band.shortLabel} scale.`,
    };
  }
  const direction = placedPct < actualPct ? 'closer to today (further right)' : 'deeper into the past (further left)';
  return {
    withinTolerance: false,
    actualPct,
    diffPct: Math.round(diffPct * 10) / 10,
    feedback: `Your estimate was off by ${Math.round(diffPct)}% of the scale—this event actually belongs ${direction}, at ${formatYearsAgo(actualYearsAgo)}.`,
  };
}

// ---------------------------------------------------------------------------
// Model Lesson BH3.2 — Seashells in Inland City Steps (Georgia State Capitol)
// ---------------------------------------------------------------------------

export const STONE_STEP_HOTSPOTS: BhHotspot[] = [
  {
    id: 'crinoid-rings',
    label: 'Tiny spoked rings (Crinoid ossicles)',
    xPct: 32,
    yPct: 42,
    observation: 'Stacked circular calcite discs with a central pore—stem plates of crinoids ("sea lilies"), strictly marine echinoderms.',
    historyHint: 'Points to History 1 (Rock Formation): This limestone formed on a shallow, sunlit saltwater seafloor.',
  },
  {
    id: 'brachiopod-shells',
    label: 'Ribbed marine shell fragments',
    xPct: 50,
    yPct: 39,
    observation: 'Broken ribbed valves of marine brachiopods and bryozoans tumbled by gentle seafloor currents before burial.',
    historyHint: 'Points to History 1 (Rock Formation): These animals lived in a warm Mississippian sea ~335 million years ago.',
  },
  {
    id: 'oolitic-grains',
    label: 'Sand-sized round calcite spheres (Ooids)',
    xPct: 39,
    yPct: 58,
    observation: 'Uniform 0.5–1 mm calcite spheres ("ooids") rolled back and forth in shallow tropical tidal shoals, cemented into Salem Limestone.',
    historyHint: 'Points to History 1 (Rock Formation): Classic signature of Indiana’s Mississippian Salem (Bedford) Limestone.',
  },
  {
    id: 'sawn-tool-edge',
    label: 'Straight cut edge & vertical tool grooves',
    xPct: 72,
    yPct: 56,
    observation: 'Flat 90° dressed corner and evenly spaced quarry/mason tooling marks—this block was quarried, squared, and set by builders, not exposed in-place bedrock.',
    historyHint: 'Points to History 2 (Human Transport): Cut architectural masonry can travel hundreds of kilometers from its quarry!',
  },
];

export type StoneEvidenceId = 'bedrock-map' | 'quarry-ledger' | 'construction-photo';

export interface StoneEvidenceItem {
  id: StoneEvidenceId;
  title: string;
  dataKind: EvidenceDataKind;
  archiveSource: string;
  summary: string;
  whatItProves: string;
  historyRole: 'refutes-local-sea' | 'history2-transport';
}

export const STONE_STEP_EVIDENCE_ITEMS: StoneEvidenceItem[] = [
  {
    id: 'bedrock-map',
    title: 'Georgia Geological Survey Map of Local Atlanta Bedrock',
    dataKind: 'direct-measurement',
    archiveSource: 'Georgia Geologic Survey / U.S. Geological Survey Piedmont Mapping (Atlanta Quadrangle)',
    summary: 'Beneath Atlanta’s red clay soil sits Piedmont metamorphic gneiss, schist, and granite (Atlanta Group, ~450–500 Myr ago)—crystalline rock formed deep underground under intense heat and pressure.',
    whatItProves: 'Local bedrock under the city contains ZERO Mississippian marine limestone or crinoid fossils. The limestone step does NOT match the ground it rests on.',
    historyRole: 'refutes-local-sea',
  },
  {
    id: 'quarry-ledger',
    title: '1884–1889 Quarry Contract & Railroad Shipping Ledger',
    dataKind: 'archival-record',
    archiveSource: 'Georgia State Capitol Commission Records (Georgia Archives) & Indiana Geological Survey',
    summary: 'Building contracts document that the Capitol’s exterior masonry and steps were quarried as Salem ("Indiana") Limestone near Bedford, Indiana (~335 Myr ago Mississippian marine strata) and shipped ~650 km south by railroad.',
    whatItProves: 'Directly establishes History 2: human quarrymen and 19th-century rail networks moved marine rock from Indiana to inland Georgia.',
    historyRole: 'history2-transport',
  },
  {
    id: 'construction-photo',
    title: '1887 Photograph of Capitol Construction & Steam Derricks',
    dataKind: 'archival-record',
    archiveSource: 'Atlanta History Center / Georgia Archives Photograph Collection',
    summary: 'Shows pre-squared pale limestone blocks being hoisted by wooden cranes onto a brick-and-granite foundation far above local Piedmont bedrock.',
    whatItProves: 'Confirms visually that the fossil-bearing blocks are imported masonry veneer and steps—not an excavated outcrop of local seafloor.',
    historyRole: 'history2-transport',
  },
];

export interface DualHistoryAssignment {
  rockFormationClues: string[];
  cityTransportClues: string[];
}

export interface StoneStepEvaluation {
  isComplete: boolean;
  socraticChallenge: string | null;
  feedback: string;
}

export function evaluateStoneStepConclusion(
  claimedCityUnderwater: boolean,
  openedEvidenceIds: StoneEvidenceId[],
  selectedLocalSeaTestId: string | null
): StoneStepEvaluation {
  if (claimedCityUnderwater) {
    return {
      isComplete: false,
      socraticChallenge: 'Which piece of evidence tells you where the shells lived?',
      feedback:
        'Look closely: the shells prove the LIMESTONE formed in an ancient sea—not that ATLANTA did! Because cut stone can be shipped hundreds of kilometers by rail, you must check the local bedrock map and quarry records to separate where the rock formed from how it reached the city.',
    };
  }
  if (openedEvidenceIds.length < 2) {
    return {
      isComplete: false,
      socraticChallenge: null,
      feedback:
        'Good hypothesis—now request at least two archival or geological records (such as the local bedrock map and quarry ledger) to test both halves of the story.',
    };
  }
  if (selectedLocalSeaTestId !== 'local-bedrock-core') {
    return {
      isComplete: false,
      socraticChallenge: null,
      feedback:
        'You separated the step’s two histories cleanly! To answer whether Atlanta itself was ever under a sea, you must inspect IN-PLACE local bedrock outcrops or a deep bedrock drill core—not imported building blocks or river gravel.',
    };
  }
  return {
    isComplete: true,
    socraticChallenge: null,
    feedback:
      'Strong geological and historical reasoning! You reconstructed two nested histories—(1) a ~335 Myr ago Mississippian sea in Indiana depositing crinoids and ooids, and (2) 1880s quarrying and rail transport to Atlanta—and identified in-place local bedrock as the right test for the city’s own deep past.',
  };
}

// ---------------------------------------------------------------------------
// Capstone BH8.5 — Three-Timescale Everyday Object Builder
// ---------------------------------------------------------------------------

export type CapstoneObjectId =
  | 'sourdough-bread'
  | 'limestone-step'
  | 'tap-water-mug'
  | 'smartphone-copper';

export type CapstoneTimescaleId = 'cosmic-geo' | 'bio-agri' | 'hist-ind';

export interface CapstoneEvidenceOption {
  id: string;
  timescale: CapstoneTimescaleId;
  claim: string;
  evidenceRecord: string;
  datingMethod: string;
  isValidForObject: boolean;
  mismatchFeedback?: string;
}

export interface CapstoneGapOption {
  id: string;
  gapStatement: string;
  whatWouldResolveIt: string;
  isHonestGap: boolean;
  feedback: string;
}

export interface CapstoneObjectSpec {
  id: CapstoneObjectId;
  title: string;
  subtitle: string;
  specimenLabel: string;
  evidenceOptions: CapstoneEvidenceOption[];
  gapOptions: CapstoneGapOption[];
}

export const CAPSTONE_OBJECTS: CapstoneObjectSpec[] = [
  {
    id: 'sourdough-bread',
    title: 'A Loaf of Sourdough Bread',
    subtitle: 'Trace carbon atoms, domesticated wheat & yeast, and industrial milling/trade in your breakfast.',
    specimenLabel: 'Everyday Object · Kitchen Table',
    evidenceOptions: [
      {
        id: 'bread-cosmic',
        timescale: 'cosmic-geo',
        claim: 'Carbon, oxygen, and phosphorus in the flour were forged in ancient stars and concentrated in Earth’s crust before 4.54 Gyr ago.',
        evidenceRecord: 'Stellar absorption spectra & meteorite isotope abundances (triple-alpha carbon synthesis).',
        datingMethod: 'Uranium–lead meteorite dating (4.567 Gyr ago) & stellar nucleosynthesis models',
        isValidForObject: true,
      },
      {
        id: 'bread-bio',
        timescale: 'bio-agri',
        claim: 'Bread wheat (Triticum aestivum) descends from Fertile Crescent emmer domestication (~11.5–9 kyr ago) plus natural hybridization with goatgrass.',
        evidenceRecord: 'Non-shattering charred rachis scars from Southwest Asian archaeological sites + wheat genome sequencing.',
        datingMethod: 'Radiocarbon (¹⁴C) dating on charred wheat chaff',
        isValidForObject: true,
      },
      {
        id: 'bread-hist',
        timescale: 'hist-ind',
        claim: 'Modern flour yields rely on 20th-century Haber–Bosch synthetic nitrogen fertilizer and roller-milling rail/shipping networks.',
        evidenceRecord: 'UN Food and Agriculture Organization fertilizer ledgers, soil nitrogen isotope (δ¹⁵N) shifts, and regional grain-elevator shipping archives.',
        datingMethod: '20th-century documentary industrial records & nitrogen isotope (δ¹⁵N) series',
        isValidForObject: true,
      },
      {
        id: 'bread-distractor',
        timescale: 'bio-agri',
        claim: 'Wheat was first domesticated in North America ~2,000 years ago from wild prairie maize.',
        evidenceRecord: 'No botanical or genetic evidence supports this—maize and wheat belong to different grass tribes domesticated on different continents.',
        datingMethod: 'Contradicted by archaeobotany & genomics',
        isValidForObject: false,
        mismatchFeedback: 'Check the botanical geography! Bread wheat originated in Southwest Asia (~11.5–9 kyr ago), whereas maize was domesticated from teosinte in Mesoamerica.',
      },
    ],
    gapOptions: [
      {
        id: 'bread-gap-valid',
        gapStatement: 'Which exact fields and harvest year grew the blended wheat grains inside this unlabeled supermarket loaf.',
        whatWouldResolveIt: 'Lot-level mill traceability invoices combined with strontium/oxygen (⁸⁷Sr/⁸⁶Sr, δ¹⁸O) geographic isotope fingerprinting of the flour.',
        isHonestGap: true,
        feedback: 'Honest, sharp boundary! Commodity grain elevators blend harvests from dozens of farms, so you cannot prove field-level origin from the loaf alone without mill records or isotope testing.',
      },
      {
        id: 'bread-gap-invalid',
        gapStatement: 'Whether wheat is a plant or a mineral.',
        whatWouldResolveIt: 'Direct observation already establishes wheat is biological.',
        isHonestGap: false,
        feedback: 'Pick a genuine open evidentiary gap—something your current evidence truly cannot establish yet, not a basic fact already settled by inspection.',
      },
    ],
  },
  {
    id: 'limestone-step',
    title: 'A Limestone City Step',
    subtitle: 'Unite stellar calcium, an ancient Paleozoic reef sea, and 19th-century rail-connected quarrying.',
    specimenLabel: 'Everyday Object · Civic Entrance',
    evidenceOptions: [
      {
        id: 'step-cosmic',
        timescale: 'cosmic-geo',
        claim: 'Calcium and carbon in CaCO₃ were forged inside massive stars and supernovae, then cycled through Earth’s carbonate–silicate weathering loop.',
        evidenceRecord: 'Supernova remnant X-ray spectra (Ca, O, C lines) & crustal geochemical budgets.',
        datingMethod: 'Radiometric uranium–lead age of Solar System solids (4.567 Gyr ago)',
        isValidForObject: true,
      },
      {
        id: 'step-bio',
        timescale: 'bio-agri',
        claim: 'Marine crinoids, bryozoans, and brachiopods built calcite skeletons in a warm shallow Mississippian sea (~335 Myr ago) before burial and cementation.',
        evidenceRecord: 'Fossilized crinoid stem rings, ribbed shells, and ooids embedded in Salem Limestone.',
        datingMethod: 'Index-fossil biostratigraphy tied to uranium–lead dated Carboniferous volcanic ash',
        isValidForObject: true,
      },
      {
        id: 'step-hist',
        timescale: 'hist-ind',
        claim: 'Industrial steam channeling machines quarried the stone in Bedford, Indiana, and railroads delivered it to build 1880s civic steps far inland.',
        evidenceRecord: 'State Capitol Commission quarry contracts, railroad waybills, and 1887 construction photographs.',
        datingMethod: 'Dated 19th-century municipal & railroad archival ledgers',
        isValidForObject: true,
      },
      {
        id: 'step-distractor',
        timescale: 'hist-ind',
        claim: 'The fossils prove the city street itself sat beneath an ocean 500 years ago.',
        evidenceRecord: 'Confuses where the stone formed with how cut masonry reached the building.',
        datingMethod: 'Refuted by local Piedmont bedrock map & quarry ledgers',
        isValidForObject: false,
        mismatchFeedback: 'Remember Model Lesson BH3.2! Fossils in cut masonry tell you where the ROCK formed—not where the building’s city stood.',
      },
    ],
    gapOptions: [
      {
        id: 'step-gap-valid',
        gapStatement: 'Which exact quarry bench and individual mason cut this specific slab (without an incised quarry mark).',
        whatWouldResolveIt: 'Micro-facies petrographic matching against archived quarry-bench samples plus original contractor tally sheets.',
        isHonestGap: true,
        feedback: 'Well-framed boundary! While regional formation (Salem Limestone) and building contract are documented, tracing a single unmarked slab to a specific bench or worker requires finer archival/petrographic matching.',
      },
      {
        id: 'step-gap-invalid',
        gapStatement: 'Whether crinoids lived on land or in saltwater.',
        whatWouldResolveIt: 'All known fossil and living echinoderms are strictly marine.',
        isHonestGap: false,
        feedback: 'Marine habitat for crinoids is already well-established across paleontology. Choose a link that genuinely remains unproven from current evidence.',
      },
    ],
  },
  {
    id: 'tap-water-mug',
    title: 'A Ceramic Mug of Tap Water',
    subtitle: 'Connect primordial Big Bang hydrogen, 4.4-billion-year-old oceans, clay weathering, and municipal pipes.',
    specimenLabel: 'Everyday Object · Morning Kitchen',
    evidenceOptions: [
      {
        id: 'water-cosmic',
        timescale: 'cosmic-geo',
        claim: 'Hydrogen nuclei (¹H) in every H₂O molecule date back to Big Bang Nucleosynthesis (~3 min after the Big Bang), while oxygen came from massive stars.',
        evidenceRecord: 'Primordial deuterium/helium abundances (Cosmic Microwave Background + quasar light) & oxygen emission in stellar nebulae.',
        datingMethod: 'Planck 2018 Cosmic Microwave Background age (13.787 ± 0.020 Gyr)',
        isValidForObject: true,
      },
      {
        id: 'water-bio',
        timescale: 'bio-agri',
        claim: 'Liquid water has weathered continental rock into clay minerals since at least 4.40 Gyr ago and sustained Earth’s biosphere.',
        evidenceRecord: 'Elevated oxygen isotope ratios (δ¹⁸O) in 4.404 Gyr old Jack Hills zircons & sedimentary clay strata across geological epochs.',
        datingMethod: 'Uranium–lead zircon dating & oxygen isotope geochemistry',
        isValidForObject: true,
      },
      {
        id: 'water-hist',
        timescale: 'hist-ind',
        claim: 'Pressurized chlorinated tap water and kiln-fired stoneware reflect 19th–20th-century urban public-health engineering and global ceramics traditions.',
        evidenceRecord: 'Municipal waterworks archives, epidemiological cholera records (John Snow 1854), and ceramic kiln archaeology.',
        datingMethod: 'Historical municipal records & archaeological stratigraphy',
        isValidForObject: true,
      },
      {
        id: 'water-distractor',
        timescale: 'cosmic-geo',
        claim: 'Both hydrogen and oxygen in tap water were created inside Earth’s volcanic mantle last century.',
        evidenceRecord: 'Volcanoes outgas pre-existing volatiles; they cannot perform nuclear fusion to create elements.',
        datingMethod: 'Contradicted by nuclear astrophysics',
        isValidForObject: false,
        mismatchFeedback: 'Volcanoes recycle water from Earth’s interior, but the atomic nuclei (H from Big Bang, O from stars) are billions of years older than Earth.',
      },
    ],
    gapOptions: [
      {
        id: 'water-gap-valid',
        gapStatement: 'What exact percentage of Earth’s ocean water arrived via carbonaceous asteroids versus local solar-nebula minerals.',
        whatWouldResolveIt: 'Larger deuterium-to-hydrogen (D/H) and nitrogen (¹⁵N/¹⁴N) isotopic datasets from asteroid sample-return missions (Ryugu, Bennu) and comets.',
        isHonestGap: true,
        feedback: 'Spot-on scientific honesty! Even planetary scientists actively refine the exact asteroid-vs-nebular water budget using Ryugu and Bennu sample returns.',
      },
      {
        id: 'water-gap-invalid',
        gapStatement: 'Whether water molecules contain hydrogen and oxygen.',
        whatWouldResolveIt: 'Electrolysis directly proves H₂O composition.',
        isHonestGap: false,
        feedback: 'Water’s H₂O composition is directly testable in any lab. Identify a link in the deep or local history that genuinely remains unresolved.',
      },
    ],
  },
  {
    id: 'smartphone-copper',
    title: 'Copper Wire & Glass in a Smartphone',
    subtitle: 'Follow stellar copper & silicon, ancient hydrothermal ores, and global electrical/information networks.',
    specimenLabel: 'Everyday Object · Pocket Device',
    evidenceOptions: [
      {
        id: 'phone-cosmic',
        timescale: 'cosmic-geo',
        claim: 'Silicon and copper formed inside massive stars and supernovae, then concentrated into Earth’s crust via hydrothermal fluids and subduction zones.',
        evidenceRecord: 'Supernova nucleosynthesis yields & porphyry copper ore vein petrology along plate boundaries.',
        datingMethod: 'Rhenium–osmium ore-vein dating (tens of Myr ago) & 4.567 Gyr old meteorites',
        isValidForObject: true,
      },
      {
        id: 'phone-bio',
        timescale: 'bio-agri',
        claim: 'Silica sand for glass and fossil hydrocarbons for plastics/power depend on hundreds of millions of years of biological and sedimentary cycles.',
        evidenceRecord: 'Carboniferous/Mesozoic marine microfossil kerogen chemistry & quartz-sand sedimentary provenance.',
        datingMethod: 'Biostratigraphy + carbon-13 isotope (δ¹³C) organic carbon signatures',
        isValidForObject: true,
      },
      {
        id: 'phone-hist',
        timescale: 'hist-ind',
        claim: 'Copper smelting (from ~7,000 yr ago), 19th-century electromagnetism, and 20th-century planar silicon lithography converged through cumulative global trade.',
        evidenceRecord: 'Chalcolithic smelting crucibles, Bell Labs 1947 transistor archives, and modern semiconductor supply ledgers.',
        datingMethod: 'Archaeometallurgy (¹⁴C charcoal in slag) & modern historical patents',
        isValidForObject: true,
      },
      {
        id: 'phone-distractor',
        timescale: 'cosmic-geo',
        claim: 'Copper atoms were forged in the first three minutes of the Big Bang alongside hydrogen.',
        evidenceRecord: 'Big Bang Nucleosynthesis stopped at mass-7 (H, He, trace Li); no copper existed until stars lived and died.',
        datingMethod: 'Contradicted by Big Bang Nucleosynthesis physics & Cosmic Microwave Background measurements',
        isValidForObject: false,
        mismatchFeedback: 'Remember Unit 2: the Big Bang could not bridge mass-5 and mass-8! Copper (atomic number 29) required massive stars and supernovae.',
      },
    ],
    gapOptions: [
      {
        id: 'phone-gap-valid',
        gapStatement: 'Which specific mine and smelter supplied the recycled and newly mined copper blended into this individual phone’s circuit board.',
        whatWouldResolveIt: 'Audited supply-chain chain-of-custody records paired with lead-isotope ore-body tracing (still blurred when scrap copper is remelted).',
        isHonestGap: true,
        feedback: 'Excellent real-world boundary! Global metal recycling melts copper from many mines together, erasing single-mine provenance unless tracked by lot.',
      },
      {
        id: 'phone-gap-invalid',
        gapStatement: 'Whether smartphones use electrical circuits.',
        whatWouldResolveIt: 'Directly observable in hardware teardown.',
        isHonestGap: false,
        feedback: 'Choose a genuine provenance or deep-time uncertainty that current evidence cannot settle without further investigation.',
      },
    ],
  },
];

export interface CapstoneEvaluationResult {
  hasThreeTimescales: boolean;
  allSelectedValid: boolean;
  hasHonestGap: boolean;
  isComplete: boolean;
  coveredTimescales: CapstoneTimescaleId[];
  feedback: string[];
}

export function evaluateCapstoneHistory(
  objectId: CapstoneObjectId,
  selectedEvidenceIds: string[],
  selectedGapId: string | null
): CapstoneEvaluationResult {
  const spec = CAPSTONE_OBJECTS.find((o) => o.id === objectId) ?? CAPSTONE_OBJECTS[0];
  const selectedOpts = spec.evidenceOptions.filter((opt) => selectedEvidenceIds.includes(opt.id));
  const invalidOpts = selectedOpts.filter((opt) => !opt.isValidForObject);
  const validOpts = selectedOpts.filter((opt) => opt.isValidForObject);

  const coveredSet = new Set<CapstoneTimescaleId>(validOpts.map((o) => o.timescale));
  const coveredTimescales = Array.from(coveredSet);
  const hasThreeTimescales = coveredTimescales.length >= 3;
  const allSelectedValid = invalidOpts.length === 0 && validOpts.length >= 3;

  const gapOpt = spec.gapOptions.find((g) => g.id === selectedGapId) ?? null;
  const hasHonestGap = Boolean(gapOpt?.isHonestGap);

  const feedback: string[] = [];
  for (const inv of invalidOpts) {
    feedback.push(inv.mismatchFeedback ?? `“${inv.claim}” is not supported by the evidence for this object.`);
  }
  if (!hasThreeTimescales) {
    feedback.push(
      `Select valid evidence-backed links across all 3 timescales (Cosmic/Geological, Biological/Agricultural, and Historical/Industrial) — currently ${coveredTimescales.length}/3 covered.`
    );
  }
  if (!gapOpt) {
    feedback.push('Identify one honest link you still cannot establish without further lab or archival evidence.');
  } else if (!gapOpt.isHonestGap) {
    feedback.push(gapOpt.feedback);
  } else {
    feedback.push(gapOpt.feedback);
  }

  const isComplete = hasThreeTimescales && allSelectedValid && hasHonestGap;
  if (isComplete) {
    feedback.unshift(
      `Complete 3-timescale evidence-backed history built for “${spec.title}” — including an explicit boundary on what remains unproven.`
    );
  }

  return {
    hasThreeTimescales,
    allSelectedValid,
    hasHonestGap,
    isComplete,
    coveredTimescales,
    feedback,
  };
}
