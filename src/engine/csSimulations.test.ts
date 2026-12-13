import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIG_HISTORY_31_CARDS,
  applyTextEdit,
  bitsToUnsignedInt,
  compareGreedyVsDpCoins,
  complexityEstimate,
  dequeueRequest,
  enqueueRequest,
  evaluateBooleanExpr,
  evaluateCardDiscard,
  extractMinHeap,
  getDeterministicShuffledCards,
  insertMinHeap,
  intToBits,
  measureFibMemoization,
  measureInsertionSort,
  measureMergeSort,
  measureSelectionSort,
  performRedo,
  performUndo,
  runBfsShortestRoute,
  runDfsTraversal,
  runDijkstraShortestPath,
  simulateRobot,
  textToAsciiCodes,
  traceBinarySearchOnCards,
  traceBstSearch,
  traceFiniteStateMachine,
  traceStationRequest,
} from './csSimulations';
import { CS_COURSE_BY_ID, CS_COURSE_LESSONS, CS_COURSE_MODULES } from '../data/csCourse';

test('simulateRobot executes literal commands and reports first divergence on wall bumps', () => {
  const grid = {
    width: 4,
    height: 3,
    start: { x: 0, y: 2, dir: 'E' as const },
    goal: { x: 2, y: 1 },
    walls: [{ x: 1, y: 2 }],
  };

  const bumped = simulateRobot(grid, ['FORWARD', 'TURN_LEFT', 'FORWARD']);
  assert.equal(bumped.bumpedWall, true);
  assert.equal(bumped.firstDivergenceStep, 1);
  assert.equal(bumped.reachedGoal, false);

  const ok = simulateRobot(grid, ['TURN_LEFT', 'FORWARD', 'TURN_RIGHT', 'REPEAT_2_FORWARD']);
  assert.equal(ok.bumpedWall, false);
  assert.equal(ok.reachedGoal, true);
  assert.deepEqual(ok.finalState, { x: 2, y: 1, dir: 'E' });
});

test('binary, ASCII, and Boolean logic helpers behave deterministically', () => {
  assert.equal(bitsToUnsignedInt([0, 0, 1, 0, 1, 0, 1, 0]), 42);
  assert.deepEqual(intToBits(42, 8), [0, 0, 1, 0, 1, 0, 1, 0]);
  const ascii = textToAsciiCodes('Hi');
  assert.equal(ascii[0].code, 72);
  assert.equal(ascii[1].code, 105);
  assert.equal(evaluateBooleanExpr('AND', true, false), false);
  assert.equal(evaluateBooleanExpr('OR', false, true), true);
  assert.equal(evaluateBooleanExpr('XOR', true, true), false);
  assert.equal(evaluateBooleanExpr('A_AND_NOT_B', true, false), true);
});

test('Undo stack clears redo history on a new edit and FIFO queue preserves order', () => {
  let u = { currentText: 'v0', undoStack: [] as string[], redoStack: [] as string[] };
  u = applyTextEdit(u, 'v1');
  u = applyTextEdit(u, 'v2');
  u = performUndo(u);
  assert.equal(u.currentText, 'v1');
  assert.deepEqual(u.redoStack, ['v2']);
  u = performRedo(u);
  assert.equal(u.currentText, 'v2');
  u = performUndo(u);
  u = applyTextEdit(u, 'v1-branch');
  assert.deepEqual(u.redoStack, []);

  let q = { pending: [] as string[], served: [] as string[] };
  q = enqueueRequest(q, 'REQ-1');
  q = enqueueRequest(q, 'REQ-2');
  q = dequeueRequest(q);
  assert.deepEqual(q.served, ['REQ-1']);
  assert.deepEqual(q.pending, ['REQ-2']);
});

