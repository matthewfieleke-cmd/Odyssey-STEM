/**
 * Pure, deterministic educational 8-bit CPU simulator for Odyssey's Computer Engineering Module 5.
 *
 * Supports FETCH -> DECODE -> EXECUTE micro-stepping so learners can watch:
 * - Program Counter (PC) address instruction memory
 * - Instruction Register (IR) latch the fetched instruction
 * - Registers (R0..R3), ALU, Zero flag (Z), and Data RAM update on EXECUTE
 * - Exact correspondence between high-level Python lines and CPU instructions!
 */

export type CpuPhase = 'FETCH' | 'DECODE' | 'EXECUTE';

export type CpuOpcode =
  | 'LOADI' // LOADI Rd, imm
  | 'LOADM' // LOADM Rd, [addr]
  | 'STOREM' // STOREM Rs, [addr]
  | 'ADD' // ADD Rd, Rs
  | 'SUB' // SUB Rd, Rs
  | 'SUBI' // SUBI Rd, imm
  | 'JNZ' // JNZ targetPc
  | 'JZ' // JZ targetPc
  | 'HALT';

export interface CpuInstruction {
  pc: number;
  opcode: CpuOpcode;
  arg1?: number;
  arg2?: number;
  asm: string;
  machineHex: string;
  pythonLine: string;
}

export interface CpuProgramPreset {
  id: 'single-add' | 'load-add-store' | 'branch-zero' | 'countdown-loop';
  title: string;
  description: string;
  pythonCode: string[];
  initialRam: Record<number, number>;
  instructions: CpuInstruction[];
}

export interface CpuState {
  programId: CpuProgramPreset['id'];
  pc: number;
  ir: CpuInstruction | null;
  phase: CpuPhase;
  registers: [number, number, number, number]; // R0, R1, R2, R3 (8-bit unsigned 0..255)
  ram: number[]; // 8 data slots (0..7)
  zeroFlag: 0 | 1;
  carryFlag: 0 | 1;
  halted: boolean;
  cycles: number;
  instructionsExecuted: number;
  activePath: 'pc-to-imem' | 'ir-decode' | 'reg-alu-reg' | 'ram-access' | 'pc-branch' | 'halt';
  lastAction: string;
  lastAluSummary: string;
}

