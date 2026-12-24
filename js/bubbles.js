/* Бульбашки: коло з фізикою носить звичайний HTML-текст, під ним «рідка шкіра» на WebGL.
   Одиниці px і секунди, крок фіксований. */
window.CotBubbles = (() => {
  const TEMPO = 0.82;
  const STEP = 1 / 120, TAU = Math.PI * 2;
  /* невагомість: легкий дрейф, інерція гасне повільно; однакові кольори притягуються зблизька */
  const DRIFT = 7, DAMP = 0.5, RANGE = 36, PULL = 22, HELD = 110, STICK = 1.2, VMAX = 900;
  const PAUSE = 300;
  const MAX = 24;
  const GAP = (a, b) => (a.g === b.g ? 4 : 12);
  const LEVEL = g => (g > 0 ? 0.36 : g < 0 ? 0.74 : 0.54);
  const LOOKS = { bright: ['Яскравий', 0], gloss: ['Глянець', 2, 0.07, 0.95, 1.4], soft: ['М’який', 1, 0.17, 0.55, 1.25] };
  const FONTS = { system: ['Системний', '', 500, 650], onest: ['Onest', 'Onest', 500, 700], nunito: ['Nunito', 'Nunito', 700, 800] };
  const BRIGHT = {
    light: { W1: '#7fd3a8', W2: '#6fc3b6', L1: '#f0a494', L2: '#e58a9d', M1: '#9dbfe8', M2: '#b3a4e2', Z1: '#c4c3bf', Z2: '#a5a49f' },
    dark: { W1: '#82e6b3', W2: '#55cbb8', L1: '#ffa794', L2: '#fb879c', M1: '#cbdfef', M2: '#a0c0df', Z1: '#82827f', Z2: '#6b6b69' },
  };

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;uniform vec2 S;uniform float D,G;uniform int N;uniform vec4 A[${MAX}];uniform vec3 E[${MAX}];uniform vec3 W1,W2,L1,L2,Z1,Z2;uniform vec4 M;
const float K=.13;float B0=1.;

vec4 skin(float s,vec2 g,vec3 c,vec3 e){
  if(s<.02)return vec4(0.);
  float d=-log(s)/K,a=clamp(.5-d*D,0.,1.);
  if(M.x>1.5){float i=max(-d,0.),l=.5-.5*dot(g/max(length(g),1e-5),vec2(.5,.866)),ed=exp(-i/13.),o=clamp(M.y+exp(-i/42.)*.10+ed*mix(.50,.24,l),0.,1.);
    o=mix(o,M.z,1.-smoothstep(M.w-.5,M.w+.5,i));vec3 q=mix(c,vec3(1.),ed*l*.35);return vec4(q*o*a,o*a);}
  if(M.x>.5){float o=mix(M.y,M.z,1.-smoothstep(M.w-.5,M.w+.5,-d));return vec4(c*o*a,o*a);}
  vec2 n=g/max(length(g),1e-5);
  float t=clamp(.5+.62*(n.x*.55+n.y*.83)*mix(1.,exp(-max(-d,0.)/38.),G),0.,1.);vec3 h=mix(c,e,t);
  float glow=exp(-max(d,0.)/11.)*mix(.08,.10,G)*(1.-a)*B0;
  float i=max(-d,0.),rim=1.-smoothstep(.4,2.4,i),edge=exp(-i/15.),deep=exp(-i/46.);
  float o=clamp(mix(.34,.95,G)+deep*mix(.30,.20,G)+edge*mix(.30,.46,G),0.,1.);
  vec3 q=mix(h,vec3(1.),rim*mix(.25,.22,G)+edge*.16*smoothstep(.2,.9,n.y));
  return vec4(q*o*a+h*glow,o*a+glow*mix(1.,.55,G));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/D;vec2 bd=min(p,S/D-p);B0=smoothstep(0.,9.,min(bd.x,bd.y));
  vec3 s=vec3(0.);vec2 u=vec2(0.),v=vec2(0.),z=vec2(0.);float hi=0.;
  for(int i=0;i<${MAX};i++){if(i>=N)break;vec4 b=A[i];vec2 q=p-b.xy;float far=b.z*1.12+42.;if(dot(q,q)>far*far)continue;
    vec2 e=E[i].xy;q-=vec2(e.x*q.x+e.y*q.y,e.y*q.x-e.x*q.y);float l=length(q),w=exp(-K*max(l-b.z,-90.));vec2 m=q/max(l,.001);
    if(b.w>.5){s.x+=w;u+=m*w;}else if(b.w<-.5){s.y+=w;v+=m*w;}else{s.z+=w;z+=m*w;}
    if(l<b.z&&b.z>16.){float k=l/b.z,y=dot(m,vec2(-.5,-.866)),wd=.022;
      hi=max(hi,smoothstep(wd+.03,wd,abs(k-.905))*smoothstep(.86,.975,y));vec2 o=q/b.z-vec2(.595,.665);hi=max(hi,smoothstep(.045,.02,length(o))*.7);}}
  vec4 a=skin(s.x,u,W1,W2),b=skin(s.y,v,L1,L2),c=skin(s.z,z,Z1,Z2);vec4 o=a+(b+c*(1.-b.a))*(1.-a.a);
  gl_FragColor=M.x>.5&&M.x<1.5?o:mix(o,vec4(1.),hi*mix(.70,.42,G)*(M.x>1.5?1.25:1.));}`;
  const UNIFORMS = ['S', 'D', 'G', 'N', 'A', 'E', 'W1', 'W2', 'L1', 'L2', 'Z1', 'Z2', 'M'];
  function program(gl) {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(p, 'p');
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    return Object.fromEntries(UNIFORMS.map(n => [n, gl.getUniformLocation(p, n)]));
  }
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const spr = (x, v, to, K, z) => -K * (x - to) - 2 * z * Math.sqrt(K) * v;

  const saved = (key, set, def) => { try { const v = localStorage.getItem(key); return set[v] ? v : def; } catch { return def; } };
  let look = saved('cot-bub-look', LOOKS, 'bright'), face = saved('cot-bub-font', FONTS, 'system');

  function init({ el, root, api, calm, emptyText, source, onGo }) {
    const esc = api.esc;
    const page = el('pg1');
    page.innerHTML = `<div><section class="sx-card sx-bub"><div class="sx-bb"><h2 data-x="bCap"></h2></div>
      <div class="sx-stage" data-x="stage"><canvas data-x="gl" aria-hidden="true"></canvas></div></section>
      <section class="sx-card sx-ls" data-x="bList" aria-label="Точні числа"></section></div>`;
    const st = el('stage'), cv = el('gl');

    let open = null, cur = [];
    let W = 0, H = 0, B = [], drag = null, raf = 0, last = 0, acc = 0, tol = 0.4, alive = false;
    function kick(b, nx, ny, j) {
      const e = Math.min(0.6, j * 0.0022);
      b.va -= (nx * nx - ny * ny) * e;
      b.vb -= 2 * nx * ny * e;
    }
    function move(b) {
      b.vr += spr(b.r, b.vr, b.R, 150, b.dead ? 1 : 0.62) * STEP;
      b.r = Math.max(0, b.r + b.vr * STEP);
      const held = drag?.b === b;
      if (held) {
        const dx = (drag.x - b.x) * 0.5, dy = (drag.y - b.y) * 0.5;
        b.x += dx;
        b.y += dy;
        b.vx += (dx / STEP - b.vx) * 0.2;
        b.vy += (dy / STEP - b.vy) * 0.2;
      } else {
        if (b.e) {
          b.vx += spr(b.x, b.vx, b.hx, 24, 0.7) * STEP;
          b.vy += spr(b.y, b.vy, b.hy, 24, 0.7) * STEP;
        } else {
          const slow = Math.exp(-DAMP * STEP), speed = Math.hypot(b.vx, b.vy), cap = speed > VMAX ? VMAX / speed : 1;
          b.vx = (b.vx + Math.cos(clock * 0.23 + b.ph) * DRIFT * STEP) * slow * cap;
          b.vy = (b.vy + Math.sin(clock * 0.19 + b.ph * 1.7) * DRIFT * STEP) * slow * cap;
        }
        b.x += b.vx * STEP;
        b.y += b.vy * STEP;
      }
      const v = Math.hypot(b.vx, b.vy) || 1, s = Math.min(0.13, v * 0.00016) / (v * v);
      b.va += spr(b.a, b.va, (b.vx * b.vx - b.vy * b.vy) * s, 420, 0.24) * STEP;
      b.vb += spr(b.b, b.vb, 2 * b.vx * b.vy * s, 420, 0.24) * STEP;
      b.a += b.va * STEP;
      b.b += b.vb * STEP;
      const q = Math.hypot(b.a, b.b) / 0.1;
      if (q > 1) { b.a /= q; b.b /= q; }
    }
    function magnet(p, q) {
      if (p.dead || q.dead || p.e || q.e || p.g !== q.g) return;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, gap = d - p.r - q.r;
      if (gap > RANGE) return;
      const held = drag && (drag.b === p || drag.b === q), pa = p.r * p.r, qa = q.r * q.r, sp = qa / (pa + qa), sq = 1 - sp;
      if (gap > GAP(p, q)) {
        const f = (held ? HELD : PULL) * (1 - gap / RANGE) * 2 * STEP, fx = dx / d * f, fy = dy / d * f;
        p.vx += fx * sp; p.vy += fy * sp; q.vx -= fx * sq; q.vy -= fy * sq;
      }
      if (gap < GAP(p, q) + 6) { // злиплись: швидкості вирівнюються, далі пливуть разом
        const rx = (q.vx - p.vx) * STICK * STEP, ry = (q.vy - p.vy) * STICK * STEP;
        p.vx += rx * sp; p.vy += ry * sp; q.vx -= rx * sq; q.vy -= ry * sq;
      }
    }
    function collide(p, q, i, first) {
      if (p.dead || q.dead) return;
      let dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
      const o = p.r + q.r + GAP(p, q) - d;
      if (o <= tol) return;
      if (d < 0.01) { dx = Math.cos(i * 2.4); dy = Math.sin(i * 2.4); d = 1; }
      const nx = dx / d, ny = dy / d, mass = b => (drag?.b === b ? 0.12 : 1) / (b.r * b.r + 40);
      const mp = mass(p), mq = mass(q), m = mp + mq || 1, c = o * 0.4 / m;
      p.x -= nx * c * mp;
      p.y -= ny * c * mp;
      q.x += nx * c * mq;
      q.y += ny * c * mq;
      if (drag && o > 5 && (drag.b === p || drag.b === q)) {
        const x = drag.b === p ? q : p, side = (W / 2 - x.x) * -ny + (H / 2 - x.y) * nx < 0 ? -1 : 1, h = Math.min(5, o * 0.2) * side;
        x.x -= ny * h;
        x.y += nx * h;
      }
      const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (rv >= 0) return;
      const I = -1.3 * rv / m;
      p.vx -= nx * I * mp;
      p.vy -= ny * I * mp;
      q.vx += nx * I * mq;
      q.vy += ny * I * mq;
      if (first && rv < -20) { kick(p, nx, ny, -rv); kick(q, nx, ny, -rv); }
    }
    function wall(b, k, v, lo, hi) {
      if (hi < lo) return;
      const low = b[k] < lo;
      if (!low && b[k] <= hi) return;
      b[k] = low ? lo : hi;
      if (low ? b[v] >= 0 : b[v] <= 0) return;
      kick(b, k === 'x' ? 1 : 0, k === 'y' ? 1 : 0, Math.abs(b[v]));
      b[v] *= -0.7;
    }
    function step() {
      clock += STEP;
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) magnet(B[i], B[j]);
      B.forEach(move);
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) collide(B[i], B[j], i, !it);
        for (const b of B) {
          if (b.dead) continue;
          wall(b, 'x', 'vx', b.r + 5, W - b.r - 5);
          wall(b, 'y', 'vy', b.r + 5, H - b.r - 5);
        }
      }
      B = B.filter(b => { if (b.dead && b.r < 3) { b.el.remove(); return false; } return true; });
    }
    function rest() {
      B = B.filter(b => { if (b.dead) b.el.remove(); return !b.dead; });
      for (const b of B) Object.assign(b, { px: null, py: null, pr: null, x: b.hx, y: b.hy, r: b.R, vx: 0, vy: 0, vr: 0, a: 0, b: 0, va: 0, vb: 0 });
    }
    let clock = 0, seen = true, slow = 0, sharp = matchMedia('(pointer:coarse)').matches ? 1.5 : 2;
    function tick(t) {
      raf = 0;
      if ((!alive || !seen) && !drag) { paint(); return; }
      const ms = t - last;
      last = t;
      acc += Math.min(0.05, Math.max(0, ms) / 1000) * TEMPO;
      while (acc >= STEP) {
        for (const b of B) { b.px = b.x; b.py = b.y; b.pr = b.r; }
        step();
        acc -= STEP;
      }
      if (ms > 21 && ms < 120) { if (++slow > 12 && sharp > 1) { sharp = sharp > 1.25 ? 1.25 : 1; slow = 0; } } else slow = Math.max(0, slow - 0.34);
      if (calm() && !drag) { rest(); paint(); return; }
      paint(acc / STEP);
      raf = requestAnimationFrame(tick);
    }
    function wake() {
      if (calm() && !drag) { rest(); paint(); return; }
      if (raf) return;
      if ((!alive || !seen) && !drag) { paint(); return; }
      last = performance.now();
      acc = 0;
      raf = requestAnimationFrame(tick);
    }

    const pen = document.createElement('canvas').getContext('2d'), SYS = getComputedStyle(document.body).fontFamily, TW = new Map();
    let family = SYS, weights = [500, 650];
    function textW(s, px, w = 600) {
      const f = w === 500 ? weights[0] : weights[1], k = f + s;
      if (!TW.has(k)) { pen.font = `${f} 100px ${family}`; TW.set(k, pen.measureText(s).width / 100); }
      return TW.get(k) * px;
    }
    const minR = i => Math.max(31, Math.hypot(textW(i.name, 11.5, 500) / 2, 17) + 5, Math.hypot(textW(String(i.val), 14) / 2, 17) + 5);
    function relax(out) {
      let worst = 0;
      for (let q = 0; q < 620; q++) {
        const f = q < 420 ? 1 - q / 420 : 0;
        worst = 0;
        for (const b of out) { b.x += (W / 2 - b.x) * 0.012 * f * (b.e ? 3 : 1); b.y += (H * (b.e ? 0.5 : LEVEL(b.g)) - b.y) * 0.03 * f; }
        for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
          const a = out[i], b = out[j];
          let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d < 0.01) { dx = 0.7; dy = 0.7; d = 1; }
          const o = a.r + b.r + GAP(a, b) - d;
          if (o <= 0) continue;
          worst = Math.max(worst, o);
          const wa = b.r * b.r / (a.r * a.r + b.r * b.r);
          a.x -= dx / d * o * wa;
          a.y -= dy / d * o * wa;
          b.x += dx / d * o * (1 - wa);
          b.y += dy / d * o * (1 - wa);
        }
        for (const b of out) { const m = b.r + 6; b.x = Math.max(m, Math.min(W - m, b.x)); b.y = Math.max(m, Math.min(H - m, b.y)); }
        if (q > 430 && worst < 0.3) break;
      }
      worst = 0;
      for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) worst = Math.max(worst, out[i].r + out[j].r + GAP(out[i], out[j]) - Math.hypot(out[i].x - out[j].x, out[i].y - out[j].y));
      return worst;
    }
    function pack(L) {
      const max = Math.max(1, ...L.map(i => i.wt)), full = Math.min(W * 0.44, H * 0.36, 172);
      let S = Math.min(W * 0.27, H * 0.27, 150), out = [];
      for (let k = 0; k < 16; k++, S *= 0.92) {
        const big = Math.max(124, full * (1 - k * 0.025));
        out = L.map((i, n) => {
          const o = B.find(b => b.key === i.key && !b.dead), e = open === i.key, g = i.g;
          return { g, e, r: e ? big : Math.max(minR(i), S * Math.sqrt(i.wt / max)), x: o ? o.x : W / 2 + Math.cos(n * 2.4) * W * 0.3, y: o ? o.y : H * LEVEL(g) + Math.sin(n * 2.4) * 40 };
        });
        const worst = relax(out);
        if (worst < 1.2) break;
      }
      return out;
    }

    function sparkline(v, w, h) {
      const n = Math.min(v.length, 48), p = Array.from({ length: n }, (_, i) => v[Math.round(i * (v.length - 1) / Math.max(1, n - 1))]), lo = Math.min(...p), s = Math.max(...p) - lo || 1;
      const d = p.map((q, i) => `${(i / Math.max(1, n - 1) * w).toFixed(1)} ${(h - (q - lo) / s * h).toFixed(1)}`).join('L');
      return `<svg class="sx-ln" width="${w}" height="${h}" aria-hidden="true"><path d="M${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    }
    function ringSvg(q, r) {
      const c = `<circle cx="${r}" cy="${r}" r="${r - 7}" fill="none" stroke="currentColor"`;
      return `<svg class="sx-rg" viewBox="0 0 ${2 * r} ${2 * r}" aria-hidden="true">${c} stroke-opacity=".12" stroke-width="1.5"/>${c} stroke-opacity=".7" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="${q * 100} 100" transform="rotate(-90 ${r} ${r})"/></svg>`;
    }
    function inner(i, r, e) {
      const v = String(i.val), fit = (k, max) => Math.max(14, Math.min(max, r * 0.46, r * k / textW(v, 100) * 100));
      const name = (px, ico) => `<span class="sx-n" style="font-size:${px}px">${(ico && i.ico) || ''}${esc(i.name)}</span>`, value = px => `<b style="font-size:${px}px">${v}</b>`;
      const ring = i.ring != null ? ringSvg(i.ring, r) : '';
      if (e) {
        const mid = i.line ? `<div class="sx-lw">${sparkline(i.line, r * 1.15, r * 0.24)}</div>` : `<small>${i.sub}</small>`;
        const dl = i.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
        return `${ring}${name(15, true)}${value(Math.min(42, fit(1.05, 42)))}${mid}<dl>${dl}</dl>${i.go ? `<button type="button" class="sx-go">${i.go.label}</button>` : ''}`;
      }
      if (r < 50) return ring + name(11.5) + value(fit(1.2, 20));
      const px = Math.min(16, (r * 1.36 - (i.ico && r >= 58 ? 31 : 0)) / textW(i.name, 100, 500) * 100);
      const sub = r >= 62 && textW(i.sub, 12, 500) < r * 1.45 && !i.tag ? `<small>${i.sub}</small>` : '';
      return `${ring}${i.tag && r >= 58 ? `<small>${i.tag}</small>` : ''}${name(Math.max(11.5, px), r >= 58)}${value(fit(1.12, 46))}${sub}${i.line && r >= 80 ? `<div style="margin-top:${r * 0.08}px">${sparkline(i.line, r * 1.05, r * 0.26)}</div>` : ''}`;
    }
    function born(i, n, h, from, count) {
      const a = n / count * TAU + 0.5, e = document.createElement('div');
      e.className = 'sx-bb1';
      const b = { key: i.key, el: e, x: h.x, y: h.y + 46, vx: 0, vy: -120, r: h.r * 0.35, vr: 0, a: 0, b: 0, va: 0, vb: 0, ph: n * 2.4 };
      if (from) Object.assign(b, { x: from.x + (h.x - from.x) * 0.3, y: from.y + (h.y - from.y) * 0.3, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, r: 14 });
      e.b = b;
      st.append(e);
      B.push(b);
      return b;
    }
    function lay(from) {
      const spots = pack(cur), live = new Set(cur.map(i => i.key));
      cur.forEach((i, n) => {
        const h = spots[n], e = open === i.key, b = B.find(x => x.key === i.key && !x.dead) || born(i, n, h, from, cur.length);
        Object.assign(b, { g: i.g, e, R: h.r, hx: h.x, hy: h.y });
        const html = `<button type="button" class="sx-hit" aria-label="${esc(i.name)}, ${i.val}, ${i.sub}" aria-expanded="${e}"></button><div class="sx-c">${inner(i, h.r, e)}</div>`;
        if (b.html !== html) {
          const focus = b.el.contains(document.activeElement);
          b.el.innerHTML = b.html = html;
          if (focus) b.el.firstChild.focus({ preventScroll: true });
        }
        b.el.style.width = b.el.style.height = 2 * h.r + 'px';
        b.el.style.zIndex = e ? 2 : 1;
        b.el.dataset.g = i.g;
      });
      for (const b of B) if (!live.has(b.key) && !b.dead) { b.dead = true; b.R = 0; b.el.inert = true; }
      if (drag?.b.dead) drag = null;
      paint(raf ? acc / STEP : 1);
      wake();
    }

    let gl = null, U = null, col = null;
    const pos = new Float32Array(MAX * 4), def = new Float32Array(MAX * 3);
    function initGL() {
      gl ??= cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      U = gl && program(gl);
      st.classList.toggle('nogl', !U);
    }
    function colors() {
      const probe = document.createElement('i'), read = v => { probe.style.color = `var(--${v})`; return getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(x => x / 255); };
      root.append(probe);
      const dark = read('bg')[0] < 0.5, pal = BRIGHT[dark ? 'dark' : 'light'];
      col = { dark: +dark, bright: Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, rgb(v)])), win: read('win'), loss: read('loss'), flat: read('sx-flat') };
      probe.remove();
    }
    function paint(f = 1) {
      const mix = (a, z) => (a == null ? z : a + (z - a) * f);
      for (const b of B) {
        const x = b.dx = mix(b.px, b.x), y = b.dy = mix(b.py, b.y), r = b.dr = mix(b.pr, b.r);
        const k = r / Math.max(1, b.R), o = b.dead ? 0 : Math.max(0, Math.min(1, 1 - (Math.abs(k - 1) - 0.12) * 2.4));
        if (b.op !== o) b.el.style.opacity = b.op = o;
        if (!b.dead) b.el.style.transform = `translate3d(${(x - b.R).toFixed(2)}px,${(y - b.R).toFixed(2)}px,0)${Math.abs(k - 1) < 0.002 ? '' : ` scale(${k.toFixed(3)})`}`;
      }
      if (U) skin();
    }
    function skin() {
      const d = Math.min(sharp, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d), [, kind, ...edge] = LOOKS[look];
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
      pos.fill(0);
      def.fill(0);
      B.slice(0, MAX).forEach((b, i) => { pos.set([b.dx, b.dy, b.dr, b.g], i * 4); def.set([b.a, b.b, 0], i * 3); });
      gl.uniform2f(U.S, w, h);
      gl.uniform1f(U.D, d);
      gl.uniform1f(U.G, col.dark);
      gl.uniform1i(U.N, Math.min(MAX, B.length));
      gl.uniform4fv(U.A, pos);
      gl.uniform3fv(U.E, def);
      gl.uniform4f(U.M, kind, edge[0] || 0, edge[1] || 0, edge[2] || 0);
      const c = col.bright;
      const set = kind ? [col.win, col.win, col.loss, col.loss, col.flat, col.flat] : [c.W1, c.W2, c.L1, c.L2, c.M1, c.M2];
      ['W1', 'W2', 'L1', 'L2', 'Z1', 'Z2'].forEach((k, i) => gl.uniform3fv(U[k], set[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    let all = [];
    function show(from) {
      if (stale && root.isConnected) theme();
      if (!W) return;
      const x = source();
      all = x.all;
      cur = all.slice(0, MAX);
      if (!cur.some(i => i.key === open)) open = null;
      el('bCap').textContent = x.title;
      st.querySelector('.sx-emp')?.remove();
      if (!cur.length) st.insertAdjacentHTML('beforeend', `<p class="sx-emp">${emptyText()}</p>`);
      el('bList').hidden = !all.length;
      list();
      lay(from);
    }
    function list() {
      el('bList').innerHTML = all.map(i => `<button type="button" data-k="${esc(i.key)}" aria-pressed="${open === i.key}"${cur.includes(i) ? '' : ' disabled'}><span>${i.ico || ''}${esc(i.name)}</span>
        <i>${i.tag || i.sub}</i><b class="${i.g > 0 ? 'pos' : i.g < 0 ? 'neg' : ''}">${i.val}</b></button>`).join('');
    }
    let tapAt = -1e9, pushAt = -1e9;
    const gate = () => { const n = performance.now(); if (n - tapAt < PAUSE) return false; tapAt = n; return true; };
    function push(x, y, f, skip) {
      for (const b of B) {
        if (b === skip || b.dead) continue;
        const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 1, j = f * Math.max(0, 1 - d / 320);
        b.vx += dx / d * j;
        b.vy += dy / d * j;
      }
      wake();
    }
    function toggle(k) {
      if (!gate()) return;
      const b = B.find(x => x.key === k && !x.dead);
      open = open === k ? null : k;
      if (b && open) push(b.x, b.y, 260, b);
      list();
      lay();
    }
    function split(b) {
      if (!gate()) return;
      const i = cur.find(x => x.key === b.key);
      open = null;
      lay();
      onGo(i);
    }
    el('bList').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      const k = b.dataset.k;
      toggle(k);
      const r = st.getBoundingClientRect();
      if (open && (r.top < 0 || r.bottom > innerHeight + r.height * 0.4)) st.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
      el('bList').querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({ preventScroll: true });
    });

    const at = e => { const r = st.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    st.addEventListener('pointerdown', e => {
      if (e.button || drag || e.target.closest('.sx-go')) return;
      const n = e.target.closest('.sx-bb1'), p = at(e);
      if (!n) { if (performance.now() - pushAt > PAUSE) { pushAt = performance.now(); push(p.x, p.y, 420); } return; }
      drag = { b: n.b, id: e.pointerId, ox: n.b.x - p.x, oy: n.b.y - p.y, x: n.b.x, y: n.b.y, sx: p.x, sy: p.y, moved: false };
      n.setPointerCapture(e.pointerId);
    });
    st.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const p = at(e), b = drag.b, m = b.r + 5;
      if (!drag.moved && Math.hypot(p.x - drag.sxr, p.y - drag.sy) < 7) return;
      if (!drag.moved) { drag.moved = true; drag.ox = b.x - p.x; drag.oy = b.y - p.y; }
      drag.x = Math.max(m, Math.min(W - m, p.x + drag.ox));
      drag.y = Math.max(m, Math.min(H - m, p.y + drag.oy));
      wake();
    });
    const drop = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.moved && e.type === 'pointerup') toggle(d.b.key); else lay();
    };
    st.addEventListener('pointerup', drop);
    st.addEventListener('pointercancel', drop);
    st.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
    st.addEventListener('click', e => {
      const n = e.target.closest('.sx-bb1');
      if (!n) return;
      if (e.target.closest('.sx-go')) split(n.b);
      else if (!e.detail) toggle(n.b.key);
    });
    st.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { e.stopPropagation(); toggle(open); } });

    /* поза екраном не рахуємо: бережемо батарею */
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen && W) wake(); }).observe(st);
    new ResizeObserver(() => {
      const w = st.clientWidth, h = st.clientHeight, first = !W;
      if (!w || (w === W && h === H)) return;
      W = w;
      H = h;
      if (first) show(); else lay();
    }).observe(st);
    let stale = false;
    const theme = () => { stale = !root.isConnected; if (stale) return; colors(); paint(); };
    new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; st.classList.add('nogl'); });
    cv.addEventListener('webglcontextrestored', () => { initGL(); paint(); });
    function setLook(k) {
      look = k;
      st.dataset.look = k;
      if (W) paint();
    }
    async function setFont(k) {
      face = k;
      const [, name, a, b] = FONTS[k];
      if (name) await loadFont(name, a, b);
      if (face !== k) return;
      family = name ? `'${name}',${SYS}` : SYS;
      weights = [a, b];
      TW.clear();
      st.style.setProperty('--ff', family);
      st.style.setProperty('--fn', a);
      st.style.setProperty('--fb', b);
      if (W) lay();
    }
    initGL();
    colors();
    setLook(look);
    setFont(face);
    return {
      show, setLook, setFont,
      vis(v) {
        if (v === alive) return;
        alive = v;
        if (v) wake();
      },
      
      get bodies() { return B; },
      get running() { return !!raf; },
    };
  }

  async function loadFont(name, a, b) {
    const id = 'sx-font-' + name;
    if (!document.getElementById(id)) {
      const l = Object.assign(document.createElement('link'), { id, rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${name}:wght@${a};${b}&display=swap` });
      const ready = new Promise(r => { l.onload = l.onerror = r; setTimeout(r, 4000); });
      document.head.append(l);
      await ready;
    }
    try { await Promise.all([a, b].map(w => document.fonts.load(`${w} 20px '${name}'`, 'Позиція USDJPY +−0123456789%'))); } catch { }
  }
  return { init, LOOKS, FONTS, get look() { return look; }, get font() { return face; } };
})();