test('runBfsShortestRoute guarantees minimum-hop path', () => {
  const nodes = [
    { id: 'A', label: 'A', x: 0, y: 0 },
    { id: 'B', label: 'B', x: 1, y: 0 },
    { id: 'C', label: 'C', x: 2, y: 0 },
    { id: 'D', label: 'D', x: 1, y: 1 },
  ];
  const edges = [
    { from: 'A', to: 'B' },
    { from: 'B', to: 'C' },
    { from: 'A', to: 'D' },
    { from: 'D', to: 'C' },
  ];
  const res = runBfsShortestRoute(nodes, edges, 'A', 'C');
  assert.equal(res.found, true);
  assert.equal(res.hops, 2);
  assert.equal(res.path[0], 'A');
  assert.equal(res.path[res.path.length - 1], 'C');
});

test('University CS6–CS7 simulations: BST balance, Binary Min-Heap, DFS cycles, Dijkstra weighted shortest path, Greedy vs DP, Memoization & DFA', () => {
  // 1. Balanced BST (height 2 -> 3 checks for 70) vs Skewed BST (height 6 -> 7 checks for 70)
  const keys = [40, 20, 60, 10, 30, 50, 70];
  const bal = traceBstSearch(keys, 70, false);
  const skew = traceBstSearch(keys, 70, true);
  assert.equal(bal.found, true);
  assert.equal(bal.steps.length, 3);
  assert.equal(bal.height, 2);
  assert.equal(skew.found, true);
  assert.equal(skew.steps.length, 7);
  assert.equal(skew.height, 6);

  // 2. Binary Min-Heap insert bubble-up & extract-min sift-down
  const inserted = insertMinHeap([2, 5, 4, 9, 8], 1);
  assert.deepEqual(inserted.heap, [1, 5, 2, 9, 8, 4]);
  const extracted = extractMinHeap(inserted.heap);
  assert.equal(extracted.extracted, 1);
  assert.equal(extracted.heap[0], 2);

  // 3. DFS traversal detects cycles on graphs with loops
  const dfsNodes = [
    { id: 'HQ', label: 'HQ', x: 0, y: 0 },
    { id: 'Ridge', label: 'Ridge', x: 1, y: 0 },
    { id: 'Valley', label: 'Valley', x: 0, y: 1 },
    { id: 'Relay', label: 'Relay', x: 1, y: 1 },
  ];
  const dfsEdges = [
    { from: 'HQ', to: 'Ridge' },
    { from: 'Ridge', to: 'Relay' },
    { from: 'Relay', to: 'Valley' },
    { from: 'Valley', to: 'HQ' },
  ];
  const dfs = runDfsTraversal(dfsNodes, dfsEdges, 'HQ');
  assert.equal(dfs.order[0], 'HQ');
  assert.equal(dfs.order.length, 4);
  assert.equal(dfs.hasCycle, true);

  // 4. Dijkstra weighted shortest path beats fewer-hop high-weight trap
  const wEdges = [
    { from: 'HQ', to: 'Relay', weight: 15 },
    { from: 'HQ', to: 'Ridge', weight: 4 },
    { from: 'Ridge', to: 'Valley', weight: 3 },
    { from: 'Valley', to: 'Relay', weight: 2 },
  ];
  const dijkstra = runDijkstraShortestPath(dfsNodes, wEdges, 'HQ', 'Relay');
  assert.equal(dijkstra.totalCost, 9);
  assert.deepEqual(dijkstra.path, ['HQ', 'Ridge', 'Valley', 'Relay']);

  // 5. Greedy coin trap [1, 3, 4] at target 6 vs US canonical [1, 5, 10, 25]
  const trap6 = compareGreedyVsDpCoins([1, 3, 4], 6);
  assert.equal(trap6.greedyOptimal, false);
  assert.equal(trap6.greedyCoins.length, 3);
  assert.equal(trap6.dpCoins.length, 2);
  const us30 = compareGreedyVsDpCoins([1, 5, 10, 25], 30);
  assert.equal(us30.greedyOptimal, true);
  assert.equal(us30.greedyCoins.length, 2);

  // 6. Memoization tames fib(20) from 21,891 naive calls to 39 calls
  const fib20 = measureFibMemoization(20);
  assert.equal(fib20.value, 6765);
  assert.equal(fib20.naiveCalls, 21891);
  assert.equal(fib20.memoizedCalls, 39);

  // 7. Finite State Machine (Even-1s Parity DFA)
  const oddOnes = traceFiniteStateMachine('even-ones', '101001'.split(''));
  const evenOnes = traceFiniteStateMachine('even-ones', '110110'.split(''));
  assert.equal(oddOnes.accepted, false);
  assert.equal(evenOnes.accepted, true);
});

