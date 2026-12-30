// Transitions for film.html. Each is T.name(k, A, B, o): k runs 0..1, A() and B() draw the two whole scenes.
// One rule behind all of them: the scene changes while something in the picture covers the frame, so nobody sees a cut.
'use strict';
// ---- helpers
const POOL = {};
// draws fn into a transparent buffer of frame size and gives the buffer back
function onto(name, fn) { const b = POOL[name] || (POOL[name] = Object.assign(document.createElement('canvas'), { width: W * SC, height: H * SC })), c = b.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, b.width, b.height); c.setTransform(SC, 0, 0, SC, 0, 0); const keep = g; g = c; try { fn(); } finally { g = keep; } return b; }
const fill = (col, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(-W, -H, W * 3, H * 3); g.restore(); };
const glow = (x, y, r, rgb, a = 1, add = true) => { if (a <= .004 || r <= 0) return; g.save(); if (add) g.globalCompositeOperation = 'lighter'; const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(.5, `rgba(${rgb},${a * .45})`); c.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
// parallax: zoom z about (cx, cy); m = depth, 0 far away .. 1 the subject .. 2 right by the lens
const depth = (z, m, cx, cy, fn) => { const s = Math.pow(z, m); g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy); fn(); g.restore(); };
const DIAG = Math.hypot(W, H);
// a soft grainy puff, tinted; made once per colour
const PUFF = {};
function puff(x, y, r, a, rgb = '226,180,120') {
  if (a <= .01) return; let c = PUFF[rgb];
  if (!c) { c = PUFF[rgb] = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }); const q = c.getContext('2d'); for (let i = 0; i < 260; i++) { const n = rnd(i) * 6.283, d = Math.pow(rnd(i + 1), .8) * 180, X = 256 + Math.cos(n) * d, Y = 256 + Math.sin(n) * d * .85, R = 16 + rnd(i + 2) * 60 * (1 - d / 260), l = q.createRadialGradient(X, Y, 0, X, Y, R), lit = Y < 250 ? 'rgba(255,245,220,' : `rgba(${rgb},`; l.addColorStop(0, lit + '.22)'); l.addColorStop(1, lit + '0)'); q.fillStyle = l; q.fillRect(X - R, Y - R, R * 2, R * 2); } }
  g.save(); g.globalAlpha = Math.min(1, a); g.drawImage(c, x - r, y - r, r * 2, r * 2); g.restore();
}
// speed through the film: [[second, place], ...] joined by one smooth curve that never stops dead or runs back
function rush(pts) {
  const n = pts.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]));
  return x => { x = clamp(x, pts[0][0], pts[n - 1][0]); let i = 0; while (i < n - 2 && x > pts[i + 1][0]) i++; const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
}
// a blow: a = seconds since it. sparks() draws it; add shake(a) to your camera and hold the pose for .15-.3 s
const shake = (a, px = 34) => a < 0 ? [0, 0] : [px * Math.exp(-a * 9) * Math.sin(a * 130), px * Math.exp(-a * 9) * Math.cos(a * 97)];
function sparks(x, y, a, { n = 46, seed = 1, rgb = '255,205,110', flash = .5 } = {}) {
  if (a < 0 || a > .6) return; const M = Math.min(W, H), q = a / .6; fill('#fff1c8', flash * Math.exp(-a * 30)); glow(x, y, M * (.2 + .5 * q), '255,250,220', Math.exp(-a * 9));
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const an = rnd(i + seed) * 6.283, v = .25 + .75 * rnd(i + seed + 1), r = M * (.04 + q * .9 * v), len = M * .16 * (1 - q) * rnd(i + seed + 2) + 8, fall = M * .3 * q * q, c = Math.cos(an), s = Math.sin(an); g.strokeStyle = `rgba(${rgb},${1 - q})`; g.lineWidth = 3 + 6 * rnd(i + 4); g.beginPath(); g.moveTo(x + c * r, y + s * r + fall); g.lineTo(x + c * (r + len), y + s * (r + len) + fall); g.stroke(); } g.restore();
}
// buffer b cut into nx x ny tiles inside the box; f(cx, cy, i) -> [dx, dy, turn, alpha, scale]
function tiles(b, [x, y, w, h], nx, ny, f) {
  const tw = w / nx, th = h / ny, k = b.width / W;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [dx, dy, r, a, s] = f((i + .5) / nx, (j + .5) / ny, j * nx + i); if (a <= 0) continue; g.save(); g.globalAlpha *= a; g.translate(x + (i + .5) * tw + dx, y + (j + .5) * th + dy); if (r) g.rotate(r); g.scale(s, s); g.drawImage(b, (x + i * tw) * k, (y + j * th) * k, tw * k, th * k, -tw / 2 - .6, -th / 2 - .6, tw + 1.2, th + 1.2); g.restore(); }
}

