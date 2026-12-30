s=open('scene2.src.js').read();import json,re
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]);s=s.replace(a,b)
def block(a,b,new):
    global s
    assert s.count(a)==1 and b in s[s.index(a):],(a,b);i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
r("'roofsd']","'roofsd', 'tpeck', 'tochre'], font: 'KokTuBrasil.ttf'")
block("const rise = ","// ---- Rio by night",r'''const MORE = /*M*/, PAT = {}, tex = n => PAT[n] || (PAT[n] = g.createPattern(IMG[n], 'repeat'));
const sz = (s, w, h) => Math.min(w / (capW(s, 100) / 100), h / .7), capH = (s, w, h) => sz(s, w, h) * .7;
// skyline of a cut-out picture, in the picture's own place on screen: letters stand behind it and follow it
const skyline = (n, x, y, w, h) => X => { const p = clamp((X - x) / w, 0, 1) * 160, i = Math.min(159, Math.floor(p)), a = MORE.R[n]; return y + h * lerp(a[i], a[i + 1], p - i); };
const letters = (s, T, x, size) => { const ww = capW(s, size); let k = 0, st = 0; return [...s].map((ch, i) => { if (ch == ' ') { k++; st = i + 1; } const X0 = x - ww / 2 + capW(s.slice(0, i), size), cw = capW(ch, size); return { ch, i, n: i - st, x: X0 + cw / 2, cw, t: T[Math.min(k, T.length - 1)] }; }).filter(l => l.ch != ' '); };
const face = size => { g.font = `${size}px ${FONT}`; g.letterSpacing = '0px'; g.textAlign = 'center'; g.lineJoin = 'round'; };
// solid letters that come up from behind something: y is a number or a skyline; hits = [[second, x]]
const rise = (s, T, t, x, y, w, h, { c = '#ffd400', deep = '#0a5a34', end = 99, hits = [], tilt = 0, sink = .2, lift = 0, haze = 0 } = {}) => {
  if (t < T[0] - .15 || t > end + .7) return; const size = sz(s, w, h), cap = size * .7, L = [];
  for (const l of letters(s, T, x, size)) { const u = t - (l.t - .1) - l.n * .03; if (u <= 0) continue; const k = 1 - Math.exp(-8.5 * u) * Math.cos(14 * u), q = inn(seg(t, end + l.i * .015, end + .3 + l.i * .015)); let by, rr = 0; if (typeof y == 'number') by = y; else { by = (y(l.x - l.cw * .35) + y(l.x) + y(l.x + l.cw * .35)) / 3 + cap * sink; rr = Math.atan2(y(l.x + l.cw * .5) - y(l.x - l.cw * .5), l.cw) * tilt; }
    let j = 0, jr = 0; for (const [ht, hx] of hits) { const v = t - ht - Math.abs(l.x - hx) / 2600; if (v > 0 && v < 1) { const a = Math.exp(-v * 6) * Math.max(0, 1 - Math.abs(l.x - hx) / (size * 1.6)); j += a * Math.sin(v * 22) * cap * .2; jr += a * Math.sin(v * 19) * .16 * Math.sign(l.x - hx + .1); } }
    L.push([l.ch, l.x, by - lift + ((1 - k) + q) * cap * 1.9 + j, rr + jr + .1 * Math.exp(-6 * u) * Math.sin(18 * u + l.i), 1 + .3 * Math.exp(-7 * u) * Math.sin(10 * u), u]); }
  g.save(); face(size); const each = fn => { for (const [ch, X, Y, R, sy, u] of L) { g.save(); g.translate(X, Y); g.rotate(R); g.scale(1, sy); fn(ch, u); g.restore(); } }, D = 9, d = size * .011;
  g.fillStyle = deep; g.shadowColor = 'rgba(6,2,14,.7)'; g.shadowBlur = 30 * SC; each(ch => g.fillText(ch, d * D * .6, d * D)); g.shadowColor = 'transparent'; for (let n = D - 1; n > 0; n--) each(ch => g.fillText(ch, d * n * .6, d * n));
  each((ch, u) => { g.fillStyle = c; g.fillText(ch, 0, 0); g.globalAlpha = .1; g.fillStyle = tex('tpeck'); g.fillText(ch, 0, 0); if (haze) { const f = g.createLinearGradient(0, -cap, 0, 0); f.addColorStop(.35, haze.replace('A', '0')); f.addColorStop(1, haze.replace('A', '.75')); g.globalAlpha = 1; g.fillStyle = f; g.fillText(ch, 0, 0); } const hot = Math.exp(-u * 6); if (hot > .03) { g.globalAlpha = hot; g.fillStyle = '#fff'; g.fillText(ch, 0, 0); } g.globalAlpha = 1; }); g.restore();
};
// letters that belong to the rock: pecked out of it by a blow, or painted on it with ochre
const mark = (s, T, t, x, y, w, h, { kind = 'peck', end = 99, from = null, brush = 0 } = {}) => {
  if (t < T[0] || t > end + .3) return; const size = sz(s, w, h), cap = size * .7, L = letters(s, T, x, size), q = seg(t, end, end + .28), ox = from ? from[0] : 0, oy = from ? from[1] : 0;
  g.save(); face(size); g.globalAlpha = 1 - q; for (const l of L) { const lag = from ? Math.hypot(l.x - ox, y - cap / 2 - oy) / 3200 : l.n * (brush ? .06 : .03), u = t - l.t - lag, k = out(seg(u, 0, brush ? .2 : .16)); if (k <= 0) continue; g.save(); g.beginPath();
    if (brush) { const e = l.x - l.cw * .55 + l.cw * 1.15 * k; g.moveTo(l.x - l.cw * .6, y - cap * 1.5); for (let i = 0; i <= 14; i++) g.lineTo(e + (k < 1 ? 26 * (rnd(i + l.i * 5) - .5) : 60), y - cap * 1.5 + cap * 2 * i / 14); g.lineTo(l.x - l.cw * .6, y + cap * .5); } else g.arc(l.x, y - cap / 2, cap * 1.35 * k, 0, 7); g.clip(); g.translate(l.x, y);
    if (kind == 'peck') { g.fillStyle = 'rgba(8,8,22,.8)'; g.fillText(l.ch, -5, -5); g.fillStyle = 'rgba(210,225,255,.35)'; g.fillText(l.ch, 4, 5); g.fillStyle = 'rgba(120,92,70,.95)'; g.fillText(l.ch, 0, 0); g.fillStyle = tex('tpeck'); g.fillText(l.ch, 0, 0); } else { g.fillStyle = 'rgba(150,34,16,.72)'; g.fillText(l.ch, 0, 0); g.fillStyle = tex('tochre'); g.fillText(l.ch, 0, 0); }
    g.restore(); if (kind == 'peck' && u < .8) chips(l.x, y - cap / 2, cap * .55, u, '#ffe6b8', 12); } g.restore();
};
// one kick that meets the ball: idle, back-swing, contact frame, follow-through
const CF = MORE.C, kickf = (n, t, K) => { for (const k of K) { const a = t - k; if (a >= -.14 && a < .42) return a < 0 ? 0 : Math.min(5, CF[n][0] + Math.floor((a - Film.lag * 0) * 13)); } return 8; };
const foot = (n, x, y, h, fx = 1) => { const [f, px, py] = CF[n]; return [x + fx * ((px - .5) * h * J[n].w / J[n].h + h * .075), y - (1 - py) * h - h * .03]; };
// a run whose forward foot lands on the beat
const gait = (n, t, half = 0) => (CF[n][0] + Math.floor(((((t + half) % .5) + .5) % .5) * 20 + .01)) % 10;
''')
# ---- Rio by night
r("FY = P(150, 440)","FY = P(300, 640)")
block("const TR = [","const DANCE",r'''const NR = skyline('fn1', FX, FY, FW, FH), NX = P(1085, 540), NW = P(1250, 1000), wordY = NR(NX) - 60;
const TR = [[2, RS[0], -200], [2.5, RS[0], RS[1] - RS[2] * 1.05], [3, RHn[0] + P(130, 120), RHn[1] - RHn[2] * .85, 120], [3.5, NX - 100, wordY], [4, RS[0], RS[1] - RS[2] * 1.05], [4.5, RB[0], RB[1] - RB[2] * 1.05, P(140, 90)], [5, NX + 120, wordY], [5.5, RS[0], RS[1] - RS[2] * 1.05], [6, NX - 60, wordY], [6.6, RS[0], RS[1] - RS[2] * .74, 60], [8, RS[0], RS[1] - RS[2] * .74]];
''')
block("CAM.punch(since(t, [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]), .16)), by","  seen(c, .95, () => dusk(() => {\n    const hop",r'''CAM.punch(since(t, [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]), .16));
  rioBack(c, () => { const hz = 'rgba(26,28,84,A)', o = { sink: .3, tilt: .8, haze: hz }, up1 = capH('CAZAQUISTÃO', NW * P(1.06, 1.02), H) * P(1.42, 1.5) * out(seg(t, 1.48, 1.75)), up2 = capH('DE NOVO', NW * .9, H * P(.17, .13)) * 1.12 * out(seg(t, 6.02, 6.26));
    rise('SAMBA DO', [1, 1.35], t, NX, NR, NW * .9, H * P(.17, .12), { ...o, lift: up1, end: 2.9 }); rise('CAZAQUISTÃO', [1.58], t, NX, NR, NW * P(1.06, 1.02), H, { ...o, c: '#1fe06a', deep: '#0b2f6b', end: 2.9 });
    rise('SONHAR', [3.2], t, NX, NR, NW, H * P(.25, .15), { ...o, c: '#ffd400', hits: [[3.5, NX - 100]], end: 4.2 }); rise('DANÇAR', [4.5], t, NX, NR, NW, H * P(.25, .15), { ...o, c: '#1fe06a', deep: '#0b2f6b', hits: [[5, NX + 120]], end: 5.3 });
    rise('AMAR', [5.6], t, NX, NR, NW * .8, H * P(.2, .14), { ...o, c: '#ff3f9e', deep: '#5a0a3c', lift: up2, hits: [[6, NX - 60]] }); rise('DE NOVO', [6.12, 6.36], t, NX, NR, NW * .9, H * P(.17, .13), { ...o, c: '#ffd400' }); }, () => {});
''')
r("hop(2.5, 3.5, 4.5, 5.5)","hop(2.5, 4, 5.5)");r("...RHn, hop(3, 5)","...RHn, hop(3)");r("RB[2], hop(4, 6)","RB[2], hop(4.5)")
r("...RS, hop(2.5","...RS, hop(2.5")
# ---- rock: the word is pecked by the first blows
s=re.sub(r"  seen\(c, \.8, \(\) => rise\('COMEÇA'.*?\n","  seen(c, 1, () => mark('COMEÇA', [7.5], t, W * .5, H * P(.27, .19), W * P(.7, .86), H * P(.2, .15), { from: [SUN1[0], SUN1[1] - SUN1[2]], end: 8.55 }));\n",s,1)
# ---- the count: he kicks the ball at the rock, each blow leaves a word
block("const KX = W * P(.66","// ---- 3. the night steppe",r'''const KH = P(720, 880), KX = W * P(.17, .3), KY = H * P(.95, .94), KF = foot('kflick', KX, KY, KH), WX = W * P(.64, .5), WY = H * P(.72, .45), WW = W * P(.64, .92), WH = H * P(.46, .26), WC = [WX, WY - WH * .45];
const KK = [8.7, 9.05, 9.52, 10, 11], TC = [[8.7, ...KF], [8.95, ...WC], [9.05, ...KF], [9.3, ...WC], [9.52, ...KF], [9.78, ...WC], [10, ...KF], [10.24, ...WC], [10.62, KF[0], KF[1], 160], [10.8, KF[0], KF[1], 26], [11, ...KF]];
const runup = (t0, solo) => {
  const t = t0 + 3, c = mix(CAM.hand(t, 1.3), CAM.push(Math.max(0, t - 9.4), 1.6, .12, .01), CAM.punch(since(t, [8.95, 9.3, 9.78, 10.24]), .55), CAM.punch(t - 11, 1.2)); if (!solo) stone(c, t0, -160 * io(seg(t, 8.8, 9.4)));
  seen(c, 1, () => { for (const [w, a, e] of [['UM', 8.95, 9.24], ['DOIS', 9.3, 9.72], ['TRÊS', 9.78, 10.18], ['QUATRO', 10.24, 12]]) mark(w, [a], t, WX, WY, WW, WH, { from: WC, end: e - .1 });
    glow(KX, KY - KH * .5, KH * .5, '255,190,110', .2); contact(KX, KY, KH * .4); fig('kflick', kickf('kflick', t, KK), KX, KY, KH);
    if (t < 11) { const [x, y] = path(TC, t), far = clamp((x - KF[0]) / (WC[0] - KF[0]) + P(0, 0)), dd = P(1, 0) ? far : clamp((KF[1] - y) / (KF[1] - WC[1])); trail(TC, t, P(150, 170) * lerp(1, .72, dd)); for (const k of TC) if (k[2] == WC[1]) ringHit(k[1], k[2], t - k[0]); } else { const v = t - 11; ball(lerp(KF[0], WC[0], v / .16), lerp(KF[1], WC[1], v / .16), P(150, 170) * (1 + v * 4), t); }
  });
};
''')
# ---- steppe
r("HZ + P(560, 60), P(2250, 1500)","PK[1], PK[2]");r("const T3 = ","const PK = [0, HZ + P(640, 250), P(2250, 1500)];\nconst T3 = ")
r("LX + LH * (i % 2 ? .62 : .42), LY - (i % 2 ? 60 : 120), i ? 130 : 0]","...foot('krun', LX, LY, LH), i ? 110 : 0]");r("a.push([11, LX + LH * .5, LY - 80, 120]","a.push([11, ...foot('krun', LX, LY, LH), 110]")
block("  seen(c, .3, () => { const e = 12.45;","  seen(c, .35, () => { pic('peaks'",r'''  seen(c, .33, () => { const ph = PK[2] * IMG.peaks.height / IMG.peaks.width, px = W * .5 - u * 30 - PK[2] / 2, sky = skyline('peaks', px, PK[1] - ph, PK[2], ph), x = W * P(.47, .5) - u * 30 + 30, w = W * P(.62, .94), o = { sink: .26, tilt: .5, c: '#ffd400', deep: '#0b3f7a', haze: 'rgba(44,34,110,A)', end: 12.4 };
    rise('TÚNNIŃ', [11], t + 3, x, sky, w * P(.62, .9), H * P(.15, .13), { ...o, lift: capH('BIR UAĢYNDA', w, H) * P(1.08, 1.1) * out(seg(t + 3, 11.24, 11.5)) }); rise('BIR UAĢYNDA', [11.34, 11.72], t + 3, x, sky, w, H, { ...o, c: '#25d3f0' }); });
''')
i=s.index("  seen(c, .5, () => { const e = 14.4");j=s.index(" const run = (n, rate",i);s=s[:i]+"  "+s[j+1:]
r("  run('rider', 17",r'''  seen(c, .75, () => { const o = { c: '#ffd400', deep: '#5b1a12', end: 14.5 }, x = W * .5 - (t - 10.4) * 50, hs = [9.5, 10, 10.5, 11].map(z => [z + 3, x + W * .12]); if (P(1, 0)) rise('SYRYMDY SEN TYŃDA', [12.6, 13.5, 14.02], t + 3, x, HZ + 150, W * .88, H, { ...o, hits: hs }); else { rise('SYRYMDY', [12.6], t + 3, x, HZ + 150, W * .92, H, { ...o, hits: hs }); rise('SEN TYŃDA', [13.5, 14.02], t + 3, x, HZ + 372, W * .94, H, { ...o, c: '#25d3f0', deep: '#0b2f6b' }); } });
  run('rider', 17''')
