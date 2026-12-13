import React from 'react';
import type { PhenomenonPreviewSpec } from '../engine/phenomenonPreviews';

interface PhenomenonPreviewCardProps {
  spec: PhenomenonPreviewSpec;
  /** True when the parent card is centered, hovered, or actively touched. */
  isEnergized?: boolean;
  className?: string;
}

/**
 * Museum-grade dark-well 16:9 animated scientific phenomenon diagram rendered
 * inside every floating 3D Subtopic and Lesson glass card.
 *
 * Covers all 22 deterministic PhenomenonArchetypes with lightweight, GPU-safe
 * SVG primitives (zero heavy SVG filter blurs) so portrait phones hold silky 60fps.
 */
export const PhenomenonPreviewCard: React.FC<PhenomenonPreviewCardProps> = React.memo(
  ({ spec, isEnergized = false, className = '' }) => {
    const { archetype, formulaTag, primaryHex, secondaryHex, highlightHex, paramA, paramB } =
      spec;

    const renderDiagram = () => {
      switch (archetype) {
        case 'orbit-gravity': {
          const rx = 56 + paramA * 24;
          const ry = 22 + paramB * 14;
          const tilt = -14 + paramA * 20;
          return (
            <g>
              <g transform={`translate(120 70) rotate(${tilt.toFixed(1)})`}>
                <ellipse
                  cx="0"
                  cy="0"
                  rx={rx}
                  ry={ry}
                  fill="none"
                  stroke={secondaryHex}
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                  opacity="0.65"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx={rx * 0.62}
                  ry={ry * 0.62}
                  fill="none"
                  stroke={primaryHex}
                  strokeWidth="1.1"
                  opacity="0.45"
                />
                <g className="phenom-orbit-cw">
                  <circle cx={rx} cy="0" r="4.6" fill={primaryHex} />
                  <circle cx={rx} cy="0" r="9.5" fill={primaryHex} opacity="0.24" />
                </g>
                <g className="phenom-orbit-ccw">
                  <circle cx={-rx * 0.62} cy="0" r="3.4" fill={highlightHex} />
                </g>
              </g>
              <circle cx="104" cy="70" r="15" fill={highlightHex} opacity="0.18" />
              <circle cx="104" cy="70" r="8.5" fill={highlightHex} />
              <circle cx="101.5" cy="67.5" r="2.6" fill="#FFFDF7" opacity="0.85" />
            </g>
          );
        }

        case 'wave-optics': {
          const freq = 2 + Math.round(paramA * 2);
          const amp = 18 + paramB * 12;
          const ptsA: string[] = [];
          const ptsB: string[] = [];
          for (let i = 0; i <= 36; i++) {
            const x = 18 + (i / 36) * 204;
            const ph = (i / 36) * Math.PI * 2 * freq;
            ptsA.push(`${x.toFixed(1)},${(70 + Math.sin(ph) * amp).toFixed(1)}`);
            ptsB.push(`${x.toFixed(1)},${(70 + Math.sin(ph + 1.15) * amp * 0.68).toFixed(1)}`);
          }
          return (
            <g>
              <line x1="18" y1="70" x2="222" y2="70" stroke={secondaryHex} strokeWidth="0.9" opacity="0.32" />
              <g className="phenom-wave">
                <polyline
                  points={ptsB.join(' ')}
                  fill="none"
                  stroke={secondaryHex}
                  strokeWidth="1.4"
                  opacity="0.58"
                />
                <polyline
                  points={ptsA.join(' ')}
                  fill="none"
                  stroke={primaryHex}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="86" cy={70 - amp * 0.9} r="3.8" fill={highlightHex} className="phenom-pulse" />
              <circle cx="164" cy={70 + amp * 0.9} r="3.4" fill={highlightHex} opacity="0.82" />
            </g>
          );
        }

        case 'force-motion': {
          const slope = 12 + paramA * 18;
          return (
            <g>
              <line x1="24" y1="108" x2="216" y2="108" stroke={secondaryHex} strokeWidth="1.2" opacity="0.5" />
              <line x1="24" y1="108" x2="206" y2={108 - slope * 2.1} stroke={secondaryHex} strokeWidth="1.3" opacity="0.55" />
              <g className="phenom-float">
                <rect
                  x="86"
                  y={66 - slope * 0.6}
                  width="36"
                  height="24"
                  rx="4"
                  fill={primaryHex}
                  fillOpacity="0.22"
                  stroke={primaryHex}
                  strokeWidth="1.9"
                />
                {/* Force vector arrow */}
                <line
                  x1="122"
                  y1={78 - slope * 0.6}
                  x2="186"
                  y2={56 - slope * 0.6}
                  stroke={highlightHex}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <polygon
                  points={`190,${54 - slope * 0.6} 178,${53 - slope * 0.6} 182,${63 - slope * 0.6}`}
                  fill={highlightHex}
                />
                {/* Gravity vector */}
                <line
                  x1="104"
                  y1={90 - slope * 0.6}
                  x2="104"
                  y2={116 - slope * 0.4}
                  stroke={secondaryHex}
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                />
              </g>
            </g>
          );
        }

        case 'fluid-thermal': {
          const waterY = 58 + paramA * 14;
          return (
            <g>
              <rect
                x="44"
                y="26"
                width="152"
                height="90"
                rx="8"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="1.3"
                opacity="0.5"
              />
              <rect
                x="46"
                y={waterY}
                width="148"
                height={114 - waterY}
                rx="6"
                fill={secondaryHex}
                opacity="0.18"
              />
              <path
                d={`M46 ${waterY} Q84 ${waterY - 6} 120 ${waterY} T194 ${waterY}`}
                fill="none"
                stroke={primaryHex}
                strokeWidth="2"
                className="phenom-wave"
              />
              <g className="phenom-float">
                <path
                  d={`M88 ${waterY - 8} L152 ${waterY - 8} L142 ${waterY + 14} L98 ${waterY + 14} Z`}
                  fill={highlightHex}
                  fillOpacity="0.24"
                  stroke={highlightHex}
                  strokeWidth="1.9"
                />
                <line x1="120" y1={waterY + 18} x2="120" y2={waterY - 22} stroke={primaryHex} strokeWidth="2" />
                <polygon points={`120,${waterY - 26} 115,${waterY - 18} 125,${waterY - 18}`} fill={primaryHex} />
              </g>
            </g>
          );
        }

        case 'curve-tangent': {
          const bend = 26 + paramA * 22;
          return (
            <g>
              <line x1="28" y1="110" x2="216" y2="110" stroke={secondaryHex} strokeWidth="1" opacity="0.45" />
              <line x1="40" y1="22" x2="40" y2="118" stroke={secondaryHex} strokeWidth="1" opacity="0.45" />
              <path
                d={`M40 104 C82 ${102 - bend * 0.25}, 122 ${96 - bend}, 206 32`}
                fill="none"
                stroke={primaryHex}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <g className="phenom-rock" style={{ transformOrigin: '132px 70px' }}>
                <line
                  x1="78"
                  y1="102"
                  x2="188"
                  y2="38"
                  stroke={highlightHex}
                  strokeWidth="1.7"
                  strokeDasharray="4 3"
                />
                <circle cx="132" cy="70" r="8.5" fill={highlightHex} opacity="0.24" className="phenom-pulse" />
                <circle cx="132" cy="70" r="4.2" fill={highlightHex} />
              </g>
            </g>
          );
        }

        case 'ratio-fraction': {
          const bars = 5;
          const activeBars = 2 + Math.round(paramA * 2);
          return (
            <g>
              <line x1="24" y1="96" x2="216" y2="96" stroke={secondaryHex} strokeWidth="1.2" opacity="0.55" />
              {Array.from({ length: bars }, (_, idx) => {
                const x = 30 + idx * 36;
                const active = idx < activeBars;
                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={active ? 44 : 58}
                      width="28"
                      height={active ? 38 : 24}
                      rx="5"
                      fill={active ? primaryHex : secondaryHex}
                      fillOpacity={active ? 0.3 : 0.14}
                      stroke={active ? primaryHex : secondaryHex}
                      strokeWidth={active ? 1.8 : 1.1}
                    />
                    <circle
                      cx={x + 14}
                      cy="96"
                      r={active ? 3.5 : 2.2}
                      fill={active ? highlightHex : secondaryHex}
                    />
                  </g>
                );
              })}
            </g>
          );
        }

        case 'geometry-matrix': {
          const rot = Math.round(paramA * 24 - 12);
          return (
            <g transform={`translate(120 70) rotate(${rot})`}>
              <polygon
                points="0,-42 46,28 -46,28"
                fill={primaryHex}
                fillOpacity="0.14"
                stroke={primaryHex}
                strokeWidth="2"
                className="phenom-float"
              />
              <polygon
                points="0,-24 28,18 -28,18"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle cx="0" cy="-42" r="3.6" fill={highlightHex} />
              <circle cx="46" cy="28" r="3.6" fill={highlightHex} />
              <circle cx="-46" cy="28" r="3.6" fill={highlightHex} />
              <path d="M-46 28 A18 18 0 0 0 -30 16" fill="none" stroke={highlightHex} strokeWidth="1.6" />
            </g>
          );
        }

        case 'data-probability': {
          const heights = [18, 32, 54, 68, 52, 36, 20].map(
            (h, idx) => h * (0.78 + 0.35 * Math.sin(idx + paramA * 4))
          );
          return (
            <g>
              <line x1="26" y1="108" x2="214" y2="108" stroke={secondaryHex} strokeWidth="1.1" opacity="0.45" />
              {heights.map((h, i) => (
                <rect
                  key={i}
                  x={34 + i * 25}
                  y={108 - h}
                  width="18"
                  height={h}
                  rx="3.5"
                  fill={i === 3 ? highlightHex : primaryHex}
                  fillOpacity={i === 3 ? 0.42 : 0.25}
                  stroke={i === 3 ? highlightHex : primaryHex}
                  strokeWidth="1.4"
                />
              ))}
              <path
                d="M32 104 Q76 86 118 34 T206 104"
                fill="none"
                stroke={highlightHex}
                strokeWidth="2"
                strokeLinecap="round"
                className="phenom-wave"
              />
            </g>
          );
        }

        case 'search-tree': {
          const nodes = [
            { x: 120, y: 28, active: true },
            { x: 74, y: 62, active: true },
            { x: 166, y: 62, active: false },
            { x: 50, y: 100, active: false },
            { x: 98, y: 100, active: true },
            { x: 146, y: 100, active: false },
            { x: 192, y: 100, active: false },
          ];
          const edges: Array<[number, number, boolean]> = [
            [0, 1, true],
            [0, 2, false],
            [1, 3, false],
            [1, 4, true],
            [2, 5, false],
            [2, 6, false],
          ];
          return (
            <g>
              {edges.map(([a, b, hot], idx) => (
                <line
                  key={idx}
                  x1={nodes[a].x}
                  y1={nodes[a].y}
                  x2={nodes[b].x}
                  y2={nodes[b].y}
                  stroke={hot ? highlightHex : secondaryHex}
                  strokeWidth={hot ? 2.2 : 1.2}
                  opacity={hot ? 0.92 : 0.45}
                />
              ))}
              {nodes.map((n, idx) => (
                <g key={idx}>
                  {n.active && (
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="11"
                      fill={highlightHex}
                      opacity="0.2"
                      className="phenom-pulse"
                    />
                  )}
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={n.active ? 6.2 : 4.8}
                    fill="#081620"
                    stroke={n.active ? highlightHex : primaryHex}
                    strokeWidth={n.active ? 2.1 : 1.5}
                  />
                </g>
              ))}
            </g>
          );
        }

        case 'code-grid': {
          const cells = 5;
          const path = [
            [0, 2],
            [1, 2],
            [2, 2],
            [2, 1],
            [3, 1],
            [4, 1],
          ];
          return (
            <g>
              {Array.from({ length: cells }, (_, cx) =>
                Array.from({ length: 3 }, (_, cy) => {
                  const isPath = path.some(([px, py]) => px === cx && py === cy);
                  return (
                    <rect
                      key={`${cx}-${cy}`}
                      x={42 + cx * 32}
                      y={30 + cy * 28}
                      width="24"
                      height="21"
                      rx="4"
                      fill={isPath ? primaryHex : secondaryHex}
                      fillOpacity={isPath ? 0.26 : 0.08}
                      stroke={isPath ? primaryHex : secondaryHex}
                      strokeWidth={isPath ? 1.6 : 0.9}
                      opacity={isPath ? 1 : 0.45}
                    />
                  );
                })
              )}
              <circle cx={42 + 4 * 32 + 12} cy={30 + 1 * 28 + 10.5} r="5.5" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }

        case 'logic-gate': {
          return (
            <g>
              <line x1="28" y1="52" x2="86" y2="52" stroke={primaryHex} strokeWidth="2.2" />
              <line x1="28" y1="86" x2="86" y2="86" stroke={secondaryHex} strokeWidth="2.2" />
              <line x1="154" y1="69" x2="212" y2="69" stroke={highlightHex} strokeWidth="2.4" />
              <path
                d="M84 40 L118 40 C142 40 156 54 156 69 C156 84 142 98 118 98 L84 98 C94 82 94 56 84 40 Z"
                fill={primaryHex}
                fillOpacity="0.18"
                stroke={primaryHex}
                strokeWidth="2.1"
              />
              <circle cx="44" cy="52" r="4.2" fill={primaryHex} className="phenom-pulse" />
              <circle cx="44" cy="86" r="4.2" fill={secondaryHex} />
              <circle cx="196" cy="69" r="5" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }

        case 'cpu-memory': {
          return (
            <g>
              {/* Clock square wave along top */}
              <polyline
                points="26,34 48,34 48,22 72,22 72,34 96,34 96,22 120,22 120,34 144,34 144,22 168,22 168,34 214,34"
                fill="none"
                stroke={highlightHex}
                strokeWidth="1.6"
                opacity="0.85"
              />
              {/* ALU / Register blocks */}
              <rect x="34" y="54" width="54" height="52" rx="6" fill={primaryHex} fillOpacity="0.16" stroke={primaryHex} strokeWidth="1.8" />
              <rect x="108" y="54" width="96" height="22" rx="5" fill={secondaryHex} fillOpacity="0.16" stroke={secondaryHex} strokeWidth="1.5" />
              <rect x="108" y="84" width="96" height="22" rx="5" fill={primaryHex} fillOpacity="0.12" stroke={primaryHex} strokeWidth="1.4" />
              <line x1="88" y1="65" x2="108" y2="65" stroke={highlightHex} strokeWidth="2" />
              <line x1="88" y1="95" x2="108" y2="95" stroke={secondaryHex} strokeWidth="2" />
              <circle cx="61" cy="80" r="6" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }

        case 'circuit-rc': {
          return (
            <g>
              <rect
                x="44"
                y="34"
                width="152"
                height="72"
                rx="12"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="1.8"
                opacity="0.72"
              />
              {/* Resistor zig-zag top */}
              <polyline
                points="84,34 92,26 102,42 112,26 122,42 132,26 142,42 150,34"
                fill="none"
                stroke={primaryHex}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Capacitor plates right */}
              <line x1="184" y1="62" x2="208" y2="62" stroke={highlightHex} strokeWidth="2.4" />
              <line x1="184" y1="74" x2="208" y2="74" stroke={highlightHex} strokeWidth="2.4" />
              {/* Voltage source left */}
              <circle cx="44" cy="70" r="11" fill="#0B1320" stroke={primaryHex} strokeWidth="2" />
              <path d="M40 70 H48 M44 66 V74" stroke={highlightHex} strokeWidth="1.7" />
              {/* RC charge curve inside loop */}
              <path
                d="M72 90 Q96 52 162 52"
                fill="none"
                stroke={highlightHex}
                strokeWidth="1.8"
                strokeDasharray="4 2"
                className="phenom-wave"
              />
            </g>
          );
        }

        case 'ac-filter': {
          const cutX = 94 + paramA * 48;
          return (
            <g>
              <line x1="28" y1="106" x2="214" y2="106" stroke={secondaryHex} strokeWidth="1" opacity="0.45" />
              <line x1="28" y1="24" x2="28" y2="106" stroke={secondaryHex} strokeWidth="1" opacity="0.45" />
              {/* Bode magnitude response */}
              <path
                d={`M28 44 L${cutX.toFixed(0)} 44 Q${(cutX + 20).toFixed(0)} 44 ${(cutX + 34).toFixed(0)} 62 L208 102`}
                fill="none"
                stroke={primaryHex}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line x1={cutX} y1="26" x2={cutX} y2="106" stroke={highlightHex} strokeWidth="1.3" strokeDasharray="3 3" />
              <circle cx={cutX} cy="48" r="5" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }

        case 'molecule-bond': {
          return (
            <g className="phenom-float">
              <polygon
                points="120,30 154,50 154,88 120,108 86,88 86,50"
                fill={primaryHex}
                fillOpacity="0.14"
                stroke={primaryHex}
                strokeWidth="2"
              />
              <line x1="154" y1="50" x2="188" y2="38" stroke={secondaryHex} strokeWidth="2" />
              <line x1="86" y1="88" x2="52" y2="100" stroke={secondaryHex} strokeWidth="2" />
              {[
                [120, 30],
                [154, 50],
                [154, 88],
                [120, 108],
                [86, 88],
                [86, 50],
              ].map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r="4.5"
                  fill={i % 2 === 0 ? primaryHex : highlightHex}
                />
              ))}
              <circle cx="188" cy="38" r="6" fill={highlightHex} className="phenom-pulse" />
              <circle cx="52" cy="100" r="6" fill={secondaryHex} />
            </g>
          );
        }

        case 'atom-periodic': {
          return (
            <g transform="translate(120 68)">
              <ellipse cx="0" cy="0" rx="58" ry="20" fill="none" stroke={primaryHex} strokeWidth="1.4" opacity="0.72" />
              <ellipse cx="0" cy="0" rx="58" ry="20" transform="rotate(60)" fill="none" stroke={secondaryHex} strokeWidth="1.4" opacity="0.62" />
              <ellipse cx="0" cy="0" rx="58" ry="20" transform="rotate(-60)" fill="none" stroke={primaryHex} strokeWidth="1.4" opacity="0.62" />
              <circle cx="0" cy="0" r="10" fill={highlightHex} opacity="0.24" className="phenom-pulse" />
              <circle cx="0" cy="0" r="5.8" fill={highlightHex} />
              <g className="phenom-orbit-cw">
                <circle cx="58" cy="0" r="3.8" fill={primaryHex} />
              </g>
              <g className="phenom-orbit-ccw" transform="rotate(60)">
                <circle cx="-58" cy="0" r="3.4" fill={secondaryHex} />
              </g>
            </g>
          );
        }

        case 'reaction-energy': {
          const peakY = 28 + paramA * 14;
          return (
            <g>
              <line x1="26" y1="108" x2="214" y2="108" stroke={secondaryHex} strokeWidth="1" opacity="0.45" />
              <path
                d={`M30 82 L68 82 C92 82 98 ${peakY} 120 ${peakY} C144 ${peakY} 152 96 176 96 L210 96`}
                fill="none"
                stroke={primaryHex}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <line x1="120" y1={peakY} x2="120" y2="82" stroke={highlightHex} strokeWidth="1.4" strokeDasharray="3 2" />
              <circle cx="120" cy={peakY} r="4.8" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }

        case 'dna-helix': {
          const ptsA: string[] = [];
          const ptsB: string[] = [];
          const rungs: Array<{ x: number; y1: number; y2: number }> = [];
          for (let i = 0; i <= 24; i++) {
            const u = i / 24;
            const x = 28 + u * 184;
            const ang = u * Math.PI * 3.1 + paramA * 1.4;
            const y1 = 68 + Math.sin(ang) * 26;
            const y2 = 68 + Math.sin(ang + Math.PI) * 26;
            ptsA.push(`${x.toFixed(1)},${y1.toFixed(1)}`);
            ptsB.push(`${x.toFixed(1)},${y2.toFixed(1)}`);
            if (i % 3 === 1) {
              rungs.push({ x, y1, y2 });
            }
          }
          return (
            <g className="phenom-wave">
              {rungs.map((r, i) => (
                <line
                  key={i}
                  x1={r.x}
                  y1={r.y1}
                  x2={r.x}
                  y2={r.y2}
                  stroke={highlightHex}
                  strokeWidth="1.5"
                  opacity="0.58"
                />
              ))}
              <polyline points={ptsA.join(' ')} fill="none" stroke={primaryHex} strokeWidth="2.3" strokeLinecap="round" />
              <polyline points={ptsB.join(' ')} fill="none" stroke={secondaryHex} strokeWidth="2.3" strokeLinecap="round" />
            </g>
          );
        }

        case 'cell-micrograph': {
          return (
            <g transform="translate(120 68)">
              <ellipse
                cx="0"
                cy="0"
                rx="64"
                ry="40"
                fill={secondaryHex}
                fillOpacity="0.14"
                stroke={secondaryHex}
                strokeWidth="2"
                className="phenom-float"
              />
              <ellipse cx="-14" cy="-4" rx="22" ry="16" fill={primaryHex} fillOpacity="0.28" stroke={primaryHex} strokeWidth="1.8" />
              <circle cx="-14" cy="-4" r="6" fill={highlightHex} className="phenom-pulse" />
              <ellipse cx="28" cy="10" rx="14" ry="7" transform="rotate(-24 28 10)" fill="none" stroke={highlightHex} strokeWidth="1.5" />
              <circle cx="24" cy="-16" r="4.5" fill={secondaryHex} opacity="0.7" />
            </g>
          );
        }

        case 'ecology-evolution': {
          return (
            <g>
              {/* Branching phylogenetic tree / adaptive landscape */}
              <path
                d="M34 98 C74 96 92 78 118 66 C144 54 170 38 206 32"
                fill="none"
                stroke={primaryHex}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M118 66 C146 72 174 74 206 74"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M84 86 C118 98 156 102 206 104"
                fill="none"
                stroke={highlightHex}
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />
              <circle cx="118" cy="66" r="5" fill={highlightHex} className="phenom-pulse" />
              <circle cx="206" cy="32" r="4.5" fill={primaryHex} />
              <circle cx="206" cy="74" r="4.5" fill={secondaryHex} />
            </g>
          );
        }

        case 'cosmic-timeline': {
          return (
            <g transform="translate(120 70)">
              <circle cx="0" cy="0" r="46" fill="none" stroke={secondaryHex} strokeWidth="1.1" strokeDasharray="3 4" opacity="0.6" />
              <circle cx="0" cy="0" r="30" fill="none" stroke={primaryHex} strokeWidth="1.5" opacity="0.78" />
              <circle cx="0" cy="0" r="14" fill={highlightHex} fillOpacity="0.22" stroke={highlightHex} strokeWidth="1.6" className="phenom-pulse" />
              <circle cx="0" cy="0" r="4.5" fill="#FFF8E7" />
              <g className="phenom-orbit-cw">
                <circle cx="46" cy="0" r="4.2" fill={primaryHex} />
              </g>
              <g className="phenom-orbit-ccw">
                <circle cx="-30" cy="0" r="3.6" fill={highlightHex} />
              </g>
            </g>
          );
        }

        case 'earth-strata': {
          return (
            <g>
              <path d="M22 48 Q84 36 142 46 T218 42 L218 116 L22 116 Z" fill={secondaryHex} opacity="0.12" />
              <path d="M22 68 Q90 56 150 68 T218 64 L218 116 L22 116 Z" fill={primaryHex} opacity="0.18" />
              <path d="M22 90 Q96 82 158 92 T218 86 L218 116 L22 116 Z" fill={highlightHex} opacity="0.2" />
              <path d="M22 48 Q84 36 142 46 T218 42" fill="none" stroke={secondaryHex} strokeWidth="1.6" />
              <path d="M22 68 Q90 56 150 68 T218 64" fill="none" stroke={primaryHex} strokeWidth="2" />
              <path d="M22 90 Q96 82 158 92 T218 86" fill="none" stroke={highlightHex} strokeWidth="1.8" />
              <circle cx="122" cy="76" r="4.8" fill={highlightHex} className="phenom-pulse" />
            </g>
          );
        }
      }
    };

    return (
      <div
        className={`odyssey-phenom-well relative overflow-hidden rounded-xl border border-white/10 bg-[#050C16]/85 ${
          isEnergized ? 'odyssey-phenom-energized' : ''
        } ${className}`}
      >
        <svg
          viewBox="0 0 240 135"
          className="block h-full w-full"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id={`ph-glow-${archetype}`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor={primaryHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor="#050C16" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle glowing atmospheric back-light */}
          <rect width="240" height="135" fill={`url(#ph-glow-${archetype})`} />

          {/* Micro instrument coordinate hairlines */}
          <g stroke="#94A3B8" strokeOpacity="0.11" strokeWidth="0.7">
            <line x1="60" y1="0" x2="60" y2="135" />
            <line x1="120" y1="0" x2="120" y2="135" />
            <line x1="180" y1="0" x2="180" y2="135" />
            <line x1="0" y1="45" x2="240" y2="45" />
            <line x1="0" y1="90" x2="240" y2="90" />
          </g>

          {/* Live parameterized scientific illustration */}
          {renderDiagram()}
        </svg>

        {/* Clean unboxed scientific readout annotation in top-right corner */}
        <span className="pointer-events-none absolute top-1 right-1.5 max-w-[90%] truncate font-mono text-[8.5px] font-medium tracking-tight text-[#CBD5E1]/90 [text-shadow:0_1px_4px_rgba(5,12,22,0.95)]">
          {formulaTag}
        </span>
      </div>
    );
  }
);

PhenomenonPreviewCard.displayName = 'PhenomenonPreviewCard';
