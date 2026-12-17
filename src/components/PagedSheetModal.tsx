import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { RichText } from './Term';

interface PagedSheetModalProps {
  isOpen: boolean;
  title: string;
  kicker?: string;
  pages: React.ReactNode[];
  onClose: () => void;
  testId?: string;
}

/**
 * Clean, zero-scroll paginated modal sheet for Key Terms, Go Deeper, How We Know,
 * and Cross-Disciplinary Connections inside the Lesson Player.
 */
export const PagedSheetModal: React.FC<PagedSheetModalProps> = ({
  isOpen,
  title,
  kicker,
  pages,
  onClose,
  testId,
}) => {
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (isOpen) setPageIdx(0);
  }, [isOpen, title]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || pages.length === 0) return null;

  const safeIdx = Math.max(0, Math.min(pages.length - 1, pageIdx));
  const plainTitle = title.replace(/`/g, '');
  const titleSizeClass =
    plainTitle.length > 82
      ? 'text-[14.5px] leading-snug sm:text-[16px]'
      : plainTitle.length > 52
        ? 'text-[15.5px] leading-snug sm:text-[17px]'
        : 'text-base leading-snug sm:text-lg';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={plainTitle}
      data-testid={testId}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#16364E]/45 py-3 px-safe-x pt-safe pb-safe backdrop-blur-[2px] sm:items-center sm:py-6 [@media(max-height:500px)_and_(orientation:landscape)]:items-center [@media(max-height:500px)_and_(orientation:landscape)]:py-2"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[calc(100dvh-var(--safe-top,0px)-var(--safe-bottom,0px)-24px)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#CBBCA4] bg-[#FBF7F0] text-[#16364E] shadow-xl [@media(max-height:500px)_and_(orientation:landscape)]:max-h-[calc(100dvh-var(--safe-top,0px)-var(--safe-bottom,0px)-16px)] [@media(max-height:500px)_and_(orientation:landscape)]:max-w-2xl"
      >
        {/* Sheet Header — Full wrapped title (zero truncation) */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E1D6C3] px-5 py-3.5 [@media(max-height:500px)_and_(orientation:landscape)]:py-2">
          <div className="min-w-0 flex-1">
            {kicker && (
              <div className="font-mono text-[11px] font-semibold leading-snug text-[#225D58]">
                {kicker.replace(/`/g, '')}
              </div>
            )}
            <h2
              className={`mt-0.5 text-balance font-display font-bold text-[#16364E] ${titleSizeClass}`}
            >
              <RichText text={title} />
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${plainTitle}`}
            className="-mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] [@media(max-height:500px)_and_(orientation:landscape)]:h-8 [@media(max-height:500px)_and_(orientation:landscape)]:w-8"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Sheet Page Body (Paginated with graceful overflow-y-auto safety net so multi-line titles never clip content) */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 [@media(max-height:500px)_and_(orientation:landscape)]:py-2.5">
          {pages[safeIdx]}
        </div>

        {/* Sheet Pagination / Close Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#E1D6C3] bg-[#F4ECE0] px-5 py-3 [@media(max-height:500px)_and_(orientation:landscape)]:py-2">
          {pages.length > 1 ? (
            <div className="grid min-h-[40px] w-full grid-cols-3 items-center">
              <div className="flex justify-start">
                {safeIdx > 0 && (
                  <button
                    type="button"
                    data-testid="sheet-prev-btn"
                    onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl border border-[#CBBCA4] bg-[#FBF7F0] px-3 py-1.5 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] whitespace-nowrap"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                )}
              </div>

              <span
                data-testid="sheet-page-indicator"
                className="text-center font-mono text-xs tabular-nums text-[#476072] whitespace-nowrap"
              >
                {safeIdx + 1} / {pages.length}
              </span>

              <div className="flex justify-end">
                {safeIdx < pages.length - 1 && (
                  <button
                    type="button"
                    data-testid="sheet-next-btn"
                    onClick={() =>
                      setPageIdx((p) => Math.min(pages.length - 1, p + 1))
                    }
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl bg-[#225D58] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#194A46] whitespace-nowrap"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#225D58] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#194A46] whitespace-nowrap"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
