import React, { useState } from 'react';
import type { BioSpecimenHotspot, BioVisualKind, EvidenceDataKind } from '../../../types/curriculum';
import { formatDataKindLabel } from '../bighistory/specimenVisuals';

import woodenSpoonImg from '../../../assets/images/bio_wooden_spoon_grain_1796260673510.jpg';
import treeFenceImg from '../../../assets/images/bio_tree_swallowing_fence_1796260673397.jpg';
import beanDarkImg from '../../../assets/images/bio_sprouting_bean_dark_1796260675617.jpg';
import bracketFungusImg from '../../../assets/images/bio_bracket_fungus_log_1796260675252.jpg';
import plantCellImg from '../../../assets/images/bio_plant_cell_micrograph_1796260679624.jpg';
import robinsLawnImg from '../../../assets/images/bio_robins_patch_lawn_1796260677586.jpg';

const BIO_PHOTO_MAP: Partial<
  Record<BioVisualKind, { src: string; alt: string; aspectClass: string; visualNote: string }>
> = {
  'wooden-spoon-photo': {
    src: woodenSpoonImg,
    alt: 'Hand-carved maple wooden spoon resting beside a wood cross-section disc showing concentric annual growth rings on linen paper',
    aspectClass: 'aspect-[4/3]',
    visualNote: 'Illustrative Specimen Visual · Carved maple wood & annual growth rings',
  },
  'tree-fence-photo': {
    src: treeFenceImg,
    alt: 'Mature deciduous tree trunk organically growing around and partially engulfing a weathered metal chain-link fence',
    aspectClass: 'aspect-[4/3]',
    visualNote: 'Illustrative Field Visual · Secondary cambium growth engulfing metal fence',
  },
  'bean-dark-photo': {
    src: beanDarkImg,
    alt: 'Side-by-side comparison of a tall pale etiolated bean seedling sprouted in complete darkness beside a sturdy green leafy bean seedling grown in sunlight',
    aspectClass: 'aspect-[4/3]',
    visualNote: 'Illustrative Lab Visual · Dark-sprouted vs. sunlit Phaseolus vulgaris seedlings',
  },
  'bracket-fungus-photo': {
    src: bracketFungusImg,
    alt: 'Layered fan-shaped turkey-tail bracket fungi (Trametes versicolor) and white mycelial threads colonizing a mossy fallen hardwood branch',
    aspectClass: 'aspect-[4/3]',
    visualNote: 'Illustrative Field Visual · White-rot bracket fungus (Trametes versicolor) & mycelium',
  },
  'plant-cell-micrograph': {
    src: plantCellImg,
    alt: 'Brightfield 400x light micrograph of living freshwater Elodea leaf cells showing rigid rectangular cell walls, green chloroplasts, and central vacuoles',
    aspectClass: 'aspect-[4/3]',
    visualNote: 'Illustrative Optical Micrograph · Freshwater Elodea leaf cells (~400×)',
  },
  'robins-lawn-photo': {
    src: robinsLawnImg,
    alt: 'Five American robins gathered closely together foraging on one damp dark-green patch of park lawn beside drier sun-baked grass',
    aspectClass: 'aspect-[16/9]',
    visualNote: 'Illustrative Field Visual · American robins (Turdus migratorius) foraging on damp lawn patch',
  },
};

