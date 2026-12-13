import glossaryRaw from '../data/glossary.json';
import { DOMAIN_GLOSSARY_ENTRIES } from '../data/domainGlossary';
import type { SubjectId } from '../types/curriculum';

export interface GlossaryEntry {
  id: string;
  subjectId: SubjectId;
  term: string;
  definition: string;
  analogy?: string;
  aliases?: string[];
}

const baseGlossary: Record<string, GlossaryEntry> = glossaryRaw as Record<
  string,
  GlossaryEntry
>;

const extendedMap: Record<string, GlossaryEntry> = Object.fromEntries(
  DOMAIN_GLOSSARY_ENTRIES.map((entry) => [entry.id, entry])
);

export const GLOSSARY: Record<string, GlossaryEntry> = {
  ...extendedMap,
  ...baseGlossary,
};

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return GLOSSARY[id];
}

export type RichTextSegment =
  | { type: 'text'; value: string }
  | { type: 'term'; id: string; label: string };

const TERM_TOKEN_REGEX = /\{\{term:([a-z0-9-]+)(?:\|([^}]+))?\}\}/g;

/**
 * Pure parser turning inline `{{term:id}}` or `{{term:id|custom label}}`
 * markers inside lesson copy into plain text and glossary term segments.
 */
export function parseGlossaryTokens(input: string): RichTextSegment[] {
  const segments: RichTextSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(TERM_TOKEN_REGEX)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, matchIndex) });
    }
    const id = match[1];
    const customLabel = match[2];
    const entry = GLOSSARY[id];
    const label = customLabel ?? entry?.term ?? id;
    if (entry) {
      segments.push({ type: 'term', id, label });
    } else {
      segments.push({ type: 'text', value: label });
    }
    lastIndex = matchIndex + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

/**
 * Computes a viewport-safe horizontal and vertical anchor for an inline term popover
 * so it never clips off the left, right, top, or bottom edges (including 390px iPhones).
 */
export function computePopoverPosition(
  triggerRect: { left: number; right: number; top: number; bottom: number; width: number },
  viewport: { width: number; height: number },
  popoverWidth = 288,
  estimatedHeight = 165,
  margin = 12
): { left: number; top: number; placement: 'below' | 'above'; width: number } {
  const safeWidth = Math.min(popoverWidth, viewport.width - margin * 2);
  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const rawLeft = triggerCenterX - safeWidth / 2;
  const left = Math.max(margin, Math.min(viewport.width - safeWidth - margin, rawLeft));

  const spaceBelow = viewport.height - triggerRect.bottom;
  const spaceAbove = triggerRect.top;
  const placement: 'below' | 'above' =
    spaceBelow >= estimatedHeight + margin || spaceBelow >= spaceAbove ? 'below' : 'above';

  const top =
    placement === 'below'
      ? Math.min(viewport.height - margin - 80, triggerRect.bottom + 8)
      : Math.max(margin, triggerRect.top - estimatedHeight - 8);

  return { left: Math.round(left), top: Math.round(top), placement, width: Math.round(safeWidth) };
}
