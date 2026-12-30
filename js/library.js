/* The shelf, drawn with WebGL and nothing else. One unit is one CSS pixel, and the front edge of every
   shelf lies exactly on the screen, so the links app.js lays over the records always line up.
   app.js decides where things stand and what happens; this file draws it and moves the records. */
const Library = (() => {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const YAW = 52 * Math.PI / 180, THICK = .0125, DISC = .955, LABEL = .335; // how far the sleeves are turned, and the sizes of a record, as parts of a sleeve
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const LIGHT = norm([.46, .62, .64]); // a big window, up and to the right

  const VS = `#version 300 es
  in vec2 p; uniform mat4 view, body; out vec2 uv; out vec3 at; void main(){ uv=p+.5; vec4 w=body*vec4(p,0.,1.); at=w.xyz; gl_Position=view*w; }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 at; out vec4 o;
  uniform sampler2D pic, shade; uniform int kind; uniform vec4 tint, rect; uniform vec3 face, eye, light; uniform float k, k2, glow; uniform mat4 body;
  float edge(float x){ float s=sign(x),a=abs(x); x=1.+(.278393+(.230389+.078108*a*a)*a)*a; x*=x; return s-s/(x*x); }
  float blur(vec2 p,vec2 h,float s){ vec2 a=vec2(edge((p.x+h.x)/s),edge((p.y+h.y)/s)), b=vec2(edge((p.x-h.x)/s),edge((p.y-h.y)/s)); return .25*(a.x-b.x)*(a.y-b.y); }
  void main(){
    if(kind==2){ if(at.x<rect.x||at.x>rect.y||at.z<rect.z||at.z>rect.w) discard; o=vec4(tint.rgb,1.)*(1.-mix(1.,texture(shade,uv).r,k)); return; } // the shade a record throws on the shelf
    if(kind==3){ o=vec4(tint.rgb,1.)*tint.a; return; }
    if(kind==5){ float a=blur(at.xy-rect.xy,rect.zw,k*.70711*2.)*tint.a; o=vec4(tint.rgb,1.)*a; return; }                                    // a soft shadow, the same sum a browser does
    if(kind==6||kind==7){ // the board: its front edge, a little rounded, and its top, darker toward the wall
      vec3 c=tint.rgb*mix(vec3(1.),texture(pic,vec2(at.x*rect.x+rect.z,(kind==7?at.z:at.y+rect.w)*rect.y)).rgb,k); float y=uv.y, l=kind==7?mix(.74,1.,smoothstep(1.,.3,y))+.05*smoothstep(.07,.0,y):mix(.80,.92,smoothstep(0.,.6,y))+.12*smoothstep(.82,.95,y)-.14*smoothstep(.08,0.,y);
      o=vec4(min(c*l,1.),1.); return; }
    if(kind==8){ float a=smoothstep(0.,1.,uv.y); a=tint.a*a*a*a; a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*step(.004,a); o=vec4(tint.rgb,1.)*max(0.,a); return; } // the board's shadow on the wall below it, with a little noise so it has no bands
    vec3 n=normalize(face), v=normalize(eye-at); float l=mix(1.,min(1.,.50+.50*max(dot(n,light),0.)/light.z),k2);
    if(kind==4){ vec4 t=texture(pic,uv); float d=k; vec3 c=t.rgb*mix(1.,mix(.42,1.,smoothstep(d-.01,d+.16,uv.x)),step(.001,d)); o=vec4(c*tint.rgb,t.a)*vec4(tint.a); return; }     // the disc, darker where the sleeve hangs over it
    vec3 c=tint.rgb; if(kind==0) c*=texture(pic,uv).rgb;
    if(kind==0||kind==1) l*=mix(1.,texture(shade,uv).r,k);
    vec3 r=reflect(-v,n); float box=smoothstep(.45,.72,r.x)*smoothstep(.98,.86,r.x)*smoothstep(-.45,.05,r.y)*smoothstep(.95,.5,r.y)*step(0.,r.z);
    c=c*l*glow+vec3(box*.10*float(kind==0)); o=vec4(min(c,1.),1.);
  }`;

  /* ---------- soft light: how much of the room each point can see ---------- */
  const RAYS = Array.from({ length: 160 }, (_, i) => { const u = (i + .5) / 160, r = Math.sqrt(u), a = i * 2.39996; return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
  const room = d => .62 + 2.3 * Math.pow(Math.max(0, dot(d, LIGHT)), 5) + .25 * Math.max(0, d[1]);
  const R0 = [Math.cos(YAW), 0, -Math.sin(YAW)], N0 = [Math.sin(YAW), 0, Math.cos(YAW)];
  const floorShade = n => { // one sleeve standing on a shelf. The square runs from -1.3 to 1.7 sleeves across and -1.5 to 1.5 deep
    const px = new Uint8Array(n * n); let all = 0; const rays = RAYS.map(([a, b, c]) => { const d = [a, c, b], w = room(d); all += w; return [d, w]; });
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = -1.3 + 3 * (i + .5) / n, z = 1.5 - 3 * (j + .5) / n; let s = 0; // the plane through the spine at 0,0
      const h = x * N0[0] + z * N0[2], a0 = x * R0[0] + z * R0[2];
      for (const [d, w] of rays) { const dn = d[0] * N0[0] + d[2] * N0[2], t = -h / (dn || 1e-9); if (t > 0) { const y = d[1] * t, a = a0 + (d[0] * R0[0] + d[2] * R0[2]) * t; if (y < 1 && a > 0 && a < 1) { s += w * .2; continue; } } s += w; }
      px[j * n + i] = 255 * Math.pow(s / all, .62);
    }
    return px.map((_, i) => { const x = i % n, y = i / n | 0; let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += px[clamp(y + b, 0, n - 1) * n + clamp(x + a, 0, n - 1)]; return s / 9; });
  };
  const cardShade = (n, gap, rights) => { // the front of a sleeve, with `rights` more to its right, one every `gap` sleeves
    const px = new Uint8Array(n * n), near = Array.from({ length: rights }, (_, i) => [(i + 1) * gap * R0[0], (i + 1) * gap * N0[0]]); let all = 0;
    const rays = RAYS.map(([a, b, c]) => { const d = [0, 1, 2].map(q => R0[q] * a + (q === 1 ? b : 0) + N0[q] * c), w = d[1] < 0 ? .72 : room(d); all += w; return [a, b, c, w]; });
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a0 = (i + .5) / n, y0 = (j + .5) / n; let s = 0;
      for (const [a, b, c, w] of rays) { let hit = 0; for (const [oa, on] of near) { const t = on / c, aa = a0 + a * t - oa, y = y0 + b * t; if (aa > 0 && aa < 1 && y > 0 && y < 1) { hit = 1; break; } } if (!hit && b < 0) { const t = y0 / -b, x = (a0 + a * t); if (x < 1.05) { s += .55; continue; } } s += hit ? .30 : w; }
      px[j * n + i] = 255 * Math.pow(Math.min(1, s / all), .55);
    } return px;
  };

  const make = async ({ canvas, ids, calm }) => {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw Error('no WebGL 2');
    const get = async url => { const r = await fetch(url); if (!r.ok) throw Error(url); const i = new Image(); i.src = URL.createObjectURL(await r.blob()); await i.decode(); return i; };
    const pics = {}, recs = {}, st = {}; let prog, U, white, discTex, ground, tiles = {}, P = null, raf = 0, then = 0, out = null, asleep = false, nudge = { x: 0, y: 0 }, tilt = { x: 0, y: 0 }, spin = 0, onframe = null, last = null;
    for (const id of ids) recs[id] = { id, p: 0, lift: 0, to: 0 };

    /* ---------- setting up, again if the browser drops the drawing ---------- */
    const shader = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const texture = (src, n) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !n); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !n); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      if (n) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, src); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameteri(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, n ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    };
    let shadeOfFloor = null;
    const setUp = () => {
      prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)); gl.useProgram(prog);
      U = Object.fromEntries(['view', 'body', 'pic', 'shade', 'kind', 'tint', 'rect', 'face', 'eye', 'light', 'k', 'k2', 'glow'].map(n => [n, gl.getUniformLocation(prog, n)]));
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1i(U.pic, 0); gl.uniform1i(U.shade, 1); gl.uniform3fv(U.light, LIGHT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0);
      white = texture(new Uint8Array([255]), 1); ground = texture(shadeOfFloor ||= floorShade(120), 120); tiles = {}; for (const k in pics) load(k);
    };
    const load = key => { st[key] = texture(pics[key]); if (key === 'board') for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.MIRRORED_REPEAT); };
    const picture = async (key, url) => { if (pics[key]) return; pics[key] = await get(url); load(key); draw(); };
    const tile = (gap, rights) => tiles[gap.toFixed(3) + rights] ||= texture(cardShade(28, gap, rights), 28);
    setUp(); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = -1; }); canvas.addEventListener('webglcontextrestored', () => { setUp(); raf = 0; draw(); });

    /* ---------- the eye. Each shelf is seen from the same spot, a little above it ---------- */
    const eyeFor = row => [P.eye.x + tilt.x * P.W * .16, -(row.y - P.eye.up) + tilt.y * P.S * .35, P.dist];
    const viewFor = e => { const D = P.dist, zn = D * .8, zf = -P.S * 2.4, wn = 1 - zn / D, wf = 1 - zf / D, A = (-wn - wf) / (zn - zf), B = -wn - A * zn; return new Float32Array([2 / P.W, 0, 0, 0, 0, 2 / P.H, 0, 0, (1 - 2 * e[0] / P.W) / D, -(2 * e[1] / P.H + 1) / D, A, -1 / D, -1, 1, B, 1]); };
    const at = (px, py, z, e) => { const k = (P.dist - z) / P.dist; return [e[0] + (px - e[0]) * k, e[1] + (-py - e[1]) * k, z]; };

    /* ---------- drawing flat pieces: a middle, a way across and a way up ---------- */
    const m = new Float32Array(16); let eyeNow = null;
    const quad = (c, x, y, w, h, kind, o = {}) => {
      m.set([x[0] * w, x[1] * w, x[2] * w, 0, y[0] * h, y[1] * h, y[2] * h, 0, 0, 0, 0, 0, c[0], c[1], c[2], 1]); gl.uniformMatrix4fv(U.body, false, m); gl.uniform1i(U.kind, kind);
      gl.uniform3f(U.face, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]); gl.uniform4fv(U.tint, o.tint || [1, 1, 1, 1]); gl.uniform4fv(U.rect, o.rect || [0, 0, 0, 0]); gl.uniform1f(U.k, o.k ?? 0); gl.uniform1f(U.k2, o.k2 ?? 1); gl.uniform1f(U.glow, o.glow ?? 1);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.shade || white); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.pic || white); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], neg = a => a.map(x => -x), UP = [0, 1, 0];

    /* where a record is, given how far out it has come: 0 on the shelf, 1 facing you */
    const pose = r => {
      const s = r.home, S = P.S, p = r.p, e = eyeFor(s.row), turn = smooth(.22, 1, p), go = smooth(.2, 1, p), slide = smooth(0, .5, p) * .95 + r.lift * .15 * (1 - go), a = YAW * (1 - turn), R = [Math.cos(a), 0, -Math.sin(a)], N = [Math.sin(a), 0, Math.cos(a)];
      let c = [s.x + R0[0] * S * (.5 - slide), -s.row.y + S / 2, R0[2] * S * (.5 - slide)];
      if (r.goal && p > 0) { const g = r.goal, z = P.dist * (1 - S / g.size), f = at(g.x, g.y, z, e); c = [mix(c[0], f[0], go), mix(c[1], f[1], go), mix(c[2], f[2], go) + Math.sin(go * Math.PI) * S * .10]; }
      return { c, R, N, e, turn };
    };
    const record = (r, q) => {
      const S = P.S, t = Math.max(2.2, S * THICK), { c, R, N } = q, rest = 1 - smooth(.1, .8, r.p), glow = mix(1, .985, rest), o = { shade: r.home.tile, k: rest, k2: 1, glow }, side = { ...o, shade: white, k: 0 }, peek = smooth(.62, 1, r.p) * (r.goal?.peek || 0);
      quad(add(c, N, -t / 2), neg(R), UP, S, S, 1, { ...side, tint: [.90, .895, .88, 1] }); quad(add(c, R, S / 2), neg(N), UP, t, S, 1, { ...side, tint: [.62, .61, .6, 1] });
      quad(add(c, R, -S / 2), N, UP, t, S, 1, { ...side, tint: [.90, .895, .88, 1] }); quad(add(c, UP, S / 2), R, neg(N), S, t, 1, { ...side, tint: [.86, .855, .84, 1] });
      if (peek > .001 && st.disc) { // the disc sits inside the sleeve
        const d = add(c, R, S * peek), lip = (.5 - peek) / DISC + .5; quad(add(d, N, -.2), R, UP, S * DISC, S * DISC, 4, { pic: st.disc, k: lip });
        if (st['label-' + r.id]) { const a = -spin * Math.PI / 180, x = add(R.map(v => v * Math.cos(a)), UP, Math.sin(a)), y = add(R.map(v => -v * Math.sin(a)), UP, Math.cos(a)); quad(add(d, N, .1), x, y, S * LABEL * DISC, S * LABEL * DISC, 4, { pic: st['label-' + r.id] }); }
      }
      quad(add(c, N, t / 2), R, UP, S, S, 0, { ...o, pic: st[r.id] || white, tint: st[r.id] ? [1, 1, 1, 1] : [.93, .93, .92, 1] });
    };

    const tick = now => {
      raf = 0; if (!P || asleep) return; const dt = clamp((now - then) / 1000 || .016, .001, .034); then = now; let busy = false;
      const glide = (o, k, to, w, eps) => { const v = k + 'V', d = to - o[k]; o[v] = o[v] || 0; if (calm) { o[k] = to; o[v] = 0; return; } o[v] += (d * w * w - 2 * w * o[v]) * dt; o[k] += o[v] * dt; if (Math.abs(d) < eps && Math.abs(o[v]) < eps * 8) { o[k] = to; o[v] = 0; } else busy = true; };
      glide(tilt, 'x', nudge.x, 5, .0004); glide(tilt, 'y', nudge.y, 5, .0004); let top = null;
      for (const id in recs) { const r = recs[id], me = out === id; glide(r, 'p', me ? 1 : 0, me ? 6.4 : 7, .0006); glide(r, 'lift', out ? 0 : r.to, 13, .003); if (r.p > 0 && (!top || r.p > top.p)) top = r; }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const S = P.S, deep = S * .80, lip = P.lip, th = P.board;
      for (const row of P.rows) {
        const e = eyeFor(row), x0 = -P.W * .4, x1 = P.W * 1.4, w = x1 - x0, y = -row.y, cx = (x0 + x1) / 2, rect = [x0, x1, -deep, lip], grain = [1 / (3.6 * S), 1 / (.9 * S), row.y * .0021, lip - y]; gl.uniformMatrix4fv(U.view, false, viewFor(e)); gl.uniform3fv(U.eye, e); // the board runs off both sides of the page
        gl.disable(gl.DEPTH_TEST); quad([cx, y - th - S * .30, -deep], [1, 0, 0], UP, w, S * .60, 8, { tint: P.cast });
        gl.enable(gl.DEPTH_TEST); quad([cx, y, (lip - deep) / 2], [1, 0, 0], [0, 0, -1], w, lip + deep, 7, { tint: P.top, rect: grain, pic: st.board, k: 1 }); quad([cx, y - th / 2, lip], [1, 0, 0], UP, w, th, 6, { tint: P.front, rect: grain, pic: st.board, k: 1 });
        gl.depthMask(false); for (const r of row.records) { const o = recs[r], k = 1 - smooth(0, .34, o.p), q = S * (.95 * smooth(0, .5, o.p) + o.lift * .15); if (k > .001) quad([o.home.x + .2 * S - R0[0] * q, y + .3, -R0[2] * q], [1, 0, 0], [0, 0, -1], 3 * S, 3 * S, 2, { shade: ground, rect, k: k * P.dark, tint: P.shadow }); } gl.depthMask(true);
        for (const r of row.records) if (recs[r] !== top) record(recs[r], pose(recs[r]));
      }
      const veil = top ? smooth(.16, .72, top.p) : 0;
      if (top) {
        const q = pose(top), e = q.e; gl.uniformMatrix4fv(U.view, false, viewFor(e)); gl.uniform3fv(U.eye, e);
        if (veil) { const z = S * .9, c = at(P.W / 2, P.H / 2, z, e); gl.disable(gl.DEPTH_TEST); quad(c, [1, 0, 0], UP, P.W * 1.1, P.H * 1.1, 3, { tint: [1, 1, 1, veil] }); gl.enable(gl.DEPTH_TEST); if (top.p > .5) gl.clear(gl.DEPTH_BUFFER_BIT); }
        const k = smooth(.45, 1, top.p); if (k && top.goal) { const z = q.c[2] - 1, f = (P.dist - z) / P.dist, hs = S / 2; gl.depthMask(false); for (const [dy, blur, spread, a] of SHADOWS) quad([q.c[0], q.c[1] - dy * f * k, z], [1, 0, 0], UP, S * 2.2, S * 2.2, 5, { rect: [q.c[0], q.c[1] - dy * f, hs + spread * f, hs + spread * f], k: blur / 2 * f, tint: [.09, .08, .06, a * k] }); gl.depthMask(true); }
        record(top, q);
      }
      onframe?.(top ? top.p : 0, veil); if (busy) draw();
    };
    const draw = () => { if (!raf) raf = requestAnimationFrame(tick); };

    return {
      picture, draw, set onframe(f) { onframe = f; },
      build(p) {
        P = p; for (const row of p.rows) row.records.forEach((id, i) => { recs[id].home = { x: row.x[i], row, tile: tile(p.gap / p.S, Math.min(3, row.records.length - 1 - i)) }; });
        const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(6e6 / (p.W * p.H))); canvas.width = Math.round(p.W * dpr); canvas.height = Math.round(p.H * dpr); draw();
      },
      hover(id, on) { recs[id].to = on ? 1 : 0; draw(); }, lean(x, y, now) { nudge.x = x; nudge.y = y; if (now) { tilt.x = x; tilt.y = y; } draw(); },
      sleep(yes) { asleep = yes; if (!yes) { then = performance.now(); draw(); } },
      pull(id, goal, angle = 0) { spin = angle; for (const k in recs) recs[k].to = 0; out = id; recs[id].goal = goal; draw(); },
      put(id, goal, angle = 0) { spin = angle; for (const k in recs) { recs[k].p = 0; recs[k].pV = 0; } recs[id].p = calm ? 0 : 1; recs[id].goal = goal; out = null; draw(); }
    };
  };
  const SHADOWS = [[38, 70, -26, .42], [3, 10, -1, .14]]; // down, blur, spread and strength. site.css has the same two under .sleeve
  return { make };
})();
