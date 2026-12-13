import React from 'react';
import type { SubjectId } from '../types/curriculum';

interface SubjectIconProps {
  subjectId: SubjectId;
  className?: string;
}

/**
 * Compact 28x28 subject emblems drawn in the same scientific field-atlas line language
 * as SubjectIllustration (wave trace for Physics, molecular ring for Chemistry,
 * branching timeline for Big History, etc.).
 */
export const SubjectIcon: React.FC<SubjectIconProps> = ({ subjectId, className = 'w-6 h-6' }) => {
  switch (subjectId) {
    case 'math':
      // Coordinate curve with tangent & point of tangency
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M4 22H24M6 5V24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
          <path d="M6 21C10 21 15 17 22 6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M9 21.5L23 11.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2.5" strokeLinecap="round" opacity="0.75" />
          <circle cx="15.5" cy="15.4" r="2.5" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'cs':
      // Structured search tree with active waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 6.5L8 14.5M14 6.5L20 14.5M8 14.5L5 21.5M8 14.5L11 21.5M20 14.5L17 21.5M20 14.5L23 21.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          <circle cx="14" cy="6.5" r="2.5" fill="currentColor" />
          <circle cx="8" cy="14.5" r="2.1" fill="currentColor" opacity="0.8" />
          <circle cx="20" cy="14.5" r="2.1" fill="currentColor" />
          <circle cx="5" cy="21.5" r="1.6" fill="currentColor" opacity="0.45" />
          <circle cx="11" cy="21.5" r="1.6" fill="currentColor" opacity="0.45" />
          <circle cx="17" cy="21.5" r="2.3" fill="var(--odyssey-amber, #D97706)" />
          <circle cx="23" cy="21.5" r="1.6" fill="currentColor" opacity="0.45" />
        </svg>
      );
    case 'ce':
      // Logic gate symbol with probe waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M3 10H8M3 18H8M19.5 14H24.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 7H13C16.9 7 19.5 10.1 19.5 14C19.5 17.9 16.9 21 13 21H8V7Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="23.5" cy="14" r="2.2" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'ee':
      // Schematic resistor & measurement probe
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M3 14H7L9 9L12.5 19L16 9L19.5 19L21.5 14H25" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="4.5" cy="14" r="1.6" fill="currentColor" opacity="0.7" />
          <circle cx="23.5" cy="14" r="2.2" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'physics':
      // Wave trace with crest waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M3 14H25" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 2" opacity="0.4" />
          <path d="M3 14C5.5 7 8.5 7 11 14C13.5 21 16.5 21 19 14C21 8.5 23 8.5 25 14" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="7" cy="9.2" r="2.3" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'chemistry':
      // Molecular hexagonal ring with active atom waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <polygon points="13,6 19.5,9.7 19.5,17.3 13,21 6.5,17.3 6.5,9.7" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M19.5 9.7L23.5 7.5M13 9.5L16.5 11.5M16.5 15.8L13 17.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          <circle cx="23.5" cy="7.5" r="2.3" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'biology':
      // Double helix strand with locus waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M8 5C8 10.5 20 10.5 20 16C20 19.5 16 21.5 12 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 5C20 10.5 8 10.5 8 16C8 19.5 12 21.5 16 23" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" opacity="0.55" />
          <path d="M9.8 8.5H18.2M10.2 19.5H17.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
    case 'bighistory':
      // Branching timeline with threshold waypoint
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M4 16C10 16 14 14 23 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M11 15C14 11 17 8 21 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
          <path d="M13 14.5C16 17.5 19 19.5 23 20.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.8" />
          <circle cx="4.5" cy="16" r="1.8" fill="currentColor" />
          <circle cx="23" cy="9" r="2.4" fill="var(--odyssey-amber, #D97706)" />
        </svg>
      );
  }
};
