window.SITE={"pics": ["tower", "mount", "mountn", "hill", "town", "night", "room", "cabin", "nauryz", "mama", "cloud1", "cloud2", "branch", "apples"], "map": [[0, 0.9], [1.4, 3.6], [2.4, 7], [4, 10.7], [5, 12.9], [6.1, 15.9], [7.3, 18.6], [8.5, 22], [9.4, 24.2], [10, 24.8], [10.7, 25.7], [11.7, 28], [12.8, 30.6]], "words": [[-1, 5.5, "ҮЙДЕ"], [6.35, 11.5, "АЛМАТЫ"], [11.6, 16.7, "ТҮН"], [17.9, 23.3, "АНА"], [23.4, 26.7, "АЛМА"], [27.1, 99, "ОТБАСЫ"]]};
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
// Uıde: from the mountains of Almaty down to the lit window, to the family, the apple tree, and back up to the mountains
Object.assign(Film, { start: 95.14, dur: 31.17, bpm: 77,
  print: `
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float dots(vec2 p,float a,float s){float c=cos(a),d=sin(a);p=mat2(c,-d,d,c)*p/s;return (cos(p.x*6.2832)+cos(p.y*6.2832))*.25+.5;}
  void main(){
    vec2 p=v*R; vec2 o=vec2(1.6,-1.)/R;
    vec3 c=vec3(texture2D(s,v+o).r,texture2D(s,v).g,texture2D(s,v-o).b);
    float l=dot(c,vec3(.3,.59,.11));
    vec3 A=vec3(.085,.075,.25),B=vec3(.76,.25,.35),C=vec3(1.,.66,.36),D=vec3(1.,.955,.85);
    vec3 m=l<.38?mix(A,B,smoothstep(.0,.38,l)):l<.68?mix(B,C,(l-.38)/.30):mix(C,D,smoothstep(.68,1.,l));
    c=mix(c,m,.46);
    float d=dots(p,.62,6.5); float mid=smoothstep(.06,.3,l)*(1.-smoothstep(.62,.95,l));
    c*=1.-.24*mid*smoothstep(.45,.62,d-(l-.45)*.45);
    float g=n(p*.9+T*7.)*.6+n(p*.35)*.4; c+=(g-.5)*.075; c=mix(c,c*vec3(1.02,1.,.95),.6);
    gl_FragColor=vec4(c,1.);
  }` });
const CREAM = '#fff4dc', SUN = '#ffd34d';
const nofast = t => ([[5.55, 6.5], [11.1, 12.3], [16.6, 18.4], [23.0, 24.0], [26.5, 27.4]].some(([a, b]) => t > a && t < b) ? 8 : 1);
const sky = (stops, h = H) => { const l = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(-W, -H, W * 3, H * 3); };
const sunDisc = (x, y, r, c0 = '#fff3c4', c1 = 'rgba(255,190,90,0)') => { const q = g.createRadialGradient(x, y, r * .9, x, y, r * 3.4); q.addColorStop(0, 'rgba(255,205,120,.75)'); q.addColorStop(1, c1); g.fillStyle = q; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = c0; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// zoom about a point in the frame, deeper layers moving less
const L = (z, m, cx, cy, fn) => { const s = Math.pow(z, m); g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); fn(); g.restore(); };
const petals = (t, n, a = 1, seed = 0) => { for (let i = 0; i < n; i++) { const q = rnd(i + seed), z = .5 + rnd(i + 40 + seed) * 1.6, x = ((rnd(i + 80 + seed) * 1.4 * W + t * (60 + 90 * q) * z) % (W * 1.3)) - W * .15, y = ((rnd(i + 120 + seed) * 1.2 * H + t * (70 + 70 * q) * z) % (H * 1.2)) - H * .1; g.save(); g.translate(x + Math.sin(t * 1.7 + i) * 30, y); g.rotate(t * (1 + q) + i); g.scale(1, .35 + .6 * Math.abs(Math.sin(t * 2.1 + i * 2))); g.globalAlpha *= a; g.fillStyle = i % 3 ? '#fff1ea' : '#ffb9c0'; g.beginPath(); g.ellipse(0, 0, 13 * z, 8 * z, 0, 0, 7); g.fill(); g.restore(); } };

