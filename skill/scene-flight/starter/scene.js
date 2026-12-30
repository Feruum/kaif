// Starter film: nine scenes, every transition of the library once. Copy the folder, swap the pictures, words and scenes.
// Frame units: 1920x1080 or 1080x1920. P(wide, tall) picks a number for the format. Every scene is a function of t only.
const CREAM = '#fff4dc', SUN = '#ffd34d', RED = '#e5341c', GOLD = '#ffb51a', TEAL = '#009c9a';
Object.assign(Film, { dur: 18, print: 'dusk',
  pics: ['tower', 'mount', 'mountn', 'hill', 'town', 'night', 'room', 'cabin', 'nauryz', 'mama', 'cloud1', 'cloud2', 'branch', 'apples', 'p-besh', 'p-baursak', 'p-et', 'p-koje', 'p-kymyz', 'p-kurt', 'samovar', 'wing'] });
Film.fast = t => t > 13.4 && t < 14.9 ? 10 : shutter(10)(t);   // a join drawn by hand must ask for its own shutter
const sky = stops => { const l = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(-W, -H, W * 3, H * 3); };
const WARM = [[0, '#5b6fb4'], [.35, '#e79aa0'], [.62, '#ffd49a'], [1, '#ffe9c0']];
const sunAt = [W * P(.76, .7), H * P(.24, .3)], sun = (x = sunAt[0], y = sunAt[1]) => { glow(x, y, 300, '255,205,120', .7, false); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 78, 0, 7); g.fill(); };
// the word stands IN the scene, at a depth, and is wiped on from the left right after the join
const title = (s, t, at, x, y, w, h, col = CREAM, shc = 'rgba(60,15,50,.7)') => text(s, W * x, H * y, W * w, H * h, col, { sh: 38, shc, k: out(seg(t, at, at + .3)) });

