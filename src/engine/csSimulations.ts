/**
 * Pure, deterministic simulation engines for Odyssey's 45-lesson Computer Science course.
 * Every engine is decoupled from React so it can be unit-tested via node:test.
 */

// ============================================================================
// 1. Literal-Minded Robot Grid Simulator (Module 1)
// ============================================================================

export type RobotDir = 'N' | 'E' | 'S' | 'W';
export type RobotCommand =
  | 'FORWARD'
  | 'TURN_LEFT'
  | 'TURN_RIGHT'
  | 'IF_WALL_TURN_RIGHT'
  | 'REPEAT_2_FORWARD';

export interface RobotGridSpec {
  width: number;
  height: number;
  start: { x: number; y: number; dir: RobotDir };
  goal: { x: number; y: number };
  walls: { x: number; y: number }[];
}

export interface RobotStepRecord {
  step: number;
  commandIndex: number;
  command: RobotCommand;
  x: number;
  y: number;
  dir: RobotDir;
  status: 'ok' | 'bumped' | 'reached-goal';
  note: string;
}

export interface RobotRunResult {
  steps: RobotStepRecord[];
  finalState: { x: number; y: number; dir: RobotDir };
  reachedGoal: boolean;
  bumpedWall: boolean;
  firstDivergenceStep: number | null;
}

const DIR_ORDER: RobotDir[] = ['N', 'E', 'S', 'W'];
const DIR_DELTA: Record<RobotDir, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

export function turnRight(dir: RobotDir): RobotDir {
  return DIR_ORDER[(DIR_ORDER.indexOf(dir) + 1) % 4];
}

export function turnLeft(dir: RobotDir): RobotDir {
  return DIR_ORDER[(DIR_ORDER.indexOf(dir) + 3) % 4];
}

export function isCellBlocked(grid: RobotGridSpec, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return true;
  return grid.walls.some((w) => w.x === x && w.y === y);
}

export function simulateRobot(grid: RobotGridSpec, commands: RobotCommand[]): RobotRunResult {
  let x = grid.start.x;
  let y = grid.start.y;
  let dir = grid.start.dir;
  const steps: RobotStepRecord[] = [];
  let bumpedWall = false;
  let reachedGoal = x === grid.goal.x && y === grid.goal.y;
  let firstDivergenceStep: number | null = null;
  let stepNum = 0;

  const tryForward = (commandIndex: number, cmdLabel: RobotCommand) => {
    stepNum++;
    const nx = x + DIR_DELTA[dir].dx;
    const ny = y + DIR_DELTA[dir].dy;
    if (isCellBlocked(grid, nx, ny)) {
      bumpedWall = true;
      if (firstDivergenceStep === null) firstDivergenceStep = stepNum;
      steps.push({
        step: stepNum,
        commandIndex,
        command: cmdLabel,
        x,
        y,
        dir,
        status: 'bumped',
        note: `Blocked at (${nx}, ${ny})! Robot stayed at (${x}, ${y}) facing ${dir}.`,
      });
      return;
    }
    x = nx;
    y = ny;
    const atGoal = x === grid.goal.x && y === grid.goal.y;
    if (atGoal) reachedGoal = true;
    steps.push({
      step: stepNum,
      commandIndex,
      command: cmdLabel,
      x,
      y,
      dir,
      status: atGoal ? 'reached-goal' : 'ok',
      note: atGoal
        ? `Moved to (${x}, ${y}) — reached the beacon!`
        : `Moved forward to (${x}, ${y}) facing ${dir}.`,
    });
  };

  for (let i = 0; i < commands.length; i++) {
    const cmd = commands[i];
    if (cmd === 'FORWARD') {
      tryForward(i, cmd);
    } else if (cmd === 'REPEAT_2_FORWARD') {
      tryForward(i, cmd);
      tryForward(i, cmd);
    } else if (cmd === 'TURN_LEFT') {
      stepNum++;
      dir = turnLeft(dir);
      steps.push({
        step: stepNum,
        commandIndex: i,
        command: cmd,
        x,
        y,
        dir,
        status: reachedGoal ? 'reached-goal' : 'ok',
        note: `Turned left; now facing ${dir} at (${x}, ${y}).`,
      });
    } else if (cmd === 'TURN_RIGHT') {
      stepNum++;
      dir = turnRight(dir);
      steps.push({
        step: stepNum,
        commandIndex: i,
        command: cmd,
        x,
        y,
        dir,
        status: reachedGoal ? 'reached-goal' : 'ok',
        note: `Turned right; now facing ${dir} at (${x}, ${y}).`,
      });
    } else if (cmd === 'IF_WALL_TURN_RIGHT') {
      stepNum++;
      const nx = x + DIR_DELTA[dir].dx;
      const ny = y + DIR_DELTA[dir].dy;
      if (isCellBlocked(grid, nx, ny)) {
        dir = turnRight(dir);
        steps.push({
          step: stepNum,
          commandIndex: i,
          command: cmd,
          x,
          y,
          dir,
          status: 'ok',
          note: `Wall ahead at (${nx}, ${ny}) → turned right to face ${dir}.`,
        });
      } else {
        steps.push({
          step: stepNum,
          commandIndex: i,
          command: cmd,
          x,
          y,
          dir,
          status: 'ok',
          note: `Path ahead is clear → kept facing ${dir}.`,
        });
      }
    }
  }

  return {
    steps,
    finalState: { x, y, dir },
    reachedGoal,
    bumpedWall,
    firstDivergenceStep,
  };
}

