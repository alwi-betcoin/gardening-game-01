// Tiny WebAudio synth for Kebun Empat Musim: every sound is generated, no audio files.
// A soft pluck for planting, a watery noise burst for watering, a bright chime for
// harvest, a coin tick for selling, and a gentle two-note phrase when a season turns.
// Audio starts only after the first user gesture, and the mute flag silences it all.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, dur, type, gain, when = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0.0001, ctx.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + when + 0.02);
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur + 0.05);
    } catch {
      // Headless or blocked audio: the game plays on silently.
    }
  }

  function noise(dur, gain) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    try {
      const length = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;
      const amp = ctx.createGain();
      amp.gain.value = gain;
      source.connect(filter);
      filter.connect(amp);
      amp.connect(ctx.destination);
      source.start();
    } catch {
      // Headless or blocked audio: the game plays on silently.
    }
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    plant() { tone(320, 0.12, 'triangle', 0.12); tone(480, 0.1, 'triangle', 0.08, 0.06); },
    water() { noise(0.35, 0.1); tone(660, 0.08, 'sine', 0.05, 0.1); },
    harvest() { tone(523, 0.12, 'triangle', 0.12); tone(784, 0.18, 'triangle', 0.12, 0.09); },
    coin() { tone(988, 0.1, 'square', 0.06); tone(1319, 0.16, 'square', 0.06, 0.07); },
    season() { tone(392, 0.2, 'sine', 0.1); tone(587, 0.3, 'sine', 0.1, 0.15); },
    click() { tone(440, 0.05, 'square', 0.05); },
  };
}