// ---- living figures: a sheet of real frames, played as a loop. Film.sheets = { herd: { cols: 3, n: 12, fps: 16 } }, file a/herd.webp
// frame may run on for ever; w = width on screen; returns the height
function sprite(name, frame, x, y, w, { ax = .5, ay = 1, r = 0, a = 1, fx = 1 } = {}) {
  const s = Film.sheets[name], i = IMG[name], cw = i.width / s.cols, ch = i.height / Math.ceil(s.n / s.cols), f = ((Math.floor(frame) % s.n) + s.n) % s.n, h = w * ch / cw; if (a <= 0) return h;
  g.save(); g.globalAlpha *= a; g.translate(x, y); if (r) g.rotate(r); g.scale(fx, 1); g.drawImage(i, (f % s.cols) * cw + 1, Math.floor(f / s.cols) * ch + 1, cw - 2, ch - 2, -w * ax, -h * ay, w, h); g.restore(); return h;
}
const frameAt = (name, t, rate = 1, shift = 0) => (t - Film.lag) * Film.sheets[name].fps * rate + shift;   // minus the shutter's shift: one frame of film shows one pose
// seconds of one full stride, and how fast the ground must run under a figure w wide so that its feet do not slide
// (reach = body widths covered in one loop; .9 for a gallop seen from the side, .5 for a walk)
const stride = (name, w, reach = .9, rate = 1) => { const s = Film.sheets[name], sec = s.n / (s.fps * rate); return { T: sec, speed: w * reach / sec }; };
const contact = (x, y, w, a = .5) => { g.save(); g.translate(x, y); g.scale(1, .13); glow(0, 0, w / 2, '30,10,10', a, false); g.restore(); };
// a ground without end: the picture and its mirror by turns. off = px travelled; w, h = size of one picture
function scroll(name, off, y, w, h) { const i = IMG[name]; for (let n = Math.floor((off - W) / w); n * w - off < W * 2; n++) { g.save(); g.translate(n * w - off + (n & 1 ? w : 0), 0); g.scale(n & 1 ? -1 : 1, 1); g.drawImage(i, 0, y, w + 1.5, h); g.restore(); } }

