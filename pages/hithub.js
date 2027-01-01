PAGES.hithub = {
  lede: 'Version control for music producers. My fellow developers know GitHub and its workflow like the back of their hand, but making music is an equally creative and iterative process, so why shouldn’t a similar tool exist?',
  facts: [['Role', 'Founder and developer'], ['Built with', 'React, FastAPI, PostgreSQL'], ['Status', 'In active development']],
  body: `
  <section class="wide"><figure><img class="shot" src="img/hithub-midnight-drive.webp" width="2200" height="1480" alt="A HitHub project called Midnight Drive, with two branches, main and radio-edit. Its files are sorted into audio, sessions, images and documents, beside a team of three and a summary of the project"><figcaption class="note">HitHub, holding a song. Each part is a file.</figcaption></figure></section>
  <section class="sec"><h2>It started with my uncle.</h2><div>
    <p>I love making music with him. But every bit of progress meant saving the file and emailing it, and the old copies stayed behind on each machine. We had as many versions of a song as we’d had exchanges. As we became busy, these inconveniences turned into a roadblock, but I did not want to lose the fun we shared through production.</p>
    <p>Programmers solved this years ago. Musicians mostly haven’t been given the same tools, so I started building them.</p></div></section>
  <section class="wide"><a class="visit hh" href="https://hithub-one.vercel.app" target="_blank" rel="noopener"><img src="img/hithub-card.jpg" width="1600" height="840" alt="HitHub, now in beta: The missing tool for music producers."><div><img class="logo" src="img/hithub-logo.svg" width="662" height="160" alt="HitHub"><span class="btn">Visit HitHub${ARROW}</span></div></a></section>
  <section class="wide"><div class="panel">
    <h3>One song, five versions.</h3><p class="note">Iterate, revert, experiment.</p>
    <div class="versions"><div class="commits" id="commits"></div><div class="stems player" id="stems"></div></div>
  </div></section>
  <section class="sec"><h2>What it does</h2><ul class="list">
    <li><b>Keeps history</b><span>Upload a file again and the old one becomes a version you can go back to.</span></li>
    <li><b>Branches and merges</b><span>Try an idea on the side, then bring it back into the song when it works.</span></li>
    <li><b>Takes any session</b><span>Logic Pro, Ableton, FL Studio, Pro Tools and more, along with audio, stems and MIDI.</span></li>
    <li><b>Plays in the browser</b><span>Listen to a file without opening the software that made it.</span></li></ul></section>
  <section class="wide pair"><figure><div class="tray"><img class="tall" src="img/hithub-history.jpg" width="1000" height="978" loading="lazy" alt="Version history for chords.wav, with a button to go back to the earlier version"></div><figcaption class="note">Two versions of the chords, one click apart.</figcaption></figure><figure><div class="tray"><img src="img/hithub-merge.jpg" width="1120" height="784" loading="lazy" alt="Merging the melody-idea branch into main, with melody.wav about to be added"></div><figcaption class="note">Bringing the melody back into the song.</figcaption></figure></section>
  <section class="sec"><h2>Doing every job myself</h2><div>
    <p>I’m the only person in every phase: design, front end, back end, hosting and brand. That meant learning to answer open questions with structure. I have learned to be consistent, to solve problems, to ask for help, and to try things rather than waiting for the “perfect” idea.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s), [FROM, TO] = Song.LOOP;
    const V = [['Rough idea', 'Chords only', ['rhodes'], 0], ['Add drums', 'Now it moves', ['rhodes', 'drums'], 0], ['Bass from a collaborator', 'No email involved', ['rhodes', 'drums', 'bass'], 0], ['Try a melody, no drums', 'On its own branch', ['rhodes', 'bass', 'lead'], 1], ['Merge the melody', 'The drums stay too', ['rhodes', 'drums', 'bass', 'lead'], 0]];
    const G = ['M20 32V64', 'M20 0V64', 'M20 0V64M20 32C20 54 44 42 44 64', 'M20 0V64M44 0V64', 'M20 0V32M44 0C44 22 20 10 20 32'];
    const NAME = { rhodes: 'Chords', drums: 'Drums', bass: 'Bass', lead: 'Melody' };
    let v = 4, on = false;
    $('#commits').innerHTML = V.map(([n, x, , b], i) => `<button data-i="${i}"><svg class="graph" viewBox="0 0 64 64" aria-hidden="true"><path d="${G[i]}"/><circle cx="${b ? 44 : 20}" cy="32" r="6"/></svg><span><b>${n}</b><span>${x}</span></span>${PLAY}</button>`).join('');
    $('#stems').innerHTML = Object.keys(NAME).map(p => `<div data-p="${p}"><span>${NAME[p]}</span><span class="lane"><span class="clip"><span class="base">${NOTES_SVG(p, FROM, TO)}</span><span class="fill">${NOTES_SVG(p, FROM, TO)}</span></span></span></div>`).join('');
    const look = () => {
      [...$('#commits').children].forEach((b, i) => { b.setAttribute('aria-pressed', i === v); b.classList.toggle('on', on && i === v); });
      [...$('#stems').children].forEach(d => d.classList.toggle('gone', !V[v][2].includes(d.dataset.p))); $('#stems').classList.toggle('live', on);
      if (!on) $('#stems').querySelectorAll('.clip').forEach(c => c.style.setProperty('--p', 1));
    };
    $('#commits').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i;
      if (on && i === v) return Song.stop(); v = i; if (on) return look();
      Song.play({ parts: () => V[v][2], also: Object.keys(NAME), onStop: () => { on = false; look(); }, onTick: p => { const x = (p - FROM) / (TO - FROM); $('#stems').style.setProperty('--x', x); $('#stems').querySelectorAll('.clip').forEach(c => c.style.setProperty('--p', x)); } });
      on = true; look();
    };
    look();
  }
};
