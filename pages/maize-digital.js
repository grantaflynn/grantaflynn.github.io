PAGES['maize-digital'] = {
  lede: 'A web studio for small businesses. <span style="white-space:nowrap">Co-founded</span> with my roommate.',
  facts: [['Role', 'Co-founder, with Anirudh Srinivasan'], ['Based in', 'Ann Arbor, Michigan'], ['Visit', '<a href="https://maizedigitalstudio.com" target="_blank" rel="noopener">maizedigitalstudio.com</a>']],
  body: `
  <section class="say">
    <p>Building a pretty website with cool animations can now be done with one prompt from your phone. So the value is in determining what functional changes can be made in a business’ digital presence to solve a business problem. Websites are not tech challenges, they are business challenges.</p></section>
  <section class="wide"><a class="visit mz" href="https://maizedigitalstudio.com" target="_blank" rel="noopener"><img src="img/maize-card.jpg" width="1200" height="630" alt="Maize Digital: Look as good online as you do in person, above three of the studio’s concept sites"><div><img class="logo" src="img/maize-logo.svg" width="298" height="98" alt="Maize Digital"><span class="btn">Visit maizedigitalstudio.com${ARROW}</span></div></a></section>
  <section class="sec"><h2>Good businesses with websites that let them down</h2><div>
    <p>We kept seeing great small businesses held back by an outdated website, or by none at all. So we started a studio to fix that, and to help with the technology and daily operations behind the site too.</p></div></section>
  <section class="wide"><div class="sites"><div class="tabs" role="tablist" aria-label="Concept sites" id="tabs"></div><figure><img class="shot" id="site" width="1280" height="800" alt=""><figcaption><b id="site-name"></b><span id="site-why"></span><a class="link" id="site-go" target="_blank" rel="noopener">Open the full site</a></figcaption></figure></div></section>
  <section class="sec"><h2>Three concepts in place of a thin portfolio</h2><div>
    <p>A new studio has nothing to show. We didn’t want to hide that, so we built three complete sites for three imaginary businesses, each designed around the one thing its customers come to do.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s);
    const S = [['harvest', 'Cafe', 'Harvest Coffee Co.', 'People open a cafe site to check what you serve and when you’re open. Both are one tap away.'], ['foxglove', 'Shop', 'Foxglove & Co.', 'A home goods shop where the products lead, with filters, a lookbook and clear stock labels.'], ['northoak', 'Home services', 'NorthOak Heating & Cooling', 'When the heat is out, nobody wants to read. The phone number, flat-rate prices and quote form come first.']];
    $('#tabs').innerHTML = S.map(([k, n], i) => `<button role="tab" data-i="${i}">${n}</button>`).join('');
    const pick = i => { const [k, , n, w] = S[i]; [...$('#tabs').children].forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; }); $('#site').src = `img/maize-${k}.jpg`; $('#site').alt = `The home page of ${n}, a concept site`; $('#site-name').textContent = n; $('#site-why').textContent = w; $('#site-go').href = `https://maizedigitalstudio.com/demos/${k}`; };
    $('#tabs').onclick = e => { if (e.target.dataset.i) pick(+e.target.dataset.i); };
    $('#tabs').onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const i = (+e.target.dataset.i + d + S.length) % S.length; pick(i); $('#tabs').children[i].focus(); };
    pick(0); S.forEach(([k]) => { new Image().src = `img/maize-${k}.jpg`; });
  }
};
