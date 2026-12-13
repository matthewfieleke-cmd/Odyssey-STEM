import React from 'react';
import type { SubjectId } from '../types/curriculum';

interface SubjectIllustrationProps {
  subjectId: SubjectId;
  className?: string;
}

/**
 * Unified living scientific field-atlas plate illustrations for all 8 Odyssey subjects.
 * Common visual vocabulary:
 *  - Fine archival coordinate ticks & reference lines (deep ink blue at low opacity)
 *  - Primary scientific structure drawn in crisp ink & teal strokes with subtle GPU-safe life
 *  - A single breathing amber waypoint highlighting the focal phenomenon
 */
export const SubjectIllustration: React.FC<SubjectIllustrationProps> = ({
  subjectId,
  className = 'h-24 w-full',
}) => {
  const gridColor = 'currentColor';
  const teal = 'var(--odyssey-teal, #225D58)';
  const amber = 'var(--odyssey-amber, #D95826)';

  const renderGridFrame = (scaleLabel: string) => (
    <g opacity="0.16">
      <line x1="16" y1="22" x2="224" y2="22" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1="16" y1="54" x2="224" y2="54" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1="16" y1="86" x2="224" y2="86" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1="56" y1="12" x2="56" y2="96" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1="120" y1="12" x2="120" y2="96" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <line x1="184" y1="12" x2="184" y2="96" stroke={gridColor} strokeWidth="0.75" strokeDasharray="2 3" />
      <text
        x="224"
        y="16"
        textAnchor="end"
        fill={gridColor}
        fontSize="7.5"
        fontFamily="var(--font-mono)"
        opacity="3.2"
      >
        {scaleLabel}
      </text>
    </g>
  );

  switch (subjectId) {
    case 'physics':
      // Wave trace with interference envelope, wavelength caliper & phase waypoint
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('λ · WAVE')}
          {/* Equilibrium axis */}
          <line x1="18" y1="54" x2="222" y2="54" stroke={gridColor} strokeWidth="1.2" opacity="0.45" />
          {/* Secondary harmonic wave gently breathing out of phase */}
          <path
            d="M 18 54 C 34 32, 50 32, 66 54 C 82 76, 98 76, 114 54 C 130 32, 146 32, 162 54 C 178 76, 194 76, 210 54"
            stroke={gridColor}
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity="0.35"
            className="plate-wave-secondary"
          />
          {/* Primary wave trace with gentle harmonic breath */}
          <path
            d="M 18 54 C 36 16, 54 16, 72 54 C 90 92, 108 92, 126 54 C 144 16, 162 16, 180 54 C 198 92, 210 86, 222 54"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
            className="plate-wave-primary"
          />
          {/* Wavelength caliper arrow between two crests */}
          <line x1="45" y1="22" x2="153" y2="22" stroke={gridColor} strokeWidth="1.1" opacity="0.6" />
          <line x1="45" y1="18" x2="45" y2="27" stroke={gridColor} strokeWidth="1.2" opacity="0.6" />
          <line x1="153" y1="18" x2="153" y2="27" stroke={gridColor} strokeWidth="1.2" opacity="0.6" />
          {/* Amplitude tick */}
          <line x1="153" y1="26" x2="153" y2="54" stroke={amber} strokeWidth="1.4" strokeDasharray="2 2" />
          {/* Amber crest waypoint */}
          <circle cx="153" cy="25.5" r="5.5" fill={amber} fillOpacity="0.22" className="plate-beacon-halo" style={{ transformOrigin: '153px 25.5px' }} />
          <circle cx="153" cy="25.5" r="3" fill={amber} />
          {/* Secondary node dots */}
          <circle cx="72" cy="54" r="2.2" fill={gridColor} opacity="0.65" />
          <circle cx="126" cy="54" r="2.2" fill={gridColor} opacity="0.65" />
        </svg>
      );

    case 'chemistry':
      // Molecular structure: aromatic hexagonal ring with substituent bonds & reactive amber atom
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('10⁻¹⁰ m')}
          {/* Slow orbiting molecular contour ring */}
          <circle
            cx="112"
            cy="55"
            r="37"
            stroke={gridColor}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.26"
            className="plate-orbit-spin"
            style={{ transformOrigin: '112px 55px' }}
          />
          {/* Hexagonal molecular ring */}
          <polygon
            points="112,26 137,40.5 137,69.5 112,84 87,69.5 87,40.5"
            stroke={gridColor}
            strokeWidth="2"
            strokeLinejoin="round"
            opacity="0.82"
          />
          {/* Conjugated inner bonds gently pulsing resonance */}
          <g className="plate-signal-shimmer">
            <line x1="112" y1="33" x2="131" y2="44" stroke={teal} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="131" y1="66" x2="112" y2="77" stroke={teal} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="93" y1="66" x2="93" y2="44" stroke={teal} strokeWidth="1.8" strokeLinecap="round" />
          </g>
          {/* Substituent side branches */}
          <line x1="137" y1="40.5" x2="168" y2="28" stroke={teal} strokeWidth="2" strokeLinecap="round" />
          <line x1="168" y1="28" x2="196" y2="42" stroke={gridColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <line x1="87" y1="69.5" x2="58" y2="82" stroke={gridColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <line x1="87" y1="40.5" x2="62" y2="29" stroke={gridColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          {/* Atom nodes */}
          <circle cx="112" cy="26" r="3.4" fill={teal} />
          <circle cx="137" cy="40.5" r="3.4" fill={teal} />
          <circle cx="137" cy="69.5" r="3.4" fill={gridColor} opacity="0.8" />
          <circle cx="112" cy="84" r="3.4" fill={gridColor} opacity="0.8" />
          <circle cx="87" cy="69.5" r="3.4" fill={teal} />
          <circle cx="87" cy="40.5" r="3.4" fill={gridColor} opacity="0.8" />
          <circle cx="58" cy="82" r="3.6" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.8" />
          <circle cx="196" cy="42" r="3.6" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.8" />
          {/* Focal amber active-site atom */}
          <circle cx="168" cy="28" r="7" fill={amber} fillOpacity="0.22" className="plate-beacon-halo" style={{ transformOrigin: '168px 28px' }} />
          <circle cx="168" cy="28" r="4" fill={amber} />
        </svg>
      );

    case 'bighistory':
      // Branching timeline across cosmic, planetary, biological & human thresholds
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('13.8 Gyr')}
          {/* Radiating logarithmic epoch arcs gently breathing outward */}
          <g className="plate-epoch-pulse" style={{ transformOrigin: '32px 54px' }}>
            <path d="M 32 54 A 46 46 0 0 1 70 20" stroke={gridColor} strokeWidth="1" strokeDasharray="2 3" opacity="0.28" />
            <path d="M 32 54 A 96 96 0 0 1 116 14" stroke={gridColor} strokeWidth="1" strokeDasharray="2 3" opacity="0.24" />
          </g>
          {/* Main trunk timeline */}
          <path
            d="M 24 60 C 62 60, 84 56, 126 52 C 164 48, 186 44, 214 36"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Branch 1: Stars & Elements */}
          <path d="M 74 58 C 94 42, 114 30, 146 24" stroke={gridColor} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          {/* Branch 2: Planetary Biosphere */}
          <path d="M 118 53 C 142 66, 168 74, 206 78" stroke={teal} strokeWidth="1.8" strokeLinecap="round" opacity="0.82" />
          {/* Sub-branch: Collective Learning */}
          <path d="M 156 67 C 176 62, 192 58, 214 58" stroke={gridColor} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
          {/* Origin & threshold nodes */}
          <circle cx="24" cy="60" r="3.6" fill={gridColor} opacity="0.85" />
          <circle cx="74" cy="58" r="3" fill={teal} className="plate-signal-shimmer" />
          <circle cx="118" cy="53" r="3.2" fill={teal} />
          <circle cx="146" cy="24" r="2.6" fill={gridColor} opacity="0.7" />
          <circle cx="156" cy="67" r="2.8" fill={teal} className="plate-signal-shimmer" />
          <circle cx="206" cy="78" r="2.6" fill={teal} />
          <circle cx="214" cy="58" r="2.4" fill={gridColor} opacity="0.7" />
          {/* Present-day amber threshold waypoint */}
          <circle cx="214" cy="36" r="6.5" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '214px 36px' }} />
          <circle cx="214" cy="36" r="3.4" fill={amber} />
        </svg>
      );

    case 'math':
      // Coordinate plane with smooth curve, secant & tangent convergence, and amber tangency point
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('f(x) · dy/dx')}
          {/* Axes */}
          <line x1="28" y1="86" x2="216" y2="86" stroke={gridColor} strokeWidth="1.3" opacity="0.55" />
          <line x1="40" y1="18" x2="40" y2="94" stroke={gridColor} strokeWidth="1.3" opacity="0.55" />
          {/* Smooth rising curve */}
          <path
            d="M 40 82 C 88 80, 128 66, 198 20"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Secant line gently converging toward tangent slope */}
          <line
            x1="68"
            y1="88"
            x2="206"
            y2="30"
            stroke={gridColor}
            strokeWidth="1.3"
            strokeDasharray="3 3"
            opacity="0.48"
            className="plate-tangent-rock"
            style={{ transformOrigin: '138px 53px' }}
          />
          {/* Tangent line */}
          <line x1="76" y1="82" x2="196" y2="26" stroke={gridColor} strokeWidth="1.7" opacity="0.82" />
          {/* Drop coordinate guides */}
          <line x1="138" y1="53" x2="138" y2="86" stroke={amber} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
          <line x1="40" y1="53" x2="138" y2="53" stroke={amber} strokeWidth="1.2" strokeDasharray="2 2" opacity="0.8" />
          {/* Amber point of tangency */}
          <circle cx="138" cy="53" r="6.5" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '138px 53px' }} />
          <circle cx="138" cy="53" r="3.4" fill={amber} />
          {/* Neighboring secant point */}
          <circle cx="176" cy="34" r="2.6" fill={teal} />
        </svg>
      );

    case 'cs':
      // Structured search tree & highlighted traversal path with amber active node
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('O(log n)')}
          {/* Tree edges */}
          <path
            d="M 120 22 L 74 50 M 120 22 L 166 50 M 74 50 L 50 82 M 74 50 L 98 82 M 166 50 L 142 82 M 166 50 L 190 82"
            stroke={gridColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.4"
          />
          {/* Highlighted binary search traversal route pulsing softly */}
          <path
            d="M 120 22 L 166 50 L 142 82"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="plate-signal-shimmer"
          />
          {/* Nodes */}
          <circle cx="120" cy="22" r="5" fill={teal} />
          <circle cx="74" cy="50" r="4.2" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.6" />
          <circle cx="166" cy="50" r="4.6" fill={teal} />
          <circle cx="50" cy="82" r="3.6" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.4" opacity="0.7" />
          <circle cx="98" cy="82" r="3.6" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.4" opacity="0.7" />
          <circle cx="190" cy="82" r="3.6" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.4" opacity="0.7" />
          {/* Amber active target leaf */}
          <circle cx="142" cy="82" r="8" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '142px 82px' }} />
          <circle cx="142" cy="82" r="4.4" fill={amber} />
        </svg>
      );

    case 'ce':
      // Logic gate + silicon bus traces + square clock wave + amber probe point
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('CLK · 0/1')}
          {/* Input bus lines */}
          <path d="M 24 38 H 66 M 24 64 H 66" stroke={gridColor} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
          {/* Logic gate body */}
          <path
            d="M 66 28 H 90 C 107 28 118 38 118 51 C 118 64 107 74 90 74 H 66 V 28 Z"
            fill="var(--odyssey-surface, #FCFBF7)"
            stroke={gridColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Output trace into clock waveform */}
          <path d="M 118 51 H 144" stroke={teal} strokeWidth="2.2" strokeLinecap="round" />
          {/* Digital square wave trace pulsing cleanly */}
          <path
            d="M 144 64 H 158 V 36 H 178 V 64 H 198 V 36 H 218"
            stroke={teal}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="plate-signal-shimmer"
          />
          {/* Amber probe node on gate output */}
          <circle cx="136" cy="51" r="6.5" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '136px 51px' }} />
          <circle cx="136" cy="51" r="3.4" fill={amber} />
          {/* Input pins */}
          <circle cx="24" cy="38" r="2.6" fill={teal} />
          <circle cx="24" cy="64" r="2.6" fill={gridColor} opacity="0.7" />
        </svg>
      );

    case 'ee':
      // Schematic resistor divider loop paired with exponential RC response trace & amber meter probe
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('V · τ=RC')}
          {/* Left schematic divider loop */}
          <path
            d="M 32 24 H 74 L 78 32 L 70 38 L 78 44 L 70 50 L 74 56 V 84 H 32"
            stroke={gridColor}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
          />
          {/* Voltage source circle */}
          <circle cx="32" cy="54" r="11" fill="var(--odyssey-surface, #FCFBF7)" stroke={gridColor} strokeWidth="1.8" opacity="0.85" />
          <path d="M 32 48 V 53 M 29.5 50.5 H 34.5 M 29.5 59 H 34.5" stroke={gridColor} strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
          {/* Tap wire out to oscilloscope trace */}
          <line x1="74" y1="56" x2="112" y2="56" stroke={amber} strokeWidth="1.7" strokeDasharray="3 2" className="plate-signal-shimmer" />
          {/* Oscilloscope axes */}
          <line x1="118" y1="84" x2="218" y2="84" stroke={gridColor} strokeWidth="1.2" opacity="0.45" />
          <line x1="118" y1="24" x2="118" y2="84" stroke={gridColor} strokeWidth="1.2" opacity="0.45" />
          {/* Asymptote dashed ceiling */}
          <line x1="118" y1="30" x2="216" y2="30" stroke={gridColor} strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />
          {/* Exponential RC charging trace */}
          <path
            d="M 118 84 C 132 48, 154 34, 216 31"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
            className="plate-signal-shimmer"
          />
          {/* Amber tau = 1RC waypoint (63.2%) */}
          <circle cx="146" cy="48" r="6.5" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '146px 48px' }} />
          <circle cx="146" cy="48" r="3.4" fill={amber} />
          {/* Tap node */}
          <circle cx="74" cy="56" r="2.8" fill={amber} />
        </svg>
      );

    case 'biology':
      // Double helix strand + base rungs with highlighted amber locus
      return (
        <svg viewBox="0 0 240 108" fill="none" className={`odyssey-living-plate ${className}`} aria-hidden="true">
          {renderGridFrame('DNA · 3′→5′')}
          {/* Base-pair rungs */}
          <g stroke={gridColor} strokeWidth="1.4" strokeLinecap="round" opacity="0.4">
            <line x1="48" y1="42" x2="48" y2="66" />
            <line x1="68" y1="32" x2="68" y2="76" />
            <line x1="114" y1="38" x2="114" y2="70" />
            <line x1="136" y1="31" x2="136" y2="77" />
            <line x1="176" y1="41" x2="176" y2="67" />
            <line x1="196" y1="33" x2="196" y2="75" />
          </g>
          {/* Highlighted amber codon rung */}
          <line x1="136" y1="31" x2="136" y2="77" stroke={amber} strokeWidth="2.2" strokeLinecap="round" />
          {/* Strand A gently breathing */}
          <path
            d="M 22 72 C 48 72, 54 28, 86 28 C 118 28, 118 80, 150 80 C 182 80, 188 28, 218 28"
            stroke={teal}
            strokeWidth="2.4"
            strokeLinecap="round"
            className="plate-helix-a"
          />
          {/* Strand B gently counter-breathing */}
          <path
            d="M 22 36 C 48 36, 54 80, 86 80 C 118 80, 118 28, 150 28 C 182 28, 188 80, 218 80"
            stroke={gridColor}
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.72"
            className="plate-helix-b"
          />
          {/* Amber genetic waypoint */}
          <circle cx="136" cy="54" r="6.5" fill={amber} fillOpacity="0.24" className="plate-beacon-halo" style={{ transformOrigin: '136px 54px' }} />
          <circle cx="136" cy="54" r="3.4" fill={amber} />
        </svg>
      );
  }
};
