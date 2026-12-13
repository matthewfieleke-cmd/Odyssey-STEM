/**
 * Real 60-Constellation IAU Astronomical Star Catalog for Odyssey's 3D Interdisciplinary
 * Connections Night Sky.
 *
 * Maps every one of Odyssey's 60 curriculum subtopics 1-to-1 onto a real IAU constellation
 * positioned in its authentic Right Ascension / Declination sky neighborhood and grouped
 * into 8 contiguous real-sky discipline regions around the 360° celestial sphere.
 *
 * Pure TypeScript module (zero DOM / WebGL imports) so all celestial coordinates, spectral
 * temperatures, apparent magnitudes, and stick-figure asterism topologies are unit-testable.
 */

import type { SubjectId } from '../types/curriculum';
import type { Vec3 } from './spatialRoomMath';

export type HarvardSpectralClass = 'O' | 'B' | 'A' | 'F' | 'G' | 'K' | 'M';

/**
 * Subtle, naked-eye authentic Harvard stellar color temperatures:
 *   O / B : crisp hot blue-white (Rigel, Spica, Naos, Alnilam)
 *   A / F : pure starlight ivory-white (Sirius, Vega, Deneb, Altair, Procyon)
 *   G     : warm solar cream (Capella, Sadalsuud)
 *   K     : warm golden-amber (Arcturus, Aldebaran, Pollux, Dubhe)
 *   M     : soft coral-gold supergiant warmth (Betelgeuse, Antares, Gacrux)
 */
export const HARVARD_SPECTRAL_HEX: Record<HarvardSpectralClass, string> = {
  O: '#C6E0FF',
  B: '#D6EAFF',
  A: '#F5F9FF',
  F: '#FFFDF5',
  G: '#FFF1CF',
  K: '#FFD99E',
  M: '#FFBE92',
};

export interface RealPrincipalStarSpec {
  /** Bayer or Flamsteed designation (e.g. "α Ori", "η Tau"). */
  bayer: string;
  /** Proper IAU or classical star name (empty string if designated solely by Bayer/Flamsteed). */
  properName: string;
  /**
   * Normalized 2D local tangent-plane coordinates in [-1, +1]^2 (x = screen right / celestial West,
   * y = screen up / celestial North when facing the constellation from the center (0, 0, 0)).
   * Ordered along a continuous traversal of the constellation so sequential forward scroll
   * glides naturally from star to star.
   */
  nx: number;
  ny: number;
  /** Apparent visual magnitude (lower = brighter; Sirius is -1.46, faintest principal stars ~4.2). */
  mag: number;
  /** Harvard spectral classification determining subtle natural stellar color temperature. */
  spectral: HarvardSpectralClass;
}

export interface RealConstellationSpec {
  subtopicId: string;
  subjectId: SubjectId;
  /** Official IAU Latin constellation name (e.g. "Orion", "Cassiopeia", "Ursa Major"). */
  constellationName: string;
  /** Official 3-letter IAU abbreviation (e.g. "Ori", "Cas", "UMa"). */
  abbrev: string;
  /** Evocative classical English epithet (e.g. "The Hunter", "The Queen"). */
  englishTitle: string;
  /** Central Right Ascension in hours [0 .. 24). */
  raHours: number;
  /** Central Declination in degrees [-75 .. +75]. */
  decDeg: number;
  /** Ordered principal stars (at least as many as the subtopic's lesson count 5..9). */
  stars: RealPrincipalStarSpec[];
  /** Authentic astronomical stick-figure line segments (0-based indices into `stars`). */
  asterismEdges: Array<[number, number]>;
}

/**
 * Reference Right Ascension (hours) aligned with camera forward (-Z) at yaw = 0, pitch = 0.
 * Aimed at the spacious western edge of the Winter Hunter region (~4.85h, between Orion and Taurus)
 * so the initial view from (0, 0, 0) frames 2–3 recognizable constellations calmly ahead
 * with generous dark velvet sky around them.
 */
export const INITIAL_SKY_CENTER_RA_HOURS = 4.92;
export const INITIAL_SKY_CENTER_DEC_DEG = 5.0;

/**
 * Converts astronomical Right Ascension (hours, 0..24) and Declination (degrees, -90..+90)
 * into a right-handed Three.js unit direction vector from the center `(0, 0, 0)` of the
 * celestial sphere:
 *   • Looking forward along -Z (`yaw = 0, pitch = 0`) faces `INITIAL_SKY_CENTER_RA_HOURS`.
 *   • Celestial North (`+Dec`) maps to `+Y`.
 *   • Decreasing RA (West, e.g. Taurus relative to Orion) maps to `+X` (screen right), and
 *     increasing RA (East, e.g. Gemini / Canis Major relative to Orion) maps to `-X` (screen left),
 *     faithfully matching the real inside-out northern/equatorial night sky!
 */