test('Model Lesson CS5.2 (cs-c-4-2): 31 Big History cards are strictly ascending, binary search finds every card in <= 5 reveals, and shuffled deck breaks', () => {
  assert.equal(BIG_HISTORY_31_CARDS.length, 31);
  for (let i = 1; i < BIG_HISTORY_31_CARDS.length; i++) {
    assert.ok(
      BIG_HISTORY_31_CARDS[i].year > BIG_HISTORY_31_CARDS[i - 1].year,
      `Card ${i} must be strictly greater than card ${i - 1}`
    );
  }

  for (let idx = 0; idx < BIG_HISTORY_31_CARDS.length; idx++) {
    const target = BIG_HISTORY_31_CARDS[idx].year;
    const trace = traceBinarySearchOnCards(BIG_HISTORY_31_CARDS, target);
    assert.equal(trace.foundIndex, idx);
    assert.ok(trace.steps.length <= 5, `Year ${target} took ${trace.steps.length} steps`);
  }

  const wrongCheck = evaluateCardDiscard(1820, 1947, 'left');
  assert.equal(wrongCheck.valid, false);
  assert.equal(wrongCheck.correctSide, 'right');
  assert.match(wrongCheck.feedback, /1820/);
  assert.match(wrongCheck.feedback, /1947/);

  const rightCheck = evaluateCardDiscard(1820, 1947, 'right');
  assert.equal(rightCheck.valid, true);

  const shuffled = getDeterministicShuffledCards();
  const broken = traceBinarySearchOnCards(shuffled, 1947);
  assert.equal(broken.foundIndex, -1);
  assert.equal(broken.actualTargetIndex, 4);
  assert.equal(broken.steps[0].discardedTargetInUnsortedDeck, true);
});

test('Sorting instrumentation and complexity estimates produce sorted arrays and accurate metrics', () => {
  const data = [19, 4, 12, 1, 9, 25, 3, 14];
  const expected = [1, 3, 4, 9, 12, 14, 19, 25];

  const sel = measureSelectionSort(data);
  const ins = measureInsertionSort(data);
  const mrg = measureMergeSort(data);

  assert.deepEqual(sel.sorted, expected);
  assert.deepEqual(ins.sorted, expected);
  assert.deepEqual(mrg.sorted, expected);
  assert.ok(mrg.extraMemorySlots >= data.length);
  assert.ok(sel.extraMemorySlots < mrg.extraMemorySlots);

  const c1024 = complexityEstimate(1024);
  assert.equal(c1024.o1, 1);
  assert.equal(c1024.ologn, 10);
  assert.equal(c1024.on, 1024);
  assert.equal(c1024.on2, 1024 * 1024);
});

test('traceStationRequest validates invalid inputs and computes summaries cleanly', () => {
  const badBlank = traceStationRequest('   ', 10, 14);
  assert.equal(badBlank.httpStatus, 400);

  const badWindow = traceStationRequest('north-ridge', 20, 10);
  assert.equal(badWindow.httpStatus, 400);

  const ok = traceStationRequest('north-ridge', 10, 14);
  assert.equal(ok.httpStatus, 200);
  assert.equal(ok.stages.length, 5);
  assert.equal(ok.stages[4].status, 'ok');

  const empty = traceStationRequest('north-ridge', 50, 60);
  assert.equal(empty.httpStatus, 200);
  assert.equal(empty.stages[4].status, 'empty');
});

