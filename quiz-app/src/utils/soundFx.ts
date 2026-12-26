let cachedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!cachedCtx) cachedCtx = new Ctor();
    if (cachedCtx.state === 'suspended') {
      void cachedCtx.resume().catch(() => {});
    }
    return cachedCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationMs: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
  endFreq?: number,
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationMs / 1000);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationMs / 1000 + 0.02);
  } catch {
    // Bỏ qua nếu trình duyệt chặn tự phát âm thanh
  }
}

export function playSwitch(enabled: boolean) {
  if (!enabled) return;
  playTone(540, 48, 'triangle', 0.06, 0, 680);
}

export function playClock(enabled: boolean) {
  if (!enabled) return;
  playTone(320, 60, 'square', 0.035, 0, 520);
}

export function playCorrect(enabled: boolean, combo = 1) {
  if (!enabled) return;
  const boost = Math.min(combo - 1, 5) * 32;
  playTone(523.25 + boost, 110, 'triangle', 0.08, 0);
  playTone(659.25 + boost, 150, 'triangle', 0.09, 0.08);
}

export function playWrong(enabled: boolean) {
  if (!enabled) return;
  playTone(210, 140, 'sawtooth', 0.045, 0, 155);
}

export function playStageWin(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 110, 'triangle', 0.08, 0);
  playTone(659.25, 110, 'triangle', 0.08, 0.09);
  playTone(783.99, 130, 'triangle', 0.09, 0.18);
  playTone(1046.5, 240, 'triangle', 0.1, 0.28);
}
