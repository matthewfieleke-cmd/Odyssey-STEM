import React, { useState } from 'react';
import type {
  BhHotspot,
  BhNoticeClue,
  BhNoticeSpecimenConfig,
  BhSpecimenVisualKind,
  EvidenceDataKind,
} from '../../../types/curriculum';

import limestoneStepImg from '../../../assets/images/bh_limestone_step_fossils_1796256225424.jpg';
import bandedIronImg from '../../../assets/images/bh_banded_iron_specimen_1796256227977.jpg';
import sourdoughWheatImg from '../../../assets/images/bh_sourdough_wheat_specimen_1796256228305.jpg';
import nightSkyImg from '../../../assets/images/bh_night_sky_constellation_1796256229013.jpg';
import cuneiformTabletImg from '../../../assets/images/bh_uruk_cuneiform_tablet_1796256228548.jpg';

export type AnySpecimenVisualKind =
  | BhSpecimenVisualKind
  | BhNoticeSpecimenConfig['specimenKind'];

const PHOTO_SPECIMENS: Partial<
  Record<AnySpecimenVisualKind, { src: string; alt: string; aspectClass: string; photoNote: string }>
> = {
  'limestone-step-photo': {
    src: limestoneStepImg,
    alt: 'Close-up of weathered pale limestone step showing crinoid stem rings, ribbed brachiopod shells, oolitic grains, and a straight sawn mason edge',
    aspectClass: 'aspect-[4/3]',
    photoNote: 'Illustrative Specimen Visual · Modeled on Mississippian Salem ("Indiana") Limestone masonry',
  },
  'bif-photo': {
    src: bandedIronImg,
    alt: 'Polished museum slab of 2.5-billion-year-old Banded Iron Formation displaying alternating red-brown hematite/jasper and dark metallic magnetite bands',
    aspectClass: 'aspect-[4/3]',
    photoNote: 'Illustrative Specimen Visual · Modeled on Hamersley Basin / Lake Superior Banded Iron Formation',
  },
  'sourdough-photo': {
    src: sourdoughWheatImg,
    alt: 'Crusty sliced sourdough loaf beside golden domesticated wheat ears and wild grass spikelets on a wooden table',
    aspectClass: 'aspect-[4/3]',
    photoNote: 'Illustrative Specimen Visual · Domesticated bread wheat (Triticum aestivum) & fermented sourdough crumb',
  },
  'night-sky-photo': {
    src: nightSkyImg,
    alt: 'Deep-sky night photograph of the constellation Orion showing red supergiant Betelgeuse, blue-white Rigel, Orion’s Belt, and the glowing Orion Nebula',
    aspectClass: 'aspect-[16/9]',
    photoNote: 'Illustrative Specimen Visual · Modeled on wide-field Orion constellation astrophotography',
  },
  'cuneiform-photo': {
    src: cuneiformTabletImg,
    alt: 'Clay proto-cuneiform accounting tablet impressed with stylus wedges and numerical tallies resting on a museum plinth',
    aspectClass: 'aspect-[4/3]',
    photoNote: 'Illustrative Specimen Visual · Modeled on Uruk IV–III administrative clay tablets (c. 3200 BCE)',
  },
};

export function formatDataKindLabel(kind: EvidenceDataKind): string {
  switch (kind) {
    case 'direct-measurement':
      return 'Direct Measurement';
    case 'archival-record':
      return 'Archival Record';
    case 'reconstruction':
    case 'scientific-reconstruction':
      return 'Scientific Reconstruction';
    case 'simulated-data':
      return 'Simulated Data';
    case 'simulated-model':
      return 'Simulated Model';
  }
}

interface InteractivePoint {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
}

interface SpecimenVisualFrameProps {
  kind: AnySpecimenVisualKind;
  caption?: string;
  dataKind?: EvidenceDataKind;
  points?: InteractivePoint[];
  activePointId?: string | null;
  visitedPointIds?: string[];
  onSelectPoint?: (id: string) => void;
}