// ---- the camera is a body in the scene. A pose is {x, y, z, r}: shift in px, zoom, roll. Poses are added with mix()
const CAM = {
  // runs beside the herd: two jolts and one sway in a stride, settles from close to normal, then creeps in. T from stride()
  run: (u, T, { bob = 14, sway = 40, roll = .006, from = 1.14, settle = 1.1 } = {}) => ({ x: sway * Math.sin(u * 2.2), y: bob * Math.sin(u / T * 4 * Math.PI), z: lerp(from, 1.02, out(seg(u, 0, settle))) + .02 * Math.max(0, u), r: -.012 + roll * Math.sin(u / T * 2 * Math.PI) }),
  // held in the hand: slow, never regular
  hand: (u, k = 1) => ({ x: k * (9 * Math.sin(u * 1.3) + 5 * Math.sin(u * 2.9 + 1)), y: k * (7 * Math.sin(u * 1.7 + 2) + 4 * Math.sin(u * 3.7)), z: 1, r: k * .004 * Math.sin(u * 1.1 + .6) }),
  // a slow push at the hero from u = 0 to d
  push: (u, d, by = .16, tilt = .025) => { const q = io(seg(u, 0, d)); return { x: 0, y: 0, z: 1 + by * q, r: lerp(tilt, -tilt, q) }; },
  // backs away in front of something that runs at us
  flee: u => ({ x: 60 * Math.sin(u), y: 14 * Math.sin(u * 11), z: 1.12 - .05 * u, r: -.018 + .014 * u }),
  // a blow at u = 0: zoom punch and a shake that dies in a third of a second
  punch: (u, k = 1) => { const [x, y] = shake(u, 38 * k); return { x, y, z: u < 0 ? 1 : 1 + .1 * k * Math.exp(-u * 11), r: 0 }; },
};
const mix = (...p) => p.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z * b.z, r: a.r + b.r }), { x: 0, y: 0, z: 1, r: 0 });
// draws one layer through the camera; m = depth: far things (.3) hardly answer a jolt, near ones (1.5) jump.
const seen = (c, m, fn) => { const z = Math.pow(c.z, m); g.save(); g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(z, z); g.translate(-W / 2 - c.x * m, -H / 2 - c.y * m); fn(); g.restore(); };

// ---- imitation 3D: flat pictures standing in a space. Distance is real: size on screen = size / distance.
// at distance 1 a thing is drawn at its own px size with its foot `eye` px under the horizon; at .5 it is twice as large, at 4 a quarter.
// cam: {x, z} = where the camera is (x in px at distance 1, z in units of distance); z grows = we fly forward.
// const s = space({ x, z, hz: H * .5, eye: H * .42 }); s.add(x, z, p => sprite(..., p.x, p.y, 600 * p.s)); s.strew(...); s.draw();
function space({ x: cx = 0, z: cz = 0, hz = H * .5, eye = H * .42, near = .28, far = 8 } = {}) {
  const list = [];
  const at = (x, z, up = 0) => { const d = z - cz, s = 1 / d; return { x: W / 2 + (x - cx) * s, y: hz + (eye - up) * s, s, d, a: d <= near ? 0 : clamp((far - d) / (far * .3)) * clamp((d - near) / (near * .25)) }; };
  const S = { hz, eye, cx, cz, near, far, at,
    // one thing. fn(p): p.x p.y = its foot on screen, p.s = scale, p.d = distance, p.a = how visible (melts far off and at the lens). up = px above the ground
    add(x, z, fn, up = 0) { const p = at(x, z, up); if (p.a > 0) list.push([p, fn]); return S; },
    // a field without end: n things that come round again behind the far edge. fn(p, i). lane = half width kept free for the hero, wide = how far to the sides
    strew(n, fn, { seed = 1, lane = .1, wide = 1.6, depth = far - near, up = 0 } = {}) { for (let i = 0; i < n; i++) { const q = rnd(i * 3 + seed) * depth - cz, d = near + ((q % depth) + depth) % depth, side = i % 2 ? 1 : -1; S.add(side * W * (lane + rnd(i * 3 + seed + 1) * wide), cz + d, p => fn(p, i), typeof up === 'function' ? up(i) : up); } return S; },
    // the ground runs under us: a texture seen from above (felt, sand, grass, stones) laid flat to the horizon. size = its width in px at distance 1.
    // mirror: true hides the seams of a texture that does not tile, but shows a kaleidoscope if it has strong shapes
    floor(name, { size = 900, haze = '', step = 6, mirror = false } = {}) { const im = IMG[name], k = size / im.width, tall = im.height * k;
      for (let y = Math.max(0, hz + 2); y < H * 1.1; y += step) { const d = eye / (y + step / 2 - hz); if (d > far * 2.5) continue; const w = size / d, unit = eye, round = mirror ? 2 * tall : tall, v = (((cz + d) * unit) % round + round) % round, row = clamp((v < tall ? v : 2 * tall - v) / k, 0, im.height - 2), x0 = W / 2 - (cx + size * .37) / d, a = Math.floor((-W * .1 - x0) / w), b = Math.ceil((W * 1.1 - x0) / w);
        if (b - a > 60) continue; for (let n = a; n < b; n++) { g.save(); const f = mirror && n & 1; g.translate(x0 + (n + (f ? 1 : 0)) * w, y); g.scale(f ? -1 : 1, 1); g.drawImage(im, 0, row, im.width, 2, 0, 0, w + .7, step + .7); g.restore(); } }
      if (haze) { const l = g.createLinearGradient(0, hz, 0, hz + (H - hz) * .5); l.addColorStop(0, `rgba(${haze},1)`); l.addColorStop(1, `rgba(${haze},0)`); g.fillStyle = l; g.fillRect(-W * .2, hz, W * 1.4, (H - hz) * .5); } return S; },
    draw() { list.sort((a, b) => b[0].d - a[0].d).forEach(([p, fn]) => { g.save(); g.globalAlpha *= p.a; fn(p); g.restore(); }); list.length = 0; } };
  return S;
}
// something that comes at us from distance a to b between seconds t0 and t1: even in feeling, not in numbers
const approach = (t, t0, t1, a, b) => a * Math.pow(b / a, clamp((t - t0) / (t1 - t0)));

