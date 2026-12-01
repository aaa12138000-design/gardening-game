// Tiny synthesised sounds with the Web Audio API: no audio files, no network,
// nothing to load. Everything is guarded, so a browser without audio — or a
// screenshot run — simply stays silent.

let audio = null;

function ensure() {
  if (audio) return audio;
  try {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
  } catch {
    return null;
  }
  return audio;
}

function tone(freq, dur, type, gain, when = 0) {
  const ctx = ensure();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur);
  } catch {
    // Sound is garnish; a failure never stops the game.
  }
}

export const sfx = {
  plant() { tone(220, 0.12, 'triangle', 0.12); tone(330, 0.1, 'triangle', 0.08, 0.06); },
  water() { tone(520, 0.09, 'sine', 0.07); tone(420, 0.09, 'sine', 0.07, 0.09); tone(340, 0.12, 'sine', 0.06, 0.18); },
  harvest() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.09); tone(784, 0.18, 'triangle', 0.12, 0.18); },
  pest() { tone(880, 0.08, 'square', 0.05); tone(1174, 0.1, 'square', 0.05, 0.07); },
  denied() { tone(160, 0.15, 'sawtooth', 0.06); },
  day() { tone(392, 0.14, 'triangle', 0.09); tone(523, 0.2, 'triangle', 0.09, 0.12); },
};