export const CPU_PROGRAMS: Record<CpuProgramPreset['id'], CpuProgramPreset> = {
  'single-add': {
    id: 'single-add',
    title: 'Single-Stepping Addition (5 + 3)',
    description:
      'Trace how two numbers load into registers, flow through the ALU, and produce 8 in R0.',
    pythonCode: ['a = 5', 'b = 3', 'a = a + b', '# done'],
    initialRam: {},
    instructions: [
      { pc: 0, opcode: 'LOADI', arg1: 0, arg2: 5, asm: 'LOADI R0, 5', machineHex: '0x1005', pythonLine: 'a = 5' },
      { pc: 1, opcode: 'LOADI', arg1: 1, arg2: 3, asm: 'LOADI R1, 3', machineHex: '0x1103', pythonLine: 'b = 3' },
      { pc: 2, opcode: 'ADD', arg1: 0, arg2: 1, asm: 'ADD R0, R1', machineHex: '0x3001', pythonLine: 'a = a + b' },
      { pc: 3, opcode: 'HALT', asm: 'HALT', machineHex: '0xF000', pythonLine: '# done' },
    ],
  },
  'load-add-store': {
    id: 'load-add-store',
    title: 'Memory -> ALU -> Memory (Sensor Offset)',
    description:
      'Read temperature 19 from RAM[0], add calibration offset +2 from RAM[1], and save 21 to RAM[2].',
    pythonCode: [
      'temp = ram[0]        # 19',
      'offset = ram[1]      # 2',
      'temp = temp + offset # 21',
      'ram[2] = temp',
    ],
    initialRam: { 0: 19, 1: 2, 2: 0 },
    instructions: [
      { pc: 0, opcode: 'LOADM', arg1: 0, arg2: 0, asm: 'LOADM R0, [0]', machineHex: '0x2000', pythonLine: 'temp = ram[0]' },
      { pc: 1, opcode: 'LOADM', arg1: 1, arg2: 1, asm: 'LOADM R1, [1]', machineHex: '0x2101', pythonLine: 'offset = ram[1]' },
      { pc: 2, opcode: 'ADD', arg1: 0, arg2: 1, asm: 'ADD R0, R1', machineHex: '0x3001', pythonLine: 'temp = temp + offset' },
      { pc: 3, opcode: 'STOREM', arg1: 0, arg2: 2, asm: 'STOREM R0, [2]', machineHex: '0x5002', pythonLine: 'ram[2] = temp' },
      { pc: 4, opcode: 'HALT', asm: 'HALT', machineHex: '0xF000', pythonLine: '# done' },
    ],
  },
  'branch-zero': {
    id: 'branch-zero',
    title: 'Zero Flag & Conditional Branch',
    description:
      'Subtract 4 from 4 to set Zero Flag Z=1, causing JZ to jump straight to the match handler.',
    pythonCode: [
      'x = 4',
      'x = x - 4       # sets Z=1',
      'if x == 0: goto matched',
      'ram[0] = 99     # skipped!',
      'matched: ram[0] = 1',
    ],
    initialRam: { 0: 0 },
    instructions: [
      { pc: 0, opcode: 'LOADI', arg1: 0, arg2: 4, asm: 'LOADI R0, 4', machineHex: '0x1004', pythonLine: 'x = 4' },
      { pc: 1, opcode: 'SUBI', arg1: 0, arg2: 4, asm: 'SUBI R0, 4', machineHex: '0x4004', pythonLine: 'x = x - 4' },
      { pc: 2, opcode: 'JZ', arg1: 4, asm: 'JZ 4', machineHex: '0x7004', pythonLine: 'if x == 0: goto 4' },
      { pc: 3, opcode: 'LOADI', arg1: 1, arg2: 99, asm: 'LOADI R1, 99', machineHex: '0x1163', pythonLine: 'ram[0] = 99 # skipped' },
      { pc: 4, opcode: 'LOADI', arg1: 1, arg2: 1, asm: 'LOADI R1, 1', machineHex: '0x1101', pythonLine: 'matched: flag = 1' },
      { pc: 5, opcode: 'STOREM', arg1: 1, arg2: 0, asm: 'STOREM R1, [0]', machineHex: '0x5100', pythonLine: 'ram[0] = flag' },
      { pc: 6, opcode: 'HALT', asm: 'HALT', machineHex: '0xF000', pythonLine: '# done' },
    ],
  },
  'countdown-loop': {
    id: 'countdown-loop',
    title: 'Machine-Code Loop (Sum 3 + 2 + 1 = 6)',
    description:
      'Watch a 4-line Python loop run as repeated ADD, SUBI, and JNZ cycles, finishing with R0 = 6 in RAM[0].',
    pythonCode: [
      'total = 0',
      'n = 3',
      'while n != 0:',
      '    total = total + n',
      '    n = n - 1',
      'ram[0] = total',
    ],
    initialRam: { 0: 0 },
    instructions: [
      { pc: 0, opcode: 'LOADI', arg1: 0, arg2: 0, asm: 'LOADI R0, 0', machineHex: '0x1000', pythonLine: 'total = 0' },
      { pc: 1, opcode: 'LOADI', arg1: 1, arg2: 3, asm: 'LOADI R1, 3', machineHex: '0x1103', pythonLine: 'n = 3' },
      { pc: 2, opcode: 'ADD', arg1: 0, arg2: 1, asm: 'ADD R0, R1', machineHex: '0x3001', pythonLine: 'total = total + n' },
      { pc: 3, opcode: 'SUBI', arg1: 1, arg2: 1, asm: 'SUBI R1, 1', machineHex: '0x4101', pythonLine: 'n = n - 1' },
      { pc: 4, opcode: 'JNZ', arg1: 2, asm: 'JNZ 2', machineHex: '0x6002', pythonLine: 'while n != 0: goto 2' },
      { pc: 5, opcode: 'STOREM', arg1: 0, arg2: 0, asm: 'STOREM R0, [0]', machineHex: '0x5000', pythonLine: 'ram[0] = total' },
      { pc: 6, opcode: 'HALT', asm: 'HALT', machineHex: '0xF000', pythonLine: '# done' },
    ],
  },
};

