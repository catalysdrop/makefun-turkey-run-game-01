// Gobble Dash — all sounds are synthesised with WebAudio: no audio files,
// no network. A gobble, a jump whoosh, pickup dings, a thud and a fanfare.
export function makeAudio() {
  let ctx = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0, low = 400) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + when;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.5, 0, 640);
    },
    doubleJump() {
      tone(420, 0.14, 'sine', 0.45, 0, 900);
    },
    pickup(kind) {
      if (kind === 'feather') {
        tone(880, 0.1, 'triangle', 0.5);
        tone(1320, 0.16, 'triangle', 0.5, 0.08);
      } else if (kind === 'cranberry') {
        tone(660, 0.09, 'triangle', 0.45);
        tone(990, 0.12, 'triangle', 0.45, 0.06);
      } else {
        tone(740, 0.08, 'square', 0.22);
        tone(1108, 0.1, 'square', 0.22, 0.05);
      }
    },
    hit() {
      noise(0.22, 0.8, 0, 300);
      tone(140, 0.25, 'sawtooth', 0.5, 0, 60);
    },
    gobble() {
      // Two quick low gobbles: the turkey's war cry.
      tone(180, 0.09, 'square', 0.3, 0, 120);
      tone(150, 0.09, 'square', 0.3, 0.11, 100);
      tone(170, 0.12, 'square', 0.3, 0.24, 110);
    },
    caught() {
      tone(392, 0.18, 'sawtooth', 0.4, 0, 380);
      tone(311, 0.18, 'sawtooth', 0.4, 0.18, 300);
      tone(233, 0.4, 'sawtooth', 0.45, 0.36, 110);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 1319];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.5, i * 0.11));
      tone(1568, 0.5, 'triangle', 0.4, 0.58);
    },
    click() {
      tone(500, 0.05, 'square', 0.25);
    },
  };
}
