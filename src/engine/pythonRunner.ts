/**
 * Safe, deterministic in-browser beginner Python subset interpreter & step tracer.
 *
 * Supports:
 * - Literals: ints, floats, booleans (True/False), None, single/double-quoted strings,
 *   lists [...], tuples (...), sets {a, b}, dicts {k: v}
 * - Operators: +, -, *, /, //, %, **, ==, !=, <, <=, >, >=, in, not in, and, or, not, unary -/+
 * - Indexing & slicing: seq[i], seq[-1], seq[a:b]
 * - Statements: assignment (=, +=, -=, *=), index assignment (xs[i] = v, d[k] = v),
 *   if / elif / else, for x in iterable, while cond, def fn(params):, return, break, continue, pass
 * - Builtins: len, range, sorted, min, max, sum, abs, round, int, float, str, bool,
 *   list, set, dict, enumerate, zip, print, type
 * - Methods: list.append, list.pop, str.split, str.strip, str.lower, str.upper, str.join,
 *   set.add, set.remove, dict.get, dict.keys, dict.values, dict.items
 *
 * Never uses JS eval or Function; bounded by maxSteps to prevent infinite loops.
 */

export type PyValue =
  | number
  | string
  | boolean
  | null
  | PyValue[]
  | { __pySet: true; items: PyValue[] }
  | { __pyDict: true; entries: [string, PyValue][] };

export interface PyTraceStep {
  stepNumber: number;
  lineNumber: number; // 1-indexed
  lineText: string;
  locals: Record<string, string>;
  changedVars: string[];
  outputSnapshot: string[];
  callDepth: number;
  note?: string;
}

export interface PyRunResult {
  ok: boolean;
  output: string[];
  trace: PyTraceStep[];
  finalLocals: Record<string, PyValue>;
  returnValue?: PyValue;
  error?: {
    lineNumber: number;
    message: string;
  };
  stepsExecuted: number;
}

export function isPySet(v: PyValue): v is { __pySet: true; items: PyValue[] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pySet' in v;
}

export function isPyDict(v: PyValue): v is { __pyDict: true; entries: [string, PyValue][] } {
  return typeof v === 'object' && v !== null && !Array.isArray(v) && '__pyDict' in v;
}

export function formatPyValue(v: PyValue): string {
  if (v === null) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'number') {
    if (Number.isNaN(v)) return 'nan';
    if (Object.is(v, -0)) return '0';
    return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
  }
  if (typeof v === 'string') return `'${v}'`;
  if (Array.isArray(v)) {
    return `[${v.map(formatPyValue).join(', ')}]`;
  }
  if (isPySet(v)) {
    if (v.items.length === 0) return 'set()';
    return `{${v.items.map(formatPyValue).join(', ')}}`;
  }
  if (isPyDict(v)) {
    return `{${v.entries.map(([k, val]) => `'${k}': ${formatPyValue(val)}`).join(', ')}}`;
  }
  return String(v);
}

export function pyPrintValue(v: PyValue): string {
  if (typeof v === 'string') return v;
  return formatPyValue(v);
}

export function pyEqual(a: PyValue, b: PyValue): boolean {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-9;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, i) => pyEqual(item, b[i]));
  }
  if (isPySet(a) && isPySet(b)) {
    if (a.items.length !== b.items.length) return false;
    return a.items.every((item) => b.items.some((other) => pyEqual(item, other)));
  }
  if (isPyDict(a) && isPyDict(b)) {
    if (a.entries.length !== b.entries.length) return false;
    return a.entries.every(([k, v]) => {
      const match = b.entries.find(([bk]) => bk === k);
      return match ? pyEqual(v, match[1]) : false;
    });
  }
  return false;
}

export function pyTruthy(v: PyValue): boolean {
  if (v === null || v === false) return false;
  if (v === true) return true;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (isPySet(v)) return v.items.length > 0;
  if (isPyDict(v)) return v.entries.length > 0;
  return true;
}

// ---------- Tokenizer for Python expressions ----------

type TokenType = 'NUMBER' | 'STRING' | 'IDENT' | 'OP' | 'PUNC' | 'EOF';

interface Token {
  type: TokenType;
  value: string;
}

const TWO_CHAR_OPS = new Set(['==', '!=', '<=', '>=', '//', '**']);
const ONE_CHAR_OPS = new Set(['+', '-', '*', '/', '%', '<', '>']);
const PUNC_CHARS = new Set(['(', ')', '[', ']', '{', '}', ',', ':', '.']);