const BioSvgDiagram: React.FC<{ kind: BioVisualKind }> = ({ kind }) => {
  switch (kind) {
    case 'cell-comparison-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Scale comparison of bacterial, fungal, plant, and animal cells">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">CELLULAR ARCHITECTURE ACROSS FOUR KINGDOMS (SHARED MEMBRANES &amp; RIBOSOMES)</text>
          {/* Bacterium */}
          <g transform="translate(26,52)">
            <rect width="132" height="196" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="66" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">BACTERIUM (2 µm)</text>
            <rect x="34" y="54" width="64" height="100" rx="32" fill="#CCFBF1" stroke="#0F766E" strokeWidth="3" />
            <path d="M 52 84 C 76 78, 54 110, 74 126" fill="none" stroke="#10253A" strokeWidth="2.5" />
            <text x="66" y="176" textAnchor="middle" fill="#475569" fontSize="10">No nucleus · DNA loop</text>
          </g>
          {/* Fungus (Yeast) */}
          <g transform="translate(174,52)">
            <rect width="132" height="196" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="66" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">YEAST FUNGUS (8 µm)</text>
            <ellipse cx="66" cy="108" rx="40" ry="46" fill="#FEF3C7" stroke="#B45309" strokeWidth="3.5" />
            <circle cx="58" cy="96" r="14" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
            <circle cx="80" cy="124" r="12" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
            <text x="66" y="176" textAnchor="middle" fill="#475569" fontSize="10">Chitin wall · Nucleus</text>
          </g>
          {/* Plant */}
          <g transform="translate(322,52)">
            <rect width="132" height="196" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="66" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">PLANT CELL (50 µm)</text>
            <rect x="22" y="48" width="88" height="108" rx="6" fill="#DCFCE7" stroke="#15803D" strokeWidth="4" />
            <rect x="38" y="68" width="56" height="68" rx="14" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1.5" />
            <circle cx="32" cy="64" r="5" fill="#15803D" />
            <circle cx="98" cy="76" r="5" fill="#15803D" />
            <circle cx="34" cy="136" r="5" fill="#15803D" />
            <circle cx="96" cy="136" r="5" fill="#15803D" />
            <text x="66" y="176" textAnchor="middle" fill="#475569" fontSize="10">Cellulose · Chloroplasts</text>
          </g>
          {/* Animal */}
          <g transform="translate(470,52)">
            <rect width="144" height="196" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="72" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">ANIMAL CELL (25 µm)</text>
            <path d="M 32 104 C 28 60, 114 54, 118 104 C 122 146, 38 158, 32 104 Z" fill="#FFE4E6" stroke="#BE123C" strokeWidth="2.5" />
            <circle cx="72" cy="102" r="18" fill="#FECDD3" stroke="#9F1239" strokeWidth="2" />
            <ellipse cx="48" cy="122" rx="8" ry="4" fill="#F59E0B" />
            <ellipse cx="96" cy="88" rx="8" ry="4" fill="#F59E0B" />
            <text x="72" y="176" textAnchor="middle" fill="#475569" fontSize="10">Flexible membrane only</text>
          </g>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">All four share lipid plasma membranes, DNA, RNA, and ribosomes—evidence of common ancestry</text>
        </svg>
      );

    case 'membrane-osmosis-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Plant cell turgid in pure water versus plasmolyzed in concentrated salt water">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">OSMOSIS ACROSS A SELECTIVELY PERMEABLE MEMBRANE (PLANT CELL)</text>
          <g transform="translate(36,50)">
            <rect width="268" height="196" rx="8" fill="#EFF6FF" stroke="#93C5FD" />
            <text x="134" y="22" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="700">PURE WATER (HYPOTONIC)</text>
            <rect x="64" y="42" width="140" height="106" rx="8" fill="#DCFCE7" stroke="#15803D" strokeWidth="5" />
            <rect x="76" y="54" width="116" height="82" rx="14" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <text x="134" y="99" textAnchor="middle" fill="#075985" fontSize="11" fontWeight="700">Swollen Vacuole (Turgid)</text>
            <text x="134" y="174" textAnchor="middle" fill="#10253A" fontSize="11">Net H₂O enters → Wall resists bursting</text>
          </g>
          <g transform="translate(336,50)">
            <rect width="268" height="196" rx="8" fill="#FEF3C7" stroke="#F59E0B" />
            <text x="134" y="22" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">SALTWATER (HYPERTONIC)</text>
            <rect x="64" y="42" width="140" height="106" rx="8" fill="#F8FAFC" stroke="#15803D" strokeWidth="5" />
            <path d="M 96 68 Q 134 80 172 68 Q 162 96 172 124 Q 134 112 96 124 Q 106 96 96 68 Z" fill="#BBF7D0" stroke="#0F766E" strokeWidth="2" />
            <text x="134" y="100" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Plasmolyzed</text>
            <text x="134" y="174" textAnchor="middle" fill="#10253A" fontSize="11">Net H₂O exits → Membrane pulls away</text>
          </g>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Water diffuses across aquaporins down its water-potential gradient—no pump pushes it</text>
        </svg>
      );

    case 'sa-volume-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Surface area to volume ratio shrinking as cell radius triples">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">WHY CELLS STAY SMALL · SURFACE AREA (L²) vs. METABOLIC VOLUME (L³)</text>
          <rect x="74" y="148" width="44" height="44" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.5" />
          <text x="96" y="216" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">L = 1 unit</text>
          <text x="96" y="234" textAnchor="middle" fill="#0F766E" fontSize="11" fontFamily="monospace">SA/V = 6.0</text>

          <rect x="218" y="104" width="88" height="88" fill="#FEF3C7" stroke="#C47A14" strokeWidth="2.5" />
          <text x="262" y="216" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">L = 2 units</text>
          <text x="262" y="234" textAnchor="middle" fill="#92400E" fontSize="11" fontFamily="monospace">SA/V = 3.0</text>

          <rect x="412" y="60" width="132" height="132" fill="#FFE4E6" stroke="#BE123C" strokeWidth="2.5" />
          <circle cx="478" cy="126" r="24" fill="#FDA4AF" opacity="0.7" />
          <text x="478" y="130" textAnchor="middle" fill="#881337" fontSize="10" fontWeight="700">O₂ starved</text>
          <text x="478" y="216" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">L = 3 units</text>
          <text x="478" y="234" textAnchor="middle" fill="#BE123C" fontSize="11" fontFamily="monospace">SA/V = 2.0 (3× slower supply)</text>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Large organisms divide into trillions of tiny cells (plus folded membranes) to keep diffusion distances short</text>
        </svg>
      );

    case 'enzyme-atp-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Enzyme lowering activation energy barrier without altering net free energy change">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">ENZYME CATALYSIS · LOWERING ACTIVATION ENERGY (Eₐ) AT 37 °C</text>
          <line x1="66" y1="238" x2="590" y2="238" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="66" y1="52" x2="66" y2="238" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M 88 156 C 170 156, 224 58, 314 58 C 402 58, 434 212, 558 212" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 4" />
          <path d="M 88 156 C 180 156, 232 116, 314 116 C 392 116, 438 212, 558 212" fill="none" stroke="#0F766E" strokeWidth="3.5" />
          <text x="314" y="49" textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="monospace">Uncatalyzed Eₐ (Too slow at body temp)</text>
          <text x="314" y="106" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700" fontFamily="monospace">With Enzyme (Lower transition-state barrier)</text>
          <text x="114" y="146" fill="#10253A" fontSize="11" fontWeight="700">Reactants</text>
          <text x="518" y="202" fill="#10253A" fontSize="11" fontWeight="700">Products</text>
          <text x="328" y="272" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Enzymes speed reactions millions-fold by stabilizing the transition state—they do NOT change ΔG or get consumed</text>
        </svg>
      );

    case 'leaf-stomata-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Leaf cross-section showing chloroplasts, air spaces, and stomatal guard cells trading CO2 for water vapor">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">LEAF CROSS-SECTION · THE CARBON-WATER TRADE-OFF AT STOMATA</text>
          <rect x="44" y="54" width="552" height="22" fill="#E2E8F0" stroke="#64748B" />
          <text x="320" y="69" textAnchor="middle" fill="#10253A" fontSize="11" fontFamily="monospace">Waxy Cuticle &amp; Upper Epidermis (Blocks uncontrolled drying)</text>
          {[68, 128, 188, 248, 308, 368, 428, 488, 548].map((x) => (
            <g key={x}>
              <rect x={x} y="78" width="44" height="66" rx="4" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.5" />
              <circle cx={x + 14} cy="96" r="4" fill="#15803D" />
              <circle cx={x + 30} cy="112" r="4" fill="#15803D" />
              <circle cx={x + 16} cy="128" r="4" fill="#15803D" />
            </g>
          ))}
          <rect x="44" y="148" width="552" height="58" fill="#F0FDF4" stroke="#BBF7D0" />
          <text x="320" y="182" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">Spongy Mesophyll Air Spaces (CO₂ diffuses to wet cell walls)</text>
          <rect x="44" y="206" width="218" height="22" fill="#E2E8F0" stroke="#64748B" />
          <rect x="378" y="206" width="218" height="22" fill="#E2E8F0" stroke="#64748B" />
          <ellipse cx="282" cy="217" rx="18" ry="12" fill="#0F766E" />
          <ellipse cx="358" cy="217" rx="18" ry="12" fill="#0F766E" />
          <text x="320" y="246" textAnchor="middle" fill="#C47A14" fontSize="11" fontWeight="700" fontFamily="monospace">↑ CO₂ IN   |   OPEN STOMA   |   H₂O VAPOR OUT ↓</text>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">For every 1 molecule of CO₂ captured, a typical C₃ leaf loses ~200–400 molecules of water vapor</text>
        </svg>
      );

    case 'xylem-phloem-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Xylem lifting water under negative tension while phloem pushes sucrose from source leaves to sinks">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">PLANT VASCULAR PLUMBING · XYLEM (TENSION PULL) vs. PHLOEM (PRESSURE FLOW)</text>
          <rect x="90" y="54" width="180" height="190" rx="8" fill="#EFF6FF" stroke="#0284C7" strokeWidth="2.5" />
          <text x="180" y="78" textAnchor="middle" fill="#075985" fontSize="12" fontWeight="700">XYLEM (Dead Tubes)</text>
          <line x1="180" y1="220" x2="180" y2="96" stroke="#0284C7" strokeWidth="5" strokeDasharray="8 5" />
          <polygon points="180,86 171,102 189,102" fill="#0284C7" />
          <text x="180" y="236" textAnchor="middle" fill="#075985" fontSize="11">One-way UP: H₂O + Minerals</text>

          <rect x="370" y="54" width="180" height="190" rx="8" fill="#FEF3C7" stroke="#C47A14" strokeWidth="2.5" />
          <text x="460" y="78" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">PHLOEM (Living Sieve)</text>
          <line x1="460" y1="96" x2="460" y2="214" stroke="#C47A14" strokeWidth="5" />
          <polygon points="460,224 451,208 469,208" fill="#C47A14" />
          <text x="460" y="236" textAnchor="middle" fill="#92400E" fontSize="11">Source → Sink: Sucrose Sugar</text>
          <text x="320" y="276" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Solar evaporation at leaf pores powers cohesion-tension lift with zero mechanical pump</text>
        </svg>
      );

    case 'gene-switch-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Identical DNA genome producing leaf cell versus root cell via selective gene regulation">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">SAME GENOME, DIFFERENT CELLS · TRANSCRIPTIONAL GENE SWITCHES</text>
          <g transform="translate(36,56)">
            <rect width="268" height="186" rx="8" fill="#F0FDF4" stroke="#15803D" strokeWidth="2" />
            <text x="134" y="24" textAnchor="middle" fill="#166534" fontSize="12" fontWeight="700">MAPLE LEAF CELL</text>
            <rect x="26" y="46" width="216" height="28" rx="4" fill="#15803D" />
            <text x="134" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">RuBisCO / Chlorophyll: ON</text>
            <rect x="26" y="88" width="216" height="28" rx="4" fill="#CBD5E1" />
            <text x="134" y="106" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Root-Hair Transporter: OFF</text>
            <rect x="26" y="130" width="216" height="28" rx="4" fill="#0F766E" />
            <text x="134" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">ATP Synthase (Housekeeping): ON</text>
          </g>
          <g transform="translate(336,56)">
            <rect width="268" height="186" rx="8" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
            <text x="134" y="24" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">MAPLE ROOT CELL</text>
            <rect x="26" y="46" width="216" height="28" rx="4" fill="#CBD5E1" />
            <text x="134" y="64" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">RuBisCO / Chlorophyll: OFF</text>
            <rect x="26" y="88" width="216" height="28" rx="4" fill="#C47A14" />
            <text x="134" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">Root-Hair Transporter: ON</text>
            <rect x="26" y="130" width="216" height="28" rx="4" fill="#0F766E" />
            <text x="134" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace">ATP Synthase (Housekeeping): ON</text>
          </g>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Differentiation does not delete genes—transcription factors &amp; chromatin control which chapters are read</text>
        </svg>
      );

    case 'punnett-variation-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Single-gene discrete trait compared with multi-gene continuous bell-curve variation">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">FROM SINGLE-GENE RATIOS TO CONTINUOUS POLYGENIC VARIATION</text>
          <g transform="translate(36,56)">
            <rect width="248" height="186" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="124" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">1 GENE (Aa × Aa · Expected 3:1)</text>
            <rect x="52" y="46" width="66" height="52" fill="#CCFBF1" stroke="#0F766E" />
            <rect x="118" y="46" width="66" height="52" fill="#CCFBF1" stroke="#0F766E" />
            <rect x="52" y="98" width="66" height="52" fill="#CCFBF1" stroke="#0F766E" />
            <rect x="118" y="98" width="66" height="52" fill="#FEF3C7" stroke="#C47A14" />
            <text x="85" y="76" textAnchor="middle" fill="#10253A" fontSize="13" fontFamily="monospace">AA</text>
            <text x="151" y="76" textAnchor="middle" fill="#10253A" fontSize="13" fontFamily="monospace">Aa</text>
            <text x="85" y="128" textAnchor="middle" fill="#10253A" fontSize="13" fontFamily="monospace">Aa</text>
            <text x="151" y="128" textAnchor="middle" fill="#92400E" fontSize="13" fontFamily="monospace">aa</text>
            <text x="124" y="172" textAnchor="middle" fill="#475569" fontSize="10">Small broods fluctuate randomly around 3:1</text>
          </g>
          <g transform="translate(312,56)">
            <rect width="292" height="186" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="146" y="22" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">MANY GENES + ENVIRONMENT (Height, Beak)</text>
            {[
              { x: 26, h: 16 }, { x: 56, h: 42 }, { x: 86, h: 78 }, { x: 116, h: 112 },
              { x: 146, h: 118 }, { x: 176, h: 86 }, { x: 206, h: 48 }, { x: 236, h: 20 },
            ].map((b) => (
              <rect key={b.x} x={b.x} y={156 - b.h} width="24" height={b.h} rx="2" fill="#0F766E" opacity="0.85" />
            ))}
            <text x="146" y="174" textAnchor="middle" fill="#475569" fontSize="10">Continuous distribution—raw material for evolution</text>
          </g>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Most visible organism traits reflect dozens of alleles interacting with nutrition, light, and temperature</text>
        </svg>
      );

    case 'morphogen-tropism-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Darwin and Boysen-Jensen phototropism experiments showing auxin migration from shoot tip">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">DARWIN &amp; BOYSEN-JENSEN COLEOPTILE EXPERIMENTS · AUXIN PHOTOTROPISM</text>
          <text x="580" y="64" textAnchor="end" fill="#C47A14" fontSize="12" fontWeight="700" fontFamily="monospace">☀ SIDE LIGHT →</text>
          {[
            { x: 96, title: 'Intact Tip', bend: true, cap: false, note: 'Bends toward light' },
            { x: 248, title: 'Opaque Tip Cap', bend: false, cap: true, note: 'Grows straight up' },
            { x: 400, title: 'Gelatin Block', bend: true, cap: false, note: 'Signal diffuses → Bends' },
            { x: 548, title: 'Mica Barrier', bend: false, cap: false, note: 'Blocked → Straight' },
          ].map((col) => (
            <g key={col.title}>
              <path
                d={col.bend ? `M ${col.x} 214 Q ${col.x + 2} 140 ${col.x + 30} 88` : `M ${col.x} 214 L ${col.x} 88`}
                fill="none"
                stroke="#15803D"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {col.cap && <rect x={col.x - 10} y="76" width="20" height="22" rx="3" fill="#10253A" />}
              <text x={col.x} y="240" textAnchor="middle" fill="#10253A" fontSize="11" fontWeight="700">{col.title}</text>
              <text x={col.x} y="256" textAnchor="middle" fill="#475569" fontSize="10">{col.note}</text>
            </g>
          ))}
          <text x="320" y="282" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Auxin redistributes to the shaded side, acidifying cell walls so shaded cells elongate faster</text>
        </svg>
      );

    case 'feedback-loop-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Negative feedback homeostasis loop stabilizing blood glucose via insulin and glucagon">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">NEGATIVE FEEDBACK HOMEOSTASIS · DYNAMIC OSCILLATION AROUND SETPOINT</text>
          <rect x="42" y="64" width="164" height="58" rx="8" fill="#FEF3C7" stroke="#C47A14" strokeWidth="2" />
          <text x="124" y="88" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="700">Glucose Rises (Meal)</text>
          <text x="124" y="106" textAnchor="middle" fill="#475569" fontSize="10">Pancreas β-cells sense ↑</text>

          <rect x="238" y="64" width="164" height="58" rx="8" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />
          <text x="320" y="88" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="700">Insulin Released</text>
          <text x="320" y="106" textAnchor="middle" fill="#475569" fontSize="10">Liver/muscle store glycogen</text>

          <rect x="434" y="122" width="164" height="58" rx="8" fill="#10253A" />
          <text x="516" y="146" textAnchor="middle" fill="#FCFBF7" fontSize="12" fontWeight="700">Setpoint Range</text>
          <text x="516" y="164" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">~70–100 mg/dL fasting</text>

          <rect x="42" y="182" width="164" height="58" rx="8" fill="#FFE4E6" stroke="#BE123C" strokeWidth="2" />
          <text x="124" y="206" textAnchor="middle" fill="#9F1239" fontSize="11" fontWeight="700">Glucose Falls (Fast)</text>
          <text x="124" y="224" textAnchor="middle" fill="#475569" fontSize="10">Pancreas α-cells sense ↓</text>

          <rect x="238" y="182" width="164" height="58" rx="8" fill="#E0E7FF" stroke="#4338CA" strokeWidth="2" />
          <text x="320" y="206" textAnchor="middle" fill="#3730A3" fontSize="11" fontWeight="700">Glucagon Released</text>
          <text x="320" y="224" textAnchor="middle" fill="#475569" fontSize="10">Liver releases glucose</text>

          <line x1="206" y1="93" x2="236" y2="93" stroke="#0F766E" strokeWidth="2.5" />
          <line x1="402" y1="93" x2="434" y2="140" stroke="#0F766E" strokeWidth="2.5" />
          <line x1="206" y1="211" x2="236" y2="211" stroke="#4338CA" strokeWidth="2.5" />
          <line x1="402" y1="211" x2="434" y2="162" stroke="#4338CA" strokeWidth="2.5" />
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Homeostasis is NOT static stillness—it is continuous opposing adjustment around an active range</text>
        </svg>
      );

    case 'neuron-synapse-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#0D1B2A]" role="img" aria-label="Action potential voltage spike along an axon transitioning to neurotransmitter release at a synapse">
          <text x="24" y="30" fill="#CBD5E1" fontSize="13" fontFamily="monospace">ACTION POTENTIAL (ALL-OR-NONE SPIKE) → CHEMICAL SYNAPSE</text>
          <line x1="60" y1="224" x2="588" y2="224" stroke="#475569" strokeWidth="1.5" />
          <line x1="60" y1="54" x2="60" y2="224" stroke="#475569" strokeWidth="1.5" />
          <line x1="60" y1="184" x2="588" y2="184" stroke="#64748B" strokeDasharray="4 4" />
          <text x="68" y="178" fill="#94A3B8" fontSize="10" fontFamily="monospace">Threshold (−55 mV)</text>
          <polyline
            points="66,204 160,204 196,184 224,66 254,218 296,204 560,204"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="3.5"
          />
          <text x="224" y="56" textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="monospace">+35 mV (Na⁺ rushes in)</text>
          <text x="340" y="132" fill="#CBD5E1" fontSize="11" fontFamily="monospace">K⁺ exits → Repolarization</text>
          <text x="320" y="266" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="monospace">Fast ion waves carry information at up to ~120 m/s; hormones travel slower through blood for broad coordination</text>
        </svg>
      );

    case 'homologous-limbs-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Color-coded homologous forelimb bones of human hand, bat wing, and whale flipper">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">HOMOLOGOUS PENTADACTYL FORELIMBS · SAME BONE PLAN, DIFFERENT JOBS</text>
          {/* Legend */}
          <rect x="28" y="42" width="12" height="10" fill="#0F766E" />
          <text x="46" y="51" fill="#10253A" fontSize="10" fontFamily="monospace">Humerus</text>
          <rect x="118" y="42" width="12" height="10" fill="#C47A14" />
          <text x="136" y="51" fill="#10253A" fontSize="10" fontFamily="monospace">Radius &amp; Ulna</text>
          <rect x="246" y="42" width="12" height="10" fill="#10253A" />
          <text x="264" y="51" fill="#10253A" fontSize="10" fontFamily="monospace">Carpals &amp; 5 Digits (Phalanges)</text>

          {/* Human */}
          <g transform="translate(46,66)">
            <rect width="160" height="178" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="80" y="20" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">HUMAN (Grasping)</text>
            <rect x="72" y="34" width="16" height="44" rx="5" fill="#0F766E" />
            <rect x="68" y="82" width="9" height="42" rx="3" fill="#C47A14" />
            <rect x="83" y="82" width="9" height="42" rx="3" fill="#C47A14" />
            {[56, 68, 80, 92, 104].map((x) => (
              <line key={x} x1={x} y1="128" x2={x} y2="162" stroke="#10253A" strokeWidth="4" strokeLinecap="round" />
            ))}
          </g>
          {/* Bat */}
          <g transform="translate(240,66)">
            <rect width="160" height="178" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="80" y="20" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">BAT (Powered Flight)</text>
            <rect x="34" y="44" width="12" height="36" rx="4" fill="#0F766E" />
            <rect x="46" y="76" width="8" height="44" rx="3" fill="#C47A14" />
            <path d="M 52 118 L 136 62 M 52 118 L 146 96 M 52 118 L 140 132 M 52 118 L 116 158 M 52 118 L 36 106" stroke="#10253A" strokeWidth="3.5" strokeLinecap="round" />
          </g>
          {/* Whale */}
          <g transform="translate(434,66)">
            <rect width="160" height="178" rx="8" fill="#F6F2E9" stroke="#CBD5E1" />
            <text x="80" y="20" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">WHALE (Swimming)</text>
            <rect x="68" y="34" width="24" height="26" rx="6" fill="#0F766E" />
            <rect x="64" y="64" width="13" height="24" rx="4" fill="#C47A14" />
            <rect x="83" y="64" width="13" height="24" rx="4" fill="#C47A14" />
            {[54, 68, 82, 96, 110].map((x, idx) => (
              <line key={x} x1={x} y1="94" x2={x} y2={idx === 2 ? 162 : 146} stroke="#10253A" strokeWidth="5" strokeLinecap="round" />
            ))}
          </g>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Why reuse 1–2–many bones for swimming, flying, and typing? Descent with modification from a shared tetrapod ancestor</text>
        </svg>
      );

    case 'antibiotic-plate-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Bacterial agar plate showing clear zone of inhibition around antibiotic disc versus resistant colonies">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">MICROBIAL EVOLUTION IN REAL TIME · AGAR ZONE-OF-INHIBITION TRIAL</text>
          <g transform="translate(170,152)">
            <circle cx="0" cy="0" r="88" fill="#FEF9C3" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="0" cy="0" r="46" fill="#FCFBF7" stroke="#0F766E" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="0" cy="0" r="10" fill="#10253A" />
            <text x="0" y="108" textAnchor="middle" fill="#10253A" fontSize="12" fontWeight="700">Gen 1: Sensitive Strain</text>
          </g>
          <g transform="translate(470,152)">
            <circle cx="0" cy="0" r="88" fill="#FEF9C3" stroke="#94A3B8" strokeWidth="3" />
            <circle cx="0" cy="0" r="18" fill="#FCFBF7" stroke="#C47A14" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="0" cy="0" r="10" fill="#10253A" />
            <circle cx="24" cy="-14" r="4" fill="#C47A14" />
            <circle cx="-22" cy="18" r="4" fill="#C47A14" />
            <circle cx="16" cy="24" r="4" fill="#C47A14" />
            <text x="0" y="108" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">After Selection: Resistant Mutants Thrive</text>
          </g>
          <text x="320" y="284" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Random mutations arise BEFORE antibiotic exposure (Luria–Delbrück); the drug filters which lineages reproduce</text>
        </svg>
      );

    case 'trophic-cascade-svg':
      return (
        <svg viewBox="0 0 640 300" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Paine 1966 intertidal exclusion experiment comparing intact Pisaster sea star plot versus removal plot">
          <text x="24" y="28" fill="#10253A" fontSize="13" fontWeight="600" fontFamily="monospace">KEYSTONE PREDATOR EXPERIMENT · ROBERT PAINE (1966) TIDEPOOL PLOTS</text>
          <g transform="translate(36,54)">
            <rect width="268" height="186" rx="8" fill="#F0FDF4" stroke="#0F766E" strokeWidth="2" />
            <text x="134" y="24" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="700">CONTROL PLOT (Pisaster Present)</text>
            <text x="134" y="64" textAnchor="middle" fill="#10253A" fontSize="26" fontWeight="700" fontFamily="monospace">15 Species</text>
            <text x="134" y="96" textAnchor="middle" fill="#475569" fontSize="11">Sea stars eat competitive mussels,</text>
            <text x="134" y="114" textAnchor="middle" fill="#475569" fontSize="11">opening rock space for barnacles,</text>
            <text x="134" y="132" textAnchor="middle" fill="#475569" fontSize="11">limpets, chitons, anemones, and algae.</text>
          </g>
          <g transform="translate(336,54)">
            <rect width="268" height="186" rx="8" fill="#FEF3C7" stroke="#C47A14" strokeWidth="2" />
            <text x="134" y="24" textAnchor="middle" fill="#92400E" fontSize="12" fontWeight="700">REMOVAL PLOT (Pisaster Excluded)</text>
            <text x="134" y="64" textAnchor="middle" fill="#92400E" fontSize="26" fontWeight="700" fontFamily="monospace">1–2 Species</text>
            <text x="134" y="96" textAnchor="middle" fill="#475569" fontSize="11">Unchecked California mussels blanket</text>
            <text x="134" y="114" textAnchor="middle" fill="#475569" fontSize="11">nearly 100% of rock space, crowding</text>
            <text x="134" y="132" textAnchor="middle" fill="#475569" fontSize="11">out algae and other invertebrates.</text>
          </g>
          <text x="320" y="274" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Removing a single predator can collapse biodiversity—proof that indirect ecological links structure ecosystems</text>
        </svg>
      );

    default:
      return null;
  }
};

