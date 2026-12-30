s=open('scene.src.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:70]);s=s.replace(a,b)
r("dur: 24","dur: 27");r("'cloud-2']","'cloud-2', 'fn0', 'fn1', 'fn2', 'fd0', 'fd1', 'fd2', 'roofs', 'roofsd']")
i=s.index("// ---- 1. night.")
s=s[:i]+r'''// ---- the words of the song live inside the world: they jump up from behind a ridge, a roof, a herd
const BEAT = t => Math.exp(-(((t % .5) + .5) % .5) * 9);
// s: the line; T: when each of its words is sung; y: baseline; end: when it drops back
const rise = (s, T, t, x, y, w, h, { c1 = '#fff6df', c2 = '#ffc766', deep = '#5a1420', end = 99, echo = 1, dig = .2, lean = .35 } = {}) => {
  if (t < T[0] - .15 || t > end + .7) return; const size = Math.min(w / (capW(s, 100) / 100), h / .7), ww = capW(s, size), L = [...s]; let word = 0; const items = [];
  g.save(); g.beginPath(); g.rect(-W, -H, W * 3, H + y + size * dig); g.clip(); g.font = `${size}px ${FONT}`; g.letterSpacing = '0px'; g.lineJoin = 'round';
  L.forEach((ch, i) => { if (ch == ' ') return word++; const u = t - (T[Math.min(word, T.length - 1)] - .1) - (i - s.lastIndexOf(' ', i) - 1) * .032; if (u <= 0) return; const k = 1 - Math.exp(-8.5 * u) * Math.cos(15 * u), q = inn(seg(t, end + i * .018, end + .3 + i * .018)); items.push([ch, x - ww / 2 + capW(s.slice(0, i), size), y + ((1 - k) + q) * size * 1.25, 1 + .55 * Math.exp(-7 * u) * Math.sin(9 * u), u, i]); });
  g.font = `${size}px ${FONT}`; g.letterSpacing = '0px';
  const each = fn => { for (const [ch, X, Y, sy, u, i] of items) { g.save(); g.translate(X, Y); g.scale(1, sy); fn(ch, u, i); g.restore(); } };
  if (echo) for (let n = 4; n > 0; n--) each((ch, u) => { const a = seg(u, .1, .5) * (1 - seg(u, .5, 1.5)); if (a <= 0) return; g.globalAlpha = a * (.75 - n * .14); g.strokeStyle = c2; g.lineWidth = size * .022; g.strokeText(ch, 0, -size * .3 * n * out(seg(u, .05, .8))); });
  g.globalAlpha = 1; const D = 11; g.fillStyle = deep; g.shadowColor = 'rgba(8,2,12,.75)'; g.shadowBlur = 26 * SC; each(ch => g.fillText(ch, size * .012 * D * lean, size * .011 * D)); g.shadowColor = 'transparent'; for (let d = D - 1; d > 0; d--) each(ch => g.fillText(ch, size * .012 * d * lean, size * .011 * d));
  const f = g.createLinearGradient(0, -size * .72, 0, 0); f.addColorStop(0, c1); f.addColorStop(.55, c1); f.addColorStop(1, c2); each((ch, u) => { g.fillStyle = f; g.fillText(ch, 0, 0); const hot = Math.exp(-u * 5); if (hot > .02) { g.globalAlpha = hot; g.fillStyle = '#fff'; g.fillText(ch, 0, 0); g.globalAlpha = 1; } }); g.restore();
};
// ---- Rio by night: sky | word | mountain | word | houses | rock people | roofs
const FW = P(2750, 3500), FH = FW * 1722 / 3840, FX = W * P(.56, .6) - FW * .51, FY = P(150, 440), RW = P(2100, 1900), RH = RW * 1978 / 3840, RY = H * P(.665, .725);
const pano = (n, x, y, w, h) => { g.drawImage(IMG[n], x, y, w, h); }, lid = (n, x, y, w) => g.drawImage(IMG[n], 0, 0, IMG[n].width, 14, x, -H, w, H + y + 2);
const roofY = x => { const p = (x / RW) * 100; return RY + RH * (p < 23 ? .02 : p < 41 ? .19 : p < 60 ? .3 : p < 87 ? .3 : .4); };
const rioBack = (c, up, mid) => { seen(c, .25, () => { lid('fn0', FX, FY, FW); pano('fn0', FX, FY, FW, FH); }); seen(c, .32, up); seen(c, .36, () => pano('fn1', FX, FY, FW, FH)); seen(c, .45, mid); seen(c, .5, () => pano('fn2', FX, FY, FW, FH)); };
const roofs = c => seen(c, 1, () => g.drawImage(IMG.roofs, -40, RY, RW + 40, RH));
const dusk = fn => { g.save(); g.shadowColor = 'rgba(12,4,30,.95)'; g.shadowBlur = 24 * SC; fn(); g.restore(); };
const RS = P([680, 0, 480], [625, 0, 590]), RHn = P([250, 0, 400], [215, 0, 430]), RB = P([1620, 0, 330], [960, 0, 330]); for (const q of [RS, RHn, RB]) q[1] = roofY(q[0]) + 30;
const TR = [[2, RS[0], -200], [2.5, RS[0], RS[1] - RS[2] * 1.05], [3, RHn[0] + P(130, 120), RHn[1] - RHn[2] * .85, 160], [3.5, RS[0] - 10, RS[1] - RS[2] * 1.05, 170], [4, RB[0], RB[1] - RB[2] * 1.05, P(240, 130)], [4.5, RS[0] + 10, RS[1] - RS[2] * 1.05, P(240, 130)], [5, RHn[0] + P(130, 120), RHn[1] - RHn[2] * .85, 160], [5.5, RS[0], RS[1] - RS[2] * 1.05, 170], [6, RB[0], RB[1] - RB[2] * 1.05, P(240, 130)], [6.6, RS[0], RS[1] - RS[2] * .74, P(300, 200)], [8, RS[0], RS[1] - RS[2] * .74]];
const DANCE = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1];
const rio = t => {
  const T = Math.max(0, t), c = t <= 0 ? mix() : mix(CAM.hand(T, 1.1 * seg(T, 0, .6)), CAM.push(T, 7, .13, .012), CAM.punch(since(t, [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]), .16)), by = FY + FH * P(.17, .155), my = FY + FH * P(.4, .37), wx = W * .5;
  rioBack(c, () => { rise('SAMBA DO', [1, 1.35], t, wx, by, W * P(.62, .9), H * P(.24, .16), { end: 2.95 }); rise('SONHAR', [3.2], t, wx, by, W * P(.62, .94), H * P(.24, .17), { end: 4.2 }); rise('DANÇAR', [4.5], t, wx, by, W * P(.62, .94), H * P(.24, .17), { end: 5.3, c2: '#7dffb0', deep: '#0b4a3c' }); rise('AMAR', [5.6], t, wx, by, W * P(.62, .9), H * P(.24, .17), { c2: '#ff8f8f' }); },
    () => { rise('CAZAQUISTÃO', [1.58], t, wx, my, W * P(.74, .95), H * P(.2, .12), { end: 2.95, c2: '#8fe6ff', deep: '#0c2b5c' }); rise('DE NOVO', [6.12, 6.36], t, wx, my, W * P(.5, .86), H * P(.17, .12), { c2: '#ff8f8f' }); });
  seen(c, .95, () => dusk(() => {
    const hop = (...L) => ({ hop: Math.max(...L.map(x => kickv(t - x))) }), up = (t0, q, fn) => { const k = out(seg(t, t0, t0 + .4)); if (k > 0) { g.save(); g.translate(0, (1 - k) * q[2] * 1.2); fn(); g.restore(); } };
    up(.35, RS, () => { glow(RS[0], RS[1] - RS[2] * .7, RS[2] * .6, '255,190,100', .4); fig('sunman', hard(t, 8), ...RS, hop(2.5, 3.5, 4.5, 5.5)); }); up(.8, RHn, () => fig('horned', hard(t, 8) + 2, ...RHn, hop(3, 5))); up(1.3, RB, () => { glow(RB[0], RB[1] - RB[2] * .5, RB[2] * .6, '255,225,170', .55); fig('bjoy', DANCE[hard(t, 14) % 14], RB[0], RB[1] - 26 * BEAT(t), RB[2], hop(4, 6)); });
  }));
  roofs(c); seen(c, 1, () => { if (t > 2) { trail(TR, t, P(110, 120)); for (const k of TR.slice(1, 9)) ringHit(k[1], k[2], t - k[0]); } });
};
'''+s[i:]
# ---- the rock: he is already there, the count is carved behind the runner
a=s.index("const T1 = ");b=s.index("// ---- 2. the run-up")
s=s[:a]+r'''const T1 = [[6.4, SUN1[0], SUN1[1] - SUN1[2] * .74], [7, SUN1[0], SUN1[1] - SUN1[2] * .74], [7.5, SUN1[0] - 20, SUN1[1] - SUN1[2] - 30, 60], [8, HRN[0] + P(150, 130), HRN[1] - HRN[2] * .75, P(120, 160)], [8.5, BUL[0] - P(230, 150), BUL[1] - BUL[2] * .92, P(260, 120)], [8.9, W * .62, H * .9, P(200, 200)], [10, W * .62, H * .9]];
const wake = t => {
  const c = mix(CAM.hand(t, 1.3), CAM.push(t - 6.4, 2.6, .1, .012), CAM.punch(since(t, [7.5, 8, 8.5]), .16)); stone(c, t);
  seen(c, .8, () => rise('COMEÇA', [7.55], t, W * .5, H * P(.3, .2), W * P(.7, .94), H * P(.24, .17), { end: 8.5 }));
  seen(c, 1, () => { glow(SUN1[0], SUN1[1] - SUN1[2] * .72, SUN1[2] * .5, '255,190,100', .28); fig('sunman', hard(t, 8), ...SUN1, { hop: kickv(t - 7.5) }); born(7.1, t, HRN[0], HRN[1], HRN[2], () => fig('horned', hard(t, 8) + 2, ...HRN, { hop: kickv(t - 8) })); born(7.6, t, BUL[0], BUL[1], BUL[2], () => fig('bull', hard(t, 10), ...BUL, { hop: kickv(t - 8.5), r: .16 * kickv(t - 8.5) })); trail(T1, t, P(120, 130)); for (const k of T1.slice(2, 5)) ringHit(k[1], k[2], t - k[0]); });
};
'''+s[b:]
r("  seen(c, 1, () => { const go = seg","  const N = [['UM', 8.95, 9.28], ['DOIS', 9.3, 9.74], ['TRÊS', 9.78, 10.2], ['QUATRO', 10.24, 12]]; seen(c, .7, () => { for (const [w, a, e] of N) rise(w, [a], t + 3, W * .5, H * P(.66, .5), W * P(.86, .94), H * P(.52, .3), { end: e - .06, dig: .1, c2: '#ffb04a' }); });\n  seen(c, 1, () => { const go = seg")
# steppe
r("label('ҚАЗАҚСТАН', 8.7, t, W * P(.34, .5), H * P(.2, .13), W * P(.56, .88), H * .12, '#fff0d2');","const e = 14.4, o = { c2: '#ff9d7a' }; if (P(1, 0)) rise('SYRYMDY SEN TYŃDA', [12.6, 13.5, 14.02], t + 3, W * .5, HZ - 40, W * .86, H * .2, { end: e, ...o }); else { rise('SYRYMDY', [12.6], t + 3, W / 2, HZ - 235, W * .92, H * .12, { end: e, ...o }); rise('SEN TYŃDA', [13.5, 14.02], t + 3, W / 2, HZ - 30, W * .92, H * .12, { end: e, ...o }); }")
r("  seen(c, .35, () => { pic('peaks'","  seen(c, .3, () => { const e = 12.45; if (P(1, 0)) rise('TÚNNIŃ BIR UAĢYNDA', [11, 11.34, 11.72], t + 3, W * .5, H * .3, W * .92, H * .24, { end: e }); else { rise('TÚNNIŃ', [11], t + 3, W / 2, H * .185, W * .92, H * .17, { end: e }); rise('BIR UAĢYNDA', [11.34, 11.72], t + 3, W / 2, H * .335, W * .94, H * .12, { end: e }); } });\n  seen(c, .35, () => { pic('peaks'")
r("HZ + P(470, 60)","HZ + P(560, 60)")
# arch
r("  const K = [[11, AC[0]","  seen(c, .5, () => { const e = 16.25, w = P(820, 700), o = { end: e, c1: '#fffdf2', c2: '#ffd34a', deep: '#1c5a3a' }; rise('ĞAŞYQPYN', [14.72], t + 3, AC[0], AC[1] - P(30, 60), w, H * .15, o); rise('MEN SAĢAN', [15.5, 15.9], t + 3, AC[0], AC[1] + P(150, 150), w * .92, H * .14, o); });\n  const K = [[11, AC[0]")
r("  label('БРАЗИЛИЯ', 12.4, t, W * P(.72, .5), H * P(.24, .15), W * P(.5, .86), H * P(.15, .1), '#fff4d8');\n","")
# match
r(" label('ТҮН', 16, t, W * P(.125, .25), H * P(.56, .16), W * P(.15, .3), H * P(.12, .08), '#fff0d2');","");r(" label('КҮН', 16.25, t, W * P(.875, .76), H * P(.56, .16), W * P(.15, .3), H * P(.12, .08), OCHRE, { shc: 'rgba(255,240,210,.8)' });","")
r("H * P(.42, .4), P(330, 330)","H * P(.62, .5), P(230, 300)");r("H * P(.42, .4), P(330, 270)","H * P(.62, .5), P(230, 250)")
r("glow(W * .2, H * .2, DIAG * .4, '130,160,240', .28);","glow(W * .2, H * .2, DIAG * .4, '130,160,240', .28); lyr({ c2: '#ffc766', deep: '#1a1440' });")
r("cover('rockb', 1.5, W * .1, 0, .6, .4);","cover('rockb', 1.5, W * .1, 0, .6, .4); lyr({ c1: '#c22a14', c2: '#7d150a', deep: '#fff0cf' });")
r("  const jump = L =>","  const lyr = o => { rise('MEN ÜŞIN', [20.4, 21.02], t + 4, W * .5, H * P(.24, .17), W * P(.6, .9), H * P(.19, .13), o); rise('MŪŃAIMA', [21.66], t + 4, W * .5, H * P(.5, .32), W * P(.6, .94), H * P(.21, .14), o); };\n  const jump = L =>")
# the sun
r("g.arc(cx, cy, R * .98, 0, 7); g.fill(); });","g.arc(cx, cy, R * .98, 0, 7); g.fill(); });\n  seen(c, .75, () => { const o = { deep: '#8a1420', c1: '#fffaf0', c2: '#fff0c0' }; rise('QOŞTASYP', [22.62], t + 4, W / 2, cy + P(90, 60), W * P(.78, .96), H * P(.32, .16), { end: 23.4, ...o }); rise('JATQANDA', [23.6], t + 4, W / 2, cy + P(90, 60), W * P(.78, .96), H * P(.32, .16), o); });")
# finale on the roofs, favela by day
a=s.index("// ---- 8. goal");b=s.index("T.ball = ")
s=s[:a]+r'''// ---- 6b. the favela by day: the ball jumps over the roofs
const DW = P(3100, 4300), DH = DW * 1243 / 3840, DX = W * P(.42, .55) - DW * .28, DY = P(190, 400), QW = P(1980, 2300), QH = QW * 1350 / 3840, QY = H * P(.775, .8) - QH * .5;
const T7 = [[16, W * .5, -200], [16.5, W * .3, H * P(.6, .63), 0], [17, W * .62, H * P(.66, .7), P(260, 300)], [17.5, W * .36, H * P(.62, .66), P(300, 340)], [18, W * .68, H * P(.6, .68), P(260, 300)], [18.5, W * .4, H * P(.64, .64), P(240, 260)], [19, W * .7, H * P(.6, .7), P(260, 300)], [19.5, W * .42, H * P(.62, .66), P(240, 260)], [20.2, W * .6, H * .3, 200], [21, W * .6, H * .3]];
const favela = t => {
  const u = t - 16.3, c = mix({ x: P(150, 120) * (u / 3.6 - .5), y: 0, z: 1.12, r: .012 * Math.sin(t * 2) }, CAM.hand(t, 1.2), CAM.punch(since(t, [16.5, 17, 17.5, 18, 18.5, 19, 19.5]), .3)), o = { c1: '#fffdf2', c2: '#ffd83d', deep: '#0f6b3c' };
  seen(c, .25, () => { lid('fd0', DX, DY, DW); pano('fd0', DX, DY, DW, DH); });
  seen(c, .32, () => { if (P(1, 0)) rise('ŪŞAR ALDYNDA', [16.6, 17.55], t, W * .5, DY + DH * .19, W * .82, H * .24, { end: 18.15, ...o }); else { rise('ŪŞAR', [16.6], t, W * .5, H * .185, W * .9, H * .14, { end: 18.15, ...o }); rise('ALDYNDA', [17.55], t, W * .5, DY + DH * .17, W * .94, H * .15, { end: 18.15, ...o }); } });
  seen(c, .36, () => pano('fd1', DX, DY, DW, DH));
  seen(c, .45, () => { if (P(1, 0)) rise('UAIYMDAP SŪRAMA', [18.4, 19.4], t, W * .5, DY + DH * .43, W * .86, H * .22, o); else { rise('UAIYMDAP', [18.4], t, W * .5, DY + DH * .2, W * .94, H * .13, o); rise('SŪRAMA', [19.4], t, W * .5, DY + DH * .36, W * .92, H * .13, o); } });
  seen(c, .5, () => pano('fd2', DX, DY, DW, DH));
  seen(c, .95, () => { g.save(); g.shadowColor = 'rgba(255,238,200,1)'; g.shadowBlur = 16 * SC; for (let i = 0; i < 2; i++) { fig('brun', hard(t, 15), W * P(.2, .16) + u * P(150, 90), H * P(.84, .82), P(430, 540)); fig('brun', hard(t, 15) + 4, W * P(.5, .56) + u * P(120, 60), H * P(.88, .85), P(380, 460)); fig('bird', hard(t, 15), W * P(1.1, 1.25) - u * W * P(.22, .3), H * P(.82, .8), P(280, 280)); } g.restore(); });
  seen(c, 1, () => { g.drawImage(IMG.roofsd, -50, QY, QW + 50, QH); trail(T7, t, P(120, 130), 1); for (const k of T7.slice(1, 8)) { ringHit(k[1], k[2], t - k[0], '255,240,200'); } });
};
// ---- 8. goal over the night favela: the ball is caught by the long horn, both peoples dance on the roofs
const HB = P([1230, 985, 520], [490, 1560, 520]), HW = HB[2] * 1000 / 616, HK = [HB[0] + .368 * HW, HB[1] - HB[2] * .83];
const T8 = [[24.45, W / 2, H / 2], [25, HK[0], HK[1], P(160, 200)], [25.5, HK[0] - 10, HK[1] + 20, 60], [26, HK[0], HK[1] + 20, 40], [26.3, HK[0], HK[1] + 20, 20], [26.85, HK[0] - 60, -260, 0]];
const goal = t => {
  const u = t - 25, last = io(seg(t, 26.2, 26.95)), k0 = mix(CAM.punch(u, 1.3), CAM.punch(since(t, [25.5, 26]), .3), { x: 0, y: 0, z: 1.07, r: .018 * Math.sin(t * 6.283) }), c = { x: k0.x * (1 - last), y: k0.y * (1 - last), z: lerp(k0.z, 1, last), r: k0.r * (1 - last) }, by = FY + FH * P(.17, .155), my = FY + FH * P(.4, .37), sink = inn(seg(t, 26.3, 26.8)) * H * .5;
  rioBack(c, () => { if (u > 0) glow(HK[0], HK[1], DIAG * .5, '255,190,100', .5 * Math.exp(-u * 4)); rise('JANYM', [24.62], t, W / 2, by, W * P(.62, .94), H * P(.25, .18), { end: 26.3 }); }, () => rise('JYLAMA', [25.5], t, W / 2, my, W * P(.6, .94), H * P(.21, .15), { end: 26.3, c2: '#8fe6ff', deep: '#0c2b5c' }));
  seen(c, .95, () => { g.save(); g.translate(0, sink); dusk(() => fig('horn', hard(t, 10), ...HB, { hop: kickv(u) * .8 })); g.restore(); }); roofs(c);
  seen(c, 1, () => { g.save(); g.translate(0, sink); const n = 4; for (let i = 0; i < n; i++) { const x = P([170, 420, 670, 1740][i], W * (.14 + i * .24)), y = H * P(1, .975), h = P(400, 480), k = out(seg(t, 25 + i * .1, 25.35 + i * .1)); if (k <= 0) continue; const Y = y + (1 - k) * h * 1.3 - 46 * Math.abs(Math.sin((t + i * .25) * 6.283)); if (i % 2) glow(x, Y - h * .5, h * .66, '255,226,170', .75); dusk(() => { if (i % 2) g.shadowColor = 'rgba(255,230,180,.9)'; fig(i % 2 ? 'bjoy' : 'kjoy', DANCE[(hard(t, 14) + i * 4) % 14], x, Y, h); }); } g.restore();
    trail(T8, t, lerp(P(2600, 2600), P(130, 140), out(seg(t, 24.45, 24.95)))); ringHit(HK[0], HK[1], u); chips(HK[0], HK[1], 120, u, SANDC, 60); });
};
'''+s[b:]
a=s.index("RIDE = [[-1");b=s.index("// 1 -> 2: the same stone")
s=s[:a]+r'''const later = (f, d) => t => f(t - d), runN = Object.assign((t, solo) => runup(t - 3, solo));
RIDE = [[-1, rio], [6.95, wake, 'through', 1, { x: RS[0], y: RS[1] - RS[2] * .75, w: RS[2] * .34, h: RS[2] * .34, round: true, light: '#ffe2a6' }], [8.85, runN, 'cut', .3], [11.2, later(night, 3), 'shatter', .7, { haze: '#171a44', rgb: '255,214,150' }], [14.62, later(day, 3), 'through', .9, { x: RNG[0], y: RNG[1], w: RNG[2] * 1.96, h: RNG[2] * 1.96, round: true, light: '#fff3cf', front: () => ringIn(11.6) }], [16.42, favela, 'dust', .7, { rgb: '206,92,44', light: '255,190,110' }], [20.16, later(match, 4), 'herd', .56], [22.45, later(over, 4), 'iris', .8, { x: W / 2, y: H * .34, X: W / 2, Y: H * P(.46, .43), r: 90, zoom: 2.2 }], [24.45, goal, 'ball', .1]];
'''+s[b:]
r("6.35, -30 * e)","8.85, -30 * e)");r("wakeFigures(6.35)","wakeFigures(8.85)");r("runup(6.35 + (k - .5) * .3, true)","runup(5.85 + (k - .5) * .3, true)")
r("RIDE[5] = [15.95, match, 'herd', .62];\n","")
a=s.index("Film.fast = ");b=s.index("Film.draw = ")
s=s[:a]+"Film.fast = t => t > 24.35 && t < 24.8 ? 8 : Math.max(shutter(8)(t), t > 11 && t < 16 ? 3 : t > 16 && t < 22 ? 4 : 2);\n"+s[b:]
# run-up time: the first stretch is longer now
r("const go = seg(t, 6.45, 7.86)","const go = seg(t, 6.3, 7.86)");r("CAM.push(u, 1.6, .26, .03)","CAM.push(Math.max(0, u), 1.6, .26, .03)")
open('scene2.src.js','w').write(s.replace('/*J*/',open('film/figs.json').read()))
s=open('scene2.src.js').read()
r("by = FY + FH * P(.17, .155), my = FY + FH * P(.4, .37)","by = FY + FH * P(.135, .135), my = FY + FH * P(.37, .36)",2)
r("t, wx, my, W * P(.74, .95), H * P(.2, .12)","t, W * P(.64, .5), my, W * P(.6, .92), H * P(.2, .12)");r("t, wx, my, W * P(.5, .86)","t, W * P(.66, .5), my, W * P(.46, .84)")
r("lid = (n, x, y, w) => g.drawImage(IMG[n], 0, 0, IMG[n].width, 14, x, -H, w, H + y + 2)","LID = {}, lid = (n, x, y, w) => { if (!LID[n]) { const q = LID[n] = document.createElement('canvas'); q.width = 10; q.height = 1; q.getContext('2d').drawImage(IMG[n], 0, 0, IMG[n].width, 14, 0, 0, 10, 1); } g.drawImage(LID[n], 0, 0, 10, 1, x - 200, -H, w + 400, H + y + 2); const m = g.createLinearGradient(0, y - 2, 0, y + 90); }")
r("W * .5, H * .3, W * .92, H * .24","W * .41, H * .235, W * .72, H * .2")
r("t + 3, W / 2, H * .185, W * .92, H * .17","t + 3, W / 2, H * .135, W * .8, H * .15");r("t + 3, W / 2, H * .335, W * .94, H * .12","t + 3, W / 2, H * .25, W * .88, H * .12")
r("W * .5, HZ - 40, W * .86, H * .2","W * .5, HZ - 185, W * .84, H * .2");r("W / 2, HZ - 235, W * .92","W / 2, HZ - 325, W * .86");r("W / 2, HZ - 30, W * .92","W / 2, HZ - 135, W * .86")
r("w = P(820, 700)","w = P(660, 620)");r("t + 3, AC[0], AC[1] - P","t + 3, AC[0] + P(25, 10), AC[1] - P");r("t + 3, AC[0], AC[1] + P","t + 3, AC[0] + P(25, 10), AC[1] + P")
r("DY + DH * .19, W * .82","DY + DH * .1, W * .82");r("DY + DH * .17, W * .94, H * .15","DY + DH * .14, W * .88, H * .15")
r("DY + DH * .43, W * .86, H * .22","DY + DH * .315, W * .84, H * .2");r("DY + DH * .2, W * .94","DY + DH * .19, W * .86");r("DY + DH * .36, W * .92","DY + DH * .37, W * .86")
r("W * P(.78, .96), H * P(.32, .16)","W * P(.76, .82), H * P(.32, .16)",2);r("W * P(.86, .94), H * P(.52, .3)","W * P(.84, .8), H * P(.5, .28)");r("W * P(.7, .94), H * P(.24, .17)","W * P(.7, .82), H * P(.24, .17)")
r("H * P(.24, .17), W * P(.6, .9), H * P(.19, .13)","H * P(.255, .17), W * P(.56, .84), H * P(.17, .13)");r("H * P(.5, .32), W * P(.6, .94)","H * P(.5, .32), W * P(.56, .86)")
r(" const m = g.createLinearGradient(0, y - 2, 0, y + 90); }"," }")
open('scene2.src.js','w').write(s)
r("DY + DH * .37, W * .86, H * .13","DY + DH * .3, W * .86, H * .125");r("DY + DH * .19, W * .86, H * .13","DY + DH * .125, W * .86, H * .125")
r("W * .41, H * .235, W * .72, H * .2","W * .49, H * .25, W * .9, H * .22")
s=s.replace("P(560, 520)","P(330, 520)")
r("q.width = 10;","q.width = 64;");s=s.replace("0, 0, 10, 1); }","0, 0, 64, 1); }").replace("0, 0, 10, 1, x - 200, -H, w + 400","0, 0, 64, 1, x, -H, w")
r("rise('DANÇAR', [4.5], t, wx, by,","rise('DANÇAR', [4.5], t, wx, by - FH * .035,")
open('scene2.src.js','w').write(s)
r("{ end: e - .06, dig: .1","{ end: e - .3, dig: .1")
r("W * .49, H * .25, W * .9","W * .49, H * .225, W * .9")
open('scene2.src.js','w').write(s)
