PAGES.volk = {
  lede: 'Over three summers I turned a company\'s sales data into something its leaders could act on.',
  facts: [['Role', 'Data and technology intern'], ['Built with', 'Python, Streamlit, Sage ERP data'], ['Used by', 'The COO and sales managers']],
  body: `
  <section class="wide"><div class="nums"><div><b>53</b><span>orders supported by the catalogs I made for key accounts</span></div><div><b>$100k+</b><span>in additional sales from those orders</span></div></div></section>
  <section class="sec"><h2>They could see that something was happening, but not why</h2><div>
    <p>Volk ran on Excel. A number would move, and nobody could follow it back to the reason.</p>
    <p>The answer was in Sage, the system the company runs on. But that data is typed in by hand, and different people did the same task in slightly different ways. Before anything could be charted, it had to agree with itself.</p></div></section>
  <section class="wide"><div class="panel">
    <h3 id="v-title"></h3><p class="note" id="v-sub"></p>
    <div class="merge" id="merge"></div>
    <div class="under"><button class="btn" id="v-go"></button><p class="note">Made-up customers and amounts. The name matching really runs in your browser.</p></div>
  </div></section>
  <section class="sec"><h2>What I built, summer by summer</h2><ol class="list">
    <li><b>2024</b><span>Product catalogs, created and delivered to key accounts.</span></li>
    <li><b>2025</b><span>An inventory management system for tracking what comes in and what goes out, plus time in purchasing alongside a manager to keep orders and stock on track.</span></li>
    <li><b>2026</b><span>An analytics dashboard on the Sage data, covering long-term revenue and sales trends, churn and employee performance. An import tool feeds it and automates the weekly and monthly reports.</span></li></ol></section>
  <section class="sec"><h2>What changed</h2><div>
    <p>The COO and sales managers can now trace a trend back several steps to see why it's happening.</p>
    <p>It changed the work itself. Sales managers adjusted which people they reached out to and how they spent their time.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s);
    const ROWS = [['Harlan Tool Co.', 4200], ['Birch & Main', 5200], ['HARLAN TOOL', 3100], ['Lakeside Fab', 3300], ['Birch and Main', 1900], ['harlan tool company', 2600], ['Lakeside Fabrication', 2900], ['BIRCH&MAIN', 1400], ['lakeside fab.', 1700]];
    const canon = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z ]/g, '').replace(/\b(co|company|inc)\b/g, '').replace(/fabrication/g, 'fab').replace(/\s+/g, ' ').trim();
    const usd = n => '$' + n.toLocaleString('en-US'), sum = a => a.reduce((x, y) => x + y[1], 0);
    const groups = Object.values(ROWS.reduce((g, r) => ((g[canon(r[0])] ??= []).push(r), g), {})).sort((a, b) => sum(b) - sum(a)), max = sum(groups[0]);
    const el = (cls, text) => { const e = document.createElement('div'); e.className = cls; e.textContent = text; box.append(e); return e; };
    const box = $('#merge'), raw = [...ROWS].sort((a, b) => b[1] - a[1]);
    const items = raw.map((r, i) => ({ r, i, name: el('m-name', r[0]), bar: el('m-bar', ''), val: el('m-val', usd(r[1])) }));
    items.forEach(o => { const s = document.createElement('span'); s.textContent = o.r[0]; o.bar.append(s); });
    const heads = groups.map(g => ({ g, name: el('m-name m-head', g[0][0].replace(/ Co\.$/, '')), val: el('m-val m-head', usd(sum(g))) }));
    let tidy = false;
    const lay = () => {
      const W = box.clientWidth, small = W < 560, L = small ? 128 : 190, R = 76, w = (W - L - R) / max, H = 36, G = 9 * H / 3;
      box.classList.toggle('tidy', tidy); box.style.height = 9 * H + 'px';
      items.forEach(o => {
        const gi = groups.findIndex(g => g.includes(o.r)), before = sum(groups[gi].slice(0, groups[gi].indexOf(o.r)));
        const x = tidy ? L + before * w : L, y = tidy ? gi * G + 18 : o.i * H + 6, h = tidy ? 48 : 24;
        o.bar.style.cssText = `transform:translate(${x}px,${y}px);width:${o.r[1] * w - (tidy ? 2 : 0)}px;height:${h}px;transition-delay:${o.i * 28}ms`;
        o.name.style.transform = `translateY(${o.i * H + 6}px)`; o.name.style.width = L - 14 + 'px'; o.val.style.transform = `translate(${L + o.r[1] * w + 10}px,${o.i * H + 6}px)`;
      });
      heads.forEach((h, i) => { h.name.style.transform = `translateY(${i * G + 30}px)`; h.name.style.width = L - 14 + 'px'; h.val.style.transform = `translate(${L + sum(h.g) * w + 10}px,${i * G + 30}px)`; });
      $('#v-title').textContent = tidy ? 'Three customers, and Harlan Tool is the biggest' : 'Nine customers, and Birch & Main looks like the biggest';
      $('#v-sub').textContent = tidy ? 'Each bar still shows the entries it came from, so you can follow a total back to its source.' : 'This is what hand-typed names do to a sales report.';
      $('#v-go').textContent = tidy ? 'Show the raw entries' : 'Match the names';
    };
    $('#v-go').onclick = () => { tidy = !tidy; lay(); };
    const size = new ResizeObserver(lay); size.observe(box); box.classList.add('still'); lay(); requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('still')));
    return () => size.disconnect();
  }
};
