import React from 'react';
import type { PhenomenonPreviewSpec } from '../engine/phenomenonPreviews';

interface AmbientPhenomenonGlyphProps {
  spec: PhenomenonPreviewSpec;
  className?: string;
}

/**
 * Compact, jewel-crisp luminous scientific emblem rendered in the header row
 * of each thick title-first 3D glass card so every topic & lesson carries its
 * domain motif without sacrificing vertical space for full unclipped titles.
 */
export const AmbientPhenomenonGlyph: React.FC<AmbientPhenomenonGlyphProps> = React.memo(
  ({ spec, className = 'h-4 w-4' }) => {
    const p = spec.primaryHex;
    const s = spec.secondaryHex;
    const g = '#F3C979';

    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`shrink-0 ${className}`}
      >
        {(() => {
          switch (spec.archetype) {
            case 'orbit-gravity':
              return (
                <>
                  <ellipse cx="12" cy="12" rx="9" ry="4.2" transform="rotate(-24 12 12)" stroke={p} strokeWidth="1.5" />
                  <circle cx="12" cy="12" r="2.7" fill={g} />
                  <circle cx="18.8" cy="8.8" r="1.4" fill={s} />
                </>
              );
            case 'wave-optics':
              return (
                <>
                  <path d="M2.5 12 C5.2 5.5, 8.8 5.5, 11.5 12 C14.2 18.5, 17.8 18.5, 21.5 12" stroke={p} strokeWidth="1.65" strokeLinecap="round" />
                  <path d="M2.5 12 C5.5 16.5, 9 16.5, 12 12 C15 7.5, 18.5 7.5, 21.5 12" stroke={g} strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
                </>
              );
            case 'force-motion':
              return (
                <>
                  <path d="M4 18 L18.5 6.5" stroke={p} strokeWidth="1.7" strokeLinecap="round" />
                  <path d="M13 5.8 L19 6.2 L17.4 12" stroke={g} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="5.5" cy="16.8" r="2.2" fill={s} />
                </>
              );
            case 'fluid-thermal':
              return (
                <>
                  <path d="M4 9 C7 6.5, 10 11.5, 13 9 C16 6.5, 18.5 10.5, 20.5 8.5" stroke={p} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M3.5 15 C6.5 12.5, 9.5 17.5, 12.5 15 C15.5 12.5, 18.5 16.5, 20.5 14.5" stroke={g} strokeWidth="1.5" strokeLinecap="round" />
                </>
              );
            case 'curve-tangent':
              return (
                <>
                  <path d="M3.5 18 C8.5 17.5, 13 13, 19.5 5" stroke={p} strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="7" y1="15.2" x2="18.5" y2="8.8" stroke={g} strokeWidth="1.35" strokeLinecap="round" />
                  <circle cx="12.8" cy="12" r="2" fill={s} />
                </>
              );
            case 'ratio-fraction':
              return (
                <>
                  <circle cx="12" cy="12" r="8" stroke={p} strokeWidth="1.5" />
                  <path d="M12 12 L12 4 A8 8 0 0 1 19.8 13.5 Z" fill={g} opacity="0.55" />
                  <line x1="12" y1="12" x2="12" y2="4" stroke={g} strokeWidth="1.4" />
                  <line x1="12" y1="12" x2="19.6" y2="13.5" stroke={s} strokeWidth="1.4" />
                </>
              );
            case 'geometry-matrix':
              return (
                <>
                  <polygon points="12,3.5 20,8.2 20,15.8 12,20.5 4,15.8 4,8.2" stroke={p} strokeWidth="1.45" />
                  <path d="M12 3.5 L12 12 L20 8.2 M12 12 L4 8.2 M12 12 L12 20.5" stroke={g} strokeWidth="1.15" opacity="0.82" />
                </>
              );
            case 'data-probability':
              return (
                <>
                  <path d="M3 18.5 C6.5 18.5, 8.5 6.5, 12 6.5 C15.5 6.5, 17.5 18.5, 21 18.5" stroke={p} strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="12" y1="6.5" x2="12" y2="18.5" stroke={g} strokeWidth="1.25" strokeDasharray="2 2" />
                </>
              );
            case 'search-tree':
              return (
                <>
                  <path d="M12 6 L6.5 12.5 M12 6 L17.5 12.5 M6.5 12.5 L4.5 18 M6.5 12.5 L9.5 18 M17.5 12.5 L19.5 18" stroke={p} strokeWidth="1.35" strokeLinecap="round" />
                  <circle cx="12" cy="5.5" r="2.1" fill={g} />
                  <circle cx="6.5" cy="12.5" r="1.7" fill={p} />
                  <circle cx="17.5" cy="12.5" r="1.7" fill={s} />
                </>
              );
            case 'code-grid':
              return (
                <>
                  <rect x="4" y="4.5" width="6.5" height="6.5" rx="1.5" stroke={p} strokeWidth="1.4" />
                  <rect x="13.5" y="4.5" width="6.5" height="6.5" rx="1.5" stroke={s} strokeWidth="1.4" />
                  <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke={s} strokeWidth="1.4" />
                  <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill={g} opacity="0.5" stroke={g} strokeWidth="1.4" />
                </>
              );
            case 'logic-gate':
              return (
                <>
                  <path d="M5 7 H11.5 A5 5 0 0 1 11.5 17 H5 Z" stroke={p} strokeWidth="1.5" strokeLinejoin="round" />
                  <line x1="2.5" y1="9.5" x2="5" y2="9.5" stroke={g} strokeWidth="1.4" />
                  <line x1="2.5" y1="14.5" x2="5" y2="14.5" stroke={g} strokeWidth="1.4" />
                  <line x1="16.5" y1="12" x2="21.5" y2="12" stroke={s} strokeWidth="1.6" strokeLinecap="round" />
                </>
              );
            case 'cpu-memory':
              return (
                <>
                  <rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke={p} strokeWidth="1.5" />
                  <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill={g} opacity="0.7" />
                  <path d="M9.5 3.5 V6.5 M14.5 3.5 V6.5 M9.5 17.5 V20.5 M14.5 17.5 V20.5 M3.5 9.5 H6.5 M3.5 14.5 H6.5 M17.5 9.5 H20.5 M17.5 14.5 H20.5" stroke={s} strokeWidth="1.3" strokeLinecap="round" />
                </>
              );
            case 'circuit-rc':
              return (
                <>
                  <path d="M2.5 12 H6 L7.5 8.5 L10 15.5 L12.5 8.5 L14 12 H16.5" stroke={p} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <line x1="17" y1="7.5" x2="17" y2="16.5" stroke={g} strokeWidth="1.6" strokeLinecap="round" />
                  <line x1="20" y1="7.5" x2="20" y2="16.5" stroke={s} strokeWidth="1.6" strokeLinecap="round" />
                </>
              );
            case 'ac-filter':
              return (
                <>
                  <path d="M3 16 C6 16, 7.5 7, 11 7 C14.5 7, 15.5 15.5, 21 15.5" stroke={g} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M3 12 C5.5 9, 8 15, 10.5 12 C13 9, 15.5 15, 18 12" stroke={p} strokeWidth="1.45" strokeLinecap="round" />
                </>
              );
            case 'molecule-bond':
              return (
                <>
                  <path d="M7.5 15.5 L12 8.5 L16.5 15.5 M12 8.5 L12 4.5" stroke={p} strokeWidth="1.45" strokeLinecap="round" />
                  <circle cx="12" cy="8.5" r="2.2" fill={g} />
                  <circle cx="7.2" cy="16" r="1.9" fill={p} />
                  <circle cx="16.8" cy="16" r="1.9" fill={s} />
                </>
              );
            case 'atom-periodic':
              return (
                <>
                  <ellipse cx="12" cy="12" rx="8.8" ry="3.4" transform="rotate(30 12 12)" stroke={p} strokeWidth="1.35" />
                  <ellipse cx="12" cy="12" rx="8.8" ry="3.4" transform="rotate(-30 12 12)" stroke={s} strokeWidth="1.35" />
                  <circle cx="12" cy="12" r="2.2" fill={g} />
                </>
              );
            case 'reaction-energy':
              return (
                <>
                  <path d="M3 16.5 H6.5 C8.5 16.5, 9.5 6.5, 12.2 6.5 C15 6.5, 15.5 13.5, 18 13.5 H21" stroke={p} strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="12.2" cy="6.5" r="1.8" fill={g} />
                </>
              );
            case 'dna-helix':
              return (
                <>
                  <path d="M7 4 C14 7.5, 14 10.5, 7 14 C14 17.5, 14 19, 10 20.5" stroke={p} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M17 4 C10 7.5, 10 10.5, 17 14 C10 17.5, 10 19, 14 20.5" stroke={s} strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="9.2" y1="8.8" x2="14.8" y2="8.8" stroke={g} strokeWidth="1.2" />
                  <line x1="9.2" y1="15.2" x2="14.8" y2="15.2" stroke={g} strokeWidth="1.2" />
                </>
              );
            case 'cell-micrograph':
              return (
                <>
                  <ellipse cx="12" cy="12" rx="8.5" ry="6.8" stroke={p} strokeWidth="1.5" />
                  <circle cx="11.2" cy="11.5" r="2.6" fill={g} opacity="0.72" />
                  <circle cx="16.2" cy="13.8" r="1.2" fill={s} />
                </>
              );
            case 'ecology-evolution':
              return (
                <>
                  <path d="M5 19 C5.5 11.5, 10 6.5, 19 5 C17.8 13.5, 13.5 18, 5 19 Z" stroke={p} strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M5 19 L14.5 9.5" stroke={g} strokeWidth="1.3" strokeLinecap="round" />
                </>
              );
            case 'cosmic-timeline':
              return (
                <>
                  <circle cx="12" cy="12" r="8" stroke={p} strokeWidth="1.4" strokeDasharray="3 2" />
                  <circle cx="12" cy="12" r="4.2" stroke={s} strokeWidth="1.35" />
                  <circle cx="12" cy="12" r="1.8" fill={g} />
                </>
              );
            case 'earth-strata':
            default:
              return (
                <>
                  <path d="M3 9 C7 7, 11 10.5, 15 8.5 C17.5 7.2, 19.5 8, 21 9" stroke={g} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M3 13.5 C7.5 11.8, 11.5 15, 15.5 13 C18 11.8, 19.5 12.6, 21 13.5" stroke={p} strokeWidth="1.5" strokeLinecap="round" />
                  <path d="M3 18 C7.5 16.5, 12 19, 16 17.5 C18.2 16.8, 19.5 17.2, 21 18" stroke={s} strokeWidth="1.5" strokeLinecap="round" />
                </>
              );
          }
        })()}
      </svg>
    );
  }
);

AmbientPhenomenonGlyph.displayName = 'AmbientPhenomenonGlyph';
