// Procedural WebAudio sound effects for gardening actions, coins, and day/season jingles.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'sine', gainVal = 0.14, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, filterFreq, gainVal = 0.08, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const sampleCount = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.45));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.8, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playPlant() {
      tone(220, 410, 0.11, 'triangle', 0.14);
      noiseBurst(0.08, 700, 0.06, 0.01);
    },
    playWater() {
      noiseBurst(0.24, 1500, 0.09);
      tone(520, 340, 0.12, 'sine', 0.08, 0.02);
      tone(680, 460, 0.11, 'sine', 0.07, 0.09);
    },
    playHarvest() {
      tone(523.25, 523.25, 0.14, 'triangle', 0.13, 0);
      tone(659.25, 659.25, 0.16, 'triangle', 0.13, 0.06);
      tone(783.99, 1046.5, 0.22, 'sine', 0.12, 0.12);
    },
    playCompost() {
      noiseBurst(0.16, 480, 0.08);
      tone(300, 460, 0.16, 'triangle', 0.1, 0.03);
    },
    playCoin() {
      tone(987.77, 987.77, 0.09, 'sine', 0.11, 0);
      tone(1318.5, 1318.5, 0.18, 'sine', 0.12, 0.06);
    },
    playError() {
      tone(190, 140, 0.12, 'sawtooth', 0.07);
    },
    playDayJingle() {
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((n, i) => tone(n, n, 0.22, 'triangle', 0.11, i * 0.09));
    },
    playSeasonJingle() {
      const notes = [392.0, 493.88, 587.33, 659.25, 783.99, 987.77];
      notes.forEach((n, i) => tone(n, n, 0.28, 'triangle', 0.12, i * 0.085));
    },
  };
}
