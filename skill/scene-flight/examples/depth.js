// 11 s loop made only of cast/: sky -> crown of a yurt -> steppe flown through in real distance -> the eagle's wing -> leopard -> snow -> sky.
// It shows four things together: space() (imitation 3D), heroes from footage, joins made of things in the picture, everything on the beat.
Object.assign(Film, { dur: 11, bpm: 120, print: 'clean', pics: 'cloud-1 eagle herd lake leopard peaks ring snow steppe grass sun tulip-1 tulip-2 wing'.split(' '),
  sheets: { eagle: { cols: 4, n: 16, fps: 15 }, herd: { cols: 3, n: 12, fps: 16 }, leopard: { cols: 4, n: 11, fps: 14 } } });
const RX = W / 2, RY = H * P(.44, .4), RD = P(430, 460);                                       // the crown: where it hangs when we enter it
const sky = t => {
  const u = t > 9 ? t - 11 : t, c = mix(CAM.hand(u, 1.6), { x: 0, y: 0, z: 1, r: -.03 * Math.sin(u * .9) }), l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#1565b0'); l.addColorStop(1, '#9fd6f5'); fill(l);
  seen(c, .3, () => pic('sun', W * P(.8, .76), H * .2, P(330, 360), { r: u * .2 }));
  // the camera flies FORWARD: clouds are at distances, the near ones tear past the lens
  seen(c, 1, () => { const s = space({ z: u * 1.5, hz: H * .5, eye: H * .5, near: .3, far: 7 });
    s.strew(26, (p, i) => pic('cloud-1', p.x, p.y, 760 * p.s * (.7 + .6 * rnd(i)), { fx: i % 3 ? 1 : -1 }), { seed: 5, lane: .22, wide: 1.5, up: i => H * (.05 + .85 * rnd(i + 60)) });
    s.add(0, u * 1.5 + approach(u, .4, 2.0, 6, 1), p => pic('ring', RX, RY, RD * p.s, { r: u * .2 }));                    // far first, then a gate
    s.add(W * .02, u * 1.5 + 1.3, p => sprite('eagle', frameAt('eagle', u), W * lerp(.12, .8, seg(u, -1, 2.6)), H * P(.92, .74) - 30 * Math.sin(u * 2), P(620, 700), { r: -.08 })); s.draw(); });
};
const go = t => 1.25 * (t - 2) + .5 * Math.max(0, t - 4) ** 2 * .6;                              // place along the road: the ride speeds up toward the wing
const plain = t => {
  const u = t - 2.4, st = stride('herd', P(900, 760)), hz = H * P(.46, .47), c = mix(CAM.run(u, st.T, { bob: 9, sway: 26, from: 1.05 }), CAM.punch(t - beat(8), .4));
  seen(c, .25, () => { const l = g.createLinearGradient(0, 0, 0, hz); l.addColorStop(0, '#e06a4a'); l.addColorStop(1, '#ffdc8f'); fill(l); glow(W * .72, hz - H * .1, DIAG * .42, '255,214,120', .75); pic('peaks', W / 2, hz + P(400, 14), P(2300, 1900), { ay: 1 }); });
  seen(c, .3, () => text('ДАЛА', W / 2, H * P(.27, .2), W * P(.5, .8), P(230, 230), '#fff4d6', { k: out(seg(t, beat(6), beat(6) + .25)), sh: 30, shc: '#7a2a10' }));
  seen(c, 1, () => { const z = go(t), s = space({ z, x: 90 * Math.sin(u * 1.1), hz, eye: H * P(.46, .36), near: .26, far: 9 });
    s.floor('grass', { size: 1500, haze: '255,206,128' });
    // the herd crosses the road at its own distances; the same loop, never two in step
    [[3.4, 0, -1.5], [2.6, 5, -1.1], [2.0, 9, -1.9], [1.35, 3, -1.5]].forEach(([d, ph, x0], i) => s.add(W * x0 * d * .5 + u * st.speed * (d < 1.5 ? 1.5 : 1.25), z + d, p => { const w = P(900, 760) * 1.25 * p.s; contact(p.x, p.y, w * .9); for (let n = 0; n < 4; n++) { const q = (t * 2 + n / 4) % 1; puff(p.x - w * (.2 + .35 * q), p.y - w * .05 * (1 + q), w * (.08 + .2 * q), .45 * (1 - q)); } sprite('herd', frameAt('herd', t, 1 + i * .03, ph), p.x, p.y, w); }));
    s.strew(64, (p, i) => pic(i % 3 ? 'tulip-1' : 'tulip-2', p.x, p.y + 20 * p.s, P(120, 150) * p.s * (.7 + .6 * rnd(i + 9)), { ay: 1, r: .08 * Math.sin(t * 2.3 + i) }), { seed: 2, lane: P(.2, .22), wide: P(1.5, 1.7) }); s.draw(); });
};
const lake = t => {
  const u = t - 6.1, c = mix(CAM.flee(u), CAM.punch(t - beat(16), .8)), z = approach(u, -.3, 2.6, 2.2, .62);                    // it closes in: size is 1 / distance
  seen(c, .35, () => cover('lake', 1.2 + .05 * u)); fill('#162755', .22);
  seen(c, 1, () => { const s = space({ hz: H * .5, eye: H * .4, near: .3 }); s.add(40 * Math.sin(u * 2), z, p => { const w = P(430, 560) * p.s; contact(p.x, p.y, w * 1.2); sprite('leopard', frameAt('leopard', t), p.x, p.y, w); for (let n = 0; n < 8; n++) { const q = (t * 2 + n / 8) % 1; puff(p.x + (n % 2 ? 1 : -1) * w * (.2 + .6 * q), p.y - w * .25 * q, w * (.12 + .4 * q), .5 * (1 - q), '205,226,245'); } }); s.draw(); });
  seen(c, 1.7, () => pic('snow', W / 2, H / 2 + 130 * u, 2900, { r: u * .1 }));
};
RIDE = [[-1, sky], [beat(5) - .1, plain, 'through', 1.2, { x: RX, y: RY, w: RD * .7, h: RD * .7, round: true, light: '#ffe2a0', front: () => pic('ring', RX, RY, RD, { r: .48 }) }],
  [6.1, lake, 'cover', 1.2, { pic: 'wing', dir: 1, dark: '#0a0c18' }], [9, sky, 'dust', 1.3, { rgb: '214,230,246', light: '255,255,255' }]];
Film.fast = t => Math.max(shutter(10)(t), 3);
Film.draw = ride;
