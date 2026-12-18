import React, { useEffect, useRef, useState } from 'react';
import { CeCpuStepperConfig } from '../../../types/curriculum';
import {
  CPU_PROGRAMS,
  createCpuState,
  stepCpuMicroPhase,
  stepCpuOneInstruction,
  CpuState,
} from '../../../engine/ceCpuEngine';
import { Cpu, Pause, Play, SkipForward, RotateCcw, CheckCircle2 } from 'lucide-react';
import { scrollActiveChildInContainer } from '../../../hooks/useSequentialStepper';

interface Props {
  config: CeCpuStepperConfig;
}

export const CeCpuStepperWidget: React.FC<Props> = ({ config }) => {
  const preset = CPU_PROGRAMS[config.programId];
  const [cpu, setCpu] = useState<CpuState>(() => createCpuState(config.programId));
  const [isRunning, setIsRunning] = useState(false);
  const imemListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsRunning(false);
    setCpu(createCpuState(config.programId));
  }, [config.programId]);

  useEffect(() => {
    if (!isRunning) return;
    if (cpu.halted) {
      setIsRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setCpu((s) => {
        const next = stepCpuMicroPhase(s);
        if (next.halted) {
          setIsRunning(false);
        }
        return next;
      });
    }, 340);
    return () => window.clearTimeout(timer);
  }, [cpu, isRunning]);

  useEffect(() => {
    const box = imemListRef.current;
    if (!box) return;
    const row = box.querySelector<HTMLElement>(`[data-cpu-pc-row="${cpu.pc}"]`);
    scrollActiveChildInContainer(box, row, 6);
  }, [cpu.pc]);

  const handleReset = () => {
    setIsRunning(false);
    setCpu(createCpuState(config.programId));
  };
  const handleMicroStep = () => {
    setIsRunning(false);
    setCpu((s) => stepCpuMicroPhase(s));
  };
  const handleInstrStep = () => {
    setIsRunning(false);
    setCpu((s) => stepCpuOneInstruction(s));
  };
  const handleToggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      return;
    }
    if (cpu.halted) {
      setCpu(createCpuState(config.programId));
      setIsRunning(true);
      return;
    }
    setCpu((s) => {
      const next = stepCpuMicroPhase(s);
      if (!next.halted) {
        setIsRunning(true);
      }
      return next;
    });
  };

  const phaseBadge = (phase: 'FETCH' | 'DECODE' | 'EXECUTE') => {
    const active = !cpu.halted && cpu.phase === phase;
    return (
      <span
        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
          active
            ? 'bg-indigo-600 text-white border-indigo-700'
            : 'bg-slate-100 text-slate-500 border-slate-200'
        }`}
      >
        {phase}
      </span>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm" data-testid="ce-cpu-stepper">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            8-Bit Educational CPU · {preset.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {phaseBadge('FETCH')}
          {phaseBadge('DECODE')}
          {phaseBadge('EXECUTE')}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          type="button"
          disabled={cpu.halted}
          onClick={handleMicroStep}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white transition-colors"
          data-testid="cpu-micro-step"
        >
          <SkipForward className="w-3.5 h-3.5" /> Next Micro-Step ({cpu.halted ? 'HALTED' : cpu.phase})
        </button>
        <button
          type="button"
          disabled={cpu.halted}
          onClick={handleInstrStep}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:bg-slate-300 text-white transition-colors"
          data-testid="cpu-instr-step"
        >
          <SkipForward className="w-3.5 h-3.5" /> Step 1 Instruction
        </button>
        <button
          type="button"
          onClick={handleToggleRun}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          data-testid="cpu-run-btn"
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {isRunning ? 'Pause' : 'Run Program'}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* CPU Core State: PC, IR, Flags, ALU */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <div className={`rounded-lg border p-2.5 ${cpu.activePath === 'pc-to-imem' || cpu.activePath === 'pc-branch' ? 'bg-indigo-50 border-indigo-400' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] font-semibold uppercase text-slate-500">Program Counter</div>
          <div className="text-lg font-mono font-bold text-slate-900" data-testid="cpu-pc">PC = {cpu.pc}</div>
        </div>
        <div className={`rounded-lg border p-2.5 ${cpu.activePath === 'ir-decode' ? 'bg-indigo-50 border-indigo-400' : 'bg-slate-50 border-slate-200'}`}>
          <div className="text-[10px] font-semibold uppercase text-slate-500">Instruction Reg (IR)</div>
          <div className="text-xs font-mono font-bold text-indigo-900 truncate mt-1" data-testid="cpu-ir">
            {cpu.ir ? cpu.ir.asm : '—'}
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="text-[10px] font-semibold uppercase text-slate-500">Status Flags</div>
          <div className="flex gap-1.5 mt-1 font-mono text-xs font-bold">
            <span className={`px-1.5 py-0.5 rounded ${cpu.zeroFlag ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              Z={cpu.zeroFlag}
            </span>
            <span className={`px-1.5 py-0.5 rounded ${cpu.carryFlag ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-600'}`}>
              C={cpu.carryFlag}
            </span>
          </div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
          <div className="text-[10px] font-semibold uppercase text-slate-500">Cycles / Instrs</div>
          <div className="text-sm font-mono font-bold text-slate-800 mt-1" data-testid="cpu-cycles">
            {cpu.cycles} cyc / {cpu.instructionsExecuted} ops
          </div>
        </div>
      </div>

      {/* Register File (R0..R3) */}
      <div className="mb-4">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Register File (8-Bit General Purpose)
        </div>
        <div className="grid grid-cols-4 gap-2">
          {cpu.registers.map((val, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-2 text-center ${
                cpu.activePath === 'reg-alu-reg' && val > 0
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-slate-50 border-slate-200'
              }`}
              data-testid={`cpu-reg-${idx}`}
            >
              <div className="text-[10px] font-mono font-semibold text-slate-500">R{idx}</div>
              <div className="text-base font-mono font-bold text-slate-900">{val}</div>
              <div className="text-[10px] font-mono text-slate-400">
                0x{val.toString(16).toUpperCase().padStart(2, '0')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instruction Memory with Python Correspondence */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-900 text-slate-100 rounded-lg p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Instruction Memory (Machine Code ↔ Python)
          </div>
          <div ref={imemListRef} className="max-h-44 overflow-y-auto space-y-1 font-mono text-[11px]">
            {preset.instructions.map((ins) => {
              const isCurrent = ins.pc === cpu.pc && !cpu.halted;
              return (
                <div
                  key={ins.pc}
                  data-cpu-pc-row={ins.pc}
                  className={`flex items-center justify-between gap-2 px-2 py-1 rounded ${
                    isCurrent ? 'bg-indigo-600 text-white font-bold' : 'text-slate-300'
                  }`}
                >
                  <span className="truncate">
                    [{ins.pc}] {ins.asm}
                  </span>
                  <span className={`text-[10px] shrink-0 ${isCurrent ? 'text-indigo-100' : 'text-slate-500'}`}>
                    {ins.pythonLine}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Data RAM Slots (first 4 slots shown compactly, all 8 accessible) */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Data RAM (8 Bytes · Addresses 0–7)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {cpu.ram.map((val, idx) => (
              <div
                key={idx}
                className={`rounded border p-1.5 text-center font-mono ${
                  val !== 0 ? 'bg-indigo-50 border-indigo-300 text-indigo-950' : 'bg-white border-slate-200 text-slate-500'
                }`}
                data-testid={`cpu-ram-${idx}`}
              >
                <div className="text-[9px] text-slate-400">[{idx}]</div>
                <div className="text-xs font-bold">{val}</div>
              </div>
            ))}
          </div>
          <div className="mt-2.5 text-[11px] font-mono text-slate-600 bg-white border border-slate-200 rounded p-2">
            <strong>ALU Bus:</strong> {cpu.lastAluSummary}
          </div>
        </div>
      </div>

      {/* Live Action Trace */}
      <div
        className={`text-xs rounded-lg p-3 border flex items-start gap-2 ${
          cpu.halted ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-indigo-50/70 border-indigo-200 text-indigo-950'
        }`}
        data-testid="cpu-last-action"
      >
        {cpu.halted && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />}
        <span>{cpu.lastAction}</span>
      </div>
    </div>
  );
};
