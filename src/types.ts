export interface Counter {
  id: string;
  name: string;
  count: number;
  color: string;
  target: number | null;
}

export type ActionType =
  | 'increment'
  | 'decrement'
  | 'reset'
  | 'create'
  | 'delete'
  | 'rename'
  | 'target-change';

export interface HistoryEntry {
  id: string;
  counterId: string;
  counterName: string;
  action: ActionType;
  previous: number;
  newValue: number;
  timestamp: number;
  color: string;
}

export interface Settings {
  incrementStep: number;
  startingValue: number;
  defaultTarget: number | null;
  allowNegative: boolean;
  sound: boolean;
  vibration: boolean;
  keepAwake: boolean;
  darkMode: boolean;
}

export interface AppState {
  counters: Counter[];
  settings: Settings;
  history: HistoryEntry[];
  past: Snapshot[];
  future: Snapshot[];
}

export interface Snapshot {
  counters: Counter[];
  history: HistoryEntry[];
  label: string;
}