interface BioVisualFrameProps {
  kind: BioVisualKind;
  dataKind?: EvidenceDataKind;
  scaleLabel?: string;
  caption?: string;
  hotspots?: BioSpecimenHotspot[];
  activeHotspotId?: string | null;
  visitedHotspotIds?: string[];
  onSelectHotspot?: (id: string) => void;
}

export const BioVisualFrame: React.FC<BioVisualFrameProps> = ({
  kind,
  dataKind,
  scaleLabel,
  caption,
  hotspots = [],
  activeHotspotId,
  visitedHotspotIds = [],
  onSelectHotspot,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = BIO_PHOTO_MAP[kind];

  return (
    <div className="min-w-0 w-full rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
      <div className="flex min-w-0 items-center justify-between gap-2 px-3 py-1.5 border-b border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#132030]">
        <span className="min-w-0 flex-1 text-[11px] font-medium text-[#10253A] dark:text-slate-200 truncate">
          {photo ? photo.visualNote : 'Scientific Diagram'}
          {scaleLabel ? ` · ${scaleLabel}` : ''}
        </span>
        {dataKind && (
          <span className="text-[10px] font-mono text-[#0F766E] dark:text-[#2DD4BF] font-semibold whitespace-nowrap shrink-0">
            {formatDataKindLabel(dataKind)}
          </span>
        )}
      </div>

      <div className="bg-[#EFE9DC]/55 dark:bg-[#0B1623]">
        <div
          className={`relative mx-auto w-full ${
            photo
              ? 'aspect-[16/8] max-h-36 sm:max-h-48'
              : 'aspect-[16/7] max-h-36 sm:max-h-48'
          } bg-slate-900 overflow-hidden`}
        >
          {photo && !imgFailed ? (
            <img
              src={photo.src}
              alt={photo.alt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover select-none"
            />
          ) : photo && imgFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#10253A] text-slate-200">
              <p className="text-xs font-serif font-semibold">Biological specimen visual unavailable</p>
              <p className="text-[11px] text-slate-300 mt-0.5 max-w-md line-clamp-2">{photo.alt}</p>
            </div>
          ) : (
            <BioSvgDiagram kind={kind} />
          )}

          {hotspots.map((pt, idx) => {
            const isActive = activeHotspotId === pt.id;
            const isVisited = visitedHotspotIds.includes(pt.id);
            return (
              <button
                key={pt.id}
                type="button"
                onClick={() => onSelectHotspot?.(pt.id)}
                aria-label={`Inspect ${pt.label}`}
                data-testid={`bio-hotspot-${pt.id}`}
                style={{ left: `${pt.xPct}%`, top: `${pt.yPct}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full font-mono text-[11px] font-bold flex items-center justify-center transition-transform cursor-pointer shadow-md border-2 ${
                  isActive
                    ? 'bg-[#C47A14] text-white border-white scale-110 ring-2 ring-[#C47A14]/40'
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
      </div>

      {caption && (
        <div className="px-3 py-1.5 text-[11px] leading-snug text-[#42586E] dark:text-[#A5B8CB] border-t border-[#DDD5C5] dark:border-[#243A52] line-clamp-2">
          {caption}
        </div>
      )}
    </div>
  );
};
