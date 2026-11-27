const MUTE_STORAGE_KEY = 'contact_sound_muted';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function isSoundMuted(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
}

export function setSoundMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
}

function playToneSequence(
  notes: Array<{ freq: number; duration: number; delay: number; type?: OscillatorType; gain?: number }>
) {
  if (isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    notes.forEach(({ freq, duration, delay, type = 'triangle', gain = 0.14 }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);

      gainNode.gain.setValueAtTime(0.001, now + delay);
      gainNode.gain.exponentialRampToValueAtTime(gain, now + delay + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    });
  } catch {
    // Ignore audio context errors in restricted environments
  }
}

export function playLetterRevealSound() {
  playToneSequence([
    { freq: 523.25, duration: 0.12, delay: 0, type: 'triangle' },
    { freq: 659.25, duration: 0.14, delay: 0.09, type: 'triangle' },
    { freq: 783.99, duration: 0.24, delay: 0.18, type: 'triangle' },
  ]);
}

export function playBlockSound() {
  playToneSequence([
    { freq: 246.94, duration: 0.15, delay: 0, type: 'sawtooth', gain: 0.09 },
    { freq: 185.0, duration: 0.25, delay: 0.12, type: 'sawtooth', gain: 0.09 },
  ]);
}

export function playContactSignalSound() {
  playToneSequence([
    { freq: 392.0, duration: 0.1, delay: 0, type: 'sine', gain: 0.12 },
    { freq: 587.33, duration: 0.18, delay: 0.08, type: 'sine', gain: 0.12 },
  ]);
}

export function playVictorySound() {
  playToneSequence([
    { freq: 523.25, duration: 0.14, delay: 0, type: 'triangle', gain: 0.15 },
    { freq: 659.25, duration: 0.14, delay: 0.11, type: 'triangle', gain: 0.15 },
    { freq: 783.99, duration: 0.14, delay: 0.22, type: 'triangle', gain: 0.15 },
    { freq: 1046.5, duration: 0.4, delay: 0.33, type: 'triangle', gain: 0.18 },
  ]);
}