function dawn(t) {
  const u = ((t + 1) % 18) - 1, z = 1.04 + .05 * u, cx = W / 2, cy = H * .6; sky(WARM); depth(z, .1, cx, cy, () => sun());
  depth(z, .25, cx, cy, () => { pic('cloud1', W * .14 + u * 22, H * .14, P(560, 520), { a: .75 }); pic('cloud2', W * .92 - u * 18, H * P(.14, .4), P(520, 470), { a: .6 }); });
  depth(z, .45, cx, cy, () => pic('mount', W * P(.46, .32), H * P(.4, .44), P(2700, 2900), { ay: 0 }));
  depth(z, .6, cx, cy, () => title('ТАҢ', u, -.9, P(.56, .5), P(.36, .24), P(.5, .8), P(.24, .12)));
  depth(z, .8, cx, cy, () => pic('tower', W * P(.2, .5), H * P(1.02, .96), P(118, 150), { ay: 1 }));
  depth(z, 1.1, cx, cy, () => pic('hill', W / 2, H * .8, P(2900, 2700), { ay: 0 }));
  depth(z, 1.9, cx, cy, () => pic('cloud1', W * -.02 + u * 34, H * 1.03, P(980, 900), { a: .9 }));
}
const WIN = { x: W * P(.5, .5), y: H * P(.6, .55), w: P(250, 230), h: P(150, 240) };
function wall(t) {          // many windows, one of them is ours: the hole that through() flies into
  const u = t - 2; sky([[0, '#14123c'], [1, '#3a2258']]); const gx = WIN.w * 1.35, gy = WIN.h * 1.5;
  for (let j = -7; j <= 7; j++) for (let i = -6; i <= 6; i++) { const ours = !i && !j, x = WIN.x + i * gx - WIN.w / 2, y = WIN.y + j * gy - WIN.h / 2, lit = ours || rnd(i * 13 + j * 7 + 50) > .45; if (y < H * P(.42, .36)) continue; g.fillStyle = lit ? ['#ffb14e', '#ffd889', '#ff8a5c'][Math.floor(rnd(i * 5 + j * 11) * 3)] : '#25215a'; g.fillRect(x, y, WIN.w, WIN.h); g.fillStyle = 'rgba(15,13,44,.9)'; g.fillRect(x + WIN.w * .47, y, 9, WIN.h); }
  for (let i = 0; i < 90; i++) glow(W * rnd(i), H * .36 * rnd(i + 300), 3 + 4 * rnd(i + 9), '255,244,220', .5 + .5 * Math.sin(t * 3 + i)); title('ТҮН', t, 1.9, .5, P(.33, .26), .8, P(.22, .14), SUN, 'rgba(255,140,60,.55)');
}
const mama = t => { const u = t - 4; sky([[0, '#8c1f2c'], [1, '#e08a3c']]); pic('room', W * P(.6, .6), H * .45, Math.max(W * 1.6, H * 1.25)); pic('mama', W * P(.68, .5), H * 1.04, P(1080, 1250) * (1 + .03 * u), { ay: 1, r: .006 * Math.sin(t * 1.5) }); title('АНА', t, 4.1, P(.26, .5), P(.58, .22), P(.42, .8), P(.26, .13)); };
const family = t => { const h = H * P(.94, .7) * (1 + .02 * (t - 6)); pic('nauryz', W * P(.56, .5), H * 1.02, h * IMG.nauryz.width / IMG.nauryz.height, { ay: 1 }); title('ҮЙ', t, 6.1, P(.22, .5), P(.5, .24), P(.3, .6), P(.26, .13)); };
const tree = t => { pic('branch', W * 1.0, H * P(.66, .7), P(1000, 1000), { r: .03 * Math.sin(t * 1.6) }); pic('apples', W * P(.6, .3), H * P(.86, .9), P(760, 900), { r: .02 * Math.sin(t * 1.3) }); title('АЛМА', t, 8.1, P(.36, .5), P(.4, .28), P(.55, .86), P(.26, .14)); };
// the land that family and tree stand on; whip() scrolls it once for both
const land = off => { sky(WARM); sun(sunAt[0] - off * .05); pic('mount', W * .75 - off * .25, H * P(.42, .47), P(3600, 3300), { ay: 0 }); pic('hill', W * .9 - off * .6, H * P(.82, .84), P(4400, 3600), { ay: 0 }); };
function town(t) { const u = t - 10; sky([[0, '#4a62b0'], [.4, '#f0a08f'], [1, '#ffd9a0']]); pic('mount', W * .55 - u * 26, H * P(.34, .38), P(2700, 2700), { ay: 0 }); pic('town', W * .7 - u * 70, H * P(1.36, 1.02), P(2700, 3200), { ay: 1 }); title('ҚАЛА', t, 10.1, .5, P(.3, .25), P(.7, .86), P(.24, .13)); }
const DISH = ['p-besh', 'p-baursak', 'p-koje', 'p-et', 'p-kurt', 'p-baursak'], POT = [W / 2, H / 2];
function table(t) {
  const u = t - 12; flat(RED); g.fillStyle = GOLD; g.beginPath(); g.arc(W / 2, H / 2, P(620, 880), 0, 7); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(W / 2, H / 2, P(585, 840), 0, 7); g.fill();
  DISH.forEach((n, i) => { const a = i / 6 * 6.283 + u * .35, s = P(400, 440); g.save(); g.shadowColor = 'rgba(40,10,30,.5)'; g.shadowBlur = 30 * SC; g.shadowOffsetY = 18 * SC; pic(n, W / 2 + Math.cos(a) * P(640, 380), H / 2 + Math.sin(a) * P(370, 640), s, { r: a + u * .3 }); g.restore(); });
  g.fillStyle = '#2a0c10'; g.beginPath(); g.arc(...POT, 170, 0, 7); g.fill(); text('АС', POT[0], POT[1] + 48, 230, 100, SUN);
}
const SAM = P([W * .5 - 420, H * .04, 840, H * .95], [60, H * .3, 960, 1300]), hall = () => { flat('#1a0709'); glow(W / 2, H * .55, DIAG * .5, '190,70,20', .6); };
const samovar = () => { const i = IMG.samovar, h = SAM[3], w = Math.min(SAM[2], h * i.width / i.height); pic('samovar', W / 2, SAM[1] + SAM[3], w, { ay: 1 }); };
const tea = t => { hall(); samovar(); title('ШАЙ', t, 14.2, P(.2, .5), P(.5, .24), P(.3, .8), P(.24, .13), SUN, 'rgba(0,0,0,.8)'); };

RIDE = [
  [-1, dawn],
  [2, wall, 'cover', 1.3, { pic: 'wing' }],
  [4, mama, 'through', 1.4, WIN],
  [6, t => { land(0); family(t); }, 'dust', 1.3, { rgb: '236,190,170', ghost: () => family(6) }],
  // figures only inside a whip that shares its ground; full scenes outside it
  [8, t => { land(W * 1.15); tree(t); }, 'whip', .9, t => ({})],
  [10, town, 'passBy', .9, { pic: 'cabin', size: 1.9, y: H * .34 }],
  [12, table, 'shatter', 1.2, { haze: '#ffe2b0', rgb: '255,220,150' }],
  [14, tea, 'swallow', 1.2, { x: POT[0], y: POT[1], zoom: 7 }],
  [16.9, dawn, 'iris', 1.5, { x: W / 2, y: H * P(.5, .55), X: sunAt[0], Y: sunAt[1], r: 78 }],
];
// whip with one shared land, and gather for the samovar: two joins drawn by hand to show the full options
Film.draw = t => {
  if (Math.abs(t - 8) < .45) return T.whip((t - 8) / .9 + .5, () => family(t), () => tree(t), { ground: land });
  if (t > 13.4 && t < 14.9) { const k = (t - 13.4) / 1.5; return T.gather(k, () => T.swallow(clamp((t - 13.4) / .75), () => table(t), hall, { x: POT[0], y: POT[1], zoom: 7 }), () => tea(t), { subject: samovar, ground: hall, box: SAM }); }
  ride(t);
};
