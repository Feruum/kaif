// Көк Ту: the page scroll is the camera of one flight (journey.js). Text stays real text; the big words live in the picture.
'use strict';
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;

  // ---------- language ----------
  let kk = false;
  const langBtn = $('#lang');
  function setLang(on) {
    kk = on; root.lang = on ? 'kk' : 'ru';
    for (const [attr, key] of [['textContent', 'kk'], ['alt', 'kkAlt'], ['aria-label', 'kkLabel']]) {
      for (const el of $$(key === 'kk' ? '[data-kk]' : key === 'kkAlt' ? '[data-kk-alt]' : '[data-kk-label]')) {
        const get = () => attr === 'textContent' ? el.textContent : el.getAttribute(attr);
        el.dataset['ru' + key] ??= get();
        const v = on ? el.dataset[key] : el.dataset['ru' + key];
        if (attr === 'textContent') el.textContent = v; else el.setAttribute(attr, v);
      }
    }
    for (const el of $$('.tr')) el.hidden = on;          // the headings are Kazakh already
    langBtn.textContent = on ? 'Рус' : 'Қаз'; langBtn.lang = on ? 'ru' : 'kk';
    langBtn.setAttribute('aria-label', on ? 'Переключить на русский' : 'Қазақ тіліне ауысу');
    try { localStorage.setItem('koktu-lang', on ? 'kk' : 'ru'); } catch {}
  }
  langBtn.hidden = false;
  langBtn.addEventListener('click', () => setLang(!kk));
  let saved; try { saved = localStorage.getItem('koktu-lang'); } catch {}
  const asked = new URLSearchParams(location.search).get('lang') || saved;
  if (asked === 'kk') setLang(true);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  motion.addEventListener('change', () => location.reload());
  if (!root.classList.contains('fly')) return;

  // ---------- the flight ----------
  const stage = $('.stage'), canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d', { alpha: false });
  const top = $('.top'), flight = $('.flight'), shade = $('.shade'), rail = $('.rail'), after = $('.after');
  const poster = stage.querySelector('.poster');
  poster.querySelector('source').srcset = poster.querySelector('source').dataset.srcset;
  poster.querySelector('img').src = poster.querySelector('img').dataset.src;
  const small = Math.min(innerWidth, innerHeight) < 600 || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700);

  // scroll -> beat: [screens scrolled, beat]; flat stretches are where a scene is looked at
  const MAP = [[0, 1.85], [.8, 2.6], [1.55, 4.9], [2.65, 7.6], [3.25, 9.9], [3.9, 11.7], [4.7, 12.3], [5.5, 14.6], [6.2, 17.6], [7, 20.6], [7.6, 21.2], [8, 22.7], [8.4, 23.8], [9, 24.3], [9.35, 25.4], [9.65, 27], [10.85, 31.4], [11.3, 33.6], [12.4, 37.4], [13.05, 40], [13.95, 44.2], [15.35, 48.5], [15.7, 50.8], [16.75, 54.4], [17.4, 57.8], [18.45, 61], [19.35, 63.15]];
  const K = small ? .72 : .9, SCREENS = MAP[MAP.length - 1][0] * K;
  const along = (v, from, to) => { let i = 0; while (i < MAP.length - 2 && v > MAP[i + 1][from]) i++; const a = MAP[i], b = MAP[i + 1]; return a[to] + (b[to] - a[to]) * clamp((v - a[from]) / (b[from] - a[from])); };
  root.style.setProperty('--screens', SCREENS + 1);
  const probe = document.body.appendChild(Object.assign(document.createElement('div'), { ariaHidden: 'true' }));
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden';
  let VH = probe.offsetHeight || innerHeight;
  const target = () => along(clamp(scrollY / VH, 0, SCREENS * 2) / K, 0, 1);
  const yOf = u => along(u, 1, 0) * K * VH;

  // ---------- words inside the scenes ----------
  // slot -> [word, comes, goes] in beats
  const WORDS = {
    felt: [['Көк Ту', -9, 9]], sky: [['Бүркіт', 4.6, 9.6]], yurt: [['Домбыра', 9.9, 14.8]],
    steppe: [['Сәукеле', 17.5, 22.7], ['Қыз қуу', 22.7, 26.2]], saiga: [['Ақбөкен', 26.7, 31.8]],
    hunter: [['Бүркітші', 33, 40.2]], gold: [['Алтын адам', 40.8, 49.4]], lake: [['Ілбіс', 50.3, 56.4]],
    rock: [['Таңбалы', 58, 61.3]], end: [['Көк Ту', 61.9, 99]],
  };
  const FACE = '"Kok Tu Min"', cache = new Map();
  let frameScale = 1, viewW = 1920, measure;
  function art(text, rows, size, color, shadow) {
    const px = Math.max(16, Math.round(size * frameScale / 8) * 8), key = [text, rows.length, px, color].join();
    let a = cache.get(key); if (a) return a;
    const c = document.createElement('canvas'), g = c.getContext('2d'), font = () => { g.font = `${px}px ${FACE}`; g.letterSpacing = `${px * .02}px`; g.textAlign = 'center'; };
    font(); const w = Math.max(...rows.map(r => g.measureText(r).width)), pad = Math.ceil(px * .3), line = px * .92;
    c.width = Math.ceil(w) + pad * 2; c.height = Math.ceil(px * 1.1 + line * (rows.length - 1)) + pad * 2;
    font(); g.fillStyle = color; g.shadowColor = shadow; g.shadowBlur = px * .2; g.shadowOffsetY = px * .03;
    rows.forEach((r, i) => g.fillText(r, c.width / 2, pad + px * .86 + i * line));
    g.shadowBlur = px * .05; rows.forEach((r, i) => g.fillText(r, c.width / 2, pad + px * .86 + i * line));
    a = { c, px, x: -c.width / 2, base: pad + px * .86 }; cache.set(key, a); if (cache.size > 6) cache.delete(cache.keys().next().value);
    return a;
  }
  const LOOK = { felt: ['#fff6e4', 'rgba(40,0,6,.85)'], sky: ['#fff', 'rgba(6,40,100,.45)'], yurt: ['#fff6e4', 'rgba(30,0,4,.85)'], steppe: ['#fff6e4', 'rgba(20,30,60,.6)'], saiga: ['#fff6e4', 'rgba(60,15,40,.65)'], hunter: ['#fff6e4', 'rgba(50,10,40,.65)'], gold: ['#ffd65a', 'rgba(0,0,0,.8)'], lake: ['#fff', 'rgba(10,20,60,.85)'], rock: ['#ffcb74', 'rgba(0,0,0,.85)'], end: ['#fff', 'rgba(6,40,100,.5)'] };
  function word(g, slot) {
    for (const [text, a, b] of WORDS[slot.id] || []) {
      const inK = clamp((slot.u - a) / .6), al = inK * clamp((b - slot.u) / .4); if (al <= 0) continue;
      const rows = !slot.wide && slot.id !== 'end' && text.includes(' ') ? text.toUpperCase().split(' ') : [text.toUpperCase()];
      measure.font = `100px ${FACE}`; measure.letterSpacing = '2px';
      const unit = Math.max(...rows.map(r => measure.measureText(r).width)) / 100;
      // the word keeps inside the frame wherever the scene's camera has put its slot; on a phone also clear of the marks
      const m = g.getTransform(), sc = Math.hypot(m.a, m.b) || 1, dp = W / canvas.clientWidth, edge = slot.wide ? W * .07 : 40 * dp;
      const half = Math.min(m.e, W - m.e) - edge;
      let maxW = Math.min(slot.w, viewW * (slot.wide ? .7 : slot.id === 'end' ? .7 : .84));
      if (half > W * .12) maxW = Math.min(maxW, 2 * half / sc);
      // the Golden Man stands left of centre: his word steps aside from the helmet
      const aside = slot.id === 'gold' ? viewW * .09 : 0; if (aside) maxW = Math.min(maxW, viewW * (slot.wide ? .58 : .66));
      const size = Math.min(maxW / unit, slot.h * (rows.length > 1 ? .62 : .82) / .7), cap = size * .7, line = size * .92;
      const A = art(text, rows, size, ...LOOK[slot.id]), k = size / A.px;
      let first = slot.top ? cap : slot.bottom ? -line * (rows.length - 1) : cap / 2 - line * (rows.length - 1) / 2;
      // and clear of the wordmark and the language switch
      if (slot.top || slot.id === 'yurt') { const head = 76 * dp, top = m.f + m.d * (first - cap); if (top < head && top > -H * .2) first += (head - top) / sc; }
      const room = Math.max(0, (W / 2 - edge) / sc - unit * size / 2);
      let dx = aside || (slot.side && unit * size < slot.w * .55 ? -Math.min(slot.side, room) : 0);
      // on squarer screens the lake slot sits past the left edge: keep its word in the frame
      if (slot.id === 'lake') dx += Math.max(0, edge - (m.e - unit * size / 2 * sc)) / sc;
      g.save(); g.globalAlpha *= al;
      g.drawImage(A.c, dx + A.x * k, first - A.base * k + (1 - inK) * (1 - inK) * size * .22, A.c.width * k, A.c.height * k);
      g.restore();
    }
  }

  // ---------- text on the page and the progress marks ----------
  const txt = $$('.txt').map(el => ({ el, a: +el.dataset.in, b: +el.dataset.out, k: +(el.dataset.shade || 1), o: -1 }));
  const scenes = $$('.sc').map(el => ({ el, id: el.id, h: el.querySelector('h1,h2') }));
  // where a mark takes you, and from which beat it is the current one
  const STOP = [1.85, 6.2, 12, 21, 24, 29, 35.6, small ? 44.6 : 43, 52.4, 59.8, 63.15], FROM = [-1, 3.6, 8.6, 15.8, 22.5, 26, 32.4, 39.6, 49.8, 57.4, 61.8];
  const marks = scenes.map((s, i) => {
    const li = document.createElement('li'), btn = document.createElement('button'), name = document.createElement('span');
    btn.type = 'button'; btn.append(name); li.append(btn); rail.firstElementChild.append(li);
    name.textContent = s.h.firstChild.textContent.trim(); name.lang = 'kk';
    btn.addEventListener('click', () => go(i));
    return btn;
  });
  rail.hidden = false;
  const go = i => { history.replaceState(null, '', '#' + scenes[i].id); scrollTo({ top: Math.round(yOf(STOP[i])), behavior: 'auto' }); };
  function labels() { marks.forEach((b, i) => { const tr = scenes[i].h.querySelector('.tr'); b.setAttribute('aria-label', scenes[i].h.firstChild.textContent.trim() + (tr && !tr.hidden ? ', ' + tr.textContent : '')); }); }
  labels(); langBtn.addEventListener('click', labels);
  const fromHash = () => { const i = scenes.findIndex(s => '#' + s.id === location.hash); if (i >= 0) scrollTo({ top: Math.round(yOf(STOP[i])), behavior: 'auto' }); };
  addEventListener('hashchange', fromHash);
  $('.mark').addEventListener('click', e => { e.preventDefault(); go(0); });

  let mark = -1;
  function words(u) {
    let shadeA = 0;
    for (const t of txt) {
      const o = clamp((u - t.a) / .6 + (t.a < 0 ? 9 : 0)) * clamp((t.b - u) / .6), r = Math.round(o * 50) / 50;
      shadeA = Math.max(shadeA, r * t.k);
      if (r === t.o) continue; t.o = r;
      t.el.style.opacity = r; t.el.style.transform = r < 1 ? `translateY(${((1 - r) * 12).toFixed(1)}px)` : '';
      t.el.classList.toggle('on', r > .5);
    }
    shade.style.opacity = shadeA;
    let m = 0; FROM.forEach((f, i) => { if (u >= f) m = i; });
    if (m !== mark) { marks[mark]?.removeAttribute('aria-current'); marks[m].setAttribute('aria-current', 'step'); mark = m; }
  }

  // ---------- drawing ----------
  let J, ready = false, dead = false, cur = 0, drawn = null, loaded = null, asking = false, dirty = true;
  let lastMove = performance.now(), idle = 0, speed = 0, sway = 0, last = 0, W = 0, H = 0;
  function fallback(err) {
    console.warn('flight off:', err && err.message || err);
    dead = true; root.classList.remove('fly'); rail.hidden = true; top.classList.remove('solid');
    for (const t of txt) { t.el.style.opacity = ''; t.el.style.transform = ''; }
  }
  function size() {
    VH = probe.offsetHeight || innerHeight;
    const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return;
    const dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.6, Math.sqrt((small ? 1.5e6 : 3.2e6) / (cw * ch)));
    const w = Math.round(cw * dpr), h = Math.round(ch * dpr); if (w === W && h === H) return;
    canvas.width = W = w; canvas.height = H = h;
    const wide = W >= H; frameScale = Math.max(W / (wide ? 1920 : 1080), H / (wide ? 1080 : 1920)); viewW = W / frameScale;
    cache.clear(); dirty = true;
  }
  // pictures for a place are asked for one request at a time; until they are there the last frame stays
  function ask(u) {
    if (asking || (loaded !== null && Math.abs(u - loaded) < .5)) return;
    asking = true;
    J.prepare(u / J.beats).then(() => { asking = false; loaded = u; patch(); dirty = true; });
  }
  const can = u => loaded !== null && u > loaded - 1.4 && u < loaded + 4.5;
  // from outside the engine: the band behind the word in the yurt is left clear (no ornament around lettering), and the word stays
  let clear;
  function patch() {
    clear ||= Object.assign(document.createElement('canvas'), { width: 2400, height: 340 });
    if (J.art._baskur?.im !== clear) J.art._baskur = { im: clear, bytes: 0 };
  }
  // the painted loops keep moving while the reader rests: their clock gets its own seconds on top of the scroll
  function loops() {
    for (const s of Object.values(J.kit.SHEETS)) {
      const base = s.fps;
      Object.defineProperty(s, 'fps', { get: () => base * (1 + (cur > .5 ? idle / (cur * J.kit.BEAT) : 0)) });
    }
  }
  function draw() {
    const z = 1 + .014 * sway * (1 - Math.cos(idle * .32)) / 2;
    patch(); ctx.save();
    if (z > 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); }
    J.draw(ctx, W, H, cur / J.beats, { word, manual: true });
    if (W < H) bride(cur);
    ctx.restore(); drawn = cur; dirty = false;
  }
  // on a tall screen the engine's framing leaves both brides outside: one is set into the steppe here
  function bride(u) {
    const e = J.art._bride2, a = clamp((u - 18.6) / .8) * clamp((22.4 - u) / .6); if (!e || a <= 0) return;
    const k = (u - 18.6) / 3.8, h = H * (.36 + .05 * k), w = h * e.im.width / e.im.height, x = W * (.52 - .1 * k) - w / 2;
    ctx.save(); ctx.globalAlpha = a; ctx.drawImage(e.im, x + (1 - a) * W * .1, H * .86 - h, w, h); ctx.restore();
  }
  let hidden = false, lastDraw = 0;
  function tick(ts) {
    if (dead) return;
    requestAnimationFrame(tick);
    const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
    const t = target(), d = t - cur;
    cur = Math.abs(d) > 7 || Math.abs(d) < .004 ? t : cur + d * (1 - Math.exp(-dt * 11));
    words(cur);
    // under the closing pages the picture is not seen
    const off = after.getBoundingClientRect().top <= 0;
    if (off !== hidden) { hidden = off; stage.style.visibility = off ? 'hidden' : ''; dirty = true; }
    rail.classList.toggle('gone', after.getBoundingClientRect().top < innerHeight * .5);
    top.classList.toggle('solid', after.getBoundingClientRect().top < 60);
    if (!ready || hidden) return;
    const still = ts - lastMove > 700 && Math.abs(t - cur) < .01;
    speed += ((still ? 1 : 0) - speed) * (1 - Math.exp(-dt * (still ? 1.5 : 8)));
    sway = speed; idle += dt * speed;
    ask(cur);
    const wait = !can(cur);
    stage.classList.toggle('busy', wait);
    if (wait) return;
    const moved = drawn === null || Math.abs(cur - drawn) > .001;
    if (moved || dirty || (speed > .05 && ts - lastDraw > 30)) { draw(); lastDraw = ts; stage.classList.add('live'); }
  }

  addEventListener('scroll', () => { lastMove = performance.now(); }, { passive: true });
  addEventListener('resize', () => { const u = cur, before = VH; size(); if (Math.abs(VH - before) > 1) scrollTo(0, yOf(u)); });
  document.addEventListener('visibilitychange', () => { last = 0; });
  canvas.addEventListener('contextrestored', () => { cache.clear(); dirty = true; });

  size(); cur = target(); words(cur);
  if (location.hash && !scrollY) fromHash();
  // the browser's own jump to the anchor comes later and lands on the top of the flight: redo it
  addEventListener('load', () => setTimeout(() => { if (location.hash && scrollY < 8) fromHash(); }, 60));
  requestAnimationFrame(tick);
  stage.classList.add('busy');
  (async () => {
    if (!window.Journey) throw new Error('engine missing');
    J = window.Journey;
    measure = document.createElement('canvas').getContext('2d');
    await document.fonts.load(`100px ${FACE}`);
    cur = target();
    const at = cur;
    await J.load(small ? 'assets/m/' : 'assets/', { at: at / J.beats });
    if (!J.art.sun && !J.img.sun) throw new Error('pictures missing');
    loaded = at; patch(); loops(); size(); J.warm(ctx); ready = true; dirty = true;
    window.koktu = { get beat() { return cur; }, get ready() { return can(cur) && drawn !== null && Math.abs(drawn - cur) < .01 && Math.abs(cur - target()) < .01; }, yOf, J };
  })().catch(fallback);
})();
