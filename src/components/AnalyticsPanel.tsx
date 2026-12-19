import { useState } from 'react';
import { BarChart3, Download, History as HistoryIcon, LineChart as LineIcon, Settings2, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Counter, HistoryEntry } from '@/types';

interface Props {
  counters: Counter[];
  history: HistoryEntry[];
  onClose: () => void;
  onExport: () => void;
  initialTab?: 'charts' | 'history';
}

const ACTION_LABEL: Record<string, string> = {
  increment: 'Increment',
  decrement: 'Decrement',
  reset: 'Reset',
  create: 'Created',
  delete: 'Deleted',
  rename: 'Renamed',
  'target-change': 'Target',
};

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });
}

export default function AnalyticsPanel({ counters, history, onClose, onExport, initialTab = 'charts' }: Props) {
  const [tab, setTab] = useState<'charts' | 'history'>(initialTab);
  const [mode, setMode] = useState<'bar' | 'line'>('bar');

  const barData = counters.map((c) => ({ name: c.name, count: c.count, color: c.color }));
  const hasTarget = counters.some((c) => c.target != null);

  // one point per logged action; each counter carries its latest known value
  const lineData: Record<string, number | string>[] = [];
  {
    const latest: Record<string, number> = {};
    for (const h of [...history].reverse()) {
      latest[h.counterId] = h.newValue;
      const point: Record<string, number | string> = {
        time: fmtTime(h.timestamp),
        ts: h.timestamp,
      };
      for (const c of counters) {
        if (c.id in latest) point[c.name] = latest[c.id];
      }
      lineData.push(point);
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-black">
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-100 p-4 dark:border-neutral-800">
        <div className="flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-950">
          <button
            onClick={() => setTab('charts')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === 'charts'
                ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <BarChart3 className="h-4 w-4" /> Analytics
          </button>
          <button
            onClick={() => setTab('history')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === 'history'
                ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
            }`}
          >
            <HistoryIcon className="h-4 w-4" /> History
          </button>
        </div>

        {tab === 'charts' && (
          <div className="flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-950">
            <button
              onClick={() => setMode('bar')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'bar'
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <BarChart3 className="mr-1 inline h-4 w-4" /> Bar
            </button>
            <button
              onClick={() => setMode('line')}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === 'line'
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              <LineIcon className="mr-1 inline h-4 w-4" /> Line
            </button>
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={onExport}
            className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {tab === 'charts' ? (
        <div className="p-4">
          {counters.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-400">
              Add a counter to see analytics.
            </p>
          ) : mode === 'bar' ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#a3a3a3' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a3a3a3' }} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                  contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: 12, border: '1px solid #404040', color: '#f5f5f5' }} labelStyle={{ color: '#f5f5f5' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {barData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={lineData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#a3a3a3' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#a3a3a3' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: 12, border: '1px solid #404040', color: '#f5f5f5' }} labelStyle={{ color: '#f5f5f5' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {counters.map((c) => (
                  <Line
                    key={c.id}
                    type="monotone"
                    dataKey={c.name}
                    stroke={c.color}
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
          {mode === 'bar' && hasTarget && (
            <p className="mt-2 text-center text-xs text-neutral-400">
              <Settings2 className="mr-1 inline h-3 w-3" /> Counters with targets are highlighted on their cards.
            </p>
          )}
        </div>
      ) : (
        <div className="max-h-96 overflow-auto">
          {history.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-400">
              No activity yet. Start counting!
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400 dark:bg-neutral-950">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Counter</th>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                  <th className="px-4 py-2.5 font-medium">Prev</th>
                  <th className="px-4 py-2.5 font-medium">New</th>
                  <th className="px-4 py-2.5 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {history.map((h) => (
                  <tr key={h.id} className="text-neutral-600 dark:text-neutral-300">
                    <td className="px-4 py-2">
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: h.color }}
                      />
                      {h.counterName}
                    </td>
                    <td className="px-4 py-2">{ACTION_LABEL[h.action] ?? h.action}</td>
                    <td className="px-4 py-2 tabular-nums">{h.previous}</td>
                    <td className="px-4 py-2 font-medium tabular-nums text-neutral-900 dark:text-white">
                      {h.newValue}
                    </td>
                    <td className="px-4 py-2 tabular-nums text-neutral-400">{fmtTime(h.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </section>
  );
}