// ============================================================================
// 2. Binary, ASCII & Boolean Logic Engine (Module 2)
// ============================================================================

export function bitsToUnsignedInt(bits: (0 | 1)[]): number {
  return bits.reduce<number>((acc, bit) => acc * 2 + bit, 0);
}

export function intToBits(value: number, width = 8): (0 | 1)[] {
  const clamped = Math.max(0, Math.min(Math.pow(2, width) - 1, Math.floor(value)));
  const out: (0 | 1)[] = [];
  for (let i = width - 1; i >= 0; i--) {
    out.push(((clamped >> i) & 1) as 0 | 1);
  }
  return out;
}

export function textToAsciiCodes(text: string): { char: string; code: number; binary: string }[] {
  return text.split('').map((char) => {
    const code = char.charCodeAt(0);
    return {
      char,
      code,
      binary: code.toString(2).padStart(8, '0'),
    };
  });
}

export function evaluateBooleanExpr(
  op: 'AND' | 'OR' | 'NOT_A' | 'A_AND_NOT_B' | 'XOR',
  a: boolean,
  b: boolean
): boolean {
  switch (op) {
    case 'AND':
      return a && b;
    case 'OR':
      return a || b;
    case 'NOT_A':
      return !a;
    case 'A_AND_NOT_B':
      return a && !b;
    case 'XOR':
      return a !== b;
  }
}

// ============================================================================
// 3. Data Structures & Graph/Tree Engines (Module 3)
// ============================================================================

export interface UndoState {
  currentText: string;
  undoStack: string[];
  redoStack: string[];
}

export function applyTextEdit(state: UndoState, nextText: string): UndoState {
  return {
    currentText: nextText,
    undoStack: [...state.undoStack, state.currentText],
    redoStack: [],
  };
}

export function performUndo(state: UndoState): UndoState {
  if (state.undoStack.length === 0) return state;
  const previous = state.undoStack[state.undoStack.length - 1];
  return {
    currentText: previous,
    undoStack: state.undoStack.slice(0, -1),
    redoStack: [...state.redoStack, state.currentText],
  };
}

export function performRedo(state: UndoState): UndoState {
  if (state.redoStack.length === 0) return state;
  const restored = state.redoStack[state.redoStack.length - 1];
  return {
    currentText: restored,
    undoStack: [...state.undoStack, state.currentText],
    redoStack: state.redoStack.slice(0, -1),
  };
}

export interface RequestQueueState {
  pending: string[];
  served: string[];
}

export function enqueueRequest(state: RequestQueueState, item: string): RequestQueueState {
  return {
    pending: [...state.pending, item],
    served: [...state.served],
  };
}

export function dequeueRequest(state: RequestQueueState): RequestQueueState {
  if (state.pending.length === 0) return state;
  const [first, ...rest] = state.pending;
  return {
    pending: rest,
    served: [...state.served, first],
  };
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  from: string;
  to: string;
}

export interface BfsTraceStep {
  step: number;
  current: string;
  queue: string[];
  visited: string[];
  note: string;
}

export interface BfsResult {
  found: boolean;
  path: string[];
  hops: number;
  steps: BfsTraceStep[];
}

export function runBfsShortestRoute(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startId: string,
  goalId: string
): BfsResult {
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    if (adj[e.from]) adj[e.from].push(e.to);
    if (adj[e.to]) adj[e.to].push(e.from);
  }

  const queue: string[] = [startId];
  const visited = new Set<string>([startId]);
  const parent: Record<string, string | null> = { [startId]: null };
  const steps: BfsTraceStep[] = [];
  let stepNum = 0;

  while (queue.length > 0) {
    const current = queue.shift()!;
    stepNum++;
    if (current === goalId) {
      const path: string[] = [];
      let cur: string | null = goalId;
      while (cur !== null) {
        path.unshift(cur);
        cur = parent[cur] ?? null;
      }
      steps.push({
        step: stepNum,
        current,
        queue: [...queue],
        visited: Array.from(visited),
        note: `Reached ${current}! Shortest route has ${path.length - 1} hop(s).`,
      });
      return { found: true, path, hops: path.length - 1, steps };
    }

    const added: string[] = [];
    for (const neighbor of adj[current] ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        parent[neighbor] = current;
        queue.push(neighbor);
        added.push(neighbor);
      }
    }
    steps.push({
      step: stepNum,
      current,
      queue: [...queue],
      visited: Array.from(visited),
      note:
        added.length > 0
          ? `Visited ${current}; queued unvisited neighbors: ${added.join(', ')}.`
          : `Visited ${current}; all neighbors were already seen.`,
    });
  }

  return { found: false, path: [], hops: -1, steps };
}

// ============================================================================
// 4. Model Lesson: 31 Big History Event Cards & Binary Search (CS4.2)
// ============================================================================