const SvgSpecimenDiagram: React.FC<{ kind: AnySpecimenVisualKind }> = ({ kind }) => {
  switch (kind) {
    case 'redshift-spectrum':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#0D1B2A]" role="img" aria-label="Laboratory hydrogen spectrum compared with redshifted distant galaxy spectrum">
          <defs>
            <linearGradient id="bh-vis-spec" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4338CA" />
              <stop offset="22%" stopColor="#2563EB" />
              <stop offset="45%" stopColor="#0D9488" />
              <stop offset="68%" stopColor="#EAB308" />
              <stop offset="86%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          <text x="28" y="34" fill="#CBD5E1" fontSize="13" fontFamily="monospace">LABORATORY REFERENCE (z = 0 · Rest Wavelengths)</text>
          <rect x="28" y="46" width="584" height="58" rx="4" fill="url(#bh-vis-spec)" opacity="0.92" />
          {[118, 198, 294, 470].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="46" x2={x} y2="104" stroke="#090F17" strokeWidth="4" />
              <text x={x} y="122" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">
                {['Hδ 410nm', 'Hγ 434nm', 'Hβ 486nm', 'Hα 656nm'][idx]}
              </text>
            </g>
          ))}
          <text x="28" y="168" fill="#FDE68A" fontSize="13" fontFamily="monospace">DISTANT GALAXY SPECTRUM (z = 0.14 · Uniformly Stretched Redward)</text>
          <rect x="28" y="180" width="584" height="58" rx="4" fill="url(#bh-vis-spec)" opacity="0.92" />
          {[168, 252, 356, 548].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="180" x2={x} y2="238" stroke="#090F17" strokeWidth="4" />
              <line x1={[118, 198, 294, 470][idx]} y1="128" x2={x} y2="176" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
            </g>
          ))}
          <text x="28" y="274" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
            Δλ / λ₀ = +0.14 across EVERY line → Space stretched light en route (not just reddening dust)
          </text>
        </svg>
      );

    case 'cmb-blackbody':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#0D1B2A]" role="img" aria-label="COBE FIRAS 2.725 K Cosmic Microwave Background blackbody spectrum">
          <text x="28" y="30" fill="#CBD5E1" fontSize="13" fontFamily="monospace">COBE/FIRAS MICROWAVE SKY SPECTRUM vs. 2.725 K PLANCK CURVE</text>
          <line x1="64" y1="244" x2="596" y2="244" stroke="#475569" strokeWidth="1.5" />
          <line x1="64" y1="54" x2="64" y2="244" stroke="#475569" strokeWidth="1.5" />
          <path
            d="M 74 242 C 122 225, 160 112, 214 78 C 266 48, 326 108, 392 168 C 456 222, 520 238, 588 242"
            fill="none"
            stroke="#14B8A6"
            strokeWidth="3"
          />
          {[
            [110, 224], [148, 152], [184, 96], [218, 76], [254, 72],
            [292, 92], [336, 126], [386, 165], [442, 206], [504, 232], [556, 240],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#F59E0B" stroke="#0D1B2A" strokeWidth="1.5" />
          ))}
          <text x="220" y="60" fill="#FDE68A" fontSize="11" fontFamily="monospace">Peak λ ≈ 1.06 mm (T = 2.7255 ± 0.0006 K)</text>
          <text x="330" y="274" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">Frequency (GHz · Microwave Band)</text>
          <text x="22" y="154" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace" transform="rotate(-90 22 154)">Brightness</text>
        </svg>
      );

    case 'stellar-spectrum':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#0D1B2A]" role="img" aria-label="Comparison of ancient metal-poor halo star versus Sun absorption lines">
          <text x="28" y="34" fill="#CBD5E1" fontSize="13" fontFamily="monospace">STELLAR ABSORPTION BARCODES · TWO GENERATIONS OF STARS</text>
          <text x="28" y="64" fill="#93C5FD" fontSize="12" fontFamily="monospace">Ancient Halo Star (SMSS J0313 · [Fe/H] &lt; −7): Almost only H &amp; He</text>
          <rect x="28" y="74" width="584" height="48" rx="4" fill="#1E293B" stroke="#334155" />
          {[140, 270, 440].map((x) => (
            <line key={x} x1={x} y1="74" x2={x} y2="122" stroke="#38BDF8" strokeWidth="4" />
          ))}
          <text x="28" y="164" fill="#FDE68A" fontSize="12" fontFamily="monospace">Our Sun (4.6 billion yr old · ~2% heavier elements): Rich Fe, Ca, Mg, O forest</text>
          <rect x="28" y="174" width="584" height="48" rx="4" fill="#1E293B" stroke="#334155" />
          {[96, 140, 166, 194, 218, 245, 270, 304, 326, 355, 388, 412, 440, 476, 512, 548].map((x, idx) => (
            <line key={x} x1={x} y1="174" x2={x} y2="222" stroke={idx % 3 === 0 ? '#F59E0B' : '#14B8A6'} strokeWidth={idx % 4 === 0 ? 3.5 : 2} />
          ))}
          <text x="28" y="266" fill="#CBD5E1" fontSize="12" fontFamily="monospace">
            Each generation of stars seeds the next with forged carbon, oxygen, iron, and calcium.
          </text>
        </svg>
      );

    case 'zircon-isochron':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Uranium-lead concordia curve and Patterson meteorite Pb-Pb isochron">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">RADIOMETRIC ISOCHRON · U–Pb ZIRCON &amp; METEORITE CLOCK</text>
          <line x1="68" y1="240" x2="590" y2="240" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="68" y1="54" x2="68" y2="240" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="92" y1="226" x2="556" y2="74" stroke="#0F766E" strokeWidth="2.5" />
          {[
            { x: 120, y: 217, label: 'Canyon Diablo (Fe)' },
            { x: 264, y: 169, label: 'Chondrite A' },
            { x: 398, y: 126, label: 'Chondrite B' },
            { x: 526, y: 84, label: 'Ocean Sediment / Crust' },
          ].map((pt) => (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="5.5" fill="#C47A14" stroke="#FCFBF7" strokeWidth="1.5" />
              <text x={pt.x + 8} y={pt.y + 4} fill="#10253A" fontSize="11" fontFamily="monospace">{pt.label}</text>
            </g>
          ))}
          <text x="320" y="272" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">²⁰⁶Pb / ²⁰⁴Pb → Slope locks Solar System solids to 4.567 Gyr &amp; Earth to ~4.54 Gyr</text>
        </svg>
      );

    case 'plate-stripes':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Symmetric magnetic stripes across a mid-ocean spreading ridge">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">SEAFLOOR MAGNETIC STRIPES · MID-ATLANTIC RIDGE CROSS-SECTION</text>
          {[
            { x: 64, w: 38, normal: true },
            { x: 102, w: 28, normal: false },
            { x: 130, w: 46, normal: true },
            { x: 176, w: 36, normal: false },
            { x: 212, w: 54, normal: true },
            { x: 266, w: 26, normal: false },
            { x: 292, w: 56, normal: true },
            { x: 348, w: 26, normal: false },
            { x: 374, w: 54, normal: true },
            { x: 428, w: 36, normal: false },
            { x: 464, w: 46, normal: true },
            { x: 510, w: 28, normal: false },
            { x: 538, w: 38, normal: true },
          ].map((s, idx) => (
            <rect
              key={idx}
              x={s.x}
              y="76"
              width={s.w}
              height="136"
              fill={s.normal ? '#10253A' : '#E2DDD1'}
              stroke="#FCFBF7"
              strokeWidth="1"
            />
          ))}
          <line x1="320" y1="54" x2="320" y2="232" stroke="#C47A14" strokeWidth="3" strokeDasharray="5 4" />
          <text x="320" y="50" textAnchor="middle" fill="#C47A14" fontSize="12" fontWeight="700" fontFamily="monospace">MID-OCEAN RIDGE (0 Myr · Rising Basalt)</text>
          <text x="145" y="252" textAnchor="middle" fill="#10253A" fontSize="11" fontFamily="monospace">← Older Crust Moving West</text>
          <text x="495" y="252" textAnchor="middle" fill="#10253A" fontSize="11" fontFamily="monospace">Older Crust Moving East →</text>
          <text x="320" y="278" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Mirror-image normal (dark) &amp; reversed (pale) basalt bands prove seafloor spreading</text>
        </svg>
      );

    case 'kt-iridium':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Gubbio Italy K-Pg boundary clay layer showing 30-to-100x iridium anomaly">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">K–Pg BOUNDARY STRATA (66.02 Myr ago) · GUBBIO CLAY &amp; IRIDIUM SPIKE</text>
          <rect x="44" y="56" width="230" height="72" fill="#E8E3D5" stroke="#94A3B8" />
          <text x="58" y="88" fill="#10253A" fontSize="12" fontWeight="600">Paleogene Limestone</text>
          <text x="58" y="108" fill="#475569" fontSize="11">Tiny survivor plankton only</text>
          <rect x="44" y="128" width="230" height="22" fill="#92400E" />
          <text x="58" y="143" fill="#FEF3C7" fontSize="11" fontFamily="monospace">1–2 cm Boundary Clay (Shocked Quartz)</text>
          <rect x="44" y="150" width="230" height="90" fill="#D6D1C2" stroke="#94A3B8" />
          <text x="58" y="188" fill="#10253A" fontSize="12" fontWeight="600">Cretaceous Limestone</text>
          <text x="58" y="208" fill="#475569" fontSize="11">Large diverse foraminifera</text>
          <line x1="330" y1="240" x2="590" y2="240" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="330" y1="56" x2="330" y2="240" stroke="#94A3B8" strokeWidth="1.5" />
          <polyline points="340,224 344,162 560,139 346,120 340,66" fill="none" stroke="#C47A14" strokeWidth="3" />
          <circle cx="560" cy="139" r="5" fill="#92400E" />
          <text x="415" y="126" fill="#92400E" fontSize="12" fontWeight="700" fontFamily="monospace">30×–100× Iridium Spike</text>
          <text x="460" y="268" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Iridium Concentration (parts per billion · log scale)</text>
        </svg>
      );

    case 'migration-sea-level':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#EFF5F5]" role="img" aria-label="Pleistocene low sea level exposing Sunda and Sahul shelves with deep Wallacea straits">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">PLEISTOCENE SEA LEVEL (−100 m) · SUNDA, WALLACEA &amp; SAHUL</text>
          <path d="M 40 72 L 220 72 L 250 130 L 210 190 L 120 212 L 40 190 Z" fill="#D5CCB8" stroke="#0F766E" strokeWidth="2" />
          <text x="115" y="138" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700">SUNDA SHELF</text>
          <text x="115" y="156" textAnchor="middle" fill="#475569" fontSize="11">(Mainland SE Asia)</text>
          <ellipse cx="305" cy="126" rx="22" ry="14" fill="#E6DEC8" stroke="#64748B" />
          <ellipse cx="352" cy="166" rx="20" ry="12" fill="#E6DEC8" stroke="#64748B" />
          <text x="328" y="96" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700" fontFamily="monospace">DEEP WALLACEA STRAITS</text>
          <text x="328" y="206" textAnchor="middle" fill="#0F766E" fontSize="11" fontFamily="monospace">&gt;70 km Open Water</text>
          <path d="M 418 92 L 594 84 L 604 236 L 444 248 L 404 176 Z" fill="#D5CCB8" stroke="#0F766E" strokeWidth="2" />
          <text x="510" y="156" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700">SAHUL</text>
          <text x="510" y="174" textAnchor="middle" fill="#475569" fontSize="11">(Australia + New Guinea)</text>
          <path d="M 228 148 Q 305 128 352 164 T 432 160" fill="none" stroke="#C47A14" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="468" cy="148" r="5" fill="#C47A14" />
          <text x="468" y="136" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700" fontFamily="monospace">Madjedbebe (~65 kyr ago)</text>
          <text x="320" y="280" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Even at Ice-Age low sea level, deep ocean trenches separated Sunda from Sahul → Watercraft required</text>
        </svg>
      );

    case 'rachis-seeds':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Comparison of wild smooth shattering rachis scar versus domesticated jagged non-shattering rachis scar">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">ARCHAEOBOTANY · WILD vs. DOMESTICATED CEREAL RACHIS SCARS</text>
          <rect x="34" y="54" width="268" height="196" rx="8" fill="#F6F2E9" stroke="#D5CCB8" />
          <text x="168" y="80" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700">WILD WHEAT / BARLEY</text>
          <path d="M 142 190 L 146 122 C 154 114, 182 114, 190 122 L 194 190 Z" fill="#C4A46C" stroke="#785A28" strokeWidth="2" />
          <path d="M 146 122 C 158 112, 178 112, 190 122" fill="none" stroke="#0F766E" strokeWidth="4" />
          <text x="168" y="218" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700" fontFamily="monospace">SMOOTH ABSCISSION SCAR</text>
          <text x="168" y="236" textAnchor="middle" fill="#475569" fontSize="11">Shatters naturally to scatter seeds</text>

          <rect x="338" y="54" width="268" height="196" rx="8" fill="#F6F2E9" stroke="#D5CCB8" />
          <text x="472" y="80" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700">DOMESTICATED CEREAL</text>
          <path d="M 446 190 L 450 124 L 460 112 L 470 126 L 480 110 L 490 124 L 494 190 Z" fill="#C4A46C" stroke="#785A28" strokeWidth="2" />
          <polyline points="450,124 460,112 470,126 480,110 490,124" fill="none" stroke="#C47A14" strokeWidth="4" />
          <text x="472" y="218" textAnchor="middle" fill="#C47A14" fontSize="11" fontWeight="700" fontFamily="monospace">JAGGED TORN THRESHING SCAR</text>
          <text x="472" y="236" textAnchor="middle" fill="#475569" fontSize="11">Stays on stalk until humans thresh it</text>
          <text x="320" y="278" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Microscopic charred rachis bases track domestication over 2,000–3,000 years across Southwest Asia</text>
        </svg>
      );

    case 'city-plans':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Comparative schematic street plans of Uruk, Mohenjo-daro, and Teotihuacan">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">COMPARATIVE URBAN PLANS · DIFFERENT SOLUTIONS TO CITY LIFE</text>
          <g transform="translate(32,52)">
            <rect width="176" height="192" rx="6" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="88" y="24" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">URUK (c. 3100 BCE)</text>
            <rect x="52" y="42" width="72" height="52" fill="#C47A14" opacity="0.28" stroke="#C47A14" strokeWidth="2" />
            <text x="88" y="72" textAnchor="middle" fill="#92400E" fontSize="10" fontFamily="monospace">Eanna Temple</text>
            <path d="M 18 148 Q 76 112 158 140" fill="none" stroke="#0F766E" strokeWidth="5" />
            <text x="88" y="176" textAnchor="middle" fill="#475569" fontSize="10">Canals &amp; temple bureaucracy</text>
          </g>
          <g transform="translate(232,52)">
            <rect width="176" height="192" rx="6" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="88" y="24" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">MOHENJO-DARO (2500 BCE)</text>
            {[54, 86, 118].map((y) => (
              <line key={y} x1="22" y1={y} x2="154" y2={y} stroke="#0F766E" strokeWidth="2.5" />
            ))}
            {[46, 88, 130].map((x) => (
              <line key={x} x1={x} y1="42" x2={x} y2="146" stroke="#0F766E" strokeWidth="2.5" />
            ))}
            <text x="88" y="176" textAnchor="middle" fill="#475569" fontSize="10">Baked-brick drains, no royal palace</text>
          </g>
          <g transform="translate(432,52)">
            <rect width="176" height="192" rx="6" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="88" y="24" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">TEOTIHUACAN (400 CE)</text>
            <line x1="88" y1="38" x2="88" y2="154" stroke="#10253A" strokeWidth="7" />
            <rect x="24" y="54" width="44" height="36" fill="#CBD5E1" stroke="#64748B" />
            <rect x="108" y="54" width="44" height="36" fill="#CBD5E1" stroke="#64748B" />
            <rect x="24" y="106" width="44" height="36" fill="#CBD5E1" stroke="#64748B" />
            <rect x="108" y="106" width="44" height="36" fill="#CBD5E1" stroke="#64748B" />
            <text x="88" y="176" textAnchor="middle" fill="#475569" fontSize="10">Grid + multi-family apartments</text>
          </g>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Urban density does not force one single political form—sanitation, temples, and housing varied widely</text>
        </svg>
      );

    case 'shipwreck-cargo':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#EFF5F5]" role="img" aria-label="Uluburun Late Bronze Age shipwreck cargo provenance map">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">ULUBURUN SHIPWRECK (c. 1320 BCE) · LONG-DISTANCE BRONZE NETWORK</text>
          {[
            { x: 118, y: 112, label: 'Baltic Amber', color: '#C47A14' },
            { x: 516, y: 92, label: 'Central Asian Tin', color: '#0F766E' },
            { x: 432, y: 174, label: 'Cyprus Copper (10 t)', color: '#B45309' },
            { x: 242, y: 222, label: 'Nubian Ebony & Ivory', color: '#10253A' },
          ].map((node) => (
            <g key={node.label}>
              <line x1={node.x} y1={node.y} x2="320" y2="160" stroke={node.color} strokeWidth="2.5" strokeDasharray="5 3" />
              <circle cx={node.x} cy={node.y} r="7" fill={node.color} />
              <text x={node.x} y={node.y - 14} textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">{node.label}</text>
            </g>
          ))}
          <circle cx="320" cy="160" r="14" fill="#10253A" stroke="#F59E0B" strokeWidth="3" />
          <text x="320" y="196" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700" fontFamily="monospace">Uluburun Wreck (Southern Turkey)</text>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">10 tons Cu + 1 ton Sn (exact 10:1 bronze recipe) sourced thousands of km apart via lead/tin isotopes</text>
        </svg>
      );

    case 'keeling-ice-core':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="EPICA Antarctic ice core CO2 record seamlessly overlapping with Mauna Loa direct measurements">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">ANTARCTIC ICE CORES (800 kyr) + MAUNA LOA CO₂ (1958–PRESENT)</text>
          <line x1="64" y1="238" x2="594" y2="238" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="64" y1="54" x2="64" y2="238" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="64" y1="158" x2="594" y2="158" stroke="#CBD5E1" strokeDasharray="4 4" />
          <text x="72" y="152" fill="#64748B" fontSize="10" fontFamily="monospace">280 ppm Pre-industrial Ceiling</text>
          <polyline
            points="72,194 110,162 145,212 186,166 230,218 272,168 318,216 364,170 408,214 452,162 496,210 530,162"
            fill="none"
            stroke="#0F766E"
            strokeWidth="2.5"
          />
          <polyline points="530,162 552,140 572,102 586,66" fill="none" stroke="#C47A14" strokeWidth="3.5" />
          <circle cx="586" cy="66" r="5" fill="#C47A14" />
          <text x="515" y="72" fill="#92400E" fontSize="11" fontWeight="700" fontFamily="monospace">&gt;425 ppm</text>
          <text x="515" y="88" fill="#92400E" fontSize="10" fontFamily="monospace">+ falling δ¹³C</text>
          <text x="328" y="272" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">800,000 yr Ice-Age Cycles (180–280 ppm) → Post-1850 Vertical Spike (Fossil Carbon Isotope Match)</text>
        </svg>
      );

    case 'climate-fingerprints':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Comparison of solar warming fingerprint versus greenhouse warming fingerprint">
          <text x="28" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">DIAGNOSTIC FINGERPRINT · SOLAR OUTPUT vs. GREENHOUSE TRAPPING</text>
          <g transform="translate(36,52)">
            <rect width="268" height="194" rx="6" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="134" y="24" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">IF A BRIGHTER SUN CAUSED IT</text>
            <rect x="28" y="42" width="212" height="58" fill="#FDE68A" stroke="#D97706" />
            <text x="134" y="75" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700">Stratosphere WARMS ↑</text>
            <rect x="28" y="106" width="212" height="58" fill="#FDBA74" stroke="#EA580C" />
            <text x="134" y="139" textAnchor="middle" fill="#9A3412" fontSize="11" fontWeight="700">Troposphere WARMS ↑</text>
            <text x="134" y="182" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="monospace">Contradicted by Radiosonde &amp; Satellite Data</text>
          </g>
          <g transform="translate(336,52)">
            <rect width="268" height="194" rx="6" fill="#F6F2E9" stroke="#0F766E" strokeWidth="2" />
            <text x="134" y="24" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="700">OBSERVED GREENHOUSE SIGNAL</text>
            <rect x="28" y="42" width="212" height="58" fill="#BAE6FD" stroke="#0284C7" />
            <text x="134" y="75" textAnchor="middle" fill="#075985" fontSize="11" fontWeight="700">Stratosphere COOLS ↓ (Observed)</text>
            <rect x="28" y="106" width="212" height="58" fill="#FDBA74" stroke="#EA580C" />
            <text x="134" y="139" textAnchor="middle" fill="#9A3412" fontSize="11" fontWeight="700">Troposphere WARMS ↑ (Observed)</text>
            <text x="134" y="182" textAnchor="middle" fill="#0F766E" fontSize="10" fontFamily="monospace">Heat trapped lower → Upper air radiates cooler</text>
          </g>
        </svg>
      );

    case 'steel-spoon-gold-ring':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#F6F2E9]" role="img" aria-label="Stainless steel spoon and gold wedding band showing cosmic origins of iron, chromium, and gold">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">AT-HOME SPECIMEN · STAINLESS STEEL SPOON &amp; GOLD RING</text>
          <ellipse cx="170" cy="150" rx="74" ry="44" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          <rect x="240" y="140" width="166" height="20" rx="10" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          <text x="230" y="220" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Fe + Cr + Ni Alloy</text>
          <text x="230" y="238" textAnchor="middle" fill="#475569" fontSize="11">Type Ia &amp; Core-Collapse Supernovae</text>
          <circle cx="512" cy="150" r="52" fill="none" stroke="#D97706" strokeWidth="18" />
          <circle cx="512" cy="150" r="52" fill="none" stroke="#FDE68A" strokeWidth="4" />
          <text x="512" y="224" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">Au (Z = 79)</text>
          <text x="512" y="242" textAnchor="middle" fill="#475569" fontSize="11">Neutron-Star Merger r-Process</text>
        </svg>
      );

    case 'granite-vs-curbstone':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#F6F2E9]" role="img" aria-label="Speckled granite slab compared with layered sedimentary limestone curbstone">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">AT-HOME SPECIMEN · SPECKLED GRANITE vs. LAYERED SEDIMENTARY STONE</text>
          <rect x="44" y="56" width="248" height="176" rx="8" fill="#E2DDD1" stroke="#64748B" strokeWidth="2" />
          {[
            [72, 86, '#10253A'], [110, 102, '#F472B6'], [154, 88, '#F8FAFC'], [198, 104, '#10253A'], [246, 94, '#F472B6'],
            [88, 138, '#F8FAFC'], [134, 146, '#10253A'], [182, 132, '#F472B6'], [228, 148, '#F8FAFC'], [262, 134, '#10253A'],
            [76, 188, '#F472B6'], [124, 194, '#F8FAFC'], [172, 186, '#10253A'], [220, 196, '#F472B6'], [258, 184, '#F8FAFC'],
          ].map(([x, y, fill], i) => (
            <rect key={i} x={Number(x)} y={Number(y)} width="16" height="14" rx="2" fill={String(fill)} opacity="0.85" />
          ))}
          <text x="168" y="254" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Interlocking Crystals (Granite · Magma)</text>

          <rect x="348" y="56" width="248" height="176" rx="8" fill="#EAE4D3" stroke="#64748B" strokeWidth="2" />
          {[92, 128, 164, 200].map((y) => (
            <line key={y} x1="348" y1={y} x2="596" y2={y} stroke="#94A3B8" strokeWidth="2" strokeDasharray="6 3" />
          ))}
          <circle cx="426" cy="112" r="8" fill="none" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="518" cy="148" r="10" fill="none" stroke="#0F766E" strokeWidth="2.5" />
          <text x="472" y="254" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Bedding &amp; Shell Grains (Sedimentary)</text>
        </svg>
      );

    case 'rusty-nail-and-leaf':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#F6F2E9]" role="img" aria-label="Green leaf performing oxygenic photosynthesis alongside an oxidized rusty iron nail">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">AT-HOME SPECIMEN · GREEN LEAF &amp; RUSTY IRON NAIL</text>
          <path d="M 96 206 C 102 102, 206 72, 272 94 C 254 180, 178 228, 96 206 Z" fill="#0F766E" opacity="0.85" stroke="#134E4A" strokeWidth="2.5" />
          <line x1="96" y1="206" x2="256" y2="104" stroke="#CCFBF1" strokeWidth="2.5" />
          <text x="184" y="246" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="700">Chloroplasts (Endosymbiotic Cyanobacteria)</text>
          <path d="M 284 148 Q 332 128 378 148" fill="none" stroke="#C47A14" strokeWidth="3" strokeDasharray="5 4" />
          <text x="332" y="128" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700" fontFamily="monospace">Free O₂ (21%)</text>
          <rect x="404" y="136" width="184" height="22" rx="4" fill="#9A3412" stroke="#7C2D12" strokeWidth="2" />
          <rect x="394" y="122" width="16" height="50" rx="3" fill="#7C2D12" />
          <text x="494" y="246" textAnchor="middle" fill="#9A3412" fontSize="12" fontWeight="700">Fe₂O₃ Rust · Same Reaction as 2.4 Gyr Banded Iron</text>
        </svg>
      );

    case 'kitchen-knife-words':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#F6F2E9]" role="img" aria-label="Everyday kitchen tools and borrowed language words showing cumulative culture">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">AT-HOME SPECIMEN · EVERYDAY TOOLS &amp; DEEP BORROWED WORDS</text>
          <path d="M 62 146 L 284 114 L 298 160 L 62 166 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
          <rect x="298" y="126" width="114" height="32" rx="8" fill="#78350F" />
          <text x="234" y="204" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Hafted Edge: 3.3 Myr Stone → Steel Metallurgy</text>
          <rect x="444" y="76" width="164" height="148" rx="8" fill="#FCFBF7" stroke="#0F766E" strokeWidth="2" />
          <text x="526" y="106" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="700" fontFamily="monospace">SHARED LEXICON</text>
          <text x="526" y="134" textAnchor="middle" fill="#10253A" fontSize="12">• Sugar (Sanskrit)</text>
          <text x="526" y="158" textAnchor="middle" fill="#10253A" fontSize="12">• Coffee (Arabic)</text>
          <text x="526" y="182" textAnchor="middle" fill="#10253A" fontSize="12">• Tomato (Nahuatl)</text>
          <text x="526" y="206" textAnchor="middle" fill="#10253A" fontSize="12">• Tea (Min Chinese)</text>
        </svg>
      );

    case 'tomato-pepper-coin':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#F6F2E9]" role="img" aria-label="Tomato, chili pepper, and stamped coin illustrating the Columbian Exchange and monetary networks">
          <text x="24" y="30" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">AT-HOME SPECIMEN · TOMATO, CHILI PEPPER &amp; STAMPED COIN</text>
          <circle cx="144" cy="150" r="52" fill="#DC2626" stroke="#991B1B" strokeWidth="3" />
          <path d="M 144 96 L 136 82 M 144 96 L 154 84 M 144 96 L 144 78" stroke="#15803D" strokeWidth="4" />
          <text x="144" y="232" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Tomato (Andes / Mexico)</text>

          <path d="M 278 186 C 296 116, 352 96, 376 114 C 362 164, 326 202, 278 186 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="3" />
          <text x="328" y="232" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Chili Pepper (Americas)</text>

          <circle cx="508" cy="150" r="52" fill="#E2E8F0" stroke="#64748B" strokeWidth="4" />
          <circle cx="508" cy="150" r="40" fill="none" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="2" />
          <text x="508" y="156" textAnchor="middle" fill="#10253A" fontSize="16" fontWeight="700" fontFamily="monospace">Ag · Cu</text>
          <text x="508" y="232" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Stamped Currency</text>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Post-1492 maritime networks linked New World crops &amp; silver to Eurasian and African cuisines</text>
        </svg>
      );

    default:
      return null;
  }
};

