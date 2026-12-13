import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Flame,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { UserProgress } from '../types/curriculum';
import { SUBJECTS } from '../data/subjects';
import {
  ALL_LESSONS,
  CE_COURSE_LESSONS,
  CS_COURSE_LESSONS,
  MATH_COURSE_LESSONS,
  PHYSICS_COURSE_LESSONS,
  CHEMISTRY_COURSE_LESSONS,
  EE_COURSE_LESSONS,
  getLessonById,
} from '../data/lessons';
import {
  computeSubjectMastery,
  countCompletedFlagships,
  parseImportedProgress,
  serializeProgress,
} from '../engine/progress';
import { PWAInstallButton } from './PWAInstallButton';

interface ProgressModalProps {
  isOpen: boolean;
  progress: UserProgress;
  onClose: () => void;
  onImportProgress: (next: UserProgress) => void;
  onResetProgress: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({
  isOpen,
  progress,
  onClose,
  onImportProgress,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteValue, setPasteValue] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const completedCount = countCompletedFlagships(
    progress,
    ALL_LESSONS.map((l) => l.id)
  );

  const handleExportDownload = () => {
    const json = serializeProgress(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `odyssey-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'Progress exported as JSON file.',
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseImportedProgress(text);
      if (result.ok) {
        onImportProgress(result.data);
        setStatusMessage({
          type: 'success',
          text: 'Progress backup restored successfully.',
        });
      } else {
        setStatusMessage({ type: 'error', text: result.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    const result = parseImportedProgress(pasteValue);
    if (result.ok) {
      onImportProgress(result.data);
      setPasteValue('');
      setPasteMode(false);
      setStatusMessage({
        type: 'success',
        text: 'Progress backup imported successfully.',
      });
    } else {
      setStatusMessage({ type: 'error', text: result.error });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1623]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 shadow-xl dark:border-[#243A52] dark:bg-[#122234]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="progress-modal-title"
              className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]"
            >
              Odyssey Progress &amp; Local Backup
            </h2>
            <p className="mt-1 text-xs text-[#42586E] dark:text-[#A5B8CB]">
              Saved privately on this device—no account required.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close progress dialog"
            className="rounded-lg p-1.5 text-[#42586E] hover:bg-[#EFE9DC] hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] p-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
            <div className="flex items-center gap-1.5 text-xs text-[#42586E] dark:text-[#A5B8CB]">
              <Flame className="h-3.5 w-3.5 text-[#C47A14] dark:text-[#F59E0B]" aria-hidden="true" />
              <span>Daily Streak</span>
            </div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
              {progress.streakDays}d
            </div>
          </div>
          <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] p-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Completed</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
              {completedCount} / {ALL_LESSONS.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] p-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Total XP</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
              {progress.xp}
            </div>
          </div>
        </div>

        {/* Per-Subject Progress List */}
        <div className="mt-5 space-y-2.5">
          <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
            Subject Progress
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {SUBJECTS.map((sub) => {
              const flagship = getLessonById(sub.flagshipLessonId)!;
              const explorer = getLessonById(sub.explorerLessonId)!;
              const m1 = computeSubjectMastery(progress, flagship.id, flagship.steps.length);
              const m2 = computeSubjectMastery(progress, explorer.id, explorer.steps.length);
              const courseList =
                sub.id === 'math'
                  ? MATH_COURSE_LESSONS
                  : sub.id === 'cs'
                    ? CS_COURSE_LESSONS
                    : sub.id === 'ce'
                      ? CE_COURSE_LESSONS
                      : sub.id === 'physics'
                        ? PHYSICS_COURSE_LESSONS
                        : sub.id === 'chemistry'
                          ? CHEMISTRY_COURSE_LESSONS
                          : sub.id === 'ee'
                            ? EE_COURSE_LESSONS
                            : [];
              const courseDone =
                courseList.length > 0
                  ? countCompletedFlagships(
                      progress,
                      courseList.map((l) => l.id)
                    )
                  : 0;
              const mastery =
                courseList.length > 0
                  ? Math.round(
                      (((progress.lessons[flagship.id]?.completed ? 1 : 0) +
                        (progress.lessons[explorer.id]?.completed ? 1 : 0) +
                        courseDone) /
                        (courseList.length + 2)) *
                        100
                    )
                  : Math.round((m1 + m2) / 2);
              const done =
                courseList.length > 0
                  ? courseDone === courseList.length &&
                    Boolean(progress.lessons[flagship.id]?.completed) &&
                    Boolean(progress.lessons[explorer.id]?.completed)
                  : Boolean(progress.lessons[flagship.id]?.completed) &&
                    Boolean(progress.lessons[explorer.id]?.completed);

              return (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] px-3 py-2 text-xs dark:border-[#1D3045] dark:bg-[#0B1623]"
                >
                  <span className="flex items-center gap-1.5 font-medium text-[#10253A] dark:text-[#F3EFE6]">
                    {done && (
                      <Check className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                    )}
                    {sub.name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                    {courseList.length > 0
                      ? `${courseDone}/${courseList.length} · ${mastery}%`
                      : `${mastery}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export / Import JSON Controls */}
        <div className="mt-6 border-t border-[#E5DFD2] pt-5 dark:border-[#1D3045]">
          <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
            Portable JSON Backup
          </div>
          <p className="mt-1 text-xs text-[#42586E] dark:text-[#A5B8CB]">
            Move your saved lessons and streak between devices. Compatible with earlier JSON backups as well.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-3.5 py-2 text-xs font-semibold text-[#10253A] hover:bg-[#EFE9DC] whitespace-nowrap dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Import File
            </button>

            <button
              type="button"
              onClick={() => {
                setPasteMode((p) => !p);
                setStatusMessage(null);
              }}
              className="rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-3.5 py-2 text-xs font-medium text-[#42586E] hover:bg-[#EFE9DC] whitespace-nowrap dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#A5B8CB] dark:hover:bg-[#182C42]"
            >
              {pasteMode ? 'Hide JSON Paste' : 'Paste JSON'}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {pasteMode && (
            <div className="mt-3 space-y-2">
              <label
                htmlFor="progress-json-paste"
                className="block text-xs font-medium text-[#10253A] dark:text-[#F3EFE6]"
              >
                Paste exported Odyssey JSON below
              </label>
              <textarea
                id="progress-json-paste"
                rows={4}
                value={pasteValue}
                onChange={(e) => setPasteValue(e.target.value)}
                placeholder='{"version": 1, "streakDays": 2, "lessons": {...}}'
                className="w-full rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] p-2.5 font-mono text-xs text-[#10253A] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6]"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                className="rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623]"
              >
                Restore from Pasted JSON
              </button>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className={`mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
                statusMessage.type === 'success'
                  ? 'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#10253A] dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/12 dark:text-[#F3EFE6]'
                  : 'border-rose-600/35 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
              }`}
            >
              {statusMessage.text}
            </div>
          )}
        </div>

        {/* Footer Actions: Offline Install + Reset */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD2] pt-4 dark:border-[#1D3045]">
          <PWAInstallButton />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 hover:underline dark:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Local Progress
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Clear all data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMessage({ type: 'success', text: 'Local progress cleared.' });
                }}
                className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-md border border-[#DDD5C5] px-2.5 py-1 text-xs font-medium text-[#42586E] dark:border-[#243A52] dark:text-[#A5B8CB]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
