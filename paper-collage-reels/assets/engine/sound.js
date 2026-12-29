// Soft synthesised sounds, rendered offline. A score is a function (k) => { k.play(...); k.tone(...); }.
(() => {
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => { if (typeof n === 'number') return n; const m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) throw Error('bad note ' + n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12 - 69) / 12); };
  const kit = (ctx) => {
    const rate = ctx.sampleRate, out = ctx.createGain(), fx = ctx.createGain(), music = ctx.createGain(), room = ctx.createConvolver(), wet = ctx.createGain();
    // short room: decaying noise
    const ir = ctx.createBuffer(2, rate * 1.8, rate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), r = H.rng(70 + c); for (let i = 0; i < d.length; i++) d[i] = (r() * 2 - 1) * Math.exp(-i / rate * 4.2); }
    room.buffer = ir; wet.gain.value = .35; fx.connect(out); music.connect(out); room.connect(wet).connect(out); out.connect(ctx.destination);
    const noise = ctx.createBuffer(1, rate * 3, rate); { const d = noise.getChannelData(0), r = H.rng(99); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
    // route: envelope -> pan -> bus, with a send to the room
    const voice = (t, { gain = .2, a = .005, hold = 0, dur = .3, pan = 0, verb = 0, bus = 'fx' }) => {
      const g = ctx.createGain(), p = ctx.createStereoPanner(), end = t + Math.max(dur, a + hold + .02); p.pan.value = H.clamp(pan, -1, 1);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + a); g.gain.setValueAtTime(gain, t + a + hold); g.gain.setTargetAtTime(0, t + a + hold, Math.max(.008, (end - t - a - hold) / 4));
      g.connect(p); p.connect(bus === 'music' ? music : fx); if (verb) { const s = ctx.createGain(); s.gain.value = verb; p.connect(s); s.connect(room); } return [g, end + .4];
    };
    const tone = (t, o = {}) => {
      t = Math.max(0, t); const [g, end] = voice(t, o), s = ctx.createOscillator(); s.type = o.type || 'sine'; if (o.detune) s.detune.value = o.detune;
      if (Array.isArray(o.f)) o.f.forEach(([dt, f], i) => i ? s.frequency.exponentialRampToValueAtTime(hz(f), t + dt) : s.frequency.setValueAtTime(hz(f), t + dt)); else s.frequency.value = hz(o.f ?? 440);
      if (o.filter) { const q = ctx.createBiquadFilter(); q.type = o.filter; q.frequency.value = o.f2 || 1200; s.connect(q).connect(g); } else s.connect(g); s.start(t); s.stop(end);
    };
    const hiss = (t, { lo = 400, hi = 4000, at = 0, ...o }) => {
      t = Math.max(0, t); const [g, end] = voice(t, o), s = ctx.createBufferSource(), h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = lo; l.type = 'lowpass'; l.frequency.value = hi;
      s.connect(h).connect(l).connect(g); s.start(t, (at + t * .37) % 1.5); s.stop(Math.min(end, t + 1.4));
    };
    const SOUNDS = {
      slap: (t, g) => { hiss(t, { lo: 500, hi: 3200, gain: g * .5, a: .002, dur: .07 }); tone(t, { f: [[0, 190], [.06, 95]], gain: g * .5, a: .002, dur: .1 }); },
      paper: (t, g, { dur = .2 }) => { for (let i = 0; i < 3; i++) hiss(t + i * dur * .3, { lo: 1400 + i * 300, hi: 5200, gain: g * .13, a: dur * .12, dur: dur * .45, at: i * .4 }); },
      stroke: (t, g, { dur = .4 }) => hiss(t, { lo: 1500, hi: 3600, gain: g * .1, a: .04, hold: dur * .7, dur }),
      thud: (t, g, { f = 100 }) => { tone(t, { f: [[0, f], [.22, f * .45]], gain: g * .6, a: .003, dur: .35 }); hiss(t, { lo: 60, hi: 500, gain: g * .3, a: .002, dur: .1 }); },
      stamp: (t, g) => { tone(t, { f: [[0, 150], [.1, 60]], gain: g * .55, a: .002, dur: .18 }); hiss(t, { lo: 250, hi: 2200, gain: g * .45, a: .001, dur: .06 }); },
      press: (t, g) => { tone(t, { f: [[0, 120], [.14, 65]], gain: g * .45, a: .004, dur: .24 }); tone(t, { f: 'A4', type: 'triangle', gain: g * .1, dur: .5, verb: .4 }); },
      tick: (t, g, { f = 2100 }) => tone(t, { f, type: 'triangle', gain: g * .25, a: .001, dur: .03 }),
      tock: (t, g, { f = 850 }) => tone(t, { f: [[0, f], [.04, f * .7]], type: 'triangle', gain: g * .4, a: .001, dur: .06, verb: .1 }),
      ding: (t, g, { f = 'A5' }) => [[1, .3, 1.6], [2.76, .07, .7]].forEach(([m, v, d]) => tone(t, { f: hz(f) * m, gain: g * v, a: .003, dur: d, verb: .5 })),
    };
    const play = (name, t, { gain = 1, ...o } = {}) => { if (!SOUNDS[name]) throw Error('unknown sound ' + name); SOUNDS[name](t, gain, o); };
    return { tone, play, hz };
  };
  const renderOffline = async (score, seconds, rate = 48000) => {
    const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate); score(kit(ctx)); const b = await ctx.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1);
    const inter = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { inter[i * 2] = L[i]; inter[i * 2 + 1] = R[i]; } return { inter };
  };
  window.SOUND = { renderOffline };
})();
