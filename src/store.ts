import { create } from 'zustand';
import type { AppState, Counter, HistoryEntry, Settings } from './types';

export const COUNTER_COLORS = [
  '#ffffff',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#6366f1',
  '#84cc16',
  '#06b6d4',
  '#e11d48',
];

const MAX_COUNTERS = 24;
const MAX_HISTORY = 500;
const STORAGE_KEY = 'multi-counter-state-v1';

const defaultSettings: Settings = {
  incrementStep: 1,
  startingValue: 0,
  defaultTarget: null,
  allowNegative: false,
  sound: false,
  vibration: true,
  keepAwake: false,
  darkMode: true,
};

interface Persisted {
  counters: Counter[];
  settings: Settings;
  history: HistoryEntry[];
}

// Keep counters saved in older versions, but update their original blue accent.
const normalizeColor = (color: string) =>
  color?.toLowerCase() === '#0ea5e9' ? '#ffffff' : color;

function loadPersisted(): Persisted {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    return {
      counters: Array.isArray(parsed.counters)
        ? parsed.counters.map((counter) => ({ ...counter, color: normalizeColor(counter.color) }))
        : [],
      settings: { ...defaultSettings, ...(parsed.settings ?? {}), darkMode: true },
      history: Array.isArray(parsed.history)
        ? parsed.history.slice(0, MAX_HISTORY).map((entry) => ({ ...entry, color: normalizeColor(entry.color) }))
        : [],
    };
  } catch {
    return { counters: [], settings: defaultSettings, history: [] };
  }
}

let uid = 0;
const nextId = () => `${Date.now().toString(36)}-${(uid++).toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

function makeCounter(index: number, settings: Settings): Counter {
  return {
    id: nextId(),
    name: `Counter ${index}`,
    count: settings.startingValue,
    color: COUNTER_COLORS[(index - 1) % COUNTER_COLORS.length],
    target: settings.defaultTarget,
  };
}

function log(
  history: HistoryEntry[],
  entry: Omit<HistoryEntry, 'id' | 'timestamp'>
): HistoryEntry[] {
  return [{ ...entry, id: nextId(), timestamp: Date.now() }, ...history].slice(0, MAX_HISTORY);
}

interface Actions {
  addCounter: () => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  resetCounter: (id: string) => void;
  deleteCounter: (id: string) => void;
  renameCounter: (id: string, name: string) => void;
  setTarget: (id: string, target: number | null) => void;
  setColor: (id: string, color: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
  undo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export type Store = AppState & Actions;

function reachedTarget(counter: Counter, previous: number, next: number): boolean {
  return counter.target != null && previous < counter.target && next >= counter.target;
}

export const useStore = create<Store>((set, get) => ({
  ...loadPersisted(),
  past: [],
  future: [],

  addCounter: () =>
    set((s) => {
      if (s.counters.length >= MAX_COUNTERS) return s;
      const counter = makeCounter(s.counters.length + 1, s.settings);
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Add counter' }],
        future: [],
        counters: [...s.counters, counter],
        history: log(s.history, {
          counterId: counter.id,
          counterName: counter.name,
          action: 'create',
          previous: 0,
          newValue: counter.count,
          color: counter.color,
        }),
      };
    }),

  increment: (id) =>
    set((s) => {
      const counter = s.counters.find((c) => c.id === id);
      if (!counter) return s;
      const next = counter.count + s.settings.incrementStep;
      if (!s.settings.allowNegative && next < 0) return s;
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Increment' }],
        future: [],
        counters: s.counters.map((c) => (c.id === id ? { ...c, count: next } : c)),
        history: log(s.history, {
          counterId: id,
          counterName: counter.name,
          action: 'increment',
          previous: counter.count,
          newValue: next,
          color: counter.color,
        }),
      };
    }),

  decrement: (id) =>
    set((s) => {
      const counter = s.counters.find((c) => c.id === id);
      if (!counter) return s;
      const next = counter.count - s.settings.incrementStep;
      if (!s.settings.allowNegative && next < 0) return s;
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Decrement' }],
        future: [],
        counters: s.counters.map((c) => (c.id === id ? { ...c, count: next } : c)),
        history: log(s.history, {
          counterId: id,
          counterName: counter.name,
          action: 'decrement',
          previous: counter.count,
          newValue: next,
          color: counter.color,
        }),
      };
    }),

  resetCounter: (id) =>
    set((s) => {
      const counter = s.counters.find((c) => c.id === id);
      if (!counter || counter.count === s.settings.startingValue) return s;
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Reset' }],
        future: [],
        counters: s.counters.map((c) =>
          c.id === id ? { ...c, count: s.settings.startingValue } : c
        ),
        history: log(s.history, {
          counterId: id,
          counterName: counter.name,
          action: 'reset',
          previous: counter.count,
          newValue: s.settings.startingValue,
          color: counter.color,
        }),
      };
    }),

  deleteCounter: (id) =>
    set((s) => {
      const counter = s.counters.find((c) => c.id === id);
      if (!counter) return s;
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Delete counter' }],
        future: [],
        counters: s.counters.filter((c) => c.id !== id),
        history: log(s.history, {
          counterId: id,
          counterName: counter.name,
          action: 'delete',
          previous: counter.count,
          newValue: 0,
          color: counter.color,
        }),
      };
    }),

  renameCounter: (id, name) =>
    set((s) => {
      const counter = s.counters.find((c) => c.id === id);
      if (!counter || counter.name === name) return s;
      return {
        counters: s.counters.map((c) => (c.id === id ? { ...c, name } : c)),
        history: log(s.history, {
          counterId: id,
          counterName: name,
          action: 'rename',
          previous: counter.count,
          newValue: counter.count,
          color: counter.color,
        }),
      };
    }),

  setTarget: (id, target) =>
    set((s) => ({
      counters: s.counters.map((c) => (c.id === id ? { ...c, target } : c)),
    })),

  setColor: (id, color) =>
    set((s) => ({
      counters: s.counters.map((c) => (c.id === id ? { ...c, color } : c)),
    })),

  updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

  resetAll: () =>
    set((s) => {
      if (s.counters.length === 0) return s;
      return {
        past: [...s.past.slice(-49), { counters: s.counters, history: s.history, label: 'Reset all' }],
        future: [],
        counters: s.counters.map((c) => ({ ...c, count: s.settings.startingValue })),
        history: s.history,
      };
    }),

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s;
      const prev = s.past[s.past.length - 1];
      return {
        counters: prev.counters,
        history: prev.history,
        past: s.past.slice(0, -1),
        future: [
          { counters: s.counters, history: s.history, label: 'redo' },
          ...s.future,
        ],
      };
    }),

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));

let saveTimer: ReturnType<typeof setTimeout> | undefined;
useStore.subscribe((state) => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const payload: Persisted = {
      counters: state.counters,
      settings: state.settings,
      history: state.history,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // storage full or unavailable; app still works in memory
    }
  }, 150);
});

export function buildCsv(counters: Counter[], history: HistoryEntry[]): string {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines: string[] = [];
  lines.push('SECTION,Counter,Action,Previous,New,Time');
  for (const c of counters) {
    lines.push(['CURRENT', esc(c.name), 'count', c.count, c.count, ''].join(','));
  }
  for (const h of [...history].reverse()) {
    lines.push(
      [
        'HISTORY',
        esc(h.counterName),
        esc(h.action),
        h.previous,
        h.newValue,
        esc(new Date(h.timestamp).toISOString()),
      ].join(',')
    );
  }
  return lines.join('\n');
}