export const SpecimenVisualFrame: React.FC<SpecimenVisualFrameProps> = ({
  kind,
  caption,
  dataKind,
  points = [],
  activePointId,
  visitedPointIds = [],
  onSelectPoint,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSpec = PHOTO_SPECIMENS[kind];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
      <div className="relative w-full h-[146px] sm:h-[196px] bg-slate-900 overflow-hidden">
        {photoSpec && !imgFailed ? (
          <img
            src={photoSpec.src}
            alt={photoSpec.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover select-none"
          />
        ) : photoSpec && imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#10253A] text-slate-200">
            <p className="text-sm font-serif font-semibold">Specimen visual unavailable</p>
            <p className="text-xs text-slate-300 mt-1 max-w-md">{photoSpec.alt}</p>
          </div>
        ) : (
          <SvgSpecimenDiagram kind={kind} />
        )}

        {dataKind && (
          <span className="pointer-events-none absolute top-2 right-2 rounded-md bg-slate-950/75 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-teal-200 font-semibold backdrop-blur-xs">
            {formatDataKindLabel(dataKind)}
          </span>
        )}

        {points.map((pt, idx) => {
          const isActive = activePointId === pt.id;
          const isVisited = visitedPointIds.includes(pt.id);
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => onSelectPoint?.(pt.id)}
              aria-label={`Inspect ${pt.label}`}
              data-testid={`specimen-hotspot-${pt.id}`}
              style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono text-xs font-bold flex items-center justify-center transition-transform cursor-pointer shadow-md border-2 ${
                isActive
                  ? 'bg-[#C47A14] text-white border-white scale-110 ring-4 ring-[#C47A14]/35'
                  : isVisited
                    ? 'bg-[#0F766E] text-white border-white hover:scale-105'
                    : 'bg-[#10253A]/90 text-[#FCFBF7] border-amber-300 hover:scale-110'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {caption && (
        <div className="px-3 py-1.5 border-t border-slate-200/80 dark:border-slate-800">
          <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300 line-clamp-2">
            {caption}
          </p>
        </div>
      )}
    </div>
  );
};

export function hotspotsToPoints(hotspots: BhHotspot[] | BhNoticeClue[] | undefined): InteractivePoint[] {
  if (!hotspots) return [];
  return hotspots.map((h) => ({
    id: h.id,
    label: h.label,
    xPct: h.xPct,
    yPct: h.yPct,
  }));
}
