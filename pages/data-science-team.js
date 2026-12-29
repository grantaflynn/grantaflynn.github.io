PAGES['data-science-team'] = {
  lede: 'Hospitals waste supplies that nearby clinics need. We\'re building the platform that moves them, and I built its search.',
  facts: [['Role', 'Developer on the project team'], ['Built with', 'Python, React'], ['Partners', 'InterAid and Michigan Medicine']],
  body: `
  <section class="wide"><div class="panel">
    <form class="find" id="find"><label>Item<input id="qi" value="nitrile gloves" autocomplete="off" spellcheck="false"></label><label>Size<input id="qs" value="large" autocomplete="off" spellcheck="false"></label><label>Detail<input id="qd" value="" placeholder="sterile" autocomplete="off" spellcheck="false"></label></form>
    <div class="tries"><span>Try</span><button data-q="syringe|10 cc|">10 cc syringe</button><button data-q="gauze|4x4|sterile">Sterile 4x4 gauze</button><button data-q="foley catheter|16 fr|">16 FR Foley catheter</button><button data-q="mask|small|">Small mask</button></div>
    <ol class="hits" id="hits" aria-live="polite"></ol>
    <p class="note" style="margin-top:22px">A small rebuild for this page, with made-up stock. The yellow marks show which words matched.</p>
  </div></section>
  <section class="sec"><h2>Every hospital labels things its own way</h2><div>
    <p>The same box might be "GLOVE NITRL LG 100/BX" in one place and "Exam gloves, large" in another. A plain search misses supplies that are sitting right there, and a clinic that can't find a supply can't ask for it.</p>
    <p>So the search takes a few extra details from the person looking, compares each one with the label, and weighs them. The item counts most, then the size, then everything else. What comes out is a ranked guess at what they meant.</p></div></section>
  <section class="sec"><h2>What it earned</h2><div class="nums"><div><b>$10,000</b><span>in funding from the University of Michigan Surgical Department, for the team's work</span></div></div></section>
  <section class="sec"><h2>Past the code</h2><div>
    <p>I've spent time with our project manager and first clients, and worked with a local clinic to learn what it needs and plan for our first active user.</p>
    <p>We also presented the tool to industry professionals and other teams at a University of Michigan data science event.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s);
    const STOCK = ['GLOVE NITRL LG 100/BX', 'Exam gloves, latex, large', 'Gloves nitrile sz M', 'Surgical glove STRL nitrile large', 'SYR 10ML LUER LOCK', 'Syringe 10 cc w/ needle, sterile', 'Syringe 3 mL', 'Gauze pad 4x4 sterile', 'GZ SPONGE 4X4 NS', 'Gauze roll 2 in', 'FOLEY CATH 16FR', 'Catheter, foley, 14 Fr', 'IV catheter 20G', 'Mask, surgical, adult', 'MSK N95 SM'];
    const SYN = { nitrl: 'nitrile', lg: 'large', l: 'large', m: 'medium', med: 'medium', sm: 'small', s: 'small', syr: 'syringe', cc: 'ml', gz: 'gauze', cath: 'catheter', strl: 'sterile', msk: 'mask', ns: 'nonsterile', gloves: 'glove', masks: 'mask', syringes: 'syringe', catheters: 'catheter', pads: 'pad' };
    const norm = w => SYN[w.toLowerCase()] || w.toLowerCase(), words = s => (s.match(/[a-z]+|\d+/gi) || []).map(norm);
    const pairs = w => { const a = new Set(), p = ` ${w} `; for (let i = 0; i < p.length - 1; i++) a.add(p.slice(i, i + 2)); return a; };
    const alike = (a, b) => { if (a === b) return 1; if (/\d/.test(a + b)) return 0; if (a.length > 2 && b.startsWith(a)) return .85; const x = pairs(a), y = pairs(b); let n = 0; x.forEach(g => y.has(g) && n++); const d = 2 * n / (x.size + y.size); return d > .55 ? d : 0; };
    const field = (q, it) => q.reduce((s, w) => s + Math.max(0, ...it.map(i => alike(w, i))), 0) / q.length;
    const search = () => {
      const f = [['#qi', 5], ['#qs', 3], ['#qd', 2]].map(([i, w]) => [words($(i).value), w]).filter(x => x[0].length), all = f.flatMap(x => x[0]), tot = f.reduce((a, x) => a + x[1], 0);
      const r = f.length ? STOCK.map(n => { const it = words(n); return [n, f.reduce((a, [q, w]) => a + w * field(q, it), 0) / tot]; }).filter(x => x[1] > .25).sort((a, b) => b[1] - a[1]).slice(0, 5) : [];
      const mark = n => n.replace(/[a-z]+|\d+/gi, w => all.some(q => alike(q, norm(w)) > 0) ? `<mark>${w}</mark>` : w);
      $('#hits').innerHTML = r.map(([n, s]) => `<li><span>${mark(n)}</span><span>${Math.round(s * 100)}% match</span><i><b style="width:${s * 100}%"></b></i></li>`).join('') || `<li class="none">${f.length ? 'Nothing close in this stock. Try gloves, syringes, gauze, catheters or masks.' : 'Type an item to search the stock.'}</li>`;
    };
    $('#find').oninput = search; $('#find').onsubmit = e => e.preventDefault();
    $('.tries').onclick = e => { const q = e.target.dataset.q; if (!q) return; ['#qi', '#qs', '#qd'].forEach((i, k) => $(i).value = q.split('|')[k]); search(); };
    search();
  }
};
