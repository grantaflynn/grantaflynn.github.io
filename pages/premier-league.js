PAGES['premier-league'] = {
  lede: 'I trained three models on 26 seasons of soccer to see if they could out-predict the bookmakers. They couldn\'t, and the reason is the interesting part.',
  facts: [['Role', 'Personal project'], ['Built with', 'Python, scikit-learn, Pandas'], ['Code', '<a href="https://github.com/grantaflynn/epl-match-prediction" target="_blank" rel="noopener">The full notebook on GitHub</a>']],
  body: `
  <section class="wide"><div class="panel">
    <h3>Pick a match</h3><p class="note">This is the simplest model in the project. It only knows how strong each team was at the end of 2025-26.</p>
    <div class="fixture"><label>Home<select id="f-h"></select></label><span>against</span><label>Away<select id="f-a"></select></label></div>
    <div class="odds" id="odds" aria-live="polite"></div>
    <p class="note" id="f-say"></p></div></section>
  <section class="sec"><h2>How often each one was right</h2><div><div class="league" id="league"></div>
    <p class="note" style="margin-top:18px">760 matches from 2024-25 and 2025-26 that no model had seen. My three models are in yellow.</p></div></section>
  <section class="sec"><h2>One number did the work of 148</h2><div>
    <p>I gave the models 148 facts about each match: form, shots, league position, rest days, head-to-head records. They beat always guessing a home win by about 9 points.</p>
    <p>Then I compared them with a model that sees a single number, the gap between the two teams' ratings. It did just as well. Most of what can be predicted about a match is how good the two teams are.</p>
    <p>The bookmakers stayed ahead. Their odds know about injuries, lineups and team news, and my data didn't.</p></div></section>
  <section class="sec"><h2>Keeping the test fair</h2><div>
    <p>Matches happen in order, so the models only ever trained on the past and were checked on what came next. Every feature uses only what was known before kickoff. The final two seasons were scored once, at the very end.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s);
    const ELO = { 'Arsenal': 1711, 'Man City': 1687, 'Man United': 1600, 'Liverpool': 1582, 'Bournemouth': 1560, 'Aston Villa': 1557, 'Brighton': 1519, 'Brentford': 1512, 'Chelsea': 1505, "Nott'm Forest": 1503, 'Newcastle': 1501, 'Fulham': 1490, 'Everton': 1474, 'Crystal Palace': 1465, 'Leeds': 1438, 'West Ham': 1436, 'Sunderland': 1432, 'Tottenham': 1420, 'Wolves': 1335, 'Burnley': 1272 };
    /* the notebook's rating-only logistic regression: [slope, intercept] for home win, draw, away win */
    const M = [[.0037215733, .3567609910], [.0000234668, -.1784589089], [-.0037450402, -.1783020822]];
    const opts = Object.keys(ELO).sort().map(t => `<option>${t}</option>`).join('');
    $('#f-h').innerHTML = $('#f-a').innerHTML = opts; $('#f-h').value = 'Arsenal'; $('#f-a').value = 'Liverpool';
    const run = e => {
      const h = $('#f-h'), a = $('#f-a'); if (h.value === a.value) { const other = e && e.target === h ? a : h; other.value = other.value === 'Arsenal' ? 'Man City' : 'Arsenal'; }
      const d = ELO[h.value] - ELO[a.value], x = M.map(([k, b]) => Math.exp(k * d + b)), s = x[0] + x[1] + x[2], p = x.map(v => v / s), best = p.indexOf(Math.max(...p));
      const r = p.map(v => Math.round(v * 100)); r[best] += 100 - r[0] - r[1] - r[2];
      $('#odds').innerHTML = [`${h.value} win`, 'Draw', `${a.value} win`].map((n, i) => `<div class="${i === best ? 'best' : ''}" style="flex-grow:${p[i]}"><b>${r[i]}%</b><span>${n}</span></div>`).join('');
      $('#f-say').textContent = `${h.value} are rated ${ELO[h.value]} and ${a.value} ${ELO[a.value]}. Playing at home is part of the estimate, so try swapping them.`;
    };
    $('#f-h').onchange = $('#f-a').onchange = run; run();
    $('#league').innerHTML = [['Bookmakers', 51.6], ['Decision tree', 51.2, 1], ['Boosted trees', 50.8, 1], ['Random forest', 50.5, 1], ['Team ratings only', 50.4], ['Always pick the home team', 41.7]].map(([n, v, m]) => `<div class="${m ? 'mine' : ''}"><span>${n}</span><i><b style="width:${v}%"></b></i><span>${v.toFixed(1)}%</span></div>`).join('');
  }
};