export interface BigHistoryCard {
  year: number;
  event: string;
}

/**
 * 31 distinct, strictly ascending historical & scientific milestones
 * spanning Big History's collective learning & STEM revolutions.
 */
export const BIG_HISTORY_31_CARDS: BigHistoryCard[] = [
  { year: 105, event: 'Papermaking documented in Han China' },
  { year: 820, event: 'Al-Khwarizmi writes foundational Algebra treatise' },
  { year: 1088, event: 'University of Bologna founded' },
  { year: 1202, event: 'Fibonacci publishes Liber Abaci' },
  { year: 1440, event: 'Gutenberg movable-type printing press' },
  { year: 1543, event: 'Copernicus publishes heliocentric model' },
  { year: 1609, event: 'Galileo turns telescope toward Jupiter’s moons' },
  { year: 1628, event: 'William Harvey maps blood circulation' },
  { year: 1665, event: 'Robert Hooke coins the term "cell"' },
  { year: 1687, event: 'Newton publishes Principia Mathematica' },
  { year: 1712, event: 'Newcomen builds first practical steam engine' },
  { year: 1769, event: 'James Watt patents separate-condenser steam engine' },
  { year: 1789, event: 'Lavoisier publishes conservation of mass' },
  { year: 1796, event: 'Jenner demonstrates smallpox vaccination' },
  { year: 1800, event: 'Alessandro Volta builds the first electric battery' },
  { year: 1820, event: 'Ørsted discovers electromagnetism' },
  { year: 1831, event: 'Faraday discovers electromagnetic induction' },
  { year: 1843, event: 'Ada Lovelace writes first published algorithm' },
  { year: 1859, event: 'Darwin publishes On the Origin of Species' },
  { year: 1869, event: 'Mendeleev arranges the Periodic Table' },
  { year: 1879, event: 'Practical incandescent electric lamp' },
  { year: 1895, event: 'Röntgen discovers X-rays' },
  { year: 1905, event: 'Einstein’s miracle year & special relativity' },
  { year: 1928, event: 'Fleming discovers penicillin' },
  { year: 1936, event: 'Alan Turing defines the universal Turing machine' },
  { year: 1947, event: 'First point-contact transistor built' },
  { year: 1953, event: 'Double-helix structure of DNA determined' },
  { year: 1969, event: 'ARPANET sends first host-to-host message' },
  { year: 1989, event: 'Tim Berners-Lee proposes the World Wide Web' },
  { year: 1990, event: 'Hubble Space Telescope launches into orbit' },
  { year: 2012, event: 'Higgs boson observed at CERN' },
];

export interface CardDiscardCheck {
  valid: boolean;
  correctSide: 'left' | 'right' | 'found';
  feedback: string;
}

/**
 * Evaluates a learner's decision after revealing card at `revealedIndex`
 * with year `revealedYear` while searching for `targetYear` in a sorted deck.
 */
export function evaluateCardDiscard(
  revealedYear: number,
  targetYear: number,
  chosenKeep: 'left' | 'right' | 'found'
): CardDiscardCheck {
  if (revealedYear === targetYear) {
    return {
      valid: chosenKeep === 'found',
      correctSide: 'found',
      feedback:
        chosenKeep === 'found'
          ? `Exact match! You found ${targetYear}.`
          : `Wait — look at the revealed card: it is already ${revealedYear}, which matches your target!`,
    };
  }
  const correctSide: 'left' | 'right' = targetYear < revealedYear ? 'left' : 'right';
  if (chosenKeep === correctSide) {
    return {
      valid: true,
      correctSide,
      feedback:
        correctSide === 'left'
          ? `Right call: ${targetYear} is earlier than ${revealedYear}, so every card to the right can be ruled out.`
          : `Right call: ${targetYear} is later than ${revealedYear}, so every card to the left can be ruled out.`,
    };
  }
  return {
    valid: false,
    correctSide,
    feedback:
      correctSide === 'left'
        ? `Look closely at the revealed year ${revealedYear}. Your target ${targetYear} is smaller (earlier) than ${revealedYear} — which direction in a chronological deck holds earlier years?`
        : `Look closely at the revealed year ${revealedYear}. Your target ${targetYear} is larger (later) than ${revealedYear} — which direction in a chronological deck holds later years?`,
  };
}

export interface BinarySearchCardStep {
  step: number;
  low: number;
  mid: number;
  high: number;
  midYear: number;
  remainingCount: number;
  decision: 'found' | 'go-left' | 'go-right' | 'not-found';
  pythonLine: number;
  /** True when running on an unsorted deck and the discarded side actually holds targetYear */
  discardedTargetInUnsortedDeck: boolean;
}