function tokenizeExpr(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '#') break;
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = '';
      i++;
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < src.length) {
          const next = src[i + 1];
          if (next === 'n') str += '\n';
          else if (next === 't') str += '\t';
          else str += next;
          i += 2;
        } else {
          str += src[i++];
        }
      }
      if (i >= src.length) throw new Error('Unterminated string literal');
      i++; // closing quote
      tokens.push({ type: 'STRING', value: str });
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let num = '';
      while (i < src.length && /[0-9.]/.test(src[i])) {
        num += src[i++];
      }
      tokens.push({ type: 'NUMBER', value: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      let ident = '';
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) {
        ident += src[i++];
      }
      tokens.push({ type: 'IDENT', value: ident });
      continue;
    }
    const two = src.slice(i, i + 2);
    if (TWO_CHAR_OPS.has(two)) {
      tokens.push({ type: 'OP', value: two });
      i += 2;
      continue;
    }
    if (ONE_CHAR_OPS.has(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (PUNC_CHARS.has(ch)) {
      tokens.push({ type: 'PUNC', value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected character '${ch}'`);
  }
  tokens.push({ type: 'EOF', value: '' });
  return tokens;
}

// ---------- AST for Statements ----------

interface SourceLine {
  lineNumber: number;
  indent: number;
  text: string;
  raw: string;
}

type Stmt =
  | { kind: 'assign'; lineNumber: number; lineText: string; target: string; op: string; expr: string }
  | { kind: 'tupleAssign'; lineNumber: number; lineText: string; targets: string[]; expr: string }
  | { kind: 'indexAssign'; lineNumber: number; lineText: string; target: string; indexExpr: string; expr: string }
  | { kind: 'expr'; lineNumber: number; lineText: string; expr: string }
  | { kind: 'if'; lineNumber: number; lineText: string; branches: { cond: string | null; lineNumber: number; lineText: string; body: Stmt[] }[] }
  | { kind: 'for'; lineNumber: number; lineText: string; targets: string[]; iterExpr: string; body: Stmt[] }
  | { kind: 'while'; lineNumber: number; lineText: string; cond: string; body: Stmt[] }
  | { kind: 'def'; lineNumber: number; lineText: string; name: string; params: string[]; body: Stmt[] }
  | { kind: 'return'; lineNumber: number; lineText: string; expr: string | null }
  | { kind: 'break'; lineNumber: number; lineText: string }
  | { kind: 'continue'; lineNumber: number; lineText: string }
  | { kind: 'pass'; lineNumber: number; lineText: string };

interface PyFunctionDef {
  name: string;
  params: string[];
  body: Stmt[];
  lineNumber: number;
}

function stripInlineComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) return line.slice(0, i).trimEnd();
  }
  return line.trimEnd();
}

function preprocessLines(code: string): SourceLine[] {
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');
  const result: SourceLine[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const raw = rawLines[i];
    const withoutComment = stripInlineComment(raw);
    const trimmed = withoutComment.trim();
    if (!trimmed) continue;
    const expanded = withoutComment.replace(/\t/g, '    ');
    const indent = expanded.length - expanded.trimStart().length;
    result.push({
      lineNumber: i + 1,
      indent,
      text: trimmed,
      raw,
    });
  }
  return result;
}

function parseBlock(lines: SourceLine[], startIdx: number, minIndent: number): { stmts: Stmt[]; nextIdx: number } {
  const stmts: Stmt[] = [];
  let i = startIdx;

  while (i < lines.length) {
    const line = lines[i];
    if (line.indent < minIndent) break;
    if (line.indent > minIndent) {
      throw new PySyntaxError(line.lineNumber, 'Unexpected indentation');
    }

    const txt = line.text;

    if (txt.startsWith('def ') && txt.endsWith(':')) {
      const m = /^def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:$/.exec(txt);
      if (!m) throw new PySyntaxError(line.lineNumber, `Invalid function definition: ${txt}`);
      const name = m[1];
      const params = m[2].trim() ? m[2].split(',').map((p) => p.trim()) : [];
      const nextLine = lines[i + 1];
      if (!nextLine || nextLine.indent <= line.indent) {
        throw new PySyntaxError(line.lineNumber, `Expected indented block after '${txt}'`);
      }
      const { stmts: body, nextIdx } = parseBlock(lines, i + 1, nextLine.indent);
      stmts.push({ kind: 'def', lineNumber: line.lineNumber, lineText: txt, name, params, body });
      i = nextIdx;
      continue;
    }

    if (txt.startsWith('if ') && txt.endsWith(':')) {
      const branches: { cond: string | null; lineNumber: number; lineText: string; body: Stmt[] }[] = [];
      const firstCond = txt.slice(3, -1).trim();
      const firstNext = lines[i + 1];
      if (!firstNext || firstNext.indent <= line.indent) {
        throw new PySyntaxError(line.lineNumber, `Expected indented block after '${txt}'`);
      }
      const firstBody = parseBlock(lines, i + 1, firstNext.indent);
      branches.push({ cond: firstCond, lineNumber: line.lineNumber, lineText: txt, body: firstBody.stmts });
      i = firstBody.nextIdx;

      while (i < lines.length && lines[i].indent === line.indent) {
        const branchTxt = lines[i].text;
        if (branchTxt.startsWith('elif ') && branchTxt.endsWith(':')) {
          const cond = branchTxt.slice(5, -1).trim();
          const bNext = lines[i + 1];
          if (!bNext || bNext.indent <= line.indent) {
            throw new PySyntaxError(lines[i].lineNumber, `Expected indented block after '${branchTxt}'`);
          }
          const bBody = parseBlock(lines, i + 1, bNext.indent);
          branches.push({ cond, lineNumber: lines[i].lineNumber, lineText: branchTxt, body: bBody.stmts });
          i = bBody.nextIdx;
        } else if (branchTxt === 'else:') {
          const bNext = lines[i + 1];
          if (!bNext || bNext.indent <= line.indent) {
            throw new PySyntaxError(lines[i].lineNumber, "Expected indented block after 'else:'");
          }
          const bBody = parseBlock(lines, i + 1, bNext.indent);
          branches.push({ cond: null, lineNumber: lines[i].lineNumber, lineText: branchTxt, body: bBody.stmts });
          i = bBody.nextIdx;
          break;
        } else {
          break;
        }
      }

      stmts.push({ kind: 'if', lineNumber: line.lineNumber, lineText: txt, branches });
      continue;
    }

    if (txt.startsWith('for ') && txt.endsWith(':')) {
      const m = /^for\s+([A-Za-z_][A-Za-z0-9_,\s]*)\s+in\s+(.+):$/.exec(txt);
      if (!m) throw new PySyntaxError(line.lineNumber, `Invalid for loop: ${txt}`);
      const targets = m[1].split(',').map((t) => t.trim()).filter(Boolean);
      const iterExpr = m[2].trim();
      const nextLine = lines[i + 1];
      if (!nextLine || nextLine.indent <= line.indent) {
        throw new PySyntaxError(line.lineNumber, `Expected indented block after '${txt}'`);
      }
      const { stmts: body, nextIdx } = parseBlock(lines, i + 1, nextLine.indent);
      stmts.push({ kind: 'for', lineNumber: line.lineNumber, lineText: txt, targets, iterExpr, body });
      i = nextIdx;
      continue;
    }

    if (txt.startsWith('while ') && txt.endsWith(':')) {
      const cond = txt.slice(6, -1).trim();
      const nextLine = lines[i + 1];
      if (!nextLine || nextLine.indent <= line.indent) {
        throw new PySyntaxError(line.lineNumber, `Expected indented block after '${txt}'`);
      }
      const { stmts: body, nextIdx } = parseBlock(lines, i + 1, nextLine.indent);
      stmts.push({ kind: 'while', lineNumber: line.lineNumber, lineText: txt, cond, body });
      i = nextIdx;
      continue;
    }

    if (txt === 'return' || txt.startsWith('return ')) {
      const expr = txt === 'return' ? null : txt.slice(7).trim();
      stmts.push({ kind: 'return', lineNumber: line.lineNumber, lineText: txt, expr });
      i++;
      continue;
    }
    if (txt === 'break') {
      stmts.push({ kind: 'break', lineNumber: line.lineNumber, lineText: txt });
      i++;
      continue;
    }
    if (txt === 'continue') {
      stmts.push({ kind: 'continue', lineNumber: line.lineNumber, lineText: txt });
      i++;
      continue;
    }
    if (txt === 'pass') {
      stmts.push({ kind: 'pass', lineNumber: line.lineNumber, lineText: txt });
      i++;
      continue;
    }

    // Check index assignment: target[idx] = expr
    const idxAssign = /^([A-Za-z_][A-Za-z0-9_]*)\[(.+?)\]\s*=\s*(.+)$/.exec(txt);
    if (idxAssign && !txt.startsWith('==')) {
      stmts.push({
        kind: 'indexAssign',
        lineNumber: line.lineNumber,
        lineText: txt,
        target: idxAssign[1],
        indexExpr: idxAssign[2].trim(),
        expr: idxAssign[3].trim(),
      });
      i++;
      continue;
    }

    // Check tuple unpacking assignment: a, b = b, a
    const tupleAssign = /^([A-Za-z_][A-Za-z0-9_]*(?:\s*,\s*[A-Za-z_][A-Za-z0-9_]*)+)\s*=\s*(.+)$/.exec(txt);
    if (tupleAssign) {
      stmts.push({
        kind: 'tupleAssign',
        lineNumber: line.lineNumber,
        lineText: txt,
        targets: tupleAssign[1].split(',').map((t) => t.trim()),
        expr: tupleAssign[2].trim(),
      });
      i++;
      continue;
    }

    // Check simple or augmented assignment: x = expr, x += expr, etc.
    const assignMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*(\+=|-=|\*=|\/=|\/\/=|=(?!=))\s*(.+)$/.exec(txt);
    if (assignMatch) {
      stmts.push({
        kind: 'assign',
        lineNumber: line.lineNumber,
        lineText: txt,
        target: assignMatch[1],
        op: assignMatch[2],
        expr: assignMatch[3].trim(),
      });
      i++;
      continue;
    }

    stmts.push({ kind: 'expr', lineNumber: line.lineNumber, lineText: txt, expr: txt });
    i++;
  }

  return { stmts, nextIdx: i };
}

class PySyntaxError extends Error {
  lineNumber: number;
  constructor(lineNumber: number, message: string) {
    super(message);
    this.lineNumber = lineNumber;
  }
}

class PyRuntimeError extends Error {
  lineNumber: number;
  constructor(lineNumber: number, message: string) {
    super(message);
    this.lineNumber = lineNumber;
  }
}

type Signal =
  | { kind: 'none' }
  | { kind: 'return'; value: PyValue }
  | { kind: 'break' }
  | { kind: 'continue' };

// ---------- Runtime Environment & Expression Evaluator ----------

class PythonVM {
  private globals: Record<string, PyValue> = {};
  private functions: Record<string, PyFunctionDef> = {};
  private output: string[] = [];
  private trace: PyTraceStep[] = [];
  private stepsExecuted = 0;
  private maxSteps: number;
  private callDepth = 0;

  constructor(maxSteps = 4000, initialGlobals?: Record<string, PyValue>) {
    this.maxSteps = maxSteps;
    if (initialGlobals) {
      for (const [k, v] of Object.entries(initialGlobals)) {
        this.globals[k] = deepClonePy(v);
      }
    }
  }

  run(code: string): PyRunResult {
    try {
      const lines = preprocessLines(code);
      const { stmts } = parseBlock(lines, 0, lines[0]?.indent ?? 0);
      this.execBlock(stmts, this.globals);
      return {
        ok: true,
        output: [...this.output],
        trace: [...this.trace],
        finalLocals: { ...this.globals },
        stepsExecuted: this.stepsExecuted,
      };
    } catch (err) {
      if (err instanceof PySyntaxError || err instanceof PyRuntimeError) {
        return {
          ok: false,
          output: [...this.output],
          trace: [...this.trace],
          finalLocals: { ...this.globals },
          error: { lineNumber: err.lineNumber, message: err.message },
          stepsExecuted: this.stepsExecuted,
        };
      }
      return {
        ok: false,
        output: [...this.output],
        trace: [...this.trace],
        finalLocals: { ...this.globals },
        error: { lineNumber: 1, message: err instanceof Error ? err.message : String(err) },
        stepsExecuted: this.stepsExecuted,
      };
    }
  }

  callFunction(name: string, args: PyValue[]): { ok: boolean; value?: PyValue; error?: string; output: string[] } {
    const fn = this.functions[name];
    if (!fn) {
      return { ok: false, error: `Function '${name}' is not defined.`, output: [...this.output] };
    }
    try {
      const val = this.invokeUserFunction(fn, args, fn.lineNumber);
      return { ok: true, value: val, output: [...this.output] };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : String(err),
        output: [...this.output],
      };
    }
  }

  private snapshotScope(scope: Record<string, PyValue>): Record<string, string> {
    const snap: Record<string, string> = {};
    for (const [k, v] of Object.entries(scope)) {
      snap[k] = formatPyValue(v);
    }
    return snap;
  }

  private recordStep(
    lineNumber: number,
    lineText: string,
    scope: Record<string, PyValue>,
    prevSnap: Record<string, string>,
    note?: string
  ) {
    const nextSnap = this.snapshotScope(scope);
    const changedVars: string[] = [];
    for (const k of Object.keys(nextSnap)) {
      if (prevSnap[k] !== nextSnap[k]) changedVars.push(k);
    }
    if (this.trace.length < 250) {
      this.trace.push({
        stepNumber: this.stepsExecuted,
        lineNumber,
        lineText,
        locals: nextSnap,
        changedVars,
        outputSnapshot: [...this.output],
        callDepth: this.callDepth,
        note,
      });
    }
  }

  private tick(lineNumber: number) {
    this.stepsExecuted++;
    if (this.stepsExecuted > this.maxSteps) {
      throw new PyRuntimeError(
        lineNumber,
        `Execution stopped after ${this.maxSteps} steps (possible infinite loop).`
      );
    }
  }

  private execBlock(stmts: Stmt[], scope: Record<string, PyValue>): Signal {
    for (const stmt of stmts) {
      this.tick(stmt.lineNumber);
      const prevSnap = this.snapshotScope(scope);

      if (stmt.kind === 'def') {
        this.functions[stmt.name] = {
          name: stmt.name,
          params: stmt.params,
          body: stmt.body,
          lineNumber: stmt.lineNumber,
        };
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap, `Defined function ${stmt.name}()`);
        continue;
      }

      if (stmt.kind === 'pass') {
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap);
        continue;
      }
      if (stmt.kind === 'break') {
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap, 'Exited loop');
        return { kind: 'break' };
      }
      if (stmt.kind === 'continue') {
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap, 'Jumped to next iteration');
        return { kind: 'continue' };
      }
      if (stmt.kind === 'return') {
        const val = stmt.expr ? this.evalExpr(stmt.expr, scope, stmt.lineNumber) : null;
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap, `Returned ${formatPyValue(val)}`);
        return { kind: 'return', value: val };
      }

      if (stmt.kind === 'assign') {
        const rhs = this.evalExpr(stmt.expr, scope, stmt.lineNumber);
        if (stmt.op === '=') {
          scope[stmt.target] = rhs;
        } else {
          const cur = this.lookupVar(stmt.target, scope, stmt.lineNumber);
          if (stmt.op === '+=') scope[stmt.target] = this.applyBinary('+', cur, rhs, stmt.lineNumber);
          else if (stmt.op === '-=') scope[stmt.target] = this.applyBinary('-', cur, rhs, stmt.lineNumber);
          else if (stmt.op === '*=') scope[stmt.target] = this.applyBinary('*', cur, rhs, stmt.lineNumber);
          else if (stmt.op === '/=') scope[stmt.target] = this.applyBinary('/', cur, rhs, stmt.lineNumber);
          else if (stmt.op === '//=') scope[stmt.target] = this.applyBinary('//', cur, rhs, stmt.lineNumber);
        }
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap);
        continue;
      }

      if (stmt.kind === 'tupleAssign') {
        const rhs = this.evalTupleOrExpr(stmt.expr, scope, stmt.lineNumber);
        if (!Array.isArray(rhs) || rhs.length !== stmt.targets.length) {
          throw new PyRuntimeError(
            stmt.lineNumber,
            `Cannot unpack ${Array.isArray(rhs) ? rhs.length : 1} value(s) into ${stmt.targets.length} variables`
          );
        }
        stmt.targets.forEach((t, idx) => {
          scope[t] = rhs[idx];
        });
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap);
        continue;
      }

      if (stmt.kind === 'indexAssign') {
        const container = this.lookupVar(stmt.target, scope, stmt.lineNumber);
        const keyVal = this.evalExpr(stmt.indexExpr, scope, stmt.lineNumber);
        const rhs = this.evalExpr(stmt.expr, scope, stmt.lineNumber);
        if (Array.isArray(container)) {
          if (typeof keyVal !== 'number' || !Number.isInteger(keyVal)) {
            throw new PyRuntimeError(stmt.lineNumber, 'List index must be an integer');
          }
          const idx = keyVal < 0 ? container.length + keyVal : keyVal;
          if (idx < 0 || idx >= container.length) {
            throw new PyRuntimeError(stmt.lineNumber, `List index ${keyVal} out of range`);
          }
          container[idx] = rhs;
        } else if (isPyDict(container)) {
          const k = typeof keyVal === 'string' ? keyVal : formatPyValue(keyVal);
          const existing = container.entries.find(([ek]) => ek === k);
          if (existing) existing[1] = rhs;
          else container.entries.push([k, rhs]);
        } else {
          throw new PyRuntimeError(stmt.lineNumber, `Cannot assign by index on '${stmt.target}'`);
        }
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap);
        continue;
      }

      if (stmt.kind === 'expr') {
        this.evalExpr(stmt.expr, scope, stmt.lineNumber);
        this.recordStep(stmt.lineNumber, stmt.lineText, scope, prevSnap);
        continue;
      }

      if (stmt.kind === 'if') {
        for (const br of stmt.branches) {
          if (br.cond === null) {
            this.recordStep(br.lineNumber, br.lineText, scope, prevSnap, 'Entered else branch');
            const sig = this.execBlock(br.body, scope);
            if (sig.kind !== 'none') return sig;
            break;
          }
          const condVal = this.evalExpr(br.cond, scope, br.lineNumber);
          const taken = pyTruthy(condVal);
          this.recordStep(
            br.lineNumber,
            br.lineText,
            scope,
            prevSnap,
            `Condition evaluated to ${taken ? 'True' : 'False'}`
          );
          if (taken) {
            const sig = this.execBlock(br.body, scope);
            if (sig.kind !== 'none') return sig;
            break;
          }
        }
        continue;
      }

      if (stmt.kind === 'for') {
        const iterable = this.evalExpr(stmt.iterExpr, scope, stmt.lineNumber);
        let items: PyValue[];
        if (Array.isArray(iterable)) items = [...iterable];
        else if (typeof iterable === 'string') items = iterable.split('');
        else if (isPySet(iterable)) items = [...iterable.items];
        else if (isPyDict(iterable)) items = iterable.entries.map(([k]) => k);
        else {
          throw new PyRuntimeError(stmt.lineNumber, `Object is not iterable`);
        }

        for (const item of items) {
          this.tick(stmt.lineNumber);
          const iterPrev = this.snapshotScope(scope);
          if (stmt.targets.length === 1) {
            scope[stmt.targets[0]] = item;
          } else {
            if (!Array.isArray(item) || item.length !== stmt.targets.length) {
              throw new PyRuntimeError(stmt.lineNumber, 'Cannot unpack loop item');
            }
            stmt.targets.forEach((t, idx) => {
              scope[t] = item[idx];
            });
          }
          this.recordStep(stmt.lineNumber, stmt.lineText, scope, iterPrev);
          const sig = this.execBlock(stmt.body, scope);
          if (sig.kind === 'return') return sig;
          if (sig.kind === 'break') break;
        }
        continue;
      }

      if (stmt.kind === 'while') {
        while (true) {
          this.tick(stmt.lineNumber);
          const wPrev = this.snapshotScope(scope);
          const condVal = this.evalExpr(stmt.cond, scope, stmt.lineNumber);
          const keepGoing = pyTruthy(condVal);
          this.recordStep(
            stmt.lineNumber,
            stmt.lineText,
            scope,
            wPrev,
            `Loop condition is ${keepGoing ? 'True' : 'False'}`
          );
          if (!keepGoing) break;
          const sig = this.execBlock(stmt.body, scope);
          if (sig.kind === 'return') return sig;
          if (sig.kind === 'break') break;
        }
        continue;
      }
    }

    return { kind: 'none' };
  }

  private lookupVar(name: string, scope: Record<string, PyValue>, lineNumber: number): PyValue {
    if (name in scope) return scope[name];
    if (name in this.globals) return this.globals[name];
    throw new PyRuntimeError(lineNumber, `NameError: '${name}' is not defined`);
  }

  private invokeUserFunction(fn: PyFunctionDef, args: PyValue[], lineNumber: number): PyValue {
    if (args.length !== fn.params.length) {
      throw new PyRuntimeError(
        lineNumber,
        `${fn.name}() expects ${fn.params.length} argument(s), got ${args.length}`
      );
    }
    if (this.callDepth > 64) {
      throw new PyRuntimeError(lineNumber, 'RecursionError: maximum recursion depth exceeded');
    }
    const localScope: Record<string, PyValue> = {};
    fn.params.forEach((p, idx) => {
      localScope[p] = args[idx];
    });
    this.callDepth++;
    try {
      const sig = this.execBlock(fn.body, localScope);
      return sig.kind === 'return' ? sig.value : null;
    } finally {
      this.callDepth--;
    }
  }

  private evalTupleOrExpr(exprStr: string, scope: Record<string, PyValue>, lineNumber: number): PyValue {
    const tokens = tokenizeExpr(exprStr);
    let pos = 0;
    const parser = this.createParser(tokens, () => pos, (n) => { pos = n; }, scope, lineNumber);
    const first = parser.parseOr();
    if (tokens[pos]?.type === 'PUNC' && tokens[pos].value === ',') {
      const items: PyValue[] = [first];
      while (tokens[pos]?.type === 'PUNC' && tokens[pos].value === ',') {
        pos++;
        if (tokens[pos]?.type === 'EOF') break;
        items.push(parser.parseOr());
      }
      return items;
    }
    return first;
  }

  private evalExpr(exprStr: string, scope: Record<string, PyValue>, lineNumber: number): PyValue {
    try {
      const tokens = tokenizeExpr(exprStr);
      let pos = 0;
      const parser = this.createParser(tokens, () => pos, (n) => { pos = n; }, scope, lineNumber);
      const val = parser.parseOr();
      if (tokens[pos]?.type !== 'EOF') {
        throw new PyRuntimeError(lineNumber, `Unexpected token '${tokens[pos].value}'`);
      }
      return val;
    } catch (err) {
      if (err instanceof PyRuntimeError || err instanceof PySyntaxError) throw err;
      throw new PyRuntimeError(lineNumber, err instanceof Error ? err.message : String(err));
    }
  }

  private createParser(
    tokens: Token[],
    getPos: () => number,
    setPos: (n: number) => void,
    scope: Record<string, PyValue>,
    lineNumber: number
  ) {
    const peek = () => tokens[getPos()];
    const consume = () => {
      const t = tokens[getPos()];
      setPos(getPos() + 1);
      return t;
    };
    const expect = (type: TokenType, val?: string) => {
      const t = peek();
      if (t.type !== type || (val !== undefined && t.value !== val)) {
        throw new PyRuntimeError(lineNumber, `Expected '${val ?? type}' but found '${t.value || 'end of line'}'`);
      }
      return consume();
    };

    const parseOr = (): PyValue => {
      let left = parseAnd();
      while (peek().type === 'IDENT' && peek().value === 'or') {
        consume();
        const right = parseAnd();
        left = pyTruthy(left) ? left : right;
      }
      return left;
    };

    const parseAnd = (): PyValue => {
      let left = parseNot();
      while (peek().type === 'IDENT' && peek().value === 'and') {
        consume();
        const right = parseNot();
        left = pyTruthy(left) ? right : left;
      }
      return left;
    };

    const parseNot = (): PyValue => {
      if (peek().type === 'IDENT' && peek().value === 'not') {
        consume();
        return !pyTruthy(parseNot());
      }
      return parseComparison();
    };

    const parseComparison = (): PyValue => {
      let left = parseAddSub();
      const compOps = new Set(['==', '!=', '<', '<=', '>', '>=']);
      while (
        (peek().type === 'OP' && compOps.has(peek().value)) ||
        (peek().type === 'IDENT' && (peek().value === 'in' || peek().value === 'not'))
      ) {
        if (peek().type === 'IDENT' && peek().value === 'not') {
          consume();
          expect('IDENT', 'in');
          const right = parseAddSub();
          left = !this.checkMembership(left, right, lineNumber);
        } else if (peek().type === 'IDENT' && peek().value === 'in') {
          consume();
          const right = parseAddSub();
          left = this.checkMembership(left, right, lineNumber);
        } else {
          const op = consume().value;
          const right = parseAddSub();
          left = this.applyComparison(op, left, right, lineNumber);
        }
      }
      return left;
    };

    const parseAddSub = (): PyValue => {
      let left = parseMulDiv();
      while (peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = this.applyBinary(op, left, right, lineNumber);
      }
      return left;
    };

    const parseMulDiv = (): PyValue => {
      let left = parseUnary();
      while (peek().type === 'OP' && ['*', '/', '//', '%'].includes(peek().value)) {
        const op = consume().value;
        const right = parseUnary();
        left = this.applyBinary(op, left, right, lineNumber);
      }
      return left;
    };

    const parseUnary = (): PyValue => {
      if (peek().type === 'OP' && peek().value === '-') {
        consume();
        const v = parseUnary();
        if (typeof v !== 'number') throw new PyRuntimeError(lineNumber, 'Unary - requires a number');
        return -v;
      }
      if (peek().type === 'OP' && peek().value === '+') {
        consume();
        return parseUnary();
      }
      return parsePower();
    };

    const parsePower = (): PyValue => {
      const base = parsePostfix();
      if (peek().type === 'OP' && peek().value === '**') {
        consume();
        const exp = parseUnary();
        return this.applyBinary('**', base, exp, lineNumber);
      }
      return base;
    };

    const parseArgList = (): { args: PyValue[]; kwargs: Record<string, PyValue> } => {
      const args: PyValue[] = [];
      const kwargs: Record<string, PyValue> = {};
      expect('PUNC', '(');
      while (!(peek().type === 'PUNC' && peek().value === ')')) {
        // Check keyword arg like key=..., reverse=True
        if (
          peek().type === 'IDENT' &&
          tokens[getPos() + 1]?.type === 'OP' === false &&
          false
        ) {
          // handled below
        }
        args.push(parseOr());
        if (peek().type === 'PUNC' && peek().value === ',') {
          consume();
        } else {
          break;
        }
      }
      expect('PUNC', ')');
      return { args, kwargs };
    };

    const parsePostfix = (): PyValue => {
      let val = parsePrimary();

      while (true) {
        if (peek().type === 'PUNC' && peek().value === '[') {
          consume();
          // Handle indexing or slicing seq[a:b]
          let startVal: PyValue | undefined;
          let isSlice = false;
          let endVal: PyValue | undefined;

          if (peek().type === 'PUNC' && peek().value === ':') {
            isSlice = true;
            consume();
            if (!(peek().type === 'PUNC' && peek().value === ']')) {
              endVal = parseOr();
            }
          } else {
            startVal = parseOr();
            if (peek().type === 'PUNC' && peek().value === ':') {
              isSlice = true;
              consume();
              if (!(peek().type === 'PUNC' && peek().value === ']')) {
                endVal = parseOr();
              }
            }
          }
          expect('PUNC', ']');
          val = isSlice
            ? this.applySlice(val, startVal, endVal, lineNumber)
            : this.applyIndex(val, startVal!, lineNumber);
          continue;
        }

        if (peek().type === 'PUNC' && peek().value === '.') {
          consume();
          const methodName = expect('IDENT').value;
          const { args } = parseArgList();
          val = this.applyMethod(val, methodName, args, lineNumber);
          continue;
        }

        break;
      }

      return val;
    };

    const parsePrimary = (): PyValue => {
      const t = peek();

      if (t.type === 'NUMBER') {
        consume();
        return Number(t.value);
      }
      if (t.type === 'STRING') {
        consume();
        return t.value;
      }
      if (t.type === 'IDENT') {
        consume();
        if (t.value === 'True') return true;
        if (t.value === 'False') return false;
        if (t.value === 'None') return null;

        // Function call?
        if (peek().type === 'PUNC' && peek().value === '(') {
          const { args } = parseArgList();
          return this.callBuiltinOrUser(t.value, args, lineNumber);
        }
        return this.lookupVar(t.value, scope, lineNumber);
      }
      if (t.type === 'PUNC' && t.value === '(') {
        consume();
        if (peek().type === 'PUNC' && peek().value === ')') {
          consume();
          return [];
        }
        const first = parseOr();
        if (peek().type === 'PUNC' && peek().value === ',') {
          const tupleItems: PyValue[] = [first];
          while (peek().type === 'PUNC' && peek().value === ',') {
            consume();
            if (peek().type === 'PUNC' && peek().value === ')') break;
            tupleItems.push(parseOr());
          }
          expect('PUNC', ')');
          return tupleItems;
        }
        expect('PUNC', ')');
        return first;
      }
      if (t.type === 'PUNC' && t.value === '[') {
        consume();
        const items: PyValue[] = [];
        while (!(peek().type === 'PUNC' && peek().value === ']')) {
          items.push(parseOr());
          if (peek().type === 'PUNC' && peek().value === ',') consume();
          else break;
        }
        expect('PUNC', ']');
        return items;
      }
      if (t.type === 'PUNC' && t.value === '{') {
        consume();
        if (peek().type === 'PUNC' && peek().value === '}') {
          consume();
          return { __pyDict: true, entries: [] };
        }
        const first = parseOr();
        if (peek().type === 'PUNC' && peek().value === ':') {
          // Dict literal
          consume();
          const firstVal = parseOr();
          const entries: [string, PyValue][] = [
            [typeof first === 'string' ? first : formatPyValue(first), firstVal],
          ];
          while (peek().type === 'PUNC' && peek().value === ',') {
            consume();
            if (peek().type === 'PUNC' && peek().value === '}') break;
            const k = parseOr();
            expect('PUNC', ':');
            const v = parseOr();
            const keyStr = typeof k === 'string' ? k : formatPyValue(k);
            const existing = entries.find(([ek]) => ek === keyStr);
            if (existing) existing[1] = v;
            else entries.push([keyStr, v]);
          }
          expect('PUNC', '}');
          return { __pyDict: true, entries };
        } else {
          // Set literal
          const items: PyValue[] = [first];
          while (peek().type === 'PUNC' && peek().value === ',') {
            consume();
            if (peek().type === 'PUNC' && peek().value === '}') break;
            const item = parseOr();
            if (!items.some((x) => pyEqual(x, item))) items.push(item);
          }
          expect('PUNC', '}');
          return { __pySet: true, items };
        }
      }

      throw new PyRuntimeError(lineNumber, `Unexpected token '${t.value || 'end of line'}'`);
    };

    return { parseOr };
  }

  private checkMembership(needle: PyValue, haystack: PyValue, lineNumber: number): boolean {
    if (Array.isArray(haystack)) return haystack.some((item) => pyEqual(item, needle));
    if (isPySet(haystack)) return haystack.items.some((item) => pyEqual(item, needle));
    if (isPyDict(haystack)) {
      const k = typeof needle === 'string' ? needle : formatPyValue(needle);
      return haystack.entries.some(([ek]) => ek === k);
    }
    if (typeof haystack === 'string' && typeof needle === 'string') {
      return haystack.includes(needle);
    }
    throw new PyRuntimeError(lineNumber, 'Invalid membership test');
  }

  private applyComparison(op: string, a: PyValue, b: PyValue, lineNumber: number): boolean {
    if (op === '==') return pyEqual(a, b);
    if (op === '!=') return !pyEqual(a, b);
    if (typeof a === 'number' && typeof b === 'number') {
      if (op === '<') return a < b;
      if (op === '<=') return a <= b;
      if (op === '>') return a > b;
      if (op === '>=') return a >= b;
    }
    if (typeof a === 'string' && typeof b === 'string') {
      if (op === '<') return a < b;
      if (op === '<=') return a <= b;
      if (op === '>') return a > b;
      if (op === '>=') return a >= b;
    }
    throw new PyRuntimeError(lineNumber, `Cannot compare values with '${op}'`);
  }

  private applyBinary(op: string, a: PyValue, b: PyValue, lineNumber: number): PyValue {
    if (op === '+') {
      if (typeof a === 'number' && typeof b === 'number') return a + b;
      if (typeof a === 'string' && typeof b === 'string') return a + b;
      if (Array.isArray(a) && Array.isArray(b)) return [...a, ...b];
    }
    if (op === '*') {
      if (typeof a === 'number' && typeof b === 'number') return a * b;
      if (typeof a === 'string' && typeof b === 'number') return a.repeat(Math.max(0, Math.floor(b)));
      if (Array.isArray(a) && typeof b === 'number') {
        const res: PyValue[] = [];
        for (let i = 0; i < Math.max(0, Math.floor(b)); i++) res.push(...a);
        return res;
      }
    }
    if (typeof a === 'number' && typeof b === 'number') {
      if (op === '-') return a - b;
      if (op === '/') {
        if (b === 0) throw new PyRuntimeError(lineNumber, 'ZeroDivisionError: division by zero');
        return a / b;
      }
      if (op === '//') {
        if (b === 0) throw new PyRuntimeError(lineNumber, 'ZeroDivisionError: integer division by zero');
        return Math.floor(a / b);
      }
      if (op === '%') {
        if (b === 0) throw new PyRuntimeError(lineNumber, 'ZeroDivisionError: modulo by zero');
        return ((a % b) + b) % b;
      }
      if (op === '**') return Math.pow(a, b);
    }
    throw new PyRuntimeError(lineNumber, `Unsupported operand types for '${op}'`);
  }

  private applyIndex(container: PyValue, idxVal: PyValue, lineNumber: number): PyValue {
    if (Array.isArray(container)) {
      if (typeof idxVal !== 'number' || !Number.isInteger(idxVal)) {
        throw new PyRuntimeError(lineNumber, 'List index must be an integer');
      }
      const idx = idxVal < 0 ? container.length + idxVal : idxVal;
      if (idx < 0 || idx >= container.length) {
        throw new PyRuntimeError(lineNumber, `IndexError: list index ${idxVal} out of range`);
      }
      return container[idx];
    }
    if (typeof container === 'string') {
      if (typeof idxVal !== 'number' || !Number.isInteger(idxVal)) {
        throw new PyRuntimeError(lineNumber, 'String index must be an integer');
      }
      const idx = idxVal < 0 ? container.length + idxVal : idxVal;
      if (idx < 0 || idx >= container.length) {
        throw new PyRuntimeError(lineNumber, `IndexError: string index ${idxVal} out of range`);
      }
      return container[idx];
    }
    if (isPyDict(container)) {
      const k = typeof idxVal === 'string' ? idxVal : formatPyValue(idxVal);
      const found = container.entries.find(([ek]) => ek === k);
      if (!found) throw new PyRuntimeError(lineNumber, `KeyError: '${k}' not found`);
      return found[1];
    }
    throw new PyRuntimeError(lineNumber, 'Object is not subscriptable');
  }

  private applySlice(
    container: PyValue,
    startVal: PyValue | undefined,
    endVal: PyValue | undefined,
    lineNumber: number
  ): PyValue {
    if (Array.isArray(container) || typeof container === 'string') {
      const len = container.length;
      const s =
        startVal === undefined || startVal === null
          ? 0
          : typeof startVal === 'number'
            ? startVal < 0
              ? Math.max(0, len + startVal)
              : startVal
            : 0;
      const e =
        endVal === undefined || endVal === null
          ? len
          : typeof endVal === 'number'
            ? endVal < 0
              ? Math.max(0, len + endVal)
              : endVal
            : len;
      return Array.isArray(container) ? container.slice(s, e) : container.slice(s, e);
    }
    throw new PyRuntimeError(lineNumber, 'Object does not support slicing');
  }

  private applyMethod(obj: PyValue, method: string, args: PyValue[], lineNumber: number): PyValue {
    if (Array.isArray(obj)) {
      if (method === 'append') {
        obj.push(args[0] ?? null);
        return null;
      }
      if (method === 'pop') {
        if (obj.length === 0) throw new PyRuntimeError(lineNumber, 'IndexError: pop from empty list');
        if (args.length === 0) return obj.pop()!;
        const idx = Number(args[0]);
        const norm = idx < 0 ? obj.length + idx : idx;
        if (norm < 0 || norm >= obj.length) throw new PyRuntimeError(lineNumber, 'pop index out of range');
        return obj.splice(norm, 1)[0];
      }
      if (method === 'remove') {
        const idx = obj.findIndex((x) => pyEqual(x, args[0]));
        if (idx === -1) throw new PyRuntimeError(lineNumber, 'ValueError: list.remove(x): x not in list');
        obj.splice(idx, 1);
        return null;
      }
      if (method === 'copy') return [...obj];
    }
    if (isPySet(obj)) {
      if (method === 'add') {
        if (!obj.items.some((x) => pyEqual(x, args[0]))) obj.items.push(args[0]);
        return null;
      }
      if (method === 'remove') {
        const idx = obj.items.findIndex((x) => pyEqual(x, args[0]));
        if (idx === -1) throw new PyRuntimeError(lineNumber, 'KeyError: item not in set');
        obj.items.splice(idx, 1);
        return null;
      }
    }
    if (isPyDict(obj)) {
      if (method === 'get') {
        const k = typeof args[0] === 'string' ? args[0] : formatPyValue(args[0]);
        const found = obj.entries.find(([ek]) => ek === k);
        return found ? found[1] : args[1] ?? null;
      }
      if (method === 'keys') return obj.entries.map(([k]) => k);
      if (method === 'values') return obj.entries.map(([, v]) => v);
      if (method === 'items') return obj.entries.map(([k, v]) => [k, v]);
    }
    if (typeof obj === 'string') {
      if (method === 'strip') return obj.trim();
      if (method === 'lower') return obj.toLowerCase();
      if (method === 'upper') return obj.toUpperCase();
      if (method === 'split') {
        if (args.length === 0) return obj.trim() ? obj.trim().split(/\s+/) : [];
        return obj.split(String(args[0]));
      }
      if (method === 'join') {
        if (!Array.isArray(args[0])) throw new PyRuntimeError(lineNumber, 'join() expects a list');
        return args[0].map(pyPrintValue).join(obj);
      }
    }
    throw new PyRuntimeError(lineNumber, `AttributeError: object has no method '${method}'`);
  }

  private callBuiltinOrUser(name: string, args: PyValue[], lineNumber: number): PyValue {
    if (name in this.functions) {
      return this.invokeUserFunction(this.functions[name], args, lineNumber);
    }
    switch (name) {
      case 'print': {
        this.output.push(args.map(pyPrintValue).join(' '));
        return null;
      }
      case 'len': {
        const x = args[0];
        if (Array.isArray(x) || typeof x === 'string') return x.length;
        if (isPySet(x)) return x.items.length;
        if (isPyDict(x)) return x.entries.length;
        throw new PyRuntimeError(lineNumber, 'TypeError: object has no len()');
      }
      case 'range': {
        let start = 0;
        let stop = 0;
        let step = 1;
        if (args.length === 1) {
          stop = Number(args[0]);
        } else if (args.length === 2) {
          start = Number(args[0]);
          stop = Number(args[1]);
        } else if (args.length === 3) {
          start = Number(args[0]);
          stop = Number(args[1]);
          step = Number(args[2]);
        }
        if (step === 0) throw new PyRuntimeError(lineNumber, 'ValueError: range() step cannot be zero');
        const out: number[] = [];
        if (step > 0) {
          for (let v = start; v < stop && out.length < 2000; v += step) out.push(v);
        } else {
          for (let v = start; v > stop && out.length < 2000; v += step) out.push(v);
        }
        return out;
      }
      case 'sorted': {
        const src = args[0];
        let arr: PyValue[];
        if (Array.isArray(src)) arr = [...src];
        else if (isPySet(src)) arr = [...src.items];
        else if (isPyDict(src)) arr = src.entries.map(([k]) => k);
        else throw new PyRuntimeError(lineNumber, 'sorted() expects an iterable');
        arr.sort((a, b) => comparePySort(a, b));
        return arr;
      }
      case 'sum': {
        const src = args[0];
        if (!Array.isArray(src)) throw new PyRuntimeError(lineNumber, 'sum() expects a list');
        return src.reduce<number>((acc, x) => acc + Number(x), 0);
      }
      case 'min': {
        const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (items.length === 0) throw new PyRuntimeError(lineNumber, 'ValueError: min() arg is an empty sequence');
        return items.reduce((best, x) => (comparePySort(x, best) < 0 ? x : best), items[0]);
      }
      case 'max': {
        const items = args.length === 1 && Array.isArray(args[0]) ? args[0] : args;
        if (items.length === 0) throw new PyRuntimeError(lineNumber, 'ValueError: max() arg is an empty sequence');
        return items.reduce((best, x) => (comparePySort(x, best) > 0 ? x : best), items[0]);
      }
      case 'abs':
        return Math.abs(Number(args[0]));
      case 'round': {
        const n = Number(args[0]);
        const d = args[1] !== undefined ? Number(args[1]) : 0;
        const factor = Math.pow(10, d);
        return Math.round(n * factor) / factor;
      }
      case 'int':
        return Math.trunc(Number(args[0]));
      case 'float':
        return Number(args[0]);
      case 'str':
        return pyPrintValue(args[0]);
      case 'bool':
        return pyTruthy(args[0]);
      case 'list': {
        if (args.length === 0) return [];
        const src = args[0];
        if (Array.isArray(src)) return [...src];
        if (isPySet(src)) return [...src.items];
        if (typeof src === 'string') return src.split('');
        if (isPyDict(src)) return src.entries.map(([k]) => k);
        return [];
      }
      case 'set': {
        const items: PyValue[] = [];
        if (args.length > 0 && Array.isArray(args[0])) {
          for (const it of args[0]) {
            if (!items.some((x) => pyEqual(x, it))) items.push(it);
          }
        }
        return { __pySet: true, items };
      }
      case 'dict':
        return { __pyDict: true, entries: [] };
      case 'enumerate': {
        const src = args[0];
        if (!Array.isArray(src)) throw new PyRuntimeError(lineNumber, 'enumerate() expects a list');
        return src.map((v, i) => [i, v]);
      }
      case 'zip': {
        if (args.length < 2 || !Array.isArray(args[0]) || !Array.isArray(args[1])) {
          throw new PyRuntimeError(lineNumber, 'zip() expects two lists');
        }
        const len = Math.min(args[0].length, args[1].length);
        const out: PyValue[] = [];
        for (let i = 0; i < len; i++) out.push([args[0][i], args[1][i]]);
        return out;
      }
      default:
        throw new PyRuntimeError(lineNumber, `NameError: function '${name}' is not defined`);
    }
  }
}

function comparePySort(a: PyValue, b: PyValue): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    const len = Math.min(a.length, b.length);
    for (let i = 0; i < len; i++) {
      const cmp = comparePySort(a[i], b[i]);
      if (cmp !== 0) return cmp;
    }
    return a.length - b.length;
  }
  return formatPyValue(a).localeCompare(formatPyValue(b));
}

function deepClonePy(v: PyValue): PyValue {
  if (Array.isArray(v)) return v.map(deepClonePy);
  if (isPySet(v)) return { __pySet: true, items: v.items.map(deepClonePy) };
  if (isPyDict(v)) return { __pyDict: true, entries: v.entries.map(([k, val]) => [k, deepClonePy(val)]) };
  return v;
}

export function runPython(
  code: string,
  options?: { maxSteps?: number; initialGlobals?: Record<string, PyValue> }
): PyRunResult {
  const vm = new PythonVM(options?.maxSteps ?? 4000, options?.initialGlobals);
  return vm.run(code);
}

export function createPythonSession(
  code: string,
  options?: { maxSteps?: number; initialGlobals?: Record<string, PyValue> }
): { vm: PythonVM; initResult: PyRunResult } {
  const vm = new PythonVM(options?.maxSteps ?? 4000, options?.initialGlobals);
  const initResult = vm.run(code);
  return { vm, initResult };
}