export function raDecToCelestialUnitVec3(raHours: number, decDeg: number): Vec3 {
  const deltaRaRad = ((raHours - INITIAL_SKY_CENTER_RA_HOURS) * Math.PI) / 12;
  // Gentle polar compression keeps high-declination constellations (Ursa Minor, Crux)
  // comfortably inspectable within ±64° pitch without zenith gimbal lock.
  const effectiveDecDeg = Math.max(-63, Math.min(63, decDeg * 0.86));
  const decRad = (effectiveDecDeg * Math.PI) / 180;
  const cosDec = Math.cos(decRad);

  const x = -Math.sin(deltaRaRad) * cosDec;
  const y = Math.sin(decRad);
  const z = -Math.cos(deltaRaRad) * cosDec;
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

/**
 * Formats a concise, quiet astronomical star subtitle for 3D lesson cards
 * (e.g. "α Ori · Betelgeuse" or "13 Mon").
 */
export function formatRealStarSubtitle(star: Pick<RealPrincipalStarSpec, 'bayer' | 'properName'>): string {
  return star.properName ? `${star.bayer} · ${star.properName}` : star.bayer;
}

/**
 * Converts apparent visual magnitude [-1.5 .. +4.5] into a realistic perceptual star point size
 * multiplier [0.68 .. 2.35] so 1st-magnitude beacons (Sirius, Canopus, Vega, Rigel, Betelgeuse)
 * shine unmistakably brighter than 3rd/4th-magnitude stars.
 */
export function magnitudeToStarSizeScale(mag: number): number {
  const clamped = Math.max(-1.6, Math.min(4.6, mag));
  // Pogson's astronomical magnitude scale softened for crisp screen dynamic range
  const flux = Math.pow(10, -0.145 * (clamped - 2.1));
  return Number(Math.max(0.68, Math.min(2.38, 0.56 + flux * 0.56)).toFixed(3));
}

export const REAL_CONSTELLATIONS_CATALOG: readonly RealConstellationSpec[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // 1. PHYSICS (7) — Winter Hunter & Equatorial Hexagon (RA 4.3h – 7.7h)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'phys-m5',
    subjectId: 'physics',
    constellationName: 'Orion',
    abbrev: 'Ori',
    englishTitle: 'The Hunter',
    raHours: 5.58,
    decDeg: 3.5,
    stars: [
      { bayer: 'λ Ori', properName: 'Meissa', nx: 0.03, ny: 0.96, mag: 3.39, spectral: 'O' },
      { bayer: 'α Ori', properName: 'Betelgeuse', nx: -0.60, ny: 0.72, mag: 0.42, spectral: 'M' },
      { bayer: 'γ Ori', properName: 'Bellatrix', nx: 0.58, ny: 0.64, mag: 1.64, spectral: 'B' },
      { bayer: 'δ Ori', properName: 'Mintaka', nx: 0.36, ny: 0.09, mag: 2.23, spectral: 'O' },
      { bayer: 'ε Ori', properName: 'Alnilam', nx: 0.0, ny: 0.0, mag: 1.69, spectral: 'B' },
      { bayer: 'ζ Ori', properName: 'Alnitak', nx: -0.36, ny: -0.09, mag: 1.77, spectral: 'O' },
      { bayer: 'ι Ori', properName: 'Hatysa', nx: -0.06, ny: -0.44, mag: 2.77, spectral: 'O' },
      { bayer: 'κ Ori', properName: 'Saiph', nx: -0.52, ny: -0.86, mag: 2.09, spectral: 'B' },
      { bayer: 'β Ori', properName: 'Rigel', nx: 0.64, ny: -0.80, mag: 0.13, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [1, 5],
      [3, 4],
      [4, 5],
      [4, 6],
      [5, 7],
      [3, 8],
      [7, 8],
    ],
  },
  {
    subtopicId: 'phys-m2',
    subjectId: 'physics',
    constellationName: 'Taurus',
    abbrev: 'Tau',
    englishTitle: 'The Bull',
    raHours: 4.42,
    decDeg: 18.5,
    stars: [
      { bayer: 'η Tau', properName: 'Alcyone', nx: 0.88, ny: 0.54, mag: 2.87, spectral: 'B' },
      { bayer: 'ε Tau', properName: 'Ain', nx: 0.24, ny: 0.26, mag: 3.53, spectral: 'K' },
      { bayer: 'γ Tau', properName: 'Prima Hyadum', nx: 0.32, ny: -0.16, mag: 3.65, spectral: 'K' },
      { bayer: 'θ² Tau', properName: 'Chamukuy', nx: 0.02, ny: -0.28, mag: 3.40, spectral: 'A' },
      { bayer: 'α Tau', properName: 'Aldebaran', nx: -0.14, ny: 0.04, mag: 0.86, spectral: 'K' },
      { bayer: 'λ Tau', properName: 'Elthor', nx: 0.62, ny: -0.56, mag: 3.47, spectral: 'B' },
      { bayer: 'β Tau', properName: 'Elnath', nx: -0.78, ny: 0.78, mag: 1.65, spectral: 'B' },
      { bayer: 'ζ Tau', properName: 'Tianguan', nx: -0.88, ny: 0.14, mag: 3.01, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [1, 6],
      [4, 7],
    ],
  },
  {
    subtopicId: 'phys-m1',
    subjectId: 'physics',
    constellationName: 'Gemini',
    abbrev: 'Gem',
    englishTitle: 'The Twins',
    raHours: 7.12,
    decDeg: 22.5,
    stars: [
      { bayer: 'α Gem', properName: 'Castor', nx: 0.34, ny: 0.86, mag: 1.58, spectral: 'A' },
      { bayer: 'β Gem', properName: 'Pollux', nx: -0.34, ny: 0.72, mag: 1.14, spectral: 'K' },
      { bayer: 'τ Gem', properName: '', nx: 0.42, ny: 0.38, mag: 4.41, spectral: 'K' },
      { bayer: 'υ Gem', properName: '', nx: -0.24, ny: 0.28, mag: 4.06, spectral: 'M' },
      { bayer: 'ε Gem', properName: 'Mebsuta', nx: 0.56, ny: -0.14, mag: 3.06, spectral: 'G' },
      { bayer: 'δ Gem', properName: 'Wasat', nx: -0.20, ny: -0.22, mag: 3.53, spectral: 'F' },
      { bayer: 'μ Gem', properName: 'Tejat', nx: 0.74, ny: -0.68, mag: 2.87, spectral: 'M' },
      { bayer: 'γ Gem', properName: 'Alhena', nx: -0.32, ny: -0.82, mag: 1.93, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [2, 4],
      [4, 6],
      [1, 3],
      [3, 5],
      [5, 7],
    ],
  },
  {
    subtopicId: 'phys-m6',
    subjectId: 'physics',
    constellationName: 'Canis Major',
    abbrev: 'CMa',
    englishTitle: 'The Great Dog',
    raHours: 6.84,
    decDeg: -22.0,
    stars: [
      { bayer: 'θ CMa', properName: '', nx: -0.22, ny: 0.88, mag: 4.08, spectral: 'K' },
      { bayer: 'γ CMa', properName: 'Muliphein', nx: -0.44, ny: 0.52, mag: 4.12, spectral: 'B' },
      { bayer: 'α CMa', properName: 'Sirius', nx: 0.08, ny: 0.56, mag: -1.46, spectral: 'A' },
      { bayer: 'β CMa', properName: 'Mirzam', nx: 0.68, ny: 0.38, mag: 1.98, spectral: 'B' },
      { bayer: 'ο² CMa', properName: 'Thanih', nx: -0.14, ny: 0.06, mag: 3.02, spectral: 'B' },
      { bayer: 'σ CMa', properName: 'Unurgunite', nx: 0.28, ny: -0.26, mag: 3.47, spectral: 'K' },
      { bayer: 'δ CMa', properName: 'Wezen', nx: -0.24, ny: -0.38, mag: 1.83, spectral: 'F' },
      { bayer: 'ε CMa', properName: 'Adhara', nx: 0.16, ny: -0.78, mag: 1.50, spectral: 'B' },
      { bayer: 'η CMa', properName: 'Aludra', nx: -0.58, ny: -0.82, mag: 2.45, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 6],
      [6, 5],
      [5, 7],
      [6, 7],
      [6, 8],
    ],
  },
  {
    subtopicId: 'phys-m7',
    subjectId: 'physics',
    constellationName: 'Canis Minor',
    abbrev: 'CMi',
    englishTitle: 'The Little Dog',
    raHours: 7.72,
    decDeg: 6.5,
    stars: [
      { bayer: 'γ CMi', properName: '', nx: 0.52, ny: 0.72, mag: 4.33, spectral: 'K' },
      { bayer: 'β CMi', properName: 'Gomeisa', nx: 0.34, ny: 0.28, mag: 2.89, spectral: 'B' },
      { bayer: 'ε CMi', properName: '', nx: -0.06, ny: 0.08, mag: 4.99, spectral: 'G' },
      { bayer: 'α CMi', properName: 'Procyon', nx: -0.44, ny: -0.34, mag: 0.34, spectral: 'F' },
      { bayer: 'η CMi', properName: '', nx: -0.72, ny: -0.76, mag: 5.24, spectral: 'F' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    subtopicId: 'phys-m3',
    subjectId: 'physics',
    constellationName: 'Lepus',
    abbrev: 'Lep',
    englishTitle: 'The Hare',
    raHours: 5.45,
    decDeg: -21.5,
    stars: [
      { bayer: 'κ Lep', properName: '', nx: 0.72, ny: 0.78, mag: 4.36, spectral: 'B' },
      { bayer: 'μ Lep', properName: '', nx: 0.36, ny: 0.56, mag: 3.29, spectral: 'B' },
      { bayer: 'ζ Lep', properName: '', nx: -0.46, ny: 0.62, mag: 3.55, spectral: 'A' },
      { bayer: 'α Lep', properName: 'Arneb', nx: -0.10, ny: 0.22, mag: 2.58, spectral: 'F' },
      { bayer: 'ε Lep', properName: '', nx: 0.76, ny: -0.26, mag: 3.19, spectral: 'K' },
      { bayer: 'β Lep', properName: 'Nihal', nx: 0.14, ny: -0.34, mag: 2.84, spectral: 'G' },
      { bayer: 'δ Lep', properName: '', nx: -0.62, ny: -0.30, mag: 3.76, spectral: 'K' },
      { bayer: 'γ Lep', properName: '', nx: -0.40, ny: -0.78, mag: 3.59, spectral: 'F' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 3],
      [2, 3],
      [1, 4],
      [4, 5],
      [3, 5],
      [3, 6],
      [6, 7],
      [5, 7],
    ],
  },
  {
    subtopicId: 'phys-m4',
    subjectId: 'physics',
    constellationName: 'Monoceros',
    abbrev: 'Mon',
    englishTitle: 'The Unicorn',
    raHours: 6.72,
    decDeg: -3.5,
    stars: [
      { bayer: '15 Mon', properName: 'Plaskett', nx: -0.10, ny: 0.86, mag: 4.66, spectral: 'O' },
      { bayer: '13 Mon', properName: '', nx: 0.26, ny: 0.54, mag: 4.47, spectral: 'A' },
      { bayer: 'ε Mon', properName: '', nx: 0.70, ny: 0.34, mag: 4.39, spectral: 'A' },
      { bayer: '18 Mon', properName: '', nx: 0.14, ny: 0.12, mag: 4.48, spectral: 'K' },
      { bayer: 'δ Mon', properName: '', nx: -0.36, ny: 0.04, mag: 4.15, spectral: 'A' },
      { bayer: 'β Mon', properName: 'Cerastes', nx: 0.62, ny: -0.38, mag: 3.76, spectral: 'B' },
      { bayer: 'γ Mon', properName: '', nx: 0.18, ny: -0.44, mag: 3.98, spectral: 'K' },
      { bayer: 'ζ Mon', properName: '', nx: -0.78, ny: -0.22, mag: 4.36, spectral: 'G' },
      { bayer: 'α Mon', properName: 'Lucida', nx: -0.58, ny: -0.76, mag: 3.94, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [2, 5],
      [5, 6],
      [3, 6],
      [4, 7],
      [4, 8],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. MATHEMATICS (9) — Northern Royal & Geometric Sky (RA 22.4h – 5.8h North)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'math-m1',
    subjectId: 'math',
    constellationName: 'Cassiopeia',
    abbrev: 'Cas',
    englishTitle: 'The Queen',
    raHours: 1.05,
    decDeg: 58.0,
    stars: [
      { bayer: 'β Cas', properName: 'Caph', nx: 0.84, ny: 0.42, mag: 2.28, spectral: 'F' },
      { bayer: 'α Cas', properName: 'Schedar', nx: 0.42, ny: -0.36, mag: 2.24, spectral: 'K' },
      { bayer: 'η Cas', properName: 'Achird', nx: 0.18, ny: -0.04, mag: 3.46, spectral: 'G' },
      { bayer: 'γ Cas', properName: 'Navi', nx: -0.02, ny: 0.40, mag: 2.15, spectral: 'B' },
      { bayer: 'δ Cas', properName: 'Ruchbah', nx: -0.44, ny: -0.38, mag: 2.68, spectral: 'A' },
      { bayer: 'ε Cas', properName: 'Segin', nx: -0.84, ny: 0.36, mag: 3.35, spectral: 'B' },
      { bayer: 'ι Cas', properName: '', nx: -0.72, ny: 0.78, mag: 4.52, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'math-m2',
    subjectId: 'math',
    constellationName: 'Andromeda',
    abbrev: 'And',
    englishTitle: 'The Chained Princess',
    raHours: 0.95,
    decDeg: 38.0,
    stars: [
      { bayer: 'α And', properName: 'Alpheratz', nx: 0.82, ny: -0.58, mag: 2.07, spectral: 'B' },
      { bayer: 'π And', properName: '', nx: 0.46, ny: -0.14, mag: 4.34, spectral: 'B' },
      { bayer: 'δ And', properName: 'Sadiradra', nx: 0.38, ny: -0.46, mag: 3.27, spectral: 'K' },
      { bayer: 'μ And', properName: '', nx: 0.08, ny: 0.28, mag: 3.86, spectral: 'A' },
      { bayer: 'β And', properName: 'Mirach', nx: -0.04, ny: -0.14, mag: 2.07, spectral: 'M' },
      { bayer: 'ν And', properName: '', nx: 0.16, ny: 0.68, mag: 4.53, spectral: 'B' },
      { bayer: '51 And', properName: 'Nembus', nx: -0.42, ny: 0.58, mag: 3.59, spectral: 'K' },
      { bayer: 'γ And', properName: 'Almach', nx: -0.78, ny: 0.32, mag: 2.10, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 2],
      [0, 1],
      [2, 4],
      [1, 3],
      [4, 3],
      [3, 5],
      [3, 6],
      [4, 7],
    ],
  },
  {
    subtopicId: 'math-m3',
    subjectId: 'math',
    constellationName: 'Pegasus',
    abbrev: 'Peg',
    englishTitle: 'The Winged Horse',
    raHours: 22.85,
    decDeg: 21.0,
    stars: [
      { bayer: 'η Peg', properName: 'Matar', nx: 0.16, ny: 0.84, mag: 2.93, spectral: 'G' },
      { bayer: 'β Peg', properName: 'Scheat', nx: -0.22, ny: 0.46, mag: 2.44, spectral: 'M' },
      { bayer: 'γ Peg', properName: 'Algenib', nx: -0.82, ny: -0.12, mag: 2.83, spectral: 'B' },
      { bayer: 'α Peg', properName: 'Markab', nx: -0.16, ny: -0.24, mag: 2.49, spectral: 'B' },
      { bayer: 'μ Peg', properName: 'Sadalbari', nx: 0.20, ny: 0.22, mag: 3.51, spectral: 'G' },
      { bayer: 'ζ Peg', properName: 'Homam', nx: 0.22, ny: -0.52, mag: 3.41, spectral: 'B' },
      { bayer: 'θ Peg', properName: 'Biham', nx: 0.56, ny: -0.68, mag: 3.52, spectral: 'A' },
      { bayer: 'ε Peg', properName: 'Enif', nx: 0.86, ny: -0.32, mag: 2.38, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 3],
      [1, 4],
      [3, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'math-m4',
    subjectId: 'math',
    constellationName: 'Perseus',
    abbrev: 'Per',
    englishTitle: 'The Hero',
    raHours: 3.48,
    decDeg: 43.0,
    stars: [
      { bayer: 'η Per', properName: 'Miram', nx: 0.18, ny: 0.88, mag: 3.77, spectral: 'K' },
      { bayer: 'γ Per', properName: '', nx: 0.04, ny: 0.54, mag: 2.91, spectral: 'G' },
      { bayer: 'α Per', properName: 'Mirfak', nx: -0.10, ny: 0.20, mag: 1.79, spectral: 'F' },
      { bayer: 'β Per', properName: 'Algol', nx: 0.48, ny: -0.14, mag: 2.12, spectral: 'B' },
      { bayer: 'ρ Per', properName: 'Gorgonea', nx: 0.62, ny: -0.52, mag: 3.32, spectral: 'M' },
      { bayer: 'δ Per', properName: '', nx: -0.34, ny: -0.10, mag: 3.01, spectral: 'B' },
      { bayer: 'ε Per', properName: '', nx: -0.44, ny: -0.48, mag: 2.90, spectral: 'B' },
      { bayer: 'ζ Per', properName: 'Atik', nx: -0.24, ny: -0.86, mag: 2.84, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'math-m5',
    subjectId: 'math',
    constellationName: 'Cepheus',
    abbrev: 'Cep',
    englishTitle: 'The King',
    raHours: 22.15,
    decDeg: 64.0,
    stars: [
      { bayer: 'γ Cep', properName: 'Errai', nx: -0.14, ny: 0.88, mag: 3.21, spectral: 'K' },
      { bayer: 'β Cep', properName: 'Alfirk', nx: 0.44, ny: 0.34, mag: 3.23, spectral: 'B' },
      { bayer: 'ι Cep', properName: '', nx: -0.54, ny: 0.30, mag: 3.50, spectral: 'K' },
      { bayer: 'α Cep', properName: 'Alderamin', nx: 0.48, ny: -0.34, mag: 2.45, spectral: 'A' },
      { bayer: 'ζ Cep', properName: '', nx: -0.44, ny: -0.38, mag: 3.39, spectral: 'K' },
      { bayer: 'η Cep', properName: '', nx: 0.80, ny: -0.68, mag: 3.41, spectral: 'K' },
      { bayer: 'δ Cep', properName: 'Delta Cephei', nx: -0.12, ny: -0.78, mag: 3.75, spectral: 'F' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [3, 5],
      [4, 6],
    ],
  },
  {
    subtopicId: 'math-m6',
    subjectId: 'math',
    constellationName: 'Auriga',
    abbrev: 'Aur',
    englishTitle: 'The Charioteer',
    raHours: 5.75,
    decDeg: 41.0,
    stars: [
      { bayer: 'α Aur', properName: 'Capella', nx: 0.36, ny: 0.80, mag: 0.08, spectral: 'G' },
      { bayer: 'β Aur', properName: 'Menkalinan', nx: -0.56, ny: 0.68, mag: 1.90, spectral: 'A' },
      { bayer: 'ε Aur', properName: 'Almaaz', nx: 0.66, ny: 0.38, mag: 3.03, spectral: 'F' },
      { bayer: 'η Aur', properName: 'Haedus', nx: 0.72, ny: 0.02, mag: 3.18, spectral: 'B' },
      { bayer: 'θ Aur', properName: 'Mahasim', nx: -0.68, ny: -0.08, mag: 2.65, spectral: 'A' },
      { bayer: 'ι Aur', properName: 'Hassaleh', nx: 0.54, ny: -0.56, mag: 2.69, spectral: 'K' },
      { bayer: 'β Tau', properName: 'Elnath (shared)', nx: -0.18, ny: -0.82, mag: 1.65, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [0, 5],
      [1, 4],
      [4, 6],
      [5, 6],
    ],
  },
  {
    subtopicId: 'math-mc',
    subjectId: 'math',
    constellationName: 'Triangulum',
    abbrev: 'Tri',
    englishTitle: 'The Triangle',
    raHours: 2.12,
    decDeg: 32.0,
    stars: [
      { bayer: 'β Tri', properName: 'Deltotum', nx: -0.36, ny: 0.76, mag: 3.00, spectral: 'A' },
      { bayer: 'γ Tri', properName: '', nx: -0.78, ny: 0.30, mag: 4.03, spectral: 'A' },
      { bayer: 'δ Tri', properName: '', nx: -0.44, ny: 0.06, mag: 4.84, spectral: 'G' },
      { bayer: 'α Tri', properName: 'Mothallah', nx: 0.74, ny: -0.42, mag: 3.42, spectral: 'F' },
      { bayer: '6 Tri', properName: 'TZ Tri', nx: 0.24, ny: -0.78, mag: 4.94, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [0, 3],
      [1, 3],
      [3, 4],
    ],
  },
  {
    subtopicId: 'math-m7',
    subjectId: 'math',
    constellationName: 'Aries',
    abbrev: 'Ari',
    englishTitle: 'The Ram',
    raHours: 2.68,
    decDeg: 19.5,
    stars: [
      { bayer: '41 Ari', properName: 'Bharani', nx: -0.82, ny: 0.58, mag: 3.61, spectral: 'B' },
      { bayer: 'ε Ari', properName: '', nx: -0.48, ny: 0.20, mag: 4.63, spectral: 'A' },
      { bayer: 'δ Ari', properName: 'Botein', nx: -0.74, ny: -0.26, mag: 4.35, spectral: 'K' },
      { bayer: 'ζ Ari', properName: '', nx: -0.32, ny: -0.44, mag: 4.87, spectral: 'A' },
      { bayer: 'α Ari', properName: 'Hamal', nx: 0.24, ny: 0.36, mag: 2.01, spectral: 'K' },
      { bayer: 'λ Ari', properName: '', nx: 0.44, ny: 0.74, mag: 4.79, spectral: 'F' },
      { bayer: 'β Ari', properName: 'Sheratan', nx: 0.64, ny: 0.04, mag: 2.64, spectral: 'A' },
      { bayer: 'γ Ari', properName: 'Mesarthim', nx: 0.78, ny: -0.38, mag: 3.88, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [4, 5],
      [4, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'math-m8',
    subjectId: 'math',
    constellationName: 'Lacerta',
    abbrev: 'Lac',
    englishTitle: 'The Lizard',
    raHours: 22.48,
    decDeg: 44.5,
    stars: [
      { bayer: 'β Lac', properName: '', nx: 0.14, ny: 0.88, mag: 4.42, spectral: 'G' },
      { bayer: 'α Lac', properName: '', nx: -0.26, ny: 0.62, mag: 3.76, spectral: 'A' },
      { bayer: '4 Lac', properName: '', nx: 0.28, ny: 0.34, mag: 4.55, spectral: 'B' },
      { bayer: '5 Lac', properName: '', nx: -0.34, ny: 0.16, mag: 4.34, spectral: 'K' },
      { bayer: '2 Lac', properName: '', nx: 0.36, ny: -0.10, mag: 4.55, spectral: 'B' },
      { bayer: '6 Lac', properName: '', nx: -0.22, ny: -0.38, mag: 4.52, spectral: 'B' },
      { bayer: '11 Lac', properName: '', nx: -0.66, ny: -0.58, mag: 4.46, spectral: 'K' },
      { bayer: '1 Lac', properName: '', nx: 0.24, ny: -0.82, mag: 4.14, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [5, 7],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. ELECTRICAL ENGINEERING (6) — Summer Triangle & Harmonic Wave Sky (RA 18.6h – 21.1h)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'ee-m1',
    subjectId: 'ee',
    constellationName: 'Lyra',
    abbrev: 'Lyr',
    englishTitle: 'The Lyre',
    raHours: 18.88,
    decDeg: 36.5,
    stars: [
      { bayer: 'ε Lyr', properName: 'Double Double', nx: 0.08, ny: 0.88, mag: 3.90, spectral: 'A' },
      { bayer: 'α Lyr', properName: 'Vega', nx: 0.44, ny: 0.56, mag: 0.03, spectral: 'A' },
      { bayer: 'ζ Lyr', properName: '', nx: 0.14, ny: 0.22, mag: 4.34, spectral: 'A' },
      { bayer: 'δ² Lyr', properName: '', nx: -0.38, ny: 0.16, mag: 4.22, spectral: 'M' },
      { bayer: 'η Lyr', properName: 'Aladfar', nx: -0.80, ny: 0.38, mag: 4.40, spectral: 'B' },
      { bayer: 'β Lyr', properName: 'Sheliak', nx: 0.30, ny: -0.46, mag: 3.52, spectral: 'B' },
      { bayer: 'γ Lyr', properName: 'Sulafat', nx: -0.22, ny: -0.54, mag: 3.25, spectral: 'B' },
      { bayer: 'κ Lyr', properName: '', nx: 0.76, ny: -0.22, mag: 4.33, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 7],
      [2, 3],
      [3, 4],
      [2, 5],
      [3, 6],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ee-m2',
    subjectId: 'ee',
    constellationName: 'Cygnus',
    abbrev: 'Cyg',
    englishTitle: 'The Swan',
    raHours: 20.42,
    decDeg: 41.5,
    stars: [
      { bayer: 'α Cyg', properName: 'Deneb', nx: -0.24, ny: 0.86, mag: 1.25, spectral: 'A' },
      { bayer: 'ι Cyg', properName: '', nx: 0.64, ny: 0.72, mag: 3.77, spectral: 'A' },
      { bayer: 'δ Cyg', properName: 'Fawaris', nx: 0.46, ny: 0.34, mag: 2.87, spectral: 'B' },
      { bayer: 'γ Cyg', properName: 'Sadr', nx: -0.02, ny: 0.20, mag: 2.23, spectral: 'F' },
      { bayer: 'ε Cyg', properName: 'Gienah', nx: -0.52, ny: 0.04, mag: 2.48, spectral: 'K' },
      { bayer: 'ζ Cyg', properName: '', nx: -0.86, ny: -0.24, mag: 3.21, spectral: 'G' },
      { bayer: 'η Cyg', properName: '', nx: 0.22, ny: -0.32, mag: 3.89, spectral: 'K' },
      { bayer: 'β Cyg', properName: 'Albireo', nx: 0.50, ny: -0.84, mag: 3.05, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 3],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'ee-m3',
    subjectId: 'ee',
    constellationName: 'Aquila',
    abbrev: 'Aql',
    englishTitle: 'The Eagle',
    raHours: 19.65,
    decDeg: 6.5,
    stars: [
      { bayer: 'γ Aql', properName: 'Tarazed', nx: -0.08, ny: 0.84, mag: 2.72, spectral: 'K' },
      { bayer: 'α Aql', properName: 'Altair', nx: -0.18, ny: 0.48, mag: 0.76, spectral: 'A' },
      { bayer: 'β Aql', properName: 'Alshain', nx: -0.28, ny: 0.14, mag: 3.71, spectral: 'G' },
      { bayer: 'ζ Aql', properName: 'Okab', nx: 0.58, ny: 0.54, mag: 2.99, spectral: 'A' },
      { bayer: 'ε Aql', properName: 'Deneb el Okab', nx: 0.82, ny: 0.76, mag: 4.02, spectral: 'K' },
      { bayer: 'δ Aql', properName: '', nx: 0.14, ny: -0.10, mag: 3.36, spectral: 'F' },
      { bayer: 'θ Aql', properName: 'Tseen Foo', nx: -0.72, ny: -0.44, mag: 3.24, spectral: 'B' },
      { bayer: 'λ Aql', properName: 'Al Thalimain', nx: 0.48, ny: -0.78, mag: 3.43, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [3, 4],
      [3, 5],
      [1, 5],
      [5, 6],
      [5, 7],
    ],
  },
  {
    subtopicId: 'ee-m4',
    subjectId: 'ee',
    constellationName: 'Delphinus',
    abbrev: 'Del',
    englishTitle: 'The Dolphin',
    raHours: 20.82,
    decDeg: 14.5,
    stars: [
      { bayer: 'γ Del', properName: '', nx: -0.58, ny: 0.68, mag: 3.87, spectral: 'K' },
      { bayer: 'α Del', properName: 'Sualocin', nx: -0.12, ny: 0.74, mag: 3.77, spectral: 'B' },
      { bayer: 'δ Del', properName: '', nx: -0.48, ny: 0.24, mag: 4.43, spectral: 'A' },
      { bayer: 'β Del', properName: 'Rotanev', nx: -0.02, ny: 0.30, mag: 3.64, spectral: 'F' },
      { bayer: 'ζ Del', properName: '', nx: 0.34, ny: 0.18, mag: 4.66, spectral: 'A' },
      { bayer: 'η Del', properName: '', nx: 0.20, ny: -0.22, mag: 5.39, spectral: 'A' },
      { bayer: 'ε Del', properName: 'Aldulfin', nx: 0.44, ny: -0.64, mag: 4.03, spectral: 'B' },
      { bayer: 'κ Del', properName: '', nx: -0.04, ny: -0.82, mag: 5.07, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 3],
      [3, 4],
      [3, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'ee-m5',
    subjectId: 'ee',
    constellationName: 'Sagitta',
    abbrev: 'Sge',
    englishTitle: 'The Arrow',
    raHours: 19.42,
    decDeg: 18.5,
    stars: [
      { bayer: 'γ Sge', properName: '', nx: -0.82, ny: 0.34, mag: 3.51, spectral: 'M' },
      { bayer: 'η Sge', properName: '', nx: -0.62, ny: 0.72, mag: 5.09, spectral: 'K' },
      { bayer: 'ζ Sge', properName: '', nx: -0.28, ny: 0.18, mag: 5.01, spectral: 'A' },
      { bayer: 'δ Sge', properName: '', nx: 0.08, ny: 0.04, mag: 3.82, spectral: 'M' },
      { bayer: 'α Sge', properName: 'Sham', nx: 0.62, ny: 0.22, mag: 4.38, spectral: 'G' },
      { bayer: 'β Sge', properName: '', nx: 0.66, ny: -0.26, mag: 4.38, spectral: 'G' },
      { bayer: 'ε Sge', properName: '', nx: 0.84, ny: -0.64, mag: 5.67, spectral: 'G' },
      { bayer: 'θ Sge', properName: '', nx: -0.52, ny: -0.34, mag: 6.51, spectral: 'F' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [2, 7],
      [2, 3],
      [3, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ee-m6',
    subjectId: 'ee',
    constellationName: 'Vulpecula',
    abbrev: 'Vul',
    englishTitle: 'The Fox',
    raHours: 20.18,
    decDeg: 26.0,
    stars: [
      { bayer: '1 Vul', properName: '', nx: 0.82, ny: -0.18, mag: 4.76, spectral: 'B' },
      { bayer: 'α Vul', properName: 'Anser', nx: 0.44, ny: 0.18, mag: 4.44, spectral: 'M' },
      { bayer: '9 Vul', properName: '', nx: 0.22, ny: -0.34, mag: 5.00, spectral: 'B' },
      { bayer: '13 Vul', properName: '', nx: -0.02, ny: 0.12, mag: 4.57, spectral: 'B' },
      { bayer: '15 Vul', properName: '', nx: -0.14, ny: 0.62, mag: 4.66, spectral: 'A' },
      { bayer: '23 Vul', properName: '', nx: -0.44, ny: 0.48, mag: 4.50, spectral: 'K' },
      { bayer: '29 Vul', properName: '', nx: -0.58, ny: -0.18, mag: 4.81, spectral: 'A' },
      { bayer: '31 Vul', properName: '', nx: -0.84, ny: 0.24, mag: 4.56, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [3, 6],
      [5, 7],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. COMPUTER SCIENCE (8) — Northern Crown, Dragon & Serpent Logic Sky (RA 14.4h – 18.4h)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'cs-m1',
    subjectId: 'cs',
    constellationName: 'Hercules',
    abbrev: 'Her',
    englishTitle: 'The Hero',
    raHours: 17.18,
    decDeg: 30.5,
    stars: [
      { bayer: 'η Her', properName: 'Sophian', nx: 0.28, ny: 0.72, mag: 3.48, spectral: 'G' },
      { bayer: 'π Her', properName: '', nx: -0.34, ny: 0.66, mag: 3.16, spectral: 'K' },
      { bayer: 'ζ Her', properName: 'Rutilicus', nx: 0.42, ny: 0.14, mag: 2.81, spectral: 'F' },
      { bayer: 'ε Her', properName: 'Cujam', nx: -0.24, ny: 0.12, mag: 3.92, spectral: 'A' },
      { bayer: 'β Her', properName: 'Kornephoros', nx: 0.68, ny: -0.38, mag: 2.78, spectral: 'G' },
      { bayer: 'δ Her', properName: 'Sarin', nx: -0.44, ny: -0.36, mag: 3.12, spectral: 'A' },
      { bayer: 'α Her', properName: 'Rasalgethi', nx: -0.22, ny: -0.84, mag: 3.08, spectral: 'M' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m2',
    subjectId: 'cs',
    constellationName: 'Corona Borealis',
    abbrev: 'CrB',
    englishTitle: 'The Northern Crown',
    raHours: 15.68,
    decDeg: 28.5,
    stars: [
      { bayer: 'θ CrB', properName: '', nx: 0.74, ny: 0.56, mag: 4.14, spectral: 'B' },
      { bayer: 'β CrB', properName: 'Nusakan', nx: 0.58, ny: 0.08, mag: 3.68, spectral: 'F' },
      { bayer: 'α CrB', properName: 'Alphecca', nx: 0.24, ny: -0.36, mag: 2.22, spectral: 'A' },
      { bayer: 'γ CrB', properName: '', nx: -0.14, ny: -0.42, mag: 3.84, spectral: 'A' },
      { bayer: 'δ CrB', properName: '', nx: -0.50, ny: -0.22, mag: 4.63, spectral: 'G' },
      { bayer: 'ε CrB', properName: '', nx: -0.74, ny: 0.18, mag: 4.15, spectral: 'K' },
      { bayer: 'ι CrB', properName: '', nx: -0.68, ny: 0.64, mag: 4.98, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m3',
    subjectId: 'cs',
    constellationName: 'Draco',
    abbrev: 'Dra',
    englishTitle: 'The Dragon',
    raHours: 17.10,
    decDeg: 58.0,
    stars: [
      { bayer: 'γ Dra', properName: 'Eltanin', nx: -0.48, ny: -0.74, mag: 2.24, spectral: 'K' },
      { bayer: 'β Dra', properName: 'Rastaban', nx: -0.12, ny: -0.62, mag: 2.79, spectral: 'G' },
      { bayer: 'ν Dra', properName: 'Kuma', nx: -0.08, ny: -0.24, mag: 4.13, spectral: 'A' },
      { bayer: 'ξ Dra', properName: 'Grumium', nx: -0.46, ny: -0.28, mag: 3.75, spectral: 'K' },
      { bayer: 'δ Dra', properName: 'Altais', nx: -0.62, ny: 0.34, mag: 3.07, spectral: 'G' },
      { bayer: 'η Dra', properName: 'Athebyne', nx: 0.12, ny: 0.48, mag: 2.73, spectral: 'G' },
      { bayer: 'α Dra', properName: 'Thuban', nx: 0.76, ny: 0.74, mag: 3.67, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m4',
    subjectId: 'cs',
    constellationName: 'Boötes',
    abbrev: 'Boo',
    englishTitle: 'The Herdsman',
    raHours: 14.68,
    decDeg: 29.0,
    stars: [
      { bayer: 'β Boo', properName: 'Nekkar', nx: -0.06, ny: 0.88, mag: 3.49, spectral: 'G' },
      { bayer: 'γ Boo', properName: 'Seginus', nx: 0.42, ny: 0.48, mag: 3.04, spectral: 'A' },
      { bayer: 'δ Boo', properName: 'Princeps', nx: -0.52, ny: 0.38, mag: 3.46, spectral: 'G' },
      { bayer: 'ρ Boo', properName: '', nx: 0.34, ny: 0.04, mag: 3.57, spectral: 'K' },
      { bayer: 'ε Boo', properName: 'Izar', nx: -0.28, ny: -0.06, mag: 2.35, spectral: 'K' },
      { bayer: 'α Boo', properName: 'Arcturus', nx: 0.04, ny: -0.52, mag: -0.05, spectral: 'K' },
      { bayer: 'η Boo', properName: 'Muphrid', nx: 0.56, ny: -0.78, mag: 2.68, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m5',
    subjectId: 'cs',
    constellationName: 'Ophiuchus',
    abbrev: 'Oph',
    englishTitle: 'The Serpent Bearer',
    raHours: 17.32,
    decDeg: -3.5,
    stars: [
      { bayer: 'α Oph', properName: 'Rasalhague', nx: -0.08, ny: 0.86, mag: 2.08, spectral: 'A' },
      { bayer: 'κ Oph', properName: '', nx: 0.46, ny: 0.44, mag: 3.20, spectral: 'K' },
      { bayer: 'β Oph', properName: 'Cebalrai', nx: -0.52, ny: 0.34, mag: 2.76, spectral: 'K' },
      { bayer: 'δ Oph', properName: 'Yed Prior', nx: 0.74, ny: -0.24, mag: 2.73, spectral: 'M' },
      { bayer: 'ε Oph', properName: 'Yed Posterior', nx: 0.48, ny: -0.44, mag: 3.23, spectral: 'G' },
      { bayer: 'ζ Oph', properName: '', nx: 0.14, ny: -0.68, mag: 2.54, spectral: 'O' },
      { bayer: 'η Oph', properName: 'Sabik', nx: -0.46, ny: -0.78, mag: 2.43, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [2, 6],
    ],
  },
  {
    subtopicId: 'cs-m6',
    subjectId: 'cs',
    constellationName: 'Serpens',
    abbrev: 'Ser',
    englishTitle: 'The Serpent',
    raHours: 15.72,
    decDeg: 8.5,
    stars: [
      { bayer: 'γ Ser', properName: '', nx: -0.26, ny: 0.84, mag: 3.85, spectral: 'F' },
      { bayer: 'κ Ser', properName: 'Gudja', nx: 0.18, ny: 0.78, mag: 4.09, spectral: 'M' },
      { bayer: 'β Ser', properName: 'Chow', nx: 0.04, ny: 0.42, mag: 3.65, spectral: 'A' },
      { bayer: 'δ Ser', properName: '', nx: 0.24, ny: 0.04, mag: 3.80, spectral: 'F' },
      { bayer: 'α Ser', properName: 'Unukalhai', nx: -0.10, ny: -0.28, mag: 2.63, spectral: 'K' },
      { bayer: 'ε Ser', properName: '', nx: -0.38, ny: -0.52, mag: 3.71, spectral: 'A' },
      { bayer: 'μ Ser', properName: '', nx: -0.18, ny: -0.86, mag: 3.54, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m7',
    subjectId: 'cs',
    constellationName: 'Libra',
    abbrev: 'Lib',
    englishTitle: 'The Scales',
    raHours: 15.22,
    decDeg: -16.0,
    stars: [
      { bayer: 'β Lib', properName: 'Zubeneschamali', nx: -0.06, ny: 0.78, mag: 2.61, spectral: 'B' },
      { bayer: 'δ Lib', properName: 'Zubenelakribi', nx: 0.44, ny: 0.64, mag: 4.92, spectral: 'A' },
      { bayer: 'α² Lib', properName: 'Zubenelgenubi', nx: 0.56, ny: 0.14, mag: 2.75, spectral: 'A' },
      { bayer: 'γ Lib', properName: 'Zubenelakrab', nx: -0.58, ny: 0.18, mag: 3.91, spectral: 'G' },
      { bayer: 'σ Lib', properName: 'Brachium', nx: 0.34, ny: -0.58, mag: 3.25, spectral: 'M' },
      { bayer: 'υ Lib', properName: '', nx: -0.44, ny: -0.48, mag: 3.60, spectral: 'K' },
      { bayer: 'τ Lib', properName: '', nx: -0.32, ny: -0.84, mag: 3.66, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [0, 3],
      [2, 3],
      [2, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'cs-m8',
    subjectId: 'cs',
    constellationName: 'Scutum',
    abbrev: 'Sct',
    englishTitle: 'The Shield',
    raHours: 18.55,
    decDeg: -10.5,
    stars: [
      { bayer: 'β Sct', properName: '', nx: -0.14, ny: 0.82, mag: 4.22, spectral: 'G' },
      { bayer: 'η Sct', properName: '', nx: -0.62, ny: 0.52, mag: 4.83, spectral: 'K' },
      { bayer: 'α Sct', properName: '', nx: 0.44, ny: 0.22, mag: 3.85, spectral: 'K' },
      { bayer: 'δ Sct', properName: '', nx: -0.26, ny: 0.08, mag: 4.72, spectral: 'F' },
      { bayer: 'ε Sct', properName: '', nx: -0.06, ny: -0.26, mag: 4.88, spectral: 'G' },
      { bayer: 'ζ Sct', properName: '', nx: 0.52, ny: -0.34, mag: 4.66, spectral: 'G' },
      { bayer: 'γ Sct', properName: '', nx: 0.14, ny: -0.82, mag: 4.67, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [2, 6],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. COMPUTER ENGINEERING (8) — Great Bear, Lion & Pointer Sky (RA 8.4h – 13.8h North)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'ce-m1',
    subjectId: 'ce',
    constellationName: 'Ursa Major',
    abbrev: 'UMa',
    englishTitle: 'The Great Bear',
    raHours: 11.88,
    decDeg: 54.0,
    stars: [
      { bayer: 'α UMa', properName: 'Dubhe', nx: 0.80, ny: 0.44, mag: 1.79, spectral: 'K' },
      { bayer: 'β UMa', properName: 'Merak', nx: 0.72, ny: -0.18, mag: 2.37, spectral: 'A' },
      { bayer: 'γ UMa', properName: 'Phecda', nx: 0.22, ny: -0.28, mag: 2.44, spectral: 'A' },
      { bayer: 'δ UMa', properName: 'Megrez', nx: 0.18, ny: 0.22, mag: 3.31, spectral: 'A' },
      { bayer: 'ε UMa', properName: 'Alioth', nx: -0.20, ny: 0.30, mag: 1.77, spectral: 'A' },
      { bayer: 'ζ UMa', properName: 'Mizar', nx: -0.54, ny: 0.36, mag: 2.04, spectral: 'A' },
      { bayer: 'η UMa', properName: 'Alkaid', nx: -0.88, ny: 0.02, mag: 1.86, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ce-m2',
    subjectId: 'ce',
    constellationName: 'Ursa Minor',
    abbrev: 'UMi',
    englishTitle: 'The Little Bear',
    raHours: 13.65,
    decDeg: 68.0,
    stars: [
      { bayer: 'α UMi', properName: 'Polaris', nx: 0.86, ny: 0.56, mag: 1.98, spectral: 'F' },
      { bayer: 'δ UMi', properName: 'Yildun', nx: 0.52, ny: 0.42, mag: 4.35, spectral: 'A' },
      { bayer: 'ε UMi', properName: '', nx: 0.18, ny: 0.20, mag: 4.21, spectral: 'G' },
      { bayer: 'ζ UMi', properName: 'Akhfa al Farkadain', nx: -0.18, ny: -0.08, mag: 4.29, spectral: 'A' },
      { bayer: 'η UMi', properName: 'Anwar al Farkadain', nx: -0.24, ny: -0.54, mag: 4.95, spectral: 'F' },
      { bayer: 'γ UMi', properName: 'Pherkad', nx: -0.76, ny: -0.62, mag: 3.05, spectral: 'A' },
      { bayer: 'β UMi', properName: 'Kochab', nx: -0.70, ny: -0.14, mag: 2.08, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    subtopicId: 'ce-m3',
    subjectId: 'ce',
    constellationName: 'Leo',
    abbrev: 'Leo',
    englishTitle: 'The Lion',
    raHours: 10.68,
    decDeg: 17.0,
    stars: [
      { bayer: 'ε Leo', properName: 'Algenubi', nx: 0.80, ny: 0.44, mag: 2.98, spectral: 'G' },
      { bayer: 'μ Leo', properName: 'Rasalas', nx: 0.62, ny: 0.78, mag: 3.88, spectral: 'K' },
      { bayer: 'ζ Leo', properName: 'Adhafera', nx: 0.28, ny: 0.58, mag: 3.44, spectral: 'F' },
      { bayer: 'γ Leo', properName: 'Algieba', nx: 0.24, ny: 0.16, mag: 2.01, spectral: 'K' },
      { bayer: 'α Leo', properName: 'Regulus', nx: 0.44, ny: -0.46, mag: 1.35, spectral: 'B' },
      { bayer: 'δ Leo', properName: 'Zosma', nx: -0.42, ny: 0.14, mag: 2.56, spectral: 'A' },
      { bayer: 'β Leo', properName: 'Denebola', nx: -0.86, ny: -0.28, mag: 2.14, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [5, 6],
      [4, 6],
    ],
  },
  {
    subtopicId: 'ce-m4',
    subjectId: 'ce',
    constellationName: 'Virgo',
    abbrev: 'Vir',
    englishTitle: 'The Maiden',
    raHours: 13.28,
    decDeg: -2.0,
    stars: [
      { bayer: 'ε Vir', properName: 'Vindemiatrix', nx: -0.14, ny: 0.82, mag: 2.83, spectral: 'G' },
      { bayer: 'δ Vir', properName: 'Minelauva', nx: -0.02, ny: 0.34, mag: 3.38, spectral: 'M' },
      { bayer: 'β Vir', properName: 'Zavijava', nx: 0.82, ny: 0.26, mag: 3.61, spectral: 'F' },
      { bayer: 'η Vir', properName: 'Zaniah', nx: 0.44, ny: 0.06, mag: 3.89, spectral: 'A' },
      { bayer: 'γ Vir', properName: 'Porrima', nx: 0.08, ny: -0.10, mag: 2.74, spectral: 'F' },
      { bayer: 'ζ Vir', properName: 'Heze', nx: -0.54, ny: -0.04, mag: 3.37, spectral: 'A' },
      { bayer: 'α Vir', properName: 'Spica', nx: -0.34, ny: -0.78, mag: 0.97, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 4],
      [2, 3],
      [3, 4],
      [4, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ce-m5',
    subjectId: 'ce',
    constellationName: 'Canes Venatici',
    abbrev: 'CVn',
    englishTitle: 'The Hunting Dogs',
    raHours: 12.88,
    decDeg: 38.5,
    stars: [
      { bayer: '24 CVn', properName: '', nx: -0.52, ny: 0.78, mag: 4.68, spectral: 'A' },
      { bayer: 'Y CVn', properName: 'La Superba', nx: -0.14, ny: 0.56, mag: 4.86, spectral: 'M' },
      { bayer: 'β CVn', properName: 'Chara', nx: 0.42, ny: 0.38, mag: 4.26, spectral: 'G' },
      { bayer: '6 CVn', properName: '', nx: 0.72, ny: 0.04, mag: 5.01, spectral: 'K' },
      { bayer: 'α CVn', properName: 'Cor Caroli', nx: -0.06, ny: -0.08, mag: 2.89, spectral: 'A' },
      { bayer: '14 CVn', properName: '', nx: -0.44, ny: -0.34, mag: 5.25, spectral: 'B' },
      { bayer: '20 CVn', properName: '', nx: -0.68, ny: -0.74, mag: 4.73, spectral: 'F' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ce-m6',
    subjectId: 'ce',
    constellationName: 'Cancer',
    abbrev: 'Cnc',
    englishTitle: 'The Crab',
    raHours: 8.68,
    decDeg: 18.5,
    stars: [
      { bayer: 'ι Cnc', properName: 'Decapoda', nx: 0.06, ny: 0.84, mag: 4.02, spectral: 'G' },
      { bayer: 'γ Cnc', properName: 'Asellus Borealis', nx: 0.02, ny: 0.34, mag: 4.67, spectral: 'A' },
      { bayer: 'ζ Cnc', properName: 'Tegmine', nx: 0.56, ny: 0.14, mag: 4.67, spectral: 'F' },
      { bayer: 'δ Cnc', properName: 'Asellus Australis', nx: -0.02, ny: -0.06, mag: 3.94, spectral: 'K' },
      { bayer: 'β Cnc', properName: 'Tarf', nx: 0.68, ny: -0.72, mag: 3.53, spectral: 'K' },
      { bayer: 'α Cnc', properName: 'Acubens', nx: -0.48, ny: -0.64, mag: 4.26, spectral: 'A' },
      { bayer: 'κ Cnc', properName: '', nx: -0.82, ny: -0.76, mag: 5.23, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ce-m7',
    subjectId: 'ce',
    constellationName: 'Lynx',
    abbrev: 'Lyn',
    englishTitle: 'The Lynx',
    raHours: 8.32,
    decDeg: 47.0,
    stars: [
      { bayer: '2 Lyn', properName: '', nx: 0.82, ny: 0.74, mag: 4.44, spectral: 'A' },
      { bayer: '15 Lyn', properName: '', nx: 0.56, ny: 0.52, mag: 4.35, spectral: 'G' },
      { bayer: '21 Lyn', properName: '', nx: 0.34, ny: 0.12, mag: 4.61, spectral: 'A' },
      { bayer: '31 Lyn', properName: 'Alsciaukat', nx: 0.02, ny: -0.04, mag: 4.25, spectral: 'K' },
      { bayer: '38 Lyn', properName: 'Maculosa', nx: -0.34, ny: -0.36, mag: 3.82, spectral: 'A' },
      { bayer: '40 Lyn', properName: '', nx: -0.48, ny: -0.70, mag: 3.14, spectral: 'K' },
      { bayer: 'α Lyn', properName: 'Elvashak', nx: -0.84, ny: -0.82, mag: 3.14, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'ce-m8',
    subjectId: 'ce',
    constellationName: 'Leo Minor',
    abbrev: 'LMi',
    englishTitle: 'The Little Lion',
    raHours: 10.32,
    decDeg: 35.5,
    stars: [
      { bayer: '10 LMi', properName: '', nx: 0.80, ny: 0.28, mag: 4.54, spectral: 'G' },
      { bayer: '21 LMi', properName: '', nx: 0.38, ny: 0.14, mag: 4.49, spectral: 'A' },
      { bayer: '30 LMi', properName: '', nx: 0.04, ny: 0.04, mag: 4.72, spectral: 'F' },
      { bayer: 'β LMi', properName: '', nx: -0.14, ny: 0.48, mag: 4.20, spectral: 'G' },
      { bayer: '37 LMi', properName: '', nx: -0.32, ny: -0.16, mag: 4.68, spectral: 'G' },
      { bayer: '46 LMi', properName: 'Praecipua', nx: -0.58, ny: 0.22, mag: 3.79, spectral: 'K' },
      { bayer: '41 LMi', properName: '', nx: -0.78, ny: -0.66, mag: 5.08, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 5],
      [2, 4],
      [4, 5],
      [4, 6],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 6. CHEMISTRY (6) — Southern Enlightenment Lab & Furnace Sky (RA 0.5h – 4.8h South)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'chem-m1',
    subjectId: 'chemistry',
    constellationName: 'Horologium',
    abbrev: 'Hor',
    englishTitle: 'The Pendulum Clock',
    raHours: 3.38,
    decDeg: -49.0,
    stars: [
      { bayer: 'α Hor', properName: '', nx: -0.74, ny: 0.78, mag: 3.85, spectral: 'K' },
      { bayer: 'δ Hor', properName: '', nx: -0.52, ny: 0.48, mag: 4.93, spectral: 'A' },
      { bayer: 'ι Hor', properName: '', nx: -0.16, ny: 0.36, mag: 5.40, spectral: 'G' },
      { bayer: 'η Hor', properName: '', nx: 0.14, ny: 0.08, mag: 5.30, spectral: 'A' },
      { bayer: 'ζ Hor', properName: '', nx: 0.36, ny: -0.18, mag: 5.21, spectral: 'F' },
      { bayer: 'μ Hor', properName: '', nx: 0.52, ny: -0.48, mag: 5.12, spectral: 'F' },
      { bayer: 'ν Hor', properName: '', nx: 0.18, ny: -0.66, mag: 5.25, spectral: 'A' },
      { bayer: 'β Hor', properName: '', nx: 0.68, ny: -0.84, mag: 4.98, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [5, 7],
    ],
  },
  {
    subtopicId: 'chem-m2',
    subjectId: 'chemistry',
    constellationName: 'Sculptor',
    abbrev: 'Scl',
    englishTitle: "The Sculptor's Studio",
    raHours: 0.48,
    decDeg: -31.5,
    stars: [
      { bayer: 'α Scl', properName: '', nx: -0.68, ny: 0.56, mag: 4.30, spectral: 'B' },
      { bayer: 'ε Scl', properName: '', nx: -0.84, ny: 0.14, mag: 5.29, spectral: 'F' },
      { bayer: 'κ¹ Scl', properName: '', nx: -0.24, ny: 0.36, mag: 5.42, spectral: 'F' },
      { bayer: 'η Scl', properName: '', nx: 0.16, ny: 0.52, mag: 4.86, spectral: 'M' },
      { bayer: 'δ Scl', properName: '', nx: 0.62, ny: 0.28, mag: 4.59, spectral: 'A' },
      { bayer: 'γ Scl', properName: '', nx: 0.72, ny: -0.24, mag: 4.41, spectral: 'K' },
      { bayer: 'β Scl', properName: '', nx: 0.38, ny: -0.72, mag: 4.38, spectral: 'B' },
      { bayer: 'ζ Scl', properName: '', nx: -0.26, ny: -0.58, mag: 5.04, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
  },
  {
    subtopicId: 'chem-m3',
    subjectId: 'chemistry',
    constellationName: 'Caelum',
    abbrev: 'Cae',
    englishTitle: 'The Engraving Chisel',
    raHours: 4.68,
    decDeg: -39.5,
    stars: [
      { bayer: 'γ¹ Cae', properName: '', nx: -0.72, ny: 0.74, mag: 4.55, spectral: 'K' },
      { bayer: 'ν Cae', properName: '', nx: -0.38, ny: 0.52, mag: 6.07, spectral: 'F' },
      { bayer: 'β Cae', properName: '', nx: -0.14, ny: 0.24, mag: 5.04, spectral: 'F' },
      { bayer: 'ζ Cae', properName: '', nx: -0.54, ny: 0.08, mag: 6.35, spectral: 'K' },
      { bayer: 'α Cae', properName: '', nx: 0.16, ny: -0.14, mag: 4.44, spectral: 'F' },
      { bayer: 'δ Cae', properName: '', nx: 0.54, ny: -0.44, mag: 5.07, spectral: 'B' },
      { bayer: 'RV Cae', properName: '', nx: 0.24, ny: -0.68, mag: 6.44, spectral: 'M' },
      { bayer: 'λ Cae', properName: '', nx: 0.78, ny: -0.78, mag: 6.24, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [4, 6],
      [5, 7],
    ],
  },
  {
    subtopicId: 'chem-m4',
    subjectId: 'chemistry',
    constellationName: 'Fornax',
    abbrev: 'For',
    englishTitle: 'The Chemical Furnace',
    raHours: 2.55,
    decDeg: -31.0,
    stars: [
      { bayer: 'α For', properName: 'Dalim', nx: -0.76, ny: 0.62, mag: 3.80, spectral: 'F' },
      { bayer: 'ε For', properName: '', nx: -0.34, ny: 0.44, mag: 5.88, spectral: 'G' },
      { bayer: 'ω For', properName: '', nx: 0.06, ny: 0.22, mag: 4.96, spectral: 'A' },
      { bayer: 'π For', properName: '', nx: 0.54, ny: 0.48, mag: 5.34, spectral: 'G' },
      { bayer: 'β For', properName: '', nx: -0.18, ny: -0.26, mag: 4.45, spectral: 'G' },
      { bayer: 'ν For', properName: '', nx: 0.34, ny: -0.38, mag: 4.68, spectral: 'B' },
      { bayer: 'η³ For', properName: '', nx: -0.58, ny: -0.62, mag: 5.48, spectral: 'K' },
      { bayer: 'δ For', properName: '', nx: -0.82, ny: -0.18, mag: 4.99, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [4, 6],
      [0, 7],
      [7, 4],
    ],
  },
  {
    subtopicId: 'chem-m5',
    subjectId: 'chemistry',
    constellationName: 'Eridanus',
    abbrev: 'Eri',
    englishTitle: 'The Celestial River',
    raHours: 3.75,
    decDeg: -22.5,
    stars: [
      { bayer: 'β Eri', properName: 'Cursa', nx: -0.78, ny: 0.80, mag: 2.78, spectral: 'A' },
      { bayer: 'γ Eri', properName: 'Zaurak', nx: -0.22, ny: 0.56, mag: 2.97, spectral: 'M' },
      { bayer: 'δ Eri', properName: 'Rana', nx: 0.08, ny: 0.68, mag: 3.52, spectral: 'K' },
      { bayer: 'ε Eri', properName: 'Ran', nx: 0.38, ny: 0.52, mag: 3.72, spectral: 'K' },
      { bayer: 'ζ Eri', properName: 'Zibal', nx: 0.64, ny: 0.24, mag: 4.80, spectral: 'A' },
      { bayer: 'τ⁴ Eri', properName: 'Angetenar', nx: 0.22, ny: -0.12, mag: 3.70, spectral: 'M' },
      { bayer: 'θ Eri', properName: 'Acamar', nx: 0.42, ny: -0.52, mag: 2.88, spectral: 'A' },
      { bayer: 'α Eri', properName: 'Achernar', nx: 0.82, ny: -0.86, mag: 0.45, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    subtopicId: 'chem-m6',
    subjectId: 'chemistry',
    constellationName: 'Phoenix',
    abbrev: 'Phe',
    englishTitle: 'The Firebird',
    raHours: 1.15,
    decDeg: -46.5,
    stars: [
      { bayer: 'α Phe', properName: 'Ankaa', nx: 0.56, ny: 0.68, mag: 2.40, spectral: 'K' },
      { bayer: 'κ Phe', properName: '', nx: 0.34, ny: 0.34, mag: 3.93, spectral: 'A' },
      { bayer: 'ε Phe', properName: '', nx: 0.82, ny: 0.24, mag: 3.88, spectral: 'K' },
      { bayer: 'β Phe', properName: '', nx: -0.10, ny: 0.08, mag: 3.32, spectral: 'G' },
      { bayer: 'γ Phe', properName: '', nx: -0.68, ny: 0.34, mag: 3.41, spectral: 'M' },
      { bayer: 'δ Phe', properName: '', nx: -0.78, ny: -0.18, mag: 3.93, spectral: 'G' },
      { bayer: 'ζ Phe', properName: 'Wurren', nx: -0.18, ny: -0.48, mag: 3.92, spectral: 'B' },
      { bayer: 'η Phe', properName: '', nx: 0.34, ny: -0.78, mag: 4.36, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 2],
      [0, 1],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [3, 6],
      [6, 7],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 7. BIOLOGY (8) — Celestial Sea & Living Zodiac Sky (RA 16.9h – 1.8h South)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'bio-u1',
    subjectId: 'biology',
    constellationName: 'Aquarius',
    abbrev: 'Aqr',
    englishTitle: 'The Water Bearer',
    raHours: 22.38,
    decDeg: -10.5,
    stars: [
      { bayer: 'α Aqr', properName: 'Sadalmelik', nx: 0.08, ny: 0.68, mag: 2.95, spectral: 'G' },
      { bayer: 'β Aqr', properName: 'Sadalsuud', nx: 0.66, ny: 0.38, mag: 2.89, spectral: 'G' },
      { bayer: 'γ Aqr', properName: 'Sadachbia', nx: -0.26, ny: 0.52, mag: 3.85, spectral: 'A' },
      { bayer: 'ζ Aqr', properName: 'Sadaltager', nx: -0.54, ny: 0.64, mag: 3.65, spectral: 'F' },
      { bayer: 'η Aqr', properName: '', nx: -0.78, ny: 0.48, mag: 4.04, spectral: 'B' },
      { bayer: 'λ Aqr', properName: 'Hydor', nx: -0.46, ny: -0.12, mag: 3.73, spectral: 'M' },
      { bayer: 'δ Aqr', properName: 'Skat', nx: -0.34, ny: -0.78, mag: 3.27, spectral: 'A' },
    ],
    asterismEdges: [
      [1, 0],
      [0, 2],
      [2, 3],
      [3, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'bio-u2',
    subjectId: 'biology',
    constellationName: 'Capricornus',
    abbrev: 'Cap',
    englishTitle: 'The Sea Goat',
    raHours: 21.08,
    decDeg: -18.5,
    stars: [
      { bayer: 'α² Cap', properName: 'Algedi', nx: 0.80, ny: 0.64, mag: 3.58, spectral: 'G' },
      { bayer: 'β Cap', properName: 'Dabih', nx: 0.68, ny: 0.28, mag: 3.05, spectral: 'F' },
      { bayer: 'ψ Cap', properName: 'Pazan', nx: 0.38, ny: -0.56, mag: 4.13, spectral: 'F' },
      { bayer: 'ω Cap', properName: 'Baten Algiedi', nx: 0.04, ny: -0.78, mag: 4.12, spectral: 'M' },
      { bayer: 'ζ Cap', properName: 'Marakk', nx: -0.46, ny: -0.36, mag: 3.77, spectral: 'G' },
      { bayer: 'δ Cap', properName: 'Deneb Algedi', nx: -0.82, ny: 0.42, mag: 2.85, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 1],
    ],
  },
  {
    subtopicId: 'bio-u3',
    subjectId: 'biology',
    constellationName: 'Piscis Austrinus',
    abbrev: 'PsA',
    englishTitle: 'The Southern Fish',
    raHours: 22.15,
    decDeg: -31.5,
    stars: [
      { bayer: 'α PsA', properName: 'Fomalhaut', nx: -0.76, ny: 0.36, mag: 1.16, spectral: 'A' },
      { bayer: 'ε PsA', properName: '', nx: -0.26, ny: 0.56, mag: 4.18, spectral: 'B' },
      { bayer: 'ι PsA', properName: '', nx: 0.68, ny: -0.14, mag: 4.35, spectral: 'B' },
      { bayer: 'θ PsA', properName: '', nx: 0.78, ny: 0.28, mag: 5.02, spectral: 'A' },
      { bayer: 'β PsA', properName: '', nx: -0.16, ny: -0.38, mag: 4.29, spectral: 'A' },
      { bayer: 'δ PsA', properName: 'Aboras', nx: -0.64, ny: -0.24, mag: 4.20, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 4],
      [4, 5],
      [5, 0],
    ],
  },
  {
    subtopicId: 'bio-u4',
    subjectId: 'biology',
    constellationName: 'Pisces',
    abbrev: 'Psc',
    englishTitle: 'The Twin Fishes',
    raHours: 0.38,
    decDeg: 9.5,
    stars: [
      { bayer: 'τ Psc', properName: 'Anunitum', nx: -0.44, ny: 0.84, mag: 4.51, spectral: 'K' },
      { bayer: 'η Psc', properName: 'Alpherg', nx: -0.58, ny: 0.32, mag: 3.62, spectral: 'G' },
      { bayer: 'α Psc', properName: 'Alrescha', nx: -0.82, ny: -0.48, mag: 3.82, spectral: 'A' },
      { bayer: 'ε Psc', properName: 'Kaht', nx: -0.28, ny: -0.22, mag: 4.27, spectral: 'K' },
      { bayer: 'δ Psc', properName: '', nx: 0.08, ny: -0.08, mag: 4.44, spectral: 'K' },
      { bayer: 'ι Psc', properName: '', nx: 0.56, ny: -0.18, mag: 4.13, spectral: 'F' },
      { bayer: 'γ Psc', properName: 'Simmah', nx: 0.84, ny: -0.02, mag: 3.70, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    subtopicId: 'bio-u5',
    subjectId: 'biology',
    constellationName: 'Grus',
    abbrev: 'Gru',
    englishTitle: 'The Crane',
    raHours: 22.45,
    decDeg: -47.0,
    stars: [
      { bayer: 'γ Gru', properName: 'Aldhanab', nx: 0.64, ny: 0.82, mag: 3.00, spectral: 'B' },
      { bayer: 'λ Gru', properName: '', nx: 0.34, ny: 0.44, mag: 4.47, spectral: 'K' },
      { bayer: 'δ¹ Gru', properName: '', nx: 0.02, ny: 0.08, mag: 3.97, spectral: 'G' },
      { bayer: 'α Gru', properName: 'Alnair', nx: 0.52, ny: -0.26, mag: 1.74, spectral: 'B' },
      { bayer: 'β Gru', properName: 'Tiaki', nx: -0.32, ny: -0.34, mag: 2.15, spectral: 'M' },
      { bayer: 'ε Gru', properName: '', nx: -0.46, ny: -0.82, mag: 3.49, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
      [3, 4],
    ],
  },
  {
    subtopicId: 'bio-u6',
    subjectId: 'biology',
    constellationName: 'Scorpius',
    abbrev: 'Sco',
    englishTitle: 'The Scorpion',
    raHours: 16.92,
    decDeg: -28.0,
    stars: [
      { bayer: 'β Sco', properName: 'Acrab', nx: 0.66, ny: 0.82, mag: 2.62, spectral: 'B' },
      { bayer: 'δ Sco', properName: 'Dschubba', nx: 0.72, ny: 0.44, mag: 2.31, spectral: 'B' },
      { bayer: 'α Sco', properName: 'Antares', nx: 0.32, ny: 0.28, mag: 1.06, spectral: 'M' },
      { bayer: 'ε Sco', properName: 'Larawag', nx: -0.02, ny: -0.26, mag: 2.29, spectral: 'K' },
      { bayer: 'θ Sco', properName: 'Sargas', nx: -0.36, ny: -0.82, mag: 1.86, spectral: 'F' },
      { bayer: 'λ Sco', properName: 'Shaula', nx: -0.78, ny: -0.46, mag: 1.62, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  },
  {
    subtopicId: 'bio-u7',
    subjectId: 'biology',
    constellationName: 'Cetus',
    abbrev: 'Cet',
    englishTitle: 'The Sea Whale',
    raHours: 1.72,
    decDeg: -10.5,
    stars: [
      { bayer: 'α Cet', properName: 'Menkar', nx: -0.78, ny: 0.64, mag: 2.54, spectral: 'M' },
      { bayer: 'γ Cet', properName: 'Kaffaljidhma', nx: -0.48, ny: 0.42, mag: 3.47, spectral: 'A' },
      { bayer: 'ο Cet', properName: 'Mira', nx: -0.22, ny: -0.02, mag: 3.04, spectral: 'M' },
      { bayer: 'τ Cet', properName: 'Tau Ceti', nx: 0.14, ny: -0.44, mag: 3.50, spectral: 'G' },
      { bayer: 'η Cet', properName: 'Deneb Algenubi', nx: 0.56, ny: -0.18, mag: 3.46, spectral: 'K' },
      { bayer: 'β Cet', properName: 'Diphda', nx: 0.82, ny: -0.68, mag: 2.04, spectral: 'K' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 5],
    ],
  },
  {
    subtopicId: 'bio-u8',
    subjectId: 'biology',
    constellationName: 'Sagittarius',
    abbrev: 'Sgr',
    englishTitle: 'The Archer',
    raHours: 18.95,
    decDeg: -27.5,
    stars: [
      { bayer: 'λ Sgr', properName: 'Kaus Borealis', nx: 0.04, ny: 0.78, mag: 2.82, spectral: 'K' },
      { bayer: 'δ Sgr', properName: 'Kaus Media', nx: 0.36, ny: 0.16, mag: 2.72, spectral: 'K' },
      { bayer: 'γ Sgr', properName: 'Alnasl', nx: 0.82, ny: 0.06, mag: 2.98, spectral: 'K' },
      { bayer: 'ε Sgr', properName: 'Kaus Australis', nx: 0.48, ny: -0.58, mag: 1.79, spectral: 'B' },
      { bayer: 'φ Sgr', properName: '', nx: -0.14, ny: 0.20, mag: 3.17, spectral: 'B' },
      { bayer: 'ζ Sgr', properName: 'Ascella', nx: -0.34, ny: -0.44, mag: 2.60, spectral: 'A' },
      { bayer: 'τ Sgr', properName: '', nx: -0.74, ny: -0.12, mag: 3.32, spectral: 'K' },
      { bayer: 'σ Sgr', properName: 'Nunki', nx: -0.64, ny: 0.34, mag: 2.05, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 3],
      [0, 4],
      [1, 4],
      [3, 5],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // 8. BIG HISTORY (8) — Southern Cross & Voyaging Ship Argo Navis (RA 7.8h – 14.2h South)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    subtopicId: 'bh-u1',
    subjectId: 'bighistory',
    constellationName: 'Crux',
    abbrev: 'Cru',
    englishTitle: 'The Southern Cross',
    raHours: 12.42,
    decDeg: -58.5,
    stars: [
      { bayer: 'μ Cru', properName: '', nx: -0.56, ny: 0.84, mag: 3.70, spectral: 'B' },
      { bayer: 'γ Cru', properName: 'Gacrux', nx: -0.02, ny: 0.72, mag: 1.63, spectral: 'M' },
      { bayer: 'δ Cru', properName: 'Imai', nx: 0.56, ny: 0.18, mag: 2.79, spectral: 'B' },
      { bayer: 'β Cru', properName: 'Mimosa', nx: -0.60, ny: 0.08, mag: 1.25, spectral: 'B' },
      { bayer: 'ε Cru', properName: 'Ginan', nx: 0.28, ny: -0.24, mag: 3.59, spectral: 'K' },
      { bayer: 'α Cru', properName: 'Acrux', nx: 0.04, ny: -0.80, mag: 0.76, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 3],
      [1, 5],
      [2, 3],
      [2, 4],
    ],
  },
  {
    subtopicId: 'bh-u2',
    subjectId: 'bighistory',
    constellationName: 'Carina',
    abbrev: 'Car',
    englishTitle: "The Ship's Keel",
    raHours: 9.18,
    decDeg: -58.0,
    stars: [
      { bayer: 'α Car', properName: 'Canopus', nx: 0.82, ny: 0.44, mag: -0.74, spectral: 'A' },
      { bayer: 'ε Car', properName: 'Avior', nx: 0.24, ny: -0.08, mag: 1.86, spectral: 'K' },
      { bayer: 'ι Car', properName: 'Aspidiske', nx: -0.14, ny: 0.14, mag: 2.21, spectral: 'A' },
      { bayer: 'υ Car', properName: '', nx: -0.34, ny: -0.44, mag: 2.97, spectral: 'A' },
      { bayer: 'β Car', properName: 'Miaplacidus', nx: -0.16, ny: -0.82, mag: 1.67, spectral: 'A' },
      { bayer: 'θ Car', properName: 'Diamond Cross', nx: -0.76, ny: -0.28, mag: 2.76, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 5],
    ],
  },
  {
    subtopicId: 'bh-u3',
    subjectId: 'bighistory',
    constellationName: 'Pyxis',
    abbrev: 'Pyx',
    englishTitle: "The Mariner's Compass",
    raHours: 8.88,
    decDeg: -29.0,
    stars: [
      { bayer: 'γ Pyx', properName: '', nx: -0.46, ny: 0.76, mag: 4.02, spectral: 'K' },
      { bayer: 'α Pyx', properName: 'Al Sumut', nx: -0.08, ny: 0.20, mag: 3.68, spectral: 'B' },
      { bayer: 'θ Pyx', properName: '', nx: -0.74, ny: 0.14, mag: 4.71, spectral: 'M' },
      { bayer: 'δ Pyx', properName: '', nx: 0.46, ny: -0.16, mag: 4.87, spectral: 'A' },
      { bayer: 'β Pyx', properName: '', nx: 0.24, ny: -0.78, mag: 3.97, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
    ],
  },
  {
    subtopicId: 'bh-u4',
    subjectId: 'bighistory',
    constellationName: 'Crater',
    abbrev: 'Crt',
    englishTitle: 'The Cup',
    raHours: 11.35,
    decDeg: -16.5,
    stars: [
      { bayer: 'θ Crt', properName: '', nx: -0.44, ny: 0.78, mag: 4.70, spectral: 'B' },
      { bayer: 'γ Crt', properName: '', nx: -0.24, ny: 0.22, mag: 4.06, spectral: 'A' },
      { bayer: 'δ Crt', properName: 'Labrum', nx: 0.36, ny: 0.34, mag: 3.56, spectral: 'K' },
      { bayer: 'α Crt', properName: 'Alkes', nx: 0.56, ny: -0.34, mag: 4.07, spectral: 'K' },
      { bayer: 'β Crt', properName: 'Al Sharasif', nx: -0.08, ny: -0.74, mag: 4.46, spectral: 'A' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    subtopicId: 'bh-u5',
    subjectId: 'bighistory',
    constellationName: 'Centaurus',
    abbrev: 'Cen',
    englishTitle: 'The Centaur',
    raHours: 13.55,
    decDeg: -45.5,
    stars: [
      { bayer: 'θ Cen', properName: 'Menkent', nx: -0.52, ny: 0.78, mag: 2.06, spectral: 'K' },
      { bayer: 'ζ Cen', properName: 'Alnair', nx: -0.22, ny: 0.20, mag: 2.55, spectral: 'B' },
      { bayer: 'ε Cen', properName: '', nx: 0.26, ny: -0.14, mag: 2.29, spectral: 'B' },
      { bayer: 'β Cen', properName: 'Hadar', nx: 0.04, ny: -0.66, mag: 0.61, spectral: 'B' },
      { bayer: 'α Cen', properName: 'Rigil Kentaurus', nx: -0.68, ny: -0.76, mag: -0.27, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 3],
    ],
  },
  {
    subtopicId: 'bh-u6',
    subjectId: 'bighistory',
    constellationName: 'Hydra',
    abbrev: 'Hya',
    englishTitle: 'The Water Serpent',
    raHours: 9.95,
    decDeg: -14.5,
    stars: [
      { bayer: 'ε Hya', properName: 'Ashlesha', nx: 0.66, ny: 0.78, mag: 3.38, spectral: 'G' },
      { bayer: 'δ Hya', properName: 'Lisan al Shudja', nx: 0.84, ny: 0.44, mag: 4.14, spectral: 'A' },
      { bayer: 'ζ Hya', properName: 'Hydrobius', nx: 0.44, ny: 0.38, mag: 3.11, spectral: 'G' },
      { bayer: 'α Hya', properName: 'Alphard', nx: 0.04, ny: -0.18, mag: 1.99, spectral: 'K' },
      { bayer: 'γ Hya', properName: '', nx: -0.78, ny: -0.68, mag: 2.99, spectral: 'G' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [2, 3],
      [3, 4],
    ],
  },
  {
    subtopicId: 'bh-u7',
    subjectId: 'bighistory',
    constellationName: 'Puppis',
    abbrev: 'Pup',
    englishTitle: 'The Stern Deck',
    raHours: 7.82,
    decDeg: -37.0,
    stars: [
      { bayer: 'ξ Pup', properName: 'Azmidi', nx: 0.14, ny: 0.82, mag: 3.34, spectral: 'G' },
      { bayer: 'ρ Pup', properName: 'Tureis', nx: -0.58, ny: 0.72, mag: 2.81, spectral: 'F' },
      { bayer: 'ζ Pup', properName: 'Naos', nx: -0.22, ny: 0.04, mag: 2.21, spectral: 'O' },
      { bayer: 'π Pup', properName: 'Ahadi', nx: 0.44, ny: -0.24, mag: 2.71, spectral: 'K' },
      { bayer: 'σ Pup', properName: 'Hadir', nx: 0.28, ny: -0.78, mag: 3.25, spectral: 'K' },
    ],
    asterismEdges: [
      [1, 0],
      [0, 2],
      [2, 3],
      [3, 4],
      [2, 4],
    ],
  },
  {
    subtopicId: 'bh-u8',
    subjectId: 'bighistory',
    constellationName: 'Vela',
    abbrev: 'Vel',
    englishTitle: 'The Sails',
    raHours: 9.55,
    decDeg: -45.5,
    stars: [
      { bayer: 'λ Vel', properName: 'Suhail', nx: 0.28, ny: 0.76, mag: 2.23, spectral: 'K' },
      { bayer: 'γ Vel', properName: 'Regor', nx: 0.78, ny: 0.18, mag: 1.75, spectral: 'O' },
      { bayer: 'δ Vel', properName: 'Alsephina', nx: 0.24, ny: -0.68, mag: 1.93, spectral: 'A' },
      { bayer: 'κ Vel', properName: 'Markeb', nx: -0.44, ny: -0.56, mag: 2.48, spectral: 'B' },
      { bayer: 'φ Vel', properName: 'Tseen Ke', nx: -0.76, ny: 0.14, mag: 3.52, spectral: 'B' },
    ],
    asterismEdges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
    ],
  },
];

export const REAL_CONSTELLATION_BY_SUBTOPIC_ID: Record<string, RealConstellationSpec> =
  Object.fromEntries(REAL_CONSTELLATIONS_CATALOG.map((c) => [c.subtopicId, c]));

/**
 * Slices or adapts a constellation's principal stars and stick-figure edges to match an exact
 * `starCount` (e.g. 5..9 lessons), guaranteeing every star vertex participates in a connected
 * stick-figure asterism with zero orphan points.
 */
export function resolveConstellationStarsAndEdges(
  spec: RealConstellationSpec,
  starCount: number
): {
  stars: RealPrincipalStarSpec[];
  asterismEdges: Array<[number, number]>;
} {
  const safeCount = Math.max(1, starCount);
  const stars: RealPrincipalStarSpec[] = [];
  for (let i = 0; i < safeCount; i++) {
    if (i < spec.stars.length) {
      stars.push(spec.stars[i]);
    } else {
      const ang = (i / safeCount) * Math.PI * 2;
      stars.push({
        bayer: `${i + 1} ${spec.abbrev}`,
        properName: '',
        nx: Number((Math.cos(ang) * 0.72).toFixed(2)),
        ny: Number((Math.sin(ang) * 0.72).toFixed(2)),
        mag: 4.2,
        spectral: 'A',
      });
    }
  }

  const validEdges: Array<[number, number]> = [];
  const edgeKeys = new Set<string>();
  const degree = new Array<number>(safeCount).fill(0);

  for (const [a, b] of spec.asterismEdges) {
    if (a >= 0 && b >= 0 && a < safeCount && b < safeCount && a !== b) {
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      const key = `${lo}:${hi}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        validEdges.push([lo, hi]);
        degree[lo] += 1;
        degree[hi] += 1;
      }
    }
  }

  // Guarantee zero orphan stars if a subtopic has a different lesson count than default
  for (let i = 0; i < safeCount; i++) {
    if (degree[i] === 0 && safeCount > 1) {
      const neighbor = i > 0 ? i - 1 : 1;
      const lo = Math.min(i, neighbor);
      const hi = Math.max(i, neighbor);
      const key = `${lo}:${hi}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        validEdges.push([lo, hi]);
        degree[lo] += 1;
        degree[hi] += 1;
      }
    }
  }

  return { stars, asterismEdges: validEdges };
}
