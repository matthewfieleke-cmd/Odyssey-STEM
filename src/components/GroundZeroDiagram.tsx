import React from 'react';
import type { GroundZeroDiagramId } from '../types/curriculum';

interface GroundZeroDiagramProps {
  diagramId: GroundZeroDiagramId;
  accentColor: string;
  caption: string;
}

export const GroundZeroDiagram: React.FC<GroundZeroDiagramProps> = ({
  diagramId,
  accentColor,
  caption,
}) => {
  const renderSvg = () => {
    switch (diagramId) {
      case 'math':
        // Car climbing a curving hill: average slope vs instantaneous speedometer tangent
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram comparing a constant straight ramp to a curving hill whose steepness changes at every spot"
          >
            {/* Left panel: Straight Ramp */}
            <text x="120" y="24" textAnchor="middle" className="fill-zinc-500 font-sans text-[11px] font-semibold dark:fill-zinc-400">
              Straight Ramp · Constant Slope
            </text>
            <line x1="36" y1="146" x2="210" y2="146" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="48" y1="142" x2="196" y2="66" stroke="#64748B" strokeWidth="3" strokeLinecap="round" />
            <circle cx="96" cy="117" r="4.5" fill="#64748B" />
            <circle cx="156" cy="86" r="4.5" fill="#64748B" />
            <text x="122" y="168" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Same steepness everywhere
            </text>

            {/* Divider */}
            <line x1="252" y1="22" x2="252" y2="168" stroke="#CBD5E1" strokeDasharray="3 4" className="dark:stroke-zinc-700" />

            {/* Right panel: Curved Hill */}
            <text x="386" y="24" textAnchor="middle" className="fill-zinc-900 font-sans text-[11px] font-semibold dark:fill-zinc-100">
              Curving Path · Changing Slope
            </text>
            <line x1="286" y1="146" x2="486" y2="146" stroke="#94A3B8" strokeWidth="1.5" />
            <path d="M 294 142 Q 368 140 468 46" fill="none" stroke={accentColor} strokeWidth="3.2" strokeLinecap="round" />
            {/* Flat spot tangent */}
            <line x1="296" y1="138" x2="348" y2="132" stroke="#059669" strokeWidth="2" />
            <circle cx="322" cy="135" r="4.5" fill="#059669" />
            <text x="322" y="122" textAnchor="middle" className="fill-emerald-700 font-mono text-[10px] font-semibold dark:fill-emerald-400">
              Gentle
            </text>
            {/* Steep spot tangent */}
            <line x1="398" y1="118" x2="462" y2="48" stroke="#D97706" strokeWidth="2.2" />
            <circle cx="430" cy="83" r="5" fill="#D97706" />
            <text x="392" y="74" textAnchor="end" className="fill-amber-700 font-mono text-[10px] font-semibold dark:fill-amber-400">
              Steep right here!
            </text>
            <text x="386" y="168" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Each instant has its own tilt
            </text>
          </svg>
        );

      case 'cs':
        // Sorted book splitting in half vs scanning page by page
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing how checking the middle of a sorted list eliminates half the items in one step"
          >
            <text x="260" y="24" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-300">
              One Middle Check Cuts the Problem in Half
            </text>
            {/* Row of 11 sorted boxes */}
            {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110].map((num, i) => {
              const x = 34 + i * 42;
              const isMid = i === 5;
              const discarded = i < 5;
              return (
                <g key={num}>
                  <rect
                    x={x}
                    y="56"
                    width="34"
                    height="36"
                    rx="6"
                    fill={isMid ? accentColor : discarded ? '#E2E8F0' : '#FFFFFF'}
                    stroke={isMid ? accentColor : discarded ? '#CBD5E1' : '#64748B'}
                    strokeWidth="1.6"
                    className={discarded ? 'dark:fill-zinc-800 dark:stroke-zinc-700' : isMid ? '' : 'dark:fill-[#161B22]'}
                  />
                  <text
                    x={x + 17}
                    y="78"
                    textAnchor="middle"
                    className={`font-mono text-[11px] font-semibold ${
                      isMid
                        ? 'fill-white'
                        : discarded
                          ? 'fill-zinc-400 line-through dark:fill-zinc-500'
                          : 'fill-zinc-900 dark:fill-zinc-100'
                    }`}
                  >
                    {num}
                  </text>
                </g>
              );
            })}
            {/* Annotations */}
            <text x="261" y="46" textAnchor="middle" style={{ fill: accentColor }} className="font-mono text-[11px] font-bold">
              Check Middle (60)
            </text>
            <path d="M 34 106 H 236" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="135" y="126" textAnchor="middle" className="fill-zinc-500 font-sans text-[11px] dark:fill-zinc-400">
              Too small for 90 → skip all 5 at once!
            </text>
            <path d="M 286 106 H 488" stroke={accentColor} strokeWidth="2.2" />
            <text x="387" y="126" textAnchor="middle" style={{ fill: accentColor }} className="font-sans text-[11px] font-semibold">
              Search only this remaining half
            </text>
            <text x="260" y="164" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Ordered data lets every single question eliminate 50%
            </text>
          </svg>
        );

      case 'ce':
        // Switches -> Binary 1 + 1 = Carry 1, Sum 0
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing two on-off switches combining into a twos-place Carry light and a ones-place Sum light"
          >
            {/* Left switches */}
            <rect x="34" y="42" width="84" height="36" rx="8" fill={accentColor} />
            <text x="76" y="64" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
              Switch A: 1
            </text>
            <rect x="34" y="106" width="84" height="36" rx="8" fill={accentColor} />
            <text x="76" y="128" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
              Switch B: 1
            </text>

            {/* Connecting wires */}
            <path d="M 118 60 H 192" stroke={accentColor} strokeWidth="2.4" />
            <path d="M 118 124 H 192" stroke={accentColor} strokeWidth="2.4" />

            {/* Middle box: Simple Rules */}
            <rect
              x="192"
              y="38"
              width="126"
              height="108"
              rx="12"
              className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300"
              strokeWidth="2"
            />
            <text x="255" y="72" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">
              Logic Switches
            </text>
            <text x="255" y="94" textAnchor="middle" className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400">
              Both ON? → Carry
            </text>
            <text x="255" y="114" textAnchor="middle" className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400">
              Just 1 ON? → Sum
            </text>

            {/* Output wires */}
            <path d="M 318 66 H 366" stroke="#059669" strokeWidth="2.6" />
            <path d="M 318 118 H 366" stroke="#94A3B8" strokeWidth="2" />

            {/* Output bulbs */}
            <rect x="366" y="46" width="126" height="38" rx="8" fill="#059669" />
            <text x="429" y="69" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
              Twos (Carry): 1
            </text>
            <rect
              x="366"
              y="100"
              width="126"
              height="38"
              rx="8"
              className="fill-white stroke-zinc-400 dark:fill-[#161B22] dark:stroke-zinc-600"
              strokeWidth="1.6"
            />
            <text x="429" y="123" textAnchor="middle" className="fill-zinc-700 font-mono text-[11px] font-semibold dark:fill-zinc-300">
              Ones (Sum): 0
            </text>

            <text x="260" y="172" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              1 + 1 = 10 in binary (one 2 and zero 1s = 2)
            </text>
          </svg>
        );

      case 'ee':
        // Bicycle chain analogy: push travels instantly around full loop while individual link creeps
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram comparing a closed electric circuit to a taut bicycle chain where pushing the pedal turns the rear wheel immediately"
          >
            {/* Outer loop */}
            <rect
              x="92"
              y="48"
              width="336"
              height="82"
              rx="41"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="4"
            />
            {/* Chain links / electrons packed full around the loop */}
            {[130, 175, 220, 265, 310, 355, 390].map((cx) => (
              <circle key={`t-${cx}`} cx={cx} cy="48" r="5" fill={accentColor} />
            ))}
            {[130, 175, 220, 265, 310, 355, 390].map((cx) => (
              <circle key={`b-${cx}`} cx={cx} cy="130" r="5" fill={accentColor} />
            ))}

            {/* Left sprocket (Battery / Pedal) */}
            <circle cx="92" cy="89" r="30" className="fill-white stroke-zinc-800 dark:fill-[#161B22] dark:stroke-zinc-200" strokeWidth="2.2" />
            <text x="92" y="86" textAnchor="middle" className="fill-zinc-900 font-display text-[11px] font-bold dark:fill-zinc-100">
              Battery
            </text>
            <text x="92" y="100" textAnchor="middle" className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400">
              (Pedal)
            </text>

            {/* Right sprocket (Lamp / Wheel) */}
            <circle cx="428" cy="89" r="30" className="fill-white stroke-amber-600 dark:fill-[#161B22] dark:stroke-amber-400" strokeWidth="2.2" />
            <text x="428" y="86" textAnchor="middle" className="fill-zinc-900 font-display text-[11px] font-bold dark:fill-zinc-100">
              Lamp
            </text>
            <text x="428" y="100" textAnchor="middle" className="fill-amber-700 font-mono text-[9.5px] dark:fill-amber-400">
              (Wheel)
            </text>

            {/* Push arrow */}
            <path d="M 188 28 H 330" stroke="#059669" strokeWidth="2.2" />
            <path d="M 324 23 L 334 28 L 324 33" fill="none" stroke="#059669" strokeWidth="2.2" />
            <text x="260" y="20" textAnchor="middle" className="fill-emerald-700 font-sans text-[11px] font-semibold dark:fill-emerald-400">
              Push (Energy) arrives almost instantly
            </text>
            <text x="260" y="166" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              The wire is already full of electrons—just like a chain of links
            </text>
          </svg>
        );

      case 'physics':
        // Throwing a ball slowly vs fast enough that Earth curves away underneath
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing a slow throw landing on Earth while a super-fast horizontal throw curves right around the planet"
          >
            {/* Curved horizon of Earth */}
            <path
              d="M 40 176 Q 260 72 480 176"
              fill="#1D4ED8"
              fillOpacity="0.16"
              stroke="#2563EB"
              strokeWidth="2.4"
            />
            <text x="260" y="164" textAnchor="middle" className="fill-blue-700 font-display text-xs font-bold dark:fill-blue-300">
              Curved Surface of Earth
            </text>

            {/* Launch hill */}
            <circle cx="140" cy="96" r="5" fill={accentColor} />
            <text x="118" y="88" textAnchor="end" className="fill-zinc-700 font-sans text-[10.5px] font-semibold dark:fill-zinc-300">
              Launch
            </text>

            {/* Slow throw arc */}
            <path d="M 140 96 Q 186 96 206 128" fill="none" stroke="#D97706" strokeWidth="2.2" strokeDasharray="4 3" />
            <circle cx="206" cy="128" r="3.5" fill="#D97706" />
            <text x="214" y="114" className="fill-amber-700 font-mono text-[10px] font-semibold dark:fill-amber-400">
              Slow: lands
            </text>

            {/* Orbital speed arc */}
            <path d="M 140 96 Q 275 44 452 126" fill="none" stroke={accentColor} strokeWidth="2.8" />
            <circle cx="384" cy="92" r="5" fill={accentColor} />
            {/* Inward gravity arrow */}
            <line x1="384" y1="92" x2="374" y2="118" stroke="#E11D48" strokeWidth="2" />
            <text x="366" y="48" textAnchor="middle" style={{ fill: accentColor }} className="font-sans text-[11px] font-bold">
              Fast sideways: falls around the curve!
            </text>
            <text x="412" y="118" className="fill-rose-600 font-mono text-[10px] font-semibold dark:fill-rose-400">
              Gravity pulls in
            </text>
          </svg>
        );

      case 'chemistry':
        // Tug-of-war over shared electrons: equal tie vs lopsided pull
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram comparing equal electron sharing between identical atoms to an uneven tug-of-war toward a stronger atom"
          >
            {/* Top row: Equal sharing */}
            <text x="32" y="54" className="fill-zinc-600 font-sans text-[11px] font-semibold dark:fill-zinc-400">
              Equal Pull
            </text>
            <line x1="176" y1="50" x2="364" y2="50" stroke="#94A3B8" strokeWidth="2.5" />
            <circle cx="176" cy="50" r="20" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2" />
            <text x="176" y="54" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">H</text>
            <circle cx="364" cy="50" r="20" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2" />
            <text x="364" y="54" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">H</text>
            <circle cx="270" cy="44" r="4.5" fill={accentColor} />
            <circle cx="270" cy="56" r="4.5" fill={accentColor} />
            <text x="412" y="54" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Shared 50 / 50
            </text>

            {/* Bottom row: Unequal tug-of-war */}
            <text x="32" y="132" className="fill-zinc-900 font-sans text-[11px] font-semibold dark:fill-zinc-100">
              Stronger Pull
            </text>
            <line x1="176" y1="128" x2="364" y2="128" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="4 3" />
            <circle cx="176" cy="128" r="20" className="fill-white stroke-blue-600 dark:fill-[#161B22] dark:stroke-blue-400" strokeWidth="2" />
            <text x="176" y="132" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">Na</text>
            <text x="176" y="162" textAnchor="middle" className="fill-blue-600 font-mono text-[10px] font-bold dark:fill-blue-400">
              + Charge
            </text>
            <circle cx="364" cy="128" r="24" className="fill-white stroke-emerald-600 dark:fill-[#161B22] dark:stroke-emerald-400" strokeWidth="2.4" />
            <text x="364" y="132" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">Cl</text>
            <text x="364" y="164" textAnchor="middle" className="fill-rose-600 font-mono text-[10px] font-bold dark:fill-rose-400">
              − Charge
            </text>
            <circle cx="326" cy="122" r="5" fill={accentColor} />
            <circle cx="326" cy="134" r="5" fill={accentColor} />
            <text x="412" y="132" className="fill-emerald-700 font-mono text-[11px] font-semibold dark:fill-emerald-400">
              Pulled right!
            </text>
          </svg>
        );

      case 'biology':
        // Recipe flow: DNA letters -> 3-letter words (codons) -> amino beads -> 3D folded shape
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing DNA instructions copied into three-letter mRNA words, built into amino acid beads, and folded into a working 3D protein"
          >
            {/* Stage 1: DNA */}
            <rect x="20" y="52" width="102" height="68" rx="10" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-400" strokeWidth="1.8" />
            <text x="71" y="77" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">1. DNA</text>
            <text x="71" y="98" textAnchor="middle" className="fill-zinc-500 font-mono text-[10.5px] dark:fill-zinc-400">Master Recipe</text>

            <path d="M 126 86 H 148" stroke="#94A3B8" strokeWidth="2" />

            {/* Stage 2: mRNA Codons */}
            <rect x="152" y="52" width="108" height="68" rx="10" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-400" strokeWidth="1.8" />
            <text x="206" y="77" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">2. Codons</text>
            <text x="206" y="98" textAnchor="middle" style={{ fill: accentColor }} className="font-mono text-[11px] font-bold">AUG · GAA</text>

            <path d="M 264 86 H 286" stroke="#94A3B8" strokeWidth="2" />

            {/* Stage 3: Amino Acid Beads */}
            <rect x="290" y="52" width="100" height="68" rx="10" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-400" strokeWidth="1.8" />
            <text x="340" y="74" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">3. Chain</text>
            <circle cx="318" cy="98" r="7" fill="#D97706" />
            <circle cx="340" cy="98" r="7" fill="#2563EB" />
            <circle cx="362" cy="98" r="7" fill="#059669" />

            <path d="M 394 86 H 416" stroke="#94A3B8" strokeWidth="2" />

            {/* Stage 4: 3D Fold */}
            <rect x="420" y="52" width="82" height="68" rx="10" fill={accentColor} fillOpacity="0.12" stroke={accentColor} strokeWidth="2" />
            <text x="461" y="76" textAnchor="middle" style={{ fill: accentColor }} className="font-display text-xs font-bold">4. 3D Fold</text>
            <path d="M 442 98 C 446 84 476 84 478 98 C 480 110 452 112 456 96" fill="none" stroke={accentColor} strokeWidth="2.6" strokeLinecap="round" />

            <text x="260" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Change one letter → change a bead → change the folded shape
            </text>
          </svg>
        );

      case 'bighistory':
        // Star forge: Big Bang (H, He) -> Dying Star Fusion (C, O, Fe) -> Earth & You
        return (
          <svg
            viewBox="0 0 520 190"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram tracing hydrogen from the Big Bang into stars that fuse carbon, oxygen, and iron, which later form Earth and human blood"
          >
            {/* Stage 1: Big Bang */}
            <circle cx="74" cy="84" r="39" fill="#64748B" fillOpacity="0.15" stroke="#64748B" strokeWidth="1.8" strokeDasharray="3 3" />
            <text x="74" y="80" textAnchor="middle" className="fill-zinc-900 font-display text-[11.5px] font-bold dark:fill-zinc-100">Big Bang</text>
            <text x="74" y="96" textAnchor="middle" className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-300">Only H &amp; He</text>

            <path d="M 119 84 H 178" stroke="#94A3B8" strokeWidth="2" />
            <text x="148" y="75" textAnchor="middle" className="fill-zinc-500 font-sans text-[10px] dark:fill-zinc-400">Gravity</text>

            {/* Stage 2: Star Forge */}
            <circle cx="236" cy="84" r="44" fill={accentColor} fillOpacity="0.16" stroke={accentColor} strokeWidth="2.4" />
            <circle cx="236" cy="84" r="24" fill={accentColor} />
            <text x="236" y="81" textAnchor="middle" className="fill-white font-display text-[11px] font-bold">Stars</text>
            <text x="236" y="95" textAnchor="middle" className="fill-white/90 font-mono text-[9.5px]">Fusion</text>
            <text x="236" y="144" textAnchor="middle" style={{ fill: accentColor }} className="font-mono text-[10.5px] font-bold">
              Forges C · O · Si · Fe
            </text>

            <path d="M 288 84 H 352" stroke={accentColor} strokeWidth="2.2" />
            <text x="320" y="75" textAnchor="middle" className="fill-zinc-500 font-sans text-[10px] dark:fill-zinc-400">Supernova</text>

            {/* Stage 3: Earth & You */}
            <rect x="358" y="48" width="144" height="72" rx="12" className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="1.8" />
            <text x="430" y="76" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">Earth &amp; Life</text>
            <text x="430" y="96" textAnchor="middle" className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-300">DNA (C) · Blood (Fe)</text>

            <text x="260" y="174" textAnchor="middle" className="fill-zinc-600 font-mono text-[11px] dark:fill-zinc-300">
              Every heavy atom in your body was cooked inside an ancient star
            </text>
          </svg>
        );

      case 'exp-paper-fold':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram comparing linear +1 growth to exponential x2 doubling growth across steps"
          >
            <text x="128" y="24" textAnchor="middle" className="fill-zinc-500 font-sans text-[11px] font-semibold dark:fill-zinc-400">
              Linear (+1 each step)
            </text>
            {[1, 2, 3, 4].map((h, i) => (
              <rect
                key={`lin-${h}`}
                x={46 + i * 44}
                y={132 - h * 14}
                width="28"
                height={h * 14}
                rx="4"
                fill="#94A3B8"
              />
            ))}
            <text x="128" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              1 → 2 → 3 → 4 (steady)
            </text>

            <line x1="256" y1="20" x2="256" y2="162" stroke="#CBD5E1" strokeDasharray="3 4" className="dark:stroke-zinc-700" />

            <text x="388" y="24" textAnchor="middle" className="fill-zinc-900 font-sans text-[11px] font-semibold dark:fill-zinc-100">
              Exponential (×2 each fold)
            </text>
            {[
              { label: '1', h: 12 },
              { label: '2', h: 24 },
              { label: '4', h: 48 },
              { label: '8', h: 96 },
            ].map((bar, i) => (
              <g key={`exp-${bar.label}`}>
                <rect
                  x={298 + i * 46}
                  y={132 - bar.h}
                  width="30"
                  height={bar.h}
                  rx="4"
                  fill={accentColor}
                />
                <text
                  x={313 + i * 46}
                  y={126 - bar.h}
                  textAnchor="middle"
                  style={{ fill: accentColor }}
                  className="font-mono text-[10px] font-bold"
                >
                  {bar.label}
                </text>
              </g>
            ))}
            <text x="388" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              1 → 2 → 4 → 8 → SKYROCKETS!
            </text>
          </svg>
        );

      case 'exp-caesar-cipher':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing each letter of CAT shifting 3 places forward in the alphabet to become FDW"
          >
            <text x="260" y="24" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-300">
              Shift Every Letter Forward by the Same Secret Key (+3)
            </text>
            {['C', 'A', 'T'].map((ch, i) => {
              const x = 128 + i * 110;
              const coded = ['F', 'D', 'W'][i];
              return (
                <g key={ch}>
                  <rect x={x} y="42" width="44" height="36" rx="8" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-400" strokeWidth="1.8" />
                  <text x={x + 22} y="65" textAnchor="middle" className="fill-zinc-900 font-mono text-sm font-bold dark:fill-zinc-100">{ch}</text>
                  <path d={`M ${x + 22} 80 V 104`} stroke={accentColor} strokeWidth="2.2" />
                  <text x={x + 40} y="96" style={{ fill: accentColor }} className="font-mono text-[10px] font-bold">+3</text>
                  <rect x={x} y="108" width="44" height="36" rx="8" fill={accentColor} />
                  <text x={x + 22} y="131" textAnchor="middle" className="fill-white font-mono text-sm font-bold">{coded}</text>
                </g>
              );
            })}
            <text x="260" y="168" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              To crack it, shift every letter backward (−3) until real words pop out!
            </text>
          </svg>
        );

      case 'exp-vault-lock':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing three logic gates: AND needs both inputs ON, OR needs either input ON, and NOT flips the signal"
          >
            {[
              { x: 24, title: 'AND Gate', rule: 'Both ON → ON', ex: '1 & 1 = 1', color: accentColor },
              { x: 186, title: 'OR Gate', rule: 'Either ON → ON', ex: '1 | 0 = 1', color: '#0D9488' },
              { x: 348, title: 'NOT Gate', rule: 'Flips Signal', ex: 'NOT 0 = 1', color: '#E11D48' },
            ].map((g) => (
              <g key={g.title}>
                <rect x={g.x} y="34" width="148" height="98" rx="12" className="fill-white dark:fill-[#161B22]" stroke={g.color} strokeWidth="2" />
                <text x={g.x + 74} y="62" textAnchor="middle" style={{ fill: g.color }} className="font-display text-xs font-bold">
                  {g.title}
                </text>
                <text x={g.x + 74} y="86" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-medium dark:fill-zinc-300">
                  {g.rule}
                </text>
                <text x={g.x + 74} y="112" textAnchor="middle" className="fill-zinc-500 font-mono text-[10.5px] font-bold dark:fill-zinc-400">
                  {g.ex}
                </text>
              </g>
            ))}
            <text x="260" y="160" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              Combine AND + NOT gates to build unbreakable hardware security rules
            </text>
          </svg>
        );

      case 'exp-led-resistor':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing a resistor slowing electric current from a battery so a delicate LED glows safely instead of burning out"
          >
            <rect x="34" y="54" width="84" height="54" rx="10" className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2" />
            <text x="76" y="78" textAnchor="middle" className="fill-zinc-900 font-mono text-xs font-bold dark:fill-zinc-100">9V Push</text>
            <text x="76" y="96" textAnchor="middle" className="fill-zinc-500 font-sans text-[10px] dark:fill-zinc-400">Battery</text>

            <path d="M 118 81 H 188" stroke={accentColor} strokeWidth="3" />

            <rect x="188" y="54" width="136" height="54" rx="10" fill={accentColor} fillOpacity="0.14" stroke={accentColor} strokeWidth="2.2" />
            <text x="256" y="78" textAnchor="middle" style={{ fill: accentColor }} className="font-display text-xs font-bold">Resistor (Ω)</text>
            <text x="256" y="96" textAnchor="middle" className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-300">Safety Speed Bump</text>

            <path d="M 324 81 H 392" stroke="#059669" strokeWidth="2.5" />

            <circle cx="436" cy="81" r="30" fill="#F59E0B" fillOpacity="0.22" stroke="#D97706" strokeWidth="2.2" />
            <text x="436" y="78" textAnchor="middle" className="fill-amber-800 font-mono text-xs font-bold dark:fill-amber-300">LED</text>
            <text x="436" y="94" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-400">Safe Glow</text>

            <text x="260" y="152" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              No resistor = huge current surge = instant POP!
            </text>
          </svg>
        );

      case 'exp-mars-lander':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing Mars gravity pulling a lander downward while retro-rocket thrust pushes upward to slow its fall"
          >
            <rect x="188" y="56" width="144" height="56" rx="12" className="fill-white stroke-zinc-700 dark:fill-[#161B22] dark:stroke-zinc-300" strokeWidth="2" />
            <text x="260" y="81" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">Mars Lander</text>
            <text x="260" y="98" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">Falling toward Mars</text>

            {/* Upward Thrust Arrow */}
            <path d="M 260 54 V 16" stroke={accentColor} strokeWidth="3" />
            <path d="M 252 24 L 260 14 L 268 24" fill="none" stroke={accentColor} strokeWidth="3" />
            <text x="280" y="34" style={{ fill: accentColor }} className="font-mono text-[11px] font-bold">
              Upward Thrust (Brakes!)
            </text>

            {/* Downward Gravity Arrow */}
            <path d="M 260 114 V 154" stroke="#E11D48" strokeWidth="3" />
            <path d="M 252 146 L 260 156 L 268 146" fill="none" stroke="#E11D48" strokeWidth="3" />
            <text x="280" y="142" className="fill-rose-600 font-mono text-[11px] font-bold dark:fill-rose-400">
              Mars Gravity (Pulls down)
            </text>
          </svg>
        );

      case 'exp-ice-floats':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram comparing tightly packed liquid water molecules to open hexagonal frozen ice molecules with empty space inside"
          >
            <text x="130" y="24" textAnchor="middle" className="fill-zinc-700 font-sans text-[11px] font-semibold dark:fill-zinc-300">
              Liquid Water (Packed Close)
            </text>
            {[
              [100, 72], [128, 68], [156, 74], [112, 98], [142, 96], [126, 118],
            ].map(([cx, cy], i) => (
              <circle key={`liq-${i}`} cx={cx} cy={cy} r="10" fill={accentColor} />
            ))}
            <text x="130" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              Denser (1.00 g/cm³) → Sinks
            </text>

            <line x1="260" y1="20" x2="260" y2="162" stroke="#CBD5E1" strokeDasharray="3 4" className="dark:stroke-zinc-700" />

            <text x="390" y="24" textAnchor="middle" className="fill-zinc-900 font-sans text-[11px] font-semibold dark:fill-zinc-100">
              Solid Ice (Open Hexagon Ring)
            </text>
            <polygon points="390,48 430,70 430,112 390,134 350,112 350,70" fill="#38BDF8" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2" strokeDasharray="4 3" />
            {[
              [390, 48], [430, 70], [430, 112], [390, 134], [350, 112], [350, 70],
            ].map(([cx, cy], i) => (
              <circle key={`ice-${i}`} cx={cx} cy={cy} r="9" fill="#0284C7" />
            ))}
            <text x="390" y="95" textAnchor="middle" className="fill-sky-700 font-mono text-[9.5px] font-bold dark:fill-sky-300">Empty Gap</text>
            <text x="390" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              Less Dense (0.92 g/cm³) → Floats!
            </text>
          </svg>
        );

      case 'exp-ice-age-creature':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram showing how natural selection filters traits across generations when climate turns snowy and freezing"
          >
            <rect x="26" y="42" width="134" height="84" rx="12" className="fill-white stroke-zinc-600 dark:fill-[#161B22] dark:stroke-zinc-400" strokeWidth="1.8" />
            <text x="93" y="70" textAnchor="middle" className="fill-zinc-900 font-display text-xs font-bold dark:fill-zinc-100">1. Mixed Traits</text>
            <text x="93" y="92" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">Thin vs. Thick Fur</text>
            <text x="93" y="108" textAnchor="middle" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">Dark vs. White Coat</text>

            <path d="M 164 84 H 192" stroke="#94A3B8" strokeWidth="2.2" />

            <rect x="196" y="42" width="132" height="84" rx="12" fill="#0EA5E9" fillOpacity="0.14" stroke="#0284C7" strokeWidth="2" />
            <text x="262" y="72" textAnchor="middle" className="fill-sky-800 font-display text-xs font-bold dark:fill-sky-300">2. Ice Age Filter</text>
            <text x="262" y="94" textAnchor="middle" className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-300">−25°C Snow + Wolves</text>

            <path d="M 332 84 H 360" stroke={accentColor} strokeWidth="2.2" />

            <rect x="364" y="42" width="134" height="84" rx="12" fill={accentColor} fillOpacity="0.12" stroke={accentColor} strokeWidth="2" />
            <text x="431" y="70" textAnchor="middle" style={{ fill: accentColor }} className="font-display text-xs font-bold">3. Survivors Pass On</text>
            <text x="431" y="94" textAnchor="middle" className="fill-zinc-700 font-mono text-[10px] dark:fill-zinc-300">Warm + White Genes</text>

            <text x="260" y="156" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              Helpful traits survive the filter and spread across future generations
            </text>
          </svg>
        );

      case 'exp-cosmic-calendar':
        return (
          <svg
            viewBox="0 0 520 180"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Diagram compressing 13.8 billion years into one calendar year from Jan 1 Big Bang to Sep 2 Earth to Dec 31 Humans"
          >
            <line x1="40" y1="88" x2="480" y2="88" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            {[
              { x: 52, date: 'Jan 1', label: 'Big Bang', color: accentColor },
              { x: 200, date: 'May 11', label: 'Milky Way', color: '#7C3AED' },
              { x: 344, date: 'Sep 2', label: 'Earth Born', color: '#2563EB' },
              { x: 468, date: 'Dec 31', label: 'Humans!', color: '#E11D48' },
            ].map((m) => (
              <g key={m.date}>
                <circle cx={m.x} cy="88" r="8" fill={m.color} />
                <text x={m.x} y="64" textAnchor="middle" style={{ fill: m.color }} className="font-mono text-[11px] font-bold">
                  {m.date}
                </text>
                <text x={m.x} y="114" textAnchor="middle" className="fill-zinc-800 font-sans text-[10.5px] font-semibold dark:fill-zinc-200">
                  {m.label}
                </text>
              </g>
            ))}
            <text x="260" y="154" textAnchor="middle" className="fill-zinc-600 font-mono text-[10.5px] dark:fill-zinc-300">
              1 Cosmic Day = 37.8 million years · All human history = final minutes!
            </text>
          </svg>
        );
    }
  };

  return (
    <figure className="overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
      {renderSvg()}
      <figcaption className="mt-2 border-t border-[#ECEAE4] pt-2 text-center text-xs text-zinc-500 dark:border-[#242B37] dark:text-zinc-400">
        {caption}
      </figcaption>
    </figure>
  );
};