export function traceBinarySearchOnCards(
  cards: BigHistoryCard[],
  targetYear: number
): { foundIndex: number; steps: BinarySearchCardStep[]; actualTargetIndex: number } {
  const actualTargetIndex = cards.findIndex((c) => c.year === targetYear);
  let low = 0;
  let high = cards.length - 1;
  const steps: BinarySearchCardStep[] = [];
  let stepNum = 0;

  while (low <= high) {
    stepNum++;
    const mid = Math.floor((low + high) / 2);
    const midYear = cards[mid].year;
    const remainingCount = high - low + 1;

    if (midYear === targetYear) {
      steps.push({
        step: stepNum,
        low,
        mid,
        high,
        midYear,
        remainingCount,
        decision: 'found',
        pythonLine: 6,
        discardedTargetInUnsortedDeck: false,
      });
      return { foundIndex: mid, steps, actualTargetIndex };
    }

    if (midYear < targetYear) {
      const nextLow = mid + 1;
      const discardedTarget =
        actualTargetIndex !== -1 && actualTargetIndex >= low && actualTargetIndex <= mid;
      steps.push({
        step: stepNum,
        low,
        mid,
        high,
        midYear,
        remainingCount,
        decision: 'go-right',
        pythonLine: 8,
        discardedTargetInUnsortedDeck: discardedTarget,
      });
      low = nextLow;
    } else {
      const nextHigh = mid - 1;
      const discardedTarget =
        actualTargetIndex !== -1 && actualTargetIndex >= mid && actualTargetIndex <= high;
      steps.push({
        step: stepNum,
        low,
        mid,
        high,
        midYear,
        remainingCount,
        decision: 'go-left',
        pythonLine: 10,
        discardedTargetInUnsortedDeck: discardedTarget,
      });
      high = nextHigh;
    }
  }

  return { foundIndex: -1, steps, actualTargetIndex };
}

/**
 * Deterministic shuffle of the 31 Big History cards where targetYear (default 1947)
 * sits in the LEFT half even though the middle card is SMALLER than 1947, guaranteeing
 * a crystal-clear demonstration of exactly where binary search's reasoning breaks!
 */
export function getDeterministicShuffledCards(cards: BigHistoryCard[] = BIG_HISTORY_31_CARDS): BigHistoryCard[] {
  const copy = [...cards];
  // Deterministic permutation using LCG
  let seed = 4219;
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  // Ensure 1947 sits at index 4 (left side) and index 15 has a year < 1947 (e.g. 1687)
  // so binary search immediately looks at mid=15 (1687 < 1947), discards 0..15, and loses 1947 on step 1!
  const idx1947 = copy.findIndex((c) => c.year === 1947);
  if (idx1947 !== -1 && idx1947 !== 4) {
    [copy[4], copy[idx1947]] = [copy[idx1947], copy[4]];
  }
  const idx1687 = copy.findIndex((c) => c.year === 1687);
  if (idx1687 !== -1 && idx1687 !== 15) {
    [copy[15], copy[idx1687]] = [copy[idx1687], copy[15]];
  }
  return copy;
}

// ============================================================================
// 5. Algorithm Complexity & Sorting Instrumentation (Module 4)
// ============================================================================

export interface SortMetrics {
  algorithm: 'selection' | 'insertion' | 'merge';
  comparisons: number;
  moves: number;
  extraMemorySlots: number;
  sorted: number[];
}

export function measureSelectionSort(input: number[]): SortMetrics {
  const arr = [...input];
  let comparisons = 0;
  let moves = 0;
  for (let i = 0; i < arr.length; i++) {
    let minIdx = i;
    for (let j = i + 1; j < arr.length; j++) {
      comparisons++;
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      moves += 2;
    }
  }
  return { algorithm: 'selection', comparisons, moves, extraMemorySlots: 2, sorted: arr };
}

export function measureInsertionSort(input: number[]): SortMetrics {
  const arr = [...input];
  let comparisons = 0;
  let moves = 0;
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        moves++;
        j--;
      } else {
        break;
      }
    }
    arr[j + 1] = key;
    moves++;
  }
  return { algorithm: 'insertion', comparisons, moves, extraMemorySlots: 2, sorted: arr };
}

export function measureMergeSort(input: number[]): SortMetrics {
  let comparisons = 0;
  let moves = 0;

  function sort(arr: number[]): number[] {
    if (arr.length <= 1) return arr;
    const mid = Math.floor(arr.length / 2);
    const left = sort(arr.slice(0, mid));
    const right = sort(arr.slice(mid));
    const merged: number[] = [];
    let i = 0;
    let j = 0;
    while (i < left.length && j < right.length) {
      comparisons++;
      if (left[i] <= right[j]) {
        merged.push(left[i++]);
      } else {
        merged.push(right[j++]);
      }
      moves++;
    }
    while (i < left.length) {
      merged.push(left[i++]);
      moves++;
    }
    while (j < right.length) {
      merged.push(right[j++]);
      moves++;
    }
    return merged;
  }

  const sorted = sort([...input]);
  return {
    algorithm: 'merge',
    comparisons,
    moves,
    extraMemorySlots: input.length,
    sorted,
  };
}

export function complexityEstimate(n: number): {
  o1: number;
  ologn: number;
  on: number;
  onlogn: number;
  on2: number;
} {
  const safeN = Math.max(1, n);
  const log2n = Math.ceil(Math.log2(safeN));
  return {
    o1: 1,
    ologn: Math.max(1, log2n),
    on: safeN,
    onlogn: Math.max(1, safeN * Math.max(1, log2n)),
    on2: safeN * safeN,
  };
}

