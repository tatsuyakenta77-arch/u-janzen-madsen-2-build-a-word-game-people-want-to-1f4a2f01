// Sound, synthesized with the Web Audio API: no audio files, no network.
// A short chime for a right letter, a low buzz for a wrong one, a little
// arpeggio when a word is finished, and a falling tone for game over. The
// context is created on the first user gesture, so browsers allow it.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, start, duration, type, gainValue) {
    const ctx = ensure();
    if (ctx === null) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.05);
  }

  return {
    /** A right letter: a bright two-note chime, higher with the combo. */
    caught(combo) {
      const base = 520 + Math.min(combo, 5) * 40;
      tone(base, 0, 0.12, 'sine', 0.12);
      tone(base * 1.5, 0.07, 0.16, 'sine', 0.1);
    },
    /** A wrong letter: a short low buzz. */
    wrong() {
      tone(140, 0, 0.22, 'sawtooth', 0.08);
      tone(110, 0.05, 0.22, 'sawtooth', 0.06);
    },
    /** A word finished: a rising four-note arpeggio. */
    word() {
      [523, 659, 784, 1047].forEach((freq, index) => tone(freq, index * 0.08, 0.2, 'triangle', 0.12));
    },
    /** Game over: three falling notes. */
    over() {
      [392, 330, 262].forEach((freq, index) => tone(freq, index * 0.16, 0.3, 'triangle', 0.1));
    },
    unlock() {
      ensure();
    },
  };
}
