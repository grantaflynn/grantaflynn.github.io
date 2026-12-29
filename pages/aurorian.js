PAGES.aurorian = {
  lede: 'A planner that turns the parts of your life into planets. Do what you said you would and they thrive.',
  facts: [['Role', 'Founder and developer'], ['Built with', 'Three.js, React, PostgreSQL'], ['Try it', '<a href="https://myaurorian.com" target="_blank" rel="noopener">myaurorian.com</a>']],
  body: `
  <section class="wide"><figure><img class="shot" src="img/aurorian-system.jpg" width="1440" height="900" alt="Aurorian's welcome screen. Four planets named Health, School, Friends and Creative orbit a bright star, beside a checklist of finished missions"><figcaption class="note">Aurorian's opening screen. Name what matters to you, check off a few missions, and watch the planets come alive.</figcaption></figure></section>
  <section class="sec"><h2>I built it for my own lapses</h2><div>
    <p>I wanted to fix the small things I let slide and build a steadier daily routine, one piece at a time. So each part of your life gets a planet, and the planet shows how that part is going.</p></div></section>
  <section class="wide"><div class="panel world">
    <canvas id="globe" role="img" aria-label="A planet whose oceans, forests and skies change with its health"></canvas>
    <div><h3>Look after this one</h3><p class="note">Aurorian's real rule: a planet gains or loses at most 6 points a day, so it reflects weeks of habits and not one bad afternoon.</p>
      <div class="health"><b id="h-num">72</b><span id="h-name">Stable</span></div><div class="gauge"><i id="h-bar"></i></div><p id="h-day" class="note">Day 1</p>
      <div class="under"><button class="btn" id="h-good">Keep up for a week</button><button class="btn quiet" id="h-bad">Let a week slide</button></div></div>
  </div></section>
  <section class="sec"><h2>What's in it</h2><ul class="list">
    <li><b>Missions</b><span>Daily, a few times a week, on set days, or once. Finishing one heals its planet.</span></li>
    <li><b>Goals</b><span>Measured by number, steps or percent, and always marked ahead, on track or behind.</span></li>
    <li><b>Streaks</b><span>Kept on any repeating mission, with badges along the way.</span></li>
    <li><b>Worlds</b><span>Every planet is generated on your graphics card, from its terrain and clouds to the city lights on its night side.</span></li></ul></section>
  <section class="wide"><figure><img class="shot" src="img/aurorian-phone.jpg" width="1200" height="600" loading="lazy" alt="Aurorian on a phone, showing today's missions and a new mission being added"><figcaption class="note">On a phone it's a different interface, made for adding a mission in a few seconds. It installs from the browser.</figcaption></figure></section>
  <section class="sec"><h2>Then my uncle tried it</h2><div>
    <p>He used it differently than I did and ran into problems I never would have hit. Fixing them pushed Aurorian past my own habits and into something other people could use their own way.</p></div></section>`,
  mount(root) {
    const $ = s => root.querySelector(s), cv = $('#globe'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let health = 72, shown = 72, day = 1, week = 0, frame = 0, seen = true, t0 = performance.now();
    const NAMES = [[80, 'Thriving'], [60, 'Stable'], [40, 'Strained'], [20, 'Declining'], [1, 'Critical'], [0, 'Collapsed']];
    const read = () => { $('#h-num').textContent = health; $('#h-name').textContent = NAMES.find(n => health >= n[0])[1]; $('#h-bar').style.width = health + '%'; $('#h-day').textContent = 'Day ' + day; };
    const pass = by => { clearInterval(week); let n = 0; const step = () => { health = Math.max(0, Math.min(100, health + by)); day++; read(); wake(); if (++n === 7) clearInterval(week); }; step(); week = setInterval(step, 190); };
    $('#h-good').onclick = () => pass(6); $('#h-bad').onclick = () => pass(-6);
    const FS = `precision highp float;uniform vec2 R;uniform float T,H;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
vec3 spin(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)*1.17;float r=length(u);vec3 L=normalize(vec3(-.62,.5,.62));
vec3 air=mix(vec3(.62,.36,.22),vec3(.30,.60,1.),smoothstep(.25,.75,H));
if(r>1.){float g=exp(-(r-1.)*17.)*(.25+.75*max(0.,dot(normalize(vec3(u,.25)),L)))*.75;gl_FragColor=vec4(air*g,g);return;}
vec3 n=vec3(u,sqrt(1.-r*r)),q=spin(vec3(n.x,n.y*.94-n.z*.34,n.z*.94+n.y*.34),T*.09);
float w=fb(q*1.6+4.),e=fb(q*2.1+w*.9),d=fb(q*9.);float land=smoothstep(.50,.515,e),lat=abs(q.y);
float good=smoothstep(.3,.85,H);
vec3 sea=mix(vec3(.16,.15,.10),mix(vec3(.02,.13,.34),vec3(.05,.42,.62),smoothstep(.40,.51,e)),good);
vec3 low=mix(vec3(.34,.26,.19),vec3(.13,.40,.16),good),high=mix(vec3(.25,.19,.15),vec3(.52,.46,.30),good);
vec3 g=mix(low,high,smoothstep(.55,.68,e+d*.09));g*=.72+.55*d;g=mix(g,vec3(.93,.96,1.),smoothstep(.72,.80,lat+d*.12)*mix(.25,1.,good));
vec3 c=mix(sea,g,land);
vec3 b=normalize(n+(vec3(fb(q*8.+.1),fb(q*8.+5.),0.)-.5)*.22*land);float lit=dot(b,L),dayl=smoothstep(-.12,.45,lit);
float cr=1.-smoothstep(.0,.035,abs(fb(q*5.+7.)-.5));float hot=cr*land*smoothstep(.42,.12,H);
float k=smoothstep(.50,.68,fb(spin(q,T*.03)*2.6+vec3(0.,T*.012,0.)+fb(q*5.)*.45));
c=mix(c,vec3(1.),k*mix(.25,.88,good));
float smog=smoothstep(.62,.12,H)*(.45+.55*fb(q*2.4+T*.02));c=mix(c,vec3(.40,.25,.16)*(.7+.6*fb(q*4.)),smog*.86);
vec3 o=c*(.035+1.22*dayl);
o+=vec3(1.,.93,.8)*pow(max(0.,dot(reflect(-L,n),vec3(0,0,1))),42.)*(1.-land)*(1.-k)*good*.7;
o+=vec3(1.,.34,.06)*hot*(1.3-.6*dayl);
float city=step(.60,fb(q*26.))*land*(1.-k)*smoothstep(.12,-.1,lit)*smoothstep(.45,.8,H);o+=vec3(1.,.74,.36)*city*.9;
float rim=pow(1.-n.z,2.6);o=mix(o,air*(.12+1.25*dayl),rim*.8);
o=pow(o,vec3(.86));float A=smoothstep(1.,.992,r);gl_FragColor=vec4(o*A,A);}`;
    let u;
    if (gl) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      u = { R: gl.getUniformLocation(p, 'R'), T: gl.getUniformLocation(p, 'T'), H: gl.getUniformLocation(p, 'H') };
    }
    const draw = now => {
      frame = 0; if (!gl) return; shown += (health - shown) * (calm ? 1 : .06);
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.T, calm ? 8 : 8 + (now - t0) / 1000); gl.uniform1f(u.H, shown / 100); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen && !calm) wake();
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const size = new ResizeObserver(() => { const d = Math.min(1.5, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; wake(); }); size.observe(cv);
    const eye = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }); eye.observe(cv);
    read();
    return () => { cancelAnimationFrame(frame); frame = -1; clearInterval(week); size.disconnect(); eye.disconnect(); if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  }
};