// ============================================================================
// 6. End-to-End Request Pipeline Tracer (Module 5)
// ============================================================================

export interface PipelineStageResult {
  stage: 'Request' | 'Validate' | 'Storage Query' | 'Format' | 'Response';
  status: 'ok' | 'error' | 'empty';
  summary: string;
  payload: string;
}

export interface StationDbRow {
  station: string;
  minute: number;
  temperature_c: number;
}

export const SAMPLE_DB_ROWS: StationDbRow[] = [
  { station: 'north-ridge', minute: 10, temperature_c: 12.4 },
  { station: 'north-ridge', minute: 11, temperature_c: 12.6 },
  { station: 'north-ridge', minute: 13, temperature_c: 13.1 },
  { station: 'north-ridge', minute: 14, temperature_c: 13.5 },
  { station: 'valley-floor', minute: 10, temperature_c: 15.2 },
  { station: 'valley-floor', minute: 11, temperature_c: 15.4 },
];

export function traceStationRequest(
  station: string,
  startMinute: number,
  endMinute: number,
  rows: StationDbRow[] = SAMPLE_DB_ROWS
): { httpStatus: number; stages: PipelineStageResult[] } {
  const cleanStation = station.trim().toLowerCase();
  const stages: PipelineStageResult[] = [
    {
      stage: 'Request',
      status: 'ok',
      summary: `Incoming query for station="${cleanStation || '(blank)'}" minutes [${startMinute}, ${endMinute}]`,
      payload: `GET /readings?station=${cleanStation}&start=${startMinute}&end=${endMinute}`,
    },
  ];

  if (!cleanStation) {
    stages.push({
      stage: 'Validate',
      status: 'error',
      summary: 'Rejected: station name is empty. Stop before touching the database.',
      payload: '400 Bad Request: "station" is required',
    });
    return { httpStatus: 400, stages };
  }

  if (startMinute > endMinute) {
    stages.push({
      stage: 'Validate',
      status: 'error',
      summary: `Rejected: start (${startMinute}) is after end (${endMinute}).`,
      payload: '400 Bad Request: start_minute must be <= end_minute',
    });
    return { httpStatus: 400, stages };
  }

  stages.push({
    stage: 'Validate',
    status: 'ok',
    summary: 'Inputs valid: non-empty station and valid minute interval.',
    payload: `{ station: "${cleanStation}", start: ${startMinute}, end: ${endMinute} }`,
  });

  const matched = rows
    .filter((r) => r.station === cleanStation && r.minute >= startMinute && r.minute <= endMinute)
    .sort((a, b) => a.minute - b.minute);

  if (matched.length === 0) {
    stages.push({
      stage: 'Storage Query',
      status: 'empty',
      summary: `Scanned ${rows.length} stored records; 0 rows matched "${cleanStation}" in [${startMinute}, ${endMinute}].`,
      payload: '[]',
    });
    stages.push({
      stage: 'Format',
      status: 'empty',
      summary: 'Avoided division by zero on average; formatted empty-result summary.',
      payload: '{ count: 0, average_c: null }',
    });
    stages.push({
      stage: 'Response',
      status: 'empty',
      summary: 'Returned 200 OK with explicit empty list (or 404 if station unknown).',
      payload: JSON.stringify({ station: cleanStation, count: 0, average_c: null }),
    });
    return { httpStatus: 200, stages };
  }

  const avg = Number(
    (matched.reduce((acc, r) => acc + r.temperature_c, 0) / matched.length).toFixed(2)
  );
  stages.push({
    stage: 'Storage Query',
    status: 'ok',
    summary: `Scanned ${rows.length} stored records; found ${matched.length} matching row(s).`,
    payload: JSON.stringify(matched.map((m) => ({ min: m.minute, c: m.temperature_c }))),
  });
  stages.push({
    stage: 'Format',
    status: 'ok',
    summary: `Computed summary statistics: count=${matched.length}, average=${avg}°C.`,
    payload: JSON.stringify({ count: matched.length, average_c: avg }),
  });
  stages.push({
    stage: 'Response',
    status: 'ok',
    summary: '200 OK JSON payload delivered back to the caller.',
    payload: JSON.stringify({ station: cleanStation, count: matched.length, average_c: avg }),
  });

  return { httpStatus: 200, stages };
}

// ============================================================================
// 7. Binary Search Trees, Binary Min-Heaps, DFS & Dijkstra (Subtopic CS6)
// ============================================================================

export interface BstVisualNode {
  key: number;
  x: number;
  y: number;
  leftKey: number | null;
  rightKey: number | null;
  depth: number;
}

export interface BstTraceStep {
  step: number;
  nodeKey: number;
  comparison: 'equal' | 'go-left' | 'go-right';
  note: string;
}

export interface BstSearchResult {
  nodes: BstVisualNode[];
  steps: BstTraceStep[];
  found: boolean;
  height: number;
}

interface InternalBstNode {
  key: number;
  left: InternalBstNode | null;
  right: InternalBstNode | null;
}