export function createCpuState(programId: CpuProgramPreset['id']): CpuState {
  const preset = CPU_PROGRAMS[programId];
  const ram = Array.from({ length: 8 }, (_, idx) => preset.initialRam[idx] ?? 0);
  return {
    programId,
    pc: 0,
    ir: null,
    phase: 'FETCH',
    registers: [0, 0, 0, 0],
    ram,
    zeroFlag: 0,
    carryFlag: 0,
    halted: false,
    cycles: 0,
    instructionsExecuted: 0,
    activePath: 'pc-to-imem',
    lastAction: 'Ready. Click "Next Micro-Step" to FETCH instruction at PC=0.',
    lastAluSummary: 'ALU idle',
  };
}

export function stepCpuMicroPhase(state: CpuState): CpuState {
  if (state.halted) return state;
  const preset = CPU_PROGRAMS[state.programId];

  if (state.phase === 'FETCH') {
    const instr = preset.instructions[state.pc] ?? {
      pc: state.pc,
      opcode: 'HALT' as const,
      asm: 'HALT',
      machineHex: '0xF000',
      pythonLine: '# end',
    };
    return {
      ...state,
      ir: instr,
      phase: 'DECODE',
      cycles: state.cycles + 1,
      activePath: 'pc-to-imem',
      lastAction: `FETCH: Read ${instr.machineHex} (${instr.asm}) from Instruction Memory[${state.pc}] into IR.`,
    };
  }

  if (state.phase === 'DECODE') {
    const instr = state.ir;
    return {
      ...state,
      phase: 'EXECUTE',
      cycles: state.cycles + 1,
      activePath: 'ir-decode',
      lastAction: instr
        ? `DECODE: Control unit decoded "${instr.asm}" (Python: ${instr.pythonLine}).`
        : 'DECODE: No instruction loaded.',
    };
  }

  // EXECUTE phase
  const instr = state.ir;
  if (!instr || instr.opcode === 'HALT') {
    return {
      ...state,
      halted: true,
      phase: 'FETCH',
      cycles: state.cycles + 1,
      instructionsExecuted: state.instructionsExecuted + 1,
      activePath: 'halt',
      lastAction: 'EXECUTE: HALT reached — CPU clock stopped cleanly.',
    };
  }

  const regs: [number, number, number, number] = [...state.registers] as [
    number,
    number,
    number,
    number,
  ];
  const ram = [...state.ram];
  let nextPc = state.pc + 1;
  let zeroFlag: 0 | 1 = state.zeroFlag;
  let carryFlag: 0 | 1 = state.carryFlag;
  let activePath: CpuState['activePath'] = 'reg-alu-reg';
  let lastAction = '';
  let lastAluSummary = state.lastAluSummary;

  switch (instr.opcode) {
    case 'LOADI': {
      const rd = instr.arg1 ?? 0;
      const imm = (instr.arg2 ?? 0) & 0xff;
      regs[rd] = imm;
      zeroFlag = imm === 0 ? 1 : 0;
      carryFlag = 0;
      lastAction = `EXECUTE: Loaded immediate ${imm} into R${rd}; PC advances to ${nextPc}.`;
      lastAluSummary = `Pass-through immediate -> ${imm}`;
      break;
    }
    case 'LOADM': {
      const rd = instr.arg1 ?? 0;
      const addr = (instr.arg2 ?? 0) & 0x7;
      regs[rd] = ram[addr];
      zeroFlag = ram[addr] === 0 ? 1 : 0;
      activePath = 'ram-access';
      lastAction = `EXECUTE: Read RAM[${addr}] = ${ram[addr]} into R${rd}; PC -> ${nextPc}.`;
      lastAluSummary = `RAM Read @ addr ${addr}`;
      break;
    }
    case 'STOREM': {
      const rs = instr.arg1 ?? 0;
      const addr = (instr.arg2 ?? 0) & 0x7;
      ram[addr] = regs[rs];
      activePath = 'ram-access';
      lastAction = `EXECUTE: Wrote R${rs} (${regs[rs]}) into RAM[${addr}]; PC -> ${nextPc}.`;
      lastAluSummary = `RAM Write @ addr ${addr}`;
      break;
    }
    case 'ADD': {
      const rd = instr.arg1 ?? 0;
      const rs = instr.arg2 ?? 0;
      const raw = regs[rd] + regs[rs];
      const out = raw & 0xff;
      carryFlag = raw > 255 ? 1 : 0;
      zeroFlag = out === 0 ? 1 : 0;
      lastAluSummary = `ALU: R${rd}(${regs[rd]}) + R${rs}(${regs[rs]}) = ${out} (Z=${zeroFlag}, C=${carryFlag})`;
      regs[rd] = out;
      lastAction = `EXECUTE: ${lastAluSummary}; stored in R${rd}, PC -> ${nextPc}.`;
      break;
    }
    case 'SUB': {
      const rd = instr.arg1 ?? 0;
      const rs = instr.arg2 ?? 0;
      const raw = regs[rd] - regs[rs];
      const out = ((raw % 256) + 256) % 256;
      carryFlag = raw >= 0 ? 1 : 0;
      zeroFlag = out === 0 ? 1 : 0;
      lastAluSummary = `ALU: R${rd}(${regs[rd]}) - R${rs}(${regs[rs]}) = ${out} (Z=${zeroFlag})`;
      regs[rd] = out;
      lastAction = `EXECUTE: ${lastAluSummary}; stored in R${rd}, PC -> ${nextPc}.`;
      break;
    }
    case 'SUBI': {
      const rd = instr.arg1 ?? 0;
      const imm = (instr.arg2 ?? 0) & 0xff;
      const raw = regs[rd] - imm;
      const out = ((raw % 256) + 256) % 256;
      carryFlag = raw >= 0 ? 1 : 0;
      zeroFlag = out === 0 ? 1 : 0;
      lastAluSummary = `ALU: R${rd}(${regs[rd]}) - ${imm} = ${out} (Z=${zeroFlag})`;
      regs[rd] = out;
      lastAction = `EXECUTE: ${lastAluSummary}; stored in R${rd}, PC -> ${nextPc}.`;
      break;
    }
    case 'JNZ': {
      const target = instr.arg1 ?? 0;
      activePath = 'pc-branch';
      if (zeroFlag === 0) {
        nextPc = target;
        lastAction = `EXECUTE: Z=0 (non-zero) -> Branch TAKEN! PC jumped to ${target}.`;
      } else {
        lastAction = `EXECUTE: Z=1 (zero) -> Branch NOT taken; PC continues to ${nextPc}.`;
      }
      break;
    }
    case 'JZ': {
      const target = instr.arg1 ?? 0;
      activePath = 'pc-branch';
      if (zeroFlag === 1) {
        nextPc = target;
        lastAction = `EXECUTE: Z=1 (zero) -> Branch TAKEN! PC jumped to ${target}.`;
      } else {
        lastAction = `EXECUTE: Z=0 (non-zero) -> Branch NOT taken; PC continues to ${nextPc}.`;
      }
      break;
    }
  }

  return {
    ...state,
    pc: nextPc,
    phase: 'FETCH',
    registers: regs,
    ram,
    zeroFlag,
    carryFlag,
    cycles: state.cycles + 1,
    instructionsExecuted: state.instructionsExecuted + 1,
    activePath,
    lastAction,
    lastAluSummary,
  };
}

export function stepCpuOneInstruction(state: CpuState): CpuState {
  let s = state;
  for (let i = 0; i < 3 && !s.halted; i++) {
    s = stepCpuMicroPhase(s);
    if (s.phase === 'FETCH') break;
  }
  return s;
}

export function runCpuToHalt(programId: CpuProgramPreset['id'], maxMicroSteps = 120): CpuState {
  let s = createCpuState(programId);
  for (let i = 0; i < maxMicroSteps && !s.halted; i++) {
    s = stepCpuMicroPhase(s);
  }
  return s;
}