// ---- tempo: Film.bpm and Film.first (second of the first beat in the film). beat(8) = second of the 8th beat; pulse(t) = 1 on the beat, dies before the next
const beat = n => (Film.first || 0) + n * 60 / (Film.bpm || 120);
const pulse = (t, every = 1, hard = 7) => { const B = every * 60 / (Film.bpm || 120), u = (((t - (Film.first || 0)) % B) + B) % B; return Math.exp(-u / B * hard * every); };

const T = {
  // fly through an opening of A (window, door, ring, eye of a needle): B is already there behind it.
  // o: x, y centre of the opening, w, h its size, round; light: colour B is burnt out with at first;
  // front() = what stands in the opening (spokes, a window frame): it rides with A and melts as it reaches the lens
  through(k, A, B, { x = W / 2, y = H / 2, w = 200, h = 200, round = false, light = '#ffe9b8', burn = .5, front } = {}) {
    const e = io(k), Z = Math.pow(1.05 * Math.max(W / w, H / h) * (round ? 1.42 : 1), e), m = io(clamp(k * 1.35));
    // the opening glides to the middle, but the edge of A is never uncovered
    const cx = clamp(lerp(x, W / 2, m), W - (W - x) * Z, x * Z), cy = clamp(lerp(y, H / 2, m), H - (H - y) * Z, y * Z), hw = w * Z / 2, hh = h * Z / 2;
    const need = Math.max(Math.min(hw, Math.max(cx, W - cx)) / (W / 2), Math.min(hh, Math.max(cy, H - cy)) / (H / 2)), s = Math.max(need, Math.pow(1.05 * Math.max(w / W, h / H), 1 - e));
    const hole = (X, Y, a, b) => round ? g.ellipse(X, Y, a, b, 0, 0, 6.2832) : g.rect(X - a, Y - b, a * 2, b * 2);
    const ride = fn => { g.save(); g.translate(cx, cy); g.scale(Z, Z); g.translate(-x, -y); fn(); g.restore(); }, inside = () => { B(); fill(light, burn * (1 - smooth(seg(k, .25, .85)))); }, a = smooth(seg(k, 0, .22));
    // at the very start B melts into what A itself shows in the opening, so there is no jump at k = 0
    const b = a < 1 && onto('H', inside); if (b) ride(A);
    g.save(); g.beginPath(); hole(cx, cy, hw, hh); g.clip(); g.translate(cx, cy); g.scale(s, s); g.translate(-W / 2, -H / 2); if (b) { g.globalAlpha = a; g.drawImage(b, 0, 0, W, H); } else inside(); g.restore();
    if (k < 1) { g.save(); g.translate(cx, cy); g.scale(Z, Z); g.translate(-x, -y); g.beginPath(); g.rect(-W, -H, W * 3, H * 3); round ? g.ellipse(x, y, w / 2, h / 2, 0, 0, 6.2832, true) : (g.moveTo(x - w / 2, y - h / 2), g.lineTo(x - w / 2, y + h / 2), g.lineTo(x + w / 2, y + h / 2), g.lineTo(x + w / 2, y - h / 2), g.closePath()); g.clip('evenodd'); A(); g.restore(); }
    if (front) { const f = 1 - smooth(seg(e, .3, .65)); if (f > 0) { const q = onto('F', () => ride(front)); g.save(); g.globalAlpha = f; g.drawImage(q, 0, 0, W, H); g.restore(); } }
    glow(cx, cy, DIAG * .5, '255,226,170', .3 * Math.sin(Math.PI * k));
  },
  // the way back: A shrinks into an opening that belongs to B, as if we had been inside it
  back(k, A, B, o) { T.through(1 - k, B, A, o); },
  // something large runs past right by the lens and the world behind it is another one.
  // o: pic (name) or draw(x, y, w, h); size = its height in frame heights (over 1.3, or the seam shows above it); dir -1 = to the left
  passBy(k, A, B, { pic: n, draw, size = 1.6, ratio, y = H * .52, dir = -1, soft = .16, r = 0 } = {}) {
    const h = H * size, w = h * (ratio || (n ? IMG[n].width / IMG[n].height : 1)), e = lerp(k, smooth(k), .35), x = dir < 0 ? lerp(W + w * .55, -w * .55, e) : lerp(-w * .55, W + w * .55, e), f = Math.min(w * .4, W * soft);
    A(); const b = onto('B', () => { B(); g.globalCompositeOperation = 'destination-in'; const l = g.createLinearGradient(x - f, 0, x + f, 0); l.addColorStop(0, dir < 0 ? 'rgba(0,0,0,0)' : '#000'); l.addColorStop(1, dir < 0 ? '#000' : 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); });
    g.drawImage(b, 0, 0, W, H); draw ? draw(x, y, w, h) : pic(n, x, y, w, { r: r + .05 * (.5 - k) * dir });
  },
  // a wing, a coat, a mane sweeps in until nothing else is left, goes dark, and B comes up from the dark
  cover(k, A, B, { pic: n, size = 2.3, dir = -1, dark = '#0d0506', r = .25 } = {}) {
    const i = IMG[n], h = H * size, w = Math.max(h * i.width / i.height, W * 2), q = io(clamp(k / .58)), x = dir < 0 ? lerp(W + w * .52, W / 2, q) : lerp(-w * .52, W / 2, q);
    if (k > .62) { B(); fill(dark, 1 - smooth(seg(k, .64, 1))); return; }
    A(); fill(dark, .75 * smooth(seg(k, .3, .5))); if (k > .3) pic(n, W * .55, H * .6, w * 1.35, { r: .5, a: smooth(seg(k, .3, .46)) }); pic(n, x, H * (.5 + .16 * (1 - q)), w, { r: lerp(-r, .05, q), fx: dir }); fill(dark, smooth(seg(k, .46, .6)));
  },
  // clouds of dust, snow, petals or smoke rush the lens. o: rgb of the cloud, ghost() draws B's figures as shadows inside it
  dust(k, A, B, { rgb = '226,180,120', light = '255,214,140', ghost } = {}) {
    k < .5 ? A() : B(); const cl = (at, dx, dy, s) => { const q = seg(k, at - .42, at + .34); if (q <= 0 || q >= 1) return; const e = q * q; puff(W * (.5 + dx * (.2 + 1.5 * e)), H * (dy + .3 * e * (dy - .5)), Math.max(W, H) * s * (.2 + 1.3 * e), smooth(clamp(q * 2.4)) * clamp((1 - q) * 3.4), rgb); };
    cl(.36, -.5, .7, .55); cl(.44, .55, .5, .6); cl(.5, -.1, .85, .7); cl(.56, .5, .3, .5);
    fill(`rgb(${rgb})`, .96 * smooth(seg(k, .26, .46)) * (1 - smooth(seg(k, .54, .76))));
    if (ghost) { const a = smooth(seg(k, .3, .48)) * (1 - smooth(seg(k, .56, .74))); if (a > 0) { const b = onto('G', () => { ghost(); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(70,38,24)'; g.fillRect(0, 0, W, H); }); g.save(); g.globalAlpha = .55 * a; g.drawImage(b, 0, 0, W, H); g.restore(); } }
    cl(.58, .75, .9, .5); cl(.62, -.7, .45, .5); glow(W * .7, H * .26, DIAG * .5, light, .5 * Math.sin(Math.PI * k));
  },
  // it bursts and the pieces fly at the lens. o: subject() draws only the figure (without it the whole frame breaks),
  // box around the figure, haze = colour of B's air that the pieces dissolve into
  shatter(k, A, B, { subject, box = [0, 0, W, H], nx = 9, ny = 11, haze = '#dbe8ff', rgb = '235,245,255' } = {}) {
    const [x, y, w, h] = box, b = onto('S', subject || A), q = out(k), M = Math.min(W, H);
    if (subject) { k < .5 ? A() : B(); fill(haze, .9 * smooth(seg(k, .22, .48)) * (1 - smooth(seg(k, .55, 1)))); } else { B(); fill(haze, .7 * (1 - smooth(seg(k, .2, .9)))); }
    const fly = i => { const cx = (i % nx + .5) / nx, cy = (Math.floor(i / nx) + .5) / ny, a = Math.atan2((cy - .45) * h, (cx - .5) * w) + rnd(i + 1) - .5, d = q * M * (.25 + 1.2 * rnd(i)); return [Math.cos(a) * d, Math.sin(a) * d + q * q * M * .2, q * Math.pow(rnd(i + 5), 3) * 6]; };
    tiles(b, box, nx, ny, (cx, cy, i) => { const [dx, dy, near] = fly(i); return [dx, dy, q * (rnd(i + 2) - .5) * 8, clamp((1 - k) * 2.2 - .1), 1 + near]; });
    for (let i = 0; i < nx * ny; i++) { const [dx, dy, near] = fly(i); glow(x + w * (i % nx + .5) / nx + dx * 1.2, y + h * (Math.floor(i / nx) + .5) / ny + dy * 1.2, (9 + 20 * rnd(i + 3)) * (.4 + q) * (1 + near * .4), rgb, .8 * clamp(k * 4) * clamp((1 - k) * 3)); }
  },
  // the other way round: pieces fly in out of nowhere and become the subject of B. o: subject(), box, ground() = B without the subject
  gather(k, A, B, { subject, ground, box = [0, 0, W, H], nx = 10, ny = 15, dark = '#0b0405' } = {}) {
    if (k >= 1) return B(); if (k < .3) { A(); fill(dark, smooth(k / .3)); } else { (ground || B)(); fill(dark, 1 - smooth(seg(k, .3, .75))); }
    if (k < .15) return; const b = onto('S', subject || B), M = Math.max(W, H);
    tiles(b, box, nx, ny, (cx, cy, i) => { const t0 = .15 + rnd(i) * .42 + (1 - cy) * .1, q = out(seg(k, t0, t0 + .3)); if (q <= 0) return [0, 0, 0, 0, 1]; const a = rnd(i + 7) * 6.283, d = (1 - q) * M * (.4 + .8 * rnd(i + 8)); return [Math.cos(a) * d, Math.sin(a) * d, (1 - q) * (rnd(i + 9) - .5) * 9, clamp(q * 2), 1 + (1 - q) * 1.6]; });
  },
  // into the dark of a mouth, an eye, a pot, a sleeve. o: x, y of the dark place in A, zoom
  swallow(k, A, B, { x = W / 2, y = H / 2, zoom = 5, dark = '10,1,3' } = {}) {
    if (k > .58) { B(); fill(`rgb(${dark})`, 1 - smooth(seg(k, .6, 1))); return; }
    const q = k / .58, Z = 1 + (zoom - 1) * inn(q), m = smooth(q), cx = lerp(x, W / 2, m), cy = lerp(y, H / 2, m), d = smooth(seg(q, .42, .95));
    g.save(); g.translate(cx, cy); g.scale(Z, Z); g.translate(-x, -y); A(); g.restore();
    if (d > 0) { const r = DIAG * (.05 + 1.1 * d), c = g.createRadialGradient(cx, cy, r * .3, cx, cy, r); c.addColorStop(0, `rgba(${dark},${clamp(d * 1.8)})`); c.addColorStop(1, `rgba(${dark},0)`); g.fillStyle = c; g.fillRect(0, 0, W, H); } fill(`rgb(${dark})`, smooth(seg(q, .82, 1)));
  },
  // a light in A grows, and B opens round it. o: x, y the light in A; X, Y the same light in B (a sun, a lamp), r its radius
  iris(k, A, B, { x = W / 2, y = H / 2, X = x, Y = y, r = 60, zoom = 2.4, rgb = '255,205,110' } = {}) {
    const come = smooth(seg(k, 0, .18)), go = io(clamp(k / .7)), cx = lerp(x, X, go), cy = lerp(y, Y, go), open = io(seg(k, .35, 1)), Z = Math.pow(zoom, go), R = DIAG * 1.05 * open;
    // stay inside A's edges only until the circle hides them
    g.save(); g.translate(cx, cy); g.scale(Z, Z); g.translate(-x, -y); A(); g.restore(); glow(cx, cy, r * 3 + DIAG * .25 * go, rgb, .8 * (1 - open) * come);
    if (open > 0) { g.save(); g.beginPath(); g.arc(cx, cy, R + r, 0, 7); g.clip(); B(); g.restore(); if (open < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${rgb},${.5 * (1 - open)})`; g.lineWidth = 60; g.beginPath(); g.arc(cx, cy, R + r, 0, 7); g.stroke(); g.restore(); } }
    if (k < .5) glow(cx, cy, r * (1.2 + 2 * go), '255,245,215', (1 - seg(k, .35, .5)) * come);
  },
  // the camera turns to what is standing beside. o: dir, ground(off) = the land both scenes share, drawn once and scrolled
  // (then A and B draw figures only)
  whip(k, A, B, { dir = 1, gap = 1.15, ground } = {}) { const e = io(k), d = W * gap * dir; if (ground) ground(e * d); if (e < 1) { g.save(); g.translate(-e * d, 0); g.beginPath(); g.rect(-(gap - 1) * W / 2, -H, W * gap, H * 3); if (!ground) g.clip(); A(); g.restore(); } g.save(); g.translate((1 - e) * d, 0); g.beginPath(); g.rect(-(gap - 1) * W / 2 - 1, -H, W * gap + 2, H * 3); if (!ground) g.clip(); B(); g.restore(); },
};

// ---- the ride: [[start second, draw(t), 'transition', seconds, options or t => options], ...]. A transition is centred on the start of its scene
let RIDE = [];
const joinAt = t => RIDE.find(([s, , n, d]) => n && Math.abs(t - s) < d / 2);
function ride(t) {
  const j = joinAt(t); if (!j) { let r = RIDE[0]; for (const s of RIDE) if (s[0] <= t) r = s; return r[1](t); }
  const [s, B, n, d, o] = j, A = RIDE[RIDE.indexOf(j) - 1][1]; T[n]((t - s) / d + .5, () => A(t), () => B(t), typeof o === 'function' ? o(t) : o);
}
// shutter: how many moments are blended into this frame. Fast joins need it, or they flicker instead of rushing
const shutter = (n = 10) => t => joinAt(t) ? n : 1;