export function traceBstSearch(
  insertionOrder: number[],
  target: number,
  skewed = false
): BstSearchResult {
  let root: InternalBstNode | null = null;
  const insertKey = (node: InternalBstNode | null, key: number): InternalBstNode => {
    if (!node) return { key, left: null, right: null };
    if (key < node.key) node.left = insertKey(node.left, key);
    else if (key > node.key) node.right = insertKey(node.right, key);
    return node;
  };

  const keys = skewed ? [...insertionOrder].sort((a, b) => a - b) : insertionOrder;
  for (const k of keys) {
    root = insertKey(root, k);
  }

  const nodes: BstVisualNode[] = [];
  let maxDepth = 0;

  if (skewed) {
    let cur = root;
    let idx = 0;
    while (cur) {
      maxDepth = Math.max(maxDepth, idx);
      nodes.push({
        key: cur.key,
        x: 75 + idx * 62,
        y: 34 + idx * 24,
        leftKey: cur.left?.key ?? null,
        rightKey: cur.right?.key ?? null,
        depth: idx,
      });
      cur = cur.right;
      idx++;
    }
  } else {
    const layout = (
      node: InternalBstNode | null,
      depth: number,
      xMin: number,
      xMax: number
    ): void => {
      if (!node) return;
      maxDepth = Math.max(maxDepth, depth);
      const x = Math.round((xMin + xMax) / 2);
      const y = 34 + depth * 56;
      nodes.push({
        key: node.key,
        x,
        y,
        leftKey: node.left?.key ?? null,
        rightKey: node.right?.key ?? null,
        depth,
      });
      layout(node.left, depth + 1, xMin, x);
      layout(node.right, depth + 1, x, xMax);
    };
    layout(root, 0, 30, 490);
  }

  const steps: BstTraceStep[] = [];
  let cur = root;
  let stepNum = 0;
  let found = false;

  while (cur) {
    stepNum++;
    if (target === cur.key) {
      found = true;
      steps.push({
        step: stepNum,
        nodeKey: cur.key,
        comparison: 'equal',
        note: `Matched ${target} at node ${cur.key} after ${stepNum} comparison(s)!`,
      });
      break;
    }
    if (target < cur.key) {
      steps.push({
        step: stepNum,
        nodeKey: cur.key,
        comparison: 'go-left',
        note: `${target} < ${cur.key} → branch left (every key in the right subtree is > ${cur.key}).`,
      });
      cur = cur.left;
    } else {
      steps.push({
        step: stepNum,
        nodeKey: cur.key,
        comparison: 'go-right',
        note: `${target} > ${cur.key} → branch right (every key in the left subtree is < ${cur.key}).`,
      });
      cur = cur.right;
    }
  }

  return { nodes, steps, found, height: maxDepth };
}

export interface HeapOperationResult {
  heap: number[];
  swaps: [number, number][];
  extracted?: number;
  note: string;
}

export function insertMinHeap(currentHeap: number[], value: number): HeapOperationResult {
  const heap = [...currentHeap, value];
  const swaps: [number, number][] = [];
  let idx = heap.length - 1;

  while (idx > 0) {
    const parentIdx = Math.floor((idx - 1) / 2);
    if (heap[idx] < heap[parentIdx]) {
      swaps.push([idx, parentIdx]);
      [heap[idx], heap[parentIdx]] = [heap[parentIdx], heap[idx]];
      idx = parentIdx;
    } else {
      break;
    }
  }

  return {
    heap,
    swaps,
    note:
      swaps.length === 0
        ? `Inserted ${value} at index ${heap.length - 1}; parent is already ≤ ${value}, so 0 swaps needed.`
        : `Inserted ${value} and bubbled up ${swaps.length} level(s) to restore heap[parent] ≤ heap[child].`,
  };
}

export function extractMinHeap(currentHeap: number[]): HeapOperationResult {
  if (currentHeap.length === 0) {
    return { heap: [], swaps: [], note: 'Heap is already empty.' };
  }
  if (currentHeap.length === 1) {
    return {
      heap: [],
      swaps: [],
      extracted: currentHeap[0],
      note: `Extracted minimum ${currentHeap[0]}; heap is now empty.`,
    };
  }

  const extracted = currentHeap[0];
  const heap = [...currentHeap];
  heap[0] = heap.pop()!;
  const swaps: [number, number][] = [];
  let idx = 0;

  while (true) {
    const left = 2 * idx + 1;
    const right = 2 * idx + 2;
    let smallest = idx;

    if (left < heap.length && heap[left] < heap[smallest]) smallest = left;
    if (right < heap.length && heap[right] < heap[smallest]) smallest = right;

    if (smallest !== idx) {
      swaps.push([idx, smallest]);
      [heap[idx], heap[smallest]] = [heap[smallest], heap[idx]];
      idx = smallest;
    } else {
      break;
    }
  }

  return {
    heap,
    swaps,
    extracted,
    note: `Extracted urgent priority ${extracted} from index 0 and sifted last item down ${swaps.length} level(s).`,
  };
}

export interface DfsTraceStep {
  step: number;
  current: string;
  stack: string[];
  visited: string[];
  cycleEdge: [string, string] | null;
  note: string;
}

