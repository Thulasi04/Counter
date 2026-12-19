import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, History, Plus, RotateCcw, Settings2, Sigma, Undo2, Moon, Sun, BarChart3 } from 'lucide-react';
import CounterCard from '@/components/CounterCard';
import AnalyticsPanel from '@/components/AnalyticsPanel';
import SettingsPanel from '@/components/SettingsPanel';
import { buildCsv, useStore } from '@/store';
import { buzz, playBeep, setKeepAwake } from '@/effects';
import type { Counter } from '@/types';

const MAX_COUNTERS = 24;

export default function App() {
  const counters = useStore((s) => s.counters);
  const settings = useStore((s) => s.settings);
  const history = useStore((s) => s.history);
  const past = useStore((s) => s.past);
  const addCounter = useStore((s) => s.addCounter);
  const increment = useStore((s) => s.increment);
  const decrement = useStore((s) => s.decrement);
  const resetCounter = useStore((s) => s.resetCounter);
  const deleteCounter = useStore((s) => s.deleteCounter);
  const renameCounter = useStore((s) => s.renameCounter);
  const setTarget = useStore((s) => s.setTarget);
  const setColor = useStore((s) => s.setColor);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetAll = useStore((s) => s.resetAll);
  const undo = useStore((s) => s.undo);

  const [toast, setToast] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const total = useMemo(() => counters.reduce((sum, c) => sum + c.count, 0), [counters]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  useEffect(() => {
    void setKeepAwake(settings.keepAwake);
  }, [settings.keepAwake]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const withFeedback = useCallback(
    (fn: (id: string) => void, id: string) => {
      const before = useStore.getState().counters.find((c) => c.id === id);
      fn(id);
      const after = useStore.getState().counters.find((c) => c.id === id);
      if (before && after) {
        if (after.count > before.count) {
          if (settings.sound) playBeep('tick');
          if (settings.vibration) buzz(12);
          if (before.target != null && before.count < before.target && after.count >= before.target) {
            setToast(`Target reached for ${after.name}!`);
            if (settings.sound) setTimeout(() => playBeep('target'), 150);
            if (settings.vibration) setTimeout(() => buzz([40, 60, 40]), 150);
          }
        } else if (after.count < before.count && settings.vibration) {
          buzz(8);
        }
      }
    },
    [settings.sound, settings.vibration]
  );

  const handleDelete = (id: string) => {
    const c = counters.find((x) => x.id === id);
    deleteCounter(id);
    setToast(`${c?.name ?? 'Counter'} deleted`);
  };

  const handleExport = useCallback(() => {
    const csv = buildCsv(counters, history);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multi-counter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [counters, history]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (past.length > 0) {
          undo();
          setToast('Action undone');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [past.length, undo]);

  const counterProps = (c: Counter) => ({
    counter: c,
    step: settings.incrementStep,
    allowNegative: settings.allowNegative,
    onIncrement: () => withFeedback(increment, c.id),
    onDecrement: () => withFeedback(decrement, c.id),
    onReset: () => resetCounter(c.id),
    onDelete: () => handleDelete(c.id),
    onRename: (name: string) => renameCounter(c.id, name),
    onTarget: (t: number | null) => setTarget(c.id, t),
    onColor: (color: string) => setColor(c.id, color),
  });

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 transition-colors dark:bg-neutral-950 dark:text-neutral-100">
      <header className="sticky top-0 z-20 border-b border-neutral-200/70 bg-white/85 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/85">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <Sigma className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-bold leading-tight">Multi Counter</h1>
              <p className="text-[11px] leading-tight text-neutral-400">
                {counters.length}/{MAX_COUNTERS} counters
              </p>
            </div>
          </div>

          <div className="order-3 w-full sm:order-2 sm:ml-6 sm:w-auto">
            <div className="flex items-baseline gap-2 rounded-2xl bg-neutral-100 px-4 py-1.5 dark:bg-neutral-800">
              <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">Total</span>
              <span className="text-2xl font-bold tabular-nums">{total}</span>
            </div>
          </div>

          <div className="order-2 ml-auto flex flex-wrap items-center justify-end gap-1 sm:order-3 sm:gap-2">
            <button
              onClick={() => {
                undo();
                setToast('Action undone');
              }}
              disabled={past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="rounded-xl p-2.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-30 disabled:hover:bg-transparent dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <Undo2 className="h-5 w-5" />
            </button>
            <button
              onClick={resetAll}
              disabled={counters.length === 0}
              aria-label="Reset all counters"
              title="Reset all"
              className="rounded-xl p-2.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-30 disabled:hover:bg-transparent dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
            <button
              onClick={handleExport}
              disabled={counters.length === 0}
              aria-label="Export CSV"
              title="Export CSV"
              className="rounded-xl p-2.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-30 disabled:hover:bg-transparent dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              <Download className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                setShowAnalytics((v) => !v);
                if (!showAnalytics) setShowSettings(false);
              }}
              aria-label="Toggle analytics"
              title="Analytics"
              className={`rounded-xl p-2.5 transition-colors ${
                showAnalytics
                  ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400'
                  : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
            </button>
            <button
              onClick={() => {
                setShowSettings((v) => !v);
                if (!showSettings) setShowAnalytics(false);
              }}
              aria-label="Toggle settings"
              title="Settings"
              className={`rounded-xl p-2.5 transition-colors ${
                showSettings
                  ? 'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400'
                  : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <Settings2 className="h-5 w-5" />
            </button>
            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              aria-label="Toggle theme"
              title="Theme"
              className="rounded-xl p-2.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              {settings.darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={addCounter}
              disabled={counters.length >= MAX_COUNTERS}
              className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sky-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Counter</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-2 py-4 sm:px-6 sm:py-6">
        {showSettings && (
          <div className="mb-6">
            <SettingsPanel
              settings={settings}
              onChange={updateSettings}
              onClose={() => setShowSettings(false)}
            />
          </div>
        )}

        {showAnalytics && (
          <div className="mb-6">
            <AnalyticsPanel
              counters={counters}
              history={history}
              onClose={() => setShowAnalytics(false)}
              onExport={handleExport}
            />
          </div>
        )}

        {counters.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-neutral-200 py-24 text-center dark:border-neutral-800">
            <History className="mb-3 h-10 w-10 text-neutral-300 dark:text-neutral-700" />
            <h2 className="text-lg font-semibold text-neutral-700 dark:text-neutral-200">
              No counters yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-neutral-400">
              Create your first counter to start tracking attendance, votes, inventory, or anything else.
            </p>
            <button
              onClick={addCounter}
              className="mt-5 flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" /> Add Counter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {counters.map((c) => (
              <CounterCard key={c.id} {...counterProps(c)} />
            ))}
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-neutral-800 dark:ring-1 dark:ring-neutral-700">
          <span>{toast}</span>
          {past.length > 0 && (
            <button
              onClick={() => {
                undo();
                setToast('Action undone');
              }}
              className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
