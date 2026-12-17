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

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type PopoverPlacement = 'below' | 'above' | 'right' | 'left';

export interface PopoverPositionOptions {
  popoverWidth?: number;
  estimatedHeight?: number;
  margin?: number;
  safeInsets?: Partial<SafeAreaInsets>;
}

/**
 * Computes a viewport- and safe-area-clamped anchor for an inline glossary popover
 * so it never collides with the iPhone Dynamic Island / notch or clips off the bottom
 * of short (~390–430px) horizontal mobile landscape viewports.
 */
export function computePopoverPosition(
  triggerRect: { left: number; right: number; top: number; bottom: number; width: number },
  viewport: { width: number; height: number },
  popoverWidthOrOptions: number | PopoverPositionOptions = 288,
  estimatedHeightArg = 236,
  marginArg = 12
): {
  left: number;
  top: number;
  placement: PopoverPlacement;
  width: number;
  maxHeight: number;
} {
  const opts: PopoverPositionOptions =
    typeof popoverWidthOrOptions === 'number'
      ? {
          popoverWidth: popoverWidthOrOptions,
          estimatedHeight: estimatedHeightArg,
          margin: marginArg,
        }
      : popoverWidthOrOptions;

  const targetWidth = opts.popoverWidth ?? 288;
  const cardHeight = Math.max(80, opts.estimatedHeight ?? 236);
  const margin = opts.margin ?? 12;

  const safeTop = Math.max(0, opts.safeInsets?.top ?? 0);
  const safeRight = Math.max(0, opts.safeInsets?.right ?? 0);
  const safeBottom = Math.max(0, opts.safeInsets?.bottom ?? 0);
  const safeLeft = Math.max(0, opts.safeInsets?.left ?? 0);

  const minLeft = safeLeft + margin;
  const maxRightEdge = Math.max(minLeft + 180, viewport.width - safeRight - margin);
  const minTop = safeTop + margin;
  const maxBottomEdge = Math.max(minTop + 120, viewport.height - safeBottom - margin);

  const maxHeight = Math.max(120, Math.round(maxBottomEdge - minTop));
  const effectiveHeight = Math.min(cardHeight, maxHeight);
  const safeWidth = Math.min(targetWidth, Math.max(180, maxRightEdge - minLeft));

  const gap = 10;
  const spaceBelow = maxBottomEdge - (triggerRect.bottom + gap);
  const spaceAbove = triggerRect.top - gap - minTop;
  const spaceRight = maxRightEdge - (triggerRect.right + gap);
  const spaceLeft = triggerRect.left - gap - minLeft;

  const clampTop = (rawTop: number) =>
    Math.max(minTop, Math.min(Math.max(minTop, maxBottomEdge - effectiveHeight), rawTop));
  const clampLeft = (rawLeft: number) =>
    Math.max(minLeft, Math.min(Math.max(minLeft, maxRightEdge - safeWidth), rawLeft));

  const isShortLandscape = viewport.height <= 500 && viewport.width > viewport.height;
  const fitsVertically = spaceBelow >= effectiveHeight || spaceAbove >= effectiveHeight;

  // On short phone landscape viewports when neither above nor below fits without overlapping
  // the tapped line, prefer placing beside the trigger so the whole definition + analogy stays visible.
  if (isShortLandscape && !fitsVertically && (spaceRight >= safeWidth || spaceLeft >= safeWidth)) {
    const placeRight =
      spaceRight >= safeWidth && (spaceRight >= spaceLeft || spaceLeft < safeWidth);
    const placement: PopoverPlacement = placeRight ? 'right' : 'left';
    const rawSideLeft = placeRight
      ? triggerRect.right + gap
      : triggerRect.left - gap - safeWidth;
    const triggerMidY = (triggerRect.top + triggerRect.bottom) / 2;
    const centeredTop = clampTop(triggerMidY - effectiveHeight / 2);

    return {
      left: Math.round(clampLeft(rawSideLeft)),
      top: Math.round(centeredTop),
      placement,
      width: Math.round(safeWidth),
      maxHeight,
    };
  }

  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const left = clampLeft(triggerCenterX - safeWidth / 2);

  const placement: PopoverPlacement =
    spaceBelow >= effectiveHeight || (spaceAbove < effectiveHeight && spaceBelow >= spaceAbove)
      ? 'below'
      : 'above';

  const rawTop =
    placement === 'below'
      ? triggerRect.bottom + 8
      : triggerRect.top - effectiveHeight - 8;
  const top = clampTop(rawTop);

  return {
    left: Math.round(left),
    top: Math.round(top),
    placement,
    width: Math.round(safeWidth),
    maxHeight,
  };
}