export interface DfsResult {
  order: string[];
  hasCycle: boolean;
  cycleEdges: [string, string][];
  steps: DfsTraceStep[];
}

export function runDfsTraversal(
  nodes: GraphNode[],
  edges: GraphEdge[],
  startId: string
): DfsResult {
  const adj: Record<string, string[]> = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    if (adj[e.from]) adj[e.from].push(e.to);
    if (adj[e.to]) adj[e.to].push(e.from);
  }

  const visited = new Set<string>();
  const parent: Record<string, string | null> = { [startId]: null };
  const stack: string[] = [startId];
  const order: string[] = [];
  const cycleEdges: [string, string][] = [];
  const steps: DfsTraceStep[] = [];
  let stepNum = 0;

  while (stack.length > 0) {
    const current = stack.pop()!;
    if (visited.has(current)) continue;
    visited.add(current);
    order.push(current);
    stepNum++;

    let detectedCycle: [string, string] | null = null;
    const neighbors = adj[current] ?? [];
    const pushed: string[] = [];

    for (let i = neighbors.length - 1; i >= 0; i--) {
      const nb = neighbors[i];
      if (!visited.has(nb)) {
        if (parent[nb] === undefined) parent[nb] = current;
        stack.push(nb);
        pushed.unshift(nb);
      } else if (nb !== parent[current]) {
        detectedCycle = [current, nb];
        const exists = cycleEdges.some(
          ([a, b]) => (a === current && b === nb) || (a === nb && b === current)
        );
        if (!exists) cycleEdges.push([current, nb]);
      }
    }

    steps.push({
      step: stepNum,
      current,
      stack: [...stack],
      visited: [...order],
      cycleEdge: detectedCycle,
      note: detectedCycle
        ? `Visited ${current}; spotted already-visited non-parent ${detectedCycle[1]} → cycle detected!`
        : pushed.length > 0
          ? `Dived into ${current}; pushed [${pushed.join(', ')}] onto LIFO stack.`
          : `Reached dead-end ${current}; backtracking via stack.`,
    });
  }

  return {
    order,
    hasCycle: cycleEdges.length > 0,
    cycleEdges,
    steps,
  };
}

export interface WeightedGraphEdge {
  from: string;
  to: string;
  weight: number;
}

export interface DijkstraTraceStep {
  step: number;
  settledNode: string;
  distances: Record<string, number>;
  settled: string[];
  relaxedNotes: string[];
  note: string;
}

export interface DijkstraResult {
  found: boolean;
  totalCost: number;
  path: string[];
  steps: DijkstraTraceStep[];
}

export function runDijkstraShortestPath(
  nodes: GraphNode[],
  edges: WeightedGraphEdge[],
  startId: string,
  goalId: string
): DijkstraResult {
  const adj: Record<string, { to: string; weight: number }[]> = {};
  for (const n of nodes) adj[n.id] = [];
  for (const e of edges) {
    if (adj[e.from]) adj[e.from].push({ to: e.to, weight: e.weight });
    if (adj[e.to]) adj[e.to].push({ to: e.from, weight: e.weight });
  }

  const dist: Record<string, number> = {};
  const parent: Record<string, string | null> = {};
  for (const n of nodes) {
    dist[n.id] = Infinity;
    parent[n.id] = null;
  }
  dist[startId] = 0;

  const settled = new Set<string>();
  const steps: DijkstraTraceStep[] = [];
  let stepNum = 0;

  while (settled.size < nodes.length) {
    let bestNode: string | null = null;
    let bestDist = Infinity;
    for (const n of nodes) {
      if (!settled.has(n.id) && dist[n.id] < bestDist) {
        bestDist = dist[n.id];
        bestNode = n.id;
      }
    }
    if (bestNode === null) break;

    settled.add(bestNode);
    stepNum++;
    const relaxedNotes: string[] = [];

    for (const edge of adj[bestNode] ?? []) {
      if (settled.has(edge.to)) continue;
      const candidate = dist[bestNode] + edge.weight;
      if (candidate < dist[edge.to]) {
        const prevText = dist[edge.to] === Infinity ? '∞' : String(dist[edge.to]);
        dist[edge.to] = candidate;
        parent[edge.to] = bestNode;
        relaxedNotes.push(`${edge.to}: ${prevText} → ${candidate}`);
      }
    }

    steps.push({
      step: stepNum,
      settledNode: bestNode,
      distances: { ...dist },
      settled: Array.from(settled),
      relaxedNotes,
      note:
        bestNode === goalId
          ? `Settled ${goalId} at guaranteed minimum cost ${dist[goalId]} min!`
          : relaxedNotes.length > 0
            ? `Settled ${bestNode} (cost ${dist[bestNode]}); relaxed ${relaxedNotes.join(', ')}.`
            : `Settled ${bestNode} (cost ${dist[bestNode]}); no shorter neighbor routes found.`,
    });

    if (bestNode === goalId) break;
  }

  if (dist[goalId] === Infinity) {
    return { found: false, totalCost: Infinity, path: [], steps };
  }

  const path: string[] = [];
  let cur: string | null = goalId;
  while (cur !== null) {
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }

  return {
    found: true,
    totalCost: dist[goalId],
    path,
    steps,
  };
}

