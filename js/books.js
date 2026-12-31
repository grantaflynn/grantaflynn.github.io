/* The bookshelf under the records. books.txt is the list; this file gives every line a book of its own,
   works out how the light falls on the shelf, and draws it. One unit is one CSS pixel, as on the record shelf. */
{
  const box = document.querySelector('#books'), root = document.documentElement, $ = s => box.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;

  /* ---------- the list ---------- */
  const read = text => text.split(/\r?\n/).map(l => l.trim()).filter(l => l && l[0] !== '#').map(l => { const [title, author = '', ...note] = l.split('|').map(s => s.trim()); const said = note.join(' | '); return { title, author, note: said, now: /\bcurrently reading\b/i.test(said) }; }).filter(b => b.title);

  /* ---------- how each book looks. The title decides, so a book keeps its look wherever it stands ---------- */
  const COLORS = [ // cloth or paper, and the ink on it
    ['#22304d', '#eee5d0'], ['#d8ccb4', '#2b2620'], ['#9f4329', '#f3e7d3'], ['#2d4638', '#e9e0c6'], ['#eae4d6', '#8d3a24'], ['#2a2a2c', '#f0c33c'], ['#8fa8ba', '#1c2b3c'], ['#5b1f2b', '#e2c07c'],
    ['#dda51c', '#251f12'], ['#c48b6a', '#2e1a10'], ['#8a977a', '#1f2a1d'], ['#483352', '#eadbe2'], ['#f1eee7', '#1d1d1d'], ['#3c5f73', '#f1e9d8']];
  const seedOf = s => { let h = 2166136261; for (const c of s.toLowerCase()) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  const dress = list => { let last = [-1, -1]; return list.map(b => {
    const r = seedOf(b.title), short = b.title.length > 26 && b.title.includes(':') ? b.title.split(':')[0] : b.title; let color = r() * COLORS.length | 0; while (last.includes(color)) color = (color + 1) % COLORS.length; last = [last[1], color];
    return { ...b, spine: short, paint: COLORS[color], cloth: r() < .6, tall: [.80, .85, .885, .93, .965, 1][r() * 6 | 0], thick: mix(.098, .150, r()) + clamp((short.length - 16) / 30) * .03, serif: r() < .5, caps: short.length < 15 && r() < .5, plan: r() * 4 | 0, back: r(), slack: r() }; }); };

  /* ---------- a scrap of cloth and a scrap of paper to print on ---------- */
  const scrap = cloth => {
    const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d'), d = g.createImageData(n, n), r = seedOf(cloth ? 'cloth' : 'paper'), warp = Array.from({ length: n }, r), weft = Array.from({ length: n }, r);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, over = (x + y) % 2; let v = cloth ? 128 + (over ? warp[x] - .5 : weft[y] - .5) * 26 + (over ? 8 : -8) + (r() - .5) * 34 : 128 + (r() - .5) * 9; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  };
  let scraps = null; const FACE = b => b.serif ? ['500', 'Newsreader, Georgia, serif', 0] : ['600', 'Geist, Helvetica, Arial, sans-serif', -.02];
  const surface = (b, w, h, k) => { // a flat piece in the book's own color, at k dots to the pixel
    const c = Object.assign(document.createElement('canvas'), { width: Math.max(2, Math.round(w * k)), height: Math.round(h * k) }), g = c.getContext('2d'); g.fillStyle = b.paint[0]; g.fillRect(0, 0, c.width, c.height); g.scale(c.width / w, c.height / h); return [c, g];
  };
  const finish = (b, c, g, w, h) => { scraps ||= [scrap(false), scrap(true)]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = b.cloth ? .62 : .5; g.fillStyle = g.createPattern(scraps[+b.cloth], 'repeat'); g.fillRect(0, 0, c.width, c.height); return c; };
  const fit = (g, b, text, size, room, least) => { const [weight, family, track] = FACE(b); do { g.font = `${weight} ${size}px ${family}`; g.letterSpacing = (b.caps ? .06 : track) * size + 'px'; } while (g.measureText(text).width > room && (size -= .5) >= least); return size; };
  const split = (g, text) => { const w = text.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = Math.max(...l.map(s => g.measureText(s).width)); if (!best || m < best[0]) best = [m, l]; } return best && best[1]; };
  const spineArt = (b, k) => {
    const { t, h } = b, [c, g] = surface(b, t, h, k), ink = b.paint[1], pad = h * .055, title = b.caps ? b.spine.toUpperCase() : b.spine, author = b.author; g.fillStyle = ink; g.strokeStyle = ink; g.textBaseline = 'alphabetic';
    const rule = (y, s) => g.fillRect(0, y, t, s); let top = pad, end = h - pad;
    if (b.plan === 0) { rule(h * .035, 1.2); rule(h * .035 + 3.4, .8); rule(h * .965, 1.2); rule(h * .965 - 3, .8); top += h * .02; end -= h * .02; }
    if (b.plan === 1) { rule(h * .90, h * .035); end = h * .87; }
    g.save(); g.translate(t / 2, 0); g.rotate(Math.PI / 2); const long = end - top, most = Math.min(t * .50, h * .078), small = Math.max(8.5, Math.min(t * .27, h * .038));
    const last = author.split(' ').filter(Boolean).pop() || '', plain = { ...b, caps: false }; let name = author, space = 0; if (author) { fit(g, plain, name, small, 1e9, 1); space = g.measureText(name).width; if (space > long * .42) { name = last; space = g.measureText(name).width; } space += h * .05; }
    let size = fit(g, b, title, most, long - space, 11), lines = [title]; if (g.measureText(title).width > long - space) { const two = split(g, title); if (two) { lines = two; size = Math.min(t * .33, 14.5); for (const l of [...two].sort((x, y) => y.length - x.length).slice(0, 1)) size = fit(g, b, l, size, long - space, 7); } }
    const up = size * (b.caps ? .36 : b.serif ? .30 : .34), step = size * 1.06, middle = b.plan === 2; const wide = Math.max(...lines.map(l => g.measureText(l).width)), x = middle ? top + (long - space - wide) / 2 : top;
    if (b.plan === 3) { g.globalAlpha = 1; g.fillStyle = ink; const m = h * .03; g.fillRect(top - m, -t / 2, wide + 2 * m, t); g.fillStyle = b.paint[0]; }
    lines.forEach((l, i) => g.fillText(l, x, up + (i - (lines.length - 1) / 2) * -step * -1)); g.fillStyle = ink;
    if (author) { const s = fit(g, plain, name, small, 1e9, 1); g.globalAlpha = .92; g.textAlign = 'right'; g.fillText(name, end, s * .33); }
    g.restore(); return finish(b, c, g, t, h);
  };
  const coverArt = (b, k) => { // only the last book on a shelf shows its cover, at a slant
    const { d, h } = b, [c, g] = surface(b, d, h, k); g.fillStyle = b.paint[1]; g.textBaseline = 'alphabetic'; const pad = d * .13, title = b.caps ? b.spine.toUpperCase() : b.spine; let size = d * .15, lines; const cut = () => { lines = ['']; g.font = `${FACE(b)[0]} ${size}px ${FACE(b)[1]}`; for (const w of title.split(' ')) { const l = lines.at(-1), n = l ? l + ' ' + w : w; if (g.measureText(n).width > d - 2 * pad && l) lines.push(w); else lines[lines.length - 1] = n; } };
    do cut(); while ((lines.length > 5 || lines.some(l => g.measureText(l).width > d - 2 * pad)) && (size -= 1) > 8); lines.forEach((l, i) => g.fillText(l, pad, h * .16 + i * size * 1.1)); g.font = `${FACE(b)[0]} ${d * .068}px ${FACE(b)[1]}`; g.fillText(b.author, pad, h * .92); return finish(b, c, g, d, h);
  };

  /* ---------- where everything stands ---------- */
  let books = [], P = null;
  const measure = () => {
    const W = root.clientWidth, side = Math.max(20, Math.min(W * .05, 56), (W - 1560) / 2), inner = W - 2 * side, H = Math.round(clamp(170 + inner * .1, 190, 326)), board = Math.max(11, Math.round(H * .07)), rows = [[]], first = Math.round(H * .10), under = Math.max(92, Math.round(H * .30)), pitch = H + board + under; let x = 0;
    for (const b of books) { b.h = Math.round(H * b.tall); b.t = Math.max(24, Math.round(H * b.thick)); b.d = b.h * .67; b.bulge = b.cloth ? b.t * .17 : b.t * .10; if (x + b.t > inner - H * .10 && x) { rows.push([]); x = 0; } b.x = side + H * .02 + x + b.t / 2; b.z = -H * .045 - b.bulge - b.back * H * .012; b.lean = 0; x += b.t + .6 + (b.slack > .86 ? 1.6 : 0); rows.at(-1).push(b); }
    const lines = rows.map((r, i) => ({ y: first + H + i * pitch, books: r }));
    for (const r of rows) { const b = r.at(-1), n = r.at(-2), end = n && n.x + n.t / 2; if (r.length > 2 && inner + side - (b.x + b.t / 2) > H * .35) { const a = b.lean = .10 + b.slack * .05, s = Math.sin(a), c = Math.cos(a); const reach = b.h * c <= n.h ? b.h * s : n.h * s / c; b.foot = end + reach + .8; } } // the last one leans on its neighbor
    return { W, side, inner, H, board, under, lip: H * .065, deep: H * 1.0, rows: lines, dist: H * 6, eye: { x: W * .5 + inner * .30, up: H * 1.34 }, tall: Math.round(lines.at(-1).y + board + Math.max(under, H * .34)), end: lines.at(-1).y + board };
  };
  /* from the book's own corner of the world to the shelf's: x across the spine, y up, z toward you */
  const place = (b, p) => b.lean ? [b.foot + (p[0] + b.t / 2) * Math.cos(b.lean) - p[1] * Math.sin(b.lean), (p[0] + b.t / 2) * Math.sin(b.lean) + p[1] * Math.cos(b.lean), p[2] + b.z] : [p[0] + b.x, p[1], p[2] + b.z];
  const turn = (b, v) => b.lean ? [v[0] * Math.cos(b.lean) - v[1] * Math.sin(b.lean), v[0] * Math.sin(b.lean) + v[1] * Math.cos(b.lean), v[2]] : v;

  /* ---------- light. From each point, look out 72 ways and add up what is there: window, room, shelf or another book ---------- */
  const LIGHT = (l => l.map(v => v / Math.hypot(...l)))([.46, .62, .64]), WAYS = Array.from({ length: 72 }, (_, i) => { const u = (i + .5) / 72, r = Math.sqrt(u), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
  const room = d => .62 + 2.3 * Math.pow(Math.max(0, d[0] * LIGHT[0] + d[1] * LIGHT[1] + d[2] * LIGHT[2]), 5) + .25 * Math.max(0, d[1]);
  const hits = (b, o, d) => { let x = o[0], y = o[1], dx = d[0], dy = d[1]; const z = o[2] - b.z; if (b.lean) { const c = Math.cos(b.lean), s = Math.sin(b.lean), ox = x - b.foot; x = ox * c + y * s - b.t / 2; y = -ox * s + y * c;[dx, dy] = [dx * c + dy * s, -dx * s + dy * c]; } else x -= b.x;
    let a = .01, e = 1e9; for (const [p, v, l, h] of [[x, dx, -b.t / 2, b.t / 2], [y, dy, 0, b.h], [z, d[2], -b.d, b.bulge * .55]]) { if (Math.abs(v) < 1e-7) { if (p < l || p > h) return false; continue; } let t0 = (l - p) / v, t1 = (h - p) / v; if (t0 > t1) [t0, t1] = [t1, t0]; if (t0 > a) a = t0; if (t1 < e) e = t1; if (a > e) return false; } return true; };
  const FULL = WAYS.reduce((s, w) => s + room(w), 0);
  const lit = (o, n, others, floor) => { const up = Math.abs(n[1]) > .9 ? [0, 0, 1] : [0, 1, 0], x = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]], l = Math.hypot(...x), X = x.map(v => v / l), Y = [n[1] * X[2] - n[2] * X[1], n[2] * X[0] - n[0] * X[2], n[0] * X[1] - n[1] * X[0]]; let s = 0;
    for (const [a, b, c] of WAYS) { const d = [0, 1, 2].map(q => X[q] * a + Y[q] * b + n[q] * c); if (others.some(k => hits(k, o, d))) { s += .16; continue; } if (!floor && d[1] < 0) { const z = o[2] + d[2] * o[1] / -d[1]; s += z < P.lip && z > -P.deep ? .50 : .66; continue; } s += room(d); } return s / FULL; };

  /* ---------- a book, as points with their light already worked out ---------- */
  const grid = (out, nx, ny, at, kind) => { const base = out.v.length / 7; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const [p, uv, l] = at(i / nx, j / ny); out.v.push(...p, ...uv, l, kind); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i; out.i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } };
  const model = (b, row, last) => {
    const out = { v: [], i: [] }, k = row.books.indexOf(b), near = row.books.filter((o, i) => o !== b && Math.abs(i - k) < 4), M = b.cloth ? 1.12 : .5, w = b.t / 2, rim = b.cloth ? 1.7 : .5, drop = b.cloth ? b.h * .014 : .4;
    const light = (p, n, soft = near) => lit(place(b, p.map((v, i) => v + n[i] * .4)), turn(b, n), soft, false), arc = (u, s = 1) => { const f = (u * 2 - 1) * M; return [w * s * Math.sin(f) / Math.sin(M), b.bulge * (Math.cos(f) - Math.cos(M)) / (1 - Math.cos(M)) - (1 - s) * w * .6, f]; };
    const S = Array.from({ length: 9 }, (_, i) => [0, .02, .08, .2, .4, .62, .82, .95, 1].map(y => { const [x, z, f] = arc(i / 8); return light([x, y * b.h, z], [Math.sin(f), 0, Math.cos(f)]); })), Y = [0, .02, .08, .2, .4, .62, .82, .95, 1];
    grid(out, 16, 8, (u, v) => { const j = Math.round(v * 8), y = Y[j], [x, z] = arc(u), a = u * 8, i = Math.min(7, a | 0); return [[x, y * b.h, z], [u, y], mix(S[i][j], S[i + 1][j], a - i)]; }, b.cloth ? 0 : 1);
    for (const s of last ? [1, -1] : [1, -1]) { const show = s > 0 && last; grid(out, 6, 6, (u, v) => { const p = [s * w, v * b.h, -u * b.d]; return [p, [u, v], light(p, [s, 0, 0])]; }, show ? 2 : 3); }
    /* the top: pages a little lower than the boards, and the edges of the boards round them */
    const topAt = (x, z) => light([x, b.h, z], [0, 1, 0]);
    const front = arc(.5)[1] - 2.2; grid(out, 2, 6, (u, v) => { const x = mix(-w + rim, w - rim, u), z = mix(front * (1 - Math.abs(u * 2 - 1) * .8), -b.d + 3, v); return [[x, b.h - drop, z], [u, v], topAt(x, z) * mix(.80, 1, Math.sin(u * Math.PI)) * mix(.72, 1, clamp(v * 5))]; }, 4);
    for (const s of [1, -1]) grid(out, 1, 5, (u, v) => { const x = s > 0 ? mix(w - rim, w, u) : mix(-w, -w + rim, u), z = -v * b.d; return [[x, b.h, z], [.5, .5], topAt(x, z) * 1.02]; }, 3);
    grid(out, 5, 1, (u, v) => { const p = [-w + rim, b.h - drop * v, -u * b.d]; return [p, [.5, .5], topAt(p[0], p[2]) * mix(.95, .6, v)]; }, 3);
    grid(out, 12, 1, (u, v) => { const a = arc(u), c = arc(u, 1 - rim / w); const x = mix(c[0], a[0], 1 - v), z = mix(a[1] - rim, a[1], 1 - v); return [[x, b.h, z], [.5, .5], topAt(x, z) * 1.04]; }, 3);
    /* the one being read has a ribbon in it. It lies flat between the pages, then turns to face the room */
    if (b.now) { const R = Math.min(b.t * .60, b.h * .080), L = Math.min(b.h * .150, P.H * 1.075 - b.h), notch = R * .42; grid(out, 8, 14, (u, v) => { const e = Math.abs(u * 2 - 1), s = v * (L - notch * (1 - e)), k = clamp(s / L), q = mix(.95, .12, k), side = (u - .5) * R, n = [Math.sin(q), 0, Math.cos(q)]; const p = [w * .04 + side * Math.cos(q), b.h - drop + s, -b.d * .17 - side * Math.sin(q) + L * .30 * k * k]; return [p, [u, v], light(p, n) * mix(.55, 1, clamp(v * 4))]; }, 9); }
    return out;
  };
  const floorOf = row => { const out = { v: [], i: [] }, Z = [P.lip, P.lip * .5, 0, -P.H * .03, -P.H * .055, -P.H * .09, -P.H * .16, -P.H * .3, -P.H * .5, -P.H * .72, -P.deep], a = row.books[0], z = row.books.at(-1), l = a.x - a.t / 2, r = (z.lean ? z.foot : z.x) + z.t / 2, X = []; for (let x = l - P.H * 1.3; x < r + P.H * 1.3; x += x < l - 20 || x > r + 20 ? 10 : 7) X.push(x);
    grid(out, X.length - 1, Z.length - 1, (u, v) => { const x = X[Math.round(u * (X.length - 1))], q = Z[Math.round(v * (Z.length - 1))], edge = clamp(Math.min(x - X[0], X.at(-1) - x) / (P.H * .5)); const s = lit([x, .3, q], [0, 1, 0], row.books.filter(b => Math.abs((b.lean ? b.foot : b.x) - x) < P.H * .9), true) / OPEN; return [[x, .15, q], [0, 0], mix(1, Math.min(1, s), edge)]; }, 5); return out; };
  const OPEN = WAYS.reduce((s, [a, b, c]) => s + room([a, c, b]), 0) / FULL;

  /* ---------- drawing ---------- */
  const VS = `#version 300 es
  in vec3 p; in vec2 q; in float l, m; uniform mat4 view, body; out vec2 uv; out vec3 at; out float li; flat out int kind; void main(){ uv=q; li=l; kind=int(m+.5); vec4 w=body*vec4(p,1.); at=w.xyz; gl_Position=view*w; }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 at; in float li; flat in int kind; out vec4 o; uniform sampler2D pic, side; uniform vec3 paint; uniform vec4 rect; uniform float k, tall;
  void main(){
    if(kind==5){ float a=(1.-pow(li,.8))*.92; o=vec4(vec3(.15,.09,.045)*a,a); return; }                                                   // the shade on the shelf
    if(kind==6||kind==7){ vec3 c=vec3(1.03,1.03,1.03)*texture(pic,vec2(at.x*rect.x+rect.z,(kind==7?at.z:at.y+rect.w)*rect.y)).rgb; float y=uv.y, l=kind==7?mix(.74,1.,smoothstep(1.,.3,y))+.05*smoothstep(.07,.0,y):mix(.80,.92,smoothstep(0.,.6,y))+.12*smoothstep(.82,.95,y)-.14*smoothstep(.08,0.,y); o=vec4(min(c*l,1.),1.); return; } // the same board as the record shelf
    if(kind==8){ float a=smoothstep(0.,1.,uv.y); a=.34*a*a*a; a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*step(.004,a); o=vec4(vec3(.13,.10,.07),1.)*max(0.,a); return; }
    float l=pow(max(li,0.),.80); vec3 c;
    if(kind==9){ float rib=.5+.5*sin(uv.y*150.), hem=smoothstep(.10,.04,min(uv.x,1.-uv.x)), sheen=smoothstep(.30,.0,abs(uv.y-.52)); c=vec3(.70,.115,.10)*(.94+.06*rib)*(1.-.14*hem)+vec3(.07,.035,.03)*sheen; o=vec4(min(c*l*1.06,1.),1.); return; }
    if(kind<=1){ c=texture(pic,uv).rgb; float e=smoothstep(.006,.0,min(uv.y,1.-uv.y)); c=mix(c,vec3(1.),e*.10); l*=1.-.30*smoothstep(.10,.0,min(uv.x,1.-uv.x)); if(kind==1){ float g=smoothstep(.34,.0,abs(uv.x-.70)); c+=vec3(.075)*g*g; } }
    else if(kind==4){ float s=fract(sin(floor(uv.x*46.)*91.7)*43758.5); c=vec3(.93,.895,.82)*(.90+.10*s); c=mix(c,paint*1.1,step(uv.y,.022)); }                      // pages, and the band at the head of them
    else { c=kind==2?texture(side,uv).rgb:paint; if(kind==2||uv.x!=.5){ float g=smoothstep(.020,.0,abs(uv.x-.062)); l*=1.-.26*g; l*=1.+.10*smoothstep(.02,.0,abs(uv.x-.092)); } }
    o=vec4(min(c*l*1.04,1.),1.);
  }`;
  const make = async canvas => {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw Error('no WebGL 2'); const oak = await new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = 'img/oak.webp'; }); let U, wood, sets = [], plate, raf = 0, then = 0;
    const shader = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const texture = (src, wrap) => { const t = gl.createTexture(), e = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); if (e) gl.texParameteri(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, wrap || gl.CLAMP_TO_EDGE); return t; };
    const mesh = o => { const a = gl.createVertexArray(), v = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.v), gl.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 1, 20], [3, 1, 24]].forEach(([n, s, at]) => { gl.enableVertexAttribArray(n); gl.vertexAttribPointer(n, s, gl.FLOAT, false, 28, at); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(o.i), gl.STATIC_DRAW); return { a, v, i, n: o.i.length }; };
    const drop = s => { for (const m of s) { gl.deleteVertexArray(m.a); gl.deleteBuffer(m.v); gl.deleteBuffer(m.i); for (const t of [m.pic, m.side]) if (t) gl.deleteTexture(t); } };
    const setUp = () => { const g = gl.createProgram(); gl.attachShader(g, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(g, shader(gl.FRAGMENT_SHADER, FS)); ['p', 'q', 'l', 'm'].forEach((n, i) => gl.bindAttribLocation(g, i, n)); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(g)); gl.useProgram(g); U = Object.fromEntries(['view', 'body', 'pic', 'side', 'paint', 'rect', 'k', 'tall'].map(n => [n, gl.getUniformLocation(g, n)])); gl.uniform1i(U.pic, 0); gl.uniform1i(U.side, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0); wood = texture(oak, gl.MIRRORED_REPEAT); };
    setUp(); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = -1; }); canvas.addEventListener('webglcontextrestored', () => { raf = 0; sets = []; plate = null; setUp(); build(); });
    const flat = (x0, x1, a, b, kind) => mesh({ v: [x0, ...a, 0, 0, 1, kind, x1, ...a, 1, 0, 1, kind, x0, ...b, 0, 1, 1, kind, x1, ...b, 1, 1, 1, kind], i: [0, 1, 2, 1, 3, 2] });
    let turnNo = 0; const build = async () => { const me = ++turnNo, fresh = []; let since = performance.now(); const rest = async () => { if (performance.now() - since > 14) { await new Promise(r => setTimeout(r)); since = performance.now(); } return me === turnNo; };
      const k = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * 1.35)), a = -P.W * .4, z = P.W * 1.4; p = P;
      for (const row of p.rows) { const set = { row, floor: null, books: [] }; fresh.push(set); if (!await rest()) return drop(fresh.flatMap(r => [r.floor, ...r.books].filter(Boolean))); set.floor = mesh(floorOf(row)); for (const [i, b] of row.books.entries()) { if (!await rest()) return drop(fresh.flatMap(r => [r.floor, ...r.books].filter(Boolean))); const last = i === row.books.length - 1; set.books.push(Object.assign(mesh(model(b, row, last)), { b, pic: texture(spineArt(b, k)), side: last ? texture(coverArt(b, 2)) : null, paint: [1, 3, 5].map(j => parseInt(b.paint[0].slice(j, j + 2), 16) / 255) })); } }
      if (plate) drop(Object.values(plate)); drop(sets.flatMap(r => [r.floor, ...r.books])); sets = fresh;
      plate = { top: flat(a, z, [0, P.lip], [0, -P.deep], 7), front: flat(a, z, [-P.board, P.lip], [0, P.lip], 6), cast: flat(a, z, [-P.board - P.H * .62, -P.deep], [-P.board, -P.deep], 8) };
      const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(7e6 / (P.W * P.tall))); canvas.width = Math.round(P.W * dpr); canvas.height = Math.round(P.tall * dpr); draw();
    };
    const I = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const tick = now => { raf = 0; const dt = clamp((now - then) / 1000 || .016, .001, .034); then = now; let busy = false; gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const s of sets) { const e = [P.eye.x, -(s.row.y - P.eye.up), P.dist], D = P.dist, zn = D * .7, zf = -P.H * 2.4, wn = 1 - zn / D, wf = 1 - zf / D, A = (-wn - wf) / (zn - zf), B = -wn - A * zn, y = -s.row.y;
        gl.uniformMatrix4fv(U.view, false, new Float32Array([2 / P.W, 0, 0, 0, 0, 2 / P.tall, 0, 0, (1 - 2 * e[0] / P.W) / D, -(2 * e[1] / P.tall + 1) / D, A, -1 / D, -1, 1, B, 1]));
        const show = (m, body, tex) => { gl.uniformMatrix4fv(U.body, false, body); if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); } gl.bindVertexArray(m.a); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); }; const base = I.slice(); base[13] = y; gl.uniform4f(U.rect, 1 / (4.7 * P.H), 1 / (1.17 * P.H), .37 + s.row.y * .0021, P.lip - y);
        gl.disable(gl.DEPTH_TEST); show(plate.cast, base, wood); gl.enable(gl.DEPTH_TEST); show(plate.top, base, wood); show(plate.front, base, wood); gl.depthMask(false); show(s.floor, base); gl.depthMask(true);
        for (const m of s.books) { const b = m.b, to = b.out ? 1 : 0; b.p ??= 0; b.pv ??= 0; if (calm) b.p = to; else { b.pv += ((to - b.p) * 196 - 2 * 13 * b.pv) * dt; b.p += b.pv * dt; if (Math.abs(to - b.p) < .002 && Math.abs(b.pv) < .02) { b.p = to; b.pv = 0; } else busy = true; }
          const c = Math.cos(b.lean), n = Math.sin(b.lean), q = b.p * .085, cq = Math.cos(q), sq = Math.sin(q), ox = b.lean ? b.foot + b.t / 2 * c : b.x, oy = y + (b.lean ? b.t / 2 * n : 0); // out toward you, and tipped by the head
          gl.uniformMatrix4fv(U.body, false, I); const body = new Float32Array([c, n, 0, 0, -n * cq, c * cq, sq, 0, 0, -sq, cq, 0, ox, oy + b.p * b.d * .012, b.z + b.p * b.d * .24, 1]); gl.uniform3fv(U.paint, m.paint); if (m.side) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, m.side); } show(m, body, m.pic); }
      } if (busy) draw(); };
    const draw = () => { if (!raf) raf = requestAnimationFrame(tick); }; return { build, draw };
  };

  /* ---------- the page around it ---------- */
  const start = async () => {
    let text = window.BOOK_LIST; if (!text) { const r = await fetch('books.txt', { cache: 'no-cache' }); if (!r.ok) return; text = await r.text(); } books = dress(read(text)); if (!books.length) return; box.hidden = false;
    const list = $('ol'), cap = $('.said'), canvas = $('canvas'), stage = $('.stage'); let shelf = null, open = null, W = 0;
    list.innerHTML = ''; for (const b of books) { const li = document.createElement('li'), a = document.createElement('button'); a.type = 'button'; a.className = b.now ? 'book now' : 'book'; a.tabIndex = b === books[0] ? 0 : -1; a.setAttribute('aria-label', [b.title, b.author && 'by ' + b.author, b.note].filter(Boolean).join(', ')); li.append(a); list.append(li); b.el = a; }
    const under = b => { if (!b) return; const row = P.rows.find(r => r.books.includes(b)); Object.assign(cap.style, { left: P.side + 'px', right: P.side + 'px', top: row.y + P.board + 14 + 'px' }); cap.classList.toggle('long', cap.offsetHeight > P.under - 26 && row !== P.rows.at(-1)); };
    const say = b => { cap.textContent = ''; if (!b) return; const t = document.createElement('b'); t.textContent = b.title; cap.append(t, [b.author, b.note].filter(Boolean).join('. ')); under(b); };
    const pick = b => { if (open === b) return; if (open) open.out = false; open = b; if (b) b.out = true; say(b); shelf?.draw(); if (!shelf) for (const o of books) o.el.classList.toggle('out', o === b); };
    const of = e => { const a = e.target.closest('.book'); return a && books.find(b => b.el === a); };
    list.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') pick(of(e) || null); }); list.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') pick(null); }); list.addEventListener('focusin', e => root.classList.contains('kb') && pick(of(e))); list.addEventListener('focusout', () => pick(null));
    list.addEventListener('keydown', e => { const to = books.indexOf(of(e)) + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0), b = books[(to + books.length) % books.length]; if (b.el === e.target) return; e.preventDefault(); e.target.tabIndex = -1; b.el.tabIndex = 0; b.el.focus(); });
    let touch = false; list.addEventListener('pointerdown', e => touch = e.pointerType === 'touch'); list.addEventListener('click', e => { const b = of(e); if (b && touch) pick(open === b ? null : b); });
    const lay = () => { if (!root.clientWidth || !stage.offsetParent) return; W = root.clientWidth; P = measure(); stage.style.height = P.end + 'px'; canvas.style.height = P.tall + 'px'; under(open); for (const row of P.rows) for (const b of row.books) { const s = b.lean ? b.h * Math.sin(b.lean) : 0; Object.assign(b.el.style, { left: (b.lean ? b.foot - s : b.x - b.t / 2) + 'px', top: row.y - b.h + 'px', width: b.t + s + 'px', height: b.h + 'px' }); if (!shelf) { b.el.replaceChildren(spineArt(b, 2)); } } return shelf?.build(); };
    await Promise.all([document.fonts.load('600 16px Geist'), document.fonts.load('500 16px Newsreader')]).catch(() => { }); lay(); new ResizeObserver(() => { if (root.clientWidth !== W) lay(); }).observe(box);
    try { shelf = await make(canvas); await lay(); box.classList.add('solid'); for (const b of books) b.el.replaceChildren(); } catch (e) { console.warn('Flat books:', e.message); }
  };
  if (box) start().catch(e => console.warn('No bookshelf:', e.message));
}
