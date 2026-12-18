let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function playBeep(kind: 'tick' | 'target' = 'tick') {
  const audio = getCtx();
  if (!audio) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime;
  osc.type = kind === 'target' ? 'triangle' : 'sine';
  osc.frequency.setValueAtTime(kind === 'target' ? 880 : 600, t);
  if (kind === 'target') {
    osc.frequency.setValueAtTime(660, t + 0.12);
    osc.frequency.setValueAtTime(990, t + 0.24);
  }
  gain.gain.setValueAtTime(0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'target' ? 0.4 : 0.12));
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + (kind === 'target' ? 0.45 : 0.15));
}

export function buzz(pattern: number | number[] = 15) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // unsupported
  }
}

let wakeLock: WakeLockSentinel | null = null;

export async function setKeepAwake(on: boolean) {
  try {
    if (on) {
      if (!wakeLock && 'wakeLock' in navigator) {
        wakeLock = await navigator.wakeLock.request('screen');
      }
    } else {
      await wakeLock?.release();
      wakeLock = null;
    }
  } catch {
    wakeLock = null;
  }
}
