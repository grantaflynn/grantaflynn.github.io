/* The four-bar loop behind HitHub's demo and the play-along piano. Each part is its own recording, kept in time here.
   Time is counted in steps (sixteenth notes), 16 to a bar. */
const Song = (() => {
  const STEP = 60 / SCORE.bpm / 4, LOOP = SCORE.loop, LONG = (LOOP[1] - LOOP[0]) * STEP; let now = null;
  /* Every file opens with a click. Browsers add slightly different amounts of silence when they decode an MP3,
     so the click says exactly where the music starts and the parts stay locked together. */
  const zeros = new Map(), load = async url => {
    const b = await Sound.load(url); if (!zeros.has(url)) { const d = b.getChannelData(0); let k = 0; for (let i = 0, n = b.sampleRate * .15; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i; zeros.set(url, k / b.sampleRate + SCORE.lead); }
    return { buffer: b, zero: zeros.get(url) };
  };
  const start = (run, name) => run.voices[name] ??= (async () => {
    const f = await load(SCORE.loops[name]); if (run !== now) return; if (!run.zero) await run.go; if (run !== now) return;
    const c = Sound.ctx, g = c.createGain(), s = c.createBufferSource(), at = Math.max(c.currentTime + .03, run.zero); g.gain.value = 0; g.connect(run.gain); s.connect(g); s.buffer = f.buffer; s.loop = true; s.loopStart = f.zero + SCORE.loopPad; s.loopEnd = s.loopStart + LONG;
    s.start(at, s.loopStart + (at - run.zero) % LONG); run.nodes[name] = { s, g, level: 0 };
  })();
  const balance = run => { const want = run.parts(); if (!want.every(n => run.nodes[n])) { want.forEach(n => start(run, n).catch(() => { })); return; } for (const n in run.nodes) { const v = run.nodes[n], to = want.includes(n) ? 1 : 0; if (v.level !== to) { v.level = to; v.g.gain.setTargetAtTime(to, Sound.ctx.currentTime, .025); } } };
  const tick = run => { if (run !== now) return; balance(run); const t = Sound.ctx.currentTime - run.zero - Math.min(.25, Sound.ctx.outputLatency || 0); run.onTick(LOOP[0] + Math.max(0, t) % LONG / STEP); requestAnimationFrame(() => tick(run)); };
  const stop = () => { const run = now; if (!run) return; now = null; if (Sound.ctx) { const t = Sound.ctx.currentTime; run.gain.gain.setTargetAtTime(0, t, .025); Object.values(run.nodes).forEach(v => v.s.stop(t + .15)); } run.onWait(false); run.onStop(); };
  /* play({ parts, also, onTick, onWait, onStop, fail }): parts() names the parts to hear, and `also` the ones to have ready */
  const play = async opts => {
    stop(); Deck.kill(); Sound.wake(); let open; const run = now = { onTick() { }, onWait() { }, onStop() { }, ...opts, voices: {}, nodes: {}, zero: 0, go: new Promise(f => open = f), gain: Sound.ctx.createGain() }; run.gain.gain.value = .8; run.gain.connect(Sound.out);
    const slow = setTimeout(() => run === now && run.onWait(true), 120);
    try { await Promise.all(run.parts().map(n => load(SCORE.loops[n]))); } catch { clearTimeout(slow); if (run === now) { stop(); run.fail && run.fail(); } return; }
    clearTimeout(slow); if (run !== now) return; run.onWait(false); await Sound.ctx.resume(); run.zero = Sound.ctx.currentTime + .08; open(); run.parts().forEach(n => start(run, n)); (run.also || []).forEach(n => start(run, n).catch(() => { })); tick(run);
  };
  /* the keyboard: six notes of a real grand piano, moved up or down a step to fill the gaps */
  const key = async note => {
    const c = Sound.wake(), K = SCORE.keys, got = await load(K.file).catch(() => null); if (!got) return;
    let i = 0; K.notes.forEach((n, k) => { if (Math.abs(n - note) < Math.abs(K.notes[i] - note)) i = k; });
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; s.buffer = got.buffer; s.playbackRate.value = 2 ** ((note - K.notes[i]) / 12);
    g.gain.setValueAtTime(.75, t); g.gain.setTargetAtTime(0, t + 1.6, .35); s.connect(g).connect(Sound.out); s.start(t, got.zero + i * K.every, K.every - .1);
  };
  return { play, stop, key, LOOP, STEP, get playing() { return !!now; } };
})();

/* a clip drawn from the notes a part really plays */
const NOTES_SVG = (part, a, b, h = 40) => {
  const ev = SCORE.notes[part].map(([s, n, l]) => [s - a, n, Math.min(l, b - s)]), pitches = [...new Set(ev.map(e => e[1]))], hi = Math.max(...pitches), lo = Math.min(...pitches), tall = Math.max(1.7, Math.min(3, (h - 17) / (hi - lo) * 2));
  const wide = l => (l > 1 ? l - Math.min(1.1, l * .2) : .62).toFixed(2), y = n => (7 + (hi - n) / (hi - lo) * (h - 17)).toFixed(1);
  return `<svg viewBox="0 0 ${b - a} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${ev.map(([x, n, l]) => `M${(x + .1).toFixed(2)} ${y(n)}h${wide(l)}v${tall.toFixed(1)}h-${wide(l)}z`).join('')}"/></svg>`;
};
