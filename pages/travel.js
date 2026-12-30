/* One album per trip, in the order they show on the page. Add a trip by adding a line to ALBUMS.
   Each photo: src (the large file; a smaller copy sits beside it as <name>-s.webp), its width and height, what it shows,
   and at: the part to keep in view while the photo is a strip (across, down). An open photo is never cropped. */
{
  const ALBUMS = [
    { trip: 'Laguna Beach 2026', photos: [
      { src: 'img/travel/laguna-beach-1', w: 1900, s: 1050, h: 1425, at: '52% 62%', alt: 'A sandy path through green brush on a bluff, opening onto a deep blue ocean' },
      { src: 'img/travel/laguna-beach-2', w: 960, s: 720, h: 1280, at: '70% 66%', alt: 'A wooden chess set in mid-game on a striped towel by a pool, beside a pair of suede clogs' },
      { src: 'img/travel/laguna-beach-3', w: 1900, s: 1050, h: 1425, at: '46% 36%', alt: 'The sun setting over the ocean behind tall palm trees, with red flowers in front' }] },
    { trip: 'Italy 2026', photos: [
      { src: 'img/travel/italy-1', w: 960, s: 720, h: 1280, at: '52% 60%', alt: 'A soccer stadium filling up before a match, with the teams lined up on the field' },
      { src: 'img/travel/italy-2', w: 960, s: 720, h: 1280, at: '30% 40%', alt: 'The Colosseum in Rome at night, its arches lit in gold against a deep blue sky' },
      { src: 'img/travel/italy-3', w: 1200, s: 720, h: 1600, at: '30% 60%', alt: 'Clear green water below a dark cliff, with a town on the hills across the bay' }] },
    { trip: 'Vancouver 2025', photos: [
      { src: 'img/travel/vancouver-1', w: 960, s: 720, h: 1280, at: '88% 100%', alt: 'Sailboats and yachts in a marina under a wide blue sky, with mountains behind' },
      { src: 'img/travel/vancouver-2', w: 1791, s: 1050, h: 1343, at: '62% 50%', alt: 'A pale green lake edged with tall grass, with forest and mountains behind' },
      { src: 'img/travel/vancouver-3', w: 1900, s: 1050, h: 1425, at: '30% 50%', alt: 'Glass towers above a harbor full of white boats, reflected in dark water' }] }
  ];
  const frame = (p, i, n) => `<button class="frame" style="--r:${(p.w / p.h).toFixed(4)}" aria-label="Photo ${i + 1} of ${n}: ${p.alt}"><img src="${p.src}.webp" srcset="${p.src}-s.webp ${p.s}w, ${p.src}.webp ${p.w}w" sizes="(max-width:600px) 100vw, (max-width:1300px) 66vw, 800px" width="${p.w}" height="${p.h}" alt="" loading="lazy" draggable="false" style="object-position:${p.at}"></button>`;
  const album = a => `<section class="wide album"><div class="album-top"><h2>${a.trip}</h2><span class="note count" aria-live="polite"></span><button class="turn back-one" aria-label="Previous photo">${ARROW}</button><button class="turn" aria-label="Next photo">${ARROW}</button></div><div class="frames">${a.photos.map((p, i) => frame(p, i, a.photos.length)).join('')}</div></section>`;
  PAGES.travel = {
    lede: 'The value of traveling is to try and understand how much more there is to the world than what any one person knows.', meta: '', // no row of facts; Grant left them blank
    body: `${ALBUMS.map(album).join('')}
  <section class="sec"><h2>My most notable travel experience</h2><div>
    <p>My most notable and memorable travel experience is not meeting my best friend, it’s not exploring a new culture, or learning an important life lesson. It was going to watch Manchester United play at their home stadium, Old Trafford, in England. My love for that team is like no other, and that’s all it was. It was just fun!</p></div></section>`,
    mount(root) {
      root.querySelectorAll('.album').forEach(box => {
        const all = [...box.querySelectorAll('.frame')], strip = box.querySelector('.frames'), n = all.length; let now = 0, from = null, swiped = false;
        const open = i => { now = (i + n) % n; all.forEach((f, k) => { f.classList.toggle('on', k === now); f.setAttribute('aria-current', k === now); }); box.querySelector('.count').textContent = `${now + 1} / ${n}`; };
        // tap a strip to open it, or the open photo for the next one
        all.forEach((f, i) => f.onclick = () => { if (!swiped) open(i === now ? i + 1 : i); });
        const [back, next] = box.querySelectorAll('.turn'); back.onclick = () => open(now - 1); next.onclick = () => open(now + 1);
        box.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); open(now + d); if (e.target.matches('.frame')) all[now].focus(); };
        strip.onpointerdown = e => { from = [e.clientX, e.clientY]; swiped = false; };
        strip.onpointerup = e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; from = null; if (Math.abs(x) > 36 && Math.abs(x) > Math.abs(y) * 1.4) { swiped = true; open(now + (x < 0 ? 1 : -1)); setTimeout(() => swiped = false, 60); } };
        strip.onpointercancel = () => from = null;
        open(0);
      });
    }
  };
}