// 1. dawn, Kok-Tobe; the word stands between the peaks and the tower
function dawn(t, word = true) {
  const k = t / 6, z = 1 + .42 * k + 1.7 * inn(seg(t, 4.9, 6.3)), cx = W * P(.5, .5), cy = H * P(.62, .6);
  sky([[0, '#5b6fb4'], [.35, '#e79aa0'], [.62, '#ffd49a'], [1, '#ffe9c0']]);
  L(z, .1, cx, cy, () => sunDisc(W * P(.76, .7), H * lerp(P(.46, .47), P(.24, .3), out(seg(t, 0, 5))), P(74, 82)));
  L(z, .25, cx, cy, () => { pic('cloud1', W * P(.16, .1) + t * 16 + Math.sin(K_.amb * .12) * 60, H * P(.13, .15), P(560, 500), { a: .75 }); pic('cloud2', W * P(.9, .95) - t * 11 - Math.sin(K_.amb * .1) * 50, H * P(.14, .37), P(520, 470), { a: .6 }); });
  L(z, .45, cx, cy, () => pic('mount', W * P(.46, .32), H * P(.4, .44), P(2700, 2900 * Math.max(1, H / 1920) * 1.04), { ay: 0 }));
  if (word) L(z, .62, cx, cy, () => sung(W * P(.6, .5), H * P(.36, .26), W * P(.56, .8), H * P(.2, .1), CREAM, { sh: 34, shc: 'rgba(70,20,60,.55)' }));
  L(z, .8, cx, cy, () => pic('tower', W * P(.2, .5), H * P(1.02, .94), P(118, 150), { ay: 1 }));
  L(z, 1.1, cx, cy, () => pic('hill', W * .5, H * P(.8, .8), P(2900, 2700 * Math.max(1, H / 1920) * 1.04), { ay: 0 }));
  L(z, 1.9, cx, cy, () => { pic('cloud2', W * P(.95, 1.02) - t * 26, H * P(1.0, .98), P(900, 900), { a: .9 }); pic('cloud1', W * P(.02, -.05) + t * 22, H * P(1.04, 1.0), P(980, 900), { a: .9 }); });
}
// 2. over the roofs with the cable car
function cable(t) {
  const u = t - 6, k = u / 5.6, z = 1 + .1 * k;
  sky([[0, '#4a62b0'], [.4, '#f0a08f'], [.75, '#ffd9a0'], [1, '#ffe9c0']]);
  sunDisc(W * P(.2, .25), H * P(.3, .32), P(60, 66));
  pic('cloud2', W * .8 - u * 30, H * P(.14, .13), P(560, 560), { a: .7 });
  L(z, .4, W / 2, H * .6, () => pic('mount', W * P(.58, .7) - u * P(26, 22), H * P(.36, .36), P(2700, 2500 * Math.max(1, H / 1920) * 1.04), { ay: 0 }));
    L(z, 1, W / 2, H * .6, () => { pic('town', W * P(.62, .9) - u * P(70, 60), H * P(1.4, 1.12), P(2700, 3000 * Math.max(1, H / 1920) * 1.04), { ay: 1 }); });
  L(z, .6, W / 2, H * .6, () => sung(W * .5, H * P(.31, .26), W * P(.78, .88), H * P(.25, .11), CREAM, { sh: 40, shc: 'rgba(50,10,50,.8)' }));
  // the wire and the car: they cross the whole frame, close
  const x = lerp(W * 1.25, W * P(-.12, -.35), smooth(seg(u, -.5, 6.2))), slope = P(.13, .12), wy = X => H * P(.3, .4) + (X - W / 2) * -slope, w = P(400, 480);
  g.strokeStyle = '#1b1838'; g.lineWidth = 7; g.beginPath(); g.moveTo(-50, wy(-50)); g.lineTo(W + 50, wy(W + 50)); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-50, wy(-50) - 60); g.lineTo(W + 50, wy(W + 50) - 90); g.stroke();
  pic('cabin', x, wy(x) - 12, w, { ay: .05, ax: .62, r: .022 * Math.sin(u * 2.2 + K_.amb * 1.6) });
}
// 3. night: the lights of the city, then one window among many
const stars = (t, h) => { for (let i = 0; i < 150; i++) { g.globalAlpha = (.35 + .65 * rnd(i)) * (.6 + .4 * Math.sin(t * 3 + i + K_.amb * 2)); g.fillStyle = '#fff4dc'; g.beginPath(); g.arc(rnd(i + 300) * W, rnd(i + 600) * h, 1 + 2.4 * rnd(i + 900), 0, 7); g.fill(); } g.globalAlpha = 1; };
function night(t) {
  const u = t - 11.6, z = 1.02 + .11 * u;
  sky([[0, '#0b0d33'], [.45, '#2a1d5e'], [.8, '#6a2f6b'], [1, '#6a2f6b']]); stars(t, H * .5);
  g.save(); L(z, .3, W / 2, H * .5, () => pic('mountn', W * P(.5, .4), H * P(.22, .33), P(2500, 2300 * Math.max(1, H / 1920) * 1.04), { ay: 0 })); g.restore();
  L(z, .1, W / 2, H * .5, () => sung(W * .5, H * P(.27, .27), W * P(.7, .78), H * P(.21, .105), SUN, { sh: 60, shc: 'rgba(255,140,60,.55)' }));
  L(z, 1, W / 2, H * .55, () => pic('night', W * P(.5, .62), H * P(1.34, 1.02), P(2250, 2500 * Math.max(1, H / 1920) * 1.04), { ay: 1 }));
}
const WIN = P({ w: 250, h: 138, gx: 330, gy: 226 }, { w: 230, h: 236 * H / 1920, gx: 300, gy: 330 * H / 1920 });
function home(t) {          // a wall of windows; the camera goes into ours
  const u = t - 16.7, into = io(seg(u, .25, 2.0)), z = Math.exp(lerp(0, Math.log(P(8.2, 8.9)), into)) * (1 + .035 * Math.max(0, u - 2)), cx = W / 2, cy = H / 2;
  sky([[0, '#14123c'], [1, '#3a2258']]);
  g.save(); g.translate(cx, cy); g.scale(z, z);
  g.fillStyle = '#1d1945'; g.fillRect(-W, -H, W * 2, H * 2);
  const ours = (i, j) => i === 0 && j === 0;
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const x = i * WIN.gx - WIN.w / 2, y = j * WIN.gy - WIN.h / 2; if (Math.abs(x) * z > W * 1.2 || Math.abs(y) * z > H * 1.2) continue; const lit = ours(i, j) || rnd(i * 13 + j * 7 + 50) > .42, tone = rnd(i * 5 + j * 11);
    g.fillStyle = '#0f0d2c'; g.fillRect(x - 9, y - 9, WIN.w + 18, WIN.h + 26);
    if (ours(i, j)) { g.save(); g.beginPath(); g.rect(x, y, WIN.w, WIN.h); g.clip(); room(t, into); g.restore(); }
    else { g.fillStyle = lit ? ['#ffb14e', '#ffd889', '#ff8a5c'][Math.floor(tone * 3)] : '#25215a'; g.fillRect(x, y, WIN.w, WIN.h); if (lit) { g.fillStyle = 'rgba(120,40,50,.35)'; g.fillRect(x, y, WIN.w * .2, WIN.h); g.fillRect(x + WIN.w * .8, y, WIN.w * .2, WIN.h); } g.fillStyle = '#0f0d2c'; g.fillRect(x + WIN.w * .48, y, 9, WIN.h); g.fillRect(x, y + WIN.h * .3, WIN.w, 7); }
  }
  g.restore();
  if (into > .75) sung(W * P(.25, .5), H * P(.58, .22), W * P(.42, .86), H * P(.26, .12), CREAM, { sh: 40, shc: 'rgba(60,0,20,.85)' });
}
function room(t, into) {    // in window units: the frame of the video is W/zoom wide here
  const Z = P(8.2, 8.9), u = Math.max(0, t - 18.4); g.save(); g.scale(1 / Z, 1 / Z);
  const s = 1 + .02 * u; g.save(); g.scale(s, s); pic('room', W * P(.1, .1), H * P(.42, .05), P(W * 1.5, H * .95)); g.restore();
  const q = g.createLinearGradient(0, -H / 2, 0, H / 2); q.addColorStop(0, 'rgba(120,20,40,.25)'); q.addColorStop(1, 'rgba(255,150,60,.18)'); g.fillStyle = q; g.fillRect(-W, -H, W * 2, H * 2);
  const b = 1 + .035 * u; pic('mama', W * P(.245, .02), H * P(.56, .53), P(H * 1.02, W * 1.2) * b, { ay: 1, r: .006 * Math.sin(t * 1.5 + K_.amb) });
  g.restore();
}
// 4. the apple tree
function tree(t) {
  const u = t - 23.3, z = 1 + .13 * u;
  sky([[0, '#4a55a8'], [.45, '#e58f9c'], [1, '#ffdfae']]); sunDisc(W * P(.82, .8), H * P(.2, .16), P(66, 70));
  L(z, .3, W / 2, H / 2, () => pic('mount', W * P(.5, .4), H * P(.52, .6), P(2500, 2500 * Math.max(1, H / 1920) * 1.04), { ay: 0 }));
  const sw = .02 * Math.sin(t * 1.4 + K_.amb), a = io(seg(u, 1.7, 2.5));
  L(z, .6, W / 2, H / 2, () => sung(W * P(.35, .5), H * P(.42, .3), W * P(.5, .76), H * P(.28, .12), CREAM, { sh: 40, shc: 'rgba(20,40,90,.6)' }));
  L(z, 1.1, W / 2, H / 2, () => { pic('branch', W * P(.98, .95) + a * W * .7, H * P(.62, .74), P(1250, 1150), { r: sw - .05 + a * .3 }); pic('apples', W * P(.86, .66) + (1 - a) * W * 1.0, H * P(.5, .7), P(1250, 1350), { r: -sw * .8 + (1 - a) * .3 }); });
  petals(t + K_.amb * .7, P(46, 40));
}
// 5. grandmother and the children before the mountains, evening gold
function family(t) {
  const u = t - 26.75, z = 1 + .035 * u;
  sky([[0, '#5565b0'], [.38, '#ef9a93'], [.7, '#ffd199'], [1, '#ffe9c0']]);
  L(z, .1, W / 2, H * .5, () => sunDisc(W * .5, H * P(.36, .38), P(210, 200), '#ffe08a'));
  L(z, .4, W / 2, H * .5, () => pic('mount', W * P(.42, .3), H * P(.4, .44), P(2700, 2700 * Math.max(1, H / 1920) * 1.04), { ay: 0 }));
  L(z, .7, W / 2, H * .5, () => { const s = word(); if (s) text(s.w, W / 2, H * P(.25, .24), W * P(.6, .8), H * P(.17, .12), CREAM, { k: out(seg(now, s.t - .05, s.t + .2)), sh: 36, shc: 'rgba(90,20,50,.6)' }); });
  L(z, 1.05, W / 2, H * .6, () => { pic('tower', W * P(.12, .13), H * P(.98, .92), P(62, 74), { ay: 1 }); pic('hill', W * .5, H * P(.78, .8), P(2900, 2700 * Math.max(1, H / 1920) * 1.04), { ay: 0 }); });
  const n = IMG.nauryz, hh = H * P(.86, .66); L(z, 1.4, W / 2, H * .7, () => pic('nauryz', W / 2, H * P(1.06, 1.0), hh * n.width / n.height, { ay: 1 }));
  petals(t + K_.amb * .7, 34, 1, 7);
}
const veil = (a, c) => { if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); } };
const bank = (t, c) => { const k = seg(t, c - .75, c + .75); if (k <= 0 || k >= 1) return; const y = lerp(H * 1.9, -H * .9, k); for (let i = 0; i < 12; i++) pic(i % 2 ? 'cloud1' : 'cloud2', W * (((i * .37) % 1.2) - .1), y + (rnd(i) - .5) * H * .9, P(1500, 1500), {}); veil(Math.pow(Math.sin(k * Math.PI), 3), '#ffeedd'); };
Film.draw = t => {
  if (t < 6) dawn(t); else if (t < 11.55) cable(t); else if (t < 16.75) night(t); else if (t < 23.35) home(t); else if (t < 26.8) tree(t); else family(t);
  bank(t, 6); if (t > 10.9 && t < 12.2) veil(1 - Math.abs(t - 11.55) / .65, '#241a58'); if (t > 16.3 && t < 17.1) veil(1 - Math.abs(t - 16.75) / .4, '#17143f');
  if (t > 22.8 && t < 24) { petals(t * 3, 300, 1 - Math.abs(t - 23.35) / .6, 200); veil(Math.pow(clamp(1 - Math.abs(t - 23.35) / .5), 1.5), '#fff1ea'); }
  bank(t, 26.8);
};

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
