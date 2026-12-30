// the lyrics of hard.mp3 as things of each world; text and times come from the .lrc at run time
'use strict';
const Words = (() => {
  const B = 60 / 148;
  const FACE = { family: 'Kok Tu Min', file: 'KokTuMin.ttf' };   // the one place that names the lettering
  const TRACK = .02;                                              // em
  // slot -> [line of the excerpt, first word, after last]: one to three words are on screen at a time
  const C = (li, ...cuts) => cuts.slice(1).map((b, i) => [li, cuts[i], b]);
  const PICK = {
    felt: C(0, 0, 1, 3), sky: C(0, 3, 4, 5, 7), yurt: C(1, 0, 1, 3, 4, 6), steppe: C(2, 0, 1, 2, 4, 5), saiga: C(3, 0, 2, 4, 5, 7),
  };
  // the large words of the second half: the lines of each world; chunks are made from the word times
  const BIG = { hunter: [4], gold: [5, 6], lake: [7, 8], rock: [9], end: [9] };
  // one word, or two short ones when one alone would be gone in under a third of a second.
  // Where an animal or figures share the frame it is strictly one word at a time
  const SINGLE = { lake: .22, rock: .22 };
  function chunks(lines, ids, one) {
    const all = ids.flatMap(i => lines[i] || []), out = []; let shown = -9;
    for (let i = 0; i < all.length;) {
      const at = Math.max(all[i].t, shown + (one || .36)), c = [{ t: at, w: all[i].w }]; i++;
      while (!one && i < all.length && c.length < 2 && all[i].t - at < .36 && c[0].w.length + all[i].w.length <= 9) { c.push({ t: Math.max(at, all[i].t), w: all[i].w }); i++; }
      out.push(c); shown = at;
    }
    return out;
  }
  // one flat colour per world and a soft shadow, nothing else
  const LOOK = { felt: ['#FAF0DC', 'rgba(40,0,6,.8)'], sky: ['#FFFFFF', 'rgba(6,40,100,.45)'], yurt: ['#FFD65A', 'rgba(30,0,4,.75)'], steppe: ['#FAF0DC', 'rgba(50,20,0,.6)'], saiga: ['#FAF0DC', 'rgba(60,15,30,.65)'], end: ['#FFFFFF', 'rgba(6,40,100,.45)'], hunter: ['#FAF0DC', 'rgba(50,10,40,.7)'], gold: ['#FFD65A', 'rgba(0,0,0,.8)'], lake: ['#FFFFFF', 'rgba(10,20,60,.85)'], rock: ['#FFCB74', 'rgba(255,120,20,.75)'] };
  const CAP = { wide: .147 * 1080, tall: .074 * 1920 };           // least cap height, in the engine's frame units
  async function load(url, start) {
    const f = new FontFace(FACE.family, `url(/font/${FACE.file})`); await f.load(); document.fonts.add(f);
    const lines = (await (await fetch(url)).text()).split('\n').filter(Boolean).map(row => [...row.matchAll(/<(\d+):([\d.]+)>([^<]*)/g)].map(m => ({ t: +m[1] * 60 + +m[2] - start, w: m[3].trim().replace(/[,.!?]+$/, '').toUpperCase() })).filter(x => x.w)).filter(l => l.length && l[0].t > -.5);
    const cache = new Map(), big = Object.fromEntries(Object.entries(BIG).map(([k, v]) => [k, chunks(lines, v, SINGLE[k])]));
    big.end = big.end.slice(-1).map(c => c.slice(-1));       // only the closing word, the rest is already on the wall
    return (g, slot) => {
      if (slot.id === 'sky' && slot.u > 8.2) return;       // no tiny word seen through the roof ring
      const T = slot.u * B + 2 / 30; let words = null;
      if (slot.big) { for (const c of big[slot.id] || []) if (c[0].t <= T) words = c; }
      else for (const [li, a, b] of PICK[slot.id] || []) { const c = (lines[li] || []).slice(a, b); if (c.length && c[0].t <= T) words = c; }
      if (!words) return;
      const key = [slot.id, slot.wide, words.map(x => x.w).join(' ')].join();
      let art = cache.get(key);
      if (!art) { art = build(slot, words); cache.set(key, art); if (cache.size > 4) cache.delete(cache.keys().next().value); }
      paint(g, slot, art, words, T);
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
