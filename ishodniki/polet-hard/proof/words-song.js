// any song's lyrics as things of each world: whatever is being sung is what the world in view is showing.
// Same lettering, sizes and colours as words.js
'use strict';
const Words = (() => {
  const FACE = { family: 'Kok Tu Min', file: 'KokTuMin.ttf' };   // the one place that names the lettering
  const TRACK = .02;                                              // em
  // one word, or two short ones when one alone would be gone too soon; strictly one where figures share the frame
  function chunks(all, one) {
    const out = []; let shown = -9;
    for (let i = 0; i < all.length;) {
      const at = Math.max(all[i].t, shown + (one ? .22 : .4)), c = [{ t: at, w: all[i].w }]; i++;
      while (!one && i < all.length && c.length < 2 && all[i].t - at < .55 && c[0].w.length + all[i].w.length <= 11) { c.push({ t: Math.max(at, all[i].t), w: all[i].w }); i++; }
      out.push(c); shown = at;
    }
    return out;
  }
  const SINGLE = { lake: 1, rock: 1, end: 1, hunter: 1 };
  const BIG_SLOTS = { hunter: 1, gold: 1, lake: 1, rock: 1, end: 1 };
  // a line stamped with one time for all its words is spread over the time it lasts
  function parse(text, start, dur) {
    const out = [];
    for (const row of text.split('\n')) {
      const m = [...row.matchAll(/<(\d+):([\d.]+)>([^<]*)/g)].map(m => ({ t: +m[1] * 60 + +m[2] - start, w: m[3].trim().replace(/[,.!?]+$/, '').toUpperCase() }));
      const words = m.filter(x => x.w); if (!words.length) continue;
      const end = m[m.length - 1].t;
      if (words.length > 1 && words[0].t === words[words.length - 1].t) words.forEach((x, i) => x.t = words[0].t + i * (end - words[0].t) / words.length);
      out.push(...words);
    }
    return out.filter(x => x.t > -.3 && x.t < dur - .25).map(x => ({ ...x, t: Math.max(0, x.t) }));
  }
  // one flat colour per world and a soft shadow, nothing else
  const LOOK = { felt: ['#FAF0DC', 'rgba(40,0,6,.8)'], sky: ['#FFFFFF', 'rgba(6,40,100,.45)'], yurt: ['#FFD65A', 'rgba(30,0,4,.75)'], steppe: ['#FAF0DC', 'rgba(50,20,0,.6)'], saiga: ['#FAF0DC', 'rgba(60,15,30,.65)'], end: ['#FFFFFF', 'rgba(6,40,100,.45)'], hunter: ['#FAF0DC', 'rgba(50,10,40,.7)'], gold: ['#FFD65A', 'rgba(0,0,0,.8)'], lake: ['#FFFFFF', 'rgba(10,20,60,.85)'], rock: ['#FFCB74', 'rgba(255,120,20,.75)'] };
  const CAP = { wide: .147 * 1080, tall: .074 * 1920 };           // least cap height, in the engine's frame units
  // now() gives the time in the excerpt
  async function load(url, start, dur, now) {
    const f = new FontFace(FACE.family, `url(/font/${FACE.file})`); await f.load(); document.fonts.add(f);
    const all = parse(await (await fetch(url)).text(), start, dur);
    const cache = new Map(), pairs = chunks(all, false), singles = chunks(all, true);
    return (g, slot) => {
      // one word on screen: none seen small through the roof ring or through the door while the yurt has its own
      if ((slot.id === 'sky' && slot.u > 8.2) || (slot.id === 'steppe' && slot.u < 17) || (slot.id === 'yurt' && slot.u >= 17) || (slot.id === 'saiga' && slot.u >= 32)) return;
      if (slot.id === 'saiga' || slot.id === 'hunter') slot = { ...slot, w: slot.w * (slot.wide ? .86 : .98) };      // long words stay inside the frame
      const T = now() + 2 / 30; let words = null, big = !!BIG_SLOTS[slot.id];
      for (const c of SINGLE[slot.id] ? singles : pairs) { if (c[0].t <= T) words = c; else break; }
      if (!words || T - words[words.length - 1].t > 2.6) return;
      const key = [slot.id, slot.wide, words.map(x => x.w).join(' ')].join();
      let art = cache.get(key);
      if (!art) { art = build({ ...slot, big }, words); cache.set(key, art); if (cache.size > 4) cache.delete(cache.keys().next().value); }
      paint(g, { ...slot, big }, art, words, T);
    };
  }
  const font = (g, s) => { g.font = `${s}px "${FACE.family}"`; g.letterSpacing = `${s * TRACK}px`; };
  // every word is painted once into its own small picture: letters, colour, shadow
  function build(slot, words) {
    const probe = document.createElement('canvas').getContext('2d'); font(probe, 100);
    const capR = probe.measureText('Н').actualBoundingBoxAscent / 100, wd = words.map(x => probe.measureText(x.w).width / 100), gap = .3;
    const min = CAP[slot.wide ? 'wide' : 'tall'] / capR, line = capR * 1.42;
    let best = null;
    for (let rows = 1; rows <= words.length; rows++) {
      const total = wd.reduce((a, b) => a + b, 0) + gap * (words.length - 1), target = total / rows, R = [[]]; let acc = 0;
      words.forEach((x, i) => { if (R[R.length - 1].length && acc + wd[i] / 2 > target && R.length < rows) { R.push([]); acc = 0; } R[R.length - 1].push(i); acc += wd[i] + gap; });
      const widths = R.map(r => r.reduce((a, i) => a + wd[i], 0) + gap * (r.length - 1)), wide = Math.max(...widths);
      // large words: as high as the slot allows, long ones limited by the width
      const size = slot.big ? Math.min(slot.w / wide, slot.h / capR) : Math.min(slot.w / wide, Math.max(min, Math.min(slot.h / (capR + line * (R.length - 1)), min * 1.35))), sx = 1;
      const score = size * (R.length > 1 && slot.id === 'yurt' ? .3 : R.length > 1 ? .9 : 1);
      if (!best || score > best.score * 1.03) best = { R, widths, size, sx, score };
    }
    const { R, widths, size, sx } = best, cap = capR * size, pad = Math.ceil(size * .3), K = LOOK[slot.id];
    const items = [];
    R.forEach((row, ri) => {
      let x = -widths[ri] * size * sx / 2;
      for (const i of row) {
        const w = wd[i] * size * sx, c = document.createElement('canvas'); c.width = Math.ceil(w) + pad * 2; c.height = Math.ceil(size * 1.3) + pad * 2;
        const q = c.getContext('2d'), base = pad + size * .98;
        q.translate(pad, base); q.scale(sx, 1); font(q, size); q.fillStyle = K[0];
        if (slot.id === 'rock') carve(q, words[i].w, size, w, K, i);
        else { q.shadowColor = K[1]; q.shadowBlur = size * .2; q.shadowOffsetY = size * .035; q.fillText(words[i].w, 0, 0);
          q.shadowBlur = size * .05; q.fillText(words[i].w, 0, 0); }
        items[i] = { c, x: x - pad, y: -base, w, row: ri };
        x += w + gap * size * sx;
      }
    });
    return { items, cap, size, pad, rows: R.length, line: line * size };
  }
  // letters pecked into the stone: a cut edge in shadow above, warm light inside, the grain of the rock eating the edges
  function carve(q, text, size, w, K, seed) {
    const r = i => { const v = Math.sin(i * 91.7 + seed * 13.1) * 43758.5453; return v - Math.floor(v); };
    q.lineJoin = 'round'; q.strokeStyle = 'rgba(22,6,6,.95)'; q.lineWidth = size * .05; q.strokeText(text, -size * .012, -size * .018);
    q.shadowColor = K[1]; q.shadowBlur = size * .12; q.fillText(text, 0, 0); q.shadowColor = 'transparent';
    q.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 1400; i++) { q.fillStyle = i % 3 ? 'rgba(205,135,60,.45)' : 'rgba(255,232,175,.55)'; q.beginPath(); q.arc(r(i) * w, -r(i + 1000) * size * .8, size * (.004 + .01 * r(i + 2000)), 0, 7); q.fill(); }
    q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000';
    for (let i = 0; i < 130; i++) { q.beginPath(); q.arc(r(i + 3000) * w, -r(i + 4000) * size * .82 + size * .02, size * (.003 + .006 * r(i + 5000)), 0, 7); q.fill(); }
    q.globalCompositeOperation = 'source-over';
  }
  function paint(g, slot, A, words, T) {
    // the block sits centred on the slot
    const first = slot.bottom ? -A.line * (A.rows - 1) : slot.top ? A.cap : -(A.cap + A.line * (A.rows - 1)) / 2 + A.cap;   // with top set, y = 0 is the top of the letters
    const rise = false;
    words.forEach((word, i) => {
      const since = T - word.t; if (since < 0) return;
      const it = A.items[i], y = first + A.line * it.row, k = 1 - Math.pow(1 - Math.min(1, since / (rise ? .26 : SINGLE[slot.id] ? .1 : .22)), 3);
      g.save();
      if (rise) {          // up from behind the horizon (slot.floor below the last row)
        const floor = slot.floor || A.size * .2;
        if (k < 1) { g.beginPath(); g.rect(it.x - 9, y + it.y - A.cap * 4, it.c.width + 18, floor - y - it.y + A.cap * 4); g.clip(); }
        g.drawImage(it.c, it.x, y + it.y + (1 - k) * (floor - y + A.cap * 1.1));
      } else {             // one clean wipe in the reading direction
        if (k < 1) { g.beginPath(); g.rect(it.x, y + it.y - 9, A.pad + (it.w + A.pad) * k, it.c.height + 18); g.clip(); }
        if (slot.bend) {   // follows the curve of the band it lies on
          const n = 28, sw = it.c.width / n;
          for (let j = 0; j < n; j++) g.drawImage(it.c, j * sw, 0, sw + 1, it.c.height, it.x + j * sw, y + it.y + slot.bend(it.x + (j + .5) * sw), sw + 1, it.c.height);
        } else g.drawImage(it.c, it.x, y + it.y);
      }
      g.restore();
    });
  }
  return { load };
})();