r("const run = (n, rate, x, y, h, m2, ph = 0) => seen(c, m2, () => { glow(x, y - h * .4, h * .7, '255,170,90', .16); fig(n, hard(t, rate) + ph,","const run = (n, rate, x, y, h, m2, ph = 0) => seen(c, m2, () => { glow(x, y - h * .4, h * .7, '255,170,90', .16); if (h == LH) g.shadowColor = 'rgba(16,6,34,.9)', g.shadowBlur = 20 * SC; fig(n, n == 'krun' ? gait(n, t, ph ? .2 : 0) : hard(t, rate) + ph,")
r("n == 'bull' ? -1 : 1 });","n == 'bull' ? -1 : 1 }); g.shadowColor = 'transparent';")
# ---- arch: the words are painted on the rock under their feet
i=s.index("  seen(c, .5, () => { const e = 16.25");j=s.index("  const K = [[11, AC[0]",i);s=s[:i]+s[j:]
block("  const K = [[11, AC[0]","  seen(c, 1, () => {\n    g.save(); g.translate(AC[0], AC[1]); g.scale(z, z)",r'''  const gy = lerp(H * 1.4, H * P(.6, .655), out(seg(t, 11.55, 12.3))), bh = P(330, 560), b2 = P(300, 470), bx = q => W * P(.36, .3) + P(120, 60) * (q - 11.6), F1 = q => foot('brun', bx(q), H * P(.6, .655) + 6, bh), K = [[11, AC[0] - 60, AC[1] - 500], [12, ...F1(12), 0], [12.5, ...F1(12.5), P(150, 170)], [13, ...F1(13), P(150, 170)], [13.6, W * .5, H * .4, 100]];
''')
r("const gy = lerp(H * 1.4, H * P(.86, .655), out(seg(t, 11.7, 12.7))); ","");r("P(780, 1000)); g.restore();","P(1000, 1000)); g.restore(); { const F = t + 3, o = { kind: 'ochre', brush: 1 }, m = P(205, 270); mark('ĞAŞYQPYN', [14.8], F, W * .5, gy + m, W * P(.62, .92), H * P(.145, .125), o); mark('MEN SAĢAN', [15.5, 15.9], F, W * .5, gy + m * P(1.97, 2.05), W * P(.62, .92), H * P(.145, .125), o); }")
block("    const up = H * P(.99, .94)","    trail(K, t, P(125, 135), 1)",r'''    fig('brun', gait('brun', t), bx(t), gy + 6, bh); fig('brun', gait('brun', t, .25), W * P(.68, .84) + 40 * u, gy + 2, b2); fig('bird', hard(t, 15), W * P(1.15, 1.3) - u * W * P(.3, .5), gy + 4, P(230, 260)); fig('turtle', hard(t, 8), W * P(.12, .1), gy + 8, P(120, 130), { hop: Math.abs(Math.sin(t * 6.283)) * .3 });
''')
# ---- match
block("  const lyr = o =>","  const jump = L =>",r'''  const lyr = kind => { mark('MEN ÜŞIN', [20.4, 21], t + 4, W * .5, H * P(.255, .19), W * P(.6, .86), H * P(.17, .125), { kind }); mark('MŪŃAIMA', [21.62], t + 4, W * .5, H * P(.5, .36), W * P(.6, .86), H * P(.17, .125), { kind }); };
''')
r("lyr({ c2: '#ffc766', deep: '#1a1440' });","lyr('peck');");r("lyr({ c1: '#c22a14', c2: '#7d150a', deep: '#fff0cf' });","lyr('ochre');")
r("const T6x = P(330, 250), T6 =","const T6h = P(590, 680), T6y = H * P(.95, .87), T6p = P(430, 330), F6 = foot('kflick', W / 2 - T6p, T6y, T6h), T6x = W / 2 - F6[0], T6 =");s=s.replace("[16, W / 2 - T6x, H * .72]","[16, ...F6]")
s=re.sub(r"\[(16\.5|17|17\.5|18), W / 2 ([+-]) T6x, H \* \.72, ",lambda m:f"[{m[1]}, W / 2 {m[2]} T6x, F6[1], ",s)
r("k = L => { const a = since(t, L); return a < .4 ? Math.min(5, 1 + Math.floor(a * 14)) : 0; }, y = H * P(.95, .87), h = P(590, 680);","k = L => kickf('kflick', t, L), y = T6y, h = T6h;")
s=s.replace("W / 2 - T6x - h * .22","W / 2 - T6p").replace("W / 2 + T6x + h * .22","W / 2 + T6p").replace("W / 2 - T6x - h * .2,","W / 2 - T6p,")
# ---- the sun: letters fill the disc
block("  seen(c, .75, () => { const o = { deep: '#8a1420'","  seen(c, 1, () => {\n    const y = OV[1]",r'''  seen(c, .6, () => { const F = t + 4, disc = (s, a, e) => { if (F < a - .05 || F > e + .25) return; const size = sz(s, R * 1.9, 9999), cap = size * .7, out2 = 1 - inn(seg(F, e, e + .22)); g.save(); face(size); for (const l of letters(s, [a], cx, size)) { const k = seg(F, a - .05 + l.n * .04, a + .25 + l.n * .04), sp = k <= 0 ? 0 : 1 - Math.exp(-6 * k) * Math.cos(9 * k), dx = Math.abs(l.x - cx) + l.cw * .32, hh = Math.sqrt(Math.max(.05, 1 - (dx / R) * (dx / R))) * R * .93 * 2 * sp * out2; if (hh < 4) continue; g.save(); g.translate(l.x, cy + hh / 2); g.scale(1, hh / cap); g.fillStyle = '#b3121f'; g.fillText(l.ch, 0, 0); g.globalAlpha = .35; g.fillStyle = tex('tochre'); g.fillText(l.ch, 0, 0); g.restore(); } g.restore(); }; disc('QOŞTASYP', 22.62, 23.35); disc('JATQANDA', 23.6, 99); });
''')
r("g.filter = 'brightness(.16) saturate(1.6)'; for (let i = 0; i < 3; i++)","g.shadowColor = '#ffe9a8'; g.shadowBlur = 14 * SC; for (let i = 0; i < 2; i++) { fig('kover', ov(t), OV[0], OV[1], OV[2]); } g.shadowColor = 'transparent'; g.filter = 'brightness(.13) saturate(1.6)'; for (let i = 0; i < 3; i++)")
# ---- favela by day
r("DY = P(190, 400)","DY = P(330, 560)");r("QY = H * P(.775, .8) - QH * .5","QY = H * P(.82, .83) - QH * .5")
block("const T7 = [","// ---- 8. goal",r'''const DR = skyline('fd1', DX, DY, DW, DH), S1W = P(1660, 1000), RBASE = H * P(.86, .845), RTOP = P(1, 0) ? RBASE - capH('UAIYMDAP SŪRAMA', S1W, H) : RBASE - H * .1 - 62 - capH('UAIYMDAP', S1W, H * .1), RLOW = H * P(.86, .84);
const fx1 = t => W * P(.2, .24) + (t - 16.3) * P(170, 60), deck = t => lerp(RLOW, RTOP + 10, out(seg(t, 18.3, 18.55))), FD = P(330, 470), f7 = t => foot('brun', fx1(t), deck(t), FD);
const T7 = [[16, W * .5, -200], ...[16.5, 17, 17.5, 18, 18.5, 19, 19.5].map((q, i) => [q, ...f7(q), i ? P(150, 210) : 0]), [20.2, W * .6, H * .3, 100], [21, W * .6, H * .3]];
const favela = t => {
  const u = t - 16.3, c = mix({ x: P(60, 60) * (u / 3.6 - .5), y: 0, z: 1.05, r: .01 * Math.sin(t * 2) }, CAM.hand(t, 1.2), CAM.punch(since(t, [16.5, 17, 17.5, 18, 18.5, 19, 19.5]), .3)), hx = P(1140, 570), o = { sink: .3, tilt: .85, haze: 'rgba(120,170,225,A)', end: 18.05 }, aw = P(1080, 960), ah = H * P(.21, .14);
  seen(c, .25, () => { lid('fd0', DX, DY, DW); pano('fd0', DX, DY, DW, DH); });
  seen(c, .35, () => { rise('ŪŞAR', [16.6], t, hx - P(130, 0), DR, aw * .8, ah * P(.8, 1), { ...o, c: '#ff3f9e', deep: '#5a0a3c', lift: capH('ALDYNDA', aw, ah) * 1.12 * out(seg(t, 17.42, 17.68)) }); rise('ALDYNDA', [17.55], t, hx, DR, aw, ah, { ...o, c: '#ffd400' }); });
  seen(c, .36, () => pano('fd1', DX, DY, DW, DH)); seen(c, .5, () => pano('fd2', DX, DY, DW, DH));
  const hs = [18.5, 19, 19.5].map(q => [q, f7(q)[0]]);
  seen(c, .95, () => { if (P(1, 0)) rise('UAIYMDAP SŪRAMA', [18.4, 19.4], t, W * .5, RBASE, S1W, H, { c: '#ffd400', hits: hs }); else { rise('UAIYMDAP', [18.4], t, W * .5, RTOP + capH('UAIYMDAP', S1W, H * .1), S1W, H * .1, { c: '#ffd400', hits: hs }); rise('SŪRAMA', [19.4], t, W * .5, RBASE, S1W, H * .1, { c: '#1fe06a', deep: '#0b2f6b' }); }
    g.save(); g.shadowColor = 'rgba(255,238,200,1)'; g.shadowBlur = 16 * SC; const y = deck(t); for (let i = 0; i < 2; i++) { fig('brun', gait('brun', t), fx1(t), y, FD); fig('brun', gait('brun', t, .25), fx1(t) + P(620, 480), y, FD * .88); fig('bird', hard(t, 15), W * P(1.1, 1.4) - u * W * P(.12, .16), y, P(230, 240)); } g.restore(); });
  seen(c, 1, () => { g.drawImage(IMG.roofsd, -50, QY, QW + 50, QH); trail(T7, t, P(120, 130), 1); for (const k of T7.slice(1, 8)) ringHit(k[1], k[2], t - k[0], '255,240,200'); });
};
''')
# ---- finale: the last word stands on the roofs and carries the bull and the dancers
r("const HB = P([1230, 985, 520], [490, 1560, 520])","const JX = P(1180, 540), JW = P(1000, 1000), JB = P(925, 1455), JH = H * P(.2, .12), JT = JB - capH('JYLAMA', JW, JH), HB = [P(1330, 500), JT + 8, P(330, 380)]")
i=s.index(", by = FY + FH * P(.135, .135)");j=s.index(", sink = inn(",i);s=s[:i]+s[j:]
r("rise('JANYM', [24.62], t, W / 2, by, W * P(.62, .94), H * P(.25, .18), { end: 26.3 }); }, () => rise('JYLAMA', [25.5], t, W / 2, my, W * P(.6, .94), H * P(.21, .15), { end: 26.3, c2: '#8fe6ff', deep: '#0c2b5c' }));","rise('JANYM', [24.62], t, NX, NR, NW, H * P(.24, .15), { sink: .28, tilt: .8, c: '#ffd400', haze: 'rgba(26,28,84,A)', end: 26.3 }); }, () => {});")
r("  seen(c, .95, () => { g.save(); g.translate(0, sink); dusk(() => fig('horn', hard(t, 10), ...HB, { hop: kickv(u) * .8 })); g.restore(); }); roofs(c);",r'''  const stand = out(seg(t, 25.4, 25.65)), low = (1 - stand) * (JB - JT - P(70, 50));
  seen(c, .95, () => { rise('JYLAMA', [25.5], t, JX, JB, JW, JH, { c: '#1fe06a', deep: '#0b2f6b', end: 26.3, hits: [[26, HB[0]]] }); g.save(); g.translate(0, sink + low); dusk(() => { fig('horn', hard(t, 10), ...HB, { hop: kickv(u) * .8 }); for (const [n, x, i] of P([['kjoy', 760, 2], ['bjoy', 930, 5]], [['bjoy', 130, 5], ['kjoy', 960, 2]])) { if (n == 'bjoy') glow(x, JT - 140, 190, '255,226,170', .7); fig(n, DANCE[(hard(t, 14) + i) % 14], x, JT + 6 - 26 * BEAT(t), P(270, 250)); } }); g.restore(); }); roofs(c);''')
r("[25, HK[0], HK[1], P(160, 200)], [25.5, HK[0] - 10, HK[1] + 20, 60]","[25, HK[0], HK[1] + JB - JT - P(70, 50), 60], [25.38, HK[0], HK[1] + JB - JT - P(70, 50) + 10, 40], [25.65, HK[0], HK[1] + 10, 0]")
r("const n = 4; for","const n = P(0, 4); for");r("ringHit(HK[0], HK[1], u); chips(HK[0], HK[1], 120, u, SANDC, 60);","ringHit(HK[0], HK[1] + JB - JT, u); chips(HK[0], HK[1] + JB - JT, 120, u, SANDC, 60);")
r("P(.14 + i * .24)","P(.14 + i * .24)") if "P(.14 + i * .24)" in s else None
s=s.replace('/*M*/',open('film/more.json').read())
open('scene3.src.js','w').write(s)