test('56-lesson CS1–CS8 curriculum has 8 symmetric 7-lesson modules, unique IDs, immediate interactive widgets, and an acyclic prerequisite DAG', () => {
  assert.equal(CS_COURSE_MODULES.length, 8);
  assert.equal(CS_COURSE_LESSONS.length, 56);
  for (const mod of CS_COURSE_MODULES) {
    assert.equal(mod.lessons.length, 7, `Module ${mod.id} must have 7 lessons (6–8 room cap)`);
  }

  const seenIds = new Set<string>();
  const seenCodes = new Set<string>();
  const indexById = new Map<string, number>();

  CS_COURSE_LESSONS.forEach((lesson, idx) => {
    assert.ok(!seenIds.has(lesson.id), `Duplicate lesson id: ${lesson.id}`);
    assert.ok(lesson.courseCode && !seenCodes.has(lesson.courseCode), `Duplicate courseCode: ${lesson.courseCode}`);
    seenIds.add(lesson.id);
    seenCodes.add(lesson.courseCode!);
    indexById.set(lesson.id, idx);

    assert.equal(lesson.subjectId, 'cs');
    assert.ok(lesson.centralQuestion && lesson.centralQuestion.length > 10, `${lesson.courseCode} missing centralQuestion`);
    assert.ok(lesson.interactionSummary && lesson.interactionSummary.length > 10, `${lesson.courseCode} missing interactionSummary`);
    assert.ok(lesson.observableOutcome && lesson.observableOutcome.length > 10, `${lesson.courseCode} missing observableOutcome`);
    assert.ok(lesson.steps.length >= 4 && lesson.steps.length <= 5, `${lesson.courseCode} should have 4–5 steps`);
  });

  // Verify every prerequisite points to an earlier CS course lesson (strictly acyclic DAG)
  for (const lesson of CS_COURSE_LESSONS) {
    const myIdx = indexById.get(lesson.id)!;
    for (const pid of lesson.prerequisiteIds ?? []) {
      assert.ok(CS_COURSE_BY_ID[pid], `${lesson.courseCode} references missing prerequisite ${pid}`);
      const prereqIdx = indexById.get(pid)!;
      assert.ok(
        prereqIdx < myIdx,
        `${lesson.courseCode} (${myIdx}) depends on ${pid} (${prereqIdx}) which is not earlier in the sequence`
      );
    }
  }

  // Model Lesson CS5.2 ('cs-c-4-2'), merged labs ('exp-cs-caesar-cipher', 'cs-binary-search'), and Capstone CS8.7 ('cs-c-5-9') exist with dedicated widgets
  const model = CS_COURSE_BY_ID['cs-c-4-2'];
  assert.ok(model);
  assert.equal(model.steps[0].widget?.type, 'cs-bighistory-search');

  const caesar = CS_COURSE_BY_ID['exp-cs-caesar-cipher'];
  assert.ok(caesar);
  assert.equal(caesar.steps[1].widget?.type, 'caesar-cipher');

  const binSearch = CS_COURSE_BY_ID['cs-binary-search'];
  assert.ok(binSearch);
  assert.equal(binSearch.steps[1].widget?.type, 'algorithm-trace');

  const capstone = CS_COURSE_BY_ID['cs-c-5-9'];
  assert.ok(capstone);
  assert.equal(capstone.steps[0].widget?.type, 'cs-field-station');
});

test('all cs-code-stepper lessons parse and execute cleanly in pythonRunner', async () => {
  const { runPython } = await import('./pythonRunner');
  let checked = 0;
  for (const lesson of CS_COURSE_LESSONS) {
    for (const step of lesson.steps) {
      if (step.widget?.type === 'cs-code-stepper') {
        checked++;
        const res = runPython(step.widget.code, { maxSteps: 2000 });
        assert.equal(
          res.ok,
          true,
          `${lesson.courseCode} (${step.id}) failed pythonRunner: line ${res.error?.lineNumber}: ${res.error?.message}`
        );
      }
    }
  }
  assert.ok(checked >= 15, `Expected >= 15 code-stepper widgets across CS3/CS4/CS6/CS7/CS8, found ${checked}`);
});
