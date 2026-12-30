// Camera journey: one continuous flight through layered worlds of Kazakhstan. Canvas 2D, no dependencies.
// await Journey.load(baseUrl, {small}) then Journey.draw(ctx, W, H, p, opts). The picture is a function of p only.
// baseUrl serves fig/ (sprite sheets) and art/ (painted scenery, the names listed in art/READY.txt).
// opts.word(ctx, slot) draws the words: slot = {id, w, h, u}, ctx already placed in the world, origin at the slot's centre.
'use strict';
(() => {
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
  const seg = (u, a, b) => clamp((u - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t), io = (t, k = 3) => t < .5 ? .5 * Math.pow(2 * t, k) : 1 - .5 * Math.pow(2 - 2 * t, k);
  const out = (t, k = 3) => 1 - Math.pow(1 - t, k), inn = (t, k = 3) => Math.pow(t, k);
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const BEAT = 60 / 148;                       // nominal pace of the painted loops
  const SCENES = [['felt', 0], ['sky', 4], ['yurt', 9], ['door', 14], ['steppe', 18], ['saiga', 26], ['hunter', 32], ['gold', 40], ['lake', 50], ['rock', 57.4]];
  const TOTAL = 64;

  const SHEETS = {
    dombra: { f: 'dombra-sheet', cols: 5, n: 20, fps: 12, k: .83 },
    berkut: { f: 'berkut-sheet-m', cols: 4, n: 16, fps: 15, k: .83 },
    akboken: { f: 'akboken-sheet', cols: 3, n: 12, fps: 12.5, k: .65 },
    kyzkuu: { f: 'kyzkuu-sheet', cols: 3, n: 14, fps: 22, k: .63 },
    zhigit: { f: 'zhigit-sheet', cols: 4, n: 14, fps: 19, k: .57 },
    berkutchi: { f: 'berkutchi-sheet-m', cols: 4, n: 16, fps: 14, k: .6 },
    barys: { f: 'barys-run', cols: 4, n: 11, fps: 14, k: 1 },
    barysc: { f: 'barys-chase', cols: 3, n: 18, fps: 20, k: .5 },
    barysr: { f: 'barys-roar', cols: 3, n: 6, fps: 8, k: .9 },
  };
  const STILLS = { saukele: 'saukele', sun: 'sun', tanbaly: 'tanbaly-s', rock: 'rock', bladec: 'blade-close', hunter0: 'berkutchi-0' };
  // painted scenery: decode scale by the start of the name; null = not used by this route
  const ART = [['frame', null], ['camera', null], ['door', null], ['feathers', .7], ['stones', .55], ['snow', .5], ['tulips-row', .4], ['yurt-in-open', 1], ['yurt', null], ['tulip', .6], ['cloud', .6], ['shanyrak', .6], ['peaks', .7], ['hills', .7], ['steppe', .7], ['grass', .6], ['dust', .5], ['lake', .4], ['felt', .75]];
  const TONE = { dombra: 'contrast(1.18) saturate(1.22) brightness(.97)' };
  const GRADE = {
    hunter0: [[0, 'rgba(255,170,90,.24)'], [.5, 'rgba(255,140,80,.04)'], [1, 'rgba(90,30,30,.3)']],
    berkut: [[0, 'rgba(255,190,90,.18)'], [.5, 'rgba(255,170,80,.02)'], [1, 'rgba(255,200,110,.22)']],
    dombra: [[0, 'rgba(255,150,40,.10)'], [.55, 'rgba(120,30,20,.04)'], [1, 'rgba(50,4,6,.55)']],
    kyzkuu: [[0, 'rgba(255,205,130,.18)'], [.55, 'rgba(255,180,90,0)'], [1, 'rgba(120,70,30,.45)']],
    zhigit: [[0, 'rgba(255,205,130,.18)'], [.55, 'rgba(255,180,90,0)'], [1, 'rgba(120,70,30,.45)']],
    akboken: [[0, 'rgba(255,200,120,.20)'], [.6, 'rgba(255,140,60,0)'], [1, 'rgba(110,50,40,.42)']],
  };

  const J = { beats: TOTAL, scenes: SCENES, img: {}, art: {}, small: false, base: '', ready: false };
  const canvas = (w, h) => { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); return typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); };
  const make = (w, h, fn) => { const c = canvas(w, h); fn(c.getContext('2d'), c.width, c.height); return { im: c, bytes: c.width * c.height * 4 }; };
  const bitmap = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url); return createImageBitmap(await r.blob()); };
  const shrink = (im, k) => make(im.width * k, im.height * k, (g, w, h) => g.drawImage(im, 0, 0, w, h)).im;

  // colour grading is baked into each picture once: the light of its world, darker and warmer at the feet
  function grade(im, key, cell) {
    const G = GRADE[key]; if (!G) return im;
    return make(im.width, im.height, g => {
      g.filter = TONE[key] || 'none'; g.drawImage(im, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-atop';
      const ch = cell ? cell[1] : im.height;
      for (let y = 0; y < im.height - 1; y += ch) { const l = g.createLinearGradient(0, y, 0, y + ch); G.forEach(([s, col]) => l.addColorStop(s, col)); g.fillStyle = l; g.fillRect(0, y, im.width, ch); }
    }).im;
  }
  async function loadFig(key) {
    const s = SHEETS[key], name = s ? s.f : STILLS[key];
    let im = await bitmap(J.base + 'fig/' + name + '.webp');
    const k = (s ? s.k : 1) * (J.small ? .6 : 1); if (k < 1) im = shrink(im, k);
    const cell = s ? [im.width / s.cols, im.height / Math.ceil(s.n / s.cols)] : null;
    return { im: grade(im, key, cell), cell, bytes: im.width * im.height * 4 };
  }
  async function loadPainted(key) {
    const rule = ART.find(r => key.startsWith(r[0])), k = (rule ? rule[1] : .7); if (k === null) return;
    if (key.startsWith('door')) return;
    for (const ext of ['webp', 'png', 'jpg']) {
      let im; try { im = await bitmap(J.base + 'art/' + key + '.' + ext); } catch { continue; }
      if (k * (J.small ? .55 : 1) < 1) im = shrink(im, k * (J.small ? .55 : 1));
      if (key === 'yurt-in-open') {          // only the wall and floor are kept (the roof is built); the doorway is a real hole
        const s = im.width / 3600, y0 = 760 * s;
        J.art['yurt-floor'] = make(im.width, im.height - y0, (g, w, h) => { g.filter = 'contrast(1.22) saturate(1.18) brightness(.84)'; g.drawImage(im, 0, -y0); g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, 0, 110 * s); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
        return;
      }
      if (key === 'grass-row') {             // four clumps with soft flanks, to be planted one by one
        for (let i = 0; i < 4; i++) { const sw = im.width / 4; J.art['_grass' + i] = make(sw * 1.3, im.height, (g, w, h) => { g.filter = 'brightness(.74) contrast(1.28) saturate(1.25)'; g.drawImage(im, Math.min(im.width - sw * 1.3, i * sw), 0, sw * 1.3, h, 0, 0, w, h); g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.28, '#000'); l.addColorStop(.72, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.2, '#000'); v.addColorStop(.62, '#000'); v.addColorStop(.97, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, w, h); }); }
        return;
      }
      // of the landscape photographs only the part that can be seen is kept: summits, the ridge of the hills, the plain
      const part = { peaks: [0, .79], hills: [0, .42], steppe: [.32, 1] }[key];
      if (part) { const y0 = im.height * part[0], h = im.height * (part[1] - part[0]); J.art['_' + key] = make(im.width, h, (g, w, hh) => { g.filter = { hills: 'sepia(.34) saturate(1.3) brightness(1.03)', steppe: 'sepia(.14) saturate(1.05)', peaks: 'none' }[key]; g.drawImage(im, 0, -y0); g.filter = 'none'; if (key !== 'peaks') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,170,80,.1)'; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = 'source-over'; } if (key !== 'peaks') { g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, 0, hh); if (key === 'steppe') { l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(.07, '#000'); } else { l.addColorStop(.7, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); } g.fillStyle = l; g.fillRect(0, 0, w, hh); } }); return; }
      if (key === 'felt') {                   // only the central felt field: the embroidered strips at top and bottom are not Kazakh
        J.art._baskur = baskur(im); const y0 = im.height * .1235, h = im.height * .753;
        J.art.felt = make(im.width, h, g => g.drawImage(im, 0, -y0)); return;
      }
      if (key === 'tulips-row') {             // a far bank: paler, warmer, its foot lost in the grass
        J.art[key] = make(im.width, im.height, (g, w, h) => { g.filter = 'sepia(.3) saturate(1.05) brightness(1.1) contrast(.88)'; g.drawImage(im, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(.6, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); const x = g.createLinearGradient(0, 0, w, 0); x.addColorStop(0, 'rgba(0,0,0,0)'); x.addColorStop(.18, '#000'); x.addColorStop(.82, '#000'); x.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = x; g.fillRect(0, 0, w, h); }); return;
      }
      if (key.startsWith('dust')) {           // the faint streaks under the ground line are cut away
        J.art[key] = make(im.width, im.height, (g, w, h) => { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(.7, '#000'); l.addColorStop(.84, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }); return;
      }
      J.art[key] = { im, bytes: im.width * im.height * 4 };
      if (key === 'shanyrak') {
        J.art._shanred = make(900, 900, g => { g.drawImage(im, 0, 0, 900, 900); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#a50f16'; g.fillRect(0, 0, 900, 900); });
        J.art._shanblur = make(400, 400, g => { g.filter = 'blur(3px)'; g.drawImage(im, 8, 8, 384, 384); });
      }
      return;
    }
  }
  // the band round the yurt is cut from the painted felt: a dark wool field for the letters between two horn borders
  function baskur(im) {
    const fx = im.width / 1400, fy = im.height / 875;
    return make(2400, 340, g => {
      const strip = (sx, sy, sw, sh, y, h) => { const w = h * sw * fx / (sh * fy); for (let x = 0, i = 0; x < 2400; x += w, i++) { g.save(); g.translate(x + (i % 2 ? w : 0), y); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(im, sx * fx, sy * fy, sw * fx, sh * fy, 0, 0, w + 1, h); g.restore(); } };
      strip(250, 230, 900, 250, 40, 260); g.fillStyle = 'rgba(40,3,11,.84)'; g.fillRect(0, 40, 2400, 260);
      strip(45, 116, 1310, 66, 0, 58); strip(45, 696, 1310, 66, 282, 58);
      g.fillStyle = '#e9b552'; for (const y of [56, 280]) g.fillRect(0, y, 2400, 5);
      const l = g.createLinearGradient(0, 0, 0, 340); l.addColorStop(0, 'rgba(20,0,6,.5)'); l.addColorStop(.18, 'rgba(20,0,6,0)'); l.addColorStop(.45, 'rgba(255,190,90,.07)'); l.addColorStop(.8, 'rgba(20,0,6,0)'); l.addColorStop(1, 'rgba(20,0,6,.6)'); g.fillStyle = l; g.fillRect(0, 0, 2400, 340);
    });
  }
  // the two women: head and shoulders only, so they stand large by the lens; the flowers stay out of the picture
  function brides() {
    const e = J.img.saukele; if (!e) return; const k = e.im.width / 1600;
    const take = (key, x0, y0, w, h) => J.art[key] = make(w * k, h * k, g => { g.scale(k, k); g.drawImage(e.im, x0, y0, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, 'rgba(255,205,130,.14)'); l.addColorStop(.7, 'rgba(255,180,90,0)'); l.addColorStop(1, 'rgba(120,70,20,.35)'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, h * .78, 0, h); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h); });
    take('_bride1', 1035, 40, 350, 610); take('_bride2', 560, 60, 390, 560);
    delete J.img.saukele;
  }
  // the fight: one picture per figure per held frame (journey/blade, cut from the repainted film)
  async function loadBlade() {
    J.blade = await (await fetch(J.base + 'blade/blade.json')).json(); const k = J.small ? .6 : 1;
    const one = async (key, url, q) => { let im = await bitmap(J.base + url); if (q < 1) im = shrink(im, q); J.art[key] = { im, bytes: im.width * im.height * 4 }; };
    await one('_bhi', 'blade/hi.webp', k);
    for (const i of J.blade.frames) for (const f of ['g', 'd']) await one('_b' + f + i, 'blade/' + f + i + '.webp', k);
  }
  // the hunter as one sharp still; a second copy without the eagle, for when it has flown
  async function loadHunter() {
    const e = J.img.hunter0 = await loadFig('hunter0'), k = e.im.width / 901;
    J.art._hunter = make(e.im.width, e.im.height, g => g.drawImage(e.im, 0, 0));
    J.art._hunterNo = make(e.im.width, e.im.height, g => { g.drawImage(e.im, 0, 0); g.globalCompositeOperation = 'destination-out'; g.beginPath(); [[655, 425], [668, 240], [685, 165], [740, 132], [805, 145], [858, 192], [882, 262], [878, 330], [901, 378], [880, 418], [848, 396], [804, 388], [762, 402], [722, 438], [690, 430]].forEach(([x, y], i) => i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); g.fill(); });
    e.im.close?.(); delete J.img.hunter0;
  }
  async function loadWall() {
    for (const n of ['hunter', 'small', 'dancer1', 'dancer2', 'dancer3', 'goat1', 'goat2']) { let im = await bitmap(J.base + 'petro/' + n + '.webp'); if (J.small) im = shrink(im, .6); J.art['_p' + n] = { im, bytes: im.width * im.height * 4 }; }
  }
  // what is needed when (beats). Pictures are decoded as the flight comes near and dropped once it is past
  let ready = null;          // names listed in art/READY.txt
  const art = n => async () => { if (ready.includes(n)) await loadPainted(n); };
  const fig = n => async () => { J.img[n] = await loadFig(n); };
  const G = (id, u, ...load) => ({ id, u, load });
  const GROUPS = [
    G('tulips', [[0, 34]], art('tulip-1'), art('tulip-2'), art('tulip-3'), art('tulip-4'), art('tulip-5')),
    G('felt', [[0, 19], [40, 50]], art('felt')),   // the yurt's word band is cut from the felt
    G('wheel', [[0, 15.9]], art('shanyrak')),
    G('sky', [[0, 64]], art('cloud-1'), art('cloud-2'), art('cloud-3'), art('cloud-4'), fig('sun')),
    G('eagle', [[0, 15], [35, 40], [58, 64]], fig('berkut')),
    G('yurt', [[6, 19]], art('yurt-in-open'), fig('dombra')),
    G('land', [[7.5, 40]], art('peaks'), art('hills'), art('steppe'), art('grass-row')),
    G('women', [[7.5, 26]], async () => { J.img.saukele = await loadFig('saukele'); brides(); }, art('tulips-row')),
    G('riders', [[19, 27]], fig('kyzkuu'), fig('zhigit')),
    G('dust', [[17.9, 34]], art('dust-1'), art('dust-2'), art('dust-3')),
    G('herd', [[24, 34]], fig('akboken'), async () => { const e = J.img.akboken; J.art._herdD = make(e.im.width / 2, e.im.height / 2, (g, w, h) => { g.drawImage(e.im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#6a4426'; g.fillRect(0, 0, w, h); }); }),
    G('hunter', [[30, 40.5]], loadHunter, art('feathers')),
    G('stones', [[30, 40.5], [48.5, 64]], art('stones-row')),   // shared by three scenes, so it has one owner
    G('blade', [[39, 50.8]], loadBlade, fig('bladec')),
    G('lake', [[48.5, 58]], art('lake'), art('snow'), fig('barys'), fig('barysr')),
    G('rock', [[56, 64]], fig('rock'), loadWall, async () => { let im = await bitmap(J.base + 'petro/sunhead.webp'); if (J.small) im = shrink(im, .6); J.art._sunhead = { im, bytes: im.width * im.height * 4 }; }),
  ];
  const near = (g, a, b) => g.u.some(([x, y]) => x < b && y > a);
  const have = new Map();    // group id -> the keys it made
  async function take(g) {
    if (have.has(g.id)) return; const before = [Object.keys(J.img), Object.keys(J.art)];
    for (const f of g.load) await f();
    have.set(g.id, [J.img, J.art].map((o, i) => Object.keys(o).filter(k => !before[i].includes(k))));
  }
  function drop(id) {
    const k = have.get(id); if (!k) return; have.delete(id);
    for (const n of k[0]) { J.img[n]?.im.close?.(); delete J.img[n]; }
    for (const n of k[1]) delete J.art[n];
    if (id === 'yurt') for (const n of Object.keys(J.art)) if (n.startsWith('_roof')) delete J.art[n];
  }
  let queue = Promise.resolve(), wanted = -99;
  function ensure(u) {
    wanted = u;
    return queue = queue.then(async () => {
      for (const g of GROUPS) if (have.has(g.id) && !near(g, wanted - 4, wanted + 9)) drop(g.id);
      // what is on screen first, what comes next after it
      for (const g of GROUPS) if (near(g, u - .5, u + 1)) await take(g);
      for (const g of GROUPS) if (near(g, u - 1.5, u + 6)) await take(g);
    }).catch(e => console.error(e));
  }
  // only what the first screen needs is waited for; the rest is fetched ahead of the flight
  J.load = async (baseUrl, { small = false, at = 0 } = {}) => {
    J.base = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'; J.small = small; J.img = {}; J.art = {}; have.clear();
    ready = [];
    try { ready = (await (await fetch(J.base + 'art/READY.txt', { cache: 'no-store' })).text()).split(/\s+/).filter(Boolean).map(n => n.replace(/\.(webp|png|jpe?g)$/, '')); } catch {}
    J.kit.build(); const u = at * TOTAL;
    for (const g of GROUPS) if (near(g, u - .5, u + 5)) await take(g);
    J.ready = true; ensure(u); return J;
  };
  J.prepare = p => ensure(clamp(p) * TOTAL);
  // touch every picture once so the GPU has it before the first scroll
  J.warm = ctx => { for (const e of [...Object.values(J.img), ...Object.values(J.art)]) ctx.drawImage(e.im, 0, 0, 1, 1); };
  J.memory = () => [...Object.values(J.img), ...Object.values(J.art)].reduce((a, e) => a + (e.bytes || 0), 0);
  // a timing map is [[seconds, beat], ...]; it lets the same journey be cut to any song
  J.timing = points => ({
    p(t) { let i = 0; while (i < points.length - 2 && t > points[i + 1][0]) i++; const [a, x] = points[i], [b, y] = points[i + 1]; return clamp((x + (y - x) * (t - a) / (b - a)) / TOTAL); },
    t(p) { const u = p * TOTAL; let i = 0; while (i < points.length - 2 && u > points[i + 1][1]) i++; const [a, x] = points[i], [b, y] = points[i + 1]; return a + (b - a) * (u - x) / (y - x); },
  });

  // ---------- drawing helpers ----------
  const S = { g: null, L: null, u: 0, o: null };
  const pic = key => J.art[key] || J.img[key];
  function sprite(key, frame, x, y, h, { flip = false, rot = 0, ax = .5, ay = 1, alpha = 1, w: ww } = {}) {
    const e = J.img[key], s = SHEETS[key], g = S.g; if (!e) return 0;
    const [cw, ch] = e.cell, f = ((Math.floor(frame) % s.n) + s.n) % s.n, w = ww || h * cw / ch; if (ww) h = ww * ch / cw;
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); if (alpha < 1) g.globalAlpha *= alpha;
    g.drawImage(e.im, (f % s.cols) * cw + 1, Math.floor(f / s.cols) * ch + 1, cw - 2, ch - 2, -w * ax, -h * ay, w, h); g.restore(); return w;
  }
  const loopF = (key, u, rate = 1) => u * BEAT * SHEETS[key].fps * rate;
  // a picture placed by its anchor and width
  function put(key, x, y, w, { rot = 0, flip = false, ax = .5, ay = 1, alpha = 1 } = {}) {
    const e = pic(key); if (!e) return 0; const g = S.g, h = w * e.im.height / e.im.width; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flip) g.scale(-1, 1); if (alpha < 1) g.globalAlpha *= alpha; g.drawImage(e.im, -w * ax, -h * ay, w, h); g.restore(); return h;
  }
  function cover(key, x, y, w, h, ax = .5, ay = .5) {
    const e = pic(key); if (!e) return false; const s = Math.max(w / e.im.width, h / e.im.height), sw = w / s, sh = h / s;
    S.g.drawImage(e.im, (e.im.width - sw) * ax, (e.im.height - sh) * ay, sw, sh, x, y, w, h); return true;
  }
  function grad(x, y, w, h, stops) { const g = S.g, l = g.createLinearGradient(0, y, 0, y + h); stops.forEach(([s, c]) => l.addColorStop(s, c)); g.fillStyle = l; g.fillRect(x, y, w, h); }
  function glow(x, y, r, col, a = 1, add = false) { if (a <= .005 || r <= 0) return; const g = S.g; g.save(); if (add) g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${col},${a})`); c.addColorStop(.55, `rgba(${col},${a * .5})`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  function shadow(x, y, rx, ry, a = .4, col = '30,10,20') { const g = S.g; g.save(); g.translate(x, y); g.scale(1, ry / rx); glow(0, 0, rx, col, a); g.restore(); }
  const fill = (a, col = '#fff') => { if (a <= 0) return; const g = S.g; g.save(); g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(-S.L.W, -S.L.H, S.L.W * 3, S.L.H * 3); g.restore(); };
  // one parallax layer: depth m = 1 is the reference plane, m > 1 is nearer the lens
  function layer(cam, m, fn) {
    const g = S.g, L = S.L, z = Math.pow(cam.z, m); g.save(); g.translate(L.W / 2, L.H / 2); if (cam.r) g.rotate(cam.r); g.scale(z, z);
    g.translate(-(L.W / 2 + (cam.x - L.W / 2) * m), -(L.H / 2 + (cam.y - L.H / 2) * m)); fn(); g.restore();
  }
  const word = (id, x, y, w, h, more) => { if (!S.o.word) return; const g = S.g; g.save(); g.translate(x, y); if (more && more.scale) g.scale(more.scale, more.scale); S.o.word(g, { id, w, h, u: S.u, wide: S.L.wide, ...more }); g.restore(); };

  J.worlds = {};
  J.kit = { S, J, clamp, lerp, seg, smooth, io, out, inn, rnd, BEAT, TOTAL, canvas, make, pic, sprite, loopF, put, cover, grad, glow, shadow, fill, layer, word, SHEETS };

  J.draw = (ctx, W, H, p, opts = {}) => {
    const wide = W >= H, LW = wide ? 1920 : 1080, LH = wide ? 1080 : 1920, s = Math.max(W / LW, H / LH), u = clamp(p) * TOTAL;
    S.g = ctx; S.L = { W: LW, H: LH, wide }; S.u = u; S.o = opts;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.translate((W - LW * s) / 2, (H - LH * s) / 2); ctx.scale(s, s); ctx.imageSmoothingQuality = 'medium';
    J.worlds.compose(u);
    ctx.restore();
    if (!opts.manual && Math.abs(u - wanted) > .5) ensure(u);
  };
  J.sceneAt = u => SCENES.reduce((a, s) => u >= s[1] ? s[0] : a, 'felt');
  if (typeof window !== 'undefined') window.Journey = J; if (typeof module !== 'undefined') module.exports = J;
})();

// ================= the worlds, beats 0..32 =================
(() => {
  const J = typeof window !== 'undefined' ? window.Journey : require('./journey.js');
  const K = J.kit, { S, clamp, lerp, seg, smooth, io, out, inn, rnd, canvas, make, pic, sprite, loopF, put, cover, grad, glow, shadow, fill, layer, word } = K;
  const P = (tall, wide) => S.L.wide ? wide : tall;
  const C = () => [S.L.W / 2, S.L.H / 2], diag = () => Math.hypot(S.L.W, S.L.H);
  const art = prefix => Object.keys(J.art).find(k => k.startsWith(prefix));

  // ---- pictures painted by the engine itself, once, at load ----
  K.build = () => {
    // a puff of dust: many soft grains
    J.art._dust = make(512, 512, g => { for (let i = 0; i < 260; i++) { const a = rnd(i) * 6.283, d = Math.pow(rnd(i + 1), .8) * 190, x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d * .8, r = 14 + rnd(i + 2) * 62 * (1 - d / 260), c = g.createRadialGradient(x, y, 0, x, y, r); const col = ['255,230,180', '226,176,110', '196,140,86'][i % 3]; c.addColorStop(0, `rgba(${col},.34)`); c.addColorStop(1, `rgba(${col},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    J.art._lattice = make(800, 800, g => {      // out of focus and against the light: a dark frame with a warm edge
      g.filter = 'blur(9px)'; g.lineCap = 'round';
      for (const d of [1, -1]) for (let i = -3; i <= 3; i++) { const line = (dx, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(400 + i * 130 - d * 330 + dx, 60); g.lineTo(400 + i * 130 + d * 330 + dx, 740); g.stroke(); }; line(0, '#1d0506', 40); line(-11, '#8d2416', 12); line(-15, '#e07a34', 4); }
    });
    // ribbons of the headdresses are drawn live; the wheel and the rest come from the painted files
  };

  // ---- 1. felt wall, already moving at the first frame ----
  function felt(u) {
    const g = S.g, { W, H } = S.L, rush = Math.exp(-u * 1.35);
    const k = (1 - smooth(seg(u, -.3, 2.75))) * P(.35, 1);    // a long pull back with a roll, settling as the dive begins
    const cam = { x: W / 2 - 260 * rush - 190 * k + 26 * Math.sin(u * .9), y: H / 2 + 150 * rush + 120 * k - u * 9, z: 1 + .3 * rush + .05 * u + .22 * k, r: -.055 * rush + .007 * u - .15 * k };
    layer(cam, .75, () => {
      if (pic('felt')) { if (S.L.wide) cover('felt', -W * .22, -H * .22, W * 1.44, H * 1.44); else { g.save(); g.translate(W / 2, H / 2); g.rotate(Math.PI / 2); cover('felt', -H * .64, -W * .72, H * 1.28, W * 1.44); g.restore(); } }
      else grad(-W, -H, W * 3, H * 3, [[0, '#b4232c'], [1, '#6a0e18']]);
    });
    layer(cam, 1, () => word('felt', W / 2, H * P(.33, .38), W * P(.78, .72), H * P(.34, .44)));
    // [x, y of the root, height, depth, turn]
    const F = P([[.04, .2, 520, 1.45, -.35], [.97, .15, 470, 1.35, .4], [.0, .72, 760, 1.8, .25], [1.0, .7, 820, 2.1, -.3], [.17, 1.03, 820, 1.55, -.12], [.55, 1.09, 700, 2.3, .06], [.86, 1.02, 640, 1.4, .18], [.36, .9, 440, 1.15, -.2], [.72, .82, 360, 1.05, .3], [.2, .62, 300, 1.1, -.5]],
      [[.02, .52, 600, 1.5, -.3], [.98, .46, 560, 1.4, .35], [.17, .2, 330, 1.15, -.5], [.84, .2, 320, 1.1, .5], [.0, 1.1, 900, 2.1, .25], [1.0, 1.1, 960, 2.3, -.25], [.17, 1.08, 640, 1.55, -.08], [.38, 1.14, 520, 1.35, .12], [.58, 1.18, 500, 1.8, -.1], [.74, 1.11, 560, 1.45, .1], [.88, 1.02, 560, 1.2, -.15]]);
    F.forEach(([x, y, h, m, r], i) => layer(cam, m, () => { shadow(x * W + 24, y * H - h * .72, h * .26, h * .34, .28, '50,0,8'); tulip(x * W, y * H, h, r + .09 * Math.sin(u * 2 + i * 2.1), i); }));
  }
  // h is the height on screen, x y the root
  function tulip(x, y, h, rot, i = 0) {
    const n = 1 + i % 3, k = 'tulip-' + n, e = pic(k); if (!e) return;
    put(k, x, y, h * e.im.width / e.im.height, { rot, flip: i % 2 > 0, ax: [.54, .29, .72][n - 1] });
  }

  // ---- the wheel of the shanyrak; r = radius of its opening on screen. Near the lens it turns soft ----
  const OFF = [.2526, .6098];                 // a gap between two spokes, in radii: the way through
  function wheel(x, y, r, rot = 0, red = 0) {
    const g = S.g, d = r * 2400 / 830, soft = smooth(seg(r, 700, 2600));
    g.save(); g.translate(x, y); if (rot) g.rotate(rot);
    if (soft < .6) put('shanyrak', 0, 0, d, { ay: .5 }); else put('shanyrak', 0, 0, d, { ay: .5, alpha: 1 - seg(soft, .6, 1) });
    if (soft > 0) put('_shanblur', 0, 0, d * 400 / 384, { ay: .5, alpha: seg(soft, 0, .6) });
    if (red > 0) put('_shanred', 0, 0, d, { ay: .5, alpha: red });
    g.restore();
  }
  // the diamond we dive into (1825, 1285 in felt.webp) as it lies on screen
  const diamond = () => { const { W, H } = S.L; return S.L.wide ? { D: [1193, 835], rf: 153 } : { D: [245, 1192], rf: 157 }; };
  // curls of the ornament that turn and straighten into the bars, the ring and the hub
  function morph(x, y, R, t, a) {
    if (a <= 0) return; const g = S.g, e = smooth(t);
    g.save(); g.translate(x, y); g.rotate((1 - e) * -1.5); g.globalAlpha *= a; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#a50f16'; g.lineWidth = R * lerp(.085, .06, e);
    const line = pts => { g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px * R, py * R) : g.moveTo(px * R, py * R)); g.stroke(); };
    for (let i = 0; i < 8; i++) {
      const th = i * Math.PI / 4, side = i % 2 ? 1 : -1, c = Math.cos(th), s = Math.sin(th), turn = ([r, q]) => [r * c - q * s, r * s + q * c];
      const curl = (k, rr, ph) => { const an = ph + k * 4.6 * side, rad = rr * (1 - .65 * k); return [Math.cos(an) * rad, Math.sin(an) * rad]; };
      line([...Array(17)].map((_, n) => { const k = n / 16, [cx, cy] = curl(k, .2, 2.6); return turn([lerp(.5 + cx + .2 * k, lerp(.34, .98, k), e), lerp(cy * side, 0, e)]); }));
      for (const [rad, rr] of [[1, .14], [.34, .07]]) line([...Array(17)].map((_, n) => { const k = n / 16, an = (k - .5) * Math.PI / 4 + Math.PI / 8, [cx, cy] = curl(k, rr, -2); return turn([lerp(rad * .92 + cx, rad * Math.cos(an), e), lerp(cy, rad * Math.sin(an), e)]); }));
    }
    g.restore();
  }
  // felt -> sky: one exact zoom; the red lines of the diamond become the bars and we fly between them
  function dive(u) {
    const g = S.g, { W, H } = S.L, c = C(), { D, rf } = diamond();
    const e = io(seg(u, 2.75, 4.85), 2), Z = Math.pow(6600 / rf, e), m = io(seg(u, 2.75, 3.9), 2);
    const at = [lerp(D[0], c[0], m), lerp(D[1], c[1], m)], R = rf * Z, sh = smooth(seg(u, 3.65, 4.6)), wc = [at[0] - OFF[0] * R * sh, at[1] - OFF[1] * R * sh];
    if (R < 3400) { g.save(); g.translate(at[0], at[1]); g.scale(Z, Z); g.translate(-D[0], -D[1]); felt(u); g.restore(); }
    if (e <= 0) return;
    const open = smooth(seg(u, 3.15, 3.8));
    if (open > 0) { g.save(); g.globalAlpha = open; if (R < 3400) { g.beginPath(); g.arc(wc[0], wc[1], R, 0, 7); g.clip(); } sky(u); g.restore(); }
    const red = 1 - smooth(seg(u, 3.35, 3.8));
    morph(wc[0], wc[1], R, seg(u, 2.75, 3.5), smooth(seg(u, 2.6, 2.95)) * (1 - smooth(seg(u, 3.4, 3.65))));
    g.save(); g.globalAlpha = smooth(seg(u, 3.3, 3.5)); wheel(wc[0], wc[1], R, 0, red); g.restore();
  }

  // ---- 2. sky, sun, eagle. The words stand in the sky behind the bird ----
  function sky(u, quiet) {
    const g = S.g, { W, H } = S.L, R = diag();
    grad(-R / 2, -R / 2, W + R, H + R, [[0, '#0a3f96'], [.42, '#1b7ccf'], [.62, '#6cc0e6'], [.8, '#ffd08a'], [1, '#ee7d4f']]);
    const cam = { x: W / 2 + 18 * Math.sin(u * .7), y: H / 2, z: 1 + .03 * (u - 4), r: .025 * Math.sin(u * .45) };
    layer(cam, .5, () => { g.save(); g.translate(W * P(.72, .78), H * P(.17, .23)); g.rotate(u * .07); put('sun', 0, 0, P(660, 620), { ay: .5 }); g.restore(); });
    for (let i = 0; i < 9; i++) {
      const t = ((u - 4) * .2 + rnd(i + 3)) % 1, q = t < 0 ? t + 1 : t, s = .25 + q * q * 2.8, a = i * 2.4 + .7, d = .16 + q * q * 1.1;
      put('cloud-' + (1 + i % 3), W / 2 + Math.cos(a) * d * W * .85, H * .55 + Math.sin(a) * d * H * .65, 640 * s, { ay: .5, flip: i % 2 > 0, alpha: smooth(clamp(q * 5)) * clamp((1 - q) * 4) });
    }
    for (let i = 0; i < 5; i++) put(i % 2 ? 'cloud-2' : 'cloud-4', W * (i / 4) + (rnd(i) - .5) * 200 - (u - 4) * 14 * (1 + i % 2), H * (P(.95, 1.0) + rnd(i + 2) * .08), W * P(.85, .44) * (.75 + rnd(i + 11) * .6), { ay: .5, flip: i % 2 > 0 });
    if (!quiet) layer(cam, .9, () => word('sky', W / 2, H * P(.62, .7), W * P(.84, .84), H * P(.22, .3)));
    // one wide circle round the sun, then straight at us
    const a = seg(u, 3.6, 6.9) * Math.PI * 2, come = io(seg(u, 6.75, 8.3), 2.2);
    const cx = W * (.5 - P(.22, .24) * Math.sin(a)), cy = H * (P(.3, .32) - .1 * (1 - Math.cos(a)) / 2);
    const w = lerp(W * P(.62, .34) * (1 - .3 * (1 - Math.cos(a)) / 2), W * P(1.7, 1.02), come);
    const f = loopF('berkut', u, .9), flap = Math.sin(f / 16 * 2 * Math.PI);
    sprite('berkut', f, lerp(cx, W * .5, come), lerp(cy, H * P(.36, .36), come) - flap * w * .025, 0, { w, ay: .5, rot: .22 * Math.sin(a) * (1 - come) + .03 * Math.sin(u * .8) });
  }

  // ---- 3. yurt ----
  const crown = () => ({ o: [S.L.W / 2, S.L.H * P(.115, .14)], r: P(205, 132) });
  const roomAt = () => { const { o } = crown(), sc = P(1.0, .75); return { sc, x: o[0] - 1743 * sc, y: o[1] - 283 * sc }; };
  // an even roof of red poles running into the ring, painted once per aspect
  function roof() {
    const { W, H } = S.L, { o, r } = crown(), { sc, y } = roomAt(), key = '_roof' + (S.L.wide ? 'w' : 't');
    if (J.art[key]) return J.art[key];
    const x0 = -140, y0 = Math.floor(o[1] - H / 2 - 80), y1 = Math.ceil(y + 900 * sc), cw = Math.ceil(Math.max(W + 140, door().c[0] + W * .62)) - x0, ch = y1 - y0, q = J.small ? .5 : 1, R = Math.hypot(Math.max(o[0] - x0, x0 + cw - o[0]), Math.max(o[1] - y0, y1 - o[1])) * 1.05;
    const e = make(cw * q, ch * q, g => {
      g.scale(q, q); g.translate(-x0, -y0);
      const bg = g.createRadialGradient(o[0], o[1], r, o[0], o[1], R); bg.addColorStop(0, '#ffd682'); bg.addColorStop(.12, '#e0742f'); bg.addColorStop(.38, '#8a2418'); bg.addColorStop(1, '#2a070a'); g.fillStyle = bg; g.fillRect(x0, y0, cw, ch);
      const N = 64, pt = (a, d) => [o[0] + Math.cos(a) * d, o[1] + Math.sin(a) * d];
      for (let i = 0; i < N; i += 2) { g.fillStyle = 'rgba(255,200,120,.09)'; g.beginPath(); g.moveTo(...o); g.lineTo(...pt(i / N * 6.2832, R)); g.lineTo(...pt((i + 1) / N * 6.2832, R)); g.fill(); }
      for (const [d, col] of [[r * 2.1, '#f0b24e'], [r * 3.5, '#0f6a62'], [r * 5.4, '#f0b24e']]) { g.strokeStyle = '#2a0508'; g.lineWidth = d * .05; g.beginPath(); g.arc(o[0], o[1], d, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = d * .028; g.setLineDash([d * .06, d * .025]); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < N; i++) {
        const a = (i + .5) / N * 6.2832, w0 = r * .03, w1 = r * .03 + R * .0125, quad = (k, shift, col) => { const n = [-Math.sin(a), Math.cos(a)], A = pt(a, r * 1.04), B = pt(a, R); g.fillStyle = col; g.beginPath(); g.moveTo(A[0] + n[0] * w0 * (shift + k), A[1] + n[1] * w0 * (shift + k)); g.lineTo(B[0] + n[0] * w1 * (shift + k), B[1] + n[1] * w1 * (shift + k)); g.lineTo(B[0] + n[0] * w1 * (shift - k), B[1] + n[1] * w1 * (shift - k)); g.lineTo(A[0] + n[0] * w0 * (shift - k), A[1] + n[1] * w0 * (shift - k)); g.fill(); };
        quad(1.35, .35, 'rgba(25,0,4,.55)'); quad(1, 0, '#a8251a'); quad(.34, -.42, '#ef6a2c'); quad(.1, -.5, '#ffc15a');
      }
      const dk = g.createRadialGradient(o[0], o[1], r, o[0], o[1], R); dk.addColorStop(0, 'rgba(255,200,110,.18)'); dk.addColorStop(.3, 'rgba(40,0,0,0)'); dk.addColorStop(1, 'rgba(15,0,8,.66)'); g.fillStyle = dk; g.fillRect(x0, y0, cw, ch);
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.arc(o[0], o[1], r * 1.03, 0, 7); g.fill();
    });
    return J.art[key] = { im: e.im, x: x0, y: y0, w: cw, h: ch, bytes: e.bytes };
  }
  // the doorway of the painted room (art/door.json), in world coordinates
  const door = () => { const { sc, x, y } = roomAt(), w = 206 * sc, h = 380 * sc; return { c: [x + 2505 * sc + w / 2, y + 953 * sc + h / 2], w, h }; };
  // beyond it the steppe is there from the start, burnt out. It is far away, so it grows slower than the doorway:
  // it starts just covering the hole and reaches exactly full frame as we pass through
  function beyond(u, cam, go, z0) {
    const g = S.g, { W, H } = S.L, d = door(), c = C(), x = d.c[0] - d.w / 2 - 6, y = d.c[1] - d.h / 2 - 6, w = d.w + 12, h = d.h + 12;
    const at = [c[0] + (d.c[0] - cam.x) * cam.z, c[1] + (d.c[1] - cam.y) * cam.z];
    if (at[0] - w * cam.z / 2 > W || at[0] + w * cam.z / 2 < 0 || at[1] - h * cam.z / 2 > H || at[1] + h * cam.z / 2 < 0) return;
    const k0 = Math.max(d.w / W, d.h / H) * 1.04, s = go > 0 ? Math.pow(k0 * z0, 1 - go) : k0 * cam.z;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(d.c[0], d.c[1]); g.scale(s / cam.z, s / cam.z); g.translate(-c[0], -c[1]); steppe(u);
    fill(.62 * (1 - smooth(seg(u, 14.6, 17.3))), '#ffe9b8');
    g.restore();
  }
  function yurtRoom(u, cam, go, z0) {
    const g = S.g, { W, H } = S.L, { o } = crown(), { sc, x, y } = roomAt();
    layer(cam, 1, () => {
      const rf = roof(); g.drawImage(rf.im, rf.x, rf.y, rf.w, rf.h);
      beyond(u, cam, go, z0);
      const e = pic('yurt-floor'); if (e) { g.drawImage(e.im, x, y + 760 * sc, 3600 * sc, e.im.height * 3600 * sc / e.im.width); } else grad(-W * .2, y + 800 * sc, W * 1.4, H, [[0, '#7c1f26'], [1, '#2c0b12']]);
    });
    if (u < 11.6) yurtBand(u, cam, 1);
  }
  // the push from the wide room into the strumming hand
  const closeIn = u => io(seg(u, 10.6, 14.2), 1.7);
  // the song is woven into the baskur that runs round the yurt. As we close in on the player it comes off the
  // wall, settles across the top of the frame in front of him and holds there while the door opens up
  function yurtBand(u, cam, a) {
    const g = S.g, { W, H } = S.L, e = pic('_baskur'); if (!e) return;
    const low = (1 - smooth(seg(u, 8.1, 9.7))) * H * .42, k = smooth(seg(u, 10.6, 13)), lift = inn(seg(u, 16.2, 17.1), 2);
    const held = { x: lerp(cam.x, W / 2, k), y: lerp(cam.y, H / 2, k), z: lerp(cam.z, 1, k), r: cam.r * (1 - k) };
    layer(held, .93 + .07 * k, () => {
      g.globalAlpha = a;
      const by = H * lerp(P(.39, .39), P(.17, .16), closeIn(u)) + low - lift * H * .45, bh = H * P(.135, .14), x0 = -W * .4, bw = W * 1.8, n = 36, sag = i => -H * .045 * Math.pow(i * 2 - 1, 2) * (1 - .5 * k);
      for (let i = 0; i < n; i++) { const dy = sag((i + .5) / n); g.drawImage(e.im, i * 2400 / n, 0, 2400 / n + 1, 340, x0 + i * bw / n, by - bh / 2 + dy, bw / n + 1.5, bh); }
      // while the camera is still wide of the mark the word holds its size and keeps inside the frame
      const fit = Math.min(1, 1.08 / Math.pow(held.z, .93)), xc = lerp(W / 2 + (W * P(.5, .71) - W / 2) * fit, W * P(.5, .73), closeIn(u));
      word('yurt', xc, by - bh * .01, W * P(.86, .48), bh * .7, { scale: fit, bend: dx => (sag((xc + dx * fit - x0) / bw) - sag((xc - x0) / bw)) / fit });
    });
  }
  function yurtPeople(u, cam, room) {
    // room: the camera before it sets off for the door; the player does not ride that push, he is left behind
    const ex = inn(seg(u, 14.3, 15.5), 1.8);
    const g = S.g, { W, H } = S.L, rest = smooth(seg(u, 9.6, 11)) * (1 - smooth(seg(u, 14.4, 15.8)));
    // warm light falling from the crown
    const { o, r } = crown();
    layer(cam, 1.05, () => {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const [spread, a] of [[.34, .1], [.2, .09], [.09, .08]]) { const l = g.createLinearGradient(0, o[1], 0, H); l.addColorStop(0, `rgba(255,196,96,${a * rest})`); l.addColorStop(1, `rgba(255,150,50,${a * .25 * rest})`); g.fillStyle = l; g.beginPath(); g.moveTo(o[0] - r * .7, o[1]); g.lineTo(o[0] + r * .7, o[1]); g.lineTo(o[0] - W * .12 + W * spread, H * 1.1); g.lineTo(o[0] - W * .12 - W * spread, H * 1.1); g.fill(); }
      g.restore();
    });
    const pulse = Math.exp(-((u * 2) % 1) * 3.2) * ((Math.floor(u * 2) % 2) ? .55 : 1) * rest, zm = closeIn(u);
    if (ex < 1) layer(room, 1.22, () => {
      // whole figure first, small under the band; then the lens goes in on the right hand and the strings
      const h = Math.exp(lerp(Math.log(P(780, 610)), Math.log(P(1240, 1060)), zm)) * (1 + .022 * pulse * zm);
      const x = lerp(W * P(.42, .2), W * P(.2, .1), zm) - W * 1.1 * ex, y = lerp(H * P(.98, 1.1) - Math.abs(Math.sin(u * Math.PI)) * 10, H * P(.83, .83), zm) + H * .55 * ex, ax = lerp(.5, .24, zm), ay = lerp(1, .66, zm);
      shadow(x, H - 10, h * .5, h * .09, .6 * (1 - zm));
      sprite('dombra', loopF('dombra', u), x, y, h, { ax, ay, rot: .014 * Math.sin(u * Math.PI) });
      // every stroke of the hand lights the room
      glow(x + h * (.5 - ax) * .1, y - h * (ay - .7), h * .34, '255,206,120', (.16 + .32 * zm) * pulse, true);
      glow(x, y - h * (ay - .7), W * .9, '255,170,80', .12 * pulse, true);
    });
    // dust in the beam
    layer(cam, 1.5, () => { for (let i = 0; i < 70; i++) { const x = o[0] - W * .12 + (rnd(i) - .5) * W * .6 * (.3 + rnd(i + 1)), y = ((rnd(i + 2) * H + u * (18 + 30 * rnd(i + 3))) % H); glow(x + 20 * Math.sin(u + i), y, 3 + rnd(i + 4) * 8, '255,226,160', .8 * rest * (.4 + .6 * rnd(i + 5)), true); } });
  }
  // sky -> (down through the wheel) -> yurt, push to the strings -> out of the door
  function yurtWorld(u) {
    const g = S.g, { W, H } = S.L, { o, r } = crown(), c = C();
    const e = io(seg(u, 7.6, 9.9), 2) * .965 + .035 * seg(u, 7.6, 11.5), tilt = io(seg(u, 8.8, 11), 2);
    if (e <= 0) return sky(u);
    const k = 2 * r / diag(), Zin = Math.pow(1 / k, 1 - e), at = [c[0], lerp(c[1], o[1], tilt)];
    const q = io(seg(u, 10.3, 14.8), 1.5);
    const cam = { x: o[0] - (at[0] - c[0]) / Zin - W * P(.02, .05) * Math.sin(q * 1.57), y: o[1] - (at[1] - c[1]) / Zin + H * .055 * q, z: Zin * (1 + P(.12, .15) * q), r: -.03 * Math.sin(q * Math.PI) };
    const go = io(seg(u, 14.4, 17.9), 2.2), z0 = cam.z, room = { ...cam };
    if (go > 0) {
      const d = door(), Z = z0 * Math.pow(1.04 * Math.max(W / d.w, H / d.h) / z0, go), m = io(seg(u, 14.4, 16.9), 2);
      const D0 = [c[0] + (d.c[0] - cam.x) * z0, c[1] + (d.c[1] - cam.y) * z0], to = [lerp(D0[0], c[0], m), lerp(D0[1], c[1], m)];
      cam.x = d.c[0] - (to[0] - c[0]) / Z; cam.y = d.c[1] - (to[1] - c[1]) / Z; cam.z = Z; cam.r = cam.r * (1 - go) - .03 * Math.sin(Math.PI * go);
    }
    const hx = c[0] + (o[0] - cam.x) * cam.z, hy = c[1] + (o[1] - cam.y) * cam.z, hr = r * cam.z;
    if (hy + hr > -40) { g.save(); g.translate(hx, hy); g.scale(k * cam.z, k * cam.z); g.translate(-c[0], -c[1]); sky(u); g.restore(); }
    yurtRoom(u, cam, go, z0);
    // the wheel comes over the lens from above as we drop through it, and settles into the crown
    const big = Math.pow(6600 / (diag() / 2), Math.pow(1 - e, 1.3)), Rw = hr * big, sh = 1 - smooth(seg(e, .12, .9));
    if (hy + hr * 1.5 > -40 || sh > 0) wheel(hx - OFF[0] * Rw * sh, hy - OFF[1] * Rw * sh, Rw, .03 * clamp(u - 11, 0, 8));
    if (u > 11) yurtBand(u, cam, smooth(seg(u, 11, 11.6)));   // over the crown, behind the player
    yurtPeople(u, cam, room);
    const v = smooth(seg(u, 9.6, 11)) * (1 - smooth(seg(u, 14.4, 16.2)));
    if (v > 0) { const l = g.createRadialGradient(W * P(.5, .46), H * .5, H * P(.25, .35), W / 2, H / 2, diag() * .62); l.addColorStop(0, 'rgba(12,0,10,0)'); l.addColorStop(1, `rgba(12,0,10,${.62 * v})`); g.fillStyle = l; g.fillRect(0, 0, W, H); }
    if (go > 0) glow(c[0], c[1], diag() * .55, '255,226,170', .34 * Math.sin(Math.PI * seg(u, 15, 18.3)), true);
  }

  // ---- 4. the steppe: we fly in among the women standing in the tulips, the riders come at us ----
  const horizon = () => S.L.H * P(.52, .57);
  function landscape(u, pan, evening) {
    const g = S.g, { W, H } = S.L, hz = horizon();
    grad(-W, -H, W * 3, H + hz + 60, evening ? [[0, '#14295e'], [.55, '#4c5fa8'], [.78, '#d8849a'], [.9, '#ffbe6a'], [1, '#ff9a4a']] : [[0, '#0f336c'], [.55, '#2a74c0'], [.76, '#86cbe4'], [.9, '#ffe0a0'], [1, '#ffbd74']]);
    g.save(); g.translate(W * P(.9, .95) - pan * .1, evening ? hz - H * .16 : H * P(.05, .1)); g.rotate(u * .09); put('sun', 0, 0, P(360, 360), { ay: .5 }); g.restore();
    for (let i = 0; i < 4; i++) put('cloud-' + (1 + (i + 1) % 3), ((rnd(i + 40) * W * 1.6 - u * 22 - pan * .2) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3, H * (.06 + .12 * rnd(i + 41)), W * P(.6, .3), { ay: .5 });
    const pk = pic('_peaks'), hl = pic('_hills');
    if (pk) { const w = W * P(2.3, 1.28), h = H * P(.34, .41); g.drawImage(pk.im, W / 2 - w / 2 - pan * .12, hz + H * .06 - h, w, h); }
    if (hl) { const w = W * P(2.6, 1.55), h = H * P(.14, .2); g.drawImage(hl.im, W / 2 - w / 2 - pan * .3, hz - H * P(.045, .07), w, h); }
    if (evening) { const l = g.createLinearGradient(0, H * .05, 0, hz); l.addColorStop(0, 'rgba(255,120,80,0)'); l.addColorStop(1, 'rgba(255,130,50,.3)'); g.fillStyle = l; g.fillRect(-W, H * .05, W * 3, hz - H * .05 + H * .06); }
  }
  function ground(u, pan, evening) {
    const g = S.g, { W, H } = S.L, hz = horizon(), e = pic('_steppe'), h = (H - hz) * 1.5;
    if (e) { const w = Math.max(W * 1.5, h * e.im.width / e.im.height), x = W / 2 - w / 2 - (((pan % (w * .16)) + w * .16) % (w * .16)) + w * .08; g.drawImage(e.im, x, hz - H * .012, w, h); }
    else grad(-W * .4, hz, W * 1.8, H * 1.5 - hz, [[0, '#e4bc55'], [1, '#3c4e20']]);
    const l = g.createLinearGradient(0, hz, 0, H * 1.1); l.addColorStop(0, evening ? 'rgba(255,140,60,.25)' : 'rgba(255,220,150,.10)'); l.addColorStop(1, evening ? 'rgba(80,20,30,.55)' : 'rgba(60,40,10,.34)'); g.fillStyle = l; g.fillRect(-W * .4, hz, W * 1.8, H * 1.5 - hz);
  }
  // blades of grass on the ground, rushing towards the lens (fwd) or sideways (pan)
  function tufts(fwd, pan) {
    const g = S.g, { W, H } = S.L, hz = horizon();
    g.lineCap = 'round';
    for (let i = 0; i < 190; i++) {
      const z = ((((rnd(i) - fwd) % 1) + 1) % 1) * 1.9 + .2, y = hz + H * .4 / z; if (y > H * 1.25 || z > 1.9) continue;
      const x = (((rnd(i + 300) * W * 3 - pan / z) % (W * 3)) + W * 3) % (W * 3) - W, xx = W / 2 + (x - W / 2) / Math.max(z, .45), s = 24 / z;
      g.strokeStyle = i % 3 ? 'rgba(255,224,130,.75)' : 'rgba(52,62,18,.65)'; g.lineWidth = Math.max(1.5, s * .12);
      g.beginPath(); for (let k = -2; k <= 2; k++) { g.moveTo(xx + k * s * .22, y); g.quadraticCurveTo(xx + k * s * .4, y - s, xx + k * s * .9, y - s * (1.5 - .25 * Math.abs(k))); } g.stroke();
    }
  }
  function puff(x, y, r, a, i = 0) { if (a > .01) { const n = Math.abs(Math.floor(i)); put(pic('dust-1') ? 'dust-' + (1 + n % 3) : '_dust', x, y, r * 2.5, { ay: .55, alpha: Math.min(1, a), flip: n % 2 > 0 }); } }
  function ribbons(x, y, h, u, side) {
    const g = S.g;
    [['#c4141f', '#ff6a55'], ['#e8e0cc', '#fff'], ['#c4141f', '#ff8a5a']].forEach(([col, lit], i) => {
      const x0 = x + side * h * (.02 + .012 * i), y0 = y + h * (.025 * i), len = h * (.34 + .09 * i), wav = k => Math.sin(u * 5.5 - k * 7 + i * 1.7) * h * .035 * k;
      const top = [], bot = []; for (let k = 0; k <= 1.001; k += .08) { const px = x0 + side * len * k, py = y0 + h * (.14 + .1 * i) * k * k + wav(k), w = h * .0075 * (1 + .8 * k) * (.35 + .65 * Math.abs(Math.cos(u * 3 - k * 5 + i))); top.push([px, py - w]); bot.unshift([px, py + w]); }
      const l = g.createLinearGradient(x0, y0, x0 + side * len, y0 + h * .2); [0, .25, .5, .75, 1].forEach((q, n) => l.addColorStop(q, n % 2 ? lit : col));
      g.fillStyle = l; g.beginPath(); [...top, ...bot].forEach(([a, b], n) => n ? g.lineTo(a, b) : g.moveTo(a, b)); g.fill();
    });
  }
  function steppe(u) {
    const g = S.g, { W, H } = S.L, hz = horizon(), t = u - 17.9;
    const cam = { x: W / 2 + 16 * Math.sin(u * 1.3), y: H / 2 + 7 * Math.exp(-(((u % 1) + 1) % 1) * 7) * smooth(seg(u, 20, 22)), z: 1 + .006 * Math.max(0, t), r: .012 * Math.sin(u * .8) * seg(u, 17.9, 19) };
    layer(cam, .8, () => landscape(u, t * 30, false));
    layer(cam, 1, () => {
      ground(u, 0, false);
      tufts(t * .2, 0);
      for (let i = 0; i < 6; i++) put('tulips-row', W * (P(.46, .27) * (i - .3) + (rnd(i + 30) - .5) * .08) - t * 9, hz + H * P(.022, .035) + rnd(i + 31) * H * .02, W * P(.4, .22) * (.6 + .6 * rnd(i + 32)), { flip: i % 2 > 0, alpha: .9 });
      word('steppe', W * P(.5, .47), H * P(.085, .085), W * P(.9, .8), H * P(.2, .34), { top: true });
      // perspective: z = distance, everything scales by 1/z and passes the lens when z gets small
      const list = [], far = (z0, z1, a, b) => z0 * Math.pow(z1 / z0, clamp((u - a) / (b - a), -.12, 1));
      const at = (z, xo, h0) => ({ X: W / 2 + xo * W / z, Y: hz + H * .42 / z, h: h0 / z });
      // they charge in from the sides already large: never a row of little riders far off
      // a wide frame would leave them at its edges, so there each rider has its own line across the picture
      const along = k => { let i = 0; while (i < k.length - 2 && u > k[i + 1][0]) i++; return lerp(k[i][1], k[i + 1][1], clamp((u - k[i][0]) / (k[i + 1][0] - k[i][0]))); };
      [['zhigit', -.36, .86, 21.3, 24.6, 0, false, -1, [[21.3, -.2], [22.3, .2], [23.2, .2], [24.4, -.3]]],
       ['kyzkuu', .4, .9, 22.3, 25.8, 5, false, 1, [[22.3, 1.25], [22.9, .8], [23.6, .52], [24.4, .36], [25.4, -.3]]],
       ['zhigit', -.42, .92, 23.7, 26.6, 9, true, -1, [[23.7, 1.3], [24.5, .76], [25.3, .7], [26.6, 1.3]]]].forEach(([key, xo, z0, a, b, ph, flip, from, path]) => {
        if (u < a) return;
        const z = far(z0, .34, a, b); if (z <= .345) return;
        const p = at(z, xo * (1 + .9 * smooth(seg(u, b - 1.6, b))) + from * 1.25 * Math.pow(1 - seg(u, a, a + 1.5), 2.4), H * P(.62, .64)), f = loopF(key, u, .95) + ph, n = K.SHEETS[key].n, bob = Math.abs(Math.sin(f / n * 2 * Math.PI));
        if (S.L.wide) p.X = W * along(path);
        list.push({ z, f: () => { shadow(p.X, p.Y - p.h * .012, p.h * .3 * (1 - bob * .15), p.h * .05, .6, '50,30,0'); for (let i = 0; i < 6; i++) { const q = (u * 2.1 + i / 6 + ph) % 1; puff(p.X + (i % 2 ? 1 : -1) * p.h * (.12 + q * .22), p.Y - p.h * (.03 + q * .1), p.h * (.1 + q * .2), .85 * (1 - q), i + ph); } sprite(key, f, p.X, p.Y - bob * p.h * .02 + p.h * .012, p.h, { flip, rot: .014 * Math.sin(f / n * 6.283) }); puff(p.X, p.Y, p.h * .18, .55); } });
      });
      for (let i = 0; i < 46; i++) {
        const z = ((((rnd(i + 700) - t * .17) % 1) + 1) % 1) * 1.8 + .24, side = i % 2 ? 1 : -1, p = at(z, side * (P(.16, .12) + rnd(i + 800) * P(.6, .55)), H * P(.19, .27) * (.8 + .5 * rnd(i + 900)));
        list.push({ z: z - .02, f: () => tulip(p.X, p.Y + H * .03 / z, p.h, .1 * Math.sin(u * 2.3 + i) + side * .06, i) });
      }
      for (let i = 0; i < 30; i++) {
        const z = ((((rnd(i + 1100) - t * .17) % 1) + 1) % 1) * 1.55 + .42, side = i % 2 ? 1 : -1, p = at(z, side * (P(.2, .16) + rnd(i + 1200) * P(.75, .7)), H * P(.3, .44) * (.75 + .6 * rnd(i + 1300)));
        list.push({ z: z - .01, f: () => put('_grass' + i % 4, p.X, p.Y + H * .03 / z, p.h, { flip: i % 3 === 0, rot: .05 * Math.sin(u * 2.1 + i), alpha: clamp((2 - z) * 3) }) });
      }
      list.sort((a, b) => b.z - a.z).forEach(o => o.f());
    });
    women(u, cam);
  }
  // we pass close by each of them in turn: face, headdress, ribbons; our own tulips hide where the picture ends
  function women(u, cam) {
    const g = S.g, { W, H } = S.L;
    const one = (key, x, sc, side, i) => {
      const e = pic(key); if (!e) return; const h = H * P(.62, .95) * sc, w = h * e.im.width / e.im.height, X = W * x, Y = H * 1.07 + 5 * Math.sin(u * 3.1 + i), top = Y - h;
      layer(cam, 1.12, () => {
        ribbons(X - side * w * .14, top + h * .2, h * .8, u, side);
        g.save(); g.translate(X, Y); g.rotate(.018 * Math.sin(u * 1.6 + i)); g.drawImage(e.im, -w / 2, -h, w, h); g.restore();
        ribbons(X + side * w * .12, top + h * .26, h * .7, u + 1.3, side);
        for (let n = 0; n < 4; n++) tulip(X + (n - 1.5) * w * .34 + side * 20, H * (1.2 + .03 * (n % 2)) + h * .05, H * P(.3, .42) * (.85 + .2 * ((n + i) % 3)), (n - 1.5) * .12 + .06 * Math.sin(u * 2 + n), n + i);
      });
    };
    if (u < 21) { const q = seg(u, 17.9, 20.9); one('_bride1', lerp(P(.7, .72), P(1.55, 1.3), Math.pow(q, 2.2)), lerp(.86, 1.45, Math.pow(q, 1.5)), -1, 0); }
    if (u > 19.6 && u < 22.8) { const q = seg(u, 19.9, 22.7), come = out(seg(u, 19.6, 20.8), 3); one('_bride2', lerp(lerp(-.45, P(.3, .27), come), P(-.6, -.35), Math.pow(q, 2.4)), lerp(.9, 1.5, Math.pow(q, 1.5)), 1, 2); }
  }
  // ---- the herd runs out of the dust; the camera runs with it ----
  // endless sideways ground: the picture and its mirror by turns, so no seam ever shows
  function scroll(key, off, y, w, h) {
    const e = pic(key); if (!e) return; const g = S.g, W = S.L.W, first = Math.floor((off - W * .5) / w);
    for (let n = first; n * w - off < W * 1.5; n++) { const x = n * w - off; g.save(); if (n & 1) { g.translate(x + w, 0); g.scale(-1, 1); } else g.translate(x, 0); g.drawImage(e.im, 0, y, w + 1.5, h); g.restore(); }
  }
  function plain(off) {
    const g = S.g, { W, H } = S.L, hz = horizon(), e = pic('_steppe');
    grad(-W * .4, hz, W * 1.8, H * 1.5 - hz, [[0, '#c98a3e'], [1, '#5a2c14']]);
    // nearer strips of the plain pass faster
    if (e) { const h = (H - hz) * 1.5, w = h * e.im.width / e.im.height; Array.from({ length: 16 }, (_, i) => [i / 16, (i + 1) / 16, .2 + .8 * smooth(i / 11)]).forEach(([a, b, v]) => { g.save(); g.beginPath(); g.rect(-W * .5, hz - H * .012 + h * a, W * 2, h * (b - a) + 1); g.clip(); scroll('_steppe', off * v, hz - H * .012, w, h); g.restore(); }); }
    grad(-W * .4, hz, W * 1.8, H * 1.5 - hz, [[0, 'rgba(255,140,60,.25)'], [1, 'rgba(80,20,30,.55)']]);
  }
  const stride = () => { const period = 12 / (12.5 * 1.3) / K.BEAT, lw = S.L.W * P(1.1, .7); return { period, lw, speed: lw * .9 / period }; };
  function saiga(u, only) {
    const g = S.g, { W, H } = S.L, hz = horizon(), t = u - 25.75;
    const { period, lw, speed } = stride();                     // px per beat: the ground moves as fast as the legs say
    const cam = { x: W / 2 + 40 * Math.sin(u * .9) + 8 * t, y: H / 2 + 14 * Math.sin(t / period * 4 * Math.PI), z: 1.14 - .13 * out(seg(u, 25.75, 27.6)) + .02 * Math.max(0, t), r: -.016 + .006 * Math.sin(t / period * 2 * Math.PI) };
    if (!only) layer(cam, .8, () => landscape(u, t * 170, true));
    layer(cam, 1, () => {
      if (!only) plain(t * speed);
      word('saiga', P(cam.x, W * .47), H * P(.095, .11), W * P(.8, .78), H * P(.2, .34), { top: true });
      tufts(.3, t * speed * .8);
    });
    const span = W * 2.2, wrap = x => ((x % span) + span) % span - W * .6;
    const flora = (m, v, n, y, size, seed) => layer(cam, m, () => { for (let i = 0; i < n; i++) { const x = wrap(i / n * span + rnd(i + seed) * 200 - t * speed * v); if (i % 2) tulip(x, H * (y + .05 * rnd(i + seed + 1)), size * (.7 + .6 * rnd(i + seed + 2)), .16 + .1 * Math.sin(u * 3 + i), i); else put('_grass' + i % 4, x, H * (y + .04), size * (1 + .5 * rnd(i + seed + 3)), { rot: .12 }); } });
    const row = (x, y, w, ph, m, rate = 1) => layer(cam, m, () => {
      const f = t / period * 12 * rate + ph, bob = Math.abs(Math.sin(f / 12 * 2 * Math.PI)), h = w * 691 / 1319, X = W * x, Y = H * y;
      if (X < -w || X > W + w) return;
      shadow(X, Y - h * .02, w * .44 * (1 - bob * .1), w * .04, .6, '50,20,0');
      for (let i = 0; i < 7; i++) { const q = (u * 1.8 + i / 7 + ph) % 1; puff(X - w * (.18 + q * .65), Y - q * w * .09, w * (.08 + q * .17), .75 * (1 - q), i + ph); }
      sprite('akboken', f, X, Y - bob * h * .025 + h * .03, 0, { w });
      puff(X + w * .05, Y, w * .12, .4);
    });
    row(P(1.0, .86) - t * .035, P(.64, .69), W * P(.46, .25), 6, .9, .9);
    row(P(.0, .05) + t * .085, P(.67, .72), W * P(.56, .34), 3, .93, 1.15);
    flora(.97, .7, 8, .8, H * P(.1, .14), 40);
    row(P(-.5, -.3) + t * .17, P(.73, .79), W * P(.7, .44), 8, .99, 1.3);
    const enter = out(seg(u, 25.75, 27.6), 2.4);
    row(lerp(-.35, P(.4, .45), enter) + .1 * smooth(seg(u, 28, 32)) + .02 * Math.sin(u), P(.86, .97), lw, 0, 1.08);
    // one tears past right by the lens
    if (u > 28.2 && u < 31.4) row(lerp(P(-1.1, -.9), P(2.3, 1.9), seg(u, 28.2, 31.4)), P(1.04, 1.22), W * P(1.75, 1.15), 4, 1.3, 1.45);
    flora(1.45, 1.5, 9, 1.05, H * P(.2, .34), 90);
  }
  // the riders' dust: a few great clouds at different depths rush past the lens with the low sun through them
  function dustWall(u) {
    const g = S.g, { W, H } = S.L; if (u < 24.3 || u > 27.6) return;
    const cloud = (tp, dx, dy, sz, i) => { const q = seg(u, tp - 1.05, tp + .9); if (q <= 0 || q >= 1) return; const grow = q * q; puff(W * (.5 + dx * (.18 + 1.5 * grow)), H * (dy + .25 * grow * (dy - .5)), W * sz * (.16 + 1.5 * grow), smooth(clamp(q * 2.6)) * clamp((1 - q) * 3.5), i); };
    cloud(25.35, -.45, .66, P(.8, .5), 0); cloud(25.62, .5, .5, P(.85, .55), 1); cloud(25.86, -.12, .84, P(1, .7), 2); cloud(26.2, .5, .36, P(.55, .34), 0);
    const full = smooth(seg(u, 25.45, 25.72)) * (1 - smooth(seg(u, 25.8, 26.12)));
    fill(.9 * full, '#e2b478');
    // the herd is already there, running in the dust
    const h = pic('_herdD'), a = smooth(seg(u, 24.9, 25.55)) * (1 - smooth(seg(u, 25.85, 26.3)));
    if (h && a > 0) for (const [x, y, w, ph] of [[.24, .78, P(.7, .42), 2], [.74, .72, P(.55, .32), 7], [.52, .95, P(1.0, .6), 0]]) {
      const f = Math.floor(u * 7 + ph) % 12, cw = h.im.width / 3, ch = h.im.height / 4, ww = W * w, hh = ww * ch / cw;
      g.save(); g.globalAlpha = .55 * a; g.drawImage(h.im, (f % 3) * cw + 1, Math.floor(f / 3) * ch + 1, cw - 2, ch - 2, W * (x + (u - 25.7) * .12) - ww / 2, H * y - hh, ww, hh); g.restore();
    }
    cloud(25.98, .7, .9, P(.8, .5), 1); cloud(26.05, -.65, .5, P(.7, .45), 2);
    const lit = smooth(seg(u, 24.8, 25.6)) * (1 - smooth(seg(u, 26, 26.8)));
    glow(W * .72, H * .24, diag() * .5, '255,214,140', .5 * lit, true);
  }

  J.worlds.parts = { felt, sky, yurtWorld, steppe, saiga, dustWall, tulip, landscape, ground, tufts, puff, horizon, scroll, plain, stride };
  J.worlds.compose = u => {
    if (u < 4.85) dive(u);
    else if (u < 7.6) sky(u);
    else if (u < 17.9) yurtWorld(u);
    else if (u < 25.75) steppe(u);
    else if (u < 32) saiga(u);
    else J.worlds.late(u);
    dustWall(u);
  };
})();

// ================= beats 32..64: eagle hunter, the Golden Man, the snow leopard, the petroglyphs =================
(() => {
  const J = typeof window !== 'undefined' ? window.Journey : require('./journey.js');
  const K = J.kit, { S, clamp, lerp, seg, smooth, io, out, inn, rnd, pic, sprite, loopF, put, cover, grad, glow, shadow, fill, layer, word, canvas, make } = K;
  const { saiga, sky, landscape, tufts, puff, plain, stride } = J.worlds.parts;
  const P = (tall, wide) => S.L.wide ? wide : tall, diag = () => Math.hypot(S.L.W, S.L.H);
  const path = pts => { const g = S.g; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  // piecewise-linear map through [u, value] points
  const map = (u, pts) => { let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++; const [a, x] = pts[i], [b, y] = pts[i + 1]; return lerp(x, y, seg(u, a, b)); };
  // the same, easing in and out of every key
  const keys = (u, pts) => { let i = 0; while (i < pts.length - 2 && u > pts[i + 1][0]) i++; const [a, x] = pts[i], [b, y] = pts[i + 1]; return lerp(x, y, io(seg(u, a, b), 2)); };

  // ---- 5. the eagle hunter at sunset: from the horse's flank up to the arm, then the eagle comes at us ----
  const hunterWord = () => word('hunter', S.L.W * .5, S.L.H * P(.075, .065), S.L.W * P(.76, .95), S.L.H * P(.17, .25), { top: true, big: true });
  function hunterCam(u) {
    const { W, H } = S.L, q = io(seg(u, 32.6, 36.2), 2);
    const s = Math.exp(lerp(Math.log(H / P(1150, 660)), Math.log(H / P(1010, 880)), q)) * (1 + .05 * io(seg(u, 36.2, 38.6), 2));
    // source point of the still that is looked at, and where it sits on screen
    return { s, fx: lerp(P(520, 390), P(655, 640), q), fy: lerp(640, 415, q) + 5 * Math.sin(u * 3.1), ax: W * lerp(P(.5, .56), P(.52, .77), q), ay: Math.max(H * lerp(.6, P(.63, .6), q), lerp(0, H * .06 + (lerp(640, 415, q) - 10) * s, smooth(seg(q, 0, .4)))), q };
  }
  function hunterWorld(u, pan) {
    const g = S.g, { W, H } = S.L, t = u - 32, C = hunterCam(u), q = C.q, push = io(seg(u, 36.2, 38.6), 2);
    const cam = { x: W / 2 + lerp(-150, 150, q), y: H / 2 + lerp(90, -60, q), z: 1.05 + .16 * q + .12 * push, r: lerp(.02, -.025, q) };
    // carries straight on from the herd: the same hills and plain, slowing to a walk
    const speed = stride().speed, d = Math.min(2.4, t), off = 6.25 * speed + speed * (d - d * d / 4.8) + Math.max(0, t - 2.4) * 30;
    layer(cam, .7, () => landscape(u, 6.25 * 170 + 170 * (d - d * d / 4.8) + Math.max(0, t - 2.4) * 40, true));
    layer(cam, 1, () => { plain(off); tufts(t * .05, off * .8); });
    if (u < 38.6) layer(cam, .35, hunterWord);
    const fly = seg(u, 36.3, 39.0), X = W * 1.05 * (1 - pan);
    const at = (px, py) => [C.ax + X + (px - C.fx) * C.s, C.ay + (py - C.fy) * C.s];
    const still = pic(fly > 0 ? '_hunterNo' : '_hunter');
    if (still) {
      const turn = lerp(.9, 1, q), [x, y] = at(C.fx, C.fy);
      g.save(); g.translate(x, y); g.rotate(.008 * Math.sin(u * 3.1) + lerp(-.035, .012, q)); g.scale(C.s * turn, C.s); g.translate(-C.fx, -C.fy); g.drawImage(still.im, 0, 0, 901, 1250); g.restore();
    }
    // grass runs past the lens, much faster than the ground
    for (let i = 0; i < 9; i++) { const x = ((i * W * .27 - t * W * .34 - rnd(i) * 120) % (W * 2.2) + W * 2.2) % (W * 2.2) - W * .55; put('_grass' + i % 4, x, H * (1.2 + .08 * rnd(i + 5)) + lerp(-30, 60, q), P(520, 560) * (.8 + .7 * rnd(i + 3)), { rot: .08 * Math.sin(u * 2.3 + i) }); }
    // the eagle leaves the arm and flies into the lens
    if (fly > 0) {
      const [px, py] = at(775, 290), e = inn(fly, 2.1), w = lerp(330 * C.s, W * P(2.6, 1.6), e), m = io(fly, 2);
      sprite('berkut', loopF('berkut', u, 1.15), lerp(px, W * P(.46, .48), m), lerp(py, H * .5, m) - H * .2 * Math.sin(fly * Math.PI), 0, { w, ay: .5, rot: -.22 * Math.sin(fly * 3) });
    }
  }
  // the wing sweeps across the lens until nothing but feathers is left
  function wing(u) {
    const g = S.g, { W, H } = S.L, q = seg(u, 38.55, 39.75); if (q <= 0) return;
    const ih = H * 2.15, iw = ih * 2816 / 1379, e = io(q, 2);
    const x = lerp(W * 1.04, W - iw * .84, e), y = H * .5 + H * .2 * (1 - e);
    fill(.75 * smooth(seg(u, 39.1, 39.6)), '#1d0f08');
    g.save(); g.translate(x + iw / 2, y); g.rotate(lerp(-.3, .05, e)); g.scale(-1, 1); put('feathers', 0, 0, iw, { ay: .5 }); g.restore();
    // a second layer of the wing behind closes the gaps between the long feathers
    if (u > 39.15) { g.save(); g.globalAlpha = smooth(seg(u, 39.15, 39.55)); g.translate(W * .5 - W * .1 * q, H * .62); g.rotate(.5); put('feathers', 0, 0, iw * 1.35, { ax: .3, ay: .5 }); g.restore(); }
    fill(smooth(seg(u, 39.7, 40.05)), '#0b0405');
  }
  function hunter(u) {
    const g = S.g, { W } = S.L, pan = io(seg(u, 32, 33.5), 2.2);
    hunterWorld(u, pan);
    if (pan < 1) { g.save(); g.translate(-W * 1.6 * pan, 0); saiga(u, true); g.restore(); }   // the herd runs off behind us
    wing(u);
    if (u >= 38.6) hunterWord();
  }

  // ---- 6. the Golden Man and the batyr, in the dark ----
  function hall(x, y, z, r) {
    const g = S.g, { W, H } = S.L;
    grad(-W, -H, W * 3, H * 3, [[.3, '#070206'], [.5, '#1c0709'], [.66, '#3a1208'], [.72, '#4a1a0a'], [.82, '#1a0806']]);
    const e = pic('felt');
    if (e) { g.save(); g.translate(W / 2 + x, H / 2 + y); g.rotate(r); g.scale(z, z); g.globalAlpha = .2; const w = diag() * 1.4; g.drawImage(e.im, -w / 2, -w * e.im.height / e.im.width / 2, w, w * e.im.height / e.im.width); g.restore(); }
    const v = g.createRadialGradient(W / 2, H * .45, H * .1, W / 2, H * .45, diag() * .62); v.addColorStop(0, 'rgba(7,2,6,0)'); v.addColorStop(1, 'rgba(7,2,6,.88)'); g.fillStyle = v; g.fillRect(-W, -H, W * 3, H * 3);
  }
  function plate(x, y, s, a, k) { const g = S.g; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .35 + .65 * Math.abs(Math.cos(a * 2 + k))); const l = g.createLinearGradient(-s, -s, s, s); l.addColorStop(0, '#fff3b0'); l.addColorStop(.45, '#f2b233'); l.addColorStop(1, '#7a4308'); g.fillStyle = l; path([[0, -s], [s * .62, 0], [0, s], [-s * .62, 0]]); g.closePath(); g.fill(); g.restore(); }
  // a picture cut into tiles; each tile is moved by f(column share, row share, index) -> [dx, dy, turn, alpha, scale]
  function tiles(e, x, y, w, h, nx, ny, f) {
    const g = S.g, sw = e.im.width / nx, sh = e.im.height / ny, tw = w / nx, th = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const [dx, dy, a, al, sc] = f((i + .5) / nx, (j + .5) / ny, j * nx + i); if (al <= 0) continue;
      g.save(); g.globalAlpha *= al; g.translate(x + (i + .5) * tw + dx, y + (j + .5) * th + dy); if (a) g.rotate(a); if (sc !== 1) g.scale(sc, sc);
      g.drawImage(e.im, i * sw, j * sh, sw, sh, -tw / 2 - .6, -th / 2 - .6, tw + 1.2, th + 1.2); g.restore();
    }
  }
  const HITS = [[45, 12], [46, 16], [48, 33]];       // beat of each blow, film frame of the blow
  const CUTS = [[45, 45.45, 0], [48, 48.42, 1]];      // cut-ins on the crossing blades
  function sparks(x, y, a, seed, n = 46) {
    const g = S.g, { H } = S.L; if (a < 0 || a > .85) return;
    glow(x, y, H * (.14 + .35 * a), '255,250,220', Math.exp(-a * 5), true);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < n; i++) { const an = rnd(i + seed) * 6.283, v = .25 + .75 * rnd(i + seed + 1), r0 = H * (.03 + a * .85 * v), len = H * .13 * (1 - a) * rnd(i + seed + 2) + H * .01, fall = H * .25 * a * a; g.strokeStyle = `rgba(255,${190 + 60 * rnd(i) | 0},${90 + 80 * rnd(i + 9) | 0},${clamp(1 - a / .85)})`; g.lineWidth = 3 + 7 * rnd(i + 4); g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0 + fall); g.lineTo(x + Math.cos(an) * (r0 + len), y + Math.sin(an) * (r0 + len) + fall); g.stroke(); }
    g.restore();
  }
  function goldWorld(u) {
    const g = S.g, { W, H } = S.L, B = J.blade;
    if (!B) return hall(0, 0, 1, 0);
    // film frame: runs between the blows and holds on each of them
    const want = map(u, [[43.7, 0], [44.3, 5], [45, 12], [45.45, 12], [46, 16], [46.42, 16], [47, 25], [48, 33], [48.45, 33], [48.7, 36]]);
    const idx = B.frames.reduce((a, f) => Math.abs(f - want) < Math.abs(a - want) ? f : a, 0);
    const shatter = seg(u, 48.42, 50.1);
    let punch = 0, last = -9; for (const [b] of HITS) if (u >= b) { punch = Math.max(punch, Math.exp(-(u - b) * 4.5)); last = b; }
    // heads of both, gliding between the film frames
    const at = f => B.head[B.frames.reduce((a, k) => Math.abs(k - f) < Math.abs(a - f) ? k : a, 0)];
    const hg = [0, 1, 2, 3, 4].reduce((a, i) => a + at(want - 4 + i * 2)[0] / 5, 0), hd = [0, 1, 2, 3, 4].reduce((a, i) => a + at(want - 4 + i * 2)[1] / 5, 0);
    const c = fr => fr === 12 ? B.contacts[0].p : fr === 16 ? B.contacts[1].p : B.contacts[2].p;
    // camera: the source point looked at, and screen pixels per film pixel
    let fx, fy, s, rot = 0;
    if (u < 43.75) {
      fx = keys(u, [[40, 1020], [42.45, 1150], [42.85, 1160], [43.3, B.head[3][1]], [43.75, B.head[3][1] - 150]]);
      fy = keys(u, [[40, -1180], [42.45, -1400], [42.85, -1410], [43.3, -1500], [43.75, -1180]]);
      s = H / keys(u, [[40, P(1500, 1220)], [42.45, P(1150, 880)], [42.85, P(1150, 860)], [43.3, P(1900, 1500)], [43.75, P(1850, 1600)]]);
      rot = -.07 * (1 - io(seg(u, 42.3, 42.9), 2)) - .05 * Math.sin(Math.PI * seg(u, 42.85, 43.35));
    } else {
      const mid = (hg + hd) / 2, con = c(33)[0];
      fx = S.L.wide ? lerp(mid, keys(u, [[43.75, B.head[3][1] - 150], [44.5, mid], [48, mid], [48.5, hd - 120], [49, hd - 200]]), 1)
        : keys(u, [[43.75, B.head[3][1] - 150], [44.3, hg + 200], [44.65, hg + 200], [44.95, c(12)[0]], [45.45, c(12)[0]], [46, c(16)[0]], [46.45, c(16)[0]], [47, hg + 250], [47.4, hg + 250], [47.95, con], [48.45, con], [48.9, hd - 200]]);
      fy = keys(u, [[43.75, -1180], [44.6, -1140], [48, -1160], [48.6, -1050]]);
      s = H / keys(u, [[43.75, P(1850, 1600)], [44.6, P(2000, 1720)], [46, P(1900, 1600)], [46.8, P(2050, 1760)], [48, P(1950, 1650)], [49, P(2200, 1900)]]);
    }
    if (!S.L.wide && u < 42.85) fx -= 230;
    s *= 1 + .1 * punch;
    const shake = 38 * punch + 30 * Math.exp(-Math.abs(u - 43.65) * 7), sx = shake * Math.sin(u * 61), sy = shake * Math.cos(u * 47);
    const X = x => W / 2 + (x - fx) * s + sx, Y = y => H / 2 + (y - fy) * s + sy;
    g.save(); g.translate(W / 2, H / 2); g.rotate(rot); g.translate(-W / 2, -H / 2);
    hall(-(fx - 1700) * s * .18 + sx * .4, -(fy + 1200) * s * .18 + sy * .4, 1 + .12 * (s / (H / 1600) - 1) + .05 * punch, (u - 40) * .012);
    // the blows light the wall
    for (const [b, fr] of HITS) if (u >= b && u < b + 1) glow(X(c(fr)[0]), Y(c(fr)[1]), H * 1.1, '255,150,50', .8 * Math.exp(-(u - b) * 3.2), true);
    glow(X(hg), Y(-1100), H * .65, '255,180,60', .22 * smooth(seg(u, 40, 41.5)), true);
    word('gold', W * (.5 - P(.006, .02) * clamp((fx - 1900) / 900, -1, 1)), H * P(.2, .26), W * P(.86, .92), H * P(.17, .25), { top: true, big: true });
    for (let i = 0; i < 70; i++) glow(rnd(i) * W * 1.3 - W * .15 - ((fx * s * .5) % 80), ((rnd(i + 1) * H - (u - 40) * (40 + 70 * rnd(i + 2))) % H + H) % H, 2 + 7 * rnd(i + 3), '255,200,90', .7 * rnd(i + 4), true);
    const cut = CUTS.find(([a, b]) => u >= a && u < b);
    if (cut) {                    // the two sabres, very close
      const bl = J.img.bladec, [a, , n] = cut; if (bl) {
        const k = bl.im.width / 1803, sc = P(H * .95 / 800, W * 1.1 / 995) * (1 + .12 * (u - a)), cx = W * P(.5, n ? .43 : .57) + sx * 1.4, cy = H * P(.56, .48) + sy * 1.4;
        g.save(); g.translate(cx, cy); if (n) g.scale(-1, 1); g.rotate(n ? .07 : -.03); g.drawImage(bl.im, 0, 0, 990 * k, 800 * k, -600 * sc, -420 * sc, 990 * sc, 800 * sc); g.restore();
        sparks(cx, cy, u - a, 5 + n, 60);
      }
      g.restore(); fill(.7 * Math.exp(-(u - a) * 14), '#fff1c8'); return;
    }
    const G = pic('_bg' + idx), D = pic('_bd' + (u < 43.75 ? 3 : idx));
    shadow(X(hg), Y(0), 750 * s, 90 * s, .8 * smooth(seg(u, 41.2, 42.4)), '0,0,0');
    if (G) {
      const [x, y, w, h] = B.o[u < 43.75 ? 0 : idx], hi = u < 43.75 && pic('_bhi');
      const A = hi || G;
      if (u < 42.4) {             // the gold plates fly in and become him
        tiles(A, X(x), Y(y), w * s, h * s, 10, 15, (cx, cy, i) => { const t0 = 39.85 + rnd(i) * 1.3 + (1 - cy) * .3, q = out(seg(u, t0, t0 + .7), 3); if (q <= 0) return [0, 0, 0, 0, 1]; const a = rnd(i + 7) * 6.283, d = (1 - q) * H * (.5 + rnd(i + 8)); return [Math.cos(a) * d, Math.sin(a) * d, (1 - q) * (rnd(i + 9) - .5) * 9, clamp(q * 2), 1 + (1 - q) * 1.6]; });
        for (let i = 0; i < 80; i++) { const t0 = 39.9 + rnd(i + 20) * 1.7, q = seg(u, t0, t0 + .8); if (q <= 0 || q >= 1) continue; const e = out(q, 3), a = rnd(i + 21) * 6.283, tx = X(x + w * (.25 + .5 * rnd(i + 22))), ty = Y(y + h * rnd(i + 23) * .6), d = (1 - e) * H * 1.1; plate(tx + Math.cos(a) * d, ty + Math.sin(a) * d, H * .03 * (1 + 2.4 * (1 - e)), q * 9 + i, i); }
      } else g.drawImage(A.im, X(x), Y(y), w * s, h * s);
    }
    if (u >= 42.4) glow(X(1150), Y(-1450), H * .8, '255,240,190', .45 * Math.exp(-(u - 42.4) * 4), true);
    if (D && u > 42.8) {
      const [, , , , x, y, w, h] = B.o[u < 43.75 ? 3 : idx];
      const leap = out(seg(u, 42.85, 43.65), 2), jx = (1 - leap) * 1500, jy = -Math.sin(Math.PI * Math.min(1, .5 + .5 * leap)) * 650;
      shadow(X(x + w * .55 + jx), Y(0), 700 * s, 80 * s, .8 * (1 - shatter) * leap, '0,0,0');
      if (shatter <= 0) g.drawImage(D.im, X(x + jx), Y(y + jy), w * s, h * s);
      else {                      // he bursts, the pieces fly at the lens and turn to snow
        const q = out(shatter, 2.2), fly = i => { const cx = (i % 9 + .5) / 9, cy = (Math.floor(i / 9) + .5) / 10, a = Math.atan2(cy - .42, cx - .5) + (rnd(i + 1) - .5), d = q * H * (.2 + 1.1 * rnd(i)); return [Math.cos(a) * d + q * H * .08, Math.sin(a) * d * .8 + q * q * H * .15, q * Math.pow(rnd(i + 5), 3) * 7]; };
        tiles(D, X(x), Y(y), w * s, h * s, 9, 10, (cx, cy, i) => { const [dx, dy, near] = fly(i); return [dx, dy, q * (rnd(i + 2) - .5) * 9, clamp((1 - shatter) * 1.8 - .05), 1 + near]; });
        for (let i = 0; i < 90; i++) { const [dx, dy, near] = fly(i), cx = (i % 9 + .5) / 9, cy = (Math.floor(i / 9) + .5) / 10; glow(X(x + w * cx) + dx * 1.25, Y(y + h * cy) + dy * 1.25, (8 + 22 * rnd(i + 3)) * (.4 + q) * (1 + near * .5), '235,245,255', clamp(shatter * 3) * .85, true); }
      }
      // dust kicked up where he lands and from the feet at every blow
      const land = seg(u, 43.55, 44.5);
      if (land > 0 && land < 1) for (let i = 0; i < 9; i++) puff(X(x + w * rnd(i + 2) * 1.1), Math.min(H * 1.02, Y(0)) - H * .12 * out(land, 2) * rnd(i), H * (.09 + .2 * land) * (.6 + rnd(i + 1)), .8 * (1 - land), i);
    }
    if (u > 44.4 && u < 48.5) for (let i = 0; i < 10; i++) { const q = (u * 1.4 + rnd(i)) % 1, who = i % 2 ? hg : hd; puff(X(who + (rnd(i + 1) - .5) * 900), H * (1.03 - .1 * q), H * (.07 + .13 * q), (.35 + .5 * punch) * (1 - q), i); }
    for (const [b, fr] of HITS) sparks(X(c(fr)[0]), Y(c(fr)[1]), u - b, fr);
    g.restore();
    if (u - last < .3) fill(.5 * Math.exp(-(u - last) * 14), '#fff1c8');
  }

  // ---- 7. the drowned spruces, snow over the lake, the snow leopard ----
  function snow(u, a = 1) {
    const g = S.g, { W, H } = S.L, e = pic('snow'); if (a <= 0) return;
    if (e) [[1.0, 130, .65], [1.6, 260, .85], [2.7, 520, 1]].forEach(([m, v, al], i) => { const w = Math.max(W, H) * m, y = ((u * v + i * 300) % w + w) % w; for (let n = -1; n < H / w + 1; n++) for (let k = -1; k < 1; k++) { g.save(); g.globalAlpha *= a * al; g.drawImage(e.im, W / 2 + k * w - ((u * v * .35) % w) + w * .5, y + n * w - w * .3, w, w); g.restore(); } });
    for (let i = 0; i < 40; i++) glow(((rnd(i) * W * 1.4 - u * 120 * (.4 + rnd(i + 1))) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, (rnd(i + 2) * H + u * 240 * (.4 + rnd(i + 3))) % H, 4 + 10 * rnd(i + 4), '240,248,255', .9 * a, true);
  }
  // a drowned spruce standing in the water, with its reflection; x = foot, y = waterline of this tree
  function trunk(x, y, h, w, seed) {
    const g = S.g;
    const tree = () => {
      const l = g.createLinearGradient(x - w, 0, x + w, 0); l.addColorStop(0, '#171333'); l.addColorStop(.55, '#2b2650'); l.addColorStop(.82, '#6d4a5c'); l.addColorStop(1, '#d98a55');
      g.fillStyle = l; path([[x - w * .5, y], [x - w * .34, y - h * .4], [x - w * .2, y - h * .72], [x - w * .05, y - h], [x + w * .1, y - h * .93], [x + w * .22, y - h * .66], [x + w * .36, y - h * .35], [x + w * .5, y]]); g.closePath(); g.fill();
      g.strokeStyle = '#231e46'; g.lineCap = 'round';
      for (let i = 0; i < 14; i++) { const k = .14 + .8 * rnd(i + seed), d = i % 2 ? 1 : -1, len = w * (.5 + 1.4 * rnd(i + seed + 1)) * (1.1 - k); g.lineWidth = w * .09 * (1.2 - k); g.beginPath(); g.moveTo(x, y - h * k); g.quadraticCurveTo(x + d * len * .6, y - h * k + len * .1, x + d * len, y - h * k + len * (.25 - .5 * rnd(i + seed + 2))); g.stroke(); }
    };
    g.save(); g.translate(0, y * 2); g.scale(1, -1); g.globalAlpha *= .38; tree(); g.restore();
    tree();
    for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(190,235,255,${.45 - i * .12})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + i * 5, w * (.8 + .5 * i), w * (.1 + .07 * i), 0, 0, 7); g.stroke(); }
  }
  // the narrow snowy bank, painted once: drifts, blue hollows, grain, dark pebbles
  function bank() {
    return J.art._bank || (J.art._bank = make(2400, 300, g => {
      const edge = x => 70 + 26 * Math.sin(x * .0041) + 17 * Math.sin(x * .013 + 2) + 9 * Math.sin(x * .037);
      g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= 2400; x += 12) g.lineTo(x, edge(x) + 9 * rnd(x)); g.lineTo(2400, 300); g.closePath();
      const l = g.createLinearGradient(0, 50, 0, 300); l.addColorStop(0, '#dfeaff'); l.addColorStop(.3, '#b3c2ee'); l.addColorStop(1, '#46528c'); g.fillStyle = l; g.fill();
      g.save(); g.clip();
      for (let i = 0; i < 70; i++) { const x = rnd(i) * 2400, y = 90 + rnd(i + 1) * 200, r = 30 + 90 * rnd(i + 2); g.save(); g.translate(x, y); g.scale(1, .22); const c = g.createRadialGradient(0, 0, 0, 0, 0, r); c.addColorStop(0, i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(70,80,160,.5)'); c.addColorStop(1, i % 2 ? 'rgba(255,255,255,0)' : 'rgba(70,80,160,0)'); g.fillStyle = c; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
      for (let i = 0; i < 2600; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(60,70,130,.4)'; g.fillRect(rnd(i + 90) * 2400, 60 + rnd(i + 91) * 240, 2 + 4 * rnd(i + 92), 2 + 2 * rnd(i + 93)); }
      for (let i = 0; i < 26; i++) { const x = rnd(i + 200) * 2400, y = edge(x) + 14 + rnd(i + 201) * 120, r = 8 + 24 * rnd(i + 202); g.fillStyle = '#2b2a48'; g.beginPath(); g.ellipse(x, y, r, r * .55, rnd(i), 0, 7); g.fill(); g.fillStyle = '#dbe6ff'; g.beginPath(); g.ellipse(x, y - r * .32, r * .75, r * .24, 0, 0, 7); g.fill(); }
      g.restore();
    }));
  }
  function lake(u) {
    const g = S.g, { W, H } = S.L, t = u - 50;
    const run = seg(u, 49.9, 54.3), leapq = seg(u, 54.3, 55.45);
    const punch = u >= 55.4 ? Math.exp(-(u - 55.4) * 3) : 0;
    // the camera backs away over the water in front of the running animal
    const cam = { x: W / 2 + 60 * Math.sin(t * .45) + punch * 22 * Math.sin(u * 55), y: H / 2 + 14 * Math.sin(u * 4.6) * run + punch * 20 * Math.cos(u * 43), z: 1.12 - .022 * t, r: -.018 + .006 * t };
    const water = H * P(.52, .5), lk = pic('lake');
    layer(cam, .55, () => {
      if (!lk) return; const s = Math.max(W * 1.3 / lk.im.width, H * 1.3 / lk.im.height), iw = lk.im.width * s, ih = lk.im.height * s;
      g.drawImage(lk.im, W / 2 - iw / 2, water - ih * .625, iw, ih);
      // light moving on the water
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const k = rnd(i), y = water + 20 + k * k * H * .5, x = ((rnd(i + 1) * W * 1.4 + u * 25 * (.4 + k)) % (W * 1.4)) - W * .2; g.fillStyle = `rgba(190,230,255,${.5 * Math.pow(Math.abs(Math.sin(u * 2.6 + i)), 3)})`; g.fillRect(x, y, 20 + 110 * k, 2 + 4 * k); } g.restore();
    });
    // one word at a time, never behind the animal: beside it in a wide frame (the leopard keeps to the right),
    // above its head in a tall one. Its reflection lies on the water, the word itself goes over everything
    const base = H * P(.215, .43), draw = () => word('lake', W * P(.5, .3), base, W * P(.88, .47), H * P(.1, .2), { bottom: true, big: true });
    const lakeWord = () => {
      g.save(); g.translate(0, base * 2 + 12); g.scale(1, -1); g.globalAlpha *= .28; draw(); g.restore();
      for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(40,110,150,${.18 + .2 * rnd(i)})`; g.fillRect(W * rnd(i + 3) - 60 + 30 * Math.sin(u * 2 + i), base + 18 + rnd(i + 4) * H * .2, 80 + 220 * rnd(i + 5), 3 + 5 * rnd(i + 6)); }
    };
    layer(cam, .8, lakeWord);
    // drowned spruces in front of the reflections, at three depths
    for (const [m, x, y, h, w] of [[.95, P(.04, .09), .6, .5, 30], [.95, P(.95, .9), .58, .46, 28], [1.45, P(-.03, .02), .78, .95, 62], [1.45, P(1.04, .97), .74, .85, 56]])
      layer(cam, m, () => trunk(W * x + (x < .5 ? -1 : 1) * W * .012 * t * m * 2, H * y, H * h, w, x * 40 + 7));
    layer(cam, 1.15, () => { const e = bank(); g.drawImage(e.im, -W * .3, H * P(.9, .86), W * 1.6, H * .24); });
    for (const [x, y, w, f] of [[.04, 1.06, P(.55, .25), false], [.99, 1.08, P(.6, .28), true]]) layer(cam, 1.3, () => put('stones-row', W * x, H * y, W * w, { ay: 1, flip: f }));
    const spray = (X, Y, s, n, a = 1) => { for (let i = 0; i < n; i++) { const q = (u * 2.3 + i / n) % 1, d = i % 2 ? 1 : -1; glow(X + d * s * (.1 + .34 * q) * (.5 + rnd(i)), Y - s * .2 * Math.sin(q * 3.1) * rnd(i + 1), s * (.03 + .09 * q), '225,240,255', a * .85 * (1 - q)); } };
    const reflect = (y, fn) => { g.save(); g.translate(0, y * 2); g.scale(1, -1); g.globalAlpha *= .22; fn(); g.restore(); };
    // runs at us: already half the frame high when the lake opens
    if (u < 54.3) layer(cam, 1.1, () => {
      const q = io(run, 1.5), h = H * lerp(P(.52, .66), P(.76, 1.14), q), X = W * (P(.52, .73) - P(.04, .025) * Math.sin(q * 2.8)), Y = H * lerp(P(.94, .96), P(1.05, 1.06), q), f = loopF('barys', u, 1);
      reflect(Y, () => sprite('barys', f, X, Y, h));
      shadow(X, Y - h * .03, h * .3, h * .055, .55, '10,20,70'); sprite('barys', f, X, Y, h, { rot: .022 * Math.sin(u * 4) }); spray(X, Y - h * .04, h, 14);
    });
    // leaps: up off the bank and at the lens
    else if (u < 55.45) layer(cam, 1.2, () => {
      const h = H * lerp(P(.76, 1.14), P(1.15, 1.7), inn(leapq, 1.7)), X = W * lerp(P(.5, .72), P(.5, .66), leapq), Y = H * (lerp(P(.29, -.08), P(.12, -.08), leapq) + .14 * P(.3, 1) * Math.sin(Math.PI * leapq)) + h;
      spray(W * P(.5, .55), H * 1.0, H * 1.2, 30, 1 - leapq);
      sprite('barys', 3 + leapq * 2.5, X, Y, h, { rot: -.07 * Math.sin(Math.PI * leapq) });
    });
    snow(u, .55);
    // roars into the lens; we go into the dark of the mouth
    if (u >= 55.2) {
      const q = seg(u, 55.2, 57.45), e = J.img.barysr; if (e) {
        const h = H * (lerp(P(.62, .75), P(.74, .92), out(seg(u, 55.2, 55.8), 3)) + 3.7 * inn(seg(u, 56.1, 57.45), 2.4)), f = Math.min(5, Math.floor(seg(u, 55.2, 56.4) * 6));
        const mx = .47, my = .66, X = W * lerp(P(.5, .72), .5, smooth(seg(u, 56.3, 57.3))) + W * .02 * Math.sin(u * 9) * (1 - q), Y = H * lerp(1.1, P(.8, .78), out(seg(u, 55.2, 56), 3));
        sprite('barysr', f, X, Y, h, { ax: mx, ay: my, alpha: smooth(seg(u, 55.2, 55.45)) });
        const dark = smooth(seg(u, 56.7, 57.4)); if (dark > 0) { const r = diag() * (.05 + 1.1 * dark), c = g.createRadialGradient(X, Y, r * .3, X, Y, r); c.addColorStop(0, `rgba(10,1,3,${clamp(dark * 1.8)})`); c.addColorStop(1, 'rgba(10,1,3,0)'); g.fillStyle = c; g.fillRect(-W, -H, W * 3, H * 3); }
        fill(smooth(seg(u, 57.15, 57.45)), '#0a0103');
      }
    }
    if (u < 57.15) layer(cam, .8, draw);
    if (u > 55.2 && u < 55.75) fill(.55 * (1 - Math.abs(u - 55.4) / (u < 55.4 ? .2 : .35)), '#eaf3ff');
  }

  // ---- 8. the rock: the whole wall of drawings lights, the sun-head becomes the sun ----
  // [drawing, x, y of the middle (shares of the frame), height share, mirrored]; wide, then tall
  const WALL = [[
    ['hunter', .17, .46, .2, 0], ['dancer1', .36, .55, .27, 0], ['goat2', .08, .7, .2, 0], ['small', .24, .76, .34, 0], ['goat1', .42, .83, .2, 1], ['dancer2', .08, .93, .24, 1], ['hunter', .3, .97, .18, 1],
    ['dancer3', .8, .5, .29, 0], ['goat1', .93, .44, .18, 0], ['hunter', .86, .72, .21, 1], ['dancer1', .95, .9, .27, 1], ['goat2', .77, .9, .2, 1], ['small', .52, .93, .2, 1], ['dancer2', .63, .93, .21, 0], ['goat1', .15, .57, .12, 0], ['goat2', .72, .7, .13, 0]], [
    ['hunter', .24, .34, .085, 0], ['dancer1', .84, .37, .14, 0], ['goat2', .15, .47, .1, 0], ['small', .15, .61, .17, 0], ['goat1', .83, .53, .1, 1], ['dancer2', .87, .68, .14, 1], ['dancer3', .13, .77, .15, 0],
    ['hunter', .72, .82, .085, 1], ['goat1', .3, .89, .095, 0], ['dancer1', .55, .93, .12, 1], ['goat2', .86, .93, .1, 1], ['small', .08, .93, .12, 1], ['dancer2', .72, .97, .1, 0]]];
  function rockWorld(u) {
    const g = S.g, { W, H } = S.L, c = [W / 2, H / 2];
    const e = pic('_sunhead'), th = H * P(.4, .64), tw = e ? th * e.im.width / e.im.height : th * .53;
    const F = [W * .5, H * P(.6, .66)], head = [F[0] - tw * .06, F[1] - th * .25];
    // sky position of the sun in scene 2
    const sun = [W * P(.72, .78), H * P(.17, .23)], size = P(660, 620);
    const go = io(seg(u, 60.9, 62.4), 2.2), zz = Math.pow(2.6, go), at = [lerp(head[0], sun[0], go), lerp(head[1], sun[1], go)];
    const view = fn => { g.save(); g.translate(at[0], at[1]); g.scale(zz, zz); const k = 1 + .045 * (u - 57.4); g.translate(-head[0], -head[1]); g.translate(c[0], c[1]); g.scale(k, k); g.rotate(-.02 + .008 * (u - 57.4)); g.translate(-c[0], -c[1]); fn(); g.restore(); };
    const rockWord = slot => word(slot, W * .5, H * P(.09, .06), W * P(.86, .94), H * P(.15, .22), { top: true, big: true });
    view(() => {
      cover('rock', -W * .2, -H * .2, W * 1.4, H * 1.4, .12, .5);
      fill(.42, '#0d0508');
      // light spreads over the whole wall from the sun-head
      const R = diag() * 1.05 * io(seg(u, 57.7, 59.9), 1.4);
      const wall = lit => WALL[S.L.wide ? 0 : 1].forEach(([n, x, y, h, m], i) => {
        const p = pic('_p' + n); if (!p) return; const hh = H * h * P(1, 1), ww = hh * p.im.width / p.im.height;
        g.save(); g.translate(W * x, H * y); g.scale(m ? -1 : 1, 1); g.rotate((rnd(i + 3) - .5) * .12);
        if (!lit) { g.globalAlpha *= .24; g.drawImage(p.im, -ww / 2, -hh / 2, ww, hh); }
        else { g.shadowColor = 'rgba(255,140,30,.85)'; g.shadowBlur = 16; g.drawImage(p.im, -ww / 2, -hh / 2, ww, hh); }
        g.restore();
      });
      wall(false);
      if (R > 0) { g.save(); g.beginPath(); g.arc(F[0], F[1], R, 0, 7); g.clip(); wall(true); g.restore(); if (R < diag()) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,170,70,.22)'; g.lineWidth = H * .05; g.beginPath(); g.arc(F[0], F[1], R, 0, 7); g.stroke(); g.restore(); } }
      glow(F[0], F[1] - th * .15, th * .85, '255,140,40', .34 * smooth(seg(u, 57.6, 60)), true);
      if (e) { g.save(); g.globalAlpha = lerp(.45, 1, smooth(seg(u, 57.6, 59))); g.shadowColor = 'rgba(30,8,4,.9)'; g.shadowBlur = 20; g.drawImage(e.im, F[0] - tw / 2, F[1] - th / 2, tw, th); g.restore(); }
    });
    // the line is cut into the same wall; it does not dive with the camera, so it stays whole
    if (u < 61.6) { g.save(); g.translate(c[0], c[1]); g.scale(1 + .012 * (u - 57.4), 1 + .012 * (u - 57.4)); g.rotate(-.012 + .005 * (u - 57.4)); g.translate(-c[0], -c[1]); rockWord('rock'); g.restore(); }
    const born = smooth(seg(u, 60.9, 61.9));
    glow(at[0], at[1], H * (.14 + .3 * born), '255,190,70', .7 * born * (1 - seg(u, 62.7, 63.4)), true);
    // the sun comes out of the head, and the sky of the beginning opens round it
    const uu = 2.5 + (u - 61.9) * .4, open = io(seg(u, 61.9, 63.3), 2);
    if (open > 0) { g.save(); g.beginPath(); g.arc(at[0], at[1], diag() * 1.05 * open + size * .2, 0, 7); g.clip(); sky(uu, true); g.restore(); if (open < 1) glow(at[0], at[1], diag() * 1.1 * open + size * .3, '255,220,150', .35 * (1 - open), true); }
    if (born > 0 && open < 1) { g.save(); g.translate(at[0], at[1]); g.rotate(uu * .07); put('sun', 0, 0, lerp(tw * .75, size, go), { ay: .5, alpha: born }); g.restore(); }
    if (u >= 61.6 && u < 63.6) { g.save(); g.globalAlpha = 1 - seg(u, 63.3, 63.6); word('end', W * .5, H * P(.72, .7), W * .94, H * P(.15, .22), { top: true, big: true }); g.restore(); }
  }

  J.worlds.late = u => {
    if (u < 40) return hunter(u);
    const g = S.g;
    if (u < 49.35) return goldWorld(u);
    if (u < 57.45) {
      const a = seg(u, 49.35, 50.35);
      if (a < .5) goldWorld(u); else lake(u);
      if (a < 1) { snow(u, Math.sin(Math.PI * a)); fill(.86 * (1 - smooth(Math.abs(a - .5) * 2)), '#dbe8ff'); }
      return;
    }
    rockWorld(u);
    fill(1 - smooth(seg(u, 57.45, 57.9)), '#0a0103');
  };
})();