// ============================================================================
// 8. Algorithm Paradigms & Theory of Computation (Subtopic CS7)
// ============================================================================

export interface CoinChangeComparison {
  amount: number;
  coins: number[];
  greedyCoins: number[];
  dpCoins: number[];
  dpTable: number[];
  greedyOptimal: boolean;
}

export function compareGreedyVsDpCoins(coins: number[], amount: number): CoinChangeComparison {
  const sortedDesc = [...coins].sort((a, b) => b - a);
  const greedyCoins: number[] = [];
  let rem = amount;
  for (const c of sortedDesc) {
    while (c > 0 && rem >= c) {
      greedyCoins.push(c);
      rem -= c;
    }
  }

  const dp = new Array<number>(amount + 1).fill(Infinity);
  const choice = new Array<number>(amount + 1).fill(-1);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const c of coins) {
      if (c <= a && dp[a - c] + 1 < dp[a]) {
        dp[a] = dp[a - c] + 1;
        choice[a] = c;
      }
    }
  }

  const dpCoins: number[] = [];
  if (dp[amount] !== Infinity) {
    let cur = amount;
    while (cur > 0 && choice[cur] !== -1) {
      dpCoins.push(choice[cur]);
      cur -= choice[cur];
    }
  }

  return {
    amount,
    coins: [...coins].sort((a, b) => a - b),
    greedyCoins,
    dpCoins,
    dpTable: dp.map((v) => (v === Infinity ? -1 : v)),
    greedyOptimal: rem === 0 && greedyCoins.length === dpCoins.length,
  };
}

export interface FibMemoMetrics {
  n: number;
  value: number;
  naiveCalls: number;
  memoizedCalls: number;
  table: number[];
}

export function measureFibMemoization(n: number): FibMemoMetrics {
  const clamped = Math.max(0, Math.min(35, Math.floor(n)));
  const table = new Array<number>(clamped + 1).fill(0);
  const calls = new Array<number>(clamped + 1).fill(0);

  if (clamped >= 1) table[1] = 1;
  calls[0] = 1;
  if (clamped >= 1) calls[1] = 1;

  for (let i = 2; i <= clamped; i++) {
    table[i] = table[i - 1] + table[i - 2];
    calls[i] = 1 + calls[i - 1] + calls[i - 2];
  }

  const memoizedCalls = clamped <= 1 ? 1 : 2 * clamped - 1;
  return {
    n: clamped,
    value: table[clamped],
    naiveCalls: calls[clamped],
    memoizedCalls,
    table,
  };
}

export type FsmMachineId = 'even-ones' | 'turnstile';

export interface FsmTraceStep {
  index: number;
  symbol: string;
  fromState: string;
  toState: string;
  note: string;
}

export interface FsmTraceResult {
  machineId: FsmMachineId;
  startState: string;
  finalState: string;
  accepted: boolean;
  steps: FsmTraceStep[];
}

export function traceFiniteStateMachine(
  machineId: FsmMachineId,
  inputs: string[]
): FsmTraceResult {
  const steps: FsmTraceStep[] = [];

  if (machineId === 'turnstile') {
    let state: 'Locked' | 'Unlocked' = 'Locked';
    for (let idx = 0; idx < inputs.length; idx++) {
      const sym = inputs[idx];
      const fromState = state;
      if (sym === 'COIN') {
        state = 'Unlocked';
        steps.push({
          index: idx,
          symbol: sym,
          fromState,
          toState: state,
          note:
            fromState === 'Locked'
              ? 'COIN inserted → latch releases to Unlocked.'
              : 'Extra COIN while already Unlocked → stays Unlocked.',
        });
      } else {
        state = 'Locked';
        steps.push({
          index: idx,
          symbol: sym,
          fromState,
          toState: state,
          note:
            fromState === 'Unlocked'
              ? 'PUSH → rider passes through and gate re-locks.'
              : 'PUSH against Locked arm → stays Locked!',
        });
      }
    }

    return {
      machineId,
      startState: 'Locked',
      finalState: state,
      accepted: state === 'Unlocked',
      steps,
    };
  }

  // Default: 'even-ones' binary parity DFA
  let state: 'EVEN_1s' | 'ODD_1s' = 'EVEN_1s';
  for (let idx = 0; idx < inputs.length; idx++) {
    const sym = inputs[idx];
    const fromState = state;
    if (sym === '1') {
      state = state === 'EVEN_1s' ? 'ODD_1s' : 'EVEN_1s';
      steps.push({
        index: idx,
        symbol: sym,
        fromState,
        toState: state,
        note: `Read '1' → parity flips from ${fromState} to ${state}.`,
      });
    } else {
      steps.push({
        index: idx,
        symbol: sym,
        fromState,
        toState: state,
        note: `Read '0' → count of 1s unchanged; stays in ${state}.`,
      });
    }
  }

  return {
    machineId: 'even-ones',
    startState: 'EVEN_1s',
    finalState: state,
    accepted: state === 'EVEN_1s',
    steps,
  };
}

