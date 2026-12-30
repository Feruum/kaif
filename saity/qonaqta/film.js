window.SITE={"pics": ["p-besh", "p-baursak", "p-et", "p-nan", "p-koje", "p-kuyr", "p-kymyz", "p-kurt", "samovar", "apples"], "map": [[0, 0.52], [2, 2.95], [2.6, 3.7], [4.2, 6.7], [4.8, 7.72], [5.4, 7.95], [6, 8.5], [6.6, 8.85], [7.2, 9.36], [7.8, 9.7], [8.4, 10.22], [9, 10.6], [9.6, 11.06], [10, 11.3], [10.6, 12], [11.8, 13.6], [12.4, 14.4], [13.8, 16.8], [14.4, 17.5], [15.8, 20.3], [16.7, 21.8], [17.8, 23]], "words": [[-1, 3.15, "ҚОНАҚТА"], [3.15, 7.1, "ДАСТАРҚАН"], [7.3, 8.157, "БЕШБАРМАҚ"], [8.157, 9.014, "БАУЫРСАҚ"], [9.014, 9.871, "НАУРЫЗ КӨЖЕ"], [9.871, 10.729, "ҚЫМЫЗ"], [10.729, 11.35, "ҚҰРТ"], [11.35, 13.85, "САМАУЫРЫН"], [13.85, 17, "ШАШУ"], [17, 20.57, "БӘРІ"], [20.9, 99, "ШАЙ"]]};
'use strict';
(() => {
  const DATA = window.SITE, root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.querySelector('.stage'), flight = document.querySelector('.flight'), small = Math.min(innerWidth, innerHeight) < 700;
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { alpha: false }), gc = document.createElement('canvas'); gc.className = 'pic';
  let gl = gc.getContext('webgl', { antialias: false, alpha: false }), W, H, SC, wide, film, amb = 0;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => clamp((t - a) / (b - a));
  const io = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, out = k => 1 - Math.pow(1 - k, 3), inn = k => k * k * k, smooth = k => k * k * (3 - 2 * k);
  const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const IMG = {}, STK = {}, FONT = '"Kok Tu Min"', K_ = { get amb() { return amb; } };
  async function pics(list) { await Promise.all(list.map(async n => { const i = new Image(); i.src = `a/${small ? 'm/' : ''}${n}.webp`; await i.decode(); IMG[n] = i; })); }
  function build() {
    const vw = stage.clientWidth, vh = stage.clientHeight; wide = vw >= vh; W = wide ? Math.round(1080 * vw / vh) : 1080; H = wide ? 1080 : Math.round(1080 * vh / vw);
    SC = Math.min(vw * Math.min(devicePixelRatio || 1, small ? 1.6 : 1.4), small ? 640 : 1680) / W; cv.width = gc.width = Math.round(W * SC); cv.height = gc.height = Math.round(H * SC); g.imageSmoothingQuality = 'medium';
    let now = 0; const P = (w, t) => wide ? w : t, Film = {}, wd = W, ht = H;
    film = ((W, H) => {
      function pic(n, x, y, w, { ax = .5, ay = .5, r = 0, a = 1, fx = 1, h } = {}) { const i = IMG[n]; if (!i || a <= 0) return; h = h || w * i.height / i.width; g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); g.scale(fx, 1); g.drawImage(i, -w * ax, -h * ay, w, h); g.restore(); }
      const flat = c => { g.fillStyle = c; g.fillRect(-W, -H, W * 3, H * 3); }, at = (x, y, z, r, fn) => { g.save(); g.translate(x, y); g.scale(z, z); if (r) g.rotate(r); fn(); g.restore(); };
      const word = () => { for (const [t, end, w] of DATA.words) if (now >= t && now < end) return { t, end, w }; return null; };
      const capW = (s, size) => { g.font = `${size}px ${FONT}`; return g.measureText(s).width; };
      function text(s, x, y, w, h, col, { sh = 0, shc = 'rgba(0,0,0,.6)', k = 1, r = 0 } = {}) {
        const size = Math.min(w / (capW(s, 100) / 100), h / .7), ww = capW(s, size); g.save(); g.translate(x, y); if (r) g.rotate(r); g.translate(-ww / 2, 0);
        if (k < 1) { g.beginPath(); g.rect(-size, -size * 1.3, size + (ww + size * .1) * k, size * 1.8); g.clip(); }
        g.font = `${size}px ${FONT}`; g.fillStyle = col; if (sh) { g.shadowColor = shc; g.shadowBlur = sh * SC; g.shadowOffsetY = sh * .2 * SC; } g.fillText(s, 0, 0); g.restore();
      }
      const sung = (x, y, w, h, col, o = {}) => { const s = word(); if (s) text(s.w, x, y, w, h, col, { k: out(seg(now, s.t - .05, s.t + .16)), ...o }); };
// qonaqta: a guest at the table. The dastarkhan from above, spun like a record
const RED = '#e5341c', GOLD = '#ffb51a', TEAL = '#009c9a', CREAM = '#fff0d0', INK = '#1a0f26', BLUE = '#2238c4', PINK = '#ff7fa6';
const DISH = ['p-besh', 'p-baursak', 'p-et', 'p-nan', 'p-koje', 'p-kuyr', 'p-kymyz'];
Object.assign(Film, { start: 64.712, dur: 24, bpm: 140,
  print: `
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float dots(vec2 p,float a,float s){float c=cos(a),d=sin(a);p=mat2(c,-d,d,c)*p/s;return (cos(p.x*6.2832)+cos(p.y*6.2832))*.25+.5;}
  void main(){
    vec2 p=v*R; vec2 o=vec2(2.4+K*9.,1.2)/R;
    vec3 c=vec3(texture2D(s,v+o).r,texture2D(s,v).g,texture2D(s,v-o).b);
    float l=dot(c,vec3(.3,.59,.11)); c=clamp(mix(vec3(l),c,1.3),0.,1.); c=smoothstep(-.02,.98,c);
    float d=dots(p,.4,9.); float ink=smoothstep(.0,.06,(.33-l)*1.35-(1.-d)*.62);
    c=mix(c,vec3(.10,.05,.15),ink*.85);
    c+=(h(floor(p*.7)+T)-.5)*.05; c=mix(c,c*vec3(1.,.985,.95),.8);
    gl_FragColor=vec4(c,1.);
  }` });
const B = 60 / 140, beat = t => t / B, hit = t => Math.exp(-((beat(t) % 1)) * 4.5), bar = t => Math.floor(beat(t));
Film.kick = t => hit(t) * .6;
const CUTS = [3.15, 7.3, 11.35, 13.85, 17, 20.57];
const nofast = t => CUTS.some(c => Math.abs(t - c) < .2) ? 10 : (beat(t) % 1) < .35 ? 5 : 4;
const back = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
// every photograph gets the white edge and hard shadow of a cut-out sticker, once
const STK = {};
function sticker(n) {
  if (STK[n]) return STK[n]; const i = IMG[n], s = 900 / Math.max(i.width, i.height), w = i.width * s, h = i.height * s, m = 40, mkc = () => { const c = document.createElement('canvas'); c.width = w + m * 2; c.height = h + m * 2; return [c, c.getContext('2d')]; };
  const [a, x] = mkc(); x.drawImage(i, m, m, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff8e8'; x.fillRect(0, 0, 2e3, 2e3);
  const [c, y] = mkc();  for (let k = 0; k < 40; k++) y.drawImage(a, Math.cos(k / 40 * 6.283) * 15, Math.sin(k / 40 * 6.283) * 15); y.drawImage(i, m, m, w, h);
  const [d, z] = mkc(); z.drawImage(a, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = 'rgba(26,10,34,.42)'; z.fillRect(0, 0, 2e3, 2e3); return STK[n] = { c, d };
}
// size = longest side in frame units, lift = how far above the table
function dish(n, x, y, size, r = 0, lift = 1, a = 1) { if (!IMG[n]) return; const { c, d } = sticker(n), s = size / 900, w = c.width * s, h = c.height * s; g.save(); g.globalAlpha *= a; for (const [q, ox] of [[d, 16 * lift], [c, 0]]) { g.save(); g.translate(x + ox, y + ox * 1.4); g.rotate(r); g.drawImage(q, -w / 2, -h / 2, w, h); g.restore(); } g.restore(); }
// ram's horns, the oldest figure of the felt carpets
function horn(x, y, s, r, col) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 17; g.lineCap = 'round'; g.lineJoin = 'round'; for (const f of [1, -1]) { g.save(); g.scale(f, 1); g.beginPath(); g.moveTo(0, 62); g.bezierCurveTo(0, 4, 12, -46, 48, -48); g.bezierCurveTo(88, -48, 88, 6, 52, 6); g.bezierCurveTo(32, 6, 32, -18, 48, -20); g.stroke(); g.restore(); } g.restore(); }
const ring = (n, rad, s, rot, col, turn = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + rot; horn(Math.cos(a) * rad, Math.sin(a) * rad, s, a + Math.PI / 2 + turn, col); } };
const disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
const D = Math.hypot(W, H) / 2, M = Math.min(W, H);
function cloth(rot, c1, c2, c3, R0) { disc(R0, c2); disc(R0 * .95, c1); g.save(); g.rotate(rot); ring(22, R0 * .85, R0 / 900, 0, c2); g.restore(); disc(R0 * .76, c3); disc(R0 * .74, c1); }
const W1 = (x, y, w, h, col, edge, o = {}) => { const s = word(); if (!s) return; const k = seg(now, s.t - .05, s.t + .14), z = lerp(1.5, 1, back(k)) + .04 * hit(now); at(x, y, z, o.r || 0, () => { const size = Math.min(w / (capW(s.w, 100) / 100), h / .7), ww = capW(s.w, size), cap = size * .7; g.font = `${size}px ${FONT}`; g.letterSpacing = size * .02 + 'px'; g.lineJoin = 'round'; if (edge) { g.strokeStyle = edge; g.lineWidth = size * .2; g.fillStyle = edge; g.strokeText(s.w, -ww / 2 + size * .05, cap / 2 + size * .06); g.strokeText(s.w, -ww / 2, cap / 2); } g.fillStyle = col; g.fillText(s.w, -ww / 2, cap / 2); }); };

// 1. the table is laid: a dish on every beat
function lay(t) {
  flat(RED); const z = 1 + .1 * t / 3.15 + .035 * hit(t); at(W / 2, H / 2, z, 0, () => {
    ring(P(26, 26), D * .96, 1.5, 0, '#c4240f'); cloth(-t * .25 - K_.amb * .08, CREAM, GOLD, RED, P(H * .62, W * .72));
    const n = 7; for (let i = 0; i < n; i++) { const at0 = i * B - .12, k = seg(t, at0, at0 + .2); if (k <= 0) continue; const a = i * 6.2832 * 3 / 7 - 1.57, q = lerp(3.4, 1, out(k)) + .1 * Math.sin(seg(t, at0 + .2, at0 + .45) * Math.PI); dish(DISH[i], Math.cos(a) * P(700, 370), Math.sin(a) * P(385, 690), P(480, 500) * q, a + i + t * .3, 1 + (q - 1) * 7, clamp(k * 4)); }
  });
  W1(W / 2, H / 2, W * P(.4, .8), H * P(.24, .12), RED, CREAM);
}
// 2. the table turns
function spin(t) {
  const u = t - 3.15, i = Math.floor(beat(u) / 2), c = [[GOLD, TEAL, CREAM, RED], [TEAL, CREAM, RED, GOLD], [BLUE, GOLD, RED, CREAM], [RED, CREAM, TEAL, GOLD], [PINK, BLUE, GOLD, CREAM]][i % 5]; flat(c[0]);
  const rot = K_.amb * .1 + u * .9 + .35 * Math.floor(beat(u)) + .35 * out(clamp((beat(u) % 1) * 2.4)), z = lerp(2.6, 1, out(seg(u, 0, .5))) + .03 * hit(u) + 1.6 * inn(seg(t, 6.95, 7.35));
  at(W / 2, H / 2, z, 0, () => { g.save(); g.rotate(-rot * .4); ring(30, D * 1.0, 1.6, 0, c[1]); g.restore(); const R0 = P(H * .6, W * .68); cloth(-rot, c[2], c[1], c[3], R0); for (let j = 0; j < 7; j++) { const a = j / 7 * 6.2832 + rot; dish(DISH[j], Math.cos(a) * R0 * P(1.0, .92), Math.sin(a) * R0 * P(1.0, .92), R0 * .66, a + rot, 1.4); } disc(R0 * P(.5, .48), c[3]); });
  if (t < 7.1) W1(W / 2, H / 2, P(H * .6, W * .62), H * P(.22, .1), c[3] === CREAM ? RED : CREAM, c[3] === CREAM ? null : INK);
}
// 3. one dish as big as the screen, another every two beats
function plate(t) {
  const u = t - 7.3, i = Math.floor(beat(u) / 2), k = (beat(u) / 2) % 1, n = ['p-besh', 'p-baursak', 'p-koje', 'p-kymyz', 'p-kurt'][clamp(i, 0, 4)], bg = [TEAL, BLUE, GOLD, RED, PINK][clamp(i, 0, 4)]; flat(bg);
  at(W / 2, H / 2, 1, u * .3, () => ring(24, D * .9, 1.7, 0, [CREAM, GOLD, RED, GOLD, CREAM][clamp(i, 0, 4)]));
  const s = P(H * 1.12, W * 1.18); dish(n, W / 2 + (i % 2 ? 1 : -1) * W * (1 - back(clamp(k * 4.2))) * .9, H / 2, s * (1 + .1 * k + .03 * hit(u)), (i % 2 ? -1 : 1) * (K_.amb * .06 + u * .55 + .6 * (1 - out(clamp(k * 3)))), 3);
  W1(W / 2, H / 2, W * P(.72, .78), H * P(.3, .14), CREAM, INK, { r: i % 2 ? .035 : -.045 });
}
// 4. the samovar
function tea(t) {
  const u = t - 11.35, i = bar(u); flat(i % 2 ? '#ffc23c' : GOLD); at(W * P(.21, .5), H * .52, 1, u * .35 + K_.amb * .12, () => { for (let j = 0; j < 14; j++) { g.fillStyle = RED; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, D * 2.4, j / 14 * 6.2832, (j + .5) / 14 * 6.2832); g.fill(); } disc(P(H * .5, W * .56), CREAM); ring(20, P(H * .43, W * .485), .9, 0, RED); });
  const k = back(seg(u, 0, .32)); for (let j = 0; j < 14; j++) { const a = rnd(j) * 6.28, v = (rnd(j + 9) + u * .55 + K_.amb * .07) % 1; dish(j % 3 ? 'p-baursak' : 'p-kurt', W / 2 + Math.cos(a) * D * v * 1.3, H * .52 + Math.sin(a) * D * v * 1.3, 90 + 260 * v, a + u * 3, 1.5, clamp(v * 5)); }
  const word1 = () => W1(W * P(.67, .5), H * P(.52, .24), W * P(.52, .8), H * P(.34, .14), RED, CREAM);
  dish('samovar', W * P(.21, .5), H * P(.52, .6) + (1 - k) * H, P(H * .98, H * .62) * (1 + .04 * hit(u)), .05 * Math.sin(beat(u) * Math.PI), 2); word1();
}
// 5. straight up out of the pot: food flying past the lens
function tunnel(t) {
  const u = t - 13.85; flat(BLUE); at(W / 2, H / 2, 1, -u * .5, () => { for (let j = 7; j >= 0; j--) { const v = ((j + u * 1.6) % 8) / 8, r = D * 1.5 * v * v; g.save(); g.rotate(j); disc(r + 40 * v, [TEAL, BLUE][j % 2]); ring(16, r * .86, r / 620, 0, [GOLD, PINK][j % 2]); g.restore(); } });
  const all = []; for (let j = 0; j < 34; j++) all.push([(rnd(j * 3) + (u + K_.amb * .14) * (.42 + .1 * rnd(j))) % 1, j]); all.sort((a, b) => a[0] - b[0]);
  const put = ([v, j]) => { const a = j * 2.399 + u * .8, r = D * 1.35 * v * v + 60 * v; dish([...DISH, 'p-kurt', 'apples'][j % 9], W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, 40 + 760 * v * v, a + u * 2, 1 + v * 3, clamp(v * 6)); };
  all.filter(x => x[0] < .72).forEach(put); W1(W / 2, H / 2, W * P(.62, .84), H * P(.3, .13), CREAM, INK); all.filter(x => x[0] >= .72).forEach(put);
}
// 6. everything at once
function everything(t) {
  const u = t - 17, rows = P(4, 7), cell = H / rows, cols = Math.ceil(W / cell) + 3, C = [RED, GOLD, TEAL, PINK, BLUE, CREAM], z = 1 + .05 * hit(u) + .1 * u / 3.5; flat(RED);
  at(W / 2, H / 2, z, -.06 + .02 * u, () => { g.translate(-W / 2, -H / 2); for (let j = -1; j <= rows; j++) { const dir = j % 2 ? 1 : -1, off = ((u * 230 + K_.amb * 40) * dir + 60 * dir * bar(u)) % (cell * 42), base = Math.floor(off / cell); for (let i = -2; i < cols; i++) { const id = i - base, x = i * cell + (off - base * cell), y = j * cell, m = ((id * 5 + j * 11) % 97 + 97) % 97; g.fillStyle = C[(m + bar(u) * (m % 3 ? 0 : 1)) % 6]; g.fillRect(x, y, cell + 1.5, cell + 1.5); dish([...DISH, 'p-kurt', 'samovar', 'apples'][m % 10], x + cell / 2, y + cell / 2, cell * .92, (m % 5 - 2) * .1 + (m % 2 ? 1 : -1) * .16 * hit(u), .7); } } });
  W1(W / 2, H / 2, W * P(.8, .74), H * P(.32, .14), CREAM, INK, { r: -.04 });
}
// 7. one life, one cup
function piala(t) {
  const u = t - 20.57, k = seg(u, 0, .75); flat(TEAL); at(W / 2, H / 2, 1, u * .12 + K_.amb * .05, () => { ring(28, D * .93, 1.6, 0, '#0fb3ae'); ring(20, D * .68, 1.3, .1, '#0fb3ae'); });
  if (k < 1) for (let j = 0; j < 40; j++) { const a = j * 2.399 + inn(k) * 3, r = D * 1.1 * Math.sqrt(rnd(j) + .02) * (1 - inn(k)); dish(DISH[j % 7], W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, 420 * (1 - inn(k)) + 8, a + k * 4, 1); }
  const R0 = P(H * .4, W * .43) * back(seg(u, .4, .8)) * (1 + .03 * u + .018 * hit(u)) * (1 + 5 * inn(seg(u, 2.75, 3.43))); if (u < .4) return;
  at(W / 2, H / 2, 1, 0, () => {
    g.save(); g.translate(R0 * .1, R0 * .14); disc(R0 * 1.02, 'rgba(10,20,50,.4)'); g.restore(); disc(R0, '#fffaf0'); g.save(); g.rotate(u * .3); g.strokeStyle = BLUE; g.lineWidth = R0 * .016; g.beginPath(); g.arc(0, 0, R0 * .965, 0, 7); g.stroke(); ring(18, R0 * .885, R0 / 1050, 0, BLUE); g.restore();
    const q = g.createRadialGradient(-R0 * .2, -R0 * .25, R0 * .1, 0, 0, R0 * .8); q.addColorStop(0, '#e9a55c'); q.addColorStop(.7, '#c9762f'); q.addColorStop(1, '#8d4316'); disc(R0 * .8, '#7d3a12'); disc(R0 * .785, q);
    g.save(); g.beginPath(); g.arc(0, 0, R0 * .785, 0, 7); g.clip(); for (let j = 0; j < 4; j++) { const v = ((beat(u) / 4 + K_.amb * .3 + j / 4) % 1); g.globalAlpha = (1 - v) * .55; g.strokeStyle = '#ffdca4'; g.lineWidth = R0 * .02; g.beginPath(); g.arc(0, 0, R0 * .8 * v, 0, 7); g.stroke(); } g.globalAlpha = .28; g.fillStyle = '#fff3d8'; g.beginPath(); g.ellipse(-R0 * .3, -R0 * .42, R0 * .28, R0 * .1, -.6, 0, 7); g.fill(); g.restore();
    if (u < 3.1) W1(0, 0, R0 * 1.35, R0 * .42, CREAM, '#6b2c0a');
  });
}
Film.draw = t => { const S = [lay, spin, plate, tea, tunnel, everything, piala]; S[CUTS.filter(c => t >= c).length](t); };

      return Film;
    })(wd, ht);
    film.paint = t => { now = t; g.setTransform(SC, 0, 0, SC, 0, 0); g.globalAlpha = 1; film.draw(t); };
    if (gl) shader(film.print);
  }
  const U = {};
  function shader(fs) {
    // dots stay at least about 3 css px wide on small screens, so they never turn into moire
    const k = Math.max(1, 3.4 / (6.5 * stage.clientWidth / W)); fs = fs.replace(/(dots\(p,[.\d]+,)([\d.]+)\)/g, (m, a, b) => a + (b * k).toFixed(2) + ')');
    const c = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision ? 'highp' : 'mediump', prog = gl.createProgram();
    gl.attachShader(prog, c(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}')); gl.attachShader(prog, c(gl.FRAGMENT_SHADER, `precision ${hp} float;varying vec2 v;uniform sampler2D s;uniform vec2 R;uniform float T;uniform float K;` + fs)); gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    for (const n of ['R', 'T', 'K']) U[n] = gl.getUniformLocation(prog, n); gl.viewport(0, 0, gc.width, gc.height);
  }
  function show(t) {
    film.paint(t); if (!gl) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cv); gl.uniform2f(U.R, W, H); gl.uniform1f(U.T, still ? 0 : Math.floor(performance.now() / 110) % 50); gl.uniform1f(U.K, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const plain = () => { gl = null; cv.className = 'pic on'; gc.replaceWith(cv); };
  gc.addEventListener('webglcontextlost', plain);
  // scroll: [screen, place in the film]
  const M = DATA.map, screens = M[M.length - 1][0]; flight.style.height = `calc(${screens} * 100vh + 100vh)`;
  const pos = () => clamp(-flight.getBoundingClientRect().top / Math.max(1, flight.offsetHeight - innerHeight)) * screens;
  const tAt = s => { let i = 0; while (i < M.length - 2 && s > M[i + 1][0]) i++; return lerp(M[i][1], M[i + 1][1], seg(s, M[i][0], M[i + 1][0])); };
  const sAt = t => { let i = 0; while (i < M.length - 2 && t > M[i + 1][1]) i++; return lerp(M[i][0], M[i + 1][0], seg(t, M[i][1], M[i + 1][1])); };
  const texts = [...document.querySelectorAll('.txt')].map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b })), rail = document.querySelector('.rail');
  texts.forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', x.el.querySelector('h1,h2').textContent); b.onclick = () => scrollTo({ top: flight.offsetTop + sAt(lerp(x.a, x.b, .45)) / screens * (flight.offsetHeight - innerHeight), behavior: still ? 'auto' : 'smooth' }); rail.append(b); x.dot = b; });
  let cur = null, last = 0, drawn = null, vw0, vh0;
  function tick(ms) {
    requestAnimationFrame(tick); const dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (document.hidden || flight.getBoundingClientRect().bottom < -50) return;
    let goal = tAt(pos()); if (still) { const x = texts.find(x => goal < x.b) || texts[texts.length - 1]; goal = lerp(Math.max(x.a, M[0][1]), Math.min(x.b, M[M.length - 1][1]), .5); cur = goal; } else amb += dt;
    cur = cur === null ? goal : cur + (goal - cur) * (1 - Math.exp(-dt * 9)); if (Math.abs(goal - cur) < .0005) cur = goal;
    for (const x of texts) { const on = cur >= x.a && cur < x.b; if (on !== x.on) { x.on = on; x.el.classList.toggle('on', on); x.dot.classList.toggle('on', on); if (on) x.dot.setAttribute('aria-current', 'true'); else x.dot.removeAttribute('aria-current'); } }
    if (still && drawn === cur) return; show(cur); drawn = cur;
  }
  const kk = document.getElementById('lang'), tr = [...document.querySelectorAll('[data-kk]')]; tr.forEach(e => e.dataset.ru = e.innerHTML);
  const setLang = l => { root.lang = l; tr.forEach(e => e.innerHTML = l === 'kk' ? e.dataset.kk : e.dataset.ru); kk.textContent = l === 'kk' ? 'Рус' : 'Қаз'; kk.lang = l === 'kk' ? 'ru' : 'kk'; kk.setAttribute('aria-label', l === 'kk' ? 'Переключить на русский' : 'Қазақ тіліне ауысу'); try { localStorage.lang = l; } catch {} };
  kk.hidden = false; kk.onclick = () => setLang(root.lang === 'kk' ? 'ru' : 'kk'); try { if (localStorage.lang === 'kk') setLang('kk'); } catch {}
  (async () => {
    try {
      const f = new FontFace('Kok Tu Min', 'url(KokTuMin.woff2)'); document.fonts.add(f); await Promise.all([f.load(), pics(DATA.pics)]);
      stage.append(gc); if (!gl) plain(); try { build(); } catch (e) { console.warn(e); plain(); build(); }
      vw0 = innerWidth; vh0 = innerHeight; let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (innerWidth !== vw0 || Math.abs(innerHeight - vh0) > 130) { vw0 = innerWidth; vh0 = innerHeight; build(); drawn = null; } }, 120); });
      cur = tAt(pos()); show(cur); (gl ? gc : cv).classList.add('on'); requestAnimationFrame(tick);
    } catch (e) { console.warn('plain page', e); root.classList.remove('fly'); }
  })();
})();
