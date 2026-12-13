import React, { useState } from 'react';
import { Plus, Redo2, RotateCcw, Undo2 } from 'lucide-react';
import type { CsDataStructureConfig } from '../../../types/curriculum';
import {
  applyTextEdit,
  dequeueRequest,
  enqueueRequest,
  performRedo,
  performUndo,
  type RequestQueueState,
  type UndoState,
} from '../../../engine/csSimulations';

interface Props {
  config: CsDataStructureConfig;
  accentColor: string;
}

export const CsDataStructureWidget: React.FC<Props> = ({ config, accentColor }) => {
  // Stack Undo state
  const [undoState, setUndoState] = useState<UndoState>({
    currentText: 'Odyssey Lab',
    undoStack: ['Odyssey'],
    redoStack: [],
  });
  const [draftEdit, setDraftEdit] = useState('Odyssey Lab v2');

  // Queue state
  const [queueState, setQueueState] = useState<RequestQueueState>({
    pending: config.initialItems ?? ['Req #101 (Temp)', 'Req #102 (Wind)', 'Req #103 (Solar)'],
    served: [],
  });
  const [nextReqNum, setNextReqNum] = useState(104);

  // List / Set / Dict state
  const [items, setItems] = useState<string[]>(
    config.initialItems ?? ['carbon', 'oxygen', 'carbon', 'iron', 'oxygen']
  );
  const [newItem, setNewItem] = useState('silicon');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  if (config.mode === 'stack-undo') {
    return (
      <section
        data-testid="cs-stack-undo-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Stack Lab (LIFO) · Build an Undo Button
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Last-In, First-Out Edit History
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Current Document
            </div>
            <div
              data-testid="undo-current-text"
              className="rounded-lg border border-[#DDDAD0] bg-white px-3 py-2.5 font-mono text-sm font-bold text-zinc-900 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-50"
            >
              "{undoState.currentText}"
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label="New document text"
                value={draftEdit}
                onChange={(e) => setDraftEdit(e.target.value)}
                className="flex-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
              />
              <button
                type="button"
                onClick={() => {
                  if (!draftEdit.trim()) return;
                  setUndoState((s) => applyTextEdit(s, draftEdit.trim()));
                  setDraftEdit(`Draft #${undoState.undoStack.length + 2}`);
                }}
                style={{ backgroundColor: accentColor }}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
              >
                Save Edit
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                data-testid="stack-undo-btn"
                disabled={undoState.undoStack.length === 0}
                onClick={() => setUndoState((s) => performUndo(s))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo (pop)
              </button>
              <button
                type="button"
                data-testid="stack-redo-btn"
                disabled={undoState.redoStack.length === 0}
                onClick={() => setUndoState((s) => performRedo(s))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <Redo2 className="h-3.5 w-3.5" />
                Redo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                undo_stack (top first)
              </div>
              <div className="mt-2 space-y-1.5">
                {undoState.undoStack.length === 0 ? (
                  <div className="text-xs text-zinc-400">[] empty</div>
                ) : (
                  [...undoState.undoStack].reverse().map((entry, idx) => (
                    <div
                      key={idx}
                      className={`rounded-md border px-2 py-1 font-mono text-[11px] ${
                        idx === 0
                          ? 'border-teal-500/50 bg-teal-50 font-bold text-teal-900 dark:bg-teal-950/40 dark:text-teal-200'
                          : 'border-[#E6E4DD] bg-white text-zinc-700 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
                      }`}
                    >
                      {idx === 0 ? 'TOP → ' : ''}"{entry}"
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
              <div className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                redo_stack
              </div>
              <div className="mt-2 space-y-1.5">
                {undoState.redoStack.length === 0 ? (
                  <div className="text-xs text-zinc-400">[] empty</div>
                ) : (
                  [...undoState.redoStack].reverse().map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-md border border-[#E6E4DD] bg-white px-2 py-1 font-mono text-[11px] text-zinc-700 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300"
                    >
                      "{entry}"
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (config.mode === 'queue-requests') {
    return (
      <section
        data-testid="cs-queue-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Queue Lab (FIFO) · Managing a Line of Requests
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          First-In, First-Out Request Dispatcher
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setQueueState((q) => enqueueRequest(q, `Req #${nextReqNum}`));
              setNextReqNum((n) => n + 1);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Enqueue Req #{nextReqNum} (back)
          </button>
          <button
            type="button"
            data-testid="queue-serve-btn"
            disabled={queueState.pending.length === 0}
            onClick={() => setQueueState((q) => dequeueRequest(q))}
            style={queueState.pending.length > 0 ? { backgroundColor: accentColor } : undefined}
            className="rounded-xl bg-zinc-300 px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-45 dark:bg-zinc-700"
          >
            Serve Next (front)
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Waiting Line (FRONT → BACK)
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {queueState.pending.length === 0 ? (
                <span className="text-xs text-zinc-400">Queue empty</span>
              ) : (
                queueState.pending.map((req, idx) => (
                  <span
                    key={`${req}-${idx}`}
                    className={`rounded-lg border px-2.5 py-1 font-mono text-xs ${
                      idx === 0
                        ? 'border-teal-600 bg-teal-600 font-bold text-white'
                        : 'border-[#DDDAD0] bg-white text-zinc-700 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-300'
                    }`}
                  >
                    {idx === 0 ? 'NEXT: ' : ''}
                    {req}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              Served in Order
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {queueState.served.length === 0 ? (
                <span className="text-xs text-zinc-400">None served yet</span>
              ) : (
                queueState.served.map((req, idx) => (
                  <span
                    key={`${req}-${idx}`}
                    className="rounded-lg border border-emerald-600/30 bg-emerald-50 px-2.5 py-1 font-mono text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"
                  >
                    {idx + 1}. {req}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // List / Set / Dict Comparison Lab
  const uniqueSet = Array.from(new Set(items));
  const counts: Record<string, number> = {};
  for (const it of items) counts[it] = (counts[it] ?? 0) + 1;

  return (
    <section
      data-testid="cs-collection-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            {config.mode === 'list'
              ? 'List & Indexing Lab'
              : config.mode === 'set'
                ? 'Set Deduplication Lab'
                : 'Dictionary Key → Value Lab'}
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            {config.mode === 'list'
              ? 'Inspect 0-Based Positions & Negative Indices'
              : config.mode === 'set'
                ? 'Watch Duplicates Collapse into Unique Members'
                : 'Map Every Key Directly to Its Count'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() =>
            setItems(config.initialItems ?? ['carbon', 'oxygen', 'carbon', 'iron', 'oxygen'])
          }
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          type="text"
          aria-label="Add item to collection"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          className="rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs text-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        />
        <button
          type="button"
          onClick={() => {
            if (!newItem.trim()) return;
            setItems((prev) => [...prev, newItem.trim().toLowerCase()]);
          }}
          style={{ backgroundColor: accentColor }}
          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
        >
          Append Item
        </button>
      </div>

      {config.mode === 'list' && (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
              <button
                key={`${item}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`rounded-xl border px-3 py-2 font-mono text-xs transition-colors ${
                  selectedIndex === idx
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-800 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-200'
                }`}
              >
                <div className="text-[10px] opacity-80">
                  [{idx}] / [{idx - items.length}]
                </div>
                <div className="font-bold">'{item}'</div>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2 font-mono text-xs text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
            len(items) = {items.length} · valid indices: 0 to {Math.max(0, items.length - 1)} ·
            items[{selectedIndex}] = '{items[selectedIndex] ?? ''}'
          </div>
        </div>
      )}

      {config.mode === 'set' && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 font-mono text-xs dark:border-[#242B37] dark:bg-[#0E1117]">
            <div className="font-semibold text-zinc-500">list ({items.length} entries)</div>
            <div className="mt-1.5 text-zinc-800 dark:text-zinc-200">
              [{items.map((x) => `'${x}'`).join(', ')}]
            </div>
          </div>
          <div className="rounded-xl border border-teal-500/35 bg-teal-50/60 p-3 font-mono text-xs dark:bg-teal-950/25">
            <div className="font-semibold text-teal-800 dark:text-teal-300">
              set ({uniqueSet.length} unique)
            </div>
            <div className="mt-1.5 text-teal-950 dark:text-teal-100">
              {`{${uniqueSet.map((x) => `'${x}'`).join(', ')}}`}
            </div>
          </div>
        </div>
      )}

      {config.mode === 'dict' && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {Object.entries(counts).map(([k, count]) => (
            <div
              key={k}
              className="flex items-center justify-between rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              <span className="font-bold text-zinc-900 dark:text-zinc-100">counts['{k}']</span>
              <span style={{ color: accentColor }} className="font-bold">
                {count}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
