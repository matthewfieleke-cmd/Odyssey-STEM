import React, { useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import type { CsGraphTreeConfig } from '../../../types/curriculum';
import {
  extractMinHeap,
  insertMinHeap,
  runBfsShortestRoute,
  runDfsTraversal,
  runDijkstraShortestPath,
  traceBstSearch,
  type GraphEdge,
  type GraphNode,
  type WeightedGraphEdge,
} from '../../../engine/csSimulations';
import { useSequentialStepper } from '../../../hooks/useSequentialStepper';

interface Props {
  config: CsGraphTreeConfig;
  accentColor: string;
}

const NETWORK_NODES: GraphNode[] = [
  { id: 'HQ', label: 'HQ', x: 60, y: 105 },
  { id: 'Ridge', label: 'Ridge', x: 185, y: 42 },
  { id: 'Valley', label: 'Valley', x: 185, y: 168 },
  { id: 'Relay', label: 'Relay', x: 325, y: 42 },
  { id: 'River', label: 'River', x: 325, y: 168 },
  { id: 'Summit', label: 'Summit', x: 455, y: 105 },
];

const NETWORK_EDGES: GraphEdge[] = [
  { from: 'HQ', to: 'Ridge' },
  { from: 'HQ', to: 'Valley' },
  { from: 'Ridge', to: 'Relay' },
  { from: 'Valley', to: 'River' },
  { from: 'Valley', to: 'Relay' },
  { from: 'Relay', to: 'Summit' },
  { from: 'River', to: 'Summit' },
];

// Notice HQ -> Ridge -> Summit is 2 hops (14 + 15 = 29 min), while HQ -> Valley -> Relay -> Summit is 3 hops (3 + 4 + 5 = 12 min)!
const WEIGHTED_EDGES: WeightedGraphEdge[] = [
  { from: 'HQ', to: 'Ridge', weight: 14 },
  { from: 'HQ', to: 'Valley', weight: 3 },
  { from: 'Ridge', to: 'Relay', weight: 12 },
  { from: 'Valley', to: 'Relay', weight: 4 },
  { from: 'Valley', to: 'River', weight: 9 },
  { from: 'Relay', to: 'Summit', weight: 5 },
  { from: 'River', to: 'Summit', weight: 8 },
];

interface FolderNode {
  name: string;
  sizeKb?: number;
  children?: FolderNode[];
}

const SAMPLE_TREE: FolderNode = {
  name: 'odyssey_station/',
  children: [
    {
      name: 'logs/',
      children: [
        { name: 'day1.csv', sizeKb: 12 },
        { name: 'day2.csv', sizeKb: 18 },
      ],
    },
    {
      name: 'alerts/',
      children: [{ name: 'frost.txt', sizeKb: 4 }],
    },
    { name: 'README.md', sizeKb: 2 },
  ],
};

function computeFolderTotal(node: FolderNode): number {
  if (node.sizeKb !== undefined) return node.sizeKb;
  return (node.children ?? []).reduce((acc, c) => acc + computeFolderTotal(c), 0);
}

const BALANCED_BST_KEYS = [40, 20, 60, 10, 30, 50, 70];
const SKEWED_BST_KEYS = [10, 20, 30, 40, 50, 60, 70];

export const CsGraphTreeWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [goalNode, setGoalNode] = useState<string>(config.goalNode ?? 'Summit');
  const [bfsStep, setBfsStep] = useState<number>(1);
  const [dfsStep, setDfsStep] = useState<number>(1);
  const [dijkstraStep, setDijkstraStep] = useState<number>(1);
  const [selectedFolder, setSelectedFolder] = useState<string>('odyssey_station/');

  // BST state
  const [bstSkewed, setBstSkewed] = useState<boolean>(false);
  const [bstTarget, setBstTarget] = useState<number>(config.initialTarget ?? 50);
  const [bstStep, setBstStep] = useState<number>(1);

  // Min-heap state
  const [heap, setHeap] = useState<number[]>([2, 5, 4, 9, 8]);
  const [heapNote, setHeapNote] = useState<string>(
    'Root heap[0] = 2 is always the highest-urgency patient (minimum number) in O(1) time.'
  );

  const startNode = config.startNode ?? 'HQ';

  const bfsResult = useMemo(
    () => runBfsShortestRoute(NETWORK_NODES, NETWORK_EDGES, startNode, goalNode),
    [startNode, goalNode]
  );

  const dfsResult = useMemo(
    () => runDfsTraversal(NETWORK_NODES, NETWORK_EDGES, startNode),
    [startNode]
  );

  const dijkstraResult = useMemo(
    () => runDijkstraShortestPath(NETWORK_NODES, WEIGHTED_EDGES, startNode, goalNode),
    [startNode, goalNode]
  );

  const bstResult = useMemo(
    () =>
      traceBstSearch(
        bstSkewed ? SKEWED_BST_KEYS : BALANCED_BST_KEYS,
        bstTarget,
        bstSkewed
      ),
    [bstSkewed, bstTarget]
  );

  const bstStepper = useSequentialStepper({
    step: bstStep,
    setStep: setBstStep,
    minStep: 1,
    targetStep: bstResult.steps.length,
    intervalMs: 440,
  });

  const dfsStepper = useSequentialStepper({
    step: dfsStep,
    setStep: setDfsStep,
    minStep: 1,
    targetStep: dfsResult.steps.length,
    intervalMs: 460,
  });

  const dijkstraStepper = useSequentialStepper({
    step: dijkstraStep,
    setStep: setDijkstraStep,
    minStep: 1,
    targetStep: dijkstraResult.steps.length,
    intervalMs: 480,
  });

  const bfsStepper = useSequentialStepper({
    step: bfsStep,
    setStep: setBfsStep,
    minStep: 1,
    targetStep: bfsResult.steps.length,
    intervalMs: 460,
  });

  // 1. Folder Tree Hierarchy
  if (config.mode === 'tree-folders') {
    const findNode = (node: FolderNode, target: string): FolderNode | null => {
      if (node.name === target) return node;
      for (const c of node.children ?? []) {
        const hit = findNode(c, target);
        if (hit) return hit;
      }
      return null;
    };

    const currentNode = findNode(SAMPLE_TREE, selectedFolder) ?? SAMPLE_TREE;
    const totalKb = computeFolderTotal(currentNode);

    const renderBranch = (node: FolderNode, depth: number) => {
      const isSelected = node.name === selectedFolder;
      return (
        <div key={node.name} style={{ marginLeft: depth * 18 }} className="mt-1.5">
          <button
            type="button"
            onClick={() => setSelectedFolder(node.name)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs whitespace-nowrap transition-colors ${
              isSelected
                ? 'border-teal-600 bg-teal-600 font-bold text-white'
                : 'border-[#DDDAD0] bg-white text-zinc-800 hover:border-zinc-400 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            <span>{node.children ? '▸' : '•'}</span>
            <span>{node.name}</span>
            {node.sizeKb !== undefined && <span className="opacity-75">({node.sizeKb} KB)</span>}
          </button>
          {node.children?.map((c) => renderBranch(c, depth + 1))}
        </div>
      );
    };

    return (
      <section
        data-testid="cs-tree-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Tree Hierarchy · Recursive Subtree Size
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Every Subtree Obeys the Exact Same Base &amp; Recursive Rule
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
          {renderBranch(SAMPLE_TREE, 0)}
          <div className="mt-4 border-t border-[#E6E4DD] pt-3 font-mono text-xs tabular-nums text-zinc-700 dark:border-[#242B37] dark:text-zinc-300">
            total_size(<strong style={{ color: accentColor }}>"{currentNode.name}"</strong>) ={' '}
            <strong>{totalKb} KB</strong>{' '}
            {currentNode.children
              ? '(recursive case: sum of child subtrees)'
              : '(base case: single leaf file)'}
          </div>
        </div>
      </section>
    );
  }

  // 2. Binary Search Tree (Balanced vs. Skewed)
  if (config.mode === 'bst-search') {
    const activeIdx = Math.min(Math.max(bstStep - 1, 0), Math.max(0, bstResult.steps.length - 1));
    const activeStep = bstResult.steps[activeIdx];
    const visitedKeys = new Set(bstResult.steps.slice(0, activeIdx + 1).map((s) => s.nodeKey));
    const nodeByKey = new Map(bstResult.nodes.map((n) => [n.key, n]));
    const isDone = bstStep >= bstResult.steps.length;

    return (
      <section
        data-testid="cs-bst-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Binary Search Tree · Left &lt; Node &lt; Right
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Compare Balanced O(log n) Shape vs. Sorted-Insert Skewed O(n) Chain
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                bstStepper.stop();
                setBstSkewed(false);
                setBstStep(1);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                !bstSkewed
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Balanced (height 2)
            </button>
            <button
              type="button"
              onClick={() => {
                bstStepper.stop();
                setBstSkewed(true);
                setBstStep(1);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                bstSkewed
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Skewed (height 6)
            </button>
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Search target:</span>
          {[30, 50, 70, 65].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                bstStepper.stop();
                setBstTarget(t);
                setBstStep(1);
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                bstTarget === t
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {t === 65 ? '65 (absent)' : String(t)}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 520 195" className="h-44 w-full" role="img" aria-label="Binary search tree">
            {bstResult.nodes.map((node) => {
              const children = [node.leftKey, node.rightKey]
                .filter((k): k is number => k !== null)
                .map((k) => nodeByKey.get(k))
                .filter((n): n is NonNullable<typeof n> => Boolean(n));
              return children.map((child) => (
                <line
                  key={`${node.key}-${child.key}`}
                  x1={node.x}
                  y1={node.y}
                  x2={child.x}
                  y2={child.y}
                  stroke={visitedKeys.has(node.key) && visitedKeys.has(child.key) ? accentColor : '#94A3B8'}
                  strokeWidth={visitedKeys.has(child.key) ? 3 : 1.75}
                />
              ));
            })}
            {bstResult.nodes.map((node) => {
              const isCurrent = activeStep?.nodeKey === node.key;
              const isVisited = visitedKeys.has(node.key);
              return (
                <g key={node.key}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={18}
                    fill={isCurrent ? accentColor : isVisited ? '#CCFBF1' : '#FFFFFF'}
                    stroke={isCurrent ? accentColor : '#64748B'}
                    strokeWidth={isCurrent ? 3 : 1.75}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className="font-mono text-[11px] font-bold tabular-nums"
                    fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                  >
                    {node.key}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 text-xs dark:border-[#242B37]">
            <div className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
              height = {bstResult.height} · comparisons so far: {Math.min(bstStep, bstResult.steps.length)} / {bstResult.steps.length}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  bstStepper.stop();
                  setBstStep(1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                data-testid="bst-step-btn"
                disabled={isDone}
                onClick={() => {
                  bstStepper.stop();
                  setBstStep((s) => Math.min(s + 1, bstResult.steps.length));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step Search ({bstStep}/{bstResult.steps.length})
              </button>
              <button
                type="button"
                data-testid="bst-run-btn"
                onClick={() => bstStepper.toggleRun()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-92"
              >
                {bstStepper.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {bstStepper.isPlaying ? 'Pause' : 'Run Search'}
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
            {activeStep?.note}{' '}
            {isDone && !bstResult.found && (
              <strong className="font-mono">Reached empty branch → {bstTarget} is absent.</strong>
            )}
          </p>
        </div>
      </section>
    );
  }

  // 3. Binary Min-Heap Priority Queue
  if (config.mode === 'min-heap') {
    const coords = heap.map((val, idx) => {
      const depth = Math.floor(Math.log2(idx + 1));
      const posInLevel = idx - (Math.pow(2, depth) - 1);
      const levelCount = Math.pow(2, depth);
      const x = Math.round(((posInLevel + 0.5) / levelCount) * 480 + 20);
      const y = 34 + depth * 56;
      return { idx, val, x, y };
    });

    return (
      <section
        data-testid="cs-min-heap-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Emergency Triage Priority Queue · Array-Backed Min-Heap
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Parent ≤ Children Keeps the Minimum at Index 0 Without Full Sorting
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setHeap([2, 5, 4, 9, 8]);
              setHeapNote('Reset heap to [2, 5, 4, 9, 8].');
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {[1, 3, 6].map((prio) => (
            <button
              key={prio}
              type="button"
              disabled={heap.length >= 7}
              onClick={() => {
                const res = insertMinHeap(heap, prio);
                setHeap(res.heap);
                setHeapNote(res.note);
              }}
              className="rounded-lg border border-[#DDDAD0] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-xs font-semibold tabular-nums text-zinc-800 whitespace-nowrap shrink-0 hover:border-zinc-400 disabled:opacity-45 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-200"
            >
              + Insert Priority {prio}
            </button>
          ))}
          <button
            type="button"
            data-testid="heap-extract-btn"
            disabled={heap.length === 0}
            onClick={() => {
              const res = extractMinHeap(heap);
              setHeap(res.heap);
              setHeapNote(res.note);
            }}
            style={heap.length > 0 ? { backgroundColor: accentColor } : undefined}
            className="rounded-lg bg-zinc-300 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 disabled:opacity-45 dark:bg-zinc-700"
          >
            Extract Min (Serve Next)
          </button>
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 520 165" className="h-36 w-full" role="img" aria-label="Binary min-heap tree">
            {coords.map((node) => {
              if (node.idx === 0) return null;
              const parent = coords[Math.floor((node.idx - 1) / 2)];
              return (
                <line
                  key={`edge-${node.idx}`}
                  x1={parent.x}
                  y1={parent.y}
                  x2={node.x}
                  y2={node.y}
                  stroke="#94A3B8"
                  strokeWidth={2}
                />
              );
            })}
            {coords.map((node) => {
              const isRoot = node.idx === 0;
              return (
                <g key={node.idx}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={19}
                    fill={isRoot ? accentColor : '#FFFFFF'}
                    stroke={isRoot ? accentColor : '#64748B'}
                    strokeWidth={isRoot ? 3 : 1.75}
                  />
                  <text
                    x={node.x}
                    y={node.y + 4}
                    textAnchor="middle"
                    className="font-mono text-xs font-bold tabular-nums"
                    fill={isRoot ? '#FFFFFF' : '#0F172A'}
                  >
                    {node.val}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 border-t border-[#E6E4DD] pt-2.5 font-mono text-xs tabular-nums text-zinc-700 dark:border-[#242B37] dark:text-zinc-300">
            Contiguous array: [{heap.map((v, i) => `${i}:${v}`).join(', ')}]
          </div>
          <p className="mt-1.5 text-xs text-zinc-700 dark:text-zinc-300">{heapNote}</p>
        </div>
      </section>
    );
  }

  // 4. Graph Depth-First Search & Cycle Detection
  if (config.mode === 'graph-dfs') {
    const activeTrace =
      dfsResult.steps[Math.min(Math.max(dfsStep - 1, 0), dfsResult.steps.length - 1)];
    const visitedSet = new Set(activeTrace?.visited ?? [startNode]);
    const isDone = dfsStep >= dfsResult.steps.length;

    const isCycleEdge = (a: string, b: string) => {
      if (!activeTrace?.cycleEdge) return false;
      const [u, v] = activeTrace.cycleEdge;
      return (u === a && v === b) || (u === b && v === a);
    };

    return (
      <section
        data-testid="cs-graph-dfs-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Depth-First Search · LIFO Stack &amp; Cycle Detection
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Plunge Deep Along One Corridor Before Backtracking
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 520 210" className="h-44 w-full" role="img" aria-label="DFS graph">
            {NETWORK_EDGES.map((e, i) => {
              const u = NETWORK_NODES.find((n) => n.id === e.from)!;
              const v = NETWORK_NODES.find((n) => n.id === e.to)!;
              const cyc = isCycleEdge(u.id, v.id);
              return (
                <line
                  key={i}
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke={cyc ? '#DC2626' : '#94A3B8'}
                  strokeWidth={cyc ? 4 : 2}
                  strokeDasharray={cyc ? '6 3' : undefined}
                />
              );
            })}
            {NETWORK_NODES.map((n) => {
              const isCurrent = activeTrace?.current === n.id;
              const isVisited = visitedSet.has(n.id);
              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={24}
                    fill={isCurrent ? accentColor : isVisited ? '#CCFBF1' : '#FFFFFF'}
                    stroke={isCurrent ? accentColor : '#64748B'}
                    strokeWidth={isCurrent ? 3 : 1.75}
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    className="font-mono text-[11px] font-bold"
                    fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 text-xs dark:border-[#242B37]">
            <div className="font-mono text-zinc-700 dark:text-zinc-300">
              LIFO stack: [{activeTrace?.stack.join(', ') ?? ''}] · visited: {activeTrace?.visited.join(' → ')}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  dfsStepper.stop();
                  setDfsStep(1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                data-testid="dfs-step-btn"
                disabled={isDone}
                onClick={() => {
                  dfsStepper.stop();
                  setDfsStep((s) => Math.min(s + 1, dfsResult.steps.length));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <StepForward className="h-3.5 w-3.5" />
                Step Dive ({dfsStep}/{dfsResult.steps.length})
              </button>
              <button
                type="button"
                data-testid="dfs-run-btn"
                onClick={() => dfsStepper.toggleRun()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-92"
              >
                {dfsStepper.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {dfsStepper.isPlaying ? 'Pause' : 'Run Dive'}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">{activeTrace?.note}</p>
        </div>
      </section>
    );
  }

  // 5. Weighted Shortest Path — Dijkstra's Algorithm
  if (config.mode === 'dijkstra') {
    const activeTrace =
      dijkstraResult.steps[
        Math.min(Math.max(dijkstraStep - 1, 0), dijkstraResult.steps.length - 1)
      ];
    const settledSet = new Set(activeTrace?.settled ?? []);
    const isDone = dijkstraStep >= dijkstraResult.steps.length;

    const isEdgeOnOptimal = (a: string, b: string) => {
      if (!isDone || !dijkstraResult.found) return false;
      for (let i = 0; i < dijkstraResult.path.length - 1; i++) {
        const u = dijkstraResult.path[i];
        const v = dijkstraResult.path[i + 1];
        if ((u === a && v === b) || (u === b && v === a)) return true;
      }
      return false;
    };

    return (
      <section
        data-testid="cs-dijkstra-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold" style={{ color: accentColor }}>
              Weighted Navigation · Priority-Queue Dijkstra Relaxation
            </div>
            <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              Minimum Travel Time Beats Fewest Hops ({startNode} → {goalNode})
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {(['Relay', 'River', 'Summit'] as const).map((target) => (
              <button
                key={target}
                type="button"
                onClick={() => {
                  dijkstraStepper.stop();
                  setGoalNode(target);
                  setDijkstraStep(1);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  goalNode === target
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
                }`}
              >
                Goal: {target}
              </button>
            ))}
          </div>
        </div>

        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 520 215" className="h-44 w-full" role="img" aria-label="Weighted road network">
            {WEIGHTED_EDGES.map((e, i) => {
              const u = NETWORK_NODES.find((n) => n.id === e.from)!;
              const v = NETWORK_NODES.find((n) => n.id === e.to)!;
              const onOpt = isEdgeOnOptimal(u.id, v.id);
              const mx = (u.x + v.x) / 2;
              const my = (u.y + v.y) / 2 - 6;
              return (
                <g key={i}>
                  <line
                    x1={u.x}
                    y1={u.y}
                    x2={v.x}
                    y2={v.y}
                    stroke={onOpt ? accentColor : '#94A3B8'}
                    strokeWidth={onOpt ? 4 : 2}
                  />
                  <text
                    x={mx}
                    y={my}
                    textAnchor="middle"
                    className="font-mono text-[10px] font-bold tabular-nums"
                    fill={onOpt ? accentColor : '#475569'}
                  >
                    {e.weight}m
                  </text>
                </g>
              );
            })}
            {NETWORK_NODES.map((n) => {
              const isCurrent = activeTrace?.settledNode === n.id;
              const isSettled = settledSet.has(n.id);
              const d = activeTrace?.distances[n.id];
              const dLabel = d === undefined || d === Infinity ? '∞' : `${d}m`;
              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={25}
                    fill={isCurrent ? accentColor : isSettled ? '#CCFBF1' : '#FFFFFF'}
                    stroke={n.id === goalNode ? '#059669' : isCurrent ? accentColor : '#64748B'}
                    strokeWidth={n.id === goalNode || isCurrent ? 3 : 1.75}
                  />
                  <text
                    x={n.x}
                    y={n.y - 2}
                    textAnchor="middle"
                    className="font-mono text-[10.5px] font-bold"
                    fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                  >
                    {n.label}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 11}
                    textAnchor="middle"
                    className="font-mono text-[9.5px] tabular-nums"
                    fill={isCurrent ? '#E6FFFA' : '#334155'}
                  >
                    {dLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 text-xs dark:border-[#242B37]">
            <div className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
              settled: [{activeTrace?.settled.join(', ') ?? ''}]
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  dijkstraStepper.stop();
                  setDijkstraStep(1);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                data-testid="dijkstra-step-btn"
                disabled={isDone}
                onClick={() => {
                  dijkstraStepper.stop();
                  setDijkstraStep((s) => Math.min(s + 1, dijkstraResult.steps.length));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <StepForward className="h-3.5 w-3.5" />
                Relax Next ({dijkstraStep}/{dijkstraResult.steps.length})
              </button>
              <button
                type="button"
                data-testid="dijkstra-run-btn"
                onClick={() => dijkstraStepper.toggleRun()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-92"
              >
                {dijkstraStepper.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {dijkstraStepper.isPlaying ? 'Pause' : 'Run Dijkstra'}
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
            {activeTrace?.note}{' '}
            {isDone && dijkstraResult.found && (
              <strong className="font-mono tabular-nums">
                Fastest path: {dijkstraResult.path.join(' → ')} ({dijkstraResult.totalCost} min)
              </strong>
            )}
          </p>
        </div>
      </section>
    );
  }

  // 6. Default: Graph BFS Shortest-Route Lab
  const activeTrace =
    bfsResult.steps[Math.min(Math.max(bfsStep - 1, 0), bfsResult.steps.length - 1)];
  const visitedSet = new Set(activeTrace?.visited ?? [startNode]);
  const isDone = bfsStep >= bfsResult.steps.length;

  const isEdgeOnPath = (a: string, b: string) => {
    if (!isDone || !bfsResult.found) return false;
    for (let i = 0; i < bfsResult.path.length - 1; i++) {
      const u = bfsResult.path[i];
      const v = bfsResult.path[i + 1];
      if ((u === a && v === b) || (u === b && v === a)) return true;
    }
    return false;
  };

  return (
    <section
      data-testid="cs-graph-bfs-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Network Route Finder · Queue-Powered BFS
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Find the Fewest-Hop Route from {startNode} to {goalNode}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {(['Relay', 'River', 'Summit'] as const).map((target) => (
            <button
              key={target}
              type="button"
              onClick={() => {
                bfsStepper.stop();
                setGoalNode(target);
                setBfsStep(1);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                goalNode === target
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Goal: {target}
            </button>
          ))}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg viewBox="0 0 520 210" className="h-44 w-full" role="img" aria-label="Station network graph">
          {NETWORK_EDGES.map((e, i) => {
            const u = NETWORK_NODES.find((n) => n.id === e.from)!;
            const v = NETWORK_NODES.find((n) => n.id === e.to)!;
            const onPath = isEdgeOnPath(u.id, v.id);
            return (
              <line
                key={i}
                x1={u.x}
                y1={u.y}
                x2={v.x}
                y2={v.y}
                stroke={onPath ? accentColor : '#94A3B8'}
                strokeWidth={onPath ? 4 : 2}
                strokeOpacity={onPath ? 1 : 0.65}
              />
            );
          })}
          {NETWORK_NODES.map((n) => {
            const isCurrent = activeTrace?.current === n.id;
            const isVisited = visitedSet.has(n.id);
            const isGoal = n.id === goalNode;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={24}
                  fill={isCurrent ? accentColor : isVisited ? '#CCFBF1' : '#FFFFFF'}
                  stroke={isGoal ? '#059669' : isCurrent ? accentColor : '#64748B'}
                  strokeWidth={isGoal || isCurrent ? 3 : 1.75}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="font-mono text-[11px] font-bold"
                  fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 text-xs dark:border-[#242B37]">
          <div className="font-mono text-zinc-700 dark:text-zinc-300">
            queue: [{activeTrace?.queue.join(', ') ?? ''}]
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                bfsStepper.stop();
                setBfsStep(1);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              data-testid="bfs-step-btn"
              disabled={isDone}
              onClick={() => {
                bfsStepper.stop();
                setBfsStep((s) => Math.min(s + 1, bfsResult.steps.length));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 whitespace-nowrap shrink-0 hover:bg-zinc-50 disabled:opacity-45 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
            >
              <StepForward className="h-3.5 w-3.5" />
              Next Wave ({bfsStep}/{bfsResult.steps.length})
            </button>
            <button
              type="button"
              data-testid="bfs-run-btn"
              onClick={() => bfsStepper.toggleRun()}
              style={{ backgroundColor: accentColor }}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-92"
            >
              {bfsStepper.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {bfsStepper.isPlaying ? 'Pause' : 'Run BFS'}
            </button>
          </div>
        </div>

        <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
          {activeTrace?.note}{' '}
          {isDone && bfsResult.found && (
            <strong className="font-mono">
              Route: {bfsResult.path.join(' → ')}
            </strong>
          )}
        </p>
      </div>
    </section>
  );
};
