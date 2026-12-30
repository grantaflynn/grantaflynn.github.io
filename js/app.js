{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, byId = Object.fromEntries(RECORDS.map(r => [r.id, r])), ORDER = RECORDS.map(r => r.id);
  const home = $('#home'), view = $('#view'), slots = $('#slots'), cap = $('#cap'), page = $('#page');
  const DISC = id => `<span class="disc"><img src="img/disc.webp" alt="" width="900" height="900"><img class="label" src="img/labels/${id}.webp" alt="" width="340" height="340"></span>`;
  const slim = matchMedia('(min-width:620px)'), COVER = id => `img/${slim.matches ? 'covers' : 'covers-wide'}/${id}.webp`; // a phone gets bigger type on its sleeves
  const PLACES = ['contact', 'books']; // spots on the home page that a link can point to
  const turn = () => Deck.S.pos * 200 % 360; // 33⅓ turns a minute is 200 degrees a second

  /* ---------- the shelf: where everything stands, in pixels from the top left of the page ---------- */
  slots.innerHTML = RECORDS.map(r => `<li><a class="slot" href="#${r.id}" data-id="${r.id}" aria-label="${r.name}. ${r.line}"><img src="${COVER(r.id)}" alt=""></a></li>`).join('');
  const slot = Object.fromEntries($$('.slot').map(e => [e.dataset.id, e]));
  let plan = null, lib = null, shown = null, flying = null, homeY = 0, lastW = 0, built = '';
  const BOARD = { top: [1.03, 1.03, 1.03, 1], front: [1.02, 1.02, 1.02, 1], cast: [.13, .10, .07, .34], shadow: [.16, .09, .04, 1], dark: .9 }; // pale oak, and the shadows on and under it
  const measure = () => {
    const W = root.clientWidth, vh = innerHeight, top = $('.hero').getBoundingClientRect().bottom + scrollY, wide = W >= 1000, phone = W < 620, side = Math.max(20, Math.min(W * .05, 56), (W - 1560) / 2), inner = W - 2 * side, count = wide ? 1 : Math.ceil(ORDER.length / (phone ? 5 : 7)), each = Math.ceil(ORDER.length / count); // as few shelves as fit
    const S = Math.round(wide ? Math.max(230, Math.min(inner * .32, vh - top - 150, 540)) : inner * (phone ? .52 : .39)), board = Math.max(11, Math.round(S * .054)), gap = (inner - S * .60 - S * .06) / (each - 1), pitch = S + board + (phone ? 44 : 60), y0 = top + (phone ? 36 : 56) + (wide ? Math.max(0, vh - top - S - board - 190) * .4 : 0);
    const rows = Array.from({ length: count }, (_, i) => ({ y: Math.round(y0 + S + i * pitch), records: ORDER.slice(i * each, (i + 1) * each), x: Array.from({ length: each }, (_, j) => side + S * .035 + j * gap) }));
    const end = rows.at(-1).y + board;
    return { W, S, gap, board, rows, left: side, right: W - side, lip: S * .05, dist: S * 4.6, eye: { x: W * .5 + inner * (wide ? .30 : .34), up: S * 1.22 }, end, H: Math.round(Math.max(end + (wide ? 130 : 60), vh)), ...BOARD };
  };
  const set = (e, b) => { for (const k in b) e.style[k] = b[k] + 'px'; };
  const lay = () => {
    if (home.hidden) return; const p = plan = measure(); set($('#space'), { height: p.end + (p.rows.length > 1 ? 40 : 100) - ($('.hero').getBoundingClientRect().bottom + scrollY) }); view.style.height = p.H + 'px';
    for (const row of p.rows) row.records.forEach((id, i) => set(slot[id], { left: row.x[i] - 3, top: row.y - p.S, width: i < row.records.length - 1 ? p.gap : p.S * .62, height: p.S })); set(cap, { top: p.end + 24, left: p.left });
    if (lib) { const key = JSON.stringify(p); if (key !== built) { built = key; lib.build(p); } }
  };
  const tell = id => { const r = byId[id]; cap.innerHTML = r ? `<b>${r.name}</b> ${r.line}` : ''; };
  for (const [type, on] of [['pointerover', 1], ['pointerout', 0], ['focusin', 1], ['focusout', 0]]) slots.addEventListener(type, e => { const a = e.target.closest('.slot'); if (!a || flying || e.pointerType === 'touch' || type === 'focusin' && !root.classList.contains('kb')) return; if (lib) lib.hover(a.dataset.id, on); tell(on ? a.dataset.id : null); });
  if (matchMedia('(hover:hover)').matches && !calm) home.addEventListener('pointermove', e => { if (lib && !flying) lib.lean(e.clientX / innerWidth - .5, .5 - e.clientY / innerHeight); });

  /* ---------- what is playing ---------- */
  let near = true, dockId = null; const see = new IntersectionObserver(es => { near = es.at(-1).isIntersecting; document.body.classList.toggle('past', !!shown && !near); paint(); }, { rootMargin: '-70px 0px 0px' });
  const paint = () => {
    const d = Deck.S, live = Deck.live, mine = shown && shown === d.id; $('#dock').hidden = !live || mine && near || !!flying;
    if (byId[d.id] && dockId !== d.id) { dockId = d.id; $('#d-disc').innerHTML = DISC(d.id); $('#d-name').textContent = byId[d.id].name; $('#d-open').href = '#' + d.id; }
    if (live) $('#dock').style.setProperty('--turn', turn().toFixed(1) + 'deg');
    if (!shown) return; const sleeve = $('.sleeve', page), go = $('#go'), on = mine && live; if (mine) sleeve.style.setProperty('--turn', turn().toFixed(1) + 'deg');
    sleeve.classList.toggle('on', on); go.classList.toggle('on', on); go.classList.toggle('wait', on && d.state === 'wait'); const say = on ? 'Stop the record' : 'Play the record'; if ($('span', go).textContent !== say) $('span', go).textContent = say;
    $('#sorry').hidden = !(d.failed && mine);
  };
  $('#d-stop').innerHTML = PLAY; $('#d-stop').onclick = () => Deck.stop();

  /* ---------- a record's own page ---------- */
  const pageHTML = r => {
    const P = PAGES[r.id] || {}, next = byId[ORDER[(ORDER.indexOf(r.id) + 1) % ORDER.length]];
    return `<div class="wrap">
      <div class="inside">
        <div class="sleeve">${DISC(r.id)}<img class="front" src="${COVER(r.id)}" alt="" width="1024" height="1024"></div>
        <div class="intro"><h1 tabindex="-1">${r.name}</h1><p class="lede">${P.lede || r.line}</p>
          <div class="acts"><button class="btn" id="go">${PLAY}<span>Play the record</span></button><p class="note">${r.plays}</p></div><p class="note" id="sorry" hidden>The record didn't load. Check your connection and press play again.</p></div>
      </div>
      ${P.meta ?? `<dl class="meta"><div><dt>When</dt><dd>${r.when}</dd></div>${(P.facts || []).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`}
      ${P.body || ''}
      <a class="next" href="#${next.id}"><img src="${COVER(next.id)}" alt="" width="1024" height="1024" loading="lazy"><span><small>Next record</small><b>${next.name}</b></span>${ARROW}</a>
    </div>`;
  };
  let leave = null, job = 0;
  const close = () => { if (leave) { leave.forEach(f => f && f()); leave = null; } Song.stop(); };
  const spot = () => { const b = $('.front', page).getBoundingClientRect(), d = $('.sleeve .disc', page).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, size: b.width, peek: (d.left + d.width / 2 - b.left) / b.width - .5 }; };
  const showPage = id => {
    const r = byId[id], fly = !shown && lib && !calm && !home.hidden && home.classList.contains('solid'), me = ++job; close(); if (!shown) homeY = scrollY; shown = id; near = true; const y = scrollY;
    page.innerHTML = pageHTML(r); page.hidden = false; page.className = ''; document.body.classList.remove('past'); $('#where').textContent = r.name; document.title = r.id === 'grant-flynn' ? 'About Grant Flynn' : r.name + ', Grant Flynn'; tell(null);
    const P = PAGES[id]; leave = [() => see.disconnect(), P && P.mount ? P.mount(page) : null]; see.observe($('.sleeve', page)); $('#go').onclick = $('.sleeve', page).onclick = () => Deck.toggle(id, 0);
    const land = () => { if (me !== job) return; flying = null; home.hidden = true; home.classList.remove('away'); document.body.classList.remove('fly'); page.classList.remove('over', 'coming'); page.style.top = ''; page.classList.add('here'); document.body.classList.add('in'); if (lib) { lib.onframe = null; lib.sleep(true); } scrollTo({ top: 0, behavior: 'instant' }); $('h1', page).focus({ preventScroll: true }); paint(); };
    if (!fly) return land();
    /* the page waits, unseen, on top of the shelf, so the record knows where to land */
    flying = id; page.classList.add('over'); page.style.top = y + $('.top').offsetHeight + 'px'; document.body.classList.add('fly'); const g = spot(); home.classList.add('away'); paint();
    lib.onframe = p => { if (p > .8) page.classList.add('coming'); if (p > .9985) land(); }; lib.pull(id, { ...g, y: g.y + y }, Deck.S.id === id ? turn() : 0);
  };
  const showHome = id => {
    const from = shown, g = from && spot(); ++job; close(); flying = null; shown = null; page.hidden = true; page.innerHTML = ''; page.className = ''; home.hidden = false; home.classList.remove('away'); document.body.classList.remove('in', 'fly', 'past'); document.title = 'Grant Flynn';
    if (PLACES.includes(id)) $('#' + id).scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: homeY, behavior: 'instant' });
    lay(); if (lib) { lib.onframe = null; lib.sleep(false); lib.lean(0, 0); if (from) lib.put(from, { ...g, y: Math.max(-g.size * .6, g.y) + scrollY }, Deck.S.id === from ? turn() : 0); }
    if (from) slot[from].focus({ preventScroll: true }); paint();
  };
  const route = first => {
    const id = location.hash.slice(1); if (byId[id]) { if (shown !== id) showPage(id); else if (!first) scrollTo({ top: 0 }); return; }
    if (shown) return showHome(id); if (PLACES.includes(id)) $('#' + id).scrollIntoView(); else if (!first) scrollTo({ top: 0 });
  };
  addEventListener('hashchange', () => route(false));
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && shown && a.hash === '#contact') { e.preventDefault(); return $('#contact').scrollIntoView(); } if (a && !e.defaultPrevented && a.getAttribute('href') === location.hash) { e.preventDefault(); route(false); } });
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; if (shown) { if (e.key === 'Escape') location.hash = 'records'; else if (e.key === ' ' && (e.target === document.body || e.target.matches('h1'))) { e.preventDefault(); Deck.toggle(shown, 0); } return; }
    const i = ORDER.indexOf(document.activeElement?.dataset?.id), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i >= 0 && d) { e.preventDefault(); slot[ORDER[(i + d + ORDER.length) % ORDER.length]].focus(); }
  });

  /* ---------- contact ---------- */
  $('#copy').onclick = async () => {
    const b = $('#copy'); let ok = true;
    try { await navigator.clipboard.writeText('grantaflynn@gmail.com'); } catch { ok = false; const r = document.createRange(); r.selectNodeContents($('.mail a')); getSelection().removeAllRanges(); getSelection().addRange(r); }
    b.textContent = ok ? 'Copied' : 'Selected, now copy it'; setTimeout(() => b.textContent = 'Copy address', 1800);
  };

  /* ---------- open the doors ---------- */
  const down = () => root.classList.toggle('down', scrollY > 6); addEventListener('scroll', down, { passive: true }); down();
  addEventListener('keydown', () => root.classList.add('kb'), true); addEventListener('pointerdown', () => root.classList.remove('kb'), true);
  lay(); lastW = innerWidth; let wait = 0; addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(hover:none)').matches) return; lastW = innerWidth; clearTimeout(wait); wait = setTimeout(lay, 90); }); // a phone's address bar sliding away is not a resize
  Deck.on(paint); route(true); document.fonts.ready.then(lay);
  (async () => {
    try {
      const l = await Library.make({ canvas: view, ids: ORDER, calm }); await Promise.all([l.picture('board', 'img/oak.webp'), ...ORDER.map(id => l.picture(id, COVER(id)))]); lib = l; if (shown) lib.sleep(true); lay();
      if (!calm) lib.lean(-.9, 0, true); requestAnimationFrame(() => requestAnimationFrame(() => { home.classList.add('solid'); lib.lean(0, 0); })); await l.picture('disc', 'img/disc.webp'); for (const id of ORDER) await l.picture('label-' + id, `img/labels/${id}.webp`);
    } catch (e) { console.warn('The flat shelf stays:', e.message); }
  })();
}
