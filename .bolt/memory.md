# Project memory

## Product intent & audience

- Multi Counter: a responsive web app for running multiple independent counters on one screen (attendance, stock, voting, sports stats, inspections, traffic surveys).
- Inspired by counter101.com/multi-counter/ but with original branding and UI — do not copy that site's look.
- Core loops: create/rename/delete/reset up to 24 counters, tap-to-increment, global total, undo (stack + Ctrl/Cmd+Z), activity history, analytics charts, CSV export.

## Brand personality & voice

- Clean, tool-like, production-quality utility app; friendly but efficient.
- Original "Multi Counter" branding; Lucide React icons for logo/UI.

## Visual design & UX direction

- Layout: header (logo, prominent live total, Add Counter, Settings, theme toggle) + responsive grid of counter cards + optional analytics panel.
- Counter cards: large tappable count (tapping the number increments), +/- buttons, reset, delete (with confirm), editable name, per-counter color from a 12-color palette, optional target with progress bar and "Target reached" indicator.
- Light/dark themes via class-based Tailwind dark mode.
- Interactions: toast with inline Undo, keyboard shortcut Ctrl/Cmd+Z, confirmation before deletion, visual/sound feedback on target completion.
- Analytics: Recharts — bar chart (per-counter current counts, counter colors) and line chart (count over time); panel is show/hide toggleable.

## Decisions, constraints & rationale

- Stack (per spec): React + Vite + TypeScript, Tailwind, lucide-react, Recharts; state via store (Zustand-style) with React hooks.
- Persistence: LocalStorage (spec explicitly chose local storage over a server DB); all counts, names, settings, and history survive reloads.
- Global settings apply to all counters: increment step (default 1), starting value (0), default target, allow-negatives toggle, sound, vibration, keep-screen-awake, dark mode.
- Prevent negatives by default; per settings, negatives can be allowed.
- History log per action: counter ID, name, previous value, new value, action type, timestamp.
- Undo covers increment, decrement, reset, create, delete via a history stack.
- CSV export (Blob API) includes current counts plus full activity log.
- `.bolt/prompt` global instructions (JSX/Tailwind/lucide defaults, `@/` path alias) apply; only spec-required packages were installed.
- Type check and production build pass.

## Open questions & assumptions

- App has not been visually verified in a browser; runtime behavior (sounds, vibration, wake lock) untested.
- Chart time-window / data retention for history is unspecified — currently unbounded in storage.
- Per-counter increment steps are not supported (step is global per spec); confirm if per-counter steps are wanted later.
- No sharing/sync/multi-device support assumed — local-only data model.