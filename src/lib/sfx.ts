// Lightweight Web Audio API sound effects for games & room transitions
// Gracefully no-ops if audio is muted or unavailable.
import { resetReactionStreak } from './reactions';

const MUTE_KEY = 'ivrit7-sfx-muted';

let audioCtx: AudioContext | null = null;
let mutedState: boolean = (() => {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();

export function isSfxMuted(): boolean {
  return mutedState;
}

export function toggleSfxMute(): boolean {
  mutedState = !mutedState;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MUTE_KEY, mutedState ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
  return mutedState;
}

function getCtx(): AudioContext | null {
  if (mutedState || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // ignore audio errors
  }
}

export function playStep(): void {
  tone(340, 0.06, 'triangle', 0.05, 0);
  tone(440, 0.06, 'triangle', 0.04, 0.05);
}

export function playTap(): void {
  tone(520, 0.045, 'sine', 0.045, 0);
}

let lastCorrectAt = 0;

export function playCorrect(combo = 1): void {
  const now = Date.now();
  if (now - lastCorrectAt < 260) return;
  lastCorrectAt = now;
  const boost = Math.min(combo - 1, 6) * 35;
  tone(523.25 + boost, 0.11, 'sine', 0.08, 0);
  tone(659.25 + boost, 0.14, 'sine', 0.08, 0.075);
}

export function playWrong(): void {
  resetReactionStreak();
  tone(220, 0.14, 'sawtooth', 0.05, 0);
  tone(175, 0.18, 'sawtooth', 0.045, 0.1);
}

export function playUnlock(): void {
  tone(523.25, 0.1, 'triangle', 0.08, 0);
  tone(659.25, 0.1, 'triangle', 0.08, 0.08);
  tone(783.99, 0.18, 'triangle', 0.09, 0.16);
}

export function playVictory(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    tone(f, idx === notes.length - 1 ? 0.32 : 0.12, 'triangle', 0.085, idx * 0.09);
  });
}
