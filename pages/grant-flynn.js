PAGES['grant-flynn'] = {
  lede: 'I like the spot where business and software meet, and I make music when I\'m away from both.',
  facts: [['Studying', 'Data science, University of Michigan'], ['Based in', 'Ann Arbor, Michigan']],
  body: `
  <section class="sec"><h2>About me</h2><div>
    <p>I'm a junior at Michigan, studying data science with a minor in entrepreneurship. Building software from the ground up has taught me most of what I know about solving problems. I care more about learning how to learn something than about any one tool.</p>
    <p>Away from the keyboard I'm at another one. I play piano and produce music, and I play soccer and golf.</p></div></section>
  <section class="sec"><h2>What I use</h2><dl class="facts">
    <div><dt>Languages</dt><dd>Python, C++, R, JavaScript, SQL, HTML and CSS</dd></div>
    <div><dt>Building</dt><dd>React, Three.js, FastAPI, PostgreSQL, Streamlit, GitHub</dd></div>
    <div><dt>Data</dt><dd>Pandas, NumPy, PyTorch, TensorFlow, Keras, Tableau, Excel</dd></div>
    <div><dt>AI tools</dt><dd>Claude, Claude Code, Codex, Cursor, OpenClaw, Grok</dd></div></dl></section>
  <section class="sec"><h2>Play along</h2><div><p>Start the band, then press any key. The yellow dots move with the chords, so you can't go far wrong.</p><button class="btn" id="band"></button></div></section>
  <section class="wide" style="padding-top:36px"><div class="piano" id="piano"></div><p class="note keys-only">Your computer keyboard works too. The letters are on the keys.</p></section>`,
  mount(root) {
    const LETTERS = 'awsedftgyhujkolp;', WHITE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16], piano = root.querySelector('#piano'), band = root.querySelector('#band'), off = new AbortController(), listen = (e, f) => addEventListener(e, f, { signal: off.signal });
    const NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
    piano.innerHTML = [...LETTERS].map((k, i) => { const w = WHITE.includes(i), n = WHITE.filter(x => x < i).length; return `<button class="${w ? 'w' : 'k'}" data-i="${i}" aria-label="${NAMES[i % 12]}"${w ? '' : ` style="left:${n * 10}%"`}><i></i><span class="keys-only">${k.toUpperCase()}</span></button>`; }).join('');
    const key = i => piano.querySelector(`[data-i="${i}"]`), hit = i => { Song.key(60 + i); const k = key(i); k.classList.add('on'); clearTimeout(k.t); k.t = setTimeout(() => k.classList.remove('on'), 200); };
    const under = e => document.elementFromPoint(e.clientX, e.clientY)?.closest('#piano button')?.dataset.i;
    let held, near = false, chord = null, jam = false;
    piano.onpointerdown = e => { const i = under(e); if (i === undefined) return; e.target.releasePointerCapture?.(e.pointerId); held = i; hit(+i); };
    piano.onpointermove = e => { if (held === undefined) return; const i = under(e); if (i !== undefined && i !== held) { held = i; hit(+i); } };
    listen('pointerup', () => held = undefined); listen('pointercancel', () => held = undefined);
    piano.onclick = e => { const b = e.target.closest('button'); if (e.detail === 0 && b) hit(+b.dataset.i); };
    const see = new IntersectionObserver(e => { near = e[0].isIntersecting; if (near) Sound.load(SCORE.keys.file).catch(() => { }); }); see.observe(piano);
    listen('keydown', e => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !near || e.key.length > 1) return; const i = LETTERS.indexOf(e.key.toLowerCase()); if (i >= 0) hit(i); });
    const look = on => { band.classList.toggle('on', on); band.innerHTML = PLAY + `<span>${on ? 'Stop the band' : 'Start the band'}</span>`; if (!on) piano.querySelectorAll('.fits').forEach(k => k.classList.remove('fits')); }; look(false);
    band.onclick = () => {
      if (jam) return Song.stop(); chord = null;
      Song.play({
        parts: () => ['rhodes', 'bass', 'drums'], onStop: () => { jam = false; look(false); }, onWait: w => band.classList.toggle('wait', w), fail: () => { band.querySelector('span').textContent = "The band didn't load. Try again"; },
        onTick: p => { const c = SCORE.fits.findLast(f => f[0] <= p) || SCORE.fits[0]; if (c === chord) return; chord = c; for (let i = 0; i < 17; i++) key(i).classList.toggle('fits', c[1].includes(i)); }
      });
      jam = true; look(true);
    };
    return () => { off.abort(); see.disconnect(); };
  }
};
