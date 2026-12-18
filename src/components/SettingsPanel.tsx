import { Settings, X, Moon, Sun } from 'lucide-react';
import type { Settings as SettingsType } from '@/types';

interface Props {
  settings: SettingsType;
  onChange: (patch: Partial<SettingsType>) => void;
  onClose: () => void;
}

function Toggle({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-100">{label}</span>
        {description && (
          <span className="block text-xs text-neutral-400">{description}</span>
        )}
      </span>
      <span
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          value ? 'bg-sky-600' : 'bg-neutral-300 dark:bg-neutral-600'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            value ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </span>
    </label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  placeholder,
}: {
  label: string;
  value: number | '';
  onChange: (v: number | '') => void;
  min?: number;
  max?: number;
  placeholder?: string;
}) {
  return (
    <label className="block py-2">
      <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-100">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className="mt-1 w-28 rounded-xl border border-neutral-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-white dark:focus:ring-sky-800"
      />
    </label>
  );
}

export default function SettingsPanel({ settings, onChange, onClose }: Props) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between border-b border-neutral-100 p-4 dark:border-neutral-800">
        <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900 dark:text-white">
          <Settings className="h-4 w-4" /> Settings
        </h2>
        <button
          onClick={onClose}
          aria-label="Close settings"
          className="rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-x-8 p-4 sm:grid-cols-2">
        <div>
          <NumberField
            label="Increment step"
            value={settings.incrementStep}
            min={1}
            onChange={(v) => onChange({ incrementStep: typeof v === 'number' && v >= 1 ? v : 1 })}
          />
          <NumberField
            label="Starting value"
            value={settings.startingValue}
            onChange={(v) =>
              onChange({ startingValue: typeof v === 'number' && v >= 0 ? v : 0 })
            }
          />
          <NumberField
            label="Default target"
            value={settings.defaultTarget ?? ''}
            min={1}
            placeholder="None"
            onChange={(v) =>
              onChange({ defaultTarget: typeof v === 'number' && v >= 1 ? v : null })
            }
          />
          <Toggle
            label="Allow negative counts"
            description="Counters can go below zero"
            value={settings.allowNegative}
            onChange={(v) => onChange({ allowNegative: v })}
          />
        </div>
        <div>
          <Toggle
            label="Sound effects"
            description="Beep on count and on reaching a target"
            value={settings.sound}
            onChange={(v) => onChange({ sound: v })}
          />
          <Toggle
            label="Vibration"
            description="Haptic feedback on supported devices"
            value={settings.vibration}
            onChange={(v) => onChange({ vibration: v })}
          />
          <Toggle
            label="Keep screen awake"
            description="Prevent the screen from sleeping"
            value={settings.keepAwake}
            onChange={(v) => onChange({ keepAwake: v })}
          />
          <Toggle
            label={`Dark mode`}
            description="Switch between light and dark theme"
            value={settings.darkMode}
            onChange={(v) => onChange({ darkMode: v })}
          />
        </div>
      </div>
      <p className="border-t border-neutral-100 px-4 py-3 text-xs text-neutral-400 dark:border-neutral-800">
        <Moon className="mr-1 inline h-3 w-3 dark:hidden" />
        <Sun className="mr-1 hidden h-3 w-3 dark:inline" />
        Tip: press Ctrl+Z (Cmd+Z on Mac) to undo your last action.
      </p>
    </section>
  );
}
