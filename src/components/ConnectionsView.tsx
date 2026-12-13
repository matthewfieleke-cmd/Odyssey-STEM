import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SUBJECTS, getSubjectById } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import type { SubjectId } from '../types/curriculum';
import { SubjectIcon } from './SubjectIcon';

interface ConnectionsViewProps {
  onOpenLesson: (lessonId: string) => void;
}

const NODE_POSITIONS: Record<SubjectId, { x: number; y: number }> = {
  bighistory: { x: 300, y: 170 },
  physics: { x: 140, y: 78 },
  chemistry: { x: 460, y: 78 },
  biology: { x: 520, y: 195 },
  math: { x: 80, y: 195 },
  cs: { x: 155, y: 295 },
  ce: { x: 300, y: 312 },
  ee: { x: 445, y: 295 },
};

export const ConnectionsView: React.FC<ConnectionsViewProps> = ({ onOpenLesson }) => {
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('bighistory');
  const activeLesson = ALL_LESSONS.find((l) => l.subjectId === activeSubjectId)!;
  const activeSubject = getSubjectById(activeSubjectId)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
          Big History &amp; Cross-Subject Atlas
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-3xl dark:text-[#F3EFE6]">
          How Every Subject Connects
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
          Select any waypoint in the atlas web to trace how its core ideas link to the other seven subjects.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Interactive Field-Atlas Connections Chart */}
        <div className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-4 sm:p-5 dark:border-[#243A52] dark:bg-[#122234]">
          <svg
            viewBox="0 0 600 370"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive atlas connections chart linking all 8 subjects"
          >
            {/* Subtle orbital latitude guide */}
            <ellipse
              cx="300"
              cy="192"
              rx="224"
              ry="130"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.09"
              strokeDasharray="4 5"
              strokeWidth="1.2"
            />

            {/* Cross-connection routes */}
            {ALL_LESSONS.flatMap((lesson) =>
              lesson.connections.map((conn, idx) => {
                const from = NODE_POSITIONS[lesson.subjectId];
                const to = NODE_POSITIONS[conn.targetSubjectId];
                const isHighlighted =
                  lesson.subjectId === activeSubjectId ||
                  conn.targetSubjectId === activeSubjectId;
                return (
                  <line
                    key={`${lesson.id}-${conn.targetSubjectId}-${idx}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isHighlighted ? '#0F766E' : '#94A3B8'}
                    strokeWidth={isHighlighted ? 2.2 : 1}
                    opacity={isHighlighted ? 0.85 : 0.28}
                  />
                );
              })
            )}

            {/* Subject Waypoints */}
            {SUBJECTS.map((sub) => {
              const pos = NODE_POSITIONS[sub.id];
              const isSelected = sub.id === activeSubjectId;
              return (
                <g
                  key={sub.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => setActiveSubjectId(sub.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect connections for ${sub.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveSubjectId(sub.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {isSelected && (
                    <circle
                      r={46}
                      fill="none"
                      stroke="#C47A14"
                      strokeWidth="1.75"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    r={isSelected ? 39 : 31}
                    fill={isSelected ? '#10253A' : '#F6F2E9'}
                    stroke={isSelected ? '#C47A14' : '#0F766E'}
                    strokeWidth={isSelected ? 2.8 : 1.8}
                    className={isSelected ? '' : 'dark:fill-[#0B1623]'}
                  />
                  {isSelected && <circle cx="24" cy="-24" r="5" fill="#F59E0B" />}
                  <text
                    y={4}
                    textAnchor="middle"
                    className={`font-display text-[10.5px] font-bold ${
                      isSelected
                        ? 'fill-[#F3EFE6]'
                        : 'fill-[#10253A] dark:fill-[#F3EFE6]'
                    }`}
                  >
                    {sub.shortName}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Accessible Quick-Select Tabs */}
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
            {SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                type="button"
                aria-pressed={sub.id === activeSubjectId}
                onClick={() => setActiveSubjectId(sub.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  sub.id === activeSubjectId
                    ? 'bg-[#C47A14] text-white dark:bg-[#F59E0B] dark:text-[#0B1623]'
                    : 'bg-[#F6F2E9] text-[#10253A] hover:bg-[#EFE9DC] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Subject Bridges Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 dark:border-[#243A52] dark:bg-[#122234]">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] text-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#2DD4BF]">
                <SubjectIcon subjectId={activeSubject.id} className="h-6 w-6" />
              </div>
              <div>
                <div className="font-mono text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  {activeSubject.name}
                </div>
                <h2 className="font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {activeLesson.title}
                </h2>
              </div>
            </div>

            <div className="mt-5 divide-y divide-[#E5DFD2] dark:divide-[#1D3045]">
              {activeLesson.connections.map((conn, idx) => {
                const target = getSubjectById(conn.targetSubjectId)!;
                return (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        → {target.name} · {conn.targetConcept}
                      </span>
                      {conn.targetLessonId && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(conn.targetLessonId!)}
                          className="font-semibold text-[#10253A] underline-offset-4 hover:text-[#0F766E] hover:underline dark:text-[#F3EFE6] dark:hover:text-[#2DD4BF]"
                        >
                          Open
                        </button>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                      {conn.bridgeTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                      {conn.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(activeLesson.id)}
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
          >
            <span>Open {activeSubject.shortName} Investigation</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
