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
        <svg viewBox="0 0 640 310" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Detailed scientific comparison of bacterial, yeast fungal, plant leaf, and animal cells showing shared membranes, DNA, cytoplasm, and ribosomes">
          <defs>
            <radialGradient id="bio-bact-cyto" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#E6FFFA" />
              <stop offset="100%" stopColor="#99F6E4" />
            </radialGradient>
            <radialGradient id="bio-yeast-cyto" cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FDE68A" />
            </radialGradient>
            <radialGradient id="bio-plant-vac" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F0F9FF" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </radialGradient>
            <radialGradient id="bio-animal-cyto" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="100%" stopColor="#FECDD3" />
            </radialGradient>
            <radialGradient id="bio-nuc-grad" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#A855F7" />
            </radialGradient>
          </defs>

          <text x="14" y="25" fill="#10253A" fontSize="11.5" fontWeight="700" fontFamily="monospace">
            FOUR KINGDOMS UNDER ONE LENS · COMPARE SIZE, NUCLEUS, CHLOROPLASTS &amp; WALL
          </text>

          {/* Card 1: Bacterium (2 µm) */}
          <g transform="translate(12,42)">
            <rect width="148" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="84" y="18" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">BACTERIUM</text>
            <text x="84" y="31" textAnchor="middle" fill="#0F766E" fontSize="9.5" fontWeight="600" fontFamily="monospace">~2 µm · prokaryote</text>

            {/* Flagellum + fine pili */}
            <path d="M 74 164 C 66 176, 86 178, 76 189" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
            {[
              [42, 72, 34, 67], [40, 94, 31, 93], [40, 118, 31, 120], [42, 140, 34, 145],
              [106, 72, 114, 67], [108, 94, 117, 93], [108, 118, 117, 120], [106, 140, 114, 145],
            ].map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0F766E" strokeWidth="1.1" opacity="0.55" strokeLinecap="round" />
            ))}
            {/* Outer peptidoglycan wall + inner lipid plasma membrane */}
            <rect x="42" y="52" width="64" height="112" rx="32" fill="#0F766E" opacity="0.16" stroke="#0F766E" strokeWidth="4" />
            <rect x="47" y="57" width="54" height="102" rx="27" fill="url(#bio-bact-cyto)" stroke="#0D9488" strokeWidth="1.4" strokeDasharray="3 1.5" />
            {/* Tangled circular nucleoid DNA (no nuclear envelope) */}
            <path
              d="M 60 80 C 78 72, 92 86, 74 96 C 56 105, 92 114, 72 126 C 58 134, 84 140, 82 122 C 80 108, 60 98, 66 86"
              fill="none"
              stroke="#1E3A5F"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Small circular plasmid */}
            <circle cx="84" cy="144" r="6" fill="none" stroke="#0369A1" strokeWidth="1.5" />
            {/* Ribosome dots (protein builders) */}
            {[
              [55, 70], [88, 72], [54, 102], [93, 106], [56, 134], [64, 148], [91, 132], [72, 66],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.1" fill="#B45309" />
            ))}

            <text x="74" y="203" textAnchor="middle" fill="#10253A" fontSize="9.2" fontWeight="600">No nucleus · DNA loop</text>
            <text x="74" y="216" textAnchor="middle" fill="#64748B" fontSize="8.8">Peptidoglycan wall</text>
          </g>

          {/* Card 2: Yeast Fungus (8 µm) */}
          <g transform="translate(168,42)">
            <rect width="148" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="84" y="18" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">YEAST FUNGUS</text>
            <text x="84" y="31" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="600" fontFamily="monospace">~8 µm · eukaryote</text>

            {/* Bud scar at top-right */}
            <ellipse cx="101" cy="65" rx="9" ry="6" transform="rotate(32 101 65)" fill="#FDE68A" stroke="#B45309" strokeWidth="2.2" />
            {/* Chitin outer wall + inner plasma membrane */}
            <ellipse cx="74" cy="112" rx="46" ry="56" fill="#F59E0B" opacity="0.16" stroke="#B45309" strokeWidth="4.2" />
            <ellipse cx="74" cy="112" rx="40.5" ry="50.5" fill="url(#bio-yeast-cyto)" stroke="#D97706" strokeWidth="1.4" />
            {/* Nucleus with nuclear envelope & dark nucleolus */}
            <circle cx="62" cy="94" r="17" fill="url(#bio-nuc-grad)" stroke="#6B21A8" strokeWidth="1.8" strokeDasharray="4 1.5" />
            <circle cx="65" cy="92" r="5.5" fill="#581C87" opacity="0.82" />
            {/* Folded ER arcs around nucleus */}
            <path d="M 43 96 C 42 110, 52 116, 65 115" fill="none" stroke="#7E22CE" strokeWidth="1.4" opacity="0.7" />
            {/* Clear storage vacuole */}
            <ellipse cx="89" cy="132" rx="15" ry="18" fill="#EFF6FF" stroke="#60A5FA" strokeWidth="1.4" />
            {/* Mitochondria with cristae folds */}
            <g transform="translate(52,136) rotate(-25)">
              <ellipse cx="0" cy="0" rx="11" ry="5.5" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
              <path d="M -7 0 L -4 -3 L -1 3 L 2 -3 L 5 3 L 7 0" fill="none" stroke="#7C2D12" strokeWidth="1.1" />
            </g>
            <g transform="translate(91,92) rotate(35)">
              <ellipse cx="0" cy="0" rx="9.5" ry="4.8" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
              <path d="M -6 0 L -3 -2.5 L 0 2.5 L 3 -2.5 L 6 0" fill="none" stroke="#7C2D12" strokeWidth="1" />
            </g>
            {/* Ribosome dots */}
            {[
              [44, 78], [78, 74], [44, 120], [66, 152], [103, 114], [74, 116],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.1" fill="#B45309" />
            ))}

            <text x="74" y="203" textAnchor="middle" fill="#10253A" fontSize="9.2" fontWeight="600">Nucleus · No chloroplasts</text>
            <text x="74" y="216" textAnchor="middle" fill="#64748B" fontSize="8.8">Tough chitin wall</text>
          </g>

          {/* Card 3: Plant Leaf Cell (50 µm) */}
          <g transform="translate(324,42)">
            <rect width="148" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="84" y="18" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">PLANT CELL</text>
            <text x="84" y="31" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="600" fontFamily="monospace">~50 µm · eukaryote</text>

            {/* Rigid beveled cellulose cell wall + inner plasma membrane */}
            <polygon points="32,52 116,52 126,64 126,162 116,174 32,174 22,162 22,64" fill="#DCFCE7" stroke="#15803D" strokeWidth="4.8" strokeLinejoin="round" />
            <polygon points="35,58 113,58 120,67 120,159 113,168 35,168 28,159 28,67" fill="#ECFDF5" stroke="#16A34A" strokeWidth="1.3" />
            {/* Large central water vacuole pressing cytoplasm to the rim */}
            <rect x="44" y="76" width="62" height="72" rx="18" fill="url(#bio-plant-vac)" stroke="#38BDF8" strokeWidth="1.6" />
            <text x="75" y="115" textAnchor="middle" fill="#0369A1" fontSize="8.5" fontWeight="700" opacity="0.85">Vacuole</text>
            {/* Nucleus tucked at upper-left rim */}
            <circle cx="43" cy="75" r="12" fill="url(#bio-nuc-grad)" stroke="#6B21A8" strokeWidth="1.5" />
            <circle cx="44" cy="74" r="4" fill="#581C87" opacity="0.85" />
            {/* 4 detailed green chloroplasts with stacked thylakoid grana */}
            {[
              { x: 96, y: 69, rot: 12 },
              { x: 110, y: 108, rot: 82 },
              { x: 104, y: 152, rot: -22 },
              { x: 40, y: 150, rot: 20 },
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.x},${c.y}) rotate(${c.rot})`}>
                <ellipse cx="0" cy="0" rx="11.5" ry="6.2" fill="#22C55E" stroke="#14532D" strokeWidth="1.4" />
                <line x1="-6" y1="-2.5" x2="-6" y2="2.5" stroke="#14532D" strokeWidth="2.2" />
                <line x1="0" y1="-3" x2="0" y2="3" stroke="#14532D" strokeWidth="2.2" />
                <line x1="6" y1="-2.5" x2="6" y2="2.5" stroke="#14532D" strokeWidth="2.2" />
              </g>
            ))}
            {/* Plant mitochondrion (plants carry BOTH!) */}
            <g transform="translate(74,158) rotate(4)">
              <ellipse cx="0" cy="0" rx="9" ry="4.5" fill="#FB923C" stroke="#9A3412" strokeWidth="1.2" />
              <path d="M -5 0 L -2.5 -2.2 L 0 2.2 L 2.5 -2.2 L 5 0" fill="none" stroke="#7C2D12" strokeWidth="1" />
            </g>
            {/* Ribosome dots along cytoplasmic rim */}
            {[
              [34, 102], [35, 122], [68, 65], [112, 86], [112, 134], [58, 159],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2" fill="#B45309" />
            ))}

            <text x="74" y="203" textAnchor="middle" fill="#10253A" fontSize="9.2" fontWeight="600">Nucleus + Chloroplasts</text>
            <text x="74" y="216" textAnchor="middle" fill="#64748B" fontSize="8.8">Rigid cellulose wall</text>
          </g>

          {/* Card 4: Animal Cell (25 µm) */}
          <g transform="translate(480,42)">
            <rect width="148" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="84" y="18" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">ANIMAL CELL</text>
            <text x="84" y="31" textAnchor="middle" fill="#BE123C" fontSize="9.5" fontWeight="600" fontFamily="monospace">~25 µm · eukaryote</text>

            {/* Flexible undulating bilayer plasma membrane — NO rigid outer wall */}
            <path
              d="M 28 112 C 24 72, 54 54, 82 58 C 110 62, 126 82, 122 114 C 118 148, 96 170, 68 168 C 40 166, 32 146, 28 112 Z"
              fill="url(#bio-animal-cyto)"
              stroke="#BE123C"
              strokeWidth="2.4"
            />
            <path
              d="M 33 112 C 30 78, 56 60, 81 64 C 105 68, 119 85, 116 113 C 113 142, 93 163, 69 161 C 45 159, 36 142, 33 112 Z"
              fill="none"
              stroke="#FB7185"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            {/* Rough ER folded ribbons wrapping the nucleus */}
            <path d="M 48 88 C 44 106, 52 126, 70 132 C 88 138, 102 124, 101 106" fill="none" stroke="#7E22CE" strokeWidth="2.2" opacity="0.65" />
            <path d="M 42 94 C 39 114, 50 134, 72 139" fill="none" stroke="#7E22CE" strokeWidth="1.6" opacity="0.45" />
            {/* Prominent central nucleus + nucleolus */}
            <circle cx="75" cy="105" r="20" fill="url(#bio-nuc-grad)" stroke="#6B21A8" strokeWidth="1.9" strokeDasharray="4.5 1.5" />
            <circle cx="79" cy="102" r="6.5" fill="#581C87" opacity="0.85" />
            {/* Golgi stack */}
            <path d="M 88 142 Q 98 148 108 140 M 90 148 Q 99 153 107 146" fill="none" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
            {/* 3 abundant mitochondria with cristae */}
            {[
              { x: 54, y: 74, rot: -20 },
              { x: 102, y: 80, rot: 36 },
              { x: 54, y: 146, rot: 22 },
            ].map((m, i) => (
              <g key={i} transform={`translate(${m.x},${m.y}) rotate(${m.rot})`}>
                <ellipse cx="0" cy="0" rx="10.5" ry="5" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
                <path d="M -6.5 0 L -3.5 -2.5 L -0.5 2.5 L 2.5 -2.5 L 5.5 2.5 L 7 0" fill="none" stroke="#7C2D12" strokeWidth="1" />
              </g>
            ))}
            {/* Ribosome dots (free + ER-bound) */}
            {[
              [44, 108], [48, 122], [62, 134], [82, 136], [108, 108], [76, 72], [96, 126],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.1" fill="#B45309" />
            ))}

            <text x="74" y="203" textAnchor="middle" fill="#10253A" fontSize="9.2" fontWeight="600">Nucleus · Mitochondria</text>
            <text x="74" y="216" textAnchor="middle" fill="#64748B" fontSize="8.8">Flexible membrane (no wall)</text>
          </g>

          {/* Bottom shared-toolkit legend */}
          <g transform="translate(14,278)">
            <rect width="612" height="24" rx="6" fill="#F1ECE1" />
            <circle cx="20" cy="12" r="3" fill="#B45309" />
            <text x="29" y="15.5" fill="#10253A" fontSize="10" fontFamily="monospace" fontWeight="600">
              Ribosomes (protein builders) + Plasma membrane + DNA + Cytosol — shared by ALL 4 cells
            </text>
          </g>
        </svg>
      );

    case 'membrane-osmosis-svg':
      return (
        <svg viewBox="0 0 640 310" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Plant cell turgid in pure water versus plasmolyzed in concentrated 0.6 M sucrose solution">
          <text x="16" y="25" fill="#10253A" fontSize="12" fontWeight="700" fontFamily="monospace">
            OSMOSIS ACROSS A SELECTIVELY PERMEABLE MEMBRANE (PLANT CELL)
          </text>

          {/* Left panel: Pure Water (Hypotonic) */}
          <g transform="translate(16,42)">
            <rect width="296" height="224" rx="10" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
            <text x="148" y="22" textAnchor="middle" fill="#0F766E" fontSize="11.5" fontWeight="700">0.0 M PURE WATER (HYPOTONIC)</text>
            {/* Cellulose wall */}
            <rect x="64" y="38" width="168" height="122" rx="12" fill="#DCFCE7" stroke="#15803D" strokeWidth="5.5" />
            {/* Plasma membrane pressed flush against wall */}
            <rect x="70" y="44" width="156" height="110" rx="8" fill="#ECFDF5" stroke="#0D9488" strokeWidth="1.6" />
            {/* Swollen turgid vacuole */}
            <rect x="82" y="56" width="132" height="86" rx="18" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
            <text x="148" y="96" textAnchor="middle" fill="#075985" fontSize="11.5" fontWeight="700">Swollen Vacuole</text>
            <text x="148" y="112" textAnchor="middle" fill="#0369A1" fontSize="10">(Firm Turgor Pressure)</text>
            {/* Chloroplasts pressed to outer rim */}
            {[[76, 62], [219, 64], [76, 138], [219, 136]].map(([cx, cy], i) => (
              <ellipse key={i} cx={cx} cy={cy} rx="5" ry="3" fill="#15803D" />
            ))}
            {/* Inward water arrows */}
            <path d="M 32 98 L 58 98 M 52 93 L 59 98 L 52 103" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 264 98 L 238 98 M 244 93 L 237 98 L 244 103" fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="40" y="87" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontWeight="700" fontFamily="monospace">H₂O</text>
            <text x="256" y="87" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontWeight="700" fontFamily="monospace">H₂O</text>
            <text x="148" y="186" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="600">Net H₂O enters → Wall resists bursting</text>
            <text x="148" y="203" textAnchor="middle" fill="#0F766E" fontSize="9.8" fontFamily="monospace">Potato cores swell (+13% mass)</text>
          </g>

          {/* Right panel: 0.6 M Sucrose (Hypertonic) */}
          <g transform="translate(328,42)">
            <rect width="296" height="224" rx="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="148" y="22" textAnchor="middle" fill="#92400E" fontSize="11.5" fontWeight="700">0.6 M SUCROSE SYRUP (HYPERTONIC)</text>
            {/* Crowded dissolved sugar dots outside the cell */}
            {[
              [26, 52], [44, 70], [24, 128], [46, 148], [32, 162],
              [254, 52], [272, 68], [250, 134], [270, 154], [260, 118],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="3.2" fill="#D97706" opacity="0.7" />
            ))}
            {/* Rigid cellulose wall stays rectangular */}
            <rect x="64" y="38" width="168" height="122" rx="12" fill="#FFFBEB" stroke="#15803D" strokeWidth="5.5" />
            {/* Shrunken plasmolyzed membrane pulling away from corners */}
            <path d="M 96 64 Q 148 78 200 64 Q 186 99 200 134 Q 148 120 96 134 Q 110 99 96 64 Z" fill="#BBF7D0" stroke="#0F766E" strokeWidth="2.2" />
            <ellipse cx="148" cy="99" rx="30" ry="18" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="1.4" />
            <text x="148" y="102" textAnchor="middle" fill="#0F766E" fontSize="10" fontWeight="700">Plasmolyzed</text>
            {/* Outward water arrows */}
            <path d="M 92 98 L 46 98 M 53 93 L 46 98 L 53 103" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 204 98 L 250 98 M 243 93 L 250 98 L 243 103" fill="none" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="48" y="87" textAnchor="middle" fill="#92400E" fontSize="9.5" fontWeight="700" fontFamily="monospace">H₂O</text>
            <text x="248" y="87" textAnchor="middle" fill="#92400E" fontSize="9.5" fontWeight="700" fontFamily="monospace">H₂O</text>
            <text x="148" y="186" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="600">Net H₂O exits → Membrane pulls inward</text>
            <text x="148" y="203" textAnchor="middle" fill="#92400E" fontSize="9.8" fontFamily="monospace">Potato cores shrink (−17% mass)</text>
          </g>

          <text x="320" y="290" textAnchor="middle" fill="#475569" fontSize="9.8" fontFamily="monospace">
            Orange dots = sugar (blocked by membrane) · Net water moves toward higher solute
          </text>
        </svg>
      );

    case 'sa-volume-svg':
      return (
        <svg viewBox="0 0 640 310" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="3D cube scaling from width 1 to 2 to 4 micrometers showing surface-area-to-volume ratio falling from 6.0 to 3.0 to 1.5">
          <text x="14" y="25" fill="#10253A" fontSize="11.5" fontWeight="700" fontFamily="monospace">
            WHY CELLS STAY MICROSCOPIC · SURFACE AREA (6L²) vs. HUNGRY VOLUME (L³)
          </text>

          {/* Card 1: L = 1 µm */}
          <g transform="translate(12,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="114" y="23" textAnchor="middle" fill="#10253A" fontSize="10.2" fontWeight="700">SMALL (L = 1 µm)</text>
            <text x="98" y="45" textAnchor="middle" fill="#0F766E" fontSize="9.2" fontWeight="700" fontFamily="monospace">SA 6 · V 1 · SA/V = 6.0</text>
            {/* Isometric 3D cube L=1 */}
            <g transform="translate(98,132)">
              <polygon points="-16,-10 16,-10 26,-19 -6,-19" fill="#99F6E4" stroke="#0F766E" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="16,-10 26,-19 26,13 16,22" fill="#5EEAD4" stroke="#0F766E" strokeWidth="1.6" strokeLinejoin="round" />
              <rect x="-16" y="-10" width="32" height="32" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />
              <circle cx="0" cy="6" r="5" fill="#0F766E" opacity="0.35" />
            </g>
            <text x="98" y="196" textAnchor="middle" fill="#0F766E" fontSize="9.8" fontWeight="700">Fast O₂ diffusion (~1 ms)</text>
            <text x="98" y="212" textAnchor="middle" fill="#64748B" fontSize="9">Every molecule is near the wall</text>
          </g>

          {/* Card 2: L = 2 µm */}
          <g transform="translate(222,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="114" y="23" textAnchor="middle" fill="#10253A" fontSize="10.2" fontWeight="700">MEDIUM (L = 2 µm)</text>
            <text x="98" y="45" textAnchor="middle" fill="#B45309" fontSize="9.2" fontWeight="700" fontFamily="monospace">SA 24 · V 8 · SA/V = 3.0</text>
            {/* Isometric 3D cube L=2 */}
            <g transform="translate(98,126)">
              <polygon points="-28,-18 28,-18 44,-32 -12,-32" fill="#FDE68A" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="28,-18 44,-32 44,24 28,38" fill="#FCD34D" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
              <rect x="-28" y="-18" width="56" height="56" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
              <circle cx="0" cy="10" r="11" fill="#F59E0B" opacity="0.45" />
            </g>
            <text x="98" y="196" textAnchor="middle" fill="#92400E" fontSize="9.8" fontWeight="700">Half the SA/V · 4× slower</text>
            <text x="98" y="212" textAnchor="middle" fill="#64748B" fontSize="9">8× volume via 4× surface area</text>
          </g>

          {/* Card 3: L = 4 µm */}
          <g transform="translate(432,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="114" y="23" textAnchor="middle" fill="#10253A" fontSize="10.2" fontWeight="700">OVERSIZED (L = 4 µm)</text>
            <text x="98" y="45" textAnchor="middle" fill="#BE123C" fontSize="9.2" fontWeight="700" fontFamily="monospace">SA 96 · V 64 · SA/V = 1.5</text>
            {/* Isometric 3D cube L=4 */}
            <g transform="translate(92,122)">
              <polygon points="-44,-30 44,-30 68,-50 -20,-50" fill="#FECDD3" stroke="#BE123C" strokeWidth="1.6" strokeLinejoin="round" />
              <polygon points="44,-30 68,-50 68,38 44,58" fill="#FDA4AF" stroke="#BE123C" strokeWidth="1.6" strokeLinejoin="round" />
              <rect x="-44" y="-30" width="88" height="88" fill="#FFE4E6" stroke="#BE123C" strokeWidth="2.2" />
              <circle cx="0" cy="14" r="24" fill="#E11D48" opacity="0.28" stroke="#BE123C" strokeWidth="1.2" strokeDasharray="3 2" />
              <text x="0" y="17" textAnchor="middle" fill="#881337" fontSize="9.5" fontWeight="700">O₂ starved</text>
            </g>
            <text x="98" y="196" textAnchor="middle" fill="#BE123C" fontSize="9.8" fontWeight="700">64× volume · only 16× area!</text>
            <text x="98" y="212" textAnchor="middle" fill="#64748B" fontSize="9">Must divide, flatten, or fold</text>
          </g>

          <text x="320" y="290" textAnchor="middle" fill="#475569" fontSize="9.8" fontFamily="monospace">
            Large bodies stay alive by dividing into trillions of tiny cells with folded membranes
          </text>
        </svg>
      );

    case 'paramecium-svg':
      return (
        <svg viewBox="0 0 640 310" className="w-full h-full bg-[#EFF7F8]" role="img" aria-label="Freshwater Paramecium showing flexible ciliated membrane without cell wall, inward osmotic water arrows, nuclei, and star-shaped contractile vacuole">
          <defs>
            <radialGradient id="bio-para-body" cx="48%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#FDFDFB" />
              <stop offset="68%" stopColor="#D6F0ED" />
              <stop offset="100%" stopColor="#99D6CF" />
            </radialGradient>
            <radialGradient id="bio-para-vac" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </radialGradient>
          </defs>

          <text x="16" y="24" fill="#10253A" fontSize="11.5" fontWeight="700" fontFamily="monospace">
            FRESHWATER PARAMECIUM (~200 µm) · NO RIGID CELL WALL · PULSING VACUOLE
          </text>

          {/* Subtle pond water background ripples */}
          <path d="M 32 76 Q 74 70 116 76 M 510 244 Q 556 238 604 244" fill="none" stroke="#93C5FD" strokeWidth="1.5" opacity="0.6" />
          <text x="24" y="54" fill="#0369A1" fontSize="10" fontFamily="monospace">Dilute pond water (hypotonic)</text>

          {/* Cilia fringe around slipper body */}
          {Array.from({ length: 28 }).map((_, idx) => {
            const angle = (idx / 28) * Math.PI * 2;
            const cx = 320 + Math.cos(angle) * 168;
            const cy = 158 + Math.sin(angle) * 66;
            const ox = 320 + Math.cos(angle) * 181;
            const oy = 158 + Math.sin(angle) * 76;
            return <line key={idx} x1={cx} y1={cy} x2={ox} y2={oy} stroke="#0F766E" strokeWidth="1.4" opacity="0.65" strokeLinecap="round" />;
          })}

          {/* Slipper-shaped Paramecium flexible pellicle/membrane */}
          <path
            d="M 152 154 C 154 106, 232 88, 336 92 C 426 96, 488 118, 488 158 C 488 198, 424 224, 326 224 C 232 224, 150 202, 152 154 Z"
            fill="url(#bio-para-body)"
            stroke="#0F766E"
            strokeWidth="3"
          />
          <path
            d="M 162 154 C 164 114, 236 97, 334 100 C 418 103, 476 123, 476 158 C 476 192, 418 215, 326 215 C 238 215, 160 194, 162 154 Z"
            fill="none"
            stroke="#14B8A6"
            strokeWidth="1.1"
            strokeDasharray="4 2"
          />

          {/* Oral groove */}
          <path d="M 380 100 C 350 116, 332 132, 314 148 C 328 154, 344 152, 356 144" fill="#CCFBF1" stroke="#0D9488" strokeWidth="1.8" />

          {/* Macronucleus + Micronucleus */}
          <path d="M 326 146 C 322 126, 366 122, 376 142 C 384 158, 370 184, 346 180 C 328 176, 330 160, 326 146 Z" fill="#C084FC" opacity="0.72" stroke="#6B21A8" strokeWidth="1.8" />
          <circle cx="322" cy="170" r="6.5" fill="#9333EA" stroke="#581C87" strokeWidth="1.4" />
          <text x="355" y="198" textAnchor="middle" fill="#581C87" fontSize="9.2" fontWeight="700">Nucleus</text>

          {/* Food vacuoles */}
          {[[282, 184], [412, 174], [398, 134]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="7.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.2" opacity="0.85" />
          ))}

          {/* Star-shaped Contractile Vacuole #1 (prominent left-center) */}
          <g transform="translate(232,154)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse key={deg} cx="0" cy="-22" rx="4.5" ry="13" transform={`rotate(${deg})`} fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.3" />
            ))}
            <circle cx="0" cy="0" r="14" fill="url(#bio-para-vac)" stroke="#0369A1" strokeWidth="2" />
            {/* Expulsion arrow squirting water outward */}
            <path d="M 0 -16 L 0 -52 M -5 -44 L 0 -53 L 5 -44" fill="none" stroke="#C47A14" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <text x="38" y="-42" fill="#92400E" fontSize="9.5" fontWeight="700" fontFamily="monospace">Bails H₂O (~8 s)</text>
          </g>

          {/* Second smaller contractile vacuole at rear */}
          <g transform="translate(436,158) scale(0.72)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse key={deg} cx="0" cy="-20" rx="4" ry="11" transform={`rotate(${deg})`} fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.3" />
            ))}
            <circle cx="0" cy="0" r="12" fill="url(#bio-para-vac)" stroke="#0369A1" strokeWidth="1.8" />
          </g>

          {/* Passive inward osmosis arrows entering across flexible membrane */}
          <path d="M 294 252 L 294 228 M 289 234 L 294 227 L 299 234" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 392 252 L 392 224 M 387 230 L 392 223 L 397 230" fill="none" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="344" y="264" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontWeight="700" fontFamily="monospace">Passive H₂O leaks IN continuously by osmosis</text>

          {/* Clean leader lines pointing to unobstructed margin pins */}
          <line x1="470" y1="118" x2="538" y2="86" stroke="#10253A" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="544" y="114" textAnchor="middle" fill="#10253A" fontSize="9.2" fontWeight="700">Flexible membrane</text>
          <text x="544" y="126" textAnchor="middle" fill="#64748B" fontSize="8.6">(No rigid wall)</text>

          <line x1="212" y1="168" x2="102" y2="210" stroke="#0369A1" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="86" y="238" textAnchor="middle" fill="#0369A1" fontSize="9.2" fontWeight="700">Contractile</text>
          <text x="86" y="250" textAnchor="middle" fill="#0369A1" fontSize="9.2" fontWeight="700">vacuole</text>

          <text x="320" y="294" textAnchor="middle" fill="#475569" fontSize="9.8" fontFamily="monospace">
            Tap pins 1 &amp; 2 to inspect membrane &amp; vacuole, then test competing hypotheses
          </text>
        </svg>
      );

    case 'endosymbiosis-svg':
      return (
        <svg viewBox="0 0 640 310" className="w-full h-full bg-[#FCFBF7]" role="img" aria-label="Three-panel comparison of free-living bacteria, eukaryotic mitochondrion, and plant chloroplast showing double membranes, circular DNA, and 70S ribosomes">
          <text x="14" y="25" fill="#10253A" fontSize="11.5" fontWeight="700" fontFamily="monospace">
            ENDOSYMBIOSIS CLUES · FREE-LIVING BACTERIA vs. DOUBLE-MEMBRANE ORGANELLES
          </text>

          {/* Card 1: Free-Living Ancestor Bacteria */}
          <g transform="translate(12,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="108" y="19" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">FREE-LIVING BACTERIUM</text>
            <text x="108" y="33" textAnchor="middle" fill="#0F766E" fontSize="9.4" fontWeight="600" fontFamily="monospace">~2 µm · ancestral partner</text>

            {/* Rod bacterium */}
            <rect x="34" y="72" width="128" height="72" rx="36" fill="#CCFBF1" stroke="#0F766E" strokeWidth="3.2" />
            {/* Circular DNA ring */}
            <circle cx="76" cy="108" r="18" fill="none" stroke="#1E3A5F" strokeWidth="2.4" />
            <text x="76" y="111" textAnchor="middle" fill="#1E3A5F" fontSize="8.2" fontWeight="700">DNA</text>
            {/* 70S Ribosome dots */}
            {[[118, 92], [134, 102], [122, 118], [138, 122], [108, 108]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.6" fill="#B45309" />
            ))}
            <text x="128" y="136" textAnchor="middle" fill="#92400E" fontSize="8.5" fontWeight="700">70S</text>

            <text x="98" y="188" textAnchor="middle" fill="#10253A" fontSize="9.4" fontWeight="600">Circular DNA + 70S ribosomes</text>
            <text x="98" y="204" textAnchor="middle" fill="#64748B" fontSize="8.8">Divides by pinching in two</text>
          </g>

          {/* Card 2: Mitochondrion (Animals, Fungi & Plants) */}
          <g transform="translate(222,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="108" y="19" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">MITOCHONDRION</text>
            <text x="108" y="33" textAnchor="middle" fill="#C2410C" fontSize="9.4" fontWeight="600" fontFamily="monospace">~2 µm · animals &amp; plants</text>

            {/* Outer host-derived membrane */}
            <rect x="28" y="66" width="140" height="84" rx="42" fill="#FFEDD5" stroke="#C2410C" strokeWidth="3.2" />
            {/* Inner folded cristae membrane */}
            <path
              d="M 46 84 C 38 96, 38 120, 46 132 L 62 132 L 62 104 L 74 104 L 74 132 L 94 132 L 94 100 L 106 100 L 106 132 L 128 132 L 128 106 L 140 106 L 140 132 L 150 132 C 158 120, 158 96, 150 84 L 132 84 L 132 98 L 120 98 L 120 84 L 90 84 L 90 94 L 78 94 L 78 84 Z"
              fill="#FDBA74"
              stroke="#9A3412"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Circular mtDNA + 70S ribosomes */}
            <circle cx="84" cy="116" r="10" fill="none" stroke="#1E3A5F" strokeWidth="2.1" />
            {[[54, 92], [114, 118], [146, 94], [112, 92]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.4" fill="#7C2D12" />
            ))}

            <text x="98" y="188" textAnchor="middle" fill="#10253A" fontSize="9.4" fontWeight="600">2 membranes + circular DNA</text>
            <text x="98" y="204" textAnchor="middle" fill="#64748B" fontSize="8.8">Joined FIRST · 15× more ATP</text>
          </g>

          {/* Card 3: Chloroplast (Plants & Algae) */}
          <g transform="translate(432,42)">
            <rect width="196" height="224" rx="10" fill="#F8F5EE" stroke="#D5CCB8" strokeWidth="1.2" />
            <text x="108" y="19" textAnchor="middle" fill="#10253A" fontSize="10.5" fontWeight="700">CHLOROPLAST</text>
            <text x="108" y="33" textAnchor="middle" fill="#15803D" fontSize="9.4" fontWeight="600" fontFamily="monospace">~5 µm · plants &amp; algae</text>

            {/* Outer + inner double membrane */}
            <ellipse cx="98" cy="108" rx="70" ry="44" fill="#DCFCE7" stroke="#15803D" strokeWidth="3.2" />
            <ellipse cx="98" cy="108" rx="62" ry="36" fill="#BBF7D0" stroke="#166534" strokeWidth="1.5" />
            {/* Stacked thylakoid grana */}
            {[62, 100, 134].map((x, idx) => (
              <g key={x}>
                <rect x={x - 10} y={idx === 1 ? 86 : 92} width="20" height="6" rx="3" fill="#15803D" />
                <rect x={x - 10} y={idx === 1 ? 94 : 100} width="20" height="6" rx="3" fill="#15803D" />
                <rect x={x - 10} y={idx === 1 ? 102 : 108} width="20" height="6" rx="3" fill="#15803D" />
                <rect x={x - 10} y={idx === 1 ? 110 : 116} width="20" height="6" rx="3" fill="#15803D" />
              </g>
            ))}
            <line x1="72" y1="104" x2="124" y2="104" stroke="#14532D" strokeWidth="1.8" />
            {/* Circular cpDNA + 70S ribosomes */}
            <circle cx="80" cy="128" r="8.5" fill="none" stroke="#1E3A5F" strokeWidth="2" />
            {[[118, 128], [126, 86], [56, 84], [142, 126]].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="2.3" fill="#B45309" />
            ))}

            <text x="98" y="188" textAnchor="middle" fill="#10253A" fontSize="9.4" fontWeight="600">2 membranes + cyanobacterial DNA</text>
            <text x="98" y="204" textAnchor="middle" fill="#64748B" fontSize="8.8">Joined SECOND · plants have BOTH</text>
          </g>

          <text x="320" y="290" textAnchor="middle" fill="#475569" fontSize="9.8" fontFamily="monospace">
            Double membranes, circular DNA &amp; 70S ribosomes trace both organelles to engulfed bacteria
          </text>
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

interface CardPanelRect {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

const CARD_PANEL_RECTS: Partial<Record<BioVisualKind, CardPanelRect[]>> = {
  'cell-comparison-svg': [12, 168, 324, 480].map((x) => ({
    leftPct: (x / 640) * 100,
    topPct: (42 / 310) * 100,
    widthPct: (148 / 640) * 100,
    heightPct: (224 / 310) * 100,
  })),
  'sa-volume-svg': [12, 222, 432].map((x) => ({
    leftPct: (x / 640) * 100,
    topPct: (42 / 310) * 100,
    widthPct: (196 / 640) * 100,
    heightPct: (224 / 310) * 100,
  })),
  'endosymbiosis-svg': [12, 222, 432].map((x) => ({
    leftPct: (x / 640) * 100,
    topPct: (42 / 310) * 100,
    widthPct: (196 / 640) * 100,
    heightPct: (224 / 310) * 100,
  })),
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
  const cardRects = CARD_PANEL_RECTS[kind];
  const useCardOverlays = Boolean(cardRects && hotspots.length === cardRects.length);

  return (
    <div className="min-w-0 w-full rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
      <div className="flex flex-wrap min-w-0 items-center justify-between gap-x-2 gap-y-0.5 px-3 py-1.5 border-b border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#132030]">
        <span className="min-w-0 text-[11px] font-medium text-[#10253A] dark:text-slate-200 leading-snug">
          {photo ? photo.visualNote : 'Scientific Diagram'}
          {scaleLabel ? ` · ${scaleLabel}` : ''}
        </span>
        {dataKind && (
          <span className="text-[10px] font-mono text-[#0F766E] dark:text-[#2DD4BF] font-semibold whitespace-nowrap shrink-0">
            {formatDataKindLabel(dataKind)}
          </span>
        )}
      </div>

      <div className="bg-[#FCFBF7] dark:bg-[#0B1623]">
        <div
          className={`relative mx-auto w-full ${
            photo
              ? 'aspect-[16/8] max-h-40 sm:max-h-52 bg-slate-900'
              : 'aspect-[640/310] bg-[#FCFBF7]'
          } overflow-hidden`}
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

          {useCardOverlays && cardRects
            ? hotspots.map((pt, idx) => {
                const rect = cardRects[idx];
                const isActive = activeHotspotId === pt.id;
                const isVisited = visitedHotspotIds.includes(pt.id);
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => onSelectHotspot?.(pt.id)}
                    aria-label={`Inspect ${pt.label}`}
                    data-testid={`bio-hotspot-${pt.id}`}
                    style={{
                      left: `${rect.leftPct}%`,
                      top: `${rect.topPct}%`,
                      width: `${rect.widthPct}%`,
                      height: `${rect.heightPct}%`,
                    }}
                    className={`absolute rounded-lg transition-all cursor-pointer focus:outline-none ${
                      isActive
                        ? 'ring-2 ring-[#C47A14] bg-[#C47A14]/[0.06] shadow-xs'
                        : isVisited
                          ? 'hover:ring-2 hover:ring-[#0F766E]/65 hover:bg-[#0F766E]/[0.04]'
                          : 'hover:ring-2 hover:ring-[#10253A]/50 hover:bg-[#10253A]/[0.04]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full font-mono text-[9px] sm:text-[10px] font-bold flex items-center justify-center shadow-xs border ${
                        isActive
                          ? 'bg-[#C47A14] text-white border-white'
                          : isVisited
                            ? 'bg-[#0F766E] text-white border-white'
                            : 'bg-[#10253A]/90 text-[#FCFBF7] border-amber-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })
            : hotspots.map((pt, idx) => {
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
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full font-mono text-[10px] font-bold flex items-center justify-center transition-transform cursor-pointer shadow-md border-2 ${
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
