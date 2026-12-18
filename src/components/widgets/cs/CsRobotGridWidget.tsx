import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward, Trash2 } from 'lucide-react';
import type { CsRobotGridConfig } from '../../../types/curriculum';
import {
  simulateRobot,
  type RobotCommand,
  type RobotDir,
} from '../../../engine/csSimulations';
import {
  scrollActiveChildInContainer,
  useSequentialStepper,
} from '../../../hooks/useSequentialStepper';

interface Props {
  config: CsRobotGridConfig;
  accentColor: string;
}

const COMMAND_LABELS: Record<RobotCommand, string> = {
  FORWARD: 'forward()',
  TURN_LEFT: 'turn_left()',
  TURN_RIGHT: 'turn_right()',
  IF_WALL_TURN_RIGHT: 'if wall: turn_right()',
  REPEAT_2_FORWARD: 'repeat 2: forward()',
};

const DIR_ARROW: Record<RobotDir, string> = {
  N: '↑',
  E: '→',
  S: '↓',
  W: '←',
};

export const CsRobotGridWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [program, setProgram] = useState<RobotCommand[]>([...config.initialProgram]);
  const [walls, setWalls] = useState<{ x: number; y: number }[]>([...config.walls]);
  const [stepCursor, setStepCursor] = useState<number>(0);
  const queueListRef = useRef<HTMLOListElement | null>(null);

  const runResult = useMemo(
    () =>
      simulateRobot(
        {
          width: config.width,
          height: config.height,
          start: config.start,
          goal: config.goal,
          walls,
        },
        program
      ),
    [config.width, config.height, config.start, config.goal, walls, program]
  );

  const stepper = useSequentialStepper({
    step: stepCursor,
    setStep: setStepCursor,
    minStep: 0,
    targetStep: runResult.steps.length,
    intervalMs: 420,
  });

  const activeState =
    stepCursor === 0
      ? config.start
      : runResult.steps[Math.min(stepCursor - 1, runResult.steps.length - 1)] ?? config.start;

  const activeStepRecord =
    stepCursor > 0
      ? runResult.steps[Math.min(stepCursor - 1, runResult.steps.length - 1)]
      : null;

  useEffect(() => {
    const listEl = queueListRef.current;
    if (!listEl) return;
    if (stepCursor === 0 || !activeStepRecord) {
      if (listEl.scrollTop > 0) {
        listEl.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    const activeItem = listEl.querySelector<HTMLElement>(
      `[data-queue-idx="${activeStepRecord.commandIndex}"]`
    );
    scrollActiveChildInContainer(listEl, activeItem, 6);
  }, [activeStepRecord, stepCursor]);

  const toggleWall = (x: number, y: number) => {
    if (!config.allowWallToggle) return;
    if (
      (x === config.start.x && y === config.start.y) ||
      (x === config.goal.x && y === config.goal.y)
    ) {
      return;
    }
    stepper.stop();
    setStepCursor(0);
    setWalls((prev) => {
      const exists = prev.some((w) => w.x === x && w.y === y);
      return exists ? prev.filter((w) => !(w.x === x && w.y === y)) : [...prev, { x, y }];
    });
  };

  const addCmd = (cmd: RobotCommand) => {
    if (program.length >= 12) return;
    stepper.stop();
    setStepCursor(0);
    setProgram((p) => [...p, cmd]);
  };

  const removeCmd = (idx: number) => {
    stepper.stop();
    setStepCursor(0);
    setProgram((p) => p.filter((_, i) => i !== idx));
  };

  const resetAll = () => {
    stepper.stop();
    setProgram([...config.initialProgram]);
    setWalls([...config.walls]);
    setStepCursor(0);
  };

  const availablePalette: RobotCommand[] =
    config.mode === 'conditional'
      ? ['FORWARD', 'IF_WALL_TURN_RIGHT', 'TURN_LEFT', 'TURN_RIGHT']
      : config.mode === 'loop'
        ? ['REPEAT_2_FORWARD', 'FORWARD', 'TURN_RIGHT', 'TURN_LEFT']
        : ['FORWARD', 'TURN_LEFT', 'TURN_RIGHT'];

  return (
    <section
      data-testid="cs-robot-grid-widget"
      data-step-cursor={stepCursor}
      data-playing={stepper.isPlaying ? 'true' : 'false'}
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Literal Robot Lab
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Watch What Your Instructions Literally Do
          </h3>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Left: Grid */}
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div
            className="mx-auto grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${config.width}, minmax(0, 1fr))`,
              maxWidth: `${config.width * 56}px`,
            }}
          >
            {Array.from({ length: config.height }).map((_, y) =>
              Array.from({ length: config.width }).map((__, x) => {
                const isRobot = activeState.x === x && activeState.y === y;
                const isGoal = config.goal.x === x && config.goal.y === y;
                const isWall = walls.some((w) => w.x === x && w.y === y);

                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    disabled={!config.allowWallToggle}
                    onClick={() => toggleWall(x, y)}
                    aria-label={`Grid cell (${x}, ${y})${isRobot ? ', robot' : ''}${isGoal ? ', goal beacon' : ''}${isWall ? ', wall' : ''}`}
                    className={`relative flex aspect-square items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
                      isWall
                        ? 'border-zinc-700 bg-zinc-800 text-zinc-200 dark:border-zinc-500 dark:bg-zinc-700'
                        : isGoal
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-[#DDDAD0] bg-white text-zinc-500 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-400'
                    } ${config.allowWallToggle ? 'cursor-pointer hover:border-zinc-500' : 'cursor-default'}`}
                  >
                    {isWall && <span aria-hidden="true">■</span>}
                    {!isWall && isGoal && !isRobot && <span aria-hidden="true">★</span>}
                    {isRobot && (
                      <span
                        data-testid="robot-marker"
                        style={{ backgroundColor: accentColor }}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-base text-white shadow-xs transition-transform duration-150"
                      >
                        {DIR_ARROW[activeState.dir]}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* State Readout */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 font-mono text-[11px] text-zinc-600 dark:border-[#242B37] dark:text-zinc-400">
            <span>
              pos=({activeState.x}, {activeState.y}) · facing={activeState.dir}
            </span>
            <span data-testid="robot-step-readout">
              step {stepCursor}/{runResult.steps.length}
            </span>
          </div>

          {config.allowWallToggle && (
            <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Tap any empty square to place or remove a wall as a counterexample.
            </p>
          )}
        </div>

        {/* Right: Program & Controls */}
        <div className="flex flex-col justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Add Instruction
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {availablePalette.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => addCmd(cmd)}
                  className="rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200 dark:hover:bg-[#1E2530]"
                >
                  + {COMMAND_LABELS[cmd]}
                </button>
              ))}
            </div>

            <div className="mt-3 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Program Queue ({program.length})
            </div>
            <ol
              ref={queueListRef}
              data-testid="robot-program-queue"
              className="mt-1.5 max-h-44 space-y-1 overflow-y-auto rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2 dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              {program.length === 0 ? (
                <li className="px-2 py-2 text-xs text-zinc-400">
                  No instructions yet — add commands above.
                </li>
              ) : (
                program.map((cmd, idx) => {
                  const isActive = activeStepRecord?.commandIndex === idx;
                  return (
                    <li
                      key={`${cmd}-${idx}`}
                      data-queue-idx={idx}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors ${
                        isActive
                          ? 'bg-teal-600/15 font-bold text-teal-900 ring-1 ring-teal-600/30 dark:bg-teal-500/20 dark:text-teal-200'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span>
                        <span className="mr-2 text-zinc-400">
                          {isActive ? '▶' : `${idx + 1}.`}
                        </span>
                        {COMMAND_LABELS[cmd]}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCmd(idx)}
                        aria-label={`Remove step ${idx + 1}: ${COMMAND_LABELS[cmd]}`}
                        className="rounded p-1 text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })
              )}
            </ol>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="robot-step-btn"
                onClick={() => {
                  stepper.stop();
                  setStepCursor((c) => Math.min(c + 1, runResult.steps.length));
                }}
                disabled={stepCursor >= runResult.steps.length}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D6CE] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step
              </button>
              <button
                type="button"
                data-testid="robot-run-btn"
                disabled={runResult.steps.length === 0}
                onClick={() => stepper.toggleRun()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white hover:opacity-92 disabled:opacity-45"
              >
                {stepper.isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {stepper.isPlaying ? 'Pause' : 'Run All'}
              </button>
            </div>

            {/* Live Execution Trace Note */}
            <div
              role="status"
              data-testid="robot-status"
              className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                activeStepRecord?.status === 'bumped'
                  ? 'border-amber-500/40 bg-amber-50 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100'
                  : activeStepRecord?.status === 'reached-goal' || (stepCursor === runResult.steps.length && runResult.reachedGoal)
                    ? 'border-emerald-600/35 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/30 dark:text-emerald-100'
                    : 'border-[#ECEAE4] bg-[#FAF9F6] text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {activeStepRecord
                ? activeStepRecord.note
                : 'Ready at start. Press Step to trace one literal instruction at a time, or Run All.'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
