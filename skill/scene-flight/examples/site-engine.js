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
/*SCENES*/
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
