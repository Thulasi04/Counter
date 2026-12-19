import { useEffect, useState } from 'react';
import { Check, Pencil, RotateCcw, Trash2, X, Target } from 'lucide-react';
import type { Counter } from '@/types';
import { COUNTER_COLORS } from '@/store';

interface Props {
  counter: Counter;
  step: number;
  allowNegative: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
  onDelete: () => void;
  onRename: (name: string) => void;
  onTarget: (target: number | null) => void;
  onColor: (color: string) => void;
}

export default function CounterCard({
  counter,
  step,
  allowNegative,
  onIncrement,
  onDecrement,
  onReset,
  onDelete,
  onRename,
  onTarget,
  onColor,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(counter.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showTarget, setShowTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(counter.target?.toString() ?? '');
  const [pulse, setPulse] = useState(false);
  const [justReached, setJustReached] = useState(false);

  useEffect(() => setDraft(counter.name), [counter.name]);

  const reached = counter.target != null && counter.count >= counter.target;
  const progress =
    counter.target != null && counter.target > 0
      ? Math.min(100, Math.max(0, (counter.count / counter.target) * 100))
      : null;

  const bump = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 160);
  };

  const handleIncrement = () => {
    bump();
    const prev = counter.count;
    onIncrement();
    if (counter.target != null && prev < counter.target && prev + step >= counter.target) {
      setJustReached(true);
      setTimeout(() => setJustReached(false), 2500);
    }
  };

  const commitRename = () => {
    const name = draft.trim();
    if (name) onRename(name);
    else setDraft(counter.name);
    setEditing(false);
  };

  const commitTarget = () => {
    const n = parseInt(targetDraft, 10);
    onTarget(targetDraft.trim() === '' || Number.isNaN(n) ? null : n);
    setShowTarget(false);
  };

  return (
    <div
      className="group relative min-w-0 rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-neutral-800 dark:bg-black"
      style={{ borderTop: `4px solid ${counter.color}` }}
    >
      {justReached && (
        <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 animate-bounce whitespace-nowrap rounded-full border border-emerald-500 bg-black px-2 py-1 text-[10px] sm:px-3 sm:text-xs font-semibold text-emerald-400 shadow-lg">
          <Check className="mr-1 inline h-3 w-3" /> Target reached!
        </div>
      )}

      <div className="p-2.5 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-1 sm:flex-nowrap sm:gap-2">
          {editing ? (
            <div className="flex w-full min-w-0 items-center gap-1 sm:w-auto sm:flex-1">
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitRename();
                  if (e.key === 'Escape') {
                    setDraft(counter.name);
                    setEditing(false);
                  }
                }}
                maxLength={40}
                className="w-full min-w-0 rounded-lg border border-sky-300 bg-white px-2 py-1 text-base font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-sky-300 dark:border-neutral-600 dark:bg-neutral-950 dark:text-white"
              />
              <button
                onClick={commitRename}
                aria-label="Save name"
                className="rounded-lg p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/40"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setDraft(counter.name);
                  setEditing(false);
                }}
                aria-label="Cancel rename"
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="flex w-full min-w-0 items-center gap-1 rounded-lg px-1 py-0.5 text-left text-sm sm:w-auto sm:flex-1 sm:gap-1.5 sm:text-base font-semibold text-neutral-800 transition-colors hover:text-sky-600 dark:text-neutral-100 dark:hover:text-white"
              title="Rename counter"
            >
              <span className="truncate">{counter.name}</span>
              <Pencil className="h-3.5 w-3.5 shrink-0 opacity-60 transition-opacity sm:opacity-0 sm:group-hover:opacity-60" />
            </button>
          )}

          <div className="ml-auto flex shrink-0 items-center gap-0.5">
            <button
              onClick={() => setShowTarget((v) => !v)}
              aria-label="Set target"
              className={`rounded-lg p-1.5 transition-colors ${
                counter.target != null
                  ? 'text-amber-500'
                  : 'text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
              title="Set target"
            >
              <Target className="h-4 w-4" />
            </button>
            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={onDelete}
                  className="rounded-lg border border-red-700 bg-red-950 px-2 py-1 text-xs font-semibold text-red-200 hover:bg-red-900"
                >
                  Delete
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  aria-label="Cancel delete"
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                aria-label="Delete counter"
                className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {showTarget && (
          <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-neutral-50 p-2 dark:bg-neutral-950">
            <input
              autoFocus
              type="number"
              inputMode="numeric"
              value={targetDraft}
              placeholder="Target"
              onChange={(e) => setTargetDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTarget();
                if (e.key === 'Escape') setShowTarget(false);
              }}
              className="min-w-0 flex-1 rounded-lg border border-neutral-300 sm:w-20 sm:flex-none bg-white px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-sky-300 dark:border-neutral-600 dark:bg-neutral-950 dark:text-white"
            />
            <button
              onClick={commitTarget}
              aria-label="Save target"
              className="rounded-lg p-1.5 text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/40"
            >
              <Check className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          onClick={handleIncrement}
          className="mt-3 w-full select-none py-2 text-center"
          title={`Click to add ${step}`}
        >
          <span
            className={`block bg-gradient-to-b from-white to-neutral-200 break-all bg-clip-text text-4xl font-bold sm:text-6xl tabular-nums text-transparent transition-transform ${
              pulse ? 'scale-110' : 'scale-100'
            }`}
            style={{ transition: 'transform 0.15s' }}
          >
            {counter.count}
          </span>
        </button>

        {progress != null && (
          <div className="mt-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%`, backgroundColor: reached ? '#10b981' : counter.color }}
              />
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-x-1 text-[10px] sm:text-[11px] text-neutral-500 dark:text-neutral-400">
              <span>{Math.round(progress)}%</span>
              <span>
                target {counter.target}
                {reached && <Check className="ml-1 inline h-3 w-3 text-emerald-500" />}
              </span>
            </div>
          </div>
        )}

        <div className="mt-3 grid grid-cols-3 gap-1 sm:gap-2">
          <button
            onClick={() => {
              bump();
              onDecrement();
            }}
            disabled={!allowNegative && counter.count - step < 0}
            aria-label="Decrement"
            className="flex items-center justify-center rounded-xl border border-neutral-800 bg-neutral-100 py-2.5 text-lg font-bold text-neutral-700 transition-all hover:bg-neutral-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-950 dark:text-neutral-200 dark:hover:bg-neutral-700"
          >
            −
          </button>
          <button
            onClick={() => {
              bump();
              onReset();
            }}
            aria-label="Reset counter"
            className="flex items-center justify-center rounded-xl border border-neutral-800 bg-neutral-100 py-2.5 text-neutral-500 transition-all hover:bg-neutral-200 active:scale-95 dark:bg-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-700"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={handleIncrement}
            aria-label="Increment"
            className="flex items-center justify-center rounded-xl border bg-neutral-950 py-2.5 text-lg font-bold text-white transition-all hover:bg-neutral-800 active:scale-95"
            style={{ borderColor: counter.color }}
          >
            +
          </button>
        </div>

        <div className="mt-3 grid grid-cols-6 justify-items-center gap-y-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-1.5">
          {COUNTER_COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onColor(c)}
              aria-label={`Color ${c}`}
              className={`h-3.5 w-3.5 rounded-full transition-transform sm:h-4 sm:w-4 hover:scale-125 ${
                counter.color === c ? 'ring-2 ring-offset-2 ring-neutral-400 dark:ring-offset-black' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
