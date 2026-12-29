/* Sound for the whole site. Sound looks after the audio context and files, Deck is the turntable. */
const Sound = (() => {
  let ctx = null, out = null; const files = new Map();
  const wake = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // so an iPhone on silent still plays
      out = ctx.createGain(); out.gain.value = .9; out.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  };
  const load = url => {
    if (!files.has(url)) files.set(url, fetch(url).then(r => { if (!r.ok) throw Error(url); return r.arrayBuffer(); }).then(d => new OfflineAudioContext(2, 1, 44100).decodeAudioData(d)).catch(e => { files.delete(url); throw e; }));
    return files.get(url);
  };
  return { wake, load, get out() { return out; }, get ctx() { return ctx; } };
})();

/* A record deck. It keeps its own idea of where the needle is, so it can slow down, speed up, and go backwards when you scratch. */
const Deck = (() => {
  const S = { id: null, state: 'off', pos: 0, long: 0, speed: 33, held: false }; // state: off, wait, cue, on, stopping
  let fwd = null, rev = null, src = null, dir = 0, gain = null, rate = 0, want = 0, last = 0, raf = 0, job = 0; const fans = new Set();
  const tell = () => fans.forEach(f => f(S));
  const full = () => S.speed === 45 ? 1.35 : 1;
  const cut = () => { if (!src) return; const s = src, g = gain, t = Sound.ctx.currentTime; src = null; dir = 0; s.onended = null; g.gain.setTargetAtTime(0, t, .006); s.stop(t + .05); };
  const lay = d => { // put the needle down, playing forwards (1) or backwards (-1)
    cut(); const c = Sound.ctx; if (d < 0 && !rev) { rev = c.createBuffer(fwd.numberOfChannels, fwd.length, fwd.sampleRate); for (let i = 0; i < fwd.numberOfChannels; i++) { const x = fwd.getChannelData(i).slice(); x.reverse(); rev.copyToChannel(x, i); } }
    gain = c.createGain(); gain.gain.setValueAtTime(0, c.currentTime); gain.gain.setTargetAtTime(1, c.currentTime, .005); gain.connect(Sound.out);
    src = c.createBufferSource(); src.buffer = d > 0 ? fwd : rev; src.playbackRate.value = Math.abs(rate); src.connect(gain); dir = d;
    src.start(0, Math.max(0, Math.min(S.long - .01, d > 0 ? S.pos : S.long - S.pos)));
  };
  const thump = () => Sound.load('audio/needle.mp3').then(b => { const s = Sound.ctx.createBufferSource(); s.buffer = b; s.connect(Sound.out); s.start(); }).catch(() => { });
  const frame = () => {
    raf = 0; const c = Sound.ctx; if (!c) return; const now = c.currentTime, dt = Math.max(0, now - last); last = now;
    S.pos = Math.max(0, Math.min(S.long, S.pos + rate * dt));
    if (S.held) { rate += (want - rate) * Math.min(1, dt * 40); want *= Math.exp(-dt * 14); }
    else if (S.state === 'on') rate += Math.sign(full() - rate) * Math.min(Math.abs(full() - rate), dt * 2.6);     // spins up in under half a second
    else if (S.state === 'stopping') { rate = Math.max(0, rate - dt * 1.7); if (rate < .02) { rate = 0; cut(); S.state = 'off'; } } // and brakes like a real motor
    if (S.state === 'on' || S.state === 'stopping') {
      const d = rate < -.02 ? -1 : 1; if (d !== dir) lay(d);
      if (src) src.playbackRate.setTargetAtTime(Math.min(4, Math.abs(rate)), now, .012);
      if (!S.held && S.pos >= S.long - .03) { cut(); rate = 0; S.pos = 0; S.state = 'off'; S.ended = true; tell(); S.ended = false; return; }
    }
    tell(); if (S.state !== 'off') raf = requestAnimationFrame(frame);
  };
  const run = () => { last = Sound.ctx.currentTime; if (!raf) raf = requestAnimationFrame(frame); };
  /* play(id) puts a record on. `pause` is how long to wait for the arm to swing across. */
  const play = async (id, pause = 0, at = null) => {
    const me = ++job; Sound.wake(); Song.stop();
    if (S.id !== id) { cut(); rev = fwd = null; rate = 0; S.id = id; S.pos = 0; S.long = 0; } if (at !== null) S.pos = at;
    S.state = 'wait'; S.failed = false; tell(); const t0 = performance.now();
    try { const b = await Sound.load(`audio/${id}.mp3`); if (me !== job) return; fwd = b; S.long = b.duration; } catch { if (me !== job) return; S.state = 'off'; S.failed = true; tell(); return; }
    S.state = 'cue'; tell(); const left = pause - (performance.now() - t0); if (left > 0) await new Promise(f => setTimeout(f, left)); await Sound.ctx.resume(); if (me !== job) return;
    thump(); S.state = 'on'; run(); tell();
  };
  const stop = () => { job++; if (S.state === 'on') { S.state = 'stopping'; } else if (S.state !== 'stopping') S.state = 'off'; tell(); };
  const kill = () => { job++; cut(); rate = 0; S.state = 'off'; tell(); };
  return {
    play, stop, kill, on: f => { fans.add(f); f(S); return () => fans.delete(f); }, S,
    get live() { return S.state !== 'off' && S.state !== 'stopping'; },
    toggle(id, pause) { S.id === id && this.live ? stop() : play(id, pause); },
    speed(v) { S.speed = v; tell(); },
    seek(p) { if (!S.long) return; S.pos = Math.max(0, Math.min(S.long - 1, p * S.long)); if (S.state === 'on') { dir = 0; thump(); } tell(); },
    hold() { if (S.state !== 'on') return false; S.held = true; want = 0; return true; },
    push(sec, dt) { want = Math.max(-4, Math.min(4, sec / Math.max(dt, .008))); },
    release() { S.held = false; }
  };
})();
